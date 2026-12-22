//! Botón «Actualizar»: mira la última versión publicada en GitHub, la baja, la comprueba y cambia este mismo .exe.
//! Vale igual para el programa suelto y para el instalado, porque llevan el mismo ejecutable.
//! Las partidas están en la carpeta de datos de WebView2 (según «identifier»), que aquí no se toca.

use sha2::{Digest, Sha256};
use std::{
    fs,
    io::Read,
    path::{Path, PathBuf},
    sync::Mutex,
    time::Duration,
};
use tauri::{ipc::Channel, AppHandle};

/// La prueba automática compila una copia aparte que mira en un servidor local; el juego publicado siempre mira en GitHub.
const FUENTE: &str = match option_env!("SAUCES_FUENTE_PRUEBA") {
    Some(u) => u,
    None => "https://api.github.com/repos/alvarojhoyos/vado-de-sauces/releases/latest",
};
const ARCHIVO: &str = "vado-de-sauces.exe";
const MAXIMO: u64 = 500 * 1024 * 1024;
pub const TRAS_ACTUALIZAR: &str = "--tras-actualizar";

/// Ejecutable que se abre cuando esta copia termina de cerrarse.
pub static REABRIR: Mutex<Option<PathBuf>> = Mutex::new(None);

#[derive(serde::Deserialize)]
struct Publicacion {
    tag_name: String,
    assets: Vec<Archivo>,
}

#[derive(serde::Deserialize)]
struct Archivo {
    name: String,
    browser_download_url: String,
    size: u64,
    digest: Option<String>,
}

#[derive(serde::Serialize)]
pub struct Estado {
    actual: String,
    nueva: Option<String>,
}

fn numeros(v: &str) -> Option<Vec<u64>> {
    let n: Option<Vec<u64>> = v.trim_start_matches('v').split('.').map(|p| p.parse().ok()).collect();
    n.filter(|n| n.len() == 3)
}

fn es_mayor(nueva: &str, actual: &str) -> bool {
    matches!((numeros(nueva), numeros(actual)), (Some(n), Some(a)) if n > a)
}

fn cliente() -> ureq::Agent {
    use ureq::tls::{RootCerts, TlsConfig, TlsProvider};
    // Certificados de Windows: así también funciona con antivirus que revisan las conexiones.
    let tls = TlsConfig::builder().provider(TlsProvider::NativeTls).root_certs(RootCerts::PlatformVerifier).build();
    ureq::Agent::config_builder()
        .tls_config(tls)
        .user_agent("los-sauces-de-eredia")
        .timeout_connect(Some(Duration::from_secs(10)))
        .timeout_recv_response(Some(Duration::from_secs(20)))
        .timeout_global(Some(Duration::from_secs(30 * 60)))
        .build()
        .into()
}

/// None si la versión publicada no es más nueva o le falta el ejecutable.
fn buscar(actual: &str) -> Result<Option<(String, Archivo)>, String> {
    let texto = cliente()
        .get(FUENTE)
        .call()
        .and_then(|mut r| r.body_mut().read_to_string())
        .map_err(|e| format!("No se pudo mirar si hay una versión nueva ({e})."))?;
    let p: Publicacion = serde_json::from_str(&texto).map_err(|e| e.to_string())?;
    if !es_mayor(&p.tag_name, actual) {
        return Ok(None);
    }
    let version = p.tag_name.trim_start_matches('v').to_string();
    Ok(p.assets.into_iter().find(|a| a.name == ARCHIVO).map(|a| (version, a)))
}

fn bajar(a: &Archivo, avance: impl Fn(u64)) -> Result<Vec<u8>, String> {
    let fallo = |e: &dyn std::fmt::Display| format!("La descarga se cortó ({e}). Inténtalo otra vez.");
    if a.size == 0 || a.size > MAXIMO {
        return Err("La versión publicada no es válida.".into());
    }
    let mut r = cliente().get(&a.browser_download_url).call().map_err(|e| fallo(&e))?;
    let mut lector = r.body_mut().with_config().limit(a.size + 1).reader();
    let (mut datos, mut trozo, mut visto) = (Vec::with_capacity(a.size as usize), vec![0u8; 64 * 1024], 0);
    loop {
        let n = lector.read(&mut trozo).map_err(|e| fallo(&e))?;
        if n == 0 {
            break;
        }
        datos.extend_from_slice(&trozo[..n]);
        let pct = datos.len() as u64 * 100 / a.size;
        if pct != visto {
            visto = pct;
            avance(pct);
        }
    }
    Ok(datos)
}

fn comprobar(datos: &[u8], digest: Option<&str>) -> Result<(), String> {
    let suma: String = Sha256::digest(datos).iter().map(|b| format!("{b:02x}")).collect();
    if digest != Some(format!("sha256:{suma}").as_str()) {
        return Err("La descarga llegó dañada y no se ha instalado. Inténtalo otra vez.".into());
    }
    Ok(())
}

fn con_final(exe: &Path, fin: &str) -> PathBuf {
    let mut p = exe.as_os_str().to_owned();
    p.push(fin);
    p.into()
}

/// Windows no deja borrar un .exe abierto, pero sí cambiarle el nombre. Si algo falla, queda el de antes.
fn cambiar(exe: &Path, datos: &[u8]) -> Result<(), String> {
    let (nuevo, viejo) = (con_final(exe, ".nuevo"), con_final(exe, ".viejo"));
    let r = (|| {
        fs::write(&nuevo, datos)?;
        if viejo.exists() {
            fs::remove_file(&viejo)?;
        }
        fs::rename(exe, &viejo)?;
        fs::rename(&nuevo, exe).inspect_err(|_| {
            let _ = fs::rename(&viejo, exe);
        })
    })();
    r.map_err(|e: std::io::Error| {
        let _ = fs::remove_file(&nuevo);
        format!("No se pudo cambiar el programa en su carpeta ({e}). Cierra otras copias del juego o muévelo a otra carpeta, como Documentos.")
    })
}

/// Al arrancar: espera a que se cierre la copia anterior, si viene de actualizarse, y borra su archivo.
pub fn al_arrancar() {
    if std::env::args().any(|a| a == TRAS_ACTUALIZAR) {
        std::thread::sleep(Duration::from_secs(2));
    }
    if let Ok(exe) = std::env::current_exe() {
        let _ = fs::remove_file(con_final(&exe, ".viejo"));
    }
}

#[tauri::command]
pub async fn buscar_actualizacion(app: AppHandle) -> Result<Estado, String> {
    let actual = app.package_info().version.to_string();
    let v = actual.clone();
    // Sin internet solo se queda sin aviso: el juego no lo necesita.
    let nueva = tauri::async_runtime::spawn_blocking(move || buscar(&v)).await.ok().and_then(Result::ok).flatten().map(|(v, _)| v);
    Ok(Estado { actual, nueva })
}

#[tauri::command]
pub async fn actualizar(app: AppHandle, avance: Channel<u64>) -> Result<(), String> {
    let actual = app.package_info().version.to_string();
    let exe = tauri::async_runtime::spawn_blocking(move || {
        let (_, a) = buscar(&actual)?.ok_or("Ya tienes la última versión.")?;
        let datos = bajar(&a, |p| {
            let _ = avance.send(p);
        })?;
        comprobar(&datos, a.digest.as_deref())?;
        let exe = std::env::current_exe().map_err(|e| e.to_string())?;
        cambiar(&exe, &datos)?;
        Ok::<_, String>(exe)
    })
    .await
    .map_err(|e| e.to_string())??;
    *REABRIR.lock().unwrap() = Some(exe);
    app.exit(0);
    Ok(())
}

#[cfg(test)]
mod pruebas {
    use super::*;

    #[test]
    fn versiones() {
        assert!(es_mayor("v0.10.0", "0.9.9"));
        assert!(!es_mayor("v0.3.0", "0.3.0"));
        assert!(!es_mayor("v0.2.9", "0.3.0"));
        assert!(!es_mayor("beta", "0.3.0"));
        assert!(!es_mayor("v1.0", "0.3.0"));
    }

    #[test]
    fn descarga_danada() {
        let bien = "sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
        assert!(comprobar(b"abc", Some(bien)).is_ok());
        assert!(comprobar(b"abd", Some(bien)).is_err());
        assert!(comprobar(b"abc", None).is_err());
    }

    /// Contra la versión publicada de verdad: cargo test -- --ignored
    #[test]
    #[ignore]
    fn version_publicada() {
        let (v, a) = buscar("0.0.1").unwrap().expect("no hay versión publicada");
        let datos = bajar(&a, |_| ()).unwrap();
        comprobar(&datos, a.digest.as_deref()).unwrap();
        println!("{v}: {} bytes", datos.len());
    }

    #[test]
    fn cambio_de_archivo() {
        let d = std::env::temp_dir().join(format!("sauces-{}", std::process::id()));
        fs::create_dir_all(&d).unwrap();
        let exe = d.join("juego.exe");
        fs::write(&exe, "viejo").unwrap();
        for v in ["uno", "dos"] {
            cambiar(&exe, v.as_bytes()).unwrap();
            assert_eq!(fs::read(&exe).unwrap(), v.as_bytes());
        }
        assert!(cambiar(&d.join("no/existe.exe"), b"x").is_err());
        fs::remove_dir_all(d).unwrap();
    }
}

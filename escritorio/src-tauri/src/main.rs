// Sin consola negra al abrir el juego en Windows.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod actualizar;
mod rele;

use std::net::{IpAddr, Ipv4Addr};
use tokio::sync::Mutex;

#[derive(serde::Serialize)]
struct Servidor {
    puerto: u16,
    ips: Vec<String>,
}

static PUERTO_ABIERTO: Mutex<Option<u16>> = Mutex::const_new(None);

/// Direcciones de este PC en la red local; primero la que usa para salir a la red.
fn ips() -> Vec<String> {
    let util = |i: &Ipv4Addr| !i.is_loopback() && !i.is_link_local();
    let mut l: Vec<Ipv4Addr> = Vec::new();
    if let Ok(IpAddr::V4(i)) = local_ip_address::local_ip() {
        l.push(i);
    }
    for (_, ip) in local_ip_address::list_afinet_netifas().unwrap_or_default() {
        if let IpAddr::V4(i) = ip {
            if !l.contains(&i) {
                l.push(i);
            }
        }
    }
    l.iter().filter(|i| util(i)).map(Ipv4Addr::to_string).collect()
}

/// La misma que enseña el título; en red, todos tienen que llevar la misma (rele.rs).
#[tauri::command]
fn version(app: tauri::AppHandle) -> String {
    app.package_info().version.to_string()
}

/// Lo llama el juego al crear o reanudar un mundo como anfitrión (así el aviso del firewall
/// de Windows solo le sale a quien aloja). Si ya está abierto, solo devuelve la dirección.
#[tauri::command]
async fn iniciar_servidor(app: tauri::AppHandle) -> Result<Servidor, String> {
    let mut abierto = PUERTO_ABIERTO.lock().await;
    let puerto = match *abierto {
        Some(p) => p,
        None => {
            let oyente = rele::escuchar().await.map_err(|e| e.to_string())?;
            let p = oyente.local_addr().map_err(|e| e.to_string())?.port();
            tauri::async_runtime::spawn(rele::servir(oyente, version(app)));
            *abierto = Some(p);
            p
        }
    };
    Ok(Servidor { puerto, ips: ips() })
}

fn main() {
    actualizar::al_arrancar();
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            iniciar_servidor,
            version,
            actualizar::buscar_actualizacion,
            actualizar::actualizar
        ])
        .build(tauri::generate_context!())
        .expect("no se pudo abrir Los Sauces de Eredia")
        .run(|_, evento| {
            if let tauri::RunEvent::Exit = evento {
                if let Some(exe) = actualizar::REABRIR.lock().unwrap().take() {
                    let _ = std::process::Command::new(exe).arg(actualizar::TRAS_ACTUALIZAR).spawn();
                }
            }
        });
}

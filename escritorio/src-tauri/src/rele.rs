//! Relé del multijugador en red local: corre en el PC del anfitrión y reenvía lo que envía un
//! jugador a los demás de su sala. No interpreta el juego: solo lee el código de la sala del
//! primer mensaje ({"t":"union","codigo":"ABCD","v":"0.3.2"}) y la versión del juego: quien no lleva
//! la misma que el anfitrión no entra en la sala y recibe el motivo. No depende de Tauri, así se prueba suelto.
use std::{collections::HashMap, io, sync::Arc, time::Duration};

use futures_util::{SinkExt, StreamExt};
use tokio::{
    net::{TcpListener, TcpStream},
    sync::{mpsc, Mutex},
    time::timeout,
};
use tokio_tungstenite::{
    accept_hdr_async_with_config,
    tungstenite::{
        handshake::server::{ErrorResponse, Request, Response},
        http::StatusCode,
        protocol::WebSocketConfig,
        Message,
    },
};

/// Puerto fijo; si está ocupado se prueban los siguientes y el juego muestra «ip:puerto».
pub const PUERTO: u16 = 47624;
const INTENTOS: u16 = 10;
const MAX_MENSAJE: usize = 1 << 20;
const MAX_SALA: usize = 8;
const COLA: usize = 512;

type Salas = Arc<Mutex<HashMap<String, Vec<(u64, mpsc::Sender<Message>)>>>>;

pub async fn escuchar() -> io::Result<TcpListener> {
    let mut error = io::Error::from(io::ErrorKind::AddrInUse);
    for puerto in PUERTO..PUERTO + INTENTOS {
        match TcpListener::bind(("0.0.0.0", puerto)).await {
            Ok(l) => return Ok(l),
            Err(e) => error = e,
        }
    }
    Err(error)
}

/// `version`: la del anfitrión; solo entran los que llevan la misma.
pub async fn servir(oyente: TcpListener, version: String) {
    let version: Arc<str> = version.into();
    let salas = Salas::default();
    let mut id = 0u64;
    loop {
        match oyente.accept().await {
            Ok((tcp, _)) => {
                id += 1;
                tokio::spawn(atender(tcp, id, salas.clone(), version.clone()));
            }
            Err(_) => tokio::time::sleep(Duration::from_millis(200)).await,
        }
    }
}

/// Solo entra el propio juego: una página web cualquiera abierta en ese PC no puede colarse.
fn origen_permitido(pedido: &Request) -> bool {
    match pedido.headers().get("origin").map(|o| o.to_str().unwrap_or("?")) {
        None => true,
        Some(o) => matches!(o, "http://tauri.localhost" | "https://tauri.localhost" | "tauri://localhost"),
    }
}

/// Código de la sala y versión del juego que pide entrar (las anteriores a la 0.3.2 no la mandan).
fn codigo_de(texto: &str) -> Option<(String, Option<String>)> {
    let v: serde_json::Value = serde_json::from_str(texto).ok()?;
    let c = v.get("codigo")?.as_str()?;
    (v.get("t")?.as_str()? == "union" && c.len() == 4 && c.bytes().all(|b| b.is_ascii_uppercase()))
        .then(|| (c.to_owned(), v.get("v").and_then(|v| v.as_str()).map(str::to_owned)))
}

/// Respuesta al saludo de quien lleva otra versión. Los juegos antiguos enseñan «motivo» tal cual (hasta 120 letras);
/// los nuevos miran «v» y explican quién tiene que actualizar.
fn rechazo(texto: &str, version: &str) -> Option<String> {
    let v: serde_json::Value = serde_json::from_str(texto).ok()?;
    let jid = v.get("jid")?.as_str()?;
    (v.get("t")?.as_str()? == "hola").then(|| {
        serde_json::json!({
            "t": "rechazo", "a": jid, "v": version,
            "motivo": format!("Tu juego no está al día. Vuelve al menú y pulsa «Actualizar» para tener la {version}, como el anfitrión.")
        })
        .to_string()
    })
}

async fn atender(tcp: TcpStream, id: u64, salas: Salas, version: Arc<str>) {
    let _ = tcp.set_nodelay(true);
    let config = WebSocketConfig::default()
        .max_message_size(Some(MAX_MENSAJE))
        .max_frame_size(Some(MAX_MENSAJE));
    #[allow(clippy::result_large_err)]
    let revisar = |pedido: &Request, respuesta: Response| {
        if origen_permitido(pedido) {
            return Ok(respuesta);
        }
        let mut no = ErrorResponse::new(None);
        *no.status_mut() = StatusCode::FORBIDDEN;
        Err(no)
    };
    let espera = Duration::from_secs(10);
    let Ok(Ok(mut ws)) = timeout(espera, accept_hdr_async_with_config(tcp, revisar, Some(config))).await else {
        return;
    };
    let Ok(Some(Ok(Message::Text(primero)))) = timeout(espera, ws.next()).await else {
        return;
    };
    let Some((codigo, suya)) = codigo_de(&primero) else { return };
    if suya.as_deref() != Some(&*version) {
        // Fuera de la sala: ni ve a los demás ni ellos a él.
        while let Some(Ok(m)) = ws.next().await {
            if let Message::Text(t) = m {
                if let Some(r) = rechazo(&t, &version) {
                    if ws.send(Message::text(r)).await.is_err() {
                        return;
                    }
                }
            }
        }
        return;
    }
    let (envio, mut recibo) = mpsc::channel(COLA);
    {
        let mut s = salas.lock().await;
        let sala = s.entry(codigo.clone()).or_default();
        if sala.len() >= MAX_SALA {
            return;
        }
        sala.push((id, envio));
    }
    loop {
        tokio::select! {
            sale = recibo.recv() => match sale {
                Some(m) => if ws.send(m).await.is_err() { break },
                None => break, // iba tan atrasado que se le sacó de la sala: que vuelva a conectar
            },
            entra = ws.next() => match entra {
                Some(Ok(m @ Message::Text(_))) => {
                    if let Some(sala) = salas.lock().await.get_mut(&codigo) {
                        sala.retain(|(otro, tx)| *otro == id || tx.try_send(m.clone()).is_ok());
                    }
                }
                Some(Ok(Message::Close(_))) | Some(Err(_)) | None => break,
                Some(Ok(_)) => {}
            },
        }
    }
    let mut s = salas.lock().await;
    if let Some(sala) = s.get_mut(&codigo) {
        sala.retain(|(otro, _)| *otro != id);
        if sala.is_empty() {
            s.remove(&codigo);
        }
    }
}

#[cfg(test)]
mod pruebas {
    use super::*;
    use tokio_tungstenite::connect_async;

    async fn unir(dir: &str, union: &str, jid: &str) -> impl StreamExt<Item = String> + Unpin {
        let (mut ws, _) = connect_async(dir).await.unwrap();
        ws.send(Message::text(union)).await.unwrap();
        ws.send(Message::text(format!(r#"{{"t":"hola","jid":"{jid}"}}"#))).await.unwrap();
        Box::pin(ws.filter_map(|m| async { m.ok().and_then(|m| m.into_text().ok()).map(|t| t.to_string()) }))
    }

    #[tokio::test]
    async fn solo_entra_la_misma_version() {
        let oyente = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let dir = format!("ws://{}", oyente.local_addr().unwrap());
        tokio::spawn(servir(oyente, "0.3.2".into()));
        let mut dueno = unir(&dir, r#"{"t":"union","codigo":"ABCD","v":"0.3.2"}"#, "dueno").await;
        // La 0.3.1 y anteriores no mandan versión.
        for (union, jid) in [(r#"{"t":"union","codigo":"ABCD"}"#, "vieja"), (r#"{"t":"union","codigo":"ABCD","v":"0.3.3"}"#, "nueva")] {
            let r = unir(&dir, union, jid).await.next().await.unwrap();
            let r: serde_json::Value = serde_json::from_str(&r).unwrap();
            assert_eq!((&r["t"], &r["a"], &r["v"]), (&"rechazo".into(), &jid.into(), &"0.3.2".into()));
            assert!(r["motivo"].as_str().unwrap().chars().count() <= 120);
        }
        let _igual = unir(&dir, r#"{"t":"union","codigo":"ABCD","v":"0.3.2"}"#, "igual").await;
        // El primer mensaje que llega al anfitrión es el del que sí entra.
        assert!(dueno.next().await.unwrap().contains("igual"));
    }
}

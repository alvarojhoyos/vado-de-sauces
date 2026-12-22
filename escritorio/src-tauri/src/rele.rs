//! Relé del multijugador en red local: corre en el PC del anfitrión y reenvía lo que envía un
//! jugador a los demás de su sala. No interpreta el juego: solo lee el código de la sala del
//! primer mensaje ({"t":"union","codigo":"ABCD"}). No depende de Tauri, así se prueba suelto.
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

pub async fn servir(oyente: TcpListener) {
    let salas = Salas::default();
    let mut id = 0u64;
    loop {
        match oyente.accept().await {
            Ok((tcp, _)) => {
                id += 1;
                tokio::spawn(atender(tcp, id, salas.clone()));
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

fn codigo_de(texto: &str) -> Option<String> {
    let v: serde_json::Value = serde_json::from_str(texto).ok()?;
    let c = v.get("codigo")?.as_str()?;
    (v.get("t")?.as_str()? == "union" && c.len() == 4 && c.bytes().all(|b| b.is_ascii_uppercase()))
        .then(|| c.to_owned())
}

async fn atender(tcp: TcpStream, id: u64, salas: Salas) {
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
    let Some(codigo) = codigo_de(&primero) else { return };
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

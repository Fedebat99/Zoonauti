// Multigiocatore peer-to-peer con PeerJS: l'host tiene lo stato, i client inviano azioni.
const PEER_SRC = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
const PREFIX = 'zoonauti-party-';

function loadPeer() {
  if (window.Peer) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = PEER_SRC; s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Serve una connessione a internet per il multigiocatore.'));
    document.head.appendChild(s);
  });
}

export function makeCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = ''; for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)];
  return c;
}

// Host: crea il party e restituisce funzioni per comunicare
export async function hostParty(handlers) {
  await loadPeer();
  for (let attempt = 0; attempt < 4; attempt++) {
    const code = makeCode();
    try {
      const peer = await new Promise((resolve, reject) => {
        const p = new window.Peer(PREFIX + code, { debug: 0 });
        p.on('open', () => resolve(p));
        p.on('error', (e) => reject(e));
      });
      const conns = new Map(); // conn -> pid
      peer.on('connection', (conn) => {
        conn.on('data', (msg) => handlers.onMessage(conn, msg));
        conn.on('close', () => { const pid = conns.get(conn); conns.delete(conn); handlers.onLeave && handlers.onLeave(pid); });
        conn.on('error', () => {});
      });
      peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* ignora */ } });
      return {
        code,
        bind(conn, pid) { conns.set(conn, pid); },
        send(conn, msg) { if (conn.open) conn.send(msg); },
        broadcast(msg) { for (const c of conns.keys()) if (c.open) c.send(msg); },
        close() { peer.destroy(); },
      };
    } catch (e) {
      if (e && e.type === 'unavailable-id') continue;
      throw new Error('Impossibile creare il party: ' + ((e && e.message) || e));
    }
  }
  throw new Error('Impossibile creare il party, riprova.');
}

// Client: si unisce con il codice
export async function joinParty(code, handlers) {
  await loadPeer();
  const peer = await new Promise((resolve, reject) => {
    const p = new window.Peer(undefined, { debug: 0 });
    p.on('open', () => resolve(p));
    p.on('error', (e) => reject(e));
  });
  const conn = peer.connect(PREFIX + code.trim().toUpperCase(), { reliable: true });
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('Party non trovato. Controlla il codice.')), 12000);
    conn.on('open', () => { clearTimeout(t); resolve(); });
    peer.on('error', (e) => { clearTimeout(t); reject(new Error(e.type === 'peer-unavailable' ? 'Party non trovato. Controlla il codice.' : 'Errore di connessione.')); });
  });
  conn.on('data', (msg) => handlers.onMessage(msg));
  conn.on('close', () => handlers.onClose && handlers.onClose());
  return { send(msg) { if (conn.open) conn.send(msg); }, close() { peer.destroy(); } };
}

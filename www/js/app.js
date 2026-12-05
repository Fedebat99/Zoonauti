// Zoonauti – interfaccia e controllo partita
import * as E from './engine.js';
import { HEROES, ENEMIES, BOSSES, MODULES, ITEMS, STAT_MAX } from './data.js';
import { hostParty, joinParty } from './net.js';
import { ENEMY_ART, BOSS_ART, DRONE_ART, OBJ_ART, artSvg } from './art.js';
import { unlockAudio, sfx, music, audioPrefs, setAudioPrefs, TRACKS } from './audio.js';
import * as P from './pass.js';

const app = document.getElementById('app');
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignora */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignora */ } },
};
const S = {
  screen: 'home', name: store.get('zoo_name') || '', mode: null, myId: null, state: null,
  lobby: null, net: null, code: '', pick: null, err: '',
  ui: { mode: 'move', sel: [], info: null, modal: null, asg: [0, 1, 2], asgKey: '', pickDie: null },
  anim: null, lastEv: 0, snap: null, runXp: 0, runUnlocks: [], runStartLevel: 1,
};
if (!store.get('zoo_pid')) store.set('zoo_pid', 'p' + Math.random().toString(36).slice(2, 10));
const PID = store.get('zoo_pid') || ('p' + Math.random().toString(36).slice(2, 10));

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let toastTimer;
function toast(msg) {
  const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

// ---------- icone ----------
const ICON = {
  C: '<rect x="4" y="8" width="16" height="11" rx="2" fill="#8A5A2B" stroke="#F2A541" stroke-width="1.5"/><path d="M4 12h16" stroke="#F2A541" stroke-width="1.5"/><rect x="11" y="11" width="2" height="3" fill="#F2A541"/>',
  L: '<rect x="4" y="8" width="16" height="11" rx="2" fill="#8A5A2B" stroke="#F2A541" stroke-width="1.5"/><path d="M4 12h16" stroke="#F2A541" stroke-width="1.5"/><rect x="9.5" y="12.5" width="5" height="4" rx="1" fill="#DDE6F0"/><path d="M10.5 12.5v-1.5a1.5 1.5 0 0 1 3 0v1.5" stroke="#DDE6F0" stroke-width="1.3" fill="none"/>',
  H: '<rect x="4" y="4" width="16" height="16" rx="3" fill="#5FD0A8"/><path d="M12 7v10M7 12h10" stroke="#0E1626" stroke-width="3"/>',
  O: '<rect x="8.5" y="6" width="7" height="14" rx="3" fill="#DDE6F0"/><rect x="10.5" y="3" width="3" height="3" fill="#4FD1C5"/><text x="12" y="15.5" font-size="5" text-anchor="middle" font-weight="700" fill="#0E1626">O2</text>',
  E: '<path d="M12 3l7 7-7 11-7-11z" fill="#B794F6" stroke="#EEF2F7" stroke-width="1"/><path d="M5 10h14" stroke="#EEF2F7" stroke-width="1"/>',
  M: '<path d="M12 4v15M5 7h14M8 19h8" stroke="#E6C15A" stroke-width="1.8" fill="none"/><path d="M3 12a2.5 2.5 0 0 0 5 0zM16 12a2.5 2.5 0 0 0 5 0z" fill="#E6C15A"/><path d="M5.5 7l-2.5 5M5.5 7l2.5 5M18.5 7l-2.5 5M18.5 7l2.5 5" stroke="#E6C15A" stroke-width="1"/>',
  P: '<rect x="7" y="3" width="10" height="18" rx="5" fill="none" stroke="#4FD1C5" stroke-width="1.8"/><circle cx="12" cy="9" r="2" fill="#EEF2F7"/><rect x="10" y="11.5" width="4" height="5" rx="1" fill="#EEF2F7"/>',
  A: '<path d="M12 2l2 6 6-2-4 5 5 3-6 1 1 6-4-4-4 4 1-6-6-1 5-3-4-5 6 2z" fill="#F2A541"/>',
  Z: '<circle cx="12" cy="10" r="6" fill="#FF7A59"/><rect x="8.5" y="14" width="7" height="5" rx="1" fill="#FF7A59"/><circle cx="9.8" cy="10" r="1.6" fill="#0E1626"/><circle cx="14.2" cy="10" r="1.6" fill="#0E1626"/><path d="M10.5 16v3M12 16v3M13.5 16v3" stroke="#0E1626" stroke-width="1"/>',
  T: '<rect x="3" y="5" width="18" height="13" rx="2" fill="#123A33" stroke="#5FD0A8" stroke-width="1.5"/><text x="12" y="15.5" font-size="9" font-weight="800" text-anchor="middle" fill="#5FD0A8">T</text>',
  X: '<rect x="3" y="3" width="18" height="18" rx="2" fill="#33435F" stroke="#6E93D6" stroke-width="1.2"/><path d="M3 3l18 18M21 3L3 21" stroke="#6E93D6" stroke-width="1"/>',
};
const svg = (sym, cls = 'obj') => (OBJ_ART[sym] ? artSvg(OBJ_ART[sym], cls) : `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[sym] || ''}</svg>`);
const enemyArt = (e) => (e.boss ? BOSS_ART[e.bossId] : ENEMY_ART[e.type]);
// ---------- arte (atlante: ritratti, volti, texture delle caselle) ----------
const ART = { url: 'zoonauti-arte.webp', W: 2400, H: 508 };
const ART_IDX = { ursa: 0, rakka: 1, vex: 2, kiro: 3, strix: 4, pell: 5, gekk: 6, brann: 7 };
const TILE = { floor: [0, 1, 2], X: 3, D: 4, W: 5, V: 6 };
function spr(x, y, w, h) {
  return `background-image:url(${ART.url});background-size:${(ART.W / w) * 100}% ${(ART.H / h) * 100}%;background-position:${(x / (ART.W - w)) * 100}% ${(y / (ART.H - h)) * 100}%;`;
}
const portraitStyle = (hero) => spr(ART_IDX[hero] * 300, 0, 300, 380);
const faceStyle = (hero) => spr(ART_IDX[hero] * 128, 380, 128, 128);
const tileStyle = (j) => spr(1024 + j * 128, 380, 128, 128);
const hasArt = (hero) => S.art && ART_IDX[hero] != null;
function cellTile(terr, c, r) {
  if (!S.art) return '';
  if (terr && TILE[terr] != null) return tileStyle(TILE[terr]);
  return tileStyle((c * 7 + r * 13) % 5 === 0 ? TILE.floor[2] : TILE.floor[0]);
}
// Se l'atlante non c'è, lo costruisce al volo dalle due tavole originali (eroi e mappa) caricate in www/.
const SHEETS = { heroes: ['eroi.jpg', '1000197724.jpg'], map: ['mappa.jpg', '1000197721.jpg'] };
// coordinate sulle tavole a 1932 px di larghezza
const CUT_PORTRAIT = [[30, 150, 480], [510, 150, 960], [978, 150, 1420], [1445, 150, 1905], [30, 1110, 500], [525, 1110, 960], [980, 1110, 1420], [1445, 1110, 1905]];
const CUT_FACE = [[240, 150, 410, 320], [620, 190, 840, 410], [1150, 160, 1320, 330], [1600, 200, 1780, 380], [200, 1130, 380, 1310], [760, 1220, 940, 1400], [1065, 1140, 1265, 1340], [1560, 1160, 1760, 1360]];
const CUT_TILE = [[874, 972, 963, 1061], [874, 972, 963, 1061], [970, 1555, 1059, 1644], [1190, 1340, 1270, 1420], [785, 785, 865, 865], [500, 1260, 640, 1400], [874, 972, 963, 1061]];
const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function firstImg(list) { for (const n of list) { try { return await loadImg(n); } catch (e) { /* prova il prossimo nome */ } } return null; }
async function buildArt() {
  const [h, m] = await Promise.all([firstImg(SHEETS.heroes), firstImg(SHEETS.map)]);
  if (!h || !m) return null;
  const c = document.createElement('canvas'); c.width = ART.W; c.height = ART.H;
  const g = c.getContext('2d'); g.fillStyle = '#0E1626'; g.fillRect(0, 0, c.width, c.height);
  const kh = h.naturalWidth / 1932, km = m.naturalWidth / 1932;
  const cut = (img, k, b, dx, dy, dw, dh) => g.drawImage(img, b[0] * k, b[1] * k, (b[2] - b[0]) * k, (b[3] - b[1]) * k, dx, dy, dw, dh);
  CUT_PORTRAIT.forEach(([x0, y0, x1], i) => cut(h, kh, [x0, y0, x1, y0 + ((x1 - x0) * 380) / 300], i * 300, 0, 300, 380));
  CUT_FACE.forEach((b, i) => cut(h, kh, b, i * 128, 380, 128, 128));
  CUT_TILE.forEach((b, j) => cut(m, km, b, 1024 + j * 128, 380, 128, 128));
  g.fillStyle = 'rgba(60,200,110,.35)'; g.fillRect(1024 + 6 * 128, 380, 128, 128);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88));
  return blob ? { atlas: URL.createObjectURL(blob), map: m.src } : null;
}
(async () => {
  let ok = await loadImg(ART.url).then(() => true, () => false);
  if (!ok) {
    const b = await buildArt().catch(() => null);
    if (b) { ART.url = b.atlas; document.documentElement.style.setProperty('--sfondo', `url("${b.map}")`); ok = true; }
  }
  if (ok) { S.art = true; document.body.classList.add('art'); render(); }
})();

const ENEMY_COLOR = { R: '#E5484D', N: '#1b1b1b', G: '#7d8696', O1: '#E5873A', O2: '#E5873A', B: '#C4501F' };

// ---------- invio azioni ----------
function send(a) {
  if (S.mode === 'client') { S.net.send({ t: 'act', a }); return; }
  const err = E.apply(S.state, S.myId, a);
  if (err) toast(err);
  afterChange();
}
function afterChange() {
  if (S.mode === 'host' && S.net) S.net.broadcast({ t: 'state', state: S.state });
  render();
}

// ---------- multigiocatore ----------
async function createParty(sv) {
  if (!sv && !S.name.trim()) return toast('Scrivi il tuo nome.');
  S.err = ''; S.screen = 'loading'; render();
  try {
    S.lobby = sv ? (sv.lobby || { players: [] }) : { players: [{ id: PID, name: S.name.trim(), hero: null, cos: P.myCosmetics() }] };
    S.net = await hostParty({
      onMessage(conn, msg) {
        if (msg.t === 'hello') {
          S.net.bind(conn, msg.pid);
          if (S.state) {
            if (S.state.players.some((p) => p.id === msg.pid)) {
              const lp = S.lobby.players.find((p) => p.id === msg.pid); if (lp && msg.cos) lp.cos = { ...msg.cos, skin: (lp.cos && lp.cos.skin) || '' };
              S.net.send(conn, { t: 'lobby', lobby: S.lobby }); S.net.send(conn, { t: 'state', state: S.state });
            }
            else S.net.send(conn, { t: 'err', msg: 'La partita è già iniziata.' });
            return;
          }
          if (S.lobby.players.length >= 4 && !S.lobby.players.some((p) => p.id === msg.pid)) { S.net.send(conn, { t: 'err', msg: 'Il party è pieno (4 giocatori).' }); return; }
          if (!S.lobby.players.some((p) => p.id === msg.pid)) S.lobby.players.push({ id: msg.pid, name: String(msg.name).slice(0, 16), hero: null, cos: msg.cos || null });
          S.net.broadcast({ t: 'lobby', lobby: S.lobby }); render();
        } else if (msg.t === 'pick' && !S.state) {
          const pl = S.lobby.players.find((p) => p.id === msg.pid);
          if (pl && !S.lobby.players.some((p) => p.hero === msg.hero && p.id !== msg.pid) && HEROES[msg.hero]) { pl.hero = msg.hero; if (msg.cos) pl.cos = msg.cos; }
          S.net.broadcast({ t: 'lobby', lobby: S.lobby }); render();
        } else if (msg.t === 'act' && S.state) {
          const err = E.apply(S.state, msg.pid, msg.a);
          if (err) S.net.send(conn, { t: 'err', msg: err });
          afterChange();
        }
      },
      onLeave(pid) {
        if (!S.state && pid) { S.lobby.players = S.lobby.players.filter((p) => p.id !== pid); S.net.broadcast({ t: 'lobby', lobby: S.lobby }); render(); }
        else if (pid) toast('Un giocatore si è disconnesso: può rientrare con lo stesso codice.');
      },
    });
    S.mode = 'host'; S.myId = PID; S.code = S.net.code;
    if (sv) {
      S.state = sv.state; S.lastEv = S.state.evSeq; resetUi(); S.screen = 'game'; S.snap = snapOf(S.state);
      toast(`Partita ripresa! Codice per gli amici: ${S.code}`);
    } else S.screen = 'lobby';
    render();
  } catch (e) { S.screen = 'home'; S.err = e.message; render(); }
}
async function joinWithCode(code) {
  if (!S.name.trim()) return toast('Scrivi il tuo nome.');
  if (!/^[A-Z0-9]{6}$/i.test(code.trim())) return toast('Il codice ha 6 caratteri.');
  S.err = ''; S.screen = 'loading'; render();
  try {
    S.net = await joinParty(code, {
      onMessage(msg) {
        if (msg.t === 'lobby') { S.lobby = msg.lobby; if (S.screen !== 'game') S.screen = 'lobby'; render(); }
        else if (msg.t === 'state') { const first = !S.state; S.state = msg.state; if (first) { S.lastEv = msg.state.evSeq; beginRun(); firstGuide(); } S.screen = 'game'; render(); }
        else if (msg.t === 'err') toast(msg.msg);
      },
      onClose() { toast('Connessione con l\'host persa.'); },
    });
    S.mode = 'client'; S.myId = PID; S.code = code.toUpperCase();
    S.net.send({ t: 'hello', pid: PID, name: S.name.trim().slice(0, 16), cos: P.myCosmetics() });
  } catch (e) { S.screen = 'join'; S.err = e.message; render(); }
}
function pickHero(id) {
  if (S.mode === 'client') { S.net.send({ t: 'pick', pid: PID, hero: id, cos: P.myCosmetics(id) }); return; }
  if (S.mode === 'host') {
    const me = S.lobby.players.find((p) => p.id === PID);
    if (S.lobby.players.some((p) => p.hero === id && p.id !== PID)) return;
    me.hero = id; me.cos = P.myCosmetics(id); S.net.broadcast({ t: 'lobby', lobby: S.lobby }); render(); return;
  }
  S.pick = id; render();
}
function startSolo() {
  if (!S.pick) return toast('Scegli un eroe.');
  S.mode = 'sp'; S.myId = 'solo';
  S.state = E.newGame([{ id: 'solo', name: S.name.trim() || HEROES[S.pick].name, hero: S.pick }]);
  S.screen = 'game'; resetUi(); beginRun(); firstGuide(); render();
}
function startParty() {
  if (S.lobby.players.some((p) => !p.hero)) return toast('Tutti devono scegliere un eroe.');
  S.state = E.newGame(S.lobby.players.map((p) => ({ id: p.id, name: p.name, hero: p.hero })));
  S.screen = 'game'; resetUi(); beginRun(); firstGuide(); afterChange();
}
function firstGuide() { if (!store.get('zoo_guide')) { store.set('zoo_guide', '1'); S.ui.modal = 'rules'; S.ui.rulePage = 0; } }
function resetUi() { S.ui = { mode: 'move', sel: [], info: null, modal: null, asg: [0, 1, 2], asgKey: '', pickDie: null }; }
function backHome() { if (S.net) { try { S.net.close(); } catch (e) { /* ignora */ } } S.net = null; S.mode = null; S.state = null; S.anim = null; S.snap = null; S.lobby = null; S.pick = null; S.screen = 'home'; resetUi(); render(); }

// ---------- salvataggio partita ----------
const SAVE_KEY = 'zoo_save';
function readSave() { try { const sv = JSON.parse(store.get(SAVE_KEY) || 'null'); return sv && sv.v === 1 && sv.state ? sv : null; } catch (e) { return null; } }
function autosave() {
  if (S.screen !== 'game' || !S.state || !(S.mode === 'sp' || S.mode === 'host')) return;
  if (S.state.phase === 'won' || S.state.phase === 'lost') { store.del(SAVE_KEY); return; }
  store.set(SAVE_KEY, JSON.stringify({ v: 1, mode: S.mode, myId: S.myId, state: S.state, lobby: S.lobby, runXp: S.runXp, runStartLevel: S.runStartLevel, t: Date.now() }));
}
// Dopo il caricamento i numeri dei nemici vengono rinumerati, così i nuovi nemici non si sovrappongono ai vecchi.
function renumberUids(st) {
  const rooms = [st.bossRoom, ...st.players.map((p) => p.room)].filter(Boolean);
  let max = 1e9; const map = new Map();
  for (const r of rooms) for (const x of [...(r.enemies || []), ...(r.drones || [])]) if (x.uid >= max) max = x.uid + 1;
  const fix = (u) => { if (u == null || u >= 1e9) return u; if (!map.has(u)) map.set(u, max++); return map.get(u); };
  for (const r of rooms) {
    for (const e of r.enemies || []) { e.uid = fix(e.uid); if (e.tamedBy != null) e.tamedBy = fix(e.tamedBy); }
    for (const d of r.drones || []) d.uid = fix(d.uid);
    for (const k of Object.keys(r.perCombat || {})) { const m = /^mirror(\d+)$/.exec(k); if (m && Number(m[1]) < 1e9) { r.perCombat['mirror' + fix(Number(m[1]))] = r.perCombat[k]; delete r.perCombat[k]; } }
    r.events = [];
  }
}
function resumeGame() {
  const sv = readSave(); if (!sv) return;
  renumberUids(sv.state);
  S.runXp = sv.runXp || 0; S.runStartLevel = sv.runStartLevel || P.passLevel(); S.runUnlocks = [];
  if (sv.mode === 'host') { createParty(sv); return; }
  S.mode = 'sp'; S.myId = sv.myId; S.state = sv.state; S.lastEv = S.state.evSeq;
  resetUi(); S.screen = 'game'; S.snap = snapOf(S.state); render();
}

// ---------- esperienza del Pass ed effetti sonori, ricavati dai cambiamenti di stato ----------
function beginRun() { S.runXp = 0; S.runUnlocks = []; S.runStartLevel = P.passLevel(); S.snap = snapOf(S.state); }
function snapOf(st) {
  const me = st && st.players.find((p) => p.id === S.myId); if (!me) return null;
  const room = E.roomOf(st, me);
  const key = st.phase === 'boss' ? 'boss' : (me.stage === 'room' && room ? `${st.ponte}-${me.done}-${room.mod}` : 'none');
  const t = room && room.hs && room.hs[me.id];
  return {
    phase: st.phase, ponte: st.ponte, key, pv: me.pv, px: me.px, items: me.items.length, scint: me.scint, evo: me.evo,
    combat: !!(room && E.inCombat(st, room)), pos: room && room.heroPos[me.id] ? room.heroPos[me.id].join(',') : '',
    enemies: room ? Object.fromEntries(room.enemies.map((e) => [e.uid, { pv: e.pv, type: e.type, boss: !!e.boss }])) : {},
    turn: t ? `${t.rid}:${t.phase}` : '',
  };
}
const SFX_ORDER = ['victory', 'defeat', 'evolve', 'kill', 'hurt', 'hit', 'item', 'coin', 'spark', 'reward', 'heal', 'alarm', 'door', 'dice', 'step'];
function observe() {
  if (S.screen !== 'game' || !S.state) return;
  const n = snapOf(S.state); const o = S.snap; S.snap = n;
  if (!n || !o) return;
  let xp = 0; const fx = new Set();
  if (n.key === o.key && n.key !== 'none') {
    for (const [uid, e] of Object.entries(o.enemies)) {
      const now = n.enemies[uid];
      if (!now) { if (!e.boss) { xp += ENEMIES[e.type] && ENEMIES[e.type].tier === 'elite' ? P.XP_RULES.elite : P.XP_RULES.minor; fx.add('kill'); } }
      else if (now.pv < e.pv) fx.add('hit');
    }
    if (o.combat && !n.combat) { xp += P.XP_RULES.room; fx.add('reward'); }
    if (!o.combat && n.combat) fx.add('alarm');
    if (n.pos !== o.pos && n.pos && o.pos) fx.add('step');
  } else if (n.key !== 'none' && n.key !== o.key) fx.add('door');
  if (n.ponte > o.ponte) xp += P.XP_RULES.ponte * (n.ponte - o.ponte);
  if (n.scint > o.scint) { xp += P.XP_RULES.spark * (n.scint - o.scint); fx.add('spark'); }
  if (n.evo && !o.evo) { xp += P.XP_RULES.evolve; fx.add('evolve'); }
  if (n.px > o.px) fx.add('coin');
  if (n.items > o.items) fx.add('item');
  if (n.pv > o.pv) fx.add('heal');
  if (n.pv < o.pv && !S.anim) fx.add('hurt');
  if (n.turn !== o.turn && n.turn.endsWith(':energy')) fx.add('dice');
  if (n.phase !== o.phase && n.phase === 'won') { xp += P.XP_RULES.win + P.XP_RULES.boss; fx.clear(); fx.add('victory'); }
  if (n.phase !== o.phase && n.phase === 'lost') { xp += P.XP_RULES.lose; fx.clear(); fx.add('defeat'); }
  SFX_ORDER.filter((k) => fx.has(k)).slice(0, 2).forEach((k, i) => setTimeout(() => sfx(k), i * 120));
  if (xp > 0) gainXp(xp);
}
function gainXp(xp) {
  S.runXp += xp;
  const got = P.addXp(xp);
  const d = document.createElement('div'); d.className = 'xpfloat'; d.textContent = `+${xp} PE`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1500);
  if (got.length) {
    S.runUnlocks.push(...got);
    const last = got[got.length - 1];
    setTimeout(() => sfx('levelup'), 350);
    toast(`Pass livello ${last.level}! Sbloccato: ${last.reward.name}`);
  }
}
// cosmetici di un giocatore (i miei dal Pass, quelli degli altri dal party)
function cosOf(pid) {
  const p = S.state && S.state.players.find((x) => x.id === pid);
  if (pid === S.myId || S.mode === 'sp') return P.myCosmetics(p && p.hero);
  const lp = S.lobby && S.lobby.players.find((x) => x.id === pid);
  return (lp && lp.cos) || {};
}
function musicFor() {
  if (S.screen === 'pass' && S.ui.preview) return S.ui.preview;
  if (S.screen !== 'game' || !S.state) return 'tema';
  const st = S.state;
  if (st.phase === 'won' || st.phase === 'lost') return null;
  if (st.phase === 'boss') return 'boss';
  const me = myPlayer(); const room = me && E.roomOf(st, me);
  if (room && E.inCombat(st, room)) return 'scontro';
  return P.equipped('music').id;
}

// ---------- schermate ----------
const STAT_LABEL = { vel: 'Velocità', att: 'Attacco', dif: 'Difesa', gitt: 'Gittata' };
function statRow(f, up) {
  const u = up || { vel: 0, att: 0, dif: 0, gitt: 0 };
  return `<div class="stats">${[['PV', f.pv], ['VEL', f.vel + u.vel], ['ATT', f.att + u.att], ['DIF', f.dif + u.dif], ['GITT', f.gitt + u.gitt]].map(([k, v]) => `<div class="stat"><b>${v}</b><span>${k}</span></div>`).join('')}</div>`;
}
function heroCard(id, sel, taken, takenBy) {
  const h = HEROES[id];
  return `<div class="hero-card ${sel ? 'sel' : ''} ${taken ? 'taken' : ''}" data-act="pick" data-id="${id}">
    ${hasArt(id) ? `<div class="portrait" style="${portraitStyle(id)};--hc:${h.color};${skinCss(id)}"></div>` : `<div class="avatar" style="background:${h.color}">${h.name[0]}</div>`}
    <div class="hname">${h.name}</div><div class="hrole">${h.animal} · ${h.role}${takenBy ? ' · ' + esc(takenBy) : ''}</div>
    ${statRow(h.base)}
  </div>`;
}
function skinCss(hero) { const sk = P.skinFor(hero); return sk ? `filter:${sk.filter}` : ''; }
function xpBar() {
  const li = P.levelInfo(P.passXp());
  const pct = li.need ? Math.round((li.into / li.need) * 100) : 100;
  return `<div class="xpbar"><span style="width:${pct}%"></span></div><div class="sub xpnum">${li.need ? `${li.into} / ${li.need} PE per il livello ${li.level + 1}` : 'Livello massimo raggiunto!'}</div>`;
}
function saveCard() {
  const sv = readSave(); if (!sv) return '';
  const p = sv.state.players.find((x) => x.id === sv.myId) || sv.state.players[0];
  const where = sv.state.phase === 'boss' ? 'Ponte di comando' : 'Ponte ' + ['', 'I', 'II', 'III'][Math.min(3, sv.state.ponte)];
  return `<div class="card savecard"><div class="kicker">Partita salvata</div>
    <div class="row" style="justify-content:space-between;margin:6px 0 10px"><b>${esc(E.heroName(p))}</b><span class="sub">${where} · ${sv.mode === 'host' ? 'multigiocatore' : 'da solo'}</span></div>
    <div class="row"><button class="btn primary" data-act="resume" style="flex:2">Continua partita</button><button class="btn small" data-act="drop-save" style="flex:1">Abbandona</button></div></div>`;
}
function heroDetail(id) {
  const h = HEROES[id];
  return `<div class="card detail"><b>${h.base.ability.name}</b> · ${h.base.ability.text}<br><b>${h.base.talent.name}</b> · ${h.base.talent.text}<br><span class="muted">Scintilla: ${h.base.spark}</span><br><span class="muted">Evoluto: ${h.evo.name} · ${h.evo.ability.name}</span></div>`;
}

function viewHome() {
  return `<div class="home">
    <div class="home-art"></div>
    <div class="logo">ZOONAUTI</div>
    <div class="tag">Dungeon crawler a dadi sull'Arca dei Precursori</div>
    ${saveCard()}
    <div class="card stack">
      <label class="kicker" for="nm">Il tuo nome</label>
      <input id="nm" class="field" maxlength="16" value="${esc(S.name)}" placeholder="Nome" autocomplete="off">
      <div class="sub">Titolo: <b class="titlebadge">${esc(P.equipped('title').name)}</b></div>
    </div>
    <button class="btn primary" data-act="go-solo">${readSave() ? 'Nuova partita da solo' : 'Gioca da solo'}</button>
    <button class="btn" data-act="go-host">Crea partita multigiocatore</button>
    <button class="btn" data-act="go-join">Unisciti con un codice</button>
    ${S.err ? `<div class="center" style="color:var(--rosso)">${esc(S.err)}</div>` : ''}
    <div class="card passcard" data-act="pass"><div class="row" style="justify-content:space-between"><div><div class="kicker">Pass Zoonauta</div><div class="sub">Gratis · premi per sempre</div></div><div class="passlv">${P.passLevel()}<span>/100</span></div></div>${xpBar()}</div>
    <div class="row"><button class="btn small" data-act="rules" style="flex:1">Come si gioca</button><button class="btn small" data-act="legend" style="flex:1">Legenda</button><button class="btn small" data-act="settings" style="flex:1">Audio</button></div>
  </div>`;
}
function viewSoloPick() {
  return `<div class="stack">
    <div class="row" style="justify-content:space-between"><button class="btn small" data-act="home">‹ Menu</button><div class="kicker">Scegli il tuo eroe</div><span></span></div>
    <div class="heroes">${Object.keys(HEROES).map((id) => heroCard(id, S.pick === id)).join('')}</div>
    ${S.pick ? heroDetail(S.pick) : '<div class="center muted">Tocca un eroe per vedere i suoi poteri.</div>'}
    <button class="btn primary" data-act="start-solo" ${S.pick ? '' : 'disabled'}>Entra nell'Arca</button>
  </div>`;
}
function viewJoin() {
  return `<div class="stack" style="padding-top:8vh">
    <button class="btn small" data-act="home" style="align-self:flex-start">‹ Menu</button>
    <div class="kicker center">Codice della partita</div>
    <input id="code" class="field code" maxlength="6" placeholder="------" autocomplete="off" value="${esc(S.code)}">
    <button class="btn primary" data-act="join">Unisciti</button>
    ${S.err ? `<div class="center" style="color:var(--rosso)">${esc(S.err)}</div>` : ''}
  </div>`;
}
function viewLobby() {
  const L = S.lobby || { players: [] };
  const me = L.players.find((p) => p.id === PID);
  const takenBy = (id) => L.players.find((p) => p.hero === id && p.id !== PID);
  return `<div class="stack">
    <div class="row" style="justify-content:space-between"><button class="btn small" data-act="home">‹ Esci</button><div class="kicker">Party</div><span></span></div>
    <div class="card center"><div class="sub">Codice da condividere</div><div class="partycode">${esc(S.code)}</div></div>
    <div class="plist">${L.players.map((p) => `<div class="pitem"><span>${esc(p.name)}${p.id === PID ? ' (tu)' : ''}<br><span class="sub">${esc((p.cos && p.cos.title) || 'Zoonauta')} · Pass ${(p.cos && p.cos.level) || 1}</span></span><span class="muted">${p.hero ? HEROES[p.hero].name : 'sceglie…'}</span></div>`).join('')}</div>
    <div class="kicker">Scegli il tuo eroe</div>
    <div class="heroes">${Object.keys(HEROES).map((id) => { const t = takenBy(id); return heroCard(id, me && me.hero === id, !!t, t && t.name); }).join('')}</div>
    ${me && me.hero ? heroDetail(me.hero) : ''}
    ${S.mode === 'host' ? `<button class="btn primary" data-act="start-party">Inizia la partita (${L.players.length}/4)</button>` : '<div class="center muted">In attesa che l\'host avvii la partita…</div>'}
  </div>`;
}

// ---------- dadi ----------
const PIPS = { 1: [[12, 12]], 2: [[7, 7], [17, 17]], 3: [[7, 7], [12, 12], [17, 17]], 4: [[7, 7], [17, 7], [7, 17], [17, 17]], 5: [[7, 7], [17, 7], [12, 12], [7, 17], [17, 17]], 6: [[7, 6], [17, 6], [7, 12], [17, 12], [7, 18], [17, 18]] };
function dieSvg(n, fill, pip) {
  const dc = P.equipped('dice'); fill = fill || dc.fill; pip = pip || dc.pip;
  return `<svg viewBox="0 0 24 24" class="die"><rect x="1" y="1" width="22" height="22" rx="5" fill="${fill}"/>${(PIPS[n] || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${pip}"/>`).join('')}</svg>`;
}

// ---------- gioco ----------
function myPlayer() { return S.state && S.state.players.find((p) => p.id === S.myId); }
function chips(p) {
  const st = S.state;
  return `<span class="chip pv">♥ ${p.pv}/${E.pvMax(p)}</span><span class="chip px">PX ${p.px}</span><span class="chip ox">O₂ ${p.oss}</span>${p.evo ? '<span class="chip sc">EVOLUTO</span>' : `<span class="chip sc">✦ ${p.scint}/4</span>`}<span class="chip">Soccorsi ${st.soccorsi}</span>`;
}
function viewGame() {
  const st = S.state; const me = myPlayer();
  if (!me) return '<div class="center muted">Caricamento…</div>';
  if ((st.phase === 'won' || st.phase === 'lost') && !S.anim) return viewEnd();
  const ponte = st.bossRoom ? 'Ponte di comando' : 'Ponte ' + ['', 'I', 'II', 'III'][Math.min(3, st.ponte)];
  let main = '';
  if (st.bossRoom) main = viewRoom(me);
  else if (me.stage === 'choose') main = viewChoose(me);
  else if (me.stage === 'room') main = viewRoom(me);
  else main = viewWait(me);
  return `<div class="topbar">
      <div data-act="sheet" style="cursor:pointer"><div class="title-sm">${E.heroName(me)}</div><div class="sub">${ponte}${st.phase === 'explore' ? ' · Modulo ' + Math.min(me.done + 1, 3) + '/3' : ''}</div></div>
      <div class="hud">${chips(me)}<button class="chip help" data-act="legend" aria-label="Legenda">?</button><button class="chip help" data-act="menu" aria-label="Menu">≡</button></div>
    </div>
    ${main}
    ${viewParty()}
    <div class="log" id="log">${st.log.slice(-40).map((l) => `<div class="${l.pid === S.myId ? 'mine' : ''}">${esc(l.t)}</div>`).join('')}</div>
    ${S.anim && !['menu', 'settings', 'rules', 'legend', 'sheet'].includes(S.ui.modal) ? '' : viewModal(me)}`;
}
function viewEnd() {
  const won = S.state.phase === 'won';
  return `<div class="end stack">
    <div class="kicker">${won ? 'Missione compiuta' : 'Missione fallita'}</div>
    <h1 style="color:${won ? 'var(--cyan)' : 'var(--rosso)'}">${won ? 'Vittoria!' : 'Sconfitta'}</h1>
    <div class="muted">${won ? 'Il Boss è caduto e l\'Arca è vostra.' : 'L\'Arca ha avuto la meglio. Riprova con un nuovo percorso.'}</div>
    <div class="card passend"><div class="kicker">Pass Zoonauta</div><div class="bigxp">+${S.runXp} PE</div>
      <div class="sub" style="margin-bottom:6px">Livello ${S.runStartLevel} → <b>${P.passLevel()}</b></div>${xpBar()}
      ${S.runUnlocks.length ? `<div class="kicker" style="margin-top:10px">Premi sbloccati</div>${S.runUnlocks.map((u) => `<div class="prow got">${rewardIcon(u.reward)}<div><b>${esc(u.reward.name)}</b><div class="sub">Livello ${u.level} · ${P.CAT_LABEL[u.reward.cat]}</div></div></div>`).join('')}` : ''}
    </div>
    <div class="log" style="text-align:left">${S.state.log.slice(-12).map((l) => `<div>${esc(l.t)}</div>`).join('')}</div>
    <div class="row"><button class="btn" data-act="pass" style="flex:1">Vai al Pass</button><button class="btn primary" data-act="home" style="flex:1">Torna al menu</button></div>
  </div>`;
}
function viewParty() {
  if (S.state.players.length < 2) return '';
  return `<div class="party">${S.mode === 'host' ? `<div class="sub" style="margin-bottom:4px">Codice partita: <b class="partycode-sm">${esc(S.code)}</b></div>` : ''}${S.state.players.filter((p) => p.id !== S.myId).map((p) => {
    const where = S.state.phase === 'boss' ? 'nello scontro finale' : p.stage === 'room' ? (p.room && p.room.inCombat ? 'combatte: ' : 'esplora: ') + (p.room ? p.room.name : '') : p.stage === 'choose' ? 'sceglie la stanza' : 'all\'Ascensore';
    return `<div class="pp"><span><b>${esc(p.name)}</b> · ${E.heroName(p)}<br><span class="sub">${esc(cosOf(p.id).title || 'Zoonauta')}</span></span><span class="muted">♥ ${p.pv} · ${where}</span></div>`;
  }).join('')}</div>`;
}
function modMini(m) {
  const cells = [];
  const map = {};
  for (const [sym, list] of Object.entries(m.grid)) for (const c of list) map[c[0] + ',' + c[1]] = sym;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const sym = map[c + ',' + r];
    let inner = ''; let bg = '';
    if (sym && 'RNG'.includes(sym)) inner = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="${ENEMY_COLOR[sym]}" stroke="#fff" stroke-width="1.5"/></svg>`;
    else if (sym === 'W') bg = S.art ? tileStyle(TILE.W) : 'background:#05070C';
    else if (sym === 'V') bg = S.art ? tileStyle(TILE.V) : 'background:#3A2556';
    else if (sym === 'D') bg = S.art ? tileStyle(TILE.D) : 'background:#1f4a44';
    else if (sym === 'X' && S.art) bg = tileStyle(TILE.X);
    else if (sym) inner = svg(sym, '');
    if (!bg && S.art) bg = tileStyle(TILE.floor[0]);
    cells.push(`<div style="${bg}">${inner}</div>`);
  }
  const foes = ['R', 'N', 'G'].filter((k) => m.grid[k]).length;
  return { cells: cells.join(''), foes };
}
function viewChoose(me) {
  const list = me.choices.map((id) => MODULES.find((m) => m.id === id));
  return `<div class="kicker center" style="margin:6px 0 10px">Scegli la prossima stanza</div>
    <div class="choices ${list.length > 2 ? 'three' : ''}">${list.map((m) => { const mm = modMini(m); return `<div class="modcard" data-act="choose" data-id="${m.id}"><div class="mname">${m.name}</div><div class="sub">${mm.foes ? mm.foes + (mm.foes > 1 ? ' nemici' : ' nemico') : 'nessun nemico'}</div><div class="mini">${mm.cells}</div></div>`; }).join('')}</div>
    <div class="hint">Entrare costa 1 Ossigeno.</div>`;
}
function viewWait() {
  const others = S.state.players.filter((p) => p.stage !== 'wait').map((p) => esc(p.name));
  return `<div class="card center stack" style="margin:16px 0">
    <div class="kicker">Ascensore</div>
    <div>Hai completato il Ponte. ${others.length ? 'In attesa di: ' + others.join(', ') + '.' : ''}</div>
    <div class="sub">All'Ascensore potete scambiarvi i Reperti dallo Zaino.</div>
    <button class="btn" data-act="bag">Zaino</button>
  </div>`;
}

// posizioni durante l'animazione del turno nemico
function enemyPos(e) { return (S.anim && S.anim.pos[e.uid]) || e.pos; }
function enemyHidden(e) { return S.anim && S.anim.hidden.includes(e.uid); }
function figureHtml(room, c) {
  const st = S.state;
  const flash = S.anim ? S.anim.flash : {};
  for (const [pid, pos] of Object.entries(room.heroPos)) if (pos[0] === c[0] && pos[1] === c[1]) {
    const p = st.players.find((x) => x.id === pid);
    const face = hasArt(p.hero); const cos = cosOf(pid); const fr = cos.frame;
    return `<div class="fig hero ${face ? 'face' : ''} ${pid === S.myId ? 'me' : ''} ${fr ? 'fr' : ''} ${fr && fr.anim ? 'fa-' + fr.anim : ''} ${flash['h' + pid] ? 'hurt' : ''}" style="background-color:${HEROES[p.hero].color};--hc:${HEROES[p.hero].color};${fr ? '--fc:' + fr.color : ''}">${face ? `<span class="face-img" style="${faceStyle(p.hero)}${cos.skin ? ';filter:' + cos.skin : ''}"></span>` : HEROES[p.hero].name[0]}<span class="pv">${p.pv}</span></div>`;
  }
  const e = room.enemies.find((x) => { const q = enemyPos(x); return q[0] === c[0] && q[1] === c[1] && !enemyHidden(x); });
  if (e) {
    const name = e.boss ? BOSSES[e.bossId].name : ENEMIES[e.type].name;
    const art = enemyArt(e);
    if (art) return `<div class="fig enemy art ${e.boss ? 'boss' : ''} ${flash['e' + e.uid] ? 'atk' : ''}" style="--ec:${ENEMY_COLOR[e.color]}" title="${esc(name)}">${artSvg(art, 'tok')}<span class="pv">${e.pv}</span></div>`;
    return `<div class="fig enemy ${e.boss ? 'boss' : ''} ${flash['e' + e.uid] ? 'atk' : ''}" style="background:${ENEMY_COLOR[e.color]}"><span class="lbl">${esc(name.split(' ')[0].slice(0, 5))}</span><span class="pv">${e.pv}</span></div>`;
  }
  const d = room.drones.find((x) => x.pos[0] === c[0] && x.pos[1] === c[1]);
  if (d) return `<div class="fig drone art">${artSvg(DRONE_ART, 'tok')}<span class="pv">${d.hp}</span></div>`;
  return '';
}
function highlights(me, room) {
  const st = S.state; const hl = {}; const mode = S.ui.mode;
  if (S.anim) return hl;
  const combat = E.inCombat(st, room);
  if (!E.isMyTurn(st, me) || me.pending) return hl;
  const myPos = room.heroPos[me.id]; if (!myPos) return hl;
  const t = combat ? room.hs[me.id] : null;
  if (combat && (!t || t.phase !== 'act')) return hl;
  if (mode === 'move') {
    const r = E.reachable(st, me, room, combat ? t.vel : null);
    for (const k of Object.keys(r)) hl[k] = 'hl';
    if (combat) for (const uid of E.attackTargets(st, me)) { const e = room.enemies.find((x) => x.uid === uid); if (t.att >= E.attackCost(st, me, room, e)) hl[E.K(e.pos)] = 'hlr'; }
  } else if (mode === 'ab-target' || mode === 'granata') {
    const gitt = E.heroStats(st, me, room).gitt;
    for (const e of room.enemies) {
      const ok = mode === 'granata' ? E.dist(e.pos, myPos) <= 3 : E.rng(e.pos, myPos) <= gitt && (E.heroForm(me).ability.id === 'perforante' || E.los(room, myPos, e.pos));
      if (ok) hl[E.K(e.pos)] = 'hlr';
    }
  } else if (mode === 'ab-cell') {
    const id = E.heroForm(me).ability.id;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const cell = [c, r]; const k = E.K(cell);
      if (room.terrain[k] === 'X' || room.terrain[k] === 'W' || occupied(room, cell)) continue;
      if (id === 'carica') { const dx = c - myPos[0], dy = r - myPos[1]; const len = Math.max(Math.abs(dx), Math.abs(dy)); if (len && len <= (me.evo ? 5 : 4) && (!dx || !dy || Math.abs(dx) === Math.abs(dy))) hl[k] = 'hla'; }
      else if (id === 'drone') { const mine = room.drones.filter((d) => d.owner === me.id); const full = mine.length >= (me.evo ? 2 : 1); if ((!full && E.dist(cell, myPos) <= 2) || mine.some((d) => E.dist(d.pos, cell) <= 3)) hl[k] = 'hla'; }
    }
  } else if (mode === 'ab-two') {
    const id = E.heroForm(me).ability.id;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const cell = [c, r]; if (occupied(room, cell) && (id === 'illusione' || E.dist(cell, myPos) <= 3)) hl[E.K(cell)] = S.ui.sel.some((x) => x[0] === c && x[1] === r) ? 'hlr' : 'hla'; }
  } else if (mode === 'interact') {
    for (const [k, sym] of Object.entries(room.objects)) { const c = k.split(',').map(Number); if ((sym === 'L' || sym === 'T') && E.dist(c, myPos) <= 1) hl[k] = 'hla'; }
  }
  return hl;
}
const occupied = (room, c) => Object.values(room.heroPos).some((p) => p[0] === c[0] && p[1] === c[1]) || room.enemies.some((e) => e.pos[0] === c[0] && e.pos[1] === c[1]) || room.drones.some((d) => d.pos[0] === c[0] && d.pos[1] === c[1]);

function viewRoom(me) {
  const st = S.state; const room = st.bossRoom || E.roomOf(st, me);
  if (!room) return '';
  const combat = E.inCombat(st, room) || !!S.anim;
  const myTurn = E.isMyTurn(st, me);
  const hl = highlights(me, room);
  let cells = '';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const k = c + ',' + r; const terr = room.terrain[k] || ''; const obj = room.objects[k];
    const fig = figureHtml(room, [c, r]);
    cells += `<div class="cell ${terr} ${r === 4 ? 'entry' : ''} ${hl[k] || ''}" style="${cellTile(terr, c, r)}" data-act="cell" data-c="${c}" data-r="${r}">${fig || (obj ? svg(obj) : (terr === 'X' && !S.art ? svg('X') : ''))}</div>`;
  }
  const t = room.hs && room.hs[me.id];
  let panel = '';
  if (S.anim) panel = `<div class="enemyturn">${esc(S.anim.text)}</div>`;
  else if (!combat) panel = freePanel(me, room);
  else if (st.phase === 'boss' && !myTurn) { const cur = st.players.find((x) => x.id === room.order[room.turn]); panel = `<div class="card center"><div class="kicker">Turno di ${esc(cur.name)}</div><div class="sub">Quando tutti avranno giocato, toccherà ai nemici.</div></div>`; }
  else if (t && t.phase === 'energy') panel = energyPanel(me, room, t);
  else if (t) panel = actPanel(me, room, t);
  return `<div class="row" style="justify-content:space-between"><div class="kicker">${esc(room.name)}</div><div class="sub">${combat ? (st.phase === 'boss' ? 'Round ' + room.round : 'Turno ' + room.round) : 'Stanza libera'}</div></div>
    <div class="board-wrap"><div class="board" style="${P.equipped('board').color ? 'background:' + P.equipped('board').color : ''}">${cells}</div></div>
    ${panel}
    ${combat ? enemyList(room) : ''}
    ${roomLegend(room)}`;
}
function freePanel(me, room) {
  const ab = E.heroForm(me).ability;
  const onShop = room.objects[E.K(room.heroPos[me.id] || [9, 9])] === 'M';
  const btn = (act, label, cls = '') => `<button class="btn small ${cls}" data-act="${act}">${label}</button>`;
  return `<div class="hint">${S.ui.mode === 'interact' ? 'Tocca uno scrigno sigillato adiacente.' : 'Stanza libera: tocca una casella per muoverti e raccogliere gli oggetti.'}</div>
    <div class="actions">${btn('bag', 'Zaino')}${['cura', 'rinascita'].includes(ab.id) ? btn('m-ability', esc(ab.name)) : ''}${btn('m-interact', 'Interagisci', S.ui.mode === 'interact' ? 'active' : '')}${onShop ? btn('shop', 'Mercante', 'warn') : ''}${btn('exit', 'Esci dalla stanza', 'primary')}</div>`;
}
function energyPanel(me, room, t) {
  if (S.ui.asgKey !== String(t.rid)) { S.ui.asg = defaultAssign(t.dice); S.ui.asgKey = String(t.rid); S.ui.pickDie = null; }
  const tot = E.heroTotals(S.state, me, room, S.ui.asg); const base = E.heroStats(S.state, me, room);
  const slots = ['vel', 'att', 'dif'].map((k, i) => {
    const die = S.ui.asg[i];
    return `<div class="slot ${S.ui.pickDie === i ? 'sel' : ''}" data-act="slot" data-i="${i}">
      <div class="slabel">${STAT_LABEL[k]}</div>
      <div class="sdie">${dieSvg(t.dice[die])}</div>
      <div class="stot">${base[k]} + ${t.dice[die]}${k === 'vel' && t.net ? ' − 2' : ''} = <b>${tot[k]}</b></div>
    </div>`;
  }).join('');
  const extra = [];
  if (me.hero === 'vex' && t.flips < (me.evo ? 2 : 1)) extra.push(`<button class="btn small" data-act="flip" ${S.ui.pickDie == null ? 'disabled' : ''}>Scaltra: gira il dado scelto</button>`);
  if (me.hero === 'strix' && (room.perCombat['riav' + me.id] || 0) < (me.evo ? 2 : 1)) extra.push('<button class="btn small" data-act="reroll">Riavvolgere: ritira</button>');
  if (me.items.some((x) => x.id === 'occhio' && x.eq && !x.ex)) extra.push('<button class="btn small" data-act="reroll-occhio">Occhio del Vuoto: ritira</button>');
  return `<div class="card energy">
      <div class="kicker center">Energia · assegna i dadi</div>
      <div class="sub center" style="margin:4px 0 8px">Tocca due dadi per scambiarli. Velocità per muoverti, Attacco per ferire, Difesa contro il turno nemico.</div>
      <div class="slots">${slots}</div>
      ${extra.length ? `<div class="row wrap" style="justify-content:center;margin-top:8px">${extra.join('')}</div>` : ''}
      <button class="btn primary" data-act="assign" style="width:100%;margin-top:10px">Conferma ed entra in azione</button>
    </div>`;
}
function defaultAssign(dice) {
  // il dado più alto in Attacco, il medio in Difesa, il più basso in Velocità
  const idx = [0, 1, 2].sort((a, b) => dice[b] - dice[a]);
  return [idx[2], idx[0], idx[1]];
}
function actPanel(me, room, t) {
  const ab = E.heroForm(me).ability;
  const btn = (act, label, cls = '', dis = false) => `<button class="btn small ${cls}" data-act="${act}" ${dis ? 'disabled' : ''}>${label}</button>`;
  const mode = S.ui.mode;
  const abDis = t.ability;
  return `<div class="points">
      <div class="pt"><span>Velocità</span><b>${t.vel}</b></div>
      <div class="pt"><span>Attacco</span><b>${t.att}</b></div>
      <div class="pt"><span>Difesa</span><b>${t.dif}</b></div>
    </div>
    <div class="hint">${hintText(me, room, t)}</div>
    <div class="actions">${btn('m-ability', esc(ab.name) + ' · 1 O₂', mode.startsWith('ab') ? 'active' : '', abDis)}${btn('bag', 'Zaino')}${btn('m-interact', 'Interagisci', mode === 'interact' ? 'active' : '')}${mode !== 'move' ? btn('m-move', 'Annulla') : ''}${btn('end', 'Fine turno', 'warn')}</div>`;
}
function hintText(me, room, t) {
  const m = S.ui.mode; const id = E.heroForm(me).ability.id;
  if (m === 'ab-target' || m === 'granata') return 'Tocca il nemico bersaglio.';
  if (m === 'ab-cell') return id === 'carica' ? 'Tocca la casella d\'arrivo della Carica (in linea retta).' : 'Tocca la casella del drone.';
  if (m === 'ab-two') return S.ui.sel.length ? 'Tocca la seconda figura.' : 'Tocca la prima figura da scambiare.';
  if (m === 'interact') return 'Tocca uno scrigno sigillato o un terminale adiacente (2 Velocità).';
  const can = E.attackTargets(S.state, me).map((u) => room.enemies.find((e) => e.uid === u)).filter((e) => t.att >= E.attackCost(S.state, me, room, e));
  if (can.length) return 'Rosso = puoi colpire (1 danno per tocco). Azzurro = puoi muoverti (2 dritto, 3 in diagonale).';
  return 'Azzurro = puoi muoverti (2 dritto, 3 in diagonale). Quando hai finito tocca Fine turno.';
}
function enemyList(room) {
  const st = S.state;
  const rows = room.enemies.filter((e) => !enemyHidden(e)).map((e) => {
    const es = E.enemyStats(st, room, e); const d = e.boss ? BOSSES[e.bossId] : ENEMIES[e.type];
    const extra = e.boss ? `Fase ${room.phase2 ? '2' : '1'}: ${room.phase2 ? d.f2 : d.f1}` : d.text;
    const art = enemyArt(e);
    return `<div class="erow">${art ? `<span class="eart" style="--ec:${ENEMY_COLOR[e.color]}">${artSvg(art)}</span>` : `<span class="edot" style="background:${ENEMY_COLOR[e.color]}"></span>`}<div><b>${esc(d.name)}</b> · ♥ ${e.pv}/${e.pvMax}<br><span class="muted">Vel ${es.vel} · Att ${es.att} · Dif ${es.dif} · Gitt ${es.gitt}${e.skip ? ' · salta il turno' : ''}</span><br><span class="sub">${esc(extra)}</span></div></div>`;
  }).join('');
  return `<div class="card enemyinfo" style="margin-top:10px"><div class="kicker" style="margin-bottom:6px">Nemici</div>${rows || '<span class="muted">Nessuno</span>'}</div>`;
}

// ---------- turno nemico animato ----------
function maybeAnimate() {
  const st = S.state; if (!st || S.anim) return;
  if (st.evSeq <= S.lastEv) return;
  const me = myPlayer();
  const room = st.bossRoom || (me && me.room);
  S.lastEv = st.evSeq;
  if (!room || !room.events || room.evId !== st.evSeq || !room.events.length) return;
  const evs = room.events.filter((e) => ['move', 'atk', 'dmg', 'spawn', 'skip'].includes(e.t));
  if (!evs.length) return;
  const pos = {}; const hidden = [];
  for (const ev of evs) {
    if (ev.t === 'move' && !pos[ev.uid]) pos[ev.uid] = ev.from;
    if (ev.t === 'spawn') hidden.push(ev.uid);
  }
  S.anim = { pos, hidden, flash: {}, text: 'Turno dei nemici…', queue: [...evs] };
  render();
  setTimeout(stepAnim, 550);
}
function stepAnim() {
  const a = S.anim; if (!a) return;
  a.flash = {};
  const ev = a.queue.shift();
  if (!ev) { S.anim = null; render(); return; }
  const room = S.state.bossRoom || (myPlayer() || {}).room;
  const en = room && room.enemies.find((e) => e.uid === ev.uid);
  const nm = en ? (en.boss ? BOSSES[en.bossId].name.split(',')[0] : ENEMIES[en.type].name) : 'Nemico';
  const pname = (pid) => { const p = S.state.players.find((x) => x.id === pid); return p ? p.name : ''; };
  let wait = 600;
  sfx({ move: 'enemyStep', atk: 'enemyAtk', dmg: 'hurt', spawn: 'alarm' }[ev.t] || '');
  if (ev.t === 'move') { a.pos[ev.uid] = ev.to; a.text = `${nm} si muove.`; }
  else if (ev.t === 'spawn') { a.hidden = a.hidden.filter((u) => u !== ev.uid); a.text = `Compare ${nm}!`; }
  else if (ev.t === 'skip') { a.text = `${nm} salta il turno.`; wait = 500; }
  else if (ev.t === 'atk') { a.flash['e' + ev.uid] = 1; if (ev.to) a.flash['h' + ev.to] = 1; a.text = ev.to ? `${nm} attacca ${pname(ev.to)}.` : `${nm} attacca un drone.`; }
  else if (ev.t === 'dmg') { a.flash['h' + ev.pid] = 1; a.text = `${pname(ev.pid)}: Attacco ${ev.sum} ÷ Difesa ${ev.dif} = ${ev.n} ${ev.n === 1 ? 'danno' : 'danni'}.`; wait = 1300; }
  render();
  setTimeout(stepAnim, wait);
}

// ---------- finestre ----------
function viewModal(me) {
  const m = S.ui.modal;
  if (me.pending) {
    if (me.pending.type === 'reward') {
      const f = E.heroForm(me);
      const opts = ['vel', 'att', 'dif', 'gitt'].map((k) => { const v = f[k] + me.up[k]; const max = v >= STAT_MAX[k]; return `<button class="btn" data-act="reward" data-k="${k}" ${max ? 'disabled' : ''}>${STAT_LABEL[k]} ${v} → ${max ? 'max' : v + 1}</button>`; }).join('');
      return modal(`<div class="kicker">Stanza conquistata!</div><p>Scegli una ricompensa: potenzia un'abilità <b>oppure</b> curati completamente.</p><div class="rewards">${opts}</div><button class="btn primary" data-act="reward-heal" style="width:100%;margin-top:10px">Cura completa (♥ ${me.pv} → ${E.pvMax(me)})</button>`, false);
    }
    if (me.pending.type === 'altare') return modal(`<div class="kicker">Altare dei Precursori</div><p>Vuoi offrire 2 PV per ottenere una Scintilla?</p><div class="row"><button class="btn primary" data-act="ans-yes" style="flex:1">Offri 2 PV</button><button class="btn" data-act="ans-no" style="flex:1">No</button></div>`, false);
    if (me.pending.type === 'shopItem') {
      return modal(`<div class="kicker">Il Pangolino ti mostra</div>${me.pending.options.map((id, i) => { const it = ITEMS[id]; const cost = Math.max(1, it.value - (me.hero === 'brann' ? 1 : 0)); return `<div class="item"><div><div class="iname">${it.name}</div><div class="itext">${it.text}</div></div><button class="btn small primary" data-act="buy-item" data-i="${i}" ${me.px >= cost ? '' : 'disabled'}>${cost} PX</button></div>`; }).join('')}<button class="btn" data-act="buy-none" style="width:100%;margin-top:12px">Non compro</button>`, false);
    }
  }
  if (!m) return '';
  if (m === 'bag') return modal(viewBag(me));
  if (m === 'sheet') return modal(viewSheet(me));
  if (m === 'shop') return modal(`<div class="kicker">Pangolino mercante</div><p class="muted">Hai ${me.px} PX.</p>
    <div class="item"><div><div class="iname">Riposo rapido</div><div class="itext">Recuperi 2 PV</div></div><button class="btn small primary" data-act="buy" data-w="heal" ${me.px >= 1 ? '' : 'disabled'}>1 PX</button></div>
    <div class="item"><div><div class="iname">Ossigeno</div><div class="itext">Ossigeno +2</div></div><button class="btn small primary" data-act="buy" data-w="oss" ${me.px >= 1 ? '' : 'disabled'}>1 PX</button></div>
    <div class="item"><div><div class="iname">Reperto</div><div class="itext">Vedi 2 Reperti e compra quello che vuoi</div></div><button class="btn small primary" data-act="buy" data-w="item">Guarda</button></div>
    <p class="sub">Per vendere un Reperto (1 PX) aprilo dallo Zaino.</p><button class="btn" data-act="close" style="width:100%">Chiudi</button>`);
  if (m === 'heal-target') return modal(`<div class="kicker">Chi vuoi curare?</div>${S.state.players.filter((p) => !p.ko).map((p) => `<div class="item"><div class="iname">${esc(p.name)} · ${E.heroName(p)}</div><button class="btn small primary" data-act="heal-to" data-id="${esc(p.id)}">♥ ${p.pv}</button></div>`).join('')}<button class="btn" data-act="close" style="width:100%;margin-top:12px">Annulla</button>`);
  if (m === 'rules') return modal(viewRules());
  if (m === 'legend') return modal(viewLegend());
  if (m === 'settings') return modal(viewSettings());
  if (m === 'menu') return modal(`<div class="kicker">Pausa</div><div class="stack" style="margin-top:10px">
    <button class="btn primary" data-act="close">Riprendi</button>
    <button class="btn" data-act="settings">Audio</button>
    <button class="btn" data-act="rules">Guida al gioco</button>
    <button class="btn" data-act="legend">Legenda icone</button>
    <button class="btn warn" data-act="to-menu">${S.mode === 'client' ? 'Esci dalla partita' : 'Salva ed esci al menu'}</button>
    ${S.mode === 'host' ? '<div class="sub">Gli altri giocatori verranno scollegati: potrai riprendere la partita dal menu con un nuovo codice.</div>' : ''}</div>`);
  return '';
}
function viewSettings() {
  const a = audioPrefs();
  const slider = (id, label, v) => `<label class="setrow"><span>${label}</span><input type="range" id="${id}" min="0" max="100" value="${Math.round(v * 100)}"></label>`;
  return `<div class="kicker">Audio</div>
    ${slider('vol-music', 'Musica', a.music)}${slider('vol-sfx', 'Effetti', a.sfx)}
    <div class="sub">Brano di esplorazione: <b>${esc(TRACKS[P.equipped('music').id].name)}</b>. Altri brani si sbloccano con il Pass Zoonauta.</div>
    <button class="btn primary" data-act="close" style="width:100%;margin-top:12px">Fatto</button>`;
}
const modal = (inner, closable = true) => `<div class="modal-bg" data-act="${closable ? 'close-bg' : 'noop'}"><div class="modal">${inner}</div></div>`;
function viewBag(me) {
  const st = S.state; const room = E.roomOf(st, me);
  const onShop = room && room.objects[E.K(room.heroPos[me.id] || [9, 9])] === 'M' && !room.inCombat && st.phase !== 'boss';
  const canGive = st.players.length > 1 && (me.hero === 'brann' || me.stage === 'wait');
  const allies = st.players.filter((p) => p.id !== me.id && (me.hero === 'brann' || p.stage === 'wait'));
  const rows = me.items.map((it, i) => {
    const d = ITEMS[it.id]; const equip = ['arma', 'corazza', 'artefatto'].includes(d.type);
    let b = '';
    if (d.type === 'consumabile' && me.stage !== 'wait') b += `<button class="btn small primary" data-act="use" data-i="${i}">Usa</button>`;
    if (equip && !it.eq) b += `<button class="btn small" data-act="equip" data-i="${i}">Equipaggia</button>`;
    if (onShop) b += `<button class="btn small warn" data-act="sell" data-i="${i}">Vendi</button>`;
    if (canGive) b += allies.map((a) => `<button class="btn small" data-act="give" data-i="${i}" data-to="${esc(a.id)}">A ${esc(a.name)}</button>`).join('');
    b += `<button class="btn small" data-act="discard" data-i="${i}">✕</button>`;
    return `<div class="item"><div><div class="iname">${d.name} ${it.eq ? '<span class="badge">EQUIPAGGIATO</span>' : ''} ${it.ex ? '<span class="badge ex">ESAURITO</span>' : ''}</div><div class="itext">${d.type} · ${d.text}</div></div><div class="row wrap" style="justify-content:flex-end">${b}</div></div>`;
  }).join('');
  return `<div class="kicker">Zaino di ${E.heroName(me)}</div><p class="sub">1 arma, 1 corazza, 1 artefatto equipaggiati e 2 posti nello zaino. Usare ed equipaggiare non costa punti.</p>${rows || '<p class="muted">Nessun Reperto.</p>'}<button class="btn" data-act="close" style="width:100%;margin-top:12px">Chiudi</button>`;
}
function viewSheet(me) {
  const h = HEROES[me.hero]; const f = E.heroForm(me);
  const ups = Object.entries(me.up).filter(([, v]) => v).map(([k, v]) => `${STAT_LABEL[k]} +${v}`).join(', ');
  return `${hasArt(me.hero) ? `<div class="portrait big" style="${portraitStyle(me.hero)};--hc:${h.color};${skinCss(me.hero)}"></div>` : ''}<div class="kicker">${me.evo ? 'Forma evoluta' : 'Forma base'}</div><h2 style="margin:4px 0 8px">${E.heroName(me)}</h2>
    ${statRow(f, me.up)}
    ${ups ? `<p class="sub">Potenziamenti: ${ups}.</p>` : ''}
    <p><b style="color:var(--cyan)">${f.ability.name}</b> (una volta per turno, 1 Ossigeno): ${f.ability.text}</p>
    <p><b>${f.talent.name}</b>: ${f.talent.text}</p>
    ${me.evo ? '' : `<p class="muted">Scintilla (${me.scint}/4): ${h.base.spark}</p>`}
    <button class="btn" data-act="close" style="width:100%">Chiudi</button>`;
}
// ---------- legenda e guida ----------
const MINI = {
  hero: '<div class="fig hero me" style="background:#4FD1C5">U<span class="pv">6</span></div>',
  enemy: `<div class="fig enemy art" style="--ec:#E5484D">${artSvg(ENEMY_ART.segugio, 'tok')}<span class="pv">1</span></div>`,
  boss: `<div class="fig enemy art boss" style="--ec:#C4501F">${artSvg(BOSS_ART.vharok, 'tok')}</div>`,
  drone: `<div class="fig drone art">${artSvg(DRONE_ART, 'tok')}<span class="pv">1</span></div>`,
};
const LEGEND = [
  { g: 'Oggetti: entraci sopra', items: [
    { k: 'C', name: 'Scrigno', how: 'Entraci sopra: peschi 1 Reperto (arma, corazza o consumabile).' },
    { k: 'H', name: 'Kit medico', how: 'Entraci sopra: +2 PV e ricarichi i Reperti esauriti.' },
    { k: 'O', name: 'Bombola', how: 'Entraci sopra: +2 Ossigeno.' },
    { k: 'E', name: 'Gemma', how: 'Entraci sopra: +1 PX, la moneta del Mercante.' },
    { k: 'P', name: 'Prigioniero', how: 'Entraci sopra: tiri un dado. 3–6 è un sopravvissuto (+1 PX e 1 Reperto); 1–2 è un nemico travestito.' },
    { k: 'A', name: 'Altare', how: 'Entraci sopra: se vuoi dai 2 PV e ottieni 1 Scintilla.' },
    { k: 'M', name: 'Mercante', how: 'Entraci sopra (senza nemici) e tocca «Mercante»: cure, Ossigeno e Reperti in cambio di PX.' },
    { k: 'Z', name: 'Trappola', how: 'Meglio evitarla: se ci entri, con 1–2 sul dado perdi 1 PV.' },
  ] },
  { g: 'Oggetti: mettiti accanto e tocca Interagisci', items: [
    { k: 'L', name: 'Scrigno sigillato', how: 'Accanto (anche in diagonale) → Interagisci → tocca lo scrigno. 4+ sul dado = 2 Reperti, altrimenti scatta un Allarme (puoi riprovare).' },
    { k: 'T', name: 'Terminale', how: 'Accanto → Interagisci → tocca il terminale. Il nemico più forte salta il turno. Sul Ponte di comando: 2 danni al Boss.' },
  ] },
  { g: 'Caselle', items: [
    { k: 'X', name: 'Ostacolo', how: 'Non si attraversa (solo chi vola o salta) e blocca la vista.' },
    { k: 'tW', name: 'Muro', how: 'Come l\'ostacolo: non si passa e non si vede attraverso.' },
    { k: 'tD', name: 'Terreno difficile', how: 'Entrarci costa 2 Velocità in più (non per chi vola).' },
    { k: 'tV', name: 'Casella contaminata', how: 'Se inizi il turno qui subisci il Contagio: perdi una Scintilla.' },
    { k: 'tentry', name: 'Ingresso', how: 'La fila in basso: entri nella stanza da qui.' },
  ] },
  { g: 'Figure', items: [
    { k: 'mhero', name: 'Il tuo eroe', how: 'Il cerchio con il bordo azzurro. Il numero in basso sono i tuoi PV.' },
    { k: 'menemy', name: 'Nemico', how: 'Cerchio colorato con il nome; il numero sono i suoi PV. La sua scheda è nella lista «Nemici» sotto la griglia.' },
    { k: 'mboss', name: 'Boss', how: 'Il cerchio grande con il bordo arancione, solo nel Ponte di comando.' },
    { k: 'mdrone', name: 'Drone di Gekk', how: 'Blocca i nemici e li colpisce quando Gekk usa l\'abilità.' },
  ] },
  { g: 'Caselle evidenziate', items: [
    { k: 'hhl', name: 'Azzurro', how: 'Puoi muoverti qui: tocca la casella.' },
    { k: 'hhlr', name: 'Rosso', how: 'Puoi colpire questo nemico: ogni tocco = 1 danno.' },
    { k: 'hhla', name: 'Arancione', how: 'Bersaglio dell\'abilità o di Interagisci.' },
  ] },
];
function legendIcon(k) {
  if (k === 'mhero' && S.art) return `<div class="lg-cell"><div class="fig hero face me" style="${faceStyle('ursa')};--hc:#4FD1C5"><span class="pv">6</span></div></div>`;
  if (k[0] === 'm') return `<div class="lg-cell">${MINI[k.slice(1)]}</div>`;
  if (k[0] === 't') return `<div class="lg-cell cell ${k === 'tentry' ? 'entry' : k.slice(1)}" style="${k === 'tentry' ? cellTile('', 0, 0) : cellTile(k.slice(1), 0, 0)}"></div>`;
  if (k === 'X' && S.art) return `<div class="lg-cell cell" style="${tileStyle(TILE.X)}"></div>`;
  if (k[0] === 'h') return `<div class="lg-cell cell ${k.slice(1)}" style="${cellTile('', 1, 0)}"></div>`;
  return `<div class="lg-cell">${svg(k)}</div>`;
}
const legendRow = (it) => `<div class="lg-row">${legendIcon(it.k)}<div><b>${it.name}</b><div class="sub">${it.how}</div></div></div>`;
const LEGEND_FLAT = LEGEND.flatMap((g) => g.items);
const legendText = (k) => { const it = LEGEND_FLAT.find((x) => x.k === k || x.k === 't' + k); return it ? `${it.name}: ${it.how}` : ''; };
function viewLegend() {
  return `<div class="kicker">Legenda delle icone</div>
    ${LEGEND.map((g) => `<div class="lg-group">${g.g}</div>${g.items.map(legendRow).join('')}`).join('')}
    <div class="row" style="margin-top:14px"><button class="btn" data-act="rules" style="flex:1">Guida al gioco</button><button class="btn primary" data-act="close" style="flex:1">Chiudi</button></div>`;
}
// legenda breve delle sole cose presenti nella stanza
function roomLegend(room) {
  const keys = new Set();
  for (const sym of Object.values(room.objects)) keys.add(sym);
  for (const t of Object.values(room.terrain)) keys.add(t === 'X' ? 'X' : 't' + t);
  const rows = LEGEND_FLAT.filter((it) => keys.has(it.k));
  if (!rows.length) return '';
  return `<div class="card roomlegend"><div class="kicker" style="margin-bottom:6px">In questa stanza</div>${rows.map(legendRow).join('')}<button class="btn small" data-act="legend" style="width:100%;margin-top:8px">Tutte le icone</button></div>`;
}

const dice = (...n) => `<span class="dice-inline">${n.map((x) => dieSvg(x)).join('')}</span>`;
const GUIDE = [
  { t: 'Lo scopo', b: `<p>Attraversi i <b>3 Ponti</b> dell'Arca. In ogni Ponte entri in <b>3 stanze</b>: ogni volta scegli tra 2 carte stanza. Poi sali sul Ponte di comando e sconfiggi il <b>Boss</b>.</p>
    <p class="ex"><b>Esempio:</b> vedi «Armeria» (1 nemico, 2 scrigni) e «Serra aliena» (2 nemici, 1 kit medico). Sei ferito? Prendi la Serra per il kit. Vuoi equipaggiarti? L'Armeria.</p>
    <p>Se vai KO e la squadra non ha più <b>Soccorsi</b>, la partita è persa.</p>` },
  { t: '1 · Tira l\'Energia', b: `<p>All'inizio di ogni turno tiri <b>3 dadi</b> e li metti su <b>Velocità</b>, <b>Attacco</b> e <b>Difesa</b>. Il dado si somma al valore dell'eroe.</p>
    <p class="ex"><b>Esempio:</b> tiri ${dice(5, 2, 4)}. Ursa ha Vel 1, Att 1, Dif 1.<br>Metti 5 in Attacco, 4 in Difesa, 2 in Velocità → <b>Vel 3 · Att 6 · Dif 5</b>.</p>
    <p>Tocca due dadi per scambiarli, poi «Conferma».</p>` },
  { t: '2 · Muoviti', b: `<p>Ogni passo costa Velocità: <b>2 dritto</b>, <b>3 in diagonale</b>. Le caselle <span class="tag-c">azzurre</span> sono quelle che raggiungi.</p>
    <p class="ex"><b>Esempio:</b> con Velocità 5 fai 2 passi dritti (2+2) oppure 1 diagonale e 1 dritto (3+2). Con Velocità 3 solo 1 passo.</p>
    <p>Gli oggetti si raccolgono entrandoci sopra: guarda la <b>Legenda</b>.</p>` },
  { t: '3 · Colpisci', b: `<p>Ogni danno costa tanti punti Attacco quanta è la <b>Difesa del nemico</b>. Tocca un nemico <span class="tag-r">rosso</span>: ogni tocco = 1 danno.</p>
    <p class="ex"><b>Esempio:</b> hai Attacco 6. Il Segugio ha Dif 2 e 1 PV: un tocco lo abbatte (−2). Ti restano 4 punti: due colpi all'Esploratore (Dif 2, 2 PV) e cade anche lui.</p>
    <p><b>Gittata:</b> si conta come il movimento. 2 = accanto dritto, 3 = accanto anche in diagonale, 4 = due caselle dritte. Ostacoli e figure bloccano la vista.</p>` },
  { t: '4 · Tocca ai nemici', b: `<p>Premi <b>Fine turno</b>: i nemici si muovono uno alla volta e poi attaccano tutti insieme. Si sommano i loro Attacchi e si dividono per la tua Difesa, per difetto.</p>
    <p class="ex"><b>Esempio:</b> Segugio (Att 3) + Esploratore (Att 4) = 7.<br>Con Difesa 5 → 7 ÷ 5 = <b>1 danno</b>. Con Difesa 2 → 7 ÷ 2 = <b>3 danni</b>!</p>
    <p><b>Consiglio:</b> se non riesci a finire i nemici in questo turno, metti un dado alto in Difesa.</p>` },
  { t: 'Abilità e risorse', b: `<p><b>Abilità speciale:</b> una volta per turno, costa 1 Ossigeno, non costa punti. La trovi toccando il nome dell'eroe in alto.</p>
    <p><b>Ossigeno (O₂):</b> 6 per Ponte, ogni stanza costa 1. A 0 perdi PV invece di Ossigeno.</p>
    <p><b>Scintille ✦:</b> le ottieni con l'impresa del tuo eroe e a ogni Ascensore. A 4 ti <b>evolvi</b>: più forte e PV pieni.</p>
    <p class="ex"><b>Esempio:</b> Kiro usa «Mira»: 1 danno gratis a un nemico lontano, poi spende l'Attacco su un altro.</p>` },
  { t: 'Dopo lo scontro', b: `<p>Stanza ripulita: scegli <b>+1 a un'abilità</b> (per sempre) <b>oppure</b> la <b>cura completa</b>. A volte trovi anche un Reperto.</p>
    <p class="ex"><b>Esempio:</b> hai 6 PV su 6? Prendi +1 Attacco. Ne hai 2? Meglio curarti.</p>
    <p>All'Ascensore, a fine Ponte, PV e Ossigeno tornano pieni.</p>
    <p><b>In squadra:</b> ognuno fa il suo percorso, vi ritrovate all'Ascensore e contro il Boss giocate a turno. I Soccorsi sono in comune.</p>` },
];
function viewRules() {
  const n = Math.max(0, Math.min(GUIDE.length - 1, S.ui.rulePage || 0)); const g = GUIDE[n];
  return `<div class="row" style="justify-content:space-between"><div class="kicker">Guida · ${n + 1}/${GUIDE.length}</div><button class="btn small" data-act="legend">Legenda icone</button></div>
    <h2 style="margin:10px 0 6px">${g.t}</h2>
    <div class="guide">${g.b}</div>
    <div class="dots">${GUIDE.map((_, i) => `<span class="${i === n ? 'on' : ''}"></span>`).join('')}</div>
    <div class="row"><button class="btn" data-act="rule-prev" style="flex:1" ${n === 0 ? 'disabled' : ''}>‹ Indietro</button>${n < GUIDE.length - 1 ? '<button class="btn primary" data-act="rule-next" style="flex:1">Avanti ›</button>' : '<button class="btn primary" data-act="close" style="flex:1">Ho capito!</button>'}</div>`;
}

// ---------- Pass Zoonauta ----------
const NOTE = '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12" fill="none" stroke="#B794F6" stroke-width="2.2" stroke-linejoin="round"/><circle cx="7" cy="18" r="3" fill="#B794F6"/><circle cx="17" cy="16" r="3" fill="#B794F6"/></svg>';
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.4 4.7L18.2 22 12 18.1 5.8 22l1.6-7.7L2 9.6 9 9z" fill="#F2C94C" stroke="#7A4A00" stroke-width="1.2"/></svg>';
function rewardIcon(r) {
  if (!r) return '';
  let inner = '';
  if (r.cat === 'dice') inner = dieSvg(5, r.fill, r.pip);
  else if (r.cat === 'frame') inner = `<span class="rf ${r.anim ? 'fa-' + r.anim : ''}" style="--fc:${r.color || '#E6EDF5'}"></span>`;
  else if (r.cat === 'board') inner = `<span class="rb" style="background:${r.color || '#57D5E6'}"><i></i><i></i><i></i><i></i></span>`;
  else if (r.cat === 'music') inner = NOTE;
  else if (r.cat === 'skin') inner = S.art && r.hero !== '*' ? `<span class="rs" style="${faceStyle(r.hero)};filter:${r.filter}"></span>` : `<span class="rs" style="background:#F2C94C;filter:${r.filter}"></span>`;
  else if (r.cat === 'legend') inner = STAR;
  else inner = '<span class="rt">Aa</span>';
  return `<div class="ricon">${inner}</div>`;
}
function viewPass() {
  const lv = P.passLevel(); const tab = S.ui.passTab || 'track';
  const head = `<div class="row" style="justify-content:space-between"><button class="btn small" data-act="pass-back">‹ Indietro</button><div class="kicker">Pass Zoonauta</div><span></span></div>
    <div class="card passhead"><div class="row" style="justify-content:space-between;align-items:flex-end"><div><div class="sub">Livello</div><div class="passlv big">${lv}<span>/100</span></div></div><div class="sub" style="text-align:right">Gratuito<br>I premi restano tuoi per sempre</div></div>${xpBar()}</div>
    <div class="tabs"><button class="btn small ${tab === 'track' ? 'active' : ''}" data-act="pass-tab" data-tab="track">Percorso</button><button class="btn small ${tab === 'coll' ? 'active' : ''}" data-act="pass-tab" data-tab="coll">Collezione</button><button class="btn small ${tab === 'how' ? 'active' : ''}" data-act="pass-tab" data-tab="how">Come salire</button></div>`;
  if (tab === 'how') {
    const R = P.XP_RULES;
    const rows = [['Sconfiggi un nemico', R.minor + ' PE'], ['Sconfiggi un nemico d\'élite', R.elite + ' PE'], ['Ripulisci una stanza', R.room + ' PE'], ['Sali di Ponte', R.ponte + ' PE'], ['Ottieni una Scintilla', R.spark + ' PE'], ['Evolvi il tuo eroe', R.evolve + ' PE'], ['Sconfiggi il Boss e vinci', (R.win + R.boss) + ' PE'], ['Partita persa (consolazione)', R.lose + ' PE']];
    return `<div class="stack">${head}<div class="card">${rows.map(([a, b]) => `<div class="pitem"><span>${a}</span><b>${b}</b></div>`).join('')}
      <p class="sub" style="margin-top:10px">Ogni livello chiede più PE del precedente: dal livello 1 al 2 servono ${P.needFor(1)} PE, dal 99 al 100 ne servono ${P.needFor(99)}. Per il livello 100 servono ${P.XP_TOTAL_MAX.toLocaleString('it-IT')} PE in tutto: è una sfida per i veri Zoonauti.</p>
      <p class="sub">I premi sono salvati su questo telefono.</p></div></div>`;
  }
  if (tab === 'coll') {
    const own = P.owned();
    const section = (cat, label, list, hero) => `<div class="lg-group">${label}</div><div class="collgrid">${list.map((r) => {
      const on = cat === 'skin' ? (P.skinFor(hero) || {}).id === r.id : P.equipped(cat).id === r.id;
      return `<div class="coll ${on ? 'on' : ''}" data-act="equip-cos" data-cat="${cat}" data-id="${r.id}" ${hero ? `data-hero="${hero}"` : ''}>${rewardIcon(cat === 'skin' ? { ...r, hero } : r)}<span>${esc(r.name.replace(/^(Dadi|Cornice|Tabellone|Brano:) /, ''))}</span></div>`;
    }).join('')}</div>`;
    let html = section('title', 'Titoli', own.title) + section('dice', 'Dadi', own.dice) + section('frame', 'Cornici della pedina', own.frame) + section('board', 'Tabelloni', own.board) + section('music', 'Musica di esplorazione', own.music);
    for (const h of Object.keys(HEROES)) { const list = P.skinsFor(h); if (list.length) html += section('skin', 'Varianti di ' + HEROES[h].name + ' (tocca di nuovo per togliere)', list, h); }
    if (!own.skin.length) html += '<p class="sub">Le varianti degli eroi si sbloccano dal livello 10.</p>';
    return `<div class="stack">${head}<div class="card">${html}</div></div>`;
  }
  const rows = [];
  for (let L = 2; L <= P.MAX_LEVEL; L++) {
    const r = P.REWARDS[L]; const got = L <= lv;
    rows.push(`<div class="prow ${got ? 'got' : 'locked'} ${L === lv + 1 ? 'next' : ''} ${r.cat === 'legend' || L % 10 === 0 ? 'big' : ''}" id="pl${L}"><div class="plv">${L}</div>${rewardIcon(r)}<div style="flex:1"><b>${esc(r.name)}</b><div class="sub">${P.CAT_LABEL[r.cat]}${got ? ' · sbloccato' : ''}</div></div>${r.cat === 'music' ? `<button class="btn small" data-act="preview" data-id="${r.id}">${S.ui.preview === r.id ? '■' : '▶'}</button>` : ''}${got ? '' : '<span class="lock">🔒</span>'}</div>`);
  }
  return `<div class="stack">${head}<div class="ptrack">${rows.join('')}</div></div>`;
}

// ---------- render ----------
function render() {
  let html = '';
  if (S.screen === 'game') maybeAnimate();
  switch (S.screen) {
    case 'home': html = viewHome(); break;
    case 'solo': html = viewSoloPick(); break;
    case 'join': html = viewJoin(); break;
    case 'lobby': html = viewLobby(); break;
    case 'loading': html = '<div class="center muted" style="padding-top:30vh">Connessione in corso…</div>'; break;
    case 'game': html = viewGame(); break;
    case 'pass': html = viewPass(); break;
    default: html = viewHome();
  }
  if (S.screen !== 'game' && S.ui.modal === 'rules') html += modal(viewRules());
  if (S.screen !== 'game' && S.ui.modal === 'legend') html += modal(viewLegend());
  if (S.screen !== 'game' && S.ui.modal === 'settings') html += modal(viewSettings());
  if (S.ui.modal === 'drop') html += modal(`<div class="kicker">Abbandonare la partita?</div><p>La partita salvata verrà cancellata. L'esperienza del Pass già guadagnata resta tua.</p><div class="row"><button class="btn warn" data-act="drop-yes" style="flex:1">Abbandona</button><button class="btn" data-act="close" style="flex:1">Annulla</button></div>`);
  observe();
  autosave();
  music(musicFor());
  app.innerHTML = html;
  for (const [id, k] of [['vol-music', 'music'], ['vol-sfx', 'sfx']]) {
    const r = document.getElementById(id); if (r) r.addEventListener('input', () => setAudioPrefs({ [k]: Number(r.value) / 100 }));
  }
  if (S.screen === 'pass' && S.ui.passScroll) { S.ui.passScroll = false; const el = document.getElementById('pl' + Math.min(100, P.passLevel() + 1)); if (el) el.scrollIntoView({ block: 'center' }); }
  const log = document.getElementById('log'); if (log) log.scrollTop = log.scrollHeight;
  const nm = document.getElementById('nm'); if (nm) nm.addEventListener('input', () => { S.name = nm.value; store.set('zoo_name', nm.value); });
  const cd = document.getElementById('code'); if (cd) cd.addEventListener('input', () => { S.code = cd.value.toUpperCase(); });
}

// ---------- tocchi ----------
app.addEventListener('click', (ev) => {
  unlockAudio();
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  if (act !== 'cell' && act !== 'close-bg' && act !== 'noop') sfx('click');
  if ((act === 'close-bg' || act === 'noop') && ev.target !== el) return;
  if (S.anim && !['home', 'sheet', 'close', 'close-bg', 'rules', 'legend', 'rule-next', 'rule-prev', 'menu', 'settings', 'to-menu'].includes(act)) return;
  handle(act, el.dataset);
});
function setMode(m) { S.ui.mode = m; S.ui.sel = []; render(); }
function handle(act, ds) {
  const me = myPlayer();
  switch (act) {
    case 'noop': return undefined;
    case 'home': return backHome();
    case 'rules': S.ui.modal = 'rules'; S.ui.rulePage = 0; return render();
    case 'legend': S.ui.modal = 'legend'; return render();
    case 'rule-next': S.ui.rulePage = (S.ui.rulePage || 0) + 1; return render();
    case 'rule-prev': S.ui.rulePage = Math.max(0, (S.ui.rulePage || 0) - 1); return render();
    case 'go-solo': S.screen = 'solo'; S.err = ''; return render();
    case 'resume': return resumeGame();
    case 'drop-save': S.ui.modal = 'drop'; return render();
    case 'drop-yes': store.del(SAVE_KEY); S.ui.modal = null; return render();
    case 'settings': S.ui.modal = 'settings'; return render();
    case 'menu': S.ui.modal = 'menu'; return render();
    case 'to-menu': autosave(); S.ui.modal = null; return backHome();
    case 'pass': S.ui.modal = null; S.screen = 'pass'; S.ui.passTab = S.ui.passTab || 'track'; S.ui.passScroll = true; return render();
    case 'pass-tab': S.ui.passTab = ds.tab; S.ui.passScroll = ds.tab === 'track'; return render();
    case 'pass-back': S.ui.preview = null; S.screen = S.state && S.state.phase !== 'won' && S.state.phase !== 'lost' ? 'game' : 'home'; if (S.screen === 'home') backHome(); return render();
    case 'preview': S.ui.preview = S.ui.preview === ds.id ? null : ds.id; return render();
    case 'equip-cos': P.equip(ds.cat, ds.id, ds.hero); sfx('reward'); return render();
    case 'go-host': return createParty();
    case 'go-join': S.screen = 'join'; S.err = ''; return render();
    case 'join': return joinWithCode(S.code);
    case 'pick': return pickHero(ds.id);
    case 'start-solo': S.lastEv = 0; return startSolo();
    case 'start-party': S.lastEv = 0; return startParty();
    case 'close': case 'close-bg': S.ui.modal = null; return render();
    case 'sheet': S.ui.modal = 'sheet'; return render();
    case 'bag': S.ui.modal = 'bag'; return render();
    case 'shop': S.ui.modal = 'shop'; return render();
    case 'choose': resetUi(); return send({ type: 'choose', mod: ds.id });
    case 'slot': {
      const i = Number(ds.i);
      if (S.ui.pickDie == null) { S.ui.pickDie = i; return render(); }
      if (S.ui.pickDie !== i) { const g = [...S.ui.asg]; [g[i], g[S.ui.pickDie]] = [g[S.ui.pickDie], g[i]]; S.ui.asg = g; }
      S.ui.pickDie = null; return render();
    }
    case 'assign': S.ui.mode = 'move'; return send({ type: 'assign', asg: S.ui.asg });
    case 'flip': { if (S.ui.pickDie == null) return toast('Prima tocca il dado da girare.'); const die = S.ui.asg[S.ui.pickDie]; S.ui.pickDie = null; return send({ type: 'flip', die }); }
    case 'reroll': return send({ type: 'reroll' });
    case 'reroll-occhio': return send({ type: 'reroll', via: 'occhio' });
    case 'reward': return send({ type: 'answer', stat: ds.k });
    case 'reward-heal': return send({ type: 'answer', heal: true });
    case 'm-move': return setMode('move');
    case 'm-interact': return setMode('interact');
    case 'm-ability': return startAbility(me);
    case 'end': S.ui.info = null; S.ui.mode = 'move'; return send({ type: 'end' });
    case 'exit': resetUi(); return send({ type: 'exit' });
    case 'ans-yes': return send({ type: 'answer', yes: true });
    case 'ans-no': return send({ type: 'answer', yes: false });
    case 'buy-item': return send({ type: 'answer', pick: Number(ds.i) });
    case 'buy-none': return send({ type: 'answer' });
    case 'buy': if (ds.w === 'item') S.ui.modal = null; return send({ type: 'shop', what: ds.w });
    case 'sell': return send({ type: 'shop', what: 'sell', idx: Number(ds.i) });
    case 'equip': return send({ type: 'equip', idx: Number(ds.i) });
    case 'discard': return send({ type: 'discard', idx: Number(ds.i) });
    case 'give': return send({ type: 'give', idx: Number(ds.i), to: ds.to });
    case 'use': {
      const it = me.items[Number(ds.i)];
      if (it && it.id === 'granata') { S.ui.modal = null; S.ui.granata = Number(ds.i); return setMode('granata'); }
      S.ui.modal = null; return send({ type: 'use', idx: Number(ds.i) });
    }
    case 'heal-to': S.ui.modal = null; return send({ type: 'ability', to: ds.id });
    case 'cell': return onCell(me, [Number(ds.c), Number(ds.r)]);
    default: return undefined;
  }
}
function startAbility(me) {
  const id = E.heroForm(me).ability.id;
  if (['mira', 'perforante', 'tempesta'].includes(id)) return setMode('ab-target');
  if (['carica', 'drone'].includes(id)) return setMode('ab-cell');
  if (['inganno', 'illusione'].includes(id)) return setMode('ab-two');
  if (id === 'cura' && S.state.players.length > 1) { S.ui.modal = 'heal-target'; return render(); }
  return send({ type: 'ability' });
}
function onCell(me, c) {
  const st = S.state; const room = E.roomOf(st, me); if (!room) return;
  const k = E.K(c); const mode = S.ui.mode;
  const enemy = room.enemies.find((e) => e.pos[0] === c[0] && e.pos[1] === c[1]);
  const hl = highlights(me, room);
  if (mode === 'move') {
    if (enemy && hl[k] === 'hlr') return send({ type: 'attack', target: enemy.uid });
    if (hl[k]) return send({ type: 'move', to: c });
    if (enemy && E.inCombat(st, room)) return toast('Fuori gittata, senza vista o Attacco insufficiente.');
    const info = legendText(room.objects[k] || room.terrain[k] || '');
    if (info) toast(info);
    return;
  }
  if (mode === 'ab-target') { if (enemy && hl[k]) { S.ui.mode = 'move'; return send({ type: 'ability', target: enemy.uid }); } return; }
  if (mode === 'granata') { if (enemy && hl[k]) { S.ui.mode = 'move'; return send({ type: 'use', idx: S.ui.granata, target: enemy.uid }); } return; }
  if (mode === 'ab-cell') { if (hl[k]) { S.ui.mode = 'move'; return send({ type: 'ability', cell: c }); } return; }
  if (mode === 'ab-two') {
    if (!hl[k]) return;
    if (!S.ui.sel.length) { S.ui.sel = [c]; return render(); }
    const cells = [S.ui.sel[0], c]; S.ui.mode = 'move'; S.ui.sel = [];
    return send({ type: 'ability', cells });
  }
  if (mode === 'interact') { if (hl[k]) { S.ui.mode = 'move'; return send({ type: 'interact', cell: c }); } }
}

render();

// Zoonauti – interfaccia e controllo partita
import * as E from './engine.js';
import { HEROES, ENEMIES, BOSSES, MODULES, ITEMS, STAT_MAX } from './data.js';
import { hostParty, joinParty } from './net.js';
import { ENEMY_ART, BOSS_ART, DRONE_ART, OBJ_ART, artSvg } from './art.js';
import './stili.js';
import * as TUT from './tutorial.js';
import * as T from './trofei.js';
import { unlockAudio, sfx, music, audioPrefs, setAudioPrefs, TRACKS } from './audio.js';
import * as P from './pass.js';
import * as PX from './pics.js';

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
  anim: null, lastEv: 0, snap: null, runXp: 0, runUnlocks: [], runStartLevel: 1, runHero: null,
  passHero: store.get('zoo_passhero') || 'ursa', roll: null, rollPop: false, rolledRid: null, fxq: [], fxScreen: null, fxModal: null,
};
if (!HEROES[S.passHero]) S.passHero = 'ursa';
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
const svg = (sym, cls = 'obj') => PX.objImg(sym, cls) || (OBJ_ART[sym] ? artSvg(OBJ_ART[sym], cls) : `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[sym] || ''}</svg>`);
const enemyArt = (e) => (e.boss ? BOSS_ART[e.bossId] : ENEMY_ART[e.type]);
const foeArt = (e, cls = '') => PX.foeImg(e, cls) || artSvg(enemyArt(e), cls);
const droneArt = (cls = '') => PX.droneImg(cls) || artSvg(DRONE_ART, cls);
// ---------- arte (atlante: ritratti, volti, texture delle caselle) ----------
const ART = { url: 'zoonauti-arte.webp', W: 2400, H: 508 };
const ART_IDX = { ursa: 0, rakka: 1, vex: 2, kiro: 3, strix: 4, pell: 5, gekk: 6, brann: 7 };
const TILE = { floor: [0, 1, 2], X: 3, D: 4, W: 5, V: 6 };
function spr(x, y, w, h) {
  return `background-image:url(${ART.url});background-size:${(ART.W / w) * 100}% ${(ART.H / h) * 100}%;background-position:${(x / (ART.W - w)) * 100}% ${(y / (ART.H - h)) * 100}%;`;
}
const portraitStyle = (hero, evo) => PX.portraitCss(hero, evo) || spr(ART_IDX[hero] * 300, 0, 300, 380);
const faceStyle = (hero, evo) => PX.faceCss(hero, evo) || spr(ART_IDX[hero] * 128, 380, 128, 128);
const tileStyle = (j) => spr(1024 + j * 128, 380, 128, 128);
const hasArt = (hero) => !!PX.heroPic(hero) || (S.art && ART_IDX[hero] != null);
function cellTile(terr, c, r, opt) {
  const pic = PX.tileCss(terr, c, r, opt);
  if (pic) return pic;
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

PX.loadPics(() => { S.pics = PX.count(); if (S.pics) document.body.classList.add('pics-ready'); render(); });

const ENEMY_COLOR = { R: '#E5484D', N: '#1b1b1b', G: '#7d8696', O1: '#E5873A', O2: '#E5873A', B: '#C4501F' };

// ---------- invio azioni ----------
function send(a) {
  const me0 = myPlayer();
  S.lastAct = a.type === 'ability' ? 'ability' : a.type === 'use' && me0 && me0.items[a.idx] && me0.items[a.idx].id === 'granata' ? 'granata' : a.type === 'attack' ? 'attack' : S.lastAct;
  if (a.type === 'merge') trophy('merge');
  if (a.type === 'answer' && a.pick != null && me0 && me0.pending && me0.pending.type === 'shopItem') { S.runBuys = (S.runBuys || 0) + 1; trophy('buy'); trophy('run', { buys: S.runBuys, altar: S.runAltar || 0 }); }
  if (a.type === 'answer' && a.yes && me0 && me0.pending && me0.pending.type === 'altare') { S.runAltar = (S.runAltar || 0) + 1; trophy('run', { buys: S.runBuys || 0, altar: S.runAltar }); }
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
  S.tut = null;
  if (!S.pick) return toast('Scegli un eroe.');
  S.mode = 'sp'; S.myId = 'solo';
  S.state = E.newGame([{ id: 'solo', name: S.name.trim() || HEROES[S.pick].name, hero: S.pick }]);
  S.screen = 'game'; resetUi(); beginRun(); firstGuide(); render();
}
function startParty() {
  if (S.lobby.players.some((p) => !p.hero)) return toast('Tutti devono scegliere un eroe.');
  if (S.lobby.mode === 'versus' && S.lobby.players.length < 2) return toast('Per Tutti contro tutti servono almeno 2 giocatori.');
  S.state = E.newGame(S.lobby.players.map((p) => ({ id: p.id, name: p.name, hero: p.hero })), { mode: S.lobby.mode || 'coop' });
  S.screen = 'game'; resetUi(); beginRun(); firstGuide(); afterChange();
}
// ---------- tutorial pratico ----------
function startTutorial() {
  S.mode = 'sp'; S.myId = 'solo';
  S.state = E.newGame([{ id: 'solo', name: S.name.trim() || 'Recluta', hero: 'ursa' }]);
  TUT.setupTutorial(E, S.state);
  S.tut = { i: 0 };
  S.screen = 'game'; resetUi(); beginRun(); S.lastEv = S.state.evSeq; S.snap = snapOf(S.state);
  const st = TUT.STEPS[0]; if (st.enter) st.enter(S.state, myPlayer());
  render();
}
function tutEnter() { const st = TUT.STEPS[S.tut.i]; if (st && st.enter && S.state) st.enter(S.state, myPlayer()); }
function tutCheck() {
  for (let k = 0; k < 6 && S.tut; k++) {
    const st = TUT.STEPS[S.tut.i]; const me = myPlayer();
    if (!st || !st.wait || !me || !st.wait(S.state, me, S)) return;
    S.tut.i++; if (S.tut.i >= TUT.STEPS.length) return; tutEnter();
  }
}
function tutNext() {
  if (!S.tut) return;
  if (TUT.STEPS[S.tut.i] && TUT.STEPS[S.tut.i].last) return tutQuit(true);
  S.tut.i++; if (S.tut.i >= TUT.STEPS.length) return tutQuit(true);
  tutEnter(); render();
}
function tutQuit(done) {
  S.tut = null;
  if (done) trophies(T.track('tutorial'));
  S.state = null; backHome(); render();
}
function firstGuide() { if (!store.get('zoo_guide')) { store.set('zoo_guide', '1'); S.ui.modal = 'rules'; S.ui.rulePage = 0; } }
function resetUi() { S.ui = { mode: 'move', sel: [], info: null, modal: null, asg: [0, 1, 2], asgKey: '', pickDie: null }; }
function backHome() { S.tut = null; if (S.net) { try { S.net.close(); } catch (e) { /* ignora */ } } S.net = null; S.mode = null; S.state = null; S.anim = null; S.snap = null; S.lobby = null; S.pick = null; S.screen = 'home'; resetUi(); render(); }

// ---------- salvataggio partita ----------
const SAVE_KEY = 'zoo_save';
function readSave() { try { const sv = JSON.parse(store.get(SAVE_KEY) || 'null'); return sv && sv.v === 1 && sv.state ? sv : null; } catch (e) { return null; } }
function autosave() {
  if (S.tut) return;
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
  S.runXp = sv.runXp || 0; S.runUnlocks = [];
  { const mp = sv.state.players.find((x) => x.id === sv.myId) || sv.state.players[0]; S.runHero = mp.hero; S.runStartLevel = sv.runStartLevel || P.heroLevel(mp.hero); }
  if (sv.mode === 'host') { createParty(sv); return; }
  S.mode = 'sp'; S.myId = sv.myId; S.state = sv.state; S.lastEv = S.state.evSeq;
  resetUi(); S.screen = 'game'; S.snap = snapOf(S.state); render();
}

// ---------- esperienza del Pass ed effetti sonori, ricavati dai cambiamenti di stato ----------
function myHero() { const me = myPlayer(); return me ? me.hero : S.passHero; }
function setPassHero(h) { if (HEROES[h]) { S.passHero = h; store.set('zoo_passhero', h); } }
function beginRun() { S.bossSeen = null; S.runSoc = false; S.runRoomHurt = false; S.runBuys = 0; S.runAltar = 0; S.runMin = 1; S.lastAct = null; S.runXp = 0; S.runUnlocks = []; S.runHero = myHero(); setPassHero(S.runHero); S.runStartLevel = P.heroLevel(S.runHero); S.snap = snapOf(S.state); S.roll = null; }
function snapOf(st) {
  const me = st && st.players.find((p) => p.id === S.myId); if (!me) return null;
  const room = E.roomOf(st, me);
  const key = st.phase === 'boss' ? 'boss' : (me.stage === 'room' && room ? `${st.ponte}-${me.done}-${room.mod}` : 'none');
  const t = room && room.hs && room.hs[me.id];
  return {
    phase: st.phase, ponte: st.ponte, mission: st.mission || 1, round: room ? room.round : 0, pvMax: E.pvMax(me), key, pv: me.pv, px: me.px, items: me.items.length, scint: me.scint, evo: me.evo,
    soc: st.soccorsi, lv2: { arma: me.items.some((x) => x.eq && x.lv > 1 && ITEMS[x.id].type === 'arma'), corazza: me.items.some((x) => x.eq && x.lv > 1 && ITEMS[x.id].type === 'corazza') },
    combat: !!(room && E.inCombat(st, room)), pos: room && room.heroPos[me.id] ? room.heroPos[me.id].join(',') : '',
    enemies: room ? Object.fromEntries(room.enemies.map((e) => [e.uid, { pv: e.pv, type: e.type, boss: !!e.boss }])) : {},
    turn: t ? `${t.rid}:${t.phase}` : '', dice: t && t.dice ? t.dice.join('') : '', itemIds: me.items.map((x) => x.id),
  };
}
const SFX_ORDER = ['victory', 'defeat', 'evolve', 'kill', 'hurt', 'hit', 'item', 'coin', 'spark', 'reward', 'heal', 'alarm', 'door', 'dice', 'step'];
function observe() {
  if (S.screen !== 'game' || !S.state) return;
  const n = snapOf(S.state); const o = S.snap; S.snap = n;
  if (!n || !o) return;
  let xp = 0; const fx = new Set(); let kills = 0;
  if (!o.combat && n.combat) S.runRoomHurt = false;
  if (n.pv < o.pv && (n.combat || o.combat)) S.runRoomHurt = true;
  if (n.soc < o.soc) S.runSoc = true;
  if (n.key === o.key && n.key !== 'none') {
    for (const [uid, e] of Object.entries(o.enemies)) {
      const now = n.enemies[uid];
      if (!now) { if (!e.boss) { kills++; xp += ENEMIES[e.type] && ENEMIES[e.type].tier === 'elite' ? P.XP_RULES.elite : P.XP_RULES.minor; fx.add('kill'); } }
      else if (now.pv < e.pv) fx.add('hit');
    }
    if (o.combat && !n.combat) { xp += P.XP_RULES.room; fx.add('reward'); if (n.phase !== 'boss') trophy('room', { ponte: S.state.ponte, noDamage: !S.runRoomHurt }); }
    if (!o.combat && n.combat) fx.add('alarm');
    if (n.pos !== o.pos && n.pos && o.pos) fx.add('step');
  } else if (n.key !== 'none' && n.key !== o.key) fx.add('door');
  if (n.ponte > o.ponte) xp += P.XP_RULES.ponte * (n.ponte - o.ponte);
  if (n.scint > o.scint) { xp += P.XP_RULES.spark * (n.scint - o.scint); fx.add('spark'); }
  if (n.evo && !o.evo) { xp += P.XP_RULES.evolve; fx.add('evolve'); S.ui.modal = 'evolved'; setTimeout(render, 30); }
  if (n.scint >= 4 && o.scint < 4 && !n.evo) setTimeout(() => toast('4 Scintille! Tocca «Evolvi ora» per trasformarti.'), 600);
  if (n.px > o.px) fx.add('coin');
  if (n.items > o.items) fx.add('item');
  if (n.pv > o.pv) fx.add('heal');
  if (n.pv < o.pv && !S.anim) fx.add('hurt');
  if (n.turn.endsWith(':energy') && n.turn === o.turn && n.dice !== o.dice && S.rolledRid === n.turn.split(':')[0]) { fx.add('dice'); startRoll(n.dice); }
  if (n.key === o.key) {
    if (n.items > o.items) S.fxq.push({ t: 'orb', to: '.g-bag', color: '#7FF0E4' });
    if (n.px > o.px) S.fxq.push({ t: 'orb', to: '.g-stat[data-k="px"]', color: '#F2C94C' });
    if (n.scint > o.scint) S.fxq.push({ t: 'orb', to: '.g-evo', color: '#FFE08A' });
  }
  if (n.evo && !o.evo) S.fxq.push({ t: 'flash', color: '#FFE08A' });
  P.markFound(n.itemIds);
  if (kills) trophy('kill', { n: kills });
  if (n.ponte > o.ponte && n.phase !== 'boss') trophy('ponte');
  if (n.ponte > o.ponte && o.phase !== 'boss' && n.phase === 'boss' && !S.state.arena) trophy('ponte');
  if (n.evo && !o.evo) trophy('evolve', { hero: myHero(), ponte: n.ponte });
  if (n.phase === 'boss' && o.phase !== 'boss' && !S.state.arena) trophy('bossArrive', { arma2: n.lv2.arma, corazza2: n.lv2.corazza });
  if (n.itemIds.length !== o.itemIds.length) trophy('found');
  if (n.phase === 'lost' && o.phase !== 'lost' && S.state.solo) store.set('zoo_best_mission', String(Math.max(Number(store.get('zoo_best_mission')) || 1, n.mission)));
  if (n.mission > o.mission) { trophy('mission', { n: n.mission }); S.runMin = 1; S.runSoc = false; }
  if (n.px >= 9 && o.px < 9) trophy('px', { px: n.px });
  if (n.pvMax) S.runMin = Math.min(S.runMin == null ? 1 : S.runMin, n.pv / n.pvMax);
  if (o.combat && !n.combat && n.key === o.key && o.round === 1 && kills > 0 && n.phase !== 'boss') trophy('fulmine');
  if (kills >= 3 && S.lastAct === 'granata') trophy('boom');
  const bossDown = n.phase !== o.phase && (n.phase === 'mission' || (n.phase === 'won' && o.phase !== 'mission'));
  if (bossDown) {
    const me = myPlayer(); const st = S.state;
    if (st.arena) { if (st.winner === S.myId) trophy('win', { arena: true, collapse: st.bossRoom && st.bossRoom.round >= E.ARENA_COLLAPSE, full: me && me.pv >= E.pvMax(me) }); }
    else if (me && !me.ko) trophy('win', { bossId: st.bossId, hero: me.hero, players: st.players.length, socUsed: !!S.runSoc, evo: me.evo, pv: me.pv,
      finisher: S.lastAct === 'ability', full: me.pv >= E.pvMax(me), noEq: !me.items.some((x) => x.eq), rock: (S.runMin == null ? 1 : S.runMin) >= 0.5 });
    if (st.solo && st.mission) trophy('mission', { n: st.mission });
  }
  const lostArena = S.state.arena && S.state.winner !== S.myId;
  if (bossDown && !lostArena) { xp += P.XP_RULES.win + P.XP_RULES.boss; fx.clear(); fx.add('victory'); }
  if (n.phase !== o.phase && (n.phase === 'lost' || (n.phase === 'won' && lostArena))) { xp += P.XP_RULES.lose; fx.clear(); fx.add('defeat'); }
  SFX_ORDER.filter((k) => fx.has(k)).slice(0, 2).forEach((k, i) => setTimeout(() => sfx(k), i * 120));
  if (xp > 0) gainXp(xp);
}
function trophies(list) {
  if (!list || !list.length) return;
  list.forEach((t, i) => setTimeout(() => { toast(`🏆 Trofeo ${T.TIERS[t.tier]}: ${t.name}!`); sfx('levelup'); }, 900 + i * 1800));
}
function trophy(ev, x) { if (!S.tut) trophies(T.track(ev, x)); }
function gainXp(xp) {
  if (S.tut) return;
  S.runXp += xp;
  const hero = S.runHero || myHero();
  const got = P.addXp(hero, xp);
  const d = document.createElement('div'); d.className = 'xpfloat'; d.textContent = `+${xp} PE`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1500);
  if (got.length) {
    S.runUnlocks.push(...got);
    const last = got[got.length - 1];
    setTimeout(() => sfx('levelup'), 350);
    toast(`Pass di ${HEROES[hero].name}: livello ${last.level}! Sbloccato: ${last.reward.name}`);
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
  if ((S.screen === 'pass' || S.screen === 'store') && S.ui.preview) return S.ui.preview;
  if (S.screen === 'home') return 'menu';
  if (S.screen !== 'game' || !S.state) return 'tema';
  const st = S.state;
  if (st.phase === 'won' || st.phase === 'lost') return null;
  if (st.phase === 'mission') return 'menu';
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
    <div class="hname">${h.name}<span class="hpass">Pass ${P.heroLevel(id)}</span></div><div class="hrole">${h.animal} · ${h.role}${takenBy ? ' · ' + esc(takenBy) : ''}</div>
    ${statRow(h.base)}
  </div>`;
}
function skinCss(hero) { const sk = P.skinFor(hero); return sk ? `filter:${sk.filter}` : ''; }
function xpBar(hero) {
  const li = P.levelInfo(P.heroXp(hero || S.passHero));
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
  return `<div class="card detail"><b>${h.base.ability.name}</b> · ${h.base.ability.text}<br><b>${h.base.talent.name}</b> · ${h.base.talent.text}<br><span class="muted">Impresa (dà 1 Scintilla): ${h.base.spark}</span><br><span class="muted">Evoluto: ${h.evo.name} · ${h.evo.ability.name}</span></div>`;
}

// ---------- menu principale ----------
const HI = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>',
  host: '<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16.5" cy="9" r="2.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2.5 19c.6-3.6 3-5.5 5.5-5.5s4.9 1.9 5.5 5.5M13.5 14.2c.9-.5 1.9-.8 3-.8 2.2 0 4 1.6 4.6 4.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  join: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 6v13.5" stroke="currentColor" stroke-width="2"/></svg>',
  chest: '<svg viewBox="0 0 24 24"><path d="M3 10a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v9H3z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 11h18" stroke="currentColor" stroke-width="2"/><rect x="10" y="9.5" width="4" height="4" rx="1" fill="currentColor"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
};
function viewHome() {
  const hero = S.passHero; const h = HEROES[hero];
  const pic = PX.heroPic(hero, false); const sv = readSave();
  const lv = P.heroLevel(hero); const tro = T.count(); const troTot = T.TROPHIES.length;
  const found = Object.keys(ITEMS).filter(P.isFound).length;
  const tile = (act, icon, title, sub, cls = '') => `<button class="mtile ${cls}" data-act="${act}"><span class="mt-ic">${icon}</span><span class="mt-tx"><b>${title}</b><small>${sub}</small></span></button>`;
  return `<div class="home v2" style="--hc:${h.color}">
    <div class="mh-top">
      <div class="mh-prof">
        ${heroFace(hero, 'mh-ava')}
        <div class="mh-pinfo"><label class="mh-name">${HI.edit}<input id="nm" maxlength="16" value="${esc(S.name)}" placeholder="Il tuo nome" autocomplete="off"></label><span class="mh-title">${esc(P.equipped('title').name)}</span></div>
      </div>
      <button class="mh-ibtn" data-act="settings" aria-label="Audio">${HI.sound}</button>
    </div>
    <div class="mh-hero" data-act="pass">
      <div class="mh-glow"></div><div class="mh-ring"></div>
      ${pic ? `<img class="mh-fig" src="${PX.url(pic)}" alt="${h.name}" style="${P.skinFor(hero) ? 'filter:' + P.skinFor(hero).filter : ''}">` : ''}
      <div class="mh-spark s1"></div><div class="mh-spark s2"></div><div class="mh-spark s3"></div>
    </div>
    <div class="mh-logo"><span class="mh-word">ZOONAUTI</span><span class="mh-sub">L'Arca dei Precursori</span></div>
    ${sv ? (() => { const p = sv.state.players.find((x) => x.id === sv.myId) || sv.state.players[0]; const where = sv.state.phase === 'boss' ? 'Ponte di comando' : 'Ponte ' + ['', 'I', 'II', 'III'][Math.min(3, sv.state.ponte)];
      return `<div class="mh-save"><div class="mh-sv-t"><small>Partita in corso</small><b>${esc(E.heroName(p))} · ${where}</b></div><button class="mh-cta small" data-act="resume">${HI.play}<span>Continua</span></button><button class="mh-x" data-act="drop-save" aria-label="Abbandona">✕</button></div>`; })() : ''}
    <button class="mh-cta" data-act="go-solo"><span class="mh-cta-ic">${HI.play}</span><span class="mh-cta-t"><b>${sv ? 'Nuova partita' : 'Gioca'}</b><small>Missioni infinite · record Missione ${Math.max(Number(store.get('zoo_best_mission', 1)) || 1, T.bestMission())}</small></span></button>
    <div class="mh-grid">
      ${tile('go-host', HI.host, 'Multigiocatore', 'Crea una partita')}
      ${tile('go-join', HI.join, 'Unisciti', 'Con un codice')}
    </div>
    <button class="mh-pass" data-act="pass">
      <span class="mh-pass-l"><small>Pass di ${h.name}</small><b>Livello ${lv}<em>/100</em></b></span>
      <span class="mh-pass-r">${xpBar(hero)}</span>
    </button>
    <div class="mh-grid three">
      ${tile('trophies', T.cupSvg(T.has('platino') ? 'platino' : 'oro', false), 'Trofei', `${tro}/${troTot}`, 'gold')}
      ${tile('store', HI.chest, 'Magazzino', `${found}/${Object.keys(ITEMS).length} Reperti`)}
      ${tile('tutorial', HI.book, 'Tutorial', 'Impara giocando')}
    </div>
    ${S.err ? `<div class="center" style="color:var(--rosso)">${esc(S.err)}</div>` : ''}
    <div class="mh-foot"><button data-act="rules">${HI.info}Come si gioca</button><button data-act="legend">${HI.grid}Legenda</button></div>
    <div class="mh-ver">Versione 3.1 · 8 dic</div>
  </div>`;
}
function viewSoloPick() {
  return `<div class="stack">
    <div class="row" style="justify-content:space-between"><button class="btn small" data-act="home">‹ Menu</button><div class="kicker">Scegli il tuo eroe</div><span></span></div>
    ${heroCarousel({})}
  </div>`;
}
// selezione dell'eroe: un ritratto alla volta nel cerchio, frecce per cambiare, poteri sotto e pulsante per giocare
const HERO_IDS = Object.keys(HEROES);
function heroCarousel(o) {
  if (S.ui.carIdx == null) S.ui.carIdx = Math.max(0, HERO_IDS.indexOf(o.chosen || S.pick || 'ursa'));
  const n = HERO_IDS.length; const i = ((S.ui.carIdx % n) + n) % n; const id = HERO_IDS[i]; const h = HEROES[id];
  const face = PX.faceCss(id, false, 2.3); const sk = P.skinFor(id);
  const taken = o.taken ? o.taken(id) : null;
  let btn;
  if (o.lobby) btn = taken ? `<button class="btn" disabled>Già scelto da ${esc(taken.name)}</button>` : o.chosen === id ? '<button class="btn" disabled>Il tuo eroe ✓</button>' : `<button class="btn primary" data-act="pick" data-id="${id}">Scegli ${h.name}</button>`;
  else btn = `<button class="btn primary hcar-go" data-act="start-solo" data-id="${id}">Gioca con ${h.name}</button>`;
  const side = (d) => { const sid = HERO_IDS[(i + d + n) % n]; const f = PX.faceCss(sid, false, 2.3); return `<div class="hcar-side ${d < 0 ? 'l' : 'r'}" data-act="car" data-d="${d}" style="${f || 'background:' + HEROES[sid].color}"></div>`; };
  return `<div class="hcar" style="--hc:${h.color}">
      ${side(-1)}${side(1)}
      <button class="hcar-arrow l" data-act="car" data-d="-1" aria-label="Eroe precedente">‹</button>
      <div class="hcar-ring ${taken ? 'taken' : ''}"><div class="hcar-face" style="${face || 'background:' + h.color}${sk ? ';filter:' + sk.filter : ''}">${face ? '' : `<span>${h.name[0]}</span>`}</div></div>
      <button class="hcar-arrow r" data-act="car" data-d="1" aria-label="Eroe successivo">›</button>
    </div>
    <div class="hcar-name"><b>${h.name}</b><small>${h.animal} · ${h.role} · Pass ${P.heroLevel(id)}</small></div>
    <div class="hcar-dots">${HERO_IDS.map((x, k) => `<span class="${k === i ? 'on' : ''}" data-act="car-go" data-i="${k}"></span>`).join('')}</div>
    <div class="hcar-stats">${statRow(h.base)}</div>
    <div class="card hcar-info">
      <div><span class="hcar-tag">Abilità</span><b>${h.base.ability.name}</b><small>${h.base.ability.text}</small></div>
      <div><span class="hcar-tag tal">Talento</span><b>${h.base.talent.name}</b><small>${h.base.talent.text}</small></div>
      <div><span class="hcar-tag imp">Impresa</span><small>${h.base.spark} Ti dà 1 Scintilla.</small></div>
      <div><span class="hcar-tag evo">Evoluzione</span><b>${h.evo.name}</b><small>${h.evo.ability.name}: ${h.evo.ability.text}</small></div>
    </div>
    ${btn}`;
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
const MODES = {
  coop: { name: 'Cooperativa', text: 'Insieme sull\'Arca: 3 Ponti, vi ritrovate all\'Ascensore e chi è sopravvissuto affronta il Boss finale con gli altri.' },
  versus: { name: 'Tutti contro tutti', text: 'Niente Boss: ognuno ha 3 stanze per potenziarsi, poi nell\'Arena si combatte a turni. Vince l\'ultimo in piedi.' },
};
function modePicker(L) {
  const m = L.mode || 'coop'; const host = S.mode === 'host';
  return `<div class="kicker">Modalità</div><div class="modes">${Object.entries(MODES).map(([k, d]) => `<button class="mode-card ${m === k ? 'on' : ''}" ${host ? `data-act="lobby-mode" data-m="${k}"` : 'data-act="noop"'}><b>${d.name}</b><small>${d.text}</small></button>`).join('')}</div>${host ? '' : '<div class="sub center">La modalità la sceglie chi ha creato la partita.</div>'}`;
}
function viewLobby() {
  const L = S.lobby || { players: [] };
  const me = L.players.find((p) => p.id === PID);
  const takenBy = (id) => L.players.find((p) => p.hero === id && p.id !== PID);
  return `<div class="stack">
    <div class="row" style="justify-content:space-between"><button class="btn small" data-act="home">‹ Esci</button><div class="kicker">Party</div><span></span></div>
    <div class="card center"><div class="sub">Codice da condividere</div><div class="partycode">${esc(S.code)}</div></div>
    <div class="plist">${L.players.map((p) => `<div class="pitem"><span>${esc(p.name)}${p.id === PID ? ' (tu)' : ''}<br><span class="sub">${esc((p.cos && p.cos.title) || 'Zoonauta')} · Pass ${(p.cos && p.cos.level) || 1}</span></span><span class="muted">${p.hero ? HEROES[p.hero].name : 'sceglie…'}</span></div>`).join('')}</div>
    ${modePicker(L)}
    <div class="kicker">Scegli il tuo eroe</div>
    ${heroCarousel({ taken: (id) => takenBy(id), chosen: me && me.hero, lobby: true })}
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
  return `<span class="chip pv">♥ ${p.pv}/${E.pvMax(p)}</span><span class="chip px">PX ${p.px}</span><span class="chip ox">O₂ ${p.oss}/6</span>${p.evo ? '<span class="chip sc">EVOLUTO</span>' : `<span class="chip sc">✦ ${p.scint}/4</span>`}<span class="chip">Soccorsi ${st.soccorsi}</span>`;
}
// ---------- icone dell'interfaccia di gioco ----------
const UI = {
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.2C1 8.1 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 6 3.6 4.5 7.3C19.5 16.4 12 21 12 21z" fill="#FF5A6A" stroke="#0B0F1A" stroke-width="1.6"/></svg>',
  o2: '<svg viewBox="0 0 24 24"><rect x="7" y="5" width="10" height="17" rx="5" fill="#E6F7FF" stroke="#0B0F1A" stroke-width="1.6"/><rect x="9.5" y="1.5" width="5" height="4" rx="1" fill="#4FD1C5" stroke="#0B0F1A" stroke-width="1.2"/><rect x="7.8" y="11" width="8.4" height="3.4" fill="#4FD1C5"/></svg>',
  gem: '<svg viewBox="0 0 24 24"><path d="M12 21L2.5 9 7 3.5h10L21.5 9z" fill="#B794F6" stroke="#0B0F1A" stroke-width="1.6" stroke-linejoin="round"/><path d="M2.5 9h19M9 3.5L7.5 9 12 21l4.5-12L15 3.5" fill="none" stroke="#0B0F1A" stroke-width="1"/><path d="M7 3.5L2.5 9h5z" fill="#E0CCFF"/></svg>',
  sos: '<svg viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#3FB58A" stroke="#0B0F1A" stroke-width="1.6"/><path d="M12 7v10M7 12h10" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>',
  att: '<svg viewBox="0 0 24 24"><path d="M21 2.5l-.6 4.2L10.3 16.8 7.2 13.7 17.3 3.6z" fill="#E6EDF5" stroke="#0B0F1A" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 12.5l6.5 6.5" stroke="#F2A541" stroke-width="2.8" stroke-linecap="round"/><path d="M7.6 16.4L3 21" stroke="#8A5A2B" stroke-width="3" stroke-linecap="round"/></svg>',
  dif: '<svg viewBox="0 0 24 24"><path d="M12 2l8.5 3.2v6.3c0 5.2-3.7 8.9-8.5 10.5C7.2 20.4 3.5 16.7 3.5 11.5V5.2z" fill="#6E93D6" stroke="#0B0F1A" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 5v14c3.3-1.4 5.5-4.2 5.5-7.8V7.2z" fill="#A9C2F0"/></svg>',
  vel: '<svg viewBox="0 0 24 24"><path d="M4 5.5l6.5 6.5L4 18.5M12 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="#0B0F1A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 5.5l6.5 6.5L4 18.5M12 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="#7FF0E4" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  gitt: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="#0B0F1A" stroke-width="4"/><circle cx="12" cy="12" r="8.5" fill="none" stroke="#FFB347" stroke-width="2"/><circle cx="12" cy="12" r="2.6" fill="#FFB347" stroke="#0B0F1A" stroke-width="1.2"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5" stroke="#0B0F1A" stroke-width="2.2"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="7.5" cy="12" r="5" fill="#F2C94C" stroke="#0B0F1A" stroke-width="1.6"/><circle cx="7.5" cy="12" r="1.8" fill="#0B0F1A"/><path d="M12 10.5h10v3h-2v3h-3v-3h-5z" fill="#F2C94C" stroke="#0B0F1A" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M8.5 6V4.5a3.5 3.5 0 0 1 7 0V6" fill="none" stroke="#0B0F1A" stroke-width="2"/><rect x="4" y="6" width="16" height="16" rx="5" fill="#B5703A" stroke="#0B0F1A" stroke-width="1.6"/><path d="M4 12.5h16" stroke="#0B0F1A" stroke-width="1.4"/><rect x="9.5" y="11" width="5" height="4" rx="1" fill="#F2C94C" stroke="#0B0F1A" stroke-width="1.2"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 1.5l2.7 7.8L22.5 12l-7.8 2.7L12 22.5l-2.7-7.8L1.5 12l7.8-2.7z" fill="#C9A7FF" stroke="#0B0F1A" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 6l1.2 4.8L18 12l-4.8 1.2L12 18" fill="#F4EAFF"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 6.5h16M4 12h16M4 17.5h16" stroke="#EEF2F7" stroke-width="2.6" stroke-linecap="round"/></svg>',
  lift: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="#3A4458" stroke="#0B0F1A" stroke-width="1.6"/><path d="M12 6l4.5 5h-3v7h-3v-7h-3z" fill="#7FF0E4" stroke="#0B0F1A" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  flask: '<svg viewBox="0 0 24 24"><path d="M9 2.5h6M10 2.5v6L4.5 18.5a2.2 2.2 0 0 0 2 3.2h11a2.2 2.2 0 0 0 2-3.2L14 8.5v-6" fill="#E6F7FF" stroke="#0B0F1A" stroke-width="1.6" stroke-linejoin="round"/><path d="M6.6 15h10.8l2.1 3.9a1.4 1.4 0 0 1-1.3 2H5.8a1.4 1.4 0 0 1-1.3-2z" fill="#5FD0A8"/></svg>',
};
const DICE_IC = '<svg viewBox="0 0 48 32" class="rollic"><rect x="2" y="6" width="20" height="20" rx="4" fill="#EEF2F7" stroke="#0B0F1A" stroke-width="2" transform="rotate(-12 12 16)"/><circle cx="8" cy="12" r="2" fill="#0B0F1A"/><circle cx="15" cy="20" r="2" fill="#0B0F1A"/><rect x="25" y="4" width="20" height="20" rx="4" fill="#EEF2F7" stroke="#0B0F1A" stroke-width="2" transform="rotate(10 35 14)"/><circle cx="30" cy="9" r="2" fill="#0B0F1A"/><circle cx="35" cy="14" r="2" fill="#0B0F1A"/><circle cx="40" cy="19" r="2" fill="#0B0F1A"/></svg>';
const ic = (k) => `<i class="gi">${UI[k] || ''}</i>`;
const INFO = {
  pv: 'Punti Vita: se scendi a 0 la squadra usa un Soccorso per rialzarti.',
  oss: 'Ossigeno: ogni stanza ne costa 1. A 0 perdi PV invece di Ossigeno.',
  px: 'PX: gemme da spendere dal Pangolino mercante.',
  sos: 'Soccorsi della squadra: ti rialzano quando vai KO. Senza Soccorsi, al KO la missione fallisce.',
};
const TYPE_ICON = { arma: 'att', corazza: 'dif', artefatto: 'spark', consumabile: 'flask', chiave: 'key' };
const hpBar = (pv, max) => `<span class="hpbar"><i style="width:${Math.max(0, Math.min(100, (pv / max) * 100))}%"></i></span><small>${Math.max(0, pv)}/${max}</small>`;

function viewGame() {
  const st = S.state; const me = myPlayer();
  if (!me) return '<div class="center muted">Caricamento…</div>';
  if ((st.phase === 'won' || st.phase === 'lost') && !S.anim) return viewEnd();
  if (st.phase === 'mission' && !S.anim) return viewMission();
  let body;
  if (st.bossRoom || me.stage === 'room') body = viewRoom(me);
  else if (me.stage === 'choose') body = `<div class="g-main">${viewChoose(me)}</div>`;
  else body = `<div class="g-main">${viewWait(me)}</div>`;
  if (me.stage === 'choose' || me.stage === 'wait' || (me.ko && !st.bossRoom)) body = body.replace('<div class="g-main">', '<div class="g-main elev">');
  if (st.phase === 'boss' && S.bossSeen !== (st.arena ? 'arena' : st.bossId)) { S.bossSeen = st.arena ? 'arena' : st.bossId; S.ui.modal = 'bossintro'; S.bossShown = Date.now(); setTimeout(() => sfx('bossin'), 150); }
  const keepModal = ['menu', 'settings', 'rules', 'legend', 'sheet', 'foe', 'sparks', 'log', 'evolved', 'bossintro'].includes(S.ui.modal);
  return `<div class="g">${gameHud(me)}${body}</div>${S.anim && !keepModal ? '' : viewModal(me)}`;
}
function gameHud(me) {
  const st = S.state; const h = HEROES[me.hero]; const cos = cosOf(me.id);
  const mis = st.solo && (st.mission || 1) > 1 ? `Missione ${st.mission} · ` : '';
  const where = st.arena ? `Arena · round ${st.bossRoom ? st.bossRoom.round : 1}` : mis + (st.bossRoom ? 'Ponte di comando · scontro finale' : st.mode === 'versus' ? `Sfida · Stanza ${Math.min(me.done + 1, 3)} di 3` : `Ponte ${['', 'I', 'II', 'III'][Math.min(3, st.ponte)]} · Stanza ${Math.min(me.done + 1, 3)} di 3`);
  const ava = hasArt(me.hero) ? `<span class="g-ava" style="${faceStyle(me.hero, me.evo)}${cos.skin ? ';filter:' + cos.skin : ''}"></span>` : `<span class="g-ava" style="background:${h.color}">${h.name[0]}</span>`;
  const keys = me.items.filter((x) => x.id === 'chiave').length;
  const n = me.items.length;
  const ready = !me.evo && me.scint >= 4;
  const pips = [0, 1, 2, 3].map((i) => `<span class="pip ${i < me.scint ? 'on' : ''}"></span>`).join('');
  const evo = me.evo
    ? `<button class="g-evo done" data-act="sparks">${ic('spark')}<span><b>Evoluto</b><small>${esc(E.heroName(me))}</small></span></button>`
    : ready
      ? `<button class="g-evo ready" data-act="evolve">${ic('spark')}<span><b>EVOLVI ORA!</b><small>Tocca per trasformarti</small></span></button>`
      : `<button class="g-evo" data-act="sparks"><span class="pips">${pips}</span><span><b>Scintille ${me.scint}/4</b><small>A 4 ti evolvi · info</small></span></button>`;
  return `<header class="g-hud">
      <button class="g-hero" data-act="sheet">${ava}<span class="g-id"><b>${esc(E.heroName(me))}</b><small>${where}</small></span></button>
      <button class="g-ico" data-act="menu" aria-label="Menu">${ic('menu')}</button>
    </header>
    <div class="g-res">
      <button class="g-stat hp" data-act="info" data-k="pv">${ic('heart')}<b>${shownPv(me)}</b><small>/${E.pvMax(me)} PV</small></button>
      <button class="g-stat" data-act="info" data-k="oss">${ic('o2')}<b>${me.oss}</b><small>/6 O₂</small></button>
      <button class="g-stat" data-act="info" data-k="px">${ic('gem')}<b>${me.px}</b><small>PX</small></button>
      <button class="g-stat" data-act="info" data-k="sos">${ic('sos')}<b>${st.soccorsi}</b><small>Socc.</small></button>
    </div>
    <div class="g-sub">${evo}<button class="g-bag" data-act="bag">${ic('bag')}<span><b>Zaino</b><small>${n ? n + (n === 1 ? ' oggetto' : ' oggetti') : 'vuoto'}</small></span>${keys ? `<span class="g-badge">${ic('key')}${keys}</span>` : ''}</button></div>
    ${partyStrip()}`;
}
function partyStrip() {
  const st = S.state; if (st.players.length < 2) return '';
  const others = st.players.filter((p) => p.id !== S.myId).map((p) => {
    const cos = cosOf(p.id);
    const ava = hasArt(p.hero) ? `<span class="g-ava sm" style="${faceStyle(p.hero, p.evo)}${cos.skin ? ';filter:' + cos.skin : ''}"></span>` : `<span class="g-ava sm" style="background:${HEROES[p.hero].color}">${HEROES[p.hero].name[0]}</span>`;
    const where = p.ko ? 'KO' : st.arena ? 'arena' : st.phase === 'boss' ? 'boss' : p.stage === 'room' ? (p.room && p.room.inCombat ? 'combatte' : 'esplora') : p.stage === 'choose' ? 'sceglie' : 'ascensore';
    return `<span class="g-mate">${ava}<b>${esc(p.name)}</b><small>♥${p.pv} · ${where}</small></span>`;
  }).join('');
  return `<div class="g-party">${S.mode === 'host' ? `<span class="g-mate code">Codice <b>${esc(S.code)}</b></span>` : ''}${others}</div>`;
}

function viewRoom(me) {
  const st = S.state; const room = st.bossRoom || E.roomOf(st, me);
  if (!room) return '';
  const combat = E.inCombat(st, room) || !!S.anim;
  const hl = highlights(me, room);
  let cells = '';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const k = c + ',' + r; const terr = room.terrain[k] || ''; const obj = room.objects[k];
    const fig = figureHtml(room, [c, r]);
    cells += `<div class="cell ${terr} ${r === 4 ? 'entry' : ''} ${hl[k] || ''}" style="${cellTile(terr, c, r, { boss: !!st.bossRoom, entry: r === 4 && !st.bossRoom })};--i:${r * 5 + c}" data-act="cell" data-c="${c}" data-r="${r}">${fig || (obj ? (obj === 'K' ? (PX.objImg('K', 'obj') || `<i class="gi cellkey">${UI.key}</i>`) : svg(obj)) : (terr === 'X' && !S.art && !PX.has('casella_ostacolo.jpg') ? svg('X') : ''))}</div>`;
  }
  const last = st.log[st.log.length - 1];
  const boardBg = P.equipped('board').color;
  return `<div class="g-roomline"><b>${esc(room.name)}</b><span>${combat ? (st.phase === 'boss' ? 'Round ' + room.round : 'Turno ' + room.round) : 'Stanza libera'}</span><button class="g-mini" data-act="legend" aria-label="Legenda">?</button></div>
    <div class="g-boardbox">${needRoll(me, room) ? `<button class="g-rollpad" data-act="roll">${DICE_IC}<b>Tocca per tirare i dadi</b><small>Energia per Velocità, Attacco e Difesa</small></button>` : ''}<div class="board" style="${boardBg ? 'background:' + boardBg + ';' : ''}--ph:${-((performance.now() % 2600) / 1000).toFixed(2)}s">${cells}</div></div>
    <button class="g-ticker" data-act="log">${needRoll(me, room) ? 'Il tuo turno: tira i dadi Energia.' : last ? esc(last.t) : ''}</button>
    ${combat ? foeStrip(me, room) : ''}
    <section class="g-dock">${dockPanel(me, room, combat)}</section>`;
}
function rivalStrip(me, room) {
  const st = S.state;
  const list = st.players.filter((q) => q.id !== me.id && !q.ko);
  const r = room.round; const C = E.ARENA_COLLAPSE;
  const warn = r >= C ? `<div class="collapse on">Collasso dell'Arena: −${r >= C + 4 ? 2 : 1} PV a tutti a ogni round</div>` : `<div class="collapse">Round ${r} · l'Arena collassa dal round ${C}: −1 PV a tutti a ogni round</div>`;
  return `${warn}<div class="g-foes rivals">${list.map((q) => `<div class="g-foe rival" data-act="noop"><span class="g-ava sm" style="${hasArt(q.hero) ? faceStyle(q.hero, q.evo) : 'background:' + HEROES[q.hero].color}"></span><b>${esc(q.name)}</b><small>♥ ${q.pv}/${E.pvMax(q)} · Dif ${E.heroDefense(st, q)}</small></div>`).join('')}</div>`;
}
function foeStrip(me, room) {
  const st = S.state;
  if (st.arena) return rivalStrip(me, room); const t = room.hs && room.hs[me.id];
  const can = !S.anim && t && t.phase === 'act' && E.isMyTurn(st, me) && !me.pending ? E.attackTargets(st, me) : [];
  const list = room.enemies.filter((e) => !enemyHidden(e));
  if (!list.length) return '';
  const short = (e, d) => (e.boss ? d.name.split(',')[0].replace(/^(La|Il) /, '') : d.name.split(' ')[0]);
  return `<div class="g-foes ${list.length === 3 ? 'three' : list.length > 3 ? 'many' : ''}">${list.map((e) => {
    const es = E.enemyStats(st, room, e); const d = e.boss ? BOSSES[e.bossId] : ENEMIES[e.type];
    const hit = can.includes(e.uid) && t.att >= E.attackCost(st, me, room, e);
    return `<button class="g-foe ${hit ? 'hit' : ''} ${e.boss ? 'boss' : ''}" data-act="foe" data-id="${e.uid}" style="--ec:${ENEMY_COLOR[e.color]}">
      <span class="g-foe-art">${foeArt(e)}${e.key ? `<span class="g-key">${UI.key}</span>` : ''}</span>
      <span class="g-foe-info"><b>${esc(short(e, d))}</b><span class="g-foe-hp">${hpBar(e.pv, e.pvMax)}</span>
      <span class="g-foe-st">${ic('att')}${es.att}${ic('dif')}${es.dif}${ic('gitt')}${es.gitt}${e.skip ? '<em>fermo</em>' : ''}</span></span></button>`;
  }).join('')}</div>`;
}
function dockPanel(me, room, combat) {
  const st = S.state; const t = room.hs && room.hs[me.id];
  if (S.anim) return `<div class="g-banner foe">${ic('att')}<span>${esc(S.anim.text)}</span></div>`;
  if (!combat) return freePanel(me, room);
  if (me.ko) return `<div class="g-banner"><span><b>Sei KO.</b><br><small>${st.arena ? 'Guarda chi vincerà l\'Arena.' : 'Segui i compagni fino alla fine.'}</small></span></div>`;
  if (st.phase === 'boss' && !E.isMyTurn(st, me)) { const cur = st.players.find((x) => x.id === room.order[room.turn]); return `<div class="g-banner"><span>Turno di <b>${esc(cur ? cur.name : '')}</b>.<br><small>${st.arena ? 'Nell\'Arena si gioca a turno: preparati!' : 'Quando tutti hanno giocato, tocca ai nemici.'}</small></span></div>`; }
  if (t && t.phase === 'energy') return energyPanel(me, room, t);
  if (t) return actPanel(me, room, t);
  return '';
}
function freePanel(me, room) {
  const ab = E.heroForm(me).ability;
  const onShop = room.objects[E.K(room.heroPos[me.id] || [9, 9])] === 'M';
  const sealed = Object.values(room.objects).includes('L');
  const hasKey = me.items.some((x) => x.id === 'chiave') || me.hero === 'gekk';
  let hint = 'Stanza libera: tocca una casella per muoverti e raccogliere gli oggetti.';
  if (sealed) hint = hasKey ? 'Hai la Chiave: entra nello scrigno sigillato per aprirlo (2 Reperti).' : 'Lo scrigno sigillato si apre solo con la Chiave.';
  const b = [];
  if (['cura', 'rinascita'].includes(ab.id)) b.push(`<button class="btn" data-act="m-ability">${esc(ab.name)}<small>abilità · 1 O₂</small></button>`);
  if (onShop) b.push('<button class="btn warn" data-act="shop">Mercante<small>compra e vendi</small></button>');
  b.push('<button class="btn primary" data-act="exit">Esci dalla stanza<small>prossimo modulo</small></button>');
  return `<div class="g-hint">${hint}</div><div class="g-actions ${b.length === 3 ? 'three' : b.length === 1 ? 'one' : ''}">${b.join('')}</div>`;
}
function needRoll(me, room) {
  const t = room && room.hs && room.hs[me.id];
  return !S.anim && t && t.phase === 'energy' && E.isMyTurn(S.state, me) && S.rolledRid !== String(t.rid);
}
function energyPanel(me, room, t) {
  if (S.rolledRid !== String(t.rid)) {
    return `<div class="g-dock-h"><b>Il tuo turno</b><span>Tira i 3 dadi Energia</span></div>
      <button class="btn primary g-rollbtn" data-act="roll">${DICE_IC}<span>Tira i dadi</span></button>`;
  }
  if (S.ui.asgKey !== String(t.rid)) { S.ui.asg = defaultAssign(t.dice); S.ui.asgKey = String(t.rid); S.ui.pickDie = null; }
  const tot = E.heroTotals(S.state, me, room, S.ui.asg); const base = E.heroStats(S.state, me, room);
  const slots = ['vel', 'att', 'dif'].map((k, i) => {
    const die = S.ui.asg[i];
    return `<button class="g-slot ${S.ui.pickDie === i ? 'sel' : ''} ${S.roll ? 'rolling' : S.rollPop ? 'landed' : ''}" data-act="slot" data-i="${i}"><span class="g-slot-l">${ic(k)}${STAT_LABEL[k]}</span>${dieSvg(t.dice[die])}<span class="g-slot-t">${base[k]}+${t.dice[die]}${k === 'vel' && t.net ? '−2' : ''} = <b>${tot[k]}</b></span></button>`;
  }).join('');
  const extra = [];
  if (me.hero === 'vex' && t.flips < (me.evo ? 2 : 1)) extra.push(`<button class="btn small" data-act="flip" ${S.ui.pickDie == null ? 'disabled' : ''}>Scaltra: gira il dado</button>`);
  if (me.hero === 'strix' && (room.perCombat['riav' + me.id] || 0) < (me.evo ? 2 : 1)) extra.push('<button class="btn small" data-act="reroll">Riavvolgere: ritira</button>');
  if (me.items.some((x) => x.id === 'occhio' && x.eq && !x.ex)) extra.push('<button class="btn small" data-act="reroll-occhio">Occhio del Vuoto</button>');
  return `<div class="g-dock-h"><b>Assegna l'Energia</b><span>${S.ui.pickDie == null ? 'Tocca due dadi per scambiarli' : 'Ora tocca il dado con cui scambiarlo'}</span></div>
    <div class="g-slots">${slots}</div>
    ${extra.length ? `<div class="g-extra">${extra.join('')}</div>` : ''}
    <button class="btn primary g-go" data-act="assign">Conferma ed entra in azione</button>`;
}
function actPanel(me, room, t) {
  const ab = E.heroForm(me).ability; const mode = S.ui.mode;
  const left = mode !== 'move'
    ? '<button class="btn" data-act="m-move">Annulla<small>torna al movimento</small></button>'
    : `<button class="btn ability ${mode.startsWith('ab') ? 'active' : ''}" data-act="m-ability" ${t.ability ? 'disabled' : ''}>${esc(ab.name)}<small>${t.ability ? 'già usata' : 'abilità · 1 O₂'}</small></button>`;
  return `<div class="g-points"><span>${ic('vel')}<b>${t.vel}</b><small>Velocità</small></span><span>${ic('att')}<b>${t.att}</b><small>Attacco</small></span><span>${ic('dif')}<b>${t.dif}</b><small>Difesa</small></span></div>
    <div class="g-hint">${hintText(me, room, t)}</div>
    <div class="g-actions">${left}<button class="btn warn" data-act="end">Fine turno<small>${S.state.arena ? 'tocca al prossimo' : 'tocca ai nemici'}</small></button></div>`;
}
function defaultAssign(dice) {
  // il dado più alto in Attacco, il medio in Difesa, il più basso in Velocità
  const idx = [0, 1, 2].sort((a, b) => dice[b] - dice[a]);
  return [idx[2], idx[0], idx[1]];
}
function hintText(me, room, t) {
  const m = S.ui.mode; const id = E.heroForm(me).ability.id;
  if (m === 'ab-target' || m === 'granata') return 'Tocca il nemico bersaglio (rosso).';
  if (m === 'ab-hero') return 'Tocca il rivale da colpire (rosso).';
  if (S.state.arena) return E.rivalTargets(S.state, me).length ? 'Rosso = colpisci un rivale · Azzurro = muoviti · tocca un rivale per i dettagli' : 'Avvicinati ai rivali (azzurro), poi Fine turno';
  if (m === 'ab-cell') return id === 'carica' ? 'Tocca la casella d\'arrivo della Carica, in linea retta.' : 'Tocca la casella del drone.';
  if (m === 'ab-two') return S.ui.sel.length ? 'Tocca la seconda figura.' : 'Tocca la prima figura da scambiare.';
  const can = E.attackTargets(S.state, me).map((u) => room.enemies.find((e) => e.uid === u)).filter((e) => t.att >= E.attackCost(S.state, me, room, e));
  if (can.length) return 'Rosso = colpisci (1 danno per tocco) · Azzurro = muoviti';
  if (t.vel >= 2) return 'Azzurro = muoviti (2 dritto, 3 in diagonale) · poi Fine turno';
  return 'Hai finito i punti: tocca Fine turno.';
}
function viewMission() {
  const st = S.state; const me = myPlayer(); const b = BOSSES[st.bossId]; const n = st.mission || 1;
  const bestKey = 'zoo_best_mission'; const best = Math.max(Number(store.get(bestKey, 1)) || 1, n + 1);
  return `<div class="stack mission-end">
    <div class="center"><div class="kicker">Missione ${n} completata</div><h1 style="color:var(--cyan);margin:4px 0">${esc(b.name)} è sconfitto!</h1>
    <div class="muted">${esc(E.heroName(me))} è pronto per una nuova Arca.</div></div>
    ${PX.has(`boss_${st.bossId}.png`) ? `<img class="mission-boss" src="${PX.url(`boss_${st.bossId}.png`)}" alt="">` : ''}
    <div class="card stack">
      <div class="kicker">Missione ${n + 1}</div>
      <div>Un'altra Arca, un nuovo Boss. I nemici diventano più forti: <b>Attacco +${n}</b>${Math.floor(n / 2) ? `, <b>Difesa +${Math.floor(n / 2)}</b>` : ''}, più PV e più nemici élite. Il Boss ha il ${30 * n}% di PV in più.</div>
      <div class="sub">Tieni il tuo eroe, le statistiche, l'evoluzione e lo Zaino. Ripartisci con PV pieni, 6 O₂ e 1 Soccorso.</div>
      <div class="sub">Record: <b>Missione ${best}</b></div>
    </div>
    <button class="btn primary" data-act="next-mission" style="min-height:58px">Avanti: Missione ${n + 1}</button>
    <button class="btn" data-act="end-run">Termina l'avventura</button>
  </div>`;
}
function viewEnd() {
  const st = S.state;
  const won = st.arena ? st.winner === S.myId : st.phase === 'won';
  const champ = st.arena && st.players.find((x) => x.id === st.winner);
  return `<div class="end stack">
    <div class="kicker">${st.arena ? 'Arena · tutti contro tutti' : won ? 'Missione compiuta' : 'Missione fallita'}</div>
    <h1 style="color:${won ? 'var(--cyan)' : 'var(--rosso)'}">${won ? 'Vittoria!' : 'Sconfitta'}</h1>
    ${st.solo && !st.arena ? `<div class="kicker" style="margin-top:6px">${won ? 'Avventura conclusa' : 'Sei caduto'} alla Missione ${st.mission || 1} · record Missione ${Math.max(Number(store.get('zoo_best_mission', 1)) || 1, st.mission || 1)}</div>` : ''}
    <div class="muted">${st.arena ? (won ? 'Sei l\'ultimo in piedi: l\'Arena è tua!' : champ ? `Ha vinto ${esc(champ.name)}. Ritenta!` : 'Nessun vincitore.') : won ? 'Il Boss è caduto e l\'Arca è vostra.' : 'L\'Arca ha avuto la meglio. Riprova con un nuovo percorso.'}</div>
    <div class="card passend"><div class="kicker">Pass di ${HEROES[S.runHero || myHero()].name}</div><div class="bigxp">+${S.runXp} PE</div>
      <div class="sub" style="margin-bottom:6px">Livello ${S.runStartLevel} → <b>${P.heroLevel(S.runHero || myHero())}</b></div>${xpBar(S.runHero || myHero())}
      ${S.runUnlocks.length ? `<div class="kicker" style="margin-top:10px">Premi sbloccati</div>${S.runUnlocks.map((u) => `<div class="prow got">${rewardIcon(u.reward)}<div><b>${esc(u.reward.name)}</b><div class="sub">Livello ${u.level} · ${P.CAT_LABEL[u.reward.cat]}</div></div></div>`).join('')}` : ''}
    </div>
    <div class="log" style="text-align:left">${S.state.log.slice(-12).map((l) => `<div>${esc(l.t)}</div>`).join('')}</div>
    <div class="row"><button class="btn" data-act="pass" style="flex:1">Vai al Pass</button><button class="btn primary" data-act="home" style="flex:1">Torna al menu</button></div>
  </div>`;
}
function modMini(m) {
  const cells = [];
  const map = {};
  for (const [sym, list] of Object.entries(m.grid)) for (const c of list) map[c[0] + ',' + c[1]] = sym;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const sym = map[c + ',' + r];
    let inner = ''; let bg = '';
    if (sym && 'RNG'.includes(sym)) inner = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="${ENEMY_COLOR[sym]}" stroke="#fff" stroke-width="1.5"/></svg>`;
    const tp = PX.tileCss('XWDV'.includes(sym || '-') ? sym : '', c, r);
    if (tp && sym && 'XWDV'.includes(sym)) bg = tp;
    else if (sym === 'W') bg = S.art ? tileStyle(TILE.W) : 'background:#05070C';
    else if (sym === 'V') bg = S.art ? tileStyle(TILE.V) : 'background:#3A2556';
    else if (sym === 'D') bg = S.art ? tileStyle(TILE.D) : 'background:#1f4a44';
    else if (sym === 'X' && S.art) bg = tileStyle(TILE.X);
    else if (sym) inner = svg(sym, '');
    if (!bg) bg = tp || (S.art ? tileStyle(TILE.floor[0]) : '');
    cells.push(`<div style="${bg}">${inner}</div>`);
  }
  const foes = ['R', 'N', 'G'].filter((k) => m.grid[k]).length;
  return { cells: cells.join(''), foes };
}
// l'Ascensore tra una stanza e l'altra: qui gestisci lo Zaino e scegli dove andare
function elevatorHead(me, sub) {
  const st = S.state; const pn = ['', 'I', 'II', 'III'][Math.min(3, st.ponte)];
  return `<div class="elev-head"><div class="kicker">Ascensore · Ponte ${pn}</div><b>${sub}</b></div>`;
}
function elevatorBag(me) {
  const open = S.ui.elevBag === true;
  return `<div class="elev-bag card"><button class="elev-bag-h" data-act="elev-bag">${ic('bag')}<b>Zaino</b><small>${me.items.length} ${me.items.length === 1 ? 'oggetto' : 'oggetti'} · tocca per ${open ? 'chiudere' : 'equipaggiare, fondere, usare'}</small><span>${open ? '▴' : '▾'}</span></button>${open ? `<div class="elev-bag-b">${viewBag(me, true)}</div>` : ''}</div>`;
}
function viewChoose(me) {
  const list = me.choices.map((id) => E.modOf(S.state, id)).filter(Boolean);
  const stanza = Math.min(me.done + 1, 3);
  return `${elevatorHead(me, me.done ? `Prepara lo Zaino, poi scegli la stanza ${stanza} di 3` : `Prepara lo Zaino, poi scegli la prima stanza`)}
    ${elevatorBag(me)}
    <div class="kicker center" style="margin:10px 0 8px">Scegli la prossima stanza</div>
    <div class="choices ${list.length > 2 ? 'three' : ''}">${list.map((m) => { const mm = modMini(m); return `<div class="modcard" data-act="choose" data-id="${m.id}"><div class="mname">${m.name}</div><div class="sub">${mm.foes ? mm.foes + (mm.foes > 1 ? ' nemici' : ' nemico') : 'nessun nemico'}</div><div class="mini">${mm.cells}</div></div>`; }).join('')}</div>
    <div class="hint">Entrare costa 1 Ossigeno.</div>`;
}
function viewWait(me) {
  const others = S.state.players.filter((p) => p.stage !== 'wait' && !p.ko).map((p) => esc(p.name));
  if (me && me.ko) {
    return `${elevatorHead(me, 'Sei KO')}<div class="card center stack elev-wait"><div>Sei stato sconfitto e sei fuori dalla missione.</div><div class="sub">${S.state.mode === 'versus' ? 'Guarda come va a finire la sfida.' : 'I compagni sopravvissuti continuano: puoi seguirli fino alla fine.'}</div></div>`;
  }
  return `${elevatorHead(me, 'Ponte completato!')}
    <div class="card center stack elev-wait"><div>${others.length ? 'In attesa di: ' + others.join(', ') + '.' : 'Si parte!'}</div>
    <div class="sub">${S.state.mode === 'versus' ? 'Quando ci siete tutti si va nell\'Arena: tutti contro tutti!' : 'Nell\'Ascensore potete scambiarvi i Reperti dallo Zaino.'}</div></div>
    ${elevatorBag(me)}`;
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
    const pv = shownPv(p);
    return `<div class="fig hero ${face ? 'face' : ''} ${pid === S.myId ? 'me' : ''} ${fr ? 'fr' : ''} ${fr && fr.anim ? 'fa-' + fr.anim : ''} ${flash['h' + pid] ? 'hurt' : ''}" data-fid="h${esc(pid)}" data-pv="${pv}" style="background-color:${HEROES[p.hero].color};--hc:${HEROES[p.hero].color};${fr ? `--fc:${fr.color};--fc2:${fr.color2 || fr.color}` : ''}">${face ? `<span class="face-img" style="${faceStyle(p.hero, p.evo)}${cos.skin ? ';filter:' + cos.skin : ''}"></span>` : HEROES[p.hero].name[0]}<span class="pv">${pv}</span></div>`;
  }
  const e = room.enemies.find((x) => { const q = enemyPos(x); return q[0] === c[0] && q[1] === c[1] && !enemyHidden(x); });
  if (e) {
    const name = e.boss ? BOSSES[e.bossId].name : ENEMIES[e.type].name;
    const art = enemyArt(e);
    if (art || PX.foeImg(e)) return `<div class="fig enemy art ${e.boss ? 'boss' : ''} ${flash['e' + e.uid] ? 'atk' : ''}" data-fid="e${e.uid}" data-pv="${e.pv}" style="--ec:${ENEMY_COLOR[e.color]};--o:${(e.uid % 7) * -0.37}s" title="${esc(name)}">${foeArt(e, 'tok')}${e.key ? `<span class="g-key">${UI.key}</span>` : ''}<span class="pv">${e.pv}</span></div>`;
    return `<div class="fig enemy ${e.boss ? 'boss' : ''} ${flash['e' + e.uid] ? 'atk' : ''}" data-fid="e${e.uid}" data-pv="${e.pv}" style="background:${ENEMY_COLOR[e.color]}"><span class="lbl">${esc(name.split(' ')[0].slice(0, 5))}</span><span class="pv">${e.pv}</span></div>`;
  }
  const d = room.drones.find((x) => x.pos[0] === c[0] && x.pos[1] === c[1]);
  if (d) return `<div class="fig drone art" data-fid="d${d.uid}" data-pv="${d.hp}">${droneArt('tok')}<span class="pv">${d.hp}</span></div>`;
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
  if (st.arena && mode === 'ab-hero') {
    for (const pid of E.rivalTargets(st, me)) hl[E.K(room.heroPos[pid])] = 'hlr';
    return hl;
  }
  if (mode === 'move') {
    const r = E.reachable(st, me, room, combat ? t.vel : null);
    for (const k of Object.keys(r)) hl[k] = 'hl';
    if (st.arena) for (const pid of E.rivalTargets(st, me)) { const q = st.players.find((x) => x.id === pid); if (t.att >= E.heroAttackCost(st, me, q)) hl[E.K(room.heroPos[pid])] = 'hlr'; }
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
  }
  return hl;
}
const occupied = (room, c) => Object.values(room.heroPos).some((p) => p[0] === c[0] && p[1] === c[1]) || room.enemies.some((e) => e.pos[0] === c[0] && e.pos[1] === c[1]) || room.drones.some((d) => d.pos[0] === c[0] && d.pos[1] === c[1]);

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
  const pvAdj = {};
  for (const ev of evs) if (ev.t === 'dmg') pvAdj[ev.pid] = (pvAdj[ev.pid] || 0) + ev.n;
  S.anim = { pos, hidden, flash: {}, text: 'Turno dei nemici…', queue: [...evs], pvAdj };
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
  else if (ev.t === 'dmg') { a.flash['h' + ev.pid] = 1; a.pvAdj[ev.pid] = Math.max(0, (a.pvAdj[ev.pid] || 0) - ev.n); a.text = `${pname(ev.pid)}: Attacco ${ev.sum} ÷ Difesa ${ev.dif} = ${ev.n} ${ev.n === 1 ? 'danno' : 'danni'}.`; wait = 1300; }
  render();
  if (ev.t === 'atk' && ev.to) lunge('e' + ev.uid, 'h' + ev.to);
  setTimeout(stepAnim, wait);
}

// ---------- finestre ----------
function viewModal(me) {
  const m = S.ui.modal;
  if (m === 'bossintro') return viewBossIntro();
  if (me.pending) {
    if (me.pending.type === 'reward') {
      const f = E.heroForm(me);
      const allMax = ['vel', 'att', 'dif', 'gitt'].every((k) => f[k] + me.up[k] >= E.statCap(me, k));
      const opts = ['vel', 'att', 'dif', 'gitt'].map((k) => { const v = f[k] + me.up[k]; const max = v >= E.statCap(me, k); return `<button class="btn" data-act="reward" data-k="${k}" ${max ? 'disabled' : ''}>${STAT_LABEL[k]} ${v} → ${max ? 'max 5' : v + 1}</button>`; }).join('') + (me.evo ? '' : '<div class="sub center" style="grid-column:1/-1">Prima dell\'evoluzione ogni statistica arriva al massimo a 5. Dopo l\'evoluzione non ci sono più limiti.</div>');
      return modal(`<div class="kicker">Stanza conquistata!</div><p>Scegli una ricompensa: potenzia un'abilità <b>oppure</b> curati completamente.</p><div class="rewards">${opts}</div>${allMax && !me.evo ? `<button class="btn primary" data-act="reward-spark" style="width:100%;margin-top:10px">Statistiche al massimo: prendi 1 Scintilla ✦ (${me.scint} → ${Math.min(4, me.scint + 1)})</button>` : ''}<button class="btn ${allMax && !me.evo ? '' : 'primary'}" data-act="reward-heal" style="width:100%;margin-top:10px" ${me.pv >= E.pvMax(me) && !allMax ? 'disabled' : ''}>${me.pv >= E.pvMax(me) ? (allMax ? 'Continua (PV già al massimo)' : 'PV già al massimo') : `Cura completa (♥ ${me.pv} → ${E.pvMax(me)})`}</button>`, false);
    }
    if (me.pending.type === 'altare') return modal(`<div class="kicker">Altare dei Precursori</div><p>Vuoi offrire 2 PV per ottenere una Scintilla?</p><div class="row"><button class="btn primary" data-act="ans-yes" style="flex:1">Offri 2 PV</button><button class="btn" data-act="ans-no" style="flex:1">No</button></div>`, false);
    if (me.pending.type === 'shopItem') {
      return modal(`<div class="kicker">Il Pangolino ti mostra</div><p class="muted">Hai ${me.px} PX. Finché resti in questa stanza la merce non cambia.</p>${me.pending.options.map((id, i) => { const it = ITEMS[id]; const cost = Math.max(1, it.value - (me.hero === 'brann' ? 1 : 0)); return `<div class="item"><i class="bag-ic ${PX.itemImg(id) ? 'has-pic' : ''}">${PX.itemImg(id) || UI[TYPE_ICON[it.type]] || ''}</i><div style="flex:1;min-width:0"><div class="iname">${it.name} ${typeTag(it.type)}</div><div class="itext">${it.text}</div></div><button class="btn small primary" data-act="buy-item" data-i="${i}" ${me.px >= cost ? '' : 'disabled'}>${cost} PX</button></div>`; }).join('')}<button class="btn" data-act="buy-none" style="width:100%;margin-top:12px">Chiudi</button>`, false);
    }
    if (me.pending.type === 'drop') {
      const list = me.items.map((it, i) => [it, i]).filter(([it]) => ITEMS[it.id].type !== 'chiave');
      return modal(`<div class="kicker">Zaino pieno</div><p>Nello zaino hai più di ${E.BAG_SLOTS} Reperti. Fai posto: usa un consumabile, fondi due doppioni, equipaggia un oggetto oppure lasciane uno.</p>${list.map(([it, i]) => { const d = ITEMS[it.id];
        let bt = '';
        if (d.type === 'consumabile' && it.id !== 'granata') bt += `<button class="btn small primary" data-act="use" data-i="${i}">Usa</button>`;
        if (['arma', 'corazza', 'artefatto'].includes(d.type) && !it.eq) bt += `<button class="btn small" data-act="equip" data-i="${i}">Equipaggia</button>`;
        if (E.mergeTwin(me, i) > i) bt += `<button class="btn small fuse" data-act="merge" data-i="${i}">Fondi</button>`;
        bt += `<button class="btn small warn" data-act="drop-item" data-i="${i}">Lascia</button>`;
        return `<div class="item"><i class="bag-ic ${PX.itemImg(it.id) ? 'has-pic' : ''}">${PX.itemImg(it.id) || UI[TYPE_ICON[d.type]] || ''}</i><div style="flex:1;min-width:0"><div class="iname">${E.itemName(it.id, E.lvOf(it))} ${typeTag(d.type)}${lvTag(it)}${it.eq ? ' <small>(equipaggiato)</small>' : ''}</div><div class="itext">${E.itemText(it.id, E.lvOf(it))}</div></div><div class="drop-btns">${bt}</div></div>`; }).join('')}`, false);
    }
  }
  if (!m) return '';
  if (m === 'bag') return modal(viewBag(me));
  if (m === 'sheet') return modal(viewSheet(me));
  if (m === 'shop') return modal(`<div class="kicker">Pangolino mercante</div><p class="muted">Hai ${me.px} PX.</p>
    <div class="item"><div><div class="iname">Riposo rapido</div><div class="itext">Recuperi 2 PV</div></div><button class="btn small primary" data-act="buy" data-w="heal" ${me.px >= 1 ? '' : 'disabled'}>1 PX</button></div>
    <div class="item"><div><div class="iname">Ossigeno</div><div class="itext">Ossigeno +2</div></div><button class="btn small primary" data-act="buy" data-w="oss" ${me.px >= 1 ? '' : 'disabled'}>1 PX</button></div>
    <div class="item"><div><div class="iname">Reperti</div><div class="itext">Il Mercante ha 5 Reperti in vendita, sempre gli stessi finché resti nella stanza</div></div><button class="btn small primary" data-act="buy" data-w="item">Guarda</button></div>
    <p class="sub">Per vendere un Reperto (1 PX) aprilo dallo Zaino.</p><button class="btn" data-act="close" style="width:100%">Chiudi</button>`);
  if (m === 'heal-target') return modal(`<div class="kicker">Chi vuoi curare?</div>${S.state.players.filter((p) => !p.ko).map((p) => `<div class="item"><div class="iname">${esc(p.name)} · ${E.heroName(p)}</div><button class="btn small primary" data-act="heal-to" data-id="${esc(p.id)}">♥ ${p.pv}</button></div>`).join('')}<button class="btn" data-act="close" style="width:100%;margin-top:12px">Annulla</button>`);
  if (m === 'rules') return modal(viewRules());
  if (m === 'legend') return modal(viewLegend());
  if (m === 'settings') return modal(viewSettings());
  if (m === 'sparks') return modal(viewSparks(me));
  if (m === 'foe') return modal(viewFoe(me));
  if (m === 'evolved') return modal(viewEvolved(me));
  if (m === 'log') return modal(`<div class="kicker">Diario della missione</div><div class="loglist">${S.state.log.slice(-60).reverse().map((l) => `<div class="${l.pid === S.myId ? 'mine' : ''}">${esc(l.t)}</div>`).join('')}</div><button class="btn" data-act="close" style="width:100%;margin-top:12px">Chiudi</button>`);
  if (m === 'menu') return modal(`<div class="kicker">Pausa</div><div class="stack" style="margin-top:10px">
    <button class="btn primary" data-act="close">Riprendi</button>
    <button class="btn" data-act="settings">Audio</button>
    <button class="btn" data-act="rules">Guida rapida</button>
    <button class="btn" data-act="legend">Legenda icone</button>
    <button class="btn" data-act="log">Diario della missione</button>
    ${S.mode === 'host' ? `<div class="sub center">Codice per gli amici: <b class="partycode-sm">${esc(S.code)}</b></div>` : ''}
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
// scena del boss: a tutto schermo, si chiude solo con il pulsante (non con un tocco fuori)
function viewBossIntro() {
  if (S.state.arena) {
    return `<div class="modal-bg bossintro-bg" data-act="noop"><div class="bossintro arena" style="background-image:url(${PX.url('sfondo_partita.jpg')})"><div class="bi-txt"><div class="kicker">Ponte di comando · sfida finale</div><h1>L'Arena</h1><p>Tutti contro tutti, a turno. Tutti ripartono con i PV pieni. Ogni colpo a un rivale costa metà della sua Difesa. Vince l'ultimo in piedi!</p><button class="btn primary bi-go" data-act="boss-go" style="width:100%">Combatti!</button></div></div></div>`;
  }
  const id = S.state.bossId; const b = BOSSES[id];
  return `<div class="modal-bg bossintro-bg" data-act="noop"><div class="bossintro" style="background-image:url(${PX.url(`boss_${id}_scena.jpg`)})"><div class="bi-txt"><div class="kicker">Ponte di comando · sfida finale</div><h1>${esc(b.name)}</h1><button class="btn primary bi-go" data-act="boss-go" style="width:100%">Combatti!</button></div></div></div>`;
}
function viewBag(me, inline) {
  const st = S.state; const room = E.roomOf(st, me);
  const onShop = room && room.objects[E.K(room.heroPos[me.id] || [9, 9])] === 'M' && !room.inCombat && st.phase !== 'boss';
  const canGive = st.players.length > 1 && (me.hero === 'brann' || me.stage === 'wait');
  const allies = st.players.filter((p) => p.id !== me.id && (me.hero === 'brann' || p.stage === 'wait'));
  const card = (it, i) => {
    const d = ITEMS[it.id]; const equip = ['arma', 'corazza', 'artefatto'].includes(d.type); const key = d.type === 'chiave';
    let b = '';
    if (d.type === 'consumabile' && (me.stage === 'room' || me.stage === 'boss' || ['stim', 'nano', 'bombola'].includes(it.id))) b += `<button class="btn small primary" data-act="use" data-i="${i}">Usa</button>`;
    if (equip && !it.eq) b += `<button class="btn small" data-act="equip" data-i="${i}">Equipaggia</button>`;
    if (E.mergeTwin(me, i) > i) b += `<button class="btn small fuse" data-act="merge" data-i="${i}">Fondi i doppioni</button>`;
    if (onShop && !key) b += `<button class="btn small warn" data-act="sell" data-i="${i}">Vendi 1 PX</button>`;
    if (canGive && !key) b += allies.map((a) => `<button class="btn small" data-act="give" data-i="${i}" data-to="${esc(a.id)}">Dai a ${esc(a.name)}</button>`).join('');
    if (!key) b += `<button class="btn small" data-act="discard" data-i="${i}" aria-label="Scarta">Scarta</button>`;
    return `<div class="bag-item ${it.eq ? 'eq' : ''}"><i class="bag-ic ${PX.itemImg(it.id) ? 'has-pic' : ''}">${PX.itemImg(it.id) || UI[TYPE_ICON[d.type]] || ''}</i><div class="bag-body"><b>${E.itemName(it.id, E.lvOf(it))} ${typeTag(d.type)}${lvTag(it)}</b><small>${E.itemText(it.id, E.lvOf(it))}</small>${b ? `<div class="bag-btns">${b}</div>` : ''}</div></div>`;
  };
  const slot = (ty, label) => {
    const i = me.items.findIndex((x) => x.eq && ITEMS[x.id].type === ty);
    return i >= 0 ? `<div class="bag-slot"><span class="bag-lbl">${label}</span>${card(me.items[i], i)}</div>` : `<div class="bag-slot empty"><span class="bag-lbl">${label}</span><div class="bag-item"><i class="bag-ic">${UI[TYPE_ICON[ty]]}</i><div class="bag-body"><small>Vuoto</small></div></div></div>`;
  };
  const loose = me.items.map((it, i) => [it, i]).filter(([it]) => !it.eq && ITEMS[it.id].type !== 'chiave');
  const keys = me.items.map((it, i) => [it, i]).filter(([it]) => it.id === 'chiave');
  return `${inline ? '' : `<div class="kicker">Zaino di ${esc(E.heroName(me))}</div>`}
    <div class="bag-sec">Equipaggiati</div>${slot('arma', 'Arma')}${slot('corazza', 'Corazza')}${slot('artefatto', 'Artefatto')}
    <div class="bag-sec">Nello zaino <small>${loose.length}/${E.BAG_SLOTS} posti · nulla si equipaggia da solo</small></div>
    ${loose.length ? loose.map(([it, i]) => card(it, i)).join('') : '<p class="sub">Nessun oggetto: raccogli scrigni e Reperti nelle stanze.</p>'}
    ${keys.length ? `<div class="bag-sec">Chiavi <small>non occupano posto</small></div>${card(keys[0][0], keys[0][1]).replace('</b>', ` ×${keys.length}</b>`)}` : ''}
    <p class="sub">Hai due armi o due corazze uguali? Premi «Fondi i doppioni»: diventano una sola, di livello II, più forte (per esempio Lama al plasma II: Attacco +2).</p>
    <p class="sub">Equipaggia tu armi, corazze e artefatti: senza equipaggiarli non hanno effetto. Usare ed equipaggiare non costa punti. Solo i consumabili usati spariscono.</p>
    ${inline ? '' : '<button class="btn" data-act="close" style="width:100%;margin-top:8px">Chiudi</button>'}`;
}
function viewSparks(me) {
  const h = HEROES[me.hero]; const ev = h.evo; const ready = !me.evo && me.scint >= 4;
  const big = [0, 1, 2, 3].map((i) => `<span class="pip big ${i < me.scint || me.evo ? 'on' : ''}"></span>`).join('');
  const row = (icon, title, text) => `<div class="sp-row"><i class="sp-ic">${icon}</i><div><b>${title}</b><small>${text}</small></div></div>`;
  return `<div class="kicker">Scintille</div>
    <div class="sp-meter">${big}<b>${me.evo ? 'Evoluto!' : me.scint + ' / 4'}</b></div>
    <p>Le Scintille sono l'energia dei Precursori. Con <b>4 Scintille</b> ${h.name} si <b>evolve</b> in <b>${esc(ev.name)}</b>: PV pieni, statistiche migliori e la nuova abilità <b>${esc(ev.ability.name)}</b>.</p>
    <div class="bag-sec">Come ottenerle</div>
    ${row(UI.spark, `Impresa di ${h.name} <em>il modo principale</em>`, `Ogni eroe ha un'azione speciale tutta sua. Quella di ${h.name} è: <b>${esc(h.base.spark)}</b> Ogni volta che ci riesci guadagni 1 Scintilla, al massimo 1 per stanza.`)}
    ${row(OBJ_ART.A ? artSvg(OBJ_ART.A) : '', 'Altare dei Precursori', 'Entraci sopra e offri 2 PV in cambio di 1 Scintilla.')}
    ${row(OBJ_ART.L ? artSvg(OBJ_ART.L) : UI.spark, 'Scrigno sigillato <em>rarissimo</em>', 'Quando lo apri con la Chiave, molto di rado dentro c\'è anche una Scintilla.')}
    <p class="sub">L'Ascensore non dà Scintille.</p>
    <div class="bag-sec">Attenzione</div>
    <p class="sub">Se inizi il turno su una casella contaminata, o se un nemico Vetrificato ti ferisce, perdi 1 Scintilla (mai sotto 1).</p>
    ${ready ? '<button class="btn primary evo-btn" data-act="evolve">Evolvi ora</button>' : ''}
    <button class="btn" data-act="close" style="width:100%;margin-top:8px">Chiudi</button>`;
}
function viewFoe(me) {
  const st = S.state; const room = st.bossRoom || E.roomOf(st, me);
  const e = room && room.enemies.find((x) => x.uid === S.ui.foe);
  if (!e) return '<p>Il nemico non c\'è più.</p><button class="btn" data-act="close" style="width:100%">Chiudi</button>';
  const es = E.enemyStats(st, room, e); const d = e.boss ? BOSSES[e.bossId] : ENEMIES[e.type];
  const cost = E.attackCost(st, me, room, e);
  const inRange = E.attackTargets(st, me).includes(e.uid);
  const extra = e.boss ? `<b>Fase ${room.phase2 ? '2' : '1'}:</b> ${esc(room.phase2 ? d.f2 : d.f1)}` : esc(d.text);
  const stat = (k, v, label, note) => `<div class="foe-st">${ic(k)}<b>${v}</b><span>${label}</span><small>${note}</small></div>`;
  return `<div class="foe-head" style="--ec:${ENEMY_COLOR[e.color]}"><span class="foe-art">${foeArt(e)}</span>
      <div><div class="kicker">${e.boss ? 'Boss' : d.fam + (d.tier === 'elite' ? ' · élite' : '')}</div><h2>${esc(d.name)}</h2><div class="g-foe-hp big">${hpBar(e.pv, e.pvMax)} PV</div></div></div>
    <div class="foe-grid">${stat('vel', es.vel, 'Velocità', 'quanto si muove')}${stat('att', es.att, 'Attacco', 'si somma agli altri, ÷ tua Difesa')}${stat('dif', es.dif, 'Difesa', `${cost} Attacco = 1 danno`)}${stat('gitt', es.gitt, 'Gittata', 'distanza di tiro')}</div>
    <div class="foe-ab">${extra}</div>
    ${e.key ? `<div class="foe-key">${ic('key')}<span>Porta la <b>Chiave dello scrigno</b>: sconfiggilo per prenderla.</span></div>` : ''}
    <p class="sub center">${inRange ? `È a tiro: ogni ${cost} punti Attacco = 1 danno.` : 'Ora non è a tiro: avvicinati o trova una linea libera.'}</p>
    <button class="btn" data-act="close" style="width:100%">Chiudi</button>`;
}
function viewEvolved(me) {
  const f = E.heroForm(me); const h = HEROES[me.hero];
  return `<div class="evo-show">${hasArt(me.hero) ? `<div class="portrait big evo-glow" style="${portraitStyle(me.hero, true)};--hc:${h.color};${skinCss(me.hero)}"></div>` : ''}
    <div class="kicker">Evoluzione!</div><h2>${esc(E.heroName(me))}</h2>
    <p>PV pieni (${me.pv}). Nuova abilità: <b>${esc(f.ability.name)}</b>. ${esc(f.ability.text)}</p>
    <p class="sub">${esc(f.talent.name)}: ${esc(f.talent.text)}</p>
    <button class="btn primary" data-act="close" style="width:100%">Fantastico!</button></div>`;
}
function viewSheet(me) {
  const h = HEROES[me.hero]; const f = E.heroForm(me);
  const ups = Object.entries(me.up).filter(([, v]) => v).map(([k, v]) => `${STAT_LABEL[k]} +${v}`).join(', ');
  return `${hasArt(me.hero) ? `<div class="portrait big" style="${portraitStyle(me.hero, me.evo)};--hc:${h.color};${skinCss(me.hero)}"></div>` : ''}<div class="kicker">${me.evo ? 'Forma evoluta' : 'Forma base'}</div><h2 style="margin:4px 0 8px">${E.heroName(me)}</h2>
    ${statRow(f, me.up)}
    ${ups ? `<p class="sub">Potenziamenti: ${ups}.</p>` : ''}
    <p><b style="color:var(--cyan)">${f.ability.name}</b> (una volta per turno, 1 Ossigeno): ${f.ability.text}</p>
    <p><b>${f.talent.name}</b>: ${f.talent.text}</p>
    ${me.evo ? '' : `<p class="muted"><b>Impresa</b>, la tua azione speciale per guadagnare 1 Scintilla (${me.scint}/4): ${h.base.spark}</p>`}
    <button class="btn" data-act="close" style="width:100%">Chiudi</button>`;
}
// ---------- legenda e guida ----------
const MINI = {
  hero: () => '<div class="fig hero me" style="background:#4FD1C5">U<span class="pv">6</span></div>',
  enemy: () => `<div class="fig enemy art" style="--ec:#E5484D">${foeArt({ type: 'segugio' }, 'tok')}<span class="pv">1</span></div>`,
  boss: () => `<div class="fig enemy art boss" style="--ec:#C4501F">${foeArt({ boss: true, bossId: 'vharok' }, 'tok')}</div>`,
  drone: () => `<div class="fig drone art">${droneArt('tok')}<span class="pv">1</span></div>`,
};
const LEGEND = [
  { g: 'Oggetti: entraci sopra', items: [
    { k: 'C', name: 'Scrigno', how: 'Entraci sopra: peschi 1 Reperto (arma, corazza o consumabile).' },
    { k: 'H', name: 'Kit medico', how: 'Entraci sopra: +2 PV e ripari l\'arma guasta.' },
    { k: 'O', name: 'Bombola', how: 'Entraci sopra: +2 Ossigeno.' },
    { k: 'E', name: 'Gemma', how: 'Entraci sopra: +1 PX, la moneta del Mercante.' },
    { k: 'P', name: 'Prigioniero', how: 'Entraci sopra: tiri un dado. 3–6 è un sopravvissuto (+1 PX e 1 Reperto); 1–2 è un nemico travestito.' },
    { k: 'A', name: 'Altare', how: 'Entraci sopra: se vuoi dai 2 PV e ottieni 1 Scintilla.' },
    { k: 'M', name: 'Mercante', how: 'Entraci sopra (senza nemici) e tocca «Mercante»: cure, Ossigeno e Reperti in cambio di PX.' },
    { k: 'Z', name: 'Trappola', how: 'Meglio evitarla: se ci entri, con 1–2 sul dado perdi 1 PV.' },
  ] },
  { g: 'Scrigno sigillato e Chiave', items: [
    { k: 'L', name: 'Scrigno sigillato', how: 'Si apre solo con la Chiave: entraci sopra e ottieni 2 Reperti, e molto di rado una Scintilla. Gekk lo apre anche senza.' },
    { k: 'K', name: 'Chiave', how: 'La porta un nemico della stanza (ha la chiave d\'oro sul gettone): sconfiggilo e finisce nel tuo zaino.' },
  ] },
  { g: 'Caselle', items: [
    { k: 'X', name: 'Ostacolo', how: 'Non si attraversa (solo chi vola o salta) e blocca la vista.' },
    { k: 'tW', name: 'Muro', how: 'Come l\'ostacolo: non si passa e non si vede attraverso.' },
    { k: 'tD', name: 'Terreno difficile', how: 'Entrarci costa 2 Velocità in più (non per chi vola).' },
    { k: 'tV', name: 'Casella contaminata', how: 'Se inizi il turno qui subisci il Contagio: perdi 1 Ossigeno (senza Ossigeno, 1 danno).' },
    { k: 'tentry', name: 'Ingresso', how: 'La fila in basso: entri nella stanza da qui.' },
  ] },
  { g: 'Figure', items: [
    { k: 'mhero', name: 'Il tuo eroe', how: 'Il cerchio con il bordo azzurro. Il numero in basso sono i tuoi PV.' },
    { k: 'menemy', name: 'Nemico', how: 'Il numero sono i suoi PV. Tocca il nemico (o la sua scheda sotto la griglia) per vedere statistiche e abilità.' },
    { k: 'mboss', name: 'Boss', how: 'Il cerchio grande con il bordo arancione, solo nel Ponte di comando.' },
    { k: 'mdrone', name: 'Drone di Gekk', how: 'Blocca i nemici e li colpisce quando Gekk usa l\'abilità.' },
  ] },
  { g: 'Caselle evidenziate', items: [
    { k: 'hhl', name: 'Azzurro', how: 'Puoi muoverti qui: tocca la casella.' },
    { k: 'hhlr', name: 'Rosso', how: 'Puoi colpire questo nemico: ogni tocco = 1 danno.' },
    { k: 'hhla', name: 'Arancione', how: 'Bersaglio dell\'abilità.' },
  ] },
];
function legendIcon(k) {
  if (k === 'mhero' && hasArt('ursa')) return `<div class="lg-cell"><div class="fig hero face me" style="${faceStyle('ursa')};--hc:#4FD1C5"><span class="pv">6</span></div></div>`;
  if (k === 'K') return `<div class="lg-cell">${PX.objImg('K', 'obj') || `<i class="gi cellkey">${UI.key}</i>`}</div>`;
  if (k[0] === 'm') return `<div class="lg-cell">${MINI[k.slice(1)]()}</div>`;
  if (k[0] === 't') return `<div class="lg-cell cell ${k === 'tentry' ? 'entry' : k.slice(1)}" style="${k === 'tentry' ? cellTile('', 0, 0, { entry: true }) : cellTile(k.slice(1), 0, 0)}"></div>`;
  if (k === 'X' && (S.art || PX.has('casella_ostacolo.jpg'))) return `<div class="lg-cell cell" style="${cellTile('X', 0, 0)}"></div>`;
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
    <p><b>Scintille ✦:</b> le ottieni soprattutto con l'<b>Impresa</b> del tuo eroe, cioè la sua azione speciale (per Kiro: sconfiggere un nemico da lontano), al massimo 1 per stanza. Poi all'<b>Altare</b> (2 PV per 1 Scintilla) e, molto di rado, negli <b>scrigni sigillati</b>. Con 4 si illumina il pulsante <b>EVOLVI ORA</b>: toccalo e il tuo eroe si trasforma, più forte e con PV pieni.</p>
    <p><b>Scrigno sigillato:</b> la Chiave la porta un nemico della stanza (chiave d'oro sul gettone). Sconfiggilo, poi entra nello scrigno.</p>
    <p class="ex"><b>Esempio:</b> Kiro usa «Mira»: 1 danno gratis a un nemico lontano, poi spende l'Attacco su un altro.</p>` },
  { t: 'Dopo lo scontro', b: `<p>Stanza ripulita: scegli <b>+1 a un'abilità</b> (per sempre) <b>oppure</b> la <b>cura completa</b>. A volte trovi anche un Reperto.</p>
    <p class="ex"><b>Esempio:</b> hai 6 PV su 6? Prendi +1 Attacco. Ne hai 2? Meglio curarti.</p>
    <p>All'Ascensore, a fine Ponte, l'Ossigeno torna pieno. I PV <b>no</b>: per curarti usa Kit medici, Stim, il Mercante, oppure scegli la cura completa come ricompensa a fine stanza al posto del potenziamento.</p>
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
  else if (r.cat === 'frame') inner = `<span class="rf ${r.anim ? 'fa-' + r.anim : ''}" style="--fc:${r.color || '#E6EDF5'};--fc2:${r.color2 || r.color || '#E6EDF5'}"></span>`;
  else if (r.cat === 'board') inner = `<span class="rb" style="background:${r.color || '#57D5E6'}"><i></i><i></i><i></i><i></i></span>`;
  else if (r.cat === 'music') inner = NOTE;
  else if (r.cat === 'skin') inner = hasArt(r.hero) ? `<span class="rs" style="${faceStyle(r.hero)};filter:${r.filter}"></span>` : `<span class="rs" style="background:${HEROES[r.hero].color};filter:${r.filter}"></span>`;
  else if (r.cat === 'legend') inner = STAR;
  else inner = `<span class="rt" style="${r.hero ? 'color:' + HEROES[r.hero].color : ''}">Aa</span>`;
  return `<div class="ricon">${inner}</div>`;
}
const STORE_IC = '<svg class="storeic" viewBox="0 0 24 24"><path d="M3 9l9-5 9 5v11H3z" fill="#2A3A5A" stroke="#7FF0E4" stroke-width="1.8" stroke-linejoin="round"/><rect x="7" y="12" width="10" height="8" fill="#0B0F1A" stroke="#7FF0E4" stroke-width="1.6"/><path d="M7 15h10M7 18h10" stroke="#7FF0E4" stroke-width="1.2"/></svg>';
function heroFace(h, cls = '') {
  return hasArt(h) ? `<span class="hface ${cls}" style="${faceStyle(h)};--hc:${HEROES[h].color};${skinCss(h)}"></span>` : `<span class="hface ${cls}" style="background:${HEROES[h].color};--hc:${HEROES[h].color}">${HEROES[h].name[0]}</span>`;
}
function heroTabs(act, cur) {
  return `<div class="herotabs">${P.HERO_IDS.map((h) => `<button class="htab ${h === cur ? 'on' : ''}" data-act="${act}" data-id="${h}" style="--hc:${HEROES[h].color}">${heroFace(h)}<small>${P.heroLevel(h)}</small></button>`).join('')}</div>`;
}
function viewPass() {
  const hero = S.passHero; const H = HEROES[hero]; const lv = P.heroLevel(hero); const tab = S.ui.passTab || 'track';
  const head = `<div class="row" style="justify-content:space-between"><button class="btn small" data-act="pass-back">‹ Indietro</button><div class="kicker">Pass Zoonauta</div><button class="btn small" data-act="store">Magazzino</button></div>
    ${heroTabs('pass-hero', hero)}
    <div class="card passhead" style="--hc:${H.color}"><div class="row" style="justify-content:space-between;align-items:center;gap:12px">${heroFace(hero, 'big')}<div style="flex:1"><div class="kicker" style="color:${H.color}">Pass di ${H.name}</div><div class="sub">Gioca con ${H.name} per salire: i premi restano tuoi per sempre.</div></div><div class="passlv big">${lv}<span>/100</span></div></div>${xpBar(hero)}</div>
    <div class="tabs"><button class="btn small ${tab === 'track' ? 'active' : ''}" data-act="pass-tab" data-tab="track">Percorso</button><button class="btn small ${tab === 'how' ? 'active' : ''}" data-act="pass-tab" data-tab="how">Come salire</button></div>`;
  if (tab === 'how') {
    const R = P.XP_RULES;
    const rows = [['Sconfiggi un nemico', R.minor + ' PE'], ['Sconfiggi un nemico d\'élite', R.elite + ' PE'], ['Ripulisci una stanza', R.room + ' PE'], ['Sali di Ponte', R.ponte + ' PE'], ['Ottieni una Scintilla', R.spark + ' PE'], ['Evolvi il tuo eroe', R.evolve + ' PE'], ['Sconfiggi il Boss e vinci', (R.win + R.boss) + ' PE'], ['Partita persa (consolazione)', R.lose + ' PE']];
    return `<div class="stack">${head}<div class="card">${rows.map(([a, b]) => `<div class="pitem"><span>${a}</span><b>${b}</b></div>`).join('')}
      <p class="sub" style="margin-top:10px">Ogni eroe ha il suo pass: i PE vanno all'eroe con cui giochi. Una prima partita vale circa un livello; poi ogni livello costa di più: dal livello 1 al 2 servono ${P.needFor(1)} PE, dal 99 al 100 ne servono ${P.needFor(99).toLocaleString('it-IT')}. Per arrivare al 100 servono ${P.XP_TOTAL_MAX.toLocaleString('it-IT')} PE, cioè circa 150 partite con lo stesso eroe.</p>
      <p class="sub">Titoli, dadi, cornici, tabelloni e brani sbloccati con un eroe li puoi usare con tutti. Le varianti di colore valgono solo per il loro eroe. Tutto si gestisce dal Magazzino.</p></div></div>`;
  }
  const rows = [];
  for (let L = 2; L <= P.MAX_LEVEL; L++) {
    const r = P.REWARDS[hero][L]; const got = L <= lv;
    rows.push(`<div class="prow ${got ? 'got' : 'locked'} ${L === lv + 1 ? 'next' : ''} ${r.cat === 'legend' || L % 10 === 0 ? 'big' : ''}" id="pl${L}"><div class="plv">${L}</div>${rewardIcon(r)}<div style="flex:1"><b>${esc(r.name)}</b><div class="sub">${P.CAT_LABEL[r.cat]}${r.cat === 'legend' ? ': titolo, dadi, cornice e variante d\'oro' : ''}${got ? ' · sbloccato' : ''}</div></div>${r.cat === 'music' ? `<button class="btn small" data-act="preview" data-id="${r.id}">${S.ui.preview === r.id ? '■' : '▶'}</button>` : ''}${got ? '' : `<span class="lock">${LOCK}</span>`}</div>`);
  }
  return `<div class="stack">${head}<div class="ptrack">${rows.join('')}</div></div>`;
}
const LOCK = '<svg viewBox="0 0 24 24" width="16" height="16"><rect x="5" y="10" width="14" height="10" rx="2" fill="#7C8AA5"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#7C8AA5" stroke-width="2.4"/></svg>';

// ---------- magazzino: tutti i premi e i Reperti, sbloccati e bloccati ----------
const STORE_TABS = [['title', 'Titoli'], ['dice', 'Dadi'], ['frame', 'Cornici'], ['board', 'Tabelloni'], ['music', 'Musica'], ['skin', 'Varianti'], ['items', 'Reperti']];
function viewStore() {
  const tab = S.ui.storeTab || 'title';
  const all = P.allRewards();
  const countCat = (c) => { const l = all.filter((r) => r.cat === c); return `${l.filter(P.isUnlocked).length + (c === 'skin' ? 0 : 1)}/${l.length + (c === 'skin' ? 0 : 1)}`; };
  const tabs = `<div class="stabs">${STORE_TABS.map(([k, l]) => `<button class="stab ${tab === k ? 'on' : ''}" data-act="store-tab" data-tab="${k}">${l}<small>${k === 'items' ? `${Object.keys(ITEMS).filter(P.isFound).length}/${Object.keys(ITEMS).length}` : countCat(k)}</small></button>`).join('')}</div>`;
  let body = '';
  if (tab === 'items') {
    body = `<p class="sub">Ogni Reperto che trovi in partita resta registrato qui. Quelli con il lucchetto non li hai ancora trovati.</p><div class="itemgrid">${Object.entries(ITEMS).map(([id, d]) => {
      const f = P.isFound(id);
      return `<div class="sitem ${f ? '' : 'locked'}"><i class="bag-ic ${f && PX.itemImg(id) ? 'has-pic' : ''}">${f ? PX.itemImg(id) || UI[TYPE_ICON[d.type]] || '' : LOCK}</i><div><b>${f ? esc(d.name) : '???'} ${typeTag(d.type)}</b><small>${f ? esc(d.text) : 'Trovalo negli scrigni, dal Mercante o nelle stanze'}</small></div></div>`;
    }).join('')}</div>`;
  } else {
    const cell = (r) => {
      const got = P.isUnlocked(r);
      const on = got && (r.cat === 'skin' ? (P.skinFor(r.hero) || {}).id === r.id : P.equipped(r.cat).id === r.id);
      const act = got ? `data-act="equip-cos" data-cat="${r.cat}" data-id="${r.id}" ${r.hero ? `data-hero="${r.hero}"` : ''}` : `data-act="locked" data-lv="${r.level}" data-hero="${r.hero}"`;
      return `<div class="coll ${on ? 'on' : ''} ${got ? '' : 'locked'}" ${act}>${rewardIcon(r)}<span>${esc(r.name.replace(/^(Dadi|Cornice|Tabellone|Brano:) /, ''))}</span>${got ? (on ? '<em>in uso</em>' : '') : `<em>${LOCK} Lv ${r.level}</em>`}</div>`;
    };
    if (tab !== 'skin') {
      const d = P.DEFAULTS[tab]; const on = P.equipped(tab).id === d.id;
      body += `<div class="lg-group">Di serie</div><div class="collgrid"><div class="coll ${on ? 'on' : ''}" data-act="equip-cos" data-cat="${tab}" data-id="${d.id}">${rewardIcon(d)}<span>${esc(d.name.replace(/^(Dadi|Cornice|Tabellone|Brano:) /, ''))}</span>${on ? '<em>in uso</em>' : ''}</div></div>`;
    } else body += '<p class="sub">Le varianti cambiano i colori dell\'eroe. Tocca di nuovo una variante in uso per toglierla.</p>';
    for (const h of P.HERO_IDS) {
      const list = all.filter((r) => r.cat === tab && r.hero === h);
      if (!list.length) continue;
      body += `<div class="lg-group shead" style="--hc:${HEROES[h].color}">${heroFace(h, 'sm')}Pass di ${HEROES[h].name}<small>${list.filter(P.isUnlocked).length}/${list.length}</small></div><div class="collgrid">${list.map(cell).join('')}</div>`;
    }
  }
  return `<div class="stack">
    <div class="row" style="justify-content:space-between"><button class="btn small" data-act="store-back">‹ Menu</button><div class="kicker">Magazzino</div><button class="btn small" data-act="pass">Pass</button></div>
    ${tabs}<div class="card">${body}</div></div>`;
}
const TYPE_NAME = { arma: 'Arma', corazza: 'Corazza', artefatto: 'Artefatto', consumabile: 'Consumabile', chiave: 'Chiave' };
const typeTag = (t) => `<span class="itag ty-${t}">${TYPE_NAME[t] || 'Reperto'}</span>`;
const lvTag = (it) => (E.lvOf(it) > 1 ? `<span class="itag lv">Livello ${E.lvOf(it)}</span>` : '');

// ---------- animazioni ----------
const reduceMotion = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
// PV mostrati: durante il turno nemico i danni scendono uno alla volta, insieme all'animazione
function shownPv(p) {
  const adj = S.anim && S.anim.pvAdj ? S.anim.pvAdj[p.id] || 0 : 0;
  return Math.min(E.pvMax(p), p.pv + adj);
}
function roomKeyNow() {
  const st = S.state; const me = myPlayer(); if (S.screen !== 'game' || !st || !me) return '';
  if (st.bossRoom) return 'boss';
  return me.stage === 'room' && me.room ? `${st.ponte}-${me.done}-${me.room.mod}` : '';
}
const center = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
// fotografa le figure prima di ridisegnare
function fxCapture() {
  const figs = {};
  app.querySelectorAll('.fig[data-fid]').forEach((el) => {
    const r = el.getBoundingClientRect();
    figs[el.dataset.fid] = { r, pv: Number(el.dataset.pv), color: getComputedStyle(el).getPropertyValue('--ec') || '#FF7A59' };
  });
  const stats = {};
  app.querySelectorAll('.g-stat[data-k]').forEach((el) => { stats[el.dataset.k] = el.querySelector('b') ? el.querySelector('b').textContent : ''; });
  const tick = app.querySelector('.g-ticker');
  return { key: S.fxKey || '', figs, stats, tick: tick ? tick.textContent : null };
}
function floater(r, text, cls) {
  const d = document.createElement('div'); d.className = 'fxnum ' + cls; d.textContent = text;
  const c = center(r); d.style.left = c.x + 'px'; d.style.top = (r.top + 4) + 'px';
  document.body.appendChild(d);
  d.animate([{ transform: 'translate(-50%, 0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%, -14px) scale(1.25)', opacity: 1, offset: 0.2 }, { transform: 'translate(-50%, -40px) scale(1)', opacity: 0 }], { duration: 1000, easing: 'ease-out' }).onfinish = () => d.remove();
}
function burst(r, color, n = 10) {
  const c = center(r);
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div'); d.className = 'fxp'; d.style.left = c.x + 'px'; d.style.top = c.y + 'px'; d.style.background = color;
    document.body.appendChild(d);
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5; const dist = r.width * (0.6 + Math.random() * 0.5);
    d.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist}px)) scale(.2)`, opacity: 0 }], { duration: 520 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => d.remove();
  }
}
function orb(fromR, toSel, color) {
  const to = app.querySelector(toSel); if (!to || !fromR) return;
  const a = center(fromR); const b = center(to.getBoundingClientRect());
  const d = document.createElement('div'); d.className = 'fxorb'; d.style.left = a.x + 'px'; d.style.top = a.y + 'px'; d.style.background = color; d.style.boxShadow = `0 0 14px ${color}`;
  document.body.appendChild(d);
  const mx = (b.x - a.x) / 2, my = Math.min(b.y - a.y, 0) / 2 - 60;
  d.animate([{ transform: 'translate(-50%,-50%) scale(.4)' }, { transform: `translate(calc(-50% + ${mx}px), calc(-50% + ${my}px)) scale(1.3)`, offset: 0.45 }, { transform: `translate(calc(-50% + ${b.x - a.x}px), calc(-50% + ${b.y - a.y}px)) scale(.5)` }], { duration: 650, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => {
    d.remove(); const t = app.querySelector(toSel); if (t) t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
  };
}
// affondo di una figura verso un'altra (attacco)
function lunge(fromFid, toFid) {
  if (reduceMotion) return;
  const a = app.querySelector(`.fig[data-fid="${fromFid}"]`); const b = app.querySelector(`.fig[data-fid="${toFid}"]`); if (!a || !b) return;
  const p = center(a.getBoundingClientRect()), q = center(b.getBoundingClientRect());
  const dx = (q.x - p.x) * 0.35, dy = (q.y - p.y) * 0.35;
  a.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(1.08)`, offset: 0.4 }, { transform: 'none' }], { duration: 340, easing: 'ease-in-out' });
}
function fxPlay(before) {
  const key = roomKeyNow(); S.fxKey = key;
  // nuova schermata o nuova finestra: ingresso morbido
  if (S.screen !== S.fxScreen) { const el = app.firstElementChild; if (el && !reduceMotion) el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
  S.fxScreen = S.screen;
  const mb = app.querySelector('.modal-bg');
  if (mb && S.ui.modal !== S.fxModal) mb.classList.add('m-in');
  S.fxModal = mb ? S.ui.modal : null;
  if (S.screen !== 'game') { S.fxq = []; return; }
  const board = app.querySelector('.board');
  if (board && key && key !== before.key) board.classList.add('enter');
  const same = key && key === before.key && !!board;
  if (same && !reduceMotion) {
    const seen = new Set();
    let hitFid = null;
    app.querySelectorAll('.fig[data-fid]').forEach((el) => {
      const fid = el.dataset.fid; seen.add(fid); const prev = before.figs[fid]; const r = el.getBoundingClientRect();
      if (!prev) { el.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); return; }
      const dx = prev.r.left - r.left, dy = prev.r.top - r.top;
      if (Math.abs(dx) + Math.abs(dy) > 2) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.25,.9,.3,1.15)' });
      const pv = Number(el.dataset.pv); const diff = pv - prev.pv;
      if (diff < 0) {
        floater(r, String(diff), 'neg');
        el.animate([{ filter: 'brightness(3) saturate(0)' }, { filter: 'none' }], { duration: 300 });
        el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 320 });
        if (fid === 'h' + S.myId) { const bb = app.querySelector('.g-boardbox'); if (bb) bb.animate([{ transform: 'none' }, { transform: 'translate(-6px, 2px)' }, { transform: 'translate(5px, -2px)' }, { transform: 'translate(-3px, 1px)' }, { transform: 'none' }], { duration: 300 }); }
        if (fid[0] === 'e' && !S.anim) hitFid = fid;
      } else if (diff > 0) floater(r, '+' + diff, 'pos');
    });
    for (const [fid, prev] of Object.entries(before.figs)) if (!seen.has(fid) && fid[0] !== 'h') { burst(prev.r, (prev.color || '').trim() || '#FF7A59', fid[0] === 'e' ? 14 : 6); if (fid[0] === 'e' && !S.anim) hitFid = hitFid || fid; }
    if (hitFid && before.figs[hitFid] && !S.anim) {
      const me = app.querySelector(`.fig[data-fid="h${CSS.escape(S.myId)}"]`);
      if (me) { const p = center(me.getBoundingClientRect()), q = center(before.figs[hitFid].r); me.animate([{ transform: 'none' }, { transform: `translate(${(q.x - p.x) * 0.3}px, ${(q.y - p.y) * 0.3}px) scale(1.1)`, offset: 0.4 }, { transform: 'none' }], { duration: 300, easing: 'ease-in-out' }); }
    }
  }
  // numeri del pannello in alto che cambiano
  app.querySelectorAll('.g-stat[data-k]').forEach((el) => {
    const v = el.querySelector('b') ? el.querySelector('b').textContent : '';
    if (before.stats[el.dataset.k] != null && before.stats[el.dataset.k] !== v && !reduceMotion) {
      const up = Number(v) > Number(before.stats[el.dataset.k]);
      el.animate([{ transform: 'scale(1)', boxShadow: 'none' }, { transform: 'scale(1.1)', boxShadow: `0 0 0 3px ${up ? '#3FD08A' : '#E5484D'}` }, { transform: 'scale(1)', boxShadow: 'none' }], { duration: 420, easing: 'ease-out' });
    }
  });
  const tick = app.querySelector('.g-ticker');
  if (tick && before.tick != null && tick.textContent !== before.tick && !reduceMotion) tick.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 250, easing: 'ease-out' });
  // effetti in coda (oggetti raccolti, gemme, scintille)
  const meEl = app.querySelector(`.fig[data-fid="h${CSS.escape(S.myId)}"]`);
  const meR = meEl ? meEl.getBoundingClientRect() : (before.figs['h' + S.myId] || {}).r;
  for (const f of S.fxq.splice(0)) {
    if (reduceMotion) continue;
    if (f.t === 'orb') orb(meR, f.to, f.color);
    else if (f.t === 'flash') { const d = document.createElement('div'); d.className = 'fxflash'; d.style.background = `radial-gradient(circle, ${f.color}, transparent 70%)`; document.body.appendChild(d); d.animate([{ opacity: 0 }, { opacity: 0.85 }, { opacity: 0 }], { duration: 900 }).onfinish = () => d.remove(); }
  }
  if (S.roll && !S.roll.started) playRoll();
  if (S.rollPop) S.rollPop = false;
}

// ---------- lancio dei dadi ----------
function startRoll(sig) { if (sig && sig.length === 3) S.roll = { dice: sig.split('').map(Number), started: false }; }
function playRoll() {
  const roll = S.roll; roll.started = true;
  const box = app.querySelector('.g-boardbox'); const r = box ? box.getBoundingClientRect() : { left: 0, top: window.innerHeight * 0.25, width: window.innerWidth, height: window.innerHeight * 0.4 };
  const tray = document.createElement('div'); tray.className = 'dicetray';
  tray.style.left = r.left + 'px'; tray.style.top = r.top + 'px'; tray.style.width = r.width + 'px'; tray.style.height = r.height + 'px';
  tray.innerHTML = `<div class="dt-label">Tiro di Energia</div><div class="dt-row">${roll.dice.map(() => '<span class="dt-die"></span>').join('')}</div>`;
  document.body.appendChild(tray);
  const dice = [...tray.querySelectorAll('.dt-die')];
  const finish = () => { if (S.roll === roll) { S.roll = null; S.rollPop = true; if (S.screen === 'game') render(); } };
  if (reduceMotion) { dice.forEach((d, i) => { d.innerHTML = dieSvg(roll.dice[i]); }); setTimeout(() => { tray.remove(); finish(); }, 500); return; }
  tray.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: 'forwards' });
  const t0 = performance.now(); const DUR = 1500; const GAP = 160;
  dice.forEach((d, i) => {
    d.innerHTML = dieSvg(1 + Math.floor(Math.random() * 6));
    const sx = (i - 1) * -50 + (Math.random() * 70 - 35);
    d.animate([
      { transform: `translate(${sx}px, ${r.height * 0.5}px) rotate(${-720 - i * 90}deg) scale(.5)` },
      { transform: `translate(${sx * 0.4}px, -50px) rotate(${-200 - i * 40}deg) scale(1.2)`, offset: 0.45 },
      { transform: `translate(${sx * 0.1}px, 10px) rotate(-20deg) scale(.95)`, offset: 0.7 },
      { transform: 'translate(0, -8px) rotate(6deg) scale(1.03)', offset: 0.85 },
      { transform: 'none' },
    ], { duration: DUR + i * GAP, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'both' });
  });
  const tick = setInterval(() => {
    const t = performance.now() - t0;
    dice.forEach((d, i) => { if (t < (DUR + i * GAP) * 0.78) d.innerHTML = dieSvg(1 + Math.floor(Math.random() * 6)); else if (!d.dataset.done) { d.dataset.done = 1; d.innerHTML = dieSvg(roll.dice[i]); d.classList.add('done'); sfx('click'); } });
    if (t > DUR + 2 * GAP + 1000) {
      clearInterval(tick);
      tray.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).onfinish = () => tray.remove();
      finish();
    }
  }, 90);
}

// ---------- render ----------
function render() {
  let html = '';
  if (S.screen === 'game') maybeAnimate();
  observe();
  if (S.tut && S.screen === 'game') tutCheck();
  switch (S.screen) {
    case 'home': html = viewHome(); break;
    case 'solo': html = viewSoloPick(); break;
    case 'join': html = viewJoin(); break;
    case 'lobby': html = viewLobby(); break;
    case 'loading': html = '<div class="center muted" style="padding-top:30vh">Connessione in corso…</div>'; break;
    case 'game': html = viewGame(); break;
    case 'pass': html = viewPass(); break;
    case 'store': html = viewStore(); break;
    case 'trophies': html = T.viewTrophies(esc); break;
    default: html = viewHome();
  }
  if (S.screen !== 'game' && S.ui.modal === 'rules') html += modal(viewRules());
  if (S.screen !== 'game' && S.ui.modal === 'legend') html += modal(viewLegend());
  if (S.screen !== 'game' && S.ui.modal === 'settings') html += modal(viewSettings());
  if (S.tut && S.screen === 'game' && S.state) html += TUT.coachHtml(S.tut.i, S.state, myPlayer(), E);
  if (S.ui.modal === 'drop') html += modal(`<div class="kicker">Abbandonare la partita?</div><p>La partita salvata verrà cancellata. L'esperienza del Pass già guadagnata resta tua.</p><div class="row"><button class="btn warn" data-act="drop-yes" style="flex:1">Abbandona</button><button class="btn" data-act="close" style="flex:1">Annulla</button></div>`);
  autosave();
  music(musicFor());
  setBackdrop();
  document.body.classList.toggle('ingame', html.startsWith('<div class="g">'));
  document.body.classList.toggle('onhome', S.screen === 'home');
  document.body.classList.toggle('tutorial', !!S.tut);
  document.body.classList.add('v2home');
  const before = fxCapture();
  app.innerHTML = html;
  fitBoard();
  fxPlay(before);
  if (S.tut && S.screen === 'game') { const st = TUT.STEPS[S.tut.i]; if (st && st.sel) document.querySelectorAll(st.sel).forEach((el) => el.classList.add('tut-hl')); }
  for (const [id, k] of [['vol-music', 'music'], ['vol-sfx', 'sfx']]) {
    const r = document.getElementById(id); if (r) r.addEventListener('input', () => setAudioPrefs({ [k]: Number(r.value) / 100 }));
  }
  if (S.screen === 'pass' && S.ui.passScroll) { S.ui.passScroll = false; const el = document.getElementById('pl' + Math.min(100, P.heroLevel(S.passHero) + 1)); if (el) el.scrollIntoView({ block: 'center' }); }
  const log = document.getElementById('log'); if (log) log.scrollTop = log.scrollHeight;
  const nm = document.getElementById('nm'); if (nm) nm.addEventListener('input', () => { S.name = nm.value; store.set('zoo_name', nm.value); });
  const cd = document.getElementById('code'); if (cd) cd.addEventListener('input', () => { S.code = cd.value.toUpperCase(); });
}

// sfondo illustrato della schermata (cartella art/): cambia con la schermata e con la fase della partita
function backdropFor() {
  if (S.screen === 'pass' || S.screen === 'store') return 'sfondo_pass.jpg';
  if (S.screen !== 'game' || !S.state) return 'sfondo_menu.jpg';
  const st = S.state;
  if (st.phase === 'mission') return 'sfondo_vittoria.jpg';
  if (st.phase === 'won') return st.arena && st.winner !== S.myId ? 'sfondo_sconfitta.jpg' : 'sfondo_vittoria.jpg';
  if (st.phase === 'lost') return 'sfondo_sconfitta.jpg';
  if (st.arena) return 'sfondo_partita.jpg';
  if (st.phase === 'boss' || st.bossRoom) return `boss_${st.bossId}_scena.jpg`;
  const me = myPlayer();
  if (me && (me.stage === 'wait' || me.stage === 'choose' || me.ko)) return 'sfondo_ascensore.jpg';
  return 'sfondo_partita.jpg';
}
function setBackdrop() {
  let el = document.getElementById('bgpic');
  if (!el) { el = document.createElement('div'); el.id = 'bgpic'; document.body.prepend(el); }
  const key = backdropFor(); const src = PX.bgFor(key) || (key !== 'sfondo_partita.jpg' && key.startsWith('boss_') ? PX.bgFor('sfondo_partita.jpg') : null);
  if (el.dataset.k === (src || '')) return;
  el.dataset.k = src || '';
  el.className = src ? 'on ' + key.replace(/\..*/, '').replace(/_/g, '-') : '';
  el.style.backgroundImage = src ? `url(${src})` : 'none';
  document.body.classList.toggle('pics', !!src);
}

// la griglia occupa tutto lo spazio libero restando quadrata
function fitBoard() {
  const box = document.querySelector('.g-boardbox'); if (!box) return;
  const b = box.querySelector('.board'); if (!b) return;
  const size = Math.floor(Math.min(box.clientWidth, box.clientHeight));
  if (size > 0) { b.style.width = size + 'px'; b.style.height = size + 'px'; }
}
window.addEventListener('resize', fitBoard);

// ---------- tocchi ----------
// la musica del menu parte al primo tocco sullo schermo
['pointerdown', 'touchstart', 'keydown'].forEach((t) => document.addEventListener(t, () => unlockAudio(), { passive: true }));
app.addEventListener('click', (ev) => {
  unlockAudio();
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  if (act !== 'cell' && act !== 'close-bg' && act !== 'noop') sfx('click');
  if ((act === 'close-bg' || act === 'noop') && ev.target !== el) return;
  if (S.anim && !['home', 'sheet', 'close', 'close-bg', 'rules', 'legend', 'rule-next', 'rule-prev', 'menu', 'settings', 'to-menu', 'foe', 'sparks', 'log', 'info', 'bag', 'boss-go', 'tut-next', 'tut-skip', 'tut-quit', 'elev-bag'].includes(act)) return;
  handle(act, el.dataset);
});
(() => {
  let x0 = null;
  document.addEventListener('touchstart', (ev) => { x0 = ev.target.closest && ev.target.closest('.hcar') ? ev.touches[0].clientX : null; }, { passive: true });
  document.addEventListener('touchend', (ev) => {
    if (x0 == null) return; const dx = ev.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { S.ui.carIdx = (S.ui.carIdx || 0) + (dx < 0 ? 1 : -1); render(); }
  }, { passive: true });
})();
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
    case 'info': return toast(INFO[ds.k] || '');
    case 'foe': S.ui.foe = Number(ds.id); S.ui.modal = 'foe'; return render();
    case 'sparks': S.ui.modal = 'sparks'; return render();
    case 'log': S.ui.modal = 'log'; return render();
    case 'evolve': S.ui.modal = null; return send({ type: 'evolve' });
    case 'drop-save': S.ui.modal = 'drop'; return render();
    case 'drop-yes': store.del(SAVE_KEY); S.ui.modal = null; return render();
    case 'settings': S.ui.modal = 'settings'; return render();
    case 'menu': S.ui.modal = 'menu'; return render();
    case 'to-menu': autosave(); S.ui.modal = null; return backHome();
    case 'pass': S.ui.modal = null; if (S.state) setPassHero(myHero()); S.screen = 'pass'; S.ui.passTab = S.ui.passTab || 'track'; S.ui.passScroll = true; return render();
    case 'pass-hero': setPassHero(ds.id); S.ui.passScroll = true; return render();
    case 'store': S.ui.modal = null; S.screen = 'store'; S.ui.storeTab = S.ui.storeTab || 'title'; return render();
    case 'store-tab': S.ui.storeTab = ds.tab; return render();
    case 'store-back': S.ui.preview = null; S.screen = 'home'; return render();
    case 'locked': return toast(`Si sblocca al livello ${ds.lv} del Pass di ${HEROES[ds.hero].name}.`);
    case 'pass-tab': S.ui.passTab = ds.tab; S.ui.passScroll = ds.tab === 'track'; return render();
    case 'pass-back': S.ui.preview = null; S.screen = S.state && S.state.phase !== 'won' && S.state.phase !== 'lost' ? 'game' : 'home'; if (S.screen === 'home') backHome(); return render();
    case 'preview': S.ui.preview = S.ui.preview === ds.id ? null : ds.id; return render();
    case 'equip-cos': P.equip(ds.cat, ds.id, ds.hero); if (ds.cat === 'music') S.ui.preview = ds.id; sfx('reward'); return render();
    case 'go-host': return createParty();
    case 'go-join': S.screen = 'join'; S.err = ''; return render();
    case 'join': return joinWithCode(S.code);
    case 'pick': return pickHero(ds.id);
    case 'start-solo': S.lastEv = 0; if (ds.id) S.pick = ds.id; return startSolo();
    case 'car': S.ui.carIdx = (S.ui.carIdx || 0) + Number(ds.d); sfx('step'); return render();
    case 'car-go': S.ui.carIdx = Number(ds.i); return render();
    case 'start-party': S.lastEv = 0; return startParty();
    case 'close': case 'close-bg': S.ui.modal = null; return render();
    case 'boss-go': if (Date.now() - (S.bossShown || 0) < 900) return; S.ui.modal = null; return render();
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
    case 'roll': {
      const room = me && E.roomOf(S.state, me); const t = room && room.hs && room.hs[me.id];
      if (!t || t.phase !== 'energy' || S.rolledRid === String(t.rid)) return undefined;
      S.rolledRid = String(t.rid); sfx('dice'); startRoll(t.dice.join('')); return render();
    }
    case 'assign': S.ui.mode = 'move'; return send({ type: 'assign', asg: S.ui.asg });
    case 'flip': { if (S.ui.pickDie == null) return toast('Prima tocca il dado da girare.'); const die = S.ui.asg[S.ui.pickDie]; S.ui.pickDie = null; return send({ type: 'flip', die }); }
    case 'reroll': return send({ type: 'reroll' });
    case 'reroll-occhio': return send({ type: 'reroll', via: 'occhio' });
    case 'reward': return send({ type: 'answer', stat: ds.k });
    case 'reward-heal': return send({ type: 'answer', heal: true });
    case 'reward-spark': return send({ type: 'answer', spark: true });
    case 'm-move': return setMode('move');
    case 'm-ability': return startAbility(me);
    case 'end': S.ui.info = null; S.ui.mode = 'move'; return send({ type: 'end' });
    case 'exit': resetUi(); return send({ type: 'exit' });
    case 'ans-yes': return send({ type: 'answer', yes: true });
    case 'ans-no': return send({ type: 'answer', yes: false });
    case 'buy-item': return send({ type: 'answer', pick: Number(ds.i) });
    case 'buy-none': return send({ type: 'answer' });
    case 'drop-item': return send({ type: 'answer', idx: Number(ds.i) });
    case 'buy': if (ds.w === 'item') S.ui.modal = null; return send({ type: 'shop', what: ds.w });
    case 'sell': return send({ type: 'shop', what: 'sell', idx: Number(ds.i) });
    case 'trophies': S.ui.modal = null; S.screen = 'trophies'; window.scrollTo(0, 0); return render();
    case 'tutorial': return startTutorial();
    case 'tut-next': return tutNext();
    case 'tut-skip': return tutNext(true);
    case 'tut-quit': return tutQuit();
    case 'lobby-mode': if (S.mode === 'host' && S.lobby) { S.lobby.mode = ds.m; S.net.broadcast({ t: 'lobby', lobby: S.lobby }); } return render();
    case 'next-mission': store.set('zoo_best_mission', Math.max(Number(store.get('zoo_best_mission', 1)) || 1, (S.state.mission || 1) + 1)); S.bossSeen = null; return send({ type: 'nextMission' });
    case 'end-run': return send({ type: 'endRun' });
    case 'elev-bag': S.ui.elevBag = !S.ui.elevBag; return render();
    case 'equip': return send({ type: 'equip', idx: Number(ds.i) });
    case 'merge': return send({ type: 'merge', idx: Number(ds.i) });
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
  if (S.state.arena) return E.arenaAbilityKind(id) === 'hit' ? setMode('ab-hero') : send({ type: 'ability' });
  if (['mira', 'perforante', 'tempesta'].includes(id)) return setMode('ab-target');
  if (['carica', 'drone'].includes(id)) return setMode('ab-cell');
  if (['inganno', 'illusione'].includes(id)) return setMode('ab-two');
  if (id === 'cura' && S.state.players.length > 1) { S.ui.modal = 'heal-target'; return render(); }
  return send({ type: 'ability' });
}
function onCell(me, c) {
  const st = S.state; const room = E.roomOf(st, me); if (!room) return;
  const k = E.K(c); const mode = S.ui.mode;
  if (st.arena) {
    const rid = Object.keys(room.heroPos).find((pid) => room.heroPos[pid][0] === c[0] && room.heroPos[pid][1] === c[1] && pid !== me.id);
    const hl0 = highlights(me, room);
    if (rid && mode === 'ab-hero') { if (hl0[k]) { S.ui.mode = 'move'; return send({ type: 'ability', targetHero: rid }); } return; }
    if (rid && hl0[k] === 'hlr') return send({ type: 'attackHero', target: rid });
    if (rid) { const q = st.players.find((x) => x.id === rid); return toast(`${q.name}: ${q.pv} PV · Difesa ${E.heroDefense(st, q)} · ogni colpo ti costa ${E.heroAttackCost(st, me, q)} Attacco`); }
    if (mode === 'ab-hero') return;
  }
  const enemy = room.enemies.find((e) => e.pos[0] === c[0] && e.pos[1] === c[1]);
  const hl = highlights(me, room);
  if (mode === 'move') {
    if (enemy && hl[k] === 'hlr') return send({ type: 'attack', target: enemy.uid });
    if (hl[k]) return send({ type: 'move', to: c });
    if (enemy) { S.ui.foe = enemy.uid; S.ui.modal = 'foe'; return render(); }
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
}

render();

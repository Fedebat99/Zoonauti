// Zoonauti – interfaccia e controllo partita
import * as E from './engine.js';
import { HEROES, ENEMIES, BOSSES, MODULES, ITEMS, SYMBOLS } from './data.js';
import { hostParty, joinParty } from './net.js';

const app = document.getElementById('app');
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignora */ } },
};
const S = {
  screen: 'home', name: store.get('zoo_name') || '', mode: null, myId: null, state: null,
  lobby: null, net: null, code: '', pick: null, err: '',
  ui: { mode: 'move', sel: [], info: null, modal: null, logOpen: false },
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
const svg = (sym, cls = 'obj') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[sym] || ''}</svg>`;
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
async function createParty() {
  if (!S.name.trim()) return toast('Scrivi il tuo nome.');
  S.err = ''; S.screen = 'loading'; render();
  try {
    S.lobby = { players: [{ id: PID, name: S.name.trim(), hero: null }] };
    S.net = await hostParty({
      onMessage(conn, msg) {
        if (msg.t === 'hello') {
          S.net.bind(conn, msg.pid);
          if (S.state) {
            if (S.state.players.some((p) => p.id === msg.pid)) S.net.send(conn, { t: 'state', state: S.state });
            else S.net.send(conn, { t: 'err', msg: 'La partita è già iniziata.' });
            return;
          }
          if (S.lobby.players.length >= 4 && !S.lobby.players.some((p) => p.id === msg.pid)) { S.net.send(conn, { t: 'err', msg: 'Il party è pieno (4 giocatori).' }); return; }
          if (!S.lobby.players.some((p) => p.id === msg.pid)) S.lobby.players.push({ id: msg.pid, name: String(msg.name).slice(0, 16), hero: null });
          S.net.broadcast({ t: 'lobby', lobby: S.lobby }); render();
        } else if (msg.t === 'pick' && !S.state) {
          const pl = S.lobby.players.find((p) => p.id === msg.pid);
          if (pl && !S.lobby.players.some((p) => p.hero === msg.hero && p.id !== msg.pid) && HEROES[msg.hero]) pl.hero = msg.hero;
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
    S.mode = 'host'; S.myId = PID; S.code = S.net.code; S.screen = 'lobby'; render();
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
        else if (msg.t === 'state') { S.state = msg.state; S.screen = 'game'; render(); }
        else if (msg.t === 'err') toast(msg.msg);
      },
      onClose() { toast('Connessione con l\'host persa.'); },
    });
    S.mode = 'client'; S.myId = PID; S.code = code.toUpperCase();
    S.net.send({ t: 'hello', pid: PID, name: S.name.trim().slice(0, 16) });
  } catch (e) { S.screen = 'join'; S.err = e.message; render(); }
}
function pickHero(id) {
  if (S.mode === 'client') { S.net.send({ t: 'pick', pid: PID, hero: id }); return; }
  if (S.mode === 'host') {
    const me = S.lobby.players.find((p) => p.id === PID);
    if (S.lobby.players.some((p) => p.hero === id && p.id !== PID)) return;
    me.hero = id; S.net.broadcast({ t: 'lobby', lobby: S.lobby }); render(); return;
  }
  S.pick = id; render();
}
function startSolo() {
  if (!S.pick) return toast('Scegli un eroe.');
  S.mode = 'sp'; S.myId = 'solo';
  S.state = E.newGame([{ id: 'solo', name: S.name.trim() || HEROES[S.pick].name, hero: S.pick }]);
  S.screen = 'game'; resetUi(); render();
}
function startParty() {
  if (S.lobby.players.some((p) => !p.hero)) return toast('Tutti devono scegliere un eroe.');
  S.state = E.newGame(S.lobby.players.map((p) => ({ id: p.id, name: p.name, hero: p.hero })));
  S.screen = 'game'; resetUi(); afterChange();
}
function resetUi() { S.ui = { mode: 'move', sel: [], info: null, modal: null, logOpen: false }; }
function backHome() { if (S.net) { try { S.net.close(); } catch (e) { /* ignora */ } } S.net = null; S.mode = null; S.state = null; S.lobby = null; S.pick = null; S.screen = 'home'; resetUi(); render(); }

// ---------- schermate ----------
function heroCard(id, sel, taken, takenBy) {
  const h = HEROES[id]; const b = h.base;
  return `<div class="hero-card ${sel ? 'sel' : ''} ${taken ? 'taken' : ''}" data-act="pick" data-id="${id}">
    <div class="avatar" style="background:${h.color}">${h.name[0]}</div>
    <div class="hname">${h.name}</div><div class="hrole">${h.animal} · ${h.role}${takenBy ? ' · ' + esc(takenBy) : ''}</div>
    <div class="stats">${[['PV', b.pv], ['ATT', '+' + b.att], ['DAN', b.dan], ['DIF', b.dif], ['MOV', b.mov], ['GITT', b.gitt]].map(([k, v]) => `<div class="stat"><b>${v}</b><span>${k}</span></div>`).join('')}</div>
  </div>`;
}
function heroDetail(id) {
  const h = HEROES[id];
  return `<div class="card detail"><b>${h.base.ability.name}</b> · ${h.base.ability.text}<br><b>${h.base.talent.name}</b> · ${h.base.talent.text}<br><span class="muted">Scintilla: ${h.base.spark}</span><br><span class="muted">Evoluto: ${h.evo.name} · ${h.evo.ability.name}</span></div>`;
}

function viewHome() {
  return `<div class="home">
    <div class="logo">ZOONAUTI</div>
    <div class="tag">Dungeon crawler sull'Arca dei Precursori</div>
    <div class="card stack">
      <label class="kicker" for="nm">Il tuo nome</label>
      <input id="nm" class="field" maxlength="16" value="${esc(S.name)}" placeholder="Nome" autocomplete="off">
    </div>
    <button class="btn primary" data-act="go-solo">Gioca da solo</button>
    <button class="btn" data-act="go-host">Crea partita multigiocatore</button>
    <button class="btn" data-act="go-join">Unisciti con un codice</button>
    ${S.err ? `<div class="center" style="color:var(--rosso)">${esc(S.err)}</div>` : ''}
    <button class="btn small" data-act="rules">Come si gioca</button>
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
    <div class="plist">${L.players.map((p) => `<div class="pitem"><span>${esc(p.name)}${p.id === PID ? ' (tu)' : ''}</span><span class="muted">${p.hero ? HEROES[p.hero].name : 'sceglie…'}</span></div>`).join('')}</div>
    <div class="kicker">Scegli il tuo eroe</div>
    <div class="heroes">${Object.keys(HEROES).map((id) => { const t = takenBy(id); return heroCard(id, me && me.hero === id, !!t, t && t.name); }).join('')}</div>
    ${me && me.hero ? heroDetail(me.hero) : ''}
    ${S.mode === 'host' ? `<button class="btn primary" data-act="start-party" ${L.players.length >= 1 ? '' : 'disabled'}>Inizia la partita (${L.players.length}/4)</button>` : '<div class="center muted">In attesa che l\'host avvii la partita…</div>'}
  </div>`;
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
  if (st.phase === 'won' || st.phase === 'lost') return viewEnd();
  const ponte = st.phase === 'boss' ? 'Ponte di comando' : 'Ponte ' + ['', 'I', 'II', 'III'][st.ponte];
  let main = '';
  if (st.phase === 'boss') main = viewRoom(me);
  else if (me.stage === 'choose') main = viewChoose(me);
  else if (me.stage === 'room') main = viewRoom(me);
  else main = viewWait(me);
  return `<div class="topbar">
      <div data-act="sheet" style="cursor:pointer"><div class="title-sm">${E.heroName(me)}</div><div class="sub">${ponte} · Modulo ${Math.min(me.done + 1, 3)}/3</div></div>
      <div class="hud">${chips(me)}</div>
    </div>
    ${main}
    ${viewParty()}
    <div class="log" id="log">${st.log.slice(-40).map((l) => `<div class="${l.pid === S.myId ? 'mine' : ''}">${esc(l.t)}</div>`).join('')}</div>
    ${viewModal(me)}`;
}
function viewEnd() {
  const won = S.state.phase === 'won';
  return `<div class="end stack">
    <div class="kicker">${won ? 'Missione compiuta' : 'Missione fallita'}</div>
    <h1 style="color:${won ? 'var(--cyan)' : 'var(--rosso)'}">${won ? 'Vittoria!' : 'Sconfitta'}</h1>
    <div class="muted">${won ? 'Il Boss è caduto e l\'Arca è vostra.' : 'L\'Arca ha avuto la meglio. Riprova con un nuovo percorso.'}</div>
    <div class="log" style="text-align:left">${S.state.log.slice(-12).map((l) => `<div>${esc(l.t)}</div>`).join('')}</div>
    <button class="btn primary" data-act="home">Torna al menu</button>
  </div>`;
}
function viewParty() {
  if (S.state.players.length < 2) return '';
  return `<div class="party">${S.state.players.filter((p) => p.id !== S.myId).map((p) => {
    const where = S.state.phase === 'boss' ? 'nello scontro finale' : p.stage === 'room' ? (p.room && p.room.inCombat ? 'combatte: ' : 'esplora: ') + (p.room ? p.room.name : '') : p.stage === 'choose' ? 'sceglie la stanza' : 'all\'Ascensore';
    return `<div class="pp"><span><b>${esc(p.name)}</b> · ${E.heroName(p)}</span><span class="muted">♥ ${p.pv} · ${where}</span></div>`;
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
    else if (sym === 'W') bg = 'background:#05070C';
    else if (sym === 'V') bg = 'background:#3A2556';
    else if (sym === 'D') bg = 'background:#1f4a44';
    else if (sym) inner = svg(sym, '');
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
function viewWait(me) {
  const others = S.state.players.filter((p) => p.stage !== 'wait').map((p) => esc(p.name));
  return `<div class="card center stack" style="margin:16px 0">
    <div class="kicker">Ascensore</div>
    <div>Hai completato il Ponte. ${others.length ? 'In attesa di: ' + others.join(', ') + '.' : ''}</div>
    <div class="sub">All'Ascensore potete scambiarvi i Reperti dallo Zaino.</div>
    <button class="btn" data-act="bag">Zaino</button>
  </div>`;
}

function figureHtml(room, c, me) {
  const st = S.state;
  for (const [pid, pos] of Object.entries(room.heroPos)) if (pos[0] === c[0] && pos[1] === c[1]) {
    const p = st.players.find((x) => x.id === pid);
    return `<div class="fig hero ${pid === S.myId ? 'me' : ''}" style="background:${HEROES[p.hero].color}">${HEROES[p.hero].name[0]}<span class="pv">${p.pv}</span></div>`;
  }
  const e = room.enemies.find((x) => x.pos[0] === c[0] && x.pos[1] === c[1]);
  if (e) {
    const name = e.boss ? BOSSES[e.bossId].name : ENEMIES[e.type].name;
    return `<div class="fig enemy ${e.boss ? 'boss' : ''}" style="background:${ENEMY_COLOR[e.color]}"><span class="lbl">${esc(name.split(' ')[0].slice(0, 5))}</span><span class="pv">${e.pv}</span></div>`;
  }
  const d = room.drones.find((x) => x.pos[0] === c[0] && x.pos[1] === c[1]);
  if (d) return `<div class="fig drone">D<span class="pv">${d.hp}</span></div>`;
  return '';
}
function highlights(me, room) {
  const st = S.state; const hl = {}; const mode = S.ui.mode;
  const combat = st.phase === 'boss' || room.inCombat;
  if (!E.isMyTurn(st, me)) return hl;
  const myPos = room.heroPos[me.id]; if (!myPos) return hl;
  if (combat && room.actions <= 0) return hl;
  if (mode === 'move') {
    const r = E.reachable(st, me, room, combat ? E.heroStats(st, me, room).mov : null);
    for (const k of Object.keys(r)) hl[k] = 'hl';
  } else if (mode === 'attack') {
    for (const uid of E.attackTargets(st, me)) { const e = room.enemies.find((x) => x.uid === uid); hl[E.K(e.pos)] = 'hlr'; }
  } else if (mode === 'ab-target' || mode === 'granata') {
    const range = mode === 'granata' || E.heroForm(me).ability.id === 'tempesta' ? 3 : E.heroStats(st, me, room).gitt;
    for (const e of room.enemies) if (E.dist(e.pos, myPos) <= range && (mode === 'granata' || E.los(room, myPos, e.pos, me.hero === 'kiro' && me.evo))) hl[E.K(e.pos)] = 'hlr';
  } else if (mode === 'ab-cell') {
    const id = E.heroForm(me).ability.id;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const cell = [c, r]; const k = E.K(cell);
      if (room.terrain[k] === 'X' || room.terrain[k] === 'W' || occupied(room, cell)) continue;
      if (id === 'carica') { const dx = c - myPos[0], dy = r - myPos[1]; const len = Math.max(Math.abs(dx), Math.abs(dy)); if (len && len <= (me.evo ? 5 : 4) && (!dx || !dy || Math.abs(dx) === Math.abs(dy))) hl[k] = 'hla'; }
      else if (id === 'drone') { const mine = room.drones.filter((d) => d.owner === me.id); if (E.dist(cell, myPos) <= 2 || mine.some((d) => E.dist(d.pos, cell) <= 3)) hl[k] = 'hla'; }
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
  const st = S.state; const room = E.roomOf(st, me);
  if (!room) return '';
  const combat = st.phase === 'boss' || room.inCombat;
  const myTurn = E.isMyTurn(st, me);
  const hl = highlights(me, room);
  let cells = '';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const k = c + ',' + r; const terr = room.terrain[k] || ''; const obj = room.objects[k];
    const fig = figureHtml(room, [c, r], me);
    cells += `<div class="cell ${terr} ${r === 4 ? 'entry' : ''} ${hl[k] || ''}" data-act="cell" data-c="${c}" data-r="${r}">${fig || (obj ? svg(obj) : (terr === 'X' ? svg('X') : ''))}</div>`;
  }
  const ab = E.heroForm(me).ability;
  const stats = E.heroStats(st, me, room);
  let turnInfo = '';
  if (st.phase === 'boss') {
    const alive = st.players.filter((x) => !x.ko); const cur = alive[room.turn % alive.length];
    turnInfo = myTurn ? `Tocca a te · azioni ${room.actions}/2` : `Turno di ${esc(cur.name)}`;
  } else turnInfo = combat ? `Round ${room.round} · azioni ${room.actions}/2` : 'Stanza libera: raccogli ciò che vuoi ed esci';
  const onShop = room.objects[E.K(room.heroPos[me.id] || [9, 9])] === 'M' && !combat;
  const btn = (act, label, cls = '', dis = false) => `<button class="btn small ${cls}" data-act="${act}" ${dis ? 'disabled' : ''}>${label}</button>`;
  const mode = S.ui.mode;
  let actions;
  if (combat) {
    const no = !myTurn;
    actions = btn('m-move', 'Muovi', mode === 'move' ? 'active' : '', no) + btn('m-attack', 'Attacca', mode === 'attack' ? 'active' : '', no)
      + btn('m-ability', esc(ab.name), mode.startsWith('ab') ? 'active' : '', no || room.abilityUsed[me.id]) + btn('bag', 'Zaino') + btn('m-interact', 'Interagisci', mode === 'interact' ? 'active' : '', no)
      + btn('end', 'Fine turno', 'warn', no);
  } else {
    actions = btn('bag', 'Zaino') + (['cura', 'rinascita'].includes(ab.id) ? btn('m-ability', esc(ab.name)) : btn('m-interact', 'Interagisci', mode === 'interact' ? 'active' : ''))
      + (onShop ? btn('shop', 'Mercante', 'warn') : '') + btn('exit', 'Esci dalla stanza', 'primary');
  }
  const info = S.ui.info ? enemyInfo(room, S.ui.info) : '';
  return `<div class="row" style="justify-content:space-between"><div class="kicker">${esc(room.name)}</div><div class="sub">Att +${stats.att} · Dan ${stats.dan} · Dif ${stats.dif} · Gitt ${stats.gitt}</div></div>
    <div class="board-wrap"><div class="board">${cells}</div></div>
    <div class="hint">${hintText(me, room)}</div>
    <div class="sub center" style="margin-bottom:8px">${turnInfo}</div>
    <div class="actions">${actions}</div>${info}`;
}
function hintText(me, room) {
  const m = S.ui.mode; const id = E.heroForm(me).ability.id;
  if ((S.state.phase === 'boss' || room.inCombat) && !E.isMyTurn(S.state, me)) return 'Attendi il tuo turno.';
  if ((S.state.phase === 'boss' || room.inCombat) && room.actions <= 0) return 'Azioni finite: tocca Fine turno.';
  if (m === 'attack') return 'Tocca un nemico evidenziato in rosso.';
  if (m === 'ab-target' || m === 'granata') return 'Tocca il nemico bersaglio.';
  if (m === 'ab-cell') return id === 'carica' ? 'Tocca la casella d\'arrivo della Carica (in linea retta).' : 'Tocca la casella del drone.';
  if (m === 'ab-two') return S.ui.sel.length ? 'Tocca la seconda figura.' : 'Tocca la prima figura da scambiare.';
  if (m === 'interact') return 'Tocca uno scrigno sigillato o un terminale adiacente.';
  return (S.state.phase === 'boss' || room.inCombat) ? 'Tocca una casella evidenziata per muoverti, o un nemico per vederne la carta.' : 'Tocca una casella per muoverti e raccogliere gli oggetti.';
}
function enemyInfo(room, uid) {
  const e = room.enemies.find((x) => x.uid === uid); if (!e) return '';
  if (e.boss) { const b = BOSSES[e.bossId]; return `<div class="card enemyinfo" style="margin-top:10px"><b>${b.name}</b> · PV ${e.pv}/${e.pvMax} · Att +${b.att} · Dan ${b.dan} · Dif ${b.dif} · Mov ${b.mov} · Gitt ${b.gitt}<br><span class="muted">Fase 1: ${b.f1}<br>Fase 2: ${b.f2}${room.phase2 ? ' (attiva)' : ''}</span></div>`; }
  const d = ENEMIES[e.type];
  return `<div class="card enemyinfo" style="margin-top:10px"><b>${d.name}</b> <span class="muted">(${d.fam}, ${d.tier})</span><br>PV ${e.pv}/${e.pvMax} · Att +${d.att} · Dan ${d.dan} · Dif ${d.dif} · Mov ${d.mov} · Gitt ${d.gitt}<br><span class="muted">${d.text} · Premio ${d.px} PX</span></div>`;
}

// ---------- finestre ----------
function viewModal(me) {
  const m = S.ui.modal;
  if (me.pending) {
    if (me.pending.type === 'altare') return modal(`<div class="kicker">Altare dei Precursori</div><p>Vuoi offrire 2 PV per ottenere una Scintilla?</p><div class="row"><button class="btn primary" data-act="ans-yes" style="flex:1">Offri 2 PV</button><button class="btn" data-act="ans-no" style="flex:1">No</button></div>`);
    if (me.pending.type === 'shopItem') {
      return modal(`<div class="kicker">Il Pangolino ti mostra</div>${me.pending.options.map((id, i) => { const it = ITEMS[id]; const cost = Math.max(1, it.value - (me.hero === 'brann' ? 1 : 0)); return `<div class="item"><div><div class="iname">${it.name}</div><div class="itext">${it.text}</div></div><button class="btn small primary" data-act="buy-item" data-i="${i}" ${me.px >= cost ? '' : 'disabled'}>${cost} PX</button></div>`; }).join('')}<button class="btn" data-act="buy-none" style="width:100%;margin-top:12px">Non compro</button>`);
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
  if (m === 'rules') return modal(RULES);
  return '';
}
const modal = (inner) => `<div class="modal-bg" data-act="close-bg"><div class="modal">${inner}</div></div>`;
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
  return `<div class="kicker">Zaino di ${E.heroName(me)}</div><p class="sub">1 arma, 1 corazza, 1 artefatto equipaggiati e 2 posti nello zaino.${room && (st.phase === 'boss' || room.inCombat) ? ' In combattimento usare o equipaggiare costa 1 azione.' : ''}</p>${rows || '<p class="muted">Nessun Reperto.</p>'}<button class="btn" data-act="close" style="width:100%;margin-top:12px">Chiudi</button>`;
}
function viewSheet(me) {
  const h = HEROES[me.hero]; const f = E.heroForm(me);
  return `<div class="kicker">${me.evo ? 'Forma evoluta' : 'Forma base'}</div><h2 style="margin:4px 0 8px">${E.heroName(me)}</h2>
    <div class="stats">${[['PV', f.pv], ['ATT', '+' + f.att], ['DAN', f.dan], ['DIF', f.dif], ['MOV', f.mov], ['GITT', f.gitt]].map(([k, v]) => `<div class="stat"><b>${v}</b><span>${k}</span></div>`).join('')}</div>
    <p><b style="color:var(--cyan)">${f.ability.name}</b> (1 azione, 1 Ossigeno, una volta per round): ${f.ability.text}</p>
    <p><b>${f.talent.name}</b>: ${f.talent.text}</p>
    ${me.evo ? '' : `<p class="muted">Scintilla (${me.scint}/4): ${h.base.spark}</p>`}
    <p class="sub">Livello 2 a 5 PX: +1 Att${me.lvl2 ? ' (raggiunto)' : ''}.</p>
    <button class="btn" data-act="close" style="width:100%">Chiudi</button>`;
}
const RULES = `<div class="kicker">Come si gioca</div>
  <p>Attraversi i tre Ponti dell'Arca: in ogni Ponte visiti 3 stanze, scegliendo ogni volta tra 2 carte. Poi affronti il Boss nel Ponte di comando.</p>
  <p><b>Ossigeno:</b> ogni stanza costa 1, ogni abilità costa 1. Si ricarica all'Ascensore. A 0 perdi PV.</p>
  <p><b>Combattimento:</b> hai 2 azioni per round (muovi, attacca, abilità, zaino, interagisci). Attacco = 2 dadi + Att contro la Dif del nemico: se colpisci infliggi il tuo Dan, +1 con un doppio. Poi agiscono i nemici.</p>
  <p><b>Oggetti nella stanza:</b> entra nella casella per raccoglierli. Scrigno sigillato e terminale si attivano da adiacente.</p>
  <p><b>Scintille:</b> compi l'impresa del tuo eroe o arriva all'Ascensore: a 4 ti evolvi.</p>
  <p><b>Soccorsi:</b> la squadra ne ha una scorta comune. Se un eroe va KO senza Soccorsi, la missione fallisce.</p>
  <p><b>Multigiocatore:</b> ognuno esplora il suo percorso; vi ritrovate all'Ascensore e combattete insieme il Boss, che cresce con la squadra.</p>
  <button class="btn" data-act="close" style="width:100%">Chiudi</button>`;

// ---------- render ----------
function render() {
  const prevScroll = document.getElementById('log');
  let html = '';
  switch (S.screen) {
    case 'home': html = viewHome(); break;
    case 'solo': html = viewSoloPick(); break;
    case 'join': html = viewJoin(); break;
    case 'lobby': html = viewLobby(); break;
    case 'loading': html = '<div class="center muted" style="padding-top:30vh">Connessione in corso…</div>'; break;
    case 'game': html = viewGame(); break;
    default: html = viewHome();
  }
  if (S.screen !== 'game' && S.ui.modal === 'rules') html += modal(RULES);
  app.innerHTML = html;
  const log = document.getElementById('log'); if (log) log.scrollTop = log.scrollHeight;
  const nm = document.getElementById('nm'); if (nm) nm.addEventListener('input', () => { S.name = nm.value; store.set('zoo_name', nm.value); });
  const cd = document.getElementById('code'); if (cd) cd.addEventListener('input', () => { S.code = cd.value.toUpperCase(); });
  void prevScroll;
}

// ---------- tocchi ----------
app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  if (act === 'close-bg' && ev.target !== el) return;
  handle(act, el.dataset);
});
function setMode(m) { S.ui.mode = m; S.ui.sel = []; render(); }
function handle(act, ds) {
  const me = myPlayer();
  switch (act) {
    case 'home': return backHome();
    case 'rules': S.ui.modal = 'rules'; return render();
    case 'go-solo': S.screen = 'solo'; S.err = ''; return render();
    case 'go-host': return createParty();
    case 'go-join': S.screen = 'join'; S.err = ''; return render();
    case 'join': return joinWithCode(S.code);
    case 'pick': return pickHero(ds.id);
    case 'start-solo': return startSolo();
    case 'start-party': return startParty();
    case 'close': case 'close-bg': S.ui.modal = null; return render();
    case 'sheet': S.ui.modal = 'sheet'; return render();
    case 'bag': S.ui.modal = 'bag'; return render();
    case 'shop': S.ui.modal = 'shop'; return render();
    case 'choose': resetUi(); return send({ type: 'choose', mod: ds.id });
    case 'm-move': return setMode('move');
    case 'm-attack': return setMode('attack');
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
    if (hl[k]) { S.ui.info = null; return send({ type: 'move', to: c }); }
    if (enemy) { S.ui.info = enemy.uid; return render(); }
    return;
  }
  if (mode === 'attack') { if (enemy && hl[k]) { S.ui.info = enemy.uid; return send({ type: 'attack', target: enemy.uid }); } if (enemy) { S.ui.info = enemy.uid; return render(); } return; }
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

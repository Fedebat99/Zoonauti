// Zoonauti – motore di gioco alla One Card Dungeon (eseguito dall'host; lo stato è JSON serializzabile)
// Turno: 1) Energia: tiri 3 dadi e li assegni a Velocità, Attacco e Difesa.
//        2) Eroe: spendi Velocità per muovere (2 ortogonale, 3 diagonale) e Attacco per ferire (Dif del nemico = 1 danno).
//        3) Movimento dei nemici.  4) Attacco dei nemici: somma degli Att ÷ la tua Difesa, per difetto.
import { HEROES, ENEMIES, MINOR_DECK, ELITE_DECK, BOSSES, MODULES, BOSS_ROOM, ITEMS, ITEM_DECK, ALARMS, OXYGEN_PER_DECK, STAT_MAX } from './data.js';
import { makeModule } from './gen.js';

// ---------- utilità ----------
export const d6 = () => 1 + Math.floor(Math.random() * 6);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const K = (p) => p[0] + ',' + p[1];
export const dist = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
// distanza "di gittata": 2 per passo ortogonale, 3 per passo diagonale
export const rng = (a, b) => { const dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]); const d = Math.min(dx, dy); return 3 * d + 2 * (Math.max(dx, dy) - d); };
const eq = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
const inGrid = (p) => p[0] >= 0 && p[0] < 5 && p[1] >= 0 && p[1] < 5;
const NEI = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
const neighbors = (p) => NEI.map((d) => [p[0] + d[0], p[1] + d[1]]).filter(inGrid);
const stepCost = (a, b) => (a[0] !== b[0] && a[1] !== b[1] ? 3 : 2);
let uidSeq = 1;

function log(s, text, pid = null) {
  s.log.push({ n: ++s.seq, t: text, pid });
  if (s.log.length > 80) s.log.splice(0, s.log.length - 80);
}

export const heroForm = (p) => (p.evo ? HEROES[p.hero].evo : HEROES[p.hero].base);
export const heroName = (p) => (p.evo ? HEROES[p.hero].evo.name : HEROES[p.hero].name);
export const pvMax = (p) => heroForm(p).pv;
const findPlayer = (s, pid) => s.players.find((x) => x.id === pid);
export const roomOf = (s, p) => (s.phase === 'boss' ? s.bossRoom : p.room);
export const inCombat = (s, room) => !!room && (s.phase === 'boss' || room.inCombat);
// i moduli sono generati al momento e tenuti nello stato (le vecchie partite salvate usano ancora quelli fissi)
export const modOf = (s, id) => (s.mods && s.mods[id]) || MODULES.find((m) => m.id === id);

// ---------- creazione partita ----------
// opts.mode: 'coop' (cooperativa, Boss finale insieme) oppure 'versus' (3 stanze, poi Arena tutti contro tutti)
export function newGame(list, opts = {}) {
  const mode = list.length > 1 && opts.mode === 'versus' ? 'versus' : 'coop';
  const s = { mode, arena: false, winner: null,
    phase: 'explore', ponte: 1, seq: 0, evSeq: 0, log: [], players: [],
    decks: {
      modules: shuffle(MODULES.map((m) => m.id)), minor: shuffle([...MINOR_DECK]), elite: shuffle([...ELITE_DECK]),
      items: shuffle([...ITEM_DECK]), alarms: shuffle(ALARMS.map((a) => a.id)),
      minorD: [], eliteD: [], itemsD: [], alarmsD: [],
    },
    mission: 1, bossId: pick(Object.keys(BOSSES)), bossRoom: null, mods: {}, modSeq: 0, solo: list.length === 1, soccorsi: mode === 'versus' ? 0 : [1, 1, 1, 1][list.length - 1],
  };
  for (const e of list) {
    const f = HEROES[e.hero].base;
    s.players.push({ id: e.id, name: e.name, hero: e.hero, evo: false, pv: f.pv, px: 0, oss: OXYGEN_PER_DECK,
      up: { vel: 0, att: 0, dif: 0, gitt: 0 }, scint: 1, items: [], stage: 'choose', choices: [], room: null, done: 0,
      ambush: 0, pending: null, sparkMod: false, pxMod: 0, ko: false, weaponOff: false });
  }
  log(s, mode === 'versus' ? 'Sfida Tutti contro tutti: 3 stanze per potenziarvi, poi l\'Arena!' : 'Gli Zoonauti salgono a bordo dell\'Arca. Ponte I.');
  for (const p of s.players) {
    drawItem(s, p, true);
    // il Reperto di partenza è già indossato
    const st = p.items[0]; if (st && ['arma', 'corazza', 'artefatto'].includes(ITEMS[st.id].type)) st.eq = true;
    startChoice(s, p);
  }
  return s;
}

// ---------- mazzi ----------
function drawFrom(s, deck, disc) {
  if (!s.decks[deck].length) { s.decks[deck] = shuffle(s.decks[disc]); s.decks[disc] = []; }
  return s.decks[deck].shift();
}

// ---------- statistiche eroe (senza i dadi Energia) ----------
export function heroStats(s, p, room) {
  const f = heroForm(p); const u = p.up;
  const st = { vel: f.vel + u.vel, att: f.att + u.att, dif: f.dif + u.dif, gitt: f.gitt + u.gitt, flying: !!f.flying, jumper: !!f.jumper };
  for (const it of p.items) {
    if (!it.eq) continue;
    const lv = lvOf(it);
    if (it.id === 'lama' && !p.weaponOff) st.att += lv;
    if (it.id === 'blaster' && !p.weaponOff) st.gitt += 1 + lv;
    if (it.id === 'eso') st.dif += lv;
    if (it.id === 'jetpack') { st.vel += lv; st.flying = true; }
  }
  if (room) {
    if (room.flags.blackout) st.gitt = Math.min(st.gitt, 3);
    if (room.rangeBonus) st.gitt += 1;
    if (s.phase === 'boss' && s.bossId === 'zoonauta' && room.phase2 && !p.evo) st.dif -= 1;
  }
  st.dif = Math.max(1, st.dif);
  return st;
}
const hasEq = (p, id) => p.items.some((it) => it.eq && it.id === id && !it.ex);
const eqOf = (p, id) => p.items.find((it) => it.eq && it.id === id && !it.ex);

// ---------- livelli dei Reperti: due armi o corazze uguali si fondono in una più forte ----------
export const MAX_LV = 2;
export const MERGE_TYPES = ['arma', 'corazza'];
export const lvOf = (it) => (it && it.lv) || 1;
const ROMAN = ['', '', ' II', ' III'];
export const itemName = (id, lv = 1) => ITEMS[id].name + (ROMAN[lv] || '');
export function itemText(id, lv = 1) {
  if (lv <= 1) return ITEMS[id].text;
  switch (id) {
    case 'lama': return `Attacco +${lv}.`;
    case 'blaster': return `Gittata +${lv + 1}.`;
    case 'artigli': return `Il primo danno di ogni turno ti costa ${lv} Attacco in meno (mai meno di 1).`;
    case 'eso': return `Difesa +${lv}.`;
    case 'jetpack': return `Velocità +${lv} e Volante.`;
    case 'scudo': return `Annulla tutti i danni di un turno nemico. Regge ${lv} volte, poi si consuma.`;
    default: return ITEMS[id].text;
  }
}
// indice di un Reperto uguale (stesso tipo e livello) con cui fondere quello in posizione idx, oppure -1
export function mergeTwin(p, idx) {
  const it = p.items[idx]; if (!it || !MERGE_TYPES.includes(ITEMS[it.id].type) || lvOf(it) >= MAX_LV) return -1;
  return p.items.findIndex((x, j) => j !== idx && x.id === it.id && lvOf(x) === lvOf(it));
}
export const turnOf = (room, pid) => room && room.hs && room.hs[pid];

// ---------- stanza ----------
function buildRoom(mod) {
  const room = { mod: mod.id, name: mod.name, terrain: {}, objects: {}, artigli: {}, enemies: [], drones: [], heroPos: {},
    round: 1, flags: {}, perCombat: {}, tookDamage: {}, lootBonus: !!mod.lootBonus, hs: {}, events: [], evId: 0,
    crystalDif: !!mod.crystalDif, rangeBonus: !!mod.rangeBonus, usedTerminals: {}, inCombat: false };
  for (const [sym, cells] of Object.entries(mod.grid)) {
    for (const c of cells) {
      if ('XDVW'.includes(sym)) room.terrain[K(c)] = sym;
      else if ('RNG'.includes(sym)) room.artigli[sym] = c;
      else if (sym !== 'T') room.objects[K(c)] = sym; // i terminali non esistono più
    }
  }
  return room;
}
const blockedTerrain = (room, c) => ['X', 'W'].includes(room.terrain[K(c)]);
function figureAt(room, c) {
  for (const [pid, pos] of Object.entries(room.heroPos)) if (eq(pos, c)) return { kind: 'hero', id: pid };
  const e = room.enemies.find((x) => eq(x.pos, c)); if (e) return { kind: 'enemy', e };
  const d = room.drones.find((x) => eq(x.pos, c)); if (d) return { kind: 'drone', d };
  return null;
}
const freeCell = (room, c) => inGrid(c) && !blockedTerrain(room, c) && !figureAt(room, c);
function nearestFree(room, c) {
  if (freeCell(room, c)) return c;
  let best = null;
  for (let r = 0; r < 5; r++) for (let q = 0; q < 5; q++) {
    const x = [q, r];
    if (freeCell(room, x) && (!best || dist(x, c) < dist(best, c))) best = x;
  }
  return best;
}

// linea di vista: una linea da un angolo qualsiasi della casella a un angolo qualsiasi del bersaglio
// che non attraversi ostacoli o altre figure
export function los(room, a, b, ignoreFigures = false) {
  if (dist(a, b) <= 1) return true;
  const corners = [[0.02, 0.02], [0.98, 0.02], [0.02, 0.98], [0.98, 0.98], [0.5, 0.5]];
  const blocked = (c) => !eq(c, a) && !eq(c, b) && (blockedTerrain(room, c) || (!ignoreFigures && figureAt(room, c)));
  for (const ca of corners) for (const cb of corners) {
    const x0 = a[0] + ca[0], y0 = a[1] + ca[1], x1 = b[0] + cb[0], y1 = b[1] + cb[1];
    let ok = true;
    for (let i = 1; i < 60 && ok; i++) {
      const t = i / 60; const c = [Math.floor(x0 + (x1 - x0) * t), Math.floor(y0 + (y1 - y0) * t)];
      if (inGrid(c) && blocked(c)) ok = false;
    }
    if (ok) return true;
  }
  return false;
}

// raggiungibilità di un eroe: mappa K -> costo in Velocità
export function reachable(s, p, room, budget) {
  const st = heroStats(s, p, room);
  const start = room.heroPos[p.id];
  const rakka = p.hero === 'rakka';
  const pass = st.flying || st.jumper;
  const best = { [K(start)]: 0 };
  const queue = [[start, 0]];
  while (queue.length) {
    queue.sort((x, y) => x[1] - y[1]);
    const [c, cost] = queue.shift();
    if (cost > (best[K(c)] ?? 99)) continue;
    for (const n of neighbors(c)) {
      const terr = room.terrain[K(n)];
      if ((terr === 'X' || terr === 'W') && !pass) continue;
      const fig = figureAt(room, n);
      if (fig && fig.kind === 'enemy' && !pass) continue;
      const nc = cost + stepCost(c, n) + (terr === 'D' && !st.flying && !rakka ? 2 : 0);
      if (budget != null && nc > budget) continue;
      if (best[K(n)] == null || nc < best[K(n)]) { best[K(n)] = nc; queue.push([n, nc]); }
    }
  }
  const out = {};
  for (const [k, v] of Object.entries(best)) {
    const c = k.split(',').map(Number);
    if (v > 0 && freeCell(room, c)) out[k] = v;
  }
  return out;
}

// ---------- nemici ----------
const edef = (e) => (e.boss ? BOSSES[e.bossId] : ENEMIES[e.type]);
// livello di difficoltà delle missioni infinite: 0 nella prima, +1 a ogni Boss sconfitto
// potenziamenti delle statistiche: fino a 5 prima dell'evoluzione, nessun limite dopo
export const STAT_CAP = 5;
export const statCap = (p) => (p.evo ? Infinity : STAT_CAP);
export const missionLevel = (s) => Math.max(0, (s.mission || 1) - 1);
export function enemyStats(s, room, e) {
  const d = edef(e);
  const st = { vel: d.vel, att: d.att, dif: d.dif, gitt: d.gitt };
  const ml = missionLevel(s);
  if (ml) { st.att += ml; st.dif += Math.floor(ml / 2); }
  const bonus = e.boss ? 0 : 2 * (s.ponte - 1); // più forti a ogni Ponte
  st.att += bonus;
  if (e.boss && room.team > 1) { st.att += 2 * (room.team - 1); st.dif += room.team > 2 ? 1 : 0; } // in squadra il Boss picchia più forte
  if (!e.boss && s.ponte >= 3) st.dif += 1;
  if (!e.boss) {
    if (d.tamer && room.enemies.some((x) => x.type === 'segugio' && x.tamedBy === e.uid)) st.dif += 1;
    if (room.crystalDif && d.fam === 'Cristallidi') st.dif += 1;
    if (e.type === 'prisma' && room.enemies.some((x) => x !== e && !x.boss && ENEMIES[x.type].fam === 'Cristallidi' && dist(x.pos, e.pos) <= 1)) st.att += 1;
  } else if (room.phase2) {
    if (e.bossId === 'regina') st.dif += 1;
    if (e.bossId === 'vharok') st.att += 1;
    if (e.bossId === 'zoonauta') st.gitt = 6;
  }
  if (room.flags.richiamo && d.fam === 'Venatori') st.att += 1;
  if (room.flags.blackout) st.gitt = Math.min(st.gitt, 3);
  if (room.rangeBonus) st.gitt += 1;
  return st;
}
function freeColor(room, boss = false) {
  const used = room.enemies.map((e) => e.color);
  const pool = boss ? ['O1', 'O2'] : ['R', 'N', 'G'];
  return pool.find((c) => !used.includes(c)) || null;
}
function spawnEnemy(s, room, type, near, boss = false) {
  const color = freeColor(room, boss);
  if (!color) return null;
  const pos = nearestFree(room, near || room.artigli[color] || [2, 0]);
  if (!pos) return null;
  const d = ENEMIES[type];
  const ml = missionLevel(s);
  const pv = d.pv + (s.ponte >= 3 && d.tier === 'minore' ? 1 : 0) + (d.tier === 'elite' ? Math.ceil(ml / 2) : Math.floor(ml / 2));
  const e = { uid: uidSeq++, type, color, pos, pv, pvMax: pv, skip: false };
  room.enemies.push(e);
  if (d.tamer) {
    const pup = spawnEnemy(s, room, 'segugio', pos, boss);
    if (pup) pup.tamedBy = e.uid;
  }
  return e;
}
function spawnFromDeck(s, room, tier, near) {
  let type;
  if (tier === 'elite') {
    type = s.decks.elite.length || s.decks.eliteD.length ? drawFrom(s, 'elite', 'eliteD') : null;
    if (!type) tier = 'minor';
  }
  if (tier === 'minor') type = drawFrom(s, 'minor', 'minorD');
  const e = spawnEnemy(s, room, type, near);
  if (!e) { s.decks[tier === 'elite' ? 'elite' : 'minor'].push(type); return null; }
  if (ENEMIES[type].pack) spawnEnemy(s, room, type, e.pos);
  return e;
}
const tierFor = (s, color) => { const pn = Math.min(3, s.ponte + missionLevel(s)); return pn === 1 ? 'minor' : pn === 2 ? (color === 'R' ? 'elite' : 'minor') : (color === 'G' ? 'minor' : 'elite'); };

// ---------- Reperti ----------
function drawItem(s, p, silent = false, depth = 0) {
  if (depth > 3) return;
  const id = drawFrom(s, 'items', 'itemsD');
  if (!id) return;
  const it = ITEMS[id];
  if (it.type === 'trappola') {
    log(s, `${p.name} trova un'Esca dei Venatori!`, p.id);
    s.decks.itemsD.push(id);
    const room = roomOf(s, p);
    if (room && s.phase !== 'boss') {
      const e = spawnEnemy(s, room, 'trappolatore', [2, 0]);
      if (e) { log(s, 'Compare un Trappolatore!', p.id); beginCombat(s, p, room); }
    }
    return drawItem(s, p, silent, depth + 1);
  }
  const entry = { id, eq: false, ex: false };
  p.items.push(entry);
  trimItems(s, p);
  if (!silent) log(s, `${p.name} trova: ${it.name}${['arma', 'corazza', 'artefatto'].includes(it.type) ? ' (equipaggialo dallo Zaino)' : ''}.`, p.id);
}
const isKey = (x) => ITEMS[x.id].type === 'chiave';
export const BAG_SLOTS = 5; // posti nello zaino per i Reperti non equipaggiati (le chiavi non occupano posto)
export const looseItems = (p) => p.items.filter((x) => !x.eq && !isKey(x));
// nessun Reperto sparisce da solo: se lo zaino è troppo pieno il giocatore sceglie cosa lasciare
function trimItems(s, p) {
  const over = looseItems(p).length > BAG_SLOTS;
  if (over && !p.pending) p.pending = { type: 'drop' };
  else if (!over && p.pending && p.pending.type === 'drop') p.pending = null;
}
// un oggetto usato o consumato sparisce dallo zaino (e torna negli scarti, tranne le chiavi)
function removeItem(s, p, entry) { const i = p.items.indexOf(entry); if (i < 0) return; p.items.splice(i, 1); if (!isKey(entry)) for (let k = 0; k < lvOf(entry); k++) s.decks.itemsD.push(entry.id); }
function giveKey(s, p, why) { p.items.push({ id: 'chiave', eq: false, ex: false }); log(s, `${why}: ${p.name} prende una Chiave (è nello zaino).`, p.id); }
// ogni scrigno sigillato ha la sua chiave: la porta un nemico del modulo (o è a terra se non ci sono nemici)
function assignKeys(s, room) {
  const chests = Object.values(room.objects).filter((x) => x === 'L').length;
  if (!chests) return;
  const holders = shuffle(room.enemies.filter((e) => !e.boss && !e.key));
  for (let i = 0; i < chests; i++) {
    const e = holders.shift();
    if (e) { e.key = true; continue; }
    const free = [];
    for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) { const c = [q, r]; if (freeCell(room, c) && !room.objects[K(c)]) free.push(c); }
    if (free.length) room.objects[K(pick(free))] = 'K';
  }
}

// ---------- risorse eroe ----------
function heal(p, n) { p.pv = Math.min(pvMax(p), p.pv + n); }
function gainPx(s, p, n) {
  p.px = Math.min(9, p.px + n); p.pxMod += n;
  if (p.hero === 'brann' && p.pxMod >= 3) spark(s, p, 'Contrabbando riuscito');
}
function spendOss(s, p, n = 1) {
  for (let i = 0; i < n; i++) {
    if (p.oss > 0) p.oss--;
    else { log(s, `${p.name} soffoca: −1 PV.`, p.id); damageHero(s, p, 1, null); }
  }
}
function spark(s, p, why, free = false) {
  if (p.evo) return;
  if (!free) { if (p.sparkMod) return; p.sparkMod = true; }
  p.scint = Math.min(4, p.scint + 1);
  log(s, `Scintilla per ${p.name}${why ? ' (' + why + ')' : ''}: ${p.scint}/4.`, p.id);
  if (p.scint >= 4) log(s, `✦ ${p.name} ha 4 Scintille: può evolversi!`, p.id);
}
function evolve(s, p) {
  p.evo = true; p.pv = pvMax(p);
  if (p.hero === 'pell') { s.soccorsi++; log(s, 'La Lepre Lunare dona alla squadra un Soccorso in più.', p.id); }
  log(s, `✦ ${HEROES[p.hero].name} si evolve in ${HEROES[p.hero].evo.name}!`, p.id);
}
// Contagio: brucia 1 Ossigeno (se l'Ossigeno è finito, 1 danno in più). Le Scintille non si perdono più.
function contagio(s, p) {
  if (p.oss > 0) { p.oss--; log(s, `Contagio: ${p.name} perde 1 Ossigeno.`, p.id); return 0; }
  log(s, `Contagio: ${p.name} è senza Ossigeno e subisce 1 danno in più.`, p.id);
  return 1;
}
function damageHero(s, p, n, room) {
  if (n <= 0 || s.phase === 'lost' || s.phase === 'won') return;
  p.pv -= n;
  if (room) room.tookDamage[p.id] = true;
  if (p.pv > 0) return;
  const cr = p.items.find((x) => x.id === 'cristallo' && x.eq);
  if (cr) { removeItem(s, p, cr); p.pv = 1; log(s, `Il Cristallo dei Precursori salva ${p.name}!`, p.id); return; }
  if (s.soccorsi > 0) {
    s.soccorsi--; p.pv = Math.min(3, pvMax(p));
    log(s, `SOCCORSO! ${p.name} si rialza con ${p.pv} PV. Soccorsi rimasti: ${s.soccorsi}.`, p.id);
    return;
  }
  p.pv = 0; p.ko = true;
  if (s.arena) {
    if (s.bossRoom) delete s.bossRoom.heroPos[p.id];
    log(s, `${p.name} è fuori dall'Arena!`, p.id);
    const alive = s.players.filter((x) => !x.ko);
    if (alive.length <= 1) { s.phase = 'won'; s.winner = alive[0] ? alive[0].id : null; log(s, alive[0] ? `${alive[0].name} vince l'Arena!` : 'Nessuno resta in piedi.'); }
    return;
  }
  if (s.players.some((x) => !x.ko)) {
    // in squadra chi va KO esce di scena: i sopravvissuti proseguono e si ritrovano all'Ascensore
    const r = s.bossRoom || p.room; if (r) delete r.heroPos[p.id];
    p.room = null; p.stage = 'ko'; p.pending = null;
    log(s, `${p.name} è KO e non ci sono più Soccorsi: esce dalla missione. Gli altri proseguono!`, p.id);
    if (s.phase !== 'boss') checkElevator(s);
    return;
  }
  s.phase = 'lost';
  log(s, s.players.length > 1 ? 'Tutta la squadra è KO. La missione è fallita.' : `${p.name} è KO e non ci sono più Soccorsi. La missione è fallita.`, p.id);
}
const alivePlayers = (s) => s.players.filter((x) => !x.ko);

function damageEnemy(s, room, e, dmg, p, source) {
  if (!room.enemies.includes(e) || dmg <= 0) return false;
  e.pv -= dmg;
  const name = edef(e).name;
  if (e.boss) {
    log(s, `${name} subisce ${dmg} ${dmg > 1 ? 'danni' : 'danno'} (${Math.max(0, e.pv)} PV).`, p && p.id);
    checkBossPhase(s, room);
    if (e.pv <= 0) {
      if (s.solo) { s.phase = 'mission'; log(s, `${name} è sconfitto! Missione ${s.mission} completata!`); }
      else { s.phase = 'won'; log(s, `${name} è sconfitto! L'Arca è vostra!`); }
    }
    return e.pv <= 0;
  }
  if (e.pv > 0) { log(s, `${name} subisce ${dmg} ${dmg > 1 ? 'danni' : 'danno'} (${e.pv} PV).`, p && p.id); return false; }
  room.enemies.splice(room.enemies.indexOf(e), 1);
  const d = ENEMIES[e.type];
  s.decks[d.tier === 'elite' ? 'eliteD' : 'minorD'].push(e.type);
  log(s, `${d.name} è sconfitto.`, p && p.id);
  if (e.key) { if (p) giveKey(s, p, `${d.name} lascia cadere la Chiave`); else if (!room.objects[K(e.pos)]) room.objects[K(e.pos)] = 'K'; }
  if (p) {
    gainPx(s, p, d.px + (p.hero === 'brann' && p.evo ? 1 : 0));
    if (p.hero === 'kiro' && source === 'ranged') spark(s, p, 'colpo da lontano');
    if (p.hero === 'gekk' && source === 'drone') spark(s, p, 'il drone colpisce');
  }
  return true;
}
// danno inflitto da un'abilità o da un oggetto (non costa Attacco)
function hit(s, room, p, e, n = 1, source = null) {
  if (!room.enemies.includes(e)) return { killed: false };
  if (e.boss && s.bossId === 'sssyra' && room.phase2 && rng(room.heroPos[p.id], e.pos) > 3 && source !== 'drone') { log(s, 'Sssyra è mimetizzata: serve essere adiacenti.', p.id); return { killed: false }; }
  reflect(s, room, p, e);
  return { killed: damageEnemy(s, room, e, n, p, source) };
}
function reflect(s, room, p, e) {
  if (e.boss || !ENEMIES[e.type].mirror) return;
  const k = 'mirror' + e.uid;
  if (room.flags[k]) return;
  room.flags[k] = true; log(s, 'Riflesso dello Specchio: 1 danno.', p.id); damageHero(s, p, 1, room);
}

// ---------- turno dell'eroe ----------
function rollEnergy(s, p, room, why) {
  const t = room.hs[p.id];
  t.dice = [d6(), d6(), d6()];
  log(s, `${why || 'Energia'} di ${p.name}: ${t.dice.join(', ')}.`, p.id);
  t.rid = s.seq;
}
function startHeroTurn(s, p, room) {
  const prev = room.hs[p.id] || {};
  room.hs[p.id] = { phase: 'energy', dice: [], asg: [0, 1, 2], vel: 0, att: 0, dif: 0, ability: false, flips: 0, art: false, net: prev.netNext ? 2 : 0 };
  rollEnergy(s, p, room);
}
function beginCombat(s, p, room) {
  if (room.inCombat && s.phase !== 'boss') return;
  room.inCombat = true;
  if (s.phase !== 'boss') startHeroTurn(s, p, room);
}
export function heroTotals(s, p, room, asg) {
  const t = room.hs[p.id]; const st = heroStats(s, p, room); const a = asg || t.asg;
  return { vel: Math.max(0, st.vel + t.dice[a[0]] - t.net), att: st.att + t.dice[a[1]], dif: st.dif + t.dice[a[2]] };
}

// ---------- nemici in azione ----------
function targetsOf(s, room) {
  const t = [];
  for (const [pid, pos] of Object.entries(room.heroPos)) { const p = findPlayer(s, pid); if (p && !p.ko) t.push({ kind: 'hero', id: pid, pos }); }
  for (const d of room.drones) t.push({ kind: 'drone', d, pos: d.pos });
  return t;
}
function enemyReachable(room, e, budget) {
  const best = { [K(e.pos)]: 0 }; const q = [[e.pos, 0]];
  while (q.length) {
    q.sort((a, b) => a[1] - b[1]);
    const [c, cost] = q.shift();
    if (cost > (best[K(c)] ?? 99)) continue;
    for (const n of neighbors(c)) {
      if (blockedTerrain(room, n)) continue;
      const f = figureAt(room, n);
      if (f && f.kind !== 'enemy') continue; // passano tra i nemici, non tra eroi e droni
      const nc = cost + stepCost(c, n) + (room.terrain[K(n)] === 'D' ? 2 : 0);
      if (nc > budget) continue;
      if (best[K(n)] == null || nc < best[K(n)]) { best[K(n)] = nc; q.push([n, nc]); }
    }
  }
  return best;
}
function enemyMove(s, room, e) {
  const st = enemyStats(s, room, e);
  const ts = targetsOf(s, room); if (!ts.length || st.vel <= 0) return null;
  const reach = enemyReachable(room, e, st.vel);
  const orig = e.pos; let choice = null; let score = null;
  for (const [k, cost] of Object.entries(reach)) {
    const c = k.split(',').map(Number);
    if (!eq(c, orig) && figureAt(room, c)) continue;
    e.pos = c;
    const inR = ts.filter((t) => rng(c, t.pos) <= st.gitt && los(room, c, t.pos));
    const near = Math.min(...ts.map((t) => rng(c, t.pos)));
    let sc;
    if (inR.length) { const dd = Math.min(...inR.map((t) => rng(c, t.pos))); sc = [0, st.gitt - dd, cost]; }
    else sc = [1, near, cost];
    if (!score || sc[0] < score[0] || (sc[0] === score[0] && (sc[1] < score[1] || (sc[1] === score[1] && sc[2] < score[2])))) { score = sc; choice = c; }
  }
  e.pos = orig;
  if (choice && !eq(choice, orig)) { e.pos = choice; return { from: orig, to: choice }; }
  return null;
}
function enemyTarget(s, room, e) {
  const st = enemyStats(s, room, e);
  const ts = targetsOf(s, room).filter((t) => rng(e.pos, t.pos) <= st.gitt && los(room, e.pos, t.pos));
  ts.sort((a, b) => (a.kind === 'hero' ? 0 : 1) - (b.kind === 'hero' ? 0 : 1) || rng(e.pos, a.pos) - rng(e.pos, b.pos));
  return ts[0] || null;
}

function monsterPhase(s, room) {
  const ev = []; room.events = ev; room.evId = ++s.evSeq;
  if (s.phase === 'lost' || s.phase === 'won') return;
  const boss = room.enemies.find((e) => e.boss);
  // abilità speciali prima del movimento
  if (boss) {
    if (s.bossId === 'regina' && room.round % 2 === 0) { const e = spawnEnemy(s, room, 'scheggia', boss.pos, true); if (e) { log(s, 'La Regina evoca una Scheggia.'); ev.push({ t: 'spawn', uid: e.uid }); } }
    if (s.bossId === 'vharok' && room.phase2 && !room.flags.pup2 && !room.enemies.some((e) => !e.boss && e.type === 'segugio')) { room.flags.pup2 = true; const e = spawnEnemy(s, room, 'segugio', boss.pos, true); if (e) { log(s, 'Un nuovo Segugio raggiunge Vharok.'); ev.push({ t: 'spawn', uid: e.uid }); } }
  }
  for (const e of room.enemies) if (!e.boss && ENEMIES[e.type].healer && !e.skip) {
    for (const o of room.enemies) if (o !== e && !o.boss && ENEMIES[o.type].fam === 'Cristallidi' && o.pv < o.pvMax) { o.pv++; ev.push({ t: 'heal', uid: o.uid }); }
  }
  const heroes = Object.values(room.heroPos);
  const nearest = (e) => Math.min(...heroes.map((h) => rng(e.pos, h)));
  // 1) movimento, dal nemico più vicino
  const order = [...room.enemies].sort((a, b) => nearest(a) - nearest(b));
  for (const e of order) {
    if (!room.enemies.includes(e)) continue;
    if (e.skip) { ev.push({ t: 'skip', uid: e.uid }); continue; }
    if (!e.boss && ENEMIES[e.type].immovable && enemyStats(s, room, e).vel <= 0) continue;
    const m = enemyMove(s, room, e);
    if (m) ev.push({ t: 'move', uid: e.uid, from: m.from, to: m.to });
  }
  // 2) attacco: ogni nemico in gittata e in vista sceglie il bersaglio più vicino
  const onHero = {}; const onDrone = {};
  for (const e of order) {
    if (!room.enemies.includes(e) || e.skip) continue;
    if (e.boss) {
      const bst = enemyStats(s, room, e);
      for (const h of targetsOf(s, room).filter((x) => x.kind === 'hero' && rng(e.pos, x.pos) <= bst.gitt && los(room, e.pos, x.pos))) {
        (onHero[h.id] = onHero[h.id] || []).push(e); ev.push({ t: 'atk', uid: e.uid, to: h.id, drone: null });
      }
      continue;
    }
    const t = enemyTarget(s, room, e); if (!t) continue;
    if (t.kind === 'hero') (onHero[t.id] = onHero[t.id] || []).push(e); else (onDrone[t.d.uid] = onDrone[t.d.uid] || []).push(e);
    ev.push({ t: 'atk', uid: e.uid, to: t.kind === 'hero' ? t.id : null, drone: t.kind === 'drone' ? t.d.uid : null });
  }
  for (const [duid, es] of Object.entries(onDrone)) {
    const d = room.drones.find((x) => String(x.uid) === duid); if (!d) continue;
    const sum = es.reduce((a, e) => a + enemyStats(s, room, e).att, 0); const dmg = Math.floor(sum / 3);
    if (dmg > 0) { d.hp -= dmg; log(s, `I nemici colpiscono un drone: ${dmg} danni.`); if (d.hp <= 0) { room.drones.splice(room.drones.indexOf(d), 1); log(s, 'Il drone è distrutto.'); } }
  }
  for (const [pid, es] of Object.entries(onHero)) {
    if (s.phase === 'lost' || s.phase === 'won') break;
    const p = findPlayer(s, pid); const t = room.hs[pid];
    const dif = t && t.dif ? t.dif : heroStats(s, p, room).dif;
    const sum = es.reduce((a, e) => a + enemyStats(s, room, e).att, 0);
    let dmg = Math.floor(sum / dif);
    const names = es.map((e) => edef(e).name.split(',')[0]).join(', ');
    let note = '';
    if (dmg > 0 && es.some((e) => !e.boss && ENEMIES[e.type].trofeo)) { dmg += 1; note += ' Trofeo +1.'; }
    if (dmg >= 2 && p.hero === 'ursa') {
      if ((room.perCombat['ursa' + pid] || 0) < (p.evo ? 2 : 1)) { room.perCombat['ursa' + pid] = (room.perCombat['ursa' + pid] || 0) + 1; dmg -= 1; note += ' Pelle di quercia −1.'; }
    }
    if (dmg > 0) {
      const sc = p.items.find((x) => x.id === 'scudo' && x.eq && !x.ex);
      if (sc && lvOf(sc) > 1) { sc.lv = lvOf(sc) - 1; s.decks.itemsD.push('scudo'); dmg = 0; note += ` Lo Scudo energetico assorbe tutto (regge ancora ${sc.lv} ${sc.lv > 1 ? 'volte' : 'volta'}).`; }
      else if (sc) { removeItem(s, p, sc); dmg = 0; note += ' Lo Scudo energetico assorbe tutto e si consuma.'; }
    }
    if (dmg > 0 && es.some((e) => (e.boss ? BOSSES[e.bossId].contagio : ENEMIES[e.type].contagio))) dmg += contagio(s, p);
    if (dmg > 0 && p.hero !== 'rakka') {
      if (es.some((e) => !e.boss && ENEMIES[e.type].net)) { if (t) t.netNext = true; note += ' Sei nella Rete.'; }
      const br = es.find((e) => !e.boss && ENEMIES[e.type].push);
      if (br) {
        const pos = room.heroPos[pid]; const np = [pos[0] + Math.sign(pos[0] - br.pos[0]), pos[1] + Math.sign(pos[1] - br.pos[1])];
        if (freeCell(room, np)) { room.heroPos[pid] = np; note += ' Spinto indietro.'; }
      }
    }
    log(s, `Attaccano ${p.name}: ${names}. Attacco ${sum} ÷ Difesa ${dif} = ${Math.max(0, dmg)} ${dmg === 1 ? 'danno' : 'danni'}.${note}`, pid);
    ev.push({ t: 'dmg', pid, n: Math.max(0, dmg), sum, dif });
    damageHero(s, p, dmg, room);
    if (p.hero === 'ursa' && es.length >= 2 && !p.ko && s.phase !== 'lost') spark(s, p, 'muraglia');
  }
  for (const e of room.enemies) e.skip = false;
  if (boss && s.bossId === 'sssyra' && room.phase2 && room.enemies.includes(boss)) {
    const near = heroes.slice().sort((a, b) => rng(a, boss.pos) - rng(b, boss.pos))[0];
    const from = boss.pos;
    if (near) for (let i = 0; i < 2; i++) { const o = neighbors(boss.pos).filter((c) => freeCell(room, c)).sort((a, b) => rng(b, near) - rng(a, near))[0]; if (o) boss.pos = o; }
    if (!eq(from, boss.pos)) ev.push({ t: 'move', uid: boss.uid, from, to: boss.pos });
  }
  if (boss && s.bossId === 'regina' && room.phase2 && boss.pv > 0) boss.pv = Math.min(boss.pvMax, boss.pv + 1);
}

export const ARENA_COLLAPSE = 5; // dal round 5 l'Arena collassa
function arenaCollapse(s, room) {
  const r = room.round; if (r < ARENA_COLLAPSE - 2) return;
  if (r < ARENA_COLLAPSE) { log(s, `Attenzione: tra ${ARENA_COLLAPSE - r} ${ARENA_COLLAPSE - r > 1 ? 'round' : 'round'} l'Arena inizia a collassare!`); return; }
  const dmg = r >= ARENA_COLLAPSE + 4 ? 2 : 1;
  const alive = s.players.filter((x) => !x.ko);
  log(s, `L'Arena collassa: ognuno perde ${dmg} PV (la Difesa non conta).`);
  if (alive.every((q) => q.pv <= dmg)) {
    // tutti cadrebbero insieme: vince chi ha più PV, poi chi ha inflitto più danni
    alive.sort((a, b) => b.pv - a.pv || (b.dealt || 0) - (a.dealt || 0));
    for (const q of alive.slice(1)) { q.pv = 0; q.ko = true; delete room.heroPos[q.id]; }
    s.phase = 'won'; s.winner = alive[0].id; log(s, `${alive[0].name} resiste per ultimo e vince l'Arena!`);
    return;
  }
  for (const q of alive) { if (s.phase !== 'boss') break; damageHero(s, q, dmg, room); }
}
function newRound(s, room, pids) {
  room.round++;
  if (s.arena) { arenaCollapse(s, room); if (s.phase !== 'boss') return; }
  for (const k of Object.keys(room.flags)) if (k.startsWith('mirror')) delete room.flags[k];
  for (const pid of pids) {
    const p = findPlayer(s, pid);
    if (!room.heroPos[pid] || s.phase === 'lost') continue;
    if (room.terrain[K(room.heroPos[pid])] === 'V') { log(s, `${p.name} è su una casella contaminata.`, pid); const extra = contagio(s, p); if (extra) damageHero(s, p, extra, room); }
  }
}

// ---------- esplorazione ----------
function startChoice(s, p) {
  p.stage = 'choose';
  const n = p.hero === 'kiro' ? 3 : 2;
  p.choices = [];
  if (!s.mods) { s.mods = {}; s.modSeq = 0; }
  const themes = [];
  for (let i = 0; i < n; i++) {
    const id = 'g' + (++s.modSeq);
    const m = makeModule(id, themes); themes.push(m.theme);
    s.mods[id] = m; p.choices.push(id);
  }
}

function enterModule(s, p, modId) {
  const mod = modOf(s, modId);
  const room = buildRoom(mod);
  p.room = room; p.stage = 'room'; p.sparkMod = false; p.pxMod = 0;
  room.heroPos[p.id] = [2, 4];
  log(s, `${p.name} entra: ${mod.name}.`, p.id);
  spendOss(s, p, 1);
  if (s.phase === 'lost') return;
  for (const color of ['R', 'N', 'G']) if (room.artigli[color]) spawnFromDeck(s, room, tierFor(s, color), room.artigli[color]);
  if (s.ponte >= 3 && room.enemies.length) p.ambush++;
  while (p.ambush > 0) { p.ambush--; spawnFromDeck(s, room, 'minor', [2, 2]); }
  if (d6() <= 2) resolveAlarm(s, p, room);
  if (s.phase === 'lost') return;
  assignKeys(s, room);
  delete room.heroPos[p.id];
  room.heroPos[p.id] = nearestFree(room, [2, 4]);
  room.entered = true;
  if (room.enemies.length) {
    log(s, `Scontro! ${room.enemies.map((e) => ENEMIES[e.type].name).join(', ')}.`, p.id);
    beginCombat(s, p, room);
  }
}

function resolveAlarm(s, p, room) {
  const id = drawFrom(s, 'alarms', 'alarmsD');
  s.decks.alarmsD.push(id);
  const a = ALARMS.find((x) => x.id === id);
  log(s, `⚠ Allarme per ${p.name}: ${a.name}. ${a.text}`, p.id);
  const far = [2, 0];
  switch (id) {
    case 'rinforzi': spawnFromDeck(s, room, s.ponte === 1 ? 'minor' : 'elite', far); break;
    case 'fioritura': { const e = spawnEnemy(s, room, 'scheggia', far); if (e) spawnEnemy(s, room, 'scheggia', e.pos); break; }
    case 'imboscata': p.ambush++; break;
    case 'falla': spendOss(s, p, 2); break;
    case 'gravita': if (d6() <= 2) damageHero(s, p, 1, room); break;
    case 'blackout': room.flags.blackout = true; break;
    case 'richiamo': room.flags.richiamo = true; break;
    case 'guasto': p.weaponOff = true; break;
    case 'medica': heal(p, 2); break;
    case 'scorta': drawItem(s, p); break;
    case 'segnale': gainPx(s, p, 1); break;
    default: break;
  }
  if (room.enemies.length && room.entered && !room.inCombat) beginCombat(s, p, room);
}

function enterCell(s, p, room, c) {
  const k = K(c); const sym = room.objects[k];
  if (s.phase === 'boss' && s.bossId === 'vharok') {
    const boss = room.enemies.find((e) => e.boss);
    if (boss && dist(boss.pos, c) <= 1) { log(s, 'Tagliola di Vharok: 1 danno.', p.id); damageHero(s, p, 1, room); }
  }
  if (!sym) return;
  switch (sym) {
    case 'C': delete room.objects[k]; drawItem(s, p); break;
    case 'H': delete room.objects[k]; heal(p, 2); p.weaponOff = false; log(s, `${p.name} usa il Kit medico: +2 PV.`, p.id); break;
    case 'K': delete room.objects[k]; giveKey(s, p, 'Chiave trovata'); break;
    case 'L': {
      const key = p.items.find((x) => x.id === 'chiave');
      if (!key && p.hero !== 'gekk') { log(s, 'Scrigno sigillato: serve la Chiave. Ce l\'ha un nemico di questa stanza.', p.id); break; }
      delete room.objects[k];
      if (p.hero !== 'gekk') removeItem(s, p, key);
      log(s, `${p.name} apre lo scrigno sigillato!`, p.id); drawItem(s, p); drawItem(s, p);
      // rarissimo: negli scrigni sigillati a volte c'è una Scintilla (1 su 12)
      if (Math.random() < 1 / 12) { if (p.evo) log(s, 'Nello scrigno brilla una Scintilla, ma sei già evoluto.', p.id); else spark(s, p, 'trovata nello scrigno sigillato', true); }
      break;
    }
    case 'O': delete room.objects[k]; p.oss = Math.min(6, p.oss + 2); log(s, `${p.name} trova una bombola: Ossigeno +2.`, p.id); break;
    case 'E': delete room.objects[k]; gainPx(s, p, 1); log(s, `${p.name} raccoglie un Cristallo d'Etere: +1 PX.`, p.id); break;
    case 'P': {
      delete room.objects[k];
      if (d6() <= 2) { log(s, 'Il prigioniero è un Esploratore vetrificato!', p.id); spawnEnemy(s, room, 'esploratore', c); beginCombat(s, p, room); }
      else { log(s, 'Un sopravvissuto! +1 PX e un Reperto.', p.id); gainPx(s, p, 1); drawItem(s, p); }
      break;
    }
    case 'A': if (!room.inCombat) p.pending = { type: 'altare', cell: c }; break;
    case 'Z': if (p.hero === 'rakka') break; { const r = d6(); log(s, `Trappola! Tiro ${r}.`, p.id); if (r <= 2) damageHero(s, p, 1, room); } break;
    default: break;
  }
}

function exitRoom(s, p) {
  const room = p.room;
  if (room.stock) { for (const ids of Object.values(room.stock)) for (const id of ids) s.decks.itemsD.push(id); room.stock = null; }
  if (s.mods && s.mods[room.mod]) delete s.mods[room.mod]; else s.decks.modules.push(room.mod);
  if (p.hero === 'vex' && room.hadCombat && !room.tookDamage[p.id]) spark(s, p, 'nessun graffio');
  p.room = null; p.done++;
  if (p.done >= 3) { p.stage = 'wait'; log(s, `${p.name} raggiunge l'Ascensore.`, p.id); checkElevator(s); }
  else startChoice(s, p);
}

function checkElevator(s) {
  const alive = alivePlayers(s);
  if (!alive.length || !alive.every((x) => x.stage === 'wait')) return;
  for (const p of alive) {
    p.oss = OXYGEN_PER_DECK; p.done = 0;
  }
  s.ponte++;
  if (s.mode === 'versus') { startArena(s); return; }
  if (s.ponte > 3) { startBoss(s); return; }
  log(s, `L'Ascensore sale. Ponte ${['', 'I', 'II', 'III'][s.ponte]}.`);
  for (const p of alive) startChoice(s, p);
}

function endCombatIfClear(s, p, room) {
  if (!room.inCombat || room.enemies.length || s.phase === 'boss') return;
  room.inCombat = false; room.hadCombat = true; room.drones = []; room.hs = {};
  const r = d6() + d6();
  const need = room.lootBonus ? 7 : 9;
  log(s, `Stanza libera! Bottino: ${r} (serve ${need}).`, p.id);
  if (r >= need) drawItem(s, p);
  p.pending = { type: 'reward' };
}

// ---------- boss ----------
function startBoss(s) {
  s.phase = 'boss';
  const room = buildRoom(BOSS_ROOM); room.boss = true;
  const team = alivePlayers(s);
  const n = team.length; const B = BOSSES[s.bossId];
  const pv = Math.round((B.pv + B.pvPer * n * (1 + 0.25 * (n - 1))) * (1 + 0.3 * missionLevel(s))); // in squadra e a ogni missione il Boss è più robusto
  const boss = { uid: uidSeq++, boss: true, bossId: s.bossId, color: 'B', pos: [2, 0], pv, pvMax: pv, skip: false };
  room.enemies.push(boss);
  const cols = n === 1 ? [2] : n === 2 ? [1, 3] : n === 3 ? [1, 2, 3] : [0, 1, 3, 4];
  team.forEach((p, i) => { room.heroPos[p.id] = [cols[i], 4]; p.stage = 'boss'; p.room = null; });
  if (B.ally) spawnEnemy(s, room, B.ally, room.artigli.N, true);
  room.order = team.map((p) => p.id); room.turn = 0; room.inCombat = true; room.team = n;
  s.bossRoom = room;
  log(s, `Il Ponte di comando. Vi attende ${B.name}! ${B.f1}`);
  startHeroTurn(s, findPlayer(s, room.order[0]), room);
}
// ---------- Arena: tutti contro tutti ----------
const ARENA = { id: 'arena', name: 'Arena del Ponte di comando', grid: { X: [[1, 1], [3, 3]], D: [[2, 2]] } };
function startArena(s) {
  s.phase = 'boss'; s.arena = true;
  const room = buildRoom(ARENA); room.boss = true;
  const team = alivePlayers(s);
  const spots = team.length === 2 ? [[0, 4], [4, 0]] : team.length === 3 ? [[0, 4], [4, 4], [2, 0]] : [[0, 4], [4, 4], [4, 0], [0, 0]];
  team.forEach((p, i) => { room.heroPos[p.id] = spots[i] || [2, 4]; p.stage = 'boss'; p.room = null; p.pending = null; p.pv = pvMax(p); p.oss = OXYGEN_PER_DECK; });
  room.order = team.map((p) => p.id); room.turn = 0; room.inCombat = true;
  s.bossRoom = room;
  if (team.length <= 1) { s.phase = 'won'; s.winner = team[0] ? team[0].id : null; log(s, team[0] ? `${team[0].name} è l'unico rimasto: vince l'Arena!` : 'Nessuno è arrivato all\'Arena.'); return; }
  log(s, 'L\'Arena! Tutti contro tutti, a turni. PV pieni per tutti: vince l\'ultimo in piedi.');
  startHeroTurn(s, findPlayer(s, room.order[0]), room);
}
// difesa di un eroe nell'Arena: la Difesa del suo ultimo turno (o la sua Difesa base + 3 se non ha ancora giocato)
export function heroDefense(s, q) {
  const room = s.bossRoom; const t = room && room.hs[q.id];
  return t && t.dif ? t.dif : heroStats(s, q, room).dif + 3;
}
// ogni danno a un rivale costa metà della sua Difesa, per eccesso
export function heroAttackCost(s, p, q) {
  const room = s.bossRoom; const t = room.hs[p.id];
  let c = Math.ceil(heroDefense(s, q) / 2);
  const ar = eqOf(p, 'artigli'); if (ar && !p.weaponOff && t && !t.art) c -= lvOf(ar);
  return Math.max(1, c);
}
export function rivalTargets(s, p) {
  const room = s.bossRoom; if (!s.arena || !room) return [];
  const from = room.heroPos[p.id]; if (!from) return [];
  const g = heroStats(s, p, room).gitt;
  return Object.entries(room.heroPos).filter(([pid, pos]) => pid !== p.id && rng(from, pos) <= g && los(room, from, pos, p.hero === 'kiro' && p.evo)).map(([pid]) => pid);
}
export const arenaAbilityKind = (id) => (['cura', 'rinascita'].includes(id) ? 'heal' : ['razzia', 'saccheggio'].includes(id) ? 'buff' : 'hit');
function arenaAbility(s, p, room, a) {
  const id = heroForm(p).ability.id; const t = room.hs[p.id];
  const kind = arenaAbilityKind(id);
  if (kind === 'heal') { heal(p, p.evo ? 3 : 2); log(s, `${p.name} si cura.`, p.id); return; }
  if (kind === 'buff') { t.att += p.evo ? 3 : 2; log(s, `${p.name}: +${p.evo ? 3 : 2} Attacco.`, p.id); return; }
  const q = findPlayer(s, a.targetHero);
  if (!q || q.ko || !rivalTargets(s, p).includes(q.id)) return 'Scegli un rivale in gittata e in vista.';
  const n = p.evo ? 2 : 1;
  log(s, `${p.name} usa ${heroForm(p).ability.name} su ${q.name}: ${n} ${n > 1 ? 'danni' : 'danno'}.`, p.id);
  p.dealt = (p.dealt || 0) + n;
  damageHero(s, q, n, room);
}
function passBossTurn(s, room) {
  if (s.arena) { nextArenaTurn(s, room); return; }
  room.turn++;
  while (room.turn < room.order.length && findPlayer(s, room.order[room.turn]).ko) room.turn++;
  if (room.turn < room.order.length) { startHeroTurn(s, findPlayer(s, room.order[room.turn]), room); return; }
  monsterPhase(s, room);
  if (s.phase !== 'boss') return;
  const alive = room.order.filter((pid) => !findPlayer(s, pid).ko);
  newRound(s, room, alive);
  if (s.phase !== 'boss') return;
  room.turn = room.order.findIndex((pid) => !findPlayer(s, pid).ko);
  if (room.turn >= 0) startHeroTurn(s, findPlayer(s, room.order[room.turn]), room);
}
function nextArenaTurn(s, room) {
  for (let k = 0; k <= room.order.length; k++) {
    room.turn++;
    if (room.turn >= room.order.length) { room.turn = 0; newRound(s, room, room.order.filter((pid) => !findPlayer(s, pid).ko)); }
    if (s.phase !== 'boss') return;
    const q = findPlayer(s, room.order[room.turn]);
    if (q && !q.ko) { startHeroTurn(s, q, room); return; }
  }
}
function checkBossPhase(s, room) {
  const boss = room.enemies.find((e) => e.boss);
  if (!boss || room.phase2) return;
  if (boss.pv <= Math.floor(boss.pvMax / 2)) { room.phase2 = true; log(s, `FASE 2! ${BOSSES[boss.bossId].f2}`); }
}

// ---------- azioni ----------
function nextMission(s) {
  const last = s.bossId;
  s.mission = (s.mission || 1) + 1; s.ponte = 1; s.bossRoom = null; s.phase = 'explore';
  const ids = Object.keys(BOSSES).filter((b) => b !== last); s.bossId = pick(ids.length ? ids : Object.keys(BOSSES));
  s.soccorsi = Math.max(s.soccorsi, 1);
  for (const p of s.players) { p.pv = pvMax(p); p.oss = OXYGEN_PER_DECK; p.done = 0; p.room = null; p.pending = null; p.ko = false; startChoice(s, p); }
  log(s, `Missione ${s.mission}: una nuova Arca, nemici più forti (Attacco +${missionLevel(s)}). PV pieni e 1 Soccorso pronto.`);
}
export function apply(s, pid, a) {
  const p = findPlayer(s, pid);
  if (p && s.phase === 'mission') {
    if (a.type === 'nextMission') { nextMission(s); return null; }
    if (a.type === 'endRun') { s.phase = 'won'; log(s, `Avventura conclusa alla Missione ${s.mission}.`); return null; }
    return 'Scegli se continuare.';
  }
  if (!p || s.phase === 'lost' || s.phase === 'won') return 'Partita finita.';
  let r;
  try { r = act(s, p, a) || null; } catch (err) { console.error(err); return 'Azione non valida.'; }
  if (s.phase === 'boss' && s.bossRoom) { const room = s.bossRoom; const cur = findPlayer(s, room.order[room.turn]); if (cur && cur.ko) passBossTurn(s, room); }
  for (const q of s.players) trimItems(s, q); // zaino troppo pieno: chiede cosa lasciare appena non c'è un'altra scelta in sospeso
  return r;
}

export function isMyTurn(s, p) {
  if (s.phase !== 'boss') return true;
  const room = s.bossRoom; return room.order[room.turn] === p.id && !p.ko;
}

function act(s, p, a) {
  // con lo zaino pieno puoi anche usare, equipaggiare o scartare per fare posto
  const freeUp = p.pending && p.pending.type === 'drop' && ['use', 'equip', 'discard', 'merge'].includes(a.type);
  if (p.pending && a.type !== 'answer' && !freeUp) return 'Rispondi prima alla scelta in sospeso.';
  if (a.type === 'answer') return answer(s, p, a);
  if (a.type === 'choose') {
    if (p.stage !== 'choose' || !p.choices.includes(a.mod)) return 'Scelta non valida.';
    for (const m of p.choices) if (m !== a.mod) { if (s.mods && s.mods[m]) delete s.mods[m]; else s.decks.modules.push(m); }
    p.choices = [];
    enterModule(s, p, a.mod);
    return;
  }
  if (a.type === 'evolve') {
    if (p.evo) return 'Sei già evoluto.';
    if (p.scint < 4) return 'Servono 4 Scintille per evolverti.';
    if (s.phase === 'boss' && !isMyTurn(s, p)) return 'Aspetta il tuo turno.';
    evolve(s, p); return;
  }
  if (a.type === 'equip') return equip(s, p, a.idx);
  if (a.type === 'merge') return merge(s, p, a.idx);
  if (a.type === 'discard') { const it = p.items[a.idx]; if (!it) return; removeItem(s, p, it); log(s, `${p.name} scarta ${itemName(it.id, lvOf(it))}.`, p.id); return; }
  if (a.type === 'give') {
    const to = findPlayer(s, a.to); const it = p.items[a.idx];
    if (!to || !it || to === p) return 'Non valido.';
    if (p.hero !== 'brann' && !(p.stage === 'wait' && to.stage === 'wait')) return 'Puoi scambiare Reperti solo all\'Ascensore (Brann sempre).';
    p.items.splice(a.idx, 1); it.eq = false; to.items.push(it); trimItems(s, to);
    log(s, `${p.name} dà ${itemName(it.id, lvOf(it))} a ${to.name}.`, p.id); return;
  }
  const room = roomOf(s, p);
  if (!room && a.type === 'use') {
    // nell'Ascensore si possono usare i consumabili che curano o danno ossigeno
    const it = p.items[a.idx]; if (!it) return;
    if (!['stim', 'nano', 'bombola'].includes(it.id)) return 'Questo si usa in una stanza.';
    if (it.id === 'stim') heal(p, 2); else if (it.id === 'nano') heal(p, 99); else p.oss = Math.min(6, p.oss + 3);
    log(s, `${p.name} usa ${ITEMS[it.id].name}.`, p.id); removeItem(s, p, it); return;
  }
  if (!room) return 'Non sei in una stanza.';
  const boss = s.phase === 'boss';
  const combat = inCombat(s, room);
  if (boss && !isMyTurn(s, p) && a.type !== 'use') return 'Non è il tuo turno.';
  if (p.ko) return 'Sei fuori gioco.';
  const t = combat ? room.hs[p.id] : null;
  if (combat && !t) return 'Attendi il tuo turno.';

  // fase Energia
  if (combat && t.phase === 'energy') {
    if (a.type === 'assign') {
      const g = a.asg;
      if (!Array.isArray(g) || g.length !== 3 || [...g].sort().join() !== '0,1,2') return 'Assegna un dado a ogni abilità.';
      t.asg = g; const tot = heroTotals(s, p, room, g);
      t.vel = tot.vel; t.att = tot.att; t.dif = tot.dif; t.phase = 'act';
      log(s, `${p.name}: Velocità ${t.vel}, Attacco ${t.att}, Difesa ${t.dif}${t.net ? ' (Rete −2 Velocità)' : ''}.`, p.id);
      return;
    }
    if (a.type === 'flip') {
      if (p.hero !== 'vex') return 'Solo Vex può girare i dadi.';
      if (t.flips >= (p.evo ? 2 : 1)) return 'Hai già usato Scaltra in questo turno.';
      const i = a.die; if (![0, 1, 2].includes(i)) return 'Dado non valido.';
      const old = t.dice[i]; t.dice[i] = 7 - old; t.flips++;
      log(s, `Scaltra: Vex gira un dado da ${old} a ${t.dice[i]}.`, p.id); return;
    }
    if (a.type === 'reroll') {
      if (a.via === 'occhio') {
        const oc = p.items.find((x) => x.id === 'occhio' && x.eq && !x.ex); if (!oc) return 'Non hai l\'Occhio del Vuoto pronto.';
        removeItem(s, p, oc); rollEnergy(s, p, room, 'Occhio del Vuoto: nuova Energia'); return;
      }
      if (p.hero !== 'strix') return 'Solo Strix può ritirare.';
      const used = room.perCombat['riav' + p.id] || 0;
      if (used >= (p.evo ? 2 : 1)) return 'Riavvolgere già usato in questo scontro.';
      room.perCombat['riav' + p.id] = used + 1; rollEnergy(s, p, room, 'Riavvolgere: nuova Energia'); return;
    }
    if (!['use'].includes(a.type)) return 'Prima assegna i dadi Energia.';
  }
  const spendVel = (n) => { if (!combat) return true; if (t.vel < n) return false; t.vel -= n; return true; };

  if (s.arena) {
    if (a.type === 'attackHero') {
      if (t.phase !== 'act') return 'Prima assegna i dadi Energia.';
      const q = findPlayer(s, a.target);
      if (!q || q.ko || !rivalTargets(s, p).includes(q.id)) return 'Rivale fuori gittata o non in vista.';
      const cost = heroAttackCost(s, p, q);
      if (t.att < cost) return `Servono ${cost} punti Attacco.`;
      t.att -= cost; if (eqOf(p, 'artigli')) t.art = true;
      log(s, `${p.name} colpisce ${q.name} (Difesa ${heroDefense(s, q)}): 1 danno.`, p.id);
      p.dealt = (p.dealt || 0) + 1;
      damageHero(s, q, 1, room);
      return;
    }
    if (a.type === 'ability') {
      if (t.phase !== 'act') return 'Prima assegna i dadi Energia.';
      if (t.ability) return 'Abilità già usata in questo turno.';
      const err = arenaAbility(s, p, room, a); if (err) return err;
      t.ability = true; spendOss(s, p, 1); return;
    }
    if (a.type === 'use' && p.items[a.idx] && p.items[a.idx].id === 'granata') return 'Nell\'Arena la Granata non si può usare.';
    if (['attack', 'exit'].includes(a.type)) return 'Nell\'Arena si colpiscono i rivali.';
  }
  switch (a.type) {
    case 'move': {
      const r = reachable(s, p, room, combat ? t.vel : null);
      const cost = r[K(a.to)];
      if (cost == null) return combat ? 'Velocità insufficiente o casella non raggiungibile.' : 'Casella non raggiungibile.';
      spendVel(cost); room.heroPos[p.id] = a.to;
      enterCell(s, p, room, a.to);
      break;
    }
    case 'attack': {
      if (!combat) return 'Nessun nemico.';
      const e = room.enemies.find((x) => x.uid === a.target); if (!e) return 'Bersaglio non valido.';
      if (!attackTargets(s, p).includes(e.uid)) return 'Fuori gittata o senza linea di vista.';
      const cost = attackCost(s, p, room, e);
      if (t.att < cost) return `Servono ${cost} punti Attacco.`;
      t.att -= cost; if (hasEq(p, 'artigli') && !p.weaponOff) t.art = true;
      const from = room.heroPos[p.id];
      log(s, `${p.name} spende ${cost} Attacco contro ${edef(e).name.split(',')[0]}.`, p.id);
      reflect(s, room, p, e);
      damageEnemy(s, room, e, 1, p, rng(from, e.pos) >= 6 ? 'ranged' : null);
      break;
    }
    case 'ability': {
      const f = heroForm(p); const id = f.ability.id;
      const free = ['cura', 'rinascita'].includes(id);
      if (!combat && !free) return 'Questa abilità si usa solo negli scontri.';
      if (combat && t.ability) return 'Abilità già usata in questo turno.';
      if (!combat && room.flags['freeAbil' + p.id]) return 'Già usata in questo Modulo.';
      const err = ability(s, p, room, id, a);
      if (err) return err;
      if (combat) t.ability = true; else room.flags['freeAbil' + p.id] = true;
      spendOss(s, p, 1);
      break;
    }
    case 'use': {
      const it = p.items[a.idx]; if (!it) return;
      const def = ITEMS[it.id]; if (def.type !== 'consumabile') return 'Non è un consumabile.';
      if (it.id === 'granata') {
        if (!combat) return 'Nessun nemico.';
        if (t.phase !== 'act') return 'Prima assegna i dadi Energia.';
        const e = room.enemies.find((x) => x.uid === a.target);
        if (!e || dist(room.heroPos[p.id], e.pos) > 3) return 'Scegli un nemico entro 3 caselle.';
        log(s, `${p.name} lancia una Granata sonica!`, p.id);
        const hits = room.enemies.filter((x) => x === e || dist(x.pos, e.pos) <= 1);
        for (const x of hits) hit(s, room, p, x, !x.boss && ENEMIES[x.type].fam === 'Cristallidi' ? 2 : 1);
      } else if (it.id === 'siero') {
        if (!combat || t.phase !== 'act') return 'Usalo dopo aver assegnato i dadi, durante uno scontro.';
        t.att += 3;
      } else if (it.id === 'stim') heal(p, 2);
      else if (it.id === 'nano') heal(p, 99);
      else if (it.id === 'bombola') p.oss = Math.min(6, p.oss + 3);
      if (it.id !== 'granata') log(s, `${p.name} usa ${def.name}.`, p.id);
      removeItem(s, p, it);
      break;
    }
    case 'shop': return shop(s, p, room, a);
    case 'end': {
      if (!combat) return;
      t.phase = 'done';
      if (boss) { passBossTurn(s, room); return; }
      monsterPhase(s, room);
      if (s.phase === 'lost') return;
      newRound(s, room, [p.id]);
      if (room.inCombat && room.enemies.length && !p.ko) startHeroTurn(s, p, room);
      break;
    }
    case 'exit': {
      if (boss) return;
      if (room.inCombat) return 'Ci sono ancora nemici.';
      exitRoom(s, p); return;
    }
    default: return 'Azione sconosciuta.';
  }
  endCombatIfClear(s, p, room);
}
export function attackCost(s, p, room, e) {
  const t = room.hs[p.id];
  let c = enemyStats(s, room, e).dif;
  const ar = eqOf(p, 'artigli'); if (ar && !p.weaponOff && t && !t.art) c -= lvOf(ar);
  return Math.max(1, c);
}

function answer(s, p, a) {
  const pd = p.pending; if (!pd) return;
  const room = roomOf(s, p);
  if (pd.type === 'reward') {
    const f0 = heroForm(p); const allMax = ['vel', 'att', 'dif', 'gitt'].every((k) => f0[k] + p.up[k] >= statCap(p, k));
    if (a.heal) { p.pv = pvMax(p); log(s, `${p.name} si cura completamente.`, p.id); }
    else if (a.spark) {
      // con tutte le statistiche già a 5 la ricompensa diventa una Scintilla
      if (!allMax || p.evo) return 'Puoi prendere la Scintilla solo con tutte le statistiche al massimo.';
      spark(s, p, 'ricompensa della stanza', true);
    }
    else if (['vel', 'att', 'dif', 'gitt'].includes(a.stat)) {
      const f = heroForm(p);
      if (f[a.stat] + p.up[a.stat] >= statCap(p, a.stat)) return 'Questa abilità è già al massimo (5). Evolvi l\'eroe per superare il limite.';
      p.up[a.stat]++;
      log(s, `${p.name} potenzia ${{ vel: 'Velocità', att: 'Attacco', dif: 'Difesa', gitt: 'Gittata' }[a.stat]} (+1).`, p.id);
    } else return 'Scegli un potenziamento o la cura.';
    p.pending = null; return;
  }
  if (pd.type === 'altare') {
    delete room.objects[K(pd.cell)];
    p.pending = null;
    if (a.yes) { log(s, `${p.name} offre 2 PV all'Altare.`, p.id); damageHero(s, p, 2, room); if (s.phase !== 'lost') spark(s, p, 'Altare', true); }
    return;
  }
  if (pd.type === 'drop') {
    const it = p.items[a.idx];
    if (!it || isKey(it)) return 'Scegli il Reperto da lasciare.';
    removeItem(s, p, it); log(s, `Zaino pieno: ${p.name} lascia ${itemName(it.id, lvOf(it))}.`, p.id);
    p.pending = null; trimItems(s, p); return;
  }
  if (pd.type === 'shopItem') {
    if (a.pick != null) {
      const id = pd.options[a.pick]; const cost = Math.max(1, ITEMS[id].value - (p.hero === 'brann' ? 1 : 0));
      if (p.px < cost) return 'PX insufficienti.';
      p.px -= cost; p.items.push({ id, eq: false, ex: false });
      const stock = room && room.stock && room.stock[pd.cell];
      if (stock) { const j = stock.indexOf(id); if (j >= 0) stock.splice(j, 1); }
      log(s, `${p.name} compra ${ITEMS[id].name} per ${cost} PX.`, p.id);
    }
  }
  p.pending = null;
  trimItems(s, p);
}

const SHOP_SIZE = 5;
function shop(s, p, room, a) {
  if (room.objects[K(room.heroPos[p.id])] !== 'M' || room.inCombat) return 'Il Mercante non è qui.';
  if (a.what === 'heal') { if (p.px < 1) return 'PX insufficienti.'; p.px--; heal(p, 2); log(s, `${p.name} si cura dal Mercante.`, p.id); }
  else if (a.what === 'oss') { if (p.px < 1) return 'PX insufficienti.'; p.px--; p.oss = Math.min(6, p.oss + 2); log(s, `${p.name} compra Ossigeno.`, p.id); }
  else if (a.what === 'item') {
    const cell = K(room.heroPos[p.id]);
    room.stock = room.stock || {};
    if (!room.stock[cell]) {
      const opts = []; for (let i = 0; i < 14 && opts.length < SHOP_SIZE; i++) { const id = drawFrom(s, 'items', 'itemsD'); if (!id) break; if (id === 'esca') { s.decks.itemsD.push(id); continue; } opts.push(id); }
      room.stock[cell] = opts;
    }
    if (!room.stock[cell].length) return 'Il Mercante ha venduto tutto.';
    p.pending = { type: 'shopItem', cell, options: room.stock[cell].slice() };
  } else if (a.what === 'sell') { const it = p.items[a.idx]; if (!it) return; removeItem(s, p, it); gainPx(s, p, 1); log(s, `${p.name} vende ${itemName(it.id, lvOf(it))}.`, p.id); }
}

function merge(s, p, idx) {
  const j = mergeTwin(p, idx); if (j < 0) return 'Serve un altro Reperto uguale, dello stesso livello (massimo livello II).';
  const a = p.items[idx], b = p.items[j];
  const keep = b.eq ? b : a, gone = keep === a ? b : a;
  keep.lv = lvOf(a) + 1; keep.ex = false;
  p.items.splice(p.items.indexOf(gone), 1);
  log(s, `${p.name} fonde due ${ITEMS[a.id].name}: ora ha ${itemName(a.id, keep.lv)} (${itemText(a.id, keep.lv)})`, p.id);
}
function equip(s, p, idx) {
  const it = p.items[idx]; if (!it) return;
  const ty = ITEMS[it.id].type; if (!['arma', 'corazza', 'artefatto'].includes(ty)) return 'Non si equipaggia.';
  for (const x of p.items) if (x.eq && ITEMS[x.id].type === ty) x.eq = false;
  it.eq = true; trimItems(s, p);
  log(s, `${p.name} equipaggia ${itemName(it.id, lvOf(it))}.`, p.id);
}

// ---------- abilità (1 per turno, costano 1 Ossigeno, non costano Velocità né Attacco) ----------
function ability(s, p, room, id, a) {
  const from = room.heroPos[p.id];
  const enemies = () => [...room.enemies];
  const st = heroStats(s, p, room);
  switch (id) {
    case 'zampata': {
      const t = enemies().filter((e) => dist(e.pos, from) <= 1); if (!t.length) return 'Nessun nemico adiacente.';
      log(s, `${p.name} usa Zampata!`, p.id); for (const e of t.sort((x, y) => x.pv - y.pv).slice(0, 2)) hit(s, room, p, e); return;
    }
    case 'terremoto': {
      const t = enemies().filter((e) => dist(e.pos, from) <= 2); if (!t.length) return 'Nessun nemico entro 2 caselle.';
      log(s, `${p.name} scatena il Terremoto!`, p.id);
      for (const e of t) {
        const r = hit(s, room, p, e);
        if (!r.killed && room.enemies.includes(e) && !e.boss && !ENEMIES[e.type].immovable) { const np = [e.pos[0] + Math.sign(e.pos[0] - from[0]), e.pos[1] + Math.sign(e.pos[1] - from[1])]; if (freeCell(room, np)) e.pos = np; }
      }
      return;
    }
    case 'carica': {
      const to = a.cell; if (!to) return 'Scegli la casella d\'arrivo.';
      const dx = to[0] - from[0], dy = to[1] - from[1];
      const len = Math.max(Math.abs(dx), Math.abs(dy)); const max = p.evo ? 5 : 4;
      if (!len || len > max || (dx && dy && Math.abs(dx) !== Math.abs(dy))) return `Linea retta fino a ${max} caselle.`;
      if (!freeCell(room, to)) return 'La casella d\'arrivo deve essere libera.';
      const sx = Math.sign(dx), sy = Math.sign(dy); const passed = [];
      for (let i = 1; i < len; i++) {
        const c = [from[0] + sx * i, from[1] + sy * i];
        if (blockedTerrain(room, c)) return 'Un ostacolo blocca la Carica.';
        const f = figureAt(room, c); if (f && f.kind === 'enemy') passed.push(f.e);
      }
      log(s, `${p.name} carica!`, p.id);
      room.heroPos[p.id] = to; let kills = 0;
      for (const e of passed) { const r = hit(s, room, p, e, p.evo ? 2 : 1); if (r.killed) kills++; else if (p.evo && room.enemies.includes(e)) e.skip = true; }
      if (kills >= 2) spark(s, p, 'doppio abbattimento');
      enterCell(s, p, room, to); return;
    }
    case 'inganno': case 'illusione': {
      const [c1, c2] = a.cells || []; if (!c1 || !c2) return 'Scegli due figure.';
      const f1 = figureAt(room, c1), f2 = figureAt(room, c2); if (!f1 || !f2 || eq(c1, c2)) return 'Servono due figure.';
      if (id === 'inganno' && (dist(c1, from) > 3 || dist(c2, from) > 3)) return 'Entro 3 caselle.';
      for (const f of [f1, f2]) if (f.kind === 'enemy' && (f.e.boss || ENEMIES[f.e.type].immovable)) return 'Questa figura non si può spostare.';
      const setPos = (f, c) => { if (f.kind === 'hero') room.heroPos[f.id] = c; else if (f.kind === 'enemy') f.e.pos = c; else f.d.pos = c; };
      setPos(f1, c2); setPos(f2, c1);
      log(s, `${p.name}: ${id === 'inganno' ? 'Inganno' : 'Illusione'}! Due figure si scambiano di posto.`, p.id);
      if (id === 'illusione') { const me = room.heroPos[p.id]; const t = room.enemies.filter((e) => dist(e.pos, me) <= 1).sort((x, y) => x.pv - y.pv)[0]; if (t) hit(s, room, p, t); }
      return;
    }
    case 'mira': {
      const e = room.enemies.find((x) => x.uid === a.target);
      if (!e || rng(from, e.pos) > st.gitt || !los(room, from, e.pos)) return 'Bersaglio non valido.';
      log(s, `${p.name} prende la mira…`, p.id); hit(s, room, p, e, 1, rng(from, e.pos) >= 6 ? 'ranged' : null); return;
    }
    case 'perforante': {
      const e = room.enemies.find((x) => x.uid === a.target);
      if (!e || rng(from, e.pos) > st.gitt) return 'Bersaglio non valido.';
      const dx = e.pos[0] - from[0], dy = e.pos[1] - from[1]; const line = [];
      for (let i = 1; i <= 40; i++) { const tt = i / 8; const c = [Math.round(from[0] + dx * tt), Math.round(from[1] + dy * tt)]; if (!inGrid(c)) break; if (!line.some((x) => eq(x, c))) line.push(c); }
      const victims = room.enemies.filter((x) => line.some((c) => eq(c, x.pos)) && rng(from, x.pos) <= st.gitt);
      log(s, `${p.name}: Colpo perforante!`, p.id);
      for (const v of victims) hit(s, room, p, v, 1, rng(from, v.pos) >= 6 ? 'ranged' : null);
      return;
    }
    case 'tempesta': {
      const e = room.enemies.find((x) => x.uid === a.target);
      if (!e || rng(from, e.pos) > st.gitt || !los(room, from, e.pos)) return 'Scegli un nemico in gittata e in vista.';
      const t = room.enemies.filter((x) => x === e || dist(x.pos, e.pos) <= 1);
      log(s, `${p.name} evoca la Tempesta d'Etere!`, p.id);
      for (const x of t) hit(s, room, p, x);
      if (t.length >= 2) spark(s, p, 'tempesta'); return;
    }
    case 'supernova': {
      const t = enemies().filter((e) => dist(e.pos, from) <= 2); if (!t.length) return 'Nessun nemico entro 2 caselle.';
      log(s, `${p.name}: Supernova!`, p.id); for (const e of t) hit(s, room, p, e); return;
    }
    case 'cura': {
      const tgt = findPlayer(s, a.to || p.id); if (!tgt || tgt.ko) return 'Bersaglio non valido.';
      if (tgt.pv >= pvMax(tgt)) return `${tgt.name} ha già tutti i PV.`;
      const low = tgt.pv <= 2; heal(tgt, 2); log(s, `${p.name} cura ${tgt.name}: +2 PV.`, p.id);
      if (low) spark(s, p, 'cura d\'emergenza'); return;
    }
    case 'rinascita': {
      if (s.solo) heal(p, 3); else for (const x of s.players) if (!x.ko) heal(x, 2);
      log(s, `${p.name}: Rinascita! La squadra si rimette in piedi.`, p.id); return;
    }
    case 'drone': {
      const c = a.cell; if (!c) return 'Scegli una casella per il drone.';
      const max = p.evo ? 2 : 1; const mine = room.drones.filter((d) => d.owner === p.id);
      if (!freeCell(room, c)) return 'Casella occupata.';
      if (mine.length < max && dist(c, from) <= 2) {
        room.drones.push({ uid: uidSeq++, owner: p.id, pos: c, hp: p.evo ? 2 : 1 }); log(s, `${p.name} schiera un drone.`, p.id);
      } else {
        const moved = mine.filter((d) => dist(d.pos, c) <= 3).sort((x, y) => dist(x.pos, c) - dist(y.pos, c))[0];
        if (!moved) return mine.length < max ? 'Schiera il drone entro 2 caselle da te.' : 'Il drone si sposta al massimo di 3 caselle.';
        moved.pos = c; log(s, `${p.name} sposta il drone.`, p.id);
      }
      for (const d of room.drones.filter((x) => x.owner === p.id)) {
        const tg = room.enemies.filter((e) => dist(e.pos, d.pos) <= 1).sort((x, y) => x.pv - y.pv)[0];
        if (tg) hit(s, room, p, tg, 1, 'drone');
      }
      return;
    }
    case 'razzia': case 'saccheggio': {
      const tt = room.hs[p.id]; if (!tt || tt.phase !== 'act') return 'Prima assegna i dadi Energia.';
      tt.att += id === 'saccheggio' ? 3 : 2;
      log(s, `${p.name}: ${id === 'saccheggio' ? 'Saccheggio' : 'Razzia'}! +${id === 'saccheggio' ? 3 : 2} Attacco.`, p.id);
      if (!room.perCombat['razzia' + p.id]) { room.perCombat['razzia' + p.id] = true; drawItem(s, p); }
      return;
    }
    default: return 'Abilità sconosciuta.';
  }
}

// ---------- informazioni per l'interfaccia ----------
export function attackTargets(s, p) {
  const room = roomOf(s, p); if (!room) return [];
  const st = heroStats(s, p, room); const from = room.heroPos[p.id]; if (!from) return [];
  return room.enemies.filter((e) => rng(from, e.pos) <= st.gitt && los(room, from, e.pos, p.hero === 'kiro' && p.evo)
    && !(e.boss && s.bossId === 'sssyra' && room.phase2 && rng(from, e.pos) > 3)).map((e) => e.uid);
}

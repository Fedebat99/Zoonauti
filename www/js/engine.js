// Zoonauti – motore di gioco (eseguito dall'host; lo stato è JSON serializzabile)
import { HEROES, ENEMIES, MINOR_DECK, ELITE_DECK, BOSSES, MODULES, BOSS_ROOM, ITEMS, ITEM_DECK, ALARMS, OXYGEN_PER_DECK } from './data.js';

// ---------- utilità ----------
export const d6 = () => 1 + Math.floor(Math.random() * 6);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const K = (p) => p[0] + ',' + p[1];
export const dist = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
const eq = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
const inGrid = (p) => p[0] >= 0 && p[0] < 5 && p[1] >= 0 && p[1] < 5;
const NEI = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
const neighbors = (p) => NEI.map((d) => [p[0] + d[0], p[1] + d[1]]).filter(inGrid);
const COLOR_ORDER = ['B', 'R', 'N', 'G', 'O1', 'O2'];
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

// ---------- creazione partita ----------
export function newGame(list) {
  const s = {
    phase: 'explore', ponte: 1, seq: 0, log: [], players: [],
    decks: {
      modules: shuffle(MODULES.map((m) => m.id)), minor: shuffle([...MINOR_DECK]), elite: shuffle([...ELITE_DECK]),
      items: shuffle([...ITEM_DECK]), alarms: shuffle(ALARMS.map((a) => a.id)),
      minorD: [], eliteD: [], itemsD: [], alarmsD: [],
    },
    bossId: pick(Object.keys(BOSSES)), bossRoom: null, solo: list.length === 1, soccorsi: [1, 3, 5, 8][list.length - 1],
  };
  for (const e of list) {
    const f = HEROES[e.hero].base;
    s.players.push({ id: e.id, name: e.name, hero: e.hero, evo: false, pv: f.pv, px: 0, lvl2: false, oss: OXYGEN_PER_DECK,
      scint: 1, items: [], soccorsoUsed: false, stage: 'choose', choices: [], room: null, done: 0, ambush: 0, peek: 0,
      pending: null, sparkMod: false, pxMod: 0, ko: false });
  }
  log(s, 'Gli Zoonauti salgono a bordo dell\'Arca. Ponte I.');
  for (const p of s.players) { drawItem(s, p, true); startChoice(s, p); }
  return s;
}

// ---------- mazzi ----------
function drawFrom(s, deck, disc) {
  if (!s.decks[deck].length) { s.decks[deck] = shuffle(s.decks[disc]); s.decks[disc] = []; }
  return s.decks[deck].shift();
}

// ---------- statistiche eroe ----------
export function heroStats(s, p, room) {
  const f = heroForm(p);
  const st = { att: f.att + (p.lvl2 ? 1 : 0), dan: f.dan, dif: f.dif, mov: f.mov, gitt: f.gitt, flying: !!f.flying, jumper: !!f.jumper };
  for (const it of p.items) {
    if (!it.eq) continue;
    if (it.id === 'lama' && !p.weaponOff) st.dan += 1;
    if (it.id === 'blaster' && !p.weaponOff) st.gitt = Math.max(st.gitt, 3);
    if (it.id === 'eso') st.dif += 1;
    if (it.id === 'jetpack') { st.mov += 1; st.flying = true; }
  }
  if (room) {
    if (room.flags.siero && room.flags.siero[p.id]) st.att += 2;
    const pos = room.heroPos[p.id];
    if (pos && room.enemies.some((e) => e.type === 'teriomorfo' && dist(e.pos, pos) <= 1)) st.att -= 1;
    if (room.flags.blackout) st.gitt = Math.min(st.gitt, 2);
    if (room.rangeBonus) st.gitt += 1;
    if (s.phase === 'boss' && s.bossId === 'zoonauta' && room.phase2 && !p.evo) st.dif -= 1;
  }
  return st;
}
const hasEq = (p, id) => p.items.some((it) => it.eq && it.id === id && !it.ex);

// ---------- stanza ----------
function buildRoom(mod) {
  const room = { mod: mod.id, name: mod.name, terrain: {}, objects: {}, artigli: {}, enemies: [], drones: [], heroPos: {},
    round: 1, actions: 2, abilityUsed: {}, flags: {}, perCombat: {}, tookDamage: {}, lootBonus: !!mod.lootBonus,
    crystalDif: !!mod.crystalDif, rangeBonus: !!mod.rangeBonus, usedTerminals: {} };
  for (const [sym, cells] of Object.entries(mod.grid)) {
    for (const c of cells) {
      if ('XDVW'.includes(sym)) room.terrain[K(c)] = sym;
      else if ('RNG'.includes(sym)) room.artigli[sym] = c;
      else room.objects[K(c)] = sym;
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

export function los(room, a, b, ignoreFigures = false) {
  if (dist(a, b) <= 1) return true;
  const steps = 40;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = a[0] + 0.5 + (b[0] - a[0]) * t, y = a[1] + 0.5 + (b[1] - a[1]) * t;
    const c = [Math.floor(x), Math.floor(y)];
    if (eq(c, a) || eq(c, b)) continue;
    if (blockedTerrain(room, c)) return false;
    if (!ignoreFigures && figureAt(room, c)) return false;
  }
  return true;
}

// raggiungibilità per un eroe: mappa K -> costo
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
    for (const n of neighbors(c)) {
      const terr = room.terrain[K(n)];
      if ((terr === 'X' || terr === 'W') && !pass) continue;
      const fig = figureAt(room, n);
      if (fig && fig.kind === 'enemy' && !pass) continue;
      const step = terr === 'D' && !st.flying && !rakka ? 2 : 1;
      const nc = cost + step;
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
function enemyDif(s, room, e) {
  if (e.boss) {
    const b = BOSSES[e.bossId];
    return b.dif + (e.bossId === 'regina' && room.phase2 ? 1 : 0);
  }
  const d = ENEMIES[e.type];
  let dif = d.dif;
  if (d.tamer && room.enemies.some((x) => x.type === 'segugio' && x.tamedBy === e.uid)) dif += 1;
  if (room.crystalDif && d.fam === 'Cristallidi') dif += 1;
  return dif;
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
  const e = { uid: uidSeq++, type, color, pos, pv: d.pv, pvMax: d.pv, skip: false };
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
const tierFor = (s, color) => (s.ponte === 1 ? 'minor' : s.ponte === 2 ? (color === 'R' ? 'elite' : 'minor') : (color === 'G' ? 'minor' : 'elite'));

// ---------- oggetti e Reperti ----------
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
      if (e) { room.inCombat = true; log(s, 'Compare un Trappolatore!', p.id); }
    }
    return drawItem(s, p, silent, depth + 1);
  }
  const entry = { id, eq: false, ex: false };
  if (['arma', 'corazza', 'artefatto'].includes(it.type) && !p.items.some((x) => x.eq && ITEMS[x.id].type === it.type)) entry.eq = true;
  p.items.push(entry);
  trimItems(s, p);
  if (!silent) log(s, `${p.name} trova: ${it.name}.`, p.id);
}
function trimItems(s, p) {
  let loose = p.items.filter((x) => !x.eq);
  while (loose.length > 2) {
    loose.sort((a, b) => ITEMS[a.id].value - ITEMS[b.id].value);
    const drop = loose[0];
    p.items.splice(p.items.indexOf(drop), 1);
    s.decks.itemsD.push(drop.id);
    log(s, `Zaino pieno: ${p.name} lascia ${ITEMS[drop.id].name}.`, p.id);
    loose = p.items.filter((x) => !x.eq);
  }
}
function removeItem(s, p, entry) { p.items.splice(p.items.indexOf(entry), 1); s.decks.itemsD.push(entry.id); }

// ---------- risorse eroe ----------
function heal(p, n) { p.pv = Math.min(pvMax(p), p.pv + n); }
function gainPx(s, p, n) {
  p.px = Math.min(6, p.px + n); p.pxMod += n;
  if (!p.lvl2 && p.px >= 5) { p.lvl2 = true; log(s, `${p.name} sale al Livello 2: +1 Att!`, p.id); }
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
  if (p.scint >= 4) evolve(s, p);
}
function evolve(s, p) {
  p.evo = true; p.pv = pvMax(p);
  if (p.hero === 'pell') { s.soccorsi++; log(s, 'La Lepre Lunare dona alla squadra un Soccorso in più.', p.id); }
  log(s, `✦ ${HEROES[p.hero].name} si evolve in ${HEROES[p.hero].evo.name}!`, p.id);
}
function contagio(s, p) {
  if (p.evo) return 1;
  if (p.scint > 1) { p.scint--; log(s, `Contagio: ${p.name} perde una Scintilla.`, p.id); }
  return 0;
}
function damageHero(s, p, n, room) {
  if (n <= 0 || s.phase === 'lost' || s.phase === 'won') return;
  p.pv -= n;
  if (room) room.tookDamage[p.id] = true;
  if (p.pv > 0) return;
  const cr = p.items.find((x) => x.id === 'cristallo' && x.eq);
  if (cr) { removeItem(s, p, cr); p.pv = 1; log(s, `Il Cristallo dei Precursori salva ${p.name}!`, p.id); return; }
  if (s.soccorsi > 0) {
    s.soccorsi--; p.pv = 2;
    log(s, `SOCCORSO! ${p.name} si rialza con 2 PV. Soccorsi rimasti: ${s.soccorsi}.`, p.id);
    return;
  }
  p.pv = 0; p.ko = true; s.phase = 'lost';
  log(s, `${p.name} è KO e non ci sono più Soccorsi. La missione è fallita.`, p.id);
}

// ---------- tiri ----------
function roll(fixedSix) { return [fixedSix ? 6 : d6(), d6()]; }
const isHit = (dice, total, dif) => (dice[0] === 6 && dice[1] === 6) || (!(dice[0] === 1 && dice[1] === 1) && total >= dif);

function heroAttack(s, room, p, e, o = {}) {
  const st = heroStats(s, p, room);
  const att = (o.attOverride != null ? o.attOverride : st.att) + (o.bonus || 0);
  const dif = enemyDif(s, room, e);
  let dice = roll(o.fixedSix);
  let total = dice[0] + dice[1] + att;
  let hit = isHit(dice, total, dif);
  let note = '';
  if (!hit && p.hero === 'vex' && !room.flags['scaltra' + p.id]) {
    for (const i of [0, 1]) {
      const nd = [...dice]; nd[i] = 7 - nd[i];
      if (isHit(nd, nd[0] + nd[1] + att, dif)) { dice = nd; total = nd[0] + nd[1] + att; hit = true; room.flags['scaltra' + p.id] = true; note = ' (Scaltra)'; break; }
    }
  }
  const dbl = dice[0] === dice[1];
  const name = e.boss ? BOSSES[e.bossId].name : ENEMIES[e.type].name;
  if (!hit) {
    log(s, `${p.name} → ${name}: ${dice[0]}+${dice[1]}+${att}=${total} contro Dif ${dif}: mancato${note}.`, p.id);
    if (!e.boss && ENEMIES[e.type].mirror) { log(s, 'Riflesso: 1 danno.', p.id); damageHero(s, p, 1, room); }
    return { hit: false, killed: false };
  }
  let dmg = (o.danOverride != null ? o.danOverride : st.dan) + (o.danBonus || 0);
  if (dbl) dmg += hasEq(p, 'artigli') && !p.weaponOff && !o.noWeapon ? 2 : 1;
  log(s, `${p.name} → ${name}: ${dice[0]}+${dice[1]}+${att}=${total} contro Dif ${dif}: colpito${dbl ? ' (doppio)' : ''}${note}, ${dmg} danni.`, p.id);
  const killed = damageEnemy(s, room, e, dmg, p, o.source);
  return { hit: true, killed };
}

function damageEnemy(s, room, e, dmg, p, source) {
  e.pv -= dmg;
  if (e.boss) { checkBossPhase(s, room); if (e.pv <= 0) { s.phase = 'won'; log(s, `${BOSSES[e.bossId].name} è sconfitto! L'Arca è vostra!`); } return e.pv <= 0; }
  if (e.pv > 0) return false;
  room.enemies.splice(room.enemies.indexOf(e), 1);
  const d = ENEMIES[e.type];
  s.decks[d.tier === 'elite' ? 'eliteD' : 'minorD'].push(e.type);
  log(s, `${d.name} è sconfitto.`, p && p.id);
  if (p) {
    gainPx(s, p, d.px + (p.hero === 'brann' && p.evo ? 1 : 0));
    if (p.hero === 'kiro' && source === 'ranged') spark(s, p, 'colpo da lontano');
    if (p.hero === 'gekk' && source === 'drone') spark(s, p, 'il drone colpisce');
  }
  return true;
}

// ---------- attacchi dei nemici ----------
function enemyAttack(s, room, e, target) {
  const B = e.boss ? BOSSES[e.bossId] : null;
  const d = e.boss ? B : ENEMIES[e.type];
  let att = d.att;
  if (!e.boss && e.type === 'prisma' && room.enemies.some((x) => x !== e && !x.boss && ENEMIES[x.type].fam === 'Cristallidi' && dist(x.pos, e.pos) <= 1)) att += 1;
  if (room.flags.richiamo && d.fam === 'Venatori') att += 1;
  const name = e.boss ? B.name : d.name;
  if (target.kind === 'drone') {
    const dr = target.d; const dice = roll(); const total = dice[0] + dice[1] + att;
    if (isHit(dice, total, dr.dif)) {
      dr.hp -= d.dan; log(s, `${name} colpisce un drone.`);
      if (dr.hp <= 0) { room.drones.splice(room.drones.indexOf(dr), 1); log(s, 'Il drone è distrutto.'); }
    }
    return;
  }
  const p = findPlayer(s, target.id);
  const st = heroStats(s, p, room);
  let dice = roll(); let total = dice[0] + dice[1] + att; let hit = isHit(dice, total, st.dif);
  const pc = room.perCombat;
  if (hit && p.hero === 'strix' && (pc['riav' + p.id] || 0) < (p.evo ? 2 : 1)) {
    pc['riav' + p.id] = (pc['riav' + p.id] || 0) + 1;
    log(s, `Strix riavvolge il tempo: ${name} ritira.`, p.id);
    dice = roll(); total = dice[0] + dice[1] + att; hit = isHit(dice, total, st.dif);
  }
  if (hit && p.hero === 'vex' && p.evo && !room.flags['scaltraD' + p.id]) {
    const i = dice[0] >= dice[1] ? 0 : 1; const nd = [...dice]; nd[i] = 7 - nd[i];
    if (!isHit(nd, nd[0] + nd[1] + att, st.dif)) { dice = nd; total = nd[0] + nd[1] + att; hit = false; room.flags['scaltraD' + p.id] = true; log(s, 'Vex inganna il colpo (Scaltra).', p.id); }
  }
  if (hit) { const oc = p.items.find((x) => x.id === 'occhio' && x.eq && !x.ex); if (oc) { oc.ex = true; log(s, 'Occhio del Vuoto: il nemico ritira.', p.id); dice = roll(); total = dice[0] + dice[1] + att; hit = isHit(dice, total, st.dif); } }
  room.attackedCount[p.id] = (room.attackedCount[p.id] || 0) + 1;
  if (!hit) { log(s, `${name} → ${p.name}: ${dice[0]}+${dice[1]}+${att}=${total} contro Dif ${st.dif}: mancato.`, p.id); return; }
  if (p.hero === 'ursa') {
    const keyU = p.evo ? 'ursaR' + p.id : null;
    if (p.evo ? !room.flags[keyU] : !pc['ursa' + p.id]) {
      if (p.evo) room.flags[keyU] = true; else pc['ursa' + p.id] = true;
      log(s, `${name} colpisce, ma la Pelle di quercia annulla il colpo.`, p.id); return;
    }
  }
  const sc = p.items.find((x) => x.id === 'scudo' && x.eq && !x.ex);
  if (sc) { sc.ex = true; log(s, `${name} colpisce, ma lo Scudo energetico assorbe il colpo.`, p.id); return; }
  const dbl = dice[0] === dice[1];
  let dmg = d.dan + (e.boss && e.bossId === 'vharok' && room.phase2 ? 1 : 0) + (dbl ? (d.trofeo ? 2 : 1) : 0);
  if (d.contagio) dmg += contagio(s, p);
  if (d.push && p.hero !== 'rakka') {
    const pos = room.heroPos[p.id]; const dir = [Math.sign(pos[0] - e.pos[0]), Math.sign(pos[1] - e.pos[1])];
    const np = [pos[0] + dir[0], pos[1] + dir[1]];
    if (freeCell(room, np)) room.heroPos[p.id] = np; else dmg += 1;
  }
  if (d.net && p.hero !== 'rakka') room.flags['net' + p.id] = 'pending';
  log(s, `${name} → ${p.name}: ${dice[0]}+${dice[1]}+${att}=${total} contro Dif ${st.dif}: colpito${dbl ? ' (doppio)' : ''}, ${dmg} danni.`, p.id);
  damageHero(s, p, dmg, room);
}

function enemyReach(room, e) {
  const d = e.boss ? BOSSES[e.bossId] : ENEMIES[e.type];
  let g = d.gitt;
  if (e.boss && e.bossId === 'zoonauta' && room.phase2) g = 3;
  if (room.flags.blackout) g = Math.min(g, 2);
  if (room.rangeBonus) g += 1;
  return g;
}
function targetsOf(s, room) {
  const t = [];
  for (const [pid, pos] of Object.entries(room.heroPos)) { const p = findPlayer(s, pid); if (p && !p.ko) t.push({ kind: 'hero', id: pid, pos, pv: p.pv }); }
  for (const d of room.drones) t.push({ kind: 'drone', d, pos: d.pos, pv: d.hp });
  return t;
}
const canHit = (room, e, from, t) => dist(from, t.pos) <= enemyReach(room, e) && los(room, from, t.pos);

function enemyMove(s, room, e, target, mov) {
  if (mov <= 0) return;
  const best = { [K(e.pos)]: 0 }; const q = [[e.pos, 0]];
  while (q.length) {
    q.sort((a, b) => a[1] - b[1]);
    const [c, cost] = q.shift();
    for (const n of neighbors(c)) {
      if (blockedTerrain(room, n) || figureAt(room, n)) continue;
      const nc = cost + (room.terrain[K(n)] === 'D' ? 2 : 1);
      if (nc > mov) continue;
      if (best[K(n)] == null || nc < best[K(n)]) { best[K(n)] = nc; q.push([n, nc]); }
    }
  }
  let choice = null; let score = null;
  for (const [k, cost] of Object.entries(best)) {
    const c = k.split(',').map(Number);
    const sc = [canHit(room, e, c, target) ? 0 : 1, dist(c, target.pos), cost];
    if (!score || sc[0] < score[0] || (sc[0] === score[0] && (sc[1] < score[1] || (sc[1] === score[1] && sc[2] < score[2])))) { score = sc; choice = c; }
  }
  if (choice) e.pos = choice;
}

function enemyAct(s, room, e) {
  if (s.phase === 'lost' || s.phase === 'won') return;
  if (e.skip) { e.skip = false; return; }
  const d = ENEMIES[e.type];
  const ts = targetsOf(s, room);
  if (!ts.length) return;
  if (d.sniper) {
    const adj = ts.find((t) => dist(t.pos, e.pos) <= 1);
    if (adj) { const opts = neighbors(e.pos).filter((c) => freeCell(room, c)).sort((a, b) => dist(b, adj.pos) - dist(a, adj.pos)); if (opts[0]) e.pos = opts[0]; }
  }
  ts.sort((a, b) => dist(a.pos, e.pos) - dist(b.pos, e.pos) || a.pv - b.pv);
  let t = ts.find((x) => canHit(room, e, e.pos, x));
  if (!t || e.type === 'segugio') {
    const goal = ts[0];
    if (!(t && dist(e.pos, t.pos) <= 1)) enemyMove(s, room, e, goal, d.mov);
    t = ts.find((x) => canHit(room, e, e.pos, x));
  }
  if (t) enemyAttack(s, room, e, t);
}

// ---------- esplorazione ----------
function startChoice(s, p) {
  p.stage = 'choose';
  const n = (p.hero === 'kiro' ? 3 : 2) + (p.peek || 0);
  p.peek = 0;
  p.choices = [];
  for (let i = 0; i < n && s.decks.modules.length; i++) p.choices.push(s.decks.modules.shift());
}

function enterModule(s, p, modId) {
  const mod = MODULES.find((m) => m.id === modId);
  const room = buildRoom(mod);
  room.attackedCount = {};
  p.room = room; p.stage = 'room'; p.sparkMod = false; p.pxMod = 0; p.weaponOff = p.weaponOff || false;
  room.heroPos[p.id] = [2, 4];
  log(s, `${p.name} entra: ${mod.name}.`, p.id);
  spendOss(s, p, 1);
  if (s.phase === 'lost') return;
  for (const color of ['R', 'N', 'G']) if (room.artigli[color]) spawnFromDeck(s, room, tierFor(s, color), room.artigli[color]);
  while (p.ambush > 0) { p.ambush--; spawnFromDeck(s, room, 'minor', [2, 3]); }
  if (d6() <= 2) resolveAlarm(s, p, room);
  if (s.phase === 'lost') return;
  delete room.heroPos[p.id];
  room.heroPos[p.id] = nearestFree(room, [2, 4]);
  room.inCombat = room.enemies.length > 0;
  if (room.inCombat) log(s, `Scontro! ${room.enemies.map((e) => ENEMIES[e.type].name).join(', ')}.`, p.id);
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
  if (room.enemies.length) room.inCombat = true;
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
    case 'H': delete room.objects[k]; heal(p, 2); p.items.forEach((x) => (x.ex = false)); p.weaponOff = false; log(s, `${p.name} usa il Kit medico: Riposa, +2 PV.`, p.id); break;
    case 'O': delete room.objects[k]; p.oss = Math.min(6, p.oss + 2); log(s, `${p.name} trova una bombola: Ossigeno +2.`, p.id); break;
    case 'E': delete room.objects[k]; gainPx(s, p, 1); log(s, `${p.name} raccoglie un Cristallo d'Etere: +1 PX.`, p.id); break;
    case 'P': {
      delete room.objects[k];
      if (d6() <= 2) { log(s, 'Il prigioniero è un Esploratore vetrificato!', p.id); spawnEnemy(s, room, 'esploratore', c); room.inCombat = true; }
      else { log(s, 'Un sopravvissuto! +1 PX e un Reperto.', p.id); gainPx(s, p, 1); drawItem(s, p); }
      break;
    }
    case 'A': p.pending = { type: 'altare', cell: c }; break;
    case 'Z': if (p.hero === 'rakka') break; { const r = d6(); log(s, `Trappola! Tiro ${r}.`, p.id); if (r <= 2) damageHero(s, p, 1, room); } break;
    default: break;
  }
}

function exitRoom(s, p) {
  const room = p.room;
  s.decks.modules.push(room.mod);
  if (p.hero === 'vex' && room.hadCombat && !room.tookDamage[p.id]) spark(s, p, 'nessun graffio');
  p.room = null; p.done++; p.weaponOff = p.weaponOff && true;
  if (p.done >= 3) { p.stage = 'wait'; log(s, `${p.name} raggiunge l'Ascensore.`, p.id); checkElevator(s); }
  else startChoice(s, p);
}

function checkElevator(s) {
  if (!s.players.every((x) => x.stage === 'wait')) return;
  for (const p of s.players) {
    p.oss = OXYGEN_PER_DECK; p.pv = pvMax(p); p.done = 0;
    spark(s, p, 'Ascensore', true);
  }
  s.ponte++;
  if (s.ponte > 3) { startBoss(s); return; }
  log(s, `L'Ascensore sale. Ponte ${['', 'I', 'II', 'III'][s.ponte]}.`);
  for (const p of s.players) startChoice(s, p);
}

function endCombatIfClear(s, p, room) {
  if (!room.inCombat || room.enemies.length) return;
  room.inCombat = false; room.hadCombat = true; room.drones = [];
  const r = d6() + d6();
  const need = room.lootBonus ? 7 : 9;
  log(s, `Stanza libera! Bottino: ${r} (serve ${need}).`, p.id);
  if (r >= need) drawItem(s, p);
}

// ---------- boss ----------
function startBoss(s) {
  s.phase = 'boss';
  const room = buildRoom(BOSS_ROOM); room.attackedCount = {}; room.boss = true;
  const n = s.players.length; const B = BOSSES[s.bossId];
  room.bossDice = n + 1;
  const boss = { uid: uidSeq++, boss: true, bossId: s.bossId, color: 'B', pos: [2, 0], pv: 6 * (n + 1), pvMax: 6 * (n + 1), skip: false };
  room.enemies.push(boss);
  const cols = n === 1 ? [2] : n === 2 ? [1, 3] : n === 3 ? [1, 2, 3] : [0, 1, 3, 4];
  s.players.forEach((p, i) => { room.heroPos[p.id] = [cols[i], 4]; p.stage = 'boss'; p.room = null; });
  if (B.ally) spawnEnemy(s, room, B.ally, room.artigli.N, true);
  room.turn = 0; room.actions = 2; room.inCombat = true;
  s.bossRoom = room;
  log(s, `Il Ponte di comando. Vi attende ${B.name}! ${B.f1}`);
}
function checkBossPhase(s, room) {
  const boss = room.enemies.find((e) => e.boss);
  if (!boss || room.phase2) return;
  const lost = Math.ceil(room.bossDice / 2) * 6;
  if (boss.pv <= boss.pvMax - lost) { room.phase2 = true; log(s, `FASE 2! ${BOSSES[boss.bossId].f2}`); }
}
function bossTurn(s, room) {
  const boss = room.enemies.find((e) => e.boss);
  const B = BOSSES[s.bossId];
  for (const e of [...room.enemies].filter((x) => !x.boss).sort((a, b) => COLOR_ORDER.indexOf(a.color) - COLOR_ORDER.indexOf(b.color))) {
    if (room.enemies.includes(e)) enemyAct(s, room, e);
  }
  if (!boss || s.phase !== 'boss') return;
  if (boss.skip) { boss.skip = false; }
  else {
    if (s.bossId === 'regina' && room.round % 2 === 0) { const e = spawnEnemy(s, room, 'scheggia', boss.pos, true); if (e) log(s, 'La Regina evoca una Scheggia.'); }
    if (s.bossId === 'vharok' && room.phase2 && !room.enemies.some((e) => !e.boss && e.type === 'segugio')) { if (spawnEnemy(s, room, 'segugio', boss.pos, true)) log(s, 'Un nuovo Segugio raggiunge Vharok.'); }
    let ts = targetsOf(s, room).filter((t) => t.kind === 'hero');
    let inReach = ts.filter((t) => canHit(room, boss, boss.pos, t));
    if (!inReach.length && B.mov > 0 && ts.length) {
      ts.sort((a, b) => dist(a.pos, boss.pos) - dist(b.pos, boss.pos) || a.pv - b.pv);
      enemyMove(s, room, boss, ts[0], B.mov);
      inReach = targetsOf(s, room).filter((t) => t.kind === 'hero' && canHit(room, boss, boss.pos, t));
    }
    for (const t of inReach) { if (s.phase !== 'boss') break; enemyAttack(s, room, boss, t); }
    if (s.bossId === 'sssyra' && room.phase2) {
      const hs = targetsOf(s, room); const near = hs.sort((a, b) => dist(a.pos, boss.pos) - dist(b.pos, boss.pos))[0];
      if (near) for (let i = 0; i < 2; i++) { const o = neighbors(boss.pos).filter((c) => freeCell(room, c)).sort((a, b) => dist(b, near.pos) - dist(a, near.pos))[0]; if (o) boss.pos = o; }
    }
  }
  if (s.bossId === 'regina' && room.phase2 && boss.pv > 0) boss.pv = Math.min(boss.pvMax, boss.pv + 1);
}

// ---------- round ----------
function newRound(s, room, pids) {
  room.round++; room.actions = 2; room.abilityUsed = {};
  pids = pids.filter((pid) => room.heroPos[pid]);
  for (const k of Object.keys(room.flags)) if (k.startsWith('scaltra') || k.startsWith('ursaR')) delete room.flags[k];
  room.flags.siero = {};
  for (const pid of pids) {
    if (room.flags['net' + pid] === 'pending') room.flags['net' + pid] = 'now'; else delete room.flags['net' + pid];
    const p = findPlayer(s, pid);
    if (p.hero === 'ursa' && (room.attackedCount[pid] || 0) >= 2 && !p.ko) spark(s, p, 'muraglia');
    room.attackedCount[pid] = 0;
    if (room.terrain[K(room.heroPos[pid])] === 'V') { log(s, `${p.name} è su una casella contaminata.`, pid); const extra = contagio(s, p); if (extra) damageHero(s, p, extra, room); }
  }
  for (const e of room.enemies) if (!e.boss && ENEMIES[e.type].healer) {
    for (const o of room.enemies) if (o !== e && !o.boss && ENEMIES[o.type].fam === 'Cristallidi') o.pv = Math.min(o.pvMax, o.pv + 1);
  }
}

function enemiesPhase(s, p, room) {
  const order = [...room.enemies].sort((a, b) => COLOR_ORDER.indexOf(a.color) - COLOR_ORDER.indexOf(b.color));
  for (const e of order) { if (room.enemies.includes(e)) enemyAct(s, room, e); }
}

// ---------- azioni ----------
const ABILITY_IN_FREE = ['cura', 'rinascita'];

export function apply(s, pid, a) {
  const p = findPlayer(s, pid);
  if (!p || s.phase === 'lost' || s.phase === 'won') return 'Partita finita.';
  try { return act(s, p, a) || null; } catch (err) { console.error(err); return 'Azione non valida.'; }
}

function act(s, p, a) {
  if (p.pending && a.type !== 'answer') return 'Rispondi prima alla scelta in sospeso.';
  if (a.type === 'answer') return answer(s, p, a);
  if (a.type === 'choose') {
    if (p.stage !== 'choose' || !p.choices.includes(a.mod)) return 'Scelta non valida.';
    for (const m of p.choices) if (m !== a.mod) s.decks.modules.push(m);
    p.choices = [];
    enterModule(s, p, a.mod);
    return;
  }
  if (a.type === 'equip') return equip(s, p, a.idx);
  if (a.type === 'discard') { const it = p.items[a.idx]; if (!it) return; removeItem(s, p, it); log(s, `${p.name} scarta ${ITEMS[it.id].name}.`, p.id); return; }
  if (a.type === 'give') {
    const to = findPlayer(s, a.to); const it = p.items[a.idx];
    if (!to || !it || to === p) return 'Non valido.';
    if (p.hero !== 'brann' && !(p.stage === 'wait' && to.stage === 'wait')) return 'Puoi scambiare Reperti solo all\'Ascensore (Brann sempre).';
    p.items.splice(a.idx, 1); it.eq = false; to.items.push(it); trimItems(s, to);
    log(s, `${p.name} dà ${ITEMS[it.id].name} a ${to.name}.`, p.id); return;
  }
  const room = roomOf(s, p);
  if (!room) return 'Non sei in una stanza.';
  const boss = s.phase === 'boss';
  const combat = boss || room.inCombat;
  if (boss) {
    const alive = s.players.filter((x) => !x.ko);
    if (alive[room.turn % alive.length].id !== p.id && !['shop'].includes(a.type)) return 'Non è il tuo turno.';
  }
  const spend = () => { if (combat) room.actions--; };
  const needAction = () => combat && room.actions <= 0;

  switch (a.type) {
    case 'move': {
      if (needAction()) return 'Azioni finite: termina il turno.';
      if (combat && room.flags['net' + p.id] === 'now') return 'Sei nella Rete: questo turno non puoi muoverti.';
      const st = heroStats(s, p, room);
      const r = reachable(s, p, room, combat ? st.mov : null);
      if (r[K(a.to)] == null) return 'Casella non raggiungibile.';
      room.heroPos[p.id] = a.to; spend();
      enterCell(s, p, room, a.to);
      break;
    }
    case 'attack': {
      if (!combat) return 'Nessun nemico.';
      if (needAction()) return 'Azioni finite: termina il turno.';
      const e = room.enemies.find((x) => x.uid === a.target); if (!e) return 'Bersaglio non valido.';
      const st = heroStats(s, p, room); const from = room.heroPos[p.id];
      if (e.boss && s.bossId === 'sssyra' && room.phase2 && dist(from, e.pos) > 1) return 'Mimetismo: solo da adiacente.';
      if (dist(from, e.pos) > st.gitt || !los(room, from, e.pos, p.hero === 'kiro' && p.evo)) return 'Fuori portata o senza linea di vista.';
      spend();
      heroAttack(s, room, p, e, { source: dist(from, e.pos) >= 4 ? 'ranged' : null });
      break;
    }
    case 'ability': {
      const f = heroForm(p); const id = f.ability.id;
      if (!combat && !ABILITY_IN_FREE.includes(id)) return 'Questa abilità si usa solo negli scontri.';
      if (combat && needAction()) return 'Azioni finite: termina il turno.';
      if (room.abilityUsed[p.id]) return 'Abilità già usata in questo round.';
      if (!combat && room.flags['freeAbil' + p.id]) return 'Già usata in questo Modulo.';
      const err = ability(s, p, room, id, a);
      if (err) return err;
      room.abilityUsed[p.id] = true; if (!combat) room.flags['freeAbil' + p.id] = true;
      spend(); spendOss(s, p, 1);
      break;
    }
    case 'use': {
      const it = p.items[a.idx]; if (!it) return;
      const def = ITEMS[it.id]; if (def.type !== 'consumabile') return 'Non è un consumabile.';
      if (needAction()) return 'Azioni finite.';
      if (it.id === 'granata') {
        if (!combat) return 'Nessun nemico.';
        const e = room.enemies.find((x) => x.uid === a.target);
        if (!e || dist(room.heroPos[p.id], e.pos) > 3) return 'Scegli un nemico entro 3.';
        const hits = room.enemies.filter((x) => x === e || dist(x.pos, e.pos) <= 1);
        for (const x of hits) if (room.enemies.includes(x)) heroAttack(s, room, p, x, { attOverride: !x.boss && ENEMIES[x.type].fam === 'Cristallidi' ? 4 : 2, danOverride: 1, noWeapon: true });
      } else if (it.id === 'stim') heal(p, 2);
      else if (it.id === 'nano') heal(p, 6);
      else if (it.id === 'bombola') p.oss = Math.min(6, p.oss + 3);
      else if (it.id === 'siero') { room.flags.siero = room.flags.siero || {}; room.flags.siero[p.id] = true; }
      log(s, `${p.name} usa ${def.name}.`, p.id);
      removeItem(s, p, it); spend();
      break;
    }
    case 'interact': {
      if (needAction()) return 'Azioni finite.';
      const c = a.cell; const sym = room.objects[K(c)];
      if (dist(room.heroPos[p.id], c) > 1) return 'Devi essere adiacente.';
      if (sym === 'L') {
        if (p.hero === 'gekk' || d6() >= 4) { delete room.objects[K(c)]; log(s, `${p.name} apre lo scrigno sigillato!`, p.id); drawItem(s, p); drawItem(s, p); }
        else { log(s, 'La serratura resiste e scatta l\'allarme.', p.id); resolveAlarm(s, p, room); }
      } else if (sym === 'T') {
        if (boss) {
          if (room.usedTerminals[K(c)]) return 'Terminale già usato.';
          room.usedTerminals[K(c)] = true;
          const b = room.enemies.find((e) => e.boss);
          log(s, `${p.name} attiva un terminale del Ponte di comando!`, p.id);
          heroAttack(s, room, p, b, { attOverride: 4, danOverride: 2, noWeapon: true });
        } else {
          if (!combat) return 'Nessun nemico da bloccare.';
          if (room.perCombat.terminal) return 'Terminale già usato in questo scontro.';
          const e = [...room.enemies].sort((x, y) => ENEMIES[y.type].att - ENEMIES[x.type].att)[0];
          room.perCombat.terminal = true; e.skip = true;
          log(s, `Terminale: ${ENEMIES[e.type].name} salta il prossimo turno.`, p.id);
        }
      } else return 'Niente da attivare qui.';
      spend();
      break;
    }
    case 'shop': return shop(s, p, room, a);
    case 'end': {
      if (!combat) return;
      if (boss) {
        const alive = s.players.filter((x) => !x.ko);
        room.turn++; room.actions = 2;
        if (room.turn % alive.length === 0) {
          bossTurn(s, room);
          if (s.phase === 'boss') newRound(s, room, alive.map((x) => x.id));
          room.turn = 0;
        }
      } else {
        enemiesPhase(s, p, room);
        if (s.phase === 'lost') return;
        newRound(s, room, [p.id]);
      }
      break;
    }
    case 'exit': {
      if (boss) return;
      if (room.inCombat) return 'Ci sono ancora nemici.';
      exitRoom(s, p); return;
    }
    default: return 'Azione sconosciuta.';
  }
  if (!boss) endCombatIfClear(s, p, room);
}

function answer(s, p, a) {
  const pd = p.pending; if (!pd) return;
  const room = roomOf(s, p);
  if (pd.type === 'altare') {
    if (a.yes) { delete room.objects[K(pd.cell)]; log(s, `${p.name} offre 2 PV all'Altare.`, p.id); p.pending = null; damageHero(s, p, 2, room); if (s.phase !== 'lost') spark(s, p, 'Altare', true); return; }
    delete room.objects[K(pd.cell)];
  }
  if (pd.type === 'shopItem') {
    if (a.pick != null) {
      const id = pd.options[a.pick]; const cost = Math.max(1, ITEMS[id].value - (p.hero === 'brann' ? 1 : 0));
      if (p.px < cost) return 'PX insufficienti.';
      p.px -= cost; p.items.push({ id, eq: false, ex: false });
      const t = ITEMS[id].type; if (['arma', 'corazza', 'artefatto'].includes(t) && !p.items.some((x) => x.eq && ITEMS[x.id].type === t)) p.items[p.items.length - 1].eq = true;
      trimItems(s, p); log(s, `${p.name} compra ${ITEMS[id].name} per ${cost} PX.`, p.id);
      for (const o of pd.options) if (o !== id) s.decks.itemsD.push(o);
    } else for (const o of pd.options) s.decks.itemsD.push(o);
  }
  p.pending = null;
}

function shop(s, p, room, a) {
  if (room.objects[K(room.heroPos[p.id])] !== 'M' || room.inCombat) return 'Il Mercante non è qui.';
  if (a.what === 'heal') { if (p.px < 1) return 'PX insufficienti.'; p.px--; heal(p, 2); log(s, `${p.name} si cura dal Mercante.`, p.id); }
  else if (a.what === 'oss') { if (p.px < 1) return 'PX insufficienti.'; p.px--; p.oss = Math.min(6, p.oss + 2); log(s, `${p.name} compra Ossigeno.`, p.id); }
  else if (a.what === 'item') {
    const opts = []; for (let i = 0; i < 2; i++) { const id = drawFrom(s, 'items', 'itemsD'); if (id === 'esca') { s.decks.itemsD.push(id); i--; continue; } opts.push(id); }
    p.pending = { type: 'shopItem', options: opts };
  } else if (a.what === 'sell') { const it = p.items[a.idx]; if (!it) return; removeItem(s, p, it); gainPx(s, p, 1); log(s, `${p.name} vende ${ITEMS[it.id].name}.`, p.id); }
}

function equip(s, p, idx) {
  const it = p.items[idx]; if (!it) return;
  const t = ITEMS[it.id].type; if (!['arma', 'corazza', 'artefatto'].includes(t)) return 'Non si equipaggia.';
  const room = roomOf(s, p); const combat = room && (s.phase === 'boss' || room.inCombat);
  if (combat) { if (room.actions <= 0) return 'Azioni finite.'; room.actions--; }
  for (const x of p.items) if (x.eq && ITEMS[x.id].type === t) x.eq = false;
  it.eq = true; trimItems(s, p);
  log(s, `${p.name} equipaggia ${ITEMS[it.id].name}.`, p.id);
}

// ---------- abilità ----------
function ability(s, p, room, id, a) {
  const from = room.heroPos[p.id];
  const enemies = () => [...room.enemies];
  switch (id) {
    case 'zampata': {
      const t = enemies().filter((e) => dist(e.pos, from) <= 1); if (!t.length) return 'Nessun nemico adiacente.';
      log(s, `${p.name} usa Zampata!`, p.id); for (const e of t) if (room.enemies.includes(e)) heroAttack(s, room, p, e); return;
    }
    case 'terremoto': {
      const t = enemies().filter((e) => dist(e.pos, from) <= 2); if (!t.length) return 'Nessun nemico entro 2.';
      log(s, `${p.name} scatena il Terremoto!`, p.id);
      for (const e of t) {
        if (!room.enemies.includes(e)) continue;
        const r = heroAttack(s, room, p, e);
        if (r.hit && !r.killed && !e.boss && !ENEMIES[e.type].immovable) { const np = [e.pos[0] + Math.sign(e.pos[0] - from[0]), e.pos[1] + Math.sign(e.pos[1] - from[1])]; if (freeCell(room, np)) e.pos = np; }
      }
      return;
    }
    case 'carica': {
      const to = a.cell; if (!to) return 'Scegli la casella d\'arrivo.';
      const dx = to[0] - from[0], dy = to[1] - from[1];
      const len = Math.max(Math.abs(dx), Math.abs(dy)); const max = p.evo ? 5 : 4;
      if (!len || len > max || (dx && dy && Math.abs(dx) !== Math.abs(dy))) return `Linea retta fino a ${max} caselle.`;
      if (!freeCell(room, to)) return 'La casella d\'arrivo deve essere libera.';
      const sx = Math.sign(dx), sy = Math.sign(dy); const hit = [];
      for (let i = 1; i < len; i++) {
        const c = [from[0] + sx * i, from[1] + sy * i];
        if (blockedTerrain(room, c)) return 'Un ostacolo blocca la Carica.';
        const f = figureAt(room, c); if (f && f.kind === 'enemy') hit.push(f.e);
      }
      log(s, `${p.name} carica!`, p.id);
      room.heroPos[p.id] = to; let kills = 0;
      for (const e of hit) { const r = heroAttack(s, room, p, e, { danBonus: p.evo ? 1 : 0 }); if (r.killed) kills++; else if (r.hit && p.evo) e.skip = true; }
      if (kills >= 2) spark(s, p, 'doppio abbattimento');
      enterCell(s, p, room, to); return;
    }
    case 'inganno': case 'illusione': {
      const [c1, c2] = a.cells || []; if (!c1 || !c2) return 'Scegli due figure.';
      const f1 = figureAt(room, c1), f2 = figureAt(room, c2); if (!f1 || !f2 || eq(c1, c2)) return 'Servono due figure.';
      if (id === 'inganno' && (dist(c1, from) > 3 || dist(c2, from) > 3)) return 'Entro distanza 3.';
      for (const f of [f1, f2]) if (f.kind === 'enemy' && (f.e.boss || ENEMIES[f.e.type].immovable)) return 'Questa figura non si può spostare.';
      const setPos = (f, c) => { if (f.kind === 'hero') room.heroPos[f.id] = c; else if (f.kind === 'enemy') f.e.pos = c; else f.d.pos = c; };
      setPos(f1, c2); setPos(f2, c1);
      log(s, `${p.name}: ${id === 'inganno' ? 'Inganno' : 'Illusione'}! Due figure si scambiano di posto.`, p.id);
      if (id === 'illusione') { const me = room.heroPos[p.id]; const t = room.enemies.filter((e) => dist(e.pos, me) <= 1).sort((x, y) => x.pv - y.pv)[0]; if (t) heroAttack(s, room, p, t); }
      return;
    }
    case 'mira': {
      const e = room.enemies.find((x) => x.uid === a.target); const st = heroStats(s, p, room);
      if (!e || dist(from, e.pos) > st.gitt || !los(room, from, e.pos)) return 'Bersaglio non valido.';
      log(s, `${p.name} prende la mira…`, p.id); heroAttack(s, room, p, e, { fixedSix: true, source: dist(from, e.pos) >= 4 ? 'ranged' : null }); return;
    }
    case 'perforante': {
      const e = room.enemies.find((x) => x.uid === a.target); const st = heroStats(s, p, room);
      if (!e || dist(from, e.pos) > st.gitt) return 'Bersaglio non valido.';
      const dx = e.pos[0] - from[0], dy = e.pos[1] - from[1]; const line = [];
      for (let i = 1; i <= 40; i++) { const t = i / 8; const c = [Math.round(from[0] + dx * t), Math.round(from[1] + dy * t)]; if (!inGrid(c)) break; if (!line.some((x) => eq(x, c))) line.push(c); }
      const victims = room.enemies.filter((x) => line.some((c) => eq(c, x.pos)));
      log(s, `${p.name}: Colpo perforante!`, p.id);
      for (const v of victims) if (room.enemies.includes(v)) heroAttack(s, room, p, v, { fixedSix: true, source: dist(from, v.pos) >= 4 ? 'ranged' : null });
      return;
    }
    case 'tempesta': {
      const e = room.enemies.find((x) => x.uid === a.target);
      if (!e || dist(from, e.pos) > 3 || !los(room, from, e.pos)) return 'Scegli un nemico entro 3 in vista.';
      const t = room.enemies.filter((x) => x === e || dist(x.pos, e.pos) <= 1); let hits = 0;
      log(s, `${p.name} evoca la Tempesta d'Etere!`, p.id);
      for (const x of t) if (room.enemies.includes(x)) { if (heroAttack(s, room, p, x).hit) hits++; }
      if (hits >= 2) spark(s, p, 'tempesta'); return;
    }
    case 'supernova': {
      const t = enemies().filter((e) => dist(e.pos, from) <= 2); if (!t.length) return 'Nessun nemico entro 2.';
      log(s, `${p.name}: Supernova!`, p.id); for (const e of t) if (room.enemies.includes(e)) heroAttack(s, room, p, e); return;
    }
    case 'cura': {
      const tgt = findPlayer(s, a.to || p.id); if (!tgt || tgt.ko) return 'Bersaglio non valido.';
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
      let moved;
      if (mine.length < max && dist(c, from) <= 2) {
        moved = { uid: uidSeq++, owner: p.id, pos: c, hp: p.evo ? 4 : 3, att: p.evo ? 3 : 2, dif: p.evo ? 9 : 8 };
        room.drones.push(moved); log(s, `${p.name} schiera un drone.`, p.id);
      } else {
        moved = mine.filter((d) => dist(d.pos, c) <= 3).sort((x, y) => dist(x.pos, c) - dist(y.pos, c))[0];
        if (!moved) return mine.length < max ? 'Schiera il drone entro 2 caselle da te.' : 'Il drone si muove al massimo di 3.';
        moved.pos = c; log(s, `${p.name} sposta il drone.`, p.id);
      }
      for (const d of room.drones.filter((x) => x.owner === p.id)) {
        const t = room.enemies.filter((e) => dist(e.pos, d.pos) <= 1).sort((x, y) => x.pv - y.pv)[0];
        if (t) heroAttack(s, room, p, t, { attOverride: d.att, danOverride: 1, noWeapon: true, source: 'drone' });
      }
      return;
    }
    case 'razzia': case 'saccheggio': {
      if (room.perCombat['razzia' + p.id]) return 'Già usata in questo scontro.';
      room.perCombat['razzia' + p.id] = true; log(s, `${p.name} razzia la stanza.`, p.id); drawItem(s, p);
      if (id === 'saccheggio') {
        const st = heroStats(s, p, room);
        const t = room.enemies.filter((e) => dist(e.pos, from) <= st.gitt && los(room, from, e.pos)).sort((x, y) => x.pv - y.pv)[0];
        if (t) heroAttack(s, room, p, t);
      }
      return;
    }
    default: return 'Abilità sconosciuta.';
  }
}

// ---------- informazioni per l'interfaccia ----------
export function attackTargets(s, p) {
  const room = roomOf(s, p); if (!room) return [];
  const st = heroStats(s, p, room); const from = room.heroPos[p.id];
  return room.enemies.filter((e) => dist(from, e.pos) <= st.gitt && los(room, from, e.pos, p.hero === 'kiro' && p.evo) && !(e.boss && s.bossId === 'sssyra' && room.phase2 && dist(from, e.pos) > 1)).map((e) => e.uid);
}
export function isMyTurn(s, p) {
  if (s.phase !== 'boss') return true;
  const alive = s.players.filter((x) => !x.ko); return alive[s.bossRoom.turn % alive.length].id === p.id;
}

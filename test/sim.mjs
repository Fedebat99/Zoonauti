// Simulazione di molte partite con giocatori automatici, per controllare regole e bilanciamento.
// Uso: N=400 P=2 H=ursa node test/sim.mjs
import { newGame, apply, mergeTwin, rivalTargets, heroAttackCost, arenaAbilityKind, roomOf, reachable, heroStats, attackTargets, isMyTurn, K, dist, rng, heroForm, heroTotals, attackCost, pvMax, inCombat, los } from '../www/js/engine.js';
import { STAT_MAX, ENEMIES, ITEMS } from '../www/js/data.js';
import * as ENG from '../www/js/engine.js';
const statCap = ENG.statCap || (() => 99); // limite dei potenziamenti (5 prima dell'evoluzione)
const heroes = ['ursa', 'rakka', 'vex', 'kiro', 'strix', 'pell', 'gekk', 'brann'];

const okFrom = (s, room, st, c, e) => rng(c, e.pos) <= (e.boss && s.bossId === 'sssyra' && room.phase2 ? Math.min(3, st.gitt) : st.gitt) && los(room, c, e.pos);

function bestAssign(s, p, room) {
  const t = room.hs[p.id]; const st = heroStats(s, p, room); const me = room.heroPos[p.id];
  const near = Math.min(...room.enemies.map((e) => rng(me, e.pos)));
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  let best = null, bs = -1e9;
  for (const g of perms) {
    const tot = heroTotals(s, p, room, g);
    const needMove = Math.max(0, near - st.gitt);
    const canReach = tot.vel >= needMove;
    const sc = (canReach ? tot.att * 2 : tot.vel) + tot.dif * 1.6 + (canReach ? 0 : -5);
    if (sc > bs) { bs = sc; best = g; }
  }
  return best;
}

function bot(s, p) {
  if (p.pending) {
    if (p.pending.type === 'reward') {
      if (p.pv <= pvMax(p) - 3) return { type: 'answer', heal: true };
      const f = heroForm(p);
      for (const k of ['dif', 'att', 'vel', 'att', 'gitt']) if (f[k] + p.up[k] < Math.min(statCap(p), STAT_MAX[k] + (p.evo ? 3 : 0)) && (k !== 'gitt' || f.gitt + p.up.gitt < 5)) {
        if (k === 'dif' && f.dif + p.up.dif > f.att + p.up.att + 1) continue;
        return { type: 'answer', stat: k };
      }
      return { type: 'answer', heal: true };
    }
    if (p.pending.type === 'drop') {
      for (let i = 0; i < p.items.length; i++) if (mergeTwin(p, i) >= 0) return { type: 'merge', idx: i };
      const loose = p.items.map((x, i) => [x, i]).filter(([x]) => !x.eq && ITEMS[x.id].type !== 'chiave');
      loose.sort((a, b) => ITEMS[a[0].id].value - ITEMS[b[0].id].value);
      return { type: 'answer', idx: loose[0][1] };
    }
    return { type: 'answer', yes: false };
  }
  // fonde i doppioni di armi e corazze
  for (let i = 0; i < p.items.length; i++) if (mergeTwin(p, i) >= 0) return { type: 'merge', idx: i };
  // equipaggia i Reperti migliori (nulla si equipaggia da solo)
  for (let i = 0; i < p.items.length; i++) {
    const it = p.items[i]; const ty = ITEMS[it.id].type;
    if (it.eq || !['arma', 'corazza', 'artefatto'].includes(ty)) continue;
    const cur = p.items.find((x) => x.eq && ITEMS[x.id].type === ty);
    if (!cur || ITEMS[cur.id].value < ITEMS[it.id].value) return { type: 'equip', idx: i };
  }
  if (!p.evo && p.scint >= 4 && (s.phase !== 'boss' || isMyTurn(s, p))) return { type: 'evolve' };
  if (s.phase === 'explore' && p.stage === 'choose') return { type: 'choose', mod: p.choices[0] };
  if (s.phase === 'explore' && p.stage === 'wait') return null;
  const room = roomOf(s, p); if (!room) return null;
  if (s.phase === 'boss' && !isMyTurn(s, p)) return null;
  if (!inCombat(s, room)) {
    const hasKey = p.items.some((x) => x.id === 'chiave') || p.hero === 'gekk';
    const objs = Object.entries(room.objects).filter(([, v]) => 'CHOEPK'.includes(v) || (v === 'L' && hasKey));
    const r = reachable(s, p, room, null);
    for (const [k] of objs) if (r[k] != null) return { type: 'move', to: k.split(',').map(Number) };
    const f = heroForm(p);
    if (f.ability.id === 'cura' && p.pv < pvMax(p) && !room.flags['freeAbil' + p.id] && p.oss > 2) return { type: 'ability', to: p.id };
    return { type: 'exit' };
  }
  const t = room.hs[p.id];
  if (s.arena && t.phase === 'act') return arenaBot(s, p, room, t);
  if (t.phase === 'energy') {
    if (p.hero === 'vex' && t.flips < (p.evo ? 2 : 1)) { const i = t.dice.indexOf(Math.min(...t.dice)); if (t.dice[i] <= 2) return { type: 'flip', die: i }; }
    if (p.hero === 'strix' && (room.perCombat['riav' + p.id] || 0) < (p.evo ? 2 : 1) && t.dice.reduce((a, b) => a + b, 0) <= 7) return { type: 'reroll' };
    return { type: 'assign', asg: bestAssign(s, p, room) };
  }
  const me = room.heroPos[p.id];
  if (p.pv <= 2) { const i = p.items.findIndex((x) => x.id === 'stim' || x.id === 'nano'); if (i >= 0) return { type: 'use', idx: i }; }
  const id = heroForm(p).ability.id;
  const st = heroStats(s, p, room);
  if (!t.ability && p.oss > 0) {
    const adj = room.enemies.filter((e) => dist(e.pos, me) <= 1).length, near2 = room.enemies.filter((e) => dist(e.pos, me) <= 2).length;
    const tg = attackTargets(s, p);
    if (id === 'cura' && p.pv <= pvMax(p) - 2) return { type: 'ability', to: p.id };
    if (id === 'rinascita' && p.pv <= pvMax(p) - 2) return { type: 'ability' };
    if (id === 'zampata' && adj >= 1) return { type: 'ability' };
    if ((id === 'terremoto' || id === 'supernova') && near2 >= 1) return { type: 'ability' };
    if (['mira', 'perforante', 'tempesta'].includes(id) && tg.length) return { type: 'ability', target: tg[0] };
    if ((id === 'razzia' || id === 'saccheggio') && attackTargets(s, p).length) return { type: 'ability' };
    if (id === 'drone') {
      const e = room.enemies[0]; const mine = room.drones.filter((d) => d.owner === p.id); const full = mine.length >= (p.evo ? 2 : 1);
      for (const nb of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) {
        const c = [e.pos[0] + nb[0], e.pos[1] + nb[1]];
        if (c[0] < 0 || c[0] > 4 || c[1] < 0 || c[1] > 4) continue;
        if (full ? !mine.some((d) => dist(d.pos, c) <= 3) : dist(c, me) > 2) continue;
        if (room.enemies.some((x) => x.pos[0] === c[0] && x.pos[1] === c[1]) || Object.values(room.heroPos).some((h) => h[0] === c[0] && h[1] === c[1]) || room.drones.some((d) => d.pos[0] === c[0] && d.pos[1] === c[1]) || ['X', 'W'].includes(room.terrain[K(c)])) continue;
        return { type: 'ability', cell: c };
      }
    }
    if (id === 'carica') {
      for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) {
        if (!dx && !dy) continue; let hits = 0;
        for (let l = 1; l <= (p.evo ? 5 : 4); l++) {
          const c = [me[0] + dx * l, me[1] + dy * l]; if (c[0] < 0 || c[0] > 4 || c[1] < 0 || c[1] > 4) break;
          if (['X', 'W'].includes(room.terrain[K(c)])) break;
          const en = room.enemies.some((x) => x.pos[0] === c[0] && x.pos[1] === c[1]);
          if (en) hits++; else if (hits && !Object.values(room.heroPos).some((h) => h[0] === c[0] && h[1] === c[1]) && !room.drones.some((d) => d.pos[0] === c[0] && d.pos[1] === c[1])) return { type: 'ability', cell: c };
        }
      }
    }
  }
  const tg = attackTargets(s, p).map((u) => room.enemies.find((e) => e.uid === u)).filter((e) => t.att >= attackCost(s, p, room, e));
  if (tg.length) { tg.sort((a, b) => a.pv - b.pv); return { type: 'attack', target: tg[0].uid }; }
  if (!t.moved && t.vel >= 2) {
    // muoviti verso una casella da cui puoi colpire, oppure avvicinati
    const r = reachable(s, p, room, t.vel); let best = null, bsc = null;
    for (const k of Object.keys(r)) {
      const c = k.split(',').map(Number);
      const can = room.enemies.filter((e) => okFrom(s, room, st, c, e)).length;
      const nd = Math.min(...room.enemies.map((e) => rng(c, e.pos)));
      const sc = [can ? 0 : 1, can ? -nd : nd, r[k]];
      if (!bsc || sc[0] < bsc[0] || (sc[0] === bsc[0] && (sc[1] < bsc[1] || (sc[1] === bsc[1] && sc[2] < bsc[2])))) { bsc = sc; best = c; }
    }
    t.moved = true;
    const curCan = room.enemies.some((e) => okFrom(s, room, st, me, e));
    if (best && !(curCan && bsc[0] === 0 && t.att < 2)) return { type: 'move', to: best };
  }
  return { type: 'end' };
}

// giocatore automatico nell'Arena: abilità, colpi ai rivali, poi si avvicina
function arenaBot(s, p, room, t) {
  const id = heroForm(p).ability.id; const kind = arenaAbilityKind(id);
  const tg = rivalTargets(s, p);
  if (!t.ability && p.oss > 0) {
    if (kind === 'heal' && p.pv < pvMax(p)) return { type: 'ability' };
    if (kind === 'buff' && tg.length) return { type: 'ability' };
    if (kind === 'hit' && tg.length) return { type: 'ability', targetHero: tg[0] };
  }
  const can = tg.map((pid) => s.players.find((x) => x.id === pid)).filter((q) => t.att >= heroAttackCost(s, p, q));
  if (can.length) { can.sort((a, b) => a.pv - b.pv); return { type: 'attack' + 'Hero', target: can[0].id }; }
  if (!t.moved && t.vel >= 2) {
    t.moved = true;
    const me = room.heroPos[p.id]; const others = Object.entries(room.heroPos).filter(([pid]) => pid !== p.id).map(([, pos]) => pos);
    const r = reachable(s, p, room, t.vel); let best = null, bd = 99;
    for (const k of Object.keys(r)) { const c = k.split(',').map(Number); const d = Math.min(...others.map((o) => rng(c, o))); if (d < bd) { bd = d; best = c; } }
    if (best && Math.min(...others.map((o) => rng(me, o))) > bd) return { type: 'move', to: best };
  }
  return { type: 'end' };
}

const missions = {};
let results = { won: 0, lost: 0, stuck: 0 }; const errors = {}; const deaths = {}; const byN = {}; const perHero = {};
const N = Number(process.env.N || 400), FIX = process.env.P ? Number(process.env.P) : null;
let turns = 0; const XPR = { minor: 15, elite: 25, room: 30, ponte: 80, evolve: 100, spark: 10, win: 500, lose: 40, boss: 250 };
const xpWin = [], xpLose = [];
function xsnap(s) { const p = s.players[0]; const room = roomOf(s, p); return { ponte: s.ponte, scint: p.scint, evo: p.evo, combat: !!(room && inCombat(s, room)), key: room ? (s.phase === 'boss' ? 'b' : s.ponte + '-' + p.done + '-' + room.mod) : '', en: room ? Object.fromEntries(room.enemies.map((e) => [e.uid, e])) : {} }; }
function xdiff(o, n) { let x = 0; if (o.key && o.key === n.key) { for (const [u, e] of Object.entries(o.en)) if (!n.en[u] && !e.boss) x += ENEMIES[e.type].tier === 'elite' ? XPR.elite : XPR.minor; if (o.combat && !n.combat) x += XPR.room; } if (n.ponte > o.ponte) x += XPR.ponte * (n.ponte - o.ponte); if (n.scint > o.scint) x += XPR.spark * (n.scint - o.scint); if (n.evo && !o.evo) x += XPR.evolve; return x; }
for (let g = 0; g < N; g++) {
  const n = FIX || 1 + (g % 4);
  const hs = process.env.H ? [process.env.H] : [...heroes].sort(() => Math.random() - 0.5).slice(0, n);
  const VS = process.env.VS === '1';
  const s = newGame(hs.map((h, i) => ({ id: 'p' + i, name: 'G' + i, hero: h })), { mode: VS ? 'versus' : 'coop' });
  let steps = 0; let xs = xsnap(s), xp = 0;
  const ENDLESS = process.env.ENDLESS === '1';
  while (s.phase !== 'won' && s.phase !== 'lost' && steps < (ENDLESS ? 60000 : 8000)) {
    if (s.phase === 'mission') { if (ENDLESS) { apply(s, s.players[0].id, { type: 'nextMission' }); continue; } s.phase = 'won'; break; }
    let acted = false;
    for (const p of s.players) {
      if (s.phase === 'won' || s.phase === 'lost') break;
      const a = bot(s, p); if (!a) continue;
      if (a.type === 'end') turns++;
      const err = apply(s, p.id, a); acted = true; steps++;
      { const nx = xsnap(s); xp += xdiff(xs, nx); xs = nx; }
      if (err) { errors[a.type + ': ' + err] = (errors[a.type + ': ' + err] || 0) + 1; apply(s, p.id, { type: 'end' }); }
    }
    if (!acted) break;
  }
  if (ENDLESS) { missions[s.mission] = (missions[s.mission] || 0) + 1; }
  if (s.phase === 'won') xpWin.push(xp + XPR.win + XPR.boss); else if (s.phase === 'lost') xpLose.push(xp + XPR.lose);
  byN[n] = byN[n] || [0, 0]; byN[n][1]++;
  if (s.phase === 'won') { results.won++; byN[n][0]++; }
  else if (s.phase === 'lost') { results.lost++; const k = n + 'g-' + (s.ponte > 3 ? 'boss' : 'ponte' + s.ponte); deaths[k] = (deaths[k] || 0) + 1; }
  else { results.stuck++; if (results.stuck < 3) console.log('BLOCCATA', s.phase, s.players.map((p) => [p.hero, p.stage, p.pending]), s.log.slice(-6).map((l) => l.t)); }
  for (const h of hs) { perHero[h] = perHero[h] || [0, 0]; perHero[h][1]++; if (s.phase === 'won') perHero[h][0]++; }
}
const pct = (a) => Math.round((100 * a[0]) / a[1]) + '%';
console.log('risultati', results, 'turni medi', Math.round(turns / N));
console.log('vittorie per giocatori', Object.fromEntries(Object.entries(byN).map(([k, v]) => [k, pct(v)])));
console.log('sconfitte per fase', deaths);
console.log('vittorie per eroe', Object.fromEntries(Object.entries(perHero).map(([k, v]) => [k, pct(v)])));
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
console.log('PE partita (eroe 1): vinte mediana', med(xpWin), 'perse mediana', med(xpLose), 'media', Math.round([...xpWin, ...xpLose].reduce((a, b) => a + b, 0) / Math.max(1, xpWin.length + xpLose.length)));
if (Object.keys(missions).length) console.log('missione raggiunta (eroe solo)', missions);
if (Object.keys(errors).length) console.log('errori', errors);
if (results.stuck) process.exitCode = 1;

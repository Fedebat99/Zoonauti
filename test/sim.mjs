import { newGame, apply, roomOf, reachable, heroStats, attackTargets, isMyTurn, K, dist, heroForm } from '../www/js/engine.js';
const heroes = ['ursa','rakka','vex','kiro','strix','pell','gekk','brann'];
function bot(s, p) {
  if (p.pending) return { type: 'answer', yes: false };
  if (s.phase === 'explore' && p.stage === 'choose') return { type: 'choose', mod: p.choices[0] };
  if (s.phase === 'explore' && p.stage === 'wait') return null;
  const room = roomOf(s, p); if (!room) return null;
  const combat = s.phase === 'boss' || room.inCombat;
  if (s.phase === 'boss' && !isMyTurn(s, p)) return null;
  if (!combat) {
    const objs = Object.entries(room.objects).filter(([k,v]) => 'CHOEP'.includes(v));
    const r = reachable(s, p, room, null);
    for (const [k] of objs) if (r[k] != null) return { type: 'move', to: k.split(',').map(Number) };
    return { type: 'exit' };
  }
  const id = heroForm(p).ability.id;
  const t = attackTargets(s, p);
  if (room.actions <= 0) return { type: 'end' };
  const pf = heroForm(p).pv;
  if (p.pv <= 2) { const i = p.items.findIndex(x => x.id==='stim'||x.id==='nano'); if (i>=0) return { type:'use', idx:i }; }
  if (id==='cura' && p.pv < pf && !room.abilityUsed[p.id]) return { type:'ability', to:p.id };
    const me = room.heroPos[p.id];
  if (!room.abilityUsed[p.id] && p.oss > 0) {
    const adj = room.enemies.filter(e => dist(e.pos, me) <= 1).length, near2 = room.enemies.filter(e => dist(e.pos, me) <= 2).length;
    if ((id==='zampata' && adj>=1) || ((id==='terremoto'||id==='supernova') && near2>=1)) return { type:'ability' };
    if ((id==='mira'||id==='perforante'||id==='tempesta') && t.length) return { type:'ability', target: t[0] };
    if (id==='razzia' || id==='saccheggio') { if(!room.perCombat['razzia'+p.id]) return { type:'ability' }; }
    if (id==='drone') { const e = room.enemies[0]; for (const nb of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[1,-1],[-1,1]]) { const c=[e.pos[0]+nb[0], e.pos[1]+nb[1]]; if (c[0]>=0&&c[0]<5&&c[1]>=0&&c[1]<5 && dist(c,me)<=2 && !room.enemies.some(x=>x.pos[0]===c[0]&&x.pos[1]===c[1]) && !(c[0]===me[0]&&c[1]===me[1]) && !['X','W'].includes(room.terrain[c[0]+','+c[1]])) return { type:'ability', cell:c }; } }
    if (id==='carica') { for (const dx of [-1,0,1]) for (const dy of [-1,0,1]) { if(!dx&&!dy) continue; let hits=0; for (let l=1;l<=(p.evo?5:4);l++){ const c=[me[0]+dx*l, me[1]+dy*l]; if(c[0]<0||c[0]>4||c[1]<0||c[1]>4) break; if(['X','W'].includes(room.terrain[c[0]+','+c[1]])) break; const en=room.enemies.some(x=>x.pos[0]===c[0]&&x.pos[1]===c[1]); if(en) hits++; else if(hits && !Object.values(room.heroPos).some(h=>h[0]===c[0]&&h[1]===c[1])) return { type:'ability', cell:c }; } } }
  }
  if (t.length) return { type: 'attack', target: t[0] };
  const r = reachable(s, p, room, heroStats(s, p, room).mov);
  const enemy = room.enemies[0];
  let best = null; for (const k of Object.keys(r)) { const c = k.split(',').map(Number); if (!best || dist(c, enemy.pos) < dist(best, enemy.pos)) best = c; }
  if (best && room.flags['net'+p.id] !== 'now') return { type: 'move', to: best };
  return { type: 'end' };
}
let results = { won: 0, lost: 0, stuck: 0 }, errors = {}, deaths = {}, byN = {};
const perHero={};
const N=Number(process.env.N||400), FIX=process.env.P?Number(process.env.P):null;
for (let g = 0; g < N; g++) {
  const n = FIX || 1 + (g % 4);
  const hs = process.env.H ? [process.env.H] : [...heroes].sort(() => Math.random() - 0.5).slice(0, n);
  const s = newGame(hs.map((h, i) => ({ id: 'p' + i, name: 'G' + i, hero: h })));
  let steps = 0;
  while (s.phase !== 'won' && s.phase !== 'lost' && steps < 5000) {
    let acted = false;
    for (const p of s.players) {
      const a = bot(s, p); if (!a) continue;
      const err = apply(s, p.id, a); acted = true; steps++;
      if (err) { errors[err] = (errors[err] || 0) + 1; if (a.type === 'ability') { apply(s, p.id, { type: 'end' }); } else if (a.type==='move'){ apply(s,p.id,{type:'end'}); } }
    }
    if (!acted) { break; }
  }
  if (s.phase === 'won') results.won++; else if (s.phase==='lost'){ deaths[s.ponte+(s.phase)]=(deaths[s.ponte+s.phase]||0)+1; byN[n]=(byN[n]||0)+0; }
  if (s.phase==='won') byN[n]=(byN[n]||0)+1;
  if(n===1){perHero[hs[0]]=perHero[hs[0]]||[0,0];perHero[hs[0]][1]++; if(s.phase==='won')perHero[hs[0]][0]++;}
  if (s.phase === 'lost') results.lost++; else if (s.phase!=='won') { results.stuck++; if (results.stuck < 3) console.log('STUCK', s.phase, s.players.map(p=>[p.hero,p.stage,p.room&&p.room.inCombat, p.room&&p.room.actions]), s.log.slice(-5)); }
}
console.log(JSON.stringify(perHero)); console.log(results, 'morti per ponte', deaths, 'vittorie per n giocatori', byN);

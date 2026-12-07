// Zoonauti – trofei: bronzo, argento e oro, con condizioni via via più difficili; completati tutti, il platino
import { ITEMS, HEROES, BOSSES } from './data.js';
import * as P from './pass.js';

export const TIERS = { bronzo: 'Bronzo', argento: 'Argento', oro: 'Oro', platino: 'Platino' };
const REPERTI = Object.keys(ITEMS).filter((id) => id !== 'esca');

// goal: per i trofei a contatore, la funzione che legge il progresso dalle statistiche
export const TROPHIES = [
  { id: 'recluta', tier: 'bronzo', name: 'Recluta', text: 'Completa il tutorial guidato.' },
  { id: 'primi', tier: 'bronzo', name: 'Primi passi', text: 'Libera la tua prima stanza dai nemici.' },
  { id: 'ponte1', tier: 'bronzo', name: 'Su per l\'Arca', text: 'Completa un Ponte e prendi l\'Ascensore.' },
  { id: 'evo', tier: 'bronzo', name: 'Metamorfosi', text: 'Evolvi un eroe.' },
  { id: 'fabbro', tier: 'bronzo', name: 'Fabbro dell\'Arca', text: 'Fondi due armi o due corazze uguali.' },
  { id: 'affare', tier: 'bronzo', name: 'Affare fatto', text: 'Compra un Reperto dal Mercante.' },
  { id: 'caccia25', tier: 'bronzo', name: 'Cacciatore', text: 'Sconfiggi 25 nemici.', goal: 25, prog: (st) => st.kills },
  { id: 'boss1', tier: 'argento', name: 'Domatore di Boss', text: 'Sconfiggi un Boss.' },
  { id: 'caccia150', tier: 'argento', name: 'Sterminatore', text: 'Sconfiggi 150 nemici.', goal: 150, prog: (st) => st.kills },
  { id: 'archeo', tier: 'argento', name: 'Archeologo', text: 'Trova 10 Reperti diversi.', goal: 10, prog: () => REPERTI.filter(P.isFound).length },
  { id: 'coop', tier: 'argento', name: 'Spalla a spalla', text: 'Vinci una partita Cooperativa in multigiocatore.' },
  { id: 'arena', tier: 'argento', name: 'Campione dell\'Arena', text: 'Vinci una sfida Tutti contro tutti.' },
  { id: 'evo4', tier: 'argento', name: 'Forme superiori', text: 'Evolvi 4 eroi diversi.', goal: 4, prog: (st) => st.evoHeroes.length },
  { id: 'bossall', tier: 'oro', name: 'Flagello dei Boss', text: 'Sconfiggi tutti e 4 i Boss.', goal: 4, prog: (st) => st.bossWins.length },
  { id: 'leggenda', tier: 'oro', name: 'Leggenda degli Zoonauti', text: 'Vinci con tutti gli 8 eroi.', goal: 8, prog: (st) => st.heroWins.length },
  { id: 'nosoc', tier: 'oro', name: 'Nessuno resta indietro', text: 'Sconfiggi il Boss senza usare nessun Soccorso.' },
  { id: 'puro', tier: 'oro', name: 'Puro di cuore', text: 'Sconfiggi il Boss senza evolverti.' },
  { id: 'filo', tier: 'oro', name: 'Per un filo', text: 'Sconfiggi il Boss quando ti resta 1 solo PV.' },
  { id: 'graffio', tier: 'oro', name: 'Senza un graffio', text: 'Libera una stanza del Ponte III senza subire danni.' },
  { id: 'arsenale', tier: 'oro', name: 'Arsenale completo', text: 'Arriva al Ponte di comando con un\'arma e una corazza di livello II equipaggiate.' },
  { id: 'collezione', tier: 'oro', name: 'Collezione completa', text: 'Trova tutti i Reperti.', goal: REPERTI.length, prog: () => REPERTI.filter(P.isFound).length },
  // missioni infinite
  { id: 'missione2', tier: 'bronzo', name: 'Ancora un giro', text: 'Inizia la Missione 2 dell\'avventura in solitario.' },
  { id: 'missione3', tier: 'argento', name: 'Instancabile', text: 'Raggiungi la Missione 3.' },
  { id: 'missione5', tier: 'oro', name: 'Oltre ogni limite', text: 'Raggiungi la Missione 5.' },
  { id: 'missione10', tier: 'oro', name: 'Leggenda infinita', text: 'Raggiungi la Missione 10.' },
  // imprese particolari durante la partita
  { id: 'paperone', tier: 'bronzo', name: 'Tasche piene', text: 'Arriva a 9 PX, il massimo.' },
  { id: 'fulmine', tier: 'argento', name: 'Fulmine', text: 'Libera una stanza con nemici già nel primo turno dello scontro.' },
  { id: 'boom', tier: 'argento', name: 'Boom!', text: 'Sconfiggi 3 nemici con una sola Granata.' },
  { id: 'cliente', tier: 'argento', name: 'Cliente affezionato', text: 'Compra 3 Reperti dal Mercante nella stessa partita.' },
  { id: 'devoto', tier: 'argento', name: 'Devoto dei Precursori', text: 'Usa l\'Altare 3 volte nella stessa partita.' },
  { id: 'fabbro5', tier: 'argento', name: 'Maestro fabbro', text: 'Fondi 5 coppie di Reperti.', goal: 5, prog: (st) => st.merges || 0 },
  { id: 'precoce', tier: 'oro', name: 'Talento precoce', text: 'Evolvi il tuo eroe già sul Ponte I.' },
  // vincere in un modo preciso
  { id: 'grazia', tier: 'argento', name: 'Colpo di grazia', text: 'Dai il colpo finale al Boss con l\'abilità speciale.' },
  { id: 'forma', tier: 'argento', name: 'In perfetta forma', text: 'Sconfiggi il Boss con i PV al massimo.' },
  { id: 'leggero', tier: 'oro', name: 'Viaggiatore leggero', text: 'Sconfiggi il Boss senza nessun Reperto equipaggiato.' },
  { id: 'roccia', tier: 'oro', name: 'Roccia', text: 'Sconfiggi il Boss senza mai scendere sotto metà PV in tutta la missione.' },
  { id: 'collasso', tier: 'argento', name: 'Ultimo in piedi', text: 'Vinci l\'Arena dopo che ha iniziato a collassare.' },
  { id: 'arenaperfetta', tier: 'oro', name: 'Imbattibile', text: 'Vinci l\'Arena con i PV al massimo.' },
  { id: 'platino', tier: 'platino', name: 'Zoonauta di Platino', text: 'Ottieni tutti gli altri trofei.' },
];

const KEY = 'zoo_trofei';
function load() {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { d = {}; }
  d.got = d.got || {};
  d.st = { kills: 0, evoHeroes: [], bossWins: [], heroWins: [], ...(d.st || {}) };
  return d;
}
let D = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* ignora */ } }

export const has = (id) => !!D.got[id];
export const bestMission = () => D.st.bestMission || 1;
export const stats = () => D.st;
export const count = () => TROPHIES.filter((t) => D.got[t.id]).length;
export const progress = (t) => (t.goal ? Math.min(t.goal, t.prog(D.st)) : (D.got[t.id] ? 1 : 0));

function give(id, out) { if (D.got[id]) return; D.got[id] = Date.now(); out.push(TROPHIES.find((t) => t.id === id)); }
const addTo = (list, v) => { if (v && !list.includes(v)) list.push(v); };

// registra un evento di gioco e restituisce i trofei appena sbloccati
export function track(ev, x = {}) {
  const out = []; const st = D.st;
  switch (ev) {
    case 'tutorial': give('recluta', out); break;
    case 'kill': st.kills += x.n || 1; break;
    case 'room': give('primi', out); if (x.ponte >= 3 && x.noDamage) give('graffio', out); break;
    case 'ponte': give('ponte1', out); break;
    case 'evolve': give('evo', out); addTo(st.evoHeroes, x.hero); if (x.ponte === 1) give('precoce', out); break;
    case 'merge': give('fabbro', out); st.merges = (st.merges || 0) + 1; break;
    case 'mission': if (x.n >= 2) give('missione2', out); if (x.n >= 3) give('missione3', out); if (x.n >= 5) give('missione5', out); if (x.n >= 10) give('missione10', out); st.bestMission = Math.max(st.bestMission || 1, x.n); break;
    case 'px': if (x.px >= 9) give('paperone', out); break;
    case 'fulmine': give('fulmine', out); break;
    case 'boom': give('boom', out); break;
    case 'run': if (x.buys >= 3) give('cliente', out); if (x.altar >= 3) give('devoto', out); break;
    case 'buy': give('affare', out); break;
    case 'bossArrive': if (x.arma2 && x.corazza2) give('arsenale', out); break;
    case 'win':
      if (x.arena) { give('arena', out); if (x.collapse) give('collasso', out); if (x.full) give('arenaperfetta', out); break; }
      if (x.finisher) give('grazia', out);
      if (x.full) give('forma', out);
      if (x.noEq) give('leggero', out);
      if (x.rock) give('roccia', out);
      give('boss1', out); addTo(st.bossWins, x.bossId); addTo(st.heroWins, x.hero);
      if (x.players > 1) give('coop', out);
      if (!x.socUsed) give('nosoc', out);
      if (!x.evo) give('puro', out);
      if (x.pv === 1) give('filo', out);
      break;
    default: break;
  }
  for (const t of TROPHIES) if (t.goal && t.prog(st) >= t.goal) give(t.id, out);
  if (!D.got.platino && TROPHIES.every((t) => t.id === 'platino' || D.got[t.id])) give('platino', out);
  save();
  return out;
}

// coppa disegnata, colorata secondo il livello del trofeo
const CUP = { bronzo: ['#E0995E', '#8A4F1F'], argento: ['#E3EAF2', '#7D8A99'], oro: ['#FFD86B', '#A8741A'], platino: ['#CFF6FF', '#5AA7C4'] };
export function cupSvg(tier, locked) {
  const [a, b] = locked ? ['#3A465C', '#1E2636'] : CUP[tier];
  return `<svg viewBox="0 0 48 48" class="cup"><path d="M14 6h20v8c0 7-4 12-10 13-6-1-10-6-10-13z" fill="${a}" stroke="${b}" stroke-width="2.4"/><path d="M14 9H7c0 6 3 9 8 10M34 9h7c0 6-3 9-8 10" fill="none" stroke="${b}" stroke-width="2.4"/><rect x="21" y="27" width="6" height="7" fill="${b}"/><rect x="14" y="34" width="20" height="6" rx="2" fill="${a}" stroke="${b}" stroke-width="2.4"/>${tier === 'platino' && !locked ? '<path d="M24 10l2 4 4 .5-3 3 .8 4.5-3.8-2-3.8 2 .8-4.5-3-3 4-.5z" fill="#fff"/>' : ''}</svg>`;
}

export function viewTrophies(esc) {
  const tot = TROPHIES.length; const n = count();
  const plat = TROPHIES.find((t) => t.id === 'platino');
  const row = (t) => {
    const got = has(t.id); const pr = t.goal ? progress(t) : null;
    return `<div class="tro ${got ? 'got' : ''} tro-${t.tier}">${cupSvg(t.tier, !got)}<div class="tro-b"><b>${esc(t.name)}</b><small>${esc(t.text)}</small>${pr != null && !got ? `<div class="tro-bar"><i style="width:${(pr / t.goal) * 100}%"></i></div><small class="tro-n">${pr} / ${t.goal}</small>` : ''}</div>${got ? '<span class="tro-ok">✓</span>' : ''}</div>`;
  };
  return `<div class="stack">
    <div class="row" style="justify-content:space-between"><button class="btn small" data-act="home">‹ Menu</button><div class="kicker">Trofei</div><span></span></div>
    <div class="card tro-top ${has('platino') ? 'got' : ''}">${cupSvg('platino', !has('platino'))}<div><b>${plat.name}</b><small>${has('platino') ? 'Hai ottenuto tutti i trofei. Sei una leggenda!' : `Ottieni tutti gli altri trofei per sbloccarlo.`}</small><div class="tro-bar big"><i style="width:${(n / tot) * 100}%"></i></div><small class="tro-n">${n} / ${tot} trofei</small></div></div>
    ${['bronzo', 'argento', 'oro'].map((tier) => `<div class="kicker">${TIERS[tier]} · ${TROPHIES.filter((t) => t.tier === tier && has(t.id)).length}/${TROPHIES.filter((t) => t.tier === tier).length}</div>${TROPHIES.filter((t) => t.tier === tier).map(row).join('')}`).join('')}
  </div>`;
}
export const HERO_COUNT = Object.keys(HEROES).length;
export const BOSS_COUNT = Object.keys(BOSSES).length;

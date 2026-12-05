// Zoonauti – Pass Zoonauta: pass battaglia gratuito a 100 livelli, premi permanenti salvati sul dispositivo
const KEY = 'zoo_pass';
export const MAX_LEVEL = 100;

// Punti Esperienza (PE) per passare dal livello L al successivo: cresce a ogni livello
export const needFor = (L) => 100 + 30 * (L - 1);
export function levelInfo(xp) {
  let L = 1; let rest = xp;
  while (L < MAX_LEVEL && rest >= needFor(L)) { rest -= needFor(L); L++; }
  return { level: L, into: L >= MAX_LEVEL ? 0 : rest, need: L >= MAX_LEVEL ? 0 : needFor(L) };
}
export const XP_TOTAL_MAX = Array.from({ length: MAX_LEVEL - 1 }, (_, i) => needFor(i + 1)).reduce((a, b) => a + b, 0);

// quanti PE vale ogni impresa
export const XP_RULES = {
  minor: 15, elite: 25, room: 30, ponte: 80, evolve: 100, spark: 10, win: 500, lose: 40, boss: 250,
};

// ---------- catalogo premi ----------
const TITLES = [
  'Recluta dell\'Arca', 'Mozzo Spaziale', 'Topo di Stiva', 'Scassinatore di Scrigni', 'Cacciatore di Gemme', 'Amico del Pangolino',
  'Esploratore dei Ponti', 'Domatore di Segugi', 'Spezzacristalli', 'Sopravvissuto', 'Respiro Lungo', 'Lancia-Dadi',
  'Guardiano dell\'Ossigeno', 'Ammazza-Venatori', 'Senza Paura', 'Lupo del Vuoto', 'Occhio di Falco', 'Rompi-Specchi',
  'Cuore di Quarzo', 'Signore dei Terminali', 'Veterano dell\'Arca', 'Mano Fortunata', 'Ombra dei Corridoi', 'Flagello dei Cristallidi',
  'Spirito Indomito', 'Custode degli Altari', 'Ladro di Reliquie', 'Cometa Vivente', 'Eroe del Ponte III', 'Ammiraglio Zoonauta',
  'Sterminatore di Bruti', 'Voce delle Stelle', 'Re dei Corridoi', 'Ultimo in Piedi', 'Nemesi di Vharok', 'Incubo di Sssyra',
  'Spezza-Corone', 'Erede dei Precursori', 'Mito dell\'Arca', 'Stella Polare',
];
const DICE = [
  ['Rubino', '#E5484D', '#FFFFFF'], ['Smeraldo', '#3FA585', '#FFFFFF'], ['Zaffiro', '#3A6FD8', '#FFFFFF'], ['Ambra', '#F2A541', '#0E1626'],
  ['Ametista', '#8E5CD9', '#FFFFFF'], ['Ossidiana', '#1B1F2A', '#F2C94C'], ['Corallo', '#FF7A59', '#FFFFFF'], ['Ghiaccio', '#BFEFFF', '#3A8FC8'],
  ['Menta', '#9FF0C8', '#0E1626'], ['Lava', '#8B1E1E', '#FFB347'], ['Notte', '#0E1626', '#7FF0E4'], ['Rame', '#B5562F', '#FFE0C2'],
  ['Quarzo rosa', '#F4B6C9', '#6B1F3A'], ['Oro antico', '#C9A24A', '#3A2F3F'], ['Plasma', '#B794F6', '#0E1626'], ['Ruggine', '#7A4A2A', '#E6C15A'],
  ['Neon', '#0E1626', '#5CFFB0'], ['Fumo', '#6E7A99', '#EEF2F7'], ['Sabbia', '#E0C9A6', '#5A3A2E'], ['Cristallide', '#6FD3F5', '#0B0F1A'],
];
const FRAMES = [
  ['Rame', '#C8743E'], ['Smeraldo', '#3FD08A'], ['Cobalto', '#3A6FD8'], ['Rubino', '#E5484D'], ['Ametista', '#A070F0'], ['Corallo', '#FF7A59'],
  ['Lime', '#B5F03A'], ['Ghiaccio', '#BFEFFF'], ['Magenta', '#F03AB5'], ['Ambra', '#F2A541'], ['Argento', '#D6DEE8'], ['Turchese', '#2FD5C8'],
  ['Lavanda', '#C9B2FA'], ['Pesca', '#FFB48A'], ['Bronzo', '#A8783A'], ['Viola notte', '#6A3AD8'], ['Acquamarina', '#7FF0D0'], ['Cremisi', '#B8323A'],
  ['Perla', '#F4EFE0'],
];
const BOARDS = [['Ruggine', '#B5562F'], ['Ametista', '#8E5CD9'], ['Smeraldo', '#3FA585'], ['Oro', '#C9A24A'], ['Cremisi', '#B8323A']];
const SKINS = [
  ['ursa', 'Ursa Polare', 'saturate(.25) brightness(1.25)'], ['rakka', 'Rakka Ombra', 'hue-rotate(250deg) saturate(1.3) brightness(.85)'],
  ['vex', 'Vex Cremisi', 'hue-rotate(320deg) saturate(1.6)'], ['kiro', 'Kiro delle Nevi', 'saturate(.3) brightness(1.2) hue-rotate(180deg)'],
  ['strix', 'Strix Aurora', 'hue-rotate(120deg) saturate(1.4)'], ['pell', 'Pell Corallo', 'hue-rotate(330deg) saturate(1.4)'],
  ['gekk', 'Gekk Cobalto', 'hue-rotate(200deg) saturate(1.2)'], ['brann', 'Brann Fiamma', 'hue-rotate(-30deg) saturate(1.7)'],
];
const GOLD_SKIN = 'sepia(1) saturate(3.2) hue-rotate(-12deg) brightness(1.1)';

// premi speciali a livelli fissi
const SPECIAL = {
  5: { cat: 'board', id: 'b1' }, 10: { cat: 'skin', id: 'ursa' }, 15: { cat: 'skin', id: 'rakka' }, 20: { cat: 'music', id: 'nebulosa', name: 'Nebulosa' },
  25: { cat: 'board', id: 'b2' }, 30: { cat: 'skin', id: 'vex' }, 35: { cat: 'skin', id: 'kiro' }, 40: { cat: 'music', id: 'cristalli', name: 'Canto dei Cristalli' },
  45: { cat: 'board', id: 'b3' }, 50: { cat: 'frame', id: 'fplasma', name: 'Plasma rotante', anim: 'plasma', color: '#B794F6' },
  55: { cat: 'skin', id: 'strix' }, 60: { cat: 'music', id: 'cacciatori', name: 'Tamburi dei Venatori' }, 65: { cat: 'board', id: 'b4' },
  70: { cat: 'skin', id: 'pell' }, 75: { cat: 'skin', id: 'gekk' }, 80: { cat: 'music', id: 'leggenda', name: 'Leggenda degli Zoonauti' },
  85: { cat: 'board', id: 'b5' }, 90: { cat: 'frame', id: 'fnova', name: 'Supernova', anim: 'nova', color: '#FF7A3A' }, 95: { cat: 'skin', id: 'brann' },
  100: { cat: 'legend', id: 'leggenda', name: 'Zoonauta Leggendario' },
};

function buildRewards() {
  const out = {}; let ti = 0, di = 0, fi = 0; const cycle = ['title', 'dice', 'title', 'frame']; let ci = 0;
  for (let L = 2; L <= MAX_LEVEL; L++) {
    const sp = SPECIAL[L];
    if (sp) {
      if (sp.cat === 'board') { const b = BOARDS[Number(sp.id.slice(1)) - 1]; out[L] = { cat: 'board', id: sp.id, name: 'Tabellone ' + b[0], color: b[1] }; }
      else if (sp.cat === 'skin') { const s = SKINS.find((x) => x[0] === sp.id); out[L] = { cat: 'skin', id: 'sk_' + s[0], hero: s[0], name: s[1], filter: s[2] }; }
      else if (sp.cat === 'music') out[L] = { cat: 'music', id: sp.id, name: 'Brano: ' + sp.name };
      else if (sp.cat === 'frame') out[L] = { cat: 'frame', id: sp.id, name: 'Cornice ' + sp.name, color: sp.color, anim: sp.anim };
      else out[L] = { cat: 'legend', id: 'leggenda', name: sp.name };
      continue;
    }
    let cat = cycle[ci++ % cycle.length];
    if (cat === 'dice' && di >= DICE.length) cat = 'title';
    if (cat === 'frame' && fi >= FRAMES.length) cat = 'title';
    if (cat === 'title' && ti >= TITLES.length) cat = di < DICE.length ? 'dice' : 'frame';
    if (cat === 'title') { out[L] = { cat, id: 't' + ti, name: TITLES[ti] }; ti++; }
    else if (cat === 'dice') { const d = DICE[di]; out[L] = { cat, id: 'd' + di, name: 'Dadi ' + d[0], fill: d[1], pip: d[2] }; di++; }
    else { const f = FRAMES[fi]; out[L] = { cat, id: 'f' + fi, name: 'Cornice ' + f[0], color: f[1] }; fi++; }
  }
  return out;
}
export const REWARDS = buildRewards();
// il premio finale sblocca un pacchetto d'oro
export const LEGEND_PACK = {
  title: { cat: 'title', id: 'tleg', name: 'Zoonauta Leggendario' },
  dice: { cat: 'dice', id: 'dleg', name: 'Dadi d\'Oro', fill: '#F2C94C', pip: '#7A4A00' },
  frame: { cat: 'frame', id: 'fleg', name: 'Cornice Leggendaria', color: '#F2C94C', anim: 'gold' },
  skin: { cat: 'skin', id: 'sk_gold', hero: '*', name: 'Pelle d\'Oro (tutti gli eroi)', filter: GOLD_SKIN },
};
export const CAT_LABEL = { title: 'Titolo', dice: 'Dadi', frame: 'Cornice', board: 'Tabellone', music: 'Musica', skin: 'Variante eroe', legend: 'Leggendario' };
const DEFAULTS = {
  title: { cat: 'title', id: 'tbase', name: 'Zoonauta' },
  dice: { cat: 'dice', id: 'dbase', name: 'Dadi Avorio', fill: '#EEF2F7', pip: '#0E1626' },
  frame: { cat: 'frame', id: 'fbase', name: 'Cornice di serie', color: null },
  board: { cat: 'board', id: 'bbase', name: 'Tabellone Arca', color: null },
  music: { cat: 'music', id: 'esplora', name: 'Brano: Corridoi silenziosi' },
};

// ---------- stato salvato ----------
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { xp: 0, equip: {}, skins: {}, ...d }; } catch (e) { return { xp: 0, equip: {}, skins: {} }; }
}
let data = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignora */ } };

export const passXp = () => data.xp;
export const passLevel = () => levelInfo(data.xp).level;
// aggiunge PE; restituisce i premi appena sbloccati
export function addXp(n) {
  const before = levelInfo(data.xp).level;
  data.xp = Math.min(XP_TOTAL_MAX, data.xp + Math.max(0, Math.round(n)));
  save();
  const after = levelInfo(data.xp).level;
  const got = [];
  for (let L = before + 1; L <= after; L++) got.push({ level: L, reward: REWARDS[L] });
  return got;
}

// tutti i premi posseduti, per categoria
export function owned() {
  const lv = passLevel(); const o = { title: [DEFAULTS.title], dice: [DEFAULTS.dice], frame: [DEFAULTS.frame], board: [DEFAULTS.board], music: [DEFAULTS.music], skin: [] };
  for (let L = 2; L <= lv; L++) {
    const r = REWARDS[L];
    if (r.cat === 'legend') { for (const k of Object.keys(LEGEND_PACK)) o[k].push(LEGEND_PACK[k]); } else o[r.cat].push(r);
  }
  return o;
}
const find = (cat, id) => (owned()[cat] || []).find((x) => x.id === id);
export function equip(cat, id, hero) {
  if (cat === 'skin') { if (data.skins[hero] === id) delete data.skins[hero]; else data.skins[hero] = id; }
  else data.equip[cat] = id;
  save();
}
export function equipped(cat) { return find(cat, data.equip[cat]) || DEFAULTS[cat]; }
export function skinFor(hero) {
  const id = data.skins[hero]; if (!id) return null;
  const s = find('skin', id); return s && (s.hero === hero || s.hero === '*') ? s : null;
}
export const skinsFor = (hero) => owned().skin.filter((s) => s.hero === hero || s.hero === '*');
// cosmetici del giocatore, da condividere con gli altri in multigiocatore
export function myCosmetics(hero) {
  const fr = equipped('frame'); const sk = hero ? skinFor(hero) : null;
  return { title: equipped('title').name, frame: fr.color ? { color: fr.color, anim: fr.anim || '' } : null, skin: sk ? sk.filter : '', level: passLevel() };
}

// Zoonauti – Pass Zoonauta: un pass a 100 livelli per OGNI eroe, con premi unici e permanenti salvati sul dispositivo.
// L'esperienza guadagnata in partita va al pass dell'eroe che stai usando.
import { HEROES } from './data.js';

const KEY = 'zoo_pass2';
const FOUND_KEY = 'zoo_found';
export const MAX_LEVEL = 100;
export const HERO_IDS = Object.keys(HEROES);

// PE per passare dal livello L al successivo. Una prima partita vale circa un livello,
// poi ogni livello costa di più: completare il pass di un eroe richiede circa 150 partite.
export const needFor = (L) => Math.round((800 * Math.pow(L, 0.25)) / 10) * 10;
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

// ---------- catalogo premi, diverso per ogni eroe ----------
const TITLES = {
  ursa: ['Cucciola dell\'Arca', 'Zampa Gentile', 'Scudo del Branco', 'Guardiana dei Corridoi', 'Pelliccia di Ferro', 'Muro Vivente', 'Abbraccio d\'Acciaio', 'Ruggito Polare', 'Sentinella del Ponte', 'Spalla Sicura', 'Orsa delle Stelle', 'Montagna Paziente', 'Cuore di Ghiacciaio', 'Custode del Branco', 'Zampata Tonante', 'Baluardo dell\'Arca', 'Mai un Passo Indietro', 'Grande Orsa', 'Terremoto in Pelliccia', 'Colosso Gentile', 'Fortezza Ambulante', 'Scudo dei Deboli', 'Ira del Letargo', 'Regina delle Nevi Eterne', 'Pilastro dei Ponti', 'Spezza-Bruti', 'Corazza Stellare', 'Madre del Branco', 'Colosso dei Precursori'],
  rakka: ['Corno Acerbo', 'Testa Dura', 'Sfonda-Porte', 'Carica Cieca', 'Ariete dei Corridoi', 'Pelle di Corazza', 'Polvere e Corna', 'Treno in Corsa', 'Nessun Muro Regge', 'Rompi-Paratie', 'Sbuffo Furioso', 'Corno di Titanio', 'Valanga Grigia', 'Peso Massimo', 'Martello dell\'Arca', 'Zoccoli di Tuono', 'Furia della Savana', 'Spezza-Scudi', 'Bolide di Cobalto', 'Dritto al Bersaglio', 'Frana Vivente', 'Re della Carica', 'Corno Stellare', 'Ariete del Vuoto', 'Impatto Totale', 'Muro Sfondato', 'Tempesta di Corna', 'Signore delle Paratie', 'Furia dei Precursori'],
  vex: ['Codina Furba', 'Sorriso Storto', 'Mille Trucchi', 'Ombra Rossa', 'Lingua d\'Argento', 'Dado Truccato', 'Volpe dei Condotti', 'Finta Perfetta', 'Sguardo Ambiguo', 'Passo Felpato', 'Coda di Fiamma', 'Regina dei Bluff', 'Inafferrabile', 'Maschera di Rame', 'Ladra di Turni', 'Gioco di Prestigio', 'Specchio Ingannevole', 'Labirinto Vivente', 'Nebbia Ramata', 'Tre Mosse Avanti', 'Sussurro nel Buio', 'Illusione Perfetta', 'Mente Contorta', 'Fuoco Fatuo', 'Volpe d\'Etere', 'Ingannatrice Stellare', 'Nessuno la Vede', 'Signora delle Finte', 'Astuzia dei Precursori'],
  kiro: ['Occhio Giovane', 'Mira Ferma', 'Orecchie a Punta', 'Colpo Pulito', 'Lince dei Ponti', 'Respiro Trattenuto', 'Nessun Colpo a Vuoto', 'Ciuffo d\'Oro', 'Silenzio prima dello Sparo', 'Cacciatrice Notturna', 'Occhio di Lince', 'Tiro Impossibile', 'Mira Stellare', 'Freccia Vivente', 'Lontana ma Letale', 'Sguardo Gelido', 'Grilletto d\'Ambra', 'Perforatrice', 'Raggio Preciso', 'Fantasma del Mirino', 'Un Colpo, un Nemico', 'Lince del Vuoto', 'Pupilla di Stella', 'Signora della Distanza', 'Ultima Freccia', 'Caccia Perfetta', 'Tiratrice Spettrale', 'Lince Spettrale', 'Mira dei Precursori'],
  strix: ['Piuma d\'Etere', 'Occhi nella Notte', 'Allieva delle Stelle', 'Saggia dei Condotti', 'Ali Silenziose', 'Lettrice di Rune', 'Voce dell\'Etere', 'Gufa del Tempo', 'Riavvolgi-Destino', 'Mantello di Nebulosa', 'Tempesta Viola', 'Notte senza Fine', 'Sguardo Astrale', 'Guardiana dei Sogni', 'Piuma di Cometa', 'Profetessa dell\'Arca', 'Ali di Galassia', 'Silenzio Cosmico', 'Maestra dell\'Etere', 'Signora delle Orbite', 'Luce nel Buio', 'Vento Siderale', 'Custode del Tempo', 'Occhio dell\'Universo', 'Strega delle Stelle', 'Ali dell\'Aurora', 'Piume di Quasar', 'Gufa Astrale', 'Mente dei Precursori'],
  pell: ['Orecchie Attente', 'Mani Gentili', 'Balzo Leggero', 'Cerotto Stellare', 'Coniglia di Corsia', 'Primo Soccorso', 'Zampa che Cura', 'Salto Lunare', 'Medica dell\'Arca', 'Nessuno Resta Indietro', 'Battito Ritrovato', 'Bende di Seta', 'Lepre dei Ponti', 'Speranza in Corsa', 'Ago d\'Argento', 'Respiro di Vita', 'Coraggio Morbido', 'Balzo nel Vuoto', 'Angelo dei Condotti', 'Infermiera Stellare', 'Lepre di Luna', 'Cuore Instancabile', 'Mani di Luce', 'Seconda Vita', 'Guaritrice Leggera', 'Rinascita', 'Lepre Lunare', 'Salvatrice dell\'Arca', 'Medicina dei Precursori'],
  gekk: ['Chiave Inglese', 'Dita Appiccicose', 'Bulloni e Coda', 'Saldatore Junior', 'Geco dei Cavi', 'Mago dei Circuiti', 'Drone Personale', 'Scrigni Aperti', 'Cortocircuito', 'Ingegnere di Bordo', 'Coda Robotica', 'Zampe sul Soffitto', 'Ottimizzatore', 'Hacker dell\'Arca', 'Motore a Curvatura', 'Progettista Folle', 'Mente di Silicio', 'Re dei Rottami', 'Draco in Prova', 'Scintille e Olio', 'Officina Vivente', 'Signore dei Droni', 'Codice Sorgente', 'Architetto dei Ponti', 'Reattore Acceso', 'Cervello a Ingranaggi', 'Mastro Meccanico', 'Draco-mech', 'Ingegno dei Precursori'],
  brann: ['Piuma Nera', 'Tasche Profonde', 'Affare Fatto', 'Fiuto per i Reperti', 'Corvo dei Mercati', 'Mercante d\'Ombra', 'Prezzo Giusto', 'Contrabbando Fine', 'Ali di Fumo', 'Re del Baratto', 'Becco Lucente', 'Sotto Banco', 'Carico Proibito', 'Rotta Segreta', 'Ladro di Gemme', 'Corvo dei Moli', 'Mercato Nero', 'Sguardo d\'Ossidiana', 'Nessuna Domanda', 'Ali della Fortuna', 'Asta Truccata', 'Barone dei Reperti', 'Signore del Contrabbando', 'Penna d\'Argento', 'Imperatore dei Mercanti', 'Tesoro Nascosto', 'Ali d\'Ossidiana', 'Corvo Imperatore', 'Patto dei Precursori'],
};
const LEGEND_TITLE = { ursa: 'Ursa Leggendaria', rakka: 'Rakka Leggendario', vex: 'Vex Leggendaria', kiro: 'Kiro Leggendaria', strix: 'Strix Leggendaria', pell: 'Pell Leggendaria', gekk: 'Gekk Leggendario', brann: 'Brann Leggendario' };
const HERO_MUSIC = {
  ursa: ['aurora', 'Aurora polare'], rakka: ['cacciatori', 'Tamburi della Carica'], vex: ['vicoli', 'Vicoli di Rame'], kiro: ['mirino', 'Nel Mirino'],
  strix: ['nebulosa', 'Nebulosa'], pell: ['luna', 'Ninna nanna lunare'], gekk: ['cristalli', 'Circuiti di Cristallo'], brann: ['leggenda', 'Rotta del Corvo'],
};
const DICE = [
  ['Rubino', '#E5484D'], ['Smeraldo', '#3FA585'], ['Zaffiro', '#3A6FD8'], ['Ambra', '#F2A541'], ['Ametista', '#8E5CD9'], ['Ossidiana', '#1B1F2A'],
  ['Corallo', '#FF7A59'], ['Ghiaccio', '#BFEFFF'], ['Menta', '#9FF0C8'], ['Lava', '#8B1E1E'], ['Notte', '#0E1626'], ['Rame', '#B5562F'],
  ['Quarzo rosa', '#F4B6C9'], ['Oro antico', '#C9A24A'], ['Plasma', '#B794F6'], ['Ruggine', '#7A4A2A'], ['Neon', '#12301F'], ['Fumo', '#6E7A99'],
  ['Sabbia', '#E0C9A6'], ['Cristallide', '#6FD3F5'], ['Giada', '#00A86B'], ['Tormalina', '#C2306B'], ['Lapislazzuli', '#26619C'], ['Granato', '#6E0F1F'],
  ['Topazio', '#FFC87C'], ['Opale', '#E8F1F2'], ['Basalto', '#3B3B3B'], ['Perla', '#F4EFE0'],
];
const FRAMES = [
  ['Rame', '#C8743E'], ['Smeraldo', '#3FD08A'], ['Cobalto', '#3A6FD8'], ['Rubino', '#E5484D'], ['Ametista', '#A070F0'], ['Corallo', '#FF7A59'],
  ['Lime', '#B5F03A'], ['Ghiaccio', '#BFEFFF'], ['Magenta', '#F03AB5'], ['Ambra', '#F2A541'], ['Argento', '#D6DEE8'], ['Turchese', '#2FD5C8'],
  ['Lavanda', '#C9B2FA'], ['Pesca', '#FFB48A'], ['Bronzo', '#A8783A'], ['Viola notte', '#6A3AD8'], ['Acquamarina', '#7FF0D0'], ['Cremisi', '#B8323A'],
  ['Perla', '#F4EFE0'], ['Giada', '#00A86B'], ['Oliva', '#8DA33A'], ['Senape', '#D4A017'], ['Cielo', '#6EC6FF'], ['Rosa', '#FF8FB8'],
  ['Indaco', '#4B4BD8'], ['Cenere', '#8A93A6'], ['Petrolio', '#1F7A8C'], ['Vinaccia', '#7A2048'],
];
const SKINS = [
  ['Polare', 'saturate(.25) brightness(1.25)'], ['Ombra', 'brightness(.72) saturate(1.3) hue-rotate(250deg)'], ['Cremisi', 'hue-rotate(320deg) saturate(1.6)'],
  ['Aurora', 'hue-rotate(120deg) saturate(1.4)'], ['Cobalto', 'hue-rotate(200deg) saturate(1.3)'], ['Fiamma', 'hue-rotate(-30deg) saturate(1.8)'],
  ['Cristallo', 'saturate(.6) brightness(1.15) contrast(1.25) hue-rotate(160deg)'], ['Cosmica', 'invert(1) hue-rotate(180deg) saturate(1.4)'],
];
const GOLD_SKIN = 'sepia(1) saturate(3.2) hue-rotate(-12deg) brightness(1.1)';

// piccoli strumenti per i colori
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (h) => { const [r, g, b] = hex2rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
// rimescola in modo sempre uguale per lo stesso eroe
function shuffled(list, seed) {
  const a = [...list]; let s = 0; for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// livelli con premi speciali (uguali come struttura, diversi nel contenuto per ogni eroe)
const SKIN_LV = [10, 20, 30, 40, 60, 70, 80, 90];
function buildHeroRewards(hero) {
  const H = HEROES[hero]; const hc = H.color; const out = {};
  const skins = shuffled(SKINS, hero); const dice = shuffled(DICE, hero + 'd'); const frames = shuffled(FRAMES, hero + 'f');
  let ti = 0, di = 0, fi = 0, ci = 0; const cycle = ['title', 'dice', 'frame'];
  for (let L = 2; L <= MAX_LEVEL; L++) {
    const base = { hero, level: L };
    const si = SKIN_LV.indexOf(L);
    if (si >= 0) { const s = skins[si]; out[L] = { ...base, cat: 'skin', id: `${hero}_sk${si}`, name: `${H.name} ${s[0]}`, filter: s[1] }; continue; }
    if (L === 25) { out[L] = { ...base, cat: 'board', id: `${hero}_b1`, name: `Tabellone di ${H.name}`, color: mix(hc, '#0B0F1A', 0.55) }; continue; }
    if (L === 75) { out[L] = { ...base, cat: 'board', id: `${hero}_b2`, name: `Tabellone ${H.evo.name}`, color: mix(hc, '#5A2A8A', 0.5) }; continue; }
    if (L === 45) { out[L] = { ...base, cat: 'frame', id: `${hero}_fp`, name: `Cornice Plasma di ${H.name}`, color: hc, color2: '#FFFFFF', anim: 'plasma' }; continue; }
    if (L === 50) { const m = HERO_MUSIC[hero]; out[L] = { ...base, cat: 'music', id: m[0], name: 'Brano: ' + m[1] }; continue; }
    if (L === 85) { out[L] = { ...base, cat: 'frame', id: `${hero}_fn`, name: `Cornice Supernova di ${H.name}`, color: hc, color2: '#FFD24D', anim: 'nova' }; continue; }
    if (L === 100) { out[L] = { ...base, cat: 'legend', id: `${hero}_leg`, name: LEGEND_TITLE[hero] }; continue; }
    let cat = cycle[ci++ % cycle.length];
    if (cat === 'title' && ti >= TITLES[hero].length) cat = di < dice.length ? 'dice' : 'frame';
    if (cat === 'dice' && di >= dice.length) cat = fi < frames.length ? 'frame' : 'title';
    if (cat === 'frame' && fi >= frames.length) cat = ti < TITLES[hero].length ? 'title' : 'dice';
    if (cat === 'title') { out[L] = { ...base, cat, id: `${hero}_t${ti}`, name: TITLES[hero][ti] }; ti++; }
    else if (cat === 'dice') { const d = dice[di]; out[L] = { ...base, cat, id: `${hero}_d${di}`, name: 'Dadi ' + d[0], fill: d[1], pip: lum(d[1]) > 0.62 ? mix(hc, '#0B0F1A', 0.55) : hc }; di++; }
    else { const f = frames[fi]; out[L] = { ...base, cat, id: `${hero}_f${fi}`, name: 'Cornice ' + f[0], color: f[1], color2: hc }; fi++; }
  }
  return out;
}
export const REWARDS = Object.fromEntries(HERO_IDS.map((h) => [h, buildHeroRewards(h)]));
// il premio finale di ogni eroe sblocca il suo pacchetto d'oro
export function legendPack(hero) {
  const H = HEROES[hero];
  return {
    title: { hero, level: 100, cat: 'title', id: `${hero}_tleg`, name: LEGEND_TITLE[hero] },
    dice: { hero, level: 100, cat: 'dice', id: `${hero}_dleg`, name: `Dadi d'Oro di ${H.name}`, fill: '#F2C94C', pip: mix(H.color, '#0B0F1A', 0.4) },
    frame: { hero, level: 100, cat: 'frame', id: `${hero}_fleg`, name: `Cornice Leggendaria di ${H.name}`, color: '#F2C94C', color2: H.color, anim: 'gold' },
    skin: { hero, level: 100, cat: 'skin', id: `${hero}_skgold`, name: `${H.name} d'Oro`, filter: GOLD_SKIN },
  };
}
export const CAT_LABEL = { title: 'Titolo', dice: 'Dadi', frame: 'Cornice', board: 'Tabellone', music: 'Musica', skin: 'Variante eroe', legend: 'Leggendario' };
export const DEFAULTS = {
  title: { cat: 'title', id: 'tbase', name: 'Zoonauta' },
  dice: { cat: 'dice', id: 'dbase', name: 'Dadi Avorio', fill: '#EEF2F7', pip: '#0E1626' },
  frame: { cat: 'frame', id: 'fbase', name: 'Cornice di serie', color: null },
  board: { cat: 'board', id: 'bbase', name: 'Tabellone Arca', color: null },
  music: { cat: 'music', id: 'esplora', name: 'Brano: Corridoi silenziosi' },
};

// tutti i premi del gioco, uno per riga (per il Magazzino)
export function allRewards() {
  const list = [];
  for (const h of HERO_IDS) {
    for (let L = 2; L <= MAX_LEVEL; L++) { const r = REWARDS[h][L]; if (r.cat !== 'legend') list.push(r); }
    list.push(...Object.values(legendPack(h)));
  }
  return list;
}

// ---------- stato salvato ----------
function load() {
  const empty = { xp: {}, equip: {}, skins: {} };
  try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { ...empty, ...d, xp: { ...(d.xp || {}) } }; } catch (e) { return empty; }
}
let data = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignora */ } };

export const heroXp = (h) => data.xp[h] || 0;
export const heroLevel = (h) => levelInfo(heroXp(h)).level;
export const totalLevel = () => HERO_IDS.reduce((a, h) => a + heroLevel(h), 0);
// aggiunge PE al pass dell'eroe; restituisce i premi appena sbloccati
export function addXp(hero, n) {
  if (!REWARDS[hero]) return [];
  const before = heroLevel(hero);
  data.xp[hero] = Math.min(XP_TOTAL_MAX, heroXp(hero) + Math.max(0, Math.round(n)));
  save();
  const after = heroLevel(hero);
  const got = [];
  for (let L = before + 1; L <= after; L++) got.push({ hero, level: L, reward: REWARDS[hero][L] });
  return got;
}
export const isUnlocked = (r) => !r.hero || heroLevel(r.hero) >= r.level;

// tutti i premi posseduti, per categoria (i cosmetici sbloccati con un eroe si usano con tutti, le varianti solo con il loro eroe)
export function owned() {
  const o = { title: [DEFAULTS.title], dice: [DEFAULTS.dice], frame: [DEFAULTS.frame], board: [DEFAULTS.board], music: [DEFAULTS.music], skin: [] };
  for (const r of allRewards()) if (isUnlocked(r)) o[r.cat].push(r);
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
  const s = find('skin', id); return s && s.hero === hero ? s : null;
}
export const skinsFor = (hero) => owned().skin.filter((s) => s.hero === hero);
// cosmetici del giocatore, da condividere con gli altri in multigiocatore
export function myCosmetics(hero) {
  const fr = equipped('frame'); const sk = hero ? skinFor(hero) : null;
  return { title: equipped('title').name, frame: fr.color ? { color: fr.color, color2: fr.color2 || '', anim: fr.anim || '' } : null, skin: sk ? sk.filter : '', level: hero ? heroLevel(hero) : 1 };
}

// ---------- Reperti trovati in partita (per il Magazzino) ----------
let found = (() => { try { return JSON.parse(localStorage.getItem(FOUND_KEY) || '{}'); } catch (e) { return {}; } })();
export const isFound = (id) => !!found[id];
export function markFound(ids) {
  let ch = false;
  for (const id of ids) if (!found[id]) { found[id] = Date.now(); ch = true; }
  if (ch) { try { localStorage.setItem(FOUND_KEY, JSON.stringify(found)); } catch (e) { /* ignora */ } }
  return ch;
}

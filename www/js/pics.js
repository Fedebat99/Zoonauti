// Zoonauti – grafiche caricate nella cartella www/art/.
// All'avvio controlla quali file ci sono: dove un file manca, il gioco usa la grafica disegnata.
export const HERO_IDS = ['ursa', 'rakka', 'vex', 'kiro', 'strix', 'pell', 'gekk', 'brann'];
const FOES = ['segugio', 'trappolatore', 'cacciatore', 'cecchino', 'domatore', 'scheggia', 'prisma', 'colosso', 'specchio', 'cantore', 'esploratore', 'teriomorfo', 'bruto'];
const BOSS_IDS = ['vharok', 'sssyra', 'regina', 'zoonauta'];
const OBJ = { C: 'scrigno', L: 'scrigno_sigillato', K: 'chiave', H: 'kit_medico', O: 'bombola', E: 'gemma', M: 'mercante', P: 'prigioniero', A: 'altare', Z: 'trappola' };
const REP = ['blaster', 'lama', 'artigli', 'scudo', 'esoscheletro', 'jetpack', 'stim', 'nano', 'siero', 'bombola', 'granata', 'cristallo', 'occhio', 'esca'];
const TILES = ['pavimento_a', 'pavimento_b', 'pavimento_c', 'ostacolo', 'muro', 'difficile', 'contaminata', 'ingresso', 'ponte_comando'];
const BGS = ['menu', 'partita', 'pass', 'ascensore', 'vittoria', 'sconfitta'];

const NAMES = [
  ...HERO_IDS.flatMap((h) => [`eroe_${h}.png`, `evo_${h}.png`]),
  ...FOES.map((f) => `nemico_${f}.png`),
  ...BOSS_IDS.flatMap((b) => [`boss_${b}.png`, `boss_${b}_scena.jpg`]),
  ...Object.values(OBJ).map((o) => `ogg_${o}.png`), 'ogg_drone.png',
  ...REP.map((r) => `rep_${r}.png`),
  ...TILES.map((t) => `casella_${t}.jpg`),
  ...BGS.map((b) => `sfondo_${b}.jpg`),
  'logo.png',
];

const OK = new Set();
export const has = (n) => OK.has(n);
export const url = (n) => 'art/' + n;
export const count = () => OK.size;

// prova a caricare ogni file; chiama done() una volta sola, alla fine
export function loadPics(done) {
  let left = NAMES.length;
  const end = () => { if (--left === 0) done(); };
  for (const n of NAMES) {
    const i = new Image();
    i.onload = () => { OK.add(n); end(); };
    i.onerror = end;
    i.src = url(n);
  }
}

// ---------- eroi ----------
export function heroPic(hero, evo) {
  if (evo && has(`evo_${hero}.png`)) return `evo_${hero}.png`;
  return has(`eroe_${hero}.png`) ? `eroe_${hero}.png` : null;
}
// posizione del volto nei ritratti 720×960: centro x, centro y (frazioni) e lato del riquadro (frazione della larghezza)
const FACE = {
  eroe_ursa: [0.47, 0.225, 0.26], eroe_rakka: [0.43, 0.20, 0.26], eroe_vex: [0.45, 0.21, 0.25], eroe_kiro: [0.47, 0.27, 0.26],
  eroe_strix: [0.43, 0.24, 0.26], eroe_pell: [0.47, 0.36, 0.27], eroe_gekk: [0.47, 0.20, 0.26], eroe_brann: [0.53, 0.19, 0.25],
  evo_ursa: [0.42, 0.15, 0.24], evo_rakka: [0.37, 0.24, 0.28], evo_vex: [0.52, 0.21, 0.17], evo_kiro: [0.50, 0.24, 0.27],
  evo_strix: [0.47, 0.20, 0.30], evo_pell: [0.50, 0.35, 0.25], evo_gekk: [0.40, 0.25, 0.27], evo_brann: [0.43, 0.24, 0.27],
};
// zoom: quanto spazio attorno al volto (1.2 = solo il viso, 2.2 = testa e spalle per i ritratti nel cerchio)
export function faceCss(hero, evo, zoom = 1.2) {
  const n = heroPic(hero, evo); if (!n) return null;
  let [cx, cy, s0] = FACE[n.replace('.png', '')] || [0.5, 0.2, 0.3];
  const s = Math.min(0.98, s0 * zoom);
  if (zoom > 1.5) cy += s0 * 0.35; // un po' più in basso, per includere le spalle
  const k = 1 / s; const kh = (4 / 3) / s; // dimensioni dell'immagine rispetto al riquadro
  const px = ((0.5 - cx * k) / (1 - k)) * 100; const py = ((0.5 - cy * kh) / (1 - kh)) * 100;
  return `background-image:url(${url(n)});background-size:${(k * 100).toFixed(1)}% auto;background-position:${px.toFixed(1)}% ${py.toFixed(1)}%;background-repeat:no-repeat;background-color:#1B2438;`;
}
export function portraitCss(hero, evo) {
  const n = heroPic(hero, evo); if (!n) return null;
  return `background-image:url(${url(n)});background-size:cover;background-position:50% 0;background-repeat:no-repeat;`;
}

// ---------- nemici, boss, oggetti, Reperti ----------
const img = (n, cls) => `<img class="${cls} pic" src="${url(n)}" alt="" draggable="false">`;
export function foeImg(e, cls = '') {
  const n = e.boss ? `boss_${e.bossId}.png` : `nemico_${e.type}.png`;
  return has(n) ? img(n, cls) : null;
}
export function droneImg(cls = '') { return has('ogg_drone.png') ? img('ogg_drone.png', cls) : null; }
export function objImg(sym, cls = '') { const n = OBJ[sym] && `ogg_${OBJ[sym]}.png`; return n && has(n) ? img(n, cls) : null; }
export function itemImg(id, cls = '') {
  const cand = id === 'eso' ? ['rep_esoscheletro.png'] : id === 'chiave' ? ['ogg_chiave.png'] : id === 'bombola' ? ['rep_bombola.png', 'ogg_bombola.png'] : [`rep_${id}.png`];
  const n = cand.find(has);
  return n ? img(n, cls) : null;
}

// ---------- caselle ----------
const tile = (n, size, pos) => (has(n) ? `background-image:url(${url(n)});background-size:${size};background-position:${pos};background-repeat:no-repeat;` : null);
const quad = (c, r) => `${(c % 2) * 100}% ${(r % 2) * 100}%`;
export function tileCss(terr, c, r, opt = {}) {
  if (terr === 'X') return tile('casella_ostacolo.jpg', 'cover', 'center');
  if (terr === 'W') return tile('casella_muro.jpg', 'cover', 'center');
  if (terr === 'D') return tile('casella_difficile.jpg', '200% 200%', quad(c, r));
  if (terr === 'V') return tile('casella_contaminata.jpg', '200% 200%', quad(c, r));
  if (opt.boss) return tile('casella_ponte_comando.jpg', '200% 200%', quad(c, r));
  if (opt.entry) return tile('casella_ingresso.jpg', 'cover', 'center');
  const h = (c * 7 + r * 13 + (opt.seed || 0)) % 11;
  if (h === 0 && has('casella_pavimento_c.jpg')) return tile('casella_pavimento_c.jpg', 'cover', 'center');
  const n = h % 3 === 1 && has('casella_pavimento_b.jpg') ? 'casella_pavimento_b.jpg' : 'casella_pavimento_a.jpg';
  return tile(n, '300% 300%', `${(c % 3) * 50}% ${(r % 3) * 50}%`);
}

// ---------- sfondi ----------
export function bgFor(key) { return has(key) ? url(key) : null; }

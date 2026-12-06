// Zoonauti – generatore di moduli: ogni stanza viene creata al momento, con nome, nemici,
// ostacoli e oggetti sempre diversi. Il tema decide cosa è probabile trovarci.
const W = 5;
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const between = (a, b) => a + rnd(b - a + 1);
const K = (c) => c[0] + ',' + c[1];

// foes: quanti punti di comparsa dei nemici; obj: [simbolo, min, max]; X/D/V: quante caselle di quel terreno
export const THEMES = [
  { key: 'servizio', w: 3, foes: [1, 2], obj: [['C', 0, 1], ['O', 0, 1]], X: [0, 2], walls: 0.3,
    names: ['Corridoio di servizio', 'Condotto di aerazione', 'Passaggio tecnico', 'Galleria di manutenzione', 'Cunicolo dei cavi', 'Tunnel di raffreddamento'] },
  { key: 'hangar', w: 3, foes: [1, 2], obj: [['C', 1, 1]], X: [2, 3],
    names: ['Hangar secondario', 'Baia di carico', 'Rimessa delle navette', 'Molo d\'attracco', 'Deposito merci'] },
  { key: 'laboratorio', w: 2, foes: [2, 2], obj: [['L', 1, 1], ['H', 0, 1]], X: [1, 1], lootBonus: true,
    names: ['Laboratorio abbandonato', 'Archivio dei dati', 'Sala esperimenti', 'Laboratorio di xenobiologia'] },
  { key: 'macchine', w: 2, foes: [2, 2], obj: [['E', 1, 1], ['Z', 0, 1]], X: [2, 3],
    names: ['Sala macchine', 'Reattore ausiliario', 'Centrale energetica', 'Sala pompe'] },
  { key: 'serra', w: 2, foes: [1, 2], obj: [['H', 1, 1]], D: [4, 6],
    names: ['Serra aliena', 'Giardino idroponico', 'Coltura selvaggia', 'Foresta in vitro'] },
  { key: 'geode', w: 1, foes: [2, 3], obj: [['E', 1, 2]], X: [3, 4], crystalDif: true,
    names: ['Geode madre', 'Caverna di cristallo', 'Grotta scintillante', 'Cuore di quarzo'] },
  { key: 'osservazione', w: 2, foes: [1, 2], obj: [['E', 0, 1], ['O', 0, 1]], rangeBonus: true,
    names: ['Ponte di osservazione', 'Cupola stellare', 'Belvedere panoramico', 'Sala dei telescopi'] },
  { key: 'caccia', w: 2, foes: [2, 2], obj: [['C', 1, 1], ['Z', 2, 2]], X: [1, 2],
    names: ['Campo di caccia', 'Riserva dei Venatori', 'Arena insanguinata', 'Terreno di trappole'] },
  { key: 'nido', w: 2, foes: [1, 2], obj: [['E', 0, 1]], V: [2, 4],
    names: ['Nido vetrificato', 'Covo contaminato', 'Alveare di cristallo', 'Incubatoio'] },
  { key: 'armeria', w: 2, foes: [1, 1], obj: [['C', 2, 2]], X: [1, 2],
    names: ['Armeria', 'Arsenale', 'Santabarbara', 'Magazzino armi'] },
  { key: 'caveau', w: 1, foes: [2, 2], obj: [['L', 1, 1]], X: [0, 1],
    names: ['Caveau', 'Camera blindata', 'Tesoreria dei Precursori'] },
  { key: 'alloggi', w: 2, foes: [1, 1], obj: [['H', 1, 1]], X: [1, 2],
    names: ['Alloggi dell\'equipaggio', 'Dormitorio', 'Mensa abbandonata', 'Cabine ufficiali'] },
  { key: 'infermeria', w: 1, foes: [0, 0], obj: [['H', 2, 2], ['O', 0, 1]],
    names: ['Infermeria', 'Ambulatorio di bordo', 'Clinica d\'emergenza'] },
  { key: 'bazar', w: 1, foes: [0, 0], obj: [['M', 1, 1], ['E', 1, 1]], X: [1, 2],
    names: ['Bazar del Pangolino', 'Emporio del Pangolino', 'Mercatino di bordo'] },
  { key: 'deposito', w: 1, foes: [1, 1], obj: [['O', 2, 2]], X: [1, 1],
    names: ['Deposito d\'ossigeno', 'Riserva d\'aria', 'Sala bombole'] },
  { key: 'celle', w: 1, foes: [1, 1], obj: [['P', 1, 2]], X: [1, 2],
    names: ['Celle criogeniche', 'Prigione di bordo', 'Sala di stasi'] },
  { key: 'altare', w: 1, foes: [2, 2], obj: [['A', 1, 1], ['Z', 0, 1]],
    names: ['Altare dei Precursori', 'Santuario antico', 'Cappella stellare'] },
];

function pickTheme(exclude) {
  const list = THEMES.filter((t) => !exclude.includes(t.key));
  let r = Math.random() * list.reduce((a, t) => a + t.w, 0);
  for (const t of list) { r -= t.w; if (r < 0) return t; }
  return list[0];
}

// tutte le caselle percorribili sono raggiungibili dall'ingresso?
function connected(block) {
  const start = [2, 4]; if (block.has(K(start))) return false;
  const seen = new Set([K(start)]); const q = [start];
  while (q.length) {
    const [x, y] = q.shift();
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const n = [x + dx, y + dy]; const k = K(n);
      if (n[0] < 0 || n[0] >= W || n[1] < 0 || n[1] >= W || block.has(k) || seen.has(k)) continue;
      seen.add(k); q.push(n);
    }
  }
  return seen.size === W * W - block.size;
}

function layout(t) {
  const grid = {}; const used = new Set(); const block = new Set();
  const add = (sym, c) => { (grid[sym] = grid[sym] || []).push(c); used.add(K(c)); };
  const free = (rows, cols = [0, 1, 2, 3, 4]) => { const out = []; for (const r of rows) for (const c of cols) if (!used.has(K([c, r]))) out.push([c, r]); return out; };
  const inner = t.walls && Math.random() < t.walls;
  const cols = inner ? [1, 2, 3] : [0, 1, 2, 3, 4];
  if (inner) for (const c of [0, 4]) for (let r = 0; r < W; r++) { add('W', [c, r]); block.add(K([c, r])); }
  // nemici: in alto, su colonne diverse quando possibile
  const nf = between(t.foes[0], t.foes[1]);
  const taken = [];
  for (const color of ['R', 'N', 'G'].slice(0, nf)) {
    let opts = free(color === 'R' ? [0] : [0, 1], cols).filter((c) => !taken.some((x) => Math.abs(x[0] - c[0]) < 2));
    if (!opts.length) opts = free([0, 1], cols);
    const c = pick(opts); taken.push(c); add(color, c);
  }
  // terreni
  for (const sym of ['X', 'D', 'V']) {
    if (!t[sym]) continue;
    const n = between(t[sym][0], t[sym][1]);
    for (let i = 0; i < n; i++) {
      // gli ostacoli non si toccano tra loro: niente muri lunghi che chiudono i nemici
      const near = (c) => (grid.X || []).some((x) => Math.abs(x[0] - c[0]) <= 1 && Math.abs(x[1] - c[1]) <= 1);
      const opts = free([1, 2, 3], cols).filter((c) => sym !== 'X' || (!(c[0] === 2 && c[1] === 3) && !near(c)));
      if (!opts.length) break;
      const c = pick(opts); add(sym, c); if (sym === 'X') block.add(K(c));
    }
  }
  // oggetti
  for (const [sym, a, b] of t.obj) {
    const n = between(a, b);
    for (let i = 0; i < n; i++) {
      const rows = sym === 'Z' ? [1, 2, 3] : sym === 'M' ? [1, 2] : [0, 1, 2, 3];
      const opts = free(rows, cols); if (!opts.length) break;
      add(sym, pick(opts));
    }
  }
  return connected(block) ? grid : null;
}

// crea un modulo nuovo; id unico dentro la partita
export function makeModule(id, exclude = []) {
  const t = pickTheme(exclude);
  let grid = null;
  for (let i = 0; i < 40 && !grid; i++) grid = layout(t);
  if (!grid) grid = { R: [[2, 0]] };
  const m = { id, theme: t.key, name: pick(t.names), grid };
  if (t.lootBonus) m.lootBonus = true;
  if (t.crystalDif) m.crystalDif = true;
  if (t.rangeBonus) m.rangeBonus = true;
  return m;
}

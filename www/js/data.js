// Zoonauti – dati delle carte (dal regolamento)

export const HEROES = {
  ursa: {
    name: 'Ursa', animal: 'Orsa', role: 'Guardiana', color: '#4FD1C5',
    base: { pv: 6, att: 2, dan: 1, dif: 8, mov: 2, gitt: 1,
      ability: { id: 'zampata', name: 'Zampata', text: 'Un attacco contro ogni nemico adiacente.' },
      talent: { name: 'Pelle di quercia', text: 'Una volta per scontro annulli un colpo subito.' },
      spark: 'In un round almeno 2 nemici ti attaccano e resti in piedi.' },
    evo: { name: 'Ursa Colosso', pv: 6, att: 3, dan: 2, dif: 10, mov: 2, gitt: 1,
      ability: { id: 'terremoto', name: 'Terremoto', text: 'Un attacco contro ogni nemico entro distanza 2; quelli colpiti vengono spinti indietro di 1.' },
      talent: { name: 'Pelle di quercia', text: 'Annulli il primo colpo che subisci in ogni round.' } },
  },
  rakka: {
    name: 'Rakka', animal: 'Rinoceronte', role: 'Sfondatore', color: '#F2A541',
    base: { pv: 6, att: 3, dan: 1, dif: 9, mov: 2, gitt: 1,
      ability: { id: 'carica', name: 'Carica', text: 'Muovi in linea retta fino a 4 caselle attraverso i nemici e attacchi ognuno che attraversi. Scegli la casella d\'arrivo (deve essere libera).' },
      talent: { name: 'Inarrestabile', text: 'Rete, spinte, terreno difficile e trappole non hanno effetto su di te.' },
      spark: 'Sconfiggi 2 nemici con una sola Carica.' },
    evo: { name: 'Rakka Ariete', pv: 6, att: 4, dan: 2, dif: 9, mov: 3, gitt: 1,
      ability: { id: 'carica', name: 'Carica tellurica', text: 'Come la Carica, fino a 5 caselle e con +1 Dan; i nemici colpiti saltano il prossimo turno.' },
      talent: { name: 'Inarrestabile', text: 'Rete, spinte, terreno difficile e trappole non hanno effetto su di te.' } },
  },
  vex: {
    name: 'Vex', animal: 'Volpe', role: 'Ingannatrice', color: '#FF7A59',
    base: { pv: 5, att: 2, dan: 1, dif: 9, mov: 4, gitt: 1,
      ability: { id: 'inganno', name: 'Inganno', text: 'Scambia di posto due figure sulla griglia entro distanza 3 da te (te compresa).' },
      talent: { name: 'Scaltra', text: 'Una volta per round, se un tuo attacco manca, giri un dado sulla faccia opposta (automatico se basta a colpire).' },
      spark: 'Finisci uno scontro senza aver subito danni.' },
    evo: { name: 'Vex Volpe d\'Etere', pv: 5, att: 3, dan: 1, dif: 11, mov: 5, gitt: 1,
      ability: { id: 'illusione', name: 'Illusione', text: 'Scambia di posto due figure qualsiasi, poi attacchi un nemico adiacente.' },
      talent: { name: 'Scaltra', text: 'Vale anche sui colpi dei nemici contro di te.' } },
  },
  kiro: {
    name: 'Kiro', animal: 'Lince', role: 'Tiratrice', color: '#E6C15A',
    base: { pv: 6, att: 2, dan: 1, dif: 9, mov: 3, gitt: 4,
      ability: { id: 'mira', name: 'Mira', text: 'Un attacco con un dado già sul 6: tiri solo l\'altro.' },
      talent: { name: 'Occhi di lince', text: 'Quando scegli un Modulo ne giri 3 invece di 2.' },
      spark: 'Sconfiggi un nemico a distanza 4 o più.' },
    evo: { name: 'Kiro Lince Spettrale', pv: 6, att: 3, dan: 2, dif: 9, mov: 4, gitt: 5,
      ability: { id: 'perforante', name: 'Colpo perforante', text: 'Un attacco con un dado sul 6 contro ogni nemico sulla linea verso il bersaglio.' },
      talent: { name: 'Occhi di lince', text: 'Giri 3 Moduli, e le figure non ti bloccano la linea di vista.' } },
  },
  strix: {
    name: 'Strix', animal: 'Gufa', role: 'Eteromante', color: '#B794F6',
    base: { pv: 5, att: 1, dan: 1, dif: 9, mov: 3, gitt: 3, flying: true,
      ability: { id: 'tempesta', name: 'Tempesta d\'Etere', text: 'Un attacco contro un nemico entro 3 e contro ogni nemico adiacente a lui.' },
      talent: { name: 'Riavvolgere', text: 'Una volta per scontro fai ritirare il primo colpo che un nemico ti mette a segno. Volante.' },
      spark: 'Colpisci 2 o più nemici con una sola azione.' },
    evo: { name: 'Strix Gufa Astrale', pv: 5, att: 2, dan: 2, dif: 9, mov: 4, gitt: 4, flying: true,
      ability: { id: 'supernova', name: 'Supernova', text: 'Un attacco contro ogni nemico entro distanza 2.' },
      talent: { name: 'Riavvolgere', text: 'Due volte per scontro. Volante.' } },
  },
  pell: {
    name: 'Pell', animal: 'Coniglia', role: 'Medica', color: '#5FD0A8',
    base: { pv: 6, att: 1, dan: 1, dif: 9, mov: 3, gitt: 2, jumper: true,
      ability: { id: 'cura', name: 'Nano-cura', text: 'Curi 2 PV a te o a un alleato, ovunque si trovi.' },
      talent: { name: 'Balzo', text: 'Quando muovi puoi saltare sopra ostacoli e nemici.' },
      spark: 'Curi un eroe che aveva 1 o 2 PV.' },
    evo: { name: 'Pell Lepre Lunare', pv: 6, att: 2, dan: 1, dif: 10, mov: 4, gitt: 2, jumper: true,
      ability: { id: 'rinascita', name: 'Rinascita', text: 'Curi 2 PV a ogni eroe (in solitario 3 PV a te).' },
      talent: { name: 'Balzo', text: 'Evolvendosi dona alla squadra un Soccorso in più.' } },
  },
  gekk: {
    name: 'Gekk', animal: 'Geco', role: 'Ingegnere', color: '#6E93D6',
    base: { pv: 6, att: 2, dan: 1, dif: 9, mov: 3, gitt: 1,
      ability: { id: 'drone', name: 'Drone', text: 'Schieri un drone (3 PV, Att +2, Dif 8) su una casella vicina, o sposti quello che hai fino a 3; poi attacca un nemico adiacente.' },
      talent: { name: 'Scassinatore', text: 'Apri gli scrigni sigillati senza tirare.' },
      spark: 'Il tuo drone sconfigge un nemico.' },
    evo: { name: 'Gekk Draco-mech', pv: 6, att: 3, dan: 2, dif: 10, mov: 3, gitt: 2,
      ability: { id: 'drone', name: 'Stormo', text: 'Fino a 2 droni da 4 PV (Att +3, Dif 9): ne schieri o sposti uno, poi attaccano tutti.' },
      talent: { name: 'Scassinatore', text: 'Apri gli scrigni sigillati senza tirare.' } },
  },
  brann: {
    name: 'Brann', animal: 'Corvo', role: 'Contrabbandiere', color: '#A9B4C6',
    base: { pv: 5, att: 2, dan: 1, dif: 9, mov: 3, gitt: 2, flying: true,
      ability: { id: 'razzia', name: 'Razzia', text: 'Una volta per scontro peschi 1 Reperto.' },
      talent: { name: 'Contrabbando', text: 'Dal Mercante i Reperti costano 1 PX in meno. Puoi regalare Reperti agli alleati. Volante.' },
      spark: 'Guadagni 3 o più PX nello stesso Modulo.' },
    evo: { name: 'Brann Corvo Imperatore', pv: 6, att: 3, dan: 2, dif: 10, mov: 4, gitt: 3, flying: true,
      ability: { id: 'saccheggio', name: 'Saccheggio', text: 'Una volta per scontro peschi 1 Reperto e fai un attacco.' },
      talent: { name: 'Contrabbando', text: 'E ogni nemico sconfitto ti dà 1 PX in più. Volante.' } },
  },
};

// nemici: pv, att, dan, dif, mov, gitt
export const ENEMIES = {
  segugio:   { name: 'Segugio da caccia', fam: 'Venatori', tier: 'minore', pv: 1, att: 1, dan: 1, dif: 7, mov: 3, gitt: 1, px: 1, text: 'Veloce.' },
  trappolatore: { name: 'Trappolatore', fam: 'Venatori', tier: 'minore', pv: 2, att: 0, dan: 1, dif: 7, mov: 2, gitt: 2, px: 1, text: 'Rete: se ti colpisce non puoi muoverti nel prossimo turno.', net: true },
  scheggia:  { name: 'Scheggia vagante', fam: 'Cristallidi', tier: 'minore', pv: 1, att: 0, dan: 1, dif: 8, mov: 3, gitt: 1, px: 1, text: 'Branco: compaiono in 2.', pack: true },
  prisma:    { name: 'Prisma', fam: 'Cristallidi', tier: 'minore', pv: 2, att: 1, dan: 1, dif: 8, mov: 0, gitt: 4, px: 1, text: 'Immobile. +1 Att se adiacente a un altro Cristallide.' },
  esploratore: { name: 'Esploratore vetrificato', fam: 'Vetrificati', tier: 'minore', pv: 2, att: 0, dan: 1, dif: 8, mov: 2, gitt: 1, px: 2, text: 'Contagio quando colpisce.', contagio: true },
  cacciatore: { name: 'Cacciatore di trofei', fam: 'Venatori', tier: 'elite', pv: 4, att: 2, dan: 1, dif: 9, mov: 3, gitt: 1, px: 3, text: 'Trofeo: con un doppio infligge 2 danni in più.', trofeo: true },
  cecchino:  { name: 'Cecchino', fam: 'Venatori', tier: 'elite', pv: 3, att: 2, dan: 1, dif: 9, mov: 1, gitt: 5, px: 2, text: 'Se gli sei adiacente si allontana prima di sparare.', sniper: true },
  domatore:  { name: 'Domatore', fam: 'Venatori', tier: 'elite', pv: 3, att: 1, dan: 1, dif: 9, mov: 2, gitt: 2, px: 3, text: 'Arriva con un Segugio; finché vive ha +1 Dif.', tamer: true },
  colosso:   { name: 'Colosso di quarzo', fam: 'Cristallidi', tier: 'elite', pv: 6, att: 1, dan: 2, dif: 10, mov: 1, gitt: 1, px: 3, text: 'Non può essere spostato.', immovable: true },
  specchio:  { name: 'Specchio vivente', fam: 'Cristallidi', tier: 'elite', pv: 3, att: 1, dan: 1, dif: 10, mov: 2, gitt: 1, px: 3, text: 'Riflesso: ogni attacco che lo manca ti infligge 1 danno.', mirror: true },
  cantore:   { name: 'Cantore di cristallo', fam: 'Cristallidi', tier: 'elite', pv: 3, att: 0, dan: 1, dif: 10, mov: 1, gitt: 3, px: 3, text: 'Cura di 1 gli altri Cristallidi.', healer: true },
  teriomorfo: { name: 'Teriomorfo vetrificato', fam: 'Vetrificati', tier: 'elite', pv: 5, att: 2, dan: 1, dif: 9, mov: 2, gitt: 1, px: 3, text: 'Contagio. Se gli sei adiacente hai −1 Att.', contagio: true, aura: true },
  bruto:     { name: 'Bruto vetrificato', fam: 'Vetrificati', tier: 'elite', pv: 5, att: 2, dan: 2, dif: 8, mov: 2, gitt: 1, px: 3, text: 'Contagio. Ti spinge indietro di 1.', contagio: true, push: true },
};
export const MINOR_DECK = ['segugio', 'segugio', 'trappolatore', 'trappolatore', 'scheggia', 'scheggia', 'prisma', 'prisma', 'esploratore', 'esploratore'];
export const ELITE_DECK = ['cacciatore', 'cecchino', 'domatore', 'colosso', 'specchio', 'cantore', 'teriomorfo', 'bruto'];

export const BOSSES = {
  vharok: { name: 'Vharok, il Gran Cacciatore', fam: 'Venatori', att: 2, dan: 1, dif: 10, mov: 2, gitt: 1, ally: 'segugio',
    f1: 'Arriva con un Segugio. Tagliola: chi finisce il movimento adiacente a lui subisce 1 danno.', f2: 'Dan 2. Se il Segugio è caduto, ne arriva un altro.' },
  sssyra: { name: 'Sssyra, Matriarca dei Venatori', fam: 'Venatori', att: 2, dan: 1, dif: 9, mov: 3, gitt: 3, ally: 'trappolatore',
    f1: 'Arriva con un Trappolatore.', f2: 'Mimetismo: si colpisce solo da adiacenti; dopo il suo turno si allontana di 2.' },
  regina: { name: 'La Regina di Quarzo', fam: 'Cristallidi', att: 2, dan: 1, dif: 10, mov: 0, gitt: 2, ally: null,
    f1: 'Ogni due round evoca una Scheggia (max 2 alleati).', f2: 'Dif 11. A fine round recupera 1 PV.' },
  zoonauta: { name: 'Il Primo Zoonauta', fam: 'Vetrificati', att: 2, dan: 1, dif: 10, mov: 2, gitt: 1, ally: null, contagio: true,
    f1: 'Contagio quando colpisce.', f2: 'Gittata 3. Gli eroi in forma base hanno −1 Dif.' },
};

// griglie: righe 0 (alto) .. 4 (ingresso). R/N/G artigli, C scrigno, L sigillato, H kit, O bombola,
// E gemma, M mercante, P prigioniero, A altare, Z trappola, T terminale, X ostacolo, D difficile, V contaminata, W muro
const g = (o) => o;
const col = (c) => [0, 1, 2, 3, 4].map((r) => [c, r]);
export const MODULES = [
  { id: 'corridoio', name: 'Corridoio di servizio', grid: g({ R: [[2, 0]], C: [[4, 0]], X: [[1, 2]] }) },
  { id: 'condotto', name: 'Condotto di aerazione', grid: g({ R: [[2, 0]], O: [[1, 1]], W: [...col(0), ...col(4)] }) },
  { id: 'hangar', name: 'Hangar secondario', grid: g({ R: [[1, 0]], N: [[3, 0]], X: [[1, 2], [3, 2]], C: [[2, 1]] }) },
  { id: 'laboratorio', name: 'Laboratorio abbandonato', grid: g({ R: [[1, 0]], N: [[4, 1]], X: [[2, 2]], L: [[0, 0]], H: [[4, 3]] }), lootBonus: true },
  { id: 'macchine', name: 'Sala macchine', grid: g({ R: [[0, 0]], N: [[4, 0]], X: [[2, 1], [1, 2], [3, 2]], T: [[4, 2]], E: [[2, 0]] }) },
  { id: 'serra', name: 'Serra aliena', grid: g({ R: [[1, 0]], N: [[3, 0]], D: [[0, 2], [1, 2], [2, 1], [3, 2], [4, 2], [2, 3]], H: [[2, 2]] }) },
  { id: 'geode', name: 'Geode madre', grid: g({ R: [[2, 0]], N: [[0, 1]], G: [[4, 1]], X: [[1, 1], [3, 1], [1, 3], [3, 3]], E: [[0, 0], [4, 0]] }), crystalDif: true },
  { id: 'osservazione', name: 'Ponte di osservazione', grid: g({ R: [[2, 0]], T: [[0, 2]], O: [[4, 1]] }), rangeBonus: true },
  { id: 'caccia', name: 'Campo di caccia', grid: g({ R: [[0, 0]], N: [[4, 0]], X: [[2, 1], [2, 3]], Z: [[1, 2], [3, 2]], C: [[2, 0]] }) },
  { id: 'nido', name: 'Nido vetrificato', grid: g({ R: [[1, 0]], N: [[3, 0]], V: [[0, 2], [2, 2], [4, 2]], E: [[2, 0]] }) },
  { id: 'armeria', name: 'Armeria', grid: g({ R: [[2, 0]], C: [[0, 0], [4, 0]], X: [[1, 1], [3, 1]] }) },
  { id: 'caveau', name: 'Caveau', grid: g({ R: [[1, 1]], N: [[3, 1]], L: [[2, 0]] }) },
  { id: 'infermeria', name: 'Infermeria', grid: g({ H: [[1, 1], [3, 1]], O: [[2, 0]] }) },
  { id: 'alloggi', name: 'Alloggi dell\'equipaggio', grid: g({ R: [[2, 0]], H: [[0, 0]], X: [[0, 2], [4, 2]] }) },
  { id: 'bazar', name: 'Bazar del Pangolino', grid: g({ M: [[2, 1]], E: [[0, 0]], X: [[1, 1], [3, 1]] }) },
  { id: 'sfiato', name: 'Sfiato di plasma', grid: g({ R: [[2, 0]], C: [[4, 0]], Z: [[1, 2], [2, 2], [3, 2]] }) },
  { id: 'deposito', name: 'Deposito d\'ossigeno', grid: g({ R: [[2, 0]], O: [[0, 0], [4, 0]], X: [[2, 2]] }) },
  { id: 'celle', name: 'Celle criogeniche', grid: g({ R: [[3, 0]], P: [[1, 0]], X: [[1, 1], [3, 1]] }) },
  { id: 'altare', name: 'Altare dei Precursori', grid: g({ R: [[0, 0]], N: [[4, 0]], A: [[2, 1]], Z: [[2, 3]] }) },
];
export const BOSS_ROOM = { id: 'comando', name: 'Ponte di comando', grid: g({ R: [[2, 0]], N: [[0, 1]], G: [[4, 1]], X: [[1, 2], [3, 2]], T: [[0, 0], [4, 0]] }) };

export const ITEMS = {
  blaster: { name: 'Blaster a impulsi', type: 'arma', text: 'La tua Gittata diventa 3.', value: 2 },
  lama: { name: 'Lama al plasma', type: 'arma', text: '+1 Dan.', value: 3 },
  artigli: { name: 'Artigli d\'Etere', type: 'arma', text: 'Con un doppio infliggi 2 danni in più invece di 1.', value: 2 },
  scudo: { name: 'Scudo energetico', type: 'corazza', text: 'Esaurisci: annulla automaticamente un colpo subito.', value: 2 },
  eso: { name: 'Esoscheletro', type: 'corazza', text: '+1 Dif.', value: 3 },
  jetpack: { name: 'Jetpack', type: 'corazza', text: '+1 Mov e Volante.', value: 2 },
  stim: { name: 'Stim medico', type: 'consumabile', text: 'Recuperi 2 PV.', value: 1 },
  nano: { name: 'Nano-guarigione', type: 'consumabile', text: 'Recuperi tutti i PV.', value: 2 },
  siero: { name: 'Siero da battaglia', type: 'consumabile', text: '+2 Att fino a fine round.', value: 1 },
  bombola: { name: 'Bombola d\'ossigeno', type: 'consumabile', text: 'Ossigeno +3.', value: 1 },
  granata: { name: 'Granata sonica', type: 'consumabile', text: 'Attacco con +2 contro un nemico entro 3 e i suoi vicini (+4 contro i Cristallidi).', value: 2 },
  cristallo: { name: 'Cristallo dei Precursori', type: 'artefatto', text: 'Se andresti KO resti a 1 PV, poi si scarta.', value: 3 },
  occhio: { name: 'Occhio del Vuoto', type: 'artefatto', text: 'Esaurisci: fa ritirare automaticamente un colpo nemico.', value: 3 },
  esca: { name: 'Esca dei Venatori!', type: 'trappola', text: 'Compare un Trappolatore. Poi peschi un altro Reperto.', value: 0 },
};
export const ITEM_DECK = ['blaster', 'lama', 'lama', 'artigli', 'scudo', 'scudo', 'eso', 'jetpack', 'stim', 'stim', 'nano', 'siero', 'bombola', 'bombola', 'granata', 'cristallo', 'occhio', 'esca'];

export const ALARMS = [
  { id: 'rinforzi', name: 'Rinforzi', text: 'Compare un nemico del Ponte attuale.' },
  { id: 'fioritura', name: 'Fioritura di cristallo', text: 'Compare una Scheggia vagante (2 nemici).' },
  { id: 'imboscata', name: 'Imboscata', text: 'Nel tuo prossimo scontro compare un Minore in più.' },
  { id: 'falla', name: 'Falla nello scafo', text: 'Perdi 2 Ossigeno (o 1 PV se l\'aria è finita).' },
  { id: 'gravita', name: 'Gravità impazzita', text: 'Tira un dado: con 1 o 2 subisci 1 danno.' },
  { id: 'blackout', name: 'Blackout', text: 'In questo Modulo nessuno attacca oltre distanza 2.' },
  { id: 'richiamo', name: 'Richiamo di caccia', text: 'In questo Modulo i Venatori hanno +1 Att.' },
  { id: 'guasto', name: 'Guasto', text: 'La tua arma è esaurita fino al prossimo Riposo.' },
  { id: 'calma', name: 'Calma piatta', text: 'Non succede nulla.' },
  { id: 'medica', name: 'Stazione medica', text: 'Recuperi 2 PV.' },
  { id: 'scorta', name: 'Scorta nascosta', text: 'Peschi un Reperto.' },
  { id: 'segnale', name: 'Segnale della Lega', text: 'Prendi 1 PX.' },
];

export const SYMBOLS = {
  C: 'Scrigno: entra per pescare un Reperto',
  L: 'Scrigno sigillato: azione da adiacente, 4+ = 2 Reperti',
  H: 'Kit medico: Riposi, +2 PV e ricarichi i Reperti',
  O: 'Bombola: Ossigeno +2',
  E: 'Gemma: +1 PX',
  M: 'Mercante: compra e vendi (senza nemici)',
  P: 'Prigioniero: 1–2 nemico, 3–6 PX e Reperto',
  A: 'Altare: 2 PV per 1 Scintilla',
  Z: 'Trappola: 1–2 = 1 danno',
  T: 'Terminale: azione da adiacente',
  X: 'Ostacolo', D: 'Terreno difficile', V: 'Contaminata: Contagio a inizio round', W: 'Muro',
};

export const OXYGEN_PER_DECK = 6;

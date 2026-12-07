// Zoonauti – dati delle carte
// Statistiche alla One Card Dungeon: Velocità, Attacco e Difesa ricevono ogni turno un dado Energia;
// la Gittata si misura come il movimento (2 in orizzontale/verticale, 3 in diagonale).

export const STAT_MAX = { vel: 6, att: 6, dif: 5, gitt: 6 };

export const HEROES = {
  ursa: {
    name: 'Ursa', animal: 'Orsa', role: 'Guardiana', color: '#4FD1C5',
    base: { pv: 6, vel: 1, att: 1, dif: 1, gitt: 2,
      ability: { id: 'zampata', name: 'Zampata', text: '1 danno a due nemici adiacenti (o 1 danno all\'unico adiacente).' },
      talent: { name: 'Pelle di quercia', text: 'Una volta per scontro, quando i nemici ti infliggono 2 o più danni, ne subisci 1 in meno.' },
      spark: 'Resti in piedi dopo un turno in cui almeno 2 nemici ti hanno attaccata.' },
    evo: { name: 'Ursa Colosso', pv: 7, vel: 1, att: 2, dif: 2, gitt: 2,
      ability: { id: 'terremoto', name: 'Terremoto', text: '1 danno a ogni nemico entro 2 caselle; quelli rimasti in piedi vengono spinti indietro.' },
      talent: { name: 'Pelle di quercia', text: 'Due volte per scontro, quando i nemici ti infliggono 2 o più danni, ne subisci 1 in meno.' } },
  },
  rakka: {
    name: 'Rakka', animal: 'Rinoceronte', role: 'Sfondatore', color: '#F2A541',
    base: { pv: 8, vel: 2, att: 2, dif: 1, gitt: 2,
      ability: { id: 'carica', name: 'Carica', text: 'Corri in linea retta fino a 4 caselle attraverso i nemici (l\'arrivo deve essere libero): 1 danno a ognuno che attraversi.' },
      talent: { name: 'Inarrestabile', text: 'Rete, spinte, terreno difficile e trappole non hanno effetto su di te.' },
      spark: 'Sconfiggi 2 nemici con una sola Carica.' },
    evo: { name: 'Rakka Ariete', pv: 8, vel: 2, att: 3, dif: 1, gitt: 2,
      ability: { id: 'carica', name: 'Carica tellurica', text: 'Fino a 5 caselle e 2 danni a ognuno; chi resta in piedi salta il suo prossimo turno.' },
      talent: { name: 'Inarrestabile', text: 'Rete, spinte, terreno difficile e trappole non hanno effetto su di te.' } },
  },
  vex: {
    name: 'Vex', animal: 'Volpe', role: 'Ingannatrice', color: '#FF7A59',
    base: { pv: 6, vel: 2, att: 1, dif: 1, gitt: 2,
      ability: { id: 'inganno', name: 'Inganno', text: 'Scambia di posto due figure entro 3 caselle da te (te compresa).' },
      talent: { name: 'Scaltra', text: 'Una volta per turno giri un dado Energia sulla faccia opposta (1↔6, 2↔5, 3↔4).' },
      spark: 'Finisci uno scontro senza subire danni.' },
    evo: { name: 'Vex Volpe d\'Etere', pv: 6, vel: 3, att: 2, dif: 2, gitt: 2,
      ability: { id: 'illusione', name: 'Illusione', text: 'Scambia di posto due figure qualsiasi, poi 1 danno a un nemico adiacente a te.' },
      talent: { name: 'Scaltra', text: 'Due volte per turno giri un dado Energia sulla faccia opposta.' } },
  },
  kiro: {
    name: 'Kiro', animal: 'Lince', role: 'Tiratrice', color: '#E6C15A',
    base: { pv: 6, vel: 1, att: 2, dif: 1, gitt: 4,
      ability: { id: 'mira', name: 'Mira', text: '1 danno a un nemico in gittata e in vista, senza spendere Attacco.' },
      talent: { name: 'Occhi di lince', text: 'Quando scegli un Modulo ne giri 3 invece di 2.' },
      spark: 'Sconfiggi un nemico da 3 o più caselle in linea retta (gittata 6+).' },
    evo: { name: 'Kiro Lince Spettrale', pv: 6, vel: 1, att: 2, dif: 2, gitt: 5,
      ability: { id: 'perforante', name: 'Colpo perforante', text: '1 danno a ogni nemico sulla linea fino al bersaglio.' },
      talent: { name: 'Occhi di lince', text: 'Giri 3 Moduli, e le figure non ti bloccano la vista.' } },
  },
  strix: {
    name: 'Strix', animal: 'Gufa', role: 'Eteromante', color: '#B794F6',
    base: { pv: 6, vel: 1, att: 1, dif: 1, gitt: 3, flying: true,
      ability: { id: 'tempesta', name: 'Tempesta d\'Etere', text: '1 danno a un nemico in gittata e a ogni nemico adiacente a lui.' },
      talent: { name: 'Riavvolgere', text: 'Una volta per scontro ritiri tutti i dadi Energia. Volante: superi ostacoli e terreno difficile.' },
      spark: 'Colpisci 2 o più nemici con una sola Tempesta.' },
    evo: { name: 'Strix Gufa Astrale', pv: 6, vel: 2, att: 2, dif: 1, gitt: 4, flying: true,
      ability: { id: 'supernova', name: 'Supernova', text: '1 danno a ogni nemico entro 2 caselle.' },
      talent: { name: 'Riavvolgere', text: 'Due volte per scontro. Volante.' } },
  },
  pell: {
    name: 'Pell', animal: 'Coniglia', role: 'Medica', color: '#5FD0A8',
    base: { pv: 6, vel: 2, att: 1, dif: 1, gitt: 2, jumper: true,
      ability: { id: 'cura', name: 'Nano-cura', text: 'Curi 2 PV a te o a un alleato, ovunque si trovi. Si usa anche fuori dagli scontri.' },
      talent: { name: 'Balzo', text: 'Quando muovi salti sopra ostacoli e nemici.' },
      spark: 'Curi un eroe che aveva 1 o 2 PV.' },
    evo: { name: 'Pell Lepre Lunare', pv: 7, vel: 2, att: 1, dif: 2, gitt: 3, jumper: true,
      ability: { id: 'rinascita', name: 'Rinascita', text: 'Curi 2 PV a ogni eroe (in solitario 3 PV a te).' },
      talent: { name: 'Balzo', text: 'Evolvendoti doni alla squadra un Soccorso in più.' } },
  },
  gekk: {
    name: 'Gekk', animal: 'Geco', role: 'Ingegnere', color: '#6E93D6',
    base: { pv: 5, vel: 1, att: 1, dif: 1, gitt: 2,
      ability: { id: 'drone', name: 'Drone', text: 'Schieri un drone (1 PV) entro 2 caselle o sposti il tuo fino a 3; poi ogni tuo drone infligge 1 danno a un nemico adiacente. I droni bloccano i nemici, che li attaccano solo se non arrivano a un eroe.' },
      talent: { name: 'Scassinatore', text: 'Apri gli scrigni sigillati anche senza la Chiave.' },
      spark: 'Il tuo drone sconfigge un nemico.' },
    evo: { name: 'Gekk Draco-mech', pv: 7, vel: 1, att: 2, dif: 2, gitt: 3,
      ability: { id: 'drone', name: 'Stormo', text: 'Fino a 2 droni da 2 PV: ne schieri o sposti uno, poi ognuno infligge 1 danno.' },
      talent: { name: 'Scassinatore', text: 'Apri gli scrigni sigillati anche senza la Chiave.' } },
  },
  brann: {
    name: 'Brann', animal: 'Corvo', role: 'Contrabbandiere', color: '#A9B4C6',
    base: { pv: 6, vel: 2, att: 2, dif: 1, gitt: 3, flying: true,
      ability: { id: 'razzia', name: 'Razzia', text: '+2 punti Attacco in questo turno; la prima volta in ogni scontro peschi anche 1 Reperto.' },
      talent: { name: 'Contrabbando', text: 'Dal Mercante paghi 1 PX in meno e puoi regalare Reperti agli alleati. Volante.' },
      spark: 'Guadagni 3 o più PX nello stesso Modulo.' },
    evo: { name: 'Brann Corvo Imperatore', pv: 7, vel: 2, att: 2, dif: 2, gitt: 3, flying: true,
      ability: { id: 'saccheggio', name: 'Saccheggio', text: '+3 punti Attacco in questo turno; la prima volta in ogni scontro peschi anche 1 Reperto.' },
      talent: { name: 'Contrabbando', text: 'E ogni nemico sconfitto ti dà 1 PX in più. Volante.' } },
  },
};

// nemici: pv, vel (punti movimento), att, dif (punti Attacco per infliggergli 1 danno), gitt
export const ENEMIES = {
  segugio:   { name: 'Segugio da caccia', fam: 'Venatori', tier: 'minore', pv: 1, vel: 6, att: 3, dif: 2, gitt: 3, px: 1, text: 'Velocissimo.' },
  trappolatore: { name: 'Trappolatore', fam: 'Venatori', tier: 'minore', pv: 2, vel: 3, att: 3, dif: 2, gitt: 5, px: 1, text: 'Rete: se ti ferisce, nel tuo prossimo turno hai 2 Velocità in meno.', net: true },
  scheggia:  { name: 'Scheggia vagante', fam: 'Cristallidi', tier: 'minore', pv: 1, vel: 4, att: 3, dif: 2, gitt: 3, px: 1, text: 'Branco: compaiono in 2.', pack: true },
  prisma:    { name: 'Prisma', fam: 'Cristallidi', tier: 'minore', pv: 2, vel: 0, att: 4, dif: 3, gitt: 6, px: 1, text: 'Immobile. +1 Att se adiacente a un altro Cristallide.' },
  esploratore: { name: 'Esploratore vetrificato', fam: 'Vetrificati', tier: 'minore', pv: 2, vel: 3, att: 4, dif: 2, gitt: 3, px: 2, text: 'Contagio quando ti ferisce.', contagio: true },
  cacciatore: { name: 'Cacciatore di trofei', fam: 'Venatori', tier: 'elite', pv: 4, vel: 5, att: 6, dif: 3, gitt: 3, px: 3, text: 'Trofeo: se ti ferisce, 1 danno in più.', trofeo: true },
  cecchino:  { name: 'Cecchino', fam: 'Venatori', tier: 'elite', pv: 3, vel: 3, att: 6, dif: 3, gitt: 8, px: 2, text: 'Spara da lontano e si tiene a distanza.' },
  domatore:  { name: 'Domatore', fam: 'Venatori', tier: 'elite', pv: 3, vel: 3, att: 5, dif: 3, gitt: 4, px: 3, text: 'Arriva con un Segugio; finché il Segugio vive ha +1 Dif.', tamer: true },
  colosso:   { name: 'Colosso di quarzo', fam: 'Cristallidi', tier: 'elite', pv: 6, vel: 2, att: 7, dif: 4, gitt: 3, px: 3, text: 'Non può essere spostato.', immovable: true },
  specchio:  { name: 'Specchio vivente', fam: 'Cristallidi', tier: 'elite', pv: 3, vel: 3, att: 5, dif: 4, gitt: 3, px: 3, text: 'Riflesso: la prima volta in ogni turno che lo ferisci, subisci 1 danno.', mirror: true },
  cantore:   { name: 'Cantore di cristallo', fam: 'Cristallidi', tier: 'elite', pv: 3, vel: 2, att: 4, dif: 3, gitt: 6, px: 3, text: 'A ogni turno nemico cura di 1 gli altri Cristallidi.', healer: true },
  teriomorfo: { name: 'Teriomorfo vetrificato', fam: 'Vetrificati', tier: 'elite', pv: 5, vel: 3, att: 6, dif: 3, gitt: 3, px: 3, text: 'Contagio quando ti ferisce.', contagio: true },
  bruto:     { name: 'Bruto vetrificato', fam: 'Vetrificati', tier: 'elite', pv: 5, vel: 3, att: 7, dif: 2, gitt: 2, px: 3, text: 'Contagio. Se ti ferisce ti spinge indietro di 1.', contagio: true, push: true },
};
export const MINOR_DECK = ['segugio', 'segugio', 'trappolatore', 'trappolatore', 'scheggia', 'scheggia', 'prisma', 'prisma', 'esploratore', 'esploratore'];
export const ELITE_DECK = ['cacciatore', 'cecchino', 'domatore', 'colosso', 'specchio', 'cantore', 'teriomorfo', 'bruto'];

// boss: PV = pv + pvPer × numero di eroi
export const BOSSES = {
  vharok: { name: 'Vharok, il Gran Cacciatore', fam: 'Venatori', pv: 4, pvPer: 12, vel: 4, att: 8, dif: 4, gitt: 3, ally: 'segugio',
    f1: 'Arriva con un Segugio. Tagliola: chi finisce il movimento adiacente a lui subisce 1 danno.', f2: 'Att +1. Se il Segugio è caduto, ne arriva un altro (una volta sola).' },
  sssyra: { name: 'Sssyra, Matriarca dei Venatori', fam: 'Venatori', pv: 4, pvPer: 12, vel: 5, att: 8, dif: 4, gitt: 5, ally: 'trappolatore',
    f1: 'Arriva con un Trappolatore.', f2: 'Mimetismo: la colpisci solo da adiacente; dopo il suo turno si allontana di 2.' },
  regina: { name: 'La Regina di Quarzo', fam: 'Cristallidi', pv: 4, pvPer: 12, vel: 0, att: 8, dif: 3, gitt: 6, ally: null,
    f1: 'Immobile. Ogni due turni evoca una Scheggia (max 2 alleati).', f2: 'Dif +1. A ogni turno nemico recupera 1 PV.' },
  zoonauta: { name: 'Il Primo Zoonauta', fam: 'Vetrificati', pv: 4, pvPer: 12, vel: 5, att: 9, dif: 4, gitt: 3, ally: null, contagio: true,
    f1: 'Contagio quando ferisce.', f2: 'Gittata 6. Gli eroi in forma base hanno −1 Dif.' },
};

// griglie: righe 0 (alto) .. 4 (ingresso). R/N/G artigli, C scrigno, L sigillato, H kit, O bombola,
// E gemma, M mercante, P prigioniero, A altare, Z trappola, X ostacolo, D difficile, V contaminata, W muro
const g = (o) => o;
const col = (c) => [0, 1, 2, 3, 4].map((r) => [c, r]);
export const MODULES = [
  { id: 'corridoio', name: 'Corridoio di servizio', grid: g({ R: [[2, 0]], C: [[4, 0]], X: [[1, 2]] }) },
  { id: 'condotto', name: 'Condotto di aerazione', grid: g({ R: [[2, 0]], O: [[1, 1]], W: [...col(0), ...col(4)] }) },
  { id: 'hangar', name: 'Hangar secondario', grid: g({ R: [[1, 0]], N: [[3, 0]], X: [[1, 2], [3, 2]], C: [[2, 1]] }) },
  { id: 'laboratorio', name: 'Laboratorio abbandonato', grid: g({ R: [[1, 0]], N: [[4, 1]], X: [[2, 2]], L: [[0, 0]], H: [[4, 3]] }), lootBonus: true },
  { id: 'macchine', name: 'Sala macchine', grid: g({ R: [[0, 0]], N: [[4, 0]], X: [[2, 1], [1, 2], [3, 2]], E: [[2, 0]] }) },
  { id: 'serra', name: 'Serra aliena', grid: g({ R: [[1, 0]], N: [[3, 0]], D: [[0, 2], [1, 2], [2, 1], [3, 2], [4, 2], [2, 3]], H: [[2, 2]] }) },
  { id: 'geode', name: 'Geode madre', grid: g({ R: [[2, 0]], N: [[0, 1]], G: [[4, 1]], X: [[1, 1], [3, 1], [1, 3], [3, 3]], E: [[0, 0], [4, 0]] }), crystalDif: true },
  { id: 'osservazione', name: 'Ponte di osservazione', grid: g({ R: [[2, 0]], E: [[0, 2]], O: [[4, 1]] }), rangeBonus: true },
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
export const BOSS_ROOM = { id: 'comando', name: 'Ponte di comando', grid: g({ R: [[2, 0]], N: [[0, 1]], G: [[4, 1]], X: [[1, 2], [3, 2]] }) };

export const ITEMS = {
  blaster: { name: 'Blaster a impulsi', type: 'arma', text: 'Gittata +2.', value: 2 },
  lama: { name: 'Lama al plasma', type: 'arma', text: 'Attacco +1.', value: 3 },
  artigli: { name: 'Artigli d\'Etere', type: 'arma', text: 'Il primo danno di ogni turno ti costa 1 Attacco in meno.', value: 2 },
  scudo: { name: 'Scudo energetico', type: 'corazza', text: 'Annulla tutti i danni di un turno nemico, poi si consuma e sparisce dallo zaino.', value: 3 },
  eso: { name: 'Esoscheletro', type: 'corazza', text: 'Difesa +1.', value: 3 },
  jetpack: { name: 'Jetpack', type: 'corazza', text: 'Velocità +1 e Volante.', value: 2 },
  stim: { name: 'Stim medico', type: 'consumabile', text: 'Recuperi 2 PV.', value: 1 },
  nano: { name: 'Nano-guarigione', type: 'consumabile', text: 'Recuperi tutti i PV.', value: 2 },
  siero: { name: 'Siero da battaglia', type: 'consumabile', text: '+3 punti Attacco in questo turno.', value: 1 },
  bombola: { name: 'Bombola d\'ossigeno', type: 'consumabile', text: 'Ossigeno +3.', value: 1 },
  granata: { name: 'Granata sonica', type: 'consumabile', text: '1 danno a un nemico entro 3 caselle e a quelli adiacenti a lui (2 ai Cristallidi).', value: 2 },
  cristallo: { name: 'Cristallo dei Precursori', type: 'artefatto', text: 'Se andresti KO resti a 1 PV, poi si scarta.', value: 3 },
  occhio: { name: 'Occhio del Vuoto', type: 'artefatto', text: 'Ritira tutti i dadi Energia, poi si consuma e sparisce dallo zaino.', value: 2 },
  chiave: { name: 'Chiave dello scrigno', type: 'chiave', text: 'Apre uno scrigno sigillato: entra nella sua casella. Non occupa posto nello zaino.', value: 0 },
  esca: { name: 'Esca dei Venatori!', type: 'trappola', text: 'Compare un Trappolatore. Poi peschi un altro Reperto.', value: 0 },
};
export const ITEM_DECK = ['blaster', 'blaster', 'lama', 'lama', 'artigli', 'artigli', 'scudo', 'scudo', 'eso', 'eso', 'jetpack', 'jetpack', 'stim', 'stim', 'nano', 'siero', 'bombola', 'bombola', 'granata', 'cristallo', 'occhio', 'esca'];

export const ALARMS = [
  { id: 'rinforzi', name: 'Rinforzi', text: 'Compare un nemico del Ponte attuale.' },
  { id: 'fioritura', name: 'Fioritura di cristallo', text: 'Compare una Scheggia vagante (2 nemici).' },
  { id: 'imboscata', name: 'Imboscata', text: 'Nel tuo prossimo scontro compare un Minore in più.' },
  { id: 'falla', name: 'Falla nello scafo', text: 'Perdi 2 Ossigeno (o 1 PV se l\'aria è finita).' },
  { id: 'gravita', name: 'Gravità impazzita', text: 'Tira un dado: con 1 o 2 subisci 1 danno.' },
  { id: 'blackout', name: 'Blackout', text: 'In questo Modulo nessuno ha Gittata oltre 3.' },
  { id: 'richiamo', name: 'Richiamo di caccia', text: 'In questo Modulo i Venatori hanno +1 Att.' },
  { id: 'guasto', name: 'Guasto', text: 'La tua arma non funziona fino al prossimo Kit medico.' },
  { id: 'calma', name: 'Calma piatta', text: 'Non succede nulla.' },
  { id: 'medica', name: 'Stazione medica', text: 'Recuperi 2 PV.' },
  { id: 'scorta', name: 'Scorta nascosta', text: 'Peschi un Reperto.' },
  { id: 'segnale', name: 'Segnale della Lega', text: 'Prendi 1 PX.' },
];

export const SYMBOLS = {
  C: 'Scrigno: entra per pescare un Reperto',
  L: 'Scrigno sigillato: entra con la Chiave per 2 Reperti',
  K: 'Chiave: raccoglila per aprire lo scrigno sigillato',
  H: 'Kit medico: +2 PV e ripari l\'arma',
  O: 'Bombola: Ossigeno +2',
  E: 'Gemma: +1 PX',
  M: 'Mercante: compra e vendi (senza nemici)',
  P: 'Prigioniero: 1–2 nemico, 3–6 PX e Reperto',
  A: 'Altare: 2 PV per 1 Scintilla',
  Z: 'Trappola: 1–2 = 1 danno',
  X: 'Ostacolo', D: 'Terreno difficile (+2 Velocità)', V: 'Contaminata: Contagio a inizio turno', W: 'Muro',
};

export const OXYGEN_PER_DECK = 6;

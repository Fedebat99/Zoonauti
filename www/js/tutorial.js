// Zoonauti – tutorial pratico: una partita guidata in cui ogni regola si impara facendola.
// Ogni passo ha un testo, l'elemento da evidenziare (sel), una condizione per andare avanti (wait)
// oppure il pulsante Avanti, e un'eventuale preparazione della partita (enter).

const K = (c) => c[0] + ',' + c[1];
const turnOf = (st, me) => { const r = me.room; return r && r.hs && r.hs[me.id]; };
const room = (st, me) => me.room;

// stanze costruite apposta per il tutorial
const MODS = {
  t1: { id: 't1', name: 'Corridoio di addestramento', grid: { R: [[2, 0]], C: [[4, 0]], H: [[0, 1]], X: [[1, 2]] } },
  t2: { id: 't2', name: 'Magazzino di addestramento', grid: { R: [[2, 0]], C: [[0, 0]], H: [[4, 1]], X: [[3, 2]] } },
  t3: { id: 't3', name: 'Bazar del Pangolino', grid: { M: [[2, 1]], A: [[0, 1]], E: [[4, 2]], X: [[1, 3]] } },
  t4: { id: 't4', name: 'Santuario dei Precursori', grid: { M: [[2, 1]], A: [[4, 1]], E: [[0, 2]], X: [[3, 3]] } },
};

export function setupTutorial(E, st) {
  const me = st.players[0];
  me.items = [{ id: 'lama', eq: true, ex: false }];
  me.px = 3; me.scint = 2;
  st.mods = st.mods || {};
  st.mods.t1 = { ...MODS.t1 }; st.mods.t2 = { ...MODS.t2 };
  me.choices = ['t1', 't2'];
  st.decks.minor.unshift('segugio');
  st.decks.alarms.unshift('calma', 'calma', 'calma');
  st.decks.items.unshift('lama');
  st.tutorial = true;
}

export const STEPS = [
  { text: () => `<b>Benvenuto, Recluta!</b> Sei <b>Ursa</b>, l'orsa guardiana. Faremo insieme una breve partita: ti spiego ogni cosa mentre giochi. Premi <b>Avanti</b>.` },
  { sel: '.g-res', pos: 'bottom', text: () => `In alto ci sono le tue risorse: <b>PV</b> (vita), <b>O₂</b> (ossigeno: 6 per Ponte, ogni stanza ne consuma 1), <b>PX</b> (la moneta del Mercante) e <b>Soccorsi</b> (le vite di riserva).` },
  { sel: '.g-sub', pos: 'bottom', text: () => `Qui sotto: le <b>Scintille</b> (con 4 il tuo eroe si evolve) e lo <b>Zaino</b> con i tuoi Reperti.` },
  { sel: '.choices', pos: 'top', text: () => `Questo è l'<b>Ascensore</b>: tra una stanza e l'altra gestisci lo Zaino e scegli dove andare. Ogni carta mostra nemici e oggetti della stanza. <b>Tocca una delle due stanze</b> per entrare.`,
    wait: (st, me) => me.stage === 'room' },
  { sel: '.g-rollbtn, .g-rollpad', pos: 'top', text: () => `Un nemico! È un <b>Segugio da caccia</b>: 1 PV, Difesa 2. Inizia lo scontro: a ogni turno tiri <b>3 dadi Energia</b>. <b>Tocca «Tira i dadi»</b>.`,
    enter: (st, me) => { const t = turnOf(st, me); if (t) t.dice = [5, 2, 4]; },
    wait: (st, me, S) => { const t = turnOf(st, me); return !t || S.rolledRid === String(t.rid); } },
  { sel: '.g-slots', pos: 'top', text: () => `Ogni dado va su <b>Velocità</b>, <b>Attacco</b> o <b>Difesa</b> e si somma alla tua statistica. Tocca due dadi per scambiarli. Ti consiglio: <b>4 in Velocità</b> per arrivare al nemico. Poi premi <b>Conferma</b>.`,
    wait: (st, me) => { const t = turnOf(st, me); return !t || t.phase === 'act'; } },
  { sel: '.board', pos: 'top', text: () => `Le caselle <b>azzurre</b> sono quelle che raggiungi: ogni passo costa <b>2 Velocità in dritto</b> e <b>3 in diagonale</b>. <b>Tocca una casella azzurra</b> verso il Segugio.`,
    enter: (st, me) => { me.tutPos = K(room(st, me).heroPos[me.id]); },
    wait: (st, me) => { const r = room(st, me); return !r || !r.heroPos[me.id] || K(r.heroPos[me.id]) !== me.tutPos; } },
  { sel: '.g-actions .warn', pos: 'top', text: (st, me, E) => (E.attackTargets(st, me).length
    ? `Il Segugio è a portata: diventa <b>rosso</b>. Ogni colpo costa tanti punti Attacco quanta è la sua Difesa (2). <b>Tocca il Segugio</b> per colpirlo!`
    : `Il Segugio è ancora lontano. Premi <b>Fine turno</b>: i nemici si muovono e attaccano. I loro Attacchi si dividono per la tua <b>Difesa</b>, per difetto: con Difesa alta subisci poco.`),
    wait: (st, me) => { const r = room(st, me); const t = turnOf(st, me); return !r || !r.enemies.length || (t && t.phase === 'energy' && r.round >= 2); } },
  { sel: '.g-rollbtn, .g-rollpad, .g-slots', pos: 'top', text: (st, me) => (room(st, me) && room(st, me).enemies.length
    ? `Nuovo turno! Tira i dadi e stavolta metti un dado alto in <b>Attacco</b>, poi <b>Conferma</b>. Guarda il diario in basso: racconta cosa è successo.`
    : `Ottimo colpo!`),
    enter: (st, me) => { const t = turnOf(st, me); if (t && t.phase === 'energy') t.dice = [3, 6, 4]; },
    wait: (st, me) => { const r = room(st, me); const t = turnOf(st, me); return !r || !r.enemies.length || (t && t.phase === 'act'); } },
  { sel: '.board', pos: 'top', text: () => `Se il Segugio è <b>rosso</b>, toccalo per colpirlo. Se non lo è, avvicinati prima toccando una casella azzurra. Se finisci i punti, premi Fine turno.`,
    wait: (st, me) => { const r = room(st, me); return !r || !r.enemies.length; } },
  { pos: 'top', text: () => `<b>Stanza conquistata!</b> Ogni nemico sconfitto ti dà PX. Ora scegli la ricompensa: <b>+1 a una statistica</b> per sempre, oppure la <b>cura completa</b>.`,
    enter: (st) => { st.decks.items.unshift('lama'); },
    wait: (st, me) => !me.pending },
  { sel: '.board', pos: 'top', text: () => `Senza nemici ti muovi libero. Gli oggetti si raccolgono <b>entrandoci sopra</b>. <b>Vai sullo scrigno</b> per pescare un Reperto.`,
    enter: (st, me) => { me.tutItems = me.items.length; },
    wait: (st, me) => me.items.length > me.tutItems || !room(st, me) || !Object.values(room(st, me).objects).includes('C') },
  { sel: '.g-bag', pos: 'bottom', text: () => `Hai trovato una seconda <b>Lama al plasma</b>! <b>Apri lo Zaino</b>.`,
    wait: (st, me, S) => S.ui.modal === 'bag' || me.items.some((x) => x.lv > 1) },
  { sel: '.fuse', pos: 'top', text: () => `Nello Zaino vedi le etichette dei tipi: <b>Arma</b>, <b>Corazza</b>, <b>Artefatto</b>, <b>Consumabile</b>. Niente si equipaggia da solo. Due armi o corazze uguali si possono <b>fondere</b>: premi <b>Fondi i doppioni</b>.`,
    wait: (st, me) => me.items.some((x) => x.lv > 1) },
  { sel: '.modal [data-act="close"]', pos: 'top', text: () => `Ecco la <b>Lama al plasma II</b>: Attacco +2 invece di +1! Lo Zaino ha 5 posti; se si riempie, scegli tu cosa lasciare. <b>Chiudi lo Zaino</b>.`,
    wait: (st, me, S) => S.ui.modal !== 'bag' },
  { sel: '.g-actions .primary', pos: 'top', text: () => `Il <b>Kit medico</b> (la croce) cura 2 PV: prendilo se sei ferito. Poi premi <b>Esci dalla stanza</b>.`,
    wait: (st, me) => me.stage !== 'room' },
  { sel: '.choices', pos: 'top', text: () => `Di nuovo nell'<b>Ascensore</b>. Da qui puoi aprire lo Zaino per equipaggiare, fondere e usare i Reperti. Ora <b>scegli la prossima stanza</b>.`,
    enter: (st, me) => { st.mods.t3 = { ...MODS.t3 }; st.mods.t4 = { ...MODS.t4 }; me.choices = ['t3', 't4']; me.scint = 3; me.px = Math.max(me.px, 3); },
    wait: (st, me) => me.stage === 'room' },
  { sel: '.board', pos: 'top', text: () => `Nessun nemico qui. Vedi la gemma? È un <b>Cristallo d'Etere</b>: <b>raccoglilo</b> per +1 PX.`,
    enter: (st, me) => { me.tutPx = me.px; },
    wait: (st, me) => me.px > me.tutPx || !room(st, me) || !Object.values(room(st, me).objects).includes('E') },
  { sel: '.board', pos: 'top', text: () => `Il <b>Pangolino</b> è il Mercante. <b>Vai sulla sua casella</b>.`,
    wait: (st, me) => { const r = room(st, me); return !r || r.objects[K(r.heroPos[me.id] || [9, 9])] === 'M'; } },
  { sel: '[data-act="shop"]', pos: 'top', text: () => `Dal Mercante, con i PX, ti curi (2 PV), compri Ossigeno o uno dei suoi 5 Reperti (restano gli stessi finché sei nella stanza), e vendi i tuoi. Dai un'occhiata, poi premi <b>Avanti</b>.` },
  { sel: '.board', pos: 'top', text: () => `L'<b>Altare dei Precursori</b>: offri 2 PV e ricevi 1 <b>Scintilla</b>. Ne hai 3: <b>entra nell'Altare e accetta</b>.`,
    wait: (st, me) => me.scint >= 4 || me.evo },
  { sel: '.g-evo', pos: 'bottom', text: () => `<b>4 Scintille!</b> Premi <b>EVOLVI ORA</b>: Ursa diventa Ursa Colosso, con PV pieni, statistiche migliori e una nuova abilità.`,
    wait: (st, me) => me.evo },
  { pos: 'top', text: () => `Le Scintille si ottengono soprattutto con l'<b>Impresa</b> del tuo eroe (per Ursa: restare in piedi dopo un turno in cui 2 nemici l'hanno attaccata), con l'Altare e, molto di rado, negli scrigni sigillati.` },
  { pos: 'top', text: () => `Ogni eroe ha anche un'<b>Abilità speciale</b>: una volta per turno, costa 1 Ossigeno. Ursa ha la <b>Zampata</b> (1 danno a due nemici vicini). La trovi nel pulsante a sinistra durante gli scontri.` },
  { pos: 'top', text: () => `Ultime cose: ogni Ponte ha 3 stanze; dopo il Ponte III c'è il <b>Boss</b>. Se vai KO ti salva un <b>Soccorso</b>. In multigiocatore puoi giocare in <b>Cooperativa</b> o <b>Tutti contro tutti</b> nell'Arena. E nel menu ti aspettano i <b>Trofei</b>!` },
  { pos: 'top', last: true, text: () => `<b>Tutorial completato!</b> Hai ottenuto il trofeo <b>Recluta</b>. Ora sei pronto per l'Arca. Buona fortuna, Zoonauta!` },
];

// fumetto della guida
export function coachHtml(i, st, me, E) {
  const s = STEPS[i]; if (!s) return '';
  const info = !s.wait;
  return `<div class="coach ${s.pos === 'bottom' ? 'bottom' : 'top'}"><div class="coach-in">
    <div class="coach-k">Tutorial · ${i + 1}/${STEPS.length}</div>
    <div class="coach-t">${s.text(st, me, E)}</div>
    <div class="coach-b"><button class="coach-x" data-act="tut-quit">Esci</button>${info ? `<button class="btn primary small" data-act="tut-next">${s.last ? 'Fine' : 'Avanti ›'}</button>` : '<button class="coach-x" data-act="tut-skip">Salta passo</button>'}</div>
  </div></div>`;
}

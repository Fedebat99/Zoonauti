// Zoonauti – tutorial completo del gioco (dal menu principale e dalla pausa)
import { HEROES, ENEMIES, BOSSES, ALARMS } from './data.js';
import * as PX from './pics.js';

const img = (n, cls = 'tu-pic') => (PX.has(n) ? `<img class="${cls}" src="${PX.url(n)}" alt="">` : '');
const row = (pic, title, text) => `<div class="tu-row">${pic ? `<div class="tu-ic">${pic}</div>` : ''}<div><b>${title}</b><small>${text}</small></div></div>`;
const ex = (t) => `<p class="ex"><b>Esempio:</b> ${t}</p>`;
const tip = (t) => `<p class="tu-tip"><b>Consiglio:</b> ${t}</p>`;
const stat = (k, v) => `<span class="tu-st tu-${k}">${{ vel: 'Vel', att: 'Att', dif: 'Dif', gitt: 'Gitt', pv: 'PV' }[k]} ${v}</span>`;
const FAM = {
  Venatori: 'cacciatori di trofei: veloci, con reti e trappole',
  Cristallidi: 'creature di quarzo: dure da scalfire, alcune immobili',
  Vetrificati: 'esploratori contaminati: il loro Contagio ruba le Scintille',
};

function heroCard(id) {
  const h = HEROES[id]; const b = h.base; const pic = PX.heroPic(id, false);
  return `<div class="tu-hero">${pic ? `<div class="tu-face" style="${PX.faceCss(id, false)}"></div>` : ''}<div><b>${h.name}</b> <small class="muted">${h.animal} · ${h.role}</small>
    <div class="tu-sts">${stat('pv', b.pv)}${stat('vel', b.vel)}${stat('att', b.att)}${stat('dif', b.dif)}${stat('gitt', b.gitt)}</div>
    <small><b>${b.ability.name}:</b> ${b.ability.text}</small></div></div>`;
}
function foeRow(id) {
  const e = ENEMIES[id];
  return row(img(`nemico_${id}.png`), `${e.name} <em>${e.tier === 'elite' ? 'élite' : 'minore'}</em>`, `${e.pv} PV · Att ${e.att} · Dif ${e.dif}. ${e.text}`);
}

export const CHAPTERS = [
  { t: 'Benvenuto sull\'Arca', pic: 'sfondo_menu.jpg', b: () => `
    <p>Gli <b>Zoonauti</b> sono una squadra di animali esploratori. Sono saliti a bordo dell'<b>Arca dei Precursori</b>, un'antica astronave abbandonata, ma l'hanno trovata invasa.</p>
    <p>L'Arca ha <b>3 Ponti</b>. In ogni Ponte attraversi <b>3 stanze</b>, poi prendi l'<b>Ascensore</b> e sali. Dopo il terzo Ponte arrivi al <b>Ponte di comando</b>, dove ti aspetta il <b>Boss</b>.</p>
    ${row('', 'Vinci', 'Sconfiggi il Boss del Ponte di comando.')}
    ${row('', 'Perdi', 'Un eroe va KO (0 PV) e la squadra non ha più Soccorsi.')}
    <p>In questo tutorial trovi tutto: eroi, turni, combattimento, oggetti, Zaino, Mercante, Scintille, Boss e squadra. Puoi saltare a un capitolo dall'<b>Indice</b>.</p>` },

  { t: 'Gli eroi', b: () => `
    <p>Scegli un eroe all'inizio. Ognuno ha le sue <b>statistiche</b>:</p>
    ${row('', 'PV · Punti Vita', 'Quanti danni reggi. A 0 vai KO.')}
    ${row('', 'Vel · Velocità', 'Quanto ti muovi nel tuo turno.')}
    ${row('', 'Att · Attacco', 'I punti che spendi per colpire.')}
    ${row('', 'Dif · Difesa', 'Divide i danni che ricevi.')}
    ${row('', 'Gitt · Gittata', 'Quanto lontano colpisci.')}
    <p>In più ogni eroe ha un'<b>Abilità speciale</b>, un <b>Talento</b> sempre attivo, un'<b>Impresa</b> che gli dà le Scintille e una forma <b>Evoluta</b>.</p>
    <div class="tu-heroes">${Object.keys(HEROES).map(heroCard).join('')}</div>
    ${tip('Tocca il nome del tuo eroe in alto, durante la partita, per rileggere abilità, talento e impresa.')}` },

  { t: 'Lo schermo di gioco', b: () => `
    <p>In alto vedi sempre le tue risorse:</p>
    ${row('', 'PV', 'I tuoi Punti Vita attuali e il massimo.')}
    ${row('', 'O₂ · Ossigeno', 'Ne hai 6 a ogni Ponte. Ogni stanza ne consuma 1, ogni abilità 1.')}
    ${row('', 'PX', 'La moneta dell\'Arca: la spendi dal Mercante. Ne tieni al massimo 9.')}
    ${row('', 'Socc. · Soccorsi', 'Le vite di riserva della squadra.')}
    ${row('', 'Scintille', 'Con 4 Scintille il tuo eroe si evolve. Tocca il riquadro per sapere come ottenerle.')}
    ${row('', 'Zaino', 'I tuoi Reperti: armi, corazze, artefatti, consumabili e chiavi.')}
    <p>Sotto c'è la <b>griglia</b> della stanza (5×5). Tocca un nemico per leggere la sua scheda, tocca il <b>?</b> per la legenda delle icone presenti.</p>` },

  { t: 'Scegliere la stanza', b: () => `
    <p>A ogni passo ti vengono mostrate <b>2 carte stanza</b> (Kiro ne vede 3). Ogni carta mostra una piccola mappa con nemici, oggetti e terreno. Scegline una.</p>
    ${ex('«Armeria» ha 2 scrigni e un nemico; «Infermeria» ha 2 Kit medici e nessun nemico. Sei ferito? Infermeria. Vuoi equipaggiarti? Armeria.')}
    <p>Entrare in una stanza costa <b>1 Ossigeno</b>. I nemici sono segnati da artigli colorati: dal Ponte II e III i colori diventano nemici <b>élite</b>, più forti. Dal Ponte III a volte arriva anche un nemico in più.</p>
    <p><b>Allarmi:</b> entrando, circa 1 volta su 3 scatta un Allarme. Può essere buono o cattivo:</p>
    <div class="tu-list">${ALARMS.map((a) => `<span><b>${a.name}:</b> ${a.text}</span>`).join('')}</div>` },

  { t: 'Le caselle', b: () => `
    ${row(img('casella_pavimento_a.jpg'), 'Pavimento', 'Libero: ci cammini normalmente.')}
    ${row(img('casella_ostacolo.jpg'), 'Ostacolo', 'Non ci puoi entrare e blocca la vista per gli attacchi a distanza.')}
    ${row(img('casella_muro.jpg'), 'Muro', 'Chiude la stanza: non si attraversa.')}
    ${row(img('casella_difficile.jpg'), 'Terreno difficile', 'Entrarci costa 2 Velocità in più.')}
    ${row(img('casella_contaminata.jpg'), 'Casella contaminata', 'Se inizi il turno qui subisci il Contagio: perdi 1 Scintilla.')}
    ${row(img('casella_ingresso.jpg'), 'Ingresso', 'Entri in basso, dalla porta.')}
    <p><b>Eroi volanti</b> (Strix, Brann, chi ha il Jetpack) passano sopra ostacoli e terreno difficile. <b>Pell</b> salta sopra ostacoli e nemici.</p>` },

  { t: 'Il turno · 1. L\'Energia', b: () => `
    <p>In uno scontro, all'inizio del tuo turno tiri <b>3 dadi Energia</b>. Metti un dado su <b>Velocità</b>, uno su <b>Attacco</b> e uno su <b>Difesa</b>: il dado si somma alla statistica dell'eroe.</p>
    ${ex('tiri 5, 2 e 4. Ursa ha Vel 1, Att 1, Dif 1. Metti 5 in Attacco, 4 in Difesa e 2 in Velocità: ottieni Vel 3, Att 6, Dif 5.')}
    <p>Tocca due dadi per scambiarli, poi premi <b>Conferma</b>.</p>
    ${row('', 'Vex · Scaltra', 'Può girare un dado sulla faccia opposta (1↔6, 2↔5, 3↔4).')}
    ${row('', 'Strix · Riavvolgere', 'Una volta per scontro ritira tutti i dadi.')}
    ${row(img('rep_occhio.png'), 'Occhio del Vuoto', 'Artefatto: ritira tutti i dadi una volta, poi si consuma.')}
    ${tip('Se non riesci a eliminare i nemici in questo turno, metti un dado alto in Difesa.')}` },

  { t: 'Il turno · 2. Muoversi', b: () => `
    <p>Ogni passo costa Velocità: <b>2 in dritto</b>, <b>3 in diagonale</b>. Le caselle che puoi raggiungere si illuminano di azzurro: toccane una per andarci.</p>
    ${ex('con Velocità 5 fai 2 passi dritti (2+2), oppure 1 diagonale e 1 dritto (3+2). Con Velocità 3 fai un solo passo.')}
    <p>Per raccogliere un oggetto basta <b>entrare nella sua casella</b>. Fuori dagli scontri ti muovi liberamente, senza dadi.</p>
    <p>Per uscire da una stanza senza nemici premi <b>Esci dalla stanza</b>: vai alla scelta della prossima stanza.</p>` },

  { t: 'Il turno · 3. Attaccare', b: () => `
    <p>Ogni danno che infliggi costa tanti punti Attacco quanta è la <b>Difesa del nemico</b>. I nemici che puoi colpire diventano <b>rossi</b>: ogni tocco è 1 danno.</p>
    ${ex('hai Attacco 6. Il Segugio ha Dif 2 e 1 PV: un tocco lo abbatte (spendi 2). Ti restano 4 punti: due colpi all\'Esploratore (Dif 2, 2 PV) e cade anche lui.')}
    <p><b>Gittata:</b> si conta come il movimento. Gittata 2 = la casella accanto in dritto, 3 = accanto anche in diagonale, 4 = due caselle in dritto, e così via. Ostacoli e altre figure bloccano la vista.</p>
    <p>Ogni nemico sconfitto ti dà <b>PX</b> (1–3, a seconda del nemico). Se un nemico ha la <b>chiave d'oro</b> sul gettone, sconfiggilo per prendere la Chiave dello scrigno sigillato.</p>` },

  { t: 'Il turno · 4. Tocca ai nemici', b: () => `
    <p>Quando hai finito premi <b>Fine turno</b>. I nemici si muovono uno alla volta, poi <b>attaccano tutti insieme</b>: si sommano i loro Attacchi e il totale si divide per la tua Difesa, arrotondando per difetto.</p>
    ${ex('Segugio (Att 3) + Esploratore (Att 4) = 7. Con Difesa 5: 7 ÷ 5 = 1 danno. Con Difesa 2: 7 ÷ 2 = 3 danni!')}
    <p>Alcuni nemici hanno effetti extra quando ti feriscono:</p>
    ${row('', 'Rete', 'Nel tuo prossimo turno hai 2 Velocità in meno.')}
    ${row('', 'Trofeo', '1 danno in più.')}
    ${row('', 'Contagio', 'Perdi 1 Scintilla (mai sotto 1). Se sei già evoluto subisci invece 1 danno in più.')}
    ${row('', 'Spinta', 'Ti spinge indietro di 1 casella.')}
    <p>Lo scontro continua a turni finché tutti i nemici sono sconfitti.</p>` },

  { t: 'I nemici', b: () => `
    <p>Ci sono tre famiglie. I <b>minori</b> sono più deboli, gli <b>élite</b> arrivano dal Ponte II in poi.</p>
    ${Object.entries(FAM).map(([f, d]) => `<h3 class="tu-h3">${f}</h3><p class="sub">${d}.</p>${Object.keys(ENEMIES).filter((k) => ENEMIES[k].fam === f).map(foeRow).join('')}`).join('')}
    ${tip('Tocca un nemico sulla griglia per vedere la sua scheda completa.')}` },

  { t: 'Abilità speciale e Ossigeno', b: () => `
    <p>Ogni eroe ha un'<b>Abilità speciale</b> (per esempio la Zampata di Ursa o la Mira di Kiro). Si usa <b>una volta per turno</b> in uno scontro, oppure una volta per stanza fuori dagli scontri. Costa <b>1 Ossigeno</b> e non costa punti Velocità o Attacco.</p>
    ${ex('Kiro usa «Mira»: 1 danno gratis a un nemico lontano, poi spende il suo Attacco su un altro nemico.')}
    <p><b>Ossigeno (O₂):</b> ne hai 6 all'inizio di ogni Ponte. Ogni stanza costa 1, ogni abilità 1. Quando l'Ossigeno è finito, ogni cosa che lo costerebbe ti toglie invece <b>1 PV</b>.</p>
    ${row(img('ogg_bombola.png'), 'Bombole', 'Sulla mappa danno +2 Ossigeno; quella nello Zaino +3.')}
    ${tip('Non sprecare l\'abilità fuori dagli scontri: l\'Ossigeno serve per arrivare in fondo al Ponte.')}` },

  { t: 'Oggetti sulla mappa', b: () => `
    <p>Entra in una casella per prendere o usare l'oggetto:</p>
    ${row(img('ogg_scrigno.png'), 'Scrigno', 'Peschi 1 Reperto.')}
    ${row(img('ogg_scrigno_sigillato.png'), 'Scrigno sigillato', 'Si apre solo con la Chiave: 2 Reperti e, molto di rado, una Scintilla. Gekk lo apre anche senza Chiave.')}
    ${row(img('ogg_chiave.png'), 'Chiave', 'Apre lo scrigno sigillato. La porta un nemico della stanza oppure è a terra.')}
    ${row(img('ogg_kit_medico.png'), 'Kit medico', '+2 PV e ripara l\'arma guasta.')}
    ${row(img('ogg_bombola.png'), 'Bombola', 'Ossigeno +2.')}
    ${row(img('ogg_gemma.png'), 'Cristallo d\'Etere (gemma)', '+1 PX.')}
    ${row(img('ogg_mercante.png'), 'Mercante', 'Compra e vendi, quando non ci sono nemici.')}
    ${row(img('ogg_prigioniero.png'), 'Prigioniero', 'Tiri un dado: con 1–2 è un nemico travestito, con 3–6 è un sopravvissuto e ti dà 1 PX e un Reperto.')}
    ${row(img('ogg_altare.png'), 'Altare dei Precursori', 'Puoi offrire 2 PV per avere 1 Scintilla.')}
    ${row(img('ogg_trappola.png'), 'Trappola', 'Tiri un dado: con 1–2 subisci 1 danno. Rakka non ci fa caso.')}` },

  { t: 'Reperti e Zaino', b: () => `
    <p>I <b>Reperti</b> sono gli oggetti che trovi negli scrigni, dal Mercante e nelle stanze. Ogni Reperto ha un'etichetta colorata con il suo tipo:</p>
    ${row(img('rep_lama.png'), '<span class="itag ty-arma">Arma</span>', 'Ne equipaggi 1: Lama al plasma, Blaster, Artigli d\'Etere.')}
    ${row(img('rep_esoscheletro.png'), '<span class="itag ty-corazza">Corazza</span>', 'Ne equipaggi 1: Esoscheletro, Jetpack, Scudo energetico.')}
    ${row(img('rep_cristallo.png'), '<span class="itag ty-artefatto">Artefatto</span>', 'Ne equipaggi 1: Cristallo dei Precursori, Occhio del Vuoto.')}
    ${row(img('rep_stim.png'), '<span class="itag ty-consumabile">Consumabile</span>', 'Lo usi quando vuoi e poi sparisce: Stim, Nano-guarigione, Siero, Bombola, Granata.')}
    ${row(img('ogg_chiave.png'), '<span class="itag ty-chiave">Chiave</span>', 'Non occupa posto.')}
    <p><b>Niente si equipaggia da solo:</b> apri lo Zaino e premi <b>Equipaggia</b>. Un'arma o una corazza nello zaino ma non equipaggiata non ha effetto.</p>
    <p>Lo Zaino ha <b>5 posti</b> per i Reperti non equipaggiati. Se ne trovi uno in più compare la finestra <b>Zaino pieno</b>: puoi usare un consumabile, fondere due doppioni, equipaggiare qualcosa oppure lasciare un Reperto. Nulla sparisce senza che tu lo scelga.</p>
    <p>Dallo Zaino puoi anche <b>Scartare</b>, <b>Vendere</b> (sul Mercante) e, in squadra, <b>regalare</b> Reperti agli alleati all'Ascensore (Brann sempre).</p>` },

  { t: 'Fondere i doppioni', b: () => `
    <p>Hai <b>due armi uguali</b> o <b>due corazze uguali</b>? Nello Zaino compare il pulsante <b>Fondi i doppioni</b>: le due diventano <b>una sola</b>, di <b>livello II</b>, più forte. Libera anche un posto nello Zaino.</p>
    ${row(img('rep_lama.png'), 'Lama al plasma II', 'Attacco +2 (invece di +1).')}
    ${row(img('rep_blaster.png'), 'Blaster a impulsi II', 'Gittata +3 (invece di +2).')}
    ${row(img('rep_artigli.png'), 'Artigli d\'Etere II', 'Il primo danno di ogni turno costa 2 Attacco in meno.')}
    ${row(img('rep_esoscheletro.png'), 'Esoscheletro II', 'Difesa +2.')}
    ${row(img('rep_jetpack.png'), 'Jetpack II', 'Velocità +2 e Volante.')}
    ${row(img('rep_scudo.png'), 'Scudo energetico II', 'Annulla i danni di un turno nemico per 2 volte invece di una.')}
    <p>Se uno dei due era equipaggiato, resta equipaggiato quello fuso. Artefatti e consumabili non si fondono.</p>
    ${ex('trovi una seconda Lama al plasma: fondila con quella che hai, equipaggia la Lama al plasma II e hai +2 Attacco in ogni turno.')}` },

  { t: 'Il Mercante e i PX', pic: 'ogg_mercante.png', b: () => `
    <p>Il <b>Pangolino</b> è il Mercante dell'Arca. Fermati sulla sua casella quando la stanza è libera da nemici:</p>
    ${row('', 'Cura', '1 PX: recuperi 2 PV.')}
    ${row('', 'Ossigeno', '1 PX: Ossigeno +2.')}
    ${row('', 'Reperti', 'Ha 5 Reperti in vendita, ognuno con il suo prezzo. Finché resti in quella stanza la merce non cambia: puoi chiudere, pensarci e tornare.')}
    ${row('', 'Vendere', 'Dallo Zaino vendi un Reperto per 1 PX.')}
    <p><b>I PX</b> si guadagnano sconfiggendo nemici, raccogliendo Cristalli d'Etere, liberando prigionieri e con alcuni Allarmi. Ne tieni al massimo 9.</p>
    ${tip('Brann paga ogni Reperto 1 PX in meno.')}` },

  { t: 'Scintille ed Evoluzione', b: () => `
    <p>Le <b>Scintille</b> sono l'energia dei Precursori. Parti con 1 Scintilla; con <b>4</b> si illumina il pulsante <b>EVOLVI ORA</b>: il tuo eroe si trasforma, con PV pieni, statistiche migliori e una nuova abilità.</p>
    <p><b>Come si ottengono:</b></p>
    ${row('', 'Impresa dell\'eroe · il modo principale', 'Ogni eroe ha un\'azione speciale tutta sua. Quando ci riesci guadagni 1 Scintilla, al massimo 1 per stanza.')}
    ${row(img('ogg_altare.png'), 'Altare dei Precursori', '2 PV in cambio di 1 Scintilla.')}
    ${row(img('ogg_scrigno_sigillato.png'), 'Scrigno sigillato', 'Molto di rado, dentro c\'è una Scintilla.')}
    <p>L'Ascensore <b>non</b> dà Scintille. Attento al <b>Contagio</b> (Vetrificati e caselle contaminate): ti toglie 1 Scintilla.</p>
    <div class="tu-list">${Object.values(HEROES).map((h) => `<span><b>${h.name}:</b> ${h.base.spark}</span>`).join('')}</div>` },

  { t: 'Dopo lo scontro e l\'Ascensore', pic: 'sfondo_ascensore.jpg', b: () => `
    <p>Quando sconfiggi tutti i nemici di una stanza scegli una <b>ricompensa</b>: <b>+1 a una statistica</b> (per sempre) <b>oppure</b> la <b>cura completa</b> dei PV.</p>
    ${ex('hai 6 PV su 6? Prendi +1 Attacco. Ne hai 2? Meglio curarti.')}
    <p>Poi tiri 2 dadi per il <b>bottino</b>: con 9 o più (7 nel Laboratorio) trovi anche un Reperto.</p>
    <p>Dopo 3 stanze raggiungi l'<b>Ascensore</b>: l'Ossigeno torna a 6 e sali al Ponte successivo. I PV <b>non</b> tornano pieni: per curarti usa Kit medici, consumabili, il Mercante o la ricompensa a fine stanza.</p>` },

  { t: 'Il Boss', pic: () => `boss_${Object.keys(BOSSES)[0]}_scena.jpg`, b: () => `
    <p>Dopo il Ponte III arrivi al <b>Ponte di comando</b>. Si apre la scena del Boss e cambia la musica: premi <b>Combatti!</b> per iniziare.</p>
    <p>Il Boss ha tanti PV (di più se siete in tanti). Quando scende a <b>metà dei PV</b> entra nella <b>Fase 2</b> e diventa più pericoloso. In squadra, contro il Boss si gioca <b>a turno</b>.</p>
    ${Object.entries(BOSSES).map(([id, b]) => row(img(`boss_${id}.png`), b.name, `<b>Fase 1:</b> ${b.f1}<br><b>Fase 2:</b> ${b.f2}`)).join('')}
    ${tip('Arriva al Boss evoluto e con armi e corazze fuse: fa una grande differenza.')}` },

  { t: 'KO e Soccorsi', b: () => `
    <p>Se i tuoi PV arrivano a 0 vai <b>KO</b>. La squadra ha dei <b>Soccorsi</b> in comune (1 in solitario, uno per ogni giocatore in squadra): un Soccorso ti rialza subito con 3 PV.</p>
    <p>Se vai KO e non ci sono più Soccorsi, la missione è <b>persa</b>.</p>
    ${row(img('rep_cristallo.png'), 'Cristallo dei Precursori', 'Se equipaggiato, quando andresti KO resti a 1 PV, poi si consuma. Non usa un Soccorso.')}
    ${row('', 'Pell evoluta', 'Quando si evolve dona alla squadra un Soccorso in più.')}` },

  { t: 'Giocare in squadra', b: () => `
    <p>Fino a <b>4 giocatori</b>. Uno preme <b>Crea partita multigiocatore</b> e legge il codice agli amici, che premono <b>Unisciti con un codice</b>.</p>
    <p>Ognuno fa il suo percorso nelle stanze del Ponte. Vi ritrovate all'<b>Ascensore</b>: si sale quando ci sono tutti. All'Ascensore potete regalarvi Reperti.</p>
    <p>I <b>Soccorsi</b> sono in comune. Contro il Boss si gioca a turno, tutti nella stessa stanza.</p>
    ${tip('Pell cura gli alleati ovunque si trovino; Brann può dare Reperti in ogni momento.')}` },

  { t: 'Pass e Magazzino', pic: 'sfondo_pass.jpg', b: () => `
    <p>Ogni partita ti fa guadagnare <b>PE</b> (punti esperienza) per il <b>Pass</b> dell'eroe che hai usato: sconfiggere nemici, liberare stanze, salire di Ponte, ottenere Scintille, evolverti, battere il Boss.</p>
    <p>Salendo di livello sblocchi premi: titoli, dadi, cornici, tabelloni, brani musicali e varianti degli eroi. Li trovi e li equipaggi nel <b>Magazzino</b>.</p>
    <p>Nel Magazzino c'è anche la collezione dei <b>Reperti</b>: ogni Reperto che trovi in partita resta registrato lì per sempre.</p>` },

  { t: 'Consigli per vincere', b: () => `
    <div class="tu-list">
      <span>Scegli le stanze guardando i tuoi PV e il tuo Ossigeno, non solo il bottino.</span>
      <span>Metti un dado alto in Difesa quando non puoi finire i nemici.</span>
      <span>Equipaggia subito armi e corazze: nello Zaino non servono a niente.</span>
      <span>Fondi i doppioni per avere armi e corazze di livello II.</span>
      <span>Punta all'Impresa del tuo eroe: è il modo migliore per evolverti.</span>
      <span>Tieni da parte uno Stim o una Nano-guarigione per il Boss.</span>
      <span>Spendi i PX dal Mercante: non puoi tenerne più di 9.</span>
    </div>
    <p class="center"><b>Buona fortuna, Zoonauta!</b></p>` },
];

const LS = 'zoo_tut';
export const tutRead = () => { try { return JSON.parse(localStorage.getItem(LS) || '[]'); } catch (e) { return []; } };
function markRead(i) { try { const r = tutRead(); if (!r.includes(i)) { r.push(i); localStorage.setItem(LS, JSON.stringify(r)); } } catch (e) { /* ignora */ } }

// pagina: null = indice, altrimenti numero del capitolo
export function viewTutorial(page) {
  if (page == null) {
    const read = tutRead();
    return `<div class="stack tut">
      <div class="row" style="justify-content:space-between"><button class="btn small" data-act="tut-back">‹ Indietro</button><div class="kicker">Tutorial</div><span></span></div>
      <div class="card"><h2 style="margin:0 0 4px">Come si gioca a Zoonauti</h2><p class="sub">${CHAPTERS.length} capitoli · letti ${read.length}/${CHAPTERS.length}</p>
      <button class="btn primary" data-act="tut-go" data-n="0" style="width:100%;margin-top:8px">${read.length ? 'Ricomincia dall\'inizio' : 'Inizia il tutorial'}</button></div>
      <div class="tu-index">${CHAPTERS.map((c, i) => `<button class="tu-ch ${read.includes(i) ? 'read' : ''}" data-act="tut-go" data-n="${i}"><span class="tu-n">${i + 1}</span><span>${c.t}</span>${read.includes(i) ? '<span class="tu-ok">✓</span>' : ''}</button>`).join('')}</div>
    </div>`;
  }
  const n = Math.max(0, Math.min(CHAPTERS.length - 1, page)); const c = CHAPTERS[n]; markRead(n);
  const picName = typeof c.pic === 'function' ? c.pic() : c.pic;
  const hero = picName && PX.has(picName) ? `<div class="tu-hero-pic" style="background-image:url(${PX.url(picName)})"></div>` : '';
  return `<div class="stack tut">
    <div class="row" style="justify-content:space-between"><button class="btn small" data-act="tut-index">‹ Indice</button><div class="kicker">Capitolo ${n + 1} di ${CHAPTERS.length}</div><button class="btn small" data-act="tut-back">Chiudi</button></div>
    <div class="card tu-page">${hero}<h2 style="margin:4px 0 8px">${c.t}</h2><div class="guide">${c.b()}</div></div>
    <div class="tu-bar"><i style="width:${((n + 1) / CHAPTERS.length) * 100}%"></i></div>
    <div class="row"><button class="btn" data-act="tut-go" data-n="${n - 1}" style="flex:1" ${n === 0 ? 'disabled' : ''}>‹ Indietro</button>${n < CHAPTERS.length - 1 ? `<button class="btn primary" data-act="tut-go" data-n="${n + 1}" style="flex:1">Avanti ›</button>` : '<button class="btn primary" data-act="tut-back" style="flex:1">Ho capito!</button>'}</div>
  </div>`;
}

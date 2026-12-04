# Zoonauti

Dungeon crawler fantasy-fantascientifico per Android. Gli Zoonauti, eroi metà umani e metà animali, esplorano l'Arca dei Precursori stanza dopo stanza, combattono Venatori, Cristallidi e Vetrificati e affrontano il Boss nel Ponte di comando.

## Modalità

- **Gioco da solo:** scegli un eroe ed entri nell'Arca. Il percorso è sempre casuale: in ogni Ponte visiti 3 stanze, scegliendo ogni volta tra 2 carte pescate a caso.
- **Multigiocatore (2–4):** chi crea la partita riceve un codice di 6 caratteri. Gli altri lo inseriscono in "Unisciti con un codice", scelgono l'eroe e l'host avvia la partita. Ognuno esplora il proprio percorso; la squadra si ritrova all'Ascensore e affronta insieme il Boss. Serve una connessione a internet e l'host deve tenere l'app aperta.

## Regole in breve (stile One Card Dungeon)

Ogni turno ha quattro fasi:

1. **Energia:** tiri 3 dadi e ne assegni uno a Velocità, uno ad Attacco e uno a Difesa; il valore si somma all'abilità dell'eroe.
2. **Eroe:** muoverti costa 2 Velocità in linea retta e 3 in diagonale; per infliggere 1 danno spendi punti Attacco pari alla Difesa del nemico. Una volta per turno puoi usare l'abilità speciale (1 Ossigeno).
3. **Movimento dei nemici:** ognuno cerca la casella da cui colpirti restando il più lontano possibile.
4. **Attacco dei nemici:** la somma degli Attacchi dei nemici che ti vedono, divisa per la tua Difesa (per difetto), è il danno che subisci.

Dopo ogni scontro scegli +1 a un'abilità oppure la cura completa.

## Scaricare l'APK

A ogni modifica su `main`, GitHub Actions compila l'app e pubblica il file `zoonauti.apk` nella Release **"Zoonauti – ultima versione"** (sezione *Releases* del repository). Aprila dal telefono, scarica l'APK e installalo (Android chiederà di consentire l'installazione da fonti sconosciute).

La compilazione si può anche avviare a mano da *Actions → Compila APK → Run workflow*.

## Struttura

```
www/                 l'app (HTML, CSS, JavaScript senza dipendenze)
  js/data.js         tutte le carte: eroi, nemici, boss, moduli, reperti, allarmi
  js/engine.js       regole di gioco: esplorazione, combattimento, IA dei nemici, abilità
  js/app.js          interfaccia e controllo della partita
  js/net.js          multigiocatore peer-to-peer (PeerJS) con codice party
test/sim.mjs         simulazione di migliaia di partite per controllare regole e bilanciamento
capacitor.config.json, package.json   impacchettamento Android con Capacitor
.github/workflows/build-apk.yml       compilazione automatica dell'APK
```

## Provare in locale

Serve Node.js. Dalla cartella del progetto:

```
npx http-server www -p 8080
```

Poi apri `http://localhost:8080`. Per simulare 400 partite con giocatori automatici: `node test/sim.mjs`.

## Note

- Il multigiocatore usa il server di segnalazione pubblico e gratuito di PeerJS; i dati di gioco viaggiano direttamente tra i telefoni.
- L'host è "autoritativo": tiene lo stato della partita e lo invia agli altri dopo ogni azione. Se un giocatore perde la connessione può rientrare con lo stesso codice.

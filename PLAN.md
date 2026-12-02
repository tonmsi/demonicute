## Rilascio della versione locale su GitHub e Render - 2 dicembre 2026

Preparata su richiesta dell'autore la pubblicazione dell'intera copia locale: correzioni ZIN e Karma/SIBILLA, codifica UTF-8 dei messaggi, nuovi profili e scelta dei bot in lobby, strategia su L'unto e annotazioni dei report. Inclusi i moduli `bot-l.ts`, `bot-t.ts`, `bot-z.ts`, la conferma autore per ZIN e la regressione di codifica. Nessun aggiornamento delle dipendenze o delle variabili email/replay di Render.

Verifiche eseguite su questa copia: `npm run build` con typecheck riuscito; `npm test` 325/325; sette prove browser di accesso/rientro, catalogo/zoom, partita autore e Tributi, tutte superate. `npm run simulate -- --sessions 10 --players 3 --seed 42`: 327 turni, 1.829 comandi, 147 sfide, zero errori e dieci vittorie a cinque Gemme; 31 note strategiche da rivedere, non errori del motore. Prima del riavvio recuperato da Render un nuovo replay nella cartella locale privata. Rimane il precedente avviso Vite sul bundle oltre 500 kB. Push previsto su `main` seguito da Manual Deploy del commit verificato; stato Live da controllare nel dashboard. Nessuna dichiarazione di alpha completa.

## Scelte di L'unto e revisione dei replay

I bot scartano L'unto se il blocco non apre un duello favorevole nello stesso turno. A quattro Gemme valutano prima un attacco vincibile o una preparazione con evocazione o Bafometto. I report di simulazione includono note su auto-blocco, impilamenti che riducono le stelle, duelli vinti senza Gemme e sconfitte con margine di almeno tre stelle. Le fixture CLI usano la strategia di base. Verifiche: compilazione, 39 test bot/simulatore e 10 simulazioni a cinque bot senza errori, con 26 note da rivedere.

## Bersaglio di L'unto per i bot

I bot evitano di attivare L'unto se possono colpire solo le proprie Pile. Quando risolvono l'effetto, scelgono tra i bersagli avversari legali il Demone attivo con più stelle effettive. Verificati typecheck, compilazione e 29 test bot.

## Scelta del bot: descrizioni e difficoltà iniziale

Difficile è selezionato all'apertura della creazione stanza e nella lobby. Il sottotesto nella lobby segue la scelta del nome del bot. Build di produzione superata.

## Profilo Bot Z

Bot Z usa furti di Gemme e carte, poi privilegia i duelli con Gemme in palio rispetto al Boss. Riprende da F i criteri di attacco e da T lo sviluppo orientato alle carte. Preferisce le pescate tramite effetti disponibili alla pesca normale. Compilazione, 28 test bot e 10 simulazioni a cinque bot senza errori (172 sfide e nove vittorie a cinque Gemme).

## Bot A sviluppa prima di sfidare

Sotto 8 stelle Bot A non dichiara sfide e passa sulle reazioni Boss. Una volta raggiunta la soglia, privilegia il duello legale contro il rivale battibile con più Gemme, considerando anche un modificatore. Compilazione, 27 test bot e 10 simulazioni a quattro bot superati (134 sfide, zero errori e nove vittorie a cinque Gemme).

## Bot T: elementi e riserva difensiva

Tra evocazioni della stessa priorità e con lo stesso livello, Bot T preferisce un elemento già presente nelle proprie Pile. Confronta i pagamenti della stessa evocazione e conserva quando possibile il maggior bonus personale di stelle disponibile. Protegge i modificatori anche nella restituzione di Abracadabra e nello scarto per limite mano. Compilazione, 26 test bot e 10 simulazioni a quattro bot superati (142 sfide e zero errori).

## Bot T: Boss e duelli vicino alla vittoria

Bot T sfida il Boss da 4 stelle con uno Spostastelle. Può sfidare il Boss coperto senza Spostastelle da 10 stelle. Per i duelli richiede 4 Gemme proprie o del bersaglio e un margine visibile di almeno 3 stelle, anche con un modificatore. Typecheck, 25 test bot e 10 simulazioni a quattro bot superati (140 sfide e zero errori).

## Bot F duella solo per una Gemma

Bot F richiede almeno una Gemma al bersaglio anche quando questo ha la mano vuota. Restano i criteri sul vantaggio di stelle. Compilazione e due test mirati di Bot F superati, compresa la regressione contro un rivale senza Gemme e senza carte.

## Profilo Bot L — 2 dicembre 2026

Bot L valuta i bersagli con stelle + tre per Gemma + mezzo punto per carta in mano. Usa questa priorità per gli effetti ostili e le Magie mirate, compreso Abracadabra se lascia un guadagno netto. Favorisce gli effetti condizionati da pesca e rivelazione, anche copiandoli con Illuminazione. Evoca solo per aumentare le stelle della Cerchia; a pari guadagno preferisce Acqua. Compilazione, 24 test bot e 10 simulazioni a quattro bot superati (160 sfide, zero errori).

## Bot F prepara l'attacco in due azioni

Se non può già attaccare, Bot F valuta le evocazioni legali e Bafometto con almeno due azioni disponibili. Nella stima toglie le carte del pagamento e preferisce conservare Spostastelle e modificatori che aumentano le stelle o migliorano il margine di sfida. La seconda azione viene ricalcolata dallo stato effettivo. Typecheck, 23 test bot e 10 simulazioni a quattro bot superati (172 sfide, zero errori).

## Evocazioni di Bot F

Quando non trova un'evocazione da 3 stelle adatta, Bot F prova con un Demone da 2 prima di pescare. Evita di coprire una cima altrettanto forte o più forte. Typecheck superato.

## Profilo Bot F — 2 dicembre 2026

Bot F privilegia evocazioni da 3 stelle e pesca. Per sfidare il Boss vuole almeno 5 stelle e uno Spostastelle: se il Boss è scoperto e non è già superato, vuole due Spostastelle e una rotazione vincente. Nei duelli sceglie un rivale senza carte che supera già, oppure un rivale con Gemme che può superare di almeno 3 con un modificatore. Usa Bafometto se il bonus rende disponibile un attacco e restano azioni. Verifiche: compilazione, 22 test bot e 10 simulazioni a quattro bot, 138 sfide, zero errori e dieci vittorie a cinque Gemme.

## Profilo Bot T — 2 dicembre 2026

Bot T privilegia evocazioni da 1–2 stelle che recuperano il costo in carte o riducono la mano avversaria. Da tre Pile occupate prevalgono le evocazioni da 3 stelle; Lucifero usa una Pila da 1 o 2 stelle se resta un effetto Entrata da copiare. Abracadabra è prioritario se migliora la mano dopo la restituzione. Build runtime, 21 test bot e 10 simulazioni verificate: zero errori e nove vittorie a cinque Gemme.

## Scelta dei bot in lobby — 2 dicembre 2026

L'host sceglie separatamente nome e difficoltà. I nomi già assegnati ai bot della stanza sono esclusi dalla lista e rifiutati dal server. Le configurazioni iniziali con bot automatici restano compatibili. Build di produzione superata.

## 2 dicembre 2026 - ZIN, Karma/SIBILLA e codifica dei messaggi

Correzione autore per ZIN in `docs/sources/author-zin-confirmation-2026-12-02.json`: resta nella Pila alla evocazione; torna nel Limbo solo quando un altro Demone copre una copia precedentemente attiva e non bloccata. La copertura viene rilevata anche nelle scelte di effetti e nelle sostituzioni di sfida; per le evocazioni il ritorno precede gli effetti Entrata della carta sovrapposta. Il recupero di un Elemento dagli scarti usa il timing A gia indicato nel workbook, una azione separata, senza riportare ZIN nel Limbo. I movimenti diretti del tavolo manuale non attivano questo automatismo. Catalogo, zoom e carte al tavolo condividono la condizione confermata; la riga workbook storica resta intatta. Incrementate le versioni di regole e catalogo.

Ricostruito prima delle modifiche il record online `84efa798-d33e-4715-b8ed-605367dfff68`: tutte le transizioni coincidono con lo stato finale salvato. Al passo 101 Bot A pesca normalmente e si offre a Chat Karma contro SIBILLA; al passo 102 Chat conferma. La normale pescata non viene annullata: Karma impedisce il cambio della carta offerto da SIBILLA e blocca SIBILLA fino a fine turno. Ora la cronologia della pescata normale precede la reazione; offerta, domanda privata e risultato nominano Demone/proprietario e chiariscono che la carta pescata resta valida.

Riparati accenti, apostrofi e simboli UTF-8 interpretati come Windows-1252 nei due moduli del motore, oltre ai punti interrogativi gia presenti al posto di lettere/apostrofi in alcuni messaggi. Aggiunta regressione sulla codifica dei moduli distribuiti. Il record originale e i testi delle fonti storiche non sono riscritti.

Verifiche eseguite: build con typecheck superata; suite completa Node 315/315; dopo le ultime rifiniture dei testi, ripetizione mirata di motore, Magie, presentazione carte e codifica 86/86. Browser 4/4: catalogo e zoom di ZIN, accesso alla modalita senza Manufatti, partita autore con due browser e catalogo Tributi. Dieci simulazioni a tre Magisti con seed iniziale 42: 267 turni, 2.200 comandi, 135 sfide, zero errori e zero scelte pendenti problematiche; nove vittorie a cinque Gemme e una sessione arrestata al limite tecnico di 1.000 comandi. Replay della prima simulazione verificato: 166 comandi, 331 eventi e 16 sfide identici, stesso stato finale e vincitore. Resta l'avviso Vite sul bundle oltre 500 kB. Correzioni locali, nessun nuovo commit o deploy Render eseguito in questo intervento; nessuna dichiarazione di alpha completa.

## Pubblicazione della copia locale — 2 dicembre 2026

Preparazione del rilascio su `main` delle modifiche già presenti in `demo_due`: tavolo e mano aggiornati, presentazione delle mosse e delle sfide, nomi e strategia dei bot, una copia per identità nei mazzi pubblici e reazioni facoltative da 30 secondi. Inclusi i nuovi moduli CSS/TypeScript, la documentazione e le regressioni utilizzate dalla versione locale.

Verifiche del rilascio: `npm ci` riuscito dopo aver arrestato il server locale che bloccava una libreria nativa; `npm run build` (comprende typecheck) riuscito; `npm test` 311/311; `npm start` verificato con health `ok` e pagina HTTP 200. Dieci simulazioni a tre Magisti con seed 42: 256 turni, 1.406 comandi, 140 sfide, zero errori e dieci vittorie a cinque Gemme. Il server locale è stato riavviato.

Browser: prima esecuzione completa 36/38 superati; due controlli di layout hanno letto nodi sostituiti durante il rendering. Stabilizzata esclusivamente la misurazione nel test con uno snapshot DOM unico e attesa ripetibile, senza cambiare il gioco: ripetizione dei tre layout Boss/Limbo 3/3 superata. Tutti i 38 scenari sono stati verificati con esito positivo fra suite e ripetizione; typecheck ripetuto e superato.

L'audit npm segnala 7 vulnerabilità nelle dipendenze esistenti (2 moderate, 4 alte, 1 critica); nessun aggiornamento dei pacchetti effettuato in questo rilascio della copia corrente. Vite segnala un bundle JavaScript superiore a 500 kB. Le variabili email e replay del servizio Render non richiedono modifiche. Nessuna dichiarazione di alpha completa.

## Spostastelle per il bot attaccante

Tutte le difficoltà possono dichiarare una sfida a un Boss scoperto se una singola rotazione dalla propria mano rende il margine positivo. In reazione l'attaccante sceglie la rotazione legale con il margine migliore e conserva la carta se può già vincere. La stima tiene conto dei modificatori rimasti in mano dopo il consumo dello Spostastelle.

Verifiche: typecheck, 20/20 test bot e 10 simulazioni (140 sfide, zero errori, 10 vittorie a cinque Gemme).

## Strategia dei bot ripresa dal prototipo

I bot tengono il Manufatto già attivo e danno precedenza allo sviluppo della Cerchia. Facile e Medio cercano il Demone più forte pagabile per uno slot libero nei preset pubblici. Un Boss scoperto viene sfidato solo con un margine positivo calcolabile dalle stelle e dai modificatori della propria mano. Contro un Boss coperto il bot usa una soglia tecnica di 3 stelle proprie. La strategia non anticipa le reazioni né usa dati nascosti. I preset sintetici mantengono le sfide di prova.

Verifiche: build superata, suite completa 310/310, 19 test bot mirati e 10 simulazioni a 3 bot con seed 42, 129 sfide, 0 errori e 9 vittorie a cinque Gemme.

## Nomi dei bot — 1 dicembre 2026

- [x] Assegnare nell’ordine Bot A, Bot L, Bot T, Bot F e Bot Z nelle nuove stanze e nel simulatore. Quando si rimuove un bot, il suo nome torna disponibile. Build, prova di rete da 2 a 5 bot e 9 test del simulatore superati.

## Una copia per Demone — 1 dicembre 2026

- [x] Applicare la quantità confermata dall’autore a tutte le nuove partite pubbliche. Tom Beta e Tavolo manuale partono con 60 Demoni distinti, Tom senza Manufatti con 55 e Ale_beta con 55 Demoni e 5 folletti distinti. I due Fato conservano una copia ciascuno.
- [x] Aggiornare schermate, documenti, metadati del simulatore e versione delle regole. Verificare per identità la composizione dei quattro mazzi e adattare le regressioni degli effetti a Pile con Demoni distinti.
- [x] Build, suite completa Node 309/309 e cinque prove browser superate. Dieci simulazioni Tom Beta con 3 Magisti e seed 42, 632 turni, 631 sfide e 3.764 comandi. Zero errori, nove vittorie a cinque Gemme e una partita fermata dal limite tecnico dei comandi.

## Immagini delle carte in mano — 1 dicembre 2026

- [x] Ingrandire ancora le facce da 152 a 167 CSS px di altezza massima, con la stessa cornice. Build con typecheck e tre prove browser a 1440, 989 e 390 px superate.
- [x] Mostrare nella mano le facce illustrate con cornice uniforme e senza testi esterni. Abbassare le carte riducendo lo spazio sotto la fila e rendere più basso il pannello nel suo insieme. Le carte senza una faccia illustrata mantengono le informazioni necessarie per riconoscerle. Build con typecheck e sei prove browser mirate superate. Verificata anche l’anteprima a 989×613.
- [x] Aumentare di un ulteriore 30% le dimensioni delle immagini nella mano, da 117 a 152 CSS px di altezza massima. Build con typecheck e tre prove browser a 1440, 989 e 390 px superate.
- [x] Ingrandire le immagini nella mano con un riquadro largo 96 CSS px e immagini alte fino a 117 CSS px. Build con typecheck e tre prove browser a 1440, 989 e 390 px superate.

## Email per i nuovi replay — 1 dicembre 2026

Predisposto invio opzionale dopo il salvataggio del record. Build e chiamata simulata verificate. Disattivato il controllo periodico su questo PC. In attesa della configurazione del mittente e del destinatario su Render.

## Trasferimento privato dei replay online — 30 novembre 2026

Aggiunti elenco e download protetti da token e sincronizzazione Windows verso artifacts/recordings. Build superata. Verificati localmente risposta 401 senza token e download identico al file originale con token.

## Registrazione delle partite — 30 novembre 2026

Il server salva un JSON privato per stanza quando la partita termina, anche se chiusa dall'host. Il file contiene stato iniziale e finale completi, compresi carte nascoste e mazzi, mosse accettate di umani e bot, avanzamenti del motore e motivo di arresto. Le partite in corso sono registrate in memoria.

La destinazione predefinita è `artifacts/recordings` nella cartella di avvio. Su un host remoto, impostare `DEMONICUTE_RECORDINGS_DIR` su un volume persistente privato e recuperare i file dall'host. I file non vengono esposti ai giocatori.

Verifiche eseguite: typecheck superato e tre registrazioni ricostruite fino allo stato finale con il motore.

## Mano compatta e dettagli carta — 1 dicembre 2026

- [x] Ridurre le carte nel pannello della mano e togliere il prefisso «Tributo» dalle miniature, mantenendo valore ed elemento. Dare al pannello un fondo semitrasparente con sfocatura del tavolo.
- [x] Togliere dall’ispezione generica il blocco con fonte, percorso e hash. Allineare l’anteprima della carta all’inizio della scheda e mostrare le icone originali per i segnaposto fiamma e verde.
- [x] Build e typecheck superati. Passati 17 test Node mirati e 6 prove browser, comprese la mano a 989×613 e l’ispezione di Psicacogia su mobile. Anteprime ispezionate.

## Barra compatta e mano a scomparsa — 1 dicembre 2026

- [x] Ridurre la barra delle mosse e lo spazio fra il nome del Magista e gli Slot. Adattare posizione dei menu e salti fra le zone alla nuova altezza della barra. I confronti lunghi restano scorribili.
- [x] Aggiungere Scarti con il conteggio alla navigazione alta. Entrambi i pulsanti aprono lo stesso elenco e il focus torna al pulsante usato.
- [x] Aprire la mano privata dal pulsante fisso in basso a destra. Il pannello sale dal fondo, scorre orizzontalmente e si chiude con il pulsante o Esc. Con movimento ridotto si apre direttamente. Lo stato del pannello e lo scorrimento si conservano durante gli aggiornamenti della partita.
- [x] Build e typecheck superati. Passate 18 prove browser su tavolo, scarti, mano, reazioni e comandi manuali. Dopo l’ultimo ritocco alla spaziatura mobile, passate tutte e 5 le prove mirate su barra e reazioni. Controllate le anteprime a 989×613 e 390 px.

## Chiarezza dei messaggi dei bot — 30 novembre 2026

- [x] Ridurre le ripetizioni nella barra durante pesca, passaggio di turno, Manufatti e sfide. Conservare la frase sulla scelta nel Limbo e quella su pagamento e Slot durante l’evocazione. Togliere i riempitivi e gli annunci ripetuti del lettore di schermo.
- [x] Indicare chi interviene, chi passa, per chi scade il tempo e chi ha vinto. Dare priorità all’esito quando l’ultima conferma chiude la sfida. Rileggere la cronologia e i dettagli della mossa.
- [x] Build e typecheck superati. Superati 23 test Node mirati e 8 test browser. Controllati anche 176 passaggi in due simulazioni Tom Beta con bot, con 23 esiti di sfida leggibili e zero errori di simulazione.

## Evidenziazione della zona di richiesta — 30 novembre 2026

- [x] Illuminare la zona con bordo e alone dorati quando una risposta o scelta locale è disponibile. Il riquadro torna neutro quando non ci sono comandi utilizzabili.
- [x] Build e typecheck superati. Verificate nel browser l'accensione e la disattivazione della richiesta Spostastelle a 1440 e 390 px.

## Finestra facoltativa Spostastelle — 30 novembre 2026

- [x] Portare ogni finestra facoltativa a 30 secondi di gioco attivo su indicazione dell’autore. Il conto alla rovescia e la cronologia usano la scadenza del motore. Alla scadenza avanza la priorità e le scelte obbligatorie sono senza timer.
- [x] Build con typecheck e 3 test mirati superati. Verificati scadenza esatta, simulatore a tempo virtuale, pause di presentazione e disconnessione, conferme ripetute e preparazione senza scadenza.

## Consultazione Scarti — 30 novembre 2026

- [x] Rendere cliccabile il solo conteggio «Scarti N», mantenendo posizione e destinazione delle animazioni. Aprire un dialogo aggiornato con carte dalla più recente, stato vuoto e ispezione della singola carta; chiusura con pulsante/Escape.
- [x] Verifiche effettive: build/typecheck superati; 2/2 prove browser a 1440 e 390 px per vuoto, conteggio dopo due scarti, ordine delle carte, zoom, chiusura e focus. Nessun overflow orizzontale; `git diff --check` senza errori (avviso CRLF/LF). Nessuna nuova esecuzione della suite motore o del simulatore per questa modifica UI.

## Reazioni e confronto nella barra — 30 novembre 2026

- [x] Inserire nella zona destra la domanda per Spostastelle/Magie, con scelta della reazione, passaggio diretto e timer esistente. Le opzioni complesse restano nel menu; preparazione, posta ed effetti indicano le scelte richieste. I comandi provengono solo dalle azioni legali del giocatore.
- [x] Mostrare sotto al messaggio il confronto `Magista N ⭐ VS Nome Boss M ⭐`, aggiornato per lato/rotazione e totali risolti. Usare solo valori pubblici, escludere impegni coperti e non rivelare nome/valori del Boss coperto. Estendere il riepilogo anche ai duelli.
- [x] Cambiare il conteggio degli avversari e le descrizioni delle pescate in «carte in mano»; conservare «scelte coperte» per le decisioni segrete della sfida.
- [x] Verifiche: build/typecheck, nuove prove unitarie su lati, risultati e privacy; suite Node completa e otto prove browser su risposta inline, sfida/duello con rotazione e tavolo a cinque posti. Schermate desktop/mobile ispezionate in `artifacts/usability/reaction-*.png`; ripetizione finale della risposta inline registrata nel changelog.

## Fruibilità del tavolo e barra dei comandi — 30 novembre 2026

- [x] Presentare l'evocazione con due messaggi: scelta del Demone, poi carte pagate e Slot mentre iniziano i movimenti. Eventi pubblici strutturati per il pagamento effettivo, senza mano residua o mazzi privati; quantità ripetute raggruppate. Altri messaggi diretti per pesca, Manufatti, effetti e fine turno.
- [x] Aumentare i tempi Normale/Guidato in base alla lunghezza del testo, conservare l'ultima mossa e indicare il turno corrente. Le quattro fasi tecniche e la conferma finale al server restano attive.
- [x] Rendere il tavolo leggibile fino a cinque Magisti: quattro avversari in fila, scorrimento laterale su telefono; Cerchia personale sopra e mano sotto, come richiesto dall'autore. Conservare posizione della pagina, della mano, degli avversari e dei menu durante i ridisegni.
- [x] Rimuovere dalla vista di partita logo/menu principale e avviso introduttivo. Ritmo a sinistra del turno; campo a tutta larghezza. Pannelli laterali convertiti in menu nella barra di navigazione, con una sola tendina aperta; scelte attive aperte automaticamente e contenuti limitati all'altezza dello schermo. Pulsante Boss compatto sotto la carta, al posto della nota tecnica; testo dell'abilità Boss conservato.
- [x] Spostare Pesca/Fine turno/azioni nella parte sinistra della barra flottante, compatti; su telefono comandi sopra al messaggio. Tastiera, Escape, stato disabilitato e focus conservati.
- [x] Primo ciclo: 301/301 test Node, 16/16 controlli mirati di messaggi/controller e dieci simulazioni (368 turni/sfide, 2.221 comandi, zero errori, dieci vittorie). Browser completo: 29/31; corretti riepilogo dei pagamenti ripetuti e attese dei test obsolete per i nuovi tempi. Attivazione ripetuta superata; multiplayer ripetuto superato in 53,4 s con attesa coerente con la lettura. Primo gruppo usabilità 10/10.
- [x] Controllo visivo e secondo ciclo: individuato e corretto il ritorno involontario dalla vista Limbo alla mano; aggiunta misura della posizione nel viewport. Dopo i menu, 16/16 browser mirati superati (sfide complete, toolbar, stabilità, movimento ridotto, usabilità); ordine Cerchia/mano verificato anche in una ripetizione 4/4. Le verifiche successive ai comandi flottanti sono registrate nel changelog.
- [x] Verifica conclusiva dei comandi flottanti: build/typecheck e otto casi browser desktop/mobile superati; menu, geometria Cerchia/mano, ingresso Manufatti, mosse bot e due messaggi sincronizzati. Schermate nel viewport ispezionate. Versione aggiornata in ascolto su 2592 (2567 già occupata), health `ok` e HTML 200. Nessun push o deploy Render eseguito.

## Stabilità del tavolo durante le mosse

- [x] Riservare lo spazio Manufatto di ogni avversario anche quando vuoto; faccia compatta ispezionabile, nome visibile e geometria identica dopo l'installazione.
- [x] Uniformare l'altezza delle Pile vuote/occupate e dello Slot Manufatto personale ai rispettivi breakpoint; mantenere i posti su più righe su telefono. Badge temporanei sovrapposti nello spazio della testata e area di narrazione delle mosse ad altezza stabile.
- [x] Verifiche effettive: build e typecheck superati. Prima selezione browser 11/11 (Ale_beta, Boss, menu/zoom, attivazioni, multiplayer, tavoli 2/4/5 posti e due prove bot); sulla build finale, quattro regressioni di stabilità 4/4 a 1440 e 390 px, exit 0. Misurati ingresso Manufatto/occupazione Pile dei bot e installazione del proprio Manufatto: scostamenti del Limbo, delle altezze dei posti e della posizione della mano entro 1 px; nessun overflow orizzontale. Screenshot desktop/mobile ispezionati in `artifacts/browser/stable-*.png`.
- [x] Revisione della gerarchia completata nel ciclo del 30 novembre sopra: comandi flottanti, avversari compatti e pannelli a tendina. Gli esiti del solo intervento iniziale restano storici; nessun push o deploy eseguito in questo ciclo.

## Interfaccia ispirata alle carte — 29 novembre 2026

- [x] Introdurre `src/client/card-theme.css`, caricato dopo gli stili esistenti: font locale Demonicute per i titoli dell'interfaccia, cornici doppie e angoli morbidi irregolari, fondi scuri viola/inchiostro, accenti salvia e oro. Applicare a home, moduli, lobby, cataloghi, tavolo, pannelli e dialoghi; preservare gli stati selezionati dei controlli e la presentazione originale delle carte.
- [x] Adattare titolo home, ventaglio decorativo e testata ai telefoni; controllo diretto home/modulo a 390 e 360 px senza overflow orizzontale, font caricato e nessun errore JavaScript.
- [x] Verifiche finali: `npm run build` (include typecheck) superato, tre regressioni browser mirate superate con exit 0 (menu/profilo/zoom, Ale_beta giocabile con pagamento desktop/mobile, catalogo Ale_beta). Ispezionate le immagini di home, modulo, tavolo e pagamento; anteprime in `artifacts/ui-theme/`, tavolo/pagamento in `artifacts/ale-beta/`. `git diff --check` senza errori, solo avviso CRLF/LF. Rimane l'avviso Vite sul bundle di circa 616 kB. Suite motore, simulatore e suite browser completa non rieseguiti per questo intervento grafico.
- [x] Eseguire le regressioni finali su server separato aggiornato: il primo tentativo sul server già aperto aveva rifiutato Ale_beta con «Mazzo non disponibile»; una seconda esecuzione con server gestito da Playwright aveva superato i tre casi ma non concluso la chiusura. Le verifiche finali sopra usano il server aggiornato separato e terminano regolarmente.

## Leggibilità delle mosse dei bot — 29 novembre 2026

Stato: primo incremento implementato e verificato; regia interna degli effetti complessi ancora aperta. Obiettivo: capire chi agisce, quali carte coinvolge, dove le sposta e quale risultato produce. Le fasi sono di presentazione e non cambiano regole o decisioni dei bot. Dettagli e limiti in `docs/BOT_PRESENTATION.md`.

- [x] **1. Dati della mossa.** Piano tipizzato locale ricavato esclusivamente dalle viste già filtrate del motore: attore, carte pubbliche, zone/Pile, conteggi e variazioni. Nessuna analisi del testo per ricostruire spostamenti, nessun nuovo dato privato in rete. Le origini non osservabili restano ignote e le acquisizioni in mano usano dorsi/conteggi.
- [x] **2. Sequenza e sincronizzazione.** Controller separato con tempo iniettato, coda per versione e quattro passaggi: attore → selezione → movimento → risultato. Il tavolo precedente resta visibile fino al risultato; pagamento ed evocazione appartengono allo stesso aggiornamento. Conferma `presented` soltanto dopo il risultato. Gestiti duplicati, messaggi della stessa versione, reset, uscita e rientro senza riprodurre tutta la cronologia. Server e timer di reazione conservano le garanzie esistenti.
- [x] **3. Evidenziazioni.** Posto dell'attore, carta pubblica, origine tratteggiata e destinazione continua, riepilogo testuale delle zone. Nel risultato sono indicati cambi di stelle, Gemme e carte in mano. Evidenziato anche chi deve rispondere a un effetto o alla finestra di reazione.
- [x] **4. Animazioni.** Livello grafico separato con massimo otto rappresentanti per batch; tutte le destinazioni restano evidenziate. Copie al tavolo nascoste durante il volo; carte acquisite in mano sempre coperte. Scorrimento e ridimensionamento cancellano i voli senza anticipare la conferma. Origini ignote o fuori schermo usano testo/contorni, senza auto-scroll.
- [ ] **5. Regia esatta di ogni effetto.** Già disponibili differenze osservate per spostamenti fra Pile, scarti, blocco/risveglio, Manufatti, Famigli, Gemme e Boss; gli eventi di Magie, reazioni e conseguenze restano nel racconto e nella cronologia. Resta aperta la ricostruzione separata e ordinata di tutti i passaggi intermedi dentro un singolo comando: richiede transizioni pubbliche filtrate prodotte dal motore. La versione corrente presenta origine osservata e risultato finale, senza inventare passaggi o intenzioni.
- [x] **6. Ritmo e accessibilità.** Rapido (800 ms), Normale (1.850 ms) e Guidato (3.000 ms), salvati localmente, subordinati all'attesa di tutti i client e al tempo minimo della stanza. Movimento ridotto con testi/contorni e ordine conservati; annuncio stabile del risultato per lettore di schermo, focus del ritmo e scorrimento conservati.
- [x] Correggere il codice invito cancellato da un refresh tardivo dell'elenco stanze, emerso nella regressione completa; mantenere valore/focus e aggiungere una prova browser dedicata. Aggiornare la prova Ale_beta per attendere i controlli effettivamente abilitati dopo la presentazione.
- [x] **7. Verifica finale e consegna.** Build/typecheck superati con `npm run build -- --configLoader runner`; suite Node finale **295/295**; suite browser finale **25/25**, exit 0 in 3,7 minuti sul server di test separato. Dieci simulazioni seed 42, 3 Magisti: 368 turni/sfide, 2.221 comandi, zero errori, dieci vittorie. Dieci test nuovi del piano/controller e quattro nuove prove browser, incluse osservazione a cinque bot, movimento ridotto e refresh tardivo del codice. Ispezionate le schermate in `artifacts/moves/`; preservate le regressioni su Ale_beta, tavolo manuale, sfide, privacy e rientro. `git diff --check` senza errori, solo avvisi CRLF/LF. Build con avviso bundle di circa 628 kB. Un tentativo standard di build ha incontrato un errore di accesso di esbuild durante il caricamento della configurazione; il loader runner ha concluso regolarmente. Prima suite browser: 22/24, poi corrette la vecchia attesa Ale_beta e la perdita del codice invito; ripetizione completa finale 25/25.

## Ale_beta — 29 novembre 2026

- [x] Importare il PDF del 15 novembre con provenienza e immagini verificabili: 55 Demoni, 5 Famigli e 10 Boss; per i 5 folletti prevale l'immagine allegata del 29 novembre. Totale 75 carte illustrate in una modalità separata, senza sovrascrivere Tom Beta.
- [x] Collegare `ale-beta` al menu, al server, ai bot e al motore puro: costi e testi nuovi, scelte private riprendibili, entrate forzate, pagamento con Famiglio, abilità dei Boss conquistati, blocco e Dullahan secondo le conferme dell'autore. Dettagli e convenzioni in `docs/ALE_BETA.md`.
- [x] Verifiche eseguite: `npm run typecheck` e `npm run build`; suite completa `npm test` **285/285**; controllo finale Ale_beta/sfide/presentazione **48/48** dopo gli ultimi rifinimenti. Le 18 prove Ale_beta includono 10 partite con bot e conservazione a ogni mossa delle 1.035 carte dei mazzi e dei 10 Boss.
- [x] Browser: **3/3 prove finali mirate** (Ale_beta, catalogo e galleria storica), compresa evocazione mobile con Famiglio; gli altri **18 percorsi browser di regressione** sono passati nella suite generale. Immagini in `artifacts/ale-beta/`.
- [x] Simulatore preesistente: `npm run simulate -- --sessions 10 --players 3 --seed 42 --out output/ale-beta-default-regression` — **0 errori, 10 vittorie a 5 Gemme**. Il CLI conserva i suoi preset precedenti; Ale_beta è verificata direttamente sul motore condiviso.
- [x] `git diff --check` sui file interessati: nessun errore di spaziatura, soli avvisi LF/CRLF. Build con avviso Vite per bundle di circa 616 kB. Nessuna attestazione di bilanciamento o alpha ufficiale completa; bozze senza carte complete restano nelle fonti.

## Preparazione push GitHub — 29 novembre 2026

- [x] Preparare codice, documentazione, fonti e asset locali per `origin/main`; risolti i marcatori di conflitto rimasti in README e `.gitignore`, conservando entrambe le sezioni utili. Output generati e temporanei restano locali.
- [x] Verifiche finali eseguite: build con typecheck superata; `npm test` 285/285; due controlli Python dei bot eseguiti direttamente (pytest non installato); simulatore richiesto, 10 sessioni, 414 sfide, zero errori e 10 vittorie.
- [x] Browser: prima esecuzione 19 casi superati e due aspettative obsolete; corretti il selettore dell'archivio originale e il nome Tom Beta, poi entrambi i casi superati (2/2). La prima esecuzione in sandbox non ha completato la chiusura dei processi; ripetizione mirata fuori sandbox conclusa con exit 0. Non attestata una nuova suite completa in una sola esecuzione.

## tom- no manufatti

- [x] Aggiungere una modalità pubblica con le regole di Tom Beta, 55 identità Demone e 61 Tributi. Escludere i cinque Demoni a Entrata forzata e i 12 Manufatti.
- [x] Verificare build, 79 test mirati del motore e creazione della partita nel browser con mazzo filtrato e sfida al Boss disponibile.

## Menu Modalità in home — 29 novembre 2026

- [x] Aggiornare l’anteprima delle carte e le informazioni su mazzo e regole al cambio di modalità. Mostrare il contesto scelto anche in «Come si gioca». Build e prova browser superate.

- [x] Mostrare il preset `author-playtest` come «Tom Beta» nel menu Modalità. Build verificata.

- [x] Usare gli identificativi dei preset per le opzioni del menu e per la creazione delle stanze. Mostrare separatamente mazzo e regole. Build e prova browser del tavolo manuale superate.

- [x] Il menu Modalità in home collega la creazione ai preset Partita automatica e Tavolo manuale. La descrizione aggiornata al cambio espone copie del mazzo Evocazioni, partecipanti e comandi manuali. Verificati typecheck e build con `npm run build -- --configLoader runner`, più i due percorsi browser di partita automatica e tavolo manuale solitario.

## EL COCO — effetto aggiornato — 10 ottobre 2026

- [x] A inizio turno, solo se EL COCO è attivo, chiedere al proprietario se tenerlo oppure rimandarlo nel Limbo.
- [x] Per tenerlo, richiedere la scelta privata di una sola carta dalla mano da scartare; senza carte in mano è disponibile soltanto il ritorno nel Limbo.
- [x] Rimuovere la precedente pescata, il secondo scarto e il rimescolamento nel mazzo Evocazioni.
- [x] Aggiornare testo carta, prompt e pulsanti espliciti dell'interfaccia.
- [x] Conservare la nuova conferma autore in `docs/sources/author-el-coco-confirmation-2026-10-10.json`.
- [x] Verifiche: typecheck, build, 266/266 test e 10 simulazioni con seed 42 senza errori.

## Ultimi cinque Manufatti - 2 ottobre 2026

- [x] Automatizzati Specchio nero, Abadir, Amuleto protettivo, L'unto e Succo di demone, conservando i testi del workbook corrente; tutti i 12 Manufatti hanno ora effetti eseguibili.
- [x] Registrata la conferma autore per Specchio: effetti di Demoni, Magie, Spostastelle e altri Manufatti, senza pagamenti o Fato. Reazioni private riprendibili, scarto di entrambe le carte, conservazione del costo azione, ripresa unica in caso di rinuncia, priorita circolare Spostastelle e annullamento del risveglio di Necronomicon.
- [x] Abadir gratuito prima delle azioni, con ispezione Boss privata e cambio facoltativo del Boss scoperto. Amuleto protegge da blocchi e liberazioni dei Demoni avversari, compreso Belfagor. L'unto filtra i Magisti senza Demoni addormentati; Succo rivela la pescata e offre un risveglio facoltativo solo per carte Elemento.
- [x] Verifiche eseguite: typecheck e build; suite completa 265/265; 21 test Manufatti inclusi, privacy, idempotenza, annullamento delle alternative di Jinn e rotazioni Demone; browser catalogo Tributi 1/1; dieci simulazioni seed 42 / 3 Magisti, 332 sfide, 2002 comandi, zero errori, dieci vittorie a cinque Gemme. Log in `output/artifacts-*`. Suite browser completa non rieseguita.
- [ ] Restano aperti Pranayama sulle pescate da effetti e i dati Boss non consegnati; non attestata un'alpha completa.

## Karma istantaneo e giro di Venerare altri - 2 ottobre 2026

- [x] Nuovo testo autore di Karma: "Quando un Magista prova ad attivare l’effetto di un suo demone, annulla l'attivazione dell'effetto e blocca quel demone." Fonte in `docs/sources/author-magic-reactions-confirmations-2026-10-02.json`.
- [x] Annullare la singola attivazione e applicare il blocco ordinario della Pila, con stelle a zero, effetti disabilitati e risveglio generale a fine turno. Rimuovere il precedente legame della soppressione con la permanenza nella Cerchia, anche nei salvataggi con marker storico. Testo, prompt e evento aggiornati.
- [x] Venerare altri disponibile nel giro di reazioni della sfida Boss, rispettando la priorita circolare che riparte dopo una carta. Risolve subito rimescolamento/copertura e conclusione senza vincitori, senza trasferire Gemme. Non e piu giocabile nelle fasi successive al giro.
- [x] Le facce correnti di Karma e Venerare mostrano i testi confermati con il renderer Tributo; i PNG storici con testo superato restano conservati.
- [x] Verifiche: typecheck, build, 254/254 test completi, browser catalogo Tributi 1/1, dieci simulazioni (323 sfide, zero errori, dieci vittorie). Nuove regressioni sulla durata ordinaria di Karma e sulla priorita/fine giro di Venerare.
- [ ] Pranayama: conferma registrata come sostituzione della pescata o dell'intero effetto di pescata. Il motore intercetta ancora soltanto il comando normale di pesca: estensione ai batch e alle pescate da effetti ancora da implementare, non attestata dai test correnti.

## Slot predefinito per Entrata forzata - 2 ottobre 2026

- [x] Usare la stessa preferenza delle evocazioni: primo Slot vuoto come destinazione predefinita; se tutti occupati, primo Slot.
- [x] Mostrare selettore Slot e conferma per le Entrate forzate; conservare la scelta esplicita finche resta aperta quella carta. Tutti gli Slot restano selezionabili anche con Pile piene.
- [x] Verifiche: build (include typecheck) e 13/13 test di rendering/scelta Slot. Nuova regressione: preferenza Slot vuoto, scelta esplicita Pila piena, ripiego con tutte le Pile piene, privacy. Browser e suite completa non rieseguiti per questo aggiornamento UI.

## Entrate forzate in qualunque Slot - 2 ottobre 2026

- [x] Conferma autore in `docs/sources/author-forced-entry-slots-confirmation-2026-10-02.json`: Vodnik, Mazmurello, Leprechaun, Lenghelo e Imp rivelati fanno scegliere qualunque Slot, anche occupato o con Pila al limite.
- [x] Entrata in cima senza sostituzioni o scarti; il limite tecnico di tre carte non blocca questa Entrata. Identica scelta dopo un rifiuto di Ora.
- [x] Aggiornare opzioni private, testo UI e policy pubblica. Nessuna modifica al limite per evocazioni e altri spostamenti.
- [x] Verifiche eseguite: compilazione, build (include typecheck), 63/63 test mirati, dieci simulazioni seed 42 / 3 Magisti (323 sfide, zero errori, 10 vittorie). Nuova regressione per tutti e cinque i Demoni con quattro Pile piene, conservazione delle carte, privacy e retry idempotenti. Suite completa e browser non rieseguiti in questo ciclo.

## Chiusura riserve Demoni e scarti obbligatori - 2 ottobre 2026

- [x] Conservare le conferme in `docs/sources/author-final-effect-confirmations-2026-10-02.json`; le fonti workbook storiche restano intatte.
- [x] Il bonus di Amy dura finche resta scoperta nella Cerchia: copertura o uscita eliminano soltanto il bonus ricevuto da Amy, conservando altri bonus. DEUS e Boss; confermati Bafometto e Kukegen.
- [x] Ora propone ogni rabbocco nel proprio turno finche non viene accettata una sostituzione; il rifiuto conserva l'opzione. Al massimo una sostituzione accettata per turno.
- [x] Correggere il nome pubblico in BELETH; ID storico `author-demon-belleth` conservato per compatibilita dei salvataggi.
- [x] Nue pesca/ruba anche oltre sei carte; Ziz ruba fino a due e risolve la pescata compensativa prima degli scarti. Ogni acquisizione oltre il limite apre una scelta privata degli scarti dopo la sequenza dell'effetto e prima di altre azioni. Le pescate facoltative che dicono esplicitamente fino al limite mantengono quel vincolo. I preset fixture mantengono le loro policy tecniche.
- [x] Verificare Vodnik: rivelazione nel rabbocco, scelta dello Slot disponibile, Entrata automatica, recupero/attivazione del Manufatto e nuovo rabbocco. Resta il limite tecnico generale di tre carte per Pila: senza Slot disponibile il percorso forzato non sposta la carta dal Limbo.
- [x] Audit Demoni: 60 effetti implementati, zero riserve e zero bloccati; non equivale al completamento dell'alpha o di tutti i sottosistemi.
- [x] Verifiche: `npm run typecheck`, `npm run build`, `npm test` (250/250), 10 simulazioni seed 42 / 3 Magisti (323 sfide, zero errori, 10 vittorie). Browser catalogo e partita autore 2/2; tavolo manuale inizialmente fallito per selettore obsoleto che cercava effetti neutrali, poi corretto per un Demone non Entrata e ripetuto 1/1. Suite browser completa non rieseguita.
- [x] Audit iniziale delle dieci Magie del mazzo corrente: `docs/MAGIC_EFFECT_AUDIT_2026-10-02.md`; nessuna nuova regola Magia scelta d'ufficio.

## Conferme Pila e pescate - 2 ottobre 2026

- [x] Conservare le conferme autore in `docs/sources/author-pile-draw-confirmations-2026-10-02.json`, senza modificare il workbook storico.
- [x] Escludere il Demone stesso dalle condizioni della propria Pila: Kraken e Leviatano richiedono un altro Acqua, Lilith un altro Aria, Orias un altro LV1 stampato. Catalogo aggiornato con ALTRO DEMONE.
- [x] Kraken propone una sola pescata per effetto che recupera almeno una carta dagli scarti; le ricerche senza recupero non lo attivano.
- [x] Sibilla intercetta anche pescate da effetti durante i turni altrui; una sostituzione accettata per turno, scelte private e proposte successive annullate. Medusa accoda il blocco senza sovrascrivere Sibilla; proposte su carte non piu in mano decadono.
- [x] Nekomata rimescola soltanto se stessa e pesca fino a quattro, interrompendo al limite mano o a mazzo esaurito, anche con zero pescate. Verificati conservazione carte e retry idempotenti.
- [x] Confermare i flussi privati di Orias e Basan nel mazzo corrente; audit: 51 effetti senza riserva, 9 con riserva, zero bloccati su 60.
- [x] Verifiche eseguite: `npm run typecheck`, `npm run build`, `npm test` (244/244), `npm run test:browser -- tests/author-demons-browser.spec.ts` (1/1), `npm run simulate -- --sessions 10 --players 3 --seed 42` (323 sfide, zero errori, 10 vittorie). La suite browser completa non e stata rieseguita.

## Necronomicon — 28 settembre 2026

- [x] Collegare Necronomicon come settimo Manufatto automatizzato.
- [x] Risvegliare tutti i Demoni bloccati delle Pile del proprietario quando la sfida supera le reazioni ed entra in preparazione.
- [x] Conservare gratuite le sostituzioni dei propri Demoni durante la preparazione, come già stabilito dalla regola generale dell'Addendum.
- [x] Aggiornare conteggi pubblici e verificare il flusso con test mirato, typecheck, build e simulazioni.

## Indicatore visivo del blocco — 28 settembre 2026

- [x] Sovrapporre una X rossa allo sprite delle carte bloccate sul tavolo.
- [x] Mostrare lo stesso indicatore nelle Pile avversarie e nelle finestre di ispezione.
- [x] Conservare l'indicatore testuale BLOCCATO e rendere la X non interattiva.
- [x] Verificare renderer, typecheck e build di produzione.

## Gestione completa del blocco — 28 settembre 2026

- [x] Trattare «blocca un Demone» e «blocca una Pila» come la stessa operazione sulla Pila che contiene il Demone scelto.
- [x] MEDUSA blocca tutti i Demoni della Pila scelta; BAKU sblocca tutta la Pila e guadagna il livello stampato del Demone attivo.
- [x] BADALISCHIO, Karma, SAMAEL e BELFAGOR bloccano tutte le carte delle Pile coinvolte mediante la stessa regola condivisa.
- [x] LEVIATANO propone una pescata per ogni Demone appena bloccato, anche quando il blocco proviene da una Pila o da Karma.
- [x] Stelle ed effetti restano disattivati durante il blocco; lo sblocco automatico globale avviene a fine turno senza azioni.
- [x] Verificare con typecheck, build, 237 test e 10 simulazioni deterministiche senza errori.

## Limite mano ? 28 settembre 2026

- [x] Impostare il limite massimo della mano a 6 carte nel motore condiviso.
- [x] Applicarlo a pesca, furti, recuperi, trasferimenti, reazioni e ricompense delle sfide.
- [x] Aggiornare messaggi, preset e test del confine 5?6.
- [x] Verificare con typecheck, build, 93 test mirati e 10 simulazioni deterministiche senza errori.

## Chiarimento ?puro elemento? ? 28 settembre 2026

- [x] Interpretare ?puro elemento? come qualunque carta Tributo di tipo Elemento.
- [x] Escludere Magie, Spostastelle e Manufatti dalla condizione di Glasyabo.
- [x] Rimuovere la riserva di Glasyabo dall?audit: 46 effetti diretti, 14 con riserva, 0 bloccati.

## Chiarimenti finali Demoni ? 28 settembre 2026

- [x] Akerbeltz: scelta del proprietario fra 0, 1 o 2 rotazioni, in senso orario o antiorario.
- [x] Behemoth: rotazione facoltativa di una posizione, con verso scelto dal proprietario.
- [x] Belfagor: unica copia, reazione facoltativa in priorit? circolare anche sui propri Demoni; una reazione accettata chiude l?evento per eventuali altre copie.
- [x] Confermare Bunjip e Samael; attivare l?Entrata del sostituto di Euridice e mostrarlo nel testo.
- [x] Conservare la copia di Leprechaun finch? lascia la Cerchia.
- [x] Applicare a Lucifero i riferimenti nominali alla carta originale e quelli generici a Lucifero/Pila/Cerchia.
- [x] Krampus: uno o due LV1 nella stessa Pila, arresto dopo uno e pari numero di rivelazioni fino al limite di cinque carte scoperte.
- [x] Verificare con typecheck, build, 44 test mirati e 10 simulazioni deterministiche senza errori.

## Completamento effetti Demone ? 28 settembre 2026

- [x] Automatizzare KRAMPUS, LEPRECHAUN, BUNJIP, EL COCO, SAMAEL, LUCIFERO, JINN, AKERBELTZ, EURIDICE, BEHEMOTH e BELFAGOR.
- [x] Applicare la nuova scelta di EL COCO a inizio turno: pescare e scartare due carte oppure rimescolare EL COCO nel mazzo Evocazioni.
- [x] Portare l?audit a 60 effetti Demone automatizzati e zero effetti neutrali.
- [x] Verificare typecheck, build, 44 test mirati e 10 simulazioni deterministiche.

## Aggiornamento blocco Demoni ? 28 settembre 2026

- [x] Applicare la regola autore: un Demone bloccato vale zero stelle, non pu? usare effetti e si sblocca automaticamente a fine turno senza azioni.
- [x] Collegare MEDUSA, BAKU, LEVIATANO e BADALISCHIO alle finestre private di scelta del Demone.
- [x] Applicare lo sblocco generale di fine turno anche ai Demoni bloccati da Karma.
- [x] Aggiornare audit a 49 effetti automatizzati e 11 neutrali.
- [x] Verificare con typecheck, build, 2 test mirati e 10 simulazioni deterministiche senza errori.

# Piano persistente

## WINDIGO, KAPPA e ZIN — 27 settembre 2026

- [x] WINDIGO libera un Demone sotto di sé e conserva un aumento pari al suo livello stampato.
- [x] KAPPA pesca e rivela un Tributo; con Acqua fa scegliere un Demone attivo LV1 da liberare.
- [x] ZIN entra nel Limbo invece di restare nella Pila e recupera privatamente una carta Elemento dagli scarti.
- [x] Audit aggiornato a 45 effetti automatizzati e 15 neutrali.
- [x] Verifiche: build/typecheck; 1/1 test mirato; 10 simulazioni, 338 sfide, zero errori e 10 vittorie.

## RAKTABIJA — 27 settembre 2026

- [x] Prima di liberare Raktabija, il proprietario riceve una scelta privata sì/no.
- [x] Accettando sceglie una carta della propria mano da scartare e Raktabija resta nella posizione corrente; rifiutando procede la liberazione originale.
- [x] Collegati liberazioni da effetti, costi di Tifone/Belzebù e perdite nelle sfide.
- [x] Audit aggiornato a 42 effetti automatizzati e 18 neutrali.
- [x] Verifiche: build/typecheck; 1/1 regressione mirata; 10 simulazioni, 338 sfide, zero errori e 10 vittorie.

## Passivi globali di pesca — 27 settembre 2026

- [x] MAMMON propone una pescata facoltativa dopo ogni Magia usata da qualunque Magista.
- [x] KRAKEN propone una sola pescata facoltativa quando un Magista recupera una o più carte dagli scarti.
- [x] BANSHEE propone una sola pescata facoltativa quando vengono rubate una o più carte dalla mano di un Magista.
- [x] Finestre private sì/no, priorità circolare, limite mano e mazzo Tributi esaurito condivisi; Raktabija resta separato perché richiede ritorno nella Cerchia.
- [x] Audit aggiornato a 41 effetti automatizzati e 19 neutrali.
- [x] Verifiche: build/typecheck; 3/3 test mirati; 10 simulazioni, 338 sfide, zero errori e 10 vittorie.

## ARPIA, BELZEBU e LILITH — 27 settembre 2026

- [x] Confermato che tutti i Manufatti appartengono al mazzo Tributi; il mazzo corrente conserva le 12 righe Manufatto fra le 73 righe autorizzate.
- [x] ARPIA sceglie un Demone LV1 dal Limbo e lo mette sotto di sé; se la scelta parte con almeno 5 carte nel Limbo non rivela altre Evocazioni.
- [x] BELZEBU libera un Demone sotto di sé, sceglie un avversario, mostra la sua mano soltanto al proprietario dell’effetto e ruba la carta scelta.
- [x] LILITH scarta una sola carta Tributo Aria come costo completo, poi sceglie avversario, Demone nella sua Cerchia e proprio Slot di destinazione.
- [x] Introdotto il percorso riutilizzabile Magista → Demone → Slot; audit aggiornato a 38 effetti automatizzati e 22 neutrali.
- [x] Verifiche: typecheck e build; 5/5 test mirati; 10 simulazioni, 338 sfide, zero errori e 10 vittorie.

## Effetto di ECHIDNA — 26 settembre 2026

- [x] Flusso privato in due passaggi: prima scelta della Cerchia/Pila ammissibile, poi scelta del Demone LV1 non attivo al suo interno.
- [x] Dopo la prima scelta è possibile terminare oppure scegliere un secondo LV1 da una Pila diversa; massimo due Pile.
- [x] Ogni Demone portato in cima attiva il proprio effetto Entrata e conserva la reazione a Karma istantaneo.
- [x] Audit aggiornato a 35 effetti automatizzati e 25 neutrali.
- [x] Verifiche: build/typecheck; suite completa 226/226 prima della regressione UI aggiuntiva; 2/2 test Echidna mirati; 10 simulazioni, 342 sfide, zero errori e 10 vittorie.

## Terminologia Magie — 26 settembre 2026

- [x] Confermato che Pergamena, Pergamagia e Magia sono la stessa categoria.
- [x] GUAEKO rivela tre carte Tributo, conserva soltanto le Magie e scarta le altre.
- [x] MAMMON usa la finestra facoltativa globale dal 27 settembre; AKERBELTZ attende soltanto la direzione della rotazione.
- [x] Audit aggiornato a 34 effetti automatizzati e 26 neutrali.
- [x] Verifiche: build/typecheck; 225/225 test; 10 simulazioni, 342 sfide, zero errori e 10 vittorie.

## 26 settembre 2026 — Pazuzu: furto casuale e restituzione privata

La [conferma autore](docs/sources/author-pazuzu-confirmation-2026-09-26.json) abilita Pazuzu: conta i Demoni Aria della propria Pila incluso sé stesso, fa scegliere il Magista bersaglio, ruba X carte casuali e mostra tutta la mano aggiornata per scegliere quale carta restituire allo stesso Magista. Scelte private e riprendibili, RNG condiviso riproducibile, nessuna azione aggiuntiva. Le carte già possedute sono restituibili; con meno di X carte nel bersaglio si trasferiscono quelle disponibili, senza bersagli l'effetto termina. Il furto non viene ridotto dal limite tecnico di pesca.

Verifiche eseguite: `npm run typecheck`, `npm run build`, `npm test` (**224/224**), test browser del catalogo `npm run test:browser -- tests/author-demons-browser.spec.ts` (**1/1**), simulatore `--sessions 10 --players 3 --seed 42` (**10 sessioni, 351 sfide, 0 errori**). Le regressioni Pazuzu coprono conteggio, esclusione delle altre pile, furto riproducibile, restituzione di carte vecchie o rubate, privacy, rendering dei comandi, ripresa dello stato e rifiuto di carte non possedute. La suite browser completa non è stata rieseguita.


## Entrata forzata nella Cerchia — 25 settembre 2026

- [x] Collegate le condizioni del workbook per VODNIK, MAZMURELLO, LEPRECHAUN, IMP e LENGHELO.
- [x] Alla rivelazione si apre la scelta privata dello Slot, si applica l’effetto Entrata e si continua il rabbocco del Limbo.
- [x] Se nessuna Pila ha spazio, la carta resta nel Limbo secondo il limite tecnico corrente.
- [x] Verifiche: build/typecheck; 221/221 test; 10 simulazioni, 351 sfide, zero errori e 10 vittorie a cinque Gemme.

## Sostituzione Demoni filtrata — 25 settembre 2026

- [x] BOTO COR DE ROSA e BABI aprono una finestra privata con i soli Demoni del mazzo Evocazioni che corrispondono all’elemento richiesto.
- [x] Il Demone scelto sostituisce la carta attiva nella stessa Pila; la carta uscente occupa il suo posto nel mazzo e non vengono attivati effetti Entrata.
- [x] Audit aggiornato a 29 effetti automatizzati e 31 neutrali; conferma conservata in `docs/sources/author-demon-swap-confirmation-2026-09-25.json`.

## Scelta filtrata dagli scarti — 25 settembre 2026

- [x] Aggiunta una finestra privata e riprendibile che mostra soltanto le carte negli scarti compatibili con l’effetto.
- [x] VODNIK filtra i Manufatti e gioca direttamente quello scelto; GLASYABO filtra le Magie e prende in mano quella scelta.
- [x] Confermata la sostituzione: il Manufatto giocato da VODNIK diventa attivo e quello precedentemente attivo va negli scarti.
- [x] Decisione autore conservata in `docs/sources/author-discard-choice-confirmation-2026-09-25.json`; audit aggiornato a 27 effetti automatizzati e 33 neutrali.
- [x] Verifiche: build/typecheck; 219/219 test; 10 simulazioni, 336 sfide, zero errori e 10 vittorie a cinque Gemme.

## Altri effetti Demone implementabili — 25 settembre 2026

- [x] Automatizzati NUE, ZIZ, AMMIT e TIFONE con bersagli privati e riprendibili, RNG del motore e liberazione condivisa.
- [x] Abilitato TENGU nel mazzo pubblico e completata la risoluzione della scelta Demone Aria/Slot, già coperta dalla UI.
- [x] Audit riallineato a 25 effetti automatizzati e 35 neutrali; NUE e ZIZ dichiarano i limiti tecnici di capienza/esaurimento.
- [ ] I restanti 35 effetti attendono regole o sistemi assenti; nessun testo incompleto è stato interpretato come effetto ufficiale.
- [x] Verifiche: build/typecheck; 217/217 test; 10 simulazioni, 330 sfide, zero errori e 10 vittorie a cinque Gemme.

## Demoni Terra — 25 settembre 2026

- [x] Verificati i 12 Demoni Terra e conservati i quattro effetti già attivi: Jakalope, Kukegen, Kotobuki e Belleth.
- [x] Implementato Yowie: le carte Tributo che includono Terra soddisfano qualunque requisito elementale fino a fine turno, senza cambiare valore; stato condiviso con client e bot e rimosso a fine turno.
- [ ] Euridice, Lenghelo, Akerbeltz, Badalischio, Behemoth e Belfagor attendono le decisioni puntuali elencate in `docs/AUTHOR_QUESTIONS.md`; Echidna è stata completata il 26 settembre.
- [x] Verifiche: build/typecheck; 217/217 test; test browser mirato 1/1; 10 simulazioni, 315 sfide, zero errori e 10 vittorie.

## Manufatti utilizzabili — 25 settembre 2026

- [x] Automatizzati Bacchetta magica, Sfera di cristallo, Kit Goetia del Magista e Distributore di caramelle, oltre a Grimorium Verum e Anello di salomone già attivi.
- [x] Sfera privata e gratuita prima delle azioni; Bacchetta applicata alle sole cime LV 1; Kit consumato soltanto quando ignora davvero il requisito elementale; Distributore riduce di uno costo totale e minimo elementale.
- [ ] Specchio nero, Necronomicon, Abadir, Amuleto protettivo, L’unto e Succo di demone restano neutrali: dipendono da finestre universali, sostituzione/accettazione, “prima delle azioni” sul Boss o regole di addormentamento, risveglio e liberazione non ancora definite.
- [x] Verifiche: build/typecheck; 215/215 test; 18/18 browser; 10 simulazioni, 321 sfide, zero errori e 10 vittorie a cinque Gemme.

## Giocabilità Magie — 24 settembre 2026

- [x] Confermata dall’autore la lista del 20 settembre come riferimento, senza nuovi testi.
- [x] Illuminazione limitata alle fonti con timing A o P; richieste con effetto Entrata respinte senza mutazioni.
- [x] Comandi Magia con Slot di destinazione e nomi delle carte scartate; istruzioni d’uso per ciascuna delle dieci Magie nella scheda.
- [x] Verifiche: build con typecheck, 208/208 test, 2/2 browser catalogo/tavolo manuale e successiva ripetizione catalogo 1/1 sulle indicazioni finali; 10 simulazioni, 344 sfide, zero errori e 10 vittorie.
- [x] Richiamo magico usa l’effetto provvisorio confermato il 24 settembre: scopre il Boss, lo ruota di una posizione e aggiunge 2 stelle al totale fino a fine turno. Restano le decisioni aperte già documentate per Etere/Bididi e Entrata/Psicacogia. Server di gioco preesistenti non riavviati.

## Leggibilità Boss e tempo Spostastelle — 24 settembre 2026

- [x] Numero centrale, freccia colorata e lato evidenziato riferiti al Magista di turno; durante una sfida Boss il riferimento resta lo sfidante anche nelle reazioni altrui.
- [x] Simboli elementali fissi, valori rotanti e riepilogo dei valori rivolti ai cinque Magisti; calcolo del lato condiviso fra motore e interfaccia.
- [x] Anteprima numerica prima dello Spostastelle, riepilogo dell'ultima rotazione e confronto delle stelle attuali, esplicitamente prima dei modificatori non ancora rivelati.
- [x] Finestra facoltativa Spostastelle portata a 10 secondi; test di scadenza e rete aggiornati.
- [x] Verifiche: typecheck e build; 207/207 test; 5/5 test browser mirati (sfida completa, layout 3–5 posti, desktop e mobile 390 px); 10 simulazioni, 344 sfide, zero errori. Screenshot desktop/mobile ispezionati. Suite browser completa e npm ci non rieseguiti.


## Effetto Azione di TENGU — 24 settembre 2026

- [x] Individuare la causa: testo A presente, effetto ancora neutrale nella mappa degli effetti eseguibili.
- [x] Conservare la conferma dell'autore: TENGU liberato va in fondo al mazzo Evocazioni, senza rimescolarlo.
- [x] Preparare scelta privata del Demone Aria e dello Slot, controlli di capienza e helper di liberazione condiviso con le perdite nelle sfide, preservando l'eccezione KUKEGEN.
- [x] Typecheck e compilazione superati; 39/39 test mirati su scelte, presentazione, liberazione ed effetti preesistenti.
- [ ] Ricevere la seconda risposta richiesta: il Demone aggiunto da TENGU attiva il proprio effetto Entrata?
- [ ] Completare la risoluzione, collegare TENGU al mazzo eseguibile, aggiornare audit/versioni e verificare attivazione completa, reazioni, ripetizioni e browser. Le componenti preparate non rendono ancora TENGU attivabile nel gioco.
- [ ] Applicare l'aggiornamento al server locale senza perdere inconsapevolmente la partita preesistente. Il processo precedente non è stato riavviato.

## Correzione simbolo Tributo e nuova Hocus Pocus — 23 settembre 2026

- [x] Conservare la Hocus Pocus sostituita direttamente dall'autore e copiarla senza modifiche; impedire che lo script la rigeneri dalla vecchia base.
- [x] Sostituire la scritta TRIBUTO sulle altre nove Magie con l'asset originale `ASSETS/SIMBOLO TRIBUTO.svg.svg`; verificare simbolo incorporato e illustrazioni invariate.
- [x] Aggiornare associazioni, hash e build; 29/29 test mirati e 1/1 browser superati. Fonte Hocus, PNG pubblico e build identici byte per byte.

## Immagini Magie con asset originali — 23 settembre 2026

- [x] Confrontare le nove immagini storiche presenti con le dieci Magie del workbook corrente; lasciare `1,2,3... Stella!` fuori dal mazzo.
- [x] Aggiornare Tributo, Sfida e timing A/P usando direttamente i simboli originali della cartella ASSETS; verificare che le nove illustrazioni rimangano identiche.
- [x] Preparare Hocus Pocus dopo l'autorizzazione esplicita, con immagine nello stile della serie e simboli originali.
- [x] Collegare i dieci PNG alla presentazione condivisa e conservare fonti, hash e script riproducibile in `docs/MAGIC_IMAGES_2026-09-23.md`.
- [x] Eseguire `npm test` (201/201) e `npm run build` con typecheck.
- [x] Verifica browser: 16/17 iniziali, poi 1/1 per il catalogo dopo aver aggiornato l'aspettativa dalla vecchia faccia testuale al PNG. Controllati caricamento delle dieci immagini e zoom desktop/mobile. Server aggiornato avviato su 2567 e Hocus Pocus lasciata visibile nell'app.

## Controllo completo della visibilità Tributo — 20 settembre 2026

- [x] Riprovare l'avvio dell'anteprima: nuovamente respinto dal controllo automatico, senza motivo specificato; nessun processo preesistente interrotto.
- [x] Verificare nel browser dell'app tutte le 59 schede correnti, corrispondenti a 73 copie: 59 aperture desktop e 59 mobile, 26 immagini caricate e 33 facce con testo, nessun overflow o asset mancante.
- [x] Aprire anche i 60 riferimenti dell'archivio: tutte le immagini principali caricate, nessun errore JavaScript. Lasciare visibile la pagina Carte Tributo.

## Aggiornamento Tributo da workbook — 20 settembre 2026

- [x] Conservare il foglio rifornimenti e le conferme su Stoppastella, Gemme e Hocus Pocus.
- [x] Collegare le 73 righe ai due mazzi pubblici, preservando quantità e immagini Elemento.
- [x] Aggiornare pagamenti Mix, Magie/Manufatti, Gemme globali, Spostastelle, Stoppastella, Hocus Pocus, Psicacogia e durata di Karma.
- [x] Mostrare dati correnti, quantità e limiti di automazione nel catalogo e nelle schede.
- [x] Concludere controlli automatici, simulazione e verifica visiva desktop/mobile: 201/201 test, 17/17 browser, build e dieci partite senza errori. Esiti e nota sul server locale preesistente in `docs/TRIBUTE_UPDATE_2026-09-20.md`.

## Nuove immagini Elemento — 20 settembre 2026

- [x] Inventariare la lista di 36 righe, le fonti grafiche e la destinazione esistente; verificare visivamente le cinque immagini già disponibili.
- [x] Ricevere conferma del percorso letterale `demo/_due/materiale/nuovi elementi` e delle mix come 3 Tributi di un solo elemento a scelta; accorpare le quattro coppie equivalenti.
- [x] Creare e verificare una per una le 21 immagini mancanti (7 singoli elementi, 8 mix, 6 Jolly), con Sfida nel piccolo pentagono, salvando nella destinazione confermata; dettagli in `docs/NEW_ELEMENT_IMAGES_2026-09-20.md`.
- [x] Verificare lettura dei 21 PNG, campioni di sfondo bianco opaco, copie byte-identiche e copertura delle 36 righe tramite 26 immagini uniche; consegnare elenco, manifest e prompt senza modificare il gioco.

## Spostastelle gratuiti nelle sfide — 20 settembre 2026

- [x] Registrare la conferma che gli Spostastelle si usano nelle sfide Boss e tra Magisti senza consumare azioni.
- [x] Applicare la conferma esplicita che dichiarare una sfida a un Magista costa 1 azione; mostrare `1 azione` sul duello e `0 azioni` sui comandi Spostastelle.
- [x] Riconfermare typecheck, 65/65 test mirati delle sfide, suite completa 191/191 e build.

## Inventario dei piccoli pentagoni — 20 settembre 2026

- [x] Verificare i simboli superiori di Manufatti, Magie, Spostastelle ed Elementi, includendo i due nuovi Manufatti.
- [x] Creare un elenco carta per carta, distinguendo modificatore superiore, Tributo inferiore, alternative, X, protezioni e formule Gemma ancora aperte.
- [x] Confermare dalle immagini che gli Spostastelle 21–35 non possiedono il piccolo pentagono superiore.

## Permanenza e sostituzione dei Manufatti — 20 settembre 2026

- [x] Rendere giocabile dalla mano un Manufatto anche quando lo Slot contiene già un Manufatto attivo.
- [x] Mantenere il Manufatto nello Slot senza scadenza di turno; quando se ne gioca un altro, scartare quello sostituito.
- [x] Riconfermare typecheck, 5/5 test Manufatti, suite completa 191/191 e build dopo la nuova regola.

## Magie originali — 19 settembre 2026

- [x] Inserire nel mazzo Tributi tutte le 10 Magie con PNG e testo originali; applicare la conferma `Abracadabra = A` e `Psicacogia = A` senza alterare l’icona conservata nella fonte.
- [x] Automatizzare Bididi Bodidi Bu!, Abracadabra e Psicacogia come Magie A da 1 azione, con scarto della Magia e scelte private/autoritativamente validate; Psicacogia non richiede lo scarto di Tributi.
- [x] Automatizzare Geomanzia e Venerare altri nelle sfide Boss, mantenendo la priorità circolare, lo scarto e l’interruzione/rotazione riproducibili.
- [x] Integrare Pranayama come reazione privata sì/no alla scelta Pesca: accettando mostra le prime due carte al possessore, che ne tiene una e assegna l’altra al pescatore al posto della pescata normale.
- [x] Integrare il nuovo testo di Karma istantaneo su effetti E, A e P innescati: domanda privata, prevenzione dell’effetto e stato bloccato del Demone.
- [x] Integrare Illuminazione: un proprio Demone aggiunge fino a fine turno l’effetto di un altro Demone attivo; un effetto A copiato si attiva immediatamente senza una seconda azione.
- [x] Integrare 1,2,3... Stella! con finestra annidata sull’attivazione di Spostastelle, scarto immediato dello Spostastelle e ripartenza della priorità dopo l’annullamento.
- [ ] Integrare Richiamo magico dopo la definizione del Famiglio.
- [ ] Riconfermare con l’autore se Etere copre il requisito Aria di Bididi e se Psicacogia attiva un eventuale effetto E del Demone spostato; la build corrente usa Etere come jolly coerentemente col pagamento confermato e non attiva E per uno “spostamento”.
- [x] Riconfermare typecheck, test mirati finali 38/38, suite completa 186/186 e build dopo 1,2,3... Stella! e la correzione di ANEMOS.

## Conferma ANEMOS — 19 settembre 2026

- [x] Conservare la nuova conferma testuale `Un magista a tua scelta scarta una carta.` separata dalla fonte workbook precedente.
- [x] Automatizzare ANEMOS come effetto E in due scelte private: il proprietario sceglie un Magista con carte in mano, poi il bersaglio sceglie una propria carta da scartare.
- [x] Riconfermare typecheck, test mirati finali 38/38, suite completa 186/186 e build; aggiornare i conteggi verificati.

## Attivazione dei Demoni Azione dalla Cerchia — 19 settembre 2026

- [x] Rendere cliccabile la cima di una propria Pila quando il motore espone l’azione `activate` per quel Demone.
- [x] Mostrare chiaramente costo di 1 azione e stato già usato; conservare il limite di una attivazione per singola copia e per turno.
- [x] Verificare typecheck, 53/53 test mirati di motore, 7/7 scenari browser comprendenti attivazione diretta e tavolo manuale, e build.

## Bot senza sfide ai Magisti — 19 settembre 2026

- [x] Portare a zero la probabilità che un bot dichiari una sfida contro un altro Magista, per tutte le difficoltà.
- [x] Conservare le sfide Boss e la capacità del bot di difendersi e completare un duello dichiarato da un umano.
- [x] Verificare typecheck, 18/18 test bot mirati, suite completa 168/168, build e 10 simulazioni con 249 sfide Boss e zero duelli dichiarati dai bot.

## Aggiornamento simbolo Etere — 19 settembre 2026

- [x] Collegare il nuovo `materiale/55 X ELEMENTI/ASSETS/ETERE.png` alla presentazione delle carte senza modificare regole o testi.
- [x] Pubblicare una copia byte-identica con URL versionato, aggiornando manifest, audit e test di presentazione.
- [x] Verificare copia Etere byte-identica, typecheck, 5/5 test mirati di presentazione e build; registrare separatamente il verificatore documentale non concluso per la fonte GDD esterna già assente.

## Inventario carte Tributo — 19 settembre 2026

- [x] Creare un elenco unico delle 90 carte Tributo, ordinato per numero sorgente e separato in 10 Manufatti, 10 Magie, 15 Spostastelle e 55 Elementi.
- [x] Conservare testi, Tributi, modificatori e stati di collegamento già trascritti, senza abilitare effetti incompleti né accorpare varianti graficamente simili.
- [x] Verificare copertura univoca dei numeri 1–90 e totali per categoria contro il manifest pubblico.

## Lista Demoni 17 settembre ed effetti — 0.3.9, 19 settembre 2026

- [x] Aggiornare le cinque immagini Demone sostituite in `materiale/img` e cambiare gli URL pubblici per invalidare la cache del browser; verificati hash, typecheck, test immagini 3/3 e build.
- [x] Compattare la carta Demone: nome in alto con elemento a sinistra, effetto più leggibile e artwork provvisorio alla sua proporzione quadrata reale, senza fascia nera prodotta dal rapporto verticale forzato.
- [x] Presentare stelle e costo in due riquadri affiancati e più leggibili; usare `materiale/ASSETS/1_star.svg.svg` e rendere i costi come quantità elementale, simbolo, più eventuale quantità generica (`3 [Aria] + 2`).
- [x] Aumentare ulteriormente la leggibilità dell'effetto sulle carte compatte: testo da 8 a 10 px, simbolo da 15 a 17 px e testo nell'ispezione da 11 a 13 px.
- [x] Sostituire l'icona stelle con la nuova `src/client/public/cards/components/star.png`, servita con nome versionato per invalidare la cache.
- [x] Rendere nei testi degli effetti le emoji 🍃, 🪨, 🔥, 💧 e 🔮 con i simboli grafici ufficiali di Aria, Terra, Fuoco, Acqua ed Etere, preservando immutate le fonti dell'autore.
- [x] Preselezionare all'apertura dell'evocazione il primo Slot vuoto legalmente disponibile; conservare una scelta manuale valida e usare il primo Slot legale solo quando tutti quelli disponibili sono occupati.
- [x] Richiedere lo schermo intero con il clic su `Avvia partita` e aggiungere il comando compatto Entra/Esci accanto al controllo di interruzione nella barra inferiore; un rifiuto del browser non blocca la partita.
- [x] Allargare la zona della mano da 570 a 900 px per mostrare più carte contemporaneamente a destra e a sinistra, senza modificare la dimensione delle carte.
- [x] Rifinire le Pile avversarie: Slot più alto, nome della cima su una riga con ellissi, stelle, elemento e tipo E/A/P sotto il nome, quantità della Pila fuori dal riquadro.
- [x] Rendere le cime della propria Cerchia carte compatte da 130 px, simili alle carte del Limbo e complete di nome, illustrazione, stelle, costo ed effetto.
- [x] Stringere gli Slot della Cerchia personale a 138 px e centrare la griglia, facendo combaciare il riquadro con la carta da 130 px senza spazio laterale eccessivo.
- [x] Ridimensionare la Cerchia personale con un alloggiamento Manufatto separato a sinistra e i quattro Slot Demone allineati a destra; mantenerlo grafico e neutro finché le regole Manufatto non sono definite.
- [x] Applicare la conferma successiva: ogni effetto A è utilizzabile al massimo una volta per turno, per singola copia, anche in presenza di azioni extra; riabilitarlo al turno seguente.
- [x] Sostituire il catalogo corrente con le 60 righe di `materiale/lista_carte_2020260917.xlsx`, inclusi nomi, elementi, costi, stelle, tipo, condizione ed effetto; TIFONE usa `A`, PAZUZU usa `E` e la colonna `____` è ignorata.
- [x] Rendere tutte le 60 identità estraibili dal Limbo nel preset automatico e nel tavolo manuale; gli effetti non automatizzati restano neutrali.
- [x] Mostrare costo compatto ed espanso, simbolo E/A/P prima dell'effetto e immagine provvisoria per elemento da `materiale/img`.
- [x] Collegare alle nuove cartelle tutte le 90 carte Tributo e verificare che corrispondano byte per byte alle copie pubbliche.
- [x] Tentare tutte le 60 abilità: 8 implementate senza nuove riserve, 10 implementate con riserva esplicita, 42 bloccate senza inventare sottosistemi o regole.
- [x] Implementare in questo ciclo HAFGUFA, AMY, KOTOBUKI, STOLAS, BAFOMETTO e KUKEGEN; correggere NEKOMATA come abilità A da 4 pescate e PASAN in BASAN.
- [x] Verifiche finali: typecheck, build e 164/164 test automatici riconfermati dopo la regola globale A; catalogo browser 1/1, partita autore 1/1; suite browser complessiva 13/15 con due casi accesso intermittenti poi superati 3/3 in ripetizione; 10 simulazioni con 813 turni, 5.148 comandi, 813 sfide e zero errori.

## Conferma Risorsa 55 — 15 settembre 2026

- [x] Registrare la conferma esplicita «questo è 5 aria» per il solo PNG 55.
- [x] Mostrare nel tavolo manuale `Tributo · Aria · 5 · 55` e `5 energia · Aria`, conservando il filename sorgente `55_VENTO5.png`.
- [x] Non abilitare il modificatore −1 per Gemma, la cui formula e il cui ambito restano aperti.
- [x] Verificare typecheck, 13/13 test mirati, suite completa 164/164, build e riavvio del server locale 0.3.8.

## Pagamento umano dalla mano — rifinitura 0.3.8

- [x] Sostituire nell’ispezione del Demone la lista delle combinazioni automatiche con le Risorse realmente presenti nella mano privata dell’umano.
- [x] Rendere le carte selezionabili, contenute nella finestra e disposte su una o due file; conservare lo scorrimento orizzontale soltanto per mani ampie.
- [x] Mostrare totale selezionato, Slot disponibili e warning distinti per valore insufficiente o minimo elementale mancante; abilitare la conferma soltanto per pagamenti validi.
- [x] Conservare la scelta automatica esistente per bot e simulatore e lasciare al server la validazione autoritativa della combinazione umana.
- [x] Verificare typecheck, build, suite automatica 163/163 e percorso browser mirato 1/1 con selezione delle carte ed evocazione nello Slot scelto.

## Tavolo manuale completo — incremento 0.3.8

- [x] Aggiungere il preset pubblico `author-manual`, utilizzabile da 1–5 Magisti umani e separato da bot, turni, sfide ed effetti automatici.
- [x] Conservare una copia tecnica di tutte le carte disponibili nei rispettivi mazzi: 59 Demoni, 70 Rifornimenti, 2 Fato e 20 Boss.
- [x] Rendere il tavolo una partita completa: mano iniziale 5 per Magista, 5 Demoni nel Limbo, pesca, pagamento/scarto, evocazione, rabbocco, fine turno, sfide e Gemme.
- [x] Implementare mostra, scarta, rimischia e trasferisci per le carte in mano; Limbo, mazzo, Cerchia e stella aggiuntiva conteggiata per i Demoni; scarta/rimischia per Fato.
- [x] Permettere al proprietario di riprendere in mano una carta mostrata, rimuovendo la sola esposizione pubblica senza spostarla o duplicarla.
- [x] Verificare il rientro in mano con 8/8 test manuali mirati, suite completa 164/164, percorso browser mirato 1/1 e suite browser 15/15.
- [x] Implementare scopri, rimischia, rotazione oraria/antioraria e scarta per il Boss, mantenendo coperta la carta successiva.
- [x] Aggiungere controlli UI, carte mostrate pubblicamente, badge delle stelle manuali e test dedicati di motore/server/browser.
- [ ] Integrare la lista completa futura dei Rifornimenti quando sarà consegnata dall'autore.
- [ ] Collegare le 10 varianti Elemento Gemma dopo la conferma della formula e del proprietario delle Gemme da contare.

## Due carte Fato — incremento 0.3.7

- [x] Conservare nome e descrizione di Buon Samaritano e Santa Inquisizione in una fonte autore separata, senza inventare immagini o quantità ufficiali.
- [x] Integrare una copia tecnica per carta dopo la preparazione del Limbo e risolvere gli Imprevisti prima di continuare la rivelazione fino a un Demone.
- [x] Rendere private e riprendibili la scelta carta/destinatario e la scelta del Demone attivo, con bot, rete e inventario deterministici.
- [x] Esercitare la regola confermata ORA/Fato: la carta sostituita non si risolve, un secondo Fato sì.
- [x] Completare verifiche 0.3.7 e registrare soltanto gli esiti effettivi.
- [ ] Collegare le 10 varianti Elemento Gemma dopo la conferma della formula e del proprietario delle Gemme da contare.

## SIBILLA, ORIAS e ORA — incremento 0.3.6

- [x] Inserire i tre Demoni nel solo mazzo pubblico `author-playtest` usando caratteristiche, costi e testi delle fonti prevalenti.
- [x] Implementare scelte sì/no private e riprendibili, coda deterministica degli inneschi e contatori una-volta-per-turno senza esporre stato privato.
- [x] Collegare SIBILLA a tutte le pescate Risorsa nel turno del proprietario, ORIAS a ogni Spostastelle con il livello 1 sotto di sé e ORA al rabbocco dopo un’evocazione.
- [x] Conservare ORA/Fato come dipendenza non attivabile finché mancano le carte Fato, senza inventare effetti o asset.
- [x] Concludere typecheck, 150/150 test automatici, build, 10 simulazioni senza errori, replay identico e suite browser finale 14/14; aggiornare gli esiti realmente osservati.

## Conferme Boss e reazioni circolari — incremento 0.3.5

- [x] Conservare le dieci risposte del secondo ciclo come fonte separata.
- [x] Promuovere a confermate mappatura/rotazione Boss, permanenza dopo pareggio o sconfitta, ricambio, esaurimento e costo della sfida.
- [x] Implementare la priorità di tutti i Magisti in senso orario, riavviata dopo ogni risposta e conclusa dopo un giro senza risposte.
- [x] Registrare elemento proprio e bonus Boss, effetti, immagini e carte Fato come contenuti futuri non ancora disponibili.
- [x] Verificare test, build, browser, simulazione/replay e audit 0.3.5: 146/146 test, build, browser 14/14, 10 simulazioni con zero errori e replay identico.

## Boss provvisori e secondo ciclo di risposte — incremento 0.3.4

- [x] Conservare i 20 nomi e i cinque valori E/W/F/T/A del file `G:/Il mio Drive/demo/game/boss.json`, con hash originale e limiti della fonte.
- [x] Collegare un mazzo Boss separato e riproducibile: carta privata/coperta, rivelazione alla sfida, valore rivolto all'elemento del Magista, rotazione, Gemma e Boss successivo coperto.
- [x] Non inventare effetti o immagini; presentare chiaramente lo stato provvisorio e le convenzioni da confermare.
- [x] Conservare le quattro risposte successive su fine reazioni, Gemme, domanda ORIAS e pescate SIBILLA.
- [x] Preparare un secondo ciclo di 10 domande mirate in [docs/AUTHOR_QUESTIONS.md](docs/AUTHOR_QUESTIONS.md).
- [x] Verificare motore, privacy, bot, rete, UI, simulatore e documentazione della 0.3.4: 145/145 test, build, browser finale 14/14, 10 simulazioni con 10 vittorie e zero errori, replay identico, 348 collegamenti e 20 hash senza errori.

## Conferme regole del 13 settembre 2026 — incremento 0.3.3

- [x] Conservare le dieci risposte e la postilla sugli elementi in `docs/sources/author-rules-confirmations-2026-09-13.json`, senza alterare le fonti storiche.
- [x] Applicare Etere come jolly ai minimi elementali e verificare pagamento manuale e selezione del bot.
- [x] Assegnare ai giocatori elementi casuali distinti nell'ordine ciclico Etere → Acqua → Fuoco → Terra → Aria, con RNG riproducibile e vista pubblica.
- [x] Integrare la vittoria a cinque Gemme in modo condiviso, senza abilitare Boss privi delle carte ufficiali.
- [x] Integrare BELLETH; progettare SIBILLA, ORIAS e ORA come scelte riprendibili e private nei punti necessari.
- [ ] Sostituire la coda tecnica delle reazioni con priorità oraria ripetibile dopo ogni reazione, dopo i chiarimenti su passaggi e partecipanti.
- [x] Aggiornare test, UI, bot, simulatore, audit e cronologia: 143/143 test, build, browser 14/14, 10 simulazioni senza errori e replay identico.

## Logo, sovrapagamento e domande all'autore — 13 settembre 2026, 0.3.2

- [x] Usare `src/client/public/cards/branding/scri.png` come logo nella barra iniziale, conservando il PNG originale e verificandone il caricamento nel browser.
- [x] Rifinire l'allineamento richiesto: logo spostato verso destra ed etichetta `ALPHA 0.3.2` separata nettamente sul desktop, con margini ridotti su telefono.
- [x] Conservare l'altezza approvata ma mostrare l'intero wordmark: contenitore proporzionale 356×60 su desktop e 235×43 su telefono, senza ritaglio laterale.
- [x] Applicare la conferma “quando il pagamento eccede il costo del demone non c'è resto”: totale almeno pari al costo, minimo elementale invariato, tutte le Risorse selezionate scartate ed eccedenza persa.
- [x] Creare [docs/AUTHOR_QUESTIONS.md](docs/AUTHOR_QUESTIONS.md) con dieci domande prioritarie e una richiesta separata per la cartella delle illustrazioni.
- [x] Concludere typecheck, suite automatica, build, browser, simulazione/replay e audit documentale della 0.3.2: 140/140 test, build riuscita, 12/14 browser nella prima suite e 3/3 accessi più 1/1 home/logo nelle ripetizioni mirate; 10 simulazioni con zero errori e replay identico; audit finale con 332 collegamenti, 17 hash e 9 simboli senza errori.

## Inventario corrente e tabella effetti con intestazione — 13 settembre 2026

- [x] Conservare byte per byte la tabella con intestazione fornita dall'autore e verificare che le 60 righe dati coincidano con il TSV del 10 settembre.
- [x] Raccogliere in [docs/OPEN_WORK.md](docs/OPEN_WORK.md) contenuti, asset, regole e verifiche ancora mancanti, distinguendo lavoro tecnico eseguibile e decisioni dell'autore.
- [x] Integrare HULI con motore, viste private, bot, interfaccia, simulatore e test: scarta una carta, poi recupera uno Spostastelle dagli scarti; l'azione compare soltanto quando la sequenza può concludersi.
- [x] Proseguire poi con SIBILLA, ORIAS e ORA; BELLETH è collegato in 0.3.3 e le carte incomplete restano escluse.
- [x] Verificare l'incremento 0.3.1: typecheck, 140/140 test automatici, build, 10 simulazioni senza errori, replay identico, suite browser finale 14/14 e avvio locale con health 0.3.1. La prima esecuzione browser aveva un'attesa intermittente e due conteggi obsoleti, entrambi risolti e verificati.

## Demoni reali nelle partite — 12 settembre 2026, 0.3.0

- [x] Collegare SELKIE, NEKOMATA, PUKA, MOLOCH, RYUTO, JAKALOPE e PASAN/BASAN con caratteristiche e costi delle fonti prevalenti; conservare le altre 52 identità nel catalogo.
- [x] Collegare 45 varianti Elemento complete e Spostastelle 31 con PNG originali; registrare singolarmente le esclusioni e la modalità Boss sospesa. Test Risorse: 5/5 superati.
- [x] Usare `author-playtest` nelle nuove partite pubbliche e per default nel simulatore; confinare i vecchi preset al server di regressione con `NODE_ENV=test` e `DEMONICUTE_ALLOW_FIXTURES=1`.
- [x] Collegare pagamento a valore con minimo elementale, ricerca privata, duelli, bot e presentazione; dichiarare composizione tecnica, regole ancora aperte e illustrazioni Demoni mancanti in [REAL_DEMON_PLAYTEST](docs/REAL_DEMON_PLAYTEST.md) e [REAL_RESOURCE_AUDIT](docs/REAL_RESOURCE_AUDIT.md).
- [x] Verifiche concluse il 13 settembre: 137/137 test automatici, 1/1 aggiuntivo delle scelte private e 14/14 browser con ripetizioni mirate; typecheck/build, layout mobile corretto, 10 simulazioni (3.000 turni, 7.903 comandi, 782 duelli, zero errori), replay e avvio 0.3.0 verificati. Audit delle fonti e documenti superato. La correzione PASAN 0.2.4 è inclusa; risultati 0.2.x sotto storici.

## Obiettivo
Alpha web multiplayer per playtest, 2–5 posti umani/bot. La bozza iniziale è integrata da `docs/addendum-1.md` (9 settembre 2026), che supera l’esclusione generale delle sfide e il pentagono ignorato; conserva i moduli esistenti e sviluppa percorsi completi con regole confermate e policy tecniche separate.

## Conferma PASAN/BASAN — 12 settembre 2026, 0.2.4

- [x] Conservare il messaggio in `docs/sources/author-pasan-confirmation-2026-09-12.json`; applicare PASAN = BASAN, 1 stella e costo 2 interamente Fuoco (`2 F`, minimo 2 Fuoco), senza riscrivere le fonti precedenti.
- [x] Completare 59/59 costi e 52 associazioni workbook, con 8 nomi esterni e nessun costo/alias nominale pendente. Conservare i 26 conflitti costo e le due versioni di LEPRECAUNO/LEPRECHAUN.
- [x] Conferma PASAN verificata nei test di arricchimento, pagamento e ricerca del successivo incremento 0.3.0, concluso il 13 settembre. Questa sola conferma non aggiunge illustrazioni o abilità; il collegamento dell’effetto è registrato separatamente sopra.

## Conferme dell'autore — 12 settembre 2026, 0.2.3 (storico)

- [x] Registrare messaggio originale e conferme in una nuova fonte, senza modificare TSV, JSON ed Excel storici.
- [x] Unificare LEPRECHAUN/LEPRECAUNO come identità: 59 schede distinte da 60 righe sorgente. Conservare i due profili originali Acqua/Etere e i testi diversi per la definizione finale dell'effetto.
- [x] Applicare BUNJIP/BUNYIP: 3 stelle, costo 6, minimo 4 Acqua (`2 + 4W`); BELLETH/BELETH: 3 stelle, costo 6, minimo 3 Terra (`3 + 3T`). Conferme esplicite prevalenti sulle altre fonti per questi valori.
- [x] Aggiornare ricerca alias, schede e zoom: 58 costi disponibili su 59 identità, 51 associazioni Excel e 9 nomi esterni; solo PASAN/BASAN resta da chiarire per completare i costi.
- [x] Verificare regressioni: `npm test` 117/117 superati, typecheck/build 0.2.3 riusciti e browser catalogo 1/1 superato in 12,5 secondi. Alias, costi, minimi, fonti conservate e zoom/mobile verificati. Avvio 0.2.3 su 2567 e cronologia aggiornati. Illustrazioni ancora da fornire, nessuna nuova abilità abilitata.

## 12 settembre 2026 — Multiplayer online, accessi e Render

- [x] Destinazione GitHub confermata: `https://github.com/tonmsi/demonicute.git`. Collegata la cronologia remota iniziale, contenente il solo README; file locali conservati. Esclusi dal push cache, build, segreti locali e archivio originale delle carte; immagini del sito e fonti autore incluse.
- [x] Verificati accesso anonimo, ruoli host/ospiti, stanze pubbliche/private, capacità, dati filtrati, comandi versionati e rientro. Il nickname non è una credenziale e non serve un account.
- [x] Corretti revoca del vecchio socket, conferma dopo rientro, ritorno al menu da connessione chiusa, annullamento tentativi superati e recupero di una nuova sessione senza reclamare il posto precedente. Aggiunta chiusura lobby esplicita per host.
- [x] Protetta prenotazione Colyseus prima del WebSocket con sessione/origine/permessi, limite 30 richieste/minuto per sessione e corpo massimo 8 KiB. API: 300 richieste/minuto per sessione, prima del cookie per indirizzo del collegamento; health fuori quota. Sono guardie tecniche, non regole di gioco.
- [x] Preparati `render.yaml`, `.node-version`, guida `docs/DEPLOY_RENDER.md`, origine automatica Render e validazione HTTPS in produzione; una sola istanza, partite in memoria e deploy manuali.
- [x] `npm ci` riuscito con audit 0 vulnerabilità. Typecheck e build superati; build ripetuta fuori sandbox per il blocco di lettura esbuild su Windows. `npm test`: 102/102 superati; poi rimossa dal test HTTP la dipendenza accidentale da una build frontend precedente e ripetuti compile e i 4 test HTTP con successo.
- [x] Simulatore richiesto: 10 sessioni, 3.000 turni, 4.176 comandi, 0 errori. `npm start` verificato su porta locale dedicata: health `ok`, HTML 200.
- [x] Browser: 13/13 superati, compresi 3 nuovi scenari accessi. Prima esecuzione con tutti i casi superati ma chiusura processi bloccata dalla sandbox Windows; ripetizione autorizzata completa: 13/13, exit 0. `.gitattributes` preserva i byte delle fonti autore anche su checkout Linux.
- [ ] Deploy Render effettivo e prova multiplayer sul link pubblico da dispositivi/reti distinti. Stato e sessioni si perdono al riavvio; rientro possibile solo con cookie valido (12 ore) e stanza ancora presente. Nessuna carta ufficiale abilitata da questo controllo.

## Collegamento caratteristiche e sprite del 12 settembre 2026

- [x] Acquisire `TUTTE LE CARTE.xlsx` in sola lettura con copia e locatori: 60 righe, 49 nomi abbinati alla lista autore e 11 aggiuntivi tenuti separati; 5/5 test di integrità.
- [x] Collegare informazioni aggiuntive per nome certo: 17 costi completati, 56/60 disponibili, 26 differenze nei costi già presenti dichiarate; 5/5 test di arricchimento. Per ora i costi già disponibili restano quelli del JSON, in attesa della preferenza dell'autore.
- [x] Collegare i 9 componenti grafici originali di elementi, stelle e E/A/P: copie e hash verificati. Separare questi simboli dalle illustrazioni dei Demoni.
- [ ] Acquisire le illustrazioni nominali: 0/60 file indicati nell'Excel reperiti in Desktop, cartella art collegata e G:/Il mio Drive; chiesta all'autore la cartella. Associazioni e fallback pronti, nessuna immagine inventata.
- [x] Rendere immagini e caratteristiche tramite una presentazione comune a catalogo, carte del tavolo, cime delle Pile e zoom; comandi e privacy del motore conservati. I 60 Demoni restano schede consultabili, senza abilità abilitate nelle partite.
- [x] Verificare corrispondenze e interfaccia: `npm test` 115/115, typecheck/build 0.2.2, 12 regressioni browser e catalogo 1/1 dopo correzione del primo clic sullo zoom; ultima prova mirata in 10,0 secondi. Ispezionati desktop, mobile e zoom. `npm start` verificato su 2567; audit documentale 187 collegamenti, 12 hash fonti e 9 simboli senza errori. Cronologia e copertura aggiornate; restano aperti percorso illustrazioni e scelta sui costi discordanti.

## Integrazione della lista autore del 10 settembre 2026

- [x] Identificata la fonte aggiornata esplicitamente fornita dall'autore: 60 Demoni, 12 per elemento. Non usare come sostituti i 60 del JSON storico o i 70 Demoni/5 Famigli dell'Excel `DEMONI.xlsx` individuato nei Download.
- [x] Conservare copia byte-identica e dati strutturati con locatori, senza inferire costi dalla colonna delle note: 60 righe, 6 test dedicati superati.
- [x] Integrare il catalogo completo consultabile con ricerca, filtri e costi, mantenendo separati testi registrati ed effetti realmente attivi: 60 schede, nessuna abilità ancora abilitata.
- [ ] Integrare e verificare gli effetti definiti nel motore condiviso, con la disponibilità delle carte dichiarata per percorso.
- [x] Ricevuta fonte costi esplicita `G:/Il mio Drive/cutes/2026/demonlord/demoni.json`, copiata senza modificare l'originale. Confronto: 39 corrispondenze certe, 19 nomi mancanti e 2 possibili alias da confermare; nessun costo dedotto dalle stelle o dalle note.
- [ ] Completare i 19 costi mancanti e chiarire KUKEGEN/Keukegen, BELLETH/Beleth e i timing o testi alternativi individuati nell'audit.
- [x] Verificare interfaccia e regressioni dell'incremento catalogo 0.2.1: 96/96 test automatici (anche rete e simulatore), typecheck/build, avvio locale; 9/9 regressioni browser e nuova prova catalogo 1/1 superata dopo correzione del selettore nel test. Screenshot desktop/mobile verificati. Nessuna modifica al motore o nuovo batch attribuito ai Demoni; copertura e cronologia aggiornate.

## Incremento precedente: 0.2.0, Addendum 1

- [x] Letto e copiato integralmente l'Addendum; preservata la bozza storica, aggiornate precedenza e AGENTS.
- [x] Audit mirato GDD/costi/cime/passivi/poste/mazzo Boss e inventario dei file; `cutes`/`Demoni` e Ymir non identificati nei progetti. Locatori e sole dipendenze aperte in `docs/ADDENDUM_1_AUDIT.md`.
- [x] Aggiornati audit, matrice, copertura, manifest fonti e riferimenti asset; gruppi grafici non equivalenze fra pentagoni.
- [x] Integrare dati e fasi sfida, conteggio elementale confermato, impegni privati, swap senza azioni/E e controlli atomici; verificati nei test del motore.
- [x] Completare percorsi Boss/duello/Spostastelle/poste nel motore `challenge-fixtures`, con tutte le formule e policy aperte dichiarate; mantenuto il preset di base.
- [x] Collegare server, interfaccia, bot, tempo virtuale, report e replay allo stesso motore; Boss geometrico fixture a sinistra del Limbo.
- [x] Eseguire e registrare 84 test automatici, regressioni, privacy/rientro/rete, batch/replay, typecheck/build e audit dipendenze.
- [x] Ripetere i 5 test browser della base e verificare 3 layout Boss/Limbo a 3–5 posti, 1440 e 1100 pixel.
- [x] Concludere la prova browser del nuovo flusso Boss/duello con scelte coperte, rientro e posta mista: suite finale 9/9 superata, inclusi layout e assenza di sovrapposizioni.
- [ ] Integrare carte ufficiali solo con fonti e regole sufficienti, trascrivendo i pentagoni per variante; niente percentuale ufficiale derivata dalle fixture.

Verifiche correnti: **`npm test` 84/84 superati** (27 base, 23 sfide, 17 bot, 9 simulatore, 8 rete); **8/8 rete ripetuti** dopo il controllo server `inputReady`. Typecheck e build superati, audit npm 0 vulnerabilità; `npm start` 0.2.0 verificato su 2567 con health e preset disponibili. Browser finale: **9/9 superati in circa 1,2 minuti**, con 5 regressioni, 3 layout e il nuovo flusso completo. Server di test avviato e chiuso automaticamente, exit 0; ultimo CSS con controllo delle sovrapposizioni incluso. Playwright usa un server di test dedicato su 2571, seed 42 solo in `NODE_ENV=test`, evitando il server ordinario con seed casuale.

Batch verificati: Sfide TEST **10 sessioni, 300 turni, 1.941 comandi, 300 sfide** (194 Boss, 106 duelli), **0 errori**; timeout virtuali **3 sessioni, 36 turni, 258 comandi, 36 sfide, 30 scadenze**, **0 errori**; Base con il comando richiesto **10 sessioni, 3.000 turni, 4.176 comandi, 0 errori**. Replay della prima sessione di tutti e tre i batch identici dopo le correzioni del motore. Dettagli in `docs/COVERAGE.md` e `docs/CHANGELOG.md`.

Contenuto ufficiale: **0 carte giocabili**, nessuna percentuale del sottoinsieme attestabile; **60 gruppi/riferimenti grafici** e 181 immagini conservate sono consultazione. Boss geometrico, setup e policy tecniche non sostituiscono Demoni/Ymir mancanti né chiariscono le formule aperte. Docker e deployment Internet non testati.

## Base precedente conservata
Primo incremento tecnico eseguibile: menu, stanze, sessioni, tavolo, motore con fixture dichiarate, bot e simulatore. PDF, JPEG, 90 PNG e workbook Tributi auditati; galleria con 60 riferimenti e 181 varianti. Il catalogo Demoni e le decisioni di gioco aperte restano necessari al sottoinsieme ufficiale.

- [x] Audit GDD, matrice regole e conflitti; PDF/JPEG/PNG e workbook Tributi verificati.
- [x] Motore puro con transizioni atomiche, privacy, costi, Pile, seed e test sulle fixture.
- [x] Stanze Colyseus, profilo, accesso pubblico/privato e autorizzazioni verificati tra client SDK.
- [x] Menu frontend collegato alle stanze, profilo persistente e galleria originali.
- [x] Tavolo tecnico per 2–5 posti, zoom separato dai comandi, narrazione e ritmo.
- [x] Rientro tramite sessione server, pausa sulle disconnessioni; verificati SDK e refresh browser.
- [x] Tre politiche bot e simulatore batch con report/replay e CLI di riproduzione con controllo hash.
- [x] Verifica tra client indipendenti e layout, README e configurazione remota preparata (deployment non eseguito).
- [ ] Integrare foglio Demoni e regole ufficiali; definire denominatore e sottoinsieme circa 30% usando gli asset ricevuti.
- [ ] Integrare reazioni solo per carte con timing determinato; espansione progressiva degli effetti.

## Vincoli aperti
Numero pescate, dettaglio pagamento e limiti mano senza proposta univoca: non attivare come regole ufficiali. Fixture separate per i test tecnici. Sfide autorizzate dall’Addendum per percorsi completi; formula Boss/riferimento stelle, dettagli poste e catene ancora aperti, isolati nel preset tecnico. Nessuna vittoria di partita inventata. Nessuna pubblicazione esterna prevista in questo incremento.

## Verifiche della base precedente all’Addendum
`npm test`: 33/33 superati (27 motore, 6 rete). `npm run test:browser`: 5/5 superati, inclusi due browser indipendenti con bot, mosse reali, zoom, refresh, ordine ciclico dei posti, tavoli 2–5 e ridimensionamento a 1100×850. Mano da 20 carte verificata con fixture DOM soltanto grafica. Due prove browser superate anche in modalità Vite dopo separazione del socket HMR. Typecheck e build produzione superati. Batch: 10 sessioni, 3.000 turni, 4.176 comandi, 0 errori; replay sessione 1: 423 comandi e 735 eventi identici. `npm audit`: 0 vulnerabilità al controllo; riconfermato `--omit=dev`. Nessun test o deployment Docker/Internet eseguito.
## Audit bot — 2 ottobre 2026

- [x] Verificare i bot attivi: policy TypeScript a regole, tre difficoltà, viste filtrate, nessun apprendimento persistente o servizio AI esterno nel percorso bot.
- [x] Eseguire `npm run simulate -- --sessions 10 --players 3 --seed 42`: 329 turni, 1951 comandi, 329 sfide, 0 errori, 10 vittorie a cinque Gemme.
- [ ] Eventuale addestramento locale: attività proposta, non implementata; separare allenamento e valutazione dalla policy pubblicata.

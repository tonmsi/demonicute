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

## 1 dicembre 2026 — Nomi dei bot

I bot delle nuove stanze e simulazioni si chiamano Bot A, Bot L, Bot T, Bot F e Bot Z. I nomi si assegnano in quest’ordine e vengono riutilizzati quando si libera un posto. Build, prova di rete da 2 a 5 bot e 9 test del simulatore superati.

## 1 dicembre 2026 — Una copia per Demone nei mazzi pubblici

Le nuove partite di Tom Beta, Tom senza Manufatti, Ale_beta e Tavolo manuale usano una copia per identità nel mazzo Evocazioni, compresi i folletti di Ale_beta. I due Fato conservano una copia ciascuno. Le fixture tecniche mantengono le quantità previste per i test. Aggiornati i metadati del simulatore e la versione delle regole per distinguere i replay del vecchio mazzo.

Build, suite completa Node 309/309 e cinque prove browser superate. Dieci simulazioni Tom Beta con 3 Magisti e seed 42 hanno totalizzato 632 turni, 631 sfide e 3.764 comandi, con zero errori. Nove partite si sono concluse a cinque Gemme e una al limite tecnico dei comandi.

## 1 dicembre 2026 — Immagini più grandi nella mano

Le immagini delle carte in mano sono circa il 10% più grandi. Build con typecheck e tre prove browser mirate superate a 1440, 989 e 390 px.

Su richiesta, ulteriore aumento del 30% rispetto a quella misura. Le immagini ora raggiungono 152 CSS px di altezza. Build e tre prove browser ripetute con successo alle stesse larghezze.

La mano ora mostra le facce illustrate con cornici uniformi e senza testi esterni. La fila è più vicina al bordo inferiore e il pannello occupa meno altezza. Le carte senza una faccia illustrata restano riconoscibili e le altre conservano il nome accessibile e l’ispezione al clic.

Build con typecheck e sei prove browser superate, incluse misure delle cornici, pagamento in Tom Beta e stabilità del pannello su desktop e mobile.

Le facce delle carte in mano passano da 152 a 167 CSS px di altezza massima, circa il 10% in più. Verificate build e tre prove browser a 1440, 989 e 390 px.

## Email per i nuovi replay — 1 dicembre 2026

Predisposto invio opzionale dopo il salvataggio del record. Build e chiamata simulata verificate. Disattivato il controllo periodico su questo PC. In attesa della configurazione del mittente e del destinatario su Render.

## Trasferimento privato dei replay online — 30 novembre 2026

Aggiunti elenco e download protetti da token e sincronizzazione Windows verso artifacts/recordings. Build superata. Verificati localmente risposta 401 senza token e download identico al file originale con token.

## Registrazione delle partite — 30 novembre 2026

Il server salva un JSON privato per stanza quando la partita termina, anche se chiusa dall'host. Il file contiene stato iniziale e finale completi, compresi carte nascoste e mazzi, mosse accettate di umani e bot, avanzamenti del motore e motivo di arresto. Le partite in corso sono registrate in memoria.

La destinazione predefinita è `artifacts/recordings` nella cartella di avvio. Su un host remoto, impostare `DEMONICUTE_RECORDINGS_DIR` su un volume persistente privato e recuperare i file dall'host. I file non vengono esposti ai giocatori.

Verifiche eseguite: typecheck superato e tre registrazioni ricostruite fino allo stato finale con il motore.

## 1 dicembre 2026 — Mano compatta e ispezione carta

Le carte nella mano usano riquadri più piccoli. Il riepilogo delle miniature mostra valore ed elemento senza il prefisso «Tributo». Il pannello lascia intravedere il tavolo sfocato. L’ispezione generica mostra l’anteprima della carta alla sua altezza naturale e omette il blocco tecnico delle fonti. I segnaposto «icona fiamma» e «icona verde» sono resi con i simboli originali Fuoco e Aria, con il nome dell’elemento disponibile al lettore di schermo.

Build con typecheck superata. Passati 17 test Node e 6 prove browser mirate. Ispezionate le schermate della mano a 989×613 e di Psicacogia a 390 px.

## 1 dicembre 2026 — Barra compatta, accesso agli scarti e mano a scomparsa

La barra delle mosse ora usa meno altezza e lo spazio sopra gli Slot della Cerchia personale è più stretto. Scarti è disponibile nella navigazione alta con lo stesso conteggio del pulsante vicino ai mazzi. Il pulsante galleggiante «Mostra mano» in basso a destra apre un pannello dal fondo, con ispezione delle carte e scorrimento orizzontale. Il pannello può essere richiuso con il pulsante o Esc e rispetta la preferenza di movimento ridotto.

Superati build e typecheck e 18 controlli browser. L’ultima rifinitura del confronto su mobile ha superato altre 5 verifiche mirate della barra e delle reazioni a 1440, 989 e 390 px. Ispezionate le anteprime della mano a 989×613 e a 390 px e della reazione su mobile.

## 30 novembre 2026 — Messaggi delle mosse dei bot

Pesca, Manufatti e fine turno mostrano una sola frase durante la presentazione. L’evocazione indica prima il Demone scelto dal Limbo, poi lo Slot e le eventuali carte pagate. La barra elimina le conferme generiche e il riquadro di richiesta mostra testo quando c’è una scelta o una fase da attendere. I messaggi di sfida indicano chi agisce, passa, esaurisce il tempo o vince. Il risultato ha la precedenza sull’ultima conferma di preparazione, anche quando vince il Boss. Per gli altri effetti la barra usa il testo specifico dell’evento disponibile.

Build con typecheck superata. Superati 23 test Node mirati e 8 prove browser su desktop e mobile. Esaminati i messaggi di 176 passaggi in due simulazioni Tom Beta con bot, incluse 23 conclusioni di sfida, senza errori.

## 30 novembre 2026 — Evidenziazione della zona di richiesta

La zona di richiesta nella barra si illumina con un bordo dorato e un alone quando il Magista può rispondere a una sfida o compiere una scelta. L'evidenziazione resta visibile per tutta la richiesta disponibile. Build e typecheck superati. I due casi browser hanno verificato l'accensione e la disattivazione della richiesta Spostastelle a 1440 e 390 px.

## 30 novembre 2026 — Finestra facoltativa Spostastelle a 30 secondi

Ogni finestra facoltativa Spostastelle dura 30 secondi di gioco attivo. Presentazione e disconnessione sospendono il conto alla rovescia. Allo scadere passa la priorità di reazione. Preparazione e scelte obbligatorie sono senza scadenza. Aggiornata la versione delle regole per distinguere i replay con la vecchia durata.

Build con typecheck superata con `npm run build -- --configLoader runner`. Superati 3 test mirati su motore, simulatore e rete.

## 30 novembre 2026 — Pulsante Scarti consultabile

«Scarti N» sotto al Limbo è un pulsante che apre l'elenco delle carte, dalla più recente, con conteggio e stato vuoto. Le carte si possono ingrandire; il dialogo usa la vista già filtrata e segue gli aggiornamenti presentati del tavolo. Conservata la destinazione delle animazioni di scarto.

Verifiche: build/typecheck superati; 2/2 browser desktop/mobile (1440/390 px), exit 0: apertura vuota, ritorno del focus, due scarti reali nel tavolo manuale, conteggio/ordine corretti, ispezione e chiusura. Nessun overflow orizzontale; schermate `artifacts/usability/discard-*.png`. Diff senza errori, solo avviso CRLF/LF. Suite motore e simulatore non ripetuti; nessun push o deploy.

## 30 novembre 2026 — Domanda di reazione e confronto della sfida

La zona destra della barra mostra la domanda di intervento, la scelta delle modalità legali, il passaggio diretto e il timer della finestra esistente. Preparazione, posta ed effetti segnalano le scelte da completare. Durante la propria risposta Spostastelle il menu non si apre automaticamente sopra al tavolo: si apre con «Sì, scegli»; le altre scelte necessarie restano raggiungibili e segnalate.

Sotto al messaggio compare il confronto `Magista N ⭐ VS Nome Boss M ⭐`, aggiornato con lato, rotazione e conteggi risolti. Prima della rivelazione delle scelte vengono usati solo valori pubblici attuali; nessun impegno privato viene anticipato. Il Boss coperto resta anonimo con valore `?`; i duelli mostrano i due Magisti. Conteggio avversari e messaggi di pesca ora dicono «carte in mano»; «scelte coperte» conserva il proprio significato nella sfida.

Verifiche eseguite: build/typecheck finali superati; 304/304 test Node, incluse tre nuove prove del confronto (rotazione, risultati, privacy) e nove prove mirate confronto/messaggi. Browser 8/8: domanda inline e passaggio a 1440/390 px, sfida Boss/duello completa con rotazione, layout e tavolo a cinque posti. Ultima ripetizione dopo il testo delle scelte di preparazione: 2/2 reazioni desktop/mobile, exit 0. Schermate `artifacts/usability/reaction-1440.png` e `reaction-390.png` ispezionate; nessun overflow orizzontale. `git diff --check` senza errori, avvisi CRLF/LF; resta l'avviso Vite sul bundle di circa 642 kB. Simulatore non ripetuto per questo intervento di presentazione. Modifiche locali, nessun push o deploy.

## 30 novembre 2026 — Tavolo a cinque posti, messaggi diretti e comandi flottanti

L'evocazione mostra due messaggi: prima il Demone scelto, poi il pagamento effettivo e lo Slot, insieme all'inizio delle animazioni. I pagamenti ripetuti sono raggruppati per quantità. L'evento pubblico contiene solo le carte pagate, il Demone, lo Slot e l'eventuale Famiglio; la mano residua non è esposta. Normale e Guidato danno più tempo ai testi lunghi; il risultato resta leggibile dopo la mossa. Conservate quattro fasi tecniche, input bloccati durante la presentazione e conferma finale al server.

Il campo usa tutta la larghezza: nascosti logo/menu principale e avviso introduttivo durante la partita; ritmo a sinistra del turno. Ultima mossa, sfide, regole e cronologia sono menu nella barra di navigazione, con apertura automatica delle scelte attive, chiusura con Escape e scorrimento entro il viewport. Sfida il Boss è sotto la carta, al posto della nota tecnica; l'abilità stampata resta presente. Quattro avversari condividono una fila, scorrevole sul telefono. Confermata e ripristinata la disposizione Cerchia sopra/mano sotto. Pesca, Fine turno e azioni sono compatti nella barra flottante, a sinistra su desktop e sopra al messaggio sul telefono.

Il ciclo visivo ha individuato e corretto lo spostamento involontario dalla vista Limbo verso la mano. Ora pagina, mano, avversari, barra dei menu e lettura dei pannelli conservano lo scorrimento durante i ridisegni; il focus dei comandi viene ripristinato. Gli Slot conservano le dimensioni entrando/uscendo le carte.

Verifiche effettive: build/typecheck finali superati; suite Node 301/301 e 16/16 prove mirate di messaggi/controller ripetute dopo il raggruppamento dei pagamenti. Dieci simulazioni, 3 Magisti, seed 42: 368 turni/sfide, 2.221 comandi, zero errori, dieci vittorie. Browser completo iniziale 29/31: un'attesa di attivazione e il tempo del test multiplayer erano ancora tarati sulla vecchia presentazione; corretti riepiloghi/attese e ripetuti con successo, multiplayer in 53,4 s. Dopo le modifiche annotate, 16/16 prove mirate (sfide, toolbar, stabilità e usabilità); successiva ripetizione 4/4 per Cerchia sopra/mano sotto. Dopo lo spostamento dei comandi nella barra, otto ulteriori casi desktop/mobile superati: menu, geometria, Manufatti, turni dei bot e lettura dei due messaggi. Controllate visivamente le schermate nel viewport in `artifacts/usability/`, a 1440 e 390 px. Nessuna nuova suite browser completa in un'unica esecuzione dopo l'ultimo ritocco.

Versione aggiornata avviata localmente su `http://127.0.0.1:2592/`: health `ok`, HTML 200. La porta 2567 era già occupata e il processo precedente è stato conservato. `git diff --check` senza errori, soli avvisi CRLF/LF; avviso Vite per bundle di circa 638 kB. Nessun push o deploy Render in questo ciclo; nessuna attestazione di alpha ufficiale completa. La regia dei passaggi intermedi non pubblicati dal motore resta un limite dichiarato in `BOT_PRESENTATION.md`.

## Stabilità dei riquadri del tavolo

Lo Slot Manufatto degli avversari conserva lo stesso spazio prima e dopo l'installazione: faccia compatta ispezionabile e nome separato. Pile vuote e occupate e Slot Manufatto personale hanno altezze uniformi per desktop/mobile. Le variazioni temporanee di valori/priorità non aggiungono righe al posto del giocatore; il riepilogo delle mosse mantiene un'altezza stabile, con scorrimento dei testi lunghi. Restano possibili cambi di layout in seguito a ridimensionamento, apertura esplicita dei dettagli o altri pannelli dinamici non coperti da questo intervento.

Verifiche eseguite: build/typecheck superati; prima selezione browser 11/11 superata; quattro regressioni sulla build finale 4/4, exit 0, con Manufatti propri e dei bot a 1440 e 390 px. Confronti geometrici durante le mosse: scostamento massimo ammesso 1 px, nessun overflow orizzontale, carte Manufatto avversarie ispezionabili. Screenshot desktop/mobile verificati in `artifacts/browser/stable-*.png`. Nessuna nuova esecuzione della suite motore o del simulatore. Modifiche locali, nessun push o deploy effettuato.

## 29 novembre 2026 — Presentazione delle mosse dei bot

Aggiunta una sequenza visiva per le mosse confermate: attore, selezione, movimento e risultato. Il tavolo conserva la vista precedente fino all'arrivo; pagamento ed evocazione sono raggruppati. Contorni per origine/destinazione, carte volanti dove entrambi gli estremi sono visibili, dorsi per acquisizioni in mano e differenze di stelle/Gemme/conteggio mano al risultato. Evidenziato chi deve rispondere a effetti e reazioni. Ritmo locale Rapido/Normale/Guidato persistente, movimento ridotto e annuncio stabile per lettore di schermo.

Il piano deriva esclusivamente dalle viste già filtrate: nessun nuovo dato privato in rete, nessuna deduzione degli spostamenti dal testo. Conferma `presented` alla fine della sequenza; duplicati, versioni accodate e riconnessione gestiti dal controller con tempo iniettato. Server, decisioni dei bot e regole non modificati. Origini ignote e destinazioni fuori schermo usano testi/contorni; massimo otto rappresentanti animati per batch. La regia separata dei passaggi intermedi dentro effetti complessi resta aperta: sono presentati origine osservabile e risultato finale, senza inventare conseguenze. Dettagli in `docs/BOT_PRESENTATION.md`.

Corretto anche il codice invito cancellato da aggiornamenti tardivi dell'elenco stanze, conservando valore e focus; aggiornata la prova Ale_beta per attendere i controlli abilitati dopo la presentazione.

Verifiche finali: build/typecheck con `npm run build -- --configLoader runner`, **295/295 test Node** e **25/25 test browser**, exit 0 (3,7 minuti), su server di test aggiornato separato. Dieci nuove regressioni del piano/controller e quattro nuove prove browser. Simulatore richiesto: 10 sessioni, 3 Magisti, seed 42; 368 turni/sfide, 2.221 comandi, zero errori e dieci vittorie a cinque Gemme. Ispezionate le schermate in `artifacts/moves/`. Diff senza errori di spaziatura, soli avvisi CRLF/LF; avviso Vite per bundle di circa 628 kB. Un tentativo di build standard ha incontrato un errore di accesso di esbuild sulla configurazione; il loader runner ha completato la build. La prima suite browser aveva 22/24 casi superati: corrette l'attesa Ale_beta e la perdita del codice invito, la suite finale ampliata ha completato 25/25. Nessuna attestazione di nuova copertura ufficiale delle carte o alpha completa.

## 29 novembre 2026 — Tema scuro ispirato alle carte

Aggiornata l'interfaccia con il font locale Demonicute nei titoli, cornici doppie e angoli morbidi irregolari, fondi scuri viola/inchiostro e accenti salvia e oro. Il tema condiviso copre home, moduli, lobby, cataloghi, tavolo e dialoghi. Testi operativi conservati nel carattere di sistema; stati selezionati dei controlli e facce delle carte preservati. Adattati titolo, anteprima decorativa e logo su mobile.

Verifiche finali: build con typecheck superata; tre regressioni browser mirate superate (27,9 s, exit 0), compreso pagamento Ale_beta desktop/mobile. Controllo diretto home/modulo a 390 e 360 px: font caricato, nessun overflow orizzontale o errore JavaScript. Ispezionate le schermate generate, disponibili in `artifacts/ui-theme/` e `artifacts/ale-beta/`. Diff senza errori di spaziatura; avviso CRLF/LF e avviso Vite sul bundle di circa 616 kB. Primo tentativo browser su server precedente fallito perché non riconosceva Ale_beta; successiva esecuzione gestita da Playwright con tre casi superati ma chiusura interrotta; ripetizione finale su server aggiornato separato conclusa regolarmente. Nessuna nuova esecuzione della suite motore, del simulatore o della suite browser completa.

## 29 novembre 2026 — Piano leggibilità bot

Registrato in `PLAN.md` il piano per presentare le mosse dei bot in sequenza: attore, carte coinvolte, movimento e risultato. Previsti metadati pubblici filtrati, separazione fra vista ricevuta e tavolo visualizzato, evidenziazioni prima delle animazioni, copertura progressiva di effetti e sfide, velocità e movimento ridotto. Conservare conferme di presentazione, privacy e sospensione dei timer di reazione. In questo intervento sono stati esaminati codice e controlli esistenti e aggiornati soltanto i documenti: implementazione e test del nuovo comportamento ancora da eseguire.

## 29 novembre 2026 — Ale_beta

Aggiunta la modalità automatica **Ale_beta**, selezionabile dalla home per 2–5 Magisti, anche con bot. Usa 75 carte illustrate: 55 Demoni del PDF del 15 novembre, 5 folletti dall'immagine prevalente del 29 novembre, 5 Famigli e 10 Boss. Identificativi, testi, costi e immagini sono separati da Tom Beta. PDF, trascrizione, conferme e hash degli asset sono conservati in `docs/sources/`; importatore riproducibile in `scripts/import-ale-beta.py`.

Ogni Magista inizia con il Famiglio del proprio elemento e può usarlo nel pagamento di un'evocazione; il blocco permane fino al risveglio. I Boss conquistati conservano proprietà e abilità, mentre il successivo resta coperto. Sono attivi i nuovi effetti, le scelte private/riprendibili e la copia delle abilità Entrata/Azione di Dullahan una volta ciascuna per turno. Addormentare significa bloccare, distinto dall'essere coperto. Le scelte accodate vengono aggiornate sulle zone correnti: uno scambio precedente non può duplicare una carta tramite un'opzione ormai scaduta. Le convenzioni di setup e i limiti sono dichiarati in `docs/ALE_BETA.md`.

Verificati typecheck e build, **285/285 test** del motore/rete e **48/48** controlli finali mirati. Le **18 prove Ale_beta** comprendono 10 partite riproducibili con conservazione delle carte e dei Boss a ogni comando. Browser: **3/3 prove finali mirate**, inclusa evocazione da telefono con Famiglio, più **18 regressioni** già passate nella suite generale; la galleria storica viene contata tramite `[data-original]`, separatamente dalle nuove carte. Il simulatore Tom Beta ha completato dieci sessioni con **zero errori e dieci vittorie a cinque Gemme**. Build con il consueto avviso sulla dimensione del bundle; nessuna dichiarazione di alpha ufficiale completa.

## 29 novembre 2026 — Preparazione della versione per GitHub

Raccolti codice, fonti e asset locali per il push su `main`. Rimossi i marcatori di conflitto residui da README e `.gitignore`, conservando le istruzioni del progetto e degli helper Python. Esclusi output generati e temporanei. Aggiornati due controlli browser obsoleti: archivio originale distinto dal catalogo Ale_beta e nome pubblico Tom Beta.

Verifiche eseguite: build finale (include typecheck), 285/285 test Node e due controlli Python diretti superati; simulatore con 10 sessioni, 3 giocatori e seed 42: 414 turni, 2.545 comandi, 414 sfide, zero errori, 10 vittorie a cinque Gemme. Browser: 19 casi superati nella prima esecuzione; i due casi falliti per aspettative obsolete sono stati corretti e ripetuti con successo (2/2, exit 0 fuori sandbox). La chiusura della prima esecuzione era rimasta bloccata in sandbox; non si dichiara una suite completa finale in un'unica esecuzione. Nessuna nuova attestazione di alpha completa o deployment.

## tom- no manufatti

Nuova modalità nel menu iniziale con le regole di Tom Beta. Il mazzo Evocazioni esclude Mazmurello, Lenghelo, Imp, Leprechaun e Vodnik. Il mazzo Tributo esclude tutti i 12 Manufatti. Restano 55 identità Demone e 61 carte Tributo. Build, 79 test mirati e prova browser di creazione e avvio superati.

## 29 novembre 2026 — Selezione della modalità

Il cambio di modalità aggiorna subito le tre carte ispezionabili in anteprima e il riepilogo di mazzo e regole. «Come si gioca» mostra le informazioni della modalità selezionata. Verificati la build e il cambio da Tom Beta al Tavolo manuale fino all’avvio della partita in solitario.

La modalità con le carte dell’autore si chiama «Tom Beta» nel menu iniziale. Build verificata.

Il menu identifica ogni modalità tramite il preset di gioco e mostra separatamente la composizione del mazzo e le regole applicate. Verificati la build e il percorso browser dalla selezione alla partita in solitario.

Il menu Modalità in home collega la creazione ai preset Partita automatica e Tavolo manuale. La descrizione aggiornata al cambio espone copie del mazzo Evocazioni, partecipanti e comandi manuali. Verificati typecheck e build con `npm run build -- --configLoader runner`, più i due percorsi browser di partita automatica e tavolo manuale solitario.

## 10 ottobre 2026 — EL COCO aggiornato

Il testo prevalente di EL COCO è ora: a inizio turno, se è attivo, il proprietario sceglie se tenerlo scartando una carta dalla propria mano oppure rimetterlo nel Limbo. Sono state eliminate la pescata, il secondo scarto e la precedente destinazione nel mazzo Evocazioni. Senza carte in mano non è possibile scegliere di tenerlo. La finestra privata mostra i comandi espliciti «Tienilo e scarta» e «Mandalo nel Limbo».

Fonte: [conferma EL COCO del 10 ottobre](sources/author-el-coco-confirmation-2026-10-10.json), che sostituisce la conferma del 28 settembre.

Verifiche effettive: typecheck e build superati; 266/266 test superati; 10 simulazioni con 3 Magisti e seed 42 concluse con 368 sfide, 0 errori e 10 vittorie a cinque Gemme.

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

## 28 settembre 2026 — Necronomicon automatizzato

Necronomicon è il settimo Manufatto automatizzato. Quando il proprietario partecipa a una sfida che supera la finestra di reazione ed entra in preparazione, tutte le carte bloccate nelle sue Pile vengono risvegliate. L'evento pubblico indica quanti Demoni sono stati risvegliati. La prima parte del testo è già soddisfatta dalla regola generale della preparazione: le sostituzioni dei propri Demoni non consumano azioni e non attivano effetti Entrata.

Verifiche effettive: typecheck e build di produzione superati; 239/239 test superati; 10 simulazioni con 3 Magisti e seed 42 concluse con 329 sfide, 0 errori e 10 vittorie a cinque Gemme.

## 28 settembre 2026 — X rossa sulle Pile bloccate

Le carte e le Pile bloccate mostrano una grande X rossa sopra l'illustrazione. L'indicatore appare sulle proprie Pile, sulle Pile avversarie e nelle finestre di ispezione delle carte; non intercetta clic e si affianca all'etichetta testuale BLOCCATO.

Verifiche effettive: typecheck e build di produzione superati; 6/6 test del renderer delle carte superati.

## 28 settembre 2026 — Gestione completa del blocco

«Blocca un Demone» e «blocca una Pila» ora indicano la stessa operazione: viene bloccata tutta la Pila che contiene il Demone indicato. MEDUSA e BADALISCHIO aprono una scelta privata fra le Pile valide; Karma blocca la Pila del Demone intercettato; SAMAEL blocca la propria Pila; BELFAGOR blocca le Pile proprie e del Demone entrato. BAKU sceglie una Pila che contiene almeno un Demone bloccato, la sblocca interamente e guadagna il livello stampato del Demone attivo.

Ogni Demone appena bloccato genera separatamente la reazione facoltativa di LEVIATANO. Un Demone bloccato vale zero stelle e non può usare effetti; tutti i blocchi terminano automaticamente a fine turno senza azioni. Fonte: [conferma sull'equivalenza fra Demone e Pila](sources/author-block-pile-confirmation-2026-09-28.json).

Verifiche effettive: typecheck e build superati; 237/237 test superati; 10 simulazioni con 3 Magisti e seed 42 concluse con 329 sfide, 0 errori e 10 vittorie a cinque Gemme.

## 28 settembre 2026 ? Limite mano confermato a 6

Il limite condiviso della mano passa da 20 carte tecniche a **6 carte confermate**. La regola ? applicata da pesca, effetti Demone, recuperi dagli scarti, furti, trasferimenti, Fato e poste delle sfide. Le azioni che richiedono una pescata non vengono offerte a mano piena; quando una carta viene prima scartata, la pescata obbligatoria pu? usare lo spazio appena liberato. Fonte: [conferma limite mano](sources/author-hand-limit-confirmation-2026-09-28.json).

Verifiche effettive: typecheck e build superati; 93/93 test mirati di motore, sfide ed effetti autore superati; 10 simulazioni con 3 Magisti e seed 42 concluse con 329 sfide, 0 errori e 10 vittorie a cinque Gemme.

## 28 settembre 2026 ? ?Puro elemento? confermato

Per Glasyabo, ?puro elemento? indica una carta della categoria Elemento. Magie, Spostastelle e Manufatti non soddisfano la condizione. Sono rimosse le precedenti restrizioni tecniche sul singolo simbolo e sull?Etere. L?audit passa a 46 implementazioni dirette, 14 con riserva e 0 bloccate. Fonte: [conferma puro elemento](sources/author-pure-element-confirmation-2026-09-28.json).

## 28 settembre 2026 ? Chiarimenti conclusivi sugli ultimi Demoni

Akerbeltz presenta ora cinque scelte esplicite: 2 o 1 antiorario, nessuna rotazione, 1 o 2 orario. Behemoth presenta 1 antiorario, nessuna rotazione o 1 orario. Belfagor usa la priorit? circolare, pu? reagire facoltativamente anche ai propri ingressi e una reazione accettata chiude quella Entrata. Bunjip e Samael sono confermati. Euridice attiva l?effetto Entrata del Demone inserito e la precisazione appare tra parentesi sulla carta. Leprechaun conserva la copia del Manufatto finch? lascia la Cerchia. Lucifero distingue i nomi propri, riferiti alla carta copiata, dai riferimenti generici, applicati a Lucifero e alla sua Pila/Cerchia. Krampus permette di fermarsi dopo un LV1, colloca entrambi nella stessa Pila e rivela lo stesso numero di carte senza superare cinque carte scoperte.

Fonte: [conferme finali Demoni](sources/author-final-demon-clarifications-2026-09-28.json). Verifica corrente: typecheck, build e 44/44 test mirati superati; 10 simulazioni con 3 Magisti e seed 42 concluse con 318 sfide, 0 errori e 10 vittorie a cinque Gemme.

## 28 settembre 2026 ? Tutti i 60 effetti Demone automatizzati

Automatizzati gli ultimi undici Demoni: KRAMPUS sceglie fino a due LV1 dal Limbo; LEPRECHAUN entra forzatamente e copia un Manufatto attivo; BUNJIP sostituisce un Demone attivo; SAMAEL scambia due Demoni dello stesso elemento in Cerchie diverse e blocca la propria Pila; LUCIFERO libera un Demone sottostante e usa un effetto Entrata scelto; JINN entra nel Limbo e sceglie fra recupero di uno Spostastelle e pesca; AKERBELTZ offre la rotazione del Boss dopo una Magia; EURIDICE concatena Magia, Demone attivo e Demone compatibile nel Limbo; BEHEMOTH offre la rotazione prima della sfida; BELFAGOR pu? bloccare un Demone appena entrato e annullarne l?Entrata. EL COCO, secondo la nuova conferma, a inizio turno sceglie fra pescare una carta e scartarne due oppure tornare rimescolato nel mazzo Evocazioni.

Le scelte sono private e riprendibili. Per AKERBELTZ la rotazione usa il senso orario gi? adottato dal motore; per BUNJIP l?effetto Entrata si attiva quando il sostituto diventa attivo nella Cerchia del proprietario. L?audit corrente conta 45 implementazioni dirette, 15 implementazioni con riserva e zero effetti neutrali.

Verifiche effettive: typecheck superato; build produzione superata; 44/44 test mirati di audit e motore superati; 10 simulazioni con 3 Magisti e seed 42 concluse con 342 sfide, 0 errori e 10 vittorie a cinque Gemme.

## 28 settembre 2026 ? Blocco Demoni e quattro effetti

Il blocco ora azzera le stelle del Demone, impedisce tutti i suoi effetti e termina automaticamente a fine turno senza consumare azioni. La regola vale anche per il blocco causato da Karma. MEDUSA e BADALISCHIO aprono la scelta privata di un Demone attivo da bloccare; BAKU sceglie un Demone bloccato, lo sblocca e riceve le sue stelle stampate; LEVIATANO propone la propria pescata facoltativa dopo ogni blocco. L?audit passa a 49 effetti automatizzati e 11 neutrali.

Verifiche effettive: typecheck e build produzione superati; 2/2 test mirati superati; 10 simulazioni con 3 Magisti e seed 42 concluse con 0 errori e 10 vittorie a cinque Gemme.

# Cronologia dell'incremento

## 27 settembre 2026 — WINDIGO, KAPPA e ZIN

Automatizzati altri tre testi completi. WINDIGO sceglie e libera un Demone sotto di sé e aggiunge permanentemente il suo livello stampato, poiché il testo non indica una scadenza. KAPPA pesca e rivela un Tributo e, quando include Acqua, apre la scelta di un Demone attivo stampato LV1 da liberare. ZIN viene spostato nel Limbo invece di restare nella Pila e mostra privatamente le sole carte Elemento recuperabili dagli scarti.

L’audit passa a **45 effetti Demone automatizzati** e **15 neutrali**. Gli altri testi restano neutrali dove mancano durata, direzione, stato di Pila o regole dello scambio.

Verifiche eseguite: typecheck e build, **1/1 test mirato** sui tre flussi e **10 simulazioni** con 338 sfide, zero errori e 10 vittorie a cinque Gemme.

## 27 settembre 2026 — Correzione di RAKTABIJA

Raktabija non viene prima tolto dalla Cerchia. Quando dovrebbe essere liberato, il proprietario riceve una domanda privata: accettando sceglie una carta dalla propria mano da scartare e Raktabija resta nella posizione corrente; rifiutando, oppure senza carte in mano, la liberazione originale procede normalmente.

La sostituzione è collegata alle liberazioni prodotte dagli effetti, ai costi di Tifone e Belzebù e alle perdite di Demoni nelle sfide. Nelle sfide lo scarto sostitutivo soddisfa la perdita prevista senza aggiungere Raktabija ai Demoni rimossi.

La conferma è conservata in `docs/sources/author-raktabija-confirmation-2026-09-27.json`. L’audit passa a **42 effetti Demone automatizzati** e **18 neutrali**.

Verifiche eseguite: typecheck e build, **1/1 regressione mirata** su accettazione e rifiuto e **10 simulazioni** con 338 sfide, zero errori e 10 vittorie a cinque Gemme.

## 27 settembre 2026 — MAMMON, KRAKEN e BANSHEE

MAMMON, KRAKEN e BANSHEE condividono ora la finestra privata e riprendibile di pescata facoltativa. MAMMON reagisce a ogni Magia usata; KRAKEN a ogni singolo evento in cui un Magista prende una o più carte dagli scarti; BANSHEE a ogni singolo evento di furto dalla mano. Più possessori ricevono la scelta in ordine circolare a partire dal Magista successivo a quello che ha prodotto l’evento. Mano piena e mazzo Tributi esaurito impediscono l’apertura della scelta.

KRAKEN considera soddisfatta la condizione Acqua dalla propria carta nella Pila. Raktabija resta separato: il suo testo richiede scarto e ritorno nella Cerchia dopo la liberazione, non una pescata facoltativa.

La richiesta è conservata in `docs/sources/author-passive-draw-confirmation-2026-09-27.json`. L’audit passa a **41 effetti Demone automatizzati** e **19 neutrali**.

Verifiche eseguite: typecheck e build, **3/3 test mirati** e **10 simulazioni** con 338 sfide, zero errori e 10 vittorie a cinque Gemme.

## 27 settembre 2026 — ARPIA, BELZEBU e LILITH

La conferma autore è conservata in `docs/sources/author-demon-confirmations-2026-09-27.json`. I 12 Manufatti restano nel mazzo Tributi corrente da 73 carte.

ARPIA mostra privatamente i Demoni LV1 del Limbo e mette quello scelto sotto di sé. La scelta registra la quantità del Limbo prima del prelievo: con almeno cinque carte non rivela sostituzioni; sotto cinque usa la procedura ordinaria di rivelazione fino al limite raggiungibile senza una scelta annidata.

BELZEBU risolve in tre passaggi: libera un Demone sotto la propria carta, sceglie un Magista avversario e vede soltanto nel proprio pannello la mano bersaglio, quindi ruba la carta scelta. LILITH non paga Tributi aggiuntivi: scarta una carta Tributo che include Aria, sceglie un avversario, uno dei Demoni della sua Cerchia e uno Slot disponibile della propria Cerchia. Lo spostamento non è un’evocazione e non attiva effetti Entrata.

Il selettore Magista → Demone → Slot è riutilizzabile per altri effetti; le conseguenze restano specifiche della carta. L’audit passa a **38 effetti Demone automatizzati** e **22 neutrali**.

Verifiche eseguite: `npm run typecheck`, `npm run build`, **5/5 test mirati** su catalogo, mazzo ed effetti e **10 simulazioni** con 338 sfide, zero errori e 10 vittorie a cinque Gemme.

## 26 settembre 2026 — ECHIDNA

ECHIDNA apre una scelta privata in due passaggi: prima il Magista sceglie una propria Cerchia/Pila che contiene almeno un Demone stampato LV1 non attivo, poi sceglie il Demone valido al suo interno. Il Demone sale in cima e attiva il proprio effetto Entrata. Dopo la prima risoluzione il Magista può terminare oppure scegliere una seconda Pila diversa. Non è possibile scegliere due volte la stessa Pila né superare due scelte. Gli effetti Entrata riattivati conservano la finestra di Karma istantaneo.

La conferma è conservata in `docs/sources/author-echidna-confirmation-2026-09-26.json`; l’audit passa a **35 effetti Demone automatizzati** e **25 neutrali**.

Verifiche eseguite: build/typecheck; suite completa **226/226** prima dell’aggiunta della regressione UI; **2/2 test Echidna mirati** sul motore e sui due pannelli; **10 simulazioni** con 342 sfide, zero errori e 10 vittorie a cinque Gemme.

## 26 settembre 2026 — Pergamena, Pergamagia e Magia

Confermata l’equivalenza dei tre termini, registrata in `docs/sources/author-magic-terminology-confirmation-2026-09-26.json`. GUAEKO è ora attivo: rivela le prime tre carte del mazzo Tributo, conserva in mano soltanto quelle della categoria Magia e scarta le altre. MAMMON usa quindi come innesco futuro ogni Magia giocata; per AKERBELTZ resta aperta soltanto la direzione della rotazione del Boss.

L’audit passa a **34 effetti Demone automatizzati** e **26 neutrali**.

Verifiche eseguite: build/typecheck, **225/225 test** e **10 simulazioni** con 342 sfide, zero errori e 10 vittorie a cinque Gemme.

## 26 settembre 2026 — Pazuzu: furto casuale e restituzione privata

La [conferma autore](sources/author-pazuzu-confirmation-2026-09-26.json) abilita Pazuzu: conta i Demoni Aria della propria Pila incluso sé stesso, fa scegliere il Magista bersaglio, ruba X carte casuali e mostra tutta la mano aggiornata per scegliere quale carta restituire allo stesso Magista. Scelte private e riprendibili, RNG condiviso riproducibile, nessuna azione aggiuntiva. Le carte già possedute sono restituibili; con meno di X carte nel bersaglio si trasferiscono quelle disponibili, senza bersagli l'effetto termina. Il furto non viene ridotto dal limite tecnico di pesca.

Verifiche eseguite: `npm run typecheck`, `npm run build`, `npm test` (**224/224**), test browser del catalogo `npm run test:browser -- tests/author-demons-browser.spec.ts` (**1/1**), simulatore `--sessions 10 --players 3 --seed 42` (**10 sessioni, 351 sfide, 0 errori**). Le regressioni Pazuzu coprono conteggio, esclusione delle altre pile, furto riproducibile, restituzione di carte vecchie o rubate, privacy, rendering dei comandi, ripresa dello stato e rifiuto di carte non possedute. La suite browser completa non è stata rieseguita.


## 25 settembre 2026 — Entrata forzata dei Demoni rivelati

VODNIK, MAZMURELLO, LEPRECHAUN, IMP e LENGHELO rispettano ora la condizione stampata “se riveli questa carta aggiungila alla tua Cerchia”. La rivelazione apre una scelta privata dello Slot, inserisce il Demone, applica il suo effetto Entrata e prosegue il rabbocco del Limbo. Se tutte le Pile sono alla capienza massima, la carta resta nel Limbo.

ORA conserva la priorità sulla carta appena rivelata: se il Magista rifiuta la sostituzione, si applica subito l’ingresso forzato. Verifiche eseguite: build/typecheck, **221/221 test** e **10 simulazioni** con 351 sfide, zero errori e 10 vittorie.

## 25 settembre 2026 — Scambio filtrato di Boto e Babi

BOTO COR DE ROSA e BABI sono ora giocabili. L’Azione apre una finestra privata sul mazzo Evocazioni filtrata rispettivamente ai Demoni Acqua e Fuoco. La carta scelta sostituisce BOTO o BABI come cima attiva della stessa Pila; la carta uscente prende il posto esatto della scelta nel mazzo. Lo scambio non attiva effetti Entrata, assenti dal testo corrente.

La conferma è conservata in `docs/sources/author-demon-swap-confirmation-2026-09-25.json`; l’audit passa a **29 effetti Demone automatizzati** e **31 neutrali**.

## 25 settembre 2026 — Finestra filtrata per gli scarti

La nuova scelta privata dagli scarti elenca soltanto le carte che soddisfano le specifiche dell’effetto. VODNIK, dopo aver rivelato Acqua, mostra esclusivamente i Manufatti e gioca direttamente quello scelto, sostituendo l’eventuale Manufatto attivo. GLASYABO, dopo una Risorsa puro elemento, mostra esclusivamente le Magie e porta in mano quella scelta. Gli altri giocatori non ricevono contenuto o opzioni della finestra.

Confermata esplicitamente la sostituzione generale dei Manufatti: quando VODNIK gioca quello scelto, l’eventuale Manufatto già attivo viene spostato negli scarti.

La conferma è conservata in `docs/sources/author-discard-choice-confirmation-2026-09-25.json`. L’audit passa a **27 effetti Demone automatizzati** e **33 neutrali**; per VODNIK resta esplicita la riserva sull’entrata automatica alla rivelazione, mentre per GLASYABO “puro elemento” è trattato come un solo elemento stampato diverso da Etere.

Verifiche eseguite: build con typecheck superata (solo avviso Vite oltre 500 kB), **219/219 test** e **10 simulazioni** con 336 sfide, zero errori e 10 vittorie a cinque Gemme.

## 25 settembre 2026 — Altri cinque effetti Demone giocabili

Resi eseguibili NUE, ZIZ, AMMIT, TIFONE e TENGU. NUE rivela la Risorsa pescata e, con Aria, propone il bersaglio del furto casuale. ZIZ trasferisce due carte casuali e tenta la pesca compensativa. AMMIT passa al Magista scelto la decisione su quale proprio Demone attivo liberare. TIFONE risolve in due passaggi la liberazione dalla propria Pila e quella del Demone attivo scelto. TENGU usa finalmente il flusso già presente per liberarsi e aggiungere dal Limbo un Demone Aria allo Slot selezionato.

L’audit passa a **25 effetti Demone automatizzati** e **35 neutrali**. Le riduzioni dovute a mazzo, mano bersaglio o limite mano sono dichiarate per NUE e ZIZ; gli altri testi privi di regole necessarie restano neutrali.

Verifiche eseguite: build con typecheck superata (solo avviso Vite oltre 500 kB), **217/217 test** e **10 simulazioni** con 330 sfide, zero errori e 10 vittorie a cinque Gemme.

## 25 settembre 2026 — Yowie e audit dei Demoni Terra

Verificati i dodici Demoni Terra. Jakalope, Kukegen, Kotobuki e Belleth erano già automatizzati; aggiunto Yowie. La sua Azione rende fino a fine turno ogni carta Tributo che include Terra valida come jolly per il requisito elementale, mantenendo invariato il valore della carta. Il server valida lo stesso pagamento mostrato dal client, i bot ricevono lo stato filtrato e il beneficio termina al cambio turno.

Gli altri sette effetti Terra restano neutrali perché richiedono decisioni non contenute nella fonte: Entrata dopo scambio per Euridice; destinazione dell’entrata automatica e scelta dei Manufatti per Lenghelo; definizione di Pergamena e direzione per Akerbeltz; durata/sblocco per Badalischio; ordine e facoltatività delle scelte per Echidna; direzione di rotazione per Behemoth; priorità e blocco/sblocco per Belfagor.

Verifiche eseguite: build con typecheck superata, **217/217 test**, test browser mirato della partita autore **1/1**, **10 simulazioni** con 315 sfide, zero errori e 10 vittorie. `git diff --check` superato con soli avvisi sulle convenzioni LF/CRLF.

## 25 settembre 2026 — Sei effetti Manufatto automatizzati

Ai due Manufatti già attivi si aggiungono Bacchetta magica, Sfera di cristallo, Kit Goetia del Magista e Distributore di caramelle. Bacchetta porta passivamente a 2 stelle ciascun Demone attivo stampato LV 1. Sfera, usabile una volta nel turno prima di svolgere azioni, mostra privatamente le prime due carte Tributo e ne sceglie l’ordine senza consumare azioni. Kit ignora una volta per turno il requisito elementale di un’evocazione e si considera usato soltanto quando il pagamento non sarebbe già valido. Distributore riduce di uno sia il costo totale sia il minimo elementale, senza scendere sotto zero.

Specchio nero, Necronomicon, Abadir, Amuleto protettivo, L’unto e Succo di demone restano neutrali perché richiedono finestre di reazione generali, regole di sostituzione o le meccaniche non definite di addormentamento, risveglio e liberazione. Nessun effetto parziale è stato presentato come completo.

Verifiche eseguite: build con typecheck superata (solo avviso Vite oltre 500 kB), **215/215 test**, **18/18 test browser** e **10 simulazioni** con 321 sfide, zero errori e 10 vittorie a cinque Gemme. I test mirati coprono privacy e riordino della Sfera, bonus della Bacchetta, riduzione totale/elementale del Distributore, consumo del Kit e i due Manufatti già attivi.

## 24 settembre 2026 — Correzioni alla giocabilità delle Magie

Su conferma dell’autore mantenuti i testi della lista Tributo del 20 settembre. Illuminazione propone ora esclusivamente effetti A o P: gli effetti Entrata non sono più copiabili e i comandi contraffatti vengono respinti senza spendere carte o azioni. Aggiunta una regressione dedicata; conservata la prova dell’attivazione immediata di un effetto A copiato.

Le opzioni Magia mostrano lo Slot di destinazione di Psicacogia e i nomi delle carte effettivamente scartate, distinguendo pagamenti con lo stesso valore. Ogni scheda Magia spiega il momento d’uso, incluse le reazioni proposte dal gioco. Tutti i dieci effetti sono disponibili: Richiamo magico usa l’effetto provvisorio confermato il 24 settembre, scopre il Boss, lo ruota di una posizione e aggiunge 2 stelle al totale del Magista fino a fine turno. Nessuna nuova regola introdotta per le decisioni ancora aperte (Etere/Bididi e Entrata/Psicacogia).

Verifiche eseguite: build con typecheck superata (avviso Vite oltre 500 kB), **208/208 test**, **2/2 browser** catalogo e tavolo manuale, quindi **1/1 catalogo** ripetuto sulle indicazioni finali, **10 simulazioni**, 344 sfide, zero errori e 10 vittorie a cinque Gemme. Suite browser completa e npm ci non rieseguiti; nessun server di gioco preesistente riavviato.

## 24 settembre 2026 — Boss leggibile per Magista e Spostastelle da 10 secondi

Il pentagono mostra il valore rivolto al Magista di turno, oppure allo sfidante per tutta la sfida Boss, anche durante una reazione avversaria. Freccia, colore, valore centrale e selezione condividono questo riferimento. I simboli degli elementi restano fermi mentre ruotano i valori; il riepilogo indica il valore corrente contro ciascun elemento. Il calcolo del lato è condiviso con il motore, preservando le fixture tecniche.

Ogni scelta di rotazione mostra prima del clic il valore di base precedente e successivo contro lo sfidante. La rotazione aggiorna il pentagono e lascia un riepilogo numerico. Il confronto indica stelle correnti e soglia da superare, dichiarando quando non include ancora i modificatori di sfida. Boss coperti restano senza nome e valori pubblici. La finestra facoltativa Spostastelle dura ora **10 secondi** di tempo di gioco, con le pause di presentazione/disconnessione invariate.

Verifiche eseguite: `npm run typecheck`, `npm run build`, `npm test` (**207/207**), `npm run test:browser -- tests/boss-ui-browser.spec.ts tests/challenge-browser.spec.ts` (**5/5**) e `npm run simulate -- --sessions 10 --players 3 --seed 42` (**344 sfide, zero errori, 10 vittorie a cinque Gemme**). Ispezionati gli screenshot a 1440 e 390 px. Il primo giro ha rilevato aspettative da aggiornare per testo e timer e un errore nel test di riconnessione; quest'ultimo è passato nella ripetizione completa senza modifiche a quel test o alla relativa logica. Build riuscita con avviso Vite sulla dimensione del bundle. Suite browser completa e `npm ci` non rieseguiti.


## 24 settembre 2026 — Preparazione dell'effetto Azione di TENGU

Individuata la causa dell'assenza dell'attivazione: TENGU è ancora associato all'effetto neutrale. L'autore ha confermato il ritorno in fondo al mazzo Evocazioni, registrato in [author-tengu-confirmations-2026-09-24.json](sources/author-tengu-confirmations-2026-09-24.json). Preparati selezione privata di un Demone Aria e di uno Slot disponibile, presentazione della scelta e helper di liberazione condiviso con le sfide; conservata l'eccezione di KUKEGEN. Typecheck e compilazione superati, 39/39 test mirati superati.

**Incompleto:** manca ancora la risposta alla domanda sull'attivazione Entrata del Demone aggiunto. Risoluzione completa, abilitazione nel catalogo, audit e prova browser restano da completare; TENGU non è stato dichiarato eseguibile. Il server della partita precedente non è stato riavviato.

## 23 settembre 2026 — Simbolo Tributo e Hocus Pocus sostituita dall'autore

Sostituita la scritta TRIBUTO sulle nove Magie preesistenti con il simbolo originale `ASSETS/SIMBOLO TRIBUTO.svg.svg`. Acquisito il PNG Hocus Pocus aggiornato direttamente dall'autore, conservato come fonte e copiato senza ridimensionamenti o sovrapposizioni; lo script ora preserva questa versione e segnala ulteriori modifiche prima di sovrascriverla. Aggiornati hash e provenienza. Verifiche: 9/9 simboli originali incorporati, 9/9 illustrazioni identiche, Hocus identica fra fonte/pubblico/build; build con typecheck, 29/29 test mirati e 1/1 test browser superati. Nessuna modifica alle regole. Dettagli in [MAGIC_IMAGES_2026-09-23.md](MAGIC_IMAGES_2026-09-23.md).

## 23 settembre 2026 — Immagini Magie con simboli originali

Collegate alle dieci Magie correnti le immagini con Tributo 2 Etere, pentagoni −2 dell'elemento previsto e timing corretti. I simboli sono incorporati direttamente dai PNG originali di `materiale/55 X ELEMENTI/ASSETS`, come richiesto dall'autore. Conservati i nove disegni esistenti, con identità dei pixel dell'illustrazione verificata; creata Hocus Pocus tramite imagegen dopo autorizzazione esplicita, applicando poi gli stessi simboli originali. L'immagine storica `1,2,3... Stella!` resta fuori dai mazzi. Fonti, script, hash, prompt Hocus e limiti in [MAGIC_IMAGES_2026-09-23.md](MAGIC_IMAGES_2026-09-23.md). Verifiche: dieci PNG ispezionati, 201/201 test, build con typecheck e `git diff --check`; browser 16/17 iniziali e 1/1 per il catalogo dopo l'adeguamento del test alla nuova immagine Hocus, con caricamento delle dieci Magie e zoom desktop/mobile controllati. Avviato il server aggiornato su 2567: health conferma 73 Tributi e 10 Magie, Hocus Pocus lasciata visibile nel browser dell'app. Nessun effetto o quantità modificato.

## 20 settembre 2026 — Verifica completa delle schede Tributo

Su richiesta dell'autore ripetuto il tentativo di avviare il secondo server: il controllo automatico lo ha nuovamente respinto senza dettagliare il motivo. Il server preesistente serve comunque i file aggiornati dell'interfaccia. Nel browser dell'app aperte tutte le 59 schede correnti su desktop e tutte le 59 su mobile, verificando caricamento, ingombri del testo, pentagono e assenza di overflow orizzontale. Le quantità sommano a 73, con 26 immagini Elemento e 33 facce costruite dai testi correnti; nessun asset mancante. Aperte inoltre tutte le 60 immagini principali dell'archivio: nessuna mancante e nessun errore JavaScript rilevato. Catalogo lasciato visibile nell'app. Nessuna modifica alle regole, ai PNG o ai testi delle carte; controlli applicativi precedenti non rieseguiti. Il processo di gioco preesistente necessita ancora del riavvio per acquisire il nuovo mazzo in memoria.

## 20 settembre 2026 — Carte Tributo dal foglio rifornimenti

Importate le 73 righe della nuova lista: 36 Elementi, 10 Magie, 15 Spostastelle e 12 Manufatti, con quantità preservate nei due preset pubblici. Integrate le 26 immagini Elemento già disponibili; presentazione dei Tributi con testo aggiornata dai campi del workbook. Collegati pagamenti Mix e valori di tutte le categorie, modificatori Gemma sul totale, direzioni/rifiuti/deviazioni, Stoppastella e Hocus Pocus limitato alle proprie pile. Aggiornati Psicacogia, permanenza del blocco di Karma e valori/Sfide dei Manufatti. Fonti, conferme e limiti in [TRIBUTE_UPDATE_2026-09-20.md](TRIBUTE_UPDATE_2026-09-20.md). Verifiche effettive: typecheck, 201/201 test automatici, 17/17 test browser, build e dieci partite simulate senza errori, tutte concluse a cinque Gemme. Verificate le immagini in desktop/mobile e corretto lo zoom su schermi stretti. Il secondo server di anteprima non è stato avviato: il controllo automatico ha respinto il comando senza dettagliare il motivo; il processo preesistente sulla porta 2567 resta al catalogo caricato prima delle modifiche.

Le voci seguenti conservano le decisioni e i risultati al momento di ciascun incremento. Dal nuovo Addendum 1 sono superate le precedenti esclusioni generali delle sfide e del pentagono; la nuova fase è registrata in fondo, senza riscrivere i risultati storici.

## 20 settembre 2026 — Inventario per le nuove immagini Elemento

Registrata in `NEW_ELEMENT_IMAGES_2026-09-20.md` la richiesta di 36 righe di carte Elemento. Il confronto documentale e visivo ha individuato cinque PNG già corrispondenti, che coprono sei righe richieste. L'autore ha successivamente confermato il percorso letterale `C:/Users/tomma/Desktop/demo/_due/materiale/nuovi elementi` e che ciascuna mix vale tre Tributi di un solo elemento a scelta: accorpate le quattro coppie equivalenti.

Create una per volta con imagegen integrato e consegnate **21 nuove immagini**: sette a elemento singolo, otto mix e sei Jolly. La Sfida compare nel piccolo pentagono; le mix mostrano due gruppi da tre simboli separati da `OPPURE`. Conservati gli originali; le cinque immagini già esistenti sono referenziate nell'elenco, non rigenerate. Consegnati anche elenco CSV, manifest e prompt completi.

Verifiche effettive: controllo visivo di tutti i PNG finali, 21 file decodificabili, campioni di sfondo bianco opaco, copie SHA-256 identiche agli output finali e copertura delle 36 righe con 26 immagini uniche. Corretti in generazione uno sfondo trasparente e il simbolo Terra del Jolly. Conservate le dimensioni native da 1061–1062×1482–1483 pixel. Nessuna regola o asset pubblico modificato; nessun test applicativo eseguito.

## 20 settembre 2026 — Spostastelle gratuiti nelle sfide

La conferma dell'autore stabilisce che gli Spostastelle possono essere usati sia durante una sfida Boss sia durante una sfida tra Magisti e che il loro uso non consuma azioni. La conferma successiva stabilisce esplicitamente che dichiarare una sfida a un Magista costa invece 1 azione. Il motore già separava correttamente l'intervento Spostastelle dal costo della dichiarazione; sono stati aggiunti controlli espliciti per entrambe le sfide e l'interfaccia ora mostra `1 azione` sul comando di dichiarazione del duello e `0 azioni` sui comandi Spostastelle.

Verifiche effettive: **typecheck superato**, **65/65 test mirati delle sfide e delle interazioni autore**, **191/191 test automatici complessivi** e **build Vite riuscita**. Bundle 538,84 kB (120,91 kB gzip), con il solo avviso informativo oltre 500 kB.

## 20 settembre 2026 — Inventario dei piccoli pentagoni

Aggiunto [l'elenco completo dei piccoli simboli superiori](TRIANGOLI_CARTE.md) per le 90 carte Tributo storiche e i due nuovi Manufatti. L'inventario distingue i pentagoni superiori dai Tributi inferiori, trascrive entrambe le alternative di Manufatti e Magie, registra l'assenza del simbolo su tutti gli Spostastelle e conserva separatamente modificatori numerici, X, protezioni gialle e formule per Gemma non ancora definite. Verifica documentale e visiva effettuata sui PNG; nessuna regola di gioco è stata modificata e non è stata rieseguita la suite applicativa.

## 20 settembre 2026 — Permanenza e sostituzione dei Manufatti

La conferma dell'autore stabilisce che i Manufatti si giocano dalla mano e restano attivi senza scadenza di turno finché vengono sostituiti o distrutti da un effetto. Il motore consente quindi di giocare un nuovo Manufatto anche con lo Slot già occupato: il precedente viene spostato negli scarti e il nuovo diventa immediatamente quello attivo. Giocare il Manufatto conserva il costo tecnico già adottato di zero azioni; l'eventuale effetto **A** continua invece a costare un'azione e a poter essere usato una sola volta per turno.

Allineati inoltre inventario manuale, metadati del simulatore, health check e provenienza dei dieci PNG storici alla cartella corrente `materiale/12 X MANUFATTI`. Verifiche effettive: **typecheck superato**, **5/5 test Manufatti**, **191/191 test automatici complessivi** e **build Vite riuscita**. Bundle 538,81 kB (120,90 kB gzip), con il solo avviso informativo oltre 500 kB.

## 19 settembre 2026 — Nove Magie automatizzate e ANEMOS

Le 10 Magie originali sono ora carte del mazzo Tributi in `author-playtest` e `author-manual`, con testo e PNG originali. Per conferma esplicita dell’autore, **Abracadabra** e **Psicacogia** sono trattate come **A** nonostante l’icona P conservata nella fonte: le Magie A si giocano dalla mano, consumano un’azione e vengono scartate; le P si giocano soltanto nella finestra stampata e vengono scartate.

Sono automatizzate **Bididi Bodidi Bu!**, **Pranayama**, **Abracadabra**, **Karma istantaneo**, **Psicacogia**, **Illuminazione**, **Geomanzia**, **1,2,3... Stella!** e **Venerare altri**. Quando un avversario sceglie Pesca, Pranayama presenta al possessore una domanda privata sì/no; accettando, la Magia viene scartata e le prime due carte appaiono soltanto a lui. La carta scelta resta al possessore e l’altra va al pescatore, sostituendo interamente la pescata normale. Con più possessori, la priorità procede in senso orario finché uno accetta o tutti rifiutano. Bididi valida il requisito Aria, trasferisce una Gemma e sparisce dalle azioni legali quando porterebbe il giocatore alla quinta Gemma. Abracadabra scambia le mani e conserva privata e riprendibile la scelta della carta da restituire. Psicacogia non richiede alcuno scarto: sposta un Demone dal Limbo senza costo e rabbocca il Limbo. Geomanzia ruota il Boss di due posizioni e blocca gli Spostastelle per quella sfida. 1,2,3... Stella! apre una risposta privata annidata: lo Spostastelle viene scartato all’attivazione e, se la Magia è accettata, il suo effetto viene annullato; altrimenti si risolve normalmente. Venerare altri rimescola e copre il mazzo Boss e conclude la sfida come interrotta.

Il testo corrente di **Karma istantaneo** è: “Quando un Magista prova ad attivare l’effetto di un suo demone, previenine l'attivazione e blocca quel demone.” La reazione viene proposta sugli effetti E, A e P innescati. Accettando, Karma viene scartata, l’effetto non si risolve e il Demone riceve lo stato bloccato: non può attivare altri effetti e i suoi passivi non si applicano; le stelle stampate restano invariate.

**Illuminazione** fa scegliere un proprio Demone e un altro Demone attivo in gioco. L’effetto della fonte si aggiunge all’effetto originale del bersaglio fino alla fine del turno. Se la fonte possiede un effetto A automatizzato, il bersaglio lo attiva immediatamente come parte della stessa Magia, senza consumare un’altra azione; l’effetto copiato può essere prevenuto da Karma.

Resta presente ma neutrale soltanto **Richiamo magico**, che dipende dal Famiglio non definito. Non è stata attivata soltanto una parte di Richiamo. Riserva dichiarata: Etere è accettato come jolly per il requisito Aria di Bididi, coerentemente con la regola di pagamento confermata; Psicacogia non attiva E perché il testo dice “sposta” e non “evoca”.

La nuova conferma dell’autore sostituisce il testo corrente di **ANEMOS** con “Un magista a tua scelta scarta una carta.” ANEMOS è un effetto E automatizzato in due passaggi: il proprietario sceglie un Magista con carte in mano, poi soltanto quel Magista vede la scelta privata e decide quale propria carta scartare. Se nessun Magista possiede carte, la sequenza termina senza scelta.

Verifiche effettive dopo Stella e la correzione di ANEMOS: **typecheck superato**, **38/38 test mirati finali** e **186/186 test automatici complessivi superati**, inclusi annullamento/rifiuto della reazione, privacy dell'interfaccia, scelta del Magista e scarto privato del bersaglio. **Build Vite riuscita**; resta il solo avviso informativo per il bundle da 535,87 kB (120,16 kB gzip). I due percorsi browser eseguiti prima di queste ultime aggiunte restano 2/2; la suite browser completa, `npm ci`, simulazioni estese, Docker e deployment non sono stati ripetuti.

## 19 settembre 2026 — Attivazione diretta dei Demoni Azione

Quando la cima di una Pila nella propria Cerchia espone una `activate` legale, l’intera carta è ora cliccabile e mostra `A · Attiva · 1 azione`. Il clic invia direttamente l’attivazione autoritativa. Dopo l’uso, la stessa copia mostra `A · Azione usata` e non può essere riattivata fino al turno successivo; il motore continua a consumare un’azione e a imporre il limite per singola copia anche in presenza di azioni extra. Le carte non attivabili conservano il normale clic di ispezione della Pila.

Verifiche effettive: **typecheck superato**, **53/53 test mirati di motore superati**, **7/7 scenari browser superati** (inclusi clic diretto, consumo dell’azione, blocco del secondo uso e regressione del tavolo manuale) e build Vite riuscita. Bundle 529,41 kB (118,48 kB gzip), con il solo avviso informativo oltre 500 kB.

## 19 settembre 2026 — Bot senza sfide ai Magisti

La policy di dichiarazione dei bot considera ora esclusivamente le sfide Boss: a difficoltà facile, media e difficile la probabilità che un bot inizi un duello contro un Magista è zero. I duelli restano legali per gli umani; un bot sfidato continua a gestire reazioni, preparazione, impegno delle carte e posta.

Verifiche effettive: **typecheck superato**, **18/18 test bot mirati** e **168/168 test automatici complessivi superati**. Build Vite riuscita; bundle 528,79 kB (118,25 kB gzip), con il solo avviso informativo oltre 500 kB. Dieci simulazioni seed 42 con tre bot hanno prodotto **249 turni, 1.294 comandi, 249 sfide Boss, zero duelli tra Magisti, zero errori e 10 vittorie a cinque Gemme**.

## 19 settembre 2026 — Aggiornamento del simbolo Etere

Il nuovo `materiale/55 X ELEMENTI/ASSETS/ETERE.png` sostituisce il precedente simbolo Etere nella presentazione delle carte. La copia pubblica byte-identica è servita come `/cards/components/element-etere-20260919.png` per invalidare la cache; manifest e audit registrano dimensioni 1046×1047 e SHA-256 `8bf1e3f7bac3b14913de60353c8089fc834e35f4fe65fadc30816721385f9245`. Nessuna regola, caratteristica o fonte testuale è stata modificata.

Verifiche effettive: copia Etere sorgente/pubblica byte-identica, **typecheck superato**, **5/5 test mirati di presentazione superati** e **build Vite riuscita**; bundle 528,79 kB (118,25 kB gzip), con il solo avviso informativo oltre 500 kB. Il verificatore documentale complessivo non ha raggiunto il controllo dei simboli perché si interrompe prima sulla fonte GDD esterna `esempi di carte/Demonicute_GDD_Living_Document_v0_1_2.docx`, già assente dal workspace; non viene quindi dichiarato superato.

## 19 settembre 2026 — Inventario completo delle carte Tributo

Aggiunto [l’elenco completo delle carte Tributo](TRIBUTE_CARDS.md): 90 righe ordinate per numero sorgente, ripartite in 10 Manufatti, 10 Magie, 15 Spostastelle e 55 Elementi. L’inventario conserva i testi trascritti delle carte nominali, i Tributi degli Spostastelle, i modificatori distinti delle varianti Elemento e il relativo stato di collegamento. Non abilita effetti o formule ancora aperti. Verificata contro il manifest la copertura univoca dei numeri 1–90 e la ripartizione 10/10/15/55; nessuna suite applicativa eseguita perché la modifica riguarda solo documentazione.

## 19 settembre 2026 — Sostituzione completa dei Demoni ed effetti, 0.3.9

Le cinque immagini provvisorie per elemento sostituite dall'autore in `materiale/img` sono state ricollegate con nuovi nomi pubblici versionati. Il cambio di URL invalida la copia memorizzata dal browser; hash delle sorgenti e copie servite coincidono. Typecheck, i 3 test mirati delle immagini e la build sono superati.

La carta Demone compatta mostra ora il nome sopra l'illustrazione, preceduto dal simbolo dell'elemento. Il testo dell'effetto è leggermente più grande e l'artwork provvisorio conserva il rapporto quasi quadrato dei nuovi PNG invece di essere forzato nel vecchio riquadro verticale: la carta si adatta al contenuto e riduce sensibilmente lo spazio nero. Typecheck, 7 test mirati e build superati.

Stelle e costo sono ora due riquadri distinti sulla stessa riga, con caratteri e simboli più grandi. Le stelle usano l'SVG consegnato `materiale/ASSETS/1_star.svg.svg`; il costo omette descrizioni ridondanti e visualizza direttamente quantità elementale, simbolo dell'elemento ed eventuale quota generica, per esempio `3 [Aria] + 2`.

Il testo degli effetti sulle carte compatte passa da 8 a 10 px, con simbolo da 17 px; nell'ispezione estesa passa da 11 a 13 px. Spaziatura e altezza minima sono state adeguate alla nuova dimensione.

La successiva PNG `src/client/public/cards/components/star.png` aggiornata dall'autore sostituisce l'SVG precedente nei riquadri stelle. È servita con un nuovo nome versionato per evitare che il browser mantenga l'icona in cache.

Nella sola presentazione degli effetti, le emoji elementali 🍃, 🪨, 🔥, 💧 e 🔮 sono sostituite rispettivamente dai simboli grafici di Aria, Terra, Fuoco, Acqua ed Etere. La trasformazione vale sulle carte compatte, nell'ispezione e nel catalogo, mentre i testi sorgente restano conservati letteralmente.

La finestra di evocazione preseleziona ora il primo Slot vuoto fra quelli legali. Una selezione manuale valida viene conservata; soltanto quando non esistono Slot vuoti disponibili viene usato come ripiego il primo Slot legale già occupato.

Il clic dell'host su `Avvia partita` richiede ora lo schermo intero al browser. Nella barra inferiore del tavolo compare inoltre un piccolo comando `Entra/Esci schermo intero`, accanto all'interruzione della partita; se il browser nega la richiesta, l'avvio procede normalmente.

La postazione personale e la zona della mano passano da 570 a 900 px sui display che lo consentono. Le singole carte conservano la dimensione precedente, ma ne risultano visibili più copie contemporaneamente verso destra e sinistra; sotto 950 px la zona torna fluida alla larghezza disponibile.

Le Pile delle Cerchie avversarie hanno ora l'etichetta Slot più vicina al bordo superiore, il nome del Demone attivo limitato a una riga con ellissi, e subito sotto stelle, elemento e simbolo del tipo di effetto E/A/P della cima. La quantità della Pila è stata spostata fuori dal relativo riquadro; la Cerchia personale conserva la presentazione precedente.

Le cime della Cerchia personale sono ora presentate come carte compatte da 130 px, più piccole della precedente anteprima estesa e coerenti con le carte del Limbo. Ogni cima mostra anche nome, illustrazione, stelle, costo, simbolo del tipo e testo dell'effetto; il contatore continua a indicare quante carte compongono la Pila.

I quattro Slot personali sono stati stretti a 138 px e centrati nella Cerchia: il bordo segue ora da vicino la carta da 130 px, con margini interni minimi. Sotto 620 px la griglia torna fluida per non uscire dallo schermo.

La Cerchia personale include ora a sinistra un alloggiamento separato per una carta Manufatto, con i quattro Slot Demone riallineati a destra. Lo Slot Manufatto è al momento soltanto una riserva grafica vuota e non abilita equipaggiamento o effetti non ancora definiti; sotto 760 px passa sopra la griglia per conservare la leggibilità.

Conferma successiva dell'autore: ogni effetto di tipo **A** può essere usato al massimo una volta per turno. Il motore registra l'uso sulla singola copia, rimuove immediatamente la seconda attivazione dalle azioni legali e la rifiuta atomicamente anche se il Magista conserva azioni; un nuovo turno rende nuovamente disponibile l'effetto. La regola comprende HULI, BELLETH, NEKOMATA, BAFOMETTO e le fixture A di regressione.

Il workbook `materiale/lista_carte_2020260917.xlsx` sostituisce il catalogo corrente con 60 identità complete. Il suo snapshot verificato alimenta direttamente nome, elemento, costo, stelle, tipo E/A/P, condizione ed effetto. Tutte le identità sono nel mazzo automatico ed estraibili dal Limbo; le 42 abilità non automatizzate rimangono neutrali. La presentazione mostra notazione e spiegazione del costo, simbolo del tipo prima del testo e uno dei cinque artwork provvisori per elemento consegnati in `materiale/img`.

Completato un audit esplicito di tutte le 60 abilità: 8 implementate senza nuove riserve, 10 implementate con riserva e 42 bloccate da regole o sottosistemi mancanti. Questo ciclo aggiunge HAFGUFA, AMY, KOTOBUKI, STOLAS, BAFOMETTO e KUKEGEN; NEKOMATA è corretta come abilità A che rimescola sé stessa e pesca 4, mentre BASAN sostituisce l'identità storica PASAN. Dettagli e riserve sono in [ciclo effetti](DEMON_EFFECT_IMPLEMENTATION_2026-09-19.md).

Le quattro cartelle Tributo consegnate contengono 90 PNG verificati byte per byte contro le copie pubbliche già servite. La provenienza ora punta a `materiale/10 X MANUFATTI`, `10 X MAGIE`, `15 X SPOSTASTELLE` e `55 X ELEMENTI`; ciò non abilita automaticamente Magie, Manufatti o le varianti ancora escluse.

Verifiche effettive, riconfermate dopo la regola globale A: **typecheck superato**, **164/164 test automatici superati** e build Vite riuscita; bundle client 525,98 kB (117,41 kB gzip), con il solo avviso informativo oltre 500 kB. Il percorso browser catalogo è passato 1/1 e la partita autore è passata 1/1. La suite browser completa ha ottenuto 13/15: i due casi accesso hanno incontrato l'intermittenza di ingresso già nota e sono poi passati insieme nella ripetizione mirata 3/3; tutti gli altri casi, inclusa la partita autore aggiornata, sono passati. Dieci simulazioni seed 42 con 3 giocatori hanno prodotto **813 turni, 5.148 comandi, 813 sfide, zero errori e 8 vittorie a 5 Gemme**. `npm ci`, `npm start`, Docker e deployment Internet non sono stati ripetuti. I risultati 0.3.8 sotto restano storici.

## 15 settembre 2026 — Tavolo manuale completo, 0.3.8

Aggiunto il preset pubblico `author-manual`, accessibile dal menu e utilizzabile con 1–5 Magisti umani, senza bot. Il laboratorio conserva una sola copia tecnica di tutte le carte attualmente disponibili: 59 identità Demone, 70 Rifornimenti con PNG originale, 2 carte Fato e 20 Boss provvisori. In solitario i 70 Rifornimenti sono tutti raggiungibili dalla mano; con più partecipanti vengono distribuiti a giro. Tutti i Demoni e Fato sono visibili nel Limbo. Rimescolare una carta la riporta nel rispettivo mazzo e non ne inventa né attiva automaticamente l'effetto.

Raffinamento successivo richiesto dall'autore: la modalità è ora anche giocabile con il flusso normale. Ogni Magista riceve 5 carte, il Limbo parte con 5 Demoni e le copie restanti rimangono nei mazzi; pesca, scelta del pagamento, scarto delle Risorse, evocazione, rabbocco del Limbo, turni, Boss, duelli e Gemme sono attivi. I controlli diretti restano disponibili senza consumare azioni. Le abilità già collegate continuano a funzionare; le altre identità conservano effetto neutro, senza invenzioni.

Le carte in mano possono essere mostrate pubblicamente, scartate, rimescolate o trasferite a un altro Magista. I Demoni visibili possono passare nel Limbo, nel mazzo o in qualunque Slot della propria Cerchia; una stella manuale è annotata sulla copia e incrementa il totale soltanto quando il Demone si trova nella propria Cerchia. I Fato hanno i soli comandi scarta/rimischia. Il Boss resta coperto fino al comando scopri e può essere ruotato in senso orario o antiorario, rimescolato oppure scartato; il successivo viene preparato coperto. Le azioni sono versionate, idempotenti e validate dal motore condiviso, ma non consumano turni o azioni.

Una carta mostrata resta nella mano del proprietario. Il comando `Riprendi la carta in mano` rimuove soltanto la sua esposizione pubblica: la carta torna coperta agli altri Magisti senza essere spostata, duplicata o pescata nuovamente.

Verifiche effettive: **164/164 test automatici superati**, incluso il confronto in sola lettura con la fonte Boss autorizzata; il percorso manuale mirato ha superato **8/8** casi e controlla anche privacy e rientro della carta mostrata. Typecheck e build Vite riusciti. Il bundle client è 526,24 kB (115,19 kB gzip), con il solo avviso informativo oltre 500 kB. La suite browser finale ha superato **15/15** casi e il percorso mirato `Mostra` → `Riprendi la carta in mano` è passato **1/1**. Dieci simulazioni `author-playtest` seed 42 hanno prodotto **616 turni, 4.166 comandi, 616 sfide, zero errori e 10 vittorie a 5 Gemme**; il replay della prima sessione riproduce **676 comandi, 1.473 eventi e 98 sfide identici**. Audit documentale: **351 collegamenti, 22 hash e 9 simboli**, zero errori; l'originale esterno `TUTTE LE CARTE.xlsx` non era disponibile e il verificatore ha usato la copia autorizzata. Le simulazioni e l'audit documentale non sono stati ripetuti dopo il solo comando di rientro in mano; `npm ci`, `npm start`, Docker e deployment Internet non sono stati ripetuti.

## 15 settembre 2026 — Buon Samaritano e Santa Inquisizione, 0.3.7

Conservati nome e descrizione delle due carte Fato in `docs/sources/author-fates-2026-09-15.json`. Il preset distribuisce tecnicamente una copia per carta dopo aver preparato un Limbo iniziale di soli Demoni: un Fato rivelato va negli scarti, presenta al proprietario la scelta necessaria e la sequenza continua fino alla rivelazione di un Demone. Buon Samaritano trasferisce una carta della propria mano a un altro Magista; Santa Inquisizione rimescola nel mazzo Evocazioni una cima attiva scelta fra le proprie Pile.

ORA intercetta anche i Fato: una carta sostituita non viene risolta e non può essere ripescata come immediata sostituta; un diverso Fato rivelato subito dopo si risolve normalmente, con ORA già consumata. Scelte e opzioni restano private, versionate, idempotenti e disponibili ai bot tramite la sola vista filtrata. Quantità, procedura di setup e limite mano del destinatario sono dichiarati come convenzioni tecniche; non sono state create immagini. Le 10 varianti Elemento con modificatore Gemma restano in attesa della formula d’autore richiesta.

Verifiche effettive: **155/155 test automatici superati**, incluso il confronto autorizzato con la fonte Boss esterna; typecheck e build Vite riusciti. Il bundle è 514,35 kB (111,54 kB gzip), con il solo avviso informativo oltre 500 kB. Due esecuzioni complete della suite browser hanno ottenuto **13/14** per la stessa attesa intermittente del primo accesso a server appena avviato; il caso è stato ripetuto isolatamente ed è passato **1/1**, mentre gli altri 13 casi sono passati in entrambe le suite. Dieci simulazioni seed 42 hanno prodotto **616 turni, 4.166 comandi, 616 sfide, zero errori e 10 vittorie a 5 Gemme** in circa 26,7 secondi; il replay della prima sessione riproduce **676 comandi, 1.473 eventi e 98 sfide identici**. Audit documentale: **351 collegamenti, 22 hash e 9 simboli**, zero errori; l'originale esterno `TUTTE LE CARTE.xlsx` non era disponibile e il verificatore ha continuato sulla copia autorizzata. `npm ci`, `npm start`, Docker e deployment Internet non sono stati ripetuti.

## 9 settembre 2026 — Audit fonti e base tecnica in sviluppo

Avviato il nuovo progetto in `demo_due`; il prototipo `../demo` e il GDD originale rimangono riferimenti in sola lettura. La specifica richiede un'alpha multiplayer senza sfide Boss e senza duelli fra Magisti. Le due capacità restano separate; nessuna vittoria alternativa è autorizzata.

Completata la lettura della specifica e del GDD `Demonicute_GDD_Living_Document_v0_1_2.docx`, identificato dal nome del file anche se l'intestazione interna riporta 0.1. Aggiunti estrazione completa con locatori, inventario delle fonti, matrice di regole/conflitti e stato della copertura. Il catalogo ufficiale non è stato importato: Excel `Demoni`, PDF Tributo e immagini originali non sono stati trovati nelle due cartelle di progetto e i percorsi sono stati richiesti all'autore.

Scelte esplicite per il preset provvisorio: 2 azioni, 4 slot, massimo 3 carte per Pila, Limbo 5 e mano iniziale 5 dalle proposte GDD. Le fixture tecniche aggiungono pesca 1, sole risorse generiche unitarie con pagamento esatto, limite mano 20 e assenza di Famigli/Fato/Gemme/riciclo. Nessuna di queste fixture conta nel circa 30% ufficiale. Denominatore: non disponibile; tipi ufficiali implementati e verificati: 0.

Sospesi i comportamenti non determinati di Famigli, blocco/sonno/risveglio, magie/manufatti in conflitto, reazioni e catene. Cinque secondi rimane la configurazione iniziale richiesta per future reazioni supportate. Scoprire una carta sotto la cima non produce automaticamente una nuova Entrata.

Verifiche realmente eseguite per l'audit:

- Estrattore `docs/sources/extract_gdd.py` eseguito con `C:/Users/tomma/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe`: 1.346 paragrafi del corpo estratti su 1.346 presenti, 53 tabelle su 53; 1.352 paragrafi incluse parti aggiuntive, nessuna immagine incorporata, nessuna revisione tracciata. Hash SHA-256 del DOCX in `docs/sources/gdd-extraction.json`.
- Lettura integrale di tutti i paragrafi estratti e di `docs/specification.md`; nessun rendering o modifica del DOCX.
- Verifica dei 61 collegamenti/locatori nei quattro documenti di audit: nessun file o ancoraggio mancante. Hash di GDD e copia della specifica ricontrollati contro `docs/sources/manifest.json`.
- `python -B main.py` in `../demo`: errore BOM su `game/imprevisti.json` riprodotto. Correzione del lettore soltanto in memoria: `AttributeError` per il primo handler imprevisto mancante; AST conferma dodici riferimenti a metodi inesistenti. Gli originali non sono stati modificati.

In questa prima fase motore, server, interfaccia, bot e simulatore erano sviluppati in parallelo; typecheck, test applicativi, build, batch e prove browser non erano ancora attestati. Gli esiti successivi sono registrati nelle voci seguenti. Una prova localhost non attesta un deployment Internet.

Aggiornamento tecnico durante l'integrazione: Colyseus core 0.18.12, trasporto WebSocket 0.18.2 e SDK 0.18.2 sostituiscono la selezione iniziale 0.16 prima dell'avvio, per evitare dipendenze obsolete. Il coordinatore ha verificato le API nella documentazione ufficiale Colyseus. Runtime Node >=22 e TypeScript compilato con `tsc` in `dist/runtime`; frontend Vite. L'esecuzione diretta con `tsx` è stata sostituita dalla compilazione e da Node per un'incompatibilità di `os.userInfo` nella sandbox Windows.

## 9 settembre 2026 — Fonti grafiche ricevute e test tecnici superati

L'autore ha aggiunto `esempi di carte/`, con il PDF `90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf` e due JPEG WhatsApp. Aggiornati audit, matrice, copertura e manifest fonti con disponibilità e hash. Lettura/estrazione PDF e controllo delle immagini sono assegnati all'audit asset, che aggiorna `docs/CARD_ASSETS.md`; nessuna estrazione PDF duplicata è stata effettuata dall'agente documentazione. I nuovi asset sono riferimenti in galleria, non carte con comportamenti abilitati. L'Excel `Demoni` manca ancora e nessun tipo ufficiale è conteggiato come implementato.

L'agente asset ha identificato visivamente i due JPEG: `08.56.26` è `Succo di demone`, manufatto A con dipendenze da Tributo e risveglio; `08.56.51` è `Venerare altri`, magia P legata alle sfide Boss. Entrambi sono leggibili a 744×1039. Dopo l'aggiornamento sono stati ricontrollati 61 link/locatori e 5 hash sorgente (GDD, specifica, PDF, due JPEG), senza errori.

Verifiche effettivamente eseguite dal coordinatore e dall'agente motore, con report consultati nel workspace:

- `npm test`: **30/30 test superati**, di cui 27 motore e 3 integrazione su server reale avviato. Coprono costi/Pile, fixture E/A/P, legalità e conservazione, privacy/idempotenza/seed/replay, sessioni/cookie, due client SDK indipendenti, impersonificazione, sfide disabilitate, comandi obsoleti/duplicati, pausa/rientro, HTTP/origine e stanze per 2–5 bot. Il rientro SDK non è una prova browser di refresh.
- `npm run simulate -- --sessions 10 --players 3 --seed 42`: **10 sessioni**, **3.000 turni**, **4.176 comandi**, **360 evocazioni**, **240 impilamenti**, **0 errori** e **0 scelte pendenti problematiche**. Tempo di calcolo registrato: **6.280,57 ms**. Report JSON/CSV/testo e replay in `artifacts/simulations`. Tutte le sessioni terminano per limite tecnico; nessun vincitore o pareggio, nessuna conclusione sul bilanciamento ufficiale o sulla durata online.
- `npm audit`: **0 vulnerabilità** al controllo del coordinatore, con override `nanoid` 3.3.18 e `qs` 6.16.0 nel manifest delle dipendenze.

Build del frontend e prove browser/visive non sono ancora state eseguite al momento di questo aggiornamento. L'integrazione grafica dei riferimenti originali resta distinta dal collaudo del motore e dalla futura abilitazione delle carte reali.

## 9 settembre 2026 — Workbook Tributi e originali PNG ricevuti

Ricevuta `esempi di carte/DEMONICUTE 2026_SFIDE`, con il workbook `TRIBUTI AGGIORNAMENTO SFIDE.xlsx` e asset originali. Letto il workbook integralmente con la skill Spreadsheets e il Python bundled, senza modificarlo: un solo foglio visibile `Foglio1`, 269 celle non vuote in A1:V35, nessun foglio `Demoni`, nessuna formula o errore di cella memorizzato, drawing XML vuoto e nessuna immagine incorporata. Estrazione completa con coordinate in `docs/sources/tributes-extracted.md` e `.json`, script riproducibile `extract_tributes.py`, hash sorgente conservato.

Verifica indipendente sull'XML del workbook: 269 celle con valori contro 269 estratte. Ricontrollati 67 collegamenti/locatori dei documenti e 6 hash sorgente, senza errori. Il workbook originale conserva il medesimo SHA-256 dopo l'estrazione.

La tabella titola «75x CARTE SFIDA» e contiene 55 combinazioni in griglie elemento, 9 manufatti nominati più un segnaposto e 10 pergamene segnaposto. Non contiene testi delle abilità o definizioni generali di pesca, pagamento, mano o risveglio. Conservate senza fusione le varianti `VENTO`/Aria e `kit goezia`/Kit Goetia, le alternative numeriche e `M11=2` rispetto ai simboli `§` degli altri blocchi. Nessuna interpretazione meccanica della cartella SFIDE è stata attivata: Boss e duelli restano disabilitati, nessuna vittoria alternativa.

L'agente asset ha verificato 90 carte PNG originali 744×1039, con 89 corrispondenze al PDF e il nuovo Amuleto protettivo. Galleria aggiornata a 60 riferimenti e 181 file carta conservati; testo ed effetto di Amuleto restano un riferimento senza comportamento attivo. Il nome file `15_PSICACOGIA.png` chiude il dubbio sul titolo Psicacogia. Una nuova ispezione dell'originale conferma integri i simboli di `1,2,3... Stella!`: il dubbio precedente derivava dall'anteprima e non è un difetto della fonte. Font e logo sono asset di presentazione. Dettagli e verifiche in `docs/CARD_ASSETS.md`, mantenuto dall'agente asset.

Verifiche tecniche aggiornate comunicate dal coordinatore:

- **33 test superati**: 27 motore e 6 rete. Aggiunti casi per gate di presentazione, disconnessione dell'host osservatore, rimozione esplicita di un umano assente dalla lobby, limite anche sui messaggi sconosciuti e creazione di nuovi test dopo tre conclusi. Il limite globale di 100 stanze conservate resta una guardia di memoria intenzionale, distinta dalla quota per host; cleanup delle stanze vuote dopo 30 minuti.
- Batch rigenerato con `npm run simulate -- --sessions 10 --players 3 --seed 42`: **10 sessioni, 3.000 turni, 4.176 comandi, 360 evocazioni, 240 impilamenti, 0 errori**, tempo registrato **8.343,46 ms**. Report/replay correnti in `artifacts/simulations`.
- `npm run simulate -- --replay artifacts/simulations/session-0001.replay.json`: **423 comandi e 735 eventi identici**, hash del codice verificato dalla CLI. Vincitore non applicabile; i dati non misurano bilanciamento complessivo o durata percepita online.

Aggiornati audit, matrice e copertura con fonti nuove e un elenco separato dei chiarimenti già chiusi e ancora necessari al primo sottoinsieme ufficiale. `cutes 26-07-12.xlsx`/`Demoni` resta mancante. Nessuna carta reale è stata abilitata o accreditata al 30% grazie alla sola aggiunta del workbook o degli asset. Build e prove browser restano da attestare con i risultati effettivi dell'integrazione.

## 9 settembre 2026 — Verifica finale della base tecnica locale

Completata l'integrazione del frontend con il server e il motore delle fixture. Il tavolo mantiene l'ordine ciclico dei posti anche dalla vista dell'ospite, mostra gli slot 1–4, offre una mano scorrevole e una narrazione fissa durante lo scorrimento. La galleria presenta 60 riferimenti originali con zoom, separati dalle carte giocabili di prova. Corretta l'interferenza del WebSocket HMR di Vite con la connessione di gioco: in sviluppo HMR usa una porta separata configurabile, inizialmente 24678.

Esiti finali confermati dal coordinatore:

- **Typecheck e build di produzione superati.**
- **33/33 test motore e rete superati in un'unica esecuzione**, comprendenti i 27 test del motore e i 6 di integrazione server.
- **Audit delle dipendenze di produzione: 0 vulnerabilità.**
- **Modalità sviluppo: 2/2 test browser superati in 35,7 s.** Verificati menu, profilo, galleria e una sessione con due browser indipendenti più bot, mosse reali e refresh/rientro.
- **Suite finale sulla build di produzione: 5/5 test browser superati in 47,7 s.** Verificati due browser indipendenti con bot, comandi reali di pesca/evocazione/fine turno/stop, refresh con lo stesso stato e la stessa mano, ordine ciclico dei posti anche per l'ospite, zoom degli originali, tavoli con 2–5 posti, viewport 1100×850 e Limbo espanso. Lo screenshot della galleria è stato acquisito con immagini caricate e ispezionato.
- **Stress grafico della mano:** venti carte inserite soltanto nel DOM per verificare scorrimento e raggiungibilità della prima e dell'ultima. Questa prova non modifica lo stato del motore e non aggiunge copertura regolamentare o di effetti.

Restano validi gli esiti del batch rigenerato e del replay CLI nella voce precedente. Docker e deployment Internet non sono stati testati. Il risultato verificato è una base tecnica locale con fixture e galleria originale: `cutes`/`Demoni` manca ancora, i comportamenti ufficiali non sono abilitati, il denominatore del 30% resta N/D ed entrambe le sfide rimangono disabilitate.

Ultimo ritocco di presentazione: le anteprime originali nella home conservano il rapporto 744×1039 con immagine interamente visibile; dallo zoom sono stati rimossi gli ID di pagamento e gli identificativi locali. **Build rieseguita con successo** e **test browser menu/profilo/galleria ripetuto: 1/1 in 9,0 s**. Il coordinatore ha ispezionato gli screenshot di home, galleria con immagini caricate, zoom, tavolo a 5 posti a 1100×850, mano con 20 carte DOM e vista dell'ospite. **Controllo finale `/api/health` riuscito.** Nessuna nuova regola o copertura di effetti deriva da questi ritocchi grafici.

## 9 settembre 2026 — Addendum 1, nuova fase delle sfide

Ricevuta richiesta esplicita dell'autore nell'allegato `pasted-text.txt`; letta integralmente e copiata senza modifiche in `docs/addendum-1.md`. SHA-256 della copia e dell'originale: `f0040c036f2684829f54868f27461f19775f108c192806d3c0694fdf57d6d781`. La specifica conserva la bozza iniziale e aggiunge la precedenza dell'Addendum; una copia byte per byte della bozza è in `docs/sources/base-specification-v1.md`, SHA-256 `8bfcd1666995a9b6c186c11426a1a39ca92481a4bd5cd2265af4315c852e3382`. AGENTS e PLAN sono allineati; le versioni precedenti degli audit e del piano sono preservate in `docs/history/pre-addendum-1/`.

L'Addendum supera l'esclusione generale delle sfide, il pentagono ignorato, i pentagoni Boss aperti agli spettatori, il duello tramite elementi che si battono e il trasferimento necessario del Demone perso al vincitore. Conferma modificatori globali per Demone, minimo 0, giallo > X > numerici, impegni coperti limitati ai coinvolti, sostituzioni in più Pile gratuite e senza E, posta 1–2 gerarchica/mista e cima scelta dal perdente, modalità alternative dello Spostastelle e nuovo ordine Boss con possibile rotazione anche dalla risposta. La parità Boss non assegna Gemma; non chiude pareggio Magisti o altre conseguenze.

Completato l'audit mirato `docs/ADDENDUM_1_AUDIT.md`, con locatori: costo 1 azione GDD P0377/P0380 ancora provvisorio; cime P0538–45/P0613/P0619; passivi P0717–25 senza formula del riferimento protetto; fondo mazzo P0507 suggerito, non conferma della risoluzione posta; mazzo Boss P0311–13/P0643 distinto dalla nuova pescata di risposta, non determinata; vecchio timing P0700–06 e duello P1291–98 superati. Il nome Ymir non compare nell'estratto GDD, che non contiene media. La ricerca per nome file nelle due cartelle di progetto non identifica `cutes`/`Demoni` o asset Ymir/Boss; i JSON storici non diventano fonti normative. Il workbook Tributi disponibile ha soltanto `Foglio1`, già letto integralmente nella fase precedente.

Aggiornati SOURCE_AUDIT, RULES_MATRIX, COVERAGE, CARD_ASSETS e manifest fonti. I riferimenti originali passano alle descrizioni `original-references-3` del coordinatore, mantenendo **60 riferimenti e 181 immagini**: i 25 gruppi grafici risorsa non equivalgono meccanicamente alle varianti dei pentagoni. Nessuna nuova estrazione o modifica degli originali, nessun effetto ufficiale abilitato, denominatore ufficiale N/D e tipi ufficiali 0.

In sviluppo il preset separato `challenge-fixtures`, preservando il preset base. Sono state lette e documentate le convenzioni in `CHALLENGE_POLICY`/`CHALLENGE_BLOCKERS`: riferimento stelle, priorità/limite Spostastelle, nessun modificatore facoltativo, mazzo/formula Boss sintetici, Gemme generiche e dettagli delle poste. Queste policy non chiudono le regole ancora aperte; −1 per Gemma ha un blocco specifico. Motore, UI, rete, bot e report saranno verificati sui percorsi effettivi. **Nessun nuovo risultato di test applicativi è attestato da questa voce**; i successi precedenti sopra restano lo storico della base, non copertura dell'Addendum.

Verifica documentale eseguita con il Python bundled e `docs/sources/verify_addendum_docs.py`: **116 collegamenti/locatori e 8 hash sorgente controllati, nessun errore**. Confermate identità byte per byte dell'Addendum con l'allegato e conservazione integrale del testo della bozza nella specifica corrente. Questa verifica riguarda documenti e fonti, non l'esecuzione del nuovo modulo.

## 9 settembre 2026 — Motore sfide e correzioni della review

Il motore condiviso implementa i percorsi `challenge-fixtures` con fasi, conteggio elementale, scelte coperte, sostituzioni, Spostastelle, Boss e risoluzione poste; formule aperte conservate nelle policy tecniche. L'agente motore ha inizialmente verificato 20 test sfide e 27 regressioni. La review ha riprodotto due casi e li ha corretti con regressioni aggiuntive:

- Un ID giocatore legale `boss` collideva con la ricerca della risposta tramite `actorId`, causando errore con modificatore nullo. Il motore mantiene ora un riferimento diretto alla carta Boss; le rivelazioni aggiungono `source: 'player' | 'boss'`, senza riservare nomi o falsificare il vincitore. Testati impegno nullo e reale con risposta Spostastelle e conservazione inventario.
- Rifiuto/deviazione potevano scartare lo Spostastelle senza pescare quando il mazzo era esaurito. La legalità richiede ora la pescata disponibile, evita finestre inutili e respinge i comandi atomicamente. Verificati anche mano a 20 carte, che libera lo spazio scartando, e rotazione Boss valida a mazzo pesca vuoto.
- Il conteggio globale corretto dal coordinatore include tutti i Magisti nei dettagli pubblici, mantenendo il confronto tramite gli ID dei partecipanti. La regressione verifica due duellanti, uno spettatore con più stelle di entrambi e le viste dei tre più un osservatore esterno.

Verifiche realmente eseguite dopo le correzioni: **`npm run compile` superato**; **`node --test dist/runtime/tests/challenges.test.js dist/runtime/tests/engine.test.js`: 50/50 superati**, 23 sfide e 27 regressioni, circa 1.004 ms. Nessuna prova di rete è stata eseguita dall'agente review durante l'integrazione. Le correzioni dell'interfaccia, il clock server, il batch e le prove finali saranno attestati separatamente; questi test non abilitano carte ufficiali né chiudono le formule aperte.

## 10 settembre 2026 — Integrazione e verifiche 0.2.0

Collegati allo stesso motore server, interfaccia, tre politiche bot e simulatore formato 2. Il preset Base è preservato; Sfide TEST offre dichiarazione Boss/duello, impegni coperti, sostituzioni, Spostastelle, confronto e poste secondo policy tecniche visibili. Il Boss geometrico a cinque lati è a sinistra del Limbo, dentro il cerchio/pentagono con orientamento, valori e dettagli: è una fixture dichiarata, senza immagine o passivo Ymir inventato.

Il clock server conta soltanto tempo attivo delle reazioni facoltative, escludendo presentazione e disconnessioni; gli ack ripetuti non prolungano il timer. Il controllo `inputReady` impedisce invii prima che la presentazione sia completata. La preparazione e la scelta obbligatoria della cima non hanno una scadenza automatica. I bot reagiscono fuori turno dalla propria vista filtrata, valutano i modificatori con il conteggio condiviso e terminano le sostituzioni senza cicli. La provenienza delle rivelazioni distingue giocatore e Boss anche quando un ID giocatore è `boss`; il titolo del risultato Boss non dipende da un ID giocatore fittizio.

File e moduli interessati nell'incremento:

- Motore: `src/engine/challenges.ts` e `src/engine/index.ts`, per fasi, conteggio, impegni, poste, viste e tempo.
- Contenuti: `src/content/catalog.ts`, `challenges.ts`, `original-assets.ts` e `src/client/public/cards/manifest.json`; preset tecnici e descrizioni aggiornati, originali conservati.
- Protocollo/rete: `src/shared/game.ts`, `protocol.ts`, `src/server/room.ts` e `index.ts`; dati sfida, riservatezza, clock e disponibilità dei comandi.
- Interfaccia: `src/client/main.ts`, `style.css`, `challenge-ui.ts`; selezione preset, Boss geometrico, comandi sfida, conteggi e correzioni del narratore.
- Bot/simulatore: `src/bots/index.ts`, `src/simulator/index.ts`; politiche, tempo virtuale, report e replay formato 2.
- Verifiche: `tests/challenges.test.ts`, `challenge-bots.test.ts`, `challenge-simulator.test.ts`, `network.test.ts`, `browser.spec.ts`, `challenge-browser.spec.ts` e `playwright.config.ts`.
- Documentazione: `AGENTS.md`, `PLAN.md`, `README.md`, specifica/Addendum, audit/matrice/copertura/cronologia e `docs/sources/manifest.json`, con fonti e storico preservati.
- Versione progetto 0.2.0 nei manifest npm `package.json` e `package-lock.json`.

Esiti effettivi comunicati dal coordinatore:

- **`npm test`: 84/84 superati**, 27 base + 23 sfide + 17 bot + 9 simulatore + 8 rete. Le 17 prove bot comprendono 2–5 posti per tre difficoltà, ripetizione deterministica e verifiche mirate su scelte, privacy, modificatori, sostituzioni e perdite.
- **8/8 test rete ripetuti con successo** dopo il controllo `inputReady`, inclusi rientro durante impegni coperti, duplicati, equivalenza motore/headless e clock durante presentazione/disconnessione.
- **Typecheck superato; build 0.2.0 nuovamente superata** dopo gli ultimi controlli UI/server. **Audit npm: 0 vulnerabilità.**
- **Browser: 5/5 regressioni superate**, per menu/profilo/galleria, due browser e bot, mosse/refresh e tavoli Base; **3/3 layout Boss/Limbo superati**, con 3–5 posti a 1440 e 1100 pixel.
- **Suite browser finale: `npm.cmd run test:browser`, 9/9 superati in circa 1,2 minuti, exit 0.** Include il nuovo flusso completo Boss/duello: rotazione reale e lato DOM, impegno Fuoco coperto con reload, sostituzioni multiple e duello 8 contro 7 con posta 2 mista, Gemma e cima scelta dal perdente. Una prima prova mirata era passata in 37,6 secondi; la suite finale comprende l’ultimo CSS e il controllo delle sovrapposizioni del narratore. Playwright avvia e chiude automaticamente il processo dedicato su 2571, NODE_ENV=test e seed 42, distinto dal server ordinario con seed casuale.
- **npm start 0.2.0 verificato** su 2567: health riuscito, preset disponibili e frontend locale servito correttamente.

Batch eseguiti dal coordinatore; report JSON/testo letti per conferma dall'agente documentazione:

| Comando | Risultato |
| --- | --- |
| `npm run simulate -- --sessions 10 --players 3 --seed 42 --preset challenge-fixtures --max-turns 30 --out artifacts/simulations-challenges` | 10 sessioni, 300 turni, 1.941 comandi, 300 sfide: 194 Boss e 106 duelli. 11 deviazioni, 47 rotazioni, 81 sostituzioni, 119 Gemme ottenute, 47 Gemme trasferite, 35 carte mano trasferite e 71 cime rimosse. 0 errori e 0 scelte pendenti problematiche; circa 7.140 ms di calcolo. |
| `npm run simulate -- --sessions 3 --players 3 --seed 42 --preset challenge-fixtures --reactions timeout --max-turns 12 --out artifacts/simulations-timeouts` | 3 sessioni, 36 turni, 258 comandi, 36 sfide, 30 scadenze facoltative virtuali. 0 errori e 0 scelte pendenti problematiche; circa 775 ms di calcolo. |
| `npm run simulate -- --sessions 10 --players 3 --seed 42` | 10 sessioni Base, 3.000 turni, 4.176 comandi, 360 evocazioni, 240 impilamenti, 0 errori. 2.406 turni senza azioni legali nel preset con mazzi finiti/Pile piene. |

Riprodotta identicamente la **prima sessione di ciascuno dei tre batch** con `--replay`, dopo le ultime correzioni del motore. I replay formato 2 comprendono comandi, avanzamenti del tempo e stop, verificano hash/versioni, eventi, cronologia, metriche e stato; rimangono debug locale riservato. I limiti di audit misurano eventi per transizione e attori con scelte pendenti, non effetti ufficiali. Il tempo virtuale non misura la durata percepita online e le sessioni terminano per limite tecnico, senza vincitore della partita. Il batch sfide non registra rifiuti: quel percorso è attestato dai test mirati, non dai conteggi batch.

Aggiornati README, PLAN e COVERAGE. **Carte ufficiali giocabili: 0; nessuna percentuale del sottoinsieme attestata.** La galleria conserva 60 gruppi/riferimenti grafici e 181 immagini originali, con varianti dei pentagoni non equivalenti meccanicamente. `cutes`/`Demoni` e Ymir ufficiale rimangono mancanti nelle fonti identificate; riferimento stelle/passivi, −1 per Gemma, mazzo/formula Boss, dettagli poste/pareggi e catene restano aperti per il regolamento ufficiale. L'Addendum originale resta datato 9 settembre e non è stato modificato. Docker e deployment Internet non testati.

QA documentale finale: **119 collegamenti/locatori nei documenti di audit, altri 8 collegamenti locali in README/PLAN e 8 hash sorgente verificati, nessun errore**. Addendum identico byte per byte all'allegato e bozza iniziale integralmente conservata. La matrice A1 è allineata ai percorsi e alle verifiche 0.2.0; nessuna voce browser corrente rimane pendente. Il server ordinario 0.2.0 su 2567 risponde al controllo health finale.

## 10 settembre 2026 — Catalogo Demoni e costi 0.2.1

L'autore ha chiesto di integrare la lista incollata di 60 Demoni, quindi ha indicato `G:/Il mio Drive/cutes/2026/demonlord/demoni.json` per i soli costi e ha chiesto quali nomi manchino. Le nuove fonti sono conservate in `docs/sources`: TSV byte-identico all'allegato, JSON estratto del TSV e copia del JSON dei costi. La lista nuova resta prevalente per nomi, elementi, stelle, timing, note ed effetti. Nessun testo, livello, elemento o quantità del JSON dei costi sostituisce i dati aggiornati.

Il catalogo `src/content/author-demons.ts` contiene 60 righe distinte, 12 per elemento, con 12 timing irrisolti preservati. Il modulo separato `author-demon-costs.ts` associa costo, tipo e minimo elementale per nome certo: **39 corrispondenze**, **19 nomi mancanti**, **2 possibili alias non applicati** (KUKEGEN/Keukegen e BELLETH/Beleth). BELZEBU/Belzebu' è una normalizzazione di apostrofo; il costo zero di Keukegen è conservato nella fonte e non attribuito automaticamente a KUKEGEN. Le colonne delle note e le stelle non generano costi.

Interfaccia in `src/client/author-demons-ui.ts`, collegata da `main.ts` con stili in `style.css`: pagina Demoni con ricerca, filtri e schede complete, stato di ogni costo e separazione fra testo registrato e abilità realmente disponibile. Nessun nuovo preset o effetto dei Demoni è abilitato in questo incremento del catalogo; Base e Sfide TEST continuano a usare i contenuti di prova. Non aumenta la copertura meccanica ufficiale. Audit per carta in `DEMON_LIST_AUDIT.md`, abbinamenti completi in `DEMON_COST_MATCHES.md`; aggiornati precedenza, manifest, README, PLAN e copertura.

Verifiche completate: **6/6 test della lista**, **6/6 test dei costi**, poi **`npm test` 96/96 superati** in circa 22,6 secondi, incluse le precedenti regressioni del motore, bot, simulatore e rete. **Typecheck e build superati**. **`npm start` 0.2.1 verificato** su 2567: health con 60 Demoni registrati, 39 costi associati, 19 nomi assenti, 2 alias pendenti e 0 giocabili; entrambi i preset tecnici disponibili. Audit documentale: **159 collegamenti/locatori e 10 hash verificati**; lista autore e Addendum identici agli allegati, bozza iniziale conservata.

Browser: la prima suite completa ha superato **9/9 regressioni** e rilevato un selettore non corrispondente nel nuovo test del catalogo. Corretto il test usando il ruolo accessibile dei due menu a tendina; nessuna modifica all'applicazione necessaria. Ripetuto `npm.cmd run test:browser -- tests/author-demons-browser.spec.ts`: **1/1 superato in 5,6 secondi, exit 0**. Tutti i 10 casi sono quindi verificati nei due passaggi. Il nuovo caso controlla fedeltà dei 60 testi e note, conteggi dei costi, filtri, ricerca senza perdita del focus, distinzione LEPRECAUNO/LEPRECHAUN, costo SELKIE, alias KUKEGEN senza costo inventato, nota alternativa STOLAS, mobile 390 pixel senza overflow e galleria originale da 60 riferimenti. Ispezionati `artifacts/browser/author-demons-desktop.png` e `author-demons-mobile.png`: testi leggibili, controlli visibili e nessuna sovrapposizione. Server Playwright dedicato avviato e chiuso automaticamente; server ordinario 0.2.1 lasciato disponibile su 2567.

## 12 settembre 2026 — Accesso online senza account e GitHub/Render

Audit e correzioni del multiplayer per la pubblicazione sul repository indicato dall'autore, `tonmsi/demonicute`. Il nickname rimane un nome visualizzato; l'identità usa una sessione casuale server e cookie HttpOnly/SameSite Strict, Secure in produzione. Nessuna registrazione con password aggiunta.

Corretto il passaggio tra finestre: il socket precedente perde subito tutti i permessi e il nuovo conferma la presentazione anche se la versione del gioco non cambia. Il rientro non resta bloccato; la chiusura tardiva del vecchio socket non scollega il nuovo. Il client annulla tentativi superati, torna al menu anche da socket già chiuso, aggiorna la sessione prima di creare/entrare e dimentica il vecchio posto quando cambia identità. In lobby l'host può chiudere la stanza; gli ospiti tornano al menu senza ritentare l'ingresso.

Gli endpoint matchmaking Colyseus sono protetti nel loro router, prima della prenotazione: cookie, origine, ammissione, solo ingresso per ID, 30 tentativi al minuto per sessione e corpo massimo 8 KiB anche se trasmesso a blocchi. Restano le verifiche WebSocket. Le API hanno quota di 300 richieste al minuto per sessione; prima del cookie si usa l'indirizzo del collegamento, senza fidarsi di header IP del client. Health è fuori quota, così un browser troppo attivo non causa falsi guasti. Sono limiti tecnici, dichiarati nel README.

Preparati `render.yaml` per un Web Service Node, `.node-version` e `docs/DEPLOY_RENDER.md`; la produzione legge `RENDER_EXTERNAL_URL` se non viene impostata `PUBLIC_ORIGIN`. Origine HTTPS non valida: avvio interrotto con errore esplicito. Configurati un solo processo/istanza, build con dipendenze di sviluppo e deploy manuali. Git/Docker escludono cache, artefatti, credenziali locali e archivio originale delle carte; restano immagini pubbliche e fonti TSV/JSON autorizzate. `.gitattributes` protegge i byte delle fonti dal cambio automatico di fine riga Windows/Linux. Fonti Render primarie citate nella guida; build Docker e deploy Internet non eseguiti.

Verifiche eseguite su Windows/Node 24.13.0:

- `npm ci` riuscito, audit 0 vulnerabilità. Typecheck e build produzione superati; build ripetuta con autorizzazione fuori sandbox per un blocco di lettura esbuild.
- `npm test`: **102/102**, inclusi 4 nuovi test HTTP e 2 fixture socket. Rimossa poi un'asserzione del test HTTP che richiedeva la build frontend prima di `npm test`; compile e 4/4 test HTTP ripetuti con successo.
- Browser: **13/13 superati**. Il primo passaggio ha completato i casi ma la sandbox Windows ha bloccato la chiusura dei processi. Chiusi soltanto i processi di prova e ripetuta la suite con autorizzazione: **13/13, exit 0**, circa 1,7 minuti. Tre nuovi casi coprono passaggio/rientro tra finestre, chiusura lobby con ospite, perdita cookie e nuovo accesso senza appropriazione del vecchio posto.
- `npm start`: health `ok` e pagina HTML 200 su porta dedicata, server poi chiuso. Simulatore richiesto: **10 sessioni, 3.000 turni, 4.176 comandi, 0 errori**, senza vincitore della partita; report in `artifacts/simulations`.

Restano espliciti: stato in memoria, cookie valido 12 ore, stanze vuote eliminate dopo 30 minuti, perdita delle partite a ogni riavvio/deploy e sospensione per inattività del piano Render Free. Resta da provare il link pubblico con due dispositivi. L'audit non abilita effetti ufficiali né modifica le fonti o le regole del gioco.

## 12 settembre 2026 — Caratteristiche delle carte e collegamento degli sprite 0.2.2

Acquisito in sola lettura il nuovo `TUTTE LE CARTE.xlsx`: copia byte-identica, estrazione di 60 righe e 564 celle con locatori, catalogo readonly e audit. Il foglio contiene 49 nomi della lista autore e 11 esterni, mantenuti separati; l'ID Excel DEM041 duplicato non genera collisioni perché gli ID locali usano foglio e riga. Nomi, elementi, stelle, timing, note ed effetti dei 60 Demoni restano quelli del TSV autorizzato.

Il resolver `author-demon-enrichment.ts` completa **17 costi**, per un totale di **56/60** (39 JSON + 17 Excel). KUKEGEN ha una riga esplicita con `1T+2`, senza usare l'alias storico Keukegen a costo zero. Il costo zero di LENGHELO, LEPRECAUNO e MAZMURELLO resta zero. **LEPRECHAUN** è ancora assente; **BUNJIP/BUNYIP, PASAN/BASAN e BELLETH/BELETH** restano corrispondenze da confermare. I **26 conflitti** nei costi già disponibili sono mostrati; in attesa della preferenza dell'autore restano in uso i valori JSON già associati. La notazione Excel è conservata e letta per il riepilogo numerico, senza dedurne regole di pagamento nel motore.

Ricerca degli asset in Desktop, cartella art raggiunta dal collegamento Demonicute e G:/Il mio Drive: nessuno dei 60 filename delle illustrazioni Excel trovato; nessuna immagine incorporata nel workbook. Chiesta all'autore la cartella sorgente. Pubblicati **9 componenti originali** per elementi, stelle e E/A/P, controllati visivamente e copiati byte per byte con manifest, hash e dimensioni. I 90 PNG Tributo già disponibili sono stati ricontrollati contro le copie pubbliche; varianti e pentagoni restano distinti. I componenti grafici non sono illustrazioni dei Demoni.

Il renderer condiviso `card-presentation.ts` collega identità, caratteristiche e immagine a catalogo, miniature del Limbo/mano, cime delle Pile e zoom. Gli originali associati vengono mostrati con proporzioni conservate e informazioni esterne all'immagine; le fixture rimangono riconoscibili e non acquisiscono illustrazioni ufficiali per errore. La pagina Demoni mostra costi, icone originali, filename mancanti e differenze tra fonti; ogni scheda si apre in uno zoom accessibile. Gli 11 nomi aggiuntivi sono consultabili separatamente. Nessun nuovo effetto o preset automatico è abilitato: i 60 Demoni restano consultazione, il motore continua a eseguire le fixture.

Verifiche effettive:

- **`npm test`: 115/115 superati**, in circa 26,7 secondi. Aggiunti 5 test del workbook, 5 di arricchimento e 3 del renderer; preservate le altre prove esistenti. Ripetuti i 5 test di arricchimento dopo l'allineamento delle quattro lacune: 5/5.
- **Typecheck e build 0.2.2 superati**, inclusa la correzione finale del primo clic sullo zoom. Il blur della ricerca emetteva un `change` duplicato che ricreava il pulsante prima del clic: i filtri invariati ora non ridisegnano la lista.
- **Browser: 12/12 regressioni superate** nella prima suite; il nuovo caso catalogo è stato ripetuto dopo la correzione, **1/1 superato**, ultima esecuzione in 10,0 secondi, exit 0. Verificati 60 testi, 56 costi, quattro lacune, simboli caricati, filtri, primo clic, Escape/focus, costo zero, nomi distinti, mobile e galleria originale. Tutti i 13 casi sono verificati nei passaggi descritti.
- Screenshot desktop 1440×1000, catalogo mobile e zoom 390×1100 ispezionati: leggibilità e nessun overflow laterale. Server Playwright dedicato avviato e chiuso automaticamente.
- **`npm start` 0.2.2 verificato e lasciato disponibile su 2567**: health `ok`, 60 schede, 49 abbinamenti Excel, 56 costi disponibili, quattro mancanti, zero illustrazioni Demoni e zero nuove carte giocabili.
- Audit documentale: **187 collegamenti/locatori, 12 hash fonti e 9 simboli verificati**, senza errori; XLSX, TSV e Addendum identici agli originali e bozza iniziale preservata.

Aggiornati precedenza delle fonti, manifest, audit, matrice, copertura, README e PLAN. Restano richiesti percorso delle illustrazioni e preferenza sui costi discordanti; nessuna alpha ufficiale completa dichiarata.

## 12 settembre 2026 — Conferme nomi e costi, 0.2.3

Conservato il nuovo messaggio dell'autore in `docs/sources/author-demon-confirmations-2026-09-12.json`. LEPRECHAUN e LEPRECAUNO sono la stessa identità: il catalogo corrente usa LEPRECAUNO e la ricerca accetta entrambi i nomi. Le due righe della fonte precedente, Acqua/Etere e testi diversi, restano consultabili come versioni da finalizzare; non sono fuse in un nuovo effetto. Il costo 0 resta quello già disponibile per LEPRECAUNO nel workbook. Le 60 righe originali sono invariate, mentre il catalogo corrente contiene 59 identità distinte.

Applicate le conferme **BUNJIP/BUNYIP: 3 stelle, costo 6, almeno 4 Acqua (`2 + 4W`)** e **BELLETH/BELETH: 3 stelle, costo 6, almeno 3 Terra (`3 + 3T`)**. I valori espliciti prevalgono sulle altre fonti per entrambe le politiche di precedenza dei costi. Il precedente candidato Beleth a costo 5 non viene più proposto come costo corrente. Il collegamento ai nomi Excel abilita anche i riferimenti ai filename `bunjip.png` e `beleth.png`, senza inventare le immagini mancanti.

Copertura dati corrente: **58 costi su 59 identità**, 51 righe Excel associate e 9 nomi esterni. **Solo PASAN/BASAN resta aperto per completare i costi**. I 26 conflitti costo precedentemente rilevati rimangono separati dalle nuove conferme. Il motore e i preset automatici non cambiano; nessun nuovo effetto ufficiale abilitato.

Verifiche effettive: **`npm test` 117/117 superati** in circa 22,5 secondi, inclusi 7 test di arricchimento/conferme; **typecheck e build 0.2.3 superati**. Il build segnala soltanto la soglia informativa del bundle oltre 500 kB (circa 109 kB gzip), senza errori. **Browser mirato catalogo 1/1 superato** in 12,5 secondi, exit 0: unificazione dei nomi senza perdita delle fonti, ricerca alias, stelle 3, costi 6/4 Acqua e 6/3 Terra, unico PASAN sospeso, zoom e mobile. Le altre 12 prove browser non sono state ripetute in questo incremento di dati; restano risultati del precedente incremento. **`npm start` 0.2.3 verificato** su 2567, con health e contatori aggiornati. Aggiornati PLAN, audit delle conferme e documenti di precedenza/copertura.

## 12 settembre 2026 — Conferma PASAN/BASAN, 0.2.4

Conferma PASAN/BASAN del 12 settembre, incremento 0.2.4: alias confermato, 1 stella e costo 2 interamente Fuoco (`2 F`, minimo 2 Fuoco). Sono disponibili 59/59 costi (39 JSON + 17 workbook + 3 conferme), senza costi o alias nominali pendenti; 52 righe workbook associate e 8 esterne. Restano i 26 conflitti costo e le due versioni di LEPRECAUNO/LEPRECHAUN. Fonte: [conferma PASAN](sources/author-pasan-confirmation-2026-09-12.json). Nessuna illustrazione o abilità ufficiale aggiunta da questa conferma.

La conferma PASAN è stata verificata nel successivo incremento 0.3.0: arricchimento, costo energetico e ricerca dello Spostastelle. I risultati precedenti restano distinti.

## 12 settembre 2026 — Demoni reali nelle partite, 0.3.0

La richiesta «ok collega i demoni veri e togli le carte / fixture» sostituisce i mazzi pubblici con `author-playtest`: 7 Demoni della lista autore, 45 varianti Elemento complete e Spostastelle 31 nei duelli. Le Risorse mostrano i PNG originali; le illustrazioni Demoni restano mancanti. Le altre 52 identità e tutti i costi restano consultabili nel catalogo. Completata anche la conferma PASAN/BASAN: 1 stella, costo 2 Fuoco, 59/59 costi complessivi.

Collegati gli effetti E di SELKIE, NEKOMATA, PUKA, JAKALOPE e PASAN, e i passivi di MOLOCH e RYUTO. Pagamento a valore con minimo elementale, ricerche private, duelli, bot e presentazione condividono il motore. La modalità Boss di Spostastelle 31 è sospesa; quantità dei mazzi, pagamento esatto, setup, stelle di riferimento e poste mantengono convenzioni tecniche esplicite. Nessuna vittoria della partita inventata. Dettagli in [REAL_DEMON_PLAYTEST](REAL_DEMON_PLAYTEST.md) e [REAL_RESOURCE_AUDIT](REAL_RESOURCE_AUDIT.md).

Menu, API pubblica e simulatore CLI usano `author-playtest`; i vecchi preset restano soltanto per le regressioni, accettati dal server con entrambe le variabili `NODE_ENV=test` e `DEMONICUTE_ALLOW_FIXTURES=1`. Non sono disponibili in produzione. Il catalogo ufficiale completo resta senza denominatore: 52 definizioni complete più una con modalità sospesa non attestano il 30% né il completamento dell'alpha.

Verifiche conclusive del 13 settembre 2026: **137/137 test automatici superati** (motore, fonti, rete e bot; 34,1 s), più **1/1 nuovo test del pannello di ricerca privata** e 21/21 test mirati del motore/simulatore dopo l’ultimo aggiornamento dei metadati. **Typecheck e build 0.3.0 superati; 14/14 scenari browser verificati**, includendo le riesecuzioni mirate. La prima esecuzione browser aveva due aspettative obsolete; la prova reale ha poi individuato un overflow su telefono, corretto e verificato a 390 px. Ispezionati tavolo, pagamento ed evocazione RYUTO, immagini originali e layout mobile.

Simulazione `npm run simulate -- --sessions 10 --players 3 --seed 42 --out artifacts/author-playtest/simulations`: **10 sessioni, 3.000 turni, 7.903 comandi e 782 duelli, zero errori e zero scelte pendenti problematiche**, circa 115,1 s di calcolo. Il replay della prima sessione riproduce **773 comandi, 1.559 eventi e 73 sfide identici**. `npm start` serve la versione 0.3.0 su 2567 con solo `author-playtest`; health, pagina e PNG originali rispondono correttamente. Il bundle finale è circa 509 kB, 110 kB gzip, con il solo avviso informativo della soglia 500 kB. Nessuna condizione di vittoria o percentuale di completamento ufficiale aggiunta.

Audit documentale conclusivo: collegamenti locali, 14 hash delle fonti e 9 simboli verificati; TSV autore, Addendum, workbook e testo della specifica storica conservati. Le dipendenze non sono cambiate: `npm ci` non è stato ripetuto in questo incremento.

## 13 settembre 2026 — Tabella effetti con intestazione e HULI, 0.3.1

Conservata byte per byte in `docs/sources/author-demons-with-header-2026-09-13.tsv` la nuova consegna con intestazione `Nome`, `Elemento`, `Stelle`, `tipo di effetto`, `Trigger`, `Effetto`. Le 60 righe dati coincidono esattamente con il TSV del 10 settembre: la fonte chiarisce la struttura delle colonne senza risolvere celle vuote, punti interrogativi o timing incerti. Il lavoro ancora aperto è raccolto in [OPEN_WORK](OPEN_WORK.md), separando contenuti implementabili, asset mancanti e decisioni richieste all'autore.

Collegato **HULI** al preset pubblico `author-playtest`, che passa a 8 Demoni. L'abilità Azione consuma un'azione, presenta due scelte private e riprendibili — carta della mano da scartare, poi Spostastelle negli scarti da recuperare — e viene proposta soltanto se la sequenza può concludersi. Motore, viste filtrate, bot, interfaccia, simulatore e replay condividono la stessa logica; eventi e viste pubbliche non espongono gli identificativi privati selezionati. Restano 51 identità non giocabili e tutte le 60 illustrazioni Demone mancanti.

Verifiche effettive: typecheck superato; test mirati HULI/UI **15/15** e rete **9/9**; suite completa **140/140** in 33,7 secondi; build Vite riuscita con il solo avviso informativo del bundle da 509,95 kB (110,30 kB gzip). Dieci simulazioni seed 42 hanno prodotto **2.343 turni, 9.289 comandi e 954 sfide, zero errori**; il replay della prima sessione ha riprodotto **886 comandi, 1.769 eventi e 88 sfide identici**. La prima suite browser ha superato 12/14 casi: un'attesa di accesso è risultata intermittente e il catalogo attendeva ancora 7/52; aggiornato quest'ultimo a 8/51, prima i quattro casi dei file coinvolti e poi la suite completa sono stati rieseguiti con successo: **14/14 in 1,7 minuti**. `npm start` è stato verificato sulla porta locale 2583: `/api/health` restituisce versione 0.3.1, preset unico `author-playtest`, 8 Demoni e 46 Risorse giocabili. `npm ci` non è stato ripetuto in questo incremento.

## 13 settembre 2026 — Logo e sovrapagamento senza resto, 0.3.2

Il PNG `src/client/public/cards/branding/scri.png`, indicato e poi rifinito dall'autore, sostituisce il wordmark testuale nella barra iniziale. L'ultima versione ricevuta misura 1402×236 pixel, conserva la trasparenza e viene mostrata a 250×60 pixel su desktop e 175×43 su telefono, senza fondino o contrasto aggiunto. Il caricamento è coperto dal test browser e la home finale è stata ispezionata.

Ritocco successivo richiesto dall'autore: il logo è arretrato di 22 pixel dal margine interno della testata e l'etichetta `ALPHA 0.3.2` è separata dal logo di altri 52 pixel sul desktop. Sotto 620 pixel i due margini scendono rispettivamente a 8 e 14 pixel per conservare lo spazio del menu.

Applicata la conferma «quando il pagamento eccede il costo del demone non c'è resto»: un pagamento è legale se raggiunge almeno il costo e continua a rispettare il minimo elementale; tutte le Risorse selezionate vengono scartate e l'eccedenza è persa. Ricerca delle opzioni, bot, simulatore, rete e messaggi pubblici condividono questa regola. La decisione è conservata in `docs/sources/author-payment-confirmation-2026-09-13.json`. Dieci incertezze prioritarie su effetti e regole sono raccolte in `docs/AUTHOR_QUESTIONS.md`; restano separate dalla richiesta materiale delle 60 illustrazioni dei Demoni.

Verifiche effettive: **140/140 test automatici superati** in 38,442 secondi, inclusi sovrapagamento, scarto completo, minimo elementale, rete, bot e fonti. Typecheck e build 0.3.2 superati; Vite segnala soltanto il bundle da 509,96 kB (110,32 kB gzip) oltre la soglia informativa di 500 kB. La suite browser completa ha ottenuto **12/14**: i due fallimenti erano attese intermittenti nel passaggio dal catalogo stanze alla lobby; la ripetizione mirata dei tre scenari di accesso ha superato **3/3**, e il caso home/logo/galleria ha superato **1/1** dopo l'ultima modifica del PNG. Non si dichiara una seconda suite completa 14/14 non eseguita.

Simulazione seed 42: **10 sessioni, 1.618 turni, 10.000 comandi e 1.106 sfide, zero errori**, circa 100,2 secondi di calcolo; nessun vincitore perché manca una condizione ufficiale di fine partita. Il replay della prima sessione riproduce **1.000 comandi, 1.857 eventi e 99 sfide identici**. Audit finale: **332 collegamenti, 17 hash di fonte e 9 simboli verificati, zero errori**; Addendum, TSV, riconsegna con intestazione, workbook e specifica storica risultano preservati. `npm ci`, `npm start` e deployment Internet non sono stati ripetuti in questo incremento. Nessuna nuova abilità Demone o percentuale di alpha viene accreditata da queste modifiche.

## 13 settembre 2026 — Conferme di regola, BELLETH e wordmark completo, 0.3.3

Le dieci risposte dell'autore e la postilla sono conservate in `docs/sources/author-rules-confirmations-2026-09-13.json`. Collegati nel motore condiviso Etere come jolly dei minimi elementali, la scelta automatica che evita eccedenze e conserva Spostastelle/modificatori, l'assegnazione riproducibile di elementi distinti ai giocatori nell'ordine ciclico Etere → Acqua → Fuoco → Terra → Aria e la vittoria del preset pubblico al raggiungimento di 5 Gemme. Magie e Manufatti non sono ancora pagamenti attivi.

BELLETH/BELETH è il nono Demone giocabile: l'azione mostra privatamente solo Demoni avversari non in cima e destinazioni proprie attive con spazio, quindi sposta la carta scelta subito sotto la cima senza alterare l'ordine residuo. Pile già a tre carte non sono destinazioni valide. SIBILLA, ORIAS, ORA, la coda delle reazioni e i Boss restano sospesi sui cinque chiarimenti residui; nessuna carta Boss è stata inventata.

Il PNG autore `scri.png` conserva l'altezza approvata e viene ora mostrato interamente in un contenitore 356×60 sul desktop, arretrato di 22 px; `ALPHA 0.3.3` resta separato di 52 px. A 390 px il wordmark scala a 235×43, rimane completo e la sigla ALPHA viene nascosta per evitare overflow. La suite browser finale verifica questa resa.

Verifiche effettive: **143/143 test automatici superati** nell'ultima esecuzione in 36,1 secondi; typecheck incluso e build Vite riuscita, con il solo avviso informativo del bundle da 510,50 kB (110,52 kB gzip). Dopo l'aggiornamento delle due attese obsolete e la ricostruzione del client, la suite browser completa ha superato **14/14** in 1,7 minuti; home/logo è stata ripetuta 1/1 dopo l'ultimo testo della vittoria. Dieci simulazioni seed 42 hanno prodotto **1.590 turni, 10.000 comandi e 1.225 sfide, zero errori e zero vittorie a 5 Gemme**, circa 139,8 secondi di calcolo; il replay della prima sessione ha riprodotto **1.000 comandi, 2.060 eventi e 134 sfide identici**. Audit finale: **333 collegamenti, 18 hash di fonte e 9 simboli verificati, zero errori**; `git diff --check` non rileva errori di whitespace. `npm ci`, `npm start` e deployment Internet non sono stati ripetuti.

## 13 settembre 2026 — Boss provvisori e secondo ciclo di regole, 0.3.4

Conservato il file indicato dall'autore `G:/Il mio Drive/demo/game/boss.json`: 20 nomi e cinque valori E/W/F/T/A, hash originale verificato. Il file non contiene effetti, immagini o un elemento separato; la copia normalizzata e le limitazioni sono documentate in [PROVISIONAL_BOSSES](PROVISIONAL_BOSSES.md). Il mazzo separato è mescolato con RNG riproducibile, non viene inviato a client o bot e mostra soltanto una carta coperta fino alla dichiarazione della sfida.

La sfida rivela nome e valori, usa provvisoriamente il valore rivolto all'elemento del Magista, consente la rotazione oraria dello Spostastelle 31 e richiede un superamento stretto. Una vittoria assegna una Gemma, rimuove il Boss e prepara coperta la carta seguente; pareggio e sconfitta lasciano lo stesso Boss scoperto nella rotazione raggiunta. Queste regole, il costo di un'azione e l'esaurimento del mazzo sono convenzioni visibili da confermare, non dati inventati della fonte. Interfaccia, bot, simulatore e health espongono lo stato provvisorio senza rivelare il mazzo.

Conservato anche il seguito delle risposte: una catena di reazioni termina dopo un giro senza risposte; tutte le Gemme contano salvo eccezione stampata; ORIAS deve chiedere «pescare una carta per effetto di orias?»; SIBILLA può proporre ogni pescata ma, dopo un cambio accettato, non può più cambiare altre carte fino al turno successivo. Questi chiarimenti sono registrati, mentre SIBILLA, ORIAS, ORA e la nuova coda circolare delle reazioni restano da implementare. Le [10 nuove domande](AUTHOR_QUESTIONS.md#secondo-ciclo--risposte-ricevute) coprono Boss, reazioni e Fato.

Verifiche effettive: **145/145 test automatici superati** in 36,0 secondi, inclusi fonte Boss, privacy, motore, bot, rete e health. Typecheck e build Vite riusciti; bundle 511,84 kB, 110,88 kB gzip, con il solo avviso informativo oltre 500 kB. La prima suite browser ha evidenziato due attese di accesso intermittenti e un testo fixture incompatibile; corretta la regressione testuale, le ripetizioni mirate hanno verificato gli accessi/layout e la suite completa finale ha superato **14/14** in 1,8 minuti. Dieci simulazioni seed 42 hanno prodotto **475 turni, 3.188 comandi, 475 sfide, zero errori e 10 vittorie a 5 Gemme** in circa 25,5 secondi; il replay della prima sessione ha riprodotto **452 comandi, 993 eventi e 71 sfide identici**. Audit finale: **348 collegamenti, 20 hash di fonte e 9 simboli**, zero errori; `git diff --check` non rileva errori di whitespace. Il file workbook originale non era più al percorso esterno durante l'audit, ma la copia di lavoro e lo snapshot autorizzato restano byte-identici. `npm ci`, `npm start` e deployment Internet non sono stati ripetuti.

## 13 settembre 2026 — Conferme Boss e reazioni circolari, 0.3.5

Le dieci risposte del secondo ciclo sono conservate in `docs/sources/author-boss-reaction-confirmations-2026-09-13.json`. Sono ora confermati codici E/W/F/T/A, orientamento e rotazione, permanenza del Boss scoperto dopo pareggio o sconfitta, rimozione e ricambio coperto dopo conquista, continuazione della partita senza Boss a mazzo esaurito e costo invariabile di un'azione. Ogni Boss possiede inoltre un elemento proprio, ma quel dato, bonus, effetti e immagini non sono ancora disponibili e non vengono inventati.

La priorità delle reazioni è ora circolare per tutti i Magisti: parte dall'ultimo attore, prosegue in senso orario e ogni carta giocata riavvia un giro dopo il suo autore. La catena termina soltanto quando un'orbita completa non produce risposte. Anche una deviazione continua la catena e dà priorità al nuovo difensore quando possiede una risposta legale. La regola ORA/Fato è registrata — la Fato cambiata non si risolve, un'eventuale seconda Fato sì — ma ORA e Fato non sono ancora attivi perché manca la fonte delle carte Fato.

Verifiche effettive: test mirati **57/57**; suite completa **146/146** in 38,4 secondi; typecheck e build riusciti con il solo avviso informativo del bundle da 511,84 kB (110,88 kB gzip). Suite browser **14/14** in 1,7 minuti. Dieci simulazioni seed 42: **475 turni, 3.190 comandi, 475 sfide, zero errori e 10 vittorie** in circa 25,4 secondi; replay della prima sessione identico per **452 comandi, 993 eventi e 71 sfide**. Audit: **351 collegamenti, 21 hash e 9 simboli**, zero errori; `git diff --check` senza errori di whitespace. `npm ci`, `npm start` e deployment Internet non sono stati ripetuti.

## 15 settembre 2026 — SIBILLA, ORIAS e ORA, 0.3.6

Il mazzo pubblico `author-playtest` passa da 9 a 12 Demoni. SIBILLA propone privatamente sì/no dopo ogni Risorsa pescata nel turno del proprietario, comprese le pescate da effetti: il no non consuma l'uso, mentre il primo cambio accettato rimescola la carta, ne pesca una nuova e fa decadere le altre proposte dello stesso turno. La carta appena pescata è ispezionabile nella finestra di scelta.

ORIAS si innesca per ogni Spostastelle giocato, anche fuori turno, soltanto quando è il Demone attivo e ha sotto di sé nella stessa Pila almeno un Demone stampato di livello 1. La domanda è il sì/no confermato dall'autore; l'accettazione pesca fino al limite di mano e alla disponibilità del mazzo. ORA propone la sostituzione della carta rivelata per rabboccare il Limbo dopo una propria evocazione: se accettata, la rimescola senza attivarla e rivela la successiva. Il percorso Demone è attivo; ORA/Fato resta non esercitabile perché le carte Fato non sono disponibili.

Le scelte facoltative sono versionate, idempotenti, private e riprendibili. Una coda autoritativa impedisce che inneschi simultanei si sovrascrivano; è verificato anche il percorso ORIAS → pescata → SIBILLA e il decadimento delle proposte multiple di SIBILLA dopo il primo sì. Il tempo della finestra di reazione resta sospeso mentre una di queste domande è in attesa. Bot facili rifiutano le opzioni, medi e difficili le accettano usando esclusivamente la vista filtrata. Interfaccia e catalogo mostrano i nuovi controlli e i conteggi 12/59 senza attribuire illustrazioni mancanti.

Verifiche effettive finali: **150/150 test automatici superati** in 32,3 secondi, incluso il confronto autorizzato con la fonte Boss esterna; typecheck e build Vite riusciti. Il bundle è 512,92 kB (111,13 kB gzip), con il solo avviso informativo oltre 500 kB. La prima suite browser ha ottenuto 11/14 per due attese di accesso intermittenti e due conteggi catalogo obsoleti nello stesso caso; la ripetizione mirata ha superato **4/4** e la suite completa finale **14/14** in 1,5 minuti. Dopo l'ultima correzione del timer, playtest autore e sfide sono stati ripetuti con **5/5** casi superati. Dieci simulazioni seed 42 hanno prodotto **804 turni, 5.426 comandi, 804 sfide, zero errori e 9 vittorie a 5 Gemme** in circa 53,7 secondi; il replay della prima sessione riproduce **645 comandi, 1.388 eventi e 92 sfide identici**. Audit documentale: **350 collegamenti, 21 hash e 9 simboli**, zero errori; gli allegati principali restano byte-identici. L'originale esterno `TUTTE LE CARTE.xlsx` non è disponibile, quindi il verificatore riporta esplicitamente il confronto come non eseguito e continua a controllare la copia autorizzata. `git diff --check` non rileva errori di whitespace. `npm ci`, `npm start`, Docker e deployment Internet non sono stati ripetuti.

## 15 settembre 2026 — Selezione manuale del pagamento umano, rifinitura 0.3.8

La finestra di evocazione non elenca più le combinazioni di pagamento calcolate automaticamente. Per il Magista umano mostra invece tutte e sole le Risorse della propria mano privata come carte compatte selezionabili, su una fila fino a cinque carte e su due file oltre tale soglia; le mani più ampie restano contenute nella finestra tramite scorrimento interno. La selezione conserva il focus, espone lo stato premuto alle tecnologie assistive e aggiorna il totale energetico in tempo reale.

Il pulsante di evocazione resta disabilitato finché la somma non raggiunge il costo e il minimo elementale, contando Etere come jolly. L’interfaccia distingue `Valore non sufficiente` da `Elemento X mancante`, mostra gli Slot con spazio e invia esattamente gli identificativi scelti dall’umano. Il server continua a validare proprietà, unicità, valore e tipo prima di mutare lo stato; sovrapagamento e scarto completo rimangono invariati. Bot e simulatore conservano la precedente selezione automatica strategica.

Verifiche effettive: **typecheck superato**; **163/163 test automatici superati** in 38,5 secondi, incluso il confronto autorizzato con la fonte Boss esterna; **build Vite riuscita** con il solo avviso informativo per il bundle da 525,10 kB (114,86 kB gzip); prova browser mirata del playtest autore **1/1 superata** in 13,2 secondi, includendo warning iniziale, selezione delle carte, pagamento valido, scelta dello Slot 2 ed evocazione. Una prima esecuzione della stessa prova aveva già superato il caso ma era rimasta in attesa durante la chiusura del server nella sandbox Windows; la ripetizione fuori sandbox è terminata regolarmente con exit 0. `npm ci`, simulazioni, suite browser completa, `npm start` e deployment non sono stati ripetuti.

## 15 settembre 2026 — Conferma della Risorsa 55, rifinitura 0.3.8

Registrata la conferma esplicita dell’autore «questo è 5 aria» per il PNG originale 55. La definizione del tavolo manuale mostra ora `Tributo · Aria · 5 · 55` e `5 energia · Aria`; il filename `55_VENTO5.png` e la denominazione sorgente Vento restano conservati nella provenienza. Il modificatore superiore −1 per Gemma non è stato abilitato: formula, Gemme da contare, ambito, minimo e protezione non sono stati confermati.

Verifiche effettive: **typecheck superato**, **13/13 test mirati** Risorse/tavolo manuale e **164/164 test automatici** superati in 34,1 secondi. Build Vite riuscita; bundle 526,19 kB (115,17 kB gzip), con il solo avviso informativo oltre 500 kB. Il server locale 0.3.8 su `127.0.0.1:2567` è stato riavviato sulla build aggiornata; l’eventuale stanza in memoria precedente è stata interrotta dal riavvio. Suite browser, simulazioni, `npm ci` e deployment non sono stati ripetuti.
## 2 ottobre 2026 — Audit dei bot correnti

Ispezionato il percorso attivo `src/bots/index.ts`, condiviso da server e simulatore: tre policy a regole, nessun aggiornamento dei pesi dalle partite e nessuna chiamata a servizi AI esterni nel percorso bot. `bots/ai.py` contiene un helper Minimax generico, senza collegamento nel percorso attivo esaminato; non è un sistema di addestramento.

Verifica effettiva: `npm run simulate -- --sessions 10 --players 3 --seed 42` concluso con 329 turni, 1951 comandi, 329 sfide, 0 errori e 10 vittorie a cinque Gemme. Questo controllo non misura la forza strategica né la copertura delle regole ufficiali. Nessuna modifica al comportamento dei bot.

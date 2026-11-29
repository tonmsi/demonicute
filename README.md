# Demonicute alpha 0.3.9

Le nuove partite usano **Demoni reali** (`author-playtest`), un mazzo con tutte le **60 identità del workbook del 17 settembre, 46 Risorse originali e 2 carte Fato**. Ogni Demone è estraibile dal Limbo: 18 effetti sono automatizzati e 42 restano neutrali. Le carte fixture sono escluse dalle partite pubbliche. Il gioco supporta 2–5 posti umani/bot, anche con soli bot e host osservatore, con duelli, ricerca delle carte, costi elementali e abilità collegate al motore condiviso.

La modalità pubblica **Tavolo manuale** (`author-manual`) funziona anche in solitario e raccoglie una copia tecnica di tutte le carte disponibili: **60 Demoni, 73 Tributi, 2 Fato e 20 Boss provvisori**. È una partita completa: ogni Magista parte con 5 Rifornimenti, il Limbo mostra 5 Demoni e sono attivi pesca, pagamento, evocazione, rabbocco, fine turno, sfide e Gemme. Un clic permette inoltre di mostrare, trasferire, scartare o rimescolare una carta; i Demoni possono essere spostati fra Limbo, mazzo e propria Cerchia, con stelle manuali conteggiate; il Boss può essere scoperto, ruotato nei due sensi, rimescolato o scartato. Gli effetti non ancora implementati restano neutri e la modalità non usa bot.

Gli effetti automatizzati sono **HAFGUFA, SELKIE, PUKA, MOLOCH, HULI, RYUTO, JAKALOPE, STOLAS, SIBILLA, NEKOMATA, ORIAS, BASAN, AMY, KOTOBUKI, BAFOMETTO, KUKEGEN, ORA e BELLETH**. Le riserve e i motivi puntuali dei 42 blocchi sono nel [ciclo effetti](docs/DEMON_EFFECT_IMPLEMENTATION_2026-09-19.md). Il mazzo segue le 73 righe del foglio rifornimenti: 36 Elementi, 10 Magie, 15 Spostastelle e 12 Manufatti. Dettagli e limiti in [Aggiornamento Tributo](docs/TRIBUTE_UPDATE_2026-09-20.md). Sono inoltre giocabili [20 Boss provvisori](docs/PROVISIONAL_BOSSES.md): nome e cinque valori provengono dal file dell'autore, mentre effetti e immagini non sono presenti e non vengono inventati.

La pagina **Demoni** usa le **60 identità e i 60 costi** del workbook sostitutivo. Il costo è mostrato sia in notazione compatta sia espansa, il simbolo E/A/P precede l'effetto e le cinque immagini in `materiale/img` sono indicate chiaramente come provvisorie per elemento.

La lista consolidata di contenuti, regole, immagini, deployment e verifiche ancora mancanti è nel [registro del lavoro aperto](docs/OPEN_WORK.md). La tabella effetti riconsegnata il 13 settembre con intestazione esplicita conferma la struttura delle sei colonne e non altera le 60 righe dati già conservate.

Le Risorse sul tavolo mostrano i **PNG originali**, preservandone testi e modificatori. Le 90 carte delle quattro nuove cartelle Tributo sono state verificate byte per byte contro le copie pubbliche. Catalogo, Limbo, Pile e zoom dei Demoni usano l'immagine provvisoria del rispettivo elemento; le illustrazioni nominali restano da ricevere.

Questa versione è un playtest parziale: composizione dei mazzi, stelle e poste sono convenzioni tecniche dichiarate. **Vince il primo Magista che raggiunge 5 Gemme.** Il mazzo separato contiene [20 Boss provvisori](docs/PROVISIONAL_BOSSES.md) con nome e valori E/W/F/T/A: la carta resta coperta fino alla sfida, la vittoria assegna una Gemma e prepara il Boss successivo. Effetti e immagini Boss non sono disponibili e non vengono inventati. Non si dichiara raggiunto il 30% del catalogo ufficiale, il cui denominatore resta da definire.

Ogni effetto di tipo **A** può essere attivato al massimo una volta per turno per ciascuna copia del Demone, anche se il Magista dispone ancora di azioni o ne ha ottenute di aggiuntive.

## Avvio

Serve Node.js 22 o successivo e npm. Dalla cartella del progetto:

```powershell
npm ci
npm run build
npm start
```

Aprire **http://127.0.0.1:2567**. Se PowerShell blocca `npm.ps1`, usare `npm.cmd` al posto di `npm`.

Su Windows è disponibile anche `Avvia Demonicute.cmd`: installa le dipendenze se necessario, compila e avvia il server. Lasciare aperta la finestra durante la prova.

1. Scegliere il nickname in Profilo.
2. Creare una stanza con il mazzo Demoni reali, oppure aprire il Tavolo manuale dal riquadro introduttivo. Il Tavolo manuale accetta 1–5 Magisti umani e non usa bot.
3. Ogni umano seleziona Pronto. L'host avvia la partita quando tutti sono pronti.
4. Cliccare una carta per ingrandirla; usare i comandi esterni alla carta per evocare o attivare. Il costo è pagato sommando i valori Tributo e rispettando il minimo elementale. Per esempio, una sola carta da 2 Fuoco paga BASAN.
5. Quando JAKALOPE o BASAN richiedono una ricerca, scegliere fra le carte disponibili nel pannello privato. Le altre azioni attendono questa scelta.
6. Per un duello scegliere avversario e posta, rispondere alle eventuali finestre Spostastelle, preparare le scelte coperte e selezionare Pronto. La partita termina quando un giocatore raggiunge 5 Gemme. L'host può interrompere il playtest.

Per un secondo giocatore sullo stesso PC usare un altro profilo browser o una finestra privata. Due schede con lo stesso cookie rappresentano la stessa persona: la connessione più recente sostituisce quella precedente. Le stanze pubbliche sono ricercabili dal menu; le private richiedono il codice.

Per giocare online senza account sono inclusi [`render.yaml`](render.yaml) e la [guida GitHub e Render](docs/DEPLOY_RENDER.md). Dopo la pubblicazione basta aprire il link HTTPS, scegliere un nickname e condividere il codice della stanza privata. In lobby l'host può usare **Chiudi stanza** per riportare tutti al menu.

`npm run dev` compila il server e avvia Vite per il frontend. Le modifiche client si aggiornano tramite Vite; riavviare il comando dopo modifiche server/motore. Il canale Vite usa la porta separata 24678, configurabile con `HMR_PORT`. `npm start` usa il frontend compilato se presente.

## Verifiche e simulazioni

```powershell
npm run typecheck
npm test
npm run build
npm run test:browser
npm run simulate -- --sessions 10 --players 3 --seed 42
npm run simulate -- --replay artifacts/simulations/session-0001.replay.json
```

Il simulatore da comando usa **author-playtest** per default e lo stesso motore delle stanze, senza browser né attese reali. Parametri principali: `--sessions`, `--players`, `--difficulty easy|medium|hard`, `--seed`, `--max-turns`, `--max-actions`, `--out`, `--reactions decide|timeout`. Con `timeout` avanza il tempo virtuale delle sole finestre facoltative. Una sessione può terminare a 5 Gemme oppure per un limite tecnico dichiarato.

I report JSON/CSV/testo distinguono transizioni, sfide, scelte, scarti e stop; i replay comprendono seed, comandi, avanzamenti del tempo e hash/versioni del codice, delle regole e del catalogo. Sono debug locale riservato, non dati pubblicati dal server. Un replay richiede versioni compatibili; i tempi misurano il calcolo, non la durata percepita online.

`npm test` include motore e integrazione con un server dedicato e client indipendenti. Playwright richiede Chrome o `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`; per default avvia un server di test su **2571**, distinto da quello ordinario su 2567. Il seed riproducibile resta confinato al processo di test.

I vecchi preset `technical-fixtures` e `challenge-fixtures` sono conservati esclusivamente per le regressioni automatiche. Il server li accetta solo con **entrambi** `NODE_ENV=test` e `DEMONICUTE_ALLOW_FIXTURES=1`; non sono disponibili in produzione o nei normali menu. I test che ne hanno bisogno li richiedono esplicitamente.

Le verifiche della 0.3.9 sono registrate nel [CHANGELOG](docs/CHANGELOG.md); gli esiti precedenti restano storici.

## Regole, fonti e limiti

Il pagamento somma i valori Tributo: il totale deve raggiungere almeno il costo e rispettare il minimo dell'elemento richiesto; **Etere soddisfa qualunque minimo come jolly**. Il sovrapagamento è consentito senza resto: tutte le Risorse selezionate vengono scartate e l'energia eccedente è persa. Il server valida il pagamento indipendentemente dalla proposta del client e la selezione automatica minimizza prima l'eccedenza, poi conserva Spostastelle e modificatori strategicamente più preziosi. Magie e Manufatti non sono ancora pagamenti giocabili; la loro priorità sarà applicata quando entreranno nel catalogo attivo. Le ricerche obbligatorie rivelano solo al proprietario i tipi e le quantità disponibili, senza ordine del mazzo o identificativi delle copie nascoste.

Il setup di prova usa 16 copie tecniche di ciascuna delle 60 identità Demone, 120 Risorse distribuite ciclicamente tra le 46 varianti, mano iniziale 5, Limbo 5, 4 postazioni e massimo 3 Demoni per Pila, 2 azioni per turno e mano massima 20. Non ci sono Pile iniziali; ogni partecipante inizia con una Gemma da una riserva di 60. Ogni Magista riceve un elemento casuale distinto, ordinato in senso orario secondo il ciclo Etere → Acqua → Fuoco → Terra → Aria. Queste quantità non costituiscono una lista mazzo ufficiale o una misura del bilanciamento.

Nei duelli il conteggio elementale applica protezione gialla > X > modifiche numeriche, per singolo Demone e con minimo zero. Le scelte coperte restano private anche dopo un rientro. Le sostituzioni avvengono nella stessa Pila, senza azioni né Entrata; Pronto le blocca prima della risposta. Poste, pareggio, priorità e riferimento delle stelle protette rispetto ai passivi conservano le convenzioni dichiarate nel [perimetro del playtest](docs/REAL_DEMON_PLAYTEST.md).

Sono esclusi 10 Elementi con modificatore Gemma incompleto, 14 varianti Spostastelle, Magie e Manufatti. Lo Spostastelle 31 può ruotare i Boss provvisori e, nei duelli, rifiutare o deviare con la pescata prevista dal testo. Nessuna carta esclusa viene distribuita con un effetto cancellato.

Per i Demoni prevalgono la lista incollata dall'autore e le successive conferme esplicite dei soli campi indicati. Il JSON autorizzato fornisce i 39 costi già associati; il workbook completa i costi assenti e i riferimenti sprite. Per le Risorse collegate sono trascritti i PNG originali, preservando le varianti dei pentagoni. La galleria conserva i 60 gruppi/riferimenti e le 181 immagini: questi numeri non sono equivalenti ai tipi meccanici attivi.

Fonti e dipendenze sono in [SOURCE_AUDIT](docs/SOURCE_AUDIT.md), [RULES_MATRIX](docs/RULES_MATRIX.md), [COVERAGE](docs/COVERAGE.md), [REAL_DEMON_PLAYTEST](docs/REAL_DEMON_PLAYTEST.md) e [REAL_RESOURCE_AUDIT](docs/REAL_RESOURCE_AUDIT.md). L'[Addendum 1](docs/addendum-1.md) prevale sui punti incompatibili della [specifica iniziale](docs/specification.md). Il prototipo `../demo` e i materiali originali restano in sola lettura.

## Architettura e sessioni

- `src/engine`: transizioni pure, RNG riproducibile e validazione atomica.
- `src/content`: catalogo, preset e asset, separati dal comportamento.
- `src/server`: Colyseus autoritativo, autenticazione, stanze, ritmo e viste filtrate.
- `src/client`: menu, tavolo, zoom e cronologia in italiano.
- `src/bots`: tre politiche che ricevono la sola vista del proprio posto.
- `src/simulator`: batch e replay senza grafica.

Il server usa un cookie casuale HttpOnly/SameSite Strict; l'ID pubblico e il nickname non consentono di occupare il posto altrui. Il rientro dopo refresh usa lo stesso cookie. Le sessioni scadono dopo 12 ore; lo stato è in memoria e non sopravvive al riavvio del server. Le stanze senza connessioni vengono eliminate dopo 30 minuti.

La disconnessione di un umano o dell'host sospende l'avanzamento. Il server aspetta la presentazione degli eventi a tutti prima della mossa successiva; un client in ritardo porta a una pausa esplicita. Non si sostituiscono automaticamente persone con bot. L'host può chiudere il test. Seed, ordine dei mazzi e mani avversarie non sono inviati nelle viste di rete.

Il clock delle reazioni conta solo tempo attivo, escludendo presentazione e pause. Tutti ricevono priorità in senso orario; ogni risposta riavvia il giro, che termina dopo un’orbita completa senza risposte. La finestra facoltativa dura 5 secondi; preparazione e scelta obbligatoria del perdente non scadono automaticamente. I bot decidono anche fuori turno dalla sola propria vista filtrata. I test di rete usano `NODE_ENV=test` e `DEMONICUTE_TEST_SEED=42` nel processo dedicato: questo seed non è accettato dalle API né usato in produzione.

## Server remoto

È incluso `render.yaml` per un Web Service Node con sito e WebSocket allo stesso indirizzo, una sola istanza e aggiornamenti manuali. La [guida di pubblicazione](docs/DEPLOY_RENDER.md) contiene i parametri già preparati. È disponibile anche un Dockerfile per un singolo processo; build e deployment Docker non sono stati verificati in questo ambiente. Nessuna distribuzione Internet è stata effettuata.

Configurare `HOST=0.0.0.0`, `PORT` e `NODE_ENV=production`. Su Render l'origine HTTPS viene letta automaticamente da `RENDER_EXTERNAL_URL`; altrove o con un dominio personalizzato impostare `PUBLIC_ORIGIN=https://nome-del-server`. Una configurazione di produzione priva di origine HTTPS valida interrompe l'avvio con un errore esplicito. Il server ascolta per default su `0.0.0.0` in produzione, su localhost negli altri ambienti. Client e API devono condividere l'origine; il proxy deve inoltrare anche WebSocket e cookie. In produzione avviare `node dist/runtime/src/server/index.js` dopo `npm ci --include=dev` e `npm run build`, oppure usare l'immagine Docker.

Per le prove coordinate non servono registrazione o database. **Riavvii e deploy cancellano sessioni e partite**; non abilitare repliche o autoscaling. Il piano Free di Render si sospende dopo 15 minuti senza traffico in ingresso; dettagli e fonte nella guida. Il recupero dopo refresh o disconnessione richiede lo stesso cookie non scaduto e la stessa istanza ancora attiva. Una prova locale non equivale a un deployment remoto verificato.

I controlli HTTP verificano il cookie e i permessi anche prima della prenotazione di un posto Colyseus. Limiti tecnici: 300 richieste API al minuto per sessione (prima del cookie, per indirizzo del collegamento), 30 tentativi matchmaking al minuto per sessione, corpo HTTP massimo 8 KiB e WebSocket massimo 16 KiB. I controlli di salute restano disponibili anche quando una sessione supera la quota. Non si usano header IP inviati dal browser per identificare i giocatori.

Le API Colyseus sono state confrontate con la [documentazione server](https://docs.colyseus.io/server), [autenticazione](https://docs.colyseus.io/auth/room) e [SDK](https://docs.colyseus.io/sdk). Le versioni esatte sono nel lockfile; gli override `nanoid` e `qs` mantengono le dipendenze transitive alle versioni corrette verificate con il progetto.
## Helper bot Python

`bots.ai` provides a tiny negamax-based bot that can be reused across games by
implementing the `GameState` protocol. See `tests/test_ai.py` for an example
Tic-Tac-Toe implementation and how the bot chooses strong moves.

## ?Puro elemento? ? 28 settembre 2026

Glasyabo non ha pi? una riserva: la condizione indica qualunque carta Tributo di tipo Elemento ed esclude Magie, Spostastelle e Manufatti. Audit corrente: 46 implementazioni dirette, 14 con riserva e 0 bloccate.

## Conferme finali ? 28 settembre 2026

Le riserve di Akerbeltz, Behemoth, Belfagor, Bunjip, Euridice, Leprechaun, Samael, Lucifero e Krampus sono chiuse dalla [fonte autore](sources/author-final-demon-clarifications-2026-09-28.json). Il motore espone le direzioni e distanze confermate, mantiene la copia di Leprechaun fino all?uscita dalla Cerchia, attiva l?Entrata di Euridice e applica la procedura di selezione/rivelazione di Krampus.

## Aggiornamento EL COCO — 10 ottobre 2026

La [conferma corrente](sources/author-el-coco-confirmation-2026-10-10.json) sostituisce la procedura precedente: a inizio turno, se EL COCO è attivo, il proprietario sceglie se tenerlo scartando una carta oppure spostarlo nel Limbo. Non pesca carte, non richiede due scarti e non torna nel mazzo Evocazioni.

## Aggiornamento corrente ? 28 settembre 2026

Tutte le 60 identit? hanno ora un effetto eseguibile: 45 implementazioni dirette, 15 implementazioni con riserva e 0 bloccate. Gli ultimi undici effetti collegati sono KRAMPUS, LEPRECHAUN, BUNJIP, EL COCO, SAMAEL, LUCIFERO, JINN, AKERBELTZ, EURIDICE, BEHEMOTH e BELFAGOR. La procedura storica di EL COCO è superata dall'aggiornamento del 10 ottobre riportato sopra.

# Ciclo effetti Demone — 19 settembre 2026

Fonte prevalente: `docs/sources/lista-carte-2026-09-17.xlsx`, 60 righe. Ogni identità è presente nel mazzo `author-playtest` ed è quindi estraibile dal Limbo. Un effetto classificato come bloccato resta `none` nel motore: il testo è visibile sulla carta, ma non produce conseguenze inventate.

Regola generale confermata dall'autore il 19 settembre 2026: **ogni effetto di tipo A può essere usato al massimo una volta per turno**. Il limite è registrato sulla singola copia del Demone e vale anche quando restano azioni o se ne ottengono di aggiuntive; al turno successivo la stessa copia può essere attivata nuovamente.

## Implementati senza riserve aggiuntive (34)

HAFGUFA, SELKIE, PUKA, MOLOCH, HULI, RYUTO, JAKALOPE, STOLAS, ANEMOS, YOWIE, AMMIT, TIFONE, TENGU, BOTO COR DE ROSA, BABI, IMP, MAZMURELLO, LENGHELO, PAZUZU, GUAEKO, ECHIDNA, ARPIA, BELZEBU, LILITH, MAMMON, BANSHEE, RAKTABIJA, WINDIGO, KAPPA, ZIN, MEDUSA, BAKU, LEVIATANO e BADALISCHIO. ANEMOS fa scegliere il bersaglio al proprietario e poi lascia al Magista scelto la selezione privata dello scarto. YOWIE rende ogni Tributo Terra valido per qualsiasi requisito elementale fino a fine turno. AMMIT lascia al Magista scelto la selezione del proprio Demone attivo; TIFONE concatena costo e bersaglio; TENGU si libera e aggiunge un Demone Aria dal Limbo a uno Slot disponibile. BOTO e BABI mostrano privatamente i Demoni del mazzo Evocazioni con l’elemento richiesto e scambiano la propria carta con quella scelta nella stessa Pila, senza effetti Entrata. GUAEKO tratta Pergamena e Pergamagia come Magia. ECHIDNA fa scegliere prima una Pila ammissibile e poi un suo Demone LV1 non attivo; dopo la prima risoluzione permette di terminare oppure ripetere su una Pila diversa. ARPIA sceglie un LV1 dal Limbo; BELZEBU mostra privatamente la mano avversaria; LILITH usa la scelta Magista, Demone e Slot dopo lo scarto Aria. MEDUSA rivela un Tributo e, se contiene Acqua, fa scegliere una Pila e ne blocca tutti i Demoni. BADALISCHIO sceglie un Demone attivo e blocca tutta la Pila che lo contiene alla propria Entrata. BAKU sceglie una Pila contenente almeno un Demone bloccato, la sblocca interamente e aggiunge a Baku le stelle stampate del Demone attivo. Ogni riferimento a bloccare un Demone equivale a bloccare tutta la sua Pila. LEVIATANO propone una pescata facoltativa per ogni Demone appena bloccato, anche nei blocchi multipli e dopo Karma; la propria carta Acqua soddisfa la condizione della Pila.

## Implementati con riserva esplicita (15)

- KRAKEN: la propria carta soddisfa la condizione Acqua; ogni recupero di una o più carte dagli scarti genera una sola scelta facoltativa.
- SIBILLA: una volta per turno; intercetta le pescate dal mazzo Risorse gestite dal motore.
- NEKOMATA: l'abilità è di tipo A; rimescola sé stessa e pesca fino a 4, fermandosi a mazzo esaurito o mano piena.
- ORIAS: usa gli Spostastelle collegati e richiede un Demone di livello stampato 1 nella stessa Pila.
- BASAN: cerca soltanto le varianti Spostastelle attualmente collegate al mazzo Risorse.
- AMY: il +2 LV★ resta sulla carta perché il testo non indica una scadenza; la Risorsa pescata viene rivelata nell'evento pubblico.
- KOTOBUKI: `DEUS` è interpretato come il Boss corrente; le due Risorse sono rivelate e una Terra scopre il Boss.
- BAFOMETTO: il +2 LV★ dura fino a fine turno; una seconda attivazione è impedita dalla regola generale degli effetti A.
- KUKEGEN: pesca fino a 2, poi impone uno scarto privato; quando una perdita di sfida lo libera torna nel Limbo. Future cause di liberazione dovranno usare la stessa regola.
- ORA: intercetta il rabbocco del Limbo dopo una propria evocazione, una volta per turno quando accettato.
- BELLETH: sposta un Demone avversario non attivo sotto un proprio Demone attivo, rispettando la capienza della Pila.
- NUE: pesca e rivela fino a capienza; il furto casuale dopo una carta Aria richiede spazio in mano e un avversario con carte.
- ZIZ: prende fino a due carte casuali, fermandosi per esaurimento della mano bersaglio o limite mano, poi tenta la pesca compensativa.
- VODNIK: dopo una Risorsa Acqua apre una finestra privata contenente soltanto i Manufatti negli scarti e gioca quello scelto; resta aperta l’entrata automatica alla rivelazione indicata nella condizione.
- GLASYABO: interpreta “puro elemento” come una Risorsa con un solo elemento stampato, escluso Etere, e mostra nella finestra degli scarti soltanto le Magie.

## Tentati e bloccati da dipendenze mancanti (11)

KRAMPUS, LEPRECHAUN, BUNJIP, EL COCO, SAMAEL, LUCIFERO, JINN, AKERBELTZ, EURIDICE, BEHEMOTH e BELFAGOR.

I blocchi ricadono in quattro famiglie non ancora definite o non ancora presenti nel gioco: stato bloccato/addormentato e liberazione generale; Magie, Manufatti e Pergamene giocabili; scelte o trasferimenti concatenati con bersagli multipli; trigger globali/fuori turno e procedure speciali del Limbo. Il motivo puntuale per tutte le 60 righe è codificato e verificato in `src/content/author-demon-effect-audit.ts`.

## Presentazione e fonti grafiche

Costo, elemento, stelle, tipo, condizione ed effetto arrivano dal workbook prevalente. Il costo compatto viene mostrato anche in forma espansa, per esempio `3A+2 (5 totale, minimo 3 Aria)`. Il testo effetto è preceduto dal simbolo E/A/P.

Le cinque immagini in `materiale/img` sono usate come artwork provvisori per elemento, con etichetta visibile. I 90 PNG nelle quattro cartelle Tributo sono byte-identici alle copie pubbliche `source-01.png`–`source-90.png`; Magie e Manufatti restano riferimenti consultabili, non effetti giocabili.

## Conferma Pazuzu — 26 settembre 2026

Pazuzu è ora eseguibile secondo [la conferma autore](sources/author-pazuzu-confirmation-2026-09-26.json): conta i Demoni Aria della propria pila incluso sé stesso, fa scegliere un altro Magista, trasferisce X carte casuali e apre la scelta privata su tutta la mano aggiornata per restituirne una al bersaglio. Sono selezionabili anche carte possedute prima del furto. Se il bersaglio ha meno di X carte, si prendono quelle disponibili; senza bersagli con carte l’effetto termina. Il trasferimento non è troncato dal limite tecnico di pesca. Le precedenti liste di effetti neutrali in questo documento sono storiche; l’audit corrente conta 33 effetti eseguibili (19 implementati, 14 con riserve) e 27 bloccati.

## Cinque Manufatti rimanenti - 2 ottobre 2026

Specchio nero, Abadir, Amuleto protettivo, L'unto e Succo di demone ora hanno effetti eseguibili: tutti i 12 Manufatti della lista Tributo corrente sono automatizzati. Specchio comprende Demoni, Magie, Spostastelle e altri Manufatti secondo la conferma autore; esclude pagamenti e Fato. Le variazioni passive di stelle nei confronti restano nel calcolo delle sfide, senza una nuova attivazione. Abadir mostra il Boss coperto soltanto al proprietario; il cambio del Boss scoperto lo mette in fondo e volta il successivo. Succo offre il risveglio facoltativo solo dopo un Elemento. Amuleto filtra bersagli avversari di blocco/liberazione, compreso Belfagor; L'unto esclude Magisti con Demoni gia addormentati.

Fonte: `docs/sources/author-artifact-confirmations-2026-10-02.json`. Rimangono aperti Pranayama sulle pescate da effetti e i dati Boss non consegnati; nessuna dichiarazione di alpha completa.

# Aggiornamento prevalente - 2 ottobre 2026

Tutti i 60 effetti Demone del catalogo corrente sono automatizzati senza riserve nell'audit, dopo le conferme autore del 2 ottobre. Il nome pubblico e BELETH, con ID storico conservato. Le acquisizioni possono superare sei carte: dopo l'effetto il proprietario sceglie subito gli scarti obbligatori. I vincoli espliciti fino al limite stampati su alcuni passivi restano rispettati. Vodnik, Mazmurello, Leprechaun, Lenghelo e Imp rivelati entrano in cima a qualunque Slot scelto, anche se la Pila ha gia raggiunto il limite tecnico di tre carte, per conferma autore del 2 ottobre.

Verifiche: 250/250 test, typecheck, build, dieci simulazioni senza errori; browser catalogo e partita autore 2/2, manuale 1/1 dopo aggiornamento del selettore obsoleto. Le sezioni storiche sotto non rappresentano i conteggi correnti dei Demoni. Le parti Magia ancora da verificare sono nel [nuovo audit](MAGIC_EFFECT_AUDIT_2026-10-02.md).

# Registro completo del lavoro aperto

Aggiornamento prevalente del 20 settembre 2026: la [lista Tributo corrente](TRIBUTE_UPDATE_2026-09-20.md) contiene 73 carte. Quantità del mazzo Tributo, valori, direzioni Spostastelle, Stoppastella, Hocus Pocus e formula +1/−2 per Gemma sono aggiornati e confermati. Le esclusioni e le domande riferite al precedente mazzo nelle sezioni seguenti conservano valore storico. Restano aperti i limiti espressamente elencati nel nuovo rapporto.

## Aggiornamento prevalente — 19 settembre 2026

La nuova lista sostitutiva contiene **60 identità**, tutte distribuite nel mazzo automatico ed estraibili dal Limbo. **19 effetti** sono automatizzati e **41** restano neutrali dopo un tentativo documentato riga per riga. ANEMOS usa la conferma successiva `Un magista a tua scelta scarta una carta.` L'elenco aggiornato, incluse le dieci riserve, è nel [ciclo effetti](DEMON_EFFECT_IMPLEMENTATION_2026-09-19.md); il testo sotto descrive la precedente baseline del 15 settembre e non è più lo stato corrente per conteggi, costi o nomi.

Le immagini nominali restano mancanti, ma `materiale/img` fornisce cinque artwork provvisori per elemento ora mostrati su tutte le carte. Le quattro cartelle Tributo sono state ricevute e collegate. Tutte le 10 Magie sono nel mazzo e hanno effetto automatizzato; Richiamo magico usa l’effetto provvisorio confermato il 24 settembre. Sette Manufatti sono automatizzati e cinque restano neutrali per dipendenze aperte; le varianti escluse restano separate.

Stato verificato il **15 settembre 2026** rispetto alle fonti autorizzate e alla versione 0.3.8. `author-playtest` resta il preset automatico; `author-manual` rende tutte le carte attualmente disponibili manipolabili senza attivarne gli effetti incompleti. La tabella con intestazione consegnata il 13 settembre conferma che le sei colonne sono **Nome, Elemento, Stelle, tipo di effetto, Trigger, Effetto**. Le sue 60 righe dati sono identiche alla fonte del 10 settembre: chiarisce la struttura, ma non sostituisce celle vuote, `?`, `A o E?` o testi dubbi con decisioni nuove.

## Contenuto disponibile ma non ancora collegato

### Demoni

Sono giocabili automaticamente 12 Demoni su 59 identità: SELKIE, NEKOMATA, PUKA, MOLOCH, RYUTO, JAKALOPE, PASAN/BASAN, HULI, BELLETH/BELETH, SIBILLA, ORIAS e ORA. Le altre **47 identità non sono distribuite nel mazzo automatico**, ma sono raggiungibili nel tavolo manuale senza effetti automatici.

Le altre **47 identità** richiedono almeno una dipendenza di regola, timing, bersaglio, categoria di carta o sottosistema non ancora collegato:

HAFGUFA, WINDIGO, MEDUSA, KRAMPUS, ZIN, KAPPA, BOTO COR DE ROSA, LEPRECAUNO/LEPRECHAUN, GUAEKO, BAKU, LEVIATANO, BUNJIP/BUNYIP, KRAKEN, AMMIT, GLASYABO, EL COCO, MAMMON, SAMAEL, LUCIFERO, TIFONE, RAKTABIJA, BABI, AMY, JINN, IMP, LENGHELO, EURIDICE, KUKEGEN, YOWIE, KOTOBUKI, BAFOMETTO, AKERBELTZ, BADALISCHIO, NUE, MAZMURELLO, ECHIDNA, BEHEMOTH, BELFAGOR, ZIZ, LILITH, BELZEBU, STOLAS, BANSHEE, ARPIA, TENGU, ANEMOS e CAMAZOTZ.

Per queste carte mancano, a seconda del testo: blocco/liberazione e relativa durata; entrata automatica e destinazione con Cerchia piena; Pergamagie, Magie e Manufatti giocabili; scelta, scambio, furto o restituzione in più passaggi; trigger fuori turno e priorità; modifiche temporanee alle stelle; stato coperto/scoperto del DEUS; rifornimento del Limbo; oppure un timing esplicitamente assente o incerto. Il dettaglio riga per riga, inclusi refusi preservati, è in [DEMON_LIST_AUDIT.md](DEMON_LIST_AUDIT.md).

### Risorse e altre carte

- **10 varianti Elemento** con modificatore Gemma restano escluse: cinque `+1 per Gemma` e cinque `−1 per Gemma`. Servono formula, proprietà, scala e interazione con giallo/X.
- **14 Spostastelle** oltre alla variante 31 restano esclusi. Richiedono i rispettivi percorsi, finestre di reazione, bersagli e, per le modalità Boss, un Boss ufficiale utilizzabile.
- Le **10 Magie** correnti sono automatizzate, compreso Richiamo magico con l’effetto provvisorio del 24 settembre. Sette **Manufatti** sono automatizzati; Specchio nero, Abadir, Amuleto protettivo, L’unto e Succo di demone restano neutrali finché le rispettive dipendenze regolamentari non sono definite.
- Sono collegate le sole due carte **Fato** consegnate il 15 settembre: Buon Samaritano e Santa Inquisizione. Restano aperti quantità ufficiali, immagini, catalogo completo e gestione ufficiale del Fato al setup; il playtest usa una copia per carta e le inserisce dopo il Limbo iniziale come convenzione tecnica.
- Gli **8 nomi esterni del workbook** restano separati dalla lista autore corrente; non vanno aggiunti o fusi senza una nuova associazione esplicita.

### Immagini

- Mancano **tutte le 60 illustrazioni nominali dei Demoni** indicate dal workbook. I filename non sono immagini e i 9 simboli pubblicati non le sostituiscono.
- Per i 20 Boss provvisori mancano immagini ed effetti; il file consegnato contiene soltanto nomi e cinque valori. La grafica pentagonale generica non è un asset ufficiale.

## Regole che richiedono una decisione dell'autore

### Regole generali

- Quantità ufficiale pescata dall'azione di pesca; mano iniziale definitiva, limite mano e mulligan.
- Composizione e quantità ufficiali dei mazzi, copie per carta, distribuzione iniziale delle Gemme, riciclo o esaurimento dei mazzi.
- Relazione terminologica e meccanica fra Risorse, Tributi, Rifornimento, Carte Sfida, Pergamagie, Magie e Manufatti.
- Pagamento: Etere come jolly e sovrapagamento senza resto sono confermati e collegati; tutte le Risorse scelte vengono spese e il minimo elementale rimane obbligatorio. Resta aperta la precedenza dei 26 costi discordanti JSON/Excel.
- Versione finale di LEPRECAUNO/LEPRECHAUN: elemento, trigger ed effetto; l'identità e il costo 0 sono già registrati.
- Bloccato e addormentato sono sinonimi; inattivo indica esclusivamente un Demone non in cima alla Pila. Restano da definire liberazione, risveglio, durata e contributo delle stelle per gli effetti che li usano; capienza/riordino del Limbo e gestione dei Famigli.
- Limiti e frequenza dei passivi e dei Manufatti; timing e bersagli delle singole carte reazione future. La priorità circolare generale e le risposte alle risposte sono confermate.
- Timing delle 12 righe storicamente irrisolte, dove il testo non fornisce già un innesco sufficiente.

### Sfide e fine partita

- Costo ufficiale della sfida e rimborso dopo rifiuto o interruzione.
- Riferimento delle stelle protette dal giallo rispetto a valore stampato, passivi e modifiche precedenti.
- Formula del modificatore `−1 per Gemma` e delle altre varianti Gemma.
- Per i Boss sono confermati codici, orientamento, permanenza dopo pareggio/sconfitta, ricambio, costo e continuazione senza Boss a mazzo esaurito. Restano da ricevere elemento proprio, effetti, immagini e bonus dei Boss.
- Dettagli della posta: disponibilità fra fasi, scelta/destino di Gemme e carte della mano, reinserimento dei Demoni, più perdite, pareggio fra Magisti.
- Numero e limiti delle singole carte reazione; la priorità circolare e la riapertura dopo ogni risposta sono confermate e collegate.
- La vittoria a 5 Gemme è confermata e collegata; tutte le Gemme contano salvo eccezione stampata. Restano da chiarire eventuali tie-break e le conseguenze complete dei Boss.

## Lavoro tecnico non bloccato

- Le risposte dei due cicli sono conservate come fonti e riepilogate nelle [risposte ricevute](AUTHOR_QUESTIONS.md#secondo-ciclo--risposte-ricevute); mantenere distinti i contenuti futuri non ancora disponibili.
- Confermare quantità e procedura di setup delle carte Fato; ORA/Fato e il proseguimento della rivelazione sono ora esercitabili sulle due carte disponibili.
- Costruire le primitive riutilizzabili per scelte obbligatorie/facoltative, scarti, recuperi, trigger una volta per turno e spostamenti fra Pile; aggiornare insieme motore, viste private, protocollo, bot, UI, simulatore e replay.
- Ripulire gli audit storici che contengono ancora conteggi 0.2.x, mantenendoli esplicitamente sotto sezioni storiche e usando questo registro come stato corrente.
- Eseguire un playtest manuale reale e registrare problemi di usabilità e bilanciamento senza trasformarli in regole.
- Verificare Docker, eseguire il deploy Render e provare il multiplayer pubblico da dispositivi e reti distinti. Persistenza delle stanze oltre riavvii/deploy resta una possibile estensione, non una regola di gioco.
- Continuare a eseguire `npm ci`, typecheck, test, build, simulatore, replay, browser e avvio locale a ogni incremento proporzionato al rischio.

## Ordine consigliato

1. Famiglie dipendenti da blocco/liberazione, quindi Pergamagie/Magie/Manufatti, soltanto dopo le rispettive decisioni o fonti.
2. Completare i Boss provvisori, Fato e ulteriori Spostastelle man mano che arrivano effetti, immagini e conferme sulle regole ancora aperte.

Questo elenco non attesta una percentuale di completamento: il denominatore dell'intero catalogo ufficiale resta sconosciuto.

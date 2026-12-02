# Demoni reali nel gioco — 0.3.7, 15 settembre 2026

Aggiornamento del 1 dicembre 2026. Le modalità pubbliche usano una copia per identità nel mazzo Evocazioni. La composizione tecnica descritta più sotto documenta il playtest del 15 settembre.

> Aggiornamento prevalente 0.3.9, 19 settembre 2026: il mazzo contiene tutte le 60 identità del workbook sostitutivo; 19 effetti sono automatizzati e 41 restano neutrali. ANEMOS usa la conferma successiva `Un magista a tua scelta scarta una carta.` Costi, stelle e timing della tabella storica sotto non sono più correnti. Vedi [ciclo effetti](DEMON_EFFECT_IMPLEMENTATION_2026-09-19.md).

Il mazzo `author-playtest` contiene **12 Demoni** della lista autore, **46 Risorse originali** e **2 carte Fato**, senza carte fixture. Le altre **47 identità** restano consultabili nel catalogo con testi, costi, note e fonti; non sono distribuite finché i rispettivi effetti non sono implementati e verificati. Non è una selezione casuale o il raggiungimento del precedente obiettivo del 30%.

Le illustrazioni dei Demoni restano mancanti. Le schede nel Limbo, sul tavolo e nello zoom mostrano i dati reali e i simboli originali, con assenza dell'illustrazione dichiarata. Le 46 Risorse usano i PNG originali, senza sostituire o coprire testo e modificatore dell'immagine. Il [registro Risorse](REAL_RESOURCE_AUDIT.md) distingue ogni variante e le esclusioni.

## Effetti collegati

Testi e timing provengono dalle [60 righe autore](sources/author-demons-2026-09-10.tsv). I costi mantengono la precedenza descritta nelle [conferme](DEMON_CONFIRMATIONS.md). Le stelle di PASAN/BASAN sono confermate direttamente dall'autore. Ogni effetto E si applica solo all'evocazione; scoprire o sostituire la cima durante un duello non lo riattiva.

| Demone | Profilo | Costo in uso | Comportamento collegato | Dipendenza o convenzione dichiarata |
|---|---|---|---|---|
| SELKIE | Acqua, 1 stella, E | 2, minimo 1 Acqua; JSON | Recupera una carta casuale dagli scarti, con RNG riproducibile | Scarti vuoti o mano piena: nessun recupero; il pagamento entra negli scarti prima dell'effetto |
| NEKOMATA | Etere, 1 stella, E | 2 generici; JSON | Rientra nel mazzo evocazioni, lo rimescola e pesca fino a 3 Risorse | Mazzo finito e limite mano; può ricomparire subito nel rabbocco del Limbo, senza nuova attivazione |
| PUKA | Etere, 2 stelle, E | 2 Etere; Excel | Ottiene un'azione extra dopo aver speso quella di evocazione | Nessuna dipendenza specifica oltre alle regole di turno di prova |
| MOLOCH | Fuoco, 3 stelle, P | 7, minimo 3 Fuoco; Excel | La cima guadagna una stella per ogni Demone di livello 1 nella propria Pila | Si usa il livello stampato delle carte della Pila, incluse le coperte, come riferimento tecnico non ricorsivo |
| RYUTO | Fuoco, 1 stella, P | 4, minimo 2 Fuoco; Excel | La cima guadagna una stella per ogni Gemma posseduta | Conteggio dinamico anche nei duelli; distribuzione iniziale delle Gemme tecnica |
| JAKALOPE | Terra, 1 stella, E | 2, minimo 1 Terra; JSON | Fa scegliere una carta Elemento Terra di valore esattamente 3 presente nel mazzo Risorse | Il costo Excel discordante non sostituisce il JSON; ricerca privata, senza rimescolamento aggiunto |
| PASAN / BASAN | Fuoco, 1 stella, E | 2 Fuoco; conferma autore | Fa scegliere uno Spostastelle presente nel mazzo Risorse | La nota originale isolata «1» è conservata, senza attribuirle una meccanica; disponibile la variante 31 |
| HULI | Fuoco, 2 stelle, A | 3, minimo 3 Fuoco; JSON | Spende un'azione, fa scegliere una carta da scartare e poi uno Spostastelle da recuperare dagli scarti | Le due scelte sono private e riprendibili; l'azione è disponibile solo se la sequenza può arrivare a uno Spostastelle |
| BELLETH / BELETH | Terra, 3 stelle, A | 6, minimo 3 Terra; conferma autore | Sposta un Demone non attivo — sotto la cima di una Pila avversaria — sotto un proprio Demone attivo | Scelta privata e atomica di carta, Pila sorgente e Pila destinazione; ordine residuo conservato, inserimento subito sotto la cima, massimo 3 carte |
| SIBILLA | Etere, 2 stelle, P | 2, minimo 1 Etere; JSON | Dopo ogni Risorsa pescata nel proprio turno mostra la carta e propone sì/no; un sì la rimescola e la sostituisce | Include pescate da effetti; un no non consuma l'uso, un sì blocca altri cambi fino al successivo turno del proprietario |
| ORIAS | Fuoco, 2 stelle, P | 3, minimo 2 Fuoco; JSON | Ogni Spostastelle giocato, anche fuori turno, propone sì/no per pescare una Risorsa | Deve essere attivo e avere sotto di sé, nella stessa Pila, almeno un Demone stampato di livello 1; capienza mano e mazzo finito restano limiti |
| ORA | Aria, 1 stella, P | 4, minimo 2 Aria; JSON | Dopo il rabbocco del Limbo conseguente a una propria evocazione propone sì/no per rimescolare la nuova Evocazione e rivelare la successiva | Una volta per turno quando accettato; un Fato sostituito non si risolve, mentre un eventuale secondo Fato sì |

## Pagamento, ricerca e composizione

I due **Fato** provengono dalla [fonte del 15 settembre](sources/author-fates-2026-09-15.json). **Buon Samaritano** fa scegliere una carta della propria mano e un altro Magista con spazio in mano; **Santa Inquisizione** fa scegliere uno dei propri Demoni attivi, cioè la cima di una Pila, e lo rimescola nel mazzo Evocazioni. Il Fato va negli scarti e la rivelazione continua fino a un Demone. In assenza di bersagli l'Imprevisto termina senza bloccare il gioco. Le opzioni sono visibili soltanto al Magista che risolve.

Il pagamento somma il **valore Tributo** delle carte, rispettando il minimo dell'elemento richiesto; **Etere vale come jolly** per qualunque minimo. Per conferma dell'autore del 13 settembre, il totale può superare il costo e **non esiste resto**: tutte le Risorse selezionate vengono scartate e l'energia eccedente è persa. La selezione automatica preferisce il totale legale più basso e poi conserva le carte strategicamente più preziose, in particolare Spostastelle e modificatori; a ulteriore parità usa meno carte. Magie e Manufatti non sono ancora pagamenti attivi, quindi la preferenza futura per conservare una Magia rispetto a un Elemento di pari valore è registrata ma non ancora applicabile. I valori non sono il numero di carte scartate: una carta da 2 Fuoco paga da sola PASAN. Il server valida ogni combinazione senza fidarsi del client. Carte ripetute, non possedute, valori insufficienti o minimo elementale errato vengono rifiutati senza modificare lo stato.

Le ricerche obbligatorie mostrano solo al proprietario i tipi di carte corrispondenti e le copie disponibili, mai l'ordine del mazzo o gli identificativi delle copie nascoste. Le scelte facoltative di SIBILLA, ORIAS e ORA sono altrettanto private e bloccano la sequenza fino al sì/no; una coda deterministica conserva più inneschi simultanei. Se non ci sono candidati o spazio in mano, l'effetto termina senza bloccare la partita. Gli altri partecipanti e l'osservatore non ricevono le opzioni. Comandi duplicati e versioni obsolete mantengono le garanzie del motore condiviso.

La composizione è ancora **tecnica**: 16 copie di ciascuno dei 12 Demoni, una copia per ciascuno dei due Fato, 120 Risorse assegnate ciclicamente alle 46 varianti, mano iniziale 5, Limbo 5, 4 postazioni con massimo 3 carte per Pila, 2 azioni per turno e mano massima 6. Il Limbo iniziale contiene soli Demoni; i Fato vengono rimescolati nel mazzo dopo la sua preparazione. Non ci sono Pile iniziali. Riserva di 60 Gemme con una iniziale per partecipante; quantità e distribuzione non vengono presentate come lista mazzo ufficiale o bilanciata. Ogni giocatore riceve inoltre un elemento distinto: la selezione è casuale e riproducibile, mentre l'ordine al tavolo segue ciclicamente Etere → Acqua → Fuoco → Terra → Aria, saltando gli elementi non estratti.

## Duelli e Boss provvisori

I duelli usano i Demoni reali e i 45 modificatori Elemento trascritti dai PNG: numerici, X e protezione gialla, con la precedenza dell'[Addendum 1](addendum-1.md). Restano esplicite le convenzioni sui timeout delle finestre facoltative, sulle stelle di riferimento, sul pareggio e sulla posta in ordine Gemme, Demoni in cima e carte casuali della mano. Nel preset pubblico la partita termina quando un giocatore possiede **5 Gemme**; per conferma dell'autore, contano anche le Gemme ottenute in altri modi salvo eccezione sulla carta.

Il mazzo separato contiene i [20 Boss provvisori](PROVISIONAL_BOSSES.md) consegnati dall'autore. La carta corrente è privata e coperta; viene rivelata alla dichiarazione, una vittoria stretta assegna una Gemma e prepara coperto il Boss successivo. L'autore ha confermato mappatura E/W/F/T/A, orientamento, permanenza dopo pareggio/sconfitta, costo di un'azione ed esaurimento senza riciclo. Il file non contiene effetti, immagini o l'elemento proprio separato; il bonus del Boss verrà aggiunto in seguito.

Per conferma dell'autore del 20 settembre, gli Spostastelle sono utilizzabili sia nelle sfide Boss sia nelle sfide tra Magisti e il loro uso costa **0 azioni**. Questo costo è distinto dall'azione spesa per dichiarare la sfida. Lo Spostastelle 31 permette al difensore di rifiutare o deviare il duello e pescare una carta; contro un Boss provvisorio può ruotarlo di 2 posizioni orarie. Lo spazio conserva il cerchio e il pentagono a sinistra del Limbo, usando una grafica generica dichiarata anziché inventare un asset ufficiale.

Sono esclusi dal mazzo 10 Elementi con modificatore Gemma non definito, 14 varianti Spostastelle non ancora rappresentate interamente, Magie e Manufatti. Nessuna carta è ridotta arbitrariamente a un effetto nullo per distribuirla.

## Separazione dalle fixture e verifiche

Interfaccia, API pubblica e simulatore da comando usano `author-playtest` come predefinito. I vecchi preset restano nel codice esclusivamente per le regressioni automatiche. Il server li accetta solo quando sono presenti insieme `NODE_ENV=test` e `DEMONICUTE_ALLOW_FIXTURES=1`; il flag non li abilita in produzione. I browser di regressione li richiedono esplicitamente senza aggiungere controlli tecnici al prodotto.

Le verifiche effettivamente eseguite sono registrate nel [piano](../PLAN.md) e nella [cronologia](CHANGELOG.md). Copertura da riportare separatamente: 12/59 Demoni con effetti collegati, 45 Elementi completi, uno Spostastelle e 20 Boss provvisori privi di effetti e immagini. Il denominatore dell'intero catalogo ufficiale resta sconosciuto e non si dichiara completata l'alpha.

# Audit delle fonti Demonicute

## Stato corrente — 0.3.9, 19 settembre 2026

Fonte prevalente Demoni: snapshot `docs/sources/lista-carte-2026-09-17.xlsx`, SHA-256 `9be14003961ba9cc23ab4e3c4bf6eb8880e85dcf1fe0c6cd41b40adfd01b25b9`, 60 righe. Le cinque immagini in `materiale/img` sono provvisorie per elemento. Le quattro cartelle Tributo contengono 90 PNG byte-identici alle copie pubbliche. L'esito meccanico per ogni Demone è nel [ciclo effetti](DEMON_EFFECT_IMPLEMENTATION_2026-09-19.md). Le descrizioni 0.3.8 successive sono conservate come storico.

### Stato storico 0.3.8

Aggiornamento del 13 settembre: la [tabella effetti con intestazione](sources/author-demons-with-header-2026-09-13.tsv) conferma esplicitamente le colonne `Nome`, `Elemento`, `Stelle`, `tipo di effetto`, `Trigger`, `Effetto`. Le 60 righe dati coincidono con la fonte del 10 settembre; non risultano correzioni ai testi o ai timing ancora aperti. Il lavoro residuo consolidato è in [OPEN_WORK.md](OPEN_WORK.md).

Le nuove partite usano **author-playtest**: **12 Demoni**, **45 varianti Elemento complete**, **Spostastelle 31**, le **2 carte Fato** della [fonte del 15 settembre](sources/author-fates-2026-09-15.json) e i **20 Boss provvisori** della [fonte normalizzata](sources/author-provisional-bosses-2026-09-13.json). La fonte Fato fornisce soltanto nomi e descrizioni; quantità, setup e immagini restano dichiarati come mancanti o tecnici. ORA/Fato è ora esercitabile. Il file Boss conserva nomi e valori E/W/F/T/A ma non contiene effetti, immagini o l'elemento proprio separato.

I [percorsi dei Demoni](REAL_DEMON_PLAYTEST.md), il [registro delle Risorse](REAL_RESOURCE_AUDIT.md) e il [lavoro aperto](OPEN_WORK.md) distinguono effetti, PNG originali, varianti escluse, pagamento a valore con minimo elementale, scelte private e convenzioni tecniche della partita. Le nuove [conferme di regola](sources/author-rules-confirmations-2026-09-13.json) stabiliscono Etere jolly, elementi dei giocatori, vittoria a 5 Gemme e i vincoli degli effetti. Le illustrazioni dei Demoni restano mancanti; le 46 Risorse usano immagini originali. Il catalogo conserva 59 identità e 59 costi; le altre 47 identità restano consultabili. Non vengono risolti d'ufficio i 26 conflitti costo o le due versioni di LEPRECAUNO/LEPRECHAUN.

Il server pubblico e il simulatore da comando usano `author-playtest`. I vecchi preset sono riservati ai test, accettati dal server soltanto con `NODE_ENV=test` e `DEMONICUTE_ALLOW_FIXTURES=1`. Le loro carte non compaiono nelle nuove partite pubbliche e non contano nella copertura ufficiale.

Il tavolo `author-manual` riusa esclusivamente le definizioni e i PNG già tracciati: una copia tecnica di 59 Demoni, 70 Rifornimenti, 2 Fato e 20 Boss. Non introduce nuove fonti, immagini, testi o quantità dichiarate ufficiali.

Verifiche 0.3.8 concluse il 15 settembre: **164/164 test automatici**, typecheck e build superati; suite browser **15/15**. Dieci simulazioni seed 42: 616 turni, 4.166 comandi, 616 sfide, zero errori e 10 vittorie; replay identico per 676 comandi, 1.473 eventi e 98 sfide. Audit: 351 collegamenti, 22 hash e 9 simboli, zero errori.

## Storico fino alla versione 0.2.4

Conferma PASAN/BASAN del 12 settembre, incremento 0.2.4: alias confermato, 1 stella e costo 2 interamente Fuoco (`2 F`, minimo 2 Fuoco). Sono disponibili 59/59 costi (39 JSON + 17 workbook + 3 conferme), senza costi o alias nominali pendenti; 52 righe workbook associate e 8 esterne. Restano i 26 conflitti costo e le due versioni di LEPRECAUNO/LEPRECHAUN. Fonte: [conferma PASAN](sources/author-pasan-confirmation-2026-09-12.json). Nessuna illustrazione o abilità ufficiale aggiunta da questa conferma.

## Stato precedente alla conferma PASAN/BASAN (0.2.3)

Aggiornamento del 12 settembre 2026, incremento 0.2.3: le [conferme successive dell'autore](DEMON_CONFIRMATIONS.md) stabiliscono LEPRECHAUN = LEPRECAUNO, BUNJIP = BUNYIP e BELLETH = BELETH. Il catalogo conta **59 identità da 60 righe TSV**, con **58 costi disponibili**: 39 dal JSON, 17 dal workbook e 2 dal messaggio esplicito. BUNJIP ha 3 stelle, costo 6 e minimo 4 Acqua (`2 + 4W`); BELLETH ha 3 stelle, costo 6 e minimo 3 Terra (`3 + 3T`). Resta aperto PASAN/BASAN. Le due versioni Acqua/Etere e i testi di LEPRECAUNO/LEPRECHAUN restano consultabili e da finalizzare. Il costo 0 di questa identità proviene dal workbook, non da un nuovo valore fornito nel messaggio.

Il workbook **TUTTE LE CARTE.xlsx** resta la fonte dei 17 costi aggiuntivi precedenti e dei riferimenti sprite. Con BUNYIP e BELETH confermati, sono associate 51 righe e ne restano 9 esterne. **I 26 conflitti costo già rilevati restano aperti**: entrambi i valori sono consultabili, senza sovrascrittura dei costi JSON. L'[audit del workbook](ALL_CARDS_WORKBOOK_AUDIT.md) conserva il confronto precedente alle conferme.

La [lista del 10 settembre](sources/author-demons-2026-09-10.tsv) resta prevalente per i propri campi, salvo i valori indicati nelle [conferme esplicite successive](sources/author-demon-confirmations-2026-09-12.json). Il [JSON dei costi](sources/author-demon-costs-2026-09-10.json), proveniente da `G:/Il mio Drive/cutes/2026/demonlord/demoni.json`, resta fonte dei 39 costi già associati; il nuovo Excel è autorizzato per completare lacune e riferimenti sprite. Le altre divergenze di testi, stelle e timing non sono risolte automaticamente. L'[audit della lista](DEMON_LIST_AUDIT.md) e il [confronto costi del 10 settembre](DEMON_COST_MATCHES.md) conservano il dettaglio della consegna precedente; nessuna fonte storica viene riscritta.

## Materiali aggiunti il 12 settembre

| Fonte | Evidenza verificata | Impiego e limite |
| --- | --- | --- |
| [TUTTE LE CARTE.xlsx](sources/tutte-le-carte-2026-09-12.xlsx) | Copia byte-identica, 15.258 byte, SHA-256 nel manifest; `Foglio1!A1:N61`, 60 Demoni, 14 colonne e 564 celle significative. | 17 costi certi; 51 righe associate e 9 esterne dopo i due alias confermati dall'autore. Nessun effetto abilitato dall'importazione. |
| [Conferme autore](sources/author-demon-confirmations-2026-09-12.json) | Testo del messaggio conservato; tre equivalenze nominali, stelle/costo/minimo per BUNJIP e BELLETH. | Prevalenza circoscritta ai campi espliciti; LEPRECAUNO/LEPRECHAUN conta una sola identità ma conserva le due versioni di elemento e testo. |
| [Estrazione workbook](sources/tutte-le-carte-2026-09-12.json) | Tutti i valori, tipi, locatori e hash delle parti ZIP; 0 formule, hyperlink, immagini incorporate o commenti. | Filename `illustrazione` letterali, compresi `kappa-png`, `rifone.png`, `kotobuchi.png`; ID `DEM041` duplicato preservato con ID locali distinti. |
| [Manifest simboli](../src/client/public/cards/components/manifest.json) | 9 copie byte-identiche: 5 elementi, E/A/P e stella, con hash, dimensioni e provenienza. | Componenti grafici originali collegati alla presentazione delle caratteristiche. Non sono illustrazioni dei Demoni e non rendono ufficiali le fixture. |
| [Audit sprite](CARD_SPRITE_AUDIT.md) | 0/60 filename nominali reperiti nel perimetro verificato; 90 PNG Tributo già pubblicati conservano hash e dimensioni originali. | Collegamento delle illustrazioni predisposto, file ancora mancanti. L'assenza non è sostituita con artwork inventato o carte ufficiali attribuite a effetti sintetici. |

Catalogo, tavolo, Pile e zoom condividono la presentazione delle caratteristiche e mantengono provenienza e stato di gioco distinti. Il catalogo consultabile non abilita automaticamente le carte nelle partite: la copertura meccanica corrente è **12/59 identità Demoni**. I test sulle fixture non la aumentano. `bunjip.png` e `beleth.png` sono ora associati ai nomi confermati, ma non sono disponibili come file.

## Audit storico del 9 settembre

Le sezioni seguenti conservano l'audit precedente alle consegne del 10 e 12 settembre. Le indicazioni storiche di esclusività del workbook `cutes` sono superate, per i 60 Demoni, dalle fonti esplicitamente autorizzate sopra. La mancata disponibilità di `cutes` non equivale più a mancanza di una lista autorizzata dei 60 Demoni.

Dal presente aggiornamento prevale l’[Addendum 1](addendum-1.md): sviluppare sfide per percorsi completi e verificati, con policy aperte isolate nelle fixture. L’audit mirato e le sole decisioni ancora necessarie sono in [ADDENDUM_1_AUDIT.md](ADDENDUM_1_AUDIT.md). La [versione precedente](history/pre-addendum-1/SOURCE_AUDIT.md) conserva le esclusioni storiche.

## Materiali verificati

| Fonte | Disponibilità e lettura | Autorità e impiego |
| --- | --- | --- |
| `docs/addendum-1.md` | Allegato esplicitamente richiesto dall’autore, letto integralmente e copiato byte per byte. | Fonte prevalente dal nuovo incremento per le disposizioni incompatibili; formule aperte non promosse a ufficiali. |
| `docs/specification.md` e `docs/sources/base-specification-v1.md` | Bozza iniziale letta integralmente e preservata; specifica corrente con nota di precedenza. | Disposizioni non superate dall’Addendum, distinte da proposte GDD e policy tecniche. |
| `Demonicute_GDD_Living_Document_v0_1_2.docx` | Presente e letto integralmente mediante estrazione OOXML: 1.346 paragrafi del corpo, 53 tabelle, altri 6 paragrafi nelle parti aggiuntive. | Base provvisoria delle regole generali, con gli stati originali. Il nome del file identifica la fonte; titolo e footer interni riportano versione 0.1. |
| `cutes 26-07-12.xlsx`, solo foglio `Demoni` | Non trovato nelle due cartelle di progetto esaminate. Percorso richiesto all'autore. | Unica fonte autorizzata per caratteristiche ed effetti dei demoni ufficiali. Non sostituibile con GDD, nomi citati o JSON Python. |
| `TRIBUTI AGGIORNAMENTO SFIDE.xlsx` | Letto integralmente in sola lettura: unico foglio visibile `Foglio1`, 269 celle non vuote, limiti A1:V35. Nessun foglio `Demoni`. | Nuova fonte descrittiva da confrontare, non equivalente al file `cutes`; l’autorizzazione allo sviluppo sfide proviene ora dall’Addendum. Nessun effetto o costo generale dedotto dalla griglia. |
| `90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf` | Estratto e verificato visivamente dall'agente asset: 10 pagine A4, 90 occorrenze, 89 immagini carta distinte. Dettagli in [CARD_ASSETS.md](CARD_ASSETS.md). | Testi e immagini Tributo di riferimento. Copie fisiche ripetute non sono tipi distinti; disponibilità del PDF non abilita automaticamente effetti. |
| Due JPEG originali WhatsApp | Identificati visivamente dall'agente asset: `WhatsApp Image 2026-09-08 at 08.56.26.jpeg` è `Succo di demone`; `WhatsApp Image 2026-09-08 at 08.56.51.jpeg` è `Venerare altri`. Entrambi 744×1039, leggibili e con proporzioni integre. Il DOCX non contiene media incorporati. | Galleria di immagini originali separata dalle fixture. L'identificazione deriva dalla lettura visiva, non dal nome file. |
| Cartella `DEMONICUTE 2026_SFIDE` e sottocartelle | Inventario file ricevuti: 120 PNG, 15 SVG, 1 JFIF, 1 OTF e il workbook. L'agente asset ha verificato le 90 carte PNG originali 744×1039: 89 corrispondenze al PDF e una nuova Amuleto protettivo. Font/logo sono asset di supporto. | Conteggi di file, non tipi di carta. Galleria aggiornata a 60 riferimenti e 181 file carta conservati, sempre separati dal motore. Il nome della cartella non conferma regole: l’Addendum autorizza separatamente il nuovo modulo sfide. |
| `../demo` | Esaminato in sola lettura; avvio verificato. | Riferimento storico per architettura e difetti. Nessuna importazione automatica delle carte e nessuna traduzione automatica del motore. |

La ricerca iniziale aveva dato esito negativo per Excel, PDF e immagini nelle cartelle `C:/Users/tomma/Desktop/demo` e `C:/Users/tomma/Desktop/demo_due`. L'autore ha poi aggiunto PDF, JPEG, asset e un workbook Tributi. Resta negativo il riscontro di `cutes 26-07-12.xlsx` nelle cartelle esaminate; non si descrive più genericamente «Excel mancante». Non è una ricerca nell'intero computer o nei contenuti di altre conversazioni. Il percorso Dropbox originale non era leggibile dall'agente di audit; è stata letta la copia della specifica nel workspace.

L'estrazione riproducibile è [sources/gdd-extracted.md](sources/gdd-extracted.md), generata da [sources/extract_gdd.py](sources/extract_gdd.py) con il Python del runtime documenti bundled. [sources/gdd-extraction.json](sources/gdd-extraction.json) registra conteggi e SHA-256; [sources/manifest.json](sources/manifest.json) inventaria le fonti disponibili/mancanti e gli hash dei file storici esaminabili. I locatori `P0001` e `T001/R001/C001` indicano paragrafi e celle OOXML, non pagine impaginate. Sono inclusi i paragrafi vuoti e il testo di header, footer e parti note; non risultano modifiche tracciate. Alcuni caratteri anomali erano già nel testo sorgente e sono conservati. Nessun DOCX è stato modificato e nessun rendering è presentato come prodotto verificato.

## Precedenze applicate

Le decisioni esplicite dell'autore riportate nella specifica prevalgono sul GDD. Per i demoni prevale esclusivamente il foglio `Demoni`. `A` richiede un'azione; `P` non richiede un'azione ma non autorizza automaticamente gratuità completa, uso illimitato o reazioni fuori turno; `E` segue la reale entrata prevista dal testo. L’Addendum §§1–2 supera il precedente pentagono ignorato: il pentagono è un modificatore sfida distinto dal Tributo inferiore e dal testo principale. Conferma effetti globali per Demone, minimo 0 e precedenza giallo > X > numerici; riferimento stelle/passivi resta aperto.

Il GDD si presenta come bozza strutturale e dichiara non definitive le proposte: [P0009](sources/gdd-extracted.md#p0009), [P0018](sources/gdd-extracted.md#p0018), [P0022](sources/gdd-extracted.md#p0022), [P1342–P1345](sources/gdd-extracted.md#p1342). Un'indicazione presente in Appendice A non converte in conferma i parametri ancora proposti.

Per magie e manufatti non è stata stabilita la precedenza fra eventuali testi diversi di PDF, immagini originali ed Excel. Il workbook Tributi ricevuto non contiene effetti testuali con cui confrontare quelli delle immagini e non risolve la precedenza. Le varianti rimangono conservate; una carta in conflitto resta disabilitata. Un'immagine disponibile non convalida da sola il comportamento programmato.

La lettura visiva dei JPEG identifica `Succo di demone` come manufatto `A` con pesca/rivelazione di Tributo e possibile risveglio di un demone addormentato se la carta è un Elemento: il comportamento resta sospeso per i dettagli di Tributo, manufatti e risveglio. `Venerare altri` è una magia con icona `P` che interviene durante una sfida Boss: resta da integrare per il suo specifico timing, mazzo e interruzione; l’esclusione generale delle sfide è superata. Non viene abilitata soltanto la parte pescante del manufatto e non viene trasformata la magia in un generico passivo continuo.

## Audit del workbook Tributi ricevuto

Estrazione completa: [sources/tributes-extracted.md](sources/tributes-extracted.md) e [sources/tributes-extracted.json](sources/tributes-extracted.json), riproducibili con [sources/extract_tributes.py](sources/extract_tributes.py). Lettura con Python bundled e `openpyxl`, senza salvare o modificare l'Excel. Le 269 celle sono conservate con coordinate precise, valore e tipo. Non ci sono formule, errori di cella memorizzati, immagini incorporate o testo aggiuntivo nel drawing XML vuoto. Il foglio unico è visibile; non esiste un foglio nascosto `Demoni`.

| Fonte precisa | Contenuto riscontrato | Interpretazione consentita |
| --- | --- | --- |
| `Foglio1!A1` | `75x CARTE SFIDA` | Titolo del foglio, non denominatore dei tipi ufficiali e non regola attiva. Il PDF precedente contiene 90 occorrenze: le due composizioni non vengono fuse. |
| `Foglio1!B2`, `F2`, `J2`, `N2`, `R2` | TERRA, VENTO, ACQUA, ETERE, FUOCO | Nomi scritti nella fonte. `VENTO` non viene automaticamente equiparato ad `Aria` del GDD. |
| `Foglio1!B3:U13` | 11 righe per ciascuno dei 5 blocchi elemento: 55 combinazioni di serie `X`, segni `+`/`-`, valori, `o` e `§`. | Notazione conservata. Manca una legenda testuale che consenta di dedurre regole generali di pagamento, jolly, riciclo o risoluzione sfide. |
| `Foglio1!M11` rispetto a `E11`, `I11`, `Q11`, `U11` | Il blocco Acqua contiene il valore `2`, gli altri quattro il simbolo `§`. | Variante puntuale registrata, senza normalizzarla né correggerla per simmetria. |
| `Foglio1!A14:A24` | Sezione MANUFATTI: 9 nomi e un segnaposto `xxxxx`; colonne laterali con segni, valori e alcune alternative `oppure`. | Inventario non completo, senza testo abilità, icone A/P/E o spiegazione del significato delle alternative. |
| `Foglio1!A25:A35` | Sezione PERGAMENE: 10 righe chiamate `xxxxx`, con segni, valori e `oppure`. | Dieci segnaposto, non dieci carte identificate; non importati nel catalogo. |
| Tutto `Foglio1!A1:V35` | Nessuna definizione testuale di pesca per azione, pagamento generale, mano iniziale/limite, addormentamento/risveglio o regole complete delle sfide. | I relativi punti aperti non sono chiusi dal nuovo workbook. I parametri delle fixture restano esplicitamente tecnici. |

I nove nomi dei manufatti sono `lancia divina` (`A15`), `necronomicon` (`A16`), `avvocato del diavolo` (`A17`), `sfera di cristallo` (`A18`), `abadir` (`A19`), `l'unto` (`A20`), `amuleto protettivo` (`A21`), `kit goezia del magista` (`A22`) e `succo di demone` (`A23`). Non vengono aggiunti ai demoni né usati per inventare effetti mancanti.

Confronto con i testi PDF/JPEG trascritti dall'audit asset:

- Necronomicon, Sfera di cristallo, Abadir, L'unto, Succo di demone e Amuleto protettivo hanno nomi corrispondenti ai riferimenti visivi, ma l'Excel non riporta i loro effetti: non esiste un conflitto testuale confrontabile da risolvere e il solo nome non aggiunge una conferma regolamentare. Amuleto protettivo è stato identificato nei nuovi PNG, non nel precedente PDF.
- `kit goezia del magista` in `Foglio1!A22` differisce dal titolo stampato `Kit Goetia del Magista` nel PDF, pagina 1/riga 1/colonna 3. È conservata una variante nominale, senza scegliere automaticamente il nome autorevole.
- Lancia divina e Avvocato del diavolo non coincidono con i 20 titoli nominali identificati dopo l'audit dei nuovi PNG. Non sono trattati come rinomine automatiche di Bacchetta magica o di altri riferimenti e non hanno un effetto attribuito dall'Excel.
- I 55 blocchi-elemento del foglio e le 55 occorrenze grafiche delle risorse nel PDF coincidono nel numero, ma non bastano a dimostrare equivalenza uno a uno o la composizione definitiva di un mazzo. Il pentagono superiore ora richiede dati meccanici espliciti per ogni variante (Addendum §2); questa coincidenza numerica non ne fornisce la trascrizione.

## Contrasti e lacune rilevanti

| Tema | Evidenza precisa | Decisione per l'incremento |
| --- | --- | --- |
| Numero azioni, slot e Pile | Due azioni in [P0344](sources/gdd-extracted.md#p0344)/[P1228](sources/gdd-extracted.md#p1228); quattro slot e Famiglio separato in [P0471](sources/gdd-extracted.md#p0471)/[P1230](sources/gdd-extracted.md#p1230); massimo tre per Pila proposto in [P0577](sources/gdd-extracted.md#p0577) e Q-004. | Preset provvisorio dichiarato: 2 azioni, 4 slot, massimo 3 carte per Pila. Nessuna attestazione di bilanciamento. |
| Mano iniziale e limite mano | Cinque carte proposte in [P0340](sources/gdd-extracted.md#p0340). Il controllo del limite compare in [P0357](sources/gdd-extracted.md#p0357)/[P0387](sources/gdd-extracted.md#p0387), senza valore determinato. | Mano iniziale 5 dal preset GDD; massimo 6, confermato dall?autore il 28 settembre 2026. |
| Pesca per azione | [P0363–P0365](sources/gdd-extracted.md#p0363) assegna un'azione alla pesca ma non ne precisa la quantità. [P0633](sources/gdd-extracted.md#p0633) definisce il verbo al singolare, senza fissare la quantità dell'azione. | Nessuna quantità ufficiale dedotta. La fixture pesca una carta. |
| Pagamento ed Etere | [P0368](sources/gdd-extracted.md#p0368)/[P0692](sources/gdd-extracted.md#p0692): costo specifico e generico. Le [conferme del 13 settembre](sources/author-rules-confirmations-2026-09-13.json) stabiliscono sovrapagamento senza resto ed Etere jolly. | Totale almeno pari al costo, minimo elementale soddisfatto anche da Etere, tutte le Risorse scelte scartate ed eccedenza persa. Selezione automatica sul totale minimo e poi sul valore strategico corrente. |
| Limbo | [P0485](sources/gdd-extracted.md#p0485)/[P1236](sources/gdd-extracted.md#p1236): capienza pari ai partecipanti oppure 5. Rifornimento immediato in [P0489](sources/gdd-extracted.md#p0489)/[P0696](sources/gdd-extracted.md#p0696). Pila del Limbo ancora da definire in [P0493](sources/gdd-extracted.md#p0493). | Scelta esplicita dell'alternativa proposta 5; nessuna Pila del Limbo. Carte reali che vi aggiungono demoni oltre capienza richiedono decisione specifica. |
| Famigli | Una stella indicata in [P0192](sources/gdd-extracted.md#p0192). [P0194](sources/gdd-extracted.md#p0194), sotto «Da chiarire», descrive Famiglio senza slot, non impilabile/distruttibile/bloccabile/sostituibile ma contato come demone; [P0580](sources/gdd-extracted.md#p0580) lo presenta come proposta; [P1015](sources/gdd-extracted.md#p1015) e Q-003 [P1258](sources/gdd-extracted.md#p1258) riaprono effetti e bersagliabilità. | Famigli sospesi. Non attribuire stella, elemento, immunità o effetto implicito ai giocatori. |
| Bloccato, addormentato, inattivo | [P0568](sources/gdd-extracted.md#p0568) accosta «stelle: da decidere» a «non contano, non può essere sostituito». [P0637](sources/gdd-extracted.md#p0637) rinvia il dettaglio; Q-005 [P1266](sources/gdd-extracted.md#p1266) chiede ancora se bloccare stelle, effetti o entrambi. «Addormentato» e una regola completa di risveglio non sono definiti nel testo letto. | Nessuna equivalenza automatica. Le carte sotto una cima sono inattive e non contribuiscono; blocco, sonno, risveglio e durate restano sospesi. |
| Entrata e scopertura | [P0551–P0553](sources/gdd-extracted.md#p0551) e [P0587](sources/gdd-extracted.md#p0587): entrata da fonte valida nella Cerchia. [P0559](sources/gdd-extracted.md#p0559)/[P0597](sources/gdd-extracted.md#p0597): scoprire rende attivo il demone sotto. [P0623](sources/gdd-extracted.md#p0623): entrare richiede uno spostamento nella zona. | Scoprire non scatena automaticamente `E`. La fixture `E` si risolve quando il demone viene evocato nella Cerchia. |
| Fato | [P0339](sources/gdd-extracted.md#p0339): setup con alternative ignorare/risolvere/fondo, da confermare. [P0491](sources/gdd-extracted.md#p0491)/[P0697](sources/gdd-extracted.md#p0697): risoluzione durante il rifornimento. | Fato assente dal preset tecnico, compreso il setup. Nessuna scelta nascosta fra le alternative. |
| Scarti, Cimitero ed esaurimento | [P0498](sources/gdd-extracted.md#p0498) e Q-002: zone in sospeso. [P0507](sources/gdd-extracted.md#p0507) suggerisce demoni rimossi in fondo al mazzo. Nessuna regola completa di riciclo a mazzi esauriti. | Scarti di risorse delle fixture separati; nessun riciclo. Chiusura per limite tecnico o arresto del test, mai vittoria/pareggio. Addendum §5 conferma la perdita della cima scelta dal perdente e il ritorno nel mazzo; reinserimento concreto ancora aperto, con fondo mazzo eventualmente solo tecnico. |
| Tributo e Rifornimento | Il GDD usa Rifornimento in [P0308–P0310](sources/gdd-extracted.md#p0308); il PDF ora disponibile si chiama Tributo. | Relazione terminologica non risolta dalla sola disponibilità dell'asset. Non creare automaticamente due mazzi ufficiali né dichiarare sinonimi i termini. |
| Pergamagie e Manufatti | [P0371](sources/gdd-extracted.md#p0371): un'azione oppure proposta di costo energetico. [P0374](sources/gdd-extracted.md#p0374)/[P1142](sources/gdd-extracted.md#p1142): attivazione base senza azione ma abilità eventualmente con azione. Limite 1 consigliato in [P0271](sources/gdd-extracted.md#p0271), ancora da confermare in Q-009. | Categorie sospese finché fonti e limiti applicabili non sono verificati. Non dedurre gratuità o capienza dal vecchio Python. |
| Reazioni | [P0667–P0688](sources/gdd-extracted.md#p0667), specifica §9 e [conferme del secondo ciclo](sources/author-boss-reaction-confirmations-2026-09-13.json). | Tutti ricevono priorità in senso orario; ogni risposta riavvia il giro dopo il suo autore e si termina dopo un'orbita senza risposte. La finestra opzionale resta di 5 secondi di tempo attivo; nessuna scadenza automatica dell’intera preparazione. |
| Boss, duelli e Gemme | Calcolo Boss in [P0699–P0706](sources/gdd-extracted.md#p0699)/[P1242](sources/gdd-extracted.md#p1242); [conferme](sources/author-rules-confirmations-2026-09-13.json), [seguito](sources/author-rules-followup-2026-09-13.json) e [Boss provvisori](sources/author-provisional-bosses-2026-09-13.json). | Vittoria a 5 Gemme collegata; tutte le Gemme contano salvo eccezione stampata. Attivi 20 Boss provvisori con nome e valori, carta coperta e mazzo privato; effetti, immagini e regole elencate nel secondo ciclo restano aperti. |

## Riferimento Python e limiti del recupero

Il prototipo storico contiene soltanto una simulazione fra tre bot, con output terminale, motore monolitico, entità e quattro JSON. Contiene 50 rifornimenti, 60 demoni, 12 imprevisti e 20 boss; questi conteggi descrivono la vecchia configurazione e non il denominatore ufficiale dell'alpha.

`python -B main.py`, eseguito in `../demo` senza scrivere bytecode, fallisce con `JSONDecodeError: Unexpected UTF-8 BOM` su `game/imprevisti.json`. Sostituendo soltanto in memoria il lettore con `utf-8-sig`, il costruttore fallisce con `AttributeError` per `_imprevisto_giorno_di_festa`. L'analisi dei metodi conferma dodici handler imprevisto registrati e mancanti. Queste verifiche sono riproduzioni limitate dei blocchi di avvio, non una convalida del regolamento storico.

Il file storico `ANALISI_CODICE.md` elenca ulteriori difetti, fra cui stalli, effetti discordanti e consumo azioni. È stato letto come analisi preesistente; quei rilievi non sono tutti stati rieseguiti durante questo incremento. Non sono stati modificati gli originali o eseguiti gli script storici di riscrittura.

## Passaggio al catalogo reale

PDF, JPEG e workbook Tributi ricevuti sono registrati con hash e provenienza nel manifest fonti; PNG originali, lettura visiva e ID degli asset sono seguiti dall'audit asset senza inserirli nel catalogo attivo. All'arrivo del workbook autorizzato `cutes 26-07-12.xlsx`: leggere esclusivamente `Demoni` per i demoni, distinguere tipi da copie, confrontare eventuali varianti e compilare la copertura carta per carta. Solo dopo si può fissare il denominatore del circa 30% e scegliere carte con effetti interamente raggiungibili nei percorsi effettivamente abilitati e verificati. La [matrice regole](RULES_MATRIX.md) mantiene separati questi blocchi dalla base tecnica eseguibile.

## Chiarimenti per il prossimo incremento di carte

Le disponibilità e decisioni già accertate non richiedono una nuova domanda all'autore:

| Punto chiuso | Evidenza |
| --- | --- |
| Il workbook appena ricevuto è stato trovato e letto integralmente; non contiene `Demoni`. | `TRIBUTI AGGIORNAMENTO SFIDE.xlsx`: un solo `Foglio1`, 269 celle non vuote. Nessuna equivalenza al workbook `cutes` presunta. |
| Le immagini originali sono disponibili, comprese Succo di demone, Venerare altri e Amuleto protettivo. | Audit visivo dei nuovi PNG/JPEG; galleria di soli riferimenti aggiornata. |
| Il titolo Psicacogia è identificato; i simboli di `1,2,3... Stella!` risultano integri. | Conferma del nome nel file `15_PSICACOGIA.png` e controllo a dettaglio originale dell'agente asset. La precedente impressione di taglio nella piccola anteprima non è un difetto dell'originale. |
| A consuma un’azione; P non ne consuma; E richiede le condizioni d’entrata; il pentagono è modificatore distinto. | SPEC §2 per A/P/E; Addendum §§1–4 per pentagono e sostituzioni sfida senza E. Restano dipendenti dal testo costi, frequenze e momenti d’uso. |
| Sfide da sviluppare progressivamente; nessuna formula o vittoria di partita inventata. | Addendum §§1,11 supera SPEC §4; ogni percorso ha stato e dipendenze propri. |
| Il preset di sviluppo usa 2 azioni, 4 slot, Pile da 3, Limbo 5, mano iniziale 5 e fixture dichiarate. | Proposte GDD scelte; test tecnici superati. Non serve riconfermarle per continuare la base tecnica. |

Per integrare davvero le prime carte reali servono invece decisioni mirate, solo quando il sottoinsieme scelto ne dipende:

| Priorità | Informazione ancora necessaria | Perché serve |
| --- | --- | --- |
| Prima dei demoni reali | Percorso/file `cutes 26-07-12.xlsx`, foglio `Demoni`. | Mancano caratteristiche, effetti e denominatore dei demoni autorizzati. Il nuovo Excel non li contiene. |
| Prima di definire il mazzo Tributo attivo | Relazione Tributo/Rifornimento, composizione e quantità delle carte nel preset; fonte prevalente fra eventuali varianti d'immagine/testo. | PDF e PNG hanno 90 occorrenze; il workbook titola 75 carte Sfida e conserva segnaposto. Non esiste una composizione ufficiale deducibile fondendo le fonti. |
| Prima di completare pesca e pagamenti reali | Quante carte si pescano per azione; limite mano e destino scarti/esaurimento. | Sovrapagamento senza resto ed Etere jolly sono stati confermati il 13 settembre; gli altri punti non sono definiti dal workbook. |
| Solo per manufatti selezionati | Costo/modalità di entrata, limite dei manufatti attivi, frequenza e momento degli effetti. | Le icone A/P e la griglia numerica non risolvono tutti questi dettagli. |
| Solo per Succo, L'unto o Amuleto selezionati | Definizione di addormentato, differenza da bloccato/inattivo, condizioni di risveglio e interazione con le Pile. | Succo risveglia, L'unto addormenta, Amuleto protegge: non si possono abilitare effetti parziali o equivalenze inventate. |
| Solo per un effetto con risposta selezionato | Ordine fra risposte concorrenti, possibilità di rispondere a una risposta e tempo per scegliere bersagli. | Cinque secondi è già il timeout iniziale richiesto, ma non definisce la catena di risposta. |
| Prima del mapping definitivo dei contenuti coinvolti | Alias `Vento`/`Aria` e variante nominale `goezia`/`Goetia`; identificazione di Lancia divina e Avvocato del diavolo se incluse. | Evita fondere carte o elementi solo per somiglianza. I file conservano già entrambe le varianti. |

Non va riaperto ciò che l’Addendum chiarisce: autorità, pentagono, precedenza, partecipanti, scelte coperte, swap gratuiti/no E, posta 1–2 mista, cima scelta dal perdente e nuovo ordine Boss. Per i punti ancora aperti e i relativi locatori consultare [ADDENDUM_1_AUDIT.md](ADDENDUM_1_AUDIT.md). Le celle e le immagini restano varianti da mappare esplicitamente; una lacuna specifica non blocca tutti i percorsi tecnici.

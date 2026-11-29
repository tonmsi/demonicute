## Cinque Manufatti rimanenti - 2 ottobre 2026

Specchio nero, Abadir, Amuleto protettivo, L'unto e Succo di demone ora hanno effetti eseguibili: tutti i 12 Manufatti della lista Tributo corrente sono automatizzati. Specchio comprende Demoni, Magie, Spostastelle e altri Manufatti secondo la conferma autore; esclude pagamenti e Fato. Le variazioni passive di stelle nei confronti restano nel calcolo delle sfide, senza una nuova attivazione. Abadir mostra il Boss coperto soltanto al proprietario; il cambio del Boss scoperto lo mette in fondo e volta il successivo. Succo offre il risveglio facoltativo solo dopo un Elemento. Amuleto filtra bersagli avversari di blocco/liberazione, compreso Belfagor; L'unto esclude Magisti con Demoni gia addormentati.

Fonte: `docs/sources/author-artifact-confirmations-2026-10-02.json`. Rimangono aperti Pranayama sulle pescate da effetti e i dati Boss non consegnati; nessuna dichiarazione di alpha completa.

# Carte Tributo — lista corrente del 20 settembre 2026

Aggiornamento grafico del 23 settembre: le dieci Magie usano ora [immagini aggiornate con i simboli originali](MAGIC_IMAGES_2026-09-23.md), compresa Hocus Pocus autorizzata dall'autore. La descrizione successiva della presentazione testuale conserva lo stato del 20 settembre.

La richiesta dell'autore è aggiornare le carte Tributo secondo `materiale/lista_carte_2020260917.xlsx`. È stato importato esclusivamente il foglio **rifornimenti**, righe 2–74. Il foglio Demoni non è stato reimportato e il workbook originale non è stato modificato.

La [copia della fonte](sources/author-tributes-2026-09-20.xlsx) ha SHA-256 `ede0b5f7795de35d8916604ce62e6102a801c034de891fd734cfbc65ebe9b7c0`. L'[estrazione JSON](sources/author-tributes-2026-09-20.json) conserva celle vuote, testi, intestazioni e numeri di riga. [Script di estrazione](sources/extract_author_tributes_2026_09_20.py), [conferme successive](sources/author-tribute-confirmations-2026-09-20.json), [dati generati](../src/content/author-tributes-data.ts) e [definizioni](../src/content/author-tributes.ts) consentono il confronto puntuale.

## Composizione applicata

| Carte | Righe Excel | Copie nel mazzo |
|---|---|---:|
| Elementi singoli, Mix e Jolly | 2–37 | 36 |
| Magie | 38–47 | 10 |
| Spostastella | 48–59 | 12 |
| Stoppastella | 60–62 | 3 |
| Manufatti | 63–74 | 12 |
| **Totale** | **2–74** | **73** |

Entrambi i preset pubblici, `author-playtest` e `author-manual`, utilizzano esattamente una carta per riga: le ripetizioni costituiscono quantità effettive. Rimangono tecniche le quantità dei Demoni e dei Fato. Le vecchie 120 risorse cicliche e il precedente mazzo manuale non vengono più usati. Le definizioni storiche restano disponibili per la consultazione e per regressioni isolate, fuori dai mazzi correnti.

## Tributo, Sfida e nuove regole

- Ogni Elemento, Magia, Manufatto e Spostastella può pagare il proprio valore Tributo. Magie e Manufatti valgono 2; le tre celle vuote Stoppastella sono completate con **2 Etere**, su conferma esplicita.
- Ciascun Mix vale **3 di uno solo dei due elementi**. Mix1/Mix6, Mix3/Mix9, Mix4/Mix11 e Mix7/Mix12 condividono la stessa grafica. Il pagamento non somma i due valori e non li divide. Etere conserva la funzione jolly già confermata.
- La colonna Sfida è separata dal Tributo. Alternative elementali, X e protezione restano distinte; per gli Spostastella descrive rifiuto/deviazione.
- **+1 per Gemma** e **−2 per Gemma** si sommano al totale delle stelle di ciascun Magista, una sola volta per ogni sua Gemma. Il segno negativo di mix5/mix10 è confermato esplicitamente. Prima si risolvono protezione/X/numerici dei singoli Demoni; poi si aggiunge `somma(importi per Gemma) × Gemme proprie` al totale. La soglia zero dei singoli Demoni non viene estesa artificialmente al totale modificato dalle Gemme.
- Gli Spostastella offrono soltanto i passi e i versi della propria riga. Le nuove modalità rifiuto/deviazione non pescano carte. Gli interventi continuano a costare zero azioni.
- **Stoppastella** annulla l'ultimo Spostastelle nella finestra di reazione già prevista, oppure devia un duello secondo la propria colonna Sfida. Le tre copie sostituiscono nel mazzo la vecchia Magia `1,2,3... Stella!`.
- **Hocus Pocus** sposta fino a due Demoni distinti non attivi fra le proprie pile. Le scelte sono private, riprendibili, con possibilità di fermarsi dopo zero o un movimento. Si inserisce la carta sotto la cima della pila di destinazione, mantenendo il limite tecnico di tre carte e senza attivare effetti E. Una pila vuota non è una destinazione, perché renderebbe attivo il Demone spostato.
- **Psicacogia** richiede nuovamente lo scarto aggiuntivo di almeno 1 Fuoco, come nel workbook corrente. La Magia giocata non può pagare sé stessa. **Karma istantaneo** annulla gli effetti del Demone finché lascia quella Cerchia: il blocco persiste fra le sue pile e cessa all'uscita.
- **Anello di salomone** ora vale 2 Aria e ha Sfida +2 Aria; **Grimorium Verum** vale 2 Terra e ha Sfida +2 Terra.

## Presentazione e disponibilità

La pagina **Carte Tributo** presenta 59 schede grafiche, con quantità, corrispondenti alle 73 copie. Sono collegate le 26 immagini Elemento già verificate: 21 nuove e cinque preesistenti, copiate byte per byte in `src/client/public/cards/tributes/`. Gli originali e la cartella di consegna `demo/_due/materiale/nuovi elementi` restano invariati.

Magie, Manufatti e Spostastelle sono resi nell'interfaccia a partire dai campi correnti, con valore Tributo, nome, timing, testo e Sfida nel piccolo pentagono. Questo evita di mostrare vecchi testi e valori incorporati nei PNG storici. Le immagini storiche restano consultabili nell'archivio; non sono state inventate nuove illustrazioni.

Tutte le dieci Magie hanno un effetto automatizzato, compresa Hocus Pocus. Dal 24 settembre **Richiamo magico** usa l’effetto provvisorio confermato dall’autore: scopre il Boss, lo ruota di una posizione e aggiunge 2 stelle al totale del Magista fino a fine turno. Sono automatizzati sette Manufatti: **Bacchetta magica**, **Sfera di cristallo**, **Kit Goetia del Magista**, **Distributore di caramelle**, **Grimorium Verum**, **Anello di salomone** e **Necronomicon**. Gli altri cinque sono nel mazzo, leggibili e utilizzabili come Tributo e modificatore, ma il loro effetto principale resta neutrale. Nessuna dichiarazione di alpha completa.

## Verifiche

- `npm run typecheck`: superato; ripetuto anche all'interno della build finale.
- `npm test`: **201/201 test superati**, inclusi conteggio e conservazione delle 73 carte, hash delle immagini, pagamenti Mix e Magie/Manufatti, modificatori Gemma, versi di rotazione, rifiuto senza pesca, reazione Stoppastella/ORIAS, Hocus Pocus privato e idempotente, pagamento Psicacogia e durata di Karma.
- `npm run test:browser`: **17/17 superati**, compresi catalogo corrente, quantità, zoom, pagamenti, tavolo manuale, sfide e viste su schermi stretti. Verifica visiva delle schermate [Anello desktop](../artifacts/tributes/anello-desktop.png), [Hocus desktop](../artifacts/tributes/hocus-desktop.png) e [Mix mobile](../artifacts/tributes/mix-mobile.png). Corretto l'overflow orizzontale del testo nello zoom mobile.
- `npm run build`: completata; bundle 566,34 kB (126,57 kB gzip), con l'avviso Vite sulla soglia di 500 kB.
- `npm run simulate -- --sessions 10 --players 3 --seed 42 --out output/tributes-simulation`: dieci sessioni, **zero errori**, dieci vittorie a cinque Gemme. Report e replay riproducibili in `output/tributes-simulation/`.
- `git diff --check`: superato; soltanto avvisi Git sulle convenzioni LF/CRLF.
- SHA-256 del workbook originale invariato e identico alla copia conservata; nessuna modifica alle fonti grafiche originali.

La pagina aggiornata è **Carte Tributo**. Il processo locale già aperto sulla porta 2567 risponde ancora con il vecchio catalogo (46 Risorse), perché caricato prima delle modifiche: deve essere riavviato per caricare il nuovo mazzo. Il tentativo di avviare un secondo server di anteprima sulla porta 2574 è stato respinto dal controllo automatico di approvazione con il solo messaggio `blocked by policy`; nessun processo preesistente è stato interrotto. È stata richiesta nell'app l'apertura della schermata verificata dell'Anello.

### Controllo completo successivo richiesto dall'autore

Riprovato l'avvio del secondo server: ancora respinto dal controllo automatico senza motivo specifico. Verificata direttamente nel browser dell'app la pagina Carte Tributo servita dal processo preesistente: i file statici aggiornati sono disponibili anche se il motore mantiene il catalogo precedente in memoria.

- **59/59 schede aperte su desktop e 59/59 su mobile** (viewport richiesto 390×844): nessuna carta priva di faccia, nessun testo sovrapposto al valore inferiore, nessun overflow del corpo, del nome o del pentagono, nessun overflow orizzontale del dialogo.
- **26/26 immagini Elemento caricate**, insieme alle icone delle **33 facce con testo**. Nessun asset mancante nella galleria dopo l'apertura delle schede; somma delle quantità esposte **73**.
- **60/60 riferimenti storici aperti**: immagine principale caricata e dialogo senza overflow orizzontale. Le eventuali varianti secondarie lazy-loaded non sono oggetto di questo conteggio.
- **Zero errori JavaScript** osservati nel browser durante le 178 aperture. Controllo visivo di Hocus Pocus desktop, Anello di salomone mobile e galleria desktop.
- Rimossa la dimensione temporanea mobile e lasciato aperto e visibile nell'app il catalogo corrente.

Questo controllo non modifica asset, testi o regole, e non sostituisce il riavvio ancora necessario del motore di gioco. Le suite automatiche documentate sopra non sono state rieseguite per questo controllo di sola visibilità.

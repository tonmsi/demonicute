# Immagini delle Magie aggiornate — 23 settembre 2026

## Correzione successiva: simbolo Tributo e Hocus Pocus dell'autore

Ricevuta la sostituzione diretta di `hocus-pocus.png` da parte dell'autore: la [nuova fonte](sources/author-hocus-pocus-image-2026-09-23.png), 1062 × 1482 pixel, è conservata e copiata byte per byte nel gioco. SHA-256 `aeecc7a173364b4aa2968c7ffc64ce8573a2373d10388cd2d8c62359f64aeec0`. Lo script non rigenera questa carta e segnala eventuali nuove modifiche del PNG pubblico prima di sovrascriverlo. Il precedente disegno generato resta un riferimento storico.

Sulle altre nove Magie la scritta **TRIBUTO** è sostituita con il file originale [SIMBOLO TRIBUTO.svg.svg](../ASSETS/SIMBOLO%20TRIBUTO.svg.svg), incorporato senza ridisegno. Il simbolo bianco è leggibile su un disco viola all'interno della fascia inferiore. Valore 2 Etere, pentagono Sfida e illustrazioni sono conservati.

Verifiche di questa correzione: 9/9 SVG incorporano i byte del simbolo originale e non contengono più la scritta stampata; 9/9 illustrazioni centrali identiche; Hocus Pocus identica fra fonte autore, PNG pubblico e build. `npm run build` superato con typecheck (solo avviso Vite già noto); **29/29 test mirati** Magie, Tributi e presentazione superati; **1/1 test browser catalogo** superato con caricamento delle dieci immagini e zoom desktop/mobile. I 201 test completi riportati più avanti si riferiscono all'incremento precedente, non sono stati ripetuti per questa sola correzione grafica.

## Prima integrazione

Le dieci Magie del mazzo corrente usano ora PNG aggiornati in [magics-20260923](../src/client/public/cards/tributes/magics-20260923/), condivisi da catalogo, mano, Pile e ispezione. L'aggiornamento riguarda la presentazione; valori e regole provengono ancora dalle righe 38–47 del foglio `rifornimenti` conservato il 20 settembre.

Il percorso indicato `C:/Users/tomma/Desktop/demo/_due/materiale/10 X MAGIE` non era presente. Sono state usate le nove immagini corrispondenti già conservate in `materiale/10 X MAGIE`. La vecchia `1,2,3... Stella!` rimane nell'archivio e fuori dai mazzi pubblici.

Per richiesta esplicita dell'autore, i simboli provengono dai file originali di `materiale/55 X ELEMENTI/ASSETS`: `VENTO.png` (Aria), `ACQUA.png`, `FUOCO.png`, `TERRA.png`, `ETERE.png`. Il percorso equivalente sotto `demo/_due` non era presente. I PNG dei simboli vengono incorporati byte per byte nella composizione SVG, poi ridimensionati per l'esportazione finale: nessun simbolo elementale è ridisegnato o generato. Le fonti restano invariate.

## Valori stampati

Tutte le carte valgono **2 Etere** come Tributo. Il modificatore Sfida è distinto e occupa il pentagono superiore.

| Magia | Timing | Sfida |
|---|---|---|
| Bididi Bodidi Bu! | A | −2 Terra |
| Pranayama | P | −2 Aria |
| Abracadabra | A | −2 Acqua |
| Karma istantaneo | P | −2 Fuoco |
| Psicacogia | A | −2 Etere |
| Illuminazione | A | −2 Terra |
| Geomanzia | P | −2 Aria |
| Richiamo magico | A | −2 Acqua |
| Venerare altri | P | −2 Fuoco |
| Hocus Pocus | A | −2 Etere |

I nove disegni esistenti, i nomi e i testi effetto sono conservati. Abracadabra e Psicacogia mostrano A al posto del vecchio P. Le alternative obsolete del Tributo sono sostituite dall'unico valore corrente.

L'autore ha autorizzato esplicitamente la prima illustrazione di Hocus Pocus con «Sì, prepara anche Hocus Pocus». Il disegno di base era stato prodotto con lo strumento integrato imagegen, conservando lo stile della serie. [Prompt e riferimenti storici](sources/hocus-pocus-image-prompt-2026-09-23.json), [primo disegno di base](sources/hocus-pocus-artwork-base-2026-09-23.png). Questa versione è stata successivamente sostituita dal PNG modificato direttamente dall'autore, descritto sopra. Sulla sola immagine è corretto il refuso `implilati` in `impilati` ed è aggiunta la precisazione già confermata «Solo fra le tue pile»; il testo sorgente e le regole non sono riscritti.

## Riproducibilità e integrazione

- [Script di composizione ed esportazione](../scripts/build-magic-artwork.mjs): `node scripts/build-magic-artwork.mjs`. Per le nove Magie preesistenti usa i PNG originali come immagini immutate, compone i campi in SVG e li esporta con Chromium a 744 × 1039 pixel. Hocus Pocus è copiata dalla nuova fonte autore a 1062 × 1482, senza ridimensionamenti.
- [Manifest](sources/magic-artwork-2026-09-23.json): fonti, hash dei disegni, hash dei simboli originali e dei dieci PNG esportati.
- [Associazioni nel gioco](../src/content/author-magic-artwork.ts), lette dalle [definizioni Tributo](../src/content/author-tributes.ts). Il file generato dal workbook rimane indipendente dalle associazioni grafiche.
- Gli SVG intermedi delle nove carte composte sono in `output/magic-artwork-2026-09-23/svg/`; il vecchio SVG Hocus non è più utilizzato.
- Controllo automatico dei pixel nell'area centrale delle nove carte preesistenti: illustrazioni identiche alle fonti in tutti e nove i casi. Verifica visiva dei dieci PNG effettuata.

Richiamo magico conserva il limite del Famiglio mancante: l'inserimento dell'immagine non abilita il suo effetto. Nessun altro effetto o quantità è stato modificato.

## Verifiche eseguite

- `npm test`: 201/201 superati; il controllo delle Magie verifica anche percorso e hash dei PNG associati.
- `npm run build`: superato, incluso typecheck; resta l'avviso Vite per il bundle sopra 500 kB (568,86 kB; gzip 127,55 kB).
- `npm run test:browser`: 16/17 superati alla prima esecuzione; il controllo catalogo cercava ancora il testo HTML della vecchia faccia Hocus Pocus. Adeguato il controllo alla nuova immagine e al testo della scheda, quindi `npx playwright test tests/author-tributes-browser.spec.ts`: 1/1 superato. Nessun cambiamento applicativo richiesto. Il percorso verifica il caricamento delle dieci immagini, lo zoom Hocus desktop e Abracadabra mobile, le quantità e l'assenza di overflow.
- Ispezionate le schermate [Hocus desktop](../artifacts/tributes/hocus-desktop.png) e [Abracadabra mobile](../artifacts/tributes/abracadabra-magic-mobile.png).
- `git diff --check`: superato; soli avvisi sulle convenzioni di fine riga già presenti nel workspace.
- Avviato il server locale aggiornato su `http://127.0.0.1:2567`: health conferma 73 Tributi e 10 Magie (9 effetti automatizzati). Catalogo aperto nel browser dell'app e scheda Hocus Pocus lasciata visibile.
- Nessuna simulazione aggiuntiva o reinstallazione dipendenze: la modifica riguarda immagini e associazioni grafiche.

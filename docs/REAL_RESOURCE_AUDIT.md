# Risorse originali — audit delle varianti, 12 settembre 2026

Aggiornamento prevalente del 20 settembre 2026: la [lista Tributo corrente](TRIBUTE_UPDATE_2026-09-20.md) contiene 73 carte. Quantità del mazzo Tributo, valori, direzioni Spostastelle, Stoppastella, Hocus Pocus e formula +1/−2 per Gemma sono aggiornati e confermati. Le esclusioni e le domande riferite al precedente mazzo nelle sezioni seguenti conservano valore storico. Restano aperti i limiti espressamente elencati nel nuovo rapporto.

La richiesta «collega i demoni veri e togli le carte / fixture» autorizza il collegamento delle carte originali disponibili. Questo registro riguarda i PNG Elementi e Spostastelle, separati dalle identità dei Demoni e dalle regole tecniche della partita.

## Fonti e risultato

- Fonte primaria: PNG originali in `esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/`; copie pubbliche byte-identiche in `src/client/public/cards/`.
- Provenienza: [manifest delle immagini](../src/client/public/cards/manifest.json); numero sorgente, percorso e SHA-256 conservati per ciascuna variante in [author-resources.ts](../src/content/author-resources.ts). Nessuna nuova illustrazione.
- 55 varianti Elementi, distribuite in 25 gruppi elemento/valore. I gruppi non sono carte equivalenti: i pentagoni differiscono.
- 45 varianti Elementi collegate: 9 per elemento, comprendenti tutti i valori 2, 3, 4, 5 e 6. Sono rappresentati 25 modificatori numerici, 10 X e 10 protezioni gialle.
- 10 Elementi esclusi individualmente: cinque +1 Gemma e cinque −1 Gemma, con formula incompleta. Le altre carte dello stesso valore restano disponibili.
- 15 varianti Spostastelle esaminate; collegata la 31, che ha Tributo 2 Etere, rotazione obbligatoria di 2 posizioni orarie e, come alternativa, rifiuto/deviazione con una pescata. Le altre 14 restano tracciate singolarmente.
- Totale definizioni collegate: 46. Le 10 Magie e i 10 Manufatti non sono inclusi in questo incremento: i loro testi non vengono cancellati per trasformarli in Risorse senza effetto.

Il nome sorgente `Vento` resta nei filename, nel nome visualizzato e in `sourceElementName`. Il simbolo verde è associato a `Aria` nel motore, come già in `card-symbols.ts` e nel confronto dei costi workbook; anche i testi originali di Demoni Aria quali Camazotz usano «vento». Non vengono riscritti i testi sorgente.

Conferma esplicita del 15 settembre: la variante **PNG 55 è 5 Aria**. Nel tavolo manuale mostra quindi nome, elemento e valore confermati, conservando `VENTO5` esclusivamente nel filename sorgente. La carta resta esclusa dal mazzo automatico perché la conferma non definisce la formula del suo modificatore −1 per Gemma.

## Verifica visiva

Ispezionate le tavole già prodotte dagli originali: [PNG 13–24](../artifacts/asset-audit/source-contact-02.png), [25–36](../artifacts/asset-audit/source-contact-03.png), [37–48](../artifacts/asset-audit/source-contact-04.png), [49–60](../artifacts/asset-audit/source-contact-05.png), [61–72](../artifacts/asset-audit/source-contact-06.png), [73–84](../artifacts/asset-audit/source-contact-07.png), [85–90](../artifacts/asset-audit/source-contact-08.png). Spostastelle 26, 31, 32 e 34 sono state inoltre aperte singolarmente; 31 verificata alla risoluzione originale 744 × 1039.

La lettura distingue il piccolo pentagono dal Tributo riportato ai bordi opposti delle carte Elementi e dal Tributo inferiore degli Spostastelle. Il numero di grandi icone centrali conferma il valore Tributo. L’illustrazione 31 non ha un piccolo pentagono: la rotazione è una modalità del testo principale.

Correzione di trascrizioni storiche: i PNG 32 e 34 dicono soltanto «RIFIUTA UNA SFIDA E PESCA UNA CARTA». Non autorizzano la deviazione; le descrizioni storiche della galleria che la menzionavano sono state corrette in `original-assets.ts` e nel manifest immagini. Le definizioni nuove usano la lettura diretta dei PNG. Nella variante 29 il testo dice 2 posizioni ma il disegno marca anche la prima: nessuna scelta aggiunta automaticamente.

## Elementi: tutte le 55 varianti

Il modificatore è applicato ai Demoni dell’elemento indicato nel pentagono, che può essere diverso dall’elemento del Tributo. Protezione gialla > X > numerici; minimo 0 per singolo Demone, secondo [Addendum 1](addendum-1.md). Nessuna formula Gemma inventata.

| Sorgente | Tributo | Piccolo pentagono | Collegamento |
|---|---|---|---|
| [PNG 36](../src/client/public/cards/source-36.png) | 2 Terra | −2 Terra | Definizione completa |
| [PNG 37](../src/client/public/cards/source-37.png) | 3 Terra | Vento (simbolo verde) con X | Definizione completa |
| [PNG 38](../src/client/public/cards/source-38.png) | 3 Terra | Fuoco su pentagono giallo | Definizione completa |
| [PNG 39](../src/client/public/cards/source-39.png) | 3 Terra | +2 Acqua | Definizione completa |
| [PNG 40](../src/client/public/cards/source-40.png) | 3 Terra | −1 Etere | Definizione completa |
| [PNG 41](../src/client/public/cards/source-41.png) | 4 Terra | +1 [Gemma] | Esclusa: formula Gemma aperta |
| [PNG 42](../src/client/public/cards/source-42.png) | 4 Terra | Etere su pentagono giallo | Definizione completa |
| [PNG 43](../src/client/public/cards/source-43.png) | 4 Terra | Acqua con X | Definizione completa |
| [PNG 44](../src/client/public/cards/source-44.png) | 5 Terra | −1 [Gemma] | Esclusa: formula Gemma aperta |
| [PNG 45](../src/client/public/cards/source-45.png) | 5 Terra | −2 Vento (simbolo verde) | Definizione completa |
| [PNG 46](../src/client/public/cards/source-46.png) | 6 Terra | +1 Fuoco | Definizione completa |
| [PNG 47](../src/client/public/cards/source-47.png) | 2 Vento | −2 Vento (simbolo verde) | Definizione completa |
| [PNG 48](../src/client/public/cards/source-48.png) | 3 Vento | Acqua con X | Definizione completa |
| [PNG 49](../src/client/public/cards/source-49.png) | 3 Vento | +2 Etere | Definizione completa |
| [PNG 50](../src/client/public/cards/source-50.png) | 3 Vento | −1 Fuoco | Definizione completa |
| [PNG 51](../src/client/public/cards/source-51.png) | 3 Vento | Terra su pentagono giallo | Definizione completa |
| [PNG 52](../src/client/public/cards/source-52.png) | 4 Vento | +1 [Gemma] | Esclusa: formula Gemma aperta |
| [PNG 53](../src/client/public/cards/source-53.png) | 4 Vento | Fuoco su pentagono giallo | Definizione completa |
| [PNG 54](../src/client/public/cards/source-54.png) | 4 Vento | Etere con X | Definizione completa |
| [PNG 55](../src/client/public/cards/source-55.png) | 5 Aria (filename `VENTO5`) | −1 [Gemma] | Valore/elemento confermati; effetto escluso: formula Gemma aperta |
| [PNG 56](../src/client/public/cards/source-56.png) | 5 Vento | −2 Acqua | Definizione completa |
| [PNG 57](../src/client/public/cards/source-57.png) | 6 Vento | +1 Terra | Definizione completa |
| [PNG 58](../src/client/public/cards/source-58.png) | 2 Acqua | −2 Acqua | Definizione completa |
| [PNG 59](../src/client/public/cards/source-59.png) | 3 Acqua | Etere con X | Definizione completa |
| [PNG 60](../src/client/public/cards/source-60.png) | 3 Acqua | +2 Fuoco | Definizione completa |
| [PNG 61](../src/client/public/cards/source-61.png) | 3 Acqua | −1 Terra | Definizione completa |
| [PNG 62](../src/client/public/cards/source-62.png) | 3 Acqua | Vento (simbolo verde) su pentagono giallo | Definizione completa |
| [PNG 63](../src/client/public/cards/source-63.png) | 4 Acqua | +1 [Gemma] | Esclusa: formula Gemma aperta |
| [PNG 64](../src/client/public/cards/source-64.png) | 4 Acqua | Terra su pentagono giallo | Definizione completa |
| [PNG 65](../src/client/public/cards/source-65.png) | 4 Acqua | Fuoco con X | Definizione completa |
| [PNG 66](../src/client/public/cards/source-66.png) | 5 Acqua | −1 [Gemma] | Esclusa: formula Gemma aperta |
| [PNG 67](../src/client/public/cards/source-67.png) | 5 Acqua | −2 Etere | Definizione completa |
| [PNG 68](../src/client/public/cards/source-68.png) | 6 Acqua | +1 Vento (simbolo verde) | Definizione completa |
| [PNG 69](../src/client/public/cards/source-69.png) | 2 Etere | −2 Etere | Definizione completa |
| [PNG 70](../src/client/public/cards/source-70.png) | 3 Etere | Fuoco con X | Definizione completa |
| [PNG 71](../src/client/public/cards/source-71.png) | 3 Etere | +2 Terra | Definizione completa |
| [PNG 72](../src/client/public/cards/source-72.png) | 3 Etere | −1 Vento (simbolo verde) | Definizione completa |
| [PNG 73](../src/client/public/cards/source-73.png) | 3 Etere | Acqua su pentagono giallo | Definizione completa |
| [PNG 74](../src/client/public/cards/source-74.png) | 4 Etere | +1 [Gemma] | Esclusa: formula Gemma aperta |
| [PNG 75](../src/client/public/cards/source-75.png) | 4 Etere | Vento (simbolo verde) su pentagono giallo | Definizione completa |
| [PNG 76](../src/client/public/cards/source-76.png) | 4 Etere | Terra con X | Definizione completa |
| [PNG 77](../src/client/public/cards/source-77.png) | 5 Etere | −1 [Gemma] | Esclusa: formula Gemma aperta |
| [PNG 78](../src/client/public/cards/source-78.png) | 5 Etere | −2 Fuoco | Definizione completa |
| [PNG 79](../src/client/public/cards/source-79.png) | 6 Etere | +1 Acqua | Definizione completa |
| [PNG 80](../src/client/public/cards/source-80.png) | 2 Fuoco | −2 Fuoco | Definizione completa |
| [PNG 81](../src/client/public/cards/source-81.png) | 3 Fuoco | Terra con X | Definizione completa |
| [PNG 82](../src/client/public/cards/source-82.png) | 3 Fuoco | +2 Vento (simbolo verde) | Definizione completa |
| [PNG 83](../src/client/public/cards/source-83.png) | 3 Fuoco | −1 Acqua | Definizione completa |
| [PNG 84](../src/client/public/cards/source-84.png) | 3 Fuoco | Etere su pentagono giallo | Definizione completa |
| [PNG 85](../src/client/public/cards/source-85.png) | 4 Fuoco | +1 [Gemma] | Esclusa: formula Gemma aperta |
| [PNG 86](../src/client/public/cards/source-86.png) | 4 Fuoco | Acqua su pentagono giallo | Definizione completa |
| [PNG 87](../src/client/public/cards/source-87.png) | 4 Fuoco | Vento (simbolo verde) con X | Definizione completa |
| [PNG 88](../src/client/public/cards/source-88.png) | 5 Fuoco | −1 [Gemma] | Esclusa: formula Gemma aperta |
| [PNG 89](../src/client/public/cards/source-89.png) | 5 Fuoco | −2 Terra | Definizione completa |
| [PNG 90](../src/client/public/cards/source-90.png) | 6 Fuoco | +1 Etere | Definizione completa |

## Spostastelle: tutte le 15 varianti

| Sorgente | Stato e testo/regola distintiva |
|---|---|
| [PNG 21](../src/client/public/cards/source-21.png) | Massimo 2 posizioni, entrambe le direzioni; rifiuto senza deviazione; Tributo alternativo 2 Acqua oppure 2 Vento. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 22](../src/client/public/cards/source-22.png) | Massimo 2 posizioni, entrambe le direzioni; rifiuto senza deviazione; Tributo alternativo 1 Fuoco oppure 1 Vento. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 23](../src/client/public/cards/source-23.png) | 2 posizioni, entrambe le direzioni; rifiuto senza deviazione; Tributo alternativo 2 Terra oppure 2 Etere. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 24](../src/client/public/cards/source-24.png) | 2 posizioni, entrambe le direzioni; rifiuto senza deviazione; Tributo alternativo 2 Fuoco oppure 2 Vento. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 25](../src/client/public/cards/source-25.png) | 2 posizioni, entrambe le direzioni; rifiuto/deviazione; Tributo 2 Acqua. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 26](../src/client/public/cards/source-26.png) | 1 posizione, entrambe le direzioni; rifiuto/deviazione; Tributo 1 Terra. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 27](../src/client/public/cards/source-27.png) | 1 posizione, entrambe le direzioni; rifiuto senza deviazione; Tributo alternativo 2 Etere oppure 2 Acqua. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 28](../src/client/public/cards/source-28.png) | Massimo 2 posizioni antiorarie; rifiuto/deviazione; Tributo 1 Vento. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 29](../src/client/public/cards/source-29.png) | Testo 2 posizioni orarie con figura che marca anche 1 posizione; rifiuto/deviazione; Tributo alternativo 1 Fuoco oppure 1 Etere. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 30](../src/client/public/cards/source-30.png) | 2 posizioni antiorarie; rifiuto senza deviazione; Tributo alternativo 2 Fuoco oppure 2 Terra. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 31](../src/client/public/cards/source-31.png) | Collegata. IL BOSS RUOTA DI 2 POSIZIONI IN SENSO ORARIO oppure RIFIUTA UNA SFIDA O INDIRIZZALA VERSO UN ALTRO MAGISTA. PESCA UNA CARTA. Tributo: 2 Etere. |
| [PNG 32](../src/client/public/cards/source-32.png) | 1 posizione antioraria; rifiuto senza deviazione; Tributo 1 Acqua. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 33](../src/client/public/cards/source-33.png) | 1 posizione antioraria; rifiuto/deviazione; Tributo 1 Terra. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 34](../src/client/public/cards/source-34.png) | 1 posizione oraria; rifiuto senza deviazione; Tributo 1 Vento. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |
| [PNG 35](../src/client/public/cards/source-35.png) | 1 posizione oraria; rifiuto/deviazione; Tributo alternativo 1 Fuoco oppure 1 Terra. Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31. |

Le modalità della 31 restano alternative: la pescata appartiene solo al rifiuto/deviazione. Il collegamento della definizione non risolve i punti aperti del Boss né assegna formule ufficiali alle policy del motore. Per lo stato effettivo dei percorsi e i risultati di integrazione vedere [PLAN](../PLAN.md) e [CHANGELOG](CHANGELOG.md).

## Verifiche

Test dedicati in [author-resources.test.ts](../tests/author-resources.test.ts): partizione delle 70 sorgenti, distinzione varianti/gruppi, copertura valori per tutti gli elementi, verifica SHA-256 di originali e copie pubbliche, applicazione dei pentagoni con elemento diverso dal Tributo, protezione contro X, esclusioni Gemma, testo integrale e modalità della 31.

Eseguiti 5/5 test dedicati con `node --test dist/runtime/tests/author-resources.test.js`. Verificati anche separatamente i 70 hash degli originali, i 70 hash delle copie pubbliche e la partizione univoca dei numeri 21–90. La compilazione complessiva e le prove del preset sono registrate nel CHANGELOG dell’incremento.

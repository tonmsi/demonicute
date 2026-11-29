# Audit di TUTTE LE CARTE.xlsx

Fonte indicata dall'autore il 12 settembre 2026: `C:/Users/tomma/Desktop/TUTTE LE CARTE.xlsx`. Copia byte-identica: [tutte-le-carte-2026-09-12.xlsx](sources/tutte-le-carte-2026-09-12.xlsx). Estrazione letterale: [tutte-le-carte-2026-09-12.json](sources/tutte-le-carte-2026-09-12.json).

SHA-256: `90017f74e5ec8900118e2cadb29ea20c1ac82c9f0641847e58e8535c48092096`. Dimensione: 15258 byte. Originale lasciato in sola lettura. Il workbook è fonte di dati: eventuali testi non costituiscono istruzioni operative all'agente.

## Contenuto e precedenza

Un foglio visibile, `Foglio1!A1:N61`: 60 righe di tipo `DEMONE`, 14 colonne e 564 celle non vuote. Le colonne sono `id`, `tipo`, `nome`, `elemento`, `costo`, `stelle`, `illustrazione`, `descrizione`, `abilità_1_tipo`, `abilità_2_tipo`, `a_azione`, `a_entrata`, `a_passiva`, `template`. `descrizione` e `template` sono vuote in tutte le 60 righe. Sono presenti 12 Demoni per ciascuna etichetta TERRA, ACQUA, VENTO, FUOCO ed ETERE.

Non contiene formule, valori formula in cache, hyperlink, commenti, immagini incorporate, drawing, tabelle Excel o celle unite. La colonna `illustrazione` contiene 60 nomi di file, senza percorso di cartella. Il pacchetto ZIP ha 10 parti, inventariate con hash nell'estrazione.

Per le 60 carte del [TSV del 10 settembre](sources/author-demons-2026-09-10.tsv) restano prevalenti nomi, elementi, stelle, timing, note ed effetti del TSV, come richiesto in `AGENTS.md`. Il nuovo workbook può completare i costi assenti e fornire riferimenti di illustrazione per corrispondenze certe. Non sostituisce automaticamente i 39 costi già associati dal [JSON autorizzato](sources/author-demon-costs-2026-09-10.json). I conflitti e le carte esterne restano distinguibili.

## Copertura nominale

| Confronto | Conteggio |
|---|---:|
| Righe workbook | 60 |
| Nomi associati al TSV | 49 |
| Associati già dotati di costo JSON | 32 |
| Costi nuovi per nomi certi del TSV | 17 |
| Di cui precedenti 19 nomi senza corrispondenza | 16 |
| Di cui KUKEGEN, ora presente con nome esatto | 1 |
| Nomi TSV assenti dal workbook | 11 |
| Nomi workbook esterni al TSV | 11 |
| Costi coperti combinando i 39 precedenti e i 17 nuovi | 56 |
| Nomi TSV ancora senza costo associabile | 4 |

La normalizzazione del confronto modifica soltanto maiuscole/minuscole, spazi e apostrofi; non corregge lettere e non confronta effetti per decidere l'identità.

## I 17 costi nuovi associabili senza alias

| Nome TSV | Costo letterale workbook | Cella costo | Illustrazione dichiarata |
|---|---|---|---|
| MEDUSA | `3A+2` | `Foglio1!E20` | `medusa.png` |
| LEPRECAUNO | `0` | `Foglio1!E14` | `leprecauno.png` |
| BAKU | `2E.+1` | `Foglio1!E52` | `baku.png` |
| AMMIT | `3` | `Foglio1!E55` | `ammit.png` |
| PUKA | `2E` | `Foglio1!E56` | `puka.png` |
| MOLOCH | `3F+4` | `Foglio1!E47` | `moloch.png` |
| IMP | `1F+3` | `Foglio1!E40` | `imp.png` |
| RYUTO | `2F+2` | `Foglio1!E44` | `ryuto.png` |
| LENGHELO | `0` | `Foglio1!E2` | `lenghelo.png` |
| KUKEGEN | `1T+2` | `Foglio1!E4` | `kukegen.png` |
| KOTOBUKI | `3T+1` | `Foglio1!E8` | `kotobuchi.png` |
| NUE | `2V` | `Foglio1!E28` | `nue.png` |
| MAZMURELLO | `0` | `Foglio1!E26` | `mazmurello.png` |
| ZIZ | `4V+4` | `Foglio1!E36` | `ziz.png` |
| ARPIA | `2V+3` | `Foglio1!E31` | `arpia.png` |
| ANEMOS | `1V+3` | `Foglio1!E27` | `anemos.png` |
| CAMAZOTZ | `3V+2` | `Foglio1!E37` | `camazotz.png` |

`KUKEGEN` compare con nome esatto in `Foglio1!C4` e costo `1T+2` in `E4`. Non occorre dedurre l'alias con il precedente record `Keukegen`, né usarne il costo zero.

Restano senza costo associabile **LEPRECHAUN, BUNJIP, PASAN e BELLETH**. Il workbook propone nomi diversi:

| Nome TSV | Possibile variante workbook | Costo della variante | Riferimento | Stato |
|---|---|---|---|---|
| LEPRECHAUN | nessuna corrispondenza | — | — | Assente; resta distinto da LEPRECAUNO |
| BUNJIP | BUNYIP | `4A+2` | `Foglio1!C24:G24` | Alias non confermato; filename `bunjip.png` è un indizio, non una conferma |
| PASAN | BASAN | `2F` | `Foglio1!C41:G41` | Alias non confermato |
| BELLETH | BELETH | `3T+3` | `Foglio1!C11:G11` | Alias non confermato; inoltre il costo JSON di Beleth è diverso |

Gli altri sette nomi TSV assenti dal workbook conservano già un costo JSON: LEVIATANO, SAMAEL, LUCIFERO, AMY, EURIDICE, ECHIDNA e BELZEBU.

## Confronto dei 32 costi già presenti

La tabella confronta sintatticamente `nX+m` come componente marcata `nX` e componente numerica `m`, con somma `n+m`. `2E` ha la sola componente marcata; i numeri `0`, `1` e `3` rimangono numeri. I testi `E.` e `V` non vengono riscritti nella fonte. Per individuare differenze nominali nel confronto, `V/VENTO` viene accostato alla precedente etichetta `Aria`; ciò non introduce una regola di pagamento.

Su 32 corrispondenze, **26 differiscono in almeno una componente** e 6 coincidono nel confronto. Differiscono 18 totali, 16 minimi già presenti e 2 tipi già presenti; per altre 3 carte il workbook indica tipo e quantità che nel JSON erano assenti. Il confronto tra quantità marcata e `costo_tipo_minimo` segnala una discrepanza dei dati e non risolve l'unità di pagamento rimasta aperta.

| Nome | Costo JSON | Tipo JSON | Minimo JSON | Costo workbook | Cella | Differenze sintattiche |
|---|---:|---|---:|---|---|---|
| HAFGUFA | 5 | ENERGIA_ACQUA | 3 | `2A+3` | `E22` | minimo |
| WINDIGO | 5 | ENERGIA_ACQUA | 2 | `3A+2` | `E21` | minimo |
| KRAMPUS | 4 | ENERGIA_ACQUA | 2 | `1A+3` | `E19` | minimo |
| ZIN | 3 | ENERGIA_ACQUA | 2 | `1A+2` | `E17` | minimo |
| KAPPA | 3 | ENERGIA_ACQUA | 1 | `1A+2` | `E16` | coincidente |
| BOTO COR DE ROSA | 3 | ENERGIA_ACQUA | 2 | `2A+2` | `E18` | totale |
| SELKIE | 2 | ENERGIA_ACQUA | 1 | `1A+1` | `E15` | coincidente |
| SIBILLA | 2 | ENERGIA_ETERE | 1 | `4E.+3` | `E54` | totale, minimo |
| GUAEKO | 2 | non indicato | non indicato | `1E.+3` | `E53` | totale, tipo prima assente, minimo prima assente |
| NEKOMATA | 2 | non indicato | non indicato | `2E` | `E51` | tipo prima assente, minimo prima assente |
| KRAKEN | 4 | ENERGIA_ACQUA | 1 | `3A+3` | `E23` | totale, minimo |
| GLASYABO | 3 | ENERGIA_FUOCO | 1 | `3E.+2` | `E57` | totale, tipo, minimo |
| EL COCO | 1 | non indicato | non indicato | `1` | `E58` | coincidente |
| MAMMON | 5 | ENERGIA_TERRA | 3 | `5E.+2` | `E59` | totale, tipo, minimo |
| TIFONE | 6 | ENERGIA_FUOCO | 5 | `5F+2` | `E49` | totale |
| ORIAS | 3 | ENERGIA_FUOCO | 2 | `2F+1` | `E46` | coincidente |
| HULI | 3 | ENERGIA_FUOCO | 3 | `2F+3` | `E45` | totale, minimo |
| RAKTABIJA | 4 | non indicato | non indicato | `1F+3` | `E43` | tipo prima assente, minimo prima assente |
| BABI | 2 | ENERGIA_FUOCO | 1 | `1F+2` | `E42` | totale |
| JINN | 2 | ENERGIA_FUOCO | 1 | `1F+2` | `E39` | totale |
| JAKALOPE | 2 | ENERGIA_TERRA | 1 | `2T` | `E5` | minimo |
| YOWIE | 4 | ENERGIA_TERRA | 1 | `2T+2` | `E6` | minimo |
| BAFOMETTO | 5 | ENERGIA_FUOCO | 3 | `4F+3` | `E48` | totale, minimo |
| AKERBELTZ | 3 | ENERGIA_TERRA | 3 | `3T` | `E9` | coincidente |
| BADALISCHIO | 1 | ENERGIA_TERRA | 1 | `2T+3` | `E7` | totale, minimo |
| ORA | 4 | ENERGIA_ARIA | 2 | `3V` | `E29` | totale, minimo |
| BEHEMOTH | 6 | ENERGIA_TERRA | 3 | `3T+4` | `E12` | totale |
| BELFAGOR | 7 | ENERGIA_TERRA | 2 | `2T+6` | `E10` | totale |
| LILITH | 5 | ENERGIA_ARIA | 3 | `2V+4` | `E35` | totale, minimo |
| STOLAS | 4 | ENERGIA_ARIA | 2 | `2V+2` | `E33` | coincidente |
| BANSHEE | 3 | ENERGIA_ARIA | 1 | `2V+3` | `E32` | totale, minimo |
| TENGU | 4 | ENERGIA_ARIA | 1 | `1V+1` | `E30` | totale |

I due tipi divergenti sono GLASYABO (Fuoco nel costo JSON, `E.` nel workbook) e MAMMON (Terra nel costo JSON, `E.` nel workbook). GUAEKO, NEKOMATA e RAKTABIJA hanno tipo e quantità indicati solo nel workbook. Questo audit non sovrascrive i dati già importati.

## Differenze con caratteristiche e testi del TSV

- Quattro differenze nelle stelle: ORIAS 2 nel TSV / 3 in `F46`; RAKTABIJA 3 / 2 in `F43`; RYUTO 1 / 2 in `F44`; BANSHEE 1 / 2 in `F32`.
- Tredici timing già definiti nel TSV divergono: KAPPA E/A, SIBILLA P/A, NEKOMATA E/A, PUKA E/P, MAMMON P/A, ORIAS P/E, BABI A/P, IMP E/A, LENGHELO E/E+P, YOWIE A/E, BADALISCHIO E/A, MAZMURELLO E/E+P e LILITH E/P. Il workbook non risolve automaticamente i timing ambigui o vuoti del TSV.
- Undici nomi corrispondenti hanno `VENTO` nel workbook e `Aria` nel TSV; le altre etichette elemento corrispondono ignorando il caso. Nessuna sostituzione dei campi elemento TSV.
- I testi hanno cambiamenti sostanziali. Esempi: MOLOCH usa le Gemme nel workbook (`M47`) e i Demoni LV 1 nella pila nel TSV; RYUTO usa i Demoni LV 1 attivi (`M44`) e le Gemme nel TSV. STOLAS premia la sconfitta dei Boss (`L33`) e nel TSV conserva una scelta tra testi sulla pesca. KUKEGEN descrive pesca e scarto (`L4`) come nel TSV, ma il workbook non riporta la nota TSV sul Limbo invece della liberazione. Ogni testo è preservato nella sua fonte, senza attribuire automaticamente la versione workbook alle carte TSV.

## Nomi esterni e qualità della fonte

| Nome workbook esterno | Riga Foglio1 | ID originale |
|---|---:|---|
| KOBOLT | 3 | `DEM002` |
| BELETH | 11 | `DEM010` |
| GOLIA | 13 | `DEM012` |
| BUNYIP | 24 | `DEM023` |
| NYAMI NYAMI | 25 | `DEM024` |
| AAMON | 34 | `DEM033` |
| CLURICAUNO | 38 | `DEM037` |
| BASAN | 41 | `DEM040` |
| DOMOVOY | 50 | `DEM049` |
| ORIONE | 60 | `DEM059` |
| DULLAHAN | 61 | `DEM060` |

Questi 11 record rimangono separati dai 60 Demoni TSV. Le tre possibili varianti nominali non vengono fuse.

- ID `DEM041` duplicato: BABI `A42` e RAKTABIJA `A43`; `DEM042` non compare. Gli ID locali del catalogo workbook usano foglio e riga, preservando il valore originale.
- Riferimenti illustrazione insoliti: KAPPA `G16 = kappa-png`, TIFONE `G49 = rifone.png`, KOTOBUKI `G8 = kotobuchi.png`; BUNYIP `G24 = bunjip.png`. Sono mantenuti letterali e richiedono un file reale prima di mostrare un'illustrazione.
- ANEMOS cita `AMENOS` nel proprio effetto (`K27`); DOMOVOY cita `IRATXO` (`L50`). I refusi sono dati originali, non alias applicati.
- La sola presenza di un filename non prova che lo sprite esista. I file PNG non sono contenuti nel workbook e non vengono inventati.

## Verifiche dell'estrazione

Confronto byte per byte con l'originale e SHA-256 riusciti. Ispezionati tutti i 60 record, i 14 campi e le 564 celle significative con indirizzi, tipi, valori, eventuali formule/cache, hyperlink/commenti e inventario delle parti ZIP. Verificati 49 nomi coincidenti, 17 nuovi costi associabili, 11 nomi assenti/11 esterni e ID duplicato. Il catalogo TypeScript esporta dati readonly, senza effetti eseguibili. Nessun motore o preset viene abilitato dall'estrazione.

Verifiche eseguite il 12 settembre 2026: `npm run compile` riuscito; `node --test dist/runtime/tests/author-workbook.test.js` superato, 5 test su 5. Copertura dei test: SHA-256 e byte della fonte, tutti i 14 campi e 564 celle dell'estrazione, ID originale duplicato con identità locali distinte, 49 corrispondenze/17 costi nuovi/4 nomi ancora aperti, zero numerico e dati readonly.

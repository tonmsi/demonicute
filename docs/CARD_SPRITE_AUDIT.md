# Audit sprite delle carte — 12 settembre 2026

Audit dei file immagine richiesti insieme a `TUTTE LE CARTE.xlsx`. Le fonti sono state lette senza modifiche. Questo audit non abilita effetti o attribuisce nuova precedenza regolamentare alle immagini.

**0/60 corrispondenze esatte** dei filename della colonna `illustrazione` nei percorsi esaminati. Il workbook indica i nomi dei file, ma non contiene immagini incorporate né percorsi di cartella.

## Perimetro verificato

- `C:/Users/tomma/Desktop`, incluso il workspace e il prototipo `../demo`.
- `C:/Users/tomma/Dropbox/Pictures/Art/demonicute`, individuato leggendo il target di `Desktop/demonicute.lnk` senza eseguire il collegamento.
- `G:/Il mio Drive`, comprese `cutes/2025`, `cutes/2026/demonlord` e `demo`. La cartella `demonlord` contiene solo `demoni.json`.
- Esclusi directory di dipendenze, Git e cache Python; cercati tutti i nomi di file, non soltanto i PNG.

I materiali Tributo attuali sono in `esempi di carte/DEMONICUTE 2026_SFIDE/` del workspace. Il vecchio percorso `../demo/_due/esempi di carte` non esiste in questa posizione.

## Carte Tributo già disponibili

**90 PNG, tutti 744 × 1039**, confrontati byte per byte con le copie pubbliche `/cards/source-01.png` … `/cards/source-90.png`. Tutti i 90 hash e le dimensioni corrispondono al manifest corrente.

| Numeri sorgente | Categoria | File |
|---|---|---|
| 01–10 | Manufatti | 10 |
| 11–20 | Magie | 10 |
| 21–35 | Spostastelle | 15 |
| 36–46 | Terra | 11 |
| 47–57 | Vento | 11 |
| 58–68 | Acqua | 11 |
| 69–79 | Etere | 11 |
| 80–90 | Fuoco | 11 |

Il manifest espone inoltre 89 immagini estratte dal PDF e 2 JPEG: **181 immagini di carta** organizzate in **60 riferimenti**. I 25 gruppi simbolo/valore e i 15 Spostastelle conservano le varianti: il numero della carta sorgente identifica la grafica concreta, il solo nome o valore inferiore non identifica il pentagono di sfida.

### Mappa certa delle 20 carte nominali

| Numero | Nome del riferimento | Sprite pubblico | File sorgente |
|---|---|---|---|
| 01 | Specchio nero | `/cards/source-01.png` | `01_SPECCHIO NERO.png` |
| 02 | Necronomicon | `/cards/source-02.png` | `02_NECRONOMICON.png` |
| 03 | Abadir | `/cards/source-03.png` | `03_ABADIR.png` |
| 04 | Bacchetta magica | `/cards/source-04.png` | `_04_BACCHETTA MAGICA.png` |
| 05 | Sfera di cristallo | `/cards/source-05.png` | `05_SFERA DI CRISTALLO.png` |
| 06 | Amuleto protettivo | `/cards/source-06.png` | `06_AMULETO PROTETTIVO.png` |
| 07 | L'unto | `/cards/source-07.png` | `07_L_UNTO.png` |
| 08 | Kit Goetia del Magista | `/cards/source-08.png` | `08_KIT GOETIA DEL MAGISTA.png` |
| 09 | Succo di demone | `/cards/source-09.png` | `09_SUCCO DI DEMONE.png` |
| 10 | Distributore di caramelle | `/cards/source-10.png` | `10_DISTRIBUTORE DI CARAMELLE.png` |
| 11 | Bididi Bodidi Bu! | `/cards/source-11.png` | `11_BIDIDI BODIDI BU.png` |
| 12 | Pranayama | `/cards/source-12.png` | `12_PRANAYAMA.png` |
| 13 | Abracadabra | `/cards/source-13.png` | `13_ABRACADABRA.png` |
| 14 | Karma istantaneo | `/cards/source-14.png` | `14_KARMA ISTANTANEO.png` |
| 15 | Psicacogia | `/cards/source-15.png` | `15_PSICACOGIA.png` |
| 16 | Illuminazione | `/cards/source-16.png` | `16_ILLUMINAZIONE.png` |
| 17 | Geomanzia | `/cards/source-17.png` | `17_GEOMANZIA.png` |
| 18 | 1,2,3... Stella! | `/cards/source-18.png` | `18_1,2,3... STELLA.png` |
| 19 | Richiamo magico | `/cards/source-19.png` | `19_RICHIAMO MAGICO.png` |
| 20 | Venerare altri | `/cards/source-20.png` | `20_VENERARE ALTRI.png` |

## Filename delle 60 illustrazioni nel workbook

La tabella conserva i nomi del workbook. Un possibile errore di ortografia non autorizza l’associazione a un altro file. `kappa-png`, `rifone.png` e `kotobuchi.png` restano letterali.

| Riga | Demone nel workbook | Illustrazione dichiarata | Match esatti |
|---|---|---|---|
| 2 | LENGHELO | `lenghelo.png` | 0 |
| 3 | KOBOLT | `kobolt.png` | 0 |
| 4 | KUKEGEN | `kukegen.png` | 0 |
| 5 | JAKALOPE | `jakalope.png` | 0 |
| 6 | YOWIE | `yowie.png` | 0 |
| 7 | BADALISCHIO | `badalischio.png` | 0 |
| 8 | KOTOBUKI | `kotobuchi.png` | 0 |
| 9 | AKERBELTZ | `akerbeltz.png` | 0 |
| 10 | BELFAGOR | `belfagor.png` | 0 |
| 11 | BELETH | `beleth.png` | 0 |
| 12 | BEHEMOTH | `behemoth.png` | 0 |
| 13 | GOLIA | `golia.png` | 0 |
| 14 | LEPRECAUNO | `leprecauno.png` | 0 |
| 15 | SELKIE | `selkie.png` | 0 |
| 16 | KAPPA | `kappa-png` | 0 |
| 17 | ZIN | `zin.png` | 0 |
| 18 | BOTO COR DE ROSA | `boto_cor_de_rosa.png` | 0 |
| 19 | KRAMPUS | `krampus.png` | 0 |
| 20 | MEDUSA | `medusa.png` | 0 |
| 21 | WINDIGO | `windigo.png` | 0 |
| 22 | HAFGUFA | `hafgufa.png` | 0 |
| 23 | KRAKEN | `kraken.png` | 0 |
| 24 | BUNYIP | `bunjip.png` | 0 |
| 25 | NYAMI NYAMI | `nyami_nyami.png` | 0 |
| 26 | MAZMURELLO | `mazmurello.png` | 0 |
| 27 | ANEMOS | `anemos.png` | 0 |
| 28 | NUE | `nue.png` | 0 |
| 29 | ORA | `ora.png` | 0 |
| 30 | TENGU | `tengu.png` | 0 |
| 31 | ARPIA | `arpia.png` | 0 |
| 32 | BANSHEE | `banshee.png` | 0 |
| 33 | STOLAS | `stolas.png` | 0 |
| 34 | AAMON | `aamon.png` | 0 |
| 35 | LILITH | `lilith.png` | 0 |
| 36 | ZIZ | `ziz.png` | 0 |
| 37 | CAMAZOTZ | `camazotz.png` | 0 |
| 38 | CLURICAUNO | `cluricauno.png` | 0 |
| 39 | JINN | `jinn.png` | 0 |
| 40 | IMP | `imp.png` | 0 |
| 41 | BASAN | `basan.png` | 0 |
| 42 | BABI | `babi.png` | 0 |
| 43 | RAKTABIJA | `raktabija.png` | 0 |
| 44 | RYUTO | `ryuto.png` | 0 |
| 45 | HULI | `huli.png` | 0 |
| 46 | ORIAS | `orias.png` | 0 |
| 47 | MOLOCH | `moloch.png` | 0 |
| 48 | BAFOMETTO | `bafometto.png` | 0 |
| 49 | TIFONE | `rifone.png` | 0 |
| 50 | DOMOVOY | `domovoy.png` | 0 |
| 51 | NEKOMATA | `nekomata.png` | 0 |
| 52 | BAKU | `baku.png` | 0 |
| 53 | GUAEKO | `guaeko.png` | 0 |
| 54 | SIBILLA | `sibilla.png` | 0 |
| 55 | AMMIT | `ammit.png` | 0 |
| 56 | PUKA | `puka.png` | 0 |
| 57 | GLASYABO | `glasyabo.png` | 0 |
| 58 | EL COCO | `el_coco.png` | 0 |
| 59 | MAMMON | `mammon.png` | 0 |
| 60 | ORIONE | `orione.png` | 0 |
| 61 | DULLAHAN | `dullahan.png` | 0 |

## Asset storici da non assegnare automaticamente

- `Dropbox/Pictures/Art/demonicute/layout/Ora.jpg` (1710 × 2672) è una carta ORA storica completa, verificata visivamente: 2 stelle e testo BONUS/MALUS relativo al FATO. La fonte corrente descrive ORA con 1 stella e un altro testo. Non è il filename `ora.png` richiesto nel workbook.
- `demonlords-local/assets/cards/demons_front/demon_aria.png` (1024 × 1536), verificato visivamente, contiene il serpente di ORA e un frame pixelato; non è un frame vuoto né l’illustrazione comune di tutti i Demoni Aria.
- Nella stessa cartella esistono `demon_acqua.png`, `demon_etere.png`, `demon_fuoco.png`, `demon_terra.png` e `imprevisto.png`: i filename sono generici e non offrono una mappatura certa ai 60 nomi correnti. Non sono stati importati.
- La cartella Art contiene anche fotografie e riferimenti di terzi, bozze e vecchie tavole di stampa. Non vengono scambiati per sprite ufficiali del nuovo catalogo.

## Componenti grafici originali presenti

In `esempi di carte/DEMONICUTE 2026_SFIDE/ASSETS/png` sono disponibili simboli E/A/P e stelle. In `90 X CARTE TRIBUTO/55 X ELEMENTI/ASSETS` sono presenti PNG e SVG dei cinque elementi. Le dimensioni e gli hash di questi componenti sono registrati nell’inventario; non sono illustrazioni nominali dei Demoni.

### Componenti ora pubblicati

Sono stati aperti e verificati visivamente nove PNG originali, poi copiati byte per byte in `/cards/components/`. `CARD_SYMBOLS` in `src/content/card-symbols.ts` espone i cinque elementi, E/A/P e una stella singola. Gli originali, inclusi sfondi e spaziature, non sono stati ritagliati o ritoccati.

| Campo | Sprite pubblico | Sorgente | Dimensioni |
|---|---|---|---|
| Acqua | `/cards/components/element-acqua.png` | `ACQUA.png` | 444 × 450 |
| Aria | `/cards/components/element-aria.png` | `VENTO.png` | 551 × 501 |
| Etere | `/cards/components/element-etere-20260919.png` | `ETERE.png` | 1046 × 1047 |
| Fuoco | `/cards/components/element-fuoco.png` | `FUOCO.png` | 407 × 459 |
| Terra | `/cards/components/element-terra.png` | `TERRA.png` | 428 × 427 |
| E | `/cards/components/timing-e.png` | `entrata_22062026.png` | 539 × 533 |
| A | `/cards/components/timing-a.png` | `azione_22062026.png` | 516 × 606 |
| P | `/cards/components/timing-p.png` | `passiva_22062026.png` | 479 × 504 |
| stella | `/cards/components/star.png` | `star_base.png` | 768 × 768 |

Aria usa l’asset originale `VENTO.png` per la sola presentazione del simbolo richiesta. Questo collegamento grafico non modifica il testo degli elementi nelle fonti. I simboli non rendono ufficiali dati fixture e non sostituiscono le illustrazioni dei Demoni assenti.

Il 19 settembre 2026 l’autore ha sostituito il simbolo Etere con una sfera viola e una stella dorata a sette punte. La copia pubblica usa un nome versionato per non riutilizzare l’immagine precedente conservata nella cache del browser.

Provenienza, hash e dimensioni: [manifest componenti](../src/client/public/cards/components/manifest.json). Pubblicazione riproducibile: [publish_card_symbols.py](../artifacts/sprite-audit/publish_card_symbols.py). Verificata l’identità byte per byte e gli hash di tutti i nove file pubblicati.

## Verifica e dipendenza aperta

- Verificati i 90 PNG originali contro le copie pubbliche: byte, hash e dimensioni.
- Confrontati tutti i 60 filename del workbook con i file nei tre percorsi descritti.
- Ispezionati visivamente `Ora.jpg` e `demon_aria.png`; nessuna modifica, ritaglio o generazione di immagini.
- Il collegamento dei Demoni alle illustrazioni richiede i file indicati in colonna G o una mappatura esplicita ad asset effettivamente disponibili.

Inventario riproducibile: [sprite-inventory.json](../artifacts/sprite-audit/sprite-inventory.json). Script di audit: [audit_sprites.py](../artifacts/sprite-audit/audit_sprites.py). Manifest corrente: [manifest.json](../src/client/public/cards/manifest.json).

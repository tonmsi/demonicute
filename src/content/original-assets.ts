/** Original illustrations only. Never import these references into the playable fixture catalog. */
export interface OriginalAssetVariant {
  id: string; imagePath: string; source: string; sourceFile: string;
  width: number; height: number; sha256: string; extraction: string;
  sourceCardNumber?: number;
  visualComparison?: { pdfVariantId: string; resampledMeanAbsoluteError: number; note: string };
  occurrences?: { page: number; row: number; column: number; resource: string; bboxPdfplumber: number[] }[];
}
export interface OriginalAsset {
  id: string; name: string; imagePath: string; source: string; description: string;
  status: 'reference-only'; category: string; nameStatus: string;
  printedText: string | null; printedIcon?: string; bottomSymbols?: string;
  visibleSymbol?: string; visibleValue?: number; sourceNotice?: string; sourceElementName?: string;
  disabledReason: string; ambiguity: string; variants: readonly OriginalAssetVariant[];
}
export const ORIGINAL_ASSETS_VERSION = 'original-references-4';
const RAW_ORIGINAL_ASSETS: readonly OriginalAsset[] = [
  {
    "id": "original-l-unto",
    "name": "L'unto",
    "imagePath": "/cards/source-07.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 07_L_UNTO.png",
    "description": "Manufatto · icona A. Addormenta il demone di un Magista che non ha più demoni addormentati di te. Solo riferimento: Stati addormentato e risveglio non ancora definiti nel preset.",
    "status": "reference-only",
    "category": "manufatto",
    "nameStatus": "visually-transcribed",
    "printedText": "Addormenta il demone di un Magista che non ha più demoni addormentati di te.",
    "printedIcon": "A",
    "disabledReason": "Stati addormentato e risveglio non ancora definiti nel preset.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-07",
        "imagePath": "/cards/source-07.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MANUFATTI/07_L_UNTO.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 07_L_UNTO.png",
        "width": 744,
        "height": 1039,
        "sha256": "5eaa9e0d417177f6804589ef89eff0f03b0e23bcf437194ca9e356e7b1225413",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 7,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-01",
          "resampledMeanAbsoluteError": 0.24529569892473116,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-01",
        "imagePath": "/cards/l-unto-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 1, riga 1, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "b90218b6575dfaa937466b4cec9eb53c854bd502a9fa4183e81395b5cf54655c",
        "occurrences": [
          {
            "page": 1,
            "row": 1,
            "column": 1,
            "resource": "X4",
            "bboxPdfplumber": [
              29.775,
              38.9593,
              208.3423,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-kit-goetia-del-magista",
    "name": "Kit Goetia del Magista",
    "imagePath": "/cards/source-08.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 08_KIT GOETIA DEL MAGISTA.png",
    "description": "Manufatto · icona P. Una volta per turno puoi usare qualsiasi elemento per pagare il tributo di un demone. Solo riferimento: Pagamento elementale e limiti dei manufatti da confermare.",
    "status": "reference-only",
    "category": "manufatto",
    "nameStatus": "visually-transcribed",
    "printedText": "Una volta per turno puoi usare qualsiasi elemento per pagare il tributo di un demone.",
    "printedIcon": "P",
    "disabledReason": "Pagamento elementale e limiti dei manufatti da confermare.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato. PNG/PDF: «Kit Goetia del Magista»; workbook TRIBUTI AGGIORNAMENTO SFIDE.xlsx: «kit goezia del magista». Variante nominale conservata.",
    "variants": [
      {
        "id": "source-png-08",
        "imagePath": "/cards/source-08.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MANUFATTI/08_KIT GOETIA DEL MAGISTA.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 08_KIT GOETIA DEL MAGISTA.png",
        "width": 744,
        "height": 1039,
        "sha256": "9040e6f24418692af6023162a9cd9264b515d984a5fff16a88fc29f6f085c657",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 8,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-02",
          "resampledMeanAbsoluteError": 0.2407792252550317,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-02",
        "imagePath": "/cards/kit-goetia-del-magista-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 1, riga 1, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "41355025f0a6ba2cf991a96d4ccbf6adae08c1e3682be5a87ef73f3cf1008d5b",
        "occurrences": [
          {
            "page": 1,
            "row": 1,
            "column": 3,
            "resource": "X6",
            "bboxPdfplumber": [
              387.0341,
              38.9593,
              565.6013,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-distributore-di-caramelle",
    "name": "Distributore di caramelle",
    "imagePath": "/cards/source-10.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 10_DISTRIBUTORE DI CARAMELLE.png",
    "description": "Manufatto · icona P. I demoni del Limbo richiedono un valore di tributo del loro elemento inferiore di 1 per entrare nella tua Cerchia. Solo riferimento: Pagamento elementale e interazioni dei modificatori da confermare.",
    "status": "reference-only",
    "category": "manufatto",
    "nameStatus": "visually-transcribed",
    "printedText": "I demoni del Limbo richiedono un valore di tributo del loro elemento inferiore di 1 per entrare nella tua Cerchia.",
    "printedIcon": "P",
    "disabledReason": "Pagamento elementale e interazioni dei modificatori da confermare.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-10",
        "imagePath": "/cards/source-10.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MANUFATTI/10_DISTRIBUTORE DI CARAMELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 10_DISTRIBUTORE DI CARAMELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "6d29aa16af3bdaf25913b6d4506943d87e84eec1874204b2f28f6887127085eb",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 10,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-03",
          "resampledMeanAbsoluteError": 0.24631410256410255,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-03",
        "imagePath": "/cards/distributore-di-caramelle-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 1, riga 2, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "85cace31540b2be9f01940f01d537c8739b79640f9c7e288f680460aeb6e1ace",
        "occurrences": [
          {
            "page": 1,
            "row": 2,
            "column": 2,
            "resource": "X7",
            "bboxPdfplumber": [
              208.4659,
              288.5021,
              387.0332,
              538.3463
            ]
          },
          {
            "page": 2,
            "row": 1,
            "column": 2,
            "resource": "X4",
            "bboxPdfplumber": [
              208.3431,
              38.9593,
              386.9104,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-bacchetta-magica",
    "name": "Bacchetta magica",
    "imagePath": "/cards/source-04.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · _04_BACCHETTA MAGICA.png",
    "description": "Manufatto · icona P. Tutti i demoni LV 1★ della tua Cerchia sono considerati LV 2★. Solo riferimento: Catalogo Demoni assente; interpretazione del livello e modificatori da confermare.",
    "status": "reference-only",
    "category": "manufatto",
    "nameStatus": "visually-transcribed",
    "printedText": "Tutti i demoni LV 1★ della tua Cerchia sono considerati LV 2★.",
    "printedIcon": "P",
    "disabledReason": "Catalogo Demoni assente; interpretazione del livello e modificatori da confermare.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-04",
        "imagePath": "/cards/source-04.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MANUFATTI/_04_BACCHETTA MAGICA.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · _04_BACCHETTA MAGICA.png",
        "width": 744,
        "height": 1039,
        "sha256": "36bc286c2a2300b8afe8925d10fcb7678ca01c928ad0b86cdf9d22d7d579339d",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 4,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-04",
          "resampledMeanAbsoluteError": 0.23429831816928592,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-04",
        "imagePath": "/cards/bacchetta-magica-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 1, riga 2, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "8e8a15cf1b73e0d842ba2854cb53419c3f63a878bb5b0d049c759b15e582ee75",
        "occurrences": [
          {
            "page": 1,
            "row": 2,
            "column": 1,
            "resource": "X8",
            "bboxPdfplumber": [
              29.775,
              288.5021,
              208.3423,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-necronomicon",
    "name": "Necronomicon",
    "imagePath": "/cards/source-02.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 02_NECRONOMICON.png",
    "description": "Manufatto · icona P. Non usi azioni per sostituire i tuoi demoni. Se accetti una sfida i tuoi demoni addormentati si risvegliano. Solo riferimento: Stati, risveglio e timing della carta non ancora implementati. Testo conservato integralmente; Addendum 1 aggiorna le sostituzioni durante le sfide.",
    "status": "reference-only",
    "category": "manufatto",
    "nameStatus": "visually-transcribed",
    "printedText": "Non usi azioni per sostituire i tuoi demoni. Se accetti una sfida i tuoi demoni addormentati si risvegliano.",
    "printedIcon": "P",
    "disabledReason": "Stati, risveglio e timing della carta non ancora implementati. Testo conservato integralmente; Addendum 1 aggiorna le sostituzioni durante le sfide.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-02",
        "imagePath": "/cards/source-02.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MANUFATTI/02_NECRONOMICON.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 02_NECRONOMICON.png",
        "width": 744,
        "height": 1039,
        "sha256": "7c2b7b1c8f8980a77cb64ddb93ade5fb105e9dbeceb829f7d14ac3738a6fd29b",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 2,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-05",
          "resampledMeanAbsoluteError": 0.16800558312655087,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-05",
        "imagePath": "/cards/necronomicon-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 1, riga 3, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "ed4f67e9f3c4b8daeb1704223ee346a7da5ae6345d7e073db0fd5a41f60780c1",
        "occurrences": [
          {
            "page": 1,
            "row": 3,
            "column": 3,
            "resource": "X9",
            "bboxPdfplumber": [
              387.0341,
              538.045,
              565.6013,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-abadir",
    "name": "Abadir",
    "imagePath": "/cards/source-03.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 03_ABADIR.png",
    "description": "Manufatto · icona P. Nel tuo turno, prima di svolgere azioni, se il demone Boss è coperto puoi guardarlo; se è scoperto puoi rimetterlo in fondo al mazzo e voltare il prossimo. Solo riferimento: Dipende da Boss e finestra prima delle azioni, non attivi.",
    "status": "reference-only",
    "category": "manufatto",
    "nameStatus": "visually-transcribed",
    "printedText": "Nel tuo turno, prima di svolgere azioni, se il demone Boss è coperto puoi guardarlo; se è scoperto puoi rimetterlo in fondo al mazzo e voltare il prossimo.",
    "printedIcon": "P",
    "disabledReason": "Dipende da Boss e finestra prima delle azioni, non attivi.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-03",
        "imagePath": "/cards/source-03.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MANUFATTI/03_ABADIR.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 03_ABADIR.png",
        "width": 744,
        "height": 1039,
        "sha256": "adbb1077f7dfe5103dfe460671d76408ad54d86c3a04834905b18c94c06c1514",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 3,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-06",
          "resampledMeanAbsoluteError": 0.23281982354563,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-06",
        "imagePath": "/cards/abadir-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 1, riga 3, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "eb769d17be217b98a984651fca67247a89244e50c450c8ac9207df7b3abc34c2",
        "occurrences": [
          {
            "page": 1,
            "row": 3,
            "column": 2,
            "resource": "X10",
            "bboxPdfplumber": [
              208.5069,
              538.045,
              387.0741,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-psicacogia",
    "name": "Psicacogia",
    "imagePath": "/cards/source-15.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 15_PSICACOGIA.png",
    "description": "Magia · icona P. Scarta almeno 1 [icona fiamma]: sposta un demone dal Limbo alla tua Cerchia senza pagarne il costo. Solo riferimento: Timing della P e formulazione «almeno» da confermare. Il titolo «Psicacogia» è confermato dal PNG 15_PSICACOGIA.png.",
    "status": "reference-only",
    "category": "magia",
    "nameStatus": "source-filename-and-visually-transcribed",
    "printedText": "Scarta almeno 1 [icona fiamma]: sposta un demone dal Limbo alla tua Cerchia senza pagarne il costo.",
    "printedIcon": "P",
    "disabledReason": "Timing della P e formulazione «almeno» da confermare.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-15",
        "imagePath": "/cards/source-15.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MAGIE/15_PSICACOGIA.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 15_PSICACOGIA.png",
        "width": 744,
        "height": 1039,
        "sha256": "68b15302caba151904df9c1aae6c3dc722f084512c93f5c99fbbda425e13e11a",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 15,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-07",
          "resampledMeanAbsoluteError": 0.15480079955886408,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-07",
        "imagePath": "/cards/psicacogia-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 1, riga 3, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "a6493671678e53a253e40c8ac8d808bb70701998abd96e5fb1a1cc5588a9c595",
        "occurrences": [
          {
            "page": 1,
            "row": 3,
            "column": 1,
            "resource": "X11",
            "bboxPdfplumber": [
              29.8159,
              538.045,
              208.3832,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-geomanzia",
    "name": "Geomanzia",
    "imagePath": "/cards/source-17.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 17_GEOMANZIA.png",
    "description": "Magia · icona P. Se il Boss viene sfidato ruotalo di 2 posizioni. Nessun Magista può usare Spostastelle durante questa sfida. Solo riferimento: Percorso della singola carta sospeso: timing della reazione e interazione con la risposta del Boss da verificare secondo Addendum 1.",
    "status": "reference-only",
    "category": "magia",
    "nameStatus": "visually-transcribed",
    "printedText": "Se il Boss viene sfidato ruotalo di 2 posizioni. Nessun Magista può usare Spostastelle durante questa sfida.",
    "printedIcon": "P",
    "disabledReason": "Percorso della singola carta sospeso: timing della reazione e interazione con la risposta del Boss da verificare secondo Addendum 1.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-17",
        "imagePath": "/cards/source-17.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MAGIE/17_GEOMANZIA.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 17_GEOMANZIA.png",
        "width": 744,
        "height": 1039,
        "sha256": "5e3ebd8b7532ba837914429e5cc27821ea189af7ab7c02a2bcc93e13ac589926",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 17,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-08",
          "resampledMeanAbsoluteError": 0.16656155224703612,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-08",
        "imagePath": "/cards/geomanzia-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 1, riga 2, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "c84c12b1188ec4f9107eeb365f569ccb5a32007f97906ee4d7246d594c1ed239",
        "occurrences": [
          {
            "page": 1,
            "row": 2,
            "column": 3,
            "resource": "X12",
            "bboxPdfplumber": [
              387.1569,
              288.5021,
              565.7241,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-karma-istantaneo",
    "name": "Karma istantaneo",
    "imagePath": "/cards/source-14.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 14_KARMA ISTANTANEO.png",
    "description": "Magia · icona P. Quando un Magista prova ad attivare l’effetto di un suo demone, annulla tutti gli effetti di quel demone finché non lascia quella Cerchia. Solo riferimento: Priorità delle reazioni, durata e catalogo Demoni da confermare.",
    "status": "reference-only",
    "category": "magia",
    "nameStatus": "visually-transcribed",
    "printedText": "Quando un Magista prova ad attivare l’effetto di un suo demone, annulla tutti gli effetti di quel demone finché non lascia quella Cerchia.",
    "printedIcon": "P",
    "disabledReason": "Priorità delle reazioni, durata e catalogo Demoni da confermare.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-14",
        "imagePath": "/cards/source-14.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MAGIE/14_KARMA ISTANTANEO.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 14_KARMA ISTANTANEO.png",
        "width": 744,
        "height": 1039,
        "sha256": "f520a397062565de452a37ae8b206ddeff423fec16d6990080f364a69f7700e2",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 14,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-09",
          "resampledMeanAbsoluteError": 0.1606131100082713,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-09",
        "imagePath": "/cards/karma-istantaneo-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 1, riga 1, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "3ce661204eca75fa2997d3df2c680441d983dc7b2bea34314d4d4ca6221cf459",
        "occurrences": [
          {
            "page": 1,
            "row": 1,
            "column": 2,
            "resource": "X13",
            "bboxPdfplumber": [
              208.5069,
              38.9593,
              387.0741,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-bididi-bodidi-bu",
    "name": "Bididi Bodidi Bu!",
    "imagePath": "/cards/source-11.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 11_BIDIDI BODIDI BU.png",
    "description": "Magia · icona A. Scarta almeno 3 [icona verde] per rubare una Gemma a un Magista avversario. Non puoi usare questa magia per vincere la partita. Solo riferimento: Dipendenza indiretta dalle sfide: acquisizione delle Gemme non raggiungibile nel preset.",
    "status": "reference-only",
    "category": "magia",
    "nameStatus": "visually-transcribed",
    "printedText": "Scarta almeno 3 [icona verde] per rubare una Gemma a un Magista avversario. Non puoi usare questa magia per vincere la partita.",
    "printedIcon": "A",
    "disabledReason": "Dipendenza indiretta dalle sfide: acquisizione delle Gemme non raggiungibile nel preset.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-11",
        "imagePath": "/cards/source-11.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MAGIE/11_BIDIDI BODIDI BU.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 11_BIDIDI BODIDI BU.png",
        "width": 744,
        "height": 1039,
        "sha256": "03b42d7b4772d3c8c4b24a1f3b5cabc08a9d28625e444ca3cfc1340629bfd73a",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 11,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-10",
          "resampledMeanAbsoluteError": 0.18348842018196856,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-10",
        "imagePath": "/cards/bididi-bodidi-bu-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 2, riga 1, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "a4ebbfbdea3b0868acb54f0f97c0e4c6397945cebdcb4688a3024e31d195f381",
        "occurrences": [
          {
            "page": 2,
            "row": 1,
            "column": 3,
            "resource": "X6",
            "bboxPdfplumber": [
              387.0341,
              38.9593,
              565.6013,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-pranayama",
    "name": "Pranayama",
    "imagePath": "/cards/source-12.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 12_PRANAYAMA.png",
    "description": "Magia · icona P. Se un Magista avversario sta per pescare una o più carte Tributo, rivela le prime 2: scegline 1 per te e una per lui. Solo riferimento: Reazione alla pesca: priorità, scelte e terminologia Tributo/Risorse da confermare.",
    "status": "reference-only",
    "category": "magia",
    "nameStatus": "visually-transcribed",
    "printedText": "Se un Magista avversario sta per pescare una o più carte Tributo, rivela le prime 2: scegline 1 per te e una per lui.",
    "printedIcon": "P",
    "disabledReason": "Reazione alla pesca: priorità, scelte e terminologia Tributo/Risorse da confermare.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-12",
        "imagePath": "/cards/source-12.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MAGIE/12_PRANAYAMA.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 12_PRANAYAMA.png",
        "width": 744,
        "height": 1039,
        "sha256": "75c1dfbc74db88dfaf375315313ec3e71fc80330ddc0e0973b7a95811713b032",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 12,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-11",
          "resampledMeanAbsoluteError": 0.1785756134546457,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-11",
        "imagePath": "/cards/pranayama-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 2, riga 3, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "a7284deeaa2cba5083130a8f7c80885eb64062e2052c4cafa03670e92812f4b7",
        "occurrences": [
          {
            "page": 2,
            "row": 3,
            "column": 3,
            "resource": "X7",
            "bboxPdfplumber": [
              387.1569,
              538.045,
              565.7241,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-abracadabra",
    "name": "Abracadabra",
    "imagePath": "/cards/source-13.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 13_ABRACADABRA.png",
    "description": "Magia · icona P. Scambia la tua mano con quella di un Magista a tua scelta, poi dagli una carta della tua nuova mano. Solo riferimento: Timing della P e scelta in più passaggi da confermare.",
    "status": "reference-only",
    "category": "magia",
    "nameStatus": "visually-transcribed",
    "printedText": "Scambia la tua mano con quella di un Magista a tua scelta, poi dagli una carta della tua nuova mano.",
    "printedIcon": "P",
    "disabledReason": "Timing della P e scelta in più passaggi da confermare.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-13",
        "imagePath": "/cards/source-13.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MAGIE/13_ABRACADABRA.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 13_ABRACADABRA.png",
        "width": 744,
        "height": 1039,
        "sha256": "52b4c2854b2f27cd80acf93ab1dd6d326e76d428a0c0a0d88ed6f72f02174849",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 13,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-12",
          "resampledMeanAbsoluteError": 0.1746243451888613,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-12",
        "imagePath": "/cards/abracadabra-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 2, riga 3, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "d4fc26e4d11fbe4b780c49f234a4c78632d986b7281311d8f704115e7583fa04",
        "occurrences": [
          {
            "page": 2,
            "row": 3,
            "column": 1,
            "resource": "X8",
            "bboxPdfplumber": [
              29.775,
              538.045,
              208.3423,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-illuminazione",
    "name": "Illuminazione",
    "imagePath": "/cards/source-16.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 16_ILLUMINAZIONE.png",
    "description": "Magia · icona A. Scegli un demone nella tua Cerchia: egli attiva l’abilità A o P di un altro demone in gioco fino a fine turno. Può ancora usare la sua abilità originale. Solo riferimento: Catalogo Demoni assente; copia delle abilità e timing da confermare.",
    "status": "reference-only",
    "category": "magia",
    "nameStatus": "visually-transcribed",
    "printedText": "Scegli un demone nella tua Cerchia: egli attiva l’abilità A o P di un altro demone in gioco fino a fine turno. Può ancora usare la sua abilità originale.",
    "printedIcon": "A",
    "disabledReason": "Catalogo Demoni assente; copia delle abilità e timing da confermare.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-16",
        "imagePath": "/cards/source-16.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MAGIE/16_ILLUMINAZIONE.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 16_ILLUMINAZIONE.png",
        "width": 744,
        "height": 1039,
        "sha256": "775a216c85682a652f606d20a92327e48f6ef322e99107fde5dca9cd0a381aac",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 16,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-13",
          "resampledMeanAbsoluteError": 0.16539840088227184,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-13",
        "imagePath": "/cards/illuminazione-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 2, riga 2, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "3e3828da2408d558cd6df0d3ee37927db5725ff0e93c701ee5a87ec4672e9b05",
        "occurrences": [
          {
            "page": 2,
            "row": 2,
            "column": 2,
            "resource": "X9",
            "bboxPdfplumber": [
              208.3841,
              288.5021,
              386.9513,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-1-2-3-stella",
    "name": "1,2,3... Stella!",
    "imagePath": "/cards/source-18.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 18_1,2,3... STELLA.png",
    "description": "Magia · icona P. Annulla l’attivazione di uno Spostastelle e scartalo. Solo riferimento: Risposta agli Spostastelle sospesa: priorità e catene di annullamento ancora da definire.",
    "status": "reference-only",
    "category": "magia",
    "nameStatus": "visually-transcribed",
    "printedText": "Annulla l’attivazione di uno Spostastelle e scartalo.",
    "printedIcon": "P",
    "disabledReason": "Risposta agli Spostastelle sospesa: priorità e catene di annullamento ancora da definire.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-18",
        "imagePath": "/cards/source-18.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MAGIE/18_1,2,3... STELLA.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 18_1,2,3... STELLA.png",
        "width": 744,
        "height": 1039,
        "sha256": "6418babc43a99063b42b139ca80ef12473dde357a4f93b67c71c6b8075fbe4a0",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 18,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-14",
          "resampledMeanAbsoluteError": 0.15509546457127102,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-14",
        "imagePath": "/cards/1-2-3-stella-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 2, riga 1, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "b8b0083763096fe52b71b7a57ee3a23da09df53ddc1db2b0ae6e83838828d45a",
        "occurrences": [
          {
            "page": 2,
            "row": 1,
            "column": 1,
            "resource": "X10",
            "bboxPdfplumber": [
              29.6522,
              38.9593,
              208.2195,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-specchio-nero",
    "name": "Specchio nero",
    "imagePath": "/cards/source-01.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 01_SPECCHIO NERO.png",
    "description": "Manufatto · icona P. Quando un Magista attiva l’effetto di una carta, puoi annullarlo e far scartare quella carta. Scarta lo Specchio nero. Solo riferimento: Priorità delle reazioni, finestre e annullamenti da confermare.",
    "status": "reference-only",
    "category": "manufatto",
    "nameStatus": "visually-transcribed",
    "printedText": "Quando un Magista attiva l’effetto di una carta, puoi annullarlo e far scartare quella carta. Scarta lo Specchio nero.",
    "printedIcon": "P",
    "disabledReason": "Priorità delle reazioni, finestre e annullamenti da confermare.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-01",
        "imagePath": "/cards/source-01.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MANUFATTI/01_SPECCHIO NERO.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 01_SPECCHIO NERO.png",
        "width": 744,
        "height": 1039,
        "sha256": "39c6b38d4671335422d5764e5fee08d7363c1cfe34e298388559dfda8092bf61",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 1,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-15",
          "resampledMeanAbsoluteError": 0.22565136476426798,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-15",
        "imagePath": "/cards/specchio-nero-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 2, riga 2, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "41d517c09aaba246a0c8a854e40afbff52f3b67ebd2acc0150a48a29445fcb09",
        "occurrences": [
          {
            "page": 2,
            "row": 2,
            "column": 1,
            "resource": "X11",
            "bboxPdfplumber": [
              29.775,
              288.5021,
              208.3423,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-succo-di-demone",
    "name": "Succo di demone",
    "imagePath": "/cards/source-09.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 09_SUCCO DI DEMONE.png",
    "description": "Manufatto · icona A. Pesca e rivela una carta Tributo: se si tratta di un elemento puoi risvegliare un demone addormentato. Solo riferimento: Risveglio, stato addormentato e terminologia dei mazzi da confermare.",
    "status": "reference-only",
    "category": "manufatto",
    "nameStatus": "visually-transcribed",
    "printedText": "Pesca e rivela una carta Tributo: se si tratta di un elemento puoi risvegliare un demone addormentato.",
    "printedIcon": "A",
    "disabledReason": "Risveglio, stato addormentato e terminologia dei mazzi da confermare.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-09",
        "imagePath": "/cards/source-09.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MANUFATTI/09_SUCCO DI DEMONE.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 09_SUCCO DI DEMONE.png",
        "width": 744,
        "height": 1039,
        "sha256": "4471f783e30847f92788bf9148e7ed6bad2b36fa38060a20a4cb1f057ccce733",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 9,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-16",
          "resampledMeanAbsoluteError": 0.21243796526054592,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "jpeg-succo-di-demone",
        "imagePath": "/cards/succo-di-demone-original.jpeg",
        "sourceFile": "esempi di carte/WhatsApp Image 2026-09-08 at 08.56.26.jpeg",
        "source": "WhatsApp Image 2026-09-08 at 08.56.26.jpeg",
        "width": 744,
        "height": 1039,
        "sha256": "c76e5795d0dfbc68a54683112dac36e85c70db3312a8f338671dbfd534b16de9",
        "extraction": "byte-identical copy of the supplied JPEG"
      },
      {
        "id": "pdf-candidate-16",
        "imagePath": "/cards/succo-di-demone-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 2, riga 2, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "9da0cc92e3587b851b007d7c1a0709c64f79de34a0a63cbba10b7e261f50e82b",
        "occurrences": [
          {
            "page": 2,
            "row": 2,
            "column": 3,
            "resource": "X12",
            "bboxPdfplumber": [
              387.1569,
              288.5021,
              565.7241,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-sfera-di-cristallo",
    "name": "Sfera di cristallo",
    "imagePath": "/cards/source-05.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 05_SFERA DI CRISTALLO.png",
    "description": "Manufatto · icona P. Nel tuo turno, prima di svolgere azioni, puoi guardare le prime 2 carte del mazzo Risorse e metterle nell’ordine che desideri. Solo riferimento: Finestra prima delle azioni e terminologia Risorse/Tributo da confermare.",
    "status": "reference-only",
    "category": "manufatto",
    "nameStatus": "visually-transcribed",
    "printedText": "Nel tuo turno, prima di svolgere azioni, puoi guardare le prime 2 carte del mazzo Risorse e metterle nell’ordine che desideri.",
    "printedIcon": "P",
    "disabledReason": "Finestra prima delle azioni e terminologia Risorse/Tributo da confermare.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-05",
        "imagePath": "/cards/source-05.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MANUFATTI/05_SFERA DI CRISTALLO.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 05_SFERA DI CRISTALLO.png",
        "width": 744,
        "height": 1039,
        "sha256": "f833a6ec02913397a33aca0ed900ec29ad2c0d6180c4a34437080d051b0d5453",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 5,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-17",
          "resampledMeanAbsoluteError": 0.24989488558036946,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-17",
        "imagePath": "/cards/sfera-di-cristallo-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 2, riga 3, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "023cc9c470b4ee9e70a6a12b82e041432291d14e3ad9cf8abf99dc6c1c226c72",
        "occurrences": [
          {
            "page": 2,
            "row": 3,
            "column": 2,
            "resource": "X13",
            "bboxPdfplumber": [
              208.4659,
              538.045,
              387.0332,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-richiamo-magico",
    "name": "Richiamo magico",
    "imagePath": "/cards/source-19.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 19_RICHIAMO MAGICO.png",
    "description": "Magia · icona A. Scopri il Boss se coperto, poi ruotalo di 1 posizione e porta a 3★ il LV del tuo Famiglio fino a fine turno. Solo riferimento: Famigli e Boss non attivi. Carta mista conservata senza rimuovere parti.",
    "status": "reference-only",
    "category": "magia",
    "nameStatus": "visually-transcribed",
    "printedText": "Scopri il Boss se coperto, poi ruotalo di 1 posizione e porta a 3★ il LV del tuo Famiglio fino a fine turno.",
    "printedIcon": "A",
    "disabledReason": "Famigli e Boss non attivi. Carta mista conservata senza rimuovere parti.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-19",
        "imagePath": "/cards/source-19.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MAGIE/19_RICHIAMO MAGICO.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 19_RICHIAMO MAGICO.png",
        "width": 744,
        "height": 1039,
        "sha256": "2ee4a90ccb021986f4b5e580eabcf5a2876f0bf92994b84fc520b63c6fb75392",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 19,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-18",
          "resampledMeanAbsoluteError": 0.16852598566308244,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-18",
        "imagePath": "/cards/richiamo-magico-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 3, riga 1, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "d310cd3acce0019003f8bc3a8df4c10d7e80d0a30ce7a6ab6be2e29c0d052342",
        "occurrences": [
          {
            "page": 3,
            "row": 1,
            "column": 2,
            "resource": "X4",
            "bboxPdfplumber": [
              208.425,
              38.9593,
              386.9923,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-venerare-altri",
    "name": "Venerare altri",
    "imagePath": "/cards/source-20.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 20_VENERARE ALTRI.png",
    "description": "Magia · icona P. In qualsiasi momento, durante la sfida a un Boss, mischia e copri il mazzo Boss. L’azione di gioco si conclude. Solo riferimento: Percorso della singola carta sospeso: timing della reazione e interazione con la risposta del Boss da verificare secondo Addendum 1.",
    "status": "reference-only",
    "category": "magia",
    "nameStatus": "visually-transcribed",
    "printedText": "In qualsiasi momento, durante la sfida a un Boss, mischia e copri il mazzo Boss. L’azione di gioco si conclude.",
    "printedIcon": "P",
    "disabledReason": "Percorso della singola carta sospeso: timing della reazione e interazione con la risposta del Boss da verificare secondo Addendum 1.",
    "ambiguity": "Prevalenza del PDF rispetto all’Excel non confermata; nessun effetto abilitato.",
    "variants": [
      {
        "id": "source-png-20",
        "imagePath": "/cards/source-20.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MAGIE/20_VENERARE ALTRI.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MAGIE · 20_VENERARE ALTRI.png",
        "width": 744,
        "height": 1039,
        "sha256": "5679adc87b656c77ff46d2c5cfd3e9ce4ff76ada45bafffec58fdb1a58e9c7d8",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 20,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-19",
          "resampledMeanAbsoluteError": 0.16313757926661152,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "jpeg-venerare-altri",
        "imagePath": "/cards/venerare-altri-original.jpeg",
        "sourceFile": "esempi di carte/WhatsApp Image 2026-09-08 at 08.56.51.jpeg",
        "source": "WhatsApp Image 2026-09-08 at 08.56.51.jpeg",
        "width": 744,
        "height": 1039,
        "sha256": "49542a2ec147f9574d3988a48338689480217fadb6e62a9ae147b41706186641",
        "extraction": "byte-identical copy of the supplied JPEG"
      },
      {
        "id": "pdf-candidate-19",
        "imagePath": "/cards/venerare-altri-pdf.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 3, riga 2, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "258ce1ae4b5e22f698aab6067bd1982164d327e7f39c531c4c3029283c339767",
        "occurrences": [
          {
            "page": 3,
            "row": 2,
            "column": 3,
            "resource": "X6",
            "bboxPdfplumber": [
              387.1159,
              288.5021,
              565.6832,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-amuleto-protettivo",
    "name": "Amuleto protettivo",
    "imagePath": "/cards/source-06.png",
    "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 06_AMULETO PROTETTIVO.png",
    "description": "Manufatto · icona P. I demoni della tua Cerchia non possono essere addormentati o lasciarla per effetto di demoni nella Cerchia di altri Magisti. Solo riferimento: Stati addormentato, protezione e interazioni con effetti dei Demoni non definiti nel preset; catalogo Demoni assente.",
    "status": "reference-only",
    "category": "manufatto",
    "nameStatus": "source-filename-and-visually-transcribed",
    "printedText": "I demoni della tua Cerchia non possono essere addormentati o lasciarla per effetto di demoni nella Cerchia di altri Magisti.",
    "printedIcon": "P",
    "disabledReason": "Stati addormentato, protezione e interazioni con effetti dei Demoni non definiti nel preset; catalogo Demoni assente.",
    "ambiguity": "Nuovo soggetto fornito nei PNG e presente per nome nel workbook Tributi; nessun effetto abilitato né precedenza tra fonti decisa.",
    "variants": [
      {
        "id": "source-png-06",
        "imagePath": "/cards/source-06.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/10 X MANUFATTI/06_AMULETO PROTETTIVO.png",
        "source": "DEMONICUTE 2026_SFIDE · 10 X MANUFATTI · 06_AMULETO PROTETTIVO.png",
        "width": 744,
        "height": 1039,
        "sha256": "6c14cd1f0125edad3f016350de8b285b42854dd8488bfe4fef72f199f736686f",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 6
      }
    ]
  },
  {
    "id": "original-spostastelle-p03-r1-c1",
    "name": "Spostastelle · p3 r1 c1",
    "imagePath": "/cards/source-27.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 27_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 1 posizione. Oppure: Rifiuta una sfida e pesca una carta. Simboli inferiori: 2 [simbolo viola] oppure 2 [gocce blu]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 1 posizione. Oppure: Rifiuta una sfida e pesca una carta.",
    "bottomSymbols": "2 [simbolo viola] oppure 2 [gocce blu]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-27",
        "imagePath": "/cards/source-27.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/27_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 27_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "e54fc0e869f0082cdbdb3d23e1d3a568f268e70ffd0996bec97e4ff763276b46",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 27,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-20",
          "resampledMeanAbsoluteError": 0.06580679625034463,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-20",
        "imagePath": "/cards/spostastelle-p03-r1-c1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 3, riga 1, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "2f59984a5db552e16092a2416df22ffc6726bf7d99fa942418c1e01e159bbbba",
        "occurrences": [
          {
            "page": 3,
            "row": 1,
            "column": 1,
            "resource": "X7",
            "bboxPdfplumber": [
              29.7341,
              38.9593,
              208.3013,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p03-r1-c3",
    "name": "Spostastelle · p3 r1 c3",
    "imagePath": "/cards/source-21.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 21_SPOSTASTELLE.png",
    "description": "Il Boss ruota di massimo 2 posizioni. Oppure: Rifiuta una sfida e pesca una carta. Simboli inferiori: 2 [gocce blu] oppure 2 [simbolo verde]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di massimo 2 posizioni. Oppure: Rifiuta una sfida e pesca una carta.",
    "bottomSymbols": "2 [gocce blu] oppure 2 [simbolo verde]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-21",
        "imagePath": "/cards/source-21.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/21_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 21_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "1393b9d9e2750d12e2be714a2d81b1f8341dc07884b6c00e3ede7cd88db293a3",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 21,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-21",
          "resampledMeanAbsoluteError": 0.07322684036393713,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-21",
        "imagePath": "/cards/spostastelle-p03-r1-c3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 3, riga 1, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "c4e8d07f7b36c1efb7c665e235b7769579f904b1256a020253d505d2582c2d43",
        "occurrences": [
          {
            "page": 3,
            "row": 1,
            "column": 3,
            "resource": "X8",
            "bboxPdfplumber": [
              387.1159,
              38.9593,
              565.6832,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p03-r2-c1",
    "name": "Spostastelle · p3 r2 c1",
    "imagePath": "/cards/source-22.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 22_SPOSTASTELLE.png",
    "description": "Il Boss ruota di massimo 2 posizioni. Oppure: Rifiuta una sfida e pesca una carta. Simboli inferiori: 1 [fiamma] oppure 1 [simbolo verde]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di massimo 2 posizioni. Oppure: Rifiuta una sfida e pesca una carta.",
    "bottomSymbols": "1 [fiamma] oppure 1 [simbolo verde]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-22",
        "imagePath": "/cards/source-22.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/22_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 22_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "70b3a06e40c353e786b22228a243a97e698957867330b0137c7c6f780fa958ae",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 22,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-22",
          "resampledMeanAbsoluteError": 0.07305279845602426,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-22",
        "imagePath": "/cards/spostastelle-p03-r2-c1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 3, riga 2, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "a1f27e46fe1e3fd1ff20e25bf38bad969c72eab84e9102053ce40c2fef8167be",
        "occurrences": [
          {
            "page": 3,
            "row": 2,
            "column": 1,
            "resource": "X9",
            "bboxPdfplumber": [
              29.7341,
              288.5021,
              208.3013,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p03-r2-c2",
    "name": "Spostastelle · p3 r2 c2",
    "imagePath": "/cards/source-23.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 23_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 2 posizioni. Oppure: Rifiuta una sfida e pesca una carta. Simboli inferiori: 2 [rocce marroni] oppure 2 [simbolo viola]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 2 posizioni. Oppure: Rifiuta una sfida e pesca una carta.",
    "bottomSymbols": "2 [rocce marroni] oppure 2 [simbolo viola]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-23",
        "imagePath": "/cards/source-23.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/23_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 23_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "b4ffe5e1d4651bd0aa97d00653fd0b8b642be2e82c47ae1ccf854cf8b7849d52",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 23,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-23",
          "resampledMeanAbsoluteError": 0.07008719327267715,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-23",
        "imagePath": "/cards/spostastelle-p03-r2-c2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 3, riga 2, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "b1de6bb44386b76a7b3308e9d1bea7032b8a5ae28299f4bf8eba35bd1184cda7",
        "occurrences": [
          {
            "page": 3,
            "row": 2,
            "column": 2,
            "resource": "X10",
            "bboxPdfplumber": [
              208.425,
              288.5021,
              386.9923,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p03-r3-c1",
    "name": "Spostastelle · p3 r3 c1",
    "imagePath": "/cards/source-24.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 24_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 2 posizioni. Oppure: Rifiuta una sfida e pesca una carta. Simboli inferiori: 2 [fiamma] oppure 2 [simbolo verde]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 2 posizioni. Oppure: Rifiuta una sfida e pesca una carta.",
    "bottomSymbols": "2 [fiamma] oppure 2 [simbolo verde]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-24",
        "imagePath": "/cards/source-24.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/24_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 24_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "30a6135e18d955508a5b850282b9d71aa28048ccde96d70777613a73581920c0",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 24,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-24",
          "resampledMeanAbsoluteError": 0.0700561759029501,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-24",
        "imagePath": "/cards/spostastelle-p03-r3-c1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 3, riga 3, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "64adb3864eec316c2f733ea564a5a1840227de8b301d6f34d38c80a256f07b2b",
        "occurrences": [
          {
            "page": 3,
            "row": 3,
            "column": 1,
            "resource": "X11",
            "bboxPdfplumber": [
              29.7341,
              538.045,
              208.3013,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p03-r3-c2",
    "name": "Spostastelle · p3 r3 c2",
    "imagePath": "/cards/source-25.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 25_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 2 posizioni. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta. Simboli inferiori: 2 [gocce blu]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 2 posizioni. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta.",
    "bottomSymbols": "2 [gocce blu]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-25",
        "imagePath": "/cards/source-25.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/25_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 25_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "b86015b9f09a7c6d00f59c8300080871563801ce6147430da837e52870158386",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 25,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-25",
          "resampledMeanAbsoluteError": 0.0741263440860215,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-25",
        "imagePath": "/cards/spostastelle-p03-r3-c2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 3, riga 3, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "1688f0648b9ca759c361d2c24bc867158da57beb04ef25da4af128594eef5bef",
        "occurrences": [
          {
            "page": 3,
            "row": 3,
            "column": 2,
            "resource": "X12",
            "bboxPdfplumber": [
              208.425,
              538.045,
              386.9923,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p03-r3-c3",
    "name": "Spostastelle · p3 r3 c3",
    "imagePath": "/cards/source-26.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 26_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 1 posizione. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta. Simboli inferiori: 1 [rocce marroni]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 1 posizione. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta.",
    "bottomSymbols": "1 [rocce marroni]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-26",
        "imagePath": "/cards/source-26.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/26_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 26_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "8b295c43786ea3e31ec47789654c65dcd1ab73011ee20efe20b4f8468f737dc7",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 26,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-26",
          "resampledMeanAbsoluteError": 0.06999758753791012,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-26",
        "imagePath": "/cards/spostastelle-p03-r3-c3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 3, riga 3, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "e901f5f4a472146501d7b896a9c923f3abaeb2858970b18f69f1be5617f86529",
        "occurrences": [
          {
            "page": 3,
            "row": 3,
            "column": 3,
            "resource": "X13",
            "bboxPdfplumber": [
              387.1159,
              538.045,
              565.6832,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p04-r1-c1",
    "name": "Spostastelle · p4 r1 c1",
    "imagePath": "/cards/source-28.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 28_SPOSTASTELLE.png",
    "description": "Il Boss ruota di massimo 2 posizioni in senso antiorario. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta. Simboli inferiori: 1 [simbolo verde]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di massimo 2 posizioni in senso antiorario. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta.",
    "bottomSymbols": "1 [simbolo verde]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-28",
        "imagePath": "/cards/source-28.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/28_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 28_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "8ce1c43339caaf67736295807c86101dd00d79facacdfb795a1a237482c6d22e",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 28,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-27",
          "resampledMeanAbsoluteError": 0.08032637165701682,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-27",
        "imagePath": "/cards/spostastelle-p04-r1-c1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 4, riga 1, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "0e030e95e5c771e3614828caf2d0588597706d4db948ba45e6601c2470444947",
        "occurrences": [
          {
            "page": 4,
            "row": 1,
            "column": 1,
            "resource": "X4",
            "bboxPdfplumber": [
              29.6522,
              38.9593,
              208.2195,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p04-r1-c2",
    "name": "Spostastelle · p4 r1 c2",
    "imagePath": "/cards/source-29.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 29_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 2 posizioni in senso orario. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta. Simboli inferiori: 1 [fiamma] oppure 1 [simbolo viola]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 2 posizioni in senso orario. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta.",
    "bottomSymbols": "1 [fiamma] oppure 1 [simbolo viola]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-29",
        "imagePath": "/cards/source-29.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/29_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 29_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "6f411004ba345b156ac663f9d8ee813c7b258aa52aea8566a396378c64bc67a0",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 29,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-28",
          "resampledMeanAbsoluteError": 0.07952164323132065,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-28",
        "imagePath": "/cards/spostastelle-p04-r1-c2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 4, riga 1, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "72547030ecf0e4e1fdf79cca870df7d06ba5c77aaf48789baf3a45efd02671a3",
        "occurrences": [
          {
            "page": 4,
            "row": 1,
            "column": 2,
            "resource": "X6",
            "bboxPdfplumber": [
              208.4659,
              38.9593,
              387.0332,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p04-r1-c3",
    "name": "Spostastelle · p4 r1 c3",
    "imagePath": "/cards/source-30.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 30_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 2 posizioni in senso antiorario. Oppure: Rifiuta una sfida e pesca una carta. Simboli inferiori: 2 [fiamma] oppure 2 [rocce marroni]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 2 posizioni in senso antiorario. Oppure: Rifiuta una sfida e pesca una carta.",
    "bottomSymbols": "2 [fiamma] oppure 2 [rocce marroni]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-30",
        "imagePath": "/cards/source-30.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/30_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 30_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "7483c49d5a976761ec5e922cda79b78594071a2fbf5a49c5693c8d5da70b9b9f",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 30,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-29",
          "resampledMeanAbsoluteError": 0.0719223876481941,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-29",
        "imagePath": "/cards/spostastelle-p04-r1-c3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 4, riga 1, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "0f0ef1366d545fe26f4846d512af37183c4a621a04e1cd6d7ee282fc58de7eb4",
        "occurrences": [
          {
            "page": 4,
            "row": 1,
            "column": 3,
            "resource": "X7",
            "bboxPdfplumber": [
              387.1569,
              38.9593,
              565.7241,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p04-r3-c3",
    "name": "Spostastelle · p4 r3 c3",
    "imagePath": "/cards/source-31.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 31_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 2 posizioni in senso orario. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta. Simboli inferiori: 2 [simbolo viola]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 2 posizioni in senso orario. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta.",
    "bottomSymbols": "2 [simbolo viola]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-31",
        "imagePath": "/cards/source-31.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/31_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 31_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "230d682170b1054fdfc0aba5027f8ec8101a64342a66503a59b96b46885afccc",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 31,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-30",
          "resampledMeanAbsoluteError": 0.07226530190239867,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-30",
        "imagePath": "/cards/spostastelle-p04-r3-c3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 4, riga 3, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "47f6e15a1d4ab5d7b1dd4fcd911f88cbef6f3fcfb31d65186b56ddadec8675b3",
        "occurrences": [
          {
            "page": 4,
            "row": 3,
            "column": 3,
            "resource": "X8",
            "bboxPdfplumber": [
              387.1569,
              538.045,
              565.7241,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p04-r3-c2",
    "name": "Spostastelle · p4 r3 c2",
    "imagePath": "/cards/source-32.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 32_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 1 posizione in senso antiorario. Oppure: Rifiuta una sfida e pesca una carta. Simboli inferiori: 1 [gocce blu]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 1 posizione in senso antiorario. Oppure: Rifiuta una sfida e pesca una carta.",
    "bottomSymbols": "1 [gocce blu]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-32",
        "imagePath": "/cards/source-32.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/32_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 32_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "90519dc9172e9ff76866d5b4f9644671b57243a0c44592cca7bec01cfecc88f9",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 32,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-32",
          "resampledMeanAbsoluteError": 0.061960642404190795,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-32",
        "imagePath": "/cards/spostastelle-p04-r3-c2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 4, riga 3, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "b61cfda8108bb3012b06b2b160a42f6c18665e2e1f69fdc7bd7e88abe754eae0",
        "occurrences": [
          {
            "page": 4,
            "row": 3,
            "column": 2,
            "resource": "X10",
            "bboxPdfplumber": [
              208.4659,
              538.045,
              387.0332,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p04-r2-c2",
    "name": "Spostastelle · p4 r2 c2",
    "imagePath": "/cards/source-33.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 33_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 1 posizione in senso antiorario. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta. Simboli inferiori: 1 [rocce marroni]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 1 posizione in senso antiorario. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta.",
    "bottomSymbols": "1 [rocce marroni]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-33",
        "imagePath": "/cards/source-33.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/33_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 33_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "858a5cdcce346f56b51b81d3de42c7fb5ec236fa7524a9f405b3a1b995b45de6",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 33,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-33",
          "resampledMeanAbsoluteError": 0.07147435897435897,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-33",
        "imagePath": "/cards/spostastelle-p04-r2-c2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 4, riga 2, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "5fdd32acd6a72ec88e2fe4eee34db26e9156b89bce15a67b8335ee9aef97677f",
        "occurrences": [
          {
            "page": 4,
            "row": 2,
            "column": 2,
            "resource": "X11",
            "bboxPdfplumber": [
              208.3431,
              288.5021,
              386.9104,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p04-r2-c1",
    "name": "Spostastelle · p4 r2 c1",
    "imagePath": "/cards/source-34.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 34_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 1 posizione in senso orario. Oppure: Rifiuta una sfida e pesca una carta. Simboli inferiori: 1 [simbolo verde]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 1 posizione in senso orario. Oppure: Rifiuta una sfida e pesca una carta.",
    "bottomSymbols": "1 [simbolo verde]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-34",
        "imagePath": "/cards/source-34.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/34_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 34_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "c2dd920e2c9e7bd8ee683ee932e2890cd0215d69b25fbc07f6eeb9b88c7e7feb",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 34,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-34",
          "resampledMeanAbsoluteError": 0.06411807278742762,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-34",
        "imagePath": "/cards/spostastelle-p04-r2-c1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 4, riga 2, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "34ddf3489bacda26f939dc3f7bc361e123e23eefaaffb172e34cdb95d5c36b31",
        "occurrences": [
          {
            "page": 4,
            "row": 2,
            "column": 1,
            "resource": "X12",
            "bboxPdfplumber": [
              29.7341,
              288.5021,
              208.3013,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-spostastelle-p04-r3-c1",
    "name": "Spostastelle · p4 r3 c1",
    "imagePath": "/cards/source-35.png",
    "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 35_SPOSTASTELLE.png",
    "description": "Il Boss ruota di 1 posizione in senso orario. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta. Simboli inferiori: 1 [fiamma] oppure 1 [rocce marroni]. Variante originale di riferimento. Addendum 1 distingue rotazione e rifiuto/deviazione; verificare testo e finestra di questa variante.",
    "status": "reference-only",
    "category": "spostastelle",
    "nameStatus": "title-with-source-location",
    "printedText": "Il Boss ruota di 1 posizione in senso orario. Oppure: Rifiuta una sfida o indirizzala verso un altro Magista. Pesca una carta.",
    "bottomSymbols": "1 [fiamma] oppure 1 [rocce marroni]",
    "disabledReason": "La singola variante richiede trascrizione dei modificatori e verifica delle finestre legali. Le sfide di prova usano carte TEST separate.",
    "ambiguity": "Le varianti differiscono per rotazione, opzione alternativa o simboli. Non sono un denominatore ufficiale di tipi.",
    "variants": [
      {
        "id": "source-png-35",
        "imagePath": "/cards/source-35.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/15 X SPOSTASTELLE/35_SPOSTASTELLE.png",
        "source": "DEMONICUTE 2026_SFIDE · 15 X SPOSTASTELLE · 35_SPOSTASTELLE.png",
        "width": 744,
        "height": 1039,
        "sha256": "5d9ccea72d730c8ce294692514d182d53aa5133b1de87e90be17f960e4faeea1",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 35,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-35",
          "resampledMeanAbsoluteError": 0.07871002205679624,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-35",
        "imagePath": "/cards/spostastelle-p04-r3-c1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 4, riga 3, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "999a90f4a719c3c16c7a078e7eac5b98a162358299cd7514672fbe90e9c3c73a",
        "occurrences": [
          {
            "page": 4,
            "row": 3,
            "column": 1,
            "resource": "X13",
            "bboxPdfplumber": [
              29.775,
              538.045,
              208.3423,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ]
  },
  {
    "id": "original-tributo-rocce-marroni-2",
    "name": "Tributo · Terra · 2",
    "imagePath": "/cards/source-36.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 36_TERRA2.png",
    "description": "Nome elemento dal filename: Terra; valore visibile 2. 1 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "rocce marroni",
    "visibleValue": 2,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-36",
        "imagePath": "/cards/source-36.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/36_TERRA2.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 36_TERRA2.png",
        "width": 744,
        "height": 1039,
        "sha256": "37f8dfce92271ed1162318f626c2e83994e3b72a2508e6dd52c7e529ef79d3e2",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 36,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-31",
          "resampledMeanAbsoluteError": 0.029430314309346572,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-31",
        "imagePath": "/cards/tributo-rocce-marroni-2-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 4, riga 2, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "6b0e51ee9f373c50231c605d98bbd044655e01025566fc652a8cca0d9da33c17",
        "occurrences": [
          {
            "page": 4,
            "row": 2,
            "column": 3,
            "resource": "X9",
            "bboxPdfplumber": [
              387.1569,
              288.5021,
              565.7241,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Terra"
  },
  {
    "id": "original-tributo-rocce-marroni-3",
    "name": "Tributo · Terra · 3",
    "imagePath": "/cards/source-37.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 37_TERRA3.png",
    "description": "Nome elemento dal filename: Terra; valore visibile 3. 4 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "rocce marroni",
    "visibleValue": 3,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-37",
        "imagePath": "/cards/source-37.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/37_TERRA3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 37_TERRA3.png",
        "width": 744,
        "height": 1039,
        "sha256": "dae32ba7e046f4f1d2226dfcf02cc364db72d2c8c796e773641586e2f6bf3439",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 37,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-37",
          "resampledMeanAbsoluteError": 0.040705128205128206,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-38",
        "imagePath": "/cards/source-38.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/38_TERRA3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 38_TERRA3.png",
        "width": 744,
        "height": 1039,
        "sha256": "f47bbedbeef2668dc6922b65e37a60b081c4b120166f9a84126c0116d0b47baf",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 38,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-38",
          "resampledMeanAbsoluteError": 0.040879170113041076,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-39",
        "imagePath": "/cards/source-39.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/39_TERRA3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 39_TERRA3.png",
        "width": 744,
        "height": 1039,
        "sha256": "d95b625cf019195dd8bafbd8c34736d6cffee6a5eede9d4fb9d26253e87bfd20",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 39,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-39",
          "resampledMeanAbsoluteError": 0.03961090432864626,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-40",
        "imagePath": "/cards/source-40.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/40_TERRA3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 40_TERRA3.png",
        "width": 744,
        "height": 1039,
        "sha256": "df8e4708dd8309be70c8b5dd892a8c86d78757ecc7de198b52590952037a3c38",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 40,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-40",
          "resampledMeanAbsoluteError": 0.03937310449407224,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-37",
        "imagePath": "/cards/tributo-rocce-marroni-3-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 5, riga 1, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "159f878f6a5b951c69842fbb67212bfb944b74e0c7edebd5b8c63c8c5fc62156",
        "occurrences": [
          {
            "page": 5,
            "row": 1,
            "column": 3,
            "resource": "X6",
            "bboxPdfplumber": [
              387.1569,
              38.9593,
              565.7241,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-38",
        "imagePath": "/cards/tributo-rocce-marroni-3-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 5, riga 1, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "b9046936ed0c2497bba9cc1ca702be1871900674eb2f72b8e8f2aaf5acd6b8d2",
        "occurrences": [
          {
            "page": 5,
            "row": 1,
            "column": 2,
            "resource": "X7",
            "bboxPdfplumber": [
              208.4659,
              38.9593,
              387.0332,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-39",
        "imagePath": "/cards/tributo-rocce-marroni-3-variant-3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 5, riga 2, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "95d33172139ee98f49e958ee286451560ade3ce8ac1a04222fdbf64a732b103a",
        "occurrences": [
          {
            "page": 5,
            "row": 2,
            "column": 1,
            "resource": "X8",
            "bboxPdfplumber": [
              29.775,
              288.5021,
              208.3423,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-40",
        "imagePath": "/cards/tributo-rocce-marroni-3-variant-4.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 5, riga 2, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "76a4db675a31394e1cf4b8f50de42d6ac071b6881061ecbb0b7ab52b83450edc",
        "occurrences": [
          {
            "page": 5,
            "row": 2,
            "column": 2,
            "resource": "X9",
            "bboxPdfplumber": [
              208.4659,
              288.5021,
              387.0332,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Terra"
  },
  {
    "id": "original-tributo-rocce-marroni-4",
    "name": "Tributo · Terra · 4",
    "imagePath": "/cards/source-41.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 41_TERRA4.png",
    "description": "Nome elemento dal filename: Terra; valore visibile 4. 3 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "rocce marroni",
    "visibleValue": 4,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-41",
        "imagePath": "/cards/source-41.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/41_TERRA4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 41_TERRA4.png",
        "width": 744,
        "height": 1039,
        "sha256": "2bb796375059197bddc3f3d5f809456224d486c587b3c545e5c7fb36a7aa6001",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 41,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-36",
          "resampledMeanAbsoluteError": 0.04792528260270196,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-42",
        "imagePath": "/cards/source-42.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/42_TERRA4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 42_TERRA4.png",
        "width": 744,
        "height": 1039,
        "sha256": "498265b4910f78b85a28e963b5315ca920266a5754ea821a9b00da93027d3d4a",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 42,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-42",
          "resampledMeanAbsoluteError": 0.048542183622828784,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-43",
        "imagePath": "/cards/source-43.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/43_TERRA4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 43_TERRA4.png",
        "width": 744,
        "height": 1039,
        "sha256": "0c4167c6c500bef18db4fcb1e3a4c8680873b7b3c9aefe1e3a8ed4b07855f749",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 43,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-43",
          "resampledMeanAbsoluteError": 0.04856975461814172,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-36",
        "imagePath": "/cards/tributo-rocce-marroni-4-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 5, riga 1, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "47d56203cdc3a8983cc183fe0dea5b94f21ac89a5d5b1658e4fc653d60a0ff60",
        "occurrences": [
          {
            "page": 5,
            "row": 1,
            "column": 1,
            "resource": "X4",
            "bboxPdfplumber": [
              29.7341,
              38.9593,
              208.3013,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-42",
        "imagePath": "/cards/tributo-rocce-marroni-4-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 5, riga 3, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "e53572945e6c63c5d52be0b073228f1f6400a7a7fe17a82708ed684a77701634",
        "occurrences": [
          {
            "page": 5,
            "row": 3,
            "column": 3,
            "resource": "X11",
            "bboxPdfplumber": [
              387.1569,
              538.045,
              565.7241,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-43",
        "imagePath": "/cards/tributo-rocce-marroni-4-variant-3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 5, riga 3, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "fbee36afda87576ee825ac484c81a0934e14cbffdf6eb0a305939cf4680d6288",
        "occurrences": [
          {
            "page": 5,
            "row": 3,
            "column": 2,
            "resource": "X12",
            "bboxPdfplumber": [
              208.4659,
              538.045,
              387.0332,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Terra"
  },
  {
    "id": "original-tributo-rocce-marroni-5",
    "name": "Tributo · Terra · 5",
    "imagePath": "/cards/source-44.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 44_TERRA5.png",
    "description": "Nome elemento dal filename: Terra; valore visibile 5. 2 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "rocce marroni",
    "visibleValue": 5,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-44",
        "imagePath": "/cards/source-44.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/44_TERRA5.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 44_TERRA5.png",
        "width": 744,
        "height": 1039,
        "sha256": "3aaa3e770a5f123edee6622c5a4daf75563e78528cf3644d3536f2e33090f68b",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 44,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-44",
          "resampledMeanAbsoluteError": 0.055357389026743864,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-45",
        "imagePath": "/cards/source-45.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/45_TERRA5.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 45_TERRA5.png",
        "width": 744,
        "height": 1039,
        "sha256": "eb24bedef6d7657d9c6219efcd0f5d5ddc6c982a68a7f2691af1f9f93f7b7c0f",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 45,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-41",
          "resampledMeanAbsoluteError": 0.05529707747449683,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-41",
        "imagePath": "/cards/tributo-rocce-marroni-5-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 5, riga 2, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "055c563b5241437226a2f26dfc25d4a720463b2f3a3dd94c7ee5e53b8f019286",
        "occurrences": [
          {
            "page": 5,
            "row": 2,
            "column": 3,
            "resource": "X10",
            "bboxPdfplumber": [
              387.1569,
              288.5021,
              565.7241,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-44",
        "imagePath": "/cards/tributo-rocce-marroni-5-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 5, riga 3, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "18d6d551a5f91817b4a9b1d6c17b4b8bedc8b020ca19dec83e8451e80f591293",
        "occurrences": [
          {
            "page": 5,
            "row": 3,
            "column": 1,
            "resource": "X13",
            "bboxPdfplumber": [
              29.775,
              538.045,
              208.3423,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Terra"
  },
  {
    "id": "original-tributo-rocce-marroni-6",
    "name": "Tributo · Terra · 6",
    "imagePath": "/cards/source-46.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 46_TERRA6.png",
    "description": "Nome elemento dal filename: Terra; valore visibile 6. 1 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "rocce marroni",
    "visibleValue": 6,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-46",
        "imagePath": "/cards/source-46.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/46_TERRA6.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 46_TERRA6.png",
        "width": 744,
        "height": 1039,
        "sha256": "f0ac0a1a9507d492243746b0f4f0865213cf1738b604de4d639a82d22756e436",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 46,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-46",
          "resampledMeanAbsoluteError": 0.06694409980700304,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-46",
        "imagePath": "/cards/tributo-rocce-marroni-6-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 6, riga 1, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "32e14b27146d1ebc9a2a754f0b5237d7ab8064c81493d6081c46860d21f8c32e",
        "occurrences": [
          {
            "page": 6,
            "row": 1,
            "column": 2,
            "resource": "X6",
            "bboxPdfplumber": [
              208.3841,
              38.9593,
              386.9513,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Terra"
  },
  {
    "id": "original-tributo-simbolo-verde-2",
    "name": "Tributo · Vento · 2",
    "imagePath": "/cards/source-47.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 47_VENTO2.png",
    "description": "Nome elemento dal filename: Vento; valore visibile 2. 1 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "simbolo verde",
    "visibleValue": 2,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente. La fonte PNG usa VENTO mentre il GDD usa Aria: corrispondenza terminologica da confermare.",
    "variants": [
      {
        "id": "source-png-47",
        "imagePath": "/cards/source-47.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/47_VENTO2.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 47_VENTO2.png",
        "width": 744,
        "height": 1039,
        "sha256": "74a6638a5ff5a5a117b9fe15e006a17963f22007772ec3b873afe6261bb55561",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 47,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-47",
          "resampledMeanAbsoluteError": 0.03751723187207058,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-47",
        "imagePath": "/cards/tributo-simbolo-verde-2-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 6, riga 1, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "97ce6c20cab82cf5dd1d17666453bff68a3e674f6f8c3316b4ec7bc6eb7cda28",
        "occurrences": [
          {
            "page": 6,
            "row": 1,
            "column": 3,
            "resource": "X7",
            "bboxPdfplumber": [
              387.1569,
              38.9593,
              565.7241,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Vento"
  },
  {
    "id": "original-tributo-simbolo-verde-3",
    "name": "Tributo · Vento · 3",
    "imagePath": "/cards/source-48.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 48_VENTO3.png",
    "description": "Nome elemento dal filename: Vento; valore visibile 3. 4 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "simbolo verde",
    "visibleValue": 3,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente. La fonte PNG usa VENTO mentre il GDD usa Aria: corrispondenza terminologica da confermare.",
    "variants": [
      {
        "id": "source-png-48",
        "imagePath": "/cards/source-48.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/48_VENTO3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 48_VENTO3.png",
        "width": 744,
        "height": 1039,
        "sha256": "3de7c4ef7de4a4756c38dee81c1423ecad3b8c90e4a857b162eec687c9e44d1d",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 48,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-48",
          "resampledMeanAbsoluteError": 0.05107871519161842,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-49",
        "imagePath": "/cards/source-49.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/49_VENTO3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 49_VENTO3.png",
        "width": 744,
        "height": 1039,
        "sha256": "43b60022d3d0e946bca3bcdb55c35a33a7052e4e3e0415a78277058e795c8ae3",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 49,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-49",
          "resampledMeanAbsoluteError": 0.050344637441411634,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-50",
        "imagePath": "/cards/source-50.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/50_VENTO3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 50_VENTO3.png",
        "width": 744,
        "height": 1039,
        "sha256": "8f25e980b875705e571d82b99c789a90572ea8d467ff8f060fcc66f39ec857e4",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 50,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-45",
          "resampledMeanAbsoluteError": 0.04935897435897436,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-51",
        "imagePath": "/cards/source-51.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/51_VENTO3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 51_VENTO3.png",
        "width": 744,
        "height": 1039,
        "sha256": "69a3fa371482ac291d592285b47dc81138ba3679aa74d3dab4372c5c9524b8d1",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 51,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-51",
          "resampledMeanAbsoluteError": 0.050062034739454093,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-45",
        "imagePath": "/cards/tributo-simbolo-verde-3-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 6, riga 1, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "9a86d8913e5d7c59b351d7e43ef285844c9d419fff6c913bbd4225c8ff2fdab9",
        "occurrences": [
          {
            "page": 6,
            "row": 1,
            "column": 1,
            "resource": "X4",
            "bboxPdfplumber": [
              29.775,
              38.9593,
              208.3423,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-48",
        "imagePath": "/cards/tributo-simbolo-verde-3-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 6, riga 3, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "01852046a6b0473e2224e539f6221ac2c40aa4b6b560022d4b54d484fbac150d",
        "occurrences": [
          {
            "page": 6,
            "row": 3,
            "column": 3,
            "resource": "X8",
            "bboxPdfplumber": [
              387.1569,
              538.045,
              565.7241,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-49",
        "imagePath": "/cards/tributo-simbolo-verde-3-variant-3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 6, riga 3, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "353fb627e2368a9c3aa2a84ea593b6c2c3f4201774787db939a4f5bf474e6a98",
        "occurrences": [
          {
            "page": 6,
            "row": 3,
            "column": 2,
            "resource": "X9",
            "bboxPdfplumber": [
              208.4659,
              538.045,
              387.0332,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-51",
        "imagePath": "/cards/tributo-simbolo-verde-3-variant-4.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 6, riga 2, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "c59353ee0d6c93c443b1fd2e87d8f4dcfdf41fddba7491b6c4001337e3992659",
        "occurrences": [
          {
            "page": 6,
            "row": 2,
            "column": 1,
            "resource": "X11",
            "bboxPdfplumber": [
              29.7341,
              288.5021,
              208.3013,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Vento"
  },
  {
    "id": "original-tributo-simbolo-verde-4",
    "name": "Tributo · Vento · 4",
    "imagePath": "/cards/source-52.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 52_VENTO4.png",
    "description": "Nome elemento dal filename: Vento; valore visibile 4. 3 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "simbolo verde",
    "visibleValue": 4,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente. La fonte PNG usa VENTO mentre il GDD usa Aria: corrispondenza terminologica da confermare.",
    "variants": [
      {
        "id": "source-png-52",
        "imagePath": "/cards/source-52.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/52_VENTO4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 52_VENTO4.png",
        "width": 744,
        "height": 1039,
        "sha256": "99e03abbfcf8ff6d033b01ba770ae6b2051f1324c0f660bc39e41721ef9d73b9",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 52,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-52",
          "resampledMeanAbsoluteError": 0.06265164047422112,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-53",
        "imagePath": "/cards/source-53.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/53_VENTO4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 53_VENTO4.png",
        "width": 744,
        "height": 1039,
        "sha256": "43ae43c72caaebe5a435d0f285c712defef0db5ee28d8adb14ffb7ed04231b8a",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 53,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-53",
          "resampledMeanAbsoluteError": 0.06213640749931073,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-54",
        "imagePath": "/cards/source-54.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/54_VENTO4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 54_VENTO4.png",
        "width": 744,
        "height": 1039,
        "sha256": "87b471d6aa0747a6f2b9b2d9723203fa2c3bf61438e33aaf20e4d3c1e9a42380",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 54,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-50",
          "resampledMeanAbsoluteError": 0.06402502067824649,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-50",
        "imagePath": "/cards/tributo-simbolo-verde-4-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 6, riga 3, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "efb02eb8cb7fac1b65b9de4fdb8f43a6044014114635ba39b27ac437aa6b3932",
        "occurrences": [
          {
            "page": 6,
            "row": 3,
            "column": 1,
            "resource": "X10",
            "bboxPdfplumber": [
              29.775,
              538.045,
              208.3423,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-52",
        "imagePath": "/cards/tributo-simbolo-verde-4-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 6, riga 2, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "dd99ae1c5cf8416b0147420180052f5bfff7d0d6a7a829e9b2106ace480dda12",
        "occurrences": [
          {
            "page": 6,
            "row": 2,
            "column": 2,
            "resource": "X12",
            "bboxPdfplumber": [
              208.425,
              288.5021,
              386.9923,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-53",
        "imagePath": "/cards/tributo-simbolo-verde-4-variant-3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 6, riga 2, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "2523d188f0d44828b7e54d959597c5f8a7f5a7cfd428eb113e5f6016aeed30a5",
        "occurrences": [
          {
            "page": 6,
            "row": 2,
            "column": 3,
            "resource": "X13",
            "bboxPdfplumber": [
              387.075,
              288.5021,
              565.6423,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Vento"
  },
  {
    "id": "original-tributo-simbolo-verde-5",
    "name": "Tributo · Vento · 5",
    "imagePath": "/cards/source-55.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 55_VENTO5.png",
    "description": "Nome elemento dal filename: Vento; valore visibile 5. 2 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "simbolo verde",
    "visibleValue": 5,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente. La fonte PNG usa VENTO mentre il GDD usa Aria: corrispondenza terminologica da confermare.",
    "variants": [
      {
        "id": "source-png-55",
        "imagePath": "/cards/source-55.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/55_VENTO5.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 55_VENTO5.png",
        "width": 744,
        "height": 1039,
        "sha256": "2efc6cee7e11e4fac71cd6e82b194f29c5ac1f1ced5572750589419f3e83bb63",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 55,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-55",
          "resampledMeanAbsoluteError": 0.07399710504549213,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-56",
        "imagePath": "/cards/source-56.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/56_VENTO5.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 56_VENTO5.png",
        "width": 744,
        "height": 1039,
        "sha256": "9e25551a52975e2894006dc02ae2f71c11fa57c142139f9d880dbbd2d81175c0",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 56,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-56",
          "resampledMeanAbsoluteError": 0.07384718775847808,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-55",
        "imagePath": "/cards/tributo-simbolo-verde-5-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 7, riga 1, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "83b16f8d4890ed78ce57b6c040c29397e846cde51acc8cf0d550182687337c93",
        "occurrences": [
          {
            "page": 7,
            "row": 1,
            "column": 2,
            "resource": "X6",
            "bboxPdfplumber": [
              208.4659,
              38.9593,
              387.0332,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-56",
        "imagePath": "/cards/tributo-simbolo-verde-5-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 7, riga 1, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "cbcc8558571bfe57e08e3c4022eaee8616902a5314aa1badbb4ac7b139c2a65f",
        "occurrences": [
          {
            "page": 7,
            "row": 1,
            "column": 3,
            "resource": "X7",
            "bboxPdfplumber": [
              387.0341,
              38.9593,
              565.6013,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Vento"
  },
  {
    "id": "original-tributo-simbolo-verde-6",
    "name": "Tributo · Vento · 6",
    "imagePath": "/cards/source-57.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 57_VENTO6.png",
    "description": "Nome elemento dal filename: Vento; valore visibile 6. 1 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "simbolo verde",
    "visibleValue": 6,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente. La fonte PNG usa VENTO mentre il GDD usa Aria: corrispondenza terminologica da confermare.",
    "variants": [
      {
        "id": "source-png-57",
        "imagePath": "/cards/source-57.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/57_VENTO6.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 57_VENTO6.png",
        "width": 744,
        "height": 1039,
        "sha256": "d92bb5c7da9942aa0f420f0a3b49e7ec14ebefb786be5dea962c8f9a94108661",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 57,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-57",
          "resampledMeanAbsoluteError": 0.08729666390956714,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-57",
        "imagePath": "/cards/tributo-simbolo-verde-6-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 7, riga 3, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "ce8b77b54e7be98274ab7fe8933e7a102b276e2b3484c440e469f21deb5a8284",
        "occurrences": [
          {
            "page": 7,
            "row": 3,
            "column": 3,
            "resource": "X8",
            "bboxPdfplumber": [
              387.075,
              538.7953,
              565.6423,
              788.6394
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Vento"
  },
  {
    "id": "original-tributo-gocce-blu-2",
    "name": "Tributo · Acqua · 2",
    "imagePath": "/cards/source-58.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 58_ACQUA2.png",
    "description": "Nome elemento dal filename: Acqua; valore visibile 2. 1 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "gocce blu",
    "visibleValue": 2,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-58",
        "imagePath": "/cards/source-58.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/58_ACQUA2.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 58_ACQUA2.png",
        "width": 744,
        "height": 1039,
        "sha256": "379fc1e573d16502113110be2455cb1369d017ac47fa49d719f60b69d4706d62",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 58,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-58",
          "resampledMeanAbsoluteError": 0.033453956437827406,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-58",
        "imagePath": "/cards/tributo-gocce-blu-2-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 7, riga 3, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "9f6b49fa6f66abda1022a2e9303c73828856a4b7e5228061ed0324a0f3c68f6f",
        "occurrences": [
          {
            "page": 7,
            "row": 3,
            "column": 1,
            "resource": "X9",
            "bboxPdfplumber": [
              29.775,
              538.7953,
              208.3423,
              788.6394
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Acqua"
  },
  {
    "id": "original-tributo-gocce-blu-3",
    "name": "Tributo · Acqua · 3",
    "imagePath": "/cards/source-59.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 59_ACQUA3.png",
    "description": "Nome elemento dal filename: Acqua; valore visibile 3. 4 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "gocce blu",
    "visibleValue": 3,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-59",
        "imagePath": "/cards/source-59.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/59_ACQUA3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 59_ACQUA3.png",
        "width": 744,
        "height": 1039,
        "sha256": "bceeff338dc7b066d7cdb2373908278825d1609946a1a1e1e7eaa7dfb0fbcc20",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 59,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-54",
          "resampledMeanAbsoluteError": 0.04544561621174525,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-60",
        "imagePath": "/cards/source-60.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/60_ACQUA3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 60_ACQUA3.png",
        "width": 744,
        "height": 1039,
        "sha256": "0e9bcdd3c73b22d5ecc230dd7e4e32aa42697aaff5c4098200fb5840670d27b1",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 60,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-59",
          "resampledMeanAbsoluteError": 0.043555279845602424,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-61",
        "imagePath": "/cards/source-61.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/61_ACQUA3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 61_ACQUA3.png",
        "width": 744,
        "height": 1039,
        "sha256": "fd6accea00b70079f6bda0ec7385d4b3536f11cbfc6321e8cba48a2845ac42ff",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 61,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-60",
          "resampledMeanAbsoluteError": 0.042959057071960294,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-62",
        "imagePath": "/cards/source-62.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/62_ACQUA3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 62_ACQUA3.png",
        "width": 744,
        "height": 1039,
        "sha256": "0ab5af0793c59b3af0c4d1166336952d4be0fff16a6319014904c4fe853e2b0b",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 62,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-61",
          "resampledMeanAbsoluteError": 0.04373793768955059,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-54",
        "imagePath": "/cards/tributo-gocce-blu-3-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 7, riga 1, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "83971f1f7562e896be0e1bc97733f0e2284d9b3a284854f5f647bcb4ef7d09ca",
        "occurrences": [
          {
            "page": 7,
            "row": 1,
            "column": 1,
            "resource": "X4",
            "bboxPdfplumber": [
              29.6522,
              38.9593,
              208.2195,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-59",
        "imagePath": "/cards/tributo-gocce-blu-3-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 7, riga 3, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "a40286ac5f5a7537b46fd54c525814e391d9ae1c13167825edd35bcbff2c9b6a",
        "occurrences": [
          {
            "page": 7,
            "row": 3,
            "column": 2,
            "resource": "X10",
            "bboxPdfplumber": [
              208.3431,
              538.7953,
              386.9104,
              788.6394
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-60",
        "imagePath": "/cards/tributo-gocce-blu-3-variant-3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 7, riga 2, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "15d3b62deab067e9cd772be447a4e0c4d24853b2fdedd60f149bb1ef82bdb951",
        "occurrences": [
          {
            "page": 7,
            "row": 2,
            "column": 1,
            "resource": "X11",
            "bboxPdfplumber": [
              29.6522,
              288.5021,
              208.2195,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-61",
        "imagePath": "/cards/tributo-gocce-blu-3-variant-4.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 7, riga 2, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "60d02724ad9491e545ba3773876980b123059d25b3d2f8d934c2b42635c5465e",
        "occurrences": [
          {
            "page": 7,
            "row": 2,
            "column": 2,
            "resource": "X12",
            "bboxPdfplumber": [
              208.3431,
              288.5021,
              386.9104,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Acqua"
  },
  {
    "id": "original-tributo-gocce-blu-4",
    "name": "Tributo · Acqua · 4",
    "imagePath": "/cards/source-63.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 63_ACQUA4.png",
    "description": "Nome elemento dal filename: Acqua; valore visibile 4. 3 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "gocce blu",
    "visibleValue": 4,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-63",
        "imagePath": "/cards/source-63.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/63_ACQUA4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 63_ACQUA4.png",
        "width": 744,
        "height": 1039,
        "sha256": "2e35b8c344eb568282213a82be6358efaadfeb5aaa32471e43641cf8144aaf80",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 63,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-62",
          "resampledMeanAbsoluteError": 0.05358250620347394,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-64",
        "imagePath": "/cards/source-64.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/64_ACQUA4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 64_ACQUA4.png",
        "width": 744,
        "height": 1039,
        "sha256": "5432507cdf2fa1ba592af16362dee59ef779070ca02b96dd82cac3c49ed69f39",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 64,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-63",
          "resampledMeanAbsoluteError": 0.05309312103666943,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-65",
        "imagePath": "/cards/source-65.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/65_ACQUA4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 65_ACQUA4.png",
        "width": 744,
        "height": 1039,
        "sha256": "e94445c91e4ea94da535bba84e2e3f5f71cde0ba7c91a7dc4c111b7cbfe0696e",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 65,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-64",
          "resampledMeanAbsoluteError": 0.053878894403087955,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-62",
        "imagePath": "/cards/tributo-gocce-blu-4-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 7, riga 2, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "9fc850a8588509f5ad23a4ffb24230c2ec0cf1ffd33f37eebccd55da49ac5263",
        "occurrences": [
          {
            "page": 7,
            "row": 2,
            "column": 3,
            "resource": "X13",
            "bboxPdfplumber": [
              387.0341,
              288.5021,
              565.6013,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-63",
        "imagePath": "/cards/tributo-gocce-blu-4-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 8, riga 3, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "2a281504eb19316e525f579bf69d94bd4fb0081492875c70ac21a27bc8e9712c",
        "occurrences": [
          {
            "page": 8,
            "row": 3,
            "column": 1,
            "resource": "X4",
            "bboxPdfplumber": [
              29.775,
              538.045,
              208.3423,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-64",
        "imagePath": "/cards/tributo-gocce-blu-4-variant-3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 8, riga 3, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "e735bf3de8e332e4110dc3f280ce803473cf9bbe8081b96116c49f0977c24a5e",
        "occurrences": [
          {
            "page": 8,
            "row": 3,
            "column": 3,
            "resource": "X6",
            "bboxPdfplumber": [
              387.075,
              538.045,
              565.6423,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Acqua"
  },
  {
    "id": "original-tributo-gocce-blu-5",
    "name": "Tributo · Acqua · 5",
    "imagePath": "/cards/source-66.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 66_ACQUA5.png",
    "description": "Nome elemento dal filename: Acqua; valore visibile 5. 2 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "gocce blu",
    "visibleValue": 5,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-66",
        "imagePath": "/cards/source-66.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/66_ACQUA5.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 66_ACQUA5.png",
        "width": 744,
        "height": 1039,
        "sha256": "f0cf9d2ace36bc9900881c2bd1ad953a677c8a4c211d4ef0e44fcacf95715f32",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 66,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-65",
          "resampledMeanAbsoluteError": 0.06403191342707472,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-67",
        "imagePath": "/cards/source-67.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/67_ACQUA5.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 67_ACQUA5.png",
        "width": 744,
        "height": 1039,
        "sha256": "30a7885b3b820ee5905fe53b8d0b6e5f8c714b421b043286da72c0355d44f770",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 67,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-66",
          "resampledMeanAbsoluteError": 0.06461090432864626,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-65",
        "imagePath": "/cards/tributo-gocce-blu-5-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 8, riga 3, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "b8ed281103b1678148e61bce1f10d3e0209ac53169565d8c46b3c8599115c00f",
        "occurrences": [
          {
            "page": 8,
            "row": 3,
            "column": 2,
            "resource": "X7",
            "bboxPdfplumber": [
              208.3841,
              538.045,
              386.9513,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-66",
        "imagePath": "/cards/tributo-gocce-blu-5-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 8, riga 1, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "91d2f6cd99755b0eba3c6ccc5fee04f4e6212ff9c6a2511884b7b8df21f2cdfc",
        "occurrences": [
          {
            "page": 8,
            "row": 1,
            "column": 1,
            "resource": "X8",
            "bboxPdfplumber": [
              29.6931,
              38.9593,
              208.2604,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Acqua"
  },
  {
    "id": "original-tributo-gocce-blu-6",
    "name": "Tributo · Acqua · 6",
    "imagePath": "/cards/source-68.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 68_ACQUA6.png",
    "description": "Nome elemento dal filename: Acqua; valore visibile 6. 1 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "gocce blu",
    "visibleValue": 6,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-68",
        "imagePath": "/cards/source-68.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/68_ACQUA6.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 68_ACQUA6.png",
        "width": 744,
        "height": 1039,
        "sha256": "d09acd8702bafe8af973227a0b59952c3338d3a06b3e96017713b794909ea811",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 68,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-71",
          "resampledMeanAbsoluteError": 0.07505169561621174,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-71",
        "imagePath": "/cards/tributo-gocce-blu-6-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 8, riga 1, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "49abe46989e704d0f013f2d25b71c29aef429eb9517affa18ff6dddf9b45582a",
        "occurrences": [
          {
            "page": 8,
            "row": 1,
            "column": 2,
            "resource": "X13",
            "bboxPdfplumber": [
              208.3841,
              38.9593,
              386.9513,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Acqua"
  },
  {
    "id": "original-tributo-simbolo-viola-2",
    "name": "Tributo · Etere · 2",
    "imagePath": "/cards/source-69.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 69_ETERE2.png",
    "description": "Nome elemento dal filename: Etere; valore visibile 2. 1 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "simbolo viola",
    "visibleValue": 2,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-69",
        "imagePath": "/cards/source-69.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/69_ETERE2.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 69_ETERE2.png",
        "width": 744,
        "height": 1039,
        "sha256": "10d5d1d74f3de9167e97554b35f37c96669820366b9939385bdc77c3db530923",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 69,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-67",
          "resampledMeanAbsoluteError": 0.040183002481389576,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-67",
        "imagePath": "/cards/tributo-simbolo-viola-2-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 8, riga 1, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "bbaad624b8231a85a7be15531b54e548133ab9c58dda55004f7568c203091d56",
        "occurrences": [
          {
            "page": 8,
            "row": 1,
            "column": 3,
            "resource": "X9",
            "bboxPdfplumber": [
              387.075,
              38.9593,
              565.6423,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Etere"
  },
  {
    "id": "original-tributo-simbolo-viola-3",
    "name": "Tributo · Etere · 3",
    "imagePath": "/cards/source-70.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 70_ETERE3.png",
    "description": "Nome elemento dal filename: Etere; valore visibile 3. 4 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "simbolo viola",
    "visibleValue": 3,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-70",
        "imagePath": "/cards/source-70.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/70_ETERE3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 70_ETERE3.png",
        "width": 744,
        "height": 1039,
        "sha256": "21476b68496a00d0690139e130525b5f01099841feb7c93264ac27feb972f498",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 70,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-68",
          "resampledMeanAbsoluteError": 0.05344809760132341,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-71",
        "imagePath": "/cards/source-71.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/71_ETERE3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 71_ETERE3.png",
        "width": 744,
        "height": 1039,
        "sha256": "3fa54c9cc89fc1174c351196c1c230788a87bb0a03828d0d5c37c009ae70d792",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 71,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-69",
          "resampledMeanAbsoluteError": 0.05249172870140612,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-72",
        "imagePath": "/cards/source-72.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/72_ETERE3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 72_ETERE3.png",
        "width": 744,
        "height": 1039,
        "sha256": "1f4a0733c49c0345849e6d1648d07b90269061785d229cc8b9f246d3b20061eb",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 72,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-70",
          "resampledMeanAbsoluteError": 0.052188447752963885,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-73",
        "imagePath": "/cards/source-73.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/73_ETERE3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 73_ETERE3.png",
        "width": 744,
        "height": 1039,
        "sha256": "2ca182d4326b54eadf7d7aa73e3247d2def352eedee309e229ae79d1606edb45",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 73,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-73",
          "resampledMeanAbsoluteError": 0.05305176454370003,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-68",
        "imagePath": "/cards/tributo-simbolo-viola-3-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 8, riga 2, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "1fd8e8f4686b3c8b13d05ee9ca007a02c781f007c5fed9eafb4d87ea9847d72a",
        "occurrences": [
          {
            "page": 8,
            "row": 2,
            "column": 3,
            "resource": "X10",
            "bboxPdfplumber": [
              387.075,
              288.5021,
              565.6423,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-69",
        "imagePath": "/cards/tributo-simbolo-viola-3-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 8, riga 2, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "6f6fea0204b0804ef2a0353ba4919a38c9a2b7cd9f06c6141360f4b12dd8354c",
        "occurrences": [
          {
            "page": 8,
            "row": 2,
            "column": 1,
            "resource": "X11",
            "bboxPdfplumber": [
              29.6931,
              288.5021,
              208.2604,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-70",
        "imagePath": "/cards/tributo-simbolo-viola-3-variant-3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 8, riga 2, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "70030ddaf79576743f10bc3f411a3b5d65ff7451470671501dd8cd2c50bc39fd",
        "occurrences": [
          {
            "page": 8,
            "row": 2,
            "column": 2,
            "resource": "X12",
            "bboxPdfplumber": [
              208.3841,
              288.5021,
              386.9513,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-73",
        "imagePath": "/cards/tributo-simbolo-viola-3-variant-4.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 9, riga 1, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "170c7003a239b222350707091e5b9d8d859a65f88dc576e29760bb646d36e751",
        "occurrences": [
          {
            "page": 9,
            "row": 1,
            "column": 3,
            "resource": "X6",
            "bboxPdfplumber": [
              387.1569,
              38.9593,
              565.7241,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Etere"
  },
  {
    "id": "original-tributo-simbolo-viola-4",
    "name": "Tributo · Etere · 4",
    "imagePath": "/cards/source-74.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 74_ETERE4.png",
    "description": "Nome elemento dal filename: Etere; valore visibile 4. 3 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "simbolo viola",
    "visibleValue": 4,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-74",
        "imagePath": "/cards/source-74.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/74_ETERE4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 74_ETERE4.png",
        "width": 744,
        "height": 1039,
        "sha256": "01869c22f6eda87d96505fd6b7bc39d75e33b0d72294fe6734ab563e1a991c7b",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 74,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-74",
          "resampledMeanAbsoluteError": 0.06596705266060104,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-75",
        "imagePath": "/cards/source-75.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/75_ETERE4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 75_ETERE4.png",
        "width": 744,
        "height": 1039,
        "sha256": "ce1379d93679191be960092ab58b718f784cf660cf885a16767758bb20236f54",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 75,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-75",
          "resampledMeanAbsoluteError": 0.06612730907085745,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-76",
        "imagePath": "/cards/source-76.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/76_ETERE4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 76_ETERE4.png",
        "width": 744,
        "height": 1039,
        "sha256": "6bb451548398c5fb87b5a78529026fbedef352f1f2a2025c984d4d6123ab867a",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 76,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-76",
          "resampledMeanAbsoluteError": 0.06611524676040804,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-74",
        "imagePath": "/cards/tributo-simbolo-viola-4-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 9, riga 1, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "f9fa97c8aa994a04a8e89fda66445f227240bff2aaa4c18dfff04e36200398ad",
        "occurrences": [
          {
            "page": 9,
            "row": 1,
            "column": 2,
            "resource": "X7",
            "bboxPdfplumber": [
              208.4659,
              38.9593,
              387.0332,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-75",
        "imagePath": "/cards/tributo-simbolo-viola-4-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 9, riga 3, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "813bf569bf87c47c568a5d965230a98b0b5478699ffa2a4a7590198a295bd35b",
        "occurrences": [
          {
            "page": 9,
            "row": 3,
            "column": 1,
            "resource": "X8",
            "bboxPdfplumber": [
              29.6931,
              538.045,
              208.2604,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-76",
        "imagePath": "/cards/tributo-simbolo-viola-4-variant-3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 9, riga 3, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "65699b05abe763964a3b25d6e0a9f177debdfde0b90e0696bc68792eb0115a96",
        "occurrences": [
          {
            "page": 9,
            "row": 3,
            "column": 3,
            "resource": "X9",
            "bboxPdfplumber": [
              387.1159,
              538.045,
              565.6832,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Etere"
  },
  {
    "id": "original-tributo-simbolo-viola-5",
    "name": "Tributo · Etere · 5",
    "imagePath": "/cards/source-77.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 77_ETERE5.png",
    "description": "Nome elemento dal filename: Etere; valore visibile 5. 2 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "simbolo viola",
    "visibleValue": 5,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-77",
        "imagePath": "/cards/source-77.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/77_ETERE5.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 77_ETERE5.png",
        "width": 744,
        "height": 1039,
        "sha256": "fd316fc980cb1a7bc71bb16eb3356e28473179119420eb9cd603284ffb42ac11",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 77,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-72",
          "resampledMeanAbsoluteError": 0.07878067273228563,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-78",
        "imagePath": "/cards/source-78.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/78_ETERE5.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 78_ETERE5.png",
        "width": 744,
        "height": 1039,
        "sha256": "a625d0abfccf5a3013e09154b3adb1ed2845c4fb87a519a2d238b7235fa8a2bb",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 78,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-77",
          "resampledMeanAbsoluteError": 0.06662531017369727,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-72",
        "imagePath": "/cards/tributo-simbolo-viola-5-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 9, riga 1, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "d8b41c9dfadbcffc21922c6e938802b904e4c6f09b9d7d996d9af7ac3503e8cb",
        "occurrences": [
          {
            "page": 9,
            "row": 1,
            "column": 1,
            "resource": "X4",
            "bboxPdfplumber": [
              29.775,
              38.9593,
              208.3423,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-77",
        "imagePath": "/cards/tributo-simbolo-viola-5-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 9, riga 3, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "b51e98877ef2c75fe66d76fd38c14c427daf0db3e4b81eefd7ffded661873ac1",
        "occurrences": [
          {
            "page": 9,
            "row": 3,
            "column": 2,
            "resource": "X10",
            "bboxPdfplumber": [
              208.4659,
              538.045,
              387.0332,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Etere"
  },
  {
    "id": "original-tributo-simbolo-viola-6",
    "name": "Tributo · Etere · 6",
    "imagePath": "/cards/source-79.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 79_ETERE6.png",
    "description": "Nome elemento dal filename: Etere; valore visibile 6. 1 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "simbolo viola",
    "visibleValue": 6,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-79",
        "imagePath": "/cards/source-79.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/79_ETERE6.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 79_ETERE6.png",
        "width": 744,
        "height": 1039,
        "sha256": "743278925920d1fc7fbfccdb8efa2589d34dfe5e981c866979a9cb5d2056c1a3",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 79,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-78",
          "resampledMeanAbsoluteError": 0.09346395092362834,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-78",
        "imagePath": "/cards/tributo-simbolo-viola-6-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 9, riga 2, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "13231db178bb56113eacdb0d578c3b7a69896e4449afaf4d3b0c467250646863",
        "occurrences": [
          {
            "page": 9,
            "row": 2,
            "column": 1,
            "resource": "X11",
            "bboxPdfplumber": [
              29.6931,
              288.5021,
              208.2604,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Etere"
  },
  {
    "id": "original-tributo-fiamme-arancioni-2",
    "name": "Tributo · Fuoco · 2",
    "imagePath": "/cards/source-80.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 80_FUOCO2.png",
    "description": "Nome elemento dal filename: Fuoco; valore visibile 2. 1 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "fiamme arancioni",
    "visibleValue": 2,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-80",
        "imagePath": "/cards/source-80.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/80_FUOCO2.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 80_FUOCO2.png",
        "width": 744,
        "height": 1039,
        "sha256": "ab1a1737f830b47cc973f3bde6a2a52b057909847b791e736c6e74fe097f39f9",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 80,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-79",
          "resampledMeanAbsoluteError": 0.03174800110283981,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-79",
        "imagePath": "/cards/tributo-fiamme-arancioni-2-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 9, riga 2, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "76101e2470762522e74792ebe63865a3f66c81c3634322deef55d8c1bd0c96b7",
        "occurrences": [
          {
            "page": 9,
            "row": 2,
            "column": 3,
            "resource": "X12",
            "bboxPdfplumber": [
              387.075,
              288.5021,
              565.6423,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Fuoco"
  },
  {
    "id": "original-tributo-fiamme-arancioni-3",
    "name": "Tributo · Fuoco · 3",
    "imagePath": "/cards/source-81.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 81_FUOCO3.png",
    "description": "Nome elemento dal filename: Fuoco; valore visibile 3. 4 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "fiamme arancioni",
    "visibleValue": 3,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-81",
        "imagePath": "/cards/source-81.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/81_FUOCO3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 81_FUOCO3.png",
        "width": 744,
        "height": 1039,
        "sha256": "c6da5248e064ef7baac0f16416631ba93581bda5f31e8b009a065ae51d9a6c2c",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 81,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-80",
          "resampledMeanAbsoluteError": 0.04237661979597463,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-82",
        "imagePath": "/cards/source-82.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/82_FUOCO3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 82_FUOCO3.png",
        "width": 744,
        "height": 1039,
        "sha256": "50ae2569ffe96779d70bf0740bb1ebd6d88a2b6937831bdafae83f141bfbae90",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 82,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-82",
          "resampledMeanAbsoluteError": 0.041987179487179484,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-83",
        "imagePath": "/cards/source-83.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/83_FUOCO3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 83_FUOCO3.png",
        "width": 744,
        "height": 1039,
        "sha256": "e8688845b153c6eba32f850feba81a0395c50d7de66057bb86aa1eed5284db6d",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 83,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-83",
          "resampledMeanAbsoluteError": 0.0414512682657844,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-84",
        "imagePath": "/cards/source-84.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/84_FUOCO3.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 84_FUOCO3.png",
        "width": 744,
        "height": 1039,
        "sha256": "4e8d834c9daf86508b1b8f5b45d09fb607c0f654f75e81f82bd81acbdda0c3de",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 84,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-84",
          "resampledMeanAbsoluteError": 0.042224979321753515,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-80",
        "imagePath": "/cards/tributo-fiamme-arancioni-3-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 9, riga 2, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "89370a419152f6c4d6232f08f3dd596f5401db055995287dc16d72030da1dace",
        "occurrences": [
          {
            "page": 9,
            "row": 2,
            "column": 2,
            "resource": "X13",
            "bboxPdfplumber": [
              208.4659,
              288.5021,
              387.0332,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-82",
        "imagePath": "/cards/tributo-fiamme-arancioni-3-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 10, riga 1, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "bd1ccf5fd0b2d5aef8b4b0bbf719c34edf4d0bfcb820e5320c16c7b2e66893ca",
        "occurrences": [
          {
            "page": 10,
            "row": 1,
            "column": 3,
            "resource": "X6",
            "bboxPdfplumber": [
              387.1569,
              38.9593,
              565.7241,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-83",
        "imagePath": "/cards/tributo-fiamme-arancioni-3-variant-3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 10, riga 1, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "2fbc2c767510dcf1d896e46a01a56e6aeb01bf7c36ccd206cef706f07cff7b44",
        "occurrences": [
          {
            "page": 10,
            "row": 1,
            "column": 2,
            "resource": "X7",
            "bboxPdfplumber": [
              208.4659,
              38.9593,
              387.0332,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-84",
        "imagePath": "/cards/tributo-fiamme-arancioni-3-variant-4.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 10, riga 1, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "d24c36706aa5f9e2f269ffe2dfdf791d75e9f624895a3233d071e53050d36026",
        "occurrences": [
          {
            "page": 10,
            "row": 1,
            "column": 1,
            "resource": "X8",
            "bboxPdfplumber": [
              29.775,
              38.9593,
              208.3423,
              288.8034
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Fuoco"
  },
  {
    "id": "original-tributo-fiamme-arancioni-4",
    "name": "Tributo · Fuoco · 4",
    "imagePath": "/cards/source-85.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 85_FUOCO4.png",
    "description": "Nome elemento dal filename: Fuoco; valore visibile 4. 3 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "fiamme arancioni",
    "visibleValue": 4,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-85",
        "imagePath": "/cards/source-85.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/85_FUOCO4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 85_FUOCO4.png",
        "width": 744,
        "height": 1039,
        "sha256": "af6e4eced91c32b89af519212cd6adb2fb6797d2181e206af6c6331f3d6ed036",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 85,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-85",
          "resampledMeanAbsoluteError": 0.052212572373862697,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-86",
        "imagePath": "/cards/source-86.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/86_FUOCO4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 86_FUOCO4.png",
        "width": 744,
        "height": 1039,
        "sha256": "f3578eb8fbac53b2a66c72a6df946767f17c8bbd9dc00d668d0cc062cdca38ad",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 86,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-81",
          "resampledMeanAbsoluteError": 0.05211262751585332,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-87",
        "imagePath": "/cards/source-87.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/87_FUOCO4.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 87_FUOCO4.png",
        "width": 744,
        "height": 1039,
        "sha256": "3a4bb099458c2a7b601b60d66f2ac39ed1d5952d0851269833cf6e38de2a6723",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 87,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-86",
          "resampledMeanAbsoluteError": 0.040761993382961124,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-81",
        "imagePath": "/cards/tributo-fiamme-arancioni-4-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 10, riga 3, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "c3222ef3c6e613a57827ffd5a2b8521818d42665edae7dc7a43d70cfb3f60c7b",
        "occurrences": [
          {
            "page": 10,
            "row": 3,
            "column": 1,
            "resource": "X4",
            "bboxPdfplumber": [
              29.775,
              538.045,
              208.3423,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-85",
        "imagePath": "/cards/tributo-fiamme-arancioni-4-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 10, riga 2, colonna 1",
        "width": 372,
        "height": 520,
        "sha256": "2ea40bd20cd7237c26cf1d801f92b8d8b7c0fc51bb7b86c9e4a54b1cddf5adfb",
        "occurrences": [
          {
            "page": 10,
            "row": 2,
            "column": 1,
            "resource": "X9",
            "bboxPdfplumber": [
              29.775,
              288.5021,
              208.3423,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-86",
        "imagePath": "/cards/tributo-fiamme-arancioni-4-variant-3.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 10, riga 2, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "1bd8271797a75f14d277f246d14877652adf10014ac70eec3914e85a5bd376ad",
        "occurrences": [
          {
            "page": 10,
            "row": 2,
            "column": 2,
            "resource": "X10",
            "bboxPdfplumber": [
              208.425,
              288.5021,
              386.9923,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Fuoco"
  },
  {
    "id": "original-tributo-fiamme-arancioni-5",
    "name": "Tributo · Fuoco · 5",
    "imagePath": "/cards/source-88.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 88_FUOCO5.png",
    "description": "Nome elemento dal filename: Fuoco; valore visibile 5. 2 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "fiamme arancioni",
    "visibleValue": 5,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-88",
        "imagePath": "/cards/source-88.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/88_FUOCO5.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 88_FUOCO5.png",
        "width": 744,
        "height": 1039,
        "sha256": "b77fc51b18e7fb132d2af9383e65622c2550f34e48b350d68aee08fd8fba5479",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 88,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-87",
          "resampledMeanAbsoluteError": 0.059107044389302456,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "source-png-89",
        "imagePath": "/cards/source-89.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/89_FUOCO5.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 89_FUOCO5.png",
        "width": 744,
        "height": 1039,
        "sha256": "dfe9951a78b42b99c39242910ac902a1e56c86c04da2456a4b78b2fae4881b2f",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 89,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-88",
          "resampledMeanAbsoluteError": 0.046401985111662526,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-87",
        "imagePath": "/cards/tributo-fiamme-arancioni-5-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 10, riga 2, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "42235b65c07afdbb26af479d017dea2df30d639aac2ba99b0a61802f7f1603a4",
        "occurrences": [
          {
            "page": 10,
            "row": 2,
            "column": 3,
            "resource": "X11",
            "bboxPdfplumber": [
              387.1159,
              288.5021,
              565.6832,
              538.3463
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      },
      {
        "id": "pdf-candidate-88",
        "imagePath": "/cards/tributo-fiamme-arancioni-5-variant-2.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 10, riga 3, colonna 2",
        "width": 372,
        "height": 520,
        "sha256": "6c71489581d9e415522f3e86fa42ee0e6ba00c3dafc479af5ae6b8c887a21182",
        "occurrences": [
          {
            "page": 10,
            "row": 3,
            "column": 2,
            "resource": "X12",
            "bboxPdfplumber": [
              208.425,
              538.045,
              386.9923,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Fuoco"
  },
  {
    "id": "original-tributo-fiamme-arancioni-6",
    "name": "Tributo · Fuoco · 6",
    "imagePath": "/cards/source-90.png",
    "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 90_FUOCO6.png",
    "description": "Nome elemento dal filename: Fuoco; valore visibile 6. 1 varianti PNG sorgenti, con corrispondenti immagini PDF conservate. Il pentagono superiore ora definisce un modificatore di sfida distinto dal Tributo: trascrizione per variante ancora da integrare. Solo riferimento: pagamento elementale non abilitato.",
    "status": "reference-only",
    "category": "resource-reference",
    "nameStatus": "source-filename-and-visible-value",
    "printedText": null,
    "visibleSymbol": "fiamme arancioni",
    "visibleValue": 6,
    "disabledReason": "Terminologia Tributo/Risorse e pagamento elementale da confermare.",
    "ambiguity": "Raggruppamento grafico storico per simbolo e valore. Con Addendum 1 i pentagoni distinguono i modificatori: queste varianti non sono equivalenti meccanicamente.",
    "variants": [
      {
        "id": "source-png-90",
        "imagePath": "/cards/source-90.png",
        "sourceFile": "esempi di carte/DEMONICUTE 2026_SFIDE/90 X CARTE TRIBUTO/55 X ELEMENTI/90_FUOCO6.png",
        "source": "DEMONICUTE 2026_SFIDE · 55 X ELEMENTI · 90_FUOCO6.png",
        "width": 744,
        "height": 1039,
        "sha256": "9993ba0d917c78ee5a2c768bb063e2de11dc5dd553fa5b90da4cd56c34f77dc6",
        "extraction": "byte-identical copy of the author-supplied PNG; display preference only, not rule precedence",
        "sourceCardNumber": 90,
        "visualComparison": {
          "pdfVariantId": "pdf-candidate-89",
          "resampledMeanAbsoluteError": 0.0702043700027571,
          "note": "Near-identical visual content after resampling; not an exact hash match and not an authoritative text decision."
        }
      },
      {
        "id": "pdf-candidate-89",
        "imagePath": "/cards/tributo-fiamme-arancioni-6-variant-1.png",
        "sourceFile": "esempi di carte/90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf",
        "source": "90 X CARTE TRIBUTO_STAMPA A4_08 09 2026.pdf · pagina 10, riga 3, colonna 3",
        "width": 372,
        "height": 520,
        "sha256": "c81ef7fb1770329a3150b2d249b4e245ea085795cf9cba39bd4b69b0d20a0e17",
        "occurrences": [
          {
            "page": 10,
            "row": 3,
            "column": 3,
            "resource": "X13",
            "bboxPdfplumber": [
              387.075,
              538.045,
              565.6423,
              787.8892
            ]
          }
        ],
        "extraction": "embedded image bytes, unmodified; no rendering crop or upscaling"
      }
    ],
    "sourceElementName": "Fuoco"
  }
];

function deliveredFolder(number: number): string {
  if (number <= 10) return '12 X MANUFATTI';
  if (number <= 20) return '10 X MAGIE';
  if (number <= 35) return '15 X SPOSTASTELLE';
  return '55 X ELEMENTI';
}

/** Same verified bytes, now traced to the four folders supplied directly in materiale/. */
export const ORIGINAL_ASSETS: readonly OriginalAsset[] = Object.freeze(RAW_ORIGINAL_ASSETS.map(asset => Object.freeze({
  ...asset,
  variants: Object.freeze(asset.variants.map(variant => {
    if (!variant.id.startsWith('source-png-') || variant.sourceCardNumber === undefined) return Object.freeze(variant);
    const fileName = variant.sourceFile.split(/[\\/]/).at(-1)!;
    return Object.freeze({ ...variant, sourceFile: `materiale/${deliveredFolder(variant.sourceCardNumber)}/${fileName}` });
  })),
})));

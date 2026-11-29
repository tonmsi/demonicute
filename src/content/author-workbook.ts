/** Literal workbook source, kept separate from the 10 September authoritative Demon list. */
export type WorkbookDemonElement = 'TERRA' | 'ACQUA' | 'VENTO' | 'FUOCO' | 'ETERE';
export type WorkbookAbilityType = 'azione' | 'entrata' | 'passiva';
export interface WorkbookDemonFields {
  readonly id: string;
  readonly tipo: 'DEMONE';
  readonly nome: string;
  readonly elemento: WorkbookDemonElement;
  readonly costo: number | string;
  readonly stelle: 1 | 2 | 3;
  readonly illustrazione: string;
  readonly descrizione: string | null;
  readonly 'abilità_1_tipo': WorkbookAbilityType | null;
  readonly 'abilità_2_tipo': WorkbookAbilityType | null;
  readonly a_azione: string | null;
  readonly a_entrata: string | null;
  readonly a_passiva: string | null;
  readonly template: string | null;
}
export interface WorkbookDemonRow {
  readonly id: string;
  readonly row: number;
  readonly locator: string;
  readonly fields: Readonly<WorkbookDemonFields>;
}

export const WORKBOOK_SOURCE = Object.freeze({
  "id": "tutte-le-carte-2026-09-12",
  "kind": "author-supplied-workbook",
  "path": "docs/sources/tutte-le-carte-2026-09-12.xlsx",
  "sha256": "90017f74e5ec8900118e2cadb29ea20c1ac82c9f0641847e58e8535c48092096",
  "byteLength": 15258,
  "sheetName": "Foglio1",
  "rowCount": 60
} as const);

const sourceRows: WorkbookDemonRow[] = [
  {
    "id": "workbook-foglio1-row-2",
    "row": 2,
    "locator": "'Foglio1'!A2:N2",
    "fields": {
      "id": "DEM001",
      "tipo": "DEMONE",
      "nome": "LENGHELO",
      "elemento": "TERRA",
      "costo": 0,
      "stelle": 1,
      "illustrazione": "lenghelo.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": "passiva",
      "a_azione": null,
      "a_entrata": "SE CI SONO ALMENO 2 MANUFATTI IN GIOCO, SCAMBIALI",
      "a_passiva": "QUANDO VIENE RIVELATO, ENTRA SEMPRE NELLA TUA CERCHIA",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-3",
    "row": 3,
    "locator": "'Foglio1'!A3:N3",
    "fields": {
      "id": "DEM002",
      "tipo": "DEMONE",
      "nome": "KOBOLT",
      "elemento": "TERRA",
      "costo": "1T+1",
      "stelle": 1,
      "illustrazione": "kobolt.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "SCAMBIA UN ELEMENTO T CON UNO DI PARI VALORE NEL MAZZO, E VICEVERSA",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-4",
    "row": 4,
    "locator": "'Foglio1'!A4:N4",
    "fields": {
      "id": "DEM003",
      "tipo": "DEMONE",
      "nome": "KUKEGEN",
      "elemento": "TERRA",
      "costo": "1T+2",
      "stelle": 1,
      "illustrazione": "kukegen.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "PESCA 2 RISORSE, POI SCARTA UNA CARTA",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-5",
    "row": 5,
    "locator": "'Foglio1'!A5:N5",
    "fields": {
      "id": "DEM004",
      "tipo": "DEMONE",
      "nome": "JAKALOPE",
      "elemento": "TERRA",
      "costo": "2T",
      "stelle": 1,
      "illustrazione": "jakalope.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "PRENDI DAL MAZZO FINO A 2 ELEMENTI TERRA DI VALORE 3, POI RIMISCHIA NEL MAZZO ALTRETTANTE CARTE NELLA TUA MANO",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-6",
    "row": 6,
    "locator": "'Foglio1'!A6:N6",
    "fields": {
      "id": "DEM005",
      "tipo": "DEMONE",
      "nome": "YOWIE",
      "elemento": "TERRA",
      "costo": "2T+2",
      "stelle": 2,
      "illustrazione": "yowie.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "SE VUOI PUOI BLOCCARE UN DEMONE",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-7",
    "row": 7,
    "locator": "'Foglio1'!A7:N7",
    "fields": {
      "id": "DEM006",
      "tipo": "DEMONE",
      "nome": "BADALISCHIO",
      "elemento": "TERRA",
      "costo": "2T+3",
      "stelle": 2,
      "illustrazione": "badalischio.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "SCARTA IL TUO MANUFATTO: PESCA 2 CARTE",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-8",
    "row": 8,
    "locator": "'Foglio1'!A8:N8",
    "fields": {
      "id": "DEM007",
      "tipo": "DEMONE",
      "nome": "KOTOBUKI",
      "elemento": "TERRA",
      "costo": "3T+1",
      "stelle": 2,
      "illustrazione": "kotobuchi.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "PESCA E RIVELA 2 RISORSE: SE TRA ESSE SONO PRESENTI MANUFATTI SCARTALI",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-9",
    "row": 9,
    "locator": "'Foglio1'!A9:N9",
    "fields": {
      "id": "DEM008",
      "tipo": "DEMONE",
      "nome": "AKERBELTZ",
      "elemento": "TERRA",
      "costo": "3T",
      "stelle": 2,
      "illustrazione": "akerbeltz.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "OGNI VOLTA CHE GIOCHI UNA PERGAMENA PUOI RUOTARE IL DEMONE DI UNA POSIZIONE (SCOPRI IL BOSS SE COPERTO)",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-10",
    "row": 10,
    "locator": "'Foglio1'!A10:N10",
    "fields": {
      "id": "DEM009",
      "tipo": "DEMONE",
      "nome": "BELFAGOR",
      "elemento": "TERRA",
      "costo": "2T+6",
      "stelle": 3,
      "illustrazione": "belfagor.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "QUANDO UN DEMONE ENTRA IN UNA CERCHIA PUOI BLOCCARLO: SE LO FAI BLOCCA BELFAGOR (NON SI ATTIVANO GLI EFFETTI DI ENTRATA). ALLA FINE DEL TUO TURNO SBLOCCA BELFAGOR",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-11",
    "row": 11,
    "locator": "'Foglio1'!A11:N11",
    "fields": {
      "id": "DEM010",
      "tipo": "DEMONE",
      "nome": "BELETH",
      "elemento": "TERRA",
      "costo": "3T+3",
      "stelle": 3,
      "illustrazione": "beleth.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "AGGIUNGI GRATIS ALLA TUA CERCHIA UN DEMONE LIBERO DI LV 1*",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-12",
    "row": 12,
    "locator": "'Foglio1'!A12:N12",
    "fields": {
      "id": "DEM011",
      "tipo": "DEMONE",
      "nome": "BEHEMOTH",
      "elemento": "TERRA",
      "costo": "3T+4",
      "stelle": 3,
      "illustrazione": "behemoth.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "SE ATTACCHI UN DEMONE BOSS COPERTO, SCOPRILO E RUOTALO DI 1 POSIZIONE",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-13",
    "row": 13,
    "locator": "'Foglio1'!A13:N13",
    "fields": {
      "id": "DEM012",
      "tipo": "DEMONE",
      "nome": "GOLIA",
      "elemento": "TERRA",
      "costo": "3T+4",
      "stelle": 3,
      "illustrazione": "golia.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "OGNI VOLTA CHE NEL TUO TURNO IL DEMONE BOSS RUOTA, PESCA UNA CARTA (FINO AL LIMITE DI CARTE IN MANO)",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-14",
    "row": 14,
    "locator": "'Foglio1'!A14:N14",
    "fields": {
      "id": "DEM013",
      "tipo": "DEMONE",
      "nome": "LEPRECAUNO",
      "elemento": "ACQUA",
      "costo": 0,
      "stelle": 1,
      "illustrazione": "leprecauno.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": "passiva",
      "a_azione": null,
      "a_entrata": "PRENDI UN MANUFATTO DAGLI SCARTI E GIOCALO",
      "a_passiva": "QUANDO VIENE RIVELATO, ENTRA SEMPRE NELLA TUA CERCHIA",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-15",
    "row": 15,
    "locator": "'Foglio1'!A15:N15",
    "fields": {
      "id": "DEM014",
      "tipo": "DEMONE",
      "nome": "SELKIE",
      "elemento": "ACQUA",
      "costo": "1A+1",
      "stelle": 1,
      "illustrazione": "selkie.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "PRENDI UNA CARTA A CASO DAGLI SCARTI",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-16",
    "row": 16,
    "locator": "'Foglio1'!A16:N16",
    "fields": {
      "id": "DEM015",
      "tipo": "DEMONE",
      "nome": "KAPPA",
      "elemento": "ACQUA",
      "costo": "1A+2",
      "stelle": 1,
      "illustrazione": "kappa-png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "PESCA E RIVELA UNA RISORSA: SE SI TRATTA DI UNA RISORSA ACQUA LIBERA UN DEMONE LV 1*",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-17",
    "row": 17,
    "locator": "'Foglio1'!A17:N17",
    "fields": {
      "id": "DEM016",
      "tipo": "DEMONE",
      "nome": "ZIN",
      "elemento": "ACQUA",
      "costo": "1A+2",
      "stelle": 1,
      "illustrazione": "zin.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "PRENDI UN ELEMENTO DAGLI SCARTI",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-18",
    "row": 18,
    "locator": "'Foglio1'!A18:N18",
    "fields": {
      "id": "DEM017",
      "tipo": "DEMONE",
      "nome": "BOTO COR DE ROSA",
      "elemento": "ACQUA",
      "costo": "2A+2",
      "stelle": 2,
      "illustrazione": "boto_cor_de_rosa.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "SCAMBIA QUESTA CARTA CON UN DEMONE ACQUA NEL LIMBO",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-19",
    "row": 19,
    "locator": "'Foglio1'!A19:N19",
    "fields": {
      "id": "DEM018",
      "tipo": "DEMONE",
      "nome": "KRAMPUS",
      "elemento": "ACQUA",
      "costo": "1A+3",
      "stelle": 2,
      "illustrazione": "krampus.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "SOSTITUISCI A TUO PIACIMENTO I DEMONI DELLA CERCHIA DI UN MAGISTA",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-20",
    "row": 20,
    "locator": "'Foglio1'!A20:N20",
    "fields": {
      "id": "DEM019",
      "tipo": "DEMONE",
      "nome": "MEDUSA",
      "elemento": "ACQUA",
      "costo": "3A+2",
      "stelle": 2,
      "illustrazione": "medusa.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "PESCA E RIVELA UNA RISORSA: SE SI TRATTA DI UNA CARTA ACQUA BLOCCA UN DEMONE",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-21",
    "row": 21,
    "locator": "'Foglio1'!A21:N21",
    "fields": {
      "id": "DEM020",
      "tipo": "DEMONE",
      "nome": "WINDIGO",
      "elemento": "ACQUA",
      "costo": "3A+2",
      "stelle": 2,
      "illustrazione": "windigo.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "PUOI LIBERARE UN TUO DEMONE PER AUMENTARE IL LV * DI WINDIGO DI UN VALORE PARI ALLE STELLE DI QUEL DEMONE",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-22",
    "row": 22,
    "locator": "'Foglio1'!A22:N22",
    "fields": {
      "id": "DEM021",
      "tipo": "DEMONE",
      "nome": "HAFGUFA",
      "elemento": "ACQUA",
      "costo": "2A+3",
      "stelle": 3,
      "illustrazione": "hafgufa.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "PRENDI 2 CARTE A CASO DAGLI SCARTI",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-23",
    "row": 23,
    "locator": "'Foglio1'!A23:N23",
    "fields": {
      "id": "DEM022",
      "tipo": "DEMONE",
      "nome": "KRAKEN",
      "elemento": "ACQUA",
      "costo": "3A+3",
      "stelle": 3,
      "illustrazione": "kraken.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "OGNI VOLTA CHE UN MAGISTA PRENDE UNA O PIU' CARTE DAGLI SCARTI, PUOI PESCARE UNA CARTA (FINO AL LIMITE DI CARTE IN MANO)",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-24",
    "row": 24,
    "locator": "'Foglio1'!A24:N24",
    "fields": {
      "id": "DEM023",
      "tipo": "DEMONE",
      "nome": "BUNYIP",
      "elemento": "ACQUA",
      "costo": "4A+2",
      "stelle": 3,
      "illustrazione": "bunjip.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "SOSTITUISCI UN DEMONE IN OGNI CERCHIA AVVERSARIA",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-25",
    "row": 25,
    "locator": "'Foglio1'!A25:N25",
    "fields": {
      "id": "DEM024",
      "tipo": "DEMONE",
      "nome": "NYAMI NYAMI",
      "elemento": "ACQUA",
      "costo": "4A+3",
      "stelle": 3,
      "illustrazione": "nyami_nyami.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "OGNI VOLTA CHE UN TUO DEMONE VIENE BLOCCATO PUOI PESCARE UNA CARTA (FINO AL LIMITE DI CARTE IN MANO)",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-26",
    "row": 26,
    "locator": "'Foglio1'!A26:N26",
    "fields": {
      "id": "DEM025",
      "tipo": "DEMONE",
      "nome": "MAZMURELLO",
      "elemento": "VENTO",
      "costo": 0,
      "stelle": 1,
      "illustrazione": "mazmurello.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": "passiva",
      "a_azione": null,
      "a_entrata": "PRENDI IL PRIMO MANUFATTO DAL MAZZO E ATTIVALO",
      "a_passiva": "QUANDO VIENE RIVELATO, ENTRA SEMPRE NELLA TUA CERCHIA",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-27",
    "row": 27,
    "locator": "'Foglio1'!A27:N27",
    "fields": {
      "id": "DEM026",
      "tipo": "DEMONE",
      "nome": "ANEMOS",
      "elemento": "VENTO",
      "costo": "1V+3",
      "stelle": 1,
      "illustrazione": "anemos.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "LIBERA AMENOS: AGGIUNGI GRATIS ALLA TUA CERCHIA UN DEMONE CASUALE (NON A TUA SCELTA) DAL MAZZO EVOCAZIONI",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-28",
    "row": 28,
    "locator": "'Foglio1'!A28:N28",
    "fields": {
      "id": "DEM027",
      "tipo": "DEMONE",
      "nome": "NUE",
      "elemento": "VENTO",
      "costo": "2V",
      "stelle": 1,
      "illustrazione": "nue.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "PESCA UNA RISORSA E MOSTRALA: SE E' UNA CARTA VENTO PUOI RUBARE UNA CARTA CASUALE DALLA MANO DI UN MAGISTA",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-29",
    "row": 29,
    "locator": "'Foglio1'!A29:N29",
    "fields": {
      "id": "DEM028",
      "tipo": "DEMONE",
      "nome": "ORA",
      "elemento": "VENTO",
      "costo": "3V",
      "stelle": 1,
      "illustrazione": "ora.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "UNA VOLTA PER TURNO, QUANDO RIVELI UNA CARTA EVOCAZIONE, PUOI RIMISCHIARLA NEL MAZZO SENZA ATTIVARLA E RIVELARE LA SUCCESSIVA",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-30",
    "row": 30,
    "locator": "'Foglio1'!A30:N30",
    "fields": {
      "id": "DEM029",
      "tipo": "DEMONE",
      "nome": "TENGU",
      "elemento": "VENTO",
      "costo": "1V+1",
      "stelle": 2,
      "illustrazione": "tengu.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "QUANDO QUESTA CARTA LASCIA LA TUA CERCHIA SCEGLI: - UN MAGISTA A TUA SCELTA SCARTA 2 CARTE - RUBA 1 CARTA A CASO DALLA MANO DI UN MAGISTA",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-31",
    "row": 31,
    "locator": "'Foglio1'!A31:N31",
    "fields": {
      "id": "DEM030",
      "tipo": "DEMONE",
      "nome": "ARPIA",
      "elemento": "VENTO",
      "costo": "2V+3",
      "stelle": 2,
      "illustrazione": "arpia.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "SVOLGI UN'AZIONE EXTRA IN QUESTO TURNO",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-32",
    "row": 32,
    "locator": "'Foglio1'!A32:N32",
    "fields": {
      "id": "DEM031",
      "tipo": "DEMONE",
      "nome": "BANSHEE",
      "elemento": "VENTO",
      "costo": "2V+3",
      "stelle": 2,
      "illustrazione": "banshee.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "OGNI VOLTA CHE VIENE RUBATA UNA CARTA DALLA MANO DI UN MAGISTA PUOI PESCARE UNA CARTA (FINO AL LIMITE DI CARTE IN MANO)",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-33",
    "row": 33,
    "locator": "'Foglio1'!A33:N33",
    "fields": {
      "id": "DEM032",
      "tipo": "DEMONE",
      "nome": "STOLAS",
      "elemento": "VENTO",
      "costo": "2V+2",
      "stelle": 2,
      "illustrazione": "stolas.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "IN QUESTO TURNO OTTIENI 2 GEMME SCONFIGGENDO I BOSS",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-34",
    "row": 34,
    "locator": "'Foglio1'!A34:N34",
    "fields": {
      "id": "DEM033",
      "tipo": "DEMONE",
      "nome": "AAMON",
      "elemento": "VENTO",
      "costo": "3V+3",
      "stelle": 3,
      "illustrazione": "aamon.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "GUARDA LA MANO DI UN MAGISTA E DECIDI SE RUBARGLI UNA CARTA: SE LO FAI BLOCCA AAMON",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-35",
    "row": 35,
    "locator": "'Foglio1'!A35:N35",
    "fields": {
      "id": "DEM034",
      "tipo": "DEMONE",
      "nome": "LILITH",
      "elemento": "VENTO",
      "costo": "2V+4",
      "stelle": 3,
      "illustrazione": "lilith.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "SCEGLI 2 MAGISTI: QUESTI SI SCAMBIANO TUTTE LE CARTE NELLE RISPETTIVE MANI",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-36",
    "row": 36,
    "locator": "'Foglio1'!A36:N36",
    "fields": {
      "id": "DEM035",
      "tipo": "DEMONE",
      "nome": "ZIZ",
      "elemento": "VENTO",
      "costo": "4V+4",
      "stelle": 3,
      "illustrazione": "ziz.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "SCARTA UNA CARTA VENTO: PESCA 2 CARTE",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-37",
    "row": 37,
    "locator": "'Foglio1'!A37:N37",
    "fields": {
      "id": "DEM036",
      "tipo": "DEMONE",
      "nome": "CAMAZOTZ",
      "elemento": "VENTO",
      "costo": "3V+2",
      "stelle": 3,
      "illustrazione": "camazotz.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "SCARTA ALMENO 3V PER RUBARE IL DEMONE DI UN MAGISTA: SE LO FAI BLOCCA CAMAZOTZ",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-38",
    "row": 38,
    "locator": "'Foglio1'!A38:N38",
    "fields": {
      "id": "DEM037",
      "tipo": "DEMONE",
      "nome": "CLURICAUNO",
      "elemento": "FUOCO",
      "costo": 0,
      "stelle": 1,
      "illustrazione": "cluricauno.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": "passiva",
      "a_azione": null,
      "a_entrata": "DISTRUGGI UN MANUFATTO IN GIOCO",
      "a_passiva": "QUANDO VIENE RIVELATO, ENTRA SEMPRE NELLA TUA CERCHIA",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-39",
    "row": 39,
    "locator": "'Foglio1'!A39:N39",
    "fields": {
      "id": "DEM038",
      "tipo": "DEMONE",
      "nome": "JINN",
      "elemento": "FUOCO",
      "costo": "1F+2",
      "stelle": 1,
      "illustrazione": "jinn.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "SCEGLI E ATTIVA UNO DEI SEGUENTI EFFETTI: - AUMENTA DI 2 IL LV * DI QUESTA CARTA FINO A FINE TURNO - PESCA 2 RISORSE",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-40",
    "row": 40,
    "locator": "'Foglio1'!A40:N40",
    "fields": {
      "id": "DEM039",
      "tipo": "DEMONE",
      "nome": "IMP",
      "elemento": "FUOCO",
      "costo": "1F+3",
      "stelle": 1,
      "illustrazione": "imp.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "SCAMBIA UN TUO DEMONE ATTIVO CON UNO LIBERO: SE LO FAI BLOCCA IMP",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-41",
    "row": 41,
    "locator": "'Foglio1'!A41:N41",
    "fields": {
      "id": "DEM040",
      "tipo": "DEMONE",
      "nome": "BASAN",
      "elemento": "FUOCO",
      "costo": "2F",
      "stelle": 1,
      "illustrazione": "basan.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "BLOCCA UN DEMONE",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-42",
    "row": 42,
    "locator": "'Foglio1'!A42:N42",
    "fields": {
      "id": "DEM041",
      "tipo": "DEMONE",
      "nome": "BABI",
      "elemento": "FUOCO",
      "costo": "1F+2",
      "stelle": 2,
      "illustrazione": "babi.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "QUANDO LASCIA LA TUA CERCHIA, BABI ENTRA IN QUELLA DEL MAGISTA DI TURNO DOPO DI TE",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-43",
    "row": 43,
    "locator": "'Foglio1'!A43:N43",
    "fields": {
      "id": "DEM041",
      "tipo": "DEMONE",
      "nome": "RAKTABIJA",
      "elemento": "FUOCO",
      "costo": "1F+3",
      "stelle": 2,
      "illustrazione": "raktabija.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "QUANDO VIENE LIBERATO, PUOI FAR TORNARE RAKTABIJA NELLA TUA CERCHIA GRATIS",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-44",
    "row": 44,
    "locator": "'Foglio1'!A44:N44",
    "fields": {
      "id": "DEM043",
      "tipo": "DEMONE",
      "nome": "RYUTO",
      "elemento": "FUOCO",
      "costo": "2F+2",
      "stelle": 2,
      "illustrazione": "ryuto.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "PER OGNI DEMONE LV 1* ATTIVO NELLA TUA CERCHIA, RYUTO GUADAGNA 1 LV*",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-45",
    "row": 45,
    "locator": "'Foglio1'!A45:N45",
    "fields": {
      "id": "DEM044",
      "tipo": "DEMONE",
      "nome": "HULI",
      "elemento": "FUOCO",
      "costo": "2F+3",
      "stelle": 2,
      "illustrazione": "huli.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "SCARTA UNA CARTA: PRENDI UNO SPOSTASTELLE DAGLI SCARTI",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-46",
    "row": 46,
    "locator": "'Foglio1'!A46:N46",
    "fields": {
      "id": "DEM045",
      "tipo": "DEMONE",
      "nome": "ORIAS",
      "elemento": "FUOCO",
      "costo": "2F+1",
      "stelle": 3,
      "illustrazione": "orias.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "PRENDI UNO SPOSTASTELLE NEL MAZZO",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-47",
    "row": 47,
    "locator": "'Foglio1'!A47:N47",
    "fields": {
      "id": "DEM046",
      "tipo": "DEMONE",
      "nome": "MOLOCH",
      "elemento": "FUOCO",
      "costo": "3F+4",
      "stelle": 3,
      "illustrazione": "moloch.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "PER OGNI GEMMA IN TUO POSSESSO, MOLOCH GUADAGNA 1 LV*",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-48",
    "row": 48,
    "locator": "'Foglio1'!A48:N48",
    "fields": {
      "id": "DEM047",
      "tipo": "DEMONE",
      "nome": "BAFOMETTO",
      "elemento": "FUOCO",
      "costo": "4F+3",
      "stelle": 3,
      "illustrazione": "bafometto.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "QUESTO DEMONE DIVENTA LV 5* FINO ALLA FINE DEL TURNO",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-49",
    "row": 49,
    "locator": "'Foglio1'!A49:N49",
    "fields": {
      "id": "DEM048",
      "tipo": "DEMONE",
      "nome": "TIFONE",
      "elemento": "FUOCO",
      "costo": "5F+2",
      "stelle": 3,
      "illustrazione": "rifone.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "PUOI LIBERARE UN DEMONE O FAR SCARTARE IL DEMONE BOSS DI UN MAGISTA  A TUA SCELTA",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-50",
    "row": 50,
    "locator": "'Foglio1'!A50:N50",
    "fields": {
      "id": "DEM049",
      "tipo": "DEMONE",
      "nome": "DOMOVOY",
      "elemento": "ETERE",
      "costo": 0,
      "stelle": 1,
      "illustrazione": "domovoy.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": "passiva",
      "a_azione": null,
      "a_entrata": "SCEGLI UN MANUFATTO ATTIVO: L'ABILITA' A O P DI IRATXO COPIA QUELLA DEL MANUFATTO",
      "a_passiva": "QUANDO VIENE RIVELATO, ENTRA SEMPRE NELLA TUA CERCHIA",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-51",
    "row": 51,
    "locator": "'Foglio1'!A51:N51",
    "fields": {
      "id": "DEM050",
      "tipo": "DEMONE",
      "nome": "NEKOMATA",
      "elemento": "ETERE",
      "costo": "2E",
      "stelle": 1,
      "illustrazione": "nekomata.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "RIMISCHIA NEKOMATA NEL MAZZO EVOCAZIONE: PESCA 3 RISORSE",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-52",
    "row": 52,
    "locator": "'Foglio1'!A52:N52",
    "fields": {
      "id": "DEM051",
      "tipo": "DEMONE",
      "nome": "BAKU",
      "elemento": "ETERE",
      "costo": "2E.+1",
      "stelle": 1,
      "illustrazione": "baku.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "BLOCCA UN DEMONE NELLA TUA CERCHIA: AUMENTA IL LIVELLO * DI BAKU DI UN VALORE PARI AL LIVELLO * DEL DEMONE BLOCCATO",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-53",
    "row": 53,
    "locator": "'Foglio1'!A53:N53",
    "fields": {
      "id": "DEM052",
      "tipo": "DEMONE",
      "nome": "GUAEKO",
      "elemento": "ETERE",
      "costo": "1E.+3",
      "stelle": 1,
      "illustrazione": "guaeko.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "PESCA UNA RISORSA SE E' UNA PERGAMENA MOSTRALA E PESCA UN'ALTRA RISORSA",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-54",
    "row": 54,
    "locator": "'Foglio1'!A54:N54",
    "fields": {
      "id": "DEM053",
      "tipo": "DEMONE",
      "nome": "SIBILLA",
      "elemento": "ETERE",
      "costo": "4E.+3",
      "stelle": 2,
      "illustrazione": "sibilla.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "UNA VOLTA PER TURNO PUOI GUARDARE LE PRIME 3 RISORSE DEL MAZZO: PRENDINE UNA E RIMISCHIA LE ALTRE 2",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-55",
    "row": 55,
    "locator": "'Foglio1'!A55:N55",
    "fields": {
      "id": "DEM054",
      "tipo": "DEMONE",
      "nome": "AMMIT",
      "elemento": "ETERE",
      "costo": 3,
      "stelle": 2,
      "illustrazione": "ammit.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "PESCA E RIVELA UNA RISORSA: SE SI TRATTA DI UN ELEMENTO PESCANE UN'ALTRA",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-56",
    "row": 56,
    "locator": "'Foglio1'!A56:N56",
    "fields": {
      "id": "DEM055",
      "tipo": "DEMONE",
      "nome": "PUKA",
      "elemento": "ETERE",
      "costo": "2E",
      "stelle": 2,
      "illustrazione": "puka.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "NON SPENDI AZIONI PER EVOCARE PUKA",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-57",
    "row": 57,
    "locator": "'Foglio1'!A57:N57",
    "fields": {
      "id": "DEM056",
      "tipo": "DEMONE",
      "nome": "GLASYABO",
      "elemento": "ETERE",
      "costo": "3E.+2",
      "stelle": 2,
      "illustrazione": "glasyabo.png",
      "descrizione": null,
      "abilità_1_tipo": "entrata",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": "UN MAGISTA A TUA SCELTA LIBERA UN SUO DEMONE",
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-58",
    "row": 58,
    "locator": "'Foglio1'!A58:N58",
    "fields": {
      "id": "DEM057",
      "tipo": "DEMONE",
      "nome": "EL COCO",
      "elemento": "ETERE",
      "costo": 1,
      "stelle": 3,
      "illustrazione": "el_coco.png",
      "descrizione": null,
      "abilità_1_tipo": "passiva",
      "abilità_2_tipo": null,
      "a_azione": null,
      "a_entrata": null,
      "a_passiva": "SE SI TROVA NELLA TUA CERCHIA A INIZIO TURNO, PESCA UNA CARTA E POI SCARTANE 2, ALTRIMENTI LIBERA EL COCO",
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-59",
    "row": 59,
    "locator": "'Foglio1'!A59:N59",
    "fields": {
      "id": "DEM058",
      "tipo": "DEMONE",
      "nome": "MAMMON",
      "elemento": "ETERE",
      "costo": "5E.+2",
      "stelle": 3,
      "illustrazione": "mammon.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "PESCA UNA RISORSA E MOSTRALA: OGNI VOLTA CHE IL VALORE E' INFERIORE A 3 RIPETI QUESTO EFFETTO SENZA SPENDERE AZIONI (FINO AL LIMITE DI CARTE IN MANO)",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-60",
    "row": 60,
    "locator": "'Foglio1'!A60:N60",
    "fields": {
      "id": "DEM059",
      "tipo": "DEMONE",
      "nome": "ORIONE",
      "elemento": "ETERE",
      "costo": "4E.+4",
      "stelle": 3,
      "illustrazione": "orione.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "SCAMBIA 2 DEMONI DELLO STESSO ELEMENTO PRESENTI IN CERCHIE DIVERSE, POI BLOCCA ORIONE",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  },
  {
    "id": "workbook-foglio1-row-61",
    "row": 61,
    "locator": "'Foglio1'!A61:N61",
    "fields": {
      "id": "DEM060",
      "tipo": "DEMONE",
      "nome": "DULLAHAN",
      "elemento": "ETERE",
      "costo": "2E.+4",
      "stelle": 3,
      "illustrazione": "dullahan.png",
      "descrizione": null,
      "abilità_1_tipo": "azione",
      "abilità_2_tipo": null,
      "a_azione": "USA L'ABILITA' E DI UN DEMONE PRESENTE IN UNA CERCHIA. OGNI ABILITA' PUO' ESSERE USATA UNA SOLA VOLTA",
      "a_entrata": null,
      "a_passiva": null,
      "template": null
    }
  }
];

export const WORKBOOK_DEMONS: readonly WorkbookDemonRow[] = Object.freeze(sourceRows.map(row => Object.freeze({
  ...row,
  fields: Object.freeze(row.fields),
})));

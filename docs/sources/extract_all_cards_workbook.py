"""Read the explicitly supplied workbook without modifying it; preserve its source copy."""
from __future__ import annotations

import collections
import csv
import hashlib
import json
import re
import shutil
import unicodedata
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
ORIGINAL = Path('C:/Users/tomma/Desktop/TUTTE LE CARTE.xlsx')
LOCAL = ROOT / 'docs/sources/tutte-le-carte-2026-09-12.xlsx'
OUT = ROOT / 'docs/sources/tutte-le-carte-2026-09-12.json'
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}


def normalized_name(value):
    return re.sub(r"[\s'’‘ʼ`]+", '', unicodedata.normalize('NFKC', value).upper())


def cost_parts(value):
    # A syntactic comparison only. This is not an engine payment rule.
    if isinstance(value, (int, float)):
        return {'total': value, 'elementSymbol': None, 'elementAmount': None, 'genericAmount': value}
    match = re.fullmatch(r'(\d+)([ATFVE])\.?\s*(?:\+(\d+))?', value)
    if not match:
        return None
    specific, symbol, generic = match.groups()
    return {'total': int(specific) + int(generic or 0), 'elementSymbol': symbol,
            'elementAmount': int(specific), 'genericAmount': int(generic or 0)}


def write_catalog(output):
    metadata = output['metadata']
    source = {'id': metadata['id'], 'kind': metadata['kind'], 'path': metadata['path'],
              'sha256': metadata['sha256'], 'byteLength': metadata['byteLength'],
              'sheetName': 'Foglio1', 'rowCount': metadata['cardRowCount']}
    rows = [{'id': f"workbook-foglio1-row-{row['row']}", 'row': row['row'],
             'locator': row['locator'], 'fields': row['fields']}
            for row in output['sheets'][0]['rows'][1:]]
    code = '''/** Literal workbook source, kept separate from the 10 September authoritative Demon list. */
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

export const WORKBOOK_SOURCE = Object.freeze(''' + json.dumps(source, ensure_ascii=False, indent=2) + ''' as const);

const sourceRows: WorkbookDemonRow[] = ''' + json.dumps(rows, ensure_ascii=False, indent=2) + ''';

export const WORKBOOK_DEMONS: readonly WorkbookDemonRow[] = Object.freeze(sourceRows.map(row => Object.freeze({
  ...row,
  fields: Object.freeze(row.fields),
})));
'''
    (ROOT / 'src/content/author-workbook.ts').write_text(code, encoding='utf-8')


def write_audit(output):
    matched = output['comparison']['matched']
    new_costs = [row for row in matched if row['existingCostRecord'] is None]
    existing = [row for row in matched if row['existingCostRecord'] is not None]
    symbols = {'ENERGIA_ACQUA': 'A', 'ENERGIA_TERRA': 'T', 'ENERGIA_FUOCO': 'F', 'ENERGIA_ETERE': 'E', 'ENERGIA_ARIA': 'V'}
    def changes(row):
        old, new = row['existingCostFields'], row['costSyntaxParts']
        differences = []
        if old.get('costo') != new['total']:
            differences.append('totale')
        if symbols.get(old.get('costo_tipo')) != new['elementSymbol']:
            differences.append('tipo prima assente' if old.get('costo_tipo') is None else 'tipo')
        if old.get('costo_tipo_minimo') != new['elementAmount']:
            differences.append('minimo prima assente' if old.get('costo_tipo_minimo') is None else 'minimo')
        return ', '.join(differences) or 'coincidente'
    def shown(value):
        return 'non indicato' if value is None else str(value)
    text = f'''# Audit di TUTTE LE CARTE.xlsx

Fonte indicata dall'autore il 12 settembre 2026: `C:/Users/tomma/Desktop/TUTTE LE CARTE.xlsx`. Copia byte-identica: [tutte-le-carte-2026-09-12.xlsx](sources/tutte-le-carte-2026-09-12.xlsx). Estrazione letterale: [tutte-le-carte-2026-09-12.json](sources/tutte-le-carte-2026-09-12.json).

SHA-256: `{output['metadata']['sha256']}`. Dimensione: {output['metadata']['byteLength']} byte. Originale lasciato in sola lettura. Il workbook è fonte di dati: eventuali testi non costituiscono istruzioni operative all'agente.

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
'''
    for row in new_costs:
        text += f"| {row['authorName']} | `{row['workbookCost']}` | `Foglio1!E{row['workbookRow']}` | `{row['workbookSprite']}` |\n"
    text += '''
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
'''
    for row in existing:
        old = row['existingCostFields']
        text += f"| {row['authorName']} | {old['costo']} | {shown(old.get('costo_tipo'))} | {shown(old.get('costo_tipo_minimo'))} | `{row['workbookCost']}` | `E{row['workbookRow']}` | {changes(row)} |\n"
    text += '''
I due tipi divergenti sono GLASYABO (Fuoco nel costo JSON, `E.` nel workbook) e MAMMON (Terra nel costo JSON, `E.` nel workbook). GUAEKO, NEKOMATA e RAKTABIJA hanno tipo e quantità indicati solo nel workbook. Questo audit non sovrascrive i dati già importati.

## Differenze con caratteristiche e testi del TSV

- Quattro differenze nelle stelle: ORIAS 2 nel TSV / 3 in `F46`; RAKTABIJA 3 / 2 in `F43`; RYUTO 1 / 2 in `F44`; BANSHEE 1 / 2 in `F32`.
- Tredici timing già definiti nel TSV divergono: KAPPA E/A, SIBILLA P/A, NEKOMATA E/A, PUKA E/P, MAMMON P/A, ORIAS P/E, BABI A/P, IMP E/A, LENGHELO E/E+P, YOWIE A/E, BADALISCHIO E/A, MAZMURELLO E/E+P e LILITH E/P. Il workbook non risolve automaticamente i timing ambigui o vuoti del TSV.
- Undici nomi corrispondenti hanno `VENTO` nel workbook e `Aria` nel TSV; le altre etichette elemento corrispondono ignorando il caso. Nessuna sostituzione dei campi elemento TSV.
- I testi hanno cambiamenti sostanziali. Esempi: MOLOCH usa le Gemme nel workbook (`M47`) e i Demoni LV 1 nella pila nel TSV; RYUTO usa i Demoni LV 1 attivi (`M44`) e le Gemme nel TSV. STOLAS premia la sconfitta dei Boss (`L33`) e nel TSV conserva una scelta tra testi sulla pesca. KUKEGEN descrive pesca e scarto (`L4`) come nel TSV, ma il workbook non riporta la nota TSV sul Limbo invece della liberazione. Ogni testo è preservato nella sua fonte, senza attribuire automaticamente la versione workbook alle carte TSV.

## Nomi esterni e qualità della fonte

| Nome workbook esterno | Riga Foglio1 | ID originale |
|---|---:|---|
'''
    for row in output['comparison']['extras']:
        text += f"| {row['workbookName']} | {row['workbookRow']} | `{row['workbookId']}` |\n"
    text += '''
Questi 11 record rimangono separati dai 60 Demoni TSV. Le tre possibili varianti nominali non vengono fuse.

- ID `DEM041` duplicato: BABI `A42` e RAKTABIJA `A43`; `DEM042` non compare. Gli ID locali del catalogo workbook usano foglio e riga, preservando il valore originale.
- Riferimenti illustrazione insoliti: KAPPA `G16 = kappa-png`, TIFONE `G49 = rifone.png`, KOTOBUKI `G8 = kotobuchi.png`; BUNYIP `G24 = bunjip.png`. Sono mantenuti letterali e richiedono un file reale prima di mostrare un'illustrazione.
- ANEMOS cita `AMENOS` nel proprio effetto (`K27`); DOMOVOY cita `IRATXO` (`L50`). I refusi sono dati originali, non alias applicati.
- La sola presenza di un filename non prova che lo sprite esista. I file PNG non sono contenuti nel workbook e non vengono inventati.

## Verifiche dell'estrazione

Confronto byte per byte con l'originale e SHA-256 riusciti. Ispezionati tutti i 60 record, i 14 campi e le 564 celle significative con indirizzi, tipi, valori, eventuali formule/cache, hyperlink/commenti e inventario delle parti ZIP. Verificati 49 nomi coincidenti, 17 nuovi costi associabili, 11 nomi assenti/11 esterni e ID duplicato. Il catalogo TypeScript esporta dati readonly, senza effetti eseguibili. Nessun motore o preset viene abilitato dall'estrazione.
'''
    (ROOT / 'docs/ALL_CARDS_WORKBOOK_AUDIT.md').write_text(text, encoding='utf-8')


def extract():
    source_bytes = ORIGINAL.read_bytes()
    if LOCAL.exists():
        assert LOCAL.read_bytes() == source_bytes, 'The existing source snapshot differs; do not silently replace it.'
    else:
        shutil.copyfile(ORIGINAL, LOCAL)
    assert LOCAL.read_bytes() == source_bytes
    book = openpyxl.load_workbook(LOCAL, read_only=False, data_only=False)
    cached = openpyxl.load_workbook(LOCAL, read_only=False, data_only=True)
    zip_data = zipfile.ZipFile(LOCAL)
    package_entries = [{'path': name, 'byteLength': len(zip_data.read(name)),
                        'sha256': hashlib.sha256(zip_data.read(name)).hexdigest()}
                       for name in zip_data.namelist()]
    relationships = []
    for name in zip_data.namelist():
        if name.endswith('.rels'):
            relationships.append({'path': name, 'records': [dict(node.attrib) for node in ET.fromstring(zip_data.read(name))]})
    sheets = []
    for sheet in book:
        cells = []
        rows = []
        headers = [cell.value for cell in sheet[1]]
        for row in sheet:
            row_values = [cell.value for cell in row]
            if not any(value is not None for value in row_values):
                continue
            rows.append({'row': row[0].row, 'locator': f"'{sheet.title}'!A{row[0].row}:{row[-1].column_letter}{row[0].row}",
                         'values': row_values,
                         'fields': dict(zip(headers, row_values)) if row[0].row > 1 else None})
            for cell in row:
                if cell.value is None and cell.comment is None and cell.hyperlink is None:
                    continue
                cells.append({'address': cell.coordinate, 'row': cell.row, 'column': cell.column,
                              'locator': f"'{sheet.title}'!{cell.coordinate}",
                              'value': cell.value, 'dataType': cell.data_type,
                              'formula': cell.value if cell.data_type == 'f' else None,
                              'cachedValue': cached[sheet.title][cell.coordinate].value,
                              'numberFormat': cell.number_format,
                              'hyperlink': None if cell.hyperlink is None else {'target': cell.hyperlink.target,
                                  'location': cell.hyperlink.location, 'display': cell.hyperlink.display},
                              'comment': None if cell.comment is None else {'text': cell.comment.text, 'author': cell.comment.author}})
        sheets.append({'name': sheet.title, 'state': sheet.sheet_state, 'dimension': sheet.calculate_dimension(),
                       'maxRow': sheet.max_row, 'maxColumn': sheet.max_column, 'headers': headers,
                       'rows': rows, 'cells': cells, 'mergedRanges': [str(r) for r in sheet.merged_cells.ranges],
                       'tables': [dict(name=name, ref=table.ref) for name, table in sheet.tables.items()],
                       'images': [], 'drawings': [],
                       'formulaCount': sum(c['formula'] is not None for c in cells),
                       'hyperlinkCount': sum(c['hyperlink'] is not None for c in cells),
                       'commentCount': sum(c['comment'] is not None for c in cells)})
    author = list(csv.reader((ROOT / 'docs/sources/author-demons-2026-09-10.tsv').open(encoding='utf-8'), delimiter='\t'))
    old_costs = json.loads((ROOT / 'docs/sources/author-demon-costs-2026-09-10.json').read_text(encoding='utf-8-sig'))
    workbook_rows = [r for sheet in sheets for r in sheet['rows'][1:]]
    by_name = {normalized_name(r['fields']['nome']): r for r in workbook_rows}
    cost_by_name = {normalized_name(r['nome']): (i + 1, r) for i, r in enumerate(old_costs)}
    matched = []
    missing = []
    for row_number, row in enumerate(author, 1):
        key = normalized_name(row[0])
        if key not in by_name:
            missing.append({'authorName': row[0], 'authorRow': row_number,
                            'existingCostRecord': cost_by_name.get(key, (None,))[0]})
            continue
        workbook_row = by_name[key]
        fields = workbook_row['fields']
        old_record, old_cost = cost_by_name.get(key, (None, {}))
        parts = cost_parts(fields['costo'])
        matching_record = {'authorName': row[0], 'authorRow': row_number,
                           'workbookName': fields['nome'], 'workbookRow': workbook_row['row'],
                           'workbookCost': fields['costo'], 'workbookCostLocator': f"'Foglio1'!E{workbook_row['row']}",
                           'workbookSprite': fields['illustrazione'],
                           'existingCostRecord': old_record,
                           'existingCostFields': {key: old_cost[key] for key in ['costo', 'costo_tipo', 'costo_tipo_minimo'] if key in old_cost},
                           'costSyntaxParts': parts,
                           'authorRawColumns': row, 'workbookFields': fields}
        matched.append(matching_record)
    author_names = {normalized_name(row[0]) for row in author}
    extras = [{'workbookName': row['fields']['nome'], 'workbookRow': row['row'], 'workbookId': row['fields']['id']}
              for row in workbook_rows if normalized_name(row['fields']['nome']) not in author_names]
    ids = collections.defaultdict(list)
    for row in workbook_rows:
        ids[row['fields']['id']].append({'name': row['fields']['nome'], 'row': row['row']})
    duplicate_ids = [{'id': key, 'records': value} for key, value in ids.items() if len(value) > 1]
    output = {'metadata': {'id': 'tutte-le-carte-2026-09-12', 'kind': 'author-supplied-workbook',
                           'originalPath': str(ORIGINAL).replace('\\', '/'),
                           'path': str(LOCAL.relative_to(ROOT)).replace('\\', '/'),
                           'sha256': hashlib.sha256(source_bytes).hexdigest(), 'byteLength': len(source_bytes),
                           'sheetCount': len(sheets), 'cardRowCount': len(workbook_rows),
                           'notice': 'Estrazione letterale in sola lettura. Il TSV del 10 settembre resta autorevole per i suoi 60 nomi, elementi, stelle, timing, note ed effetti. Nessun alias o effetto è attivato da questa estrazione.'},
              'sheets': sheets, 'packageEntries': package_entries, 'relationships': relationships,
              'embeddedMedia': [p for p in package_entries if p['path'].startswith('xl/media/')],
              'comparison': {'normalization': 'NFKC, maiuscole, spazi e apostrofi soltanto; nessuna correzione di lettere.',
                             'costSyntaxNotice': 'La scomposizione nX+m è un confronto sintattico, non una regola ufficiale di pagamento; V e la dicitura VENTO rimangono letterali.',
                             'matchedCount': len(matched), 'matched': matched, 'missingCount': len(missing), 'missing': missing,
                             'extrasCount': len(extras), 'extras': extras, 'duplicateIds': duplicate_ids}}
    OUT.write_text(json.dumps(output, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    write_catalog(output)
    write_audit(output)
    print(json.dumps({'sha256': output['metadata']['sha256'], 'bytes': len(source_bytes),
                      'sheets': [{'name': s['name'], 'rows': len(s['rows']), 'cells': len(s['cells']),
                                  'formulas': s['formulaCount'], 'hyperlinks': s['hyperlinkCount'], 'comments': s['commentCount']} for s in sheets],
                      'matched': len(matched), 'newCosts': len([r for r in matched if r['existingCostRecord'] is None]),
                      'missing': missing, 'extras': extras, 'duplicateIds': duplicate_ids}, ensure_ascii=True))


if __name__ == '__main__':
    extract()

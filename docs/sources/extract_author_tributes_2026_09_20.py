"""Read only the author-requested rifornimenti sheet; preserve raw cells and copy sources."""
from pathlib import Path
import hashlib
import json
import re
import shutil
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'materiale/lista_carte_2020260917.xlsx'
NS = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with zipfile.ZipFile(SOURCE) as archive:
    strings = []
    if 'xl/sharedStrings.xml' in archive.namelist():
        strings = [''.join(n.itertext()) for n in ET.fromstring(archive.read('xl/sharedStrings.xml')).findall('s:si', NS)]
    workbook = ET.fromstring(archive.read('xl/workbook.xml'))
    sheet = next(s for s in workbook.find('s:sheets', NS) if s.attrib['name'] == 'rifornimenti')
    rel_id = sheet.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']
    rel = next(r for r in ET.fromstring(archive.read('xl/_rels/workbook.xml.rels')) if r.attrib['Id'] == rel_id)
    target = rel.attrib['Target'].lstrip('/')
    if not target.startswith('xl/'):
        target = 'xl/' + target
    raw_rows = []
    for row in ET.fromstring(archive.read(target)).findall('s:sheetData/s:row', NS):
        cells = {}
        for cell in row.findall('s:c', NS):
            value = cell.find('s:v', NS)
            text = value.text if value is not None else ''
            if cell.attrib.get('t') == 's':
                text = strings[int(text)]
            elif cell.attrib.get('t') == 'inlineStr':
                text = ''.join(t.text or '' for t in cell.findall('.//s:t', NS))
            cells[re.sub(r'\d+', '', cell.attrib['r'])] = text or ''
        if any(cells.values()):
            raw_rows.append({'row': int(row.attrib['r']), 'cells': cells})
data = {'source': str(SOURCE), 'sha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest(), 'sheet': 'rifornimenti', 'rows': raw_rows}
assert len(raw_rows) == 74 and raw_rows[0]['row'] == 1
snapshot = ROOT / 'docs/sources/author-tributes-2026-09-20.xlsx'
shutil.copyfile(SOURCE, snapshot)
(ROOT / 'docs/sources/author-tributes-2026-09-20.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
manifest = json.loads((ROOT / 'output/imagegen/nuovi-elementi/manifest.json').read_text(encoding='utf-8-sig'))
entries = manifest['entries']
def normal(text):
    return re.sub(r'\s+', '', text.lower()).replace('−', '-')
rows = []
for item in raw_rows[1:]:
    cells = item['cells']
    row = {'row': item['row'], **{key: re.sub(r'\s+', ' ', cells.get(col, '')).strip() for key, col in zip(['category', 'value', 'type1', 'type2', 'name', 'timing', 'effect', 'challenge'], 'ABCDEFGH')}}
    row['value'] = int(row['value']) if row['value'] else None
    if row['row'] <= 37:
        entry = next(e for e in entries if row['category'] in [s.strip() for s in e['category'].split('/')] and normal(row['challenge']) == normal(e['challenge']))
        dest = ROOT / 'src/client/public/cards/tributes' / entry['file']
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(entry['path'], dest)
        row['imagePath'] = '/cards/tributes/' + dest.name
        row['imageSource'] = entry['path']
        row['imageSha256'] = hashlib.sha256(dest.read_bytes()).hexdigest()
    rows.append(row)
(ROOT / 'src/content/author-tributes-data.ts').write_text('/** Generated from the rifornimenti sheet; raw cells retained in docs/sources. */\nexport const AUTHOR_TRIBUTE_DATA = ' + json.dumps(rows, ensure_ascii=False, indent=2) + ' as const;\n', encoding='utf-8')
print(json.dumps({'rows': len(rows), 'sha256': data['sha256'], 'elementImages': len({r['imagePath'] for r in rows if 'imagePath' in r})}))

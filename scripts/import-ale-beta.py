"""Extract original card faces from the author PDF; never modify the originals.

Run with the bundled Python (pypdf and Pillow). The reviewed transcription lives
in docs/sources/ale-beta-2026-11-15.json; this script only extracts source pixels.
"""
from pathlib import Path
import hashlib
import json
import shutil
import sys
from pypdf import PdfReader
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('C:/Users/tomma/Desktop/15.11.26_nuovi demoni.pdf')
target = ROOT / 'docs/sources/ale-beta-2026-11-15.pdf'
if source.resolve() != target.resolve():
    shutil.copyfile(source, target)
reader = PdfReader(target)
out = ROOT / 'src/client/public/cards/ale-beta'
out.mkdir(parents=True, exist_ok=True)
groups = {
    (3, 0): ['ondina', 'fuocofatuo', 'salamandra', 'torquat', 'scijone'],
    (3, 1): ['pdf-leprecauno', 'pdf-domovoy', 'pdf-cluricauno', 'pdf-lenghelo', 'pdf-mazmurello'],
    (7, 0): ['kobolt', 'kukegen', 'jakalope'],
    (7, 1): ['selkie', 'kappa', 'zin'],
    (7, 2): ['nue', 'anemos', 'ora'],
    (7, 3): ['jinn', 'imp', 'basan'],
    (7, 5): ['gaueko', 'baku', 'puka'],
    (8, 1): ['yowie', 'badalischio', 'kotobuki', 'akerbeltz'],
    (8, 2): ['boto-cor-de-rosa', 'krampus', 'medusa', 'windigo'],
    (8, 3): ['tengu', 'arpia', 'banshee', 'stolas'],
    (8, 4): ['raktabija', 'babi', 'huli', 'ryutou'],
    (8, 5): ['nekomata', 'glasyabo', 'ammit', 'sibilla'],
    (11, 1): ['belfagor'],
    (11, 2): ['beleth', 'behemoth', 'golem'],
    (11, 3): ['hafgufa', 'kraken', 'bunjip', 'nyami-nyami'],
    (11, 4): ['aamon', 'lilith', 'ziz', 'camazotz'],
    (11, 5): ['orias', 'moloch', 'tifone', 'bafometto'],
    (11, 6): ['el-coco', 'mammon', 'orione', 'dullahan'],
    **{(16, i + 1): [name] for i, name in enumerate(['ymir', 'apep', 'chtulu', 'cipactli', 'surtr', 'lucifero', 'astaroth', 'quetzy', 'baba-yaga', 'mahakala'])},
}
assets = []
for (page, index), names in groups.items():
    image = reader.pages[page - 1].images[index].image.convert('RGB')
    w, h = image.size
    for column, name in enumerate(names):
        box = (round(column*w/len(names)), 0, round((column+1)*w/len(names)), h)
        filename = name + '.png'
        image.crop(box).save(out / filename)
        assets.append({'name': name, 'page': page, 'imageIndex': index, 'crop': box, 'imagePath': '/cards/ale-beta/' + filename,
                       'sha256': hashlib.sha256((out / filename).read_bytes()).hexdigest()})
manifest = {'source': target.name, 'sha256': hashlib.sha256(target.read_bytes()).hexdigest(), 'assets': assets}
attachment = ROOT / 'docs/sources/ale-beta-sprites-2026-11-29.png'
if attachment.exists():
    image = Image.open(attachment)
    names = ['lenghelo', 'bannik', 'mazmurello', 'imp', 'leprecauno']
    boxes = [(9, 2, 293, 403), (330, 2, 615, 403), (651, 0, 937, 404), (974, 2, 1259, 403), (1295, 2, 1580, 403)]
    manifest['attachment'] = {'source': attachment.name, 'sha256': hashlib.sha256(attachment.read_bytes()).hexdigest()}
    for name, box in zip(names, boxes):
        filename = f'sprite-{name}.png'
        image.crop(box).save(out / filename)
        assets.append({'name': name, 'source': attachment.name, 'crop': box, 'imagePath': '/cards/ale-beta/' + filename,
                       'sha256': hashlib.sha256((out / filename).read_bytes()).hexdigest()})
(ROOT / 'docs/sources/ale-beta-assets-2026-11-15.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(f'Extracted {len(assets)} card faces from {len(reader.pages)} pages.')

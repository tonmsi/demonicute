/** Compose the existing card art with the author's exact element assets, then export PNGs. */
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDirectory = 'materiale/10 X MAGIE';
const symbolDirectory = 'materiale/55 X ELEMENTI/ASSETS';
const exportDirectory = 'src/client/public/cards/tributes/magics-20260923';
const svgDirectory = 'output/magic-artwork-2026-09-23/svg';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const pngUri = bytes => `data:image/png;base64,${bytes.toString('base64')}`;
const xml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[char]));
const content = await readFile(resolve(root, 'src/content/author-tributes-data.ts'), 'utf8');
const rows = JSON.parse(content.slice(content.indexOf('=') + 1, content.lastIndexOf(' as const'))).filter(row => row.category === 'magie');
assert.equal(rows.length, 10);
const sources = [
  ['bididi-bodidi-bu', '11_BIDIDI BODIDI BU.png'],
  ['pranayama', '12_PRANAYAMA.png'],
  ['abracadabra', '13_ABRACADABRA.png'],
  ['karma-istantaneo', '14_KARMA ISTANTANEO.png'],
  ['psicacogia', '15_PSICACOGIA.png'],
  ['illuminazione', '16_ILLUMINAZIONE.png'],
  ['geomanzia', '17_GEOMANZIA.png'],
  ['richiamo-magico', '19_RICHIAMO MAGICO.png'],
  ['venerare-altri', '20_VENERARE ALTRI.png'],
  ['hocus-pocus', null],
];
const symbolNames = { Aria: 'VENTO.png', Acqua: 'ACQUA.png', Fuoco: 'FUOCO.png', Terra: 'TERRA.png', Etere: 'ETERE.png' };
const symbols = Object.fromEntries(await Promise.all(Object.entries(symbolNames).map(async ([element, filename]) => {
  const path = `${symbolDirectory}/${filename}`;
  const bytes = await readFile(resolve(root, path));
  return [element, { path, sha256: sha256(bytes), uri: pngUri(bytes) }];
})));
const fontBytes = await readFile(resolve(root, 'ASSETS/DemonicuteTypo-Regular.otf'));
const tributeSymbolSource = 'ASSETS/SIMBOLO TRIBUTO.svg.svg';
const tributeSymbolBytes = await readFile(resolve(root, tributeSymbolSource));
const tributeSymbolUri = `data:image/svg+xml;base64,${tributeSymbolBytes.toString('base64')}`;
await mkdir(resolve(root, exportDirectory), { recursive: true });
await mkdir(resolve(root, svgDirectory), { recursive: true });
const browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : { channel: 'chrome' }) });
const page = await browser.newPage({ viewport: { width: 744, height: 1039 }, deviceScaleFactor: 1 });
const entries = [];
try {
  for (const [index, row] of rows.entries()) {
    const [slug, originalFile] = sources[index];
    const source = originalFile ? `${sourceDirectory}/${originalFile}` : 'docs/sources/author-hocus-pocus-image-2026-09-23.png';
    const sourceBytes = await readFile(resolve(root, source));
    const sourceImage = pngUri(sourceBytes);
    const [, amount, element] = /^(-?\d+) (.+)$/.exec(row.challenge);
    assert.equal(Number(amount), -2);
    assert.equal(row.value, 2);
    assert.equal(row.type1, 'Etere');
    assert.equal(row.type2, 'Etere');
    const hocus = !originalFile;
    const imagePath = `/cards/tributes/magics-20260923/${slug}.png`;
    const output = resolve(root, `src/client/public${imagePath}`);
    if (hocus) {
      // This is a finished image supplied by the author, not a template to regenerate.
      const currentBytes = await readFile(output).catch(error => { if (error.code !== 'ENOENT') throw error; return null; });
      assert.ok(!currentBytes || sha256(currentBytes) === sha256(sourceBytes), 'Hocus Pocus was edited again: preserve the new author source before rebuilding.');
      await copyFile(resolve(root, source), output);
      assert.equal(sha256(await readFile(output)), sha256(sourceBytes));
      entries.push({ row: row.row, name: row.name, slug, imagePath, sha256: sha256(sourceBytes), source, sourceSha256: sha256(sourceBytes),
        svgPath: null, timing: row.timing, tribute: '2 Etere', challenge: row.challenge, originalIllustrationUnchanged: true, authorRevised: true,
        artworkMethod: 'Finished image replaced by the author on 23 September 2026; copied byte-for-byte without overlays or resizing.', symbols: [] });
      console.log(`${row.name}: author replacement preserved byte-for-byte`);
      continue;
    }
    const timingCorrection = ['abracadabra', 'psicacogia'].includes(slug);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="744" height="1039" viewBox="0 0 744 1039">
<title>${xml(row.name)} — Tributo 2 Etere — Sfida ${xml(row.challenge)}</title>
<desc>Valori dalla riga ${row.row} del foglio rifornimenti. Simboli originali incorporati senza ridisegno.</desc>
<defs><style>@font-face{font-family:Demonicute;src:url(data:font/otf;base64,${fontBytes.toString('base64')})}</style>
<image id="etere" width="64" height="64" href="${symbols.Etere.uri}"/></defs>
<image width="744" height="1039" preserveAspectRatio="none" href="${sourceImage}"/>
<!-- Replace only the numeric fields; the supplied artwork remains embedded unchanged. -->
<path fill="white" d="M620 44 Q625 39 631 44 L704 97 Q712 101 709 109 L686 194 Q684 202 676 202 H579 Q571 202 569 195 L543 109 Q539 101 547 95 Z"/>
<text x="563" y="145" fill="#242021" font-family="Arial,sans-serif" font-size="58" font-weight="900">−2</text>
<image x="640" y="89" width="55" height="65" href="${symbols[element].uri}"/>
<rect x="181" y="934" width="536" height="76" rx="36" fill="white"/>
<circle cx="378" cy="972" r="34" fill="#795994"/>
<svg x="355" y="941" width="46" height="62" viewBox="310 206 631 886"><image width="1254" height="1254" href="${tributeSymbolUri}"/></svg>
<text x="439" y="994" fill="#242021" font-family="Arial,sans-serif" font-size="74" font-weight="900">2</text><use href="#etere" x="506" y="940"/>
${timingCorrection ? '<rect x="74" y="787" width="62" height="91" rx="20" fill="#a64477"/><rect x="78" y="789" width="55" height="85" rx="19" fill="#c45395"/><text x="80" y="856" fill="white" font-family="Demonicute,Arial,sans-serif" font-size="75">A</text>' : ''}
</svg>`;
    const svgPath = `${svgDirectory}/${slug}.svg`;
    await writeFile(resolve(root, svgPath), svg);
    await page.setContent('<html><head><style>html,body{margin:0;width:744px;height:1039px;overflow:hidden}img{display:block;width:744px;height:1039px}</style></head><body><img id="card" alt="" /></body></html>');
    const imageUri = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
    await page.locator('#card').evaluate(async (image, src) => { image.src = src; await image.decode(); }, imageUri);
    await page.screenshot({ path: output, type: 'png', animations: 'disabled' });
    const exported = await readFile(output);
    // A real visual invariant: the central illustration is pixel-identical on the nine edited originals.
    const unchangedArt = await page.evaluate(async ([before, after]) => {
      const pixels = async src => {
        const image = new Image(); image.src = src; await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = 744; canvas.height = 1039;
        const context = canvas.getContext('2d'); context.drawImage(image, 0, 0, 744, 1039);
        return context.getImageData(60, 220, 640, 535).data;
      };
      const a = await pixels(before), b = await pixels(after);
      return a.every((value, i) => value === b[i]);
    }, [sourceImage, pngUri(exported)]);
    assert.equal(unchangedArt, true, `${row.name}: original illustration changed`);
    entries.push({ row: row.row, name: row.name, slug, imagePath, sha256: sha256(exported), source, sourceSha256: sha256(sourceBytes),
      svgPath, timing: row.timing, tribute: '2 Etere', challenge: row.challenge, originalIllustrationUnchanged: unchangedArt,
      artworkMethod: 'Original artwork embedded unchanged in SVG; updated numeric fields, exact author element and Tribute symbols.',
      tributeSymbol: { source: tributeSymbolSource, sha256: sha256(tributeSymbolBytes) },
      symbols: [element, 'Etere'].filter((value, i, all) => all.indexOf(value) === i).map(value => ({ element: value, source: symbols[value].path, sha256: symbols[value].sha256 })),
    });
    console.log(`${row.name}: exported with original Tribute symbol, original illustration unchanged`);
  }
} finally { await browser.close(); }
const manifest = { date: '2026-09-23', sourceWorkbook: 'docs/sources/author-tributes-2026-09-20.xlsx', sourceSheet: 'rifornimenti',
  requestedSourceDirectory: 'C:/Users/tomma/Desktop/demo/_due/materiale/10 X MAGIE', resolvedSourceDirectory: sourceDirectory,
  requestedSymbolDirectory: 'C:/Users/tomma/Desktop/demo/_due/materiale/55 X ELEMENTI/ASSETS', resolvedSymbolDirectory: symbolDirectory,
  notes: ['Original files unchanged.', 'The old 1,2,3... Stella! card remains outside both public decks.', 'Hocus Pocus is the finished replacement supplied by the author; preserve it without regeneration.', 'The nine other Magie use the original Tribute SVG instead of the word TRIBUTO.'], entries };
await writeFile(resolve(root, 'docs/sources/magic-artwork-2026-09-23.json'), JSON.stringify(manifest, null, 2) + '\n');
const definitions = Object.fromEntries(entries.map(entry => [entry.row, { imagePath: entry.imagePath, sha256: entry.sha256, source: entry.source,
  generatedIllustration: false, ...(entry.authorRevised ? { authorRevised: true } : {}) }]));
await writeFile(resolve(root, 'src/content/author-magic-artwork.ts'), '/** Generated by scripts/build-magic-artwork.mjs. Author symbols are embedded from the original ASSETS files. */\nexport const AUTHOR_MAGIC_ARTWORK: Readonly<Record<number, { imagePath: string; sha256: string; source: string; generatedIllustration: boolean; authorRevised?: boolean }>> = Object.freeze(' + JSON.stringify(definitions, null, 2) + ');\n');
console.log(`Saved ${entries.length} magic images to ${relative(root, resolve(root, exportDirectory))}`);

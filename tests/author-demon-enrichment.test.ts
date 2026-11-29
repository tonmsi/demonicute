import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { AUTHOR_DEMONS } from '../src/content/author-demons.js';
import { CURRENT_AUTHOR_DEMONS, resolveAuthorDemonId } from '../src/content/author-demon-confirmations.js';
import { AUTHOR_DEMON_ENRICHMENT_SUMMARY, getAuthorDemonPresentation, parseWorkbookCost } from '../src/content/author-demon-enrichment.js';
import { DEMON_SPRITES } from '../src/content/demon-sprites.js';

const id = (name: string) => AUTHOR_DEMONS.find(demon => demon.name === name)!.id;

test('the replacement workbook supplies 60 identities and 60 complete costs', () => {
  assert.deepEqual(AUTHOR_DEMON_ENRICHMENT_SUMMARY, {
    registered: 60, sourceRows: 60, workbookMatched: 60, costsAvailable: 60, costsMissing: 0,
    imagesAvailable: 60, imageFilesMissing: 0, workbookExtras: 0,
  });
  assert.equal(CURRENT_AUTHOR_DEMONS.length, AUTHOR_DEMONS.length);
  assert.equal(CURRENT_AUTHOR_DEMONS.find(demon => demon.name === 'ANEMOS')?.effectRaw, 'Un magista a tua scelta scarta una carta.');
  assert.equal(AUTHOR_DEMONS.find(demon => demon.name === 'ANEMOS')?.effectRaw, 'Un magista a tua scelta libera scarta una carta.');
  assert.equal(resolveAuthorDemonId('author-demon-pasan'), 'author-demon-basan');
  assert.equal(resolveAuthorDemonId('author-demon-leprecauno'), 'author-demon-leprechaun');
});

test('cost notation uses W for Acqua and A for Aria', () => {
  assert.deepEqual(parseWorkbookCost('3A+2'), { raw: '3A+2', total: 5, element: 'Aria', minimum: 3 });
  assert.deepEqual(parseWorkbookCost('3W'), { raw: '3W', total: 3, element: 'Acqua', minimum: 3 });
  assert.deepEqual(parseWorkbookCost('2E +5'), { raw: '2E+5', total: 7, element: 'Etere', minimum: 2 });
  assert.deepEqual(parseWorkbookCost(0), { raw: '0', total: 0, element: null, minimum: null });
  for (const invalid of [null, '', -1, Infinity, '2X+1', '2T-1']) assert.equal(parseWorkbookCost(invalid), null);
  const ziz = getAuthorDemonPresentation(id('ZIZ'));
  assert.deepEqual([ziz.costRaw, ziz.costTotal, ziz.costMinimum, ziz.costElement], ['3A+2', 5, 3, 'Aria']);
  assert.match(ziz.costSourceLabel, /lista_carte_2020260917\.xlsx/);
});

test('all Demons use the verified provisional image for their element', () => {
  assert.equal(DEMON_SPRITES.length, 60);
  for (const demon of AUTHOR_DEMONS) {
    const presentation = getAuthorDemonPresentation(demon.id);
    const sprite = DEMON_SPRITES.find(item => item.authorDemonId === demon.id)!;
    assert.equal(sprite.kind, 'provisional-element');
    assert.equal(presentation.artworkKind, 'provisional-element');
    assert.equal(presentation.imagePath, sprite.imagePath);
    const served = `src/client/public${sprite.imagePath}`;
    assert.equal(existsSync(served), true);
    assert.equal(createHash('sha256').update(readFileSync(served)).digest('hex'), sprite.sha256);
    assert.equal(createHash('sha256').update(readFileSync(sprite.sourcePath)).digest('hex'), sprite.sha256);
  }
});

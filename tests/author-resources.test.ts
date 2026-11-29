import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { AUTHOR_ELEMENT_RESOURCE_ROWS, AUTHOR_RESOURCE_EXCLUSIONS, AUTHOR_RESOURCE_ROWS, AUTHOR_RESOURCE_SUMMARY, AUTHOR_STARSHIFTER_ROWS } from '../src/content/author-resources.js';
import { countElementalStars } from '../src/engine/challenges.js';
import { ORIGINAL_ASSETS } from '../src/content/original-assets.js';

test('original resource variants partition all 55 Elementi and all 15 Spostastelle PNGs without collapsing 25 groups', () => {
  assert.deepEqual(AUTHOR_RESOURCE_SUMMARY, { sourceElementVariants: 55, sourceElementValueGroups: 25, sourceStarshifterVariants: 15,
    connectedElementVariants: 45, connectedStarshifterVariants: 1, connectedTotal: 46, excludedTotal: 24 });
  const numbers = [...AUTHOR_RESOURCE_ROWS, ...AUTHOR_RESOURCE_EXCLUSIONS].map(row => row.source.sourceCardNumber);
  assert.equal(new Set(numbers).size, 70);
  assert.deepEqual(numbers.sort((a, b) => a - b), Array.from({ length: 70 }, (_, index) => index + 21));
  assert.equal(new Set(AUTHOR_RESOURCE_ROWS.map(row => row.id)).size, 46);
  assert.equal(new Set(AUTHOR_ELEMENT_RESOURCE_ROWS.map(row => `${row.element}/${row.value}`)).size, 25);
  for (const element of ['Acqua', 'Aria', 'Etere', 'Fuoco', 'Terra']) {
    const rows = AUTHOR_ELEMENT_RESOURCE_ROWS.filter(row => row.element === element);
    assert.equal(rows.length, 9);
    assert.deepEqual(rows.map(row => row.value).sort(), [2, 3, 3, 3, 3, 4, 4, 5, 6]);
    assert.ok(rows.every(row => row.modifier));
  }
});

test('every connected and excluded resource points at unchanged source PNG bytes and its existing public copy', async () => {
  for (const row of [...AUTHOR_RESOURCE_ROWS, ...AUTHOR_RESOURCE_EXCLUSIONS]) {
    const source = await readFile(resolve(row.source.sourceFile));
    const served = await readFile(resolve('src/client/public', row.imagePath.slice(1)));
    assert.equal(createHash('sha256').update(source).digest('hex'), row.source.sha256, row.source.sourceFile);
    assert.equal(createHash('sha256').update(served).digest('hex'), row.source.sha256, row.imagePath);
    assert.equal(row.imagePath, `/cards/source-${row.source.sourceCardNumber}.png`);
    assert.equal(row.source.kind, 'author-original-png');
    assert.equal(row.source.locator, `${row.source.sourceFile}#card-${row.source.sourceCardNumber}`);
  }
});

test('all 90 delivered Tribute cards match the existing public copies byte for byte', async () => {
  const variants = ORIGINAL_ASSETS.flatMap(asset => asset.variants)
    .filter(variant => variant.id.startsWith('source-png-') && variant.sourceCardNumber !== undefined);
  assert.equal(variants.length, 90);
  assert.deepEqual(variants.map(variant => variant.sourceCardNumber).sort((a, b) => a! - b!), Array.from({ length: 90 }, (_, index) => index + 1));
  for (const variant of variants) {
    assert.match(variant.sourceFile, /^materiale\/(12 X MANUFATTI|10 X MAGIE|15 X SPOSTASTELLE|55 X ELEMENTI)\//);
    const source = await readFile(resolve(variant.sourceFile));
    const served = await readFile(resolve('src/client/public', variant.imagePath.slice(1)));
    assert.equal(createHash('sha256').update(source).digest('hex'), variant.sha256);
    assert.equal(createHash('sha256').update(served).digest('hex'), variant.sha256);
  }
});

test('upper challenge pentagons remain independent from lower Tributo values and affect their printed element', () => {
  const boost = AUTHOR_RESOURCE_ROWS.find(row => row.id === 'author-resource-39')!;
  assert.equal(boost.element, 'Terra');
  assert.equal(boost.value, 3);
  assert.deepEqual(boost.modifier, { kind: 'numeric', element: 'Acqua', amount: 2 });
  const water = { cardId: 'water', definitionId: 'water', element: 'Acqua', printed: 1, reference: 1 };
  const earth = { ...water, element: 'Terra' };
  assert.equal(countElementalStars(water, [boost.modifier!]).final, 3);
  assert.equal(countElementalStars(earth, [boost.modifier!]).final, 1);
  const extinguish = AUTHOR_RESOURCE_ROWS.find(row => row.id === 'author-resource-65')!;
  const protection = AUTHOR_RESOURCE_ROWS.find(row => row.id === 'author-resource-38')!;
  const fire = { ...water, element: 'Fuoco' };
  assert.equal(countElementalStars(fire, [extinguish.modifier!]).final, 0);
  assert.equal(countElementalStars(fire, [extinguish.modifier!, protection.modifier!]).final, 1);
  assert.equal(AUTHOR_ELEMENT_RESOURCE_ROWS.filter(row => row.modifier!.kind === 'numeric').length, 25);
  assert.equal(AUTHOR_ELEMENT_RESOURCE_ROWS.filter(row => row.modifier!.kind === 'zero').length, 10);
  assert.equal(AUTHOR_ELEMENT_RESOURCE_ROWS.filter(row => row.modifier!.kind === 'protect').length, 10);
});

test('Gem variants stay wholly excluded without losing the other cards sharing their printed value', () => {
  const excluded = AUTHOR_RESOURCE_EXCLUSIONS.filter(row => row.kind === 'element');
  assert.deepEqual(excluded.map(row => row.source.sourceCardNumber).sort((a, b) => a - b), [41, 44, 52, 55, 63, 66, 74, 77, 85, 88]);
  assert.equal(excluded.filter(row => row.rawModifier === '+1 [Gemma]').length, 5);
  assert.equal(excluded.filter(row => row.rawModifier === '−1 [Gemma]').length, 5);
  assert.ok(excluded.every(row => row.reason.includes('Gemma')));
  assert.ok(AUTHOR_RESOURCE_ROWS.some(row => row.id === 'author-resource-42' && row.value === 4 && row.element === 'Terra'));
  assert.ok(AUTHOR_RESOURCE_ROWS.some(row => row.id === 'author-resource-45' && row.value === 5 && row.element === 'Terra'));
  const confirmed = excluded.find(row => row.source.sourceCardNumber === 55)!;
  assert.equal(confirmed.element, 'Aria');
  assert.equal(confirmed.sourceElementName, 'Vento');
  assert.equal(confirmed.value, 5);
  assert.equal(confirmed.confirmation?.message, 'questo è 5 aria');
  assert.match(confirmed.confirmation?.locator ?? '', /author-resource-55-confirmation/);
  assert.match(confirmed.reason, /formula|proprietario|ambito/);
});

test('Spostastelle 31 preserves both alternative modes, fixed clockwise direction and the original Etere Tributo', () => {
  assert.equal(AUTHOR_STARSHIFTER_ROWS.length, 1);
  const row = AUTHOR_STARSHIFTER_ROWS[0];
  assert.equal(row.source.sourceCardNumber, 31);
  assert.equal(row.imagePath, '/cards/source-31.png');
  assert.deepEqual(row.starshifter, { clockwiseSteps: 2, refuseOrRedirectAndDraw: true });
  assert.equal(row.element, 'Etere');
  assert.equal(row.value, 2);
  assert.equal(row.modifier, undefined);
  assert.equal(row.printedText, 'IL BOSS RUOTA DI 2 POSIZIONI IN SENSO ORARIO\noppure\nRIFIUTA UNA SFIDA O INDIRIZZALA VERSO UN ALTRO MAGISTA. PESCA UNA CARTA');
  for (const sourceNumber of [32, 34]) {
    assert.ok(AUTHOR_RESOURCE_EXCLUSIONS.find(item => item.source.sourceCardNumber === sourceNumber)!.reason.includes('senza deviazione'));
    const gallery = ORIGINAL_ASSETS.find(item => item.variants.some(variant => variant.sourceCardNumber === sourceNumber))!;
    assert.ok(gallery.printedText!.includes('Rifiuta una sfida e pesca una carta.'));
    assert.ok(!gallery.description.includes('indirizzala'));
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { AUTHOR_DEMONS, AUTHOR_DEMON_SOURCE, AUTHOR_DEMONS_VERSION } from '../src/content/author-demons.js';

const expectedHash = '9be14003961ba9cc23ab4e3c4bf6eb8880e85dcf1fe0c6cd41b40adfd01b25b9';
const byName = (name: string) => AUTHOR_DEMONS.find(demon => demon.name === name)!;

test('the 17 September workbook snapshot is the complete authoritative 60-Demon source', async () => {
  const bytes = await readFile(resolve(AUTHOR_DEMON_SOURCE.path));
  assert.equal(bytes.length, 18059);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), expectedHash);
  assert.equal(AUTHOR_DEMON_SOURCE.sha256, expectedHash);
  assert.equal(AUTHOR_DEMON_SOURCE.sheetName, 'demoni');
  assert.equal(AUTHOR_DEMON_SOURCE.hasHeader, true);
  assert.equal(AUTHOR_DEMON_SOURCE.rowCount, 60);
  assert.equal(AUTHOR_DEMONS.length, 60);
  assert.equal(new Set(AUTHOR_DEMONS.map(demon => demon.id)).size, 60);
  assert.deepEqual(AUTHOR_DEMONS.map(demon => demon.spreadsheetId).sort((a, b) => a - b), Array.from({ length: 60 }, (_, index) => index + 1));
});

test('names, elements, stars, timing, conditions and effects come from the replacement workbook', () => {
  for (const element of ['Acqua', 'Aria', 'Etere', 'Fuoco', 'Terra']) assert.equal(AUTHOR_DEMONS.filter(demon => demon.element === element).length, 12);
  assert.deepEqual([1, 2, 3].map(stars => AUTHOR_DEMONS.filter(demon => demon.stars === stars).length), [22, 21, 17]);
  assert.deepEqual(['E', 'A', 'P'].map(timing => AUTHOR_DEMONS.filter(demon => demon.timing === timing).length), [26, 20, 14]);
  assert.equal(byName('TIFONE').timing, 'A');
  assert.equal(byName('PAZUZU').timing, 'E');
  assert.ok(AUTHOR_DEMONS.every(demon => demon.conditionRaw !== '____'));
  assert.ok(AUTHOR_DEMONS.every(demon => demon.effectRaw.length > 0));
  for (const present of ['VODNIK', 'PAZUZU', 'BASAN']) assert.ok(byName(present));
  for (const removed of ['CAMAZOTZ', 'LEPRECAUNO', 'PASAN']) assert.equal(AUTHOR_DEMONS.some(demon => demon.name === removed), false);
});

test('all costs use compact notation and preserve total plus elemental minimum', () => {
  const air = byName('ZIZ');
  assert.deepEqual([air.costRaw, air.costTotal, air.costMinimum, air.costElement], ['3A+2', 5, 3, 'Aria']);
  const water = byName('KAPPA');
  assert.deepEqual([water.costRaw, water.costTotal, water.costMinimum, water.costElement], ['3W', 3, 3, 'Acqua']);
  const generic = byName('VODNIK');
  assert.deepEqual([generic.costRaw, generic.costTotal, generic.costMinimum, generic.costElement], ['0', 0, null, null]);
  assert.ok(AUTHOR_DEMONS.every(demon => Number.isSafeInteger(demon.costTotal) && demon.costTotal >= 0));
});

test('standalone extraction and readonly TypeScript catalog agree', async () => {
  const extracted = JSON.parse(await readFile(resolve('docs/sources/author-demons-2026-09-17.json'), 'utf8'));
  assert.deepEqual(extracted.metadata, AUTHOR_DEMON_SOURCE);
  assert.deepEqual(extracted.demons, AUTHOR_DEMONS);
  assert.equal(AUTHOR_DEMONS_VERSION, 'author-demons-2026-09-17-v1');
  assert.ok(Object.isFrozen(AUTHOR_DEMONS));
  for (const demon of AUTHOR_DEMONS) {
    assert.ok(Object.isFrozen(demon));
    assert.ok(Object.isFrozen(demon.source));
    assert.ok(Object.isFrozen(demon.rawColumns));
    assert.ok(Object.isFrozen(demon.issues));
  }
});

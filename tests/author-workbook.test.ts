import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { WORKBOOK_DEMONS, WORKBOOK_SOURCE, type WorkbookDemonFields } from '../src/content/author-workbook.js';
import { AUTHOR_DEMONS } from '../src/content/author-demons.js';
import { findAuthorDemonCost, normalizeDemonCostName } from '../src/content/author-demon-costs.js';

const expectedHash = '90017f74e5ec8900118e2cadb29ea20c1ac82c9f0641847e58e8535c48092096';
const byName = (name: string) => {
  const row = WORKBOOK_DEMONS.find(row => row.fields.nome === name);
  assert.ok(row, `Workbook row exists: ${name}`);
  return row;
};

test('workbook source snapshot retains the original bytes, hash and 60 literal records', async () => {
  const bytes = await readFile(resolve(WORKBOOK_SOURCE.path));
  assert.equal(bytes.length, 15258);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), expectedHash);
  assert.equal(WORKBOOK_SOURCE.sha256, expectedHash);
  assert.equal(WORKBOOK_SOURCE.byteLength, bytes.length);
  assert.equal(WORKBOOK_SOURCE.rowCount, 60);
  assert.equal(WORKBOOK_SOURCE.sheetName, 'Foglio1');
  assert.equal(WORKBOOK_DEMONS.length, 60);
  assert.equal(new Set(WORKBOOK_DEMONS.map(row => row.fields.nome)).size, 60);
});

test('all workbook cells and 14 fields agree with the extraction without merging other source versions', async () => {
  const extracted = JSON.parse(await readFile(resolve('docs/sources/tutte-le-carte-2026-09-12.json'), 'utf8')) as {
    metadata: { sha256: string };
    sheets: {
      headers: (keyof WorkbookDemonFields)[];
      cells: { row: number; column: number; value: string | number | null; formula: string | null; hyperlink: unknown }[];
      rows: { row: number; locator: string; values: (string | number | null)[]; fields: WorkbookDemonFields | null }[];
      formulaCount: number; hyperlinkCount: number; commentCount: number;
      images: unknown[]; drawings: unknown[];
    }[];
    embeddedMedia: unknown[];
  };
  assert.equal(extracted.metadata.sha256, WORKBOOK_SOURCE.sha256);
  assert.equal(extracted.sheets.length, 1);
  const sheet = extracted.sheets[0];
  assert.equal(sheet.headers.length, 14);
  assert.equal(sheet.cells.length, 564);
  assert.equal(sheet.formulaCount, 0);
  assert.equal(sheet.hyperlinkCount, 0);
  assert.equal(sheet.commentCount, 0);
  assert.deepEqual(extracted.embeddedMedia, []);
  assert.deepEqual(sheet.images, []);
  assert.deepEqual(sheet.drawings, []);
  for (const demon of WORKBOOK_DEMONS) {
    const sourceRow = sheet.rows.find(row => row.row === demon.row);
    assert.ok(sourceRow);
    assert.deepEqual(demon.fields, sourceRow.fields);
    assert.equal(demon.locator, sourceRow.locator);
    assert.deepEqual(sheet.headers.map(header => demon.fields[header]), sourceRow.values);
    for (const cell of sheet.cells.filter(cell => cell.row === demon.row)) {
      assert.equal(demon.fields[sheet.headers[cell.column - 1]], cell.value);
      assert.equal(cell.formula, null);
      assert.equal(cell.hyperlink, null);
    }
  }
  assert.equal(byName('ORIAS').fields.stelle, 3);
  assert.equal(AUTHOR_DEMONS.find(demon => demon.name === 'ORIAS')?.stars, 2);
  assert.equal(byName('TIFONE').fields.illustrazione, 'rifone.png');
  assert.equal(byName('KAPPA').fields.illustrazione, 'kappa-png');
  assert.equal(byName('KOTOBUKI').fields.illustrazione, 'kotobuchi.png');
  assert.ok(WORKBOOK_DEMONS.every(row => row.fields.template === null && row.fields.descrizione === null));
});

test('duplicate original ID DEM041 is preserved while each workbook row has a distinct local identity', () => {
  assert.equal(new Set(WORKBOOK_DEMONS.map(row => row.id)).size, 60);
  assert.deepEqual(WORKBOOK_DEMONS.filter(row => row.fields.id === 'DEM041').map(row => [row.fields.nome, row.row]), [
    ['BABI', 42], ['RAKTABIJA', 43],
  ]);
  assert.notEqual(byName('BABI').id, byName('RAKTABIJA').id);
  assert.equal(byName('BABI').id, 'workbook-foglio1-row-42');
  assert.equal(byName('RAKTABIJA').id, 'workbook-foglio1-row-43');
  assert.ok(!WORKBOOK_DEMONS.some(row => row.fields.id === 'DEM042'));
});

test('the older workbook remains auditable against the replacement list without becoming authoritative', () => {
  const matches = AUTHOR_DEMONS.flatMap(demon => {
    const row = WORKBOOK_DEMONS.find(row => normalizeDemonCostName(row.fields.nome) === normalizeDemonCostName(demon.name));
    return row ? [{ demon, row }] : [];
  });
  assert.equal(matches.length, 48);
  const newCosts = matches.filter(({ demon }) => findAuthorDemonCost(demon.id) === undefined);
  assert.ok(newCosts.length > 0);
  assert.ok(newCosts.every(({ row }) => row.fields.costo !== null));
  const stillMissing = AUTHOR_DEMONS.filter(demon => !findAuthorDemonCost(demon.id) && !matches.some(match => match.demon.id === demon.id));
  assert.deepEqual(stillMissing.map(demon => demon.name), ['VODNIK', 'BUNJIP', 'LEPRECHAUN', 'BELLETH']);
  assert.ok(byName('BUNYIP'));
  assert.ok(byName('BASAN'));
  assert.ok(byName('BELETH'));
  assert.equal(WORKBOOK_DEMONS.filter(row => row.fields.costo === 0).length, 5);
  assert.equal(byName('KUKEGEN').fields.costo, '1T+2');
});

test('workbook source is deeply readonly and contains no synthesized sprite path or executable ability', () => {
  assert.ok(Object.isFrozen(WORKBOOK_SOURCE));
  assert.ok(Object.isFrozen(WORKBOOK_DEMONS));
  for (const row of WORKBOOK_DEMONS) {
    assert.ok(Object.isFrozen(row));
    assert.ok(Object.isFrozen(row.fields));
    assert.equal(Object.hasOwn(row, 'imagePath'), false);
    assert.equal(Object.hasOwn(row, 'effect'), false);
    assert.equal(Object.keys(row.fields).length, 14);
    assert.equal(typeof row.fields.illustrazione, 'string');
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AUTHOR_PROVISIONAL_BOSSES, AUTHOR_PROVISIONAL_BOSS_SOURCE } from '../src/content/author-bosses.js';

test('the provisional Boss source preserves all twenty names and five E/W/F/T/A values without invented effects', () => {
  const original = readFileSync(AUTHOR_PROVISIONAL_BOSS_SOURCE.snapshot);
  const source = JSON.parse(original.toString('utf8')) as { nome: string; valori: Record<string, number> }[];
  assert.equal(AUTHOR_PROVISIONAL_BOSS_SOURCE.originalBytes, 2674);
  assert.equal(AUTHOR_PROVISIONAL_BOSS_SOURCE.originalSha256.length, 64);
  assert.equal(source.length, 20);
  assert.equal(AUTHOR_PROVISIONAL_BOSSES.length, 20);
  assert.deepEqual(AUTHOR_PROVISIONAL_BOSSES.map(boss => boss.name), source.map(row => row.nome));
  for (let index = 0; index < source.length; index++) {
    assert.deepEqual(AUTHOR_PROVISIONAL_BOSSES[index].sides.map(side => side.label), ['E', 'W', 'F', 'T', 'A']);
    assert.deepEqual(AUTHOR_PROVISIONAL_BOSSES[index].sides.map(side => side.stars), ['E', 'W', 'F', 'T', 'A'].map(code => source[index].valori[code]));
    assert.equal(AUTHOR_PROVISIONAL_BOSSES[index].fixture, false);
    assert.equal(AUTHOR_PROVISIONAL_BOSSES[index].provisional, true);
    assert.equal(Object.hasOwn(AUTHOR_PROVISIONAL_BOSSES[index], 'effect'), false);
    assert.equal(Object.hasOwn(AUTHOR_PROVISIONAL_BOSSES[index], 'imagePath'), false);
  }
});

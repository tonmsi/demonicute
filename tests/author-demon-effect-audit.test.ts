import test from 'node:test';
import assert from 'node:assert/strict';
import { AUTHOR_DEMON_EFFECT_AUDIT, AUTHOR_DEMON_EFFECT_SUMMARY } from '../src/content/author-demon-effect-audit.js';
import { AUTHOR_EXECUTABLE_DEMON_IDS, AUTHOR_PLAYTEST_DEMON_IDS } from '../src/content/author-playtest.js';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';

test('all 60 Demon effects have an explicit implementation outcome', () => {
  assert.deepEqual(AUTHOR_DEMON_EFFECT_SUMMARY, { total: 60, implemented: 60, implementedWithReserve: 0, blocked: 0 });
  assert.equal(AUTHOR_DEMON_EFFECT_AUDIT.length, 60);
  assert.equal(new Set(AUTHOR_DEMON_EFFECT_AUDIT.map(row => row.id)).size, 60);
  assert.ok(AUTHOR_DEMON_EFFECT_AUDIT.every(row => row.reason.length > 20));
  assert.equal(AUTHOR_EXECUTABLE_DEMON_IDS.length, 60);
  assert.deepEqual([...AUTHOR_EXECUTABLE_DEMON_IDS].sort(), AUTHOR_DEMON_EFFECT_AUDIT.filter(row => row.status !== 'blocked').map(row => row.id).sort());
});

test('every Demon is drawable while blocked effects remain neutral', () => {
  assert.equal(AUTHOR_PLAYTEST_DEMON_IDS.length, 60);
  for (const row of AUTHOR_DEMON_EFFECT_AUDIT) {
    const definition = CARD_DEFINITIONS[row.id];
    assert.ok(definition);
    assert.equal(definition.category, 'demon');
    assert.equal(definition.effect === 'none', row.status === 'blocked');
  }
});


test('confirmed pile conditions explicitly exclude the source Demon and preserve historical source text', async () => {
  const { CURRENT_AUTHOR_DEMONS } = await import('../src/content/author-demon-confirmations.js');
  const { AUTHOR_DEMONS } = await import('../src/content/author-demons.js');
  for (const name of ['KRAKEN', 'LEVIATANO', 'LILITH', 'ORIAS']) {
    assert.ok(CURRENT_AUTHOR_DEMONS.find(card => card.name === name)!.conditionRaw.includes('1 ALTRO DEMONE'));
    assert.ok(AUTHOR_DEMONS.find(card => card.name === name)!.conditionRaw.includes('1 DEMONE'));
  }
  for (const name of ['KRAKEN', 'SIBILLA', 'NEKOMATA', 'ORIAS', 'BASAN']) {
    assert.equal(AUTHOR_DEMON_EFFECT_AUDIT.find(row => row.name === name)!.status, 'implemented');
  }
});

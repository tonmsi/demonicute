import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { AUTHOR_FATE_CARD_DEFINITIONS, AUTHOR_FATE_IDS, AUTHOR_FATE_SOURCE } from '../src/content/author-fates.js';

test('the two Fate cards preserve the exact author names and descriptions', async () => {
  const source = JSON.parse(await readFile(AUTHOR_FATE_SOURCE, 'utf8')) as { cards: { nome: string; descrizione: string }[] };
  assert.deepEqual(source.cards, [
    { nome: 'Buon Samaritano', descrizione: 'Dai una carta a un altro magista.' },
    { nome: 'Santa Inquisizione', descrizione: 'Rimetti un tuo demone attivo nel mazzo' },
  ]);
  assert.deepEqual([...AUTHOR_FATE_IDS], ['author-fate-good-samaritan', 'author-fate-holy-inquisition']);
  assert.deepEqual(AUTHOR_FATE_IDS.map(id => ({ nome: AUTHOR_FATE_CARD_DEFINITIONS[id].name, descrizione: AUTHOR_FATE_CARD_DEFINITIONS[id].description })), source.cards);
  assert.ok(AUTHOR_FATE_IDS.every(id => AUTHOR_FATE_CARD_DEFINITIONS[id].category === 'fate' && !AUTHOR_FATE_CARD_DEFINITIONS[id].fixture && AUTHOR_FATE_CARD_DEFINITIONS[id].imagePath === null));
});

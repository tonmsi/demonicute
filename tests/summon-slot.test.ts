import test from 'node:test';
import assert from 'node:assert/strict';
import type { CardInstance } from '../src/shared/game.js';
import { preferredSummonSlot } from '../src/client/summon-slot.js';

const card = { instanceId: 'occupied', definitionId: 'demon' } as CardInstance;

test('summoning preselects the first legal empty Slot', () => {
  assert.equal(preferredSummonSlot([0, 1, 2, 3], [[card], [], [card], []]), 1);
  assert.equal(preferredSummonSlot([0, 2, 3], [[card], [], [card], []]), 3);
});

test('an explicit legal Slot remains selected and full tables fall back to the first legal Slot', () => {
  assert.equal(preferredSummonSlot([0, 1, 2], [[card], [], []], 2), 2);
  assert.equal(preferredSummonSlot([1, 2], [[card], [card], [card]]), 1);
  assert.equal(preferredSummonSlot([], [[], []]), undefined);
});

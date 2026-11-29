import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, getView } from '../src/engine/index.js';
import { AUTHOR_PROVISIONAL_BOSSES } from '../src/content/author-bosses.js';
import { bossArena, challengeActionLabel } from '../src/client/challenge-ui.js';
import { bossSideIndex, BOSS_ELEMENTS } from '../src/shared/boss.js';

test('Boss focus follows the attacker through another player reaction, previews both directions and hides covered values', () => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 42, { preset: 'author-playtest' });
  const game = getView(state, 'alice');
  game.players[0].element = 'Acqua';
  game.players[1].element = 'Terra';
  game.currentPlayerId = 'bob';
  game.boss = { ...AUTHOR_PROVISIONAL_BOSSES.find(boss => boss.name === 'Ymir')!, revealed: true };
  game.challenge = { id: 'c', kind: 'boss', phase: 'intervention', attackerId: 'alice', participantIds: ['alice'], committedIds: [], readyIds: [], revealed: [], counts: [], substitutions: [], rotations: [], remainingDemonLosses: 0, policy: '', blockedDependencies: [], window: { actorId: 'bob', expiresAt: 10000, durationMs: 10000 } };
  assert.match(bossArena(game), /Boss contro Alice \(Acqua\): 8 stelle/);
  assert.match(bossArena(game), /rotate\(72 90 90\)/);
  for (const [steps, stars] of [[2, 7], [-1, 9]] as const) {
    const label = challengeActionLabel({ type: 'challengeShift', cardId: 'preview', mode: 'rotate', steps }, game);
    assert.ok(label.includes(`8 → ${stars} ★ di base`), label);
  }
  game.boss.orientation = 2;
  assert.match(bossArena(game), /Boss contro Alice \(Acqua\): 7 stelle/);
  game.challenge = null;
  assert.match(bossArena(game), /Boss contro Bob \(Terra\): 8 stelle/);
  game.boss = { ...game.boss, revealed: false, sides: [] };
  assert.match(bossArena(game), /COPERTO/);
  assert.doesNotMatch(bossArena(game), /Ymir|boss-center-value/);
});

test('all five elemental seats follow a clockwise turn and return after a full orbit', () => {
  const boss = AUTHOR_PROVISIONAL_BOSSES[0];
  for (let seat = 0; seat < 5; seat++) {
    assert.equal(bossSideIndex(boss, BOSS_ELEMENTS[seat], 0), seat);
    assert.equal(bossSideIndex(boss, BOSS_ELEMENTS[(seat + 1) % 5], 1), seat);
    assert.equal(bossSideIndex(boss, BOSS_ELEMENTS[seat], 5), seat);
    assert.equal(bossSideIndex(boss, BOSS_ELEMENTS[seat], -5), seat);
  }
});

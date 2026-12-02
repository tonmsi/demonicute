import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, getView } from '../src/engine/index.js';
import type { ChallengeView } from '../src/shared/game.js';
import { challengeMatchup } from '../src/client/challenge-banner.js';

function setup() {
  const game = getView(createGame([{ id: 'a', name: 'Bot', kind: 'bot' }, { id: 'b', name: 'Alice', kind: 'human' }], 42), 'observer');
  game.players[0].stars = 5; game.players[0].element = 'Acqua';
  game.challenge = { id: 'test', kind: 'boss', phase: 'intervention', attackerId: 'a', participantIds: ['a'], committedIds: [], readyIds: [],
    revealed: [], counts: [], substitutions: [], rotations: [], remainingDemonLosses: 0, policy: 'test', blockedDependencies: [] } satisfies ChallengeView;
  game.boss = { id: 'test-boss', name: 'Ymir', fixture: true, revealed: true, provisional: true, orientation: 0,
    sides: [1, 4, 6, 8, 10].map(stars => ({ stars, label: 'Test', element: 'Acqua', secondaryElements: [] })) };
  return game;
}

test('sfida Boss: nome e valori pubblici, con rotazione sul lato del promotore', () => {
  const game = setup();
  assert.equal(challengeMatchup(game)?.text, 'Bot 5 ⭐ VS Ymir 4 ⭐');
  game.boss!.orientation = 1;
  assert.equal(challengeMatchup(game)?.text, 'Bot 5 ⭐ VS Ymir 1 ⭐');
});

test('il risultato usa i totali risolti; le scelte coperte non sono anticipate', () => {
  const game = setup();
  game.challenge!.ownCommit = { cardId: 'private-choice' };
  assert.equal(challengeMatchup(game)?.text, 'Bot 5 ⭐ VS Ymir 4 ⭐');
  assert.match(challengeMatchup(game)!.note, /scelte coperte escluse/);
  game.challenge!.counts = [{ playerId: 'a', before: 5, after: 7, demons: [] }];
  game.challenge!.bossCount = { cardId: 'boss', definitionId: 'boss', element: 'Acqua', printed: 4, reference: 4, passive: 0,
    numeric: 2, numericChanges: [2], ignoredChanges: [], protected: false, zeroed: false, ignoredNumeric: 0, ignoredZero: false, final: 6 };
  game.challenge!.result = { outcome: 'attacker-wins', winnerId: 'a', gemsAwarded: 1, removedDemonIds: [], gemTransfers: [], handTransfers: [] };
  assert.equal(challengeMatchup(game)?.text, 'Bot 7 ⭐ VS Ymir 6 ⭐');
  assert.equal(challengeMatchup(game)?.note, 'Valori del confronto');
});

test('il Boss coperto non rivela identità o valori; duello e assenza di sfida restano distinti', () => {
  const game = setup(); game.boss!.revealed = false;
  assert.equal(challengeMatchup(game)?.text, 'Bot 5 ⭐ VS Boss coperto ? ⭐');
  game.challenge!.kind = 'duel'; game.challenge!.defenderId = 'b'; game.players[1].stars = 3;
  assert.equal(challengeMatchup(game)?.text, 'Bot 5 ⭐ VS Alice 3 ⭐');
  game.challenge = null; assert.equal(challengeMatchup(game), null);
});

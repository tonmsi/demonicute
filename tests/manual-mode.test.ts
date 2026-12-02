import test from 'node:test';
import assert from 'node:assert/strict';
import type { GameAction, PlayerSetup } from '../src/shared/game.js';
import { applyCommand, createGame, getView, type GameState } from '../src/engine/index.js';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';
import { AUTHOR_MANUAL_DEMON_IDS } from '../src/content/author-manual.js';
import { AUTHOR_PROVISIONAL_BOSSES } from '../src/content/author-bosses.js';
import { validateOptions } from '../src/server/room.js';

const solo: PlayerSetup[] = [{ id: 'alice', name: 'Alice', kind: 'human' }];
const pair: PlayerSetup[] = [...solo, { id: 'bob', name: 'Bob', kind: 'human' }];
const setup = (players = solo): GameState => createGame(players, 42, { preset: 'author-manual', maxActions: 500 });

function act(state: GameState, actorId: string, action: GameAction): GameState {
  const result = applyCommand(state, actorId, { id: `manual-${actorId}-${state.version}`, expectedVersion: state.version, action }, state.lastNow + 1);
  assert.equal(result.ok, true, result.error);
  return result.state;
}
function action(state: GameState, actorId: string, predicate: (candidate: GameAction) => boolean): GameAction {
  const candidate = getView(state, actorId).legalActions.find(predicate);
  assert.ok(candidate, 'movimento manuale atteso');
  return candidate;
}
function categoryCount(state: GameState, category: 'resource' | 'demon' | 'fate' | 'magic' | 'artifact'): number {
  const cards = [...state.supply, ...state.invocations, ...state.limbo, ...state.discard, ...state.players.flatMap(player => [...player.hand, ...player.piles.flat(), ...(player.artifact ? [player.artifact] : [])])];
  return cards.filter(card => CARD_DEFINITIONS[card.definitionId].category === category).length;
}

test('the manual laboratory exposes one source copy of every available card', () => {
  const state = setup();
  assert.equal(state.players[0].hand.length, 5);
  assert.equal(state.supply.length, 68);
  assert.equal(categoryCount(state, 'resource'), 51);
  assert.equal(categoryCount(state, 'demon'), 60);
  assert.equal(categoryCount(state, 'fate'), 2);
  assert.equal(categoryCount(state, 'magic'), 10);
  assert.equal(categoryCount(state, 'artifact'), 12);
  assert.equal(state.limbo.length, 5);
  assert.ok(state.limbo.every(card => CARD_DEFINITIONS[card.definitionId].category === 'demon'));
  assert.equal(state.invocations.length, 57);
  assert.deepEqual([...state.limbo, ...state.invocations].filter(card => CARD_DEFINITIONS[card.definitionId].category === 'demon').map(card => card.definitionId).sort(),
    [...AUTHOR_MANUAL_DEMON_IDS].sort());
  assert.equal(state.players[0].gems.length, 1);
  assert.equal(1 + state.bossDrawPile.length, AUTHOR_PROVISIONAL_BOSSES.length);
  assert.ok([...state.supply, ...state.invocations, ...state.players[0].hand, ...state.limbo].every(card => !CARD_DEFINITIONS[card.definitionId].fixture));
  assert.equal(getView(state, 'alice').manualMode, true);
  assert.ok(getView(state, 'alice').legalActions.some(candidate => candidate.type === 'draw'));
  assert.ok(getView(state, 'alice').legalActions.some(candidate => candidate.type === 'endTurn'));
  assert.ok(getView(state, 'alice').legalActions.some(candidate => candidate.type === 'challengeBoss'));
  assert.throws(() => createGame(solo, 42), /2 a 5/);
  const airFive = CARD_DEFINITIONS['author-resource-55'];
  assert.equal(airFive.name, 'Tributo · Aria · 5 · 55');
  assert.equal(airFive.element, 'Aria');
  assert.equal(airFive.resourceValue, 5);
  assert.equal(airFive.manualOnly, true);
  assert.match(airFive.description, /−1 per Gemma/);
});

test('room validation admits one human and excludes bots only in manual mode', () => {
  const options = validateOptions({ presetId: 'author-manual', name: 'Laboratorio', capacity: 1, bots: [], paceMs: 100, maxTurns: 500 });
  assert.equal(options.capacity, 1);
  assert.equal(options.presetId, 'author-manual');
  assert.throws(() => validateOptions({ presetId: 'author-playtest', name: 'No', capacity: 1, bots: [] }), /2 a 5/);
  assert.throws(() => validateOptions({ presetId: 'author-manual', name: 'No', capacity: 2, bots: ['easy'] }), /soltanto Magisti umani/);
});

test('the solo manual table still plays normal draw, payment, summon and turn actions', () => {
  let state = setup();
  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'draw'));
  assert.equal(state.players[0].hand.length, 6);
  assert.equal(state.supply.length, 67);
  assert.equal(state.actionsRemaining, 1);

  const summon = action(state, 'alice', candidate => candidate.type === 'summon' && candidate.paymentIds.length > 0);
  assert.equal(summon.type, 'summon');
  const paid = summon.paymentIds.length;
  const summonedId = summon.cardId;
  state = act(state, 'alice', summon);
  assert.equal(state.players[0].hand.length, 6 - paid);
  assert.ok(summon.paymentIds.every(id => state.discard.some(card => card.instanceId === id)));
  assert.equal(state.players[0].piles[summon.slot].at(-1)?.instanceId, summonedId);
  assert.equal(state.limbo.length, 5);
  assert.equal(state.actionsRemaining, 0);

  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'endTurn'));
  assert.equal(state.turnNumber, 2);
  assert.equal(state.currentPlayerId, 'alice');
  assert.equal(state.actionsRemaining, 2);
});

test('a hand card can be shown, taken back, transferred, discarded and shuffled back', () => {
  let state = setup(pair);
  const card = state.players[0].hand[0];
  assert.equal(state.players[0].hand.length, 5);
  assert.equal(state.players[1].hand.length, 5);

  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualCard' && candidate.cardId === card.instanceId && candidate.operation === 'show'));
  assert.equal(getView(state, 'bob').players[0].revealedHand[0]?.instanceId, card.instanceId);
  assert.ok(state.players[0].hand.some(candidate => candidate.instanceId === card.instanceId));
  assert.equal(getView(state, 'alice').legalActions.some(candidate => candidate.type === 'manualCard' && candidate.cardId === card.instanceId && candidate.operation === 'show'), false);
  assert.equal(getView(state, 'alice').legalActions.some(candidate => candidate.type === 'manualCard' && candidate.cardId === card.instanceId && candidate.operation === 'hide'), true);
  assert.equal(getView(state, 'bob').legalActions.some(candidate => candidate.type === 'manualCard' && candidate.cardId === card.instanceId), false);

  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualCard' && candidate.cardId === card.instanceId && candidate.operation === 'hide'));
  assert.equal(getView(state, 'bob').players[0].revealedHand.length, 0);
  assert.ok(state.players[0].hand.some(candidate => candidate.instanceId === card.instanceId));
  assert.equal(getView(state, 'alice').legalActions.some(candidate => candidate.type === 'manualCard' && candidate.cardId === card.instanceId && candidate.operation === 'show'), true);

  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualCard' && candidate.cardId === card.instanceId && candidate.operation === 'show'));

  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualCard' && candidate.cardId === card.instanceId && candidate.operation === 'circle' && candidate.targetId === 'bob'));
  assert.ok(state.players[1].hand.some(candidate => candidate.instanceId === card.instanceId));
  assert.equal(getView(state, 'alice').players[0].revealedHand.length, 0);

  state = act(state, 'bob', action(state, 'bob', candidate => candidate.type === 'manualCard' && candidate.cardId === card.instanceId && candidate.operation === 'discard'));
  assert.ok(state.discard.some(candidate => candidate.instanceId === card.instanceId));

  const second = state.players[1].hand[0];
  state = act(state, 'bob', action(state, 'bob', candidate => candidate.type === 'manualCard' && candidate.cardId === second.instanceId && candidate.operation === 'shuffle'));
  assert.ok(state.supply.some(candidate => candidate.instanceId === second.instanceId));
  assert.equal(categoryCount(state, 'resource'), 51);
});

test('a Demon moves freely and an added star changes both card and player total', () => {
  let state = setup();
  const demon = state.limbo.find(card => CARD_DEFINITIONS[card.definitionId].category === 'demon')!;
  assert.equal(getView(state, 'alice').legalActions.some(candidate => candidate.type === 'manualCard' && candidate.cardId === demon.instanceId && candidate.operation === 'star'), false);

  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualCard' && candidate.cardId === demon.instanceId && candidate.operation === 'circle' && candidate.slot === 2));
  const before = getView(state, 'alice').players[0].stars;
  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualCard' && candidate.cardId === demon.instanceId && candidate.operation === 'star'));
  assert.equal(state.players[0].piles[2][0].bonusStars, 1);
  assert.equal(getView(state, 'alice').players[0].stars, before + 1);

  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualCard' && candidate.cardId === demon.instanceId && candidate.operation === 'limbo'));
  assert.ok(state.limbo.some(candidate => candidate.instanceId === demon.instanceId && candidate.bonusStars === 1));
  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualCard' && candidate.cardId === demon.instanceId && candidate.operation === 'shuffle'));
  assert.ok(state.invocations.some(candidate => candidate.instanceId === demon.instanceId));
  assert.equal(categoryCount(state, 'demon'), 60);
});

test('Fate and Boss cards support their complete manual controls', () => {
  let state = setup();
  const fateIndex = state.invocations.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'fate');
  assert.notEqual(fateIndex, -1);
  const [fate] = state.invocations.splice(fateIndex, 1);
  state.invocations.push(state.limbo[0]);
  state.limbo[0] = fate;
  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualCard' && candidate.cardId === fate.instanceId && candidate.operation === 'discard'));
  assert.ok(state.discard.some(candidate => candidate.instanceId === fate.instanceId));
  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualCard' && candidate.cardId === fate.instanceId && candidate.operation === 'shuffle'));
  assert.ok(state.invocations.some(candidate => candidate.instanceId === fate.instanceId));

  const firstBoss = state.boss!.id;
  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualBoss' && candidate.operation === 'reveal'));
  assert.equal(state.boss?.revealed, true);
  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualBoss' && candidate.operation === 'rotate' && candidate.direction === 'clockwise'));
  assert.equal(state.boss?.orientation, 1);
  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualBoss' && candidate.operation === 'rotate' && candidate.direction === 'counterclockwise'));
  assert.equal(state.boss?.orientation, 0);
  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualBoss' && candidate.operation === 'shuffle'));
  assert.notEqual(state.boss, null);
  assert.equal(state.boss?.revealed, false);
  assert.equal(state.bossDrawPile.some(candidate => candidate.id === firstBoss) || state.boss?.id === firstBoss, true);

  const discarded = state.boss!.id;
  state = act(state, 'alice', action(state, 'alice', candidate => candidate.type === 'manualBoss' && candidate.operation === 'discard'));
  assert.equal(state.bossDiscardPile.at(-1)?.id, discarded);
  assert.equal((state.boss ? 1 : 0) + state.bossDrawPile.length + state.bossDiscardPile.length, AUTHOR_PROVISIONAL_BOSSES.length);
});

test('manual commands are rejected outside the manual preset', () => {
  const state = createGame(pair, 42, { preset: 'author-playtest' });
  const result = applyCommand(state, 'alice', { id: 'manual-invalid', expectedVersion: 0, action: { type: 'manualBoss', operation: 'discard' } }, 1);
  assert.equal(result.ok, false);
  assert.strictEqual(result.state, state);
});

test('manual movements are idempotent and conflicting command reuse is rejected', () => {
  const state = setup();
  const card = state.players[0].hand[0];
  const command = { id: 'manual-retry', expectedVersion: state.version, action: { type: 'manualCard' as const, cardId: card.instanceId, operation: 'show' as const } };
  const first = applyCommand(state, 'alice', command, 1);
  assert.equal(first.ok, true);
  const retry = applyCommand(first.state, 'alice', command, 99);
  assert.equal(retry.ok, true);
  assert.equal(retry.duplicate, true);
  assert.strictEqual(retry.state, first.state);
  const conflict = applyCommand(first.state, 'alice', { ...command, action: { ...command.action, operation: 'discard' } }, 100);
  assert.equal(conflict.ok, false);
  assert.strictEqual(conflict.state, first.state);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import type { CardInstance, GameAction, PlayerSetup } from '../src/shared/game.js';
import { applyCommand, createGame, getView, type GameState } from '../src/engine/index.js';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';
import { findPayment, validatePayment } from '../src/engine/payments.js';
import { AUTHOR_DEMON_EFFECT_AUDIT } from '../src/content/author-demon-effect-audit.js';

const players: PlayerSetup[] = [{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }];
function act(state: GameState, action: GameAction): GameState {
  const result = applyCommand(state, 'alice', { id: `earth-${state.version}`, expectedVersion: state.version, action }, state.lastNow + 1);
  assert.equal(result.ok, true, result.error);
  return result.state;
}
function takeDemon(state: GameState, definitionId: string): CardInstance {
  for (const collection of [state.invocations, state.limbo]) {
    const index = collection.findIndex(card => card.definitionId === definitionId);
    if (index >= 0) return collection.splice(index, 1)[0];
  }
  throw new Error(`${definitionId} non trovato`);
}

test('the twelve Earth Demons remain present and Yowie joins the four previously automated identities', () => {
  const earth = Object.values(CARD_DEFINITIONS).filter(card => card.id.startsWith('author-demon-') && card.category === 'demon' && card.element === 'Terra' && !card.fixture);
  assert.equal(earth.length, 12);
  for (const id of ['author-demon-jakalope', 'author-demon-kukegen', 'author-demon-kotobuki', 'author-demon-belleth', 'author-demon-yowie']) {
    assert.notEqual(CARD_DEFINITIONS[id].effect, 'none');
  }
  assert.equal(AUTHOR_DEMON_EFFECT_AUDIT.find(row => row.name === 'YOWIE')?.status, 'implemented');
});

test('Yowie makes every Tribute containing Earth a payment wildcard until end of turn', () => {
  let state = createGame(players, 509, { preset: 'author-playtest', maxActions: 500 });
  for (const player of state.players) state.supply.push(...player.hand.splice(0));
  const yowie = takeDemon(state, 'author-demon-yowie');
  state.players[0].piles[0].push(yowie);

  const earthCards = state.supply.filter(card => (CARD_DEFINITIONS[card.definitionId].tribute?.elements ?? [CARD_DEFINITIONS[card.definitionId].element]).includes('Terra'));
  const candidates = [...state.limbo, ...state.invocations].filter(card => {
    const definition = CARD_DEFINITIONS[card.definitionId];
    return definition.category === 'demon' && definition.costRequirement?.element !== 'Terra' && definition.costRequirement?.element !== undefined;
  });
  const target = candidates.find(card => {
    const definition = CARD_DEFINITIONS[card.definitionId];
    const payment = findPayment(earthCards, definition, 'Terra');
    return payment && validatePayment(earthCards, definition, payment) !== undefined;
  });
  assert.ok(target);
  if (!state.limbo.some(card => card.instanceId === target.instanceId)) {
    const invocationIndex = state.invocations.findIndex(card => card.instanceId === target.instanceId);
    const displaced = state.limbo.splice(0, 1, state.invocations.splice(invocationIndex, 1)[0])[0];
    state.invocations.push(displaced);
  }
  const definition = CARD_DEFINITIONS[target.definitionId];
  const paymentIds = findPayment(earthCards, definition, 'Terra')!;
  for (const id of paymentIds) {
    const index = state.supply.findIndex(card => card.instanceId === id);
    state.players[0].hand.push(...state.supply.splice(index, 1));
  }
  assert.ok(validatePayment(state.players[0].hand, definition, paymentIds));
  assert.equal(validatePayment(state.players[0].hand, definition, paymentIds, 'Terra'), undefined);
  assert.equal(getView(state, 'alice').legalActions.some(action => action.type === 'summon' && action.cardId === target.instanceId), false);

  state = act(state, { type: 'activate', cardId: yowie.instanceId });
  assert.equal(state.players[0].temporaryEarthWildcard, true);
  assert.equal(getView(state, 'bob').players[0].temporaryEarthWildcard, true);
  const summon = getView(state, 'alice').legalActions.find((action): action is Extract<GameAction, { type: 'summon' }> => action.type === 'summon' && action.cardId === target.instanceId);
  assert.ok(summon);
  state = act(state, summon);
  assert.equal(state.players[0].piles[summon.slot].at(-1)?.instanceId, target.instanceId);
  state = act(state, { type: 'endTurn' });
  assert.equal(state.players[0].temporaryEarthWildcard, undefined);
  assert.equal(getView(state, 'alice').players[0].temporaryEarthWildcard, undefined);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { applyCommand, createGame, getView, type GameState } from '../src/engine/index.js';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';
import { findPayment } from '../src/engine/payments.js';
import type { GameAction } from '../src/shared/game.js';
import type { RoomView } from '../src/shared/protocol.js';
import { pendingEffectPanel } from '../src/client/effect-ui.js';

function act(state: GameState, action: GameAction, actor = 'alice') {
  const result = applyCommand(state, actor, { id: `pazuzu-${state.version}`, expectedVersion: state.version, action }, state.lastNow + 1);
  assert.equal(result.ok, true, result.error);
  return result.state;
}
function setup(under: string[] = [], targetCards = 5) {
  let state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 57, { preset: 'author-playtest' });
  function take(id: string) {
    for (const cards of [state.invocations, state.limbo]) {
      const index = cards.findIndex(card => card.definitionId === `author-demon-${id}`);
      if (index >= 0) return cards.splice(index, 1)[0];
    }
    throw new Error(id);
  }
  const pazuzu = take('pazuzu');
  for (const id of under) state.players[0].piles[0].push(take(id));
  state.players[0].piles[1].push(take('anemos'));
  state.limbo.unshift(pazuzu);
  state.supply.push(...state.players[0].hand.splice(0));
  // Remove reactions so the entry itself is the first choice.
  state.supply.push(...state.players[1].hand.splice(0));
  while (state.players[1].hand.length < targetCards) {
    const index = state.supply.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'resource');
    state.players[1].hand.push(state.supply.splice(index, 1)[0]);
  }
  const paymentIds = findPayment(state.supply, CARD_DEFINITIONS[pazuzu.definitionId])!;
  assert.ok(paymentIds);
  for (const id of paymentIds) state.players[0].hand.push(state.supply.splice(state.supply.findIndex(card => card.instanceId === id), 1)[0]);
  const original = state.supply.splice(state.supply.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'resource'), 1)[0];
  state.players[0].hand.push(original);
  state = act(state, { type: 'summon', cardId: pazuzu.instanceId, slot: 0, paymentIds });
  return { state, original };
}
function room(state: GameState, viewerId: string): RoomView {
  return { roomId: 'pazuzu', code: 'PAZUZU', name: 'Pazuzu', capacity: 2, isPrivate: true, hostId: 'alice', viewerId, seats: [], phase: 'playing', paused: false, presentationUntil: 0, serverNow: 0, revision: state.version, presetId: 'author-playtest', gameNow: 0, inputReady: true, game: getView(state, viewerId) };
}

test('Pazuzu counts himself and only Air in his pile, steals deterministically and returns any own card privately', () => {
  const { state: entered, original } = setup(['nue', 'moloch']);
  assert.equal(entered.pendingEffect?.stealCount, 2);
  assert.deepEqual(getView(entered, 'alice').legalActions, [{ type: 'resolveDemonPlayer', targetId: 'bob' }]);
  assert.match(pendingEffectPanel(room(entered, 'alice'), ''), /PAZUZU · scegli un Magista/);
  const action: GameAction = { type: 'resolveDemonPlayer', targetId: 'bob' };
  let state = act(entered, action);
  assert.deepEqual(state, act(structuredClone(entered), action));
  assert.equal(state.players[0].hand.length, 3);
  assert.equal(state.players[1].hand.length, 3);
  assert.equal(state.pendingEffect?.kind, 'pazuzu-return');
  assert.equal(getView(state, 'bob').pendingEffect, null);
  assert.equal(pendingEffectPanel(room(state, 'bob'), ''), '');
  const markup = pendingEffectPanel(room(state, 'alice'), '');
  assert.match(markup, /scegli quale carta restituire/);
  for (const card of state.players[0].hand) assert.ok(markup.includes(`data-effect-choice="${card.instanceId}"`));
  const illegal = applyCommand(state, 'alice', { id: 'bad-return', expectedVersion: state.version, action: { type: 'resolveDemonCard', cardId: state.players[1].hand[0].instanceId } }, state.lastNow + 1);
  assert.equal(illegal.ok, false);
  const before = state.actionsRemaining;
  state = act(structuredClone(state), { type: 'resolveDemonCard', cardId: original.instanceId });
  assert.ok(state.players[1].hand.some(card => card.instanceId === original.instanceId));
  assert.equal(state.pendingEffect, null);
  assert.equal(state.actionsRemaining, before);
});

test('Pazuzu alone steals one and can return that same card', () => {
  let { state } = setup();
  assert.equal(state.pendingEffect?.stealCount, 1);
  const originalIds = new Set(state.players[0].hand.map(card => card.instanceId));
  state = act(state, { type: 'resolveDemonPlayer', targetId: 'bob' });
  const stolen = state.players[0].hand.find(card => !originalIds.has(card.instanceId))!;
  state = act(state, { type: 'resolveDemonCard', cardId: stolen.instanceId });
  assert.equal(state.players[1].hand.length, 5);
});

test('Pazuzu takes available cards if fewer than X and skips empty targets', () => {
  let { state } = setup(['nue', 'ziz'], 1);
  state = act(state, { type: 'resolveDemonPlayer', targetId: 'bob' });
  assert.equal(state.players[1].hand.length, 0);
  assert.equal(state.players[0].hand.length, 2);
  assert.equal(state.pendingEffect?.kind, 'pazuzu-return');
  assert.equal(setup([], 0).state.pendingEffect, null);
});


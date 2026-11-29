import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, getView, type GameState } from '../src/engine/index.js';
import { pendingEffectPanel } from '../src/client/effect-ui.js';
import type { RoomView } from '../src/shared/protocol.js';
import type { CardInstance } from '../src/shared/game.js';
import { releaseActiveDemonMutable } from '../src/engine/demon-release.js';

function take(state: GameState, definitionId: string): CardInstance {
  for (const zone of [state.limbo, state.invocations, state.supply, ...state.players.map(player => player.hand)]) {
    const index = zone.findIndex(card => card.definitionId === definitionId);
    if (index >= 0) return zone.splice(index, 1)[0];
  }
  throw new Error(`Card missing: ${definitionId}`);
}

function choiceState(): GameState {
  const state = createGame([
    { id: 'alice', name: 'Alice', kind: 'human' },
    { id: 'bob', name: 'Bob', kind: 'human' },
  ], 42, { preset: 'author-playtest' });
  state.invocations.push(...state.limbo.splice(0));
  const tengu = take(state, 'author-demon-tengu');
  state.invocations.push(tengu);
  state.limbo.push(take(state, 'author-demon-stolas'), take(state, 'author-demon-selkie'));
  state.players[0].piles[1].push(...['puka', 'moloch', 'huli'].map(name => take(state, `author-demon-${name}`)));
  state.pendingEffect = { actorId: 'alice', sourceCardId: tengu.instanceId, sourceDefinitionId: tengu.definitionId, kind: 'tengu-place' };
  return state;
}

test('Tengu choices expose only Air demons, legal own slots and no private choices to another player', () => {
  const state = choiceState();
  const owner = getView(state, 'alice');
  assert.equal(owner.pendingEffect?.kind, 'tengu-place');
  assert.deepEqual(owner.legalActions, [0, 2, 3].map(slot => ({ type: 'resolveTengu', cardId: state.limbo[0].instanceId, slot })));
  assert.deepEqual(owner.pendingEffect.options.map(option => option.targetSlot), [0, 2, 3]);
  assert.ok(owner.pendingEffect.options.every(option => option.definitionId === 'author-demon-stolas'));
  assert.equal(getView(state, 'bob').pendingEffect, null);
  assert.deepEqual(getView(state, 'bob').legalActions, []);
  assert.deepEqual(getView(state, 'alice'), getView(structuredClone(state), 'alice'));
});

test('Tengu panel connects each Air demon and destination to the matching command', () => {
  const state = choiceState();
  const room: RoomView = {
    roomId: 'tengu-ui', code: 'TENGU', name: 'Tengu', capacity: 2, isPrivate: true,
    hostId: 'alice', viewerId: 'alice', seats: [], phase: 'playing', paused: false, presentationUntil: 0,
    serverNow: 0, revision: state.version, presetId: 'author-playtest', gameNow: 0, inputReady: true,
    game: getView(state, 'alice'),
  };
  const markup = pendingEffectPanel(room, '');
  assert.match(markup, /TENGU · scegli un Demone Aria e lo Slot/);
  assert.match(markup, /Aggiungi STOLAS/);
  assert.doesNotMatch(markup, /SELKIE|Tuo Slot 2|disabled/);
  for (const index of [0, 1, 2]) assert.ok(markup.includes(`data-command-index="${index}"`));
  for (const slot of [1, 3, 4]) assert.ok(markup.includes(`Tuo Slot ${slot}`));
  assert.match(pendingEffectPanel(room, 'Attendi il movimento.'), /disabled/);
  assert.equal(pendingEffectPanel({ ...room, viewerId: 'bob', game: getView(state, 'bob') }, ''), '');
});

test('release sends only Tengu to the deck bottom without shuffling or triggering an exposed card', () => {
  const state = choiceState();
  const player = state.players[0];
  const underneath = take(state, 'author-demon-anemos');
  const tengu = take(state, 'author-demon-tengu');
  player.piles[0].push(underneath, tengu);
  state.pendingEffect = null;
  const before = state.invocations.map(card => card.instanceId);
  const rng = state.rngState;
  const result = releaseActiveDemonMutable(state, player, tengu.instanceId);
  assert.equal(result.slot, 0);
  assert.equal(result.returnsToLimbo, false);
  assert.deepEqual(player.piles[0], [underneath]);
  assert.deepEqual(state.invocations.map(card => card.instanceId), [...before, tengu.instanceId]);
  assert.equal(state.pendingEffect, null);
  assert.equal(state.rngState, rng);
});

test('shared release preserves Kukegen’s exception and rejects a buried Demon', () => {
  const state = choiceState();
  const player = state.players[0];
  const underneath = take(state, 'author-demon-anemos');
  const kukegen = take(state, 'author-demon-kukegen');
  player.piles[0].push(underneath, kukegen);
  const before = structuredClone(state);
  assert.throws(() => releaseActiveDemonMutable(state, player, underneath.instanceId));
  assert.deepEqual(state, before);
  const result = releaseActiveDemonMutable(state, player, kukegen.instanceId);
  assert.equal(result.returnsToLimbo, true);
  assert.equal(state.limbo.at(-1)?.instanceId, kukegen.instanceId);
  assert.deepEqual(player.piles[0], [underneath]);
  assert.deepEqual(state.invocations, before.invocations);
});

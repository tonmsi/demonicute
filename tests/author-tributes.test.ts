import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { AUTHOR_TRIBUTE_CARDS, AUTHOR_TRIBUTE_IDS } from '../src/content/author-tributes.js';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';
import { applyCommand, countPlayerStars, createGame, getView, type GameState } from '../src/engine/index.js';
import { findPayment, resourceValue, validatePayment } from '../src/engine/payments.js';
import { AUTHOR_TRIBUTE_DATA } from '../src/content/author-tributes-data.js';
import type { CardInstance, GameAction } from '../src/shared/game.js';
import { cardArtworkMarkup, cardCharacteristicsLabel, cardPresentationFromDefinition } from '../src/client/card-presentation.js';

const setups = ['alice', 'bob', 'eve'].map(id => ({ id, name: id, kind: 'human' as const }));
function setup(): GameState {
  const state = createGame(setups, 128, { preset: 'author-playtest', maxActions: 500 });
  for (const player of state.players) state.supply.push(...player.hand.splice(0));
  return state;
}
function act(state: GameState, action: GameAction, actorId = 'alice'): GameState {
  const result = applyCommand(state, actorId, { id: `tribute-${state.version}`, expectedVersion: state.version, action }, state.lastNow + 1);
  assert.equal(result.ok, true, result.error);
  return result.state;
}
function take(state: GameState, row: number, owner = 'alice'): CardInstance {
  const definition = AUTHOR_TRIBUTE_CARDS.find(card => card.tribute!.row === row)!;
  const index = state.supply.findIndex(card => card.definitionId === definition.id);
  assert.notEqual(index, -1);
  const card = state.supply.splice(index, 1)[0];
  state.players.find(player => player.id === owner)!.hand.push(card);
  return card;
}
function prepare(state: GameState): GameState {
  while (state.challenge?.window) state = act(state, { type: 'challengePass' }, state.challenge.window.actorId);
  return state;
}
const instance = (row: number): CardInstance => ({ instanceId: `test-row-${row}`, definitionId: AUTHOR_TRIBUTE_CARDS.find(card => card.tribute!.row === row)!.id });

test('both author decks contain exactly the 73 workbook rows, with quantities and no historical additions', () => {
  assert.equal(AUTHOR_TRIBUTE_CARDS.length, 73);
  assert.equal(new Set(AUTHOR_TRIBUTE_IDS).size, 73);
  assert.deepEqual(['element', 'magic', 'starshifter', 'artifact'].map(kind => AUTHOR_TRIBUTE_CARDS.filter(card => card.tribute!.kind === kind).length), [36, 10, 15, 12]);
  for (const preset of ['author-playtest', 'author-manual'] as const) {
    const state = createGame(setups, 42, { preset });
    const cards = [...state.supply, ...state.players.flatMap(player => player.hand)];
    assert.deepEqual(cards.map(card => card.definitionId).sort(), [...AUTHOR_TRIBUTE_IDS].sort());
    assert.equal(new Set(cards.map(card => card.instanceId)).size, 73);
    assert.ok(!cards.some(card => card.definitionId === 'author-magic-stella' || card.definitionId.startsWith('author-resource-')));
  }
  for (const row of AUTHOR_TRIBUTE_DATA) {
    const card = AUTHOR_TRIBUTE_CARDS.find(card => card.tribute!.row === row.row)!;
    assert.equal(card.resourceValue, row.value ?? 2);
    assert.equal(card.tribute!.challenge, row.challenge);
    if (row.effect && ![41, 45, 46].includes(row.row)) assert.equal(card.description, row.effect);
    if ('imagePath' in row) assert.equal(createHash('sha256').update(readFileSync(`src/client/public${card.imagePath}`)).digest('hex'), row.imageSha256);
  }
});

test('Mix1 and Mix6 pay three whole Aria OR Acqua, never six or a deficient elemental minimum', () => {
  const base = CARD_DEFINITIONS['author-demon-selkie'];
  for (const row of [18, 23]) for (const element of ['Aria', 'Acqua']) {
    const hand = [instance(row)];
    const cost = { ...base, cost: 3, costRequirement: { element, minimum: 3 } };
    assert.equal(validatePayment(hand, cost, [hand[0].instanceId]), undefined);
    assert.deepEqual(findPayment(hand, cost), [hand[0].instanceId]);
    assert.match(validatePayment(hand, { ...cost, cost: 6 }, [hand[0].instanceId])!, /inferiore/);
    const wrong = instance(10); // 6 Fuoco cannot supply the fourth Acqua/Aria.
    assert.match(validatePayment([...hand, wrong], { ...cost, cost: 4, costRequirement: { element, minimum: 4 } }, [hand[0].instanceId, wrong.instanceId])!, /almeno 4/);
  }
});

test('Magie, Manufatti and Stoppastella pay their current Tribute value', () => {
  for (const row of [38, 60, 61, 62, 63, 73, 74]) assert.equal(resourceValue(CARD_DEFINITIONS[instance(row).definitionId]), 2);
  const ring = CARD_DEFINITIONS['author-artifact-anello-salomone'];
  assert.equal(ring.element, 'Aria');
  assert.deepEqual(ring.modifier, { kind: 'numeric', element: 'Aria', amount: 2 });
  const markup = cardArtworkMarkup(cardPresentationFromDefinition(ring));
  assert.match(markup, /Sfida: \+2 Aria/);
  assert.match(cardCharacteristicsLabel(cardPresentationFromDefinition(ring)), /2 Aria/);
});

test('Gem modifiers change the total once per Magista, after individual protection and zeroing', () => {
  const state = setup();
  state.players[0].piles[0] = [{ instanceId: 'd1', definitionId: 'author-demon-selkie' }];
  state.players[0].piles[1] = [{ instanceId: 'd2', definitionId: 'author-demon-selkie' }];
  state.players[0].gems = ['g1', 'g2', 'g3'];
  const base = countPlayerStars(state.players[0]);
  const plus = countPlayerStars(state.players[0], [{ kind: 'per-gem', amount: 1 }]);
  assert.equal(plus.after, base.after + 3);
  assert.equal(plus.gemAdjustment, 3);
  const negative = countPlayerStars(state.players[0], [{ kind: 'per-gem', amount: -2 }, { kind: 'protect', element: 'Acqua' }]);
  assert.equal(negative.after, base.after - 6);
  assert.equal(countPlayerStars(state.players[1], [{ kind: 'per-gem', amount: 1 }]).after, state.players[1].gems.length);
});

test('new Spostastelle expose only printed rotations and refuse without drawing, even with an empty deck', () => {
  let state = setup();
  const shifter = take(state, 54);
  state = act(state, { type: 'challengeBoss' });
  const shifts = getView(state, 'alice').legalActions.filter(action => action.type === 'challengeShift');
  assert.deepEqual(shifts, [{ type: 'challengeShift', cardId: shifter.instanceId, mode: 'rotate', steps: -2 }]);
  state = act(state, shifts[0]);
  assert.equal(state.boss!.orientation, 3);
  state = setup();
  const refusal = take(state, 48, 'bob');
  state.discard.push(...state.supply.splice(0));
  state = act(state, { type: 'challengeMagist', targetId: 'bob', stake: 1 });
  assert.equal(state.challenge?.window?.actorId, 'bob');
  assert.equal(getView(state, 'bob').legalActions.some(action => action.type === 'challengeShift' && action.mode === 'redirect'), false);
  state = act(state, { type: 'challengeShift', cardId: refusal.instanceId, mode: 'refuse' }, 'bob');
  assert.equal(state.challengeHistory.at(-1)?.result?.outcome, 'refused');
  assert.equal(state.players[1].hand.length, 0);
  assert.equal(state.events.some(event => event.type === 'challengeShiftDraw'), false);
});

test('Stoppastella cancels the last Spostastelle and preserves a declined anticlockwise choice', () => {
  for (const accept of [true, false]) {
    let state = setup();
    const shifter = take(state, 48);
    const stopper = take(state, 60, 'bob');
    state = act(state, { type: 'challengeBoss' });
    state = act(state, { type: 'challengeShift', cardId: shifter.instanceId, mode: 'rotate', steps: -1 });
    assert.equal(state.pendingEffect?.sourceCardId, stopper.instanceId);
    state = act(state, { type: 'resolveOptionalEffect', accept }, 'bob');
    assert.equal(state.boss!.orientation, accept ? 0 : 4);
    assert.equal(state.discard.some(card => card.instanceId === stopper.instanceId), accept);
    assert.ok(state.discard.some(card => card.instanceId === shifter.instanceId));
  }
});

test('Hocus Pocus moves at most two distinct inactive own Demons and offers private resumable choices', () => {
  let state = setup();
  const hocus = take(state, 47);
  const demon = (id: string): CardInstance => ({ instanceId: id, definitionId: 'author-demon-selkie' });
  state.players[0].piles = [[demon('buried1'), demon('buried2'), demon('top1')], [demon('top2')], [demon('top3')], []];
  state.players[1].piles[0] = [demon('opponent-buried'), demon('opponent-top')];
  state = act(state, { type: 'playMagic', cardId: hocus.instanceId });
  assert.equal(state.actionsRemaining, 1);
  assert.equal(getView(state, 'bob').pendingEffect, null);
  let options = getView(state, 'alice').legalActions;
  assert.ok(options.every(action => action.type === 'resolveHocus' && action.cardId !== 'opponent-buried' && action.cardId !== 'top1' && action.slot !== 3));
  const first = { type: 'resolveHocus', cardId: 'buried1', slot: 1 } as const;
  const command = { id: 'hocus-first', expectedVersion: state.version, action: first };
  const result = applyCommand(state, 'alice', command, state.lastNow + 1);
  assert.equal(result.ok, true);
  state = result.state;
  assert.equal(applyCommand(state, 'alice', command, state.lastNow + 1).duplicate, true);
  options = getView(state, 'alice').legalActions;
  assert.ok(options.every(action => action.type !== 'resolveHocus' || action.cardId !== 'buried1'));
  state = act(state, { type: 'resolveHocus', cardId: 'buried2', slot: 2 });
  assert.equal(state.pendingEffect, null);
  assert.equal(state.players[0].piles[1].at(-1)!.instanceId, 'top2');
  assert.equal(state.players[0].piles[2].at(-1)!.instanceId, 'top3');
  assert.deepEqual(state.players[0].piles[0].map(card => card.instanceId), ['top1']);
  assert.equal(state.actionsRemaining, 1);
});

test('playing Stoppastella also offers Orias its own optional draw', () => {
  let state = setup();
  const shifter = take(state, 55);
  take(state, 60, 'bob');
  state.players[1].piles[0] = [{ instanceId: 'orias-bottom', definitionId: 'author-demon-basan' }, { instanceId: 'orias-top', definitionId: 'author-demon-orias' }];
  state = act(state, { type: 'challengeBoss' });
  state = act(state, { type: 'challengeShift', cardId: shifter.instanceId, mode: 'rotate', steps: 2 });
  state = act(state, { type: 'resolveOptionalEffect', accept: true }, 'bob');
  assert.equal(state.pendingEffect?.kind, 'orias-draw');
  assert.equal(state.pendingEffect?.actorId, 'bob');
  assert.equal(getView(state, 'alice').pendingEffect, null);
  assert.equal(state.boss!.orientation, 0);
});

test('Psicacogia requires an additional Fire payment and cannot discard itself as payment', () => {
  let state = setup();
  const magic = take(state, 42);
  assert.equal(getView(state, 'alice').legalActions.some(action => action.type === 'playMagic' && action.cardId === magic.instanceId), false);
  const payment = take(state, 22); // 3 Acqua OR Fuoco.
  const action = getView(state, 'alice').legalActions.find(action => action.type === 'playMagic' && action.cardId === magic.instanceId)!;
  assert.ok(action.type === 'playMagic');
  assert.deepEqual(action.paymentIds, [payment.instanceId]);
  state = act(state, action);
  assert.ok(state.discard.some(card => card.instanceId === magic.instanceId));
  assert.ok(state.discard.some(card => card.instanceId === payment.instanceId));
});

test('Karma cancels one activation and uses ordinary blocking until end of turn', () => {
  let state = createGame(setups, 5, { preset: 'author-manual' });
  for (const player of state.players) state.supply.push(...player.hand.splice(0));
  take(state, 41, 'bob');
  const index = state.invocations.findIndex(card => card.definitionId === 'author-demon-bafometto');
  assert.notEqual(index, -1);
  const demon = state.invocations.splice(index, 1)[0];
  state.players[0].piles[0].push(demon);
  state = act(state, { type: 'activate', cardId: demon.instanceId });
  state = act(state, { type: 'resolveOptionalEffect', accept: true }, 'bob');
  state = act(state, { type: 'manualCard', cardId: demon.instanceId, operation: 'circle', slot: 1 });
  assert.equal(state.players[0].piles[1][0].blocked, true);
  state = act(state, { type: 'manualCard', cardId: demon.instanceId, operation: 'limbo' });
  assert.equal(state.limbo.find(card => card.instanceId === demon.instanceId)!.blocked, true);
  state = act(state, { type: 'manualCard', cardId: demon.instanceId, operation: 'circle', slot: 0 });
  assert.equal(state.players[0].piles[0][0].karmaCircleId, undefined);
  state = act(state, { type: 'endTurn' });
  assert.equal(state.players[0].piles[0][0].blocked, undefined);
});

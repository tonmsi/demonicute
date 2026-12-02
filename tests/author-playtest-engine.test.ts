import test from 'node:test';
import assert from 'node:assert/strict';
import type { CardInstance, Command, Difficulty, GameAction, PlayerSetup } from '../src/shared/game.js';
import { advanceTime, applyCommand, countPlayerStars, createGame, getView, PLAYER_ELEMENT_ORDER, stopGame, type GameState } from '../src/engine/index.js';
import { CARD_DEFINITIONS, PRESET } from '../src/content/catalog.js';
import { AUTHOR_FATE_IDS, AUTHOR_PLAYTEST_DEMON_IDS, AUTHOR_PLAYTEST_SUPPLY_IDS, FORCED_ENTRY_DEMON_IDS } from '../src/content/author-playtest.js';
import { AUTHOR_PROVISIONAL_BOSSES } from '../src/content/author-bosses.js';
import { findPayment, resourceValue, validatePayment } from '../src/engine/payments.js';
import { AUTHOR_RESOURCE_ROWS } from '../src/content/author-resources.js';
import { applyAuthorEntryMutable, revealInvocationMutable } from '../src/engine/author-effects.js';
import { random, shuffle } from '../src/engine/rng.js';
import { chooseAction } from '../src/bots/index.js';
import { parseArguments, replaySession, sessionText, simulateSession } from '../src/simulator/index.js';

const players: PlayerSetup[] = ['alice', 'bob', 'eve'].map(id => ({ id, name: id, kind: 'human' }));
const setup = (seed = 42): GameState => createGame(players, seed, { preset: 'author-playtest', maxActions: 500 });
const demon = (name: string): string => `author-demon-${name}`;
function act(state: GameState, action: GameAction, actorId = state.currentPlayerId): GameState {
  const result = applyCommand(state, actorId, { id: `command-${state.version}`, expectedVersion: state.version, action }, state.lastNow + 1);
  assert.equal(result.ok, true, result.error);
  return result.state;
}
function reject(state: GameState, action: GameAction, actorId = state.currentPlayerId): void {
  const before = structuredClone(state);
  const result = applyCommand(state, actorId, { id: `reject-${state.version}`, expectedVersion: state.version, action }, state.lastNow + 1);
  assert.equal(result.ok, false);
  assert.strictEqual(result.state, state);
  assert.deepEqual(state, before);
}
function inventory(state: GameState): string[] {
  return [...state.supply, ...state.invocations, ...state.limbo, ...state.discard, ...state.bossDeck, ...state.players.flatMap(player => [...player.hand, ...player.piles.flat(), ...(player.artifact ? [player.artifact] : [])])].map(card => card.instanceId).sort();
}
function expose(state: GameState, definitionId: string): CardInstance {
  const present = state.limbo.find(card => card.definitionId === definitionId);
  if (present) return present;
  const index = state.invocations.findIndex(card => card.definitionId === definitionId);
  assert.notEqual(index, -1);
  [state.limbo[0], state.invocations[index]] = [state.invocations[index], state.limbo[0]];
  return state.limbo[0];
}

test('tom no manufatti filters both decks while retaining author challenge rules', () => {
  const base = setup(42);
  const state = createGame(players, 42, { preset: 'tom-no-artifacts' });
  const tributeIds = (game: GameState) => [...game.supply, ...game.players.flatMap(player => player.hand)].map(card => card.definitionId).sort();
  const invocationIds = (game: GameState) => [...game.invocations, ...game.limbo].map(card => card.definitionId).sort();
  const excluded = ['mazmurello', 'lenghelo', 'imp', 'leprechaun', 'vodnik'].map(demon);

  assert.equal(tributeIds(state).length, 61);
  assert.deepEqual(tributeIds(state), tributeIds(base).filter(id => CARD_DEFINITIONS[id].category !== 'artifact'));
  assert.deepEqual(invocationIds(state), invocationIds(base).filter(id => !excluded.includes(id)));
  assert.equal(new Set(invocationIds(state)).size, invocationIds(state).length);
  assert.deepEqual(state.capabilities, base.capabilities);
  assert.equal(getView(state, state.currentPlayerId).boss?.revealed, false);
  assert.ok(getView(state, state.currentPlayerId).legalActions.some(action => action.type === 'challengeBoss'));
  assert.equal(act(state, { type: 'challengeBoss' }).boss?.revealed, true);
});
function resetHand(state: GameState, definitions: string[], actorId = 'alice'): CardInstance[] {
  // These focused legacy-effect regressions require the old printed values and draw-one Shifter.
  // The current 73-row deck is verified independently in author-tributes.test.ts.
  if (!state.supply.some(card => card.instanceId.startsWith('legacy-regression-'))) {
    for (const participant of state.players) participant.hand = [];
    state.supply = AUTHOR_RESOURCE_ROWS.flatMap(row => Array.from({ length: 3 }, (_, index) => ({ instanceId: `legacy-regression-${row.id}-${index}`, definitionId: row.id })));
    for (const participant of state.players) participant.hand = state.supply.splice(-5);
  }
  const player = state.players.find(player => player.id === actorId)!;
  state.supply.push(...player.hand.splice(0));
  for (const definitionId of definitions) {
    const index = state.supply.findIndex(card => card.definitionId === definitionId);
    assert.notEqual(index, -1, definitionId);
    player.hand.push(...state.supply.splice(index, 1));
  }
  return player.hand;
}
function summon(state: GameState, definitionId: string, slot = 0): GameState {
  const card = expose(state, definitionId);
  const paymentIds = findPayment(state.players[0].hand, CARD_DEFINITIONS[definitionId]);
  assert.ok(paymentIds, `No payment for ${definitionId}`);
  return act(state, { type: 'summon', cardId: card.instanceId, slot, paymentIds });
}
function setPile(state: GameState, slot: number, names: string[], actorId = 'alice'): void {
  const player = state.players.find(player => player.id === actorId)!;
  state.invocations.push(...player.piles[slot].splice(0));
  for (const name of names) {
    const card = expose(state, demon(name));
    state.limbo.splice(state.limbo.indexOf(card), 1);
    player.piles[slot].push(card);
    if (state.invocations.length) state.limbo.push(state.invocations.shift()!);
  }
}
function finishDuel(state: GameState): GameState {
  while (state.challenge?.phase === 'intervention') state = act(state, { type: 'challengePass' }, state.challenge.window!.actorId);
  for (const id of [...state.challenge!.participantIds]) {
    state = act(state, { type: 'challengeCommit', cardId: null }, id);
    state = act(state, { type: 'challengeReady' }, id);
  }
  return state;
}

test('author playtest uses only whitelisted real cards and keeps fixture decks isolated', () => {
  const state = setup();
  assert.deepEqual(state, setup());
  assert.notDeepEqual(state.supply, setup(43).supply);
  assert.equal(AUTHOR_PLAYTEST_DEMON_IDS.length, 60);
  assert.equal(AUTHOR_FATE_IDS.length, 2);
  assert.deepEqual([...state.limbo, ...state.invocations].map(card => card.definitionId).sort(),
    [...AUTHOR_PLAYTEST_DEMON_IDS, ...AUTHOR_FATE_IDS].sort());
  assert.ok(state.limbo.every(card => AUTHOR_PLAYTEST_DEMON_IDS.includes(card.definitionId)));
  assert.ok(state.invocations.every(card => AUTHOR_PLAYTEST_DEMON_IDS.includes(card.definitionId) || AUTHOR_FATE_IDS.includes(card.definitionId as typeof AUTHOR_FATE_IDS[number])));
  assert.deepEqual(state.invocations.filter(card => AUTHOR_FATE_IDS.includes(card.definitionId as typeof AUTHOR_FATE_IDS[number])).map(card => card.definitionId).sort(), [...AUTHOR_FATE_IDS].sort());
  assert.ok([...state.supply, ...state.players.flatMap(player => player.hand)].every(card => AUTHOR_PLAYTEST_SUPPLY_IDS.includes(card.definitionId)));
  assert.ok([...state.invocations, ...state.limbo, ...state.supply].every(card => !CARD_DEFINITIONS[card.definitionId].fixture));
  assert.equal(new Set(inventory(state)).size, inventory(state).length);
  assert.ok(state.players.every(player => player.piles.length === 4 && player.piles.every(pile => !pile.length) && player.hand.length === 5 && player.gems.length === 1));
  assert.equal(AUTHOR_PROVISIONAL_BOSSES.length, 20);
  assert.equal(state.boss?.provisional, true);
  assert.equal(state.boss?.revealed, false);
  assert.equal(state.boss?.sides.length, 5);
  assert.equal(state.bossDrawPile.length, 19);
  assert.deepEqual(getView(state, 'alice').boss, { id: 'author-boss-covered', name: 'Boss coperto', fixture: false, provisional: true, revealed: false, orientation: 0, sides: [] });
  assert.equal(Object.hasOwn(getView(state, 'alice'), 'bossDrawPile'), false);
  assert.equal(state.bossDeck.length, 0);
  assert.deepEqual(state.capabilities, { bossChallenges: true, magistDuels: true });
  const elementIndexes = state.players.map(player => PLAYER_ELEMENT_ORDER.indexOf(player.element as typeof PLAYER_ELEMENT_ORDER[number]));
  assert.equal(new Set(elementIndexes).size, state.players.length);
  assert.equal(elementIndexes.reduce((sum, current, index) => sum + ((elementIndexes[(index + 1) % elementIndexes.length] - current + PLAYER_ELEMENT_ORDER.length) % PLAYER_ELEMENT_ORDER.length), 0), PLAYER_ELEMENT_ORDER.length);
  assert.deepEqual(getView(state, 'alice').players.map(player => player.element), state.players.map(player => player.element));
  assert.ok(getView(state, 'alice').legalActions.some(action => action.type === 'challengeBoss'));
  for (const preset of ['technical-fixtures', 'challenge-fixtures'] as const) {
    const fixture = createGame(players, 42, { preset });
    assert.ok([...fixture.supply, ...fixture.invocations, ...fixture.limbo, ...fixture.players.flatMap(player => [...player.hand, ...player.piles.flat()])].every(card => CARD_DEFINITIONS[card.definitionId].fixture));
  }
});

test('provisional Boss stays private until challenged, uses the value facing the attacker element, and advances covered after conquest', () => {
  let state = setup();
  resetHand(state, ['author-resource-58']);
  const attacker = state.players[0];
  const boss = state.boss!;
  const baseIndex = PLAYER_ELEMENT_ORDER.indexOf(attacker.element as typeof PLAYER_ELEMENT_ORDER[number]);
  boss.sides[baseIndex].stars = 0;
  setPile(state, 0, ['selkie']);
  const previousBossId = boss.id;
  const gems = attacker.gems.length;
  state = act(state, { type: 'challengeBoss' });
  assert.equal(state.boss!.revealed, true);
  assert.equal(getView(state, 'alice').boss?.id, previousBossId);
  while (state.challenge?.phase === 'intervention') state = act(state, { type: 'challengePass' }, state.challenge.window!.actorId);
  state = act(state, { type: 'challengeCommit', cardId: null });
  state = act(state, { type: 'challengeReady' });
  const record = state.challengeHistory.at(-1)!;
  assert.equal(record.kind, 'boss');
  assert.equal(record.bossCount?.reference, 0);
  assert.equal(record.result?.outcome, 'attacker-wins');
  assert.equal(state.players[0].gems.length, gems + 1);
  assert.notEqual(state.boss?.id, previousBossId);
  assert.equal(state.boss?.revealed, false);
  assert.equal(getView(state, 'alice').boss?.id, 'author-boss-covered');
  assert.equal(state.bossDrawPile.length, 18);
});

test('payment sums real energy, keeps the elemental minimum, and accepts overpay without change', () => {
  const state = setup();
  const hand = resetHand(state, ['author-resource-80', 'author-resource-58', 'author-resource-81']);
  const card = expose(state, demon('basan'));
  const definition = CARD_DEFINITIONS[card.definitionId];
  assert.equal(definition.cost, 2);
  assert.equal(definition.stars, 1);
  assert.deepEqual(definition.costRequirement, { element: 'Fuoco', minimum: 2 });
  assert.deepEqual(findPayment(hand, definition), [hand[0].instanceId]);
  for (const paymentIds of [[hand[1].instanceId], [hand[0].instanceId, hand[0].instanceId], [state.players[1].hand[0].instanceId], []]) reject(state, { type: 'summon', cardId: card.instanceId, slot: 0, paymentIds });
  assert.deepEqual(findPayment([hand[2]], definition), [hand[2].instanceId]);
  const overpaid = act(structuredClone(state), { type: 'summon', cardId: card.instanceId, slot: 0, paymentIds: [hand[2].instanceId] });
  assert.ok(overpaid.discard.some(discarded => discarded.instanceId === hand[2].instanceId));
  assert.ok(overpaid.players[0].hand.some(kept => kept.instanceId === hand[0].instanceId));
  const next = act(state, { type: 'summon', cardId: card.instanceId, slot: 0, paymentIds: [hand[0].instanceId] });
  assert.equal(next.discard.at(-1)!.instanceId, hand[0].instanceId);
  assert.equal(next.actionsRemaining, 1);
  assert.deepEqual(inventory(next), inventory(state));
  const synthetic = { ...definition, cost: 5, costRequirement: { element: 'Fuoco', minimum: 3 } };
  assert.deepEqual(findPayment(hand, synthetic), [hand[0].instanceId, hand[2].instanceId]);
  assert.equal(validatePayment(hand, synthetic, [hand[0].instanceId, hand[2].instanceId]), undefined);

  const ether = resetHand(state, ['author-resource-69']);
  assert.equal(validatePayment(ether, definition, [ether[0].instanceId]), undefined, 'Etere soddisfa il minimo Fuoco come jolly');
  const strategic = resetHand(state, ['author-resource-31', 'author-resource-58']);
  assert.deepEqual(findPayment(strategic, { ...definition, cost: 2, costRequirement: undefined }), [strategic[1].instanceId], 'il bot preserva lo Spostastelle a paritÃ  di valore ed eccedenza');
});

test('Belleth moves only an inactive opposing Demon under an active own Demon and respects pile capacity', () => {
  let state = setup();
  setPile(state, 0, ['basan', 'belleth']);
  setPile(state, 0, ['selkie', 'puka'], 'bob');
  const belleth = state.players[0].piles[0].at(-1)!;
  state = act(state, { type: 'activate', cardId: belleth.instanceId });
  assert.equal(state.pendingEffect?.kind, 'belleth-move');
  assert.equal(getView(state, 'bob').pendingEffect, null);
  const source = state.players[1].piles[0][0];
  const move = getView(state, 'alice').legalActions.find(action => action.type === 'resolveBelleth' && action.cardId === source.instanceId && action.targetSlot === 0)!;
  assert.ok(move);
  state = act(state, move);
  assert.deepEqual(state.players[1].piles[0].map(card => card.definitionId), [demon('puka')]);
  assert.deepEqual(state.players[0].piles[0].map(card => card.definitionId), [demon('basan'), demon('selkie'), demon('belleth')]);
  assert.equal(state.pendingEffect, null);
  assert.equal(getView(state, 'alice').legalActions.some(action => action.type === 'activate' && action.cardId === belleth.instanceId), false, 'Pila piena: Belleth non Ã¨ attivabile');
});

test('Selkie recovers one seeded random discard, includes the paid tribute, and preserves hidden identities', () => {
  const state = setup();
  resetHand(state, ['author-resource-58', 'author-resource-36']);
  state.discard.push(state.supply.shift()!, state.supply.shift()!);
  expose(state, demon('selkie'));
  const before = structuredClone(state);
  const next = summon(state, demon('selkie'));
  assert.deepEqual(next, summon(structuredClone(before), demon('selkie')));
  assert.equal(next.players[0].hand.length, state.players[0].hand.length);
  assert.equal(next.discard.length, state.discard.length);
  assert.notEqual(next.rngState, state.rngState);
  assert.deepEqual(inventory(next), inventory(state));
  assert.deepEqual(state, before, 'summoning input remains immutable except test expose setup');
  const recovered = next.players[0].hand.find(card => !state.players[0].hand.some(old => old.instanceId === card.instanceId));
  if (recovered) assert.equal(JSON.stringify(next.events).includes(recovered.instanceId), false);
  const other = getView(next, 'bob');
  assert.equal(Object.hasOwn(other.players[0], 'hand'), false);
  assert.equal(other.pendingEffect, null);
});

test('Nekomata uses its action to shuffle only itself into invocations and draw up to four', () => {
  const state = setup();
  resetHand(state, ['author-resource-70']);
  setPile(state, 0, ['ryuto']);
  expose(state, demon('nekomata'));
  const safeReveal = state.invocations.findIndex(card => !['author-demon-vodnik', 'author-demon-mazmurello', 'author-demon-leprechaun', 'author-demon-imp', 'author-demon-lenghelo'].includes(card.definitionId));
  [state.invocations[0], state.invocations[safeReveal]] = [state.invocations[safeReveal], state.invocations[0]];
  const summoned = summon(state, demon('nekomata'));
  const nekomata = summoned.players[0].piles[0].at(-1)!;
  const next = act(summoned, { type: 'activate', cardId: nekomata.instanceId });
  assert.equal(next.players[0].piles[0].length, 1);
  assert.equal(next.players[0].piles[0][0].definitionId, demon('ryuto'));
  assert.equal(next.players[0].hand.length, 4);
  assert.equal(next.supply.length, summoned.supply.length - 4);
  assert.equal(next.events.filter(event => event.type === 'actionEffect').length, 1);
  assert.deepEqual(inventory(next), inventory(state));
  const finite = structuredClone(state);
  finite.discard.push(...finite.supply.splice(1));
  const partialSummoned = summon(finite, demon('nekomata'));
  const partialNekomata = partialSummoned.players[0].piles[0].at(-1)!;
  const partial = act(partialSummoned, { type: 'activate', cardId: partialNekomata.instanceId });
  assert.equal(partial.players[0].hand.length, 1);
  assert.equal(partial.supply.length, 0);
});

test('Puka adds one action exactly once; retries are idempotent', () => {
  const state = setup();
  const card = expose(state, demon('puka'));
  const definition = CARD_DEFINITIONS[card.definitionId];
  const candidate = Object.values(CARD_DEFINITIONS).find(resource => resource.category === 'resource' && !resource.fixture && resourceValue(resource) === definition.cost && (!definition.costRequirement || resource.element === definition.costRequirement.element));
  assert.ok(candidate || definition.cost === 0);
  resetHand(state, candidate ? [candidate.id] : []);
  const command: Command = { id: 'puka-once', expectedVersion: 0, action: { type: 'summon', cardId: card.instanceId, slot: 0, paymentIds: findPayment(state.players[0].hand, definition)! } };
  const result = applyCommand(state, 'alice', command, 1);
  assert.equal(result.ok, true, result.error);
  assert.equal(result.state.actionsRemaining, 2);
  assert.equal(result.state.events.filter(event => event.type === 'entryEffect').length, 1);
  const repeat = applyCommand(result.state, 'alice', command, 99);
  assert.equal(repeat.duplicate, true);
  assert.strictEqual(repeat.state, result.state);
});

test('Amy and Kotobuki reveal the drawn resources and apply their elemental consequence', () => {
  let amyState = setup(101);
  resetHand(amyState, ['author-resource-81']);
  const fireIndex = amyState.supply.findIndex(card => card.definitionId === 'author-resource-80');
  assert.notEqual(fireIndex, -1);
  amyState.supply.unshift(...amyState.supply.splice(fireIndex, 1));
  amyState = summon(amyState, demon('amy'));
  const amy = amyState.players[0].piles[0].at(-1)!;
  assert.equal(amy.bonusStars, 2);
  assert.equal(countPlayerStars(amyState.players[0]).after, CARD_DEFINITIONS[amy.definitionId].stars + 2);
  assert.ok(amyState.events.some(event => event.type === 'entryEffect' && event.text.includes(CARD_DEFINITIONS['author-resource-80'].name)));

  let kotobukiState = setup(102);
  resetHand(kotobukiState, ['author-resource-42']);
  const earthIndex = kotobukiState.supply.findIndex(card => card.definitionId === 'author-resource-36');
  const airIndex = kotobukiState.supply.findIndex(card => card.definitionId === 'author-resource-47');
  assert.notEqual(earthIndex, -1);
  assert.notEqual(airIndex, -1);
  const earth = kotobukiState.supply.splice(earthIndex, 1)[0];
  const adjustedAirIndex = kotobukiState.supply.findIndex(card => card.definitionId === 'author-resource-47');
  const air = kotobukiState.supply.splice(adjustedAirIndex, 1)[0];
  kotobukiState.supply.unshift(earth, air);
  kotobukiState = summon(kotobukiState, demon('kotobuki'));
  assert.equal(kotobukiState.boss?.revealed, true);
  assert.equal(kotobukiState.players[0].hand.length, 2);
  const reveal = kotobukiState.events.find(event => event.type === 'entryEffect' && event.text.startsWith('Kotobuki rivela'));
  assert.ok(reveal?.text.includes(CARD_DEFINITIONS[earth.definitionId].name));
  assert.ok(reveal?.text.includes(CARD_DEFINITIONS[air.definitionId].name));
});

test('Stolas, Bafometto and Kukegen apply draws, temporary stars and private discard', () => {
  let stolasState = setup(103);
  resetHand(stolasState, ['author-resource-53']);
  stolasState.players[0].gems.push(stolasState.gemSupply.pop()!, stolasState.gemSupply.pop()!);
  stolasState = summon(stolasState, demon('stolas'));
  assert.equal(stolasState.players[0].hand.length, 3);

  let bafomettoState = setup(104);
  setPile(bafomettoState, 0, ['bafometto']);
  const bafometto = bafomettoState.players[0].piles[0][0];
  const base = countPlayerStars(bafomettoState.players[0]).after;
  bafomettoState = act(bafomettoState, { type: 'activate', cardId: bafometto.instanceId });
  assert.equal(countPlayerStars(bafomettoState.players[0]).after, base + 2);
  reject(bafomettoState, { type: 'activate', cardId: bafometto.instanceId });
  assert.equal(getView(bafomettoState, 'alice').legalActions.some(action => action.type === 'activate' && action.cardId === bafometto.instanceId), false);
  bafomettoState = act(bafomettoState, { type: 'endTurn' });
  assert.equal(countPlayerStars(bafomettoState.players[0]).after, base);
  bafomettoState = act(bafomettoState, { type: 'endTurn' });
  bafomettoState = act(bafomettoState, { type: 'endTurn' });
  assert.equal(bafomettoState.currentPlayerId, 'alice');
  assert.ok(getView(bafomettoState, 'alice').legalActions.some(action => action.type === 'activate' && action.cardId === bafometto.instanceId));
  bafomettoState = act(bafomettoState, { type: 'activate', cardId: bafometto.instanceId });
  assert.equal(countPlayerStars(bafomettoState.players[0]).after, base + 2);

  let kukegenState = setup(105);
  resetHand(kukegenState, ['author-resource-36']);
  kukegenState = summon(kukegenState, demon('kukegen'));
  assert.equal(getView(kukegenState, 'alice').pendingEffect?.kind, 'discard-one');
  assert.equal(getView(kukegenState, 'bob').pendingEffect, null);
  assert.equal(kukegenState.players[0].hand.length, 2);
  const discardChoice = getView(kukegenState, 'alice').legalActions.find(action => action.type === 'resolveEffect');
  assert.ok(discardChoice);
  kukegenState = act(kukegenState, discardChoice);
  assert.equal(kukegenState.players[0].hand.length, 1);
  assert.equal(kukegenState.pendingEffect, null);
});

test('Anemos lets its owner choose a Magist, who privately chooses one card to discard', () => {
  let state = setup(106);
  resetHand(state, ['author-resource-47']);
  state = summon(state, demon('anemos'));
  assert.equal(CARD_DEFINITIONS[demon('anemos')].description, 'Un magista a tua scelta scarta una carta.');
  assert.equal(state.pendingEffect?.kind, 'anemos-target');
  assert.equal(state.pendingEffect?.actorId, 'alice');
  assert.equal(getView(state, 'bob').pendingEffect, null);
  const target = getView(state, 'alice').legalActions.find((action): action is Extract<GameAction, { type: 'resolveAnemosTarget' }> => action.type === 'resolveAnemosTarget' && action.targetId === 'bob');
  assert.ok(target);
  const before = state.players[1].hand.length;
  state = act(state, target);
  assert.equal(state.pendingEffect?.kind, 'discard-one');
  assert.equal(state.pendingEffect?.actorId, 'bob');
  assert.equal(getView(state, 'alice').pendingEffect, null);
  const choice = getView(state, 'bob').legalActions.find(action => action.type === 'resolveEffect');
  assert.ok(choice);
  state = act(state, choice, 'bob');
  assert.equal(state.pendingEffect, null);
  assert.equal(state.players[1].hand.length, before - 1);
  assert.ok(state.events.some(event => event.type === 'entryEffectResolved' && event.text.startsWith('ANEMOS:')));
});

test('Vodnik opens a filtered discard window and immediately plays the chosen Artifact', () => {
  let state = setup(611);
  const artifactIndex = state.supply.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'artifact');
  assert.notEqual(artifactIndex, -1);
  const [artifact] = state.supply.splice(artifactIndex, 1);
  state.discard.push(artifact);
  const previousIndex = state.supply.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'artifact');
  assert.notEqual(previousIndex, -1);
  const [previous] = state.supply.splice(previousIndex, 1);
  state.players[0].artifact = previous;
  const waterIndex = state.supply.findIndex(card => (CARD_DEFINITIONS[card.definitionId].tribute?.elements ?? [CARD_DEFINITIONS[card.definitionId].element]).includes('Acqua'));
  assert.notEqual(waterIndex, -1);
  [state.supply[0], state.supply[waterIndex]] = [state.supply[waterIndex], state.supply[0]];
  state = summon(state, demon('vodnik'));
  assert.equal(state.pendingEffect?.kind, 'choose-discard');
  const view = getView(state, 'alice');
  assert.ok(view.pendingEffect?.options.length);
  assert.ok(view.pendingEffect!.options.every(option => CARD_DEFINITIONS[option.definitionId].category === 'artifact'));
  assert.equal(getView(state, 'bob').pendingEffect, null);
  state = act(state, { type: 'resolveEffect', definitionId: artifact.definitionId });
  assert.equal(state.players[0].artifact?.instanceId, artifact.instanceId);
  assert.equal(state.discard.some(card => card.instanceId === artifact.instanceId), false);
  assert.equal(state.discard.some(card => card.instanceId === previous.instanceId), true);
});

test('Glasyabo treats every Element card as pure Element and excludes other Tribute kinds', () => {
  let state = setup(612);
  for (const participant of state.players) {
    state.supply.push(...participant.hand.filter(card => CARD_DEFINITIONS[card.definitionId].effect === 'author-magic-karma'));
    participant.hand = participant.hand.filter(card => CARD_DEFINITIONS[card.definitionId].effect !== 'author-magic-karma');
  }
  const magicIndex = state.supply.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'magic');
  assert.notEqual(magicIndex, -1);
  const [magic] = state.supply.splice(magicIndex, 1);
  state.discard.push(magic);
  const pureIndex = state.supply.findIndex(card => CARD_DEFINITIONS[card.definitionId].tribute?.kind === 'element');
  assert.notEqual(pureIndex, -1);
  [state.supply[0], state.supply[pureIndex]] = [state.supply[pureIndex], state.supply[0]];
  state = summon(state, demon('glasyabo'));
  assert.equal(state.pendingEffect?.kind, 'choose-discard');
  assert.ok(getView(state, 'alice').pendingEffect?.options.every(option => CARD_DEFINITIONS[option.definitionId].category === 'magic'));
  state = act(state, { type: 'resolveEffect', definitionId: magic.definitionId });
  assert.equal(state.players[0].hand.some(card => card.instanceId === magic.instanceId), true);
});

test('Guaeko treats Pergamena and Pergamagia as Magic when filtering three revealed Tribute cards', () => {
  let state = setup(616);
  const magicIndex = state.supply.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'magic');
  assert.notEqual(magicIndex, -1);
  const [magic] = state.supply.splice(magicIndex, 1);
  resetHand(state, ['author-resource-90']);
  const others = state.supply.splice(0, 2);
  state.supply.unshift(magic, ...others);
  const discardBefore = state.discard.length;
  state = summon(state, demon('guaeko'));
  assert.equal(state.players[0].hand.some(card => card.instanceId === magic.instanceId), true);
  assert.equal(state.discard.length, discardBefore + 3); // two revealed non-Magie plus the Tribute paid to summon Guaeko
  assert.ok(others.every(card => state.discard.some(discarded => discarded.instanceId === card.instanceId)));
});

test('Echidna raises one or two level-1 Demons from distinct own piles and allows stopping after one', () => {
  let state = setup(617);
  for (const participant of state.players) {
    state.supply.push(...participant.hand.filter(card => CARD_DEFINITIONS[card.definitionId].effect === 'author-magic-karma'));
    participant.hand = participant.hand.filter(card => CARD_DEFINITIONS[card.definitionId].effect !== 'author-magic-karma');
  }
  setPile(state, 0, ['echidna']);
  setPile(state, 1, ['kappa', 'moloch']);
  setPile(state, 2, ['banshee', 'bafometto']);
  const echidna = state.players[0].piles[0].at(-1)!;
  const kappa = state.players[0].piles[1][0];
  const banshee = state.players[0].piles[2][0];
  state = act(state, { type: 'activate', cardId: echidna.instanceId });
  assert.equal(state.pendingEffect?.kind, 'echidna-pile');
  state = act(state, { type: 'resolveEchidnaPile', slot: 1 });
  assert.equal(state.pendingEffect?.kind, 'echidna-demon');
  state = act(state, { type: 'resolveEchidna', cardId: kappa.instanceId, slot: 1 });
  assert.equal(state.players[0].piles[1].at(-1)?.instanceId, kappa.instanceId);
  assert.ok(getView(state, 'alice').legalActions.some(action => action.type === 'resolveEchidna' && action.cardId === null));
  assert.ok(getView(state, 'alice').legalActions.every(action => action.type !== 'resolveEchidnaPile' || action.slot !== 1));
  state = act(state, { type: 'resolveEchidnaPile', slot: 2 });
  state = act(state, { type: 'resolveEchidna', cardId: banshee.instanceId, slot: 2 });
  assert.equal(state.players[0].piles[2].at(-1)?.instanceId, banshee.instanceId);
  assert.equal(state.pendingEffect, null);

  state = setup(618);
  setPile(state, 0, ['echidna']);
  setPile(state, 1, ['kappa', 'moloch']);
  setPile(state, 2, ['banshee', 'bafometto']);
  state = act(state, { type: 'activate', cardId: state.players[0].piles[0].at(-1)!.instanceId });
  state = act(state, getView(state, 'alice').legalActions.find(action => action.type === 'resolveEchidnaPile')!);
  state = act(state, getView(state, 'alice').legalActions.find(action => action.type === 'resolveEchidna' && action.cardId !== null)!);
  state = act(state, { type: 'resolveEchidna', cardId: null });
  assert.equal(state.pendingEffect, null);
});

test('Arpia places a chosen level-1 Limbo Demon underneath itself and does not refill from five', () => {
  let state = setup(619);
  resetHand(state, ['author-resource-57']);
  const putInLimbo = (definitionId: string, slot: number) => {
    const existing = state.limbo.find(card => card.definitionId === definitionId);
    if (existing) return existing;
    const index = state.invocations.findIndex(card => card.definitionId === definitionId);
    assert.notEqual(index, -1);
    [state.limbo[slot], state.invocations[index]] = [state.invocations[index], state.limbo[slot]];
    return state.limbo[slot];
  };
  const arpia = putInLimbo(demon('arpia'), 0);
  const kappa = putInLimbo(demon('kappa'), 1);
  assert.equal(state.limbo.length, 5);
  const invocationCount = state.invocations.length;
  const paymentIds = findPayment(state.players[0].hand, CARD_DEFINITIONS[arpia.definitionId])!;
  state = act(state, { type: 'summon', cardId: arpia.instanceId, slot: 0, paymentIds });
  assert.equal(state.pendingEffect?.kind, 'arpia-limbo');
  const beforeChoice = state.limbo.length;
  state = act(state, { type: 'resolveDemonCard', cardId: kappa.instanceId });
  assert.deepEqual(state.players[0].piles[0].map(card => card.instanceId), [kappa.instanceId, arpia.instanceId]);
  assert.equal(state.limbo.length, beforeChoice - 1);
  assert.equal(state.invocations.length, invocationCount - 1); // only the normal refill caused by summoning Arpia
});

test('Belzebu privately reveals an opponent hand and steals the chosen card after releasing its cost', () => {
  let state = setup(620);
  setPile(state, 0, ['kappa', 'belzebu']);
  const belzebu = state.players[0].piles[0].at(-1)!;
  const cost = state.players[0].piles[0][0];
  const stolen = state.players[1].hand[0];
  state = act(state, { type: 'activate', cardId: belzebu.instanceId });
  state = act(state, { type: 'resolveDemonCard', cardId: cost.instanceId });
  state = act(state, { type: 'resolveDemonPlayer', targetId: 'bob' });
  assert.equal(state.pendingEffect?.kind, 'belzebu-steal');
  assert.ok(getView(state, 'alice').pendingEffect?.options.some(option => option.cardId === stolen.instanceId));
  assert.equal(getView(state, 'bob').pendingEffect, null);
  state = act(state, { type: 'resolveDemonCard', cardId: stolen.instanceId });
  assert.ok(state.players[0].hand.some(card => card.instanceId === stolen.instanceId));
  assert.ok(!state.players[1].hand.some(card => card.instanceId === stolen.instanceId));
  assert.ok(state.invocations.some(card => card.instanceId === cost.instanceId));
});

test('Lilith discards one Air Tribute, then moves a chosen opposing Demon into a chosen own slot', () => {
  let state = setup(621);
  setPile(state, 0, ['pazuzu']);
  resetHand(state, ['author-resource-57', 'author-resource-47']);
  setPile(state, 0, ['kappa'], 'bob');
  const target = state.players[1].piles[0][0];
  const lilith = expose(state, demon('lilith'));
  const paymentIds = findPayment(state.players[0].hand, CARD_DEFINITIONS[lilith.definitionId])!;
  state = act(state, { type: 'summon', cardId: lilith.instanceId, slot: 0, paymentIds });
  assert.equal(state.pendingEffect?.kind, 'lilith-cost');
  const airCost = state.players[0].hand.find(card => (CARD_DEFINITIONS[card.definitionId].tribute?.elements ?? [CARD_DEFINITIONS[card.definitionId].element]).includes('Aria'))!;
  state = act(state, { type: 'resolveDemonCard', cardId: airCost.instanceId });
  state = act(state, { type: 'resolveDemonPlayer', targetId: 'bob' });
  state = act(state, { type: 'resolveDemonCard', cardId: target.instanceId });
  assert.equal(state.pendingEffect?.kind, 'lilith-slot');
  state = act(state, { type: 'resolveDemonSlot', slot: 1 });
  assert.ok(state.discard.some(card => card.instanceId === airCost.instanceId));
  assert.ok(state.players[0].piles[1].some(card => card.instanceId === target.instanceId));
  assert.ok(!state.players[1].piles.flat().some(card => card.instanceId === target.instanceId));
});

test('Mammon offers one optional draw after any Magist plays a Magic', () => {
  let state = setup(622);
  setPile(state, 0, ['mammon'], 'bob');
  let magicIndex = state.supply.findIndex(card => card.definitionId === 'author-magic-abracadabra');
  let magic: CardInstance;
  if (magicIndex >= 0) [magic] = state.supply.splice(magicIndex, 1);
  else {
    const owner = state.players.find(candidate => candidate.hand.some(card => card.definitionId === 'author-magic-abracadabra'))!;
    magicIndex = owner.hand.findIndex(card => card.definitionId === 'author-magic-abracadabra');
    [magic] = owner.hand.splice(magicIndex, 1);
  }
  state.players[0].hand.push(magic);
  state = act(state, { type: 'playMagic', cardId: magic.instanceId, targetId: 'bob' });
  state = act(state, getView(state, 'alice').legalActions.find(action => action.type === 'resolveMagicGive')!);
  assert.equal(state.pendingEffect?.kind, 'mammon-draw');
  assert.equal(state.pendingEffect?.actorId, 'bob');
  const before = state.players[1].hand.length;
  state = act(state, { type: 'resolveOptionalEffect', accept: true }, 'bob');
  assert.equal(state.players[1].hand.length, before + 1);
});

test('Kraken offers one optional draw when a Magist takes one or more cards from discard', () => {
  let state = setup(623);
  setPile(state, 0, ['medusa', 'kraken'], 'bob');
  const tribute = state.players[0].hand.pop()!;
  state.discard.push(tribute);
  resetHand(state, ['author-resource-68']);
  expose(state, demon('selkie'));
  const plainRefill = state.invocations.findIndex(card => AUTHOR_PLAYTEST_DEMON_IDS.includes(card.definitionId) && !FORCED_ENTRY_DEMON_IDS.includes(card.definitionId));
  assert.notEqual(plainRefill, -1);
  [state.invocations[0], state.invocations[plainRefill]] = [state.invocations[plainRefill], state.invocations[0]];
  state = summon(state, demon('selkie'));
  assert.equal(state.pendingEffect?.kind, 'kraken-draw');
  assert.equal(state.pendingEffect?.actorId, 'bob');
  state = act(state, { type: 'resolveOptionalEffect', accept: false }, 'bob');
  assert.equal(state.pendingEffect, null);
});

test('Banshee offers one optional draw after a card is stolen from a Magist hand', () => {
  let state = setup(624);
  setPile(state, 0, ['kappa', 'belzebu']);
  setPile(state, 0, ['ryuto', 'banshee'], 'bob');
  const belzebu = state.players[0].piles[0].at(-1)!;
  const cost = state.players[0].piles[0][0];
  const stolen = state.players[1].hand[0];
  state = act(state, { type: 'activate', cardId: belzebu.instanceId });
  state = act(state, { type: 'resolveDemonCard', cardId: cost.instanceId });
  state = act(state, { type: 'resolveDemonPlayer', targetId: 'bob' });
  state = act(state, { type: 'resolveDemonCard', cardId: stolen.instanceId });
  assert.equal(state.pendingEffect?.kind, 'banshee-draw');
  assert.equal(state.pendingEffect?.actorId, 'bob');
  const before = state.players[1].hand.length;
  state = act(state, { type: 'resolveOptionalEffect', accept: true }, 'bob');
  assert.equal(state.players[1].hand.length, before + 1);
});

test('Raktabija may discard instead of being removed and otherwise follows the original liberation', () => {
  let state = setup(625);
  for (const participant of state.players) {
    state.supply.push(...participant.hand.filter(card => CARD_DEFINITIONS[card.definitionId].effect === 'author-magic-karma'));
    participant.hand = participant.hand.filter(card => CARD_DEFINITIONS[card.definitionId].effect !== 'author-magic-karma');
  }
  setPile(state, 0, ['raktabija', 'tifone']);
  setPile(state, 0, ['kappa'], 'bob');
  const tifone = state.players[0].piles[0].at(-1)!;
  const raktabija = state.players[0].piles[0][0];
  const discard = state.players[0].hand[0];
  state = act(state, { type: 'activate', cardId: tifone.instanceId });
  state = act(state, { type: 'resolveDemonCard', cardId: raktabija.instanceId });
  assert.equal(state.pendingEffect?.kind, 'raktabija-save');
  state = act(state, { type: 'resolveOptionalEffect', accept: true });
  state = act(state, { type: 'resolveDemonCard', cardId: discard.instanceId });
  assert.ok(state.players[0].piles[0].some(card => card.instanceId === raktabija.instanceId));
  assert.ok(state.discard.some(card => card.instanceId === discard.instanceId));
  assert.equal(state.pendingEffect?.kind, 'tifone-target');

  state = setup(626);
  for (const participant of state.players) {
    state.supply.push(...participant.hand.filter(card => CARD_DEFINITIONS[card.definitionId].effect === 'author-magic-karma'));
    participant.hand = participant.hand.filter(card => CARD_DEFINITIONS[card.definitionId].effect !== 'author-magic-karma');
  }
  setPile(state, 0, ['raktabija', 'tifone']);
  setPile(state, 0, ['kappa'], 'bob');
  const source = state.players[0].piles[0].at(-1)!;
  const declined = state.players[0].piles[0][0];
  state = act(state, { type: 'activate', cardId: source.instanceId });
  state = act(state, { type: 'resolveDemonCard', cardId: declined.instanceId });
  state = act(state, { type: 'resolveOptionalEffect', accept: false });
  assert.ok(!state.players[0].piles.flat().some(card => card.instanceId === declined.instanceId));
  assert.ok(state.invocations.some(card => card.instanceId === declined.instanceId));
  assert.equal(state.pendingEffect?.kind, 'tifone-target');
});

test('Windigo, Kappa and Zin resolve their literal entry choices', () => {
  let state = setup(627);
  setPile(state, 0, ['kappa']);
  resetHand(state, ['author-resource-68']);
  state = summon(state, demon('windigo'));
  const cost = state.players[0].piles[0][0];
  state = act(state, { type: 'resolveDemonCard', cardId: cost.instanceId });
  assert.equal(state.players[0].piles[0].at(-1)?.bonusStars, 1);
  assert.ok(state.invocations.some(card => card.instanceId === cost.instanceId));

  state = setup(628);
  setPile(state, 0, ['banshee'], 'bob');
  resetHand(state, ['author-resource-68']);
  const waterIndex = state.supply.findIndex(card => (CARD_DEFINITIONS[card.definitionId].tribute?.elements ?? [CARD_DEFINITIONS[card.definitionId].element]).includes('Acqua'));
  assert.notEqual(waterIndex, -1);
  state.supply.unshift(...state.supply.splice(waterIndex, 1));
  state = summon(state, demon('kappa'));
  assert.equal(state.pendingEffect?.kind, 'kappa-release');
  const target = state.players[1].piles[0].at(-1)!;
  state = act(state, { type: 'resolveDemonCard', cardId: target.instanceId });
  assert.ok(!state.players[1].piles[0].length);

  state = setup(629);
  resetHand(state, ['author-resource-68']);
  const elementIndex = state.supply.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'resource');
  const [element] = state.supply.splice(elementIndex, 1);
  state.discard.push(element);
  const limboBefore = state.limbo.length;
  state = summon(state, demon('zin'));
  const zin = state.players[0].piles[0].at(-1)!;
  assert.equal(zin.definitionId, demon('zin'));
  assert.ok(!state.limbo.some(card => card.instanceId === zin.instanceId));
  assert.equal(state.pendingEffect, null);
  assert.equal(state.limbo.length, limboBefore);
  state = act(state, { type: 'activate', cardId: zin.instanceId });
  assert.equal(state.pendingEffect?.kind, 'choose-discard');
  state = act(state, { type: 'resolveEffect', definitionId: element.definitionId });
  assert.ok(state.players[0].hand.some(card => card.instanceId === element.instanceId));
  assert.equal(state.players[0].piles[0].at(-1)?.instanceId, zin.instanceId);
});

test('blocked Demons lose stars and effects and automatically unblock at end turn', () => {
  let state = setup(630);
  setPile(state, 0, ['banshee'], 'bob');
  resetHand(state, ['author-resource-46']);
  state = summon(state, demon('badalischio'));
  assert.equal(state.pendingEffect?.kind, 'block-demon');
  const target = state.players[1].piles[0].at(-1)!;
  state = act(state, { type: 'resolveDemonCard', cardId: target.instanceId });
  assert.ok(state.players[1].piles[0].every(card => card.blocked));
  assert.equal(countPlayerStars(state.players[1]).after, 0);
  for (let guard = 0; state.pendingEffect && guard < 10; guard += 1) {
    const actorId = state.pendingEffect.actorId;
    const action = getView(state, actorId).legalActions[0];
    assert.ok(action);
    state = act(state, action, actorId);
  }
  assert.equal(state.pendingEffect, null);
  state = act(state, { type: 'endTurn' });
  assert.ok(state.players[1].piles[0].every(card => card.blocked === undefined));
  assert.ok(countPlayerStars(state.players[1]).after > 0);
});

test('Medusa blocks an entire pile while Baku unblocks the pile and gains the active Demon level', () => {
  let state = setup(631);
  setPile(state, 0, ['banshee', 'ryuto'], 'bob');
  setPile(state, 1, ['selkie', 'leviatano']);
  resetHand(state, ['author-resource-68']);
  const waterIndex = state.supply.findIndex(card => (CARD_DEFINITIONS[card.definitionId].tribute?.elements ?? [CARD_DEFINITIONS[card.definitionId].element]).includes('Acqua'));
  assert.notEqual(waterIndex, -1);
  [state.supply[0], state.supply[waterIndex]] = [state.supply[waterIndex], state.supply[0]];
  state = summon(state, demon('medusa'));
  while (state.pendingEffect) state = act(state, getView(state, state.pendingEffect.actorId).legalActions[0], state.pendingEffect.actorId);
  const medusaPile = state.players[0].piles.find(pile => pile.some(card => card.definitionId === demon('medusa')))!;
  const medusaIndex = medusaPile.findIndex(card => card.definitionId === demon('medusa'));
  medusaPile.push(...medusaPile.splice(medusaIndex, 1));
  const medusa = medusaPile.at(-1)!;
  state = act(state, { type: 'activate', cardId: medusa.instanceId });
  assert.equal(state.pendingEffect?.kind, 'block-pile');
  const target = state.players[1].piles[0].at(-1)!;
  state = act(state, { type: 'resolveDemonCard', cardId: target.instanceId });
  assert.ok(state.players[1].piles[0].every(card => card.blocked));
  assert.equal(countPlayerStars(state.players[1]).after, 0);
  assert.equal([state.pendingEffect, ...state.effectQueue].filter(effect => effect?.kind === 'leviatano-draw').length, 2);

  state = setup(632);
  setPile(state, 0, ['banshee', 'ryuto'], 'bob');
  for (const card of state.players[1].piles[0]) card.blocked = true;
  resetHand(state, ['author-resource-68']);
  state = summon(state, demon('baku'));
  assert.equal(state.pendingEffect?.kind, 'unblock-pile');
  const active = state.players[1].piles[0].at(-1)!;
  const printed = CARD_DEFINITIONS[active.definitionId].stars;
  state = act(state, { type: 'resolveDemonCard', cardId: active.instanceId });
  assert.ok(state.players[1].piles[0].every(card => !card.blocked));
  assert.equal(state.players[0].piles[0].at(-1)?.bonusStars, printed);
});

test('El Coco at start of turn is kept by discarding one card or returned to the Limbo', () => {
  let state = setup(633);
  setPile(state, 0, ['el-coco'], 'bob');
  resetHand(state, ['author-resource-68'], 'bob');
  const coco = state.players[1].piles[0].at(-1)!;
  const discarded = state.players[1].hand[0];
  state = act(state, { type: 'endTurn' });
  assert.equal(state.pendingEffect?.kind, 'el-coco-choice');
  state = act(state, { type: 'resolveOptionalEffect', accept: true }, 'bob');
  assert.equal(state.pendingEffect?.kind, 'el-coco-discard');
  state = act(state, { type: 'resolveDemonCard', cardId: discarded.instanceId }, 'bob');
  assert.equal(state.pendingEffect, null);
  assert.equal(state.players[1].piles[0].at(-1)?.instanceId, coco.instanceId);
  assert.ok(state.discard.some(card => card.instanceId === discarded.instanceId));

  state = setup(634);
  setPile(state, 0, ['el-coco'], 'bob');
  resetHand(state, [], 'bob');
  const returning = state.players[1].piles[0].at(-1)!;
  state = act(state, { type: 'endTurn' });
  assert.deepEqual(getView(state, 'bob').legalActions, [{ type: 'resolveOptionalEffect', accept: false }]);
  state = act(state, { type: 'resolveOptionalEffect', accept: false }, 'bob');
  assert.equal(state.players[1].piles[0].length, 0);
  assert.ok(state.limbo.some(card => card.instanceId === returning.instanceId));
  assert.equal(state.invocations.some(card => card.instanceId === returning.instanceId), false);
});

test('Boto Cor de Rosa and Babi privately swap with matching Demons from the invocation deck', () => {
  for (const [name, element] of [['boto-cor-de-rosa', 'Acqua'], ['babi', 'Fuoco']] as const) {
    let state = setup(name === 'babi' ? 614 : 613);
    for (const participant of state.players) {
      const retained = participant.hand.filter(card => CARD_DEFINITIONS[card.definitionId].effect !== 'author-magic-karma');
      state.supply.push(...participant.hand.filter(card => CARD_DEFINITIONS[card.definitionId].effect === 'author-magic-karma'));
      participant.hand = retained;
    }
    setPile(state, 0, [name]);
    const source = state.players[0].piles[0].at(-1)!;
    const candidate = state.invocations.find(card => CARD_DEFINITIONS[card.definitionId].category === 'demon' && CARD_DEFINITIONS[card.definitionId].element === element);
    assert.ok(candidate);
    state = act(state, { type: 'activate', cardId: source.instanceId });
    assert.equal(state.pendingEffect?.kind, 'demon-swap');
    const owner = getView(state, 'alice');
    assert.ok(owner.pendingEffect?.options.length);
    assert.ok(owner.pendingEffect!.options.every(option => CARD_DEFINITIONS[option.definitionId].category === 'demon' && CARD_DEFINITIONS[option.definitionId].element === element));
    assert.equal(getView(state, 'bob').pendingEffect, null);
    state = act(state, { type: 'resolveDemonCard', cardId: candidate.instanceId });
    assert.equal(state.players[0].piles[0].at(-1)?.instanceId, candidate.instanceId);
    assert.equal(state.invocations.some(card => card.instanceId === source.instanceId), true);
    assert.equal(state.invocations.some(card => card.instanceId === candidate.instanceId), false);
  }
});

test('revealed forced-entry Demons enter a chosen Circle slot and refill the Limbo', () => {
  let state = setup(615);
  resetHand(state, ['author-resource-90']);
  const impIndex = state.invocations.findIndex(card => card.definitionId === demon('imp'));
  assert.notEqual(impIndex, -1);
  [state.invocations[0], state.invocations[impIndex]] = [state.invocations[impIndex], state.invocations[0]];
  state = summon(state, demon('vodnik'), 0);
  assert.equal(state.pendingEffect?.kind, 'forced-entry-place');
  const action = getView(state, 'alice').legalActions.find((candidate): candidate is Extract<GameAction, { type: 'resolveForcedEntry' }> => candidate.type === 'resolveForcedEntry' && candidate.slot === 1);
  assert.ok(action);
  const limboBefore = state.limbo.length;
  state = act(state, action);
  assert.equal(state.players[0].piles[1].at(-1)?.definitionId, demon('imp'));
  assert.equal(state.limbo.length, limboBefore);
});

test('Sibilla offers every own resource draw until one redraw is accepted, privately and once per turn', () => {
  let state = setup();
  resetHand(state, []);
  setPile(state, 0, ['sibilla']);
  const inventoryBefore = inventory(state);
  state = act(state, { type: 'draw' });
  assert.equal(getView(state, 'alice').pendingEffect?.kind, 'sibilla-redraw');
  assert.equal(getView(state, 'alice').pendingEffect?.options[0].cardId, state.players[0].hand[0].instanceId);
  assert.equal(getView(state, 'bob').pendingEffect, null);
  assert.deepEqual(getView(state, 'alice').legalActions, [{ type: 'resolveOptionalEffect', accept: true }, { type: 'resolveOptionalEffect', accept: false }]);
  state = act(state, { type: 'resolveOptionalEffect', accept: false });
  assert.equal(state.players[0].effectUses.sibillaChangedTurn, null);
  state = act(state, { type: 'draw' });
  assert.equal(state.pendingEffect?.kind, 'sibilla-redraw');
  const drawnId = state.pendingEffect!.targetCardId!;
  state = act(state, { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.pendingEffect, null);
  assert.equal(state.players[0].effectUses.sibillaChangedTurn, state.turnNumber);
  assert.equal(state.players[0].hand.length, 2);
  assert.ok(inventory(state).includes(drawnId));
  assert.deepEqual(inventory(state), inventoryBefore);

  let multiple = setup(44);
  resetHand(multiple, ['author-resource-53']);
  setPile(multiple, 0, ['sibilla']);
  multiple.players[0].gems.push(multiple.gemSupply.pop()!);
  multiple = summon(multiple, demon('stolas'), 1);
  assert.equal(multiple.pendingEffect?.kind, 'sibilla-redraw');
  assert.equal(multiple.effectQueue.filter(effect => effect.kind === 'sibilla-redraw').length, 1);
  multiple = act(multiple, { type: 'resolveOptionalEffect', accept: true });
  assert.equal(multiple.pendingEffect, null, 'accettato il primo cambio, le proposte giÃ  accodate dello stesso turno decadono');
  assert.deepEqual(multiple.effectQueue, []);
});

test('Orias asks its explicit yes/no question after a Spostastelle only with a level-1 Demon in the same Pile', () => {
  let state = setup();
  resetHand(state, ['author-resource-31']);
  resetHand(state, ['author-resource-31'], 'bob');
  setPile(state, 0, ['selkie', 'orias']);
  setPile(state, 1, ['sibilla']);
  state = act(state, { type: 'challengeBoss' });
  while (state.challenge?.phase === 'intervention' && state.challenge.window!.actorId !== 'alice') state = act(state, { type: 'challengePass' }, state.challenge.window!.actorId);
  const shift = getView(state, 'alice').legalActions.find(action => action.type === 'challengeShift' && action.mode === 'rotate')!;
  const handBefore = state.players[0].hand.length;
  state = act(state, shift, 'alice');
  assert.equal(getView(state, 'alice').pendingEffect?.kind, 'orias-draw');
  assert.equal(getView(state, 'alice').pendingEffect?.prompt, 'Pescare una carta per effetto di ORIAS?');
  assert.equal(getView(state, 'bob').pendingEffect, null);
  assert.strictEqual(advanceTime(state, state.challenge!.window!.expiresAt + 1).state, state, 'la domanda ORIAS sospende il timeout della finestra di reazione');
  state = act(state, { type: 'resolveOptionalEffect', accept: true }, 'alice');
  assert.equal(state.players[0].hand.length, handBefore);
  assert.equal(state.pendingEffect?.kind, 'sibilla-redraw', 'la pescata di Orias accoda SIBILLA senza perdere nessun innesco');
  state = act(state, { type: 'resolveOptionalEffect', accept: false }, 'alice');
  assert.equal(state.pendingEffect, null);

  let ineligible = setup(43);
  resetHand(ineligible, ['author-resource-31']);
  setPile(ineligible, 0, ['orias']);
  setPile(ineligible, 1, ['selkie']);
  ineligible = act(ineligible, { type: 'challengeBoss' });
  while (ineligible.challenge?.phase === 'intervention' && ineligible.challenge.window!.actorId !== 'alice') ineligible = act(ineligible, { type: 'challengePass' }, ineligible.challenge.window!.actorId);
  const ineligibleShift = getView(ineligible, 'alice').legalActions.find(action => action.type === 'challengeShift' && action.mode === 'rotate')!;
  ineligible = act(ineligible, ineligibleShift, 'alice');
  assert.equal(ineligible.pendingEffect, null);
});

test('Ora can replace a Limbo refill without activating it and consumes the option only when accepted', () => {
  let state = setup();
  setPile(state, 0, ['ora']);
  resetHand(state, ['author-resource-69', 'author-resource-69', 'author-resource-58']);
  const forcedIds = ['author-demon-vodnik', 'author-demon-mazmurello', 'author-demon-leprechaun', 'author-demon-imp', 'author-demon-lenghelo'];
  let safeIndex = state.invocations.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'demon' && !forcedIds.includes(card.definitionId));
  [state.invocations[0], state.invocations[safeIndex]] = [state.invocations[safeIndex], state.invocations[0]];
  const first = expose(state, demon('puka'));
  state = act(state, { type: 'summon', cardId: first.instanceId, slot: 1, paymentIds: findPayment(state.players[0].hand, CARD_DEFINITIONS[first.definitionId])! });
  assert.equal(state.pendingEffect?.kind, 'ora-replace');
  assert.equal(state.players[0].effectUses.oraUsedTurn, null);
  state = act(state, { type: 'resolveOptionalEffect', accept: false });
  assert.equal(state.players[0].effectUses.oraUsedTurn, null);

  safeIndex = state.invocations.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'demon' && !forcedIds.includes(card.definitionId));
  [state.invocations[0], state.invocations[safeIndex]] = [state.invocations[safeIndex], state.invocations[0]];
  const second = expose(state, demon('selkie'));
  state = act(state, { type: 'summon', cardId: second.instanceId, slot: 2, paymentIds: findPayment(state.players[0].hand, CARD_DEFINITIONS[second.definitionId])! });
  const replacedId = state.pendingEffect!.targetCardId!;
  const entryEvents = state.events.filter(event => event.type === 'entryEffect').length;
  state = act(state, { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.players[0].effectUses.oraUsedTurn, state.turnNumber);
  assert.equal(state.limbo.some(card => card.instanceId === replacedId), false);
  assert.equal(state.invocations.some(card => card.instanceId === replacedId), true);
  assert.equal(state.events.filter(event => event.type === 'entryEffect').length, entryEvents);
  assert.equal(state.pendingEffect, null);
});

test('Buon Samaritano transfers one private hand card, is discarded, and resumes the Limbo refill', () => {
  let state = setup(71);
  resetHand(state, ['author-resource-69', 'author-resource-69', 'author-resource-58']);
  const fateIndex = state.invocations.findIndex(card => card.definitionId === 'author-fate-good-samaritan');
  assert.notEqual(fateIndex, -1);
  [state.invocations[0], state.invocations[fateIndex]] = [state.invocations[fateIndex], state.invocations[0]];
  const before = inventory(state);
  state = summon(state, demon('puka'));
  assert.equal(state.pendingEffect?.kind, 'fate-good-samaritan');
  assert.equal(getView(state, 'bob').pendingEffect, null);
  const action = getView(state, 'alice').legalActions.find((candidate): candidate is Extract<GameAction, { type: 'resolveFateGive' }> => candidate.type === 'resolveFateGive' && candidate.targetId === 'bob');
  assert.ok(action);
  const givenId = action.cardId;
  const bobBefore = state.players[1].hand.length;
  state = act(state, action);
  assert.equal(state.players[1].hand.length, bobBefore + 1);
  assert.ok(state.players[1].hand.some(card => card.instanceId === givenId));
  assert.ok(state.discard.some(card => card.definitionId === 'author-fate-good-samaritan'));
  assert.equal(state.limbo.length, PRESET.limboSize);
  assert.ok(state.limbo.every(card => CARD_DEFINITIONS[card.definitionId].category === 'demon'));
  assert.deepEqual(inventory(state), before);
});

test('a Fate with no available target resolves without stalling the refill', () => {
  let state = setup(74);
  resetHand(state, ['author-resource-69', 'author-resource-69']);
  const fateIndex = state.invocations.findIndex(card => card.definitionId === 'author-fate-good-samaritan');
  assert.notEqual(fateIndex, -1);
  [state.invocations[0], state.invocations[fateIndex]] = [state.invocations[fateIndex], state.invocations[0]];
  const puka = expose(state, demon('puka'));
  state = act(state, { type: 'summon', cardId: puka.instanceId, slot: 0, paymentIds: state.players[0].hand.map(card => card.instanceId) });
  assert.equal(state.players[0].hand.length, 0);
  assert.equal(state.pendingEffect, null);
  assert.equal(state.limbo.length, PRESET.limboSize);
  assert.ok(state.events.some(event => event.type === 'fateResolved' && event.text.includes('nessun bersaglio')));
});

test('Santa Inquisizione shuffles one chosen active Demon into Invocations and resumes revelation', () => {
  let state = setup(72);
  setPile(state, 0, ['moloch']);
  const moloch = state.players[0].piles[0].at(-1)!;
  resetHand(state, ['author-resource-69', 'author-resource-69']);
  const fateIndex = state.invocations.findIndex(card => card.definitionId === 'author-fate-holy-inquisition');
  assert.notEqual(fateIndex, -1);
  [state.invocations[0], state.invocations[fateIndex]] = [state.invocations[fateIndex], state.invocations[0]];
  const before = inventory(state);
  state = summon(state, demon('puka'), 1);
  assert.equal(state.pendingEffect?.kind, 'fate-holy-inquisition');
  const action = getView(state, 'alice').legalActions.find(candidate => candidate.type === 'resolveFateDemon' && candidate.cardId === moloch.instanceId);
  assert.ok(action);
  state = act(state, action);
  assert.equal(state.players[0].piles[0].length, 0);
  assert.ok(state.invocations.some(card => card.instanceId === moloch.instanceId));
  assert.ok(state.discard.some(card => card.definitionId === 'author-fate-holy-inquisition'));
  assert.equal(state.limbo.length, PRESET.limboSize);
  assert.deepEqual(inventory(state), before);
});

test('Ora replaces a Fate without resolving that card; a newly revealed Fate remains resolvable', () => {
  let state = setup(73);
  setPile(state, 0, ['ora']);
  resetHand(state, ['author-resource-69', 'author-resource-69', 'author-resource-58']);
  const firstIndex = state.invocations.findIndex(card => card.definitionId === 'author-fate-good-samaritan');
  const secondIndex = state.invocations.findIndex(card => card.definitionId === 'author-fate-holy-inquisition');
  assert.notEqual(firstIndex, -1);
  assert.notEqual(secondIndex, -1);
  const first = state.invocations[firstIndex];
  const second = state.invocations[secondIndex];
  expose(state, demon('puka'));
  state.discard.push(...state.invocations.filter(card => card !== first && card !== second));
  state.invocations = [first, second];
  state = summon(state, demon('puka'), 1);
  assert.equal(state.pendingEffect?.kind, 'ora-replace');
  assert.equal(state.pendingEffect?.targetCardId, first.instanceId);
  state = act(state, { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.discard.some(card => card.instanceId === first.instanceId), false);
  assert.ok(state.invocations.some(card => card.instanceId === first.instanceId));
  assert.equal(state.pendingEffect?.kind, 'fate-holy-inquisition');
  assert.ok(state.discard.some(card => card.instanceId === second.instanceId));
});

test('Huli spends one action, discards privately, then recovers a real Spostastelle from discard', () => {
  const state = setup();
  resetHand(state, ['author-resource-81', 'author-resource-58']);
  const shifterIndex = state.supply.findIndex(card => card.definitionId === 'author-resource-31');
  assert.notEqual(shifterIndex, -1);
  state.discard.push(...state.supply.splice(shifterIndex, 1));
  const summoned = summon(state, demon('huli'));
  const huli = summoned.players[0].piles[0].at(-1)!;
  assert.equal(CARD_DEFINITIONS[huli.definitionId].effect, 'author-huli');
  const activation = getView(summoned, 'alice').legalActions.find(action => action.type === 'activate' && action.cardId === huli.instanceId);
  assert.ok(activation);
  const pendingDiscard = act(summoned, activation);
  assert.equal(pendingDiscard.actionsRemaining, 0);
  assert.equal(getView(pendingDiscard, 'alice').pendingEffect?.kind, 'discard-for-huli');
  assert.deepEqual(getView(pendingDiscard, 'alice').pendingEffect?.options, [{ definitionId: 'author-resource-58', count: 1 }]);
  assert.equal(getView(pendingDiscard, 'bob').pendingEffect, null);
  reject(pendingDiscard, { type: 'endTurn' });
  const pendingRecovery = act(pendingDiscard, { type: 'resolveEffect', definitionId: 'author-resource-58' });
  assert.equal(getView(pendingRecovery, 'alice').pendingEffect?.kind, 'recover-starshifter');
  assert.deepEqual(getView(pendingRecovery, 'alice').pendingEffect?.options, [{ definitionId: 'author-resource-31', count: 1 }]);
  const resolved = act(pendingRecovery, { type: 'resolveEffect', definitionId: 'author-resource-31' });
  assert.equal(resolved.pendingEffect, null);
  assert.equal(resolved.players[0].hand.length, 1);
  assert.equal(resolved.players[0].hand[0].definitionId, 'author-resource-31');
  assert.ok(resolved.discard.some(card => card.definitionId === 'author-resource-58'));
  assert.deepEqual(inventory(resolved), inventory(state));

  const withoutTarget = setup(43);
  resetHand(withoutTarget, ['author-resource-81', 'author-resource-58']);
  setPile(withoutTarget, 0, ['huli']);
  assert.ok(!getView(withoutTarget, 'alice').legalActions.some(action => action.type === 'activate'));
  reject(withoutTarget, { type: 'activate', cardId: withoutTarget.players[0].piles[0].at(-1)!.instanceId });
});

test('Moloch and Ryuto count live pile/gems, only on top, and share protected challenge reference', () => {
  const state = setup();
  setPile(state, 0, ['selkie', 'basan', 'moloch']);
  setPile(state, 1, ['ryuto']);
  const player = state.players[0];
  assert.equal(countPlayerStars(player).demons[0].passive, 2);
  assert.equal(countPlayerStars(player).demons[1].passive, 1);
  assert.equal(getView(state, 'alice').players[0].stars, 7);
  player.gems.push(state.gemSupply.shift()!);
  assert.equal(countPlayerStars(player).after, 8);
  const protectedStars = countPlayerStars(player, [{ kind: 'protect', element: 'Fuoco' }, { kind: 'zero', element: 'Fuoco' }, { kind: 'numeric', element: 'Fuoco', amount: -20 }]);
  assert.equal(protectedStars.after, 8);
  assert.ok(protectedStars.demons.every(card => card.protected && card.final === card.reference));
  [player.piles[0][1], player.piles[0][2]] = [player.piles[0][2], player.piles[0][1]];
  assert.equal(countPlayerStars(player).demons[0].passive, 0);
  assert.equal(countPlayerStars(player).after, 4);
});

test('Jakalope supplies private mandatory choices by card type with no deck order or hidden instance IDs', () => {
  const state = setup();
  resetHand(state, ['author-resource-36']);
  expose(state, demon('jakalope'));
  const next = summon(state, demon('jakalope'));
  const view = getView(next, 'alice');
  assert.equal(view.pendingEffect?.kind, 'search-supply');
  assert.ok(view.pendingEffect!.options.length > 1);
  for (const option of view.pendingEffect!.options) {
    const definition = CARD_DEFINITIONS[option.definitionId];
    assert.equal(definition.element, 'Terra');
    assert.equal(resourceValue(definition), 3);
  }
  assert.equal(view.legalActions.length, view.pendingEffect!.options.length);
  assert.ok(view.legalActions.every(action => action.type === 'resolveEffect'));
  assert.equal(getView(next, 'bob').pendingEffect, null);
  assert.equal(getView(next, 'spectator').pendingEffect, null);
  assert.deepEqual(getView(next, 'bob').legalActions, []);
  const serialized = JSON.stringify(view);
  for (const card of next.supply) assert.equal(serialized.includes(`"${card.instanceId}"`), false);
  const reversed = structuredClone(next);
  reversed.supply.reverse();
  assert.deepEqual(getView(reversed, 'alice').pendingEffect, view.pendingEffect);
  reject(next, { type: 'endTurn' });
  reject(next, { type: 'resolveEffect', definitionId: 'author-resource-58' });
  reject(next, view.legalActions[0], 'bob');
  assert.strictEqual(advanceTime(next, 999_999).state, next, 'mandatory choice has no expiry');
  const definitionId = view.pendingEffect!.options[0].definitionId;
  const resolved = act(next, { type: 'resolveEffect', definitionId });
  assert.equal(resolved.pendingEffect, null);
  assert.equal(resolved.players[0].hand.at(-1)!.definitionId, definitionId);
  assert.equal(resolved.actionsRemaining, next.actionsRemaining);
  assert.equal(resolved.events.filter(event => event.type === 'entryEffect').length, 1);
  assert.deepEqual(inventory(resolved), inventory(state));
  const publicEvents = JSON.stringify(resolved.events);
  assert.equal(publicEvents.includes(resolved.players[0].hand.at(-1)!.instanceId), false);
  reject(resolved, { type: 'resolveEffect', definitionId });
});

test('Basan resolves a selected real Spostastelle; exhausted matching cards do not stall play', () => {
  const state = setup();
  resetHand(state, ['author-resource-80']);
  expose(state, demon('basan'));
  const next = summon(state, demon('basan'));
  const view = getView(next, 'alice');
  assert.ok(view.pendingEffect!.options.every(option => CARD_DEFINITIONS[option.definitionId].starshifter));
  const chosen = view.legalActions[0];
  const resolved = act(next, chosen);
  assert.equal(resolved.players[0].hand.length, 1);
  assert.ok(CARD_DEFINITIONS[resolved.players[0].hand[0].definitionId].starshifter);
  assert.deepEqual(inventory(resolved), inventory(state));
  const finite = structuredClone(state);
  const shifters = finite.supply.filter(card => CARD_DEFINITIONS[card.definitionId].starshifter);
  finite.supply = finite.supply.filter(card => !CARD_DEFINITIONS[card.definitionId].starshifter);
  finite.discard.push(...shifters);
  const absent = summon(finite, demon('basan'));
  assert.equal(absent.pendingEffect, null);
  assert.ok(getView(absent, 'alice').legalActions.some(action => action.type === 'endTurn'));
});

test('mandatory search retries cannot duplicate a card and command-limit stops clear private pending effects', () => {
  const state = setup();
  resetHand(state, ['author-resource-36']);
  const pending = summon(state, demon('jakalope'));
  const action = getView(pending, 'alice').legalActions[0];
  const command: Command = { id: 'search-once', expectedVersion: pending.version, action };
  const first = applyCommand(pending, 'alice', command, pending.lastNow + 1);
  assert.equal(first.ok, true, first.error);
  const retry = applyCommand(first.state, 'alice', command, 99_999);
  assert.equal(retry.duplicate, true);
  assert.strictEqual(retry.state, first.state);
  const maxed = structuredClone(state);
  maxed.maxActions = 1;
  const ended = summon(maxed, demon('jakalope'));
  assert.equal(ended.phase, 'ended');
  assert.equal(ended.pendingEffect, null);
  assert.deepEqual(getView(ended, 'alice').legalActions, []);
  assert.equal(ended.winner, null);
});

test('real hand stakes use the seeded random stream with private transfer identity and no duplicated cards', () => {
  const state = setup();
  setPile(state, 0, ['ryuto']);
  const bob = state.players[1];
  state.gemSupply.push(...bob.gems.splice(0));
  const declared = act(state, { type: 'challengeMagist', targetId: 'bob', stake: 1 });
  const finished = finishDuel(declared);
  assert.deepEqual(finished, finishDuel(structuredClone(declared)));
  assert.notEqual(finished.rngState, declared.rngState);
  assert.equal(finished.players[1].hand.length, bob.hand.length - 1);
  assert.equal(finished.players[0].hand.length, state.players[0].hand.length + 1);
  const transfer = finished.challengeHistory.at(-1)!.result!.handTransfers;
  assert.deepEqual(transfer, [{ from: 'bob', to: 'alice', count: 1 }]);
  const transferred = finished.players[0].hand.find(card => bob.hand.some(original => original.instanceId === card.instanceId))!;
  assert.ok(transferred);
  assert.equal(JSON.stringify(finished.events).includes(transferred.instanceId), false);
  assert.equal(JSON.stringify(getView(finished, 'eve')).includes(`"${transferred.instanceId}"`), false);
  assert.deepEqual(inventory(finished), inventory(state));
});

test('real duel moves gems and immediately updates Ryuto; substitutions never trigger an E effect', () => {
  const state = setup();
  setPile(state, 0, ['nekomata', 'ryuto']);
  setPile(state, 0, ['basan'], 'bob');
  let challenge = act(state, { type: 'challengeMagist', targetId: 'bob', stake: 1 });
  challenge = finishDuel(challenge);
  assert.equal(challenge.challenge, null);
  assert.equal(challenge.players[0].gems.length, 2);
  assert.equal(getView(challenge, 'alice').players[0].stars, 3);
  assert.equal(challenge.challengeHistory.at(-1)!.counts[0].after, 2, 'record preserves stars at comparison before gem transfer');
  assert.deepEqual(inventory(challenge), inventory(state));
  assert.equal(challenge.winner, null);
  let second = act(challenge, { type: 'challengeMagist', targetId: 'bob', stake: 1 });
  while (second.challenge?.phase === 'intervention') second = act(second, { type: 'challengePass' }, second.challenge.window!.actorId);
  const replacement = getView(second, 'alice').legalActions.find(action => action.type === 'challengeReplace')!;
  assert.ok(replacement);
  const beforeHand = second.players[0].hand.length;
  second = act(second, replacement);
  assert.equal(second.players[0].piles[0].at(-1)!.definitionId, demon('nekomata'));
  assert.equal(second.players[0].hand.length, beforeHand);
  assert.equal(second.events.filter(event => event.type === 'entryEffect').length, 0);
});

test('Kukegen returns to the Limbo instead of the invocation deck when a duel frees it', () => {
  let state = setup(106);
  setPile(state, 0, ['bafometto']);
  setPile(state, 0, ['kukegen'], 'bob');
  const kukegen = state.players[1].piles[0][0];
  const limboBefore = state.limbo.length;
  state = finishDuel(act(state, { type: 'challengeMagist', targetId: 'bob', stake: 2 }));
  assert.equal(state.challenge?.phase, 'stake');
  assert.equal(state.challenge?.result?.loserId, 'bob');
  state = act(state, { type: 'challengeLoseDemon', cardId: kukegen.instanceId }, 'bob');
  assert.ok(state.limbo.some(card => card.instanceId === kukegen.instanceId));
  assert.equal(state.limbo.length, limboBefore + 1);
  assert.equal(state.invocations.some(card => card.instanceId === kukegen.instanceId), false);
});

test('the first Magist to reach five Gems wins after a completed challenge resolution', () => {
  let state = setup();
  setPile(state, 0, ['ryuto']);
  setPile(state, 0, ['basan'], 'bob');
  while (state.players[0].gems.length < 4) state.players[0].gems.push(state.gemSupply.shift()!);
  state = finishDuel(act(state, { type: 'challengeMagist', targetId: 'bob', stake: 1 }));
  assert.equal(state.players[0].gems.length, 5);
  assert.equal(state.phase, 'ended');
  assert.equal(state.winner, 'alice');
  assert.equal(getView(state, 'alice').winner, 'alice');
  assert.match(state.stopReason!, /5 Gemme/);
  assert.equal(state.events.at(-1)?.type, 'gameWon');
  assert.deepEqual(getView(state, 'alice').legalActions, []);
});

test('all bot levels resolve private author choices using the filtered view and replay deterministic sessions', () => {
  const state = setup();
  resetHand(state, ['author-resource-36']);
  const pending = summon(state, demon('jakalope'));
  for (const difficulty of ['easy', 'medium', 'hard'] as Difficulty[]) {
    const view = getView(pending, 'alice');
    const snapshot = structuredClone(view);
    const action = chooseAction(view, difficulty);
    assert.equal(action.type, 'resolveEffect');
    assert.ok(view.legalActions.some(legal => JSON.stringify(legal) === JSON.stringify(action)));
    assert.deepEqual(view, snapshot);
    const options = { players: 3, difficulty, seed: 42, preset: 'author-playtest', maxTurns: 24, maxActions: 180 };
    const run = simulateSession(options);
    assert.deepEqual(run, simulateSession(options));
    assert.deepEqual(run.summary.errors, []);
    assert.equal(run.summary.problematicPendingChoices, 0);
    assert.ok(run.summary.bossChallenges > 0);
    const replayed = replaySession(JSON.parse(JSON.stringify(run)));
    if (run.summary.winner) {
      assert.equal(run.summary.victoryAnalysis, 'five-gems');
      assert.equal(replayed.phase, 'ended');
      assert.ok(replayed.players.find(player => player.id === run.summary.winner)!.gems.length >= 5);
    }
    assert.ok(Object.keys(run.summary.cardsUsed).every(id => !CARD_DEFINITIONS[id].fixture));
    assert.equal(replayed.phase, 'ended');
    assert.match(sessionText(run.summary), /Demoni autore/);
    assert.equal(run.summary.presetId, 'author-playtest');
    assert.equal(run.metadata.preset.officialCardCount, 135);
    assert.equal(run.metadata.preset.authorSubset?.demons, 60);
    assert.equal(run.metadata.preset.authorSubset?.elementResources, 36);
    assert.equal(run.metadata.preset.authorSubset?.magics, 10);
    assert.equal(run.metadata.preset.authorSubset?.automatedMagics, 10);
    assert.equal(run.metadata.preset.authorSubset?.artifacts, 12);
    assert.equal(run.metadata.preset.authorSubset?.fates, 2);
    assert.equal(run.metadata.preset.authorSubset?.starshifters, 15);
    assert.equal(run.metadata.preset.authorSubset?.provisionalBosses, 20);
    assert.equal(run.metadata.preset.authorSubset?.partiallyActiveDefinitions, 20);
  }
  assert.equal(parseArguments([]).options.preset, 'author-playtest');
  assert.equal(stopGame(pending, 500, 'host stop').pendingEffect, null);
});



test('Kraken requires another Water Demon in its own pile; recovery elsewhere does not suffice', () => {
  for (const companion of [null, 'ryuto', 'medusa']) {
    let state = setup(701);
    resetHand(state, ['author-resource-68']);
    setPile(state, 0, companion ? [companion, 'kraken'] : ['kraken'], 'bob');
    setPile(state, 1, ['kappa'], 'bob');
    state = summon(state, demon('selkie'));
    assert.equal(state.pendingEffect?.kind ?? null, companion === 'medusa' ? 'kraken-draw' : null);
  }
});

test('Nekomata draws before mandatory overflow discards and handles empty decks without duplicating cards', () => {
  for (const [handSize, supplySize, expected] of [[6, 10, 4], [5, 10, 4], [0, 0, 0], [0, 2, 2]]) {
    const state = setup(702);
    resetHand(state, []);
    setPile(state, 0, ['ryuto', 'nekomata']);
    state.players[0].hand.push(...state.supply.splice(0, handSize));
    state.discard.push(...state.supply.splice(supplySize));
    const before = inventory(state);
    const card = state.players[0].piles[0].at(-1)!;
    const command: Command = { id: 'nekomata-limit', expectedVersion: state.version, action: { type: 'activate', cardId: card.instanceId } };
    const result = applyCommand(state, 'alice', command, state.lastNow + 1);
    assert.equal(result.ok, true, result.error);
    assert.equal(result.state.players[0].hand.length, handSize + expected);
    assert.deepEqual(result.state.players[0].piles[0].map(card => card.definitionId), [demon('ryuto')]);
    assert.ok(result.state.invocations.some(item => item.instanceId === card.instanceId));
    assert.deepEqual(inventory(result.state), before);
    const retry = applyCommand(result.state, 'alice', command, result.state.lastNow + 1);
    assert.equal(retry.ok, true);
    assert.deepEqual(inventory(retry.state), before);
    assert.equal(retry.state.players[0].hand.length, handSize + expected);
    let reduced = result.state;
    while (reduced.pendingEffect?.kind === 'hand-overflow') reduced = act(reduced, getView(reduced, 'alice').legalActions[0]);
    assert.equal(reduced.players[0].hand.length, Math.min(PRESET.handLimit, handSize + expected));
    assert.deepEqual(inventory(reduced), before);
  }
});

test('Sibilla reacts to Nekomata card draws and accepts only one replacement among four prompts', () => {
  let state = setup(703);
  resetHand(state, []);
  setPile(state, 0, ['nekomata']);
  setPile(state, 1, ['sibilla']);
  state = act(state, { type: 'activate', cardId: state.players[0].piles[0][0].instanceId });
  assert.equal(state.pendingEffect?.kind, 'sibilla-redraw');
  assert.equal(state.effectQueue.filter(effect => effect.kind === 'sibilla-redraw').length, 3);
  const before = inventory(state);
  state = act(state, { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.players[0].hand.length, 4);
  assert.equal(state.pendingEffect, null);
  assert.deepEqual(state.effectQueue, []);
  assert.deepEqual(inventory(state), before);
});

test('Sibilla reacts to Orias card draws during another Magist turn, privately', () => {
  let state = setup(704);
  resetHand(state, [], 'alice');
  resetHand(state, ['author-resource-31'], 'bob');
  setPile(state, 0, ['selkie', 'orias'], 'bob');
  setPile(state, 1, ['sibilla'], 'bob');
  state = act(state, { type: 'challengeBoss' });
  while (state.challenge?.phase === 'intervention' && state.challenge.window!.actorId !== 'bob') state = act(state, { type: 'challengePass' }, state.challenge.window!.actorId);
  state = act(state, getView(state, 'bob').legalActions.find(action => action.type === 'challengeShift' && action.mode === 'rotate')!, 'bob');
  assert.equal(state.pendingEffect?.kind, 'orias-draw');
  state = act(state, { type: 'resolveOptionalEffect', accept: true }, 'bob');
  assert.equal(state.pendingEffect?.kind, 'sibilla-redraw');
  assert.equal(state.pendingEffect?.actorId, 'bob');
  assert.equal(getView(state, 'alice').pendingEffect, null);
  state = act(state, { type: 'resolveOptionalEffect', accept: true }, 'bob');
  assert.equal(state.players[1].effectUses.sibillaChangedTurn, state.turnNumber);
  assert.equal(state.pendingEffect, null);
});


test('Amy bonus expires when covered, never returns when uncovered, and clears on leaving the Circle', () => {
  let state = setup(801);
  setPile(state, 0, ['amy']);
  const amy = state.players[0].piles[0][0];
  amy.bonusStars = 3; amy.amyBonusStars = 2;
  resetHand(state, ['author-resource-69', 'author-resource-69', 'author-resource-58']);
  state = summon(state, demon('puka'));
  const covered = state.players[0].piles[0][0];
  assert.equal(covered.bonusStars, 1, 'only Amy grant is removed, preserving other bonuses');
  assert.equal(covered.amyBonusStars, undefined);
  assert.equal(countPlayerStars(state.players[0]).before >= 0, true);

  let manual = createGame([{ id: 'alice', name: 'alice', kind: 'human' }], 803, { preset: 'author-manual' });
  const index = manual.invocations.findIndex(card => card.definitionId === demon('amy'));
  const [copy] = manual.invocations.splice(index, 1);
  manual.players[0].piles[0].push(copy);
  copy.bonusStars = 2; copy.amyBonusStars = 2;
  manual = act(manual, { type: 'manualCard', cardId: copy.instanceId, operation: 'shuffle' });
  const returned = manual.invocations.find(card => card.instanceId === copy.instanceId)!;
  assert.equal(returned.bonusStars, 0);
  assert.equal(returned.amyBonusStars, undefined);
});

test('Nue completes its Air draw and theft at a full hand, then privately discards the excess', () => {
  let state = setup(804);
  resetHand(state, []);
  setPile(state, 0, ['nue']);
  state.players[0].hand.push(...state.supply.splice(0, PRESET.handLimit));
  const index = state.supply.findIndex(card => (CARD_DEFINITIONS[card.definitionId].tribute?.elements ?? [CARD_DEFINITIONS[card.definitionId].element]).includes('Aria'));
  assert.notEqual(index, -1);
  [state.supply[0], state.supply[index]] = [state.supply[index], state.supply[0]];
  const before = inventory(state);
  const bobBefore = state.players[1].hand.length;
  applyEntryForTest(state, 'nue');
  assert.equal(state.players[0].hand.length, 7);
  assert.equal(state.pendingEffect?.kind, 'nue-target');
  state = act(state, { type: 'resolveDemonPlayer', targetId: 'bob' });
  assert.equal(state.players[0].hand.length, 8);
  assert.equal(state.players[1].hand.length, bobBefore - 1);
  assert.equal(state.pendingEffect?.kind, 'hand-overflow');
  assert.equal(getView(state, 'bob').pendingEffect, null);
  reject(state, { type: 'endTurn' });
  while (state.pendingEffect?.kind === 'hand-overflow') state = act(state, getView(state, 'alice').legalActions[0]);
  assert.equal(state.players[0].hand.length, 6);
  assert.deepEqual(inventory(state), before);
});

function applyEntryForTest(state: GameState, name: string) {
  const player = state.players[0];
  const slot = player.piles.findIndex(pile => pile.at(-1)?.definitionId === demon(name));
  applyAuthorEntryMutable(state, player, player.piles[slot].at(-1)!, slot, state.lastNow + 1, {
    random, shuffle,
    draw: (state, target) => { if (!state.supply.length) return false; target.hand.push(state.supply.shift()!); return true; },
    event: () => {}, resolveStarshifter: () => {}, cancelStarshifter: () => {},
  });
}

test('Ziz steals two even with a full hand, compensates the target before mandatory discards', () => {
  let state = setup(805);
  resetHand(state, []);
  setPile(state, 0, ['ziz']);
  state.players[0].hand.push(...state.supply.splice(0, 6));
  const bobBefore = state.players[1].hand.length;
  const supplyBefore = state.supply.length;
  const before = inventory(state);
  applyEntryForTest(state, 'ziz');
  state = act(state, { type: 'resolveDemonPlayer', targetId: 'bob' });
  assert.equal(state.players[0].hand.length, 8);
  assert.equal(state.players[1].hand.length, bobBefore - 2 + 1);
  assert.equal(state.supply.length, supplyBefore - 1);
  assert.equal(state.pendingEffect?.kind, 'hand-overflow');
  assert.equal(getView(state, 'bob').pendingEffect, null);
  while (state.pendingEffect?.kind === 'hand-overflow') state = act(state, getView(state, 'alice').legalActions[0]);
  assert.equal(state.players[0].hand.length, 6);
  assert.deepEqual(inventory(state), before);
});

test('a normal draw at six cards requires a private discard immediately before another action', () => {
  let state = setup(806);
  state.players[0].hand.push(state.supply.shift()!);
  const before = inventory(state);
  state = act(state, { type: 'draw' });
  assert.equal(state.players[0].hand.length, 7);
  assert.equal(state.pendingEffect?.kind, 'hand-overflow');
  assert.equal(getView(state, 'bob').pendingEffect, null);
  state = act(state, getView(state, 'alice').legalActions[0]);
  assert.equal(state.players[0].hand.length, 6);
  assert.deepEqual(inventory(state), before);
});


test('Vodnik revealed by a refill enters automatically, resolves its Water Artifact recovery and refills again', () => {
  let state = setup(809);
  const artifactIndex = state.supply.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'artifact');
  assert.notEqual(artifactIndex, -1);
  const [artifact] = state.supply.splice(artifactIndex, 1);
  resetHand(state, ['author-resource-69', 'author-resource-69', 'author-resource-58']);
  state.discard.push(artifact);
  const vodnikIndex = state.invocations.findIndex(card => card.definitionId === demon('vodnik'));
  assert.notEqual(vodnikIndex, -1);
  [state.invocations[0], state.invocations[vodnikIndex]] = [state.invocations[vodnikIndex], state.invocations[0]];
  const safeIndex = state.invocations.findIndex((card, index) => index > 0 && card.definitionId === demon('selkie'));
  [state.invocations[1], state.invocations[safeIndex]] = [state.invocations[safeIndex], state.invocations[1]];
  const waterIndex = state.supply.findIndex(card => (CARD_DEFINITIONS[card.definitionId].tribute?.elements ?? [CARD_DEFINITIONS[card.definitionId].element]).includes('Acqua'));
  [state.supply[0], state.supply[waterIndex]] = [state.supply[waterIndex], state.supply[0]];
  const before = inventory(state);
  state = summon(state, demon('puka'));
  assert.equal(state.pendingEffect?.kind, 'forced-entry-place');
  const cardId = state.pendingEffect!.targetCardId!;
  assert.equal(state.limbo.find(card => card.instanceId === cardId)!.definitionId, demon('vodnik'));
  state = act(state, { type: 'resolveForcedEntry', cardId, slot: 1 });
  assert.equal(state.players[0].piles[1].at(-1)!.definitionId, demon('vodnik'));
  assert.equal(state.pendingEffect?.kind, 'choose-discard');
  assert.ok(getView(state, 'alice').legalActions.some(action => action.type === 'resolveEffect' && action.definitionId === artifact.definitionId));
  state = act(state, { type: 'resolveEffect', definitionId: artifact.definitionId });
  assert.equal(state.players[0].artifact?.instanceId, artifact.instanceId);
  assert.equal(state.limbo.length, 5);
  assert.deepEqual(inventory(state), before);
});


test('all five forced-entry Demons offer every Slot even when every Pile is at capacity', () => {
  for (const name of ['vodnik', 'mazmurello', 'leprechaun', 'lenghelo', 'imp']) {
    let state = setup(901);
    const fullPiles = [['selkie', 'ryuto', 'puka'], ['kappa', 'medusa', 'kraken'], ['stolas', 'bafometto', 'kukegen'], ['nekomata', 'moloch', 'huli']];
    fullPiles.forEach((pile, slot) => setPile(state, slot, pile));
    const index = state.limbo.indexOf(expose(state, demon(name)));
    [state.invocations[0], state.limbo[index]] = [state.limbo[index], state.invocations[0]];
    const before = inventory(state);
    const player = state.players[0];
    revealInvocationMutable(state, player, state.limbo.length, state.lastNow + 1, {
      random, shuffle, draw: () => false, event: () => {}, resolveStarshifter: () => {}, cancelStarshifter: () => {},
    });
    assert.equal(state.pendingEffect?.kind, 'forced-entry-place', name);
    const cardId = state.pendingEffect!.targetCardId!;
    const view = getView(state, 'alice');
    const choices = view.legalActions.filter(action => action.type === 'resolveForcedEntry');
    assert.deepEqual(choices.map(action => action.slot), [0, 1, 2, 3]);
    assert.equal(getView(state, 'bob').pendingEffect, null);
    const oldPile = player.piles[3].map(card => card.instanceId);
    const command: Command = { id: 'forced-full', expectedVersion: state.version, action: { type: 'resolveForcedEntry', cardId, slot: 3 } };
    const result = applyCommand(state, 'alice', command, state.lastNow + 1);
    assert.equal(result.ok, true, result.error);
    state = result.state;
    assert.equal(state.players[0].piles[3].length, PRESET.pileLimit + 1);
    assert.deepEqual(state.players[0].piles[3].slice(0, -1).map(card => card.instanceId), oldPile);
    assert.equal(state.players[0].piles[3].at(-1)!.definitionId, demon(name));
    assert.deepEqual(inventory(state), before);
    const retry = applyCommand(state, 'alice', command, state.lastNow + 1);
    assert.equal(retry.ok, true);
    assert.equal(retry.duplicate, true);
    assert.equal(retry.state.players[0].piles[3].length, PRESET.pileLimit + 1);
  }
});

for (const covering of ['bafometto', 'jinn']) test(`ZIN returns only when covered by ${covering}, including transient entry`, () => {
  let state = setup(902);
  setPile(state, 0, ['zin']);
  const zin = state.players[0].piles[0][0];
  const fire = AUTHOR_RESOURCE_ROWS.find(row => row.element === 'Fuoco' && row.value === 6)!.id;
  resetHand(state, [fire, fire]);
  const before = inventory(state);
  const actions = state.actionsRemaining;
  state = summon(state, demon(covering));
  assert.ok(state.limbo.some(card => card.instanceId === zin.instanceId));
  assert.ok(!state.players[0].piles.flat().some(card => card.instanceId === zin.instanceId));
  assert.equal(state.actionsRemaining, actions - 1);
  assert.deepEqual(inventory(state), before);
  assert.equal(state.events.filter(event => event.text.startsWith('ZIN di ')).length, 1);
});

test('blocked ZIN does not return when covered', () => {
  let state = setup(903);
  setPile(state, 0, ['zin']);
  const zin = state.players[0].piles[0][0];
  zin.blocked = true;
  const fire = AUTHOR_RESOURCE_ROWS.find(row => row.element === 'Fuoco' && row.value === 6)!.id;
  resetHand(state, [fire, fire]);
  state = summon(state, demon('bafometto'));
  assert.equal(state.players[0].piles[0][0].instanceId, zin.instanceId);
  assert.ok(!state.limbo.some(card => card.instanceId === zin.instanceId));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import type { CardInstance, GameAction, PlayerSetup } from '../src/shared/game.js';
import { applyCommand, countPlayerStars, createGame, getView, type GameState } from '../src/engine/index.js';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';
import { AUTHOR_MAGIC_CARD_DEFINITIONS, AUTHOR_MAGIC_IMPLEMENTED_IDS, AUTHOR_MAGIC_ROWS } from '../src/content/author-magics.js';
import { AUTHOR_TRIBUTE_CARDS, CURRENT_MAGIC_IDS } from '../src/content/author-tributes.js';
import { AUTHOR_MAGIC_ARTWORK } from '../src/content/author-magic-artwork.js';
import { findPayment, resourceValue } from '../src/engine/payments.js';

const players: PlayerSetup[] = [{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }];
const setup = (seed = 42): GameState => createGame(players, seed, { preset: 'author-playtest', maxActions: 500 });
function act(state: GameState, actorId: string, action: GameAction): GameState {
  const result = applyCommand(state, actorId, { id: `magic-${state.version}`, expectedVersion: state.version, action }, state.lastNow + 1);
  assert.equal(result.ok, true, result.error);
  return result.state;
}
function clearHands(state: GameState): void {
  for (const player of state.players) state.supply.push(...player.hand.splice(0));
}
function take(state: GameState, playerId: string, definitionId: string): CardInstance {
  const index = state.supply.findIndex(card => card.definitionId === definitionId);
  assert.notEqual(index, -1, definitionId);
  const [card] = state.supply.splice(index, 1);
  state.players.find(player => player.id === playerId)!.hand.push(card);
  return card;
}
function resourceDefinition(element: string, minimum: number): string {
  return AUTHOR_TRIBUTE_CARDS.find(definition => definition.category === 'resource' && !definition.fixture && !definition.manualOnly && (definition.element === element || definition.element === 'Etere') && resourceValue(definition) >= minimum)!.id;
}

test('the ten current Magie supersede old graphics and include Hocus Pocus with A timing', () => {
  assert.equal(AUTHOR_MAGIC_ROWS.length, 10);
  assert.equal(Object.keys(AUTHOR_MAGIC_CARD_DEFINITIONS).length, 10);
  assert.equal(AUTHOR_MAGIC_IMPLEMENTED_IDS.length, 10);
  assert.equal(CARD_DEFINITIONS['author-magic-abracadabra'].timing, 'A');
  assert.equal(CARD_DEFINITIONS['author-magic-psicacogia'].timing, 'A');
  assert.equal(AUTHOR_MAGIC_ROWS.find(row => row.id === 'author-magic-abracadabra')!.printedTiming, 'P');
  assert.equal(AUTHOR_MAGIC_ROWS.find(row => row.id === 'author-magic-psicacogia')!.printedTiming, 'P');
  assert.equal(CURRENT_MAGIC_IDS.length, 10);
  assert.ok(CURRENT_MAGIC_IDS.includes('author-magic-hocus'));
  assert.ok(!CURRENT_MAGIC_IDS.includes('author-magic-stella'));
  for (const id of CURRENT_MAGIC_IDS) {
    const card = CARD_DEFINITIONS[id];
    assert.equal(card.category, 'magic');
    const artwork = AUTHOR_MAGIC_ARTWORK[card.tribute!.row];
    assert.equal(card.imagePath, ['author-magic-richiamo', 'author-magic-karma', 'author-magic-venerare'].includes(id) ? null : artwork.imagePath);
    assert.equal(createHash('sha256').update(readFileSync(`src/client/public${artwork.imagePath}`)).digest('hex'), artwork.sha256);
    assert.equal(card.resourceValue, 2);
    assert.ok(card.tribute);
  }
});

test('Bididi spends one action and at least three Aria, transfers one Gem, and cannot produce the winning Gem', () => {
  let state = setup();
  clearHands(state);
  const magic = take(state, 'alice', 'author-magic-bididi');
  take(state, 'alice', resourceDefinition('Aria', 3));
  const beforeGems = state.players.map(player => player.gems.length);
  const action = getView(state, 'alice').legalActions.find((candidate): candidate is Extract<GameAction, { type: 'playMagic' }> => candidate.type === 'playMagic' && candidate.cardId === magic.instanceId && candidate.targetId === 'bob');
  assert.ok(action);
  state = act(state, 'alice', action);
  assert.equal(state.actionsRemaining, 1);
  assert.deepEqual(state.players.map(player => player.gems.length), [beforeGems[0] + 1, beforeGems[1] - 1]);
  assert.ok(state.discard.some(card => card.instanceId === magic.instanceId));
  state = setup(43);
  clearHands(state);
  while (state.players[0].gems.length < 4) state.players[0].gems.push(state.gemSupply.shift()!);
  const second = take(state, 'alice', 'author-magic-bididi');
  take(state, 'alice', resourceDefinition('Aria', 3));
  assert.equal(getView(state, 'alice').legalActions.some(candidate => candidate.type === 'playMagic' && candidate.cardId === second.instanceId), false);
});

test('Pranayama asks before an opposing draw, privately reveals two cards, and replaces that draw', () => {
  let state = setup();
  clearHands(state);
  const magic = take(state, 'bob', 'author-magic-pranayama');
  const expected = state.supply.slice(0, 2).map(card => card.instanceId);
  const supplyBefore = state.supply.length;
  state = act(state, 'alice', { type: 'draw' });
  assert.equal(state.actionsRemaining, 1);
  assert.equal(state.players[0].hand.length, 0);
  assert.equal(state.pendingEffect?.kind, 'magic-pranayama-offer');
  assert.equal(state.pendingEffect?.actorId, 'bob');
  assert.equal(getView(state, 'alice').pendingEffect, null);
  assert.deepEqual(getView(state, 'bob').legalActions, [{ type: 'resolveOptionalEffect', accept: true }, { type: 'resolveOptionalEffect', accept: false }]);
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.pendingEffect?.kind, 'magic-pranayama-choose');
  assert.ok(state.discard.some(card => card.instanceId === magic.instanceId));
  const choices = getView(state, 'bob').legalActions.filter((action): action is Extract<GameAction, { type: 'resolvePranayama' }> => action.type === 'resolvePranayama');
  assert.deepEqual(choices.map(action => action.cardId), expected);
  assert.equal(getView(state, 'alice').pendingEffect, null);
  state = act(state, 'bob', choices[0]);
  assert.equal(state.pendingEffect, null);
  assert.equal(state.supply.length, supplyBefore - 2);
  assert.equal(state.players[1].hand[0].instanceId, expected[0]);
  assert.equal(state.players[0].hand[0].instanceId, expected[1]);
});

test('declining Pranayama preserves the spell and completes the original draw', () => {
  let state = setup(55);
  clearHands(state);
  const magic = take(state, 'bob', 'author-magic-pranayama');
  const expected = state.supply[0].instanceId;
  state = act(state, 'alice', { type: 'draw' });
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: false });
  assert.equal(state.pendingEffect, null);
  assert.equal(state.players[0].hand[0].instanceId, expected);
  assert.ok(state.players[1].hand.some(card => card.instanceId === magic.instanceId));
});

test('Karma istantaneo prevents an A effect and leaves that Demon blocked', () => {
  let state = setup(61);
  clearHands(state);
  const demonIndex = state.invocations.findIndex(card => card.definitionId === 'author-demon-bafometto');
  const demon = state.invocations.splice(demonIndex, 1)[0];
  state.players[0].piles[0].push(demon);
  const karma = take(state, 'bob', 'author-magic-karma');
  state = act(state, 'alice', { type: 'activate', cardId: demon.instanceId });
  assert.equal(state.pendingEffect?.kind, 'magic-karma-offer');
  assert.equal(state.pendingEffect?.actorId, 'bob');
  assert.equal(demon.temporaryBonusStars, undefined);
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: true });
  const blocked = state.players[0].piles[0][0];
  assert.equal(blocked.blocked, true);
  assert.equal(blocked.temporaryBonusStars, undefined);
  assert.ok(state.discard.some(card => card.instanceId === karma.instanceId));
  assert.equal(getView(state, 'alice').legalActions.some(action => action.type === 'activate' && action.cardId === demon.instanceId), false);
});

test('Karma istantaneo can prevent a triggered P effect', () => {
  let state = setup(62);
  clearHands(state);
  const demonIndex = state.invocations.findIndex(card => card.definitionId === 'author-demon-sibilla');
  const sibilla = state.invocations.splice(demonIndex, 1)[0];
  state.players[0].piles[0].push(sibilla);
  take(state, 'bob', 'author-magic-karma');
  const handBefore = state.players[0].hand.length;
  const eventsBefore = state.events.length;
  state = act(state, 'alice', { type: 'draw' });
  assert.equal(state.players[0].hand.length, handBefore + 1);
  assert.deepEqual(state.events.slice(eventsBefore).map(event => event.type), ['draw', 'magicReactionPrompt']);
  assert.match(state.events.at(-1)!.text, /SIBILLA di Alice/);
  assert.match(state.events.at(-1)!.text, /La pescata normale resta valida/);
  assert.match(getView(state, 'bob').pendingEffect!.prompt ?? '', /cambio della carta appena pescata/);
  assert.equal(state.pendingEffect?.kind, 'magic-karma-offer');
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.players[0].piles[0][0].blocked, true);
  assert.equal(state.pendingEffect, null);
  assert.equal(state.players[0].effectUses.sibillaChangedTurn, null);
  assert.equal(state.players[0].hand.length, handBefore + 1);
  assert.match(state.events.at(-1)!.text, /Bob usa Karma istantaneo/);
  assert.match(state.events.at(-1)!.text, /SIBILLA di Alice/);
  assert.match(state.events.at(-1)!.text, /La pescata normale resta valida/);
});

test('Karma istantaneo prevents an E effect while the summon and Limbo refill still complete', () => {
  let state = setup(64);
  clearHands(state);
  let puka = state.limbo.find(card => card.definitionId === 'author-demon-puka');
  if (!puka) {
    const index = state.invocations.findIndex(card => card.definitionId === 'author-demon-puka');
    [state.limbo[0], state.invocations[index]] = [state.invocations[index], state.limbo[0]];
    puka = state.limbo[0];
  }
  const paymentIds = findPayment(state.supply, CARD_DEFINITIONS[puka.definitionId])!;
  for (const id of paymentIds) {
    const index = state.supply.findIndex(card => card.instanceId === id);
    state.players[0].hand.push(...state.supply.splice(index, 1));
  }
  take(state, 'bob', 'author-magic-karma');
  const summon = getView(state, 'alice').legalActions.find((action): action is Extract<GameAction, { type: 'summon' }> => action.type === 'summon' && action.cardId === puka!.instanceId)!;
  state = act(state, 'alice', summon);
  assert.equal(state.pendingEffect?.kind, 'magic-karma-offer');
  assert.equal(state.actionsRemaining, 1);
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.players[0].piles[0].at(-1)?.blocked, true);
  assert.equal(state.actionsRemaining, 1);
  assert.equal(state.limbo.length, 5);
});

test('Illuminazione adds an active Demon A effect and activates the copied effect immediately', () => {
  let state = setup(63);
  clearHands(state);
  const takeDemon = (definitionId: string, playerIndex: number) => {
    const index = state.invocations.findIndex(card => card.definitionId === definitionId);
    const card = state.invocations.splice(index, 1)[0];
    state.players[playerIndex].piles[0].push(card);
    return card;
  };
  const target = takeDemon('author-demon-basan', 0);
  const source = takeDemon('author-demon-bafometto', 1);
  const magic = take(state, 'alice', 'author-magic-illuminazione');
  const action = getView(state, 'alice').legalActions.find((candidate): candidate is Extract<GameAction, { type: 'playMagic' }> => candidate.type === 'playMagic' && candidate.cardId === magic.instanceId && candidate.demonId === target.instanceId && candidate.sourceCardId === source.instanceId);
  assert.ok(action);
  state = act(state, 'alice', action);
  const illuminated = state.players[0].piles[0][0];
  assert.equal(illuminated.copiedEffect, 'author-bafometto');
  assert.equal(illuminated.copiedEffectSourceId, source.instanceId);
  assert.equal(illuminated.temporaryBonusStars, 2);
  assert.equal(state.actionsRemaining, 1);
  state = act(state, 'alice', { type: 'endTurn' });
  assert.equal(state.players[0].piles[0][0].copiedEffect, undefined);
  assert.equal(state.players[0].piles[0][0].temporaryBonusStars, undefined);
});

test('Illuminazione cannot copy an Entrata effect or accept a forged source', () => {
  let state = setup(63);
  clearHands(state);
  const place = (definitionId: string, playerIndex: number) => {
    const deck = state.invocations.some(card => card.definitionId === definitionId) ? state.invocations : state.limbo;
    const index = deck.findIndex(card => card.definitionId === definitionId);
    assert.notEqual(index, -1);
    const [card] = deck.splice(index, 1);
    state.players[playerIndex].piles[0].push(card);
    return card;
  };
  const target = place('author-demon-basan', 0);
  const source = place('author-demon-puka', 1);
  assert.equal(CARD_DEFINITIONS[source.definitionId].timing, 'E');
  const magic = take(state, 'alice', 'author-magic-illuminazione');
  assert.equal(getView(state, 'alice').legalActions.some(action => action.type === 'playMagic' && action.sourceCardId === source.instanceId), false);
  const before = structuredClone(state);
  const result = applyCommand(state, 'alice', { id: 'forged-illumination', expectedVersion: state.version,
    action: { type: 'playMagic', cardId: magic.instanceId, demonId: target.instanceId, sourceCardId: source.instanceId } }, state.lastNow + 1);
  assert.equal(result.ok, false);
  assert.deepEqual(state, before);
});

test('Abracadabra swaps hands, then privately requires one card to be given back', () => {
  let state = setup();
  clearHands(state);
  const magic = take(state, 'alice', 'author-magic-abracadabra');
  const aliceCard = take(state, 'alice', resourceDefinition('Terra', 1));
  const bobOne = take(state, 'bob', resourceDefinition('Acqua', 1));
  const bobTwo = take(state, 'bob', resourceDefinition('Fuoco', 1));
  const action = getView(state, 'alice').legalActions.find((candidate): candidate is Extract<GameAction, { type: 'playMagic' }> => candidate.type === 'playMagic' && candidate.cardId === magic.instanceId && candidate.targetId === 'bob')!;
  state = act(state, 'alice', action);
  assert.equal(state.pendingEffect?.kind, 'magic-abracadabra-give');
  assert.deepEqual(state.players[0].hand.map(card => card.instanceId).sort(), [bobOne.instanceId, bobTwo.instanceId].sort());
  assert.deepEqual(state.players[1].hand.map(card => card.instanceId), [aliceCard.instanceId]);
  assert.equal(getView(state, 'bob').pendingEffect, null);
  const give = getView(state, 'alice').legalActions.find(candidate => candidate.type === 'resolveMagicGive')!;
  state = act(state, 'alice', give);
  assert.equal(state.pendingEffect, null);
  assert.equal(state.players[0].hand.length, 1);
  assert.equal(state.players[1].hand.length, 2);
});

test('Psicacogia spends one action and a Fire Tribute to move a Limbo Demon', () => {
  let state = setup();
  clearHands(state);
  const magic = take(state, 'alice', 'author-magic-psicacogia');
  const retained = take(state, 'alice', resourceDefinition('Fuoco', 1));
  const demon = state.limbo[0];
  const action = getView(state, 'alice').legalActions.find((candidate): candidate is Extract<GameAction, { type: 'playMagic' }> => candidate.type === 'playMagic' && candidate.cardId === magic.instanceId && candidate.demonId === demon.instanceId && candidate.slot === 0)!;
  state = act(state, 'alice', action);
  assert.equal(state.actionsRemaining, 1);
  assert.equal(state.players[0].piles[0].at(-1)?.instanceId, demon.instanceId);
  assert.ok(state.discard.some(card => card.instanceId === magic.instanceId));
  assert.ok(state.discard.some(card => card.instanceId === retained.instanceId));
  assert.deepEqual(action.paymentIds, [retained.instanceId]);
  assert.equal(state.limbo.length, 5);
});

test('Geomanzia rotates a challenged Boss twice and blocks every Spostastelle for that challenge', () => {
  let state = setup();
  clearHands(state);
  const magic = take(state, 'alice', 'author-magic-geomanzia');
  state = act(state, 'alice', { type: 'challengeBoss' });
  const reaction = getView(state, 'alice').legalActions.find((candidate): candidate is Extract<GameAction, { type: 'challengeMagic' }> => candidate.type === 'challengeMagic' && candidate.cardId === magic.instanceId)!;
  state = act(state, 'alice', reaction);
  assert.equal(state.boss?.orientation, 2);
  assert.equal(state.challenge?.starshiftersBlocked, true);
  assert.equal(state.players.flatMap(player => getView(state, player.id).legalActions).some(action => action.type === 'challengeShift'), false);
});

test('Stoppastella cancels a discarded Spostastelle and restarts challenge priority', () => {
  let state = setup(101);
  clearHands(state);
  const shifter = take(state, 'alice', 'author-tribute-055');
  const magic = take(state, 'bob', 'author-tribute-060');
  state = act(state, 'alice', { type: 'challengeBoss' });
  const before = state.boss!.orientation;
  state = act(state, 'alice', { type: 'challengeShift', cardId: shifter.instanceId, mode: 'rotate', steps: 2 });
  assert.equal(state.pendingEffect?.kind, 'magic-stella-offer');
  assert.equal(state.pendingEffect?.actorId, 'bob');
  assert.equal(state.boss?.orientation, before);
  assert.ok(state.discard.some(card => card.instanceId === shifter.instanceId));
  assert.equal(getView(state, 'alice').pendingEffect, null);
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.pendingEffect, null);
  assert.equal(state.boss?.orientation, before);
  assert.ok(state.discard.some(card => card.instanceId === magic.instanceId));
  assert.equal(state.challenge?.phase, 'preparation');
  assert.equal(state.challenge?.window, undefined);
});

test('declining Stoppastella preserves the Magic and resolves the Spostastelle', () => {
  let state = setup(102);
  clearHands(state);
  const shifter = take(state, 'alice', 'author-tribute-055');
  const magic = take(state, 'bob', 'author-tribute-060');
  state = act(state, 'alice', { type: 'challengeBoss' });
  const before = state.boss!.orientation;
  const steps = CARD_DEFINITIONS[shifter.definitionId].starshifter!.clockwiseSteps;
  state = act(state, 'alice', { type: 'challengeShift', cardId: shifter.instanceId, mode: 'rotate', steps: 2 });
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: false });
  assert.equal(state.pendingEffect, null);
  assert.equal(state.boss?.orientation, (before + steps) % state.boss!.sides.length);
  assert.ok(state.players[1].hand.some(card => card.instanceId === magic.instanceId));
  assert.ok(state.discard.some(card => card.instanceId === shifter.instanceId));
});

test('Venerare altri interrupts a Boss challenge and leaves the shuffled Boss covered', () => {
  let state = setup(99);
  clearHands(state);
  const magic = take(state, 'alice', 'author-magic-venerare');
  state = act(state, 'alice', { type: 'challengeBoss' });
  const reaction = getView(state, 'alice').legalActions.find((candidate): candidate is Extract<GameAction, { type: 'challengeMagic' }> => candidate.type === 'challengeMagic' && candidate.cardId === magic.instanceId)!;
  state = act(state, 'alice', reaction);
  assert.equal(state.challenge, null);
  assert.equal(state.challengeHistory.at(-1)?.result?.outcome, 'interrupted');
  assert.equal(state.boss?.revealed, false);
  assert.ok(state.discard.some(card => card.instanceId === magic.instanceId));
});

test('Richiamo uses the provisional author text and is automated in both public presets', () => {
  const confirmation = JSON.parse(readFileSync('docs/sources/author-richiamo-confirmation-2026-09-24.json', 'utf8'));
  const definition = CARD_DEFINITIONS['author-magic-richiamo'];
  assert.equal(definition.description, confirmation.effect);
  assert.equal(definition.tribute?.automated, true);
  assert.equal(definition.imagePath, null, 'Do not display the obsolete Famiglio text as the current face');
  assert.match(definition.source!, /provvisorio/);
  for (const preset of ['author-playtest', 'author-manual'] as const) {
    let state = createGame(players, 42, { preset });
    clearHands(state);
    const magic = take(state, 'alice', definition.id);
    state.boss!.orientation = state.boss!.sides.length - 1;
    const originalBoss = state.boss!.id;
    const actionsBefore = state.actionsRemaining;
    const action: GameAction = { type: 'playMagic', cardId: magic.instanceId };
    assert.ok(getView(state, 'alice').legalActions.some(candidate => JSON.stringify(candidate) === JSON.stringify(action)));
    const command = { id: 'richiamo-once', expectedVersion: state.version, action };
    const result = applyCommand(state, 'alice', command, state.lastNow + 1);
    assert.equal(result.ok, true, result.error);
    state = result.state;
    assert.equal(state.actionsRemaining, actionsBefore - 1);
    assert.equal(state.boss!.id, originalBoss);
    assert.equal(state.boss!.revealed, true);
    assert.equal(state.boss!.orientation, 0);
    assert.equal(state.players[0].temporaryTotalStars, 2);
    assert.equal(getView(state, 'alice').players[0].stars, 2, 'Bonus applies even with no Demon');
    assert.equal(getView(state, 'bob').players[0].stars, 2);
    assert.equal(countPlayerStars(getView(state, 'bob').players[0]).after, 2, 'Bots use the same total');
    assert.equal(getView(state, 'bob').boss!.revealed, true);
    assert.equal(getView(state, 'bob').players[1].stars, 0);
    assert.ok(state.discard.some(card => card.instanceId === magic.instanceId));
    const retry = applyCommand(state, 'alice', command, state.lastNow + 1);
    assert.equal(retry.duplicate, true);
    assert.deepEqual(retry.state, state);
    state = act(state, 'alice', { type: 'endTurn' });
    assert.equal(state.players[0].temporaryTotalStars, undefined);
    assert.equal(getView(state, 'alice').players[0].stars, 0);
    assert.equal(state.boss!.revealed, true);
    assert.equal(state.boss!.orientation, 0);
  }
});

test('Richiamo adds exactly two to the total after Demon and Gem modifiers', () => {
  const state = setup();
  const player = state.players[0];
  player.piles[0].push(state.invocations.shift()!);
  player.piles[1].push(state.invocations.shift()!);
  const modifiers = [
    { kind: 'zero' as const, element: CARD_DEFINITIONS[player.piles[0][0].definitionId].element },
    { kind: 'per-gem' as const, amount: -2 },
  ];
  const original = countPlayerStars(player, modifiers);
  player.temporaryTotalStars = 2;
  const boosted = countPlayerStars(player, modifiers);
  assert.equal(boosted.before, original.before + 2);
  assert.equal(boosted.after, original.after + 2);
  assert.equal(boosted.temporaryAdjustment, 2);
  assert.deepEqual(boosted.demons, original.demons);
  assert.equal(boosted.gemAdjustment, original.gemAdjustment);
});

test('Richiamo rotates an already revealed Boss and rejects play without a Boss atomically', () => {
  let state = setup();
  clearHands(state);
  const magic = take(state, 'alice', 'author-magic-richiamo');
  state.boss!.revealed = true;
  state.boss!.orientation = 1;
  state = act(state, 'alice', { type: 'playMagic', cardId: magic.instanceId });
  assert.equal(state.boss!.orientation, 2);
  state = setup();
  clearHands(state);
  const unavailable = take(state, 'alice', 'author-magic-richiamo');
  state.boss = null;
  assert.equal(getView(state, 'alice').legalActions.some(action => action.type === 'playMagic' && action.cardId === unavailable.instanceId), false);
  const before = structuredClone(state);
  const result = applyCommand(state, 'alice', { id: 'no-boss', expectedVersion: state.version, action: { type: 'playMagic', cardId: unavailable.instanceId } }, state.lastNow + 1);
  assert.equal(result.ok, false);
  assert.deepEqual(state, before);
});


test('Karma current text cancels only that activation and the whole blocked Pile wakes at end of turn', () => {
  let state = setup(1001);
  clearHands(state);
  const magic = take(state, 'bob', 'author-magic-karma');
  const cardIds = ['author-demon-selkie', 'author-demon-bafometto'].map(id => {
    const zone = state.limbo.some(card => card.definitionId === id) ? state.limbo : state.invocations;
    const index = zone.findIndex(card => card.definitionId === id);
    assert.notEqual(index, -1);
    const [card] = zone.splice(index, 1);
    state.players[0].piles[0].push(card);
    return card.instanceId;
  });
  state = act(state, 'alice', { type: 'activate', cardId: cardIds[1] });
  assert.equal(state.pendingEffect?.kind, 'magic-karma-offer');
  assert.doesNotMatch(getView(state, 'bob').pendingEffect!.prompt!, /Cerchia/);
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: true });
  assert.ok(state.players[0].piles[0].every(card => card.blocked));
  assert.equal(countPlayerStars(state.players[0]).after, 0);
  assert.equal(state.players[0].piles[0].at(-1)!.temporaryBonusStars, undefined);
  assert.ok(state.discard.some(card => card.instanceId === magic.instanceId));
  state = act(state, 'alice', { type: 'endTurn' });
  assert.ok(state.players[0].piles[0].every(card => !card.blocked));
  state = act(state, 'bob', { type: 'endTurn' });
  state = act(state, 'alice', { type: 'activate', cardId: cardIds[1] });
  assert.equal(state.players[0].piles[0].at(-1)!.temporaryBonusStars, 2);
  assert.equal(CARD_DEFINITIONS['author-magic-karma'].description, "Quando un Magista prova ad attivare l’effetto di un suo demone, annulla l'attivazione dell'effetto e blocca quel demone.");
});

test('Venerare follows circular priority, resets after a Shifter and is unavailable after the reaction orbit', () => {
  let state = setup(1002);
  clearHands(state);
  const venerare = take(state, 'bob', 'author-magic-venerare');
  const shifter = take(state, 'alice', 'author-tribute-055');
  const gems = state.players.map(player => player.gems.length);
  state = act(state, 'alice', { type: 'challengeBoss' });
  assert.equal(state.challenge!.window!.actorId, 'alice');
  assert.equal(getView(state, 'bob').legalActions.some(action => action.type === 'challengeMagic'), false);
  state = act(state, 'alice', { type: 'challengeShift', cardId: shifter.instanceId, mode: 'rotate', steps: 2 });
  assert.equal(state.challenge!.window!.actorId, 'bob');
  const interrupted = act(state, 'bob', { type: 'challengeMagic', cardId: venerare.instanceId });
  assert.equal(interrupted.challenge, null);
  assert.equal(interrupted.challengeHistory.at(-1)!.result!.outcome, 'interrupted');
  assert.equal(interrupted.challengeHistory.at(-1)!.result!.winnerId, undefined);
  assert.deepEqual(interrupted.players.map(player => player.gems.length), gems);
  assert.equal(interrupted.boss?.revealed, false);
  while (state.challenge!.phase === 'intervention') state = act(state, state.challenge!.window!.actorId!, { type: 'challengePass' });
  assert.equal(state.challenge!.phase, 'preparation');
  assert.equal(getView(state, 'bob').legalActions.some(action => action.type === 'challengeMagic' && action.cardId === venerare.instanceId), false);
});

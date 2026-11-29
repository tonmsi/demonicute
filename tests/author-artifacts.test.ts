import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { CardInstance, GameAction, PlayerSetup } from '../src/shared/game.js';
import { applyCommand, countPlayerStars, createGame, getView, type GameState } from '../src/engine/index.js';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';
import { AUTHOR_ARTIFACT_IDS, AUTHOR_ARTIFACT_ROWS } from '../src/content/author-artifacts.js';
import { artifactAdjustedDemon, findPayment, paysElement, validatePayment } from '../src/engine/payments.js';

const players: PlayerSetup[] = [{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }];
const setup = (seed = 401): GameState => createGame(players, seed, { preset: 'author-playtest', maxActions: 500 });
function act(state: GameState, actorId: string, action: GameAction): GameState {
  const result = applyCommand(state, actorId, { id: `artifact-${state.version}`, expectedVersion: state.version, action }, state.lastNow + 1);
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
function putInvocationFirst(state: GameState, predicate: (card: CardInstance) => boolean): CardInstance {
  const index = state.invocations.findIndex(predicate);
  assert.notEqual(index, -1);
  const [card] = state.invocations.splice(index, 1);
  state.invocations.unshift(card);
  return card;
}

test('the twelve automated Artifact definitions use current characteristics and preserve available historical PNG bytes', () => {
  assert.equal(AUTHOR_ARTIFACT_IDS.length, 12);
  for (const row of AUTHOR_ARTIFACT_ROWS) {
    const definition = CARD_DEFINITIONS[row.id];
    assert.equal(definition.category, 'artifact');
    assert.equal(definition.element, row.element);
    assert.equal(definition.timing, row.timing);
    assert.equal(definition.resourceValue, 2);
    if (row.imagePath) assert.equal(createHash('sha256').update(readFileSync(row.sourceFile)).digest('hex'), createHash('sha256').update(readFileSync(`src/client/public${row.imagePath}`)).digest('hex'));
  }
});

test('Necronomicon wakes all own blocked Demons when its owner accepts a challenge', () => {
  let state = setup(410);
  clearHands(state);
  const artifact = take(state, 'alice', 'author-artifact-necronomicon');
  const demons = state.invocations.splice(0, 2);
  state.players[0].piles[0].push(...demons);
  for (const demon of demons) demon.blocked = true;
  state = act(state, 'alice', { type: 'installArtifact', cardId: artifact.instanceId });
  const actions = state.actionsRemaining;
  state = act(state, 'alice', { type: 'challengeBoss' });
  assert.ok(state.players[0].piles[0].every(card => !card.blocked));
  assert.equal(state.actionsRemaining, actions - 1);
  assert.ok(state.events.some(event => event.type === 'artifactPassive' && event.text.includes('Necronomicon risveglia 2 Demoni')));
});

test('Bacchetta magica passively treats every active printed LV 1 Demon as LV 2', () => {
  let state = setup(405);
  clearHands(state);
  const artifact = take(state, 'alice', 'author-artifact-bacchetta-magica');
  const demons = state.invocations.filter(card => CARD_DEFINITIONS[card.definitionId].category === 'demon' && CARD_DEFINITIONS[card.definitionId].stars === 1).slice(0, 2);
  assert.equal(demons.length, 2);
  state.players[0].piles[0].push(...state.invocations.splice(state.invocations.indexOf(demons[0]), 1));
  state.players[0].piles[1].push(...state.invocations.splice(state.invocations.indexOf(demons[1]), 1));
  const before = countPlayerStars(state.players[0]).after;
  state = act(state, 'alice', { type: 'installArtifact', cardId: artifact.instanceId });
  assert.equal(countPlayerStars(state.players[0]).after, before + 2);
  assert.equal(getView(state, 'alice').players[0].stars, before + 2);
});

test('Sfera di cristallo privately reorders the first two Tribute cards before actions and costs no action', () => {
  let state = setup(406);
  clearHands(state);
  const artifact = take(state, 'alice', 'author-artifact-sfera-cristallo');
  state = act(state, 'alice', { type: 'installArtifact', cardId: artifact.instanceId });
  const firstTwo = state.supply.slice(0, 2).map(card => card.instanceId);
  const actions = state.actionsRemaining;
  state = act(state, 'alice', { type: 'activateArtifact', cardId: artifact.instanceId });
  assert.equal(state.actionsRemaining, actions);
  assert.equal(state.pendingEffect?.kind, 'artifact-sfera-order');
  assert.equal(getView(state, 'bob').pendingEffect, null);
  assert.deepEqual(getView(state, 'alice').pendingEffect?.options.map(option => option.cardId), firstTwo);
  state = act(state, 'alice', { type: 'resolveCrystal', cardId: firstTwo[1] });
  assert.deepEqual(state.supply.slice(0, 2).map(card => card.instanceId), [firstTwo[1], firstTwo[0]]);
  assert.equal(state.actionsRemaining, actions);
  assert.equal(getView(state, 'alice').legalActions.some(action => action.type === 'activateArtifact'), false);
});

test('Distributore reduces total and elemental Tribute by one for every Limbo summon', () => {
  let state = setup(407);
  clearHands(state);
  const artifact = take(state, 'alice', 'author-artifact-distributore-caramelle');
  state = act(state, 'alice', { type: 'installArtifact', cardId: artifact.instanceId });
  const demon = state.limbo.map(card => CARD_DEFINITIONS[card.definitionId]).find(definition => definition.cost >= 2 && definition.costRequirement && definition.costRequirement.minimum >= 1)!;
  const adjusted = artifactAdjustedDemon(demon, 'author-artifact-distributore');
  assert.equal(adjusted.cost, demon.cost - 1);
  assert.equal(adjusted.costRequirement!.minimum, demon.costRequirement!.minimum - 1);
  const paymentIds = findPayment(state.supply, adjusted)!;
  assert.ok(paymentIds);
  for (const id of paymentIds) state.players[0].hand.push(...state.supply.splice(state.supply.findIndex(card => card.instanceId === id), 1));
  const card = state.limbo.find(card => card.definitionId === demon.id)!;
  state = act(state, 'alice', { type: 'summon', cardId: card.instanceId, slot: 0, paymentIds });
  assert.equal(state.players[0].piles[0].at(-1)?.instanceId, card.instanceId);
});

test('Kit Goetia ignores the elemental minimum for one summon per turn', () => {
  let state = setup(408);
  clearHands(state);
  const artifact = take(state, 'alice', 'author-artifact-kit-goetia');
  state = act(state, 'alice', { type: 'installArtifact', cardId: artifact.instanceId });
  const demonCard = state.limbo.find(card => CARD_DEFINITIONS[card.definitionId].costRequirement)!;
  const demon = CARD_DEFINITIONS[demonCard.definitionId];
  const wrong = state.supply.filter(card => !paysElement(CARD_DEFINITIONS[card.definitionId], demon.costRequirement!.element));
  const adjusted = artifactAdjustedDemon(demon, 'author-artifact-kit-goetia', true);
  const paymentIds = findPayment(wrong, adjusted)!;
  assert.ok(paymentIds);
  assert.ok(validatePayment(wrong, demon, paymentIds));
  for (const id of paymentIds) state.players[0].hand.push(...state.supply.splice(state.supply.findIndex(card => card.instanceId === id), 1));
  state = act(state, 'alice', { type: 'summon', cardId: demonCard.instanceId, slot: 0, paymentIds });
  assert.equal(state.players[0].artifact?.actionUsedTurn, state.turnNumber);
  const next = state.limbo.find(card => CARD_DEFINITIONS[card.definitionId].costRequirement);
  if (next) assert.equal(getView(state, 'alice').legalActions.some(action => action.type === 'summon' && action.cardId === next.instanceId && action.paymentIds.every(id => paymentIds.includes(id))), false);
});

test('Grimorium Verum installs for free and makes every printed LV 1 Demon LV 3 until end of turn', () => {
  let state = setup();
  clearHands(state);
  const artifact = take(state, 'alice', 'author-artifact-grimorium-verum');
  const index = state.invocations.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'demon' && CARD_DEFINITIONS[card.definitionId].stars === 1);
  const demon = state.invocations.splice(index, 1)[0];
  state.players[0].piles[0].push(demon);
  state = act(state, 'alice', { type: 'installArtifact', cardId: artifact.instanceId });
  assert.equal(state.actionsRemaining, 2);
  assert.equal(state.players[0].artifact?.instanceId, artifact.instanceId);
  state = act(state, 'alice', { type: 'activateArtifact', cardId: artifact.instanceId });
  assert.equal(state.actionsRemaining, 1);
  assert.equal(countPlayerStars(state.players[0]).demons[0].printed, 3);
  assert.equal(getView(state, 'alice').legalActions.some(action => action.type === 'activateArtifact'), false);
  state = act(state, 'alice', { type: 'endTurn' });
  assert.equal(countPlayerStars(state.players[0]).demons[0].printed, 1);
});

test('playing another Artifact replaces and discards the active one', () => {
  let state = setup(404);
  clearHands(state);
  const grimorium = take(state, 'alice', 'author-artifact-grimorium-verum');
  const anello = take(state, 'alice', 'author-artifact-anello-salomone');
  state = act(state, 'alice', { type: 'installArtifact', cardId: grimorium.instanceId });
  assert.ok(getView(state, 'alice').legalActions.some(action => action.type === 'installArtifact' && action.cardId === anello.instanceId));
  state = act(state, 'alice', { type: 'installArtifact', cardId: anello.instanceId });
  assert.equal(state.actionsRemaining, 2);
  assert.equal(state.players[0].artifact?.instanceId, anello.instanceId);
  assert.ok(state.discard.some(card => card.instanceId === grimorium.instanceId));
  assert.equal(state.players[0].hand.some(card => card.instanceId === grimorium.instanceId), false);
});

test("L'Anello di Salomone discards a chosen Magic and places the revealed Demon in a chosen Slot", () => {
  let state = setup(402);
  clearHands(state);
  const artifact = take(state, 'alice', 'author-artifact-anello-salomone');
  const magic = take(state, 'alice', 'author-magic-venerare');
  const demon = putInvocationFirst(state, card => CARD_DEFINITIONS[card.definitionId].category === 'demon' && CARD_DEFINITIONS[card.definitionId].timing !== 'E');
  state = act(state, 'alice', { type: 'installArtifact', cardId: artifact.instanceId });
  state = act(state, 'alice', { type: 'activateArtifact', cardId: artifact.instanceId });
  assert.equal(state.pendingEffect?.kind, 'artifact-anello-discard');
  state = act(state, 'alice', { type: 'resolveArtifactDiscard', cardId: magic.instanceId });
  assert.equal(state.pendingEffect?.kind, 'artifact-anello-place');
  assert.equal(getView(state, 'alice').pendingEffect?.options.length, 4);
  state = act(state, 'alice', { type: 'resolveArtifactPlace', cardId: demon.instanceId, slot: 2 });
  assert.equal(state.pendingEffect, null);
  assert.equal(state.players[0].piles[2].at(-1)?.instanceId, demon.instanceId);
  assert.ok(state.discard.some(card => card.instanceId === magic.instanceId));
});

test("L'Anello di Salomone activates a revealed Fate instead of placing it in the Circle", () => {
  let state = setup(403);
  clearHands(state);
  const artifact = take(state, 'alice', 'author-artifact-anello-salomone');
  const magic = take(state, 'alice', 'author-magic-venerare');
  const gift = take(state, 'alice', 'author-tribute-014');
  const fate = putInvocationFirst(state, card => card.definitionId === 'author-fate-good-samaritan');
  state = act(state, 'alice', { type: 'installArtifact', cardId: artifact.instanceId });
  state = act(state, 'alice', { type: 'activateArtifact', cardId: artifact.instanceId });
  state = act(state, 'alice', { type: 'resolveArtifactDiscard', cardId: magic.instanceId });
  assert.equal(state.pendingEffect?.kind, 'fate-good-samaritan');
  assert.ok(state.discard.some(card => card.instanceId === fate.instanceId));
  state = act(state, 'alice', { type: 'resolveFateGive', cardId: gift.instanceId, targetId: 'bob' });
  assert.equal(state.pendingEffect, null);
  assert.ok(state.players[1].hand.some(card => card.instanceId === gift.instanceId));
});
function placeDemon(state: GameState, owner: number, suffix: string, slot = 0): CardInstance {
  const id = `author-demon-${suffix}`;
  for (const cards of [state.invocations, state.limbo]) {
    const index = cards.findIndex(card => card.definitionId === id);
    if (index >= 0) { const card = cards.splice(index, 1)[0]; state.players[owner].piles[slot].push(card); return card; }
  }
  throw new Error(id);
}

test('Abadir privately inspects a covered Boss for free and cannot replace it; revealed Boss goes to bottom', () => {
  let state = setup(); clearHands(state);
  const artifact = take(state, 'alice', 'author-artifact-abadir');
  state = act(state, 'alice', { type: 'installArtifact', cardId: artifact.instanceId });
  const boss = state.boss!.id, actions = state.actionsRemaining;
  state = act(state, 'alice', { type: 'activateArtifact', cardId: artifact.instanceId });
  assert.equal(state.actionsRemaining, actions);
  assert.equal(getView(state, 'alice').pendingEffect?.bossPreview?.id, boss);
  assert.equal(getView(state, 'bob').pendingEffect, null);
  assert.ok(!getView(state, 'alice').legalActions.some(action => action.type === 'resolveOptionalEffect' && action.accept));
  state = act(state, 'alice', { type: 'resolveOptionalEffect', accept: false });
  assert.equal(state.boss!.revealed, false);
  delete state.players[0].artifact!.actionUsedTurn;
  state.boss!.revealed = true;
  const next = state.bossDrawPile[0].id;
  state = act(state, 'alice', { type: 'activateArtifact', cardId: artifact.instanceId });
  state = act(state, 'alice', { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.boss!.id, next);
  assert.equal(state.boss!.revealed, true);
  assert.equal(state.bossDrawPile.at(-1)!.id, boss);
});

test("L'unto excludes every player who already has a blocked Demon and blocks the chosen pile", () => {
  let state = setup(); clearHands(state);
  const artifact = take(state, 'alice', 'author-artifact-l-unto');
  const target = placeDemon(state, 0, 'selkie');
  placeDemon(state, 1, 'puka').blocked = true;
  state = act(state, 'alice', { type: 'installArtifact', cardId: artifact.instanceId });
  state = act(state, 'alice', { type: 'activateArtifact', cardId: artifact.instanceId });
  assert.deepEqual(getView(state, 'alice').pendingEffect!.options.map(option => option.cardId), [target.instanceId]);
  state = act(state, 'alice', { type: 'resolveDemonCard', cardId: target.instanceId });
  assert.equal(state.players[0].piles[0][0].blocked, true);
});

test('Succo draws and wakes a chosen pile only when the revealed Tribute is an Element', () => {
  for (const element of [true, false]) {
    let state = setup(); clearHands(state);
    const artifact = take(state, 'alice', 'author-artifact-succo-di-demone');
    const target = placeDemon(state, 1, 'selkie'); target.blocked = true;
    placeDemon(state, 1, 'puka').blocked = true;
    state = act(state, 'alice', { type: 'installArtifact', cardId: artifact.instanceId });
    const index = state.supply.findIndex(card => element ? CARD_DEFINITIONS[card.definitionId].tribute?.kind === 'element' : CARD_DEFINITIONS[card.definitionId].category === 'magic');
    const drawn = state.supply.splice(index, 1)[0]; state.supply.unshift(drawn);
    state = act(state, 'alice', { type: 'activateArtifact', cardId: artifact.instanceId });
    assert.ok(state.players[0].hand.some(card => card.instanceId === drawn.instanceId));
    if (element) {
      assert.equal(state.pendingEffect!.kind, 'artifact-succo-wake');
      state = act(state, 'alice', { type: 'resolveOptionalEffect', accept: true });
      assert.equal(state.pendingEffect!.kind, 'unblock-pile');
      state = act(state, 'alice', { type: 'resolveDemonCard', cardId: state.players[1].piles[0].at(-1)!.instanceId });
      assert.ok(state.players[1].piles[0].every(card => !card.blocked));
    } else { assert.equal(state.pendingEffect, null); assert.ok(state.players[1].piles[0].every(card => card.blocked)); }
  }
});

test('Amuleto excludes opposing Demon block and release targets but allows artifact blocking', () => {
  let state = setup(); clearHands(state);
  const amulet = take(state, 'bob', 'author-artifact-amuleto-protettivo');
  state.players[1].hand.splice(state.players[1].hand.indexOf(amulet), 1); state.players[1].artifact = amulet;
  placeDemon(state, 1, 'selkie');
  const source = placeDemon(state, 0, 'medusa');
  state.pendingEffect = { actorId: 'alice', sourceCardId: source.instanceId, sourceDefinitionId: source.definitionId, kind: 'block-pile' };
  assert.ok(getView(state, 'alice').pendingEffect!.options.every(option => option.cardId === source.instanceId));
  state.pendingEffect.kind = 'tifone-target';
  assert.ok(getView(state, 'alice').pendingEffect!.options.every(option => option.cardId === source.instanceId));
  state.pendingEffect = null;
  const unto = take(state, 'alice', 'author-artifact-l-unto');
  state = act(state, 'alice', { type: 'installArtifact', cardId: unto.instanceId });
  state = act(state, 'alice', { type: 'activateArtifact', cardId: unto.instanceId });
  assert.equal(getView(state, 'alice').pendingEffect!.options.length, 2);
});

test('Specchio cancels an activated artifact, spends its action and discards both cards idempotently', () => {
  let state = setup(); clearHands(state);
  const mirror = take(state, 'bob', 'author-artifact-specchio-nero');
  state.players[1].hand.splice(state.players[1].hand.indexOf(mirror), 1); state.players[1].artifact = mirror;
  const juice = take(state, 'alice', 'author-artifact-succo-di-demone');
  state = act(state, 'alice', { type: 'installArtifact', cardId: juice.instanceId });
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: false });
  const supply = state.supply.length, actions = state.actionsRemaining;
  state = act(state, 'alice', { type: 'activateArtifact', cardId: juice.instanceId });
  assert.equal(state.pendingEffect!.kind, 'artifact-specchio-offer');
  assert.equal(getView(state, 'alice').pendingEffect, null);
  const command = { id: `artifact-${state.version}`, expectedVersion: state.version, action: { type: 'resolveOptionalEffect', accept: true } as GameAction };
  const result = applyCommand(state, 'bob', command, state.lastNow + 1); assert.equal(result.ok, true); state = result.state;
  assert.equal(state.actionsRemaining, actions - 1);
  assert.equal(state.supply.length, supply);
  assert.ok(state.discard.some(card => card.instanceId === juice.instanceId));
  assert.ok(state.discard.some(card => card.instanceId === mirror.instanceId));
  assert.deepEqual(applyCommand(state, 'bob', command, state.lastNow + 1).state, state);
});

test('Specchio decline resumes a Demon action once; acceptance discards it without drawing', () => {
  for (const accept of [true, false]) {
    let state = setup(); clearHands(state);
    const mirror = take(state, 'bob', 'author-artifact-specchio-nero');
    state.players[1].hand.splice(state.players[1].hand.indexOf(mirror), 1); state.players[1].artifact = mirror;
    const medusa = placeDemon(state, 0, 'medusa');
    const index = state.supply.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'magic');
    state.supply.unshift(state.supply.splice(index, 1)[0]);
    const before = state.supply.length;
    state = act(state, 'alice', { type: 'activate', cardId: medusa.instanceId });
    assert.equal(state.pendingEffect!.kind, 'artifact-specchio-offer');
    state = act(state, 'bob', { type: 'resolveOptionalEffect', accept });
    assert.equal(state.supply.length, before - (accept ? 0 : 1));
    assert.equal(state.players[0].piles[0].length, accept ? 0 : 1);
    assert.equal(state.pendingEffect, null);
  }
});
function mirrorForBob(state: GameState): void {
  const mirror = take(state, 'bob', 'author-artifact-specchio-nero');
  state.players[1].hand.splice(state.players[1].hand.indexOf(mirror), 1); state.players[1].artifact = mirror;
}

test('Specchio cancels a Magic before it swaps hands and keeps its action cost', () => {
  let state = setup(); clearHands(state); mirrorForBob(state);
  const magic = take(state, 'alice', 'author-magic-abracadabra');
  const tribute = state.supply.shift()!; state.players[1].hand.push(tribute);
  state = act(state, 'alice', { type: 'playMagic', cardId: magic.instanceId, targetId: 'bob' });
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.actionsRemaining, 1);
  assert.deepEqual(state.players[1].hand.map(card => card.instanceId), [tribute.instanceId]);
  assert.equal(state.players[0].hand.length, 0);
  assert.ok(state.discard.some(card => card.instanceId === magic.instanceId));
});

test('Specchio cancels a Spostastelle, discards it and restarts the circular reaction orbit', () => {
  let state = setup(); clearHands(state); mirrorForBob(state);
  const shift = take(state, 'alice', state.supply.find(card => CARD_DEFINITIONS[card.definitionId].starshifter?.clockwiseSteps)!.definitionId);
  take(state, 'bob', state.supply.find(card => CARD_DEFINITIONS[card.definitionId].starshifter?.clockwiseSteps)!.definitionId);
  state = act(state, 'alice', { type: 'challengeBoss' });
  while (state.challenge?.phase === 'intervention' && state.challenge.window!.actorId !== 'alice') state = act(state, state.challenge.window!.actorId, { type: 'challengePass' });
  const action = getView(state, 'alice').legalActions.find(action => action.type === 'challengeShift' && action.cardId === shift.instanceId && action.mode === 'rotate')!;
  assert.ok(action);
  const orientation = state.boss!.orientation;
  state = act(state, 'alice', action);
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.boss!.orientation, orientation);
  assert.ok(state.discard.some(card => card.instanceId === shift.instanceId));
  assert.equal(state.challenge!.phase, 'intervention');
});

test('Specchio can cancel the wake effect of another Artifact while the challenge proceeds', () => {
  let state = setup(); clearHands(state); mirrorForBob(state);
  const necro = take(state, 'alice', 'author-artifact-necronomicon');
  state = act(state, 'alice', { type: 'installArtifact', cardId: necro.instanceId });
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: false });
  placeDemon(state, 0, 'selkie').blocked = true;
  state = act(state, 'alice', { type: 'challengeBoss' });
  assert.equal(state.pendingEffect!.kind, 'artifact-specchio-offer');
  state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: true });
  assert.equal(state.challenge!.phase, 'preparation');
  assert.equal(state.players[0].piles[0][0].blocked, true);
  assert.equal(state.actionsRemaining, 1);
});

test('Specchio does not react to Fate and Succo allows declining the wake', () => {
  let state = setup(); clearHands(state); mirrorForBob(state);
  const fate = putInvocationFirst(state, card => CARD_DEFINITIONS[card.definitionId].category === 'fate');
  state.pendingEffect = { actorId: 'alice', sourceCardId: fate.instanceId, sourceDefinitionId: fate.definitionId, kind: 'fate-good-samaritan' };
  assert.ok(getView(state, 'alice').legalActions.every(action => action.type !== 'resolveOptionalEffect'));
  state.pendingEffect = null;
  state.pendingEffect = { actorId: 'alice', sourceCardId: 'test', sourceDefinitionId: 'author-artifact-succo-di-demone', kind: 'artifact-succo-wake' };
  state = act(state, 'alice', { type: 'resolveOptionalEffect', accept: false });
  assert.equal(state.pendingEffect, null);
  assert.ok(state.players[1].artifact);
});
test('Specchio cancels Jinn without taking its alternative draw and cancels Demon rotations', () => {
  for (const rotation of [true, false]) {
    let state = setup(); clearHands(state); mirrorForBob(state);
    const source = placeDemon(state, 0, rotation ? 'behemoth' : 'jinn');
    state.pendingEffect = { actorId: 'alice', sourceCardId: source.instanceId, sourceDefinitionId: source.definitionId, kind: rotation ? 'behemoth-rotate' : 'jinn-choice' };
    if (!rotation) {
      const shift = state.supply.find(card => CARD_DEFINITIONS[card.definitionId].starshifter)!;
      state.discard.push(state.supply.splice(state.supply.indexOf(shift), 1)[0]);
    }
    const supply = state.supply.length, orientation = state.boss!.orientation;
    state = act(state, 'alice', rotation ? { type: 'resolveDemonRotation', steps: 1 } : { type: 'resolveOptionalEffect', accept: true });
    assert.equal(state.pendingEffect!.kind, 'artifact-specchio-offer');
    state = act(state, 'bob', { type: 'resolveOptionalEffect', accept: true });
    assert.equal(state.supply.length, supply);
    assert.equal(state.boss!.orientation, orientation);
    assert.equal(state.pendingEffect, null);
    assert.ok(state.discard.some(card => card.instanceId === source.instanceId));
  }
});

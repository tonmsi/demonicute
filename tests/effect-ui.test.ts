import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, getView, applyCommand, type GameState } from '../src/engine/index.js';
import type { RoomView } from '../src/shared/protocol.js';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';
import { pendingEffectPanel } from '../src/client/effect-ui.js';
import { findPayment } from '../src/engine/payments.js';

function room(state: GameState, viewerId: string): RoomView {
  return { roomId: 'render-effect', code: 'CHOICE', name: 'Verifica scelta', capacity: 2, isPrivate: true,
    hostId: 'alice', viewerId, seats: [], phase: 'playing', paused: false, presentationUntil: 0,
    serverNow: 0, revision: state.version, presetId: 'author-playtest', gameNow: 0, inputReady: true,
    game: getView(state, viewerId) };
}

test('a real Jakalope search renders original cards and legal choices only for its owner', () => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 57, { preset: 'author-playtest' });
  let card = state.limbo.find(card => card.definitionId === 'author-demon-jakalope');
  if (!card) {
    const index = state.invocations.findIndex(candidate => candidate.definitionId === 'author-demon-jakalope');
    assert.notEqual(index, -1);
    [state.limbo[0], state.invocations[index]] = [state.invocations[index], state.limbo[0]];
    card = state.limbo[0];
  }
  const player = state.players[0];
  state.supply.push(...player.hand.splice(0));
  const payment = findPayment(state.supply, CARD_DEFINITIONS[card.definitionId]);
  assert.ok(payment);
  for (const instanceId of payment) {
    const index = state.supply.findIndex(candidate => candidate.instanceId === instanceId);
    player.hand.push(...state.supply.splice(index, 1));
  }
  const summon = getView(state, 'alice').legalActions.find(action => action.type === 'summon' && action.cardId === card.instanceId);
  assert.ok(summon);
  const result = applyCommand(state, 'alice', { id: 'search-ui', expectedVersion: state.version, action: summon }, 1);
  assert.equal(result.ok, true, result.error);
  const owner = room(result.state, 'alice');
  assert.ok(owner.game?.pendingEffect?.options.length);
  const markup = pendingEffectPanel(owner, '');
  assert.match(markup, /JAKALOPE · scegli una carta/);
  assert.doesNotMatch(markup, /TEST|FIXTURE| disabled/);
  for (const option of owner.game.pendingEffect.options) {
    assert.ok(markup.includes(`data-effect-choice="${option.definitionId}"`));
    assert.ok(markup.includes(`src="${CARD_DEFINITIONS[option.definitionId].imagePath}"`));
    const index = owner.game.legalActions.findIndex(action => action.type === 'resolveEffect' && action.definitionId === option.definitionId);
    assert.ok(markup.includes(`data-command-index="${index}"`));
  }
  assert.match(pendingEffectPanel(owner, 'Attendi il movimento.'), /disabled/);
  assert.equal(pendingEffectPanel(room(result.state, 'bob'), ''), '');
  assert.equal(pendingEffectPanel({ ...owner, viewerId: 'bob' }, ''), '');
});

test('Huli labels its two private action steps as discard and recovery', () => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 91, { preset: 'author-playtest' });
  const huliIndex = state.invocations.findIndex(card => card.definitionId === 'author-demon-huli');
  assert.notEqual(huliIndex, -1);
  state.players[0].piles[0].push(...state.invocations.splice(huliIndex, 1));
  const shifterIndex = state.supply.findIndex(card => card.definitionId === 'author-tribute-055');
  assert.notEqual(shifterIndex, -1);
  state.discard.push(...state.supply.splice(shifterIndex, 1));
  const huli = state.players[0].piles[0][0];
  const activate = getView(state, 'alice').legalActions.find(action => action.type === 'activate' && action.cardId === huli.instanceId);
  assert.ok(activate);
  const first = applyCommand(state, 'alice', { id: 'huli-ui-1', expectedVersion: state.version, action: activate }, 1);
  assert.equal(first.ok, true, first.error);
  const discardMarkup = pendingEffectPanel(room(first.state, 'alice'), '');
  assert.match(discardMarkup, /Abilità Azione/);
  assert.match(discardMarkup, /scegli una carta da scartare/);
  assert.match(discardMarkup, />Scarta /);
  assert.equal(pendingEffectPanel(room(first.state, 'bob'), ''), '');
  const discard = getView(first.state, 'alice').legalActions[0];
  const second = applyCommand(first.state, 'alice', { id: 'huli-ui-2', expectedVersion: first.state.version, action: discard }, 2);
  assert.equal(second.ok, true, second.error);
  const recoveryMarkup = pendingEffectPanel(room(second.state, 'alice'), '');
  assert.match(recoveryMarkup, /scegli uno Spostastelle/);
  assert.match(recoveryMarkup, />Recupera Spostastella/);
});

test('Echidna renders the Circle choice before the level-1 Demon choice', () => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 617, { preset: 'author-playtest' });
  const take = (definitionId: string) => {
    const index = state.invocations.findIndex(card => card.definitionId === definitionId);
    assert.notEqual(index, -1);
    return state.invocations.splice(index, 1)[0];
  };
  const echidna = take('author-demon-echidna');
  const kappa = take('author-demon-kappa');
  state.players[0].piles[0].push(echidna);
  state.players[0].piles[1].push(kappa, take('author-demon-moloch'));
  state.pendingEffect = { actorId: 'alice', sourceCardId: echidna.instanceId, sourceDefinitionId: echidna.definitionId, kind: 'echidna-pile', selectedSlots: [] };

  const pileMarkup = pendingEffectPanel(room(state, 'alice'), '');
  assert.match(pileMarkup, /ECHIDNA · scegli una Pila/);
  assert.match(pileMarkup, />Pila 2<\/button>/);
  assert.doesNotMatch(pileMarkup, /Porta in cima/);
  assert.equal(pendingEffectPanel(room(state, 'bob'), ''), '');

  state.pendingEffect = { ...state.pendingEffect, kind: 'echidna-demon', targetIndex: 1 };
  const demonMarkup = pendingEffectPanel(room(state, 'alice'), '');
  assert.match(demonMarkup, /ECHIDNA · scegli un Demone LV1/);
  assert.match(demonMarkup, />Porta in cima KAPPA<\/button>/);
  assert.match(demonMarkup, /Tua Pila 2/);
});

test('Belleth presents the opposing inactive Demon and exact source and destination Piles only to its owner', () => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 92, { preset: 'author-playtest' });
  const take = (definitionId: string) => {
    const index = state.invocations.findIndex(card => card.definitionId === definitionId);
    assert.notEqual(index, -1);
    return state.invocations.splice(index, 1)[0];
  };
  state.players[0].piles[0].push(take('author-demon-basan'), take('author-demon-belleth'));
  state.players[1].piles[1].push(take('author-demon-selkie'), take('author-demon-puka'));
  const belleth = state.players[0].piles[0].at(-1)!;
  const activate = getView(state, 'alice').legalActions.find(action => action.type === 'activate' && action.cardId === belleth.instanceId)!;
  const result = applyCommand(state, 'alice', { id: 'belleth-ui', expectedVersion: state.version, action: activate }, 1);
  assert.equal(result.ok, true, result.error);
  const owner = room(result.state, 'alice');
  const markup = pendingEffectPanel(owner, '');
  assert.match(markup, /BELETH · scegli il Demone non attivo/);
  assert.match(markup, /Da Bob, Slot 2 → tuo Slot 1/);
  assert.match(markup, />Sposta SELKIE/);
  assert.equal(pendingEffectPanel(room(result.state, 'bob'), ''), '');
});

test('optional author effects render resumable yes/no controls only for their owner', () => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 93, { preset: 'author-playtest' });
  const index = state.invocations.findIndex(card => card.definitionId === 'author-demon-orias');
  assert.notEqual(index, -1);
  const orias = state.invocations.splice(index, 1)[0];
  state.players[0].piles[0].push(orias);
  state.pendingEffect = { actorId: 'alice', sourceCardId: orias.instanceId, sourceDefinitionId: orias.definitionId, kind: 'orias-draw' };
  const owner = room(state, 'alice');
  const markup = pendingEffectPanel(owner, '');
  assert.match(markup, /Pescare una carta per effetto di ORIAS\?/);
  assert.match(markup, /data-effect-accept="yes"/);
  assert.match(markup, /data-effect-accept="no"/);
  assert.match(markup, />Sì<\/button>/);
  assert.match(markup, />No<\/button>/);
  assert.equal(pendingEffectPanel(room(state, 'bob'), ''), '');
});

test('1,2,3... Stella! renders its private nested reaction with yes/no controls', () => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 96, { preset: 'author-playtest' });
  const magicIndex = state.supply.findIndex(card => card.definitionId === 'author-magic-stella');
  const magic = state.supply.splice(magicIndex, 1)[0];
  const adjustedShifterIndex = state.supply.findIndex(card => card.definitionId === 'author-tribute-055');
  const shifter = state.supply.splice(adjustedShifterIndex, 1)[0];
  state.players[1].hand.push(magic);
  state.discard.push(shifter);
  state.pendingEffect = { actorId: 'bob', sourceCardId: magic.instanceId, sourceDefinitionId: magic.definitionId, kind: 'magic-stella-offer', targetCardId: shifter.instanceId };
  const markup = pendingEffectPanel(room(state, 'bob'), '');
  assert.match(markup, /reazione a Spostastelle/);
  assert.match(markup, /Vuoi annullare .*attivazione/);
  assert.match(markup, /data-effect-accept="yes"/);
  assert.match(markup, /data-effect-accept="no"/);
  assert.equal(pendingEffectPanel(room(state, 'alice'), ''), '');
});

test('Anemos renders the Magist target choice only to its owner', () => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 97, { preset: 'author-playtest' });
  const index = state.invocations.findIndex(card => card.definitionId === 'author-demon-anemos');
  const anemos = state.invocations.splice(index, 1)[0];
  state.pendingEffect = { actorId: 'alice', sourceCardId: anemos.instanceId, sourceDefinitionId: anemos.definitionId, kind: 'anemos-target' };
  const markup = pendingEffectPanel(room(state, 'alice'), '');
  assert.match(markup, /ANEMOS · scegli un Magista/);
  assert.match(markup, /data-effect-target="bob"/);
  assert.match(markup, />Bob<\/button>/);
  assert.equal(pendingEffectPanel(room(state, 'bob'), ''), '');
});

test('Pranayama renders a private yes/no prompt followed by the two visible choices', () => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 95, { preset: 'author-playtest' });
  for (const player of state.players) state.supply.push(...player.hand.splice(0));
  const index = state.supply.findIndex(card => card.definitionId === 'author-magic-pranayama');
  const magic = state.supply.splice(index, 1)[0];
  state.players[1].hand.push(magic);
  let result = applyCommand(state, 'alice', { id: 'pranayama-ui-1', expectedVersion: state.version, action: { type: 'draw' } }, 1);
  assert.equal(result.ok, true, result.error);
  let markup = pendingEffectPanel(room(result.state, 'bob'), '');
  assert.match(markup, /Vuoi attivare Pranayama sulla pescata di Alice/);
  assert.match(markup, /data-effect-accept="yes"/);
  assert.equal(pendingEffectPanel(room(result.state, 'alice'), ''), '');
  result = applyCommand(result.state, 'bob', { id: 'pranayama-ui-2', expectedVersion: result.state.version, action: { type: 'resolveOptionalEffect', accept: true } }, 2);
  assert.equal(result.ok, true, result.error);
  const owner = room(result.state, 'bob');
  markup = pendingEffectPanel(owner, '');
  assert.match(markup, /scegli una delle prime due carte/);
  assert.equal(owner.game?.pendingEffect?.options.length, 2);
  assert.equal((markup.match(/>Tieni /g) ?? []).length, 2);
  assert.equal(pendingEffectPanel(room(result.state, 'alice'), ''), '');
});

test('Fate choices render private card, recipient, and active-Demon commands', () => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 94, { preset: 'author-playtest' });
  const fate = state.invocations.find(card => card.definitionId === 'author-fate-good-samaritan')!;
  state.pendingEffect = { actorId: 'alice', sourceCardId: fate.instanceId, sourceDefinitionId: fate.definitionId, kind: 'fate-good-samaritan', targetIndex: 0 };
  let owner = room(state, 'alice');
  let markup = pendingEffectPanel(owner, '');
  assert.match(markup, /Fato · Imprevisto/);
  assert.match(markup, /A Bob/);
  assert.match(markup, />Dai /);
  assert.equal(pendingEffectPanel(room(state, 'bob'), ''), '');

  const demonIndex = state.invocations.findIndex(card => CARD_DEFINITIONS[card.definitionId].category === 'demon');
  state.players[0].piles[0].push(...state.invocations.splice(demonIndex, 1));
  const inquisition = state.invocations.find(card => card.definitionId === 'author-fate-holy-inquisition')!;
  state.pendingEffect = { actorId: 'alice', sourceCardId: inquisition.instanceId, sourceDefinitionId: inquisition.definitionId, kind: 'fate-holy-inquisition', targetIndex: 0 };
  owner = room(state, 'alice');
  markup = pendingEffectPanel(owner, '');
  assert.match(markup, /scegli un Demone attivo/);
  assert.match(markup, />Rimetti /);
});


test('mandatory hand overflow renders discard commands only to the hand owner', () => {
  let state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 808, { preset: 'author-playtest' });
  state.players[0].hand.push(state.supply.shift()!);
  const result = applyCommand(state, 'alice', { id: 'overflow-draw', expectedVersion: state.version, action: { type: 'draw' } }, state.lastNow + 1);
  assert.equal(result.ok, true);
  state = result.state;
  const markup = pendingEffectPanel(room(state, 'alice'), '');
  assert.match(markup, /Limite mano/);
  assert.match(markup, /Scarta/);
  assert.match(markup, /data-command-index="0"/);
  assert.equal(pendingEffectPanel(room(state, 'bob'), ''), '');
  assert.equal(state.players[0].hand.length, 7);
});


test('forced entry defaults to an empty Slot while allowing explicit occupied and full Slots', () => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 910, { preset: 'author-playtest' });
  const card = state.invocations.find(card => card.definitionId === 'author-demon-vodnik')!;
  state.invocations.splice(state.invocations.indexOf(card), 1);
  state.limbo.push(card);
  state.players[0].piles[0].push(...state.invocations.splice(0, 3));
  state.pendingEffect = { actorId: 'alice', sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'forced-entry-place', targetCardId: card.instanceId };
  const markup = pendingEffectPanel(room(state, 'alice'), '');
  assert.match(markup, /value="1" selected/);
  assert.match(markup, /Metti nello Slot 2/);
  const selected = pendingEffectPanel(room(state, 'alice'), '', 0);
  assert.match(selected, /value="0" selected/);
  assert.match(selected, /Metti nello Slot 1/);
  for (const pile of state.players[0].piles.slice(1)) pile.push(...state.invocations.splice(0, 3));
  assert.match(pendingEffectPanel(room(state, 'alice'), ''), /value="0" selected/);
  assert.equal(pendingEffectPanel(room(state, 'bob'), ''), '');
});

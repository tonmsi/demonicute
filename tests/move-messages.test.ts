import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, applyCommand, getView } from '../src/engine/index.js';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';
import { moveEventText, moveMessages } from '../src/client/move-messages.js';
import { planMove, phaseDurations } from '../src/client/move-presentation.js';

function summon(paid: boolean) {
  const state = createGame([{ id: 'bot', name: 'Bot 1', kind: 'bot', difficulty: 'easy' }, { id: 'human', name: 'Alice', kind: 'human' }], 42);
  // Technical cards exercise a real validated command, including the public payment event.
  state.limbo[0].definitionId = paid ? 'fixture-passive' : 'fixture-none';
  state.players[0].hand.forEach(card => { card.definitionId = 'fixture-resource'; });
  const action = getView(state, 'bot').legalActions.find(action => action.type === 'summon' && action.cardId === state.limbo[0].instanceId && action.slot === 2);
  assert.ok(action && action.type === 'summon');
  const result = applyCommand(state, 'bot', { id: 'narrated-summon', expectedVersion: state.version, action }, 1);
  assert.ok(result.ok, result.error);
  const before = getView(state, 'observer'), after = getView(result.state, 'observer');
  return { state, action, result, before, after, plan: planMove(before, after) };
}

test('evocazione: due frasi con pagamento pubblico esatto, nome e Slot numerato da uno', () => {
  const { state, action, after, plan } = summon(true);
  const messages = moveMessages(plan, after);
  assert.equal(messages.intention, 'Bot 1 sceglie «Fixture P · Passiva» dal Limbo.');
  assert.match(messages.execution, /^Bot 1 scarta /);
  assert.match(messages.execution, /ed evoca «Fixture P · Passiva» nello Slot 3\./);
  const expectedNames = state.players[0].hand.filter(card => action.paymentIds.includes(card.instanceId)).map(card => CARD_DEFINITIONS[card.definitionId].name);
  assert.equal(messages.execution.split('«Risorsa fixture · 1»').length - 1, 1);
  assert.ok(messages.execution.includes(`${expectedNames.length} × «Risorsa fixture · 1»`));
  assert.ok(!messages.intention.includes('scarta'));
});

test('gli eventi di evocazione pubblicano solo le carte pagate, mai la mano residua o ID privati', () => {
  const { state, action, after, plan } = summon(true);
  const event = after.events.find(event => event.type === 'summon')!;
  assert.deepEqual(event.data?.paymentDefinitionIds, Array(action.paymentIds.length).fill('fixture-resource'));
  const encoded = JSON.stringify(event.data);
  for (const player of state.players) for (const card of player.hand) if (!action.paymentIds.includes(card.instanceId)) assert.ok(!encoded.includes(card.instanceId));
  assert.deepEqual(event.data?.paymentInstanceIds, action.paymentIds);
  for (const id of action.paymentIds) {
    const move = plan.moves.find(move => move.card?.instanceId === id);
    assert.equal(move?.from.kind, 'hand'); assert.equal(move?.from.playerId, 'bot');
    assert.equal(move?.to.kind, 'discard');
  }
  assert.equal(after.players[0].hand, undefined);
  assert.ok(!JSON.stringify(moveMessages(plan, after)).includes('undefined'));
});

test('evocazione gratuita non inventa scarti e i pagamenti non vengono confusi con altri scarti da effetti', () => {
  const free = summon(false);
  assert.equal(moveMessages(free.plan, free.after).execution, 'Bot 1 evoca «Fixture N · Nessun effetto» nello Slot 3.');
  const paid = summon(true);
  paid.plan.moves.push({ from: { kind: 'hand', playerId: 'human' }, to: { kind: 'discard' }, card: { instanceId: 'unrelated', definitionId: 'fixture-action' }, count: 1, covered: false });
  assert.ok(!moveMessages(paid.plan, paid.after).execution.includes('Fixture A'));
});

test('Famiglio e pagamento con carte conservano entrambi il loro significato', () => {
  const { plan, after } = summon(true);
  plan.events.find(event => event.type === 'summon')!.data!.familiarDefinitionId = 'fixture-none';
  assert.match(moveMessages(plan, after).execution, /Usa il Famiglio «Fixture N · Nessun effetto»\./);
});

test('la pescata avversaria descrive il conteggio senza nomi di carte nascoste', () => {
  const state = createGame([{ id: 'bot', name: 'Bot 1', kind: 'bot' }, { id: 'human', name: 'Alice', kind: 'human' }], 42);
  const result = applyCommand(state, 'bot', { id: 'draw', expectedVersion: state.version, action: { type: 'draw' } }, 1);
  assert.ok(result.ok);
  const after = getView(result.state, 'observer');
  const messages = moveMessages(planMove(getView(state, 'observer'), after), after);
  assert.equal(messages.execution, 'Bot 1 pesca 1 carta.');
  assert.equal(messages.intention, messages.execution);
});

test('una pescata fallita conserva il messaggio del motore', () => {
  const { after, plan } = summon(false);
  plan.moves = [];
  plan.events = [{ ...plan.events[0], type: 'draw', text: 'Bot 1 non può pescare.' }];
  assert.equal(moveMessages(plan, after).execution, 'Bot 1 non può pescare.');
});

test('quando una scelta chiude la sfida il messaggio indica chi ha vinto e la Gemma', () => {
  const { after, plan } = summon(false);
  const event = plan.events[0];
  plan.events = [
    { ...event, type: 'challengeReady', text: 'Preparazione pronta.' },
    { ...event, type: 'challengeOutcome', text: 'L’attaccante vince.', data: { outcome: 'attacker-wins', winnerId: 'human' } },
    { ...event, type: 'bossGemAwarded', text: 'Ottenuta 1 Gemma.' },
  ];
  assert.deepEqual(moveMessages(plan, after), {
    intention: 'Alice vince la sfida. Ottiene 1 Gemma.', execution: 'Alice vince la sfida. Ottiene 1 Gemma.',
  });
});

test('una sconfitta contro il Boss mostra l’esito anche quando il vincitore non è un Magista', () => {
  const { after, plan } = summon(false);
  const event = plan.events[0];
  plan.events = [
    { ...event, type: 'challengeReady', text: 'Preparazione pronta.' },
    { ...event, type: 'challengeCounted', data: { bossCount: { final: 7 } } },
    { ...event, type: 'challengeOutcome', data: { outcome: 'defender-wins', loserId: 'bot' } },
  ];
  assert.equal(moveMessages(plan, after).execution, 'Il Boss batte Bot 1.');
});

test('cronologia: scadenza, passaggio e preparazione identificano il Magista', () => {
  const { after, plan } = summon(false);
  const event = plan.events[0];
  const window = { ...event, type: 'challengeWindow', data: { expiresAt: event.timestamp + 30_000 } };
  assert.equal(moveEventText(window, after), 'Bot 1 ha 30 secondi per rispondere.');
  assert.equal(moveEventText({ ...event, type: 'challengeWindowExpired' }, after), 'Tempo scaduto per Bot 1.');
  assert.equal(moveEventText({ ...event, type: 'challengePassed' }, after), 'Bot 1 passa la priorità.');
  assert.equal(moveEventText({ ...event, type: 'challengeCommitted' }, after), 'Bot 1 conferma una scelta coperta.');
});

test('tempi di lettura: messaggi lunghi ricevono più tempo, rimanendo entro il limite server', () => {
  const long = { intention: 'Bot 1 decide di evocare un Demone.', execution: Array(70).fill('carta').join(' ') };
  for (const pace of ['normal', 'guided'] as const) {
    const times = phaseDurations(pace, long);
    assert.ok(times.result > phaseDurations(pace).result);
    assert.ok(Object.values(times).reduce((a, b) => a + b, 0) < 15000);
  }
  assert.ok(phaseDurations('normal').actor + phaseDurations('normal').selection >= 1500);
});

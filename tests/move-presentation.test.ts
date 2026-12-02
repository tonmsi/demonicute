import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, applyCommand, getView } from '../src/engine/index.js';
import { MovePresenter, planMove, phaseDurations, type PresentationFrame } from '../src/client/move-presentation.js';
import type { GameView } from '../src/shared/game.js';

const setup = () => createGame([{ id: 'a', name: 'Alice', kind: 'human' }, { id: 'b', name: 'Bot', kind: 'bot', difficulty: 'easy' }], 42);
function harness() {
  const jobs = new Map<number, () => void>(); let counter = 0;
  const frames: PresentationFrame[] = [], completed: number[] = [];
  const presenter = new MovePresenter({ frame: frame => frames.push(frame), complete: version => completed.push(version), pace: () => 'normal',
    schedule: fn => { jobs.set(++counter, fn); return counter; }, cancel: id => { jobs.delete(id as number); } });
  const tick = () => { const [id, callback] = jobs.entries().next().value!; jobs.delete(id); callback(); };
  return { presenter, frames, completed, tick, jobs };
}
function next(game: GameView): GameView { const copy = structuredClone(game); copy.version++; return copy; }

test('pesca: i metadati del movimento non espongono carta, ID o ordine del mazzo', () => {
  const state = setup();
  const actorId = state.currentPlayerId;
  const result = applyCommand(state, actorId, { id: 'draw', expectedVersion: state.version, action: { type: 'draw' } }, 1);
  assert.ok(result.ok, result.error);
  for (const viewer of ['observer', actorId]) {
    const plan = planMove(getView(state, viewer), getView(result.state, viewer));
    const move = plan.moves.find(move => move.to.kind === 'hand');
    assert.ok(move); assert.equal(move.covered, true); assert.equal(move.card, undefined); assert.equal(move.count, 1);
    assert.equal(move.from.kind, 'supply'); assert.equal(plan.actorId, actorId);
    for (const card of state.supply) assert.ok(!JSON.stringify(plan).includes(card.instanceId));
  }
});

test('evocazione e pagamento sono un piano unico con origine e Pila esatte', () => {
  const state = setup(), actor = state.currentPlayerId;
  const before = getView(state, actor), after = next(before);
  const demon = after.limbo.shift()!, payment = after.players.find(player => player.id === actor)!.hand!.shift()!;
  after.discard.push(payment); after.players.find(player => player.id === actor)!.piles[2].push(demon);
  after.players.find(player => player.id === actor)!.handCount--;
  after.events.push({ id: 'summon-test', version: after.version, type: 'summon', actorId: actor, text: 'evocazione', timestamp: 1 });
  const plan = planMove(before, after);
  assert.equal(plan.label, 'Evocazione'); assert.equal(plan.moves.length, 2);
  assert.deepEqual(plan.moves.find(move => move.card?.instanceId === demon.instanceId)?.to, { kind: 'pile', playerId: actor, slot: 2 });
  assert.equal(plan.moves.find(move => move.card?.instanceId === payment.instanceId)?.to.kind, 'discard');
});

test('spostamenti, blocco, Gemme e Boss usano dati osservati, non il testo narrativo', () => {
  const before = getView(setup(), 'observer'), after = next(before);
  const card = before.limbo[0]; before.players[0].piles[0] = [card]; before.limbo.shift();
  after.limbo = structuredClone(before.limbo); after.players[0].piles[0] = [];
  after.players[1].piles[3] = [{ ...card, blocked: true }]; after.players[1].gems.push('gem');
  after.events.push({ id: 'opaque', type: 'anything', text: 'Testo arbitrario senza nomi o destinazioni', actorId: before.players[0].id, version: after.version, timestamp: 1 });
  const plan = planMove(before, after);
  assert.equal(plan.moves[0].from.slot, 0); assert.equal(plan.moves[0].to.slot, 3);
  assert.ok(plan.changedPlayers.includes(before.players[1].id));
  const blocked = next(after); blocked.players[1].piles[3][0].blocked = false;
  assert.ok(planMove(after, blocked).targets.some(zone => zone.playerId === before.players[1].id && zone.slot === 3));
});

test('non inventa l’origine di uno scarto prima nascosto, né una mossa per una mano che torna privata', () => {
  const before = getView(setup(), 'observer'), after = next(before);
  after.discard.push({ instanceId: 'public-only-after', definitionId: 'fixture-entry' });
  const move = planMove(before, after).moves[0]; assert.equal(move.from.kind, 'unknown');
  before.players[0].revealedHand = [{ instanceId: 'shown', definitionId: 'fixture-entry' }];
  after.discard = []; after.players[0].revealedHand = [];
  assert.equal(planMove(before, after).moves.length, 0);
});

test('una pescata di un altro Magista non attribuisce al mazzo un’acquisizione di origine ignota', () => {
  const before = getView(setup(), 'observer'), after = next(before);
  after.players[0].handCount++; after.players[1].handCount++; after.supplyCount--;
  after.events.push({ id: 'other-draw', type: 'draw', text: 'pesca', actorId: after.players[1].id, version: after.version, timestamp: 1 });
  const plan = planMove(before, after);
  assert.equal(plan.moves.find(move => move.to.playerId === after.players[0].id)?.from.kind, 'unknown');
  assert.equal(plan.moves.find(move => move.to.playerId === after.players[1].id)?.from.kind, 'supply');
});

test('sequenza: vecchio tavolo fino all’arrivo, conferma soltanto dopo il risultato', () => {
  const h = harness(), before = getView(setup(), 'observer'), after = next(before);
  h.presenter.receive(before); assert.deepEqual(h.completed, [before.version]);
  h.presenter.receive(after); assert.equal(h.frames.at(-1)!.phase, 'actor');
  for (const phase of ['selection', 'movement']) { h.tick(); assert.equal(h.frames.at(-1)!.phase, phase); assert.equal(h.frames.at(-1)!.game.version, before.version); }
  assert.deepEqual(h.completed, [before.version]);
  h.tick(); assert.equal(h.frames.at(-1)!.phase, 'result'); assert.equal(h.frames.at(-1)!.game.version, after.version);
  assert.equal(h.presenter.busy, true); assert.deepEqual(h.completed, [before.version]);
  h.tick(); assert.equal(h.presenter.busy, false); assert.deepEqual(h.completed, [before.version, after.version]);
});

test('viste duplicate e aggiornamenti della stessa versione non anticipano o riavviano la sequenza', () => {
  const h = harness(), before = getView(setup(), 'observer'), after = next(before);
  h.presenter.receive(before); h.presenter.receive(after); h.tick();
  h.presenter.receive(structuredClone(after));
  assert.equal(h.frames.at(-1)!.phase, 'selection'); assert.equal(h.frames.at(-1)!.game.version, before.version);
  assert.equal(h.jobs.size, 1); h.tick(); h.tick(); h.tick();
  h.presenter.receive(after); assert.deepEqual(h.completed, [before.version, after.version]); assert.equal(h.jobs.size, 0);
  h.presenter.receive(before); assert.equal(h.frames.at(-1)!.game.version, after.version);
});

test('le versioni accodate restano ordinate e vengono confermate una volta ciascuna', () => {
  const h = harness(), a = getView(setup(), 'observer'), b = next(a), c = next(b);
  h.presenter.receive(a); h.presenter.receive(b); h.presenter.receive(c); h.presenter.receive(structuredClone(c));
  for (let i = 0; i < 8; i++) h.tick();
  assert.deepEqual(h.completed, [a.version, b.version, c.version]); assert.equal(h.frames.at(-1)!.game.version, c.version);
});

test('uscita e riconnessione cancellano le attese; il rientro non riproduce la cronologia', () => {
  const h = harness(), a = getView(setup(), 'observer'), b = next(a);
  h.presenter.receive(a); h.presenter.receive(b); h.tick(); h.presenter.reset();
  assert.equal(h.jobs.size, 0); assert.equal(h.presenter.busy, false); assert.deepEqual(h.completed, [a.version]);
  h.presenter.receive(b); assert.equal(h.frames.at(-1)!.phase, null); assert.deepEqual(h.completed, [a.version, b.version]);
});

test('il ritmo ha tempi limitati per consentire il completamento entro la scadenza di sincronizzazione', () => {
  for (const pace of ['fast', 'normal', 'guided'] as const) {
    const total = Object.values(phaseDurations(pace)).reduce((a, b) => a + b, 0);
    assert.ok(total > 0 && total < 15000);
  }
});

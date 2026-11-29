import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGame, applyCommand, getView, advanceTime, type GameState } from '../src/engine/index.js';
import { ALE_BETA_CARDS, ALE_BETA_DEMON_IDS, ALE_BETA_BOSSES } from '../src/content/ale-beta.js';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';
import { chooseAction } from '../src/bots/index.js';
import { bossSideIndex } from '../src/shared/boss.js';
import type { GameAction, CardInstance } from '../src/shared/game.js';
import { validateOptions } from '../src/server/room.js';
import { countPlayerStars } from '../src/engine/challenges.js';

const players = [{ id: 'a', name: 'Ale', kind: 'human' as const }, { id: 'b', name: 'Tom', kind: 'human' as const }, { id: 'c', name: 'Terzo', kind: 'human' as const }];
const setup = () => createGame(players, 42, { preset: 'ale-beta', maxActions: 1000 });
function command(state: GameState, action: GameAction, actorId = state.currentPlayerId): GameState {
  const result = applyCommand(state, actorId, { id: `cmd-${state.version}`, expectedVersion: state.version, action }, state.lastNow + 1);
  assert.equal(result.ok, true, result.error); return result.state;
}
function card(slug: string, id = slug): CardInstance { return { instanceId: id, definitionId: `ale-${slug}` }; }
function entry(slug: string): GameState {
  const state = setup(); state.limbo = [card(slug)]; state.players[0].hand = [{ instanceId: 'jolly', definitionId: 'author-tribute-37' }];
  state.pendingEffect = null; state.effectQueue = [];
  state.players.slice(1).forEach(p => { p.hand = []; });
  // A source-accurate high-value payment assembled from the actual Tributo deck.
  state.players[0].hand = Array.from({ length: 4 }, (_, i) => ({ instanceId: `pay-${i}`, definitionId: Object.values(CARD_DEFINITIONS).find(d => d.tribute?.kind === 'element' && d.element === 'Etere' && (d.resourceValue ?? 0) >= 3)!.id }));
  const legal = getView(state, 'a').legalActions.find(a => a.type === 'summon' && !a.useFamiliar)!;
  assert.ok(legal, `summon ${slug}`); return command(state, legal);
}
function choose(state: GameState, id?: string): GameState { const actor = state.pendingEffect!.actorId; const actions = getView(state, actor).legalActions; const action = id ? actions.find(a => a.type === 'aleChoose' && a.choiceId === id) : actions[0]; assert.ok(action); return command(state, action, actor); }

test('Ale_beta isolates its 65 illustrated definitions, 60 invocation identities and 10 Bosses', () => {
  assert.equal(ALE_BETA_CARDS.length, 65); assert.equal(ALE_BETA_DEMON_IDS.length, 60); assert.equal(ALE_BETA_BOSSES.length, 10);
  assert.equal(new Set(ALE_BETA_CARDS.map(c => c.id)).size, 65);
  for (const c of ALE_BETA_CARDS) assert.ok(existsSync(`src/client/public${c.imagePath}`), c.id);
  const state = setup();
  assert.equal(state.players.every(p => p.familiar && CARD_DEFINITIONS[p.familiar.definitionId].element === p.element), true);
  assert.equal(state.players.reduce((n, p) => n + p.hand.length, 0) + state.supply.length, 73);
  assert.equal([...state.limbo, ...state.invocations].filter(c => CARD_DEFINITIONS[c.definitionId].category === 'demon').length, 60 * 16);
  assert.ok([...state.limbo, ...state.invocations].filter(c => CARD_DEFINITIONS[c.definitionId].category === 'demon').every(c => c.definitionId.startsWith('ale-')));
  const tom = createGame(players, 42, { preset: 'author-playtest' });
  assert.equal(tom.players.some(p => p.familiar), false); assert.equal(tom.limbo.some(c => c.definitionId.startsWith('ale-')), false);
  assert.equal(validateOptions({ capacity: 2, bots: ['medium'], presetId: 'ale-beta' }).presetId, 'ale-beta');
  assert.deepEqual(setup(), state);
});
test('source PDF and extracted card faces have stable provenance', () => {
  const manifest = JSON.parse(readFileSync('docs/sources/ale-beta-assets-2026-11-15.json', 'utf8'));
  const hash = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');
  assert.equal(hash(`docs/sources/${manifest.source}`), manifest.sha256);
  assert.equal(hash(`docs/sources/${manifest.attachment.source}`),manifest.attachment.sha256);
  for (const asset of manifest.assets) assert.equal(hash(`src/client/public${asset.imagePath}`), asset.sha256);
});
test('all five printed Boss sides retain their elemental associations across rotations', () => {
  for (const boss of ALE_BETA_BOSSES) for (let i = 0; i < 5; i++) {
    const element = i ? boss.sides[i].secondaryElements[0] : boss.element;
    assert.equal(bossSideIndex(boss, element, 0), i);
    assert.equal(bossSideIndex(boss, element, 1), (i + 4) % 5);
  }
});
test('familiar payment supplies three energy, sleeps persistently, and rejects reuse', () => {
  let state = setup(); state.players[0].familiar = card('ondina', 'familiar'); state.players[0].hand = []; state.limbo = [card('selkie')];
  state.pendingEffect = null; state.effectQueue = []; state.players.slice(1).forEach(p => { p.hand = []; });
  const action = getView(state, 'a').legalActions.find(a => a.type === 'summon' && a.useFamiliar)!;
  assert.ok(action); state = command(state, action); assert.equal(state.players[0].familiar!.blocked, true);
  while (state.pendingEffect) state = choose(state);
  const rejected=applyCommand(state,'a',{id:'reuse-familiar',expectedVersion:state.version,action:{type:'summon',cardId:state.limbo[0].instanceId,slot:1,paymentIds:[],useFamiliar:true}},state.lastNow+1);
  assert.equal(rejected.ok,false); assert.equal(rejected.state,state);
  state = command(state, { type: 'endTurn' }); assert.equal(state.players[0].familiar!.blocked, true);
});
test('Ale Kukegen draws two and privately chooses a discard; replay is idempotent', () => {
  let state = entry('kukegen'); assert.equal(state.pendingEffect?.kind, 'ale-choice');
  assert.equal(getView(state, 'b').pendingEffect, null); assert.equal(getView(state, 'b').legalActions.length, 0);
  const before = state; const action = getView(state, 'a').legalActions[0];
  const cmd = { id: 'same', expectedVersion: state.version, action };
  const first = applyCommand(state, 'a', cmd, state.lastNow + 1); assert.equal(first.ok, true);
  const duplicate = applyCommand(first.state, 'a', cmd, first.state.lastNow); assert.equal(duplicate.duplicate, true);
  assert.deepEqual(first.state, duplicate.state); assert.equal(before.version, state.version);
  const bad = applyCommand(state, 'b', cmd, state.lastNow + 1); assert.equal(bad.ok, false); assert.equal(bad.state, state);
});
test('all printed entry and action effects resolve through legal resumable choices', () => {
  for (const definition of ALE_BETA_CARDS.filter(c => c.aleKind === 'demon')) {
    let state = definition.timing === 'E' ? entry(definition.id.slice(4)) : setup();
    if (definition.timing === 'A') {
      state.pendingEffect = null; state.effectQueue = []; state.players.slice(1).forEach(p => { p.hand = []; });
      state.players[0].piles[0] = [card(definition.id.slice(4))];
      const action = getView(state, 'a').legalActions.find(a => a.type === 'activate'); if (action) state = command(state, action);
    }
    for (let n = 0; state.pendingEffect && n < 80; n++) state = choose(state);
    assert.equal(state.pendingEffect, null, definition.id);
    assert.ok(Number.isFinite(getView(state, 'a').players[0].stars));
  }
});

function clean(): GameState { const state = setup(); state.pendingEffect = null; state.effectQueue = []; state.players.forEach(p => { p.hand = []; }); return state; }
function tribute(kind: string): string { return Object.values(CARD_DEFINITIONS).find(d => d.effect === kind)!.id; }
function activate(state: GameState, slug: string): GameState { state.players[0].piles[0] = [card(slug)]; return command(state, { type: 'activate', cardId: slug }); }
test('Nekomata draws exactly three and Moloch and Ryutou use their new printed formulas', () => {
  let state = activate(clean(), 'nekomata'); assert.equal(state.players[0].hand.length, 3); assert.equal(state.players[0].piles[0].length, 0);
  state = clean(); const player = state.players[0]; delete player.familiar; player.gems = ['g1','g2','g3'];
  player.piles = [[card('moloch')], [card('ryutou')], [card('selkie')], [card('nue')]];
  assert.equal(countPlayerStars(player).after, 3 + 3 + 2 + 2 + 1 + 1);
});
test('Bannik installs a discarded Artifact and Imp destroys only the selected active Artifact', () => {
  let state = clean(); const artifact = { instanceId: 'artifact', definitionId: tribute('author-artifact-bacchetta') }; state.discard = [artifact];
  state.players[0].piles[0] = [card('sprite-bannik')];
  // Forced entry follows the same public reveal path used by a normal refill.
  state.limbo = [card('arpia')]; state.players[0].familiar = card('scijone');
  state.invocations.unshift(card('sprite-bannik', 'revealed-bannik'));
  const resource = Object.values(CARD_DEFINITIONS).find(d => d.element === 'Etere' && (d.resourceValue ?? 0) >= 3)!;
  state.players[0].hand = [{ instanceId: 'pay1', definitionId: resource.id }, { instanceId: 'pay2', definitionId: resource.id }];
  const action = getView(state,'a').legalActions.find(a => a.type === 'summon' && !a.useFamiliar)!; state = command(state, action);
  state = choose(state, 'slot-1'); state = choose(state, 'artifact');
  assert.equal(state.players[0].artifact?.instanceId, 'artifact');
  state.pendingEffect = null; state.effectQueue = []; state.limbo = [card('selkie')]; state.invocations.unshift(card('sprite-imp', 'revealed-imp')); state.actionsRemaining = 2;
  state.players[0].hand = [{ instanceId: 'pay3', definitionId: resource.id }];
  state = command(state, getView(state,'a').legalActions.find(a => a.type === 'summon' && !a.useFamiliar)!);
  state = choose(state, 'slot-2'); state = choose(state, 'artifact'); assert.equal(state.players[0].artifact, null); assert.ok(state.discard.some(c => c.instanceId === 'artifact'));
});
test('Leprecauno copies an executable Artifact action and loses the copy when covered', () => {
  let state = clean(); const lepre = card('sprite-leprecauno');
  lepre.copiedEffect = 'author-artifact-grimorium'; lepre.copiedEffectPersistent = true; lepre.copiedEffectSourceId = 'original';
  state.players[0].piles[0] = [lepre]; state.players[1].artifact = { instanceId: 'original', definitionId: tribute('author-artifact-grimorium') };
  assert.ok(getView(state,'a').legalActions.some(a => a.type === 'activate' && a.cardId === lepre.instanceId));
  state = command(state, { type: 'activate', cardId: lepre.instanceId }); assert.equal(state.players[0].piles[0][0].temporaryBaseStars, 3);
  state.actionsRemaining = 2; state.limbo = [card('selkie')]; state.players[0].familiar = card('ondina');
  state = command(state, { type: 'summon', cardId: 'selkie', slot: 0, paymentIds: [], useFamiliar: true });
  assert.equal(state.players[0].piles[0][0].copiedEffect, undefined);
});
test('Familiars remain in their own Circle and Necronomicon can wake them', () => {
  let state = clean(); state.players[0].familiar!.blocked = true;
  state.players[0].artifact = { instanceId: 'necro', definitionId: tribute('author-artifact-necronomicon') };
  state = command(state, { type: 'challengeBoss' });
  while (state.challenge?.phase === 'intervention') { const actor = state.challenge.window!.actorId; state = command(state, { type: 'challengePass' }, actor); }
  assert.equal(state.players[0].familiar!.blocked, undefined);
  assert.equal(getView(state,'a').legalActions.some(a => 'cardId' in a && a.cardId === state.players[0].familiar!.instanceId && a.type !== 'summon'), false);
});
test('Baba Yaga may discard a revealed Fate without activating it and refills the Limbo', () => {
  let state = clean(); state.players[0].acquiredBosses = [structuredClone(ALE_BETA_BOSSES.find(b => b.id === 'ale-boss-baba-yaga')!)];
  state.players[0].familiar = card('ondina'); state.limbo = [card('selkie')];
  state.invocations = [{ instanceId: 'fate', definitionId: 'author-fate-good-samaritan' }, card('moloch','next')];
  state = command(state, { type: 'summon', cardId:'selkie', slot:0, paymentIds:[], useFamiliar:true });
  assert.equal(state.pendingEffect?.ale?.step, 'fate-offer'); state = choose(state, 'no');
  assert.ok(state.discard.some(c => c.instanceId === 'fate')); assert.ok(state.limbo.some(c => c.instanceId === 'next'));
  assert.equal(state.players[1].hand.length, 0);
});
test('Boss conquest adds the printed card to its owner while the next Boss remains private', () => {
  let state = clean(); state.players[0].piles[0] = [{ ...card('moloch'), bonusStars: 100 }];
  const bossId = state.boss!.id; state = command(state, { type: 'challengeBoss' });
  for (let i=0; state.challenge && i<40; i++) { const actor = state.players.find(p => getView(state,p.id).legalActions.length)!; const view = getView(state,actor.id); const action = view.legalActions.find(a => a.type === 'challengePass') ?? view.legalActions.find(a => a.type === 'challengeCommit' && a.cardId === null) ?? view.legalActions.find(a => a.type === 'challengeReady')!; state = command(state,action,actor.id); }
  assert.equal(state.players[0].acquiredBosses?.[0].id, bossId); assert.equal(state.players[0].gems.length, 2);
  assert.equal(getView(state,'b').boss?.imagePath, undefined); assert.deepEqual(getView(state,'b').boss?.sides, []);
});
test('queued Boss choices use the current hand after an earlier exchange', () => {
  let state = clean();
  state.players[0].acquiredBosses = ['ale-boss-cipactli','ale-boss-astaroth'].map(id => structuredClone(ALE_BETA_BOSSES.find(b => b.id === id)!));
  const definitionId = Object.values(CARD_DEFINITIONS).find(d => d.tribute?.kind === 'element')!.id;
  state.players[0].hand = [{ instanceId:'outgoing', definitionId }]; state.discard = [{ instanceId:'incoming', definitionId }];
  for (let i=0;i<3;i++) state = command(state,{type:'endTurn'});
  assert.equal(state.pendingEffect?.ale?.step,'boss-cipactli'); state = choose(state,'outgoing');
  assert.equal(state.pendingEffect?.ale?.step,'boss-astaroth-give');
  const choices = getView(state,'a').pendingEffect!.aleChoices!;
  assert.ok(choices.some(c=>c.id==='incoming')); assert.ok(!choices.some(c=>c.id==='outgoing'));
  state = choose(state,'incoming'); state = choose(state,'b');
  const cards = [...state.discard,...state.players.flatMap(p=>p.hand)]; assert.equal(new Set(cards.map(c=>c.instanceId)).size,cards.length);
});
test('Dullahan uses distinct Entry and Action abilities once each per turn', () => {
  let state = clean(); state.players[0].piles = [[card('dullahan')],[card('arpia')],[card('bafometto')],[]];
  state = command(state,{type:'activate',cardId:'dullahan'}); state = choose(state,'arpia');
  assert.equal(state.actionsRemaining,2); // spend one, Arpia grants one
  state = command(state,{type:'activate',cardId:'dullahan'}); assert.ok(!getView(state,'a').pendingEffect!.aleChoices!.some(c=>c.id==='arpia'));
  state = choose(state,'bafometto'); assert.equal(state.players[0].piles[0][0].temporaryBaseStars,5);
  assert.ok(!getView(state,'a').legalActions.some(a=>a.type==='activate'&&a.cardId==='dullahan'));
  for(let i=0;i<3;i++)state=command(state,{type:'endTurn'});
  assert.ok(getView(state,'a').legalActions.some(a=>a.type==='activate'&&a.cardId==='dullahan'));
});
test('Belfagor counts blocked Demons, and never merely covered cards', () => {
  const state=clean(), player=state.players[0]; delete player.familiar;
  player.piles=[[card('selkie'),card('moloch')],[card('belfagor')],[],[]];
  assert.equal(countPlayerStars(player).after,7);
  player.piles[0][0].blocked=true; assert.equal(countPlayerStars(player).after,8);
});
test('Ora and Baba Yaga also handle an invocation revealed by Anello', () => {
  let state=clean(); state.players[0].piles[0]=[card('ora')];
  state.players[0].artifact={instanceId:'anello',definitionId:tribute('author-artifact-anello')};
  const magic=Object.values(CARD_DEFINITIONS).find(c=>c.category==='magic')!;
  state.players[0].hand=[{instanceId:'magic-payment',definitionId:magic.id}];
  state.players[0].acquiredBosses=[structuredClone(ALE_BETA_BOSSES.find(b=>b.id==='ale-boss-baba-yaga')!)];
  state.invocations=[{instanceId:'fate-anello',definitionId:'author-fate-good-samaritan'},card('moloch','after-anello')];
  state=command(state,{type:'activateArtifact',cardId:'anello'});
  state=command(state,{type:'resolveArtifactDiscard',cardId:'magic-payment'});
  assert.equal(state.pendingEffect?.ale?.step,'ora-anello'); state=choose(state,'no');
  assert.equal(state.pendingEffect?.ale?.step,'fate-anello'); state=choose(state,'no');
  assert.ok(state.discard.some(c=>c.instanceId==='fate-anello')); assert.equal(state.invocations[0].instanceId,'after-anello');
});
test('Imp swaps exactly two owned Bosses without changing ownership of Gems', () => {
  let state=clean(); state.players[0].acquiredBosses=[structuredClone(ALE_BETA_BOSSES[0])];state.players[1].acquiredBosses=[structuredClone(ALE_BETA_BOSSES[1])];
  state=activate(state,'imp'); state=choose(state,ALE_BETA_BOSSES[0].id);state=choose(state,ALE_BETA_BOSSES[1].id);state=choose(state,'swap');
  assert.equal(state.players[0].acquiredBosses![0].id,ALE_BETA_BOSSES[1].id);assert.equal(state.players[1].acquiredBosses![0].id,ALE_BETA_BOSSES[0].id);assert.deepEqual(state.players.map(p=>p.gems.length),[1,1,1]);
});
test('Ale_beta bot games advance with filtered views and bounded effects', () => {
  for (let seed = 1; seed <= 10; seed++) {
    let state = createGame(players.map(p => ({ ...p, kind: 'bot' as const })), seed, { preset: 'ale-beta', maxActions: 500, maxTurns: 60 });
    for (let n = 0; state.phase === 'playing' && n < 650; n++) {
      const actor = state.players.find(p => getView(state, p.id).legalActions.length);
      if (actor) { const view = getView(state, actor.id); const action = chooseAction(view, 'medium'); const result = applyCommand(state, actor.id, { id: `s${seed}-${n}`, expectedVersion: state.version, action }, state.lastNow + 1); assert.equal(result.ok, true, `${seed}/${n}: ${result.error}`); state = result.state; }
      else if (state.challenge?.window) { const result = advanceTime(state, state.challenge.window.expiresAt); assert.equal(result.ok, true); state = result.state; }
      else assert.fail(`No legal action: ${seed}/${n} ${JSON.stringify(state.pendingEffect)}`);
      const inventory = [...state.limbo, ...state.invocations, ...state.supply, ...state.discard, ...state.players.flatMap(p => [...p.hand, ...p.piles.flat(), ...(p.artifact ? [p.artifact] : [])])];
      assert.equal(inventory.length, 60 * 16 + 73 + 2, `card conservation seed ${seed}`);
      assert.equal(new Set(inventory.map(c => c.instanceId)).size, inventory.length, `duplicates seed ${seed}/${n}: ${inventory.filter((c,i) => inventory.findIndex(x => x.instanceId === c.instanceId) !== i).map(c => c.instanceId).join()}`);
      assert.equal((state.boss ? 1 : 0) + state.bossDrawPile.length + state.bossDiscardPile.length + state.players.reduce((n,p) => n + (p.acquiredBosses?.length ?? 0), 0), 10);
    }
    assert.equal(state.phase, 'ended', `seed ${seed}`);
  }
});

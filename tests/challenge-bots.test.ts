import test from 'node:test';
import assert from 'node:assert/strict';
import type { CardInstance, Difficulty, GameAction, PlayerSetup } from '../src/shared/game.js';
import { applyCommand, advanceTime, createGame, getView, type GameState } from '../src/engine/index.js';
import { chooseAction } from '../src/bots/index.js';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';

const levels: Difficulty[] = ['easy', 'medium', 'hard'];
const configs: PlayerSetup[] = ['alice', 'bob', 'eve'].map(id => ({ id, name: id, kind: 'bot', difficulty: 'medium' }));
function inventory(state: GameState): string[] {
  return [...state.supply, ...state.invocations, ...state.limbo, ...state.discard, ...state.bossDeck, ...state.players.flatMap(player => [...player.hand, ...player.piles.flat()])].map(card => card.instanceId).sort();
}
const allGems = (state: GameState): string[] => [...state.gemSupply, ...state.players.flatMap(player => player.gems)].sort();
const setup = (): GameState => createGame(configs, 42, { preset: 'challenge-fixtures' });
function act(state: GameState, actorId: string, action: GameAction): GameState {
  const result = applyCommand(state, actorId, { id: `test-${state.version}`, expectedVersion: state.version, action }, state.lastNow + 1);
  assert.equal(result.ok, true, result.error);
  return result.state;
}
function prepare(state: GameState): GameState {
  while (state.challenge?.window) state = act(state, state.challenge.window.actorId, { type: 'challengePass' });
  return state;
}
function handOnly(state: GameState, actorId: string, definitions: string[]): CardInstance[] {
  const player = state.players.find(player => player.id === actorId)!;
  state.supply.push(...player.hand.splice(0));
  for (const definitionId of definitions) {
    const index = state.supply.findIndex(card => card.definitionId === definitionId);
    assert.notEqual(index, -1);
    player.hand.push(...state.supply.splice(index, 1));
  }
  return player.hand;
}
function setPiles(state: GameState, actorId: string, definitions: string[][]): void {
  const player = state.players.find(player => player.id === actorId)!;
  state.invocations.push(...player.piles.flat());
  player.piles = Array.from({ length: 4 }, () => []);
  definitions.forEach((pile, slot) => pile.forEach(definitionId => {
    const index = state.invocations.findIndex(card => card.definitionId === definitionId);
    assert.notEqual(index, -1);
    player.piles[slot].push(...state.invocations.splice(index, 1));
  }));
}
function botSession(players: number, difficulty: Difficulty, seed = 42): GameState {
  const actors: PlayerSetup[] = Array.from({ length: players }, (_, index) => ({ id: `bot-${index}`, name: `Bot ${index}`, kind: 'bot', difficulty }));
  let state = createGame(actors, seed, { preset: 'challenge-fixtures', maxTurns: 12, maxActions: 400 });
  const cards = inventory(state);
  const gems = allGems(state);
  let iterations = 0;
  while (state.phase === 'playing') {
    assert.ok(++iterations < 1_000, 'no preparation/replacement loop');
    const pending = getView(state, actors[0].id).pendingActorIds;
    assert.ok(pending.length > 0, 'every mandatory choice has an eligible actor');
    // Exercise optional timeout handling in the batch using virtual milliseconds only.
    if (state.challenge?.window && iterations % 7 === 0) {
      const advanced = advanceTime(state, state.challenge.window.expiresAt);
      assert.equal(advanced.ok, true);
      state = advanced.state;
      continue;
    }
    const actorId = pending[0];
    const view = getView(state, actorId);
    const untouched = structuredClone(view);
    assert.ok(view.players.find(player => player.id === actorId)!.hand);
    for (const other of view.players.filter(player => player.id !== actorId)) assert.equal(Object.hasOwn(other, 'hand'), false);
    for (const key of ['bossDeck', 'rngState', 'seed', 'commitments']) assert.equal(Object.hasOwn(view, key), false);
    const serialized = JSON.stringify(view);
    for (const response of state.bossDeck) assert.equal(serialized.includes(JSON.stringify(response.instanceId)), false);
    if (state.challenge?.phase === 'preparation') for (const id of state.challenge.participantIds.filter(id => id !== actorId)) {
      const commitment: { cardId: string | null; elementChoice?: string } | undefined = state.challenge.commitments[id];
      if (commitment?.cardId) assert.equal(serialized.includes(JSON.stringify(commitment.cardId)), false, 'opponent committed hand card remains hidden');
    }
    const action = chooseAction(view, difficulty);
    assert.deepEqual(view, untouched, 'bot does not mutate filtered view');
    assert.ok(view.legalActions.some(legal => JSON.stringify(legal) === JSON.stringify(action)), `${difficulty}: ${JSON.stringify(action)} must be legal for ${actorId}`);
    state = act(state, actorId, action);
    assert.deepEqual(inventory(state), cards);
    assert.deepEqual(allGems(state), gems);
    assert.ok(state.players.every(player => player.hand.length <= 20 && player.piles.every(pile => pile.length <= 3)));
  }
  assert.ok(state.challengeHistory.length > 0);
  assert.equal(state.winner, null);
  assert.ok(state.acceptedCommands < 400, 'turn limit should finish without a technical choice loop');
  const turns: number[] = [0];
  for (const event of state.events) {
    if (event.type === 'turnStarted') turns.push(0);
    if (event.type === 'challengeDeclared') turns[turns.length - 1]++;
  }
  assert.ok(turns.every(count => count === 1), `one representative challenge per turn: ${turns.join(', ')}`);
  return state;
}

for (const players of [2, 3, 4, 5]) for (const difficulty of levels) test(`${players} ${difficulty} bots complete challenge sessions from filtered views with legal moves, virtual time and conserved inventories`, () => {
  const first = botSession(players, difficulty);
  const replayed = botSession(players, difficulty);
  assert.deepEqual(replayed, first);
});

test('bots never initiate a Magist duel at any difficulty', () => {
  for (const difficulty of levels) {
    const withBoss = setup();
    withBoss.actionsRemaining = 1;
    const bossAction = chooseAction(getView(withBoss, withBoss.currentPlayerId), difficulty);
    assert.equal(bossAction.type, 'challengeBoss');

    const withoutBoss = setup();
    withoutBoss.actionsRemaining = 1;
    withoutBoss.boss = null;
    const nonDuelAction = chooseAction(getView(withoutBoss, withoutBoss.currentPlayerId), difficulty);
    assert.notEqual(nonDuelAction.type, 'challengeMagist');
  }
});

test('all bot levels identify the out-of-turn defender from its own hand and score modifiers globally', () => {
  for (const difficulty of levels) {
    let state = setup();
    setPiles(state, 'alice', [['fixture-earth'], ['fixture-earth'], ['fixture-earth']]);
    setPiles(state, 'bob', [['fixture-fire']]);
    const [malus] = handOnly(state, 'bob', ['fixture-minus-earth']);
    state = prepare(act(state, 'alice', { type: 'challengeMagist', targetId: 'bob', stake: 1 }));
    const view = getView(state, 'bob');
    assert.equal(view.currentPlayerId, 'alice');
    assert.deepEqual(chooseAction(view, difficulty), { type: 'challengeCommit', cardId: malus.instanceId });
    state = act(state, 'bob', chooseAction(view, difficulty));
    assert.deepEqual(chooseAction(getView(state, 'bob'), difficulty), { type: 'challengeReady' });
  }
});

test('a globally harmful bonus is declined and Terra/Fuoco alternatives are selected by visible comparative utility', () => {
  for (const difficulty of levels) {
    let state = setup();
    setPiles(state, 'alice', [['fixture-earth'], ['fixture-earth'], ['fixture-earth']]);
    setPiles(state, 'bob', [['fixture-earth']]);
    handOnly(state, 'bob', ['fixture-plus-earth']);
    state = prepare(act(state, 'alice', { type: 'challengeMagist', targetId: 'bob', stake: 1 }));
    assert.deepEqual(chooseAction(getView(state, 'bob'), difficulty), { type: 'challengeCommit', cardId: null });
    state = setup();
    setPiles(state, 'alice', [['fixture-earth']]);
    setPiles(state, 'bob', [['fixture-fire']]);
    const [choice] = handOnly(state, 'bob', ['fixture-choice']);
    state = prepare(act(state, 'alice', { type: 'challengeMagist', targetId: 'bob', stake: 1 }));
    assert.deepEqual(chooseAction(getView(state, 'bob'), difficulty), { type: 'challengeCommit', cardId: choice.instanceId, elementChoice: 'Fuoco' });
  }
});

test('opponent commitments and future Boss response permutations cannot influence any bot decision', () => {
  let state = setup();
  setPiles(state, 'alice', [['fixture-earth']]);
  setPiles(state, 'bob', [['fixture-fire']]);
  handOnly(state, 'alice', ['fixture-choice']);
  const [first, second] = handOnly(state, 'bob', ['fixture-plus-earth', 'fixture-minus-earth']);
  state = prepare(act(state, 'alice', { type: 'challengeMagist', targetId: 'bob', stake: 1 }));
  const left = act(state, 'bob', { type: 'challengeCommit', cardId: first.instanceId });
  const right = act(state, 'bob', { type: 'challengeCommit', cardId: second.instanceId });
  right.bossDeck.reverse();
  const leftView = getView(left, 'alice');
  const rightView = getView(right, 'alice');
  assert.deepEqual(leftView, rightView);
  for (const difficulty of levels) assert.deepEqual(chooseAction(leftView, difficulty), chooseAction(rightView, difficulty));
});

test('bot replacements strictly increase visible top stars, terminate, and loss selection belongs to the actual loser', () => {
  let state = setup();
  setPiles(state, 'alice', [['fixture-earth-passive'], ['fixture-earth-passive'], ['fixture-earth-passive']]);
  setPiles(state, 'bob', [['fixture-earth-passive', 'fixture-earth'], ['fixture-fire', 'fixture-earth']]);
  handOnly(state, 'bob', []);
  state = prepare(act(state, 'alice', { type: 'challengeMagist', targetId: 'bob', stake: 2 }));
  let swaps = 0;
  while (!state.challenge!.committedIds.includes('bob')) {
    const before = getView(state, 'bob').players.find(player => player.id === 'bob')!.stars;
    const action = chooseAction(getView(state, 'bob'), 'hard');
    state = act(state, 'bob', action);
    if (action.type === 'challengeReplace') {
      swaps++;
      assert.ok(getView(state, 'bob').players.find(player => player.id === 'bob')!.stars > before);
    }
    assert.ok(swaps <= 2);
  }
  assert.equal(swaps, 2);
  state = act(state, 'bob', chooseAction(getView(state, 'bob'), 'hard'));
  state = act(state, 'alice', { type: 'challengeCommit', cardId: null });
  state = act(state, 'alice', { type: 'challengeReady' });
  assert.equal(state.challenge!.phase, 'stake');
  for (const difficulty of levels) {
    const action = chooseAction(getView(state, 'bob'), difficulty);
    assert.equal(action.type, 'challengeLoseDemon');
    if (action.type === 'challengeLoseDemon') assert.equal(action.cardId, state.players[1].piles[1].at(-1)!.instanceId, '2-star Fire is weaker than 3-star passive Earth');
  }
});

test('optional reaction strategies differ without granting spectator refusal or reading hidden cards', () => {
  let state = setup();
  setPiles(state, 'alice', [['fixture-earth-passive'], ['fixture-earth-passive']]);
  setPiles(state, 'bob', [['fixture-earth']]);
  setPiles(state, 'eve', [['fixture-fire']]);
  handOnly(state, 'bob', ['fixture-shifter']);
  state = act(state, 'alice', { type: 'challengeMagist', targetId: 'bob', stake: 1 });
  const view = getView(state, 'bob');
  const decisions = levels.map(level => chooseAction(view, level));
  assert.ok(decisions.every(action => action.type === 'challengeShift'));
  assert.deepEqual(decisions.map(action => action.type === 'challengeShift' && action.mode), ['refuse', 'redirect', 'refuse']);
  assert.deepEqual(getView(state, 'eve').legalActions, []);
  state = setup();
  handOnly(state, 'alice', []);
  handOnly(state, 'bob', ['fixture-shifter']);
  state = act(state, 'alice', { type: 'challengeBoss' });
  assert.equal(state.challenge!.window!.actorId, 'bob');
  assert.deepEqual(chooseAction(getView(state, 'bob'), 'easy'), { type: 'challengePass' });
  for (const difficulty of ['medium', 'hard'] as Difficulty[]) {
    const action = chooseAction(getView(state, 'bob'), difficulty);
    assert.equal(action.type, 'challengeShift');
    if (action.type === 'challengeShift') assert.equal(action.mode, 'rotate');
  }
});

test('playtest bots skip a losing revealed Boss and keep their active artifact', () => {
  const state = setup();
  const view = getView(state, state.currentPlayerId);
  const self = view.players.find(player => player.id === state.currentPlayerId)!;
  self.piles[0] = [{ instanceId: 'demon', definitionId: 'fixture-earth' }];
  self.hand = [];
  self.artifact = { instanceId: 'active', definitionId: Object.values(CARD_DEFINITIONS).find(card => card.category === 'artifact')!.id };
  const boss = view.boss!;
  view.boss = { ...boss, fixture: false, revealed: true, sides: boss.sides.map(side => ({ ...side, stars: 10 })) };
  view.actionsRemaining = 1;
  view.legalActions = [{ type: 'challengeBoss' }, { type: 'installArtifact', cardId: 'replacement' }, { type: 'draw' }, { type: 'endTurn' }];
  for (const difficulty of levels) {
    assert.equal(chooseAction(view, difficulty).type, 'draw');
  }
  view.boss.sides = view.boss.sides.map(side => ({ ...side, stars: 0 }));
  for (const difficulty of levels) {
    assert.equal(chooseAction(view, difficulty).type, 'challengeBoss');
  }
});

test('a Boss attacker declares and uses a winning Spostastelle on every difficulty', () => {
  const state = setup();
  const id = state.currentPlayerId;
  setPiles(state, id, [['fixture-fire']]);
  const [shifter] = handOnly(state, id, ['fixture-shifter']);
  const view = getView(state, id);
  const boss = view.boss!;
  const revealed = { ...boss, fixture: false, revealed: true, orientation: 0,
    sides: boss.sides.map((side, index) => ({ ...side, stars: index === 1 ? 1 : 10 })) };
  view.boss = revealed;
  view.actionsRemaining = 1;
  view.legalActions = [{ type: 'challengeBoss' }, { type: 'draw' }, { type: 'endTurn' }];
  const reacting = getView(act(state, id, { type: 'challengeBoss' }), id);
  reacting.boss = revealed;
  const rotate: GameAction = { type: 'challengeShift', cardId: shifter.instanceId, mode: 'rotate' };
  const pass: GameAction = { type: 'challengePass' };
  reacting.legalActions = [pass, rotate];

  for (const difficulty of levels) {
    assert.equal(chooseAction(view, difficulty).type, 'challengeBoss');
    assert.deepEqual(chooseAction(reacting, difficulty), rotate);
    assert.deepEqual(chooseAction({ ...reacting, boss: { ...revealed, orientation: 1 } }, difficulty), pass);
  }
});

test('Bot T develops card advantage, then stacks Lucifero on the weakest eligible top', () => {
  const state = setup();
  const view = getView(state, state.currentPlayerId);
  const self = view.players.find(player => player.id === state.currentPlayerId)!;
  self.name = 'Bot T';
  self.piles = [[], [], [], []];
  view.supplyCount = 8;
  view.limbo = [
    { instanceId: 'lucifero', definitionId: 'author-demon-lucifero' },
    { instanceId: 'anemos', definitionId: 'author-demon-anemos' },
  ];
  view.players.find(player => player.id !== self.id)!.handCount = 5;
  const summon = (cardId: string, slot: number): GameAction => ({ type: 'summon', cardId, slot, paymentIds: ['payment'] });
  const low = summon('anemos', 3);
  const free = summon('lucifero', 3);
  view.legalActions = [free, low, { type: 'endTurn' }];
  assert.deepEqual(chooseAction(view, 'medium'), low);

  self.piles[0] = [{ instanceId: 'two', definitionId: 'fixture-fire' }];
  self.piles[1] = [{ instanceId: 'one', definitionId: 'fixture-earth' }];
  self.piles[2] = [{ instanceId: 'three', definitionId: 'author-demon-lucifero' }];
  view.players.find(player => player.id !== self.id)!.piles[0] = [{ instanceId: 'entry', definitionId: 'author-demon-anemos' }];
  const coverOne = summon('lucifero', 1);
  view.legalActions = [low, free, summon('lucifero', 0), coverOne, { type: 'endTurn' }];
  assert.deepEqual(chooseAction(view, 'medium'), coverOne);
});

test('Bot F requires five stars and retains a second Spostastelle on a rotation attack', () => {
  const state = setup();
  const view = getView(state, state.currentPlayerId);
  const self = view.players.find(player => player.id === state.currentPlayerId)!;
  self.name = 'Bot F';
  self.piles = [
    [{ instanceId: 'bafometto', definitionId: 'author-demon-bafometto' }],
    [{ instanceId: 'earth', definitionId: 'fixture-earth' }],
    [],
    [],
  ];
  view.boss = { ...view.boss!, orientation: 0,
    sides: view.boss!.sides.map((side, index) => ({ ...side, stars: index === 1 ? 4 : 10 })) };
  self.hand = [{ instanceId: 'shift-1', definitionId: 'fixture-shifter' }];
  const boss: GameAction = { type: 'challengeBoss' };
  const draw: GameAction = { type: 'draw' };
  const boost: GameAction = { type: 'activate', cardId: 'bafometto' };
  view.actionsRemaining = 2;
  view.legalActions = [boss, draw, boost];
  assert.deepEqual(chooseAction(view, 'medium'), draw);
  self.hand.push({ instanceId: 'shift-2', definitionId: 'fixture-shifter' });
  assert.deepEqual(chooseAction(view, 'medium'), boost);
  self.piles[0][0].temporaryBonusStars = 2;
  assert.deepEqual(chooseAction(view, 'medium'), boss);

  view.boss = { ...view.boss, revealed: false, sides: [] };
  self.hand = [];
  assert.deepEqual(chooseAction(view, 'medium'), draw);
  self.hand = [{ instanceId: 'shift-1', definitionId: 'fixture-shifter' }];
  assert.deepEqual(chooseAction(view, 'medium'), boss);

  const rival = view.players.find(player => player.id !== self.id)!;
  rival.piles = [[], [], [], []];
  rival.handCount = 0;
  const duel: GameAction = { type: 'challengeMagist', targetId: rival.id, stake: 1 };
  view.legalActions = [duel, draw];
  rival.gems = [];
  assert.deepEqual(chooseAction(view, 'medium'), draw);
  rival.gems = ['gem'];
  assert.deepEqual(chooseAction(view, 'medium'), duel);
  rival.handCount = 2;
  rival.gems = [];
  self.hand = [{ instanceId: 'modifier', definitionId: 'fixture-fire' }];
  assert.deepEqual(chooseAction(view, 'medium'), draw);
  rival.gems = ['gem'];
  assert.deepEqual(chooseAction(view, 'medium'), duel);
});

test('Bot F plans a second-action attack without spending a useful modifier', () => {
  const state = setup();
  const view = getView(state, state.currentPlayerId);
  const self = view.players.find(player => player.id === state.currentPlayerId)!;
  self.name = 'Bot F';
  self.piles = [[{ instanceId: 'bafometto', definitionId: 'author-demon-bafometto' }], [], [], []];
  self.hand = [
    { instanceId: 'shift', definitionId: 'fixture-shifter' },
    { instanceId: 'modifier', definitionId: 'fixture-fire' },
    { instanceId: 'plain', definitionId: 'fixture-earth' },
  ];
  view.limbo = [{ instanceId: 'new-demon', definitionId: 'fixture-fire' }];
  view.boss = { ...view.boss!, revealed: true, sides: view.boss!.sides.map(side => ({ ...side, stars: 4 })) };
  const attack: GameAction = { type: 'challengeBoss' };
  const summon: GameAction = { type: 'summon', cardId: 'new-demon', slot: 1, paymentIds: ['plain'] };
  view.actionsRemaining = 2;
  view.legalActions = [attack, { ...summon, paymentIds: ['shift'] }, { ...summon, paymentIds: ['modifier'] }, summon];
  assert.deepEqual(chooseAction(view, 'medium'), summon);

  self.hand = self.hand.filter(card => card.instanceId !== 'plain');
  self.piles[1].push(view.limbo[0]);
  view.actionsRemaining = 1;
  view.legalActions = [attack, { type: 'endTurn' }];
  assert.deepEqual(chooseAction(view, 'medium'), attack);
});

test('Bot L targets the strongest rival with magic and prefers a star-gaining Water summon', () => {
  const state = setup();
  const view = getView(state, state.currentPlayerId);
  const self = view.players.find(player => player.id === state.currentPlayerId)!;
  self.name = 'Bot L';
  self.piles = [[], [], [], []];
  self.handCount = 1;
  self.hand = [{ instanceId: 'magic', definitionId: 'author-magic-abracadabra' }];
  const [weak, strong] = view.players.filter(player => player.id !== self.id);
  Object.assign(weak, { stars: 2, gems: [], handCount: 3 });
  Object.assign(strong, { stars: 5, gems: ['gem'], handCount: 4 });
  const weaker: GameAction = { type: 'playMagic', cardId: 'magic', targetId: weak.id };
  const stronger: GameAction = { type: 'playMagic', cardId: 'magic', targetId: strong.id };
  view.legalActions = [weaker, stronger];
  assert.deepEqual(chooseAction(view, 'medium'), stronger);

  view.limbo = [
    { instanceId: 'earth', definitionId: 'fixture-earth' },
    { instanceId: 'water', definitionId: 'author-demon-kappa' },
  ];
  const earth: GameAction = { type: 'summon', cardId: 'earth', slot: 0, paymentIds: [] };
  const water: GameAction = { type: 'summon', cardId: 'water', slot: 0, paymentIds: [] };
  view.legalActions = [earth, water, { type: 'endTurn' }];
  assert.deepEqual(chooseAction(view, 'medium'), water);

  self.piles[0] = [{ instanceId: 'top', definitionId: 'fixture-fire' }];
  assert.deepEqual(chooseAction(view, 'medium'), { type: 'endTurn' });
});

test('Bot T gates Boss attacks and only duels with a three-star margin near victory', () => {
  const state = setup();
  const view = getView(state, state.currentPlayerId);
  const self = view.players.find(player => player.id === state.currentPlayerId)!;
  const rival = view.players.find(player => player.id !== self.id)!;
  self.name = 'Bot T';
  self.piles = [[], [], [], []];
  self.gems = [];
  rival.piles = [[], [], [], []];
  rival.gems = [];
  view.boss = { ...view.boss!, fixture: false, revealed: false, sides: [] };
  view.actionsRemaining = 1;
  const boss: GameAction = { type: 'challengeBoss' };
  const end: GameAction = { type: 'endTurn' };
  view.legalActions = [boss, end];

  self.hand = [{ instanceId: 'shift', definitionId: 'fixture-shifter' }];
  self.temporaryTotalStars = 3;
  assert.deepEqual(chooseAction(view, 'medium'), end);
  self.temporaryTotalStars = 4;
  assert.deepEqual(chooseAction(view, 'medium'), boss);
  self.hand = [];
  self.temporaryTotalStars = 9;
  assert.deepEqual(chooseAction(view, 'medium'), end);
  self.temporaryTotalStars = 10;
  assert.deepEqual(chooseAction(view, 'medium'), boss);

  self.temporaryTotalStars = 0;
  self.piles[0] = [{ instanceId: 'fire', definitionId: 'fixture-fire' }];
  const duel: GameAction = { type: 'challengeMagist', targetId: rival.id, stake: 1 };
  view.legalActions = [duel, end];
  rival.gems = ['a', 'b', 'c', 'd'];
  assert.deepEqual(chooseAction(view, 'medium'), end);
  self.hand = [{ instanceId: 'modifier', definitionId: 'fixture-fire' }];
  assert.deepEqual(chooseAction(view, 'medium'), duel);
  rival.gems.pop();
  assert.deepEqual(chooseAction(view, 'medium'), end);
  self.gems = ['a', 'b', 'c', 'd'];
  assert.deepEqual(chooseAction(view, 'medium'), duel);
});

test('Bot T matches its Circle element and preserves its highest defensive modifier', () => {
  const state = setup();
  const view = getView(state, state.currentPlayerId);
  const self = view.players.find(player => player.id === state.currentPlayerId)!;
  self.name = 'Bot T';
  self.piles = [[{ instanceId: 'top', definitionId: 'fixture-earth' }], [], [], []];
  self.hand = [
    { instanceId: 'bonus', definitionId: 'fixture-plus-earth' },
    { instanceId: 'other', definitionId: 'fixture-fire' },
  ];
  view.supplyCount = 0;
  view.limbo = [
    { instanceId: 'water', definitionId: 'author-demon-kappa' },
    { instanceId: 'earth', definitionId: 'fixture-earth' },
  ];
  const earth: GameAction = { type: 'summon', cardId: 'earth', slot: 1, paymentIds: ['other'] };
  view.legalActions = [
    { type: 'summon', cardId: 'water', slot: 1, paymentIds: ['other'] },
    { ...earth, paymentIds: ['bonus'] },
    earth,
  ];
  assert.deepEqual(chooseAction(view, 'medium'), earth);
});

test('Bot A waits for eight stars and prioritizes the richest beatable rival', () => {
  const state = setup();
  const view = getView(state, state.currentPlayerId);
  const self = view.players.find(player => player.id === state.currentPlayerId)!;
  const [poorer, richer] = view.players.filter(player => player.id !== self.id);
  for (const player of view.players) player.piles = [[], [], [], []];
  self.name = 'Bot A';
  self.hand = [];
  poorer.temporaryTotalStars = 2;
  poorer.gems = ['one'];
  richer.temporaryTotalStars = 7;
  richer.gems = ['one', 'two', 'three'];
  const boss: GameAction = { type: 'challengeBoss' };
  const end: GameAction = { type: 'endTurn' };
  const poorerDuel: GameAction = { type: 'challengeMagist', targetId: poorer.id, stake: 1 };
  const richerDuel: GameAction = { type: 'challengeMagist', targetId: richer.id, stake: 1 };
  view.actionsRemaining = 1;
  view.legalActions = [boss, poorerDuel, richerDuel, end];

  self.temporaryTotalStars = 7;
  assert.deepEqual(chooseAction(view, 'medium'), end);
  self.temporaryTotalStars = 8;
  assert.deepEqual(chooseAction(view, 'medium'), richerDuel);
  richer.temporaryTotalStars = 8;
  assert.deepEqual(chooseAction(view, 'medium'), poorerDuel);
  view.legalActions = [boss, end];
  assert.deepEqual(chooseAction(view, 'medium'), boss);
});

test('Bot Z steals before Boss attacks and uses Medusa before the draw action', () => {
  const state = setup();
  const view = getView(state, state.currentPlayerId);
  const self = view.players.find(player => player.id === state.currentPlayerId)!;
  const rival = view.players.find(player => player.id !== self.id)!;
  self.name = 'Bot Z';
  self.piles = [[{ instanceId: 'medusa', definitionId: 'author-demon-medusa' }], [], [], []];
  self.temporaryTotalStars = 8;
  self.handCount = 2;
  self.hand = [
    { instanceId: 'shift', definitionId: 'fixture-shifter' },
    { instanceId: 'magic', definitionId: 'author-magic-bididi' },
  ];
  view.supplyCount = 5;
  rival.piles = [[], [], [], []];
  rival.handCount = 0;
  rival.gems = ['gem'];
  const boss: GameAction = { type: 'challengeBoss' };
  const duel: GameAction = { type: 'challengeMagist', targetId: rival.id, stake: 1 };
  const magic: GameAction = { type: 'playMagic', cardId: 'magic', targetId: rival.id };
  const draw: GameAction = { type: 'draw' };
  const activate: GameAction = { type: 'activate', cardId: 'medusa' };
  view.boss = { ...view.boss!, revealed: true, sides: view.boss!.sides.map(side => ({ ...side, stars: 4 })) };
  view.legalActions = [draw, activate, boss, duel, magic];
  assert.deepEqual(chooseAction(view, 'medium'), magic);
  view.legalActions = [draw, activate, boss, duel];
  assert.deepEqual(chooseAction(view, 'medium'), duel);
  view.legalActions = [draw, activate];
  assert.deepEqual(chooseAction(view, 'medium'), activate);
});

test('bots use L’unto against the strongest legal opposing Demon and skip self-only activation', () => {
  const state = setup();
  const view = getView(state, state.currentPlayerId);
  const self = view.players.find(player => player.id === state.currentPlayerId)!;
  const rival = view.players.find(player => player.id !== self.id)!;
  for (const player of view.players) player.piles = [[], [], [], []];
  self.artifact = { instanceId: 'unto', definitionId: Object.values(CARD_DEFINITIONS).find(card => card.effect === 'author-artifact-unto')!.id };
  self.piles[0] = [{ instanceId: 'own', definitionId: 'fixture-fire' }];
  const activate: GameAction = { type: 'activateArtifact', cardId: 'unto' };
  const draw: GameAction = { type: 'draw' };
  view.legalActions = [activate, draw];
  for (const difficulty of levels) assert.deepEqual(chooseAction(view, difficulty), draw);

  rival.piles[0] = [{ instanceId: 'weak', definitionId: 'fixture-earth' }];
  rival.piles[1] = [{ instanceId: 'strong', definitionId: 'fixture-fire', bonusStars: 2 }];
  view.pendingEffect = { kind: 'artifact-unto-target', actorId: self.id, sourceCardId: 'unto', sourceName: 'L’unto', options: [] };
  view.legalActions = ['own', 'weak', 'strong'].map(cardId => ({ type: 'resolveDemonCard', cardId }));
  for (const difficulty of levels) assert.deepEqual(chooseAction(view, difficulty), { type: 'resolveDemonCard', cardId: 'strong' });
});

test('a winning two-action Boss plan takes priority over using L’unto', () => {
  const view = getView(setup(), 'alice');
  const self = view.players.find(player => player.id === 'alice')!;
  const rival = view.players.find(player => player.id !== self.id)!;
  self.piles = [[{ instanceId: 'bafometto', definitionId: 'author-demon-bafometto' }], [], [], []];
  self.gems = ['a', 'b', 'c', 'd'];
  self.hand = [];
  rival.piles = [[{ instanceId: 'opposing', definitionId: 'fixture-fire' }], [], [], []];
  self.artifact = { instanceId: 'unto', definitionId: Object.values(CARD_DEFINITIONS).find(card => card.effect === 'author-artifact-unto')!.id };
  view.boss = { ...view.boss!, fixture: false, revealed: true, sides: view.boss!.sides.map(side => ({ ...side, stars: 4 })) };
  const buff: GameAction = { type: 'activate', cardId: 'bafometto' };
  const attack: GameAction = { type: 'challengeBoss' };
  view.actionsRemaining = 2;
  view.legalActions = [{ type: 'activateArtifact', cardId: 'unto' }, buff, attack, { type: 'draw' }];
  assert.deepEqual(chooseAction(view, 'medium'), buff);
});

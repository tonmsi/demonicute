import type { CardInstance, GameAction } from '../shared/game.js';
import { CARD_DEFINITIONS, PRESET } from '../content/catalog.js';
import type { GameState, PlayerState } from './index.js';
import { shuffle } from './rng.js';

function visibleCards(state: GameState, player: PlayerState): CardInstance[] {
  return [...player.hand, ...player.piles.flat(), ...(player.artifact ? [player.artifact] : []), ...state.limbo, ...state.discard];
}
function ownerOfHand(state: GameState, cardId: string): PlayerState | undefined {
  return state.players.find(player => player.hand.some(card => card.instanceId === cardId));
}
function removeCard(state: GameState, cardId: string): CardInstance | undefined {
  for (const collection of [state.limbo, state.discard, state.supply, state.invocations]) {
    const index = collection.findIndex(card => card.instanceId === cardId);
    if (index >= 0) return collection.splice(index, 1)[0];
  }
  for (const player of state.players) {
    let index = player.hand.findIndex(card => card.instanceId === cardId);
    if (index >= 0) return player.hand.splice(index, 1)[0];
    for (const pile of player.piles) {
      index = pile.findIndex(card => card.instanceId === cardId);
      if (index >= 0) return pile.splice(index, 1)[0];
    }
    if (player.artifact?.instanceId === cardId) {
      const card = player.artifact;
      player.artifact = null;
      return card;
    }
  }
}
export function manualLegalActions(state: GameState, actorId: string): GameAction[] {
  if (state.presetId !== 'author-manual' || state.phase !== 'playing') return [];
  const player = state.players.find(candidate => candidate.id === actorId);
  if (!player) return [];
  const actions: GameAction[] = [];
  for (const card of visibleCards(state, player)) {
    const definition = CARD_DEFINITIONS[card.definitionId];
    const inHand = player.hand.some(candidate => candidate.instanceId === card.instanceId);
    const inDiscard = state.discard.some(candidate => candidate.instanceId === card.instanceId);
    if (inHand && (definition.category === 'resource' || definition.category === 'magic' || definition.category === 'artifact')) {
      actions.push({ type: 'manualCard', cardId: card.instanceId, operation: state.revealedHandCardIds.includes(card.instanceId) ? 'hide' : 'show' });
      actions.push({ type: 'manualCard', cardId: card.instanceId, operation: 'discard' }, { type: 'manualCard', cardId: card.instanceId, operation: 'shuffle' });
      for (const target of state.players) if (target.id !== actorId) actions.push({ type: 'manualCard', cardId: card.instanceId, operation: 'circle', targetId: target.id });
    } else if (definition.category === 'demon') {
      if (!state.limbo.some(candidate => candidate.instanceId === card.instanceId)) actions.push({ type: 'manualCard', cardId: card.instanceId, operation: 'limbo' });
      actions.push({ type: 'manualCard', cardId: card.instanceId, operation: 'shuffle' });
      if (player.piles.some(pile => pile.some(candidate => candidate.instanceId === card.instanceId))) actions.push({ type: 'manualCard', cardId: card.instanceId, operation: 'star' });
      for (let slot = 0; slot < PRESET.slotsPerPlayer; slot++) if (player.piles[slot].length < PRESET.pileLimit) actions.push({ type: 'manualCard', cardId: card.instanceId, operation: 'circle', slot });
    } else if (definition.category === 'fate') {
      if (!inDiscard) actions.push({ type: 'manualCard', cardId: card.instanceId, operation: 'discard' });
      actions.push({ type: 'manualCard', cardId: card.instanceId, operation: 'shuffle' });
    }
  }
  if (state.boss) {
    if (!state.boss.revealed) actions.push({ type: 'manualBoss', operation: 'reveal' });
    if (state.boss.revealed) {
      actions.push({ type: 'manualBoss', operation: 'rotate', direction: 'clockwise' });
      actions.push({ type: 'manualBoss', operation: 'rotate', direction: 'counterclockwise' });
    }
    actions.push({ type: 'manualBoss', operation: 'shuffle' }, { type: 'manualBoss', operation: 'discard' });
  }
  return actions;
}
function emit(state: GameState, text: string, now: number, actorId: string): void {
  state.events.push({ id: `event-${state.events.length + 1}`, version: state.version, type: 'manualAction', text, timestamp: now, actorId });
}
export function applyManualActionMutable(state: GameState, actorId: string, action: Extract<GameAction, { type: 'manualCard' | 'manualBoss' }>, now: number): void {
  const player = state.players.find(candidate => candidate.id === actorId)!;
  if (action.type === 'manualBoss') {
    const boss = state.boss!;
    if (action.operation === 'reveal') boss.revealed = true;
    else if (action.operation === 'rotate') boss.orientation = (boss.orientation + (action.direction === 'counterclockwise' ? boss.sides.length - 1 : 1)) % boss.sides.length;
    else {
      if (action.operation === 'shuffle') state.bossDrawPile.push(boss);
      else state.bossDiscardPile.push(boss);
      if (action.operation === 'shuffle') shuffle(state.bossDrawPile, state);
      state.boss = state.bossDrawPile.shift() ?? null;
      if (state.boss) { state.boss.revealed = false; state.boss.orientation = 0; }
    }
    emit(state, `${player.name}: Boss ${action.operation}${action.direction ? ` (${action.direction === 'clockwise' ? 'orario' : 'antiorario'})` : ''}.`, now, actorId);
    return;
  }
  const definition = CARD_DEFINITIONS[visibleCards(state, player).find(card => card.instanceId === action.cardId)!.definitionId];
  if (action.operation === 'show') {
    state.revealedHandCardIds.push(action.cardId);
    emit(state, `${player.name} mostra ${definition.name}.`, now, actorId);
    return;
  }
  if (action.operation === 'hide') {
    state.revealedHandCardIds = state.revealedHandCardIds.filter(id => id !== action.cardId);
    emit(state, `${player.name} riprende in mano ${definition.name}.`, now, actorId);
    return;
  }
  if (action.operation === 'star') {
    const card = visibleCards(state, player).find(candidate => candidate.instanceId === action.cardId)!;
    card.bonusStars = (card.bonusStars ?? 0) + 1;
    emit(state, `${player.name} aggiunge una stella a ${definition.name}.`, now, actorId);
    return;
  }
  const handOwner = ownerOfHand(state, action.cardId);
  const card = removeCard(state, action.cardId)!;
  state.revealedHandCardIds = state.revealedHandCardIds.filter(id => id !== card.instanceId);
  if (action.operation === 'discard') state.discard.push(card);
  else if (action.operation === 'shuffle') {
    const deck = definition.category === 'resource' || definition.category === 'magic' || definition.category === 'artifact' ? state.supply : state.invocations;
    deck.push(card); shuffle(deck, state);
  } else if (action.operation === 'limbo') state.limbo.push(card);
  else if ((definition.category === 'resource' || definition.category === 'magic' || definition.category === 'artifact') && action.targetId) state.players.find(candidate => candidate.id === action.targetId)!.hand.push(card);
  else player.piles[action.slot ?? 0].push(card);
  const destination = action.operation === 'circle' && (definition.category === 'resource' || definition.category === 'magic' || definition.category === 'artifact')
    ? `la mano di ${state.players.find(candidate => candidate.id === action.targetId)!.name}`
    : action.operation === 'circle' ? `la propria Cerchia, Slot ${(action.slot ?? 0) + 1}`
    : action.operation === 'limbo' ? 'il Limbo' : action.operation === 'shuffle' ? 'il mazzo' : 'gli scarti';
  emit(state, `${handOwner?.name ?? player.name} sposta ${definition.name} in ${destination}.`, now, actorId);
}

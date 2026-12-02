import { applyAleAbility, aleArtifactReveal, availableAleOptions, alePendingView, aleLegalChoices, resolveAleChoice, canActivateAle, alePassiveStars, aleStartTurn, aleHandLimit, aleFateOffer, aleWakePrompt, aleReveal, aleForceRevealed as aleRevealWithoutOra, type AlePending } from './ale-effects.js';
import { FORCED_ENTRY_DEMON_IDS } from '../content/author-playtest.js';
import type { CardDefinition, CardInstance, GameAction, PendingEffectView } from '../shared/game.js';
import { CARD_DEFINITIONS, PRESET } from '../content/catalog.js';
import type { GameState, PlayerState } from './index.js';
import { resourceValue, artifactSources, artifactEffect } from './payments.js';
import { releaseActiveDemonMutable } from './demon-release.js';
import { completeRaktabijaChallengeLossMutable } from './challenges.js';

export interface PendingAuthorEffect {
  actorId: string; sourceCardId: string; sourceDefinitionId: string;
  kind: 'ale-choice' | 'artifact-specchio-offer' | 'artifact-abadir' | 'artifact-succo-wake' | 'artifact-unto-target' | 'hand-overflow' | 'forced-entry-place' | 'tengu-place' | 'hocus-move' | 'search-supply' | 'choose-discard' | 'demon-swap' | 'artifact-target' | 'artifact-swap-first' | 'artifact-swap-second' | 'echidna-pile' | 'echidna-demon' | 'arpia-limbo' | 'belzebu-cost' | 'belzebu-target' | 'belzebu-steal' | 'lilith-cost' | 'lilith-target' | 'lilith-demon' | 'lilith-slot' | 'mammon-draw' | 'kraken-draw' | 'banshee-draw' | 'leviatano-draw' | 'raktabija-save' | 'raktabija-discard' | 'windigo-cost' | 'kappa-release' | 'block-demon' | 'unblock-demon' | 'block-pile' | 'unblock-pile' | 'krampus-limbo' | 'leprechaun-artifact' | 'bunjip-target' | 'el-coco-choice' | 'el-coco-discard' | 'samael-first' | 'samael-second' | 'lucifero-cost' | 'lucifero-entry' | 'jinn-choice' | 'euridice-cost' | 'euridice-active' | 'euridice-limbo' | 'belfagor-offer' | 'akerbeltz-rotate' | 'behemoth-rotate' | 'discard-for-huli' | 'discard-one' | 'anemos-target' | 'pazuzu-target' | 'pazuzu-return' | 'nue-target' | 'ziz-target' | 'ammit-target' | 'ammit-release' | 'tifone-cost' | 'tifone-target' | 'artifact-anello-discard' | 'artifact-anello-place' | 'artifact-sfera-order' | 'recover-starshifter' | 'belleth-move' | 'sibilla-redraw' | 'orias-draw' | 'ora-replace' | 'fate-good-samaritan' | 'fate-holy-inquisition' | 'magic-abracadabra-give' | 'magic-pranayama-offer' | 'magic-pranayama-choose' | 'magic-karma-offer' | 'magic-stella-offer';
  ale?: AlePending;
  mirrorTargetDefinitionId?: string;
  mirrorCommand?: { actorId: string; action: GameAction };
  mirrorOriginalEffect?: PendingAuthorEffect;
  mirrorContinuation?: NonNullable<PendingAuthorEffect['karmaContinuation']>;
  stealCount?: number;
  search?: 'earth-three' | 'starshifter' | 'artifact' | 'magic' | 'element' | 'huli-discard';
  targetCardId?: string;
  targetIndex?: number;
  targetPlayerId?: string;
  reactionQueue?: string[];
  karmaContinuation?:
    | { kind: 'action'; ownerId: string; cardId: string; effectOverride?: CardDefinition['effect'] }
    | { kind: 'entry'; ownerId: string; cardId: string; slot: number; limboIndex: number }
    | { kind: 'placed-entry'; ownerId: string; cardId: string; slot: number }
    | { kind: 'sibilla'; ownerId: string; cardId: string; drawnId: string }
    | { kind: 'orias'; ownerId: string; cardId: string }
    | { kind: 'ora'; ownerId: string; cardId: string; revealedId: string; targetIndex: number };
  starshifterContinuation?: { actorId: string; card: CardInstance; mode: 'rotate' | 'refuse' | 'redirect'; targetId?: string; steps?: number };
  hocusMovedIds?: string[];
  selectedSlots?: number[];
  releaseContext?: 'author' | 'challenge' | 'tifone-cost' | 'belzebu-cost';
}
export type EffectTools = {
  resumeCommand?: (state: GameState, actorId: string, action: GameAction) => void;
  random: (state: GameState) => number;
  shuffle: <T>(cards: T[], state: GameState) => T[];
  draw: (state: GameState, player: PlayerState, triggerPassives?: boolean) => boolean;
  event: (state: GameState, type: string, text: string, now: number, actorId?: string) => void;
  resolveStarshifter: (state: GameState, actorId: string, card: CardInstance, mode: 'rotate' | 'refuse' | 'redirect', targetId?: string, steps?: number) => void;
  cancelStarshifter: (state: GameState, actorId: string) => void;
};

export function passiveStars(player: Pick<PlayerState, 'piles'> & Partial<Pick<PlayerState, 'gems' | 'artifact'>>, pile: CardInstance[]): number {
  const card = pile.at(-1);
  if (!card || card.blocked) return 0;
  const demonStars = card.temporaryBaseStars ?? CARD_DEFINITIONS[card.definitionId].stars;
  const bacchetta = artifactSources(player).some(c => artifactEffect(c) === 'author-artifact-bacchetta') && demonStars === 1 ? 1 : 0;
  return alePassiveStars(player, pile) + bacchetta + [CARD_DEFINITIONS[card.definitionId].effect, card.copiedEffect].reduce((total, effect) => {
    if (effect === 'passive-star') return total + 1;
    if (effect === 'author-moloch') return total + pile.filter(item => CARD_DEFINITIONS[item.definitionId].stars === 1).length;
    if (effect === 'author-ryuto') return total + (player.gems?.length ?? 0);
    return total;
  }, 0);
}
function searchMatches(card: CardInstance, search: NonNullable<PendingAuthorEffect['search']>): boolean {
  const definition = CARD_DEFINITIONS[card.definitionId];
  if (search === 'starshifter') return Boolean(definition.starshifter);
  if (search === 'artifact') return definition.category === 'artifact';
  if (search === 'magic') return definition.category === 'magic';
  if (search === 'element') return definition.category === 'resource' && !definition.starshifter;
  if (search === 'earth-three') return (definition.tribute?.elements ?? [definition.element]).includes('Terra') && resourceValue(definition) === 3;
  return true;
}
function activeEffect(player: PlayerState, effect: string): CardInstance | undefined {
  return player.piles.map(pile => pile.at(-1)).find(card => card && !card.blocked && (CARD_DEFINITIONS[card.definitionId].effect === effect || card.copiedEffect === effect));
}
export function queueEffect(state: GameState, effect: PendingAuthorEffect): void {
  if (state.pendingEffect) state.effectQueue.push(effect);
  else state.pendingEffect = effect;
}
/** Excess is resolved privately after the current effect sequence, before another action. */
export function enforceHandLimitMutable(state: GameState): void {
  while (state.pendingEffect?.kind === 'ale-choice' && availableAleOptions(state,state.pendingEffect).length === 0) finishEffect(state);
  if (state.phase !== 'playing' || state.pendingEffect) return;
  const player = state.players.find(player => player.hand.length > aleHandLimit(player));
  if (!player) return;
  const card = player.hand[0];
  state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'hand-overflow' };
}
function queuePassiveDrawsMutable(state: GameState, triggeringPlayerId: string, demonEffect: CardDefinition['effect'], kind: 'mammon-draw' | 'kraken-draw' | 'banshee-draw' | 'leviatano-draw'): void {
  if (state.supply.length === 0) return;
  const start = state.players.findIndex(player => player.id === triggeringPlayerId);
  for (let offset = 1; offset <= state.players.length; offset++) {
    const owner = state.players[(start + offset) % state.players.length];
    if (owner.hand.length >= PRESET.handLimit) continue;
    const source = activeEffect(owner, demonEffect);
    if (!source) continue;
    if (kind === 'kraken-draw' || kind === 'leviatano-draw') {
      const pile = owner.piles.find(candidate => candidate.some(card => card.instanceId === source.instanceId))!;
      if (!pile.some(card => card.instanceId !== source.instanceId && CARD_DEFINITIONS[card.definitionId].element === 'Acqua')) continue;
    }
    queueEffect(state, { actorId: owner.id, sourceCardId: source.instanceId, sourceDefinitionId: source.definitionId, kind });
  }
}
export function triggerMammonAfterMagicMutable(state: GameState, triggeringPlayerId: string): void {
  queuePassiveDrawsMutable(state, triggeringPlayerId, 'author-mammon', 'mammon-draw');
}
function triggerKrakenAfterDiscardRecoveryMutable(state: GameState, triggeringPlayerId: string): void {
  queuePassiveDrawsMutable(state, triggeringPlayerId, 'author-kraken', 'kraken-draw');
}
function triggerBansheeAfterTheftMutable(state: GameState, triggeringPlayerId: string): void {
  queuePassiveDrawsMutable(state, triggeringPlayerId, 'author-banshee', 'banshee-draw');
}
export function protectedByAmuleto(player: PlayerState): boolean {
  return artifactSources(player).some(c => artifactEffect(c) === 'author-artifact-amuleto');
}
function protectedFromSource(state: GameState, owner: PlayerState, effect: PendingAuthorEffect): boolean {
  const sourceOwner = state.players.find(player => player.piles.flat().some(card => card.instanceId === effect.sourceCardId));
  return CARD_DEFINITIONS[effect.sourceDefinitionId].category === 'demon' && Boolean(sourceOwner && sourceOwner.id !== owner.id && protectedByAmuleto(owner));
}
function discardMirrorCardMutable(state: GameState, cardId: string): void {
  if (state.discard.some(card => card.instanceId === cardId)) return;
  for (const owner of state.players) {
    if (owner.artifact?.instanceId === cardId) { state.discard.push(owner.artifact); owner.artifact = null; return; }
  }
  for (const cards of [state.limbo, state.invocations, state.supply, ...state.players.flatMap(owner => [owner.hand, ...owner.piles])]) {
    const index = cards.findIndex(card => card.instanceId === cardId);
    if (index >= 0) { state.discard.push(cards.splice(index, 1)[0]); return; }
  }
}
function nextSpecchioMutable(state: GameState, effect: PendingAuthorEffect, now: number, tools: EffectTools): void {
  while (effect.reactionQueue?.length) {
    const actorId = effect.reactionQueue.shift()!;
    const actor = state.players.find(player => player.id === actorId)!;
    const mirror = artifactSources(actor).find(c => artifactEffect(c) === 'author-artifact-specchio');
    if (!mirror) continue;
    state.pendingEffect = { ...effect, actorId, sourceCardId: mirror.instanceId, sourceDefinitionId: mirror.definitionId, kind: 'artifact-specchio-offer' };
    return;
  }
  state.pendingEffect = effect.mirrorOriginalEffect ?? null;
  if (effect.mirrorCommand) tools.resumeCommand!(state, effect.mirrorCommand.actorId, effect.mirrorCommand.action);
  else if (effect.mirrorContinuation) {
    const continuation = effect.mirrorContinuation;
    const owner = state.players.find(player => player.id === continuation.ownerId)!;
    const card = owner.piles.flat().find(card => card.instanceId === continuation.cardId);
    if (card && !beginKarmaReactionMutable(state, owner, card, continuation, now, tools, true)) resumeKarmaContinuationMutable(state, continuation, now, tools);
    if (!state.pendingEffect) finishEffect(state);
  }
}
export function beginSpecchioMutable(state: GameState, owner: PlayerState, card: CardInstance, now: number, tools: EffectTools, context: Pick<PendingAuthorEffect, 'mirrorCommand' | 'mirrorOriginalEffect' | 'mirrorContinuation'>): boolean {
  const definition = CARD_DEFINITIONS[card.definitionId];
  if (definition.category === 'fate' || definition.effect === 'author-artifact-specchio') return false;
  const start = state.players.findIndex(player => player.id === owner.id);
  const reactionQueue = state.players.map((_, index) => state.players[(start + index + 1) % state.players.length]).filter(player => artifactSources(player).some(c => artifactEffect(c) === 'author-artifact-specchio')).map(player => player.id);
  if (!reactionQueue.length) return false;
  const seed: PendingAuthorEffect = { actorId: '', sourceCardId: '', sourceDefinitionId: 'author-artifact-specchio-nero', kind: 'artifact-specchio-offer', targetCardId: card.instanceId, targetPlayerId: owner.id, mirrorTargetDefinitionId: card.definitionId, reactionQueue, ...context };
  nextSpecchioMutable(state, seed, now, tools);
  tools.event(state, 'artifactReactionPrompt', 'Specchio nero: puoi annullare l’effetto della carta e scartarla insieme allo Specchio.', now);
  return true;
}
function blockDemonMutable(state: GameState, card: CardInstance, triggeringPlayerId: string): CardInstance[] {
  const owner = state.players.find(player => player.piles.some(pile => pile.some(item => item.instanceId === card.instanceId)));
  if (owner && state.pendingEffect && protectedFromSource(state, owner, state.pendingEffect)) return [];
  const pile = state.players.flatMap(player => player.piles).find(candidate => candidate.some(item => item.instanceId === card.instanceId));
  const affected = pile ?? [card];
  for (const item of affected) {
    if (item.blocked) continue;
    item.blocked = true;
    queuePassiveDrawsMutable(state, triggeringPlayerId, 'author-leviatano', 'leviatano-draw');
  }
  return affected;
}
export function finishEffect(state: GameState): void {
  let next = state.effectQueue.shift();
  while (next) {
    const player = state.players.find(player => player.id === next!.actorId);
    const staleSibilla = next.kind === 'sibilla-redraw' && (player?.effectUses.sibillaChangedTurn === state.turnNumber || !player?.hand.some(card => card.instanceId === next!.targetCardId));
    const staleOra = next.kind === 'ora-replace' && player?.effectUses.oraUsedTurn === state.turnNumber;
    const staleAle = next.kind === 'ale-choice' && availableAleOptions(state,next).length === 0;
    if (!staleSibilla && !staleOra && !staleAle) break;
    next = state.effectQueue.shift();
  }
  state.pendingEffect = next ?? null;
}
function karmaCard(player: PlayerState): CardInstance | undefined {
  return player.hand.find(card => CARD_DEFINITIONS[card.definitionId].effect === 'author-magic-karma');
}
function stellaCard(player: PlayerState): CardInstance | undefined {
  return player.hand.find(card => CARD_DEFINITIONS[card.definitionId].effect === 'author-magic-stella');
}
function nextStellaOfferMutable(state: GameState, effect: PendingAuthorEffect, now: number, tools: EffectTools): void {
  while (effect.reactionQueue?.length) {
    const actorId = effect.reactionQueue.shift()!;
    const actor = state.players.find(player => player.id === actorId);
    const magic = actor && stellaCard(actor);
    if (!actor || !magic) continue;
    state.pendingEffect = { ...effect, actorId, sourceCardId: magic.instanceId, sourceDefinitionId: magic.definitionId, kind: 'magic-stella-offer' };
    tools.event(state, 'magicReactionPrompt', `Stoppastella: ${actor.name} può annullare lo Spostastelle.`, now, actor.id);
    return;
  }
  const continuation = effect.starshifterContinuation!;
  state.pendingEffect = null;
  tools.resolveStarshifter(state, continuation.actorId, continuation.card, continuation.mode, continuation.targetId, continuation.steps);
  if (!state.pendingEffect) finishEffect(state);
}
export function beginStellaReactionMutable(state: GameState, actorId: string, action: Extract<GameAction, { type: 'challengeShift' }>, now: number, tools: EffectTools): boolean {
  const actor = state.players.find(player => player.id === actorId)!;
  const cardIndex = actor.hand.findIndex(card => card.instanceId === action.cardId);
  const card = actor.hand[cardIndex];
  const actorIndex = state.players.findIndex(player => player.id === actorId);
  const reactionQueue = state.players.map((_, offset) => state.players[(actorIndex + offset + 1) % state.players.length].id)
    .filter(candidateId => Boolean(stellaCard(state.players.find(player => player.id === candidateId)!)));
  if (!card || !reactionQueue.length) return false;
  actor.hand.splice(cardIndex, 1);
  state.discard.push(card);
  const seed: PendingAuthorEffect = {
    actorId: '', sourceCardId: '', sourceDefinitionId: 'author-magic-stella', kind: 'magic-stella-offer', reactionQueue,
    targetCardId: card.instanceId,
    starshifterContinuation: { actorId, card, mode: action.mode, ...(action.targetId ? { targetId: action.targetId } : {}), ...(action.steps !== undefined ? { steps: action.steps } : {}) },
  };
  tools.event(state, 'challengeStarshifterAttempt', `${actor.name} attiva uno Spostastelle; la carta viene scartata e si apre la reazione a Stoppastella.`, now, actorId);
  nextStellaOfferMutable(state, seed, now, tools);
  return true;
}
function resumeKarmaContinuationMutable(state: GameState, continuation: NonNullable<PendingAuthorEffect['karmaContinuation']>, now: number, tools: EffectTools): void {
  const owner = state.players.find(player => player.id === continuation.ownerId)!;
  const card = owner.piles.flat().find(card => card.instanceId === continuation.cardId);
  if (!card || card.blocked) {
    if (continuation.kind === 'entry') revealInvocationMutable(state, owner, continuation.limboIndex, now, tools);
    return;
  }
  if (continuation.kind === 'action') applyAuthorActionMutable(state, owner, card, now, tools, continuation.effectOverride);
  else if (continuation.kind === 'entry') {
    applyAuthorEntryMutable(state, owner, card, continuation.slot, now, tools);
    revealInvocationMutable(state, owner, continuation.limboIndex, now, tools);
  } else if (continuation.kind === 'placed-entry') {
    applyAuthorEntryMutable(state, owner, card, continuation.slot, now, tools);
  } else if (continuation.kind === 'sibilla') {
    queueEffect(state, { actorId: owner.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'sibilla-redraw', targetCardId: continuation.drawnId });
  } else if (continuation.kind === 'orias') {
    queueEffect(state, { actorId: owner.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'orias-draw' });
  } else {
    queueEffect(state, { actorId: owner.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'ora-replace', targetCardId: continuation.revealedId, targetIndex: continuation.targetIndex });
  }
}
function karmaExplanation(state: GameState, effect: PendingAuthorEffect): string {
  const owner = state.players.find(player => player.id === effect.targetPlayerId)!;
  const card = owner.piles.flat().find(card => card.instanceId === effect.targetCardId);
  const name = card ? CARD_DEFINITIONS[card.definitionId].name : 'il Demone';
  const target = `${name} di ${owner.name}`;
  return effect.karmaContinuation?.kind === 'sibilla'
    ? `annulla il cambio della carta appena pescata con ${target} e blocca ${name} fino a fine turno. La pescata normale resta valida.`
    : `annulla questa attivazione dell'effetto di ${target} e blocca ${name} fino a fine turno.`;
}
function nextKarmaOfferMutable(state: GameState, effect: PendingAuthorEffect, now: number, tools: EffectTools): void {
  while (effect.reactionQueue?.length) {
    const actorId = effect.reactionQueue.shift()!;
    const actor = state.players.find(player => player.id === actorId);
    const magic = actor && karmaCard(actor);
    if (!actor || !magic) continue;
    state.pendingEffect = { ...effect, actorId, sourceCardId: magic.instanceId, sourceDefinitionId: magic.definitionId, kind: 'magic-karma-offer' };
    tools.event(state, 'magicReactionPrompt', `Karma istantaneo: ${actor.name} puo reagire. Se conferma, ${karmaExplanation(state, effect)}`, now, actorId);
    return;
  }
  const continuation = effect.karmaContinuation!;
  state.pendingEffect = null;
  resumeKarmaContinuationMutable(state, continuation, now, tools);
  if (!state.pendingEffect) finishEffect(state);
}
function beginKarmaReactionMutable(state: GameState, owner: PlayerState, card: CardInstance, continuation: NonNullable<PendingAuthorEffect['karmaContinuation']>, now: number, tools: EffectTools, skipSpecchio = false): boolean {
  if (card.blocked) return true;
  if (!skipSpecchio && beginSpecchioMutable(state, owner, card, now, tools, { mirrorContinuation: continuation })) return true;
  const ownerIndex = state.players.findIndex(player => player.id === owner.id);
  const reactionQueue = state.players.map((_, offset) => state.players[(ownerIndex + offset + 1) % state.players.length].id)
    .filter(actorId => Boolean(karmaCard(state.players.find(player => player.id === actorId)!)));
  if (!reactionQueue.length) return false;
  const actorId = reactionQueue.shift()!;
  const magic = karmaCard(state.players.find(player => player.id === actorId)!)!;
  const pending: PendingAuthorEffect = { actorId, sourceCardId: magic.instanceId, sourceDefinitionId: magic.definitionId, kind: 'magic-karma-offer', targetCardId: card.instanceId, targetPlayerId: owner.id, reactionQueue, karmaContinuation: continuation };
  queueEffect(state, pending);
    tools.event(state, 'magicReactionPrompt', `Karma istantaneo: ${state.players.find(player => player.id === actorId)!.name} puo reagire. Se conferma, ${karmaExplanation(state, pending)}`, now, actorId);
  return true;
}
export function beginKarmaForActionMutable(state: GameState, owner: PlayerState, card: CardInstance, now: number, tools: EffectTools, effectOverride?: CardDefinition['effect']): boolean {
  return beginKarmaReactionMutable(state, owner, card, { kind: 'action', ownerId: owner.id, cardId: card.instanceId, ...(effectOverride ? { effectOverride } : {}) }, now, tools);
}
export function beginKarmaForEntryMutable(state: GameState, owner: PlayerState, card: CardInstance, slot: number, limboIndex: number, now: number, tools: EffectTools): boolean {
  return beginKarmaReactionMutable(state, owner, card, { kind: 'entry', ownerId: owner.id, cardId: card.instanceId, slot, limboIndex }, now, tools);
}
function beginKarmaForPlacedEntryMutable(state: GameState, owner: PlayerState, card: CardInstance, slot: number, now: number, tools: EffectTools): boolean {
  return beginKarmaReactionMutable(state, owner, card, { kind: 'placed-entry', ownerId: owner.id, cardId: card.instanceId, slot }, now, tools);
}
function pranayamaCard(player: PlayerState): CardInstance | undefined {
  return player.hand.find(card => CARD_DEFINITIONS[card.definitionId].effect === 'author-magic-pranayama');
}
function nextPranayamaOfferMutable(state: GameState, effect: PendingAuthorEffect, now: number, tools: EffectTools): void {
  while (effect.reactionQueue?.length) {
    const actorId = effect.reactionQueue.shift()!;
    const actor = state.players.find(player => player.id === actorId);
    const card = actor ? pranayamaCard(actor) : undefined;
    if (!actor || !card) continue;
    state.pendingEffect = { ...effect, actorId, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'magic-pranayama-offer' };
    tools.event(state, 'magicReactionPrompt', `Pranayama: ${actor.name} può sostituire la pescata scegliendo fra le prime due carte.`, now, actor.id);
    return;
  }
  const drawer = state.players.find(player => player.id === effect.targetPlayerId)!;
  state.pendingEffect = null;
  const drawn = tools.draw(state, drawer);
  tools.event(state, 'draw', drawn ? `${drawer.name} pesca una risorsa.` : `${drawer.name} non può pescare.`, now, drawer.id);
}
export function beginPranayamaDrawMutable(state: GameState, drawer: PlayerState, now: number, tools: EffectTools): boolean {
  if (state.supply.length < 2) return false;
  const drawerIndex = state.players.findIndex(player => player.id === drawer.id);
  const reactionQueue = state.players.slice(1).map((_, offset) => state.players[(drawerIndex + offset + 1) % state.players.length].id)
    .filter(actorId => {
      const actor = state.players.find(player => player.id === actorId)!;
      return Boolean(pranayamaCard(actor));
    });
  if (!reactionQueue.length) return false;
  const seed: PendingAuthorEffect = { actorId: '', sourceCardId: '', sourceDefinitionId: 'author-magic-pranayama', kind: 'magic-pranayama-offer', targetPlayerId: drawer.id, reactionQueue };
  nextPranayamaOfferMutable(state, seed, now, tools);
  return true;
}
export function triggerSibillaAfterDrawMutable(state: GameState, player: PlayerState, drawn: CardInstance, now: number, tools: EffectTools): void {
  const source = activeEffect(player, 'author-sibilla');
  if (!source || player.effectUses.sibillaChangedTurn === state.turnNumber) return;
  if (beginKarmaReactionMutable(state, player, source, { kind: 'sibilla', ownerId: player.id, cardId: source.instanceId, drawnId: drawn.instanceId }, now, tools)) return;
  queueEffect(state, { actorId: player.id, sourceCardId: source.instanceId, sourceDefinitionId: source.definitionId, kind: 'sibilla-redraw', targetCardId: drawn.instanceId });
  tools.event(state, 'passiveEffectPrompt', 'Sibilla: puoi rimescolare la Risorsa appena pescata e pescarne una nuova.', now, player.id);
}
export function triggerOriasAfterStarshifterMutable(state: GameState, player: PlayerState, now: number, tools: EffectTools): void {
  const pile = player.piles.find(pile => { const top = pile.at(-1); return top && !top.blocked && (CARD_DEFINITIONS[top.definitionId].effect === 'author-orias' || top.copiedEffect === 'author-orias'); });
  const source = pile?.at(-1);
  if (!source || source.blocked || !pile!.some(card => card.instanceId !== source.instanceId && CARD_DEFINITIONS[card.definitionId].stars === 1) || player.hand.length >= PRESET.handLimit || state.supply.length === 0) return;
  if (beginKarmaReactionMutable(state, player, source, { kind: 'orias', ownerId: player.id, cardId: source.instanceId }, now, tools)) return;
  queueEffect(state, { actorId: player.id, sourceCardId: source.instanceId, sourceDefinitionId: source.definitionId, kind: 'orias-draw' });
  tools.event(state, 'passiveEffectPrompt', 'Orias: pescare una carta per effetto di ORIAS?', now, player.id);
}
export function triggerOraAfterRevealMutable(state: GameState, player: PlayerState, revealed: CardInstance, index: number, now: number, tools: EffectTools): boolean {
  const source = activeEffect(player, 'author-ora');
  if (!source || state.currentPlayerId !== player.id || player.effectUses.oraUsedTurn === state.turnNumber || state.invocations.length === 0) return false;
  if (beginKarmaReactionMutable(state, player, source, { kind: 'ora', ownerId: player.id, cardId: source.instanceId, revealedId: revealed.instanceId, targetIndex: index }, now, tools)) return true;
  queueEffect(state, { actorId: player.id, sourceCardId: source.instanceId, sourceDefinitionId: source.definitionId, kind: 'ora-replace', targetCardId: revealed.instanceId, targetIndex: index });
  tools.event(state, 'passiveEffectPrompt', `Ora: puoi sostituire ${CARD_DEFINITIONS[revealed.definitionId].name} senza attivarla.`, now, player.id);
  return true;
}
function fateKind(card: CardInstance): PendingAuthorEffect['kind'] | undefined {
  const effect = CARD_DEFINITIONS[card.definitionId].effect;
  if (effect === 'author-fate-good-samaritan') return 'fate-good-samaritan';
  if (effect === 'author-fate-holy-inquisition') return 'fate-holy-inquisition';
}
function goodSamaritanActions(state: GameState, player: PlayerState): Extract<GameAction, { type: 'resolveFateGive' }>[] {
  const targets = state.players.filter(target => target.id !== player.id);
  return player.hand.flatMap(card => targets.map(target => ({ type: 'resolveFateGive' as const, cardId: card.instanceId, targetId: target.id })));
}
function holyInquisitionActions(player: PlayerState): Extract<GameAction, { type: 'resolveFateDemon' }>[] {
  return player.piles.flatMap(pile => pile.at(-1) ? [{ type: 'resolveFateDemon' as const, cardId: pile.at(-1)!.instanceId }] : []);
}
function beginFateMutable(state: GameState, player: PlayerState, card: CardInstance, index: number, now: number, tools: EffectTools): boolean {
  const kind = fateKind(card);
  if (!kind) return false;
  const limboIndex = state.limbo.findIndex(candidate => candidate.instanceId === card.instanceId);
  if (limboIndex >= 0) state.limbo.splice(limboIndex, 1);
  state.discard.push(card);
  const hasChoice = kind === 'fate-good-samaritan' ? goodSamaritanActions(state, player).length > 0 : holyInquisitionActions(player).length > 0;
  if (!hasChoice) {
    tools.event(state, 'fateResolved', `${CARD_DEFINITIONS[card.definitionId].name}: nessun bersaglio disponibile; l’Imprevisto non produce altri effetti.`, now, player.id);
    return false;
  }
  queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind, targetIndex: index });
  tools.event(state, 'fatePrompt', `${CARD_DEFINITIONS[card.definitionId].name}: completa la scelta dell’Imprevisto.`, now, player.id);
  return true;
}
export function activateRevealedFateMutable(state: GameState, player: PlayerState, card: CardInstance, now: number, tools: EffectTools): void {
  const kind = fateKind(card);
  state.discard.push(card);
  if (!kind) return;
  const hasChoice = kind === 'fate-good-samaritan' ? goodSamaritanActions(state, player).length > 0 : holyInquisitionActions(player).length > 0;
  if (!hasChoice) {
    tools.event(state, 'fateResolved', `${CARD_DEFINITIONS[card.definitionId].name}: nessun bersaglio disponibile; il Fato non produce altri effetti.`, now, player.id);
    return;
  }
  queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind });
  tools.event(state, 'fatePrompt', `${CARD_DEFINITIONS[card.definitionId].name}: attivato dall'Anello di Salomone; completa la scelta.`, now, player.id);
}
/** Reveals until a Demon fills the vacated Limbo slot or a resumable choice pauses the sequence. */
export function revealInvocationMutable(state: GameState, player: PlayerState, index: number, now: number, tools: EffectTools): void {
  while (state.invocations.length) {
    const revealed = state.invocations.shift()!;
    state.limbo.splice(index, 0, revealed);
    if (aleReveal(state, player, revealed)) return;
    if (triggerOraAfterRevealMutable(state, player, revealed, index, now, tools)) return;
    const forced = FORCED_ENTRY_DEMON_IDS.includes(revealed.definitionId);
    if (forced) {
      queueEffect(state, { actorId: player.id, sourceCardId: revealed.instanceId, sourceDefinitionId: revealed.definitionId, kind: 'forced-entry-place', targetCardId: revealed.instanceId, targetIndex: index });
      tools.event(state, 'forcedEntryPrompt', `${CARD_DEFINITIONS[revealed.definitionId].name}: rivelato, deve entrare nella Cerchia; scegli lo Slot.`, now, player.id);
      return;
    }
    if (CARD_DEFINITIONS[revealed.definitionId].category === 'demon') return;
    if (beginFateMutable(state, player, revealed, index, now, tools)) return;
  }
}
/** Resume the same public revelation after Ale Ora has declined to replace it. */
export function resumeAleRevelationMutable(state: GameState, player: PlayerState, card: CardInstance, now: number, tools: EffectTools): void {
  if (aleRevealWithoutOra(state, player, card)) return;
  if (aleFateOffer(state, player, card)) return;
  resolveAleFateMutable(state, player, card, now, tools);
}
export function resolveAleFateMutable(state: GameState, player: PlayerState, card: CardInstance, now: number, tools: EffectTools): void {
  if (CARD_DEFINITIONS[card.definitionId].category === 'fate') {
    const index = state.limbo.indexOf(card);
    if (!beginFateMutable(state, player, card, index, now, tools)) revealInvocationMutable(state, player, index, now, tools);
  }
}
function huliDiscardCandidates(state: GameState, player: PlayerState): CardInstance[] {
  const hasDiscardedStarshifter = state.discard.some(card => searchMatches(card, 'starshifter'));
  return hasDiscardedStarshifter ? player.hand : player.hand.filter(card => searchMatches(card, 'starshifter'));
}
export function canActivateAuthorAction(state: GameState, player: PlayerState, card: CardInstance, effectOverride?: CardDefinition['effect']): boolean {
  if (CARD_DEFINITIONS[card.definitionId].effect === 'ale-demon') return canActivateAle(state, player, card);
  if (card.actionUsedTurn === state.turnNumber) return false;
  if (card.blocked) return false;
  const effect = effectOverride ?? CARD_DEFINITIONS[card.definitionId].effect;
  if (effect === 'author-huli') return huliDiscardCandidates(state, player).length > 0;
  if (effect === 'author-belleth') return bellethActions(state, player).length > 0;
  if (effect === 'author-tengu') return tenguActions(state, player).length > 0;
  if (effect === 'author-tifone') {
    const pile = player.piles.find(candidate => candidate.at(-1)?.instanceId === card.instanceId);
    return Boolean(pile && pile.length > 1 && state.players.some(candidate => candidate.piles.some(candidatePile => candidatePile.length > 0)));
  }
  if (effect === 'author-boto' || effect === 'author-babi') {
    const element = effect === 'author-boto' ? 'Acqua' : 'Fuoco';
    return state.invocations.some(candidate => CARD_DEFINITIONS[candidate.definitionId].category === 'demon' && CARD_DEFINITIONS[candidate.definitionId].element === element);
  }
  if (effect === 'author-echidna') return echidnaPileActions(player).length > 0;
  if (effect === 'author-medusa') return state.supply.length > 0;
  if (effect === 'author-belzebu') {
    const pile = player.piles.find(candidate => candidate.at(-1)?.instanceId === card.instanceId);
    return Boolean(pile && pile.length > 1 && state.players.some(target => target.id !== player.id && target.hand.length > 0));
  }
  if (effect === 'author-zin') return state.discard.some(candidate => searchMatches(candidate, 'element'));
  if (effect === 'author-bunjip') return state.players.some(owner => owner.piles.some(pile => pile.at(-1) && pile.at(-1)!.instanceId !== card.instanceId));
  if (effect === 'author-samael') return state.players.flatMap(owner => owner.piles).filter(pile => pile.at(-1)).some((pile, i, all) => all.some((other, j) => i !== j && CARD_DEFINITIONS[pile.at(-1)!.definitionId].element === CARD_DEFINITIONS[other.at(-1)!.definitionId].element));
  if (effect === 'author-lucifero') { const pile=player.piles.find(pile=>pile.at(-1)?.instanceId===card.instanceId); return Boolean(pile && pile.length>1 && state.players.some(owner=>owner.piles.some(p=>p.at(-1)&&CARD_DEFINITIONS[p.at(-1)!.definitionId].timing==='E'))); }
  if (effect === 'author-euridice') return player.hand.some(card=>CARD_DEFINITIONS[card.definitionId].category==='magic') && player.piles.some(pile=>pile.at(-1)?.instanceId!==card.instanceId) && state.limbo.length>0;
  if (effect === 'author-nekomata' || effect === 'author-bafometto' || effect === 'author-yowie') return true;
  return false;
}
function tenguActions(state: GameState, player: PlayerState): Extract<GameAction, { type: 'resolveTengu' }>[] {
  return state.limbo.filter(card => {
    const definition = CARD_DEFINITIONS[card.definitionId];
    return definition.category === 'demon' && definition.element === 'Aria';
  }).flatMap(card => player.piles.flatMap((pile, slot) => pile.length < PRESET.pileLimit
    ? [{ type: 'resolveTengu' as const, cardId: card.instanceId, slot }] : []));
}
function bellethActions(state: GameState, player: PlayerState): Extract<GameAction, { type: 'resolveBelleth' }>[] {
  const targetSlots = player.piles.flatMap((pile, targetSlot) => pile.length > 0 && pile.length < PRESET.pileLimit ? [targetSlot] : []);
  if (!targetSlots.length) return [];
  return state.players.filter(source => source.id !== player.id).flatMap(source => source.piles.flatMap((pile, sourceSlot) =>
    pile.slice(0, -1).flatMap(card => targetSlots.map(targetSlot => ({ type: 'resolveBelleth' as const, cardId: card.instanceId, sourcePlayerId: source.id, sourceSlot, targetSlot })))));
}
function echidnaPileActions(player: PlayerState, selectedSlots: number[] = []): Extract<GameAction, { type: 'resolveEchidnaPile' }>[] {
  return player.piles.flatMap((pile, slot) => !selectedSlots.includes(slot) && pile.slice(0, -1).some(card => CARD_DEFINITIONS[card.definitionId].stars === 1) ? [{ type: 'resolveEchidnaPile' as const, slot }] : []);
}
function echidnaDemonActions(player: PlayerState, slot: number): Extract<GameAction, { type: 'resolveEchidna' }>[] {
  return player.piles[slot].slice(0, -1).filter(card => CARD_DEFINITIONS[card.definitionId].stars === 1).map(card => ({ type: 'resolveEchidna', cardId: card.instanceId, slot }));
}
function isAirTribute(card: CardInstance): boolean {
  const definition = CARD_DEFINITIONS[card.definitionId];
  return definition.category !== 'demon' && definition.category !== 'fate' && (definition.tribute?.elements ?? [definition.element]).includes('Aria');
}
export function pendingAuthorEffectView(state: GameState, viewerId: string): PendingEffectView | null {
  const effect = state.pendingEffect;
  if (!effect || effect.actorId !== viewerId) return null;
  const player = state.players.find(player => player.id === viewerId)!;
  if (effect.kind === 'ale-choice') return alePendingView(state, viewerId);
  if (effect.kind === 'artifact-specchio-offer') {
    const target = [...state.discard, ...state.limbo, ...state.players.flatMap(owner => [...owner.hand, ...owner.piles.flat(), ...(owner.artifact ? [owner.artifact] : [])])].find(card => card.instanceId === effect.targetCardId);
    return { actorId: player.id, sourceCardId: effect.sourceCardId, sourceName: 'Specchio nero', kind: effect.kind, prompt: `Vuoi annullare l’effetto di ${target ? CARD_DEFINITIONS[target.definitionId].name : 'questa carta'} e scartarla insieme allo Specchio?`, options: [] };
  }
  if (effect.kind === 'artifact-succo-wake') return { actorId: player.id, sourceCardId: effect.sourceCardId, sourceName: 'Succo di demone', kind: effect.kind, prompt: 'Hai rivelato un Elemento: vuoi risvegliare un Demone addormentato?', options: [] };
  if (effect.kind === 'artifact-abadir') return {
    actorId: player.id, sourceCardId: effect.sourceCardId, sourceName: 'Abadir', kind: effect.kind,
    prompt: state.boss?.revealed ? 'Vuoi mettere il Boss in fondo al mazzo e voltare il prossimo?' : 'Guarda privatamente il Boss coperto, poi chiudi.',
    ...(state.boss ? { bossPreview: structuredClone(state.boss) } : {}), options: [],
  };
  if (effect.kind === 'artifact-unto-target') return {
    actorId: player.id, sourceCardId: effect.sourceCardId, sourceName: "L'unto", kind: effect.kind, prompt: 'Scegli un Demone di un Magista senza Demoni addormentati.',
    options: state.players.filter(owner => !owner.piles.flat().some(card => card.blocked)).flatMap(owner => owner.piles.flatMap(pile => pile.at(-1) ? [{ definitionId: pile.at(-1)!.definitionId, cardId: pile.at(-1)!.instanceId, count: 1 }] : [])),
  };
  if (effect.kind === 'hand-overflow') return {
    actorId: player.id, sourceCardId: effect.sourceCardId, sourceName: 'Limite mano', kind: effect.kind,
    prompt: `Hai ${player.hand.length} carte: scegli cosa scartare fino a tornare a ${aleHandLimit(player)}.`,
    options: player.hand.map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })),
  };
  if (['el-coco-choice', 'jinn-choice', 'belfagor-offer', 'akerbeltz-rotate', 'behemoth-rotate'].includes(effect.kind)) return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: effect.kind === 'el-coco-choice' ? 'Scegli: scarta una carta per tenere El Coco nella Cerchia, oppure rimettilo nel Limbo.' : effect.kind === 'jinn-choice' ? 'Scegli: recuperare uno Spostastelle dagli scarti oppure pescare 2 Tributi.' : effect.kind === 'akerbeltz-rotate' ? 'Vuoi scoprire il Boss e ruotarlo di 2 posizioni in senso orario?' : effect.kind === 'behemoth-rotate' ? 'Vuoi ruotare il Boss coperto di 1 posizione prima della sfida?' : 'Vuoi bloccare il Demone appena entrato e annullarne l’effetto Entrata? Belfagor verra bloccato.', options: [],
  };
  if (['krampus-limbo', 'leprechaun-artifact', 'bunjip-target', 'el-coco-discard', 'samael-first', 'samael-second', 'lucifero-cost', 'lucifero-entry', 'euridice-cost', 'euridice-active', 'euridice-limbo'].includes(effect.kind)) {
    let cards: CardInstance[] = [];
    if (effect.kind === 'krampus-limbo') { const reserved = new Set(state.effectQueue.filter(item => item.kind === 'forced-entry-place').map(item => item.targetCardId)); cards = state.limbo.filter(card => CARD_DEFINITIONS[card.definitionId].stars === 1 && !reserved.has(card.instanceId)); }
    else if (effect.kind === 'leprechaun-artifact') cards = state.players.flatMap(owner => owner.artifact ? [owner.artifact] : []);
    else if (effect.kind === 'bunjip-target') cards = state.players.flatMap(owner => owner.piles.flatMap(pile => pile.at(-1) ? [pile.at(-1)!] : [])).filter(card => card.instanceId !== effect.sourceCardId);
    else if (effect.kind === 'el-coco-discard') cards = player.hand;
    else if (effect.kind === 'euridice-cost') cards = player.hand.filter(card => CARD_DEFINITIONS[card.definitionId].category === 'magic');
    else if (effect.kind === 'euridice-active') cards = player.piles.flatMap(pile => pile.at(-1) ? [pile.at(-1)!] : []).filter(card => card.instanceId !== effect.sourceCardId);
    else if (effect.kind === 'samael-first') cards = state.players.flatMap(owner => owner.piles.flatMap(pile => pile.at(-1) ? [pile.at(-1)!] : [])).filter(card => card.instanceId !== effect.sourceCardId);
    else if (effect.kind === 'samael-second') { const firstOwner = state.players.find(owner => owner.piles.some(pile => pile.some(card => card.instanceId === effect.targetCardId))); const first = firstOwner?.piles.flat().find(card => card.instanceId === effect.targetCardId); cards = state.players.filter(owner => owner.id !== firstOwner?.id).flatMap(owner => owner.piles.flatMap(pile => pile.at(-1) ? [pile.at(-1)!] : [])).filter(card => first && CARD_DEFINITIONS[card.definitionId].element === CARD_DEFINITIONS[first.definitionId].element); }
    else if (effect.kind === 'lucifero-cost') cards = player.piles.find(pile => pile.at(-1)?.instanceId === effect.sourceCardId)?.slice(0, -1) ?? [];
    else if (effect.kind === 'lucifero-entry') cards = state.players.flatMap(owner => owner.piles.flatMap(pile => pile.at(-1) ? [pile.at(-1)!] : [])).filter(card => CARD_DEFINITIONS[card.definitionId].timing === 'E' && !card.blocked);
    else if (effect.kind === 'euridice-limbo') cards = state.limbo.filter(card => CARD_DEFINITIONS[card.definitionId].stars <= (effect.targetIndex ?? 0));
    return { actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind, prompt: 'Completa la scelta richiesta dall’effetto.', options: cards.map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })) };
  }
  if (effect.kind === 'raktabija-save') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Vuoi scartare una carta invece di liberare Raktabija?', options: [],
  };
  if (effect.kind === 'raktabija-discard') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli una carta dalla tua mano da scartare: Raktabija resta attivo.',
    options: player.hand.map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })),
  };
  if (effect.kind === 'windigo-cost' || effect.kind === 'kappa-release') {
    const cards = effect.kind === 'windigo-cost'
      ? player.piles.find(pile => pile.at(-1)?.instanceId === effect.sourceCardId)?.slice(0, -1) ?? []
      : state.players.filter(owner => !protectedFromSource(state, owner, effect)).flatMap(owner => owner.piles.flatMap(pile => pile.at(-1) && CARD_DEFINITIONS[pile.at(-1)!.definitionId].stars === 1 ? [pile.at(-1)!] : []));
    return { actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: effect.kind === 'windigo-cost' ? 'Scegli un Demone sotto Windigo da liberare.' : 'Scegli un Demone attivo LV1 da liberare.',
      options: cards.map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })) };
  }
  if (['block-demon', 'unblock-demon', 'block-pile', 'unblock-pile'].includes(effect.kind)) {
    const blocking = effect.kind === 'block-demon' || effect.kind === 'block-pile';
    const cards = state.players.filter(owner => !blocking || !protectedFromSource(state, owner, effect)).flatMap(owner => owner.piles.flatMap(pile => {
      const top = pile.at(-1);
      return top && (blocking ? pile.some(card => !card.blocked) : pile.some(card => card.blocked)) ? [top] : [];
    }));
    return { actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: effect.kind === 'block-pile' || effect.kind === 'block-demon' ? 'Scegli il Demone attivo che identifica la Pila da bloccare.' : effect.kind === 'unblock-pile' ? 'Scegli il Demone attivo della Pila da sbloccare.' : 'Scegli un Demone bloccato da sbloccare.',
      options: cards.map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })) };
  }
  if (effect.kind === 'mammon-draw' || effect.kind === 'kraken-draw' || effect.kind === 'banshee-draw' || effect.kind === 'leviatano-draw') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: effect.kind === 'mammon-draw' ? 'È stata usata una Magia: vuoi pescare una carta?' : effect.kind === 'kraken-draw' ? 'Un Magista ha preso carte dagli scarti: vuoi pescare una carta?' : effect.kind === 'banshee-draw' ? 'È stata rubata una carta dalla mano di un Magista: vuoi pescare una carta?' : 'Un Demone è stato bloccato: vuoi pescare una carta?',
    options: [],
  };
  if (effect.kind === 'arpia-limbo') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli un Demone LV1 dal Limbo da mettere sotto Arpia.',
    options: state.limbo.filter(card => CARD_DEFINITIONS[card.definitionId].category === 'demon' && CARD_DEFINITIONS[card.definitionId].stars === 1)
      .map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })),
  };
  if (effect.kind === 'belzebu-cost') {
    const pile = player.piles.find(candidate => candidate.at(-1)?.instanceId === effect.sourceCardId);
    return { actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: 'Scegli un Demone sotto Belzebù da liberare come costo.',
      options: (pile?.slice(0, -1) ?? []).map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })) };
  }
  if (effect.kind === 'belzebu-target' || effect.kind === 'lilith-target') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: effect.kind === 'belzebu-target' ? 'Scegli il Magista di cui guardare privatamente la mano.' : 'Scegli il Magista avversario dalla cui Cerchia prendere un Demone.',
    options: state.players.filter(target => target.id !== player.id && (effect.kind === 'belzebu-target' ? target.hand.length > 0 : target.piles.some(pile => pile.length > 0)))
      .map(target => ({ definitionId: effect.sourceDefinitionId, count: 1, targetPlayerId: target.id, targetPlayerName: target.name })),
  };
  if (effect.kind === 'belzebu-steal') {
    const target = state.players.find(candidate => candidate.id === effect.targetPlayerId)!;
    return { actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: `Guarda la mano di ${target.name} e scegli la carta da rubare.`,
      options: target.hand.map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId, targetPlayerId: target.id, targetPlayerName: target.name })) };
  }
  if (effect.kind === 'lilith-cost') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli una carta Aria dalla tua mano da scartare come costo.',
    options: player.hand.filter(isAirTribute).map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })),
  };
  if (effect.kind === 'lilith-demon') {
    const target = state.players.find(candidate => candidate.id === effect.targetPlayerId)!;
    return { actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: `Scegli un Demone nella Cerchia di ${target.name}.`,
      options: target.piles.flatMap((pile, sourceSlot) => pile.map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId, sourcePlayerId: target.id, sourcePlayerName: target.name, sourceSlot }))) };
  }
  if (effect.kind === 'lilith-slot') {
    const target = state.players.find(candidate => candidate.id === effect.targetPlayerId)!;
    const card = target.piles.flat().find(candidate => candidate.instanceId === effect.targetCardId)!;
    return { actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: `Scegli lo Slot della tua Cerchia in cui aggiungere ${CARD_DEFINITIONS[card.definitionId].name}.`,
      options: player.piles.flatMap((pile, targetSlot) => pile.length < PRESET.pileLimit ? [{ definitionId: card.definitionId, count: 1, cardId: card.instanceId, targetSlot }] : []) };
  }
  if (effect.kind === 'forced-entry-place') {
    const card = state.limbo.find(candidate => candidate.instanceId === effect.targetCardId);
    return { actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: 'Questa carta deve entrare nella Cerchia dopo essere stata rivelata. Scegli lo Slot.',
      options: card ? player.piles.map((_, slot) => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId, targetSlot: slot })) : [] };
  }
  if (effect.kind === 'tengu-place') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli un Demone Aria dal Limbo e lo Slot della tua Cerchia in cui aggiungerlo.',
    options: tenguActions(state, player).map(action => ({
      definitionId: state.limbo.find(card => card.instanceId === action.cardId)!.definitionId,
      count: 1, cardId: action.cardId, targetSlot: action.slot,
    })),
  };
  if (effect.kind === 'artifact-anello-discard') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli una Magia dalla tua mano da scartare.',
    options: player.hand.filter(card => CARD_DEFINITIONS[card.definitionId].category === 'magic').map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })),
  };
  if (effect.kind === 'artifact-anello-place') {
    const card = state.invocations.find(card => card.instanceId === effect.targetCardId);
    return {
      actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: 'Scegli lo Slot della tua Cerchia in cui far entrare il Demone rivelato.',
      options: card ? player.piles.flatMap((pile, slot) => pile.length < PRESET.pileLimit ? [{ definitionId: card.definitionId, count: 1, cardId: card.instanceId, targetSlot: slot }] : []) : [],
    };
  }
  if (effect.kind === 'artifact-sfera-order') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli quale delle prime due carte Tributo lasciare in cima al mazzo.',
    options: state.supply.slice(0, 2).map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })),
  };
  if (effect.kind === 'anemos-target') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli il Magista che deve scartare una carta.',
    options: state.players.filter(target => target.hand.length > 0).map(target => ({ definitionId: effect.sourceDefinitionId, count: 1, targetPlayerId: target.id, targetPlayerName: target.name })),
  };
  if (effect.kind === 'pazuzu-target' || effect.kind === 'nue-target' || effect.kind === 'ziz-target' || effect.kind === 'ammit-target') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: effect.kind === 'pazuzu-target' ? `Scegli il Magista da cui rubare ${effect.stealCount} carte casuali (una per ogni Demone Aria nella pila, incluso Pazuzu).` : effect.kind === 'nue-target' ? 'Scegli il Magista da cui rubare una carta casuale.' : effect.kind === 'ziz-target' ? 'Scegli il Magista da cui prendere due carte casuali.' : 'Scegli il Magista che deve liberare un proprio Demone attivo.',
    options: state.players.filter(target => effect.kind === 'ammit-target' ? !protectedFromSource(state, target, effect) && target.piles.some(pile => pile.length > 0) : target.id !== player.id && target.hand.length > 0)
      .map(target => ({ definitionId: effect.sourceDefinitionId, count: 1, targetPlayerId: target.id, targetPlayerName: target.name })),
  };
  if (effect.kind === 'ammit-release' || effect.kind === 'tifone-target') {
    const owners = effect.kind === 'ammit-release' ? [player] : state.players;
    return {
      actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: effect.kind === 'ammit-release' ? 'Scegli un tuo Demone attivo da liberare.' : 'Scegli un Demone attivo da liberare.',
      options: owners.filter(owner => !protectedFromSource(state, owner, effect)).flatMap(owner => owner.piles.flatMap(pile => pile.at(-1) ? [{ definitionId: pile.at(-1)!.definitionId, count: 1, cardId: pile.at(-1)!.instanceId, targetPlayerId: owner.id, targetPlayerName: owner.name }] : [])),
    };
  }
  if (effect.kind === 'tifone-cost') {
    const pile = player.piles.find(candidate => candidate.at(-1)?.instanceId === effect.sourceCardId);
    return {
      actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: 'Scegli un Demone sotto Tifone da liberare come costo.',
      options: (pile?.slice(0, -1) ?? []).map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })),
    };
  }
  if (effect.kind === 'demon-swap') {
    const element = CARD_DEFINITIONS[effect.sourceDefinitionId].effect === 'author-boto' ? 'Acqua' : 'Fuoco';
    return {
      actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: `Scegli un Demone ${element} dal mazzo Evocazioni con cui sostituire questa carta.`,
      options: state.invocations.filter(card => CARD_DEFINITIONS[card.definitionId].category === 'demon' && CARD_DEFINITIONS[card.definitionId].element === element)
        .map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId })),
    };
  }
  if (effect.kind === 'artifact-target' || effect.kind === 'artifact-swap-first' || effect.kind === 'artifact-swap-second') {
    const excluded = effect.targetCardId;
    return {
      actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: effect.kind === 'artifact-target' ? 'Scegli il Manufatto attivo da distruggere.' : 'Scegli un Manufatto attivo da scambiare.',
      options: state.players.filter(owner => owner.artifact && owner.artifact.instanceId !== excluded).map(owner => ({ definitionId: owner.artifact!.definitionId, count: 1, cardId: owner.artifact!.instanceId, targetPlayerId: owner.id, targetPlayerName: owner.name })),
    };
  }
  if (effect.kind === 'hocus-move') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: `Sposta fino a ${2 - (effect.hocusMovedIds?.length ?? 0)} Demoni non attivi fra le tue pile, oppure termina.`,
    options: hocusActions(player, effect.hocusMovedIds).map(action => ({
      definitionId: player.piles.flat().find(card => card.instanceId === action.cardId)!.definitionId,
      count: 1, cardId: action.cardId!, targetSlot: action.slot,
      sourceSlot: player.piles.findIndex(pile => pile.some(card => card.instanceId === action.cardId)),
    })),
  };
  if (effect.kind === 'echidna-pile') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: effect.selectedSlots?.length ? 'Scegli una seconda Pila diversa, oppure termina.' : 'Scegli una Pila che contiene almeno un Demone LV1 non attivo.',
    options: echidnaPileActions(player, effect.selectedSlots).map(action => ({ definitionId: effect.sourceDefinitionId, count: 1, sourceSlot: action.slot })),
  };
  if (effect.kind === 'echidna-demon') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: `Scegli il Demone LV1 da portare in cima alla Pila ${(effect.targetIndex ?? 0) + 1}.`,
    options: echidnaDemonActions(player, effect.targetIndex!).map(action => {
      const card = player.piles[action.slot!].find(candidate => candidate.instanceId === action.cardId)!;
      return { definitionId: card.definitionId, count: 1, cardId: card.instanceId, sourceSlot: action.slot };
    }),
  };
  if (effect.kind === 'magic-stella-offer') {
    const target = state.discard.find(card => card.instanceId === effect.targetCardId);
    return {
      actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: `Vuoi annullare l’attivazione di ${target ? CARD_DEFINITIONS[target.definitionId].name : 'questo Spostastelle'}?`,
      options: target ? [{ definitionId: target.definitionId, count: 1, cardId: target.instanceId }] : [],
    };
  }
  if (effect.kind === 'magic-karma-offer') {
    const target = state.players.flatMap(player => player.piles.flat()).find(card => card.instanceId === effect.targetCardId);
    return {
      actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: `Vuoi usare Karma istantaneo? Se confermi, ${karmaExplanation(state, effect)}`,
      options: target ? [{ definitionId: target.definitionId, count: 1, cardId: target.instanceId, targetPlayerId: effect.targetPlayerId }] : [],
    };
  }
  if (effect.kind === 'magic-pranayama-offer') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: `Vuoi attivare Pranayama sulla pescata di ${state.players.find(player => player.id === effect.targetPlayerId)?.name ?? 'un altro Magista'}?`, options: [],
  };
  if (effect.kind === 'magic-pranayama-choose') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli una delle prime due carte da tenere. L’altra verrà data al Magista che aveva scelto di pescare.',
    options: state.supply.slice(0, 2).map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId, targetPlayerId: effect.targetPlayerId })),
  };
  if (effect.kind === 'pazuzu-return') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli una carta dalla tua intera mano aggiornata da restituire al Magista derubato.',
    options: player.hand.map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId, targetPlayerId: effect.targetPlayerId })),
  };
  if (effect.kind === 'magic-abracadabra-give') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli una carta della tua nuova mano da dare al Magista con cui l’hai scambiata.',
    options: player.hand.map(card => ({ definitionId: card.definitionId, count: 1, cardId: card.instanceId, targetPlayerId: effect.targetCardId })),
  };
  if (effect.kind === 'fate-good-samaritan') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli una carta della tua mano e un altro Magista a cui darla.',
    options: goodSamaritanActions(state, player).map(action => {
      const card = player.hand.find(candidate => candidate.instanceId === action.cardId)!;
      const target = state.players.find(candidate => candidate.id === action.targetId)!;
      return { definitionId: card.definitionId, count: 1, cardId: card.instanceId, targetPlayerId: target.id, targetPlayerName: target.name };
    }),
  };
  if (effect.kind === 'fate-holy-inquisition') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
    prompt: 'Scegli un tuo Demone attivo da rimettere nel mazzo Evocazioni.',
    options: holyInquisitionActions(player).map(action => {
      const card = player.piles.flat().find(candidate => candidate.instanceId === action.cardId)!;
      return { definitionId: card.definitionId, count: 1, cardId: card.instanceId };
    }),
  };
  if (effect.kind === 'sibilla-redraw' || effect.kind === 'orias-draw' || effect.kind === 'ora-replace') {
    const target = effect.targetCardId && (player.hand.find(card => card.instanceId === effect.targetCardId) ?? state.limbo.find(card => card.instanceId === effect.targetCardId));
    return {
      actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name, kind: effect.kind,
      prompt: effect.kind === 'sibilla-redraw' ? 'Rimescolare la Risorsa appena pescata e pescarne una nuova?'
        : effect.kind === 'orias-draw' ? 'Pescare una carta per effetto di ORIAS?'
        : 'Rimescolare la carta Evocazione rivelata e rivelare la successiva?',
      options: target ? [{ definitionId: target.definitionId, count: 1, cardId: target.instanceId }] : [],
    };
  }
  if (effect.kind === 'belleth-move') return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name,
    kind: effect.kind,
    options: bellethActions(state, player).map(action => {
      const source = state.players.find(candidate => candidate.id === action.sourcePlayerId)!;
      const card = source.piles[action.sourceSlot].find(candidate => candidate.instanceId === action.cardId)!;
      return { definitionId: card.definitionId, count: 1, cardId: card.instanceId, sourcePlayerId: source.id, sourcePlayerName: source.name, sourceSlot: action.sourceSlot, targetSlot: action.targetSlot };
    }),
  };
  const cards = effect.kind === 'search-supply' ? state.supply : effect.kind === 'recover-starshifter' || effect.kind === 'choose-discard' ? state.discard : effect.kind === 'discard-one' ? player.hand : huliDiscardCandidates(state, player);
  const counts = new Map<string, number>();
  for (const card of cards) if (searchMatches(card, effect.search!)) counts.set(card.definitionId, (counts.get(card.definitionId) ?? 0) + 1);
  return {
    actorId: effect.actorId, sourceCardId: effect.sourceCardId, sourceName: CARD_DEFINITIONS[effect.sourceDefinitionId].name,
    kind: effect.kind, options: [...counts].sort(([left], [right]) => left.localeCompare(right)).map(([definitionId, count]) => ({ definitionId, count })),
  };
}
export function hocusActions(player: PlayerState, moved: string[] = []): Extract<GameAction, { type: 'resolveHocus' }>[] {
  const actions: Extract<GameAction, { type: 'resolveHocus' }>[] = [];
  if (moved.length >= 2) return actions;
  player.piles.forEach((pile, sourceSlot) => {
    for (const card of pile.slice(0, -1)) if (!moved.includes(card.instanceId)) player.piles.forEach((target, slot) => {
      if (slot !== sourceSlot && target.length > 0 && target.length < PRESET.pileLimit) actions.push({ type: 'resolveHocus', cardId: card.instanceId, slot });
    });
  });
  return actions;
}

export function authorEffectLegalActions(state: GameState, actorId: string): GameAction[] {
  if (state.pendingEffect?.kind === 'ale-choice') return aleLegalChoices(state, actorId);
  if (state.pendingEffect && ['artifact-specchio-offer', 'artifact-succo-wake'].includes(state.pendingEffect.kind) && state.pendingEffect.actorId === actorId) return [{ type: 'resolveOptionalEffect', accept: true }, { type: 'resolveOptionalEffect', accept: false }];
  if (state.pendingEffect?.kind === 'artifact-abadir' && state.pendingEffect.actorId === actorId) return state.boss?.revealed ? [{ type: 'resolveOptionalEffect', accept: true }, { type: 'resolveOptionalEffect', accept: false }] : [{ type: 'resolveOptionalEffect', accept: false }];
  if (state.pendingEffect?.kind === 'artifact-unto-target' && state.pendingEffect.actorId === actorId) return pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveDemonCard', cardId: option.cardId! }));
  if (state.pendingEffect?.kind === 'hand-overflow' && state.pendingEffect.actorId === actorId) return state.players.find(player => player.id === actorId)!.hand.map(card => ({ type: 'resolveDemonCard', cardId: card.instanceId }));
  if (state.pendingEffect?.actorId === actorId && ['akerbeltz-rotate', 'behemoth-rotate'].includes(state.pendingEffect.kind)) { const values = state.pendingEffect.kind === 'akerbeltz-rotate' ? [-2,-1,0,1,2] as const : [-1,0,1] as const; return values.map(steps => ({ type: 'resolveDemonRotation' as const, steps })); }
  if (state.pendingEffect?.actorId === actorId && state.pendingEffect.kind === 'el-coco-choice') return [...(state.players.find(player => player.id === actorId)!.hand.length ? [{ type: 'resolveOptionalEffect' as const, accept: true }] : []), { type: 'resolveOptionalEffect', accept: false }];
  if (state.pendingEffect?.actorId === actorId && ['jinn-choice', 'belfagor-offer'].includes(state.pendingEffect.kind)) return [{ type: 'resolveOptionalEffect', accept: true }, { type: 'resolveOptionalEffect', accept: false }];
  if (state.pendingEffect?.actorId === actorId && ['krampus-limbo', 'leprechaun-artifact', 'bunjip-target', 'el-coco-discard', 'samael-first', 'samael-second', 'lucifero-cost', 'lucifero-entry', 'euridice-cost', 'euridice-active', 'euridice-limbo'].includes(state.pendingEffect.kind)) { const actions: GameAction[] = pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveDemonCard', cardId: option.cardId! })); if (state.pendingEffect.kind === 'krampus-limbo' && (state.pendingEffect.selectedSlots?.length ?? 0) >= 1) actions.push({ type: 'resolveOptionalEffect', accept: false }); return actions; }
  if (state.pendingEffect?.actorId === actorId && ['block-demon', 'unblock-demon', 'block-pile', 'unblock-pile'].includes(state.pendingEffect.kind)) return pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveDemonCard', cardId: option.cardId! }));
  if (state.pendingEffect?.actorId === actorId && ['windigo-cost', 'kappa-release'].includes(state.pendingEffect.kind)) return pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveDemonCard', cardId: option.cardId! }));
  if (state.pendingEffect?.kind === 'raktabija-save' && state.pendingEffect.actorId === actorId) return [{ type: 'resolveOptionalEffect', accept: true }, { type: 'resolveOptionalEffect', accept: false }];
  if (state.pendingEffect?.kind === 'raktabija-discard' && state.pendingEffect.actorId === actorId) return pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveDemonCard', cardId: option.cardId! }));
  if (state.pendingEffect?.actorId === actorId && ['mammon-draw', 'kraken-draw', 'banshee-draw', 'leviatano-draw'].includes(state.pendingEffect.kind)) return [{ type: 'resolveOptionalEffect', accept: true }, { type: 'resolveOptionalEffect', accept: false }];
  if (state.pendingEffect?.kind === 'arpia-limbo' && state.pendingEffect.actorId === actorId) return pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveDemonCard', cardId: option.cardId! }));
  if (state.pendingEffect?.actorId === actorId && ['belzebu-cost', 'belzebu-steal', 'lilith-cost', 'lilith-demon'].includes(state.pendingEffect.kind)) return pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveDemonCard', cardId: option.cardId! }));
  if (state.pendingEffect?.actorId === actorId && ['belzebu-target', 'lilith-target'].includes(state.pendingEffect.kind)) return pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveDemonPlayer', targetId: option.targetPlayerId! }));
  if (state.pendingEffect?.kind === 'lilith-slot' && state.pendingEffect.actorId === actorId) return pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveDemonSlot', slot: option.targetSlot! }));
  if (state.pendingEffect?.kind === 'forced-entry-place' && state.pendingEffect.actorId === actorId) return pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveForcedEntry', cardId: option.cardId!, slot: option.targetSlot! }));
  if (state.pendingEffect?.kind === 'echidna-pile' && state.pendingEffect.actorId === actorId) {
    const actions: GameAction[] = echidnaPileActions(state.players.find(player => player.id === actorId)!, state.pendingEffect.selectedSlots);
    if ((state.pendingEffect.selectedSlots?.length ?? 0) >= 1) actions.push({ type: 'resolveEchidna', cardId: null });
    return actions;
  }
  if (state.pendingEffect?.kind === 'echidna-demon' && state.pendingEffect.actorId === actorId) return echidnaDemonActions(state.players.find(player => player.id === actorId)!, state.pendingEffect.targetIndex!);
  if (state.pendingEffect?.kind === 'tengu-place' && state.pendingEffect.actorId === actorId) {
    return tenguActions(state, state.players.find(player => player.id === actorId)!);
  }
  if (state.pendingEffect?.kind === 'hocus-move' && state.pendingEffect.actorId === actorId) return [
    ...hocusActions(state.players.find(player => player.id === actorId)!, state.pendingEffect.hocusMovedIds), { type: 'resolveHocus', cardId: null },
  ];
  if (state.pendingEffect?.kind === 'artifact-anello-discard' && state.pendingEffect.actorId === actorId) {
    return state.players.find(player => player.id === actorId)!.hand.filter(card => CARD_DEFINITIONS[card.definitionId].category === 'magic').map(card => ({ type: 'resolveArtifactDiscard', cardId: card.instanceId }));
  }
  if (state.pendingEffect?.kind === 'artifact-anello-place' && state.pendingEffect.actorId === actorId) {
    const player = state.players.find(player => player.id === actorId)!;
    return player.piles.flatMap((pile, slot) => pile.length < PRESET.pileLimit ? [{ type: 'resolveArtifactPlace' as const, cardId: state.pendingEffect!.targetCardId!, slot }] : []);
  }
  if (state.pendingEffect?.kind === 'artifact-sfera-order' && state.pendingEffect.actorId === actorId) {
    return state.supply.slice(0, 2).map(card => ({ type: 'resolveCrystal' as const, cardId: card.instanceId }));
  }
  if (state.pendingEffect?.kind === 'anemos-target' && state.pendingEffect.actorId === actorId) {
    return state.players.filter(player => player.hand.length > 0).map(player => ({ type: 'resolveAnemosTarget', targetId: player.id }));
  }
  if (state.pendingEffect?.actorId === actorId && ['pazuzu-target', 'nue-target', 'ziz-target', 'ammit-target'].includes(state.pendingEffect.kind)) {
    return pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveDemonPlayer', targetId: option.targetPlayerId! }));
  }
  if (state.pendingEffect?.actorId === actorId && ['pazuzu-return', 'ammit-release', 'tifone-cost', 'tifone-target', 'demon-swap', 'artifact-target', 'artifact-swap-first', 'artifact-swap-second'].includes(state.pendingEffect.kind)) {
    return pendingAuthorEffectView(state, actorId)!.options.map(option => ({ type: 'resolveDemonCard', cardId: option.cardId! }));
  }
  if (state.pendingEffect?.kind === 'magic-stella-offer' && state.pendingEffect.actorId === actorId) return [{ type: 'resolveOptionalEffect', accept: true }, { type: 'resolveOptionalEffect', accept: false }];
  if (state.pendingEffect?.kind === 'magic-karma-offer' && state.pendingEffect.actorId === actorId) return [{ type: 'resolveOptionalEffect', accept: true }, { type: 'resolveOptionalEffect', accept: false }];
  if (state.pendingEffect?.kind === 'magic-pranayama-offer' && state.pendingEffect.actorId === actorId) return [{ type: 'resolveOptionalEffect', accept: true }, { type: 'resolveOptionalEffect', accept: false }];
  if (state.pendingEffect?.kind === 'magic-pranayama-choose' && state.pendingEffect.actorId === actorId) return state.supply.slice(0, 2).map(card => ({ type: 'resolvePranayama', cardId: card.instanceId }));
  if (state.pendingEffect?.kind === 'magic-abracadabra-give' && state.pendingEffect.actorId === actorId) {
    return state.players.find(player => player.id === actorId)!.hand.map(card => ({ type: 'resolveMagicGive', cardId: card.instanceId }));
  }
  if (state.pendingEffect?.actorId === actorId && ['sibilla-redraw', 'orias-draw', 'ora-replace'].includes(state.pendingEffect.kind)) {
    return [{ type: 'resolveOptionalEffect', accept: true }, { type: 'resolveOptionalEffect', accept: false }];
  }
  if (state.pendingEffect?.kind === 'belleth-move' && state.pendingEffect.actorId === actorId) {
    const player = state.players.find(player => player.id === actorId)!;
    return bellethActions(state, player);
  }
  if (state.pendingEffect?.kind === 'fate-good-samaritan' && state.pendingEffect.actorId === actorId) return goodSamaritanActions(state, state.players.find(player => player.id === actorId)!);
  if (state.pendingEffect?.kind === 'fate-holy-inquisition' && state.pendingEffect.actorId === actorId) return holyInquisitionActions(state.players.find(player => player.id === actorId)!);
  return pendingAuthorEffectView(state, actorId)?.options.map(option => ({ type: 'resolveEffect', definitionId: option.definitionId })) ?? [];
}
export function resolveAuthorEffectMutable(state: GameState, actorId: string, action: Extract<GameAction, { type: 'aleChoose' | 'resolveEffect' | 'resolveBelleth' | 'resolveOptionalEffect' | 'resolveDemonRotation' | 'resolveFateGive' | 'resolveFateDemon' | 'resolveMagicGive' | 'resolvePranayama' | 'resolveAnemosTarget' | 'resolveDemonPlayer' | 'resolveDemonCard' | 'resolveDemonSlot' | 'resolveForcedEntry' | 'resolveEchidnaPile' | 'resolveEchidna' | 'resolveArtifactDiscard' | 'resolveArtifactPlace' | 'resolveCrystal' | 'resolveTengu' | 'resolveHocus' }>, now: number, tools: EffectTools): void {
  const effect = state.pendingEffect!;
  if (action.type === 'aleChoose') { resolveAleChoice(state, actorId, action.choiceId, now, tools); return; }
  const player = state.players.find(player => player.id === actorId)!;
  if (action.type === 'resolveOptionalEffect' && effect.kind === 'artifact-specchio-offer') {
    if (!action.accept) { nextSpecchioMutable(state, effect, now, tools); return; }
    const raktabija = effect.mirrorOriginalEffect?.kind === 'raktabija-save';
    if (raktabija) {
      state.pendingEffect = effect.mirrorOriginalEffect!;
      resolveAuthorEffectMutable(state, effect.mirrorCommand!.actorId, { type: 'resolveOptionalEffect', accept: false }, now, tools);
    }
    discardMirrorCardMutable(state, effect.targetCardId!);
    discardMirrorCardMutable(state, effect.sourceCardId);
    if (!raktabija) state.pendingEffect = effect.mirrorOriginalEffect ?? null;
    const original = effect.mirrorCommand;
    if (original) {
      const owner = state.players.find(player => player.id === original.actorId)!;
      if (original.action.type === 'playMagic' || original.action.type === 'activateArtifact') {
        if (original.action.type === 'playMagic' || CARD_DEFINITIONS[effect.mirrorTargetDefinitionId!].timing === 'A') state.actionsRemaining--;
        if (original.action.type === 'playMagic') {
          for (const id of original.action.paymentIds ?? []) discardMirrorCardMutable(state, id);
          triggerMammonAfterMagicMutable(state, owner.id);
          triggerAkerbeltzAfterMagicMutable(state, owner);
        }
      }
      if (!raktabija && original.action.type === 'resolveOptionalEffect' && state.pendingEffect) {
        if (['belfagor-offer', 'magic-karma-offer', 'magic-stella-offer', 'magic-pranayama-offer'].includes(state.pendingEffect.kind)) resolveAuthorEffectMutable(state, original.actorId, { type: 'resolveOptionalEffect', accept: false }, now, tools);
        else finishEffect(state);
      }
      if (original.action.type === 'resolveDemonRotation') finishEffect(state);
      if (['challengeBoss', 'challengeMagist', 'challengePass'].includes(original.action.type)) tools.resumeCommand!(state, original.actorId, original.action);
      if (original.action.type === 'challengeShift' || original.action.type === 'challengeMagic') tools.cancelStarshifter(state, owner.id);
    } else if (effect.mirrorContinuation?.kind === 'entry') {
      const owner = state.players.find(player => player.id === effect.mirrorContinuation!.ownerId)!;
      revealInvocationMutable(state, owner, effect.mirrorContinuation.limboIndex, now, tools);
    }
    if (!state.pendingEffect) finishEffect(state);
    tools.event(state, 'artifactResolved', 'Specchio nero annulla l’effetto: carta bersaglio e Specchio negli scarti.', now, actorId);
    return;
  }
  if (action.type === 'resolveOptionalEffect' && effect.kind === 'artifact-succo-wake') {
    if (state.presetId === 'ale-beta') { state.pendingEffect = null; if (action.accept) aleWakePrompt(state, player, { instanceId: effect.sourceCardId, definitionId: effect.sourceDefinitionId }); if (!state.pendingEffect) finishEffect(state); return; }
    if (action.accept) state.pendingEffect = { ...effect, kind: 'unblock-pile' }; else finishEffect(state);
    return;
  }
  if (action.type === 'resolveOptionalEffect' && effect.kind === 'artifact-abadir') {
    if (action.accept && state.boss?.revealed) {
      state.bossDrawPile.push(state.boss);
      state.boss = state.bossDrawPile.shift() ?? null;
      if (state.boss) { state.boss.revealed = true; state.boss.orientation = 0; }
      tools.event(state, 'artifactResolved', 'Abadir: Boss in fondo al mazzo; prossimo Boss voltato.', now, actorId);
    }
    finishEffect(state); return;
  }
  if (action.type === 'resolveDemonCard' && effect.kind === 'artifact-unto-target') {
    const card = state.players.flatMap(owner => owner.piles.flat()).find(card => card.instanceId === action.cardId)!;
    blockDemonMutable(state, card, actorId);
    tools.event(state, 'artifactResolved', "L'unto: Pila del Demone scelto addormentata.", now, actorId);
    finishEffect(state); return;
  }
    if (action.type === 'resolveDemonCard' && effect.kind === 'hand-overflow') {
      const index = player.hand.findIndex(card => card.instanceId === action.cardId);
      state.discard.push(player.hand.splice(index, 1)[0]);
      tools.event(state, 'handLimitDiscard', `${player.name} scarta una carta per rispettare il limite mano.`, now, actorId);
      if (player.hand.length <= aleHandLimit(player)) finishEffect(state);
      return;
    }
  if (action.type === 'resolveDemonSlot') {
    const target = state.players.find(candidate => candidate.id === effect.targetPlayerId)!;
    const sourcePile = target.piles.find(pile => pile.some(card => card.instanceId === effect.targetCardId))!;
    const [demon] = sourcePile.splice(sourcePile.findIndex(card => card.instanceId === effect.targetCardId), 1);
    player.piles[action.slot].push(demon);
    tools.event(state, 'entryEffectResolved', `Lilith: ${CARD_DEFINITIONS[demon.definitionId].name} spostato dalla Cerchia di ${target.name} allo Slot ${action.slot + 1} di ${player.name}.`, now, actorId);
    finishEffect(state);
    return;
  }
  if (action.type === 'resolveEchidnaPile') {
    state.pendingEffect = { ...effect, kind: 'echidna-demon', targetIndex: action.slot };
    tools.event(state, 'actionEffectStep', `Echidna: Pila ${action.slot + 1} scelta; scegli un Demone LV1.`, now, actorId);
    return;
  }
  if (action.type === 'resolveEchidna') {
    if (action.cardId === null) { finishEffect(state); return; }
    const pile = player.piles[action.slot!];
    const index = pile.findIndex(card => card.instanceId === action.cardId);
    const [demon] = pile.splice(index, 1); pile.push(demon);
    const selectedSlots = [...(effect.selectedSlots ?? []), action.slot!];
    const continuation: PendingAuthorEffect = { ...effect, kind: 'echidna-pile', selectedSlots, targetIndex: undefined };
    const hasSecond = selectedSlots.length < 2 && echidnaPileActions(player, selectedSlots).length > 0;
    state.pendingEffect = null;
    tools.event(state, 'actionEffectStep', `Echidna: ${CARD_DEFINITIONS[demon.definitionId].name} portato in cima alla Pila ${action.slot! + 1}; si attiva il suo effetto Entrata.`, now, actorId);
    const definition = CARD_DEFINITIONS[demon.definitionId];
    const hasEntryEffect = definition.effect === 'entry-draw' || (definition.timing === 'E' && definition.effect !== 'none');
    if (hasEntryEffect && beginKarmaForPlacedEntryMutable(state, player, demon, action.slot!, now, tools)) {
      if (hasSecond) state.effectQueue.push(continuation);
      return;
    }
    if (definition.effect === 'entry-draw') tools.draw(state, player);
    else if (definition.timing === 'E' && definition.effect !== 'none') applyAuthorEntryMutable(state, player, demon, action.slot!, now, tools);
    if (hasSecond) {
      if (state.pendingEffect) state.effectQueue.push(continuation); else state.pendingEffect = continuation;
    } else if (!state.pendingEffect) finishEffect(state);
    return;
  }
  if (action.type === 'resolveForcedEntry') {
    const index = state.limbo.findIndex(card => card.instanceId === action.cardId);
    const [demon] = state.limbo.splice(index, 1);
    player.piles[action.slot].push(demon);
    state.pendingEffect = null;
    tools.event(state, 'forcedEntryResolved', `${CARD_DEFINITIONS[demon.definitionId].name} entra forzatamente nello Slot ${action.slot + 1}.`, now, actorId);
    if (beginKarmaForPlacedEntryMutable(state, player, demon, action.slot, now, tools)) return;
    applyAuthorEntryMutable(state, player, demon, action.slot, now, tools);
    revealInvocationMutable(state, player, effect.targetIndex ?? index, now, tools);
    if (!state.pendingEffect) finishEffect(state);
    return;
  }
  if (action.type === 'resolveTengu') {
    const index = state.limbo.findIndex(card => card.instanceId === action.cardId);
    const [demon] = state.limbo.splice(index, 1);
    player.piles[action.slot].push(demon);
    tools.event(state, 'actionEffectResolved', `Tengu: ${CARD_DEFINITIONS[demon.definitionId].name} aggiunto dal Limbo allo Slot ${action.slot + 1}.`, now, actorId);
    finishEffect(state);
    return;
  }
  if (action.type === 'resolveDemonPlayer') {
    const target = state.players.find(candidate => candidate.id === action.targetId)!;
    if (effect.kind === 'belzebu-target') {
      state.pendingEffect = { ...effect, kind: 'belzebu-steal', targetPlayerId: target.id };
      tools.event(state, 'actionEffectStep', `Belzebù: ${player.name} guarda privatamente la mano di ${target.name} e sceglie una carta.`, now, actorId);
      return;
    }
    if (effect.kind === 'lilith-target') {
      state.pendingEffect = { ...effect, kind: 'lilith-demon', targetPlayerId: target.id };
      tools.event(state, 'entryEffectStep', `Lilith: ${player.name} sceglie un Demone nella Cerchia di ${target.name}.`, now, actorId);
      return;
    }
    if (effect.kind === 'pazuzu-target') {
      const count = Math.min(effect.stealCount!, target.hand.length);
      for (let index = 0; index < count; index++) player.hand.push(target.hand.splice(Math.floor(tools.random(state) * target.hand.length), 1)[0]);
      if (count > 0) triggerBansheeAfterTheftMutable(state, player.id);
      tools.event(state, 'entryEffectStep', `Pazuzu: ${player.name} ruba ${count} carte casuali da ${target.name}; scegli una carta dalla tua mano da restituire.`, now, actorId);
      state.pendingEffect = { ...effect, kind: 'pazuzu-return', targetPlayerId: target.id };
      return;
    }
    if (effect.kind === 'nue-target') {
      player.hand.push(target.hand.splice(Math.floor(tools.random(state) * target.hand.length), 1)[0]);
      triggerBansheeAfterTheftMutable(state, player.id);
      tools.event(state, 'entryEffectResolved', `Nue: ${player.name} ruba una carta casuale dalla mano di ${target.name}.`, now, actorId);
      finishEffect(state);
      return;
    }
    if (effect.kind === 'ziz-target') {
      const count = Math.min(2, target.hand.length);
      for (let index = 0; index < count; index++) player.hand.push(target.hand.splice(Math.floor(tools.random(state) * target.hand.length), 1)[0]);
      if (count > 0) triggerBansheeAfterTheftMutable(state, player.id);
      const compensated = tools.draw(state, target);
      tools.event(state, 'entryEffectResolved', `Ziz: ${player.name} prende ${count} carte casuali da ${target.name}; ${compensated ? 'il Magista pesca una carta.' : 'la pesca compensativa non è possibile.'}`, now, actorId);
      finishEffect(state);
      return;
    }
    state.pendingEffect = { ...effect, actorId: target.id, kind: 'ammit-release', targetPlayerId: target.id };
    tools.event(state, 'entryEffectStep', `Ammit: ${player.name} sceglie ${target.name}, che deve liberare un proprio Demone attivo.`, now, actorId);
    return;
  }
  if (action.type === 'resolveDemonCard' && ['krampus-limbo', 'leprechaun-artifact', 'bunjip-target', 'el-coco-discard', 'samael-first', 'samael-second', 'lucifero-cost', 'lucifero-entry', 'euridice-cost', 'euridice-active', 'euridice-limbo'].includes(effect.kind)) {
    const allPiles = state.players.flatMap(owner => owner.piles.map((pile, slot) => ({ owner, pile, slot })));
    const targetLocation = allPiles.find(item => item.pile.some(card => card.instanceId === action.cardId));
    const target = targetLocation?.pile.find(card => card.instanceId === action.cardId) ?? state.limbo.find(card => card.instanceId === action.cardId) ?? player.hand.find(card => card.instanceId === action.cardId) ?? state.players.map(owner => owner.artifact).find(card => card?.instanceId === action.cardId);
    if (effect.kind === 'krampus-limbo') {
      const index = state.limbo.findIndex(card => card.instanceId === action.cardId); const [chosen] = state.limbo.splice(index, 1);
      const pile = player.piles.find(pile => pile.some(card => card.instanceId === effect.sourceCardId))!; pile.splice(pile.length - 1, 0, chosen);
      const count = (effect.selectedSlots?.length ?? 0) + 1; effect.selectedSlots = Array(count).fill(0);
      if (count < 2 && pile.length < PRESET.pileLimit && state.limbo.some(card => CARD_DEFINITIONS[card.definitionId].stars === 1 && !state.effectQueue.some(item => item.kind === 'forced-entry-place' && item.targetCardId === card.instanceId))) state.pendingEffect = { ...effect };
      else { while (!state.pendingEffect || state.pendingEffect === effect) { if (state.limbo.length >= 5 || !state.invocations.length) break; state.pendingEffect = null; revealInvocationMutable(state, player, state.limbo.length, now, tools); if (state.pendingEffect) break; } if (!state.pendingEffect) finishEffect(state); }
      tools.event(state, 'entryEffectResolved', `Krampus: ${CARD_DEFINITIONS[chosen.definitionId].name} messo sotto Krampus.`, now, actorId); return;
    }
    if (effect.kind === 'leprechaun-artifact') { const source = player.piles.flat().find(card => card.instanceId === effect.sourceCardId)!; source.copiedEffect = CARD_DEFINITIONS[target!.definitionId].effect; source.copiedEffectSourceId = target!.instanceId; source.copiedEffectPersistent = true; tools.event(state,'entryEffectResolved',`Leprechaun copia l’abilita di ${CARD_DEFINITIONS[target!.definitionId].name}.`,now,actorId); finishEffect(state); return; }
    if (effect.kind === 'bunjip-target') {
      const sourceLoc = allPiles.find(item => item.pile.some(card => card.instanceId === effect.sourceCardId))!; const si=sourceLoc.pile.findIndex(card=>card.instanceId===effect.sourceCardId); const ti=targetLocation!.pile.findIndex(card=>card.instanceId===action.cardId);
      [sourceLoc.pile[si],targetLocation!.pile[ti]]=[targetLocation!.pile[ti],sourceLoc.pile[si]]; finishEffect(state);
      if (sourceLoc.owner.id===player.id && si===sourceLoc.pile.length-1) applyAuthorEntryMutable(state,player,sourceLoc.pile[si],sourceLoc.slot,now,tools);
      tools.event(state,'actionEffectResolved','Bunjip scambia posizione con il Demone scelto.',now,actorId); return;
    }
    if (effect.kind === 'el-coco-discard') { const i=player.hand.findIndex(card=>card.instanceId===action.cardId); const [discarded]=player.hand.splice(i,1); state.discard.push(discarded); tools.event(state,'passiveEffectResolved',`El Coco resta nella Cerchia: ${CARD_DEFINITIONS[discarded.definitionId].name} viene scartata.`,now,actorId); finishEffect(state); return; }
    if (effect.kind === 'samael-first') { state.pendingEffect={...effect,kind:'samael-second',targetCardId:action.cardId}; return; }
    if (effect.kind === 'samael-second') { const firstLoc=allPiles.find(item=>item.pile.some(card=>card.instanceId===effect.targetCardId))!; const fi=firstLoc.pile.findIndex(card=>card.instanceId===effect.targetCardId); const si=targetLocation!.pile.findIndex(card=>card.instanceId===action.cardId); [firstLoc.pile[fi],targetLocation!.pile[si]]=[targetLocation!.pile[si],firstLoc.pile[fi]]; const own=player.piles.find(pile=>pile.some(card=>card.instanceId===effect.sourceCardId)); own?.forEach(card=>blockDemonMutable(state,card,actorId)); tools.event(state,'actionEffectResolved','Samael scambia i due Demoni e blocca la propria Pila.',now,actorId); finishEffect(state); return; }
    if (effect.kind === 'lucifero-cost') { const loc=targetLocation!; loc.pile.splice(loc.pile.findIndex(card=>card.instanceId===action.cardId),1); state.invocations.push(target!); state.pendingEffect={...effect,kind:'lucifero-entry'}; return; }
    if (effect.kind === 'lucifero-entry') { const sourceLoc=allPiles.find(item=>item.pile.some(card=>card.instanceId===effect.sourceCardId))!; const selectedDefinition=CARD_DEFINITIONS[target!.definitionId]; const named=selectedDefinition.description.toLocaleLowerCase('it').includes(selectedDefinition.name.toLocaleLowerCase('it')); if(named) applyAuthorEntryMutable(state,targetLocation!.owner,target!,targetLocation!.slot,now,tools); else applyAuthorEntryMutable(state,player,sourceLoc.pile.find(card=>card.instanceId===effect.sourceCardId)!,sourceLoc.slot,now,tools,selectedDefinition.effect); tools.event(state,'actionEffectResolved',`Lucifero usa l’abilita Entrata di ${selectedDefinition.name}.`,now,actorId); if(!state.pendingEffect) finishEffect(state); return; }
    if (effect.kind === 'euridice-cost') { const i=player.hand.findIndex(card=>card.instanceId===action.cardId); state.discard.push(player.hand.splice(i,1)[0]); const active=player.piles.map(pile=>pile.at(-1)).filter((card):card is CardInstance=>Boolean(card&&card.instanceId!==effect.sourceCardId)).sort((a,b)=>CARD_DEFINITIONS[a.definitionId].stars-CARD_DEFINITIONS[b.definitionId].stars)[0]; if(!active){finishEffect(state);return;} state.pendingEffect={...effect,kind:'euridice-active'}; return; }
    if (effect.kind === 'euridice-active') { state.pendingEffect={...effect,kind:'euridice-limbo',targetCardId:action.cardId,targetIndex:CARD_DEFINITIONS[target!.definitionId].stars}; return; }
    if (effect.kind === 'euridice-limbo') { const li=state.limbo.findIndex(card=>card.instanceId===action.cardId); const [limbo]=state.limbo.splice(li,1); const activeLoc=allPiles.find(item=>item.pile.some(card=>card.instanceId===effect.targetCardId))!; const ai=activeLoc.pile.findIndex(card=>card.instanceId===effect.targetCardId); const [active]=activeLoc.pile.splice(ai,1,limbo); state.limbo.push(active); state.pendingEffect=null; tools.event(state,'actionEffectResolved','Euridice scambia il Demone attivo con quello scelto nel Limbo e ne attiva l’effetto Entrata.',now,actorId); if (!beginKarmaForPlacedEntryMutable(state,player,limbo,activeLoc.slot,now,tools) && !beginBelfagorForEntryMutable(state,player,limbo,now,tools)) applyAuthorEntryMutable(state,player,limbo,activeLoc.slot,now,tools); if(!state.pendingEffect)finishEffect(state); return; }
  }
  if (action.type === 'resolveDemonCard') {
    if (['block-demon', 'unblock-demon', 'block-pile', 'unblock-pile'].includes(effect.kind)) {
      const location = state.players.flatMap(owner => owner.piles.map(pile => ({ owner, pile }))).find(item => item.pile.some(card => card.instanceId === action.cardId))!;
      const target = location.pile.find(card => card.instanceId === action.cardId)!;
      const pileEffect = effect.kind === 'block-pile' || effect.kind === 'unblock-pile';
      const affected = pileEffect ? location.pile : [target];
      if (effect.kind === 'block-demon' || effect.kind === 'block-pile') {
        for (const card of affected) if (!card.blocked) blockDemonMutable(state, card, actorId);
      } else {
        const active = location.pile.at(-1)!;
        for (const card of affected) { delete card.blocked; delete card.karmaCircleId; }
        if (effect.kind === 'unblock-pile') {
          const source = player.piles.flat().find(card => card.instanceId === effect.sourceCardId);
          if (source) source.bonusStars = (source.bonusStars ?? 0) + CARD_DEFINITIONS[active.definitionId].stars;
        }
      }
      tools.event(state, 'effectResolved', effect.kind === 'block-demon' || pileEffect ? `Pila di ${CARD_DEFINITIONS[location.pile.at(-1)!.definitionId].name} ${effect.kind === 'unblock-pile' ? 'sbloccata' : 'bloccata'}.` : `${CARD_DEFINITIONS[target.definitionId].name} sbloccato.`, now, actorId);
      finishEffect(state);
      return;
    }
    if (effect.kind === 'windigo-cost') {
      const pile = player.piles.find(candidate => candidate.at(-1)?.instanceId === effect.sourceCardId)!;
      const index = pile.findIndex(card => card.instanceId === action.cardId);
      const [released] = pile.splice(index, 1);
      state.invocations.push(released);
      const windigo = pile.at(-1)!;
      windigo.bonusStars = (windigo.bonusStars ?? 0) + CARD_DEFINITIONS[released.definitionId].stars;
      tools.event(state, 'entryEffectResolved', `Windigo: ${CARD_DEFINITIONS[released.definitionId].name} liberato; +${CARD_DEFINITIONS[released.definitionId].stars} LV★.`, now, actorId);
      finishEffect(state);
      return;
    }
    if (effect.kind === 'raktabija-discard') {
      const index = player.hand.findIndex(card => card.instanceId === action.cardId);
      const [discarded] = player.hand.splice(index, 1);
      state.discard.push(discarded);
      state.pendingEffect = null;
      tools.event(state, 'passiveEffectResolved', `Raktabija: ${CARD_DEFINITIONS[discarded.definitionId].name} scartata; Raktabija resta attivo nella Cerchia.`, now, actorId);
      if (effect.releaseContext === 'challenge') completeRaktabijaChallengeLossMutable(state, actorId, effect.targetCardId!, true, now);
      else if (effect.releaseContext === 'tifone-cost' || effect.releaseContext === 'belzebu-cost') {
        const pile = player.piles.find(candidate => candidate.some(card => card.instanceId === effect.targetCardId))!;
        const source = pile.at(-1)!;
        state.pendingEffect = { actorId, sourceCardId: source.instanceId, sourceDefinitionId: source.definitionId, kind: effect.releaseContext === 'tifone-cost' ? 'tifone-target' : 'belzebu-target' };
      }
      if (!state.pendingEffect) finishEffect(state);
      return;
    }
    if (effect.kind === 'arpia-limbo') {
      const limboCountBefore = state.limbo.length;
      const index = state.limbo.findIndex(card => card.instanceId === action.cardId);
      const [demon] = state.limbo.splice(index, 1);
      const pile = player.piles.find(candidate => candidate.at(-1)?.instanceId === effect.sourceCardId)!;
      pile.splice(pile.length - 1, 0, demon);
      state.pendingEffect = null;
      tools.event(state, 'entryEffectStep', `Arpia: ${CARD_DEFINITIONS[demon.definitionId].name} messo sotto Arpia.`, now, actorId);
      if (limboCountBefore < 5) while (!state.pendingEffect && state.limbo.length < 5 && state.invocations.length) revealInvocationMutable(state, player, state.limbo.length, now, tools);
      if (!state.pendingEffect) finishEffect(state);
      return;
    }
    if (effect.kind === 'belzebu-cost') {
      const pile = player.piles.find(candidate => candidate.at(-1)?.instanceId === effect.sourceCardId)!;
      const selected = pile.find(candidate => candidate.instanceId === action.cardId)!;
      if (CARD_DEFINITIONS[selected.definitionId].effect === 'author-raktabija' && player.hand.length > 0) {
        state.pendingEffect = { actorId: player.id, sourceCardId: selected.instanceId, sourceDefinitionId: selected.definitionId, kind: 'raktabija-save', targetCardId: selected.instanceId, targetPlayerId: player.id, releaseContext: 'belzebu-cost' };
        tools.event(state, 'passiveEffectPrompt', 'Raktabija dovrebbe essere liberato come costo: puoi scartare una carta invece di toglierlo.', now, player.id);
        return;
      }
      const [cost] = pile.splice(pile.findIndex(candidate => candidate.instanceId === action.cardId), 1);
      state.invocations.push(cost);
      state.pendingEffect = { ...effect, kind: 'belzebu-target' };
      tools.event(state, 'actionEffectStep', `Belzebù: ${CARD_DEFINITIONS[cost.definitionId].name} liberato come costo; scegli un Magista avversario.`, now, actorId);
      return;
    }
    if (effect.kind === 'belzebu-steal') {
      const target = state.players.find(candidate => candidate.id === effect.targetPlayerId)!;
      const index = target.hand.findIndex(card => card.instanceId === action.cardId);
      const [stolen] = target.hand.splice(index, 1);
      player.hand.push(stolen);
      triggerBansheeAfterTheftMutable(state, player.id);
      tools.event(state, 'actionEffectResolved', `Belzebù: ${player.name} ruba una carta scelta dalla mano di ${target.name}.`, now, actorId);
      finishEffect(state);
      return;
    }
    if (effect.kind === 'lilith-cost') {
      const index = player.hand.findIndex(card => card.instanceId === action.cardId);
      const [cost] = player.hand.splice(index, 1);
      state.discard.push(cost);
      state.pendingEffect = { ...effect, kind: 'lilith-target' };
      tools.event(state, 'entryEffectStep', `Lilith: ${CARD_DEFINITIONS[cost.definitionId].name} scartata come costo; scegli un Magista avversario.`, now, actorId);
      return;
    }
    if (effect.kind === 'lilith-demon') {
      state.pendingEffect = { ...effect, kind: 'lilith-slot', targetCardId: action.cardId };
      tools.event(state, 'entryEffectStep', `Lilith: Demone scelto; scegli lo Slot della tua Cerchia.`, now, actorId);
      return;
    }
    if (effect.kind === 'pazuzu-return') {
      const target = state.players.find(candidate => candidate.id === effect.targetPlayerId)!;
      const index = player.hand.findIndex(card => card.instanceId === action.cardId);
      target.hand.push(player.hand.splice(index, 1)[0]);
      tools.event(state, 'entryEffectResolved', `Pazuzu: ${player.name} restituisce una carta a ${target.name}.`, now, actorId);
      finishEffect(state);
      return;
    }
    if (effect.kind === 'artifact-target') {
      const owner = state.players.find(candidate => candidate.artifact?.instanceId === action.cardId)!;
      state.discard.push(owner.artifact!); owner.artifact = null;
      tools.event(state, 'entryEffectResolved', `Imp: distrutto il Manufatto attivo di ${owner.name}.`, now, actorId); finishEffect(state); return;
    }
    if (effect.kind === 'artifact-swap-first') {
      state.pendingEffect = { ...effect, kind: 'artifact-swap-second', targetCardId: action.cardId }; return;
    }
    if (effect.kind === 'artifact-swap-second') {
      const left = state.players.find(candidate => candidate.artifact?.instanceId === effect.targetCardId)!;
      const right = state.players.find(candidate => candidate.artifact?.instanceId === action.cardId)!;
      [left.artifact, right.artifact] = [right.artifact, left.artifact];
      tools.event(state, 'entryEffectResolved', `Lenghelo: scambiati i Manufatti attivi di ${left.name} e ${right.name}.`, now, actorId); finishEffect(state); return;
    }
    if (effect.kind === 'demon-swap') {
      const deckIndex = state.invocations.findIndex(candidate => candidate.instanceId === action.cardId);
      const pile = player.piles.find(candidate => candidate.at(-1)?.instanceId === effect.sourceCardId)!;
      const outgoing = pile.pop()!;
      const incoming = state.invocations[deckIndex];
      state.invocations[deckIndex] = outgoing;
      pile.push(incoming);
      tools.event(state, 'actionEffectResolved', `${CARD_DEFINITIONS[outgoing.definitionId].name}: scambiato con ${CARD_DEFINITIONS[incoming.definitionId].name} dal mazzo Evocazioni, senza attivare effetti Entrata.`, now, actorId);
      finishEffect(state);
      return;
    }
    if (effect.kind === 'tifone-cost') {
      const pile = player.piles.find(candidate => candidate.at(-1)?.instanceId === effect.sourceCardId)!;
      const selected = pile.find(candidate => candidate.instanceId === action.cardId)!;
      if (CARD_DEFINITIONS[selected.definitionId].effect === 'author-raktabija' && player.hand.length > 0) {
        state.pendingEffect = { actorId: player.id, sourceCardId: selected.instanceId, sourceDefinitionId: selected.definitionId, kind: 'raktabija-save', targetCardId: selected.instanceId, targetPlayerId: player.id, releaseContext: 'tifone-cost' };
        tools.event(state, 'passiveEffectPrompt', 'Raktabija dovrebbe essere liberato come costo: puoi scartare una carta invece di toglierlo.', now, player.id);
        return;
      }
      const [cost] = pile.splice(pile.findIndex(candidate => candidate.instanceId === action.cardId), 1);
      state.invocations.push(cost);
      state.pendingEffect = { ...effect, kind: 'tifone-target' };
      tools.event(state, 'actionEffectStep', `Tifone: ${CARD_DEFINITIONS[cost.definitionId].name} liberato dalla sua Pila; scegli un Demone attivo da liberare.`, now, actorId);
      return;
    }
    const owner = state.players.find(candidate => candidate.piles.some(pile => pile.at(-1)?.instanceId === action.cardId))!;
    const target = owner.piles.flat().find(card => card.instanceId === action.cardId)!;
    if (CARD_DEFINITIONS[target.definitionId].effect === 'author-raktabija' && owner.hand.length > 0) {
      state.pendingEffect = { actorId: owner.id, sourceCardId: target.instanceId, sourceDefinitionId: target.definitionId, kind: 'raktabija-save', targetCardId: target.instanceId, targetPlayerId: owner.id, releaseContext: 'author' };
      tools.event(state, 'passiveEffectPrompt', 'Raktabija dovrebbe essere liberato: il proprietario può scartare una carta per lasciarlo attivo.', now, owner.id);
      return;
    }
    if (protectedFromSource(state, owner, effect)) { finishEffect(state); return; }
    const released = releaseActiveDemonMutable(state, owner, action.cardId);
    tools.event(state, effect.kind === 'ammit-release' ? 'entryEffectResolved' : 'actionEffectResolved', `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: ${CARD_DEFINITIONS[released.card.definitionId].name} liberato dalla Cerchia di ${owner.name}.`, now, actorId);
    finishEffect(state);
    return;
  }
  if (action.type === 'resolveCrystal') {
    if (state.supply[1]?.instanceId === action.cardId) [state.supply[0], state.supply[1]] = [state.supply[1], state.supply[0]];
    tools.event(state, 'artifactResolved', `Sfera di cristallo: ${player.name} riordina privatamente le prime 2 carte Tributo.`, now, actorId);
    finishEffect(state);
    return;
  }
  if (action.type === 'resolveHocus') {
    if (action.cardId === null) { finishEffect(state); return; }
    const source = player.piles.find(pile => pile.slice(0, -1).some(card => card.instanceId === action.cardId))!;
    const [card] = source.splice(source.findIndex(card => card.instanceId === action.cardId), 1);
    const target = player.piles[action.slot!];
    target.splice(target.length - 1, 0, card);
    (effect.hocusMovedIds ??= []).push(card.instanceId);
    tools.event(state, 'magicResolved', `Hocus Pocus: ${CARD_DEFINITIONS[card.definitionId].name} spostato sotto il Demone attivo della propria Pila ${action.slot! + 1}.`, now, actorId);
    if (effect.hocusMovedIds.length >= 2 || hocusActions(player, effect.hocusMovedIds).length === 0) finishEffect(state);
    return;
  }
  if (action.type === 'resolveArtifactDiscard') {
    const index = player.hand.findIndex(card => card.instanceId === action.cardId);
    const [magic] = player.hand.splice(index, 1);
    state.discard.push(magic);
    const revealed = state.invocations[0];
    tools.event(state, 'artifactEffectStep', `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: ${CARD_DEFINITIONS[magic.definitionId].name} scartata; ${revealed ? CARD_DEFINITIONS[revealed.definitionId].name : 'nessuna carta'} rivelata dal mazzo Evocazioni.`, now, actorId);
    if (!revealed) { finishEffect(state); return; }
    if (state.presetId === 'ale-beta') { state.pendingEffect = null; aleArtifactReveal(state,player,{instanceId:effect.sourceCardId,definitionId:effect.sourceDefinitionId},now,tools); if(!state.pendingEffect)finishEffect(state); return; }
    if (CARD_DEFINITIONS[revealed.definitionId].category === 'demon') {
      state.pendingEffect = { ...effect, kind: 'artifact-anello-place', targetCardId: revealed.instanceId };
      return;
    }
    state.invocations.shift();
    state.pendingEffect = null;
    activateRevealedFateMutable(state, player, revealed, now, tools);
    if (!state.pendingEffect) finishEffect(state);
    return;
  }
  if (action.type === 'resolveArtifactPlace') {
    const index = state.invocations.findIndex(card => card.instanceId === action.cardId);
    const [demon] = state.invocations.splice(index, 1);
    player.piles[action.slot].push(demon);
    state.pendingEffect = null;
    tools.event(state, 'artifactResolved', `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: ${CARD_DEFINITIONS[demon.definitionId].name} entra nello Slot ${action.slot + 1}.`, now, actorId);
    const definition = CARD_DEFINITIONS[demon.definitionId];
    const hasEntryEffect = definition.effect === 'entry-draw' || (definition.timing === 'E' && definition.effect !== 'none');
    if (hasEntryEffect && beginKarmaForPlacedEntryMutable(state, player, demon, action.slot, now, tools)) return;
    if (definition.effect === 'entry-draw') tools.draw(state, player);
    applyAuthorEntryMutable(state, player, demon, action.slot, now, tools);
    if (!state.pendingEffect) finishEffect(state);
    return;
  }
  if (action.type === 'resolveAnemosTarget') {
    const target = state.players.find(candidate => candidate.id === action.targetId)!;
    state.pendingEffect = { ...effect, actorId: target.id, kind: 'discard-one', targetPlayerId: target.id };
    tools.event(state, 'entryEffectStep', `Anemos: ${player.name} sceglie ${target.name}, che deve scartare una carta.`, now, actorId);
    return;
  }
  if (action.type === 'resolvePranayama') {
    const target = state.players.find(candidate => candidate.id === effect.targetPlayerId)!;
    const pair = state.supply.splice(0, 2);
    const chosen = pair.find(card => card.instanceId === action.cardId)!;
    const other = pair.find(card => card.instanceId !== action.cardId)!;
    player.hand.push(chosen);
    target.hand.push(other);
    tools.event(state, 'magicResolved', `Pranayama: ${player.name} tiene una delle due carte e assegna l’altra a ${target.name}; la pescata normale è sostituita.`, now, actorId);
    finishEffect(state);
    return;
  }
  if (action.type === 'resolveMagicGive') {
    const target = state.players.find(candidate => candidate.id === effect.targetCardId)!;
    const index = player.hand.findIndex(card => card.instanceId === action.cardId);
    target.hand.push(player.hand.splice(index, 1)[0]);
    tools.event(state, 'magicResolved', `Abracadabra: ${player.name} completa lo scambio e dà una carta a ${target.name}.`, now, actorId);
    finishEffect(state);
    return;
  }
  if (action.type === 'resolveDemonRotation') {
    if (state.boss) { state.boss.revealed = true; state.boss.orientation = (state.boss.orientation + action.steps + state.boss.sides.length) % state.boss.sides.length; }
    tools.event(state, 'passiveEffectResolved', `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: Boss ${action.steps === 0 ? 'non ruotato' : `ruotato di ${Math.abs(action.steps)} in senso ${action.steps < 0 ? 'antiorario' : 'orario'}`}.`, now, actorId);
    finishEffect(state); return;
  }
  if (action.type === 'resolveOptionalEffect') {
    if (effect.kind === 'krampus-limbo') { state.pendingEffect=null; while(!state.pendingEffect && state.limbo.length<5 && state.invocations.length) revealInvocationMutable(state,player,state.limbo.length,now,tools); if(!state.pendingEffect)finishEffect(state); return; }
    if (effect.kind === 'el-coco-choice') {
      if (action.accept) { state.pendingEffect={...effect,kind:'el-coco-discard'}; tools.event(state,'passiveEffectAccepted','El Coco resta nella Cerchia: scegli una carta da scartare.',now,actorId); }
      else { const loc=player.piles.find(pile=>pile.some(card=>card.instanceId===effect.sourceCardId)); if(loc){ const i=loc.findIndex(card=>card.instanceId===effect.sourceCardId); state.limbo.push(loc.splice(i,1)[0]); } tools.event(state,'passiveEffectResolved','El Coco lascia la Cerchia e torna nel Limbo.',now,actorId); finishEffect(state); } return;
    }
    if (effect.kind === 'jinn-choice') { if(action.accept && state.discard.some(card=>searchMatches(card,'starshifter'))) state.pendingEffect={...effect,kind:'choose-discard',search:'starshifter'}; else { let drawn=0; for(let i=0;i<2;i++) if(tools.draw(state,player)) drawn++; tools.event(state,'entryEffectResolved',`Jinn: ${drawn} Tributi pescati.`,now,actorId); finishEffect(state); } return; }
    if (effect.kind === 'belfagor-offer') { const target=state.players.flatMap(owner=>owner.piles.flat()).find(card=>card.instanceId===effect.targetCardId); const source=player.piles.flat().find(card=>card.instanceId===effect.sourceCardId); if(action.accept){ if(target)blockDemonMutable(state,target,actorId); if(source)blockDemonMutable(state,source,actorId); tools.event(state,'passiveEffectResolved','Belfagor blocca il Demone entrato e annulla il suo effetto Entrata.',now,actorId); finishEffect(state); } else { const owner=state.players.find(owner=>owner.piles.some(pile=>pile.some(card=>card.instanceId===effect.targetCardId)))!; const slot=owner.piles.findIndex(pile=>pile.some(card=>card.instanceId===effect.targetCardId)); state.pendingEffect=null; if(target)applyAuthorEntryMutable(state,owner,target,slot,now,tools); if(!state.pendingEffect)finishEffect(state); } return; }
    if (effect.kind === 'raktabija-save') {
      if (action.accept) {
        state.pendingEffect = { ...effect, kind: 'raktabija-discard' };
        tools.event(state, 'passiveEffectAccepted', 'Raktabija: scegli la carta da scartare al posto della liberazione.', now, actorId);
      } else {
        state.pendingEffect = null;
        if (effect.releaseContext === 'challenge') completeRaktabijaChallengeLossMutable(state, actorId, effect.targetCardId!, false, now);
        else if (effect.releaseContext === 'tifone-cost' || effect.releaseContext === 'belzebu-cost') {
          const pile = player.piles.find(candidate => candidate.some(card => card.instanceId === effect.targetCardId))!;
          const [released] = pile.splice(pile.findIndex(card => card.instanceId === effect.targetCardId), 1);
          state.invocations.push(released);
          const source = pile.at(-1)!;
          state.pendingEffect = { actorId, sourceCardId: source.instanceId, sourceDefinitionId: source.definitionId, kind: effect.releaseContext === 'tifone-cost' ? 'tifone-target' : 'belzebu-target' };
          tools.event(state, 'passiveEffectDeclined', 'Raktabija non usa la sostituzione e viene liberato.', now, actorId);
        }
        else {
          const owner = state.players.find(candidate => candidate.id === effect.targetPlayerId)!;
          const released = releaseActiveDemonMutable(state, owner, effect.targetCardId!);
          tools.event(state, 'passiveEffectDeclined', `Raktabija non usa la sostituzione e viene liberato dalla Pila ${released.slot + 1}.`, now, actorId);
        }
        if (!state.pendingEffect) finishEffect(state);
      }
      return;
    }
    if (effect.kind === 'mammon-draw' || effect.kind === 'kraken-draw' || effect.kind === 'banshee-draw' || effect.kind === 'leviatano-draw') {
      if (action.accept) {
        const drawn = tools.draw(state, player);
        tools.event(state, 'passiveEffectResolved', drawn ? `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: una carta pescata.` : `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: pescata non possibile.`, now, actorId);
      } else tools.event(state, 'passiveEffectDeclined', `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: pescata rifiutata.`, now, actorId);
      finishEffect(state);
      return;
    }
    if (effect.kind === 'magic-stella-offer') {
      if (!action.accept) {
        tools.event(state, 'magicReactionDeclined', `${player.name} non attiva 1,2,3... Stella!.`, now, actorId);
        nextStellaOfferMutable(state, effect, now, tools);
        return;
      }
      const magicIndex = player.hand.findIndex(card => card.instanceId === effect.sourceCardId);
      state.discard.push(player.hand.splice(magicIndex, 1)[0]);
      state.pendingEffect = null;
      tools.event(state, 'magicResolved', `Stoppastella: ${player.name} annulla l’attivazione dello Spostastelle, già scartato.`, now, actorId);
      tools.cancelStarshifter(state, actorId);
      if (CARD_DEFINITIONS[effect.sourceDefinitionId].starshifter) triggerOriasAfterStarshifterMutable(state, player, now, tools);
      if (!state.pendingEffect) finishEffect(state);
      return;
    }
    if (effect.kind === 'magic-karma-offer') {
      if (!action.accept) {
        tools.event(state, 'magicReactionDeclined', `${player.name} non attiva Karma istantaneo.`, now, actorId);
        nextKarmaOfferMutable(state, effect, now, tools);
        return;
      }
      const magicIndex = player.hand.findIndex(card => card.instanceId === effect.sourceCardId);
      state.discard.push(player.hand.splice(magicIndex, 1)[0]);
      const owner = state.players.find(candidate => candidate.id === effect.targetPlayerId)!;
      const demon = owner.piles.flat().find(card => card.instanceId === effect.targetCardId);
      if (demon) blockDemonMutable(state, demon, actorId);
      const continuation = effect.karmaContinuation!;
      state.pendingEffect = null;
      tools.event(state, 'magicResolved', `${player.name} usa Karma istantaneo: ${karmaExplanation(state, effect)}`, now, actorId);
      if (continuation.kind === 'entry') revealInvocationMutable(state, owner, continuation.limboIndex, now, tools);
      if (!state.pendingEffect) finishEffect(state);
      return;
    }
    if (effect.kind === 'magic-pranayama-offer') {
      if (!action.accept) {
        tools.event(state, 'magicReactionDeclined', `${player.name} non attiva Pranayama.`, now, actorId);
        nextPranayamaOfferMutable(state, effect, now, tools);
        return;
      }
      const index = player.hand.findIndex(card => card.instanceId === effect.sourceCardId);
      state.discard.push(player.hand.splice(index, 1)[0]);
      state.pendingEffect = { ...effect, kind: 'magic-pranayama-choose', reactionQueue: [] };
      tools.event(state, 'magicReactionAccepted', `${player.name} attiva Pranayama e guarda privatamente le prime due carte.`, now, actorId);
      return;
    }
    if (!action.accept) {
      tools.event(state, 'passiveEffectDeclined', `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: effetto facoltativo non usato.`, now, actorId);
      if (effect.kind === 'ora-replace') {
        const card = state.limbo.find(candidate => candidate.instanceId === effect.targetCardId);
        const forced = card && FORCED_ENTRY_DEMON_IDS.includes(card.definitionId);
        if (forced) queueEffect(state, { actorId: player.id, sourceCardId: card!.instanceId, sourceDefinitionId: card!.definitionId, kind: 'forced-entry-place', targetCardId: card!.instanceId, targetIndex: effect.targetIndex });
        else if (card && CARD_DEFINITIONS[card.definitionId].category === 'fate' && !beginFateMutable(state, player, card, effect.targetIndex!, now, tools)) revealInvocationMutable(state, player, effect.targetIndex!, now, tools);
      }
      finishEffect(state);
      return;
    }
    if (effect.kind === 'sibilla-redraw') {
      const index = player.hand.findIndex(card => card.instanceId === effect.targetCardId);
      const [card] = player.hand.splice(index, 1);
      state.supply.push(card);
      tools.shuffle(state.supply, state);
      player.effectUses.sibillaChangedTurn = state.turnNumber;
      tools.draw(state, player, false);
      tools.event(state, 'passiveEffectResolved', 'Sibilla: Risorsa rimescolata e sostituita; altri cambi sono bloccati fino al prossimo turno.', now, actorId);
    } else if (effect.kind === 'orias-draw') {
      const drawn = tools.draw(state, player);
      tools.event(state, 'passiveEffectResolved', drawn ? 'Orias: una Risorsa pescata.' : 'Orias: pescata non eseguita, mano piena o mazzo esaurito.', now, actorId);
    } else if (effect.kind === 'ora-replace') {
      const index = state.limbo.findIndex(card => card.instanceId === effect.targetCardId);
      const [card] = state.limbo.splice(index, 1);
      state.invocations.push(card);
      tools.shuffle(state.invocations, state);
      if (state.invocations.length > 1 && state.invocations[0].instanceId === card.instanceId) [state.invocations[0], state.invocations[1]] = [state.invocations[1], state.invocations[0]];
      player.effectUses.oraUsedTurn = state.turnNumber;
      revealInvocationMutable(state, player, effect.targetIndex ?? index, now, tools);
      tools.event(state, 'passiveEffectResolved', 'Ora: Evocazione rimescolata senza attivarla e carta successiva rivelata.', now, actorId);
    }
    finishEffect(state);
    return;
  }
  if (action.type === 'resolveFateGive') {
    const target = state.players.find(candidate => candidate.id === action.targetId)!;
    const index = player.hand.findIndex(card => card.instanceId === action.cardId);
    target.hand.push(player.hand.splice(index, 1)[0]);
    tools.event(state, 'fateResolved', `Buon Samaritano: ${player.name} dà una carta a ${target.name}.`, now, actorId);
    if (effect.targetIndex !== undefined) revealInvocationMutable(state, player, effect.targetIndex, now, tools);
    finishEffect(state);
    return;
  }
  if (action.type === 'resolveFateDemon') {
    const pile = player.piles.find(candidate => candidate.at(-1)?.instanceId === action.cardId)!;
    state.invocations.push(pile.pop()!);
    tools.shuffle(state.invocations, state);
    tools.event(state, 'fateResolved', 'Santa Inquisizione: il Demone attivo scelto viene rimescolato nel mazzo Evocazioni.', now, actorId);
    if (effect.targetIndex !== undefined) revealInvocationMutable(state, player, effect.targetIndex, now, tools);
    finishEffect(state);
    return;
  }
  if (action.type === 'resolveBelleth') {
    const source = state.players.find(candidate => candidate.id === action.sourcePlayerId)!;
    const sourcePile = source.piles[action.sourceSlot];
    const [card] = sourcePile.splice(sourcePile.findIndex(candidate => candidate.instanceId === action.cardId), 1);
    const targetPile = player.piles[action.targetSlot];
    targetPile.splice(targetPile.length - 1, 0, card);
    finishEffect(state);
    tools.event(state, 'actionEffectResolved', `Belleth: ${CARD_DEFINITIONS[card.definitionId].name} spostato da una Pila di ${source.name} sotto il Demone attivo dello Slot ${action.targetSlot + 1}.`, now, actorId);
    return;
  }
  const definitionId = action.definitionId;
  if (effect.kind === 'discard-one') {
    const index = player.hand.findIndex(card => card.definitionId === definitionId);
    const [discarded] = player.hand.splice(index, 1);
    state.discard.push(discarded);
    finishEffect(state);
    tools.event(state, 'entryEffectResolved', `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: ${CARD_DEFINITIONS[discarded.definitionId].name} scartata.`, now, actorId);
    return;
  }
  if (effect.kind === 'discard-for-huli') {
    const index = player.hand.findIndex(card => card.definitionId === definitionId && huliDiscardCandidates(state, player).some(candidate => candidate.instanceId === card.instanceId));
    state.discard.push(player.hand.splice(index, 1)[0]);
    state.pendingEffect = { ...effect, kind: 'recover-starshifter', search: 'starshifter' };
    tools.event(state, 'actionEffectStep', 'Huli: una carta scartata; scegli uno Spostastelle dagli scarti.', now, actorId);
    return;
  }
  const collection = effect.kind === 'recover-starshifter' || effect.kind === 'choose-discard' ? state.discard : state.supply;
  const index = collection.findIndex(card => card.definitionId === definitionId && searchMatches(card, effect.search!));
  const [chosen] = collection.splice(index, 1);
  if ((effect.kind === 'choose-discard' || effect.sourceDefinitionId === 'author-demon-mazmurello') && effect.search === 'artifact') {
    if (player.artifact) state.discard.push(player.artifact);
    player.artifact = chosen;
  } else player.hand.push(chosen);
  if (effect.kind === 'recover-starshifter' || effect.kind === 'choose-discard') triggerKrakenAfterDiscardRecoveryMutable(state, player.id);
  finishEffect(state);
  tools.event(state, effect.kind === 'recover-starshifter' ? 'actionEffectResolved' : 'entryEffectResolved', effect.kind === 'recover-starshifter' ? 'Huli: Spostastelle recuperato dagli scarti.' : effect.kind === 'choose-discard' && effect.search === 'artifact' ? `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: ${CARD_DEFINITIONS[chosen.definitionId].name} preso dagli scarti e giocato come Manufatto attivo.` : effect.kind === 'choose-discard' ? `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: ${CARD_DEFINITIONS[chosen.definitionId].name} preso dagli scarti.` : `${CARD_DEFINITIONS[effect.sourceDefinitionId].name}: scelta completata, una carta presa dal mazzo risorse.`, now, actorId);
}
export function triggerStartTurnAuthorEffectsMutable(state: GameState, player: PlayerState, now: number, tools: EffectTools): void {
  if (state.presetId === 'ale-beta') { aleStartTurn(state, player, now, tools); return; }
  const coco=activeEffect(player,'author-el-coco'); if(coco) queueEffect(state,{actorId:player.id,sourceCardId:coco.instanceId,sourceDefinitionId:coco.definitionId,kind:'el-coco-choice'});
}
export function beginBelfagorForEntryMutable(state: GameState, owner: PlayerState, card: CardInstance, now: number, tools: EffectTools): boolean {
  const start = state.players.findIndex(player => player.id === owner.id);
  for (let offset = 1; offset <= state.players.length; offset++) {
    const player = state.players[(start + offset) % state.players.length];
    const source = activeEffect(player, 'author-belfagor');
    if (source && source.instanceId !== card.instanceId && (player.id === owner.id || !protectedByAmuleto(owner))) {
      queueEffect(state, { actorId: player.id, sourceCardId: source.instanceId, sourceDefinitionId: source.definitionId, kind: 'belfagor-offer', targetCardId: card.instanceId, targetPlayerId: owner.id });
      tools.event(state, 'passiveEffectPrompt', "Belfagor puo bloccare il Demone entrato e annullarne l'effetto Entrata.", now, player.id);
      return true;
    }
  }
  return false;
}
export function triggerAkerbeltzAfterMagicMutable(state: GameState, player: PlayerState): void { const source=activeEffect(player,'author-akerbeltz'); if(source&&state.boss) queueEffect(state,{actorId:player.id,sourceCardId:source.instanceId,sourceDefinitionId:source.definitionId,kind:'akerbeltz-rotate'}); }
export function triggerBehemothChallengeMutable(state: GameState, player: PlayerState): void { const source=activeEffect(player,'author-behemoth'); if(source&&state.boss&&!state.boss.revealed) queueEffect(state,{actorId:player.id,sourceCardId:source.instanceId,sourceDefinitionId:source.definitionId,kind:'behemoth-rotate'}); }

export function applyAuthorActionMutable(state: GameState, player: PlayerState, card: CardInstance, now: number, tools: EffectTools, effectOverride?: CardDefinition['effect']): void {
  if (effectOverride === 'ale-demon' || (!effectOverride && CARD_DEFINITIONS[card.definitionId].effect === 'ale-demon')) { applyAleAbility(state, player, card, now, tools, effectOverride && card.aleCopiedDefinitionId ? card.aleCopiedDefinitionId.slice(4) : undefined); return; }
  const effect = effectOverride ?? CARD_DEFINITIONS[card.definitionId].effect;
  if (effect === 'action-draw') {
    tools.draw(state, player);
    tools.event(state, 'actionEffect', `${CARD_DEFINITIONS[card.definitionId].name} attiva un effetto A e pesca una Risorsa.`, now, player.id);
  } else if (effect === 'author-zin') {
    queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'choose-discard', search: 'element' });
    tools.event(state, 'actionEffect', 'ZIN: scegli una carta Elemento dagli scarti. ZIN resta nella Pila.', now, player.id);
  } else if (effect === 'author-medusa') {
    const next = state.supply[0];
    const drawn = tools.draw(state, player);
    const water = next && (CARD_DEFINITIONS[next.definitionId].tribute?.elements ?? [CARD_DEFINITIONS[next.definitionId].element]).includes('Acqua');
    if (drawn && water && state.players.some(owner => owner.piles.some(pile => pile.length > 0 && pile.some(card => !card.blocked)))) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'block-pile' });
    tools.event(state, 'actionEffect', drawn && next ? `Medusa rivela ${CARD_DEFINITIONS[next.definitionId].name}${water ? '; scegli una Pila da bloccare.' : '; non è Acqua.'}` : 'Medusa: nessun Tributo da rivelare.', now, player.id);
  } else if (effect === 'author-huli') {
    state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'discard-for-huli', search: 'huli-discard' };
    tools.event(state, 'actionEffect', 'Huli: scegli una carta da scartare, poi recupera uno Spostastelle dagli scarti.', now, player.id);
  } else if (effect === 'author-belleth') {
    state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'belleth-move', search: 'huli-discard' };
    tools.event(state, 'actionEffect', 'Belleth: scegli un Demone non attivo avversario e lo Slot attivo sotto cui aggiungerlo.', now, player.id);
  } else if (effect === 'author-nekomata') {
    const pile = player.piles.find(candidate => candidate.some(item => item.instanceId === card.instanceId))!;
    pile.splice(pile.findIndex(item => item.instanceId === card.instanceId), 1);
    state.invocations.push(card);
    tools.shuffle(state.invocations, state);
    let drawn = 0;
    for (let index = 0; index < 4; index++) {
      if (!tools.draw(state, player)) break;
      drawn++;
    }
    tools.event(state, 'actionEffect', `Nekomata rimescolata nel mazzo Evocazioni; ${drawn} Risorse pescate.`, now, player.id);
  } else if (effect === 'author-tengu') {
    const released = releaseActiveDemonMutable(state, player, card.instanceId);
    state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'tengu-place' };
    tools.event(state, 'actionEffect', `${CARD_DEFINITIONS[card.definitionId].name} liberato ${released.returnsToLimbo ? 'nel Limbo' : 'in fondo al mazzo Evocazioni'}: scegli un Demone Aria dal Limbo e lo Slot in cui aggiungerlo.`, now, player.id);
  } else if (effect === 'author-bafometto') {
    card.temporaryBonusStars = 2;
    tools.event(state, 'actionEffect', 'Bafometto: +2 LV★ fino alla fine del turno; riattivarlo non cumula il bonus.', now, player.id);
  } else if (effect === 'author-yowie') {
    player.temporaryEarthWildcard = true;
    tools.event(state, 'actionEffect', 'Yowie: le carte Tributo che includono Terra valgono come Etere jolly nei pagamenti fino alla fine del turno.', now, player.id);
  } else if (effect === 'author-tifone') {
    state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'tifone-cost' };
    tools.event(state, 'actionEffect', 'Tifone: scegli un Demone sotto questa carta da liberare come costo.', now, player.id);
  } else if (effect === 'author-boto' || effect === 'author-babi') {
    state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'demon-swap' };
    tools.event(state, 'actionEffect', `${CARD_DEFINITIONS[card.definitionId].name}: scegli dal mazzo Evocazioni un Demone dello stesso elemento con cui sostituire questa carta.`, now, player.id);
  } else if (effect === 'author-echidna') {
    state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'echidna-pile', selectedSlots: [] };
    tools.event(state, 'actionEffect', 'Echidna: scegli da una a due Pile diverse e un Demone LV1 da portare in cima in ciascuna.', now, player.id);
  } else if (effect === 'author-belzebu') {
    state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'belzebu-cost' };
    tools.event(state, 'actionEffect', 'Belzebù: scegli un Demone sotto questa carta da liberare, poi scegli un Magista e guarda privatamente la sua mano.', now, player.id);
  } else if (effect === 'author-bunjip') {
    state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'bunjip-target' };
  } else if (effect === 'author-samael') {
    state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'samael-first' };
  } else if (effect === 'author-lucifero') {
    state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'lucifero-cost' };
  } else if (effect === 'author-euridice') {
    state.pendingEffect = { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'euridice-cost' };
  }
}
/** Called only by a real summon, never by challenge substitution, revelation or deck movement. */
export function applyAuthorEntryMutable(state: GameState, player: PlayerState, card: CardInstance, slot: number, now: number, tools: EffectTools, effectOverride?: CardDefinition['effect']): void {
  const baseDefinition = CARD_DEFINITIONS[card.definitionId];
  if (baseDefinition.effect === 'ale-demon') { if (baseDefinition.timing === 'E') applyAleAbility(state, player, card, now, tools); return; }
  const definition = effectOverride ? { ...baseDefinition, effect: effectOverride } : baseDefinition;
  switch (definition.effect) {
    case 'author-krampus': { const pile=player.piles[slot]; if(pile.length<PRESET.pileLimit&&state.limbo.some(candidate=>CARD_DEFINITIONS[candidate.definitionId].stars===1)) queueEffect(state,{actorId:player.id,sourceCardId:card.instanceId,sourceDefinitionId:card.definitionId,kind:'krampus-limbo',selectedSlots:[]}); tools.event(state,'entryEffect','Krampus: scegli fino a due Demoni LV1 dal Limbo.',now,player.id); return; }
    case 'author-leprechaun': { if(state.players.some(owner=>owner.artifact)) queueEffect(state,{actorId:player.id,sourceCardId:card.instanceId,sourceDefinitionId:card.definitionId,kind:'leprechaun-artifact'}); tools.event(state,'entryEffect','Leprechaun: scegli un Manufatto attivo da copiare.',now,player.id); return; }
    case 'author-jinn': { const pile=player.piles[slot]; pile.splice(pile.findIndex(candidate=>candidate.instanceId===card.instanceId),1); state.limbo.push(card); queueEffect(state,{actorId:player.id,sourceCardId:card.instanceId,sourceDefinitionId:card.definitionId,kind:'jinn-choice'}); tools.event(state,'entryEffect','Jinn entra nel Limbo: scegli tra recupero e pesca.',now,player.id); return; }
    case 'author-badalischio': {
      if (state.players.some(owner => owner.piles.some(pile => pile.at(-1) && !pile.at(-1)!.blocked))) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'block-demon' });
      tools.event(state, 'entryEffect', 'Badalischio: scegli un Demone da bloccare fino alla fine del turno.', now, player.id); return;
    }
    case 'author-baku': {
      if (state.players.some(owner => owner.piles.some(pile => pile.some(card => card.blocked)))) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'unblock-pile' });
      tools.event(state, 'entryEffect', 'Baku: scegli una Pila bloccata da sbloccare.', now, player.id); return;
    }
    case 'author-windigo': {
      const pile = player.piles[slot];
      if (pile.length > 1) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'windigo-cost' });
      tools.event(state, 'entryEffect', pile.length > 1 ? 'Windigo: scegli un Demone sotto questa carta da liberare.' : 'Windigo: nessun Demone sotto questa carta da liberare.', now, player.id);
      return;
    }
    case 'author-kappa': {
      const next = state.supply[0];
      const drawn = tools.draw(state, player);
      const water = next && (CARD_DEFINITIONS[next.definitionId].tribute?.elements ?? [CARD_DEFINITIONS[next.definitionId].element]).includes('Acqua');
      const candidates = state.players.some(owner => (owner.id === player.id || !protectedByAmuleto(owner)) && owner.piles.some(pile => pile.at(-1) && CARD_DEFINITIONS[pile.at(-1)!.definitionId].stars === 1));
      if (drawn && water && candidates) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'kappa-release' });
      tools.event(state, 'entryEffect', drawn && next ? `Kappa rivela ${CARD_DEFINITIONS[next.definitionId].name}${water ? candidates ? '; scegli un Demone attivo LV1 da liberare.' : '; nessun LV1 attivo disponibile.' : '; non è Acqua.'}` : 'Kappa: nessuna carta Tributo da rivelare.', now, player.id);
      return;
    }
    case 'author-zin': return; // A recovery is activated separately; covering handles the return.
    case 'author-arpia': {
      const pile = player.piles[slot];
      const candidates = state.limbo.filter(candidate => CARD_DEFINITIONS[candidate.definitionId].category === 'demon' && CARD_DEFINITIONS[candidate.definitionId].stars === 1);
      if (pile.length < PRESET.pileLimit && candidates.length) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'arpia-limbo' });
      tools.event(state, 'entryEffect', pile.length < PRESET.pileLimit && candidates.length ? 'Arpia: scegli un Demone LV1 dal Limbo da mettere sotto questa carta.' : 'Arpia: nessun Demone LV1 inseribile dal Limbo.', now, player.id);
      return;
    }
    case 'author-lilith': {
      const ownPileHasAir = player.piles[slot].some(candidate => candidate.instanceId !== card.instanceId && CARD_DEFINITIONS[candidate.definitionId].element === 'Aria');
      const available = ownPileHasAir && player.hand.some(isAirTribute) && player.piles.some(pile => pile.length < PRESET.pileLimit)
        && state.players.some(target => target.id !== player.id && target.piles.some(pile => pile.length > 0));
      if (available) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'lilith-cost' });
      tools.event(state, 'entryEffect', available ? 'Lilith: scegli una carta Aria da scartare, poi un Magista avversario e uno dei suoi Demoni.' : 'Lilith: condizione o bersagli non disponibili.', now, player.id);
      return;
    }
    case 'author-hafgufa': case 'author-selkie': {
      const available = state.discard.length > 0;
      if (available) player.hand.push(state.discard.splice(Math.floor(tools.random(state) * state.discard.length), 1)[0]);
      if (available) triggerKrakenAfterDiscardRecoveryMutable(state, player.id);
      tools.event(state, 'entryEffect', available ? `${definition.name}: una carta casuale recuperata dagli scarti.` : `${definition.name}: nessun recupero, scarti vuoti o mano al limite tecnico.`, now, player.id);
      return;
    }
    case 'author-puka':
      state.actionsRemaining++;
      tools.event(state, 'entryEffect', 'Puka: ottenuta un’azione extra.', now, player.id);
      return;
    case 'author-jakalope': case 'author-basan': {
      const effect: PendingAuthorEffect = {
        actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId,
        kind: 'search-supply', search: definition.effect === 'author-jakalope' ? 'earth-three' : 'starshifter',
      };
      if (!state.supply.some(card => searchMatches(card, effect.search!))) {
        tools.event(state, 'entryEffect', `${definition.name}: nessuna carta presa, nessuna corrispondenza nel mazzo o mano al limite tecnico.`, now, player.id);
        return;
      }
      state.pendingEffect = effect;
      tools.event(state, 'entryEffect', `${definition.name}: scegli la carta richiesta dal mazzo risorse.`, now, player.id);
      return;
    }
    case 'author-amy': {
      const next = state.supply[0];
      const drawn = tools.draw(state, player);
      const drawnDefinition = next && CARD_DEFINITIONS[next.definitionId];
      const fire = drawn && drawnDefinition && (drawnDefinition.tribute?.elements ?? [drawnDefinition.element]).includes('Fuoco');
      if (fire) { card.bonusStars = (card.bonusStars ?? 0) + 2; card.amyBonusStars = (card.amyBonusStars ?? 0) + 2; }
      tools.event(state, 'entryEffect', drawn && next ? `Amy rivela ${CARD_DEFINITIONS[next.definitionId].name}${fire ? ', Fuoco; +2 LV★ applicati.' : ', non Fuoco.'}` : 'Amy: nessuna Risorsa disponibile da rivelare.', now, player.id);
      return;
    }
    case 'author-kotobuki': {
      let drawn = 0;
      let earth = false;
      const revealed: string[] = [];
      for (let index = 0; index < 2; index++) {
        const next = state.supply[0];
        if (!tools.draw(state, player)) break;
        drawn++;
        if (next) {
          revealed.push(CARD_DEFINITIONS[next.definitionId].name);
          const drawnDefinition = CARD_DEFINITIONS[next.definitionId];
          if ((drawnDefinition.tribute?.elements ?? [drawnDefinition.element]).includes('Terra')) earth = true;
        }
      }
      if (earth && state.boss) state.boss.revealed = true;
      tools.event(state, 'entryEffect', `Kotobuki rivela ${drawn ? revealed.join(' e ') : 'nessuna Risorsa'}${earth && state.boss ? '; almeno una Terra, Boss scoperto.' : '; condizione Terra non risolta.'}`, now, player.id);
      return;
    }
    case 'author-stolas': {
      let drawn = 0;
      for (let index = 0; index < player.gems.length; index++) if (tools.draw(state, player)) drawn++;
      tools.event(state, 'entryEffect', `Stolas: ${drawn} Risorse pescate per ${player.gems.length} Gemme.`, now, player.id);
      return;
    }
    case 'author-kukegen': {
      let drawn = 0;
      for (let index = 0; index < 2; index++) if (tools.draw(state, player)) drawn++;
      if (player.hand.length) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'discard-one' });
      tools.event(state, 'entryEffect', `Kukegen: ${drawn} Risorse pescate${player.hand.length ? '; scegli una carta da scartare.' : '; nessuna carta da scartare.'}`, now, player.id);
      return;
    }
    case 'author-pazuzu': {
      const stealCount = player.piles[slot].filter(item => CARD_DEFINITIONS[item.definitionId].element === 'Aria').length;
      const hasTarget = stealCount > 0 && state.players.some(target => target.id !== player.id && target.hand.length > 0);
      if (hasTarget) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'pazuzu-target', stealCount });
      tools.event(state, 'entryEffect', hasTarget ? `Pazuzu: ${stealCount} Demoni Aria nella sua pila; scegli un Magista da derubare.` : 'Pazuzu: nessun furto disponibile.', now, player.id);
      return;
    }
    case 'author-anemos': {
      const hasTarget = state.players.some(target => target.hand.length > 0);
      if (hasTarget) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'anemos-target' });
      tools.event(state, 'entryEffect', hasTarget ? 'Anemos: scegli un Magista; quel Magista sceglierà una carta da scartare.' : 'Anemos: nessun Magista ha carte da scartare.', now, player.id);
      return;
    }
    case 'author-nue': {
      const next = state.supply[0];
      const drawn = tools.draw(state, player);
      const drawnDefinition = next && CARD_DEFINITIONS[next.definitionId];
      const air = Boolean(drawn && drawnDefinition && (drawnDefinition.tribute?.elements ?? [drawnDefinition.element]).includes('Aria'));
      const hasTarget = air && state.players.some(target => target.id !== player.id && target.hand.length > 0);
      if (hasTarget) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'nue-target' });
      tools.event(state, 'entryEffect', drawn && next ? `Nue rivela ${CARD_DEFINITIONS[next.definitionId].name}${air ? hasTarget ? '; scegli un Magista da cui rubare una carta casuale.' : '; Aria, ma nessun furto è possibile.' : '; non Aria.'}` : 'Nue: nessuna Risorsa disponibile da rivelare.', now, player.id);
      return;
    }
    case 'author-ziz': {
      const hasTarget = state.players.some(target => target.id !== player.id && target.hand.length > 0);
      if (hasTarget) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'ziz-target' });
      tools.event(state, 'entryEffect', hasTarget ? 'Ziz: scegli un Magista da cui prendere due carte casuali; poi quel Magista pescherà una carta.' : 'Ziz: nessun bersaglio disponibile o mano al limite tecnico.', now, player.id);
      return;
    }
    case 'author-ammit': {
      const hasTarget = state.players.some(target => target.piles.some(pile => pile.length > 0));
      if (hasTarget) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'ammit-target' });
      tools.event(state, 'entryEffect', hasTarget ? 'Ammit: scegli un Magista; quel Magista libererà un proprio Demone attivo.' : 'Ammit: nessun Demone attivo da liberare.', now, player.id);
      return;
    }
    case 'author-vodnik': case 'author-glasyabo': {
      const next = state.supply[0];
      const drawn = tools.draw(state, player);
      const drawnDefinition = next && CARD_DEFINITIONS[next.definitionId];
      const elements = drawnDefinition ? drawnDefinition.tribute?.elements ?? [drawnDefinition.element] : [];
      const condition = definition.effect === 'author-vodnik'
        ? Boolean(drawn && drawnDefinition && elements.includes('Acqua'))
        : Boolean(drawn && drawnDefinition?.tribute?.kind === 'element');
      const search: NonNullable<PendingAuthorEffect['search']> = definition.effect === 'author-vodnik' ? 'artifact' : 'magic';
      const available = condition && state.discard.some(candidate => searchMatches(candidate, search));
      if (available) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'choose-discard', search });
      tools.event(state, 'entryEffect', drawn && next ? `${definition.name} rivela ${CARD_DEFINITIONS[next.definitionId].name}${condition ? available ? `; scegli ${search === 'artifact' ? 'un Manufatto' : 'una Magia'} dagli scarti.` : '; nessuna carta corrispondente disponibile negli scarti.' : '; la condizione non è soddisfatta.'}` : `${definition.name}: nessuna Risorsa disponibile da rivelare.`, now, player.id);
      return;
    }
    case 'author-imp': {
      if (state.players.some(target => target.artifact)) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'artifact-target' });
      tools.event(state, 'entryEffect', state.players.some(target => target.artifact) ? 'Imp: scegli un Manufatto attivo da distruggere.' : 'Imp: nessun Manufatto attivo.', now, player.id); return;
    }
    case 'author-mazmurello': {
      const candidates = state.supply.filter(candidate => CARD_DEFINITIONS[candidate.definitionId].category === 'artifact');
      if (candidates.length) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'search-supply', search: 'artifact' });
      tools.event(state, 'entryEffect', candidates.length ? 'Mazmurello: scegli un Manufatto dal mazzo da attivare.' : 'Mazmurello: nessun Manufatto disponibile.', now, player.id); return;
    }
    case 'author-lenghelo': {
      if (state.players.filter(target => target.artifact).length >= 2) queueEffect(state, { actorId: player.id, sourceCardId: card.instanceId, sourceDefinitionId: card.definitionId, kind: 'artifact-swap-first' });
      tools.event(state, 'entryEffect', state.players.filter(target => target.artifact).length >= 2 ? 'Lenghelo: scegli i due Manufatti attivi da scambiare.' : 'Lenghelo: meno di due Manufatti attivi.', now, player.id); return;
    }
    case 'author-guaeko': {
      const revealed = state.supply.splice(0, 3);
      const kept: CardInstance[] = [];
      for (const candidate of revealed) {
        if (CARD_DEFINITIONS[candidate.definitionId].category === 'magic') {
          player.hand.push(candidate); kept.push(candidate);
        } else state.discard.push(candidate);
      }
      tools.event(state, 'entryEffect', `Guaeko rivela ${revealed.length} carte: conserva ${kept.length} ${kept.length === 1 ? 'Magia' : 'Magie'} e scarta le altre.`, now, player.id);
      return;
    }
  }
}


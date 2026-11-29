import { isAuthorPreset, TOM_NO_ARTIFACTS } from '../shared/game.js';
import type { BossView, CardInstance, ChallengeModifier, ChallengeView, GameAction, PlayerStarCount, StarBreakdown } from '../shared/game.js';
import { CARD_DEFINITIONS, PRESET } from '../content/catalog.js';
import { CHALLENGE_BLOCKERS, CHALLENGE_POLICY, REACTION_MS } from '../content/challenges.js';
import type { GameState, PlayerState } from './index.js';
import { passiveStars } from './author-effects.js';
import { AUTHOR_PLAYTEST_BLOCKERS, TOM_NO_ARTIFACTS_BLOCKERS } from '../content/author-playtest.js';
import { random, shuffle } from './rng.js';
import { releaseActiveDemonMutable } from './demon-release.js';
import { artifactSources, artifactEffect } from './payments.js';
import { bossSideIndex } from '../shared/boss.js';
import { aleHas, aleHasBoss, asleepCount, aleHandLimit } from './ale-effects.js';

export interface ChallengeState extends Omit<ChallengeView, 'ownCommit'> {
  commitments: Record<string, { cardId: string | null; elementChoice?: string }>;
  reactionQueue: string[];
  lostSlots: number[];
  handLosses: number;
}
export function challengeEvent(state: GameState, type: string, text: string, now: number, actorId?: string, data?: Record<string, unknown>): void {
  state.events.push({ id: `event-${state.events.length + 1}`, version: state.version, type, text, timestamp: now, ...(actorId ? { actorId } : {}), ...(data ? { data } : {}) });
}
/** Confirmed precedence. The caller supplies a reference; this function never invents passives or Gem rules. */
export function countElementalStars(input: { cardId: string; definitionId: string; element: string; printed: number; passive?: number; reference: number }, modifiers: ChallengeModifier[]): StarBreakdown {
  if (!Number.isFinite(input.reference) || input.reference < 0 || !Number.isFinite(input.printed)) throw new TypeError('Riferimento stelle non valido.');
  if (modifiers.some(modifier => modifier.kind === 'choice' || modifier.kind === 'per-gem-undefined')) throw new TypeError('Modificatore non risolto: alternativa obbligatoria oppure −1 per Gemma indefinito.');
  if (modifiers.some(modifier => modifier.kind === 'numeric' && !Number.isFinite(modifier.amount))) throw new TypeError('Modificatore numerico non valido.');
  const relevant = modifiers.filter(modifier => 'element' in modifier && modifier.element === input.element);
  const protectedStars = relevant.some(modifier => modifier.kind === 'protect');
  const zero = relevant.some(modifier => modifier.kind === 'zero');
  const numeric = relevant.reduce((sum, modifier) => sum + (modifier.kind === 'numeric' ? modifier.amount : 0), 0);
  const numericChanges = relevant.flatMap(modifier => modifier.kind === 'numeric' ? [modifier.amount] : []).sort((left, right) => left - right);
  return {
    ...input, passive: input.passive ?? 0, numeric, numericChanges, ignoredChanges: protectedStars || zero ? numericChanges : [], protected: protectedStars, zeroed: zero && !protectedStars,
    ignoredNumeric: protectedStars || zero ? numeric : 0, ignoredZero: protectedStars && zero,
    final: protectedStars ? input.reference : zero ? 0 : Math.max(0, input.reference + numeric),
  };
}
export function countPlayerStars(player: Pick<PlayerState, 'id' | 'piles'> & Partial<Pick<PlayerState, 'gems' | 'temporaryTotalStars' | 'acquiredBosses' | 'element' | 'familiar'>>, modifiers: ChallengeModifier[] = []): PlayerStarCount {
  const countSleeping = aleHas(player, 'belfagor');
  const ymirBonus = aleHasBoss(player, 'ymir') ? asleepCount(player) : 0;
  const demons = player.piles.flatMap(pile => pile.flatMap((card, index) => {
    const active = index === pile.length - 1 && !card.blocked;
    if (!active && !(countSleeping && card.blocked) && (index < pile.length - 1 || card.definitionId.startsWith('ale-'))) return [];
    const definition = CARD_DEFINITIONS[card.definitionId];
    const passive = active ? passiveStars(player, pile) + (definition.element === player.element ? ymirBonus : 0) : 0;
    const base = !active && !countSleeping ? 0 : card.temporaryBaseStars ?? definition.stars;
    const manual = !active && !countSleeping ? 0 : (card.bonusStars ?? 0) + (card.temporaryBonusStars ?? 0);
    return [countElementalStars({ cardId: card.instanceId, definitionId: card.definitionId, element: definition.element, printed: base + manual, passive, reference: base + manual + passive }, modifiers)];
  }));
  if (player.familiar && !player.familiar.blocked) {
    const card = player.familiar, definition = CARD_DEFINITIONS[card.definitionId];
    const passive = 0;
    demons.push(countElementalStars({ cardId: card.instanceId, definitionId: card.definitionId, element: definition.element, printed: definition.stars, passive, reference: definition.stars + passive }, modifiers));
  }
  const gemAdjustment = modifiers.reduce((sum, modifier) => sum + (modifier.kind === 'per-gem' ? modifier.amount * (player.gems?.length ?? 0) : 0), 0);
  const ownActive = player.piles.filter(p => p.at(-1) && !p.at(-1)!.blocked && CARD_DEFINITIONS[p.at(-1)!.definitionId].element === player.element).length;
  const chtulu = aleHasBoss(player, 'chtulu') && ownActive >= 2 ? 2 : 0;
  const temporaryAdjustment = (player.temporaryTotalStars ?? 0) + chtulu;
  return { playerId: player.id, before: demons.reduce((sum, card) => sum + card.reference, 0) + temporaryAdjustment, after: demons.reduce((sum, card) => sum + card.final, 0) + gemAdjustment + temporaryAdjustment, demons, ...(gemAdjustment ? { gemAdjustment } : {}), ...(temporaryAdjustment ? { temporaryAdjustment } : {}) };
}
const treasureCount = (player: PlayerState): number => player.gems.length + player.piles.filter(pile => pile.length).length + player.hand.length;
function stakePlan(player: PlayerState, quantity: number): { gems: number; demons: number; hand: number } {
  const gems = Math.min(quantity, player.gems.length);
  const demons = Math.min(quantity - gems, player.piles.filter(pile => pile.length).length);
  return { gems, demons, hand: quantity - gems - demons };
}
export function mayDeclareDuel(state: GameState, attacker: PlayerState, defender: PlayerState, quantity: number): boolean {
  if (attacker.id === defender.id || treasureCount(attacker) < quantity || treasureCount(defender) < quantity) return false;
  if (isAuthorPreset(state.presetId)) return true;
  return attacker.hand.length + stakePlan(defender, quantity).hand <= PRESET.handLimit && defender.hand.length + stakePlan(attacker, quantity).hand <= PRESET.handLimit;
}
export function challengeView(state: GameState, viewerId: string): ChallengeView | null {
  const active = state.challenge;
  if (!active) return null;
  const { commitments, reactionQueue: _queue, lostSlots: _slots, handLosses: _hand, ...visible } = active;
  return { ...visible, ...(Object.hasOwn(commitments, viewerId) ? { ownCommit: commitments[viewerId] } : {}) };
}
function shiftActions(state: GameState, player: PlayerState): GameAction[] {
  const challenge = state.challenge!;
  if (challenge.starshiftersBlocked) return [];
  if (state.presetId === 'ale-beta') {
    const attacker = state.players.find(p => p.id === challenge.attackerId)!;
    if (challenge.kind === 'boss' && attacker.aleTurn?.forbiddenPlayerId === player.id) return [];
    if (challenge.kind === 'boss' && aleHas(attacker, 'puka')) {
      const index = state.players.indexOf(attacker), n = state.players.length;
      if (player.id !== state.players[(index + 1) % n].id && player.id !== state.players[(index + n - 1) % n].id) return [];
    }
  }
  const actions: GameAction[] = [];
  for (const card of player.hand) {
    const definition = CARD_DEFINITIONS[card.definitionId];
    if (!definition.starshifter) continue;
    const shifter = definition.starshifter;
    if (challenge.kind === 'boss') {
      if (shifter.rotationSteps) for (const steps of shifter.rotationSteps) actions.push({ type: 'challengeShift', cardId: card.instanceId, mode: 'rotate', steps });
      else actions.push({ type: 'challengeShift', cardId: card.instanceId, mode: 'rotate' });
    } else if (player.id === challenge.defenderId && (!shifter.refuseOrRedirectAndDraw || state.supply.length > 0) && player.hand.length <= aleHandLimit(player)) {
      if ((shifter.canRefuse ?? shifter.refuseOrRedirectAndDraw) && !aleHasBoss(state.players.find(p => p.id === challenge.attackerId)!, 'lucifero')) actions.push({ type: 'challengeShift', cardId: card.instanceId, mode: 'refuse' });
      if (shifter.canRedirect ?? shifter.refuseOrRedirectAndDraw) for (const target of state.players) if (target.id !== player.id && mayDeclareDuel(state, state.players.find(candidate => candidate.id === challenge.attackerId)!, target, challenge.stake!)) actions.push({ type: 'challengeShift', cardId: card.instanceId, mode: 'redirect', targetId: target.id });
    }
  }
  return actions;
}
function challengeMagicActions(state: GameState, player: PlayerState): Extract<GameAction, { type: 'challengeMagic' }>[] {
  const challenge = state.challenge!;
  if (challenge.kind !== 'boss') return [];
  if (state.presetId === 'ale-beta' && state.players.find(p => p.id === challenge.attackerId)?.aleTurn?.forbiddenPlayerId === player.id) return [];
  return player.hand.flatMap(card => {
    const effect = CARD_DEFINITIONS[card.definitionId].effect;
    if (effect === 'author-magic-venerare' && challenge.phase === 'intervention') return [{ type: 'challengeMagic' as const, cardId: card.instanceId }];
    if (effect === 'author-magic-geomanzia' && challenge.phase === 'intervention') return [{ type: 'challengeMagic' as const, cardId: card.instanceId }];
    return [];
  });
}
export function challengeLegalActions(state: GameState, viewerId: string): GameAction[] {
  const challenge = state.challenge;
  const player = state.players.find(player => player.id === viewerId);
  if (!challenge || !player || state.phase !== 'playing') return [];
  if (challenge.phase === 'intervention') return challenge.window?.actorId === viewerId ? [...shiftActions(state, player), ...challengeMagicActions(state, player), { type: 'challengePass' }] : [];
  const interruptingMagics = challengeMagicActions(state, player);
  if (challenge.phase === 'stake') {
    if (challenge.result?.loserId !== viewerId) return interruptingMagics;
    return [...interruptingMagics, ...player.piles.flatMap((pile, slot): GameAction[] => pile.length && !challenge.lostSlots.includes(slot) ? [{ type: 'challengeLoseDemon', cardId: pile.at(-1)!.instanceId }] : [])];
  }
  if (!challenge.participantIds.includes(viewerId) || challenge.readyIds.includes(viewerId)) return interruptingMagics;
  const actions: GameAction[] = [...interruptingMagics];
  if (!Object.hasOwn(challenge.commitments, viewerId)) {
    actions.push({ type: 'challengeCommit', cardId: null });
    for (const card of player.hand) {
      const definition = CARD_DEFINITIONS[card.definitionId];
      if (!definition.modifier || definition.modifier.kind === 'per-gem-undefined') continue;
      if (challenge.kind === 'duel' && treasureCount(player) - 1 < challenge.stake!) continue;
      if (definition.modifier.kind === 'choice') for (const elementChoice of definition.modifier.elements) actions.push({ type: 'challengeCommit', cardId: card.instanceId, elementChoice });
      else actions.push({ type: 'challengeCommit', cardId: card.instanceId });
    }
  } else actions.push({ type: 'challengeReady' });
  for (let slot = 0; slot < player.piles.length; slot++) for (const card of player.piles[slot].slice(0, -1)) actions.push({ type: 'challengeReplace', slot, cardId: card.instanceId });
  return actions;
}
function beginPreparation(state: GameState, now: number): void {
  const challenge = state.challenge!;
  challenge.phase = 'preparation';
  delete challenge.window;
  for (const playerId of challenge.participantIds) {
    const player = state.players.find(candidate => candidate.id === playerId)!;
    if (artifactSources(player).some(c => artifactEffect(c) === 'author-artifact-necronomicon')) {
      const blocked = [...player.piles.flat(), ...(player.familiar ? [player.familiar] : [])].filter(card => card.blocked);
      for (const card of blocked) { delete card.blocked; delete card.karmaCircleId; }
      if (blocked.length) challengeEvent(state, 'artifactPassive', `Necronomicon risveglia ${blocked.length} ${blocked.length === 1 ? 'Demone' : 'Demoni'} quando ${player.name} accetta la sfida.`, now, player.id, { challengeId: challenge.id, cardIds: blocked.map(card => card.instanceId) });
    }
  }
  challengeEvent(state, 'challengePreparation', 'Preparazione: scelte coperte e sostituzioni nelle proprie Pile; nessuna scadenza della scelta obbligatoria.', now, undefined, { challengeId: challenge.id, participantIds: challenge.participantIds, bossOrientation: state.boss?.orientation });
}
function clockwiseReactionOrder(state: GameState, actorId: string, includeActor: boolean): string[] {
  const actorIndex = state.players.findIndex(player => player.id === actorId);
  if (actorIndex < 0) return [];
  return state.players.map((_, offset) => state.players[(actorIndex + offset + (includeActor ? 0 : 1)) % state.players.length].id);
}
function nextWindow(state: GameState, now: number): void {
  const challenge = state.challenge!;
  delete challenge.window;
  while (challenge.reactionQueue.length) {
    const actorId = challenge.reactionQueue.shift()!;
    const player = state.players.find(player => player.id === actorId)!;
    if (!shiftActions(state, player).length && !challengeMagicActions(state, player).length) continue;
    challenge.window = { actorId, expiresAt: now + REACTION_MS, durationMs: REACTION_MS };
    challengeEvent(state, 'challengeWindow', `Finestra facoltativa di reazione: ${REACTION_MS / 1000} secondi di tempo di gioco.`, now, actorId, { challengeId: challenge.id, expiresAt: challenge.window.expiresAt });
    return;
  }
  beginPreparation(state, now);
}
export function declareChallengeMutable(state: GameState, actorId: string, action: Extract<GameAction, { type: 'challengeBoss' | 'challengeMagist' }>, now: number): void {
  const duel = action.type === 'challengeMagist';
  const authorCards = isAuthorPreset(state.presetId);
  if (!duel && state.boss?.provisional) state.boss.revealed = true;
  state.challenge = {
    id: `challenge-${state.challengeHistory.length + 1}`, kind: duel ? 'duel' : 'boss', phase: 'intervention', attackerId: actorId,
    ...(duel ? { defenderId: action.targetId!, stake: action.stake! } : {}), participantIds: duel ? [actorId, action.targetId!] : [actorId],
    committedIds: [], readyIds: [], revealed: [], counts: [], substitutions: [], rotations: [], remainingDemonLosses: 0,
    policy: `${state.presetId}/Addendum-1; aperti risolti soltanto dalle policy tecniche pubbliche`, blockedDependencies: [...(state.presetId === 'ale-beta' ? [] : state.presetId === TOM_NO_ARTIFACTS ? TOM_NO_ARTIFACTS_BLOCKERS : authorCards ? AUTHOR_PLAYTEST_BLOCKERS : CHALLENGE_BLOCKERS)],
    commitments: {}, reactionQueue: clockwiseReactionOrder(state, actorId, true), lostSlots: [], handLosses: 0,
  };
  challengeEvent(state, 'challengeDeclared', duel ? `Duello dichiarato: posta ${action.stake} tesori.` : `Sfida dichiarata: ${state.boss?.name ?? 'Boss'}.`, now, actorId, { challengeId: state.challenge.id, kind: state.challenge.kind, participantIds: state.challenge.participantIds, ...(duel ? { stake: action.stake } : {}), fixture: !authorCards, ...(state.boss?.provisional ? { bossId: state.boss.id, provisional: true } : {}) });
  nextWindow(state, now);
}
function rotateBoss(state: GameState, actorId: string, steps: number, source: 'intervention' | 'boss-response', now: number): void {
  const boss = state.boss!;
  const from = boss.orientation;
  boss.orientation = (from + steps + boss.sides.length) % boss.sides.length;
  const rotation = { actorId, from, to: boss.orientation, source };
  state.challenge!.rotations.push(rotation);
  challengeEvent(state, 'bossRotated', `Il Boss ruota di ${Math.abs(steps)} posizione/i in senso ${steps < 0 ? 'antiorario' : 'orario'}: lato ${boss.sides[boss.orientation].label}.`, now, actorId, { challengeId: state.challenge!.id, ...rotation });
}
function completeChallenge(state: GameState, now: number): void {
  const challenge = state.challenge!;
  challengeEvent(state, 'challengeCleanup', 'Sfida conclusa: pulizia completata; le carte modificatore non attivano il testo principale.', now, undefined, { challengeId: challenge.id, result: challenge.result });
  const { commitments: _commitments, reactionQueue: _queue, lostSlots: _slots, handLosses: _hand, window: _window, ...publicRecord } = challenge;
  state.challengeHistory.push({ ...publicRecord, completedAt: now });
  state.challenge = null;
}
function transferHandAndFinish(state: GameState, now: number): void {
  const challenge = state.challenge!;
  const result = challenge.result!;
  if (challenge.handLosses) {
    const loser = state.players.find(player => player.id === result.loserId)!;
    const winner = state.players.find(player => player.id === result.winnerId)!;
    const candidates = [...loser.hand].sort((a, b) => a.instanceId.localeCompare(b.instanceId));
    const selected: CardInstance[] = [];
    for (let index = 0; index < challenge.handLosses; index++) selected.push(candidates.splice(isAuthorPreset(state.presetId) ? Math.floor(random(state) * candidates.length) : 0, 1)[0]);
    const ids = new Set(selected.map(card => card.instanceId));
    loser.hand = loser.hand.filter(card => !ids.has(card.instanceId));
    winner.hand.push(...selected);
    const transfer = { from: loser.id, to: winner.id, count: selected.length };
    result.handTransfers.push(transfer);
    challengeEvent(state, 'challengeHandTransferred', `${selected.length} carte della mano trasferite secondo la policy tecnica; identità riservate.`, now, loser.id, { challengeId: challenge.id, ...transfer });
  }
  completeChallenge(state, now);
}
function resolveStake(state: GameState, now: number): void {
  const challenge = state.challenge!;
  const result = challenge.result!;
  const loser = state.players.find(player => player.id === result.loserId)!;
  const winner = state.players.find(player => player.id === result.winnerId)!;
  const plan = stakePlan(loser, challenge.stake!);
  if (treasureCount(loser) < challenge.stake! || ((!isAuthorPreset(state.presetId)) && winner.hand.length + plan.hand > PRESET.handLimit)) {
    result.outcome = 'interrupted';
    delete result.winnerId;
    delete result.loserId;
    challengeEvent(state, 'challengeInterrupted', 'Risoluzione posta bloccata: disponibilità/capienza insufficiente secondo la policy tecnica; nessun trasferimento.', now, undefined, { challengeId: challenge.id });
    completeChallenge(state, now);
    return;
  }
  for (const gemId of [...loser.gems].sort().slice(0, plan.gems)) {
    loser.gems.splice(loser.gems.indexOf(gemId), 1);
    winner.gems.push(gemId);
    result.gemTransfers.push({ from: loser.id, to: winner.id, gemId });
  }
  if (plan.gems) challengeEvent(state, 'challengeGemsTransferred', `${plan.gems} Gemme della posta trasferite.`, now, loser.id, { challengeId: challenge.id, transfers: result.gemTransfers });
  challenge.remainingDemonLosses = plan.demons;
  challenge.handLosses = plan.hand;
  if (plan.demons) {
    challenge.phase = 'stake';
    challengeEvent(state, 'challengeDemonChoice', `Il perdente sceglie ${plan.demons} cima/e da rimandare nel mazzo, una per Pila.`, now, loser.id, { challengeId: challenge.id, count: plan.demons });
  } else transferHandAndFinish(state, now);
}
function normalizedModifier(card: CardInstance | null, elementChoice?: string): ChallengeModifier | undefined {
  if (!card) return;
  const modifier = CARD_DEFINITIONS[card.definitionId].modifier;
  if (modifier?.kind === 'choice') return { kind: 'numeric', element: elementChoice!, amount: modifier.amount };
  return modifier;
}
function revealAndResolve(state: GameState, now: number): void {
  const challenge = state.challenge!;
  let bossResponse: CardInstance | undefined;
  for (const actorId of challenge.participantIds) {
    const player = state.players.find(player => player.id === actorId)!;
    const commitment = challenge.commitments[actorId];
    const index = player.hand.findIndex(card => card.instanceId === commitment.cardId);
    const card = commitment.cardId === null ? null : player.hand.splice(index, 1)[0];
    if (card) state.discard.push(card);
    challenge.revealed.push({ actorId, source: 'player', card, ...(commitment.elementChoice ? { elementChoice: commitment.elementChoice } : {}), ...(normalizedModifier(card, commitment.elementChoice) ? { modifier: normalizedModifier(card, commitment.elementChoice) } : {}) });
  }
  if (challenge.kind === 'boss' && state.bossDeck.length) {
    const card = state.bossDeck.shift()!;
    bossResponse = card;
    state.discard.push(card);
    const definition = CARD_DEFINITIONS[card.definitionId];
    let elementChoice: string | undefined;
    if (definition.modifier?.kind === 'choice') {
      // Declared fixture adversarial choice: smallest attacker-minus-Boss margin, ties in printed option order.
      let worst = Number.POSITIVE_INFINITY;
      const attacker = state.players.find(player => player.id === challenge.attackerId)!;
      for (const candidate of definition.modifier.elements) {
        const modifiers = [...challenge.revealed.flatMap(item => item.modifier ? [item.modifier] : []), normalizedModifier(card, candidate)!];
        const margin = countPlayerStars(attacker, modifiers).after - bossCount(state.boss!, modifiers, attacker.element).final;
        if (margin < worst) { worst = margin; elementChoice = candidate; }
      }
    }
    challenge.revealed.push({ actorId: 'boss', source: 'boss', card, ...(elementChoice ? { elementChoice } : {}), ...(normalizedModifier(card, elementChoice) ? { modifier: normalizedModifier(card, elementChoice) } : {}) });
  }
  challengeEvent(state, 'challengeRevealed', 'Rivelazione simultanea: carte e alternative impegnate sono ora pubbliche.', now, undefined, { challengeId: challenge.id, modifiers: challenge.revealed });
  if (bossResponse) {
    const shifter = CARD_DEFINITIONS[bossResponse.definitionId].starshifter;
    if (shifter) rotateBoss(state, 'boss', shifter.clockwiseSteps, 'boss-response', now);
  }
  const modifiers = challenge.revealed.flatMap(item => item.modifier ? [item.modifier] : []);
  challengeEvent(state, 'challengeModifiersApplied', 'Effetti globali per elemento: protezione gialla > X > numerici; minimo 0 per ciascun Demone.', now, undefined, { challengeId: challenge.id, modifiers });
  challenge.counts = state.players.map(player => countPlayerStars(player, modifiers));
  if (state.presetId === 'ale-beta') for (const player of state.players) {
    const ownFire = challenge.revealed.some(r => r.actorId === player.id && r.card && (CARD_DEFINITIONS[r.card.definitionId].tribute?.elements ?? [CARD_DEFINITIONS[r.card.definitionId].element]).includes('Fuoco'));
    if (ownFire && aleHas(player, 'orias')) { const count = challenge.counts.find(c => c.playerId === player.id)!; count.before += 2; count.after += 2; count.temporaryAdjustment = (count.temporaryAdjustment ?? 0) + 2; }
  }
  const attackerStars = challenge.counts.find(count => count.playerId === challenge.attackerId)!.after;
  let defenderStars: number;
  if (challenge.kind === 'boss') {
    const attacker = state.players.find(player => player.id === challenge.attackerId)!;
    challenge.bossCount = bossCount(state.boss!, modifiers, attacker.element);
    defenderStars = challenge.bossCount.final;
  } else defenderStars = challenge.counts.find(count => count.playerId === challenge.defenderId)!.after;
  challengeEvent(state, 'challengeCounted', `Conteggio finale: attaccante ${attackerStars}, ${challenge.kind === 'boss' ? 'Boss' : 'difensore'} ${defenderStars}.`, now, undefined, { challengeId: challenge.id, counts: challenge.counts, ...(challenge.bossCount ? { bossCount: challenge.bossCount, orientation: state.boss!.orientation } : {}) });
  const outcome = attackerStars > defenderStars ? 'attacker-wins' : attackerStars < defenderStars ? 'defender-wins' : 'tie';
  const winnerId = outcome === 'tie' ? undefined : outcome === 'attacker-wins' ? challenge.attackerId : challenge.defenderId;
  const loserId = outcome === 'tie' ? undefined : outcome === 'attacker-wins' ? challenge.defenderId : challenge.attackerId;
  challenge.result = { outcome, ...(winnerId ? { winnerId } : {}), ...(loserId ? { loserId } : {}), gemsAwarded: 0, removedDemonIds: [], gemTransfers: [], handTransfers: [] };
  challengeEvent(state, 'challengeOutcome', outcome === 'tie' ? 'Parità: nessuna Gemma Boss e nessuna posta nel duello secondo la policy tecnica.' : outcome === 'attacker-wins' ? 'L’attaccante vince la sfida.' : 'Il difensore vince il confronto.', now, undefined, { challengeId: challenge.id, outcome, ...(winnerId ? { winnerId } : {}), ...(loserId ? { loserId } : {}) });
  if (challenge.kind === 'boss') {
    if (outcome === 'attacker-wins') {
      const gemId = state.gemSupply.shift()!;
      state.players.find(player => player.id === challenge.attackerId)!.gems.push(gemId);
      challenge.result.gemsAwarded = 1;
      challengeEvent(state, 'bossGemAwarded', `Boss superato: ottenuta 1 Gemma${state.boss?.provisional ? ' con la carta provvisoria' : ' fixture'}.`, now, challenge.attackerId, { challengeId: challenge.id, gemId });
      if (state.boss?.provisional) {
        const conquered = state.boss;
        if (state.presetId === 'ale-beta') state.players.find(player => player.id === challenge.attackerId)!.acquiredBosses!.push(structuredClone(conquered));
        challengeEvent(state, 'bossConquered', `${conquered.name} conquistato; il prossimo Boss resta coperto.`, now, challenge.attackerId, { challengeId: challenge.id, bossId: conquered.id });
        state.boss = state.bossDrawPile.shift() ?? null;
      }
    }
    completeChallenge(state, now);
  } else if (outcome === 'tie') completeChallenge(state, now);
  else resolveStake(state, now);
}
function bossCount(boss: BossView, modifiers: ChallengeModifier[], attackerElement?: string): StarBreakdown {
  const sideIndex = bossSideIndex(boss, attackerElement);
  const side = boss.sides[sideIndex];
  return countElementalStars({ cardId: `${boss.id}/side-${sideIndex}`, definitionId: boss.id, element: side.element, printed: side.stars, reference: side.stars }, modifiers);
}
export function applyChallengeMutable(state: GameState, actorId: string, action: GameAction, now: number): void {
  const challenge = state.challenge!;
  const player = state.players.find(player => player.id === actorId)!;
  switch (action.type) {
    case 'challengePass':
      challengeEvent(state, 'challengePassed', 'Spostastelle: intervento facoltativo passato.', now, actorId, { challengeId: challenge.id });
      nextWindow(state, now);
      break;
    case 'challengeShift': {
      const [card] = player.hand.splice(player.hand.findIndex(card => card.instanceId === action.cardId), 1);
      state.discard.push(card);
      resolveChallengeShiftMutable(state, actorId, card, action.mode, action.targetId, now, action.steps);
      break;
    }
    case 'challengeMagic': {
      const [card] = player.hand.splice(player.hand.findIndex(card => card.instanceId === action.cardId), 1);
      const definition = CARD_DEFINITIONS[card.definitionId];
      state.discard.push(card);
      if (definition.effect === 'author-magic-geomanzia') {
        rotateBoss(state, actorId, 2, 'intervention', now);
        challenge.starshiftersBlocked = true;
        challengeEvent(state, 'challengeMagic', 'Geomanzia: Boss ruotato di 2 posizioni; nessuno può usare Spostastelle durante questa sfida.', now, actorId, { challengeId: challenge.id, card });
        challenge.reactionQueue = clockwiseReactionOrder(state, actorId, false);
        nextWindow(state, now);
      } else if (definition.effect === 'author-magic-venerare') {
        if (state.boss) {
          state.boss.revealed = false;
          state.bossDrawPile = shuffle([state.boss, ...state.bossDrawPile], state);
          state.boss = state.bossDrawPile.shift() ?? null;
          if (state.boss) state.boss.revealed = false;
        }
        challenge.result = { outcome: 'interrupted', gemsAwarded: 0, removedDemonIds: [], gemTransfers: [], handTransfers: [] };
        challengeEvent(state, 'challengeMagic', 'Venerare altri: mazzo Boss rimescolato e coperto; la sfida si conclude.', now, actorId, { challengeId: challenge.id, card });
        completeChallenge(state, now);
      }
      break;
    }
    case 'challengeReplace': {
      const pile = player.piles[action.slot];
      const [card] = pile.splice(pile.findIndex(card => card.instanceId === action.cardId), 1);
      pile.push(card);
      const replacement = { playerId: actorId, slot: action.slot, cardId: action.cardId };
      challenge.substitutions.push(replacement);
      challengeEvent(state, 'challengeReplaced', `Sostituita la cima della Pila ${action.slot + 1}: nessuna azione, nessun effetto Entrata.`, now, actorId, { challengeId: challenge.id, ...replacement, stars: countPlayerStars(player) });
      break;
    }
    case 'challengeCommit':
      // Actor IDs are untrusted strings; define an own property even for '__proto__'.
      Object.defineProperty(challenge.commitments, actorId, { value: { cardId: action.cardId, ...(action.elementChoice ? { elementChoice: action.elementChoice } : {}) }, enumerable: true, configurable: true, writable: true });
      challenge.committedIds.push(actorId);
      challengeEvent(state, 'challengeCommitted', 'Scelta impegnata coperta; carta e alternativa restano riservate.', now, actorId, { challengeId: challenge.id });
      break;
    case 'challengeReady':
      challenge.readyIds.push(actorId);
      challengeEvent(state, 'challengeReady', 'Preparazione pronta: scelta e sostituzioni bloccate.', now, actorId, { challengeId: challenge.id });
      if (challenge.readyIds.length === challenge.participantIds.length) revealAndResolve(state, now);
      break;
    case 'challengeLoseDemon': {
      const selected = player.piles.flat().find(card => card.instanceId === action.cardId)!;
      if (CARD_DEFINITIONS[selected.definitionId].effect === 'author-raktabija' && player.hand.length > 0) {
        state.pendingEffect = { actorId, sourceCardId: selected.instanceId, sourceDefinitionId: selected.definitionId, kind: 'raktabija-save', targetCardId: selected.instanceId, targetPlayerId: player.id, releaseContext: 'challenge' };
        challengeEvent(state, 'raktabijaPrompt', 'Raktabija dovrebbe essere liberato: puoi scartare una carta per lasciarlo attivo nella tua Cerchia.', now, actorId, { challengeId: challenge.id, card: selected });
        break;
      }
      const { card, slot, returnsToLimbo } = releaseActiveDemonMutable(state, player, action.cardId);
      challenge.lostSlots.push(slot);
      challenge.remainingDemonLosses--;
      challenge.result!.removedDemonIds.push(card.instanceId);
      challengeEvent(state, 'challengeDemonReturned', returnsToLimbo ? `Kukegen liberato dalla Pila ${slot + 1}: torna nel Limbo; il resto della Pila rimane.` : `Cima della Pila ${slot + 1} rimandata in fondo al mazzo evocazioni; il resto della Pila rimane.`, now, actorId, { challengeId: challenge.id, card, slot, remaining: challenge.remainingDemonLosses });
      if (!challenge.remainingDemonLosses) transferHandAndFinish(state, now);
      break;
    }
  }
}

export function completeRaktabijaChallengeLossMutable(state: GameState, actorId: string, cardId: string, prevented: boolean, now: number): void {
  const challenge = state.challenge!;
  const player = state.players.find(candidate => candidate.id === actorId)!;
  challenge.lostSlots.push(player.piles.findIndex(pile => pile.at(-1)?.instanceId === cardId));
  challenge.remainingDemonLosses--;
  if (!prevented) {
    const { card, slot, returnsToLimbo } = releaseActiveDemonMutable(state, player, cardId);
    challenge.result!.removedDemonIds.push(card.instanceId);
    challengeEvent(state, 'challengeDemonReturned', returnsToLimbo ? `Kukegen liberato dalla Pila ${slot + 1}: torna nel Limbo; il resto della Pila rimane.` : `Cima della Pila ${slot + 1} rimandata in fondo al mazzo evocazioni; il resto della Pila rimane.`, now, actorId, { challengeId: challenge.id, card, slot, remaining: challenge.remainingDemonLosses });
  } else challengeEvent(state, 'raktabijaSaved', 'Raktabija resta attivo nella Cerchia dopo lo scarto sostitutivo.', now, actorId, { challengeId: challenge.id, cardId, remaining: challenge.remainingDemonLosses });
  if (!challenge.remainingDemonLosses) transferHandAndFinish(state, now);
}

/** Resolves a Spostastelle that has already been removed from hand and discarded. */
export function resolveChallengeShiftMutable(state: GameState, actorId: string, card: CardInstance, mode: 'rotate' | 'refuse' | 'redirect', targetId: string | undefined, now: number, steps?: number): void {
  const challenge = state.challenge!;
  const player = state.players.find(player => player.id === actorId)!;
  const shifter = CARD_DEFINITIONS[card.definitionId].starshifter!;
  challengeEvent(state, 'challengeStarshifter', `Spostastelle: modalità ${mode}.`, now, actorId, { challengeId: challenge.id, card, mode });
  if (mode === 'rotate') {
    rotateBoss(state, actorId, steps ?? shifter.clockwiseSteps, 'intervention', now);
    challenge.reactionQueue = clockwiseReactionOrder(state, actorId, false);
    nextWindow(state, now);
    return;
  }
  // Legality guarantees this mandatory draw; spending the Shifter already freed a hand slot.
  if (shifter.refuseOrRedirectAndDraw) {
    player.hand.push(state.supply.shift()!);
    challengeEvent(state, 'challengeShiftDraw', 'Modalità rifiuto/deviazione: pescata una carta.', now, actorId, { challengeId: challenge.id });
  }
  if (mode === 'refuse') {
    challenge.result = { outcome: 'refused', gemsAwarded: 0, removedDemonIds: [], gemTransfers: [], handTransfers: [] };
    challengeEvent(state, 'challengeRefused', 'Il difensore rifiuta la sfida.', now, actorId, { challengeId: challenge.id });
    completeChallenge(state, now);
    return;
  }
  const previousDefenderId = challenge.defenderId;
  challenge.defenderId = targetId!;
  challenge.participantIds = [challenge.attackerId, targetId!];
  challengeEvent(state, 'challengeRedirected', 'Sfida deviata verso un altro Magista; il giro di reazioni prosegue in senso orario.', now, actorId, { challengeId: challenge.id, previousDefenderId, defenderId: targetId });
  challenge.reactionQueue = clockwiseReactionOrder(state, actorId, false);
  nextWindow(state, now);
}

/** Restarts normal challenge priority after a nested reaction cancels a Spostastelle. */
export function cancelChallengeShiftMutable(state: GameState, actorId: string, now: number): void {
  if (!state.challenge) return;
  state.challenge.reactionQueue = clockwiseReactionOrder(state, actorId, false);
  nextWindow(state, now);
}
export function expireChallengeWindowMutable(state: GameState, now: number): void {
  const challenge = state.challenge;
  if (!challenge?.window || now < challenge.window.expiresAt) return;
  challengeEvent(state, 'challengeWindowExpired', 'Scaduta la sola risposta facoltativa Spostastelle.', now, challenge.window.actorId, { challengeId: challenge.id });
  nextWindow(state, now);
}
export function interruptChallengeMutable(state: GameState, now: number): void {
  if (!state.challenge) return;
  state.challenge.result = { ...(state.challenge.result ?? { gemsAwarded: 0, removedDemonIds: [], gemTransfers: [], handTransfers: [] }), outcome: 'interrupted' };
  challengeEvent(state, 'challengeInterrupted', state.challenge.revealed.length ? 'Sfida interrotta dall’arresto tecnico; gli effetti già risolti restano registrati.' : 'Sfida interrotta dall’arresto tecnico; scelte non rivelate e carte ancora in mano.', now, undefined, { challengeId: state.challenge.id });
  completeChallenge(state, now);
}
export const challengePolicies = CHALLENGE_POLICY;

import { bossSideIndex } from '../shared/boss.js';
import type { ChallengeModifier, Difficulty, GameAction, GameView, PlayerView } from '../shared/game.js';
import { CARD_DEFINITIONS } from '../content/catalog.js';
import { countElementalStars, countPlayerStars } from '../engine/challenges.js';
import { passiveStars } from '../engine/author-effects.js';
import { resourceValue } from '../engine/payments.js';

type Commit = Extract<GameAction, { type: 'challengeCommit' }>;
type BossDeclaration = Extract<GameAction, { type: 'challengeBoss' }>;
const topValue = (definitionId: string): number => {
  const card = CARD_DEFINITIONS[definitionId];
  return card.stars + (card.effect === 'passive-star' ? 1 : 0);
};
function committedModifier(view: GameView, self: PlayerView, action: Commit): ChallengeModifier[] {
  if (!action.cardId) return [];
  const card = self.hand?.find(card => card.instanceId === action.cardId);
  const modifier = card && CARD_DEFINITIONS[card.definitionId].modifier;
  if (!modifier || modifier.kind === 'per-gem-undefined') return [];
  return modifier.kind === 'choice' ? [{ kind: 'numeric', element: action.elementChoice!, amount: modifier.amount }] : [modifier];
}
/** Uses the same per-Demon arithmetic as the engine, with only visible tops and one's own card. */
function visibleMargin(view: GameView, self: PlayerView, opponentId: string | undefined, modifiers: ChallengeModifier[] = [], orientation = view.boss?.orientation): number {
  const own = countPlayerStars(self, modifiers).after;
  if (opponentId) {
    const opponent = view.players.find(player => player.id === opponentId)!;
    return own - countPlayerStars(opponent, modifiers).after;
  }
  if (!view.boss || orientation === undefined) return own;
  if (!view.boss.sides.length) return own;
  const playerIndex = ['Etere', 'Acqua', 'Fuoco', 'Terra', 'Aria'].indexOf(self.element);
  const sideIndex = bossSideIndex(view.boss, self.element, orientation);
  const side = view.boss.sides[sideIndex];
  return own - countElementalStars({ cardId: `${view.boss.id}/side-${sideIndex}`, definitionId: view.boss.id, element: side.element, printed: side.stars, reference: side.stars }, modifiers).final;
}
function visibleCommitments(self: PlayerView): Commit[] {
  const actions: Commit[] = [{ type: 'challengeCommit', cardId: null }];
  for (const card of self.hand ?? []) {
    const modifier = CARD_DEFINITIONS[card.definitionId].modifier;
    if (!modifier || modifier.kind === 'per-gem-undefined') continue;
    if (modifier.kind === 'choice') for (const elementChoice of modifier.elements) actions.push({ type: 'challengeCommit', cardId: card.instanceId, elementChoice });
    else actions.push({ type: 'challengeCommit', cardId: card.instanceId });
  }
  return actions;
}
function bestBossMargin(view: GameView, self: PlayerView, orientation = view.boss?.orientation, spentCardId?: string): number {
  return Math.max(...visibleCommitments(self).filter(commit => commit.cardId !== spentCardId)
    .map(commit => visibleMargin(view, self, undefined, committedModifier(view, self, commit), orientation)));
}

function optionalReaction(view: GameView, self: PlayerView, difficulty: Difficulty): GameAction {
  const pass = view.legalActions.find(action => action.type === 'challengePass')!;
  const magics = view.legalActions.filter((action): action is Extract<GameAction, { type: 'challengeMagic' }> => action.type === 'challengeMagic');
  const shifts = view.legalActions.filter((action): action is Extract<GameAction, { type: 'challengeShift' }> => action.type === 'challengeShift');
  const challenge = view.challenge!;
  if (!shifts.length) return difficulty === 'easy' ? pass : magics[0] ?? pass;
  const attacker = view.players.find(player => player.id === challenge.attackerId)!;
  if (challenge.kind === 'boss') {
    const rotations = shifts.filter(action => action.mode === 'rotate');
    if (attacker.id === self.id) {
      if (!view.boss?.sides.length) return pass;
      const current = bestBossMargin(view, self);
      if (current > 0) return pass;
      const best = rotations.map(action => {
        const card = self.hand!.find(card => card.instanceId === action.cardId)!;
        const steps = action.steps ?? CARD_DEFINITIONS[card.definitionId].starshifter!.clockwiseSteps;
        return { action, margin: bestBossMargin(view, self, view.boss!.orientation + steps, action.cardId) };
      }).sort((left, right) => right.margin - left.margin)[0];
      return best && best.margin > current ? best.action : pass;
    }
    if (difficulty === 'easy') return view.turnNumber % 2 === 0 ? rotations[0] ?? pass : pass;
    const currentMargin = visibleMargin(view, attacker, undefined);
    const ranked = rotations.map(action => {
      const card = self.hand!.find(card => card.instanceId === action.cardId)!;
      const steps = action.steps ?? CARD_DEFINITIONS[card.definitionId].starshifter!.clockwiseSteps;
      const orientation = (view.boss!.orientation + steps + view.boss!.sides.length) % view.boss!.sides.length;
      const delta = visibleMargin(view, attacker, undefined, [], orientation) - currentMargin;
      const leader = attacker.gems.length >= Math.max(...view.players.map(player => player.gems.length));
      const score = attacker.id === self.id ? delta : (difficulty === 'hard' || leader) ? -delta : 0;
      return { action, score };
    }).sort((left, right) => right.score - left.score);
    return ranked[0]?.score > 0 ? ranked[0].action : pass;
  }
  const margin = visibleMargin(view, self, attacker.id);
  if (margin >= 0) return pass;
  const refuse = shifts.find(action => action.mode === 'refuse');
  if (difficulty === 'easy') return refuse ?? pass;
  const redirects = shifts.filter(action => action.mode === 'redirect').map(action => ({
    action, margin: visibleMargin(view, view.players.find(player => player.id === action.targetId)!, attacker.id),
  })).sort((left, right) => right.margin - left.margin);
  if (redirects[0] && (difficulty === 'medium' || redirects[0].margin >= 0)) return redirects[0].action;
  return refuse ?? redirects[0]?.action ?? pass;
}
function chooseChallengeAction(view: GameView, self: PlayerView, difficulty: Difficulty): GameAction {
  const actions = view.legalActions;
  if (view.challenge!.phase === 'intervention') return optionalReaction(view, self, difficulty);
  if (view.challenge!.phase === 'stake') {
    const losses = actions.filter((action): action is Extract<GameAction, { type: 'challengeLoseDemon' }> => action.type === 'challengeLoseDemon');
    return [...losses].sort((left, right) => {
      const leftCard = self.piles.flat().find(card => card.instanceId === left.cardId)!;
      const rightCard = self.piles.flat().find(card => card.instanceId === right.cardId)!;
      return topValue(leftCard.definitionId) - topValue(rightCard.definitionId);
    })[0] ?? actions[0];
  }
  // Once committed, finish preparation: never oscillate among equivalent tops.
  const ready = actions.find(action => action.type === 'challengeReady');
  if (ready) return ready;
    const replacements = actions.filter((action): action is Extract<GameAction, { type: 'challengeReplace' }> => action.type === 'challengeReplace').map(action => {
    const pile = self.piles[action.slot];
    const replacement = pile.find(card => card.instanceId === action.cardId)!;
    const after = structuredClone(self);
    after.piles[action.slot] = [...pile.filter(card => card.instanceId !== replacement.instanceId), replacement];
    return { action, gain: countPlayerStars(after).after - countPlayerStars(self).after };
  }).filter(candidate => candidate.gain > 0);
  if (replacements.length) return difficulty === 'easy' ? replacements[0].action : replacements.sort((left, right) => right.gain - left.gain)[0].action;
  const commits = actions.filter((action): action is Commit => action.type === 'challengeCommit');
  const opponentId = view.challenge!.kind === 'duel' ? view.challenge!.participantIds.find(id => id !== self.id) : undefined;
  const baseline = visibleMargin(view, self, opponentId);
  const ranked = commits.map(action => ({ action, gain: visibleMargin(view, self, opponentId, committedModifier(view, self, action)) - baseline - (difficulty === 'hard' && action.cardId ? 0.25 : 0) }));
  if (difficulty === 'easy') return ranked.find(candidate => candidate.gain > 0)?.action ?? commits.find(action => action.cardId === null) ?? actions[0];
  return ranked.sort((left, right) => right.gain - left.gain || Number(left.action.cardId !== null) - Number(right.action.cardId !== null))[0]?.action ?? actions[0];
}
function declarationForTurn(view: GameView, self: PlayerView, difficulty: Difficulty, allowDevelopment = true): GameAction | undefined {
  // Bots never initiate duels against Magists. They still defend and complete a duel initiated by a human.
  const declarations = view.legalActions.filter((action): action is BossDeclaration => action.type === 'challengeBoss');
  if (!declarations.length) return;
  const turnStart = [...view.events].reverse().find(event => event.type === 'turnStarted')?.version ?? 0;
  if (view.events.some(event => event.type === 'challengeDeclared' && event.actorId === self.id && event.version > turnStart)) return;
  // Keep the synthetic presets exercising challenge resolution independently of playtest strategy.
  if (!view.boss?.fixture) {
    if (!view.boss?.sides.length) {
      // The concealed Boss contributes no usable information. Develop a Circle before risking a challenge.
      if (countPlayerStars(self).after < 3) return;
    } else {
      const boss = view.boss;
      const canRotateToWin = (self.hand ?? []).some(card => {
        const shifter = CARD_DEFINITIONS[card.definitionId].starshifter;
        const rotations = shifter ? shifter.rotationSteps ?? [shifter.clockwiseSteps] : [];
        return rotations.some(steps => bestBossMargin(view, self, boss.orientation + steps, card.instanceId) > 0);
      });
      if (bestBossMargin(view, self) <= 0 && !canRotateToWin) return;
    }
  }
  if (allowDevelopment && difficulty !== 'easy' && view.actionsRemaining > 1 && view.legalActions.some(action => action.type === 'summon' || action.type === 'draw')) return;
  return declarations[0];
}

/** Bots deliberately accept only the already-filtered network view. No clock or hidden RNG. */
export function chooseAction(view: GameView, difficulty: Difficulty): GameAction {
  const actions = view.legalActions;
  if (actions.length === 0) return { type: 'endTurn' };
  const player = view.players.find(player => Object.hasOwn(player, 'hand'));
  if (!player) return actions[0];
  if (view.pendingEffect) {
    if (view.pendingEffect.kind === 'anemos-target') return actions[0];
    if (view.pendingEffect.kind === 'artifact-anello-discard' || view.pendingEffect.kind === 'artifact-anello-place') return actions[0];
    if (view.pendingEffect.kind === 'sibilla-redraw' || view.pendingEffect.kind === 'orias-draw' || view.pendingEffect.kind === 'ora-replace' || view.pendingEffect.kind === 'magic-pranayama-offer' || view.pendingEffect.kind === 'magic-karma-offer' || view.pendingEffect.kind === 'magic-stella-offer') {
      return actions.find(action => action.type === 'resolveOptionalEffect' && action.accept === (difficulty !== 'easy')) ?? actions[0];
    }
    if (view.pendingEffect.kind === 'fate-good-samaritan' || view.pendingEffect.kind === 'fate-holy-inquisition') return actions[0];
    const choices = actions.filter((action): action is Extract<GameAction, { type: 'resolveEffect' }> => action.type === 'resolveEffect');
    return difficulty === 'easy' ? choices[0] ?? actions[0] : [...choices].sort((left, right) => resourceValue(CARD_DEFINITIONS[right.definitionId]) - resourceValue(CARD_DEFINITIONS[left.definitionId]))[0] ?? actions[0];
  }
  if (view.challenge) return chooseChallengeAction(view, player, difficulty);
  if (view.capabilities.bossChallenges || view.capabilities.magistDuels) {
    const declaration = declarationForTurn(view, player, difficulty);
    if (declaration) return declaration;
  }
  const summons = actions.filter((action): action is Extract<GameAction, { type: 'summon' }> => action.type === 'summon');
  const draw = actions.find(action => action.type === 'draw');
  const activate = actions.find(action => action.type === 'activate');
  const installArtifact = player.artifact ? undefined : actions.find(action => action.type === 'installArtifact');
  const endTurn = actions.find(action => action.type === 'endTurn') ?? { type: 'endTurn' as const };
  const openSlotSummons = summons.filter(action => view.presetId !== 'technical-fixtures' && player.piles[action.slot].length === 0)
    .sort((left, right) => {
      const a = CARD_DEFINITIONS[view.limbo.find(card => card.instanceId === left.cardId)!.definitionId];
      const b = CARD_DEFINITIONS[view.limbo.find(card => card.instanceId === right.cardId)!.definitionId];
      return b.stars - a.stars || a.cost - b.cost;
    });
  const activateArtifact = actions.find(action => action.type === 'activateArtifact');
  const magic = actions.find(action => action.type === 'playMagic');
  if (difficulty === 'easy') {
    // A simple visible-state policy: alternates drawing and the first legal summon.
    if (view.actionsRemaining === 2 && draw) return draw;
    return openSlotSummons[0] ?? installArtifact ?? summons[0] ?? magic ?? activateArtifact ?? draw ?? activate ?? endTurn;
  }
  if (difficulty === 'medium') {
    // Cheap summons first, preferring empty slots; otherwise replenish the hand.
    const ranked = [...summons].sort((left, right) => {
      const a = CARD_DEFINITIONS[view.limbo.find(card => card.instanceId === left.cardId)!.definitionId];
      const b = CARD_DEFINITIONS[view.limbo.find(card => card.instanceId === right.cardId)!.definitionId];
      return Number(Boolean(player?.piles[left.slot].length)) - Number(Boolean(player?.piles[right.slot].length)) || a.cost - b.cost || b.stars - a.stars;
    });
    return openSlotSummons[0] ?? installArtifact ?? ranked[0] ?? magic ?? activateArtifact ?? activate ?? draw ?? endTurn;
  }
  // Hard estimates marginal visible stars, replacement cost and E/A resource value.
  // It preserves high-value tops instead of spending resources on every legal summon.
  const ranked = summons.map(action => {
    const definition = CARD_DEFINITIONS[view.limbo.find(card => card.instanceId === action.cardId)!.definitionId];
    const pile = player?.piles[action.slot] ?? [];
    const oldTop = pile.at(-1);
    const oldDefinition = oldTop ? CARD_DEFINITIONS[oldTop.definitionId] : undefined;
    const oldStars = oldDefinition ? oldDefinition.stars + passiveStars(player, pile) : 0;
    const addedCard = view.limbo.find(card => card.instanceId === action.cardId)!;
    const newStars = definition.effect === 'author-nekomata' ? oldStars : definition.stars + passiveStars(player, [...pile, addedCard]);
    const effectValue = definition.effect === 'author-nekomata' && view.supplyCount > 0 ? 2.7 : definition.effect === 'author-puka' ? 1 : definition.effect === 'author-selkie' && (view.discard.length > 0 || action.paymentIds.length > 0) ? 0.9 : ['author-basan', 'author-jakalope'].includes(definition.effect) && view.supplyCount > 0 ? 0.9 : definition.effect === 'entry-draw' && view.supplyCount > 0 ? 0.9 : definition.effect === 'action-draw' && view.supplyCount > 0 && !player?.piles.some(pile => { const top = pile.at(-1); return top && CARD_DEFINITIONS[top.definitionId].effect === 'action-draw'; }) ? 0.3 : 0;
    return { action, score: (newStars - oldStars) * 2 + effectValue - definition.cost * 0.3 - pile.length * 0.1 };
  }).sort((left, right) => right.score - left.score);
  if (ranked[0]?.score > 0) return ranked[0].action;
  if (installArtifact) return installArtifact;
  if ((player?.handCount ?? 0) < 6) return magic ?? activateArtifact ?? activate ?? draw ?? { type: 'endTurn' };
  return (view.capabilities.bossChallenges || view.capabilities.magistDuels ? declarationForTurn(view, player, difficulty, false) : undefined) ?? { type: 'endTurn' };
}

import { botZDrawEffect, botZTheft } from './bot-z.js';
import { chooseBotLDevelopment, chooseBotLEffect } from './bot-l.js';
import { chooseBotTDevelopment } from './bot-t.js';
import { bossSideIndex } from '../shared/boss.js';
import type { ChallengeModifier, Difficulty, GameAction, GameView, PlayerView } from '../shared/game.js';
import { CARD_DEFINITIONS } from '../content/catalog.js';
import { countElementalStars, countPlayerStars } from '../engine/challenges.js';
import { passiveStars } from '../engine/author-effects.js';
import { artifactEffect, resourceValue } from '../engine/payments.js';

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
function botTDefensiveBonuses(view: GameView, self: PlayerView): Map<string, number> {
  const baseline = countPlayerStars(self).after;
  const bonuses = new Map<string, number>();
  for (const commit of visibleCommitments(self)) {
    if (!commit.cardId) continue;
    const gain = countPlayerStars(self, committedModifier(view, self, commit)).after - baseline;
    bonuses.set(commit.cardId, Math.max(bonuses.get(commit.cardId) ?? 0, gain));
  }
  return bonuses;
}

function bestBossMargin(view: GameView, self: PlayerView, orientation = view.boss?.orientation, spentCardId?: string): number {
  return Math.max(...visibleCommitments(self).filter(commit => commit.cardId !== spentCardId)
    .map(commit => visibleMargin(view, self, undefined, committedModifier(view, self, commit), orientation)));
}

function optionalReaction(view: GameView, self: PlayerView, difficulty: Difficulty): GameAction {
  const pass = view.legalActions.find(action => action.type === 'challengePass')!;
  if (self.name === 'Bot A' && view.challenge?.kind === 'boss' && countPlayerStars(self).after < 8) return pass;
  const magics = view.legalActions.filter((action): action is Extract<GameAction, { type: 'challengeMagic' }> => action.type === 'challengeMagic');
  const shifts = view.legalActions.filter((action): action is Extract<GameAction, { type: 'challengeShift' }> => action.type === 'challengeShift');
  const challenge = view.challenge!;
  if (!shifts.length) return difficulty === 'easy' ? pass : magics[0] ?? pass;
  const attacker = view.players.find(player => player.id === challenge.attackerId)!;
  if (challenge.kind === 'boss') {
    const rotations = shifts.filter(action => action.mode === 'rotate');
    if (attacker.id === self.id) {
      if (!view.boss?.sides.length) return pass;
      const margin = (orientation?: number, spentCardId?: string) => (self.name === 'Bot F' || self.name === 'Bot Z')
        ? visibleMargin(view, self, undefined, [], orientation)
        : bestBossMargin(view, self, orientation, spentCardId);
      const current = margin();
      if (current > 0) return pass;
      const best = rotations.map(action => {
        const card = self.hand!.find(card => card.instanceId === action.cardId)!;
        const steps = action.steps ?? CARD_DEFINITIONS[card.definitionId].starshifter!.clockwiseSteps;
        return { action, margin: margin(view.boss!.orientation + steps, action.cardId) };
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
  if ((self.name === 'Bot F' || self.name === 'Bot Z') && opponentId && view.players.find(player => player.id === opponentId)!.handCount > 0) {
    const qualifying = ranked.filter(candidate => candidate.action.cardId &&
      visibleMargin(view, self, opponentId, committedModifier(view, self, candidate.action)) >= 3);
    if (qualifying.length) return qualifying.sort((left, right) => right.gain - left.gain)[0].action;
  }
  if (difficulty === 'easy' && !(opponentId && (self.name === 'Bot T' || self.name === 'Bot A'))) return ranked.find(candidate => candidate.gain > 0)?.action ?? commits.find(action => action.cardId === null) ?? actions[0];
  return ranked.sort((left, right) => right.gain - left.gain || Number(left.action.cardId !== null) - Number(right.action.cardId !== null))[0]?.action ?? actions[0];
}
function botBossAttack(view: GameView, self: PlayerView): GameAction | undefined {
  const stars = countPlayerStars(self).after;
  const boss = view.boss;
  const bossAction = view.legalActions.find(action => action.type === 'challengeBoss');
  if (bossAction && boss && stars >= 5) {
    const shifters = (self.hand ?? []).flatMap(card => {
      const shifter = CARD_DEFINITIONS[card.definitionId].starshifter;
      const steps = shifter ? (shifter.rotationSteps ?? [shifter.clockwiseSteps]).filter(step => step !== 0) : [];
      return steps.length ? [steps] : [];
    });
    if (shifters.length && (!boss.sides.length || visibleMargin(view, self, undefined) > 0)) return bossAction;
    if (boss.sides.length && shifters.length >= 2 && shifters.some(steps => steps.some(step =>
      visibleMargin(view, self, undefined, [], boss.orientation + step) > 0,
    ))) return bossAction;
  }

}

function botGemDuel(view: GameView, self: PlayerView): GameAction | undefined {
  return view.legalActions.filter((action): action is Extract<GameAction, { type: 'challengeMagist' }> => action.type === 'challengeMagist')
    .sort((left, right) => (left.stake ?? 1) - (right.stake ?? 1))
    .find(action => {
      const target = view.players.find(player => player.id === action.targetId);
      if (!target?.gems.length) return false;
      if (target.handCount === 0 && visibleMargin(view, self, target.id) > 0) return true;
      return visibleCommitments(self).some(commit =>
        commit.cardId !== null && visibleMargin(view, self, target.id, committedModifier(view, self, commit)) >= 3,
      );
    });
}

function botFAttack(view: GameView, self: PlayerView): GameAction | undefined {
  return self.name === 'Bot Z'
    ? botGemDuel(view, self) ?? botBossAttack(view, self)
    : botBossAttack(view, self) ?? botGemDuel(view, self);
}

function botFReserveCost(view: GameView, self: PlayerView, paymentIds: string[]): number {
  const opponents = view.players.filter(player => player.id !== self.id).map(player => player.id);
  const targets = view.capabilities.bossChallenges ? [undefined, ...opponents] : opponents;
  return paymentIds.reduce((cost, id) => {
    const card = self.hand?.find(candidate => candidate.instanceId === id);
    if (!card) return cost;
    const usefulModifier = visibleCommitments(self).filter(commit => commit.cardId === id).some(commit => {
      const modifiers = committedModifier(view, self, commit);
      return countPlayerStars(self, modifiers).after > countPlayerStars(self).after ||
        targets.some(target => visibleMargin(view, self, target, modifiers) > visibleMargin(view, self, target));
    });
    const shifter = CARD_DEFINITIONS[card.definitionId].starshifter;
    return cost + (usefulModifier || shifter ? 1 : 0);
  }, 0);
}

function setupAttack(view: GameView, self: PlayerView, attackAfterSetup = botFAttack): GameAction | undefined {
  if (view.actionsRemaining < 2) return;
  const before = countPlayerStars(self).after;
  const setups = view.legalActions.flatMap(action => {
    if (action.type !== 'activate' && action.type !== 'summon') return [];
    const projected = structuredClone(self);
    if (action.type === 'activate') {
      const card = projected.piles.map(pile => pile.at(-1)).find(top => top?.instanceId === action.cardId);
      if (!card) return [];
      if (CARD_DEFINITIONS[card.definitionId].effect === 'author-bafometto') card.temporaryBonusStars = 2;
      else if (card.definitionId === 'ale-bafometto') card.temporaryBaseStars = 5;
      else return [];
    } else {
      const card = view.limbo.find(candidate => candidate.instanceId === action.cardId);
      if (!card) return [];
      projected.piles[action.slot].push({ ...card });
      projected.hand = projected.hand?.filter(candidate => !action.paymentIds.includes(candidate.instanceId));
      projected.handCount = projected.hand?.length ?? 0;
    }
    const gain = countPlayerStars(projected).after - before;
    if (gain <= 0 || !attackAfterSetup(view, projected)) return [];
    const payment = action.type === 'summon' ? action.paymentIds : [];
    return [{ action, gain, spent: payment.length, reserveCost: botFReserveCost(view, self, payment) }];
  });
  return setups.sort((left, right) => left.reserveCost - right.reserveCost || right.gain - left.gain || left.spent - right.spent)[0]?.action;
}

function profileDuel(view: GameView, self: PlayerView): GameAction | undefined {
  const isBotT = self.name === 'Bot T';
  const candidates = view.legalActions.flatMap(action => {
    if (action.type !== 'challengeMagist') return [];
    const target = view.players.find(player => player.id === action.targetId);
    if (!target || (isBotT && self.gems.length !== 4 && target.gems.length !== 4)) return [];
    const margin = Math.max(...visibleCommitments(self).map(commit =>
      visibleMargin(view, self, target.id, committedModifier(view, self, commit)),
    ));
    return margin >= (isBotT ? 3 : 1) ? [{ action, margin, gems: target.gems.length }] : [];
  });
  return candidates.sort((a, b) => (isBotT ? 0 : b.gems - a.gems) || b.margin - a.margin || (a.action.stake ?? 1) - (b.action.stake ?? 1))[0]?.action;
}

function declarationForTurn(view: GameView, self: PlayerView, difficulty: Difficulty, allowDevelopment = true): GameAction | undefined {
  // Bot F has a separate attack policy.
  const turnStart = [...view.events].reverse().find(event => event.type === 'turnStarted')?.version ?? 0;
  if (view.events.some(event => event.type === 'challengeDeclared' && event.actorId === self.id && event.version > turnStart)) return;
  if (self.name === 'Bot A') {
    if (countPlayerStars(self).after < 8) return;
    const duel = profileDuel(view, self);
    if (duel) return duel;
  }
  if (self.name === 'Bot T') {
    const duel = profileDuel(view, self);
    if (duel) return duel;
    const stars = countPlayerStars(self).after;
    const hasShifter = self.hand?.some(card => Boolean(CARD_DEFINITIONS[card.definitionId].starshifter));
    const covered = view.boss && !view.boss.sides.length;
    if (!(stars >= 4 && hasShifter) && !(covered && stars >= 10)) return;
  }
  const declarations = view.legalActions.filter((action): action is BossDeclaration => action.type === 'challengeBoss');
  if (!declarations.length) return;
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

function untoOpponentTargets(view: GameView, self: PlayerView): Map<string, number> {
  const targets = new Map<string, number>();
  for (const opponent of view.players) {
    if (opponent.id === self.id || opponent.piles.some(pile => pile.some(card => card.blocked))) continue;
    const counts = countPlayerStars(opponent).demons;
    for (const pile of opponent.piles) {
      const top = pile.at(-1);
      const stars = counts.find(card => card.cardId === top?.instanceId)?.final ?? 0;
      if (top) targets.set(top.instanceId, stars);
    }
  }
  return targets;
}

function untoOpensDuel(view: GameView, self: PlayerView): boolean {
  if (view.actionsRemaining < 2) return false;
  const strongest = [...untoOpponentTargets(view, self)].sort((a, b) => b[1] - a[1])[0];
  if (!strongest || strongest[1] <= 0) return false;
  const projected = { ...view, players: view.players.map(opponent => ({
    ...opponent, piles: opponent.piles.map(pile => pile.at(-1)?.instanceId === strongest[0]
      ? pile.map(card => ({ ...card, blocked: true })) : pile),
  })) };
  if (self.name === 'Bot F' || self.name === 'Bot Z') return !botGemDuel(view, self) && Boolean(botGemDuel(projected, self));
  if (self.name !== 'Bot T' && (self.name !== 'Bot A' || countPlayerStars(self).after < 8)) return false;
  return !profileDuel(view, self) && Boolean(profileDuel(projected, self));
}

/** Bots deliberately accept only the already-filtered network view. No clock or hidden RNG. */
export function chooseAction(view: GameView, difficulty: Difficulty): GameAction {
  let actions = view.legalActions;
  if (actions.length === 0) return { type: 'endTurn' };
  const player = view.players.find(player => Object.hasOwn(player, 'hand'));
  if (!player) return actions[0];
  if (view.pendingEffect?.kind === 'artifact-unto-target') {
    const targets = untoOpponentTargets(view, player);
    const best = actions.filter(action => action.type === 'resolveDemonCard')
      .filter(action => targets.has(action.cardId))
      .sort((a, b) => targets.get(b.cardId)! - targets.get(a.cardId)!)[0];
    if (best) return best;
  }
  const unto = player.artifact && artifactEffect(player.artifact) === 'author-artifact-unto'
    ? actions.find(action => action.type === 'activateArtifact') : undefined;
  if (unto) {
    const attack = (current: GameView, projected: PlayerView) => projected.name === 'Bot F' || projected.name === 'Bot Z'
      ? botFAttack(current, projected) : declarationForTurn(current, projected, difficulty, false);
    if (player.gems.length === 4) {
      const winningAttack = (current: GameView, projected: PlayerView) => attack({
        ...current,
        legalActions: current.legalActions.filter(move => {
          if (move.type === 'challengeBoss') return Boolean(current.boss?.sides.length);
          if (move.type === 'challengeMagist') return current.players.some(target => target.id === move.targetId && target.gems.length);
          return true;
        }),
      }, projected);
      const finish = winningAttack(view, player) ?? setupAttack(view, player, winningAttack);
      if (finish) return finish;
    }
    if (!attack(view, player) && untoOpensDuel(view, player)) return unto;
    actions = actions.filter(action => action !== unto);
    view = { ...view, legalActions: actions };
  }
  if (view.pendingEffect) {
    if (player.name === 'Bot Z') {
      const theft = botZTheft(view, player);
      if (theft) return theft;
      if (view.pendingEffect.kind === 'ale-choice' && view.pendingEffect.aleChoices?.some(option => option.id === 'draw')) {
        const draw = actions.find(action => action.type === 'aleChoose' && action.choiceId === 'draw');
        if (draw) return draw;
      }
    }
    if (player.name === 'Bot T') {
      const bonuses = botTDefensiveBonuses(view, player);
      const discards = actions.filter((action): action is Extract<GameAction, { type: 'resolveMagicGive' | 'resolveDemonCard' }> => action.type === 'resolveMagicGive' ||
        (action.type === 'resolveDemonCard' && view.pendingEffect?.kind === 'hand-overflow'));
      if (discards.length) return discards.sort((a, b) => (bonuses.get(a.cardId) ?? 0) - (bonuses.get(b.cardId) ?? 0))[0];
    }
    if (player.name === 'Bot L') {
      const effect = chooseBotLEffect(view, player);
      if (effect) return effect;
    }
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
  const isBotF = player.name === 'Bot F';
  const isBotZ = player.name === 'Bot Z';
  if (isBotZ) {
    const theft = botZTheft(view, player);
    if (theft) return theft;
  }
  if (isBotF || isBotZ) {
    const attack = botFAttack(view, player) ?? setupAttack(view, player);
    if (attack) return attack;
  } else if (view.capabilities.bossChallenges || view.capabilities.magistDuels) {
    const declaration = declarationForTurn(view, player, difficulty);
    if (declaration) return declaration;
  }
  if (player.name === 'Bot L') return chooseBotLDevelopment(view, player);
  const summons = actions.filter((action): action is Extract<GameAction, { type: 'summon' }> => action.type === 'summon');
  if (isBotZ) {
    const drawEffect = botZDrawEffect(view, player);
    if (drawEffect) return drawEffect;
  }
  if (player.name === 'Bot T' || isBotZ) {
    const development = chooseBotTDevelopment(view, player, summons, botTDefensiveBonuses(view, player));
    if (development) return development;
  }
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
  if (isBotF) {
    const ranked = summons.flatMap(action => {
      const demon = view.limbo.find(card => card.instanceId === action.cardId)!;
      const stars = CARD_DEFINITIONS[demon.definitionId].stars;
      const pile = player.piles[action.slot];
      const top = pile.at(-1);
      if ((stars !== 3 && stars !== 2) || (top && CARD_DEFINITIONS[top.definitionId].stars >= stars)) return [];
      return [{ action, stars, depth: pile.length, reserveCost: botFReserveCost(view, player, action.paymentIds) }];
    }).sort((left, right) => right.stars - left.stars || left.depth - right.depth || left.reserveCost - right.reserveCost || left.action.paymentIds.length - right.action.paymentIds.length);
    if (ranked[0]) return ranked[0].action;
    if (draw) return draw;
  }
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
  return (!isBotF && !isBotZ && (view.capabilities.bossChallenges || view.capabilities.magistDuels) ? declarationForTurn(view, player, difficulty, false) : undefined) ?? { type: 'endTurn' };
}

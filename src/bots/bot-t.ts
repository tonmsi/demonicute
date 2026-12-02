import { CARD_DEFINITIONS } from '../content/catalog.js';
import { aleHandLimit } from '../engine/ale-effects.js';
import type { GameAction, GameView, PlayerView } from '../shared/game.js';

type Summon = Extract<GameAction, { type: 'summon' }>;

const oneCardEntries = new Set([
  'entry-draw', 'author-amy', 'author-kappa', 'author-nue', 'author-jakalope', 'author-basan',
  'ale-jakalope', 'ale-sibilla',
]);
const discardRecovery = new Set(['author-selkie', 'author-hafgufa', 'ale-selkie', 'ale-hafgufa']);

export function chooseBotTDevelopment(view: GameView, self: PlayerView, summons: Summon[], defensiveBonuses: ReadonlyMap<string, number>): GameAction | undefined {
  const occupied = self.piles.filter(pile => pile.length > 0).length;
  const opponents = view.players.filter(player => player.id !== self.id);
  const opponentHasCards = opponents.some(player => player.handCount > 0);
  const hasEntryTarget = (coveredId?: string) => view.players.some(player => player.piles.some(pile => {
    const top = pile.at(-1);
    return top && top.instanceId !== coveredId && !top.blocked && CARD_DEFINITIONS[top.definitionId].timing === 'E';
  }));
  const handLimit = aleHandLimit(self);

  const elements = new Set(self.piles.flat().map(card => CARD_DEFINITIONS[card.definitionId].element));
  const retainedBonus = (action: Summon) => Math.max(0, ...[...defensiveBonuses].flatMap(([id, gain]) =>
    action.paymentIds.includes(id) ? [] : [gain],
  ));
  // Compare ways to pay for the same move before ranking the moves themselves.
  const preferredPayments = new Map<string, Summon>();
  for (const action of summons) {
    const key = `${action.cardId}/${action.slot}`;
    const current = preferredPayments.get(key);
    if (!current || retainedBonus(action) > retainedBonus(current) ||
      (retainedBonus(action) === retainedBonus(current) && action.paymentIds.length < current.paymentIds.length)) {
      preferredPayments.set(key, action);
    }
  }

  const rankedSummons = [...preferredPayments.values()].flatMap(action => {
    const card = view.limbo.find(candidate => candidate.instanceId === action.cardId)!;
    const demon = CARD_DEFINITIONS[card.definitionId];
    const top = self.piles[action.slot].at(-1);
    const coveredStars = top ? CARD_DEFINITIONS[top.definitionId].stars : 0;
    const cost = action.paymentIds.length;
    const matchesElement = Number(elements.has(demon.element));

    if (occupied >= 3 && demon.stars === 3 && (!top || coveredStars < 3)) {
      const enablesLucifero = demon.effect === 'author-lucifero' && top && hasEntryTarget(top.instanceId) && coveredStars > 0;
      const placement = enablesLucifero ? 5 - coveredStars : top ? -coveredStars : 1;
      return [{ action, score: 100 + placement - cost * 0.1, matchesElement, stars: demon.stars, tier: 3 }];
    }

    const fallback = !top || demon.stars > coveredStars
      ? [{ action, score: demon.stars + Number(!top) * 0.2 - cost * 0.01, matchesElement, stars: demon.stars, tier: 1 }] : [];
    if (occupied >= 4 || top || demon.stars < 1 || demon.stars > 2) return fallback;
    const key = card.definitionId.startsWith('ale-') ? card.definitionId : demon.effect;
    let gained = 0;
    if (oneCardEntries.has(key)) gained = Math.min(1, view.supplyCount);
    if (discardRecovery.has(key) && (view.discard.length || cost)) gained = 1;
    if (key === 'author-kotobuki' || key === 'author-jinn') gained = Math.min(2, view.supplyCount);
    if (key === 'ale-nekomata') gained = Math.min(3, view.supplyCount);
    if (key === 'author-nekomata') gained = Math.min(4, view.supplyCount);
    if (key === 'author-kukegen' || key === 'ale-kukegen') gained = Math.max(0, Math.min(2, view.supplyCount) - 1);
    gained = Math.min(gained, Math.max(0, handLimit - self.handCount + cost));
    const denied = key === 'author-anemos' && opponentHasCards ? 1 : 0;
    const swing = gained + denied - cost;
    return gained + denied > 0 && swing >= 0 ? [{ action, score: 10 + swing + demon.stars * 0.1, matchesElement, stars: demon.stars, tier: 2 }] : fallback;
  });

  const rankedMagics: { action: GameAction; score: number }[] = view.legalActions.flatMap(action => {
    if (action.type !== 'playMagic') return [];
    const card = self.hand?.find(candidate => candidate.instanceId === action.cardId);
    if (card && CARD_DEFINITIONS[card.definitionId].effect === 'author-magic-abracadabra') {
      const target = opponents.find(player => player.id === action.targetId);
      if (target && target.handCount - 1 > self.handCount) {
        return [{ action, score: 20 + target.handCount - 1 - self.handCount }];
      }
    }
    return [];
  });

  const nekomata = occupied <= 3 && self.handCount + 1 < handLimit && view.supplyCount >= 2
    ? view.legalActions.find(action => action.type === 'activate' && self.piles.some(pile => {
      const top = pile.at(-1);
      return top?.instanceId === action.cardId && CARD_DEFINITIONS[top.definitionId].effect === 'author-nekomata';
    })) : undefined;
  if (nekomata) rankedMagics.push({ action: nekomata, score: 15 });

  const best = rankedSummons.sort((a, b) => b.score - a.score)[0];
  const summon = best && rankedSummons.filter(candidate => candidate.tier === best.tier && candidate.stars === best.stars)
    .sort((a, b) => b.matchesElement - a.matchesElement || b.score - a.score)[0];
  const magic = rankedMagics.sort((a, b) => b.score - a.score)[0];
  if (magic && (!summon || magic.score > summon.score)) return magic.action;
  return summon?.action;
}

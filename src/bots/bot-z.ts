import { CARD_DEFINITIONS } from '../content/catalog.js';
import { aleHandLimit } from '../engine/ale-effects.js';
import type { GameAction, GameView, PlayerView } from '../shared/game.js';

const drawEffects = new Set(['action-draw', 'author-medusa', 'author-nekomata', 'author-kappa', 'ale-medusa', 'ale-kappa', 'ale-jinn', 'ale-mammon']);
const stealingEntries = new Set(['author-pazuzu', 'author-ziz']);
const stealingChoices = new Set(['pazuzu-target', 'nue-target', 'ziz-target', 'belzebu-target']);

export function botZTheft(view: GameView, self: PlayerView): GameAction | undefined {
  const opponents = view.players.filter(player => player.id !== self.id);
  if (view.pendingEffect && stealingChoices.has(view.pendingEffect.kind)) {
    return view.legalActions.filter(action => action.type === 'resolveDemonPlayer').sort((a, b) =>
      (opponents.find(player => player.id === b.targetId)?.handCount ?? 0) -
      (opponents.find(player => player.id === a.targetId)?.handCount ?? 0),
    )[0];
  }

  const rivalCards = Math.max(0, ...opponents.map(player => player.handCount));
  return view.legalActions.flatMap<{ action: GameAction; score: number }>(action => {
    if (action.type === 'playMagic') {
      const card = self.hand?.find(candidate => candidate.instanceId === action.cardId);
      const target = opponents.find(player => player.id === action.targetId);
      if (!card || !target) return [];
      const effect = CARD_DEFINITIONS[card.definitionId].effect;
      if (effect === 'author-magic-bididi') return [{ action, score: 100 + target.gems.length }];
      if (effect === 'author-magic-abracadabra' && target.handCount - 1 > self.handCount) {
        return [{ action, score: 20 + target.handCount - 1 - self.handCount }];
      }
    }
    if (action.type === 'activate' && rivalCards) {
      const card = self.piles.map(pile => pile.at(-1)).find(candidate => candidate?.instanceId === action.cardId);
      if (card && (card.copiedEffect ?? CARD_DEFINITIONS[card.definitionId].effect) === 'author-belzebu') {
        return [{ action, score: 16 }];
      }
    }
    if (action.type === 'summon' && rivalCards) {
      const card = view.limbo.find(candidate => candidate.instanceId === action.cardId);
      if (!card) return [];
      const definition = CARD_DEFINITIONS[card.definitionId];
      const covered = self.piles[action.slot].at(-1);
      const topStars = covered ? CARD_DEFINITIONS[covered.definitionId].stars : 0;
      const room = aleHandLimit(self) - self.handCount + action.paymentIds.length;
      const air = self.piles[action.slot].filter(demon => CARD_DEFINITIONS[demon.definitionId].element === 'Aria').length + 1;
      const stolen = definition.effect === 'author-pazuzu' ? Math.min(air, rivalCards) - 1 : Math.min(2, rivalCards);
      if (stealingEntries.has(definition.effect) && definition.stars >= topStars && room > 0 && stolen > 0) {
        return [{ action, score: 10 + stolen - action.paymentIds.length * 0.1 }];
      }
    }
    return [];
  }).sort((a, b) => b.score - a.score)[0]?.action;
}

export function botZDrawEffect(view: GameView, self: PlayerView): GameAction | undefined {
  const space = aleHandLimit(self) - self.handCount;
  if (view.supplyCount === 0 || space <= 0) return;
  return view.legalActions.flatMap<{ action: GameAction; score: number }>(action => {
    if (action.type === 'activateArtifact' && self.artifact &&
      CARD_DEFINITIONS[self.artifact.definitionId].effect === 'author-artifact-succo') return [{ action, score: 2 }];
    if (action.type !== 'activate') return [];
    const top = self.piles.map(pile => pile.at(-1)).find(card => card?.instanceId === action.cardId);
    if (!top) return [];
    const effect = top.aleCopiedDefinitionId ?? (top.definitionId.startsWith('ale-') ? top.definitionId : top.copiedEffect ?? CARD_DEFINITIONS[top.definitionId].effect);
    if (!drawEffects.has(effect)) return [];
    if (effect === 'author-nekomata' && Math.min(space, view.supplyCount) < 2) return [];
    const score = effect === 'author-medusa' || effect === 'author-kappa' ? 2 : 1;
    return [{ action, score }];
  }).sort((a, b) => b.score - a.score)[0]?.action;
}

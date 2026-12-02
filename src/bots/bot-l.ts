import { CARD_DEFINITIONS } from '../content/catalog.js';
import { countPlayerStars } from '../engine/challenges.js';
import { aleHandLimit } from '../engine/ale-effects.js';
import type { GameAction, GameView, PlayerView } from '../shared/game.js';

const conditionalDraw = new Set(['author-medusa', 'author-kappa', 'author-amy', 'author-kotobuki', 'author-nue', 'ale-nue']);
const opposingCardEffects = new Set(['block-demon', 'block-pile', 'kappa-release', 'tifone-target', 'artifact-unto-target']);
const hostileAleEffects = new Set(['ale-nue', 'ale-tengu', 'ale-basan', 'ale-glasyabo', 'ale-aamon']);

function threat(player: PlayerView): number {
  return player.stars + player.gems.length * 3 + player.handCount * 0.5;
}

export function chooseBotLEffect(view: GameView, self: PlayerView): GameAction | undefined {
  const pending = view.pendingEffect;
  if (!pending) return;
  const opponents = view.players.filter(player => player.id !== self.id);
  const source = view.players.flatMap(player => player.piles.flat()).find(card => card.instanceId === pending.sourceCardId);
  const choices = view.legalActions.flatMap(action => {
    let target: PlayerView | undefined;
    let cardStars = 0;
    if (action.type === 'resolveDemonPlayer' || action.type === 'resolveAnemosTarget') {
      target = opponents.find(player => player.id === action.targetId);
    } else if (action.type === 'resolveBelleth') {
      target = opponents.find(player => player.id === action.sourcePlayerId);
    } else if (action.type === 'resolveDemonCard' && opposingCardEffects.has(pending.kind)) {
      target = opponents.find(player => player.piles.some(pile => pile.at(-1)?.instanceId === action.cardId));
      const card = target?.piles.map(pile => pile.at(-1)).find(candidate => candidate?.instanceId === action.cardId);
      if (card) cardStars = CARD_DEFINITIONS[card.definitionId].stars;
    } else if (action.type === 'aleChoose' && source && hostileAleEffects.has(source.definitionId)) {
      const option = pending.aleChoices?.find(candidate => candidate.id === action.choiceId);
      target = opponents.find(player => player.id === option?.id);
    }
    return target ? [{ action, threat: threat(target), cardStars }] : [];
  });
  return choices.sort((a, b) => b.threat - a.threat || b.cardStars - a.cardStars)[0]?.action;
}

export function chooseBotLDevelopment(view: GameView, self: PlayerView): GameAction {
  const actions = view.legalActions;
  const canBenefitFromDraw = view.supplyCount > 0;
  const before = countPlayerStars(self).after;
  const candidates = actions.flatMap(action => {
    if (action.type !== 'summon' && action.type !== 'playMagic') return [];
    if (action.type === 'playMagic') {
      const magic = self.hand?.find(card => card.instanceId === action.cardId);
      const effect = magic && CARD_DEFINITIONS[magic.definitionId].effect;
      const target = view.players.find(player => player.id === action.targetId && player.id !== self.id);
      if (target && (effect === 'author-magic-bididi' ||
        (effect === 'author-magic-abracadabra' && target.handCount - 1 > self.handCount))) {
        return [{ action, priority: effect === 'author-magic-bididi' ? 3 : 2, gain: threat(target), water: 0, conditional: 0, cost: action.paymentIds?.length ?? 0 }];
      }
      if (effect === 'author-magic-illuminazione' && canBenefitFromDraw) {
        const owner = view.players.find(player => player.piles.some(pile => pile.at(-1)?.instanceId === action.sourceCardId));
        const source = owner?.piles.map(pile => pile.at(-1)).find(card => card?.instanceId === action.sourceCardId);
        const definition = source && CARD_DEFINITIONS[source.definitionId];
        if (definition?.timing === 'A' && conditionalDraw.has(definition.effect)) {
          return [{ action, priority: 2, gain: owner ? threat(owner) : 0, water: 0, conditional: 1, cost: 1 }];
        }
      }
      if (effect !== 'author-magic-psicacogia' || action.slot === undefined) return [];
    }
    const cardId = action.type === 'summon' ? action.cardId : action.demonId;
    const slot = action.slot!;
    const card = view.limbo.find(candidate => candidate.instanceId === cardId);
    if (!card) return [];
    const definition = CARD_DEFINITIONS[card.definitionId];
    if (definition.id === 'ale-nekomata') return []; // It leaves the Circle on entry.
    const projected = { ...self, piles: self.piles.map((pile, index) => index === slot ? [...pile, card] : pile) };
    const gain = countPlayerStars(projected).after - before;
    if (gain <= 0) return [];
    const cost = (action.paymentIds?.length ?? 0) + Number(action.type === 'playMagic');
    const conditional = action.type === 'summon' && canBenefitFromDraw && self.handCount - cost < aleHandLimit(self) &&
      (conditionalDraw.has(definition.effect) || conditionalDraw.has(definition.id));
    return [{ action, priority: 1, gain, water: Number(definition.element === 'Acqua'), conditional: Number(conditional), cost }];
  });

  const ranked = candidates.sort((a, b) => b.priority - a.priority || b.gain - a.gain || b.water - a.water || b.conditional - a.conditional || a.cost - b.cost);
  if (ranked[0]?.priority > 1) return ranked[0].action;
  const reveal = canBenefitFromDraw && self.handCount < aleHandLimit(self) && actions.find(action => {
    if (action.type !== 'activate') return false;
    const top = self.piles.map(pile => pile.at(-1)).find(card => card?.instanceId === action.cardId);
    if (!top) return false;
    return conditionalDraw.has(top.copiedEffect ?? CARD_DEFINITIONS[top.definitionId].effect) || conditionalDraw.has(top.definitionId);
  });
  return reveal || ranked[0]?.action || actions.find(action => action.type === 'draw')
    || actions.find(action => action.type === 'activate' || action.type === 'activateArtifact' || (action.type === 'installArtifact' && !self.artifact))
    || { type: 'endTurn' };
}

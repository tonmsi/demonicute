import type { CardDefinition, CardInstance } from '../shared/game.js';
import { CARD_DEFINITIONS } from '../content/catalog.js';

export function artifactEffect(card: CardInstance): CardDefinition['effect'] { return card.copiedEffect?.startsWith('author-artifact-') ? card.copiedEffect : CARD_DEFINITIONS[card.definitionId].effect; }
export function artifactSources(player: { artifact?: CardInstance | null; piles: CardInstance[][] }): CardInstance[] {
  return [...(player.artifact ? [player.artifact] : []), ...player.piles.flatMap(pile => { const top = pile.at(-1); return top && top.definitionId.startsWith('ale-') && !top.blocked && top.copiedEffectPersistent && top.copiedEffect?.startsWith('author-artifact-') ? [top] : []; })];
}
export function adjustedSummonDefinition(player: { artifact?: CardInstance | null; piles: CardInstance[][] }, definition: CardDefinition, turnNumber: number): CardDefinition {
  return artifactSources(player).reduce((adjusted, artifact) => artifactAdjustedDemon(adjusted, artifactEffect(artifact), artifact.actionUsedTurn !== turnNumber), definition);
}

/** Only legacy fixtures have an implicit generic value. Real non-Tributi never pay a cost. */
export function resourceValue(definition: CardDefinition): number {
  if (!['resource', 'magic', 'artifact'].includes(definition.category)) return 0;
  return definition.resourceValue ?? (definition.fixture && definition.category === 'resource' ? 1 : 0);
}

/** A Mix contributes its entire value once, choosing the element required by this payment. */
export function paysElement(definition: CardDefinition, element: string | undefined): boolean {
  const elements = definition.tribute?.elements ?? [definition.element];
  return elements.includes('Etere') || (element !== undefined && elements.includes(element));
}

/** Applies only the printed passive of the currently installed Artifact. */
export function artifactAdjustedDemon(definition: CardDefinition, artifactEffect: CardDefinition['effect'] | undefined, kitAvailable = false): CardDefinition {
  if (artifactEffect === 'author-artifact-distributore') return {
    ...definition,
    cost: Math.max(0, definition.cost - 1),
    ...(definition.costRequirement ? { costRequirement: { ...definition.costRequirement, minimum: Math.max(0, definition.costRequirement.minimum - 1) } } : {}),
  };
  if (artifactEffect === 'author-artifact-kit-goetia' && kitAvailable) return { ...definition, costRequirement: undefined };
  return definition;
}

export function validatePayment(hand: CardInstance[], definition: CardDefinition, paymentIds: string[], wildcardElement?: string): string | undefined {
  if (new Set(paymentIds).size !== paymentIds.length) return 'Risorsa di pagamento duplicata.';
  const payments: CardInstance[] = [];
  for (const id of paymentIds) {
    const card = hand.find(card => card.instanceId === id);
    if (!card || resourceValue(CARD_DEFINITIONS[card.definitionId]) <= 0) return 'Il pagamento contiene risorse non disponibili nella tua mano.';
    payments.push(card);
  }
  const total = payments.reduce((sum, card) => sum + resourceValue(CARD_DEFINITIONS[card.definitionId]), 0);
  if (total < definition.cost) return 'Il valore del pagamento è inferiore al costo del Demone.';
  const requirement = definition.costRequirement;
  if (requirement) {
    const elemental = payments.reduce((sum, card) => {
      const resource = CARD_DEFINITIONS[card.definitionId];
      const temporaryWildcard = wildcardElement !== undefined && (resource.tribute?.elements ?? [resource.element]).includes(wildcardElement);
      return sum + (paysElement(resource, requirement.element) || temporaryWildcard ? resourceValue(resource) : 0);
    }, 0);
    if (elemental < requirement.minimum) return `Servono almeno ${requirement.minimum} unità ${requirement.element}.`;
  }
  return;
}

/** Lower values are spent first. Current decks distinguish strategic Element modifiers and Spostastelle. */
export function paymentStrategicCost(definition: CardDefinition): number {
  const wildcard = definition.element === 'Etere' ? 120 : 0;
  if (definition.starshifter) return 1_000 + wildcard;
  const modifier = definition.modifier;
  if (modifier?.kind === 'protect') return 600 + wildcard;
  if (modifier?.kind === 'choice') return 500 + wildcard;
  if (modifier?.kind === 'zero') return 450 + wildcard;
  if (modifier?.kind === 'numeric') return 200 + Math.max(0, modifier.amount) * 20 + wildcard;
  return 10 + wildcard;
}

function combinationCost(ids: string[], hand: CardInstance[]): number {
  return ids.reduce((sum, id) => sum + paymentStrategicCost(CARD_DEFINITIONS[hand.find(card => card.instanceId === id)!.definitionId]), 0);
}

/** Finds minimum overpayment, then preserves strategically valuable cards, then uses fewer cards. */
export function findPayment(hand: CardInstance[], definition: CardDefinition, wildcardElement?: string): string[] | undefined {
  const minimum = definition.costRequirement?.minimum ?? 0;
  const candidates = new Map<string, string[]>([['0:0', []]]);
  for (const card of hand) {
    const resource = CARD_DEFINITIONS[card.definitionId];
    const value = resourceValue(resource);
    if (value <= 0) continue;
    for (const [key, ids] of [...candidates]) {
      const [total, elemental] = key.split(':').map(Number);
      const nextTotal = total + value;
      const temporaryWildcard = wildcardElement !== undefined && (resource.tribute?.elements ?? [resource.element]).includes(wildcardElement);
      const nextElemental = Math.min(minimum, elemental + (paysElement(resource, definition.costRequirement?.element) || temporaryWildcard ? value : 0));
      const nextKey = `${nextTotal}:${nextElemental}`;
      const existing = candidates.get(nextKey);
      const nextIds = [...ids, card.instanceId];
      if (!existing || combinationCost(nextIds, hand) < combinationCost(existing, hand)
        || (combinationCost(nextIds, hand) === combinationCost(existing, hand) && nextIds.length < existing.length)) candidates.set(nextKey, nextIds);
    }
  }
  return [...candidates.entries()]
    .map(([key, ids]) => ({ total: Number(key.split(':')[0]), elemental: Number(key.split(':')[1]), ids }))
    .filter(candidate => candidate.total >= definition.cost && candidate.elemental >= minimum)
    .sort((left, right) => left.total - right.total
      || combinationCost(left.ids, hand) - combinationCost(right.ids, hand)
      || left.ids.length - right.ids.length)[0]?.ids;
}

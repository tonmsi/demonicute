import type { CardDefinition } from '../shared/game.js';
import { CURRENT_AUTHOR_DEMONS } from './author-demon-confirmations.js';
import { getAuthorDemonPresentation } from './author-demon-enrichment.js';
import { AUTHOR_RESOURCE_EXCLUSIONS } from './author-resources.js';

export const AUTHOR_MANUAL_DEMON_IDS = Object.freeze(CURRENT_AUTHOR_DEMONS.map(card => card.id));

const demons = CURRENT_AUTHOR_DEMONS.map(row => {
  const presentation = getAuthorDemonPresentation(row.id);
  return Object.freeze({
    id: row.id, name: row.name, category: 'demon' as const, element: row.element,
    stars: row.stars, cost: presentation.costTotal, description: row.id === 'author-demon-euridice' ? `${row.effectRaw} (Il Demone che entra attiva il proprio effetto Entrata.)` : row.effectRaw,
    costNotation: presentation.costRaw, timing: row.timing, condition: row.conditionRaw,
    ...(presentation.costElement && presentation.costMinimum !== null
      ? { costRequirement: { element: presentation.costElement, minimum: presentation.costMinimum } } : {}),
    effect: 'none' as const, imagePath: presentation.imagePath, fixture: false, manualOnly: true,
    source: `${row.source.locator}; carta disponibile soltanto nel tavolo manuale, effetto non automatizzato.`,
  });
});

const excludedResources = AUTHOR_RESOURCE_EXCLUSIONS.map(row => {
  const number = row.source.sourceCardNumber;
  const confirmedTribute = row.kind === 'element' && row.element && row.value !== undefined;
  return Object.freeze({
    id: `author-resource-${number}`, name: confirmedTribute ? `Tributo · ${row.element} · ${row.value} · ${number}` : `${row.kind === 'starshifter' ? 'Spostastelle' : 'Elemento'} · ${number}`,
    category: 'resource' as const, element: row.element ?? '', stars: 0, cost: 0,
    ...(row.value !== undefined ? { resourceValue: row.value } : {}),
    description: `${row.rawModifier ?? row.printedText ?? ''}${row.reason ? ` ${row.reason}` : ''}`.trim(),
    effect: 'none' as const, imagePath: row.imagePath, fixture: false, manualOnly: true,
    source: `${row.source.locator};${row.confirmation ? ` ${row.confirmation.locator};` : ''} PNG originale disponibile nel tavolo manuale, regola non automatizzata.`,
  });
});

export const AUTHOR_MANUAL_CARD_DEFINITIONS: Readonly<Record<string, CardDefinition>> = Object.freeze(
  Object.fromEntries([...demons, ...excludedResources].map(card => [card.id, card])),
);

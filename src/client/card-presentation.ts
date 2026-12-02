import type { CardDefinition } from '../shared/game.js';
import { CARD_SYMBOLS } from '../content/card-symbols.js';
import { getAuthorDemonPresentation } from '../content/author-demon-enrichment.js';
import { CURRENT_AUTHOR_DEMONS } from '../content/author-demon-confirmations.js';

const esc = (value: unknown): string => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]!));

/** Display data only. This type grants no ability, payment rule or legal action. */
export interface CardPresentation {
  id: string;
  name: string;
  category: string;
  element: string | null;
  stars: number | null;
  cost: number | null;
  costRequirement?: { element: string; minimum: number };
  costNotation?: string;
  resourceValue?: number;
  tribute?: CardDefinition['tribute'];
  timing?: string;
  condition?: string;
  imagePath: string | null;
  illustrationFile?: string | null;
  artworkKind?: 'provisional-element' | null;
  fixture: boolean;
  description: string;
  source: string;
  symbol?: string;
}

function inlineSymbol(path: string | null | undefined): string {
  return path ? `<img class="inline-card-symbol" src="${esc(path)}" alt="" aria-hidden="true" />` : '';
}
const EFFECT_ELEMENTS: Readonly<Record<string, string>> = Object.freeze({
  '🍃': 'Aria', '🪨': 'Terra', '🔥': 'Fuoco', '💧': 'Acqua', '🔮': 'Etere',
  '[icona fiamma]': 'Fuoco', '[icona verde]': 'Aria',
});
/** Escapes author text and substitutes recognized element marks using the original symbols. */
export function effectTextMarkup(value: unknown): string {
  return String(value ?? '').split(/(🍃|🪨|🔥|💧|🔮|\[icona (?:fiamma|verde)\])/iu).map(part => {
    const element = Object.hasOwn(EFFECT_ELEMENTS, part.toLowerCase()) ? EFFECT_ELEMENTS[part.toLowerCase()] : undefined;
    return element
      ? `<span class="effect-element-symbol" title="${element}">${inlineSymbol(CARD_SYMBOLS.elements[element])}<span class="visually-hidden">${element}</span></span>`
      : esc(part);
  }).join('');
}
export function cardElementMarkup(element: string): string {
  return `${inlineSymbol(CARD_SYMBOLS.elements[element])}<span>${esc(element)}</span>`;
}
export function cardStarsMarkup(stars: number): string {
  return `${stars} ${CARD_SYMBOLS.star ? `${inlineSymbol(CARD_SYMBOLS.star)}<span class="visually-hidden">★</span>` : '★'}`;
}
export function cardTimingMarkup(timing: string): string {
  const known = timing === 'E' || timing === 'A' || timing === 'P' || timing === 'E/P';
  return `${known ? timing.split('/').map(value => inlineSymbol(CARD_SYMBOLS.timings[value])).join('') : ''}<span>${esc(timing || 'Non indicata')}</span>`;
}

export function cardPresentationFromDefinition(definition: CardDefinition): CardPresentation {
  const author = !definition.fixture && definition.category === 'demon' ? CURRENT_AUTHOR_DEMONS.find(demon => demon.id === definition.id) : undefined;
  return {
    id: definition.id, name: definition.name, category: definition.category,
    element: definition.element, stars: definition.category === 'demon' ? definition.stars : null,
    cost: definition.category === 'demon' && !['familiar', 'sprite'].includes(definition.aleKind ?? '') ? definition.cost : null,
    costRequirement: definition.costRequirement,
    costNotation: definition.costNotation,
    resourceValue: definition.resourceValue,
    tribute: definition.tribute,
    imagePath: definition.imagePath, fixture: definition.fixture,
    ...(author ? { illustrationFile: getAuthorDemonPresentation(definition.id).illustrationFile, artworkKind: getAuthorDemonPresentation(definition.id).artworkKind, timing: author.timingRaw, condition: author.conditionRaw } : { timing: definition.timing, condition: definition.condition }),
    description: definition.description, source: definition.source,
    symbol: definition.category === 'resource' ? '✧' : definition.effect === 'entry-draw' ? '☾' : definition.effect === 'action-draw' ? '♧' : definition.effect === 'passive-star' ? '✦' : '♢',
  };
}

/** Original art is never used to disguise a fixture, nor covered by generated labels. */
export function cardArtworkMarkup(card: CardPresentation, zoom = false): string {
  if (card.tribute && !card.imagePath) {
    const tribute = card.tribute.elements.map(element => `${card.resourceValue}${inlineSymbol(CARD_SYMBOLS.elements[element])}`).join('<span class="tribute-or">oppure</span>');
    const category = card.tribute.kind === 'magic' ? 'Magia' : card.tribute.kind === 'artifact' ? 'Manufatto' : 'Spostastelle';
    return `<span class="card-artwork has-art tribute-face${zoom ? ' artwork-zoom' : ''}" data-artwork-for="${esc(card.id)}"><span class="tribute-value" aria-label="Tributo ${esc(cardCharacteristicsLabel(card))}">${tribute}</span><span class="tribute-pentagon" aria-label="Sfida: ${esc(card.tribute.challenge)}">${esc(card.tribute.challenge)}</span><span class="tribute-body"><span class="tribute-category">${category}</span><strong class="tribute-name">${esc(card.name)}</strong><span class="tribute-timing">${cardTimingMarkup(card.timing ?? '')}</span><span class="tribute-effect">${effectTextMarkup(card.description)}</span></span><span class="tribute-value tribute-bottom" aria-hidden="true">${tribute}</span></span>`;
  }
  if (card.imagePath && !card.fixture) {
    return `<span class="card-artwork has-art${zoom ? ' artwork-zoom' : ''}${card.artworkKind === 'provisional-element' ? ' provisional-art' : ''}" data-artwork-for="${esc(card.id)}"><img src="${esc(card.imagePath)}" alt="${esc(card.name)}" loading="${zoom ? 'eager' : 'lazy'}" />${card.artworkKind === 'provisional-element' ? '<span class="artwork-status">Immagine provvisoria</span>' : ''}</span>`;
  }
  return `<span class="card-artwork missing-art${zoom ? ' artwork-zoom' : ''}" data-artwork-for="${esc(card.id)}">${!card.fixture ? `<span class="missing-art-identity">${card.element ? cardElementMarkup(card.element) : ''}${card.stars === null ? '' : `<span>${cardStarsMarkup(card.stars)}</span>`}</span>` : `<span class="missing-art-symbol" aria-hidden="true">${esc(card.symbol ?? '♢')}</span>`}<strong>${card.fixture ? 'Grafica fixture' : 'Illustrazione non disponibile'}</strong>${!card.fixture && card.illustrationFile ? `<span class="missing-art-file">File indicato: ${esc(card.illustrationFile)}</span>` : !card.fixture ? '<span>Nessun file associato alla carta.</span>' : ''}</span>`;
}

export function cardCharacteristicsLabel(card: CardPresentation, showTributeLabel = true): string {
  if (card.tribute) return `${showTributeLabel ? 'Tributo: ' : ''}${card.tribute.elements.map(element => `${card.resourceValue} ${element}`).join(' oppure ')}${card.timing ? ` · ${card.timing}` : ''}`;
  if (card.category === 'magic') return `Magia · ${card.timing ?? 'timing non indicato'}`;
  if (card.category === 'artifact') return `Manufatto · ${card.timing ?? 'timing non indicato'}${card.resourceValue ? ` · ${card.resourceValue} energia ${card.element ?? ''}` : ''}`;
  if (card.category === 'resource') {
    if (card.fixture) return 'Risorsa TEST · 1 unità';
    if (card.resourceValue === undefined) return card.element || 'Valori sulla carta originale';
    return `${card.resourceValue} energia${card.element ? ` · ${card.element}` : ''}`;
  }
  const cost = card.cost === null ? 'costo non disponibile'
    : card.costNotation
      ? `costo ${card.costNotation}${card.costRequirement ? ` (${card.cost} totale, minimo ${card.costRequirement.minimum} ${card.costRequirement.element})` : ''}`
      : `costo ${card.cost}${card.costRequirement ? ` (minimo ${card.costRequirement.minimum} ${card.costRequirement.element})` : ''}`;
  return [card.stars === null ? null : `${card.stars} ★`, card.element, cost].filter(Boolean).join(' · ');
}

function cardEffectMarkup(card: CardPresentation): string {
  if (card.category !== 'demon' || !card.timing || !card.description) return '';
  const text = [card.condition, card.description].filter(Boolean).join(' ');
  return `<span class="card-effect"><span class="card-effect-type" aria-label="Tipo ${esc(card.timing)}">${cardTimingMarkup(card.timing)}</span><span class="card-effect-text">${effectTextMarkup(text)}</span></span>`;
}

function demonStatsMarkup(card: CardPresentation): string {
  const stars = card.stars === null ? '—' : `${card.stars}${inlineSymbol(CARD_SYMBOLS.star)}`;
  const genericCost = card.cost !== null && card.costRequirement ? card.cost - card.costRequirement.minimum : card.cost;
  const cost = card.cost === null
    ? '—'
    : card.costRequirement
      ? `${card.costRequirement.minimum}${inlineSymbol(CARD_SYMBOLS.elements[card.costRequirement.element])}${genericCost ? `<span class="cost-plus">+</span>${genericCost}` : ''}`
      : `${card.cost}`;
  return `<span class="card-stats"><span class="card-stat card-stars" aria-label="${card.stars ?? 'Stelle non disponibili'} stelle">${stars}</span><span class="card-stat card-cost" aria-label="Costo ${esc(card.costNotation ?? card.cost ?? 'non disponibile')}">${cost}</span></span>`;
}

export function cardFaceMarkup(card: CardPresentation, options: { instanceId?: string; presentationId?: string; badgeMarkup?: string; className?: string; showTributeLabel?: boolean } = {}): string {
  const interactive = options.instanceId !== undefined;
  const hasArt = (!!card.imagePath || !!card.tribute) && !card.fixture;
  const badge = !hasArt ? options.badgeMarkup ?? '' : '';
  const name = card.fixture ? card.name.replace('fixture', 'TEST').replace('Fixture', 'TEST') : card.name;
  const demonHeading = card.category === 'demon' && !card.fixture
    ? `<span class="card-heading">${card.element ? inlineSymbol(CARD_SYMBOLS.elements[card.element]) : ''}<span class="card-name">${esc(name)}</span></span>`
    : '';
  return `<${interactive ? 'button' : 'div'} class="card ${esc(card.category)} ${card.fixture ? 'fixture-card' : 'source-card'} ${hasArt ? 'card-with-art' : ''} ${badge ? 'has-pentagon' : ''} ${esc(options.className ?? '')}" data-definition-id="${esc(card.id)}" ${options.presentationId ? `data-move-card="${esc(options.presentationId)}"` : ''} ${interactive ? `data-card="${esc(options.instanceId)}" aria-label="Ispeziona ${esc(name)}"` : ''}>
    ${card.fixture ? '<span class="test-tag">TEST · FIXTURE</span>' : ''}${badge}
    ${demonHeading}
    ${card.fixture ? `<span class="card-symbol" aria-hidden="true">${esc(card.symbol ?? '♢')}</span>` : cardArtworkMarkup(card)}
    ${demonHeading ? '' : `<span class="card-name">${esc(name)}</span>`}${card.category === 'demon' ? demonStatsMarkup(card) : `<span class="card-info">${card.element ? inlineSymbol(CARD_SYMBOLS.elements[card.element]) : ''}${esc(cardCharacteristicsLabel(card, options.showTributeLabel))}</span>`}
    ${cardEffectMarkup(card)}
  </${interactive ? 'button' : 'div'}>`;
}

/** Contents of the existing Pile button: no nested controls or private-card lookup. */
export function cardPileMarkup(card: CardPresentation, options: { showTiming?: boolean } = {}): string {
  const hasArt = (!!card.imagePath || !!card.tribute) && !card.fixture;
  const timingIcons = options.showTiming && card.timing
    ? card.timing.split('/').map(value => inlineSymbol(CARD_SYMBOLS.timings[value])).join('')
    : '';
  return `${hasArt ? cardArtworkMarkup(card) : card.timing ? `<span class="pile-icon">${cardTimingMarkup(card.timing)}</span>` : `<span class="pile-icon" aria-hidden="true">${esc(card.symbol ?? '♢')}</span>`}<span class="pile-count pile-card-name">${esc(card.name)}${card.fixture ? ' · TEST' : ''}</span>${card.stars === null ? '' : `<span class="pile-count pile-card-meta">${card.stars} ★ · ${card.element ? cardElementMarkup(card.element) : ''}${timingIcons}</span>`}`;
}

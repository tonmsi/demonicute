import { AUTHOR_TRIBUTE_CARDS } from '../content/author-tributes.js';
import { cardFaceMarkup, cardPresentationFromDefinition } from './card-presentation.js';

export function tributeCatalogMarkup(): string {
  const designs = new Map<string, { card: typeof AUTHOR_TRIBUTE_CARDS[number]; quantity: number }>();
  for (const card of AUTHOR_TRIBUTE_CARDS) {
    const key = card.imagePath ?? JSON.stringify([card.tribute!.kind, [...card.tribute!.elements].sort(), card.resourceValue, card.tribute!.challenge, card.description]);
    const existing = designs.get(key);
    if (existing) existing.quantity++;
    else designs.set(key, { card, quantity: 1 });
  }
  return `<section class="tribute-catalog" aria-label="Carte Tributo aggiornate"><h2>Carte Tributo</h2><p>73 carte: 36 Elementi, 10 Magie, 15 Spostastelle e 12 Manufatti.</p><p class="hint">Lista del 20 settembre 2026. Ogni Mix paga il valore intero per uno dei due elementi. Le quantità comprendono le righe ripetute.</p><div class="tribute-gallery">${[...designs.values()].map(({ card, quantity }) => `<article>${cardFaceMarkup(cardPresentationFromDefinition(card))}<button class="small" data-current-tribute="${card.id}">Apri scheda · ${quantity} ${quantity === 1 ? 'copia' : 'copie'}</button>${card.tribute?.automated ? '' : '<p class="hint">Effetto principale non automatizzato</p>'}</article>`).join('')}</div></section>`;
}

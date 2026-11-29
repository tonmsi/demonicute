import type { CardDefinition } from '../shared/game.js';

export const AUTHOR_FATE_SOURCE = 'docs/sources/author-fates-2026-09-15.json';

export const AUTHOR_FATE_IDS = Object.freeze([
  'author-fate-good-samaritan',
  'author-fate-holy-inquisition',
] as const);

export const AUTHOR_FATE_CARD_DEFINITIONS: Readonly<Record<string, CardDefinition>> = Object.freeze({
  'author-fate-good-samaritan': Object.freeze({
    id: 'author-fate-good-samaritan', name: 'Buon Samaritano', category: 'fate', element: '', stars: 0, cost: 0,
    description: 'Dai una carta a un altro magista.', effect: 'author-fate-good-samaritan', imagePath: null, fixture: false,
    source: `${AUTHOR_FATE_SOURCE}; nome e descrizione forniti dall’autore. Nessuna immagine disponibile.`,
  }),
  'author-fate-holy-inquisition': Object.freeze({
    id: 'author-fate-holy-inquisition', name: 'Santa Inquisizione', category: 'fate', element: '', stars: 0, cost: 0,
    description: 'Rimetti un tuo demone attivo nel mazzo', effect: 'author-fate-holy-inquisition', imagePath: null, fixture: false,
    source: `${AUTHOR_FATE_SOURCE}; nome e descrizione forniti dall’autore. Nessuna immagine disponibile.`,
  }),
});

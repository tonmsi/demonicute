import type { CardDefinition } from '../shared/game.js';
import { CHALLENGE_CARD_DEFINITIONS } from './challenges.js';
import { AUTHOR_PLAYTEST_CARD_DEFINITIONS } from './author-playtest.js';
import { AUTHOR_FATE_CARD_DEFINITIONS } from './author-fates.js';
import { AUTHOR_MANUAL_CARD_DEFINITIONS } from './author-manual.js';
import { ALE_BETA_CARD_DEFINITIONS } from './ale-beta.js';

/** Author playtest is public; legacy fixtures remain only for automated regression tests. */
export const CATALOG_VERSION = 'author-tributes-ale-beta-2026-11-29-v14';
export const RULES_VERSION = 'addendum-1-ale-beta-confirmations-16';
export const PUBLIC_DEMON_COPIES = 1;
export const PRESET = Object.freeze({
  id: 'technical-fixtures',
  label: 'Fixture tecniche · nessuna carta ufficiale',
  officialCardCount: 0,
  playerRange: [2, 5] as const,
  actionsPerTurn: 2,
  slotsPerPlayer: 4,
  pileLimit: 3,
  limboSize: 5,
  startingHandSize: 5,
  drawCount: 1,
  handLimit: 6,
  resourceCopies: 120,
  demonCopiesPerDefinition: 16,
  defaultMaxTurns: 300,
  defaultMaxActions: 1_000,
  maxActionsMetric: 'accepted commands, including endTurn',
  exhaustionPolicy: 'finite decks; no recycling',
  paymentPolicy: 'at least the cost; every selected resource is spent and excess has no change',
  sources: {
    actionsPerTurn: 'Proposta GDD, Appendice A',
    slotsPerPlayer: 'Proposta GDD, plancia personale',
    pileLimit: 'Proposta GDD 7.4',
    limboSize: 'Proposta B, GDD 6.4',
    startingHandSize: 'Proposta GDD 5.1',
    everythingElse: 'Fixture tecnica: non è un regolamento ufficiale',
  },
  notes: [
    'Evocazione dal Limbo; il totale può superare il costo, tutte le risorse scelte sono spese e non esiste resto.',
    'Pesca di 1 risorsa; mano massima 6; nessun Famiglio.',
    'Solo il demone in cima contribuisce stelle ed effetti; la fixture P aggiunge 1 stella a sé stessa.',
    'Le azioni E e A pescano una risorsa, se disponibile e se la mano non è piena.',
    'Un effetto E senza risorse disponibili non annulla l’evocazione; A non è attivabile se non può pescare.',
    'Le pile non vengono smontate; mazzi finiti senza riciclo.',
    'Fine turno esplicita, anche con zero azioni; maxActions conta anche fine turno.',
    'Partite interrotte dai limiti tecnici senza vincitore; entrambe le sfide disabilitate.',
    'Nomi, stelle, costi, effetti e quantità sono fixture tecniche, non carte ufficiali.',
  ],
});

const fixture = (definition: Omit<CardDefinition, 'imagePath' | 'source' | 'fixture'>): CardDefinition =>
  Object.freeze({ ...definition, imagePath: null, source: 'Fixture tecnica locale; nessuna fonte ufficiale', fixture: true });

export const CARD_DEFINITIONS: Readonly<Record<string, CardDefinition>> = Object.freeze({
  ...ALE_BETA_CARD_DEFINITIONS,
  ...AUTHOR_MANUAL_CARD_DEFINITIONS,
  ...AUTHOR_PLAYTEST_CARD_DEFINITIONS,
  ...AUTHOR_FATE_CARD_DEFINITIONS,
  ...CHALLENGE_CARD_DEFINITIONS,
  'fixture-resource': fixture({ id: 'fixture-resource', name: 'Risorsa fixture · 1', category: 'resource', element: 'generico', stars: 0, cost: 0, description: 'Fixture: paga una unità di costo generico.', effect: 'none' }),
  'fixture-none': fixture({ id: 'fixture-none', name: 'Fixture N · Nessun effetto', category: 'demon', element: 'fixture', stars: 1, cost: 0, description: 'Fixture tecnica: 1 stella, costo 0, nessun effetto.', effect: 'none' }),
  'fixture-entry': fixture({ id: 'fixture-entry', name: 'Fixture E · Entrata', category: 'demon', element: 'fixture', stars: 2, cost: 1, description: 'Fixture tecnica E: all’entrata pesca 1 risorsa, se possibile.', effect: 'entry-draw' }),
  'fixture-action': fixture({ id: 'fixture-action', name: 'Fixture A · Azione', category: 'demon', element: 'fixture', stars: 3, cost: 2, description: 'Fixture tecnica A: spendi 1 azione per pescare 1 risorsa.', effect: 'action-draw' }),
  'fixture-passive': fixture({ id: 'fixture-passive', name: 'Fixture P · Passiva', category: 'demon', element: 'fixture', stars: 3, cost: 3, description: 'Fixture tecnica P: vale +1 stella mentre è in cima.', effect: 'passive-star' }),
});


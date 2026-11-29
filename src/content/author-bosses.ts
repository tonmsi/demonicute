import source from '../../docs/sources/author-provisional-bosses-2026-09-13.json' with { type: 'json' };
import type { BossView } from '../shared/game.js';

const ELEMENTS = [
  ['E', 'Etere'],
  ['W', 'Acqua'],
  ['F', 'Fuoco'],
  ['T', 'Terra'],
  ['A', 'Aria'],
] as const;

const slug = (name: string): string => name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Boss dichiarati provvisori dall'autore: il JSON fornisce solo nome e cinque valori. */
export const AUTHOR_PROVISIONAL_BOSSES: readonly BossView[] = Object.freeze(source.map(row => Object.freeze({
  id: `author-boss-${slug(row.nome)}`,
  name: row.nome,
  fixture: false,
  provisional: true,
  revealed: false,
  orientation: 0,
  sides: Object.freeze(ELEMENTS.map(([code, element]) => Object.freeze({
    label: code,
    stars: row.valori[code],
    element,
    secondaryElements: [],
  }))),
})));

export const AUTHOR_PROVISIONAL_BOSS_SOURCE = Object.freeze({
  originalPath: 'G:/Il mio Drive/demo/game/boss.json',
  originalBytes: 2674,
  originalSha256: '5a13994df6c90700c669347149c31f2b6f6184f94ae2fb1be6ef23a8d7b0b683',
  snapshot: 'docs/sources/author-provisional-bosses-2026-09-13.json',
  limitations: ['nessun effetto', 'nessuna immagine', 'nessun campo elemento separato'],
});

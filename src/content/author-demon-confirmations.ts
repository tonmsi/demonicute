import { AUTHOR_DEMONS, type AuthorDemon } from './author-demons.js';

/** Historical IDs can still resolve in saved/local data, but are no longer catalog identities. */
const legacyIds: Readonly<Record<string, string>> = Object.freeze({
  'author-demon-leprecauno': 'author-demon-leprechaun',
  'author-demon-pasan': 'author-demon-basan',
  'author-demon-bunyip': 'author-demon-bunjip',
  'author-demon-beleth': 'author-demon-belleth',
});

export const AUTHOR_DEMON_CONFIRMATION_SOURCE = 'docs/sources/author-demon-confirmations-2026-09-12.json';
export const AUTHOR_PASAN_CONFIRMATION_SOURCE = 'docs/sources/author-pasan-confirmation-2026-09-12.json';
export const AUTHOR_ANEMOS_CONFIRMATION_SOURCE = 'docs/sources/author-anemos-confirmation-2026-09-19.json';
export const AUTHOR_FINAL_EFFECT_CONFIRMATION_SOURCE = 'docs/sources/author-final-effect-confirmations-2026-10-02.json';
export const AUTHOR_PILE_DRAW_CONFIRMATION_SOURCE = 'docs/sources/author-pile-draw-confirmations-2026-10-02.json';
export const CURRENT_AUTHOR_DEMONS: readonly AuthorDemon[] = Object.freeze(AUTHOR_DEMONS.map(demon => {
  const confirmed = demon.id === 'author-demon-anemos' ? { ...demon, effectRaw: 'Un magista a tua scelta scarta una carta.' } : { ...demon };
  if (confirmed.conditionRaw.startsWith("SE C'è ALMENO 1 DEMONE")) {
    confirmed.conditionRaw = confirmed.conditionRaw.replace('ALMENO 1 DEMONE', 'ALMENO 1 ALTRO DEMONE');
  }
  if (confirmed.name === 'AMY') confirmed.effectRaw += ' Il bonus dura finche Amy resta nella Cerchia e non viene coperta da un’altra carta nella Pila.';
  if (confirmed.name === 'KOTOBUKI') confirmed.effectRaw = confirmed.effectRaw.replace(/DEUS/gi, 'Boss');
  if (confirmed.name === 'BELLETH') confirmed.name = 'BELETH';
  // Author correction, 2026-12-02; the original workbook row stays intact.
  if (confirmed.name === 'ZIN') confirmed.conditionRaw = 'Se viene coperto da un altro Demone, ZIN torna nel Limbo.';
  if (confirmed.name === 'KRAKEN') confirmed.effectRaw = 'Ogni volta che viene attivato un effetto che fa prendere almeno una carta dagli scarti, puoi pescare una carta (fino al limite di carte in mano).';
  return Object.freeze(confirmed);
}));

export function resolveAuthorDemonId(id: string): string {
  return legacyIds[id] ?? id;
}

/** The current workbook supplies the definitive displayed names. */
export function getAuthorDemonAliases(_id: string): readonly string[] {
  return Object.freeze([]);
}

export function getAuthorDemonSourceVariants(id: string): readonly AuthorDemon[] {
  const demon = CURRENT_AUTHOR_DEMONS.find(item => item.id === resolveAuthorDemonId(id));
  return Object.freeze(demon ? [demon] : []);
}

/** Compatibility helper: the newer workbook incorporates the superseded confirmations. */
export function getConfirmedDemonValues(_id: string): null {
  return null;
}

import type { CardDefinition, ChallengeModifier } from '../shared/game.js';
import { AUTHOR_TRIBUTE_DATA } from './author-tributes-data.js';
import { AUTHOR_MAGIC_CARD_DEFINITIONS } from './author-magics.js';
import { AUTHOR_ARTIFACT_CARD_DEFINITIONS } from './author-artifacts.js';
import { AUTHOR_MAGIC_ARTWORK } from './author-magic-artwork.js';
import { RICHIAMO_PROVISIONAL_TEXT, RICHIAMO_PROVISIONAL_SOURCE, KARMA_CURRENT_TEXT, VENERARE_CURRENT_TEXT, MAGIC_REACTION_CONFIRMATION_SOURCE } from './author-magic-updates.js';

/** One definition per workbook row preserves the author's quantities, including identical copies. */
export const AUTHOR_TRIBUTE_VERSION = 'author-tributes-2026-09-20';
const slug = (text: string): string => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function modifierFromText(text: string): ChallengeModifier | undefined {
  if (/per Gemma/i.test(text)) return { kind: 'per-gem', amount: Number(text.replace(/\s/g, '').match(/^[+-]?\d+/)![0]) };
  if (/con X/.test(text)) return { kind: 'zero', element: text.split(' ')[0] };
  if (/protett/.test(text)) return { kind: 'protect', element: text.split(' ')[0] };
  if (/oppure/.test(text)) return { kind: 'choice', amount: Number(text.match(/^[+-]?\d+/)![0]), elements: text.split(' oppure ').map(part => part.replace(/^[+-]?\d+\s*/, '')) };
  const numeric = text.match(/^([+-]?\d+) (Aria|Acqua|Fuoco|Terra|Etere)$/);
  return numeric ? { kind: 'numeric', amount: Number(numeric[1]), element: numeric[2] } : undefined;
}

export const AUTHOR_TRIBUTE_CARDS: readonly CardDefinition[] = Object.freeze(AUTHOR_TRIBUTE_DATA.map(row => {
  const kind = row.row <= 37 ? 'element' : row.row <= 47 ? 'magic' : row.row <= 62 ? 'starshifter' : 'artifact';
  const oldMagic = Object.values(AUTHOR_MAGIC_CARD_DEFINITIONS).find(card => card.name === row.name);
  const oldArtifact = Object.values(AUTHOR_ARTIFACT_CARD_DEFINITIONS).find(card => card.name.toLowerCase() === row.name.toLowerCase() || card.name.toLowerCase().replace(/^l'/, '') === row.name.toLowerCase());
  const elements = [...new Set<string>([row.type1, row.type2])];
  const value = row.value ?? 2; // B60:B62 explicitly completed by the author on 20 September.
  const hocus = row.name === 'Hocus Pocus';
  const richiamo = row.name === 'Richiamo magico';
  const karma = row.name === 'Karma istantaneo';
  const venerare = row.name === 'Venerare altri';
  const stopping = row.row >= 60 && row.row <= 62;
  const artwork = kind === 'magic' ? AUTHOR_MAGIC_ARTWORK[row.row] : undefined;
  const id = kind === 'magic' ? oldMagic?.id ?? `author-magic-${hocus ? 'hocus' : slug(row.name)}`
    : kind === 'artifact' ? oldArtifact?.id ?? `author-artifact-${slug(row.name)}` : `author-tribute-${row.row.toString().padStart(3, '0')}`;
  const effect: CardDefinition['effect'] = stopping ? 'author-magic-stella' : hocus ? 'author-magic-hocus' : oldMagic?.effect ?? oldArtifact?.effect ?? 'none';
  const modifier = modifierFromText(row.challenge);
  const rotations = stopping ? [] : row.effect.includes('entrambe')
    ? row.effect.startsWith('Massimo') ? [-2, -1, 1, 2] : row.effect.startsWith('2') ? [-2, 2] : [-1, 1]
    : row.effect.includes('antiorarie') || row.effect.includes('antioraria') ? row.effect.startsWith('Massimo') ? [-2, -1] : row.effect.startsWith('2') ? [-2] : [-1]
    : row.effect.startsWith('Massimo') ? [1, 2] : row.effect.startsWith('2') ? [2] : [1];
  return Object.freeze({
    id, name: kind === 'element' ? `${elements.map(element => `${value} ${element}`).join(' oppure ')} · ${row.challenge}` : kind === 'starshifter' ? stopping ? 'Stoppastella' : 'Spostastella' : row.name,
    category: kind === 'magic' ? 'magic' : kind === 'artifact' ? 'artifact' : 'resource', element: elements[0],
    stars: 0, cost: 0, resourceValue: value, effect,
    description: karma ? KARMA_CURRENT_TEXT : venerare ? VENERARE_CURRENT_TEXT : richiamo ? RICHIAMO_PROVISIONAL_TEXT : row.effect || `Tributo: ${elements.map(element => `${value} ${element}`).join(' oppure ')}. Sfida: ${row.challenge}.`,
    ...(row.timing ? { timing: row.timing as 'A' | 'P' } : {}),
    ...(modifier ? { modifier } : {}),
    ...(kind === 'starshifter' ? { starshifter: { clockwiseSteps: rotations[0] ?? 0, rotationSteps: rotations, refuseOrRedirectAndDraw: false, canRefuse: row.challenge.includes('rifiuto'), canRedirect: row.challenge.includes('deviazione') && !row.challenge.includes('senza') } } : {}),
    imagePath: richiamo || karma || venerare ? null : artwork?.imagePath ?? ('imagePath' in row ? row.imagePath : null),
    tribute: { row: row.row, kind, elements, challenge: row.challenge, automated: kind === 'element' || kind === 'starshifter' || effect !== 'none' },
    fixture: false,
    source: `${karma || venerare ? `Testo confermato dall’autore il 2 ottobre 2026: ${MAGIC_REACTION_CONFIRMATION_SOURCE}. PNG storico preservato ma non usato come faccia corrente. ` : ""}${richiamo ? RICHIAMO_PROVISIONAL_SOURCE + " " : ""}docs/sources/author-tributes-2026-09-20.xlsx · rifornimenti!A${row.row}:H${row.row}.${stopping ? ' Valore 2 Etere confermato dall’autore il 20 settembre 2026.' : ''}${hocus ? ' Spostamenti limitati alle proprie pile, conferma del 20 settembre 2026.' : ''}${artwork ? artwork.authorRevised ? ` Immagine sostituita dall’autore il 23 settembre 2026 e conservata senza modifiche: ${artwork.source}; SHA-256 ${artwork.sha256}.` : ` Immagine aggiornata il 23 settembre 2026, simboli Elemento e Tributo dai file ASSETS originali; SHA-256 ${artwork.sha256}. Illustrazione originale invariata: ${artwork.source}.` : 'imageSource' in row ? ` Immagine: ${row.imageSource}; SHA-256 ${row.imageSha256}.` : ' Presentazione generata dai campi del workbook; nessuna nuova illustrazione attribuita alla carta.'}`,
  } satisfies CardDefinition);
}));
export const AUTHOR_TRIBUTE_CARD_DEFINITIONS = Object.freeze(Object.fromEntries(AUTHOR_TRIBUTE_CARDS.map(card => [card.id, card])));
export const AUTHOR_TRIBUTE_IDS = Object.freeze(AUTHOR_TRIBUTE_CARDS.map(card => card.id));
export const CURRENT_MAGIC_IDS = Object.freeze(AUTHOR_TRIBUTE_CARDS.filter(card => card.category === 'magic').map(card => card.id));
export const CURRENT_ARTIFACT_IDS = Object.freeze(AUTHOR_TRIBUTE_CARDS.filter(card => card.category === 'artifact').map(card => card.id));
export const AUTHOR_TRIBUTE_SUMMARY = Object.freeze({ cards: 73, elements: 36, magics: 10, starshifters: 15, artifacts: 12 });

import type { ChallengeModifier } from '../shared/game.js';
import { ORIGINAL_ASSETS } from './original-assets.js';

/** Visually transcribed PNG variants. Never derive a modifier from artwork at runtime. */
export type AuthorResourceElement = 'Acqua' | 'Aria' | 'Etere' | 'Fuoco' | 'Terra';
type ElementModifier = Extract<ChallengeModifier, { element: string }>;
export interface AuthorResourceSource {
  kind: 'author-original-png'; sourceFile: string; sourceCardNumber: number;
  sha256: string; locator: string; description: string;
}
export interface AuthorResourceRow {
  id: string; kind: 'element' | 'starshifter'; name: string; imagePath: string;
  element: AuthorResourceElement; sourceElementName: string; value: number;
  modifier?: ElementModifier;
  starshifter?: { clockwiseSteps: number; refuseOrRedirectAndDraw: boolean };
  printedText: string | null; rawModifier: string; bottomSymbols: string;
  source: AuthorResourceSource;
}
export interface AuthorResourceExclusion {
  source: AuthorResourceSource; imagePath: string; kind: 'element' | 'starshifter';
  reason: string; rawModifier?: string; printedText?: string;
  element?: AuthorResourceElement; sourceElementName?: string; value?: number;
  confirmation?: { locator: string; message: string };
}

export const AUTHOR_RESOURCES_VERSION = 'author-resources-2026-09-15-v2';

function sourceFor(number: number): { source: AuthorResourceSource; imagePath: string } {
  const variant = ORIGINAL_ASSETS.flatMap(asset => asset.variants).find(item => item.sourceCardNumber === number);
  if (!variant) throw new Error(`PNG originale ${number} mancante nel manifest.`);
  const fileName = variant.sourceFile.split(/[\\/]/).at(-1)!;
  const folder = number <= 35 ? '15 X SPOSTASTELLE' : '55 X ELEMENTI';
  const sourceFile = `materiale/${folder}/${fileName}`;
  return {
    imagePath: variant.imagePath,
    source: { kind: 'author-original-png', sourceFile, sourceCardNumber: number,
      sha256: variant.sha256, locator: `${sourceFile}#card-${number}`, description: 'Cartella Tributo consegnata dall’autore il 17 settembre 2026.' },
  };
}

const numeric = (element: AuthorResourceElement, amount: number): ElementModifier => ({ kind: 'numeric', element, amount });
const zero = (element: AuthorResourceElement): ElementModifier => ({ kind: 'zero', element });
const protect = (element: AuthorResourceElement): ElementModifier => ({ kind: 'protect', element });
function modifierLabel(modifier: ElementModifier): string {
  const element = modifier.element === 'Aria' ? 'Vento (simbolo verde)' : modifier.element;
  if (modifier.kind === 'numeric') return `${modifier.amount > 0 ? '+' : '−'}${Math.abs(modifier.amount)} ${element}`;
  return modifier.kind === 'zero' ? `${element} con X` : `${element} su pentagono giallo`;
}
function elementRow(number: number, element: AuthorResourceElement, value: number, modifier: ElementModifier): AuthorResourceRow {
  const sourceElementName = element === 'Aria' ? 'Vento' : element;
  return { id: `author-resource-${number}`, kind: 'element', name: `Tributo · ${sourceElementName} · ${value} · ${number}`,
    ...sourceFor(number), element, sourceElementName, value, modifier, printedText: null,
    rawModifier: modifierLabel(modifier), bottomSymbols: `${value} ${sourceElementName}` };
}

/** 45 different PNG cards, nine per element. The ten Gem variants remain excluded below. */
export const AUTHOR_ELEMENT_RESOURCE_ROWS: readonly AuthorResourceRow[] = [
  elementRow(36, 'Terra', 2, numeric('Terra', -2)),
  elementRow(37, 'Terra', 3, zero('Aria')),
  elementRow(38, 'Terra', 3, protect('Fuoco')),
  elementRow(39, 'Terra', 3, numeric('Acqua', 2)),
  elementRow(40, 'Terra', 3, numeric('Etere', -1)),
  elementRow(42, 'Terra', 4, protect('Etere')),
  elementRow(43, 'Terra', 4, zero('Acqua')),
  elementRow(45, 'Terra', 5, numeric('Aria', -2)),
  elementRow(46, 'Terra', 6, numeric('Fuoco', 1)),
  elementRow(47, 'Aria', 2, numeric('Aria', -2)),
  elementRow(48, 'Aria', 3, zero('Acqua')),
  elementRow(49, 'Aria', 3, numeric('Etere', 2)),
  elementRow(50, 'Aria', 3, numeric('Fuoco', -1)),
  elementRow(51, 'Aria', 3, protect('Terra')),
  elementRow(53, 'Aria', 4, protect('Fuoco')),
  elementRow(54, 'Aria', 4, zero('Etere')),
  elementRow(56, 'Aria', 5, numeric('Acqua', -2)),
  elementRow(57, 'Aria', 6, numeric('Terra', 1)),
  elementRow(58, 'Acqua', 2, numeric('Acqua', -2)),
  elementRow(59, 'Acqua', 3, zero('Etere')),
  elementRow(60, 'Acqua', 3, numeric('Fuoco', 2)),
  elementRow(61, 'Acqua', 3, numeric('Terra', -1)),
  elementRow(62, 'Acqua', 3, protect('Aria')),
  elementRow(64, 'Acqua', 4, protect('Terra')),
  elementRow(65, 'Acqua', 4, zero('Fuoco')),
  elementRow(67, 'Acqua', 5, numeric('Etere', -2)),
  elementRow(68, 'Acqua', 6, numeric('Aria', 1)),
  elementRow(69, 'Etere', 2, numeric('Etere', -2)),
  elementRow(70, 'Etere', 3, zero('Fuoco')),
  elementRow(71, 'Etere', 3, numeric('Terra', 2)),
  elementRow(72, 'Etere', 3, numeric('Aria', -1)),
  elementRow(73, 'Etere', 3, protect('Acqua')),
  elementRow(75, 'Etere', 4, protect('Aria')),
  elementRow(76, 'Etere', 4, zero('Terra')),
  elementRow(78, 'Etere', 5, numeric('Fuoco', -2)),
  elementRow(79, 'Etere', 6, numeric('Acqua', 1)),
  elementRow(80, 'Fuoco', 2, numeric('Fuoco', -2)),
  elementRow(81, 'Fuoco', 3, zero('Terra')),
  elementRow(82, 'Fuoco', 3, numeric('Aria', 2)),
  elementRow(83, 'Fuoco', 3, numeric('Acqua', -1)),
  elementRow(84, 'Fuoco', 3, protect('Etere')),
  elementRow(86, 'Fuoco', 4, protect('Acqua')),
  elementRow(87, 'Fuoco', 4, zero('Aria')),
  elementRow(89, 'Fuoco', 5, numeric('Terra', -2)),
  elementRow(90, 'Fuoco', 6, numeric('Etere', 1)),
];

/** Both printed modes are represented. The source has no challenge pentagon. */
export const AUTHOR_STARSHIFTER_ROWS: readonly AuthorResourceRow[] = [{
  id: 'author-resource-31', kind: 'starshifter', name: 'Spostastelle · 31', ...sourceFor(31),
  element: 'Etere', sourceElementName: 'Etere', value: 2,
  starshifter: { clockwiseSteps: 2, refuseOrRedirectAndDraw: true },
  printedText: 'IL BOSS RUOTA DI 2 POSIZIONI IN SENSO ORARIO\noppure\nRIFIUTA UNA SFIDA O INDIRIZZALA VERSO UN ALTRO MAGISTA. PESCA UNA CARTA',
  rawModifier: 'Nessun piccolo pentagono; due modalità alternative nel testo principale.',
  bottomSymbols: '2 Etere',
}];

export const AUTHOR_RESOURCE_ROWS: readonly AuthorResourceRow[] = [...AUTHOR_ELEMENT_RESOURCE_ROWS, ...AUTHOR_STARSHIFTER_ROWS];

/** Exclusions refer to individual PNGs, never to a whole symbol/value group. */
export const AUTHOR_RESOURCE_EXCLUSIONS: readonly AuthorResourceExclusion[] = [
  ...[41, 52, 63, 74, 85].map(number => ({ ...sourceFor(number), kind: 'element' as const, rawModifier: '+1 [Gemma]',
    reason: 'Il pentagono mostra +1 con una Gemma. Ambito e formula non definiti; Addendum 1 specifica come aperto −1 per Gemma, senza confermare una formula per +1.' })),
  ...[44, 55, 66, 77, 88].map(number => ({ ...sourceFor(number), kind: 'element' as const, rawModifier: '−1 [Gemma]',
    ...(number === 55 ? { element: 'Aria' as const, sourceElementName: 'Vento', value: 5,
      confirmation: { locator: 'docs/sources/author-resource-55-confirmation-2026-09-15.json', message: 'questo è 5 aria' } } : {}),
    reason: '−1 per Gemma: proprietario delle Gemme, ambito del malus, minimo e protezione da definire (Addendum 1, punto 8).' })),
  ...[
    [21, 'Massimo 2 posizioni, entrambe le direzioni; rifiuto senza deviazione; Tributo alternativo 2 Acqua oppure 2 Vento.'],
    [22, 'Massimo 2 posizioni, entrambe le direzioni; rifiuto senza deviazione; Tributo alternativo 1 Fuoco oppure 1 Vento.'],
    [23, '2 posizioni, entrambe le direzioni; rifiuto senza deviazione; Tributo alternativo 2 Terra oppure 2 Etere.'],
    [24, '2 posizioni, entrambe le direzioni; rifiuto senza deviazione; Tributo alternativo 2 Fuoco oppure 2 Vento.'],
    [25, '2 posizioni, entrambe le direzioni; rifiuto/deviazione; Tributo 2 Acqua.'],
    [26, '1 posizione, entrambe le direzioni; rifiuto/deviazione; Tributo 1 Terra.'],
    [27, '1 posizione, entrambe le direzioni; rifiuto senza deviazione; Tributo alternativo 2 Etere oppure 2 Acqua.'],
    [28, 'Massimo 2 posizioni antiorarie; rifiuto/deviazione; Tributo 1 Vento.'],
    [29, 'Testo 2 posizioni orarie con figura che marca anche 1 posizione; rifiuto/deviazione; Tributo alternativo 1 Fuoco oppure 1 Etere.'],
    [30, '2 posizioni antiorarie; rifiuto senza deviazione; Tributo alternativo 2 Fuoco oppure 2 Terra.'],
    [32, '1 posizione antioraria; rifiuto senza deviazione; Tributo 1 Acqua.'],
    [33, '1 posizione antioraria; rifiuto/deviazione; Tributo 1 Terra.'],
    [34, '1 posizione oraria; rifiuto senza deviazione; Tributo 1 Vento.'],
    [35, '1 posizione oraria; rifiuto/deviazione; Tributo alternativo 1 Fuoco oppure 1 Terra.'],
  ].map(([number, detail]) => ({ ...sourceFor(Number(number)), kind: 'starshifter' as const,
    reason: `${detail} Variante non ancora collegata: occorre rappresentarne tutte le scelte e modalità senza copiarvi l'effetto della carta 31.` })),
];

export const AUTHOR_RESOURCE_SUMMARY = {
  sourceElementVariants: 55, sourceElementValueGroups: 25, sourceStarshifterVariants: 15,
  connectedElementVariants: AUTHOR_ELEMENT_RESOURCE_ROWS.length,
  connectedStarshifterVariants: AUTHOR_STARSHIFTER_ROWS.length,
  connectedTotal: AUTHOR_RESOURCE_ROWS.length, excludedTotal: AUTHOR_RESOURCE_EXCLUSIONS.length,
} as const;

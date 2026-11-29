import { AUTHOR_DEMONS, type AuthorDemonElement } from './author-demons.js';
import { CURRENT_AUTHOR_DEMONS, resolveAuthorDemonId } from './author-demon-confirmations.js';
import { normalizeDemonCostName } from './author-demon-costs.js';
import { WORKBOOK_DEMONS, type WorkbookDemonRow } from './author-workbook.js';
import { DEMON_SPRITES } from './demon-sprites.js';

export const DEMON_COST_PRIORITY = 'author-workbook-2026-09-17' as const;
export const AUTHOR_DEMON_ENRICHMENT_GAPS = Object.freeze([]) as readonly never[];

export interface ParsedWorkbookCost {
  readonly raw: string;
  readonly total: number;
  readonly element: AuthorDemonElement | null;
  readonly minimum: number | null;
}

const elements: Readonly<Record<string, AuthorDemonElement>> = {
  W: 'Acqua', A: 'Aria', V: 'Aria', E: 'Etere', F: 'Fuoco', T: 'Terra',
};

/** Compact notation: 3A+2 means 5 total with at least 3 Aria. */
export function parseWorkbookCost(value: unknown): ParsedWorkbookCost | null {
  if (typeof value === 'number') return Number.isSafeInteger(value) && value >= 0 ? { raw: String(value), total: value, element: null, minimum: null } : null;
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (/^\d+$/u.test(raw)) {
    const total = Number(raw);
    return Number.isSafeInteger(total) ? { raw, total, element: null, minimum: null } : null;
  }
  const match = /^(\d+)\s*([WAVEFT])\.?\s*(?:\+\s*(\d+))?$/u.exec(raw.toUpperCase());
  if (!match) return null;
  const minimum = Number(match[1]);
  const total = minimum + Number(match[3] ?? 0);
  return Number.isSafeInteger(total)
    ? { raw: `${minimum}${match[2]}${match[3] ? `+${Number(match[3])}` : ''}`, total, element: elements[match[2]], minimum }
    : null;
}

const rowsByName = new Map(WORKBOOK_DEMONS.map(row => [normalizeDemonCostName(row.fields.nome), row]));
const illustrationAliases: Readonly<Record<string, string>> = Object.freeze({
  'author-demon-leprechaun': 'LEPRECAUNO',
  'author-demon-bunjip': 'BUNYIP',
  'author-demon-belleth': 'BELETH',
});

export const WORKBOOK_UNMATCHED_DEMONS = Object.freeze(WORKBOOK_DEMONS.filter(row =>
  !CURRENT_AUTHOR_DEMONS.some(demon => normalizeDemonCostName(demon.name) === normalizeDemonCostName(row.fields.nome)
    || illustrationAliases[demon.id] === row.fields.nome),
));

/** The older all-cards workbook is consulted only for illustration filenames. */
export function findAuthorWorkbookRow(id: string): WorkbookDemonRow | null {
  const canonicalId = resolveAuthorDemonId(id);
  const demon = CURRENT_AUTHOR_DEMONS.find(item => item.id === canonicalId);
  if (!demon) return null;
  return rowsByName.get(normalizeDemonCostName(illustrationAliases[canonicalId] ?? demon.name)) ?? null;
}

export interface AuthorDemonPresentation {
  readonly costTotal: number;
  readonly costElement: AuthorDemonElement | null;
  readonly costMinimum: number | null;
  readonly costMinimumUnit: 'energy' | null;
  readonly costRaw: string;
  readonly costSourceLabel: string;
  readonly imagePath: string | null;
  readonly illustrationFile: string | null;
  readonly imageStatus: 'available' | 'missing' | 'unlisted';
  readonly artworkKind: 'provisional-element' | null;
  readonly workbookSource: string;
  readonly differences: readonly string[];
}

export function getAuthorDemonPresentation(id: string, _legacyPriority?: unknown): AuthorDemonPresentation {
  const canonicalId = resolveAuthorDemonId(id);
  const demon = CURRENT_AUTHOR_DEMONS.find(item => item.id === canonicalId);
  if (!demon) throw new Error(`Unknown author demon: ${id}`);
  const oldWorkbookRow = findAuthorWorkbookRow(canonicalId);
  const illustrationFile = typeof oldWorkbookRow?.fields.illustrazione === 'string' ? oldWorkbookRow.fields.illustrazione : null;
  const sprite = DEMON_SPRITES.find(item => item.authorDemonId === canonicalId);
  return Object.freeze({
    costTotal: demon.costTotal,
    costElement: demon.costElement,
    costMinimum: demon.costMinimum,
    costMinimumUnit: demon.costMinimum === null ? null : 'energy',
    costRaw: demon.costRaw,
    costSourceLabel: `lista_carte_2020260917.xlsx · ${demon.source.locator}`,
    imagePath: sprite?.imagePath ?? null,
    illustrationFile,
    imageStatus: sprite ? 'available' : illustrationFile ? 'missing' : 'unlisted',
    artworkKind: sprite?.kind ?? null,
    workbookSource: `${demon.source.path}#${demon.source.locator}`,
    differences: Object.freeze([]),
  });
}

const presentations = CURRENT_AUTHOR_DEMONS.map(demon => getAuthorDemonPresentation(demon.id));
export const AUTHOR_DEMON_ENRICHMENT_SUMMARY = Object.freeze({
  registered: CURRENT_AUTHOR_DEMONS.length,
  sourceRows: AUTHOR_DEMONS.length,
  workbookMatched: CURRENT_AUTHOR_DEMONS.length,
  costsAvailable: presentations.length,
  costsMissing: 0,
  imagesAvailable: presentations.filter(item => item.imageStatus === 'available').length,
  imageFilesMissing: presentations.filter(item => item.imageStatus === 'missing').length,
  workbookExtras: 0,
});

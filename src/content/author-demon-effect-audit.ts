import { CURRENT_AUTHOR_DEMONS } from './author-demon-confirmations.js';

export type AuthorDemonEffectStatus = 'implemented' | 'implemented-with-reserve' | 'blocked';
export interface AuthorDemonEffectAuditRow {
  readonly id: string;
  readonly name: string;
  readonly status: AuthorDemonEffectStatus;
  readonly reason: string;
}

const implemented = new Set(['AMY', 'KOTOBUKI', 'BAFOMETTO', 'KUKEGEN', 'ORA', 'BELETH', 'NUE', 'ZIZ', 'VODNIK', 'KRAKEN', 'SIBILLA', 'NEKOMATA', 'ORIAS', 'BASAN', 'HAFGUFA', 'SELKIE', 'PUKA', 'MOLOCH', 'HULI', 'RYUTO', 'JAKALOPE', 'STOLAS', 'ANEMOS', 'YOWIE', 'AMMIT', 'TIFONE', 'TENGU', 'BOTO COR DE ROSA', 'BABI', 'IMP', 'MAZMURELLO', 'LENGHELO', 'PAZUZU', 'GUAEKO', 'ECHIDNA', 'ARPIA', 'BELZEBU', 'LILITH', 'MAMMON', 'BANSHEE', 'RAKTABIJA', 'WINDIGO', 'KAPPA', 'ZIN', 'MEDUSA', 'BAKU', 'LEVIATANO', 'BADALISCHIO', 'KRAMPUS', 'LEPRECHAUN', 'BUNJIP', 'EL COCO', 'SAMAEL', 'LUCIFERO', 'JINN', 'AKERBELTZ', 'EURIDICE', 'BEHEMOTH', 'BELFAGOR', 'GLASYABO']);
const reservations: Readonly<Record<string, string>> = Object.freeze({});
const blockers: Readonly<Record<string, string>> = Object.freeze({});

export const AUTHOR_DEMON_EFFECT_AUDIT: readonly AuthorDemonEffectAuditRow[] = Object.freeze(CURRENT_AUTHOR_DEMONS.map(demon => {
  if (implemented.has(demon.name)) return Object.freeze({ id: demon.id, name: demon.name, status: 'implemented' as const, reason: 'Effetto collegato al motore secondo il testo corrente.' });
  if (reservations[demon.name]) return Object.freeze({ id: demon.id, name: demon.name, status: 'implemented-with-reserve' as const, reason: reservations[demon.name] });
  const reason = blockers[demon.name];
  if (!reason) throw new Error(`Audit effetto mancante: ${demon.name}`);
  return Object.freeze({ id: demon.id, name: demon.name, status: 'blocked' as const, reason });
}));

export const AUTHOR_DEMON_EFFECT_SUMMARY = Object.freeze({
  total: AUTHOR_DEMON_EFFECT_AUDIT.length,
  implemented: AUTHOR_DEMON_EFFECT_AUDIT.filter(row => row.status === 'implemented').length,
  implementedWithReserve: AUTHOR_DEMON_EFFECT_AUDIT.filter(row => row.status === 'implemented-with-reserve').length,
  blocked: AUTHOR_DEMON_EFFECT_AUDIT.filter(row => row.status === 'blocked').length,
});

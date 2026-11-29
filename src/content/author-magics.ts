import { KARMA_CURRENT_TEXT, VENERARE_CURRENT_TEXT } from './author-magic-updates.js';
import type { CardDefinition } from '../shared/game.js';
import { ORIGINAL_ASSETS } from './original-assets.js';

type MagicRow = {
  number: number; id: string; name: string; timing: 'A' | 'P'; printedTiming: 'A' | 'P';
  description: string; effect: CardDefinition['effect']; implemented: boolean;
};

export const AUTHOR_MAGIC_ROWS: readonly MagicRow[] = Object.freeze([
  { number: 11, id: 'author-magic-bididi', name: 'Bididi Bodidi Bu!', timing: 'A', printedTiming: 'A', description: 'Scarta almeno 3 [icona verde] per rubare una Gemma a un Magista avversario. Non puoi usare questa magia per vincere la partita.', effect: 'author-magic-bididi', implemented: true },
  { number: 12, id: 'author-magic-pranayama', name: 'Pranayama', timing: 'P', printedTiming: 'P', description: 'Se un Magista avversario sta per pescare una o più carte Tributo, rivela le prime 2: scegline 1 per te e una per lui.', effect: 'author-magic-pranayama', implemented: true },
  { number: 13, id: 'author-magic-abracadabra', name: 'Abracadabra', timing: 'A', printedTiming: 'P', description: 'Scambia la tua mano con quella di un Magista a tua scelta, poi dagli una carta della tua nuova mano.', effect: 'author-magic-abracadabra', implemented: true },
  { number: 14, id: 'author-magic-karma', name: 'Karma istantaneo', timing: 'P', printedTiming: 'P', description: KARMA_CURRENT_TEXT, effect: 'author-magic-karma', implemented: true },
  { number: 15, id: 'author-magic-psicacogia', name: 'Psicacogia', timing: 'A', printedTiming: 'P', description: 'Scarta almeno 1 [icona fiamma]: sposta un demone dal Limbo alla tua Cerchia senza pagarne il costo.', effect: 'author-magic-psicacogia', implemented: true },
  { number: 16, id: 'author-magic-illuminazione', name: 'Illuminazione', timing: 'A', printedTiming: 'A', description: 'Scegli un demone nella tua Cerchia: egli attiva l’abilità A o P di un altro demone in gioco fino a fine turno. Può ancora usare la sua abilità originale.', effect: 'author-magic-illuminazione', implemented: true },
  { number: 17, id: 'author-magic-geomanzia', name: 'Geomanzia', timing: 'P', printedTiming: 'P', description: 'Se il Boss viene sfidato ruotalo di 2 posizioni. Nessun Magista può usare Spostastelle durante questa sfida.', effect: 'author-magic-geomanzia', implemented: true },
  { number: 18, id: 'author-magic-stella', name: '1,2,3... Stella!', timing: 'P', printedTiming: 'P', description: 'Annulla l’attivazione di uno Spostastelle e scartalo.', effect: 'author-magic-stella', implemented: true },
  { number: 19, id: 'author-magic-richiamo', name: 'Richiamo magico', timing: 'A', printedTiming: 'A', description: 'Scopri il Boss se coperto, poi ruotalo di 1 posizione e aumenta di 2 ★ il conteggio totale delle tue stelle fino a fine turno.', effect: 'author-magic-richiamo', implemented: true },
  { number: 20, id: 'author-magic-venerare', name: 'Venerare altri', timing: 'P', printedTiming: 'P', description: VENERARE_CURRENT_TEXT, effect: 'author-magic-venerare', implemented: true },
]);

export const AUTHOR_MAGIC_IDS = Object.freeze(AUTHOR_MAGIC_ROWS.map(row => row.id));
export const AUTHOR_MAGIC_IMPLEMENTED_IDS = Object.freeze(AUTHOR_MAGIC_ROWS.filter(row => row.implemented).map(row => row.id));

export const AUTHOR_MAGIC_CARD_DEFINITIONS: Readonly<Record<string, CardDefinition>> = Object.freeze(Object.fromEntries(AUTHOR_MAGIC_ROWS.map(row => {
  const asset = ORIGINAL_ASSETS.find(candidate => candidate.name === row.name);
  if (!asset) throw new Error(`Asset Magia non trovato: ${row.name}`);
  return [row.id, Object.freeze({
    id: row.id, name: row.name, category: 'magic' as const, element: '', stars: 0, cost: 0,
    description: row.description, effect: row.effect, timing: row.timing, imagePath: asset.imagePath,
    fixture: false, source: `${asset.source}; testo trascritto dal PNG originale.${row.printedTiming !== row.timing ? ' Timing P trattato come A su conferma esplicita dell’autore del 19 settembre 2026.' : ''}${row.id === 'author-magic-psicacogia' ? ' Lo scarto stampato non viene richiesto, su conferma esplicita dell’autore del 19 settembre 2026.' : ''}${row.id === 'author-magic-karma' ? ' Testo sostituito esplicitamente dall’autore il 19 settembre 2026.' : ''}${row.id === 'author-magic-illuminazione' ? ' Bersaglio, fonte attiva e attivazione immediata degli effetti A confermati dall’autore il 19 settembre 2026.' : ''}`,
  })];
})));

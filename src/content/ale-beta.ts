import data from '../../docs/sources/ale-beta-2026-11-15.json' with { type: 'json' };
import type { BossView, CardDefinition } from '../shared/game.js';

export const ALE_BETA = 'ale-beta' as const;
export const ALE_BETA_LABEL = 'Ale_beta';
const source = 'docs/sources/ale-beta-2026-11-15.pdf';
const sprites = [
  ['lenghelo', 'LENGHELO', 'Terra', 'Se ci sono almeno 2 Manufatti in gioco, scambiali.'],
  ['bannik', 'BANNIK', 'Acqua', 'Prendi un Manufatto dagli scarti e giocalo.'],
  ['mazmurello', 'MAZMURELLO', 'Aria', 'Prendi il primo Manufatto del mazzo e attivalo.'],
  ['imp', 'IMP', 'Fuoco', 'Distruggi un Manufatto in gioco.'],
  ['leprecauno', 'LEPRECAUNO', 'Etere', "Copia l'abilità di un Manufatto in campo finché Leprecauno non viene addormentato, sostituito, o il Manufatto scartato."],
] as const;
export const ALE_BETA_CARDS: readonly CardDefinition[] = Object.freeze([
  ...data.cards.filter(row => row.kind !== 'sprite-variant').map(row => Object.freeze({
    id: `ale-${row.slug}`, name: row.name, category: 'demon' as const, element: row.element,
    stars: row.stars, cost: (row.minimum ?? 0) + (row.generic ?? 0),
    ...(row.minimum !== null ? { costRequirement: { element: row.element, minimum: row.minimum }, costNotation: `${row.generic} + ${row.minimum} ${row.element}` } : {}),
    timing: row.timing as 'A' | 'E' | 'P', condition: row.condition ?? '', description: row.text,
    effect: 'ale-demon' as const, imagePath: `/cards/ale-beta/${row.slug}.png`, fixture: false,
    source: `${source}, pagina ${row.page}; regole isolate Ale_beta.`,
    aleKind: row.kind as 'demon' | 'familiar',
  })),
  ...sprites.map(([slug, name, element, description]) => Object.freeze({
    id: `ale-sprite-${slug}`, name, category: 'demon' as const, element, stars: 1, cost: 0,
    timing: 'E' as const, condition: 'Quando viene rivelato, entra sempre nella tua cerchia', description,
    effect: 'ale-demon' as const, imagePath: `/cards/ale-beta/sprite-${slug}.png`, fixture: false,
    source: 'docs/sources/ale-beta-sprites-2026-11-29.png; precedenza confermata il 29 novembre 2026; nessun costo stampato, entrata forzata gratuita.',
    aleKind: 'sprite' as const,
  })),
]);
export const ALE_BETA_CARD_DEFINITIONS: Readonly<Record<string, CardDefinition>> = Object.freeze(Object.fromEntries(ALE_BETA_CARDS.map(card => [card.id, card])));
export const ALE_BETA_DEMON_IDS = Object.freeze(ALE_BETA_CARDS.filter(card => card.aleKind !== 'familiar').map(card => card.id));
export const ALE_BETA_FAMILIARS = Object.freeze(ALE_BETA_CARDS.filter(card => card.aleKind === 'familiar'));
/** Printed order: bottom, bottom-left, top-left, top-right, bottom-right. */
export const ALE_BETA_BOSSES: readonly BossView[] = Object.freeze(data.bosses.map(row => ({
  id: `ale-boss-${row.slug}`, name: row.name, fixture: false, provisional: true, revealed: false, orientation: 0,
  imagePath: `/cards/ale-beta/${row.slug}.png`, description: row.text, element: row.element,
  sides: row.clockwiseFromBottom.map((stars, index) => ({ label: ['Basso', 'Basso sinistra', 'Alto sinistra', 'Alto destra', 'Basso destra'][index], stars, element: row.element, secondaryElements: index ? [row.clockwiseElementsFromBottom[index]] : [] })),
})));
export const ALE_BETA_POLICY = [
  'Ale_beta: 55 Demoni, 5 folletti dalla consegna del 29 novembre, 5 Famigli distinti, uno per elemento e 10 Boss illustrati dal PDF del 15 novembre.',
  'Un Famiglio iniziale per Magista, del suo elemento; fornisce 3 energia durante una evocazione e si addormenta finché un effetto lo risveglia. Non lascia la Cerchia.',
  'I Boss conquistati appartengono al vincitore e gli conferiscono la propria abilità; scambi e sostituzioni di Boss interessano quelli posseduti dai Magisti.',
  'Addormentare significa bloccare, non essere semplicemente coperti in una Pila. Per i Demoni resta il blocco fino a fine turno; il Famiglio resta bloccato fino al risveglio.',
  'Dullahan può usare abilità Entrata e Azione, una volta ciascuna per turno.',
  'Le sfide Boss restano individuali: squadra significa la sola Cerchia del promotore.',
  'Convenzioni tecniche ereditate: 73 Tributi, 16 copie per Demone e folletto, 2 Fato, 5 carte iniziali, 5 nel Limbo, 2 azioni, 4 pile da 3, 1 Gemma iniziale, vittoria a 5 Gemme, mazzi finiti.',
  'Il valore in cerchio è il costo generico aggiuntivo al minimo elementale stampato. I folletti entrano gratis quando rivelati.',
];

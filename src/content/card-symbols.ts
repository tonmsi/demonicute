/** Original graphic symbols only; source values and gameplay status stay separate. */
export const CARD_SYMBOLS_VERSION = 'original-card-symbols-2';

export const CARD_SYMBOLS: {
  readonly elements: Readonly<Record<string, string>>;
  readonly timings: Readonly<Record<string, string>>;
  readonly star: string | null;
} = Object.freeze({
  elements: Object.freeze({
    Acqua: '/cards/components/element-acqua.png',
    // The author's source filename is VENTO.png; source text is never rewritten.
    Aria: '/cards/components/element-aria.png',
    Etere: '/cards/components/element-etere-20260919.png',
    Fuoco: '/cards/components/element-fuoco.png',
    Terra: '/cards/components/element-terra.png',
  }),
  timings: Object.freeze({
    E: '/cards/components/timing-e.png',
    A: '/cards/components/timing-a.png',
    P: '/cards/components/timing-p.png',
  }),
  star: '/cards/components/star-author-20260919.png',
});

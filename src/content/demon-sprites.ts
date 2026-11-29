import { AUTHOR_DEMONS, type AuthorDemonElement } from './author-demons.js';

/** Author-supplied element illustrations used provisionally for every matching Demon. */
export interface DemonSprite {
  readonly authorDemonId: string;
  readonly illustrationFile: string;
  readonly imagePath: string;
  readonly sourcePath: string;
  readonly sha256: string;
  readonly kind: 'provisional-element';
}

const elementArt: Readonly<Record<AuthorDemonElement, Omit<DemonSprite, 'authorDemonId'>>> = Object.freeze({
  Acqua: Object.freeze({ illustrationFile: 'provisional-acquaacqua.png', imagePath: '/cards/demons/provisional-acqua-20260919.png', sourcePath: 'materiale/img/provisional-acquaacqua.png', sha256: '329fd3811f49e179c2a9887e1b7ba2ac68c62dfa85ae3cce23064a828961a5bc', kind: 'provisional-element' }),
  Aria: Object.freeze({ illustrationFile: 'provisional-aria.png', imagePath: '/cards/demons/provisional-aria-20260919.png', sourcePath: 'materiale/img/provisional-aria.png', sha256: 'beec5cc1dbb17e6cca3b49274c1cf94c194f382e3b7ec9fea92e809f8a35034c', kind: 'provisional-element' }),
  Etere: Object.freeze({ illustrationFile: 'provisional-etere.png', imagePath: '/cards/demons/provisional-etere-20260919.png', sourcePath: 'materiale/img/provisional-etere.png', sha256: '5fa865368e75e10f5047ab7517ce3e0ec5ff825f19d312e9b77f6cd93dc8154f', kind: 'provisional-element' }),
  Fuoco: Object.freeze({ illustrationFile: 'provisional-fuoco.png', imagePath: '/cards/demons/provisional-fuoco-20260919.png', sourcePath: 'materiale/img/provisional-fuoco.png', sha256: '72e1dbddaf3244352d36c0a865ddd0959061d07d2cb3dbc047cc64117be8be9e', kind: 'provisional-element' }),
  Terra: Object.freeze({ illustrationFile: 'provisional-terra.png', imagePath: '/cards/demons/provisional-terra-20260919.png', sourcePath: 'materiale/img/provisional-terra.png', sha256: '292316509b3eae3aca456a0daea67aec36eb3e1f8147e71ecccf0e6f8043f550', kind: 'provisional-element' }),
});

export const DEMON_SPRITES: readonly DemonSprite[] = Object.freeze(AUTHOR_DEMONS.map(demon => Object.freeze({
  authorDemonId: demon.id,
  ...elementArt[demon.element],
})));

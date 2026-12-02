import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CardDefinition } from '../src/shared/game.js';
import { cardArtworkMarkup, cardFaceMarkup, cardPileMarkup, cardPresentationFromDefinition, cardTimingMarkup, effectTextMarkup } from '../src/client/card-presentation.js';

const sample: CardDefinition = {
  id: 'rendering-only-source', name: 'Carta <autore>', category: 'demon', element: 'Acqua', stars: 3, cost: 0,
  description: 'Dati di presentazione; nessun inserimento nel catalogo di gioco.',
  imagePath: '/cards/source-01.png', source: 'Caso di verifica del renderer', fixture: false, effect: 'none',
};

test('a source card renders its own artwork and characteristics consistently, without fixture labels or overlays', () => {
  const card = cardPresentationFromDefinition(sample);
  const face = cardFaceMarkup(card, { instanceId: 'visible-card', badgeMarkup: '<span>duplicate pentagon</span>' });
  const pile = cardPileMarkup(card);
  const artwork = cardArtworkMarkup(card, true);
  for (const markup of [face, pile, artwork]) {
    assert.match(markup, /src="\/cards\/source-01\.png"/);
    assert.match(markup, /data-artwork-for="rendering-only-source"/);
    assert.doesNotMatch(markup, /TEST|FIXTURE|duplicate pentagon/);
  }
  assert.match(face, /Carta &lt;autore&gt;/);
  assert.match(face, /class="card-stat card-stars"[^>]*>3<img[^>]*star-author-20260919\.png/);
  assert.match(face, /class="card-stat card-cost"[^>]*>0<\/span>/);
  assert.match(face, /data-card="visible-card"/);
  assert.match(artwork, /loading="eager"/);
  // Artwork has exactly one image and no text labels: metadata sits beside/below it.
  assert.match(artwork, /^<span[^>]+><img[^>]+\/><\/span>$/);
  assert.doesNotMatch(cardFaceMarkup(card), /<button|data-card=/);
});

test('a blocked runtime card exposes the visual class used by the red X overlay', () => {
  const card = cardPresentationFromDefinition(sample);
  assert.match(cardFaceMarkup(card, { className: 'runtime-blocked-card' }), /class="card demon [^"]*runtime-blocked-card"/);
});

test('a fixture cannot acquire an original illustration through an accidental imagePath', () => {
  const card = cardPresentationFromDefinition({ ...sample, fixture: true });
  for (const markup of [cardFaceMarkup(card), cardPileMarkup(card), cardArtworkMarkup(card)]) {
    assert.doesNotMatch(markup, /source-01\.png/);
  }
  assert.match(cardFaceMarkup(card), /TEST · FIXTURE/);
  assert.match(cardFaceMarkup(card), /class="card-stat card-stars"[^>]*>3<img[^>]*star-author-20260919\.png/);
  assert.match(cardFaceMarkup(card), /class="card-stat card-cost"[^>]*>0<\/span>/);
});

test('missing illustration filenames and unresolved timing remain explicit and escaped', () => {
  const artwork = cardArtworkMarkup({ ...cardPresentationFromDefinition(sample), imagePath: null, illustrationFile: 'demone<assente>.png' });
  assert.match(artwork, /Illustrazione non disponibile/);
  assert.match(artwork, /File indicato: demone&lt;assente&gt;\.png/);
  assert.doesNotMatch(artwork, /src="[^"]*demone/);
  assert.match(cardTimingMarkup('A o E?'), /A o E\?/);
  assert.doesNotMatch(cardTimingMarkup('A o E?'), /<img/);
  assert.equal((cardTimingMarkup('E/P').match(/<img/g) ?? []).length, 2);
});

test('effect emoji render as official element images without changing or trusting author text', () => {
  const markup = effectTextMarkup('🍃 🪨 🔥 💧 e🔮 <script>');
  for (const element of ['aria', 'terra', 'fuoco', 'acqua']) assert.match(markup, new RegExp(`element-${element}\\.png`));
  assert.match(markup, /element-etere-20260919\.png/);
  assert.doesNotMatch(markup, /🍃|🪨|🔥|💧|🔮|<script>/u);
  assert.match(markup, /&lt;script&gt;/);
});

test('known icon placeholders render with an accessible element name and unknown text stays escaped', () => {
  const markup = effectTextMarkup('1 [icona fiamma] e 3 [ICONA VERDE] [icona ignota] <b>');
  assert.match(markup, /element-fuoco\.png[^>]*><span class="visually-hidden">Fuoco<\/span>/);
  assert.match(markup, /element-aria\.png[^>]*><span class="visually-hidden">Aria<\/span>/);
  assert.match(markup, /\[icona ignota\] &lt;b&gt;/);
  assert.doesNotMatch(markup, /\[icona (fiamma|verde)\]/i);
});

test('energy value, elemental minimum and author timing are visible without changing artwork', () => {
  const resource = cardFaceMarkup(cardPresentationFromDefinition({ ...sample, category: 'resource', resourceValue: 3 }));
  assert.match(resource, /3 energia · Acqua/);
  assert.doesNotMatch(resource, /costo 0/);
  const demon = cardFaceMarkup(cardPresentationFromDefinition({ ...sample, id: 'author-demon-basan', name: 'BASAN', element: 'Fuoco', stars: 1, cost: 2, costNotation: '2F', costRequirement: { element: 'Fuoco', minimum: 2 }, imagePath: '/cards/demons/provisional-fuoco.png', timing: 'E' }));
  assert.match(demon, /class="card-stat card-stars"[^>]*>1<img[^>]*star-author-20260919\.png/);
  assert.match(demon, /class="card-stat card-cost"[^>]*>2<img[^>]*element-fuoco\.png/);
  assert.doesNotMatch(demon, /costo 2F \(2 totale/);
  const mixedCost = cardFaceMarkup(cardPresentationFromDefinition({ ...sample, id: 'mixed-cost', element: 'Aria', stars: 2, cost: 5, costNotation: '3A+2', costRequirement: { element: 'Aria', minimum: 3 } }));
  assert.match(mixedCost, /class="card-stat card-cost"[^>]*>3<img[^>]*element-aria\.png[^>]*><span class="cost-plus">\+<\/span>2/);
  assert.match(demon, /aria-label="Tipo E"/);
  assert.match(demon, /Immagine provvisoria/);
  const opponentPile = cardPileMarkup(cardPresentationFromDefinition({ ...sample, timing: 'A' }), { showTiming: true });
  assert.match(opponentPile, /class="pile-count pile-card-meta"/);
  assert.match(opponentPile, /timing-a\.png/);
});

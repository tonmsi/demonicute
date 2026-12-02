import { test, expect } from '@playwright/test';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';
import { findPayment } from '../src/engine/payments.js';

test('tavolo manuale solitario: setup giocabile, pagamento e controlli diretti', async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => localStorage.setItem('demonicute.movePace', 'fast'));
  await page.goto('/');
  await expect(page.locator('[data-page="create"]')).toBeVisible();
  const mode = page.getByLabel('Modalità', { exact: true });
  await expect(mode).toHaveValue('author-playtest');
  const preview = page.getByRole('region', { name: 'Anteprima delle carte della modalità' });
  await expect(preview.getByRole('button', { name: 'Ispeziona Hocus Pocus' })).toBeVisible();
  await mode.selectOption('author-manual');
  await expect(page.locator('#home-mode-detail')).toContainText('una copia per Demone');
  await expect(page.locator('#home-mode-detail')).toContainText('gestire il Boss direttamente');
  await expect(preview.getByRole('button', { name: 'Ispeziona Abadir' })).toBeVisible();
  await expect(preview.getByRole('button', { name: 'Ispeziona Hocus Pocus' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Crea una partita' }).click();
  await expect(page.getByRole('heading', { name: 'Tavolo manuale' })).toBeVisible();
  await page.getByRole('button', { name: 'Crea tavolo manuale' }).click();
  await expect(page.locator('.room-code')).toBeVisible();
  await page.getByRole('button', { name: 'Sono pronto', exact: true }).click();
  await page.getByRole('button', { name: 'Avvia partita', exact: true }).click();

  await expect(page.locator('.turn-chip')).toContainText('Turno 1');
  await expect(page.locator('.limbo .card')).toHaveCount(5);
  await expect(page.locator('.hand-drawer > .hand .card')).toHaveCount(5);
  await expect(page.locator('.manual-boss-controls button')).toHaveCount(3);
  await expect(page.locator('[data-action="draw"]')).toBeEnabled();
  await expect(page.locator('[data-challenge-action="challengeBoss"]')).toBeVisible();

  await page.locator('.hand-toggle').click();
  await page.locator('.hand-drawer > .hand .card').first().click();
  await expect(page.getByRole('button', { name: 'Mostra la carta a tutti' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Metti negli scarti' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Rimischia nel mazzo' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Dai a / })).toHaveCount(0);
  await page.getByRole('button', { name: 'Mostra la carta a tutti' }).click();
  await expect(page.locator('.self-station .revealed-hand .card')).toHaveCount(1);
  await page.locator('.hand-toggle').click();
  await page.locator('.self-station .revealed-hand .card').click();
  await expect(page.getByRole('button', { name: 'Riprendi la carta in mano' })).toBeEnabled();
  await page.getByRole('button', { name: 'Riprendi la carta in mano' }).click();
  await expect(page.locator('.self-station .revealed-hand .card')).toHaveCount(0);
  await expect(page.locator('.hand-drawer > .hand .card')).toHaveCount(5);

  const hand = await page.locator('.hand-drawer > .hand .card').evaluateAll(nodes => nodes.map(node => ({ instanceId: node.getAttribute('data-card')!, definitionId: node.getAttribute('data-definition-id')! })));
  const limbo = await page.locator('.limbo .card.demon').evaluateAll(nodes => nodes.map(node => ({ instanceId: node.getAttribute('data-card')!, definitionId: node.getAttribute('data-definition-id')! })));
  const paidDemon = limbo.find(card => {
    const definition = CARD_DEFINITIONS[card.definitionId];
    return definition.cost > 0 && definition.timing !== 'E' && findPayment(hand, definition) !== undefined;
  });
  expect(paidDemon).toBeDefined();
  await page.locator(`.limbo [data-card="${paidDemon!.instanceId}"]`).click();
  await expect(page.locator('.payment-builder')).toBeVisible();
  const paymentCards = page.locator('.payment-card');
  for (let index = 0; index < await paymentCards.count() && !await page.locator('.payment-confirm').isEnabled(); index++) await paymentCards.nth(index).click();
  await expect(page.locator('.payment-confirm')).toBeEnabled();
  await page.locator('.payment-confirm').click();
  await expect(page.locator('.limbo .card')).toHaveCount(5);
  await expect(page.locator('.self-station .pile.has-card')).toHaveCount(1);
  await expect.poll(async () => Number((await page.locator('.decks').textContent())?.match(/Scarti (\d+)/)?.[1] ?? 0)).toBeGreaterThan(0);
  await page.locator('.self-station .pile.has-card').click();
  await page.getByRole('dialog').locator('.card').click();
  await page.getByRole('button', { name: 'Aggiungi 1 stella' }).click();
  await expect(page.locator('.self-station .manual-pile-stars')).toHaveText('+1 ★');

  const handBeforeDraw = await page.locator('.hand-drawer > .hand .card').count();
  await expect(page.locator('[data-action="draw"]')).toBeEnabled();
  await page.locator('[data-action="draw"]').click();
  await expect(page.locator('.hand-drawer > .hand .card')).toHaveCount(handBeforeDraw + 1);

  await expect(page.getByRole('button', { name: 'Scopri', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Scopri', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Ruota in senso orario' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ruota in senso antiorario' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Rimischia', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Scarta', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

import { test, expect } from '@playwright/test';
import { CURRENT_AUTHOR_DEMONS } from '../src/content/author-demon-confirmations.js';
import { AUTHOR_DEMON_EFFECT_SUMMARY } from '../src/content/author-demon-effect-audit.js';

test('Catalogo autore: 60 Demoni aggiornati, costi compatti, simboli e immagini provvisorie', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
  await page.getByRole('button', { name: 'Demoni', exact: true }).click();
  const cards = page.locator('.author-demon');
  const query = page.getByRole('searchbox', { name: 'Cerca Demoni' });
  await expect(cards).toHaveCount(60);
  await expect(page.locator('.demon-catalog-intro')).toContainText('60 demoni registrati');
  await expect(page.locator('.demon-cost-summary')).toHaveText('60 costi associati · 0 da completare');
  await expect(page.locator('[data-cost-state="matched"]')).toHaveCount(60);
  await expect(page.locator('[data-demons-active]')).toHaveText(`${AUTHOR_DEMON_EFFECT_SUMMARY.implemented + AUTHOR_DEMON_EFFECT_SUMMARY.implementedWithReserve} effetti automatizzati`);
  await expect(cards.locator('.card-artwork.provisional-art')).toHaveCount(60);
  await expect(cards.locator('.artwork-status')).toHaveCount(60);

  await query.fill('Tifone');
  await expect(cards).toHaveCount(1);
  await expect(cards.locator('.demon-effect-symbol')).toContainText('A');
  await expect(cards.locator('.demon-effect')).not.toContainText('____');
  await query.fill('Zin');
  await expect(cards).toHaveCount(1);
  await expect(cards.locator('.demon-effect-symbol')).toContainText('A');
  await expect(cards.locator('.demon-effect')).toContainText('Se viene coperto da un altro Demone, ZIN torna nel Limbo.');
  await expect(cards.locator('.demon-effect')).not.toContainText('INVECE DI IMPILARLA');
  await cards.getByRole('button', { name: 'Ingrandisci ZIN' }).click();
  await expect(page.getByRole('dialog')).toContainText('Se viene coperto da un altro Demone, ZIN torna nel Limbo.');
  await page.keyboard.press('Escape');
  await query.fill('Pazuzu');
  await expect(cards).toHaveCount(1);
  await expect(cards.locator('.demon-effect-symbol')).toContainText('E');

  await query.fill('Ziz');
  await expect(cards.locator('[data-demon-cost]')).toHaveText('3A+2');
  await expect(cards.locator('.demon-cost-formula')).toContainText('5 totale · minimo 3 Aria');
  await cards.getByRole('button', { name: 'Ingrandisci ZIZ' }).click();
  await expect(page.getByRole('dialog').locator('.demon-effect-symbol img')).toHaveCount(1);
  await expect(page.getByRole('dialog').locator('.artwork-status')).toHaveText('Immagine provvisoria');
  await page.keyboard.press('Escape');

  const displayed = await page.locator('.author-demon').evaluateAll(nodes => nodes.map(node => node.querySelector('h3')!.textContent));
  expect(displayed).toEqual(['ZIZ']);
  await page.getByRole('button', { name: 'Azzera filtri', exact: true }).click();
  await expect(cards).toHaveCount(60);
  expect(CURRENT_AUTHOR_DEMONS.some(demon => demon.name === 'CAMAZOTZ')).toBe(false);
  expect(CURRENT_AUTHOR_DEMONS.some(demon => demon.name === 'VODNIK')).toBe(true);
  expect(errors).toEqual([]);
});

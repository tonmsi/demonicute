import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
  test(`Scarti mostra conteggio, carte e ispezione a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => localStorage.setItem('demonicute.movePace', 'fast'));
    await page.goto('/'); await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
    await page.getByLabel('Modalità', { exact: true }).selectOption('author-manual');
    await page.getByRole('button', { name: 'Crea una partita' }).click();
    await page.getByRole('button', { name: 'Crea tavolo manuale' }).click();
    await page.locator('[data-action="ready"]').click(); await page.locator('[data-action="start"]').click();
    const button = page.locator('.table-jump [data-action="open-discard"]');
    await expect(button).toHaveText('↺ Scarti 0'); await button.click();
    await expect(page.getByRole('dialog', { name: 'Scarti', exact: true })).toContainText('Non ci sono carte negli scarti.');
    await page.keyboard.press('Escape'); await expect(button).toBeFocused();
    await page.locator('.hand-toggle').click();
    const discarded: string[] = [];
    for (let i = 0; i < 2; i++) {
      const card = page.locator('.hand-drawer .hand [data-card]').first();
      discarded.push((await card.getAttribute('data-card'))!);
      await card.click(); await page.getByRole('button', { name: 'Metti negli scarti', exact: true }).click();
      await expect(button).toHaveText(`↺ Scarti ${i + 1}`);
      await expect(page.locator('.decks .discard-button')).toHaveText(`↺ Scarti ${i + 1}`);
    }
    await button.click();
    const dialog = page.getByRole('dialog', { name: 'Scarti', exact: true });
    await expect(dialog.getByRole('heading', { name: 'Scarti · 2' })).toBeVisible();
    await expect(dialog.locator('.pile-gallery [data-card]')).toHaveCount(2);
    expect(await dialog.locator('.pile-gallery [data-card]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-card')))).toEqual([...discarded].reverse());
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `artifacts/usability/discard-${width}.png` });
    await dialog.locator('.pile-gallery [data-card]').first().click();
    await expect(page.getByRole('dialog', { name: 'Ispezione carta', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Chiudi finestra', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(button).toHaveText('↺ Scarti 2');
  });
}

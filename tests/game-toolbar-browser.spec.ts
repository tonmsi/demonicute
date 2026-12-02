import { test, expect } from '@playwright/test';

for (const width of [1440, 989, 390]) {
  test(`il tavolo occupa tutta la larghezza con menu e comando Boss a ${width}px`, async ({ page }) => {
    const height = width === 989 ? 613 : 900;
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => localStorage.setItem('demonicute.movePace', 'fast'));
    await page.goto('/'); await expect(page.locator('.brand')).toBeVisible();
    await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
    await page.locator('[data-page="create"]').click();
    await page.getByLabel('Posti al tavolo').selectOption('5');
    await page.getByLabel('Bot iniziali').selectOption('4');
    await page.getByRole('button', { name: 'Crea stanza', exact: true }).click();
    await expect(page.locator('.room-code')).toBeVisible();
    await page.locator('[data-action="ready"]').click(); await page.locator('[data-action="start"]').click();
    await expect(page.locator('.game-shell>.topbar')).toBeHidden();
    await expect(page.locator('.game-shell>.notice')).toBeHidden();
    await expect(page.locator('.sidebar')).toHaveCount(0);
    const pace = (await page.locator('.table-header .move-pace').boundingBox())!;
    const turn = (await page.locator('.turn-chip').boundingBox())!;
    expect(pace.x + pace.width).toBeLessThanOrEqual(turn.x);
    const table = (await page.locator('.table-surface').boundingBox())!;
    expect(table.width).toBeGreaterThan(width * .9);
    const banner = (await page.locator('.move-banner').boundingBox())!;
    expect(banner.height).toBeLessThanOrEqual(width > 620 ? 100 : 150);
    const hand = page.locator('.hand-drawer');
    const toggle = page.getByRole('button', { name: /Mostra mano/ });
    await expect(page.locator('.table-jump [data-action="toggle-hand"]')).toHaveCount(0);
    await expect(hand).toBeHidden();
    const buttonBounds = (await toggle.boundingBox())!;
    expect(width - buttonBounds.x - buttonBounds.width).toBeLessThanOrEqual(20);
    expect(height - buttonBounds.y - buttonBounds.height).toBeLessThanOrEqual(20);
    await toggle.click();
    await expect(hand).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator('.hand-toggle')).toHaveAttribute('aria-expanded', 'true');
    await expect(hand).toHaveCSS('backdrop-filter', 'blur(8px)');
    expect((await hand.boundingBox())!.height).toBeLessThan(277);
    for (const card of await hand.locator('.hand > .card').all()) {
      const frame = (await card.boundingBox())!;
      const art = (await card.locator('.card-artwork').boundingBox())!;
      expect(art.height).toBeGreaterThanOrEqual(165);
      expect(frame.width - art.width).toBeCloseTo(12, 0);
      expect(frame.height - art.height).toBeCloseTo(12, 0);
      await expect(card.locator('.card-name')).toBeHidden();
      await expect(card.locator('.card-info')).toBeHidden();
      await expect(card).toHaveAccessibleName(/^Ispeziona /);
    }
    await page.screenshot({ path: `artifacts/usability/hand-drawer-${width}.png` });
    await page.keyboard.press('Escape');
    await expect(hand).toBeHidden();
    await expect(toggle).toBeFocused();
    const bossButton = page.locator('.boss-arena [data-challenge-action="challengeBoss"]');
    await expect(bossButton).toBeEnabled();
    await expect(page.locator('.boss-arena .boss-source')).toHaveCount(0);
    await page.locator('[data-toolbar-menu="policy"]>summary').click();
    await expect(page.locator('[data-toolbar-menu="policy"] .toolbar-content')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.toolbar-menu[open]')).toHaveCount(0);
    await page.locator('[data-toolbar-menu="challenges"]>summary').click();
    await expect(page.locator('.challenge-panel')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.locator('[data-action="go-opponents"]').click();
    await expect(page.locator('.opponent-station')).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `artifacts/usability/wide-table-${width}.png` });
  });
}

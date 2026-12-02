import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
  test(`reazione nella barra e confronto Boss a ${width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => localStorage.setItem('demonicute.movePace', 'fast'));
    await page.goto('/'); await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
    const { code } = await page.evaluate(async () => {
      const response = await fetch('/api/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Demonicute-Client': 'web' },
        body: JSON.stringify({ name: 'Sfida nella barra', capacity: 2, bots: ['easy'], isPrivate: true, paceMs: 100, maxTurns: 8, presetId: 'challenge-fixtures' }) });
      if (!response.ok) throw new Error(await response.text()); return response.json();
    });
    await page.locator('[data-page="browse"]').click(); await page.getByLabel('Hai un codice invito?').fill(code);
    await page.getByRole('button', { name: 'Entra con codice', exact: true }).click();
    await page.locator('[data-action="ready"]').click(); await page.locator('[data-action="start"]').click();
    await expect(page.locator('.opponents .hand-hidden')).toContainText('carte in mano');
    await page.locator('[data-action="go-limbo"]').click();
    const boss = page.locator('.boss-arena [data-challenge-action="challengeBoss"]');
    const highlightedRequest = page.locator('.move-reaction[data-request-active]');
    await expect(boss).toBeEnabled();
    await expect(highlightedRequest).toHaveCount(0);
    await boss.click();
    const pass = page.locator('.move-reaction [data-challenge-action="challengePass"]');
    await expect(pass).toBeEnabled({ timeout: 15000 });
    await expect(page.locator('.challenge-matchup')).toContainText(/Magista \d+ ⭐ VS .+ \d+ ⭐/);
    await expect(page.locator('.move-reaction .reaction-question')).toHaveText('Vuoi usare uno Spostastelle?');
    await expect(page.locator('.move-reaction .reaction-clock')).toBeVisible();
    await expect(highlightedRequest).toBeVisible();
    await expect(highlightedRequest).not.toHaveCSS('box-shadow', 'none');
    const bannerBounds = (await page.locator('.move-banner').boundingBox())!;
    const requestBounds = (await highlightedRequest.boundingBox())!;
    expect(requestBounds.y + requestBounds.height).toBeLessThanOrEqual(bannerBounds.y + bannerBounds.height);
    if (width <= 620) {
      const message = (await page.locator('.move-copy').boundingBox())!;
      expect(message.y + message.height).toBeLessThanOrEqual(requestBounds.y);
      const matchup = (await page.locator('.challenge-matchup').boundingBox())!;
      expect(matchup.y + matchup.height).toBeLessThanOrEqual(message.y + message.height);
    }
    await expect(page.locator('[data-toolbar-menu="challenges"]')).not.toHaveAttribute('open', '');
    await page.screenshot({ path: `artifacts/usability/reaction-${width}.png` });
    await page.locator('[data-action="open-challenge-reactions"]').click();
    await expect(page.locator('.challenge-panel [data-challenge-action="challengeShift"]').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await pass.click();
    await expect(highlightedRequest.filter({ hasText: 'Vuoi usare uno Spostastelle?' })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

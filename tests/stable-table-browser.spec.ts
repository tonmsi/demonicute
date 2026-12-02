import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
  test(`installare il proprio Manufatto conserva la posizione della mano a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1100 });
    await page.addInitScript(() => localStorage.setItem('demonicute.movePace', 'fast'));
    await page.goto('/');
    await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
    await page.locator('[data-page="create"]').click();
    await page.getByLabel('Posti al tavolo').selectOption('5');
    await page.getByLabel('Bot iniziali').selectOption('4');
    await page.getByRole('button', { name: 'Crea stanza', exact: true }).click();
    await expect(page.locator('.room-code')).toBeVisible();
    await page.locator('[data-action="ready"]').click();
    await page.locator('[data-action="start"]').click();
    await expect(page.locator('[data-action="draw"]')).toBeEnabled();
    await page.locator('.hand-toggle').click();
    await expect(page.locator('.hand-drawer')).toHaveCSS('transform', 'none');
    const bounds = () => page.locator('.self-station').evaluate(node => ({
      station: node.querySelector('.player-station')!.getBoundingClientRect().height,
      hand: node.querySelector('.hand-label')!.getBoundingClientRect().top,
    }));
    const before = await bounds();
    const artifact = page.locator('.hand-drawer > .hand .card.artifact').first();
    await expect(artifact).toBeVisible();
    await artifact.click();
    await page.getByRole('button', { name: /Gioca come Manufatto attivo/ }).click();
    await expect(page.locator('.self-station .artifact-slot.has-artifact')).toBeVisible();
    await expect(page.locator('[data-action="draw"]')).toBeEnabled();
    const after = await bounds();
    expect(Math.abs(after.station - before.station)).toBeLessThanOrEqual(1);
    expect(Math.abs(after.hand - before.hand)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `artifacts/browser/stable-own-artifact-${width}.png`, fullPage: true });
  });

  test(`le mosse dei bot conservano le posizioni del tavolo a ${width}px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 1100 });
    await page.addInitScript(() => {
      localStorage.setItem('demonicute.movePace', 'fast');
      const samples: { center: number; heights: number[]; artifacts: number; occupied: number; }[] = [];
      (window as any).tableSamples = samples;
      const sample = () => {
        const stations = [...document.querySelectorAll('.opponent-station')];
        const center = document.querySelector('.center-area');
        if (stations.length === 5 && center) {
          samples.push({
            center: center.getBoundingClientRect().top + scrollY,
            heights: stations.map(node => node.getBoundingClientRect().height),
            artifacts: document.querySelectorAll('.opponent-artifact .card').length,
            occupied: document.querySelectorAll('.opponent-pile-button.has-card').length,
          });
          if (samples.length > 4000) samples.shift();
        }
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await page.goto('/');
    await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
    const { code } = await page.evaluate(async () => {
      const response = await fetch('/api/rooms', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Demonicute-Client': 'web' },
        body: JSON.stringify({ name: 'Tavolo stabile QA', capacity: 5, botsOnly: true, bots: Array(5).fill('easy'),
          isPrivate: true, paceMs: 100, maxTurns: 12, presetId: 'author-playtest' }),
      });
      if (!response.ok) throw new Error(await response.text());
      return response.json();
    });
    await page.locator('[data-page="browse"]').click();
    await page.getByLabel('Hai un codice invito?').fill(code);
    await page.getByRole('button', { name: 'Entra con codice', exact: true }).click();
    await page.locator('[data-action="start"]').click();
    await expect(page.locator('.opponent-artifact')).toHaveCount(5);
    await expect.poll(() => page.evaluate(() => (window as any).tableSamples.some((s: any) => s.artifacts > 0)), { timeout: 60_000 }).toBe(true);
    await expect.poll(() => page.evaluate(() => (window as any).tableSamples.some((s: any) => s.occupied > 0)), { timeout: 60_000 }).toBe(true);
    await page.locator('[data-action="stop"]').click();
    await expect(page.locator('.turn-chip')).toContainText('Test concluso');
    const samples = await page.evaluate(() => (window as any).tableSamples) as { center: number; heights: number[]; artifacts: number; occupied: number }[];
    expect(samples.some(sample => sample.artifacts === 0)).toBe(true);
    const first = samples[0];
    for (const sample of samples) {
      expect(Math.abs(sample.center - first.center)).toBeLessThanOrEqual(1);
      sample.heights.forEach((height, index) => expect(Math.abs(height - first.heights[index])).toBeLessThanOrEqual(1));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `artifacts/browser/stable-table-${width}.png`, fullPage: true });
    const artifact = page.locator('.opponent-artifact [data-card]').first();
    await artifact.click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
}

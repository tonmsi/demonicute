import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
  test(`cinque giocatori: mano, comandi e due messaggi comprensibili a ${width}px`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => {
      localStorage.setItem('demonicute.movePace', 'normal');
      (window as any).messageSamples = [];
      const sample = () => {
        const banner = document.querySelector<HTMLElement>('.move-banner');
        if (banner?.dataset.movePhase) {
          const record = { phase: banner.dataset.movePhase, step: banner.dataset.messageStep,
            text: banner.querySelector('strong')?.textContent,
            flying: document.querySelectorAll('.move-flight-card').length };
          const samples = (window as any).messageSamples;
          const previous = samples.at(-1);
          if (!previous || previous.phase !== record.phase || previous.text !== record.text || previous.flying !== record.flying) samples.push({ ...record, at: performance.now() });
        }
        requestAnimationFrame(sample);
      }; requestAnimationFrame(sample);
    });
    await page.goto('/'); await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
    await page.locator('[data-page="create"]').click();
    await page.getByLabel('Posti al tavolo').selectOption('5');
    await page.getByLabel('Bot iniziali').selectOption('4');
    await page.getByLabel('Tempo di presentazione').selectOption('1500');
    await page.getByRole('button', { name: 'Crea stanza', exact: true }).click();
    await expect(page.locator('.room-code')).toBeVisible();
    await page.locator('[data-action="ready"]').click(); await page.locator('[data-action="start"]').click();
    await expect(page.locator('[data-action="end-turn"]')).toBeEnabled();
    await expect(page.locator('.opponent-station')).toHaveCount(4);
    const geometry = await page.locator('.move-banner').evaluate(node => {
      const copy = node.querySelector('.move-copy')!.getBoundingClientRect();
      const controls = node.querySelector('.floating-controls')!.getBoundingClientRect();
      return { copy: { x: copy.x, y: copy.y }, controls: { right: controls.right, bottom: controls.bottom } };
    });
    if (width > 620) expect(geometry.controls.right).toBeLessThanOrEqual(geometry.copy.x);
    else expect(geometry.controls.bottom).toBeLessThanOrEqual(geometry.copy.y);
    const narrative = page.locator('details.narrative');
    await expect(narrative).not.toHaveAttribute('open', '');
    await page.locator('.hand-toggle').click();
    await expect(page.locator('.hand-drawer')).toHaveCSS('transform', 'none');
    const handTop = (await page.locator('.hand-drawer > .hand-label').boundingBox())!.y;
    const bannerBottom = await page.locator('.move-banner').evaluate(node => node.getBoundingClientRect().bottom);
    expect(handTop).toBeGreaterThan(bannerBottom);
    await page.screenshot({ path: `artifacts/usability/hand-five-${width}.png` });
    await page.locator('.hand-toggle').click();
    await page.locator('[data-action="go-opponents"]').click();
    if (width < 851) {
      const canScroll = await page.locator('.opponents').evaluate(node => { node.scrollLeft = node.scrollWidth; return node.scrollLeft > 0; });
      expect(canScroll).toBe(true);
      await expect(page.locator('.opponent-station').last()).toBeInViewport();
    }
    await page.locator('[data-action="end-turn"]').click();
    await page.locator('[data-action="go-limbo"]').click();
    const limboTop = await page.locator('.center-area').evaluate(node => node.getBoundingClientRect().top);
    const toolbarBottom = await page.locator('.table-jump').evaluate(node => node.getBoundingClientRect().bottom);
    expect(limboTop).toBeGreaterThanOrEqual(toolbarBottom - 1);
    expect(limboTop - toolbarBottom).toBeLessThan(70);
    await expect.poll(() => page.evaluate(() => (window as any).messageSamples.some((s: any) => s.step === '2' && /Bot.*evoca.*Slot/.test(s.text))), { timeout: 90_000 }).toBe(true);
    const samples = await page.evaluate(() => (window as any).messageSamples) as { phase: string; step: string; text: string; flying: number; at: number }[];
    const intention = samples.find(s => /Bot.*sceglie .* dal Limbo/.test(s.text));
    expect(intention?.step).toBe('1'); expect(intention?.flying).toBe(0);
    const executed = samples.find(s => s.step === '2' && /Bot.*evoca.*Slot/.test(s.text));
    expect(executed?.phase).toBe('movement');
    expect(executed?.text).not.toContain('undefined');
    expect(executed!.at - intention!.at).toBeGreaterThanOrEqual(1400);
    if (width < 851) expect(await page.locator('.opponents').evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
    const limboAfter = await page.locator('.center-area').evaluate(node => node.getBoundingClientRect().top);
    expect(Math.abs(limboAfter - limboTop)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `artifacts/usability/bot-message-${width}.png` });
  });
}

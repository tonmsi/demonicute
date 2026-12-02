import { test, expect, type Page } from '@playwright/test';

async function room(page: Page, botsOnly = false, capacity = 2) {
  await page.goto('/'); await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
  const created = await page.evaluate(async ({ botsOnly, capacity }) => {
    const response = await fetch('/api/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Demonicute-Client': 'web' },
      body: JSON.stringify({ name: 'Presentazione QA', capacity, botsOnly, bots: Array.from({ length: botsOnly ? capacity : capacity - 1 }, () => 'easy'), isPrivate: true, paceMs: 100, maxTurns: 12, presetId: 'technical-fixtures' }) });
    if (!response.ok) throw new Error(await response.text());
    return response.json() as Promise<{ code: string }>;
  }, { botsOnly, capacity });
  await page.locator('[data-page="browse"]').click(); await page.getByLabel('Hai un codice invito?').fill(created.code);
  await page.getByRole('button', { name: 'Entra con codice', exact: true }).click();
  if (!botsOnly) await page.locator('[data-action="ready"]').click();
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('.move-banner')).toBeVisible();
}

test('pesca presentata prima dell’aggiornamento della mano, conferma finale e ritmo persistente', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1800 });
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await room(page);
  await page.getByLabel('Ritmo visivo delle mosse').selectOption('guided');
  await expect(page.locator('[data-action="end-turn"]')).toBeEnabled();
  const initialCards = await page.locator('.self-station .hand > .card').count();
  await page.locator('[data-action="draw"]').click();
  await expect(page.locator('.move-banner')).toHaveAttribute('data-move-phase', 'actor');
  await expect(page.locator('.self-station .hand > .card')).toHaveCount(initialCards);
  await expect(page.locator('[data-action="draw"]')).toBeDisabled();
  await expect(page.locator('.move-banner')).toHaveAttribute('data-move-phase', 'selection');
  await expect(page.locator('[data-move-zone="supply"]')).toHaveClass(/move-origin/);
  await expect(page.locator('.move-banner')).toHaveAttribute('data-message-step', '1');
  await expect(page.locator('.move-copy > strong')).toContainText('pesca 1 carta.');
  await expect(page.locator('.move-banner')).toHaveAttribute('data-move-phase', 'movement');
  await expect(page.locator('.move-banner')).toHaveAttribute('data-message-step', '2');
  await expect(page.locator('.move-copy > strong')).toContainText('pesca 1 carta.');
  await expect(page.locator('.move-description')).toHaveCount(0);
  await expect(page.locator('.move-flight-card')).toHaveCount(1);
  await expect(page.locator('.move-flight-card')).toHaveClass(/move-card-back/);
  await page.screenshot({ path: 'artifacts/moves/draw-desktop.png' });
  await expect(page.locator('.move-banner')).toHaveAttribute('data-move-phase', 'result');
  await expect(page.locator('.self-station .hand > .card')).toHaveCount(initialCards + 1);
  await expect(page.locator('[data-action="end-turn"]')).toBeDisabled();
  await expect(page.locator('[data-action="end-turn"]')).toBeEnabled();
  await page.reload();
  await expect(page.getByLabel('Ritmo visivo delle mosse')).toHaveValue('guided');
  await expect(page.locator('[data-action="end-turn"]')).toBeEnabled();
  await expect(page.locator('.move-flight-card')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('i bot mostrano un solo attore e i quattro passaggi, anche come osservatore con cinque posti', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('demonicute.movePace', 'guided'));
  await room(page, true, 5);
  await expect(page.locator('.move-banner')).toHaveAttribute('data-move-phase', 'actor');
  await expect(page.locator('.move-actor')).toHaveCount(1);
  await expect(page.locator('.move-banner strong')).toContainText('Bot');
  const actor = await page.locator('.move-actor').getAttribute('data-player-id');
  await expect(page.locator('.move-banner')).toHaveAttribute('data-move-phase', 'selection');
  await expect(page.locator('.move-banner')).toHaveAttribute('data-move-phase', 'movement');
  expect(await page.locator('.move-actor').getAttribute('data-player-id')).toBe(actor);
  await page.screenshot({ path: 'artifacts/moves/bots-five-desktop.png', fullPage: true });
  await expect(page.locator('.move-banner')).toHaveAttribute('data-move-phase', 'result');
  await expect(page.locator('.move-flight-card')).toHaveCount(0);
  await page.locator('[data-action="stop"]').click();
  await expect(page.locator('.turn-chip')).toContainText('Test concluso');
});

test('movimento ridotto su mobile conserva le evidenziazioni e termina senza carte volanti', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: 390, height: 844 });
  await room(page);
  await page.getByLabel('Ritmo visivo delle mosse').selectOption('guided');
  await expect(page.locator('[data-action="end-turn"]')).toBeEnabled();
  await page.locator('[data-action="draw"]').click();
  await expect(page.locator('.move-banner')).toHaveAttribute('data-move-phase', 'selection');
  await expect(page.locator('.move-origin')).not.toHaveCount(0);
  await expect(page.locator('.move-banner')).toHaveAttribute('data-move-phase', 'movement');
  await expect(page.locator('.move-flight-card')).toHaveCount(0);
  await page.screenshot({ path: 'artifacts/moves/reduced-mobile.png', fullPage: true });
  await expect(page.locator('[data-action="end-turn"]')).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('un aggiornamento tardivo delle stanze conserva il codice invito e il focus', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/rooms', async route => {
    if (route.request().method() !== 'GET') { await route.continue(); return; }
    await gate;
    await route.fulfill({ json: [{ roomId: 'delayed', code: 'DELAYED', name: 'Aggiornamento tardivo', capacity: 2, occupied: 1 }] });
  });
  await page.goto('/'); await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
  await page.locator('[data-page="browse"]').click();
  const code = page.getByLabel('Hai un codice invito?');
  await code.fill('ABC123');
  release();
  await expect(page.locator('.room-item')).toContainText('Aggiornamento tardivo');
  await expect(code).toHaveValue('ABC123'); await expect(code).toBeFocused();
});

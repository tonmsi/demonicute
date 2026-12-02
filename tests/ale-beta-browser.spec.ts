import { test, expect } from '@playwright/test';

test('Ale_beta can be selected, created and played with the new card faces and familiar', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/'); await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
  await page.getByLabel('Modalità', { exact: true }).selectOption({ label: 'Ale_beta' });
  await expect(page.locator('#home-mode-detail')).toContainText('55 Demoni');
  await page.getByRole('button', { name: 'Crea una partita' }).click();
  await expect(page.locator('#create-form')).toContainText('Ale_beta');
  await page.getByLabel('Posti al tavolo').selectOption('2');
  await page.getByLabel('Bot iniziali').selectOption('1');
  const created = page.waitForRequest(r => r.url().endsWith('/api/rooms') && r.method() === 'POST');
  await page.getByRole('button', { name: 'Crea stanza', exact: true }).click();
  expect((await created).postDataJSON().presetId).toBe('ale-beta');
  await expect(page.locator('.room-code')).toBeVisible();
  await page.locator('[data-action="ready"]').click(); await page.locator('[data-action="start"]').click();
  await expect(page.locator('.game-actions')).toContainText('Ale_beta');
  for (let i=0;i<15;i++) {
    const choice=page.locator('.effect-panel button:enabled').first();
    const draw=page.locator('[data-action="draw"]');
    // Wait for the staged move and the server acknowledgement, then inspect the current prompt.
    await expect.poll(async()=>await draw.isEnabled() || await choice.count()>0).toBe(true);
    if(await draw.isEnabled()) break;
    await choice.click();
  }
  await expect(page.locator('[data-action="draw"]')).toBeEnabled();
  await expect(page.locator('.self-station .ale-companions')).toContainText('Famiglio');
  await expect(page.locator('.limbo .card')).toHaveCount(5);
  const images = page.locator('.limbo img, .ale-companions img');
  await expect.poll(() => images.evaluateAll(nodes => nodes.length >= 7 && nodes.every(n => (n as HTMLImageElement).complete && (n as HTMLImageElement).naturalWidth > 0))).toBe(true);
  expect(await page.locator('.limbo .card').evaluateAll(nodes => nodes.every(n => n.getAttribute('data-definition-id')?.startsWith('ale-')))).toBe(true);
  await page.screenshot({ path: 'artifacts/ale-beta/table-desktop.png', fullPage: true });
  await page.locator('.limbo .card').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('button', { name: /Usa .*3 energia/ })).toBeVisible();
  await page.screenshot({ path: 'artifacts/ale-beta/payment-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  const familiar=page.getByRole('button',{name:/Usa .*3 energia/});
  await familiar.click(); await expect(page.locator('[data-action="toggle-familiar"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('.payment-card').first().click();
  await expect(page.locator('[data-action="confirm-payment"]')).toBeEnabled();
  await page.screenshot({ path: 'artifacts/ale-beta/payment-mobile.png', fullPage: true });
  await page.locator('[data-action="confirm-payment"]').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.self-station .ale-companions')).toContainText('Addormentato');
  expect(errors).toEqual([]);
});

test('Ale_beta catalog exposes all illustrated cards independently of Tom Beta', async ({ page }) => {
  await page.goto('/'); await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
  await page.locator('[data-page="originals"]').first().click();
  await expect(page.locator('.ale-catalog [data-current-tribute]')).toHaveCount(65);
  await expect(page.locator('.ale-catalog')).toContainText('BANNIK');
  await page.locator('[data-current-tribute="ale-sprite-bannik"]').click();
  await expect(page.getByRole('dialog')).toContainText('Prendi un Manufatto dagli scarti e giocalo');
});

import { test, expect, type Page } from '@playwright/test';
import { CARD_DEFINITIONS } from '../src/content/catalog.js';
import { AUTHOR_PLAYTEST_DEMON_IDS, AUTHOR_PLAYTEST_SUPPLY_IDS } from '../src/content/author-playtest.js';

async function home(page: Page) {
  await page.goto('/');
  await expect(page.locator('.profile-name')).not.toHaveText('Ospite');
}

test('tom- no manufatti opens a playable room with 61 Tributes', async ({ page }) => {
  await home(page);
  await page.getByLabel('Modalità', { exact: true }).selectOption({ label: 'tom- no manufatti' });
  await expect(page.locator('#home-mode-detail')).toContainText('61 Tributi e 55 identità Demone');
  await expect(page.locator('#home-mode-preview')).toContainText('tom- no manufatti');
  await page.getByRole('button', { name: 'Crea una partita' }).click();
  await expect(page.locator('#create-form')).toContainText('tom- no manufatti');
  await page.getByLabel('Posti al tavolo').selectOption('2');
  await page.getByLabel('Bot iniziali').selectOption('1');
  await page.getByRole('button', { name: 'Crea stanza', exact: true }).click();
  await expect(page.locator('.room-code')).toBeVisible();
  await page.locator('[data-action="ready"]').click();
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('.decks')).toContainText('Risorse 51');
  await expect(page.locator('[data-challenge-action="challengeBoss"]')).toBeVisible();
});

test('partita normale con Demoni autore, Risorse originali e pagamento in energia', async ({ page, browser }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const guestContext = await browser.newContext();
  const guest = await guestContext.newPage();
  guest.on('pageerror', error => errors.push(error.message));
  try {
    await home(page);
    await expect(page.locator('.notice')).toContainText('60 Demoni estraibili');
    await page.locator('[data-page="create"]').click();
    await expect(page.locator('select[name="presetId"]')).toHaveCount(0);
    await expect(page.locator('#create-form')).not.toContainText(/carte TEST|fixture/i);
    await page.getByLabel('Nome della stanza').fill('Carte autore QA');
    await page.getByLabel('Posti al tavolo').selectOption('2');
    await page.getByLabel('Bot iniziali').selectOption('0');
    await page.getByLabel('Tempo di presentazione').selectOption('1500');
    const requestPromise = page.waitForRequest(request => request.url().endsWith('/api/rooms') && request.method() === 'POST');
    await page.getByRole('button', { name: 'Crea stanza', exact: true }).click();
    expect((await requestPromise).postDataJSON().presetId).toBe('author-playtest');
    await expect(page.locator('.room-code')).toBeVisible();
    const code = (await page.locator('.room-code').textContent())!.trim();
    await home(guest);
    await guest.locator('[data-page="browse"]').click();
    await guest.getByLabel('Hai un codice invito?').fill(code);
    await guest.getByRole('button', { name: 'Entra con codice' }).click();
    await expect(guest.locator('.room-code')).toHaveText(code);
    await page.locator('[data-action="ready"]').click();
    await guest.locator('[data-action="ready"]').click();
    await page.locator('[data-action="start"]').click();
    await expect(page.locator('.limbo .card')).toHaveCount(5);
    await expect(page.locator('.hand .card')).toHaveCount(5);
    await expect(page.locator('[data-action="draw"]')).toBeEnabled();
    for (const participant of [page, guest]) {
      await expect(participant.locator('.fixture-card, .test-tag')).toHaveCount(0);
      await expect(participant.locator('.game-actions > span')).toContainText('Carte dell’autore');
      await expect(participant.locator('.boss-covered')).toContainText('COPERTO');
      await expect(participant.locator('.boss-covered')).not.toContainText(/Quetzalcoatl|Sugaar|Ymir/);
      await expect(participant.locator('.boss-pentagon')).toHaveCount(1);
      await expect(participant.locator('.opponents .hand-hidden')).toHaveCount(1);
      const demonIds = await participant.locator('.limbo .card').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-definition-id')!));
      expect(demonIds.every(id => AUTHOR_PLAYTEST_DEMON_IDS.includes(id))).toBe(true);
      const resourceIds = await participant.locator('.hand .card').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-definition-id')!));
      expect(resourceIds.every(id => AUTHOR_PLAYTEST_SUPPLY_IDS.includes(id))).toBe(true);
      await participant.getByRole('button', { name: /Mostra mano/ }).click();
      await expect(participant.locator('.hand .card-artwork')).toHaveCount(5);
      await expect.poll(() => participant.locator('.hand .card-artwork img').evaluateAll(nodes => nodes.length > 0 && nodes.every(node => (node as HTMLImageElement).complete && (node as HTMLImageElement).naturalWidth > 0))).toBe(true);
      for (const id of resourceIds) {
        const card = participant.locator(`.hand [data-definition-id="${id}"]`).first();
        await expect(card.locator('.card-info')).toBeHidden();
        await expect(card).toHaveAccessibleName(`Ispeziona ${CARD_DEFINITIONS[id].name}`);
      }
      await participant.getByRole('button', { name: /Nascondi mano/ }).click();
    }
    await expect(page.locator('[data-challenge-action="challengeBoss"]')).toHaveCount(1);
    await expect(guest.locator('[data-challenge-action="challengeBoss"]')).toHaveCount(0);
    await page.screenshot({ path: 'artifacts/author-playtest/table.png', fullPage: true });
    let summoned = '';
    let actor = page;
    async function trySummon(participant: Page) {
      const ids = await participant.locator('.limbo .card').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-card')!));
      for (const id of ids) {
        await participant.locator(`.limbo [data-card="${id}"]`).click();
        const dialog = participant.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await expect(dialog.locator('.inspect-copy .eyebrow')).toHaveText('Carta dell’autore');
        await expect(dialog.locator('.provisional-art')).toContainText('Immagine provvisoria');
        const payment = dialog.locator('.payment-builder');
        if (await payment.count()) {
          await expect(payment.locator('.payment-status')).toContainText('Valore non sufficiente');
          await expect(payment.locator('.payment-confirm')).toBeDisabled();
          const cards = payment.locator('.payment-card');
          expect(await cards.count()).toBeGreaterThan(0);
          for (let paymentIndex = 0; paymentIndex < await cards.count(); paymentIndex++) await cards.nth(paymentIndex).click();
          if (await payment.locator('.payment-confirm').isDisabled()) {
            await participant.keyboard.press('Escape');
            continue;
          }
          await expect(payment.locator('.payment-status')).toContainText('Pagamento valido');
          await expect(payment.locator('.payment-confirm')).toBeEnabled();
          await payment.locator('[data-payment-slot="1"]').click();
          await expect(payment.locator('.payment-confirm')).toContainText('Slot 2');
          summoned = (await dialog.locator('.inspect-copy h3').textContent())!;
          await participant.screenshot({ path: 'artifacts/author-playtest/payment.png' });
          await payment.locator('.payment-confirm').click();
          return true;
        }
        await participant.keyboard.press('Escape');
      }
      return false;
    }
    // Use only public controls and real draws; no altered hands, seed or game state.
    for (let turn = 0; turn < 8 && !summoned; turn++) {
      actor = turn % 2 ? guest : page;
      await expect(actor.locator('[data-action="draw"]')).toBeEnabled();
      if (await trySummon(actor)) break;
      await actor.locator('[data-action="draw"]').click();
      await expect(actor.locator('[data-action="draw"]')).toBeEnabled();
      if (await trySummon(actor)) break;
      await actor.locator('[data-action="draw"]').click();
      await expect(actor.locator('[data-action="end-turn"]')).toBeEnabled();
      await actor.locator('[data-action="end-turn"]').click();
    }
    expect(summoned, 'Le pescate reali consentono un’evocazione pagabile').not.toBe('');
    await expect(actor.locator('.history')).toContainText(summoned);
    if (await actor.locator('.effect-panel').count()) {
      await expect((actor === page ? guest : page).locator('.effect-panel')).toHaveCount(0);
      for (let step = 0; step < 4 && await actor.locator('.effect-panel').count(); step++) {
        const choice = actor.locator('.effect-panel [data-command-index]').first();
        await expect(choice).toBeEnabled();
        await choice.click();
      }
      await expect(actor.locator('.effect-panel')).toHaveCount(0);
    }
    await expect(actor.locator('[data-action="end-turn"]')).toBeEnabled();
    await page.setViewportSize({ width: 390, height: 1000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: 'artifacts/author-playtest/mobile.png', fullPage: true });
    await page.locator('[data-action="stop"]').click();
    await expect(page.locator('.turn-chip')).toContainText('Test concluso');
    expect(errors).toEqual([]);
  } finally {
    await guestContext.close();
  }
});

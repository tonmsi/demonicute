import { test, expect } from '@playwright/test';
import { createGame, getView } from '../src/engine/index.js';
import { AUTHOR_PROVISIONAL_BOSSES } from '../src/content/author-bosses.js';
import { bossArena, challengeActionLabel } from '../src/client/challenge-ui.js';
import { readFileSync } from 'node:fs';

test('Boss elemental focus and rotation preview fit desktop and mobile', async ({ page }) => {
  const state = createGame([{ id: 'alice', name: 'Alice', kind: 'human' }, { id: 'bob', name: 'Bob', kind: 'human' }], 42, { preset: 'author-playtest' });
  const game = getView(state, 'alice');
  game.currentPlayerId = 'alice';
  game.players[0].element = 'Acqua';
  game.boss = { ...AUTHOR_PROVISIONAL_BOSSES.find(boss => boss.name === 'Ymir')!, revealed: true };
  await page.goto('/');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const preview = challengeActionLabel({ type: 'challengeShift', cardId: 'preview', mode: 'rotate', steps: 2 }, game);
    await page.setContent(`<style>${readFileSync('src/client/style.css', 'utf8')} body{padding:20px} main{max-width:400px;margin:auto} button{white-space:normal;width:100%;margin-top:16px}</style><main>${bossArena(game, `qa-${width}`)}<button>${preview}</button></main>`);
    await expect(page.locator('.boss-center-value')).toHaveText('8 ★');
    await expect(page.locator('.boss-fixed-pointer')).toHaveAttribute('transform', 'rotate(72 90 90)');
    await expect(page.locator('.boss-orbit image')).toHaveCount(5);
    await expect(page.getByRole('button')).toContainText('8 → 7 ★ di base');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `artifacts/browser/boss-focus-${width}.png` });
  }
  game.boss.orientation = 2;
  await page.locator('main').evaluate((node, html) => { node.innerHTML = html; }, bossArena(game, 'qa-390'));
  await expect(page.locator('.boss-center-value')).toHaveText('7 ★');
  await expect(page.locator('.boss-side-node.selected')).toHaveAttribute('data-boss-side', '4');
});

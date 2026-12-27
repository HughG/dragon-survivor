import { expect, test, type Page } from '@playwright/test';

// Mirrors src/main.ts. Kept as literals so the test fails if the world changes.
const W = 1600;
const H = 1000;
const EGG = { x: 200, y: 220 }; // wood1

const clamp = (v: number, lo: number, hi: number): number =>
  lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));

async function screenPointFor(page: Page, wx: number, wy: number): Promise<{ x: number; y: number }> {
  const box = (await page.locator('#field').boundingBox())!;
  const px = Number(await page.locator('#px').textContent());
  const py = Number(await page.locator('#py').textContent());
  const camX = clamp(px - box.width / 2, 0, W - box.width);
  const camY = clamp(py - box.height / 2, 0, H - box.height);
  return { x: box.x + wx - camX, y: box.y + wy - camY };
}

test('loads without errors, walks, collects, and remembers', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  await page.goto('/');
  await expect(page.locator('#field')).toBeVisible();
  await expect(page.locator('#fracText')).toHaveText('0 of 12');

  // walking: distance grows after a tap away from her
  await page.touchscreen.tap(600, 200);
  await expect
    .poll(async () => Number((await page.locator('#dist').textContent())!.replace(' m', '')))
    .toBeGreaterThan(0);

  // collecting: tap where the egg is on screen, she walks there and picks it up
  const p = await screenPointFor(page, EGG.x, EGG.y);
  await page.touchscreen.tap(p.x, p.y);
  await expect(page.locator('#fracText')).toHaveText('1 of 12', { timeout: 8000 });
  await expect(page.locator('#parity')).toHaveText('odd');

  // persistence
  await page.reload();
  await expect(page.locator('#fracText')).toHaveText('1 of 12');
  await expect(page.locator('#field')).toBeVisible();

  expect(errors).toEqual([]);
});

test('diag screen reports the environment', async ({ page }) => {
  await page.goto('/#diag');
  await expect(page.locator('#diag')).toBeVisible();
  await expect(page.locator('#diagGrid')).toContainText('display-mode');
  await expect(page.locator('#diagGrid')).toContainText('localStorage works');
  await page.screenshot({ path: 'test-results/diag.png' });
});

test('layout keeps clear of the edges (browser chrome safety)', async ({ page }) => {
  await page.goto('/');
  const aside = (await page.locator('aside').boundingBox())!;
  expect(aside.y).toBeGreaterThanOrEqual(0);
  expect(aside.x + aside.width).toBeLessThanOrEqual(1024);
  await page.screenshot({ path: 'test-results/tablet.png' });
});

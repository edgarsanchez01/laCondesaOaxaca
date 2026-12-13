import { expect, test } from '@playwright/test';

const routes = [
  { path: '/', lang: 'en', alternate: '/es/' },
  { path: '/es/', lang: 'es', alternate: '/' },
  { path: '/menu/', lang: 'en', alternate: '/es/menu/' },
  { path: '/es/menu/', lang: 'es', alternate: '/menu/' },
];

test('both locales have a complete menu without horizontal page overflow', async ({ page }, testInfo) => {
  const widths = testInfo.project.name === 'chromium-mobile' ? [320, 390] : [1366];
  for (const width of widths) {
    await page.setViewportSize({ width, height: width === 320 ? 760 : width === 390 ? 844 : 768 });
    for (const route of routes) {
      expect((await page.goto(route.path))?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', route.lang);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
      await expect(page.locator('.language-link')).toHaveAttribute('href', route.alternate);
      await expect(page.locator('.menu-categories [data-menu-item]')).toHaveCount(18);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.evaluate(() => document.fonts.ready);
      const category = page.getByRole('navigation', { name: route.lang === 'es' ? 'Categorías del menú' : 'Menu categories' });
      const bounds = await category.boundingBox();
      expect(bounds?.y).toBeLessThan(page.viewportSize()!.height);
      if (route.path === '/' || route.path === '/es/') {
        await expect(page.locator('.hero img')).toBeInViewport();
        await expect(page.locator('.hero .action')).toBeInViewport();
      }
    }
  }
});

test('searches the whole catalog across languages and restores it on clear or category jump', async ({ page }) => {
  await page.goto('/es/menu/');
  const search = page.getByRole('searchbox', { name: 'Buscar en el menú' });
  const results = page.locator('.menu-categories [data-menu-item]:visible');
  await search.fill('   MaIZ  ');
  await expect(results).toHaveCount(1);
  await expect(results.first()).toContainText('Memelas');
  await search.fill('BLACK mole');
  await expect(results).toHaveCount(1);
  await expect(results.first()).toContainText('Mole negro');
  await search.fill('zzzzz');
  await expect(results).toHaveCount(0);
  await expect(page.locator('[data-search-status]')).toContainText('No encontramos platillos');
  await page.getByRole('button', { name: 'Borrar búsqueda' }).click();
  await expect(search).toBeFocused();
  await expect(results).toHaveCount(18);

  await search.fill('memelas');
  await page.getByRole('link', { name: 'Bebidas', exact: true }).click();
  await expect(page).toHaveURL(/#drinks$/);
  await expect(search).toHaveValue('');
  await expect(results).toHaveCount(18);
  await expect(page.locator('#drinks')).toBeFocused();
  await expect(page.getByRole('link', { name: 'Bebidas', exact: true })).toHaveAttribute('aria-current', 'location');
});

test('detail is modal, restores focus and distinguishes sample from unknown prices', async ({ page }, testInfo) => {
  await page.goto('/');
  const trigger = page.locator('.featured-section').getByRole('button', { name: 'View details: Traditional Tlayuda' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Traditional Tlayuda' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('$21.99');
  await expect(dialog).toContainText('Sample price');
  await expect(dialog.getByRole('img')).toBeVisible();
  const close = dialog.getByRole('button', { name: 'Close details' });
  await expect(close).toBeFocused();
  expect(await page.locator('html').evaluate((element) => getComputedStyle(element).overflow)).toBe('hidden');
  if (testInfo.project.name === 'chromium-mobile') {
    const bounds = await dialog.boundingBox();
    expect(bounds!.y + bounds!.height).toBeCloseTo(await page.evaluate(() => innerHeight), 0);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await page.locator('html').evaluate((element) => getComputedStyle(element).overflow)).not.toBe('hidden');

  const taco = page.locator('[data-menu-item="taco"]');
  await expect(taco.getByRole('button', { name: /add to cart/i })).toHaveCount(0);
  await taco.getByRole('button', { name: 'View details: Taco', exact: true }).click();
  const unpriced = page.getByRole('dialog', { name: 'Taco', exact: true });
  await expect(unpriced).toContainText('Price to be confirmed');
  await expect(unpriced.getByRole('img')).toHaveCount(0);
  await expect(unpriced.getByRole('button', { name: /add/i })).toHaveCount(0);
  await unpriced.getByRole('button', { name: 'Close details' }).click();
  await expect(unpriced).toBeHidden();
});

test('the catalog and category links work without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto('/menu/');
    await expect(page.locator('.menu-categories [data-menu-item]:visible')).toHaveCount(18);
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /view details/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /add to cart/i })).toHaveCount(0);
    await page.getByRole('link', { name: 'Drinks', exact: true }).click();
    await expect(page).toHaveURL(/#drinks$/);
    await expect(page.getByRole('heading', { name: 'Horchata with Ice Cream' })).toBeVisible();
  } finally {
    await page.close();
  }
});

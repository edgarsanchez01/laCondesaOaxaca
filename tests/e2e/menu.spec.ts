import { expect, test, type Page } from '@playwright/test';

const routes = [
  { path: '/', lang: 'en', alternate: '/es/' },
  { path: '/es/', lang: 'es', alternate: '/' },
  { path: '/menu/', lang: 'en', alternate: '/es/menu/' },
  { path: '/es/menu/', lang: 'es', alternate: '/menu/' },
];

for (const locale of [
  { home: '/', menu: '/menu/', alternate: '/es/menu/', nav: 'Main navigation', links: ['Menu', 'About', 'Visit'], language: 'Español', code: 'ES' },
  { home: '/es/', menu: '/es/menu/', alternate: '/menu/', nav: 'Navegación principal', links: ['Menú', 'Nosotros', 'Visítanos'], language: 'English', code: 'EN' },
]) {
  test(`B5 header layout and navigation at required widths: ${locale.nav}`, async ({ page }, testInfo) => {
    const widths = testInfo.project.name === 'chromium-mobile' ? [320, 390] : [1366];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 768 });
      await page.goto(locale.menu);
      const header = page.getByRole('banner');
      const toggle = header.getByRole('button', { name: locale.nav });
      const language = header.getByRole('link', { name: locale.language });
      const nav = header.locator('nav');
      const logo = header.getByRole('link', { name: 'La Condesa de Oaxaca' });
      await expect(logo).toHaveAttribute('href', locale.home);
      await expect(language).toHaveAttribute('href', locale.alternate);

      if (width === 1366) {
        await expect(toggle).toBeHidden();
        await expect(language).toHaveText(locale.language);
        await expect(nav).toBeVisible();
        for (const name of locale.links) await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
        continue;
      }

      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(nav).toBeHidden();
      await expect(language).toHaveText(locale.code);
      const closed = (await header.boundingBox())!;
      const logoBox = (await logo.boundingBox())!;
      const languageBox = (await language.boundingBox())!;
      const toggleBox = (await toggle.boundingBox())!;
      expect(closed.height).toBeLessThan(70);
      expect(logoBox.x + logoBox.width).toBeLessThan(languageBox.x);
      expect(languageBox.x + languageBox.width).toBeLessThanOrEqual(toggleBox.x);
      expect(languageBox.y).toBeCloseTo(logoBox.y);
      expect(toggleBox.y).toBeCloseTo(logoBox.y);
      expect(toggleBox.x + toggleBox.width).toBeLessThanOrEqual(width);
      expect(toggleBox.width).toBeGreaterThanOrEqual(44);
      expect(toggleBox.height).toBeGreaterThanOrEqual(44);

      await toggle.focus();
      await page.keyboard.press('Enter');
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(await toggle.getAttribute('aria-controls')).toBe(await nav.getAttribute('id'));
      expect((await nav.boundingBox())!.y).toBeGreaterThanOrEqual(closed.height - 1);
      for (const name of locale.links) {
        const link = nav.getByRole('link', { name, exact: true });
        await expect(link).toBeVisible();
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      await page.keyboard.press('Tab');
      await expect(nav.getByRole('link', { name: locale.links[0], exact: true })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(toggle).toBeFocused();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(nav).toBeHidden();

      await language.click();
      await expect(page).toHaveURL(locale.alternate);
      await page.goto(locale.home);
      await toggle.click();
      await nav.getByRole('link', { name: locale.links[1], exact: true }).click();
      await expect(page).toHaveURL(`${locale.home}#about`);
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(nav).toBeHidden();
      await expect(page.locator('#about')).toBeFocused();
    }
  });
}

async function openMobileNavigation(page: Page) {
  const toggle = page.getByRole('banner').getByRole('button');
  if (await toggle.isVisible()) await toggle.click();
}

test('B5 landing leads to the menu', async ({ page }) => {
  for (const { path, lang } of routes.filter(({ path }) => !path.includes('menu'))) {
    const en = lang === 'en';
    await page.goto(path);
    const explore = page.getByRole('link', { name: en ? 'Explore our menu' : 'Explora nuestro menú' });
    await expect(explore).toBeInViewport();
    await explore.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#menu')).toBeFocused();
    await expect(page.getByRole('navigation', { name: en ? 'Menu categories' : 'Categorías del menú' })).toBeInViewport();
  }
});

test('B5 About and Visit show credited photography and contact actions', async ({ page }, testInfo) => {
  const widths = testInfo.project.name === 'chromium-mobile' ? [320, 390] : [1366];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 768 });
    for (const { path, lang } of routes.filter(({ path }) => !path.includes('menu'))) {
      const en = lang === 'en';
      await page.goto(path);
      await openMobileNavigation(page);
      await page.getByRole('banner').getByRole('link', { name: en ? 'About' : 'Nosotros', exact: true }).click();
      await expect(page.locator('#about')).toBeFocused();
      const about = page.locator('section[aria-labelledby="about"]');
      const photo = about.getByRole('img', { name: en ? /Oaxacan black mole/ : /Mole negro oaxaqueño/ });
      await expect(photo).toBeVisible();
      await expect(about.locator('figcaption')).toContainText(en ? 'Illustrative photo' : 'Foto ilustrativa');
      await expect(about.getByRole('link', { name: /ProtoplasmaKid/ }))
        .toHaveAttribute('href', /commons\.wikimedia\.org/);
      await expect(about.getByRole('link', { name: 'CC BY-SA 4.0' }))
        .toHaveAttribute('href', 'https://creativecommons.org/licenses/by-sa/4.0/');
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const photoBox = (await photo.boundingBox())!;
      const titleBox = (await about.getByRole('heading').boundingBox())!;
      if (width === 1366) expect(photoBox.x).toBeGreaterThan(titleBox.x + titleBox.width);
      else expect(photoBox.y).toBeGreaterThan(titleBox.y + titleBox.height);

      await openMobileNavigation(page);
      await page.getByRole('banner').getByRole('link', { name: en ? 'Visit' : 'Visítanos', exact: true }).click();
      await expect(page.locator('#visit')).toBeFocused();
      const visit = page.locator('section[aria-labelledby="visit"]');
      await expect(visit.locator('address')).toContainText('146 W 10th St, Ste B');
      await expect(visit.locator('address')).toContainText('(562) 726-1174');
      const directions = visit.getByRole('link', { name: en ? 'Get directions' : 'Cómo llegar', exact: true });
      const call = visit.getByRole('link', { name: en ? 'Call' : 'Llamar', exact: true });
      await expect(directions).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\/\?/);
      await expect(call).toHaveAttribute('href', 'tel:+15627261174');
      for (const action of [directions, call]) {
        await expect(action).toBeVisible();
        expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    }
  }
});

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
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await expect(page.locator('form, select, input:not([type="search"]), a[href*="wa.me"], a[href*="checkout"]')).toHaveCount(0);
      await expect(page.getByRole('button', { name: /carrito|cart|agregar|^add\b|quantity|cantidad/i })).toHaveCount(0);
      await expect(page.locator('.credit a[href^="https://creativecommons.org/licenses/by-sa/"]')).toHaveCount(2);
      await expect(page.locator('.site-footer')).toContainText(route.lang === 'en' ? 'Unofficial commercial demo' : 'Demo comercial no oficial');
      const tlayuda = page.locator('.menu-categories [data-menu-item="traditional-tlayuda"]');
      await expect(tlayuda).toContainText('$21.99');
      await expect(tlayuda).toContainText(route.lang === 'en' ? 'Sample price' : 'Precio de muestra');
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

test('B5 Visit map is lazy, localized and placed after contact on mobile', async ({ page }, testInfo) => {
  const mobile = testInfo.project.name === 'chromium-mobile';
  await page.route('https://www.google.com/maps?**', (route) => route.abort());
  for (const width of mobile ? [320, 390] : [1366]) {
    await page.setViewportSize({ width, height: 768 });
    for (const [path, lang, title] of [
      ['/', 'en', 'Google Maps: La Condesa de Oaxaca Restaurant location'],
      ['/es/', 'es', 'Google Maps: ubicación de La Condesa de Oaxaca Restaurant'],
    ]) {
      await page.goto(path);
      const visit = page.locator('section[aria-labelledby="visit"]');
      const frame = visit.getByTitle(title);
      await expect(frame).toHaveAttribute('loading', 'lazy');
      const bounds = (await visit.locator('address').boundingBox())!;
      const map = (await frame.boundingBox())!;
      if (mobile) expect(map.y).toBeGreaterThan(bounds.y + bounds.height);
      else expect(map.x).toBeGreaterThan(bounds.x + bounds.width);
      expect(map.x + map.width).toBeLessThanOrEqual(width);

      const url = new URL((await frame.getAttribute('src'))!);
      expect(url.origin + url.pathname).toBe('https://www.google.com/maps');
      expect(url.searchParams.get('output')).toBe('embed');
      expect(url.searchParams.get('hl')).toBe(lang);
      expect(url.searchParams.get('q')).toBe('La Condesa de Oaxaca Restaurant, 146 W 10th St, Ste B, Long Beach, CA 90813');
    }
  }
});

test('B5 footer links to the correct locale and lists only verified social profiles', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: testInfo.project.name === 'chromium-mobile' ? 320 : 1366, height: 768 });
  for (const { path, lang } of routes) {
    await page.goto(path);
    const footer = page.getByRole('contentinfo');
    const en = lang === 'en';
    const home = en ? '/' : '/es/';
    const nav = footer.getByRole('navigation', { name: en ? 'Explore' : 'Explora' });
    await expect(footer.getByRole('heading', { name: 'La Condesa de Oaxaca', exact: true })).toBeVisible();
    await expect(nav.getByRole('link', { name: en ? 'Menu' : 'Menú', exact: true })).toHaveAttribute('href', `${home}menu/`);
    await expect(nav.getByRole('link', { name: en ? 'About' : 'Nosotros' })).toHaveAttribute('href', `${home}#about`);
    await expect(nav.getByRole('link', { name: en ? 'Visit' : 'Visítanos' })).toHaveAttribute('href', `${home}#visit`);
    await expect(footer.locator('address')).toContainText('146 W 10th St, Ste B');
    await expect(footer.locator('address a')).toHaveAttribute('href', 'tel:+15627261174');
    await expect(footer.getByRole('link', { name: 'Instagram', exact: true }))
      .toHaveAttribute('href', 'https://www.instagram.com/condesaoaxaca/');
    await expect(footer.getByRole('link', { name: 'Facebook', exact: true })).toHaveCount(0);
    await expect(footer.getByRole('link', { name: /^CC BY-SA/ })).toHaveCount(2);
    await expect(footer).toContainText(en ? 'Unofficial commercial demo' : 'Demo comercial no oficial');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
  }
});

test('B5 header links lead to the equivalent surface and landing sections', async ({ page }) => {
  await page.goto('/menu/');
  const header = page.getByRole('banner');
  await header.getByRole('link', { name: 'Español' }).click();
  await expect(page).toHaveURL('/es/menu/');
  await openMobileNavigation(page);
  await header.getByRole('link', { name: 'Nosotros', exact: true }).click();
  await expect(page).toHaveURL('/es/#about');
  await header.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL('/');
  await openMobileNavigation(page);
  await header.getByRole('link', { name: 'Menu', exact: true }).click();
  await expect(page).toHaveURL('/menu/');
  await openMobileNavigation(page);
  await header.getByRole('link', { name: 'Visit', exact: true }).click();
  await expect(page).toHaveURL('/#visit');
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
  await expect(dialog.getByRole('button')).toHaveCount(1);
  await expect(dialog.locator('input, select, form')).toHaveCount(0);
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
  await taco.getByRole('button', { name: 'View details: Taco', exact: true }).click();
  const unpriced = page.getByRole('dialog', { name: 'Taco', exact: true });
  await expect(unpriced).toContainText('Price to be confirmed');
  await expect(unpriced.getByRole('img')).toHaveCount(0);
  await unpriced.getByRole('button', { name: 'Close details' }).click();
  await expect(unpriced).toBeHidden();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('B5 header keeps links available without JavaScript', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto('/es/menu/');
    const header = page.getByRole('banner');
    await expect(header.getByRole('button')).toHaveCount(0);
    await expect(header.getByRole('link', { name: 'Menú', exact: true })).toBeVisible();
    await expect(header.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/menu/');
    await header.getByRole('link', { name: 'Visítanos', exact: true }).click();
    await expect(page).toHaveURL('/es/#visit');
  });

  test('the catalog and category links work on all routes', async ({ page }) => {
    for (const { path, lang } of routes) {
      await page.goto(path);
      await expect(page.locator('.menu-categories [data-menu-item]:visible')).toHaveCount(18);
      await expect(page.getByRole('searchbox')).toHaveCount(0);
      await expect(page.locator('[data-product-trigger]:visible')).toHaveCount(0);
      await page.getByRole('link', { name: lang === 'en' ? 'Drinks' : 'Bebidas', exact: true }).click();
      await expect(page).toHaveURL(/#drinks$/);
      await expect(page.locator('#drinks')).toBeFocused();
      await expect(page.locator('#drinks [data-menu-item]').first()).toBeInViewport();
    }
  });
});

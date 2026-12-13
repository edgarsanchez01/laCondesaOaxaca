import { expect, test, type Page } from '@playwright/test';

const routes = [
  { path: '/', lang: 'en', alternate: '/es/' },
  { path: '/es/', lang: 'es', alternate: '/' },
];

for (const locale of [
  { home: '/', nav: 'Main navigation', links: ['Home', 'Menu', 'About', 'Visit'], language: 'Español' },
  { home: '/es/', nav: 'Navegación principal', links: ['Inicio', 'Menú', 'Nosotros', 'Visítanos'], language: 'English' },
]) {
  test(`header layout and navigation at required widths: ${locale.nav}`, async ({ page }, testInfo) => {
    const mobile = testInfo.project.name === 'chromium-mobile';
    const widths = mobile ? [320, 390] : [1366, 1920];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 768 });
      await page.goto(locale.home);
      const header = page.getByRole('banner');
      const toggle = header.getByRole('button', { name: locale.nav });
      const language = header.getByRole('link', { name: locale.language });
      const nav = header.locator('nav');
      const logo = header.getByRole('link', { name: 'La Condesa de Oaxaca' });
      await expect(logo).toHaveAttribute('href', locale.home);
      await expect(language).toHaveText(locale.language);
      await expect(language).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(language).toHaveCSS('border-top-width', '0px');
      await expect(language.locator('svg[aria-hidden="true"]')).toHaveCount(1);

      if (!mobile) {
        await expect(toggle).toBeHidden();
        await expect(nav).toBeVisible();
        for (const name of locale.links) await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
        continue;
      }

      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(nav).toBeHidden();
      const closed = (await header.boundingBox())!;
      const logoBox = (await logo.boundingBox())!;
      const languageBox = (await language.boundingBox())!;
      const switchBox = (await header.locator('.language-switch').boundingBox())!;
      const toggleBox = (await toggle.boundingBox())!;
      expect(closed.height).toBeLessThan(70);
      expect(logoBox.x + logoBox.width).toBeLessThan(switchBox.x);
      expect(switchBox.x + switchBox.width).toBeLessThanOrEqual(toggleBox.x);
      expect(languageBox.y + languageBox.height / 2).toBeCloseTo(logoBox.y + logoBox.height / 2, 0);
      expect(languageBox.width).toBeGreaterThanOrEqual(44);
      expect(languageBox.height).toBeGreaterThanOrEqual(44);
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

      await toggle.click();
      await nav.getByRole('link', { name: locale.links[2], exact: true }).click();
      await expect(page).toHaveURL(`${locale.home}#about`);
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(nav).toBeHidden();
      await expect(page.locator('#about')).toBeFocused();
    }
  });
}

async function openMobileNavigation(page: Page) {
  const toggle = page.locator('.mobile-menu-toggle');
  if (await toggle.isVisible()) await toggle.click();
}

test('hero leads to the single full catalog on the same page', async ({ page }) => {
  for (const { path, lang } of routes.filter(({ path }) => !path.includes('menu'))) {
    const en = lang === 'en';
    await page.goto(path);
    const explore = page.getByRole('link', { name: en ? 'Explore the menu' : 'Explora el menú' });
    await expect(explore).toBeInViewport();
    await expect(page.getByRole('searchbox')).toHaveCount(1);
    await expect(page.locator('[data-menu-item]')).toHaveCount(18);
    await expect(page.locator('.hero').getByRole('link')).toHaveCount(1);
    await explore.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`${path}#menu`);
    await expect(page.locator('#menu')).toBeFocused();
    await expect(page.getByRole('navigation', { name: en ? 'Menu categories' : 'Categorías del menú' })).toBeInViewport();
  }
});

test('About and Visit show credited photography and contact actions', async ({ page }, testInfo) => {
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
      if (width === 1366) expect(photoBox.x).toBeGreaterThan(titleBox.x);
      else expect(photoBox.y).toBeGreaterThan(titleBox.y + titleBox.height);

      await openMobileNavigation(page);
      await page.getByRole('banner').getByRole('link', { name: en ? 'Visit' : 'Visítanos', exact: true }).click();
      await expect(page.locator('#visit')).toBeFocused();
      const visit = page.locator('section[aria-labelledby="visit"]');
      await expect(visit.locator('address')).toContainText('146 W 10th St, Ste B');
      await expect(visit.locator('address')).toContainText('(562) 726-1174');
      const directions = visit.getByRole('link', { name: en ? 'Get directions' : 'Cómo llegar', exact: true });
      const call = visit.getByRole('link', { name: en ? /^Call:/ : /^Llamar:/ });
      await expect(directions).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\/\?/);
      await expect(call).toHaveAttribute('href', 'tel:+15627261174');
      for (const action of [directions, call]) {
        await expect(action).toBeVisible();
        expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    }
  }
});

test('both localized home pages fit the viewport and present the full catalog', async ({ page }, testInfo) => {
  const mobile = testInfo.project.name === 'chromium-mobile';
  const widths = mobile ? [320, 390] : [1366, 1920];
  for (const width of widths) {
    await page.setViewportSize({ width, height: width === 320 ? 760 : width === 390 ? 844 : 768 });
    for (const route of routes) {
      expect((await page.goto(route.path))?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', route.lang);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
      await expect(page.getByRole('banner').getByRole('link', { name: /^(Español|English)$/ })).toHaveAttribute('href', route.alternate);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      if (!mobile) {
        const shells = await page.locator('.header-inner, .hero-inner, .menu-categories, .about-inner, .visit-inner, .footer-inner')
          .evaluateAll((elements) => elements.map((element) => ({ x: element.getBoundingClientRect().x, width: element.getBoundingClientRect().width })));
        expect(shells).toHaveLength(6);
        expect(shells[0].width).toBeGreaterThanOrEqual(width === 1366 ? 1250 : 1280);
        expect(shells[0].width).toBeLessThanOrEqual(1440);
        for (const shell of shells) {
          expect(shell.x).toBeCloseTo(shells[0].x, 0);
          expect(shell.width).toBeCloseTo(shells[0].width, 0);
        }
      }
      await expect(page.locator('form, select, input:not([type="search"]), a[href*="wa.me"], a[href*="checkout"]')).toHaveCount(0);
      await expect(page.getByRole('button', { name: /carrito|cart|agregar|^add\b|quantity|cantidad/i })).toHaveCount(0);
      await expect(page.locator('.credit a[href^="https://creativecommons.org/licenses/by-sa/"]')).toHaveCount(2);
      await expect(page.locator('.site-footer')).toContainText(route.lang === 'en' ? 'Unofficial commercial demo' : 'Demo comercial no oficial');
      await expect(page.locator('.hero img')).toBeInViewport();
      await expect(page.locator('.hero .action').first()).toBeInViewport();

      await expect(page.locator('[data-menu-item]')).toHaveCount(18);
      await expect(page.locator('.category-nav a')).toHaveCount(5);
      await expect(page.locator('[data-category] > h3')).toHaveText(route.lang === 'en'
        ? ['Oaxacan Specialties', 'Antojitos', 'Tacos, Tortas & Burritos', 'Breakfast & Soups', 'Drinks']
        : ['Especialidades oaxaqueñas', 'Antojitos', 'Tacos, tortas y burritos', 'Desayuno y caldos', 'Bebidas']);
      const tlayuda = page.locator('.menu-categories [data-menu-item="traditional-tlayuda"]');
      await expect(tlayuda).toContainText('$21.99');
      await expect(tlayuda).toContainText(route.lang === 'en' ? 'Sample price' : 'Precio de muestra');
      await tlayuda.scrollIntoViewIfNeeded();
      const box = (await tlayuda.boundingBox())!;
      const next = (await page.locator('[data-menu-item="mole-negro"]').boundingBox())!;
      if (!mobile) expect(next.x).toBeGreaterThan(box.x);
      else expect(next.y).toBeGreaterThan(box.y);
    }
  }
});

test('Visit map is lazy, localized and placed after contact on mobile', async ({ page }, testInfo) => {
  const mobile = testInfo.project.name === 'chromium-mobile';
  await page.route('https://www.google.com/maps?**', (route) => route.abort());
  for (const width of mobile ? [320, 390] : [1366, 1920]) {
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
      const contact = (await visit.locator('.visit-contact').boundingBox())!;
      if (mobile) {
        expect(map.y).toBeGreaterThan(bounds.y + bounds.height);
        expect(map.width).toBeCloseTo(contact.width, 0);
      } else {
        expect(map.x).toBeGreaterThan(bounds.x + bounds.width);
        expect(map.width).toBeGreaterThan(contact.width);
      }
      expect(map.x + map.width).toBeLessThanOrEqual(width);

      const url = new URL((await frame.getAttribute('src'))!);
      expect(url.origin + url.pathname).toBe('https://www.google.com/maps');
      expect(url.searchParams.get('output')).toBe('embed');
      expect(url.searchParams.get('hl')).toBe(lang);
      expect(url.searchParams.get('q')).toBe('La Condesa de Oaxaca Restaurant, 146 W 10th St, Ste B, Long Beach, CA 90813');
    }
  }
});

test('footer links to the correct locale and lists only verified social profiles', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: testInfo.project.name === 'chromium-mobile' ? 320 : 1366, height: 768 });
  for (const { path, lang } of routes) {
    await page.goto(path);
    const footer = page.getByRole('contentinfo');
    const en = lang === 'en';
    const home = en ? '/' : '/es/';
    const nav = footer.getByRole('navigation', { name: en ? 'Explore' : 'Explora' });
    await expect(footer.getByRole('link', { name: 'La Condesa de Oaxaca', exact: true })).toHaveAttribute('href', home);
    await expect(nav.getByRole('link', { name: en ? 'Menu' : 'Menú', exact: true })).toHaveAttribute('href', '#menu');
    await expect(nav.getByRole('link', { name: en ? 'About' : 'Nosotros' })).toHaveAttribute('href', '#about');
    await expect(nav.getByRole('link', { name: en ? 'Visit' : 'Visítanos' })).toHaveAttribute('href', '#visit');
    await expect(footer.locator('a[href^="tel:"]')).toHaveAttribute('href', 'tel:+15627261174');
    await expect(footer.getByRole('link', { name: 'Instagram', exact: true }))
      .toHaveAttribute('href', 'https://www.instagram.com/condesaoaxaca/');
    await expect(footer.getByRole('link', { name: 'Facebook', exact: true })).toHaveCount(0);
    await expect(footer.getByRole('link', { name: /^CC BY-SA/ })).toHaveCount(2);
    await expect(footer).toContainText(en ? 'Unofficial commercial demo' : 'Demo comercial no oficial');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
  }
});

test('language link stays on Home after scrolling back from a menu anchor', async ({ page }) => {
  for (const { path, alternate, lang } of routes) {
    await page.goto(`${path}#menu`);
    const link = page.getByRole('banner').locator('.language-switch a:visible');
    await page.evaluate(() => scrollTo(0, 0));
    await expect(page.locator('.site-nav [aria-current="location"]')).toHaveAttribute('href', path);
    await link.click();
    await expect(page).toHaveURL(alternate);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await expect(page.getByRole('banner').getByRole('link', { name: lang === 'en' ? 'English' : 'Español', exact: true })).toBeVisible();
  }
});

test('language link restores the reading position in the visible section', async ({ page }) => {
  await page.route('https://www.google.com/maps?**', (route) => route.abort());
  const menuProgress = (page: Page) => page.locator('.menu-catalog').evaluate((section) => {
    const { top, height } = section.getBoundingClientRect();
    return (innerHeight * 0.45 - top) / height;
  });

  for (const { path, alternate } of routes) {
    await page.goto(`${path}#antojitos`);
    await page.locator('.menu-catalog').evaluate((section) => {
      const { top, height } = section.getBoundingClientRect();
      scrollBy(0, top + height * 0.62 - innerHeight * 0.45);
    });
    const progress = await menuProgress(page);
    await expect(page.locator('.site-nav [aria-current="location"]')).toHaveAttribute('href', '#menu');
    const link = page.getByRole('banner').locator('.language-switch a:visible');
    // Keyboard activation without moving the reading viewport to the non-sticky header.
    await link.evaluate((element) => (element as HTMLAnchorElement).focus({ preventScroll: true }));
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`${alternate}#menu`);
    await expect.poll(async () => Math.abs((await menuProgress(page)) - progress)).toBeLessThan(0.025);
  }
});

test('header indicator follows scrolling even after a menu click', async ({ page }) => {
  const nav = page.locator('.site-nav');
  const active = nav.locator('[aria-current="location"]');
  const indicator = (href: string) => nav.locator(`[href="${href}"]`).evaluate((link) =>
    getComputedStyle(link, '::after').opacity);

  for (const { path } of routes) {
    await page.goto(path);
    await openMobileNavigation(page);
    await nav.locator('[href="#menu"]').click();
    await expect(page).toHaveURL(`${path}#menu`);
    await expect(active).toHaveAttribute('href', '#menu');

    await page.evaluate(() => scrollTo(0, 0));
    await expect(active).toHaveAttribute('href', path);
    await expect.poll(() => indicator(path)).toBe('1');
    await expect.poll(() => indicator('#menu')).toBe('0');

    await page.locator('#about').evaluate((heading) => scrollBy(0, heading.getBoundingClientRect().top - innerHeight * 0.35));
    await expect(active).toHaveAttribute('href', '#about');
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(active).toHaveAttribute('href', '#visit');
    await expect(page).toHaveURL(`${path}#menu`);
  }
});

test('menu heading keeps a compact keyboard focus outline without showing it after a pointer click', async ({ page }) => {
  await page.goto('/');
  const heading = page.locator('#menu');
  const explore = page.getByRole('link', { name: 'Explore the menu' });
  await explore.click();
  await expect(heading).toBeFocused();
  await expect(heading).toHaveCSS('outline-style', 'none');
  await page.goto('/');
  await explore.press('Enter');
  await expect(heading).toBeFocused();
  await expect(heading).toHaveCSS('outline-style', 'solid');
  expect(await heading.evaluate((element) => element.clientWidth < element.parentElement!.clientWidth)).toBe(true);
});

test('searches across languages and keeps matches in their categories', async ({ page }) => {
  await page.goto('/es/#menu');
  const search = page.getByRole('searchbox', { name: 'Buscar en el menú' });
  const results = page.locator('.menu-categories [data-menu-item]:visible');
  const headings = page.locator('[data-category]:visible > h3');
  await search.fill('   MaIZ  ');
  await expect(results).toHaveCount(1);
  await expect(results.first()).toContainText('Memelas');
  await expect(headings).toHaveText(['Antojitos']);
  await expect(page.locator('.category-nav').getByRole('link')).toHaveText(['Antojitos']);
  await search.fill('BLACK mole');
  await expect(results).toHaveCount(1);
  await expect(results.first()).toContainText('Mole negro');
  await expect(headings).toHaveText(['Especialidades oaxaqueñas']);
  await search.fill('mole');
  await expect(results).toHaveCount(4);
  await expect(headings).toHaveText(['Especialidades oaxaqueñas', 'Antojitos']);
  await page.getByRole('link', { name: 'Antojitos', exact: true }).click();
  await expect(page).toHaveURL('/es/#antojitos');
  await expect(search).toHaveValue('mole');
  await expect(results).toHaveCount(4);
  await search.fill('zzzzz');
  await expect(results).toHaveCount(0);
  await expect(headings).toHaveCount(0);
  await expect(page.locator('[data-search-status]')).toContainText('No encontramos platillos');
  await page.getByRole('button', { name: 'Borrar búsqueda' }).click();
  await expect(search).toBeFocused();
  await expect(results).toHaveCount(18);
  await expect(headings).toHaveCount(5);
});

test('category anchors keep the full catalog and the navigation sticks only inside it', async ({ page }) => {
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 540 });
  await page.goto('/es/#menu');
  const nav = page.getByRole('navigation', { name: 'Categorías del menú' });
  await nav.getByRole('link', { name: 'Antojitos', exact: true }).click();
  await expect(page).toHaveURL('/es/#antojitos');
  const target = page.locator('#antojitos');
  await expect(target).toBeFocused();
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(18);
  const distanceFromTop = () => nav.evaluate((element) => element.getBoundingClientRect().top);
  await expect.poll(distanceFromTop).toBeCloseTo(0, 0);
  expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual((await nav.boundingBox())!.height);
  await page.locator('#about').evaluate((element) => element.scrollIntoView());
  await expect.poll(async () => (await nav.boundingBox())!.y + (await nav.boundingBox())!.height).toBeLessThanOrEqual(0);
});

test('detail restores focus and distinguishes keyboard from pointer dismissal', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#menu');
  const trigger = page.getByRole('button', { name: 'View details: Traditional Tlayuda' });
  const tlayuda = page.locator('[data-menu-item="traditional-tlayuda"]');
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  const readingPosition = await page.evaluate(() => scrollY);
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Traditional Tlayuda' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('$21.99');
  await expect(dialog).toContainText('Sample price');
  await expect(dialog.getByRole('img')).toBeVisible();
  const close = dialog.getByRole('button', { name: 'Close details' });
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS('outline-style', 'solid');
  await expect(close).toHaveCSS('border-top-width', '0px');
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
  await expect(tlayuda).toHaveCSS('outline-style', 'solid');
  expect(await page.evaluate(() => scrollY)).toBe(readingPosition);
  expect(await page.locator('html').evaluate((element) => getComputedStyle(element).overflow)).not.toBe('hidden');

  await expect(tlayuda.getByRole('button')).toHaveCount(1);
  const thumbnail = tlayuda.getByRole('img');
  await thumbnail.scrollIntoViewIfNeeded();
  const photo = (await thumbnail.boundingBox())!;
  const x = photo.x + photo.width / 2;
  const y = photo.y + photo.height / 2;
  const pointerReadingPosition = await page.evaluate(() => scrollY);
  if (testInfo.project.name === 'chromium-mobile') await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
  await expect(dialog).toBeVisible();
  if (testInfo.project.name === 'chromium-mobile') await close.tap();
  else await close.click();
  await expect(trigger).toBeFocused();
  await expect(tlayuda).toHaveCSS('outline-style', 'none');
  expect(await page.evaluate(() => scrollY)).toBe(pointerReadingPosition);
  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(tlayuda).toHaveCSS('outline-style', 'solid');
});

test('detail layouts expose useful content in both languages', async ({ page }, testInfo) => {
  const mobile = testInfo.project.name === 'chromium-mobile';
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(mobile ? { width: 375, height: 667 } : { width: 1366, height: 768 });

  for (const { path, lang } of routes) {
    await page.goto(`${path}#menu`);
    const taco = page.locator('[data-menu-item="taco"]');
    await expect(taco.locator('button, [tabindex], svg')).toHaveCount(0);
    await expect(taco).toContainText(lang === 'en' ? 'Price to be confirmed' : 'Precio por confirmar');

    const dialog = page.getByRole('dialog');
    const openDish = (id: string) => page.locator(`[data-menu-item="${id}"]`).getByRole('button').click();
    await openDish('traditional-tlayuda');
    const title = dialog.getByRole('heading', { level: 2 });
    const price = dialog.getByText('$21.99', { exact: true });
    const photo = dialog.getByRole('img');
    await expect(title).toHaveText(lang === 'en' ? 'Traditional Tlayuda' : 'Tlayuda tradicional');
    await expect(dialog).toContainText(lang === 'en' ? 'Sample price' : 'Precio de muestra');
    expect((await price.boundingBox())!.y - (await title.boundingBox())!.y).toBeLessThan(100);
    await expect(dialog.getByRole('figure')).toContainText('© N. Saum');
    if (mobile) {
      expect((await photo.boundingBox())!.y).toBeGreaterThan((await price.boundingBox())!.y);
      expect((await photo.boundingBox())!.height).toBeLessThan(240);
    } else {
      expect((await photo.boundingBox())!.x).toBeLessThan((await title.boundingBox())!.x);
    }

    const sheet = dialog.getByRole('article');
    expect(await sheet.evaluate((el) => el.scrollWidth)).toBe(await sheet.evaluate((el) => el.clientWidth));
    await sheet.evaluate((el) => { el.scrollTop = el.scrollHeight; });
    if (mobile) expect(await sheet.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await expect(dialog.getByRole('heading', { name: lang === 'en' ? 'Culinary context' : 'Contexto gastronómico' })).toBeInViewport();
    const close = dialog.getByRole('button');
    await expect(close).toBeInViewport();
    await close.click();

    await openDish('condesa-plate');
    await expect(dialog).toHaveAccessibleName('Platillo Condesa');
    await expect(dialog.getByRole('img')).toHaveCount(0);
    await expect(dialog).toContainText(lang === 'en' ? 'Pending restaurant confirmation' : 'Pendiente de validación');
    await close.click();
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('QR routes automatically redirect to the localized catalog without scripts or duplicate content', async ({ page, request }) => {
    for (const [from, to] of [['/menu/', '/#menu'], ['/es/menu/', '/es/#menu']]) {
      const html = await (await request.get(from)).text();
      expect(html).toContain(`content="0;url=${to}"`);
      expect(html).toContain('noindex, nofollow');
      expect(html).not.toContain('data-menu-item');
      await page.goto(from);
      await expect(page).toHaveURL(to);
      await expect(page.locator('[data-menu-item]:visible')).toHaveCount(18);
    }
  });

  test('header keeps links available without JavaScript', async ({ page }) => {
    await page.route('https://www.google.com/maps?**', (route) => route.abort());
    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto('/es/');
    const header = page.getByRole('banner');
    await expect(header.getByRole('button')).toHaveCount(0);
    await expect(header.getByRole('link', { name: 'Menú', exact: true })).toBeVisible();
    const spanishToEnglish = header.getByRole('link', { name: 'English', exact: true });
    const englishToSpanish = header.getByRole('link', { name: 'Español', exact: true });
    const anchors = await page.locator('.category-nav a').evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).hash));
    for (const fragment of ['', '#main', '#menu', '#about', ...anchors, '#visit']) {
      await page.goto(`/es/${fragment}`, { waitUntil: 'domcontentloaded' });
      await expect(spanishToEnglish).toHaveAttribute('href', `/${fragment}`);
    }
    await spanishToEnglish.click();
    await expect(page).toHaveURL('/#visit');
    await englishToSpanish.press('Enter');
    await expect(page).toHaveURL('/es/#visit');
  });

  test('landing links, catalog and category links work without JavaScript', async ({ page }) => {
    for (const { path, lang } of routes.filter(({ path }) => !path.includes('menu'))) {
      await page.goto(path);
      await page.getByRole('link', { name: lang === 'en' ? 'Explore the menu' : 'Explora el menú' }).click();
      await expect(page).toHaveURL(`${path}#menu`);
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

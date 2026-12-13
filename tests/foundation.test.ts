import { describe, expect, it } from 'vitest';
import rawCatalog from '../src/data/catalog.json';
import rawCategories from '../src/data/categories.json';
import rawConfig from '../src/data/site.json';
import { catalogSchema, siteSchema } from '../src/lib/schemas';
import { menu } from '../src/lib/data';
import { copy, homePaths, menuTargets } from '../src/lib/i18n';

function checkFirstProduct(patch: object) {
  const [first, ...rest] = rawCatalog;
  return catalogSchema.safeParse({
    categories: rawCategories,
    products: [{ ...first, ...patch }, ...rest],
  });
}

describe('bilingual demo catalog', () => {
  it('includes 18 distinct candidates and the approved featured dishes', () => {
    expect(menu.categories).toHaveLength(5);
    expect(menu.products).toHaveLength(18);
    expect(new Set(menu.products.map(({ id }) => id)).size).toBe(18);
    expect(menu.products.filter(({ featured }) => featured).map(({ id }) => id))
      .toEqual(['traditional-tlayuda', 'mole-negro', 'condesa-plate']);
  });

  it('keeps a historical sample separate from an unknown price', () => {
    expect(menu.products.find(({ id }) => id === 'traditional-tlayuda')?.price)
      .toMatchObject({ cents: 2199, source: 'S9', status: 'sample' });
    expect(menu.products.find(({ id }) => id === 'mole-verde')?.price).toBeNull();
  });

  it.each([0, -1, 19.99])('rejects %s as a priced amount in cents', (cents) => {
    expect(checkFirstProduct({ price: { cents, source: 'S9', status: 'sample' } }).success)
      .toBe(false);
  });

  it('rejects a price detached from its product evidence', () => {
    expect(checkFirstProduct({ price: { cents: 2199, source: 'S14', status: 'sample' } }).success)
      .toBe(false);
  });

  it('rejects incomplete translations and undeclared categories', () => {
    expect(checkFirstProduct({ name: { en: 'Traditional Tlayuda', es: ' ' } }).success).toBe(false);
    expect(checkFirstProduct({ categoryId: 'nonexistent' }).success).toBe(false);
  });

  it('rejects duplicate category or product IDs', () => {
    expect(catalogSchema.safeParse({
      categories: [...rawCategories, rawCategories[0]],
      products: rawCatalog,
    }).success).toBe(false);
    expect(catalogSchema.safeParse({
      categories: rawCategories,
      products: [...rawCatalog, rawCatalog[0]],
    }).success).toBe(false);
  });

  it('provides a complete dictionary and equivalent routes in both languages', () => {
    expect(homePaths).toEqual({ en: '/', es: '/es/' });
    expect(menuTargets).toEqual({ en: '/#menu', es: '/es/#menu' });
    expect(Object.keys(copy.es).sort()).toEqual(Object.keys(copy.en).sort());
    expect([...Object.values(copy.en), ...Object.values(copy.es)].every((value) => value.trim()))
      .toBe(true);
  });
});

describe('informational site configuration', () => {
  it('accepts the local site settings', () => {
    expect(siteSchema.safeParse(rawConfig).success).toBe(true);
  });

  it('rejects enabling indexing', () => {
    expect(siteSchema.safeParse({ ...rawConfig, indexable: true }).success).toBe(false);
  });

  it('rejects unsupported business attributes', () => {
    expect(siteSchema.safeParse({
      ...rawConfig, business: { ...rawConfig.business, hours: '10–20' },
    }).success).toBe(false);
  });
});

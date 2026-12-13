import rawCatalog from '../data/catalog.json';
import rawCategories from '../data/categories.json';
import rawConfig from '../data/site.json';
import { catalogSchema, siteSchema } from './schemas';
import type { Locale } from './i18n';

export const site = siteSchema.parse(rawConfig);
export const menu = catalogSchema.parse({ categories: rawCategories, products: rawCatalog });

export function formatPrice(cents: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'es-US', {
    style: 'currency',
    currency: site.currency,
  }).format(cents / 100);
}

import { z } from 'zod';

const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const localized = z.strictObject({ en: text, es: text });
const source = z.string().regex(/^(?:P[1-3]|L[1-3]|S(?:[1-9]|1[0-4]))$/);

const category = z.strictObject({ id, name: localized });
const samplePrice = z.strictObject({
  status: z.literal('sample'),
  cents: z.int().positive(),
  source,
});
const dishDetails = z.strictObject({
  status: z.literal('illustrative-pending-review'),
  description: localized.optional(),
  ingredients: localized.optional(),
  flavor: localized.optional(),
  context: localized.optional(),
}).refine(({ description, ingredients, flavor, context }) => (
  Boolean(description || ingredients || flavor || context)
), 'Dish details must include at least one editorial field');

function hasUniqueIds(entries: { id: string }[]) {
  return new Set(entries.map((entry) => entry.id)).size === entries.length;
}

const product = z.strictObject({
  id,
  categoryId: id,
  name: localized,
  description: localized,
  details: dishDetails.optional(),
  price: samplePrice.nullable(),
  featured: z.boolean().default(false),
  verification: z.enum(['historical-menu', 'editorial', 'review']),
  sources: z.array(source).min(1),
}).refine(({ price, sources }) => price === null || sources.includes(price.source), {
  path: ['price', 'source'],
  message: 'A sample price must cite a source listed for the product',
});

export const catalogSchema = z.strictObject({
  categories: z.array(category).min(1).refine(hasUniqueIds, 'Duplicate category ID'),
  products: z.array(product).min(1).refine(hasUniqueIds, 'Duplicate product ID'),
}).superRefine(({ categories, products }, ctx) => {
  const knownCategories = new Set(categories.map(({ id }) => id));
  products.forEach(({ categoryId }, index) => {
    if (!knownCategories.has(categoryId)) {
      ctx.addIssue({ code: 'custom', path: ['products', index, 'categoryId'], message: 'Unknown category' });
    }
  });
});

export const siteSchema = z.strictObject({
  currency: z.literal('USD'),
  defaultLocale: z.literal('en'),
  indexable: z.literal(false),
  officialSocial: z.strictObject({
    instagram: z.url({ protocol: /^https$/, hostname: /^(www\.)?instagram\.com$/ }).nullable(),
    facebook: z.url({ protocol: /^https$/, hostname: /^(www\.)?facebook\.com$/ }).nullable(),
  }),
  business: z.strictObject({
    name: text, street: text, city: text, region: z.literal('CA'),
    postalCode: z.string().regex(/^\d{5}$/),
    country: z.literal('US'),
    phone: z.string().regex(/^\+1\d{10}$/),
    phoneDisplay: text,
    timeZone: z.literal('America/Los_Angeles'),
    coordinates: z.strictObject({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
    }),
  }),
});

export type Product = z.infer<typeof product>;

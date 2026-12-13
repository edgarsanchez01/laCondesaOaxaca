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

function hasUniqueIds(entries: { id: string }[]) {
  return new Set(entries.map((entry) => entry.id)).size === entries.length;
}

const modifierGroup = z.strictObject({
  id,
  label: localized,
  status: z.literal('demo'),
  min: z.int().nonnegative(),
  max: z.int().positive(),
  options: z.array(z.strictObject({
    id,
    label: localized,
    deltaCents: z.int().nonnegative(),
  })).min(1).refine(hasUniqueIds, 'Duplicate modifier option ID'),
}).refine(({ min, max, options }) => min <= max && max <= options.length, {
  path: ['max'],
  message: 'Modifier selection limits must fit the available options',
});

const product = z.strictObject({
  id,
  categoryId: id,
  name: localized,
  description: localized,
  price: samplePrice.nullable(),
  featured: z.boolean().default(false),
  verification: z.enum(['historical-menu', 'editorial', 'review']),
  sources: z.array(source).min(1),
  modifiers: z.array(modifierGroup).refine(hasUniqueIds, 'Duplicate modifier group ID').default([]),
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

export const demoConfigSchema = z.strictObject({
  mode: z.literal('demo'),
  currency: z.literal('USD'),
  defaultLocale: z.literal('en'),
  whatsappEnabled: z.literal(false),
  orderingEnabled: z.literal(false),
  collectPersonalData: z.literal(false),
  indexable: z.literal(false),
  delivery: z.strictObject({
    availability: z.literal('illustrative'),
    pricing: z.literal('manual-quote'),
  }),
  pickup: z.strictObject({
    availability: z.literal('illustrative'),
    deliveryFeeCents: z.literal(0),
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

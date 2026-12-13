import { menu } from './data';
import type { Product } from './schemas';

export const cartStorageKey = 'la-condesa.cart';
export const maxQuantity = 20;
const version = 1;

type StorageAdapter = Pick<Storage, 'getItem' | 'setItem'>;
type Options = Record<string, string[]>;
type StoredLine = { productId: string; quantity: number; options?: Options };

export interface CartLine {
  key: string;
  productId: string;
  name: Product['name'];
  optionLabels: Product['name'][];
  quantity: number;
  unitCents: number;
  subtotalCents: number;
}

export interface CartSnapshot {
  lines: CartLine[];
  count: number;
  subtotalCents: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function resolveOptions(product: Product, input: unknown) {
  if (input !== undefined && !isRecord(input)) return;
  if (input && Object.keys(input).some((id) => !product.modifiers.some((group) => group.id === id))) return;

  const selections: Options = {};
  const labels: CartLine['optionLabels'] = [];
  let deltaCents = 0;
  for (const group of product.modifiers) {
    const ids = input && Object.hasOwn(input, group.id) ? input[group.id] : [];
    if (!Array.isArray(ids) || ids.length < group.min || ids.length > group.max) return;
    const chosen = group.options.filter(({ id }) => ids.includes(id));
    if (chosen.length !== ids.length) return;
    if (chosen.length) selections[group.id] = chosen.map(({ id }) => id);
    for (const option of chosen) {
      labels.push(option.label);
      deltaCents += option.deltaCents;
    }
  }
  return { selections, labels, deltaCents };
}

export function createCart(storage?: StorageAdapter, catalog: readonly Product[] = menu.products) {
  const products = new Map(catalog.map((product) => [product.id, product]));
  const lines = new Map<string, { stored: StoredLine; name: Product['name']; optionLabels: CartLine['optionLabels']; unitCents: number }>();
  const listeners = new Set<() => void>();
  let persistent = Boolean(storage);
  let reconciled = false;
  let loaded: string | null | undefined;

  function insert(productId: string, quantity: unknown, options?: unknown) {
    const product = products.get(productId);
    if (!product?.price || typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1) return 0;
    const resolved = resolveOptions(product, options);
    if (!resolved) return 0;
    const unitCents = product.price.cents + resolved.deltaCents;
    if (!Number.isSafeInteger(unitCents * maxQuantity * products.size)) return 0;

    const hasOptions = Object.keys(resolved.selections).length > 0;
    const key = hasOptions ? JSON.stringify([productId, resolved.selections]) : productId;
    const ordered = [...lines.values()].reduce(
      (count, { stored }) => count + (stored.productId === productId ? stored.quantity : 0), 0,
    );
    const added = Math.min(quantity, maxQuantity - ordered);
    if (!added) return 0;
    const stored: StoredLine = { productId, quantity: (lines.get(key)?.stored.quantity ?? 0) + added };
    if (hasOptions) stored.options = resolved.selections;
    lines.set(key, { stored, unitCents, name: product.name, optionLabels: resolved.labels });
    return added;
  }

  function refresh() {
    if (!storage || !persistent) return;
    let raw: string | null;
    try {
      raw = storage.getItem(cartStorageKey);
    } catch {
      persistent = false;
      listeners.forEach((listener) => listener());
      return;
    }
    if (loaded === raw) return;
    loaded = raw;
    lines.clear();
    reconciled = false;
    if (raw !== null) {
      try {
        const data: unknown = JSON.parse(raw);
        if (!isRecord(data) || data.version !== version || !Array.isArray(data.lines)) {
          reconciled = true;
        } else {
          for (const line of data.lines as unknown[]) {
            if (!isRecord(line) || typeof line.productId !== 'string' || typeof line.quantity !== 'number' ||
              line.quantity < 1 || insert(line.productId, line.quantity, line.options) !== line.quantity) {
              reconciled = true;
            }
          }
        }
      } catch {
        reconciled = true;
      }
    }
    listeners.forEach((listener) => listener());
  }

  function commit() {
    if (storage && persistent) {
      const raw = JSON.stringify({ version, lines: [...lines.values()].map(({ stored }) => stored) });
      try {
        storage.setItem(cartStorageKey, raw);
        loaded = raw;
      } catch {
        persistent = false;
      }
    }
    reconciled = false;
    listeners.forEach((listener) => listener());
  }

  refresh();
  return {
    get snapshot(): CartSnapshot {
      const snapshot: CartSnapshot = { lines: [], count: 0, subtotalCents: 0 };
      for (const [key, { stored: { productId, quantity }, name, optionLabels, unitCents }] of lines) {
        const subtotalCents = unitCents * quantity;
        snapshot.lines.push({ key, productId, name, optionLabels, quantity, unitCents, subtotalCents });
        snapshot.count += quantity;
        snapshot.subtotalCents += subtotalCents;
      }
      return snapshot;
    },
    get persistent() { return persistent; },
    get reconciled() { return reconciled; },
    refresh,
    subscribe(listener: () => void) { listeners.add(listener); },
    add(productId: string, quantity: number, options?: Options) {
      refresh();
      const added = insert(productId, quantity, options);
      if (added) commit();
      return added;
    },
    adjustQuantity(key: string, delta: number) {
      refresh();
      const line = lines.get(key);
      if (!line || !Number.isSafeInteger(delta) || delta === 0) return;
      if (delta < 0 && line.stored.quantity + delta >= 1) {
        line.stored.quantity += delta;
        commit();
      } else if (delta > 0 && insert(line.stored.productId, delta, line.stored.options)) {
        commit();
      }
    },
    remove(key: string) {
      refresh();
      if (lines.delete(key)) commit();
    },
    clear() {
      refresh();
      if (!lines.size) return;
      lines.clear();
      commit();
    },
  };
}

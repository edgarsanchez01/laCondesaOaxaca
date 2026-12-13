import { describe, expect, it } from 'vitest';
import { createCart, cartStorageKey, maxQuantity } from '../src/lib/cart';
import { menu } from '../src/lib/data';

const tlayuda = 'traditional-tlayuda';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };
}

describe('sample cart', () => {
  it('groups identical lines and updates quantities, cent subtotals and total count', () => {
    const cart = createCart();
    cart.add(tlayuda, 2);
    cart.add(tlayuda, 1);
    cart.add('mole-negro', 1);
    const [line] = cart.snapshot.lines;
    expect(line).toMatchObject({ quantity: 3, unitCents: 2199, subtotalCents: 6597 });
    expect(cart.snapshot.count).toBe(4);
    cart.adjustQuantity(line.key, -1);
    cart.remove(cart.snapshot.lines[1].key);
    expect(cart.snapshot).toMatchObject({ count: 2, subtotalCents: 4398 });
    cart.clear();
    expect(cart.snapshot).toEqual({ count: 0, subtotalCents: 0, lines: [] });
  });

  it('rejects consult-only products and invalid quantities and enforces a per-product limit', () => {
    const cart = createCart();
    expect(cart.add('taco', 1)).toBe(0);
    expect(cart.add(tlayuda, 0)).toBe(0);
    expect(cart.add(tlayuda, 2.5)).toBe(0);
    expect(cart.add(tlayuda, maxQuantity - 1)).toBe(maxQuantity - 1);
    expect(cart.add(tlayuda, 3)).toBe(1);
    expect(cart.add(tlayuda, 1)).toBe(0);
    expect(cart.snapshot.count).toBe(maxQuantity);
  });

  it('persists only the versioned line data and uses current catalog prices and names on restore', () => {
    const storage = memoryStorage();
    createCart(storage).add(tlayuda, 2);
    expect(JSON.parse(storage.getItem(cartStorageKey)!)).toEqual({
      version: 1, lines: [{ productId: tlayuda, quantity: 2 }],
    });
    const updated = menu.products.map((product) => product.id === tlayuda && product.price
      ? { ...product, name: { en: 'Updated name', es: 'Nombre actualizado' }, price: { ...product.price, cents: 2001 } }
      : product);
    expect(createCart(storage, updated).snapshot).toMatchObject({
      count: 2, subtotalCents: 4002, lines: [{ name: { en: 'Updated name', es: 'Nombre actualizado' } }],
    });
  });

  it('merges a newer saved cart before applying a change from a stale page', () => {
    const storage = memoryStorage();
    const first = createCart(storage);
    const second = createCart(storage);
    first.add(tlayuda, 1);
    second.add('mole-negro', 1);
    expect(createCart(storage).snapshot).toMatchObject({ count: 2, subtotalCents: 3798 });
  });

  it('discards invalid restored lines, including removed products and nonexistent options', () => {
    const storage = memoryStorage();
    storage.setItem(cartStorageKey, JSON.stringify({ version: 1, lines: [
      { productId: 'removed-dish', quantity: 1 },
      { productId: 'taco', quantity: 1 },
      { productId: tlayuda, quantity: -3 },
      { productId: tlayuda, quantity: 1, options: { madeup: ['madeup'] } },
      { productId: tlayuda, quantity: 1 },
      { productId: tlayuda, quantity: 2 },
    ] }));
    const cart = createCart(storage);
    expect(cart.snapshot).toMatchObject({ count: 3, subtotalCents: 6597 });
    expect(cart.snapshot.lines).toHaveLength(1);
    expect(cart.reconciled).toBe(true);
  });

  it('canonicalizes future option IDs, prices surcharges and does not merge different selections', () => {
    const storage = memoryStorage();
    const catalog = menu.products.map((product) => product.id === tlayuda ? {
      ...product,
      modifiers: [{
        id: 'synthetic', label: { en: 'Test', es: 'Prueba' }, status: 'demo' as const, min: 0, max: 2,
        options: [
          { id: 'a', label: { en: 'A', es: 'A' }, deltaCents: 10 },
          { id: 'b', label: { en: 'B', es: 'B' }, deltaCents: 20 },
        ],
      }],
    } : product);
    const cart = createCart(storage, catalog);
    cart.add(tlayuda, 1, { synthetic: ['b', 'a'] });
    cart.add(tlayuda, 1, { synthetic: ['a', 'b'] });
    cart.add(tlayuda, 1, { synthetic: ['a'] });
    expect(createCart(storage, catalog).snapshot.lines).toMatchObject([
      { quantity: 2, subtotalCents: 4458 },
      { quantity: 1, subtotalCents: 2209 },
    ]);
    expect(createCart(storage).snapshot).toMatchObject({ count: 0 });
  });

  it.each(['{', '{"version":2,"lines":[]}', '{"version":1,"lines":null}'])(
    'starts empty for unreadable or unsupported data: %s',
    (value) => {
      const storage = memoryStorage();
      storage.setItem(cartStorageKey, value);
      expect(createCart(storage).snapshot.count).toBe(0);
    },
  );

  it('works in memory when storage reads or writes throw', () => {
    const blocked = () => { throw new Error('blocked'); };
    for (const getItem of [blocked, () => null]) {
      const cart = createCart({ getItem, setItem: blocked });
      cart.add(tlayuda, 1);
      expect(cart.snapshot.subtotalCents).toBe(2199);
      expect(cart.persistent).toBe(false);
    }
  });
});

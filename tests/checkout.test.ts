import { describe, expect, it } from 'vitest';
import { createCart } from '../src/lib/cart';
import { validateCheckout } from '../src/lib/checkout';

function sampleCart() {
  const cart = createCart();
  cart.add('traditional-tlayuda', 2);
  return cart;
}

const contact = { name: ' Demo Guest ', phone: '+1 (562) 555-0100' };

describe('sample checkout validation', () => {
  it('requires a nonempty cart and explicit fulfillment mode', () => {
    expect(validateCheckout(createCart().snapshot, contact)).toEqual({ errors: { cart: 'required', mode: 'required' } });
  });

  it('requires a delivery address and rejects invalid contact details', () => {
    expect(validateCheckout(sampleCart().snapshot, { mode: 'delivery', name: '   ', phone: 'not a phone' }))
      .toEqual({ errors: { name: 'required', phone: 'invalid', address: 'required' } });
  });

  it('normalizes test fields and keeps only delivery instructions for delivery', () => {
    const result = validateCheckout(sampleCart().snapshot, {
      ...contact, mode: 'delivery', address: '12 Demo Way\nUnit B', instructions: ' Test lobby ', notes: 'Pickup only',
    });
    expect(result).toMatchObject({
      order: {
        mode: 'delivery', name: 'Demo Guest', address: '12 Demo Way Unit B', instructions: 'Test lobby',
        cart: { count: 2, subtotalCents: 4398 },
      },
    });
    expect(result.order).not.toHaveProperty('notes');
  });

  it('accepts pickup without an address and ignores stale delivery data', () => {
    const result = validateCheckout(sampleCart().snapshot, {
      ...contact, mode: 'pickup', address: 'Never include this', instructions: 'Also omit', notes: 'Demo pickup',
    });
    expect(result).toMatchObject({ order: { mode: 'pickup', notes: 'Demo pickup' } });
    expect(result.order).not.toHaveProperty('address');
    expect(result.order).not.toHaveProperty('instructions');
  });

  it('bounds free-text fields before building a draft', () => {
    expect(validateCheckout(sampleCart().snapshot, { ...contact, mode: 'pickup', notes: 'x'.repeat(281) }))
      .toEqual({ errors: { notes: 'tooLong' } });
  });
});

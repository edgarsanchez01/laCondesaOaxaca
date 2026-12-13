import type { CartSnapshot } from './cart';

export type Fulfillment = 'delivery' | 'pickup';
export type ContactField = 'name' | 'phone' | 'address' | 'instructions' | 'notes';
export type CheckoutField = ContactField | 'mode' | 'cart';
export type CheckoutIssue = 'required' | 'invalid' | 'tooLong';
export type CheckoutErrors = Partial<Record<CheckoutField, CheckoutIssue>>;
export type CheckoutInput = Partial<Record<ContactField | 'mode', string>>;

export const checkoutLimits = { name: 80, phone: 40, address: 160, instructions: 280, notes: 280 } as const;

interface OrderContact {
  cart: CartSnapshot;
  name: string;
  phone: string;
}

export type ValidatedOrder = OrderContact & (
  { mode: 'delivery'; address: string; instructions: string } |
  { mode: 'pickup'; notes: string }
);

export type CheckoutResult = { order: ValidatedOrder; errors?: never } | { errors: CheckoutErrors; order?: never };

export function validateCheckout(cart: CartSnapshot, fields: CheckoutInput): CheckoutResult {
  const errors: CheckoutErrors = {};
  if (!cart.count) errors.cart = 'required';
  const mode = fields.mode;
  if (mode !== 'delivery' && mode !== 'pickup') {
    errors.mode = 'required';
    return { errors };
  }

  function read(field: ContactField, required = false) {
    const value = fields[field]?.replace(/[\s\u0000-\u001f\u007f-\u009f]+/g, ' ').trim() ?? '';
    if (!value && required) errors[field] = 'required';
    else if (value.length > checkoutLimits[field]) errors[field] = 'tooLong';
    return value;
  }

  const name = read('name', true);
  const phone = read('phone', true);
  const digits = phone.replace(/\D/g, '').length;
  if (!errors.phone && (!/^\+?[\d ().-]+$/.test(phone) || digits < 7 || digits > 15)) errors.phone = 'invalid';
  const contact = { cart, name, phone };
  const order: ValidatedOrder = mode === 'delivery'
    ? { ...contact, mode, address: read('address', true), instructions: read('instructions') }
    : { ...contact, mode, notes: read('notes') };
  return Object.keys(errors).length ? { errors } : { order };
}

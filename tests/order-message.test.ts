import { describe, expect, it } from 'vitest';
import { createCart } from '../src/lib/cart';
import { validateCheckout } from '../src/lib/checkout';
import { formatOrderMessage, orderWhatsAppLink, resolveOrderChannel } from '../src/lib/order-message';

function sampleOrder(mode: 'delivery' | 'pickup') {
  const cart = createCart();
  cart.add('traditional-tlayuda', 2);
  const { order } = validateCheckout(cart.snapshot, {
    mode, name: 'Cliente de ejemplo', phone: '562-555-0100', address: 'Calle Ficticia 12',
    instructions: 'Entrada A & B', notes: 'Nota de recogida',
  });
  if (!order) throw new Error('Expected validated sample order');
  return order;
}

describe('sample order message', () => {
  it('includes localized delivery details, sample arithmetic and all requested confirmations', () => {
    const message = formatOrderMessage(sampleOrder('delivery'), 'es');
    expect(message).toContain('La Condesa de Oaxaca Restaurant');
    expect(message).toContain('Entrega a domicilio');
    expect(message).toContain('2 × Tlayuda tradicional — $21.99 por unidad = $43.98');
    expect(message).toContain('Subtotal de muestra de platillos: $43.98 USD');
    expect(message).toContain('Calle Ficticia 12');
    expect(message).toContain('Entrada A & B');
    expect(message).toContain('disponibilidad, impuestos, envío, importe definitivo y tiempo estimado');
    expect(message).not.toContain('Nota de recogida');
  });

  it('includes pickup notes and contact but omits delivery fields', () => {
    const message = formatOrderMessage(sampleOrder('pickup'), 'en');
    expect(message).toContain('Restaurant pickup');
    expect(message).toContain('No delivery fee');
    expect(message).toContain('Cliente de ejemplo');
    expect(message).toContain('562-555-0100');
    expect(message).toContain('Nota de recogida');
    expect(message).not.toContain('Calle Ficticia');
    expect(message).not.toContain('Entrada A & B');
  });

  it.each([undefined, 'demo', 'unknown', 'live'])('never generates a link in mode %s', (mode) => {
    const channel = resolveOrderChannel(mode, '15625550100');
    expect(orderWhatsAppLink(channel, 'PEDIDO DE PRUEBA — NO PREPARAR\nSample')).toBeNull();
  });

  it.each([undefined, '15625550100?text=other', '0123456789'])('falls back to demo with invalid test recipient %s', (recipient) => {
    expect(resolveOrderChannel('test', recipient)).toEqual({ mode: 'demo' });
  });

  it.each(['delivery', 'pickup'] as const)('encodes a marked %s test order', (mode) => {
    const channel = resolveOrderChannel('test', '15625550100');
    const message = formatOrderMessage(sampleOrder(mode), mode === 'delivery' ? 'es' : 'en', channel.mode);
    expect(message.split('\n')[0]).toBe('PEDIDO DE PRUEBA — NO PREPARAR');
    expect(message).toContain(mode === 'delivery' ? 'Entrada A & B' : 'Nota de recogida');
    const href = orderWhatsAppLink(channel, message)!;
    const url = new URL(href);
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/15625550100');
    expect([...url.searchParams]).toEqual([['text', message]]);
    expect(href).toContain('%0A');
    expect(orderWhatsAppLink(channel, 'Unmarked request')).toBeNull();
  });
});

import type { ValidatedOrder } from './checkout';
import { formatPrice, site } from './data';
import { checkoutCopy, messageCopy, orderCopy, type Locale } from './i18n';

type OrderChannel =
  | { mode: 'demo' | 'live' }
  | { mode: 'test'; recipient: string };

const testHeading = 'PEDIDO DE PRUEBA — NO PREPARAR';
const internationalNumber = /^[1-9][0-9]{6,14}$/;

export function resolveOrderChannel(mode: string = site.mode, recipient?: string): OrderChannel {
  if (mode === 'live') return { mode };
  if (mode === 'test' && recipient && internationalNumber.test(recipient)) return { mode, recipient };
  return { mode: site.mode };
}

export function formatOrderMessage(order: ValidatedOrder, locale: Locale, mode: OrderChannel['mode'] = site.mode): string {
  const t = checkoutCopy[locale];
  const labels = orderCopy[locale];
  const message = messageCopy[locale];
  const delivery = order.mode === 'delivery';
  const lines = order.cart.lines.map((line) => {
    const unit = labels.each.replace('{price}', formatPrice(line.unitCents, locale));
    const choices = line.optionLabels.map((label) => label[locale]).join(', ');
    const dish = line.name[locale] + (choices ? ` (${choices})` : '');
    return `• ${line.quantity} × ${dish} — ${unit} = ${formatPrice(line.subtotalCents, locale)}`;
  });

  return [
    ...(mode === 'test' ? [testHeading, site.business.name] : [site.business.name, message.demoHeading]),
    `${t.modality}: ${delivery ? t.delivery : t.pickup}`,
    '',
    ...lines,
    `${labels.sampleSubtotal}: ${formatPrice(order.cart.subtotalCents, locale)} ${site.currency}`,
    `${t.shipping}: ${delivery ? t.deliveryQuote : t.pickupFee}`,
    `${t.taxes} / ${t.finalTotal}: ${t.pending}`,
    '',
    `${t.testName}: ${order.name}`,
    `${t.testPhone}: ${order.phone}`,
    ...(delivery ? [`${t.testAddress}: ${order.address}`] : []),
    ...((delivery ? order.instructions : order.notes)
      ? [`${delivery ? message.directions : message.notes}: ${delivery ? order.instructions : order.notes}`]
      : []),
    '',
    message.confirmation,
  ].join('\n');
}

export function orderWhatsAppLink(channel: OrderChannel, message: string): string | null {
  if (channel.mode !== 'test' || !message.startsWith(`${testHeading}\n`)) return null;

  const url = new URL(`https://wa.me/${channel.recipient}`);
  url.searchParams.set('text', message);
  return url.href;
}

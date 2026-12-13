import { cart } from './browser-cart';
import { maxQuantity } from './cart';
import { formatPrice } from './data';
import { orderCopy, type Locale } from './i18n';
import { dishPhotos } from '../data/dish-photos';

export function itemCount(count: number, locale: Locale) {
  const t = orderCopy[locale];
  return count === 1 ? t.oneItem : t.items.replace('{count}', String(count));
}

export function bindCartSummary(root: HTMLElement, locale: Locale, fallback?: HTMLElement) {
  const list = root.querySelector<HTMLUListElement>('[data-cart-lines]')!;
  const empty = root.querySelector<HTMLElement>('[data-cart-empty]')!;
  const total = root.querySelector<HTMLElement>('[data-cart-total]')!;
  const subtotal = total.querySelector('[data-subtotal]')!;
  const template = root.querySelector<HTMLTemplateElement>('[data-cart-line]')!;
  const t = orderCopy[locale];

  function render() {
    const { lines, count, subtotalCents } = cart.snapshot;
    const focused = document.activeElement?.closest<HTMLButtonElement>('[data-line-action]');
    const oldRow = focused?.closest('li');
    const previousIndex = oldRow ? [...list.children].indexOf(oldRow) : -1;
    const unitsByProduct = new Map<string, number>();
    for (const line of lines) {
      unitsByProduct.set(line.productId, (unitsByProduct.get(line.productId) ?? 0) + line.quantity);
    }
    const rows = lines.map((line) => {
      const row = template.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
      row.dataset.key = line.key;
      const name = line.name[locale];
      const photo = dishPhotos[line.productId];
      if (photo) {
        const figure = row.querySelector<HTMLElement>('[data-line-photo]')!;
        const image = new Image(96, 96);
        image.alt = '';
        image.loading = 'lazy';
        image.src = photo.small;
        figure.prepend(image);
        figure.hidden = false;
      }
      row.querySelector('[data-line-name]')!.textContent = name;
      const options = row.querySelector<HTMLElement>('[data-line-options]')!;
      options.textContent = line.optionLabels.map((label) => label[locale]).join(', ');
      options.hidden = !options.textContent;
      row.querySelector('[data-line-price]')!.textContent = formatPrice(line.subtotalCents, locale);
      const unit = t.each.replace('{price}', formatPrice(line.unitCents, locale));
      const quantity = row.querySelector('[data-line-quantity]');
      row.querySelector('[data-line-unit]')!.textContent = quantity ? unit : `${line.quantity} × ${unit}`;
      if (quantity) quantity.textContent = String(line.quantity);
      for (const button of row.querySelectorAll<HTMLButtonElement>('[data-line-action]')) {
        const action = button.dataset.lineAction as 'increase' | 'decrease' | 'remove';
        button.setAttribute('aria-label', t[action].replace('{dish}', name));
        button.disabled = (action === 'decrease' && line.quantity <= 1) ||
          (action === 'increase' && (unitsByProduct.get(line.productId) ?? 0) >= maxQuantity);
        button.addEventListener('click', () => {
          if (action === 'remove') cart.remove(line.key);
          else cart.adjustQuantity(line.key, action === 'increase' ? 1 : -1);
        });
      }
      return row;
    });
    list.replaceChildren(...rows);
    subtotal.textContent = formatPrice(subtotalCents, locale);
    empty.hidden = Boolean(count);
    list.hidden = total.hidden = !count;

    if (previousIndex >= 0) {
      const nextRow = rows.find((row) => row.dataset.key === oldRow?.dataset.key) ??
        rows[Math.min(previousIndex, rows.length - 1)];
      const buttons = [...nextRow?.querySelectorAll<HTMLButtonElement>('button:enabled') ?? []];
      const next = buttons.find((button) => button.dataset.lineAction === focused?.dataset.lineAction) ?? buttons[0] ?? fallback;
      next?.focus({ preventScroll: true });
    }
  }

  cart.subscribe(render);
  render();
}

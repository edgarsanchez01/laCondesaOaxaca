import { cartStorageKey, createCart } from './cart';

function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

const storage = browserStorage();
export const cart = createCart(storage);

window.addEventListener('storage', (event) => {
  if (event.storageArea === storage && (event.key === cartStorageKey || event.key === null)) cart.refresh();
});
window.addEventListener('pageshow', () => cart.refresh());

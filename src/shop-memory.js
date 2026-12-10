import { products } from './products.js';

const KEY = 'lumen-shop-v1';
const emptyProfile = { name: '', email: '', phone: '' };

export function cartCount(cart) {
  return Object.values(cart).reduce((total, quantity) => total + quantity, 0);
}

export function cartTotal(cart) {
  return Object.entries(cart).reduce((total, [id, quantity]) => total + products[id].price * quantity, 0);
}

export function readShopMemory() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY) || '{}');
    const valid = (value) => Array.isArray(value) ? [...new Set(value.filter((id) => Object.hasOwn(products, id)))] : [];
    const cart = Object.fromEntries(Object.entries(stored.cart && typeof stored.cart === 'object' && !Array.isArray(stored.cart) ? stored.cart : {})
      .filter(([id, quantity]) => Object.hasOwn(products, id) && Number.isInteger(quantity) && quantity > 0)
      .map(([id, quantity]) => [id, Math.min(quantity, 99)]));
    const profile = Object.fromEntries(Object.keys(emptyProfile).map((key) =>
      [key, typeof stored.profile?.[key] === 'string' ? stored.profile[key].slice(0, 120) : '']));
    return { favorites: valid(stored.favorites), recent: valid(stored.recent).slice(0, 4), cart, profile, vision: stored.vision === true };
  } catch {
    return { favorites: [], recent: [], cart: {}, profile: { ...emptyProfile }, vision: false };
  }
}

export function saveShopMemory(memory) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // The catalog still works if browser storage is disabled.
  }
}

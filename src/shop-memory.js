import { products } from './products.js';

const KEY = 'lumen-shop-v1';

export function readShopMemory() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY) || '{}');
    const valid = (value) => Array.isArray(value) ? [...new Set(value.filter((id) => Object.hasOwn(products, id)))] : [];
    return { favorites: valid(stored.favorites), recent: valid(stored.recent).slice(0, 4) };
  } catch {
    return { favorites: [], recent: [] };
  }
}

export function saveShopMemory(memory) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // The catalog still works if browser storage is disabled.
  }
}

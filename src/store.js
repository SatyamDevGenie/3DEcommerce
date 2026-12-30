import { create } from 'zustand';
import { PRODUCTS } from './data';

const load = k => {
  try {
    const v = JSON.parse(localStorage.getItem(k)) || {};
    return Object.fromEntries(Object.entries(v).filter(([id, n]) => PRODUCTS[id] && n > 0));
  } catch { return {}; }
};
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: keep it in memory */ } return { [k]: v }; };

export const useStore = create((set, get) => ({
  // place: outside | entering | inside
  place: 'outside', ready: false, zone: null, product: null, photo: 0, inside: false,
  list: new URLSearchParams(location.search).get('view') === 'list', no3d: false,
  panel: null, toast: null,
  cart: load('cart'), wish: load('wish'),
  set,
  add(id) { const c = get().cart; set({ ...keep('cart', { ...c, [id]: (c[id] || 0) + 1 }), toast: { text: PRODUCTS[id].name + ' added to cart', key: Date.now() } }); },
  qty(id, n) { const c = { ...get().cart, [id]: get().cart[id] + n }; if (c[id] < 1) delete c[id]; set(keep('cart', c)); },
  toggleWish(id) { const w = { ...get().wish }; if (w[id]) delete w[id]; else w[id] = 1; set(keep('wish', w)); },
}));
export const count = o => Object.values(o).reduce((a, b) => a + b, 0);

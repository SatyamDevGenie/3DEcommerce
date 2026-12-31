import { create } from 'zustand';
import { PRODUCTS } from './data';

const load = k => {
  try {
    const v = JSON.parse(localStorage.getItem(k)) || {};
    return Object.fromEntries(Object.entries(v).filter(([id, n]) => PRODUCTS[id] && n > 0));
  } catch { return {}; }
};
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: keep it in memory */ } return { [k]: v }; };

const loadBookings = () => { try { const v = JSON.parse(localStorage.getItem('bookings')); return Array.isArray(v) ? v.filter(b => b?.ref && b.time && b.at > Date.now()) : []; } catch { return []; } };
const ref = () => 'PM-' + String(Math.floor(Math.random() * 9000) + 1000);

export const useStore = create((set, get) => ({
  // place: outside | entering | inside
  place: 'outside', ready: false, zone: null, product: null, photo: 0, inside: false,
  list: new URLSearchParams(location.search).get('view') === 'list', no3d: false,
  panel: null, toast: null,
  // fitting room: trying is the last item picked, outfit is what the model wears
  trying: null, outfit: { top: null, bottom: null, who: 'm' },
  receipt: null, bookings: loadBookings(),
  cart: load('cart'), wish: load('wish'),
  set,
  add(id) { const c = get().cart; set({ ...keep('cart', { ...c, [id]: (c[id] || 0) + 1 }), toast: { text: PRODUCTS[id].name + ' added to your bag', key: Date.now() } }); },
  qty(id, n) { const c = { ...get().cart, [id]: get().cart[id] + n }; if (c[id] < 1) delete c[id]; set(keep('cart', c)); },
  // demo payment: empties the bag and keeps a receipt on screen
  pay(method) {
    const { cart } = get(), lines = Object.entries(cart).map(([id, n]) => ({ id: +id, n })), total = lines.reduce((t, l) => t + PRODUCTS[l.id].price * l.n, 0);
    if (!lines.length) return;
    set({ ...keep('cart', {}), receipt: { ref: ref(), method, lines, total } });
  },
  book(b) { const made = { ...b, ref: ref() }; set(s => keep('bookings', [...s.bookings, made].sort((x, y) => x.at - y.at))); return made; },
  cancelBooking(r) { set(s => keep('bookings', s.bookings.filter(b => b.ref !== r))); },
  toggleWish(id) { const w = { ...get().wish }; if (w[id]) delete w[id]; else w[id] = 1; set(keep('wish', w)); },
}));
export const count = o => Object.values(o).reduce((a, b) => a + b, 0);

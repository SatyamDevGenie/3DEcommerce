// How each piece of clothing is worn in the fitting room. The fabric comes from the product's own photo.
// body / cloth: [x, y, width, height] as fractions of the photo: the front of the garment, and a plain patch for sleeves and legs.
import { PRODUCTS, byZone } from './data';

const top = (body, cloth, extra = {}) => ({ type: 'top', body, cloth, sleeve: 'long', ...extra });
const short = { sleeve: 'short' }, collar = { neck: 'collar' };
export const WEAR = {
  'black-polo-shirt': top([0.33, 0.33, 0.34, 0.5], [0.34, 0.6, 0.12, 0.2], { ...short, ...collar, who: 'm' }),
  'sage-green-shirt': top([0.31, 0.32, 0.38, 0.54], [0.34, 0.6, 0.1, 0.2], { ...collar, who: 'm' }),
  'maroon-print-tshirt': top([0.27, 0.33, 0.46, 0.56], [0.29, 0.68, 0.14, 0.2], { ...short, who: 'm' }),
  'grey-tweed-blazer': top([0.55, 0.53, 0.1, 0.18], [0.55, 0.53, 0.1, 0.18], { blazer: true, who: 'm' }),
  'tan-overshirt': top([0.32, 0.24, 0.36, 0.53], [0.37, 0.56, 0.1, 0.18], collar),
  'yellow-heart-top': top([0.38, 0.36, 0.31, 0.46], [0.4, 0.45, 0.2, 0.3], { ...short, who: 'f' }),
  'abstract-summer-shirt': top([0.31, 0.27, 0.41, 0.6], [0.33, 0.5, 0.18, 0.3], { ...short, ...collar }),
  'tropical-summer-shirt': top([0.31, 0.27, 0.4, 0.6], [0.32, 0.5, 0.18, 0.3], { ...short, ...collar }),
  'navy-floral-shirt': top([0.3, 0.26, 0.4, 0.62], [0.31, 0.3, 0.14, 0.25], { ...short, ...collar }),
  'navy-sport-hoodie': top([0.27, 0.22, 0.4, 0.66], [0.3, 0.62, 0.2, 0.2], { neck: 'hood' }),
  'colour-block-hoodie': top([0.23, 0.27, 0.54, 0.62], [0.115, 0.5, 0.04, 0.18], { neck: 'hood' }),
  'striped-panel-hoodie': top([0.23, 0.26, 0.54, 0.58], [0.4, 0.72, 0.2, 0.14], { neck: 'hood' }),
  'green-fleece-jacket': top([0.31, 0.24, 0.38, 0.6], [0.36, 0.34, 0.1, 0.14], { neck: 'high' }),
  'teal-bomber-jacket': top([0.29, 0.2, 0.38, 0.52], [0.28, 0.4, 0.1, 0.3], { neck: 'high' }),
  'wide-leg-jeans': { type: 'bottom', cloth: [0.42, 0.3, 0.14, 0.4], wide: true, who: 'f' },
  'grey-belted-shorts': { type: 'bottom', cloth: [0.3, 0.3, 0.13, 0.34], shorts: true },
  'leaf-print-dress': { type: 'full', body: [0.36, 0.1, 0.29, 0.72], cloth: [0.37, 0.12, 0.2, 0.2], sleeve: 'short', hem: 0.42, flare: 0.27, who: 'f' },
  'floral-summer-dress': { type: 'full', body: [0.36, 0.1, 0.28, 0.72], cloth: [0.37, 0.12, 0.2, 0.2], sleeve: 'short', hem: 0.42, flare: 0.27, who: 'f' },
  'mint-co-ord-set': { type: 'full', body: [0.36, 0.14, 0.18, 0.2], cloth: [0.36, 0.52, 0.12, 0.36], sleeve: 'long', hem: 0.86, trousers: true, who: 'f' },
  'maroon-gold-saree': { type: 'full', saree: true, body: [0.27, 0.5, 0.12, 0.2], cloth: [0.3, 0.52, 0.08, 0.16], sash: [0.5, 0.5, 0.26, 0.32], sleeve: 'short', hem: 0.05, flare: 0.25, who: 'f' },
};
export const wearOf = p => WEAR[p.slug];
export const WEARABLES = byZone('fashion').filter(wearOf);

// What the model has on: ids of a top and a bottom. Dresses and sets count as the top and replace the bottom.
export function dress(outfit, id) {
  const w = wearOf(PRODUCTS[id]);
  const who = w.who || outfit.who;
  if (w.type === 'full') return { top: id, bottom: null, who };
  if (w.type === 'top') return { ...outfit, top: id, who };
  const full = outfit.top != null && wearOf(PRODUCTS[outfit.top]).type === 'full';
  return { top: full ? null : outfit.top, bottom: id, who };
}

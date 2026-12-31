// Camera and product motion. GSAP writes to these plain objects; the scene reads them every frame.
import gsap from 'gsap';
import { PRODUCTS } from '../data';
import { useStore } from '../store';
import { ROOM, VIEWS } from './layout';
import { dress } from '../wear';

export const cam = { x: 0, y: 1.9, z: 12, yaw: 0, pitch: 0 };
export const look = { yaw: 0, pitch: 0, ty: 0, tp: 0 };
export const doors = { open: 0 };
export const guards = { salute: 0, welcome: 0 };
export const curtain = { shut: 0 };
export const model = { yaw: 0, to: 0 }; // fitting room model turning round
export const manager = { wave: 0, thanks: 0 };
export const bag = { show: 0, drop: 0, pop: 1 }; // the shopping bag that comes up when a product is added
export const shop = { current: null }; // everything except the open product
export const hero = { p: 0, yaw: 0, tyaw: 0, pitch: 0, tpitch: 0, zoom: 1, tzoom: 1, model: 0, explode: 0, idle: 0 };

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = s => (calm ? 0.01 : s);
const { getState: get, setState: set } = useStore;
let aspect = innerWidth / innerHeight, stop = VIEWS.outside, tl = null;
Object.assign(cam, stop(aspect));

export function resize(a) {
  if (Math.abs(a - aspect) < 0.001) return;
  aspect = a;
  if (tl?.isActive()) return; // the running move ends at the right place, see glide()
  Object.assign(cam, stop(a));
}

const near = (from, to) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return from + d; };
const settle = view => () => { Object.assign(cam, view(aspect)); };

// A walk through [x, z] points with rounded corners. Returns its length and a function from distance to position.
function walk(pts) {
  const line = [pts[0]], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], gap = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], ab = gap(a, b) || 1, bc = gap(b, c) || 1;
    const p = mix(b, a, Math.min(0.5, 4 / ab)), q = mix(b, c, Math.min(0.5, 4 / bc));
    for (let k = 0; k <= 16; k++) line.push(mix(mix(p, b, k / 16), mix(b, q, k / 16), k / 16));
  }
  line.push(pts.at(-1));
  const at = [0];
  for (let i = 1; i < line.length; i++) at.push(at[i - 1] + gap(line[i - 1], line[i]));
  return { length: at.at(-1), pos(d) { let i = 1; while (i < line.length - 1 && at[i] < d) i++; return mix(line[i - 1], line[i], (d - at[i - 1]) / (at[i] - at[i - 1] || 1)); } };
}
function glide(view) {
  tl?.kill();
  // carry on from wherever the visitor has dragged the view
  cam.yaw += look.yaw; cam.pitch += look.pitch;
  look.yaw = look.pitch = look.ty = look.tp = 0;
  stop = view;
  const to = view(aspect), yaw = near(cam.yaw, to.yaw);
  // in or out of a side room: go by way of its doorway, never through the wall
  const from = Math.abs(cam.x) > 6.5 ? Math.sign(cam.x) : 0, into = Math.abs(to.x) > 9 ? Math.sign(to.x) : 0;
  if (from !== into) {
    const via = [];
    if (from) { if (Math.abs(cam.x) > 9.6) via.push(from * 9.6); via.push(from * 6); }
    if (into) via.push(into * 6, into * 9.6);
    const path = walk([[cam.x, cam.z], ...via.map(x => [x, ROOM.z]), [to.x, to.z]]), run = { u: 0 }, T0 = T(Math.min(4, 1.5 + path.length * 0.1));
    tl = gsap.timeline({ onComplete: settle(view) })
      .to(run, { u: 1, duration: T0, ease: 'power2.inOut', onUpdate() { [cam.x, cam.z] = path.pos(run.u * path.length); } }, 0)
      .to(cam, { y: to.y, pitch: to.pitch, duration: T0, ease: 'sine.inOut' }, 0)
      .to(cam, { yaw, duration: T0 * 0.7, ease: 'sine.inOut' }, from && !into ? T0 * 0.3 : T0 * 0.08);
    return T0;
  }
  const far = Math.hypot(to.x - cam.x, to.z - cam.z) + Math.abs(yaw - cam.yaw) * 2;
  const duration = T(Math.max(0.7, Math.min(2.3, 0.9 + far * 0.1)));
  tl = gsap.timeline({ onComplete: settle(view) }).to(cam, { ...to, yaw, duration, ease: 'power2.inOut' });
  return duration;
}

export function enter() {
  if (get().place !== 'outside') return;
  set({ place: 'entering' });
  tl?.kill();
  stop = VIEWS.home;
  const to = stop(aspect);
  tl = gsap.timeline({ onComplete() { settle(VIEWS.home)(); set({ place: 'inside' }); } })
    .to(doors, { open: 1, duration: T(1.9), ease: 'power2.inOut' }, T(0.9))
    .set(guards, { salute: 1 }, 0).set(guards, { salute: 0, welcome: 1 }, T(1.5))
    .to(cam, { z: to.z, duration: T(5), ease: 'power2.inOut' }, T(0.9))
    .to(cam, { y: to.y, pitch: to.pitch, duration: T(4), ease: 'sine.inOut' }, T(1.2));
}
export const skip = () => { if (get().place === 'entering') tl?.progress(1); };

// Jump inside without the walk, for visitors arriving from the product list.
export function stepInside() {
  if (get().place === 'inside') return;
  tl?.kill(); doors.open = 1; stop = VIEWS.home;
  Object.assign(cam, stop(aspect));
  set({ place: 'inside' });
}

export function goZone(id) {
  stepInside(); closeProduct();
  let time = 0;
  if (get().zone !== id || Math.abs(look.yaw) > 0.05) time = glide(a => VIEWS.zone(id, a));
  if (id === 'desk' && get().zone !== id) gsap.timeline({ delay: time * 0.75 }).set(manager, { wave: 1 }).set(manager, { wave: 0 }, 1.8);
  set({ zone: id });
  return time;
}
export const thank = () => gsap.timeline().set(manager, { thanks: 1 }).set(manager, { thanks: 0 }, 3.2);

export const turnModel = () => { model.to += Math.PI; };

// Curtain closes, the clothes change behind it, curtain opens.
let change = null;
export function tryOn(id) {
  const time = goZone('fitting');
  set({ trying: id });
  change?.kill();
  change = gsap.timeline()
    .to(curtain, { shut: 1, duration: T(time ? 0.3 : 0.65), ease: 'power2.inOut' })
    .add(() => { set(s => ({ outfit: dress(s.outfit, id) })); model.yaw = model.to = 0; })
    .to(curtain, { shut: 0, duration: T(0.9), ease: 'power2.inOut' }, `>${T(Math.max(0.55, time - 0.5))}`);
}

// Every "Add to Bag" on an open product drops it into the bag.
let packing = null;
function clearBag() { packing?.kill(); Object.assign(bag, { show: 0, drop: 0, pop: 1 }); }
useStore.subscribe((s, was) => {
  if (s.cart === was.cart || s.product == null || s.list || s.panel != null || hero.p < 1) return;
  if (!((s.cart[s.product] || 0) > (was.cart[s.product] || 0))) return;
  clearBag();
  packing = gsap.timeline()
    .to(bag, { show: 1, duration: T(0.45), ease: 'back.out(1.4)' })
    .to(bag, { drop: 1, duration: T(0.75), ease: 'power2.in' }, T(0.3))
    .set(bag, { drop: 0, pop: 0 })
    .to(bag, { show: 0, duration: T(0.45), ease: 'power2.in' }, `+=${T(0.35)}`)
    .to(bag, { pop: 1, duration: T(0.5), ease: 'back.out(1.5)' }, '<0.15');
});
export function goHome() {
  stepInside(); closeProduct();
  glide(VIEWS.home);
  set({ zone: null });
}

export function openProduct(id) {
  const zone = PRODUCTS[id].zone;
  stepInside();
  if (get().product === id) return;
  if (get().zone !== zone) glide(a => VIEWS.zone(zone, a));
  gsap.killTweensOf(hero); clearBag();
  Object.assign(hero, { p: 0, yaw: 0, tyaw: 0, pitch: 0, tpitch: 0, zoom: 1, tzoom: 1, model: 0, explode: 0, idle: 0 });
  set({ zone, product: id, heroId: id, photo: 0, inside: false });
  gsap.to(hero, { p: 1, duration: T(1.25), ease: 'power3.inOut' });
}
export function closeProduct() {
  if (get().product == null) return;
  clearBag();
  set({ product: null, inside: false });
  gsap.killTweensOf(hero);
  const full = Math.PI * 2;
  hero.yaw %= full; hero.tyaw = 0; hero.tpitch = 0; hero.tzoom = 1;
  gsap.to(hero, { explode: 0, model: 0, duration: T(0.35) });
  gsap.to(hero, { p: 0, duration: T(0.85), ease: 'power3.inOut', onComplete: () => set({ heroId: null }) });
}
export function seeInside(on) {
  set({ inside: on });
  gsap.killTweensOf(hero, 'model,explode');
  hero.tyaw = on ? Math.round(hero.yaw / (Math.PI * 2)) * Math.PI * 2 + (aspect < 0.9 ? 0.92 : 0.5) : Math.round(hero.yaw / Math.PI) * Math.PI;
  hero.tpitch = on ? 0.12 : 0; hero.tzoom = 1;
  if (on) gsap.timeline().to(hero, { model: 1, duration: T(0.6), ease: 'power2.inOut' }).to(hero, { explode: 1, duration: T(1.5), ease: 'power3.inOut' }, T(0.55));
  else gsap.timeline().to(hero, { explode: 0, duration: T(0.8), ease: 'power2.inOut' }).to(hero, { model: 0, duration: T(0.5), ease: 'power2.inOut' });
}
// Turn the stand half a turn so another photo comes round to the front.
export function showPhoto(i) {
  if (get().inside) seeInside(false);
  if (i === get().photo) return;
  set({ photo: i });
  hero.tyaw = (Math.round(hero.tyaw / Math.PI) + 1) * Math.PI; hero.tpitch = 0; hero.idle = 0;
}
export const zoom = k => { hero.tzoom = Math.max(0.7, Math.min(2.4, hero.tzoom * k)); };

const clamp = (v, m) => Math.max(-m, Math.min(m, v));
export function drag(dx, dy) {
  if (get().product != null) {
    hero.tyaw += dx * 0.009; hero.tpitch = clamp(hero.tpitch + dy * 0.006, 0.6); hero.idle = 0;
  } else if (get().place === 'inside') {
    const k = (isFinite(aspect) && aspect < 0.9 ? 0.0042 : 0.0026);
    look.ty = clamp(look.ty + dx * k, get().zone ? 0.95 : 2.4);
    look.tp = clamp(look.tp + dy * k * 0.7, 0.35);
  }
}
export function release() {
  // photos settle facing the visitor; models stay where they were left
  const s = get();
  if (s.product != null && !s.inside && !hero.solid) hero.tyaw = Math.round(hero.tyaw / Math.PI) * Math.PI;
}

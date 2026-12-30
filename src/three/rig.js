// Camera and product motion. GSAP writes to these plain objects; the scene reads them every frame.
import gsap from 'gsap';
import { PRODUCTS } from '../data';
import { useStore } from '../store';
import { VIEWS } from './layout';

export const cam = { x: 0, y: 1.9, z: 12, yaw: 0, pitch: 0 };
export const look = { yaw: 0, pitch: 0, ty: 0, tp: 0 };
export const doors = { open: 0 };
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

function glide(view) {
  tl?.kill();
  // carry on from wherever the visitor has dragged the view
  cam.yaw += look.yaw; cam.pitch += look.pitch;
  look.yaw = look.pitch = look.ty = look.tp = 0;
  stop = view;
  const to = view(aspect), yaw = near(cam.yaw, to.yaw);
  const far = Math.hypot(to.x - cam.x, to.z - cam.z) + Math.abs(yaw - cam.yaw) * 2;
  const duration = T(Math.max(0.7, Math.min(2.3, 0.9 + far * 0.1)));
  tl = gsap.timeline({ onComplete: settle(view) }).to(cam, { ...to, yaw, duration, ease: 'power2.inOut' });
}

export function enter() {
  if (get().place !== 'outside') return;
  set({ place: 'entering' });
  tl?.kill();
  stop = VIEWS.home;
  const to = stop(aspect);
  tl = gsap.timeline({ onComplete() { settle(VIEWS.home)(); set({ place: 'inside' }); } })
    .to(doors, { open: 1, duration: T(1.9), ease: 'power2.inOut' }, 0.1)
    .to(cam, { z: to.z, duration: T(4.6), ease: 'power2.inOut' }, T(0.35))
    .to(cam, { y: to.y, pitch: to.pitch, duration: T(3.6), ease: 'sine.inOut' }, T(0.6));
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
  if (get().zone !== id || Math.abs(look.yaw) > 0.05) glide(a => VIEWS.zone(id, a));
  set({ zone: id });
}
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
  gsap.killTweensOf(hero);
  Object.assign(hero, { p: 0, yaw: 0, tyaw: 0, pitch: 0, tpitch: 0, zoom: 1, tzoom: 1, model: 0, explode: 0, idle: 0 });
  set({ zone, product: id, heroId: id, photo: 0, inside: false });
  gsap.to(hero, { p: 1, duration: T(1.25), ease: 'power3.inOut' });
}
export function closeProduct() {
  if (get().product == null) return;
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

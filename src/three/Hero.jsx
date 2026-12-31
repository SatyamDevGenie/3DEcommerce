// The open product: flies from its stand to the front of the view, then turns, tilts and zooms.
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PRODUCTS } from '../data';
import { useStore } from '../store';
import { SLOT, isTall } from './layout';
import { bag, hero, shop } from './rig';
import ShopBag from './ShopBag';
import { ModelOr, hasModel, ratio, usePhoto } from './Products';
import Headphones from './Headphones';
import { canvasTexture } from './textures';

const plane = new THREE.PlaneGeometry(1, 1);
const DIST = 2.6, LAYERS = 4, damp = THREE.MathUtils.damp;
const dimMap = () => canvasTexture('dim', 128, 128, g => { const r = g.createRadialGradient(64, 60, 4, 64, 64, 80); r.addColorStop(0, '#6a5140'); r.addColorStop(0.4, '#33261d'); r.addColorStop(1, '#0b0806'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });

// One side of the display: the photo with a dark edge behind it, so it reads as a solid standee.
function Side({ p, i, flip, refer }) {
  const map = usePhoto(p, i), a = p.framed ? map.image.width / map.image.height : ratio(p, i);
  // keep every photo of a product inside the same box
  const w0 = p.framed ? p.size * 1.5 * a : p.size * ratio(p), h0 = p.framed ? p.size * 1.5 : p.size;
  let h = h0, w = h * a;
  const lim = Math.max(w0, h0 * 0.95); if (w > lim) { w = lim; h = w / a; }
  return (
    <group ref={refer} rotation-y={flip ? Math.PI : 0}>
      {p.framed
        ? <mesh position-z={-0.02}><boxGeometry args={[w + 0.05, h + 0.05, 0.035]} /><meshStandardMaterial color="#b98a4c" metalness={0.9} roughness={0.35} /></mesh>
        : Array.from({ length: LAYERS }, (_, k) => <mesh key={k} geometry={plane} scale={[w, h, 1]} position-z={-0.01 * (k + 1)} renderOrder={8}><meshBasicMaterial map={map} alphaTest={0.6} color="#1c1713" side={THREE.DoubleSide} forceSinglePass /></mesh>)}
      <mesh geometry={plane} scale={[w, h, 1]} renderOrder={10}><meshBasicMaterial map={map} transparent alphaTest={0.04} toneMapped={false} /></mesh>
    </group>
  );
}

function Photos({ p }) {
  const photo = useStore(s => s.photo), a = useRef(), b = useRef(), sides = useRef([0, Math.min(1, p.photos.length - 1)]);
  // the chosen photo goes on whichever side is about to come round
  const facing = Math.abs(Math.round(hero.tyaw / Math.PI)) % 2;
  if (sides.current[facing] !== photo) sides.current[facing] = photo;
  useFrame(() => { const front = Math.cos(hero.shown || 0) >= 0; a.current.visible = front; b.current.visible = !front; });
  return <><Side p={p} i={sides.current[0]} refer={a} /><Side p={p} i={sides.current[1]} refer={b} flip /></>;
}

const v = new THREE.Vector3(), from = new THREE.Vector3(), q = new THREE.Quaternion(), q0 = new THREE.Quaternion(), e = new THREE.Euler();

function Open({ p }) {
  const root = useRef(), photos = useRef(), model = useRef(), dim = useRef(), dimMat = useRef(), sack = useRef();
  const slot = SLOT[p.id], solid = hasModel(p);
  hero.solid = solid;
  const veil = useRef(0);
  useEffect(() => () => { if (shop.current) shop.current.visible = true; }, []);
  const inside = useStore(s => s.inside), seen = useRef(false);
  if (inside) seen.current = true;
  const box = useMemo(() => (p.framed ? [p.size * 1.5 * 0.8, p.size * 1.5] : [p.size * (solid ? 1.1 : ratio(p)), p.size]), [p, solid]);
  useFrame(({ camera, size, clock }, dt) => {
    const g = root.current, H = 2 * DIST * Math.tan((camera.fov * Math.PI) / 360), W = H * camera.aspect;
    // the part of the screen the interface leaves free, as fractions
    const tall = isTall(camera.aspect) || size.width <= 700, side = tall ? 0 : Math.min(0.5, 392 / size.width);
    const free = tall ? [0.86, 0.29] : [(1 - side) * 0.8, 0.62], cx = -side / 2, cy = tall ? 0.19 : 0.02;
    hero.zoom = damp(hero.zoom, hero.tzoom, 8, dt); hero.yaw = damp(hero.yaw, hero.tyaw, 6, dt); hero.pitch = damp(hero.pitch, hero.tpitch, 6, dt);
    hero.idle += dt;
    const ease = Math.min(1, hero.idle / 2) * hero.p;
    if (solid && !inside && hero.idle > 1.2) hero.tyaw += dt * 0.45;
    hero.shown = hero.yaw + (solid && !inside ? 0 : Math.sin(clock.elapsedTime * 0.75) * (inside ? 0.16 : 0.42) * ease);
    // photo box and drawn model (about 1.1 wide closed, 2.6 open) both fit the free area
    const fitBox = Math.min((W * free[0]) / box[0], (H * free[1]) / box[1]);
    const mw = 1.25 + hero.explode * (tall ? 1 : 2), fitModel = Math.min((W * free[0]) / mw, (H * free[1]) / (1.05 + hero.explode * 0.35));
    const k = THREE.MathUtils.lerp(fitBox, fitModel, hero.model) * hero.zoom;
    camera.updateMatrixWorld();
    v.set(cx * W, cy * H, -DIST).applyMatrix4(camera.matrixWorld);
    from.set(slot.x, slot.framed ? slot.y : 0.12 + slot.y + p.size / 2 + 0.02, slot.z);
    g.position.lerpVectors(from, v, hero.p);
    g.position.y += Math.sin(hero.p * Math.PI) * 0.12;
    q0.setFromEuler(e.set(0, Math.atan2(camera.position.x - slot.x, camera.position.z - slot.z), 0));
    q.copy(camera.quaternion); g.quaternion.slerpQuaternions(q0, q, hero.p);
    g.quaternion.multiply(q.setFromEuler(e.set(hero.pitch, hero.shown, 0)));
    g.scale.setScalar(THREE.MathUtils.lerp(1, k, hero.p));
    // the shopping bag stands low in the free area; an added product shrinks, rises over it and drops in
    const show = Math.max(0, bag.show), sk = sack.current, bs = ((tall ? 0.24 : 0.36) * H) / 0.42, by = (tall ? -0.06 : -0.4) * H;
    sk.visible = show > 0.001;
    if (sk.visible) {
      sk.position.set(cx * W, by - (1 - show) * H * 0.9, -DIST + 0.12).applyMatrix4(camera.matrixWorld);
      sk.quaternion.copy(camera.quaternion).multiply(q.setFromEuler(e.set(0.1, -0.35, 0))); sk.scale.setScalar(bs);
    }
    if (bag.drop > 0 || bag.pop < 1) {
      const d = bag.drop, small = (bs * 0.26) / Math.max(box[0], box[1] * 0.8), up = by + bs * 0.62, inside = by + bs * 0.2;
      const y = d < 0.5 ? THREE.MathUtils.lerp(cy * H, up, d * 2) : THREE.MathUtils.lerp(up, inside, d * 2 - 1);
      if (d > 0) { g.position.copy(v.set(cx * W, y, -DIST + 0.1 * Math.min(1, d * 2)).applyMatrix4(camera.matrixWorld)); g.scale.setScalar(THREE.MathUtils.lerp(k, Math.min(k, small), Math.min(1, d * 2))); }
      else g.scale.setScalar(Math.max(0.001, k * bag.pop));
    }
    const out = 1 - hero.model;
    photos.current.scale.setScalar(Math.max(0.001, out)); photos.current.visible = out > 0.01;
    if (model.current) { model.current.scale.setScalar(Math.max(0.001, hero.model)); model.current.visible = hero.model > 0.01; }
    dim.current.position.set(cx * W * 1.42, cy * H * 1.42, -3.7).applyMatrix4(camera.matrixWorld); dim.current.quaternion.copy(camera.quaternion);
    dim.current.scale.set(H * camera.aspect * 2.4, H * 2.4, 1);
    // once the product has arrived, fade the room out fully and stop drawing it
    veil.current = hero.p === 1 ? Math.min(1, veil.current + dt * 1.6) : 0;
    dimMat.current.opacity = hero.p * 0.93 + veil.current * 0.07;
    shop.current.visible = veil.current < 1;
    const s = useStore.getState(), settled = hero.p === 1, exploded = hero.explode > 0.85;
    if (s.settled !== settled || s.exploded !== exploded) useStore.setState({ settled, exploded });
  });
  return (
    <>
      <mesh ref={dim} geometry={plane} renderOrder={5} raycast={() => null} layers={1}><meshBasicMaterial ref={dimMat} map={dimMap()} transparent opacity={0} depthWrite={false} toneMapped={false} /></mesh>
      <group ref={sack} visible={false}><ShopBag /></group>
      <group ref={root}>
        <group ref={photos}>{solid ? <group position-y={-p.size / 2}><ModelOr p={p}><group position-y={p.size / 2}><Photos p={p} /></group></ModelOr></group> : <Photos p={p} />}</group>
        {p.explode && seen.current && <group ref={model}><Headphones color={p.explode} /></group>}
      </group>
    </>
  );
}

export default function Hero() {
  const id = useStore(s => s.heroId);
  return id == null ? null : <Suspense><Open key={id} p={PRODUCTS[id]} /></Suspense>;
}

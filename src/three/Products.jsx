import { Component, Suspense, memo, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import models from 'virtual:models';
import { PRODUCTS, money, photoKey } from '../data';
import cutouts from '../cutouts.json';
import { useStore } from '../store';
import { SLOT } from './layout';
import { glowTexture, tagTexture } from './textures';

const BASE = import.meta.env.BASE_URL;
export const hasModel = p => models.includes(p.slug);
const modelUrl = p => `${BASE}models/${p.slug}.glb`;
useGLTF.setDecoderPath(`${BASE}draco/`);

const url = (p, i = 0) => `${BASE}${p.framed ? 'photos' : 'cutouts'}/${photoKey(p.photos[i])}.webp`;
export const ALL_URLS = PRODUCTS.flatMap(p => p.photos.map((_, i) => url(p, i)));
export const usePhoto = (p, i = 0) => {
  const t = useTexture(url(p, Math.min(i, p.photos.length - 1)));
  if (t.colorSpace !== THREE.SRGBColorSpace) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; }
  return t;
};
export const ratio = (p, i = 0) => cutouts[photoKey(p.photos[i])];

class Boundary extends Component {
  state = {};
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail?.(); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

// A GLB scaled to the display height, standing on y=0.
function Glb({ p }) {
  const { scene } = useGLTF(modelUrl(p));
  const { obj, scale, offset } = useMemo(() => {
    const obj = scene.clone(true), box = new THREE.Box3().setFromObject(obj), s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const scale = Math.min(p.size / s.y, (p.size * 1.7) / Math.max(s.x, s.z));
    return { obj, scale, offset: [-c.x, -box.min.y, -c.z] };
  }, [scene, p]);
  return <group scale={scale}><primitive object={obj} position={offset} /></group>;
}
export const ModelOr = ({ p, children }) => (hasModel(p)
  ? <Boundary fallback={children}><Suspense fallback={children}><Glb p={p} /></Suspense></Boundary>
  : children);

const plane = new THREE.PlaneGeometry(1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 48);
const box = new THREE.BoxGeometry(1, 1, 1);
const M = {
  stone: new THREE.MeshStandardMaterial({ color: '#cdbfa9', roughness: 0.62 }),
  brass: new THREE.MeshStandardMaterial({ color: '#b98a4c', roughness: 0.3, metalness: 0.95 }),
  light: new THREE.MeshBasicMaterial({ color: '#ffe0ae', toneMapped: false }),
  black: new THREE.MeshStandardMaterial({ color: '#0f0d0c', roughness: 0.5 }),
};

export function StandPhoto({ p }) {
  const map = usePhoto(p), w = p.size * ratio(p);
  return (
    <group>
      <mesh geometry={cyl} material={M.brass} scale={[Math.min(0.2, w * 0.28), 0.03, 0.06]} position-y={0.015} />
      <mesh geometry={plane} scale={[w, p.size, 1]} position-y={p.size / 2 + 0.02}><meshBasicMaterial map={map} transparent alphaTest={0.04} toneMapped={false} color="#f2ebe2" /></mesh>
    </group>
  );
}

const pointer = (id, onProduct) => ({
  onClick: e => { if (e.delta > 8) return; e.stopPropagation(); onProduct(id); },
  onPointerOver: e => { e.stopPropagation(); hover.id = id; document.body.style.cursor = 'pointer'; },
  onPointerOut: () => { if (hover.id === id) hover.id = null; document.body.style.cursor = ''; },
});
const hover = { id: null };

function Stand({ p, onProduct }) {
  const s = SLOT[p.id], turn = useRef(), h = s.y, low = h < 0.5;
  const w = p.size * ratio(p), r = Math.max(0.4, Math.min(0.75, w * 0.52 + 0.06));
  const away = useStore(x => x.heroId === p.id);
  useFrame(({ camera }, dt) => {
    const g = turn.current; if (!g) return;
    // the stand turns gently so its photo faces the visitor
    let a = Math.atan2(camera.position.x - s.x, camera.position.z - s.z) - s.rotY;
    a = Math.atan2(Math.sin(a), Math.cos(a));
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, Math.max(-1.15, Math.min(1.15, a)), 5, dt);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, hover.id === p.id ? 1.07 : 1, 9, dt));
  });
  const tw = low ? 0.62 : Math.min(0.72, r * 1.45), th = tw * 0.293, tz = low ? 0.501 : r + 0.012;
  return (
    <group position={[s.x, 0.12, s.z]} rotation-y={s.rotY} {...pointer(p.id, onProduct)}>
      {low
        ? <><mesh geometry={box} material={M.stone} scale={[w + 0.3, h, 1]} position-y={h / 2} /><mesh geometry={box} material={M.light} scale={[w + 0.32, 0.018, 1.02]} position-y={0.012} /></>
        : <><mesh geometry={cyl} material={M.stone} scale={[r, h, r]} position-y={h / 2} /><mesh geometry={cyl} material={M.light} scale={[r + 0.006, 0.014, r + 0.006]} position-y={h - 0.03} /></>}
      <mesh layers={1} geometry={plane} rotation-x={-Math.PI / 2} position-y={h + 0.006} scale={[r * 1.9, r * 1.9, 1]}><meshBasicMaterial map={glowTexture()} color="#fff3dd" transparent opacity={0.75} depthWrite={false} toneMapped={false} /></mesh>
      <mesh layers={1} geometry={plane} position={[0, low ? h / 2 + 0.005 : h - 0.24, tz]} scale={[tw, low ? h * 0.86 : th, 1]}><meshBasicMaterial map={tagTexture(p.name, money(p.price))} toneMapped={false} /></mesh>
      <group ref={turn} position-y={h} visible={!away}><ModelOr p={p}><StandPhoto p={p} /></ModelOr></group>
    </group>
  );
}

const FW = 1.42, FH = 1.62;
function Frame({ p, onProduct }) {
  const s = SLOT[p.id], src = usePhoto(p), grow = useRef();
  const map = useMemo(() => {
    const t = src.clone(), a = src.image.width / src.image.height, f = FW / (FH - 0.26);
    if (a > f) { t.repeat.set(f / a, 1); t.offset.set((1 - f / a) / 2, 0); } else { t.repeat.set(1, a / f); t.offset.set(0, (1 - a / f) * 0.75); }
    t.needsUpdate = true;
    return t;
  }, [src]);
  const away = useStore(x => x.heroId === p.id);
  useFrame((_, dt) => { const g = grow.current; g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, hover.id === p.id ? 1.05 : 1, 9, dt)); g.position.z = (g.scale.x - 1) * 2; });
  return (
    <group position={[s.x, s.y, s.z]} rotation-y={s.rotY} {...pointer(p.id, onProduct)}>
      <group ref={grow}>
        <mesh geometry={box} material={M.brass} scale={[FW + 0.05, FH + 0.05, 0.05]} position-z={0.02} />
        <mesh geometry={plane} position={[0, 0.13, 0.05]} scale={[FW, FH - 0.26, 1]}><meshBasicMaterial map={map} toneMapped={false} color={away ? '#4a443d' : '#ece6dd'} /></mesh>
        <mesh layers={1} geometry={plane} position={[0, -FH / 2 + 0.13, 0.05]} scale={[FW, 0.26, 1]}><meshBasicMaterial map={tagTexture(p.name, money(p.price))} toneMapped={false} /></mesh>
      </group>
    </group>
  );
}

export default memo(function Products({ onProduct }) {
  useTexture(ALL_URLS); // everything in one go, so the loading bar covers it
  return PRODUCTS.map(p => (p.framed ? <Frame key={p.id} p={p} onProduct={onProduct} /> : <Stand key={p.id} p={p} onProduct={onProduct} />));
});

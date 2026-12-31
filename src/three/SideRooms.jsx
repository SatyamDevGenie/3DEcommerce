// The two rooms off the back of the hall. Everything is placed as seen from the doorway: x across, -z further in.
import { Suspense, memo, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PRODUCTS } from '../data';
import { useStore } from '../store';
import { wearOf } from '../wear';
import { MANAGER_Z, MODEL_Z, ROOM, ROOM_AT } from './layout';
import { bodyTexture, clothTexture, sashTexture, suitTexture } from './garments';
import Person, { mat, torso } from './Person';
import { usePhoto } from './Products';
import { cam, curtain, manager, model } from './rig';
import { Box, Glow, Strip, Wall } from './Room';
import ShopBag from './ShopBag';
import { canvasTexture, FONT, signTexture, slatTexture, washTexture } from './textures';

const { w: RW, d: RD, h: RH } = ROOM, BRASS = { color: '#9a7340', metal: 0.9, rough: 0.34 };

function Shell({ id, color, back, children }) {
  const g = useRef(), r = ROOM_AT[id];
  // only drawn when the visitor is far enough down the hall to see in
  useFrame(() => { g.current.visible = cam.z < -8 && cam.x * r.side > -9; });
  return (
    <group ref={g} position={[r.x, 0, r.z]} rotation-y={r.rotY}>
      <Wall args={[RW, RH]} position={[0, RH / 2, -RD]} color={back} />
      {[-1, 1].map(s => <Wall key={s} args={[RD, RH]} position={[(s * RW) / 2, RH / 2, -RD / 2]} rotation-y={(-s * Math.PI) / 2} color={color} />)}
      <Wall args={[RW, RD]} position={[0, RH, -RD / 2]} rotation-x={Math.PI / 2} color="#3a2e25" />
      {[-1, 1].map(s => <Strip key={s} size={[0.05, 0.05, RD - 0.4]} position={[s * (RW / 2 - 0.35), RH - 0.03, -RD / 2]} />)}
      {[-1, 1].map(s => <Glow key={s} map={washTexture()} size={[RD, RH - 0.4]} position={[s * (RW / 2 - 0.02), RH / 2, -RD / 2]} rotation-y={(-s * Math.PI) / 2} opacity={0.3} color="#ffbd78" />)}
      {children}
    </group>
  );
}

const Plant = p => (
  <group {...p}>
    <mesh position-y={0.24}><cylinderGeometry args={[0.24, 0.17, 0.48, 24]} /><meshStandardMaterial color="#cdbfa9" roughness={0.7} /></mesh>
    {Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, lean = 0.18 + (i % 4) * 0.16; return <group key={i} position-y={0.46} rotation={[0, a, 0]}><group rotation-x={lean}><mesh position-y={0.42 + (i % 3) * 0.07} scale={[0.075, 0.46, 0.014]}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color={i % 2 ? '#4f7a4a' : '#3c6440'} roughness={0.7} /></mesh></group></group>; })}
  </group>
);

/* Fitting rooms */

const BOOTH = 2.3, FRONT = MODEL_Z + 0.95, TALL = 2.5;
const drape = (() => {
  const g = new THREE.PlaneGeometry(1, 1, 72, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 0.5) * Math.PI * 18) * 0.045);
  g.translate(0.5, 0, 0); g.computeVertexNormals();
  return g;
})();
const velvet = new THREE.MeshStandardMaterial({ color: '#6b2a33', roughness: 0.85, side: THREE.DoubleSide });

// Two halves drawn from the sides. shut: 0 open, 1 closed.
function Curtain({ shut }) {
  const a = useRef(), b = useRef(), half = BOOTH / 2 - 0.06;
  useFrame(() => { const s = half * (0.2 + 0.81 * (typeof shut === 'number' ? shut : shut.shut)); a.current.scale.x = s; b.current.scale.x = -s; });
  return [[a, -half], [b, half]].map(([r, x], i) => <mesh key={i} ref={r} geometry={drape} material={velvet} position={[x, TALL / 2, 0]} scale-y={TALL - 0.08} raycast={() => null} />);
}

function Booth({ x, n, shut }) {
  const depth = RD + FRONT;
  return (
    <group position={[x, 0, FRONT]}>
      {[-1, 1].map(s => <Box key={s} size={[0.1, TALL + 0.5, depth]} position={[(s * BOOTH) / 2, (TALL + 0.5) / 2, -depth / 2]} color="#6d5541" rough={0.8} />)}
      <Box size={[BOOTH, 0.5, 0.1]} position={[0, TALL + 0.25, 0]} color="#4a382b" />
      <mesh position={[0, TALL + 0.25, 0.056]}><planeGeometry args={[0.9, 0.36]} /><meshBasicMaterial map={signTexture(n, { size: 150, weight: 400, h: 400, glow: 20 })} transparent depthWrite={false} toneMapped={false} /></mesh>
      <Strip size={[BOOTH - 0.1, 0.03, 0.03]} position={[0, TALL - 0.02, 0.05]} />
      <Box size={[BOOTH - 0.1, 0.04, 0.04]} position={[0, TALL - 0.05, -0.02]} {...BRASS} />
      <Box size={[BOOTH, 0.08, depth]} position={[0, 0.04, -depth / 2]} color="#3b2c21" />
      <Strip size={[BOOTH - 0.1, 0.02, 0.02]} position={[0, 0.05, 0.01]} />
      {/* mirror */}
      <Box size={[1.24, 2.1, 0.05]} position={[0, 1.28, -depth + 0.04]} {...BRASS} />
      <mesh position={[0, 1.28, -depth + 0.07]}><planeGeometry args={[1.14, 2]} /><meshStandardMaterial color="#cfd6d8" metalness={1} roughness={0.12} /></mesh>
      {[-1, 1].map(s => <Strip key={s} size={[0.03, 2.1, 0.03]} position={[s * 0.68, 1.28, -depth + 0.06]} />)}
      <Glow size={[2.6, 3]} position={[0, 1.4, -depth + 0.1]} opacity={0.25} />
      <group position-z={-0.02}><Curtain shut={shut} /></group>
    </group>
  );
}

const Stool = p => <group {...p}><mesh position-y={0.24}><cylinderGeometry args={[0.24, 0.22, 0.48, 28]} /><meshStandardMaterial color="#b5835a" roughness={0.75} /></mesh><mesh position-y={0.5}><cylinderGeometry args={[0.25, 0.25, 0.07, 28]} /><meshStandardMaterial color="#e3d5c0" roughness={0.9} /></mesh></group>;

const HUNG = ['#c9a27a', '#34507f', '#f0e6d8', '#7a2a35', '#4f7a5b', '#d8893f', '#23262d', '#a9b6c4'];
const Rail = p => (
  <group {...p}>
    {[-1, 1].map(s => <Box key={s} size={[0.035, 1.75, 0.035]} position={[s * 1.15, 0.875, 0]} {...BRASS} />)}
    <Box size={[2.34, 0.035, 0.035]} position={[0, 1.75, 0]} {...BRASS} />
    {[-1, 1].map(s => <Box key={s} size={[0.04, 0.03, 0.6]} position={[s * 1.15, 0.015, 0]} {...BRASS} />)}
    {HUNG.map((c, i) => <group key={c} position={[-0.95 + i * 0.27, 0.13, 0]} rotation-y={Math.PI / 2 + 0.12 * ((i % 3) - 1)}><mesh geometry={torso(0.82)} material={mat(c)} scale={[1.15, 1, 0.4]} /><mesh position-y={1.55} material={mat('#9a7340', 0.34, 0.9)}><cylinderGeometry args={[0.006, 0.006, 0.12, 6]} /></mesh></group>)}
  </group>
);

const DENIM = '#3d4c66', TEE = '#d9d4ca';
function Wearing({ top, bottom, who }) {
  const a = top != null ? PRODUCTS[top] : null, b = bottom != null ? PRODUCTS[bottom] : null;
  // photos are already loaded by the hall, so these come from the cache
  const any = PRODUCTS.find(wearOf), ta = usePhoto(a || any), tb = usePhoto(b || any);
  const look = useMemo(() => {
    const wa = a && wearOf(a), wb = b && wearOf(b), woman = who === 'f';
    const base = { skin: woman ? '#cfa386' : '#c0957a', hair: woman ? '#2a1812' : '#1f1512', style: woman ? 'long' : 'short', shoes: '#ece7de', sole: '#cfc8bb' };
    const plain = { cloth: DENIM };
    const legs = wb ? { cloth: clothTexture(b, tb.image), wide: wb.wide, shorts: wb.shorts } : wa?.type === 'full' ? (wa.trousers ? { cloth: clothTexture(a, ta.image), wide: true } : null) : plain;
    if (!wa) return { ...base, legs, top: TEE, sleeveLength: 'short' };
    return { ...base, legs, top: bodyTexture(a, ta.image), sleeve: clothTexture(a, ta.image), sleeveLength: wa.sleeve, neck: wa.neck, hem: wa.hem, flare: wa.flare, sash: wa.saree && sashTexture(a, ta.image) };
  }, [a, b, who, ta, tb]);
  const pose = (o, t) => { const k = Math.sin(t * 0.45); o.turn = k * 0.18; o.left = k > 0.35 ? [0.2, 1.02, 0.12] : null; };
  return <Person look={look} pose={pose} size={who === 'f' ? 0.96 : 1} />;
}

function Fitting() {
  const outfit = useStore(s => s.outfit), spin = useRef();
  useFrame((_, dt) => { model.yaw = THREE.MathUtils.damp(model.yaw, model.to, 4, dt); spin.current.rotation.y = model.yaw; });
  return (
    <Shell id="fitting" color="#6a5342" back="#4d3b2f">
      {[[-BOOTH, '1', 1], [0, '2', curtain], [BOOTH, '3', 0]].map(([x, n, shut]) => <Booth key={n} x={x} n={n} shut={shut} />)}
      <Stool position={[BOOTH, 0.08, MODEL_Z - 0.4]} />
      <group position={[0, 0.08, MODEL_Z]}>
        <mesh position-y={0.03}><cylinderGeometry args={[0.52, 0.55, 0.06, 48]} /><meshStandardMaterial color="#cdbfa9" roughness={0.6} /></mesh>
        <mesh position-y={0.012}><cylinderGeometry args={[0.565, 0.565, 0.014, 48]} /><meshBasicMaterial color="#ffe0ae" toneMapped={false} /></mesh>
        <group ref={spin} position-y={0.06}><Suspense fallback={null}><Wearing {...outfit} /></Suspense></group>
      </group>
      <Rail position={[-RW / 2 + 0.5, 0, -3.9]} rotation-y={Math.PI / 2} />
      <Stool position={[3.2, 0, -4.4]} /><Plant position={[3.4, 0, -5.8]} />
      <Glow layers={1} size={[6, 6]} rotation-x={-Math.PI / 2} position={[0, 0.012, -4.5]} opacity={0.14} />
    </Shell>
  );
}

/* Pay & Book */

const screen = () => canvasTexture('pos', 256, 160, (g, w, h) => {
  g.fillStyle = '#1c1712'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf8f'; g.textAlign = 'center';
  g.font = `400 26px ${FONT.display}`; g.fillText('Proxera', w / 2, 66); g.font = `600 20px ${FONT.text}`; g.fillText('Ready to pay', w / 2, 108);
});

function Counter() {
  const cart = useStore(s => s.cart), receipt = useStore(s => s.receipt), bag = useRef();
  const ids = receipt ? receipt.lines.map(l => l.id) : Object.keys(cart).map(Number);
  // once paid, the bag is slid across to the visitor
  useFrame((_, dt) => { if (bag.current) bag.current.position.z = THREE.MathUtils.damp(bag.current.position.z, receipt ? 0.24 : -0.08, 3, dt); });
  const w = 3.9, h = 0.96;
  return (
    <group position={[0, 0, MANAGER_Z + 0.95]}>
      <Box size={[w, h, 0.72]} position={[0, h / 2, 0]} color="#2c2019" rough={0.6} />
      {Array.from({ length: 23 }, (_, i) => <mesh key={i} position={[-w / 2 + 0.1 + (i * (w - 0.2)) / 22, h / 2 + 0.02, 0.37]}><boxGeometry args={[0.09, h - 0.16, 0.04]} /><meshLambertMaterial map={slatTexture()} color="#c9ab90" /></mesh>)}
      <Box size={[w + 0.16, 0.06, 0.88]} position={[0, h + 0.03, 0]} color="#d8cbb6" rough={0.35} />
      <Strip size={[w + 0.1, 0.02, 0.02]} position={[0, h - 0.02, 0.43]} />
      <Strip size={[w, 0.025, 0.02]} position={[0, 0.05, 0.38]} />
      <group position={[0, h + 0.06, 0]}>
        {/* till, card reader and bell */}
        <group position={[-0.98, 0, 0]} rotation-y={0.35}>
          <Box size={[0.24, 0.02, 0.18]} position={[0, 0.01, 0]} color="#16130f" /><Box size={[0.04, 0.18, 0.03]} position={[0, 0.1, -0.02]} color="#16130f" />
          <group position={[0, 0.29, 0]} rotation-x={-0.18}><Box size={[0.46, 0.3, 0.025]} color="#16130f" rough={0.4} /><mesh position-z={0.014}><planeGeometry args={[0.43, 0.27]} /><meshBasicMaterial map={screen()} toneMapped={false} /></mesh></group>
        </group>
        <group position={[-0.5, 0.03, 0.2]} rotation-x={0.25}><Box size={[0.09, 0.03, 0.17]} color="#24262b" rough={0.4} /><mesh position={[0, 0.016, -0.04]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.07, 0.05]} /><meshBasicMaterial color="#ffcf8f" /></mesh></group>
        <mesh position={[0.4, 0.035, 0.24]} scale={[0.055, 0.045, 0.055]} material={mat('#e2b567', 0.25, 0.9)}><sphereGeometry args={[1, 20, 12]} /></mesh>
        {ids.length > 0 && <group ref={bag} position={[0.86, 0, -0.08]} rotation-y={-0.25}><Suspense fallback={null}><ShopBag items={ids.slice(-3)} /></Suspense></group>}
      </group>
    </group>
  );
}

const Sofa = p => (
  <group {...p}>
    <Box size={[1.9, 0.26, 0.8]} position={[0, 0.29, 0]} color="#a8693f" rough={0.85} />
    <Box size={[1.9, 0.5, 0.2]} position={[0, 0.62, -0.32]} color="#95592f" rough={0.85} />
    {[-1, 1].map(s => <Box key={s} size={[0.18, 0.46, 0.8]} position={[s * 0.98, 0.39, 0]} color="#95592f" rough={0.85} />)}
    <Box size={[1.9, 0.14, 0.7]} position={[0, 0.07, 0]} color="#17120f" />
  </group>
);

function Desk() {
  const look = useMemo(() => ({ skin: '#bd9074', hair: '#1b1310', style: 'short', top: suitTexture(), sleeve: '#343b4a', neck: 'shirt', legs: { cloth: '#2b313e' } }), []);
  const pose = (o, t) => {
    // hands rest on the counter; a wave hello, an open hand and a nod as thanks
    o.right = [-0.2, 1.02, 0.42]; o.left = [0.2, 1.02, 0.42]; o.turn = Math.sin(t * 0.4) * 0.08;
    if (manager.wave) o.right = [-0.42 + Math.sin(t * 9) * 0.07, 1.68, 0.2];
    if (manager.thanks) { o.left = [0.42, 1.2, 0.42]; o.nod = 0.1 + Math.max(0, Math.sin(t * 4)) * 0.16; }
  };
  return (
    <Shell id="desk" color="#5d4c40" back="#33271f">
      {Array.from({ length: 41 }, (_, i) => <mesh key={i} position={[-3.8 + i * 0.19, 1.75, -RD + 0.05]}><boxGeometry args={[0.09, 3.3, 0.07]} /><meshLambertMaterial map={slatTexture()} color="#94806f" /></mesh>)}
      <Box size={[4.4, 0.9, 0.06]} position={[0, 2.62, -RD + 0.14]} color="#0f0c0a" />
      <mesh position={[0, 2.62, -RD + 0.18]}><planeGeometry args={[4.3, 0.86]} /><meshBasicMaterial map={signTexture('Proxera Mall', { size: 96, h: 205, glow: 18 })} transparent depthWrite={false} toneMapped={false} /></mesh>
      <Glow size={[6.5, 3]} position={[0, 2.6, -RD + 0.12]} opacity={0.22} color="#ffb262" />
      <Counter />
      <Person look={look} pose={pose} position={[0, 0, MANAGER_Z]} size={1.04} />
      <Sofa position={[-3.4, 0, -4]} rotation-y={Math.PI / 2} />
      <group position={[-2.3, 0, -4]}><mesh position-y={0.4}><cylinderGeometry args={[0.4, 0.4, 0.04, 40]} /><meshStandardMaterial color="#d8cbb6" roughness={0.4} /></mesh><mesh position-y={0.2}><cylinderGeometry args={[0.05, 0.16, 0.4, 20]} /><meshStandardMaterial color="#9a7340" metalness={0.9} roughness={0.34} /></mesh></group>
      <Plant position={[-3.4, 0, -6.6]} /><Plant position={[3.3, 0, -7.6]} />
      <Glow layers={1} size={[6, 6]} rotation-x={-Math.PI / 2} position={[0, 0.012, -4]} opacity={0.14} />
    </Shell>
  );
}

export default memo(function SideRooms() { return <><Fitting /><Desk /></>; });

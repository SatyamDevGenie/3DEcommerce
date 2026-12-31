import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Environment, Lightformer } from '@react-three/drei';
import { ROOMS, ZONES } from '../data';
import { cam } from './rig';
import Floor from './Floor';
import { D, GLASS_W, H, ROOM, ROOM_AT, SPOT, W } from './layout';
import { glowTexture, signTexture, slatTexture, washTexture } from './textures';

export const WARM = '#ffd49a';
const WALL = '#5b4a3c', DARK = '#15120f';

export const Glow = ({ size, color = WARM, opacity = 0.5, map = glowTexture(), ...p }) => (
  <mesh {...p} raycast={() => null}>
    <planeGeometry args={size} />
    <meshBasicMaterial map={map} color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </mesh>
);
const Strip = ({ size, ...p }) => <mesh {...p} raycast={() => null}><boxGeometry args={size} /><meshBasicMaterial color="#ffe0ae" toneMapped={false} /></mesh>;
const Box = ({ size, color = DARK, rough = 0.7, metal = 0, ...p }) => <mesh {...p}><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={rough} metalness={metal} /></mesh>;

// One lamp that goes where the visitor is: over the doors outside, or in the side room they are visiting.
function FollowLight() {
  const ref = useRef(), step = THREE.MathUtils.smoothstep;
  useFrame(() => {
    const l = ref.current, out = step(cam.z, -1, 3), room = step(Math.abs(cam.x), 4, 9);
    if (room > 0) l.position.set(Math.sign(cam.x) * 13.4, 3.5, ROOM.z); else l.position.set(0, 4, 5);
    l.intensity = Math.max(out * 34, room * 24);
  });
  return <pointLight ref={ref} color="#ffe3bd" intensity={34} distance={13} decay={1.6} position={[0, 4, 5]} />;
}

export function Lights() {
  return (
    <>
      <FollowLight />
      <hemisphereLight args={['#ffe9cf', '#3a2c22', 1.15]} />
      <pointLight position={[0, 4.6, -7]} color="#ffdcae" intensity={46} distance={17} decay={1.7} />
      <pointLight position={[0, 4.6, -19]} color="#ffdcae" intensity={58} distance={20} decay={1.7} />
      <Environment resolution={128} frames={1}>
        <color attach="background" args={['#17110c']} />
        <Lightformer form="ring" intensity={5} color="#ffd9a6" position={[0, 6, -3]} scale={5} rotation-x={Math.PI / 2} />
        <Lightformer intensity={3} color="#fff1dc" position={[-6, 3, 2]} rotation-y={Math.PI / 2} scale={[8, 1.4, 1]} />
        <Lightformer intensity={3} color="#fff1dc" position={[6, 3, 2]} rotation-y={-Math.PI / 2} scale={[8, 1.4, 1]} />
        <Lightformer intensity={1.6} color="#ffe6c4" position={[0, 2, 8]} scale={[7, 3, 1]} rotation-y={Math.PI} />
      </Environment>
    </>
  );
}

function Slats() {
  const ref = useRef();
  const list = useMemo(() => {
    const a = [];
    for (const z of ZONES) {
      const s = SPOT[z.id], w = s.width, n = Math.floor(w / 0.17);
      for (let i = 0; i <= n; i++) a.push([...s.at(-w / 2 + (i * w) / n, 0.05), s.rotY, z.id === 'fashion' ? 4 : 3.1]);
    }
    return a;
  }, []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    list.forEach(([x, z, r, h], i) => { o.position.set(x, 0.35 + h / 2, z); o.rotation.y = r; o.scale.y = h; o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix); });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [list]);
  return <instancedMesh ref={ref} args={[null, null, list.length]} raycast={() => null}><boxGeometry args={[0.085, 1, 0.07]} /><meshLambertMaterial map={slatTexture()} color="#b39a86" /></instancedMesh>;
}

const RING = [[2.1, 4.45], [1.5, 4.1], [0.95, 3.78]];
function Chandelier({ z, lift = 0 }) {
  return (
    <group position={[0, 0, z]}>
      {RING.map(([r, y0], i) => [r, y0 + (H - 0.35 - y0) * lift, i]).map(([r, y, i]) => (
        <group key={r} position={[0, y, 0]}>
          <mesh rotation-x={Math.PI / 2} raycast={() => null}><torusGeometry args={[r, 0.035, 8, 72]} /><meshBasicMaterial color="#ffe6bd" toneMapped={false} /></mesh>
          <mesh rotation-x={Math.PI / 2} position-y={0.05} raycast={() => null}><torusGeometry args={[r, 0.05, 8, 72]} /><meshStandardMaterial color="#8a6536" metalness={0.9} roughness={0.35} /></mesh>
          {i === 0 && [0, 1, 2].map(k => { const a = (k * Math.PI * 2) / 3 + 0.5; return <mesh layers={1} key={k} position={[Math.cos(a) * r, (H - y) / 2, Math.sin(a) * r]} raycast={() => null}><cylinderGeometry args={[0.008, 0.008, H - y, 4]} /><meshBasicMaterial color="#6b5a45" /></mesh>; })}
        </group>
      ))}
      <Glow size={[9, 9]} position={[0, H - 0.03, 0]} rotation-x={Math.PI / 2} opacity={0.5} />
      <Glow layers={1} size={[7, 7]} position={[0, 0.012, 0]} rotation-x={-Math.PI / 2} opacity={0.13} />
    </group>
  );
}

function Downlights() {
  const ref = useRef();
  const pts = useMemo(() => [-3, -8.5, -13, -17.5, -23, -27.5].flatMap(z => [-6.6, -3.4, 3.4, 6.6].map(x => [x, z])), []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4().makeRotationX(Math.PI / 2);
    pts.forEach(([x, z], i) => { m.setPosition(x, H - 0.02, z); ref.current.setMatrixAt(i, m); });
    ref.current.computeBoundingSphere();
  }, [pts]);
  return <instancedMesh ref={ref} args={[null, null, pts.length]} raycast={() => null}><circleGeometry args={[0.13, 20]} /><meshBasicMaterial color="#fff0d8" toneMapped={false} /></instancedMesh>;
}

function ZoneSet({ zone, onZone }) {
  const s = SPOT[zone.id], fashion = zone.id === 'fashion', w = s.width, top = fashion ? 4.45 : 3.5;
  const go = e => { if (e.delta > 8) return; e.stopPropagation(); onZone(zone.id); };
  const over = v => e => { e.stopPropagation(); document.body.style.cursor = v; };
  const hit = { onClick: go, onPointerOver: over('pointer'), onPointerOut: over('') };
  return (
    <group position={[s.x, 0, s.z]} rotation-y={s.rotY}>
      <mesh position={[0, 0.35 + (top - 0.35) / 2, 0.012]} {...hit}><planeGeometry args={[w + 0.1, top - 0.35]} /><meshStandardMaterial color="#2a1b12" roughness={0.9} /></mesh>
      <Strip size={[w + 0.3, 0.035, 0.06]} position={[0, top + 0.06, 0.06]} />
      <Strip size={[0.035, top - 0.3, 0.06]} position={[-w / 2 - 0.13, 0.35 + (top - 0.35) / 2, 0.06]} />
      <Strip size={[0.035, top - 0.3, 0.06]} position={[w / 2 + 0.13, 0.35 + (top - 0.35) / 2, 0.06]} />
      <Glow map={washTexture()} size={[w * 1.25, H - 0.6]} position={[0, (H - 0.6) / 2 + 0.6, 0.02]} opacity={fashion ? 0.3 : 0.42} color="#ffbd78" />
      <mesh position={[0, fashion ? 5.05 : 4.1, 0.03]} {...hit}><planeGeometry args={[4.8, 1.2]} /><meshBasicMaterial map={signTexture(zone.label, { glow: 26, sub: zone.line, size: 104 })} transparent depthWrite={false} toneMapped={false} /></mesh>
      {/* platform with a light line under its edge */}
      <group position={[0, 0, fashion ? 3 : 1.75]}>
        <Box size={[fashion ? 15.4 : w, 0.1, fashion ? 1.7 : 2.7]} position={[0, 0.07, 0]} color="#241b15" rough={0.55} {...hit} />
        <Strip size={[fashion ? 15.4 : w, 0.022, 0.022]} position={[0, 0.045, (fashion ? 0.85 : 1.35) + 0.012]} />
        <Glow layers={1} size={[(fashion ? 15.4 : w) * 1.2, 2.2]} rotation-x={-Math.PI / 2} position={[0, 0.014, fashion ? 1.2 : 1.7]} opacity={0.2} />
      </group>
      {!fashion && (
        <group position={[-s.side * -3.05, 3.75, 3.9]} rotation-y={-s.rotY}>
          <Box size={[2.5, 0.56, 0.07]} color="#0b0908" {...hit} />
          <mesh position-z={0.037} raycast={() => null}><planeGeometry args={[2.5, 0.56]} /><meshBasicMaterial map={signTexture(zone.label, { bg: '#0b0908', size: 96, h: 230 })} toneMapped={false} /></mesh>
          <mesh position-z={-0.037} rotation-y={Math.PI} raycast={() => null}><planeGeometry args={[2.5, 0.56]} /><meshBasicMaterial map={signTexture(zone.label, { bg: '#0b0908', size: 96, h: 230 })} toneMapped={false} /></mesh>
          {[-1, 1].map(k => <mesh layers={1} key={k} position={[k, (H - 3.75) / 2 + 0.28, 0]} raycast={() => null}><cylinderGeometry args={[0.008, 0.008, H - 3.75 - 0.56, 4]} /><meshBasicMaterial color="#6b5a45" /></mesh>)}
        </group>
      )}
    </group>
  );
}

const Wall = ({ args, color = WALL, ...p }) => <mesh {...p} raycast={() => null}><planeGeometry args={args} /><meshStandardMaterial color={color} roughness={0.92} /></mesh>;

// A long wall with the doorway to its side room.
function DoorWall({ room, onZone }) {
  const { side, x, rotY } = ROOM_AT[room.id], a = ROOM.z + ROOM.door / 2, b = ROOM.z - ROOM.door / 2, over = H - ROOM.doorH;
  const go = e => { if (e.delta > 8) return; e.stopPropagation(); onZone(room.id); };
  const point = v => e => { e.stopPropagation(); document.body.style.cursor = v; };
  const hit = { onClick: go, onPointerOver: point('pointer'), onPointerOut: point('') };
  const sign = signTexture(room.label, { bg: '#0b0908', size: 84, h: 230 });
  return (
    <>
      <Wall args={[-a, H]} position={[x, H / 2, a / 2]} rotation-y={rotY} />
      <Wall args={[D + b, H]} position={[x, H / 2, (b - D) / 2]} rotation-y={rotY} />
      <Wall args={[ROOM.door, over]} position={[x, H - over / 2, ROOM.z]} rotation-y={rotY} />
      <group position={[x, 0, ROOM.z]} rotation-y={rotY}>
        {[-1, 1].map(k => <Box key={k} size={[0.14, ROOM.doorH, 0.3]} position={[k * (ROOM.door / 2 + 0.02), ROOM.doorH / 2, 0]} color="#9a7340" metal={0.9} rough={0.34} />)}
        <Box size={[ROOM.door + 0.18, 0.14, 0.3]} position={[0, ROOM.doorH + 0.02, 0]} color="#9a7340" metal={0.9} rough={0.34} />
        <Strip size={[ROOM.door + 0.3, 0.035, 0.05]} position={[0, ROOM.doorH + 0.14, 0.14]} />
        <Glow map={washTexture()} size={[4.6, 2.4]} position={[0, 4.3, 0.02]} opacity={0.35} color="#ffbd78" />
        <mesh position={[0, 4.05, 0.03]} {...hit}><planeGeometry args={[5, 1.25]} /><meshBasicMaterial map={signTexture(room.label, { glow: 26, sub: room.line, size: 88 })} transparent depthWrite={false} toneMapped={false} /></mesh>
        <mesh position={[0, ROOM.doorH / 2, 0]} {...hit}><planeGeometry args={[ROOM.door, ROOM.doorH]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
      </group>
      {/* hanging sign that can be read from the entrance */}
      <group position={[side * 7.5, 3.75, ROOM.z + 2.3]}>
        <Box size={[2.6, 0.58, 0.07]} color="#0b0908" {...hit} />
        <mesh position-z={0.037} raycast={() => null}><planeGeometry args={[2.6, 0.58]} /><meshBasicMaterial map={sign} toneMapped={false} /></mesh>
        {[-1, 1].map(k => <mesh layers={1} key={k} position={[k, (H - 3.75) / 2 + 0.28, 0]} raycast={() => null}><cylinderGeometry args={[0.008, 0.008, H - 3.75 - 0.56, 4]} /><meshBasicMaterial color="#6b5a45" /></mesh>)}
      </group>
    </>
  );
}

export default memo(function Room({ low, onZone }) {
  const all = useRef();
  // nothing in here moves, so skip the per-frame position maths
  useLayoutEffect(() => all.current.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; }), []);
  return (
    <group ref={all}>
      <Floor low={low} />
      {ROOMS.map(r => <DoorWall key={r.id} room={r} onZone={onZone} />)}
      <Wall args={[W * 2, H]} position={[0, H / 2, -D]} />
      <Wall args={[W * 2, D]} position={[0, H, -D / 2]} rotation-x={Math.PI / 2} color="#2b221b" />
      {[-1, 1].map(s => <Strip key={s} size={[0.05, 0.05, D - 0.6]} position={[s * (W - 0.6), H - 0.03, -D / 2]} />)}
      {[-1, 1].map(s => <Glow key={s} size={[2.4, D]} rotation-x={Math.PI / 2} position={[s * (W - 0.9), H - 0.05, -D / 2]} opacity={0.25} />)}
      <Slats />
      <Downlights />
      <Chandelier z={-8} />
      <Chandelier z={-17.5} lift={0.75} />
      {ZONES.map(z => <ZoneSet key={z.id} zone={z} onZone={onZone} />)}
    </group>
  );
});
export { Box, Strip, Wall, GLASS_W };

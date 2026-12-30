// Drawn headphones for the "See inside" view. They explain how the parts fit; they are not a scan
// of the product, and the interface says so.
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useStore } from '../store';
import { hero } from './rig';

const Q = Math.PI / 2;
class Arc extends THREE.Curve {
  constructor(r, from, to) { super(); Object.assign(this, { r, from, to }); }
  getPoint(t, v = new THREE.Vector3()) { const a = this.from + (this.to - this.from) * t; return v.set(Math.cos(a) * this.r, Math.sin(a) * this.r * 1.06, 0); }
}
// A flat band bent into an arc
const band = (r, d, w, from, to) => {
  const s = new THREE.Shape(), k = Math.min(w, d) * 0.45, x = d / 2, y = w / 2;
  s.moveTo(-x + k, -y); s.lineTo(x - k, -y); s.quadraticCurveTo(x, -y, x, -y + k); s.lineTo(x, y - k); s.quadraticCurveTo(x, y, x - k, y); s.lineTo(-x + k, y); s.quadraticCurveTo(-x, y, -x, y - k); s.lineTo(-x, -y + k); s.quadraticCurveTo(-x, -y, -x + k, -y);
  return new THREE.ExtrudeGeometry(s, { steps: 60, extrudePath: new Arc(r, from, to), curveSegments: 6 });
};
const lathe = pts => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(28).map(p => p.setX(Math.max(0, p.x))), 56);

const Label = ({ children, extra, ...p }) => { const on = useStore(s => s.inside && s.exploded); return <Html center zIndexRange={[3, 0]} {...p}><span className={extra ? 'part extra' : 'part'} style={{ opacity: on ? 1 : 0, transition: 'opacity .4s' }}>{children}</span></Html>; };

export default function Headphones({ color }) {
  const parts = useRef([]);
  const g = useMemo(() => ({
    band: band(1, 0.3, 0.07, 0.16, Math.PI - 0.16),
    pad: band(0.94, 0.24, 0.08, 0.5, Math.PI - 0.5),
    cup: lathe([[0, 0.2], [0.24, 0.2], [0.38, 0.17], [0.45, 0.1], [0.47, 0], [0.45, -0.06], [0.4, -0.08]]),
    cap: lathe([[0, 0.045], [0.18, 0.04], [0.27, 0.02], [0.28, 0]]),
    frame: lathe([[0, 0], [0.36, 0], [0.38, 0.02], [0.38, 0.05], [0.3, 0.06]]),
    cone: lathe([[0.02, -0.02], [0.1, -0.03], [0.24, 0.035], [0.29, 0.05], [0.31, 0.03]]),
    cushion: new THREE.TorusGeometry(0.31, 0.125, 20, 56),
  }), []);
  const m = useMemo(() => {
    const mat = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, forceSinglePass: true, envMapIntensity: 2.4, ...o });
    return {
      shell: new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.18, envMapIntensity: 2, side: THREE.DoubleSide }),
      soft: mat({ color: '#2a2725', roughness: 0.85 }), steel: mat({ color: '#c8c6c2', roughness: 0.28, metalness: 1 }),
      copper: mat({ color: '#d08a4e', roughness: 0.3, metalness: 1 }), cone: mat({ color: '#3a3532', roughness: 0.55, metalness: 0.2 }), board: mat({ color: '#1f5a44', roughness: 0.6 }),
    };
  }, [color]);
  useFrame(() => { for (const p of parts.current) if (p) { const [x, y, z] = p.userData.out; p.position.set(x * hero.explode, y * hero.explode, z * hero.explode); } });
  let i = 0;
  const part = (...out) => { const n = i++; return { ref: r => { parts.current[n] = r; }, userData: { out } }; };
  return (
    <group position-y={-0.32} scale={0.5}>
      <group {...part(0, 0.62, 0)}><mesh geometry={g.band} material={m.shell} /><Label position={[0, 1.24, 0]}>Headband</Label></group>
      <group {...part(0, 0.24, 0)}><mesh geometry={g.pad} material={m.soft} /><Label position={[0, 0.78, 0]}>Head cushion</Label></group>
      {[-1, 1].map(s => (
        <group key={s} position={[s * 1, -0.18, 0]} rotation-z={s * 0.06}>
          <group {...part(0, 0.3, 0)}><mesh material={m.steel} position={[0, 0.36, 0]}><boxGeometry args={[0.035, 0.5, 0.13]} /></mesh>{s > 0 && <Label position={[0.52, 0.52, 0]}>Size slider</Label>}</group>
          <group {...part(s * 1.42, 0, 0)}><mesh geometry={g.cap} material={m.steel} position-x={s * 0.2} rotation-z={-s * Q} /></group>
          <group {...part(s * 1, 0, 0)}><mesh geometry={g.cup} material={m.shell} rotation-z={-s * Q} />{s < 0 && <Label position={[0, -0.7, 0]}>Ear cup</Label>}</group>
          <group {...part(s * 0.62, 0, 0)}>
            <mesh material={m.board} position-x={s * 0.02} rotation-z={Q}><cylinderGeometry args={[0.25, 0.25, 0.02, 40]} /></mesh>
            {[[0.1, 0.09], [-0.09, -0.1], [0.08, -0.12]].map(([y, z], k) => <mesh key={k} material={k ? m.steel : m.copper} position={[s * 0.045, y, z]}><boxGeometry args={[0.03, 0.07, 0.09]} /></mesh>)}
            {s > 0 && <Label extra position={[0, -0.92, 0]}>Electronics</Label>}
          </group>
          <group {...part(s * 0.24, 0, 0)}>
            <mesh geometry={g.frame} material={m.steel} rotation-z={s * Q} position-x={-s * 0.02} />
            <mesh geometry={g.cone} material={m.cone} rotation-z={s * Q} position-x={-s * 0.05} />
            <mesh material={m.copper} position-x={-s * 0.06}><sphereGeometry args={[0.07, 20, 14]} /></mesh>
            {s < 0 && <Label position={[0, 0.58, 0]}>Speaker driver</Label>}
          </group>
          <group {...part(-s * 0.34, 0, 0)}><mesh geometry={g.cushion} material={m.soft} position-x={-s * 0.14} rotation-y={Q} />{s > 0 && <Label position={[-0.14, -0.62, 0]}>Ear cushion</Label>}</group>
        </group>
      ))}
    </group>
  );
}

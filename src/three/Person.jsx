// A simple standing figure: the two watchmen, the manager and the fitting room model.
// Metres, feet at y=0, facing +z. Hands are placed with two-bone IK, so a pose is just where the hands go.
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
export const mat = (color, rough = 0.8, metal = 0) => once(`m${color}${rough}${metal}`, () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
const cloth = c => (c.isTexture ? once('t' + c.uuid, () => new THREE.MeshStandardMaterial({ map: c, roughness: 0.88 })) : mat(c));
const tube = (a, b, h) => once(`c${a},${b},${h}`, () => new THREE.CylinderGeometry(a, b, h, 20));
const ball = once('ball', () => new THREE.SphereGeometry(1, 24, 18));
const cube = once('cube', () => new THREE.BoxGeometry(1, 1, 1));
const ring = once('ring', () => new THREE.TorusGeometry(1, 0.3, 10, 28));
const smile = once('smile', () => new THREE.TorusGeometry(0.025, 0.0042, 8, 20, Math.PI));
const scalp = once('scalp', () => new THREE.SphereGeometry(1, 72, 40, 0, Math.PI * 2, 0, 1.62));

// Turned shape through [height, radius] points. The middle of the texture faces forward.
const turned = (key, pts) => once(key, () => {
  const curve = new THREE.CatmullRomCurve3(pts.map(([y, r]) => new THREE.Vector3(r, y, 0)), false, 'centripetal');
  const g = new THREE.LatheGeometry(curve.getPoints(56).map(p => new THREE.Vector2(Math.max(0.0001, p.x), p.y)), 56, -Math.PI);
  const y0 = pts[0][0], y1 = pts.at(-1)[0], pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - y0) / (y1 - y0));
  return g;
});
const UPPER = [[1.06, 0.158], [1.2, 0.18], [1.32, 0.194], [1.395, 0.19], [1.435, 0.168], [1.468, 0.1], [1.5, 0.056]];
export const torso = (hem = 0.8, flare = 0.176) => turned(`torso${hem},${flare}`, [[hem, flare], ...(hem < 0.94 ? [[0.95, 0.174]] : []), ...UPPER]);
const hips = turned('hips', [[0.77, 0.12], [0.8, 0.158], [0.86, 0.156], [0.94, 0.13]]);
const skull = turned('skull', [[-0.128, 0.001], [-0.122, 0.034], [-0.09, 0.066], [-0.04, 0.089], [0.02, 0.1], [0.07, 0.094], [0.11, 0.06], [0.126, 0.001]]);

const Mesh = ({ g, m, s = 1, p, r }) => <mesh geometry={g} material={m} scale={s} position={p} rotation={r} raycast={() => null} />;

const Head = ({ skin, hair, style }) => {
  const sk = mat(skin, 0.62), hr = mat(hair, 0.75);
  return (
    <>
      <Mesh g={skull} m={sk} s={[1, 1, 1.12]} />
      {[-1, 1].map(k => (
        <group key={k}>
          <Mesh g={ball} m={mat('#f6f2ec', 0.4)} s={[0.0155, 0.0095, 0.008]} p={[k * 0.036, 0.014, 0.1]} />
          <Mesh g={ball} m={mat('#241812', 0.3)} s={[0.0078, 0.0085, 0.006]} p={[k * 0.036, 0.014, 0.1055]} />
          <Mesh g={cube} m={hr} s={[0.034, 0.0065, 0.008]} p={[k * 0.037, 0.04, 0.1]} r={[0, k * 0.3, k * -0.02]} />
          <Mesh g={ball} m={sk} s={[0.014, 0.027, 0.018]} p={[k * 0.1, 0.004, -0.004]} />
        </group>
      ))}
      <Mesh g={ball} m={sk} s={[0.0125, 0.024, 0.016]} p={[0, -0.014, 0.108]} />
      <Mesh g={smile} m={mat(style === 'long' ? '#a8433f' : '#84483b', 0.6)} p={[0, -0.047, 0.0935]} r={[0.25, 0, Math.PI]} s={[1, 0.62, 1]} />
      <Mesh g={scalp} m={hr} s={[0.107, 0.112, 0.12]} p={[0, 0.024, -0.007]} r={[-0.34, 0, 0]} />
      {style === 'long' && <><Mesh g={ball} m={hr} s={[0.105, 0.19, 0.062]} p={[0, -0.09, -0.078]} />{[-1, 1].map(k => <Mesh key={k} g={ball} m={hr} s={[0.028, 0.125, 0.05]} p={[k * 0.099, -0.06, -0.018]} />)}</>}
      {style === 'cap' && (
        <group position={[0, 0.082, 0]} rotation-x={-0.06}>
          <Mesh g={tube(0.114, 0.111, 0.04)} m={mat('#12131a', 0.5)} s={[1, 1, 1.1]} />
          <Mesh g={tube(0.112, 0.112, 0.008)} m={mat('#e9bd63', 0.35, 0.7)} s={[1.03, 1, 1.13]} p={[0, 0.012, 0]} />
          <Mesh g={tube(0.146, 0.114, 0.05)} m={mat('#34507f')} s={[1, 1, 1.08]} p={[0, 0.044, 0]} />
          <Mesh g={ball} m={mat('#34507f')} s={[0.146, 0.022, 0.157]} p={[0, 0.068, 0]} />
          <Mesh g={ball} m={mat('#0c0d12', 0.25)} s={[0.092, 0.009, 0.07]} p={[0, -0.018, 0.112]} r={[0.32, 0, 0]} />
          <Mesh g={ball} m={mat('#e9bd63', 0.3, 0.8)} s={[0.02, 0.022, 0.008]} p={[0, 0.034, 0.137]} />
        </group>
      )}
    </>
  );
};

function Leg({ k, look }) {
  const { legs, skin, shoes = '#17120f' } = look, sk = mat(skin, 0.62), x = k * 0.088;
  const bare = !legs || legs.shorts, m = legs && cloth(legs.cloth);
  return (
    <group position-x={x}>
      {bare && <Mesh g={tube(0.066, 0.042, 0.8)} m={sk} p={[0, 0.47, 0]} />}
      {legs && (legs.shorts ? <Mesh g={tube(0.086, 0.096, 0.32)} m={m} p={[0, 0.64, 0]} /> : <Mesh g={tube(legs.wide ? 0.09 : 0.082, legs.wide ? 0.115 : 0.06, 0.75)} m={m} p={[k * (legs.wide ? 0.01 : 0), 0.435, 0]} />)}
      <Mesh g={ball} m={mat(shoes, 0.4)} s={[0.048, 0.05, 0.125]} p={[0, 0.04, 0.045]} />
      <Mesh g={cube} m={mat(look.sole || '#0b0908')} s={[0.084, 0.018, 0.22]} p={[0, 0.009, 0.045]} />
    </group>
  );
}

const L1 = 0.285, L2 = 0.27, DOWN = new THREE.Vector3(0, -1, 0);
const dir = new THREE.Vector3(), pole = new THREE.Vector3(), elbow = new THREE.Vector3(), t = new THREE.Vector3();
function place(k, shoulder, hand, up, low) {
  dir.copy(hand).sub(shoulder);
  const d = Math.min(dir.length(), L1 + L2 - 0.004); dir.normalize();
  t.copy(shoulder).addScaledVector(dir, d);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  pole.set(k * 0.8, -0.45, -0.55); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
  elbow.copy(shoulder).addScaledVector(dir, a).addScaledVector(pole, h);
  up.quaternion.setFromUnitVectors(DOWN, dir.copy(elbow).sub(shoulder).normalize());
  low.position.copy(elbow); low.quaternion.setFromUnitVectors(DOWN, dir.copy(t).sub(elbow).normalize());
}

const REST = k => [k * 0.268, 0.88, 0.05];
// pose(out, clock): set out.right / out.left (the figure's own hands), out.turn and out.nod (head)
export default function Person({ look, pose, size = 1, ...rest }) {
  const arms = useRef([]), fores = useRef([]), head = useRef(), chest = useRef();
  const now = useMemo(() => ({ hands: [-1, 1].map(k => new THREE.Vector3(...REST(k))), turn: 0, nod: 0 }), []);
  const shoulders = useMemo(() => [-1, 1].map(k => new THREE.Vector3(k * 0.187, 1.385, 0)), []);
  const out = useMemo(() => ({}), []);
  useFrame(({ clock }, dt) => {
    const c = clock.elapsedTime, damp = THREE.MathUtils.damp;
    out.right = null; out.left = null; out.turn = 0; out.nod = 0;
    pose?.(out, c);
    [out.right, out.left].forEach((to, i) => {
      const [x, y, z] = to || REST(i * 2 - 1), h = now.hands[i];
      h.set(damp(h.x, x, 7, dt), damp(h.y, y + Math.sin(c * 1.5) * 0.004, 7, dt), damp(h.z, z, 7, dt));
      place(i * 2 - 1, shoulders[i], h, arms.current[i], fores.current[i]);
    });
    now.turn = damp(now.turn, out.turn, 5, dt); now.nod = damp(now.nod, out.nod, 6, dt);
    head.current.rotation.set(now.nod, now.turn, 0);
    chest.current.scale.z = 0.66 * (1 + Math.sin(c * 1.5) * 0.008);
  });
  const { skin, top, sleeve, sleeveLength = 'long', gloves, legs, neck, hem, flare, sash } = look;
  const sk = mat(skin, 0.62), sl = cloth(sleeve || top), hand = gloves ? mat(gloves) : sk, bareArm = sleeveLength === 'short';
  return (
    <group {...rest} scale={size}>
      <Leg k={-1} look={look} /><Leg k={1} look={look} />
      {legs && <Mesh g={hips} m={cloth(legs.cloth)} s={[1, 1, 0.68]} />}
      <group ref={chest}><Mesh g={torso(hem, flare)} m={cloth(top)} /></group>
      <Mesh g={tube(0.05, 0.056, 0.13)} m={sk} p={[0, 1.53, 0]} />
      {neck === 'collar' && <Mesh g={ring} m={sl} s={[0.056, 0.05, 0.075]} p={[0, 1.497, 0.004]} r={[Math.PI / 2 + 0.16, 0, 0]} />}
      {neck === 'high' && <Mesh g={tube(0.066, 0.076, 0.07)} m={sl} p={[0, 1.505, 0]} />}
      {neck === 'hood' && <><Mesh g={ring} m={sl} s={[0.082, 0.07, 0.12]} p={[0, 1.485, 0]} r={[Math.PI / 2 + 0.3, 0, 0]} /><Mesh g={ball} m={sl} s={[0.115, 0.1, 0.06]} p={[0, 1.43, -0.115]} /></>}
      {neck === 'shirt' && <Mesh g={ring} m={mat('#f4f1ea')} s={[0.052, 0.046, 0.075]} p={[0, 1.5, 0.004]} r={[Math.PI / 2 + 0.16, 0, 0]} />}
      {sash && <><Mesh g={cube} m={cloth(sash)} s={[0.15, 0.78, 0.012]} p={[0.12, 1.06, -0.15]} r={[-0.06, 0, 0]} /><Mesh g={ball} m={cloth(sash)} s={[0.08, 0.03, 0.13]} p={[0.125, 1.445, -0.02]} r={[0, 0, -0.35]} /></>}
      <group ref={head} position={[0, 1.665, 0.008]}><Head {...look} /></group>
      {[-1, 1].map((k, i) => (
        <group key={k}>
          <group ref={g => { arms.current[i] = g; }} position={shoulders[i]}>
            <Mesh g={ball} m={sl} s={[0.0575, 0.045, 0.058]} />
            {bareArm ? <><Mesh g={tube(0.056, 0.063, 0.2)} m={sl} p={[0, -0.095, 0]} /><Mesh g={tube(0.043, 0.038, L1)} m={sk} p={[0, -L1 / 2, 0]} /></> : <Mesh g={tube(0.059, 0.049, L1)} m={sl} p={[0, -L1 / 2, 0]} />}
            {look.epaulettes && <Mesh g={cube} m={mat('#e9bd63', 0.4, 0.6)} s={[0.075, 0.014, 0.085]} p={[k * -0.018, 0.05, 0]} />}
          </group>
          <group ref={g => { fores.current[i] = g; }}>
            <Mesh g={ball} m={bareArm ? sk : sl} s={bareArm ? 0.0385 : 0.049} />
            <Mesh g={bareArm ? tube(0.038, 0.029, L2 - 0.03) : tube(0.049, 0.04, L2 - 0.03)} m={bareArm ? sk : sl} p={[0, -(L2 - 0.03) / 2, 0]} />
            <Mesh g={ball} m={hand} s={[0.03, 0.056, 0.04]} p={[0, -L2 - 0.015, 0]} />
            <Mesh g={ball} m={hand} s={[0.013, 0.032, 0.014]} p={[0, -L2, 0.036]} r={[-0.4, 0, 0]} />
          </group>
        </group>
      ))}
    </group>
  );
}

import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useStore } from '../store';
import { DOOR_H, GLASS_W } from './layout';
import { cam, doors, enter, guards } from './rig';
import { signTexture } from './textures';
import { Box, Glow, Strip } from './Room';
import Person from './Person';
import { guardTexture } from './garments';

const FACE = '#100d0b', BRASS = '#9a7340', P = 1.6; // P: width of one door
const Bar = p => <Box color={BRASS} metal={0.9} rough={0.34} {...p} />;
const Glass = ({ w, h = DOOR_H, ...p }) => (
  <mesh {...p} raycast={() => null}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#cfe0e6" transparent opacity={0.09} roughness={0.04} metalness={1} envMapIntensity={1.6} depthWrite={false} /></mesh>
);

function Door({ side }) {
  const ref = useRef();
  useFrame(() => { ref.current.position.x = side * (P / 2 + doors.open * (P - 0.06)); });
  const h = DOOR_H - 0.06;
  return (
    <group ref={ref} position={[side * P / 2, 0, -0.1]}>
      <Glass w={P} h={h} position-y={h / 2} />
      {[-1, 1].map(s => <Bar key={s} size={[0.06, h, 0.05]} position={[s * (P / 2 - 0.03), h / 2, 0]} />)}
      <Bar size={[P, 0.07, 0.05]} position={[0, h - 0.04, 0]} />
      <Bar size={[P, 0.12, 0.05]} position={[0, 0.06, 0]} />
      <Bar size={[0.035, 1.3, 0.035]} position={[-side * (P / 2 - 0.16), 1.35, 0.08]} />
    </group>
  );
}

// Two watchmen, one each side of the doors. They salute, then show the visitor in.
const GX = 2.25, GZ = 0.95;
function Guard({ side, skin }) {
  const look = { skin, hair: '#1c1512', style: 'cap', top: guardTexture(), sleeve: '#34507f', gloves: '#f3efe6', neck: 'collar', epaulettes: true, legs: { cloth: '#1f2c49' }, shoes: '#0b0b0e' };
  const pose = o => {
    const dx = cam.x - side * GX, dz = cam.z - GZ;
    o.turn = Math.max(-0.9, Math.min(0.9, Math.atan2(dx, Math.max(0.4, dz)) + side * 0.12));
    if (guards.salute) o.right = [-0.105, 1.715, 0.135];
    if (guards.welcome) {
      // the hand nearer the doors points the way in, the other rests behind the back
      const inner = side < 0 ? 'left' : 'right', outer = side < 0 ? 'right' : 'left';
      o[inner] = [-side * 0.6, 1.16, 0.2]; o[outer] = [side * 0.16, 0.98, -0.2]; o.nod = 0.14;
    }
  };
  return <group position={[side * GX, 0, GZ]} rotation-y={-side * 0.12}><Person look={look} pose={pose} size={1.04} /><Glow layers={1} size={[1.5, 1.5]} rotation-x={-Math.PI / 2} position-y={0.012} opacity={0.22} /></group>;
}

export default memo(function Entrance() {
  const g = useRef();
  // once inside with the camera facing in, the storefront is behind the visitor
  useFrame(({ camera }) => { g.current.visible = camera.position.z > -0.5 || Math.abs(camera.rotation.y) > 0.75; });
  const click = e => { if (useStore.getState().place !== 'outside' || e.delta > 8) return; e.stopPropagation(); enter(); };
  const half = GLASS_W / 2, pane = half - P;
  return (
    <group ref={g} onClick={click}>
      {[-1, 1].map(s => <Box key={s} size={[24, 12, 0.4]} position={[s * (half + 12), 6, 0]} color={FACE} rough={0.55} />)}
      <Box size={[GLASS_W, 12 - DOOR_H, 0.4]} position={[0, DOOR_H + (12 - DOOR_H) / 2, 0]} color={FACE} rough={0.55} />
      <Strip size={[60, 0.045, 0.05]} position={[0, DOOR_H + 0.42, 0.23]} />
      <Glow size={[34, 1.7]} position={[0, DOOR_H + 0.42, 0.215]} opacity={0.22} />
      <Bar size={[GLASS_W, 0.1, 0.42]} position={[0, DOOR_H - 0.02, 0.01]} />
      {/* sign */}
      <Glow size={[14, 5.6]} position={[0, 5.75, 0.21]} opacity={0.2} color="#ffb262" />
      <mesh position={[0, 5.75, 0.26]}><planeGeometry args={[10, 2]} /><meshBasicMaterial map={signTexture('PROXERA MALL', { size: 196, weight: 300, glow: 52, w: 2560, h: 512, spacing: 0.1, color: '#fff2dc' })} transparent depthWrite={false} toneMapped={false} /></mesh>
      {/* glazing either side of the doors */}
      {[-1, 1].map(s => (
        <group key={s}>
          <Glass w={pane} position={[s * (P + pane / 2), DOOR_H / 2, 0]} />
          {[P + 0.03, P + pane / 2, half - 0.03].map(x => <Bar key={x} size={[0.06, DOOR_H, 0.1]} position={[s * x, DOOR_H / 2, 0]} />)}
          <Bar size={[pane, 0.16, 0.12]} position={[s * (P + pane / 2), 0.08, 0]} />
        </group>
      ))}
      <Door side={-1} /><Door side={1} />
      <Guard side={-1} skin="#b88a6c" /><Guard side={1} skin="#94694f" />
    </group>
  );
});

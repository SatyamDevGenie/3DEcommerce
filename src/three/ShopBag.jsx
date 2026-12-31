// The Proxera Mall paper bag. Base at y=0, 0.42 tall.
import * as THREE from 'three';
import { PRODUCTS } from '../data';
import { ratio, usePhoto } from './Products';
import { canvasTexture, FONT } from './textures';

const W = 0.36, H = 0.42, D = 0.17, T = 0.006;
const face = () => canvasTexture('bagface', 432, 504, (g, w, h) => {
  g.fillStyle = '#ffcf8f'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#241603'; g.lineWidth = 5; g.strokeRect(26, 26, w - 52, h - 52);
  g.fillStyle = '#241603'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `400 56px ${FONT.display}`; g.fillText('Proxera', w / 2, h * 0.46);
  g.font = `300 40px ${FONT.display}`; g.fillText('Mall', w / 2, h * 0.59);
});
const paper = new THREE.MeshStandardMaterial({ color: '#e0ad68', roughness: 0.85 });
const cord = new THREE.MeshStandardMaterial({ color: '#4a2f16', roughness: 0.7 });
const handle = new THREE.TorusGeometry(0.075, 0.006, 8, 24, Math.PI);

function Peek({ id, i, n }) {
  const p = PRODUCTS[id], map = usePhoto(p), a = p.framed ? map.image.width / map.image.height : ratio(p);
  const h = Math.min(0.32, 0.24 / a);
  return <mesh position={[(i - (n - 1) / 2) * 0.1, H - 0.02, 0.03 - i * 0.035]} rotation-z={(i - (n - 1) / 2) * -0.14}><planeGeometry args={[h * a, h]} /><meshBasicMaterial map={map} transparent alphaTest={0.05} toneMapped={false} color="#ece6dd" /></mesh>;
}

export default function ShopBag({ items = [] }) {
  return (
    <group>
      {[-1, 1].map(s => (
        <group key={s}>
          <mesh position={[0, H / 2, (s * D) / 2]} rotation-y={s < 0 ? Math.PI : 0}><boxGeometry args={[W, H, T]} /><meshStandardMaterial map={face()} roughness={0.8} /></mesh>
          <mesh material={paper} position={[(s * W) / 2, H / 2, 0]}><boxGeometry args={[T, H, D]} /></mesh>
          <mesh geometry={handle} material={cord} position={[0, H - 0.005, (s * D) / 2]} scale-y={1.35} />
        </group>
      ))}
      <mesh material={paper} position-y={T}><boxGeometry args={[W, T, D]} /></mesh>
      {items.map((id, i) => <Peek key={id} id={id} i={i} n={items.length} />)}
    </group>
  );
}

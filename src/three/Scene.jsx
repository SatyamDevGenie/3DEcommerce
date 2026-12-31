import { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { useStore } from '../store';
import Room, { Lights } from './Room';
import Products from './Products';
import Entrance from './Entrance';
import SideRooms from './SideRooms';
import Hero from './Hero';
import { fovFor } from './layout';
import { bag, cam, goZone, hero, look, openProduct, resize, shop } from './rig';

const set = useStore.setState;
THREE.DefaultLoadingManager.onProgress = (_, n, total) => { if (!useStore.getState().ready) set({ progress: 0.25 + 0.65 * (n / total) }); };

function Rig() {
  const { camera, size } = useThree(), studio = useRef();
  useEffect(() => {
    const a = size.width / size.height;
    camera.rotation.order = 'YXZ'; camera.layers.enable(1); // layer 1: details the floor doesn't reflect
    camera.fov = fovFor(a); camera.updateProjectionMatrix(); resize(a);
  }, [camera, size]);
  useFrame((_, dt) => {
    look.yaw = THREE.MathUtils.damp(look.yaw, look.ty, 8, dt); look.pitch = THREE.MathUtils.damp(look.pitch, look.tp, 8, dt);
    camera.position.set(cam.x, cam.y, cam.z);
    camera.rotation.set(cam.pitch + look.pitch, cam.yaw + look.yaw, 0);
    // studio light for models, shining from above the visitor's shoulder
    const l = studio.current; l.intensity = Math.max(hero.solid ? hero.p : hero.model, bag.show) * 2.6;
    l.target.position.copy(camera.position); l.position.set(-1.2, 1.6, 1.4).applyQuaternion(camera.quaternion).add(camera.position); l.target.updateMatrixWorld();
  }, -1);
  return <directionalLight ref={studio} color="#fff3e2" intensity={0} />;
}

// Uploads everything to the graphics card before the curtain lifts, so the walk in doesn't stutter.
function Ready() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let live = true;
    scene.traverse(o => { const m = o.material; for (const k of ['map']) if (m?.[k]) gl.initTexture(m[k]); });
    gl.compile(scene, camera);
    const t = setTimeout(() => live && set({ progress: 1, ready: true }), 350);
    return () => { live = false; clearTimeout(t); };
  }, [gl, scene, camera]);
  return null;
}

const coarse = matchMedia('(pointer: coarse)').matches;
export default function Scene({ paused, onLost }) {
  const max = Math.min(devicePixelRatio, coarse ? 1.75 : 1.5);
  const [dpr, setDpr] = useState(Math.min(max, 1.25));
  return (
    <Canvas dpr={dpr} frameloop={paused ? 'never' : 'always'} camera={{ near: 0.1, far: 70, fov: 45, position: [cam.x, cam.y, cam.z] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene, camera }) => {
        if (import.meta.env.DEV) window.three = { gl, scene, camera, setDpr };
        scene.background = new THREE.Color('#050403');
        gl.toneMappingExposure = 1.05;
        gl.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost(); });
      }}>
      <PerformanceMonitor bounds={() => [38, 56]} flipflops={2} onDecline={() => setDpr(d => Math.max(0.75, d - 0.25))} onIncline={() => setDpr(d => Math.min(max, d + 0.25))} onFallback={() => setDpr(d => Math.min(d, 1))} />
      <Rig />
      <Suspense fallback={null}>
        <Lights />
        <group ref={shop}>
          <Room low={coarse} onZone={goZone} />
          <Entrance />
          <SideRooms />
          <Products onProduct={openProduct} />
        </group>
        <Hero />
        <Ready />
      </Suspense>
    </Canvas>
  );
}

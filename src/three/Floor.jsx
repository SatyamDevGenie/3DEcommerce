import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useStore } from '../store';

// Polished floor. The room is drawn once from below the floor into a small texture, then blurred and
// faded in the shader. The target is flagged like a screen (isXRRenderTarget) so materials keep one
// set of shader settings for both passes; without that Three.js rebuilds them all twice per frame.
const vert = `
uniform mat4 mirror; varying vec4 vUv; varying vec3 vP;
void main(){ vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; vUv = mirror * w; gl_Position = projectionMatrix * viewMatrix * w; }`;
const frag = `
uniform sampler2D map; uniform vec2 px; varying vec4 vUv; varying vec3 vP;
float pool(vec2 c, float r){ vec2 d = (vP.xz - c) / r; return exp(-dot(d,d)); }
void main(){
  vec2 uv = vUv.xy / vUv.w;
  float dist = distance(cameraPosition, vP);
  float b = 1.6 + clamp(dist * .05, 0., 1.);
  vec3 r = texture2D(map, uv, b).rgb * .4;
  r += (texture2D(map, uv + vec2(px.x,px.y)*3., b).rgb + texture2D(map, uv + vec2(-px.x,px.y)*3., b).rgb
      + texture2D(map, uv + vec2(px.x,-px.y)*3., b).rgb + texture2D(map, uv - px*3., b).rgb) * .15;
  float graze = pow(1. - clamp(cameraPosition.y / dist, 0., 1.), 2.);
  float room = smoothstep(.6, -1.4, vP.z);
  vec3 base = mix(vec3(.028,.024,.021), vec3(.125,.098,.078), room);
  base += vec3(.2,.145,.095) * (pool(vec2(0.,-8.), 3.6) + pool(vec2(0.,-17.5), 3.6)) ;
  base += vec3(.16,.115,.07) * pool(vec2(0.,1.2), 2.6);
  // large tiles
  vec2 t = abs(fract(vec2(vP.x + .9, vP.z) / 1.8) - .5) * 1.8; float w = .004 + dist * .0011;
  float seam = (1. - smoothstep(0., w, .9 - max(t.x, t.y))) * exp(-dist * .12);
  vec3 c = base * (1. - seam * .45) + r * (.2 + .42 * graze);
  gl_FragColor = vec4(c, 1.);
}`;

export default function Floor({ low }) {
  const mesh = useRef(), size = useThree(s => s.size);
  const { target, eye, material } = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(16, 16, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, colorSpace: THREE.SRGBColorSpace });
    target.isXRRenderTarget = true;
    const material = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, toneMapped: false, uniforms: { map: { value: target.texture }, mirror: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() } } });
    return { target, material, eye: new THREE.PerspectiveCamera() };
  }, []);
  useEffect(() => () => { target.dispose(); material.dispose(); }, [target, material]);
  useEffect(() => {
    const h = low ? 384 : 512, w = Math.max(128, Math.min(1024, Math.round((h * size.width) / size.height)));
    target.setSize(w, h); material.uniforms.px.value.set(1 / w, 1 / h);
  }, [size, low, target, material]);
  useFrame(({ gl, scene, camera }) => {
    const s = useStore.getState();
    if (s.heroId != null && s.settled) return; // the room is dimmed and still behind an open product
    eye.projectionMatrix.copy(camera.projectionMatrix); eye.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    eye.position.set(camera.position.x, -camera.position.y, camera.position.z);
    eye.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ');
    eye.updateMatrixWorld();
    material.uniforms.mirror.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    mesh.current.visible = false;
    gl.setRenderTarget(target); gl.clear(); gl.render(scene, eye); gl.setRenderTarget(null);
    mesh.current.visible = true;
  });
  return <mesh ref={mesh} material={material} rotation-x={-Math.PI / 2} position={[0, 0, -7]} raycast={() => null}><planeGeometry args={[60, 56]} /></mesh>;
}

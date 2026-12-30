import * as THREE from 'three';

const cache = new Map();
export function canvasTexture(key, w, h, draw) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

export const FONT = { display: 'Unbounded, sans-serif', text: 'Manrope, sans-serif' };

export function signTexture(text, { size = 120, weight = 400, color = '#ffe7c2', glow = 0, sub, bg, w = 1024, h = 256, spacing = 0.04 } = {}) {
  return canvasTexture(['sign', text, size, weight, color, glow, sub, bg, w, h, spacing].join('|'), w, h, g => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color;
    g.font = `${weight} ${size}px ${FONT.display}`;
    g.letterSpacing = `${size * spacing}px`;
    const y = sub ? h * 0.4 : h * 0.52, x = w / 2 + (size * spacing) / 2;
    if (glow) { g.shadowColor = '#ff9d3c'; for (const b of [glow, glow * 0.5]) { g.shadowBlur = b; g.fillText(text, x, y); } g.shadowBlur = 0; }
    g.fillText(text, x, y);
    if (sub) { g.font = `400 ${size * 0.36}px ${FONT.text}`; g.letterSpacing = '1px'; g.globalAlpha = 0.8; g.fillText(sub, w / 2, h * 0.76); }
  });
}

export const glowTexture = () => canvasTexture('glow', 256, 256, g => {
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.42)'); r.addColorStop(0.7, 'rgba(255,255,255,.1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
});

// light falling from the top edge of a wall
export const washTexture = () => canvasTexture('wash', 256, 256, g => {
  const img = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = (x - 128) / 128, v = y / 255, spread = 0.35 + v * 0.75;
    const a = Math.exp(-(u * u) / (spread * spread) * 1.6) * Math.pow(1 - v, 1.5) * Math.min(1, (1 - Math.abs(u)) * 4);
    const i = (y * 256 + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = a * 255 + Math.random() * 1.5;
  }
  g.putImageData(img, 0, 0);
});

export const slatTexture = () => canvasTexture('slat', 8, 256, (g, w, h) => {
  const r = g.createLinearGradient(0, 0, 0, h);
  r.addColorStop(0, '#ffe2b8'); r.addColorStop(0.25, '#cfa077'); r.addColorStop(0.7, '#7d5a42'); r.addColorStop(1, '#5a4030');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});

export const tagTexture = (name, price) => canvasTexture('tag|' + name, 512, 150, (g, w, h) => {
  g.fillStyle = '#12100e'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f7efe3';
  let s = 40; do g.font = `600 ${s--}px ${FONT.text}`; while (g.measureText(name).width > w - 40);
  g.fillText(name, w / 2, 52);
  g.font = `600 38px ${FONT.text}`; g.fillStyle = '#f3c583'; g.fillText(price, w / 2, 106);
});

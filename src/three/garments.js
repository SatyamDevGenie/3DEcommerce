// Clothing and uniform textures. Which part of each photo is used: ../wear.js
import { wearOf } from '../wear';
import { canvasTexture } from './textures';

const cut = (g, img, [x, y, w, h], ...to) => g.drawImage(img, x * img.width, y * img.height, w * img.width, h * img.height, ...to);

export const clothTexture = (p, img) => canvasTexture('cloth|' + p.slug, 256, 256, (g, w, h) => cut(g, img, wearOf(p).cloth, 0, 0, w, h));

// Wraps right round the body: the photo on the front half, mirrored round the back so there is no seam.
export const bodyTexture = (p, img) => canvasTexture('body|' + p.slug, 1024, 512, (g, w, h) => {
  const s = wearOf(p);
  cut(g, img, s.body, w / 4, 0, w / 2, h);
  for (const at of [w / 4, w * 0.75]) { g.save(); g.translate(at * 2, 0); g.scale(-1, 1); cut(g, img, s.body, w / 4, 0, w / 2, h); g.restore(); }
  if (s.blazer) {
    g.fillStyle = '#2b2c2f'; g.beginPath(); g.moveTo(w / 2 - 92, 0); g.lineTo(w / 2 + 92, 0); g.lineTo(w / 2, 270); g.fill();
    lapels(g, w, 270, '#00000055');
    g.fillStyle = '#2a1d14'; for (const y of [300, 380]) { g.beginPath(); g.arc(w / 2 + 10, y, 9, 0, 7); g.fill(); }
  }
  if (s.saree) {
    // the drape crosses from the right hip to the left shoulder
    g.save(); g.beginPath(); g.moveTo(w * 0.33, h * 0.42); g.lineTo(w * 0.33, h * 0.24); g.lineTo(w * 0.6, 0); g.lineTo(w * 0.72, 0); g.closePath(); g.clip();
    cut(g, img, s.sash, w * 0.3, 0, w * 0.45, h * 0.45); g.restore();
    g.fillStyle = '#c9a03f'; g.fillRect(0, h * 0.95, w, h * 0.05);
  }
});
export const sashTexture = (p, img) => canvasTexture('sash|' + p.slug, 128, 256, (g, w, h) => cut(g, img, wearOf(p).sash, 0, 0, w, h));

function lapels(g, w, end, line) {
  g.strokeStyle = line; g.lineWidth = 5; g.lineJoin = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * 92, 0); g.lineTo(w / 2 + s * 118, 84); g.lineTo(w / 2 + s * 96, 104); g.lineTo(w / 2 + s * 112, 116); g.lineTo(w / 2, end); g.lineTo(w / 2 + s * 92, 0); g.stroke(); }
}

export const suitTexture = () => canvasTexture('suit', 1024, 512, (g, w, h) => {
  g.fillStyle = '#343b4a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f4f1ea'; g.beginPath(); g.moveTo(w / 2 - 92, 0); g.lineTo(w / 2 + 92, 0); g.lineTo(w / 2, 290); g.fill();
  g.fillStyle = '#c98a35'; g.beginPath(); g.moveTo(w / 2 - 15, 26); g.lineTo(w / 2 + 15, 26); g.lineTo(w / 2 + 11, 52); g.lineTo(w / 2 + 24, 210); g.lineTo(w / 2, 262); g.lineTo(w / 2 - 24, 210); g.lineTo(w / 2 - 11, 52); g.fill();
  lapels(g, w, 290, '#1b202a');
  g.fillStyle = '#14171d'; for (const y of [318, 392]) { g.beginPath(); g.arc(w / 2 + 8, y, 9, 0, 7); g.fill(); }
  g.fillStyle = '#e2b567'; g.fillRect(w / 2 + 122, 142, 92, 32);
  g.fillStyle = '#241603'; g.font = '600 20px Manrope'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Manager', w / 2 + 168, 159);
});

export const guardTexture = () => canvasTexture('guard', 1024, 512, (g, w, h) => {
  g.fillStyle = '#34507f'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#1e3157'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, h); g.stroke();
  for (const s of [-1, 1]) { g.strokeRect(w / 2 + s * 110 - 46, 158, 92, 84); g.beginPath(); g.moveTo(w / 2 + s * 110 - 46, 158); g.lineTo(w / 2 + s * 110, 182); g.lineTo(w / 2 + s * 110 + 46, 158); g.stroke(); }
  g.fillStyle = '#1a2036'; g.beginPath(); g.moveTo(w / 2 - 14, 24); g.lineTo(w / 2 + 14, 24); g.lineTo(w / 2 + 20, 215); g.lineTo(w / 2, 246); g.lineTo(w / 2 - 20, 215); g.fill();
  g.fillStyle = '#e9bd63'; for (const y of [275, 325, 440]) { g.beginPath(); g.arc(w / 2, y, 7, 0, 7); g.fill(); }
  g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 25, a = (i * Math.PI) / 5 - Math.PI / 2; g.lineTo(w / 2 + 110 + Math.cos(a) * r, 130 + Math.sin(a) * r); } g.fill();
  g.fillStyle = '#0e1120'; g.fillRect(w / 2 - 158, 114, 96, 26);
  g.fillStyle = '#fff'; g.font = '600 17px Manrope'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SECURITY', w / 2 - 110, 128);
  g.fillStyle = '#12131a'; g.fillRect(0, 366, w, 42);
  g.fillStyle = '#e9bd63'; g.fillRect(w / 2 - 30, 362, 60, 50); g.fillStyle = '#12131a'; g.fillRect(w / 2 - 19, 373, 38, 28);
});

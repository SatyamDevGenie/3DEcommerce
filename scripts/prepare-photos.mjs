// Turns the originals in /images into web-ready files:
//   public/photos   photo with its background, for the 2D list and framed displays
//   public/cutouts  background removed, for the display stands
// and records cutout proportions in src/cutouts.json.
import sharp from 'sharp';
import fs from 'node:fs';
import { PRODUCTS, photoKey } from '../src/data.js';

// Per-photo background tolerance (default 16). 0 = leave the photo's shape alone.
const TOL = {
  'home/home-3.webp': 5, 'fridge-1.webp': 0, 'smartphone-2.webp': 60, 'shoes/shoes-1.jpg': 9,
  // dark products on white: a high tolerance also removes the studio shadow
  'camera-2.webp': 90, 'camera/camera-3.webp': 90, 'mouse-2.webp': 110, 'mouse-1.webp': 60, 'laptop-2.webp': 34, 'watch-2.webp': 30, 'tv-02.webp': 24,
};

// Pixels to crop from each edge, for photos with a white rim.
const INSET = { 'fridge-1.webp': 4, 'smartphone-2.webp': 1 };

for (const d of ['public/photos', 'public/cutouts']) fs.mkdirSync(d, { recursive: true });

async function cutout(file) {
  let src = 'images/' + file, meta = await sharp(src).metadata();
  if (file in INSET) {
    const m = INSET[file];
    src = await sharp(src).extract({ left: m, top: m, width: meta.width - 2 * m, height: meta.height - 2 * m }).png().toBuffer();
    meta = await sharp(src).metadata();
  }
  const k = Math.min(3, 760 / Math.max(meta.width, meta.height));
  const w = Math.round(meta.width * k), h = Math.round(meta.height * k);
  const { data: d } = await sharp(src).ensureAlpha().resize(w, h, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  const tol = TOL[file] ?? 16;
  if (!meta.hasAlpha && tol) {
    const at = i => [d[i], d[i + 1], d[i + 2]], sum = c => c[0] + c[1] + c[2];
    // background = the lightest corner
    const bg = [0, (w - 1) * 4, (h - 1) * w * 4, (w * h - 1) * 4].map(at).sort((a, b) => sum(b) - sum(a))[0],  seen = new Uint8Array(w * h), stack = [];
    const push = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h || seen[y * w + x]) return;
      const i = (y * w + x) * 4;
      if (Math.max(Math.abs(d[i] - bg[0]), Math.abs(d[i + 1] - bg[1]), Math.abs(d[i + 2] - bg[2])) > tol) return;
      seen[y * w + x] = 1; stack.push(x, y);
    };
    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    while (stack.length) { const y = stack.pop(), x = stack.pop(); push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
    const mask = await sharp(Buffer.from(seen.map(v => v ? 0 : 255)), { raw: { width: w, height: h, channels: 1 } }).blur(1.6).toColourspace('b-w').raw().toBuffer();
    for (let i = 0; i < w * h; i++) d[i * 4 + 3] = Math.max(0, Math.min(255, (mask[i] - 120) * 2.2));
  }
  const png = await sharp(d, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
  const out = await sharp(png).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 }).extend({ top: 4, bottom: 4, left: 4, right: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 88 }).toBuffer({ resolveWithObject: true });
  fs.writeFileSync(`public/cutouts/${photoKey(file)}.webp`, out.data);
  return +(out.info.width / out.info.height).toFixed(4);
}

const ratios = {};
await Promise.all(PRODUCTS.flatMap(p => p.photos.map(async f => {
  await sharp('images/' + f).flatten({ background: '#f1f0ee' }).resize(800, 1000, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 84 }).toFile(`public/photos/${photoKey(f)}.webp`);
  if (!p.framed) ratios[photoKey(f)] = await cutout(f);
})));
await sharp('images/camera/camera-4.jpg').resize(1200).webp({ quality: 80 }).toFile('public/photos/camera-wall.webp');
fs.writeFileSync('src/cutouts.json', JSON.stringify(Object.fromEntries(Object.entries(ratios).sort()), null, 1) + '\n');
console.log(`${PRODUCTS.length} products, ${Object.keys(ratios).length} cutouts`);

// npm run models: shows which products have a GLB and which use their photo.
import fs from 'node:fs';
import { PRODUCTS } from '../src/data.js';
const have = new Set(fs.existsSync('public/models') ? fs.readdirSync('public/models').filter(f => f.endsWith('.glb')) : []);
const known = new Set(PRODUCTS.map(p => p.slug + '.glb'));
const missing = PRODUCTS.filter(p => !have.has(p.slug + '.glb'));
console.log(`${PRODUCTS.length - missing.length} of ${PRODUCTS.length} products have a 3D model.\n\nMissing (these show the product photo instead):`);
for (const p of missing) console.log(`  public/models/${p.slug}.glb`.padEnd(52) + p.name);
const stray = [...have].filter(f => !known.has(f));
if (stray.length) console.log('\nIgnored, no product has this name:\n  ' + stray.join('\n  '));

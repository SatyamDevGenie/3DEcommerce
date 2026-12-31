import { useState } from 'react';
import { motion } from 'motion/react';
import { PRODUCTS, ZONES, money } from '../data';
import { useStore } from '../store';
import { matches, photoUrl } from './Drawer';

export default function ListView({ onOpen }) {
  const [zone, setZone] = useState('all'), [q, setQ] = useState(''), [sort, setSort] = useState(0);
  const add = useStore(s => s.add), no3d = useStore(s => s.no3d);
  let shown = PRODUCTS.filter(p => (zone === 'all' || p.zone === zone) && matches(p, q));
  if (sort) shown = [...shown].sort((a, b) => sort * (a.price - b.price));
  return (
    <motion.main className="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h1>All products</h1>
      {no3d && <p className="note">3D isn’t available in this browser, so here is the full store as a list.</p>}
      <div className="filters">{[{ id: 'all', label: 'All' }, ...ZONES].map(z => <button key={z.id} aria-pressed={z.id === zone} onClick={() => setZone(z.id)}>{z.label}</button>)}</div>
      <div className="tools">
        <input type="search" aria-label="Search products" placeholder="Search products" value={q} onChange={e => setQ(e.target.value)} />
        <select aria-label="Sort products" value={sort} onChange={e => setSort(+e.target.value)}><option value="0">Featured</option><option value="1">Price: low to high</option><option value="-1">Price: high to low</option></select>
      </div>
      {!shown.length && <p>No products match. Try another word or zone.</p>}
      <ul className="grid">{shown.map(p => (
        <li key={p.id}>
          <button className="photo" onClick={() => onOpen(p.id)} aria-label={`View ${p.name}`}><img src={photoUrl(p)} alt="" loading="lazy" /></button>
          <h3>{p.name}</h3><p>{money(p.price)}</p>
          <button className="plain" onClick={() => add(p.id)} aria-label={`Add ${p.name} to bag`}>Add to Bag</button>
        </li>))}</ul>
      <footer>Proxera Mall demo store. Prices are sample values and payments aren’t connected.</footer>
    </motion.main>
  );
}

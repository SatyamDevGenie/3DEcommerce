// Product text and buttons, shared by the 3D product view and the 2D list.
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { money, zoneOf } from '../data';
import { useStore } from '../store';
import * as rig from '../three/rig';
import { wearOf } from '../wear';
import { Hanger, Heart, Tick } from './icons';

export default function Info({ p }) {
  const { add, toggleWish } = useStore.getState();
  const list = useStore(s => s.list), saved = useStore(s => !!s.wish[p.id]), n = useStore(s => s.cart[p.id] || 0);
  const [done, setDone] = useState(0);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(0), 1600); return () => clearTimeout(t); }, [done]);
  return (
    <div className="info">
      <p className="kicker">{zoneOf(p.zone).label}</p>
      <h2>{p.name}</h2>
      <p className="price">{money(p.price)}</p>
      <ul>{p.features.map(f => <li key={f}><Tick />{f}</li>)}</ul>
      <div className="buy">
        <motion.button whileTap={{ scale: 0.96 }} className="go" onClick={() => { add(p.id); setDone(Date.now()); }}>{done ? 'Added to bag' : 'Add to Bag'}</motion.button>
        <button className="icon" aria-pressed={saved} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => toggleWish(p.id)}><Heart on={saved} /></button>
      </div>
      {!list && wearOf(p) && <button className="plain wide try" onClick={() => rig.tryOn(p.id)}><Hanger />Try it on</button>}
      {n > 0 && <p className="note">{n} in your shopping bag</p>}
    </div>
  );
}

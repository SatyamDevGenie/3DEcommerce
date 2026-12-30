import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { PRODUCTS, money, photoKey, zoneOf } from '../data';
import { useStore } from '../store';
import { Close, Minus, Plus } from './icons';
import Info from './Info';

export const photoUrl = (p, i = 0) => `${import.meta.env.BASE_URL}photos/${photoKey(p.photos[i])}.webp`;
export const matches = (p, q) => q.toLowerCase().split(/\s+/).filter(Boolean).every(w => `${p.name} ${zoneOf(p.zone).label} ${p.features.join(' ')}`.toLowerCase().includes(w));
const TITLE = { cart: 'Your cart', wish: 'Wishlist', search: 'Search', detail: 'Details' };

const Row = ({ p, onOpen, children }) => (
  <motion.li layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="row">
    <button className="thumb" onClick={() => onOpen(p.id)} aria-label={`View ${p.name}`}><img src={photoUrl(p)} alt="" loading="lazy" /></button>
    <div><button className="link" onClick={() => onOpen(p.id)}>{p.name}</button><p>{money(p.price)}</p>{children}</div>
  </motion.li>
);

function Cart({ onOpen }) {
  const { cart, qty } = useStore(), [step, setStep] = useState(0);
  const items = Object.keys(cart).map(i => PRODUCTS[i]), total = items.reduce((t, p) => t + p.price * cart[p.id], 0);
  if (!items.length) return <p>Your cart is empty. Open any product to add it.</p>;
  if (step === 1) return (
    <form onSubmit={e => { e.preventDefault(); setStep(2); }}>
      <h3>Delivery details</h3>
      {[['Full name', 'name'], ['Email', 'email'], ['Address', 'street-address'], ['City', 'address-level2'], ['Country', 'country-name']].map(([f, ac]) => <label key={f}>{f}<input required autoComplete={ac} type={f === 'Email' ? 'email' : 'text'} /></label>)}
      <button className="go">Review order</button><button type="button" className="plain" onClick={() => setStep(0)}>Back to cart</button>
    </form>
  );
  if (step === 2) return (
    <>
      <h3>Order summary</h3>
      <ul className="sum">{items.map(p => <li key={p.id}><span>{cart[p.id]} × {p.name}</span><span>{money(p.price * cart[p.id])}</span></li>)}</ul>
      <p className="total"><span>Total before shipping and tax</span><b>{money(total)}</b></p>
      <p className="note">This is a demo store. No order has been placed and nothing has been charged. Payments aren’t connected yet.</p>
      <button className="plain" onClick={() => setStep(0)}>Back to cart</button>
    </>
  );
  return (
    <>
      <ul className="rows">{items.map(p => (
        <Row key={p.id} p={p} onOpen={onOpen}>
          <div className="qty"><button className="icon" aria-label={`One fewer ${p.name}`} onClick={() => qty(p.id, -1)}><Minus /></button><span aria-live="polite">{cart[p.id]}</span><button className="icon" aria-label={`One more ${p.name}`} onClick={() => qty(p.id, 1)}><Plus /></button></div>
        </Row>))}</ul>
      <p className="total"><span>Subtotal</span><b>{money(total)}</b></p>
      <button className="go wide" onClick={() => setStep(1)}>Checkout</button>
    </>
  );
}

function Wish({ onOpen }) {
  const { wish, add, toggleWish } = useStore(), ids = Object.keys(wish);
  if (!ids.length) return <p>Nothing saved yet. Tap the heart on a product to keep it here.</p>;
  return <ul className="rows">{ids.map(i => <Row key={i} p={PRODUCTS[i]} onOpen={onOpen}><div className="acts"><button className="plain" onClick={() => { add(+i); toggleWish(+i); }}>Move to cart</button><button className="plain" onClick={() => toggleWish(+i)}>Remove</button></div></Row>)}</ul>;
}

function Find({ onOpen }) {
  const [q, setQ] = useState(''), hits = PRODUCTS.filter(p => matches(p, q));
  return (
    <>
      <input autoFocus type="search" aria-label="Search products" placeholder="Try watch, hoodie or Canon" value={q} onChange={e => setQ(e.target.value)} />
      {q.trim() && !hits.length ? <p>No products match “{q}”. Try another word.</p> : <ul className="rows">{hits.map(p => <Row key={p.id} p={p} onOpen={onOpen} />)}</ul>}
    </>
  );
}

function Detail({ p }) {
  const [i, setI] = useState(0);
  return (
    <>
      <div className="bigbox"><img className="big" src={photoUrl(p, i)} alt={p.name} /></div>
      {p.photos.length > 1 && <div className="photos">{p.photos.map((_, n) => <button key={n} className="mini" aria-label={`Photo ${n + 1}`} aria-pressed={n === i} onClick={() => setI(n)}><img src={photoUrl(p, n)} alt="" /></button>)}</div>}
      <Info p={p} />
    </>
  );
}

export default function Drawer({ panel, onOpen, onClose }) {
  const ref = useRef(), detail = typeof panel === 'number', key = detail ? 'detail' : panel;
  useEffect(() => {
    const before = document.activeElement;
    if (key !== 'search') ref.current.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, [key]);
  const trap = e => {
    if (e.key !== 'Tab') return;
    const f = [...ref.current.querySelectorAll('button,input')], a = document.activeElement;
    if (e.shiftKey && (a === f[0] || a === ref.current)) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  };
  return (
    <>
      <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside ref={ref} tabIndex={-1} onKeyDown={trap} role="dialog" aria-modal="true" aria-label={TITLE[key]} className="drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.38, ease: [0.22, 1, 0.36, 1] }}>
        <header><h2>{TITLE[key]}</h2><button className="icon" aria-label="Close" onClick={onClose}><Close /></button></header>
        <div className="body">{detail ? <Detail key={panel} p={PRODUCTS[panel]} /> : panel === 'cart' ? <Cart onOpen={onOpen} /> : panel === 'wish' ? <Wish onOpen={onOpen} /> : <Find onOpen={onOpen} />}</div>
      </motion.aside>
    </>
  );
}

// Side panels for the fitting rooms and the manager's desk.
import { useState } from 'react';
import { motion } from 'motion/react';
import { PRODUCTS, money } from '../data';
import { count, useStore } from '../store';
import * as rig from '../three/rig';
import Checkout, { Options } from './Checkout';
import { Turn } from './icons';

const slide = { initial: { opacity: 0, x: 40 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 40 }, transition: { duration: 0.5, delay: 0.25 } };

export function FittingPanel() {
  const { trying, outfit, cart, add } = useStore(), p = PRODUCTS[trying];
  const other = [outfit.top, outfit.bottom].find(id => id != null && id !== trying);
  return (
    <motion.section className="panel room fit" aria-label="Fitting room" {...slide}>
      <p className="kicker">Fitting room</p>
      {p ? (
        <>
          <h2>{p.name}</h2>
          <p className="price">{money(p.price)}</p>
          <div className="buy">
            <motion.button whileTap={{ scale: 0.96 }} className="go" onClick={() => add(p.id)}>Add to Bag</motion.button>
            <button className="icon" aria-label="Turn the model around" title="Turn around" onClick={rig.turnModel}><Turn /></button>
          </div>
          {other != null && <p className="also">Worn with: {PRODUCTS[other].name}</p>}
          {cart[p.id] > 0 && <p className="note">{cart[p.id]} in your shopping bag</p>}
        </>
      ) : <><h2>Try something on</h2><p className="say">Pick any clothing from the rail below. The curtain closes, and our model comes out wearing it.</p></>}
    </motion.section>
  );
}

const SERVICES = ['Fitting room', 'Personal shopping', 'Store pickup'], HOURS = [10, 11, 12, 14, 15, 16, 17, 18];
const hour = h => `${h > 12 ? h - 12 : h}:00 ${h < 12 ? 'am' : 'pm'}`;
const midnight = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const dayName = d => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const slot = (day, h) => midnight(day).setHours(h);

function Booking() {
  const { bookings, book, cancelBooking } = useStore();
  const [service, setService] = useState(SERVICES[0]), [day, setDay] = useState(() => (slot(0, HOURS.at(-1)) > Date.now() ? 0 : 1)), [time, setTime] = useState(null), [made, setMade] = useState(null), [ask, setAsk] = useState(false);
  // one visitor can only be in one place at a time
  const off = h => slot(day, h) <= Date.now() || bookings.some(b => b.at === slot(day, h));
  const chosen = time != null && !off(time);
  const submit = e => {
    e.preventDefault();
    if (!chosen) return setAsk(true);
    const f = new FormData(e.currentTarget), at = slot(day, time);
    setMade(book({ service, at, day: dayName(new Date(at)), time: hour(time), name: f.get('name').trim() }));
    setTime(null); setAsk(false); rig.thank();
  };
  const mine = bookings.length > 0 && <><h3>Your bookings</h3>{bookings.map(b => <div key={b.ref} className="ticket"><p><b>{b.ref}</b> {b.service}</p><p>{b.day}, {b.time}, for {b.name}</p><button className="link" onClick={() => { cancelBooking(b.ref); if (made?.ref === b.ref) setMade(null); }}>Cancel booking</button></div>)}</>;
  if (made) return (
    <>
      <p role="status">Booked, {made.name}. See you {made.day} at {made.time}.</p>
      {mine}
      <p className="note">Demo booking, saved only in this browser. The store is not notified.</p>
      <button className="plain wide" style={{ marginTop: 12 }} onClick={() => setMade(null)}>Make another booking</button>
    </>
  );
  return (
    <>
      <form onSubmit={submit}>
        <Options label="What for" items={SERVICES} value={service} onPick={setService} />
        <Options label="Day" items={[0, 1, 2, 3, 4].map(n => [n, n === 0 ? 'Today' : dayName(midnight(n))])} value={day} onPick={setDay} off={n => slot(n, HOURS.at(-1)) <= Date.now()} />
        <Options label="Time" items={HOURS.map(h => [h, hour(h)])} value={chosen ? time : null} onPick={h => { setTime(h); setAsk(false); }} off={off} />
        <label>Your name<input name="name" required pattern=".*\S.*" title="Enter your name" autoComplete="name" /></label>
        {ask && <p role="alert">Choose a time first.</p>}
        <button className="go">Book visit</button>
      </form>
      <p className="note">Demo booking, saved only in this browser. The store is not notified.</p>
      {mine}
    </>
  );
}

export function DeskPanel() {
  const n = useStore(s => count(s.cart)), receipt = useStore(s => s.receipt), [tab, setTab] = useState(n ? 'pay' : 'book');
  return (
    <motion.section className="panel room desk" aria-label="Pay and book" {...slide}>
      <p className="kicker">Store manager</p>
      <h2>Welcome to Proxera Mall</h2>
      <p className="say">{n ? 'I have your bag here. You can pay for it or book a visit.' : 'You can pay for your shopping bag or book a visit with me.'}</p>
      <div className="tabs" role="tablist">{[['pay', 'Pay'], ['book', 'Book']].map(([id, text]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{text}</button>)}</div>
      {tab === 'book' ? <Booking /> : n || receipt ? <Checkout /> : <><p>Your shopping bag is empty.</p><button className="plain wide" style={{ marginTop: 14 }} onClick={() => rig.goZone('fashion')}>Go to Fashion</button></>}
    </motion.section>
  );
}

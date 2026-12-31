// Demo payment, used at the manager's counter and in the shopping bag drawer. No card details are asked for.
import { useEffect, useState } from 'react';
import { PRODUCTS, money } from '../data';
import { useStore } from '../store';
import * as rig from '../three/rig';

export const bagTotal = cart => Object.entries(cart).reduce((t, [id, n]) => t + PRODUCTS[id].price * n, 0);
export const METHODS = ['Card', 'UPI', 'Cash'];

export const Options = ({ label, items, value, onPick, off = () => false }) => (
  <fieldset className="opts"><legend>{label}</legend>{items.map(o => { const [v, text] = Array.isArray(o) ? o : [o, o]; return <button key={v} type="button" disabled={off(v)} aria-pressed={v === value} onClick={() => onPick(v)}>{text}</button>; })}</fieldset>
);

const Lines = ({ lines }) => <ul className="sum">{lines.map(l => <li key={l.id}><span>{l.n} × {PRODUCTS[l.id].name}</span><span>{money(PRODUCTS[l.id].price * l.n)}</span></li>)}</ul>;

export default function Checkout({ onBack }) {
  const { cart, receipt, pay } = useStore(), [method, setMethod] = useState('Card');
  useEffect(() => () => useStore.setState({ receipt: null }), []);
  if (receipt) return (
    <div role="status">
      <h3>Thank you. Your bag is ready.</h3>
      <div className="ticket"><p>Receipt <b>{receipt.ref}</b></p><Lines lines={receipt.lines} /><p className="total"><span>Paid by {receipt.method.length > 3 ? receipt.method.toLowerCase() : receipt.method}</span><b>{money(receipt.total)}</b></p></div>
      <p className="note">This is a demo store. No order was placed and nothing was charged.</p>
    </div>
  );
  const total = bagTotal(cart);
  return (
    <>
      <Lines lines={Object.entries(cart).map(([id, n]) => ({ id: +id, n }))} />
      <p className="total"><span>Total</span><b>{money(total)}</b></p>
      <Options label="Pay with" items={METHODS} value={method} onPick={setMethod} />
      <button className="go wide" onClick={() => { pay(method); if (useStore.getState().zone === 'desk') rig.thank(); }}>Pay {money(total)}</button>
      <p className="note">Demo payment. Nothing will be charged.</p>
      {onBack && <button className="plain wide" style={{ marginTop: 12 }} onClick={onBack}>Back to bag</button>}
    </>
  );
}

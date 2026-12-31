import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { PRODUCTS, ROOMS, ZONES, byZone, money } from './data';
import { WEARABLES } from './wear';
import { count, useStore } from './store';
import * as rig from './three/rig';
import Drawer, { photoUrl } from './ui/Drawer';
import Info from './ui/Info';
import { DeskPanel, FittingPanel } from './ui/RoomPanels';
import ListView from './ui/ListView';
import * as Icon from './ui/icons';

const Scene = lazy(() => import('./three/Scene'));
const set = useStore.setState;

const has3d = (() => { try { const c = document.createElement('canvas').getContext('webgl2'); c?.getExtension('WEBGL_lose_context')?.loseContext(); return !!c; } catch { return false; } })();
const giveUp = () => set({ no3d: true, list: true, product: null, heroId: null });
if (!has3d) giveUp();

class Guard extends Component {
  state = {};
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { giveUp(); }
  render() { return this.state.failed ? null : this.props.children; }
}

// Drag, pinch and wheel on the canvas
function useGestures(ref) {
  useEffect(() => {
    const el = ref.current, pts = new Map(); let gap = 0;
    const spread = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const down = e => { if (e.button) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) gap = spread(); };
    const move = e => {
      const p = pts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (pts.size === 1) rig.drag(dx, dy);
      else if (pts.size === 2) { const g = spread(); if (gap) rig.zoom(g / gap); gap = g; }
    };
    const up = e => { if (pts.delete(e.pointerId) && !pts.size) rig.release(); };
    const wheel = e => { e.preventDefault(); if (useStore.getState().product != null) rig.zoom(Math.exp(-e.deltaY * 0.0012)); };
    el.addEventListener('pointerdown', down); el.addEventListener('wheel', wheel, { passive: false });
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('wheel', wheel); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }, [ref]);
}

const rise = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 12 }, transition: { duration: 0.4 } };

function Loader({ progress }) {
  return (
    <motion.div className="loader" exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
      <p className="mark">PROXERA MALL</p>
      <div className="track" role="progressbar" aria-label="Loading the store" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}><i style={{ transform: `scaleX(${progress})` }} /></div>
      <p>Loading the store, {Math.round(progress * 100)}%</p>
      <button className="plain" onClick={() => set({ list: true })}>View as a product list</button>
    </motion.div>
  );
}

function Header({ list, place, no3d, product }) {
  const cart = useStore(s => count(s.cart)), wish = useStore(s => Object.keys(s.wish).length), panel = p => () => set({ panel: p });
  const back = () => { if (list) { set({ list: false }); if (place === 'outside') return; } rig.goHome(); };
  return (
    <header className="top">
      {(list ? !no3d : place === 'inside') ? <button className="pill back" onClick={back}><Icon.Back /><span>Back to store</span></button> : <span className="word">{list && 'PROXERA MALL'}</span>}
      <div className="pill tools">
        {!no3d && <button className="icon" aria-label={list ? 'View the 3D store' : 'View as a product list'} title={list ? '3D store' : 'Product list'} onClick={() => { if (product != null) rig.closeProduct(); set({ list: !list }); }}>{list ? <Icon.Cube /> : <Icon.Grid />}</button>}
        <button className="icon" aria-label="Search products" title="Search" onClick={panel('search')}><Icon.Search /></button>
        <button className="icon" aria-label={`Wishlist, ${wish} saved`} title="Wishlist" onClick={panel('wish')}><Icon.Heart />{wish > 0 && <b>{wish}</b>}</button>
        <button className="icon" aria-label={`Shopping bag, ${cart} items`} title="Shopping bag" onClick={panel('cart')}><Icon.Bag />{cart > 0 && <motion.b key={cart} initial={{ scale: 1.7 }} animate={{ scale: 1 }}>{cart}</motion.b>}</button>
      </div>
    </header>
  );
}

function ZoneNav({ zone }) {
  const ref = useRef();
  useEffect(() => {
    const nav = ref.current, b = nav.querySelector('[aria-current]');
    if (b) nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  }, [zone]);
  return (
    <motion.nav ref={ref} className="zones" aria-label="Store zones" initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }}>
      {[...ZONES, ...ROOMS].map(z => <button key={z.id} aria-current={z.id === zone ? 'true' : undefined} onClick={() => rig.goZone(z.id)}>{z.label}</button>)}
    </motion.nav>
  );
}

const Shelf = ({ zone, trying }) => (
  <motion.div key={zone} className={zone === 'fitting' ? 'shelf rail' : 'shelf'} {...rise}>
    {(zone === 'fitting' ? WEARABLES : byZone(zone)).map(p => <button key={p.id} aria-pressed={zone === 'fitting' ? p.id === trying : undefined} onClick={() => (zone === 'fitting' ? rig.tryOn : rig.openProduct)(p.id)}><i><img src={photoUrl(p)} alt="" /></i><span>{p.name}<small>{money(p.price)}</small></span></button>)}
  </motion.div>
);

function ProductPanel({ p, inside, photo }) {
  return (
    <>
      <motion.section className="panel" aria-label={p.name} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.5, delay: 0.25 }}>
        <button className="icon close" aria-label="Close product" onClick={rig.closeProduct}><Icon.Close /></button>
        <Info p={p} />
      </motion.section>
      <motion.div className="pill view" {...rise}>
        <button className="icon" aria-label="Zoom out" onClick={() => rig.zoom(1 / 1.25)}><Icon.Minus /></button>
        <button className="icon" aria-label="Zoom in" onClick={() => rig.zoom(1.25)}><Icon.Plus /></button>
        {p.photos.length > 1 && !rig.hero.solid && p.photos.map((_, i) => <button key={i} className="mini" aria-label={`Photo ${i + 1}`} aria-pressed={i === photo && !inside} onClick={() => rig.showPhoto(i)}><img src={photoUrl(p, i)} alt="" /></button>)}
        {p.explode && <button className="see" aria-pressed={inside} onClick={() => rig.seeInside(!inside)}><Icon.Layers />{inside ? 'Put together' : 'See inside'}</button>}
      </motion.div>
      <AnimatePresence>{inside && <motion.p className="caption" {...rise}>Illustration of how the parts fit, not an exact model</motion.p>}</AnimatePresence>
    </>
  );
}

export default function App() {
  const { ready, progress = 0.05, place, zone, product, photo, inside, list, no3d, panel, toast, trying } = useStore();
  const [fonts, setFonts] = useState(false), [used3d, setUsed3d] = useState(!list), stage = useRef();
  useGestures(stage);
  useEffect(() => { if (!list) setUsed3d(true); }, [list]);
  // sign textures are drawn with these fonts, so wait for them
  useEffect(() => { Promise.all(['300 40px Unbounded', '400 40px Unbounded', '400 40px Manrope', '600 40px Manrope'].map(f => document.fonts.load(f))).catch(() => {}).then(() => { set({ progress: 0.15 }); setFonts(true); }); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => set({ toast: null }), 1900); return () => clearTimeout(t); }, [toast]);
  useEffect(() => {
    const esc = e => { if (e.key !== 'Escape') return; const s = useStore.getState(); if (s.panel != null) set({ panel: null }); else if (s.product != null) rig.closeProduct(); else if (s.place === 'entering') rig.skip(); };
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc);
  }, []);
  const open = id => { if (list) set({ panel: id }); else { set({ panel: null }); rig.openProduct(id); } };
  const inStore = !list && ready && place === 'inside';
  return (
    <MotionConfig reducedMotion="user">
      <div className="canvas" ref={stage} aria-hidden={list} style={{ visibility: list ? 'hidden' : 'visible' }}>
        {fonts && used3d && !no3d && <Guard><Suspense><Scene paused={list} onLost={giveUp} /></Suspense></Guard>}
      </div>
      <AnimatePresence>{list && <ListView key="list" onOpen={open} />}</AnimatePresence>
      <AnimatePresence>{!list && !ready && <Loader key="load" progress={progress} />}</AnimatePresence>
      {(list || ready) && <Header list={list} place={place} no3d={no3d} product={product} />}
      <AnimatePresence>
        {!list && ready && place === 'outside' && (
          <motion.div key="door" className="door" {...rise}>
            <h1 className="sr">Proxera Mall, a walk-in 3D store</h1>
            <motion.button whileTap={{ scale: 0.96 }} className="go" onClick={rig.enter}>Enter Store</motion.button>
            <p>{PRODUCTS.length} products, fitting rooms and a pay desk</p>
          </motion.div>
        )}
        {!list && place === 'entering' && <motion.button key="skip" className="pill skip" {...rise} onClick={rig.skip}>Skip</motion.button>}
        {inStore && product == null && <ZoneNav key="nav" zone={zone} />}
        {inStore && product == null && zone && zone !== 'desk' && <Shelf key={'shelf' + zone} zone={zone} trying={trying} />}
        {inStore && product == null && zone === 'fitting' && <FittingPanel key="fitting" />}
        {inStore && product == null && zone === 'desk' && <DeskPanel key="desk" />}
        {inStore && product == null && !zone && <motion.p key="hint" className="hint" {...rise}>Choose a zone or room, or drag to look around</motion.p>}
      </AnimatePresence>
      <AnimatePresence>{inStore && product != null && <ProductPanel key={product} p={PRODUCTS[product]} inside={inside} photo={photo} />}</AnimatePresence>
      <AnimatePresence>{panel != null && <Drawer key="drawer" panel={panel} onOpen={open} onClose={() => set({ panel: null })} />}</AnimatePresence>
      <div role="status" className="live"><AnimatePresence>{toast && <motion.p key={toast.key} className="toast" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{toast.text}</motion.p>}</AnimatePresence></div>
    </MotionConfig>
  );
}
if (import.meta.env.DEV) Object.assign(window, { rig, store: useStore });

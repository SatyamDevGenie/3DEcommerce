import { ROOMS, ZONES, byZone } from '../data';

// Room: x -W..W, entrance at z=0, back wall at z=-D. Units are metres.
export const W = 9, D = 31, H = 5.8, DOOR_H = 3.7, GLASS_W = 14;

const SPOTS = { audio: [-1, -6], phones: [-1, -13], computers: [-1, -20], watches: [1, -6], cameras: [1, -13], home: [1, -20], fashion: [0, -D] };

// Slots are [x along the wall, distance from the wall, pedestal height].
const ROWS = {
  1: [[0, 1.7, 0.95]],
  2: [[-1.05, 1.7, 0.95], [1.05, 1.7, 0.95]],
  5: [[-2.1, 1.35, 1.12], [0, 1.35, 1.12], [2.1, 1.35, 1.12], [-1.05, 2.3, 0.78], [1.05, 2.3, 0.78]],
};
const HOME = { 'samsung-double-door-fridge': [-2.05, 1.4, 0.2], 'smart-television': [-0.35, 1.3, 0.95], 'washing-machine': [1.2, 1.4, 0.3], 'mixer-grinder': [2.35, 2.1, 0.8] };

export const SPOT = {}, SLOT = {};
for (const { id } of ZONES) {
  const [side, z] = SPOTS[id];
  const rotY = side === 0 ? 0 : side < 0 ? Math.PI / 2 : -Math.PI / 2;
  const s = (SPOT[id] = { id, side, rotY, x: side * W, z, width: id === 'fashion' ? 16.6 : 6 });
  // wall-local (along, out) to room coordinates
  s.at = (a, out) => [s.x + a * Math.cos(rotY) + out * Math.sin(rotY), s.z - a * Math.sin(rotY) + out * Math.cos(rotY)];
  const items = byZone(id), framed = items.filter(p => p.framed), stand = items.filter(p => !p.framed);
  stand.forEach((p, i) => {
    const l = id === 'home' ? HOME[p.slug] : id === 'fashion' ? [(i - (stand.length - 1) / 2) * 2.4, 3, 0.62] : ROWS[stand.length][i];
    const [x, wz] = s.at(l[0], l[1]);
    SLOT[p.id] = { zone: id, local: l, x, z: wz, y: l[2], rotY };
  });
  framed.forEach((p, i) => {
    const n = framed.length / 2, col = i % n, row = Math.floor(i / n);
    const l = [(col - (n - 1) / 2) * 1.62, 0.12, row ? 1.62 : 3.42];
    const [x, wz] = s.at(l[0], l[1]);
    SLOT[p.id] = { zone: id, local: l, x, z: wz, y: l[2], rotY, framed: true };
  });
}

export const isTall = a => a < 0.9;
export const fovFor = a => (isTall(a) ? 60 : 45);
// Side rooms open off the back corners of the hall. Inside one, local -z leads away from the doorway.
export const ROOM = { z: -25.5, w: 8, d: 9.5, h: 4.2, door: 3, doorH: 3.1 };
export const ROOM_AT = Object.fromEntries(ROOMS.map(({ id, side }) => [id, { id, side, x: side * W, z: ROOM.z, rotY: -side * Math.PI / 2 }]));
export const MODEL_Z = -7.7, MANAGER_Z = -7.2; // where the fitting room model and the manager stand
export const PANEL = 392; // width the side panel takes on wide screens

// distance needed to fit a width on screen
const fit = (w, a) => w / (2 * Math.tan((fovFor(a) * Math.PI) / 360) * a);

function roomView(r, a) {
  const small = isTall(a) || innerWidth <= 700, t = Math.tan((fovFor(a) * Math.PI) / 360), fitting = r.id === 'fitting';
  const dist = small ? (fitting ? 4.7 : 4.5) : fitting ? 4.5 : 3.9;
  // step sideways so the side panel doesn't cover the person
  const along = small ? 0 : Math.min(0.45, PANEL / innerWidth) * dist * t * a, lz = (fitting ? MODEL_Z : MANAGER_Z) + dist, s = Math.sin(r.rotY);
  return { x: r.x + lz * s, y: small ? 1.6 : 1.5, z: r.z - along * s, yaw: r.rotY, pitch: small ? (fitting ? -0.3 : -0.2) : fitting ? -0.09 : -0.02 };
}

// Camera stops: { x, y, z, yaw, pitch }
export const VIEWS = {
  outside: a => ({ x: 0, y: 1.9, z: Math.max(10.5, fit(9.4, a)), yaw: 0, pitch: isTall(a) ? 0.03 : 0.085 }),
  threshold: () => ({ x: 0, y: 1.8, z: 1.5, yaw: 0, pitch: 0.02 }),
  home: a => ({ x: 0, y: 1.95, z: -0.6, yaw: 0, pitch: isTall(a) ? 0.02 : 0 }),
  zone: (id, a) => {
    if (ROOM_AT[id]) return roomView(ROOM_AT[id], a);
    const s = SPOT[id], n = byZone(id).length, tall = isTall(a);
    if (s.side === 0) return { x: 0, y: 2.1, z: -D + (tall ? 11 : Math.max(9.4, Math.min(16, fit(16.8, a)))), yaw: 0, pitch: tall ? -0.02 : 0.02 };
    const out = Math.min(12, 1.8 + Math.max(5.7, fit(n > 2 ? 5.7 : 3.7, a)));
    const [x, z] = s.at(0, out);
    return { x, y: 1.8, z, yaw: s.rotY, pitch: tall ? -0.06 : 0.035 };
  },
};

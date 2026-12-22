// The Red Envelope: THE LANTERN LANE and THE FAMILY'S DOOR (shots 1-10). R2 (Opus 5.6), 22 Dec 2026. Framings = legend-re-plan.mjs, colours = legend-re-look.mjs.
import * as RE from "./legend-re-look.mjs";
import * as RP from "./legend-re-plan.mjs";
const { M, E, hash, mix, clamp, lerp } = RE;
const r1 = (v) => Math.round(v * 10) / 10, j = (s, a = 1) => (hash(s) * 2 - 1) * a, TAU = Math.PI * 2;

// ---------------------------------------------------------------- the plan, cm. X across, H up from the stones, Z away from the lens
// lane: eaves X +130 / -211, walls behind them, lens at crouching height. door set: the house front is the plane Z = zd, doorway centre X = 0, the room runs back from it.
export const DOOR = { w: 65, h: 215, sill: 14, jamb: 20, lintel: 44, eave: 292 }, ROOM = { w: 200, d: 240, h: 272, table: [100, 86, 46] };
const LEFT_END = -128;       // the house ends here: left of it the lane goes on
const VK = RP.key(460, 395);
const CAM = {
  STREET: { F: 1000, vx: VK[0], vy: VK[1], cx: 0, eye: 110 },
  WALKOFF: { F: 1000, vx: 500, vy: 760, cx: 0, eye: 112 },
  DOORS: { F: 1500, vx: 640, vy: 880, cx: 0, eye: 150, zd: 268 },
  SHRINE: { F: 1500, vx: 540, vy: 1075, cx: 0, eye: 110, zd: 214 },
  LANETWO: { F: 1500, vx: 600, vy: 920, cx: -35.4, eye: 150, zd: 312 },
  BOWL: { F: 1825, vx: 600, vy: 1100, cx: 0, eye: 110, zd: 125 },
  CRACK: { F: 1700, vx: 540, vy: 760, cx: 0, eye: 150, zd: 100 },
};
export const VIEW_NAMES = Object.keys(CAM);
function camera(view) {
  const c = CAM[view]; if (!c) throw new Error(`red envelope lane: no view "${view}" (have ${VIEW_NAMES.join(", ")})`);
  const s = (Z) => c.F / Z, p = (X, Hh, Z) => [c.vx + (X - c.cx) * c.F / Z, c.vy - (Hh - c.eye) * c.F / Z];
  // polygon in plan points, cut at the near plane, thrown away when it is off the frame (120 px of bleed)
  const cut = (P, zn = 60) => { const out = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], ia = a[2] >= zn, ib = b[2] >= zn; if (ia) out.push(a); if (ia !== ib) { const u = (zn - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), zn]); } }); return out; };
  const seen = (q, m = 130) => { let a = 1e9, b = -1e9, e = 1e9, d = -1e9; for (const [x, y] of q) { a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); d = Math.max(d, y); } return b > -m && a < 1080 + m && d > -m && e < 1920 + m; };
  const poly = (P) => { const q = cut(P).map((v) => p(...v)); return q.length > 2 && seen(q) ? q : null; };
  return { ...c, view, s, p, poly, seen };
}
// the plain boxes of a view: [name, tone 0..1, points]: the grey pass and the plan in one
export function boxes(view) {
  const c = camera(view), o = [], b = (nm, t, P) => { const q = c.poly(P); if (q) o.push([nm, t, q]); };
  const side = (X, z0, z1, h0, h1) => [[X, h0, z0], [X, h0, z1], [X, h1, z1], [X, h1, z0]], front = (Z, x0, x1, h0, h1) => [[x0, h0, Z], [x1, h0, Z], [x1, h1, Z], [x0, h1, Z]], flat = (h, x0, x1, z0, z1) => [[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]];
  if (view === "STREET" || view === "WALKOFF") {
    b("floor", .38, flat(0, -600, 600, 60, 4000));
    for (const h of HOUSES[view].slice().reverse()) { b("front", .16, front(h.z0, h.wall, h.wall + Math.sign(h.wall) * 500, 0, h.eave)); b("wall", .24, side(h.wall, h.z0, h.z1, 0, h.eave)); for (const w of h.win) b("win", .8, side(h.wall, w[0], w[1], w[2], w[3])); b("eave", .1, side(h.x, h.z0, h.z1, h.eave - 14, h.eave)); }
    for (const l of LANTERNS[view]) { const [x, y] = c.p(l[0], l[1], l[2]), r = 17 * c.s(l[2]); o.push(["lantern", .95, [[x - r, y - r * 1.1], [x + r, y - r * 1.1], [x + r, y + r * 1.1], [x - r, y + r * 1.1]]]); }
    return o;
  }
  const z = c.zd, zb = z + ROOM.d;
  if (view === "CRACK") { b("front", .2, front(z, -60, 60, 0, 260)); o.push(["slit", .8, [[395, 300], [685, 300], [685, 2000], [395, 2000]]]); return o; }
  b("stones", .4, flat(0, -900, 900, 60, z));
  b("back", .62, front(zb, -ROOM.w, ROOM.w, 0, ROOM.h)); b("roomfloor", .7, flat(DOOR.sill, -ROOM.w, ROOM.w, z, zb)); b("sideL", .5, side(-ROOM.w, z, zb, 0, ROOM.h)); b("sideR", .5, side(ROOM.w, z, zb, 0, ROOM.h));
  b("table", .35, front(zb - ROOM.table[2], -ROOM.table[0], ROOM.table[0], DOOR.sill, ROOM.table[1]));
  for (const [x0, x1] of [[LEFT_END, -DOOR.w], [DOOR.w, 700]]) b("house", .2, front(z, x0, x1, 0, DOOR.eave)); b("over", .2, front(z, LEFT_END, 700, DOOR.h, DOOR.eave));
  b("lintel", .12, front(z, -DOOR.w - DOOR.jamb, DOOR.w + DOOR.jamb, DOOR.h, DOOR.h + DOOR.lintel)); for (const q of [-1, 1]) b("jamb", .12, front(z, q > 0 ? DOOR.w : -DOOR.w - DOOR.jamb, q > 0 ? DOOR.w + DOOR.jamb : -DOOR.w, 0, DOOR.h));
  b("sill", .3, front(z, -DOOR.w - 30, DOOR.w + 30, 0, DOOR.sill));
  return o;
}
//  x = eave line, wall = house front, z0..z1 along the lane, eave = height, win = [z0, z1, h0, h1] lit lattice windows
const HOUSES = {
  STREET: [
    { x: 130, wall: 172, z0: 200, z1: 900, eave: 298, win: [[470, 620, 89, 184]], seed: 3 }, { x: 134, wall: 168, z0: 925, z1: 1500, eave: 268, win: [[1080, 1300, 90, 180]], seed: 5 }, { x: 120, wall: 160, z0: 1540, z1: 2600, eave: 300, win: [[1700, 1900, 90, 185]], seed: 8 },
    { x: -211, wall: -256, z0: 150, z1: 512, eave: 300, win: [[372, 470, 118, 214]], seed: 11 }, { x: -211, wall: -256, z0: 515, z1: 602, eave: 392, win: [], seed: 13 }, { x: -215, wall: -262, z0: 690, z1: 1500, eave: 262, win: [[820, 960, 92, 180], [1150, 1300, 92, 180]], seed: 17 }, { x: -190, wall: -240, z0: 1560, z1: 2700, eave: 300, win: [], seed: 19 }],
  WALKOFF: [
    { x: 150, wall: 196, z0: 140, z1: 760, eave: 300, win: [[330, 470, 90, 186]], seed: 23 }, { x: 156, wall: 200, z0: 790, z1: 1500, eave: 272, win: [[960, 1160, 90, 182]], seed: 27 }, { x: 140, wall: 186, z0: 1550, z1: 2800, eave: 310, win: [], seed: 29 },
    { x: -158, wall: -204, z0: 140, z1: 620, eave: 290, win: [[380, 520, 92, 186]], seed: 31 }, { x: -158, wall: -204, z0: 650, z1: 1300, eave: 330, win: [[820, 980, 92, 186]], seed: 37 }, { x: -150, wall: -196, z0: 1350, z1: 2800, eave: 285, win: [], seed: 41 }],
};
//  hung paper lanterns: X, H of the middle, Z
const LANTERNS = {
  STREET: [[110, 174, 550], [115, 199, 1000], [104, 208, 1430], [100, 206, 1950], [-150, 206, 760], [-150, 206, 1180], [-140, 210, 1700]],
  WALKOFF: [[118, 214, 420], [122, 214, 700], [118, 214, 1060], [112, 214, 1560], [104, 214, 2300], [-126, 210, 540], [-126, 212, 880], [-120, 212, 1300], [-112, 212, 1900]],
};

// The ladle (Funayurei): THE DROWNED, many: the ring from above, the crowd behind an edge, the wall, the scoopers, the face that comes up (designer D, 23 Dec 2026). Usage: fy-dead.mjs header.
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
import { path, tubePts, f1, hand, ease } from "./fy-hands.mjs";
import { ladle } from "./fy-ladle.mjs";
import { deadHead, pens, pathS, shells } from "./fy-dead-head.mjs";
import { deadBust, arm, tight } from "./fy-dead-body.mjs";
const { M, E, hash, clamp, lerp, mix } = FY, D = Math.PI / 180;
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const SWAY = 4.2;
export const sway = (t, a = 8) => a * Math.sin(t * Math.PI * 2 / SWAY);          // the ONE rhythm of all of them
export const turn10 = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };       // too exact: no overshoot
export const lookAt = (h, p) => { const a = -(h.roll ?? 0) * D, dx = p[0] - h.x, dy = p[1] - h.y, l = Math.hypot(dx, dy) || 1, q = Math.min(1, l / (2 * h.k)); const x = dx / l * q, y = dy / l * q; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
// one far man as a symbol, used many times
const sym = (o) => { const id = FY.uid("z"), h = deadBust({ x: 0, y: 0, ...o, shells: null }); return { id, def: `<g id="${id}">${h.back}</g>` }; };
const useAt = (q, x, y, s = 1, flip = false) => `<use href="#${q.id}" transform="translate(${f1(x)} ${f1(y)})scale(${flip ? -Math.round(s * 1000) / 1000 : Math.round(s * 1000) / 1000} ${Math.round(s * 1000) / 1000})"/>`;
export const fogBand = (t, y, h, a, seed = 1, x0 = -80, x1 = 1160) => { const n = 7, d = 30 * Math.sin(t * 0.35 + seed), up = [], lo = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u) + d, e = Math.sin(Math.PI * u); up.push([x, y - h * (0.25 + 0.6 * hash(seed + i)) * e]); lo.push([x + 40, y + h * (0.2 + 0.5 * hash(seed * 3 + i)) * e]); } return `<path d="${pathS([...up, ...lo.reverse()])}" fill="${M.fog}" opacity="${a}"/>`; };

// ================= the ring (view ABOVE) =================
// head centres measured from key-I1 (x 1080 / 756); hands = indices of FP.RING
const FIRST = [
  { x: 108, y: 556, k: 170, yaw: 27, pitch: -20, roll: 7, v: 0, tilt: -14, arms: [[0, 1]] },
  { x: 90, y: 852, k: 170, yaw: 32, pitch: -22, roll: 10, v: 2, tilt: -20, arms: [[1, 1], [2, -1]] },
  { x: 118, y: 1222, k: 180, yaw: 60, pitch: -34, roll: 20, v: 4, view: "back", tilt: 16, net: -1, float: false, base: [84, 1345], turn: 20, arms: [[3, 1], [4, -1]], grav: [-0.5, 0.86] },
  { x: 188, y: 1562, k: 218, yaw: 8, pitch: -12, roll: 214, v: 3, view: "back", tilt: 30, net: -1, base: [186, 1576], arms: [[5, 1]], grav: [-0.45, 0.9] },
  { x: 968, y: 540, k: 170, yaw: -27, pitch: -20, roll: -7, v: 4, tilt: 14, arms: [[6, -1]] },
  { x: 1002, y: 838, k: 170, yaw: -32, pitch: -22, roll: -10, v: 5, tilt: 20, arms: [[7, -1], [8, 1]] },
  { x: 968, y: 1226, k: 180, yaw: -60, pitch: -34, roll: -20, v: 2, view: "back", tilt: -16, net: 1, float: false, base: [1000, 1348], turn: -20, arms: [[9, -1], [10, 1]], grav: [0.5, 0.86] },
  { x: 886, y: 1566, k: 218, yaw: -8, pitch: -12, roll: -214, v: 5, view: "back", tilt: -30, net: 1, base: [890, 1580], arms: [[11, -1]], grav: [0.45, 0.9] },
  { x: 540, y: 1788, k: 214, yaw: 0, pitch: -10, roll: 180, v: 0, view: "back", tilt: 0, base: [540, 1810], arms: [] },
];
const SECOND = [{ x: 556, y: 232, k: 134, yaw: 0, v: 0 }, { x: 262, y: 372, k: 134, yaw: 19, v: 3 }, { x: 408, y: 298, k: 132, yaw: 11, v: 5 }], ROW2 = [[0, 556, 232, false], [1, 262, 372, false], [2, 408, 298, false], [2, 698, 296, true], [1, 906, 340, true]];
const FAR1 = [[82, 266, 105, 14, 0], [288, 222, 106, 10, 1], [818, 226, 108, -12, 1], [1040, 264, 108, -14, 0]];
const FAR2 = [[176, 132, 84, 8, 0], [326, 80, 70, 4, 1], [440, 126, 86, 4, 1], [650, 168, 66, -3, 0], [756, 118, 80, -6, 1], [958, 136, 84, -9, 0]];
const boatHalf = (y) => { const a = y < 1000 ? (1000 - y) / 520 : (y - 1000) / 545; return 259 * Math.pow(Math.max(0, 1 - Math.pow(clamp(a), 2.1)), 0.72); };
export function ringHand(i, st = {}) {   // wrist + pose of hand i for a state
  const R = FP.RING[i], a = R.ang * D, dir = [Math.cos(a), Math.sin(a)], reach = st.reach ?? 0.4, near = ease(st.near ?? 0), c = [538, 985], to = [c[0] - R.x, c[1] - R.y], l = Math.hypot(...to), step = (reach - 0.4) * 138;
  let p = [R.x + dir[0] * step, R.y + dir[1] * step]; const gap = Math.max(0, Math.min(l - 215 - Math.max(0, step), i % 6 === 5 ? 46 : 66)) * near; p = [p[0] + to[0] / l * gap, p[1] + to[1] / l * gap];
  const k = (st.k ?? 168) * R.s, g = ease(st.grab ?? 0); if (g > 0) { const sx = R.x < 538 ? -1 : 1, y0 = R.y + (i % 6 === 5 ? 26 : 0), rim = [538 + sx * boatHalf(y0) * 0.94, y0], ga = R.ang, h = hand("rim", { x: 0, y: 0, k, ang: ga, side: sx < 0 ? 1 : -1 }).at.grip; p = l2(p, [rim[0] - h[0], rim[1] - h[1] + (st.press ?? 10) * g], g); }
  return { p, k, ang: R.ang, cord: !!R.cord };
}
export function ring(t = 0, st = {}) {
  const sy = shells(), wo = new Set(st.without ?? []), sw = sway(t), look = st.look ?? [538, 900], g = ease(st.grab ?? 0), cord = st.cord ?? "half", jaw = st.jaw ?? 0.72, breathe = Math.sin(t * Math.PI * 2 / SWAY);
  let behind = sy.defs, front = "", shadow = ""; const at = { heads: [], hands: [] };
  // far rows: four men as symbols
  const Z2 = [sym({ k: 84, v: 0, far: 2, yaw: 6, jaw, t, pitch: -10 }), sym({ k: 84, v: 2, far: 2, yaw: 4, jaw: jaw * 0.9, t, pitch: -12 })], Z1 = [sym({ k: 106, v: 3, far: 1, yaw: 12, jaw, t, pitch: -12 }), sym({ k: 106, v: 1, far: 1, yaw: 10, jaw, t, pitch: -14 })];
  behind += `<defs>${[...Z2, ...Z1].map((q) => q.def).join("")}</defs>` + FAR2.map(([x, y, k, yaw, v]) => useAt(Z2[v], x + sw * 0.5, y, k / 84, yaw < 0)).join("") + fogBand(t, 330, 60, 0.3, 3) + FAR1.map(([x, y, k, yaw, v]) => useAt(Z1[v], x + sw * 0.7, y, k / 106, yaw < 0)).join("") + fogBand(t, 420, 46, 0.24, 8);
  const cL = [538, 900];
  const man = (m, i, row2) => { if (wo.has(i)) return; const h = { ...m, x: m.x + sw, y: m.y + 2 * breathe, roll: (m.roll ?? 0) + 1.2 * breathe }, lv = [cL[0] - m.x, cL[1] - m.y], ll = Math.hypot(...lv); at.heads[i] = [h.x, h.y];
    const arms = (m.arms ?? []).map(([n, side]) => { const q = ringHand(n, st), p = [q.p[0] + sw * 0.35 * (1 - g), q.p[1]], tu = st.turnUp, isC = FP.RING[n].cord, cd = isC && cord !== "none" ? (cord === "half" ? { half: true } : { half: false }) : undefined; at.hands[n] = p;
      const pose = g > 0 ? { pose: tu === undefined ? "askTop" : "turn", turn: tu, to2: "rim", u: g } : tu !== undefined ? { pose: "turn", turn: turn10(tu) } : { pose: "askTop" };
      const lx = [Math.cos(q.ang * D), Math.sin(q.ang * D)]; shadow += `<path d="${pathS(tubePts([-0.7, -0.35, 0, 0.3, 0.62].map((d) => [p[0] + lx[0] * d * q.k + 10 * (1 - g), p[1] + lx[1] * d * q.k + 34 * (1 - g * 0.7)]), (u) => q.k * (0.11 + 0.1 * u), { tip: true }))}"/>`;
      return { side, to: p, rest: ringHand(n, { reach: 0.4 }).p, hk: q.k, ang: q.ang, thumb: p[0] < 538 ? 1 : -1, cord: cd, name: `h${n}`, slack: n % 6 === 5 ? 0.2 : 0.36, cut: 0.22, patch: n % 4 === 1 ? 2 : undefined, ...pose }; });
    const b = deadBust({ ...h, k: m.k, base: m.base ? [m.base[0] + sw * 0.8, m.base[1]] : undefined, t, jaw: jaw * (0.9 + 0.2 * hash(i + 3)), look: lookAt(h, look), light: [lv[0] / ll, lv[1] / ll], shells: sy, arms, rim: !row2 && i % 9 !== 8 && (i % 4 < 2) ? { side: m.x < 538 ? 1 : -1, col: E.rimLamp, a: 0.85 } : undefined, owner: row2 ? undefined : `dead${i}`, wl: row2 ? 1.5 : m.view === "back" ? 1.9 : 1.62, rings: row2 ? false : true });
    behind += b.back; front += b.front; };
  { // second row: three drawings, two of them mirrored on the other side (all alike)
    const two = SECOND.map((m) => ({ ...m, id: FY.uid("z"), svg: deadBust({ ...m, x: 0, y: 0, t, jaw: jaw * 1.02, pitch: -14, tilt: m.yaw ? -4 : 0, neck: 0.5, roll: 1.2 * breathe, look: lookAt({ ...m, roll: 0 }, look), light: [m.yaw ? 0.5 : -0.4, 0.8], shells: sy, wl: 1.5, rings: false, patches: [[0.5, 0.9, 1]] }).back }));
    behind += `<defs>${two.map((q) => `<g id="${q.id}">${q.svg}</g>`).join("")}</defs>`; ROW2.forEach(([n, x, y, f], i) => { if (wo.has(9 + i)) return; at.heads[9 + i] = [x + sw, y]; behind += useAt(two[n], x + sw * 0.9, y + 2 * breathe, 1, f); }); } FIRST.forEach((m, i) => man(m, i, false));
  const cid = FY.uid("c"), hull = [0.02, 0.12, 0.3, 0.5, 0.7, 0.88, 0.98].map((u) => 480 + 1062 * u); front = `<clipPath id="${cid}"><path d="${path([[538, 474], ...hull.map((y) => [538 + boatHalf(y), y]), [538, 1546], ...hull.reverse().map((y) => [538 - boatHalf(y), y])])}"/></clipPath><g clip-path="url(#${cid})" fill="${M.hole}" opacity=".3">${shadow}</g>` + front;
  return { behind, front, at };
}

// The ladle (Funayurei): THE DROWNED, many: the ring from above, the crowd behind an edge, the wall, the scoopers, the face that comes up (designer D, 23 Dec 2026). Usage: fy-dead.mjs header.
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
import { path, tubePts, f1, hand, ease } from "./fy-hands.mjs";
import { ladle } from "./fy-ladle.mjs";
import { deadHead, pens, pathS, shells } from "./fy-dead-head.mjs";
import { deadBust, arm, tight, flex, side1 } from "./fy-dead-body.mjs";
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
  { x: 540, y: 1776, k: 226, yaw: 0, pitch: -10, roll: 180, v: 0, view: "back", tilt: 0, base: [540, 1800], arms: [] },
];
const SECOND = [{ x: 556, y: 232, k: 134, yaw: 0, v: 0 }, { x: 262, y: 372, k: 134, yaw: 19, v: 3 }, { x: 408, y: 298, k: 132, yaw: 11, v: 5 }], ROW2 = [[0, 556, 232, false], [1, 262, 372, false], [2, 408, 298, false], [2, 698, 296, true], [1, 906, 340, true]];
const FAR1 = [[82, 266, 105, 14, 0], [288, 222, 106, 10, 1], [818, 226, 108, -12, 1], [1040, 264, 108, -14, 0]];
const FAR2 = [[176, 132, 84, 8, 0], [326, 80, 70, 4, 1], [440, 126, 86, 4, 1], [650, 168, 66, -3, 0], [756, 118, 80, -6, 1], [958, 136, 84, -9, 0]];
const boatHalf = (y) => { const a = y < 1000 ? (1000 - y) / 520 : (y - 1000) / 545; return 259 * Math.pow(Math.max(0, 1 - Math.pow(clamp(a), 2.1)), 0.72); };
export function ringHand(i, st = {}) {   // wrist + pose of hand i for a state
  const R = FP.RING[i], a = R.ang * D, dir = [Math.cos(a), Math.sin(a)], reach = st.reach ?? 0.4, near = ease(st.near ?? 0), c = [538, 985], to = [c[0] - R.x, c[1] - R.y], l = Math.hypot(...to), step = (reach - 0.4) * 138 - 10 + (st.push?.[i] ?? 0);
  let p = [R.x + dir[0] * step, R.y + dir[1] * step]; const gap = Math.max(0, Math.min(l - 215 - Math.max(0, step), i % 6 === 5 ? 46 : 66)) * near; p = [p[0] + to[0] / l * gap, p[1] + to[1] / l * gap];
  const k = (st.k ?? 156) * lerp(1, R.s, 0.3), g = ease(st.grab ?? 0); if (g > 0) { const sx = R.x < 538 ? -1 : 1, y0 = R.y + (i % 6 === 5 ? 26 : 0), rim = [538 + sx * boatHalf(y0) * 0.94, y0], ga = R.ang, h = hand("rim", { x: 0, y: 0, k, ang: ga, side: sx < 0 ? 1 : -1 }).at.grip; p = l2(p, [rim[0] - h[0], rim[1] - h[1] + (st.press ?? 10) * g], g); }
  return { p, k, ang: R.ang, cord: !!R.cord };
}
export function ring(t = 0, st = {}) {
  const sy = shells(), wo = new Set(st.without ?? []), sw = sway(t), look = st.look ?? [538, 900], g = ease(st.grab ?? 0), cord = st.cord ?? "half", jaw = st.jaw ?? 0.72, breathe = Math.sin(t * Math.PI * 2 / SWAY);
  let behind = sy.defs, front = "", shadow = ""; const at = { heads: [], hands: [] };
  // far rows: four men as symbols
  const Z2 = [sym({ k: 84, wl: 2.1, v: 0, far: 2, yaw: 6, jaw, t, pitch: -10 }), sym({ k: 84, wl: 2.1, v: 2, far: 2, yaw: 4, jaw: jaw * 0.9, t, pitch: -12 })], Z1 = [sym({ k: 106, wl: 2.2, v: 3, far: 1, yaw: 12, jaw, t, pitch: -12 }), sym({ k: 106, wl: 2.2, v: 1, far: 1, yaw: 10, jaw, t, pitch: -14 })];
  behind += `<defs>${[...Z2, ...Z1].map((q) => q.def).join("")}</defs>` + FAR2.map(([x, y, k, yaw, v]) => useAt(Z2[v], x + sw * 0.5, y, k / 84, yaw < 0)).join("") + fogBand(t, 330, 60, 0.3, 3) + FAR1.map(([x, y, k, yaw, v]) => useAt(Z1[v], x + sw * 0.7, y, k / 106, yaw < 0)).join("") + fogBand(t, 420, 46, 0.24, 8);
  const cL = [538, 900];
  const man = (m, i, row2) => { if (wo.has(i)) return; const h = { ...m, x: m.x + sw, y: m.y + 2 * breathe, roll: (m.roll ?? 0) + 1.2 * breathe }, lv = [cL[0] - m.x, cL[1] - m.y], ll = Math.hypot(...lv); at.heads[i] = [h.x, h.y];
    const arms = (m.arms ?? []).map(([n, side]) => { const q = ringHand(n, st), p = [q.p[0] + sw * 0.35 * (1 - g), q.p[1]], tu = st.turnUp, isC = FP.RING[n].cord, cd = isC && cord !== "none" ? (cord === "half" ? { half: true } : { half: false }) : undefined; at.hands[n] = p;
      const pose = g > 0 ? { pose: tu === undefined ? "askTop" : "turn", turn: tu, to2: "rim", u: g } : tu !== undefined ? { pose: "turn", turn: turn10(tu) } : { pose: "askTop" };
      const lx = [Math.cos(q.ang * D), Math.sin(q.ang * D)]; shadow += `<path d="${pathS(tubePts([-0.7, -0.35, 0, 0.3, 0.62].map((d) => [p[0] + lx[0] * d * q.k + 10 * (1 - g), p[1] + lx[1] * d * q.k + 34 * (1 - g * 0.7)]), (u) => q.k * (0.11 + 0.1 * u), { tip: true }))}"/>`;
      return { side, to: p, rest: ringHand(n, { reach: 0.4 }).p, hk: q.k, ang: q.ang, thumb: p[0] < 538 ? 1 : -1, cord: cd, name: `h${n}`, slack: n % 6 === 5 ? 0.2 : 0.36, bend: n === 3 ? 1 : n === 9 ? -1 : undefined, cut: 0.22, patch: n % 4 === 1 ? 2 : undefined, ...pose }; });
    const b = deadBust({ ...h, tz: st.fogRow || st.light ? 2 : undefined, k: m.k, base: m.base ? [m.base[0] + sw * 0.8, m.base[1]] : undefined, t, jaw: jaw * (0.9 + 0.2 * hash(i + 3)), look: lookAt(h, look), light: [lv[0] / ll, lv[1] / ll], shells: sy, arms, rim: !row2 && i % 9 !== 8 && (i % 4 < 2) ? { side: m.x < 538 ? 1 : -1, col: E.rimLamp, a: 0.7 } : undefined, owner: row2 ? undefined : `dead${i}`, wl: row2 ? 1.5 : m.view === "back" ? 1.9 : 1.62, rings: row2 ? false : true });
    behind += b.back; front += b.front; };
  { // second row: three drawings, two of them mirrored on the other side (all alike)
    const two = SECOND.map((m) => ({ ...m, id: FY.uid("z"), svg: deadBust({ ...m, x: 0, y: 0, t, jaw: jaw * 1.02, pitch: -14, ...(st.fogRow ? { far: 1 } : {}), tilt: m.yaw ? -4 : 0, neck: 0.5, roll: 1.2 * breathe, look: lookAt({ ...m, roll: 0 }, look), light: [m.yaw ? 0.5 : -0.4, 0.8], shells: sy, wl: 2.2, rings: false, patches: [[0.5, 0.9, 1]] }).back }));
    behind += `<defs>${two.map((q) => `<g id="${q.id}">${q.svg}</g>`).join("")}</defs>`; ROW2.forEach(([n, x, y, f], i) => { if (wo.has(9 + i)) return; at.heads[9 + i] = [x + sw, y]; behind += useAt(two[n], x + sw * 0.9, y + 2 * breathe, 1, f); }); } FIRST.forEach((m, i) => man(m, i, false));
  const cid = FY.uid("c"), hull = [0.02, 0.12, 0.3, 0.5, 0.7, 0.88, 0.98].map((u) => 480 + 1062 * u); front = `<clipPath id="${cid}"><path d="${path([[538, 474], ...hull.map((y) => [538 + boatHalf(y), y]), [538, 1546], ...hull.reverse().map((y) => [538 - boatHalf(y), y])])}"/></clipPath><g clip-path="url(#${cid})" fill="${M.hole}" opacity=".3">${shadow}</g>` + front;
  return { behind, front, at };
}

// ================= the crowd behind an edge (RAIL, SCOOP, HEAR, PALMS, SHORE) =================
export function crowd(t = 0, st = {}) {
  const y = st.y ?? 1180, x0 = st.x0 ?? 0, x1 = st.x1 ?? 1080, rows = st.rows ?? 3, K = st.k ?? 200, turn = turn10(st.turn ?? 0), to = st.at ?? [540, y - K * 2], palms = ease(st.palms ?? 0), fists = ease(st.fists ?? 0), sw = sway(t, st.sway ?? 8), br = Math.sin(t * Math.PI * 2 / SWAY), seed = st.seed ?? 1, sy = shells(), skip = new Set(st.without ?? []), rim = st.rim, jaw = st.jaw ?? 0.66, up = st.up ?? 1.05;
  let back = sy.defs, front = ""; const at = { heads: [], hands: [] };
  // where a man looks: his own way (0) or all of them at one point (1)
  const face = (x, yy, k, s) => { const own = st.away ? (x < to[0] ? -1 : 1) * (38 + 24 * hash(s * 3.1 + 7)) : (hash(s * 3.1 + 7) - 0.5) * 110, op = -14 + 16 * hash(s * 1.7 + 2), dx = to[0] - x, dy = to[1] - yy, ty = clamp(Math.atan2(dx, (st.depth ?? 2.2) * k) / D, -62, 62), tp = clamp(Math.atan2(dy, (st.depth ?? 2.2) * k + Math.abs(dx)) / D, -34, 16); return { yaw: lerp(own, ty, turn), pitch: lerp(op, tp, turn), look: [lerp(st.away ? (x < to[0] ? -0.7 : 0.7) : (hash(s) - 0.5) * 1.2, clamp(dx / (3 * k), -0.6, 0.6), turn), lerp(-0.1, clamp(dy / (3 * k), -0.6, 0.6), turn)] }; };
  for (let r = rows - 1; r >= 1; r--) { // the rows in the fog: three drawings a row, their heads turn too
    const k = K * (1 - 0.17 * r), far = Math.min(2, r), step = k * 1.18, n = Math.ceil((x1 - x0) / step) + 1, yy = y - K * up - r * K * 0.46, off = (r % 2 ? 0.5 : 0) * step, cls = [0, 1, 2].map((c) => { const xc = lerp(x0, x1, (c + 0.5) / 3), f = face(xc, yy, k, seed * 7 + r * 5 + c); return sym({ k, v: [0, 2, 3, 1][(c + r) % 4], far, jaw, t, tilt: 0, neck: 0.5, wl: 1.35, roll: 1.2 * br, ...f }); });
    back += `<defs>${cls.map((q) => q.def).join("")}</defs>`; for (let i = 0; i < n; i++) { const h = hash(seed * 13 + r * 31 + i), x = x0 + off + i * step + (h - 0.5) * 0.24 * step; back += useAt(cls[clamp(Math.floor((x - x0) / (x1 - x0) * 3), 0, 2)], x + sw * (1 - 0.2 * r), yy + (hash(h * 77) - 0.5) * 0.3 * k, 0.94 + 0.12 * h); }
    back += fogBand(t, y - K * 0.55 - r * K * 0.42, K * 0.34, 0.3, r * 3 + seed, x0 - 60, x1 + 60); }
  const step = K * (st.gap ?? 1.14), n = st.n ?? Math.max(1, Math.round((x1 - x0) / step)), list = Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
  for (const i of list) { if (skip.has(i)) continue; const h = hash(seed * 5 + i * 3), x = lerp(x0, x1, (i + 0.5) / n) + (h - 0.5) * 0.16 * K + sw, yy = y - K * (up + 0.02 + 0.2 * hash(seed + i * 7)), v = (i * 2 + seed) % 6, f = face(x, yy, K, seed * 3 + i), arms = []; at.heads[i] = [x, yy];
    if ((st.palms ?? 0) > 0 || (st.fists ?? 0) > 0) for (const s of st.both ? [-1, 1] : [i % 2 ? -1 : 1]) { const hx = x + s * K * 0.62, lowY = y + K * 0.75, hiY = y - K * (0.16 + 0.12 * hash(i + seed)), p = [hx + s * 0.1 * K * palms, lerp(lowY, hiY, Math.max(palms, fists)) + br * 3], id = `${i}${s < 0 ? "L" : "R"}`; at.hands.push({ id, p });
      arms.push({ side: s, to: p, rest: [hx, hiY], slack: 0.7, pose: palms > 0 && fists > 0 ? "ask" : fists > 0 ? "fist" : "ask", ...(palms > 0 && fists > 0 ? { to2: "fist", u: fists } : {}), ang: -90 + s * 8, thumb: s, hk: K * 1.02, cut: 0.2, name: s < 0 ? "L" : "R" }); }
    const b = deadBust({ x, y: yy, k: K, v, seed: seed + i, t, jaw: jaw * (0.88 + 0.24 * h), roll: (h - 0.5) * 6 * (1 - turn) + 1.2 * br, tilt: 0, neck: 0.5, shells: sy, light: st.light, rim, wl: Math.max(0.5, (y + (st.below ?? 60) - yy) / K - 0.95), belt: false, rings: false, arms, owner: st.owner === false ? undefined : `dead${i}`, net: i % 4 === 1 ? (i % 2 ? 1 : -1) : 0, float: false, ...f });
    back += b.back; if (st.over) front += b.front; else back += b.front; }
  return { back, front, at };
}

// ================= the wall (SWIM): two files in perspective, palms turn to the swimmer as he passes =================
export function wall(t = 0, st = {}) {
  const [vx, vy] = st.vp ?? [540, 690], pass = st.pass ?? 0.5, sy = shells(), sw = sway(t, 8), N = 7; let far = "", near = sy.defs; const at = { heads: [] }, open = (z) => turn10((pass - z + 0.16) / 0.22);   // z 0 = far away, 1 = at us
  const S2 = [sym({ k: 100, v: 0, far: 2, yaw: 30, jaw: 0.6, t, wl: 1.5 }), sym({ k: 100, v: 2, far: 1, yaw: 34, jaw: 0.66, t, wl: 1.5 })]; far += `<defs>${S2.map((q) => q.def).join("")}</defs>`;
  for (let i = 0; i < N; i++) { const z = i / (N - 1), q = 1 / (1 + (1 - z) * 4.2), k = 262 * q, w = 600 * q ** 0.9 + 10, y = lerp(vy, 1000, q) - 0.35 * k;
    for (const s of [-1, 1]) { const x = vx + s * w + sw * q; at.heads.push([x, y, k]); if (i < 4) { for (const j of [1, 0]) far += useAt(S2[i < 2 ? 0 : 1], x + s * j * k * 1.1, y - j * k * 0.1, k / 100, s > 0); const u = open(z); if (u > 0.02 && i > 1) far += tight(hand("open", { x: x - s * k * 0.85, y: y + k * (1.9 - 0.5 * u), k: k * 1.05, ang: -90, side: -s, far: i < 3 ? 2 : 1, plain: true }).svg); continue; }
      const u = open(z), to = [x - s * k * 0.8, y + k * lerp(1.95, 1.35, u) + Math.sin(t * Math.PI * 2 / SWAY) * 3], b = deadBust({ x, y, k, v: (i + (s > 0 ? 3 : 0)) % 6, seed: i * 2 + s, t, yaw: -s * lerp(44, 34, u), pitch: -4, jaw: 0.66, roll: -s * 3, look: [-s * 0.6, 0.3 * u], shells: sy, wl: 1.7, light: [-s * 0.4, -0.8], rim: st.rim ? { ...st.rim, side: -s } : undefined, owner: `dead${i * 2 + (s > 0 ? 1 : 0)}`, patches: [[s * 0.5, 0.7, 2]], arms: [{ side: -s, to, rest: [x - s * k * 0.8, y + k * 1.35], slack: 0.6, pose: "turn", turn: u, ang: -84 - s * 8, thumb: -s, hk: k, cut: 0.2, name: "in" }] });
      if (st.behindMe || i < N - 1) near += b.back + b.front; else near += b.back + b.front; } }
  return { back: far + fogBand(t, vy + 150, 70, 0.34, 4) + near, at };
}

// ================= shot 11: they scoop with a ladle that holds nothing =================
export function scoopMove(t, dips = FP.SCOOPS[11]) { // -> { lift 0..1, tip 0..1, dip 0..1 }  slow, serious, always the same
  let r = { lift: 0.25 * (1 - ease(t / Math.max(0.1, dips[0] - 0.25))), tip: 0, dip: 0 };
  dips.forEach((d, i) => { const u = t - d, e = (dips[i + 1] ?? d + 1.2) - d; if (u >= -0.25 && u < e - 0.25) r = u < 0 ? { lift: 0, tip: 0, dip: ease((u + 0.25) / 0.25) } : { lift: ease((u - 0.02) / 0.5) * (1 - ease((u - (e - 0.62)) / 0.37)), tip: ease((u - 0.3) / 0.26) * (1 - ease((u - (e - 0.58)) / 0.3)), dip: 1 - ease(u / 0.26) }; }); return r; }
export function scoopers(t = 0, st = {}) {
  const V = FP.VIEWS.SCOOP, m = scoopMove(t, st.dips), rail = st.y ?? V.rail.y, sy = shells(), sw = sway(t, 8), br = Math.sin(t * Math.PI * 2 / SWAY), K = st.k ?? 236, LK = st.lk ?? V.ladle.k;
  const cup = l2([V.ladle.dip[0], V.ladle.dip[1] + 40 * m.dip], V.ladle.high, m.lift * 0.86), tilt = lerp(28, 86, Math.max(m.tip, m.lift * 0.55)), ang = 168 + 16 * m.tip + 4 * m.lift, len = 0.92 * LK, a = ang * D, H = [Math.cos(a), Math.sin(a)], grip = [cup[0] - H[0] * (len + 0.25 * LK), cup[1] - H[1] * (len + 0.25 * LK) + 0.12 * LK * (1 - m.tip)];
  const L = ladle("oldBroken", { x: grip[0], y: grip[1], k: LK, ang, side: -1, tilt, t });
  let back = sy.defs, arms = "", over = ""; const at = { cup: L.at.cup, move: m, heads: [] };
  const men = [[128, 0, -1], [330, 3, -1], [540, 4, 0], [742, 5, 1], [946, 2, 1], [226, 1, -1], [648, 0, 1]], P = (u) => [lerp(L.at.grip[0], L.at.cup[0], u), lerp(L.at.grip[1], L.at.cup[1], u)];
  const holds = [[0, "L", 0.04, -24], [5, "L", -0.1, -40], [1, "low", -0.17, -52], [3, "low", 0.2, -128], [6, 0.6], [6, 0.44], [4, 0.3, 0, 0, -1], [4, 0.13]];
  const order = [2, 5, 6, 0, 1, 3, 4], hs = {}; const R = L.at.rim ?? [L.at.cup, L.at.cup], lf = R[0][0] < R[1][0] ? R[0] : R[1];
  const sT = Math.sin(tilt * D);
  for (const [i, w, u, a1, rt = 1] of holds) (hs[i] ??= []).push(w === "L" ? { g: [lf[0] - 6, lf[1] + u * LK], ang: a1, pose: "rim", root: -1, bend: 1 } : w === "low" ? { g: [L.at.cup[0] + u * LK, L.at.cup[1] + 0.2 * LK * sT + 0.02 * LK], ang: a1, pose: "rim", root: u < 0 ? -1 : 1, bend: u < 0 ? 1 : -1 } : { g: P(w), ang: ang + 90, pose: "grip", root: rt, bend: 1 });
  for (const i of order) { const [x, v] = men[i], second = i > 4, yy = rail - K * (i === 2 ? 2.08 : second ? 1.72 : 1.32) - 14 * m.lift + 3 * br, dx = L.at.cup[0] - x; at.heads[i] = [x, yy];
    const b = deadBust({ x: x + sw, y: yy, k: K * (second ? 0.88 : 1), v, seed: 20 + i, t, yaw: clamp(dx / 7, -46, 46), pitch: lerp(12, -16, m.lift) + (i === 2 ? 4 : 0), roll: clamp(dx / 60, -7, 7) + 1.2 * br, look: lookAt({ x, y: yy, k: K }, L.at.cup), jaw: 0.5 + 0.25 * m.lift, neck: i === 2 ? 0.9 : 0.5, shells: sy, wl: 1.1, belt: false, rings: false, idle: false, light: [0.1, -0.9], rim: st.rim, owner: `dead${i}` }); back += b.back;
    for (const [j, h] of (hs[i] ?? []).entries()) { const s = h.root < 0 ? 1 : -1, hk = K * 1.12, from = h.root > 0 ? b.at.shR : b.at.shL; let an = h.ang, A;
      for (let q = 0; q < 4; q++) { const z = hand(h.pose, { x: 0, y: 0, k: hk, ang: an, side: s }).at.grip, ao = { from, to: [h.g[0] - z[0], h.g[1] - z[1]], k: K, t, v, seed: 40 + i + j, len: 1.02, cut: 0.2, bend: h.bend, light: [0.1, -0.9] }; if (q === 3) { A = arm({ ...ao, owner: `dead${i}.${j}` }); break; } an = lerp(an, flex(h.ang, arm(ao).dir), 0.8); }   // the grip stays on the ladle, the wrist never bends too far
      const hh = hand(h.pose, { x: A.wrist[0], y: A.wrist[1], k: hk, ang: an, side: s, fdir: A.dir, light: side1([0.1, -0.9], A.dir), t, seed: i, owner: `dead${i}.${j}`, holds: true }); arms += tight(A.svg) + hh.under; over += hh.over; } }
  const cid = FY.uid("c"); const all = arms + L.back + L.front + over;   // they stand behind the edge: what dips is hidden by it
  return { back, hands: `<clipPath id="${cid}"><rect x="-200" y="-200" width="1500" height="${rail + 200}"/></clipPath><g clip-path="url(#${cid})">${all}</g>`, at };
}

// ================= shot 2a: the face that comes up =================
export function faceUp(t = 0, u, o = {}) {
  const V = FP.VIEWS.FACE_D, d = V.heads.dead, r = u ?? 1 - (1 - clamp(t / 1.15)) ** 3, sink = (1 - r) * 1080, wy = o.waterY ?? V.rail.y - 40, down = turn10((t - 1.55) / 0.3), tip = turn10((t - 1.95) / 0.9), run = clamp(1 - (t - 1.1) / 0.9), sw = sway(t, 5);
  const x = d.x + sw, y = d.y + sink, L = V.ladle, own = [-0.5, -0.1], tl = lookAt({ x, y, k: d.k * 0.5, roll: -17 * tip }, [L.x, L.y]), look = l2(own, [clamp(tl[0] * 1.1, -1, 1), clamp(tl[1] * 1.25, -1, 1)], down);
  const b = deadBust({ x, y, k: d.k, v: 0, seed: 1, t, yaw: d.yaw - 6 * tip, pitch: -5 + 9 * tip, roll: 2 - 19 * tip, jaw: 0.82 + 0.16 * r - 0.04 * tip, look, wl: Math.max(0.3, (wy - y) / d.k - 0.72), neck: 0.46, neckBend: 0.06 * tip, belt: false, rings: false, idle: true, light: o.light ?? [-0.7, -0.6], rim: o.rim ?? { side: -1, col: E.rimLamp, a: 0.85 }, owner: "dead0", net: 1, float: false, hs: 1 });
  const id = FY.uid("w"), z = pens(), hk = d.k, wv = (i, h) => Math.sin(h * 6 - t * 11 + i * 2.1) * 0.012 * hk, col = [mix(M.glint, M.seaL, 0.35), M.glint, M.foam];
  const dn = b.at.down, sd = [dn[1], -dn[0]], mth = b.at.mouth, lip = [mth[0] + dn[0] * 0.13 * hk, mth[1] + dn[1] * 0.13 * hk];
  if (run > 0) for (const [i, p0, w0, ln] of [[0, b.at.eyeL, 0.035, 0.42], [1, b.at.eyeR, 0.05, 0.5], [2, lip, 0.13, 0.75]]) { // it leaves the caves and the mouth in cords that join
    const a0 = i < 2 ? [p0[0] + dn[0] * 0.062 * hk, p0[1] + dn[1] * 0.062 * hk] : p0, n = i < 2 ? 3 : 6, end = ln * hk * (0.55 + 0.45 * run);
    for (let j = 0; j < n; j++) { const f = j / (n - 1) - 0.5, h1 = hash(i * 7 + j), L = [0, 0.18, 0.42, 0.7, 1].map((h) => [a0[0] + sd[0] * f * w0 * 2 * hk * (1 - 0.45 * h) + wv(i + j, h) * (0.2 + h), a0[1] + sd[1] * f * w0 * 2 * hk * (1 - h) + Math.abs(f) * -0.02 * hk + end * h * (0.75 + 0.25 * h1)]); z.line(L, (i < 2 ? 0.026 : 0.042) * hk * run * (0.7 + 0.6 * h1), col[0], { a: 0.06, b: 0.45, op: 0.9 }); z.line(L.map((q) => [q[0] + 0.004 * hk, q[1]]), (i < 2 ? 0.007 : 0.011) * hk * run, col[1 + j % 2], { a: 0.2, b: 0.5 }); } }
  // the water round him: rings, foam where he breaks through
  const q = pens(true); for (let i = 0; i < 4; i++) { const v = ((t / SWAY * 2 + i / 4) % 1), R = 1 + 0.5 * v, op = Math.sin(Math.PI * v); q.line([-1, -0.75, -0.4, 0, 0.4, 0.75, 1].map((s) => [x + s * 0.72 * hk * R, wy - 6 + Math.sqrt(1.02 - s * s) * 44 * R]), 3 + 7 * op, i % 2 ? M.seaL : mix(M.glint, M.seaL, 0.4)); } const sp = clamp(1 - Math.abs(t - 0.35) / 0.55); if (sp > 0) for (let i = 0; i < 14; i++) { const h = hash(i * 3 + 1), a = (i / 13 - 0.5) * 2.4, rr = (0.45 + 0.35 * h) * hk, p = [x + Math.sin(a) * rr, wy - Math.cos(a) * rr * (0.3 + 0.5 * h) * sp]; q.fill([[p[0] - 6, p[1]], [p[0], p[1] - 13 * sp - 2], [p[0] + 6, p[1]], [p[0], p[1] + 7]], i % 3 ? M.foam : M.glint); }
  return { back: `<clipPath id="${id}"><rect x="-200" y="-400" width="1500" height="${f1(wy + 400)}"/></clipPath><g clip-path="url(#${id})">${b.back}${z.svg()}</g>${q.svg()}`, front: "", at: b.at };
}

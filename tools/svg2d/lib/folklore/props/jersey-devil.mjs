// Prop shelf entries for THE JERSEY DEVIL (K5, 11 Dec 2026): jd-horseshoe, jd-hammer, jd-logs, jd-bucket. Lechuza flat shapes, colours from the rawhead look (LK.M after LK.mood(threat)).
// ============================== USAGE ==============================
//   index.mjs imports JD and spreads it into PROPS: prop("jd-horseshoe") ... as every shelf prop (see index.mjs header: P.draw({ x, y, k, rot, t, ...keys }, { threat }), P.hold(k, st), P.size, P.keys, P.what).
//   x, y = screen px of the GRIP point; k = px per cm; rot = deg clockwise about the grip; the prop's drawing frame is x right, y DOWN, cm, origin = the grip.
//   Also exported for the set parts: shoeShape (outline + holes, cm), drawShoe(map, sc, M), SHOE (sizes), grips(kind, st) -> { name: [x, y] cm relative to the prop's origin }.
// jd-horseshoe  iron horseshoe 12 x 13.5 cm, branch 2.8 cm, SEVEN nail holes (3 per branch + the hang hole at the arch). Points UP at rot 0. Keys: grip "mid" (default: the point
//               between the two branches, 8.9 cm = 0.35 hh apart at hh 25.5) | "L" | "R" (one branch centre). Two hands: hold the same prop once with grip "L" and once "R" (same x, y, rot of the SAME pose:
//               the rig positions the prop from one hand, the other hand goes to grips(kind).R). grips: L [-4.5, 0], R [4.5, 0], hang [0, 9] (the hang hole, 9 cm below the grips on the arch)
// jd-hammer     claw hammer 26 cm handle + iron head, head up at rot 0, claw to the LEFT, striking face right. Grip = 7 cm up the handle (a hand's width above the butt). Keys: none.
// jd-logs       two split logs 34 x 9 cm (bark side, pale split face) as a carried pair. Keys: n 2 (1 = one log), gap 0.6 (cm between them), fan 0 (deg the second log turns: 8 for a loose armful).
//               Origin = the pair's centre (the forearm cradle / the fingers); a thrown log = n 1 + rot spin.
// jd-bucket     stave pail 28 cm (12.4 -> 14.6 cm radius), two iron hoops, bail arc, side view (NOT B1's 3/4 pail: that one cannot tip). Keys: grip "bail" (default; the apex) | "base" (the base's back
//               corner, 2nd hand), bail 38 (apex cm above the base when held), water 1 (0..1 level seen in the mouth when upright), pour 0..1 (a stream falls screen-down from the lip once rot > 60 deg;
//               length pour x 70 cm), t. Tipped 110 deg = rot 110 about the bail hand. grips: bail [0, -bail] from base centre, base [12, 0].
import { LK } from "../../legend-rawhead-look.mjs";
import { n, mix } from "../look.mjs";

const INK = "#15152B";
const R = Math.PI / 180;
export const SHOE = { w: 12, h: 13.5, branch: 2.8, grip: 4.5, holes: 7, hang: [0, 1.85] };
// outline in (u right, v up) cm, origin = the arch's bottom centre; outer from the left tip round the arch to the right tip, then the inner edge back
const OUT = [[-5.9, 13.5], [-6.0, 9], [-5.6, 5], [-4.2, 2], [-2.2, 0.5], [0, 0], [2.2, 0.5], [4.2, 2], [5.6, 5], [6.0, 9], [5.9, 13.5]];
const INN = [[3.1, 13.5], [3.2, 9], [2.9, 6], [1.8, 4.3], [0, 3.7], [-1.8, 4.3], [-2.9, 6], [-3.2, 9], [-3.1, 13.5]];
const HOLES = [[-4.5, 11.5], [-4.5, 8.2], [-3.9, 5.2], [4.5, 11.5], [4.5, 8.2], [3.9, 5.2]];
export const shoeShape = { out: OUT, inn: INN, holes: HOLES, hang: SHOE.hang };
const dense = (pts) => { const o = []; pts.forEach((p, i) => { const q = pts[i + 1]; o.push(p); if (q) for (let j = 1; j < 3; j++) o.push([p[0] + (q[0] - p[0]) * j / 3, p[1] + (q[1] - p[1]) * j / 3]); }); return o; };
// map(u, v) -> [x, y] screen px (u, v in cm, origin = the HANG hole); sc = px per cm there. Returns the svg of one shoe.
export function drawShoe(map, sc, M) {
  const h = SHOE.hang, m = (p) => map(p[0] - h[0], p[1] - h[1]), pts = [...dense(OUT), ...dense(INN)].map(m);
  const d = `M${pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z`, iw = Math.max(2, 0.2 * sc);
  let s = `<path d="${d}" fill="${M.iron}" stroke="${INK}" stroke-width="${n(iw)}" stroke-linejoin="round"/>`;
  s += `<path d="M${[[-5.2, 12.8], [-5.4, 9], [-4.9, 5.2], [-3.6, 2.7], [-1.8, 1.3]].map((p) => m(p)).map((p) => `${n(p[0])},${n(p[1])}`).join("L")}" fill="none" stroke="${mix(M.iron, "#ffffff", 0.45)}" stroke-width="${n(Math.max(1.4, 0.32 * sc))}" stroke-linecap="round" opacity="0.7"/>`;
  for (const p of [...HOLES, SHOE.hang]) { const q = m(p), r = Math.max(1.3, (p === SHOE.hang ? 0.62 : 0.5) * sc); s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="${M.crack}" stroke="${mix(M.iron, "#ffffff", 0.3)}" stroke-width="${n(Math.max(0.8, 0.12 * sc))}"/>`; }
  return s;
}

// ---- helpers: local cm (y down) -> screen
const mk = (st) => { const k = st.k ?? 1, a = (st.rot ?? 0) * R, c = Math.cos(a), s = Math.sin(a), x0 = st.x ?? 0, y0 = st.y ?? 0; return (u, v) => [x0 + k * (u * c - v * s), y0 + k * (u * s + v * c)]; };
const poly = (T, pts, fill, w, k, close = true) => `<path d="M${pts.map((p) => T(p[0], p[1])).map((p) => `${n(p[0])},${n(p[1])}`).join("L")}${close ? "Z" : ""}" fill="${fill}" stroke="${INK}" stroke-width="${n(Math.max(2, w * k))}" stroke-linejoin="round" stroke-linecap="round"/>`;
const line = (T, pts, col, w, k, a = 1) => `<path d="M${pts.map((p) => T(p[0], p[1])).map((p) => `${n(p[0])},${n(p[1])}`).join("L")}" fill="none" stroke="${col}" stroke-width="${n(Math.max(1.2, w * k))}" stroke-linecap="round" opacity="${a}"/>`;
const mood = (o) => { if (o.threat != null) LK.mood(o.threat); return LK.M; };

// ---- grips (cm, relative to each prop's origin)
export function grips(kind, st = {}) {
  if (kind === "jd-horseshoe") return { L: [-4.5, 0], R: [4.5, 0], hang: [0, 9] };
  if (kind === "jd-bucket") { const b = st.bail ?? 38; return st.grip === "base" ? { bail: [-12, -b], base: [0, 0] } : { bail: [0, 0], base: [12, b] }; }
  if (kind === "jd-hammer") return { grip: [0, 0] };
  return { mid: [0, 0] };
}

function horseshoe(st = {}, o = {}) {
  const M = mood(o), k = st.k ?? 1, T = mk(st), g = st.grip === "L" ? [-4.5, 9] : st.grip === "R" ? [4.5, 9] : [0, 9];   // grip height 9 cm up the branches
  const h = SHOE.hang;
  return drawShoe((u, v) => T(u + h[0] - g[0], -(v + h[1] - g[1])), k, M);
}
function hammer(st = {}, o = {}) {
  const M = mood(o), k = st.k ?? 1, T = mk(st), w = 0.22;
  let s = poly(T, [[-1.15, 7], [1.15, 7], [1.5, 6.3], [1.0, -18.6], [-1.0, -18.6], [-1.5, 6.3]], M.wood, w, k);
  s += line(T, [[-0.35, 6], [-0.25, -17]], M.woodT, 0.4, k, 0.7) + line(T, [[0.5, -4], [0.6, -14]], mix(M.wood, "#ffffff", 0.3), 0.3, k, 0.6);
  s += poly(T, [[-2.2, -18.4], [2.3, -18.4], [2.4, -24.2], [-2.2, -24.2]], M.iron, w, k);
  s += poly(T, [[2.3, -18.0], [4.9, -18.4], [4.9, -24.4], [2.3, -24.8]], mix(M.iron, "#ffffff", 0.15), w, k);                       // striking face
  s += poly(T, [[-2.2, -24.2], [-6.4, -23.2], [-8.4, -19.6], [-6.6, -20.2], [-2.2, -21.4]], M.iron, w, k);                       // the claw
  s += line(T, [[-1.6, -23.4], [-1.5, -19.2]], mix(M.iron, "#ffffff", 0.45), 0.4, k, 0.7);
  return s;
}
function log(T, k, M, y, fan, seed) {
  const RT = (p) => { const a = fan * R, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - (p[1]) * s, p[0] * s + (p[1]) * c + y]; };
  const L = (pts, fill, w) => poly((u, v) => T(...RT([u, v])), pts, fill, w, k);
  let s = L([[-17, -4.5], [17, -4.5], [18.2, -2], [18.2, 2.2], [17, 4.5], [-17, 4.5], [-18.2, 2.2], [-18.2, -2]], M.beam, 0.22);
  s += L([[-16.4, -4.0], [16.4, -4.0], [17, -3.6], [17, 0.6], [-17, 0.6], [-17, -3.6]], M.plankT, 0.12);             // the pale split face
  for (let i = 0; i < 4; i++) s += `<path d="M${T(...RT([-14 + i * 8 + seed, -2.6 + (i % 2)])).map(n)}L${T(...RT([-8 + i * 8 + seed, -2.4 + (i % 2)])).map(n)}" stroke="${M.woodT}" stroke-width="${n(Math.max(1.2, 0.16 * k))}" opacity="0.7"/>`;
  for (let i = 0; i < 3; i++) s += `<path d="M${T(...RT([-12 + i * 12 + seed, 1.8])).map(n)}L${T(...RT([-9 + i * 12 + seed, 2.6])).map(n)}" stroke="${M.soot}" stroke-width="${n(Math.max(1.4, 0.2 * k))}" stroke-linecap="round" opacity="0.8"/>`;   // bark furrows
  return s;
}
function logs(st = {}, o = {}) {
  const M = mood(o), k = st.k ?? 1, T = mk(st), two = (st.n ?? 2) > 1, gap = st.gap ?? 0.6;
  return (two ? log(T, k, M, 4.5 + gap / 2, (st.fan ?? 0), 2) : "") + log(T, k, M, two ? -4.5 - gap / 2 : 0, 0, 5);
}
function bucket(st = {}, o = {}) {
  const M = mood(o), k = st.k ?? 1, bail = st.bail ?? 38, w = clampN(st.water ?? 1), base = st.grip === "base" ? [12, 0] : [0, -bail];   // origin = the grip: shift base-centre-relative points by -base
  const T0 = mk(st), T = (u, v) => T0(u - base[0], v - base[1]), W = 0.22, tilt = Math.abs(st.rot ?? 0);
  const lowWater = tilt < 50;
  let s = "";
  // bail arc behind the body: ears (+-14.9, -24.2) up to the apex (0, -bail)
  const arc = [[-14.9, -24.2], [-13, -(24.2 + (bail - 24.2) * 0.7)], [-6, -(bail - 1.5)], [0, -bail], [6, -(bail - 1.5)], [13, -(24.2 + (bail - 24.2) * 0.7)], [14.9, -24.2]];
  const bd = `M${arc.map((p) => T(p[0], p[1])).map((p) => `${n(p[0])},${n(p[1])}`).join("L")}`;
  s += `<path d="${bd}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(5, 0.95 * k + 3))}" stroke-linejoin="round"/><path d="${bd}" fill="none" stroke="${M.iron}" stroke-width="${n(Math.max(3, 0.95 * k))}" stroke-linejoin="round"/>`;
  s += poly(T, [[-12.4, 0], [12.4, 0], [14.6, -28], [-14.6, -28]], M.wood, W, k);
  for (let i = 1; i < 6; i++) { const u = -1 + i / 3; s += line(T, [[u * 12.4, -0.8], [u * 14.6, -27.2]], M.woodT, 0.22, k, 0.7); }
  s += line(T, [[-10.8, -3], [-12.6, -25]], mix(M.wood, "#ffffff", 0.3), 0.5, k, 0.45);
  for (const [v, sd] of [[5, 1], [21.5, 2]]) { const r = 12.4 + (14.6 - 12.4) * v / 28; s += poly(T, [[-r - 0.15, -v - 1.1], [r + 0.15, -v - 1.1], [r + 0.2, -v + 1.1], [-r - 0.2, -v + 1.1]], M.iron, 0.14, k); }
  // the mouth: a thin ellipse (we look from the side, slightly above)
  const mouth = Array.from({ length: 14 }, (_, i) => { const a = Math.PI * 2 * i / 14; return [14.6 * Math.cos(a), -28 + 2.4 * Math.sin(a)]; });
  s += poly(T, mouth, lowWater ? mix(M.wood, "#ffffff", 0.1) : M.wood, W, k);
  if (lowWater && w > 0.02) { const wy = -28 + 0.8 + (1 - w) * 3, wr = 13.2; s += poly(T, Array.from({ length: 14 }, (_, i) => { const a = Math.PI * 2 * i / 14; return [wr * Math.cos(a), wy + 1.7 * Math.sin(a)]; }), mix(M.stone ?? M.wash, M.flag, 0.3), 0.1, k) + line(T, [[-5, wy - 0.4], [2, wy - 0.7]], "#ffffff", 0.3, k, 0.55); }
  for (const sg of [-1, 1]) s += `<circle cx="${n(T(sg * 14.9, -24.2)[0])}" cy="${n(T(sg * 14.9, -24.2)[1])}" r="${n(Math.max(2, 0.9 * k))}" fill="${M.iron}" stroke="${INK}" stroke-width="2"/>`;
  // the pour: from the lip that is lowest on screen, a stream falls straight down in screen space
  if ((st.pour ?? 0) > 0.02 && tilt > 60) {
    const L = pourLip(st, base), len = (st.pour ?? 0) * 70 * k / 1, col = mix(M.stone ?? M.wash, "#bcd0e8", 0.5);
    const x0 = L[0], y0 = L[1];
    s += `<path d="M${n(x0)},${n(y0)}C${n(x0 - 6 * k * 0.25)},${n(y0 + len * 0.3)} ${n(x0 - 8 * k * 0.25)},${n(y0 + len * 0.7)} ${n(x0 - 9 * k * 0.25)},${n(y0 + len)}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(6, 3.4 * k))}" stroke-linecap="round" opacity="0.85"/><path d="M${n(x0)},${n(y0)}C${n(x0 - 6 * k * 0.25)},${n(y0 + len * 0.3)} ${n(x0 - 8 * k * 0.25)},${n(y0 + len * 0.7)} ${n(x0 - 9 * k * 0.25)},${n(y0 + len)}" fill="none" stroke="${col}" stroke-width="${n(Math.max(4, 2.4 * k))}" stroke-linecap="round"/>`;
  }
  return s;
}
const clampN = (v) => Math.min(1, Math.max(0, v));
// screen position of the bucket's pouring lip: the rim corner nearest the ground after rotating by st.rot about the grip
function pourLip(st, base) {
  const T0 = mk(st), cands = [[-14.6, -28], [14.6, -28]].map((p) => T0(p[0] - base[0], p[1] - base[1]));
  return cands.reduce((a, b) => (b[1] > a[1] ? b : a));
}

const entry = (id, what, tags, keys, size, anchor, draw, holdGrip) => ({
  id, kind: id.slice(3), video: "jersey-devil", what, tags: [...tags, "new-jersey", "pine-barrens", "cottage"], keys, size, look: { resetIds() {}, mood: (t) => LK.mood(t) }, anchor, draw,
  hold: (k, st = {}) => { const g = holdGrip(st); return { id, grip: g, k, turn: false, rot0: st.rot ?? 0, draw: (x, y, rot) => draw({ ...st, x, y, k, rot }, {}) }; },
});
export const JD = [
  entry("jd-horseshoe", "iron horseshoe 12 x 13.5 cm with 7 nail holes, points UP; hung on the door nail by the arch hole or held by both branches 8.9 cm (0.35 hh) apart; origin = the grip between the branches (st.grip L | R for one branch)", ["horseshoe", "iron", "luck", "protection", "door", "charm", "hang"], ["grip"], { len: 14, w: 13 }, "centre", (st, o) => horseshoe({ k: 1, ...st }, o), () => [0, 0]),
  entry("jd-hammer", "claw hammer, wooden handle 26 cm + iron head (claw left, face right), head up; grip 7 cm up the handle", ["hammer", "tool", "iron", "nail", "wood"], [], { len: 33, w: 14 }, "centre", (st, o) => hammer({ k: 1, ...st }, o), () => [0, 0]),
  entry("jd-logs", "two split logs 34 x 9 cm (bark side, pale split face), carried as a pair or thrown one at a time (st.n 1 | 2, st.gap, st.fan deg); origin = the pair's centre", ["log", "wood", "fire", "firewood", "hearth"], ["n", "gap", "fan"], { len: 37, w: 20 }, "centre", (st, o) => logs({ k: 1, ...st }, o), () => [0, 0]),
  entry("jd-bucket", "stave pail 28 cm (side view, two hoops, iron bail) held by the bail with one hand and the base with the other, tips to 110 deg and pours a stream; st.grip bail | base, st.pour 0..1", ["bucket", "pail", "water", "wood", "hearth"], ["grip", "bail", "water", "pour"], { len: 44, w: 32 }, "centre", (st, o) => bucket({ k: 1, ...st }, o), () => [0, 0]),
];

// Rawhead and Bloody Bones: the ROOM, the open-tread stairs, the cupboard front + THE door, the named views (B1, 10 Dec 2026).
// One stone-cottage room at night in the La Lechuza look. Plan cm, x east 0-480, y south 0-400, h up, origin = the room's inner NW
// corner on the floor (DESIGN-SETS.md sections 0-2, DESIGN-SETS-2.md section 4). Camera = the Adze camera() copied verbatim.
// EVERY colour comes from LK.M (legend-rawhead-look.mjs, `LK`) after LK.mood(threat); no hex here except neutral window night.
// Deterministic: hash seeds only. Screen space 1080 x 1920. Out of scope: furniture / hearth (B2), small props (B3), light pools (B4),
// people, the creature, the shot board.
//
// ============================== USAGE (every export) ==============================
// import * as RS from "./legend-rawhead-sets.mjs";
// PER FRAME:  RS.resetIds(); LK.mood(threat); const c = RS.cam("frame0", p, over?); const r = RS.room(LK, c, t, st);
//   ONE <svg> with LK.defs():  r.back -> (B2 furniture, B3 jug / mat) -> r.inside (cupboard interior, masked to the opening) ->
//   (B3 bones, B6 creature: wrap in RS.slitMask(c, crack, swing).wrap(svg)) -> r.leaf (door leaf + lip) -> people -> r.front
//   (rail, posts, landing lip: drawn over people) -> light pools (B4) -> LK.grade() -> LK.vignette() -> LK.grain(seed).
//   String(r) = back + inside + leaf + front in that order (the whole bare room, no people).
//
// VIEWS   { name: { C: [x, y, h] cm, yaw deg (0 east, 90 south, -90 north), pitch deg (+ looks down), F px, cx 540, cy 960,
//           push: [F0, F1] | null, drift: [dx, dy, dh] cm over the shot | null, crack, shots: [shot numbers] } }  24 views, section 4.
//   Section 4 numbers = first pass; changes made by the view board (yaw +-6, F +-10 %, C +-20 cm) are marked "BOARD" in the table below.
// SHOTS   { shot id (1, 2 ... "15a", "15b" ...): { view, t (s), push, drift, crack, swing? } }  every shot of section 4 (shot 5.. default crack 0.1 ..)
// cam(view, t = 0, over = {})   view = name | a view object; t = shot progress 0..1 (push/drift eased in-out); over = { F, push, drift, C, yaw,
//   pitch } overrides (a second shot on the same view: cam("granLook", p, SHOTS[10])). -> camera object { project([x,y,h]) -> {x,y,s,z}, poly, depth, F, C, v }.
// room(LK, cam, t, st)   st (all optional, defaults): crack .55 (0..1: free-edge gap 14 c cm, 1.0 = 14 cm), swing 0 (0..1: 0 -> 75 deg, shot 26), lip 0 (0..1 lit lip
//   on the jamb, the caller passes max(candle) * facing + fire * .5), lipCol (default M.glowCandle), winEve 0 / winMorn 0 (0..1 window + yard-door light),
//   yard 0 (0..1 yard door open 0 -> 100 deg), scratch false (jug scratch marks at (240, 190)), glint false (bone glint in slot 7), granDoor 0 (0..1 her doorway
//   edge), frame true (draw cupboard front), seed 1.  -> { back, inside, leaf, front, at, cam, door, mask, toString }.
//   at = screen anchors { x, y, k (px per cm) }: crack (299,78,62), doorC, tread1..9 (centre), landing, floorC (floor under the camera axis), stairFoot, newel.
// door(LK, cam, st)  -> { inside, leaf, mask, toString }   the door alone (st: crack, swing, lip, lipCol). inside = interior (dark, 2-tone) clipped by mask.
// slitMask(cam, crack = .55, swing = 0) -> { id, defs, d, wrap(svg), inCupboard }  d = the opening (doorway minus leaf) as a path; wrap(svg) puts svg in
//   a <mask> of that opening (white = opening, black = leaf). If the camera is INSIDE the cupboard wrap() returns svg unmasked (inCupboard true).
// surfaces(cam, o = {})  -> logs + returns { floor, tread1..9, landing, nosing: { 1..9: {id, a, b} }, plan(x, y, h) }  (contacts.surface lines, screen px,
//   a -> b left to right); o.floor = [x, y] the plan point of the floor line (default under the camera axis 250 cm out); o.axis "x" | "y" to force the
//   line direction (default: the tread axis most across the view). nosing = the front (W) top lip of each tread, y 4..76.
// GEO     the numbers: rise 23.6, going 20, tread(i) -> { x0, x1, top }, hS(x) cupboard ceiling, stringerTop(x), leafAngle(crack, swing) deg,
//   CRACK = [299, 78, 62] (the face point), DOOR = { x0 250, x1 298, h0 4 (bottom gap 4 cm), h1 104, y 83 }, ROOM = { W 480, D 400, H 225 }, slotRect(i) = 3D slot window i.
// Stairs: 9 open treads (24 x 80, 4.5 thick, NO risers: 19 cm slots, arm slot >= 16 cm), cut stringer on the room side, newel + mid post + top post, rail 76-85
//   above the nosings, no balusters; stairwell hole x 120..310 (the landing starts at x 310, slab top h 236; DESIGN's hole x..380 overlaps the landing, 310 used).
// Placeholders and the fallback palette live in legend-rawhead-views-board.mjs.
import { n, lerp, hash, mix } from "./legend.mjs";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)); // legend.mjs clamp is 1-arg
import { surface } from "./contacts.mjs";

let UID = 0;
let INKN = 0;
export const resetIds = () => { UID = 0; INKN = 0; };
const INK_C = "#17121f";   // T-X8: the set ink (6-8 px swelling on door, stringer, nosings, rail, posts, beams; 4 px on joints and stones)
const uid = (p) => `rh${p}${UID++}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (q, close = true) => "M" + q.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.max(-60, Math.min(...xs)), Math.max(-60, Math.min(...ys)), Math.min(1140, Math.max(...xs)), Math.min(1980, Math.max(...ys))]; };
const ease = (p) => p * p * (3 - 2 * p);

// ---------------------------------------------------------------- the 3D camera (verbatim from legend-adze-sets.mjs l.90-118)
function camera(v) {
  const th = v.yaw * Math.PI / 180, pi = (v.pitch || 0) * Math.PI / 180, C = v.C, F = v.F;
  const f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0];
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], rel = (P) => [P[0] - C[0], P[1] - C[1], P[2] - C[2]];
  const depth = (P) => dot(rel(P), f);
  const project = (P) => { const d = rel(P), z = Math.max(1, dot(d, f)); return { x: v.cx + F * dot(d, r) / z, y: v.cy - F * dot(d, u) / z, s: F / z, z }; };
  const poly = (P3, zn = 14) => {
    const out = [];
    P3.forEach((a, i) => { const b = P3[(i + 1) % P3.length], za = depth(a) - zn, zb = depth(b) - zn;
      if (za >= 0) out.push(a);
      if ((za >= 0) !== (zb >= 0)) { const t = za / (za - zb); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]); } });
    return out.map((p) => { const q = project(p); return [q.x, q.y]; });
  };
  return { project, poly, depth, F, C, v, f, r };
}

// ---------------------------------------------------------------- the numbers
export const ROOM = { W: 480, D: 400, H: 225 };
export const GEO = {
  rise: 23.6, going: 20, tread: (i) => ({ x0: 106 + 20 * i, x1: 130 + 20 * i, top: 23.6 * i }),
  hS: (x) => (x >= 310 ? 205 : 1.18 * (x - 130) - 30),
  stringerTop: (x) => 1.18 * (x - 126),
  leafAngle: (crack = 0.55, swing = 0) => { const g = 14 * clamp(crack, 0, 1), a0 = Math.asin(Math.min(1, g / 48)) * 180 / Math.PI; return lerp(a0, 75, clamp(swing, 0, 1)); },
  CRACK: [299, 78, 62], DOOR: { x0: 250, x1: 298, h0: 4, h1: 104, y: 83 }, ROOM,
  slotRect: (i) => { const a = 23.6 * i, b = 23.6 * (i + 1) - 4.5; return [[130 + 20 * i, 82, a], [150 + 20 * i, 82, a], [150 + 20 * i, 82, b], [130 + 20 * i, 82, b]]; },
};
const hS = GEO.hS, R2D = Math.PI / 180;

// ---------------------------------------------------------------- VIEWS (section 4; BOARD = changed by the view board)
const V = (C, yaw, pitch, F, o = {}) => ({ C, yaw, pitch, F, cx: 540, cy: 960, push: null, drift: null, crack: 0.55, shots: [], ...o });
export const VIEWS = {
  frame0: V([318, 132, 12], -119, -45, 1020, { push: [1020, 1100], crack: 1, shots: [1, 19] }),   // Fable face 2: low SE camera looks into the open gap (door swing 0.15 = 22 cm); face 440 px at y ~1150, Tom's head on tread 5 at y ~700 (upper LEFT: the set mirrors I1)
  crackClose: V([318, 150, 66], -112, -2, 1500, { push: [1500, 1580], shots: [2, 17] }),
  floorHeel: V([300, 170, 10], -126, -4, 1000, { push: [1000, 1080], shots: [3] }),
  slitPeek: V([262, 175, 45], -62, 2, 1700, { shots: [4] }),
  eveJug: V([235, 330, 50], -95, 5, 1300, { crack: 0.1, shots: [5] }),
  eveKneel: V([395, 160, 55], -160, 6, 1350, { drift: [-15, 0, 0], crack: 0.15, shots: [6] }),
  slitOut: V([318, 70, 74], 144, 3, 1150, { push: [1150, 1300], crack: 0.2, shots: [7] }),
  catLie: V([320, 395, 70], -82, 6, 1000, { crack: 0.2, shots: [8] }),
  granLook: V([90, 235, 120], -22, 8, 1100, { push: [1100, 1250], crack: 0.3, shots: [9, 10] }),
  bedSide: V([255, 350, 85], 5, 12, 1150, { drift: [20, 0, 0], crack: 0.35, shots: [11, 14] }),
  bedToDoor: V([430, 330, 95], -125, 4, 1050, { crack: 0.35, shots: [12] }),
  bedClose: V([330, 300, 80], 40, 8, 1700, { push: [1700, 1800], crack: 0.35, shots: [13] }),
  stoolInsert: V([395, 330, 45], -40, 20, 1800, { crack: 0.35, shots: ["15a"] }),
  roomNW: V([455, 385, 100], -140, 6, 850, { crack: 0.35, shots: ["15b", 16] }),
  bedSit: V([330, 285, 75], 50, 0, 1300, { shots: [18] }),
  ankle: V([262, 150, 95], -118, -12, 1400, { shots: [20, 25] }),
  clingDown: V([300, 40, 230], 180, 32, 1300, { shots: [21] }),
  landingUp: V([140, 170, 90], -50, -30, 1000, { shots: [22, 23] }),
  granClose: V([245, 110, 230], -25, -8, 2000, { push: [2000, 2080], shots: [24] }),
  crackUp: V([300, 178, 22], -100, -35, 1100, { shots: [26] }),
  chairMorn: V([240, 300, 95], -15, 5, 1100, { drift: [10, 0, 0], crack: 0, shots: [27] }),
  shawlStairs: V([300, 190, 70], -115, -10, 1250, { push: [1250, 1350], crack: 0, shots: [28] }),
  floorTom: V([400, 200, 60], -150, 4, 1000, { crack: 0, shots: [29] }),
  earDoor: V([340, 150, 75], -125, 0, 1300, { push: [1300, 2600], drift: [-40, 0, 0], crack: 0.05, shots: [30] }),
};
// every shot: view + its own push / drift / crack (t = start seconds, posted speed)
const S_ = (view, t, o = {}) => ({ view, t, ...o });
export const SHOTS = {
  1: S_("frame0", 0.0, { push: [1020, 1100], crack: 1, swing: 0.15 }), 2: S_("crackClose", 2.6), 3: S_("floorHeel", 5.3, { C: [226, 180, 36], yaw: -66, pitch: 22, push: [1000, 1080] }), 4: S_("slitPeek", 9.0, { push: null }),
  5: S_("eveJug", 11.4, { push: null, crack: 0.1 }), 6: S_("eveKneel", 16.4, { crack: 0.15, C: [360, 150, 34], yaw: -131, pitch: 13, push: [1800, 1950] }), 7: S_("slitOut", 20.3, { crack: 0.2, C: [340, 54, 72], yaw: 144, pitch: 6, push: [1150, 1300] }),
  8: S_("catLie", 22.0, { crack: 0.2 }), 9: S_("granLook", 24.0, { push: [1100, 1250], crack: 0.3 }), 10: S_("granLook", 27.2, { push: [1250, 1350], crack: 0.3 }),
  11: S_("bedSide", 30.7, { crack: 0.35 }), 12: S_("bedToDoor", 35.6, { crack: 0.35 }), 13: S_("bedClose", 36.6, { crack: 0.35 }),
  14: S_("bedSide", 40.6, { push: [1500, 1500], drift: null, crack: 0.35 }), "15a": S_("stoolInsert", 41.9, { crack: 0.35 }), "15b": S_("roomNW", 43.1, { push: null, crack: 0.35 }),
  16: S_("roomNW", 45.6, { push: [850, 1000], crack: 0.45 }), 17: S_("crackClose", 47.6, { push: [1500, 1650] }), 18: S_("bedSit", 49.8, { crack: 0.55 }),
  19: S_("frame0", 52.4, { push: [1020, 1095], crack: 1, swing: 0.15 }), 20: S_("ankle", 53.9, { C: [140, 150, 128], yaw: -57, pitch: 2, push: [1500, 1600] }), 21: S_("clingDown", 55.1, { C: [140, 150, 128], yaw: -48, pitch: -5, push: [2250, 2350] }), 22: S_("landingUp", 56.4, { push: null }),
  23: S_("landingUp", 60.4, { push: [1000, 1250] }), 24: S_("granClose", 64.7), 25: S_("ankle", 68.3, { C: [140, 150, 128], yaw: -57, pitch: 5, push: [1500, 1500] }),
  26: S_("crackUp", 70.6, { push: null, crack: 0.55 }), 27: S_("chairMorn", 72.1, { crack: 0 }), 28: S_("shawlStairs", 74.8, { crack: 0 }),
  29: S_("floorTom", 79.4, { crack: 0 }), 30: S_("earDoor", 81.6, { crack: 0.05 }),
};
export function cam(view, t = 0, over = {}) {
  const v0 = typeof view === "string" ? VIEWS[view] : view;
  if (!v0) throw new Error(`rawhead cam: unknown view ${view}`);
  const o = { ...v0, ...over }, p = ease(clamp(t, 0, 1));
  const F = o.push ? lerp(o.push[0], o.push[1], p) : o.F;
  const d = o.drift || [0, 0, 0], C = (over.C ?? v0.C).map((c, i) => c + d[i] * p);
  return camera({ C, yaw: o.yaw, pitch: o.pitch, F, cx: o.cx ?? 540, cy: o.cy ?? 960 });
}

// ---------------------------------------------------------------- drawing helpers (3D points -> svg)
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
function face(LK, c, P3, fill, o = {}) {
  const q = c.poly(P3, o.zn ?? 4); if (q.length < 3) return "";
  const d = D(q), op = o.alpha != null && o.alpha < 1 ? ` opacity="${n(o.alpha)}"` : ""; let s;
  if (o.np || o.in) { const cid = uid("c"); s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"${op}/><g clip-path="url(#${cid})"${op}>${o.np ? LK.patches(bbox(q), o.cols ?? [o.tone ?? fill], o.seed ?? 1, o.np, o.pa ?? 0.3) : ""}${o.in ?? ""}</g>`; }
  else s = `<path d="${d}" fill="${fill}"${op}/>`;
  if (o.sw) s += LK.ink(d, o.sw, 11 + INKN++, 1, INK_C);
  if (o.ink) s += `<path d="${d}" fill="none" stroke="${o.line ?? LK.INK}" stroke-width="${n(o.ink)}" stroke-linejoin="round" opacity="${o.inkA ?? 0.6}"/>`;
  return s;
}
function segPts(c, a, b, zn = 4) {
  const za = c.depth(a) - zn, zb = c.depth(b) - zn; if (za < 0 && zb < 0) return null;
  let A = a, B = b; if (za < 0) A = lerp3(a, b, za / (za - zb)); else if (zb < 0) B = lerp3(a, b, za / (za - zb));
  return [c.project(A), c.project(B)];
}
const ln = (c, a, b, col, wcm, minpx = 1, al = 1) => { const q = segPts(c, a, b); if (!q) return ""; const s = (q[0].s + q[1].s) / 2; return `<path d="M${n(q[0].x)},${n(q[0].y)}L${n(q[1].x)},${n(q[1].y)}" stroke="${col}" stroke-width="${n(Math.max(minpx, wcm * s))}" stroke-linecap="round" fill="none"${al < 1 ? ` opacity="${n(al)}"` : ""}/>`; };
const inkSeg = (LK, c, a, b, w) => { const q = segPts(c, a, b); return q ? LK.ink(`M${n(q[0].x)},${n(q[0].y)}L${n(q[1].x)},${n(q[1].y)}`, w, 31 + INKN++, 1, INK_C) : ""; };
// T-X8 plank grain: 3 wavering grain strokes + 1 knot per plank; Pf(u, h) -> 3D point on the plank's plane, u0..u1 across, h0..h1 along
function grainPlank(LK, c, Pf, u0, u1, h0, h1, id, M) {
  let s = ""; const w = u1 - u0, L = h1 - h0;
  for (let g = 0; g < 3; g++) { const u = u0 + w * (0.2 + g * 0.3) + jit(id * 7 + g, w * 0.05), a = h0 + 3 + hash(id * 3 + g) * L * 0.12, b = h1 - 3 - hash(id * 5 + g) * L * 0.2, m = (a + b) / 2 + jit(id * 11 + g, L * 0.12);
    s += pl(c, [Pf(u, a), Pf(u + jit(id * 13 + g, w * 0.07), m), Pf(u + jit(id * 17 + g, w * 0.07), b)], M.soot, 0.7, 2, 0.6); }
  const ku = u0 + w * (0.3 + 0.4 * hash(id * 19)), kh = h0 + L * (0.2 + 0.55 * hash(id * 23)), kr = Math.min(w * 0.16, 3);
  s += face(LK, c, Array.from({ length: 10 }, (_, j) => { const a = j / 10 * 6.283; return Pf(ku + Math.cos(a) * kr, kh + Math.sin(a) * kr * 1.6); }), M.soot, { alpha: 0.75, sw: 3 });
  return s;
}
const pl = (c, pts, col, wcm, minpx = 1, al = 1) => { let s = ""; for (let i = 0; i + 1 < pts.length; i++) s += ln(c, pts[i], pts[i + 1], col, wcm, minpx, al); return s; };
const boxFaces = (x0, x1, y0, y1, h0, h1) => [
  ["N", [0, -1, 0], [[x0, y0, h0], [x1, y0, h0], [x1, y0, h1], [x0, y0, h1]]], ["S", [0, 1, 0], [[x0, y1, h0], [x1, y1, h0], [x1, y1, h1], [x0, y1, h1]]],
  ["W", [-1, 0, 0], [[x0, y0, h0], [x0, y1, h0], [x0, y1, h1], [x0, y0, h1]]], ["E", [1, 0, 0], [[x1, y0, h0], [x1, y1, h0], [x1, y1, h1], [x1, y0, h1]]],
  ["T", [0, 0, 1], [[x0, y0, h1], [x1, y0, h1], [x1, y1, h1], [x0, y1, h1]]], ["B", [0, 0, -1], [[x0, y0, h0], [x1, y0, h0], [x1, y1, h0], [x0, y1, h0]]]];
const seen = (c, nr, p) => (c.C[0] - p[0]) * nr[0] + (c.C[1] - p[1]) * nr[1] + (c.C[2] - p[2]) * nr[2] > 0;
function box(LK, c, b, cols, o = {}) {   // cols { T, S, W, E, B, N } colour per face or one colour; visible faces only
  let s = ""; const one = typeof cols === "string";
  for (const [nm, nr, P] of boxFaces(...b)) { if (!seen(c, nr, P[0])) continue; s += face(LK, c, P, one ? cols : (cols[nm] ?? cols.S), { ink: o.ink, line: o.line, inkA: o.inkA, sw: o.sw, ...(o.each?.[nm] ?? {}) }); }
  return s;
}
const shade = (LK, a, b, k) => LK.mix(a, b, k);

// ---------------------------------------------------------------- the shell: walls, floor, ceiling
const WALLS = { N: [(u, v) => [u, 0, v], 480], S: [(u, v) => [u, 400, v], 480], W: [(u, v) => [0, u, v], 400], E: [(u, v) => [480, u, v], 400] };
const wq = (w, u0, u1, v0, v1) => { const f = WALLS[w][0]; return [f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)]; };
function wallPaint(LK, c, w, st, M) {
  const [f, L] = WALLS[w], seed = { N: 11, S: 23, W: 37, E: 51 }[w] + (st.seed ?? 1);
  const k = { N: 0.35, S: 0.4, W: 0.05, E: 0.2 }[w];
  let s = face(LK, c, wq(w, 0, L, 0, 225), shade(LK, M.wash, M.washT, k), { np: 3, cols: [M.washT, M.wash], seed, pa: 0.26, sw: 6 });
  // brush sweeps (3 tones): long soft quads
  for (let i = 0; i < 9; i++) { const u = hash(seed + i * 5) * (L - 90), v = 20 + hash(seed + i * 5 + 1) * 170, ww = 50 + hash(seed + i * 5 + 2) * 80, hh = 14 + hash(seed + i * 5 + 3) * 22, sk = jit(seed + i, 12);
    s += face(LK, c, [f(u, v), f(u + ww, v + sk), f(u + ww, v + sk + hh), f(u, v + hh)], i % 3 === 0 ? M.wash : M.washT, { alpha: 0.22 }); }
  // flaked whitewash over rubble (T-X8): a hand-cut flake edge, 5-9 rounded stones 22-40 cm, 3 cm joints, 4 px ink, stones within 15 % of the wash
  const cnt = 4 + Math.floor(hash(seed) * 2), jointC = shade(LK, M.wash, M.soot, 0.15), stoneA = shade(LK, M.wash, M.rubble, 0.15), stoneB = shade(LK, M.wash, "#ffffff", 0.1);
  for (let i = 0; i < cnt; i++) {
    const hs = (k) => hash(seed + 100 + i * 7 + k), rows = hs(4) > 0.5 ? 3 : 2, Wp = (hs(4) > 0.5 ? 74 : 98) + hs(0) * 14, hr = 25 + hs(1) * 4, Hp = rows * hr;
    const u0 = 25 + hs(2) * Math.max(1, L - Wp - 50), v0 = 32 + hs(3) * Math.max(1, 190 - Hp - 32);
    const rim = Array.from({ length: 16 }, (_, j) => { const an = j / 16 * 6.283, r = 1.04 + jit(seed + i * 41 + j, 0.14), sx = Math.cos(an), sy = Math.sin(an), k = 1 / Math.pow(Math.abs(sx) ** 3 + Math.abs(sy) ** 3, 1 / 3); return f(u0 + Wp / 2 + sx * k * Wp / 2 * r, v0 + Hp / 2 + sy * k * Hp / 2 * r); });   // hand-cut flake edge: a squarish blob\n    let st9 = "", cntS = 0;
    let st9 = "", cntS = 0;
    for (let r = 0; r < rows && cntS < 9; r++) { let x = u0 - 3 + jit(seed + i * 17 + r, 5); const y0 = v0 + r * hr, y1 = y0 + hr;
      for (let k = 0; x < u0 + Wp && cntS < 9; k++) { const sw_ = 22 + hash(seed + i * 23 + r * 5 + k) * 18, x0 = x + 1.5, x1 = x + sw_ - 1.5, ya = y0 + 1.5, yb = y1 - 1.5, rc = Math.min(x1 - x0, yb - ya) * 0.3;
        const cx = (x0 + x1) / 2, cy = (ya + yb) / 2, hw = (x1 - x0) / 2, hh = (yb - ya) / 2, pts = Array.from({ length: 14 }, (_, q) => { const an = q / 14 * 6.283, cs = Math.cos(an), sn = Math.sin(an), kk = 1 + jit(seed + i * 61 + r * 13 + k * 3 + q, 0.06);
          return f(cx + Math.sign(cs) * Math.abs(cs) ** 0.62 * hw * kk, cy + Math.sign(sn) * Math.abs(sn) ** 0.62 * hh * kk); });   // rounded stone (superellipse)
        st9 += face(LK, c, pts, (r + k + i) % 2 ? stoneA : stoneB, { sw: 4 }); x += sw_; cntS++; } }
    s += face(LK, c, rim, jointC, { sw: 4, in: st9 });
  }
  s += face(LK, c, wq(w, 0, L, 0, 30), M.washT, { alpha: 0.5 });   // damp tide
  s += ln(c, f(0, 30), f(L, 30), M.washT, 3, 1.5, 0.5);
  if (w === "E") for (let i = 0; i < 4; i++) { const u = 210, rw = 125 - i * 20, hh = 110 - i * 10, v = 76 + i * 12; s += face(LK, c, Array.from({ length: 12 }, (_, j) => { const a = j / 12 * 6.283, r = 1 + jit(i * 9 + j, 0.14); return f(u + Math.cos(a) * rw * r + Math.sin(a) * i * 3, v + 85 + Math.sin(a) * hh * 0.5 * r); }), M.soot, { alpha: 0.2 + i * 0.07 }); }   // smoke-dark above the hearth
  if (w === "N") for (let i = 0; i < 3; i++) s += face(LK, c, Array.from({ length: 10 }, (_, j) => { const a = j / 10 * 6.283, r = 1 + jit(i * 9 + j + 5, 0.2); return f(300 + i * 40 + Math.cos(a) * 60 * r, 205 + Math.sin(a) * 28 * r); }), M.soot, { alpha: 0.22 });
  return s;
}
let FLAGS = null;
function flags() {
  if (FLAGS) return FLAGS; FLAGS = []; let y = 0, r = 0;
  while (y < 399) { const hh = Math.min(400 - y, 45 + hash(r * 7.1 + 3) * 25); let x = 0, cc = 0; const x0 = -jit(r + 40, 30) - 20;
    for (x = x0; x < 480; cc++) { const ww = 45 + hash(r * 13.7 + cc * 3.3 + 0.5) * 25; FLAGS.push([Math.max(0, x), y, Math.min(480, x + ww), y + hh, r * 9 + cc]); x += ww; } y += hh; r++; }
  return FLAGS;
}
function floor(LK, c, st, M) {
  let s = face(LK, c, [[0, 0, 0], [480, 0, 0], [480, 400, 0], [0, 400, 0]], M.flagJ);
  const T2 = shade(LK, M.flag, M.flagJ, 0.25), T3 = shade(LK, M.flag, "#ffffff", 0.07);
  for (const [x0, y0, x1, y1, id] of flags()) { const i = 0.9, sk = c.project([(x0 + x1) / 2, (y0 + y1) / 2, 0]).s; s += face(LK, c, [[x0 + i, y0 + i, 0], [x1 - i, y0 + i, 0], [x1 - i, y1 - i, 0], [x0 + i, y1 - i, 0]], hash(id * 3.1) < 0.4 ? T2 : hash(id * 3.1) < 0.75 ? M.flag : T3, { sw: Math.min(4, Math.max(1.6, sk * 1.1)) }); }   // joints: 4 px ink
  s += face(LK, c, [[0, 0, 0], [480, 0, 0], [480, 400, 0], [0, 400, 0]], T2, { alpha: 0.3, np: 3, cols: [M.flagJ, T3], seed: 9, pa: 0.5 });   // 3 big tone patches over the stones
  // worn pale path: bed -> hearth -> stair foot
  const path = [[330, 300], [350, 250], [395, 215], [330, 190], [230, 150], [150, 100]];
  for (let i = 0; i + 1 < path.length; i++) { const [a, b] = [path[i], path[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * 24, ny = dx / l * 24;
    s += face(LK, c, [[a[0] + nx, a[1] + ny, 0], [b[0] + nx, b[1] + ny, 0], [b[0] - nx, b[1] - ny, 0], [a[0] - nx, a[1] - ny, 0]], T3, { alpha: 0.28 }); }
  if (st.scratch) for (let i = 0; i < 5; i++) s += ln(c, [236 + i * 2, 186 + i * 3, 0], [246 + i * 2, 196 + i * 2, 0], M.flagJ, 0.5, 1.2, 0.8);
  return s;
}
function ceiling(LK, c, st, M) {
  let s = "";
  if (c.C[2] < 224) {
    const Q = (x0, x1, y0, y1) => [[x0, y0, 225], [x1, y0, 225], [x1, y1, 225], [x0, y1, 225]];
    const smoke = (x0, x1, y0, y1) => face(LK, c, Q(x0, x1, y0, y1), shade(LK, M.boards, M.soot, 0.6), { alpha: 0.5 });
    for (const q of [[0, 120, 0, 400], [120, 310, 85, 400], [310, 480, 0, 400]]) {
      s += face(LK, c, Q(...q), M.boards, { np: 2, cols: [shade(LK, M.boards, M.beam, 0.5)], seed: 4, pa: 0.3 }) + smoke(Math.max(q[0], 330), q[1], q[2], q[3]);
      for (let x = Math.ceil(q[0] / 22) * 22; x < q[1]; x += 22) s += ln(c, [x, q[2], 225], [x, q[3], 225], M.soot, 0.5, 1, 0.35);
    }
    // joists N-S 12 x 15 every 55 at h 210-225
    for (let k = 0; k < 9; k++) { const x = 27.5 + k * 55; if (x > 120 && x < 310) { s += box(LK, c, [x - 6, x + 6, 85, 400, 210, 225], { S: M.beam, W: shade(LK, M.beam, M.soot, 0.35), E: M.beam, B: M.beamT }, { sw: 4 }); continue; }
      s += box(LK, c, [x - 6, x + 6, 0, 400, 210, 225], { S: M.beam, W: shade(LK, M.beam, M.soot, 0.35), E: M.beam, B: M.beamT }, { sw: 4 }); }
    // summer beam E-W at y 200 (24 x 32, h 193-225)
    s += box(LK, c, [0, 480, 188, 212, 193, 225], { S: M.beam, N: shade(LK, M.beam, M.soot, 0.35), B: M.beamT, T: M.beam }, { ink: 1.2, line: M.soot, inkA: 0.4, sw: 7 });
    for (const [y, h] of [[212, 205], [212, 214], [188, 200]]) s += ln(c, [0, y, h], [480, y, h], M.beamT, 1, 1, 0.45);   // adze facets
    s += ln(c, [0, 188, 193], [480, 188, 193], M.beamT, 1.2, 1.5, 0.6);
    // the beam hooks (herbs / ham: B2)
    for (const x of [120, 200]) s += ln(c, [x, 200, 193], [x, 200, 182], M.iron, 0.8, 1.5);
  }
  return s;
}
function windowS(LK, c, st, M) {   // S wall x 190..250 h 95..150: deep splayed reveal, 4 panes, sill pot
  const night = "#2A3048", eve = clamp(st.winEve ?? 0, 0, 1), mor = clamp(st.winMorn ?? 0, 0, 1);
  const sky = LK.mix(LK.mix(night, M.eveLight ?? "#FFB866", eve), M.mornLight ?? "#C8CCD0", mor);
  const o = [[190, 400, 95], [250, 400, 95], [250, 400, 150], [190, 400, 150]], i2 = [[200, 440, 105], [240, 440, 105], [240, 440, 140], [200, 440, 140]];
  let s = face(LK, c, o, sky) + face(LK, c, i2, sky);
  const R = [[o[0], o[1], i2[1], i2[0], "sill", M.wash], [o[1], o[2], i2[2], i2[1], "jambE", M.washT], [o[2], o[3], i2[3], i2[2], "head", M.washT], [o[3], o[0], i2[0], i2[3], "jambW", M.washT]];
  for (const [a, b, d, e, nm, col] of R) s += face(LK, c, [a, b, d, e], nm === "sill" ? LK.mix(M.wash, sky, 0.3 * (eve + mor)) : col, { ink: 1.2, line: M.soot, inkA: 0.4 });
  s += ln(c, [220, 440, 105], [220, 440, 140], M.beam, 2.2, 2) + ln(c, [200, 440, 122.5], [240, 440, 122.5], M.beam, 2.2, 2);
  s += face(LK, c, o, M.beam, { alpha: 0 }) + pl(c, [o[0], o[1], o[2], o[3], o[0]], M.soot, 1.5, 1.5, 0.5);
  // herb pot on the sill
  const pc = c.project([220, 398, 99]); if (pc.z > 20) { const k = pc.s; s += `<path d="${D([[pc.x - 5 * k, pc.y], [pc.x + 5 * k, pc.y], [pc.x + 4 * k, pc.y - 7 * k], [pc.x - 4 * k, pc.y - 7 * k]])}" fill="${M.dresser}"/>` + `<path d="${D(Array.from({ length: 9 }, (_, j) => { const a = j / 9 * 6.283; return [pc.x + Math.cos(a) * 7 * k, pc.y - 12 * k + Math.sin(a) * 6 * k]; }))}" fill="${M.herb}"/>`; }
  return s;
}
function yardDoor(LK, c, st, M) {   // S wall x 40..120 h 0..180, hinge E (x 120), opens inward
  const open = clamp(st.yard ?? 0, 0, 1), a = open * 100 * R2D, eve = clamp(st.winEve ?? 0, 0, 1);
  const out = LK.mix("#2A3048", M.eveLight ?? "#FFB866", eve);
  let s = "";
  if (open > 0.02) {
    s += face(LK, c, [[40, 400, 0], [120, 400, 0], [120, 400, 180], [40, 400, 180]], out) + face(LK, c, [[40, 450, 0], [120, 450, 0], [120, 450, 180], [40, 450, 180]], out);
    s += face(LK, c, [[40, 400, 0], [40, 450, 0], [40, 450, 180], [40, 400, 180]], M.washT) + face(LK, c, [[40, 400, 180], [120, 400, 180], [120, 450, 180], [40, 450, 180]], M.washT);
  }
  const hx = 120, hy = 400, ex = hx - 80 * Math.cos(a), ey = hy - 80 * Math.sin(a);
  const P = (u, h) => [lerp(hx, ex, u / 80), lerp(hy, ey, u / 80), h];
  s += face(LK, c, [P(0, 0), P(80, 0), P(80, 180), P(0, 180)], M.plank, { ink: 1.5, line: M.soot, inkA: 0.5, sw: 7 });
  for (let i = 0; i < 5; i++) s += grainPlank(LK, c, P, i * 16, i * 16 + 16, 0, 180, 60 + i, M);
  for (let i = 1; i < 5; i++) s += inkSeg(LK, c, P(i * 16, 0), P(i * 16, 180), 4);
  for (const h of [30, 150]) { s += face(LK, c, [P(2, h - 8), P(78, h - 8), P(78, h + 8), P(2, h + 8)], M.plankT, { alpha: 0.7, sw: 5 }); }
  for (let i = 0; i < 5; i++) for (const h of [30, 150]) s += ln(c, P(8 + i * 16, h), P(8.4 + i * 16, h), M.iron, 1.4, 1.6);
  return s;
}

// ---------------------------------------------------------------- stairs (3D): treads, cut stringer, rail, landing
function stairs(LK, c, st, M) {
  let s = "";
  // the dark stair void on the N wall seen through the slots (2-tone, never flat black)
  s += face(LK, c, [[126, 0, 0], [310, 0, 0], [310, 0, 214], [126, 0, 23]], M.crack);
  s += face(LK, c, [[160, 0, 0], [310, 0, 0], [310, 0, 150], [160, 0, 0]], LK.mix(M.crack, M.plank, 0.12), { alpha: 0.7 });
  if (st.glint) { const g = GEO.slotRect(6); s += face(LK, c, [lerp3(g[0], g[2], 0.3), lerp3(g[0], g[2], 0.3).map((v, i) => v + [6, 0, 0][i]), lerp3(g[0], g[2], 0.3).map((v, i) => v + [6, 0, 2.2][i]), lerp3(g[0], g[2], 0.3).map((v, i) => v + [0, 0, 2.2][i])], M.bone); }
  const order = []; for (let i = 1; i <= 9; i++) order.push(i);
  order.sort((a, b) => Math.hypot(c.C[0] - (118 + 20 * b), c.C[1] - 40) - Math.hypot(c.C[0] - (118 + 20 * a), c.C[1] - 40));
  const stringer = () => { // cut stringer, room side y 80-85
    const x1 = 310, pts = [[126, 85, 0], [x1, 85, GEO.stringerTop(x1)], [x1, 85, hS(x1 - 0.01)], [155.4, 85, 0]];
    let q = face(LK, c, pts, M.stair, { np: 3, tone: M.stairT, seed: 7, pa: 0.25, ink: 1.4, line: M.soot, inkA: 0.5, sw: 7 });
    q += face(LK, c, [[126, 80, 0], [310, 80, GEO.stringerTop(310)], [310, 85, GEO.stringerTop(310)], [126, 85, 0]], M.stairT, { sw: 5 });   // top edge
    q += pl(c, [[130, 85, 3], [200, 85, 80], [300, 85, 208]].map((p) => [p[0], p[1], p[2] - 2]), M.stairT, 0.5, 1, 0.3);
    return q;
  };
  if (c.C[1] <= 85) s += stringer();
  for (const i of order) {
    const { x0, x1, top } = GEO.tread(i), b = [x0, x1, 0, 80, top - 4.5, top];
    for (const [nm, nr, P] of boxFaces(...b)) {
      if (!seen(c, nr, P[0])) continue;
      if (nm === "T") {
        let t = face(LK, c, P, M.stair, { ink: 1.2, line: M.soot, inkA: 0.5 });
        t += face(LK, c, [[x0 + 5, 10, top], [x1 - 5, 10, top], [x1 - 5, 70, top], [x0 + 5, 70, top]], M.stairT, { alpha: 0.5 });   // worn centre
        for (let g = 0; g < 3; g++) t += ln(c, [x0 + 4 + g * 7 + jit(i * 4 + g, 1.5), 6, top], [x0 + 5 + g * 7 + jit(i * 4 + g + 9, 1.5), 74, top], M.crack, 0.35, 1, 0.45);
        t += inkSeg(LK, c, [x0, 1, top], [x0, 79, top], 7);   // nosing ink 7 px, swelling
        t += ln(c, [x0 + 1.5, 1, top], [x0 + 1.5, 79, top], M.stairT, 0.8, 1.2, 0.7);
        if (i === 5) t += ln(c, [x1 - 1, 52, top], [x1 - 9, 58, top], M.crack, 0.7, 1.6) + ln(c, [x1 - 9, 58, top], [x1 - 13, 66, top], M.crack, 0.5, 1.4);   // the ankle tread split
        s += t;
      } else s += face(LK, c, P, nm === "B" ? shade(LK, M.stair, M.crack, 0.6) : shade(LK, M.stair, M.crack, nm === "S" ? 0.2 : 0.4), { ink: 1.1, line: M.soot, inkA: 0.45, sw: 5 });
    }
    if (c.C[1] > 80) s += ln(c, [x0 + 0.5, 80, top - 3], [x1, 80, top - 3], M.crack, 0.4, 1, 0.35);
  }
  if (c.C[1] > 85) s += stringer();
  return s;
}
function landing(LK, c, st, M) {   // slab x 310..480, y 0..85, top 236, Granny's doorway above (N wall), upstairs dark
  let s = "";
  if (c.C[2] < 236 + 40) {
    const dk = LK.mix(M.crack, M.washT, 0.15);
    s += face(LK, c, wq("N", 120, 480, 225, 440), dk) + face(LK, c, [[120, 0, 440], [480, 0, 440], [480, 85, 440], [120, 85, 440]], dk);
    s += face(LK, c, wq("N", 395, 445, 236, 420), M.crack, { ink: 1.5, line: M.beamT, inkA: 0.5 });   // her doorway
    const gd = clamp(st.granDoor ?? 0, 0, 1); if (gd > 0.01) s += face(LK, c, wq("N", 392, 398, 236, 420), M.glowCandle ?? "#FFD08A", { alpha: gd * 0.9 }) + face(LK, c, wq("N", 395, 445, 236, 240), M.glowCandle ?? "#FFD08A", { alpha: gd * 0.5 });
  }
  s += face(LK, c, [[310, 0, 236], [480, 0, 236], [480, 85, 236], [310, 85, 236]], M.boards, { alpha: c.C[2] > 236 ? 1 : 0 });
  return s;
}
function stairFront(LK, c, st, M) {   // posts + rail: drawn OVER people; plus the trimmer / landing lip
  let s = "";
  const Rl = (x) => 1.18 * (x - 122) + 95, post = (x, y, base, top, w) => box(LK, c, [x - w / 2, x + w / 2, y - w / 2, y + w / 2, base, top], { S: M.stair, W: shade(LK, M.stair, M.crack, 0.35), E: shade(LK, M.stair, M.crack, 0.2), T: M.stairT }, { ink: 1.2, line: M.soot, inkA: 0.5, sw: 7 });
  s += post(122, 83, 0, 95, 8) + post(218, 83, GEO.stringerTop(218), Rl(218), 6) + post(312, 83, 236, Rl(312), 8);
  const rail = (o) => [[122, 83 + o, 95], [312, 83 + o, Rl(312)]];
  s += face(LK, c, [[122, 80, 95], [312, 80, Rl(312)], [312, 86, Rl(312) + 0.001], [122, 86, 95]], M.stairT, { ink: 1.2, line: M.soot, inkA: 0.45, sw: 7 });
  s += pl(c, rail(0).map((p) => [p[0], p[1], p[2] - 2.5]), M.stair, 5, 2) + pl(c, rail(0), M.stairT, 1.6, 1.4, 0.8);
  s += inkSeg(LK, c, rail(0)[0], rail(0)[1], 7) + inkSeg(LK, c, rail(0)[0].map((v, i) => i === 2 ? v - 5 : v), rail(0)[1].map((v, i) => i === 2 ? v - 5 : v), 7);   // rail ink, top + underside
  s += face(LK, c, [[310, 85, 205], [480, 85, 205], [480, 85, 236], [310, 85, 236]], M.beam, { ink: 1.3, line: M.soot, inkA: 0.5, sw: 7 });
  s += pl(c, [[310, 85, 225], [480, 85, 225]], M.soot, 1, 1.5, 0.5);
  s += face(LK, c, [[310, 85, 236], [480, 85, 236], [480, 85, 237.5], [310, 85, 237.5]], M.boardsT ?? M.boards, { sw: 6 });
  return s;
}

// ---------------------------------------------------------------- cupboard front + THE door
const FRONT = (() => { const L = []; const seg = (a, b, tag) => { let x = a, i = 0; const nn = Math.max(1, Math.round((b - a) / 16)); for (let k = 0; k < nn; k++) { const x1 = k === nn - 1 ? b : x + (b - a) / nn + jit(tag * 31 + k, 1.2); L.push([x, x1, tag * 10 + k]); x = x1; } }; seg(155, 244, 1); L.push([244, 250, 20]); L.push([298, 304, 21]); seg(304, 480, 3); return L; })();
function frontTop(x) { return x >= 310 ? 205 : Math.max(2, hS(x)); }
function cupFront(LK, c, st, M, inCup) {
  let s = ""; const y = inCup ? 80 : 83, base = inCup ? LK.mix(M.plank, M.crack, 0.78) : M.plank;
  const pq = (x0, x1, h0, topf) => [[x0, y, h0], [x1, y, h0], [x1, y, topf(x1)], [x0, y, topf(x0)]];
  for (const [x0, x1, id] of FRONT) {
    const old = LK.mix(base, M.crack, 0.12 + 0.14 * hash(id * 5.7)), tp = (x) => (x0 < 310 && x1 > 310 ? (x < 310 ? hS(309.9) : 205) : frontTop(x));
    s += face(LK, c, pq(x0, x1, 0, tp), old, { ink: 1.1, line: M.crack, inkA: 0.8, np: 2, cols: [id % 2 ? M.plankT : M.plank], seed: id, pa: 0.12, sw: 4 });
    if (!inCup) { const xm = (x0 + x1) / 2; s += grainPlank(LK, c, (u, h) => [u, y, h], x0, x1, 4, Math.max(20, tp(xm) - 6), id, M) + ln(c, [xm - 3, y, 6], [xm - 3.5, y, tp(xm) - 8], M.plankT, 0.4, 1, 0.25);
      for (const h of [14, 50, 90, 130, 170]) if (h < tp(xm) - 10 && (h + id) % 3 !== 0) s += ln(c, [xm + jit(id + h, 2), y, h], [xm + jit(id + h, 2) + 0.3, y, h], M.iron, 1, 1.4); }
  }
  // above the door: 3 short planks
  const x0 = 250, x1 = 298; s += face(LK, c, [[x0, y, 104], [x1, y, 104], [x1, y, frontTop(x1)], [x0, y, frontTop(x0)]], LK.mix(base, M.crack, 0.2), { ink: 1.1, line: M.crack, inkA: 0.8 });
  for (const x of [266, 282]) s += ln(c, [x, y, 104], [x, y, frontTop(x)], M.crack, 0.5, 1.2, 0.8);
  // top-of-front shadow line under the stringer
  s += ln(c, [155, 85, 0.5], [310, 85, hS(309.9)], M.crack, 1, 1.5, 0.9);
  return s;
}
const inCupboard = (c) => c.C[1] < 80 && c.C[0] > 155 && c.C[0] < 480 && c.C[2] < frontTop(c.C[0]) + 20;
function leafGeom(crack, swing) {
  const th = GEO.leafAngle(crack, swing) * R2D, d = [Math.cos(th), Math.sin(th)], m = [Math.sin(th), -Math.cos(th)];
  const P = (u, h, off = 0) => [250 + u * d[0] + off * m[0], 83 + u * d[1] + off * m[1], h];
  return { th, d, m, P, T: 3.5 };
}
function leafFaces(c, crack, swing) {   // [name, pts3, normal]
  const g = leafGeom(crack, swing), { P, T, d, m } = g, h0 = GEO.DOOR.h0, h1 = 104, nf = [-m[0], -m[1], 0], nb = [m[0], m[1], 0];
  return { g, F: [["front", [P(0, h0), P(48, h0), P(48, h1), P(0, h1)], nf], ["back", [P(0, h0, T), P(48, h0, T), P(48, h1, T), P(0, h1, T)], nb], ["edge", [P(48, h0), P(48, h0, T), P(48, h1, T), P(48, h1)], [d[0], d[1], 0]],
    ["hinge", [P(0, h0), P(0, h0, T), P(0, h1, T), P(0, h1)], [-d[0], -d[1], 0]], ["top", [P(0, h1), P(48, h1), P(48, h1, T), P(0, h1, T)], [0, 0, 1]]] };
}
const HOLE = [[250, 83, 0], [298, 83, 0], [298, 83, 104], [250, 83, 104]];
export function slitMask(c, crack = 0.55, swing = 0, o = {}) {
  const id = uid("m"), inCup = inCupboard(c);
  const hole = c.poly(HOLE, 1), { F } = leafFaces(c, crack, swing);
  const leaf = F.filter(([, P, nr]) => seen(c, nr, P[0])).map(([, P]) => D(c.poly(P, 1))).join("");
  const d = D(hole);
  const defs = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="1200" height="2040"><path d="${d}" fill="#fff"/><path d="${leaf}" fill="#000"/></mask>`;
  return { id, defs, d, inCupboard: inCup, wrap: (svg) => (inCup ? svg : `${defs}<g mask="url(#${id})">${svg}</g>`) };
}
export function door(LK, c, st = {}) {
  const M = LK.M, crack = st.crack ?? 0.55, swing = st.swing ?? 0, inCup = inCupboard(c), mask = slitMask(c, crack, swing);
  let inside = "";
  if (!inCup) {
    const dk = M.crack, fl = LK.mix(M.crack, M.plank, 0.2), wl = LK.mix(M.crack, M.plank, 0.1), top = (x) => frontTop(x);
    let g = face(LK, c, [[245, 83, -2], [305, 83, -2], [305, 83, 215], [245, 83, 215]], dk);
    g += face(LK, c, [[155, 80, 0], [480, 80, 0], [480, 0, 0], [155, 0, 0]], fl);
    g += face(LK, c, [[155, 3, 0], [480, 3, 0], [480, 3, 205], [155, 3, hS(155)]], wl);
    g += face(LK, c, [[155, 80, hS(155)], [310, 80, hS(310 - 0.01)], [310, 3, hS(310 - 0.01)], [155, 3, hS(155)]], LK.mix(M.crack, M.stair, 0.08));
    for (let i = 0; i < 5; i++) { const x = 258 + i * 9, h = hS(x) - 2; g += ln(c, [x, 40 - i * 6, h], [x + 5 - i, 44 - i * 6, h - 22 - i * 4], M.boneT, 0.3, 1, 0.3); }
    g += face(LK, c, [[250, 80, 0], [250, 83, 0], [250, 83, 104], [250, 80, 104]], LK.mix(M.plank, M.crack, 0.55)) + face(LK, c, [[298, 80, 0], [298, 83, 0], [298, 83, 104], [298, 80, 104]], LK.mix(M.plank, M.crack, 0.4));
    inside = mask.wrap(g);
  }
  // the leaf
  const { g: G, F } = leafFaces(c, crack, swing), { P, T } = G; let leaf = "";
  const fcol = { front: M.plank, back: LK.mix(M.plank, M.crack, 0.7), edge: LK.mix(M.plank, M.crack, 0.35), hinge: LK.mix(M.plank, M.crack, 0.5), top: LK.mix(M.plank, M.crack, 0.4) };
  for (const [nm, pts, nr] of F) {
    if (!seen(c, nr, pts[0])) continue;
    leaf += face(LK, c, pts, fcol[nm], { ink: 1.3, line: M.crack, inkA: 0.85, sw: 7, ...(nm === "front" ? { np: 3, cols: [M.plankT, M.plank], seed: 17, pa: 0.14 } : {}) });
    if (nm === "front") {
      for (let k = 0; k < 3; k++) leaf += grainPlank(LK, c, P, k * 16, k * 16 + 16, 4, 104, 80 + k, M);
      for (const u of [16, 32]) leaf += inkSeg(LK, c, P(u, 4), P(u, 104), 4);   // 3 planks 15-17, 4 px joints
      for (const [a, b] of [[16, 28], [72, 84]]) leaf += face(LK, c, [P(0.8, a), P(47.2, a), P(47.2, b), P(0.8, b)], M.plankT, { alpha: 0.55, ink: 1, line: M.crack, inkA: 0.5, sw: 5 });   // 2 ledges
      leaf += face(LK, c, [P(3, 28), P(8, 28), P(45, 72), P(40, 72)], M.plankT, { alpha: 0.55, ink: 1, line: M.crack, inkA: 0.5 });   // Z brace
      leaf += face(LK, c, [P(40, 48), P(47, 48), P(47, 76), P(40, 76)], M.plankT, { alpha: 0.5 });   // thumb-worn pale patch
      for (const h of [22, 78]) for (const u of [6, 18, 30, 42]) leaf += ln(c, P(u, h, -0.5), P(u + 0.3, h, -0.5), "#17121f", 3.6, 7) + ln(c, P(u, h, -0.8), P(u + 0.3, h, -0.8), M.iron, 2.3, 4.5);   // 2 ledges x 4 iron studs
      // ring latch (key I1): iron plate + hanging ring on the closing edge
      leaf += face(LK, c, [P(38, 47, -0.6), P(45, 47, -0.6), P(45, 58, -0.6), P(38, 58, -0.6)], M.iron, { sw: 4 });
      const ring = Array.from({ length: 13 }, (_, j) => { const a = j / 12 * 6.283; return P(41.5 + Math.cos(a) * 3.6, 44 + Math.sin(a) * 3.6, -1.2); });
      leaf += pl(c, ring, "#17121f", 1.9, 5) + pl(c, ring, M.iron, 1.1, 2.6);
    }
  }
  // turn-button at (296, 83, 60): a wooden bar on the jamb post that never holds
  const tb = leafGeom(crack, swing); leaf += ln(c, [301, 83.2, 60], [301.8, 83.2, 53.5], M.plankT, 1.6, 2) + ln(c, [301, 83.3, 60], [301, 83.3, 60.1], M.iron, 1.4, 2);
  // the crack lip: 2-3 px lit edge on the jamb (x 298) from whichever light faces it
  const lip = clamp(st.lip ?? 0, 0, 1);
  if (lip > 0.01) { const yy = inCup ? 80 : 83; leaf += ln(c, [298, yy, 4], [298, yy, 104], st.lipCol ?? M.glowCandle ?? "#FFD08A", 0.5, 2.5, lip) + ln(c, [298, yy, 4], [298, yy, 104], M.glowFire ?? "#FF9A48", 0.25, 1, lip * 0.4); }
  return { inside, leaf, mask, toString() { return inside + leaf; } };
}

// ---------------------------------------------------------------- surfaces for the contact checks
const lineAt = (c, p, half, axis) => {
  const r = [-Math.sin(c.v.yaw * R2D), Math.cos(c.v.yaw * R2D)], pr = (a) => c.project(a);
  const ax = axis === "x" ? [1, 0] : [0, 1], a = pr([p[0] - ax[0] * half, p[1] - ax[1] * half, p[2]]), b = pr([p[0] + ax[0] * half, p[1] + ax[1] * half, p[2]]);
  return a.x <= b.x ? [[a.x, a.y], [b.x, b.y]] : [[b.x, b.y], [a.x, a.y]];
};
export function surfaces(c, o = {}) {
  const r = [-Math.sin(c.v.yaw * R2D), Math.cos(c.v.yaw * R2D)], across = (ax) => Math.abs(ax[0] * r[0] + ax[1] * r[1]);
  const pick = (hx, hy) => o.axis ?? (across([1, 0]) * hx >= across([0, 1]) * hy ? "x" : "y");
  const S = { nosing: {} }, fwd = [Math.cos(c.v.yaw * R2D), Math.sin(c.v.yaw * R2D)];
  const fp = o.floor ?? [clamp(c.C[0] + fwd[0] * 250, 20, 460), clamp(c.C[1] + fwd[1] * 250, 20, 380)];
  const fa = pick(1, 1), f = lineAt(c, [fp[0], fp[1], 0], 150, fa); S.floor = surface("floor", f[0], f[1]);
  for (let i = 1; i <= 9; i++) { const { x0, x1, top } = GEO.tread(i), ax = pick(12, 40), l = lineAt(c, [(x0 + x1) / 2, 40, top], ax === "x" ? 12 : 40, ax); S["tread" + i] = surface("tread" + i, l[0], l[1]);
    const nl = lineAt(c, [x0, 40, top], 36, "y"); S.nosing[i] = { id: "nosing" + i, a: nl[0], b: nl[1] }; }
  const la = pick(85, 40), ll = lineAt(c, [395, 40, 236], la === "x" ? 85 : 40, la); S.landing = surface("landing", ll[0], ll[1]);
  S.plan = (x, y, h = 0) => { const q = c.project([x, y, h]); return { x: q.x, y: q.y, k: q.s }; };
  return S;
}

// ---------------------------------------------------------------- the room
export function room(LK, c, t, st = {}) {
  const M = LK.M, inCup = inCupboard(c); let back = "", front = "";
  const crack = st.crack ?? 0.55, swing = st.swing ?? 0;
  back += landing(LK, c, st, M);
  back += floor(LK, c, st, M);
  for (const w of ["N", "W", "E", "S"]) back += wallPaint(LK, c, w, st, M);
  back += windowS(LK, c, st, M) + yardDoor(LK, c, st, M);
  back += ceiling(LK, c, st, M);
  back += stairs(LK, c, st, M);
  if (st.frame !== false) back += cupFront(LK, c, st, M, inCup);
  front += stairFront(LK, c, st, M);
  const dr = door(LK, c, { ...st, crack, swing }), at = {};
  const A = (id, p) => { const q = c.project(p); at[id] = { x: q.x, y: q.y, k: q.s }; };
  A("crack", GEO.CRACK); A("doorC", [274, 83, 55]); A("stairFoot", [126, 40, 0]); A("newel", [122, 83, 95]); A("floorC", [clamp(c.C[0] + Math.cos(c.v.yaw * R2D) * 250, 20, 460), clamp(c.C[1] + Math.sin(c.v.yaw * R2D) * 250, 20, 380), 0]);
  for (let i = 1; i <= 9; i++) { const g = GEO.tread(i); A("tread" + i, [(g.x0 + g.x1) / 2, 40, g.top]); }
  A("landing", [395, 40, 236]);
  const out = { back, inside: dr.inside, leaf: dr.leaf, front, at, cam: c, door: dr, mask: dr.mask, toString() { return this.back + this.inside + this.leaf + this.front; } };
  return out;
}

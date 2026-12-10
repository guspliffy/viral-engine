// The Kishi (Angola, Chokwe legend): S2 THE ROUND HOUSE INTERIOR + THE DOOR + THE CRACK (builder TC, 10 Dec 2026).
// Source: storyboards/series/legend/kishi/design/DESIGN-SETS.md section 1 (S2), 2, 3, director answers. Look: paper section 4, ref kishi-key-I8.
// Every colour comes from LK.M (legend-kishi-look.mjs) after LK.mood(th); ink via LK.ink; hash seeds only; no blur, no foreground grass.
// ============================== USAGE ==============================
//   import * as RM from "./legend-kishi-room.mjs"; import * as LK from "./legend-kishi-look.mjs";
//   per frame: LK.resetIds(); RM.resetIds(); LK.mood(th) FIRST; const S = RM.room(c, t, { view: "R-DOOR", fire: .5, bar: "across", crack: 1 });
//   one <svg> with LK.defs():  S.back -> people (at S.at.*, k = 25.5 * kcm) -> S.mid -> S.front -> S.light (screen) -> LK.grade() -> LK.vignette() -> LK.grain(seed)
//   returns { back, mid, front, light, at, cam, k, crackMask, missing }
//   back  = the shell (thatch underside, 16 rafters, 24 plaster wall planes, the door, floor, fire pool shade) + every prop BEHIND the subject plane + the hearth.
//   mid   = props nearer the camera than the subject (draw after the people). front = "" (nothing hangs in front; kept for the contract).
//   light = screen-blend layer: fire pool on the floor, hearth glow, cold moon slivers (door gaps, THE crack, the 2 wall cracks) falling on the floor.
//   in the 3 crack views (R-CRACKFACE / -WIDE / -TELE) back = "" (the BOARD draws yard() with the same camera), front = the two plank masks (drawn after yard + people),
//   light = the warm firelit slit edges, crackMask = { d (slit path, px), bbox, id, clip(id) -> <clipPath>, wrap(svg, id) -> svg clipped to the slit } for a board that wants the yard clipped.
// c = { zoom 1, dx 0, dy 0 } (ignored in this lib; push the camera with opts.view = KW.viewAt(t, beats) object instead). c may be {} or null.
// opts (default):
//   view      "R-WIDE" | "R-WALL" | "R-GRAN" | "R-GRIND" | "R-DOOR" | "R-BAR" | "R-CRACKFACE" | "R-CRACKWIDE" | "R-CRACKTELE" (R-WIDE), or a KW view object { C, yaw, pitch, F, cx, cy, name? }
//   fire      0..1 hearth fire level (default .9 for R-WIDE/WALL/GRAN/GRIND, .5 for the door views, 1 in crack views = how firelit the planks are)
//   still     false; true = tongues frozen (t = const .37, no flicker; shot 11)
//   bar       "lean" (default; Ø6 x 115 pole, foot (-66,160), top touching the wall at (-70,200)) | "across" (in two staples at x +-50, h 95) | false (no bar, staples only)
//   crack     1 (0..1; true = 1): how open THE crack (door plane x +2, h 118-162) is: width 1.5 -> 3 cm, cold light through it; 0 = closed (hairline). Gap hairlines always.
//   slivers   0.5: strength 0..1 of the cold moon slivers on the floor (the timeline's `crack` level: .4 in shots 10-13, 1 in 25-30; default by view)
//   crackMask true: crack views draw their plank masks in `front`; false = board draws its own (crackMask still returned); backdrop false: true = a dim stand-in behind the slit
//   warm      1 (0..1) firelit warm edge on the planks (crackWarm timeline: .6 in 27, 29, 30)
//   lift      (.16 door views, .3 others) x clamp((threat-.3)/.7): screen haze (colour iwall) so cold frames stay above the 22 % night floor; 0 = off
//   expo      lerp(.8, 1, threat/.6): multiply grey over the shell (warm frames read 30-36 %, not 45); 1 = off
//   seed      1;   threat: if set calls LK.mood(threat) first.
// PLAN (cm, x east, y south, h up, origin = house centre; yaw 0 east, 90 south): wall inner R 212, wall h 185, roof underside cone to the smoke ring (r 26, h 380), door plane y 212,
//   x -36..36, h 0..165: 4 planks (18/20/17/17) on 2 crosspieces (h 30, 125), pegs, bark lashings, 3 gaps (x -18, +2, +19; 0.6-1.2 cm) + THE crack at x +2, h 118-162 (eye 155).
//   hearth (10,20) three stones + fire; grind (20,-140) + winnow (20,-100); granny stool (-70,-30); his stool (138,-116); hen basket (75,185); water pot (-150,130); mat (-120,-160);
//   3 gourds on the W wall (h 125-160), millet bundle hung at (-60,-100, h 230); wall cracks at 70 deg and 115 deg, h 60-140.
// PROPS: from legend-kishi-props.mjs prop(kind, x, y, k, st, t) (origin = bottom centre in screen px, k px/cm; ASSUMED hung kinds gourdHang / milletBundle: origin = the hook point, hanging down).
//   kinds used: threeStones (local fallback drawn if missing), grindStone, winnow, stool, henBasket, pot, gourdHang, milletBundle. A missing kind draws nothing and is returned in `missing`.
//   Local here (not in the props lib): the bar, its two staples, the rolled sleeping mat.
// at (each { x, y (feet / ground point, px), k (px/cm there), head { x, y } (px) }): kStool (him seated, head h 125), girlKneel (20,-88; head h 85), granny (-70,-30; head 85),
//   doorBack0..2 (three backs at the door, y 172-176), barHands (L, R) {x,y,k} on the bar, hearth, grind, doorIn, crackEye (the eye at the crack: [0,262,155] seen from the crack camera).
//   at.focus = the view's subject anchor; k = at.focus.k.
// Deterministic: hash seeds only.
import * as LK from "./legend-kishi-look.mjs";
import * as KW from "./legend-kishi-world.mjs";
import { fire as folkFire } from "./folklore/sets.mjs";
const { W, H, n, lerp, clamp, hash, mix } = LK;
const M = LK.M;
let PR = null; try { PR = await import("./legend-kishi-props.mjs"); } catch { PR = null; }

let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `kr${p}${UID++}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const cut = (pts, seed, amp = 3, per = 70) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.max(-60, Math.min(...xs)), Math.max(-60, Math.min(...ys)), Math.min(W + 60, Math.max(...xs)), Math.min(H + 60, Math.max(...ys))]; };
const ell = (cx, cy, rx, ry, seed = 1, N = 18, amp = 0.04) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const blobD = (pts) => LK.smoothPath(pts, true, 0.5);
const line = (pts, col, w, a = 1) => `<path d="${D(pts, false)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`;
const dash = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; };
// flat nested discs (the Kishi fire / moon pools): hand-cut ellipses, screen blend, hard edge
const discs = (x, y, radii, col, alphas, seed = 1, squash = 1) => radii.map((r, j) => `<path d="${blobD(ell(x, y, r, r * squash, seed + j * 31, 18, 0.03))}" fill="${col}" opacity="${n(Math.min(0.62, alphas[j] * 1.35))}" style="mix-blend-mode:screen"/>`).join("");
// a painted form: hand-cut outline, base fill, hard tone patches clipped inside
function shape(pts, fill, tone, lineCol, seed, o = {}) {
  const q = o.raw ? pts : cut(pts, seed, o.amp ?? 3, o.per ?? 70), d = D(q), cid = uid("c");
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="${o.seam ?? 0}" stroke-linejoin="round"/><g clip-path="url(#${cid})">`;
  if (tone && o.np !== 0) s += LK.patches(bbox(q), [tone, fill], seed + 3, o.np ?? 3, o.pa ?? 0.6);
  s += (o.in ?? "") + "</g>";
  if (o.ink) s += LK.ink(d, o.ink, seed, 0.25, lineCol);
  return s;
}

// ------------------------------------------------------------------ plan constants
const R = 212, WH = 185, RR = 26, RH = 380, DA = Math.PI / 12, NSEG = 24;
const HEARTH = [10, 20], DOORY = 212, DOOR_PLANKS = [-36, -18, 2, 19, 36], DOOR_H = 165, HAND_H = 95;
const MOON_DIR = (() => { const a = 105 * Math.PI / 180, e = 26 * Math.PI / 180; return { dx: -Math.cos(a), dy: -Math.sin(a), run: 1 / Math.tan(e) }; })();   // light travels away from the moon: dir (+.26,-.97), 2.05 cm along per cm of height
const wp = (a, h, r = R) => [r * Math.cos(a), r * Math.sin(a), h];
const CRACKVIEWS = ["R-CRACKFACE", "R-CRACKWIDE", "R-CRACKTELE"];
const SLIT = { "R-CRACKFACE": 260, "R-CRACKWIDE": 380, "R-CRACKTELE": 460 };   // the slit width in px (design section 3)
const FOCUS = { "R-WIDE": "hearth", "R-WALL": "kStool", "R-GRAN": "granny", "R-GRIND": "grind", "R-DOOR": "doorIn", "R-BAR": "doorIn", "R-CRACKFACE": "crackEye", "R-CRACKWIDE": "crackEye", "R-CRACKTELE": "crackEye" };

export const VIEW_NAMES = ["R-WIDE", "R-WALL", "R-GRAN", "R-GRIND", "R-DOOR", "R-BAR", ...CRACKVIEWS];
export { CRACKVIEWS };
// the plan points people stand / sit on (head heights from the stock: seated man 125, kneeling child 85, seated elder 85, standing backs 163 / 173 / 143)
export const PEOPLE = {
  kStool: { p: [138, -116], head: 125 }, girlKneel: { p: [20, -88], head: 85 }, granny: { p: [-70, -30], head: 85 },
  doorBack0: { p: [-48, 172], head: 163 }, doorBack1: { p: [4, 176], head: 173 }, doorBack2: { p: [50, 172], head: 143 },
  hearth: { p: HEARTH, head: 20 }, grind: { p: [20, -140], head: 14 }, doorIn: { p: [0, DOORY], head: 82 },
};

// ------------------------------------------------------------------ the crack views: two plank masks with a ragged slit
function crackViews(vn, o, cam) {
  const Wd = SLIT[vn], seed = (o.seed ?? 1) * 17, warm = o.warm ?? 1, fire = o.fire ?? 1;
  const N = 34, ys = Array.from({ length: N + 1 }, (_, i) => -40 + (H + 80) * i / N);
  const half = (y, i) => Wd / 2 * (0.82 + 0.3 * Math.sin((y / H) * Math.PI) ) * (1 + jit(seed + i * 7, 0.07)), mid = (y) => 540 + Math.sin(y / 420 + seed) * 7 + Math.sin(y / 97) * 2.5;
  const L = ys.map((y, i) => [mid(y) - half(y, i) + jit(seed + i * 3, 5), y]), Rr = ys.map((y, i) => [mid(y) + half(y, i + 50) + jit(seed + i * 5 + 1, 5), y]);
  const slit = [...L, ...Rr.slice().reverse()], d = D(slit), id = uid("slit");
  // FX-R item 7: the planks are firelit (I8), they do not drain with the mood (<= 20 % darker at threat 1)
  const th = LK.threat(), dk = (c) => mix(c, "#000000", 0.2 * th), CKC = { base: dk("#7a3626"), shade: dk("#4e1e1a"), lit: dk("#9a4a2c"), grain: dk("#2e1214"), peg: dk("#2a1418") };
  const blob = (cx, cy, rx, ry, s2, col, a) => `<path d="${blobD(ell(cx, cy, rx, ry, s2, 12, 0.16))}" fill="${col}" opacity="${a}"/>`;
  const off = (edge, sgn, d, s2, amp) => edge.map((p, i) => [p[0] + sgn * (d + jit(s2 + i * 7, amp)), p[1]]);
  const plank = (edge, side, sd2) => {
    const sgn = side < 0 ? -1 : 1, out = side < 0 ? [[-80, -50], ...edge, [-80, H + 50]] : [[W + 80, -50], ...edge, [W + 80, H + 50]], cid = uid("pk");
    const xe = (y) => { const i = clamp(Math.round((y + 40) / ((H + 80) / N)), 0, N); return edge[i][0]; };
    let inn = "";
    for (let i = 0; i < 6; i++) { const y = H * (i + 0.5) / 6 + jit(sd2 + i, 90), dx = 30 + hash(sd2 + i * 3) * 400; inn += blob(xe(clamp(y, -40, H + 40)) + sgn * dx, y, 60 + hash(sd2 + i * 5) * 70, 180 + hash(sd2 + i * 7) * 140, sd2 + i * 11, CKC.shade, 0.75); }   // shade patches
    for (let i = 0; i < 5; i++) { const y = H * (i + 0.3) / 5 + jit(sd2 + i * 2, 120), dx = 18 + hash(sd2 + i * 13) * 240; inn += blob(xe(clamp(y, -40, H + 40)) + sgn * dx, y, 40 + hash(sd2 + i * 17) * 50, 140 + hash(sd2 + i * 19) * 160, sd2 + i * 23, CKC.lit, 0.8); }   // firelit patches, nearer the slit
    const ng = 9 + Math.floor(hash(sd2 + 5) * 4);
    for (let i = 0; i < ng; i++) {   // 9-12 wobbling grain lines, 3-5 px
      const dx = 14 + hash(sd2 + i * 3) * 430, y0 = hash(sd2 + i * 5) * H - 200, y1 = y0 + 300 + hash(sd2 + i * 7) * 700, pts = [];
      for (let j = 0; j <= 7; j++) { const y = lerp(y0, y1, j / 7); pts.push([xe(clamp(y, -40, H + 40)) + sgn * (dx + Math.sin(j * 0.9 + i) * 7 + jit(sd2 + i * 9 + j, 3)), y]); }
      inn += line(pts, CKC.grain, 3 + hash(sd2 + i) * 2, 0.85);
    }
    for (let k = 0; k < 3; k++) { const ky = 330 + k * 580 + jit(sd2 + k, 110), kx = xe(ky) + sgn * (110 + hash(sd2 + k * 11) * 260); inn += blob(kx, ky, 34 + 12 * k, 62 + 14 * (k % 2), sd2 + k * 5, CKC.shade, 0.95) + blob(kx, ky, 17, 34, sd2 + k * 5 + 1, CKC.grain, 0.9); }   // 3 knots
    for (const f of [0.14, 0.86]) { const py = H * f, px = xe(py) + sgn * (Wd * 0.62); inn += blob(px, py, 22, 22, sd2 + f * 9, CKC.peg, 1) + blob(px - 5, py - 5, 11, 11, sd2 + f * 9 + 1, CKC.lit, 0.45); }   // 2 peg heads r 22
    const d2 = D(out);
    const mask = `<clipPath id="${cid}"><path d="${d2}"/></clipPath><path d="${d2}" fill="${CKC.base}"/><g clip-path="url(#${cid})">${inn}</g>`;
    // 3-4 splinters per edge: uneven 10-40 px, lying along the grain (slim wedges, long axis vertical)
    let sp = ""; const nsp = 3 + Math.floor(hash(sd2 + 71) * 2);
    for (let i = 0; i < nsp; i++) { const y = 160 + (i + hash(sd2 + i * 13)) * (H - 320) / nsp, x = xe(y), l = 10 + hash(sd2 + i * 3) * 30, w = 3 + hash(sd2 + i * 5) * 6, s = -sgn, dirn = i % 2 ? 1 : -1;
      sp += `<path d="M${n(x)},${n(y)} L${n(x + s * w)},${n(y + dirn * l * 0.8)} L${n(x)},${n(y + dirn * l)}Z" fill="${i % 2 ? CKC.lit : CKC.shade}"/>`; }
    return mask + sp;
  };
  const front = plank(L, -1, seed) + plank(Rr, 1, seed + 40);
  // I8: an orange rim on the slit edges (6 px #f0a23a .9), outside it a hand-cut 14 px band (#c8642a .35)
  let light = ""; const aw = 0.7 + 0.3 * warm;
  for (const [e, sgn] of [[L, -1], [Rr, 1]]) light += line(off(e, sgn, 13, seed + 3, 3.5), "#c8642a", 14, 0.35 * aw) + line(off(e, sgn, 3, seed + 5, 0.8), "#f0a23a", 6, 0.9 * aw);
  const back = o.backdrop ? `<path d="${d}" fill="${M.sky1}"/><path d="${D([[0, 1100], [W, 1100], [W, H], [0, H]])}" fill="${M.yardShadow}" clip-path="url(#${id})"/>` : "";
  const bb = [Math.min(...slit.map((p) => p[0])), 0, Math.max(...slit.map((p) => p[0])), H];
  const crackMask = { d, bbox: bb, id, clip: (cid = id) => `<clipPath id="${cid}"><path d="${d}"/></clipPath>`, wrap: (svg, cid = id) => `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})">${svg}</g>` };
  return { back: (o.backdrop ? `<clipPath id="${id}"><path d="${d}"/></clipPath>` : "") + back, front: o.crackMask === false ? "" : front, light, crackMask };
}

// ------------------------------------------------------------------ the room
export function room(c, t, opts = {}) {
  const o = { view: "R-WIDE", seed: 1, ...opts };
  if (o.threat != null) LK.mood(o.threat);
  const V = typeof o.view === "object" ? o.view : KW.view(o.view), vn = typeof o.view === "object" ? (o.view.name ?? "custom") : o.view, cam = KW.camera(V), sd = o.seed;
  const isCrack = CRACKVIEWS.includes(vn), doorView = vn === "R-DOOR" || vn === "R-BAR";
  const fire = o.fire ?? (isCrack ? 1 : doorView ? 0.5 : 0.9), ft = o.still ? 0.37 : t, sliv = o.slivers ?? (doorView || isCrack ? 1 : 0.4) , crackOpen = o.crack === true || o.crack == null ? 1 : +o.crack;
  const missing = new Set();
  // ---- the anchors people stand on (always, every view)
  const at = {};
  for (const [name, a] of Object.entries(PEOPLE)) { const g = cam.project([a.p[0], a.p[1], 0]), h = cam.project([a.p[0], a.p[1], a.head]); at[name] = { x: g.x, y: g.y, k: g.s, head: { x: h.x, y: h.y } }; }
  { const eye = cam.project([0, 262, 155]); at.crackEye = { x: eye.x, y: eye.y, k: eye.s, head: { x: eye.x, y: eye.y } }; }
  { const bl = cam.project([-20, DOORY - 4, HAND_H]), br = cam.project([20, DOORY - 4, HAND_H]); at.barHands = { L: { x: bl.x, y: bl.y, k: bl.s }, R: { x: br.x, y: br.y, k: br.s } }; }
  at.focus = at[FOCUS[vn] ?? "hearth"];
  const out = { at, cam, k: at.focus.k, missing: [] };
  if (isCrack) {
    const cv = crackViews(vn, o, cam);
    Object.assign(out, { back: cv.back, mid: "", front: cv.front, light: cv.light, crackMask: cv.crackMask });
    return out;
  }

  // ---- 1. roof + wall segments, far to near
  const items = [];
  for (let i = 0; i < NSEG; i++) {
    const am = (i + 0.5) * DA;
    items.push({ z: cam.depth(wp(am, 90)), f: () => wallSeg(i) });
    items.push({ z: cam.depth(wp(am, 282, 119)), f: () => roofSeg(i) });
  }
  items.push({ z: cam.depth([0, 0, RH]) + 1, f: () => ring() });
  items.sort((a, b) => b.z - a.z);
  const doorA = Math.PI / 2;   // the door sits in the S wall (a = 90 deg)
  let wallSvg = ""; let doorDone = false;
  for (const it of items) wallSvg += it.f();
  wallSvg += doorLeaf();

  function ring() {
    const q = cam.poly(Array.from({ length: 16 }, (_, i) => wp(i / 16 * Math.PI * 2, RH, RR)), 14); if (q.length < 3) return "";
    return `<path d="${blobD(cut(q, sd + 211, 2, 40))}" fill="${M.sky0}"/>` + LK.ink(blobD(q), 3, sd + 7, 0.25, M.roofInL);
  }
  function roofSeg(i) {
    const a0 = i * DA, a1 = (i + 1) * DA, q = cam.poly([wp(a0, WH), wp(a1, WH), wp(a1, RH, RR), wp(a0, RH, RR)], 14); if (q.length < 3) return "";
    const seed = sd * 100 + i * 13, am = (a0 + a1) / 2, dh = Math.hypot(R * Math.cos(am) - HEARTH[0], R * Math.sin(am) - HEARTH[1]);
    const P = (u, f) => { const p = cam.project(wp(a0 + u * DA, lerp(WH, RH, f), lerp(R, RR, f))); return [p.x, p.y, p.s, cam.depth(wp(a0 + u * DA, lerp(WH, RH, f), lerp(R, RR, f)))]; };
    let inn = "";
    for (let j = 0; j < 9; j++) {   // straw ends of the sooty underside: tapered strokes running up the slope
      const u = 0.05 + 0.9 * hash(seed + j * 3), f0 = hash(seed + j * 5) * 0.5, p0 = P(u, f0), p1 = P(u + jit(seed + j, 0.03), f0 + 0.3 + hash(seed + j * 7) * 0.3); if (p0[3] < 30 || p1[3] < 30) continue;
      inn += line([[p0[0], p0[1]], [p1[0], p1[1]]], j % 2 ? M.thatchUL : mix(M.thatchU, M.roofIn, 0.4), clamp(p0[2] * 2.6, 3, 11), 0.65);
    }
    for (const f of [0.38, 0.7]) { const pts = [0, 0.25, 0.5, 0.75, 1].map((u) => P(u, f)); if (pts.every((p) => p[3] > 30)) inn += line(pts.map((p) => [p[0], p[1]]), M.rafterL, clamp(pts[2][2] * 3, 3, 12), 0.8); }   // the three tie rings
    const lit = clamp(1.3 - dh / 190, 0, 1) * fire, fill = mix(M.roofIn, M.thatchU, 0.3 * (1 - lit)), top = mix(fill, M.firePool, 0.1 * lit);
    let s = shape(q, mix(fill, top, 0.5), M.roofInT, M.roofInL, seed, { raw: false, amp: 2, per: 90, np: 3, pa: 0.55, in: inn, seam: 1.4 });
    // the rafter on the a0 edge: palm rib, tie lashings in bark colour (never ochre)
    const b0 = cam.project(wp(a0, WH)), b1 = cam.project(wp(a0, RH, RR));
    if (cam.depth(wp(a0, WH)) > 30 && cam.depth(wp(a0, RH, RR)) > 30) {
      const w0 = clamp(b0.s * 7, 6, 36), w1 = clamp(b1.s * 5, 4, 24), A = [b0.x, b0.y], B = [b1.x, b1.y];
      const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, at2 = (u, v) => [lerp(A[0], B[0], u) + nx * lerp(w0, w1, u) * v / 2, lerp(A[1], B[1], u) + ny * lerp(w0, w1, u) * v / 2];
      let g = ""; for (let j = 0; j < 5; j++) { const v = -0.7 + 1.4 * hash(seed + j * 17), u0 = hash(seed + j * 19) * 0.5; g += line([at2(u0, v), at2(u0 + 0.3 + hash(seed + j) * 0.3, v)], j % 2 ? M.rafterL : M.rafterT, 2, 0.6); }
      s += shape([at2(0, -1), at2(1, -1), at2(1, 1), at2(0, 1)], mix(M.rafter, M.firePool, 0.08 * lit), M.rafterT, M.rafterL, seed + 5, { raw: true, ink: 3, np: 1, in: g });
      for (const u of [0.25, 0.55, 0.82]) s += line([at2(u, -1.2), at2(u + 0.012, 1.2)], M.woodT, Math.max(3, lerp(w0, w1, u) * 0.16), 1);
    }
    return s;
  }
  function wallSeg(i) {
    const a0 = i * DA, a1 = (i + 1) * DA, am = (a0 + a1) / 2, q = cam.poly([wp(a0, 0), wp(a1, 0), wp(a1, WH), wp(a0, WH)], 14); if (q.length < 3) return "";
    const seed = sd * 100 + i * 29 + 5, cx = R * Math.cos(am), cy = R * Math.sin(am), dh = Math.hypot(cx - HEARTH[0], cy - HEARTH[1]);
    const lit = clamp(1.45 - dh / 175, 0, 1) * fire, fill = mix(M.iwall, M.iwallS, 0.2 + 0.32 * (1 - lit));
    const P = (u, h) => { const p = cam.project(wp(a0 + u * DA, h)); return [p.x, p.y, p.s, cam.depth(wp(a0 + u * DA, h))]; };
    const quad = (u0, u1, h0, h1) => cam.poly([wp(a0 + u0 * DA, h0), wp(a0 + u1 * DA, h0), wp(a0 + u1 * DA, h1), wp(a0 + u0 * DA, h1)], 14);
    let inn = LK.dabs(bbox(q), 14, seed + 1, [M.iwallT, M.iwallS], 60, 7, 0.22);
    // plaster: finger-smoothed curved strokes in three tones of the wall row
    const cols = [mix(M.iwall, M.iwallLit, 0.3), M.iwallT, mix(M.iwall, M.iwallT, 0.5)];
    for (let j = 0; j < 7; j++) {
      const u0 = hash(seed + j * 3) * 0.6, L = 0.25 + 0.4 * hash(seed + j * 5), h0 = lerp(12, 175, hash(seed + j * 3 + 1)), am2 = (5 + 10 * hash(seed + j * 7)) * (j % 2 ? 1 : -1), pts = []; let bad = false, sc = 0;
      for (let m = 0; m <= 4; m++) { const tt = m / 4, p = P(Math.min(1, u0 + L * tt), h0 + Math.sin(tt * 3.14 + j) * am2); if (p[3] < 25) { bad = true; break; } pts.push([p[0], p[1]]); sc = p[2]; }
      if (bad) continue; const wd = clamp(sc * (2.2 + 2 * hash(seed + j * 11)), 4, 15);
      inn += `<path d="${LK.taper(pts, wd, wd * 0.25, wd * 0.5, seed + j)}" fill="${cols[j % 3]}" opacity=".7"/>`;
    }
    // the hearth pool on the lower wall (flat step, firelit side), the soot / shade band under the eave
    const lo = quad(0, 1, 0, 110), hi = quad(0, 1, 125, WH);
    if (lo.length > 2 && lit > 0.02) inn += `<path d="${D(lo)}" fill="${M.iwallLit}" opacity="${n(0.5 * lit)}"/>`;
    if (hi.length > 2) inn += `<path d="${D(hi)}" fill="${M.iwallS}" opacity=".45"/>`;
    // kaolin band h 55-80 with an ochre zigzag + dots (the pattern continues round the room)
    const kb = quad(0, 1, 55, 80); let band = "";
    if (kb.length > 2) {
      band += `<path d="${D(cut(kb, seed + 9, 1.4, 50))}" fill="${M.kaolin}" opacity="${n(0.55 + 0.35 * lit)}"/>`;
      const zz = []; for (let m = 0; m <= 8; m++) { const p = P(m / 8, m % 2 ? 62 : 73); if (p[3] > 25) zz.push([p[0], p[1]]); } if (zz.length > 2) band += line(zz, M.ochre, clamp(P(0.5, 66)[2] * 1.6, 2, 7), 0.9);
      for (let m = 0; m < 4; m++) { const p = P((m + 0.5) / 4, 77.5); if (p[3] > 25) band += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(clamp(p[2] * 1.5, 2, 9))}" fill="${M.ochre}"/>`; }
    }
    // the two wall cracks (70 and 115 deg, h 60-140): hairline, bright when the moon is out
    for (const deg of [70, 115]) { const ac = deg * Math.PI / 180; if (ac < a0 || ac >= a1) continue;
      const pts = []; for (let m = 0; m <= 6; m++) { const h = lerp(60, 140, m / 6), p = cam.project(wp(ac + jit(seed + m, 0.004), h)); if (cam.depth(wp(ac, h)) > 25) pts.push([p.x, p.y]); }
      if (pts.length > 2) { const wd = clamp(P(0.5, 100)[2] * 1.2, 2, 8); band += line(pts, M.iwallL, wd + 3, 0.9) + line(pts, M.crack, wd, clamp(0.25 + sliv * 0.6, 0, 0.9)); } }
    let s = shape(q, fill, M.iwallS, M.iwallL, seed, { raw: false, amp: 2, per: 90, np: 3, pa: 0.5, in: inn + band, seam: 1.4 });
    return s;
  }

  // ---- 2. the door seen from inside (plane y = 212)
  function doorLeaf() {
    const dq = (x0, x1, h0, h1, y = DOORY) => cam.poly([[x0, y, h0], [x1, y, h0], [x1, y, h1], [x0, y, h1]], 14);
    const seed = sd * 313; let s = "";
    const DK = cam.project([0, DOORY, 82]).s;
    // jamb posts + lintel (wood), then 4 planks, hairline gaps, crosspieces, pegs, lashings
    for (const [x0, x1] of [[-47, -36], [36, 47]]) { const q = dq(x0, x1, 0, 175); if (q.length > 2) s += shape(q, M.wood, M.woodT, M.woodL, seed + x0, { raw: true, ink: 3, np: 2 }); }
    { const q = dq(-47, 47, 165, 177); if (q.length > 2) s += shape(q, M.wood, M.woodT, M.woodL, seed + 4, { raw: true, ink: 3, np: 2 }); }
    const gaps = [[-18, 0.9], [2, 0], [19, 0.7]];   // x, width cm (THE crack is drawn on top)
    DOOR_PLANKS.slice(0, 4).forEach((x0, i) => {
      const x1 = DOOR_PLANKS[i + 1], g0 = i > 0 ? 0.4 : 0.1, g1 = i < 3 ? 0.4 : 0.1, q = dq(x0 + g0, x1 - g1, 0, DOOR_H); if (q.length < 3) return;
      let inn = ""; for (let j = 0; j < 4; j++) { const xx = lerp(x0 + 3, x1 - 3, hash(seed + i * 9 + j)), ha = hash(seed + i * 11 + j) * 90, hb = ha + 50 + hash(seed + j * 3 + i) * 60, p = cam.project([xx, DOORY, ha]), q2 = cam.project([xx + jit(seed + j, 1.5), DOORY, hb]); inn += line([[p.x, p.y], [q2.x, q2.y]], M.doorL, clamp(DK * 0.7, 1.5, 5), 0.5); }
      s += shape(q, mix(i % 2 ? M.door : M.doorT, M.firePool, 0.08 * fire), M.doorT, M.doorL, seed + i * 7, { raw: true, ink: 2.5, np: 2, pa: 0.5, in: inn });
    });
    for (const h of [30, 125]) { const q = dq(-42, 42, h - 5.5, h + 5.5, DOORY - 3); if (q.length > 2) s += shape(q, mix(M.wood, M.firePool, 0.1 * fire), M.woodT, M.woodL, seed + h, { raw: true, ink: 3, np: 2 });
      for (const x of [-27, -9, 10, 28]) { const p = cam.project([x, DOORY - 3.2, h]); s += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(Math.max(2.5, 1.5 * DK))}" fill="${M.woodL}"/>`; }   // wooden pegs
      for (const x of [-38, 38]) { const q2 = dq(x - 2.4, x + 2.4, h - 7, h + 7, DOORY - 4); if (q2.length > 2) s += `<path d="${D(q2)}" fill="${M.doorT}" stroke="${M.woodL}" stroke-width="2"/>`; } }   // bark lashings
    // hairline gaps + THE crack: dark slot, cold light in it
    for (const [x, w0] of gaps) {
      const crack = x === 2, wC = crack ? lerp(0.6, 1, crackOpen) : w0, h0 = crack ? 118 : 3, h1 = crack ? 162 : 162;
      const slot = dq(x - wC / 2, x + wC / 2, h0, h1, DOORY - 0.4); if (slot.length > 2) s += `<path d="${D(slot)}" fill="${M.doorL}" opacity=".9"/>`;
      if (crack) { const w3 = lerp(1.5, 3, crackOpen), pts = [[x - w3 / 2, 118], [x - w3 / 4, 140], [x - w3 / 2, 162], [x + w3 / 2, 162], [x + w3 / 4, 140], [x + w3 / 2, 118]].map(([xx, hh]) => cam.project([xx, DOORY - 0.5, hh])); s += `<path d="${D(pts.map((p) => [p.x, p.y]))}" fill="${M.crack}" opacity="${n(0.55 + 0.35 * crackOpen)}"/>`; }
      else if (slot.length > 2) { const w1 = Math.max(0.5, w0 * 0.55), q2 = dq(x - w1 / 2, x + w1 / 2, h0 + 4, h1 - 6, DOORY - 0.5); if (q2.length > 2) s += `<path d="${D(q2)}" fill="${M.crack}" opacity="${n(0.25 + 0.45 * sliv)}"/>`; }
    }
    // the bar's two wooden staples at x +-50, h 95 (always), then the bar
    for (const x of [-50, 50]) { const q = dq(x - 3.5, x + 3.5, HAND_H - 7, HAND_H + 7, DOORY - 2), q2 = dq(x - 1.8, x + 1.8, HAND_H - 3.5, HAND_H + 3.5, DOORY - 2.1); if (q.length > 2) s += `<path d="${D(q)}" fill="${M.wood}" stroke="${M.woodL}" stroke-width="2.5"/>` + (q2.length > 2 ? `<path d="${D(q2)}" fill="${M.woodL}"/>` : ""); }
    return s;
  }
  function barSvg() {
    if (o.bar === false) return "";
    const across = o.bar === "across", A = across ? [-57.5, DOORY - 6, HAND_H] : [-66, 160, 4], B = across ? [57.5, DOORY - 6, HAND_H] : [-70, 198, 112];
    const a = cam.project(A), b = cam.project(B); if (cam.depth(A) < 25 || cam.depth(B) < 25) return "";
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = Math.max(5, 6 * (a.s + b.s) / 2);
    const at2 = (u, v) => [lerp(a.x, b.x, u) + nx * w * v / 2, lerp(a.y, b.y, u) + ny * w * v / 2];
    let g = ""; for (let j = 0; j < 7; j++) { const v = -0.75 + 1.5 * hash(sd + j * 7), u0 = hash(sd + j * 3) * 0.6; g += line([at2(u0, v), at2(u0 + 0.2 + hash(sd + j) * 0.25, v)], j % 2 ? M.woodL : M.woodT, 2, 0.6); }
    let s = shape([at2(-0.0, -1), at2(1, -1), at2(1, 1), at2(0, 1)], mix(M.wood, M.firePool, 0.12 * fire), M.woodT, M.woodL, sd + 91, { raw: false, amp: 1.4, per: 50, ink: 3, np: 2, in: g });
    for (const u of [0.18, 0.5, 0.8]) s += line([at2(u, -1.1), at2(u + 0.01, 1.1)], M.woodL, 3, 0.9);   // bark knots / ties
    return s;
  }
  function matSvg() {   // the rolled sleeping mat at (-120,-160): a short cylinder lying E-W, woven bands + a tie
    const A = [-150, -160, 8], B = [-90, -160, 8], a = cam.project(A), b = cam.project(B); if (cam.depth(A) < 25 || cam.depth(B) < 25) return "";
    const r = Math.max(6, 8 * a.s), pts = [[a.x, a.y - r], [b.x, b.y - r], [b.x, b.y + r * 0.5], [a.x, a.y + r * 0.5]];
    let g = ""; for (let j = 0; j < 8; j++) { const u = (j + 0.5) / 8; g += line([[lerp(a.x, b.x, u), a.y - r], [lerp(a.x, b.x, u) + 3, b.y + r * 0.5]], j % 2 ? M.basketL : M.basketT, 2.5, 0.8); }
    return shape(pts, M.basket, M.basketT, M.basketL, sd + 61, { raw: false, amp: 1.4, ink: 3, np: 2, in: g }) + `<path d="${blobD(ell(b.x, b.y - r * 0.25, r * 0.35, r * 0.75, sd + 62, 12, 0.06))}" fill="${M.basketL}" opacity=".7"/>` + line([[lerp(a.x, b.x, 0.5), a.y - r], [lerp(a.x, b.x, 0.5), a.y + r * 0.5]], M.woodL, Math.max(2, r * 0.25), 0.9);
  }
  function stonesLocal(x, y, k) {   // fallback when the props lib has no "threeStones": 3 hearth stones round a Ø40 fire
    let s = ""; for (let j = 0; j < 3; j++) { const a = j * 2.094 + 0.5, px = x + Math.cos(a) * 24 * k, py = y + Math.sin(a) * 24 * k * 0.5; s += shape(ell(px, py - 6 * k, 9 * k, 7 * k, sd + j * 7, 12, 0.1), M.stone, M.stoneT, M.stoneL, sd + j * 5, { raw: true, ink: 2.5, np: 2 }); }
    return s;
  }
  function prop(kind, plan, h, st = {}) {
    const q = cam.project([plan[0], plan[1], h]); if (cam.depth([plan[0], plan[1], h]) < 25) return { z: 0, svg: "" };
    let svg = ""; if (kind === "threeStones" && !(PR && PR.PROP_KINDS?.includes?.("threeStones"))) svg = stonesLocal(q.x, q.y, q.s);
    else if (PR && typeof PR.prop === "function") { try { svg = PR.prop(kind, q.x, q.y, q.s, st, ft) || ""; } catch { svg = ""; } if (!svg) missing.add(kind); } else missing.add(kind);
    return { z: cam.depth([plan[0], plan[1], 0]), svg };
  }
  const flameSvg = () => { const f = cam.project([HEARTH[0], HEARTH[1], 14]); if (cam.depth([HEARTH[0], HEARTH[1], 14]) < 25) return { z: 99999, svg: "" }; return { z: cam.depth([HEARTH[0], HEARTH[1], 14]), svg: folkFire(LK, f.x, f.y, 38 * f.s, ft, clamp(fire, 0, 1), sd) }; };

  // ---- 3. floor: disc r 212, swept arcs, the worn path door -> hearth
  function floor() {
    const q = cam.poly(Array.from({ length: 48 }, (_, i) => [R * Math.cos(i / 48 * 6.2832), R * Math.sin(i / 48 * 6.2832), 0]), 14); if (q.length < 3) return "";
    const seed = sd * 7 + 3; let inn = LK.dabs(bbox(q), 30, seed, [M.floorInT, M.floorInL], 90, 8, 0.2);
    for (let j = 0; j < 22; j++) {   // broom arcs
      const r = 40 + hash(seed + j * 3) * 160, a0 = hash(seed + j * 5) * 6.28, span = 0.4 + hash(seed + j * 7) * 0.8, pts = [];
      for (let m = 0; m <= 6; m++) { const p3 = [r * Math.cos(a0 + span * m / 6), r * Math.sin(a0 + span * m / 6), 0]; if (cam.depth(p3) < 25) { pts.length = 0; break; } const p = cam.project(p3); pts.push([p.x, p.y]); }
      if (pts.length > 2) inn += line(pts, M.floorInT, clamp(pts.length ? cam.project([r, 0, 0]).s * 1.6 : 3, 2, 6), 0.5);
    }
    const path = cam.poly([[-24, 206, 0], [24, 206, 0], [HEARTH[0] + 17, HEARTH[1], 0], [HEARTH[0] - 17, HEARTH[1], 0]], 14);
    if (path.length > 2) inn += `<path d="${D(cut(path, seed + 4, 3, 60))}" fill="${mix(M.floorIn, M.iwallLit, 0.3)}" opacity=".5"/>`;
    return shape(q, M.floorIn, M.floorInT, M.floorInL, seed, { raw: false, amp: 2, per: 100, ink: 3, np: 3, pa: 0.5, in: inn });
  }

  // ---- props sorted far to near, split by the subject plane
  const list = [flameSvg(), prop("threeStones", HEARTH, 0)];
  list.push(prop("grindStone", [20, -140], 0), prop("winnow", [20, -100], 0), prop("stool", [-70, -30], 0, { granny: true }), prop("stool", [138, -116], 0));
  list.push(prop("henBasket", [75, 185], 0, { hens: 3 }), prop("pot", [-150, 130], 0, { dipper: true }));
  [[-203, -40, 150], [-208, 2, 135], [-204, 46, 160]].forEach(([x, y, h], i) => list.push(prop("gourdHang", [x, y], h, { seed: i })));
  list.push(prop("milletBundle", [-60, -100], 230));
  const rolled = { z: cam.depth([-120, -160, 0]), svg: matSvg() }, barItem = { z: cam.depth([across() ? 0 : -68, across() ? DOORY - 6 : 180, 0]), svg: barSvg() };
  function across() { return o.bar === "across"; }
  list.push(rolled, barItem);
  list.sort((a, b) => b.z - a.z);
  const subj = PEOPLE[doorView ? "doorBack1" : (FOCUS[vn] ?? "hearth")]?.p ?? HEARTH, thr = cam.depth([subj[0], subj[1], 0]) - 30;
  let behind = "", before = ""; for (const it of list) { if (it.z >= thr) behind += it.svg; else before += it.svg; }

  // ---- 4. light layer (screen blend): fire pool on the floor, hearth glow, cold moon slivers on the floor
  let light = "";
  { const hp = cam.project([HEARTH[0], HEARTH[1], 0]), fl = o.still ? 1 : 1 + 0.025 * Math.sin(ft * 7), ring = (r) => cam.poly(Array.from({ length: 24 }, (_, i) => [HEARTH[0] + r * fl * Math.cos(i / 24 * 6.2832), HEARTH[1] + r * fl * Math.sin(i / 24 * 6.2832), 0]), 14);
    const a = LK.alpha.fire() * fire;
    [[213, a * 0.8], [133, a], [73, a * 1.2]].forEach(([r, al], j) => { const q = ring(r); if (q.length > 3) light += `<path d="${blobD(cut(q, sd * 3 + j * 7, 2.5, 60))}" fill="${M.firePool}" opacity="${n(Math.min(0.62, al * 1.35))}" style="mix-blend-mode:screen"/>`; });
    if (cam.depth([HEARTH[0], HEARTH[1], 20]) > 25) light += discs(hp.x, hp.y - 30 * hp.s, [60 * hp.s, 34 * hp.s], M.firePool, [0.1 * fire, 0.14 * fire], sd + 5, 1.1);
    // cold slivers: a vertical slit at door x, heights h0-h1, throws a strip on the floor along the moon direction (away from the moon)
    const strip = (x, y, h0, h1, wd, al, seed) => { const d0 = h0 * MOON_DIR.run, d1 = h1 * MOON_DIR.run, P = (d, s) => [x + MOON_DIR.dx * d + s * wd / 2, y + MOON_DIR.dy * d, 0]; let pts = [P(d0, -1), P(d1, -1), P(d1, 1), P(d0, 1)].filter((p) => Math.hypot(p[0], p[1]) < R - 2);
      if (pts.length < 4) return ""; const q = cam.poly(pts, 14); if (q.length < 3) return ""; const sc = cam.project(pts[0]).s; return `<path d="${D(q)}" fill="${M.crack}" opacity="${n(al)}" stroke="${M.crack}" stroke-width="${n(Math.max(1.5, wd * sc * 0.4))}" stroke-linejoin="round" style="mix-blend-mode:screen"/>`; };
    if (sliv > 0.02) {
      light += strip(-18, DOORY - 1, 3, 150, 0.9, 0.45 * sliv, 1) + strip(19, DOORY - 1, 3, 150, 0.7, 0.4 * sliv, 2) + strip(2, DOORY - 1, 118, 162, lerp(1.5, 3, crackOpen), 0.75 * sliv * (0.4 + 0.6 * crackOpen), 3);
      for (const deg of [70, 115]) { const ac = deg * Math.PI / 180; light += strip(R * Math.cos(ac) * 0.98, R * Math.sin(ac) * 0.98, 60, 140, 1.2, 0.4 * sliv, 4); }
    }
  }
  const th = LK.threat(), lift = o.lift ?? (doorView ? 0.16 : 0.3) * clamp((th - 0.3) / 0.7), expo = o.expo ?? lerp(0.8, 1, clamp(th / 0.6));
  if (lift > 0.005) light += `<rect width="${W}" height="${H}" fill="${M.iwall}" opacity="${n(lift)}" style="mix-blend-mode:screen"/>`;
  const back = floor() + wallSvg + soot() + behind + (expo < 0.995 ? `<rect width="${W}" height="${H}" fill="${mix("#000000", "#ffffff", expo)}" style="mix-blend-mode:multiply"/>` : "");
  function soot() {
    const p = cam.project([HEARTH[0] - 20, HEARTH[1], 340]); if (cam.depth([HEARTH[0], HEARTH[1], 340]) < 40) return "";
    let s = ""; for (let j = 0; j < 4; j++) s += `<path d="${blobD(ell(p.x + jit(sd + j, 90) * p.s / 1.5, p.y + j * 6 * p.s, 78 * p.s * (1 - j * 0.12), 40 * p.s * (1 - j * 0.1), sd + j * 17, 14, 0.12))}" fill="${M.roofInL}" opacity="${n(0.22 - j * 0.03)}"/>`;
    return s;
  }
  out.back = back; out.mid = before; out.front = ""; out.light = light; out.crackMask = null; out.missing = [...missing];
  return out;
}

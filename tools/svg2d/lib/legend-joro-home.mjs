// Jorogumo (Japan 1970s, legend): ACT 3 HOME ADDITIONS (builder H2, 11 Dec 2026) on the reused Kuchisake home (legend-kuchi-home.mjs: genkan, barred shoji door, tatami room, pendant lamp, tansu).
// This file ADDS: ceiling boards (planks + rafters), three futons (mattress + pillow, a folded quilt when a futon is empty), the low dinner table with its set, the dark corner wedge, a swinging pendant,
// seven new views and the plan anchors. It never repaints the Kuchisake home and never changes a Kuchisake file (set bank parity untouched). Colours only from LK.M / LK.E. Deterministic: hashes only.
// ============================== USAGE ==============================
//   import * as JH from "./legend-joro-home.mjs"; import * as LK from "./legend-kuchi-look.mjs"; import * as KP from "./legend-kuchi-props.mjs";
//   per frame:  LK.resetIds(); KP.resetIds(); then  S = JH.joroHome(view, t, o)     (one resetIds per svg, never per tile)
//   in ONE <svg> with LK.defs():  S.back -> [KH.paperShadow(...) ends with S.paper | S.paper] -> people (between back and mid; at S.at.*) -> S.mid -> S.front -> S.light (screen) -> LK.grade() -> LK.vignette() -> LK.grain(seed)
//   (the Kuchisake layer contract: KH.paperShadow / KH.gapSliver / KH.paperShadow need { S } = this result; S.cam and S.k are the same as KH's.)
//   view   a name: my VIEWS (H-UP, H-HIGH, H-TABLE, H-FUTONS, H-CORNER, H-FATHER, H-GENKAN) or any KW view (H-DOOR, H-WIDE, H-GAP, H-SHADOW, H-GIRL, H-GRAN ...), or a view object { C, yaw, pitch, F, cx, cy [, name] } (a push: { ...VIEWS["H-UP"], F: 900 }).
//   t      seconds; used by o.swing and o.pull (KH pendantFade).
//   o      every KH.home key passes through unchanged (threat, pendant 0..1, glow 0..1, bar, cord, cordLen, receiver, slam, split, pull); plus:
//     futons  0 | 1 (default 0)   draw the three mattresses (100 x 200 x 8 cm) + pillows (40 x 25 x 7), heads SOUTH. Father x 7470, girl x 7600, grandma x 7730, foot end y 4700, pillow y 4880, tatami h 35.
//     quilts  { F: "on", K: "on", G: "on" } (default all "on"), per futon: "on" = mattress + pillow only (the quilt and the person come from the stock move futonLie);
//             "empty" = + a folded quilt at the foot end (F faded indigo, G rust, K pale pink; 100 x 56 x 16 cm, y 4705..4761); "none" = that futon is not drawn at all.
//     table   0 | 1 (default 0)   the low dinner table 90 x 60 x 33 cm centre (7600, 4760) on the tatami (top h 68), 3 rice bowls, 3 cups, a teapot, 3 pairs of chopsticks (no writing).
//     boards  0 | 1 (default 0)   ceiling planks (18 planks 27.8 cm wide along y, seams, grain, knots) + 4 rafters (y 4500 4720 4940 5160, 10 x 7 cm) drawn over KH's plain ceiling. Default off: the old views are unchanged.
//     corner  0..1 (default 0)    the dark corner NE (7800, 4600): a near-black wedge on the tatami (quarter ellipse, reach 28 + 150 cm x corner along x, 1.2 x that along y) + up the E wall; drawn into S.mid, so it
//             swallows what is in it (people go between back and mid). The wedge edge is exported as S.corner = { floor: [[x, y] px ...], wall: [[x, y] px ...] } for a board that wants to clip a body itself.
//     cornerLayer "mid" (default) | "back"   where the wedge is drawn.
//     pendant 0..1 / pull   as KH (the lamp level).     swing  cm (default 0): the pendant swings about its fixing, amplitude in cm at the shade (sway deg = atan(cm / 49)); the angle is amp * sin(2.2 t).
//             The floor pool (S.light) does NOT follow: use S.at.swingBulb (screen px of the swung bulb) for a floorPool of your own.
//   Returns { back, mid, front, paper, light, at, cam, k, view, name, PL, GL, corner, ceilingFace, ceilingCorner }:  same contract as KH.home; at.<name> = { x, y, kcm, khh, k } (screen px; k = 25.5 x px per cm at the plan point).
//     When boards or swing is on, KH's own pendant sprite is cut out of the layers (matched by its drawing, ids ignored) and drawn again after the boards, so the lamp stays in front of the ceiling.
// EXPORTS  joroHome(view, t, o), anchors(view, o), peopleAt(view), VIEWS, PEOPLE, PLAN (my plan numbers), ceilingFace, ceilingCorner, viewOf(name).
// PLAN ANCHORS (plan cm [x, y, h]; every one is in anchors(view) as at.<name> when it is in front of the camera; H-UP adds the fixed screen anchor girlUp):
//   ceilingFace [7600 4860 262] above the girl's pillow (where F2 draws the lady's face)      ceilingCorner [7330 4420 255]      pendant [7600 4650 262]  bulb [7600 4650 213]
//   pillowF / pillowK / pillowG [x 4880 50] (x 7470 / 7600 / 7730)   footF / footK / footG [x 4700 43]   futonF / futonK / futonG [x 4800 43] (centres)
//   table [7600 4760 68]   kneelFather [7515 4760 35] (W, faces E)   kneelGrandma [7685 4760 35] (E, faces W)   kneelGirl [7600 4840 35] (S, faces N)
//   sandal [7520 4585 35] (genkan step edge)   corner [7770 4610 35] (the darkest place)   wallSit [7330 4790 35] (father night 2, back to the W wall, legs to E)   lampPool [7590 4780 35] (father + girl, night 3 end)   grandmaLamp [7560 4665 35]
//   + KH's own: girl girlFace grandmother grandPhone phone pendant doorL doorR doorTop sill gap paperTop paperBot bar tansu getabako pullEnd phoneCord (KH.anchorsOf).
// Origins: the futon / table / pillow shapes are drawn about their plan centres on the tatami (h 35). Where a hand holds: nothing here is held (props builder: sandal, spool, axe).
import * as LK from "./legend-kuchi-look.mjs";
import * as KW from "./legend-kuchi-world.mjs";
import * as KP from "./legend-kuchi-props.mjs";
import * as KH from "./legend-kuchi-home.mjs";
const { M, E, n, lerp, clamp, hash, mix, INK } = LK;
const P0 = KH.PLACE;

// ---------------------------------------------------------------- the plan (cm)
export const PLAN = {
  TAT: 35, FUTON: { F: 7470, K: 7600, G: 7730, w: 100, len: 200, foot: 4700, pillowY: 4880, thick: 8, pillow: [40, 25, 7] },
  TABLE: { c: [7600, 4760], size: [90, 60, 33], top: 5 },
  KNEEL: { father: [7515, 4760, 35], grandma: [7685, 4760, 35], girl: [7600, 4840, 35] },
  SANDAL: [7520, 4585, 35], CORNER: [7770, 4610, 35], CORNER_APEX: [7800, 4600], WALLSIT: [7330, 4790, 35],
  CEIL_FACE: [7600, 4860, 262], CEIL_CORNER: [7330, 4420, 255], RAFTERS: [4500, 4720, 4940, 5160],
};
export const ceilingFace = PLAN.CEIL_FACE, ceilingCorner = PLAN.CEIL_CORNER;
const FT = PLAN.FUTON, TB = PLAN.TABLE, TAT = PLAN.TAT;

// ---------------------------------------------------------------- the views (KW camera objects)
const V = (C, yaw, pitch, F, cy = 960) => ({ C, yaw, pitch, F, cx: 540, cy });
const aimYP = (C, P) => { const d = [P[0] - C[0], P[1] - C[1], P[2] - C[2]]; return { yaw: Math.atan2(d[1], d[0]) * 180 / Math.PI, pitch: -Math.atan2(d[2], Math.hypot(d[0], d[1])) * 180 / Math.PI }; };
const AIM = (C, P, F, cy = 960) => { const a = aimYP(C, P); return V(C, +a.yaw.toFixed(1), +a.pitch.toFixed(1), F, cy); };
export const VIEWS = {
  // shot 28 [I10]: from just behind the girl's pillow, up the room toward the door, lamp low-centre, rafters + planks fill the frame
  "H-UP": V([7600, 4950, 62], -90, -45, 1400, 960),
  // shot 39 [I14]: from the ceiling corner (NW, over the door wall) down at the lamp pool: father + girl at its centre, grandma at the lamp by the tansu
  "H-HIGH": AIM([7330, 4425, 250], [7575, 4725, 40], 1900, 940),
  // shots 18-21: from behind the girl's seat across the dinner table, the barred door and its gap far behind
  "H-TABLE": V([7600, 5030, 118], -90, 5, 1250, 1000),
  // shots 22-26: low from the pillow end across the three futons toward the door
  "H-FUTONS": V([7600, 5150, 68], -90, 4, 880, 1250),
  // shots 30-31: low from the W side toward the dark corner NE (the girl dragged feet first)
  "H-CORNER": AIM([7345, 4950, 85], [7700, 4690, 40], 1350, 960),
  // shots 23-25: his futon and the wall he sits against (night 2), from the E, close
  "H-FATHER": AIM([7585, 4870, 85], [7335, 4800, 70], 2300, 960),
  // shot 22 + the sandal: the step edge with the sandal spot and the door gap beyond, close, low
  "H-GENKAN": AIM([7625, 4705, 108], [7540, 4500, 20], 1150, 980),
};
export const viewOf = (v) => (typeof v === "string" ? { ...(VIEWS[v] ?? KW.view(v)), name: v } : v);

// people on the plan per new view: [id, plan feet [x, y, h], height cm] -> peopleAt() = screen feet + stock k
export const PEOPLE = {
  "H-TABLE": [["father", PLAN.KNEEL.father, 100], ["grandma", PLAN.KNEEL.grandma, 100], ["girl", PLAN.KNEEL.girl, 80]],
  "H-FUTONS": [["father", [FT.F, FT.foot, 43], 165], ["girl", [FT.K, FT.foot, 43], 125], ["grandma", [FT.G, FT.foot, 43], 143]],
  "H-HIGH": [["father", [7585, 4790, 35], 100], ["grandma", [7560, 4665, 35], 100]],
  "H-CORNER": [["girl", [7640, 4720, 43], 125], ["father", [7590, 4790, 35], 100], ["girlIn", PLAN.CORNER, 125]],
  "H-FATHER": [["father", PLAN.WALLSIT, 120], ["grandma", [FT.G, FT.foot + 90, 43], 100]],
  "H-GENKAN": [],   // the sandal (props builder) goes at at.sandal; nobody stands here
};
export function peopleAt(view) {
  const vo = viewOf(view), cam = KW.camera(vo), out = [];
  if (vo.name === "H-UP") out.push({ id: "girlFace", x: 540, y: 1880, k: 331, plan: null, fixed: true });   // the real head is behind this lens: a fixed screen spot at the bottom edge
  for (const [id, p, ht = 125] of PEOPLE[vo.name] ?? []) {
    let q = cam.project(p), X = q.x, Y = q.y;
    if (q.z <= 5) { const hq = cam.project([p[0], p[1], p[2] + ht]); if (hq.z <= 5) continue; q = hq; X = hq.x; Y = hq.y + ht * hq.s; }
    out.push({ id, x: Math.round(X), y: Math.round(Y), k: +(q.s * 25.5).toFixed(1), plan: p });
  }
  return out;
}

// ---------------------------------------------------------------- anchors
const SPOTS = () => {
  const s = { ceilingFace, ceilingCorner, pendant: [7600, 4650, 262], bulb: [7600, 4650, 213], table: [TB.c[0], TB.c[1], TAT + TB.size[2]], kneelFather: PLAN.KNEEL.father, kneelGrandma: PLAN.KNEEL.grandma, kneelGirl: PLAN.KNEEL.girl,
    sandal: PLAN.SANDAL, corner: PLAN.CORNER, wallSit: PLAN.WALLSIT, lampPool: [7590, 4780, 35], grandmaLamp: [7560, 4665, 35] };
  for (const w of ["F", "K", "G"]) { s["pillow" + w] = [FT[w], FT.pillowY, 50]; s["foot" + w] = [FT[w], FT.foot, 43]; s["futon" + w] = [FT[w], FT.foot + 100, 43]; }
  return s;
};
const proj = (cam, p) => { const q = cam.project(p); return { x: q.x, y: q.y, kcm: q.s, khh: 25.5 * q.s, k: 25.5 * q.s }; };
export function anchors(view, o = {}) {
  const vo = viewOf(view), cam = KW.camera(vo), out = KH.anchorsOf(vo, o);
  for (const [k, p] of Object.entries(SPOTS())) { if (cam.depth(p) < 20) continue; const q = proj(cam, p); out[k] = { x: Math.round(q.x), y: Math.round(q.y), kcm: +q.kcm.toFixed(3), khh: +q.khh.toFixed(2), k: +q.k.toFixed(2) }; }
  if (vo.name === "H-UP") out.girlUp = { x: 540, y: 1880, kcm: 13, khh: 331, k: 331, fixed: true };   // her face / fringe at the bottom edge: the real head is behind this camera, so a fixed screen anchor (director's staging, key-I10)
  return out;
}

// ---------------------------------------------------------------- per-call drawing state + helpers (the same light + paint rules as KH)
let CAM, CC, PL = 1, GL = 0, AMB = 0.34, ITEMS = [];
const pr = (p) => CAM.project(p), pts2 = (P3, zn = 14) => CAM.poly(P3, zn);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const D = (q) => (q.length < 3 ? "" : "M" + q.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z");
const lnw = (s) => clamp(s * 0.4, 0.8, 3.2);
const mid3 = (P3) => [0, 1, 2].map((i) => P3.reduce((a, p) => a + p[i], 0) / P3.length);
const vis = (c, nr) => dot(nr, sub(CC, c)) > 0;
const add = (z, svg) => { if (svg) ITEMS.push({ z, svg }); };
function light3(c, nr) {
  let p = 0, g = 0;
  if (PL > 0) { const d = sub(P0.BULB, c), L = Math.hypot(d[0], d[1], d[2]) + 1e-6, nd = nr ? Math.max(0, dot(nr, d) / L) : 0.6; p = PL * clamp((0.25 + 0.75 * nd) * (1.0 - L / 420), 0, 1); }
  if (GL > 0) { const d = sub([7600, 4412, 100], c), L = Math.hypot(d[0], d[1], d[2]) + 1e-6, nd = nr ? Math.max(0, dot(nr, d) / L) : 0.5; g = GL * clamp((0.3 + 0.7 * nd) * (1 - L / 460), 0, 1); }
  return { p, g };
}
function shade(base, c, nr) {   // KH.shade, verbatim
  const { p, g } = light3(c, nr);
  const b0 = AMB + 0.6 * PL, lv = Math.round(clamp(b0 + (1 - b0) * clamp(p / 0.4) + g * 1.0, 0, 1) * 30) / 30;
  let col = mix(mix(mix(base, M.tree, 0.9), INK, 0.35), base, lv);
  if (p > 0) col = mix(col, E.pool, p * 0.2);
  if (g > 0) col = mix(col, E.doorGlow, g * 0.22);
  return col;
}
const path = (q, fill, ink, w) => (q.length < 3 ? "" : `<path d="${D(q)}" fill="${fill}" stroke="${ink ?? fill}" stroke-width="${n(w ?? 0.8)}" stroke-linejoin="round"${ink ? ' stroke-opacity=".85"' : ""}/>`);
const okAll = (P3, zn = 14) => P3.every((p) => CAM.depth(p) > zn);
const line = (a, b, col, w, op = 1) => { if (!okAll([a, b], 10)) return ""; const p = pr(a), q = pr(b); return `<path d="M${n(p.x)},${n(p.y)}L${n(q.x)},${n(q.y)}" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" fill="none" opacity="${op}"/>`; };

// a plain box, the faces turned to the camera (like KH.box)
function box(x0, x1, y0, y1, h0, h1, base, o = {}) {
  const Fc = [
    [[x0, y0, h0], [x1, y0, h0], [x1, y0, h1], [x0, y0, h1], [0, -1, 0]], [[x0, y1, h0], [x1, y1, h0], [x1, y1, h1], [x0, y1, h1], [0, 1, 0]],
    [[x0, y0, h0], [x0, y1, h0], [x0, y1, h1], [x0, y0, h1], [-1, 0, 0]], [[x1, y0, h0], [x1, y1, h0], [x1, y1, h1], [x1, y0, h1], [1, 0, 0]],
    [[x0, y0, h1], [x1, y0, h1], [x1, y1, h1], [x0, y1, h1], [0, 0, 1]], [[x0, y0, h0], [x1, y0, h0], [x1, y1, h0], [x0, y1, h0], [0, 0, -1]],
  ];
  let s = "";
  for (const f of Fc) { const P = f.slice(0, 4), c = mid3(P); if (!vis(c, f[4])) continue; const q = pts2(P); if (q.length < 3) continue; s += path(q, shade(base, c, f[4]), INK, lnw(pr(c).s)); }
  return s;
}
// a rounded-rectangle outline in the plan (ccw), cx cy centre, w along x, d along y, r corner radius
function outline(cx, cy, w, d, r, seg = 4) {
  const pts = [], hw = w / 2 - r, hd = d / 2 - r;
  for (const [ox, oy, a0] of [[hw, hd, 0], [-hw, hd, 90], [-hw, -hd, 180], [hw, -hd, 270]]) for (let i = 0; i <= seg; i++) { const a = (a0 + 90 * i / seg) * Math.PI / 180; pts.push([cx + ox + r * Math.cos(a), cy + oy + r * Math.sin(a)]); }
  return pts;
}
// a prism on a plan outline from h0 to h1: sides (far to near), a grounding shade, the top (+ a crown ring) ; o.top / o.side colours, o.crown cm, o.onTop(svg fn)
function slab(pts, h0, h1, base, o = {}) {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length, quads = [];
  let s = "";
  if (o.ground !== false && h0 <= TAT + 0.5) {   // soft contact shade on the tatami
    const gp = pts.map((p) => [cx + (p[0] - cx) * 1.05 + 1.5, cy + (p[1] - cy) * 1.05 + 1.5, TAT + 0.05]), q = pts2(gp);
    s += `<path d="${D(q)}" fill="${mix(INK, M.tataki, 0.25)}" opacity="${n(0.32)}"/>`;
  }
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length]; let nx = b[1] - a[1], ny = -(b[0] - a[0]); const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
    if (nx * ((a[0] + b[0]) / 2 - cx) + ny * ((a[1] + b[1]) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
    const P = [[a[0], a[1], h0], [b[0], b[1], h0], [b[0], b[1], h1], [a[0], a[1], h1]], c = mid3(P);
    if (vis(c, [nx, ny, 0])) quads.push({ P, c, nr: [nx, ny, 0], a, b });
  }
  quads.sort((p, q) => CAM.depth(q.c) - CAM.depth(p.c));
  for (const q of quads) { const pp = pts2(q.P); if (pp.length < 3) continue; const col = shade(o.side ?? base, q.c, q.nr); s += path(pp, col, null, 0.9); }
  let ink = ""; for (const q of quads) { const l = line([q.a[0], q.a[1], h0], [q.b[0], q.b[1], h0], INK, lnw(pr(q.c).s) * 0.8, 0.7); ink += l; }
  s += ink;
  if (CC[2] > h1) {
    const T = pts.map((p) => [p[0], p[1], h1]), tp = pts2(T), tc = shade(o.top ?? base, [cx, cy, h1], [0, 0, 1]);
    s += path(tp, tc, INK, lnw(pr([cx, cy, h1]).s));
    if (o.crown) { const T2 = pts.map((p) => [cx + (p[0] - cx) * 0.62, cy + (p[1] - cy) * 0.62, h1 + o.crown]); s += path(pts2(T2), mix(tc, M.paper, 0.1), mix(tc, INK, 0.3), 0.7); }
    if (o.onTop) s += o.onTop(tc);
  }
  return s;
}
// an upright round vessel from h0 (radius r0) to h1 (radius r1) about (x, y), 20 painted sides, the top ring; o.inner = { col, r, dh } a dished surface (tea, rice)
function cyl(x, y, h0, h1, r0, r1, base, o = {}) {
  const SEG = 20, quads = []; let s = "";
  for (let i = 0; i < SEG; i++) {
    const a0 = i / SEG * Math.PI * 2, a1 = (i + 1) / SEG * Math.PI * 2, am = (a0 + a1) / 2, nr = [Math.cos(am), Math.sin(am), (r0 - r1) / Math.max(1, h1 - h0) * 0.5];
    const P = [[x + r0 * Math.cos(a0), y + r0 * Math.sin(a0), h0], [x + r0 * Math.cos(a1), y + r0 * Math.sin(a1), h0], [x + r1 * Math.cos(a1), y + r1 * Math.sin(a1), h1], [x + r1 * Math.cos(a0), y + r1 * Math.sin(a0), h1]], c = mid3(P);
    if (vis(c, nr)) quads.push({ P, c, nr });
  }
  quads.sort((p, q) => CAM.depth(q.c) - CAM.depth(p.c));
  for (const q of quads) s += path(pts2(q.P), shade(o.side ?? base, q.c, q.nr), null, 0.9);
  const ring = (r, h) => Array.from({ length: SEG }, (_, i) => [x + r * Math.cos(i / SEG * Math.PI * 2), y + r * Math.sin(i / SEG * Math.PI * 2), h]);
  const sc = pr([x, y, h1]).s;
  s += quads.length ? `<path d="${D(pts2(ring(r0, h0)).filter((p, i, a) => true))}" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="${n(lnw(sc) * 0.6)}"/>` : "";
  if (CC[2] > h1) {
    const tc = shade(base, [x, y, h1], [0, 0, 1]);
    s += path(pts2(ring(r1, h1)), o.rim ? shade(o.rim, [x, y, h1], [0, 0, 1]) : tc, INK, lnw(sc));
    if (o.inner) { const { col, r, dh = 0 } = o.inner; s += path(pts2(ring(r, h1 + dh)), shade(col, [x, y, h1 + dh], [0, 0, 1]), o.innerInk ?? mix(col, INK, 0.45), 0.8); if (o.inner.cap) s += path(pts2(ring(r * 0.55, h1 + dh + o.inner.cap)), shade(mix(col, M.paper, 0.35), [x, y, h1 + dh + 2], [0, 0, 1]), null, 0.6); }
  }
  return s;
}
const stroke2 = (a, b, w, col, ink) => {   // a thin round rod between two plan points (chopstick, spout)
  if (!okAll([a, b], 10)) return ""; const p = pr(a), q = pr(b), wk = Math.max(1.2, w * (p.s + q.s) / 2);
  return `<path d="M${n(p.x)},${n(p.y)}L${n(q.x)},${n(q.y)}" stroke="${INK}" stroke-opacity=".8" stroke-width="${n(wk + 1.4)}" stroke-linecap="round" fill="none"/><path d="M${n(p.x)},${n(p.y)}L${n(q.x)},${n(q.y)}" stroke="${col}" stroke-width="${n(wk)}" stroke-linecap="round" fill="none"/>`;
};

// ---------------------------------------------------------------- the ceiling boards
function boards(seed) {
  const { X0, X1, YF, YS, CEIL } = P0, NP = 18, W = X1 - X0, pw = W / NP, SEGS = 10, base = mix(M.wood, M.beam, 0.5);   // darker than KH's plain ceiling: aged planks
  let s = "";
  for (let i = 0; i < NP; i++) {
    const x0 = X0 + i * pw, x1 = x0 + pw, tone = (hash(seed + i * 7) - 0.5) * 0.22, pb = mix(base, tone > 0 ? M.paper : M.tree, Math.abs(tone));
    for (let j = 0; j < SEGS; j++) {
      const y0 = YF + (YS - YF) * j / SEGS, y1 = YF + (YS - YF) * (j + 1) / SEGS, Pq = [[x0, y0, CEIL], [x1, y0, CEIL], [x1, y1, CEIL], [x0, y1, CEIL]], q = pts2(Pq);
      if (q.length < 3) continue; const col = shade(pb, mid3(Pq), [0, 0, -1]); s += `<path d="${D(q)}" fill="${col}" stroke="${col}" stroke-width=".8" stroke-linejoin="round"/>`;
    }
    const col0 = shade(pb, [(x0 + x1) / 2, (YF + YS) / 2, CEIL], [0, 0, -1]);
    for (let g = 0; g < 3; g++) {   // grain: wobbly lines along the plank
      const gx = x0 + pw * (0.2 + 0.3 * g + 0.1 * hash(seed + i * 11 + g)), pts = []; for (let j = 0; j <= 18; j++) { const y = YF + (YS - YF) * j / 18; pts.push([gx + (hash(seed + i * 31 + g * 5 + j) - 0.5) * 1.4, y, CEIL]); }
      for (let j = 0; j < pts.length - 1; j++) s += line(pts[j], pts[j + 1], mix(col0, INK, 0.3), Math.max(0.6, pr(pts[j]).s * 0.22), 0.4);
    }
    if (hash(seed + i * 13) > 0.55) { const ky = YF + (YS - YF) * (0.1 + 0.8 * hash(seed + i * 17)), kx = x0 + pw * (0.3 + 0.4 * hash(seed + i * 19)), kc = pr([kx, ky, CEIL]); if (CAM.depth([kx, ky, CEIL]) > 20) s += `<ellipse cx="${n(kc.x)}" cy="${n(kc.y)}" rx="${n(2.6 * kc.s)}" ry="${n(1.4 * kc.s * 1.6)}" fill="${mix(col0, INK, 0.4)}" stroke="${mix(col0, INK, 0.65)}" stroke-width="${n(Math.max(0.8, kc.s * 0.3))}"/>`; }
    const sm = [[x0, YF, CEIL], [x0, YS, CEIL]];   // the seam (ink) between planks
    for (let j = 0; j < 12; j++) s += line([x0, YF + (YS - YF) * j / 12, CEIL], [x0, YF + (YS - YF) * (j + 1) / 12, CEIL], INK, Math.max(1, pr([x0, YF + (YS - YF) * (j + 0.5) / 12, CEIL]).s * 0.45), 0.7);
  }
  for (const ry of PLAN.RAFTERS) {   // the rafters across, 10 cm wide, 7 cm deep, hung under the planks, with 2 nails per plank
    s += box(X0, X1, ry - 5, ry + 5, CEIL - 7, CEIL, mix(M.wood, M.tree, 0.45));
    for (let i = 0; i < NP; i++) for (const dy of [-2.2, 2.2]) { const p = [X0 + (i + 0.5) * pw, ry + dy, CEIL - 7]; if (CC[2] < p[2] && CAM.depth(p) > 20) { const c = pr(p); s += `<circle cx="${n(c.x)}" cy="${n(c.y)}" r="${n(Math.max(0.9, c.s * 0.5))}" fill="${mix(M.tree, INK, 0.5)}"/>`; } }
  }
  return s;
}

// ---------------------------------------------------------------- futons
function futon(w, quilt, seed) {
  const x = FT[w], pc = { F: mix(M.cloth3, M.glass, 0.35), G: mix(M.wood, M.red, 0.4), K: mix(M.pink, M.paper, 0.45) }[w], cover = mix(M.sheet, M.glass, 0.1);
  let s = slab(outline(x, FT.foot + FT.len / 2, FT.w, FT.len, 4), TAT, TAT + FT.thick, cover, { side: mix(cover, M.tataki, 0.25), onTop: (tc) => {
    let d = ""; const b = outline(x, FT.foot + FT.len / 2, FT.w - 12, FT.len - 12, 3), pq = pts2(b.map((p) => [p[0], p[1], TAT + FT.thick + 0.05]));
    s0: { if (pq.length < 3) break s0; d += `<path d="${D(pq)}" fill="none" stroke="${mix(tc, INK, 0.3)}" stroke-width="${n(Math.max(0.8, pr([x, FT.foot + 100, TAT + 8]).s * 0.35))}" stroke-dasharray="${n(pr([x, FT.foot + 100, TAT + 8]).s * 2.2)} ${n(pr([x, FT.foot + 100, TAT + 8]).s * 1.6)}" opacity=".55"/>`; }
    for (let i = -1; i <= 1; i++) for (let j = 0; j < 5; j++) { const bp = [x + i * 28, FT.foot + 28 + j * 36, TAT + FT.thick + 0.1]; if (CAM.depth(bp) > 20) { const c = pr(bp); d += `<circle cx="${n(c.x)}" cy="${n(c.y)}" r="${n(Math.max(1, c.s * 0.9))}" fill="${mix(tc, M.paper, 0.35)}" stroke="${mix(tc, INK, 0.4)}" stroke-width="${n(Math.max(0.6, c.s * 0.25))}"/>`; } }
    return d; } });
  const pillowCol = mix(M.pillow, M.paper, 0.3);
  s += slab(outline(x, FT.pillowY, FT.pillow[0], FT.pillow[1], 9, 5), TAT + FT.thick, TAT + FT.thick + FT.pillow[2], pillowCol, { crown: 2.5, ground: false, onTop: (tc) => { const c = pr([x, FT.pillowY, TAT + FT.thick + FT.pillow[2] + 2.5]); return CAM.depth([x, FT.pillowY, 50]) > 20 ? `<circle cx="${n(c.x)}" cy="${n(c.y)}" r="${n(Math.max(1, c.s * 0.8))}" fill="${mix(tc, M.paper, 0.4)}"/>` : ""; } });
  if (quilt === "empty") {   // a folded quilt at the foot end, 2 layers, 3 bands
    const qy = FT.foot + 5 + 28;
    s += slab(outline(x, qy, 96, 56, 6), TAT + FT.thick, TAT + FT.thick + 16, pc, { ground: false, side: mix(pc, M.paper, 0.15), onTop: (tc) => {
      let d = ""; for (const dy of [-14, 0, 14]) d += line([x - 44, qy + dy, TAT + FT.thick + 16.1], [x + 44, qy + dy, TAT + FT.thick + 16.1], mix(tc, M.paper, 0.4), Math.max(1, pr([x, qy, TAT + 24]).s * 1.6), 0.55);
      return d; } });
  }
  return s;
}

// ---------------------------------------------------------------- the dinner table set
function table(seed) {
  const [cx, cy] = TB.c, [tw, td, th] = TB.size, top = TAT + th, lac = mix(M.wood, M.red, 0.5);
  let s = "", legs = "";
  const lx = [cx - tw / 2 + 7, cx + tw / 2 - 7], ly = [cy - td / 2 + 7, cy + td / 2 - 7], L = [];
  for (const x of lx) for (const y of ly) L.push([x, y]);
  L.sort((a, b) => CAM.depth([b[0], b[1], 50]) - CAM.depth([a[0], a[1], 50]));
  for (const [x, y] of L) legs += box(x - 3, x + 3, y - 3, y + 3, TAT, top - TB.top, mix(lac, M.tree, 0.25));
  s += `<path d="${D(pts2(outline(cx, cy, tw + 8, td + 8, 6).map((p) => [p[0] + 3, p[1] + 3, TAT + 0.05])))}" fill="${mix(INK, M.tataki, 0.25)}" opacity=".3"/>` + legs;
  s += slab(outline(cx, cy, tw, td, 3), top - TB.top, top, lac, { ground: false, side: mix(lac, M.tree, 0.2), onTop: (tc) => path(pts2(outline(cx, cy, tw - 7, td - 7, 2).map((p) => [p[0], p[1], top + 0.05])), mix(tc, M.wood, 0.15), mix(tc, INK, 0.25), 0.8) });
  const ceram = mix(M.glass, M.tree, 0.45), rice = mix(M.paper, M.sheet, 0.3), tea = mix(M.wood, E.pool, 0.35), bowlC = mix(M.red, M.tree, 0.3);
  const T = top + TB.top * 0 + 0.1;
  const place = (bx, by, cxp, cyp, sx, sy, ex, ey, r) => {   // bowl, cup, chopsticks
    let d = cyl(bx, by, T, T + 5.8, r * 0.62, r, bowlC, { rim: mix(bowlC, M.paper, 0.3), inner: { col: rice, r: r * 0.86, dh: 0.6, cap: 1.2 } });
    d += cyl(cxp, cyp, T, T + 5.2, 2.6, 3.5, ceram, { inner: { col: tea, r: 3.0, dh: -1 } });
    d += stroke2([sx, sy, T + 0.6], [ex, ey, T + 0.6], 0.55, mix(M.wood, M.paper, 0.5)) + stroke2([sx + (ex === sx ? 1.7 : 0), sy + (ey === sy ? 1.7 : 0), T + 0.6], [ex + (ex === sx ? 1.7 : 0), ey + (ey === sy ? 1.7 : 0), T + 0.6], 0.55, mix(M.wood, M.paper, 0.5));
    return d;
  };
  const items = [
    [CAM.depth([cx - 30, cy, top]), place(cx - 30, cy - 3, cx - 30, cy + 18, cx - 40, cy - 12, cx - 40, cy + 9, 6.2)],       // father (W)
    [CAM.depth([cx + 30, cy, top]), place(cx + 30, cy - 3, cx + 30, cy + 18, cx + 40, cy - 12, cx + 40, cy + 9, 6.2)],       // grandma (E)
    [CAM.depth([cx, cy + 20, top]), place(cx - 2, cy + 18, cx + 17, cy + 20, cx - 9, cy + 26, cx + 12, cy + 26, 5.2)],    // girl (S), small bowl
  ];
  // the pot, centre-north: body, shoulder, lid, knob, spout W, handle E
  const px = cx, py = cy - 12; let pot = "";
  const sp0 = [px - 6, py, T + 5], sp1 = [px - 13.5, py, T + 10.5];
  pot += stroke2(sp0, sp1, 1.9, ceram);
  const h0 = [px + 7, py, T + 3], h1 = [px + 12, py, T + 6.5], h2 = [px + 7, py, T + 10];
  if (okAll([h0, h1, h2], 10)) { const a = pr(h0), b = pr(h1), c = pr(h2), wk = Math.max(1.4, 1.3 * b.s); pot += `<path d="M${n(a.x)},${n(a.y)}Q${n(b.x * 2 - (a.x + c.x) / 2)},${n(b.y * 2 - (a.y + c.y) / 2)} ${n(c.x)},${n(c.y)}" stroke="${INK}" stroke-opacity=".8" stroke-width="${n(wk + 1.4)}" fill="none" stroke-linecap="round"/><path d="M${n(a.x)},${n(a.y)}Q${n(b.x * 2 - (a.x + c.x) / 2)},${n(b.y * 2 - (a.y + c.y) / 2)} ${n(c.x)},${n(c.y)}" stroke="${ceram}" stroke-width="${n(wk)}" fill="none" stroke-linecap="round"/>`; }
  pot += cyl(px, py, T, T + 6, 6.2, 7.6, ceram) + cyl(px, py, T + 6, T + 9.5, 7.6, 4.6, ceram) + cyl(px, py, T + 9.5, T + 11, 3.6, 3.2, mix(ceram, M.paper, 0.15)) + cyl(px, py, T + 11, T + 12.4, 1, 1, mix(ceram, M.paper, 0.2));
  items.push([CAM.depth([px, py, top]), pot]);
  items.sort((a, b) => b[0] - a[0]);
  for (const it of items) s += it[1];
  return s;
}

// ---------------------------------------------------------------- the dark corner wedge (NE, next to the genkan step)
function wedge(f, seed) {
  const [X, Y] = PLAN.CORNER_APEX, r = 28 + 150 * f, N = 11, floor = [[X, Y, TAT]], wall = [];
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI / 2, j = 1 + (hash(seed + i) - 0.5) * 0.1; floor.push([X - r * Math.sin(a) * j, Y + 1.2 * r * Math.cos(a) * j, TAT]); }
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI / 2, j = 1 + (hash(seed + 40 + i) - 0.5) * 0.1; wall.push([X, Y + 1.15 * r * Math.cos(a) * j, TAT + 1.15 * r * Math.sin(a) * j]); }
  wall.push([X, Y, TAT]);
  const dark = mix(INK, M.under, 0.3), pen = mix(INK, M.tataki, 0.4);
  const fq = pts2(floor), wq = pts2(wall);
  const pf = floor.map((p) => [X + (p[0] - X) * 1.16, Y + (p[1] - Y) * 1.16, TAT]), pw = wall.map((p) => [X, Y + (p[1] - Y) * 1.16, TAT + (p[2] - TAT) * 1.16]);
  const svg = `<path d="${D(pts2(pf))}" fill="${pen}" opacity=".5"/><path d="${D(pts2(pw))}" fill="${pen}" opacity=".5"/>` + path(fq, dark) + path(wq, dark);
  return { svg, floor: fq.map((p) => [Math.round(p[0]), Math.round(p[1])]), wall: wq.map((p) => [Math.round(p[0]), Math.round(p[1])]) };
}

// ---------------------------------------------------------------- joroHome
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function joroHome(view, t, o = {}) {
  const vo = viewOf(view ?? o.view ?? "H-DOOR"), cut = !!(o.boards || o.swing);
  const S = KH.home(o.c ?? null, t, { ...o, view: vo });
  CAM = S.cam; CC = CAM.C; PL = S.PL; GL = S.GL; AMB = 0.03 + 0.42 * GL; ITEMS = [];
  const seed = 11, q = o.quilts ?? {};
  let pendSprite = "";
  if (cut) {   // cut KH's pendant (ids differ per call: match the drawing, ignore the ids), draw it again after the boards
    const pq = pr(P0.PEND), ref = KP.prop("pendant", pq.x, pq.y, pq.s, { level: PL, pull: o.cord || 0, pool: false }, 0), re = new RegExp(esc(ref).replace(/kq[a-z]*\d+/g, "kq[a-z]*\\d+"));
    for (const k of ["back", "mid", "front"]) S[k] = S[k].replace(re, "");
    if (CAM.depth(P0.PEND) >= 25) {
      const sw = o.swing ? Math.atan(o.swing / 49) * 180 / Math.PI : 0;
      pendSprite = KP.prop("pendant", pq.x, pq.y, pq.s, { level: PL, pull: o.cord || 0, pool: false, sway: sw }, t || 0);
      if ((o.cordLen || 0) > 0) { const k = pq.s, e0 = 78 + 6 * (o.cord || 0), x2 = pq.x + 2 * k, y0 = pq.y + e0 * k, y1 = pq.y + (e0 + o.cordLen) * k; pendSprite += `<path d="M${n(x2)},${n(y0)}L${n(x2)},${n(y1)}" stroke="${mix(M.paper, M.board, 0.4)}" stroke-width="${n(Math.max(1, k * 0.25))}"/><ellipse cx="${n(x2)}" cy="${n(y1 + k * 1.2)}" rx="${n(0.8 * k)}" ry="${n(1.4 * k)}" fill="${M.wood}" stroke="${INK}" stroke-width="${n(Math.max(0.8, k * 0.15))}"/>`; }
    }
  }
  let boardsSvg = o.boards ? boards(seed) : "";
  if (o.futons) for (const w of ["F", "K", "G"]) { const qw = q[w] ?? "on"; if (qw === "none") continue; add(CAM.depth([FT[w], FT.foot + 100, 40]), futon(w, qw, seed)); }
  if (o.table) add(CAM.depth([TB.c[0], TB.c[1], 50]), table(seed));
  ITEMS.sort((a, b) => b.z - a.z);
  let back = boardsSvg, front = "";
  for (const it of ITEMS) { if (it.z < 90) front += it.svg; else back += it.svg; }
  let wedgeSvg = "", corner = null;
  if ((o.corner || 0) > 0) { const wd = wedge(clamp(o.corner), seed + 90); corner = { floor: wd.floor, wall: wd.wall }; wedgeSvg = wd.svg; }
  const pendFront = pendSprite && CAM.depth(P0.PEND) - 1 < 90;
  const c = o.c ?? null, wrapL = (s) => (c && (c.zoom && c.zoom !== 1 || c.dx || c.dy) && s ? `<g transform="translate(540 1000) scale(${n(c.zoom || 1)}) translate(-540 -1000) translate(${n(c.dx || 0)} ${n(c.dy || 0)})">${s}</g>` : s);
  S.back = S.back + wrapL(back) + (o.cornerLayer === "back" ? wrapL(wedgeSvg) : "") + (pendSprite && !pendFront ? wrapL(pendSprite) : "");
  S.front = S.front + wrapL(front) + (pendFront ? wrapL(pendSprite) : "");
  S.mid = S.mid + (o.cornerLayer === "back" ? "" : wrapL(wedgeSvg));
  const at = { ...S.at }; for (const [k, p] of Object.entries(SPOTS())) { const qq = proj(CAM, p); at[k] = qq; }
  if (o.swing) { const sw = Math.atan(o.swing / 49) * Math.sin(2.2 * (t || 0)), pq = pr(P0.PEND); at.swingBulb = { x: pq.x - 49 * Math.sin(sw) * pq.s, y: pq.y + 49 * Math.cos(sw) * pq.s, kcm: pq.s, khh: 25.5 * pq.s, k: 25.5 * pq.s }; }
  if (vo.name === "H-UP") at.girlUp = { x: 540, y: 1880, kcm: 13, khh: 331, k: 331, fixed: true };
  return { ...S, at, corner, ceilingFace, ceilingCorner };
}

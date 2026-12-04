// The Tokoloshe: gogo's bed views, the window, the gap and hero views, the yard (T2b, 4 Dec 2026, prefix TG). Imports the props + helpers of legend-tokoloshe-sets.mjs (TS), never copies them.
// Design: storyboards/series/legend/tokoloshe/DESIGN-SETS.md (1a plan, 1c yard, 2 sizes, 3 views); Sol look-3 (hero) + look-4 (gogo's bed). EVERY colour is LK.M after LK.mood(threat).
// FLAT screen-space paintings, one per view. No people, no creature. Deterministic: hash seeds + t only.
//
// ============================== USAGE (same convention as TS) ==============================
// import * as TG from "./legend-tokoloshe-sets-gogo.mjs"; import * as LK from "./legend-tokoloshe-look.mjs";
// ONCE PER FRAME:  TG.resetIds();  r = TG.layers(name, opts) -> { back, front, light, A }   (calls LK.mood(opts.threat ?? default) itself)
//   in ONE <svg> with LK.defs():  r.back -> creature / people behind the iron -> r.front -> people / creature in front -> r.light (screen blend)
//   -> LK.grade() -> LK.vignette() -> LK.grain(seed).   TG.view(name, opts) = back + front + light as one string.   r.A = screen anchors (px).
// opts: state 'NIGHT'|'MOON'|'LAMP'|'DARK'|'RELIEF'|'YARD' (default per view)   threat (default LK.STATE[state]; HERO .8)   t 0..1 (flame sway, stone flight)
//   bricksOut gogo's bed 0|1|2 (GOGO, GOGO-LOW, GAP: foot corner low 3 deg / 6 deg, loose bricks on the floor)   wick 'low'|'up' (default by state)
//   shutter 'open'|'shut'|'slammed' (default per view)   crop [x0,y0,x1,y1] screen px (9:16 box zoomed to fill the frame)   wet true|false (creature drips on the floor)
//   window false (GOGO-LOW: hide it)   stone t 0..1 (YARD: draws the stone at TG.stoneArc(t); default none)   trail 0|1 (YARD: faint dotted arc)
// VIEWS  name -> default state; shots; scale; the A anchors
//   HERO     MOON .8   17   Sol look-3: lamp + crate cropped at the LEFT edge (x 0-190), window centre (236-725 x 329-671, open, brick on the sill), gogo's bed head right (x 740-1080),
//                      puddle y 1370-1625. The creature (1056 px = 55 %) stands y ~440-1500, x 0-1080, front claws near y 1450-1560.  A.creature [0,440,1080,1500], A.lampFlame, A.window, A.puddle
//   GAP      MOON      19, 29   one-point view from the S end of the gap (camera h 1.0 m, f 900, plan y 265): her bed left, gogo's right (both inner faces), the open window far centre
//                      (opening 60 u = 204 px at x 540, sill y 883). Floor seam y 1240. opts.bricksOut lowers gogo's far (foot) end. A.window, A.floorSeam, A.mat, A.px(X u, h u, planY u) -> [x, y]
//   GOGO     DARK      25, 27, 31   Sol look-4 side view, k 4.4: foot LEFT (foot leg x 30), head RIGHT (head leg x 888), mattress top y 1158, floor y 1580, window upper LEFT (centre x 230, sill 790),
//                      crate + lamp RIGHT (crate x 1010), plate + cobs on the wall. back = springs, mattress, pillow, bricks; front = blanket, rails, posts. gogo lies between back and front, the
//                      creature on top of front (it lies ON the blanket). A.top 1158, A.hem, A.pillow [x0,x1], A.dropPx (46 / 92 px), crop for 27 ([x0,y0,x1,y1] -> k 6-8)
//   GOGO-LOW DARK      20, 21, 22, 24   floor level in the gap looking up at gogo's bed side, k 7: foot leg x 170, floor y 1800, mattress top y 1128, headroom y 0-1100 for the girl + gogo,
//                      loose bricks on the floor. bed whole in back (front = ""): the creature stands in front of it. Window partly upper left (opts.window false hides it)
//   GOGO-X   DARK      23, 25 insert, 26   macro: gogo's blanket field (k 20) across the lower 30 %, wall + open window behind (x 540, sill 1000, k 7), lamp glow at the right edge. back only, front = ""
//   WINDOW   MOON      6b, 30a   from inside, k 8, centre x 540, sill y 1000, floor y 1840. opts.shutter 'shut' (thin moon bars) | 'open' (leaves swung in, brick wedge on the sill, moon pours) | 'slammed' (shut, crack
//                      of moon, dust, the brick on the floor). A.sill, A.opening [x0,y0,x1,y1], A.leafOpen
//   YARD     YARD .3   28   outside, camera low: hut wall left with the one warm lit window (opening x 55-245, y 900-1090, one leaf open, brick on the sill), moon (760,400 r 47) high right with 3 cloud cuts,
//                      horizon y 1190 (trees + bush), river strip y 1190-1245 with 8 glints, 130 reed blades right, swept earth, stone footpath, washing line with indigo dot cloth, tin bath on the wall, aloe.
//                      No splash. TG.stoneArc(t) -> { x, y, r } (px, t 0..1) from the sill (240,990) over the yard to the reeds (850,1215).
import * as LK from "./legend-tokoloshe-look.mjs";
import * as TS from "./legend-tokoloshe-sets.mjs";
import { W, H, n, lerp, hash, mix } from "./legend-tokoloshe-look.mjs";
const MOON_AMB = 0.10;
const M = LK.M, { PR, bedSide, plaster, thatch, band, earth, underDark, moonPoly, puddle } = TS;
let UID = 0;
export const resetIds = () => { UID = 0; TS.resetIds(); };
const uid = (p) => `tg${p}${UID++}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const cut = (pts, seed, amp = 3, per = 70) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.max(-80, Math.min(...xs)), Math.max(-80, Math.min(...ys)), Math.min(W + 80, Math.max(...xs)), Math.min(H + 80, Math.max(...ys))]; };
const line = (pts, col, w, a = 1) => `<path d="${D(pts, false)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`;
const dot = (x, y, r, col, a = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${col}" opacity="${a}"/>`;
const clipG = (d, inner) => { const id = uid("g"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const lite = (a, b, t) => mix(a, b, t);
const ell = (cx, cy, rx, ry, seed = 1, N = 16, amp = 0.05) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
// a painted flat form: hand-cut edge, fill, one tone patch inside, ink
function shp(pts, fill, tone, seed, o = {}) {
  const q = o.raw ? pts : cut(pts, seed, o.amp ?? 3, o.per ?? 70), d = D(q);
  let s = `<path d="${d}" fill="${fill}"/>`;
  s += clipG(d, (tone && o.np !== 0 ? LK.patches(bbox(q), [tone, fill], seed + 3, o.np ?? 2, o.pa ?? 0.5) : "") + (o.in ?? ""));
  return s + (o.ink === 0 ? "" : LK.ink(d, o.ink ?? 3, seed, 0.25, M.ink));
}
const zoom = (s, crop) => crop ? `<g transform="scale(${n(W / (crop[2] - crop[0]))}) translate(${n(-crop[0])} ${n(-crop[1])})">${s}</g>` : s;
const POOLA = { NIGHT: 0.26, MOON: 0.26, LAMP: 0.34, DARK: 0.3, RELIEF: 0.38, YARD: 0 };
const pa = (st, o) => o.pool ?? POOLA[st] ?? 0.26;
const flatQuad = (a, b, c, d, col, al, seed) => moonPoly([a, b, c, d], al, seed);
const earthLit = (box, seed, o = {}) => earth(box, seed, o);
// the wall of a gogo view: plaster + wall rings under a thatch + band
function roomWall(thatchBot, bandBox, wallBot, seed, o = {}) {
  let s = plaster([0, thatchBot - 10, W, wallBot], seed, { n: o.n ?? 44, cracks: o.cracks ?? [[1020, 800, 120]] });
  s += thatch([-20, -20, W + 20, thatchBot], seed + 3, { ragged: 9, rings: o.rings ?? [Math.round(thatchBot * 0.25), Math.round(thatchBot * 0.6)], poles: o.poles ?? [[120, 0, 60, thatchBot], [560, 0, 540, thatchBot], [W + 20, 0, W - 60, thatchBot]] });
  s += `<rect x="0" y="${thatchBot}" width="${W}" height="10" fill="${M.ink}"/>` + band(bandBox, seed + 5);
  return s;
}
// gogo's blanket (indigo, ochre dashed diamonds, ochre dot rows) as a flat polygon [px] with ink; tassels optional
function blanketBox(poly, k, seed, o = {}) {
  const bb = bbox(poly), d = D(poly); let s = LK.patches(bb, [M.blanketOT, M.blanketO], seed, 3, 0.55);
  const nd = Math.max(3, Math.round((bb[2] - bb[0]) / (9 * k))), y0 = bb[1] + (bb[3] - bb[1]) * (o.rowAt ?? 0.4), du = 4.5 * k, dv = 4.1 * k;
  for (let i = 0; i < nd; i++) { const cx = bb[0] + (i + 0.5) * (bb[2] - bb[0]) / nd; s += `<path d="${D([[cx - du, y0], [cx, y0 - dv], [cx + du, y0], [cx, y0 + dv]])}" fill="none" stroke="${M.blanketOGold}" stroke-width="${n(Math.max(1.8, 0.4 * k))}" stroke-dasharray="${n(Math.max(1.5, 0.4 * k))} ${n(Math.max(3, 1.2 * k))}" stroke-linecap="round"/>`; }
  for (const f of [0.12, 0.93]) for (let x = bb[0]; x < bb[2]; x += Math.max(6, 1.4 * k)) s += dot(x, bb[1] + (bb[3] - bb[1]) * f, Math.max(1.6, 0.3 * k), M.blanketOGold, 0.9);
  let r = `<path d="${d}" fill="${M.blanketO}"/>` + clipG(d, s) + LK.ink(d, 3, seed, 0.25);
  if (o.tassels) for (let i = 0; i < o.tassels; i++) { const x = lerp(bb[0] + 6, bb[2] - 6, (i + 0.5) / o.tassels), y = o.tasselY(x); r += `<path d="${D(rect(x - 3, y - 2, x + 3, y + 47))}" fill="${M.blanketOTassel}"/>`; }
  return r;
}
const brickEnd = (x, y, wpx, hpx, seed) => shp(rect(x - wpx / 2, y - hpx, x + wpx / 2, y), M.brick, M.brickT, seed, { raw: true, ink: 2.5, np: 1 });
const sheetPuddles = (list, seed) => list.map(([x, y, rx, ry], i) => puddle(x, y, rx, ry, seed + i * 4)).join("");
const lampBlobs = (x, y, sc, a, seed, sq = 1) => LK.lightBlobs(x, y, [380 * sc, 250 * sc, 140 * sc], M.lampPool, [a * 0.4, a * 0.35, a * 0.3], seed, sq);

const VIEWS = {};
// ---------------------------------------------------------------- HERO (Sol look-3)
VIEWS.HERO = (o) => {
  const st = o.state, t = o.t ?? 0; let back = "", light = "";
  back += plaster([0, 250, W, 1070], 301, { n: 46, cracks: [[70, 380, 130], [1000, 500, 110]] });
  back += thatch([-20, -20, W + 20, 268], 303, { ragged: 9, rings: [70, 170], poles: [[60, 0, 40, 268], [520, 0, 505, 268], [W - 10, 0, W - 110, 268]] });
  back += `<rect x="0" y="268" width="${W}" height="10" fill="${M.ink}"/>` + band([0, 735, W, 790], 305);
  back += `<circle cx="1" cy="779" r="300" fill="${M.wallWarm}" opacity=".5"/><circle cx="1" cy="779" r="215" fill="${M.wallWarm}" opacity=".3"/>`;      // the lamp's hard halo on the plaster
  back += earth([0, 1060, W, H], 311, { arcs: 11, seams: 5 });
  back += `<path d="${D(cut([[-10, 1056], [W + 10, 1052], [W + 10, 1072], [-10, 1076]], 5, 2, 120))}" fill="${M.underBedT}" opacity=".6"/>`;
  back += PR.window(480, 665, 5.6, { open: 1, seed: 33 });
  back += `<path d="${D([[0, 1330], [260, 1385], [430, 1640], [210, 1920], [0, 1920]])}" fill="${M.wallWarm}" opacity=".42"/>`;           // flat amber floor light on the left
  back += PR.crate(20, 1130, 7.5, { lamp: o.wick === "low" ? "low" : "up", t, close: false });
  // gogo's bed head, far right: blanket + tassels, post, two brick courses, rail
  const bed = [[742, 640], [900, 585], [1100, 548], [1100, 800], [752, 800]];
  back += shp([[858, 800], [926, 800], [926, 1002], [858, 1002]], M.ironO, M.ironOT, 313, { raw: true, ink: 3 });
  back += shp(rect(926, 925, 1100, 960), M.ironO, M.ironOT, 314, { raw: true, ink: 3 });
  back += PR.brick(917, 1080, 7.7, { pose: "edge", moon: 0.5, seed: 31 }) + PR.brick(917, 1080 - 10.5 * 7.7, 7.7, { pose: "edge", moon: 0.5, seed: 33 });
  back += blanketBox(bed, 5.6, 317, { rowAt: 0.38, tassels: 12, tasselY: (x) => 806 + (x - 752) * 0.0 });
  back += `<path d="${D([[742, 640], [900, 585], [1100, 548], [1100, 574], [900, 612], [746, 668]])}" fill="${M.blanketOT}" opacity=".7"/>`;
  back += puddle(560, 1500, 520, 118, 321) + puddle(240, 1700, 170, 30, 325) + puddle(870, 1640, 190, 36, 329);
  light += lampBlobs(1, 779, 1.1, pa(st, o) + 0.16, 331, 1.2) + lampBlobs(120, 1420, 0.9, 0.18, 332, 0.8);
  light += moonPoly([[540, 468], [615, 438], [950, 815], [405, 1110]], 0.42, 335) + moonPoly([[624, 1050], [1080, 1270], [1080, 1767], [287, 1519]], 0.5, 337);
  return { back, front: "", light, A: { creature: [0, 440, 1080, 1500], lampFlame: [39, 360], window: [236, 329, 725, 671], puddle: [40, 1370, 1080, 1625], bedHead: [742, 548, 1100, 1080] } };
};
// ---------------------------------------------------------------- GAP (one-point from the S end of the gap)
const GP = { f: 900, hor: 900, cx: 540, cam: 100, cy: 265 };
export const gapPx = (X, h, Y) => { const Z = GP.cy - Y; return [GP.cx + GP.f * X / Z, GP.hor + GP.f * (GP.cam - h) / Z]; };
VIEWS.GAP = (o) => {
  const st = o.state, out = o.bricksOut ?? 0, P = gapPx, drop = out * 10.5, shut = (o.shutter ?? "open") === "shut"; let back = "", light = "";
  const seam = P(0, 0, 0)[1];
  back += plaster([0, 0, W, seam + 20], 401, { n: 40, cracks: [[110, 800, 110], [980, 760, 90]] });
  back += thatch([-20, -20, W + 20, P(0, 175, 0)[1]], 403, { ragged: 8, rings: [150, 440], poles: [[200, 0, 330, 640], [540, 0, 540, 640], [880, 0, 750, 640]] });
  const by0 = P(0, 170, 0)[1], by1 = P(0, 150, 0)[1];
  back += band([0, by0, W, by1], 405);
  back += earth([0, seam, W, H], 407, { arcs: 10, seams: 5 });
  back += `<path d="${D(cut([[-10, seam - 6], [W + 10, seam - 8], [W + 10, seam + 8], [-10, seam + 10]], 5, 2, 120))}" fill="${M.underBedT}" opacity=".6"/>`;
  back += PR.window(P(0, 0, 0)[0], P(0, 105, 0)[1], GP.f / GP.cy, { open: shut ? 0 : 1, seed: 33 });
  back += PR.mat(0, 0, 1, { quad: [P(-42.5, 0, 98), P(42.5, 0, 98), P(42.5, 0, 224), P(-42.5, 0, 224)], seed: 17 });
  // one bed: s = -1 her bed (left), +1 gogo's (right). inner face at X = s * 52, outer at s * 142. plan y 95 (far end) .. 224 (clipped near)
  const bedG = (s, who) => {
    const G = who === "girl", top = G ? 84 : 96, mt = G ? 14 : 20, hem = G ? 76 : 88, railTop = top - mt - 4, endR = G ? 124 : 115, tilt = (y) => G ? -(o.girlOut ? 10.5 : 0) * (y - 95) / 190 : -drop * (290 - y) / 195;
    const ys = [224, 190, 150, 120, 95], P2 = (X, h, y) => P(X, h + tilt(y), y), strip = (X, h0, h1) => ys.map((y) => P2(X, h1, y)).concat(ys.slice().reverse().map((y) => P2(X, h0, y)));
    const C = G ? [M.ironG, M.ironGT] : [M.ironO, M.ironOT], X0 = s * 52, X1 = s * 142, drops = G ? 0 : out; let r = "";
    r += shp(strip(X0, 7, railTop - 7), M.underBed, M.underBedT, 410 + s, { raw: true, ink: 0, np: 1 });                                           // the dark under the bed
    // far end frame at y 95: posts on bricks, a top rail, bars
    const E = (X, h) => P2(X, h, 95), kz = GP.f / (GP.cy - 95), px = (u) => u * kz;
    for (const X of [X0, X1]) { const base = E(X, 0); for (let c = 0; c < 2 - drops; c++) r += brickEnd(base[0], base[1] - c * px(10.5), px(7.5 + 2), px(10.5), 420 + c + s * 3);
      const bs = E(X, 21 - drops * 10.5); r += shp(rect(bs[0] - px(2.5), E(X, endR)[1], bs[0] + px(2.5), bs[1]), C[0], C[1], 424 + s, { raw: true, ink: 3, np: 1 }) + dot(bs[0], E(X, endR)[1], px(3.4), M.ironOFinial, 1); }
    const ra = E(X0, endR - 6), rb = E(X1, endR - 6); r += shp(rect(Math.min(ra[0], rb[0]), ra[1], Math.max(ra[0], rb[0]), ra[1] + px(5)), C[0], C[1], 426, { raw: true, ink: 3, np: 1 });
    for (let i = 1; i < 6; i++) { const bx = lerp(ra[0], rb[0], i / 6); r += line([[bx, ra[1] + px(5)], [bx, E(X0, 26)[1]]], C[1], Math.max(2, px(0.9)), 0.9); }
    // top surface of the blanket (receding), pillow, side face
    const sf = (X, h, y) => P2(X, h, y), tp = [sf(X0, top + 6, 224), sf(X0, top + 6, 95), sf(X1, top + 6, 95), sf(X1, top + 6, 224)];
    r += shp(tp, G ? M.blanketG : M.blanketO, G ? M.blanketGT : M.blanketOT, 430 + s, { raw: true, ink: 3, in: G ? "" : LK.patches(bbox(tp), [M.blanketOGold], 433, 1, 0.14) });
    const pl = [sf(X0 + s * 15, top + 8, 120), sf(X0 + s * 15, top + 8, 96), sf(X1 - s * 15, top + 8, 96), sf(X1 - s * 15, top + 8, 120)];
    r += shp(pl, G ? M.mattress : M.pillowO, G ? M.mattressT : M.pillowOT, 434 + s, { raw: true, ink: 3, np: 1 });
    r += shp(strip(X0, top - mt, top), M.mattress, M.mattressT, 436 + s, { raw: true, ink: 2.5, np: 1 });
    const face = strip(X0, hem, top + 5.5), fb = bbox(face);
    r += `<path d="${D(face)}" fill="${G ? M.blanketG : M.blanketO}"/>` + clipG(D(face), (G ? LK.patches(fb, [M.blanketGT, M.blanketGGold], 440, 3, 0.45) : LK.patches(fb, [M.blanketOT, M.blanketOGold], 441, 3, 0.4)) +
      [0.2, 0.55, 0.85].map((f) => line(ys.map((y) => P2(X0, lerp(hem, top + 5, f), y)), G ? M.blanketGGold : M.blanketOGold, 3, 0.85)).join("")) + LK.ink(D(face), 3, 445 + s, 0.25);
    r += shp(strip(X0, railTop - 7, railTop), C[0], C[1], 448 + s, { raw: true, ink: 3, np: 1 });
    return r;
  };
  back += bedG(-1, "girl") + bedG(1, "gogo");
  light += lampBlobs(-60, 1560, 1.1, pa(st, o), 451, 0.9);
  const mp = [[430, seam], [650, seam], [880, H], [200, H]];
  light += shut ? moonPoly([[470, seam], [492, seam], [580, H], [520, H]], 0.4, 455) + moonPoly([[600, seam], [622, seam], [760, H], [690, H]], 0.4, 457) : moonPoly(mp, o.slotA ?? (st === "LAMP" ? 0.35 : 0.5), 459);
  const wp = P(0, 105, 0);
  return { back, front: "", light, A: { window: [wp[0] - 102, wp[1] - 204, wp[0] + 102, wp[1]], floorSeam: seam, mat: [P(-42.5, 0, 98), P(42.5, 0, 224)], px: gapPx } };
};
// ---------------------------------------------------------------- GOGO (Sol look-4 side view)
VIEWS.GOGO = (o) => {
  const k = 4.4, fy = 1580, X0 = 30, st = o.state, t = o.t ?? 0, out = o.bricksOut ?? 0, wick = o.wick ?? (st === "RELIEF" || st === "LAMP" ? "up" : "low"); let back = "", light = "";
  back += roomWall(330, [0, 345, W, 430], 1430, 501, { cracks: [[1030, 640, 120], [40, 1000, 100]] });
  back += `<circle cx="1000" cy="1130" r="480" fill="${M.wallWarm}" opacity="0.6"/><circle cx="1000" cy="1130" r="294" fill="${M.wallWarm}" opacity="0.3"/>`;
  back += PR.plate(1011, 524, k, {}) + PR.cobs(764, 475, k, {});
  back += PR.window(230, 790, 5.2, { open: 1, seed: 33 });
  back += earth([0, 1430, W, H], 507, { arcs: 11, seams: 4 });
  back += `<path d="${D(cut([[-10, 1426], [W + 10, 1422], [W + 10, 1442], [-10, 1446]], 5, 2, 120))}" fill="${M.underBedT}" opacity=".6"/>`;
  back += `<path d="${D([[330, 1450], [1080, 1450], [1080, 1640], [560, 1640]])}" fill="${lite(M.earth, M.moon, 0.35)}" opacity=".55"/>`;
  back += PR.mat(0, 0, 1, { quad: [[0, 1900], [880, 1660], [1250, 1760], [400, 2120]], seed: 17 });
  if (o.wet !== false) back += sheetPuddles([[70, 1640, 70, 13], [330, 1700, 120, 18], [150, 1790, 90, 14]], 511);
  const bed = bedSide({ who: "gogo", x: X0, fy, k, legs: [0, 195], bricksOut: out, blanket: "flat", blanketU: [-4, 162], moon: 0.6, seed: 9, looseAt: 40 });
  back += bed.back;
  if (out) back += [0, 1, 2, 3, 4].map((i) => line([[X0 + (36 + i * 9) * k - 10, fy + 14 + i * 3], [X0 + (36 + i * 9) * k + 10 + hash(i + 77) * 26, fy + 16 + i * 3]], M.ink, 2, 0.6)).join("");   // scrape marks
  back += PR.crate(1010, fy + 2, k, { lamp: wick, t, close: false });
  const lampA = pa(st, o) + (wick === "up" ? 0.1 : 0.14);
  light += lampBlobs(1020, fy - 340, 1.15, lampA, 521, 1.35) + lampBlobs(520, 1650, 1.0, 0.12, 523, 0.5);
  light += moonPoly([[120, 790], [400, 790], [613, 1120], [337, 1058]], st === "RELIEF" ? 0.3 : 0.45, 525);
  const X = (u) => X0 + u * k;
  return { back, front: bed.front, light, A: { top: bed.A.top, hem: bed.A.hem, railTop: bed.A.railTop, floor: fy, footX: X0, headX: X(195), pillow: [X(157), X(191)], dropPx: bed.A.dropPx, window: [230, 790], crate: [1010, fy], k } };
};
// ---------------------------------------------------------------- GOGO-LOW (floor level, looking up at gogo's bed side)
VIEWS.GOGO_LOW = (o) => {
  const k = 7, fy = 1800, X0 = 170, st = o.state, out = o.bricksOut ?? 0; let back = "", light = "";
  back += roomWall(230, [0, 242, W, 330], 1700, 601, { n: 40, rings: [60, 150], poles: [[150, 0, 90, 230], [610, 0, 590, 230], [W, 0, W - 90, 230]] });
  back += `<circle cx="1250" cy="1100" r="640" fill="${M.wallWarm}" opacity="0.7"/><circle cx="1250" cy="1100" r="364" fill="${M.wallWarm}" opacity="0.27"/>`;
  if (o.window !== false) back += PR.window(60, 560, 5, { open: 1, seed: 33 });
  back += PR.cobs(850, 360, 5, {});
  back += earth([0, 1690, W, H], 607, { arcs: 8, seams: 4 });
  back += `<path d="${D(cut([[-10, 1686], [W + 10, 1682], [W + 10, 1700], [-10, 1704]], 5, 2, 120))}" fill="${M.underBedT}" opacity=".6"/>`;
  if (o.wet !== false) back += sheetPuddles([[300, 1880, 160, 20], [760, 1862, 110, 16]], 611);
  const bed = bedSide({ who: "gogo", x: X0, fy, k, legs: [0, 195], bricksOut: out, blanket: "flat", blanketU: [-4, 200], pillow: null, moon: 0.6, seed: 9, looseAt: 50, mattTo: 1500 });
  back += bed.back + bed.front;
  if (out) back += [0, 1, 2, 3, 4].map((i) => line([[X0 + (46 + i * 12) * k - 14, fy + 20 + i * 4], [X0 + (46 + i * 12) * k + 12 + hash(i + 77) * 34, fy + 22 + i * 4]], M.ink, 2.5, 0.6)).join("");
  light += lampBlobs(1180, 1250, 1.3, pa(st, o) + 0.14, 621, 1.1) + lampBlobs(300, 1500, 1.0, 0.12, 623, 0.8) + moonPoly([[60, 560], [320, 560], [560, 1120], [230, 1090]], 0.42, 625);
  return { back, front: "", light, A: { top: bed.A.top, hem: bed.A.hem, floor: fy, footX: X0, dropPx: bed.A.dropPx, k, head: [0, 0, W, bed.A.top] } };
};
// ---------------------------------------------------------------- GOGO-X (macro)
VIEWS.GOGO_X = (o) => {
  const st = o.state, wy = o.windowY ?? 1000; let back = "", light = "";
  back += plaster([0, 0, W, H], 701, { n: 50, cracks: [[960, 300, 110]] });
  back += band([0, 250, W, 330], 703);
  back += PR.window(o.windowX ?? 540, wy, 7, { open: 1, seed: 33 });
  back += `<circle cx="1150" cy="1150" r="700" fill="${M.wallWarm}" opacity="0.65"/><circle cx="1150" cy="1150" r="364" fill="${M.wallWarm}" opacity="0.22"/>`;
  back += `<circle cx="1180" cy="1300" r="420" fill="${M.wallWarm}" opacity="${st === "RELIEF" ? 0.4 : 0.3}"/>`;
  const field = [[-20, 1400], [380, 1372], [W + 20, 1340], [W + 20, H + 20], [-20, H + 20]];
  back += blanketBox(field, 20, 707, { rowAt: 0.3, tassels: 0, tasselY: () => 0 });
  back += `<path d="${D(cut([[-20, 1392], [380, 1364], [W + 20, 1332], [W + 20, 1380], [-20, 1428]], 9, 3, 90))}" fill="${M.blanketOT}" opacity=".55"/>`;
  light += lampBlobs(1190, 1250, 1.3, pa(st, o) + 0.16, 711, 1.1) + lampBlobs(300, 600, 1.0, 0.1, 713, 0.8) + moonPoly([[300, wy], [790, wy], [1000, 1350], [160, 1350]], 0.42, 715);
  return { back, front: "", light, A: { blanketTop: 1340, window: [(o.windowX ?? 540) - 210, wy - 420, (o.windowX ?? 540) + 210, wy], k: 25 } };
};
// ---------------------------------------------------------------- WINDOW (from inside, k 8)
VIEWS.WINDOW = (o) => {
  const k = 8, sx = 540, sy = 1000, mode = o.shutter ?? "shut", st = o.state; let back = "", light = ""; const floor = sy + 105 * k;
  back += plaster([0, 300, W, floor + 10], 801, { n: 44, cracks: [[90, 1250, 150], [990, 1300, 120]] });
  back += `<rect x="0" y="${sy - 70 * k - 64}" width="${W}" height="64" fill="${M.underBed}"/>`;                                                  // the 8 u eave gap
  back += thatch([-20, -20, W + 20, sy - 70 * k - 64], 803, { ragged: 8, rings: [90, 250], poles: [[100, 0, 60, 310], [W - 100, 0, W - 60, 310]] });
  back += band([0, sy - 65 * k, W, sy - 45 * k], 805);
  back += earth([0, floor, W, H], 807, { arcs: 5, seams: 2, np: 3 });
  back += `<path d="${D(cut([[-10, floor - 4], [W + 10, floor - 6], [W + 10, floor + 8], [-10, floor + 10]], 5, 2, 120))}" fill="${M.underBedT}" opacity=".6"/>`;
  back += PR.window(sx, sy, k, { open: mode === "open" ? 1 : 0, seed: 33, brick: mode === "open" });
  if (mode === "slammed") {
    back += PR.brick(300, floor - 2, 8, { pose: "flat", moon: 0.3, seed: 45 });
    for (let i = 0; i < 9; i++) back += `<ellipse cx="${n(sx + jit(850 + i, 300))}" cy="${n(sy + 40 + hash(860 + i) * 200)}" rx="${n(8 + 10 * hash(870 + i))}" ry="${n(3 + 3 * hash(880 + i))}" fill="${M.wallMoon}" opacity=".5"/>`;     // dust off the wall
    back += line([[sx, sy - 60 * k + 6], [sx + 3, sy - 30 * k], [sx - 2, sy - 6]], M.moonCut, 3, 0.9);                                                   // the hairline crack of moon where the leaves meet
  }
  light += lampBlobs(-80, 1500, 1.1, pa(st, o), 811, 0.9);
  if (mode === "open") light += moonPoly([[sx - 240, sy - 40], [sx + 240, sy - 40], [W + 20, floor + 30], [-20, floor + 30]], o.slotA ?? 0.5, 815) + moonPoly([[sx - 240, sy - 480], [sx + 240, sy - 480], [sx + 200, sy - 80], [sx - 200, sy - 80]], 0.18, 817);
  else light += moonPoly([[sx - 70, sy + 2], [sx - 40, sy + 2], [sx - 250, floor], [sx - 350, floor]], 0.32, 819) + moonPoly([[sx + 60, sy + 2], [sx + 90, sy + 2], [sx + 20, floor], [sx - 80, floor]], 0.32, 821);
  return { back, front: "", light, A: { sill: [sx, sy], opening: [sx - 30 * k, sy - 60 * k, sx + 30 * k, sy], leafOpen: mode === "open", floor, k } };
};
// ---------------------------------------------------------------- YARD
const ARC = { x0: 240, y0: 990, x1: 850, y1: 1215, peak: 520 };
export const stoneArc = (t) => ({ x: lerp(ARC.x0, ARC.x1, t), y: lerp(ARC.y0, ARC.y1, t) - ARC.peak * 4 * t * (1 - t), r: lerp(18, 9, t) });
function thatchOut(box, seed, rag = 10) {
  const [x0, y0, x1, y1] = box, bot = []; for (let x = x1; x >= x0 - 1; x -= 36) bot.push([x, y1 + jit(seed + x * 0.1, rag) + (Math.floor(x / 36) % 2 ? 6 : -4)]);
  const d = D([[x0, y0], [x1, y0], ...bot]); let s = LK.patches(box, [M.thatchOutT, M.thatchOut], seed, 5, 0.5);
  for (let i = 0; i < Math.round((x1 - x0) * (y1 - y0) / 480); i++) { const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 3 + 1)), L = 36 + 50 * hash(seed + i * 3 + 2), a = Math.PI / 2 + jit(seed + i * 5, 0.3);
    s += `<path d="M${n(x)},${n(y)} l${n(L * Math.cos(a))},${n(L * Math.sin(a))}" stroke="${i % 2 ? M.thatchOutT : lite(M.thatchOut, M.wallMoon, 0.3)}" stroke-width="${n(3 + 3 * hash(seed + i))}" stroke-linecap="round" opacity=".75"/>`; }
  return `<path d="${d}" fill="${M.thatchOut}"/>` + clipG(d, s) + LK.ink(D(bot, false), 3, seed, 0.3);
}
VIEWS.YARD = (o) => {
  const st = o.state, hz = 1190; let back = "", light = "";
  back += `<linearGradient id="tgsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.sky}"/><stop offset="1" stop-color="${M.skyT}"/></linearGradient><rect width="${W}" height="${hz + 60}" fill="url(#tgsky)"/>`;
  back += LK.patches([0, 0, W, hz], [M.cloud, M.skyT], 901, 4, 0.5);
  const mx = 760, my = 400;
  back += `<path d="${LK.smoothPath(ell(mx, my, 47, 47, 903, 18, 0.015), true, 0.5)}" fill="${M.moonDisc}"/><path d="${LK.smoothPath(ell(mx + 10, my + 8, 31, 30, 904, 14, 0.02), true, 0.5)}" fill="${M.moonDiscT}" opacity=".6"/>`;
  for (const [cx, cy, w, h] of [[mx - 15, my - 8, 130, 12], [mx + 30, my + 22, 120, 10], [mx - 60, my + 44, 160, 11]]) back += `<path d="${D(cut(rect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), 905 + cx, 3, 40))}" fill="${M.cloud}"/>`;
  // trees + bush silhouettes on the horizon, river strip, reed bed
  let tr = [[-20, hz]]; for (let x = -20; x <= W + 20; x += 60) tr.push([x, hz - 70 - 80 * hash(910 + x) - (x > 300 && x < 520 ? 60 : 0)]); tr.push([W + 20, hz]);
  back += `<path d="${D(cut(tr, 911, 14, 50))}" fill="${M.farTrees}"/>`;
  back += `<path d="${D(cut([[380, hz], [430, hz - 40], [520, hz - 62], [610, hz - 38], [680, hz]], 913, 6, 50))}" fill="${M.bush}"/>`;
  back += `<rect x="0" y="${hz - 4}" width="${W}" height="64" fill="${M.river}"/>` + LK.patches([0, hz, W, hz + 56], [M.riverT], 915, 3, 0.5);
  for (let i = 0; i < 8; i++) { const gx = 120 + i * 112 + jit(920 + i, 30), gy = hz + 8 + hash(930 + i) * 38; back += line([[gx, gy], [gx + 28 + 20 * hash(940 + i), gy]], M.moonCut, 3, 0.85); }
  back += earth([0, hz + 54, W, H], 951, { arcs: 14, seams: 3, np: 5 }) + LK.patches([0, hz + 54, W, H], [lite(M.earth, M.moon, 0.42)], 953, 4, 0.45);
  // swept broom arcs (moonlit) + the footpath from the window to the reeds
  for (let i = 0; i < 9; i++) { const bx = 60 + hash(960 + i) * 900, by = 1500 + hash(970 + i) * 380; back += `<path d="M${n(bx)},${n(by)} q70,-26 150,${n(jit(980 + i, 10))}" fill="none" stroke="${lite(M.earth, M.moon, 0.6)}" stroke-width="6" stroke-linecap="round" opacity=".35"/>`; }
  back += `<path d="${D(cut([[560, hz + 54], [640, hz + 54], [720, 1500], [520, 1700], [330, 1920], [60, 1920], [260, 1700], [430, 1450]], 955, 5, 90))}" fill="${lite(M.earth, M.moon, 0.28)}" opacity=".7"/>`;
  let rd = ""; for (let i = 0; i < 130; i++) { const x = lerp(560, W + 30, hash(990 + i * 1.7)), hh = 130 + 170 * hash(1000 + i), w = 3 + 3 * hash(1010 + i), l = jit(1020 + i, 40), yb = hz + 56 + hash(1030 + i) * 24;
    rd += `<path d="M${n(x - w)},${n(yb)} Q${n(x + l * 0.4)},${n(yb - hh * 0.6)} ${n(x + l)},${n(yb - hh)} Q${n(x + l * 0.3 + w * 0.3)},${n(yb - hh * 0.5)} ${n(x + w)},${n(yb)}Z" fill="${i % 3 ? M.reedsNight : M.reedsNightT}"/>`; if (i % 3 === 0) rd += `<path d="M${n(x + l)},${n(yb - hh)} l${n(l * 0.05)},-14" stroke="${M.moonCut}" stroke-width="3" stroke-linecap="round"/>`; }
  back += rd;
  // the hut: curved moonlit plaster, eaves
  const wall = [[-10, 0], [430, 0], [452, 300], [436, 700], [388, 1100], [352, 1480], [-10, 1500]];
  back += clipG(D(wall), plaster([0, 0, 470, 1500], 961, { base: M.wallMoon, tone: lite(M.wallMoon, M.wall, 0.45), n: 26, np: 4, pa: 0.5 })) + LK.ink(D(wall, false), 3, 962, 0.3) + `<rect x="0" y="1480" width="400" height="14" fill="${M.underBedT}" opacity=".7"/>`;
  back += thatchOut([-20, -20, 500, 205], 965, 12);
  // the lit window: the one warm square
  const wx0 = 55, wy0 = 900, wx1 = 245, wy1 = 1090;
  back += `<circle cx="150" cy="995" r="190" fill="${M.wallWarm}" opacity=".22"/>`;
  back += shp(rect(wx0 - 12, wy0 - 12, wx1 + 12, wy1 + 14), M.wallMoon, M.wall, 967, { raw: true, ink: 3, np: 1 });
  back += `<path d="${D(rect(wx0, wy0, wx1, wy1))}" fill="${M.glassClose}"/><path d="${LK.smoothPath(ell(150, 1010, 70, 78, 969, 14, 0.05), true, 0.5)}" fill="${M.flameCore}" opacity=".7"/>` + LK.ink(D(rect(wx0, wy0, wx1, wy1)), 3, 971, 0.3);
  back += shp([[wx1 + 12, wy0 - 6], [wx1 + 72, wy0 - 28], [wx1 + 72, wy1 - 18], [wx1 + 12, wy1 + 2]], M.window, M.windowT, 973, { raw: true, ink: 3, np: 1 });  // one leaf swung out
  back += PR.brick(150, wy1 + 14, 4.2, { pose: "flat", moon: 0.3, seed: 975 });
  // love: tin bath on a nail, washing line + indigo dot cloth on a pole, aloe
  back += `<path d="${D(ell(330, 1250, 82, 70, 981, 18, 0.03))}" fill="${M.enamel}"/>` + clipG(D(ell(330, 1250, 82, 70, 981, 18, 0.03)), `<path d="${D(ell(352, 1272, 70, 56, 983, 14, 0.04))}" fill="${M.enamelT}"/>`) + LK.ink(D(ell(330, 1250, 82, 70, 981, 18, 0.03)), 3, 985, 0.3) + dot(330, 1186, 6, M.ink, 1);
  back += shp(rect(628, 830, 650, 1235), M.thatchOutT, M.bush, 987, { raw: true, ink: 3, np: 0 }) + `<path d="M440,866 Q540,914 639,848" fill="none" stroke="${M.ink}" stroke-width="3"/>`;
  const cloth = [[478, 893], [602, 890], [606, 1018], [474, 1022]]; let cd = ""; for (let i = 0; i < 18; i++) cd += dot(486 + (i % 4) * 36, 912 + Math.floor(i / 4) * 24 + (i % 2) * 8, 5, M.blanketOGold, 0.9);
  back += `<path d="${D(cloth)}" fill="${M.gogoDoek}"/>` + clipG(D(cloth), `<path d="${D([[476, 960], [610, 954], [610, 1030], [476, 1030]])}" fill="${M.gogoDoekT}"/>` + cd) + LK.ink(D(cloth), 3, 989, 0.3);
  for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3; back += `<path d="M500,1495 q${n(Math.sin(a) * 40)},${n(-50 - 30 * hash(990 + i))} ${n(Math.sin(a) * 80)},${n(-80 - 40 * hash(1000 + i))}" fill="none" stroke="${M.reedsNight}" stroke-width="11" stroke-linecap="round"/>`; }
  if (o.trail) for (let i = 0; i <= 24; i++) { const p = stoneArc(i / 24); back += dot(p.x, p.y, 3, M.moonCut, 0.35); }
  if (o.stone != null) { const p = stoneArc(o.stone); back += PR.stone(p.x, p.y + p.r * 0.8, 4.9 * p.r / 17, { state: "night", glint: 1, wet: 1 }); }
  light += LK.lightBlobs(mx, my, [420, 260, 120], M.moon, [0.16, 0.16, 0.16], 995, 1) + LK.lightBlobs(150, 600, [300, 180], M.moon, [0.14, 0.14], 996, 1.4) + LK.lightBlobs(150, 1000, [150, 90], M.lampPool, [0.12, 0.12], 997, 1.1);
  light += moonPoly([[560, hz + 56], [720, hz + 56], [820, 1500], [620, 1500]], 0.14, 999);
  return { back, front: "", light, A: { window: [wx0, wy0, wx1, wy1], sill: [150, 1104], moon: [mx, my, 47], horizon: hz, river: [0, hz, W, hz + 56], reeds: [560, 880, W, hz + 80], stoneArc: stoneArc } };
};
const DEFAULT_STATE = { HERO: "MOON", GAP: "MOON", GOGO: "DARK", GOGO_LOW: "DARK", GOGO_X: "DARK", WINDOW: "MOON", YARD: "YARD" };
const DEFAULT_THREAT = { HERO: 0.8 };
const key = (name) => String(name).replace(/-/g, "_");
export function layers(name, opts = {}) {
  const nm = key(name), f = VIEWS[nm]; if (!f) throw new Error("TG.layers: no view " + name);
  const state = opts.state ?? DEFAULT_STATE[nm] ?? "NIGHT", threat = opts.threat ?? DEFAULT_THREAT[nm] ?? LK.STATE[state] ?? 0.2;
  LK.mood(threat);
  const r = f({ ...opts, state, threat }), c = opts.crop;
  const amb = r.light.includes('class="mshaft"') ? `<rect width="${W}" height="${H}" fill="${M.moon}" opacity="${opts.ambient ?? (state === "DARK" ? MOON_AMB + 0.06 : MOON_AMB)}" style="mix-blend-mode:screen"/>` : "";   // the shafts are soft now: the room keeps its moon level as an even cold fill (behind the people when split)
  if (opts.split) { const sp = TS.splitMoon(r.light); return { back: zoom(r.back, c), front: zoom(r.front, c), moon: zoom(sp.moon + amb, c), light: zoom(sp.rest, c), A: r.A }; }
  return { back: zoom(r.back, c), front: zoom(r.front, c), light: zoom(r.light + amb, c), A: r.A };
}
export const view = (name, opts = {}) => { const r = layers(name, opts); return r.back + r.front + r.light; };
export const VIEW_NAMES = Object.keys(VIEWS).map((v) => v.replace(/_/g, "-"));
export const TG = { stoneArc, layers, view, VIEW_NAMES, resetIds, gapPx };

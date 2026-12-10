// The Hand of Glory: set core + the inn kitchen S1 views settle, settleSide, table (builder B1, 10 Dec 2026). DESIGN-SETS.md sections 0-3, 5-7.
// Folklore Lechuza look on folklore/look.mjs makeLook; no crime code. B2 (door, stairs, chair) and B3 (outdoors, silhouettes) import LK + props from here.
// ============================== USAGE ==============================
//   import { LK, STATE, SHOT_MOOD, moodFor, settle, settleSide, table, PROPS, LIGHT } from "./legend-glory-sets.mjs";
//   per frame:  resetIds(); LK.mood(moodFor("7").th);           (FIRST; one mood per frame)
//     const C = camBeats(t, [...]); const S = settle(LK-less: C, { t, fire: .85, hand: 1, handAt: [780, 700] });
//     svg = <defs>LK.defs()</defs> + S.back + S.mid + people/Hand + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed)
//   Every view returns { back, mid, front, light, A }; A = anchors in HOME-frame px at zoom 1 (use toScreen(C, A.x) / place(C, A.x, 1, k)).
// EXPORTS
//   LK  makeLook (name "glory"), palette per section 5. STATE { FIRE .3 HAND .7 BLAZE 1 DARK .7 LANTERN -.2 DAWN .3 FAR .8 }.
//   SHOT_MOOD { "1": { view, th, light, cam } ... "32" }  the section 6 table; moodFor(shot) -> { th, view, light, cam }.
//   resetIds()  per frame (folklore resetSetIds).
//   VIEWS (all take (C, o); C from cam()/camBeats(); o common keys below):
//     settle(C, o)      FRAME 0 view, s 17.6 px/cm (section 3).     o: t 0, fire .85, hand 0, handAt [780,700], sweep -, dark 0, blaze 0, embers 0, extra ""
//     settleSide(C, o)  s 8, fire mouth at the left edge.           same o
//     table(C, o)       s 10, looking east, high 3/4 down.          o + mug {fill 1, angle 0, spill 0}, jug {angle 0, spill 0}, window "moon"|"cut"|"dark", gloved 0|1 (grey placeholder), crack 0..1
//   LIGHT  state helpers (all return screen-space svg, screen blend; the sets draw only beyond the Hand's own blobs):
//     LIGHT.fire(C, at, f, o)  LIGHT.hand(C, at, o)  LIGHT.spread(C, kind, u)  LIGHT.blaze(C, at, u, o)  LIGHT.dark(C, wins, o)  LIGHT.shaft(C, pts, a)
//   PROPS (x, y, s, o) -> svg string in world px; (x, y) = base centre, s = px per cm:
//     mug  jug  loaf  bucket  bench  settleFront  settleSide_  casement  hearth  placeholder
// (full option lists and anchor names: see each function's header below)
import { makeLook, BASE_SRC, W, H, n, hash, lerp, clamp, mix, lightBlobs, patches, dabs, wob, smoothPath, ink } from "./folklore/look.mjs";
import { cam, camBeats, toScreen, place, fire, flat, layer, resetSetIds } from "./folklore/sets.mjs";
export { cam, camBeats, toScreen, place, fire };
export { W, H, n, hash, lerp, clamp, mix };

// ---------------- palette (section 5) ----------------
const SRC = {
  ...BASE_SRC,
  wall: ["s", "#86546A"], wallT: ["s", "#5A3656"], floor: ["s", "#4A3C5E"], floorT: ["s", "#30284A"],
  wood: ["s", "#8A5236"], woodT: ["s", "#5A3229"], settle: ["s", "#7A4430"], settleT: ["s", "#4E2A26"],
  stone: ["w", "#5A6290"], stoneT: ["w", "#3C4068"], pewter: ["c", "#A8AEC8"], jugBand: ["c", "#3E5AA8"], beer: ["s", "#9A6424"], bread: ["c", "#C8864A"],
  iron: ["d", "#2A2433"], copper: ["s", "#C0643A"], heath: ["w", "#5A3A6A"], heathL: ["w", "#8A4E86"], bloom: ["c", "#B860A0"], track: ["s", "#6A5A6E"],
  dawnSky: ["w", "#9A98C0"], dawnLow: ["c", "#E8B4A0"], mist: ["w", "#B8BCD8"], gibbet: ["d", "#2A2030"], cutout: ["d", "#15121f"],
  glory: ["e", "#e9d36a"], gloryRoot: ["e", "#5fb3c4"], gloryHalo: ["e", "#efe39a"], blaze: ["e", "#ffd98a"], blazeEdge: ["e", "#f2a93b"], milk: ["e", "#f4f2ec"],
  smoke: ["e", "#cfc8dc"], ember: ["e", "#d8443a"], lantern: ["e", "#f2a93b"], muzzle: ["e", "#FFF2CC"], muzzleHot: ["e", "#FFA040"], moonHalo: ["e", "#7E9AD8"],
};
export const STATE = { FIRE: 0.3, HAND: 0.7, BLAZE: 1, DARK: 0.7, LANTERN: -0.2, DAWN: 0.3, FAR: 0.8 };
export const LK = makeLook({ name: "glory", src: SRC, state: STATE, grade: { cold: "wallMoon", coldAmt: 0.3, warm: "wallWarm", warmAmt: 0.2 }, vig: 0.18 });
export const resetIds = () => resetSetIds();

// ---------------- section 6: one mood per shot ----------------
const S6 = [
  ["1", "settle", 0.45, "FIRE+HAND sweep", { z: 1, x: 470, y: 830 }], ["2", "settle", 0.55, "FIRE+HAND slide", { z: 3.2, x: 470, y: 830 }], ["3", "settle", 0.6, "HAND (backdrop)", { z: 2, x: 720, y: 560 }],
  ["4", "stairsDown", 0.7, "SPREAD stair", { z: 1 }], ["4b", "chair", 0.7, "SPREAD opening", { z: 1.6 }], ["5", "settle", 0.6, "HAND", { z: 2.2, x: 760, y: 640 }],
  ["6", "settle", 0.6, "HAND sputter", { z: 2.4, x: 780, y: 900 }], ["7", "settle", 0.8, "HAND", { z: 1.5, x: 650, y: 820 }], ["7b", "settle", 0.8, "HAND green face", { z: 2.6 }],
  ["8", "settleSide", 0.65, "FIRE+HAND", { z: 1 }], ["9", "settleSide", 0.8, "FIRE+HAND", { z: 2.2 }], ["10", "settle", 0.7, "HAND", { z: 2.4, y: "+120" }],
  ["11", "settle", 0.8, "HAND", { z: 2.2, x: 560, y: 780 }], ["12", "settle", 0.85, "HAND", { z: 2.0 }], ["13", "settle", 0.9, "HAND sole + FIRE flags", { z: 0.77, x: 560, y: 2280 }],
  ["14", "settle", 0.9, "HAND", { z: 3.0 }], ["15", "settleSide>table", 0.6, "HAND", { z: 1 }], ["16", "door>moor", 0.9, "DOOR spill + MOON", { z: 1 }],
  ["17", "settle", 0.7, "HAND", { z: 2.6 }], ["17b", "settleSide+door", 0.6, "DOOR, FIRE drops", { z: 1 }], ["18", "door", 0.7, "DOOR", { z: 1.6, x: 540, y: 986 }],
  ["19", "stairsSide", 0.75, "HAND shadow up the wall", { z: 1 }], ["20", "chair", 0.85, "SPREAD opening", { z: 1.7 }], ["20b", "stairsSide", 0.8, "SPREAD trapezoid", { z: 1.2 }],
  ["21", "stairsSide>table", 0.85, "HAND, FIRE .35", { z: 1 }], ["22", "table", 0.9, "HAND + steam", { z: 1.4 }], ["23", "table", 1.0, "BLAZE", { z: 1.85 }],
  ["24", "table", 1.0, "BLAZE", { z: 1 }], ["24b", "table", 1.0, "BLAZE decay", { z: 2.2 }], ["25", "table", 0.7, "DARK", { z: 1.4 }],
  ["26", "chair", 0.5, "DARK moon", { z: 1.7 }], ["26b", "chair", 0.5, "DARK moon", { z: 1 }], ["27", "innOutside", 0.6, "MUZZLE", { z: 1.2 }],
  ["28", "moor", -0.2, "LANTERN+MOON", { z: 1 }], ["29", "gibbet", 0.3, "DAWN", { z: 1 }], ["29b", "gibbet", 0.3, "DAWN", { z: 1.3 }], ["30", "arm", 0.6, "DAWN", { z: 1 }],
  ["31", "farmhouse", 0.8, "FAR", { z: 0.55 }], ["31b", "farmhouse", 1.0, "FAR window out", { z: 1.4 }], ["32", "none", 1.0, "FAR glows", { z: 1 }],
];
export const SHOT_MOOD = Object.fromEntries(S6.map(([id, view, th, light, cam]) => [id, { view, th, light, cam }]));
export const moodFor = (shot) => SHOT_MOOD[String(shot)];

// ---------------- small helpers (screen / world px; (x, y) of a prop = its base centre, s = px per cm, u right / v up in cm) ----------------
const M = LK.M;
const Q = (a) => `${n(a[0])},${n(a[1])}`;
const PD = (pts) => "M" + pts.map(Q).join("L") + "Z";
const cmP = (x, y, s) => (u, v) => [x + u * s, y - v * s];
const jit = (seed, a = 1) => (hash(seed) * 2 - 1) * a;
const ellPts = (cx, cy, rx, ry, N = 16, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: N }, (_, i) => { const a = lerp(a0, a1, i / N); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const pf = (pts, fill, tone, seed, o = {}) => flat(pts, fill, tone, seed, { ink: 4, wob: 1.4, per: 40, ...o });
const stroke = (d, col, w, a = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${n(a)}"` : ""}/>`;
const tilt = (svg, a, x, y) => (a ? `<g transform="rotate(${n(a)} ${n(x)} ${n(y)})">${svg}</g>` : svg);
const lighter = (c, a = 0.25) => mix(c, "#ffffff", a), darker = (c, a = 0.3) => mix(c, "#15121f", a);
// a cylinder / pail body: base centre (cx, yb) radius rb, top centre y yt radius rt, k = ellipse flattening
function cyl(cx, yb, rb, yt, rt, k, fill, tone, seed, o = {}) {
  const pts = [];
  for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6; pts.push([cx + rb * Math.cos(a), yb + rb * k * Math.sin(a)]); }
  for (let i = 0; i <= 6; i++) { const a = Math.PI * (1 - i / 6); pts.push([cx + rt * Math.cos(a), yt - rt * k * Math.sin(a)]); }
  return pf(pts, fill, tone, seed, { wob: 0, ...o });
}
// a puddle: flat blob on a surface
function puddle(x, y, rx, ry, fill, seed, hiCol) {
  const pts = ellPts(x, y, rx, ry, 14).map((p, i) => [p[0] + jit(seed + i, rx * 0.12), p[1] + jit(seed + i + 50, ry * 0.1)]);
  return pf(pts, fill, lighter(fill, 0.2), seed, { wob: 0, ink: 3 }) + stroke(`M${Q([x - rx * 0.5, y - ry * 0.25])}Q${Q([x, y - ry * 0.55])} ${Q([x + rx * 0.4, y - ry * 0.2])}`, hiCol ?? lighter(fill, 0.55), Math.max(3, ry * 0.18), 0.8);
}

// ---------------- light helpers (section 5; every call returns screen-space svg in screen blend; put the result in `light`, never inside a layer()) ----------------
// radii are world px at zoom 1 (multiplied by C.z here); `at` = a world point (home-frame px).
const blobs = (C, at, radii, col, alphas, seed, sq = 1, a = 1) => lightBlobs(...toScreen(C, at), radii.map((r) => r * C.z), col, alphas.map((v) => v * a), seed, sq);
const poly = (C, pts, col, a) => `<path d="${PD(pts.map((p) => toScreen(C, p)))}" fill="${col}" opacity="${n(a)}" style="mix-blend-mode:screen"/>`;
export const LIGHT = {
  // FIRE(f): lampPool [1200,760,420] x [.10 .14 .20] x f. o { k: radius scale 1, sq: squash 1, a: extra alpha 1 }
  fire: (C, at, f, o = {}) => (f <= 0.01 ? "" : blobs(C, at, [1200, 760, 420].map((r) => r * (o.k ?? 1)), M.lampPool, [0.1, 0.14, 0.2], 41, o.sq ?? 1, f * (o.a ?? 1))),
  // HAND: outer ring gloryRoot .06 + glory [.08 .10] at [900 700]; o { a 1, dx 0 (px toward the 4 lit fingers), table: true -> squash .45 + wall pool at o.wall [520,300] glory [.10 .14], gutter 0..1, k 1 }
  hand: (C, at, o = {}) => {
    const g = o.gutter ?? 0, rk = (1 - 0.15 * g) * (o.k ?? 1), ak = (1 - 0.3 * g) * (o.a ?? 1), p = [at[0] + (o.dx ?? 0), at[1]], sq = o.table ? 0.45 : o.sq ?? 1;
    if (ak <= 0.01) return "";
    return blobs(C, p, [1100 * rk], M.gloryRoot, [0.06], 43, sq, ak) + blobs(C, p, [900 * rk, 700 * rk], M.glory, [0.08, 0.1], 44, sq, ak) + (o.wall ? blobs(C, o.wall, [520 * rk, 300 * rk], M.glory, [0.1, 0.14], 45, 1, ak) : "");
  },
  // SPREAD(u 0..1): kind "stair" wash at (150,600) sq 2.2 / "opening" at (150,1800) sq 1.3 (o.at overrides); u ramps the alphas
  spread: (C, kind, u = 1, at) => kind === "stair"
    ? blobs(C, at ?? [150, 600], [600, 360], M.glory, [0.12, 0.18], 46, 2.2, u) + blobs(C, at ?? [150, 600], [700], M.gloryRoot, [0.06], 47, 2.2, u)
    : blobs(C, at ?? [150, 1800], [900, 520, 260], M.glory, [0.1, 0.14, 0.2], 48, 1.3, u),
  // a hand-cut polygon of light (world px points): spill trapezoids, moon shafts, the climbing stair trapezoid
  poly: (C, pts, col, a) => poly(C, pts, col, a),
  // BLAZE(u): [1500 1050 680] blaze [.18 .22 .26] + [1700] blazeEdge .10; o.beams [x,y] -> band [1100] sq .25 alpha .28
  blaze: (C, at, u, o = {}) => (u <= 0.01 ? "" : blobs(C, at, [1500, 1050, 680], M.blaze, [0.18, 0.22, 0.26], 51, 1, u) + blobs(C, at, [1700], M.blazeEdge, [0.1], 52, 1, u) + (o.beams ? blobs(C, o.beams, [1100], M.blaze, [0.28], 53, 0.25, u) : "")),
  // DARK: a moonCut blob [380,220] [.14 .20] per window centre (world px); o.a scales
  dark: (C, wins, o = {}) => wins.map((w, i) => blobs(C, w, [380, 220], M.moonCut, [0.14, 0.2], 61 + i, 1, o.a ?? 1)).join(""),
  // moon shaft: parallelogram of moonCut (alpha .24; knob .34 for the luminance rule); pts world px
  shaft: (C, pts, a = 0.24) => poly(C, pts, M.moonCut, a),
};

// ---------------- props ----------------
// MUG (pewter tankard, 14 cm, base r 5.3): o { fill 1 (beer level 0..1; amber liquid + cream head), angle 0 (deg, pivot o.pivot or the base), spill 0..1 (amber puddle on the table, o.dir 1 right / -1 left), k .45, seed }
export function mug(x, y, s, o = {}) {
  const p = cmP(x, y, s), k = o.k ?? 0.45, fill = o.fill ?? 1, sd = o.seed ?? 11, pew = M.pewter, shd = mix(pew, M.stoneT, 0.55), hi = lighter(pew, 0.5);
  let g = "";
  const hd = `M${Q(p(4.7, 12.2))}C${Q(p(11, 13))} ${Q(p(11.4, 3))} ${Q(p(5.2, 2.2))}`;
  g += stroke(hd, M.ink, 2.3 * s + 7) + stroke(hd, shd, 2.3 * s) + stroke(hd, pew, 1.5 * s) + stroke(`M${Q(p(8.2, 12.6))}Q${Q(p(10.6, 9))} ${Q(p(9.8, 5))}`, hi, 0.4 * s, 0.7);
  g += cyl(x, y, 5.3 * s, y - 14 * s, 4.7 * s, k, pew, shd, sd, { ink: 4.5, pa: 0.22 });
  g += stroke(`M${Q(p(-3.5, 12))}L${Q(p(-3.1, 2.6))}`, hi, 0.9 * s, 0.75) + stroke(`M${Q(p(3.6, 11.5))}L${Q(p(4, 2.8))}`, shd, 1.5 * s, 0.55);
  for (const v of [11.6, 2.5]) g += stroke(`M${Q(p(-4.8, v))}Q${Q(p(0, v - 2 * k * 2.2))} ${Q(p(4.8, v))}`, shd, 0.55 * s + 1.5, 0.9);
  const top = p(0, 14);
  g += pf(ellPts(top[0], top[1], 4.7 * s, 4.7 * s * k), lighter(pew, 0.15), pew, sd + 1, { wob: 0, ink: 3.5 });
  g += pf(ellPts(top[0], top[1] + 0.2 * s, 3.95 * s, 3.95 * s * k), darker(pew, 0.55), M.iron, sd + 2, { wob: 0, ink: 0 });
  if (fill > 0.03) {
    const lv = 14 - 1.1 - (1 - fill) * 9, c = p(0, lv), liq = mix(M.beer, "#ffcf6a", 0.3);
    g += pf(ellPts(c[0], c[1], 3.9 * s, 3.9 * s * k), liq, M.beer, sd + 3, { wob: 0, ink: 2.5 });
    g += stroke(`M${Q([c[0] - 2.4 * s, c[1] - 0.5 * s * k])}Q${Q([c[0] - 0.5 * s, c[1] - 1.4 * s * k])} ${Q([c[0] + 1.6 * s, c[1] - 0.9 * s * k])}`, "#ffe9a8", 0.5 * s, 0.7);
    if (fill > 0.85) { const hc = [c[0], c[1] - 0.45 * s]; g += pf(ellPts(hc[0], hc[1], 3.65 * s, 3.65 * s * k * 0.95), lighter(M.bread, 0.5), M.bread, sd + 4, { wob: 0, ink: 2.5 }); for (let i = 0; i < 5; i++) g += `<circle cx="${n(hc[0] + jit(sd + i, 2.4 * s))}" cy="${n(hc[1] + jit(sd + i + 9, 0.8 * s * k))}" r="${n(0.45 * s)}" fill="#fff6dc" opacity=".8"/>`; }
  }
  let sp = ""; if ((o.spill ?? 0) > 0.02) { const r = 16 * s * o.spill, dir = o.dir ?? 1; sp = puddle(x + dir * 7 * s * o.spill, y + 0.8 * s, r, r * k * 0.6, M.beer, sd + 20, "#ffe9a8"); for (let i = 0; i < 6; i++) sp += `<circle cx="${n(x + dir * (4 + 12 * hash(sd + i)) * s * o.spill)}" cy="${n(y + (hash(sd + i + 5) - 0.3) * 2.2 * s * k)}" r="${n((0.6 + hash(sd + i + 3)) * 0.5 * s)}" fill="#fff0c8" opacity=".85"/>`; }
  return sp + tilt(g, o.angle ?? 0, ...(o.pivot ?? [x, y]));
}

// MILK JUG (stoneware, 22 cm, handle top at 20 cm, blue band): o { angle 0, spill 0..1 (milk puddle, o.dir), k .45, seed }
export function jug(x, y, s, o = {}) {
  const p = cmP(x, y, s), k = o.k ?? 0.45, sd = o.seed ?? 21, cream = mix(M.milk, M.bread, 0.3), crT = mix(cream, M.wallT, 0.4), band = M.jugBand;
  const R = [[6.2, 0], [7.6, 2], [8.6, 6], [8.4, 11], [7.2, 15.5], [4.4, 18.2], [3.4, 19.6], [3.6, 21], [4.4, 22]];
  const pts = [...R.map(([u, v]) => p(u, v)), ...[...R].reverse().map(([u, v]) => p(-(v === 22 ? 5.6 : u), v)), p(-3, -1), p(0, -1.4), p(3, -1)];
  let g = "";
  const hd = `M${Q(p(3.7, 20))}C${Q(p(10.8, 21.6))} ${Q(p(12, 9))} ${Q(p(7.4, 5.2))}`;
  g += stroke(hd, M.ink, 1.9 * s + 7) + stroke(hd, cream, 1.9 * s) + stroke(hd, crT, 0.5 * s, 0.6);
  g += pf(pts, cream, crT, sd, { ink: 4.5, pa: 0.2, wob: 1 });
  const bandPts = (v0, v1) => { const top = [], bot = []; for (let i = 0; i <= 6; i++) { const u = -8.3 + i * 2.77, sag = 1.5 * (1 - (u / 8.4) ** 2); top.push(p(u, v1 - sag)); bot.push(p(u, v0 - sag)); } return [...top, ...bot.reverse()]; };
  g += pf(bandPts(10.2, 13.6), band, mix(band, M.iron, 0.4), sd + 1, { wob: 0, ink: 2.5, pa: 0.25 });
  for (let i = 0; i < 6; i++) { const u = -6.9 + i * 2.77, c = p(u, 11.9 - 1.5 * (1 - (u / 8.4) ** 2)); g += `<path d="M${Q([c[0] - 0.7 * s, c[1]])}L${Q([c[0], c[1] - 0.7 * s])}L${Q([c[0] + 0.7 * s, c[1]])}L${Q([c[0], c[1] + 0.7 * s])}Z" fill="${cream}" opacity=".9"/>`; }
  g += pf(bandPts(3.6, 4.6), band, mix(band, M.iron, 0.4), sd + 2, { wob: 0, ink: 2, pa: 0.1 });
  g += stroke(`M${Q(p(-6.5, 15))}L${Q(p(-7, 6.5))}`, "#ffffff", 0.9 * s, 0.55) + stroke(`M${Q(p(6, 14))}Q${Q(p(6.6, 8))} ${Q(p(5.8, 3))}`, crT, 1.2 * s, 0.4);
  const top = p(-0.5, 22);
  g += pf(ellPts(top[0], top[1], 4 * s, 4 * s * k), cream, crT, sd + 3, { wob: 0, ink: 3 }) + pf(ellPts(top[0], top[1] + 0.15 * s, 3.3 * s, 3.3 * s * k), M.milk, lighter(M.milk, 0), sd + 4, { wob: 0, ink: 0 });
  let sp = ""; if ((o.spill ?? 0) > 0.02) { const r = 15 * s * o.spill, dir = o.dir ?? -1; sp = puddle(x + dir * 7 * s * o.spill, y + 0.8 * s, r, r * k * 0.6, M.milk, sd + 20, "#ffffff") + stroke(`M${Q([x + dir * (6 + 14 * o.spill) * s, y + 0.6 * s])}l${n(dir * 3 * s)},${n(2 * s)}`, M.milk, 1.2 * s); }
  return sp + tilt(g, o.angle ?? 0, ...(o.pivot ?? [x, y]));
}

// LOAF + BOARD + KNIFE: (x, y) = board centre on the table; board 36 x 22 cm, loaf 24 wide 9.5 high, knife lies on the board front. o { k .45, seed }
export function loaf(x, y, s, o = {}) {
  const k = o.k ?? 0.45, sd = o.seed ?? 31, p = cmP(x, y, s), dy = (d) => d * s * k, wd = M.wood, wT = M.woodT;
  let g = "";
  const face = (z) => [[-18, -11], [18, -11], [18, 11], [-18, 11]].map(([u, d]) => [x + u * s, y - z * s + dy(d)]);
  g += pf([face(0)[3], face(0)[2], face(2)[2], face(2)[3]], darker(wd, 0.3), wT, sd, { wob: 0.8, ink: 3.5 });
  g += pf(face(2), lighter(wd, 0.08), wT, sd + 1, { wob: 1, ink: 4, pa: 0.25, dabs: 10 });
  g += pf([p(18, 2.6), p(23, 2.6), p(23, 4.8), p(18, 4.8)].map((q) => [q[0], q[1] + dy(0)]), wd, wT, sd + 2, { wob: 0.6, ink: 3 });   // the board's handle tab
  const dome = [[-12, 1.6], [-12.4, 3.6], [-10, 6.6], [-5.5, 8.8], [0, 9.6], [5.5, 8.8], [10, 6.6], [12.4, 3.6], [12, 1.6]].map(([u, v]) => [x + u * s, y - (2 + v) * s]), under = [[8, 3.2], [0, 4.3], [-8, 3.2]].map(([u, d]) => [x + u * s, y - 2 * s + dy(d * 0.9)]);
  g += pf([...dome, ...under], M.bread, darker(M.bread, 0.35), sd + 3, { ink: 4.5, wob: 1, pa: 0.3, dabs: 14 });
  for (let i = 0; i < 3; i++) { const u = -6 + i * 6; g += stroke(`M${Q([x + (u - 2.1) * s, y - 8.4 * s + i % 2 * 0.4 * s])}Q${Q([x + u * s, y - 10.6 * s])} ${Q([x + (u + 2.4) * s, y - 7.4 * s - i % 2 * 0.3 * s])}`, lighter(M.bread, 0.6), 0.95 * s) + stroke(`M${Q([x + (u - 2.1) * s, y - 8.4 * s])}Q${Q([x + u * s, y - 10.6 * s])} ${Q([x + (u + 2.4) * s, y - 7.4 * s])}`, darker(M.bread, 0.5), 0.35 * s, 0.7); }
  g += stroke(`M${Q(p(-9, 6.2))}Q${Q(p(-5, 8.6))} ${Q(p(-1, 9.1))}`, lighter(M.bread, 0.4), 0.8 * s, 0.6);
  const kn = [[-14, 4.2, 2.4], [-3, 4.9, 1.6]]; // knife along the board front: blade then handle
  g += pf([[x - 15.5 * s, y - 2 * s + dy(6.8)], [x - 3 * s, y - 2 * s + dy(6.2)], [x - 3 * s, y - 2 * s + dy(6.2) + 0.9 * s], [x - 15.5 * s, y - 2 * s + dy(6.8) + 0.5 * s]].reverse(), M.pewter, M.stoneT, sd + 4, { wob: 0, ink: 2.5 }) + pf([[x - 3 * s, y - 2 * s + dy(6.2) - 0.2 * s], [x + 7.5 * s, y - 2 * s + dy(6.3) - 0.2 * s], [x + 7.5 * s, y - 2 * s + dy(6.3) + 1.2 * s], [x - 3 * s, y - 2 * s + dy(6.2) + 1.1 * s]], M.woodT, wT, sd + 5, { wob: 0.5, ink: 2.5 });
  return `<ellipse cx="${n(x + 2 * s)}" cy="${n(y + dy(2))}" rx="${n(21 * s)}" ry="${n(dy(14))}" fill="${M.under}" opacity=".35"/>` + g;
}

// BUCKET (stave pail, 28 cm, hoops, water, iron bail): o { water 1 (level 0..1), bail 30 (apex cm above the base; 90 cm on the bench), lean 0 (cm, apex shift), tilt 0 (deg, pivot o.pivot = right base), steam 0..1 + t, k .45, seed }
// returns the svg; the bail apex (the grip) = [x + lean*s, y - bail*s]
export function bucket(x, y, s, o = {}) {
  const p = cmP(x, y, s), k = o.k ?? 0.45, sd = o.seed ?? 41, rb = 12.4 * s, rt = 14.6 * s, Hh = 28 * s, w = o.water ?? 1, bail = o.bail ?? 30, lean = o.lean ?? 0, t = o.t ?? 0;
  let g = "";
  g += cyl(x, y, rb, y - Hh, rt, k, M.wood, M.woodT, sd, { ink: 4.5, pa: 0.3, dabs: 16, dl: 30, dw: 4 });
  const sqr = (u) => Math.sqrt(Math.max(0, 1 - u * u));
  for (let i = 1; i < 7; i++) { const u = -1 + i / 3.5; g += stroke(`M${Q([x + u * rb, y + rb * k * sqr(u)])}L${Q([x + u * rt, y - Hh + rt * k * sqr(u)])}`, M.woodT, 3, 0.65); }
  g += stroke(`M${Q([x - rb * 0.7, y - 2 * s + rb * k * 0.7])}L${Q([x - rt * 0.7, y - Hh + 2 * s + rt * k * 0.7])}`, lighter(M.wood, 0.3), 0.9 * s, 0.35);
  for (const [v, sdh] of [[5, 1], [21.5, 2]]) {
    const r = lerp(12.4, 14.6, v / 28) * s + 1.2, up = [], lo = [];
    for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; up.push([x + r * Math.cos(a), y - (v + 1.1) * s + r * k * Math.sin(a)]); lo.push([x + r * Math.cos(a), y - (v - 1.1) * s + r * k * Math.sin(a)]); }
    g += pf([...up, ...lo.reverse()], M.iron, lighter(M.iron, 0.25), sd + sdh, { wob: 0, ink: 2.8, pa: 0.2 });
  }
  const top = p(0, 28);
  g += pf(ellPts(top[0], top[1], rt, rt * k), lighter(M.wood, 0.15), M.woodT, sd + 3, { wob: 0, ink: 4 });
  g += pf(ellPts(top[0], top[1] + 0.2 * s, rt - 1.3 * s, (rt - 1.3 * s) * k), darker(M.woodT, 0.5), M.iron, sd + 4, { wob: 0, ink: 0 });
  if (w > 0.03) {
    const lv = 28 - 2.2 - (1 - w) * 12, c = p(0, lv), wr = lerp(12.4, 14.6, lv / 28) * s - 1.4 * s, wc = mix(M.stone, M.moonCut, 0.3);
    g += pf(ellPts(c[0], c[1], wr, wr * k), wc, M.stone, sd + 5, { wob: 0, ink: 2.5, pa: 0.3 }) + stroke(`M${Q([c[0] - wr * 0.55, c[1] - wr * k * 0.2])}Q${Q([c[0] - wr * 0.15, c[1] - wr * k * 0.55])} ${Q([c[0] + wr * 0.35, c[1] - wr * k * 0.3])}`, "#ffffff", 0.9 * s, 0.55);
    g += `<ellipse cx="${n(c[0] + wr * 0.25)}" cy="${n(c[1] + wr * k * 0.1)}" rx="${n(wr * 0.3)}" ry="${n(wr * k * 0.3)}" fill="none" stroke="#ffffff" stroke-width="2.5" opacity=".5"/>`;
  }
  const ear = (sg) => p(sg * 14.9, 24.2), A1 = ear(-1), A2 = ear(1), apex = p(lean, bail), cc = [2 * apex[0] - (A1[0] + A2[0]) / 2, 2 * apex[1] - (A1[1] + A2[1]) / 2], bd = `M${Q(A1)}Q${Q(cc)} ${Q(A2)}`, bw = Math.max(6, 0.9 * s);
  g += stroke(bd, M.ink, bw + 4) + stroke(bd, M.iron, bw) + stroke(bd, lighter(M.iron, 0.35), bw * 0.3, 0.7);
  for (const e of [A1, A2]) g += `<circle cx="${n(e[0])}" cy="${n(e[1])}" r="${n(1.1 * s)}" fill="${M.iron}" stroke="${M.ink}" stroke-width="3"/>`;
  let st = ""; if ((o.steam ?? 0) > 0.02) for (let i = 0; i < 3; i++) { const ph = t * 2 + i * 2.1, x0 = x + (i - 1) * 5 * s, y0 = y - 28 * s; st += stroke(`M${Q([x0, y0])}C${Q([x0 + Math.sin(ph) * 3 * s, y0 - 7 * s])} ${Q([x0 - Math.sin(ph + 1) * 4 * s, y0 - 12 * s])} ${Q([x0 + Math.sin(ph + 2) * 3 * s, y0 - 19 * s])}`, M.smoke, 2.2 * s, 0.4 * o.steam); }
  return tilt(g, o.tilt ?? 0, ...(o.pivot ?? [x + rb, y])) + st;
}

// BENCH (wash bench, top 60 cm, plank 4 cm, w 70, depth 35): o { w 70, k .45, seed }; (x, y) = floor centre; top face = a parallelogram above the front edge
export function bench(x, y, s, o = {}) {
  const p = cmP(x, y, s), k = o.k ?? 0.45, w = o.w ?? 70, sd = o.seed ?? 51, dd = 35 * s * k;
  let g = "";
  for (const sg of [-1, 1]) g += pf([p(sg * (w / 2 - 4), 56), p(sg * (w / 2 - 11), 56), p(sg * (w / 2 - 8), 0), p(sg * (w / 2 + 1), 0)], M.woodT, darker(M.woodT, 0.3), sd + sg + 2, { wob: 0.8, ink: 3.5 });
  g += pf([p(-w / 2 + 8, 22), p(w / 2 - 8, 22), p(w / 2 - 8, 17), p(-w / 2 + 8, 17)], M.wood, M.woodT, sd + 5, { wob: 0.6, ink: 3 });
  g += pf([p(-w / 2, 56), p(w / 2, 56), p(w / 2, 60), p(-w / 2, 60)], darker(M.wood, 0.2), M.woodT, sd, { wob: 0.8, ink: 3.5 });
  const a = p(-w / 2, 60), b = p(w / 2, 60);
  g += pf([a, b, [b[0] - 1.5 * s, b[1] - dd], [a[0] + 1.5 * s, a[1] - dd]], lighter(M.wood, 0.1), M.woodT, sd + 1, { wob: 1, ink: 3.5, pa: 0.25, dabs: 12 });
  return g;
}

// ---------------- carpentry + stone helpers ----------------
// a fielded panel: recessed frame, 4 bevel strips (lit top-left, dark bottom-right), raised field
function fielded(x0, y0, x1, y1, seed, o = {}) {
  const base = o.fill ?? M.settle, tone = o.tone ?? M.settleT, d0 = o.d0 ?? 8, b = o.b ?? 24, ik = o.ink ?? 3.5;
  const ox0 = x0 + d0, oy0 = y0 + d0, ox1 = x1 - d0, oy1 = y1 - d0, ix0 = ox0 + b, iy0 = oy0 + b, ix1 = ox1 - b, iy1 = oy1 - b;
  let g = pf([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], darker(base, 0.14), tone, seed, { ink: ik, wob: 1.2, per: 90, dabs: o.dabs ?? 24, dl: 50, dw: 4 });
  const strip = (pts, c, sd) => pf(pts, c, tone, seed + sd, { ink: ik * 0.7, wob: 0.6, per: 120, pa: 0.12 });
  g += strip([[ox0, oy0], [ox1, oy0], [ix1, iy0], [ix0, iy0]], lighter(base, 0.2), 1) + strip([[ox0, oy0], [ix0, iy0], [ix0, iy1], [ox0, oy1]], lighter(base, 0.08), 2);
  g += strip([[ox0, oy1], [ix0, iy1], [ix1, iy1], [ox1, oy1]], darker(base, 0.34), 3) + strip([[ox1, oy0], [ox1, oy1], [ix1, iy1], [ix1, iy0]], darker(base, 0.22), 4);
  g += pf([[ix0, iy0], [ix1, iy0], [ix1, iy1], [ix0, iy1]], base, tone, seed + 5, { ink: ik, wob: 1.4, per: 90, dabs: o.dabs ?? 24, dl: 70, dw: 5, pa: 0.22 });
  return g;
}
// a carved tulip (recess), base centre (x, y), height h
function tulip(x, y, h, seed) {
  const c = darker(M.settle, 0.42), pts = [[x, y - 0.55 * h], [x - 0.22 * h, y - 0.65 * h], [x - 0.24 * h, y - 0.94 * h], [x - 0.1 * h, y - 0.8 * h], [x, y - h], [x + 0.1 * h, y - 0.8 * h], [x + 0.24 * h, y - 0.94 * h], [x + 0.22 * h, y - 0.65 * h]];
  const w = Math.max(4, 0.06 * h);
  return stroke(`M${Q([x, y])}L${Q([x, y - 0.55 * h])}`, c, w) + stroke(`M${Q([x, y - 0.2 * h])}Q${Q([x - 0.25 * h, y - 0.28 * h])} ${Q([x - 0.3 * h, y - 0.5 * h])}M${Q([x, y - 0.3 * h])}Q${Q([x + 0.25 * h, y - 0.36 * h])} ${Q([x + 0.3 * h, y - 0.58 * h])}`, c, w * 0.8)
    + `<path d="${smoothPath(pts, true, 0.25)}" fill="${c}" stroke="${lighter(M.settle, 0.3)}" stroke-width="${n(w * 0.35)}" stroke-opacity=".6"/>`;
}
const heartPts = (cx, cy, h) => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, X = 16 * Math.sin(a) ** 3, Y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); return [cx + X * h / 34, cy - Y * h / 34]; });
// a row of stone blocks (ported from legend-changeling-sets-hearth `course`, re-keyed to LK.M); o { w [min,max] px, off, fill, tone, tone2, hi, lo, j, ink }
function course(x0, x1, y0, y1, seed, o = {}) {
  let s = "", x = x0 + (o.off ?? 0), i = 0; const [wa, wb] = o.w ?? [70, 130], j = o.j ?? 2.5, iw = o.ink ?? 3.5;
  while (x < x1) {
    const w = wa + hash(seed + i * 7) * (wb - wa), xa = Math.max(x0, x), xb = Math.min(x1, x + w);
    if (xb - xa > 6) {
      const q = (a) => jit(seed + i * 13 + a, j), pts = [[xa + 1 + q(1), y0 + 1 + q(2)], [(xa + xb) / 2, y0 + q(3) * 0.5], [xb - 1 + q(4), y0 + 1 + q(5)], [xb - 1 + q(6), y1 - 1 + q(7)], [(xa + xb) / 2, y1 + q(8) * 0.5], [xa + 1 + q(9), y1 - 1 + q(10)]];
      const r = hash(seed + i * 5), fill = r < 0.28 ? o.tone : r > 0.86 && o.tone2 ? o.tone2 : o.fill;
      s += `<path d="${smoothPath(pts, true, 0.2)}" fill="${fill}" stroke="${M.ink}" stroke-width="${iw}" stroke-linejoin="round" stroke-opacity=".78"/>`;
      if (o.hi) s += `<path d="M${n(xa + 3)},${n(y0 + 4)}L${n(xb - 4)},${n(y0 + 4 + q(11) * 0.4)}" stroke="${o.hi}" stroke-width="${n(Math.min(5, (y1 - y0) * 0.1 + 2))}" stroke-linecap="round" opacity=".55"/>`;
      if (o.lo && hash(seed + i * 3) < 0.5) s += `<path d="M${n(xa + 4)},${n(y1 - 3)}L${n(xb - 3)},${n(y1 - 3)}" stroke="${o.lo}" stroke-width="4" stroke-linecap="round" opacity=".5"/>`;
    }
    x += w; i++;
  }
  return s;
}

// ---------------- SETTLE (settle-front: the box settle seen from the front, 170 x 42 x 150, seat 38.5) ----------------
// (x, y) = settle centre x, floor y; s px/cm. o { w 170, shawl true (her shawl over the WEST = left wing), seatD (px depth of the seat top shown, 8*s) }
// anchors: seat front edge top = y - 38.5 s; panel i centres; heart (a cut in the rail over panel 0): returned by settleGeom
export function settleGeom(x, y, s, o = {}) {
  const w = o.w ?? 170, wing = 6.2, p = cmP(x, y, s), ui0 = -w / 2 + wing + 2, ui1 = w / 2 - wing - 2, pw = (ui1 - ui0 - 10) / 3;
  const panels = [0, 1, 2].map((i) => ({ u0: ui0 + i * (pw + 5), u1: ui0 + i * (pw + 5) + pw, cx: x + (ui0 + i * (pw + 5) + pw / 2) * s }));
  return { w, wing, pw, panels, seatY: y - 38.5 * s, heart: [panels[0].cx, y - 134.5 * s], heartH: 9 * s, floor: y, backTop: y - 150 * s, west: x - w / 2 * s, wingX: [x - w / 2 * s, x - w / 2 * s + wing * s] };
}
export function settleFront(x, y, s, o = {}) {
  const G = settleGeom(x, y, s, o), p = cmP(x, y, s), sd = o.seed ?? 70, u0 = -G.w / 2, u1 = G.w / 2, wing = G.wing;
  let g = pf([p(u0, 0), p(u1, 0), p(u1, 150), p(u0, 150)], M.settle, M.settleT, sd, { wob: 2, per: 160, ink: 5, dabs: 90, dl: 90, dw: 6, pa: 0.25 });
  // lower: seat box, 3 low fielded panels
  for (const P of G.panels) g += fielded(...p(P.u0, 33.5), ...p(P.u1, 4), sd + 10 + P.u0, { b: 14 * s / 17.6 * 1, d0: 6 });
  g += pf([p(u0 + wing, 36.4), p(u1 - wing, 36.4), p(u1 - wing, 34), p(u0 + wing, 34)], darker(M.settle, 0.2), M.settleT, sd + 3, { wob: 0.8, ink: 3 });
  // upper: back panels with carved tulips low, rail with the heart cut, hood
  for (const P of G.panels) {
    g += fielded(...p(P.u0, 124), ...p(P.u1, 47), sd + 20 + P.u0, { b: 3.3 * s, d0: 0.5 * s, dabs: 40 });
    for (let k = 0; k < 3; k++) g += tulip(P.cx + (k - 1) * 11 * s, y - 55 * s, 7.5 * s, sd + 30 + k);
  }
  g += pf([p(u0 + wing, 141), p(u1 - wing, 141), p(u1 - wing, 126), p(u0 + wing, 126)], lighter(M.settle, 0.06), M.settleT, sd + 4, { wob: 1.2, per: 120, ink: 4.5, dabs: 40 });
  g += pf([p(u0 - 1.5, 150), p(u1 + 1.5, 150), p(u1 + 1.5, 141), p(u0 - 1.5, 141)], darker(M.settle, 0.08), M.settleT, sd + 5, { wob: 1.2, per: 120, ink: 5, dabs: 30 });
  g += pf([p(u0 - 1.5, 142.2), p(u1 + 1.5, 142.2), p(u1 + 1.5, 140.6), p(u0 - 1.5, 140.6)], darker(M.settleT, 0.3), M.settleT, sd + 6, { wob: 0.3, ink: 0 });
  const hp = heartPts(G.heart[0], G.heart[1], G.heartH * 1.1);
  g += `<path d="${smoothPath(hp, true, 0.3)}" fill="${mix(M.wallT, M.under, 0.55)}" stroke="${M.ink}" stroke-width="5" stroke-linejoin="round"/>` + `<path d="${smoothPath(hp.map(([a, b]) => [a - 4, b - 4]), true, 0.3)}" fill="none" stroke="${lighter(M.settle, 0.3)}" stroke-width="3" opacity=".5"/>`;
  // seat top (patchwork cushion) + front board edge
  const yF = G.seatY, sdp = o.seatD ?? 8 * s, cs = [M.blanket, M.sheet, M.cloth4, M.cloth3, M.pillow, M.cloth2];
  g += pf([[x + (u0 + wing) * s, yF], [x + (u1 - wing) * s, yF], [x + (u1 - wing) * s, yF - sdp], [x + (u0 + wing) * s, yF - sdp]], M.blanketT, M.settleT, sd + 7, { wob: 1, per: 120, ink: 4 });
  const sq = 14.5 * s;
  for (let r = 0; r < 2; r++) for (let c = 0; x + (u0 + wing) * s + c * sq < x + (u1 - wing) * s - sq * 0.5; c++) { const xa = x + (u0 + wing) * s + 6 + c * sq, ya = yF - sdp + 8 + r * (sdp - 16) / 2; g += pf([[xa, ya], [xa + sq - 4, ya], [xa + sq - 4, ya + (sdp - 16) / 2 - 3], [xa, ya + (sdp - 16) / 2 - 3]], cs[(c * 5 + r * 3 + (c >> 1)) % cs.length], M.settleT, sd + 40 + c * 3 + r, { wob: 1.1, ink: 2.5, pa: 0.25 }); g += stroke(`M${Q([xa + 4, ya + 5])}l${n(sq * 0.4)},0`, "#ffffff", 2, 0.2); }
  g += pf([[x + (u0 + wing) * s, yF], [x + (u1 - wing) * s, yF], [x + (u1 - wing) * s, yF + 2.6 * s], [x + (u0 + wing) * s, yF + 2.6 * s]], darker(M.blanket, 0.25), M.settleT, sd + 8, { wob: 1.2, per: 100, ink: 4 });
  // wings (end boards seen edge-on) with the arm knob + the shawl on the west one
  for (const [i, sg] of [[0, -1], [1, 1]]) {
    const a = sg < 0 ? u0 : u1 - wing, b = a + wing;
    g += pf([p(a, 0), p(b, 0), p(b, 150), p(a, 150)], darker(M.settle, 0.12), M.settleT, sd + 50 + i, { wob: 1.2, per: 140, ink: 5, dabs: 40 });
    g += fielded(...p(a + 0.5, 128), ...p(b - 0.5, 72), sd + 60 + i, { b: 0.8 * s, d0: 0.3 * s, ink: 3 }) + fielded(...p(a + 0.5, 62), ...p(b - 0.5, 4), sd + 62 + i, { b: 0.8 * s, d0: 0.3 * s, ink: 3 });
    g += pf(ellPts(x + (a + wing / 2) * s, y - 67 * s, 5.2 * s, 3.6 * s, 14), lighter(M.settle, 0.12), M.settleT, sd + 64 + i, { wob: 0, ink: 4.5 });
  }
  if (o.shawl !== false) {
    const a = u0, wv = (v, k) => v + Math.sin(k * 2.3) * 0.9, top = 72, bot = 40, pts = [];
    for (let i = 0; i <= 5; i++) pts.push(p(a - 1.4 + i * 1.7, top + 1.5 * Math.sin(i)));
    for (let i = 5; i >= 0; i--) pts.push(p(a - 1.4 + i * 1.7 + (i % 2) * 0.4, wv(bot + (i % 2) * 2, i)));
    g += pf(pts, M.copper, M.blanketT, sd + 70, { wob: 0.8, per: 60, ink: 4.5, pa: 0.3 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const q = p(a - 0.6 + c * 1.9, 69 - r * 7); g += `<path d="M${n(q[0] - 0.55 * s)},${n(q[1])}l${n(0.55 * s)},${n(0.8 * s)}l${n(0.55 * s)},${n(-0.8 * s)}" fill="none" stroke="${M.bread}" stroke-width="${n(0.35 * s)}" stroke-linecap="round" opacity=".8"/>`; }
    for (let i = 0; i < 8; i++) { const q = p(a - 1.2 + i * 1.05, bot + 0.2); g += stroke(`M${Q(q)}l${n(jit(70 + i, 0.3 * s))},${n(2.4 * s)}`, M.bread, 0.4 * s, 0.9); }
  }
  return g;
}

// SETTLE in profile (the west end board, seen from the room's west half): (x, y) = front-bottom corner, back at x + dir * 42 s. o { dir 1, shawl true, seed }
// seat top front edge = [x, y - 38.5 s]; the girl sits on the seat; stage cut-away: she is drawn OVER the board.
export function settleSide_(x, y, s, o = {}) {
  const d = o.dir ?? 1, p = (u, v) => [x + d * u * s, y - v * s], sd = o.seed ?? 90;
  const prof = [[0, 0], [0, 60], [-1.6, 62.5], [-1.8, 66.5], [0.6, 69.5], [4.4, 68], [8, 72], [14, 96], [21, 124], [27, 140], [23.8, 142.4], [26, 146.4], [30, 150], [42, 150], [42, 0]].map(([u, v]) => p(u, v));
  let g = pf(prof, M.settle, M.settleT, sd, { wob: 1.4, per: 90, ink: 5, dabs: 50, dl: 60, dw: 6, pa: 0.25 });
  const fr = (u0, v0, u1, v1, sdn, b) => { const a = p(u0, v1), c = p(u1, v0); return fielded(Math.min(a[0], c[0]), a[1], Math.max(a[0], c[0]), c[1], sd + sdn, { b: b * s, d0: 0.4 * s, ink: 3 }); };
  g += fr(7, 6, 38, 34, 3, 1.2) + fr(27, 52, 38.5, 133, 4, 1.1);
  // seat cushion front (patchwork) on the board's seat line
  const cs = [M.blanket, M.sheet, M.cloth4, M.cloth3, M.pillow, M.cloth2];
  g += pf([p(1, 34.6), p(41, 34.6), p(41, 38.5), p(1, 38.5)], darker(M.settle, 0.2), M.settleT, sd + 5, { wob: 0.8, ink: 3 });
  for (let c = 0; c < 4; c++) g += pf([p(1.4 + c * 9.9, 38.4), p(10.8 + c * 9.9, 38.4), p(10.8 + c * 9.9, 43), p(1.4 + c * 9.9, 43)], cs[(c * 2) % cs.length], M.settleT, sd + 6 + c, { wob: 1, ink: 3, pa: 0.25 });
  if (o.shawl !== false) {
    const pts = [p(-3, 72), p(17, 70), p(19, 54), p(16, 40), p(13, 43), p(9, 38.5), p(5, 44), p(1, 40), p(-3, 46)];
    g += pf(pts, M.copper, M.blanketT, sd + 20, { wob: 1, per: 50, ink: 4.5, pa: 0.3 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const q = p(0 + c * 4.2, 66 - r * 6); g += `<path d="M${n(q[0] - 1.1 * s)},${n(q[1])}l${n(1.1 * s)},${n(1.6 * s)}l${n(1.1 * s)},${n(-1.6 * s)}" fill="none" stroke="${M.bread}" stroke-width="${n(0.6 * s)}" stroke-linecap="round" opacity=".8"/>`; }
    for (let i = 0; i < 9; i++) { const q = p(-1 + i * 2, 41 + (i % 2) * 2.4); g += stroke(`M${Q(q)}l${n(jit(90 + i, 0.4 * s))},${n(2.6 * s)}`, M.bread, 0.55 * s, 0.9); }
  }
  return g;
}

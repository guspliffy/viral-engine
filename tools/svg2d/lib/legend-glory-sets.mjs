// The Hand of Glory: set core + the inn kitchen S1 views settle, settleSide, table (builder B1, 10 Dec 2026). DESIGN-SETS.md sections 0-3, 5-7.
// Folklore Lechuza look on folklore/look.mjs makeLook; no crime code. B2 (door, stairs, chair) and B3 (outdoors, silhouettes) import LK + props from here.
// ============================== USAGE ==============================
//   import { LK, SHOT_MOOD, moodFor, resetIds, cam, camBeats, toScreen, place, settle, settleSide, table, PROPS, LIGHT } from "./legend-glory-sets.mjs";
//   per frame: resetIds(); LK.mood(moodFor("7").th) FIRST; const C = camBeats(t, [[0, { z: 1 }], [1.6, { z: 1.35, x: 470, y: 830 }]]); const S = settle(C, { t, hand: 1, sweep: u });
//   svg = <defs>LK.defs()</defs> + S.back + S.mid + people/Hand (at place(C, S.A.seat, 1, k)) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed)
//   Every view returns { back, mid, front, light, A }. A = anchors in HOME-frame px at zoom 1 (screen: toScreen(C, A.x)). All layers are depth 1 (no parallax) except settle's wall (.85).
//   Light blobs only ever live in `light` (screen blend does not survive inside a layer group). The sets draw only the light beyond the Hand's own blobs.
// COMMON OPTIONS (every view; default): t 0 (seconds; moves flames only) | fire .85 (FIRE level f: light x f; hearth flames show above .3, coals only at <= .3; .45 after the slam, .35 embers, .15 coals)
//   hand 0 (HAND set fall 0..1, x1.3 = decay boost) | handAt (world px of the flame row; settle [780,700] or sweep 0..1 = R -> L, settleSide [260,1150], table [540,1420]) | gutter 0 (HAND dips: -15 % radius, -30 % alpha)
//   blaze 0 (BLAZE 0..1, design alphas x .6, `LIGHT.blaze o.k` to change) | dark 0 (DARK 0..1: fire + hand fall go to 0; table adds moon shafts) | extra "" (svg inserted in `mid`)
// VIEWS (C, o):
//   settle      FRAME 0, s 17.6 px/cm. back: limewash wall, flags + rag rug; mid: the settle (3 fielded back panels with grain + tulips, rail with the HEART cut at (586,231) h 158, hood, west wing x 0-110 with her
//               shawl, patchwork seat top, apron); A { eye [470,830], seat [470,1920] (seat top, front edge; knee), floor 2598, foot [330,2598], thief [1250,1700], heart, heartH, wingX [0,110], fire [-260,1150], rug, panels[3] cx, handAt, s }
//   settleSide  s 8 (settle) / 4 (east wall), flat stage: every floor contact on y 1760. back: ceiling boards + z 360 beam + herbs + flitch, east wall, barred door (x 820), bench + bucket (x 1130), north wall + hearth at the left edge,
//               flags + rug; mid: the settle's west end board in profile (back to the right, x 340-676, she is drawn OVER it), patchwork seat, shawl. o + doorLight 0..1 (pool on the door, 17b), bar 0..90 (deg, 90 = upright),
//               A { seat [340,1452] (front edge top), seatBack 676, floor 1760, fire [60,1640], fireMouth, thief/boots [230,1760], door, barPivot [612,1352], barHook [1028,1352], barKnobUp, bench, bucket, bucketBail, handAt, s }
//   table       looking east, high 3/4 down, s 10 (wall 9). Left of the screen = north (the bench + bucket), right = south (window A, z 70, at x 1080; window B, z 190, at x 0).
//               o + window "moon"|"dark", moon true, crack 0..1 (window A), peek "A"|"B"|"AB" (grey cut-out slots 210 x 290 in the glass: B3's silhouettes go there), gloved 0|1 (grey arm A-crack -> the Hand), steam 0..1,
//               shaftA .24 (DARK shaft alpha; .34 if too dark), mug {fill 1, angle, pivot, spill, dir}, jug {angle, pivot, spill, dir}, bucket {water 1, tilt, lean, bail 30}
//               A { top {back 1240, front 1653, poly}, contact [540,1420], mug [720,1400], jug [360,1380], jugHandle [465,1180], loaf [870,1290], winA / winB {x, z, glass [l,t,r,b]}, crack [5 pts],
//                   peekA / peekB [cx, bottom, w, h], arm {from, to}, bucket [-300,1516], bucketBail [-300,1246], bench {x -470, topFront 1590, topBack 1417}, s, wallS }
// LIGHT (screen-space svg; at = world px): fire(C, at, f, {k, sq, a}) | hand(C, at, {a, dx, table, wall, gutter, k}) | spread(C, "stair"|"opening", u, at?) | blaze(C, at, u, {beams, k .6}) | dark(C, wins, {a}) | shaft(C, pts, a .24) | poly(C, pts, col, a)
// PROPS (x, y, s, o) -> svg string, (x, y) = base centre, s = px/cm, u right / v up in cm; k = ellipse flattening of the top face (.45; table view .55):
//   mug (14 cm pewter tankard, amber beer + cream head; fill 1, angle, pivot, spill, dir) | jug (22 cm stoneware, blue band, milk; angle, pivot, spill, dir) | loaf (board 36 x 22 + loaf + knife) | bucket (28 cm, hoops, water, bail; water, bail 30, lean, tilt, steam, t)
//   bench (top 60 cm; w 70) | settleFront / settleGeom (170 x 150 box settle front) | settleSide_ (west end board profile) | casement / casementGeom (40 x 50 glass, 2 x 3 panes, 8 px came; litSide, moon, crack, inside)
//   hearth (stone breast, mouth 150 x 115, mantel 150, crane + kettle, dogs, bellows; sx squeeze, fire, embers, fs) | doorFar (88 x 185 barred door; bar 0..90) | fielded, tulip, course | placeholder(x, y, w, h) grey slot | grip(kind, x, y, s, o) hand-contact anchors
// Palette = makeLook section 5; LK.M keys incl. glory gloryRoot gloryHalo blaze blazeEdge milk smoke ember lantern muzzle muzzleHot moonHalo jugBand pewter beer bread iron copper settle heath bloom track dawnSky dawnLow mist gibbet cutout.
// STATE { FIRE .3 HAND .7 BLAZE 1 DARK .7 LANTERN -.2 DAWN .3 FAR .8 }; SHOT_MOOD / moodFor(shot) = DESIGN-SETS section 6 (view, th, light, cam). Proof: node storyboards/series/legend/hand-of-glory/gs-sheets-b1.mjs --marks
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

// a spill that leaves the MOUTH of a lying vessel: a tongue of 3 (milk) / 4 (beer) round lobes widening to wEnd cm half-width, flowing along dir (+-1); (mx, my) = mouth on the table
function tongue(mx, my, dir, s, k, o) {
  const nL = o.lobes, L = o.len * s, g = [];
  for (let i = nL - 1; i >= 0; i--) { const t = (i + 1) / nL, r = lerp(o.w0, o.w1, t) * s, c = [mx + dir * (L * t - r * 0.25), my + 0.8 * s + (i % 2 ? 0.5 : -0.4) * s * k];
    g.push(pf(ellPts(c[0], c[1], r * 1.05, r * k * 0.95, 14), o.fill, lighter(o.fill, 0.2), o.seed + i, { wob: 0, ink: 3.2, pa: 0.15 }) + (o.edge ? `<ellipse cx="${n(c[0])}" cy="${n(c[1] - r * k * 0.12)}" rx="${n(r * 0.86)}" ry="${n(r * k * 0.72)}" fill="none" stroke="${o.edge}" stroke-width="${n(Math.max(2.5, r * 0.07))}" opacity=".75"/>` : "")); }
  let h = o.hi ? stroke(`M${Q([mx + dir * L * 0.45, my - 0.2 * s])}Q${Q([mx + dir * L * 0.7, my - o.w1 * s * k * 0.5])} ${Q([mx + dir * L * 0.92, my - o.w1 * s * k * 0.35])}`, o.hi, Math.max(3, 0.9 * s), 0.9) : "";
  for (let i = 0; i < (o.foam ?? 0); i++) h += `<circle cx="${n(mx + dir * (0.3 + 0.7 * hash(o.seed + i * 3)) * L)}" cy="${n(my + (hash(o.seed + i * 5) - 0.5) * o.w1 * s * k * 1.2)}" r="${n((0.5 + hash(o.seed + i)) * 0.55 * s)}" fill="#fff6dc" opacity=".9"/>`;
  return g.join("") + h;
}
const rotPt = (p, c, a) => { const r = a * Math.PI / 180, dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)]; };

// ---------------- light helpers (section 5; every call returns screen-space svg in screen blend; put the result in `light`, never inside a layer()) ----------------
// radii are world px at zoom 1 (multiplied by C.z here); `at` = a world point (home-frame px).
const blobs = (C, at, radii, col, alphas, seed, sq = 1, a = 1) => lightBlobs(...toScreen(C, at), radii.map((r) => r * C.z), col, alphas.map((v) => v * a), seed, sq);
const poly = (C, pts, col, a) => `<path d="${PD(pts.map((p) => toScreen(C, p)))}" fill="${col}" opacity="${n(a)}" style="mix-blend-mode:screen"/>`;
export const LIGHT = {
  // FIRE(f): lampPool [1200,760,420] x [.10 .14 .20] x f. o { k: radius scale 1, sq: squash 1, a: extra alpha 1 }
  fire: (C, at, f, o = {}) => (f <= 0.01 ? "" : blobs(C, at, [1200, 760, 420].map((r) => r * (o.k ?? 1)), M.lampPool, [0.1, 0.14, 0.2], 41, o.sq ?? 1, f * (o.a ?? 1))),
  // HAND: outer ring gloryRoot .03 + glory [.04 .06] at [900 700]; blobs wider than 70 % of the frame at the current zoom are dropped; o { a 1, dx 0 (px toward the 4 lit fingers), table: true -> squash .45 + wall pool at o.wall [520,300] glory [.10 .14], gutter 0..1, k 1 }
  hand: (C, at, o = {}) => {
    const g = o.gutter ?? 0, rk = (1 - 0.15 * g) * (o.k ?? 1), ak = (1 - 0.3 * g) * (o.a ?? 1), p = [at[0] + (o.dx ?? 0), at[1]], sq = o.table ? 0.45 : o.sq ?? 1;
    if (ak <= 0.01) return "";
    const cap = 0.7 * W, keep = (r) => r * C.z <= cap, one = (r, col, al, sd, sqq) => (keep(r) ? blobs(C, p, [r], col, [al], sd, sqq, ak) : "");   // a pool, not a veil: no blob wider than 70 % of the frame
    return one(1100 * rk, M.gloryRoot, 0.03, 43, sq) + one(900 * rk, M.glory, 0.04, 44, sq) + one(700 * rk, M.glory, 0.06, 45, sq) + (o.wall && keep(520 * rk) ? blobs(C, o.wall, [520 * rk, 300 * rk].filter((r) => keep(r)), M.glory, [0.1, 0.14].slice(520 * rk * C.z <= cap ? 0 : 1), 46, 1, ak) : "");
  },
  // SPREAD(u 0..1): kind "stair" wash at (150,600) sq 2.2 / "opening" at (150,1800) sq 1.3 (o.at overrides); u ramps the alphas
  spread: (C, kind, u = 1, at) => kind === "stair"
    ? blobs(C, at ?? [150, 600], [600, 360], M.glory, [0.12, 0.18], 46, 2.2, u) + blobs(C, at ?? [150, 600], [700], M.gloryRoot, [0.06], 47, 2.2, u)
    : blobs(C, at ?? [150, 1800], [900, 520, 260], M.glory, [0.1, 0.14, 0.2], 48, 1.3, u),
  // a hand-cut polygon of light (world px points): spill trapezoids, moon shafts, the climbing stair trapezoid
  poly: (C, pts, col, a) => poly(C, pts, col, a),
  // BLAZE(u): [1500 1050 680] blaze [.18 .22 .26] + [1700] blazeEdge .10; o.beams [x,y] -> band [1100] sq .25 alpha .18; o.k 0.6 = the design alphas x .6 (x 1 washed the table to 49 % luminance)
  blaze: (C, at, u, o = {}) => (u <= 0.01 ? "" : ((q) => blobs(C, at, [1500, 1050, 680], M.blaze, [0.18, 0.22, 0.26], 51, 1, q) + blobs(C, at, [1700], M.blazeEdge, [0.1], 52, 1, q) + (o.beams ? blobs(C, o.beams, [1100], M.blaze, [0.18], 53, 0.25, q) : ""))(u * (o.k ?? 0.6))),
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
    const c = [top[0], top[1] + 0.35 * s + (1 - fill) * 1.9 * s * k], liq = mix(M.beer, "#ffcf6a", 0.3);
    g += pf(ellPts(c[0], c[1], 3.9 * s * (1 - (1 - fill) * 0.12), 3.9 * s * k * (1 - (1 - fill) * 0.3)), liq, M.beer, sd + 3, { wob: 0, ink: 2.5 });
    g += stroke(`M${Q([c[0] - 2.4 * s, c[1] - 0.5 * s * k])}Q${Q([c[0] - 0.5 * s, c[1] - 1.4 * s * k])} ${Q([c[0] + 1.6 * s, c[1] - 0.9 * s * k])}`, "#ffe9a8", 0.5 * s, 0.7);
    if (fill > 0.85) { const hc = [c[0], c[1] - 0.45 * s]; g += pf(ellPts(hc[0], hc[1], 3.65 * s, 3.65 * s * k * 0.95), lighter(M.bread, 0.5), M.bread, sd + 4, { wob: 0, ink: 2.5 }); for (let i = 0; i < 5; i++) g += `<circle cx="${n(hc[0] + jit(sd + i, 2.4 * s))}" cy="${n(hc[1] + jit(sd + i + 9, 0.8 * s * k))}" r="${n(0.45 * s)}" fill="#fff6dc" opacity=".8"/>`; }
  }
  let sp = ""; if ((o.spill ?? 0) > 0.02) { const a = o.angle ?? 0, pv = o.pivot ?? [x, y], mo = rotPt([x, y - 14 * s], pv, a), dir = o.dir ?? (Math.sin(a * Math.PI / 180) >= 0 ? 1 : -1); sp = tongue(mo[0], y, dir, s, k, { lobes: 4, len: 26 * o.spill, w0: 3, w1: 8.5 * o.spill, fill: M.beer, edge: "#f0c56a", seed: sd + 20, foam: 6 }); }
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
  let sp = ""; if ((o.spill ?? 0) > 0.02) { const a = o.angle ?? 0, pv = o.pivot ?? [x, y], mo = rotPt([x - 0.5 * s, y - 22 * s], pv, a), dir = o.dir ?? (Math.sin(a * Math.PI / 180) >= 0 ? 1 : -1); sp = tongue(mo[0], y, dir, s, k, { lobes: 3, len: 24 * o.spill, w0: 3, w1: 13.6 * o.spill, fill: M.milk, hi: "#ffffff", seed: sd + 20 }); }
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
// long wavy grain strokes inside a box (dark + light), a seam and knots on wide boards
function woodGrain(x0, y0, x1, y1, seed, o = {}) {
  const cnt = o.count ?? Math.max(6, Math.round((x1 - x0) / 38)), w = o.w ?? 5; let g = "";
  for (let i = 0; i < cnt; i++) {
    const x = lerp(x0, x1, hash(seed + i * 3)), ya = y0 + hash(seed + i * 5) * (y1 - y0) * 0.45, yb = Math.min(y1, ya + (y1 - y0) * (0.35 + 0.6 * hash(seed + i * 7))), am = (o.amp ?? w * 3.2) * (0.4 + hash(seed + i * 9)), h = yb - ya;
    const d = `M${n(x)},${n(ya)}C${n(x + am)},${n(ya + h * 0.33)} ${n(x - am)},${n(ya + h * 0.66)} ${n(x + jit(seed + i, am))},${n(yb)}`;
    g += stroke(d, i % 3 ? M.woodT : lighter(M.wood, 0.28), w * (0.6 + 1.2 * hash(seed + i * 11)), i % 3 ? 0.36 : 0.24);
  }
  for (let i = 0; i < (o.knots ?? 0); i++) { const kx = lerp(x0, x1, 0.2 + 0.6 * hash(seed + 400 + i)), ky = lerp(y0, y1, 0.15 + 0.7 * hash(seed + 410 + i)), r = (o.kr ?? 26) * (0.7 + hash(seed + 420 + i)); for (let j = 0; j < 3; j++) g += `<ellipse cx="${n(kx)}" cy="${n(ky)}" rx="${n(r * (1 - j * 0.3))}" ry="${n(r * 1.9 * (1 - j * 0.3))}" fill="none" stroke="${M.woodT}" stroke-width="${n(w * 0.8)}" opacity="${n(0.45 - j * 0.08)}"/>`; g += `<ellipse cx="${n(kx)}" cy="${n(ky)}" rx="${n(r * 0.28)}" ry="${n(r * 0.5)}" fill="${M.under}" opacity=".5"/>`; }
  if (o.seam != null) { const sx = lerp(x0, x1, o.seam); g += stroke(`M${n(sx)},${n(y0)}V${n(y1)}`, M.ink, w * 1.1, 0.55) + stroke(`M${n(sx + w * 1.4)},${n(y0)}V${n(y1)}`, lighter(M.wood, 0.3), w * 0.6, 0.3); }
  return g;
}
// a fielded panel: recessed frame, 4 bevel strips (lit top-left, dark bottom-right), raised field
function fielded(x0, y0, x1, y1, seed, o = {}) {
  const base = o.fill ?? M.settle, tone = o.tone ?? M.settleT, d0 = o.d0 ?? 8, b = o.b ?? 24, ik = o.ink ?? 3.5;
  const ox0 = x0 + d0, oy0 = y0 + d0, ox1 = x1 - d0, oy1 = y1 - d0, ix0 = ox0 + b, iy0 = oy0 + b, ix1 = ox1 - b, iy1 = oy1 - b;
  let g = pf([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], darker(base, 0.14), tone, seed, { ink: ik, wob: 1.2, per: 90, dabs: o.dabs ?? 24, dl: 50, dw: 4 });
  const strip = (pts, c, sd) => pf(pts, c, tone, seed + sd, { ink: ik * 0.7, wob: 0.6, per: 120, pa: 0.12 });
  g += strip([[ox0, oy0], [ox1, oy0], [ix1, iy0], [ix0, iy0]], lighter(base, 0.2), 1) + strip([[ox0, oy0], [ix0, iy0], [ix0, iy1], [ox0, oy1]], lighter(base, 0.08), 2);
  g += strip([[ox0, oy1], [ix0, iy1], [ix1, iy1], [ox1, oy1]], darker(base, 0.34), 3) + strip([[ox1, oy0], [ox1, oy1], [ix1, iy1], [ix1, iy0]], darker(base, 0.22), 4);
  g += pf([[ix0, iy0], [ix1, iy0], [ix1, iy1], [ix0, iy1]], base, tone, seed + 5, { ink: ik, wob: 1.4, per: 90, dabs: o.dabs ?? 24, dl: 70, dw: 5, pa: 0.22 });
  if ((ix1 - ix0) > 300) g += woodGrain(ix0 + 8, iy0 + 8, ix1 - 8, iy1 - 8, seed + 9, { knots: (iy1 - iy0) > 900 ? 2 : 1, seam: o.seam, w: Math.max(4, (ix1 - ix0) / 130) });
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
    g += fielded(...p(P.u0, 124), ...p(P.u1, 47), sd + 20 + P.u0, { b: 3.3 * s, d0: 0.5 * s, dabs: 40, ink: 6, seam: 0.78 });
    for (let r = 0; r < 4; r++) g += `<circle cx="${n(r % 2 ? p(P.u1, 0)[0] - 1.6 * s : p(P.u0, 0)[0] + 1.6 * s)}" cy="${n(r < 2 ? p(0, 122.5)[1] : p(0, 48.5)[1])}" r="${n(0.7 * s)}" fill="${lighter(M.settle, 0.18)}" stroke="${M.ink}" stroke-width="4"/>`;
    for (let k = 0; k < 7; k++) { const q = p(P.u0 + 4 + k * (P.u1 - P.u0 - 8) / 6, 118.5); g += `<path d="M${n(q[0] - 0.9 * s)},${n(q[1] + 0.8 * s)}Q${n(q[0])},${n(q[1] - 1.4 * s)} ${n(q[0] + 0.9 * s)},${n(q[1] + 0.8 * s)}" fill="none" stroke="${darker(M.settle, 0.42)}" stroke-width="${n(0.5 * s)}" stroke-linecap="round"/>`; }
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

// ---------------- CASEMENT (deep splayed window, 40 x 50 cm glass, 2 x 3 panes, 8 px came) ----------------
// (x, y) = bottom centre of the glass (the sill line), s px/cm wall scale. o { gw, gh px (default 40 s, 50 s), came 8, litSide 1 (right jamb catches the Hand's light) | -1, moon [col 0..1, row 0..1] disc or null,
//   crack 0..1 (a crack across pane [1,1]), inside "" (svg drawn behind the came: B3's cut-outs), glass colour, seed }
// casementGeom(x, y, s, o) -> { gl, gr, gt, gb, cx, cy, pane(c, r) centre, crack: [pts] }
export function casementGeom(x, y, s, o = {}) {
  const gw = o.gw ?? 40 * s, gh = o.gh ?? 50 * s, gl = x - gw / 2, gr = x + gw / 2, gb = y, gt = y - gh;
  const pane = (c, r) => [gl + (c + 0.5) * gw / 2, gt + (r + 0.5) * gh / 3];
  const cp = [[0.62, 0.36], [0.52, 0.47], [0.6, 0.55], [0.47, 0.66], [0.55, 0.78]].map(([a, b]) => [gl + a * gw, gt + b * gh]);   // the crack, in the lower-middle panes
  return { gl, gr, gt, gb, gw, gh, cx: x, cy: (gt + gb) / 2, pane, crack: cp };
}
export function casement(x, y, s, o = {}) {
  const G = casementGeom(x, y, s, o), { gl, gr, gt, gb, gw, gh } = G, sd = o.seed ?? 100, sp = 0.18 * gw, came = o.came ?? 8, ls = o.litSide ?? 1;
  const base = lighter(M.wall, 0.06), oTL = [gl - sp, gt - sp * 0.8], oTR = [gr + sp, gt - sp * 0.8], oBL = [gl - sp, gb + sp * 0.6], oBR = [gr + sp, gb + sp * 0.6];
  let g = pf([oTL, oTR, oBR, oBL], mix(M.wallT, M.under, 0.3), M.wallT, sd, { wob: 1.5, per: 60, ink: 4 });
  g += pf([oTL, oTR, [gr, gt], [gl, gt]], darker(M.wall, 0.3), M.wallT, sd + 1, { wob: 0.8, ink: 3 });
  g += pf([oTL, [gl, gt], [gl, gb], oBL], ls < 0 ? lighter(base, 0.18) : darker(base, 0.18), M.wallT, sd + 2, { wob: 0.8, ink: 3 });
  g += pf([oTR, [gr, gt], [gr, gb], oBR], ls > 0 ? lighter(base, 0.18) : darker(base, 0.18), M.wallT, sd + 3, { wob: 0.8, ink: 3 });
  g += pf([oBL, oBR, [gr + sp * 0.4, gb + sp * 0.1], [gl - sp * 0.4, gb + sp * 0.1]], lighter(M.wall, 0.16), M.wallT, sd + 4, { wob: 0.8, ink: 3.5, pa: 0.14 });   // the deep sill top
  g += `<rect x="${n(gl - 9)}" y="${n(gt - 9)}" width="${n(gw + 18)}" height="${n(gh + 18)}" fill="${M.wood}" stroke="${M.ink}" stroke-width="4"/>`;
  g += `<rect x="${n(gl)}" y="${n(gt)}" width="${n(gw)}" height="${n(gh)}" fill="${o.glass ?? mix(M.sky, M.moonHalo, 0.3)}"/>`;
  g += `<path d="M${n(gl)},${n(gt + gh * 0.5)}L${n(gr)},${n(gt + gh * 0.1)}L${n(gr)},${n(gt)}L${n(gl)},${n(gt)}Z" fill="${M.moonHalo}" opacity=".16"/>`;
  if (o.moor) g += `<path d="M${n(gl)},${n(gt + gh * 0.72)}Q${n(gl + gw * 0.3)},${n(gt + gh * 0.64)} ${n(gl + gw * 0.6)},${n(gt + gh * 0.7)}T${n(gr)},${n(gt + gh * 0.66)}V${n(gb)}H${n(gl)}Z" fill="${M.heath}"/><path d="M${n(gl + gw * 0.15)},${n(gt + gh * 0.22)}h${n(gw * 0.5)}" stroke="${M.moonHalo}" stroke-width="${n(gh * 0.05)}" stroke-linecap="round" opacity=".45"/>`;
  if (o.moon) { const c = [gl + o.moon[0] * gw, gt + o.moon[1] * gh]; g += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(gw * 0.2)}" fill="${M.moonHalo}" opacity=".35"/><circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(gw * 0.12)}" fill="${M.moonDisc}"/>`; }
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const q = G.pane(c, r); g += stroke(`M${Q([q[0] - gw * 0.14, q[1] + gh * 0.08])}l${n(gw * 0.12)},${n(-gh * 0.1)}`, "#ffffff", 5, 0.14); }
  g += o.inside ?? "";
  g += stroke(`M${n(gl + gw / 2)},${n(gt)}V${n(gb)}M${n(gl)},${n(gt + gh / 3)}H${n(gr)}M${n(gl)},${n(gt + 2 * gh / 3)}H${n(gr)}`, M.ink, came + 3) + stroke(`M${n(gl + gw / 2)},${n(gt)}V${n(gb)}M${n(gl)},${n(gt + gh / 3)}H${n(gr)}M${n(gl)},${n(gt + 2 * gh / 3)}H${n(gr)}`, lighter(M.iron, 0.22), came);
  const cr = o.crack ?? 0;
  if (cr > 0.02) { const m = Math.max(2, Math.round(G.crack.length * cr)), pts = G.crack.slice(0, m), d = "M" + pts.map(Q).join("L"); const br = `M${Q(pts[1] ?? pts[0])}l${n(-gw * 0.16)},${n(gh * 0.04)}M${Q(pts[2] ?? pts[0])}l${n(gw * 0.14)},${n(gh * 0.06)}`; g += stroke(d, M.moonCut, 22, 0.28) + stroke(d, M.ink, 15) + stroke(d, M.moonCut, 8) + stroke(br, M.ink, 11) + stroke(br, M.moonCut, 5); }
  return g;
}

// ---------------- HEARTH (stone breast, mouth 150 x 115, mantel 150, crane + kettle, dogs, bellows) ----------------
// (x, y) = mouth centre on the floor, s px/cm. o { sx 1 (horizontal squeeze for an oblique view), fire 0.85 (flame level; <= .3 coals only), t 0, fs (fire size px, 31 s), embers 0..1 (coal bed glow), seed }
// the hearth's own glow blobs are NOT in here (they go in `light`: LIGHT.fire); anchors: mouth centre [x, y - 14 s] = the fire base, mantel y - 150 s.
export function hearth(x, y, s, o = {}) {
  const sx = o.sx ?? 1, X = (u) => x + u * s * sx, V = (v) => y - v * s, f = o.fire ?? 0.85, t = o.t ?? 0, sd = o.seed ?? 80, row = 14, cw = [Math.max(40, 8.5 * s * sx), Math.max(70, 16 * s * sx)];
  const st = { fill: M.stone, tone: M.stoneT, tone2: lighter(M.stone, 0.12), hi: lighter(M.stone, 0.3), lo: M.stoneT, w: cw, j: 1.4 * s / 8, ink: Math.max(3, 0.5 * s) };
  let g = pf([[X(-75), V(0)], [X(75), V(0)], [X(75), V(100)], [X(52), V(113)], [X(-52), V(113)], [X(-75), V(100)]], mix(M.hearth, M.under, 0.55), M.under, sd, { wob: 0.8, ink: 0, pa: 0.4 });
  g += `<path d="${PD([[X(-75), V(70)], [X(75), V(70)], [X(75), V(100)], [X(52), V(113)], [X(-52), V(113)], [X(-75), V(100)]])}" fill="${M.under}" opacity=".45"/>`;
  g += `<path d="${PD([[X(-75), V(0)], [X(75), V(0)], [X(60), V(8)], [X(-60), V(8)]])}" fill="${M.under}" opacity=".6"/>`;
  for (let r = 0; r < 8; r++) { const v0 = r * row, v1 = Math.min(113, v0 + row); g += course(X(-105), X(-75), V(v1), V(v0), sd + r, { ...st, off: r % 2 * 4 * s * sx }) + course(X(75), X(105), V(v1), V(v0), sd + 20 + r, { ...st, off: r % 2 * 3 * s * sx }); }
  g += pf([[X(-84), V(125)], [X(84), V(125)], [X(84), V(113)], [X(-84), V(113)]], M.wood, M.woodT, sd + 40, { wob: 1, per: 80, ink: Math.max(3, 0.5 * s), dabs: 14 });
  for (let r = 0; r < 3; r++) { const v0 = 125 + r * row, v1 = Math.min(150, v0 + row); g += course(X(-105), X(105), V(v1), V(v0), sd + 50 + r, { ...st, off: r * 5 * s * sx }); }
  for (let r = 0; r < 5; r++) { const v0 = 156 + r * row, v1 = v0 + row, hw = 92 - r * 3; g += course(X(-hw), X(hw), V(v1), V(v0), sd + 60 + r, { ...st, off: r * 4 * s * sx }); }
  g += pf([[X(-116), V(154)], [X(116), V(154)], [X(112), V(148)], [X(-112), V(148)]], M.wood, M.woodT, sd + 70, { wob: 0.8, per: 80, ink: Math.max(3, 0.5 * s), dabs: 10 });
  // mantel: 3 plates on edge (blue-banded), 2 candlesticks with unlit candles, a pewter jug
  for (let i = 0; i < 3; i++) { const c = [X(-62 + i * 17), V(154 + 9)]; g += pf(ellPts(c[0], c[1], 8 * s * sx, 8 * s, 14), lighter(M.pewter, 0.2), M.stone, sd + 80 + i, { wob: 0, ink: Math.max(2.5, 0.4 * s) }) + `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(5.2 * s * sx)}" ry="${n(5.2 * s)}" fill="none" stroke="${M.jugBand}" stroke-width="${n(Math.max(2, 0.9 * s))}"/>`; }
  for (const u of [-96, 96]) { g += pf([[X(u - 3.5), V(154)], [X(u + 3.5), V(154)], [X(u + 1), V(166)], [X(u - 1), V(166)]], M.pewter, M.stone, sd + 85 + u, { wob: 0.4, ink: Math.max(2.5, 0.4 * s) }) + pf([[X(u - 1.6), V(166)], [X(u + 1.6), V(166)], [X(u + 1.6), V(178)], [X(u - 1.6), V(178)]], M.sheet, M.sheetT, sd + 87 + u, { wob: 0.3, ink: Math.max(2, 0.35 * s) }); }
  g += pf([[X(40), V(154)], [X(54), V(154)], [X(53), V(165)], [X(50), V(171)], [X(44), V(171)], [X(41), V(165)]], M.pewter, M.stone, sd + 90, { wob: 0.5, ink: Math.max(2.5, 0.4 * s) });
  // inside: crane + kettle, dogs + logs, coals, fire
  const ib = Math.max(4, 0.85 * s), ir = (d) => stroke(d, M.ink, ib + 3) + stroke(d, M.iron, ib) + stroke(d, lighter(M.iron, 0.3), ib * 0.3, 0.6);
  g += ir(`M${Q([X(-68), V(6)])}L${Q([X(-68), V(106)])}`) + ir(`M${Q([X(-68), V(104)])}L${Q([X(14), V(104)])}`) + ir(`M${Q([X(-68), V(78)])}L${Q([X(-6), V(104)])}`) + ir(`M${Q([X(12), V(104)])}L${Q([X(12), V(84)])}`);
  g += pf([[X(0), V(84)], [X(24), V(84)], [X(28), V(70)], [X(26), V(60)], [X(-2), V(60)], [X(-4), V(70)]], M.copper, darker(M.copper, 0.35), sd + 100, { wob: 0.6, ink: Math.max(3, 0.5 * s), pa: 0.3 }) + pf([[X(-4), V(70)], [X(-10), V(77)], [X(-8), V(79)], [X(-1), V(74)]], M.copper, darker(M.copper, 0.35), sd + 101, { wob: 0.3, ink: 2.5 });
  g += stroke(`M${Q([X(1), V(84)])}Q${Q([X(12), V(95)])} ${Q([X(23), V(84)])}`, M.iron, ib * 0.7);
  g += pf([[X(-34), V(14)], [X(34), V(14)], [X(34), V(8)], [X(-34), V(8)]], M.woodT, darker(M.woodT, 0.3), sd + 104, { wob: 1, ink: 0 });
  if (o.embers !== 0) { const em = clamp(o.embers ?? (f > 0.3 ? 0.7 : 1), 0, 1); for (let i = 0; i < 9; i++) { const u = -38 + i * 9.5, c = [X(u), V(5 + (i % 2) * 3)]; g += pf(ellPts(c[0], c[1], 6.2 * s * sx, 3.4 * s, 10), mix(M.ember, M.hearthT, 0.55 - 0.45 * em), M.under, sd + 110 + i, { wob: 0, ink: 2.5 }) + `<path d="M${Q([c[0] - 4 * s * sx, c[1] - 2 * s])}Q${Q([c[0], c[1] - 3.6 * s])} ${Q([c[0] + 4 * s * sx, c[1] - 2 * s])}" fill="none" stroke="${M.blazeEdge}" stroke-width="${n(Math.max(2.5, 0.6 * s))}" opacity="${n(0.35 + 0.5 * em)}" stroke-linecap="round"/>`; } }
  for (const u of [-38, 38]) g += ir(`M${Q([X(u), V(2)])}L${Q([X(u), V(24)])}`) + `<circle cx="${n(X(u))}" cy="${n(V(26))}" r="${n(2.2 * s)}" fill="${M.iron}" stroke="${M.ink}" stroke-width="3"/>`;
  for (let i = 0; i < 2; i++) g += pf(ellPts(X(-14 + i * 28), V(20 + i * 3), 24 * s * sx, 5 * s, 12), M.woodT, darker(M.woodT, 0.4), sd + 120 + i, { wob: 0, ink: Math.max(3, 0.5 * s), pa: 0.3 });
  if (f > 0.3) g += fire(LK, X(0), V(22), o.fs ?? 31 * s, t, clamp(f, 0, 1), sd);
  if (o.bellows !== false) { const bx = X(-122), pts = [[bx, V(88)], [bx + 4 * s * sx, V(96)], [bx + 7 * s * sx, V(80)], [bx + 4 * s * sx, V(58)], [bx - 4 * s * sx, V(62)], [bx - 5 * s * sx, V(80)]]; g += pf(pts, M.settle, M.settleT, sd + 130, { wob: 0.5, ink: Math.max(3, 0.5 * s) }) + ir(`M${Q([bx, V(60)])}L${Q([bx - 1 * s * sx, V(46)])}`) + `<circle cx="${n(bx + 1.5 * s * sx)}" cy="${n(V(98))}" r="${n(1.1 * s)}" fill="${M.iron}"/>`; }
  return g;
}

// ---------------- the far barred door (planks, ledges, Z brace, hinges, latch, bar, horseshoe, lantern, cloak peg): 88 x 185, a stage prop at s ~ 4 in settleSide ----------------
// (x, y) = door centre x, floor y. o { bar 0 (deg: 0 = barred across the hooks at 102 cm, 90 = stowed upright on the pivot), lantern true }
// anchors: pivot staple [x - 52 s, y - 102 s], open hook [x + 52 s, y - 102 s], bar grip knob upright (pivot.x, y - 127 s)
export function doorFar(x, y, s, o = {}) {
  const p = cmP(x, y, s), sd = o.seed ?? 130, ik = Math.max(3, 0.6 * s);
  let g = pf([p(-56, 0), p(56, 0), p(56, 203), p(-56, 203)], mix(M.wall, M.stone, 0.4), M.stoneT, sd, { wob: 1, per: 60, ink: ik, pa: 0.2 });
  g += pf([p(-50, 0), p(50, 0), p(50, 192), p(-50, 192)], M.wood, M.woodT, sd + 1, { wob: 0.8, ink: ik, dabs: 10 });
  for (let i = 0; i < 5; i++) g += pf([p(-44 + i * 17.6, 0), p(-44 + (i + 1) * 17.6, 0), p(-44 + (i + 1) * 17.6, 185), p(-44 + i * 17.6, 185)], i % 2 ? M.door : mix(M.door, M.doorT, 0.25), M.doorT, sd + 2 + i, { wob: 0.6, ink: ik * 0.8, pa: 0.25, dabs: 10 });
  for (const v of [32, 150]) g += pf([p(-44, v + 9), p(44, v + 9), p(44, v - 9), p(-44, v - 9)], M.doorT, darker(M.doorT, 0.3), sd + 10 + v, { wob: 0.6, ink: ik * 0.8 });
  g += pf([p(-40, 41), p(-30, 41), p(40, 141), p(30, 141)], M.doorT, darker(M.doorT, 0.3), sd + 11, { wob: 0.4, ink: ik * 0.8 });
  const ir = (d, w) => stroke(d, M.ink, w + 3) + stroke(d, M.iron, w);
  for (const v of [150, 32]) g += ir(`M${Q(p(44, v))}L${Q(p(2, v))}`, Math.max(5, 2.4 * s)) + `<circle cx="${n(p(44, v)[0])}" cy="${n(p(44, v)[1])}" r="${n(1.8 * s)}" fill="${M.iron}" stroke="${M.ink}" stroke-width="3"/>`;
  g += pf([p(-40, 106), p(-26, 106), p(-26, 98), p(-40, 98)], M.iron, lighter(M.iron, 0.2), sd + 12, { wob: 0.3, ink: 3 }) + ir(`M${Q(p(-38, 103))}L${Q(p(-18, 112))}`, Math.max(4, 1.2 * s));
  // horseshoe over the lintel (open up)
  g += stroke(`M${Q(p(-5, 214))}C${Q(p(-9, 204))} ${Q(p(9, 204))} ${Q(p(5, 214))}`, M.ink, Math.max(6, 2.4 * s) + 3) + stroke(`M${Q(p(-5, 214))}C${Q(p(-9, 204))} ${Q(p(9, 204))} ${Q(p(5, 214))}`, lighter(M.iron, 0.25), Math.max(6, 2.4 * s));
  // unlit lantern left, cloak peg right with a dark cloak
  if (o.lantern !== false) {
    g += ir(`M${Q(p(-80, 170))}L${Q(p(-80, 156))}`, 5) + pf([p(-87, 156), p(-73, 156), p(-75, 130), p(-85, 130)], M.iron, lighter(M.iron, 0.2), sd + 14, { wob: 0.3, ink: ik * 0.7 }) + pf([p(-83, 152), p(-77, 152), p(-77, 134), p(-83, 134)], mix(M.window, M.under, 0.7), M.under, sd + 15, { wob: 0, ink: 0 });
    g += ir(`M${Q(p(70, 150))}L${Q(p(70, 142))}`, 6) + pf([p(64, 146), p(76, 146), p(80, 104), p(60, 100)], M.cloth3, M.cloth3T, sd + 16, { wob: 0.8, ink: ik * 0.8, pa: 0.3 });
  }
  const ang = o.bar ?? 0, pv = p(-52, 102), bar = pf([[pv[0] - 3 * s, pv[1] - 3.2 * s], [pv[0] + 100 * s, pv[1] - 3.2 * s], [pv[0] + 100 * s, pv[1] + 3.2 * s], [pv[0] - 3 * s, pv[1] + 3.2 * s]], lighter(M.wood, 0.05), M.woodT, sd + 17, { wob: 0.6, ink: ik, dabs: 8 }) + `<circle cx="${n(pv[0] + 25 * s)}" cy="${n(pv[1] - 3.2 * s - 1.6 * s)}" r="${n(2.6 * s)}" fill="${M.wood}" stroke="${M.ink}" stroke-width="${n(ik * 0.8)}"/>`;
  g += `<circle cx="${n(pv[0])}" cy="${n(pv[1])}" r="${n(2.6 * s)}" fill="${M.iron}" stroke="${M.ink}" stroke-width="3"/>` + ir(`M${Q(p(52, 109))}L${Q(p(52, 102))}L${Q(p(46, 96))}`, Math.max(4, 1.5 * s)) + tilt(bar, -ang, pv[0], pv[1]);
  return g;
}

export const placeholder = (x, y, w, h, seed = 99) => pf([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], "#8c8c8c", "#707070", seed, { wob: 0, ink: 3 });   // grey slot (B3's cut-outs / gloved arm): base centre (x, y)
// hand-contact anchors (px) for the board's gripTarget: where a hand closes on each held prop (svg2d has no grip bench; contacts are computed from these)
export function grip(kind, x, y, s, o = {}) {
  if (kind === "bucket") return { bail: [x + (o.lean ?? 0) * s, y - (o.bail ?? 30) * s], rim: [x, y - 28 * s] };
  if (kind === "jug") return { handle: [x + 10.8 * s, y - 12 * s], handleTop: [x + 10.5 * s, y - 20 * s], neck: [x, y - 19 * s] };
  if (kind === "mug") return { handle: [x + 10.2 * s, y - 7.5 * s], body: [x, y - 7 * s] };
  return {};
}
export const PROPS = { grip, mug, jug, loaf, bucket, bench, settleFront, settleSide_, settleGeom, casement, casementGeom, hearth, doorFar, fielded, tulip, course, placeholder };

// ---------------- floor + wall helpers ----------------
// flagstones in perspective: rows = y list (top first, growing gaps), vanishing point vp, wF = flag width at the first row; cull = [xmin, xmax] screen px
function flags(rows, vp, wF, seed, cull = [-800, 1900]) {
  const xs = cull; let g = `<path d="${PD([[xs[0], rows[0] - 6], [xs[1], rows[0] - 6], [xs[1], rows[rows.length - 1] + 6], [xs[0], rows[rows.length - 1] + 6]])}" fill="${mix(M.floor, M.floorT, 0.5)}"/>`; const y0r = rows[0], kk = (y) => (y - vp[1]) / (y0r - vp[1]), tones = [M.floor, mix(M.floor, M.floorT, 0.45), lighter(M.floor, 0.07), mix(M.floor, M.wall, 0.1)];
  for (let r = 0; r < rows.length - 1; r++) {
    const ya = rows[r], yb = rows[r + 1], ka = kk(ya), kb = kk(yb), off = (r % 2) * wF * 0.5 + hash(seed + r) * wF * 0.3;
    for (let c = -14; c < 18; c++) {
      const xr0 = vp[0] + c * wF - off, xr1 = xr0 + wF, X = (xr, k) => vp[0] + (xr - vp[0]) * k;
      const q = [[X(xr0, ka), ya], [X(xr1, ka), ya], [X(xr1, kb), yb], [X(xr0, kb), yb]], lo = Math.min(q[0][0], q[3][0]), hi = Math.max(q[1][0], q[2][0]);
      if (hi < cull[0] || lo > cull[1]) continue;
      g += pf(q, tones[Math.floor(hash(seed + r * 31 + c * 7) * tones.length)], M.floorT, seed + r * 50 + c, { wob: 1.8, per: 120, ink: 3.5, pa: 0.2, dabs: 6, dl: 60, dw: 5 });
    }
  }
  return g;
}
// a rag rug oval: braided rings in 5 colours
function rug(cx, cy, rx, ry, seed) {
  const cs = [M.blanket, M.sheet, M.cloth4, M.cloth3, M.pillow]; let g = "";
  for (let i = 0; i < 6; i++) { const f = 1 - i * 0.15; g += pf(ellPts(cx, cy, rx * f, ry * f, 22), cs[i % cs.length], darker(cs[i % cs.length], 0.35), seed + i, { wob: 1.5, per: 80, ink: 3.5, pa: 0.25 }) + `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * (f - 0.07))}" ry="${n(ry * (f - 0.07))}" fill="none" stroke="${M.ink}" stroke-width="5" stroke-dasharray="14 12" opacity=".28"/>`; }
  return g;
}
const wallPoly = (x0, y0, x1, y1, seed, o = {}) => pf([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], o.fill ?? M.wall, o.tone ?? M.wallT, seed, { wob: 0, ink: 0, dabs: o.dabs ?? 70, dl: 90, dw: 8, pa: 0.3 });
// limewash over stone: the wall colour + faint coursing (rows of irregular blocks, drawn as a few thin joints)
function limewash(x0, y0, x1, y1, seed, o = {}) {
  let g = wallPoly(x0, y0, x1, y1, seed, { dabs: o.dabs ?? 80 }); const rh = o.rowH ?? 120;
  for (let r = 0; y0 + r * rh < y1; r++) { const yy = y0 + r * rh + jit(seed + r, 6); g += stroke(`M${n(x0)},${n(yy)}H${n(x1)}`, M.wallT, 4, 0.22); for (let x = x0 + hash(seed + r * 9) * 200; x < x1; x += (o.wmin ?? 160) + hash(seed + r * 31 + Math.floor(x / 90)) * 180) g += stroke(`M${n(x)},${n(yy)}V${n(yy + rh)}`, M.wallT, 4, 0.2); }
  g += patches([x0, y0, x1, y1], [lighter(M.wall, 0.1), M.wallT], seed + 3, 9, 0.22);
  return g;
}
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// ---------------- VIEW settle (FRAME 0): from the hearth, low, looking south at the settle front; s 17.6 px/cm ----------------
// (C, o) o { t 0, fire .85 (light level f), hand 0..1 (the Hand's set fall), handAt [780,700] (world px of the flame row), sweep (0..1: handAt runs R -> L, shot 1), gutter 0..1, blaze 0..1, dark 0..1 (fall -> 0), extra "" }
// back: wall, flags, rag rug; mid: the settle (back panels, heart cut, wings, shawl, patchwork seat, apron); front: ""; light: FIRE + HAND (+ BLAZE)
// A (home px, zoom 1): eye [470,830] (her eye), seat [470,1920] (seat top, front edge), floor 2598, heart, heartH, wingX [0,110], fire [-260,1150], knee, foot [330,2598], thief [1250,1700], rug, panel centres, handAt
export function settle(C, o = {}) {
  const S = 17.6, floorY = 2598, cx = 85 * S, G = settleGeom(cx, floorY, S), f = o.fire ?? 0.85, dk = 1 - (o.dark ?? 0);
  const handAt = o.handAt ?? (o.sweep != null ? [lerp(1000, 200, E(o.sweep)), 700] : [780, 700]);
  let wall = limewash(-1800, -700, 3300, floorY + 40, 11, { rowH: 160 });
  wall += `<path d="${PD([[-1800, 1300], [-250, 1300], [-250, floorY + 40], [-1800, floorY + 40]])}" fill="${M.wallT}" opacity=".25"/>`;
  let floor = flags([floorY, 2700, 2830, 2990, 3190, 3440, 3750, 4100], [540, 1366], 880, 7, [-900, 2000]) + rug(540, 3290, 820, 250, 17);
  floor += `<path d="${PD([[-1800, floorY], [3300, floorY], [3300, floorY + 70], [-1800, floorY + 70]])}" fill="${M.under}" opacity=".45"/>`;
  const mid = settleFront(cx, floorY, S) + (o.extra ?? "");
  const fu = clamp((C.z - 1) / 0.6), fAt = [lerp(-260, C.x - 700 / C.z, fu), lerp(1150, C.y + 200 / C.z, fu)];   // zoomed in: the fire stays off the left edge of the FRAME
  let light = LIGHT.fire(C, fAt, f * dk, { a: 1.45 }) + LIGHT.hand(C, handAt, { a: (o.hand ?? 0) * dk, gutter: o.gutter ?? 0 });
  if (o.blaze) light += LIGHT.blaze(C, handAt, o.blaze);
  const A = { eye: [470, 830], seat: [470, G.seatY], seatY: G.seatY, floor: floorY, flags: floorY, heart: G.heart, heartH: G.heartH, wingX: G.wingX, fire: [-260, 1150], knee: [470, G.seatY], foot: [330, floorY], thief: [1250, 1700], rug: [540, 3290], panels: G.panels.map((q) => q.cx), handAt, s: S };
  return { back: layer(C, 0.85, wall) + layer(C, 1, floor), mid: layer(C, 1, mid), front: "", light, A };
}

// ---------------- VIEW settleSide: the room's west half looking east, medium; s 8 at the settle, flat stage (all floor contacts on y 1760) ----------------
// o { t 0, fire .85 (light + flame level; <= .45 low, .35 embers, .15 coals only), hand 0..1, handAt [260,1150], gutter, doorLight 0..1 (pool on the door's right half, shot 17b), bar 0 (deg: 0 barred .. 90 upright), blaze, dark, extra }
// back: east wall + door + bench + bucket, north wall + hearth, flags, rug; mid: the settle (west end board, patchwork seat, shawl); light
// A: seat [340,1452] front edge top (back of the seat at x 676), seatBack 676, floor 1760, fire [60,1640], fireMouth, thief [230,1760] (stands left of her), door [820,1760], barPivot [612,1352], barHook [1028,1352], bench top [1120,1520], bucket, bucketBail, boots [230,1760]
export function settleSide(C, o = {}) {
  const FY = 1760, S = 8, f = o.fire ?? 0.85, dk = 1 - (o.dark ?? 0), t = o.t ?? 0, handAt = o.handAt ?? [260, 1150];
  const dx = 820, dS = 4, bx = 1130, bench_y = FY, benchTop = FY - 60 * dS;
  let wall = limewash(-600, -800, 1700, FY + 20, 111, { rowH: 110 });
  wall += `<path d="${PD([[-600, -800], [420, -800], [420, FY + 20], [-600, FY + 20]])}" fill="${M.wallT}" opacity=".55"/><path d="M420,-800V${FY + 20}" stroke="${M.ink}" stroke-width="6" opacity=".6"/>`;
  
  // ceiling boards converging on the vanishing point (700, 1366) + the z 360 beam
  for (let i = 0; i < 14; i++) { const xa = 420 + i * 98, xb = xa + 98, X = (x) => 700 + (x - 700) * 2.7; wall += pf([[xa, 860], [xb, 860], [X(xb), 0], [X(xa), 0]], i % 2 ? mix(M.wood, M.under, 0.55) : mix(M.woodT, M.under, 0.4), M.woodT, 115 + i, { wob: 0.8, per: 120, ink: 4, dabs: 10, pa: 0.2 }); }
  wall += `<path d="${PD([[420, 700], [1700, 700], [1700, 860], [420, 860]])}" fill="${M.under}" opacity=".18"/>`;
  wall += pf([[836, 860], [916, 860], [1283, 0], [1067, 0]], M.beam, M.woodT, 112, { wob: 1, per: 90, ink: 5, dabs: 12 });
  // beam furniture: three herb bunches + a flitch of bacon hanging from the beam (z 360) above the door
  [[968, 0, 250], [1016, 1, 290], [1064, 2, 230]].forEach(([hx, i, len]) => { const cols = [M.heathL, M.bread, M.leaf]; wall += stroke(`M${n(hx)},${n(430)}V${n(470)}`, M.woodT, 5) + pf([[hx - 7, 466], [hx + 7, 466], [hx + 26, 466 + len], [hx - 26, 466 + len]], mix(cols[i], M.wallT, 0.2), M.wallT, 130 + i, { wob: 2, per: 40, ink: 3.5, pa: 0.3 }); for (let j = 0; j < 6; j++) wall += `<circle cx="${n(hx + jit(140 + i * 9 + j, 20))}" cy="${n(466 + len * 0.45 + j * (len * 0.08))}" r="${n(8 + hash(150 + j) * 5)}" fill="${i === 1 ? M.bloom : cols[i]}" opacity=".85"/>`; });
  wall += stroke(`M${n(900)},${n(440)}V${n(520)}`, M.woodT, 5) + pf([[868, 520], [934, 520], [942, 680], [926, 760], [880, 756], [862, 650]], mix(M.copper, M.sheet, 0.45), M.blanketT, 160, { wob: 2, per: 40, ink: 4, pa: 0.3 }) + stroke(`M${n(872)},${n(580)}Q${n(900)},${n(560)} ${n(932)},${n(584)}`, M.sheet, 8, 0.7);
  let back = wall + doorFar(dx, FY, dS, { bar: o.bar ?? 0 });
  back += bench(bx, bench_y, dS, { w: 70, k: 0.4 }) + bucket(bx - 22, benchTop - 6, dS, { k: 0.4, bail: 30, lean: 6 });
  back += hearth(60, FY, 6.5, { sx: 0.36, fire: f * dk > 0.3 ? f : 0.3, t, embers: o.embers });
  let floor = flags([FY, 1850, 1960, 2100, 2260, 2450, 2700], [700, 1366], 400, 8, [-900, 1900]) + rug(260, 1960, 360, 70, 18);
  floor += `<path d="${PD([[-600, FY], [1700, FY], [1700, FY + 40], [-600, FY + 40]])}" fill="${M.under}" opacity=".4"/>`;
  const mid = settleSide_(340, FY, S, { dir: 1 }) + (o.extra ?? "");
  let light = LIGHT.fire(C, [60, 1600], f * dk, { a: 1.6 }) + LIGHT.hand(C, handAt, { a: (o.hand ?? 0) * dk, gutter: o.gutter ?? 0 });
  if (o.doorLight) light += blobs(C, [900, 1000], [700, 400], M.glory, [0.12, 0.16], 49, 1, o.doorLight);
  if (o.blaze) light += LIGHT.blaze(C, handAt, o.blaze);
  const pv = [dx - 52 * dS, FY - 102 * dS], hk = [dx + 52 * dS, FY - 102 * dS], bu = [bx - 22, benchTop - 6];
  const A = { seat: [340, FY - 38.5 * S], seatBack: 676, floor: FY, fire: [60, 1640], fireMouth: [60, FY], thief: [230, FY], boots: [230, FY], door: [dx, FY], barPivot: pv, barHook: hk, barKnobUp: [pv[0], FY - 127 * dS], bench: [bx, benchTop], bucket: bu, bucketBail: [bu[0] + 6, bu[1] - 30 * dS], handAt, s: S };
  return { back: layer(C, 1, back) + layer(C, 1, floor), mid: layer(C, 1, mid), front: "", light, A };
}

// ---------------- VIEW table: looking east, high 3/4 down; s 10 at the table front ----------------
// o { t 0, fire .85, hand 0..1, handAt [540,1420], gutter, blaze 0..1 (23-24b), dark 0..1 (25: fall goes to 0 + moon shafts), shaftA .24, window "moon"|"dark", moon true, crack 0..1 (window A), peek "A"|"B"|"AB" (grey cut-out slots),
//   gloved 0|1 (grey arm through A to the Hand), steam 0..1 (bucket), mug {fill 1, angle 0, spill 0, dir 1}, jug {angle 0, spill 0, dir -1}, bucket {water 1, tilt 0, lean 0, bail 30}, extra }
// back: wall, herbs, both casements, bench + bucket; mid: table top (planks), mug, jug, loaf + board + knife, apron; front: runner cloth, grey arm; light
// A: top {back 1240, front 1653, poly}, contact [540,1420], mug [720,1400], jug [360,1380], jugHandle [465,1180], loaf [870,1290], winA {x 1080 (z 70, right)}, winB {x 0 (z 190, left)}, glass rects, crack pts, peekA/peekB slots, arm {from,to},
//   bucket [-300,1516], bucketBail [-300,1246], bench top y 1417..1590, handFloor (where the Hand lies)
export function table(C, o = {}) {
  const t = o.t ?? 0, f = o.fire ?? 0.85, dk = 1 - (o.dark ?? 0), S = 10, WS = 9, k = 0.55, mo = o.mug ?? {}, jo = o.jug ?? {}, bo = o.bucket ?? {};
  const BL = [-120, 1240], BR = [1210, 1240], FR = [1300, 1653], FL = [-210, 1653], GY = 760, gw = 360, gh = 420, xA = 1080, xB = 0;
  const gA = casementGeom(xA, GY, WS, { gw, gh }), gB = casementGeom(xB, GY, WS, { gw, gh }), dark = o.window === "dark";
  const slot = (g) => ({ cx: g.cx, bottom: g.gb, w: 210, h: 290 });
  const inA = /A/.test(o.peek ?? "") ? placeholder(xA, GY - 20, 210, 290, 301) : "", inB = /B/.test(o.peek ?? "") ? placeholder(xB, GY - 20, 210, 290, 302) : "";
  let back = limewash(-1800, -500, 2800, 2400, 201, { rowH: 150, wmin: 220 });
  back += `<path d="${PD([[-1800, -500], [2800, -500], [2800, 90], [-1800, 90]])}" fill="${M.under}" opacity=".4"/>`;
  back += casement(xB, GY, WS, { gw, gh, litSide: 1, moon: o.moon === false ? null : [0.65, 0.22], inside: inB, seed: 210 });
  back += casement(xA, GY, WS, { gw, gh, litSide: -1, moor: true, moon: null, crack: o.crack ?? 0, inside: inA, seed: 220 });
  // herbs between the windows on a peg rail
  back += pf([[330, 292], [750, 292], [750, 312], [330, 312]], M.wood, M.woodT, 230, { wob: 1, ink: 4, dabs: 8 });
  [[420, 0], [540, 1], [660, 2]].forEach(([hx, i]) => {
    const cols = [M.heathL, M.bread, M.leaf]; let b = stroke(`M${n(hx)},312V${n(340)}`, M.rope ?? M.woodT, 6);
    b += pf([[hx - 8, 336], [hx + 8, 336], [hx + 30 + i * 3, 530 + i * 18], [hx - 30 - i * 3, 530 + i * 18]], mix(cols[i], M.wallT, 0.25), M.wallT, 240 + i, { wob: 2, per: 40, ink: 3.5, pa: 0.3 });
    for (let j = 0; j < 7; j++) b += `<circle cx="${n(hx + jit(250 + i * 9 + j, 26))}" cy="${n(430 + j * 18 + jit(260 + j, 8))}" r="${n(9 + hash(270 + j) * 6)}" fill="${i === 1 ? M.bloom : cols[i]}" opacity=".85"/>`;
    b += pf([[hx - 11, 330], [hx + 11, 330], [hx + 8, 352], [hx - 8, 352]], M.sheet, M.sheetT, 280 + i, { wob: 0.4, ink: 2.5 });
    back += b;
  });
  // bench + bucket at the left, behind the table end
  const bY = 1590 + 60 * WS, bkx = -300, bkY = 1590 - 15 * WS * k;
  back += bench(-470, bY, WS, { w: 56, k }) + bucket(bkx, bkY, WS, { k, bail: bo.bail ?? 30, lean: bo.lean ?? 0, water: bo.water ?? 1, tilt: bo.tilt ?? 0, steam: o.steam ?? 0, t, seed: 41 });
  // the table: top plane in planks, front apron, the dark under
  let mid = pf([[FL[0] + 40, FL[1] + 80], [FR[0] - 40, FR[1] + 80], [FR[0] - 40, 2400], [FL[0] + 40, 2400]], mix(M.under, M.floorT, 0.3), M.under, 300, { wob: 0, ink: 0 });
  mid += pf([BL, [BL[0], BL[1] + 50], [FL[0], FL[1] + 88], FL], darker(M.wood, 0.35), M.woodT, 301, { wob: 1, ink: 4 });
  mid += pf([FL, FR, [FR[0], FR[1] + 90], [FL[0], FL[1] + 90]], darker(M.wood, 0.28), M.woodT, 302, { wob: 1.2, per: 100, ink: 4.5, dabs: 20 });
  for (let i = 0; i < 4; i++) {
    const a = i / 4, b = (i + 1) / 4, L = (v, e) => [lerp(BL[0], FL[0], v), lerp(BL[1], FL[1], v)], R = (v) => [lerp(BR[0], FR[0], v), lerp(BR[1], FR[1], v)];
    mid += pf([L(a), R(a), R(b), L(b)], [M.wood, lighter(M.wood, 0.07), mix(M.wood, M.settle, 0.4), lighter(M.wood, 0.03)][i], M.woodT, 310 + i, { wob: 1.2, per: 140, ink: 3.5, pa: 0.25, dabs: 30, dl: 100, dw: 4 });
  }
  const knots = [[200, 1330], [980, 1580], [560, 1560]]; knots.forEach(([kx, ky], i) => { mid += `<ellipse cx="${kx}" cy="${ky}" rx="26" ry="9" fill="${M.woodT}" opacity=".55"/><ellipse cx="${kx}" cy="${ky}" rx="12" ry="4" fill="${M.under}" opacity=".5"/>`; });
  mid += `<path d="${PD([[BL[0], BL[1]], [BR[0], BR[1]], [BR[0], BR[1] + 26], [BL[0], BL[1] + 26]])}" fill="${M.under}" opacity=".32"/>`;   // wall shadow along the back edge
  const J = [360, 1380], Mg = [720, 1400], Lf = [870, 1290];
  mid += loaf(Lf[0], Lf[1], S, { k, seed: 31 });
  mid += `<ellipse cx="${Mg[0] + 14}" cy="${Mg[1] + 6}" rx="62" ry="18" fill="${M.under}" opacity=".4"/>` + mug(Mg[0], Mg[1], S, { k, seed: 11, ...mo });
  mid += `<ellipse cx="${J[0] + 6}" cy="${J[1] + 6}" rx="88" ry="22" fill="${M.under}" opacity=".4"/>` + jug(J[0], J[1], S, { k, seed: 21, ...jo });
  mid += o.extra ?? "";
  // front: runner cloth hanging off the front edge, grey arm through A
  let front = `<path d="${PD([[690, FR[1] - 36], [1010, FR[1] - 36 + 4], [1020, FR[1] + 250], [700, FR[1] + 246]])}" fill="${M.sheet}" stroke="${M.ink}" stroke-width="4"/>`;
  front += pf([[698, FR[1] + 130], [1014, FR[1] + 134], [1018, FR[1] + 190], [702, FR[1] + 186]], M.jugBand, mix(M.jugBand, M.iron, 0.4), 320, { wob: 1, ink: 3, pa: 0.2 });
  for (let i = 0; i < 6; i++) front += `<path d="M${n(720 + i * 52)},${n(FR[1] + 160)}l16,-16l16,16l-16,16Z" fill="${M.sheet}" opacity=".9"/>`;
  for (let i = 0; i < 9; i++) front += stroke(`M${n(710 + i * 38)},${n(FR[1] + 246)}v${n(26 + hash(330 + i) * 14)}`, M.sheet, 7);
  const crk = gA.crack[4], hand = o.handAt ?? [540, 1420], armTo = [hand[0] + 90, hand[1] - 70];
  if (o.gloved) { const ax = armTo[0] - crk[0], ay = armTo[1] - crk[1], L = Math.hypot(ax, ay), nx = -ay / L * 55, ny = ax / L * 55; front += pf([[crk[0] + nx, crk[1] + ny], [armTo[0] + nx * 0.8, armTo[1] + ny * 0.8], [armTo[0] - nx * 0.8, armTo[1] - ny * 0.8], [crk[0] - nx, crk[1] - ny]], "#8c8c8c", "#707070", 340, { wob: 0, ink: 3 }); }
  // light
  const wins = [[xB, 640], [xA, 640]];
  let light = LIGHT.fire(C, [-900, 1000], f * dk, { k: 0.8, a: 1.25 }) + LIGHT.hand(C, hand, { a: (o.hand ?? 0) * dk * (1 - 0.75 * (o.blaze ?? 0)), table: true, wall: [540, 700], gutter: o.gutter ?? 0 });
  if (o.blaze) light += LIGHT.blaze(C, [540, 1250], o.blaze, { beams: [540, 300] });
  if (o.dark) {
    const sa = (o.shaftA ?? 0.24) * o.dark;
    light += LIGHT.dark(C, wins, { a: o.dark });
    for (const [wx, sg] of [[xB, 1], [xA, 1]]) light += LIGHT.shaft(C, [[wx - 180, GY], [wx + 180, GY], [wx + 180 - 330, 1960], [wx - 180 - 330, 1960]], sa) + LIGHT.shaft(C, [[wx - 180, GY], [wx + 180, GY], [wx + 180 - 330, 1960], [wx - 180 - 330, 1960]].map(([a, b]) => [a + 0, b]), 0);
  }
  const A = { top: { back: 1240, front: 1653, poly: [BL, BR, FR, FL] }, contact: [540, 1420], handFloor: [540, 1420], mug: Mg, jug: J, jugHandle: [J[0] + 10.5 * S, J[1] - 20 * S], loaf: Lf, winA: { x: xA, z: 70, glass: [gA.gl, gA.gt, gA.gr, gA.gb] }, winB: { x: xB, z: 190, glass: [gB.gl, gB.gt, gB.gr, gB.gb] }, crack: gA.crack, peekA: [xA, GY - 20, 210, 290], peekB: [xB, GY - 20, 210, 290], arm: { from: crk, to: armTo }, bucket: [bkx, bkY], bucketBail: [bkx + (bo.lean ?? 0) * WS, bkY - (bo.bail ?? 30) * WS], bench: { x: -470, topFront: 1590, topBack: 1417 }, s: S, wallS: WS };
  return { back: layer(C, 1, back), mid: layer(C, 1, mid), front: layer(C, 1, front), light, A };
}

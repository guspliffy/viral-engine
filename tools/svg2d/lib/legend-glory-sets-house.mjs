// Hand of Glory, house views (builder B2, 10 Dec 2026): S1 `door` (+ swing bar), `stairsSide`, `stairsDown`; S2 `chair`.
// Folklore Lechuza look only (paper 4): hand-cut flats, 2-3 tone patches, thin ink, screen-blend light, every colour a LK.M key
// (design/DESIGN-SETS.md sections 1-6). Never crime code.
//
//   import { HOUSE } from "./legend-glory-sets-house.mjs";            (also named exports door, stairsSide, stairsDown, chair, barPose)
//   LK.mood(threat);  const C = camBeats(t, [...]);                    LK = the video's makeLook (B1's `LK`); a view takes it as ARGUMENT
//   const S = HOUSE.door(LK, C, { bar: 0, light: { door: 1 }, t });    -> { back, mid, front, light, A }
//   svg = S.back + S.mid + people + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed)
// Every set is painted in a home frame (1080 x 1920, zoom 1) and `C` = cam(z, x, y) from folklore/sets.mjs. All layers use depth 1 (no
// parallax: contacts stay exact). A (anchors) are in HOME-FRAME px (= screen px at z 1); A.scr = the same points through `toScreen(C)`.
// Light o.light = { fire 0..1 (hearth level f), hand 0..1, spread 0..1, door 0..1, dark 0..1 }: sets draw ONLY beyond the Hand's own
// blobs (section 5). Missing keys = 0. `t` only moves nothing here (sets are still), `seed` offsets every hash.
//
// door(LK, C, o)  s = 7 px/cm. East wall frontal. door leaf x 232-848, floor y 1700, top 405; strap hinges RIGHT, thumb latch LEFT;
//   o: bar 0 (default) | .5 | 1: swing state. 0 = barred (bar horizontal in the R hook), .5 = upright stowed on the pivot,
//        1 = dropped into the R hook again (0 -> .5 his mitten lifts it, .5 -> 1 she drops it); between: angle follows smoothstep.
//      bounce 0 deg: extra degrees BELOW horizontal (the 4 deg BANG overshoot, give it for ~3 frames at bar ~1)
//      jump 0 px: the bar lifts off the hook by this much (shot 18 blows, 3-6 px); dust 0..1 (0): 6 seeded flecks fall from the lintel
//      open 0..1 (0): the leaf swings inward, hinge on the right (foreshortens toward the hinge), up to 78 deg
//      moor: (C) => svg string for the opening (B3's `moor` plate); default a flat night-moor placeholder
//      light: DOOR pool on the door's right half (900, 1000) + shadows thrown left; open = moon wedge on the floor + spill outside
//   A: pivot [176,986] hook [904,986] knob (now) knobUp [176,811] barTip(now) barLen 728 door{x0,x1,y0,y1} latch lantern [60,520]
//      peg [1000,820] bench{x0,x1,top 1280} bucket{x 1180, rim 1126, bail 1070, base 1280} floor 1700 lintel horseshoe dust [x,y]
// stairsSide(LK, C, o)  s = 5 px/cm. Flight in profile rising left -> right: tread i (1..12) top y = 1700 - 105 i, x = -100 + 140 (i-1) .. +140.
//   o: light {hand, spread}; handAt [x,y] (world) for the HAND fall (default [520,1350]); shadow {x,y,h}: her big shadow on the west wall
//      (feet at x,y, h px tall, drawn in `mid` behind the flight); spread = 20b trapezoid height 0..1 climbing the wall + 5 baluster
//      shadows; plus `empty` unused. The camera pans along the flight (waist-up): world is 3800 x 2400, wall everywhere.
//   A: tread(i) -> {x (centre), y (top), x0, x1}; steps 12; rail(x) -> y of the handrail top; newel [-150,1700]; landing [1580,440]; wall
//      surface for the shadow; floor 1700; top{x,y} the upper floor edge
// stairsDown(LK, C, o)  the one wide, s 3.2 px/cm at the settle: pinhole view from the flight (eye 160 cm) looking east. Settle, fire at the
//   left edge, door + bench + bucket + table + both casements on the east wall, foreground rail + treads rising out of the top-left.
//   o: light {fire, spread (stair wash 0..1), hand}; settle/table/mug are simple stand-ins (B1's `settle` props are NOT imported)
//   A: girlHead [x,y] thief [x,y] fire [x,y] door{..} table mug jug settleSeat floor(at the settle) k child/man px per head height at the settle
// chair(LK, C, o)  S2 upstairs room, s = 7, k_man 183. Wing chair 3/4 facing screen left at x 560, seat y 1295, floor y 1640. The gun on two
//   pegs at 135 cm (y 695: reach 135 works; the gun runs ABOVE the seated head, which must sit <= 128 cm), powder horn on the right peg,
//   moon window (150,900; 240 x 300), snuffed candle on its sill, pipe on a stool, boots, the stairwell opening bottom-left with 5 balusters.
//   o: light {spread (opening glow, his face lit from below-left), dark (moon pool from the window)}
//   A: seat [560,1295] seatH 345 px floor 1640 pegs [[330,695],[960,695]] gun{x0 100,x1 1185,y 695,len 1085} horn window [150,900]
//      opening{x0,x1,y0,y1} stool boots head [520,745] (the asleep head spot) hand rests [..]
import { W, H, n, hash, lerp, clamp, mix, lightBlobs, patches, dabs, wob, smoothPath, ink } from "./folklore/look.mjs";
import { toScreen } from "./folklore/sets.mjs";

// ---------------------------------------------------------------- local helpers (folklore/sets.mjs keeps flat + layer private)
let M = null, ID = 0, SEED = 0;
export const resetIds = () => { ID = 0; };
const DEF = { glory: "#e9d36a", gloryRoot: "#5fb3c4", gloryHalo: "#efe39a", moonCut: "#B8DFFF", moonHalo: "#7E9AD8", lampPool: "#F8A33D", iron: "#2A2433", copper: "#C0643A", pewter: "#A8AEC8", ember: "#E2552A", smoke: "#cfc8dc", settle: "#7A4430", settleT: "#4E2A26", bread: "#C8864A", beer: "#9A6424", jugBand: "#3E5AA8", milk: "#f4f2ec", stone: "#5A6290", stoneT: "#3C4068", heath: "#5A3A6A", heathL: "#8A4E86", track: "#6A5A6E" };
const g = (k) => M[k] ?? DEF[k] ?? "#888888";
const sd = (s) => s + SEED;
const poly = (p) => "M" + p.map((q) => `${n(q[0])},${n(q[1])}`).join("L") + "Z";
const rp = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const lyr = (C, svg, d = 1) => `<g transform="translate(${n(W / 2)},${n(H / 2)}) scale(${n(C.z ** d)}) translate(${n(-(540 + (C.x - 540) * d))},${n(-(960 + (C.y - 960) * d))})">${svg}</g>`;
// a painted flat: hand-cut edge, fill, tone patches (copy of folklore/sets.mjs `flat`, same output)
function flat(pts, fill, tone, seed, o = {}) {
  seed = sd(seed);
  const w = o.wob === 0 ? pts.map((p) => ({ x: p[0], y: p[1] })) : wob(pts, seed, o.wob ?? 3, o.per ?? 70), d = smoothPath(w, true, o.ten ?? 0.15), id = `hs${seed}x${ID++}`;
  const xs = w.map((p) => p.x), ys = w.map((p) => p.y), bx = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"${o.op != null ? ` opacity="${n(o.op)}"` : ""}/><g clip-path="url(#${id})">${patches(bx, [tone, mix(fill, "#ffffff", 0.08)], seed, 3, o.pa ?? 0.18)}${o.dabs ? dabs(bx, o.dabs, seed + 5, [tone, mix(fill, "#000000", 0.15)], o.dl ?? 28, o.dw ?? 5, 0.35) : ""}${o.inner ?? ""}</g>` + (o.ink === 0 ? "" : ink(d, o.ink ?? 1.4, seed, 0.3));
}
const R = (x, y, w, h, fill, tone, seed, o = {}) => flat(rp(x, y, w, h), fill, tone, seed, { wob: 1.6, per: 60, ...o });
const ln = (x1, y1, x2, y2, col, w = 2, op = 1) => `<path d="M${n(x1)},${n(y1)}L${n(x2)},${n(y2)}" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" fill="none" opacity="${n(op)}"/>`;
const ell = (cx, cy, rx, ry, fill, op = 1, extra = "") => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" opacity="${n(op)}" ${extra}/>`;
const circ = (cx, cy, r, fill, op = 1) => ell(cx, cy, r, r, fill, op);
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const R2 = (a, s) => hash(a * 7 + s * 13 + SEED);
// A.scr: every [x,y] entry of A (and one level into plain objects) through the camera
function withScr(C, A) {
  const S = {};
  const walk = (o, out) => { for (const k in o) { const v = o[k]; if (Array.isArray(v) && v.length === 2 && typeof v[0] === "number") out[k] = toScreen(C, v); else if (v && typeof v === "object" && !Array.isArray(v) && typeof v !== "function") { out[k] = {}; walk(v, out[k]); } } };
  walk(A, S); A.scr = S; return A;
}
const L = (o) => ({ fire: 0, hand: 0, spread: 0, door: 0, dark: 0, ...(o.light ?? {}) });
const wallFill = (x0, y0, x1, y1, seed, extra = {}) => flat(rp(x0, y0, x1 - x0, y1 - y0), M.wall, M.wallT, seed, { dabs: 70, dl: 46, dw: 7, ink: 0, pa: 0.2, wob: 0, ...extra });

// ================================================================ door
const BAR_L = 728, BAR_Y = 986, PIV = [176, BAR_Y], HOOK = [904, BAR_Y];
// bar pose: state 0..1 -> angle deg above horizontal (0 barred, 90 upright at .5, 0 dropped at 1)
export function barPose(b, bounce = 0, jump = 0) {
  const u = clamp(b), th = u <= 0.5 ? 90 * E(u / 0.5) : 90 * (1 - E((u - 0.5) / 0.5));
  const a = th - (u > 0.9 ? bounce : 0), r = a * Math.PI / 180;
  return { deg: a, knob: [PIV[0] + 175 * Math.cos(r), PIV[1] - 175 * Math.sin(r) - (a < 4 ? jump : 0)], tip: [PIV[0] + BAR_L * Math.cos(r), PIV[1] - BAR_L * Math.sin(r) - (a < 4 ? jump : 0)] };
}
function barShape(seed, shade) {
  // along +x from the pivot: tail -34 .. BAR_L; thick 54 at the middle, chamfered tip; knob peg at 175; two iron bands
  const body = flat([[-34, -26], [260, -29], [BAR_L - 70, -26], [BAR_L - 6, -18], [BAR_L, 0], [BAR_L - 6, 18], [BAR_L - 70, 26], [260, 29], [-34, 26]], shade ? "#000" : M.wood, M.woodT, seed, { wob: 1.4, per: 90, dabs: shade ? 0 : 26, dl: 90, dw: 3, ink: shade ? 0 : 1.6, pa: 0.22 });
  if (shade) return body;
  const band = (x, w) => R(x, -29, w, 58, g("iron"), M.under, seed + 3, { wob: 0.8, ink: 1 }) + circ(x + w / 2, -14, 3.2, mix(g("iron"), "#fff", 0.3)) + circ(x + w / 2, 14, 3.2, mix(g("iron"), "#fff", 0.3));
  const grain = Array.from({ length: 7 }, (_, i) => ln(-20 + hash(sd(seed + i)) * 40 + i * 98, -12 + hash(sd(seed + i + 9)) * 24, 40 + i * 98 + hash(sd(seed + i + 3)) * 60, -12 + hash(sd(seed + i + 9)) * 24 + 2, M.woodT, 2.2, 0.55)).join("");
  const knob = circ(175, 0, 27, M.wood) + circ(175, 0, 27, "none") + `<circle cx="175" cy="0" r="27" fill="${M.wood}" stroke="${M.ink ?? "#15152B"}" stroke-width="2"/>` + circ(184, 8, 19, M.woodT, 0.5) + circ(168, -8, 9, mix(M.wood, "#fff", 0.3), 0.7);
  return body + grain + band(2, 46) + band(BAR_L - 150, 40) + band(BAR_L - 52, 34) + knob;
}
function door(LK, C, o = {}) {
  M = LK.M; SEED = o.seed ?? 0; ID = 0;
  const Lt = L(o), open = clamp(o.open ?? 0), phi = open * 78 * Math.PI / 180, bp = barPose(o.bar ?? 0, o.bounce ?? 0, o.jump ?? 0);
  const X0 = 232, X1 = 848, Y0 = 405, FL = 1700, XF = X1 - (X1 - X0) * Math.cos(phi), YC = 1052, kf = 1 + 0.1 * Math.sin(phi);
  const Lp = (u, v) => { const k = lerp(kf, 1, u); return [lerp(XF, X1, u), YC + (Y0 + v * (FL - Y0) - YC) * k]; };
  const I = M.ink ?? "#15152B";
  // ---- back: ceiling, wall, footing, floor
  let back = wallFill(-700, -300, 1800, 1700, 1);
  back += flat(rp(-700, -300, 2500, 420), M.under, M.beam, 2, { wob: 0, ink: 0, pa: 0.3 }) + R(-700, 96, 2500, 44, M.beam, M.woodT, 3, { wob: 2, per: 120, dabs: 30, dl: 120, dw: 3 });
  for (let i = 0; i < 9; i++) back += ln(-600 + i * 270 + hash(sd(i)) * 80, 100, -560 + i * 270 + hash(sd(i)) * 80, 138, M.under, 3, 0.5);
  // exposed stone patches in the limewash (hand-placed) and the stone footing
  for (const [x, y, w, h, s] of [[-330, 700, 230, 160, 11], [1230, 560, 180, 210, 12], [660, 1160, 0, 0, 0]]) if (w) back += flat([[x, y], [x + w * 0.6, y - 14], [x + w, y + 20], [x + w - 20, y + h], [x + 10, y + h - 10]], M.stone, M.stoneT, s, { dabs: 12, dl: 34, dw: 6, pa: 0.3 }) + [0.33, 0.66].map((u) => ln(x + 6, y + h * u, x + w - 14, y + h * u + 4, M.stoneT, 3, 0.7)).join("");
  back += flat(rp(-700, 1620, 2500, 90), M.stone, M.stoneT, 4, { wob: 2, dabs: 40, dl: 70, dw: 8, pa: 0.25 });
  for (let i = 0; i < 19; i++) back += ln(-660 + i * 130 + hash(sd(i + 40)) * 30, 1626, -660 + i * 130 + hash(sd(i + 40)) * 30, 1700, M.stoneT, 3, 0.7);
  back += flat(rp(-700, 1700, 2500, 400), M.floor, M.floorT, 5, { wob: 0, ink: 0, dabs: 40, dl: 90, dw: 8, pa: 0.25 });
  for (const yy of [1738, 1796, 1868]) back += ln(-700, yy, 1800, yy + 2, M.floorT, 5, 0.8);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const x = -640 + i * 200 + (r % 2) * 100 + hash(sd(r * 20 + i)) * 24; back += ln(x, [1700, 1738, 1796][r], x - 14 + r * 6, [1738, 1796, 1868][r], M.floorT, 4, 0.8); }
  // herb bunches on the beam (two), horseshoe, lantern + hook
  const herb = (x, s) => { let h = ln(x, 138, x, 168, M.woodT, 3); for (let i = 0; i < 9; i++) h += `<path d="M${n(x)},${n(168)} q${n((hash(sd(s + i)) - 0.5) * 70)},${n(40 + hash(sd(s + i + 3)) * 70)} ${n((hash(sd(s + i)) - 0.5) * 100)},${n(100 + hash(sd(s + i + 5)) * 100)}" stroke="${i % 3 ? M.cloth4 : M.cloth4T}" stroke-width="${n(9 + hash(sd(s + i)) * 6)}" stroke-linecap="round" fill="none"/>`; return h; };
  back += herb(360, 20) + herb(730, 60);
  const shoe = `<path d="M-38,0 C-48,-50 -22,-92 0,-96 C22,-92 48,-50 38,0 L22,0 C28,-44 12,-70 0,-72 C-12,-70 -28,-44 -22,0 Z" fill="${g("iron")}" stroke="${I}" stroke-width="2"/>` + [-30, -36, -33, 30, 36, 33].map((x, i) => circ(x * 0.97, -12 - (i % 3) * 22, 3, mix(g("iron"), "#fff", 0.35))).join("");
  back += `<g transform="translate(540,300) scale(1.25)">${shoe}</g>`;
  // lantern, unlit (60,520): hook bracket, ring, horn cage
  back += R(24, 412, 76, 16, M.wood, M.woodT, 30, { wob: 1 }) + ln(62, 428, 62, 462, g("iron"), 5) + circ(62, 468, 9, "none") + `<circle cx="62" cy="470" r="11" fill="none" stroke="${g("iron")}" stroke-width="5"/>`
    + flat([[18, 500], [106, 500], [100, 612], [24, 612]], M.windowT, M.under, 31, { wob: 1.2, op: 1 }) + [28, 62, 96].map((x) => ln(x, 496, x - (x - 62) * 0.06, 614, g("iron"), 5)).join("") + R(10, 484, 104, 16, g("iron"), M.under, 32, { wob: 0.8 }) + R(18, 610, 88, 14, g("iron"), M.under, 33, { wob: 0.8 })
    + flat([[30, 520], [94, 520], [90, 600], [34, 600]], mix(M.windowT, "#ffffff", 0.1), M.window, 34, { wob: 0.8, ink: 0 }) + ln(62, 520, 62, 600, mix(g("iron"), "#fff", 0.2), 2, 0.5);
  // ---- mid: jambs, lintel, leaf or opening, bar hardware, bench + bucket, cloak peg
  let mid = "";
  const jamb = R(206, 365, 26, FL - 365, M.wood, M.woodT, 40, { wob: 1.2, dabs: 8, dl: 70, dw: 3 }) + R(848, 365, 26, FL - 365, M.wood, M.woodT, 41, { wob: 1.2, dabs: 8, dl: 70, dw: 3 });
  const lintel = R(170, 322, 740, 50, M.wood, M.woodT, 42, { wob: 1.6, per: 110, dabs: 22, dl: 120, dw: 3 }) + R(160, 368, 760, 14, M.woodT, M.under, 43, { wob: 1, op: 0.8 });
  const sill = R(196, FL - 2, 690, 22, M.stone, M.stoneT, 44, { wob: 1.2, dabs: 6, dl: 50, dw: 5 });
  // opening (behind the leaf): moor plate clipped, reveal darker on the hinge side
  let opening = "";
  if (open > 0.01) {
    const moorSvg = typeof o.moor === "function" ? o.moor(C) : moorPlaceholder(X0, Y0, X1, FL, M);
    opening += `<clipPath id="hsop"><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${FL - Y0}"/></clipPath><g clip-path="url(#hsop)">${moorSvg}</g>`
      + flat([[X0, Y0], [X0 + 34, Y0 + 20], [X0 + 34, FL - 12], [X0, FL]], M.under, M.beam, 45, { wob: 0.8, ink: 0, op: 0.8 }) + flat([[X0, Y0], [X1, Y0], [X1 - 30, Y0 + 26], [X0 + 34, Y0 + 26]], M.under, M.beam, 46, { wob: 0.8, ink: 0, op: 0.7 });
  }
  // the leaf
  const leafPt = (a) => a.map(([u, v]) => Lp(u, v));
  let leaf = flat(leafPt([[0, 0], [1, 0], [1, 1], [0, 1]]), M.woodT, M.under, 50, { wob: 1.4, ink: 1.6 });
  for (let j = 0; j < 5; j++) {
    const u0 = j / 5 + 0.004, u1 = (j + 1) / 5 - 0.004, c = mix(M.wood, M.woodT, [0.1, 0.35, 0.0, 0.28, 0.16][j]);
    leaf += flat(leafPt([[u0, 0.005], [u1, 0.005], [u1, 0.995], [u0, 0.995]]), c, M.woodT, 51 + j, { wob: 1.2, per: 120, dabs: 18, dl: 120, dw: 3, pa: 0.25 });
    const gp = Lp(u0, 0.01), gq = Lp(u0, 0.99); leaf += ln(gp[0], gp[1], gq[0], gq[1], M.under, 3, 0.7);
    for (let q = 0; q < 2; q++) { const kx = Lp(u0 + 0.05 + hash(sd(j * 3 + q)) * 0.1, 0.3 + hash(sd(j + q * 7)) * 0.5); leaf += ell(kx[0], kx[1], 8, 22, M.woodT, 0.5); }
  }
  const ledge = (v0, v1, s) => flat(leafPt([[0.0, v0], [1, v0], [1, v1], [0.0, v1]]), mix(M.wood, M.woodT, 0.22), M.woodT, s, { wob: 1.2, per: 110, dabs: 10, dl: 100, dw: 3 });
  leaf += ledge(0.075, 0.145, 60) + ledge(0.855, 0.925, 61);
  leaf += flat(leafPt([[0.03, 0.855], [0.1, 0.89], [0.99, 0.145], [0.92, 0.11]]), mix(M.wood, M.woodT, 0.15), M.woodT, 62, { wob: 1, per: 140, dabs: 8, dl: 100, dw: 3 });
  // strap hinges (right) with pintles, thumb latch + keeper (left)
  for (const v of [0.11, 0.89]) {
    leaf += flat(leafPt([[1.02, v - 0.03], [0.62, v - 0.012], [0.52, v], [0.62, v + 0.012], [1.02, v + 0.03]]), g("iron"), M.under, 63, { wob: 0.8, per: 60 });
    for (const u of [0.95, 0.82, 0.7]) { const p = Lp(u, v); leaf += circ(p[0], p[1], 4.2, mix(g("iron"), "#fff", 0.35)); }
    const p = Lp(1.0, v); leaf += R(p[0] - 6, p[1] - 30, 24, 60, g("iron"), M.under, 64, { wob: 0.5 });
  }
  { const a = Lp(0.09, 0.595), b = Lp(0.33, 0.6), c = Lp(0.21, 0.645); leaf += flat(rp(a[0] - 4, a[1] - 15, b[0] - a[0] + 8, 28), g("iron"), M.under, 65, { wob: 0.6 }) + circ(b[0] - 20, b[1] - 1, 7, mix(g("iron"), "#fff", 0.3)) + R(c[0] - 15, c[1], 30, 40, g("iron"), M.under, 66, { wob: 0.5 }) + R(a[0] - 16, a[1] - 30, 28, 70, g("iron"), M.under, 67, { wob: 0.5 }); }
  const doorway = open > 0.01 ? opening + jamb + lintel + sill : jamb + lintel + sill;
  mid += (open > 0.01 ? "" : "") + (open > 0.01 ? "" : "");
  // door shadow on the wall edge + the bar's hardware: pivot cleat + staple (left), hook cleat + cup (right)
  const cleat = (x, s) => R(x, 922, 76, 128, M.wood, M.woodT, s, { wob: 1.2, dabs: 8, dl: 60, dw: 3 });
  const cleats = cleat(138, 70) + cleat(876, 71);
  const cup = (x) => `<path d="M${x - 34},${HOOK[1] - 12} L${x - 34},${HOOK[1] + 40} Q${x},${HOOK[1] + 64} ${x + 34},${HOOK[1] + 40} L${x + 34},${HOOK[1] - 12} L${x + 20},${HOOK[1] - 12} L${x + 18},${HOOK[1] + 28} Q${x},${HOOK[1] + 42} ${x - 18},${HOOK[1] + 28} L${x - 20},${HOOK[1] - 12} Z" fill="${g("iron")}" stroke="${I}" stroke-width="2"/>` + circ(x - 27, HOOK[1] - 4, 3.6, mix(g("iron"), "#fff", 0.35)) + circ(x + 27, HOOK[1] - 4, 3.6, mix(g("iron"), "#fff", 0.35));
  const barSvg = (shade) => `<g transform="translate(${n(PIV[0])},${n(PIV[1] - (bp.deg < 4 ? (o.jump ?? 0) : 0))}) rotate(${n(-bp.deg)})">${barShape(80, shade)}</g>`;
  const dir = hash(sd(1)) > 2 ? 1 : -1;
  const barShadow = `<g transform="translate(-26,20)" opacity="0.38">${barSvg(true).replace(/fill="#000"/g, `fill="${M.under}"`)}</g>`;
  const staple = `<path d="M${PIV[0] - 26},${PIV[1] - 36} L${PIV[0] - 26},${PIV[1] + 36} L${PIV[0] + 26},${PIV[1] + 36} L${PIV[0] + 26},${PIV[1] - 36}" fill="none" stroke="${g("iron")}" stroke-width="12" stroke-linejoin="round"/>` + circ(PIV[0], PIV[1], 9, mix(g("iron"), "#fff", 0.3));
  const hookFront = `<path d="M${HOOK[0] - 36},${HOOK[1] + 8} Q${HOOK[0]},${HOOK[1] + 70} ${HOOK[0] + 36},${HOOK[1] + 8} L${HOOK[0] + 36},${HOOK[1] + 38} Q${HOOK[0]},${HOOK[1] + 70} ${HOOK[0] - 36},${HOOK[1] + 38} Z" fill="${g("iron")}" stroke="${I}" stroke-width="2"/>`;
  // dust flecks: 6 seeded, fall from the lintel (o.dust 0..1)
  let dust = "";
  if ((o.dust ?? 0) > 0) for (let i = 0; i < 6; i++) { const dx = 300 + hash(sd(900 + i)) * 440, fall = o.dust * (120 + hash(sd(910 + i)) * 160), life = 1 - o.dust * 0.5; dust += `<path d="M${n(dx)},${n(372 + fall)} l${n(5 + hash(sd(920 + i)) * 5)},${n(-2)} l${n(-3)},${n(8)}Z" fill="${mix(M.wall, "#ffffff", 0.55)}" opacity="${n(0.9 * life)}"/>`; }
  // bench + bucket (x 1180; B1 owns the settle-set bucket/bench, these are stand-ins at the door's scale)
  let bench = R(990, 1280, 400, 30, M.wood, M.woodT, 72, { wob: 1.2, dabs: 12, dl: 100, dw: 3 }) + R(1010, 1308, 30, 392, M.woodT, M.under, 73, { wob: 1 }) + R(1340, 1308, 30, 392, M.woodT, M.under, 74, { wob: 1 }) + R(1010, 1480, 360, 20, M.woodT, M.under, 75, { wob: 1 });
  bench += ell(1180, 1306, 130, 10, M.under, 0.35);
  const bk = flat([[1089, 1126], [1271, 1126], [1259, 1280], [1101, 1280]], M.wood, M.woodT, 76, { wob: 1, dabs: 14, dl: 120, dw: 3 }) + [1160, 1198].map((y) => R(1089 + (y - 1126) * 0.08, y, 182 - (y - 1126) * 0.16, 14, g("iron"), M.under, 77 + y, { wob: 0.6 })).join("") + ell(1180, 1126, 91, 17, M.woodT) + ell(1180, 1129, 78, 11, mix(g("pewter"), M.sky, 0.55)) + ell(1160, 1127, 32, 4, mix(g("pewter"), "#ffffff", 0.45), 0.7) + `<path d="M1092,1124 Q1180,1000 1268,1124" fill="none" stroke="${g("iron")}" stroke-width="7"/>` + circ(1092, 1124, 6, g("iron")) + circ(1268, 1124, 6, g("iron"));
  // peg + a short cloak (x 1000, y 820), its hem short of the bench
  const cloak = flat([[974, 836], [1076, 842], [1100, 1060], [1090, 1190], [1010, 1200], [990, 1100], [960, 1000]], M.cloth3, M.cloth3T, 78, { wob: 2, per: 60, dabs: 12, dl: 90, dw: 7, pa: 0.25 }) + [1010, 1040, 1070].map((x, i) => ln(x, 860, x + (i - 1) * 8, 1180, M.cloth3T, 5, 0.55)).join("") + R(990, 812, 26, 38, M.wood, M.woodT, 79, { wob: 0.8 }) + circ(1003, 822, 17, M.wood) + circ(1003, 822, 17, "none");
  mid = cleats + doorway + (open > 0.01 ? "" : "") ;
  // order: opening + frame first, then the leaf over it
  mid = cleats + (open > 0.01 ? opening : "") + jamb + lintel + sill + leaf + bench + bk + cloak + cup(HOOK[0]);
  // the leaf must sit between jambs and over the opening, bar over the leaf
  mid += barShadow + barSvg(false) + staple + (bp.deg < 4 ? hookFront : "") + dust;
  // ---- light
  let light = "";
  const f = Lt.fire, hd = Lt.hand, dr = Lt.door, dk = Lt.dark;
  if (f > 0) light += lightBlobs(-520, 1250, [1200, 760, 420], g("lampPool"), [0.1 * f, 0.14 * f, 0.2 * f].map((a) => a * 0.8), sd(101), 1);
  if (hd > 0) light += lightBlobs(1420, 1300, [1100], g("gloryRoot"), [0.06 * hd], sd(102), 1) + lightBlobs(1420, 1300, [900, 700], g("glory"), [0.08 * hd, 0.1 * hd], sd(103), 1);
  if (dr > 0) {
    light += lightBlobs(900, 1000, [700, 400], g("glory"), [0.12 * dr, 0.16 * dr], sd(104), 1);
    // shadows thrown left: the strap hinge + the bar's hook cleat + the cloak, soft dark on the planks
    light += `<g opacity="${n(0.2 * dr)}">${flat([[860, 1290], [820, 1700], [760, 1700], [810, 1290]], M.under, M.under, 105, { wob: 0, ink: 0 })}</g>`;
  }
  if (dk > 0) light += lightBlobs(1350, 1000, [520, 330], g("moonHalo"), [0.18 * dk, 0.25 * dk], sd(106), 1);
  if (open > 0.01) {
    // moon wedge on the floor inside + the spill just outside, both hand-cut trapezoids
    const w = open;
    light += `<path d="${poly([[X0 + 20, FL + 4], [X1 - 20, FL + 4], [X1 + 220 * w, 1920], [X0 - 160 * w, 1920]])}" fill="${g("moonCut")}" opacity="${n(0.12 * w)}" style="mix-blend-mode:screen"/>`;
    if (dr > 0) light += `<g clip-path="url(#hsop)"><path d="${poly([[X0 + 60, FL], [X1 - 100, FL], [X1 - 30, 1480], [X0 - 40, 1480]])}" fill="${mix(g("lampPool"), g("glory"), 0.5)}" opacity="${n(0.18 * dr)}" style="mix-blend-mode:screen"/></g>`;
  }
  const A = { pivot: PIV, hook: HOOK, knobUp: [PIV[0], PIV[1] - 175], knob: bp.knob, barTip: bp.tip, barLen: BAR_L, barDeg: bp.deg, door: { x0: X0, x1: X1, y0: Y0, y1: FL, cx: 540 }, hinge: [X1, 520], latch: [Lp(0.2, 0.6)[0], Lp(0.2, 0.6)[1]], lantern: [60, 520], peg: [1003, 822], bench: { x0: 990, x1: 1390, top: 1280 }, bucket: { x: 1180, rim: 1126, bail: 1070, base: 1280 }, floor: FL, lintel: [540, 372], horseshoe: [540, 300], dustFrom: [540, 372], s: 7 };
  return { back: lyr(C, back), mid: lyr(C, mid), front: "", light: lyr(C, light), A: withScr(C, A) };
}
function moorPlaceholder(x0, y0, x1, y1, M) {
  const hz = y0 + (y1 - y0) * 0.62;
  return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${M.sky}"/><rect x="${x0}" y="${y0 + 300}" width="${x1 - x0}" height="${hz - y0 - 300}" fill="${M.skyLow ?? M.skyT}" opacity="0.7"/>${circ(700, y0 + 200, 70, g("moonDisc") ?? "#B3D3DA", 0.9)}<rect x="${x0}" y="${hz}" width="${x1 - x0}" height="${y1 - hz}" fill="${g("heath")}"/><path d="M${x0 + 200},${y1} L${(x0 + x1) / 2 - 10},${hz} L${(x0 + x1) / 2 + 20},${hz} L${x1 - 160},${y1}Z" fill="${g("track")}"/>`;
}

export const HOUSE = { door };
export { door };

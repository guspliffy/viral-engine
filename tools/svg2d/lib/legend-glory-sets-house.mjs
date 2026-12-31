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
//   Pinhole camera at (x 45, y 160, z 250) cm, pitched down 20 deg, F 800 px, principal point (640, 880): north = screen left. o: light {fire, spread
//   (stair wash 0..1), hand}; B1's bench/bucket/mug/jug/loaf/settleSide_ drawn at projected points (table + settle top local boxes), flags + rug + clock local (B1's props ARE imported: bench, bucket, mug, jug, loaf, settleSide_). The settle
//   (z 320-375) hides the left half of the door: at z 250 the door sits right behind its far end.
//   A (screen px at z 1): girlHead girlSeat thief (feet) thiefHead fire door{a,b} table mug jug bench bar{pivot,hook} window[2] kChild kMan floorAtSettle
// chair(LK, C, o)  S2 upstairs room, s = 7, k_man 183. Wing chair 3/4 facing screen left at x 560, seat y 1295, floor y 1640. The gun on two
//   pegs at 160 cm (y 520, fix batch: gun axis y 496, lowest point 542, clears the crown by >= 100 px; he takes it with `point`), powder horn on the right peg,
//   moon window (150,900; 240 x 300), snuffed candle on its sill, pipe on a stool, boots, the stairwell opening bottom-left with 5 balusters.
//   o: light {spread (opening glow, his face lit from below-left), dark (moon pool from the window)}
//   A: seat [560,1295] seatH 345 px floor 1640 pegs [[330,520],[960,520]] gun{x0 100,x1 1185,y 496,len 1085} backTop [770,700] horn window [150,900]
//      opening{x0,x1,y0,y1} stool boots head [520,745] (the asleep head spot) hand rests [..]
import { W, H, n, hash, lerp, clamp, mix, lightBlobs, patches, dabs, wob, smoothPath, ink } from "./folklore/look.mjs";
import { toScreen } from "./folklore/sets.mjs";
import { mug as B1mug, jug as B1jug, loaf as B1loaf, bucket as B1bucket, bench as B1bench, settleSide_ as B1settleSide } from "./legend-glory-sets.mjs";   // B1's props: one look for the whole kitchen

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
  const knob = `<circle cx="175" cy="0" r="27" fill="${M.wood}" stroke="${M.ink ?? "#15152B"}" stroke-width="2"/>` + circ(184, 8, 19, M.woodT, 0.5) + circ(168, -8, 9, mix(M.wood, "#fff", 0.3), 0.7);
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
  const herb = (x, s) => {   // dried herb bunch: tied neck, ragged drooping stems in 3 dry colours, a few seed heads (not a tree: no apex up)
    let h = ln(x, 138, x, 170, M.woodT, 3) + R(x - 11, 166, 22, 12, M.woodT, M.under, s + 1, { wob: 0.6 });
    for (let i = 0; i < 12; i++) { const a = (hash(sd(s + i)) - 0.5) * 1.5, L = 90 + hash(sd(s + i + 3)) * 90, c = [M.thatch, M.cloth4, M.sheetT, M.thatchT][i % 4]; h += `<path d="M${n(x)},${n(176)} q${n(Math.sin(a) * L * 0.5)},${n(L * 0.5)} ${n(Math.sin(a) * L * 0.9)},${n(L)}" stroke="${c}" stroke-width="${n(7 + hash(sd(s + i + 5)) * 6)}" stroke-linecap="round" fill="none"/>` + circ(x + Math.sin(a) * L * 0.9, 176 + L, 6 + hash(sd(s + i + 7)) * 4, i % 3 ? M.pillow : M.thatchT, 0.9); }
    return h;
  };
  back += herb(380, 20) + herb(720, 60);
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
  let leaf = flat(leafPt([[0, 0], [1, 0], [1, 1], [0, 1]]), M.doorT, M.under, 50, { wob: 1.4, ink: 1.6 });
  for (let j = 0; j < 5; j++) {
    const u0 = j / 5 + 0.004, u1 = (j + 1) / 5 - 0.004, c = j % 2 ? M.door : mix(M.door, M.doorT, 0.25);
    leaf += flat(leafPt([[u0, 0.005], [u1, 0.005], [u1, 0.995], [u0, 0.995]]), c, M.doorT, 51 + j, { wob: 1.2, per: 120, dabs: 18, dl: 120, dw: 3, pa: 0.25 });
    const gp = Lp(u0, 0.01), gq = Lp(u0, 0.99); leaf += ln(gp[0], gp[1], gq[0], gq[1], M.doorT, 3.5, 0.8);
    for (let q = 0; q < 2; q++) { const kx = Lp(u0 + 0.05 + hash(sd(j * 3 + q)) * 0.1, 0.3 + hash(sd(j + q * 7)) * 0.5); leaf += ell(kx[0], kx[1], 8, 22, M.doorT, 0.5); }
  }
  const ledge = (v0, v1, s) => flat(leafPt([[0.0, v0], [1, v0], [1, v1], [0.0, v1]]), M.doorT, M.under, s, { wob: 1.2, per: 110, dabs: 10, dl: 100, dw: 3 });
  leaf += ledge(0.075, 0.145, 60) + ledge(0.855, 0.925, 61);
  leaf += flat(leafPt([[0.03, 0.855], [0.1, 0.89], [0.99, 0.145], [0.92, 0.11]]), M.doorT, M.under, 62, { wob: 1, per: 140, dabs: 8, dl: 100, dw: 3 });
  // strap hinges (right) with pintles, thumb latch + keeper (left)
  for (const v of [0.11, 0.89]) {
    leaf += flat(leafPt([[1.02, v - 0.03], [0.62, v - 0.012], [0.52, v], [0.62, v + 0.012], [1.02, v + 0.03]]), g("iron"), M.under, 63, { wob: 0.8, per: 60 });
    for (const u of [0.95, 0.82, 0.7]) { const p = Lp(u, v); leaf += circ(p[0], p[1], 4.2, mix(g("iron"), "#fff", 0.35)); }
    const p = Lp(1.0, v); leaf += R(p[0] - 6, p[1] - 30, 24, 60, g("iron"), M.under, 64, { wob: 0.5 });
  }
  { const a = Lp(0.09, 0.595), b = Lp(0.33, 0.6), c = Lp(0.21, 0.645); leaf += flat(rp(a[0] - 4, a[1] - 15, b[0] - a[0] + 8, 28), g("iron"), M.under, 65, { wob: 0.6 }) + circ(b[0] - 20, b[1] - 1, 7, mix(g("iron"), "#fff", 0.3)) + R(c[0] - 15, c[1], 30, 40, g("iron"), M.under, 66, { wob: 0.5 }) + R(a[0] - 16, a[1] - 30, 28, 70, g("iron"), M.under, 67, { wob: 0.5 }); }
  // door shadow on the wall edge + the bar's hardware: pivot cleat + staple (left), hook cleat + cup (right)
  const cleat = (x, s) => R(x, 922, 76, 128, M.wood, M.woodT, s, { wob: 1.2, dabs: 8, dl: 60, dw: 3 });
  const cleats = cleat(138, 70) + cleat(876, 71);
  const cup = (x) => `<path d="M${x - 34},${HOOK[1] - 12} L${x - 34},${HOOK[1] + 40} Q${x},${HOOK[1] + 64} ${x + 34},${HOOK[1] + 40} L${x + 34},${HOOK[1] - 12} L${x + 20},${HOOK[1] - 12} L${x + 18},${HOOK[1] + 28} Q${x},${HOOK[1] + 42} ${x - 18},${HOOK[1] + 28} L${x - 20},${HOOK[1] - 12} Z" fill="${g("iron")}" stroke="${I}" stroke-width="2"/>` + circ(x - 27, HOOK[1] - 4, 3.6, mix(g("iron"), "#fff", 0.35)) + circ(x + 27, HOOK[1] - 4, 3.6, mix(g("iron"), "#fff", 0.35));
  const barSvg = (shade) => `<g transform="translate(${n(PIV[0])},${n(PIV[1] - (bp.deg < 4 ? (o.jump ?? 0) : 0))}) rotate(${n(-bp.deg)})">${barShape(80, shade)}</g>`;
  const barShadow = `<g transform="translate(-26,20)" opacity="0.38">${barSvg(true).replace(/fill="#000"/g, `fill="${M.under}"`)}</g>`;
  const staple = `<path d="M${PIV[0] - 26},${PIV[1] - 36} L${PIV[0] - 26},${PIV[1] + 36} L${PIV[0] + 26},${PIV[1] + 36} L${PIV[0] + 26},${PIV[1] - 36}" fill="none" stroke="${g("iron")}" stroke-width="12" stroke-linejoin="round"/>` + circ(PIV[0], PIV[1], 9, mix(g("iron"), "#fff", 0.3));
  const hookFront = `<path d="M${HOOK[0] - 36},${HOOK[1] + 8} Q${HOOK[0]},${HOOK[1] + 70} ${HOOK[0] + 36},${HOOK[1] + 8} L${HOOK[0] + 36},${HOOK[1] + 38} Q${HOOK[0]},${HOOK[1] + 70} ${HOOK[0] - 36},${HOOK[1] + 38} Z" fill="${g("iron")}" stroke="${I}" stroke-width="2"/>`;
  // dust flecks: 6 seeded, fall from the lintel (o.dust 0..1)
  let dust = "";
  if ((o.dust ?? 0) > 0) for (let i = 0; i < 6; i++) { const dx = 300 + hash(sd(900 + i)) * 440, fall = o.dust * (120 + hash(sd(910 + i)) * 160), life = 1 - o.dust * 0.5; dust += `<path d="M${n(dx)},${n(372 + fall)} l${n(10 + hash(sd(920 + i)) * 8)},${n(-3)} l${n(-5)},${n(14)}Z" fill="${mix(M.wall, "#ffffff", 0.55)}" opacity="${n(0.9 * life)}"/>`; }
  // bench + bucket (x 1180; B1 owns the settle-set bucket/bench, these are stand-ins at the door's scale)
  const bench = B1bench(1190, FL, 7, {}) + B1bucket(1180, 1280, 7, { bail: 30 });   // B1's props (top 60 cm, 28 cm pail, bail apex 90 cm)
  const bk = "";
  // peg + a short cloak (x 1000, y 820), its hem short of the bench
  const cloak = flat([[974, 836], [1076, 842], [1100, 1060], [1090, 1190], [1010, 1200], [990, 1100], [960, 1000]], M.cloth3, M.cloth3T, 78, { wob: 2, per: 60, dabs: 12, dl: 90, dw: 7, pa: 0.25 }) + [1010, 1040, 1070].map((x, i) => ln(x, 860, x + (i - 1) * 8, 1180, M.cloth3T, 5, 0.55)).join("") + R(990, 812, 26, 38, M.wood, M.woodT, 79, { wob: 0.8 }) + circ(1003, 822, 17, M.wood);
  // order: opening + frame first, then the leaf over it
  mid += cleats + (open > 0.01 ? opening : "") + jamb + lintel + sill + leaf + bench + bk + cloak + cup(HOOK[0]);
  mid += barShadow + barSvg(false) + staple + (bp.deg < 4 ? hookFront : "") + dust;
  // ---- light
  let light = "";
  const f = Lt.fire, hd = Lt.hand, dr = Lt.door, dk = Lt.dark;
  if (f > 0) light += lightBlobs(-520, 1250, [1200, 760, 420], g("lampPool"), [0.1 * f, 0.14 * f, 0.2 * f].map((a) => a * 0.8), sd(101), 1);
  if (hd > 0) light += lightBlobs(1420, 1300, [1100], g("gloryRoot"), [0.06 * hd], sd(102), 1) + lightBlobs(1420, 1300, [900, 700], g("glory"), [0.08 * hd, 0.1 * hd], sd(103), 1);
  if (dr > 0) {
    light += lightBlobs(900, 1000, [700, 400], g("glory"), [0.12 * dr, 0.16 * dr], sd(104), 1);
  }
  if (dk > 0) light += lightBlobs(1350, 1000, [520, 330], g("moonHalo"), [0.18 * dk, 0.25 * dk], sd(106), 1);
  if (open > 0.01) {
    // moon wedge on the floor inside + the spill just outside, both hand-cut trapezoids
    const w = open;
    light += `<path d="${poly([[X0 + 20, FL + 4], [X1 - 20, FL + 4], [X1 + 220 * w, 1920], [X0 - 160 * w, 1920]])}" fill="${g("moonCut")}" opacity="${n(0.12 * w)}" style="mix-blend-mode:screen"/>`;
    if (dr > 0) light += `<g clip-path="url(#hsop)"><path d="${poly([[X0 + 60, FL], [X1 - 100, FL], [X1 - 30, 1480], [X0 - 40, 1480]])}" fill="${mix(g("lampPool"), g("glory"), 0.5)}" opacity="${n(0.18 * dr)}" style="mix-blend-mode:screen"/></g>`;
  }
  const A = { pivot: PIV, hook: HOOK, knobUp: [PIV[0], PIV[1] - 175], knob: bp.knob, barTip: bp.tip, barLen: BAR_L, barDeg: bp.deg, door: { x0: X0, x1: X1, y0: Y0, y1: FL, cx: 540 }, hinge: [X1, 520], latch: [Lp(0.2, 0.6)[0], Lp(0.2, 0.6)[1]], lantern: [60, 520], peg: [1003, 822], bench: { x0: 945, x1: 1435, top: 1280 }, bucket: { x: 1180, rim: 1084, bail: 1070, base: 1280 }, floor: FL, lintel: [540, 372], horseshoe: [540, 300], dustFrom: [540, 372], s: 7 };
  return { back: lyr(C, back), mid: lyr(C, mid), front: "", light: lyr(C, light), A: withScr(C, A) };
}
function moorPlaceholder(x0, y0, x1, y1, M) {
  const hz = y0 + (y1 - y0) * 0.62;
  return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${M.sky}"/><rect x="${x0}" y="${y0 + 300}" width="${x1 - x0}" height="${hz - y0 - 300}" fill="${M.skyLow ?? M.skyT}" opacity="0.7"/>${circ(700, y0 + 200, 70, g("moonDisc") ?? "#B3D3DA", 0.9)}<rect x="${x0}" y="${hz}" width="${x1 - x0}" height="${y1 - hz}" fill="${g("heath")}"/><path d="M${x0 + 200},${y1} L${(x0 + x1) / 2 - 10},${hz} L${(x0 + x1) / 2 + 20},${hz} L${x1 - 160},${y1}Z" fill="${g("track")}"/>`;
}


// ================================================================ stairsSide
const ST = { n: 12, run: 140, rise: 105, ox: -100, oy: 1700 };
const stX0 = (i) => ST.ox + ST.run * (i - 1), stY = (i) => ST.oy - ST.rise * i, nose = (x) => ST.oy - 0.75 * (x - ST.ox);   // nosing line y at x
const railY = (x) => nose(x) - 450;
function childShadow(x, y, h, seed) {
  const k = h / 148, P = (px, py) => [x + px * k, y - py * k];
  const col = mix(M.wall, "#0b0614", 0.62);
  const dress = flat([P(-26, 62), P(26, 62), P(14, 112), P(-14, 112)], col, col, seed + 1, { wob: 1.6, ink: 0, pa: 0.04, op: 0.55 });
  const legs = flat([P(-13, 62), P(-4, 62), P(-6, 0), P(-14, 0)], col, col, seed + 2, { wob: 1, ink: 0, pa: 0.04, op: 0.55 }) + flat([P(4, 62), P(13, 62), P(16, 0), P(7, 0)], col, col, seed + 3, { wob: 1, ink: 0, pa: 0.04, op: 0.55 });
  const torso = flat([P(-14, 112), P(14, 112), P(11, 132), P(-11, 132)], col, col, seed + 4, { wob: 1, ink: 0, pa: 0.04, op: 0.55 });
  const head = ell(...P(0, 141), 10 * k, 12 * k, col, 0.55);
  const arm = flat([P(8, 128), P(14, 125), P(34, 168), P(28, 172)], col, col, seed + 5, { wob: 0.8, ink: 0, pa: 0.04, op: 0.55 });
  const hair = flat([P(-9, 144), P(9, 144), P(12, 120), P(-12, 120)], col, col, seed + 6, { wob: 1, ink: 0, pa: 0.04, op: 0.4 });
  return legs + dress + torso + arm + head + hair;
}
function stairsSide(LK, C, o = {}) {
  M = LK.M; SEED = o.seed ?? 0; ID = 0;
  const Lt = L(o), I = M.ink ?? "#15152B", handAt = o.handAt ?? [520, 1350];
  // ---- back: wall, footing, floor, wall furniture, shadow gradient
  let back = wallFill(-1200, -1000, 3200, 1700, 201, { dabs: 160, dl: 60, dw: 8 });
  for (const [x, y, w, h, s] of [[-220, 420, 220, 170, 211], [1960, 900, 190, 230, 212]]) back += flat([[x, y], [x + w * 0.6, y - 14], [x + w, y + 20], [x + w - 20, y + h], [x + 10, y + h - 10]], M.stone, M.stoneT, s, { dabs: 12, dl: 34, dw: 6, pa: 0.3 });
  back += flat(rp(-1200, 1620, 4400, 90), M.stone, M.stoneT, 204, { wob: 2, dabs: 60, dl: 70, dw: 8, pa: 0.25 });
  for (let i = 0; i < 34; i++) back += ln(-1150 + i * 130 + hash(sd(i + 240)) * 30, 1626, -1150 + i * 130 + hash(sd(i + 240)) * 30, 1700, M.stoneT, 3, 0.7);
  back += flat(rp(-1200, 1700, 4400, 700), M.floor, M.floorT, 205, { wob: 0, ink: 0, dabs: 60, dl: 90, dw: 8, pa: 0.25 });
  for (const yy of [1738, 1796, 1868, 1960, 2080]) back += ln(-1200, yy, 3200, yy + 2, M.floorT, 5, 0.8);
  // peg rail with a cloak and a hat (x 330-640), a framed sampler (no lettering: a painted house), an unlit sconce + candle
  const cloak = flat([[372, 846], [470, 852], [488, 1060], [470, 1160], [392, 1170], [366, 1040]], M.cloth3, M.cloth3T, 220, { wob: 2, per: 60, dabs: 10, dl: 90, dw: 7, pa: 0.25 }) + [398, 428, 456].map((x, i) => ln(x, 870, x + (i - 1) * 6, 1150, M.cloth3T, 5, 0.55)).join("");
  const hat = flat([[560, 842], [640, 842], [628, 786], [600, 758], [572, 786]], M.cloth2T, M.cloth2, 221, { wob: 1, dabs: 6, dl: 40, dw: 5 }) + R(540, 836, 120, 14, M.cloth2T, M.under, 222, { wob: 1 });
  back += R(330, 820, 330, 26, M.wood, M.woodT, 223, { wob: 1.4, dabs: 10, dl: 80, dw: 3 }) + [380, 520, 610].map((x, i) => circ(x, 850, 13, M.wood) + ln(x, 846, x, 880, M.woodT, 8)).join("") + cloak + hat;
  back += R(60, 640, 190, 150, M.wood, M.woodT, 224, { wob: 1.4 }) + R(78, 658, 154, 114, M.sheet, M.sheetT, 225, { wob: 1.2, dabs: 8, dl: 40, dw: 6, ink: 0.8 }) + flat([[110, 750], [110, 706], [155, 674], [200, 706], [200, 750]], M.blanket, M.blanketT, 226, { wob: 1, ink: 0.8 }) + R(143, 718, 24, 32, M.wood, M.woodT, 227, { wob: 0.6 }) + `<path d="M100,676 q20,-14 40,0 q20,-12 40,0" stroke="${M.pillow}" stroke-width="7" fill="none" opacity="0.8"/>`;
  back += R(740, 580, 48, 14, g("iron"), M.under, 228, { wob: 0.6 }) + R(752, 594, 22, 60, M.sheet, M.sheetT, 229, { wob: 0.6 }) + ell(763, 650, 18, 6, M.sheetT) + ln(763, 590, 763, 576, M.under, 3);
  // upstairs: floor slab at the top of the flight, hole edge trimmer on the left, a dark falloff up the stair hall
  back += R(1580, 440, 1700, 135, M.wood, M.woodT, 230, { wob: 2, per: 100, dabs: 30, dl: 120, dw: 4 }) + R(-1200, 440, 1350, 135, M.wood, M.woodT, 231, { wob: 2, per: 100, dabs: 30, dl: 120, dw: 4 }) + R(1580, 575, 1700, 14, M.under, M.under, 232, { wob: 0, ink: 0, op: 0.6 });
  back += `<defs><linearGradient id="hsdk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.under}" stop-opacity="0.62"/><stop offset="0.55" stop-color="${M.under}" stop-opacity="0.18"/><stop offset="1" stop-color="${M.under}" stop-opacity="0"/></linearGradient></defs><rect x="-1200" y="-1000" width="4400" height="1900" fill="url(#hsdk)"/>`;
  // ---- mid: her shadow on the wall (behind the flight), then the stepped flight
  let mid = "";
  if (o.shadow) mid += childShadow(o.shadow.x, o.shadow.y, o.shadow.h, 240);
  let d = `M${ST.ox},${ST.oy}`; for (let i = 1; i <= ST.n; i++) d += ` L${stX0(i)},${stY(i)} L${stX0(i) + ST.run},${stY(i)}`; d += ` L${stX0(ST.n) + ST.run + 60},${stY(ST.n)} L${stX0(ST.n) + ST.run + 60},${stY(ST.n) + 200} L${ST.ox - 200},${ST.oy + 0} Z`;
  // under-stair dark (the stepped solid, drawn first), then the cut string (sawtooth board), then treads + risers on top
  const under = `M${ST.ox - 200},${ST.oy} L${ST.ox},${ST.oy} ` + Array.from({ length: ST.n }, (_, i) => `L${stX0(i + 1)},${stY(i + 1)} L${stX0(i + 1) + ST.run},${stY(i + 1)}`).join(" ") + ` L${stX0(ST.n) + ST.run},${stY(ST.n) + 150} L${stX0(ST.n) + ST.run - 1700},${ST.oy} Z`;
  mid += `<path d="${under}" fill="${M.under}"/>` + `<path d="${under}" fill="${M.floorT}" opacity="0.35"/>`;
  for (let k = 0; k < 6; k++) { const x = 100 + k * 270; mid += ln(x, nose(x) + 40, x, ST.oy, M.beam, 6, 0.55); }
  { const a = -300, b = stX0(ST.n) + ST.run; mid += flat([[a, nose(a) + 28], [b, nose(b) + 28], [b, nose(b) + 205], [a, nose(a) + 205]], mix(M.wood, M.woodT, 0.3), M.woodT, 310, { wob: 1.5, per: 120, dabs: 40, dl: 160, dw: 4, ink: 2, pa: 0.25 }) + ln(a, nose(a) + 60, b, nose(b) + 60, M.woodT, 4, 0.6) + ln(a, nose(a) + 172, b, nose(b) + 172, M.woodT, 4, 0.5); }
  for (let i = 1; i <= ST.n; i++) {
    const x0 = stX0(i), y = stY(i), nx = x0 + ST.run;
    // riser (set back), tread (30 px thick, nose overhang 14), string board stripe below the tread
    mid += flat([[x0 - 14, y - 4], [nx + 14, y - 4], [nx + 14, y + 26], [x0 - 14, y + 26]], mix(M.wood, M.floorT, 0.12 * (i % 3)), M.woodT, 320 + i, { wob: 1, per: 60, dabs: 5, dl: 50, dw: 3, pa: 0.2 }) + ln(x0 - 6, y + 2, nx + 8, y + 2, mix(M.wood, "#ffffff", 0.35), 3, 0.7) + R(x0 + 10, y + 26, ST.run - 4, 8, M.under, M.under, 340 + i, { wob: 0.5, ink: 0, op: 0.5 });
  }
  mid += R(stX0(12) + ST.run - 14, 440, 320, 135, M.wood, M.woodT, 360, { wob: 1.5, dabs: 12, dl: 90, dw: 3 });
  // ---- front: newel posts, balusters, handrail
  let front = "";
  for (let i = 1; i <= ST.n; i++) for (const v of [30, 100]) { const x = stX0(i) + v, yb = stY(i) - 4, yt = railY(x); front += flat([[x - 8, yb], [x + 8, yb], [x + 8, yt + 18], [x - 8, yt + 18]], M.wood, M.woodT, 400 + i * 2 + (v > 50), { wob: 0.8, per: 120, ink: 1.2, pa: 0.12 }); }
  const rl = [[-200, railY(-200)], [1620, railY(1620)]];
  front += `<path d="${poly([[rl[0][0], rl[0][1] - 24], [rl[1][0], rl[1][1] - 24], [rl[1][0], rl[1][1] + 22], [rl[0][0], rl[0][1] + 22]])}" fill="${mix(M.wood, M.woodT, 0.2)}" stroke="${I}" stroke-width="2"/>` + ln(rl[0][0], rl[0][1] - 14, rl[1][0], rl[1][1] - 14, mix(M.wood, "#ffffff", 0.35), 5, 0.7);
  front += R(-180, 1250, 70, 450, M.wood, M.woodT, 450, { wob: 1.2, dabs: 8, dl: 70, dw: 3 }) + R(-190, railY(-150) - 40, 90, 50, M.wood, M.woodT, 451, { wob: 1 }) + circ(-145, railY(-150) - 54, 26, M.wood);
  // upper landing: guard rail along the hole's far edge + newel at the top
  front += R(1590, -40, 60, 480, M.wood, M.woodT, 452, { wob: 1.2 }) + circ(1620, -52, 28, M.wood);
  // ---- light
  let light = "";
  const hd = Lt.hand, f = Lt.fire, sp = Lt.spread;
  if (f > 0) light += lightBlobs(-600, 1500, [1200, 760, 420], g("lampPool"), [0.1 * f, 0.14 * f, 0.2 * f].map((a) => a * 0.8), sd(501), 1);
  if (hd > 0) light += lightBlobs(handAt[0], handAt[1], [1100], g("gloryRoot"), [0.06 * hd], sd(502), 1) + lightBlobs(handAt[0], handAt[1], [900, 700], g("glory"), [0.08 * hd, 0.1 * hd], sd(503), 1) + lightBlobs(handAt[0] + 200, handAt[1] - 200, [520, 300], g("glory"), [0.1 * hd, 0.14 * hd], sd(504), 0.8);
  if (sp > 0) {
    // 20b: a hand-cut trapezoid climbs the stair wall (o.spread = height 0..1), crossed by 5 baluster shadows
    const u = clamp(o.spread ?? 1), ax = lerp(-100, 1450, u), top = (x) => nose(x) - 300 - 520 * (0.6 + 0.4 * u), bot = (x) => nose(x) - 20;
    const tz = [[-220, bot(-220)], [ax + 120, bot(ax + 120)], [ax - 60, top(ax - 60)], [-220, top(-220)]];
    const id = `hstz${ID++}`;   // feathered: the trapezoid and its baluster shadows are blurred (no hard polygon edge), alpha halved (.22 -> .11)
    light += `<filter id="${id}f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="46"/></filter><filter id="${id}s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter><clipPath id="${id}"><path d="${poly(tz)}"/></clipPath><path d="${poly(tz)}" fill="${g("glory")}" opacity="${n(0.11 * sp)}" filter="url(#${id}f)" style="mix-blend-mode:screen"/>`;
    light += `<g clip-path="url(#${id})"><g filter="url(#${id}s)" opacity="${n(sp)}">` + Array.from({ length: 5 }, (_, i) => { const x = ax - 110 - i * 170, yb = bot(x), hh = 0.6 * (bot(x) - top(x)); return `<path d="${poly([[x - 12, yb], [x + 12, yb], [x + 12 + 60, yb - hh], [x - 12 + 60, yb - hh]])}" fill="${M.under}" opacity="0.25"/>`; }).join("") + `</g></g>`;   // 5 baluster shadows, alpha .25, 60 % of the trapezoid height
  }
  const A = { tread: (i) => ({ x: stX0(i) + ST.run / 2, y: stY(i), x0: stX0(i), x1: stX0(i) + ST.run }), steps: ST.n, rail: railY, newel: [-145, 1700], landing: [1580, 440], floor: 1700, top: { x: 1580, y: 440 }, nose, wall: { x0: -1000, x1: 3000 }, s: 5, run: ST.run, rise: ST.rise, handAt };
  A.treads = Array.from({ length: ST.n }, (_, i) => [stX0(i + 1) + ST.run / 2, stY(i + 1)]);
  A.scr = { treads: A.treads.map((p) => toScreen(C, p)), landing: toScreen(C, A.landing), newel: toScreen(C, A.newel), handAt: toScreen(C, handAt) };
  return { back: lyr(C, back), mid: lyr(C, mid), front: lyr(C, front), light: lyr(C, light), A };
}

// ================================================================ stairsDown (the one wide)
const PITCH = 20 * Math.PI / 180, F3 = 800, OX = 640, HV = 880, CAMP = [45, 160, 250];
const PJ = (x, y, z) => {   // pinhole, eye CAMP, looking east and pitched down 24 deg; x east (depth), y up, z north (screen left)
  const rx = x - CAMP[0], ry = y - CAMP[1], d = Math.max(rx * Math.cos(PITCH) - ry * Math.sin(PITCH), 25), up = rx * Math.sin(PITCH) + ry * Math.cos(PITCH);
  return [OX - F3 * (z - CAMP[2]) / d, HV - F3 * up / d];
};
const PS = (x, y) => F3 / Math.max((x - CAMP[0]) * Math.cos(PITCH) - (y - CAMP[1]) * Math.sin(PITCH), 25);   // px per cm at a point
const Q = (pts, fill, tone, seed, o = {}) => flat(pts.map((p) => PJ(...p)), fill, tone, seed, { wob: 1.2, per: 80, ...o });
function stairsDown(LK, C, o = {}) {
  M = LK.M; SEED = o.seed ?? 0; ID = 0;
  const Lt = L(o), I = M.ink ?? "#15152B";
  let back = `<rect x="-600" y="-600" width="2300" height="3200" fill="${M.under}"/>`;
  // walls (back to front): north (z 480), south (z 0), east (x 600), ceiling, floor
  back += Q([[110, 0, 480], [600, 0, 480], [600, 250, 480], [110, 250, 480]], mix(M.wall, M.under, 0.25), M.wallT, 601, { dabs: 40, dl: 40, dw: 6, ink: 0, wob: 0 });
  back += Q([[110, 0, 0], [600, 0, 0], [600, 250, 0], [110, 250, 0]], mix(M.wall, M.under, 0.12), M.wallT, 602, { dabs: 40, dl: 40, dw: 6, ink: 0, wob: 0 });
  back += Q([[600, 0, 0], [600, 0, 480], [600, 250, 480], [600, 250, 0]], M.wall, M.wallT, 603, { dabs: 90, dl: 30, dw: 5, ink: 0, wob: 0 });
  back += Q([[110, 225, 0], [600, 225, 0], [600, 225, 480], [110, 225, 480]], mix(M.wall, M.under, 0.55), M.beam, 604, { ink: 0, wob: 0, dabs: 60, dl: 60, dw: 8 });
  for (const z of [120, 240, 360]) back += Q([[110, 225, z - 12], [600, 225, z - 12], [600, 225, z + 12], [110, 225, z + 12]], M.beam, M.woodT, 610 + z, { ink: 1, wob: 0 }) + Q([[110, 225, z - 12], [600, 225, z - 12], [600, 200, z - 12], [110, 200, z - 12]], mix(M.beam, M.under, 0.3), M.woodT, 620 + z, { ink: 1, wob: 0 });
  for (const [x, z, k] of [[470, 120, 0], [330, 240, 1], [520, 240, 2], [250, 360, 0], [450, 360, 1]]) { const a = PJ(x, 225, z), r = PS(x, 200); back += ln(a[0], a[1], a[0], a[1] + 22 * r, M.woodT, 2.5); if (k === 2) back += flat([[a[0] - 8 * r, a[1] + 20 * r], [a[0] + 8 * r, a[1] + 20 * r], [a[0] + 9 * r, a[1] + 52 * r], [a[0] - 9 * r, a[1] + 52 * r]], M.copper, M.woodT, 760 + x, { wob: 0.8, ink: 1 }) + R(a[0] - 8 * r, a[1] + 20 * r, 16 * r, 6 * r, M.sheet, M.sheetT, 761 + x, { wob: 0.4 }); else for (let i = 0; i < 6; i++) back += `<path d="M${n(a[0])},${n(a[1] + 22 * r)} q${n((i - 2.5) * 3 * r)},${n(12 * r)} ${n((i - 2.5) * 4 * r)},${n(30 * r)}" stroke="${i % 2 ? M.cloth4 : M.thatch}" stroke-width="${n(3.5 * r)}" stroke-linecap="round" fill="none"/>`; }
  back += Q([[60, 0, 0], [600, 0, 0], [600, 0, 480], [60, 0, 480]], mix(M.floor, M.wall, 0.12), M.floorT, 605, { ink: 0, wob: 0, pa: 0.1 });
  // B1's flags: staggered courses (45 deep along x, 60 wide along z, half-flag offset every other course), 3.5 px joints in floorT, 2 tone patches a flag
  for (let r = 0, x0 = 60; x0 < 600; r++, x0 += 45) for (let zs = -(r % 2) * 30, k = 0; zs < 480; zs += 60, k++) {
    const za = Math.max(0, zs), zb = Math.min(480, zs + 60), xb = Math.min(600, x0 + 45), tn = hash(sd(r * 31 + k));
    back += Q([[x0, 0, za], [xb, 0, za], [xb, 0, zb], [x0, 0, zb]], mix(M.floor, M.wall, 0.12 + 0.12 * tn), M.floorT, 1500 + r * 13 + k, { ink: 0, wob: 0, pa: 0.16 });
  }
  for (let x = 105; x < 600; x += 45) { const a = PJ(x, 0, 0), b = PJ(x, 0, 480); back += ln(a[0], a[1], b[0], b[1], M.floorT, 3.5, 0.85); }
  for (let r = 0, x0 = 60; x0 < 600; r++, x0 += 45) for (let zs = -(r % 2) * 30 + 60; zs < 480; zs += 60) { const a = PJ(x0, 0, zs), b = PJ(Math.min(600, x0 + 45), 0, zs); back += ln(a[0], a[1], b[0], b[1], M.floorT, 3.5, 0.85); }
  // east wall furniture: casements at z 50-90, 170-210 (y 105-155), door z 330-418, bench + bucket, table, horseshoe
  const wx = 599;
  for (const z of [50, 170]) back += Q([[wx, 100, z - 5], [wx, 100, z + 45], [wx, 160, z + 45], [wx, 160, z - 5]], M.wood, M.woodT, 630 + z, { wob: 0.6 }) + Q([[wx, 105, z], [wx, 105, z + 40], [wx, 155, z + 40], [wx, 155, z]], mix(M.windowT, g("moonHalo"), 0.3), M.window, 640 + z, { wob: 0.4, ink: 0.8 }) + (() => { const a = PJ(wx, 105, z + 20), b = PJ(wx, 155, z + 20), c = PJ(wx, 130, z), e = PJ(wx, 130, z + 40); return ln(a[0], a[1], b[0], b[1], M.woodT, 3) + ln(c[0], c[1], e[0], e[1], M.woodT, 3); })();
  back += Q([[wx, 0, 330], [wx, 0, 418], [wx, 185, 418], [wx, 185, 330]], M.doorT, M.under, 650, { wob: 0.6 });
  for (let j = 0; j < 5; j++) { const za = 330 + j * 17.6 + 0.4, zb = za + 16.8; back += Q([[wx, 1, za], [wx, 1, zb], [wx, 184, zb], [wx, 184, za]], j % 2 ? M.door : mix(M.door, M.doorT, 0.25), M.doorT, 651 + j, { wob: 0.4, ink: 0.6, dabs: 6, dl: 30, dw: 3 }); }
  for (const v of [32, 150]) back += Q([[wx - 0.5, v - 9, 332], [wx - 0.5, v - 9, 416], [wx - 0.5, v + 9, 416], [wx - 0.5, v + 9, 332]], M.doorT, M.under, 660 + v, { wob: 0.3, ink: 0.8 });
  for (const z of [352, 374, 396]) { const a = PJ(wx - 1, 3, z), b = PJ(wx - 1, 182, z); back += ln(a[0], a[1], b[0], b[1], M.doorT, 3, 0.8); }
  for (const y of [40, 150]) back += Q([[wx - 1, y - 7, 330], [wx - 1, y - 7, 418], [wx - 1, y + 7, 418], [wx - 1, y + 7, 330]], g("iron"), M.under, 660 + y, { wob: 0.3, ink: 0.6 });
  { const a = PJ(wx - 2, 102, 421), b = PJ(wx - 2, 102, 322); back += ln(a[0], a[1], b[0], b[1], mix(M.wood, M.woodT, 0.2), Math.max(5, 11 * F3 / 555 / 2.6) + 1) + ln(a[0], a[1] + 1.5, b[0], b[1] + 1.5, M.woodT, 2, 0.6); const kn = PJ(wx - 2, 102, 395); back += circ(kn[0], kn[1], 7, M.wood); }
  // bench z 250-320 top 60 + bucket; table x 470-545 z 50-210 top 72 with mug + jug + loaf
  { const bb = PJ(585, 0, 285), bt = PJ(585, 60, 285), bs = PS(585, 40); back += B1bench(bb[0], bb[1], bs, {}) + B1bucket(bt[0], bt[1], bs, { bail: 30 }); }   // B1's props
  const tbl = [[470, 72, 50], [545, 72, 50], [545, 72, 210], [470, 72, 210]];
  for (const [x, z] of [[473, 53], [542, 53], [542, 207], [473, 207]]) back += Q([[x - 3, 0, z - 3], [x + 3, 0, z - 3], [x + 3, 0, z + 3], [x - 3, 0, z + 3]], M.woodT, M.under, 690 + x + z, { wob: 0.2, ink: 0.8 }) + Q([[x - 3, 0, z - 3], [x - 3, 0, z + 3], [x - 3, 70, z + 3], [x - 3, 70, z - 3]], M.wood, M.woodT, 690 + x + z + 1, { wob: 0.2, ink: 1 });
  back += Q([[470, 64, 50], [470, 72, 50], [470, 72, 210], [470, 64, 210]], M.woodT, M.under, 700, { wob: 0.4 }) + Q(tbl, M.wood, M.woodT, 701, { wob: 0.4, dabs: 20, dl: 40, dw: 4 });
  { const at = (x, z) => PJ(x, 72, z), sc = PS(500, 72), mp = at(500, 120), jp = at(505, 90), lp = at(510, 175);   // B1's props on the table top
    back += B1loaf(lp[0], lp[1], sc, {}) + B1jug(jp[0], jp[1], sc, {}) + B1mug(mp[0], mp[1], sc, { fill: 1 }); }
  // plate rack on the north wall x 430-560
  { const a = PJ(430, 110, 479), b = PJ(560, 170, 479); back += R(a[0], a[1], b[0] - a[0], b[1] - a[1], M.wood, M.woodT, 720, { wob: 0.6 }); for (let i = 0; i < 6; i++) { const p = PJ(445 + (i % 3) * 45 + 10, i < 3 ? 130 : 155, 478); back += ell(p[0], p[1], 9, 9, M.sheet) + `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="9" ry="9" fill="none" stroke="${M.jugBand}" stroke-width="2.4"/>`; } }
  // hearth breast (north wall x 190-400, mostly off the left edge) + fire mouth glow + the fire at the left edge
  back += Q([[190, 0, 479], [400, 0, 479], [400, 190, 479], [190, 190, 479]], M.stone, M.stoneT, 730, { dabs: 40, dl: 40, dw: 8, wob: 0 }) + Q([[220, 0, 478], [370, 0, 478], [370, 115, 478], [220, 115, 478]], M.under, M.hearthT, 731, { wob: 0, ink: 1.8 });
  back += Q([[110, 150, 480], [600, 150, 480], [600, 156, 480], [110, 156, 480]], M.woodT, M.under, 732, { wob: 0, ink: 0 });
  const FIRE = PJ(380, 40, 440);
  // settle (x 200-370, z 320-375): west wing, back (south), seat, cushion; the girl's head spot sits above the seat
  const sx0 = 200, sx1 = 370, sz0 = 320, sz1 = 362;
  let mid = "";
  mid += Q([[sx0, 0, sz0], [sx1, 0, sz0], [sx1, 150, sz0], [sx0, 150, sz0]], mix(M.settle, M.settleT, 0.3), M.settleT, 740, { dabs: 30, dl: 30, dw: 5 });
  for (let i = 0; i < 3; i++) { const x = sx0 + 16 + i * 52; mid += Q([[x, 40, sz0 - 0.5], [x + 40, 40, sz0 - 0.5], [x + 40, 120, sz0 - 0.5], [x, 120, sz0 - 0.5]], M.settleT, M.under, 741 + i, { wob: 0.5, ink: 1 }); }
  mid += Q([[sx0, 150, sz0], [sx1, 150, sz0], [sx1, 150, sz0 + 10], [sx0, 150, sz0 + 10]], M.settle, M.settleT, 745, { wob: 0.4 });
  mid += Q([[sx0, 38.5, sz0 + 10], [sx1, 38.5, sz0 + 10], [sx1, 38.5, sz1], [sx0, 38.5, sz1]], M.blanket, M.blanketT, 747, { dabs: 30, dl: 26, dw: 6, wob: 0.8 }) + Q([[sx0, 20, sz1], [sx1, 20, sz1], [sx1, 38.5, sz1], [sx0, 38.5, sz1]], M.settleT, M.under, 748, { wob: 0.5, ink: 1 });
  { const sp = PJ(sx0, 0, sz1); mid += B1settleSide(sp[0], sp[1], PS(sx0, 60), { dir: 1 }); }   // B1's west end board in profile (42 cm deep, back to the right)
  // rug before the hearth
  [[85, 45, M.cloth2, M.cloth2T], [74, 38, M.cloth1, M.cloth1T], [63, 31, M.cloth4, M.cloth4T], [52, 24, M.cloth3, M.cloth3T], [41, 17, M.cloth2, M.cloth2T], [30, 10, M.pillow, M.cloth1T]].forEach(([rz, rx, c, tn], q) => { back += flat(Array.from({ length: 26 }, (_, m) => PJ(295 + Math.cos(m / 26 * 6.2832) * rx, 0.2, 430 + Math.sin(m / 26 * 6.2832) * rz)), c, tn, 750 + q, { wob: 0.8, per: 50, ink: 1.2, pa: 0.15 }); });
  // long-case clock on the south wall (z 0): hood, dial with 12 tick marks (no numerals), pendulum window
  { const cz = 0.6, X = (x, y) => PJ(x, y, cz); back += Q([[548, 0, cz], [584, 0, cz], [584, 206, cz], [548, 206, cz]], M.wood, M.woodT, 770, { wob: 0.3, dabs: 10, dl: 30, dw: 3 }) + Q([[544, 190, cz], [588, 190, cz], [588, 214, cz], [544, 214, cz]], M.woodT, M.under, 771, { wob: 0.3 })
      + flat(Array.from({ length: 18 }, (_, m) => X(566 + Math.cos(m / 18 * 6.2832) * 14, 158 + Math.sin(m / 18 * 6.2832) * 14)), M.sheet, M.sheetT, 772, { wob: 0.3, ink: 1.2, pa: 0.1 })
      + Array.from({ length: 12 }, (_, m) => { const an = m / 12 * 6.2832, a = X(566 + Math.cos(an) * 10.5, 158 + Math.sin(an) * 10.5), b = X(566 + Math.cos(an) * 13, 158 + Math.sin(an) * 13); return ln(a[0], a[1], b[0], b[1], M.under, 1.6, 0.9); }).join("")
      + Q([[556, 40, cz + 0.1], [576, 40, cz + 0.1], [576, 120, cz + 0.1], [556, 120, cz + 0.1]], M.under, M.beam, 773, { wob: 0.3, ink: 1 }); const pd = X(566, 62); back += ln(...X(566, 120), pd[0], pd[1], M.copper, 1.4) + ell(pd[0], pd[1], 5, 5, M.copper); }
  // ---- front: the stair foreground rising out of the top-left (hand-cut, dark: the nearest thing)
  let front = "";
  const dk = mix(M.woodT, M.under, 0.45);
  front += flat([[-80, 20], [90, -80], [420, 700], [260, 800], [-80, 130]], dk, M.under, 800, { wob: 2, per: 90, dabs: 10, dl: 100, dw: 5 });
  front += flat([[-80, 330], [180, 940], [60, 1030], [-80, 680]], dk, M.under, 801, { wob: 2, per: 90, dabs: 8, dl: 100, dw: 5 });
  // handrail: thick band from the top-left down to a post at (280, 790); balusters drop to the tread nosings
  const rail = [[-100, 60], [300, 780]];
  front += `<path d="${poly([[rail[0][0], rail[0][1] - 34], [rail[1][0], rail[1][1] - 34], [rail[1][0], rail[1][1] + 30], [rail[0][0], rail[0][1] + 30]])}" fill="${M.wood}" stroke="${I}" stroke-width="2.4"/>` + ln(rail[0][0], rail[0][1] - 20, rail[1][0], rail[1][1] - 20, mix(M.wood, "#fff", 0.35), 6, 0.75);
  for (let i = 0; i < 5; i++) { const u = 0.1 + i * 0.2, x = lerp(rail[0][0], rail[1][0], u), y = lerp(rail[0][1], rail[1][1], u) + 28; front += R(x - 13, y, 26, 330 + i * 12, M.wood, M.woodT, 810 + i, { wob: 0.8, ink: 1.6 }); }
  front += R(250, 760, 74, 520, M.wood, M.woodT, 820, { wob: 1.2, dabs: 8, dl: 80, dw: 3 }) + circ(287, 750, 46, M.wood) + ln(262, 720, 262, 1250, mix(M.wood, "#fff", 0.3), 6, 0.6);
  for (let i = 0; i < 3; i++) front += flat([[-100, 1040 + i * 150], [210 - i * 12, 1040 + i * 150], [214 - i * 12, 1080 + i * 150], [-100, 1080 + i * 150]], mix(M.wood, M.woodT, 0.3), M.woodT, 830 + i, { wob: 1, dabs: 4, dl: 60, dw: 3 });
  // ---- light
  let light = "", fi = Lt.fire;
  if (fi > 0) light += lightBlobs(-60, 1000, [900, 570, 310], g("lampPool"), [0.1 * fi, 0.14 * fi, 0.2 * fi], sd(901), 1) + lightBlobs(-20, 1000, [380, 220, 110], g("lampPool"), [0.1 * fi, 0.14 * fi, 0.2 * fi], sd(902), 1);
  light += [[wx, 130, 70], [wx, 130, 190]].map(([a, b, c], i) => { const p = PJ(a, b, c); return lightBlobs(p[0], p[1], [150, 80], g("moonCut"), [0.1, 0.16], sd(907 + i), 1); }).join("");
  if (Lt.hand > 0) light += lightBlobs(380, 700, [1100], g("gloryRoot"), [0.06 * Lt.hand], sd(903), 1) + lightBlobs(380, 900, [900, 700], g("glory"), [0.08 * Lt.hand, 0.1 * Lt.hand], sd(904), 1);
  if (Lt.spread > 0) { const u = clamp(Lt.spread); light += lightBlobs(150, 600, [600, 360], g("glory"), [0.06 * u, 0.09 * u], sd(905), 2.2) + lightBlobs(150, 600, [700], g("gloryRoot"), [0.03 * u], sd(906), 2.2); }
  // anchors
  const sc = F3 / ((285 - CAMP[0]) * Math.cos(PITCH)), thief = PJ(330, 0, 410), girl = PJ(285, 113, 345);
  const A = { girlHead: girl, girlSeat: PJ(285, 38.5, 350), thief, thiefHead: PJ(330, 170, 410), fire: [FIRE[0], FIRE[1]], settle: { x0: PJ(sx0, 0, sz1)[0], seat: PJ(285, 38.5, 350) }, door: { a: PJ(wx, 0, 418), b: PJ(wx, 185, 330) }, table: PJ(507, 72, 130), mug: PJ(500, 72, 120), jug: PJ(505, 72, 90), bench: PJ(585, 60, 285), bar: { pivot: PJ(wx, 102, 425), hook: PJ(wx, 102, 321) }, window: [PJ(wx, 130, 70), PJ(wx, 130, 190)], s: sc, kChild: 29.6 * sc, kMan: 26.2 * (F3 / ((330 - CAMP[0]) * Math.cos(PITCH))), floorAtSettle: PJ(285, 0, 350)[1], cam: CAMP, f: F3 };
  return { back: lyr(C, back), mid: lyr(C, mid), front: lyr(C, front), light: lyr(C, light), A: withScr(C, A) };
}

// ================================================================ chair (S2, the sleeping father)
const FL2 = 1640, SEAT = 1295;
function gunShape(seed) {
  // flintlock fowling piece along +x from the muzzle (x 0) to the butt (x 1085); local y = 0 is the barrel axis; stock below
  const I = M.ink ?? "#15152B", ir = g("iron"), br = g("copper"), wd = M.wood;
  let s = flat([[0, -14], [200, -15], [700, -17], [705, 17], [200, 15], [0, 14]], mix(ir, "#8a8cb4", 0.28), ir, seed, { wob: 0.7, per: 120, ink: 1.6, pa: 0.12 });
  s += ln(8, -9, 690, -11, mix(ir, "#fff", 0.45), 3, 0.7) + ln(8, 5, 690, 6, M.under, 3, 0.5);
  for (const x of [150, 340, 530]) s += R(x, -19, 22, 38, br, M.woodT, seed + 1, { wob: 0.4, ink: 1 }) + ln(x + 4, -17, x + 4, 17, mix(br, "#fff", 0.4), 2, 0.7);
  s += circ(14, -20, 5, mix(br, "#fff", 0.3));           // foresight
  s += flat([[0, 26], [690, 24], [690, 38], [0, 38]], mix(wd, M.woodT, 0.2), M.woodT, seed + 2, { wob: 0.6, per: 100, ink: 1.2 }) + R(-4, 24, 12, 16, br, M.woodT, seed + 3, { wob: 0.3 });   // ramrod
  s += flat([[690, -17], [790, -22], [905, -24], [905, 30], [900, 52], [805, 44], [700, 40], [690, 20]], wd, M.woodT, seed + 4, { wob: 1.2, per: 90, dabs: 14, dl: 90, dw: 3, ink: 1.6, pa: 0.2 });   // fore-end -> wrist
  s += flat([[770, -20], [930, -22], [936, 4], [880, 22], [776, 16]], mix(ir, "#8a8cb4", 0.22), ir, seed + 5, { wob: 0.6, ink: 1.4 }) + circ(800, -2, 6, br) + circ(900, 0, 5, br);   // lock plate
  s += `<path d="M850,-22 q-6,-40 22,-62 q10,-6 16,2 q-14,22 -6,60Z" fill="${ir}" stroke="${I}" stroke-width="2"/>` + R(772, -34, 58, 14, ir, M.under, seed + 6, { wob: 0.3, ink: 1 });   // cock + pan
  s += `<path d="M905,24 q40,40 100,22 l-4,-14 q-44,14 -78,-14Z" fill="none" stroke="${br}" stroke-width="7"/>`;   // trigger guard
  s += flat([[905, -24], [1010, -30], [1085, -36], [1085, 70], [1010, 50], [905, 30]], wd, M.woodT, seed + 7, { wob: 1.4, per: 100, dabs: 18, dl: 100, dw: 4, ink: 1.6, pa: 0.2 });   // stock
  s += R(1075, -38, 14, 110, br, M.woodT, seed + 8, { wob: 0.4 }) + circ(1060, 0, 10, br, 0.9);
  return s;
}
function chair(LK, C, o = {}) {
  M = LK.M; SEED = o.seed ?? 0; ID = 0;
  const Lt = L(o), I = M.ink ?? "#15152B", sl = 300 / 1080;
  // ---- back: wall, roof underside + rafters (sloping 0 -> 300), floor boards, opening, window
  let back = wallFill(-500, -400, 1600, FL2, 1001, { dabs: 90, dl: 50, dw: 7 });
  back += `<path d="${poly([[-500, -400], [1600, -400], [1600, 300 + 520 * sl], [-500, -500 * sl]])}" fill="${M.under}"/>` + flat([[-500, -400], [1600, -400], [1600, 300 + 520 * sl], [-500, -500 * sl]], M.beam, M.under, 1002, { wob: 0, ink: 0, pa: 0.35, dabs: 50, dl: 90, dw: 4 });
  const ty = (x) => x * sl;
  for (let i = 0; i < 4; i++) { const dy = i * 170 - 90; back += flat([[-500, ty(-500) + dy], [1600, ty(1600) + dy], [1600, ty(1600) + dy + 46], [-500, ty(-500) + dy + 46]], M.wood, M.woodT, 1010 + i, { wob: 1.6, per: 140, dabs: 16, dl: 120, dw: 3, ink: 1.4 }); }
  back += flat([[-500, ty(-500) + 600], [1600, ty(1600) + 600], [1600, ty(1600) + 618], [-500, ty(-500) + 618]], M.woodT, M.under, 1020, { wob: 0, ink: 0, op: 0.35 });
  back += flat([[-500, FL2 - 14], [1600, FL2 - 14], [1600, FL2], [-500, FL2]], M.woodT, M.under, 1021, { wob: 0.4, ink: 0.8 });
  back += flat(rp(-500, FL2, 2100, 700), M.floor, M.floorT, 1022, { wob: 0, ink: 0, dabs: 60, dl: 120, dw: 8, pa: 0.25 });
  [[1640, 1690], [1690, 1752], [1752, 1824], [1824, 1915]].forEach(([y0, y1], r) => { back += ln(-500, y0, 1600, y0 + 1, M.floorT, 4, 0.9); for (let i = 0; i < 12; i++) { const x = -420 + i * 190 + (r % 2) * 90 + hash(sd(r * 30 + i)) * 40; back += ln(x, y0, x + (r - 1.5) * 4, y1, M.floorT, 3, 0.7); } });
  // stairwell opening bottom-left (x -100..400, y 1700-1920): void + 5 balusters, rail, end posts
  back += flat([[-100, 1700], [360, 1700], [390, 1960], [-100, 1960]], mix(M.under, "#000", 0.2), M.under, 1030, { wob: 1, ink: 2 });
  back += flat([[-100, 1700], [360, 1700], [364, 1716], [-100, 1716]], M.woodT, M.under, 1031, { wob: 0.4, ink: 1 });
  // window (150, 900; 240 x 300) 2 x 3 panes, deep reveal, moon, sill + a snuffed candle
  const wx0 = 30, wy0 = 750;
  back += flat([[wx0 - 38, wy0 - 30], [wx0 + 278, wy0 - 30], [wx0 + 278, wy0 + 330], [wx0 - 38, wy0 + 330]], mix(M.wall, "#ffffff", 0.18), M.wallT, 1040, { wob: 1.2, ink: 1.4 });
  back += flat([[wx0 - 20, wy0 - 14], [wx0 + 260, wy0 - 14], [wx0 + 244, wy0 + 6], [wx0 + 16, wy0 + 6]], M.wallT, M.under, 1041, { wob: 0.6, ink: 0 }) + flat([[wx0 - 20, wy0 - 14], [wx0 + 16, wy0 + 6], [wx0 + 16, wy0 + 294], [wx0 - 20, wy0 + 314]], mix(M.wall, M.under, 0.3), M.wallT, 1042, { wob: 0.6, ink: 0 });
  back += R(wx0, wy0, 240, 300, M.wood, M.woodT, 1043, { wob: 1, ink: 1.6 });
  const pane = (x, y, w, h, s) => R(x, y, w, h, mix(M.sky, M.window, 0.35), M.skyLow ?? M.skyT, 1050 + s, { wob: 0.6, ink: 1, pa: 0.25 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) back += pane(wx0 + 12 + c * 114, wy0 + 12 + r * 96, 102, 88, r * 2 + c);
  back += circ(wx0 + 180, wy0 + 60, 28, g("moonDisc"), 0.9) + circ(wx0 + 170, wy0 + 52, 20, mix(g("moonDisc"), "#fff", 0.4), 0.6);
  back += R(wx0 - 44, wy0 + 300, 328, 22, M.wood, M.woodT, 1060, { wob: 0.8 }) + R(wx0 + 30, wy0 + 270 - 20, 24, 30, "#00000000", M.under, 1061, { wob: 0, ink: 0 });
  // snuffed candle on the sill: stub in a pewter dish, black wick, a thin curl of smoke
  back += ell(wx0 + 110, wy0 + 298, 34, 8, g("pewter")) + R(wx0 + 98, wy0 + 236, 24, 64, M.sheet, M.sheetT, 1062, { wob: 0.5 }) + ln(wx0 + 110, wy0 + 236, wx0 + 112, wy0 + 224, M.under, 4) + `<path d="M${wx0 + 112},${wy0 + 222} q-16,-26 4,-44 q18,-18 -4,-40" stroke="${g("smoke")}" stroke-width="5" fill="none" opacity="0.5" stroke-linecap="round"/>`;
  // pegs (forks) at 135 cm = y 695 + the gun, horn on the right peg
  const PEG = [[330, 520], [960, 520]];   // 160 cm: the gun (lowest point 542) clears his crown (y ~650) by >= 100 px; he takes it with `point`
  const peg = ([x, y], s) => flat([[x - 26, y - 6], [x - 20, y + 26], [x - 12, y + 50], [x + 12, y + 50], [x + 20, y + 26], [x + 26, y - 6], [x + 12, y - 2], [x + 8, y + 22], [x - 8, y + 22], [x - 12, y - 2]], M.wood, M.woodT, s, { wob: 0.5, per: 40, ink: 1.6 }) + R(x - 20, y + 40, 40, 16, M.woodT, M.under, s + 1, { wob: 0.4, ink: 1 });
  back += PEG.map((p, i) => peg(p, 1070 + i * 2)).join("");
  back += `<g transform="translate(100,${PEG[0][1] - 24}) scale(1,1.2)">${gunShape(1080)}</g>`;
  // powder horn hung from the right peg
  const hx = 960, hy = PEG[1][1] + 8;
  back += `<path d="M${hx},${hy} q-30,70 -6,110" stroke="${M.woodT}" stroke-width="5" fill="none"/>` + flat([[hx - 18, hy + 108], [hx + 12, hy + 98], [hx + 36, hy + 140], [hx + 30, hy + 206], [hx + 8, hy + 252], [hx - 6, hy + 246], [hx - 6, hy + 190], [hx - 16, hy + 150]], mix(M.sheet, M.thatch, 0.45), M.thatchT, 1080, { wob: 1, per: 40, dabs: 10, dl: 50, dw: 4, ink: 1.6 }) + R(hx - 12, hy + 92, 34, 24, g("copper"), M.woodT, 1081, { wob: 0.4, ink: 1.2 }) + R(hx - 3, hy + 242, 16, 22, g("copper"), M.woodT, 1082, { wob: 0.3 }) + [0, 1, 2, 3].map((i) => ln(hx - 12 + i * 3, hy + 140 + i * 24, hx + 26 + i * 1, hy + 136 + i * 28, M.thatchT, 2.4, 0.6)).join("");
  // ---- mid: stool + pipe, boots, the wing chair (everything behind the seated figure)
  let mid = "";
  mid += `<g transform="translate(990,1640) scale(0.7) translate(-990,-1640) translate(-30,0)">`;
  mid += ell(990, FL2 + 44, 90, 14, M.under, 0.4) + [[940, 1360], [1030, 1360]].map(([x, y], i) => ln(x + (i ? 10 : -6), y, x + (i ? 24 : -14), FL2 + 36, M.woodT, 14)).join("") + ln(985, 1400, 985, FL2 + 38, M.woodT, 12) + flat([[920, 1360], [1066, 1360], [1056, 1386], [930, 1386]], M.wood, M.woodT, 1100, { wob: 1, dabs: 6, dl: 60, dw: 3 });
  mid += `<path d="M946,1356 q30,-10 70,-4 q26,2 36,-18 l8,6 q-12,28 -44,26 q-38,-4 -70,6Z" fill="${M.sheet}" stroke="${I}" stroke-width="1.6"/>` + `<path d="M1048,1338 q16,-30 8,-56 l22,-4 q4,34 -10,62Z" fill="${M.sheet}" stroke="${I}" stroke-width="1.6"/>` + R(1040, 1262, 32, 22, M.sheetT, M.under, 1101, { wob: 0.5, ink: 1 }) + circ(1070, 1384, 0, M.sheet);
  mid += `</g>`;
  const boot = (x, y, flip, s, lying) => { const fx = flip ? -1 : 1; return `<g transform="translate(${x},${y}) scale(${fx},1)">` + (lying ? flat([[-70, -4], [-60, -44], [80, -52], [86, -4]], M.shoe, M.hairT, s, { wob: 0.8, ink: 1.6, dabs: 6, dl: 40, dw: 5 }) + R(70, -58, 18, 58, mix(M.shoe, "#fff", 0.12), M.hairT, s + 1, { wob: 0.4 }) : flat([[-60, 0], [-64, -30], [-28, -42], [-26, -200], [34, -204], [38, -60], [74, -34], [76, 0]], M.shoe, M.hairT, s, { wob: 1, per: 40, ink: 1.6, dabs: 8, dl: 70, dw: 6, pa: 0.2 }) + R(-30, -214, 70, 18, mix(M.shoe, "#fff", 0.15), M.hairT, s + 1, { wob: 0.5, ink: 1.2 })) + ln(-50, -26, 60, -34, mix(M.shoe, "#fff", 0.3), 3, 0.5) + `</g>`; };
  mid += ell(850, FL2 + 46, 80, 10, M.under, 0.5) + ell(700, FL2 + 80, 100, 10, M.under, 0.5) + boot(850, FL2 + 40, 1, 1110, false) + boot(700, FL2 + 74, 0, 1115, true);
  // wing chair: facing left, legs, skirt, seat, back, wing + far arm; upholstery cloth2 with a stud row
  const up = M.cloth2, upT = M.cloth2T;
  const leg = (x, yb, s) => flat([[x - 16, FL2 - 180], [x + 16, FL2 - 180], [x + 12, FL2 - 70], [x + 22, FL2 - 40], [x + 14, yb], [x - 14, yb], [x - 22, FL2 - 40], [x - 12, FL2 - 70]], M.wood, M.woodT, s, { wob: 0.6, per: 50, ink: 1.6 });
  mid += ell(610, FL2 + 28, 300, 18, M.under, 0.4) + leg(740, FL2 + 24, 1120) + leg(420, FL2 + 24, 1121);
  mid += flat([[372, 1340], [790, 1340], [800, 1470], [366, 1470]], mix(up, upT, 0.35), upT, 1122, { wob: 1.2, per: 90, dabs: 16, dl: 60, dw: 6, ink: 1.8 });
  for (let i = 0; i < 12; i++) mid += circ(392 + i * 34, 1452, 3.6, mix(M.copper, "#fff", 0.25));
  mid += flat([[660, 1300], [676, 1010], [686, 760], [724, 704], [800, 700], [846, 728], [856, 1000], [858, 1300]], mix(up, upT, 0.1), upT, 1123, { wob: 1.4, per: 90, dabs: 18, dl: 70, dw: 6, ink: 1.8 });
  mid += flat([[676, 1290], [694, 1010], [704, 780], [736, 726], [796, 724], [830, 746], [838, 1000], [840, 1290]], mix(up, "#ffffff", 0.07), upT, 1124, { wob: 1.4, per: 90, dabs: 14, dl: 60, dw: 6, ink: 1 });
  [[728, 880], [780, 880], [826, 880], [718, 1060], [780, 1060], [832, 1060]].forEach(([x, y], i) => { mid += circ(x, y, 5, mix(M.copper, "#fff", 0.3)); });
  mid += `<path d="M708,960 Q770,1000 832,960 M702,1140 Q770,1180 838,1140" stroke="${upT}" stroke-width="5" fill="none" opacity="0.7"/>`;
  mid += flat([[560, 1290], [566, 1000], [580, 840], [616, 770], [664, 752], [698, 776], [702, 1250], [692, 1300]], up, upT, 1125, { wob: 1.2, per: 70, dabs: 14, dl: 60, dw: 6, ink: 1.8 });   // near wing, a flange forward of the back
  mid += flat([[500, 1296], [506, 1200], [540, 1148], [600, 1134], [700, 1140], [700, 1300]], mix(up, "#ffffff", 0.05), upT, 1126, { wob: 1.2, per: 70, dabs: 10, dl: 50, dw: 6, ink: 1.8 });   // arm roll (low, behind his elbow)
  mid += flat([[364, 1298], [374, 1262], [400, 1250], [700, 1252], [790, 1262], [802, 1296], [796, 1340], [370, 1344]], mix(up, "#ffffff", 0.12), upT, 1127, { wob: 1, per: 70, dabs: 16, dl: 50, dw: 6, ink: 1.8 });   // seat cushion, top at 1295
  mid += R(380, 1300, 410, 6, mix(up, "#ffffff", 0.35), up, 1128, { wob: 0.4, ink: 0, op: 0.6 });
  for (let i = 0; i < 6; i++) mid += circ(412 + i * 62, 1336, 3.2, mix(M.copper, "#fff", 0.3));
  // ---- front: stairwell balusters + rail (nearer than the figure's floor)
  let front = "";
  for (let i = 0; i < 5; i++) { const x = 24 + i * 70; front += flat([[x - 9, 1696], [x + 9, 1696], [x + 9, 1196], [x - 9, 1196]], M.wood, M.woodT, 1150 + i, { wob: 0.6, per: 120, ink: 1.4, pa: 0.1 }); }
  front += flat([[-60, 1170], [370, 1170], [370, 1204], [-60, 1204]], M.wood, M.woodT, 1160, { wob: 1, per: 100, ink: 1.8, dabs: 8, dl: 80, dw: 3 }) + ln(-50, 1180, 360, 1180, mix(M.wood, "#fff", 0.35), 4, 0.6) + R(-70, 1160, 46, 560, M.wood, M.woodT, 1161, { wob: 0.8 }) + R(326, 1160, 46, 560, M.wood, M.woodT, 1162, { wob: 0.8 }) + circ(-47, 1150, 24, M.wood) + circ(349, 1150, 24, M.wood);
  // ---- light
  let light = "";
  const sp = Lt.spread, dk = Lt.dark;
  if (sp > 0) {
    light += lightBlobs(150, 1800, [900, 520, 260], g("glory"), [0.1 * sp, 0.2 * sp, 0.3 * sp], sd(1201), 1.3);   // glory #e9d36a in 3 steps to .30, no teal under it
    light += `<path d="${poly([[-40, 1700], [360, 1700], [480, 1000], [60, 1000]])}" fill="${g("glory")}" opacity="${n(0.07 * sp)}" style="mix-blend-mode:screen"/>`;
  }
  // the window always gives a weak cold pool (the room is a night room), DARK = the hiss: full moon pool + floor patch
  const mw = 0.45 + 0.55 * dk;
  light += lightBlobs(150, 900, [380, 220], g("moonCut"), [0.14 * mw, 0.2 * mw], sd(1203), 1) + lightBlobs(150, 900, [560], g("moonHalo"), [0.1 * mw], sd(1204), 1);
  if (dk > 0) light += `<path d="${poly([[120, 1700], [380, 1700], [510, 1900], [250, 1900]])}" fill="${g("moonCut")}" opacity="${n(0.24 * dk)}" style="mix-blend-mode:screen"/>` + `<path d="${poly([[110, 1660], [400, 1660], [640, 1800], [350, 1800]])}" fill="${g("moonCut")}" opacity="${n(0.1 * dk)}" style="mix-blend-mode:screen"/>`;
  const A = { seat: [560, SEAT], seatH: FL2 - SEAT, floor: FL2, pegs: PEG, gun: { x0: 100, x1: 1185, y: PEG[0][1] - 24, len: 1085, lowest: PEG[0][1] + 22 }, horn: [hx, hy + 170], window: [150, 900], opening: { x0: -100, x1: 360, y0: 1700, y1: 1920 }, stool: [990, 1360], boots: [[690, FL2 + 52], [830, FL2 + 58]], head: [520, 745], armRest: [600, 1140], backTop: [770, 700], s: 7, kMan: 183 };
  return { back: lyr(C, back), mid: lyr(C, mid), front: lyr(C, front), light: lyr(C, light), A: withScr(C, A) };
}

export const HOUSE = { door, stairsSide, stairsDown, chair };
export { door, stairsSide, stairsDown, chair };

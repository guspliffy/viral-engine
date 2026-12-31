// The Jorōgumo's SPIDER parts (legend/jorogumo design/DESIGN.md section 1: True form, Legs, Motion, Shadow, Leg tip; Fable F2, 11 Dec 2026).
// ONE leg rig for every place a leg shows: the true form on the ceiling (shot 28), the 8-leg shadow (shots 1, 39), the leg tip in the pool (17).
// A leg is ALWAYS 3 rigid segments (femur, tibia, tarsus) with 2 knees that bend the SAME way (an arch, never an S), never stretched.
// FIX 11 Dec 2026 (design/FABLE-CHECK.md items 2, 7, 13): thicker legs (0.30 / 0.22 / 0.14 hh), a curved tarsus, the true form's arched rest and joined
// hair, the shadow's spread hips and crafted profile body, the leg tip's size, rings and wake. Changed numbers are marked FIX below.
// Self-contained svg strings, deterministic (seeded sines and hashes; no Math.random, no clock). The woman is ./jorogumo.mjs (F1).
//
//   import { joroLeg, joroLegFK, joroCeiling, joroShadow, joroProfileBody, joroLegTip, JORO_LEGS } from ".../folklore/cast/jorogumo-legs.mjs";
//   import { resetIds } from ".../folklore/stock/stock.mjs";      resetIds();   // once per svg (clip + filter ids)
// UNITS: hh = one head height, k = px per hh; every point you pass or get back is SCREEN PX [x, y] (y down); angles deg, t seconds, f = 1/30 s.
//
// ------------------------------------------------------------------------------------------------------------------------------ joroLeg
//   const L = joroLeg(hip, tip, { k: 130, bend: +1 });   svg += L.svg;    // -> { svg, knees: [k1, k2], pts: [hip, k1, k2, tip], tip, reached, bends: [b1, b2] }
// hip, tip = [x, y] px. The 2-knee IK keeps the three lengths and solves the knee bends (b2 = ratio x b1) so the tip lands on `tip`; a tip
// farther than the leg straightens it and stops short (reached false, L.tip = where it ends); closer than the folded leg stops at the fold.
// o (all optional):
//   k 60            px per hh                     seg [2.6, 3.2, 3.0]   femur / tibia / tarsus in hh (the shadow uses 1.6 / 2.0 / 1.8 x its body's hh)
//   bend +1         which side the knees arch to: +1 = LEFT of the way hip -> tip (screen-UP for a leg that runs to screen right), -1 = the other.
//                   Screen-right legs of the true form are +1, screen-left legs -1 (both arch toward the frame top).
//   archTo null     [x, y] px: overrides bend, the knees arch toward this point
//   ratio 0.6       knee 2 bend / knee 1 bend (rest: knee 1 35-50 deg, knee 2 20-30); 1 = folded evenly
//   width [0.30, 0.22, 0.14, 0]   hh at hip, knee 1, knee 2, tip (FIX)     maxBend 124   deg, the tightest fold the IK uses
//   bow 0.2         hh the TARSUS is bowed toward the arch side (a curve, both ends on the rig's points; 0 = straight)   (FIX)
//   minPx 4, tipLen 0.4   the tarsus is never thinner than minPx px before its last tipLen hh, then runs to the point   (FIX)
//   silhouette false   true = ONE flat shape of o.colour, no edge line, no rings (shadows)
//   colour "#15111c"   edge "out" | "in" | "none" (the #6f86a8 0.02 hh line on the convex / concave side)   edgeColour "#6f86a8"   edgeW 0.03 (never under 3 px from k 60 up; FIX)
//   rings true      gold #e0b23c / #b8892b double rings (2 x 0.07, gap 0.05) at mid femur, before knee 1, mid tibia, before knee 2; one ring at 0.45 of the tarsus
//   owner null      string: logs the leg for legcheck / limbgate (logLeg: hip, knee = knee 1, ankle = knee 2, toe = tip, creature; fwd = the arch side,
//                   so KNEE_BACK = an arch that flipped, LEG_RATIO = a stretched femur or tibia, LEG_POP = a knee that jumps)
//   joroLegFK(hip, dirDeg, [b1, b2], o) -> the same object from ANGLES: dirDeg = the femur's screen direction (0 right, 90 down), b1 / b2 = knee
//   bends in deg (0 straight), turning by o.bend. For folds and flexes; joroLeg is for planted tips.
//
// --------------------------------------------------------------------------------------------------------------------------- joroCeiling
//   const C = joroCeiling(t, { x: 540, y: 600, k: 130, twangAt: 0.4, cordX: 300 });   svg += set + C.back + C.body + C.front + C.face;   // or C.svg
//   -> { back (8 legs), body (abdomen, lobes, collar V, neck), front (the hair: ONE joined mass), face (joroFace rot 180 + her black eyes), svg (all four in
//        that order), tips [8], knees [8][2], hips [8] (index: 0-3 screen right, front leg first; 4-7 screen left), head [x, y], chin, crown, hairEnd (y px),
//        box { x0, y0, x1, y1 } (everything, px), shift (px the cord rule moved her), cordGap (hh, face edge to cord), open [4] (0..1 per pair) }
// She hangs head-DOWN: o.x, o.y = the body centre = the midpoint between the two front lobes (the legs root there). From it, in hh: the abdomen
// runs 0.22-3.92 toward the frame TOP (3.3 wide); FIX: the chin is 0.3 below (it sits ON the lobes, neck 0.1), the head centre 0.8, the crown 1.3, the
// hair ends 5.5 below. FIX, the rest pose is an ARCH (it fits the frame by arching): femurs 78 / 96 / 114 / 131 deg from the hair's way (front pair
// first), knee 1 bent 66-70 deg, knee 2 46-50, legs 0.77 x DESIGN's lengths (2.0 / 2.46 / 2.31 hh; with those bends the hip-to-tip reach is 4.6-4.9 hh).
// Tips at rest (dx, dy from the centre): front pair +-2.0, +5.4; then +-3.3, +4.6; +-4.4, +3.5; rear pair +-4.9, +2.3: all BELOW the body centre, beside the
// hair; knees 1 stand up to 1.5 hh above it, beside the abdomen. F2-2: k 100, faceAt [540, 740] -> tips at x 49-1031, y 850-1160, nothing cropped; the
// whole form (abdomen to hair points) is 9.4 hh high. A re-plant moves a tip 0.4 hh TOWARD the centre line, never outward.
// o (all optional):
//   x 540, y 560, k 130        rot 0  deg, turns the whole form        leg 0.77  scale on the three leg lengths (1 = DESIGN 2.6 / 3.2 / 3.0; FIX)        width = joroLeg's
//   faceAt null     [x, y] px: place her by the FACE centre instead (x, y = faceAt - [0, 0.8 k]; FIX). The abdomen's rear end is 4.7 hh above the face
//                   centre and the hair points end 4.7 hh below it
//   edge "in"       the legs' edge line: "in" = the concave side, toward the frame bottom (the lamp hangs below her) | "out" | "none"
//   twangAt null    s: the legs unfold from that time, pair by pair (knees 120 deg -> rest in 8 f, pairs 2 f apart = 14 f in all). null = open
//   open null       0..1: overrides the clock (0 folded, 1 all planted; the same 14 f schedule)        order "front" | "rear"  the pair that goes first
//   sway 0.06       hh the body sways (T 2.6 s; tips stay planted, knees give)
//   step true       every stepEvery 0.5 s ONE leg lifts and re-plants 0.4 hh away in 10 f (order 0, 5, 2, 7, 4, 1, 6, 3)
//   stepAt null     s of the first step (default twangAt + 14 f + 0.3 s, or 0)
//   face "black"    joroFace state ("held" = the DESIGN 7 "no" fallback; "sweet"); faceO {} = more joroFace options
//   eyes true, eyeW 0.22   with face "black": each black eye is drawn 0.22 hh wide over the face's own (0.19), glint r 0.02 hh   (FIX)
//   cordX null      screen x (px) of the pendant lamp cord. RULE: the cord stays >= 1.2 hh from the face's EDGE, so the face centre keeps
//                   1.2 + 0.39 (half a face) + sway = 1.65 hh from it; nearer, the whole form is moved sideways, away from the cord (C.shift px;
//                   o.cordSide +1 | -1 picks the side when the cord is dead centre). The hair is WIDER than that now (half-width 1.38): a cord nearer
//                   than 1.4 hh to her centre line hangs in front of the hair (draw it between C.front and C.face, as key-I10 does). At k 100 a
//                   shift of 165 px puts the outer tips of one side off a 1080 frame: keep the cord >= 1.65 hh from her x, or accept the crop.
//   hair true       FIX: one joined mass from jaw height each side of the face, 1.5 hh wide at the crown, 2.6 wide 2.0 below it, solid to 3.0, the last
//                   1.2 split into 8 points (4.2 hh from the crown in all), 5 sheen lines; sway hairSway 0.08 hh, T 3.2 s, the points lag 4-8 f
//   owner "joro"    logs 8 legs (owner.R0-3, .L0-3) and the head (joroFace owner); null = silent
//
// ---------------------------------------------------------------------------------------------------------------------------- joroShadow
//   const Bd = joroProfileBody(t, { x, y, k: 38 });                                // shot 1's body: her profile silhouette, hands spinning (below)
//   svg += cliff + joroShadow(Bd, "cliff", { at: [x, y], t, open: 1, within: cliffD }) + falls;    // returns an svg STRING
//   svg += tatami + dadShadow + joroShadow(girlSvg, "tatami", { k, anchor: [x, y], crown: [x, y], hh: 1.2, lamp: [x, y], t, open, clip: dadD }) + people;   // 39
// ONE flat hard-edged silhouette: the body + 8 legs (4 a side, their hips spread DOWN THE BACK), under one group opacity (overlaps never darken).
// body = the person's shape in ITS OWN screen px, any of: a path "d" string; one polygon [[x, y], ...]; a list of polygons / d strings; an svg
// fragment string ("<g>...") = a DRAWN figure (drawStock / drawJoro output: flattened to the shadow colour by a filter, any pose); or
// { d | svg, anchor, crown, k, strandD, front } (joroProfileBody's result: its d is the shape, its anchor / crown / k / front are used unless o gives them).
// surface = "cliff" | "tatami" | "wall". o:
//   k 60            px per head height of the BODY as drawn (before projection); the legs are 1.6 / 2.0 / 1.8 x it; FIX: 0.30 hh wide at the root,
//                   0.20 / 0.12 at the knees, then a curved tarsus to a point (never under minPx 6 SCREEN px before its last 0.5 hh)
//   anchor [0, 0]   the body's base point in its own px (floor point under it)          at = anchor   where that point lands on the surface (px)
//   crown, hh 1.6   crown [x, y] of the body's head; FIX: the TOP pair's hips sit hh head heights below it (default 1.6; child: pass 1.2) and the other
//                   three pairs hipGap 0.45 hh further down each (1.6 / 2.05 / 2.5 / 2.95);  or shoulder [x, y] = the top hip itself
//   down 90         deg: the body's own down axis on screen (a leaning body: its spine direction)
//   open 1          0..1: 0 = folded inside the body shape (nothing shows), pairs unfold 5 f each, 3 f apart (14 f in all), upper pair first;
//                   each leg swings its femur out first, then opens knee 1, then knee 2 (shot 39: drive open over 20 f)
//   t 0, flex 1     the knees flex +-12 deg x flex (T 20 f, own phase per leg); flex true = 1, false = 0
//   femur null      [[4 deg], [4 deg]] = each femur's angle from the down axis for the screen-right and the screen-left side, LOWEST pair first. Default
//                   80 / 102 / 126 / 150 with knees 48 / 56 / 64 / 70 and 28 / 34 / 40 / 45 deg: the top two pairs arch 0.9 and 1.4 hh above their hips.
//                   front +1 | -1 (set by joroProfileBody): the side she FACES uses 80 / 100 / 124 / 132, so its top leg passes under her chin, over the hands
//   dirs null       [4 deg] hip -> tip directions instead (lowest pair first; the old option);  lean [0, 0]  deg added (right, left side)
//   leg 1           scale on the leg lengths     width [0.30, 0.20, 0.12, 0]     bow 0.2  hh the tarsus is bowed     strands true, strandPx 3  (Bd's 2 strand lines)
//   SIZE (frame 0): the shadow is 7.8 x k x scale px high (legs included): on the 700 px cliff use k x scale >= 84 (k 38 at 2.2 = 652 px). Its legs span
//                   +-3.8 hh x scale (+-320 px there): pass within = the cliff's path so the tips end at the rock's edge.
//   project         "cliff" | "tatami": default by surface (cliff and wall are upright, tatami lies on the floor); override with scale / long / flat
//     cliff  upright, scale 2.2 about anchor -> at;  #3a2a1c x 0.70 (FIX)       wall  upright, scale 1.5;  #3a2a1c x 0.5        (o.lamp is not used upright:
//            place the shadow with at, on the side of the body away from the light)
//     tatami sheared along the floor away from o.lamp [x, y] (px, the floor point under the lamp), long 1.6 x the body height, flat 0.5 (how
//            much the floor's depth is squeezed on screen); the body's ground line keeps its width;  #5a3f1e x 0.65 (FIX).  o.dir deg replaces lamp
//   flip false      mirror the shadow left-right            colour, opacity: override the surface's
//   clip null       path d (px) of what stands IN FRONT (a person, HIS shadow): the shadow is cut out there      within null   path d: it shows only inside
//   owner null      string: logs the 8 legs in screen px
//   joroShadow.last = { tips [8], knees [8][2], roots [8] (screen px; null for a folded leg), matrix [a, b, c, d, e, f], open [4], height (px, crown to base) }
//   joroProfileBody(t, { x: 0, y: 0, k: 40, yaw: 90, mode: "spin" }) -> { d, strandD, svg, anchor: [x, y], crown, k, front, hands: [[x, y], [x, y]], out: [x, y] }
//   FIX: HER profile as one crafted silhouette, 7.8 hh high, floor point x, y, facing screen right (yaw < 0: left): head with nose and chin, the hair down
//   her back to the knee, both forearms raised 0.9 hh forward at chest height with their sleeves, a waist 15 % narrower than the hip, a flared skirt, and
//   the 2 strand lines (strandD: hand to hand, and forward-down to `out`, strandLen 2.4 hh; joroShadow strokes them 3 screen px). The hands circle in
//   joroSpin(t, mode): use the SAME t and mode as the dim woman behind the falls. svg = the same shape filled o.colour "#232a3f" (a stand-in figure).
//   o.drawn true = the old result: F1's drawn woman in profile ({ svg, anchor, crown, k }; flattened by the shadow's filter).
//
// ---------------------------------------------------------------------------------------------------------------------------- joroLegTip
//   const T = joroLegTip(t - t0, { x: 330, waterY: 1200, k: 120, dir: +1 });   svg += poolBack + T.svg + waterFront;   // keep calling until T.waterDone
//   -> { svg (the leg, cut at the water line, + water), water (its rings + wake alone, never cut), ringAt: [{ x, y, t, what, main }],
//        cross: [x, ...] (where it cuts the water line NOW), pts: [knee1, knee2, tip], done (the leg is under, 30 f), waterDone (its last ring is gone, about 57 f) }
// Shot 17: tibia + tarsus rise out of the water in 6 f to a tall arch (o.arch deg at the knee), hold 6 f (the tip stirs the surface), then are PULLED
// under along her path in 18 f, knee first, tip last (a chain drawn through the water: no bend is animated by hand). t = seconds from the leg's first frame.
//   x               px: the screen x of the KNEE (the top of the arch) = 1 m behind where she sank; or at: [x, y] (y = waterY). It slides 7.6 hh toward dir.
//   waterY          px: the caller's water line           dir +1   screen side she sank toward (+1 right)
//   k 120           FIX: draw it at k 115 OR MORE: the arch stands 2.8 hh over the water (335 px at k 120, 322 at k 115); under k 110 it is a wire
//   thick 1         x the widths (FIX: tibia 0.26 -> 0.18 hh, tarsus 0.18 -> a point, the tarsus bowed bow 0.25 hh; rings at least 8 px long)
//   arch 44         deg between tibia and tarsus at the knee while held (FIX: 70 could not stand 330 px high)       slope 18   deg her path dips
//   wet "#a9d6c8"   the wet edge line on the UPPER side (at least 3 px), the water-line ticks, the rings and the wake        owner null   logs it (logLeg)
//   rings true      FIX: T.svg carries the water's marks: 3 rings where the tarsus stands (from f 4) and 3 where the tip goes under (the MAIN ones), each
//                   growing r 0.3 -> 1.2 hh in 18 f, 5 f apart; and the wake, a line 1.0 hh long trailing the tarsus as it slices under (it lies and fades
//                   8 f). false = leg only: draw T.water yourself (over your water) or your own rings from ringAt.
//   ringAt: every time a part breaks the surface: "knee-up" (t about 1 f), "tip-out", "knee-in", "tip-in" (main: true = the last thing to go under);
//   x, y = waterY in px, t in s from the leg's first frame.
import { logLeg } from "../../limbs.mjs";
import { uid } from "../stock/draw.mjs";
import { joroFace, drawJoro, joroSpin } from "./jorogumo.mjs";

export const JORO_LEGS = { seg: [2.6, 3.2, 3.0], width: [0.30, 0.22, 0.14, 0], tipWidth: [0.26, 0.18, 0], bow: 0.2, ratio: 0.6, ink: "#15111c", edge: "#6f86a8", gold: "#e0b23c", goldS: "#b8892b",
  navy: "#1a2036", navyL: "#33406a", collar: "#f1e9d8", skin: "#efe3dc", skinS: "#d3c3c6", red: "#b3262e", redS: "#7f1a24", sheen: "#3d3560", wet: "#a9d6c8",
  // the true form's rest: each femur's direction (deg from the hair's way, front pair first) and its two knee bends; restDirs (hip -> tip) follows from them
  ceilingLeg: 0.77, restFemur: [78, 96, 114, 131], restBend: [66, 68, 68, 70], restBend2: [46, 48, 48, 50], restDirs: null, foldBend: 120,
  shadowSeg: [1.6, 2.0, 1.8], shadowWidth: [0.30, 0.20, 0.12, 0], shadowHipTop: 1.6, shadowHipGap: 0.45, shadowFemur: [80, 102, 126, 150], shadowFemurFront: [80, 100, 124, 132], shadowBend: [48, 56, 64, 70], shadowBend2: [28, 34, 40, 45],
  surfaces: { cliff: { colour: "#3a2a1c", opacity: 0.7, scale: 2.2 }, wall: { colour: "#3a2a1c", opacity: 0.5, scale: 1.5 }, tatami: { colour: "#5a3f1e", opacity: 0.65, long: 1.6, flat: 0.5 } },
  cordClear: 1.2, faceHalf: 0.39 };
const J = JORO_LEGS, D2R = Math.PI / 180, TAU = 2 * Math.PI, F = 1 / 30;
const r2 = (v) => Math.round(v * 100) / 100, P = (p) => `${r2(p[0])},${r2(p[1])}`;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const smooth = (u) => { const x = clamp(u); return x * x * (3 - 2 * x); }, easeOut = (u) => 1 - Math.pow(1 - clamp(u), 3);
const hash = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 4.7) * 43758.5453; return v - Math.floor(v); };
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const dirOf = (deg) => [Math.cos(deg * D2R), Math.sin(deg * D2R)];

// ---- the chain: femur along +x, each knee turns the next segment by its bend (clockwise on screen for s = +1)
const endOf = (L, b1, b2) => [L[0] + L[1] * Math.cos(b1 * D2R) + L[2] * Math.cos((b1 + b2) * D2R), L[1] * Math.sin(b1 * D2R) + L[2] * Math.sin((b1 + b2) * D2R)];
function solveBend(L, d, ratio, maxB) {   // the knee-1 bend whose chain end is d from the hip (the reach falls as the bend grows)
  const f = (b) => Math.hypot(...endOf(L, b, b * ratio)); let lo = 0.5, hi = maxB; const dd = clamp(d, f(hi), f(lo));
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) > dd) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function fkPts(hip, a0, s, b1, b2, L) {
  const k1 = add(hip, dirOf(a0), L[0]), k2 = add(k1, dirOf(a0 + s * b1), L[1]);
  return [hip, k1, k2, add(k2, dirOf(a0 + s * (b1 + b2)), L[2])];
}
function ikPts(hip, tip, s, L, ratio, maxB) {
  const d = dist(hip, tip), b1 = solveBend(L, d, ratio, maxB), b2 = b1 * ratio, E = endOf(L, b1, b2);
  const a0 = (d > 1e-6 ? Math.atan2(tip[1] - hip[1], tip[0] - hip[0]) / D2R : 0) - s * Math.atan2(E[1], E[0]) / D2R;
  const pts = fkPts(hip, a0, s, b1, b2, L);
  return { pts, b1, b2, a0, reached: dist(pts[3], tip) < 0.5 };
}

J.restDirs = J.restFemur.map((fm, j) => { const E = endOf(J.seg, J.restBend[j], J.restBend2[j]); return +(fm - Math.atan2(E[1], E[0]) / D2R).toFixed(2); });

// ---- one limb as svg: pts (2+ points), W = px width at each point, s = arch side
const circ = (c, r) => `M${r2(c[0] - r)},${r2(c[1])}a${r2(r)},${r2(r)} 0 1,1 ${r2(2 * r)},0a${r2(r)},${r2(r)} 0 1,1 ${r2(-2 * r)},0z`;
function quad(q) {   // clockwise on screen, so every subpath of one fill winds the same way
  let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], n = q[(i + 1) % q.length]; a += p[0] * n[1] - n[0] * p[1]; }
  return "M" + (a < 0 ? [...q].reverse() : q).map(P).join("L") + "z";
}
function limbSvg(pts, W, s, o) {
  const m = pts.length - 1, lm = m - 1, k = o.k, U = [], N = [], Ls = [];
  for (let i = 0; i < m; i++) { const l = dist(pts[i], pts[i + 1]) || 1e-6, u = [(pts[i + 1][0] - pts[i][0]) / l, (pts[i + 1][1] - pts[i][1]) / l]; U.push(u); N.push([s * u[1], -s * u[0]]); Ls.push(l); }
  // the last segment runs to a point: it holds its width longer than a straight taper, never under o.minW px before the last o.tipLen px, and is
  // a CURVE (o.bow px toward the arch side at its middle; both ends stay on the rig's points), so the tarsus reads as a claw, not a wire
  const taper = W[m] < 0.01, bow = taper ? (o.bow ?? 0) : 0, tl = taper ? Math.min(o.tipLen ?? 0, Ls[lm] * 0.5) : 0, floorW = taper ? Math.min(o.minW ?? 0, W[lm]) : 0;
  const Cq = bow ? add(add(pts[lm], U[lm], Ls[lm] / 2), N[lm], 2 * bow) : null;
  const pos = (i, a) => { if (i !== lm || !Cq) return add(pts[i], U[i], a); const u = clamp(a / Ls[i]), v = 1 - u; return [v * v * pts[i][0] + 2 * u * v * Cq[0] + u * u * pts[m][0], v * v * pts[i][1] + 2 * u * v * Cq[1] + u * u * pts[m][1]]; };
  const nrm = (i, a) => { if (i !== lm || !Cq) return N[i]; const u = clamp(a / Ls[i]), tx = (1 - u) * (Cq[0] - pts[i][0]) + u * (pts[m][0] - Cq[0]), ty = (1 - u) * (Cq[1] - pts[i][1]) + u * (pts[m][1] - Cq[1]), l = Math.hypot(tx, ty) || 1; return [s * ty / l, -s * tx / l]; };
  const base = (i, a) => { const u = clamp(a / Ls[i]); return W[i] * (1 - u) * (1 + 0.9 * u); };
  const wAt = (i, a) => { if (!taper || i !== lm) return lerp(W[i], W[i + 1], clamp(a / Ls[i])); if (tl <= 0) return base(i, a);
    const a0 = Ls[i] - tl; return a <= a0 ? Math.max(base(i, a), floorW) : Math.max(base(i, a0), floorW) * clamp((Ls[i] - a) / tl); };
  let d = circ(pts[0], W[0] / 2);
  for (let i = 0; i < m; i++) {
    if (taper && i === lm) { const us = []; for (let q = 0; q < 16; q++) us.push(q / 16); if (tl > 0) us.push(1 - tl / Ls[i]); us.sort((a, b) => a - b);
      const up = us.map((u) => add(pos(i, Ls[i] * u), nrm(i, Ls[i] * u), wAt(i, Ls[i] * u) / 2)), dn = us.map((u) => add(pos(i, Ls[i] * u), nrm(i, Ls[i] * u), -wAt(i, Ls[i] * u) / 2)).reverse(); d += quad([...up, pts[m], ...dn]); continue; }
    d += quad([add(pts[i], N[i], W[i] / 2), add(pts[i + 1], N[i], W[i + 1] / 2), add(pts[i + 1], N[i], -W[i + 1] / 2), add(pts[i], N[i], -W[i] / 2)]);
    if (i < m - 1 && W[i + 1] > 0.3) d += circ(pts[i + 1], W[i + 1] / 2);
  }
  const col = o.colour ?? J.ink;
  if (o.silhouette) return `<path d="${d}" fill="${col}"/>`;
  let g = `<path d="${d}" fill="${col}"/>`;
  if ((o.edge ?? "out") !== "none") {   // the edge line: just inside one side, round the knees; it ends where the leg gets thinner than 2.4 x the line
    const out = (o.edge ?? "out") === "out", sg = out ? 1 : -1, ew = Math.max((o.edgeW ?? 0.03) * k, Math.min(3, 0.05 * k));
    const off = (w) => Math.max(0, w / 2 - Math.min(ew * 0.9, w * 0.28));
    let e = "";
    for (let i = 0; i < m; i++) {
      const last = i === m - 1; let aS = 0, aE = Ls[i];
      if (last) { aE = Ls[i] * 0.8; while (aE > Ls[i] * 0.3 && wAt(i, aE) < 2.4 * ew) aE -= Ls[i] * 0.04; }
      if (!out) {   // concave side: both lines stop where they meet
        if (i > 0) { const c = U[i - 1][0] * U[i][0] + U[i - 1][1] * U[i][1], tn = Math.tan(Math.acos(clamp(c, -1, 1)) / 2); aS = Math.min(off(W[i]) * tn, Ls[i] * 0.45); }
        if (!last) { const c = U[i][0] * U[i + 1][0] + U[i][1] * U[i + 1][1], tn = Math.tan(Math.acos(clamp(c, -1, 1)) / 2); aE -= Math.min(off(W[i + 1]) * tn, Ls[i] * 0.45); }
      }
      const nq = last && Cq ? 8 : 1;
      for (let q = 0; q <= nq; q++) { const a = lerp(aS, aE, q / nq), p = add(pos(i, a), nrm(i, a), sg * off(wAt(i, a)));
        e += i === 0 && q === 0 ? `M${P(p)}` : q === 0 && out ? `A${r2(off(W[i]))},${r2(off(W[i]))} 0 0,${s > 0 ? 1 : 0} ${P(p)}` : `L${P(p)}`; }
    }
    g += `<path d="${e}" fill="none" stroke="${o.edgeColour ?? J.edge}" stroke-width="${r2(ew)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (o.rings !== false && o.ringList?.length) {   // gold bands across the leg, a touch proud of it; the concave third in the shade tone
    let gd = "", sh = "";
    for (const R of o.ringList) {
      const i = R.seg; if (R.at - R.len / 2 < 0 || R.at + R.len / 2 > Ls[i]) continue;
      const a0 = R.at - R.len / 2, a1 = R.at + R.len / 2, pr = Math.max(0.012 * k, 0.6), h0 = wAt(i, a0) / 2 + pr, h1 = wAt(i, a1) / 2 + pr, c0 = pos(i, a0), c1 = pos(i, a1), n0 = nrm(i, a0), n1 = nrm(i, a1);
      gd += quad([add(c0, n0, h0), add(c1, n1, h1), add(c1, n1, -h1), add(c0, n0, -h0)]);
      sh += quad([add(c0, n0, -h0 * 0.3), add(c1, n1, -h1 * 0.3), add(c1, n1, -h1), add(c0, n0, -h0)]);
    }
    if (gd) g += `<path d="${gd}" fill="${J.gold}"/><path d="${sh}" fill="${J.goldS}"/>`;
  }
  return `<g>${g}</g>`;
}
function ringList(L, W, k, from = 0, minLen = 0) {   // from 0 = whole leg; from 1 = tibia + tarsus only (the leg tip), segments re-indexed
  const len = Math.max(0.07 * k, minLen), c0 = len / 2 + 0.025 * k, out = [], pair = (seg, c) => out.push({ seg, at: c - c0, len }, { seg, at: c + c0, len });
  if (from === 0) { pair(0, L[0] / 2); pair(0, L[0] - (W[1] / 2 + c0 + len / 2 + 0.02 * k)); }
  pair(1 - from, L[1] / 2); pair(1 - from, L[1] - (W[2] / 2 + c0 + len / 2 + 0.02 * k));
  out.push({ seg: 2 - from, at: L[2] * 0.45, len });
  return out;
}
function legOut(R, s, o, L, W) {
  const k = o.k ?? 60, [hip, k1, k2, tip] = R.pts;
  const svg = limbSvg(R.pts, W, s, { ...o, k, bow: (o.bow ?? J.bow) * k, minW: o.minPx ?? 4, tipLen: (o.tipLen ?? 0.4) * k, ringList: o.silhouette || o.rings === false ? null : ringList(L, W, k) });
  if (o.owner) { const d = dist(hip, k2) || 1, c = [(k2[0] - hip[0]) / d, (k2[1] - hip[1]) / d];
    logLeg({ owner: o.owner, fig: o.fig ?? String(o.owner).split(".")[0], hip, knee: k1, ankle: k2, toe: tip, k: 1, headH: k, creature: true, restRatio: L[0] / L[1], fwd: [s * c[1], -s * c[0]], planted: false }); }
  return { svg, knees: [k1, k2], pts: R.pts, tip, reached: R.reached ?? true, bends: [R.b1, R.b2] };
}
const legDims = (o) => { const k = o.k ?? 60; return { k, L: (o.seg ?? J.seg).map((v) => v * k), W: (o.width ?? J.width).map((v) => v * k) }; };
const bendSign = (hip, tip, o) => { if (!o.archTo) return (o.bend ?? 1) >= 0 ? 1 : -1; const c = (tip[0] - hip[0]) * (o.archTo[1] - hip[1]) - (tip[1] - hip[1]) * (o.archTo[0] - hip[0]); return c < 0 ? 1 : -1; };

export function joroLeg(hip, tip, o = {}) {
  const { L, W } = legDims(o), s = bendSign(hip, tip, o);
  return legOut(ikPts(hip, tip, s, L, o.ratio ?? J.ratio, o.maxBend ?? 124), s, o, L, W);
}
export function joroLegFK(hip, dirDeg, bends, o = {}) {
  const { L, W } = legDims(o), s = (o.bend ?? 1) >= 0 ? 1 : -1, b1 = Math.max(0, bends[0]), b2 = Math.max(0, bends[1]);
  return legOut({ pts: fkPts(hip, dirDeg, s, b1, b2, L), b1, b2, reached: true }, s, o, L, W);
}

// =============================================================================================================== the true form (shot 28)
const ABD = { yc: -2.07, a: 1.65, b: 1.85, bands: [0.55, 0.5, 0.5, 0.5, 0.5, 0.45, 0.3, 0.4], sag: 0.34 };
const LOBE = { cx: 0.5, rx: 0.475, ry: 0.4 }, HEADY = 0.8, HIP_PHI = [42, 14, -14, -42], STEP_ORDER = [0, 5, 2, 7, 4, 1, 6, 3];
const eggPt = (tau) => [ABD.a * Math.sin(tau) * (1 + 0.12 * Math.cos(tau)), ABD.yc - ABD.b * Math.cos(tau)];
function abdomenSvg(k) {   // local px (hh x k), origin = body centre, rear = -y
  const S = (v) => r2(v * k), id = uid("jab"), yF = ABD.yc + ABD.b, cum = [0]; ABD.bands.forEach((b) => cum.push(cum.at(-1) + b));
  let egg = ""; for (let i = 0; i < 72; i++) { const p = eggPt(i / 72 * TAU); egg += (i ? "L" : "M") + `${S(p[0])},${S(p[1])}`; } egg += "z";
  const yb = (c, x) => yF - c + ABD.sag * (x / 1.9) ** 2, curve = (c) => `M${S(-1.9)},${S(yF - c + ABD.sag)}Q0,${S(yF - c - ABD.sag)} ${S(1.9)},${S(yF - c + ABD.sag)}`;
  const cols = [J.gold, J.navy, J.gold, J.navy, J.gold, J.navy, J.gold, J.red];
  let g = `<clipPath id="${id}"><path d="${egg}"/></clipPath><g clip-path="url(#${id})"><path d="${egg}" fill="${J.gold}"/>`;
  for (let i = 1; i < 8; i++) g += `<path d="${curve(cum[i])}L${S(1.9)},${S(-4.6)}L${S(-1.9)},${S(-4.6)}z" fill="${cols[i]}"/>`;
  if (k >= 30) {   // dots on the gold bands, in rows that follow the band
    let dd = ""; const r = Math.max(0.018 * k, 0.7);
    for (let i = 0; i < 7; i += 2) { const rows = ABD.bands[i] >= 0.45 ? 2 : 1;
      for (let q = 0; q < rows; q++) { const c = cum[i] + ABD.bands[i] * (q + 1) / (rows + 1);
        for (let x = -1.52 + (q ? 0.08 : 0); x <= 1.53; x += 0.16) dd += circ([x * k, yb(c, x) * k], r); } }
    g += `<path d="${dd}" fill="${J.navy}"/>`;
  }
  let web = "", edges = "";
  for (let i = 1; i < 6; i += 2) {   // the dark bands: a web (spokes + sagging threads), edged
    const c0 = cum[i], c1 = cum[i + 1], cm = (c0 + c1) / 2; edges += curve(c0) + curve(c1);
    for (let x = -1.5; x <= 1.51; x += 0.3) web += `M${S(x * 0.97)},${S(yb(c0, x * 0.97))}L${S(x * 1.03)},${S(yb(c1, x * 1.03))}`;
    for (const cc of [lerp(c0, c1, 0.36), lerp(c0, c1, 0.7)]) { web += `M${S(-1.5)},${S(yb(cc, -1.5))}`; for (let x = -1.2; x <= 1.51; x += 0.3) web += `Q${S(x - 0.15)},${S(yb(cc, x - 0.15) + 0.055 * (cc < cm ? 1 : 1.3))} ${S(x)},${S(yb(cc, x))}`; }
  }
  if (k >= 45) g += `<path d="${web}" fill="none" stroke="${J.edge}" stroke-width="${r2(Math.max(0.012 * k, 0.7))}"/>`;
  g += `<path d="${edges}" fill="none" stroke="${J.edge}" stroke-width="${r2(Math.max(0.02 * k, 0.8))}"/>`;
  let rad = ""; const yR = ABD.yc - ABD.b; for (const x of [-0.95, -0.48, 0, 0.48, 0.95]) rad += `M${S(x * 0.12)},${S(yR + 0.04)}L${S(x)},${S(yb(cum[7], x))}`;
  g += `<path d="${rad}" fill="none" stroke="${J.redS}" stroke-width="${r2(Math.max(0.025 * k, 0.8))}" stroke-linecap="round"/>`;
  g += `<path d="M${S(-3)},${S(-5)}H${S(3)}V${S(1)}H${S(-3)}z${egg.replace(/,(-?[\d.]+)/g, (_, y) => `,${r2(+y + 0.32 * k)}`)}" fill-rule="evenodd" fill="${J.ink}" opacity="0.2"/></g>`;   // shade on the rear: she is lit from the lamp below
  return g + `<path d="${egg}" fill="none" stroke="${J.ink}" stroke-width="${r2(Math.max(0.03 * k, 1))}"/>`;
}
function thoraxSvg(k) {   // a short neck and a narrow collar V in the notch between the two lobes (the chin sits ON the lobes: no bib)
  const S = (v) => r2(v * k), ln = r2(Math.max(0.018 * k, 0.8));
  let g = `<path d="M${S(-0.1)},${S(0.05)}L${S(0.1)},${S(0.05)}L${S(0.12)},${S(HEADY - 0.4)}L${S(-0.12)},${S(HEADY - 0.4)}z" fill="${J.skinS}" stroke="${J.ink}" stroke-width="${ln}"/>`;
  g += `<path d="M0,${S(-0.12)}L${S(0.125)},${S(0.3)}L${S(0.06)},${S(0.3)}L0,${S(0.08)}L${S(-0.06)},${S(0.3)}L${S(-0.125)},${S(0.3)}z" fill="${J.collar}" stroke="${J.ink}" stroke-width="${ln}" stroke-linejoin="round"/>`;
  for (const sd of [1, -1]) {
    const cx = sd * LOBE.cx;
    g += `<ellipse cx="${S(cx)}" cy="0" rx="${S(LOBE.rx)}" ry="${S(LOBE.ry)}" fill="${J.navy}" stroke="${J.ink}" stroke-width="${r2(Math.max(0.025 * k, 1))}"/>`;
    const arc = (rx, ry, a0, a1) => { const p0 = [cx + sd * rx * Math.cos(a0 * D2R), ry * Math.sin(a0 * D2R)], p1 = [cx + sd * rx * Math.cos(a1 * D2R), ry * Math.sin(a1 * D2R)]; return `M${S(p0[0])},${S(p0[1])}A${S(rx)},${S(ry)} 0 0,${sd > 0 ? 1 : 0} ${S(p1[0])},${S(p1[1])}`; };
    g += `<path d="${arc(0.36, 0.29, 10, 105)}" fill="none" stroke="${J.navyL}" stroke-width="${S(0.07)}" stroke-linecap="round"/>`;
    if (k >= 45) g += `<path d="${arc(0.22, 0.17, -150, -20)}" fill="none" stroke="${J.edge}" stroke-width="${r2(Math.max(0.012 * k, 0.7))}" stroke-linecap="round"/>`;
  }
  return g;
}
// the hair: ONE joined mass behind the head. Local hh (y toward the frame bottom): it starts each side of the face at jaw height, is 1.5 wide at the
// crown, 2.6 wide 2.0 further down, solid to 3.0 below the crown; only the last 1.2 splits into the 8 points. at(u, y, lag) -> screen px (u -1..1 across)
const HAIR = { jaw: HEADY - 0.26, crown: HEADY + 0.5, solid: 3.0, len: [3.8, 4.08, 4.2, 4.1, 4.2, 4.12, 3.98, 3.74] };
const hairHalf = (y) => { const c = HAIR.crown; return y <= c ? lerp(0.43, 0.75, Math.pow(clamp((y - HAIR.jaw) / (c - HAIR.jaw)), 0.8)) : y <= c + 2 ? lerp(0.75, 1.3, Math.pow((y - c) / 2, 0.85)) : lerp(1.3, 1.38, clamp((y - c - 2) / 1)); };
function hairMass(at, k, sheen) {
  const c = HAIR.crown, yS = c + HAIR.solid, edge = (sd) => { const p = [at(sd * 0.3 / 0.43, HAIR.jaw - 0.04, 0)]; for (let q = 0; q <= 12; q++) { const y = lerp(HAIR.jaw + 0.1, yS, q / 12); p.push(at(sd, y, 0)); } return p; };
  const Lf = edge(-1), Rt = edge(1).reverse();
  let d = "M" + Lf.map(P).join("L");
  for (let i = 0; i < 8; i++) {   // 8 blades: from the notch at boundary i down to the point and back up to the notch at boundary i + 1
    const u0 = -1 + i / 4, u1 = u0 + 0.25, uc = (u0 + u1) / 2 + (hash(i, 9) - 0.5) * 0.05, yT = c + HAIR.len[i], lagT = (4 + 4 * hash(i, 5)) * F, ym = lerp(yS, yT, 0.6);
    const tip = at(uc * 1.03, yT, lagT), a = at(lerp(u0, uc, 0.12), ym, lagT * 0.5), b = at(lerp(u1, uc, 0.12), ym, lagT * 0.5), nx = at(u1, i === 7 ? yS : yS + 0.07, 0);
    d += `Q${P(a)} ${P(tip)}Q${P(b)} ${P(nx)}`;
  }
  d += "L" + Rt.map(P).join("L") + "z";
  let g = `<path d="${d}" fill="${J.ink}" stroke="${J.ink}" stroke-width="${r2(Math.max(0.02 * k, 1))}" stroke-linejoin="round"/>`;
  if (sheen) { let sd = ""; for (const [u, y0, y1] of [[-0.68, 0.55, 2.7], [-0.36, 0.75, 3.1], [0.02, 0.5, 2.85], [0.38, 0.8, 3.15], [0.7, 0.6, 2.6]]) { for (let q = 0; q <= 8; q++) { const y = c + lerp(y0, y1, q / 8); sd += (q ? "L" : "M") + P(at(u + 0.03 * Math.sin(q * 0.9 + u * 7), y, 0)); } }
    g += `<path d="${sd}" fill="none" stroke="${J.sheen}" stroke-width="${r2(Math.max(0.028 * k, 1.5))}" stroke-linecap="round" stroke-linejoin="round"/>`; }
  return g;
}

export function joroCeiling(t, o = {}) {
  const k = o.k ?? 130, sw = o.sway ?? 0.06, lg = o.leg ?? J.ceilingLeg, rot0 = o.rot ?? 0, owner = o.owner === undefined ? "joro" : o.owner;
  let x0 = o.faceAt?.[0] ?? o.x ?? 540, shift = 0; const y0 = o.faceAt ? o.faceAt[1] - HEADY * k : o.y ?? 560;
  const need = J.cordClear + J.faceHalf + sw;
  if (o.cordX != null) { const d = x0 - o.cordX; if (Math.abs(d) < need * k) { shift = (d === 0 ? (o.cordSide ?? 1) : Math.sign(d)) * need * k - d; x0 += shift; } }
  const poseAt = (tt) => ({ x: x0 + sw * k * Math.sin(TAU * tt / 2.6), y: y0 + 0.4 * sw * k * Math.sin(TAU * tt / 1.3 + 1.3), rot: rot0 + 1.2 * (sw / 0.06) * Math.sin(TAU * tt / 2.6 + 0.9) });
  const toW = (p, B) => { const c = Math.cos(B.rot * D2R), s = Math.sin(B.rot * D2R); return [B.x + (p[0] * c - p[1] * s) * k, B.y + (p[0] * s + p[1] * c) * k]; };
  const B0 = { x: x0, y: y0, rot: rot0 }, B = poseAt(t), L = J.seg.map((v) => v * lg * k), W = (o.width ?? J.width).map((v) => v * k);
  const U = o.open != null ? clamp(o.open) * 14 : o.twangAt != null ? (t - o.twangAt) * 30 : 14;
  const stepT0 = o.stepAt ?? (o.twangAt != null ? o.twangAt + 14 * F + 0.3 : 0), every = o.stepEvery ?? 0.5, nStep = o.step === false ? -1 : Math.floor((t - stepT0) / every);
  const legs = [], tips = [], knees = [], hips = [], open = [0, 0, 0, 0];
  for (const sd of [1, -1]) for (let j = 0; j < 4; j++) {
    const i = (sd > 0 ? 0 : 4) + j, s = sd, b1r = J.restBend[j], b2r = J.restBend2[j], rt = b2r / b1r, ph = HIP_PHI[j] * D2R;
    const hipL = [sd * (LOBE.cx + LOBE.rx * 0.86 * Math.cos(ph)), LOBE.ry * 0.86 * Math.sin(ph)], th = J.restDirs[j] * D2R;
    const hip0 = toW(hipL, B0), hip = toW(hipL, B), dl = [sd * Math.sin(th), Math.cos(th)], c0 = Math.cos(rot0 * D2R), s0 = Math.sin(rot0 * D2R), dw = [dl[0] * c0 - dl[1] * s0, dl[0] * s0 + dl[1] * c0];
    const E = endOf(L, b1r, b2r), reach = Math.hypot(...E), rest = add(hip0, dw, reach), a0r = Math.atan2(dw[1], dw[0]) / D2R - s * Math.atan2(E[1], E[0]) / D2R;
    // the planted tip: rest, and every 8th step this leg lifts and sets down 0.4 hh along the ceiling, toward the body's centre line (there, back, there ...)
    const su = (dl[1] >= 0 ? 1 : -1) * sd, uT = [-dw[1] * su, dw[0] * su], idx = STEP_ORDER.indexOf(i);
    let done = 0, lift = 0, prog = 0;
    if (nStep >= 0) { done = nStep - 1 >= idx ? Math.floor((nStep - 1 - idx) / 8) + 1 : 0; if (nStep % 8 === idx) { prog = smooth((t - stepT0 - nStep * every) / (10 * F)); lift = Math.sin(Math.PI * prog); } }
    const at = (c) => (c % 2 ? 0.4 * k : 0), along = lerp(at(done), at(done + 1), prog);
    let plant = add(rest, uT, along); if (lift > 0) plant = add(plant, dw, -0.3 * k * lift);
    const rank = (o.order ?? "front") === "rear" ? 3 - j : j, ue = clamp((U - 2 * rank) / 8), e = 0.5 * smooth(ue) + 0.5 * (1 - (1 - ue) * (1 - ue)); open[j] = e;   // a fast attack with no one-frame jump (14 % in f 1), a soft landing
    let R;
    if (e >= 1) R = ikPts(hip, plant, s, L, rt, 124);
    else {   // unfolding: the pose comes from the angles (knees 120 -> rest), its tip is handed over to the plant as it lands
      const b1 = lerp(J.foldBend, b1r, e), b2 = lerp(J.foldBend, b2r, e), dr = B.rot - rot0, a0 = lerp(a0r - s * 25, a0r, e) + dr;
      const tipS = fkPts(hip, a0, s, b1, b2, L)[3], tipR = fkPts(hip, a0r + dr, s, b1r, b2r, L)[3], w = smooth(e);
      R = ikPts(hip, [tipS[0] + (plant[0] - tipR[0]) * w, tipS[1] + (plant[1] - tipR[1]) * w], s, L, b2 / b1, 124);
    }
    const Lg = legOut(R, s, { k, edge: o.edge ?? "in", owner: owner ? `${owner}.${sd > 0 ? "R" : "L"}${j}` : null, fig: owner }, L, W);
    legs[i] = Lg.svg; tips[i] = Lg.tip; knees[i] = Lg.knees; hips[i] = hip;
  }
  const back = [3, 7, 2, 6, 1, 5, 0, 4].map((i) => legs[i]).join("");
  const body = `<g transform="translate(${r2(B.x)},${r2(B.y)}) rotate(${r2(B.rot)})">${abdomenSvg(k)}${thoraxSvg(k)}</g>`;
  const head = toW([0, HEADY], B), chin = toW([0, HEADY - 0.5], B), crown = toW([0, HEADY + 0.5], B);
  let front = "", hairEnd = crown[1];
  if (o.hair !== false) {
    const hs = o.hairSway ?? 0.08, yEnd = HAIR.crown + 4.2, hairAt = (u, y, lag) => { const f = clamp((y - HAIR.jaw) / (yEnd - HAIR.jaw)), tt = t - (f * 12 * F + lag), Bq = poseAt(tt);
      const p = toW([u * hairHalf(Math.min(y, HAIR.crown + HAIR.solid)), y], { ...Bq, rot: lerp(Bq.rot, rot0, f) }); p[0] += hs * k * Math.pow(f, 1.4) * Math.sin(TAU * (tt - (u + 1) * 1.4) / 3.2); return p; };
    front = hairMass(hairAt, k, k >= 40); for (let i = 0; i < 8; i++) hairEnd = Math.max(hairEnd, hairAt(0, HAIR.crown + HAIR.len[i], 0)[1]);
  }
  const fState = o.face ?? "black";
  let face = joroFace(head[0], head[1], k, fState, { rot: 180 + B.rot, hairDir: 90 + rot0, t, owner: owner || null, neck: { top: chin, base: toW([0, 0.2], B) }, ...(o.faceO ?? {}) });
  if ((fState === "black" || fState?.state === "black") && o.eyes !== false) {   // her black eyes, 0.22 hh wide each (the face's own are 0.19): level almonds over them, one glint
    const ew = (o.eyeW ?? 0.22) * k / 2, eh = 0.058 * k;
    const le = joroFace.last?.eyes ?? [];
    for (const sd of [1, -1]) { const c = le.find((q) => q.side === sd)?.c ?? toW([-sd * 0.175, HEADY + 0.05], B), gl = Math.max(0.02 * k, 1.2);
      face += `<g transform="translate(${r2(c[0])},${r2(c[1])}) rotate(${r2(180 + B.rot)})"><path d="M${r2(-ew)},0C${r2(-ew * 0.5)},${r2(-eh * 1.25)} ${r2(ew * 0.45)},${r2(-eh * 1.2)} ${r2(ew)},${r2(-0.006 * k)}C${r2(ew * 0.45)},${r2(eh * 0.62)} ${r2(-ew * 0.5)},${r2(eh * 0.62)} ${r2(-ew)},0z" fill="#0b0a10" stroke="#0b0a10" stroke-width="${r2(Math.max(0.012 * k, 0.8))}" stroke-linejoin="round"/><circle cx="${r2(0.03 * k)}" cy="${r2(-0.022 * k)}" r="${r2(gl)}" fill="#8fa6c8"/></g>`; }
  }
  const xs = [...tips, ...knees.flat(), [B.x - 1.9 * k, B.y - 4.1 * k], [B.x + 1.9 * k, hairEnd]], box = { x0: Math.min(...xs.map((p) => p[0])), y0: Math.min(...xs.map((p) => p[1])), x1: Math.max(...xs.map((p) => p[0])), y1: Math.max(...xs.map((p) => p[1])) };
  return { back, body, front, face, svg: back + body + front + face, tips, knees, hips, head, chin, crown, hairEnd, box, shift, cordGap: o.cordX != null ? Math.abs(head[0] - o.cordX) / k - J.faceHalf : null, open };
}

// ================================================================================================================ the shadow (shots 1, 39)
const polyD = (p) => "M" + p.map(P).join("L") + "z";
function bodyParts(body) {   // -> { d (path data), frag (svg to flatten) }
  if (body == null) return { d: "", frag: "" };
  if (typeof body === "string") return body.trimStart().startsWith("<") ? { d: "", frag: body } : { d: body, frag: "" };
  if (!Array.isArray(body)) return body.d ? { d: body.d, frag: "" } : { d: "", frag: body.svg ?? "" };
  if (typeof body[0]?.[0] === "number") return { d: polyD(body), frag: "" };
  const parts = body.map(bodyParts); return { d: parts.map((x) => x.d).join(""), frag: parts.map((x) => x.frag).join("") };
}
export function joroShadow(body, surface = "cliff", o = {}) {
  const S = J.surfaces[surface] ?? J.surfaces.cliff, bo = body && !Array.isArray(body) && typeof body === "object" ? body : {};
  const hh = o.k ?? bo.k ?? 60, t = o.t ?? 0, flex = o.flex === true || o.flex == null ? 1 : +o.flex || 0, lg = o.leg ?? 1, crownP = o.crown ?? bo.crown;
  const colour = o.colour ?? S.colour, opacity = o.opacity ?? S.opacity, anchor = o.anchor ?? bo.anchor ?? [0, 0], at = o.at ?? anchor, fl = o.flip ? -1 : 1;
  let M;
  if ((o.project ?? (surface === "tatami" ? "tatami" : "cliff")) === "tatami") {   // height above the base runs along the floor, away from the lamp
    const flat = o.flat ?? S.flat ?? 0.5, long = o.long ?? S.long ?? 1.6; let df = o.dir != null ? dirOf(o.dir) : o.lamp ? [at[0] - o.lamp[0], (at[1] - o.lamp[1]) / flat] : [0.5, 1];
    const dl = Math.hypot(...df) || 1; df = [df[0] / dl, df[1] / dl];
    if (Math.abs(df[1]) < 0.5) { const sy = df[1] < 0 ? -1 : 1, sx = df[0] < 0 ? -1 : 1; df = [sx * Math.sqrt(0.75), sy * 0.5]; }   // never flatter than 30 deg to the ground line
    const A = [df[0] * long, df[1] * long * flat];
    M = [fl, 0, -A[0], -A[1], at[0] - fl * anchor[0] + anchor[1] * A[0], at[1] + anchor[1] * A[1]];
  } else { const sc = o.scale ?? S.scale ?? 2.2; M = [fl * sc, 0, 0, sc, at[0] - fl * sc * anchor[0], at[1] - sc * anchor[1]]; }
  const toS = (p) => [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]];
  const dn = o.down ?? 90, Dv = dirOf(dn), Xv = [Dv[1], -Dv[0]], gap = o.hipGap ?? J.shadowHipGap;
  const root0 = o.shoulder ?? (crownP ? add(crownP, dirOf(dn), (o.hh ?? (o.child ? 1.2 : J.shadowHipTop)) * hh) : add(anchor, Dv, -3 * gap * hh));   // the TOP pair's hip
  const fr = o.front ?? bo.front ?? 0, femurs = o.femur ?? [fr > 0 ? J.shadowFemurFront : J.shadowFemur, fr < 0 ? J.shadowFemurFront : J.shadowFemur];   // [screen-right side, left side], lowest pair first
  const L = J.shadowSeg.map((v) => v * hh * lg), lean = o.lean ?? [0, 0], U = clamp(o.open ?? 1) * 14;
  const det = M[0] * M[3] - M[1] * M[2], sScale = Math.sqrt(Math.abs(det)), mirror = det < 0;
  const q1 = M[0] * M[0] + M[1] * M[1] + M[2] * M[2] + M[3] * M[3], sMin = Math.sqrt(Math.max(1e-6, (q1 - Math.sqrt(Math.max(0, q1 * q1 - 4 * det * det))) / 2));   // the projection's thinnest direction
  let legs = ""; const tips = [], knees = [], roots = [], open = [0, 0, 0, 0];
  for (const sd of [1, -1]) for (let j = 0; j < 4; j++) {   // j 0 = the lowest pair, 3 = the top pair
    const i = (sd > 0 ? 0 : 4) + j, e = clamp((U - 3 * (3 - j)) / 5); open[j] = e; tips[i] = knees[i] = roots[i] = null;
    if (e <= 0) continue;
    const b1r = J.shadowBend[j], b2r = J.shadowBend2[j], E = endOf(L, b1r, b2r), fem = (o.dirs ? o.dirs[j] + Math.atan2(E[1], E[0]) / D2R : femurs[sd > 0 ? 0 : 1][j]) + lean[sd > 0 ? 0 : 1];
    const a0R = dn - fem;   // the screen-right leg (s = +1): its femur's screen direction; the left one mirrors about the down axis
    const ph = hash(i, 1) * TAU, w = TAU * t / (20 * F), f1 = 12 * flex * e * Math.sin(w + ph), f2 = 7 * flex * e * Math.sin(w + ph + 1.1), f0 = 3 * flex * e * Math.sin(w + ph + 2.3);
    // staggered: the femur swings out of the body with the lower leg still shut on it, then knee 1 opens, then knee 2
    const aR = lerp(dn, a0R, smooth(e / 0.6)) + f0, a0 = sd > 0 ? aR : 2 * dn - aR, b1 = lerp(176, b1r, smooth((e - 0.15) / 0.7)) + f1, b2 = lerp(176, b2r, smooth((e - 0.4) / 0.6)) + f2;
    const root = add(add(root0, Xv, sd * 0.12 * hh), Dv, (3 - j) * gap * hh), wf = Math.min(1, e * 4), Wd = (o.width ?? J.shadowWidth).map((v) => v * hh * wf);
    const pts = fkPts(root, a0, sd, b1, b2, L);
    legs += limbSvg(pts, Wd, sd, { k: hh, silhouette: true, colour, bow: (o.bow ?? J.bow) * hh * smooth((e - 0.4) / 0.6), minW: (o.minPx ?? 6) / sMin * wf, tipLen: 0.5 * hh });
    const sp = pts.map(toS); roots[i] = sp[0]; knees[i] = [sp[1], sp[2]]; tips[i] = sp[3];
    if (o.owner) { const sg = mirror ? -sd : sd, d = dist(sp[0], sp[2]) || 1, c = [(sp[2][0] - sp[0][0]) / d, (sp[2][1] - sp[0][1]) / d];
      logLeg({ owner: `${o.owner}.${sd > 0 ? "R" : "L"}${j}`, fig: o.owner, hip: sp[0], knee: sp[1], ankle: sp[2], toe: sp[3], k: 1, headH: hh * sScale, creature: true, fwd: [sg * c[1], -sg * c[0]], planted: false, shadow: true }); }
  }
  const B = bodyParts(body), mt = `matrix(${M.map((v) => +v.toFixed(4)).join(",")})`;
  const strands = bo.strandD && o.strands !== false ? `<path d="${bo.strandD}" fill="none" stroke="${colour}" stroke-width="${r2((o.strandPx ?? 3) / sScale)}" stroke-linecap="round"/>` : "";
  let inner = `<g transform="${mt}" fill="${colour}">${B.d ? `<path d="${B.d}"/>` : ""}${B.frag}${strands}${legs}</g>`, defs = "";
  if (B.frag) { const id = uid("jsf"), c = colour.match(/[0-9a-f]{2}/gi).map((h) => +(parseInt(h, 16) / 255).toFixed(4));   // any drawn figure -> one flat colour, hard edge
    defs += `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 ${c[0]} 0 0 0 0 ${c[1]} 0 0 0 0 ${c[2]} 0 0 0 30 -6"/></filter>`;
    inner = `<g filter="url(#${id})">${inner}</g>`; }
  if (o.within) { const id = uid("jsw"); defs += `<clipPath id="${id}"><path d="${o.within}"/></clipPath>`; inner = `<g clip-path="url(#${id})">${inner}</g>`; }
  let attr = `opacity="${opacity}"`;
  if (o.clip) { const id = uid("jsc"); defs += `<clipPath id="${id}"><path clip-rule="evenodd" d="M-20000,-20000H20000V20000H-20000z${o.clip}"/></clipPath>`; attr += ` clip-path="url(#${id})"`; }
  const ys = [...tips, ...knees.flat(), ...(crownP ? [toS(crownP)] : []), toS(anchor)].filter(Boolean).map((p) => p[1]);
  joroShadow.last = { tips, knees, roots, matrix: M, open, height: ys.length ? Math.max(...ys) - Math.min(...ys) : 0 };
  return `${defs}<g ${attr}>${inner}</g>`;
}

// ---- the shot-1 body: HER profile as one crafted silhouette (hh, x = forward, y = up from the floor; 7.8 high): a head with nose and chin, the hair
// down her back to the knee (a gap between it and the skirt below the hip), both forearms raised 0.9 hh forward at chest height, the two sleeves
// hanging from them, a waist 15 % narrower than the hip, a skirt that flares to the hem
const PROFILE = {
  body: [[0.02, 7.8], [0.2, 7.74], [0.33, 7.6], [0.4, 7.42], [0.41, 7.33], [0.47, 7.26], [0.545, 7.19], [0.43, 7.13], [0.455, 7.07], [0.41, 7.03], [0.44, 6.98], [0.4, 6.92], [0.41, 6.85], [0.34, 6.78], [0.16, 6.82], [0.13, 6.6],
    [0.24, 6.48], [0.38, 6.2], [0.41, 5.85], [0.37, 5.45], [0.35, 5.2], [0.4, 4.85], [0.45, 4.4], [0.5, 3.2], [0.6, 1.6], [0.74, 0.5], [0.92, 0.1], [0.94, 0], [-0.84, 0], [-0.82, 0.1], [-0.66, 0.6], [-0.56, 1.6], [-0.46, 3.0],
    [-0.39, 4.4], [-0.35, 4.85], [-0.32, 5.2], [-0.34, 5.6], [-0.38, 6.1], [-0.34, 6.5], [-0.3, 7.0], [-0.3, 7.5], [-0.18, 7.74]],
  hair: [[0.02, 7.82], [-0.2, 7.79], [-0.4, 7.6], [-0.5, 7.25], [-0.5, 6.7], [-0.52, 6.0], [-0.58, 5.2], [-0.68, 4.3], [-0.82, 3.3], [-0.95, 2.5], [-1.02, 2.08], [-0.9, 2.2], [-0.84, 2.02], [-0.76, 2.3], [-0.7, 2.6], [-0.6, 3.3], [-0.5, 4.0],
    [-0.4, 4.6], [-0.3, 5.4], [-0.2, 6.6], [0.1, 7.3]],
};
function smoothD(pts) {   // a closed Catmull-Rom outline (tension 0.5) as cubics, wound clockwise on screen
  let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
  const p = a < 0 ? [...pts].reverse() : pts, n = p.length; let d = `M${P(p[0])}`;
  for (let i = 0; i < n; i++) { const p0 = p[(i + n - 1) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n], T = 0.19;
    d += `C${P([p1[0] + (p2[0] - p0[0]) * T, p1[1] + (p2[1] - p0[1]) * T])} ${P([p2[0] - (p3[0] - p1[0]) * T, p2[1] - (p3[1] - p1[1]) * T])} ${P(p2)}`; }
  return d + "z";
}
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG", "__CONTACTLOG"];
export function joroProfileBody(t, o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, k = o.k ?? 40, yaw = o.yaw ?? 90;
  if (o.drawn) {   // F1's drawn woman in profile as one dim shape (drawn silently: it is a shadow's source)
    const keep = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { globalThis[g] = null; });
    try { const D = drawJoro({ x, y, k, yaw, t, dim: 1, hands: joroSpin(t, o.mode ?? "spin") }, { silent: true }); return { svg: D.svg, anchor: [x, y], crown: D.crown, k }; }
    finally { LOGS.forEach((g, i) => { globalThis[g] = keep[i]; }); }
  }
  const dir = yaw < 0 ? -1 : 1, S = (p) => [x + dir * p[0] * k, y - p[1] * k], sp = joroSpin(t, o.mode ?? "spin"), r = sp.r, ph = sp.phase, back = (sp.torsoBack ?? 0) * D2R;
  const tilt = (p) => { if (!back || p[1] < 4.4) return p; const dy = p[1] - 4.4; return [p[0] - dy * Math.sin(back), 4.4 + dy * Math.cos(back)]; };   // pull: the torso leans back from the hip
  const hA = tilt([1.2 + r * Math.cos(ph), 5.95 + (sp.lift ?? 0) + r * Math.sin(ph)]), hB = tilt([1.06 - r * Math.cos(ph), 5.48 + (sp.lift ?? 0) - r * Math.sin(ph)]), eA = tilt([0.3, 5.5]), eB = tilt([0.24, 5.12]), shd = tilt([0.02, 6.38]);
  const tube = (a, b, wa, wb) => { const l = dist(a, b) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return [[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]]; };
  const sleeve = (e, h, drop) => [[e[0] - 0.12, e[1] + 0.2], [h[0] - 0.2, h[1] + 0.13], [h[0] - 0.16, h[1] - 0.12], [h[0] - 0.24, h[1] - drop * 0.8], [h[0] - 0.42, h[1] - drop], [e[0] + 0.02, e[1] - drop * 0.92], [e[0] - 0.14, e[1] - 0.3]];
  const polys = [PROFILE.body.map(tilt), PROFILE.hair.map(tilt), tube(shd, eA, 0.2, 0.17), tube(shd, eB, 0.2, 0.17), tube(eA, hA, 0.13, 0.085), tube(eB, hB, 0.13, 0.085), sleeve(eA, hA, 0.95), sleeve(eB, hB, 0.9)];
  let d = polys.slice(0, 2).map((p) => smoothD(p.map(S))).join("") + polys.slice(2).map((p) => quad(p.map(S))).join("");
  for (const h of [hA, hB]) d += circ(S(h), 0.125 * k);
  for (const e of [eA, eB]) d += circ(S(e), 0.15 * k);
  // the 2 strand lines: one sagging from hand to hand, one running forward and down to the thread's way out (toward the falls)
  const out = [hA[0] + (o.strandLen ?? 2.4), hA[1] - 1.5], m1 = [(hA[0] + hB[0]) / 2 + 0.42, (hA[1] + hB[1]) / 2 - 0.12], m2 = [(hA[0] + out[0]) / 2 - 0.1, (hA[1] + out[1]) / 2 - 0.55];
  const strandD = `M${P(S(hA))}Q${P(S(m1))} ${P(S(hB))}M${P(S(hA))}Q${P(S(m2))} ${P(S(out))}`, dim = o.colour ?? "#232a3f";
  return { d, strandD, svg: `<path d="${d}" fill="${dim}"/><path d="${strandD}" fill="none" stroke="${dim}" stroke-width="${r2(Math.max(0.04 * k, 1.5))}" stroke-linecap="round"/>`, anchor: [x, y], crown: S(tilt([0.02, 7.8])), k, front: dir, hands: [S(hA), S(hB)], out: S(out) };
}

// ================================================================================================================== the leg tip (shot 17)
export function joroLegTip(t, o = {}) {
  const k = o.k ?? 120, wy = o.waterY ?? o.at?.[1] ?? 0, dir = (o.dir ?? 1) >= 0 ? 1 : -1, A = o.arch ?? 44, slope = o.slope ?? 18, x = o.x ?? o.at?.[0] ?? 0;
  const L1 = J.seg[1] * k, L2 = J.seg[2] * k, T1 = 6 * F, T2 = 12 * F, T3 = 30 * F, AT = 0.47, top = L2 * Math.sin((180 - A) * (1 - AT) * D2R) - 0.06 * k;   // the held tip sits 0.06 hh under the surface
  const pose = (Ky, arch) => { const at = (180 - arch) * AT * D2R, as = (180 - arch) * (1 - AT) * D2R, K = [x, Ky];
    return [[K[0] + dir * L1 * Math.cos(at), K[1] + L1 * Math.sin(at)], K, [K[0] - dir * L2 * Math.cos(as), K[1] + L2 * Math.sin(as)]]; };
  const pull = (from, to, len) => { const d = dist(from, to) || 1; return [to[0] + (from[0] - to[0]) / d * len, to[1] + (from[1] - to[1]) / d * len]; };
  const at = (tt) => {   // -> [knee 1 (under water), knee 2, tip]
    if (tt <= T1) { const q = easeOut(tt / T1); return pose(wy + lerp(0.25 * k, -top, q), lerp(28, A, q)); }
    if (tt <= T2) { const u = (tt - T1) / (T2 - T1); return pose(wy - top, A + 1.5 * Math.sin(TAU * u * 2) * Math.sin(Math.PI * u)); }
    let [Bp, K, T] = pose(wy - top, A); const B0 = Bp, n = Math.max(1, Math.ceil((tt - T2) / (T3 - T2) * 72)), pd = [dir * Math.cos(slope * D2R), Math.sin(slope * D2R)];
    for (let q = 1; q <= n; q++) { const u = Math.min(1, (tt - T2) / (T3 - T2)) * q / n, s = 7.6 * k * Math.pow(u, 1.5); Bp = add(B0, pd, s); K = pull(K, Bp, L1); T = pull(T, K, L2); }
    return [Bp, K, T];
  };
  const events = [];   // every surface break, found once on a 1/120 s scan (the same list at any t)
  { let prev = at(0); for (let q = 1; q <= 120; q++) { const tt = q / 120, cur = at(tt);
      for (const [a, nm] of [[1, "knee"], [2, "tip"]]) { const up0 = prev[a][1] < wy, up1 = cur[a][1] < wy; if (up0 !== up1) events.push({ x: r2(cur[a][0]), y: wy, t: r2(tt), what: `${nm}-${up1 ? (nm === "knee" && tt < T1 ? "up" : "out") : "in"}`, main: false }); }
      prev = cur; }
    const last = events.filter((e) => e.what === "tip-in").at(-1) ?? events.at(-1); if (last) last.main = true; }
  const wet = o.wet ?? J.wet, lw = Math.max(0.025 * k, 3), main = events.find((e) => e.main), tEnd = (main?.t ?? T3) + (10 + 18) * F;
  // the water's own marks (never clipped): 3 rings where the knee comes up and 3 where the tip goes under (each r 0.3 -> 1.2 hh in 18 f, 5 f apart),
  // and the wake: a line 1.0 hh long that trails the tarsus as it slices under, then lies on the surface and fades in 8 f
  let water = "";
  const heldTip = pose(wy - top, A)[2][0];
  for (const ev of events) { if (!(ev.main || ev.what === "knee-up")) continue; const e = ev.main ? ev : { ...ev, x: heldTip, t: ev.t + 3 * F };   // the rise rings open where the tarsus stands in the water
    for (let q = 0; q < 3; q++) { const u = (t - e.t - q * 5 * F) / (18 * F); if (u <= 0 || u >= 1) continue; const rx = lerp(0.3, 1.2, easeOut(u) * 0.6 + u * 0.4) * k;
      water += `<ellipse cx="${r2(e.x)}" cy="${r2(wy + 0.04 * k)}" rx="${r2(rx)}" ry="${r2(rx * 0.24)}" fill="none" stroke="${wet}" stroke-width="${r2(lerp(lw * 1.3, lw * 0.7, u))}" opacity="${r2(Math.min(1, 2.2 * (1 - u)) * (e.main ? 1 : 0.75))}"/>`; } }
  const live = t >= 0 && t < T3, pts = at(clamp(t, 0, T3)), th = o.thick ?? 1, W = [J.tipWidth[0] * k * th, J.tipWidth[1] * k * th, 0], s = -dir;
  const cross = []; if (live) for (let i = 0; i < 2; i++) { const a = pts[i], b = pts[i + 1]; if ((a[1] - wy) * (b[1] - wy) < 0) { const u = (wy - a[1]) / (b[1] - a[1]); cross.push({ x: lerp(a[0], b[0], u), w: lerp(W[i], W[i + 1], u), slant: Math.abs((b[0] - a[0]) / (b[1] - a[1])), seg: i }); } }
  { const c = cross.find((q) => q.seg === 1), since = main ? t - main.t : -1, grow = clamp((t - T2) / (6 * F));
    const wx = t > T2 && c ? c.x : since >= 0 && since < 8 * F ? main.x : null, op = t > T2 && c ? 1 : 1 - since / (8 * F);
    if (wx != null && grow > 0) { const len = 1.0 * k * grow, x1 = wx - dir * len, yy = wy + 0.02 * k;
      water += `<path d="M${r2(wx)},${r2(yy)}Q${r2(wx - dir * len * 0.5)},${r2(yy - 0.07 * k)} ${r2(x1)},${r2(yy)}M${r2(wx - dir * len * 0.12)},${r2(yy + 0.07 * k)}Q${r2(wx - dir * len * 0.5)},${r2(yy + 0.02 * k)} ${r2(wx - dir * len * 0.8)},${r2(yy + 0.08 * k)}" fill="none" stroke="${wet}" stroke-width="${r2(lw)}" stroke-linecap="round" opacity="${r2(clamp(op))}"/>`; } }
  const own = o.rings === false ? "" : water, waterDone = t >= tEnd;
  if (!live) return { svg: t >= T3 ? own : "", water, ringAt: events, cross: [], pts, done: t >= T3, waterDone };
  const id = uid("jlt");
  const leg = limbSvg(pts, W, s, { k, edge: "out", edgeColour: wet, edgeW: 0.025, bow: (o.bow ?? 0.25) * k, minW: o.minPx ?? 4, tipLen: 0.4 * k, ringList: ringList([0, L1, L2], [0, W[0], W[1]], k, 1, 8) });
  let ticks = ""; for (const c of cross) { const hw = c.w / 2 * Math.min(3, Math.hypot(1, c.slant)) + 0.05 * k; ticks += `M${r2(c.x - hw)},${r2(wy - 0.012 * k)}H${r2(c.x + hw)}`; }
  const svg = `<clipPath id="${id}"><rect x="-20000" y="-20000" width="40000" height="${r2(20000 + wy)}"/></clipPath><g clip-path="url(#${id})">${leg}${ticks ? `<path d="${ticks}" fill="none" stroke="${wet}" stroke-width="${r2(Math.max(0.03 * k, 1))}" stroke-linecap="round"/>` : ""}</g>${own}`;
  if (o.owner) logLeg({ owner: o.owner, fig: String(o.owner).split(".")[0], hip: pts[0], knee: pts[1], ankle: pts[2], k: 1, headH: k, creature: true, fwd: [0, 0], planted: false, edge: true });
  return { svg, water, ringAt: events, cross: cross.map((c) => r2(c.x)), pts, done: false, waterDone };
}

// The Jorōgumo's SPIDER parts (legend/jorogumo design/DESIGN.md section 1: True form, Legs, Motion, Shadow, Leg tip; Fable F2, 11 Dec 2026).
// ONE leg rig for every place a leg shows: the true form on the ceiling (shot 28), the 8-leg shadow (shots 1, 39), the leg tip in the pool (17).
// A leg is ALWAYS 3 rigid segments (femur, tibia, tarsus) with 2 knees that bend the SAME way (an arch, never an S), never stretched.
// Self-contained svg strings, deterministic (seeded sines and hashes; no Math.random, no clock). The woman is ./jorogumo.mjs (F1).
//
//   import { joroLeg, joroLegFK, joroCeiling, joroShadow, joroLegTip, JORO_LEGS } from ".../folklore/cast/jorogumo-legs.mjs";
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
//   width [0.26, 0.18, 0.12, 0]   hh at hip, knee 1, knee 2, tip          maxBend 124   deg, the tightest fold the IK uses
//   silhouette false   true = ONE flat shape of o.colour, no edge line, no rings (shadows)
//   colour "#15111c"   edge "out" | "in" | "none" (the #6f86a8 0.02 hh line on the convex / concave side)   edgeColour "#6f86a8"   edgeW 0.02
//   rings true      gold #e0b23c / #b8892b double rings (2 x 0.07, gap 0.05) at mid femur, before knee 1, mid tibia, before knee 2; one ring mid tarsus
//   owner null      string: logs the leg for legcheck / limbgate (logLeg: hip, knee = knee 1, ankle = knee 2, toe = tip, creature; fwd = the arch side,
//                   so KNEE_BACK = an arch that flipped, LEG_RATIO = a stretched femur or tibia, LEG_POP = a knee that jumps)
//   joroLegFK(hip, dirDeg, [b1, b2], o) -> the same object from ANGLES: dirDeg = the femur's screen direction (0 right, 90 down), b1 / b2 = knee
//   bends in deg (0 straight), turning by o.bend. For folds and flexes; joroLeg is for planted tips.
//
// --------------------------------------------------------------------------------------------------------------------------- joroCeiling
//   const C = joroCeiling(t, { x: 540, y: 600, k: 130, twangAt: 0.4, cordX: 300 });   svg += set + C.back + C.body + C.front + C.face;   // or C.svg
//   -> { back (8 legs), body (abdomen, lobes, collar V, neck), front (8 hair locks), face (joroFace rot 180), svg (all four in that order),
//        tips [8], knees [8][2], hips [8] (index: 0-3 screen right, front leg first; 4-7 screen left), head [x, y], chin, crown, hairEnd (y px),
//        box { x0, y0, x1, y1 } (everything, px), shift (px the cord rule moved her), cordGap (hh, face edge to cord), open [4] (0..1 per pair) }
// She hangs head-DOWN: o.x, o.y = the body centre = the midpoint between the two front lobes (the legs root there). From it, in hh: the abdomen
// runs 0.22-3.92 toward the frame TOP (3.3 wide), the chin is 0.7 below, the head centre 1.2, the crown 1.7, the hair ends 5.9 below. Leg
// tips at rest (dx, dy from the centre): front pair +-5.2, +6.4; then +-7.9, +3.5; +-8.8, -0.4; rear pair +-7.8, -4.3. So at k 130 on a
// 1080 frame only femurs, knee 1 and half the tibias are inside: knees 1 sit within +-3.5 hh. ALL tips in frame needs k <= 62 (or o.leg 0.5).
// o (all optional):
//   x 540, y 560, k 130        rot 0  deg, turns the whole form        leg 1  scale on the three leg lengths (1 = DESIGN 2.6 / 3.2 / 3.0)
//   faceAt null     [x, y] px: place her by the FACE centre instead (x, y = faceAt - [0, 1.2 k]). At k 130 the abdomen's rear end is 5.1 hh
//                   (665 px) above the face centre and the hair ends 4.7 hh (610 px) below it: a face at y 700 keeps the whole abdomen in frame
//   edge "in"       the legs' edge line: "in" = the concave side, toward the frame bottom (the lamp hangs below her) | "out" | "none"
//   twangAt null    s: the legs unfold from that time, pair by pair (knees 120 deg -> rest in 8 f, pairs 2 f apart = 14 f in all). null = open
//   open null       0..1: overrides the clock (0 folded, 1 all planted; the same 14 f schedule)        order "front" | "rear"  the pair that goes first
//   sway 0.06       hh the body sways (T 2.6 s; tips stay planted, knees give)
//   step true       every stepEvery 0.5 s ONE leg lifts and re-plants 0.4 hh away in 10 f (order 0, 5, 2, 7, 4, 1, 6, 3)
//   stepAt null     s of the first step (default twangAt + 14 f + 0.3 s, or 0)
//   face "black"    joroFace state ("held" = the DESIGN 7 "no" fallback; "sweet"); faceO {} = more joroFace options
//   cordX null      screen x (px) of the pendant lamp cord. RULE: the cord stays >= 1.2 hh from the face's EDGE, so the face centre keeps
//                   1.2 + 0.39 (half a face) + sway = 1.65 hh from it; nearer, the whole form is moved sideways, away from the cord (C.shift px;
//                   o.cordSide +1 | -1 picks the side when the cord is dead centre). That also clears the hair (half-width 1.2 + sway).
//   hair true       the 8 back locks (4.2 hh from the crown, sway hairSway 0.08, T 3.2 s, 0.4 s phase step, points lag 4 / 8 / 12 f)
//   owner "joro"    logs 8 legs (owner.R0-3, .L0-3) and the head (joroFace owner); null = silent
//
// ---------------------------------------------------------------------------------------------------------------------------- joroShadow
//   const Bd = joroProfileBody(t, { x, y, k });                                    // shot 1's body: the woman in profile, hands spinning (below)
//   svg += cliff + joroShadow(Bd, "cliff", { at: [x, y], t, open: 1 }) + falls;    // returns an svg STRING
//   svg += tatami + dadShadow + joroShadow(girlSvg, "tatami", { k, anchor: [x, y], crown: [x, y], hh: 1.2, lamp: [x, y], t, open, clip: dadD }) + people;   // 39
// ONE flat hard-edged silhouette: the body + 8 thin legs (4 a side from the shoulder blades), under one group opacity (overlaps never darken).
// body = the person's shape in ITS OWN screen px, any of: a path "d" string; one polygon [[x, y], ...]; a list of polygons / d strings; an svg
// fragment string ("<g>...") = a DRAWN figure (drawStock / drawJoro output: flattened to the shadow colour by a filter, any pose); or
// { svg | d, anchor, crown, k } (joroProfileBody's result: its anchor / crown / k are used unless o gives them).
// surface = "cliff" | "tatami" | "wall". o:
//   k 60            px per head height of the BODY as drawn (before projection); the legs are 1.6 / 2.0 / 1.8 x it, 0.14 hh wide at the root
//                   (0.11 / 0.08 at the knees, then to a point)
//   anchor [0, 0]   the body's base point in its own px (floor point under it)          at = anchor   where that point lands on the surface (px)
//   crown, hh 1.9   crown [x, y] of the body's head; the leg roots sit hh head heights below it (adult 1.9, CHILD 1.2);  or shoulder [x, y] = the root itself
//   down 90         deg: the body's own down axis on screen (a leaning body: its spine direction)
//   open 1          0..1: 0 = folded inside the body shape (nothing shows), pairs unfold 5 f each, 3 f apart (14 f in all), upper pair first;
//                   each leg swings its femur out first, then opens knee 1, then knee 2 (shot 39: drive open over 20 f)
//   t 0, flex 1     the knees flex +-12 deg x flex (T 20 f, own phase per leg); flex true = 1, false = 0
//   dirs [30, 54, 80, 108]   deg from the body's down axis to each pair's hip -> tip line, lowest pair first;  lean [0, 0]  deg added (right, left side)
//   leg 1           scale on the leg lengths                width [0.14, 0.11, 0.08, 0]
//   project         "cliff" | "tatami": default by surface (cliff and wall are upright, tatami lies on the floor); override with scale / long / flat
//     cliff  upright, scale 2.2 about anchor -> at;  #3a2a1c x 0.55        wall  upright, scale 1.5;  #3a2a1c x 0.5        (o.lamp is not used upright:
//            place the shadow with at, on the side of the body away from the light)
//     tatami sheared along the floor away from o.lamp [x, y] (px, the floor point under the lamp), long 1.6 x the body height, flat 0.5 (how
//            much the floor's depth is squeezed on screen); the body's ground line keeps its width;  #5a3f1e x 0.5.  o.dir deg replaces lamp
//   flip false      mirror the shadow left-right            colour, opacity: override the surface's
//   clip null       path d (px) of what stands IN FRONT (a person, HIS shadow): the shadow is cut out there      within null   path d: it shows only inside
//   owner null      string: logs the 8 legs in screen px
//   joroShadow.last = { tips [8], knees [8][2], roots [8] (screen px; null for a folded leg), matrix [a, b, c, d, e, f], open [4] }
//   joroProfileBody(t, { x: 0, y: 0, k: 40, yaw: 90, mode: "spin" }) -> { svg, anchor: [x, y], crown, k }: drawJoro (F1) in profile as one dim shape, hands
//   in joroSpin(t, mode), no logs. Use the SAME t (and mode) as the dim woman behind the falls so both hands turn in phase; add the 2 strand
//   lines by passing [Bd.svg, strandD1, strandD2] as body with { ...Bd } in o.
//
// ---------------------------------------------------------------------------------------------------------------------------- joroLegTip
//   const T = joroLegTip(t - t0, { x: 620, waterY: 1210, k: 44, dir: +1 });   svg += poolBack + T.svg + waterFront;   rings: T.ringAt
//   -> { svg, ringAt: [{ x, y, t, what, main }], cross: [x, ...] (where it cuts the water line NOW), pts: [knee1, knee2, tip], done }
// Shot 17: tibia + tarsus (same widths, rings and joint as joroLeg) rise out of the water in 6 f to an arch of o.arch deg at the knee, hold
// 6 f (the tip stirs the surface), then are PULLED under along her path in 18 f, knee first, tip last (a chain drawn through the water: no bend
// is animated by hand). Everything below waterY is clipped. t = seconds from the leg's first frame; before 0 and after 30 f svg = "".
//   x               px: the screen x of the KNEE (the top of the arch) = 1 m behind where she sank (about 4.9 hh at her k); or at: [x, y] (y = waterY)
//   waterY          px: the caller's water line           k 44   her scale           dir +1   screen side she sank toward (+1 right): it slides that way
//   thick 1.4       x the ceiling leg's widths (tibia 0.25 k, tarsus 0.17 k at the knee): one wet leg alone has to read. 1 = the rig's own widths.
//                   SIZE: under k 60 the tibia is below 15 px on a 1080 frame and the arch below 130 px high: frame the beat closer or pass a larger k
//   arch 70         deg between tibia and tarsus at the knee while held       slope 18   deg her path dips below the surface
//   wet "#a9d6c8"   the wet edge line (0.025 hh) and the short water-line ticks        owner null   logs it (logLeg) as owner
//   ringAt: every time a part breaks the surface: "knee-up" (t about 1 f), "tip-out", "knee-in", "tip-in" (main: true = DESIGN's ONE ring, the
//   last thing to go under); x, y = waterY in px, t in s from the leg's first frame. The rings are the falls builder's (one water-line call).
import { logLeg } from "../../limbs.mjs";
import { uid } from "../stock/draw.mjs";
import { joroFace, drawJoro, joroSpin } from "./jorogumo.mjs";

export const JORO_LEGS = { seg: [2.6, 3.2, 3.0], width: [0.26, 0.18, 0.12, 0], ratio: 0.6, ink: "#15111c", edge: "#6f86a8", gold: "#e0b23c", goldS: "#b8892b",
  navy: "#1a2036", navyL: "#33406a", collar: "#f1e9d8", skin: "#efe3dc", skinS: "#d3c3c6", red: "#b3262e", redS: "#7f1a24", sheen: "#3d3560", wet: "#a9d6c8",
  restDirs: [35, 64, 92, 120], restBend: [48, 44, 40, 37], foldBend: 120, shadowSeg: [1.6, 2.0, 1.8], shadowWidth: [0.14, 0.11, 0.08, 0],
  surfaces: { cliff: { colour: "#3a2a1c", opacity: 0.55, scale: 2.2 }, wall: { colour: "#3a2a1c", opacity: 0.5, scale: 1.5 }, tatami: { colour: "#5a3f1e", opacity: 0.5, long: 1.6, flat: 0.5 } },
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

// ---- one limb as svg: pts (2+ points), W = px width at each point, s = arch side
const circ = (c, r) => `M${r2(c[0] - r)},${r2(c[1])}a${r2(r)},${r2(r)} 0 1,1 ${r2(2 * r)},0a${r2(r)},${r2(r)} 0 1,1 ${r2(-2 * r)},0z`;
function quad(q) {   // clockwise on screen, so every subpath of one fill winds the same way
  let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], n = q[(i + 1) % q.length]; a += p[0] * n[1] - n[0] * p[1]; }
  return "M" + (a < 0 ? [...q].reverse() : q).map(P).join("L") + "z";
}
function limbSvg(pts, W, s, o) {
  const m = pts.length - 1, k = o.k, U = [], N = [], Ls = [];
  for (let i = 0; i < m; i++) { const l = dist(pts[i], pts[i + 1]) || 1e-6, u = [(pts[i + 1][0] - pts[i][0]) / l, (pts[i + 1][1] - pts[i][1]) / l]; U.push(u); N.push([s * u[1], -s * u[0]]); Ls.push(l); }
  // the last segment runs to a point: it holds its width a little longer than a straight taper (0.73 at the middle), so the tarsus still reads thin-not-hairline
  const taper = W[m] < 0.01, wAt = (i, a) => { const u = clamp(a / Ls[i]); return taper && i === m - 1 ? W[i] * (1 - u) * (1 + 0.9 * u) : lerp(W[i], W[i + 1], u); };
  let d = circ(pts[0], W[0] / 2);
  for (let i = 0; i < m; i++) {
    if (taper && i === m - 1) { const us = [0, 0.2, 0.4, 0.6, 0.8, 0.92], up = us.map((u) => add(add(pts[i], U[i], Ls[i] * u), N[i], wAt(i, Ls[i] * u) / 2)), dn = us.map((u) => add(add(pts[i], U[i], Ls[i] * u), N[i], -wAt(i, Ls[i] * u) / 2)).reverse(); d += quad([...up, pts[m], ...dn]); continue; }
    d += quad([add(pts[i], N[i], W[i] / 2), add(pts[i + 1], N[i], W[i + 1] / 2), add(pts[i + 1], N[i], -W[i + 1] / 2), add(pts[i], N[i], -W[i] / 2)]);
    if (i < m - 1 && W[i + 1] > 0.3) d += circ(pts[i + 1], W[i + 1] / 2);
  }
  const col = o.colour ?? J.ink;
  if (o.silhouette) return `<path d="${d}" fill="${col}"/>`;
  let g = `<path d="${d}" fill="${col}"/>`;
  if ((o.edge ?? "out") !== "none") {   // the edge line: just inside one side, round the knees
    const out = (o.edge ?? "out") === "out", sg = out ? 1 : -1, ew = Math.max((o.edgeW ?? 0.02) * k, 0.8);
    const off = (w) => Math.max(0, w / 2 - Math.min(ew * 0.9, w * 0.28)), stop = 0.8;
    let e = "";
    for (let i = 0; i < m; i++) {
      const last = i === m - 1, l1 = last ? Ls[i] * stop : Ls[i], w1 = last ? wAt(i, l1) : W[i + 1];
      let a = add(pts[i], N[i], sg * off(W[i])), b = add(add(pts[i], U[i], l1), N[i], sg * off(w1));
      if (!out) {   // concave side: both lines stop where they meet
        if (i > 0) { const c = U[i - 1][0] * U[i][0] + U[i - 1][1] * U[i][1], tn = Math.tan(Math.acos(clamp(c, -1, 1)) / 2); a = add(a, U[i], Math.min(off(W[i]) * tn, Ls[i] * 0.45)); }
        if (!last) { const c = U[i][0] * U[i + 1][0] + U[i][1] * U[i + 1][1], tn = Math.tan(Math.acos(clamp(c, -1, 1)) / 2); b = add(b, U[i], -Math.min(off(W[i + 1]) * tn, Ls[i] * 0.45)); }
      }
      e += i === 0 ? `M${P(a)}` : out ? `A${r2(off(W[i]))},${r2(off(W[i]))} 0 0,${s > 0 ? 1 : 0} ${P(a)}` : `L${P(a)}`;
      e += `L${P(b)}`;
    }
    g += `<path d="${e}" fill="none" stroke="${o.edgeColour ?? J.edge}" stroke-width="${r2(ew)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (o.rings !== false && o.ringList?.length) {   // gold bands across the leg, a touch proud of it; the concave third in the shade tone
    let gd = "", sh = "";
    for (const R of o.ringList) {
      const i = R.seg; if (R.at - R.len / 2 < 0 || R.at + R.len / 2 > Ls[i]) continue;
      const a0 = R.at - R.len / 2, a1 = R.at + R.len / 2, pr = Math.max(0.012 * k, 0.6), h0 = wAt(i, a0) / 2 + pr, h1 = wAt(i, a1) / 2 + pr, c0 = add(pts[i], U[i], a0), c1 = add(pts[i], U[i], a1);
      gd += quad([add(c0, N[i], h0), add(c1, N[i], h1), add(c1, N[i], -h1), add(c0, N[i], -h0)]);
      sh += quad([add(c0, N[i], -h0 * 0.3), add(c1, N[i], -h1 * 0.3), add(c1, N[i], -h1), add(c0, N[i], -h0)]);
    }
    if (gd) g += `<path d="${gd}" fill="${J.gold}"/><path d="${sh}" fill="${J.goldS}"/>`;
  }
  return `<g>${g}</g>`;
}
function ringList(L, W, k, from = 0) {   // from 0 = whole leg; from 1 = tibia + tarsus only (the leg tip), segments re-indexed
  const out = [], pair = (seg, c) => out.push({ seg, at: c - 0.06 * k, len: 0.07 * k }, { seg, at: c + 0.06 * k, len: 0.07 * k });
  if (from === 0) { pair(0, L[0] / 2); pair(0, L[0] - (W[1] / 2 + 0.115 * k)); }
  pair(1 - from, L[1] / 2); pair(1 - from, L[1] - (W[2] / 2 + 0.115 * k));
  out.push({ seg: 2 - from, at: L[2] / 2, len: 0.07 * k });
  return out;
}
function legOut(R, s, o, L, W) {
  const k = o.k ?? 60, [hip, k1, k2, tip] = R.pts;
  const svg = limbSvg(R.pts, W, s, { ...o, k, ringList: o.silhouette || o.rings === false ? null : ringList(L, W, k) });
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
const LOBE = { cx: 0.5, rx: 0.475, ry: 0.4 }, HEADY = 1.2, HIP_PHI = [42, 14, -14, -42], STEP_ORDER = [0, 5, 2, 7, 4, 1, 6, 3];
const LOCK_LEN = [3.3, 3.9, 4.2, 4.0, 4.2, 4.05, 3.8, 3.2];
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
function thoraxSvg(k) {   // neck, collar V, the two lobes (over the abdomen's front end)
  const S = (v) => r2(v * k), ln = r2(Math.max(0.018 * k, 0.8));
  let g = `<path d="M${S(-0.15)},${S(0.1)}L${S(0.15)},${S(0.1)}L${S(0.17)},${S(0.86)}L${S(-0.17)},${S(0.86)}z" fill="${J.skinS}" stroke="${J.ink}" stroke-width="${ln}"/>`;
  g += `<path d="M0,${S(-0.02)}L${S(0.26)},${S(0.5)}L${S(-0.26)},${S(0.5)}z" fill="${J.skin}"/>`;
  g += `<path d="M0,${S(-0.3)}L${S(0.42)},${S(0.52)}L${S(0.25)},${S(0.52)}L0,${S(0.0)}L${S(-0.25)},${S(0.52)}L${S(-0.42)},${S(0.52)}z" fill="${J.collar}" stroke="${J.ink}" stroke-width="${ln}" stroke-linejoin="round"/>`;
  for (const sd of [1, -1]) {
    const cx = sd * LOBE.cx;
    g += `<ellipse cx="${S(cx)}" cy="0" rx="${S(LOBE.rx)}" ry="${S(LOBE.ry)}" fill="${J.navy}" stroke="${J.ink}" stroke-width="${r2(Math.max(0.025 * k, 1))}"/>`;
    const arc = (rx, ry, a0, a1) => { const p0 = [cx + sd * rx * Math.cos(a0 * D2R), ry * Math.sin(a0 * D2R)], p1 = [cx + sd * rx * Math.cos(a1 * D2R), ry * Math.sin(a1 * D2R)]; return `M${S(p0[0])},${S(p0[1])}A${S(rx)},${S(ry)} 0 0,${sd > 0 ? 1 : 0} ${S(p1[0])},${S(p1[1])}`; };
    g += `<path d="${arc(0.36, 0.29, 10, 105)}" fill="none" stroke="${J.navyL}" stroke-width="${S(0.07)}" stroke-linecap="round"/>`;
    if (k >= 45) g += `<path d="${arc(0.22, 0.17, -150, -20)}" fill="none" stroke="${J.edge}" stroke-width="${r2(Math.max(0.012 * k, 0.7))}" stroke-linecap="round"/>`;
  }
  return g;
}
function lockSvg(chain, w0, k, sheen) {   // a tapering lock through 4 points (Catmull-Rom), root wide, tip a point
  const cr = (p0, p1, p2, p3, u) => [0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * u + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * u * u + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * u * u * u));
  const C = [chain[0], ...chain, chain.at(-1)], pts = [];
  for (let sgm = 0; sgm < 3; sgm++) for (let q = 0; q < 5; q++) pts.push(cr(C[sgm], C[sgm + 1], C[sgm + 2], C[sgm + 3], q / 5));
  pts.push(chain[3]);
  const Lf = [], Rt = [], n = pts.length - 1;
  for (let i = 0; i <= n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = dist(a, b) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, u = i / n, w = w0 * (0.8 + 0.5 * u) * (1 - Math.pow(u, 2.4));
    Lf.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); Rt.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); }
  let g = `<path d="M${Lf.map(P).join("L")}L${Rt.reverse().map(P).join("L")}z" fill="${J.ink}"/>`;
  if (sheen) g += `<path d="M${pts.slice(2, 11).map(P).join("L")}" fill="none" stroke="${J.sheen}" stroke-width="${r2(Math.max(0.018 * k, 0.8))}" stroke-linecap="round"/>`;
  return g;
}

export function joroCeiling(t, o = {}) {
  const k = o.k ?? 130, sw = o.sway ?? 0.06, lg = o.leg ?? 1, rot0 = o.rot ?? 0, owner = o.owner === undefined ? "joro" : o.owner;
  let x0 = o.faceAt?.[0] ?? o.x ?? 540, shift = 0; const y0 = o.faceAt ? o.faceAt[1] - HEADY * k : o.y ?? 560;
  const need = J.cordClear + J.faceHalf + sw;
  if (o.cordX != null) { const d = x0 - o.cordX; if (Math.abs(d) < need * k) { shift = (d === 0 ? (o.cordSide ?? 1) : Math.sign(d)) * need * k - d; x0 += shift; } }
  const poseAt = (tt) => ({ x: x0 + sw * k * Math.sin(TAU * tt / 2.6), y: y0 + 0.4 * sw * k * Math.sin(TAU * tt / 1.3 + 1.3), rot: rot0 + 1.2 * (sw / 0.06) * Math.sin(TAU * tt / 2.6 + 0.9) });
  const toW = (p, B) => { const c = Math.cos(B.rot * D2R), s = Math.sin(B.rot * D2R); return [B.x + (p[0] * c - p[1] * s) * k, B.y + (p[0] * s + p[1] * c) * k]; };
  const B0 = { x: x0, y: y0, rot: rot0 }, B = poseAt(t), L = J.seg.map((v) => v * lg * k), W = J.width.map((v) => v * k);
  const U = o.open != null ? clamp(o.open) * 14 : o.twangAt != null ? (t - o.twangAt) * 30 : 14;
  const stepT0 = o.stepAt ?? (o.twangAt != null ? o.twangAt + 14 * F + 0.3 : 0), every = o.stepEvery ?? 0.5, nStep = o.step === false ? -1 : Math.floor((t - stepT0) / every);
  const legs = [], tips = [], knees = [], hips = [], open = [0, 0, 0, 0];
  for (const sd of [1, -1]) for (let j = 0; j < 4; j++) {
    const i = (sd > 0 ? 0 : 4) + j, s = sd, b1r = J.restBend[j], b2r = b1r * J.ratio, ph = HIP_PHI[j] * D2R;
    const hipL = [sd * (LOBE.cx + LOBE.rx * 0.86 * Math.cos(ph)), LOBE.ry * 0.86 * Math.sin(ph)], th = J.restDirs[j] * D2R;
    const hip0 = toW(hipL, B0), hip = toW(hipL, B), dl = [sd * Math.sin(th), Math.cos(th)], c0 = Math.cos(rot0 * D2R), s0 = Math.sin(rot0 * D2R), dw = [dl[0] * c0 - dl[1] * s0, dl[0] * s0 + dl[1] * c0];
    const E = endOf(L, b1r, b2r), reach = Math.hypot(...E), rest = add(hip0, dw, reach), a0r = Math.atan2(dw[1], dw[0]) / D2R - s * Math.atan2(E[1], E[0]) / D2R;
    // the planted tip: rest, and every 8th step this leg lifts and sets down 0.4 hh along the ceiling (there, back, there ...)
    const su = hash(i, 3) > 0.5 ? 1 : -1, uT = [-dw[1] * su, dw[0] * su], idx = STEP_ORDER.indexOf(i);
    let done = 0, lift = 0, prog = 0;
    if (nStep >= 0) { done = nStep - 1 >= idx ? Math.floor((nStep - 1 - idx) / 8) + 1 : 0; if (nStep % 8 === idx) { prog = smooth((t - stepT0 - nStep * every) / (10 * F)); lift = Math.sin(Math.PI * prog); } }
    const at = (c) => (c % 2 ? 0.4 * k : 0), along = lerp(at(done), at(done + 1), prog);
    let plant = add(rest, uT, along); if (lift > 0) plant = add(plant, dw, -0.3 * k * lift);
    const rank = (o.order ?? "front") === "rear" ? 3 - j : j, ue = clamp((U - 2 * rank) / 8), e = 0.5 * smooth(ue) + 0.5 * (1 - (1 - ue) * (1 - ue)); open[j] = e;   // a fast attack with no one-frame jump (14 % in f 1), a soft landing
    let R;
    if (e >= 1) R = ikPts(hip, plant, s, L, J.ratio, 124);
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
  if (o.hair !== false) for (const i of [0, 7, 1, 6, 2, 5, 3, 4]) {
    const u = i / 7, hs = o.hairSway ?? 0.08, len = LOCK_LEN[i], chain = [];
    for (let q = 0; q < 4; q++) { const Bq = poseAt(t - q * 4 * F), f = q / 3, x = lerp(lerp(-0.5, 0.5, u), lerp(-1.3, 1.3, u) + (hash(i, 9) - 0.5) * 0.1, Math.pow(f, 0.7)), yb = HEADY - 0.15 + (len + 0.65) * f;
      const p = toW([x, yb], { ...Bq, rot: lerp(Bq.rot, rot0, f) }); p[0] += hs * k * Math.pow(f, 1.4) * Math.sin(TAU * (t - q * 4 * F - i * 0.4) / 3.2); chain.push(p); }
    front += lockSvg(chain, 0.2 * k, k, k >= 40); hairEnd = Math.max(hairEnd, chain[3][1]);
  }
  const face = joroFace(head[0], head[1], k, o.face ?? "black", { rot: 180 + B.rot, hairDir: 90 + rot0, t, owner: owner || null, neck: { top: chin, base: toW([0, 0.25], B) }, ...(o.faceO ?? {}) });
  const xs = [...tips, ...knees.flat(), [B.x - 1.9 * k, B.y - 4.1 * k], [B.x + 1.9 * k, hairEnd]], box = { x0: Math.min(...xs.map((p) => p[0])), y0: Math.min(...xs.map((p) => p[1])), x1: Math.max(...xs.map((p) => p[0])), y1: Math.max(...xs.map((p) => p[1])) };
  return { back, body, front, face, svg: back + body + front + face, tips, knees, hips, head, chin, crown, hairEnd, box, shift, cordGap: o.cordX != null ? Math.abs(head[0] - o.cordX) / k - J.faceHalf : null, open };
}

// ================================================================================================================ the shadow (shots 1, 39)
const polyD = (p) => "M" + p.map(P).join("L") + "z";
function bodyParts(body) {   // -> { d (path data), frag (svg to flatten) }
  if (body == null) return { d: "", frag: "" };
  if (typeof body === "string") return body.trimStart().startsWith("<") ? { d: "", frag: body } : { d: body, frag: "" };
  if (!Array.isArray(body)) return { d: body.d ?? "", frag: body.svg ?? "" };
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
  const dn = o.down ?? 90, root0 = o.shoulder ?? (crownP ? add(crownP, dirOf(dn), (o.hh ?? (o.child ? 1.2 : 1.9)) * hh) : anchor), Dv = dirOf(dn), Xv = [Dv[1], -Dv[0]];
  const L = J.shadowSeg.map((v) => v * hh * lg), dirs = o.dirs ?? [30, 54, 80, 108], lean = o.lean ?? [0, 0], U = clamp(o.open ?? 1) * 14;
  const sScale = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])), mirror = M[0] * M[3] - M[1] * M[2] < 0;
  let legs = ""; const tips = [], knees = [], roots = [], open = [0, 0, 0, 0];
  for (const sd of [1, -1]) for (let j = 0; j < 4; j++) {
    const i = (sd > 0 ? 0 : 4) + j, e = clamp((U - 3 * (3 - j)) / 5); open[j] = e; tips[i] = knees[i] = roots[i] = null;
    if (e <= 0) continue;
    const b1r = [50, 46, 42, 38][j], E = endOf(L, b1r, b1r * J.ratio), th = (dirs[j] + lean[sd > 0 ? 0 : 1]) * D2R;
    const a0R = dn - th / D2R - Math.atan2(E[1], E[0]) / D2R;   // the screen-right leg (s = +1); the left one mirrors about the down axis
    const ph = hash(i, 1) * TAU, w = TAU * t / (20 * F), f1 = 12 * flex * e * Math.sin(w + ph), f2 = 7 * flex * e * Math.sin(w + ph + 1.1), f0 = 3 * flex * e * Math.sin(w + ph + 2.3);
    // staggered: the femur swings out of the body with the lower leg still shut on it, then knee 1 opens, then knee 2
    const aR = lerp(dn, a0R, smooth(e / 0.6)) + f0, a0 = sd > 0 ? aR : 2 * dn - aR, b1 = lerp(176, b1r, smooth((e - 0.15) / 0.7)) + f1, b2 = lerp(176, b1r * J.ratio, smooth((e - 0.4) / 0.6)) + f2;
    const root = add(add(root0, Xv, sd * 0.16 * hh), Dv, (j * 0.1 - 0.1) * hh), wf = Math.min(1, e * 4), Wd = (o.width ?? J.shadowWidth).map((v) => v * hh * wf);
    const pts = fkPts(root, a0, sd, b1, b2, L);
    legs += limbSvg(pts, Wd, sd, { k: hh, silhouette: true, colour });
    const sp = pts.map(toS); roots[i] = sp[0]; knees[i] = [sp[1], sp[2]]; tips[i] = sp[3];
    if (o.owner) { const sg = mirror ? -sd : sd, d = dist(sp[0], sp[2]) || 1, c = [(sp[2][0] - sp[0][0]) / d, (sp[2][1] - sp[0][1]) / d];
      logLeg({ owner: `${o.owner}.${sd > 0 ? "R" : "L"}${j}`, fig: o.owner, hip: sp[0], knee: sp[1], ankle: sp[2], toe: sp[3], k: 1, headH: hh * sScale, creature: true, fwd: [sg * c[1], -sg * c[0]], planted: false, shadow: true }); }
  }
  const B = bodyParts(body), mt = `matrix(${M.map((v) => +v.toFixed(4)).join(",")})`;
  let inner = `<g transform="${mt}" fill="${colour}">${B.d ? `<path d="${B.d}"/>` : ""}${B.frag}${legs}</g>`, defs = "";
  if (B.frag) { const id = uid("jsf"), c = colour.match(/[0-9a-f]{2}/gi).map((h) => +(parseInt(h, 16) / 255).toFixed(4));   // any drawn figure -> one flat colour, hard edge
    defs += `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 ${c[0]} 0 0 0 0 ${c[1]} 0 0 0 0 ${c[2]} 0 0 0 30 -6"/></filter>`;
    inner = `<g filter="url(#${id})">${inner}</g>`; }
  if (o.within) { const id = uid("jsw"); defs += `<clipPath id="${id}"><path d="${o.within}"/></clipPath>`; inner = `<g clip-path="url(#${id})">${inner}</g>`; }
  let attr = `opacity="${opacity}"`;
  if (o.clip) { const id = uid("jsc"); defs += `<clipPath id="${id}"><path clip-rule="evenodd" d="M-20000,-20000H20000V20000H-20000z${o.clip}"/></clipPath>`; attr += ` clip-path="url(#${id})"`; }
  joroShadow.last = { tips, knees, roots, matrix: M, open };
  return `${defs}<g ${attr}>${inner}</g>`;
}

const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG", "__CONTACTLOG"];
export function joroProfileBody(t, o = {}) {   // the shot-1 body: F1's woman in profile, one dim shape, hands spinning; drawn silently (it is a shadow's source)
  const x = o.x ?? 0, y = o.y ?? 0, k = o.k ?? 40, keep = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { globalThis[g] = null; });
  try { const D = drawJoro({ x, y, k, yaw: o.yaw ?? 90, t, dim: 1, hands: joroSpin(t, o.mode ?? "spin") }, { silent: true }); return { svg: D.svg, anchor: [x, y], crown: D.crown, k }; }
  finally { LOGS.forEach((g, i) => { globalThis[g] = keep[i]; }); }
}

// ================================================================================================================== the leg tip (shot 17)
export function joroLegTip(t, o = {}) {
  const k = o.k ?? 44, wy = o.waterY ?? o.at?.[1] ?? 0, dir = (o.dir ?? 1) >= 0 ? 1 : -1, A = o.arch ?? 70, slope = o.slope ?? 18, x = o.x ?? o.at?.[0] ?? 0;
  const L1 = J.seg[1] * k, L2 = J.seg[2] * k, T1 = 6 * F, T2 = 12 * F, T3 = 30 * F, AT = 0.55, top = L2 * Math.sin((180 - A) * (1 - AT) * D2R) - 0.12 * k;   // the held tip sits 0.12 hh under the surface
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
  if (t < 0 || t >= T3) return { svg: "", ringAt: events, cross: [], pts: at(clamp(t, 0, T3)), done: t >= T3 };
  const pts = at(t), th = o.thick ?? 1.4, W = [J.width[1] * k * th, J.width[2] * k * th, 0], s = -dir, id = uid("jlt");
  const cross = []; for (let i = 0; i < 2; i++) { const a = pts[i], b = pts[i + 1]; if ((a[1] - wy) * (b[1] - wy) < 0) { const u = (wy - a[1]) / (b[1] - a[1]); cross.push({ x: lerp(a[0], b[0], u), w: lerp(W[i], W[i + 1], u), slant: Math.abs((b[0] - a[0]) / (b[1] - a[1])) }); } }
  const leg = limbSvg(pts, W, s, { k, edgeColour: o.wet ?? J.wet, edgeW: 0.025, ringList: ringList([0, L1, L2], [0, W[0], W[1]], k, 1) });
  let ticks = ""; for (const c of cross) { const hw = c.w / 2 * Math.min(3, Math.hypot(1, c.slant)) + 0.05 * k; ticks += `M${r2(c.x - hw)},${r2(wy - 0.012 * k)}H${r2(c.x + hw)}`; }
  const svg = `<clipPath id="${id}"><rect x="-20000" y="-20000" width="40000" height="${r2(20000 + wy)}"/></clipPath><g clip-path="url(#${id})">${leg}${ticks ? `<path d="${ticks}" fill="none" stroke="${o.wet ?? J.wet}" stroke-width="${r2(Math.max(0.03 * k, 1))}" stroke-linecap="round"/>` : ""}</g>`;
  if (o.owner) logLeg({ owner: o.owner, fig: String(o.owner).split(".")[0], hip: pts[0], knee: pts[1], ankle: pts[2], k: 1, headH: k, creature: true, fwd: [0, 0], planted: false, edge: true });
  return { svg, ringAt: events, cross: cross.map((c) => r2(c.x)), pts, done: false };
}

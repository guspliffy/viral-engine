// The Changeling (Irish folklore): the KERRY COTTAGE interior, its PROPS and LIGHT (T2a, 4 Dec 2026, prefix CS). Design: storyboards/series/legend/changeling/DESIGN-SETS.md
// (sections 0-4, 7). Painterly folklore look of Sol's refs ref/changeling-2/3/4, code-drawn. EVERY colour is LK.M (legend-changeling-look.mjs) after LK.mood(threat); no hex here.
// Units 1 u = 1 cm. Plan: x from the hearth gable (0) to the plank partition (600), y from the front wall (0, faces the rath) to the back wall (420), h up; bedroom x600-860.
// Out of scope: people (CP), the creature (CC), the outside views rath / ratWindow / halfDoor / doorstep / sillOut (T2b: legend-changeling-sets-out.mjs).
// Deterministic: hash seeds + t only.
//
// ============================== USAGE ==============================
// import * as CS from "./legend-changeling-sets.mjs"; import * as LK from "./legend-changeling-look.mjs";
import * as CSH from "./legend-changeling-sets-hearth.mjs";   // kitchenSlit hearthIron hearthCradle flue (flat, Sol refs 3-4)
// CALL ORDER PER FRAME:  CS.resetIds(); const r = CS.view("cradleNight", t, opts);   (view() calls LK.mood itself; call LK.mood(x) again before CP / CC if the spec overrides)
//   r.svg = the whole page in one <svg> (defs, back, behind, cradle back, cradleIn, cradle front, people, over, light, grade, vignette, grain). Or compose yourself:
//   r.back (room + furniture + cradle back) | r.cradleFront | r.light (screen blend) | r.cam | r.at | r.k.   Callbacks (each (at, cam, M) -> svg string, all optional):
//     opts.behind    after walls and furniture, before the cradle         opts.cradleIn  between the cradle back (hood, bedding) and its front rim: baby / changeling
//     opts.people    in front of cradle and chair (mother, dog, dancer)   opts.over      in front of people, under the light (hands, the iron, steam)
//   at = screen anchors {x, y, k (px per u at that point)} of plan points, y = ground unless noted: at.cradle (base centre of the rockers), at.chair (seat centre, y = seat h 42),
//   at.hearth (fire centre), at.hob1 / at.hob2 (front / back hob top centre), at.table (top centre), at.dog (corner floor), at.step, at.w1 (window centre), at.latch, at.hood (hinge of thread),
//   at.stool, at.griddle, at.candle, at.door (partition door centre floor), at.shadow (fairy-shadow patch box [x, y, w, h]).
// view(name, t, opts)   name: cradleNight chairWide latch dogCorner bedroom kitchenSlit morning hearthIron hearthCradle flue   (T2b: ratWindow halfDoor sillOut rath doorstep)
//   opts.light  NF EM MO MK IR FH WW DS (default per view); opts.threat override (LK.STATE[light] default; shot 1 = .3, shot 12 = .3 per director); opts.seed 1
//   opts.fire   0..1 flame size (NF 1, EM .6 -> .35, MO .8, IR .15 = coals); opts.rock deg (cradle rocking, shot 8 +-6, default 0); opts.hood 1 | 0 (cradle drawn; default 1)
//   opts.thread true (red thread + scissors hang from the hood hinge; default true in cradleNight), opts.turn deg (scissors turning about the thread), opts.heat iron step 22..33 (default 0 = cold)
//   opts.shadows 0..1 (fairy shadows on the gable moon patch; default 0, chairWide 1 when shot 8-9), opts.fingers 0..1 (four fingers on the sill; default 1 in cradleNight, latch, 0 else)
//   opts.latch 0..1 (the window latch bar lifts), opts.candle burn 0..1 or false (IR views), opts.shells true (12 eggshells on the griddle), opts.table {crock, jug "tipped"} (kitchenSlit),
//   opts.hoodOpen 0..1 (M6: the cradle hood tips back up to 8 deg on its side pivots, 1 = 8 deg; also st.hoodOpen in CS.prop("cradle") + CS.cradleOutlineD) opts.avoid [[x0, y0, x1, y1]] screen boxes kept free of wall marks. opts.ember 0..1 (EM only: how far the fire has sunk, 0 = .45 state start, 1 = end).
// ironState(step, tl)   the glow ladder for shots 22-33 {body, tip, facet, halo, patches, hot}; tl = seconds in the shot (30 cools in 1.5 s).  Used by prop("scissors").
// PROPS: CS.prop(kind, x, y, k, st, t) -> svg.  x, y = ORIGIN in screen px, k = px per u (W 5, M 9.5, J 10.5, C 20, X 16), +y down, local units u, y up is negative.
//   kind       origin (0, 0)                  size (u)                            st (default)                                              where a hand holds it
//   cradle     bottom centre of the rockers   52 wide x 86 tall (hood to -86, rockers 6; rim top edge at -19 = 22 % of 86; the front wall is the band under it) part "all"|"back"|"front" (all), rock deg 0, warm 0..1 (fire glow on the left rim),
//                                                                                    thread true (red thread + scissors OPEN 60, hollow rings, hung by the right ring), turn 0, heat 0, hood true, bind 6.9 (u between rim bindings), weave 3.2,
//                                                                                    CLOSE view (frame 0 / morning, set by the view; k 16): close true, H 98, hw 27.3, tw 3.5, rim 10.6, ryl 19.1, lean 3.9 (apex 3.9 u right), rockers false, threadLen 8.2
//                                                                                    hand: side rim at (+-26, -40); hinge (lean, -(H-2)) = at.hood.  CS.cradleOutlineD(x, y, k, st) = the silhouette as a path d (clips).
//                                                                                    Frame 0 / morning (cradleNight, morning): cradle origin (503.5, 1900) k 16: hood top y 331, sides x 67-940, front rim top edge y 1730, band y 1750-1900.
//   scissors   the pivot screw                16 long, open 38 deg (cradle: 60), hollow ring handles                 turn deg 0 (about the vertical axis), open 38, heat 0 | step 22..33, hang true (rings up), rot deg 0, tl 0    grip: the near ring at (+-3, -6) (hang false: rings down-left)
//   thread     the hinge (top of the hood)    .4 thick, len 12                     len 12, knot 0..2, sway 0                                  -
//   eggshells  centre of the griddle          55 x 18 iron plate, 12 shells        count 12, rows 2, t                                        plate handle at (+30, 0); shell 5.2 x 3.6
//   eggshell   bottom centre                  5.2 x 3.6                            -                                                          -
//   egg        bottom centre                  5.5 x 4.3 whole hen's egg (M.eggshell), blunt end left       rot deg 0 (about its centre (0, -2.15)), seed 1              lying on its side at origin; held: grip at the centre (0, -2.15), thumb on top (0, -4.3), fingers under (0, 0)
//   candle     bottom centre of the tin dish  20 / dish 10 / flame 4               burn 0..1 (0 = 20 u, .5 = 10 u + drip, 1 = 4 u stub), flame 1, t                     the dish rim (+-5, -1)
//   tongs      the rivet                      60 long                              open 12 deg, hang true (on the front jamb)               grip the two arms at (+-2, +28)
//   turf       bottom centre of the sod       25 x 12 (st.count sods in a pile)    count 1 (9 = X pile), seed                                two hands under, at (+-12, 0)
//   plates     bottom centre of the rack      23 each, rows 3 over 2               rows [3, 2]                                                -
//   latch      the hinge pin of the bar       bar 14 x 1.5, lift tab 2.7           lift 0..1                                                   thumb on the tab at (+13, -2)
//   crane      the wall pivot                 arm 70, pot 30 on 3 legs             pot true, swing 0, t, fire flicker not drawn here         -
//   crock      bottom centre                  mouth 8.7, 9 tall                    porridge 1                                                 two ears at (+-5, -6)
//   jug        bottom centre                  10 x 8                               tipped false, spill true (flat cream spill)                handle (+6, -4)
//   chair      bottom centre of the front legs súgán chair, back 85, seat 42         side false (front elevation)                              -
//   horseshoe  the top of the arc             12, points up                        -                                                          -
//   rushcross  the centre                     St Brigid's rush cross, 14           -                                                          -
//   basket     bottom centre                  22 x 12, half-darned sock + red thread  -                                                       -
// THREE DETAILS OF LOVE per set (DESIGN-SETS 6, seeded, never behind a face): cottage = St Brigid's rush cross over the half door, the dado chipped where the rocker hits it, the mending
//   basket at the chair foot; window = frost ferns, the row of old nail holes on W1, four finger tracks; kitchen = knife scores on the table, the stapled dresser plate, lace on a peg;
//   hearth = S-hook chain on the crane, straw + rowan bunch under the shelf, soot tide-lines up the flue.
import * as LK from "./legend-changeling-look.mjs";
import { W, H, INK, n, lerp, clamp, hash, mix } from "./legend-changeling-look.mjs";
const M = LK.M;
let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `cs${p}${UID++}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.max(-80, Math.min(...xs)), Math.max(-80, Math.min(...ys)), Math.min(W + 80, Math.max(...xs)), Math.min(H + 80, Math.max(...ys))]; };
const cut = (pts, seed, amp = 2, per = 60) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
const smooth = (pts, ten = 0.5) => LK.smoothPath(pts, true, ten);
const line = (pts, col, w, a = 1, cap = "round") => `<path d="${D(pts, false)}" fill="none" stroke="${col}" stroke-width="${n(Math.max(0.6, w))}" stroke-linecap="${cap}" stroke-linejoin="round" opacity="${a}"/>`;
const ell = (cx, cy, rx, ry, seed = 1, N = 16, amp = 0.05, rot = 0) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp), x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r, c = Math.cos(rot), s = Math.sin(rot); return [cx + x * c - y * s, cy + x * s + y * c]; });
// ink width in px: architecture 3, props 4, character + cradle 6 (Sol, section 0), eased down where a unit is under 9 px
const inkW = (base, k) => base * clamp(0.45 + k / 18, 0.5, 1);
// a painted flat form: hand-cut outline, base fill, hard tone patches clipped inside, ink
function shape(pts, fill, tone, line_, seed, o = {}) {
  const q = o.raw ? pts : cut(pts, seed, o.amp ?? 2, o.per ?? 60), d = o.smooth ? smooth(q) : D(q), cid = uid("c");
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"${o.alpha != null ? ` opacity="${o.alpha}"` : ""}/><g clip-path="url(#${cid})"${o.alpha != null ? ` opacity="${o.alpha}"` : ""}>`;
  if (tone && o.np !== 0) s += LK.patches(bbox(q), [tone, fill], seed + 3, o.np ?? 2, o.pa ?? 0.5);
  s += o.in ?? ""; s += "</g>";
  if (o.ink !== 0) s += LK.ink(d, o.ink ?? 3, seed, 0.25, line_ ?? INK);
  return s;
}
// ------------------------------------------------------------------ camera (plan x east, y south, h up)
export function camera(v) {
  const [cx0, cy0, cz0] = v.C, [tx, ty, tz] = v.T, th = Math.atan2(ty - cy0, tx - cx0), pi = Math.atan2(-(tz - cz0), Math.hypot(tx - cx0, ty - cy0));
  const f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0];
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], rel = (P) => [P[0] - v.C[0], P[1] - v.C[1], P[2] - v.C[2]];
  const depth = (P) => dot(rel(P), f);
  const project = (P) => { const d = rel(P), z = Math.max(1, dot(d, f)); return { x: (v.cx ?? 540) + v.F * dot(d, r) / z, y: (v.cy ?? 960) - v.F * dot(d, u) / z, s: v.F / z, z }; };
  const poly = (P3, zn = 8) => {
    const out = [];
    P3.forEach((a, i) => { const b = P3[(i + 1) % P3.length], za = depth(a) - zn, zb = depth(b) - zn;
      if (za >= 0) out.push(a);
      if ((za >= 0) !== (zb >= 0)) { const t = za / (za - zb); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]); } });
    return out.map((p) => { const q = project(p); return [q.x, q.y]; });
  };
  return { project, poly, depth, v };
}
const flameShape = (cx, by, h, w, tilt, c) => `<path d="M${n(cx + tilt)},${n(by - h)} C${n(cx + w * 0.95)},${n(by - h * 0.4)} ${n(cx + w * 0.8)},${n(by)} ${n(cx)},${n(by)} C${n(cx - w * 0.8)},${n(by)} ${n(cx - w * 0.95)},${n(by - h * 0.4)} ${n(cx + tilt)},${n(by - h)}Z" fill="${c}"/>`;
// a flickering flame (cols outer to inner) as a function of t
const flame = (cx, by, h, t, seed, cols) => { const sw = Math.sin(t * 9 + seed) * 0.07 + jit(Math.floor(t * 12) + seed, 0.04), hh0 = h * (1 + 0.1 * Math.sin(t * 13 + seed * 2));
  return cols.map((c, i) => flameShape(cx, by - i * h * 0.02, hh0 * (1 - i * 0.38), h * 0.17 * (1 - i * 0.35), sw * hh0 * (1 - i * 0.2), c)).join(""); };

// ------------------------------------------------------------------ IRON GLOW LADDER (section 3, shots 22-33)
const ironSteps = () => ({
  22: { body: M.ironCold, tip: M.ironHandle, halo: 0, hot: 0 },
  23: { body: M.ironHandle, tip: M.ember, halo: 40, hot: 0.1 },
  24: { body: M.ember, tip: M.ironHot, halo: 60, hot: 0.3 },
  25: { body: M.ironHot, tip: M.ironHot, halo: 90, hot: 0.55 },
  26: { body: M.ironHot, tip: M.ironHotCore, facet: M.ironHotCore, halo: 140, hot: 0.75 },
  27: { body: M.ironHot, tip: M.ironHotCore, facet: M.ironHotCore, halo: 200, hot: 0.9, patches: ["chin"] },
  28: { body: M.ironHot, tip: M.ironHotCore, facet: M.ironHotCore, halo: 260, hot: 1, patches: ["cheek", "itsCheek"] },
  29: { body: M.ironHot, tip: M.ironHotCore, facet: M.ironHotCore, halo: 240, hot: 0.9, trail: true },
  30: { body: M.ironHot, tip: M.ironHot, halo: 120, hot: 0.5, cools: true },
  33: { body: M.ironCold, tip: M.ironCold, halo: 0, hot: 0 },
});
export function ironState(step = 0, tl = 0) {
  const S = ironSteps(); if (!step || step < 22) return { body: M.ironCold, tip: M.ironCold, halo: 0, hot: 0 };
  const s = S[step] ?? S[step < 33 ? Math.min(30, step) : 33];
  if (s.cools) { const c = clamp(tl / 1.5, 0, 1); return { ...s, body: mix(s.body, M.ironHandle, c), tip: mix(s.tip, M.ironHandle, c), halo: s.halo * (1 - c), hot: s.hot * (1 - c) }; }
  return s;
}

// ------------------------------------------------------------------ PROPS (local u, origin per header; strokes in px)
const PR = {};
const P2 = (x, y, k) => (a, b) => [x + a * k, y + b * k];
// ---- the WICKER HOODED cradle on rockers (ONE design in every shot): ref 2 + ref 1. ONE egg outline: the hood's side rims run unbroken down into a LOW front wall (herringbone band) under the front rim;
//      honey rim tube with a wrapped binding every 6.9 u, dark diamond lattice inside, bedding in the bowl, two curved wooden rockers (medium views). Origin = bottom centre of the rockers.
//      Geometry (cradleGeom): tube centreline = an egg: tall upper half-ellipse, flattened lower half-ellipse (the front rim seen from above); rim top edge at st.rim u above the origin (default 19 = 22 % of 86).
const cradleGeom = (st = {}) => {
  const H = st.H ?? 86, hw = st.hw ?? 26, tw = st.tw ?? 4, rim = st.rim ?? 19, ryl = st.ryl ?? 14, lean = st.lean ?? 0, R = st.rockers === false ? 0 : 6;
  const hwc = hw - tw / 2, yTop = -H + tw / 2, yRim = -rim + tw / 2, cyW = yRim - ryl, ryU = cyW - yTop, dWall = -R - yRim;
  // centreline point at angle a (0 = right widest, PI/2 = front-bottom, PI = left widest, 3PI/2 = apex); d = inset toward the inside
  const sp = (v, e) => Math.sign(v) * Math.abs(v) ** (2 / e);   // superellipse: the hood is boxier than an ellipse near the top (ref 2: 490 px wide 170 px below the apex)
  const pt = (a, d = 0) => { const sn = Math.sin(a), cs = Math.cos(a), up = sn < 0;
    return [(hwc - d) * sp(cs, up ? 2.5 : 2.4) + (up ? lean * sn * sn : 0), cyW + ((up ? ryU : ryl) - d) * sp(sn, up ? 2.5 : 2.4)]; };
  const arc = (a0, a1, N, d = 0) => Array.from({ length: N + 1 }, (_, i) => pt(a0 + (a1 - a0) * i / N, d));
  return { H, hw, tw, rim, ryl, lean, R, hwc, yTop, yRim, cyW, ryU, dWall, pt, arc, hinge: [lean, yTop] };
};
// the silhouette (outer egg + the wall) as a screen path d: for clips (dogCorner dark mask, callers)
export const cradleOutlineD = (x, y, k, st = {}) => { const G = cradleGeom(st), hph = clamp(st.hoodOpen ?? 0, 0, 1) * 8 * Math.PI / 180, HK = Math.cos(hph) - 0.45 * Math.sin(hph), q = (p) => [x + p[0] * k, y + (p[1] < G.cyW ? G.cyW + (p[1] - G.cyW) * HK : p[1]) * k];
  const up = G.arc(Math.PI, Math.PI * 2, 40, -G.tw / 2), lo = G.arc(0, Math.PI, 30).map(([a, b]) => [a * 0.97, b + G.dWall]);
  return D([...up, ...lo].map(q)); };
PR.cradle = (x, y, k, st = {}, t = 0) => {
  const part = st.part ?? "all", seed = st.seed ?? 3, rock = (st.rock ?? 0) * Math.PI / 180, ink = inkW(6, k), hoodOn = st.hood !== false;
  const G = cradleGeom(st), { tw, pt, arc, R, cyW, dWall } = G, PI = Math.PI, bind = st.bind ?? 6.9;
  // M6 st.hoodOpen 0..1: the hood tips BACK up to 8 deg on its side pivots (the widest points, y = cyW): the part above the pivots drops by cos - .45 sin of 8 deg (camera looks down a little)
  const hph = clamp(st.hoodOpen ?? 0, 0, 1) * 8 * PI / 180, HK = Math.cos(hph) - 0.45 * Math.sin(hph), hy = (b) => (b < cyW ? cyW + (b - cyW) * HK : b);
  const rot = (a, b0) => { const b = hy(b0), c = Math.cos(rock), s = Math.sin(rock); return [x + (a * c - b * s) * k, y + (a * s + b * c) * k]; };   // rock about the rocker contact
  const PL = (arr) => arr.map(([a, b]) => rot(a, b));
  const tube = (pts, w, col, a = 1, cap = "round") => `<path d="${LK.smoothPath(PL(pts), false, 0.5)}" fill="none" stroke="${col}" stroke-width="${n(w * k)}" stroke-linejoin="round" stroke-linecap="${cap}" opacity="${a}"/>`;
  // wrapped bindings every `bind` u of arc length, from the apex both ways (symmetric); each is a short bar across the tube
  const loop = Array.from({ length: 481 }, (_, i) => { const a = 1.5 * PI + i / 480 * 2 * PI; return { a, p: pt(a) }; }); let acc = 0; loop[0].s = 0;
  for (let i = 1; i < loop.length; i++) { acc += Math.hypot(loop[i].p[0] - loop[i - 1].p[0], loop[i].p[1] - loop[i - 1].p[1]); loop[i].s = acc; }
  const total = acc, binds = []; for (let j = 0; j * bind <= total / 2 + 0.01; j++) { binds.push(j * bind); if (j > 0 && j * bind < total / 2 - 0.01) binds.push(total - j * bind); }
  const bindSvg = (front) => { let o = ""; for (const sv of binds) { let i = loop.findIndex((q) => q.s >= sv); if (i < 0) i = loop.length - 1; const q = loop[i], sn = Math.sin(q.a), isFront = sn > 0.0001; if (isFront !== front) continue;
      const q0 = loop[Math.max(0, i - 2)].p, q1 = loop[Math.min(loop.length - 1, i + 2)].p, tx = q1[0] - q0[0], ty = q1[1] - q0[1], tl = Math.hypot(tx, ty) || 1, nx = ty / tl, ny = -tx / tl, w = tw / 2 + 0.55;
      const p0 = rot(q.p[0] + nx * w, q.p[1] + ny * w), p1 = rot(q.p[0] - nx * w, q.p[1] - ny * w), bw = Math.max(1.4, 1.75 * k);
      o += `<path d="M${n(p0[0])},${n(p0[1])}L${n(p1[0])},${n(p1[1])}" stroke="${INK}" stroke-width="${n(bw + 3)}" stroke-linecap="round"/><path d="M${n(p0[0])},${n(p0[1])}L${n(p1[0])},${n(p1[1])}" stroke="${M.wicker}" stroke-width="${n(bw)}" stroke-linecap="round"/>`
        + `<path d="M${n(p0[0] + nx * 0.1 * k + tx / tl * bw * 0.3)},${n(p0[1] + ny * 0.1 * k + ty / tl * bw * 0.3)}L${n(p1[0] + tx / tl * bw * 0.3)},${n(p1[1] + ty / tl * bw * 0.3)}" stroke="${M.wickerS}" stroke-width="${n(Math.max(0.8, bw * 0.28))}" opacity=".7"/>`; } return o; };
  const warmSvg = (a0, a1) => { if (!st.warm) return ""; return tube(arc(a0, a1, 14), tw * 0.8, M.fire, 0.3 * st.warm) + tube(arc(a0, a1, 14, -tw * 0.25), 0.9, M.fireCore, 0.5 * st.warm); };
  let s = "";
  if (part !== "front") {
    // rockers: two curved wooden runners under the bowl (medium views; the close view has them below the frame)
    if (R > 0) { const rk = (sx, dy, col, tn, sd) => shape(PL([[-20 * sx, -R - 0.6 + dy], [-10 * sx, -R + 0.9 + dy], [0, -R + 1.3 + dy], [10 * sx, -R + 0.9 + dy], [20 * sx, -R - 0.6 + dy], [20.4 * sx, -R + 0.6 + dy], [13 * sx, -0.5 + dy], [0, 0.5 + dy], [-13 * sx, -0.5 + dy], [-20.4 * sx, -R + 0.6 + dy]]), col, tn, INK, sd, { raw: true, smooth: true, ink: inkW(4, k), np: 1, pa: 0.4 });
      s += rk(0.8, -1.8, M.woodS, M.wood, seed) + rk(1, 0, M.wood, M.woodS, seed + 1); }
    // the hood: inner back = dark cane with the diamond lattice (the cane pairs repeat every 1.8 u in the close view)
    const inner = LK.smoothPath(PL(arc(0, 2 * PI, 48, tw / 2)).slice(0, 48), true, 0.5), cl = uid("cl"), wv = st.weave ?? (st.close ? 1.8 : 3.2); let lat = "";
    for (let i = -Math.ceil(40 / wv); i <= Math.ceil(40 / wv); i++) { const a = rot(i * wv - 45, 0), b = rot(i * wv + 45, -G.H), c = rot(i * wv + 45, 0), d = rot(i * wv - 45, -G.H);
      lat += `<path d="M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}M${n(c[0])},${n(c[1])}L${n(d[0])},${n(d[1])}" stroke="${M.wickerS}" stroke-width="${n(Math.max(0.9, 0.36 * k))}" opacity="1"/>`; }
    lat += LK.dabs(bbox(PL(arc(0, 2 * PI, 24, tw / 2))), 26, seed + 11, [M.wickerBack, M.wickerS], 5 * k, 1.2 * k, 0.4);
    const bed = D(PL([[-30, cyW - 2.5], [-14, cyW - 5], [0, cyW - 3.6], [14, cyW - 5.4], [30, cyW - 2.5], [30, 4], [-30, 4]]));
    s += `<clipPath id="${cl}"><path d="${inner}"/></clipPath><path d="${inner}" fill="${M.wickerBack}"/><g clip-path="url(#${cl})">${lat}<path d="${bed}" fill="${M.pad}"/><path d="${bed}" fill="${M.cradleSh}" opacity=".35"/><path d="${inner}" fill="none" stroke="${INK}" stroke-width="${n(4 * k)}" opacity=".28"/></g>`;
    // the upper rim (sides + apex): ink edge, honey body, shade on the inner edge, binding bands
    const up = arc(PI, 2 * PI, 56);
    s += tube(up, tw + 0.8, INK) + tube(up, tw, M.wicker) + tube(arc(PI, 2 * PI, 56, tw * 0.3), 0.9, M.wickerS, 0.6) + tube(arc(PI, 2 * PI, 56, -tw * 0.3), 0.8, M.fireCore, 0.2) + bindSvg(false) + warmSvg(PI, PI + 1.5);
    // thread + scissors (hinge at the apex), OPEN 60 deg
    if (st.thread !== false && hoodOn) { const h = rot(G.hinge[0], G.hinge[1]), len = st.threadLen ?? 7, sc = st.sci ?? 0.58, ks = k * sc, op = (st.open ?? 60) / 2 * PI / 180, ro = (st.sciRot ?? -27) * PI / 180;
      // the thread ends at the top of the right ring and the iron hangs from that one ring: the pivot sits down-left of it (ref 2), turned so the ring is straight above the centre of weight
      const rt = [Math.sin(op * 0.9) * 5.5, -Math.cos(op * 0.9) * 5.6 - 3.4], tx = rt[0] * Math.cos(ro) - rt[1] * Math.sin(ro), ty = rt[0] * Math.sin(ro) + rt[1] * Math.cos(ro);
      const sway = Math.sin(t * 0.8) * ((st.turn ?? 0) ? 0.5 : 0.25) * k, ex = h[0] + sway * 0.3, ey = h[1] + len * k;
      s += PR.thread(h[0], h[1], k, { len, knot: st.knot ?? 0, sway: st.turn ?? 0 }, t);
      s += PR.scissors(ex - tx * ks, ey - ty * ks, ks, { turn: st.turn ?? 0, heat: st.heat ?? 0, hang: true, open: st.open ?? 60, tl: st.tl ?? 0, rot: st.sciRot ?? -27 }, t); }
  }
  if (part !== "back") {
    // the LOW front wall: herringbone band hanging under the front rim, its sides running on from the hood's side rims
    const A = Array.from({ length: 41 }, (_, i) => i / 40 * PI), top = A.map((a) => pt(a)), bot = A.map((a) => { const p = pt(a); return [p[0] * 0.97, p[1] + dWall]; });
    let w = ""; const NC = 26; for (let i = 0; i < NC; i++) { const a = (i + 0.5) / NC * PI, p = pt(a), b = [p[0] * 0.97, p[1] + dWall], m = i % 2 ? 1 : -1;
      for (const o of [0, 1.15]) { const a0 = rot(p[0] + (o - 0.6) - m * 0.9, p[1] + dWall * 0.15), a1 = rot(b[0] + (o - 0.6) + m * 0.9, b[1] - dWall * 0.1);
        w += `<path d="M${n(a0[0])},${n(a0[1])}L${n(a1[0])},${n(a1[1])}" stroke="${M.wickerS}" stroke-width="${n(Math.max(1.2, 0.34 * k))}" stroke-linecap="round" opacity=".9"/>`; } }
    w += tube(bot.map(([a, b]) => [a, b - 0.5]), 1.1, M.wickerS, 0.75);
    s += shape(PL([...top, ...bot.slice().reverse()]), M.wicker, M.wickerS, INK, seed + 20, { raw: true, ink, np: 3, pa: 0.5, in: w });
    // the front rim (the lower half of the same tube)
    const lo = arc(-0.03, PI + 0.03, 44);
    s += tube(arc(0, PI, 44), tw + 0.8, INK, 1, "butt") + tube(lo, tw, M.wicker) + tube(arc(0, PI, 44, tw * 0.3), 0.9, M.wickerS, 0.6) + tube(arc(0, PI, 44, -tw * 0.3), 0.8, M.fireCore, 0.2) + bindSvg(true) + warmSvg(PI * 0.62, PI);
  }
  return s;
};
PR.thread = (x, y, k, st = {}, t = 0) => {
  const len = (st.len ?? 12) * k, w = Math.max(2, 0.4 * k), sway = Math.sin(t * 0.8) * (st.sway ? 0.5 : 0.25) * k;
  let s = `<path d="M${n(x)},${n(y)} q${n(sway)},${n(len / 2)} ${n(sway * 0.3)},${n(len)}" stroke="${INK}" stroke-width="${n(w + 1.6)}" fill="none" stroke-linecap="round"/><path d="M${n(x)},${n(y)} q${n(sway)},${n(len / 2)} ${n(sway * 0.3)},${n(len)}" stroke="${M.thread}" stroke-width="${n(w)}" fill="none" stroke-linecap="round"/>`;
  const kn = st.knot ?? 0; for (let i = 0; i < kn; i++) s += `<circle cx="${n(x + sway * (0.15 + i * 0.12))}" cy="${n(y + len * (0.25 + i * 0.28))}" r="${n(Math.max(2.2, 0.7 * k))}" fill="${M.thread}" stroke="${INK}" stroke-width="1.2"/>`;
  return s;
};
// ---- iron scissors, open 37-39 deg. origin = the pivot; hang: rings up, blades down; turn about the vertical axis; heat = ladder step
PR.scissors = (x, y, k, st = {}, t = 0) => {
  const open = (st.open ?? 38) / 2 * Math.PI / 180, turn = (st.turn ?? 0) * Math.PI / 180, cs = Math.cos(turn), sx = Math.sign(cs || 1) * Math.max(0.14, Math.abs(cs)), rot = (st.rot ?? 0) * Math.PI / 180;
  const heat = typeof st.heat === "object" ? st.heat : ironState(st.heat || 0, st.tl ?? 0), base = st.hang === false ? 0 : 0;
  const T = (a, b) => { const c = Math.cos(rot), s = Math.sin(rot), X = a * sx, Y = b; return [x + (X * c - Y * s) * k, y + (X * s + Y * c) * k]; };
  const bl = (sgn) => { const a = sgn * open; return [[-0.5 * sgn, 0], [1.1 * sgn + 0.9 * Math.sin(a) * 0, 0], [Math.sin(a) * 9.5 + 0.2 * sgn, Math.cos(a) * 9.5], [Math.sin(a) * 10 - 0.5 * sgn + 0.0, Math.cos(a) * 10.2], [Math.sin(a) * 9.6 - 1.5 * sgn, Math.cos(a) * 9.4], [-0.7 * sgn, 0.4]]; };
  let s = "";
  if (heat.halo > 0) s += LK.lightBlobs(x, y + 6 * k, [heat.halo, heat.halo * 0.62, heat.halo * 0.34], M.ironGlow, [0.1, 0.16, 0.24], 7, 1);
  const hr = st.handleRot ?? 0;
  [-1, 1].forEach((sg, i) => {
    const a = sg * open, tx = Math.sin(a) * 9.8, ty = Math.cos(a) * 9.9;
    // blade + shank: the blade is the half on side sg; the ring (handle) lies on the OTHER side, above the pivot
    const blade = [[0, 0], [sg * 1.5, 0.3], [tx + sg * 0.5, ty - 0.2], [tx - sg * 0.1, ty + 0.4], [Math.sin(a) * 4 - sg * 1.2, Math.cos(a) * 4]].map(([a2, b2]) => T(a2, b2));
    const rx = -sg * Math.sin(open * 0.9) * 5.5, ry = -Math.cos(open * 0.9) * 5.6, ring = ell(0, 0, 2.5, 3.2, 3 + i, 14, 0.03, -sg * 0.4).map(([a2, b2]) => T(rx + a2 * 1 + 0, ry + b2));
    const sh = [[0, 0], [-sg * 0.7, 0], [rx - sg * 0.7, ry + 2.8], [rx + sg * 0.7, ry + 2.8], [sg * 0.8, 0.2]].map(([a2, b2]) => T(a2, b2));
    const col = i === 0 ? heat.body : mix(heat.body, M.ironColdS, heat.hot > 0.1 ? 0 : 0.4);
    // hollow ring handle: a 9 px stroke (less on tiny scissors), the hole shows what is behind
    const rsw = Math.max(2.4, Math.min(9, 0.9 * k)), rg = ell(0, 0, 2.1, 2.9, 3 + i, 14, 0.02, -sg * 0.4).map(([a2, b2]) => T(rx + a2, ry + b2)), rd = smooth(rg);
    s += `<path d="${rd}" fill="none" stroke="${INK}" stroke-width="${n(rsw + 3.2)}" stroke-linejoin="round"/><path d="${rd}" fill="none" stroke="${col}" stroke-width="${n(rsw)}" stroke-linejoin="round"/>`;
    if (!heat.hot) s += `<path d="${LK.smoothPath(rg.slice(8, 12), false, 0.5)}" fill="none" stroke="${M.ironFacet}" stroke-width="${n(Math.max(1, rsw * 0.28))}" stroke-linecap="round" opacity=".75"/>`;
    s += shape(sh, col, null, INK, 7 + i, { raw: true, ink: inkW(2.4, k), np: 0 });
    s += shape(blade, col, heat.tip, INK, 9 + i, { raw: true, ink: inkW(3, k), np: heat.hot ? 0 : 1, pa: 0.5 });
    // tip facet: the tip third of the blade in the tip colour, flat step (no gradient)
    const t0 = [Math.sin(a) * 6.6, Math.cos(a) * 6.6];
    s += `<path d="${D([T(t0[0] + sg * 1.0, t0[1]), T(tx + sg * 0.5, ty - 0.2), T(tx - sg * 0.1, ty + 0.4), T(t0[0] - sg * 0.5, t0[1] + 0.3)])}" fill="${heat.tip}"/>`;
    if (heat.facet) s += `<path d="${D([T(t0[0] + sg * 0.7, t0[1] + 1), T(tx + sg * 0.3, ty - 0.6), T(tx - sg * 0.1, ty), T(t0[0] - sg * 0.4, t0[1] + 1.4)])}" fill="${heat.facet}"/>`;
    if (!heat.hot) s += `<path d="${D([T(Math.sin(a) * 1.5, Math.cos(a) * 1.5), T(Math.sin(a) * 8.4, Math.cos(a) * 8.4), T(Math.sin(a) * 8.4 - sg * 0.5, Math.cos(a) * 8.4 + 0.1), T(Math.sin(a) * 1.5 - sg * 0.6, Math.cos(a) * 1.5)])}" fill="${M.ironFacet}" opacity=".7"/>`;
  });
  s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(1.8, 0.7 * k))}" fill="${heat.hot > 0.2 ? M.ironHotCore : M.ironFacet}" stroke="${INK}" stroke-width="1.4"/>`;
  if (heat.hot >= 0.9) s += `<path d="${D([T(0, 3), T(1.5, 8), T(0, 9.4), T(-1.5, 8)])}" fill="${M.ironGlow}" opacity=".0"/>`;
  return s;
};
// ---- eggshell halves on a griddle (12 = 2 rows of 6 on a 55 u plate)
PR.eggshell = (x, y, k, st = {}) => {
  const seed = st.seed ?? 1, a = 2.6, h = 3.6, P = P2(x, y, k);
  const rim = [[-a, -h * 0.35], [-a * 0.8, -h * 0.78], [-a * 0.45, -h * 0.5], [-a * 0.15, -h], [a * 0.2, -h * 0.55], [a * 0.5, -h * 0.95], [a * 0.8, -h * 0.55], [a, -h * 0.3]];
  const body = [...rim.map(([p, q]) => P(p, q)), ...[[a * 0.92, -h * 0.1], [a * 0.5, 0], [0, 0.1], [-a * 0.5, 0], [-a * 0.92, -h * 0.1]].map(([p, q]) => P(p, q))];
  const inner = [P(-a * 0.7, -h * 0.4), P(-a * 0.2, -h * 0.9), P(a * 0.25, -h * 0.55), P(a * 0.6, -h * 0.85), P(a * 0.75, -h * 0.3), P(0, -h * 0.15)];
  return shape(body, M.shell, M.shellS, INK, seed, { raw: true, ink: inkW(3, k), np: 0, in: `<path d="${D(inner)}" fill="${M.shellS}" opacity=".85"/>` });
};
// ---- M5 a whole hen's egg (5.5 x 4.3 u, pointed end right), lying on its side: origin bottom centre. st.rot deg turns it about its centre (0, -2.15); st.seed
PR.egg = (x, y, k, st = {}) => {
  const seed = st.seed ?? 1, A = 2.75, B = 2.15, rt = (st.rot ?? 0) * Math.PI / 180, cr = Math.cos(rt), sr = Math.sin(rt);
  const raw = Array.from({ length: 28 }, (_, i) => { const th = i / 28 * Math.PI * 2; return [A * Math.cos(th), Math.sin(th) * (1 - 0.13 * Math.cos(th))]; }), my = Math.max(...raw.map((p) => Math.abs(p[1])));
  const T = (a, b) => { const X = a, Y = b + B; return [x + (X * cr - Y * sr) * k, y + (X * sr + Y * cr - B) * k]; };   // (a, b) in u from the egg centre
  const body = raw.map(([a, b]) => T(a, b * B / my));
  const shade = ell(0.55, 0.75, 2.6, 1.6, seed + 3, 16, 0.02).map(([a, b]) => T(a, b)), lit = ell(-0.9, -1.0, 0.9, 0.42, seed + 5, 12, 0.03, -0.35).map(([a, b]) => T(a, b));
  const clipOnly = `<path d="${D(body)}" fill="${mix(M.eggshell, M.shellS, 0.5)}"/><path d="${D(shade)}" fill="${M.eggshell}"/>`;
  const dots = [[-1.4, 0.7], [0.2, 1.1], [1.3, -0.3], [-0.2, -0.2], [0.9, 1.0]].map(([a, b], i) => { const p = T(a + jit(seed + i, 0.15), b + jit(seed + i + 9, 0.15)); return `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(Math.max(0.8, 0.14 * k))}" fill="${M.shellS}" opacity=".55"/>`; }).join("");
  return shape(body, M.eggshell, null, INK, seed, { raw: true, smooth: true, ink: inkW(3, k), np: 0, in: clipOnly + dots + `<path d="${D(lit)}" fill="${M.lace}" opacity=".55"/>` });
};
PR.eggshells = (x, y, k, st = {}, t = 0) => {
  const rows = st.rows ?? 2, cnt = st.count ?? 12, per = Math.ceil(cnt / rows), P = P2(x, y, k);
  let s = shape([P(-27.5, -4), P(27.5, -4), P(29, 2), P(26, 4.5), P(-26, 4.5), P(-29, 2)], M.ironCold, M.ironColdS, INK, 41, { raw: true, ink: inkW(3.5, k), np: 1, pa: 0.5 });
  s += shape([P(27, -1), P(40, -1.5), P(41, 1), P(27, 1.5)], M.ironColdS, null, INK, 42, { raw: true, ink: inkW(3, k), np: 0 });
  for (let r = 0; r < rows; r++) for (let i = 0; i < per && r * per + i < cnt; i++) { const dx = (i - (per - 1) / 2) * 8.6 + (r ? 1.6 : -1.2) + jit(i * 7 + r, 0.5), dy = -3 + (r === 0 ? -1.6 : 2.4); s += PR.eggshell(x + dx * k, y + dy * k, k * 1.05, { seed: 100 + i + r * 9 }); }
  return s;
};
// ---- candle in a tin dish: burn 0 = 20 u .. 1 = 4 u stub; drip from .4; flame is a function of t
PR.candle = (x, y, k, st = {}, t = 0) => {
  const b = clamp(st.burn ?? 0, 0, 1), hh = lerp(20, 4, b), P = P2(x, y, k), fl = st.flame ?? 1, w = 2.1;
  let s = shape([P(-5.2, -0.8), P(-4.4, -2.1), P(4.4, -2.1), P(5.2, -0.8), P(4.4, 0.2), P(-4.4, 0.2)], M.ironCold, M.ironColdS, INK, 61, { raw: true, ink: inkW(3.5, k), np: 1 });
  s += `<path d="${D([P(-3.8, -2.1), P(3.8, -2.1), P(3.2, -1.7), P(-3.2, -1.7)])}" fill="${M.ironFacet}" opacity=".7"/>`;
  s += shape([P(-w, -2), P(w, -2), P(w - 0.2 * b, -2 - hh), P(-w + 0.3, -2 - hh)], M.shell, M.shellS, INK, 62, { raw: true, ink: inkW(3.5, k), np: 0, in: `<path d="${D([P(w - 0.9, -2), P(w, -2), P(w - 0.2 * b, -2 - hh), P(w - 0.9, -2 - hh)])}" fill="${M.shellS}" opacity=".6"/>` });
  s += shape([P(-w - 0.3, -2 - hh), P(w + 0.2, -2 - hh), P(w - 0.2, -2 - hh - 0.7), P(-w + 0.4, -2 - hh - 0.6)], M.shell, null, INK, 63, { raw: true, ink: inkW(2.5, k), np: 0 });
  if (b > 0.4) s += shape([P(w - 0.2, -2 - hh - 0.2), P(w + 0.7, -2 - hh * 0.55), P(w + 0.6, -2 - hh * 0.5 + 1), P(w - 0.2, -2 - hh * 0.55 - 1)], M.shell, M.shellS, INK, 64, { raw: true, ink: inkW(2, k), np: 0 });
  s += `<path d="M${n(x)},${n(y + (-2 - hh) * k)} v${n(-0.9 * k)}" stroke="${INK}" stroke-width="${n(Math.max(1.4, 0.18 * k))}"/>`;
  if (fl > 0) { const fh = 4 * k * fl; s += flame(x, y + (-2 - hh - 0.6) * k, fh * 1.5, t, 5, [M.fire, M.fireSpill, M.fireCore]); }
  return s;
};
PR.tongs = (x, y, k, st = {}) => {
  const P = P2(x, y, k), op = (st.open ?? 12) * Math.PI / 180; let s = "";
  [-1, 1].forEach((sg, i) => { const ex = Math.sin(op / 2) * 30 * sg, pts = [P(0, 0), P(ex * 0.5, 15), P(ex, 29), P(ex * 1.05 - sg * 1.4, 31), P(-sg * 0.1 + ex * 0.2, 14), P(sg * 0.1, 0.5)]; s += shape(pts, i ? M.ironCold : M.ironColdS, M.ironFacet, INK, 71 + i, { raw: true, ink: inkW(3, k), np: 0 }); });
  s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(2, 0.9 * k))}" fill="${M.ironFacet}" stroke="${INK}" stroke-width="1.6"/>`;
  [-1, 1].forEach((sg) => { s += shape([P(sg * 0.3, -1), P(sg * 1.9, -8), P(sg * 4.8, -14), P(sg * 4.6, -15.4), P(sg * 1.5, -9.6), P(sg * -1.3, -1)], M.ironColdS, null, INK, 75, { raw: true, ink: inkW(2.4, k), np: 0 }); });
  return s;
};
PR.turf = (x, y, k, st = {}) => {
  const cnt = st.count ?? 1, seed = st.seed ?? 1, P = P2(x, y, k); let s = "";
  const rows = cnt >= 9 ? [4, 3, 2] : cnt >= 4 ? [3, 1] : [1]; let c = 0;
  rows.forEach((m, r) => { for (let i = 0; i < m && c < cnt; i++, c++) { const cx = (i - (m - 1) / 2) * 25.8 + jit(seed + c * 3, 0.8), cy = -r * 12.4, w = 12.5, h = 6;
    const pts = [P(cx - w, cy), P(cx - w + 1, cy - h * 2 + 0.5), P(cx - w * 0.3, cy - h * 2 - 0.4), P(cx + w * 0.4, cy - h * 2 + 0.2), P(cx + w - 0.5, cy - h * 2 + 0.7), P(cx + w, cy)];
    let fb = ""; for (let j = 0; j < 9; j++) { const a = P(cx - w + 2 + hash(seed + c * 11 + j) * (2 * w - 4), cy - 1.5 - hash(seed + c * 13 + j) * 9); fb += `<path d="M${n(a[0])},${n(a[1])} l${n(jit(j + c, 2.4 * k))},${n(1.8 * k)}" stroke="${M.woodS}" stroke-width="${n(Math.max(0.8, 0.28 * k))}" opacity=".8"/>`; }
    s += shape(pts, M.turf, M.turfS, INK, seed + c, { raw: true, ink: inkW(3.5, k), np: 2, pa: 0.5, in: fb }); } });
  return s;
};
PR.plate = (x, y, k, st = {}) => {   // one plate, front elevation: ring, blue four-lobe flower (ref 3)
  const r = 11.5 * k, P = P2(x, y, k), seed = st.seed ?? 1; let s = shape(ell(x, y, r, r * 0.97, seed, 16, 0.015), M.plate, M.plateB, INK, seed, { raw: true, smooth: true, ink: inkW(3, k), np: 0 });
  s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.78)}" fill="none" stroke="${M.plateB}" stroke-width="${n(Math.max(0.9, 0.4 * k))}"/>`;
  const fl = seed % 2 ? 4 : 3;
  for (let i = 0; i < fl; i++) { const a = i / fl * Math.PI * 2 + (fl === 3 ? -Math.PI / 2 : 0); s += `<path d="${smooth(ell(x + Math.cos(a) * r * 0.32, y + Math.sin(a) * r * 0.32, r * 0.2, r * 0.3, 3, 8, 0, a + Math.PI / 2), 0.5)}" fill="${M.plateB}"/>`; }
  return s + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.1)}" fill="${M.plate}"/>`;
};
PR.plates = (x, y, k, st = {}) => { const rows = st.rows ?? [3, 2]; let s = ""; rows.forEach((m, r) => { for (let i = 0; i < m; i++) s += PR.plate(x + (i - (m - 1) / 2) * 25.5 * k, y - r * 25 * k, k, { seed: r * 5 + i + 1 }); }); return s; };
PR.latch = (x, y, k, st = {}) => {   // origin = hinge pin; the bar lifts about it; keeper on the stile
  const lift = clamp(st.lift ?? 0, 0, 1), f = st.flip ? -1 : 1, a = -lift * 0.55, c = Math.cos(a), sn = Math.sin(a), P = (px, py) => [x + f * (px * c - py * sn) * k, y + (px * sn + py * c) * k], Q = (a2, b2) => [x + f * a2 * k, y + b2 * k];
  let s = shape([Q(-2.6, -3.4), Q(2.6, -3.4), Q(2.6, 3.4), Q(-2.6, 3.4)], M.ironColdS, M.ironCold, INK, 81, { raw: true, ink: inkW(3.5, k), np: 0 });   // back plate on the stile
  s += shape([Q(13.2, -2.4), Q(17.6, -2.4), Q(17.6, 2.4), Q(13.2, 2.4)], M.ironColdS, null, INK, 82, { raw: true, ink: inkW(3, k), np: 0 });   // the keeper
  s += shape([P(-1.2, -0.75), P(14.4, -0.75), P(14.8, 0.75), P(-1.2, 0.75)], M.ironCold, M.ironFacet, INK, 83, { raw: true, ink: inkW(3, k), np: 0 });
  s += shape([P(10.2, 0.4), P(13.2, 0.4), P(13.4, -2.7), P(11.8, -3.1), P(10.8, -1)], M.ironCold, M.ironFacet, INK, 84, { raw: true, ink: inkW(3, k), np: 0 });   // the lift tab
  s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(1.8, 0.8 * k))}" fill="${M.ironFacet}" stroke="${INK}" stroke-width="1.4"/>`;
  return s;
};
PR.crane = (x, y, k, st = {}, t = 0) => {
  const P = P2(x, y, k), sw = (st.swing ?? 0) + Math.sin(t * 1.3) * 0.4; let s = "";
  s += line([P(0, 0), P(0, 8)], INK, 2.5 * k * 0.9) + line([P(0, 0), P(0, 8)], M.ironColdS, 1.6 * k * 0.9);
  s += line([P(0, 2), P(-70 + 0, 2 + sw * 0.1)], INK, 2.6 * k * 0.5 + 2) + line([P(0, 2), P(-70, 2)], M.ironColdS, 1.4 * k * 0.5 + 1);   // the arm swings out to -x (screen: toward the fire)
  s += line([P(-70, 2), P(-4, -58 + 0)], M.ironColdS, 1.2 * k * 0.5 + 1, 0.9);   // the brace
  if (st.pot !== false) {
    const px_ = -58, pyc = 28; // chain from the arm to the pot, S-hook midway
    s += line([P(px_, 3), P(px_ + 0.6, 12), P(px_ - 0.4, 20)], INK, Math.max(1.6, 0.5 * k)) + `<path d="M${n(x + (px_ + 1) * k)},${n(y + 10 * k)} q${n(2.2 * k)},${n(2 * k)} ${n(0.2 * k)},${n(4 * k)} q${n(-2 * k)},${n(1.5 * k)} ${n(-0.4 * k)},${n(3 * k)}" fill="none" stroke="${M.ironFacet}" stroke-width="${n(Math.max(1.2, 0.5 * k))}"/>`;
    [-1, 1].forEach((sg) => { s += line([P(px_ + sg * 8, pyc + 14), P(px_ + sg * 10.5, pyc + 21)], M.potIron, Math.max(2, 1.2 * k)); }); s += line([P(px_, pyc + 14), P(px_, pyc + 22)], M.potIron, Math.max(2, 1.2 * k));
    s += shape(ell(x + px_ * k, y + (pyc + 6) * k, 14 * k, 11 * k, 85, 18, 0.015), M.potIron, M.hearthS, INK, 85, { raw: true, smooth: true, ink: inkW(3.5, k), np: 1, pa: 0.4 });
    s += shape(ell(x + px_ * k, y + (pyc - 4) * k, 13 * k, 2.4 * k, 86, 14, 0.01), M.moonS, M.potIron, INK, 86, { raw: true, smooth: true, ink: inkW(2.5, k), np: 0 });
    s += line([P(px_ - 13.5, pyc - 3), P(px_ - 8, pyc - 14), P(px_ + 8, pyc - 14), P(px_ + 13.5, pyc - 3)], INK, Math.max(1.3, 0.5 * k));
  }
  return s;
};
PR.crock = (x, y, k, st = {}) => {   // porridge crock: mouth 8.7, ears, scalloped belt
  const P = P2(x, y, k), pts = [P(-3.6, -9.2), P(-4.3, -9), P(-5, -6.4), P(-5.4, -3), P(-4.4, -0.4), P(0, 0.2), P(4.4, -0.4), P(5.4, -3), P(5, -6.4), P(4.3, -9), P(3.6, -9.2)];
  let s = "";
  [-1, 1].forEach((sg) => { s += `<path d="M${n(x + sg * 4.9 * k)},${n(y - 7 * k)} q${n(sg * 2.6 * k)},${n(-0.2 * k)} ${n(sg * 2.2 * k)},${n(2.2 * k)} q${n(-sg * 0.4 * k)},${n(1.8 * k)} ${n(-sg * 2 * k)},${n(1.5 * k)}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(2.5, 1.3 * k))}" stroke-linecap="round"/><path d="M${n(x + sg * 4.9 * k)},${n(y - 7 * k)} q${n(sg * 2.6 * k)},${n(-0.2 * k)} ${n(sg * 2.2 * k)},${n(2.2 * k)} q${n(-sg * 0.4 * k)},${n(1.8 * k)} ${n(-sg * 2 * k)},${n(1.5 * k)}" fill="none" stroke="${M.pot}" stroke-width="${n(Math.max(1.2, 0.8 * k))}" stroke-linecap="round"/>`; });
  let belt = ""; for (let i = -3; i <= 3; i++) belt += `<path d="M${n(x + (i * 1.4 - 0.7) * k)},${n(y - 4.6 * k)} a${n(0.7 * k)},${n(0.7 * k)} 0 0 0 ${n(1.4 * k)},0" fill="none" stroke="${M.porridge}" stroke-width="${n(Math.max(1, 0.4 * k))}"/>`;
  s += shape(pts, M.pot, M.woodS, INK, 91, { raw: true, smooth: true, ink: inkW(3.5, k), np: 2, in: belt });
  s += shape(ell(x, y - 9.2 * k, 3.7 * k, 0.9 * k, 92, 12, 0.02), M.porridge, M.shellS, INK, 92, { raw: true, smooth: true, ink: inkW(2.5, k), np: 0 });
  return s;
};
PR.jug = (x, y, k, st = {}) => {   // 10 x 8, tipped with a flat cream spill, or upright
  const P = P2(x, y, k); let s = "";
  if (st.tipped) {   // ref 3: the jug lies on its side, round body ~15.6 x 11.5 u (150 x 110 px at k 9.6), a neck, an open mouth to the left, leaf pattern, cream spilling out
    if (st.spill !== false) s += shape([P(-9.6, -1.4), P(-14, 0.2), P(-20, 0.1), P(-22, 1.4), P(-15, 2.4), P(-6, 2.2), P(2, 1.6), P(1, 0.2), P(-5, -0.2)], M.porridge, M.shellS, INK, 93, { raw: true, smooth: true, ink: inkW(2, k), np: 0, alpha: 0.95 });
    const body = ell(x + 3.4 * k, y - 5.8 * k, 7.8 * k, 5.8 * k, 94, 20, 0.015), neck = [P(-2.6, -10.2), P(-6, -9.4), P(-9.4, -8.6), P(-10.2, -4.6), P(-6.2, -2.8), P(-2.6, -1.6)];
    const leaf = (cx, cy, a2, sd) => `<path d="${smooth(ell(x + cx * k, y + cy * k, 1.3 * k, 2.9 * k, sd, 10, 0.02, a2), 0.5)}" fill="${M.plateB}" opacity=".9"/>`;
    s += shape(neck, M.jug, M.plateB, INK, 95, { raw: true, smooth: true, ink: inkW(3.2, k), np: 0 });
    s += shape(body, M.jug, M.plateB, INK, 94, { raw: true, smooth: true, ink: inkW(3.5, k), np: 1, pa: 0.3, in: leaf(1.4, -6.2, 0.5, 1) + leaf(5, -4.4, -0.4, 2) + leaf(4.6, -8.2, 0.9, 3) + leaf(8.2, -6.6, 0.1, 4) });
    s += shape(ell(x - 10.1 * k, y - 6.4 * k, 1.5 * k, 2.4 * k, 96, 12, 0.02), M.hearthS, null, INK, 96, { raw: true, smooth: true, ink: inkW(2.5, k), np: 0 });   // the open mouth
    s += shape([P(-10.4, -5.6), P(-12.5, -3), P(-11, -1), P(-9, -2.6)], M.porridge, M.shellS, INK, 97, { raw: true, smooth: true, ink: inkW(2, k), np: 0 });   // cream out of the mouth
  } else {
    const pts = [P(-2.4, -8.2), P(-4.3, -6.6), P(-4.8, -2.4), P(-3.4, 0), P(3.4, 0), P(4.8, -2.4), P(4.3, -6.6), P(2.4, -8.2)];
    s += shape(pts, M.jug, M.plateB, INK, 94, { raw: true, smooth: true, ink: inkW(3.5, k), np: 1, pa: 0.3 }) + `<path d="${D([P(-4.7, -4.6), P(4.7, -4.6), P(4.8, -3), P(-4.8, -3)])}" fill="${M.plateB}" opacity=".85"/>`;
    s += `<path d="M${n(x + 4.4 * k)},${n(y - 7 * k)} q${n(3.4 * k)},${n(0.6 * k)} ${n(3 * k)},${n(3.4 * k)} q${n(-0.4 * k)},${n(1.6 * k)} ${n(-3.4 * k)},${n(1.6 * k)}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(2.4, 1.3 * k))}" stroke-linecap="round"/><path d="M${n(x + 4.4 * k)},${n(y - 7 * k)} q${n(3.4 * k)},${n(0.6 * k)} ${n(3 * k)},${n(3.4 * k)} q${n(-0.4 * k)},${n(1.6 * k)} ${n(-3.4 * k)},${n(1.6 * k)}" fill="none" stroke="${M.jug}" stroke-width="${n(Math.max(1.1, 0.7 * k))}" stroke-linecap="round"/>`;
  }
  return s;
};
PR.chair = (x, y, k, st = {}) => {   // súgán chair, front elevation: two uprights, rush back of 6 twisted rows, rush seat, legs
  const P = P2(x, y, k); let s = "";
  [-1, 1].forEach((sg) => { s += shape([P(sg * 10.5, -85), P(sg * 12.6, -85), P(sg * 12.6, 0), P(sg * 10.8, 0)], M.wood, M.woodS, INK, 101, { raw: true, ink: inkW(3.5, k), np: 0 }); });
  for (let i = 0; i < 6; i++) { const yy = -83 + i * 5.2; s += shape([P(-10.5, yy), P(10.5, yy), P(10.5, yy + 4.6), P(-10.5, yy + 4.6)], M.rush, M.wood, INK, 102 + i, { raw: true, ink: inkW(2.6, k), np: 0, in: Array.from({ length: 7 }, (_, j) => `<path d="M${n(x + (-9.5 + j * 3.2) * k)},${n(y + (yy + 0.5) * k)} l${n(1.4 * k)},${n(3.6 * k)}" stroke="${M.woodS}" stroke-width="${n(Math.max(0.8, 0.3 * k))}" opacity=".7"/>`).join("") }); }
  s += shape([P(-13, -42), P(13, -42), P(15, -37), P(-15, -37)], M.rush, M.wood, INK, 110, { raw: true, ink: inkW(3.5, k), np: 1 });
  [-1, 1].forEach((sg) => { s += shape([P(sg * 11.5, -37), P(sg * 13.8, -37), P(sg * 13.8, 0), P(sg * 11.7, 0)], M.wood, M.woodS, INK, 111, { raw: true, ink: inkW(3, k), np: 0 }); });
  s += line([P(-12, -18), P(12, -18)], M.woodS, Math.max(2, 1.2 * k));
  return s;
};
PR.horseshoe = (x, y, k) => { const P = P2(x, y, k); let s = `<path d="M${n(x - 5.4 * k)},${n(y - 0.4 * k)} q${n(0.2 * k)},${n(11.4 * k)} ${n(5.4 * k)},${n(11.4 * k)} q${n(5.2 * k)},${n(0)} ${n(5.4 * k)},${n(-11.4 * k)}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(3.5, 2.7 * k))}" stroke-linecap="round"/><path d="M${n(x - 5.4 * k)},${n(y - 0.4 * k)} q${n(0.2 * k)},${n(11.4 * k)} ${n(5.4 * k)},${n(11.4 * k)} q${n(5.2 * k)},${n(0)} ${n(5.4 * k)},${n(-11.4 * k)}" fill="none" stroke="${M.ironCold}" stroke-width="${n(Math.max(2, 1.9 * k))}" stroke-linecap="round"/>`; for (const [a, b] of [[-5, 3], [-3.7, 8], [3.7, 8], [5, 3]]) s += `<circle cx="${n(x + a * k)}" cy="${n(y + b * k)}" r="${n(Math.max(0.9, 0.35 * k))}" fill="${INK}"/>`; return s; };
PR.rushcross = (x, y, k) => { let s = ""; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), sn = Math.sin(a); s += `<path d="M${n(x + c * 1.4 * k)},${n(y + sn * 1.4 * k)} L${n(x + c * 7 * k)},${n(y + sn * 7 * k)}" stroke="${INK}" stroke-width="${n(Math.max(2.4, 1.6 * k))}" stroke-linecap="round"/><path d="M${n(x + c * 1.4 * k)},${n(y + sn * 1.4 * k)} L${n(x + c * 7 * k)},${n(y + sn * 7 * k)}" stroke="${M.rush}" stroke-width="${n(Math.max(1.4, 1.0 * k))}" stroke-linecap="round"/>`; } return s + `<rect x="${n(x - 1.6 * k)}" y="${n(y - 1.6 * k)}" width="${n(3.2 * k)}" height="${n(3.2 * k)}" fill="${M.rush}" stroke="${INK}" stroke-width="1.4" transform="rotate(45 ${n(x)} ${n(y)})"/>`; };
PR.basket = (x, y, k) => {   // mending basket: wicker bowl, half-darned baby sock (linen) hanging, red thread
  const P = P2(x, y, k); let s = "";
  s += shape([P(-11, -9), P(11, -9), P(9, 0), P(-9, 0)], M.wicker, M.wickerS, INK, 121, { raw: true, ink: inkW(3.5, k), np: 1, in: Array.from({ length: 7 }, (_, i) => `<path d="M${n(x + (-9 + i * 3) * k)},${n(y - 9 * k)} l${n(1.2 * k)},${n(9 * k)}" stroke="${M.wickerS}" stroke-width="${n(Math.max(0.8, 0.3 * k))}" opacity=".7"/>`).join("") });
  s += shape([P(-5, -9.5), P(-0.5, -9.5), P(0.5, -3), P(-0.4, 3.4), P(-4, 3.4), P(-4.8, -3)], M.linen, M.linenS, INK, 122, { raw: true, ink: inkW(2.6, k), np: 0 });
  s += line([P(-2.4, 2), P(1.6, -1), P(3.4, 5), P(7, 4)], M.thread, Math.max(1.4, 0.4 * k));
  s += shape(ell(x + 7 * k, y - 9 * k, 3 * k, 2.4 * k, 123, 10, 0.05), M.thread, M.patchRed, INK, 124, { raw: true, smooth: true, ink: inkW(2, k), np: 0 });
  return s;
};
export const prop = (kind, x, y, k, st = {}, t = 0) => { if (!PR[kind]) throw new Error(`CS.prop: unknown kind ${kind}`); return PR[kind](x, y, k, st, t); };
export const PROPS = Object.keys(PR);

// ====================================================================== THE ROOM
// plan planes: (u, v) -> [x, y, h]
const PLN = { front: (u, v) => [u, 0, v], back: (u, v) => [u, 420, v], gable: (u, v) => [0, u, v], part: (u, v) => [600, u, v], end: (u, v) => [860, u, v], floor: (u, v) => [u, v, 0], sideF: (u, v) => [u, 0, v] };
const VIEWS = {
  cradleNight: { C: [232, 215, 66], T: [150, 120, 54], F: 1250, cx: 560, cy: 1080, light: "NF", cradleK: 1 },
  chairWide: { C: [430, 330, 100], T: [40, 130, 70], F: 760, cx: 540, cy: 1000, light: "NF" },
  latch: { C: [232, 100, 126], T: [232, 0, 128], F: 1500, cx: 540, cy: 960, light: "EM" },
  dogCorner: { C: [190, 345, 60], T: [400, 235, 45], F: 520, cx: 540, cy: 1000, light: "FH" },
  bedroom: { C: [830, 175, 100], T: [600, 150, 82], F: 620, cx: 540, cy: 1000, light: "MK", room: "bedroom" },
  kitchenSlit: { C: [625, 135, 95], T: [100, 330, 78], F: 800, cx: 540, cy: 1000, light: "MK", slit: true },
  morning: { C: [230, 300, 105], T: [112, 100, 64], F: 760, cx: 560, cy: 1010, light: "MO" },
  hearthIron: { C: [240, 262, 60], T: [20, 240, 78], F: 820, cx: 540, cy: 1020, light: "IR" },
  hearthCradle: { C: [92, 262, 70], T: [170, 120, 44], F: 1000, cx: 540, cy: 1000, light: "IR", threat: 0.7 },
  flue: { flat: true, light: "IR", threat: 0.8 },
};
export const VIEW_NAMES = Object.keys(VIEWS);
function view3d(name, t = 0, opts = {}) {
  const V = VIEWS[name]; if (!V) throw new Error(`CS.view: unknown view ${name}`);
  const light = opts.light ?? V.light, thr = opts.threat ?? V.threat ?? LK.STATE[light] ?? 0;
  LK.mood(thr);
  if (V.flat) return flue(t, opts, light, thr);
  const cam = camera(V), seed = opts.seed ?? 1, items = [], at = {}, avoid = opts.avoid ?? [];
  const pj = (x, y, h) => cam.project([x, y, h]), kAt = (x, y, h) => pj(x, y, h).s, zOf = (x, y, h) => cam.depth([x, y, h]);
  const isDay = light === "MO" || light === "WW" || light === "DS", bedroom = V.room === "bedroom";
  const xMax = bedroom ? 860 : 600, fire = opts.fire ?? ({ NF: 1, EM: lerp(0.6, 0.35, opts.ember ?? 0), MO: 0.8, IR: 0.15, FH: 0.45, MK: 0.4 }[light] ?? 0.6);
  // ---- painting helpers bound to this camera
  const Q3 = (P, pts) => cam.poly(pts.map(([u, v]) => P(u, v)));
  const face = (P, pts, fill, o = {}) => { const q = Q3(P, pts); if (q.length < 3) return ""; return shape(q, fill, o.tone, INK, o.seed ?? 1, { raw: true, ink: o.ink ?? 0, np: o.np ?? 0, pa: o.pa ?? 0.4, in: o.in, alpha: o.alpha }); };
  const rectUV = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const polyline = (P, pts, col, wu, a = 1) => { const q = pts.map(([u, v]) => cam.project(P(u, v))).filter((p) => p.z > 8); if (q.length < 2) return ""; const w = wu * q[0].s; return line(q.map((p) => [p.x, p.y]), col, Math.max(0.8, w), a); };
  const lime = (P, u0, u1, v0, v1, count, sd, cols, len = 40, wu = 2.5, a = 0.4) => { let s = ""; for (let i = 0; i < count; i++) { const u = lerp(u0, u1, hash(sd + i * 3)), v = lerp(v0, v1, hash(sd + i * 3 + 1)), L = len * (0.4 + hash(sd + i * 3 + 2)), a0 = cam.project(P(u, v)), a1 = cam.project(P(u + L, v + jit(sd + i * 7, 4))); if (a0.z < 8 || a1.z < 8) continue; s += `<path d="M${n(a0.x)},${n(a0.y)} L${n(a1.x)},${n(a1.y)}" stroke="${cols[i % cols.length]}" stroke-width="${n(Math.max(1, wu * a0.s * (0.5 + hash(sd + i * 5))))}" stroke-linecap="round" opacity="${n(a * (0.6 + 0.6 * hash(sd + i * 11)))}"/>`; } return s; };
  const crack = (P, u, v, len, sd, k0 = 1) => { const pts = [[u, v]]; let cu = u, cv = v; for (let i = 0; i < 7; i++) { cu += jit(sd + i * 3, 9) * k0; cv -= (len / 7) * (0.7 + hash(sd + i)); pts.push([cu, cv]); } return polyline(P, pts, INK, 0.7, 0.7) + polyline(P, pts.map(([a, b]) => [a + 0.9, b]), M.wallHi, 0.5, 0.35); };
  const blocks = (P, u0, u1, v0, v1, rowH, sd, fill, tone, ink = 3) => { let s = "", r = 0; for (let v = v0; v < v1 - 1; v += rowH, r++) { let u = u0 + jit(sd + r, 6) - 4; const vv1 = Math.min(v1, v + rowH); while (u < u1) { const w = 18 + hash(sd + r * 31 + u) * 28, uu1 = Math.min(u1, u + w), uu0 = Math.max(u0, u); if (uu1 - uu0 > 3) { const q = Q3(P, rectUV(uu0 + 0.8, uu1 - 0.8, v + 0.7, vv1 - 0.7)); if (q.length > 2) s += `<path d="${D(cut(q, sd + r * 7 + u, 1.4, 50))}" fill="${hash(sd + r * 13 + u) < 0.3 ? tone : fill}" stroke="${INK}" stroke-width="${n(Math.max(1, ink * clamp(cam.project(P(uu0, v)).s / 3, 0.5, 1)))}" stroke-linejoin="round" stroke-opacity=".6"/>`; } u += w; } } return s; };
  const box = (x0, x1, y0, y1, h0, h1, col, o = {}) => {
    const C = V.C, faces = [["top", [[x0, y0, h1], [x1, y0, h1], [x1, y1, h1], [x0, y1, h1]], [0, 0, 1]], ["fy0", [[x0, y0, h0], [x1, y0, h0], [x1, y0, h1], [x0, y0, h1]], [0, -1, 0]], ["fy1", [[x0, y1, h0], [x1, y1, h0], [x1, y1, h1], [x0, y1, h1]], [0, 1, 0]], ["fx0", [[x0, y0, h0], [x0, y1, h0], [x0, y1, h1], [x0, y0, h1]], [-1, 0, 0]], ["fx1", [[x1, y0, h0], [x1, y1, h0], [x1, y1, h1], [x1, y0, h1]], [1, 0, 0]]];
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ch = (h0 + h1) / 2; let s = "";
    faces.filter(([, , nn]) => nn[0] * (C[0] - (cx + nn[0] * (x1 - x0) / 2)) + nn[1] * (C[1] - (cy + nn[1] * (y1 - y0) / 2)) + nn[2] * (C[2] - (ch + nn[2] * (h1 - h0) / 2)) > 0)
      .sort((a, b) => zOf(...b[1][0]) - zOf(...a[1][0])).forEach(([nm, pts, nn]) => { const q = cam.poly(pts); if (q.length < 3) return; const fill = nm === "top" ? (o.top ?? col) : nn[0] ? (o.side ?? col) : col; s += shape(q, fill, o.tone, INK, (o.seed ?? 1) + nm.length, { raw: true, ink: o.ink ?? inkW(3, cam.project([cx, cy, ch]).s), np: o.np ?? 1, pa: 0.45, in: o.in?.(nm) }); });
    return s;
  };
  const add = (z, svg) => items.push({ z, svg });
  const fx = (x, y, h = 0) => { const p = pj(x, y, h); return { x: p.x, y: p.y, k: p.s }; };
  // ---------------------------------------------------------------- FLOOR: flagstones in courses, slabs 40-70 u, warm tone near the hearth
  { let s = "", r = 0; const yEnd = 420, x1 = xMax; const base = face(PLN.floor, rectUV(0, x1, 0, yEnd), M.floor, { seed: 3 });
    s += base; for (let y = 0; y < yEnd - 1; y += 46 + hash(seed + r) * 8, r++) { let x = jit(seed + r * 5, 12) - 10; const yy1 = Math.min(yEnd, y + 50); while (x < x1) { const w = 44 + hash(seed + r * 17 + x) * 30, xa = Math.max(0, x), xb = Math.min(x1, x + w); if (xb - xa > 4) { const q = Q3(PLN.floor, [[xa + 1, y + 1], [xb - 1, y + 1.6 + jit(x + r, 1.5)], [xb - 1.4, yy1 - 1], [xa + 1.4, yy1 - 1.4]]); if (q.length > 2) s += `<path d="${D(q)}" fill="${hash(seed + x * 3 + r * 7) < 0.4 ? M.floorS : M.floor}" opacity="${n(0.55 + 0.45 * hash(x + r))}" stroke="${INK}" stroke-width="${n(Math.max(1, 2.4 * clamp(kAt(xa, y, 0) / 4, 0.4, 1)))}" stroke-opacity=".55" stroke-linejoin="round"/>`; } x += w; } }
    s += lime(PLN.floor, 0, x1, 0, yEnd, 90, seed + 50, [M.wallHi, M.floorS, M.wall], 30, 2.2, 0.16);
    add(1e5, s); }
  // hearth rug (ref 2) in front of the fire, before the chair
  { const P = PLN.floor, q = Q3(P, [[96, 205], [190, 190], [198, 262], [92, 280]]); if (q.length > 2) { let pat = ""; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const c = cam.poly([P(104 + i * 18, 214 + j * 15 + i * 2), P(110 + i * 18, 214 + j * 15 + i * 2 - 5), P(116 + i * 18, 214 + j * 15 + i * 2), P(110 + i * 18, 214 + j * 15 + i * 2 + 5)].map(([x, y]) => [x, y, 0])); pat += `<path d="${D(c)}" fill="${(i + j) % 2 ? M.dadoScallop : M.dadoStrip}" opacity=".85"/>`; } add(9.9e4, shape(q, M.rug, M.rugS, INK, 211, { raw: true, ink: 3, np: 3, pa: 0.5, in: pat })); } }
  // ---------------------------------------------------------------- ROOF: thatch on bare rafters (two slopes) + gable end triangles
  { const slopes = [(u, w) => [u, 210 * w, 210 + 190 * w], (u, w) => [u, 420 - 210 * w, 210 + 190 * w]]; let s = "";
    slopes.forEach((P, si) => { const pts = [[0, 0], [xMax, 0], [xMax, 1], [0, 1]], q = cam.poly(pts.map(([u, w]) => P(u, w))); if (q.length < 3) return;
      let st = ""; for (let i = 0; i < 520; i++) { const u = hash(seed + si * 99 + i * 3) * xMax, w0 = hash(seed + si * 99 + i * 3 + 1), L = 0.16 + 0.2 * hash(seed + i), a0 = cam.project(P(u, w0)), a1 = cam.project(P(u + jit(i, 3), Math.min(1, w0 + L))); if (a0.z < 8 || a1.z < 8) continue; st += `<path d="M${n(a0.x)},${n(a0.y)} L${n(a1.x)},${n(a1.y)}" stroke="${[M.thatch, M.thatchS, M.straw, M.thatch, M.thatchTip][i % 5]}" stroke-width="${n(Math.max(1.4, 1.5 * a0.s))}" stroke-linecap="round" opacity="${n(0.5 + 0.4 * hash(i + 4))}"/>`; }
      for (let x = 20; x < xMax; x += 78) { const a = cam.poly([P(x - 4, 0), P(x + 4, 0), P(x + 4, 1), P(x - 4, 1)]); if (a.length > 2) st += `<path d="${D(a)}" fill="${M.wood}" stroke="${INK}" stroke-width="2.4" stroke-opacity=".8"/>`; }
      for (const w of [0.3, 0.62, 0.9]) { const a = cam.poly([P(0, w - 0.025), P(xMax, w - 0.025), P(xMax, w + 0.025), P(0, w + 0.025)]); if (a.length > 2) st += `<path d="${D(a)}" fill="${M.wood}" opacity=".85" stroke="${INK}" stroke-width="2" stroke-opacity=".7"/>`; for (let x = 10; x < xMax; x += 34) { const a0 = cam.project(P(x, w - 0.05)), a1 = cam.project(P(x + 3, w + 0.05)); if (a0.z > 8) st += `<path d="M${n(a0.x)},${n(a0.y)} L${n(a1.x)},${n(a1.y)}" stroke="${M.straw}" stroke-width="${n(Math.max(1.6, 1.4 * a0.s))}" stroke-linecap="round"/>`; } }
      s += shape(q, M.thatch, M.thatchS, INK, 300 + si, { raw: true, ink: 0, np: 3, pa: 0.5, in: st }); });
    // gable triangles above the walls: stone gable (hearth), plank partition / end wall
    const tri = (P, y0, y1, fill, sd) => face(P, [[y0, 210], [y1, 210], [(y0 + y1) / 2, 400]], fill, { tone: M.wallS, np: 2, seed: sd });
    s += tri(PLN.gable, 0, 420, M.wall, 310) + tri(bedroom ? PLN.end : PLN.part, 0, 420, bedroom ? M.doorS : M.doorS, 311);
    add(9.8e4, s); }
  // ---------------------------------------------------------------- WALLS: limewash, dado band, cracks, windows
  const dado = (P, u0, u1, v0, v1, sd) => { let s = face(P, rectUV(u0, u1, v0, v1), M.dadoBand, { seed: sd });
    s += face(P, rectUV(u0, u1, v1 - 2.2, v1), M.dadoStrip, { seed: sd }) + face(P, rectUV(u0, u1, v0, v0 + 2.2), M.dadoStrip, { seed: sd });
    for (let u = u0 + 7; u < u1 - 6; u += 14) { const arc = (r, c, a0 = 0) => { const pts = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; pts.push([u + Math.cos(a) * r, v1 - 2.2 - Math.sin(a) * r * 0.9]); } return pts; };
      s += face(P, arc(6.4), M.dadoScallop, { seed: sd }) + face(P, arc(4.4), M.dadoStrip, { seed: sd }) + face(P, arc(2.9), M.dadoGround, { seed: sd });
      s += face(P, [[u - 1.5, v0 + 3], [u + 1.5, v0 + 3], [u + 1.2, v0 + 8], [u, v0 + 10.5], [u - 1.2, v0 + 8]], M.dadoDrop, { seed: sd }); }
    return s; };
  const wallBase = (P, u0, u1, sd, vTop = 210) => {
    let s = face(P, rectUV(u0, u1, 0, vTop), M.wall, { seed: sd, tone: M.wallS, np: 4, pa: 0.5, in: lime(P, u0, u1, 90, vTop, 90, sd, [M.wallHi, M.wallS, M.wall], 50, 3, 0.18) });
    s += face(P, rectUV(u0, u1, 0, 78), M.wallHi, { seed: sd, tone: M.wallS, np: 3, pa: 0.4, in: lime(P, u0, u1, 0, 78, 50, sd + 5, [M.wallS, M.wall], 40, 3, 0.2) });
    s += dado(P, u0, u1, 78, 96, sd);
    if (!bedroom || P !== PLN.front) { s += crack(P, lerp(u0, u1, 0.62), vTop - 5, 90, sd + 3) + crack(P, lerp(u0, u1, 0.2), 168, 70, sd + 9, 0.8); }
    return s; };
  // front wall y = 0 (kitchen + bedroom side), rath side. W1 x190-250, W2 x470-520, half door x330-410
  { const P = PLN.front; let s = wallBase(P, 0, xMax, 400);
    // St Brigid's rush cross over the half door, horseshoe on the lintel, nail holes on W1 (nobody guards it)
    const sky = (x0, x1, h0, h1, mo) => { const o = (u, v) => [u, -60, v], day = isDay, c0 = day ? M.skyDawn0 : M.skyNight; let g = face(o, rectUV(x0, x1, h0, h1), c0, { seed: 5, in: day ? "" : "" });
      if (day) { g += face(o, rectUV(x0, x1, h0, lerp(h0, h1, 0.5)), M.skyDawn1, { alpha: 0.35 }); g += face(o, rectUV(x0, x1, h0, lerp(h0, h1, 0.22)), M.skyDawn2, { alpha: 0.5 }); }
      else { for (let i = 0; i < 3; i++) g += polyline(o, [[x0 + 2 + i * 3, h0 + 8 + i * 11], [x0 + 10 + i * 5, h0 + 8.5 + i * 11]], M.moonS, 0.6, 0.35); const mc = cam.project(o(x1 - 8, h1 - 8)); if (mc.z > 8) g += shape(ell(mc.x, mc.y, 5.6 * mc.s, 5.6 * mc.s, 33, 20, 0.01), M.moon, M.moonS, INK, 33, { raw: true, smooth: true, ink: 2, np: 0, in: `<path d="${smooth(ell(mc.x - 1.4 * mc.s, mc.y + 1.2 * mc.s, 1.4 * mc.s, 1.2 * mc.s, 4, 8, 0.1))}" fill="${M.moonS}" opacity=".55"/><path d="${smooth(ell(mc.x + 2.3 * mc.s, mc.y - 1.8 * mc.s, 1.1 * mc.s, 1.1 * mc.s, 5, 8, 0.1))}" fill="${M.moonS}" opacity=".5"/>` }); }
      return g; };
    const windowAt = (x0, x1, sd, withCasement, latchLift) => { const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2, ow = hw * 0.5, o0 = cx - ow, o1 = cx + ow, g = [];
      let w = sky(o0, o1, 105, 165);
      const rv = (pts, fill) => cam.poly(pts), side = (a, b, c, d, fill) => { const q = cam.poly([a, b, c, d]); return q.length > 2 ? shape(q, fill, null, INK, sd, { raw: true, ink: 2.4, np: 0 }) : ""; };
      w += side([x0, 0, 100], [x0, 0, 170], [o0, -60, 165], [o0, -60, 105], M.reveal);
      w += side([x0, 0, 170], [x1, 0, 170], [o1, -60, 165], [o0, -60, 165], M.reveal);
      w += side([x1, 0, 170], [x1, 0, 100], [o1, -60, 105], [o1, -60, 165], M.revealS);
      w += side([x0, 0, 100], [x1, 0, 100], [o1, -60, 105], [o0, -60, 105], M.sill);
      // frost along the sill + on the casement, ferns on the wall beside it
      const fs = (u0, u1, y0, y1, a) => face((u, v) => [u, v, 100.4], rectUV(u0, u1, y0, y1), M.frost, { alpha: a });
      w += fs(o0 - 4, o1 + 4, -58, -4, 0.55) + fs(x0, x1, -4, 0, 0.9);
      for (let i = 0; i < 26; i++) w += polyline((u, v) => [u, v, 100.6], [[lerp(x0, x1, hash(sd + i)), -2 - hash(sd + i + 7) * 4], [lerp(x0, x1, hash(sd + i)) + 1.5, -1]], M.frost, 0.7, 0.9);
      const fern = (u, vb, lean, len, sd2) => { let s2 = ""; const stem = []; for (let i = 0; i <= 8; i++) stem.push([u + lean * (i / 8) * (i / 8) * len, vb + len * i / 8]); s2 += polyline(PLN.front, stem, M.fern, 0.55, 1); for (let i = 1; i <= 8; i++) { const [su, sv] = stem[i], ll = (len * 0.2) * (1 - i / 10); s2 += polyline(PLN.front, [[su, sv], [su - ll, sv + ll * 0.7]], M.fern, 0.4, 0.95) + polyline(PLN.front, [[su, sv], [su + ll, sv + ll * 0.7]], M.fern, 0.4, 0.95) + polyline(PLN.front, [[su - ll, sv + ll * 0.7], [su - ll, sv + ll * 0.7 + 0.1]], M.frost, 0.7, 0.9); } return s2; };
      w += fern(x0 - 8, 100, -0.3, 34, sd) + fern(x0 - 14, 100, -0.5, 22, sd + 1) + fern(x1 + 8, 100, 0.25, 36, sd + 2) + fern(x1 + 15, 100, 0.45, 26, sd + 3) + fern(x1 + 21, 100, 0.5, 15, sd + 4);
      if (withCasement) { const y = -30, f = 0.5, ia = o0 + (x0 - o0) * f * 0, c0 = lerp(o0, x0, 0.4), c1 = lerp(o1, x1, 0.4), h0 = 103, h1 = 167, P = (u, v) => [u, y, v], bw = 2.2;
        for (const r of [[c0, c0 + bw * 1.6, h0, h1], [c1 - bw * 1.6, c1, h0, h1], [c0, c1, h0, h0 + bw * 1.4], [c0, c1, h1 - bw * 1.4, h1], [(c0 + c1) / 2 - bw / 2, (c0 + c1) / 2 + bw / 2, h0, h1], [c0, c1, (h0 + h1) / 2 - bw / 2, (h0 + h1) / 2 + bw / 2]]) w += face(P, rectUV(...r), M.sill, { ink: 1.8, seed: sd + 9 });
        const lp = cam.project([c1 - bw * 0.8, y, 135]); if (lp.z > 8) w += PR.latch(lp.x, lp.y, lp.s, { lift: latchLift ?? 0, flip: true }); }
      return w; };
    s += windowAt(190, 250, 400, true, opts.latch ?? 0) + windowAt(470, 520, 410, true, 0);
    // half door x330-410: two leaves, 80x185, split at 100; planks, strap hinges at the hearth side, latch, horseshoe + rush cross on the lintel
    { const door = (v0, v1, sd) => face(P, rectUV(330, 410, v0, v1), M.door, { seed: sd, tone: M.doorS, np: 3, ink: 2.4 });
      s += face(P, rectUV(322, 418, 0, 193), M.wall, { seed: 3, ink: 2.4 }) + face(P, rectUV(326, 414, 0, 189), M.doorS, { ink: 2.4 });
      s += door(0, 99, 420) + door(101, 185, 421);
      for (const [v0, v1] of [[0, 99], [101, 185]]) for (let u = 346; u < 410; u += 16) s += polyline(P, [[u, v0 + 2], [u, v1 - 2]], INK, 0.55, 0.65) + polyline(P, [[u + 0.9, v0 + 3], [u + 0.9, v1 - 3]], M.doorS, 0.5, 0.6);
      for (const v of [20, 80, 120, 168]) { s += face(P, rectUV(330, 372, v - 3, v + 3), M.doorS, { ink: 2 }); const nl = cam.project(P(334, v)); s += `<circle cx="${n(nl.x)}" cy="${n(nl.y)}" r="${n(Math.max(1.5, nl.s * 0.9))}" fill="${M.doorRing}" stroke="${INK}" stroke-width="1.2"/>`; }
      const lh = cam.project(P(398, 100)); s += `<circle cx="${n(lh.x)}" cy="${n(lh.y)}" r="${n(Math.max(2.4, lh.s * 2.6))}" fill="none" stroke="${M.doorRing}" stroke-width="${n(Math.max(2, lh.s * 1.1))}"/>`;
      const hs = cam.project(P(370, 200)); if (hs.z > 8) s += PR.horseshoe(hs.x, hs.y - hs.s * 1, hs.s) + PR.rushcross((cam.project(P(392, 203))).x, cam.project(P(392, 203)).y, hs.s * 0.9);
      at.step = fx(370, -14, 0); }
    // dresser-free side: nail holes of the old shutter on W1 (a row of dots left of the reveal)
    for (let i = 0; i < 5; i++) { const q = cam.project(P(176, 108 + i * 12)); if (q.z > 8) s += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(1, 0.6 * q.s))}" fill="${INK}" opacity=".7"/>`; }
    add(1e4, s); at.w1 = fx(220, 0, 135); at.latch = fx(244, -30, 135); at.w2 = fx(495, 0, 135); }
  // gable wall x = 0 (u = y): chimney breast of stone, opening y150-270 h90, hobs 45, mantel 150, the fire
  { const P = PLN.gable; let s = wallBase(P, 0, 420, 500);
    s += face(P, rectUV(84, 336, 0, 210), M.hearth, { seed: 501, tone: M.hearthS, np: 3, pa: 0.35, ink: 2.6 });
    s += blocks(P, 84, 336, 96, 210, 15, 510, M.hearth, M.hearthS, 3) + blocks(P, 84, 150, 0, 96, 15, 515, M.hearth, M.hearthS, 3) + blocks(P, 270, 336, 0, 96, 15, 520, M.hearth, M.hearthS, 3);
    // opening (recess): back wall at x = -45, sides, soot, then fire
    const R = (u, v) => [-45, u, v];
    s += face(R, rectUV(150, 270, 0, 92), M.hearthS, { seed: 530, ink: 3 });
    s += face((u, v) => [u, 150, v], [[0, 0], [-45, 0], [-45, 92], [0, 92]], M.hearthS, { ink: 2.4 }).replace(/<path d/, "<path d");
    s += face((u, v) => [u, 150, v], [[-45, 0], [0, 0], [0, 92], [-45, 92]], M.hearthS, { seed: 531, tone: INK, np: 2, pa: 0.4, ink: 2.4 });
    s += face((u, v) => [u, 270, v], [[-45, 0], [0, 0], [0, 92], [-45, 92]], M.hearthS, { seed: 532, tone: INK, np: 2, pa: 0.4, ink: 2.4 });
    s += face(R, rectUV(150, 270, 40, 92), INK, { alpha: 0.35 });
    for (let i = 0; i < 7; i++) s += polyline(R, [[156 + i * 17, 90 - hash(i) * 20], [158 + i * 17, 62 - hash(i + 3) * 24]], INK, 1.4, 0.35);   // soot tide-lines
    // lintel + mantel (top at 150): shelf box
    s += face(P, rectUV(138, 282, 92, 112), M.hearth, { seed: 540, ink: 2.6, tone: M.hearthS, np: 2 });
    add(1.0e4 - 0.4, s); }
  // the FIRE: turf logs on the hearthstone, coals, flames (function of t), crane + pot
  { const P = (u, v) => [-25, u, v]; let s = "";
    const cols = [M.turf, M.turfS, M.ember]; for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const u = 175 + r * 9 + i * (r === 0 ? 24 : 26) + jit(seed + i + r * 5, 4), v = 6 + r * 11, q = cam.poly([P(u, v), P(u + 25, v + 1), P(u + 24, v + 11), P(u + 1, v + 10)].map(([x, y, z]) => [x, y, z])); if (q.length > 2) s += shape(q, cols[(i + r) % 2], M.ember, INK, 600 + i + r * 5, { raw: true, ink: 2.4, np: 1, pa: 0.5 }); }
    const hc = cam.project([-25, 210, 30]); at.hearth = { x: hc.x, y: hc.y, k: hc.s };
    const kk = hc.s, fh = (62 * fire + 10) * kk; for (let i = 0; i < 6; i++) s += flame(hc.x + (i - 2.5) * 14 * kk * 0.55, hc.y - 6 * kk, fh * (0.55 + 0.5 * hash(seed + i * 3)) * (i === 0 || i === 5 ? 0.55 : 1), t + i * 0.37, 3 + i * 2, [M.fire, M.fireCore, M.fireSpill]);
    s += LK.dabs([hc.x - 36 * kk, hc.y - 6 * kk, hc.x + 36 * kk, hc.y + 12 * kk], 18, 77, [M.ember, M.fire], 6 * kk, 1.4 * kk, 0.8);
    if (light === "IR") for (let i = 0; i < 3; i++) s += `<path d="M${n(hc.x + (i - 1) * 24 * kk)},${n(hc.y - 14 * kk)} q${n(Math.sin(t * 1.7 + i) * 8 * kk)},${n(-12 * kk)} ${n(Math.cos(t * 1.3 + i) * 5 * kk)},${n(-26 * kk)} t${n(-5 * kk)},${n(-26 * kk)} t${n(5 * kk)},${n(-24 * kk)}" stroke="${M.steam}" stroke-width="${n(Math.max(2, 2.4 * kk))}" fill="none" stroke-linecap="round" opacity="${n(0.45 + 0.2 * Math.sin(t * 2 + i))}"/>`;
    for (let i = 0; i < 5; i++) { const ph = (t * 0.55 + hash(i * 7)) % 1, ex = hc.x + (hash(i * 3) - 0.5) * 50 * kk + Math.sin(t * 3 + i) * 5 * kk, ey = hc.y - (12 + ph * 90 * fire) * kk; if (fire > 0.12) s += `<circle cx="${n(ex)}" cy="${n(ey)}" r="${n(Math.max(1.2, 1.1 * kk * (1 - ph)))}" fill="${M.fireCore}" opacity="${n(0.9 * (1 - ph))}"/>`; }
    const cp = cam.project([-5, 272, 82]); s += PR.crane(cp.x, cp.y, cp.s * 0.9, { pot: true }, t);
    add(9.95e3, s); }
  // hobs 45 high (front y110-150, back y270-310), hearthstone to x80, mantel slab at 150
  add(1.0e4 - 2, box(0, 62, 110, 150, 0, 45, M.hearth, { tone: M.hearthS, seed: 41 }) + box(0, 62, 270, 310, 0, 45, M.hearth, { tone: M.hearthS, seed: 42 }) + box(0, 80, 150, 270, 0, 4, M.hearth, { tone: M.hearthS, seed: 43, np: 2 }) + box(0, 24, 96, 324, 146, 152, M.hearth, { tone: M.hearthS, seed: 44 }));
  at.hob1 = fx(30, 130, 45); at.hob2 = fx(30, 290, 45); at.mantel = fx(10, 210, 152);
  // back wall y = 420 (u = x): W3 x90-150, shelf over, dresser x260-380, dog corner
  { const P = PLN.back; let s = wallBase(P, 0, xMax, 700);
    // shutter W3: planks with the yellow band + dots under the sill, lace-trimmed shelf with the crock and the pink jug over it, rowan + straw bunch under the shelf
    const wp = (u, v) => [u, 419, v]; s += face(wp, rectUV(90, 150, 80, 150), M.door, { ink: 2.6, tone: M.doorS, np: 3, seed: 702 });
    for (let u = 100; u < 150; u += 10) s += polyline(wp, [[u, 82], [u, 148]], INK, 0.5, 0.6); s += face(wp, rectUV(88, 152, 112, 117), M.doorS, { ink: 1.6 }) + face(wp, rectUV(88, 152, 80, 83), M.sill, { ink: 2 });
    s += face(wp, rectUV(86, 154, 69, 80), M.shutterBand, { ink: 2.4 }); for (let u = 93; u < 150; u += 11) { const q = cam.project(wp(u, 74.5)); if (q.z > 8) s += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(1.6, 3.4 * q.s))}" fill="${M.shutterDot}" stroke="${INK}" stroke-width="1.2"/>`; }
    const sh = (u, v) => [u, 405, v]; s += box(70, 174, 405, 419, 160, 165, M.shelf, { seed: 703, ink: 2.6 });
    s += face(sh, [[70, 160], [174, 160], [174, 152], [166, 148], [158, 152], [150, 148], [142, 152], [134, 148], [126, 152], [118, 148], [110, 152], [102, 148], [94, 152], [86, 148], [78, 152], [70, 148]].map(([u, v]) => [u, v]), M.shelfLace, { ink: 1.6 });
    for (const u of [80, 164]) s += face(sh, [[u - 2, 160], [u + 2, 160], [u + 2, 128], [u - 2, 148]], M.shelfBr, { ink: 2 });
    { const q = cam.project([100, 400, 165]); if (q.z > 8) s += shape(ell(q.x, q.y - 9 * q.s, 9 * q.s, 9.5 * q.s, 70, 14, 0.02), M.crock, M.crockDot, INK, 71, { raw: true, smooth: true, ink: inkW(3.5, q.s), np: 1, in: `<circle cx="${n(q.x - 3 * q.s)}" cy="${n(q.y - 9 * q.s)}" r="${n(1.2 * q.s)}" fill="${M.crockDot}"/><circle cx="${n(q.x + 3 * q.s)}" cy="${n(q.y - 9 * q.s)}" r="${n(1.2 * q.s)}" fill="${M.crockDot}"/><circle cx="${n(q.x)}" cy="${n(q.y - 5 * q.s)}" r="${n(1.2 * q.s)}" fill="${M.crockDot}"/>` }); const q2 = cam.project([138, 400, 165]); if (q2.z > 8) s += shape(ell(q2.x, q2.y - 7 * q2.s, 6.4 * q2.s, 7.4 * q2.s, 72, 14, 0.02), M.jugPink, M.shelfBr, INK, 72, { raw: true, smooth: true, ink: inkW(3.5, q2.s), np: 1 }); }
    { const q = cam.project([164, 404, 146]); if (q.z > 8) { for (let i = 0; i < 9; i++) s += `<path d="M${n(q.x + jit(i, 3) * q.s)},${n(q.y)} l${n(jit(i + 9, 5) * q.s)},${n((16 + hash(i) * 8) * q.s)}" stroke="${M.straw}" stroke-width="${n(Math.max(1.2, 0.9 * q.s))}" stroke-linecap="round"/>`; for (let i = 0; i < 7; i++) s += `<circle cx="${n(q.x + (jit(i + 3, 5)) * q.s)}" cy="${n(q.y + (14 + hash(i + 5) * 12) * q.s)}" r="${n(Math.max(1.8, 1.8 * q.s))}" fill="${M.rowan}" stroke="${INK}" stroke-width="1.2"/>`; } }
    add(1e4 - 1, s); at.w3 = fx(120, 420, 110);
    // dresser x260-380, 120 wide x 200 high, front face at y=395
    { const F = (u, v) => [u, 395, v]; let d = box(260, 380, 395, 420, 0, 200, M.dresser, { seed: 710, ink: 2.8 });
      d += face(F, rectUV(262, 378, 0, 88), M.dresser, { ink: 2.6, tone: M.doorS, np: 2, seed: 711 }) + face(F, rectUV(262, 378, 96, 196), M.window, { ink: 2.4, seed: 712, tone: M.hearthS, np: 2, pa: 0.5 });
      for (const [a, b] of [[264, 318], [322, 376]]) { d += face(F, rectUV(a, b, 50, 85), M.dresser, { ink: 2, tone: M.doorS, np: 1 }) + face(F, rectUV(a, b, 6, 46), M.dresser, { ink: 2, tone: M.doorS, np: 1 }); const kn = cam.project(F((a + b) / 2, 66)); d += `<circle cx="${n(kn.x)}" cy="${n(kn.y)}" r="${n(Math.max(1.6, 1.5 * kn.s))}" fill="${M.shelf}" stroke="${INK}" stroke-width="1.2"/>`; }
      d += face(F, rectUV(260, 380, 86, 96), M.dresser, { ink: 2.6 }) + face(F, rectUV(260, 380, 139, 143), M.dresser, { ink: 2.2 });
      for (let u = 266; u < 380; u += 14) d += face(F, [[u, 200], [u + 14, 200], [u + 7, 192]], M.dresser, { ink: 1.6 });
      { const lp = cam.project(F(320, 143)), tp = cam.project(F(320, 98)), s0 = lp.s;   // plates 3 over 2, rows on the shelves
        for (let i = 0; i < 3; i++) d += PR.plate(cam.project(F(285 + i * 25, 156)).x, cam.project(F(285 + i * 25, 156)).y, s0, { seed: 20 + i });
        for (let i = 0; i < 2; i++) d += PR.plate(cam.project(F(297 + i * 25, 111)).x, cam.project(F(297 + i * 25, 111)).y, s0, { seed: 30 + i }); }
      d += `<path d="${D(Q3(F, [[354.6, 117], [356.4, 117], [356, 119], [355, 119]]))}" stroke="${M.ironFacet}" stroke-width="${n(Math.max(1.4, 0.5 * kAt(356, 395, 118)))}"/>`;   // the staples on the mended plate
      add(zOf(320, 395, 0), d); at.dresser = fx(320, 395, 0); }
    // dog corner x530-600, y340-420: a straw bed + the corner shadow
    { let d = ""; const P = PLN.floor; for (let i = 0; i < 70; i++) { const x = lerp(535, 596, hash(seed + i * 3)), y = lerp(352, 416, hash(seed + i * 3 + 1)), a0 = cam.project([x, y, 0.5]), a1 = cam.project([x + jit(i, 7), y + jit(i + 9, 4), 1.5]); if (a0.z > 8 && a1.z > 8) d += `<path d="M${n(a0.x)},${n(a0.y)} L${n(a1.x)},${n(a1.y)}" stroke="${[M.straw, M.thatchS, M.thatch][i % 3]}" stroke-width="${n(Math.max(1.4, 1.1 * a0.s))}" stroke-linecap="round" opacity=".9"/>`; }
      add(zOf(565, 385, 0) + 1, d); at.dog = fx(565, 385, 0); }
    add(1e3, ""); }
  // ---------------------------------------------------------------- partition / bedroom
  if (!bedroom) { const P = PLN.part; let s = face(P, rectUV(0, 420, 0, 210), M.doorS, { seed: 800, tone: M.door, np: 4, pa: 0.5 });
    for (let u = 0; u < 420; u += 22) s += polyline(P, [[u, 0], [u, 210]], INK, 0.7, 0.55) + polyline(P, [[u + 1.2, 4], [u + 1.2, 206]], M.door, 0.5, 0.35);
    s += face(P, rectUV(96, 184, 0, 189), M.door, { ink: 2.8, tone: M.doorS, np: 2, seed: 801 }); for (const v of [30, 120, 165]) s += face(P, rectUV(96, 184, v - 4, v + 4), M.door, { ink: 2.2 });
    { const q = cam.project(P(114, 100)); if (q.z > 8) s += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(2, 4 * q.s))}" fill="none" stroke="${M.doorRing}" stroke-width="${n(Math.max(1.8, 1.5 * q.s))}"/>`; }
    for (const [u, v] of [[100, 40], [180, 40], [100, 176], [180, 176]]) { const q = cam.project(P(u, v)); if (q.z > 8) s += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(1.4, 0.8 * q.s))}" fill="${M.doorRing}" stroke="${INK}" stroke-width="1"/>`; }
    // lace on a peg, hanging at the partition
    add(1e4 - 1, s); at.door = fx(600, 140, 0); }
  else { const P = PLN.part, E = PLN.end; let s = face(E, rectUV(0, 420, 0, 210), M.wall, { seed: 850, tone: M.wallS, np: 3 }) + face(P, rectUV(0, 420, 0, 210), M.doorS, { seed: 851, tone: M.door, np: 4, pa: 0.5 });
    for (let u = 0; u < 420; u += 22) s += polyline(P, [[u, 0], [u, 210]], INK, 0.7, 0.55);
    s += face(P, rectUV(96, 184, 0, 189), M.door, { ink: 2.8, tone: M.doorS, np: 2, seed: 852 }); for (const v of [30, 120, 165]) s += face(P, rectUV(96, 184, v - 4, v + 4), M.door, { ink: 2.2 });
    s += face((u, v) => [600 - 0.2, u, v], rectUV(183.2, 185.2, 3, 186), M.moonsq, { ink: 0 }) + polyline(P, [[183, 3], [183, 186]], INK, 0.7, 0.95) + polyline(P, [[186, 3], [186, 186]], INK, 0.7, 0.95);   // the crack of moon at the leaf edge: near-black only at its edge
    const bs = wallBase((u, v) => [u, 420, v], 600, 860, 860); s += bs;
    add(1e4 - 1, s); at.door = fx(600, 140, 0);
    // box bed x700-860, y340-420, 95 high: front panel with arched cut-outs, quilt of patches on the top face
    { let b = box(700, 860, 340, 420, 0, 90, M.wood, { tone: M.woodS, seed: 870, ink: 3, in: (nm) => nm === "fy0" ? "" : "" });
      const F = (u, v) => [u, 339.6, v]; b += face(F, rectUV(702, 858, 6, 86), M.woodS, { tone: M.wood, np: 2, ink: 2.6, seed: 871 });
      for (let i = 0; i < 3; i++) b += face(F, [[708 + i * 50, 12], [748 + i * 50, 12], [748 + i * 50, 56], [738 + i * 50, 70], [728 + i * 50, 74], [718 + i * 50, 70], [708 + i * 50, 56]], M.wood, { ink: 2.2, tone: M.woodS, np: 1 });
      const Q = (u, v) => [u, v, 91]; b += face(Q, rectUV(704, 856, 346, 416), M.rug, { ink: 2.4 });
      const qc = [M.rug, M.rugS, M.dadoBand, M.shelf, M.crock, M.dadoGround]; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) b += face(Q, rectUV(706 + i * 18.6, 706 + (i + 1) * 18.6 - 0.8, 348 + j * 17, 348 + (j + 1) * 17 - 0.8), qc[(i * 2 + j * 3) % 6], { ink: 1.4, alpha: 0.95 });
      add(zOf(780, 380, 40), b); at.bed = fx(780, 380, 91); } }
  // table x430-550, y85-155, 75 high (kitchen)
  if (!bedroom) { const tbl = opts.table ?? {}; let tb = ""; const T0 = 75;
    for (const [lx, ly] of [[434, 89], [546, 89], [434, 151], [546, 151]]) tb += box(lx - 3, lx + 3, ly - 3, ly + 3, 0, T0 - 6, M.tableLeg, { seed: 900 + lx, ink: 2.4, np: 1 });
    tb += box(430, 550, 85, 155, T0 - 7, T0, M.wood, { top: M.wood, tone: M.woodS, seed: 910, ink: 3, np: 2 });
    { const F = (u, v) => [u, v, T0 + 0.1]; for (let i = 0; i < 9; i++) tb += polyline(F, [[434 + hash(i) * 110, 90 + hash(i + 4) * 60], [440 + hash(i) * 110, 91 + hash(i + 4) * 60]], M.moonS, 0.4, 0.5);   // knife scores that catch the moon square
      tb += face((u, v) => [u, v, T0 + 0.3], [[0, 0]].map(() => [0, 0]), M.wall) }
    add(zOf(490, 120, 0), tb); at.table = fx(490, 120, T0); at.tableTop = at.table; }
  // chair, mending basket
  if (!bedroom) { const c = cam.project([250, 200, 0]); add(zOf(250, 200, 0), PR.chair(c.x, c.y, c.s * 1, {}) + (() => { const b = cam.project([268, 228, 0]); return PR.basket(b.x, b.y, b.s); })()); at.chair = fx(250, 200, 42); }
  // the cradle: back, cradleIn callback, front (one design in every shot); billboard at the open end
  { const cb = cam.project([170, 150, 0]); at.cradle = { x: cb.x, y: cb.y, k: cb.s }; const hinge = cam.project([170, 150, 85]); at.hood = { x: hinge.x, y: hinge.y, k: cb.s };
    const cst = { rock: Math.sin(t * 2.1) * (opts.rock ?? 0), turn: opts.turn ?? 0, heat: opts.heat ?? 0, thread: opts.thread ?? (name === "cradleNight" || name === "morning" || name === "chairWide"), warm: (light === "NF" ? 0.6 : light === "EM" ? 0.35 : 0.2), hood: opts.hood !== 0, tl: opts.tl ?? 0, knot: opts.knot ?? 0, hoodOpen: opts.hoodOpen ?? 0 };
    if (!bedroom) { const zc = zOf(170, 150, 0); add(zc, PR.cradle(cb.x, cb.y, cb.s, { ...cst, part: "back" }, t)); if (opts.cradleIn) add(zc - 0.01, opts.cradleIn(at, cam, M)); add(zc - 0.02, PR.cradle(cb.x, cb.y, cb.s, { ...cst, part: "front" }, t)); } }
  // special props per view: griddle + candle + eggshells; table crock / jug
  if (name === "hearthIron" || name === "hearthCradle") { const onMantel = name === "hearthIron", gp = cam.project(onMantel ? [14, 205, 152] : [30, 285, 45]), cd = cam.project(onMantel ? [14, 295, 152] : [34, 303, 45]); at.griddle = { x: gp.x, y: gp.y, k: gp.s }; at.candle = { x: cd.x, y: cd.y, k: cd.s };
    if (opts.shells !== false) add(zOf(14, 205, 152) - 1, PR.eggshells(gp.x, gp.y, gp.s * (onMantel ? 1 : 1.3), { count: 12 }, t));
    if (opts.candle !== false) add(zOf(14, 295, 152) - 2, PR.candle(cd.x, cd.y, cd.s * (onMantel ? 1 : 1.3), { burn: opts.candle ?? (onMantel ? 0.15 : 0.5), flame: 1 }, t)); }
  if (name === "kitchenSlit" || name === "bedroom") { const tp = cam.project([480, 110, 75]), tp2 = cam.project([520, 130, 75]); add(zOf(490, 120, 0) - 1, PR.crock(tp.x, tp.y, tp.s, {}) + PR.jug(tp2.x, tp2.y, tp2.s, { tipped: true })); if (name === "bedroom") items.pop(); }
  // ---------------------------------------------------------------- view-specific overlays
  items.sort((a, b) => b.z - a.z);
  const hh = at.hearth;
  const back = items.map((i) => i.svg).join("");
  // ---------------------------------------------------------------- LIGHT (screen blend; one warm source per shot)
  let L = "", extra = "";
  const wob = 1 + Math.sin(t * 7 + 1) * 0.015 + Math.sin(t * 11) * 0.01;
  const R = (a) => a.map((r) => r * wob);
  if (light === "NF" || light === "EM" || light === "MO" || light === "FH" || light === "WW") { const rr = { NF: [420, 300, 180], EM: [300 - 120 * (opts.ember ?? 0), 220 - 90 * (opts.ember ?? 0), 130 - 50 * (opts.ember ?? 0)], MO: [250, 170, 100], FH: [150, 100, 60], WW: [250, 170, 100] }[light]; L += LK.lightBlobs(hh.x, hh.y, R(rr), light === "FH" ? M.ember : M.fireGlow, [0.1, 0.14, 0.2].map((a) => a * (light === "FH" ? 0.8 : 1)), 5, 0.9); }
  if (light === "NF" || light === "EM") { const wp = cam.project([220, 0, 135]); L += LK.lightBlobs(wp.x, wp.y, [230 * wp.s / 3, 150 * wp.s / 3].map((r) => Math.max(110, r)), M.moonsq, [0.1, 0.16], 9, 1); }
  if (light === "FH") { const wp = cam.project([220, 0, 135]); L += LK.lightBlobs(wp.x, wp.y, [180, 110], M.moonsq, [0.1, 0.16], 9, 1); }
  if (light === "MK") { const sqv = [[455, 98], [512, 98], [512, 148], [455, 148]], sq = cam.poly(sqv.map(([x, y]) => [x, y, 75.3])); if (sq.length > 2) L += `<path d="${D(sq)}" fill="${M.moonsq}" opacity=".78"/>`; const wp = cam.project([495, 0, 135]); L += LK.lightBlobs(wp.x, wp.y, [160, 100], M.moonsq, [0.1, 0.14], 9, 1); L += LK.lightBlobs(hh.x, hh.y, [120, 70], M.ember, [0.12, 0.2], 4, 0.9); }
  if (light === "IR") { L += LK.lightBlobs(hh.x, hh.y, R([380, 260, 150]), M.fireIR, [0.12, 0.16, 0.22], 5, 0.9); if (at.candle && opts.candle !== false) L += LK.lightBlobs(at.candle.x, at.candle.y - 120, R([120, 80, 45]), M.fireSpill, [0.12, 0.18, 0.28], 6, 1); }
  if (light === "MO") { const sl = []; for (let i = 0; i < 3; i++) { const x0 = 206 + i * 14, q = cam.poly([[x0, 14, 0], [x0 + 9, 14, 0], [x0 + 9 + 70, 200, 0], [x0 + 70, 200, 0]]); if (q.length > 2) sl.push(`<path d="${D(q)}" fill="${M.skyDawn1}" opacity=".35"/>`); } L += sl.join(""); }
  // the fairy-shadow patch: the moon through W1 lands on the gable corner; shadows only (no body in light), owners outside W1 off frame
  { const sh = opts.shadows ?? 0; if (sh > 0) { const G = PLN.gable, q = cam.poly([[0, 4, 14], [0, 108, 14], [0, 108, 168], [0, 4, 168]]); if (q.length > 2) { const bb = bbox(q); at.shadow = [bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]]; const cid = uid("sp");
      extra += `<clipPath id="${cid}"><path d="${D(q)}"/></clipPath><path d="${D(q)}" fill="${M.moonsq}" opacity="${n(0.32 * sh)}" style="mix-blend-mode:screen"/><g clip-path="url(#${cid})" opacity="${n(sh)}">`;
      for (let f = 0; f < 3; f++) { const bx = 24 + f * 32, sw = Math.sin(t * 1.1 + f * 2.1) * 3, sp = [[bx, 4], [bx + 3 + sw * 0.4, 50], [bx - 2 + sw, 96], [bx + 6 + sw * 1.5, 128], [bx + 2 + sw * 2, 152]].map(([u, v]) => { const p = cam.project(G(u, v)); return [p.x, p.y]; }), s0 = cam.project(G(bx, 80)).s;
        extra += `<path d="${LK.taper(sp, 7 * s0, 3 * s0, 2 * s0, 40 + f)}" fill="${M.wallS}" opacity=".92"/>`; const hd = sp[sp.length - 1]; extra += `<path d="${smooth(ell(hd[0] + 2 * s0, hd[1] - 3 * s0, 4.6 * s0, 7 * s0, 50 + f, 10, 0.05, 0.2))}" fill="${M.wallS}" opacity=".92"/>`;
        for (const sg of [-1, 1]) { const ar = [[bx + sw * 1.2, 112], [bx + sg * 9 + sw, 118 - sg * 2], [bx + sg * 19 + sw * 2, 128 + sg]].map(([u, v]) => { const p = cam.project(G(u, v)); return [p.x, p.y]; }); extra += `<path d="${LK.taper(ar, 2.6 * s0, 0.8 * s0, 0, 60 + f)}" fill="${M.wallS}" opacity=".92"/>`; } }
      extra += `</g>`; } } }
  const fingers = opts.fingers ?? (name === "cradleNight" || name === "latch" ? 1 : 0);
  let fg = ""; if (fingers > 0) { const G = (u, v, w) => cam.project([u, v, w]), xs = [203, 212, 221, 231], hs = [1, 1.15, 1.2, 0.95]; xs.forEach((x, i) => { const sp = [[x, -58, 101], [x - 1, -46, 112 * 1 + hs[i] * 3], [x, -30, 119 + hs[i] * 2], [x, -12, 118 + hs[i]], [x + 0.6, -6, 105], [x + 0.7, -3.2, 101.6]].map(([a, b, c]) => { const p = G(a, b, c); return [p.x, p.y]; }), ks = G(x, -30, 118).s;
      fg += `<path d="${LK.taper(sp, 3.6 * ks, 1.8 * ks, 0.8 * ks, 90 + i)}" fill="${M.fingers}" stroke="${INK}" stroke-width="${n(inkW(3, ks))}" stroke-linejoin="round"/>` + `<path d="${LK.taper(sp.map(([a, b]) => [a + 1.1 * ks, b + 0.2 * ks]), 1.2 * ks, 0.8 * ks, 0, 95 + i)}" fill="${M.fingersS}" opacity=".7"/>` + `<path d="${LK.taper(sp.map(([a, b]) => [a - 1.4 * ks, b - 0.2 * ks]), 0.8 * ks, 0.5 * ks, 0, 99 + i)}" fill="${M.moonRim}" opacity=".8"/>`; }); }
  // ---- compose
  const cbp = back;
  const pre = `${LK.defs()}`;
  const body = cbp + fg + (opts.behind ? opts.behind(at, cam, M) : "") + (opts.people ? opts.people(at, cam, M) : "") + (opts.over ? opts.over(at, cam, M) : "");
  let svg = body + L + extra;
  if (V.slit) { const sl = slit(); svg += sl; }
  const light_ = L + extra;
  const page = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${pre}${LK.compact ? "" : ""}${svg}${LK.grade()}${LK.vignette()}${LK.grain(seed + 5)}</svg>`;
  return { svg: page, back: cbp, light: light_, cam, at, k: at.cradle?.k, name };
}
// ---- the kitchen seen through the door crack (ref 3): the leaf covers the left 43 %, a jamb strip the right 7 %, ring + nails + planks
function slit() {
  const x0 = 467, x1 = 995; let s = `<path d="M0,0 H${x0} V${H} H0 Z" fill="${M.door}"/><path d="M${x1},0 H${W} V${H} H${x1} Z" fill="${M.door}"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M${n(i * 117 + 8)},0 V${H}" stroke="${INK}" stroke-width="3.4" opacity=".75"/><path d="M${n(i * 117 + 14)},0 V${H}" stroke="${M.doorS}" stroke-width="5" opacity=".6"/>`;
  s += LK.dabs([0, 0, x0, H], 80, 77, [M.doorS, M.door], 90, 3, 0.35);
  for (const y of [190, 1720]) s += `<path d="M0,${y} H${x0 - 10} V${y + 100} H0 Z" fill="${M.door}" stroke="${INK}" stroke-width="4"/>` + [60, 160, 330].map((x) => `<circle cx="${x}" cy="${y + 50}" r="14" fill="${M.doorRing}" stroke="${INK}" stroke-width="3"/>`).join("");
  s += `<path d="M${x0},0 V${H}" stroke="${INK}" stroke-width="6"/><path d="M${x1},0 V${H}" stroke="${INK}" stroke-width="6"/>`;
  s += `<path d="M100,800 l50,-70 l50,70 l-10,10 l-90,0 z" fill="${M.doorRing}" stroke="${INK}" stroke-width="3"/><circle cx="150" cy="940" r="82" fill="none" stroke="${INK}" stroke-width="30"/><circle cx="150" cy="940" r="82" fill="none" stroke="${M.doorRing}" stroke-width="20"/><rect x="128" y="835" width="44" height="52" fill="${M.doorRing}" stroke="${INK}" stroke-width="3"/>`;
  for (const y of [100, 1280, 1580]) s += `<circle cx="1040" cy="${y}" r="9" fill="${M.doorRing}" stroke="${INK}" stroke-width="2"/>`;
  return s;
}
// ---- flue: up the chimney throat (shot 29): stone funnel, soot tide-lines, the crane's arm, smoke curls, a sky square with one star
function flue(t, opts, light, thr) {
  const seed = opts.seed ?? 1, cx = 540, cy = 560; let s = "";
  s += `<rect width="${W}" height="${H}" fill="${M.hearthS}"/>`;
  const sq = (r, y) => [[cx - r, y - r], [cx + r, y - r], [cx + r, y + r], [cx - r, y + r]];
  for (let i = 0; i < 9; i++) { const r0 = lerp(760, 120, i / 9), r1 = lerp(760, 120, (i + 1) / 9), y0 = lerp(980, cy, i / 9), y1 = lerp(980, cy, (i + 1) / 9), a = sq(r0, y0), b = sq(r1, y1), col = i % 2 ? M.hearthS : M.hearth;
    [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([p, q], j) => { s += `<path d="${D([a[p], a[q], b[q], b[p]])}" fill="${col}" opacity="${n(0.5 + 0.1 * j)}" stroke="${INK}" stroke-width="${n(6 - i * 0.4)}" stroke-opacity=".8"/>`; });
    s += `<path d="${D([a[0], a[1], b[1], b[0]])}" fill="${INK}" opacity="${n(0.12 * i)}"/>`; }
  for (let i = 0; i < 9; i++) { const r = lerp(700, 150, i / 9), y = lerp(950, cy, i / 9); s += `<path d="M${n(cx - r)},${n(y - r * (0.35 + hash(i) * 0.2))} q${n(r * 0.5)},${n(-30)} ${n(r * 2)},${n(jit(i, 12))}" stroke="${INK}" stroke-width="${n(10 - i)}" fill="none" opacity=".5"/>`; }
  s += LK.dabs([0, 0, W, H], 120, 31, [INK, M.hearthS], 110, 12, 0.22);
  const r = 118; s += `<path d="${D(sq(r, cy))}" fill="${M.skyNight}" stroke="${INK}" stroke-width="7"/>`;
  for (let i = 0; i < 2; i++) s += `<path d="M${cx - r + 12},${cy - 40 + i * 62} h${70 + i * 30}" stroke="${M.moonS}" stroke-width="5" opacity=".3"/>`;
  const sx = cx + 38, sy = cy - 44; s += `<path d="M${sx},${sy - 14} L${sx + 4},${sy - 4} L${sx + 14},${sy} L${sx + 4},${sy + 4} L${sx},${sy + 14} L${sx - 4},${sy + 4} L${sx - 14},${sy} L${sx - 4},${sy - 4} Z" fill="${M.moon}"/>`;
  // the crane's arm + a chain across the lower throat
  s += `<path d="M120,1560 L900,1180" stroke="${INK}" stroke-width="64" stroke-linecap="round"/><path d="M120,1560 L900,1180" stroke="${M.ironColdS}" stroke-width="44" stroke-linecap="round"/><path d="M120,1546 L900,1166" stroke="${M.ironFacet}" stroke-width="8" opacity=".6"/>`;
  for (let i = 0; i < 6; i++) s += `<ellipse cx="${n(660 + Math.sin(i) * 3)}" cy="${n(1300 + i * 46)}" rx="14" ry="${n(i % 2 ? 9 : 21)}" fill="none" stroke="${M.ironFacet}" stroke-width="7"/>`;
  // smoke funnel: curling wisps climb the throat as a function of t
  for (let i = 0; i < 4; i++) { const ph = (t * 0.22 + i * 0.25) % 1, y = 1500 - ph * 900, x = cx + Math.sin(ph * 6 + i) * (60 + ph * 50) + (i - 1.5) * 50; s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(70 + ph * 70)}" ry="${n(34 + ph * 40)}" fill="${M.steam}" opacity="${n(0.32 * (1 - ph))}"/>`; }
  s += LK.lightBlobs(cx, cy, [260, 170, 100], M.moonsq, [0.1, 0.14, 0.2], 3, 1);
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${s}${LK.grade()}${LK.vignette()}${LK.grain(seed + 5)}</svg>`, back: s, light: "", cam: null, at: {}, name: "flue" };
}

// ====================================================================== FLAT PAINTED ROOMS (T2a-r3, 4 Dec 2026)
// cradleNight latch chairWide dogCorner bedroom morning are PAINTINGS in screen px (no 3D projection): layer by layer after Sol's ref 2 (941x1672 -> x1.1477).
// Assets are drawn in ref px inside a <g transform> (XF) so one asset serves several views at other scales. The 4 hearth / kitchen views (kitchenSlit hearthIron hearthCradle flue)
// stay in view3d() below, untouched.
const FS = 1.1477;
const XF = (tx, ty, s, body) => `<g transform="translate(${n(tx)},${n(ty)}) scale(${(+s).toFixed(4)})">${body}</g>`;
const rectP = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const fillP = (pts, fill, a = 1) => `<path d="${D(pts)}" fill="${fill}"${a < 1 ? ` opacity="${a}"` : ""}/>`;
const blk = (x, y, w, h, fill, tone, seed, o = {}) => { const j = o.j ?? 2.5, c = Math.min(o.c ?? 6, w / 3, h / 3);
  const pts = [[x + c, y], [x + w - c, y + jit(seed, j)], [x + w, y + c], [x + w + jit(seed + 1, j), y + h - c], [x + w - c, y + h], [x + c, y + h + jit(seed + 2, j)], [x, y + h - c], [x + jit(seed + 3, j), y + c]];
  return shape(pts, fill, tone, INK, seed, { amp: 1.6, per: 40, ink: o.ink ?? 3, np: o.np ?? 1, pa: o.pa ?? 0.4, in: o.in }); };
// limewash: flat fill, soft tone cuts, brush dabs
function lime(x0, y0, x1, y1, seed, fill, o = {}) {
  const cid = uid("lw"), w = x1 - x0, h = y1 - y0;
  return `<clipPath id="${cid}"><rect x="${n(x0)}" y="${n(y0)}" width="${n(w)}" height="${n(h)}"/></clipPath><rect x="${n(x0)}" y="${n(y0)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/><g clip-path="url(#${cid})">`
    + LK.patches([x0, y0, x1, y1], o.cols ?? [M.wallS, M.wallHi, M.wall], seed, o.np ?? 8, o.pa ?? 0.26) + LK.dabs([x0, y0, x1, y1], Math.round(w * h / 2000), seed + 7, o.dcols ?? [M.wallHi, M.wallS, M.wall], 52, 8, 0.16) + (o.in ?? "") + `</g>`;
}
const crackP = (x, y, len, seed, dx = 0, w = 3.4) => { const pts = [[x, y]]; let cx = x, cy = y; for (let i = 0; i < 9; i++) { cx += dx * 6 + jit(seed + i * 3, 13); cy += len / 9 * (0.65 + 0.7 * hash(seed + i)); pts.push([cx, cy]); }
  const bi = 3 + Math.floor(hash(seed) * 3), [bx, by] = pts[bi], sg = hash(seed + 5) > 0.5 ? 1 : -1, br = [[bx, by], [bx + 22 * sg, by + 9], [bx + 44 * sg, by + 8 + jit(seed, 6)], [bx + 60 * sg, by + 24]];
  return line(pts, INK, w, 0.85) + line(pts.map(([a, b]) => [a + 3.4, b]), M.wallHi, w * 0.45, 0.4) + line(br, INK, w * 0.7, 0.8); };
// the dado band (ref 2): blue band, tan strips, hanging scallop discs (orange / cream / dark) and the orange drop between; local px, top edge at y
function dado(x0, x1, y, seed, o = {}) {
  const h = o.h ?? 74, per = o.per ?? 56, cid = uid("dd"); let s = `<clipPath id="${cid}"><rect x="${n(x0)}" y="${n(y)}" width="${n(x1 - x0)}" height="${n(h)}"/></clipPath><rect x="${n(x0)}" y="${n(y)}" width="${n(x1 - x0)}" height="${n(h)}" fill="${M.dadoBand}"/><g clip-path="url(#${cid})">`;
  s += LK.patches([x0, y, x1, y + h], [M.dadoGround, M.dadoBand], seed, 4, 0.3);
  s += `<rect x="${n(x0)}" y="${n(y)}" width="${n(x1 - x0)}" height="10" fill="${M.dadoStrip}"/><rect x="${n(x0)}" y="${n(y + h - 9)}" width="${n(x1 - x0)}" height="9" fill="${M.dadoStrip}"/>`;
  const half = (cx, r) => { const pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; pts.push([cx - Math.cos(a) * r, y + 10 + Math.sin(a) * r * 0.95]); } return pts; };
  for (let cx = x0 + per / 2 + (o.off ?? 0); cx < x1 + per; cx += per) {
    s += fillP(half(cx, 25), M.dadoScallop) + fillP(half(cx, 17.5), M.dadoStrip) + fillP(half(cx, 10.5), M.dadoGround);
    s += line(half(cx, 25), INK, 2.2, 0.55);
    const dx = cx + per / 2; s += fillP([[dx - 7, y + h - 9], [dx - 6, y + h - 22], [dx, y + h - 38], [dx + 6, y + h - 22], [dx + 7, y + h - 9]], M.dadoDrop) + line([[dx - 7, y + h - 9], [dx - 6, y + h - 22], [dx, y + h - 38], [dx + 6, y + h - 22], [dx + 7, y + h - 9]], INK, 2, 0.5);
  }
  s += `</g>` + `<path d="M${n(x0)},${n(y)}H${n(x1)}M${n(x0)},${n(y + h)}H${n(x1)}" stroke="${INK}" stroke-width="3.4" opacity=".85"/>`;
  if (o.chip) { const [cx, cw] = o.chip; s += fillP([[cx, y + 4], [cx + cw * 0.5, y + 12], [cx + cw, y + 3], [cx + cw * 0.8, y + h * 0.45], [cx + cw * 0.3, y + h * 0.5]], M.wallHi, 0.9) + line([[cx, y + 4], [cx + cw * 0.5, y + 12], [cx + cw, y + 3], [cx + cw * 0.8, y + h * 0.45], [cx + cw * 0.3, y + h * 0.5], [cx, y + 4]], INK, 1.8, 0.6); }
  return s;
}
// flagstones in courses fanning to a vanishing point (vx, y0 - depth); rows grow toward the camera
function flags(x0, y0, x1, y1, seed, vx, o = {}) {
  const cid = uid("fl"), depth = o.depth ?? 620, vy = y0 - depth; let s = `<clipPath id="${cid}"><rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}"/></clipPath><rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" fill="${o.fill ?? M.floor}"/><g clip-path="url(#${cid})">`;
  s += LK.patches([x0, y0, x1, y1], [M.floorS, M.wallHi, M.floor], seed, 8, 0.22);
  let y = y0, r = 0; const X = (u, yy) => vx + (u - vx) * (yy - vy) / (y0 - vy);
  while (y < y1) { const h = (o.h0 ?? 60) * (1 + (y - y0) / (o.grow ?? 620)), y2 = y + h; let u = vx - 1700 + jit(seed + r * 5, 40) - (r % 2) * 55;
    while (u < vx + 1700) { const w = (o.w0 ?? 112) * (0.8 + 0.5 * hash(seed + r * 29 + u)), q = [[X(u, y), y], [X(u + w, y), y + jit(seed + u, 2)], [X(u + w, y2), y2], [X(u, y2), y2]];
      const mx = Math.max(q[0][0], q[3][0]), mn = Math.min(q[1][0], q[2][0]);
      if (Math.max(q[1][0], q[2][0]) > x0 && Math.min(q[0][0], q[3][0]) < x1) { const hv = hash(seed + r * 41 + u * 0.37); s += `<path d="${D(q)}" fill="${hv < 0.38 ? M.floorS : hv > 0.82 ? M.wallHi : M.floor}" opacity="${n(0.5 + 0.45 * hash(u + r))}" stroke="${INK}" stroke-width="3.2" stroke-opacity=".6" stroke-linejoin="round"/>`;
        if (hv > 0.5) s += `<path d="${D([q[0], q[1], [q[1][0] - (q[1][0] - q[0][0]) * 0.1, y + h * 0.16], [q[0][0] + (q[1][0] - q[0][0]) * 0.1, y + h * 0.16]])}" fill="${M.wallHi}" opacity=".16"/>`; }
      u += w; }
    y = y2; r++; }
  s += LK.dabs([x0, y0, x1, y1], Math.round((x1 - x0) * (y1 - y0) / 4200), seed + 3, [M.wallHi, M.floorS, M.wall], 40, 6, 0.1) + `</g>`;
  return s;
}
// frost fern growing up from (x, y), leaning
function fernP(x, y, len, lean, seed, w = 3.2) {
  const N = 9, stem = [[x, y]]; for (let i = 1; i <= N; i++) { const t = i / N; stem.push([x + lean * len * t * t + jit(seed + i, 1.6), y - len * t]); }
  let s = line(stem, M.fern, w); for (let i = 2; i <= N; i++) { const [sx, sy] = stem[i], L = len * 0.22 * (1 - i / (N + 2)) + 6;
    for (const sg of [-1, 1]) { const tip = [sx + sg * L * 0.95, sy - L * 0.85]; s += line([[sx, sy], [sx + sg * L * 0.5, sy - L * 0.4], tip], M.fern, w * 0.72 * (1 - i / 16)); if (i % 2 === 0) s += `<circle cx="${n(tip[0])}" cy="${n(tip[1])}" r="${n(w * 0.55)}" fill="${M.frost}" opacity=".85"/>`; } }
  return s + `<circle cx="${n(stem[N][0])}" cy="${n(stem[N][1])}" r="${n(w * 0.8)}" fill="${M.frost}"/>`;
}
// ---- W1 in ref 2: blue splayed reveal, sky + moon (or dawn), sill with a broken frost line, ferns beside; local px = ref px, frame x 604-892, sill y 232-262
function windowAsset(seed, o = {}) {
  const day = o.day; let s = "";
  s += blk(600, -40, 296, 214, M.reveal, M.revealS, seed, { ink: 3.6, np: 0, c: 4, in: `<rect x="868" y="-40" width="40" height="220" fill="${M.revealS}"/><rect x="600" y="148" width="300" height="30" fill="${M.revealS}" opacity=".6"/>` });
  const sk = (body) => { const cid = uid("sk"); return `<clipPath id="${cid}"><rect x="640" y="-40" width="228" height="190"/></clipPath><rect x="640" y="-40" width="228" height="190" fill="${day ? M.skyDawn0 : M.skyNight}"/><g clip-path="url(#${cid})">${body}</g>` + `<rect x="640" y="-40" width="228" height="190" fill="none" stroke="${INK}" stroke-width="3.4"/>`; };
  let sb = "";
  if (day) sb += `<rect x="640" y="70" width="228" height="50" fill="${M.skyDawn1}" opacity=".7"/><rect x="640" y="108" width="228" height="20" fill="${M.skyDawn1}"/>` + fillP([[640, 150], [640, 128], [700, 118], [760, 128], [820, 114], [868, 124], [868, 150]], M.skyDawn2);
  else { for (const [x, y, w] of [[664, 98, 86], [700, 120, 66], [676, 142, 60]]) sb += line([[x, y], [x + w, y + 1]], M.moonS, 3, 0.3);
    sb += shape(ell(822, 80, 45, 45, 33, 24, 0.01), M.moon, M.moonS, INK, 33, { raw: true, smooth: true, ink: 3, np: 0, in: [[806, 98, 12], [838, 66, 9], [830, 100, 7], [796, 74, 7]].map(([a, b, r]) => `<path d="${smooth(ell(a, b, r, r * 0.9, a, 9, 0.1))}" fill="${M.moonS}" opacity=".5"/>`).join("") }); }
  s += sk(sb);
  s += blk(560, 232, 380, 32, M.sill, M.revealS, seed + 9, { ink: 3.4, np: 2, pa: 0.3, c: 5 });
  s += fillP([[566, 242], [936, 244], [930, 262], [566, 262]], M.revealS, 0.45);
  return s;
}
function windowFrost(seed, fingerXs = []) {
  let s = ""; const gaps = fingerXs.length ? [[fingerXs[0] - 20, fingerXs[fingerXs.length - 1] + 60]] : []; let x = 574;
  while (x < 930) { const w = 20 + 16 * hash(seed + x), hit = gaps.some(([a, b]) => x + w > a && x < b); if (!hit) s += fillP([[x, 234], [x + w, 232], [x + w - 3, 244], [x + 2, 246]], M.frost, 0.95); x += w + 5 + 6 * hash(seed + x + 1); }
  return s;
}
// four sill fingers (Fable 4 Dec): 40 px thick at the sill tapering to a 26 px blunt tip (ref px: 35 -> 22.6), about 125 px long, leaning 12-15 deg to the right with one soft bend; moon rim on the upper edge.
// xs = base centre x (ref px, 31 apart so they touch), tips = tip y; the finger starts at y 190 (over the sill top) and hangs to its tip. Box (final px) x 735-915, y 215-390.
function fingersP(seed, xs, tips, a = 1) {
  const WID = [12, 28, 34, 35.5, 34, 31, 28, 25.5, 22.6, 17, 8];   // thick at the sill, 22.6 (26 px) at the blunt tip, then a round cap
  const outline = (sp, off = 0) => { const L = [], Rr = []; sp.forEach((p, i) => { const q = sp[Math.max(0, i - 1)], r = sp[Math.min(sp.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1, w = WID[i] / 2 + off; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); Rr.push([p[0] + dy / l * w, p[1] - dx / l * w]); }); return LK.smoothPath(L.concat(Rr.reverse()), true, 0.4); };
  let s = ""; xs.forEach((x, i) => { const ty = tips[i], L = ty - 190, ln = [0, 0.045, 0.11, 0.2, 0.31, 0.43, 0.57, 0.72, 0.9, 1].map(() => 0);
    const sp = [[-0.012, -0.05], [-0.004, -0.02], [0, 0.01], [0.04, 0.12], [0.07, 0.3], [0.11, 0.48], [0.17, 0.65], [0.22, 0.8], [0.255, 0.93], [0.275, 1.0], [0.285, 1.04]].map(([dx, f]) => [x + dx * L, 190 + f * L]);
    s += `<path d="${outline(sp)}" fill="${M.fingers}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`
      + `<path d="${LK.smoothPath(sp.slice(2, 9).map(([p, q], j) => [p + WID[j + 2] * 0.27, q]).concat(sp.slice(2, 9).reverse().map(([p, q], j) => [p + WID[8 - j] * 0.5 - 1, q])), true, 0.4)}" fill="${M.fingersS}" opacity=".8"/>`
      + `<path d="${LK.smoothPath(sp.slice(2, 9).map(([p, q], j) => [p - WID[j + 2] * 0.5 + 4.5, q + 4]).concat(sp.slice(2, 9).reverse().map(([p, q], j) => [p - WID[8 - j] * 0.5 + 8.5, q + 4])), true, 0.4)}" fill="${M.moonRim}" opacity=".9"/>`; });
  return a < 1 ? `<g opacity="${n(a)}">${s}</g>` : s;
}
// ---- the hearth (ref 2, x 0-275, y 108-870): mantel slab, turf stack of 9 sods, ashlar pillar, the fire opening with logs + flames, the hob step
function hearthAsset(seed, o = {}) {
  const fire = o.fire ?? 1, t = o.t ?? 0; let s = "";
  // the opening: dark soot behind the fire
  s += shape([[-30, 428], [152, 432], [160, 700], [-30, 700]], M.hearthS, INK, INK, seed, { raw: true, ink: 0, np: 2, pa: 0.5, in: `<rect x="-30" y="430" width="190" height="270" fill="${INK}" opacity=".5"/>` });
  for (let i = 0; i < 6; i++) s += line([[10 + i * 24, 470 + hash(i) * 40], [14 + i * 24, 440 + hash(i + 3) * 30]], INK, 3, 0.35);
  // the fire (ref 2): 4 courses of stacked turf sods (rounded loaves 131 x 52 ref px = 150 x 60 px) over glowing lumps; the glow shows in the gaps. No flame tongues. ash = morning: grey ash, 2 embers
  const ash = o.ash, glow = ash ? 0 : clamp(0.5 + 0.5 * fire, 0, 1), fl = 1 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 13 + 1);
  const sup = (cx, cy, rx, ry, sd, e = 3, N = 24) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), j = 1 + jit(sd + i * 5, 0.03); return [cx + Math.sign(c) * Math.abs(c) ** (2 / e) * rx * j, cy + Math.sign(sn) * Math.abs(sn) ** (2 / e) * ry * j]; });
  const fcl = uid("fo"); s += `<clipPath id="${fcl}"><rect x="-30" y="430" width="190" height="272"/></clipPath><g clip-path="url(#${fcl})">`;
  if (!ash) { s += `<rect x="-30" y="436" width="190" height="270" fill="${M.ember}" opacity="${n(0.85 * glow)}"/><rect x="-30" y="560" width="190" height="142" fill="${M.fire}" opacity="${n(0.9 * glow * fl)}"/>`; }
  let sodN = 0;
  for (let c = 0; c < 4; c++) { const y0 = 440 + c * 50, xs = c % 2 ? [-107, 26, 159] : [-40, 93, 226];
    for (const x0 of xs) { let fb = ""; for (let j = 0; j < 7; j++) fb += `<path d="M${n(x0 + 12 + hash(seed + sodN * 9 + j) * 106)},${n(y0 + 8 + hash(seed + sodN * 7 + j) * 22)} q${n(jit(j + sodN, 5))},${n(7)} ${n(jit(j + sodN * 3, 8))},${n(15)}" stroke="${M.turfS}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>`;
      const rim = !ash && c >= 2 ? `<path d="M${n(x0 + 14)},${n(y0 + 51)} q${n(52)},${n(5)} ${n(103)},${n(0)}" stroke="${M.fireCore}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="${n(0.55 * glow * fl)}"/>` : "";
      s += shape(sup(x0 + 65.5, y0 + 26, 65.5, 26, seed + 60 + sodN), M.turf, M.turfS, INK, seed + 60 + sodN, { raw: true, smooth: true, ink: 3.6, np: 2, pa: 0.5, in: fb + rim }); sodN++; } }
  // the lumps under the stack (glowing coals) / the ash heap
  if (ash) {
    const ac = mix(M.ironColdS, M.hearthS, 0.35);
    s += shape([[-30, 668], [10, 650], [60, 640], [110, 650], [160, 672], [160, 702], [-30, 702]], ac, M.ironColdS, INK, seed + 70, { raw: true, smooth: true, ink: 3, np: 2, pa: 0.5 });
    for (const [lx, ly, sd] of [[34, 664, 1], [92, 660, 2]]) { s += shape(sup(lx, ly, 17, 10, seed + sd, 3, 16), M.ember, M.fire, INK, seed + 70 + sd, { raw: true, smooth: true, ink: 2.4, np: 0 }) + `<path d="M${lx - 9},${ly - 5} q9,-4 18,0" stroke="${M.fireCore}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${n(0.55 + 0.25 * Math.sin(t * 5 + sd))}"/>`; }
  } else {
    const lumpC = mix(M.ember, M.fire, glow);
    [[-4, 656, 0], [58, 652, 1], [120, 656, 2], [26, 684, 3], [90, 686, 4], [148, 682, 5]].forEach(([lx, ly, i]) => {
      s += shape(sup(lx, ly, 34 + 4 * hash(seed + i), 19 + 3 * hash(seed + i + 9), seed + 80 + i, 3, 20), lumpC, M.ember, INK, seed + 80 + i, { raw: true, smooth: true, ink: 2.8, np: 1, pa: 0.5 });
      s += `<path d="M${n(lx - 22)},${n(ly - 11)} q${n(22)},${n(-7)} ${n(44)},${n(0)}" stroke="${M.fireCore}" stroke-width="4" fill="none" stroke-linecap="round" opacity="${n((0.75 + 0.2 * Math.sin(t * 8 + i * 1.9)) * glow)}"/>`; });
    s += LK.dabs([-20, 640, 150, 698], 12, seed + 5, [M.fireCore, M.fire], 10, 3, 0.8);
  }
  s += `</g>`;
  // ashlar pillar right of the opening + the hob below
  const st = [[140, 248, 84, 62], [146, 312, 78, 58], [140, 372, 84, 60], [150, 434, 74, 76], [144, 512, 80, 90], [150, 604, 74, 92]];
  st.forEach(([x, y, w, h], i) => { s += blk(x, y, w, h, M.hearth, M.hearthS, seed + 20 + i, { ink: 3.4, np: 2, pa: 0.4, in: `<path d="M${x + 5},${y + 6} l${w * 0.5},-1" stroke="${M.wallWarm}" stroke-width="3" opacity=".5"/>` }); });
  // turf stack: three courses of big sods, staggered, with fibre strokes
  let sod = 0; for (let r = 0; r < 3; r++) { const y = 252 + r * 60, cuts = r === 1 ? [-20, 48, 112] : [-20, 14, 76, 140];
    for (let i = 0; i < cuts.length - 1; i++) { const x = cuts[i] + 3, w = cuts[i + 1] - cuts[i] - 5; if (x + w < 0) continue; let fb = ""; for (let j = 0; j < 8; j++) fb += `<path d="M${n(x + 5 + hash(seed + sod * 9 + j) * (w - 10))},${n(y + 8 + hash(seed + sod * 7 + j) * 30)} q${n(jit(j + sod, 6))},${n(8)} ${n(jit(j + sod * 3, 9))},${n(17)}" stroke="${M.turfS}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>`;
      s += blk(x, y, w, 54, M.turf, M.turfS, seed + 60 + sod, { c: 11, ink: 3.6, np: 2, pa: 0.5, in: fb + `<path d="M${x + 6},${y + 8} q${w * 0.3},-5 ${w * 0.6},-1" stroke="${M.wallWarm}" stroke-width="3" fill="none" opacity=".5"/>` }); sod++; } }
  // mantel slab: heavy, top lit by the fire
  s += shape([[-30, 118], [244, 128], [268, 150], [276, 196], [270, 238], [248, 248], [-30, 244]], M.hearth, M.hearthS, INK, seed + 90, { ink: 4, np: 3, pa: 0.4, in: `<path d="M-30,120 L244,130 L266,150 L-30,152Z" fill="${M.wallWarm}" opacity=".5"/><path d="M-30,226 L250,232 L246,246 L-30,244Z" fill="${INK}" opacity=".25"/><path d="M262,158 L274,196 L268,238 L256,240Z" fill="${M.hearthS}" opacity=".7"/>` });
  // hearthstone ledge (the hob step) in front, x 0-222
  s += shape([[-30, 694], [214, 690], [236, 716], [238, 776], [-30, 780]], M.hearth, M.hearthS, INK, seed + 95, { ink: 4, np: 2, pa: 0.4, in: `<path d="M-30,696 L214,692 L236,716 L-30,722Z" fill="${M.wallWarm}" opacity=".45"/>` });
  s += blk(-30, 780, 170, 100, M.hearth, M.hearthS, seed + 96, { ink: 4, np: 2, pa: 0.45 }) + blk(150, 782, 98, 96, M.hearthS, M.hearth, seed + 97, { ink: 4, np: 1, pa: 0.4 });
  return s;
}
// ---- the rug of ref 2: pink, tilted, fringed, with orange diamonds
function rugAsset(seed) {
  const c = [[-40, 120], [180, -10], [286, 160], [60, 296]]; let s = fillP(c, M.rug) + shape(c, M.rug, M.rugS, INK, seed, { raw: true, ink: 3.4, np: 3, pa: 0.5 });
  for (let i = 0; i < 18; i++) { const u = i / 17; const a = [c[0][0] + (c[1][0] - c[0][0]) * u, c[0][1] + (c[1][1] - c[0][1]) * u]; s += line([a, [a[0] - 9, a[1] - 14]], M.rugS, 3.4); }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const u = (i + 0.5) / 6, v = 0.2 + j * 0.2, p = [c[0][0] + (c[1][0] - c[0][0]) * u + (c[3][0] - c[0][0]) * v, c[0][1] + (c[1][1] - c[0][1]) * u + (c[3][1] - c[0][1]) * v]; s += fillP([[p[0], p[1] - 13], [p[0] + 11, p[1]], [p[0], p[1] + 13], [p[0] - 11, p[1]]], (i + j) % 2 ? M.dadoScallop : M.dadoStrip, 0.95); }
  return s;
}
// ---- straw bundles on rafters: rows of fat slanted bundles, shade band under each row, ragged tips along the eave
function thatchPaint(x0, y0, x1, y1, seed, o = {}) {
  const cid = uid("th"), rh = o.rh ?? 56; let s = `<clipPath id="${cid}"><rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}"/></clipPath><rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" fill="${M.thatchS}"/><g clip-path="url(#${cid})">`;
  let r = 0; for (let y = y0 - 10; y < y1; y += rh, r++) { let x = x0 - 30 + jit(seed + r, 20);
    while (x < x1) { const bw = 40 + 26 * hash(seed + r * 13 + x), lean = jit(seed + x + r, 10), c = [M.thatch, M.straw, M.thatchTip, M.thatch][Math.floor(hash(seed + r * 7 + x) * 4)];
      s += fillP([[x, y + 4], [x + bw * 0.5, y], [x + bw, y + 4], [x + bw + lean, y + rh + 6], [x + lean, y + rh + 6]], c, 0.95);
      for (let j = 0; j < 5; j++) { const sx = x + 4 + j * (bw - 8) / 4; s += line([[sx, y + 6], [sx + lean * 0.8, y + rh + 2]], M.thatchS, 2.6, 0.5); }
      s += line([[x + bw + lean, y + 6], [x + bw + lean * 1.1, y + rh + 4]], INK, 2.4, 0.35); x += bw - 2; }
    s += `<path d="M${n(x0)},${n(y + rh + 4)}H${n(x1)}" stroke="${INK}" stroke-width="4" opacity=".4"/><rect x="${n(x0)}" y="${n(y + rh + 4)}" width="${n(x1 - x0)}" height="${n(rh * 0.2)}" fill="${INK}" opacity=".16"/>`; }
  s += LK.dabs([x0, y0, x1, y1], Math.round((x1 - x0) * (y1 - y0) / 1500), seed + 4, [M.thatchS, M.straw, M.thatchTip], 30, 3, 0.35) + `</g>`;
  if (o.eave) { let x = x0 + 8, i = 0; while (x < x1) { const L = 22 + 14 * hash(seed + i); s += fillP([[x - 8, y1 - 4], [x + jit(seed + i + 3, 4), y1 + L], [x + 9, y1 - 4]], M.thatch) + line([[x - 8, y1 - 4], [x + jit(seed + i + 3, 4), y1 + L], [x + 9, y1 - 4]], INK, 2.4, 0.7); x += 24; i++; } }
  return s;
}
const beam = (x0, y0, x1, y1, w, seed) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L * w / 2, ny = dx / L * w / 2; return shape([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], M.wood, M.woodS, INK, seed, { ink: 4, np: 2, pa: 0.5, amp: 1.5, in: `<path d="M${n(x0 - nx * 0.5)},${n(y0 - ny * 0.5)} L${n(x1 - nx * 0.5)},${n(y1 - ny * 0.5)}" stroke="${M.woodS}" stroke-width="${n(w * 0.28)}" opacity=".7"/>` }); };
// plank wall (partition / shutter), vertical boards with nail rows
function planks(x0, y0, x1, y1, seed, o = {}) {
  const cid = uid("pk"), pw = o.pw ?? 74; let s = `<clipPath id="${cid}"><rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}"/></clipPath><rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" fill="${M.doorS}"/><g clip-path="url(#${cid})">`;
  let i = 0; for (let x = x0; x < x1; x += pw, i++) { const w = pw - 2; s += fillP([[x + 2, y0], [x + w, y0], [x + w + jit(seed + i, 2), y1], [x + 2, y1]], i % 2 ? M.door : M.doorS, 0.95) + line([[x, y0], [x + jit(seed + i, 2), y1]], INK, 3.2, 0.8) + line([[x + pw * 0.3 + jit(seed + i + 4, 5), y0], [x + pw * 0.34 + jit(seed + i + 4, 6), y1]], M.doorS, 3, 0.45);
    for (const yy of o.nails ?? []) s += `<circle cx="${n(x + pw * 0.5)}" cy="${n(yy)}" r="4.4" fill="${M.doorRing}" stroke="${INK}" stroke-width="1.6"/>`; }
  s += LK.dabs([x0, y0, x1, y1], Math.round((x1 - x0) * (y1 - y0) / 3000), seed + 3, [M.doorS, M.door], 60, 5, 0.25) + `</g>`;
  return s;
}
// the wall-floor junction: skirting shadow
const skirt = (x0, x1, y) => `<path d="M${n(x0)},${n(y)}H${n(x1)}" stroke="${INK}" stroke-width="4" opacity=".8"/><rect x="${n(x0)}" y="${n(y - 12)}" width="${n(x1 - x0)}" height="12" fill="${INK}" opacity=".22"/>`;

// ---- the shared composer: room paintings give { room, fg, L, extra, cr:{x,y,k,dark}, at }; the cradle (back / cradleIn / front), the callbacks and the page are put together here
const FLAT = { cradleNight: { light: "NF" }, morning: { light: "MO" }, latch: { light: "EM" }, chairWide: { light: "NF" }, dogCorner: { light: "FH" }, bedroom: { light: "MK" } };
export function view(name, t = 0, opts = {}) {
  if (CSH.views[name]) return CSH.views[name](t, opts);
  const F = FLAT[name]; if (!F) return view3d(name, t, opts);
  const light = opts.light ?? F.light, thr = opts.threat ?? F.threat ?? LK.STATE[light] ?? 0; LK.mood(thr);
  const seed = opts.seed ?? 1, day = light === "MO" || light === "WW" || light === "DS", fire = opts.fire ?? ({ NF: 1, EM: lerp(0.6, 0.35, opts.ember ?? 0), MO: 0.8, IR: 0.15, FH: 0.45, MK: 0.4 }[light] ?? 0.6);
  const c = { name, seed, t, opts, light, day, fire, thr, at: {} };
  const R = { cradleNight: roomOne, morning: roomOne, latch: roomLatch, chairWide: roomChair, dogCorner: roomDog, bedroom: roomBed }[name](c);
  const at = c.at, cr = R.cr; let items = R.room + (R.behind ?? "");
  const Lb = cr ? ((R.Lback ?? "") + (R.Lback == null ? (R.L ?? "") : "")) : "", Lt = cr ? (R.Lback == null ? "" : (R.L ?? "")) : (R.L ?? "");
  if (cr) { const cg = cradleGeom(cr.st ?? {}); at.cradle = { x: cr.x, y: cr.y, k: cr.k }; at.hood = { x: cr.x + cg.hinge[0] * cr.k, y: cr.y + cg.hinge[1] * cr.k, k: cr.k };
    const cst = { rock: Math.sin(t * 2.1) * (opts.rock ?? 0), turn: opts.turn ?? 0, heat: opts.heat ?? 0, thread: opts.thread ?? (name === "cradleNight" || name === "morning" || name === "chairWide"), warm: cr.warm ?? (light === "NF" ? 0.6 : light === "EM" ? 0.35 : 0.2), hood: opts.hood !== 0, tl: opts.tl ?? 0, knot: opts.knot ?? 0, hoodOpen: opts.hoodOpen ?? 0, ...(cr.st ?? {}) };
    const dark = cr.dark ? (b) => `<g>${b}<rect x="0" y="0" width="${W}" height="${H}" fill="${M.cradleSh}" opacity="${cr.dark}" style="mix-blend-mode:multiply" clip-path="url(#${c.darkClip})"/></g>` : (b) => b;
    if (cr.dark) { c.darkClip = uid("dk"); items += `<clipPath id="${c.darkClip}"><path d="${cradleOutlineD(cr.x, cr.y, cr.k, cr.st ?? {})}"/></clipPath>`; }
    items += dark(PR.cradle(cr.x, cr.y, cr.k, { ...cst, part: "back" }, t)) + Lb;   // light goes UNDER the cradle's figure and the people: no light edge can cut a face or a bonnet (Fable 4 Dec, item 3b)
    if (opts.cradleIn) items += opts.cradleIn(at, c.cam, M);
    items += dark(PR.cradle(cr.x, cr.y, cr.k, { ...cst, part: "front" }, t)); }
  const cam = { flat: true, project: ([x, y]) => ({ x, y, s: 1, z: 1 }), depth: () => 1 }; c.cam = cam;
  const body = items + (R.after ?? "") + (R.fg ?? "") + (opts.behind ? opts.behind(at, cam, M) : "") + (opts.people ? opts.people(at, cam, M) : "") + (opts.over ? opts.over(at, cam, M) : "");
  const svg = body + Lt + (R.extra ?? "");
  const page = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${svg}${LK.grade()}${LK.vignette()}${LK.grain(seed + 5)}</svg>`;
  return { svg: page, back: items, light: (R.L ?? "") + (R.extra ?? ""), cam, at, k: at.cradle?.k, name };
}
// ------------------------------------------------------------------ cradleNight + morning = ref 2: fire left, window top right, cradle big in front
function roomOne(c) {
  const { seed, t, opts, day, light, fire, at, name } = c; let r = "";
  r += lime(0, 0, 941, 730, seed, M.wall, { np: 12 });
  r += fillP([[222, 230], [318, 190], [350, 440], [318, 700], [222, 700]], M.wallWarm, day ? 0.16 : 0.34);
  r += crackP(34, -6, 96, seed + 1, 0.4) + crackP(418, 60, 170, seed + 2, -0.55) + crackP(786, 590, 118, seed + 3, 0.2);
  r += lime(222, 430, 941, 710, seed + 5, M.wallHi, { cols: [M.dadoGround, M.wall, M.wallHi], np: 7, pa: 0.2 });
  r += crackP(850, 470, 120, seed + 4, 0.3, 3);
  r += dado(222, 941, 352, seed + 6, { off: 8 });
  // W1 (sky, moon, sill, frost, ferns) and the fingers
  const fingers = opts.fingers ?? (name === "cradleNight" ? 1 : 0), fxs = [657.5, 688.5, 719.5, 750.5], tips = [332, 340, 330, 336];
  r += windowAsset(seed + 10, { day });
  r += windowFrost(seed + 11, fingers > 0 ? fxs : []);
  r += fernP(584, 236, 84, -0.32, seed + 12) + fernP(918, 226, 92, 0.32, seed + 13) + fernP(896, 384, 112, 0.34, seed + 14) + fernP(838, 370, 60, 0.3, seed + 15, 2.6);
  if (fingers > 0) r += fingersP(seed + 20, fxs, tips, fingers);
  // the rowan sprig on a thread by the mantel (detail of love)
  { const nx = 304, ny = 150; let rs = `<circle cx="${nx}" cy="${ny}" r="3.4" fill="${M.ironColdS}" stroke="${INK}" stroke-width="1.6"/>` + line([[nx, ny], [nx + 2, ny + 24]], M.thread, 2.4); rs += line([[nx + 2, ny + 22], [nx - 3, ny + 70]], M.straw, 4) + line([[nx + 2, ny + 22], [nx + 12, ny + 62]], M.straw, 3.4) + line([[nx + 2, ny + 22], [nx + 22, ny + 52]], M.straw, 3);
    for (const [a, b] of [[-5, 74], [-9, 64], [2, 70], [9, 66], [14, 58], [20, 54], [-1, 60], [6, 78], [12, 72]]) rs += `<circle cx="${nx + a}" cy="${ny + b}" r="5" fill="${M.rowan}" stroke="${INK}" stroke-width="1.8"/>`; r += rs; }
  // floor, rug, skirting, hearth
  r += flags(0, 700, 941, 1700, seed + 8, 470, { depth: 700 }) + skirt(222, 941, 700);
  r += XF(668, 1396, 1, rugAsset(seed + 30));
  r += hearthAsset(seed + 40, { fire, t, ash: day });
  const fx = (x, y, k) => ({ x: x * FS, y: y * FS, k });
  at.w1 = fx(748, 80, 6.4); at.sill = fx(748, 240, 6.4); at.latch = fx(872, 120, 10); at.hearth = fx(58, 640, 9.5); at.hob1 = fx(100, 700, 9.5); at.fingers = fxs.map((x, i) => fx(x + 20, tips[i], 8));
  at.shadow = null;
  const hr = at.hearth; let Lback = "", L = "", extra = "";
  const wob = 1 + Math.sin(t * 7 + 1) * 0.015 + Math.sin(t * 11) * 0.01, RR = (a) => a.map((q) => q * wob);
  // all light sits UNDER the figure in the cradle (Lback): centred on the fire and the moon, outer ring alpha .10 at most; nothing crosses a face or a bonnet
  const fc = { x: 70 * FS, y: 660 * FS };
  if (!day) {
    Lback += LK.lightBlobs(fc.x, fc.y, RR(light === "EM" ? [300, 220, 130] : [420, 300, 180]), M.fireGlow, [0.1, 0.14, 0.2], 5, 0.9);
    Lback += LK.lightBlobs(fc.x + 150, 1560, RR([330, 170]), M.fireGlow, [0.1, 0.16], 6, 0.35);   // the fire's glow on the floor in front of the hearth
    Lback += LK.lightBlobs(822 * FS, 80 * FS, [190, 110], M.moonsq, [0.07, 0.12], 9, 1);
  } else {
    // morning: a warm trapezoid from the window over the hood top and the floor (M.spill, .22, screen); the fire is grey ash + 2 embers
    const sp = [[676, 96], [832, 304], [-194, 1436], [-698, 764]].map(([a, b]) => [a * FS, b * FS]);
    Lback += `<path d="${D(sp)}" fill="${M.spill}" opacity=".22" style="mix-blend-mode:screen"/>` + LK.lightBlobs(fc.x, fc.y + 60, [170, 90], M.fire, [0.07, 0.1], 5, 0.8);
  }
  return { room: XF(0, 0, FS, r), L, Lback, extra, cr: { x: 503.5, y: 1900, k: 16, st: { close: true, H: 98, hw: 27.3, tw: 3.5, rim: 10.6, ryl: 19.1, lean: 3.9, rockers: false, bind: 6.9, threadLen: 8.2 } } };
}
// ---- dresser (front elevation, 120 x 200 u, origin bottom centre): dark rack with plates 3 over 2, cupboard doors, knobs, a stapled plate
function dresserP(x, y, k, seed = 1) {
  const P = P2(x, y, k); let s = shape([P(-61, -202), P(61, -202), P(61, 0), P(-61, 0)], M.dresser, M.doorS, INK, seed, { raw: true, ink: 4, np: 2, pa: 0.4 });
  s += shape([P(-56, -194), P(56, -194), P(56, -98), P(-56, -98)], M.window, M.hearthS, INK, seed + 1, { raw: true, ink: 3, np: 2, pa: 0.5 });
  for (const yy of [-148, -100]) s += shape([P(-58, yy), P(58, yy), P(58, yy + 5), P(-58, yy + 5)], M.dresser, M.doorS, INK, seed + 2, { raw: true, ink: 3, np: 0 });
  for (let i = 0; i < 3; i++) s += PR.plate(x + (i - 1) * 26 * k, y - 160 * k, k, { seed: 20 + i });
  for (let i = 0; i < 2; i++) s += PR.plate(x + (i - 0.5) * 26 * k, y - 112 * k, k, { seed: 30 + i });
  s += shape([P(-61, -98), P(61, -98), P(61, -88), P(-61, -88)], M.dresser, M.doorS, INK, seed + 3, { raw: true, ink: 3.4, np: 0 });
  for (const sg of [-1, 1]) { s += shape([P(sg * 2 + (sg < 0 ? -56 : 2), -84), P(sg * 2 + (sg < 0 ? -2 : 56), -84), P(sg * 2 + (sg < 0 ? -2 : 56), -6), P(sg * 2 + (sg < 0 ? -56 : 2), -6)], M.dresser, M.doorS, INK, seed + 4 + sg, { raw: true, ink: 3, np: 1 });
    const kp = P(sg * 12, -46); s += `<circle cx="${n(kp[0])}" cy="${n(kp[1])}" r="${n(Math.max(3, 1.6 * k))}" fill="${M.shelf}" stroke="${INK}" stroke-width="2"/>`; }
  return s;
}
// ---- shelf (ref 4): lace-trimmed board on brackets, orange crock with red dots, pink jug, rowan + straw bunch; local px, board top-left (0,0) 330 wide
function shelfP(seed = 1) {
  let s = shape([[0, 0], [330, 0], [334, 22], [-4, 22]], M.shelf, M.shelfBr, INK, seed, { raw: true, ink: 3.4, np: 1 });
  let lace = []; for (let i = 0; i <= 11; i++) lace.push([i * 30, 22], [i * 30 + 15, 40]); lace.push([330, 22]); s += fillP(lace, M.shelfLace) + line(lace, INK, 2, 0.6);
  for (const x of [26, 290]) s += shape([[x - 8, 22], [x + 8, 22], [x + 8, 84], [x - 8, 56]], M.shelfBr, null, INK, seed + 2, { raw: true, ink: 3, np: 0 });
  s += shape(ell(70, -44, 44, 46, seed + 3, 16, 0.03), M.crock, M.crockDot, INK, seed + 3, { raw: true, smooth: true, ink: 3.6, np: 1, in: [[-16, -50], [16, -50], [0, -24], [-26, -30], [26, -30]].map(([a, b]) => `<circle cx="${70 + a}" cy="${-44 + b + 8}" r="5" fill="${M.crockDot}"/>`).join("") });
  s += shape(ell(190, -38, 32, 40, seed + 4, 14, 0.03), M.jugPink, M.shelfBr, INK, seed + 4, { raw: true, smooth: true, ink: 3.6, np: 1 }) + shape([[180, -74], [200, -74], [196, -62], [184, -62]], M.jugPink, null, INK, seed + 5, { raw: true, ink: 3, np: 0 });
  return s;
}
const rowanBunch = (x, y, seed) => { let s = `<circle cx="${x}" cy="${y}" r="4" fill="${M.ironColdS}" stroke="${INK}" stroke-width="1.8"/>` + line([[x, y], [x, y + 20]], M.thread, 2.6);
  for (let i = 0; i < 12; i++) s += line([[x, y + 20], [x + jit(seed + i, 20), y + 20 + 70 + hash(seed + i + 3) * 36]], M.straw, 3.6);
  for (let i = 0; i < 9; i++) s += `<circle cx="${n(x + jit(seed + i + 9, 16))}" cy="${n(y + 60 + hash(seed + i + 4) * 60)}" r="6.4" fill="${M.rowan}" stroke="${INK}" stroke-width="2"/>`; return s; };
const strawNest = (cx, cy, rx, ry, seed, N = 130) => { let s = shape(ell(cx, cy, rx, ry, seed, 18, 0.05), M.thatchS, null, INK, seed, { raw: true, smooth: true, ink: 3.4, np: 0 }); for (let i = 0; i < N; i++) { const a = hash(seed + i * 3) * Math.PI * 2, rr = Math.sqrt(hash(seed + i * 3 + 1)), x = cx + Math.cos(a) * rx * rr, y = cy + Math.sin(a) * ry * rr, L = 24 + 30 * hash(seed + i); s += line([[x - L * 0.5, y + jit(seed + i, 5)], [x + L * 0.5, y + jit(seed + i + 7, 5)]], [M.straw, M.thatch, M.thatchTip, M.thatchS][i % 4], 4.4, 0.95); } return s; };
const contact = (x, y, rx, ry) => `<path d="${smooth(ell(x, y, rx, ry, 5, 18, 0.03))}" fill="${INK}" opacity=".32"/>`;
const finishLight = (c, fx, fy, rr, col = M.fireGlow, al = [0.1, 0.14, 0.2]) => { const wob = 1 + Math.sin(c.t * 7 + 1) * 0.015 + Math.sin(c.t * 11) * 0.01; return LK.lightBlobs(fx, fy, rr.map((q) => q * wob), col, al, 5, 0.9); };
// ------------------------------------------------------------------ latch: W1 from inside, close; the latch bar lifts, four grey fingers on the outer sill behind the panes
function roomLatch(c) {
  const { seed, opts, t, at } = c; let r = lime(0, 0, 1080, 1920, seed, M.wall, { np: 16 });
  r += crackP(70, -10, 240, seed + 1, 0.3, 5) + crackP(990, 1470, 320, seed + 2, -0.3, 5) + crackP(120, 1560, 300, seed + 3, 0.2, 5);
  const O = [[60, 330], [1020, 330], [1020, 1580], [60, 1580]], I = [[190, 470], [890, 470], [890, 1400], [190, 1400]], q = (a, b, cc, d, f, tn, sd) => shape([a, b, cc, d], f, tn, INK, seed + sd, { raw: true, ink: 4.4, np: 1, pa: 0.3 });
  r += q(O[0], O[1], I[1], I[0], M.reveal, M.revealS, 4) + q(O[0], I[0], I[3], O[3], M.reveal, M.revealS, 5) + q(O[1], I[1], I[2], O[2], M.revealS, M.reveal, 6);
  // the sky square with the moon
  const cid = uid("lt"); r += `<clipPath id="${cid}"><rect x="190" y="470" width="700" height="930"/></clipPath><rect x="190" y="470" width="700" height="930" fill="${M.skyNight}"/><g clip-path="url(#${cid})">` + [[230, 640, 240], [330, 700, 160], [260, 1060, 200]].map(([x, y, w]) => line([[x, y], [x + w, y + 3]], M.moonS, 7, 0.28)).join("");
  r += shape(ell(740, 640, 88, 88, 33, 26, 0.01), M.moon, M.moonS, INK, 33, { raw: true, smooth: true, ink: 4, np: 0, in: [[704, 676, 22], [770, 600, 16], [756, 680, 12], [690, 610, 12]].map(([a, b, rr]) => `<path d="${smooth(ell(a, b, rr, rr * 0.9, a, 9, 0.1))}" fill="${M.moonS}" opacity=".5"/>`).join("") });
  // outer sill and the fingers hooked over it
  r += blk(150, 1330, 780, 80, M.sill, M.revealS, seed + 7, { ink: 4, np: 2 });
  const fxs = [657.5, 688.5, 719.5, 750.5], tips = [332, 340, 330, 336];
  r += `<clipPath id="${cid}f"><rect x="190" y="1100" width="700" height="300"/></clipPath><g clip-path="url(#${cid}f)">` + XF(-1212, 754, 2.4, fingersP(seed + 20, fxs, tips, opts.fingers ?? 1)) + `</g>`;
  r += XF(-1212, 754, 2.4, windowFrost(seed + 11, fxs).replace(/<path/g, "<path"));
  r += `</g>`;
  // casement: stiles, rails, mullion; frost ferns on the glass corners
  const bars = [[190, 470, 54, 930], [836, 470, 54, 930], [190, 470, 700, 54], [190, 1346, 700, 54], [540, 470, 56, 930], [190, 920, 700, 44]];
  r += `<g clip-path="url(#${cid})">` + XF(0, 0, 1, [[250, 1330, 190, -0.3], [840, 1340, 210, 0.25], [250, 900, 120, -0.2], [840, 915, 150, 0.3], [610, 1330, 140, 0.2], [630, 900, 110, -0.25]].map(([x, y, l, ln], i) => fernP(x, y, l, ln, seed + 40 + i, 5.5)).join("")) + `</g>`;
  bars.forEach(([x, y, w, h], i) => { r += blk(x, y, w, h, M.sill, M.revealS, seed + 50 + i, { ink: 4.4, np: 2, pa: 0.3, c: 5 }); });
  for (let i = 0; i < 5; i++) r += `<circle cx="${n(36 + (i % 2) * 8)}" cy="${n(520 + i * 62)}" r="4" fill="${INK}" opacity=".7"/>`;
  const lift = opts.latch ?? 0; r += PR.latch(240, 942, 22, { lift });
  at.w1 = { x: 540, y: 935, k: 25 }; at.latch = { x: 240, y: 942, k: 22 }; at.sill = { x: 540, y: 1340, k: 25 }; at.hearth = { x: -200, y: 1500, k: 9.5 };
  const L = LK.lightBlobs(560, 880, [440, 280], M.moonsq, [0.1, 0.16], 9, 1) + finishLight(c, -60, 1700, c.light === "EM" ? [300, 220, 130].map((q) => q * (1 - 0.3 * (opts.ember ?? 0))) : [420, 300, 180]);
  return { room: r, L, cr: null };
}
// ------------------------------------------------------------------ chairWide: the gable wall in the moon patch, the dying fire left, her chair foreground left, the cradle behind right
function roomChair(c) {
  const { seed, t, opts, day, fire, at } = c, S = 0.85, tx = -30, ty = 237; let r = "";
  const wall = lime(0, 0, 1340, 700, seed, M.wall, { np: 12 }) + fillP([[222, 230], [330, 190], [380, 440], [330, 700], [222, 700]], M.wallWarm, 0.36)
    + crackP(500, 30, 200, seed + 2, -0.4) + crackP(980, 80, 220, seed + 3, 0.3) + lime(222, 430, 1340, 710, seed + 5, M.wallHi, { cols: [M.dadoGround, M.wall, M.wallHi], np: 8, pa: 0.2 }) + dado(222, 1340, 352, seed + 6, { off: 8 })
    + flags(0, 700, 1340, 1990, seed + 8, 560, { depth: 700 }) + skirt(222, 1340, 700) + XF(210, 1500, 1.4, rugAsset(seed + 30)) + hearthAsset(seed + 40, { fire, t });
  r += XF(tx, ty, S, wall);
  r = XF(tx, ty, S, wall) + thatchPaint(0, 0, 1080, 215, seed + 50, { eave: true, rh: 52 }) + beam(-10, 238, 1090, 246, 34, seed + 51) + [260, 640, 960].map((x, i) => beam(x, 40, x + 36, 240, 28, seed + 52 + i)).join("");
  // moon patch on the gable (the light of W1) and the fairy shadows
  const sh = opts.shadows ?? 0, patch = [[520, 330], [980, 300], [1010, 800], [500, 840]]; let extra = "";
  at.shadow = [500, 300, 510, 540];
  { const cid = uid("sp"); extra += `<clipPath id="${cid}"><path d="${D(patch)}"/></clipPath><path d="${D(patch)}" fill="${M.moonsq}" opacity="${n(0.2 + 0.14 * sh)}" style="mix-blend-mode:screen"/><g clip-path="url(#${cid})" opacity="${n(sh)}">`;
    for (let f = 0; f < 3; f++) { const bx = 590 + f * 150, sw = Math.sin(t * 1.1 + f * 2.1) * 8, sp = [[bx, 300], [bx + 8 + sw * 0.4, 440], [bx - 4 + sw, 580], [bx + 14 + sw * 1.5, 700], [bx + 6 + sw * 2, 800]];
      extra += `<path d="${LK.taper(sp, 40, 16, 12, 40 + f)}" fill="${M.wallS}" opacity=".92"/>` + `<path d="${smooth(ell(bx + 8 + sw * 2, 770, 26, 40, 50 + f, 10, 0.05, 0.2))}" fill="${M.wallS}" opacity=".92"/>`;
      for (const sg of [-1, 1]) extra += `<path d="${LK.taper([[bx + sw, 560], [bx + sg * 50 + sw, 590 - sg * 8], [bx + sg * 100 + sw * 2, 640 + sg * 6]], 14, 4, 0, 60 + f)}" fill="${M.wallS}" opacity=".92"/>`; }
    extra += `</g>`; }
  // furniture and the cradle behind
  r += contact(790, 1420, 300, 36);
  r += PR.basket(430, 1745, 11);
  c.chairSvg = contact(300, 1745, 190, 30) + PR.chair(300, 1745, 11, {});
  at.chair = { x: 300, y: 1745 - 42 * 11, k: 11 }; at.hearth = { x: (58 + 0) * S + tx + 30, y: 640 * S + ty, k: 8 }; at.hob1 = { x: 100 * S + tx, y: 700 * S + ty, k: 8 };
  const L = finishLight(c, at.hearth.x + 40, at.hearth.y - 30, c.light === "EM" ? [300 - 120 * (opts.ember ?? 0), 220 - 90 * (opts.ember ?? 0), 130 - 50 * (opts.ember ?? 0)] : [420, 300, 180]);
  return { room: r + extra, fg: "", chairOver: true, L, extra: "", cr: { x: 790, y: 1430, k: 9.5, warm: 0.35 }, after: c.chairSvg };   // the moon patch + fairy shadows are ON the wall, behind the cradle and people
}
// ------------------------------------------------------------------ dogCorner: dresser end + straw bed at right, the cradle hood dark far left by the ember
function roomDog(c) {
  const { seed, t, opts, at } = c; let r = lime(0, 0, 1080, 1300, seed, M.wall, { np: 12 });
  r += crackP(120, 240, 240, seed + 2, 0.3) + crackP(560, 230, 200, seed + 3, -0.3);
  r += XF(0, 770, 1.25, dado(0, 900, 0, seed + 6, { off: 10 })) + lime(0, 860, 1080, 1300, seed + 5, M.wallHi, { cols: [M.dadoGround, M.wall, M.wallHi], np: 8, pa: 0.2 });
  r += flags(0, 1250, 1080, 1960, seed + 8, 560, { depth: 560, h0: 80, w0: 150 }) + skirt(0, 1080, 1250);
  r += thatchPaint(0, 0, 1080, 230, seed + 50, { eave: true, rh: 60 }) + beam(-10, 252, 1090, 262, 36, seed + 51) + [200, 700].map((x, i) => beam(x, 30, x + 30, 252, 26, seed + 52 + i)).join("");
  // shelf with crock + jug, rowan under it (W3 side)
  r += XF(40, 520, 1, shelfP(seed + 60) + rowanBunch(250, 40, seed + 61));
  r += `<ellipse cx="560" cy="1290" rx="520" ry="30" fill="${INK}" opacity=".18"/>`;
  r += contact(720, 1290, 330, 30) + dresserP(720, 1290, 6.2, seed + 70);
  r += strawNest(780, 1620, 270, 120, seed + 80); at.dog = { x: 780, y: 1620, k: 9 };
  at.hearth = { x: -150, y: 1400, k: 9.5 };
  const L = LK.lightBlobs(10, 1340, [300, 200, 110], M.ember, [0.1, 0.16, 0.24], 5, 0.9) + LK.lightBlobs(940, 520, [260, 170], M.moonsq, [0.06, 0.1], 9, 1);
  return { room: r, L, cr: { x: 230, y: 1450, k: 8.4, dark: 0.55, warm: 0.3 } };
}
// ------------------------------------------------------------------ bedroom: plank partition with the door crack of moon, the box bed (left), the end wall + W2 (right)
function roomBed(c) {
  const { seed, t, opts, at } = c; let r = thatchPaint(0, 0, 1080, 250, seed + 50, { eave: true, rh: 60 }) + beam(-10, 270, 1090, 280, 38, seed + 51) + [150, 520, 900].map((x, i) => beam(x, 30, x + 34, 270, 28, seed + 52 + i)).join("");
  r += planks(0, 290, 1080, 1250, seed + 3, { pw: 92, nails: [420, 1080] });
  r += lime(800, 290, 1080, 1250, seed + 4, M.wall, { np: 8 }) + `<path d="M800,290V1250" stroke="${INK}" stroke-width="6"/>`;
  r += XF(800, 700, 1.3, dado(0, 300, 0, seed + 6, { h: 74 }));
  // W2 on the end wall: reveal, night sky, moon bar
  r += blk(830, 450, 250, 330, M.reveal, M.revealS, seed + 7, { ink: 4, np: 0 }) + `<rect x="870" y="490" width="210" height="250" fill="${M.skyNight}" stroke="${INK}" stroke-width="4"/>` + line([[890, 560], [1000, 562]], M.moonS, 5, 0.3) + shape(ell(1020, 540, 24, 24, 3, 14, 0.02), M.moon, M.moonS, INK, 3, { raw: true, smooth: true, ink: 3, np: 0 });
  r += blk(810, 770, 280, 28, M.sill, M.revealS, seed + 8, { ink: 4, np: 1 });
  // the door in the partition, crack of moon along its right edge
  r += blk(420, 430, 270, 820, M.door, M.doorS, seed + 9, { ink: 5, np: 3, c: 8, in: [0, 1, 2].map((i) => line([[420 + 90 * (i + 1), 430], [420 + 90 * (i + 1), 1250]], INK, 3, 0.7)).join("") });
  for (const y of [520, 780, 1080]) r += blk(420, y, 190, 36, M.door, M.doorS, seed + 10 + y, { ink: 3.6, np: 0 }) + `<circle cx="446" cy="${y + 18}" r="6" fill="${M.doorRing}" stroke="${INK}" stroke-width="1.6"/>`;
  r += `<circle cx="640" cy="860" r="34" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="640" cy="860" r="34" fill="none" stroke="${M.doorRing}" stroke-width="7"/>`;
  r += `<path d="M694,444 V1250" stroke="${M.moonsq}" stroke-width="12"/><path d="M688,440 V1252M700,440 V1252" stroke="${INK}" stroke-width="3.6"/>`;
  // floor (planks) + the moon spill through the crack
  r += flags(0, 1250, 1080, 1960, seed + 8, 560, { depth: 640, h0: 80, w0: 150 }) + skirt(0, 1080, 1250);
  r += fillP([[696, 1250], [716, 1250], [760, 1920], [620, 1920]], M.moonsq, 0.34);
  // the box bed: panel with arched cut-outs, patchwork quilt over the top
  const qc = [M.rug, M.rugS, M.dadoBand, M.shelf, M.crock, M.dadoGround];
  r += contact(210, 1560, 300, 34) + blk(-40, 920, 520, 640, M.wood, M.woodS, seed + 20, { ink: 5, np: 3, c: 10 });
  for (let i = 0; i < 3; i++) r += shape([[-10 + i * 160, 1500], [-10 + i * 160, 1160], [10 + i * 160, 1100], [60 + i * 160, 1080], [110 + i * 160, 1100], [130 + i * 160, 1160], [130 + i * 160, 1500]], M.woodS, M.wood, INK, seed + 21 + i, { raw: true, ink: 4, np: 1 });
  r += shape([[-40, 920], [480, 920], [470, 800], [-40, 790]], M.rug, M.rugS, INK, seed + 25, { raw: true, ink: 4, np: 1 });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) r += fillP([[-34 + i * 88, 800 + j * 62 + 4], [-34 + i * 88 + 82, 800 + j * 62 + 2], [-34 + i * 88 + 82, 800 + j * 62 + 58], [-34 + i * 88, 800 + j * 62 + 60]], qc[(i * 2 + j * 3) % 6], 0.95);
  at.door = { x: 555, y: 1250, k: 9.5 }; at.bed = { x: 210, y: 800, k: 9.5 }; at.hearth = { x: -300, y: 1000, k: 9.5 };
  const L = LK.lightBlobs(955, 600, [330, 200], M.moonsq, [0.1, 0.16], 9, 1) + LK.lightBlobs(700, 1000, [220, 130], M.moonsq, [0.06, 0.1], 9, 1) + LK.lightBlobs(-60, 1500, [260, 150], M.ember, [0.1, 0.18], 5, 0.9);
  return { room: r, L, cr: null };
}
export const page = (r) => r.svg;

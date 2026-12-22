// The Black-Eyed Children: THE HALL (S1, 21 Dec 2026). One American hall (2.4 x 7 m), warm, small, loved; drawn through the world camera in every view.
// Painted-picture look: faded leaf wallpaper in two-tone stripes, green wainscot, plank floor, brass, a braided rug. Colours ONLY from LB.M / LB.E (mix of keys is the only colour maths).
// ============================== USAGE ==============================
//   import * as BH from "./legend-bek-hall.mjs"; import * as LB from "./legend-bek-look.mjs"; import * as BW from "./legend-bek-world.mjs";
//   per frame:  LB.resetIds() + stock resetIds() ONCE; LB.mood(...) FIRST (hall never sets the mood unless o.mood is given); S = BH.hall(view, t, o)
//   ONE <svg> with LB.defs(), in this order:
//     outside (S2: snow, porch, sky)  ->  S.floor  ->  S.back  ->  door leaf / window / casings (S2)  ->  S.chart  ->  S.mid  ->  people  ->  S.front  ->  S.light (screen)  ->  LB.grade() -> LB.vignette() -> LB.grain(seed)
//   S.floor = planks + braided rug + snow blown in (flat on the floor: a person's feet stand on it).   S.back = ceiling, walls (TRUE HOLES at the front door and window), stairs, back door, closet door, wall things,
//   boots, sled, lamps, and (o.room) the warm / cool room shading.   S.chart = the height chart on the NORTH door casing (marks only): the casing is S2's, so draw S.chart right AFTER the casings.
//   S.mid = items nearer than o.split cm to the camera (default none: empty); S.front = items nearer than 90 cm (drawn after people; an item whose screen box would cover a face spot of THIS view is left out).
//   S.light = screen-blend layer (lamp patches on the walls, floor pools, bulbs, moon path, dust motes). No radial glow behind the lamps.
//   view     a BW view NAME or a view object (BW.view(name) / BW.lerpView(a, b, u)); view.cut is honoured: "north" = no north wall or things on it; "front" = no front wall piece north of the door / above / around the
//            window (the south strip stays; seen from outside its inside face is culled); "closet" / "closetSlit" = no closet door (a true hole in the east wall: S3 draws the inside); "windowFrame" is S2's.
//   t        seconds (lamp flicker <= 3 % in the light layer only, dust, wind swing). Nothing else moves: no swimming.
//   o.lamps  [l1, l2, l3] 0..1 (default [1,1,1]): each lamp lights its own wall patch, floor pool and the shade (stepped, 1/24) of the surfaces round it. They go out L1 -> L2 -> L3 (toward the closet camera).
//   o.moon   0..1 (default 0): the moon from the open door: a blue floor path from the door (y 104..196) to the closet, a cool lift on the surfaces near the door. Set 1 when the lamps are out.
//   o.snowIn 0..1 (default 0): snow blown over the floor from the door sill (flat patches, thickest on the moon path). Shots 27-35.
//   o.wind   0..1 (default 0): the child's drawing, the mittens and the two coats swing a little (period ~2.6 s).
//   o.knob   0..1 (default 0): the brass knob of the back door in the north wall turns (0 .. 55 deg); shot 9.   o.closet 0..1 (default 0): the closet door swings open into the hall (0 shut .. 1 = 100 deg).
//   o.split  cm (default 0 = none)   o.mood  a LB.mood() argument, only if given   o.room false = no lightRoom shading   o.dress false = no dressSet marks (wood / plaster / weave)   o.max 1 = marks budget factor (default 1)
//   o.chartInBack true = draw the chart into S.back (only when S2 draws no casing)
//   Returns { back, floor, mid, front, chart, light, at, cam, k, view, name, faces }.
//     k(x, y, h = 0) = px per cm at a plan point.   at.<name> = { x, y, s (px per cm), z (depth cm) } screen points:
//       boots[0..2] (at [26,92] [30,82] [34,73], h 0), sled (46, 232, h 40), chart (2, 99, 100), drawing, gloves (the dish), hook (Mom's EMPTY hook), hookA / hookB (the two full ones), clock, leaf, phone (PLAN.PHONE.at),
//       L1 L2 L3, knob (back door knob), closetDoor (700, 80, 100), newel (stair post top), stairTop (536, 199, 209), rug, doorway (0, 150, 100), window (0, 51, 135), moonPath (350, 115, 0).
//   What the CALLER must still add: the front door leaf, chain, bolt, casings, window, porch, outside snow (S2); the inside of the closet (S3); telephone + anything in a hand (P1); people (castShadow for each, S.light after them).
//   Marks: dressSet (wood grain, plaster, weave) runs on S.floor and S.back for the palette keys of this hall; the budget is ~170 KB of marks at o.max 1 (set o.max .5 in a heavy frame).
// Deterministic: hash seeds + t only. Size: each frame <= 250 KB of svg (printed by the proof sheet).
import * as BW from "./legend-bek-world.mjs";
import * as LB from "./legend-bek-look.mjs";
import { floorPool } from "./folklore/light.mjs";
import { dressSet, softLight, lightRoom, motes } from "./folklore/finish.mjs";
const { M, E, n, lerp, clamp, hash, mix, INK } = LB;
const P0 = BW.PLAN, X1 = P0.X1, Y1 = P0.Y1, CEIL = P0.CEIL, ST = P0.STAIRS, SLOPE = ST.rise / ST.run, STAIR_END = ST.x0 + ST.n * ST.run;
const LAMPS3 = [P0.LAMPS.L1.at, P0.LAMPS.L2.at, P0.LAMPS.L3.at], D2R = Math.PI / 180, LR = 330, WH = 92;

// ---------------------------------------------------------------- per-call state
let CAM, CC, T = 0, LAMP = [1, 1, 1], MOON = 0, WIND = 0, AMB = 0.6, CUT = [], OUT = [], SEQ = 0, KM = {}, SPR = "", VNAME = "";
const pr = (p) => CAM.project(p), polyS = (P3, zn = 14) => CAM.poly(P3, zn), dp = (p) => CAM.depth(p);
const D = (q) => (q.length < 3 ? "" : "M" + q.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z");
const seen = (q) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of q) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); } return c > -60 && a < 1140 && d > -60 && b < 1980; };
const lnw = (s) => clamp(s * 0.4, 0.8, 3.2);
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mid3 = (P3) => [0, 1, 2].map((i) => P3.reduce((a, p) => a + p[i], 0) / P3.length);
const add = (rank, z, svg, bb) => { if (svg) OUT.push({ rank, z, svg, bb, seq: SEQ++ }); };
const smoothD = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }); return `M${n(m[m.length - 1][0])},${n(m[m.length - 1][1])}` + a.map((p, i) => `Q${n(p[0])},${n(p[1])} ${n(m[i][0])},${n(m[i][1])}`).join("") + "Z"; };
const inkp = (d, w, seed) => (w > 1.5 ? LB.ink(d, w, seed) : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(w)}" stroke-opacity=".85" stroke-linejoin="round" stroke-linecap="round"/>`);
const reg = (hex, kind, max) => { KM[hex.toLowerCase()] = max ? { kind, max } : kind; return hex; };

// ---------------------------------------------------------------- light: lv(P, nr) in [AMB, 1]; stepped 1/24 (hand-painted bands, no gradient)
function moonAt(P, nr) {
  if (nr && nr[2] > 0.5) { const yc = 150 - 0.1 * P[0], w = 46 + 0.014 * P[0], d = Math.abs(P[1] - yc); return d < w * 0.6 ? 1 : d < w ? 0.65 : d < w * 1.5 ? 0.25 : 0.08; }
  return clamp(1 - Math.hypot(P[0], P[1] - 150, P[2] - 100) / 380) * 0.5;
}
function lv(P, nr) {
  let a = 0;
  for (let i = 0; i < 3; i++) {
    if (!LAMP[i]) continue; const Lp = LAMPS3[i], d = [Lp[0] - P[0], Lp[1] - P[1], Lp[2] - P[2]], L = Math.hypot(d[0], d[1], d[2]) + 1e-6, nd = nr ? Math.max(0, dot3(nr, d) / L) : 0.6;
    a += LAMP[i] * clamp((0.3 + 0.7 * nd) * (1 - L / LR)) ** 0.9;
  }
  const m = MOON > 0 ? MOON * moonAt(P, nr) : 0;
  return Math.round(clamp(AMB + (1 - AMB) * clamp(a * 0.9 + m)) * 24) / 24;
}
// base colour shaded at a point: dark side = the base pulled toward the night blue; hex registered for dressSet under `kind`
function sh(base, P, nr, kind, max) { const l = lv(P, nr), col = mix(mix(mix(base, M.dado, 0.3), M.tree, 0.3), base, l); if (kind) reg(col, kind, max); return col; }
const quad = (P3, fill, sw = 0.8, stroke) => { const q = polyS(P3); return q.length > 2 && seen(q) ? `<path d="${D(q)}" fill="${fill}" stroke="${stroke ?? fill}" stroke-width="${sw}" stroke-linejoin="round"/>` : ""; };

// ---------------------------------------------------------------- the four walls (+ the stair-end wall): P(u, h) -> plan point
const WL = {
  south: { P: (u, h) => [u, Y1, h], nr: [0, -1, 0], lo: (u) => (u < ST.x0 ? 0 : u < STAIR_END ? (u - ST.x0) * SLOPE : 0), brk: [ST.x0, 465, STAIR_END] },
  north: { P: (u, h) => [u, 0, h], nr: [0, 1, 0], lo: () => 0, brk: [] },
  east: { P: (u, h) => [X1, u, h], nr: [-1, 0, 0], lo: () => 0, brk: [] },
  front: { P: (u, h) => [0, u, h], nr: [1, 0, 0], lo: () => 0, brk: [] },
  stairEnd: { P: (u, h) => [STAIR_END, u, h], nr: [1, 0, 0], lo: () => 0, brk: [] },
};
const wallSeen = (wl) => dot3(wl.nr, [CC[0] - wl.P(0, 0)[0], CC[1] - wl.P(0, 0)[1], 0]) > 0;
const wS = (wl, u, h) => pr(wl.P(u, h)).s;
// local-plane point shifted `off` cm into the room
const wp = (wl, u, h, off = 0) => { const p = wl.P(u, h); return [p[0] + wl.nr[0] * off, p[1] + wl.nr[1] * off, p[2] + wl.nr[2] * off]; };

// sprig symbol (one per frame; instances are <use> with the exact affine of the wall point): stem + 3 pairs + tip leaf, 18 cm tall, local y up
function sprigDef() {
  const id = LB.uid("sp"); let d = "M0,0Q.55,9 0,18Q-.55,9 0,0Z";
  for (const [y, s] of [[3.5, 1], [3.5, -1], [7.5, -1], [7.5, 1], [11.5, 1], [11.5, -1]]) d += `M0,${y}Q${s * 2.3},${y - 0.5} ${s * 3.9},${y + 2.8}Q${s * 1.3},${y + 2.6} 0,${y}Z`;
  d += "M0,15.5Q1.8,16.5 0,21Q-1.8,16.5 0,15.5Z";
  SPR = `<defs><symbol id="${id}" overflow="visible"><path d="${d}"/></symbol></defs>`; return id;
}
function paintWall(wl, R, id) {
  const { u0, u1, h0, h1 } = R, lo = wl.lo, wtF = (u) => Math.min(249, lo(u) + WH), ceil = Math.min(h1, 249);
  const cuts = [u0, ...wl.brk.filter((b) => b > u0 && b < u1), u1]; let s = "";
  for (let c = 0; c + 1 < cuts.length; c++) {
    const a = cuts[c], b = cuts[c + 1], wb = (u) => Math.max(h0, lo(u)), wt = (u) => Math.min(h1, wtF(u));
    // wainscot: beadboard slats 12 cm, green; a cap rail and a skirting board in chunks
    if (wt(a) > wb(a) + 0.5 || wt(b) > wb(b) + 0.5) {
      const ns = Math.max(1, Math.ceil((b - a) / 12));
      for (let k = 0; k < ns; k++) {
        const ua = lerp(a, b, k / ns), ub = lerp(a, b, (k + 1) / ns), c0 = wl.P((ua + ub) / 2, (wb(ua) + wt(ub)) / 2), tone = hash(ua * 3.1 + h0 + wl.P(0, 0)[1] + 7);
        const base = mix(M.door, M.doorT, tone * 0.45), col = sh(base, c0, wl.nr, "wood", 60);
        s += quad([wl.P(ua, wb(ua)), wl.P(ub, wb(ub)), wl.P(ub, wt(ub)), wl.P(ua, wt(ua))], col, lnw(wS(wl, ua, 60)) * 0.8, mix(col, M.trimL, 0.45));
      }
      const nch = Math.max(1, Math.ceil((b - a) / 110));
      for (let k = 0; k < nch; k++) {
        const ua = lerp(a, b, k / nch), ub = lerp(a, b, (k + 1) / nch), cm = wl.P((ua + ub) / 2, 50);
        if (h0 <= 0.01) s += quad([wl.P(ua, lo(ua)), wl.P(ub, lo(ub)), wl.P(ub, lo(ub) + 9), wl.P(ua, lo(ua) + 9)], sh(M.door, cm, wl.nr, "wood", 80), 1, M.doorT);
        if (wtF(a) <= h1 + 0.01) s += quad([wl.P(ua, wtF(ua)), wl.P(ub, wtF(ub)), wl.P(ub, wtF(ub) + 3.2), wl.P(ua, wtF(ua) + 3.2)], sh(mix(M.trim, M.brass, 0.18), cm, wl.nr, "wood", 60), 1, M.trimL);
      }
    }
    // wallpaper: stripes 16 cm (wall / wallStripe), vertical bands for the light steps, faded leaf sprigs on the light stripes
    const pb = (u) => Math.max(h0, wtF(u) + (h0 <= 0.01 || wtF(u) >= h0 ? 3.2 : 0)), seamsA = Math.floor(a / 16), seamsB = Math.ceil(b / 16);
    for (let k = seamsA; k < seamsB; k++) {
      const sa = Math.max(a, k * 16), sb = Math.min(b, (k + 1) * 16); if (sb - sa < 0.2) continue;
      const lo0 = Math.max(pb(sa), h0), lo1 = Math.max(pb(sb), h0); if (ceil <= Math.max(lo0, lo1) + 0.5) continue;
      const s0 = wS(wl, (sa + sb) / 2, 150), nb = s0 > 0.9 ? 4 : s0 > 0.45 ? 2 : 1, edges = nb === 4 ? [0, 130, 170, 210, 999] : nb === 2 ? [0, 160, 999] : [0, 999], odd = k & 1;
      const base = odd ? mix(M.wallStripe, M.bCream, 0.1) : mix(M.wall, M.wallLeaf, 0.3);
      for (let j = 0; j < nb; j++) {
        const bLo = edges[j], bHi = Math.min(edges[j + 1], ceil), l0 = Math.max(lo0, bLo), l1 = Math.max(lo1, bLo); if (bHi <= Math.max(l0, l1) + 0.4) continue;
        const col = sh(base, wl.P((sa + sb) / 2, (Math.max(l0, l1) + bHi) / 2), wl.nr, "plaster", 40);
        s += quad([wl.P(sa, l0 - (j ? 0.6 : 0)), wl.P(sb + 0.25, l1 - (j ? 0.6 : 0)), wl.P(sb + 0.25, bHi), wl.P(sa, bHi)], col, 0.8);
      }
      if (odd && s0 > 0.3) {
        const uc = (sa + sb) / 2; if (sb - sa < 14) continue;
        for (let r = 0; ; r++) {
          const hh = 104 + 26 * r + (k >> 1 & 1) * 13; if (hh + 20 > ceil) break; if (hh < Math.max(pb(sa), pb(sb)) + 4 || hh < h0 + 3) continue;
          const o3 = wp(wl, uc, hh, 0.05), q0 = pr(o3), qu = pr(wp(wl, uc + 1, hh, 0.05)), qv = pr(wp(wl, uc, hh + 1, 0.05)); if (dp(o3) < 20 || !seen([[q0.x, q0.y]])) continue;
          const lc = sh(M.wallLeaf, o3, wl.nr), face = mix(sh(M.wallStripe, o3, wl.nr), lc, 0.62);
          s += `<use href="#${id}" transform="matrix(${n(qu.x - q0.x)} ${n(qu.y - q0.y)} ${n(qv.x - q0.x)} ${n(qv.y - q0.y)} ${n(q0.x)} ${n(q0.y)})" fill="${face}"/>`;
        }
      }
    }
    // crown strip at the ceiling
    if (h1 >= 255) { const nch = Math.max(1, Math.ceil((b - a) / 90)); for (let k = 0; k < nch; k++) { const ua = lerp(a, b, k / nch), ub = lerp(a, b, (k + 1) / nch); s += quad([wl.P(ua, 249), wl.P(ub, 249), wl.P(ub, 255), wl.P(ua, 255)], sh(mix(M.ceil, M.trim, 0.2), wl.P((ua + ub) / 2, 252), wl.nr, "wood", 40), 1, M.ceilT); } }
  }
  return s;
}
// the wall of the plan with its true holes: pieces [u0, u1, h0, h1]
function frontPieces() {
  const Dr = P0.DOOR, Wn = P0.WINDOW, north = [[0, Wn.y0, 0, 255], [Wn.y0, Wn.y1, 0, Wn.h0], [Wn.y0, Wn.y1, Wn.h1, 255], [Wn.y1, Dr.y0, 0, 255], [Dr.y0, Dr.y1, Dr.h, 255]];
  return { north, south: [[Dr.y1, Y1, 0, 255]] };
}

// ---------------------------------------------------------------- boxes and balls (props, stairs)
function box3(x0, x1, y0, y1, h0, h1, base, o = {}) {
  const F = [[[x0, y0, h0], [x1, y0, h0], [x1, y0, h1], [x0, y0, h1], [0, -1, 0]], [[x0, y1, h0], [x1, y1, h0], [x1, y1, h1], [x0, y1, h1], [0, 1, 0]], [[x0, y0, h0], [x0, y1, h0], [x0, y1, h1], [x0, y0, h1], [-1, 0, 0]],
    [[x1, y0, h0], [x1, y1, h0], [x1, y1, h1], [x1, y0, h1], [1, 0, 0]], [[x0, y0, h1], [x1, y0, h1], [x1, y1, h1], [x0, y1, h1], [0, 0, 1]]];
  let s = "";
  for (const f of F) {
    const P3 = f.slice(0, 4), c = mid3(P3); if (dot3(f[4], [CC[0] - c[0], CC[1] - c[1], CC[2] - c[2]]) <= 0) continue;
    const q = polyS(P3); if (q.length < 3 || !seen(q)) continue; const col = sh(o.faces?.[f[4].join()] ?? base, c, f[4], o.kind ?? "wood", 50);
    s += `<path d="${D(q)}" fill="${col}" stroke="${INK}" stroke-opacity=".8" stroke-width="${n(lnw(pr(c).s) * (o.w ?? 1))}" stroke-linejoin="round"/>`;
  }
  return s;
}
function ball(P3, r, base, seed = 1) {
  const q = pr(P3); if (dp(P3) < 20) return ""; const R = r * q.s, col = sh(base, P3, null), dk = mix(col, M.tree, 0.45), lt = mix(col, "#ffffff", 0.35);
  return `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(R)}" fill="${dk}"/><circle cx="${n(q.x - R * 0.14)}" cy="${n(q.y - R * 0.16)}" r="${n(R * 0.82)}" fill="${col}"/><circle cx="${n(q.x - R * 0.3)}" cy="${n(q.y - R * 0.34)}" r="${n(R * 0.3)}" fill="${lt}" opacity=".85"/><circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(R)}" fill="none" stroke="${INK}" stroke-width="${n(lnw(q.s))}" stroke-opacity=".85"/>`;
}
// an upright elliptic cylinder / drum (boots, dish): hull of the two rings, a top cap; rot = long-axis heading in deg
function drum(cx, cy, h0, h1, rx, ry, rot, base, o = {}) {
  const a = rot * D2R, ca = Math.cos(a), sa = Math.sin(a), ring = (h, k = 1) => Array.from({ length: 20 }, (_, i) => { const t = i / 20 * Math.PI * 2, x = Math.cos(t) * rx * k, y = Math.sin(t) * ry * k, q = pr([cx + x * ca - y * sa, cy + x * sa + y * ca, h]); return [q.x, q.y]; });
  if (dp([cx, cy, h0]) < 20) return ""; const A = ring(h0), B = ring(h1, o.topK ?? 1), all = [...A, ...B], hull = hullOf(all), c = [cx, cy, (h0 + h1) / 2], col = sh(base, c, null, o.kind), s0 = pr(c).s;
  const dk = mix(col, M.tree, 0.38);
  let s = `<path d="${D(hull)}" fill="${col}" stroke="${INK}" stroke-opacity=".85" stroke-width="${n(lnw(s0) * 1.1)}" stroke-linejoin="round"/>`;
  // a hand-cut shade band on the side away from the light (screen right-lower half of the hull)
  const mx = hull.reduce((q, p) => q + p[0], 0) / hull.length, band = hull.filter((p) => p[0] > mx + (Math.max(...hull.map((p2) => p2[0])) - mx) * 0.35);
  if (band.length > 2 && o.band !== false) s += `<path d="${D(hull.map((p) => [Math.max(p[0], mx + (Math.max(...hull.map((p2) => p2[0])) - mx) * 0.4), p[1]]))}" fill="${dk}" opacity=".55"/>`;
  s += `<path d="${D(B)}" fill="${o.top ? sh(o.top, [cx, cy, h1], [0, 0, 1], o.kind) : mix(col, "#ffffff", 0.14)}" stroke="${INK}" stroke-opacity=".8" stroke-width="${n(lnw(s0) * 0.8)}" stroke-linejoin="round"/>`;
  return s;
}
function hullOf(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

// ---------------------------------------------------------------- ceiling, floor, rug, snow
function ceilingLayer() {
  let s = ""; const rows = 16, w = Y1 / rows, segs = [0, 140, 280, 420, 560, 700], hole = [380, 158, 540, 240];
  for (let r = 0; r < rows; r++) for (let k = 0; k < 5; k++) {
    const x0 = segs[k], x1 = segs[k + 1], y0 = r * w, y1 = y0 + w, P3 = [[x0, y0, CEIL], [x1, y0, CEIL], [x1, y1, CEIL], [x0, y1, CEIL]];
    const base = mix(M.ceil, M.ceilT, 0.35 + hash(r * 3.3 + k * 7.9) * 0.4), c = mid3(P3), col = sh(base, c, [0, 0, -1], "wood", 40);
    s += quad(P3, col, lnw(pr(c).s) * 0.8, mix(col, M.ceilT, 0.55));
  }
  const H3 = [[hole[0], hole[1], CEIL], [hole[2], hole[1], CEIL], [hole[2], hole[3], CEIL], [hole[0], hole[3], CEIL]], q = polyS(H3);
  if (q.length > 2 && seen(q)) s += `<path d="${D(q)}" fill="${mix(M.ceilT, INK, 0.7)}" stroke="${mix(M.trim, INK, 0.3)}" stroke-width="${n(lnw(pr(mid3(H3)).s) * 2.4)}" stroke-linejoin="round"/>`;
  return s;
}
function floorLayer() {
  let s = ""; const rows = 20, w = Y1 / rows;
  for (let r = 0; r < rows; r++) {
    let x = 0, k = 0;
    while (x < X1) {
      const len = k === 0 ? 40 + 100 * hash(r * 7.7 + 1) : 95 + 75 * hash(r * 13.1 + k * 3.7), x1 = Math.min(X1, x + len), y0 = r * w, y1 = y0 + w; k++;
      const P3 = [[x, y0, 0], [x1, y0, 0], [x1, y1, 0], [x, y1, 0]], under = x >= ST.x0 && x1 <= STAIR_END && y0 >= ST.y0; const xx = x; x = x1; if (under) continue;
      const base = mix(mix(M.floor, M.floorSeam, 0.3 * hash(r * 5.3 + k * 1.9)), M.wallStripe, 0.1 * hash(r * 2.1 + k * 8.3)), c = mid3(P3), col = sh(base, c, [0, 0, 1], "wood", 36);
      const q = polyS(P3); if (q.length > 2 && seen(q)) s += `<path d="${D(q)}" fill="${col}" stroke="${M.floorSeam}" stroke-opacity=".75" stroke-width="${n(lnw(pr(c).s) * 0.9)}" stroke-linejoin="round"/>`;
    }
  }
  return s + rugLayer() + snowLayer();
}
function rugLayer() {
  const R = P0.RUG, [cx, cy] = R.c, cols = [M.rug1, M.rug3, M.rug2, M.rug4, M.rug1, M.rug3], BW_ = 0.15; let s = ""; if (dp([cx, cy, 0]) < 30) return "";
  const ring = (f, a0 = 0, a1 = Math.PI * 2, N = 40) => Array.from({ length: N }, (_, i) => { const a = a0 + (a1 - a0) * i / N, q = pr([cx + R.rx * f * Math.cos(a), cy + R.ry * f * Math.sin(a), 0.4]); return [q.x, q.y]; });
  const s0 = pr([cx, cy, 0]).s, l0 = lv([cx, cy, 0], [0, 0, 1]);
  cols.forEach((c, k) => {
    const f = 1 - k * BW_, col = reg(mix(mix(c, M.tree, 0.45), c, l0), "weave", 90), d = smoothD(ring(f));
    s += `<path d="${d}" fill="${col}" stroke="${mix(col, INK, 0.45)}" stroke-width="${n(lnw(s0) * 0.7)}"/>`;
  });
  const cf = 1 - cols.length * BW_; s += `<path d="${smoothD(ring(cf))}" fill="${reg(mix(mix(M.rug2, M.tree, 0.45), M.rug2, l0), "weave", 60)}" stroke="${mix(M.rug2, INK, 0.5)}" stroke-width="${n(lnw(s0) * 0.7)}"/>`;
  // braid: two sub-rows of slanted ticks in every band (a plait of chevrons)
  cols.forEach((c, k) => {
    const f = 1 - k * BW_, per = 2 * Math.PI * Math.sqrt((R.rx ** 2 + R.ry ** 2) / 2) * (f - BW_ / 2), N = Math.min(120, Math.max(26, Math.round(per / 4.6))), dk = [], lt = [];
    if (s0 * 5 < 2.2) return;
    for (let r = 0; r < 2; r++) {
      const fa = f - r * BW_ / 2 - 0.008, fb = f - (r + 1) * BW_ / 2 + 0.008, sg = r ? -1 : 1;
      for (let i = 0; i < N; i++) {
        const a = (i + r * 0.5) / N * Math.PI * 2, da = sg * 0.62 * Math.PI * 2 / N, p1 = pr([cx + R.rx * fa * Math.cos(a), cy + R.ry * fa * Math.sin(a), 0.5]), p2 = pr([cx + R.rx * fb * Math.cos(a + da), cy + R.ry * fb * Math.sin(a + da), 0.5]);
        (i % 2 ? lt : dk).push(`M${n(p1.x)},${n(p1.y)}L${n(p2.x)},${n(p2.y)}`);
      }
    }
    const col = mix(mix(c, M.tree, 0.45), c, l0), w = Math.max(0.7, s0 * 0.95);
    s += `<path d="${dk.join("")}" fill="none" stroke="${mix(col, INK, 0.5)}" stroke-width="${n(w)}" stroke-linecap="butt" opacity=".62"/><path d="${lt.join("")}" fill="none" stroke="${mix(col, M.bCream, 0.5)}" stroke-width="${n(w)}" stroke-linecap="butt" opacity=".6"/>`;
  });
  return s;
}
function snowLayer() {
  const u = clamp(SNOWIN); if (u <= 0.01) return ""; let s = ""; const N = Math.round(8 + 34 * u), col = M.snowIn, sh2 = mix(M.snowIn, M.snowS, 0.4);
  for (let i = 0; i < N; i++) {
    const t = hash(i * 3.7 + 1), x = 4 + (t ** 1.7) * (50 + 340 * u), yc = 150 - 0.1 * x, wd = 46 + 0.014 * x, y = yc + (hash(i * 5.9 + 2) - 0.5) * 2 * wd * (0.5 + 0.5 * Math.min(1, x / 60)), r = (3 + 9 * hash(i * 7.3 + 3)) * (1 - 0.4 * t), el = 0.6 + 0.5 * hash(i + 9);
    if (y < 2 || y > Y1 - 2 || dp([x, y, 0]) < 25) continue;
    const pts = Array.from({ length: 9 }, (_, j) => { const a = j / 9 * Math.PI * 2, rr = 1 + (hash(i * 11 + j) - 0.5) * 0.5, q = pr([x + Math.cos(a) * r * 1.3 * rr, y + Math.sin(a) * r * el * rr, 0.3]); return [q.x, q.y]; });
    if (!seen(pts)) continue; const d = smoothD(pts);
    s += `<path d="${d}" fill="${sh2}" opacity=".55" transform="translate(0.8 1.2)"/><path d="${d}" fill="${col}"/>`;
  }
  return s;
}
let SNOWIN = 0;

// ---------------------------------------------------------------- the stairs (one group: treads, risers, runner, rods, stringer, balusters, rail, newel, end wall)
const NOSE = (x) => ST.rise + (x - ST.x0) * SLOPE, RAIL = (x) => NOSE(x) + 84;
function stairsGroup(spr) {
  const xs = (i) => ST.x0 + i * ST.run, hs = (i) => i * ST.rise, y0 = ST.y0, y1 = ST.y1, ya = 172, yb = 226; let s = "";
  const ord = [...Array(ST.n).keys()]; if (CC[0] < (ST.x0 + STAIR_END) / 2) ord.reverse();
  const tread = mix(M.floor, M.wallStripe, 0.14), riser = M.trim;
  for (const i of ord) {
    const th = hs(i + 1), vt = CC[2] > th, vr = CC[0] < xs(i);
    if (vt) {
      const P3 = [[xs(i), y0, th], [xs(i + 1), y0, th], [xs(i + 1), y1, th], [xs(i), y1, th]]; s += quad(P3, sh(tread, mid3(P3), [0, 0, 1], "wood", 40), lnw(pr(mid3(P3)).s), mix(M.floorSeam, M.floor, 0.3));
      const R3 = (a, b, c) => [[xs(i), a, th + 0.05], [xs(i + 1), a, th + 0.05], [xs(i + 1), b, th + 0.05], [xs(i), b, th + 0.05]];
      s += quad(R3(ya, yb), sh(M.rug1, mid3(R3(ya, yb)), [0, 0, 1], "weave", 50), 0.8) + quad(R3(ya, ya + 4), sh(M.rug2, mid3(R3(ya, ya + 4)), [0, 0, 1]), 0.6) + quad(R3(yb - 4, yb), sh(M.rug2, mid3(R3(yb - 4, yb)), [0, 0, 1]), 0.6);
    }
    if (vr) {
      const P3 = [[xs(i), y0, hs(i)], [xs(i), y1, hs(i)], [xs(i), y1, th], [xs(i), y0, th]]; s += quad(P3, sh(riser, mid3(P3), [-1, 0, 0], "wood", 40), lnw(pr(mid3(P3)).s), M.trimL);
      const R3 = (a, b) => [[xs(i) - 0.05, a, hs(i)], [xs(i) - 0.05, b, hs(i)], [xs(i) - 0.05, b, th], [xs(i) - 0.05, a, th]];
      s += quad(R3(ya, yb), sh(M.rug1, mid3(R3(ya, yb)), [-1, 0, 0], "weave", 50), 0.8) + quad(R3(ya, ya + 4), sh(M.rug2, mid3(R3(ya, ya + 4)), [-1, 0, 0]), 0.6) + quad(R3(yb - 4, yb), sh(M.rug2, mid3(R3(yb - 4, yb)), [-1, 0, 0]), 0.6);
      const a = pr([xs(i) - 0.1, 168, th - 0.4]), b = pr([xs(i) - 0.1, 230, th - 0.4]), w = lnw(a.s) * 1.3;   // brass stair rod at the nosing
      s += `<path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="${INK}" stroke-width="${n(w + 1.4)}" stroke-linecap="round" opacity=".8"/><path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="${sh(M.brass, [xs(i), 200, th], null)}" stroke-width="${n(w)}" stroke-linecap="round"/>`;
    }
  }
  if (CC[1] < y0) {   // closed stringer, stepped silhouette, with tread-end caps and raised panels
    const pts = [[ST.x0, 0], [STAIR_END, 0], [STAIR_END, hs(ST.n)]]; for (let i = ST.n - 1; i >= 0; i--) pts.push([xs(i), hs(i + 1)], [xs(i), hs(i)]);
    const P3 = pts.map(([x, h]) => [x, y0, h]), q = polyS(P3);
    if (q.length > 2 && seen(q)) s += `<path d="${D(q)}" fill="${sh(M.trim, [393, y0, 80], [0, -1, 0], "wood", 80)}" stroke="${INK}" stroke-opacity=".85" stroke-width="${n(lnw(pr([393, y0, 80]).s) * 1.2)}" stroke-linejoin="round"/>`;
    for (let i = 0; i < ST.n; i++) s += quad([[xs(i), y0 - 0.05, hs(i + 1) - 2.6], [xs(i + 1), y0 - 0.05, hs(i + 1) - 2.6], [xs(i + 1), y0 - 0.05, hs(i + 1)], [xs(i), y0 - 0.05, hs(i + 1)]], sh(tread, [xs(i) + 13, y0, hs(i + 1)], [0, -1, 0], "wood", 30), 0.8, INK);
    for (let j = 0; j < 4; j++) {
      const xa = xs(2 + j * 2) + 5, xb = xs(4 + j * 2) - 5; if (NOSE(xa) - 16 < 26 || xb > STAIR_END - 6) continue;
      const pp = [[xa, y0 - 0.1, 10], [xb, y0 - 0.1, 10], [xb, y0 - 0.1, NOSE(xb) - 16], [xa, y0 - 0.1, NOSE(xa) - 16]], qq = polyS(pp);
      if (qq.length > 2 && seen(qq)) s += `<path d="${D(qq)}" fill="none" stroke="${M.trimL}" stroke-width="${n(lnw(pr(mid3(pp)).s))}" stroke-opacity=".6" stroke-linejoin="round"/>` + `<path d="${D(polyS(pp.map((p, ii) => [p[0] + (ii % 3 ? -1.6 : 1.6) * (ii < 2 ? 1 : -1) * 0 + (ii === 0 || ii === 3 ? 2 : -2), p[1], p[2] + (ii < 2 ? 2 : -2)])))}" fill="none" stroke="${mix(M.trim, "#ffffff", 0.25)}" stroke-width="${n(lnw(pr(mid3(pp)).s) * 0.7)}" stroke-opacity=".5"/>`;
    }
    // balusters (round: drawn in the plane that faces the camera) + the handrail
    if (CC[1] < y0 + 4) {
      const prof = [[0, 1.5], [0.07, 1.5], [0.12, 0.85], [0.32, 0.85], [0.42, 1.7], [0.5, 0.85], [0.82, 0.85], [0.9, 1.4], [1, 1.4]];
      for (let i = 0; i <= 8; i++) for (const o of [6, 19]) {
        const x = xs(i) + o, hb = hs(i + 1), ht = RAIL(x) - 3.6; if (ht > 252 || x > 452) continue;
        const facing = Math.abs(CC[0] - x) > Math.abs(CC[1] - (y0 + 3)), pl = facing ? (a, v) => [x, y0 + 3 + a, v] : (a, v) => [x + a, y0 + 3, v];
        const L = prof.map(([t, w]) => pl(-w, hb + (ht - hb) * t)), Rr = prof.map(([t, w]) => pl(w, hb + (ht - hb) * t)).reverse(), pp = [...L, ...Rr], q = pp.map((p) => { const z = pr(p); return [z.x, z.y]; });
        if (dp([x, y0 + 3, hb]) < 20 || !seen(q)) continue; s += `<path d="${D(q)}" fill="${sh(mix(M.floor, M.wallStripe, 0.22), [x, y0 + 3, (hb + ht) / 2], [0, -1, 0], "wood", 40)}" stroke="${INK}" stroke-opacity=".85" stroke-width="${n(lnw(pr([x, y0, hb]).s) * 0.7)}" stroke-linejoin="round"/>`;
      }
      const xe = 452, rn = [[ST.x0, y0 - 2.5, RAIL(ST.x0) - 3.6], [xe, y0 - 2.5, RAIL(xe) - 3.6], [xe, y0 - 2.5, RAIL(xe) + 3.6], [ST.x0, y0 - 2.5, RAIL(ST.x0) + 3.6]], rt = [[ST.x0, y0 - 2.5, RAIL(ST.x0) + 3.6], [xe, y0 - 2.5, RAIL(xe) + 3.6], [xe, y0 + 4.5, RAIL(xe) + 3.6], [ST.x0, y0 + 4.5, RAIL(ST.x0) + 3.6]];
      const rc = [(ST.x0 + xe) / 2, y0, RAIL((ST.x0 + xe) / 2)], w = lnw(pr(rc).s);
      if (CC[2] > RAIL(ST.x0)) s += quad(rt, sh(mix(M.floor, M.wallStripe, 0.3), mid3(rt), [0, 0, 1], "wood", 40), w, INK);
      s += quad(rn, sh(mix(M.floor, M.wallStripe, 0.12), mid3(rn), [0, -1, 0], "wood", 40), w * 1.1, INK);
      const a = pr([ST.x0, y0 - 2.6, RAIL(ST.x0) + 1.4]), b = pr([xe, y0 - 2.6, RAIL(xe) + 1.4]); s += `<path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="${mix(M.floor, "#ffffff", 0.4)}" stroke-width="${n(w * 0.8)}" stroke-opacity=".6" stroke-linecap="round"/>`;
    }
  }
  if (CC[0] > STAIR_END) s += paintWall(WL.stairEnd, { u0: ST.y0, u1: ST.y1, h0: 0, h1: 255 }, spr);
  // newel post + cap + ball knob
  const nx0 = 240.5, nx1 = 249.5, ny0 = y0, ny1 = y0 + 9;
  s += box3(nx0, nx1, ny0, ny1, 0, 104, M.floor, { faces: { "0,-1,0": mix(M.floor, M.wallStripe, 0.15) } }) + box3(nx0 - 1.2, nx1 + 1.2, ny0 - 1.2, ny1 + 1.2, 104, 108, M.floor) + ball([(nx0 + nx1) / 2, (ny0 + ny1) / 2, 113], 4.6, M.floor);
  return s;
}

// ---------------------------------------------------------------- art helpers in a wall plane / a camera-facing plane
Object.assign(WL.south, { fl: -1 }); Object.assign(WL.north, { fl: 1 }); Object.assign(WL.east, { fl: 1 }); Object.assign(WL.front, { fl: -1 }); Object.assign(WL.stairEnd, { fl: -1 });
// f(a, b) -> screen px: a = to the viewer's right, b = up (cm), about the wall point (u, h), turned rot deg, off cm into the room
const fW = (wl, u, h, off = 0.5, rot = 0) => { const c = Math.cos(rot * D2R), s = Math.sin(rot * D2R); return (a, b) => { const q = pr(wp(wl, u + wl.fl * (a * c - b * s), h + a * s + b * c, off)); return [q.x, q.y]; }; };
const fB = (c, rot = 0) => { const th = CAM.v.yaw * D2R, rx = -Math.sin(th), ry = Math.cos(th), cs = Math.cos(rot * D2R), sn = Math.sin(rot * D2R); return (a, b) => { const A = a * cs - b * sn, B = a * sn + b * cs, q = pr([c[0] + rx * A, c[1] + ry * A, c[2] + B]); return [q.x, q.y]; }; };
const shp = (f, pts, fill, o = {}) => { const q = pts.map(([a, b]) => f(a, b)); if (!seen(q)) return ""; const d = o.poly ? D(q) : smoothD(q), w = o.w ?? 1; return `<path d="${d}" fill="${fill}"${o.line === false ? "" : ` stroke="${o.stroke ?? INK}" stroke-opacity="${o.so ?? 0.85}" stroke-width="${n(w)}" stroke-linejoin="round"`}${o.op ? ` opacity="${o.op}"` : ""}/>`; };
const strk = (f, pts, col, w, o = {}) => { const q = pts.map(([a, b]) => f(a, b)); if (!seen(q)) return ""; const d = o.smooth ? smoothD(q).replace(/Z$/, "") : "M" + q.map((p) => `${n(p[0])},${n(p[1])}`).join("L"); return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${o.op ? ` opacity="${o.op}"` : ""}/>`; };
const ell = (cx, cy, rx, ry, N = 20, rot = 0) => Array.from({ length: N }, (_, i) => { const t = i / N * Math.PI * 2; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
const swing = (seed, amp) => WIND * amp * Math.sin(T * 2 * Math.PI / 2.6 + seed * 1.7);
const planeBlob = (wl, u, h, ru, rh, seed) => { const q = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2, r = 1 + (hash(seed + i) - 0.5) * 0.14, z = pr(wp(wl, u + Math.cos(a) * ru * r, h + Math.sin(a) * rh * r, 0.3)); return [z.x, z.y]; }); return q; };

// ---------------------------------------------------------------- wall things
function coat(wl, u, h, base, seed, rot) {
  const f0 = fW(wl, u, h, 7, rot), fb = fW(wl, u, h, 4.2, rot), col = sh(base, wl.P(u, h - 40), wl.nr, "weave", 110), w = lnw(wS(wl, u, h));
  const body = [[-4, -1], [-12, -4], [-18, -13], [-21, -34], [-22, -52], [-16, -54], [-14, -38], [-15, -72], [0, -74], [15, -72], [14, -38], [16, -54], [22, -52], [21, -34], [18, -13], [12, -4], [4, -1], [0, -6]];
  let s = shp(fb, body.map(([a, b]) => [a * 1.04, b * 1.03 + 0.5]), mix(col, M.tree, 0.5), { w, line: true }) + shp(f0, body, col, { w: w * 1.2 });
  s += shp(f0, [[-14, -70], [14, -70], [15, -72.5], [0, -74], [-15, -72.5]], mix(col, M.tree, 0.35), { poly: true, line: false });
  s += shp(f0, [[-9, -1], [-4, -8], [0, -5], [4, -8], [9, -1], [5, -1.4], [0, -3.5], [-5, -1.4]], mix(col, M.bCream, 0.16), { w: w * 0.8, poly: true });
  s += strk(f0, [[0, -6], [0, -73]], INK, w * 0.7, { op: 0.7 });
  for (const sg of [-1, 1]) { s += shp(f0, [[sg * 5, -44], [sg * 13, -44], [sg * 13, -52], [sg * 5, -52]], mix(col, M.tree, 0.18), { w: w * 0.7, poly: true, so: 0.6 }); s += strk(f0, [[sg * 14, -22], [sg * 16, -50]], mix(col, M.tree, 0.4), w * 0.8, { op: 0.6 }); }
  for (const y of [-18, -33, -48, -62]) { const c = f0(2.4, y), r = Math.max(1.1, 1.05 * pr(wp(wl, u, h, 7)).s); s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r)}" fill="${sh(M.brass, wl.P(u, h), wl.nr)}" stroke="${INK}" stroke-width="${n(w * 0.6)}" stroke-opacity=".8"/>`; }
  s += shp(f0, [[-22, -52], [-16, -54], [-15.2, -49], [-21.6, -47.6]], mix(col, M.bCream, 0.12), { w: w * 0.7, poly: true }) + shp(f0, [[22, -52], [16, -54], [15.2, -49], [21.6, -47.6]], mix(col, M.bCream, 0.12), { w: w * 0.7, poly: true });
  return s;
}
function hookAt(wl, u, h) {
  const f = fW(wl, u, h, 0.6), w = pr(wp(wl, u, h, 2)).s, b = sh(M.brass, wl.P(u, h), wl.nr), a = fW(wl, u, h, 0, 0), pts3 = [[0, 0.5, 0.6], [0, -2, 3.4], [0, -4.6, 6.8], [0, -3.6, 8.4]].map(([_, dv, off]) => { const q = pr(wp(wl, u, h + dv, off)); return [q.x, q.y]; });
  const d = "M" + pts3.map((p) => `${n(p[0])},${n(p[1])}`).join("L"), c0 = f(0, 0), c1 = pts3[3];
  return `<circle cx="${n(c0[0])}" cy="${n(c0[1])}" r="${n(Math.max(1.4, 1.7 * w))}" fill="${b}" stroke="${INK}" stroke-width="${n(lnw(w))}" stroke-opacity=".85"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(2.4, 1.6 * w) + 1.3)}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><path d="${d}" fill="none" stroke="${b}" stroke-width="${n(Math.max(1.4, 1.6 * w))}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${n(c1[0])}" cy="${n(c1[1])}" r="${n(Math.max(1.3, 1.3 * w))}" fill="${b}" stroke="${INK}" stroke-width="${n(lnw(w))}" stroke-opacity=".85"/>`;
}
function hooksItem() {
  const wl = WL.south, [hx, , hh] = P0.HOOK, w = lnw(wS(wl, hx, hh)); let s = "";
  const rail = [[244, hh + 5], [340, hh + 5], [340, hh - 3.4], [244, hh - 3.4]];
  s += quad(rail.map(([u, h]) => wp(wl, u, h, 1.6)), sh(M.trim, wl.P(290, hh), wl.nr, "wood", 40), w, INK) + quad([[244, hh + 5, 0], [340, hh + 5, 0]].map(([u, h]) => wp(wl, u, h, 1.6)).concat([[340, hh + 5.4], [244, hh + 5.4]].map(([u, h]) => wp(wl, u, h, 3.2))), sh(mix(M.trim, M.brass, 0.2), wl.P(290, hh), [0, 0, 1], "wood", 30), w * 0.8, INK);
  s += hookAt(wl, hx, hh - 0.6) + hookAt(wl, 290, hh - 0.6) + hookAt(wl, 318, hh - 0.6);
  s += coat(wl, 290, hh - 5, M.coat2, 11, swing(1, 3)) + coat(wl, 318, hh - 5, M.coat4, 12, swing(2.6, 2.4));
  return s;
}
function drawingItem() {
  const wl = WL.south, [cx, , ch] = P0.DRAWING, rot = -3 + swing(0.4, 7), f = fW(wl, cx, ch + 16, 0.8, rot), w = lnw(wS(wl, cx, ch)), pw = wS(wl, cx, ch), sw = (c) => Math.max(0.8, c * pw);
  const g = (a, b) => f(a, b - 16), paper = sh(M.paper, wl.P(cx, ch), wl.nr, null);
  let s = shp(g, [[-12, -16], [12, -16], [12, 16], [-12, 16]], mix(paper, M.tree, 0.2), { poly: true, w: 0, line: false, op: 0.5 }).replace(/<path /, `<path transform="translate(1.6 1.8)" `);
  s += shp(g, [[-12, -16], [12, -16.2], [12.1, 16], [-12, 15.8]], paper, { poly: true, w });
  const col = (k) => sh(k, wl.P(cx, ch), wl.nr);
  const crayon = (pts, c, wc, o = {}) => strk(g, pts.map(([a, b], i) => [a + (hash(i * 3.1 + pts.length) - 0.5) * 0.3, b + (hash(i * 5.7 + 1) - 0.5) * 0.3]), col(c), sw(wc), o);
  s += shp(g, ell(7.6, 10.6, 2.6, 2.5, 10), col(M.bOchre), { w: w * 0.6, so: 0.5 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; s += crayon([[7.6 + Math.cos(a) * 3.4, 10.6 + Math.sin(a) * 3.3], [7.6 + Math.cos(a) * 5, 10.6 + Math.sin(a) * 4.8]], M.bOchre, 0.5); }
  s += crayon([[-11, -9.5], [-4, -9.2], [4, -9.6], [11, -9.3]], M.rug4, 0.9);
  s += shp(g, [[-8.5, -9], [2.5, -9], [2.5, -1], [-8.5, -1]], col(M.bOchre), { poly: true, w: w * 0.6, so: 0.55 }) + shp(g, [[-10, -1], [-3, 6], [4, -1]], col(M.bRed), { poly: true, w: w * 0.6, so: 0.55 });
  s += shp(g, [[-5, -9], [-2.4, -9], [-2.4, -4.6], [-5, -4.6]], col(M.rug3), { poly: true, w: w * 0.5, so: 0.5 }) + shp(g, [[-0.6, -6], [1.6, -6], [1.6, -3.6], [-0.6, -3.6]], col(M.bCream), { poly: true, w: w * 0.5, so: 0.5 }) + shp(g, [[0.5, 2], [1.6, 2], [1.6, 5], [0.5, 5]], col(M.bRed), { poly: true, w: w * 0.4, so: 0.5 });
  for (const [x, hd, k] of [[6.4, -2.4, 1], [10, -4.7, 0.72]]) {
    const top = hd - 1.6 * k;
    s += shp(g, ell(x, hd, 1.6 * k, 1.6 * k, 8), col(M.bCream), { w: w * 0.5, so: 0.6 }) + crayon([[x, top], [x, top - 3.4 * k]], k === 1 ? M.rug1 : M.rug3, 0.7) + crayon([[x - 2.1 * k, top - 1.6 * k], [x + 2.1 * k, top - 1.6 * k]], k === 1 ? M.rug1 : M.rug3, 0.55) + crayon([[x - 1.2 * k, top - 6.4 * k], [x, top - 3.4 * k], [x + 1.2 * k, top - 6.4 * k]], k === 1 ? M.rug1 : M.rug3, 0.55);
  }
  for (const sg of [-1, 1]) s += shp(fW(wl, cx, ch + 16, 1.2, rot), [[sg * 10, 16.6], [sg * 4.6, 16.4], [sg * 5.4, 13.6], [sg * 10.6, 14]], mix(M.bCream, "#ffffff", 0.1), { poly: true, w: w * 0.4, so: 0.35, op: 0.78 });
  return s;
}
function clockItem() {
  const wl = WL.north, f = fW(wl, 190, 188, 2.2, 0), w = lnw(wS(wl, 190, 188)), pw = wS(wl, 190, 188), c = wl.P(190, 188), col = (k) => sh(k, c, wl.nr);
  let s = shp(f, ell(0, 0, 12.6, 12.6, 26), col(M.dado), { w: w * 1.2 }) + shp(f, ell(0, 0, 11.4, 11.4, 26), col(M.brass), { w }) + shp(f, ell(0, 0, 9.6, 9.6, 26), col(M.bCream), { w: w * 0.8 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r0 = i % 3 ? 8 : 7, r1 = 9; s += strk(f, [[Math.sin(a) * r0, Math.cos(a) * r0], [Math.sin(a) * r1, Math.cos(a) * r1]], INK, Math.max(0.8, (i % 3 ? 0.4 : 0.7) * pw), { op: 0.85 }); }
  const hand = (ang, L, wd) => strk(f, [[0, 0], [Math.sin(ang * D2R) * L, Math.cos(ang * D2R) * L]], INK, Math.max(1, wd * pw));
  s += hand(10 * 30 + 9 / 2, 5, 0.9) + hand(9 * 6, 7.6, 0.6) + `<circle cx="${n(f(0, 0)[0])}" cy="${n(f(0, 0)[1])}" r="${n(Math.max(1.2, 0.9 * pw))}" fill="${col(M.brass)}" stroke="${INK}" stroke-width="${n(w * 0.6)}"/>`;
  return s;
}
function leafFrame() {
  const wl = WL.south, f = fW(wl, 108, 150, 1.2, 0), w = lnw(wS(wl, 108, 150)), c = wl.P(108, 150), col = (k) => sh(k, c, wl.nr);
  let s = shp(f, ell(0, 0, 8.8, 13.6, 24), col(M.dado), { w: w * 1.2 }) + shp(f, ell(0, 0, 7.2, 12, 24), col(M.brass), { w: w * 0.7 }) + shp(f, ell(0, 0, 6.4, 11.2, 24), col(M.paper), { w: w * 0.6 });
  const leafPts = [[0, -8], [-4.4, -2], [-3.4, 3], [0, 7.5], [3.4, 3], [4.4, -2]];
  s += strk(f, [[0, -9], [0, 6]], col(M.rug4), Math.max(1, 0.5 * wS(wl, 108, 150)), { op: 0.9 }) + shp(f, [[0, -5], [-4.8, -0.6], [-4, 3.6], [0, 5.4]], col(M.rug4), { w: w * 0.6, so: 0.6 }) + shp(f, [[0, -5], [4.8, -0.6], [4, 3.6], [0, 5.4]], mix(col(M.rug4), M.bOchre, 0.25), { w: w * 0.6, so: 0.6 });
  s += strk(f, [[0, -5], [-2.6, 1]], INK, Math.max(0.7, 0.2 * wS(wl, 108, 150)), { op: 0.5 }) + strk(f, [[0, -5], [2.6, 1]], INK, Math.max(0.7, 0.2 * wS(wl, 108, 150)), { op: 0.5 });
  return s;
}
function shelfItem() {
  const wl = WL.south, y0 = Y1 - 11, [x0, x1, hs] = [95, 185, 100]; let s = "";
  for (const x of [x0 + 6, x1 - 6]) s += quad([[x, Y1, hs - 2.6], [x, Y1, hs - 13], [x, y0 + 1, hs - 2.6]], sh(M.door, [x, 235, 92], [1, 0, 0], "wood", 40), 1, INK);
  s += box3(x0, x1, y0, Y1, hs - 2.6, hs, M.door, { w: 1.1 });
  // the dish: a low bowl, a red rim, two mittens in it
  const dx = 166, dy = Y1 - 5.8;
  s += drum(dx, dy, hs, hs + 3.8, 8.4, 5.2, 0, M.bCream, { topK: 1.16, top: mix(M.bCream, M.bOchre, 0.4), kind: null });
  s += mitten(fB([dx - 2.6, dy - 0.8, hs + 5.2]), -16 + swing(0.8, 5), M.bRed, 1.35, 3) + mitten(fB([dx + 3.4, dy - 0.3, hs + 4.6]), 14 + swing(2.1, 5), M.bOchre, 1.2, 5);
  return s;
}
function mitten(f, rot, base, k, seed) {
  const col = sh(base, [166, 232, 104], null, "weave", 40), pw = Math.hypot(f(1, 0)[0] - f(0, 0)[0], f(1, 0)[1] - f(0, 0)[1]), w = lnw(pw), g = (a, b) => { const c = Math.cos(rot * D2R), s = Math.sin(rot * D2R); return f((a * c - b * s) * k, (a * s + b * c) * k); };
  let s = shp(g, [[-3, 0], [-3.4, 5], [-3, 8.5], [-1.5, 10.4], [1.5, 10.4], [3, 8.5], [3.4, 5], [3.4, 0]], col, { w: w * 1.1 }) + shp(g, [[-3.2, 3], [-5.6, 4.6], [-6, 6.9], [-4.4, 7.1], [-3, 5.8]], col, { w: w * 1.1 });
  s += shp(g, [[-3.6, -2.6], [3.8, -2.6], [3.6, 0.4], [-3.4, 0.4]], mix(col, M.bCream, 0.4), { poly: true, w: w });
  for (const y of [3, 5.6, 8]) s += strk(g, [[-2.4, y], [-1.1, y + 1], [0.2, y], [1.5, y + 1], [2.6, y]], mix(col, M.bCream, 0.45), Math.max(0.7, 0.35 * pw * k), { op: 0.7 });
  return s;
}
function lampItem(i) {
  const Lp = LAMPS3[i], wl = i === 0 ? WL.south : WL.north, od = i === 0 ? -1 : 1, wy = i === 0 ? Y1 : 0, l = LAMP[i], th = CAM.v.yaw * D2R, s0 = pr(Lp).s, w = lnw(s0), c = [Lp[0], wy + od * 10, 173];
  const f = fB(c), tubeW = Math.max(1.5, 1.5 * s0); let s = "";
  const arm = [[0, 182], [3, 187.4], [7, 189], [10, 187.2], [10, 184]].map(([off, h]) => { const q = pr([Lp[0], wy + od * off, h]); return [q.x, q.y]; }), d = "M" + arm.map((p) => `${n(p[0])},${n(p[1])}`).join("L"), br = sh(M.brass, Lp, null);
  const plate = pr([Lp[0], wy + od * 0.6, 182]);
  s += `<circle cx="${n(plate.x)}" cy="${n(plate.y)}" r="${n(Math.max(2, 3 * s0))}" fill="${br}" stroke="${INK}" stroke-width="${n(w)}" stroke-opacity=".85"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(tubeW + 1.4)}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><path d="${d}" fill="none" stroke="${br}" stroke-width="${n(tubeW)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const wk = LB.weights().slice(0, 2).reduce((a, b) => a + b, 0), shadeLit = mix(M.shade, SHADE_LIT, wk), shade = mix(mix(M.shade, M.tree, 0.55), shadeLit, Math.round(l * 12) / 12), rim = mix(mix(M.bOchre, M.tree, 0.5), M.bOchre, l);
  const dome = [[-10, 0], [-10.6, 4], [-8, 9], [-4, 11.6], [0, 12], [4, 11.6], [8, 9], [10.6, 4], [10, 0]], sc = [];
  for (let k = 0; k < 7; k++) { const a = 10 - k * 20 / 7, b = 10 - (k + 1) * 20 / 7; sc.push([(a + b) / 2, -2.8], [b, 0]); }
  if (l > 0.05) { const bid = LB.uid("lb"), bc = f(0, 5.5); s += `<radialGradient id="${bid}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${SHADE_LIT}" stop-opacity="${n(0.7 * l * 100) / 100}"/><stop offset=".55" stop-color="${SHADE_LIT}" stop-opacity="${n(0.28 * l * 100) / 100}"/><stop offset="1" stop-color="${SHADE_LIT}" stop-opacity="0"/></radialGradient><circle cx="${n(bc[0])}" cy="${n(bc[1])}" r="${n(21 * s0)}" fill="url(#${bid})" style="mix-blend-mode:screen"/>`; }
  s += `<path d="${smoothD(Array.from({ length: 12 }, (_, j) => { const a = j / 12 * Math.PI * 2, q = f(Math.cos(a) * 2.5, -3.4 + Math.sin(a) * 2.5); return q; }))}" fill="${l > 0.05 ? E.bulb : mix(M.shade, M.tree, 0.6)}" stroke="${INK}" stroke-width="${n(w * 0.7)}" stroke-opacity=".8"/>`;
  const q = dome.map(([a, b]) => f(a, b)).concat(sc.map(([a, b]) => f(a, b)));
  s += `<path d="${smoothD(dome.map(([a, b]) => f(a, b)))}" fill="${shade}" stroke="${INK}" stroke-width="${n(w * 1.3)}" stroke-opacity=".9"/>`;
  s += shp(f, [[-10.2, 0], [10.2, 0], [10.4, 2.6], [-10.4, 2.6]], rim, { poly: true, w: w * 0.9 }) + shp(f, [[-10, 0], ...sc.map(([a, b]) => [a, b]).reverse().filter((_, k) => k >= 0), [10, 0]].slice(0, 0), rim, { line: false });
  for (let k = 0; k < 7; k++) { const a = 10 - k * 20 / 7, b = 10 - (k + 1) * 20 / 7; s += shp(f, [[a, 0], [(a + b) / 2, -2.8], [b, 0]], rim, { w: w * 0.8, poly: true }); }
  for (const [a, b] of [[-5, 6.4], [0, 8.6], [5, 6.4]]) s += `<circle cx="${n(f(a, b)[0])}" cy="${n(f(a, b)[1])}" r="${n(Math.max(1.1, 0.8 * s0))}" fill="${mix(M.bRed, M.tree, 0.4 * (1 - l))}" opacity=".85"/>`;
  s += strk(f, [[-8.4, 3.6], [-6.4, 8.2], [-3, 10.6]], mix(shade, "#ffffff", 0.45 * l), Math.max(0.8, 0.5 * s0), { op: 0.8, smooth: false });
  return s;
}
function backDoor() {
  const wl = WL.north, [x0, x1] = [P0.BACKDOOR.x0, P0.BACKDOOR.x1], h = P0.BACKDOOR.h, w = lnw(wS(wl, (x0 + x1) / 2, 100)), c = wl.P((x0 + x1) / 2, 100); let s = "";
  const Q = (u0, u1, h0, h1, off, col, kind, sw = w, st = INK) => quad([wp(wl, u0, h0, off), wp(wl, u1, h0, off), wp(wl, u1, h1, off), wp(wl, u0, h1, off)], sh(col, wp(wl, (u0 + u1) / 2, (h0 + h1) / 2, off), wl.nr, kind, 60), sw, st);
  s += Q(x0 - 7, x0 + 0.01, 0, h + 7, 1.6, M.trim, "wood", w, INK) + Q(x1, x1 + 7, 0, h + 7, 1.6, M.trim, "wood", w, INK) + Q(x0 - 7, x1 + 7, h, h + 7, 1.6, M.trim, "wood", w, INK);
  s += Q(x0, x1, 0, h, 0.8, M.door, "wood", w * 1.2, INK);
  for (const [a, b, c2, d] of [[x0 + 8, x0 + 39, 14, 92], [x0 + 41, x1 - 8, 14, 92], [x0 + 8, x0 + 39, 110, 188], [x0 + 41, x1 - 8, 110, 188]]) {
    s += Q(a, b, c2, d, 1.1, M.doorPanel, "wood", w * 0.9, INK);
    s += strk((u, v) => { const q = pr(wp(wl, u, v, 1.3)); return [q.x, q.y]; }, [[a + 0.8, c2 + 0.6], [a + 0.8, d - 0.6], [b - 0.6, d - 0.6]], mix(M.doorPanel, "#ffffff", 0.2), Math.max(0.7, 0.4 * wS(wl, a, d)), { op: 0.55 });
  }
  for (const hh of [28, 100, 172]) s += Q(x1 - 2.4, x1 + 0.2, hh - 4.5, hh + 4.5, 1.5, M.brass, null, w * 0.7, INK);
  const kx = P0.BACKDOOR.knobX, kh = P0.BACKDOOR.knobH, ang = clamp(KNOB) * 55 * D2R, kp = [kx, wl.P(0, 0)[1] + 4.4 * wl.nr[1], kh], R = 3.3 * pr(kp).s;
  s += Q(kx - 2.6, kx + 2.6, kh - 12, kh + 7, 1.5, M.brass, null, w * 0.8, INK);
  const kc = pr([kx, 4.4, kh]); const col = sh(M.brass, kp, null);
  s += `<circle cx="${n(kc.x)}" cy="${n(kc.y)}" r="${n(R)}" fill="${mix(col, M.tree, 0.4)}"/><circle cx="${n(kc.x - R * 0.12)}" cy="${n(kc.y - R * 0.14)}" r="${n(R * 0.84)}" fill="${col}"/><circle cx="${n(kc.x + Math.cos(ang - 2.2) * R * 0.46)}" cy="${n(kc.y + Math.sin(ang - 2.2) * R * 0.46)}" r="${n(R * 0.24)}" fill="${mix(col, "#ffffff", 0.55)}" opacity=".9"/><path d="M${n(kc.x - Math.cos(ang) * R * 0.9)},${n(kc.y - Math.sin(ang) * R * 0.9)}L${n(kc.x + Math.cos(ang) * R * 0.9)},${n(kc.y + Math.sin(ang) * R * 0.9)}" stroke="${mix(col, INK, 0.5)}" stroke-width="${n(Math.max(0.8, R * 0.16))}" stroke-linecap="round" opacity=".7"/><circle cx="${n(kc.x)}" cy="${n(kc.y)}" r="${n(R)}" fill="none" stroke="${INK}" stroke-width="${n(w)}" stroke-opacity=".85"/>`;
  const kk = pr([kx, 4, kh - 8.5]); s += `<circle cx="${n(kk.x)}" cy="${n(kk.y)}" r="${n(Math.max(1, 0.8 * kk.s))}" fill="${INK}" opacity=".8"/>`;
  return s;
}
let KNOB = 0, CLOSET = 0;
function closetDoor() {
  const wl = WL.east, y0 = P0.CLOSET.y0, y1 = P0.CLOSET.y1, hh = P0.CLOSET.h, th = clamp(CLOSET) * 100 * D2R, hinge = y1, Lw = y1 - y0, nrm = [-Math.cos(th), Math.sin(th), 0];
  const LP_ = (p, h) => [X1 - p * Math.sin(th), hinge - p * Math.cos(th), h], w = lnw(wS(wl, 80, 100)); let s = "";
  s += quad([wl.P(y0, 0), wl.P(y1, 0), wl.P(y1, hh), wl.P(y0, hh)], mix(M.slat, INK, 0.72), 1, INK);   // the dark of the closet behind the slats
  const sq = (p0, p1, h0, h1, col, kind) => { const P3 = [LP_(p0, h0), LP_(p1, h0), LP_(p1, h1), LP_(p0, h1)]; return quad(P3, sh(col, mid3(P3), nrm, kind, 50), w * 0.9, INK); };
  s += sq(0, 6, 0, hh, M.closetWood, "wood") + sq(Lw - 6, Lw, 0, hh, M.closetWood, "wood") + sq(6, Lw - 6, 0, 8, M.closetWood, "wood") + sq(6, Lw - 6, hh - 8, hh, M.closetWood, "wood");
  for (let h = 14; h + 5.4 < hh - 8; h += P0.CLOSET.slatPitch) s += sq(6, Lw - 6, h, h + 5.4, M.slat, "wood");
  const kp = LP_(Lw - 3, 100), kq = pr([kp[0] + nrm[0] * 2.4, kp[1] + nrm[1] * 2.4, kp[2]]); if (dp(kp) > 20) s += ball([kp[0] + nrm[0] * 2.4, kp[1] + nrm[1] * 2.4, kp[2]], 2.5, M.brass);
  return s;
}
// ---------------------------------------------------------------- standing things: boots, sled
function bootItem(i) {
  const [x, y] = P0.BOOTS[i], sz = [1, 0.82, 0.66][i], phi = [4, -7, 9][i], L = 30 * sz, Wd = 11.4 * sz, hs = 25 * sz, ph = phi * D2R, hx = x - 0.16 * L * Math.cos(ph), hy = y - 0.16 * L * Math.sin(ph); let s = "";
  s += drum(x, y, 0, 8.5 * sz, L / 2, Wd / 2, phi, M.boot, { kind: null, band: true });
  s += drum(hx, hy, 6 * sz, hs, Wd * 0.5, Wd * 0.47, phi, mix(M.boot, M.bOchre, 0.18), { topK: 0.94, kind: null });
  s += drum(hx, hy, hs - 4.6 * sz, hs + 2.4 * sz, Wd * 0.62, Wd * 0.6, phi, M.bootFur, { topK: 1.05, top: M.bootFur, band: false, kind: null });
  const fx = hx + Wd * 0.5 * Math.cos(ph), fy = hy + Wd * 0.5 * Math.sin(ph);
  if ((Math.cos(ph) * (CC[0] - fx) + Math.sin(ph) * (CC[1] - fy)) > 0 && dp([fx, fy, 10]) > 20) {
    const f = fB([fx + Math.cos(ph) * 0.4, fy + Math.sin(ph) * 0.4, hs * 0.55], 0), pw = pr([fx, fy, 10]).s, col = mix(M.bootFur, M.boot, 0.1), lw = Math.max(0.8, 0.55 * pw);
    for (let k = 0; k < 3; k++) { const b = hs * 0.0 + (k - 1) * 4.2 * sz; s += strk(f, [[-2.4 * sz, b - 1.6 * sz], [2.4 * sz, b + 1.6 * sz]], col, lw) + strk(f, [[2.4 * sz, b - 1.6 * sz], [-2.4 * sz, b + 1.6 * sz]], col, lw); }
  }
  return s;
}
function sledItem() {
  const al = 5.5 * D2R, ox = P0.SLED[0], oy = P0.SLED[1] - 50 * Math.sin(al), v = [0, Math.sin(al), Math.cos(al)], f = (a, b) => { const q = pr([ox + a, oy + v[1] * b, v[2] * b]); return [q.x, q.y]; }, s0 = pr([ox, P0.SLED[1], 50]).s, w = lnw(s0), c = [ox, P0.SLED[1], 50], nr = [0, -1, 0.1];
  const col = (k) => sh(k, c, nr, "wood", 60); let s = "";
  s += shp(f, [[-19, 3], [19, 3], [19, 92], [-19, 92]], mix(col(M.sledRunner), M.tree, 0.3), { poly: true, w: w * 0.8, line: false, op: 0.0001 });
  for (const sg of [-1, 1]) { s += shp(f, [[sg * 14.5, -1], [sg * 18.2, -1], [sg * 18.2, 99], [sg * 14.5, 99]], col(M.sledRunner), { poly: true, w: w * 1.1 }); s += shp(f, ell(sg * 16.3, 103, 3.6, 3.6, 12), col(M.sledRunner), { w: w * 1.0 }); s += strk(f, [[sg * 15.4, 1], [sg * 15.4, 96]], mix(col(M.sledRunner), "#ffffff", 0.35), Math.max(0.7, 0.5 * s0), { op: 0.6 }); }
  const rows = [[8, 28], [29, 49], [50, 70], [71, 90]];
  rows.forEach(([a, b], k) => { s += shp(f, [[-14.5, a], [14.5, a], [14.5, b], [-14.5, b]], col(M.sled), { poly: true, w: w * 0.9 }); s += strk(f, [[-13.8, b - 1], [13.8, b - 1]], mix(col(M.sled), M.tree, 0.35), Math.max(0.7, 0.6 * s0), { op: 0.7 }); });
  for (const [a, b] of [[39, 0], [59, 0]]) { const cy = (a === 39 ? 39 : 60); s += shp(f, [[0, cy - 7], [5.2, cy], [0, cy + 7], [-5.2, cy]], col(M.bOchre), { poly: true, w: w * 0.7 }) + shp(f, ell(0, cy, 1.9, 1.9, 8), col(M.bRed), { w: w * 0.5, so: 0.6 }); }
  s += shp(f, [[-20, 84], [20, 84], [20, 88], [-20, 88]], col(M.sledRunner), { poly: true, w: w }) + shp(f, ell(-21, 86, 1.9, 1.9, 8), col(M.sledRunner), { w: w * 0.8 }) + shp(f, ell(21, 86, 1.9, 1.9, 8), col(M.sledRunner), { w: w * 0.8 });
  s += strk(f, [[-20, 86], [-25, 76], [-26, 60], [-22, 46], [-17, 40]], INK, Math.max(1.6, 1.6 * s0) + 1.2, { smooth: false, op: 0.7 }) + strk(f, [[-20, 86], [-25, 76], [-26, 60], [-22, 46], [-17, 40]], col(M.bCream), Math.max(1.2, 1.5 * s0));
  return s;
}

// ---------------------------------------------------------------- the height chart (marks on the north casing of the door), the light layer, the faces of a view
function chartSvg() {
  const wl = WL.front; if (!wallSeen(wl)) return ""; let s = ""; const pw = wS(wl, 99, 100), c = wl.P(99, 100);
  const dark = mix(M.trimL, INK, 0.2), light = sh(mix(M.trim, M.bCream, 0.62), c, wl.nr);
  const rows = [[94.6, 98.6, [61, 72.5, 83, 93.5, 104, 114.5]], [99.4, 103.4, [78, 91, 104.5, 117, 129.5, 141.5]]];
  rows.forEach(([ua, ub, hs], r) => hs.forEach((h, i) => {
    const j = (hash(r * 17 + i * 3.3) - 0.5) * 0.5, a = pr(wp(wl, ua, h + j, 2.4)), b = pr(wp(wl, ub - (i % 2) * 0.5, h - j + 0.3, 2.4));
    s += `<path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="${dark}" stroke-width="${n(Math.max(1.1, 0.5 * pw))}" stroke-linecap="round" opacity=".85"/><path d="M${n(a.x)},${n(a.y + 1.1)}L${n(b.x)},${n(b.y + 1.1)}" stroke="${light}" stroke-width="${n(Math.max(0.8, 0.32 * pw))}" stroke-linecap="round" opacity=".8"/>`;
  }));
  return s;
}
function faceBoxes() {
  const out = []; for (const [shot, name] of Object.entries(BW.SHOT_VIEW)) {
    if (name !== VNAME) continue;
    for (const [k, sp] of Object.entries(BW.SPOTS)) { const m = /^[a-z]+(\d+)$/.exec(k); if (!m || +m[1] !== +shot) continue; const hh = BW.HH[sp.who], p = pr([sp.at[0], sp.at[1], sp.h + hh * 4.3]); if (dp([sp.at[0], sp.at[1], sp.h]) < 20) continue; const r = 1.25 * hh * p.s; out.push({ key: k, x: p.x, y: p.y, r }); }
  }
  return out;
}
const floorEllipse = (cx, cy, R) => {
  if (dp([cx, cy, 0]) < 40) return null; const pts = [[R, 0], [-R, 0], [0, R], [0, -R], [R * 0.7, R * 0.7], [-R * 0.7, -R * 0.7]].map(([a, b]) => pr([cx + a, cy + b, 0])), c = pr([cx, cy, 0]);
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y); return { x: c.x, y: c.y, rx: (Math.max(...xs) - Math.min(...xs)) / 2, ry: (Math.max(...ys) - Math.min(...ys)) / 2 };
};
const GLOW = "#ffd27a", ROOMWARM = "#4a2412", SHADE_LIT = "#fdb753";
function lightLayer(t) {
  const WT = LB.weights();
  let s = ""; const bulbs = [], pool = mix(E.snowGlow, M.snow, 0.35);
  for (let i = 0; i < 3; i++) {
    const l = LAMP[i]; if (l < 0.02) continue; const Lp = LAMPS3[i], wl = i === 0 ? WL.south : WL.north, fl = 1 - 0.03 * (0.5 + 0.5 * Math.sin(t * (11 + i * 3.1) + i * 1.7) * Math.sin(t * (4.3 + i) + i)), k = l * fl;
    if (i === 0 ? CC[1] < Y1 : CC[1] > 0) {
      // a soft golden glow ON THE WALL round the lit lamp (radial, cream, max .35, radius 90 cm of wall); calm + lamp moods only, under the door, window and people
      const gw = (WT[0] + WT[1]) * 0.35 * k, gq = gw > 0.01 ? planeBlob(wl, Lp[0], Lp[2], 90, 90, i * 17 + 5) : null;
      if (process.env.GDBG) console.error("glow", i, gw, JSON.stringify(gq && gq.slice(0, 4)));
      if (gq && seen(gq)) { const gid = LB.uid("wg"); s += `<radialGradient id="${gid}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${GLOW}" stop-opacity="${n(gw * 100) / 100}"/><stop offset=".3" stop-color="${GLOW}" stop-opacity="${n(gw * 0.4 * 100) / 100}"/><stop offset=".65" stop-color="${GLOW}" stop-opacity="${n(gw * 0.1 * 100) / 100}"/><stop offset="1" stop-color="${GLOW}" stop-opacity="0"/></radialGradient><path d="${smoothD(gq)}" fill="url(#${gid})" style="mix-blend-mode:screen"/>`; }
      for (const [ru, rh, a, dh] of [[66, 82, 0.05, -8], [46, 58, 0.07, -8], [30, 40, 0.09, -8], [30, 11, 0.08, 14]]) { const q = planeBlob(wl, Lp[0], Lp[2] + dh, ru, rh, i * 41 + Math.round(ru)); if (seen(q)) s += `<path d="${smoothD(q)}" fill="${E.lamp}" opacity="${n(a * k * 100) / 100}" style="mix-blend-mode:screen"/>`; }
    }
    const od = i === 0 ? -1 : 1, fe = floorEllipse(Lp[0], (i === 0 ? Y1 : 0) + od * 58, 135); if (fe && fe.rx < 900) s += floorPool({ x: fe.x, y: fe.y, rx: fe.rx, ry: fe.ry, col: E.lampPool, a: 0.34, k });
    const bp = pr([Lp[0], (i === 0 ? Y1 : 0) + od * 10, 170.5]); if (dp(Lp) > 20) { bulbs.push([bp.x, bp.y]); for (const [r, a] of [[11, 0.2], [6, 0.34]]) { const q = Array.from({ length: 18 }, (_, j) => { const an = j / 18 * Math.PI * 2, rr = 1 + (hash(i * 9 + j + r) - 0.5) * 0.1; return [bp.x + Math.cos(an) * r * bp.s * rr, bp.y + Math.sin(an) * r * bp.s * rr * 0.9]; }); s += `<path d="${smoothD(q)}" fill="${E.bulb}" opacity="${n(a * k * 100) / 100}" style="mix-blend-mode:screen"/>`; } }
  }
  if (MOON > 0.02) {
    for (const [f, a] of [[1.5, 0.08], [1.0, 0.1], [0.56, 0.12]]) {
      const top = [], bot = []; for (let x = 0; x <= X1; x += 100) { top.push([x, 150 - 0.1 * x - (46 + 0.014 * x) * f, 0.2]); bot.unshift([x, 150 - 0.1 * x + (46 + 0.014 * x) * f, 0.2]); }
      const q = polyS([...top, ...bot], 20); if (q.length > 2 && seen(q)) s += `<path d="${D(q)}" fill="${pool}" opacity="${n(a * MOON * 100) / 100}" style="mix-blend-mode:screen"/>`;
    }
  }
  // dust: 6-10 motes drifting in the lit air (around the lit lamps, else on the moon path)
  let box; const lit = bulbs.length ? bulbs : [[pr([60, 150, 90]).x, pr([60, 150, 90]).y]];
  box = [Math.max(-100, Math.min(...lit.map((p) => p[0])) - 230), Math.max(0, Math.min(...lit.map((p) => p[1])) - 80), Math.min(1180, Math.max(...lit.map((p) => p[0])) + 230), Math.min(1800, Math.max(...lit.map((p) => p[1])) + 520)];
  s += motes(t, { box, n: bulbs.length ? 6 + Math.min(4, bulbs.length + (bulbs.length > 1 ? 1 : 0)) : 6, col: bulbs.length ? E.bulb : pool, a: 0.5, seed: 4, k: 0.9 });
  return softLight(s);
}

const KEYMAP = { wall: "plaster", wallStripe: "plaster", wallT: "plaster", wallStripeT: "plaster", dado: "wood", trim: "wood", door: "wood", doorPanel: "wood", closetWood: "wood", slat: "wood", floor: "wood", floorT: "wood", ceil: "wood", ceilT: "wood", sled: "wood",
  rug1: "weave", rug2: "weave", rug3: "weave", rug4: "weave", coat1: "weave", coat2: "weave", coat3: "weave", coat4: "weave", coat5: "weave", tree: null, fence: null, post: null, porch: null, snow: null, snowS: null, snowIn: null, boot: null, bootFur: null, brass: null, shade: null, paper: null, phone: null };

// ---------------------------------------------------------------- hall()
export function hall(view, t = 0, o = {}) {
  if (o.mood != null) LB.mood(o.mood);
  const vo = typeof view === "string" ? BW.view(view) : view; CAM = BW.camera(vo); CC = CAM.C; CUT = vo.cut ?? []; VNAME = vo.name ?? (typeof view === "string" ? view : "");
  T = t; LAMP = (o.lamps ?? [1, 1, 1]).map((q) => clamp(q)); MOON = clamp(o.moon ?? 0); WIND = clamp(o.wind ?? 0); SNOWIN = clamp(o.snowIn ?? 0); KNOB = clamp(o.knob ?? 0); CLOSET = clamp(o.closet ?? 0);
  const Wt = LB.weights(); AMB = 0.76 * (Wt[0] + Wt[1] + Wt[2]) + 0.97 * Wt[3];
  OUT = []; SEQ = 0; KM = {}; SPR = ""; const cut = (k) => CUT.includes(k), id = sprigDef(), faces = faceBoxes();
  const A = (p) => { const q = pr(p); return { x: q.x, y: q.y, s: q.s, z: q.z }; };
  const mk = o.max ?? 1, KMAP = { ...KEYMAP }, dr = (svg, budget) => (o.dress === false || !svg ? svg : dressSet(svg, M, { map: { ...KMAP, ...KM }, budget: Math.round(budget * mk), min: 20, a: 0.7 }));
  // shell
  add(0, 0, dr(ceilingLayer(), 50));
  const full = { u0: 0, h0: 0, h1: 255 };
  if (!cut("north") && wallSeen(WL.north)) add(0, 0, dr(paintWall(WL.north, { ...full, u1: X1 }, id), 110));
  if (wallSeen(WL.south)) add(0, 0, dr(paintWall(WL.south, { ...full, u1: X1 }, id), 110));
  if (wallSeen(WL.east)) for (const [u0, u1, h0, h1] of [[0, 24, 0, 255], [P0.CLOSET.y1, Y1, 0, 255], [24, 136, P0.CLOSET.h, 255]]) add(0, 0, dr(paintWall(WL.east, { u0, u1, h0, h1 }, id), 25));
  if (wallSeen(WL.front)) { const fp = frontPieces(); for (const [u0, u1, h0, h1] of [...(cut("front") ? [] : fp.north), ...fp.south]) add(0, 0, dr(paintWall(WL.front, { u0, u1, h0, h1 }, id), 30)); }
  // things on the walls (rank 1) and standing things (rank 2)
  const addP = (rank, c, svg, r = 30, noFront = false) => { const z = dp(c); if (z < 20) return; const q = pr(c); add(rank, noFront ? 1e5 : z, svg, { x: q.x, y: q.y, r: r * q.s }); };
  if (wallSeen(WL.south)) { addP(1, [140, 238, 100], dr(shelfItem(), 18), 60); addP(1, [108, 238, 150], leafFrame(), 14); addP(1, P0.DRAWING, drawingItem(), 20); addP(1, [290, 236, 120], dr(hooksItem(), 40), 60); addP(1, LAMPS3[0], lampItem(0), 14); }
  if (!cut("north") && wallSeen(WL.north)) { addP(1, LAMPS3[1], lampItem(1), 14); addP(1, LAMPS3[2], lampItem(2), 14); addP(1, [190, 2, 188], clockItem(), 14); addP(1, [635, 2, 100], dr(backDoor(), 30), 60); }
  if (!/closet/.test(CUT.join())) { const th = CLOSET * 100 * D2R; addP(2, [700 - 56 * Math.sin(th), 136 - 56 * Math.cos(th), 100], dr(closetDoor(), 30), 60); }
  P0.BOOTS.forEach(([x, y], i) => addP(2, [x, y, 12], bootItem(i), 20));
  addP(2, [P0.SLED[0], P0.SLED[1], 50], dr(sledItem(), 18), 36);
  add(2, dp([393, 199, 100]), dr(stairsGroup(id), 60), { x: 540, y: 960, r: 0 }); OUT[OUT.length - 1].noFront = true;
  if (o.debug) console.log(OUT.map((i) => `${i.rank}:${(i.svg.length / 1024).toFixed(1)}`).join(" "));
  // assemble
  let back = "", mid = "", front = ""; const rest = OUT.filter((i) => i.rank > 0).sort((a, b) => a.rank - b.rank || b.z - a.z);
  for (const it of OUT.filter((i) => i.rank === 0)) back += it.svg;
  for (const it of rest) {
    if (!it.noFront && it.z < 90) { if (it.bb && faces.some((f) => Math.hypot(f.x - it.bb.x, f.y - it.bb.y) < f.r + it.bb.r)) continue; front += it.svg; }
    else if (o.split && it.z < o.split) mid += it.svg; else back += it.svg;
  }
  const floor = floorLayer(), chart = chartSvg();
  // room shading (clipped to the hall's own surfaces, so the outside snow through the holes stays blue)
  let room = ""; const lit = LAMP.map((l, i) => ({ l, i, p: pr(LAMPS3[i]), z: dp(LAMPS3[i]) })).filter((q) => q.l > 0.05 && q.z > 20);
  if (o.room !== false && lit.length) {
    const best = lit.sort((a, b) => b.l * b.p.s - a.l * a.p.s)[0], cid = LB.uid("rc"), regs = [], cl = (P3) => { const q = polyS(P3); if (q.length > 2) regs.push(D(q)); };
    cl([[0, 0, 0], [X1, 0, 0], [X1, Y1, 0], [0, Y1, 0]]); cl([[0, 0, CEIL], [X1, 0, CEIL], [X1, Y1, CEIL], [0, Y1, CEIL]]);
    if (!cut("north")) cl([[0, 0, 0], [X1, 0, 0], [X1, 0, CEIL], [0, 0, CEIL]]); cl([[0, Y1, 0], [X1, Y1, 0], [X1, Y1, CEIL], [0, Y1, CEIL]]); cl([[X1, 0, 0], [X1, Y1, 0], [X1, Y1, CEIL], [X1, 0, CEIL]]);
    if (wallSeen(WL.front)) { const fp = frontPieces(); for (const [u0, u1, h0, h1] of [...(cut("front") ? [] : fp.north), ...fp.south]) cl([WL.front.P(u0, h0), WL.front.P(u1, h0), WL.front.P(u1, h1), WL.front.P(u0, h1)]); }
    const mean = LAMP.reduce((a, b) => a + b, 0) / 3, wk = LB.weights().slice(0, 2).reduce((a, b) => a + b, 0);   // wk: calm + lamp share: the room's shade turns brown, not blue-mauve
    room = `<clipPath id="${cid}"><path d="${regs.join("")}"/></clipPath><g clip-path="url(#${cid})">${lightRoom({ x: best.p.x, y: best.p.y + 200, r: 1000, col: E.lamp, a: 0.07 * mean, dark: 0.36 * (1 - 0.4 * MOON) * (1 - 0.35 * wk), cool: mix(E.vig, ROOMWARM, wk), squash: 1.35 })}</g>`;
  }
  back = SPR + back + room; const floorS = dr(floor, 200);
  const at = {
    boots: P0.BOOTS.map(([x, y]) => A([x, y, 0])), sled: A([P0.SLED[0], P0.SLED[1], 40]), chart: A([2, 99, 100]), drawing: A(P0.DRAWING), gloves: A([166, 234.5, 104]), hook: A(P0.HOOK), hookA: A([290, 238, 168]), hookB: A([318, 238, 168]), clock: A([190, 0, 188]), leaf: A([108, 240, 150]),
    phone: A(P0.PHONE.at), L1: A(LAMPS3[0]), L2: A(LAMPS3[1]), L3: A(LAMPS3[2]), knob: A([P0.BACKDOOR.knobX, 0, P0.BACKDOOR.knobH]), closetDoor: A([700, 80, 100]), newel: A([245, 162.5, 116]), stairTop: A([STAIR_END, 199, 209]), rug: A([P0.RUG.c[0], P0.RUG.c[1], 0]),
    doorway: A([0, 150, 100]), window: A([0, 51, 135]), moonPath: A([350, 115, 0]),
  };
  return { back, floor: floorS, mid, front, chart: o.chartInBack ? "" : chart, light: lightLayer(t), at, cam: CAM, k: (x, y, h = 0) => pr([x, y, h]).s, view: vo, name: VNAME, faces, ...(o.chartInBack ? { back: back + chart } : {}) };
}
export const KEYS = Object.keys(WL);

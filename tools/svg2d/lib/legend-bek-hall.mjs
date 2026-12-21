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
const LAMPS3 = [P0.LAMPS.L1.at, P0.LAMPS.L2.at, P0.LAMPS.L3.at], D2R = Math.PI / 180, LR = 380, WH = 92;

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
  return Math.round(clamp(AMB + (1 - AMB) * clamp(a * 1.25 + m)) * 24) / 24;
}
// base colour shaded at a point: dark side = the base pulled toward the night blue; hex registered for dressSet under `kind`
function sh(base, P, nr, kind, max) { const l = lv(P, nr), col = mix(mix(base, M.tree, 0.5), base, l); if (kind) reg(col, kind, max); return col; }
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
        const base = mix(M.trim, M.trimT, tone * 0.45), col = sh(base, c0, wl.nr, "wood", 60);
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
      const base = odd ? M.wallStripe : M.wall;
      for (let j = 0; j < nb; j++) {
        const bLo = edges[j], bHi = Math.min(edges[j + 1], ceil), l0 = Math.max(lo0, bLo), l1 = Math.max(lo1, bLo); if (bHi <= Math.max(l0, l1) + 0.4) continue;
        const col = sh(base, wl.P((sa + sb) / 2, (Math.max(l0, l1) + bHi) / 2), wl.nr, "plaster", 40);
        s += quad([wl.P(sa, l0), wl.P(sb, l1), wl.P(sb, bHi), wl.P(sa, bHi)], col, 0.8);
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

// Wake the dead (draug, Norway): THE BOATHOUSE, THE PATH, THE BLACK SHORE. S2, 24 Dec 2026. Scene writers use ONLY this header.
// ============================== USAGE ==============================
//   import * as SH from "./legend-dr2-shore.mjs";     DR.resetIds(); DR.mood("night") first (look header); cameras = DP.cam("BACK", { dx, dz, zoom ... })
//   Every set returns { back, mid, front, light, at(name, ...) }: back -> figures -> mid (a thing between two figures, mostly "") -> figures nearer than it -> front -> light (screen layer, last before grade).
//
//   boat(cam, t, o)   the ONE boathouse seen from inside, any camera: BACK (7, 9A), FACE (9B, 10, 12), OUT (11B: side door left, sea doors and last board right).
//     o { wetFloor 0..1 (his water runs from the barrel to the gaps), drip 0..1 (water falls through the gaps, drops from the beams), glow 0..1 (his light on the boards), glowAt [x, y, z] metres (default his bundle over the barrel),
//         door 0..1 (side door: 0 shut with a thin line of snow light, 1 wide open: Ola in it), snowIn 0..1, him 0..1 (his long shadow on the floor towards us, default 1), barrel true, split metres (things nearer to the camera than this go to `front`, default 1.9) }
//     at: "seat" (top of the barrel) "barrel" "liv" "side" (feet in the side door) "sideOut" (outside of it) "last" (edge of the last board) "stage" (end of the logs, in the water) "water" (black water under the last board) "floor", x, z -> { x, y, m, Z }.   k = m * DP.WHO.x.hh
//   barrel({ x, y (middle of its foot), m (px per metre), look (0 = level .. 1 = from above, default .22), top true, glow }) -> { svg, seat: { x, y } }    the set draws it; use it alone in close shots
//   path(t, o)        6, from above, camera o.cam (default DP.CAM.PATH): snowy path, wet black tracks of huge boots down to the open doors and up again, half a boat beside the house.
//     at: "step", i (0 = nearest us .. SH.STEPS - 1 = on the sill; i may be 3.4: between two steps; the string that leads DOWN; + ang degrees of the boot on the screen)  "door" "roof" "halfBoat" "ground", x, z
//     o { cam, glow 0..1 (sea light in the tracks), back 0..1 (a huge dark back in the doors), lights 0..1 (one steady small light inside) }
//   farHouse(box, t, { back 0..1, glow 0..1, blink 0..1 })   4, 5: box { x, y, w, h } (it is clipped to it): the same place from the window: sea, boathouse, his back in it with light running down, wet tracks up to under the window and back.
//     -> { svg, light, at("door" | "under") }   blink = the light that answers her wave (1 = on)
//   shore(cam, t, o)  LONG (13) and LOW (14, 15), or any camera on the beach; head 180 shows the wall from outside.
//     o { come 0..1 or [u per boat] (half boats come in one after another), glow 0..1 (sea light in the waves, default 1), surf 0..1 (height of the waves, .8), boats true, lines z where the crowd stands (default [0.9, 2.1]) , tracks 0..1 (Ola's prints up the snow) }
//     at: "ground", x, z (on the slope: ground rises 0.12 per metre away from the water)   "line", i (0 = middle, then right, left, ...: x, y = WATER LINE there: a rising bundle is clipped at it; m; row)   "boat", i   "wall", x (its foot)   groundY(z)
//     Waves nearer to us than the crowd are in `front`: figures rise between two surf lines by themselves.
//   halfBoat({ x, y (water line, middle), m, v 0..3, side 1 | -1 (stem to the right | left), t, come 0..1 (0 = far out, small), glow, yaw, inWater true, high (camera height in metres, 1.6) }) -> svg      or { cam, at: [x, y, z], ... } in a set
//   blackWater({ cam, reach 0..1, phase, ... } | { from: [[x, y]..], to: [[x, y]..], m, reach, phase })   14, 15, 16, 19: a thin black sheet of sea water that shoots over the snow, stops, runs back.
//     cam version: o { z0 (where it comes from, 0), z1 (its farthest edge, -2.9), x0, x1 (default: the width of the picture), y(x, z) ground height (default the beach; yard: z0 20.2, z1 14, y: () => 0), depth 0..1 (0 thin sheet .. 1 knee deep: it stands higher) }
//     o { wet 0..1 (how far it has been: the dark wet snow it leaves), glow 0..1, seed }  -> { back (under the boots), front (foam and water lip over them, give it `cut`: z of the boots), edge(x) -> screen y (path: edge(u)) }
//   wave(t, { T 2.4, t0 0 }) -> { u, sway, step, reach, wet, brk }   the ONE beat: 0-.3 T sway back, .3-.62 three steps forward, BREAK at .62 T, sheet shoots up to .8, stops, runs back to 1.12 (overlaps the next). reach / wet feed blackWater.
//   shadowUnder(cam, x, z, w, { y 0, a .5, h }) -> svg   contact shadow of a figure w metres wide (hard edge).
//   skyNight(cam, t, { stars, aurora, moon: [x, y, r] | false }), seaPlane(cam, t, { y, z0, z1, glow })   if a scene needs sky or sea alone.
// COLOUR: everything M / E. Blue-green only where the drowned or the surf move (glow = 0 -> none at all).      Proof: node tools/svg2d/lib/legend-dr2-shore-proof.mjs grey | views | back | boats | motion | one <VIEW>
// ====================================================================
import * as DR from "./legend-dr2-look.mjs";
import * as DP from "./legend-dr2-plan.mjs";
const { M, E, hash, mix, lerp, clamp, uid, W, H } = DR, INK = DR.INK, rad = Math.PI / 180, TAU = Math.PI * 2;
const r1 = (v) => (Math.round(v * 10) / 10).toString().replace(/^(-?)0\./, "$1."), sm = (u) => { const v = clamp(u); return v * v * (3 - 2 * v); }, jit = (s, a = 1) => (hash(s) * 2 - 1) * a, frac = (v) => v - Math.floor(v);
// ---------------------------------------------------------------- the pinhole: polygons of the world, cut at the near plane, dropped when off the picture
const NEAR = 0.16, OFF = 70;
const camP = (c) => { const s = Math.sin(c.head * rad), k = Math.cos(c.head * rad), p = (c.pitch ?? 0) * rad, cp = Math.cos(p), sp = Math.sin(p); return ([x, y, z]) => { const dx = x - c.x, dz = z - c.z, Z0 = dx * s + dz * k, Yd = c.h - y; return [dx * k - dz * s, Yd * cp - Z0 * sp, Z0 * cp + Yd * sp]; }; };
const CP = new WeakMap(), toC = (c, p) => { let f = CP.get(c); if (!f) CP.set(c, f = camP(c)); return f(p); };
const px = (c, q) => { const m = c.f / q[2]; return [(c.cx ?? 540) + q[0] * m, c.hy + q[1] * m]; };
const lerp3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const seen = (P) => { let a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); f = Math.max(f, y); } return b > -OFF && a < W + OFF && f > -OFF && e < H + OFF && b - a + f - e > 0.6; };
export function poly(c, pts) {          // closed polygon -> screen points or null
  const q = pts.map((p) => toC(c, p)); let out = q;
  if (q.some((p) => p[2] < NEAR)) { out = []; q.forEach((a, i) => { const b = q[(i + 1) % q.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR; if (ia) out.push(a); if (ia !== ib) out.push(lerp3(a, b, (NEAR - a[2]) / (b[2] - a[2]))); }); if (out.length < 3) return null; }
  const P = out.map((p) => px(c, p)); return seen(P) ? P : null;
}
export function line(c, pts) {          // open line -> screen points or null
  const q = pts.map((p) => toC(c, p)), out = []; q.forEach((a, i) => { const b = q[i + 1], ia = a[2] >= NEAR; if (ia) out.push(a); if (b && ia !== b[2] >= NEAR) out.push(lerp3(a, b, (NEAR - a[2]) / (b[2] - a[2]))); });
  if (out.length < 2) return null; const P = out.map((p) => px(c, p)); return seen(P) ? P : null;
}
const D = (P, z = true) => P ? "M" + P.map(([x, y]) => r1(clamp(x, -400, 1480)) + " " + r1(clamp(y, -400, 2320))).join("L") + (z ? "Z" : "") : "";
const curve = (P, z = false, ten = 0.5) => DR.smoothPath(P, z, ten).replace(/-?\d*\.\d+/g, (v) => r1(+v));
const fill = (d, col, a = 1, x = "") => d ? `<path d="${d}" fill="${col}"${a < 1 ? ` opacity="${r1(a * 10) / 10}"` : ""}${x}/>` : "";
const stroke = (d, col, w, a = 1, x = "") => d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}${x}/>` : "";
const lw = (m, k = 0.02, lo = 1.6, hi = 6.5) => clamp(m * k, lo, hi);
const P3 = (c, x, y, z) => DP.at(c, x, y, z);
const Q3 = (P) => (P ? P : null);
// a collector: many small marks of one colour in ONE path
const bag = () => { const B = new Map(); return { f(key, d) { if (d) B.set(key, (B.get(key) ?? "") + d); }, out(style) { let s = ""; for (const [k, d] of B) { const [col, a, w] = k.split("|"); s += w ? stroke(d, col, +w, +(a || 1)) : fill(d, col, +(a || 1)); } return s; } }; };
// ---------------------------------------------------------------- boards: a wall / floor / roof of planks in the world
// o3 corner, U unit along the boards, V unit across; list of { v0, v1, segs: [[u0, u1]] }; lit(p, i) -> { col, hi, lo }
function planks(c, o3, U, V, list, lit, o = {}) {
  let base = ""; const B = bag(), g = o.gap ?? 0.012, sd = o.seed ?? 1, pt = (u, v) => add(add(o3, U, u), V, v);
  list.forEach((b, i) => b.segs.forEach(([u0, u1], j) => {
    if (u1 - u0 < 0.03) return; const s = sd * 37 + i * 7.3 + j * 3.1, w = b.v1 - b.v0, e = () => 0, a = b.v0 + g * (0.5 + hash(s)), z = b.v1 - g * (0.5 + hash(s + 1)), um = (u0 + u1) / 2, k = jit(s + 2, 0.012), k2 = jit(s + 3, 0.012);
    const P = poly(c, [pt(u0, a), pt(um, a + k), pt(u1, a + jit(s + 4, 0.006)), pt(u1 - 0.01 * hash(s + 5), z), pt(um, z + k2), pt(u0 + 0.01 * hash(s + 6), z)]); if (!P) return;
    const mid = pt(um, (a + z) / 2), L = lit(mid, s), m = c.f / Math.max(0.3, toC(c, mid)[2]); base += fill(D(P), L.col);
    B.f(L.lo + "|.55", D(Q3(poly(c, [pt(u0, lerp(a, z, 0.8)), pt(lerp(u0, u1, 0.4), lerp(a, z, 0.72 + 0.1 * hash(s + 7))), pt(u1, lerp(a, z, 0.84)), pt(u1, z), pt(u0, z)]))));
    if (o.bare) return;
    const lit1 = lerp(u0, u1, 0.05 + 0.3 * hash(s + 8)), lit2 = lerp(lit1, u1, 0.4 + 0.5 * hash(s + 9)); B.f(L.hi + "|.6", D(Q3(poly(c, [pt(lit1, lerp(a, z, 0.06)), pt(lit2, lerp(a, z, 0.05)), pt(lerp(lit1, lit2, 0.6), lerp(a, z, 0.15))]))));
    if (m * w < 26) return;
    for (let q = 0; q < (m * w > 70 ? 2 : 1); q++) { const v = lerp(a, z, 0.3 + 0.32 * q + jit(s + 11 + q, 0.08)), x0 = lerp(u0, u1, 0.06 + 0.2 * hash(s + 13 + q)), x1 = lerp(u0, u1, 0.6 + 0.36 * hash(s + 15 + q)), wv = 0.02; const Lp = line(c, [pt(x0, v), pt(lerp(x0, x1, 0.35), v + jit(s + 17 + q, wv)), pt(lerp(x0, x1, 0.7), v + jit(s + 19 + q, wv)), pt(x1, v)]); if (Lp) B.f(L.lo + "|.8|" + r1(lw(m, 0.007, 1.2, 3.4)), curve(Lp)); }
    if (hash(s + 21) > 0.62 && m * w > 34) { const kp = P3(c, ...pt(lerp(u0, u1, 0.2 + 0.6 * hash(s + 22)), lerp(a, z, 0.5))), kr = m * w * 0.1, al = o.knot ?? [1, 0.5]; if (kp.Z > 0.3) { B.f(L.lo + "|1", `M${r1(kp.x - kr * al[0])} ${r1(kp.y)}a${r1(kr * al[0])} ${r1(kr * al[1])} 0 1 0 ${r1(kr * al[0] * 2)} 0a${r1(kr * al[0])} ${r1(kr * al[1])} 0 1 0 ${r1(-kr * al[0] * 2)} 0Z`); } }
    if (o.nails && m > 90) for (const [nu, nv] of [[u0 + 0.05, 0.28], [u0 + 0.05, 0.72], [u1 - 0.05, 0.28], [u1 - 0.05, 0.72]]) { const p = P3(c, ...pt(nu, lerp(a, z, nv))); if (p.Z > 0.3) B.f(INK + "|.8|" + r1(lw(m, 0.02, 1.8, 6)), `M${r1(p.x)} ${r1(p.y)}h.1`); }
  }));
  return base + B.out();
}
// a square beam between two points: r half thick; dir = "down" side is dark
function beam(c, a, b, r, L, seed = 1, o = {}) {
  const A = P3(c, ...a), B = P3(c, ...b), ca = toC(c, a), cb = toC(c, b); if (ca[2] < NEAR && cb[2] < NEAR) return "";
  const P = line(c, [a, lerp3(a, b, 0.33), lerp3(a, b, 0.66), b]); if (!P) return ""; const N = P.length, w0 = r * c.f / Math.max(NEAR, ca[2]), w1 = r * c.f / Math.max(NEAR, cb[2]), dx = P[N - 1][0] - P[0][0], dy = P[N - 1][1] - P[0][1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sg = ny > 0 ? 1 : ny < 0 ? -1 : nx > 0 ? 1 : -1;
  const at = (i, v) => { const u = i / (N - 1), w = lerp(w0, w1, u) * v * (1 + jit(seed + i * 3.1, 0.06)); return [P[i][0] + nx * w * sg, P[i][1] + ny * w * sg]; }, idx = P.map((_, i) => i), strip = (v0, v1) => D([...idx.map((i) => at(i, v0)), ...idx.reverse().map((i) => at(i, v1))]) + (idx.reverse(), "");
  const m = (w0 + w1) / 2 / r; let s = fill(strip(-1, 1), L.col) + fill(strip(0.25, 1), L.lo, 0.9) + fill(strip(-0.95, -0.72), L.hi, 0.8);
  s += stroke(D(idx.map((i) => at(i, 0)), false), L.lo, lw(m, 0.008, 1.2, 3), 0.8) + stroke(strip(-1, 1), INK, lw(m, 0.018, 1.8, 6)); return s;
}
// rope / line with weight between points
const sagLine = (a, b, sag, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, p = lerp3(a, b, u); p[1] -= sag * 4 * u * (1 - u); return p; });
export function shadowUnder(cam, x, z, w, o = {}) { const y = o.y ?? 0, h = o.h ?? 0.34; const P = poly(cam, Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU; return [x + Math.cos(a) * w * 0.62 * (1 + jit(i + w * 7, 0.05)), y, z + Math.sin(a) * w * h]; })); return P ? fill(curve(P, true), INK, o.a ?? 0.5) : ""; }

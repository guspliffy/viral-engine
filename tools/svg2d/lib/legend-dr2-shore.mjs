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
  const P = out.map((p) => px(c, p)); if (!seen(P)) return null;
  let R = P; if (P.some(([x, y]) => x < -260 || x > 1340 || y < -260 || y > 2180)) for (const [ax, lim, sg] of [[0, -260, 1], [0, 1340, -1], [1, -260, 1], [1, 2180, -1]]) { const S = R; R = []; S.forEach((a, i) => { const b = S[(i + 1) % S.length], ia = (a[ax] - lim) * sg >= 0, ib = (b[ax] - lim) * sg >= 0; if (ia) R.push(a); if (ia !== ib) { const u = (lim - a[ax]) / (b[ax] - a[ax]); R.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } }); if (R.length < 3) return null; }
  return R;
}
export function line(c, pts) {          // open line -> screen points or null
  const q = pts.map((p) => toC(c, p)), out = []; q.forEach((a, i) => { const b = q[i + 1], ia = a[2] >= NEAR; if (ia) out.push(a); if (b && ia !== b[2] >= NEAR) out.push(lerp3(a, b, (NEAR - a[2]) / (b[2] - a[2]))); });
  if (out.length < 2) return null; const P = out.map((p) => px(c, p)); return seen(P) ? P : null;
}
const D = (P, z = true) => P ? "M" + P.map(([x, y]) => r1(x) + " " + r1(y)).join("L") + (z ? "Z" : "") : "";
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
// ---------------------------------------------------------------- sky and sea
const blob = (x, y, w, h, seed, n = 11) => { const P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + jit(seed + i * 2.7, 0.22), s = Math.sin(a); P.push([x + Math.cos(a) * w * k, y + s * h * k * (s > 0 ? 0.45 : 1)]); } return curve(P, true, 0.6); };
export function skyNight(cam, t = 0, o = {}) {
  const hy = o.hy ?? Math.min(H + 200, cam.hy - Math.tan((cam.pitch ?? 0) * rad) * cam.f), pan = (cam.head ?? 0) * -cam.f * 0.0175 + (cam.cx ?? 540) - 540, k = (o.k ?? cam.f / 1200), id = uid("sk"), top = o.top ?? -200, sd = o.seed ?? 5; if (hy < -40) return "";
  let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.sky}"/><stop offset=".55" stop-color="${mix(M.sky, M.sky2, 0.35)}"/><stop offset="1" stop-color="${mix(M.sky2, M.moonC, 0.12)}"/></linearGradient><rect x="-260" y="${r1(top)}" width="1600" height="${r1(hy - top + 6)}" fill="url(#${id})"/>`;
  const st = clamp(o.stars ?? 1); if (st > 0) { let a = "", b = ""; for (let i = 0; i < 46; i++) { const x = ((hash(sd + i * 3.1) * 1500 + pan * 0.9) % 1500 + 1500) % 1500 - 200, y = hy - (0.12 + 0.95 * hash(sd + i * 5.3)) * 1050 * k; if (y > top) (i % 5 ? (a += `M${r1(x)} ${r1(y)}h.1`) : (b += `M${r1(x)} ${r1(y)}h.1`)); } s += stroke(a, M.star, 3.4, 0.6 * st) + stroke(b, M.star, 6.5, (0.7 + 0.2 * Math.sin(t * 1.7)) * st); }
  if ((o.aurora ?? 1) > 0) for (let j = 0; j < 3; j++) { const T = [], B = []; for (let i = 0; i <= 9; i++) { const u = i / 9, x = -200 + u * 1500 + pan * 0.5, y = hy - (560 + j * 120 - 160 * u + 60 * Math.sin(u * 5 + j * 1.9 + t * 0.12)) * k; T.push([x, y - (110 + 60 * hash(sd + i + j * 9)) * k]); B.push([x, y + 14 * Math.sin(u * 9 + j) * k]); } s += fill(curve([...T, ...B.reverse()], true, 0.6), M.aurora, 0.1 * (o.aurora ?? 1) + 0.0001); }
  const mo = o.moon === undefined ? [0.24, 520, 58] : o.moon; if (mo) { const x = (mo[0] > 1.5 ? mo[0] : mo[0] * W) + pan, y = hy - mo[1] * k, r = mo[2] * k; s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 2.6)}" fill="${M.moonC}" opacity=".1"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 1.7)}" fill="${M.moonC}" opacity=".16"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${M.moonC}"/>`; }
  for (let i = 0; i < 9; i++) { const x = ((hash(sd + i * 7.7) * 1700 + pan + t * (3 + 3 * hash(i))) % 1700 + 1700) % 1700 - 300, y = hy - (0.1 + 0.1 * i + 0.05 * hash(sd + i)) * 900 * k, w = (150 + 190 * hash(sd + i * 3)) * k, h = (24 + 22 * hash(sd + i * 4)) * k; if (y < top - 80) continue; const deep = i % 2; s += fill(blob(x, y, w, h, sd + i * 13), deep ? M.cloudD : M.cloudC, 0.92) + fill(blob(x - w * 0.12, y - h * 0.32, w * 0.62, h * 0.42, sd + i * 17), mix(M.cloudC, M.moonC, 0.22), 0.55); }
  return s;
}
export function seaPlane(cam, t = 0, o = {}) {   // open black water: lit facets drifting, pale far band, sea light when glow > 0
  const y = o.y ?? 0, z0 = o.z0 ?? 0, z1 = o.z1 ?? 90, g = o.glow ?? 0, sd = o.seed ?? 3, X = o.x ?? [-60, 60]; const P = poly(cam, [[X[0], y, z0], [X[1], y, z0], [X[1] * 6, y, 900], [X[0] * 6, y, 900]]); if (!P) return "";
  let s = fill(D(P), M.water); const far = poly(cam, [[-400, y, 26], [400, y, 26], [900, y, 900], [-900, y, 900]]); s += fill(D(far), mix(M.water, M.waterL, 0.28)); const near = poly(cam, [[X[0], y, z0], [X[1], y, z0], [X[1], y, z0 + 5], [X[0], y, z0 + 4]]); s += fill(D(near), M.waterD, 0.55);
  const B = bag(); let z = Math.max(z0 + 0.3, (toC(cam, [cam.x, y, z0 + 0.3])[2] < 0.6 ? z0 + 0.8 : z0 + 0.3)), row = 0;
  while (z < z1 && row < 34) { const m = cam.f / Math.max(0.5, toC(cam, [cam.x, y, z])[2]), cell = clamp(170 / m, 1, 11), xc = cam.x + (z - cam.z) * Math.tan((cam.head ?? 0) * rad), n = Math.ceil(620 / m / cell) + 1, i0 = Math.floor(xc / cell);
    for (let i = i0 - n; i <= i0 + n; i++) { const q = i * 13.7 + row * 41.3 + sd, ph = t * (0.32 + 0.2 * hash(q)) + hash(q + 1), a = Math.sin(Math.PI * frac(ph)) ** 0.7, cy = Math.floor(ph), w = cell * (0.35 + 0.5 * hash(q + cy * 3.3)) * a, x = (i + hash(q + cy * 5.1)) * cell + 0.5 * Math.sin(t * 0.5 + q); if (x < X[0] || x > X[1] || w < 0.05) continue; const h = Math.max(1.4 / m, w * 0.055) * a, zz = z * (1 + 0.05 * jit(q + 7)); const L = [[x - w / 2, y, zz], [x - w * 0.1, y + h, zz + h], [x + w / 2, y, zz + h * 0.4], [x + w * 0.08, y - h * 0.5, zz - h]]; const pp = poly(cam, L); if (!pp) continue; const kind = hash(q + cy); B.f(kind < 0.44 ? M.waterD + "|.8" : kind < 0.9 ? M.waterL + "|.7" : M.foam + "|.6", curve(pp, true, 0.7)); if (g > 0 && hash(q + cy * 2 + 9) < 0.26 * g && m > 26) B.f(E.seaM + "|.8", curve(pp.map(([a1, b1]) => [a1 + 4, b1 + 5]), true, 0.7)); }
    z += Math.max(0.35, z * 0.17 - (z0 < 0 ? 0 : 0)); row++; }
  return s + B.out();
}
// foam: ONE mass of overlapping round heaps along a line of screen points; sz(i) = heap radius px
function foam(P, sz, seed, o = {}) { let d = "", d2 = ""; const Q = []; P.forEach((p, i) => { const b = P[i + 1]; Q.push([p, i]); if (b) { const r = Math.max(2, (sz(i) + sz(i + 1)) / 2), k = Math.min(6, Math.floor(Math.hypot(b[0] - p[0], b[1] - p[1]) / (r * 1.15))); for (let j = 1; j <= k; j++) Q.push([[lerp(p[0], b[0], j / (k + 1)), lerp(p[1], b[1], j / (k + 1))], i + j / (k + 1)]); } }); const n = Q.length, S0 = sz; for (let i = 0; i < n; i++) { const w = Q[i][1], i0 = Math.floor(w), r = lerp(S0(i0), S0(Math.min(P.length - 1, i0 + 1)), w - i0), P = Q.map((q) => q[0]); if (r < 0.7) continue; const x = P[i][0] + jit(seed + i * 1.9, r * 0.5), y = P[i][1] + jit(seed + i * 2.3, r * 0.22), rr = r * (0.65 + 0.7 * hash(seed + i * 3.7)), sq = o.sq ?? 0.55; d += `M${r1(x - rr)} ${r1(y)}a${r1(rr)} ${r1(rr * sq)} 0 1 0 ${r1(rr * 2)} 0a${r1(rr)} ${r1(rr * sq)} 0 1 0 ${r1(-rr * 2)} 0Z`; if (i % 3 === 1 && rr > 4) d2 += `M${r1(x - rr * 0.7)} ${r1(y + rr * sq * 0.55)}q${r1(rr * 0.7)} ${r1(rr * sq * 0.6)} ${r1(rr * 1.4)} 0`; } return fill(d, o.col ?? M.foam, o.a ?? 1) + stroke(d2, o.sh ?? M.waterL, o.lw ?? 2.4, 0.7); }
const sparks = (P, t, seed, g, r = 5) => { if (g <= 0.02) return ""; let a = "", b = ""; P.forEach(([x, y], i) => { const f = Math.sin(Math.PI * frac(t * (0.8 + hash(seed + i)) + hash(seed + i * 2.1))) * g; if (f < 0.25) return; const q = r * f * (0.5 + hash(seed + i * 3)); a += `M${r1(x - q * 1.6)} ${r1(y)}q${r1(q * 1.6)} ${r1(-q)} ${r1(q * 3.2)} 0q${r1(-q * 1.6)} ${r1(q)} ${r1(-q * 3.2)} 0Z`; if (f > 0.6) b += `M${r1(x)} ${r1(y)}h.1`; }); return fill(a, E.sea, 0.9) + stroke(b, E.seaCore, r * 0.62); };
const haloAt = (x, y, r, a, col = E.sea) => { const id = uid("hl"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r1(a * 100) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="url(#${id})"/>`; };
// ---------------------------------------------------------------- hulls: l to the stem, b across (+ = its right), y up; clinker strakes
const hullP = (G) => { const wd = (l) => G.B * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(l) / G.L, 2.3)), 0.8), kl = (l) => G.rise * Math.pow(Math.abs(l) / G.L, 3.2), sh = (l) => G.H + G.S * Math.pow(Math.abs(l) / G.L, 2.4); return { wd, kl, sh, p: (l, sd, v) => [l, sd * wd(l) * (1 - Math.pow(1 - v, 2.4)), kl(l) + (sh(l) - kl(l)) * Math.pow(v, 1.6)] }; };
const VAR = [ { B: 0.85, H: 0.85, S: 0.75, L: 3.1, mast: 4.3, yard: 2.5, drop: 2.6, tilt: -4, seed: 3 }, { B: 0.95, H: 0.95, S: 0.6, L: 2.7, mast: 3.9, yard: 2.7, drop: 1.9, tilt: 7, seed: 21 }, { B: 0.75, H: 0.78, S: 0.95, L: 3.3, mast: 4.7, yard: 2.1, drop: 3.1, tilt: 3, seed: 47 }, { B: 0.9, H: 0.9, S: 0.7, L: 2.9, mast: 3.6, yard: 2.6, drop: 2.2, tilt: -15, seed: 68 } ];
export function halfBoat(o = {}) {
  const V = VAR[(o.v ?? 0) % 4], t = o.t ?? 0, g = o.glow ?? 0, sd = V.seed, side = o.side ?? 1, come = sm(o.come ?? 1);
  let cam = o.cam, w0 = o.at; if (!cam) { const m = o.m * lerp(0.35, 1, come), hh = o.high ?? 1.6, Z = 14; cam = { x: 0, z: -Z, h: hh, head: 0, f: m * Z, hy: o.y - hh * m, cx: o.x }; w0 = [0, 0, 0]; }
  const inW = o.inWater ?? true, sink = inW ? 0.26 : 0, bob = inW ? 0.05 * Math.sin(t * 1.5 + sd) : 0, yaw = (o.yaw ?? -42) * rad, roll = inW ? 0.05 * Math.sin(t * 1.15 + sd * 2) : (o.roll ?? 0.13), pit = inW ? 0.035 * Math.sin(t * 1.5 + sd + 1) : 0, cy = Math.cos(yaw), sy = Math.sin(yaw);
  const Wd = ([l, b, y]) => { const y1 = y * Math.cos(roll) - b * Math.sin(roll) + l * pit, b1 = b * Math.cos(roll) + y * Math.sin(roll), L = (l - 0.9) * side; return [w0[0] + L * cy + b1 * sy, w0[1] + y1 - sink + bob, w0[2] - L * sy + b1 * cy]; };
  const Hu = hullP({ ...V, rise: 0.35 }), pl = (pts) => poly(cam, pts.map(Wd)), m = DP.at(cam, ...w0).m, N = 7, LS = Array.from({ length: N + 1 }, (_, i) => V.L * Math.pow(i / N, 0.85)), VS = [0, 0.3, 0.52, 0.72, 0.87, 1], ink = lw(m, 0.02, 1.3, 6);
  const ctr = toC(cam, Wd([0.9, 0, 0.5])), facing = (sg) => { const q = toC(cam, Wd([0.9, sg, 0.5])); return q[2] < ctr[2]; }, nearS = facing(1) ? 1 : -1, cutSeen = toC(cam, Wd([-1, 0, 0.5]))[2] < toC(cam, Wd([0, 0, 0.5]))[2] + 0.35;
  let s = "", hull = "";
  const strakes = (sg, inn) => { let q = "", lo = "", hi = "", ln = ""; for (let j = 0; j < 5; j++) { const a = LS.map((l) => Hu.p(l, sg, VS[j])), b = LS.map((l) => Hu.p(l, sg, VS[j + 1])), P = pl([...a, ...b.reverse()]); if (!P) continue; q += fill(D(P), inn ? mix(M.hullD, INK, 0.35 - j * 0.05) : j === 4 ? mix(M.hullL, M.hull, 0.55) : mix(M.hull, M.hullD, hash(sd + j * 3) * 0.3)); if (!inn) { const c1 = LS.map((l) => Hu.p(l, sg, lerp(VS[j], VS[j + 1], 0.3))); lo += D(pl([...LS.map((l) => Hu.p(l, sg, VS[j])), ...c1.reverse()])); const e = line(cam, LS.slice(1, 6).map((l) => Wd(Hu.p(l, sg, lerp(VS[j], VS[j + 1], 0.8))))); if (e && j % 2) hi += D(e, false); } const e2 = line(cam, LS.map((l) => Wd(Hu.p(l, sg, VS[j + 1])))); if (e2) ln += curve(e2); } return q + fill(lo, inn ? INK : M.hullD, inn ? 0.4 : 0.6) + stroke(hi, M.hullL, ink * 0.8, 0.6) + stroke(ln, INK, ink * (inn ? 0.6 : 0.75), 0.9); };
  hull += strakes(-nearS, cutSeen || true);
  // ribs and bench inside, dark
  for (const l of [0.55, 1.15, 1.75]) { const R = [0.2, 0.5, 0.8, 1].map((v) => Hu.p(l, -nearS, v)), q = line(cam, R.map(Wd)); if (q) hull += stroke(curve(q), mix(M.hull, INK, 0.25), m * 0.07) ; }
  // the mast stands right behind the cut; sail behind the near side
  const mastL = 0.34, yTop = V.mast, mast = line(cam, [[mastL, 0, 0.1], [mastL + 0.02, 0, yTop]].map(Wd));
  const yw = 26 * rad * (nearS * side), tl = V.tilt * rad, S3 = (u, v) => { const a = (u - 0.5) * V.yard, bell = 0.34 * Math.sin(Math.PI * clamp(v * 0.9)) * (0.8 + 0.2 * Math.sin(t * 2.1 + sd)), sw = 0.05 * v * Math.sin(t * 2.6 + u * 4 + sd); return [mastL + 0.1 + a * Math.sin(yw) * 0.2 + bell + sw + a * Math.cos(tl) * 0.8, a * 0.62, yTop - 0.3 - v * V.drop + a * Math.sin(tl)]; };
  const NU = 7, bot = []; for (let i = 0; i < NU; i++) { const u0 = i / NU, u1 = (i + 1) / NU, L = 0.62 + 0.46 * hash(sd + i * 5.1), L2 = L - 0.05 - 0.13 * hash(sd + i * 2.3), fl = hash(sd + i) > 0.5; bot.push([u0 + 0.012, fl ? L : L2], [lerp(u0, u1, 0.3 + 0.4 * hash(sd + i * 7)), L + 0.05 - 0.1 * hash(sd + i * 9)], [u1 - 0.012, fl ? L2 : L]); if (i < NU - 1) bot.push([u1 + jit(sd + i, 0.01), Math.min(L2, 0.7) - 0.05 - 0.24 * hash(sd + i * 11)]); }
  const sailP = pl([[0, 0], [0.25, 0.015], [0.5, 0.02], [0.75, 0.015], [1, 0], [1.02, 0.25], [0.985, 0.5]].map(([u, v]) => S3(u, v)).concat(bot.slice().reverse().map(([u, v]) => S3(u, v)), [S3(0.02, 0.5), S3(-0.02, 0.25)]));
  if (sailP) { const id = uid("sl"), hole = [[0.3, 0.42, 0.055, 0.11], [0.72, 0.6, 0.07, 0.09], [0.62, 0.22, 0.03, 0.05]].slice(0, 1 + (sd % 3)).map(([u, v, a, b]) => D(pl(Array.from({ length: 7 }, (_, i) => { const an = i / 7 * TAU, k = 0.7 + 0.6 * hash(sd + i + u * 9); return S3(u + Math.cos(an) * a * k, v + Math.sin(an) * b * k); })))).join(""), d = D(sailP);
    let inn = ""; for (let i = 0; i < 7; i++) { const u0 = i / 7, u1 = (i + 0.42) / 7; inn += D(pl([S3(u0, -0.05), S3(u1, -0.05), S3(u1 + 0.01, 0.5), S3(u1, 1.2), S3(u0, 1.2), S3(u0 + 0.01, 0.5)])); }
    let seams = ""; for (let i = 1; i < 7; i++) seams += D(line(cam, [0, 0.3, 0.6, 0.95].map((v) => Wd(S3(i / 7, v)))), false); let reef = ""; for (const v of [0.3, 0.52]) { reef += D(line(cam, [0, 0.25, 0.5, 0.75, 1].map((u) => Wd(S3(u, v)))), false); for (let i = 0; i < 6; i++) reef += D(line(cam, [Wd(S3((i + 0.5) / 6, v)), Wd(S3((i + 0.5) / 6 + 0.01, v + 0.06))]), false); }
    const patch = D(pl([S3(0.42, 0.5), S3(0.56, 0.48), S3(0.57, 0.66), S3(0.43, 0.68)])), low = D(pl([S3(-0.1, 0.66), S3(0.3, 0.6), S3(0.7, 0.7), S3(1.1, 0.6), S3(1.1, 1.3), S3(-0.1, 1.3)]));
    s += `<clipPath id="${id}"><path clip-rule="evenodd" d="${d}${hole}"/></clipPath><g clip-path="url(#${id})">` + fill(d, M.sail) + fill(inn, M.sailD, 0.45) + fill(D(pl([S3(0.06, 0.08), S3(0.3, 0.05), S3(0.34, 0.5), S3(0.12, 0.6)])), M.sailL, 0.5) + fill(low, M.sailD, 0.6) + fill(patch, mix(M.sailL, M.sail, 0.4)) + stroke(patch, INK, ink * 0.5, 0.8, ` stroke-dasharray="${r1(ink * 2)} ${r1(ink * 2)}"`) + stroke(seams, INK, ink * 0.5, 0.55) + stroke(reef, M.rope, ink * 0.75, 0.75) + `</g>` + stroke(d + hole, INK, ink); }
  if (mast) { const [a, b] = mast; const w = m * 0.055; s += fill(D([[a[0] - w, a[1]], [a[0] + w, a[1]], [b[0] + w * 0.6, b[1]], [b[0] - w * 0.6, b[1]]]), M.hull) + fill(D([[a[0] + w * 0.2, a[1]], [a[0] + w, a[1]], [b[0] + w * 0.6, b[1]], [b[0] + w * 0.1, b[1]]]), M.hullD) + stroke(D([[a[0] - w, a[1]], [a[0] + w, a[1]], [b[0] + w * 0.6, b[1]], [b[0] - w * 0.6, b[1]]]), INK, ink * 0.8);
    const ya = line(cam, [S3(-0.06, -0.02), S3(0.5, -0.01), S3(1.06, -0.02)].map(Wd)); if (ya) s += stroke(D(ya, false), INK, m * 0.1 + ink * 1.5) + stroke(D(ya, false), M.hull, m * 0.1) + stroke(D(ya.map(([x, y]) => [x, y - m * 0.02]), false), M.hullL, m * 0.022, 0.7);
    const stay = [line(cam, [[mastL, 0, yTop], [V.L * 0.97, 0, Hu.sh(V.L) - 0.1]].map(Wd)), line(cam, [Wd([mastL, 0, yTop - 0.1]), Wd([0.12, nearS * V.B * 0.95, V.H])]), line(cam, [Wd([mastL, 0, yTop - 0.1]), Wd([1.1, nearS * V.B * 0.9, V.H])])]; s = stroke(stay.map((q) => D(q, false)).join(""), mix(M.rope, INK, 0.45), ink * 0.7) + s; }
  let nearH = strakes(nearS, false); const gun = line(cam, LS.map((l) => Wd(Hu.p(l, nearS, 1)))), gun2 = line(cam, LS.map((l) => Wd(Hu.p(l, -nearS, 1)))); if (gun2) hull += stroke(curve(gun2), INK, m * 0.075 + ink) + stroke(curve(gun2), M.hullL, m * 0.06); if (gun) nearH += stroke(curve(gun), INK, m * 0.085 + ink) + stroke(curve(gun), M.hullL, m * 0.07) + stroke(curve(gun.map(([x, y]) => [x, y + m * 0.018])), M.hull, m * 0.028);
  const st = line(cam, [[V.L * 0.93, 0, 0.22], [V.L * 0.99, 0, 0.7], [V.L * 1.015, 0, Hu.sh(V.L)], [V.L * 1.05, 0, Hu.sh(V.L) + 0.45], [V.L * 1.0, 0, Hu.sh(V.L) + 0.62]].map(Wd)); if (st) nearH += stroke(curve(st), INK, m * 0.13 + ink) + stroke(curve(st), M.hull, m * 0.13) + stroke(curve(st.map(([x, y]) => [x - m * 0.03, y])), M.hullL, m * 0.03, 0.8);
  // THE CUT: a clean flat face: pale plank ends all round, the dark inside behind it, keel and bench cut through as well
  const ring = (k, up = 0) => [...VS.slice().reverse().map((v) => { const q = Hu.p(0, -1, v); return [0, q[1] * k, Math.max(q[2], up)]; }), ...VS.map((v) => { const q = Hu.p(0, 1, v); return [0, q[1] * k, Math.max(q[2], up)]; })];
  let cut = ""; const out = pl(ring(1)), inn = pl(ring(0.87, 0.085)); if (cutSeen && out && inn) { const face = D(out) + D(inn.slice().reverse()), dk = D(inn); cut += fill(dk, mix(M.hullD, INK, 0.62)); for (const [l, w] of [[1.4, 0.72], [0.8, 0.86]]) { const R = pl([...VS.slice().reverse().map((v) => Hu.p(l, -1, v)), ...VS.map((v) => Hu.p(l, 1, v))].map(([a, b, y]) => [a, b * 0.86, Math.max(0.09, y)])); if (R) cut += stroke(D(R, false), mix(M.hull, INK, 0.3), m * 0.045); }
    const bench = pl([[0, -V.B * 0.84, V.H * 0.66], [0, V.B * 0.84, V.H * 0.66], [0, V.B * 0.84, V.H * 0.58], [0, -V.B * 0.84, V.H * 0.58]]), bt = pl([[0, -V.B * 0.84, V.H * 0.66], [0, V.B * 0.84, V.H * 0.66], [0.32, V.B * 0.82, V.H * 0.66], [0.32, -V.B * 0.82, V.H * 0.66]]); cut += fill(D(bt), M.hull) + fill(D(bench), mix(M.hullL, M.pine ?? M.hullL, 0.2)) + stroke(D(bench), INK, ink * 0.6);
    cut += `<path fill-rule="evenodd" d="${face}" fill="${mix(M.hullL, M.snowL, 0.3)}"/>` + stroke(face, INK, ink); let nk = ""; VS.slice(1, 5).forEach((v) => [-1, 1].forEach((g2) => { const a = Hu.p(0, g2, v); nk += D(pl([[0, a[1], a[2]], [0, a[1] * 0.87, Math.max(0.085, a[2])], [0, a[1] * 0.87, Math.max(0.085, a[2]) + 0.012]])); })); cut += stroke(nk, INK, ink * 0.6); }
  s = hull + s; const order = cutSeen ? nearH + cut : cut + nearH; s += order;
  const snowy = pl([[1.2, 0, Hu.sh(1.2) + 0.03]]) ; void snowy;
  if (!inW) return s;
  const wl = DP.at(cam, w0[0], w0[1], w0[2]), id = uid("wl"), span = V.L * 0.75, wave = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [wl.x + (u - 0.5) * 2.1 * span * m, wl.y + (Math.sin(t * 1.9 + u * 11 + sd) * 0.03 + 0.03) * m]; });
  const cl = `<clipPath id="${id}"><path d="M-900 -900H2000V${r1(wave[12][1])}L${wave.slice().reverse().map(([x, y]) => r1(x) + " " + r1(y)).join("L")}L-900 ${r1(wave[0][1])}Z"/></clipPath>`;
  const refl = fill(curve([[wl.x - span * m * 0.95, wl.y], [wl.x + span * m * 0.95, wl.y], [wl.x + span * m * 0.6, wl.y + m * 0.32], [wl.x - span * m * 0.5, wl.y + m * 0.4]], true), M.waterD, 0.85);
  return `<g${come < 0.999 ? ` opacity="${r1(clamp(come * 4) * 10) / 10}"` : ""}>` + refl + cl + `<g clip-path="url(#${id})">${s}</g>` + (g > 0 ? stroke(curve(wave.slice(1, 12).map(([x, y]) => [x, y + m * 0.05])), E.seaM, m * 0.09, 0.75 * g) + stroke(curve(wave.slice(2, 11).map(([x, y]) => [x, y + m * 0.045])), E.sea, m * 0.035, 0.9 * g) : "") + foam(wave.filter((_, i) => i > 0 && i < 12), (i) => m * (0.05 + 0.05 * hash(sd + i)), sd, { lw: 1.6 }) + `</g>`;
}
// STUBS (replaced below in the next commits)

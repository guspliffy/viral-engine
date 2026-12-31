// Izanami: THE LAND OF THE DEAD: cave with the stone door, hall of the veiled gods, tunnel, slope. A4 (Opus 5.6), 22 Dec 2026. Geometry = legend-iz-plan.mjs, colours = legend-iz-look.mjs, light = legend-iz-light.mjs.
// ============================== USAGE ==============================
//   import * as IU from "./legend-iz-under.mjs";      per frame: IZ.resetIds(); IZ.mood("blue" | "flame" | "day") FIRST; const U = IU.under("KISS", t, { door: 0.12 });
//   BLUE order:   U.back -> B.back -> U.mid -> people -> U.front -> B.screen -> IZ.grade() IZ.vignette() IZ.grain()      (B = IL.blue({ faces, t }))
//   FLAME order:  U.back -> L.floor -> U.mid -> people -> U.front -> L.dark -> L.screen -> grade, vignette, grain           (L = IL.pool({ ...IP.poolAt(v), t, dying }))
//   Zoom: one <g transform="${IP.cam(...)}"> round all of it; everything is drawn 80 px over the picture's edge.
//   under(view, t, o) -> { back (behind people), mid (small things on the floor, low mist: still behind people), front (over people: rock edge, roots; only at the picture's edges), at(name, ...) , view }
//   views  cave: KISS PALM WAVE SNIFF SNIFF.wide RICE BITE BITE.gap SMILE SNAP.A SNAP.B SNAP.C GLOW SCREAM SCREAM.wall GAP | hall: HALL HANDS.A HANDS.B LIPS TURN SHELL STEP.A STEP.B TALL | tunnel: HUNT | slope: SLOPE GRAPES DOWN (mood "day")
//   o:  door 0..1   how far the slab stands open: 0.12 = a hand (default), 0.36 = his shoulders (default of GAP), 1 = as wide as the slab. The slab always stands LEFT of the gap, the right jamb never moves.
//       glow 0..1.6 strength of the line of light in the gap (default 1; BITE.gap: swell it with her voice)
//       run         tunnel phase in rings (default t * 2.2): keep it rising while he runs
//       nod 0..1    the three gods bow their heads (HALL; default 0; ease it slow and heavy)      dust 0..1.5 (default follows nod; hold it up ~1 s after the nod)
//       light       { x, y, r } = the pool, so stones and rock near it are drawn warm (default IP.poolAt(view) in flame views, null in blue views; move it with the flame)
//       near 0..1   parallax push: front and back move apart (default 0)      things: false = no small finds      grey: true = grey boxes
//   at(name): any anchor of IP.VIEWS[view] and:  "gap" [x, y] middle of the opening | "edge", v 0..1 (top..bottom) -> a point on the slab's free edge (claws go here; it moves with door) | "jamb", v
//       "floorY" -> y of the floor's far edge | "ledge", i 0..8 -> [x, y, k] (SCREAM.wall: feet point + size) | "step", i (0 = nearest), v 0..1 -> [x, y] on the step (SLOPE, DOWN) | "crack" -> [x, y] (SLOPE)
//       tunnel: at("floor" | "wallL" | "wallR" | "ceil", u 0 far .. 1 near, v = 0.5 across) -> { x, y, s, ang }   s = scale (1 = him at the front), ang = deg that puts feet on that surface
//   Alone: veiled({ x, y, k, floor, nod, t, seed }) -> svg   one god (head centre, k = px per hh, floor = y of the hem).   slab(...), roots(...), finds: pot bowl haniwa beads fishbone birdbone (x, y, s, seed).
// Rock moves only by wet shine, roots, drops, mist. Pure functions of (t, numbers). 40-190 KB per view.
import * as IZ from "./legend-iz-look.mjs";
import * as IP from "./legend-iz-plan.mjs";
import { mist as mist0 } from "./folklore/finish.mjs";
const { M, E, hash, mix, clamp, lerp, uid } = IZ;
const mist = (t, o) => { const g = mist0(t, o), old = g.match(/id="([^"]+)"/)[1], id = uid("m"); return g.replaceAll(`"${old}"`, `"${id}"`).replaceAll(`#${old})`, `#${id})`); };      // finish.mjs counts its ids over the whole run; here they start again every frame
const R = (v) => Math.round(v), R1 = (v) => Math.round(v * 10) / 10, O = (v) => Math.round(v * 100) / 100, j = (s, a = 1) => (hash(s) * 2 - 1) * a, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const FRAME = "M-80,-80H1160V2000H-80Z";
const fill = (d, f, a = 1, x = "") => (d ? `<path d="${d}" fill="${f}"${a < 1 ? ` opacity="${O(a)}"` : ""}${x}/>` : "");
const line = (d, c, w, a = 1, x = "") => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${O(a)}"` : ""}${x}/>` : "");
const EO = ' fill-rule="evenodd"', INK = () => M.ink;
const clipTo = (d, inner, x = "") => { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"${x}/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
let PR = R, G = false, LT = null;      // grey boxes; the light pool of this call
const near = (x, y) => (LT ? Math.exp(-(((x - LT.x) / LT.r) ** 2 + ((y - LT.y) / (LT.r * 1.05)) ** 2) * 1.25) * (LT.a ?? 1) : 0);

// ---------------------------------------------------------------- the one cut: a knife line through stone: corners joined by curves that belly out
function cutSegs(pts, seed, belly, closed) {
  let d = ""; const N = pts.length, L = closed ? N : N - 1;
  for (let i = 0; i < L; i++) {
    const p = pts[i], q = pts[(i + 1) % N], dx = q[0] - p[0], dy = q[1] - p[1], b = belly * (0.35 + 0.9 * hash(seed + i * 3)) * (hash(seed + i * 7 + 1) < 0.62 ? 1 : -0.9), b2 = b * (0.55 + 0.8 * hash(seed + i * 5 + 2)) * (hash(seed + i * 9 + 4) < 0.52 ? -1 : 1);      // about half of them S-curves: waves, no bat wings
    d += `C${PR(p[0] + dx * 0.3 - dy * b)},${PR(p[1] + dy * 0.3 + dx * b)} ${PR(p[0] + dx * 0.74 - dy * b2)},${PR(p[1] + dy * 0.74 + dx * b2)} ${PR(q[0])},${PR(q[1])}`;
  }
  return d;
}
const cut = (pts, seed, belly = 0.16, closed = true) => `M${PR(pts[0][0])},${PR(pts[0][1])}` + cutSegs(pts, seed, belly, closed) + (closed ? "Z" : "");
// a stone face seen as a wave: pts = its free edge from left to right (stone hangs on the side `out`), close = the corner points that close it off screen
function ridge(pts, close, o = {}) {
  const { seed = 1, belly = -0.13, tone = M.rock, lit = M.rockLit, deep = M.rockD, lip = 26, out = 1, ink = 5, wet = 0, t = 0, marks = 1, rim = 0, layers = 2 } = o, N = pts.length;
  const norm = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L * out, (b[0] - a[0]) / L * out]; };
  const off = (w, s) => pts.map((p, i) => { const m = norm(i), q = w * (0.3 + 1.1 * hash(seed + s + i * 2)); return [p[0] + m[0] * q, p[1] + m[1] * q]; });
  const tail = close.map((p) => `L${R(p[0])},${R(p[1])}`).join("") + "Z", e = cut(pts, seed, belly, false), p1 = off(lip, 60), p3 = off(lip * 6.6, 120), warm = (c, i, a) => (LT ? mix(c, M.warmRock, a * near(pts[i][0], pts[i][1])) : c), md = Math.floor(N / 2);
  let s = fill(e + tail, warm(lit, md, 0.95)) + fill(cut(p1, seed, belly, false) + tail, warm(tone, md, 0.5));
  if (G) return s + line(e, INK(), ink);
  s = fill(e + tail, warm(lit, md, 0.95)) + fill(cut(p1, seed, belly, false) + tail, warm(mix(tone, lit, 0.42), md, 0.6)) + fill(cut(off(lip * 2.7, 90), seed, belly, false) + tail, warm(tone, md, 0.35));
  if (layers > 1) s += fill(cut(p3, seed + 5, belly, false) + tail, warm(mix(tone, deep, 0.7), md, 0.15));
  if (o.ribs) s += clipTo(e + tail, o.ribs.map(([x, y, sl, th], i) => ribbon(x, y, sl, th, seed + 40 + i * 7, [mix(tone, lit, 0.4), mix(tone, lit, 0.8), tone])).join(""));
  if (marks) for (let i = 0; i < N - 1; i++) if (hash(seed + i * 13) < 0.62 * marks) { const m = norm(i), u = 0.25 + 0.5 * hash(seed + i * 17), x = lerp(pts[i][0], pts[i + 1][0], u), y = lerp(pts[i][1], pts[i + 1][1], u), q = lip * (1.7 + 1.6 * hash(seed + i * 19)); s += hatch(x + m[0] * q, y + m[1] * q, Math.atan2(m[1], m[0]), lip * 1.15, seed + i * 23, M.rockDD, 0.55); }
  s += line(e, INK(), ink) + line(e, INK(), ink * 1.75, 0.6, ` stroke-dasharray="${[0, 1, 2, 3].map((q) => R(16 + 70 * hash(seed * 7 + q))).join(" ")}"`);
  if (rim) s += line(e, E.rimBlue, 3, rim, ` transform="translate(${R1(-norm(md)[0] * 5)} ${R1(-norm(md)[1] * 5)})" stroke-dasharray="${R(90 + 120 * hash(seed + 8))} ${R(40 + 60 * hash(seed + 9))}"`);
  if (wet) { const w = off(lip * 0.45, 60); s += line(cut(w, seed, belly, false), mix(lit, E.white, 0.5), 3.4, 0.55 * wet, ` stroke-dasharray="46 118 14 260" stroke-dashoffset="${R1(-t * 7 - seed * 31)}"`); }
  return s;
}
function hatch(x, y, a, L, seed, col, al = 0.6) {
  let d = ""; const n = 3 + Math.floor(3 * hash(seed)), c = Math.cos(a), s = Math.sin(a);
  for (let i = 0; i < n; i++) { const v = (i - n / 2) * L * 0.27, l = L * (0.5 + 0.7 * hash(seed + i)), k = j(seed + i * 3, L * 0.09), ax = x - s * v + c * k, ay = y + c * v + s * k, bx = ax + c * l, by = ay + s * l, w = L * 0.035; d += `M${R1(ax - s * w)},${R1(ay + c * w)}L${R1(bx)},${R1(by)}L${R1(ax + s * w)},${R1(ay - c * w)}Z`; }
  return fill(d, col, al);
}
function crack(x, y, a, L, seed, w = 3, col = INK(), al = 0.8) {
  let d = `M${R(x)},${R(y)}`, px = x, py = y; const side = Math.floor(1 + hash(seed) * 2);
  for (let i = 0; i < 4; i++) { const an = a + j(seed + i, 0.62), l = L * (0.2 + 0.14 * hash(seed + i * 3)), nx = px + Math.cos(an) * l, ny = py + Math.sin(an) * l; d += `L${R(nx)},${R(ny)}`; if (i === side) d += `l${R(Math.cos(a + 0.9) * L * 0.2)},${R(Math.sin(a + 0.9) * L * 0.2)}M${R(nx)},${R(ny)}`; px = nx; py = ny; }
  return line(d, col, w, al);
}
// strata: a long wave of stone in terraces, bright lip, middle step, then the rock again (key-I1)
function ribbon(x, y, sl, th, seed, c) {
  const N = 6, up = Array.from({ length: N + 1 }, (_, i) => { const X = -130 + 1360 * i / N + (i % N ? j(seed + i, 80) : 0); return [X, y + sl * (X - x) + (i % 2 ? -1 : 1) * th * (0.35 + 0.9 * hash(seed + 30 + i)) + j(seed + 60 + i, th * 0.5)]; });
  const band = (q, sd, f, lo) => { const b = up.map(([X, Y], i) => [X + th * 0.12, Y + th * q * (lo + (1 - lo) * hash(sd + i * 3))]).reverse(); return fill(cut(up, seed, -0.1, false) + `L${R1(b[0][0])},${R1(b[0][1])}` + cutSegs(b, seed + 3, 0.075, false) + "Z", f); };
  return band(3.1, seed + 9, mix(c[0], c[2], 0.55), 0.4) + band(1.75, seed + 5, c[0], 0.3) + band(0.75, seed + 2, c[1], 0.12) + line(cut(up, seed, -0.1, false), INK(), 5);
}
// one rock ring round a hole
function ringPts(cx, cy, rx0, ry, N, seed, rough) { return Array.from({ length: N }, (_, i) => { const an = (i + j(seed + i, 0.34)) / N * Math.PI * 2 - Math.PI / 2, q = 1 + j(seed + 50 + i, rough), r = typeof ry === "function" ? ry(an) : ry, rx = typeof rx0 === "function" ? rx0(an) : rx0; return [cx + Math.cos(an) * rx * q, cy + Math.sin(an) * r * q, an]; }); }
function ring(o) {
  const { cx, cy, rx, ry, N = 13, seed = 1, rough = 0.09, lip = 24, tone = M.rock, lit = M.rockLit, deep = M.rockD, ink = 5, belly = 0.13, wet = 0, t = 0, marks = 1, layers = 2 } = o, p = ringPts(cx, cy, rx, ry, N, seed, rough);
  const off = (w, s) => p.map(([x, y, a], i) => { const q = w * (0.22 + 1.15 * hash(seed + s + i * 2)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), e = cut(p, seed, belly), hit = (LT ? Math.max(...p.filter((q) => q[0] > -80 && q[0] < 1160 && q[1] > -80 && q[1] < 2000).map((q) => near(q[0], q[1])), 0) : 0), w = (c, a) => (LT ? mix(c, M.warmRock, a * hit) : c);
  let s = fill(FRAME + e, w(lit, 0.9), 1, EO) + fill(FRAME + cut(off(lip, 60), seed, belly), w(tone, 0.35), 1, EO);
  if (G) return s + line(e, INK(), ink);
  if (layers > 0) s = fill(FRAME + e, w(lit, 0.9), 1, EO) + fill(FRAME + cut(off(lip, 60), seed, belly), w(mix(tone, lit, 0.42), 0.6), 1, EO) + fill(FRAME + cut(off(lip * 2.9, 90), seed, belly), w(tone, 0.35), 1, EO);
  if (layers > 1) s += fill(FRAME + cut(off(lip * 7.4, 120), seed + 5, belly), w(mix(tone, deep, 0.7), 0.1), 1, EO);
  if (o.ribs) { let q = ""; o.ribs.forEach(([y, sl, th], i) => { q += ribbon(540, y, sl, th, seed + 77 + i * 7, o.rc ? [...o.rc, tone] : [w(mix(tone, lit, 0.42), 0.35), w(mix(tone, lit, 0.8), 0.5), tone]); }); s += clipTo(FRAME + e, q, ' clip-rule="evenodd"'); }
  if (marks) p.forEach(([x, y, a], i) => { if (hash(seed + i * 13) < 0.5 * marks) { const q = lip * (1.6 + 2 * hash(seed + i * 19)); const X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; if (X > -60 && X < 1140 && Y > -60 && Y < 1980) s += hash(seed + i * 29) < 0.72 ? hatch(X, Y, a, lip * 1.25, seed + i * 23, M.rockDD, 0.55) : crack(X, Y, a, lip * 4.2, seed + i, 3, M.rockDD); } });
  s += line(e, INK(), ink) + line(e, INK(), ink * 1.75, 0.6, ` stroke-dasharray="${[0, 1, 2, 3].map((q) => R(16 + 70 * hash(seed * 7 + q))).join(" ")}"`);
  if (wet) s += line(cut(off(lip * 0.5, 60), seed, belly), mix(lit, E.white, 0.5), 3.4, 0.5 * wet, ` stroke-dasharray="52 170 16 330" stroke-dashoffset="${R1(-t * 7 - seed * 31)}"`);
  return s;
}

// ---------------------------------------------------------------- roots, drops
function taper(p, w) {      // p = points, w = widths
  const n = p.length, L = [], Q = []; for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * w[i] / 2, y = (b[0] - a[0]) / l * w[i] / 2; L.push([p[i][0] + x, p[i][1] + y]); Q.push([p[i][0] - x, p[i][1] - y]); }
  const run = (a) => { let d = ""; for (let i = 1; i < a.length - 1; i++) { const m = i === a.length - 2 ? a[i + 1] : [(a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2]; d += `Q${R1(a[i][0])},${R1(a[i][1])} ${R1(m[0])},${R1(m[1])}`; } return d; };
  Q.reverse(); return `M${R1(L[0][0])},${R1(L[0][1])}${run(L)}L${R1(Q[0][0])},${R1(Q[0][1])}${run(Q)}Z`;
}
export function root({ x, y = -90, len = 420, w = 34, seed = 1, t = 0, ang = 0, ink = 5 }) {
  const D = [], S = [], tips = [], sway = (v, q) => 7 * v * v * Math.sin(t * 0.7 + seed + q) + 3 * v * Math.sin(t * 1.13 + seed * 2);
  const grow = (x0, y0, a, L, w0, dep, sd, v0) => {
    const N = dep === 0 ? 10 : dep === 1 ? 6 : 4, p = [[x0, y0]]; let q = a, px = x0, py = y0; const ws = [w0];
    for (let i = 1; i < N; i++) { q += (i % 2 ? 1 : -1) * (0.12 + 0.36 * hash(sd + i * 3)) * (hash(sd) < 0.5 ? 1 : -1); q = lerp(q, a * (dep ? 0.45 : 0.6), 0.3); const l = L / (N - 1); px += Math.sin(q) * l; py += Math.cos(q) * l; p.push([px, py]); ws.push(Math.max(2.6, w0 * (1 - i / (N - 1)) ** 0.85)); }
    const vv = (i) => v0 + (L / len) * (i / (N - 1)) * (dep ? 1 : 1), P = p.map(([X, Y], i) => [X + sway(vv(i), 0) * (dep ? 1.15 : 1), Y]);
    D.push(taper(P, ws)); if (dep < 2) S.push(taper(P.slice(0, -1).map(([X, Y], i) => [X - ws[i] * 0.2, Y]), ws.slice(0, -1).map((z) => z * 0.26))); tips.push(P[N - 1]);
    if (dep < 2) for (let i = 1; i < N - (dep ? 1 : 1); i++) for (let b = 0; b < (dep ? 1 : 2); b++) if (hash(sd + i * 11 + b * 5) < (dep ? 0.3 : 0.5)) { const side = b ? -1 : 1; grow(p[i][0], p[i][1], (Math.atan2(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])) + side * (0.35 + 0.42 * hash(sd + i * 7 + b)), L * (0.26 + 0.34 * hash(sd + i * 9 + b)) * (dep ? 0.9 : 1), ws[i] * 0.62, dep + 1, sd + i * 31 + b * 17 + 3, vv(i)); }
  };
  grow(x, y, ang, len, w, 0, seed * 13.7, 0);
  const d = D.join(""), c = LT ? mix(M.root, M.rootLit, 0.8 * near(x, y + len)) : mix(M.root, M.rootLit, 0.6), id = uid("rt");
  return { svg: `<path id="${id}" d="${d}" fill="${c}" stroke="${INK()}" stroke-width="${R1(ink * 1.7)}" stroke-linejoin="round" paint-order="stroke"/><use href="#${id}" style="stroke:none"/>` .replace(`<use href="#${id}" style="stroke:none"/>`, fill(d, c) + fill(S.join(""), M.rootLit, 0.75)), tip: tips[0] };
}
export function roots(list, t, o = {}) { if (G) return ""; let s = ""; list.forEach(([x, len, w = 30, ang = 0, y = -90], i) => { const r = root({ x, y, len: len * 1.4, w: w * 1.02, ang, seed: (o.seed ?? 1) + i * 3, t, ink: o.ink ?? 4.4 }); s += r.svg; if (o.drops !== false && i % 2 === 0) s += drop(t, r.tip[0], r.tip[1], o.floor ?? 1800, (o.seed ?? 1) + i); }); return s; }
export function drop(t, x, y0, y1, seed = 1) {
  const T = 3.4 + 3 * hash(seed * 3), u = (((t / T + hash(seed * 5)) % 1) + 1) % 1 * T, c = mix(M.slabLit, E.white, 0.45), tear = (X, Y, k, a) => fill(`M${R1(X)},${R1(Y - 13 * k)}Q${R1(X + 6 * k)},${R1(Y)} ${R1(X)},${R1(Y + 5 * k)}Q${R1(X - 6 * k)},${R1(Y)} ${R1(X)},${R1(Y - 13 * k)}Z`, c, a);
  if (u < 1.2) return tear(x, y0 + 6, 0.3 + 0.8 * sm(u / 1.2), 0.85); const v = u - 1.2, y = y0 + 6 + 1500 * v * v;
  if (y < y1) return tear(x, y, 1.2, 0.8); const q = v - Math.sqrt((y1 - y0 - 6) / 1500);
  return q < 0.45 ? line(`M${R1(x - 46 * q / 0.45)},${R1(y1)}a${R1(46 * q / 0.45)},${R1(9 * q / 0.45)} 0 1 0 ${R1(92 * q / 0.45 + 0.1)},0a${R1(46 * q / 0.45)},${R1(9 * q / 0.45)} 0 1 0 ${R1(-92 * q / 0.45 - 0.1)},0`, c, 2.6, 0.7 * (1 - q / 0.45)) : "";
}

// ---------------------------------------------------------------- small finds, made with love (x, y = the point on the floor, s = px height)
const at0 = (x, y, s, rot, inner) => `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(rot)}) scale(${O(s / 100)})">${inner}</g>`;
const cel = (d, f, sh, dSh, lt, dLt, w = 5) => fill(d, f) + clipTo(d, fill(dSh, sh) + fill(dLt, lt)) + line(d, INK(), w);
export function pot(x, y, s = 90, seed = 1, rot = 0) {
  const b = "M-22,-96C-26,-88 -20,-84 -18,-78C-46,-70 -56,-44 -46,-20C-40,-4 -20,2 0,2C22,2 42,-4 47,-22C56,-46 44,-70 18,-78C20,-84 27,-88 22,-96C10,-92 -10,-92 -22,-96Z", c = M.wood;
  return at0(x, y, s, rot, cel(b, c, M.woodD, "M8,-100C40,-60 44,-20 -20,4L70,10L70,-100Z", M.woodLit, "M-36,-56C-32,-66 -26,-70 -18,-72C-24,-58 -30,-40 -28,-24C-36,-32 -38,-46 -36,-56Z")
    + line("M-49,-46C-20,-36 22,-36 50,-46M-48,-32C-20,-22 22,-22 49,-32", M.woodD, 3.4, 0.9) + line("M-38,-42l5,7l6,-6l5,8l7,-6l5,7l7,-6l5,6l7,-6l6,6l6,-7l6,6l6,-8", M.straw, 3, 0.8) + fill("M-22,-96C-10,-100 10,-100 22,-96C10,-91 -10,-91 -22,-96Z", M.rockDD) + line("M-22,-96C-10,-100 10,-100 22,-96C10,-91 -10,-91 -22,-96Z", INK(), 3.6) + (hash(seed) < 0.6 ? line("M18,-78l8,14l-7,9l9,12", INK(), 3) : ""));
}
export function bowl(x, y, s = 60, seed = 1, rot = 0) {      // a bowl with old rice, somebody ate here
  const b = "M-58,-46C-54,-14 -34,-2 -18,0L18,0C36,-2 54,-14 58,-46C30,-36 -30,-36 -58,-46Z", r = "M-52,-48C-44,-66 -26,-64 -18,-76C-4,-86 12,-78 20,-70C34,-70 46,-60 52,-48C30,-38 -30,-38 -52,-48Z";
  return at0(x, y, s, rot, fill(r, M.riceD) + fill("M-46,-52C-38,-66 -24,-64 -16,-74C-4,-82 8,-76 14,-68C2,-62 -18,-50 -46,-52Z", M.rice) + line("M-30,-54l6,-3M-12,-64l6,2M4,-56l7,-2M22,-60l5,3M-4,-74l5,2M34,-52l5,-3", M.riceD, 3) + line(r, INK(), 4) + cel(b, M.woodD, M.rockDD, "M10,-50C24,-24 10,-6 -20,2L70,6L70,-50Z", M.wood, "M-50,-38C-46,-22 -38,-12 -28,-8C-34,-20 -36,-30 -36,-36Z") + (hash(seed) < 0.5 ? line("M30,-62L78,-92M36,-58L84,-82", M.woodLit, 5) : ""));
}
export function haniwa(x, y, s = 170, seed = 1, rot = 0) {      // a clay figure half sunk in the floor: tube body, hollow eyes, one arm up
  const c = mix(M.wood, M.rootLit, 0.45), d = "M-22,2L-24,-46C-34,-42 -44,-34 -46,-20C-48,-14 -56,-14 -56,-22C-56,-40 -42,-54 -25,-58C-26,-66 -20,-70 -16,-72C-22,-80 -22,-94 -14,-99C-6,-104 8,-104 15,-98C22,-92 22,-80 16,-72C22,-70 26,-66 25,-60C38,-62 46,-74 46,-86C46,-94 56,-94 56,-86C56,-66 44,-50 25,-46L24,2Z";
  return at0(x, y, s, rot, cel(d, c, M.woodD, "M6,-104C16,-80 2,-70 10,-58C6,-30 8,-10 4,6L70,6L70,-104Z", M.woodLit, "M-18,-90C-16,-96 -10,-99 -4,-99C-10,-92 -12,-84 -11,-78C-17,-80 -20,-84 -18,-90Z") + fill("M-10,-88C-8,-91 -4,-90 -3,-87C-5,-84 -9,-85 -10,-88ZM4,-87C6,-90 10,-90 11,-87C9,-84 6,-84 4,-87ZM-4,-78C-1,-80 3,-80 5,-78C3,-75 -2,-75 -4,-78Z", M.rockDD) + line("M-22,-64C-8,-58 8,-58 22,-64", M.woodD, 3.4) + fill("M-14,-58a3,3 0 1 0 6,0a3,3 0 1 0 -6,0M-3,-55a3,3 0 1 0 6,0a3,3 0 1 0 -6,0M8,-58a3,3 0 1 0 6,0a3,3 0 1 0 -6,0", M.bead) + line("M-24,-34L24,-34M-24,-26L24,-26", M.woodD, 3, 0.8) + line("M20,-20l-9,8l5,9", INK(), 3) + fill("M-40,6C-30,-8 -14,-4 0,-7C16,-10 30,-6 42,6Z", M.floorD) + line("M-40,4C-30,-8 -14,-4 0,-7C16,-10 30,-6 42,4", INK(), 3.6));
}
const COMMA = "M0,-20C15,-20 22,-8 20,4C17,20 2,30 -14,28C-4,22 0,14 -2,9C-16,10 -21,-2 -17,-11C-14,-17 -7,-20 0,-20Z";
export function beads(x, y, s = 60, seed = 1) {
  let q = line("M-60,-4C-34,14 30,14 62,-10C76,-22 58,-30 44,-26", M.strawD, 3); [[-52, 0, 20], [-20, 6, -30], [16, 5, 60], [50, -8, 130]].forEach(([a, b, r], i) => { q += `<g transform="translate(${a} ${b}) rotate(${r + 40 * hash(seed + i)}) scale(.62)">${fill(COMMA, M.bead)}${fill("M-9,-13C-4,-18 6,-17 11,-11C4,-14 -4,-12 -9,-6Z", M.beadL)}${fill("M-3,-9a3,3 0 1 0 6,0a3,3 0 1 0 -6,0", M.beadD)}${line(COMMA, INK(), 5)}</g>`; });
  return at0(x, y, s, 0, q);
}
export function fishbone(x, y, s = 60, seed = 1, rot = 0) {
  let d = "M-54,0C-20,-7 30,-6 62,0"; for (let i = 0; i < 8; i++) { const a = -40 + i * 12, l = 20 - Math.abs(i - 2.5) * 2; d += `M${a},-3l${-8},${-l}M${a},-1l-8,${l}`; } d += "M62,0l22,-17M62,0l22,15";
  const h = "M-54,-16C-78,-16 -92,-4 -96,2C-84,14 -64,16 -50,12C-54,4 -56,-6 -54,-16Z"; return at0(x, y, s, rot, line(d, INK(), 9) + line(d, M.bone, 4.6) + fill(h, M.bone) + line(h, INK(), 4) + fill("M-80,-3a4.5,4.5 0 1 0 9,0a4.5,4.5 0 1 0 -9,0", INK()));
}
export function birdbone(x, y, s = 60, seed = 1, rot = 0) {
  const one = (r, k) => `<g transform="rotate(${r}) scale(${k})">${((d) => fill(d, M.bone) + line(d, INK(), 4.4))("M-44,-5C-40,-16 -56,-22 -60,-10C-72,-8 -66,8 -56,6C-52,12 -42,10 -42,4L40,6C40,16 54,16 56,6C66,2 60,-12 52,-9C48,-18 38,-12 40,-5Z")}</g>`; return at0(x, y, s, rot, one(-24, 1) + one(30, 0.8));
}
const FIND = { pot, bowl, haniwa, beads, fishbone, birdbone };
const things = (list) => (G ? "" : (list ?? []).map(([k, x, y, s, rot = 0], i) => (["pot", "bowl", "haniwa", "fishbone", "birdbone"].includes(k) ? fill(`M${R(x - s * 0.7)},${R(y)}Q${R(x)},${R(y - s * 0.16)} ${R(x + s * 0.75)},${R(y + s * 0.02)}Q${R(x)},${R(y + s * 0.2)} ${R(x - s * 0.7)},${R(y)}Z`, M.rockDD, 0.6) : "") + FIND[k](x, y, s, i * 7 + R(x), rot)).join(""));

// ---------------------------------------------------------------- the slab door. x = the right jamb, w = slab width, y0..y1 its height; door = opening / w
export function slab({ x = 260, w = 400, y0 = 230, y1 = 1000, door = 0.12, glow = 1, seed = 4, t = 0, warm = 0 } = {}) {
  const op = Math.max(2, door * w), e = x - op, h = y1 - y0, u = h / 1000, th = Math.min(46 * u + 8, op * 0.5 + 4), tp = 16 * u, lv = clamp(glow, 0, 1.6), g = uid("s"), gc = M.gapGlow, br = 1 + 0.03 * Math.sin(t * 1.3);
  const jx = (v) => x + 7 * u * Math.sin(v * 9 + seed), hole = `M${R1(e - 60)},${R(y0 + 24 * u)}L${R(jx(0.05))},${R(y0 + 6 * u)}L${R(jx(0.3))},${R(y0 + 0.3 * h)}L${R(jx(0.62))},${R(y0 + 0.62 * h)}L${R(jx(1))},${R(y1)}L${R1(e - 60)},${R(y1)}Z`;
  const wide = Math.max(26, op * 0.5) * (0.6 + 0.4 * lv) * br;
  let s = fill(hole, M.gapDark) + `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${R1(x + 8)}" y1="0" x2="${R1(x - wide * 1.9)}" y2="0"><stop offset="0" stop-color="${gc}" stop-opacity="${O(Math.min(1, 0.95 * lv))}"/><stop offset="0.3" stop-color="${gc}" stop-opacity="${O(Math.min(1, (LT ? 0.6 : 0.3) * lv))}"/><stop offset="1" stop-color="${gc}" stop-opacity="${O((LT ? 0.12 : 0.02) * lv)}"/></linearGradient>` + fill(hole, `url(#${g})`);
  // jamb: the thin line of light on the living rock
  const jl = `M${R(jx(0.05))},${R(y0 + 6 * u)}L${R(jx(0.3))},${R(y0 + 0.3 * h)}L${R(jx(0.62))},${R(y0 + 0.62 * h)}L${R(jx(1))},${R(y1)}`; s += line(jl, INK(), 11 * u + 5) + line(jl, mix(gc, E.white, 0.3 * Math.min(1, lv)), 5 + 6 * u, Math.min(1, 0.6 + 0.4 * lv));
  // the slab: free edge at x = e, chipped; its thickness catches the light
  const L = e - w, f = [[L, y0 + 34 * u], [L + 0.4 * w, y0 + 10 * u], [e - 60 * u - th, y0], [e - th - 6 * u, y0 + 22 * u], [e - th, y0 + 70 * u], [e - th + 3, y0 + 0.24 * h], [e - th - 11 * u, y0 + 0.27 * h], [e - th - 1, y0 + 0.31 * h], [e - th + 2, y0 + 0.55 * h], [e - th - 7 * u, y0 + 0.575 * h], [e - th, y0 + 0.6 * h], [e - th + 3, y1], [L, y1]];
  const face = `M${f.map((p) => `${R1(p[0])},${R1(p[1])}`).join("L")}Z`, side = `M${R1(e - th - 40 * u)},${R1(y0 + 8 * u)}L${R1(e - 14 * u)},${R1(y0 + tp)}L${R1(e)},${R1(y0 + 60 * u)}L${R1(e + 2)},${R1(y0 + 0.4 * h)}L${R1(e - 5 * u)},${R1(y0 + 0.43 * h)}L${R1(e)},${R1(y0 + 0.47 * h)}L${R1(e + 1)},${R1(y1)}L${R1(e - th - 40 * u)},${R1(y1)}Z`;
  s += fill(side, mix(M.slabLit, gc, 0.35 * Math.min(1, lv))) + line(side, INK(), 4 + 3 * u);
  if (G) return s + fill(face, M.slab) + line(face, INK(), 6);
  const at = (a, b) => [L + a * w, y0 + b * h]; let m = fill(`M${R(L)},${R(y0 - 20)}L${R(L + 0.42 * w)},${R(y0 - 20)}C${R(L + 0.3 * w)},${R(y0 + 0.25 * h)} ${R(L + 0.62 * w)},${R(y0 + 0.42 * h)} ${R(L + 0.4 * w)},${R(y0 + 0.6 * h)}C${R(L + 0.3 * w)},${R(y0 + 0.8 * h)} ${R(L + 0.55 * w)},${R(y0 + 0.9 * h)} ${R(L + 0.5 * w)},${R(y1)}L${R(L)},${R(y1)}Z`, mix(M.slab, M.slabD, 0.62));
  m += fill(`M${R(L)},${R(y0 + 0.66 * h)}C${R(L + 0.3 * w)},${R(y0 + 0.6 * h)} ${R(L + 0.6 * w)},${R(y0 + 0.78 * h)} ${R(e)},${R(y0 + 0.74 * h)}L${R(e)},${R(y1)}L${R(L)},${R(y1)}Z`, M.slabD, 0.55);
  const lt = `M${R1(L)},${R1(y0 + 34 * u)}L${R1(L + 0.4 * w)},${R1(y0 + 10 * u)}L${R1(e - 60 * u - th)},${R1(y0)}L${R1(e - th - 6 * u)},${R1(y0 + 22 * u)}L${R1(e - th)},${R1(y0 + 70 * u)}L${R1(e - th)},${R1(y0 + 0.95 * h)}`; m += line(lt, M.slabLit, 22 * u + 3, 0.85) + line(lt, mix(M.slab, M.slabD, 0.4), 3, 0.8, ` transform="translate(${R1(-17 * u)} ${R1(15 * u)})" stroke-dasharray="${R(170 * u + 30)} ${R(50 * u)} 40 30"`);
  [[0.3, 0.14, 1.9, 0.3], [0.86, 0.36, 2.5, 0.34], [0.55, 0.62, 1.2, 0.3], [0.2, 0.8, 0.5, 0.26]].forEach(([a, b, q, l], i) => { const p = at(a, b); m += crack(p[0], p[1], q, l * h, seed + i * 5, 2 + 2 * u); });
  for (let i = 0; i < 15; i++) { const p = at(0.06 + 0.84 * hash(seed + i * 3), 0.05 + 0.92 * hash(seed + i * 5)); m += i % 3 ? hatch(p[0], p[1], 0.7 + j(seed + i, 0.25), 62 * u + 6, seed + i * 9, M.slabD, 0.8) : hatch(p[0], p[1], 0.7, 40 * u + 6, seed + i * 9, M.slabLit, 0.7); }
  [[0.12, 0.95], [0.55, 0.985], [0.8, 0.02], [0.35, 0.03]].forEach(([a, b], i) => { const p = at(a, b); let d = ""; for (let q = 0; q < 6; q++) { const X = p[0] + j(seed + i * 9 + q, 60 * u), Y = p[1] + j(seed + i * 11 + q, 20 * u), r = (9 + 15 * hash(seed + q + i * 4)) * u; d += cut(ringPts(X, Y, r * 1.5, r, 7, seed + q * 3 + i, 0.2), q, 0.2); } m += fill(d, M.moss, 0.9); });
  s += fill(face, LT ? M.slab : mix(M.slab, M.slabD, 0.3)) + clipTo(face, m) + line(face, INK(), 5 + 3 * u) + line(lt, E.rimBlue, 2.6, LT ? 0.15 : 0.6, ` transform="translate(0 ${R1(-5 * u - 3)})" stroke-dasharray="${R(260 * u)} ${R(80 * u)}"`);
  return s;
}

// ---------------------------------------------------------------- one of the three gods: a mountain of hanging cloth. No face, only weight
export function veiled({ x = 540, y = 520, k = 500, floor = 1240, nod = 0, t = 0, seed = 1, lit = 1 } = {}) {
  const f = (floor - y) / k, q = sm(nod), br = Math.sin(t * 1.55 + seed * 1.7), sh = 0.008 * br, dn = (v) => q * (v < 0.16 ? 0.085 : 0.085 * (1 - sm((v - 0.16) / 0.32)));
  const P = (a, v) => { const w = 1 - sm((v - 0.3) / 0.9), hd = 1 - sm((v - 0.02) / 0.3), sw = 0.006 * Math.sin(t * 0.8 + v * 5 + seed) * sm((v - 0.5) / 0.6); return [x + (a * (1 + sh * w * 1.6 + 0.05 * q * hd) + sw) * k, y + (v + dn(v) - sh * w + 0.0 * hd) * k]; }, s2 = (p) => `${R1(p[0])},${R1(p[1])}`;
  const curve = (L) => { const p = L.map((a) => P(a[0], a[1])); let d = `M${s2(p[0])}`; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; d += `C${R1(b[0] + (c[0] - a[0]) / 6)},${R1(b[1] + (c[1] - a[1]) / 6)} ${R1(c[0] - (e[0] - b[0]) / 6)},${R1(c[1] - (e[1] - b[1]) / 6)} ${s2(c)}`; } return d; };
  const half = [[0, -0.285], [0.085, -0.265], [0.155, -0.185], [0.185, -0.06], [0.208, 0.08], [0.262, 0.22], [0.335, 0.34], [0.372, 0.5], [0.385, 0.7], [0.4, 0.86], [0.44, 1.0], [0.452, 1.14], [0.435, f - 0.08], [0.45, f]], L0 = [...half].reverse().map(([a, b], i) => [-a * (1 + 0.03 * j(seed + i)), b]);
  const body = curve([...L0, ...half.slice(1)]) + "Z", c = M.veil, cd = M.veilD, cl = M.veilL, dd = mix(cd, M.gapDark, 0.5), pale = mix(c, cl, 0.6), ed = `L${s2(P(0.7, f + 0.03))}L${s2(P(-0.7, f + 0.03))}Z`;
  const pleat = (col, a0, v0, a1, v1, w, bow = 0) => { const L = [], Q = [], wd = [0, 0.4, 0.8, 1]; for (let i = 0; i < 4; i++) { const u = i / 3, a = lerp(a0, a1, u) + bow * Math.sin(Math.PI * u), v = lerp(v0, v1, u); L.push([a - w * wd[i] / 2, v]); Q.unshift([a + w * wd[i] / 2, v]); } return fill(curve(L) + "L" + curve(Q).slice(1) + "Z", col); };      // a fold: a point above, wide below
  if (G) return fill(body, c) + line(body, INK(), 6);
  let m = "";
  // the mantle: dark side away from the light, folds that fall from the crown over the shoulders
  m += fill(curve([[0.06, -0.3], [0.13, -0.16], [0.17, 0.05], [0.25, 0.24], [0.3, 0.42], [0.31, 0.7], [0.37, 0.92], [0.37, f + 0.03]]) + `L${s2(P(0.7, f))}L${s2(P(0.7, -0.3))}Z`, mix(c, cd, 0.7));
  [[-0.13, -0.1, -0.235, 0.5, 0.035], [-0.165, 0.1, -0.33, 0.62, 0.05], [0.14, -0.08, 0.26, 0.5, 0.04], [0.185, 0.14, 0.345, 0.64, 0.045]].forEach(([a, v, b, w, q]) => { m += pleat(cd, a, v, b, w, q, a < 0 ? 0.015 : -0.015); }); [[-0.145, -0.14, -0.3, 0.42, 0.026], [-0.2, 0.2, -0.36, 0.72, 0.03], [0.12, -0.16, 0.21, 0.34, 0.016]].forEach(([a, v, b, w, q]) => { m += pleat(cl, a, v, b, w, q * lit, 0.01); });
  // inside the mantle: the pale veil that hangs over the face, smooth as an egg, down to the lap. Nothing looks out of it
  const inner = [[-0.02, -0.215], [-0.085, -0.18], [-0.122, -0.08], [-0.128, 0.05], [-0.14, 0.2], [-0.185, 0.4], [-0.215, 0.62], [-0.2, 0.86], [0, 0.93], [0.2, 0.86], [0.215, 0.62], [0.185, 0.4], [0.14, 0.2], [0.128, 0.05], [0.122, -0.08], [0.085, -0.18], [-0.02, -0.215]], id = curve(inner) + "Z"; let v = fill(id, pale);
  v += fill(curve([[0.03, -0.24], [0.06, -0.1], [0.045, 0.02], [0.02, 0.13], [0.07, 0.3], [0.09, 0.5], [0.06, 0.7], [0.09, 0.95]]) + `L${s2(P(0.4, 0.95))}L${s2(P(0.4, -0.24))}Z`, mix(c, cd, 0.22));
  v += fill(curve([[-0.16, 0.13], [-0.09, 0.19 + 0.02 * q], [0, 0.215 + 0.03 * q], [0.09, 0.19 + 0.02 * q], [0.16, 0.13], [0.15, 0.26], [0.05, 0.33 + 0.05 * q], [-0.06, 0.31 + 0.05 * q], [-0.15, 0.25], [-0.16, 0.13]]) + "Z", cd, 0.9);      // the dark under the bowed head; deeper with the nod
  [[-0.05, 0.3, -0.12, 0.8, 0.03], [0.012, 0.34, 0.0, 0.84, 0.026], [0.07, 0.3, 0.13, 0.8, 0.034], [-0.1, 0.26, -0.19, 0.7, 0.022]].forEach(([a, b, x1, y1, w]) => { v += pleat(cd, a, b, x1, y1, w); }); v += pleat(cl, -0.075, 0.28, -0.155, 0.78, 0.03 * lit) + pleat(cl, -0.02, 0.33, -0.055, 0.8, 0.022 * lit) + fill(curve([[-0.06, -0.19], [-0.1, -0.08], [-0.095, 0.06], [-0.055, 0.14], [-0.068, 0.0], [-0.06, -0.19]]) + "Z", cl, 0.9);
  v += line(curve([[0.0, 0.0], [0.004, 0.06], [0.0, 0.1], [0.012, 0.15]]) + curve([[0.07, -0.02], [0.078, 0.04], [0.07, 0.12]]), dd, k * 0.006, 0.7);
  m += line(curve(inner.slice(0, 9)), cl, k * 0.03, 0.55) + clipTo(id, v) + line(id, INK(), Math.max(3.4, k * 0.009));
  // the lap: the cloth breaks over two knees and falls to the floor
  const lapE = curve([[-0.44, 0.98], [-0.32, 0.9], [-0.17, 0.885], [-0.02, 0.94], [0.13, 0.885], [0.3, 0.9], [0.44, 0.98]]); m += fill(lapE + ed, c) + clipTo(lapE + ed, fill(curve([[0.1, 0.86], [0.2, 1.05], [0.17, 1.25], [0.22, f + 0.03]]) + `L${s2(P(0.7, f))}L${s2(P(0.7, 0.86))}Z`, mix(c, cd, 0.65)) + fill(curve([[-0.36, 0.95], [-0.25, 0.905], [-0.13, 0.93], [-0.1, 1.02], [-0.2, 1.0], [-0.3, 1.01], [-0.36, 0.95]]) + "Z", cl, 0.9 * lit) + fill(curve([[0.13, 0.93], [0.22, 0.91], [0.31, 0.94], [0.26, 0.99], [0.17, 0.99], [0.13, 0.93]]) + "Z", pale)
    + pleat(dd, 0.0, 0.93, 0.01, f + 0.03, 0.13) + [[-0.13, 1.02, -0.13, 0.055], [-0.23, 1.05, -0.26, 0.06], [-0.34, 1.0, -0.375, 0.05], [0.14, 1.02, 0.14, 0.05], [0.24, 1.04, 0.275, 0.06], [0.35, 1.0, 0.39, 0.05]].map(([a, b, x1, w]) => pleat(cd, a, b, x1, f + 0.03, w)).join("") + [[-0.18, 1.03, -0.195, 0.034], [-0.29, 1.03, -0.32, 0.034], [-0.08, 1.05, -0.075, 0.026], [0.19, 1.05, 0.205, 0.016]].map(([a, b, x1, w]) => pleat(cl, a, b, x1, f + 0.03, w * lit)).join("")) + line(lapE, INK(), Math.max(3.4, k * 0.009));
  // two hands laid in each other, only felt under the cloth
  const hd = curve([[-0.17, 0.875], [-0.12, 0.8], [-0.04, 0.765], [0.05, 0.77], [0.13, 0.805], [0.175, 0.875], [0.1, 0.925], [0, 0.945], [-0.1, 0.925], [-0.17, 0.875]]) + "Z"; m += fill(hd, pale) + clipTo(hd, fill(curve([[0.0, 0.75], [0.05, 0.84], [0.0, 0.96]]) + `L${s2(P(0.3, 0.96))}L${s2(P(0.3, 0.75))}Z`, mix(c, cd, 0.3)) + fill(curve([[-0.13, 0.86], [-0.07, 0.8], [0.01, 0.79], [-0.03, 0.83], [-0.09, 0.88], [-0.13, 0.86]]) + "Z", cl)) + line(hd, INK(), Math.max(3, k * 0.008)) + line(curve([[0.02, 0.775], [0.055, 0.84], [0.01, 0.9], [-0.06, 0.915]]), dd, k * 0.008);
  // hem: a band with commas
  const hb = curve(Array.from({ length: 7 }, (_, i) => [-0.5 + 1.0 * i / 6, f - 0.115 + 0.012 * Math.sin(i * 2.1)])); m += line(hb, cl, k * 0.008, 0.8); for (let i = 0; i < 9; i++) { const p = P(-0.38 + 0.095 * i, f - 0.062); m += `<path d="${COMMA}" fill="${cl}" opacity=".7" transform="translate(${s2(p)}) rotate(${R(j(seed + i, 14))}) scale(${O(k * 0.00105)})"/>`; }
  let s = fill(body, c) + clipTo(body, m) + line(body, INK(), 6.5) + line(curve(L0.slice(2)), LT ? E.rimWarm : E.rimBlue, 3.4, 0.55, ` transform="translate(-5 -3)" stroke-dasharray="190 60 320 40"`);
  // twisted straw rope round the brow, a string of comma beads on the breast
  const rp = [[-0.158, -0.185], [-0.09, -0.142], [0, -0.126], [0.09, -0.142], [0.158, -0.185]], rd = curve(rp); s += line(rd, INK(), k * 0.042) + line(rd, M.strawD, k * 0.029) + line(rd, M.straw, k * 0.029, 1, ` stroke-dasharray="${R1(k * 0.018)} ${R1(k * 0.022)}" style="stroke-linecap:butt"`);
  const bd = [[-0.17, 0.27], [-0.11, 0.4], [0, 0.465], [0.11, 0.4], [0.17, 0.27]]; s += line(curve(bd), M.strawD, k * 0.007); [[-0.14, 0.345, 30], [-0.075, 0.432, 14], [0, 0.468, 0], [0.075, 0.432, -14], [0.14, 0.345, -30]].forEach(([a, v, r], i) => { const p = P(a, v + 0.022); s += `<g transform="translate(${s2(p)}) rotate(${r + 2 * br}) scale(${O(k * (i === 2 ? 0.0021 : 0.0016))})">${fill(COMMA, M.bead)}${fill("M-9,-13C-4,-18 6,-17 11,-11C4,-14 -4,-12 -9,-6Z", M.beadL)}${line(COMMA, INK(), 5)}</g>`; });
  return s;
}
function dustFall(t, list, a, seed = 1) {      // grains that come loose from cloth and roof
  if (a <= 0.01) return ""; let s = ""; const c = mix(M.veilL, E.flameCore, LT ? 0.35 : 0.1);
  list.forEach(([x, y, w, h], g) => { for (let i = 0; i < 15; i++) { const T = 1.3 + 1.1 * hash(seed + i * 3 + g), u = (((t / T + hash(seed + i * 5 + g * 7)) % 1) + 1) % 1, X = x + j(seed + i * 7 + g, w) * (0.7 + 0.5 * u) + 9 * Math.sin(t * 2 + i), Y = y + h * u ** 1.5; s += `<circle cx="${R1(X)}" cy="${R1(Y)}" r="${R1(1.6 + 3.4 * hash(seed + i * 11) ** 2)}" fill="${c}" opacity="${O(a * sm(u / 0.1) * (1 - u) * 0.8)}"/>`; } });
  return s;
}

// ---------------------------------------------------------------- floors
function flags({ y0, y1 = 2060, vx = 540, vy, g = 0.34, wd = 0.3, seed = 1, tone = M.floor, far = null, wet = 0, t = 0 }) {      // flat stones running to the vanishing point (vx, vy)
  const ys = []; for (let i = 0; i < 26; i++) { const y = vy + (y1 - vy) / (1 + i * g); if (y <= y0) { ys.push(y0); break; } ys.push(y); }
  let s = fill(`M-80,${R(y0)}H1160V2000H-80Z`, mix(M.floorD, M.rockDD, 0.55)), hi = "", mk = "";
  const X = (u, y) => vx + u * 620 * (y - vy) / (y1 - vy) / 0.62;
  for (let r = 0; r < ys.length - 1; r++) { const b = ys[r], a = ys[r + 1], q = (b - a), gp = Math.max(1.6, Math.min(6, q * 0.045)), lim = 700 / Math.max(60, Math.abs(X(1, a) - vx)); let u = -lim - wd * hash(seed + r * 7);
    while (u < lim) { const w = wd * (0.7 + 0.9 * hash(seed + r * 31 + R(u * 50))), v = u + w, sd = seed + r * 17 + R(u * 40), A = X(u, a) + gp, B = X(v, a) - gp, C = X(v, b) - gp, D = X(u, b) + gp; u = v; if (Math.max(B, C) < -80 || Math.min(A, D) > 1160) continue;
      const c = q * 0.13, J = (i) => j(sd + i, Math.min(9, q * 0.07)), cx = (A + B + C + D) / 4, cy = (a + b) / 2, L = near(cx, cy), hz = far ? 0.75 * sm(1 - (b - y0) / (y1 - y0) * 2.2) : 0, base = mix(mix(tone, M.floorD, 0.6 * hash(sd + 9)), far ?? tone, hz), f = L > 0.01 ? mix(base, M.floorLit, Math.min(0.92, 1.05 * L)) : base, ya = a + gp * 0.6, yb = b - gp * 0.6;
      const p = [[A + c, ya + J(1) * 0.4], [(A + B) / 2, ya + J(2)], [B - c, ya + J(3) * 0.4], [B + (C - B) * 0.2 + J(4) * 0.3, ya + c], [(B + C) / 2 + J(5), cy], [C, yb - c], [C - c, yb], [(C + D) / 2, yb + J(6)], [D + c, yb], [D, yb - c], [(A + D) / 2 + J(7), cy], [A + (D - A) * 0.2, ya + c]];
      s += fill(`M${p.map((z) => `${R1(z[0])},${R1(z[1])}`).join("L")}Z`, f); if (G) continue;
      if (q > 14) { hi += `<path d="M${[p[10], p[11], p[0], p[1], p[2]].map((z) => `${R1(z[0] + gp)},${R1(z[1] + gp)}`).join("L")}" stroke="${mix(f, L > 0.12 ? E.flameCore : M.floorLit, 0.5)}" stroke-width="${R1(Math.min(5.5, q * 0.04 + 1))}"/>`; if (hash(sd + 3) < 0.55 && q > 34) mk += hatch(cx + J(8) * 6, cy + J(9), 0.35, Math.min(60, q * 0.36), sd, mix(f, M.rockDD, 0.6), 0.6); if (hash(sd + 4) < 0.16 && q > 60) mk += crack(cx, a + gp, 1.3 + J(10) * 0.08, q * 0.9, sd, 3, M.rockDD); if (hash(sd + 6) < 0.13 && q > 40) mk += fill(cut(ringPts(C - c, yb - 2, q * 0.2, q * 0.07, 7, sd, 0.2), 3, 0.2), M.moss, 0.85); } } }
  return s + (hi ? `<g fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75">${hi}</g>` : "") + mk;
}
const stipple = () => { if (G) return ""; const id = uid("p"); let d = ""; for (let i = 0; i < 90; i++) { const r = 0.8 + 1.1 * hash(i * 3.1), x = R(hash(i * 7.7) * 236 + 2), y = R(hash(i * 5.3 + 1) * 236 + 2); d += `M${x},${y}h${R1(r * 2)}v${R1(r * 2)}h${R1(-r * 2)}z`; } return `<pattern id="${id}" width="240" height="240" patternUnits="userSpaceOnUse"><path d="${d}" fill="${E.white}"/></pattern><rect x="-80" y="-80" width="1240" height="2080" fill="url(#${id})" opacity="0.06"/>`; };

// ---------------------------------------------------------------- the views as numbers
//   c centre of the light in the rock, r rings [[rx, ry], ...] far -> near, tones [far, near] 0 = rockDD 1 = rockD 2 = rock 3 = rockLit; slab; roots [x, len, w, ang]; floor; finds; front
const CAVE = {
  KISS: { c: [470, 830], r: [[250, 330], [400, 520], [560, 740], [740, 960]], tn: [2.3, 0.9], hole: 1.5, seed: 21, slab: { x: 262, w: 400, y0: 240, y1: 1080 }, roots: [[30, 420, 40, -0.05], [125, 250, 26, 0.25], [420, 330, 38, 0.02], [300, 170, 22, -0.3], [860, 200, 26, -0.2], [985, 330, 42, 0.05]], shelf: [[1290, 1.6, 31], [1560, 1.1, 32]], front: "br" },
  PALM: { c: [430, 860], r: [[520, 620], [740, 900]], tn: [2.5, 1.1], hole: 2, lip: 40, seed: 34, roots: [[900, 300, 46, 0.1], [1020, 420, 50, 0], [80, 200, 36, 0]], shelf: [[1640, 1.1, 41]] },
  WAVE: { c: [230, 1050], r: [[420, 560], [680, 860]], tn: [2.5, 1], hole: 2.1, lip: 38, seed: 47, roots: [[70, 460, 46, 0.05], [210, 280, 30, 0.2]], shelf: [[1700, 1, 42]] },
  SNIFF: { c: [420, 850], r: [[340, 420], [520, 660], [730, 930]], tn: [2.4, 1], hole: 1.8, seed: 52, roots: [[90, 380, 40, 0.05], [700, 210, 30, -0.1], [960, 420, 44, 0], [820, 180, 24, 0.2]], shelf: [[1420, 1.5, 43], [1680, 1, 44]] },
  "SNIFF.wide": { c: [500, 1020], r: [[330, 300], [480, 470], [610, 690], [720, 900]], tn: [2.5, 1], hole: 1.9, lip: 20, seed: 61, slab: { x: 262, w: 210, y0: 760, y1: 1330 }, niches: 1, roots: [[70, 470, 40, 0.04], [250, 300, 28, 0.15], [470, 230, 24, -0.1], [820, 330, 34, 0.08], [1010, 480, 44, -0.03]], floor: { y0: 1330, vy: 1130, g: 0.55, wd: 0.26 }, finds: [["pot", 860, 1560, 120], ["pot", 955, 1590, 84, 14], ["haniwa", 160, 1640, 190, -9], ["bowl", 710, 1690, 62], ["fishbone", 560, 1790, 60, 12], ["birdbone", 330, 1760, 50, -8], ["beads", 800, 1780, 56]], front: "both" },
  RICE: { c: [330, 720], r: [[380, 420], [580, 700], [760, 980]], tn: [2.5, 1], hole: 1.9, seed: 73, roots: [[560, 230, 34, 0], [640, 160, 22, 0.25], [60, 260, 34, 0]], shelf: [[1250, 1.7, 45], [1540, 1.2, 46]], finds: [["fishbone", 170, 1700, 90, -14], ["bowl", 900, 1730, 110]] },
  BITE: { c: [400, 800], r: [[560, 660], [780, 940]], tn: [2.6, 1.1], hole: 2.1, lip: 40, seed: 88, roots: [[60, 260, 40, 0.1], [650, 200, 34, 0]], shelf: [[1650, 1, 47]] },
  "BITE.gap": { c: [560, 960], r: [[600, 720], [820, 960]], tn: [2.1, 1], hole: 1.7, lip: 36, seed: 91, slab: { x: 276, w: 430, y0: 150, y1: 1560 }, roots: [[420, 250, 36, 0], [900, 400, 46, 0], [1030, 240, 32, 0]], shelf: [[1590, 1, 48]] },
  SMILE: { c: [540, 860], r: [[560, 650], [770, 930]], tn: [2.6, 1.1], hole: 2.2, lip: 38, seed: 103, roots: [[80, 330, 40, 0], [1000, 380, 44, 0]], shelf: [[1650, 1.1, 49]] },
  "SNAP.A": { c: [560, 860], r: [[440, 560], [660, 850]], tn: [2.5, 1], hole: 2, lip: 34, seed: 117, roots: [[130, 330, 42, 0], [900, 420, 44, 0], [780, 200, 26, 0.2]], shelf: [[1560, 1.1, 50]] },
  "SNAP.B": { c: [520, 900], r: [[470, 580], [690, 880]], tn: [2.4, 1], hole: 1.9, lip: 34, seed: 123, slab: { x: 118, w: 400, y0: 260, y1: 1420 }, roots: [[330, 250, 34, 0], [960, 440, 46, 0], [820, 220, 28, 0]], shelf: [[1560, 1.1, 51]] },
  "SNAP.C": { c: [400, 1010], r: [[380, 430], [580, 700], [770, 960]], tn: [2.3, 0.8], hole: 1.8, seed: 131, slab: { x: 118, w: 300, y0: 480, y1: 1420 }, roots: [[260, 330, 38, 0], [960, 260, 40, 0], [420, 170, 24, 0.2]], shelf: [[1580, 1.1, 52]] },
  GLOW: { c: [360, 820], r: [[520, 620], [760, 900]], tn: [2.6, 1], hole: 2.1, lip: 38, seed: 143, roots: [[900, 330, 40, 0], [1020, 480, 46, 0]], shelf: [[1640, 1, 53]] },
  SCREAM: { c: [560, 860], r: [[430, 560], [660, 860]], tn: [0.8, 0.7], hole: 0.2, lip: 34, seed: 157, roots: [[110, 420, 44, 0], [280, 230, 30, 0], [940, 380, 44, 0]], shelf: [[1650, 1, 54]] },
  "SCREAM.wall": { c: [540, 700], r: [[430, 300], [640, 560], [760, 860]], tn: [0.7, 0.8], hole: 0.3, seed: 163, ledges: 1, roots: [[90, 360, 40, 0], [420, 260, 34, 0], [700, 220, 28, 0], [980, 400, 44, 0]], finds: [["pot", 880, 1720, 120], ["birdbone", 240, 1740, 70, 10], ["bowl", 420, 1770, 80]] },
  GAP: { c: [560, 960], r: [[640, 860], [800, 1010]], tn: [0.9, 0.8], hole: 1, lip: 30, seed: 171, slab: { x: 628, w: 480, y0: 170, y1: 1650 }, door: 0.36, rockWall: 1, roots: [[760, 330, 40, 0], [980, 470, 48, 0], [330, 160, 26, 0]], floor: { y0: 1650, vy: 1300, g: 0.5, wd: 0.3 }, fan: 1, finds: [["pot", 880, 1740, 130], ["birdbone", 180, 1800, 70, 10]] },
};
const HALLV = {
  "HANDS.A": { c: [520, 900], r: [[360, 480], [560, 740], [760, 980]], roots: [[90, 330, 42, 0], [560, 240, 34, 0], [960, 420, 46, 0]], shelf: [[1500, 1, 71]], seed: 207 },
  LIPS: { c: [520, 900], r: [[470, 600], [700, 900]], lip: 34, roots: [[70, 300, 40, 0], [820, 230, 32, 0], [1000, 400, 46, 0]], shelf: [[1640, 0.9, 72]], seed: 213 },
  TURN: { c: [500, 860], r: [[400, 540], [600, 790], [770, 990]], roots: [[70, 420, 46, 0], [240, 240, 30, 0], [760, 200, 28, 0], [950, 330, 42, 0]], pillar: 1, seed: 227 },
  SHELL: { c: [500, 860], r: [[380, 480], [560, 720], [740, 960]], roots: [[70, 460, 48, 0], [330, 210, 28, 0], [640, 280, 40, 0], [800, 190, 26, 0]], pillar: 1, seed: 239 },
  "STEP.B": { c: [520, 860], r: [[420, 540], [620, 800], [780, 990]], roots: [[90, 380, 44, 0], [450, 180, 26, 0], [760, 260, 36, 0]], pillar: 1, seed: 243 },
};
const FLAME = new Set(["SCREAM", "SCREAM.wall", "GAP", "HALL", "HANDS.A", "HANDS.B", "LIPS", "TURN", "SHELL", "STEP.A", "STEP.B", "TALL"]);
const tone = (u) => { const a = [M.rockDD, M.rockD, M.rock, M.rockLit], i = Math.min(2, Math.floor(clamp(u, 0, 3))); return mix(a[i], a[i + 1], clamp(u, 0, 3) - i); };
const wave = (y, sl, seed, N = 8, amp = 46) => Array.from({ length: N + 1 }, (_, i) => [-110 + 1300 * i / N + (i && i < N ? j(seed + i, 40) : 0), y + sl * (i / N - 0.5) * 120 + j(seed + 20 + i, amp)]);
const BOT = [[1170, 2010], [-90, 2010]];
function ringsOf(V, t, near_ = 0) {
  const n = V.r.length, tn = V.tn ?? [0.55, 0.95], dn = LT ? 0 : -1.4, far = tone((V.hole ?? 0.1) + dn * 0.62), [cx, cy] = V.c, sg = hash(V.seed) < 0.5 ? 1 : -1; let s = `<rect x="-90" y="-90" width="1260" height="2100" fill="${far}"/>`;
  if (!G) { const q = ridge(wave(cy + 40, 1, V.seed, 7, 60), BOT, { seed: V.seed + 2, tone: mix(far, tone(tn[0]), 0.5), lit: mix(far, tone(tn[0] + 0.7), 0.55), deep: far, lip: V.lip ?? 24, ink: 3.4, t }); s += q; }
  V.r.forEach(([rx, ry], i) => { const u = n > 1 ? i / (n - 1) : 1, k = 1 + 0.02 * near_ * i, a = lerp(tn[0], tn[1], u) + dn, ribs = G ? null : Array.from({ length: 3 }, (_, q) => [[150, 520, 1500][q] + i * 60 + j(V.seed + i * 5 + q, 70), sg * (0.16 + 0.16 * hash(V.seed + q + i)) * (q === 1 ? -1 : 1), (V.lip ?? 22) * (LT ? 1.3 : 1.7) * (0.8 + 0.75 * hash(V.seed + q * 3 + i))]); s += ring({ ribs: i ? ribs : null,  cx: cx + (540 - cx) * u * 0.6, cy: cy + (900 - cy) * u * 0.6, rx: rx * k, ry: ry * k, N: 11 + i * 2, seed: V.seed + i * 11, lip: (V.lip ?? 22) * (0.8 + 0.35 * u), tone: tone(a), rc: LT ? null : [tone(1.4 + 0.25 * (1 - u)), tone(2.4 + 0.25 * (1 - u))], lit: tone(Math.min(3, a + (LT ? 0.95 : 1.45))), deep: tone(a - 0.7), ink: 4 + 1.4 * u, wet: 0.9, t }); });
  return s;
}
function frontRock(kind, seed, t) {
  let s = ""; const o = { tone: tone(0.55), lit: tone(1.5), deep: tone(0.1), lip: 20, ink: 6, t, wet: 0.7, rim: LT ? 0.12 : 0.55 };
  if (kind === "br" || kind === "both") s += ridge([[640, 2010], [735, 1925], [850, 1880], [930, 1800], [1040, 1772], [1170, 1690]], [[1170, 2010]], { ...o, seed: seed + 5 });
  if (kind === "bl" || kind === "both") s += ridge([[-90, 1720], [60, 1790], [150, 1850], [260, 1880], [390, 2010]], [[-90, 2010]], { ...o, seed: seed + 9 });
  if (kind === "side") s += ridge([[-90, 1330], [-10, 1430], [22, 1580], [90, 1720], [120, 1860], [230, 2010]], [[-90, 2010]], { ...o, seed: seed + 9 }) + ridge([[880, 2010], [965, 1880], [1000, 1740], [1062, 1600], [1080, 1450], [1170, 1340]], [[1170, 2010]], { ...o, seed: seed + 5 });
  return s;
}
function niche(x, y, k, seed) {      // a hollow a sleeper stands in
  const p = [[-0.55, 4.42], [-0.98, 3.9], [-1.05, 2.4], [-0.98, 0.7], [-0.7, -0.45], [0, -1.05], [0.72, -0.5], [1.0, 0.6], [1.08, 2.3], [0.96, 3.95], [0.5, 4.45]].map(([a, b], i) => [x + (a + j(seed + i, 0.09)) * k, y + (b + j(seed + 9 + i, 0.09)) * k]), e = cut(p, seed, 0.12, false) + "Z", o = p.map(([a, b]) => [x + (a - x) * 1.16, y + (b - y) * 1.05 - 5]);
  return fill(cut(o, seed, 0.12, false) + "Z", tone(LT ? 1.9 : 2.75)) + fill(e, LT ? M.gapDark : tone(0.35)) + (G ? "" : clipTo(e, fill(cut(p.map(([a, b]) => [a + k * 0.34, b + k * 0.22]), seed + 2, 0.12, false) + "Z", LT ? tone(0.2) : tone(0.95)) + hatch(x - k * 0.7, y + k * 0.6, 0.3, k * 0.4, seed, M.rockDD) + hatch(x - k * 0.75, y + k * 1.9, 0.2, k * 0.42, seed + 4, M.rockDD))) + line(e, INK(), 4.4);
}
const LEDGE = [[130, 900, 150], [330, 850, 165], [545, 870, 175], [760, 845, 160], [955, 905, 155], [215, 1310, 240], [470, 1350, 260], [740, 1340, 250], [965, 1290, 235]];

function rockWall(V, t) {      // GAP: the living rock right of the door: folds, cracks, a low roof, in the flame's light
  const T = (u) => mix(tone(u), M.warmRock, 0.12), y1 = V.floor.y0 + 30, C = [[1190, y1], [1190, -90]], v = (xs, sd, a, lip) => ridge(xs.map((x, i) => [x + j(sd + i, 10), -90 + (y1 + 90) * i / (xs.length - 1)]), C, { seed: sd, belly: 0.1, out: -1, tone: T(a), lit: T(a + 0.95), deep: T(a - 0.75), lip, wet: 1, t });
  let s = fill(`M-90,-90H1170V${y1}H-90Z`, T(0.9)) + v([612, 634, 606, 640, 616, 646, 630], 611, 1.35, 20) + v([748, 700, 772, 736, 806, 752, 720], 623, 1.65, 26) + v([905, 872, 842, 928, 890, 948, 884], 637, 1.3, 26) + v([1010, 1044, 996, 1020, 1062, 1008, 1046], 641, 1.0, 22);
  [[700, 520, 1.9, 250], [816, 1010, 1.2, 300], [960, 640, 2.1, 260], [690, 1330, 0.9, 200], [930, 1330, 1.8, 210]].forEach(([x, y, a, L], i) => { s += crack(x, y, a, L, 650 + i * 3, 4); });
  s += ridge([[1190, 1430], [1060, 1395], [960, 1462], [850, 1440], [760, 1540], [690, 1575], [610, 1640]].reverse(), [[1190, y1], [560, y1]], { seed: 663, belly: 0.13, tone: T(1.1), lit: T(2.2), deep: T(0.4), lip: 22, wet: 1, t });
  return s + ridge([[-110, 150], [180, 118], [420, 170], [610, 128], [742, 236], [880, 182], [1010, 300], [1190, 372]], [[1190, -90], [-110, -90]], { seed: 671, belly: 0.13, out: -1, tone: T(0.7), lit: T(1.8), deep: T(0.1), lip: 24, wet: 1, t });
}
function cave(view, t, o, V) {
  const S = V.slab ? { ...V.slab, door: o.door ?? V.door ?? 0.12, glow: o.glow ?? 1, t } : null; let back = ringsOf(V, t, o.near ?? 0), mid = "", front = "";
  if (V.niches) IP.VIEWS.SNIFF.wide.sleepers.forEach(([x, y, k], i) => { back += niche(x, y, k, 7 + i * 5); });
  if (V.rockWall) back += rockWall(V, t);
  if (V.floor) back += flags({ ...V.floor, seed: V.seed, tone: LT ? M.floor : mix(M.floor, M.rock, 0.4), far: tone(LT ? 0.8 : 2.1) });
  if (S) back += slab(S);
  if (V.ledges) [[880, 0.8, 301], [1330, 1.1, 302], [1690, 0.7, 303]].forEach(([y, a, sd], i) => { back += ridge(wave(y, 0.4, sd, 8, 26), BOT, { seed: sd, tone: tone(0.7 + 0.12 * i), lit: tone(1.9), deep: tone(0.1), lip: 26, wet: 1, t }); });
  (V.shelf ?? []).forEach(([y, a, sd], i) => { const q = ridge(wave(y, i % 2 ? -1 : 1, sd), BOT, { seed: sd, tone: tone(a - (LT ? 0 : 0.7)), lit: tone(Math.min(3, a + 0.8)), deep: tone(a - 0.9), lip: 26, wet: 1, t }); back += q; });
  if (V.fan && S) { const e = S.x - S.door * S.w, g = uid("f"), a = O(0.75 * Math.min(1.3, S.glow)); back += `<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.gapGlow}" stop-opacity="${a}"/><stop offset="1" stop-color="${M.gapGlow}" stop-opacity="0.05"/></linearGradient><path d="M${R(e)},1650L${R(S.x)},1650L${R(S.x + 130)},2000L${R(e - 190)},2000Z" fill="url(#${g})" style="mix-blend-mode:screen"/>`; }
  back += roots(V.roots ?? [], t, { seed: V.seed, floor: V.floor ? V.floor.y0 + 240 : 1760 });
  if (o.things !== false) mid += things(V.finds);
  if (!G) mid += mist(t, { y: V.floor ? V.floor.y0 + 130 : 1690, h: 210, n: 4, a: LT ? 0.1 : 0.2, seed: V.seed, wind: 18, col: LT ? M.rockLit : M.slabLit });
  if (V.front) front += frontRock(V.front, V.seed, t);
  const ed = (v, jamb) => (S ? [S.x - (jamb ? 0 : S.door * S.w), lerp(S.y0, S.y1, v)] : null);
  return { back, mid, front, at: { gap: () => (S ? [S.x - S.door * S.w / 2, (S.y0 + S.y1) / 2] : null), door: () => (S ? [S.x - S.door * S.w / 2, (S.y0 + S.y1) / 2] : null), edge: (v = 0.55) => ed(v, 0), jamb: (v = 0.5) => ed(v, 1), floorY: () => V.floor?.y0 ?? V.shelf?.[0]?.[0] ?? 1690, ledge: (i) => LEDGE[i] } };
}
function pillarRight(t, seed) {      // key-I4: a standing slab at the right edge, its near edge burning orange in the light
  const p = [[1000, -90], [985, 260], [1003, 300], [990, 720], [976, 1000], [996, 1040], [985, 1500], [1010, 2010]], e = "M" + p.map((q) => q.join(",")).join("L"), f = e + "L1170,2010L1170,-90Z"; if (G) return fill(f, M.slab) + line(e, INK(), 6);
  let m = line(e, M.slabLit, 34) + line(e, M.warmRock, 14, 0.9); [[1040, 250, 1.2], [1100, 620, 2], [1030, 900, 0.8], [1090, 1250, 1.8]].forEach(([x, y, a], i) => { m += crack(x, y, a, 300, seed + i, 4); }); for (let i = 0; i < 9; i++) m += hatch(1025 + 60 * hash(seed + i), 60 + i * 205, 0.7, 50, seed + i, M.slabD, 0.8);
  return fill("M940,-90L1010,-90L1010,2010L950,2010L936,900Z", M.gapDark) + fill(f, M.slab) + clipTo(f, fill("M1050,-90C1090,400 1040,700 1085,1100C1060,1500 1090,1800 1070,2010L1170,2010L1170,-90Z", mix(M.slab, M.slabD, 0.6)) + m) + line(e, INK(), 7);
}
function hall(view, t, o) {
  let back = "", mid = "", front = ""; const v0 = IP.VIEWS[view.split(".")[0]]; let floorY = 1240;
  if (view === "HALL") {
    const fl = 1235, V = v0.veiled; floorY = fl; back = `<rect x="-90" y="-90" width="1260" height="2100" fill="${M.rockDD}"/>`;
    // three niches of black, high as the hall
    V.forEach(([x, y, k], i) => { const w = k * 0.43, top = y - k * 0.66, p = [[x - w, fl + 40], [x - w * 1.04, y + k * 0.5], [x - w * 0.92, y - k * 0.12], [x - w * 0.5, top + k * 0.1], [x + j(i, 10), top], [x + w * 0.55, top + k * 0.11], [x + w * 0.94, y - k * 0.1], [x + w * 1.03, y + k * 0.55], [x + w, fl + 40]], e = cut(p, 17 + i, 0.09, false) + "Z", q = p.map(([a, b]) => [x + (a - x) * 1.13, b < fl ? b - 24 : b]);
      back += fill(cut(q, 17 + i, 0.09, false) + "Z", mix(M.rockLit, M.warmRock, 0.45)) + line(cut(q, 17 + i, 0.09, false), INK(), 4) + fill(e, M.gapDark) + line(e, INK(), 5) + (G ? "" : clipTo(e, hatch(x - w * 0.85, y - k * 0.2, 0.3, 60, i, M.rockD, 0.9) + hatch(x + w * 0.7, y + k * 0.3, 0.3, 60, i + 4, M.rockD, 0.9) + line(cut(p.map(([a, b]) => [x + (a - x) * 0.86, b + 34]), 23 + i, 0.09, false), M.rockD, 4, 0.9))); });
    // rock over and between them, in long hanging waves
    back += ridge([[-110, 470], [20, 330], [90, 215], [215, 262], [330, 215], [395, 112], [540, 92], [690, 118], [752, 222], [870, 258], [985, 205], [1070, 330], [1190, 470]], [[1190, -90], [-110, -90]], { seed: 411, belly: 0.13, out: -1, tone: tone(1.35), lit: mix(tone(2.3), M.warmRock, 0.25), deep: tone(0.5), lip: 20, wet: 1, t });
    [0, 2, 1].forEach((i) => { const [x, y, k] = V[i]; back += veiled({ x, y, k: k * (i === 1 ? 0.98 : 0.94), floor: fl + (i === 1 ? -6 : 26), nod: o.nod ?? 0, t, seed: i + 1 }); });
    [[-60, 40], [1140, 41]].forEach(([x, sd], i) => { const p = i ? [[1060, 60], [1040, 380], [1066, 700], [1036, 960], [1050, 1290]] : [[30, 1290], [44, 960], [12, 700], [42, 380], [14, 60]]; back += ridge(p, i ? [[1180, 1290], [1180, 60]] : [[-100, 60], [-100, 1290]], { seed: sd, belly: 0.08, out: -1, tone: tone(1.2), lit: mix(tone(2.2), M.warmRock, 0.4), deep: tone(0.4), lip: 18, t }); });
    back += flags({ y0: fl, vy: 960, vx: 540, g: 0.42, wd: 0.27, seed: 5, far: tone(1.2) });
    if (!G) back += line(`M-80,${fl}C200,${fl + 7} 800,${fl - 5} 1160,${fl + 3}`, INK(), 6);
    back += roots([[40, 330, 40, 0.05], [205, 190, 26, 0.1], [375, 150, 24, -0.2], [700, 170, 26, 0.1], [880, 200, 28, -0.1], [1030, 360, 42, 0]], t, { seed: 430, floor: 1420 });
    if (o.things !== false) mid += things([["pot", 905, 1420, 118], ["pot", 985, 1452, 82, 12], ["bowl", 800, 1440, 58], ["bowl", 722, 1392, 46], ["haniwa", 968, 1660, 200, 8], ["beads", 740, 1560, 64], ["fishbone", 560, 1800, 64, 8], ["birdbone", 860, 1800, 58, -12]]);
    front += dustFall(t, V.map(([x, y, k]) => [x, y - k * 0.2, k * 0.24, 620]).concat([[540, 60, 420, 900]]), o.dust ?? clamp((o.nod ?? 0) * 1.4), 3) + frontRock("br", 440, t);
  } else if (view === "HANDS.B" || view === "STEP.A") {
    const top = view === "HANDS.B"; back = flags({ y0: -90, y1: 2100, vy: top ? -2600 : -900, g: top ? 0.075 : 0.24, wd: top ? 0.165 : 0.42, seed: top ? 9 : 14, vx: 540 }); floorY = -90;
    if (top) { const q = { tone: tone(0.7), lit: tone(1.7), deep: tone(0.1), lip: 26, wet: 1, t }; back += ridge([[-110, 420], [60, 300], [200, 240], [390, 130], [620, 96], [820, 170], [930, 290], [1060, 330], [1190, 470]], [[1190, -90], [-110, -90]], { ...q, seed: 511, belly: 0.13, out: -1 }); front += frontRock("both", 520, t);
      if (o.things !== false) mid += things([["bowl", 300, 1430, 44], ["fishbone", 800, 1370, 46, 20], ["pot", 880, 640, 70], ["pot", 180, 720, 60], ["birdbone", 560, 1560, 44, 12]]); }
    else { mid += o.things === false ? "" : things([["birdbone", 880, 700, 80, 14], ["bowl", 170, 620, 100], ["beads", 850, 1640, 90]]); front += frontRock("br", 530, t); }
  } else if (view === "TALL") {
    floorY = 1600; const V = { c: [560, 700], r: [[330, 560], [480, 780], [640, 1010]], tn: [0.5, 1], hole: 0.1, seed: 261 }; back = ringsOf(V, t);
    [[-1, 120], [1, 960], [-1, 330], [1, 790]].forEach(([sd, x], i) => { const f = i > 1, p = sd < 0 ? [[x + 70, 1640], [x + 40, 1240], [x + 62, 860], [x + 96, 420], [x + 190, -90]] : [[x - 190, -90], [x - 96, 420], [x - 62, 860], [x - 40, 1240], [x - 70, 1640]], q = [p[sd < 0 ? 0 : 4]]; if (!f) back += ridge(p, sd < 0 ? [[-100, -90], [-100, 1640]] : [[1180, 1640], [1180, -90]], { seed: 271 + i, belly: 0.05, out: -1, tone: tone(1.1), lit: tone(2.1), deep: tone(0.4), lip: 24, wet: 1, t }); });
    back += flags({ y0: floorY, vy: 1480, g: 0.5, wd: 0.3, seed: 12, far: tone(1) }) + (G ? "" : line(`M-80,${floorY}C240,${floorY - 6} 800,${floorY + 7} 1160,${floorY}`, INK(), 6)) + roots([[60, 300, 40, 0], [250, 200, 28, 0.1], [820, 210, 30, 0], [1010, 380, 44, 0]], t, { seed: 280, floor: 1700 });
    mid += o.things === false ? "" : things([["pot", 905, 1660, 104], ["haniwa", 1010, 1740, 160, 9], ["bowl", 800, 1740, 62]]);
  } else { const V = HALLV[view]; back = ringsOf(V, t, o.near ?? 0) + (V.shelf ?? []).map(([y, a, sd]) => ridge(wave(y, 1, sd), BOT, { seed: sd, tone: tone(a), lit: tone(a + 1), deep: tone(a - 0.6), lip: 26, wet: 1, t })).join("") + (V.pillar ? pillarRight(t, V.seed) : "") + roots(V.roots, t, { seed: V.seed }); floorY = V.shelf?.[0]?.[0] ?? 1700; }
  if (!G) mid += mist(t, { y: floorY > 0 ? floorY + 190 : 1500, h: 200, n: 4, a: 0.1, seed: 5, wind: 16, col: M.rockLit });
  return { back, mid, front, at: { floorY: () => floorY } };
}

// ---------------------------------------------------------------- the tunnel: rings run away behind him while he runs at us
const TV = [540, 760], TW = 610, TF = 1010, TC = 830, tS = (u) => 1 / lerp(5.6, 0.92, clamp(u, -0.2, 1.4));
function tunnel(view, t, o) {
  const run = o.run ?? t * 2.2, K = 10, m0 = Math.floor(run) + 1, [cx, cy] = TV; let back = `<rect x="-90" y="-90" width="1260" height="2100" fill="${tone(2)}"/>`, mid = "";
  for (let i = K; i >= 0; i--) { const m = m0 - i, z = 0.42 + (run - m + 1) * 0.6, s = 1 / z, q = (run - m + 1) / (K + 1), sd = 600 + ((m % 97) + 97) % 97 * 13, a = lerp(0.45, 1.95, sm(q * 1.05)), al = clamp((1 - q) * (K + 1) * 0.9); if (al <= 0) continue;
    const c = [cx + j(sd, 26) * s * 0.7, cy], sq = (v) => Math.min(1.42, Math.max(1e-3, Math.abs(v)) ** -0.55), ry = (an) => (Math.sin(an) > 0 ? TF * Math.min(1.5, 1 / Math.max(0.05, Math.sin(an))) : TC) * s, rx = (an) => TW * s * (Math.sin(an) > 0 ? 1.04 * sq(Math.cos(an)) : 1.12); let g = "";
    { const s2 = 1 / (z + 0.6), yA = cy + TF * s * 1.04, yB = cy + TF * s2 * 0.98, xa = TW * s * 1.02, xb = TW * s2 * 1.02, c2 = cx + j(600 + (((m - 1) % 97) + 97) % 97 * 13, 26) * s2 * 0.7, X = (u, n) => (n ? c[0] + u * xa : c2 + u * xb); let ln = "", ty = 0.3 + 0.4 * hash(sd + 21);      // the floor between two rings: flat stones that run away with them
      if (yB < 2000) { g += fill(`M${R1(X(-1, 0))},${R1(yB)}L${R1(X(1, 0))},${R1(yB)}L${R1(X(1, 1))},${R1(yA)}L${R1(X(-1, 1))},${R1(yA)}Z`, tone(a + 0.62));
        const us = [-0.62, -0.2, 0.24, 0.66].map((u, n) => u + j(sd + 31 + n, 0.13)), md = (u) => [lerp(X(u, 0), X(u, 1), ty), lerp(yB, yA, ty)], pp = (p) => `${R1(p[0])},${R1(p[1])}`; us.forEach((u) => { ln += `M${pp([X(u, 0), yB])}L${pp(md(u))}M${pp(md(u + 0.16))}L${pp([X(u + 0.16, 1), yA])}`; }); ln += `M${pp(md(-1))}L${pp(md(1))}M${pp([X(-1, 0), yB])}L${pp([X(1, 0), yB])}`; g += line(ln, M.rockDD, Math.max(1.2, 5 * s2)); } }
    g += ring({ cx: c[0], cy: c[1], rx, ry, N: 13, seed: sd, rough: 0.085, lip: 34 * Math.min(1.6, s) + 3, tone: tone(a), lit: tone(Math.min(3, a + 1.35)), deep: tone(a - 0.65), ink: Math.min(7, 2 + 3.6 * s), belly: 0.15, wet: s > 0.4 ? 0.8 : 0, t, marks: s > 0.45 ? 1 : 0, layers: s > 0.8 ? 2 : s > 0.3 ? 1 : 0 });
    const fy = cy + TF * s * 0.99; if (!G && s > 0.24 && s < 1.5) { const kd = ["pot", "birdbone", "bowl", "fishbone", "haniwa"][((m % 5) + 5) % 5], side = m % 2 ? 1 : -1; g += FIND[kd](c[0] + side * TW * s * (0.42 + 0.25 * hash(sd + 3)), fy, (kd === "haniwa" ? 200 : 96) * s, sd, side * 8); if (hash(sd + 5) < 0.75) g += roots([[c[0] + j(sd + 7, TW * 0.5) * s, 250 * s, 26 * s, j(sd + 9, 0.3), cy - TC * s * 0.98]], t, { seed: sd, drops: false, ink: Math.max(2, 4.4 * s) }); }
    back += al < 1 ? `<g opacity="${O(al)}">${g}</g>` : g; }
  if (!G) mid += mist(t, { y: 1560, h: 220, n: 4, a: 0.16, seed: 9, wind: 60, col: M.slabLit });
  const at = {}; for (const [k, ang] of [["floor", 0], ["ceil", 180], ["wallL", 90], ["wallR", -90]]) at[k] = (u = 0.5, v = 0.5) => { const s = tS(u), w = (v - 0.5) * 2, bow = 0.13 * w * w, X = k === "wallL" ? -TW * (1 - bow) : k === "wallR" ? TW * (1 - bow) : w * TW * 0.72, Y = k === "floor" ? TF * 0.94 * (1 - bow) : k === "ceil" ? -TC * 0.92 * (1 - bow) : lerp(-TC * 0.62, TF * 0.62, v); return { x: cx + X * s, y: cy + Y * s, s, ang: ang + (k === "floor" ? -w * 16 : k === "ceil" ? w * 16 : 0) }; };
  at.floorY = () => cy + TF; return { back, mid, front: "", at };
}

// ---------------------------------------------------------------- the slope
const blossom = (x, y, r, seed) => { let d = "", l = "", k = ""; for (let i = 0; i < 6; i++) { const a = i * 1.05 + seed, X = x + Math.cos(a) * r * 0.55, Y = y + Math.sin(a) * r * 0.42, q = r * (0.42 + 0.2 * hash(seed + i)); d += cut(ringPts(X, Y, q, q * 0.9, 8, seed + i, 0.12), seed + i, 0.24); l += cut(ringPts(X - q * 0.2, Y - q * 0.28, q * 0.5, q * 0.4, 6, seed + i * 3, 0.15), i, 0.24); k += `M${R1(X + q * 0.3)},${R1(Y + q * 0.35)}l${R1(q * 0.2)},${R1(-q * 0.1)}`; } return line(d, M.dayPinkD, 3) + fill(d, M.dayPink) + fill(l, M.dayPinkL) + line(k, M.dayPinkD, 3); };
function crackOfDay(cx, cy, t) {      // the only white: a small tall crack, a pink tree in it
  const p = [[-74, 158], [-50, 104], [-66, 62], [-34, 14], [-46, -34], [-14, -84], [-20, -132], [22, -214], [30, -150], [62, -104], [46, -62], [72, -8], [58, 40], [86, 96], [78, 158]].map(([a, b]) => [cx + a, cy + b]), e = cut(p, 5, 0.07, false) + "Z", g = uid("k"); let tr = "", ov = "";
  if (!G) { tr += fill(`M${cx - 90},${cy + 122}Q${cx},${cy + 100} ${cx + 100},${cy + 126}V${cy + 170}H${cx - 90}Z`, M.dayGreen); tr += fill(`M${cx + 36},${cy + 140}C${cx + 26},${cy + 90} ${cx + 38},${cy + 50} ${cx + 4},${cy + 4}L${cx + 14},${cy - 2}C${cx + 34},${cy + 24} ${cx + 36},${cy - 6} ${cx + 38},${cy - 40}L${cx + 50},${cy - 38}C${cx + 50},${cy + 20} ${cx + 50},${cy + 90} ${cx + 64},${cy + 140}Z`, M.dayBark) + line(`M${cx + 42},${cy + 130}C${cx + 36},${cy + 90} ${cx + 44},${cy + 50} ${cx + 40},${cy + 10}`, M.ink, 3, 0.5) + blossom(cx - 4, cy - 14, 34, 1) + blossom(cx + 14, cy - 74, 38, 4); ov = blossom(cx + 58, cy - 34, 40, 2) + blossom(cx + 74, cy + 26, 27, 3);
    for (let i = 0; i < 7; i++) { const u = (((t * 0.2 + hash(i * 3)) % 1) + 1) % 1, X = R1(cx - 40 + 100 * hash(i) - 50 * u + 12 * Math.sin(t * 1.4 + i)), Y = R1(cy - 40 + 330 * u); ov += `<ellipse cx="${X}" cy="${Y}" rx="6" ry="3.4" transform="rotate(${R(t * 60 + i * 50)} ${X} ${Y})" fill="${M.dayPink}" opacity="${O(1 - u ** 3)}"/>`; } }
  return { d: e, glow: `<radialGradient id="${g}"><stop offset="0" stop-color="${E.rimDay}" stop-opacity=".62"/><stop offset=".35" stop-color="${E.rimDay}" stop-opacity=".24"/><stop offset="1" stop-color="${E.rimDay}" stop-opacity="0"/></radialGradient><ellipse cx="${cx}" cy="${cy}" rx="450" ry="540" fill="url(#${g})" style="mix-blend-mode:screen"/>`, svg: fill(e, M.dayWhite) + clipTo(e, tr) + line(e, INK(), 5) + line(cut(p.map(([a, b]) => [cx + (a - cx) * 1.14, cy + (b - cy) * 1.05]), 5, 0.07, false), E.rimDay, 6, 0.75) + ov };
}
const SY = (i) => 565 + 1495 * 0.78 ** i, SX = (i) => { const s = 0.78 ** i; return [lerp(752, 420, s), lerp(40, 860, s ** 0.92)]; };
const DY = (i) => 600 + 1400 * 0.74 ** (i - 0.35), DX = (i) => [540, lerp(120, 900, 0.74 ** i)];
function slope(view, t, o, light) {
  let back = "", mid = "", front = ""; const at = {};
  if (view === "SLOPE") {
    const [cx, cy] = IP.VIEWS.SLOPE.light, C = crackOfDay(cx, cy, t), dl = (x, y) => Math.exp(-((Math.hypot((x - cx) * 1.25, y - cy - 100) / 560) ** 1.15));
    back = `<rect x="-90" y="-90" width="1260" height="2100" fill="${tone(1)}"/>`; [[300, 420, 0], [470, 640, 1], [660, 880, 2]].forEach(([rx, ry, i]) => { back += ring({ cx: lerp(cx, 540, i * 0.3), cy: cy + 90 + i * 130, rx, ry, N: 11 + i * 2, seed: 701 + i * 9, tone: tone(1.5 - 0.35 * i), lit: tone(2.8 - 0.3 * i), deep: tone(0.7 - 0.3 * i), lip: 22, wet: 1, t }); });
    back += C.svg;
    for (let i = 14; i >= 0; i--) { const y1 = SY(i), y0 = SY(i + 1), h = y1 - y0, [x1, w1] = SX(i), [x0, w0] = SX(i + 1), yr = y1 - h * 0.6, xm = lerp(x1, x0, 0.6), wm = lerp(w1, w0, 0.6), L = dl(x1, y0), n = 7, J = (a, q) => j(800 + i * 19 + a, q * h * 0.07), top = Array.from({ length: n }, (_, q) => [lerp(x0 - w0, x0 + w0, q / (n - 1)), y0 + J(q, 1)]), lipP = Array.from({ length: n }, (_, q) => [lerp(xm - wm, xm + wm, q / (n - 1)), yr + J(q + 9, 1)]), pl = (a) => a.map((p) => `${R1(p[0])},${R1(p[1])}`).join("L");
      back += fill(`M${pl(lipP)}L${R(x1 + w1)},${R(y1 + 12)}L${R(x1 - w1)},${R(y1 + 12)}Z`, mix(tone(0.4), tone(2.3), 0.7 * L)) + fill(`M${pl(top)}L${pl([...lipP].reverse())}Z`, mix(tone(1.9), M.dayWhite, 0.62 * L)) + line("M" + pl(lipP), mix(tone(2.9), M.dayWhite, 0.8 * L), Math.max(1.6, h * 0.035), 0.9, ` transform="translate(0 ${R1(-h * 0.03)})"`) + line("M" + pl(lipP), INK(), Math.max(2, Math.min(6, h * 0.05)));
      if (!G && h > 26) for (let q = 0; q < 6; q++) { const x = lerp(xm - wm * 0.9, xm + wm * 0.9, hash(810 + i * 7 + q)); if (x < -60 || x > 1140) continue; back += q % 3 ? hatch(x, yr + h * 0.12, 1.5, h * 0.3, i * 7 + q, M.rockDD, 0.8) : crack(x, yr, 1.5, h * 0.75, i * 5 + q, Math.max(1.6, h * 0.018)); } }
    const wl = [[-110, 1900], [-20, 1660], [60, 1420], [230, 1210], [330, 1010], [520, 850], [640, 690], [700, 560], [688, 460], [640, 300], [560, 180], [420, 60], [380, -90]], wr = [[1010, -90], [930, 70], [868, 190], [830, 330], [822, 450], [815, 560], [850, 690], [900, 800], [985, 980], [1010, 1190], [1100, 1420], [1190, 1600]];
    back += ridge(wl, [[-110, -90]], { seed: 731, out: -1, belly: 0.12, tone: tone(1.0), lit: mix(tone(2.6), M.dayWhite, 0.22), deep: tone(0.55), lip: 24, wet: 1, t, ribs: [[200, 380, 0.5, 60], [120, 700, 0.42, 74], [100, 1060, 0.3, 66], [60, 1400, 0.36, 60]] }) + ridge(wr, [[1190, -90]], { seed: 747, out: -1, belly: 0.12, tone: tone(1.0), lit: mix(tone(2.6), M.dayWhite, 0.3), deep: tone(0.55), lip: 24, wet: 1, t, ribs: [[980, 260, -0.5, 50], [1000, 640, -0.4, 60], [1040, 1000, -0.3, 60]] });
    back += C.glow + light.dayFan({ from: [cx, cy + 130], to: [[-40, 1800], [760, 1800]], t, w: 44, a: 0.85 }) + roots([[70, 420, 42, 0], [230, 260, 30, 0.1], [440, 200, 26, 0], [1020, 460, 44, 0]], t, { seed: 760, floor: 1500 });
    if (o.things !== false) mid += things([["birdbone", 250, 1650, 60, 16], ["fishbone", 760, 1424, 50, -8]]); front += frontRock("br", 770, t);
    at.step = (i, v = 0.5) => { const [x, w] = SX(i + 0.8), y = SY(i + 0.8); return [x - w + 2 * w * v, y]; }; at.crack = () => [cx, cy]; at.floorY = () => SY(5);
  } else if (view === "DOWN") {
    const dk = (u) => mix(M.gapDark, M.rockDD, clamp(u)); back = `<rect x="-90" y="-90" width="1260" height="2100" fill="${M.gapDark}"/>`; [[250, 330, 0.55], [430, 560, 0.95], [640, 840, 1.3]].forEach(([rx, ry, a], i) => { back += ring({ cx: 540, cy: 690 + i * 40, rx, ry, N: 11 + i * 2, seed: 901 + i * 9, tone: i ? tone(a - 0.55) : dk(0.7), lit: tone(a), deep: i ? tone(a - 0.9) : dk(0.35), lip: 22, wet: 0.6, t }); });
    for (let i = 11; i >= 0; i--) { const y1 = DY(i), y0 = DY(i + 1), h = y1 - y0, [x1, w1] = DX(i), [x0, w0] = DX(i + 1), L = clamp(1 - i / 3.4) ** 1.3, n = 8, J = (a) => j(950 + i * 19 + a, h * 0.055), A = Array.from({ length: n }, (_, q) => [lerp(x0 - w0, x0 + w0, q / (n - 1)), y0 + J(q)]), B = Array.from({ length: n }, (_, q) => [lerp(x1 - w1, x1 + w1, q / (n - 1)), y1 + j(950 + (i - 1) * 19 + q, h * 0.055)]), pl = (a) => a.map((p) => `${R1(p[0])},${R1(p[1])}`).join("L"), c = mix(mix(M.gapDark, M.rockD, clamp(0.95 - i / 8)), M.floorLit, 0.78 * L);
      back += fill(`M${pl(A)}L${pl([...B].reverse())}Z`, c) + fill(`M${pl(B)}L${pl(B.map((p, q) => [p[0], p[1] - h * (0.2 + 0.09 * hash(q + i))]).reverse())}Z`, mix(c, M.gapDark, 0.6)) + line("M" + pl(A.map((p) => [p[0], p[1] + h * 0.035])), mix(c, M.dayWhite, 0.2 + 0.4 * L), Math.max(1.6, h * 0.03), 0.9) + line("M" + pl(A), INK(), Math.max(2, Math.min(6, h * 0.04)));
      if (!G && h > 24) for (let q = 0; q < 7; q++) { const x = lerp(x1 - w1 * 0.9, x1 + w1 * 0.9, hash(960 + i * 7 + q)); if (x < -60 || x > 1140) continue; back += q % 3 ? hatch(x, lerp(y0, y1, 0.35 + 0.4 * hash(q + i)), 0.2, h * 0.24, i * 7 + q, mix(c, M.gapDark, 0.5), 0.8) : crack(x, y0 + 4, 1.4, h * 0.8, i * 5 + q, Math.max(1.6, h * 0.014)); } }
    const s = { belly: 0.12, tone: tone(0.4), lit: tone(1.5), deep: tone(0), lip: 24, wet: 0.7, t, out: -1 }; back += ridge([[-110, 1800], [10, 1560], [40, 1330], [150, 1120], [210, 930], [330, 760], [390, 600], [330, 400], [240, 240], [60, 120], [-110, 40]], [], { ...s, seed: 981, ribs: [[100, 420, 0.45, 60], [80, 800, 0.35, 66], [40, 1240, 0.3, 60]] }) + ridge([[1190, 40], [1030, 120], [860, 230], [760, 400], [700, 600], [762, 770], [880, 930], [930, 1130], [1050, 1330], [1080, 1560], [1190, 1800]], [], { ...s, seed: 987, ribs: [[960, 420, -0.45, 60], [1000, 800, -0.35, 66], [1040, 1240, -0.3, 60]] });
    const g = uid("w"); back += `<linearGradient id="${g}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${E.rimDay}" stop-opacity=".34"/><stop offset=".3" stop-color="${E.rimDay}" stop-opacity=".14"/><stop offset=".55" stop-color="${E.rimDay}" stop-opacity="0"/></linearGradient><rect x="-80" y="-80" width="1240" height="2080" fill="url(#${g})" style="mix-blend-mode:screen"/>` + roots([[120, 260, 38, 0], [330, 160, 24, 0], [800, 200, 30, 0], [980, 300, 40, 0]], t, { seed: 990, drops: false });
    at.step = (i, v = 0.5) => { const [x, w] = DX(i + 0.5), y = DY(i + 0.5); return [x - w + 2 * w * v, y]; }; at.floorY = () => 900;
  } else {
    back = ringsOf({ c: [560, 820], r: [[440, 540], [640, 800], [780, 990]], tn: [2, 0.7], hole: 1.8, seed: 803 }, t); [[1330, 1.6, 811], [1540, 1.25, 812], [1740, 0.9, 813]].forEach(([y, a, sd]) => { back += ridge(wave(y, 0.3, sd, 6, 16), BOT, { seed: sd, belly: -0.03, tone: tone(a), lit: tone(a + 1), deep: tone(a - 0.7), lip: 30, wet: 1, t }); });
    back += roots([[60, 280, 40, 0], [420, 190, 28, 0], [1000, 330, 44, 0]], t, { seed: 820 }); at.floorY = () => 1330;
  }
  if (!G) mid += mist(t, { y: view === "DOWN" ? 1000 : 1650, h: 220, n: 4, a: view === "DOWN" ? 0.1 : 0.16, seed: 13, wind: 18, col: M.rockLit });
  return { back, mid, front, at };
}

import * as IL from "./legend-iz-light.mjs";
export const VIEWS = [...Object.keys(CAVE), "HALL", "HANDS.A", "HANDS.B", "LIPS", "TURN", "SHELL", "STEP.A", "STEP.B", "TALL", "HUNT", "SLOPE", "GRAPES", "DOWN"];
export function under(view, t = 0, o = {}) {
  if (!VIEWS.includes(view)) throw new Error(`iz under: no view "${view}" (have ${VIEWS.join(" ")})`);
  G = !!o.grey; PR = view === "HUNT" ? R1 : R; LT = o.light === undefined ? (FLAME.has(view) ? { ...IP.poolAt(view.split(".")[0]), ...(view === "HANDS.B" ? { x: 530, y: 1130, r: IP.VIEWS.HANDS.B.poolR } : {}) } : null) : o.light;
  const U = CAVE[view] ? cave(view, t, o, CAVE[view]) : view === "HUNT" ? tunnel(view, t, o) : ["SLOPE", "GRAPES", "DOWN"].includes(view) ? slope(view, t, o, IL) : hall(view, t, o);
  const st = stipple(), nr = o.near ?? 0, [b, s] = view.split("."), P = IP.VIEWS[b], p = s && P[s] ? { ...P, ...P[s] } : P, grey = (x) => (G ? x.replace(/#[0-9a-f]{6}/gi, (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), l = R(0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]).toString(16).padStart(2, "0"); return "#" + l + l + l; }) : x);
  const lights = U.at, front = nr && U.front ? `<g transform="translate(540 960) scale(${O(1 + 0.06 * nr)}) translate(-540 -960)">${U.front}</g>` : U.front; const back = grey(U.back + st), mid = grey(U.mid), fr = grey(front); LT = null; G = false;
  return { view, back, mid, front: fr, at: (name, ...a) => (lights[name] ? lights[name](...a) : p[name]) };
}

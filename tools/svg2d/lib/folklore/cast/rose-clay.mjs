// The Unquiet Grave: ROSE'S CLAY. One hole, one crack, one flake, one root, ONE TEAR for the whole film. R1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as RC from "./folklore/cast/rose-clay.mjs";   UG.mood() first, UG.resetIds() once per frame. Everything is screen px [x, y] -> svg string. k = px per hh of the person it sits on (line weights).
//   hole(x, y, r, { k, u, squash, ang, lit, root, rootLen, seed, t, cloth })
//       r = radius of the dark inside. u 0..1 opens it: 0 nothing, .25 wet dark spot, .5 it sinks, 1 open with the raised rim (8 frames: u = f / 8). squash .2..1 + ang (deg) = lies on a turned surface.
//       lit 0..1 = light behind it: a small window with short rays. root 1 = a white root hangs out of it (rootLen in r, default 2.4). cloth 1 = a hole in cloth: no clay rim, soft worn edge
//   HOLE_R = [.016, .022, .03, .038, .05]   the five sizes in hh (r = HOLE_R[i] * k): mix them, wide apart, NEVER a pattern
//   crack([[x, y], ...], { k, u, w, seed, branch, jumps, lit })   the path is typed smooth, the crack makes itself jagged. u 0..1 grows it in `jumps` (3). w = widest in hh (.014; hairline .004). branch 0..3 side cracks. lit 0 = without the light clay edge
//   flake({ from: [x, y], len, size, k, seed, t, ang, u, amp, wind })   a loose piece of clay on a white root thread that swings under `from`. len, size px. u 0..1 = comes loose (0 = still sits at `from`). ang = its own tilt
//       -> svg; flakeAt(same) -> [x, y] of the piece
//   roots([x, y], { len, ang, k, seed, t, branch, w, sway })   thin white roots; ang 90 = straight down, 0 = right. rootPath([[x, y], ...], { k, w, seed, branch }) = one along a typed path
//   tear({ mode, from, to, u, k, milk, size, path, t, seed })   the tear is `size` px high (default .075 k). milk 1 = the cloudy onion tear
//       mode "fall" (default): from -> to with gravity, stretched. "land": at `to`: u 0..1 over 10-14 f, it flattens, small crown of drops, steam curl. "run": along path [[x, y] ...], leaves a wet trail (trail 0 = none).
//       "hang": at `from`, u 0..1 grows and hangs, trembles. tearAt(o) -> [x, y] of the tear (fall, run)
//   steam([x, y], { u, k, seed })   the thread of steam alone (hiss on clay)
//   beams({ from: [[x, y, r]...], to: [[x, y, r]...], a, t, kind: "warm" | "moon" })   thin beams, one per pair (screen blend); a may be an array (one after the other)
//   spots([[x, y, r]...], { warm: 1 | moon: 1, a, t, clip: "path d" })   round light spots on a face or a shirt; clip = the outline they lie on
//   clayMarks({ clip: "path d", box: [x0, y0, x1, y1], k, seed, n, a })   hand marks, flecks and thumb strokes of her skin
//   drip([x, y], { len, k, u, seed })   a thread of water that hangs from her and lets one drop go (u 0..1 = one cycle, loop it with fract)
// Deterministic: pure functions of the arguments.
// ===================================================================
import * as UG from "../../legend-ug-look.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = UG;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180;
export const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const J = (s) => hash(s) * 2 - 1;
const lw = (k, f = .026) => Math.max(k * f > 3.5 ? 3.5 : k * f, Math.min(9, k * f));
const fp = (d, c, o = 1, x = "") => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : ""}${x}/>`;
const ln = (d, w, c, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : ""}/>`;
const SCR = ` style="mix-blend-mode:screen"`;
// relative path data (a third shorter): pen = the rounded point the pen really stands on, so nothing drifts
export function pathPen(p0) { let x = R1(p0[0]), y = R1(p0[1]); const f = (v) => { const q = R1(v); return (q < 0 ? "" : " ") + (Object.is(q, -0) ? 0 : q).toString().replace(/^(-?)0\./, "$1."); }; return { d: `M${x},${y}`, c(a, b, e) { const g = [a[0] - x, a[1] - y, b[0] - x, b[1] - y, e[0] - x, e[1] - y].map(f).join("").trim(); x = R1(x + R1(e[0] - x)); y = R1(y + R1(e[1] - y)); this.d += "c" + g; } }; }
export function smooth(p, closed = true, ten = 1) {
  const N = p.length, at = (i) => closed ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))], pen = pathPen(p[0]), f = ten / 6;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); pen.c([b[0] + (c[0] - a[0]) * f, b[1] + (c[1] - a[1]) * f], [c[0] - (e[0] - b[0]) * f, c[1] - (e[1] - b[1]) * f], c); }
  return pen.d + (closed ? "Z" : "");
}
const poly = (p) => "M" + p.map((q) => `${R1(q[0])},${R1(q[1])}`).join("L") + "Z";
// a tapered stroke; ws = width px per point
export function brush(p, ws, col, op = 1) {
  const N = p.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.4, ws[i]) / 2; A.push([p[i][0] - dy / l * w, p[i][1] + dx / l * w]); B.push([p[i][0] + dy / l * w, p[i][1] - dx / l * w]); }
  let d = smooth(A, false) + smooth(B.reverse(), false).replace("M", "L") + "Z";
  return fp(d, col, op);
}
function ring(x, y, r, sq, ang, seed, amp = .07, N = 10, dx = 0, dy = 0) {
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R);
  return Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, q = r * (1 + J(seed + i * 3.7) * amp), u = Math.cos(a) * q * sq, v = Math.sin(a) * q; return [x + dx + u * c - v * s, y + dy + u * s + v * c]; });
}
export const HOLE_R = [.016, .022, .03, .038, .05];

export function hole(x, y, r, o = {}) {
  const u = clamp(o.u ?? 1); if (u <= 0) return "";
  const k = o.k ?? 300, sq = o.squash ?? .9, ang = o.ang ?? 0, seed = o.seed ?? Math.round(x * 7 + y * 3), lit = clamp(o.lit ?? 0), w = Math.min(lw(k) * .5, r * .22 + 1);
  let s = "";
  const wet = ss(0, .25, u), sink = ss(.2, .75, u), rim = ss(.45, 1, u), over = 1 + .12 * Math.sin(Math.PI * clamp((u - .6) / .4));
  const P = (q, a, dx = 0, dy = 0) => smooth(ring(x, y, q, sq, ang, seed, a, 10, dx, dy));
  if (o.cloth) { s += fp(P(r * 1.22 * sink, .1), M.dressS, .9); }
  else {
    if (u < 1 || o.wet) s += fp(P(r * (1.1 + .75 * wet), .12), M.clayD, .5 * wet * (1 - .55 * rim));
    if (rim > 0) {
      s += fp(P(r * lerp(1.1, 1.58, rim) * over, .06, r * .1, r * .16), M.clayS);        // the shadow the rim throws
      s += fp(P(r * lerp(1.05, 1.44, rim) * over, .06), mix(M.rim, M.clayL, .5));
      s += ln(P(r * lerp(1.05, 1.44, rim) * over, .06), Math.max(.8, w * .36), M.clayD, .75 * rim);
    }
  }
  if (sink > 0) {
    const q = r * lerp(.35, 1, sink), id = uid("h"), d = P(q, .07);
    if (lit > 0) {
      s += `<g${SCR}>` + fp(P(q * (1.5 + .25 * lit), .08), E.halo, .34 * lit) + "</g>";
      s += fp(d, mix(M.hole, E.glowSpot, lit)) + fp(P(q * .62, .08, -q * .08, -q * .06), E.flameCore, .9 * lit);
      let ry = ""; const n = 7; for (let i = 0; i < n; i++) { const a = (i / n + J(seed + i) * .05) * Math.PI * 2, c = Math.cos(a), z = Math.sin(a), l0 = q * 1.55, l1 = q * (1.95 + 1.05 * hash(seed + i * 5) * lit); ry += `M${R1(x + c * l0)},${R1(y + z * l0)}L${R1(x + c * l1)},${R1(y + z * l1)}`; }
      s += ln(ry, Math.max(1, r * .11), E.glowSpot, .8 * lit);
    } else {
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fp(d, M.clayD) + `<g clip-path="url(#${id})">` + fp(P(q * .98, .07, -q * .13, q * .2), M.hole) + "</g>";   // we look a little into its lower wall
    }
    s += ln(d, w, E.ink);
    if (!o.cloth && rim > .5) { const a0 = (-150 + J(seed) * 25) * D2R, R = r * 1.2, c = Math.cos(ang * D2R), z = Math.sin(ang * D2R), pt = (a) => { const p = Math.cos(a) * R * sq, v = Math.sin(a) * R; return [x + p * c - v * z, y + p * z + v * c]; }; s += brush([0, .35, .7, 1.05].map((a) => pt(a0 + a)), [.05, .13, .13, .05].map((v) => v * r), M.clayL, rim); }
  }
  if (o.root && u >= .95) s += roots([x + r * .12, y + r * .45], { len: r * (o.rootLen ?? 3), ang: 96 + J(seed + 9) * 14, k, seed: seed + 5, t: o.t ?? 0, w: Math.max(.006, r / k * .16) });
  return s;
}

// a jagged version of a typed path
function jag(p, amp, step, seed) {
  const out = [p[0]]; let c = 0;
  for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(1, Math.round(L / step)), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
    for (let j = 1; j <= n; j++) { c++; const v = j / n + (j < n ? J(seed + c * 1.9) * .28 / n : 0), d = (c % 2 ? 1 : -1) * amp * (.35 + .65 * hash(seed + c * 2.3)) * (i === p.length - 1 && j === n ? 0 : 1); out.push([lerp(a[0], b[0], v) + nx * d, lerp(a[1], b[1], v) + ny * d]); } }
  return out;
}
const cut = (p, f) => { let T = 0; const L = p.slice(1).map((q, i) => { const l = Math.hypot(q[0] - p[i][0], q[1] - p[i][1]); T += l; return l; }); let r = T * f; const o = [p[0]]; for (let i = 0; i < L.length; i++) { if (r >= L[i]) { o.push(p[i + 1]); r -= L[i]; } else { const v = r / L[i]; if (v > .02) o.push([lerp(p[i][0], p[i + 1][0], v), lerp(p[i][1], p[i + 1][1], v)]); break; } } return o; };
const jumpy = (u, n) => { const a = u * n, i = Math.min(n - 1, Math.floor(a)), f = a - i; return (i + (f <= 0 ? 0 : 1 - Math.pow(1 - Math.min(1, f / .42), 3))) / n; };
export function crack(pts, o = {}) {
  const u = clamp(o.u ?? 1); if (u <= 0) return "";
  const k = o.k ?? 300, w = (o.w ?? .014) * k, seed = o.seed ?? Math.round(pts[0][0] * 3 + pts[0][1]), L = pts.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0), fine = (o.w ?? .014) < .007;
  const all = jag(pts, Math.min(L * .06, k * (fine ? .009 : .016)), Math.max(k * (fine ? .032 : .045), 5), seed), v = u >= 1 ? 1 : jumpy(u, o.jumps ?? 3), p = cut(all, v); if (p.length < 2) return "";
  const N = p.length, wide = (i) => w * Math.pow(1 - i / N, .6) * (.55 + .75 * hash(seed + i * 4.1)) * (i === N - 1 ? .12 : 1), A = [], B = [];
  for (let i = 0; i < N; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = Math.max(.45, wide(i) / 2); A.push([p[i][0] - dy / l * h, p[i][1] + dx / l * h]); B.push([p[i][0] + dy / l * h, p[i][1] - dx / l * h]); }
  const d = poly(A.concat(B.reverse())), e = Math.max(.8, w * .32); let s = "";
  if (o.lit !== 0) s += ln("M" + p.map((q) => `${R1(q[0] + e * .9)},${R1(q[1] + e * .9)}`).join("L"), Math.max(1, w * .5), M.clayL, .85);
  const nb = o.branch ?? 1; for (let j = 0; j < nb; j++) { const i = Math.round((.28 + .5 * (j + .5 * hash(seed + j)) / Math.max(1, nb)) * (all.length - 1)); if (i >= N - 1 || i < 1) continue; const a = all[i], b = all[i + 1] ?? all[i], q = Math.atan2(b[1] - a[1], b[0] - a[0]) + (j % 2 ? -1 : 1) * (.7 + .5 * hash(seed + j * 7)), l = L * (.13 + .14 * hash(seed + j * 3)); const bp = jag([a, [a[0] + Math.cos(q) * l, a[1] + Math.sin(q) * l]], k * .008, Math.max(4, k * .03), seed + j * 31); s += brushJ(bp, w * .5, E.ink); }
  return s + fp(d, E.ink);
}
function brushJ(p, w, c) { const N = p.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = Math.max(.4, w * (1 - i / (N - .6)) / 2 + .3); A.push([p[i][0] - dy / l * h, p[i][1] + dx / l * h]); B.push([p[i][0] + dy / l * h, p[i][1] - dx / l * h]); } return fp(poly(A.concat(B.reverse())), c); }

// ---------- roots ----------
export function rootPath(p, o = {}) {
  const k = o.k ?? 300, w = Math.max(1.6, (o.w ?? .011) * k), seed = o.seed ?? 1, N = p.length, ws = p.map((_, i) => w * (1 - .78 * i / (N - 1))); let s = "", nb = o.branch ?? 2;
  const all = [[p, ws]], L = p.slice(1).reduce((q, v, i) => q + Math.hypot(v[0] - p[i][0], v[1] - p[i][1]), 0);
  for (let j = 0; j < nb; j++) { const f = .3 + .5 * (j + .6 * hash(seed + j * 5)) / nb, i = Math.max(1, Math.min(N - 2, Math.round(f * (N - 1)))), a = p[i], b = p[i + 1], q = Math.atan2(b[1] - a[1], b[0] - a[0]) + (j % 2 ? -1 : 1) * (.55 + .4 * hash(seed + j)), l = L * (.2 + .14 * hash(seed + j * 3)), c = [Math.cos(q), Math.sin(q)];
    const bend = J(seed + j * 11) * l * .16; all.push([[a, [a[0] + c[0] * l * .5 - c[1] * bend, a[1] + c[1] * l * .5 + c[0] * bend], [a[0] + c[0] * l + c[1] * bend, a[1] + c[1] * l - c[0] * bend]], [ws[i] * .7, ws[i] * .55, ws[i] * .18]]); }
  for (const [q, z] of all) s += brush(q, z.map((v) => v + Math.max(1.6, w * .55)), M.rhairD, .9);
  for (const [q, z] of all) s += brush(q, z, E.rootLight);
  return s;
}
export function roots([x, y], o = {}) {
  const len = o.len ?? 60, seed = o.seed ?? 1, t = o.t ?? 0, a0 = (o.ang ?? 90) * D2R, N = 6, p = [[x, y]], sw = (o.sway ?? 1); let a = a0 + J(seed) * .3;
  for (let i = 1; i < N; i++) { a += J(seed + i * 2.7) * .75 + (a0 - a) * .5 + sw * .05 * i / N * Math.sin(t * 1.1 + seed - i * .5); p.push([p[i - 1][0] + Math.cos(a) * len / (N - 1), p[i - 1][1] + Math.sin(a) * len / (N - 1)]); }
  return rootPath(p, o);
}

// ---------- a loose piece ----------
const flakeG = (o) => { const seed = o.seed ?? 1, t = o.t ?? 0, u = ss(0, 1, o.u ?? 1), len = (o.len ?? 60) * u, a = (o.amp ?? .09) * (Math.sin(t * (1.5 + .5 * hash(seed)) + seed * 2.1) + .35 * Math.sin(t * 2.7 + seed)) + (o.wind ?? 0); return { u, len, a, p: [o.from[0] + Math.sin(a) * len, o.from[1] + Math.cos(a) * len] }; };
export const flakeAt = (o) => flakeG(o).p;
export function flake(o) {
  const { u, len, a, p } = flakeG(o), seed = o.seed ?? 1, k = o.k ?? 300, z = (o.size ?? .09 * k), R = ((o.ang ?? J(seed + 3) * 28) * u) * D2R - a * 1.4, c = Math.cos(R), s0 = Math.sin(R);
  const P = [[-.3, -.36], [.2, -.5], [.34, .3], [-.12, .5]].map(([x, y], i) => [(x + J(seed + i * 6.1) * .1) * z, (y + J(seed + i * 2.9) * .12) * z]);   // an uneven slab
  const at = ([x, y], dx = 0, dy = 0) => [p[0] + x * c - y * s0 + dx, p[1] + z * .45 * u + x * s0 + y * c + dy], th = z * .085, F = P.map((q) => at(q)), G = P.map((q) => at(q, th * .7, th)), w = lw(k) * .5; let s = "";
  if (len > 2) { const f = o.from, m = [(f[0] + p[0]) / 2 + J(seed + 1) * len * .13, (f[1] + p[1]) / 2], e = at([0, -z * .1]); s += rootPath([f, [lerp(f[0], m[0], .55) - J(seed + 1) * len * .05, lerp(f[1], m[1], .5)], m, [lerp(m[0], e[0], .5) + J(seed + 2) * len * .06, lerp(m[1], e[1], .55)], e], { k, w: .009, seed, branch: len > z ? 1 : 0 }); }
  s += fp(poly(F.concat([])), M.clayD) + fp(poly(G), M.clayD) + `<path d="${poly(G)}" fill="none" stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>` + fp(poly(F), M.clay);
  const inn = [P[0], P[3]].map(([x, y]) => [x + z * .09, y + (y < 0 ? z * .03 : -z * .05)]); s += fp(poly([F[0], F[3], at(inn[1]), at(inn[0])]), M.clayL) + fp(poly([F[2], F[3], at([lerp(P[3][0], P[2][0], .5), lerp(P[3][1], P[2][1], .5) - z * .2])]), M.clayS, .8) + `<path d="${poly(F)}" fill="none" stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
  s += brushJ([[lerp(F[1][0], F[2][0], .2), lerp(F[1][1], F[2][1], .2)], at([z * .06, -z * .1]), at([z * .1, z * .1])], w * .55, E.ink);
  return s;
}

// ---------- the one tear ----------
const G = (u) => .25 * u + .75 * u * u;   // it starts with a little speed, then gravity
const along = (p, f) => { const c = cut(p, clamp(f)); return c; };
export function tearAt(o) { const u = clamp(o.u ?? 0); if (o.mode === "run") { const c = along(o.path, u); return c[c.length - 1]; } if (o.mode === "hang") return o.from; if (o.mode === "land") return o.to; return [lerp(o.from[0], o.to[0], u), lerp(o.from[1], o.to[1], G(u))]; }
function drop([x, y], h, ang, stretch, k, milk, id = uid("t")) {   // tip away from the way it goes; ang 0 = falls down
  const wd = h * .58 / Math.sqrt(stretch), H = h * stretch, c = Math.cos(ang), s0 = Math.sin(ang), T = (a, b) => [x + a * c - b * s0, y + a * s0 + b * c];
  const pts = [[0, -H * .62], [wd * .2, -H * .3], [wd * .5, H * .06], [wd * .4, H * .3], [0, H * .4], [-wd * .4, H * .3], [-wd * .5, H * .06], [-wd * .2, -H * .3]], d = smooth(pts.map((p) => T(...p)), true, .95);
  const base = milk ? E.milk : E.tear, hi = milk ? "#f4f6e6" : E.tearL, dk = milk ? "#a9b68e" : "#5f9fd0";
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + ln(d, Math.max(1.6, lw(k) * .72), E.ink) + fp(d, base) + `<g clip-path="url(#${id})">` + fp(smooth([[wd * .55, -H * .25], [wd * .7, H * .5], [-wd * .5, H * .55], [-wd * .1, H * .27], [wd * .26, H * .08]].map((p) => T(...p))), dk, .75) + "</g>" +
    brush([[-wd * .2, -H * .1], [-wd * .29, H * .06], [-wd * .22, H * .2]].map((p) => T(...p)), [.05, .12, .06].map((v) => v * h), hi) + `<circle cx="${R1(T(wd * .12, H * .22)[0])}" cy="${R1(T(wd * .12, H * .22)[1])}" r="${R1(h * .045)}" fill="${hi}"/>`;
}
export function steam([x, y], o = {}) {
  const u = clamp(o.u ?? 0), k = o.k ?? 300, seed = o.seed ?? 1; if (u <= 0 || u >= 1) return "";
  const H = k * .3, N = 7, h0 = ss(.2, 1, u) * .75, h1 = .12 + .88 * ss(0, .7, u), p = []; for (let i = 0; i < N; i++) { const v = lerp(h0, h1, i / (N - 1)); p.push([x + Math.sin(v * 7 + seed - u * 3) * k * .035 * (.25 + v), y - v * H]); }
  const a = ss(0, .15, u) * (1 - ss(.6, 1, u)); return brush(p, p.map((_, i) => k * .016 * Math.sin(Math.PI * (.12 + .76 * i / (N - 1)))), E.tearL, .75 * a);
}
export function tear(o) {
  const k = o.k ?? 300, u = clamp(o.u ?? 0), h = o.size ?? .075 * k, milk = !!o.milk, mode = o.mode ?? "fall", seed = o.seed ?? 3, hi = milk ? "#f4f6e6" : E.tearL, base = milk ? E.milk : E.tear;
  if (mode === "fall") { const p = tearAt(o), v = .25 + 1.5 * u, dx = o.to[0] - o.from[0], dy = Math.max(1, o.to[1] - o.from[1]); return drop(p, h, -Math.atan2(dx, dy * v), 1 + .3 * Math.min(1, v * .7) + (o.stretch ?? 0), k, milk); }
  if (mode === "hang") { const g = lerp(.35, 1, ss(0, 1, u)), z = h * g, sw = Math.sin((o.t ?? 0) * 2.3) * .05; return drop([o.from[0] + sw * z, o.from[1] + z * .5], z, sw, 1 + .1 * Math.sin((o.t ?? 0) * 5.1) * u * .5, k, milk); }
  if (mode === "run") {
    const c = along(o.path, u), N = c.length, e = c[N - 1], b = c[Math.max(0, N - 2)], ang = -Math.atan2(e[0] - b[0], e[1] - b[1]); let s = "";
    if (o.trail !== 0 && N > 1) { const tail = c.length > 2 ? c : [c[0], [lerp(c[0][0], e[0], .5), lerp(c[0][1], e[1], .5)], e]; s += ln(smooth(tail, false), h * .32, base, .42) + ln(smooth(tail.map(([x, y]) => [x - h * .07, y]), false), Math.max(1, h * .07), hi, .75); }
    return s + (u < 1 || o.keep ? drop(e, h * .86, ang, 1.06, k, milk) : "");
  }
  // land
  const [x, y] = o.to; let s = ""; const a = 1 - ss(.18, .42, u), q = ss(0, .3, u);
  if (u < .42) { const rx = h * (.34 + .6 * q), ry = h * (.3 - .16 * q); s += fp(smooth(ring(x, y, 1, 1, 0, seed, .1).map(([a0, b0]) => [x + (a0 - x) * rx, y + (b0 - y) * ry])), base, .9 * a) + ln(`M${R1(x - rx * .7)},${R1(y - ry * .5)}Q${R1(x)},${R1(y - ry * 1.1)} ${R1(x + rx * .55)},${R1(y - ry * .6)}`, Math.max(1.2, h * .06), hi, a); }
  if (u > .04 && u < .9) for (let i = 0; i < 5; i++) { const v = clamp((u - .04) / .8), an = (-160 + 35 * i + J(seed + i) * 10) * D2R, sp = h * (.8 + .5 * hash(seed + i * 3)), px = x + Math.cos(an) * sp * v * 1.3, py = y + Math.sin(an) * sp * v * 1.6 + h * 2.2 * v * v, r = h * (.07 + .06 * hash(seed + i)) * (1 - .6 * v); s += `<circle cx="${R1(px)}" cy="${R1(py)}" r="${R1(r + Math.max(.8, h * .025))}" fill="${E.ink}"/><circle cx="${R1(px)}" cy="${R1(py)}" r="${R1(r)}" fill="${hi}"/>`; }
  return s + steam([x, y - h * .2], { u: clamp((u - .15) / .85), k, seed });
}

// ---------- light ----------
export function beams(o) {
  const t = o.t ?? 0, moon = o.kind === "moon", c1 = moon ? "#a9d6ea" : E.glowSpot, c2 = moon ? "#6fa6d0" : E.halo; let s = "";
  o.from.forEach((f, i) => { const g = o.to[i]; if (!g) return; const a = (Array.isArray(o.a) ? o.a[i] ?? 0 : o.a ?? 1) * (.88 + .12 * Math.sin(t * 2.1 + i * 1.9)); if (a <= .01) return; const dx = g[0] - f[0], dy = g[1] - f[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, r0 = f[2] ?? 6, r1 = g[2] ?? 14, Q = (z) => poly([[f[0] + nx * r0 * z, f[1] + ny * r0 * z], [g[0] + nx * r1 * z, g[1] + ny * r1 * z], [g[0] - nx * r1 * z, g[1] - ny * r1 * z], [f[0] - nx * r0 * z, f[1] - ny * r0 * z]]);
    s += fp(Q(1), c2, .3 * a) + fp(Q(.62), c1, .34 * a) + fp(Q(.2), c1, .3 * a); });
  return s ? `<g${SCR}>${s}</g>` : "";
}
export function spots(list, o = {}) {
  const t = o.t ?? 0, moon = !!o.moon, a = o.a ?? 1, c1 = moon ? "#b9e2ee" : E.glowSpot, c2 = moon ? "#6fa6d0" : E.halo; let s = ""; if (a <= .01) return "";
  list.forEach(([x, y, r], i) => { const q = 1 + .03 * Math.sin(t * 1.7 + i * 2.3), dx = Math.sin(t * .9 + i) * r * .05; s += fp(smooth(ring(x + dx, y, r * 1.28 * q, .92, 12, i + 3, .05)), c2, .4 * a) + fp(smooth(ring(x + dx, y, r * q, .92, 12, i + 7, .05)), c1, .62 * a) + fp(smooth(ring(x + dx - r * .1, y - r * .1, r * .6 * q, .92, 12, i + 9, .06)), "#fff3d0", (moon ? .28 : .4) * a); });
  const id = uid("s"); return o.clip ? `<clipPath id="${id}"><path d="${o.clip}"/></clipPath><g clip-path="url(#${id})"><g${SCR}>${s}</g></g>` : `<g${SCR}>${s}</g>`;
}

// ---------- the hand of the potter ----------
export function clayMarks(o) {
  const [x0, y0, x1, y1] = o.box, k = o.k ?? 300, seed = o.seed ?? 1, a = o.a ?? 1, N = o.n ?? 26; let dk = "", lt = "", dots = "", s = "";
  for (let i = 0; i < N; i++) { const x = lerp(x0, x1, hash(seed + i * 3.1)), y = lerp(y0, y1, hash(seed + i * 4.7)), l = k * (.02 + .04 * hash(seed + i * 2.2)), q = .5 + J(seed + i) * .5, d = `M${R1(x)},${R1(y)}q${R1(l * .5 * Math.cos(q) + l * .12)},${R1(l * .5 * Math.sin(q) - l * .12)} ${R1(l * Math.cos(q))},${R1(l * Math.sin(q))}`; if (i % 3 === 0) lt += d; else if (i % 3 === 1) dk += d; else dots += `M${R1(x)},${R1(y)}h.1`; }
  s = ln(dk, Math.max(1, k * .0042), M.clayS, .55 * a) + ln(lt, Math.max(1, k * .0045), M.clayL, .6 * a) + ln(dots, Math.max(1.3, k * .0075), M.clayS, .7 * a);
  const id = uid("m"); return o.clip ? `<clipPath id="${id}"><path d="${o.clip}"/></clipPath><g clip-path="url(#${id})">${s}</g>` : s;
}
export function drip([x, y], o = {}) {   // grey water with clay in it: a thread, a small heavy drop, no ink round it
  const k = o.k ?? 300, u = clamp(o.u ?? 0), L = (o.len ?? .22 * k), g = ss(0, .55, u), w = k * .0055, c = mix(E.tear, M.clayS, .55), end = y + L * .55 * g * (1 - ss(.6, .85, u)), py = u < .58 ? end : end + (u - .58) * (u - .58) * L * 10, r = k * .012 * (.4 + .6 * g); let s = brush([[x, y], [x, lerp(y, end, .5)], [x, end + 1]], [w * 2, w * .8, w], c, .8);
  if (u < .97) s += fp(smooth([[x, py - r * 3], [x + r * .7, py - r * .3], [x + r, py + r * .7], [x, py + r * 1.6], [x - r, py + r * .7], [x - r * .7, py - r * .3]]), c) + `<circle cx="${R1(x - r * .3)}" cy="${R1(py + r * .5)}" r="${R1(Math.max(.8, r * .32))}" fill="${E.tearL}"/>`;
  return s;
}

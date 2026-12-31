// Come tomorrow (Nale Ba): THE WITCH'S HEAD, THE FINGER, the wet silk tools (W1, Opus, 23 Dec 2026). Truth: design/ref/witch-big-v1.jpg (skull), witch-sheet-v1.jpg middle right (kind).
// USAGE: see the header of nale-ba-witch.mjs (witchHead, finger, bangles, splitMask are re-exported there).
import * as NB from "../../legend-nb-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix, hash, uid } = NB;
export const D = Math.PI / 180;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const f1 = (v) => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };
const h2 = (s, i) => hash(s * 13.7 + i * 7.31 + 1.7), jit = (s, i, a) => (h2(s, i) * 2 - 1) * a;
export const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const rot = (p, deg) => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };

// ================================================================ curves. a point [x, y, 1] is a hard corner
const tan = (P, i, closed, ten) => { const N = P.length, p = P[i]; if (p[2]) return [0, 0]; const a = closed ? P[(i + N - 1) % N] : P[Math.max(0, i - 1)], b = closed ? P[(i + 1) % N] : P[Math.min(N - 1, i + 1)]; return [(b[0] - a[0]) * ten / 3, (b[1] - a[1]) * ten / 3]; };
const rel = (...a) => { let s = ""; for (const v of a) { const q = String(f1(v)).replace(/^(-?)0\./, "$1."); s += s && q[0] !== "-" ? " " + q : q; } return s; };
export function path(P, closed = true, ten = 1) {
  const N = P.length; if (N < 2) return ""; let x = f1(P[0][0]), y = f1(P[0][1]), s = `M${x} ${y}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = P[i], j = (i + 1) % N, b = P[j], ta = tan(P, i, closed, ten / 2), tb = tan(P, j, closed, ten / 2), bx = f1(b[0]), by = f1(b[1]);
    s += a[2] && b[2] ? "l" + rel(bx - x, by - y) : "c" + rel(a[0] + ta[0] - x, a[1] + ta[1] - y, b[0] - tb[0] - x, b[1] - tb[1] - y, bx - x, by - y); x = bx; y = by; }
  return s + (closed ? "Z" : "");
}
export function dense(P, closed = true, m = 5, ten = 1) {
  const N = P.length, o = [];
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = P[i], j = (i + 1) % N, b = P[j], ta = tan(P, i, closed, ten / 2), tb = tan(P, j, closed, ten / 2);
    for (let q = 0; q < m; q++) { const u = q / m, v = 1 - u, c0 = v * v * v, c1 = 3 * v * v * u, c2 = 3 * v * u * u, c3 = u * u * u; o.push([c0 * a[0] + c1 * (a[0] + ta[0]) + c2 * (b[0] - tb[0]) + c3 * b[0], c0 * a[1] + c1 * (a[1] + ta[1]) + c2 * (b[1] - tb[1]) + c3 * b[1]]); } }
  if (!closed) o.push([P[N - 1][0], P[N - 1][1]]); return o;
}
export const poly = (P, closed = true) => { let x = f1(P[0][0]), y = f1(P[0][1]), s = `M${x} ${y}l`; for (let i = 1; i < P.length; i++) { const a = f1(P[i][0]), b = f1(P[i][1]), q = rel(a - x, b - y); s += (i > 1 && q[0] !== "-" ? " " : "") + q; x = a; y = b; } return s + (closed ? "Z" : ""); };
// a brush line: closed, thin at both ends unless told: w0 -> wm (middle) -> w1
export function tl(P, wm, w0 = 0, w1 = 0) {
  const N = P.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = i / (N - 1), w = Math.max(.12, (u < .5 ? lerp(w0, wm, Math.sin(u * Math.PI)) : lerp(w1, wm, Math.sin(u * Math.PI)))) / 2; A.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w]); B.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w]); }
  if (!w0) { A[0] = P[0]; B.shift(); } if (!w1) B.pop(); return wm < 4.6 ? poly([...A, ...B.reverse()]) : path([...A, ...B.reverse()], true, 1);
}
export const fillD = (d, c, op = 1) => !d || op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const strokeD = (d, c, w, op = 1, x = "") => !d || op <= .01 ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}${x}/>`;
export const inkW = (k) => Math.max(3.2, Math.min(9, .0205 * k));

// a tube: centre line C + half widths W along it -> { at(s, v), poly(), L, dir(s) }.  s 0..1 along, v -1 (left of the way it runs) .. 1
export function tube(C, W, o = {}) {
  const Q = dense(C, false, o.m ?? 8), S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + dist(Q[i], Q[i - 1])); const L = S[S.length - 1] || 1;
  const loc = (s) => { const q = clamp(s) * L; let i = 0; while (i < S.length - 2 && S[i + 1] < q) i++; const u = (q - S[i]) / ((S[i + 1] - S[i]) || 1); return [i, u]; };
  const dirAt = (s) => { const e = .035, a = pt(clamp(s - e)), b = pt(clamp(s + e)), l = dist(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const pt = (s) => { const [i, u] = loc(s), a = Q[i], b = Q[Math.min(Q.length - 1, i + 1)], x = s < 0 ? s * L : s > 1 ? (s - 1) * L : 0, p = l2(a, b, u); if (!x) return p; const l = dist(a, b) || 1; return [p[0] + (b[0] - a[0]) / l * x, p[1] + (b[1] - a[1]) / l * x]; };
  const wd = (s) => { const n = W.length - 1, q = clamp(s) * n, i = Math.min(n - 1, Math.floor(q)), u = q - i, a = W[Math.max(0, i - 1)], b = W[i], c = W[i + 1], d = W[Math.min(n, i + 2)]; return Math.max(.1, b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))); };
  const at = (s, v) => { const p = pt(s), d = dirAt(s), w = wd(s) * v; return [p[0] + d[1] * w, p[1] - d[0] * w]; };
  const line = (s0, v0, s1, v1, m = 5, bow = 0) => Array.from({ length: m }, (_, i) => { const u = i / (m - 1); return at(lerp(s0, s1, u), lerp(v0, v1, u) + bow * Math.sin(u * Math.PI)); });
  return { at, line, L, dir: dirAt, wd, poly: (s0 = 0, s1 = 1, m = 12) => { const A = [], B = []; for (let i = 0; i <= m; i++) { const s = lerp(s0, s1, i / m); A.push(at(s, -1)); B.push(at(s, 1)); } return [...A, ...B.reverse()]; } };
}
// rim light: thin slivers inside the outline where it faces dir
export function rimOf(Q, dir, w, thr = .15) {   // Q = dense closed polygon
  let ar = 0; const N = Q.length; for (let i = 0; i < N; i++) { const a = Q[i], b = Q[(i + 1) % N]; ar += a[0] * b[1] - b[0] * a[1]; } const sg = ar > 0 ? 1 : -1, l = Math.hypot(dir[0], dir[1]) || 1, V = [];
  for (let i = 0; i < N; i++) { const a = Q[(i + N - 1) % N], b = Q[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, nx = dy / q * sg, ny = -dx / q * sg; V.push([Math.max(0, ((nx * dir[0] + ny * dir[1]) / l - thr) / (1 - thr)) ** .8 * Math.max(0, 1.25 * Math.abs(Math.sin(i * .21 + 1.3) * Math.cos(i * .083 + .4)) - .22), nx, ny]); }
  let st = V.findIndex((v) => v[0] === 0); if (st < 0) st = 0; let d = "", run = [];
  const flush = () => { if (run.length > 2) { const A = run.map((i) => Q[i]), B = run.map((i, j) => { const t = Math.min(1, j / 2, (run.length - 1 - j) / 2); return [Q[i][0] - V[i][1] * w * V[i][0] * t, Q[i][1] - V[i][2] * w * V[i][0] * t]; }); d += poly([...A, ...B.reverse()]); } run = []; };
  for (let j = 0; j <= N; j++) { const i = (st + j) % N; if (V[i][0] > 0 && j < N) run.push(i); else flush(); } return d;
}
// THE painted form: flat tone + hard shadow + folds + lights + rim + ink; the outline is written once
export function form(P, o) {
  const id = uid("f"), d = o.d ?? path(P, true, o.ten ?? 1), w = o.w ?? 6, u = `href="#${id}"`, cut = o.cut ? `<clipPath id="${id}k"><path d="M-3000-3000H5000V6000H-3000Z${o.cut}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id}k)">` : ""; let s = `${cut}<defs><path id="${id}" d="${d}"/><clipPath id="${id}c"><use ${u}${o.hole ? ` clip-rule="evenodd"` : ""}/></clipPath></defs><use ${u} fill="${o.fill}"${o.hole ? ` fill-rule="evenodd"` : ""}/><g clip-path="url(#${id}c)">`;
  if (o.pat) s += `<use ${u} fill="url(#${o.pat})"/>`;
  for (const [dd, c, op] of o.in ?? []) s += fillD(dd, c, op ?? 1);
  if (o.rim) { const thin = w <= 3.5, Q = o.Q ?? dense(P, true, thin ? 2 : 4, o.ten ?? 1); s += fillD(rimOf(Q, o.rim, o.rimW ?? w * 1.6, o.thr ?? .2), thin ? mix(M.rimC, M.rimL, .4) : M.rimC, .9) + (thin ? "" : fillD(rimOf(Q, o.rim, (o.rimW ?? w * 1.6) * .42, (o.thr ?? .2) + .12), M.rimL, .95)); }
  s += (o.extra ?? "") + "</g>";
  if (o.ink !== 0) { const c = o.inkC ?? E.ink; s += `<use ${u} fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round"/><use ${u} fill="none" stroke="${c}" stroke-width="${f1(w * 1.4)}" stroke-dasharray="${f1(w * 9)} ${f1(w * 15)} ${f1(w * 17)} ${f1(w * 11)} ${f1(w * 6)} ${f1(w * 21)}" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/>`; }
  return s + (cut ? "</g>" : "");
}
// the silk's own weave: one <pattern> per call of witch() / witchHead(); returns { id, defs }
export function silkPat(k, seed = 1) {
  const id = uid("w"), q = Math.max(16, .15 * k), a = (x) => f1(x * q), dk = M.silkD, li = M.silkL;
  const defs = `<defs><pattern id="${id}" width="${a(1)}" height="${a(1)}" patternUnits="userSpaceOnUse" patternTransform="rotate(${f1(-14 + 8 * h2(seed, 3))})"><path d="M0 ${a(.12)}H${a(.42)}M${a(.55)} ${a(.31)}H${a(.98)}M${a(.1)} ${a(.52)}H${a(.6)}M${a(.7)} ${a(.7)}H${a(1)}M0 ${a(.9)}H${a(.36)}" stroke="${dk}" stroke-width="${a(.035)}" opacity=".34"/><path d="M${a(.6)} ${a(.1)}H${a(.9)}M${a(.08)} ${a(.33)}H${a(.3)}M${a(.35)} ${a(.72)}H${a(.6)}" stroke="${li}" stroke-width="${a(.03)}" opacity=".3"/><path d="M${a(.8)} ${a(.44)}l${a(.05)} ${a(.07)}l${a(-.05)} ${a(.07)}l${a(-.05)} ${a(-.07)}Z" fill="${M.bord}" opacity=".45"/></pattern></defs>`;
  return { id, defs };
}
// woven gold border between two edges A and B (same direction, inner edge B): zigzag, dots, lights
export function border(A, B, k, o = {}) {
  const a = dense(A, false, 6), b = dense(B, false, 6), n = Math.min(a.length, b.length) - 1, len = a.slice(1).reduce((s, p, i) => s + dist(p, a[i]), 0), wd = dist(a[n >> 1], b[n >> 1]) || 1, w = o.w ?? inkW(k);
  const at = (s, v) => { const q = clamp(s) * n, i = Math.min(n - 1, Math.floor(q)), u = q - i; return l2(l2(a[i], a[i + 1], u), l2(b[i], b[i + 1], u), v); };
  const N = clamp(Math.round(len / (wd * .62)), 3, o.max ?? 44), Z = [], T1 = [], T2 = [], DD = [], LL = [];
  for (let i = 0; i <= N * 2; i++) Z.push(at(i / (N * 2), i % 2 ? .68 : .34)); let dots = "", glint = "";
  for (let i = 0; i < N; i++) { const p = at((i + .5) / N, .36), q = at((i + 1) / N, .66), r = wd * .085; if (N < 24 || i % 2) dots += `M${f1(p[0] - r)} ${f1(p[1])}L${f1(p[0])} ${f1(p[1] - r)}L${f1(p[0] + r)} ${f1(p[1])}L${f1(p[0])} ${f1(p[1] + r)}ZM${f1(q[0] - r)} ${f1(q[1])}L${f1(q[0])} ${f1(q[1] - r)}L${f1(q[0] + r)} ${f1(q[1])}L${f1(q[0])} ${f1(q[1] + r)}Z`; if (h2(o.seed ?? 1, i) > .45) { const g0 = at((i + .12) / N, .1), g1 = at((i + .8) / N, .1); glint += `M${f1(g0[0])} ${f1(g0[1])}L${f1(g1[0])} ${f1(g1[1])}`; } }
  for (let i = 0; i <= n; i++) { T1.push(at(i / n, .2)); T2.push(at(i / n, .82)); }
  const P = [...A.map((p) => [p[0], p[1], p[2]]), ...[...B].reverse().map((p) => [p[0], p[1], p[2]])]; P[0][2] = P[A.length - 1][2] = P[A.length][2] = P[P.length - 1][2] = 1;
  const small = wd < 16.5;
  return fillD(path(P), o.shade ? mix(M.bord, M.bordD, o.shade) : M.bord) + (small ? strokeD(poly(Z, false), M.bordD, wd * .14) : strokeD(poly(T1, false) + poly(T2, false), M.bordD, wd * .06) + strokeD(poly(Z, false), M.bordD, wd * .1) + fillD(dots, M.bordD) + strokeD(glint, M.bordL, wd * .085)) + strokeD(path(A, false) + path(B, false), E.ink, w * .55);
}
// water: a string that hangs from (x, y), swells at its end and lets a drop go now and then
export function drip(x, y, L, w, t = 0, seed = 1) {
  const T = 1.5 + 1.7 * h2(seed, 1), u = (((t / T + h2(seed, 2)) % 1) + 1) % 1, g = .55 + .45 * sm(0, .8, u) * (1 - sm(.86, .93, u)), l = L * g, r = w * (.75 + .5 * g);
  let d = path([[x - w * .42, y - w], [x - w * .24, y + l * .16], [x - w * .2, y + l * .6], [x - r * .72, y + l * .9], [x, y + l + r * .7], [x + r * .72, y + l * .9], [x + w * .2, y + l * .6], [x + w * .24, y + l * .16], [x + w * .42, y - w]]);
  if (u > .86) { const q = (u - .86) * T, yy = y + L + 900 * q * q * (L / 60); if (q < .6) d += `M${f1(x)} ${f1(yy - r * 2.2)}Q${f1(x + r)} ${f1(yy - r * .4)} ${f1(x + r * .7)} ${f1(yy + r * .4)}Q${f1(x)} ${f1(yy + r * 1.3)} ${f1(x - r * .7)} ${f1(yy + r * .4)}Q${f1(x - r)} ${f1(yy - r * .4)} ${f1(x)} ${f1(yy - r * 2.2)}Z`; }
  return d;
}
export const water = (d, k, o = {}) => d ? `<path d="${d}" fill="${mix(M.drip, M.dripL, .45)}" stroke="${o.stroke ?? mix(M.rimC, E.ink, .62)}" stroke-width="${f1(Math.max(.9, .0045 * k))}" opacity="${o.op ?? .92}"/>` : "";
// a wet run on cloth or skin: an outlined tongue of water that slid down and stopped. from p, length L, screen down
export function run(p, L, w, seed = 1) { const j = jit(seed, 1, w), j2 = jit(seed, 2, w * 1.2), Q = [[p[0], p[1]], [p[0] + j, p[1] + L * .3], [p[0] + j2, p[1] + L * .62], [p[0] + j2 * .8, p[1] + L * .86]], B = tl(Q, w * .75, w * .3, w * .9), c = [p[0] + j2 * .8, p[1] + L * .9]; return B + path([[c[0] - w * .55, c[1] - w], [c[0] - w * .6, c[1] + w * .3], [c[0], c[1] + w], [c[0] + w * .6, c[1] + w * .3], [c[0] + w * .55, c[1] - w]]) + (h2(seed, 6) > .5 ? tl([[p[0] + w * 1.6, p[1] + L * .08], [p[0] + w * 1.8 + j, p[1] + L * .3], [p[0] + w * 1.5 + j, p[1] + L * .5]], w * .5) : ""); }
// a rope of wet hair: root, length L down by real gravity. sway [dx, dy] = how far the tip lags. -> { d, hi }
export function rope(p, L, w, o = {}) {
  const s = o.seed ?? 1, N = o.n ?? 7, P = [], t = o.t ?? 0, sw = o.sway ?? [0, 0], out = o.out ?? 0;
  for (let i = 0; i <= N; i++) { const u = i / N, wv = Math.sin(u * (5 + 3 * h2(s, 1)) + h2(s, 2) * 6.28) * L * .035 * u ** .5 + Math.sin(t * .8 + h2(s, 3) * 6.28 + u * 2) * L * .006 * u; P.push([p[0] + wv + out * L * Math.sin(u * 1.4) * .6 + sw[0] * u * u, p[1] + L * u + sw[1] * u * u]); }
  const A = [], B = []; for (let i = 0; i <= N; i++) { const u = i / N, a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], l = dist(a, b) || 1, ww = w * (u < .12 ? .7 + 2.5 * u : 1 - .8 * ((u - .12) / .88) ** 1.5) * (1 + .22 * Math.sin(u * 11 + s)) / 2; A.push([P[i][0] - (b[1] - a[1]) / l * ww, P[i][1] + (b[0] - a[0]) / l * ww]); B.push([P[i][0] + (b[1] - a[1]) / l * ww, P[i][1] - (b[0] - a[0]) / l * ww]); }
  A[N] = P[N]; B.pop(); const q = N >> 1, fork = P[N - 2], hi = P.slice(1, q + 3).map((v, i) => [v[0] - w * .16 + jit(s, i, w * .05), v[1]]);
  return { d: path([...A, ...B.reverse()]) + tl([fork, [fork[0] + jit(s, 5, w * .6), fork[1] + L * .13], [fork[0] + jit(s, 5, w * .9), fork[1] + L * .26]], w * .32, w * .3), hi: tl(hi, w * .17), hi2: tl(P.slice(1, N).map((v, i) => [v[0] + w * (h2(s, 9) - .5) * .5 + jit(s, i, w * .04), v[1]]), w * .07) + tl(P.slice(2, N - 1).map((v, i) => [v[0] - w * .22 + jit(s, i + 5, w * .05), v[1] + w * .3]), w * .05), tip: P[N] };
}

// ================================================================ THE SKULL SURFACE.  s = level on the face at rest (crown -.5, chin .5), x = from the middle line, both hh
const LV = [-.5, -.42, -.32, -.22, -.12, -.02, .08, .18, .28, .38, .46, .5];
const WS = [.02, .2, .295, .33, .325, .33, .355, .3, .235, .2, .155, .075], WK = [.02, .2, .295, .325, .335, .338, .335, .315, .272, .2, .118, .05];
const NS = [.02, .21, .305, .336, .312, .32, .358, .285, .23, .212, .175, .095], NK = [.02, .2, .295, .322, .33, .333, .336, .326, .298, .232, .136, .05];   // the drawn face (WS / WK only carry the `at` points)
const FS = [.1, .27, .345, .375, .4, .355, .35, .37, .375, .365, .375, .3], FK = [.1, .27, .345, .37, .385, .362, .372, .385, .4, .378, .385, .32];
const tab = (T, s) => { if (s <= LV[0]) return T[0]; let i = 0; while (i < LV.length - 2 && s > LV[i + 1]) i++; const u = clamp((s - LV[i]) / (LV[i + 1] - LV[i])), a = T[Math.max(0, i - 1)], b = T[i], c = T[i + 1], d = T[Math.min(T.length - 1, i + 2)]; return b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); };
const NOSE = (s) => s < -.1 || s > .175 ? 0 : s < .11 ? .125 * sm(-.12, .115, s) ** 1.25 : .125 * (1 - sm(.11, .172, s));

const DEF = { x: 540, y: 960, k: 300, yaw: 35, pitch: 0, roll: 0, kind: 0, suck: 0, mouth: 1, talk: 0, round: 0, smile: .6, slip: 0, hood: 0, dark: .55, light: 1, holes: null, drip: 1, t: 0, seed: 1, veil: 0, veilSide: -1, fall: null, hair: 1, trail: [0, 0], tired: 0, lod: null, rim: [-.35, -1], log: true };
export function witchHead(o = {}) {
  const v = { ...DEF, ...Object.fromEntries(Object.entries(o).filter(([, q]) => q !== undefined)) }, { x: X0, y: Y0, k, t, seed } = v, pn = { on: 1, size: 1, look: [0, 0], ...(v.points ?? {}) }, small = v.lod ?? k < 190, w = inkW(k);
  const yaw = ((v.yaw + 540) % 360) - 180, fs = yaw < 0 ? -1 : 1, cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(v.pitch * D), sp = Math.sin(v.pitch * D), cr = Math.cos(v.roll * D), sr = Math.sin(v.roll * D), behind = Math.abs(yaw) > 112;
  const T = (p) => [X0 + (p[0] * cr - p[1] * sr) * k, Y0 + (p[0] * sr + p[1] * cr) * k], P3 = (x, y, z) => { const y2 = y * cp + z * sp, z2 = z * cp - y * sp; return [x * cy + z2 * sy, y2, z2 * cy - x * sy]; };   // hh -> screen
  const kd = v.slip > 0 ? 0 : clamp(v.kind), mo = clamp(v.mouth, 0, 1.3) * (v.slip > 0 ? sm(.02, .5, v.slip) : 1), talk = clamp(v.talk, 0, 1.2);
  // how far the pulled cloth has come: everything below `front` is her mother's face, everything above still the skull
  const front = kd < .45 ? lerp(.64, .115, kd / .45) : lerp(.115, -.62, (kd - .45) / .55), q = (s) => kd <= 0 ? 0 : kd >= 1 ? 1 : sm(front - .1, front + .06, s);
  const make = (Q, old = false) => {   // Q(s) 0 skull .. 1 kind
    const WA = old ? WS : NS, WB = old ? WK : NK, drop = lerp((old ? .165 : .24) * mo, .055 * talk, Q(.42)), J = (s) => s < .15 ? s : .15 + (s - .15) * (.35 + drop + (old ? 0 : .05 * clamp(v.tired))) / .35, W = (s) => { const kk = Q(s); return (old ? 1 : 1 - clamp(v.tired) * (.09 + .1 * sm(.1, .34, s))) * lerp(tab(WA, s) * (1 - (old ? .06 : .1) * mo * sm(.2, .4, s)), tab(WB, s), kk); }, Fz = (s) => lerp(tab(FS, s), tab(FK, s), Q(s));
    const z0 = (x, s) => { const ww = Math.max(.02, W(s)), u = Math.min(1, Math.abs(x) / ww), ns = lerp(.32, 1, Q(s)) * NOSE(s); const zb = -.03 + .25 * sm(.2, .52, s); return zb + (Fz(s) - zb) * (1 - u ** 2.3) ** .55 + ns * Math.exp(-((x / .052) ** 2)); };
    const hz = new Map(), horizon = (s) => { const key = Math.round(s * 80); if (hz.has(key)) return hz.get(key); const ww = W(s); let best = [-9, 0, 0], worst = [9, 0, 0]; for (let i = 0; i <= 28; i++) { const x = lerp(-ww, ww, i / 28), p = P3(x, J(s), z0(x, s)); if (p[0] > best[0]) best = [p[0], p[1], x]; if (p[0] < worst[0]) worst = [p[0], p[1], x]; } const r = { r: best, l: worst }; hz.set(key, r); return r; };
    const at = (x, s, dz = 0) => { const h = horizon(s), ww = W(s); let xx = clamp(x, -ww, ww); if (sy > 0) xx = Math.min(xx, h.r[2]); else xx = Math.max(xx, h.l[2]); return T(P3(xx + (x - xx) * .15, J(s), z0(xx, s) + dz)); };
    const seen = (x, s) => { const h = horizon(s); return sy > 0 ? sm(.0, .06, h.r[2] - x) : sm(.0, .06, x - h.l[2]); };
    const outline = (s0 = -.5, s1 = .5, n = 18, grow = 0) => { const R = [], L = []; for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n), h = horizon(s); R.push(T([h.r[0] + grow, h.r[1]])); L.push(T([h.l[0] - grow, h.l[1]])); } return [...R, ...L.reverse()]; };
    return { at, seen, outline, horizon, J, W, L: (a) => a.map(([x, s, dz]) => at(x, s, dz ?? 0)) };
  };
  const S = make(q), SA = make(q, true);   // the surface as it is now; SA = the one every `at` point was promised on
  const K = (n) => n * k;
  const line = (A, a, wm, w0, w1) => tl(dense(A.L(a), false, a.length > 3 ? 2 : 3), K(wm), K(w0 ?? 0), K(w1 ?? 0));
  const ring = (A, cx, cs, rx, ry, sd, j = .08, n = 14, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + a0, r = 1 + jit(sd, i, j); return A.at(cx + Math.cos(a) * rx * r, cs + Math.sin(a) * ry * r); });
  const lit = v.light >= 0 ? 1 : -1, dk = clamp(v.dark), td = clamp(v.tired), gr = (a, b, u) => mix(a, b, u * td), C = { base: gr(M.clo, M.wskin, .5), s: gr(M.cloS, M.wskinS, .5), ss: gr(M.cloSS, M.wskinS, .22), l: gr(M.cloL, M.wskinL, .42), so: M.sock }, bn = kd > 0 ? 0 : clamp(v.bone ?? 0); if (bn) { C.base = mix(C.base, M.cloL, .55 * bn); C.s = mix(C.s, M.clo, .5 * bn); C.l = mix(C.l, M.bordL, .35 * bn); }   // bone 0..1: the skull's planes one tone lighter, for small and far (1, 2, 6). tired (27): grey-gold, long, hollow

  // ---------- the skull under wet cloth: it sticks to brow, cheekbone and jaw, sags between them and is drawn into one long black mouth
  const SKH = [[-.165, -.055], [.165, -.05]], KH = [[-.215, -.185], [.118, .172]], slide = sm(.5, .93, kd), hsz = lerp(1, .7, slide);
  const holeAt = (i) => [lerp(SKH[i][0], KH[i][0], slide), lerp(SKH[i][1], KH[i][1], slide)];
  // the weave shows only where the light grazes
  const weave = (A, n0, x0, x1, s0, s1, sd) => { const n = (kd > 0 && kd < 1) || v.slip > 0 ? n0 * .35 : n0; let a = "", b = ""; for (let i = 0; i < n; i++) { const x = lerp(x0, x1, h2(sd, i)), l = lerp(s0, s1, h2(sd + 1, i)), q2 = .009 + .016 * h2(sd + 2, i); if (A.seen(x, l) < .6) continue; const vert = i % 3 === 0, p = A.at(x - (vert ? 0 : q2), l - (vert ? q2 : 0)), r = A.at(x + (vert ? 0 : q2), l + (vert ? q2 : .002)); const st = `M${f1(p[0])} ${f1(p[1])}L${f1(r[0])} ${f1(r[1])}`; if (i % 2) a += st; else b += st; } return strokeD(a, C.s, K(.0045), .7) + strokeD(b, C.l, K(.0045), .75); };
  function skull(A) {
    const su = clamp(v.suck), li = lit, deep = mix(C.ss, E.ink, .5); let s = "", D1 = "", D2 = "", LT = "", LK = "";
    // ---- half of the face is shadow: the hard edge runs brow, nose, cheekbone, jaw
    const half = (e, x) => path(A.L([[e - li * .03, -.54], [e + li * .02, -.38], [e - li * .015, -.27], [e + li * .035, -.2], [e - li * .01, -.1], [e + li * .012, .02], [e + li * .03, .1], [e - li * .03, .17], [e - li * .02, .28], [e + li * .03, .4], [e, .54]]).concat(A.L([[-li * .2, .58], [-li * x, .3], [-li * x, 0], [-li * x, -.3], [-li * .3, -.58]])));
    s += fillD(half(-li * .04, .5), C.s) + fillD(half(-li * .1, .5), C.ss, (.35 + .6 * dk) * (1 - .8 * bn));
    for (const m of [-1, 1]) {
      D1 += path(A.L([[m * .38, .09], [m * .29, .115], [m * .2, .15], [m * .15, .2], [m * .17, .27], [m * .15, .36], [m * .13, .44], [m * .17, .47], [m * .235, .4], [m * .26, .3], [m * .4, .22]]));       // the cheek has fallen in under its bone
      D1 += path(A.L([[m * .36, -.34], [m * .29, -.28], [m * .268, -.2], [m * .285, -.12], [m * .3, -.05], [m * .345, -.03], [m * .42, -.1], [m * .42, -.34]]));                                             // temple
      D2 += path(A.L([[m * .4, .14], [m * .3, .16], [m * .225, .2], [m * .2, .26], [m * .215, .34], [m * .2, .42], [m * .3, .38], [m * .4, .3]]));
      LT += path(A.L([[m * .335, .03], [m * .29, .055], [m * .225, .088], [m * .165, .1], [m * .185, .118], [m * .25, .108], [m * .315, .078]]));                                                            // cheekbone
      LT += path(A.L([[m * .045, -.215], [m * .1, -.236], [m * .18, -.232], [m * .25, -.195], [m * .275, -.15], [m * .235, -.178], [m * .17, -.205], [m * .1, -.206]]));                                     // brow bone
      LK += path(A.L([[m * .205, .4], [m * .18, .45], [m * .12, .49], [m * .06, .502], [m * .1, .482], [m * .16, .44]]));                                                                                   // the jaw through the cloth
    }
    s += fillD(D1, C.ss, .85) + fillD(D2, deep, .8) + fillD(LT, C.l, .75) + fillD(LK, C.l, .8) + fillD(path(A.L([[li * .03, -.37], [li * .1, -.36], [li * .17, -.31], [li * .13, -.275], [li * .06, -.29], [li * .02, -.33]])), C.l, .85);
    if (!small) s += weave(A, k > 330 ? 70 : 30, li * .02, li * .29, -.36, .12, seed + 61);
    if (bn) { let pl = ""; for (const m of [-1, 1]) pl += path(A.L([[m * .35, .02], [m * .27, .05], [m * .16, .09], [m * .13, .125], [m * .18, .16], [m * .26, .145], [m * .33, .11]])) + path(A.L([[m * .24, .36], [m * .19, .37], [m * .165, .43], [m * .1, .475], [m * .1, .51], [m * .18, .48], [m * .23, .42]])); pl += path(A.L([[-.27, -.3], [-.14, -.37], [.03, -.385], [.18, -.36], [.27, -.29], [.17, -.235], [.05, -.21], [-.05, -.21], [-.17, -.235]])) + path(A.L([[-.09, .475], [0, .462], [.09, .475], [.07, .52], [-.07, .52]])); s += fillD(pl, mix(C.base, C.l, .55), .9 * bn); }
    // ---- the sockets: uneven, drooping outward, three steps down into black
    let k1 = "", k2 = "", k3 = "", rg = "", lid = "", bag = "";
    SKH.forEach((_, i) => { const [cx, cs] = holeAt(i), m = i ? 1 : -1, z = hsz * (i ? .93 : 1.08); if (Math.abs(yaw) > 62 && m === fs && slide < .5) return;
      const eye = (rx, ry, sd, dx = 0, dy = 0) => path(Array.from({ length: 14 }, (_, n) => { const a = n / 14 * 6.283, c = Math.cos(a), q = Math.sin(a), out = c * m > 0 ? 1 : 0, r = 1 + jit(sd, n, .05); return A.at(cx + dx + c * rx * z * r * (out ? 1.06 : .95), cs + dy + q * ry * z * r * (q < 0 ? .92 : 1.08) + out * c * m * .028 * z); }));
      k1 += eye(.148, .158, seed + 11 + i, 0, .006); k2 += eye(.124, .134, seed + 21 + i); k3 += eye(.103, .112, seed + 31 + i, -m * .003, i ? -.004 : .006);
      for (let j = 0; j < (small ? 1 : k < 340 ? 4 : 7); j++) { const r = .98 + j * .075, a0 = (j % 2 ? .25 : 3.4) + jit(seed + i, j, .5), a1 = a0 + 1.5 + h2(seed + i, j + 9) * 1.2; rg += tl(Array.from({ length: 7 }, (_, n) => { const a = lerp(a0, a1, n / 6); return A.at(cx + Math.cos(a) * .12 * z * r, cs + Math.sin(a) * .13 * z * r + (Math.cos(a) * m > 0 ? Math.cos(a) * m * .028 * z : 0)); }), K(.0085)); }
      lid += tl(Array.from({ length: 8 }, (_, n) => { const a = lerp(3.35, 6.1, n / 7); return A.at(cx + Math.cos(a) * .127 * z, cs + Math.sin(a) * .128 * z); }), K(.028 * z));
      bag += line(A, [[cx - m * .1 * z, cs + .115 * z], [cx - m * .01, cs + .162 * z], [cx + m * .1 * z, cs + .13 * z]], .018) + (small ? "" : line(A, [[cx - m * .08 * z, cs + .15 * z], [cx + m * .01, cs + .195 * z], [cx + m * .11 * z, cs + .16 * z]], .01)); });
    s += fillD(k1, C.ss, .9) + fillD(k2, deep) + fillD(rg, mix(C.ss, C.s, .4)) + fillD(k3, C.so) + fillD(lid, C.so) + fillD(bag, deep, .9);
    // ---- the nose: only the bone, two slits
    s += fillD(path(A.L([[-li * .012, -.13], [-li * .02, -.02], [-li * .012, .06], [-li * .03, .125], [-li * .07, .125], [-li * .055, .06], [-li * .06, -.04]])), C.ss) + fillD(line(A, [[li * .012, -.11], [li * .014, -.02], [li * .008, .05]], .022), C.l) + fillD(path(A.L([[-.008, .035], [-.045, .075], [-.058, .118], [-.036, .134], [-.013, .105]])) + path(A.L([[.012, .045], [.042, .085], [.05, .118], [.03, .13], [.011, .105]])), C.so);
    // ---- THE MOUTH: one long hollow. the cloth of the whole face runs into it
    const open = Math.max(.07, mo), o1 = Math.min(1, open), hw = (.082 + .05 * o1) * (1 - .14 * su), top = .19 - .012 * o1, bot = .212 + .228 * o1 + .012 * Math.max(0, open - 1), mc = (top + bot) / 2, mh = (bot - top) / 2, lean = .022 * li;
    const RM = (a, r = 1, rr = r) => { const c = Math.cos(a), n = Math.sin(a), wb = 1 + .075 * Math.sin(2 * a + seed) + .05 * Math.sin(3 * a + 1.3) + .025 * Math.sin(7 * a + 2); return A.at(c * hw * r * wb * (1 + .1 * n - .1 * n * n) + lean * n, mc + n * mh * rr * (1 + .02 * Math.sin(5 * a))); };
    const loop = (r, rr, n = 22) => Array.from({ length: n }, (_, i) => RM(i / n * 6.283, r, rr)), ang = (m, a) => m > 0 ? a : Math.PI - a;
    let fd = "", fl = "", fl2 = "", fk = "", inn = "";
    // [start on the bone, on the way, angle on the rim, width, kind]
    const RUN = [[[.325, .06], [.255, .15], -.42, .03, 0], [[.35, .1], [.285, .225], -.06, .034, 0], [[.265, .3], [.215, .335], .36, .026, 0], [[.2, .115], [.155, .155], -.82, .022, 0], [[.085, .115], [.092, .15], -1.18, .02, 0], [[.2, .43], [.16, .43], .86, .022, 0], [[.075, .485], [.06, .465], 1.28, .018, 0],
      [[.3, .085], [.235, .155], -.58, .017, 1], [[.33, .16], [.262, .255], .1, .019, 1], [[.235, .37], [.19, .38], .58, .016, 1], [[.125, .12], [.115, .155], -1.0, .014, 1], [[.14, .475], [.11, .45], 1.08, .013, 1],
      [[.34, .08], [.27, .185], -.26, .011, 2], [[.24, .1], [.19, .16], -.7, .009, 2], [[.31, .24], [.245, .295], .22, .011, 2], [[.23, .4], [.18, .41], .72, .009, 2], [[.045, .14], [.045, .165], -1.4, .008, 2]];
    for (const m of [-1, 1]) RUN.forEach(([a, b, an, wd, kn], i) => { if (small && i % 2 && i > 3) return; const j = jit(seed + m, i, .03), rg2 = ang(m, an + jit(seed + 3 * m, i, .1)), q = dense([A.at(m * (a[0] + j * .4), a[1] + j), A.at(m * b[0], b[1] + j * .8), RM(rg2, 1.14, 1.07), RM(rg2, kn === 1 ? .84 : .94, kn === 1 ? .9 : .97)], false, 3), st = tl(q, K(wd * (.8 + .5 * h2(seed + 7 + m, i)) * (1 + .3 * su)), 0, K(wd * .45)); if (kn === 1) { if (m === li) fl += st; else fl2 += st; } else if (kn) fk += st; else fd += st; });
    s += fillD(path(loop(1.42, 1.17)), C.ss, .8) + fillD(fd, deep, .9) + fillD(path(loop(1.13, 1.07)), deep) + fillD(path(loop(1, 1, 28)), C.so) + fillD(fl, C.l, .85) + fillD(fl2, C.s, .8) + fillD(fk, E.ink, .75);
    if (!small) { for (const [a, r] of [[-2.2, .74], [-.7, .7], [2.6, .66], [.5, .72], [1.9, .78]]) inn += tl(dense([RM(a, 1.04, 1.02), RM(a + .08, .9, .94), RM(a + .3, r, r + .1)], false, 3), K(.012), K(.03)); s += fillD(inn, mix(C.ss, C.so, .35)); }
    s += fillD(tl(dense([.5, .9, 1.35, 1.8, 2.3].map((a) => RM(a, 1.1, 1.05)), false, 2), K(.02)), C.l);
    // three to five thin threads that did not tear, one that did
    if (open > .3) { let th = "", tk = ""; const q = sm(.3, .7, open), TH = [[-2.02, 2.3, .0075, -.02], [-1.66, 1.2, .0055, .03], [-1.02, 1.02, .0095, -.015], [-.5, .42, .005, .02], [-2.55, 2.86, .0045, .012]];
      TH.slice(0, small ? 3 : 5).forEach(([a, b, wd, bow], i) => { const p0 = RM(a, 1.05, 1.03), p1 = RM(b, 1.05, 1.03), P = [0, .08, .2, .5, .8, .92, 1].map((u) => [lerp(p0[0], p1[0], u) + K(bow + .012 * Math.sin(t * .9 + i * 2)) * Math.sin(u * 3.14), lerp(p0[1], p1[1], u)]), w2 = K(wd) * lerp(1.3, 1, q), A1 = P.map((p, n) => { const e = Math.abs(n - 3) / 3; return w2 * (.5 + 1.9 * e ** 3); }); const poly2 = (g) => path([...P.map((p, n) => [p[0] - A1[n] - g, p[1]]), ...P.map((p, n) => [p[0] + A1[n] + g, p[1]]).reverse()]); tk += poly2(K(.004)); th += poly2(0); });
      const e0 = RM(-1.35, 1.03), e1 = [e0[0] + K(.008), e0[1] + K(.17 * o1)]; if (!small) th += tl([e0, [e0[0] - K(.008), lerp(e0[1], e1[1], .5)], e1], K(.011), K(.014));
      s += fillD(tk, C.so) + fillD(th, mix(C.base, C.l, .25)); }
    // ---- sagging folds between the bones, brow and chin
    let lf = "", lt = ""; const F = (a, wm) => { lf += line(A, a, wm); }, FL = (a, wm) => { lt += line(A, a, wm); };
    F([[-.25, -.31], [-.12, -.262], [.02, -.255], [.15, -.275], [.26, -.31]], .017); F([[-.04, -.25], [-.03, -.19], [-.045, -.14]], .017); F([[.045, -.25], [.032, -.19], [.045, -.14]], .013); FL([[-.2, -.285], [-.06, -.242], [.08, -.24], [.2, -.272]], .013);
    if (!small) { F([[-.2, -.37], [-.08, -.325], [.05, -.325], [.18, -.36]], .011); F([[.09, -.42], [.075, -.36], [.1, -.29]], .012); F([[-.12, -.43], [-.14, -.36], [-.11, -.3]], .012); for (const m of [-1, 1]) { F([[m * .31, -.14], [m * .325, -.04], [m * .35, .05]], .014); F([[m * .3, -.26], [m * .245, -.235], [m * .2, -.25]], .011); } }
    return s + fillD(lf, deep, .9) + fillD(lt, C.l, .85);
  }
  // ---------- the lovely one: Mom's own face (nb-heads MOM: wide cheeks, small chin, long shut lids, high brows, small mouth) pressed out of the same wet cloth
  function mother(A) {
    let s = ""; const sml = clamp(v.smile), li = lit, soft = mix(C.base, C.l, .3), shd = mix(C.base, C.s, .75), mid = mix(C.base, C.s, .38), lipc = mix(M.wlip, C.s, .2 + .5 * td), dkl = mix(C.ss, E.ink, .62), DY = .044;
    s += fillD(path(A.outline(-.5, .5, 14, .02)), soft);
    // the turned-away side: two soft-cut steps round brow, cheek and chin
    const side = (e, q) => path(A.L([[e, -.52], [e - li * .02, -.34], [e - li * .075, -.2], [e - li * .035, -.1], [e - li * .06, .0], [e - li * .09, .1], [e - li * .07, .2], [e - li * .01, .3], [e + li * .035, .4], [e + li * .06, .53]]).concat(A.L([[-li * .2, .58], [-li * q, .25], [-li * q, -.2], [-li * .35, -.55]])));
    s += fillD(side(-li * .115, .5), mid) + fillD(side(-li * .205, .5), shd, .55 + .45 * dk);
    let lids = "", lt = "", ik = "", fo = "", bw2 = "";
    for (const m of [-1, 1]) {
      lids += path(A.L([[m * .066, .012], [m * .085, -.022], [m * .13, -.05], [m * .19, -.055], [m * .25, -.03], [m * .29, .004], [m * .225, .044], [m * .165, .056], [m * .105, .044]]));
      lt += path(A.L([[m * .11, .006], [m * .15, -.022], [m * .2, -.022], [m * .235, .002], [m * .19, .022], [m * .145, .024]])) + path(A.L([[m * .15, .135], [m * .21, .108], [m * .275, .115], [m * .285, .16], [m * .23, .195], [m * .17, .185]]));
      ik += line(A, [[m * .066, .022], [m * .104, .045], [m * .165, .057], [m * .225, .043], [m * .272, .012], [m * .302, -.012]], .029, .006, .002);                                             // the lashes: Mom's
      ik += [[.2, .05, .218, .078], [.238, .036, .262, .062], [.268, .016, .296, .036]].map(([a, b, c, d]) => tl([A.at(m * a, b), A.at(m * (a + c) / 2, (b + d) / 2 + .002), A.at(m * c, d)], K(.008), K(.011))).join("");
      fo += line(A, [[m * .08, -.014], [m * .125, -.047], [m * .19, -.055], [m * .262, -.026]], .012) + line(A, [[m * .1, .083], [m * .16, .1], [m * .22, .086]], .009) + line(A, [[m * .075, .235], [m * .118, .27], [m * .14, .318 - .01 * sml]], .006 + .007 * sml);
      bw2 += line(A, [[m * .068, -.1], [m * .11, -.13], [m * .165, -.145], [m * .225, -.13], [m * .282, -.088]], .028, .012);
    }
    s += fillD(lids, mix(shd, M.wlip, .22)) + fillD(lt, C.l, .55) + fillD(bw2, mix(C.ss, E.ink, .3), .92) + fillD(line(A, [[li * .08, -.152], [li * .15, -.172], [li * .22, -.158]], .012), C.l, .8);
    if (td > 0) { let h1 = "", h3 = "", h4 = ""; for (const m of [-1, 1]) { h1 += path(A.L([[m * .33, .1], [m * .25, .15], [m * .17, .21], [m * .15, .3], [m * .17, .39], [m * .24, .36], [m * .34, .24]])); h3 += line(A, [[m * .07, .195], [m * .112, .245], [m * .128, .31], [m * .118, .37]], .017, .004) + line(A, [[m * .06, .11], [m * .13, .14], [m * .2, .125]], .012) + line(A, [[m * .1, .335], [m * .122, .375], [m * .115, .42]], .012); h4 += line(A, [[m * .29, .09], [m * .22, .13], [m * .15, .155]], .022) + line(A, [[m * .085, .235], [m * .1, .28], [m * .1, .33]], .009); } s += fillD(h1, shd, .8 * td) + fillD(h4, C.l, .75 * td) + fillD(h3, mix(C.ss, C.s, .25), .9 * td); }
    // nose, light on its ridge
    s += fillD(path(A.L([[-li * .018, -.09], [-li * .014, .02], [-li * .012, .12], [-li * .01, .185], [-li * .04, .205], [-li * .068, .19], [-li * .052, .13], [-li * .04, .04], [-li * .06, -.05]])), shd) + fillD(line(A, [[li * .008, -.05], [li * .01, .06], [li * .006, .16]], .022), C.l, .9) + fillD(path(A.L([[-.014, .176], [.014, .17], [.022, .188], [0, .198], [-.02, .192]])), C.l, .7);
    ik += line(A, [[-li * .03, .06], [-li * .026, .13], [-li * .056, .185], [-li * .046, .212], [-li * .015, .206]], .012, .002) + line(A, [[li * .058, .18], [li * .062, .2], [li * .045, .212]], .008) + line(A, [[li * .016, .208], [li * .032, .2], [li * .044, .208]], .009);
    // mouth: small, soft, a smile in the corners
    const rd = clamp(v.round), cw = lerp(.094 + .02 * sml, .062, rd) * (1 - .12 * talk * (1 - sml)), cyy = .262 + DY - .022 * sml * (1 - rd), op = talk, u0 = .262 + DY - .006 * op, lw = .27 + DY + (.062 + .018 * rd) * op;
    const up = [[-cw, cyy], [-cw * .55, .25 + DY], [-.022, .24 + DY], [0, .246 + DY], [.022, .24 + DY], [cw * .55, .25 + DY], [cw, cyy]], md = [[cw * .55, u0 + .004], [0, u0 + .007], [-cw * .55, u0 + .004]], lowI = [[cw * .55, lerp(u0 + .006, lw - .008, clamp(op * 3))], [0, lw], [-cw * .55, lerp(u0 + .006, lw - .008, clamp(op * 3))]], low = [[-cw * .6, lw + .018], [0, lw + .034], [cw * .6, lw + .018]];
    s += fillD(path(A.L([...up, ...[...low].reverse()])), lipc) + fillD(path(A.L([[-cw, cyy], [-cw * .5, .251 + DY], [0, .248 + DY], [cw * .5, .251 + DY], [cw, cyy], ...md])), mix(lipc, C.ss, .45)) + (op > .02 ? fillD(path(A.L([[-cw * .93, cyy + .001], ...[...md].reverse(), [cw * .93, cyy + .001], ...lowI])), C.so) : "") + fillD(line(A, [[-cw * .35, lw + .017], [0, lw + .022], [cw * .3, lw + .016]], .01), C.l, .85);
    ik += op > .02 ? line(A, [[-cw, cyy], ...[...md].reverse(), [cw, cyy]], .012) + line(A, [[-cw, cyy], ...[...lowI].reverse(), [cw, cyy]], .009) : line(A, [[-cw - .014, cyy - .012 * sml], [-cw * .6, u0 + .003], [0, u0 + .007], [cw * .6, u0 + .003], [cw + .014, cyy - .012 * sml]], .015, .007, .007);
    s += fillD(path(A.L([[-.055, lw + .052], [0, lw + .046], [.055, lw + .052], [.03, lw + .07], [-.03, lw + .07]])), shd) + fillD(path(A.L([[li * -.02, .44], [li * .03, .428], [li * .075, .436], [li * .05, .458], [li * .01, .462]])), C.l, .6);
    // it is cloth: long wet folds come from the veil and follow brow, cheek and jaw; nothing crosses eyes or mouth
    let wf = "", wl = ""; const Q2 = (a, w1, w2) => { wf += line(A, a, w1, .006); wl += line(A, a.map(([x, l]) => [x * .955, l + .012]), w2); };
    for (const m of [-1, 1]) { Q2([[m * .33, -.2], [m * .318, -.04], [m * .312, .12], [m * .27, .27], [m * .19, .385]], .017, .01); if (!small) { Q2([[m * .3, -.34], [m * .24, -.26], [m * .15, -.215], [m * .06, -.225]], .013, .009); Q2([[m * .34, .16], [m * .3, .25], [m * .23, .345], [m * .13, .425]], .012, .008); Q2([[m * .2, .475], [m * .14, .44], [m * .07, .435]], .01, .007); wf += line(A, [[m * .12, -.42], [m * .1, -.33], [m * .115, -.26]], .012) + line(A, [[m * .34, .03], [m * .312, .055], [m * .285, .06]], .012); } }
    s += fillD(wf, mix(C.s, C.ss, .35), .9) + fillD(wl, C.l, .75) + fillD(fo, mix(C.ss, C.s, .25)) + fillD(ik, dkl);
    if (!small) s += weave(A, k > 330 ? 90 : 40, -.3, .3, -.37, .46, seed + 61);
    // her nose stud, a little bead under the cloth
    if (!small && A.seen(-fs * .062, .19) > .3) { const p = A.at(-fs * .062, .188); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(K(.013))}" fill="${C.l}" stroke="${dkl}" stroke-width="${f1(K(.006))}"/>`; }
    // the two black holes that belong to the skull: torn into the lovely cloth at the wrong places
    if ((v.holes ?? (v.hood > .6 ? 0 : 1)) > 0) KH.forEach(([a, b], i) => { const hp = kd < 1 && v.slip <= 0 ? holeAt(i) : [a, b], z = i ? .92 : 1; if (A.seen(hp[0], hp[1]) < .3) return;
      const torn = (r, sd, jg) => path(Array.from({ length: 18 }, (_, n) => { const a2 = n / 18 * 6.283, q = r * z * (1 + (n % 2 ? jg : -jg) * (.4 + h2(sd, n))); const p = A.at(hp[0] + Math.cos(a2) * q, hp[1] + Math.sin(a2) * q * 1.04); return n % 2 ? [p[0], p[1], 1] : p; }));
      s += fillD(torn(.122, seed + 71 + i, .1), mix(C.s, C.ss, .4)) + fillD(torn(.104, seed + 72 + i, .13), dkl) + fillD(torn(.084, seed + 73 + i, .08), C.so);
      let rr = "", th = ""; for (let j = 0; j < (small ? 4 : 9); j++) { const an = j / (small ? 4 : 9) * 6.283 + jit(seed + i, j, .3), r0 = .092, r1 = .15 + .1 * h2(seed + i, j + 20); rr += tl([A.at(hp[0] + Math.cos(an) * r0, hp[1] + Math.sin(an) * r0), A.at(hp[0] + Math.cos(an + .1) * (r0 + r1) / 2, hp[1] + Math.sin(an + .1) * (r0 + r1) / 2), A.at(hp[0] + Math.cos(an) * r1, hp[1] + Math.sin(an) * r1)], K(.012), K(.014)); if (!small && j % 3 === 0) th += tl([A.at(hp[0] + Math.cos(an) * .1, hp[1] + Math.sin(an) * .1), A.at(hp[0] + Math.cos(an + .2) * .075, hp[1] + Math.sin(an + .2) * .075 + .01), A.at(hp[0] + Math.cos(an + .3) * .055, hp[1] + Math.sin(an) * .055 + .03)], K(.007), K(.01)); }
      s += fillD(rr, C.ss) + fillD(th, C.base); });
    return s;
  }

  // ---------- the hood
  const hd = clamp(v.hood), HR0 = [[0, -.385, .43], [.13, -.375, .41], [.245, -.31, .355], [.312, -.19, .28], [.345, -.03, .225], [.35, .14, .19], [.33, .31, .14], [.29, .49, .08]], HR1 = [[0, -.29, .58], [.15, -.285, .56], [.29, -.22, .49], [.39, -.08, .4], [.44, .1, .32], [.455, .28, .26], [.44, .44, .2], [.4, .6, .14]];
  const rimP = HR0.map((p, i) => p.map((c, j) => lerp(c, HR1[i][j], hd) - (j === 2 ? .15 * sm(.75, 1, Math.abs(sy)) * sm(0, 3, i) : 0))), bw = lerp(.085, .095, hd);
  const half = (m, off) => rimP.map(([x, y, z], i) => { const u = i / (rimP.length - 1); return T(P3(m * (x + off * lerp(.15, .95, sm(0, .5, u))), y - off * lerp(1, .05, sm(0, .6, u)), z - off * .45)); });
  const R0 = half(1, 0), L0 = half(-1, 0), R1 = half(1, bw), L1 = half(-1, bw), rimIn = [...L0].reverse().concat(R0.slice(1)), rimOut = [...L1].reverse().concat(R1.slice(1));
  // silhouette of the hood = hull of the head's shell and the rim
  const shell = [], rr = [.468 + .02 * hd, .525 + .02 * hd, .53], cc = [0, -.085 - .01 * hd, -.11];
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, dx = Math.cos(a), dy = Math.sin(a), nx = dx * cy, nz0 = dx * sy, ny = dy * cp, nz = nz0 * cp + dy * sp, l = Math.hypot(nx * rr[0], ny * rr[1], nz * rr[2]) || 1; const p = P3(cc[0] + nx * rr[0] ** 2 / l, cc[1] + (ny - nz0 * sp * 0) * rr[1] ** 2 / l, cc[2] + nz * rr[2] ** 2 / l); if (p[1] < .44) shell.push(T(p)); }
  const HU = hull([...shell, ...rimOut]), hu = resample(HU, 44);
  const pat = v.pat ?? silkPat(k, seed), sharedPat = !!v.pat;
  let back = sharedPat ? "" : pat.defs, fr = "";
  const inside = path(hu, true, 1), dark = mix(M.silkDD, M.whairS, .75), far = fs;
  // THE VEIL is one piece: hood and both falls. every side is a sheet between the woven edge (I) and the outline (O); u 0 crown .. HP rim's end .. 1 hem. it falls by real gravity (screen down)
  const face2 = (P, m) => m === far && !behind ? P.map((p, i) => { const s = [-.4, -.36, -.28, -.17, -.02, .14, .3, .46][i], h = S.horizon(clamp(s, -.5, .5)), q0 = T([(m > 0 ? h.r[0] : h.l[0]) + m * .02, h[m > 0 ? "r" : "l"][1]]), a = rot([p[0] - X0, p[1] - Y0], -v.roll), b = rot([q0[0] - X0, q0[1] - Y0], -v.roll); return i > 2 && b[0] * m > a[0] * m ? q0 : p; }) : P;
  const HP = .52, fall0 = v.fall ?? (v.veil > 0 ? [v.veilSide < 0 ? v.veil : .35, v.veilSide > 0 ? v.veil : .35] : fs > 0 ? [1.05, .62] : [.62, 1.05]);
  const topI = hu.reduce((b, p, i) => { const q = rot([p[0] - X0, p[1] - Y0], -v.roll)[1]; return q < b[0] ? [q, i] : b; }, [1e9, 0])[1], loc = (p) => rot([p[0] - X0, p[1] - Y0], -v.roll);
  const SIDE = [-1, 1].map((m) => {
    let R = m < 0 ? face2(L0, -1) : face2(R0, 1), RO = m < 0 ? L1 : R1; const dirI = loc(hu[(topI + 3) % hu.length])[0] * m > loc(hu[topI])[0] * m ? 1 : -1, walk = [hu[topI]]; for (let i = 1; i < hu.length * .6; i++) { const p = hu[(topI + dirI * i + hu.length * 2) % hu.length]; if ((loc(p)[0] - loc(hu[topI])[0]) * m < -K(.02) && loc(p)[1] > 0) break; walk.push(p); }
    const upW = 1 - sm(.35, .8, -m * sr), wgt = upW * (m === far ? 1 - sm(.55, .85, Math.abs(sy)) : 1), Ln = Math.max(.02, fall0[m < 0 ? 0 : 1] * wgt) * k, g = sm(0, .5, wgt), rs = sm(0, .38, -m * sr), gf = g * (1 - 1.1 * rs), flare = [0, 0, 0, .005, .02, .045, .09, .15]; R = R.map((p, i) => [p[0] + m * K(flare[i] * gf), p[1]]); RO = RO.map((p, i) => [p[0] + m * K(flare[i] * gf), p[1]]); if (behind) R = RO = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => T([m * .004 * i, lerp(-.53, .42, i / 7)])); const e7 = R[7], end = e7[1] + Ln;
    const iX = walk.reduce((b, p, i) => p[0] * m > walk[b][0] * m ? i : b, 0), iN = walk.reduce((b, p, i) => dist(p, e7) < dist(walk[b], e7) ? i : b, 0);
    const wA = walk.slice(0, iX + 1).map((p) => [...p]), minX = e7[0] + m * K(lerp(.22, .13, rs)); { const l = wA[wA.length - 1]; if ((l[0] - minX) * m < 0) wA.push([minX, Math.max(l[1] + K(.25), e7[1] - K(.05))]); } if (wA[wA.length - 1][1] < e7[1]) wA.push([wA[wA.length - 1][0] + m * K(.015), e7[1]]); if (wA.length < 2) wA.push([wA[0][0], e7[1]]); const wB = walk.slice(0, Math.max(2, iN + 1)), N1 = 14, N2 = 8, a = along(wA, N1), b = along(wB, N1), O1 = a.map((p, i) => l2(b[i], p, g)), ob = O1[N1 - 1], tw = v.trail, wid = Math.abs(ob[0] - e7[0]);
    const O2 = Array.from({ length: N2 }, (_, i) => { const u = (i + 1) / N2; return [ob[0] - m * wid * .12 * u * g + K(.022) * Math.sin(u * 5 + seed + m) * g * u ** .5 + tw[0] * .6 * u * u, lerp(ob[1], Math.max(end, ob[1] + K(.03)), u) + tw[1] * .2 * u]; });
    const I1 = along(R, N1), Io = along(RO.map((p, i) => i > 2 ? l2(p, [R[i][0] + m * K(bw), R[i][1]], .5) : p), N1), I2 = Array.from({ length: N2 }, (_, i) => { const u = (i + 1) / N2; return [e7[0] + m * K(.03) * Math.sin(u * 4 + 1) + K(.03) * Math.sin(u * 7 + seed * 2 + m) * u + tw[0] * .75 * u * u, lerp(e7[1], end - K(.12) * g, u) + tw[1] * .2 * u]; });
    { const z = m === far && !behind ? sm(.62, .86, Math.abs(sy)) : 0; if (z > 0) { const a0 = l2(I1[5], O1[5], .5), F2 = (A, from) => A.forEach((p, i) => { if (i >= from) A[i] = l2(p, a0, z); }); F2(I1, 6); F2(Io, 6); F2(O1, 6); F2(O2, 0); F2(I2, 0); } }   // in profile the far sheet ends at the brow: the face is free
    const O = [...O1, ...O2], I = [...I1, ...I2], Ib = [...Io, ...I2.map((p) => [p[0] + m * K(bw) * 1.0, p[1] + K(.012)])], n = O.length - 1, pick = (P, u) => { const q0 = clamp(u) <= HP ? clamp(u) / HP * (N1 - 1) : N1 - 1 + (clamp(u) - HP) / (1 - HP) * N2, i = Math.min(n - 1, Math.floor(q0)); return l2(P[i], P[i + 1], q0 - i); }, over = (u) => u > 1 ? (u - 1) * Ln * 2 : 0;
    const G = (u, q) => { const p = l2(pick(I, u), pick(O, u), q); return [p[0], p[1] + over(u)]; };
    const H = []; if (Ln > K(.12)) (m < 0 ? [[.12, .16], [.34, .24], [.4, .1], [.47, .2], [.7, .12], [.92, .02]] : [[.08, .02], [.3, .1], [.52, .26], [.6, .13], [.68, .21], [.93, .06]]).forEach(([q, d], i) => { const p = l2(O[n], I[n], q); H.push([p[0], p[1] + K(d), i === 0 || i === 4 || i === 5 ? 0 : 1]); });
    return { m, O, I, Ib, G, H, Ln, n, g };
  });
  back += `<path d="${inside}" fill="${dark}" stroke="${E.ink}" stroke-width="${f1(w)}"/>`;
  // wet hair: a black mass between hood and face, then ropes that fall out from under the cloth
  if (!behind && v.hair > 0) { let hs = "", hi = ""; const n = small ? 4 : 9; for (const { m, I } of SIDE) for (let i = 0; i < n * (m === far ? 1 - .7 * sm(.7, .9, Math.abs(sy)) : 1); i++) { const u = i / (n - 1), f0 = S.at(m * .3, .16), a = l2(I[8], f0, .1 + 1.05 * u), near2 = m === -far, L = K((near2 ? 1.5 : 1.1) * (.6 + .5 * h2(seed + 4 + m, i)) * v.hair), r = rope([a[0], a[1] - K(.08)], L, K((.085 + .07 * h2(seed + 5 + m, i)) * (1.25 - .55 * u)), { seed: seed + i * 3 + (m > 0 ? 50 : 0), t, sway: v.trail, out: -m * (.05 + .1 * u) }); hs += r.d; if (i % 3 !== 1) hi += r.hi2; }
    back += `<path d="${hs}" fill="${M.whairS}" stroke="${M.whairS}" stroke-width="${f1(w * .5)}" stroke-linejoin="round"/>` + fillD(hi, M.whairL, .75); }

  const at = {}; const now = (i) => S.at(...holeAt(i));
  if (!behind) {
    const OUT = S.outline(-.5, .5, 20), faceD = path(OUT), layers = [];
    // half way (kind .25 .. .7) the edge is torn: wet cloth sucked into the sockets, far up over one, hanging in rags under the other
    const tw = kd > 0 && kd < 1 ? sm(.12, .36, kd) * (1 - sm(.55, .8, kd)) : 0, gs = (x, c, w2) => Math.exp(-(((x - c) / w2) ** 2)), tooth = (u) => { const n = u * 21 + .4, i = Math.floor(n), g = n - i, a = h2(seed + 201, i), b2 = h2(seed + 201, i + 1); return lerp(a, b2, g < .72 ? g / .72 * .35 : .35 + .65 * (g - .72) / .28) - .5; };
    const torn = (x, u) => tw * (-.105 * gs(x, .165, .075) + .035 * gs(x, .0, .05) - .05 * gs(x, .03, .035) + .035 * gs(x, -.15, .09) + .05 * gs(x, -.31, .05) - .045 * gs(x, .3, .05) + .062 * tooth(u));
    const wave = (u, off = 0) => { const x = lerp(-.42, .42, u); return S.at(x, clamp(front + off + torn(x, u) + (1 - .6 * tw) * (.02 * Math.sin(u * 7 + seed) - .02 * (1 - (2 * u - 1) ** 2) + .012 * Math.sin(u * 17 + seed * 2)), -.6, .58)); };
    const A3 = (x, l) => S.at(x, l); let face = "";
    if (kd <= 0) face = skull(S); else if (kd >= 1) face = mother(S);
    else {
      const nE = tw > 0 ? 42 : 12, lnP = Array.from({ length: nE + 1 }, (_, i) => wave(i / nE)), dn = rot([0, K(2)], v.roll), sd = rot([K(1.2), 0], v.roll), id = uid("c"), cl = [[lnP[0][0] - sd[0], lnP[0][1] - sd[1]], ...lnP, [lnP[nE][0] + sd[0], lnP[nE][1] + sd[1]], [lnP[nE][0] + sd[0] + dn[0], lnP[nE][1] + sd[1] + dn[1]], [lnP[0][0] - sd[0] + dn[0], lnP[0][1] - sd[1] + dn[1]]];
      face = skull(S) + `<clipPath id="${id}"><path d="${poly(cl)}"/></clipPath><g clip-path="url(#${id})">${mother(S)}</g>`;
      // the travelling fold: a thick wet roll, and what it pushes up in front of it
      const act = Math.min(1, kd * 5, (1 - kd) * 5), n = tw > 0 ? 42 : 14, th = (u) => lerp(1, .12 + 1.05 * Math.max(0, Math.sin(u * 9.4 + 2.2)) * h2(seed + 203, Math.floor(u * 6)), tw) * (.03 + .022 * Math.sin(u * 5 + seed) + .012 * Math.sin(u * 13)) * act + .008, band = (o0, o1) => [...Array.from({ length: n + 1 }, (_, i) => wave(i / n, -o0(i / n))), ...Array.from({ length: n + 1 }, (_, i) => wave(1 - i / n, -o1(1 - i / n)))];
      let up = "", upl = "", upk = "", rl = "", rk = "";
      for (let i = 0; i < (small ? 7 : 17); i++) { const u = (i + .5) / 17 * (small ? 17 / 7 : 1), sp = (u - .5), xx = lerp(-.42, .42, u), l = (.09 + .16 * h2(seed + 31, i)) * (slide < .6 && front < .3 && Math.abs(Math.abs(xx) - .165) < .13 ? .25 : 1), q = tl([wave(u, -.02), wave(u + sp * .12, -.02 - l * .5), wave(u + sp * .34, -.02 - l)], K(.024 * act), K(.026 * act)); if (i % 3 === 0) upl += q; else if (i % 3 === 1) up += q; else upk += tl([wave(u, -.03), wave(u + sp * .1, -.02 - l * .4), wave(u + sp * .25, -.02 - l * .8)], K(.01 * act), K(.012 * act)); }
      for (let i = 0; i < (small ? 5 : 12); i++) { const u = (i + .3 + .5 * h2(seed + 32, i)) / 12 * (small ? 12 / 5 : 1); (i % 2 ? (x) => (rl += x) : (x) => (rk += x))(tl([wave(u - .035, -th(u) * 1.7), wave(u, -th(u) * .8), wave(u + .05, -.002)], K(.014 * act), K(.004))); }
      face += fillD(up, C.ss) + fillD(upk, E.ink, .85) + fillD(upl, C.l) + fillD(path(band(() => -.035, (u) => th(u))), C.ss, .75) + fillD(path(band(() => -.004, (u) => th(u) * 2)), C.base) + fillD(path(band(() => -.004, (u) => th(u) * .7)), C.s) + fillD(path(band((u) => th(u) * 1.45, (u) => th(u) * 1.85)), C.l) + fillD(rk, C.ss) + fillD(rl, C.l, .9)
        + fillD(tl(Array.from({ length: n + 1 }, (_, i) => wave(i / n, .002)), K(.014)) + tl(Array.from({ length: n + 1 }, (_, i) => wave(i / n, -th(i / n) * 2)), K(.011 * (1 - .8 * tw))), E.ink);
      if (tw > 0) { let gd = "", gl = "", gk = "", th1 = "", thk = "", rag = "";
        // folds that run from cheek and nose up into the covered socket, and down out of the open one
        for (const [x0, l0, x1, l1, w1] of [[.33, .3, .235, -.02, .03], [.3, .2, .205, -.05, .022], [.24, .33, .175, -.06, .026], [.13, .24, .14, -.05, .024], [.08, .1, .12, -.045, .02], [-.33, .33, -.235, .15, .028], [-.24, .36, -.18, .16, .024], [-.13, .3, -.13, .17, .02], [-.05, .15, -.095, .15, .016]]) { const mid = [(x0 + x1) / 2 + (x0 - x1) * .22, lerp(l0, l1, .5)], g = [[x0, l0], mid, [x1, l1 + .02]], y2 = (d) => g.map(([x, l]) => A3(x + d, l)); gd += tl(dense(y2(0), false, 3), K(w1 * 1.5 * tw), 0, K(w1 * .8 * tw)); gl += tl(dense(y2(-.018 * lit), false, 3), K(w1 * .5 * tw)); gk += tl(dense(y2(.012 * lit), false, 3).slice(3), K(w1 * .28 * tw)); }
        // threads that still hold: from the torn edge over the sockets to the brow
        (small ? [1] : [0, 1, 3]).forEach((i) => { const [u, x, l, bw2] = [[.25, -.235, -.13, .035], [.36, -.1, -.17, -.03], [.36, -.2, -.14, .03], [.66, .11, -.17, .015], [.72, .225, -.15, -.02], [.5, -.03, -.2, .012]][i], a0 = wave(u, .02), b0 = A3(x, l), m0 = [(a0[0] + b0[0]) / 2 + K(bw2), (a0[1] + b0[1]) / 2 + K(.02)], q = dense([a0, m0, b0], false, 4); thk += tl(q, K([.02, .015, 0, .017][i] * tw), K(.034 * tw), K(.022 * tw)); th1 += tl(q, K([.011, .0065, 0, .008][i] * tw), K(.024 * tw), K(.014 * tw)); });
        // rags: loose wet ends that lap over the edge into the open socket and hang from it
        for (const [u, dx, up2, w1] of [[.2, .02, .055, .035], [.31, -.03, .085, .03], [.4, .02, .05, .026], [.62, .02, .06, .024], [.8, -.02, .06, .03]]) { const p = wave(u - .025, .01), r = wave(u + .03, .01), x = lerp(-.42, .42, u), t0 = A3(x + dx, clamp(front + torn(x, u) - up2 * tw, -.5, .5)); rag += path([p, l2(p, t0, .6), [...t0, 1], l2(r, t0, .4), r]); }
        face += fillD(gd, C.s) + fillD(gk, C.ss, .9) + fillD(gl, C.l, .8) + `<path d="${rag}" fill="${C.s}" stroke="${E.ink}" stroke-width="${f1(K(.008))}"/>` + fillD(thk, E.ink) + fillD(th1, mix(C.base, C.l, .4)); }
    }
    // points of cold light
    const pts = (p, sz) => { const r = K(.0135 * pn.size * sz), a = [p[0] + pn.look[0] * K(.035), p[1] + pn.look[1] * K(.035)]; return `<circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="${f1(r * 1.5)}" fill="${E.pointG}" opacity=".28"/><circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="${f1(r)}" fill="${E.point}"/>`; };
    let points = ""; if (pn.on > 0) { const pq = [0, 1].map((i) => { const h = holeAt(i); return S.seen(h[0], h[1]) > .45 && !(Math.abs(yaw) > 62 && (i ? 1 : -1) === fs) ? pts(now(i), lerp(1, .72, slide)) : ""; }).join(""); points = pn.on >= 1 ? pq : `<g opacity="${f1(pn.on * 10) / 10}">${pq}</g>`; }
    // shadow of the hood on the brow; deep hood: everything above the cheekbones is gone in black
    const sl = lerp(-.355, .0, hd) + .075 * td, shade = hd > .3 ? "" : ""; const castAt = (sl) => path([T([-.7, -1]), T([-.6, sl + .1]), S.at(-.45, sl + .1 + .06 * hd), S.at(-.3, sl + .035 + .05 * hd), S.at(-.17, sl - .005 + .05 * hd), S.at(0, sl - .03), S.at(.17, sl - .005 + .05 * hd), S.at(.3, sl + .035 + .05 * hd), S.at(.45, sl + .1 + .06 * hd), T([.6, sl + .1]), T([.7, -1])]), cast = castAt(sl);   // soft (26, as Mom): three warm steps down to under the nose, no black bar
    // hair on the brow, parted, wet
    const hl = [-.36, -.28, -.2, -.13, -.06, 0, .06, .13, .2, .28, .36], HB = [S.at(-.45, -.55)]; hl.forEach((x, i) => { HB.push(S.at(x, -.345 + Math.abs(x) * .5 + (i % 2 ? .012 : -.004))); }); HB.push(S.at(.45, -.5), S.at(0, -.5));
    let st = "", sth = ""; const nS = small ? 3 : 7, far = fs; const lock = (Q, w0, wm, seed2) => { const q = dense(Q, false, 2); st += tl(q, K(wm), K(w0), 0); sth += tl(q.slice(1, -2).map((p) => [p[0] - K(wm * .16), p[1]]), K(wm * .2)); };
    for (let i = 0; i < nS; i++) { const m = i % 3 === 2 ? far : -far, x = m * (.06 + .2 * h2(seed + 80, i)), w1 = jit(seed + 86, i, .03), e = m * (.27 + .06 * h2(seed + 82, i)), le = lerp(-.12, .2, h2(seed + 83, i)); if (m === far && i > 3 || m !== far && (kd > .5 || v.slip > 0)) continue; lock([S.at(x, -.36 + Math.abs(x) * .4), S.at(lerp(x, e, .35) + w1, lerp(-.33, le, .22)), S.at(lerp(x, e, .8) - w1 * .6, lerp(-.33, le, .55)), S.at(e + w1 * .4, le)], .03, .013 + .012 * h2(seed + 85, i)); }
    for (const m of [-1, 1]) for (let i = 0; i < (small ? 1 : -m * sr > .6 ? 0 : m === far ? (Math.abs(sy) > .8 ? 0 : 2) : 4); i++) { const a = S.at(m * (.3 + .012 * i), -.27 + i * .04), b = S.at(m * (.33 + .02 * i), -.1 + .07 * i), c = S.at(m * (.345 + .015 * i), .1 + .06 * i), l = K(.22 + .5 * h2(seed + m, i)), jx = jit(seed + m, i, K(.05)); lock([a, b, c, [c[0] + jx * .4 + K(.015) * m, c[1] + l * .5], [c[0] + jx + v.trail[0] * .3, c[1] + l]], .03, .05 - .009 * i); }
    const FI = uid("f");
    fr += `<defs><path id="${FI}" d="${faceD}"/><clipPath id="${FI}c"><use href="#${FI}"/></clipPath></defs><use href="#${FI}" fill="${C.base}"/><g clip-path="url(#${FI}c)">${face}${v.soft ? fillD(castAt(sl + .19), C.so, .42) + fillD(castAt(sl + .1), C.so, .5) + fillD(castAt(sl - .04), C.so, .6) : fillD(cast, hd > .3 ? C.so : C.ss, hd > .3 ? sm(.3, .7, hd) * .97 : .8)}${!v.soft && hd > .3 && hd < 1 ? fillD(cast, C.ss, (1 - sm(.3, .7, hd)) * .8) : ""}</g><use href="#${FI}" fill="none" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
    if (v.slip > 0) { fr += points; points = ""; fr += splitMask({ ...v, u: v.slip, S: make(() => 1), mother, T, K, dots: pn.on > 0 && v.slip < .15 ? (P) => `<g opacity="${f1((1 - v.slip / .15) * 10) / 10}">${P.map((p) => pts(p, .72)).join("")}</g>` : null }); }
    fr += fillD(path(HB), M.whairS) + fillD(st, M.whair) + fillD(sth, M.whairL) + points;
    // water runs off the chin
    if (v.drip > 0 && v.slip < .05) { let wd = ""; const ps = [[-.06, .495], [.04, .505], [-.155, .42], [.012, .51]]; ps.slice(0, small ? 3 : 6).forEach(([x, s], i) => { const p = S.at(x, s); wd += drip(p[0], p[1] - K(.012), K([.2, .34, .12, .1][i] * (.8 + .4 * h2(seed + 95, i)) * v.drip), K(.009 + .005 * h2(seed + 96, i)), t, seed + 97 + i); });
      if (k > 230 && hd < .3 && Math.abs(sr) < .6) { const m = -fs, L1 = [[[-.06, -.35], [-.1, -.25], [-.19, -.13], [-.275, .0], [-.262, .15], [-.19, .3], [-.13, .43]], [[-.19, -.13], [-.1, -.105], [-.045, -.15]], [[.11, -.31], [.065, -.2], [.05, -.06], [.075, .06], [.115, .1]], [[-.262, .15], [-.18, .2], [-.15, .31]], [[.08, .3], [.1, .38], [.06, .46]]]; fr += fillD(L1.map((a, i) => line(S, a.map(([x, s]) => [x * -m, s]), .007, .002, .005)).join(""), M.dripL, .32); }
      if (!small) { let rn = ""; for (let i = 0; i < 4; i++) { const p = S.at(...[[-.14, .1], [.24, .07], [-.05, -.24], [.05, .36]][i]); rn += run(p, K(.1 + .1 * h2(seed + 98, i)), K(.012), seed + i); } fr += fillD(rn, M.dripL, .5); } fr += water(wd, k); }
    fr += veilCloth();
  } else fr += veilCloth();
  function veilCloth() {
    const [A, B] = SIDE, o = (p, c = 0) => c ? [p[0], p[1], 1] : p, inn = behind ? [] : [...[...B.I].reverse().map((p, i) => o(p, i === 0)), ...A.I.slice(1).map((p, i, a) => o(p, i === a.length - 1))];
    const P = [...[...A.O].reverse().map((p, i) => o(p, i === 0)), ...B.O.slice(1).map((p, i, a) => o(p, i === a.length - 1)), ...B.H, ...inn, ...[...A.H].reverse()], den = small ? .45 : k < 330 ? .75 : 1;
    let sh = "", sh2 = "", fo = "", fl = "", fk = "", bl = "", wt = "", rn = "", ex = "", wd = "";
    for (const S1 of SIDE) { const { m, G, Ln, g } = S1, dkS = m === -lit, end = Ln > K(.15) ? 1.05 : HP, uu = (x) => x * end, L = (a, wd0, w0 = 0, w1 = 0) => tl(dense(a.map(([u, q]) => G(uu(u), q)), false, 2), K(wd0), K(w0), K(w1));
      // shadow masses: the sheet turns away from the light; deep valleys between the falling folds
      const q0 = dkS ? .3 : .62; sh += path([...[.02, .16, .3, .45, .6, .75, .9, 1.04].map((u, i) => G(uu(u), clamp(q0 + .3 * (1 - u) + .1 * Math.sin(u * 13 + m + seed), .05, 1))), ...[1.04, .8, .6, .4, .2, .02].map((u) => G(uu(u), 1.1))]);
      if (dkS) sh2 += path([...[.12, .3, .45, .6, .75, .9, 1.04].map((u) => G(uu(u), clamp(.62 + .34 * (1 - u) + .08 * Math.sin(u * 17 + 1), .1, 1.05))), ...[1.04, .7, .4, .12].map((u) => G(uu(u), 1.15))]);
      sh2 += path([...[.1, .25, .4, .5].map((u) => G(uu(u), .13)), ...[.5, .4, .25, .1].map((u, i) => G(uu(u), [.4, .36, .26, .16][i] + .03 * Math.sin(i * 3)))]);
      const nb = small ? 2 : 4; for (let i = 0; i < nb; i++) { const q = .2 + .72 * (i + .5) / nb + jit(seed + m, i, .05), u0 = .3 + .2 * h2(seed + 31 + m, i); bl += path([G(uu(u0), q), G(uu(.7), q - .025), G(uu(.88), q - .045), G(uu(1.06), q - .05), G(uu(1.06), q + .05), G(uu(.86), q + .035), G(uu(.68), q + .012)]); }
      const n = Math.round(13 * den); for (let i = 0; i < n; i++) { const q = clamp(.1 + .86 * (i + .5) / n + jit(seed + 32 + m, i, .02)), u0 = .015 + .5 * h2(seed + 33 + m, i) * (i % 3 ? 1 : .5), ln = .3 + .5 * h2(seed + 34 + m, i), dr = jit(seed + 35 + m, i, .07), a = Array.from({ length: 5 }, (_, j) => { const u = Math.min(1.03, u0 + ln * j / 4); return [u, clamp(q + dr * j / 4 + .018 * Math.sin(u * 11 + i * 2), .06, .98)]; }), wz = .6 + .9 * h2(seed + 36 + m, i);
        if (i % 3 === 0) fl += L(a, .021 * wz); else if (i % 3 === 1) fo += L(a, .026 * wz, 0, .008); else fk += L(a, .013 * wz); }
      if (!small) { for (let i = 0; i < 7; i++) { const u = .05 + .9 * i / 7; fo += L([[u, .05], [u + .035, .13], [u + .09, .2 + .12 * h2(seed + 38 + m, i)]], .017, .016); }      // gathers where the border holds the cloth
        for (let i = 0; i < 5; i++) { const u = .05 + .75 * h2(seed + 39 + m, i), q = .15 + .7 * h2(seed + 40 + m, i); wt += L([[u, q], [u + .06, q + .015], [u + .14, q]], .008); rn += run(G(uu(Math.min(.8, u)), q), K(.12 + .18 * h2(seed + 41 + m, i)), K(.012), seed + i + m); }
        if (g > .6 && Ln > K(.5)) for (const [u, q, r] of m < 0 ? [[.83, .5, .05], [.93, .74, .032]] : [[.8, .62, .042]]) { const c = G(u, q), H = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, z = K(r) * (1 + jit(seed + 44, i, .3)); return [c[0] + Math.cos(a) * z, c[1] + Math.sin(a) * z * 1.6, i % 2]; }); ex += `<path d="${path(H)}" fill="${C.so}" stroke="${M.silkDD}" stroke-width="${f1(w * .7)}"/>` + fillD(tl([H[1], c, H[6]], K(.007), K(.008)) + tl(H.slice(3, 7), K(.01)), M.silkL); } }
      if (Ln > K(.35)) [...S1.H].forEach((p, i) => { if (i === (m < 0 ? 1 : 2)) wd += drip(p[0], p[1] - K(.01), K(.1 + .14 * h2(seed + 91 + m, i)), K(.013), t, seed + 90 + i + m); });
    }
    const li0 = SIDE[lit > 0 ? 1 : 0].G, hi = tl([[.02, .5], [.1, .46], [.2, .42], [.3, .4]].map(([u, q]) => li0(u, q)), K(.07)) + tl([[.02, .82], [.1, .8], [.18, .74]].map(([u, q]) => li0(u, q)), K(.034));
    const bA = [...[...A.Ib].reverse(), ...B.Ib.slice(1)], bB = [...[...A.I].reverse(), ...B.I.slice(1)];
    return form(P, { fill: M.silk, pat: pat.id, w, ten: 1, in: [[hi, M.silkL, .5], [sh, M.silkD], [sh2, M.silkDD, .85], [bl, mix(M.silkDD, E.ink, .55), .8], [fo, M.silkDD], [fl, M.silkL, .9], [fk, E.ink, .8], [wt, M.rimL, .55], [rn, M.dripL, .45]], extra: ex + (behind ? "" : border(bA, bB, k, { seed, max: small ? 34 : 70 })), rim: v.rim, rimW: K(.034), thr: .3 }) + water(wd, k);
  }
  const c3 = (x, s) => SA.at(x, s), nowA = (i) => SA.at(...holeAt(i));
  Object.assign(at, { face: c3(0, .05), mouth: c3(0, .28), forehead: c3(0, -.24), hole1: nowA(0), hole2: nowA(1), chin: c3(0, .5), crown: T([0, -.5]), nape: T(P3(0, .3, -.4)), hoodBack: hu.reduce((z, p) => ((p[0] - X0) * fs < (z[0] - X0) * fs ? p : z), hu[0]), rimL: L0[7], rimR: R0[7], hull: hu });
  if (v.log) logHead({ owner: v.owner ?? "witch", head: [X0, Y0], rot: v.roll, headH: k, headW: .9 * k, jaw: at.chin, neckTop: at.nape, neckBase: v.neckBase ?? at.nape, k: 1, view: Math.abs(yaw) > 112 ? "back" : Math.abs(yaw) > 45 ? "side" : "front", hidden: true });
  return { back, front: fr, at };
}
const CR = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
function hull(P) { const S = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), H = (L) => { const h = []; for (const p of L) { while (h.length > 1 && CR(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...H(S), ...H([...S].reverse())].map((p) => [p[0], p[1]]); }
function resample(P, n) { const Q = [...P, P[0]], S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + dist(Q[i], Q[i - 1])); const L = S[S.length - 1], o = []; let j = 0; for (let i = 0; i < n; i++) { const s = i / n * L; while (S[j + 1] < s) j++; o.push(l2(Q[j], Q[j + 1], (s - S[j]) / ((S[j + 1] - S[j]) || 1))); } return o; }

function along(P, n) { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + dist(P[i], P[i - 1])); const L = S[S.length - 1], o = []; let j = 0; for (let i = 0; i < n; i++) { const s = i / (n - 1) * L; while (j < P.length - 2 && S[j + 1] < s) j++; o.push(l2(P[j], P[j + 1], (s - S[j]) / ((S[j + 1] - S[j]) || 1))); } return o; }   // n even steps on an open line

// ================================================================ the kind face as a loose wet mask (shot 17): u 0 on the skull .. 1 hanging off the chin
export function splitMask(o) {
  const { u, S, mother, K, seed, roll, k } = o; if (!S) { const r = witchHead({ ...o, slip: o.u ?? .5 }); return r.front; }
  const e = u * u * (3 - 2 * u) * .55 + u * .45, dn = [0, K(.92 * e)], P0 = [...Array.from({ length: 9 }, (_, i) => S.at(lerp(.31, -.31, i / 8), -.37)).reverse().slice(1), ...S.outline(-.33, .5, 13, .012)], top = (p) => clamp((S.at(0, .5)[1] - p[1]) / (S.at(0, .5)[1] - S.at(0, -.4)[1] || 1));
  const c = S.at(0, .1), wp = (p) => { const q = top(p), sq = 1 - .3 * e * q; return [c[0] + (p[0] - c[0]) * (1 - .16 * e + .1 * e * q) + Math.sin(q * 5 + 1) * K(.03 * e), c[1] + (p[1] - c[1]) * sq + dn[1] + K(.12 * e) * q + K(.2 * e) * q ** 2 * Math.max(0, 1 - ((p[0] - c[0]) / K(.3)) ** 2) + K(.03 * e) * q ** 3 * Math.sin((p[0] - c[0]) / K(.045))]; };
  const P = P0.map(wp), hi = 8 + 13, id = uid("m"), sx = 1 - .1 * e, sy = 1 - .22 * e;
  const f = [], g = []; for (let i = 0; i < 9; i++) { const v = (i + .5) / 9, a = wp(S.at(lerp(-.3, .3, v), -.36)), b = wp(S.at(lerp(-.22, .24, v), -.2 + .12 * h2(seed + 5, i))); (i % 2 ? f : g).push(tl([a, l2(a, b, .5), b], K(.03 * e + .004), K(.03 * e))); }
  const drag = []; for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const a = S.at(m * (.3 - .05 * i), -.3 + i * .05), b = wp(S.at(m * (.27 - .06 * i), -.33)); drag.push(tl([a, [lerp(a[0], b[0], .5) - m * K(.02), lerp(a[1], b[1], .55)], b], K(.02 * sm(.02, .2, u) * (1 - .6 * u)), K(.03), K(.03))); }
  const eyes = o.dots ? o.dots([[-.215, -.185], [.118, .172]].filter(([x, l]) => S.seen(x, l) > .45).map(([x, l]) => { const q = S.at(x, l); return [c[0] + (q[0] - c[0]) * sx, c[1] + (q[1] - c[1]) * sy + dn[1] + K(.03 * e)]; })) : "";
  return fillD(drag.join(""), M.cloS) + `<g>${form(P, { fill: M.clo, w: inkW(k), extra: `<g transform="translate(${f1(c[0] * (1 - sx))} ${f1(c[1] * (1 - sy) + dn[1] + K(.03 * e))}) scale(${f1(sx * 100) / 100} ${f1(sy * 100) / 100})">${mother(S)}</g>` + fillD(f.join(""), M.cloSS) + fillD(g.join(""), M.cloL) })}</g>${eyes}` + water([0, 1, 2, 3].map((i) => { const p = P[Math.min(P.length - 1, Math.round(hi - 4 + i * 2.4))]; return drip(p[0], p[1], K(.2), K(.017), o.t, seed + i * 5); }).join(""), k);
}

// ================================================================ THE FINGER, her hands, bangles
// finger({ tip, base, k, bend (-1..1: which way the two joints bend), drops, dust, t }) -> svg.  chalk white from the knuckle to the worn tip
const h2f = (s, i) => hash(s * 13.7 + i * 7.31 + 1.7), dir2 = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
export function finger({ tip, base, k, unroll = 1, bend = 1, drops = 0, dust = 0, t = 0, seed = 1, cx = null, ink = 1, size = 1 } = {}) {
  const L = dist(tip, base), a = Math.atan2(tip[1] - base[1], tip[0] - base[0]) / D, q = (u, o) => { const r = rot([L * u, L * o * bend], a); return [base[0] + r[0], base[1] + r[1]]; }, z = k * size, w = inkW(k) * ink * (k < 190 ? .8 : 1), tiny = k < 190;
  // three straight bones, bent AT the joints; unroll 0 = the finger is curled into the hand joint by joint
  let J = [q(-.1, .035), q(0, 0), q(.4, -.13), q(.72, -.1), q(1, 0)];
  if (unroll < 1) { const e = 1 - unroll, o = [J[0], J[1]]; let p = J[1]; for (let i = 1; i < 4; i++) { const r = rot([dist(J[i], J[i + 1]) * lerp(1, .82, e), 0], dir2(J[i], J[i + 1]) + bend * e * [0, 6, 66, 132][i]); p = [p[0] + r[0], p[1] + r[1]]; o.push(p); } J = o; }
  const C = cx ?? [J[0], l2(J[0], J[1], .6), J[1], l2(J[1], J[2], .45), l2(J[1], J[2], lerp(.72, .86, unroll)), J[2], l2(J[2], J[3], lerp(.3, .16, unroll)), l2(J[2], J[3], .5), l2(J[2], J[3], lerp(.7, .84, unroll)), J[3], l2(J[3], J[4], lerp(.3, .16, unroll)), l2(J[3], J[4], .55), J[4]];
  const HW = [[0, .066], [.1, .062], [.2, .05], [.33, .043], [.4, .043], [.455, .0505], [.51, .042], [.6, .037], [.68, .037], [.742, .043], [.8, .034], [.9, .034], [1, .0325]], hw = (s) => { let i = 0; while (i < HW.length - 2 && HW[i + 1][0] < s) i++; return lerp(HW[i][1], HW[i + 1][1], sm(HW[i][0], HW[i + 1][0], s)); };
  const U = tube(C, Array.from({ length: 41 }, (_, i) => hw(i / 40) * z), { m: 6 }), sd = Math.abs(a) > 90 ? -1 : 1, fl = -sd, N = 26;   // fl = the side the wall has rubbed flat
  const half = (v, s1) => Array.from({ length: N + 1 }, (_, i) => U.at(.0 + i / N * s1, v)), OUT = [...half(fl, .925), [...U.at(.94, fl * .92), 1], [...U.at(1.004, -fl * .28), 1], U.at(1.0, -fl * .72), ...half(-fl, .965).reverse()], P = OUT;
  const skS = path([...Array.from({ length: 6 }, (_, i) => U.at(i / 5 * .4, -sd * (.1 + .12 * Math.sin(i * 2)))), U.at(.4, -1.4 * sd), U.at(0, -1.4 * sd)]), sh = path([...Array.from({ length: 13 }, (_, i) => U.at(.1 + i / 12 * .92, -sd * (.2 + .13 * Math.sin(i * 1.7) - (Math.abs(i / 12 - .39) < .05 || Math.abs(i / 12 - .7) < .05 ? .16 : 0)))), U.at(1.05, -1.4 * sd), U.at(.1, -1.4 * sd)]);
  // the chalk ends over the first knuckle: uneven, powdery, three tongues run back down to the hand
  const ED = [[.27, 1.4], [.262, 1], [.2, .82], [.175, .7, 1], [.215, .56], [.285, .42, 1], [.27, .28], [.17, .16], [.125, .02, 1], [.165, -.14], [.255, -.24], [.3, -.38, 1], [.262, -.56], [.2, -.66], [.19, -.78, 1], [.235, -.92], [.282, -1.05], [.29, -1.4]], up = (g) => path([...ED.map(([s, v, c]) => [...U.at(s - g, v * sd), c ?? 0]), U.at(.6, -1.5 * sd), U.at(1.08, -1.5 * sd), U.at(1.08, 1.5 * sd), U.at(.6, 1.5 * sd)]);
  const ck = [[[.2, .14], [.3, .2], [.345, .06], [.4, .12]], [[.3, -.4], [.345, -.32], [.37, -.5]], [[.285, .5], [.33, .62], [.36, .52]]].slice(0, tiny ? 0 : 3).map((c) => tl(c.map(([s, v]) => U.at(s, v * sd)), .011 * z, .009 * z)).join("");
  let sp = ""; if (!tiny) for (let i = 0; i < 15; i++) { const p = U.at(.1 + .15 * h2f(seed + 61, i), 1.7 * (h2f(seed + 62, i) - .5)), r = z * (.004 + .007 * h2f(seed + 63, i)); sp += `M${f1(p[0] - r)} ${f1(p[1])}l${f1(r)} ${f1(-r)}l${f1(r)} ${f1(r * .8)}l${f1(-r * .9)} ${f1(r)}Z`; }
  const crease = [.455, .742].map((s, i) => tl(U.line(s - .006, -1.0 * sd, s + .008, .22 * sd, 5, .0), (i ? .013 : .016) * z, .016 * z)).join(""), knob = [.455, .742].map((s) => tl(U.line(s - .03, .62 * sd, s + .03, .62 * sd, 4), .012 * z)).join("");
  const ci = uid("fc"); let s = `<clipPath id="${ci}"><path d="${up(0)}"/></clipPath>` + form(P, { fill: M.wskin, w, ink: 0, in: [[skS, M.wskinS], [tl(U.line(.1, .45 * sd, .27, .5 * sd, 4), .02 * z), M.wskinL, .9], [up(.02), mix(M.wskin, M.fing, .45)], [sp, M.fing], [up(0), M.fing]], extra: `<g clip-path="url(#${ci})">${fillD(sh, mix(M.fingS, M.fingD, .7))}${fillD(knob, M.fingS)}</g>` + fillD(ck, M.fingD) + fillD(path([U.at(.925, fl * 1.1), U.at(.945, fl * .5), U.at(1.0, -fl * .1), U.at(1.03, -fl * .2), U.at(1.03, fl * 1.2)]), M.fingD) + fillD(crease, mix(M.fingD, E.ink, .55)) });
  const o0 = 2, line = path(OUT.slice(o0, OUT.length - o0), false); s += strokeD(line, E.ink, w) + (tiny ? "" : `<path d="${line}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 1.4)}" stroke-dasharray="${f1(w * 9)} ${f1(w * 15)} ${f1(w * 17)} ${f1(w * 11)}" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/>`);
  if (dust > 0) { let d = ""; for (let i = 0; i < 26 * dust; i++) { const T = .7 + .9 * h2(seed + 1, i), u = (((t / T + h2(seed + 2, i)) % 1) + 1) % 1, x = tip[0] + jit(seed + 3, i, .05 * k) + jit(seed + 4, i, .07 * k) * u, y = tip[1] + .02 * k + .75 * k * u * u + .1 * k * u, r = k * (.004 + .009 * h2(seed + 5, i)) * (1 - .6 * u); d += `M${f1(x - r)} ${f1(y)}h${f1(2 * r)}v${f1(r * 1.6)}h${f1(-2 * r)}Z`; } s += fillD(d, E.dust, .9); }
  if (drops > 0) { let d = ""; for (let i = 0; i < 3; i++) { const p = U.at(.35 + .3 * i, -sd); d += drip(p[0], p[1], .13 * k * drops, .013 * k, t, seed + 20 + i); } s += water(d, k); }
  return s;
}
// bangles({ at, ang (the way the forearm runs), r (half width of the arm there), k, n, t, seed, slide -1..1 }) -> { back, front }: glass rings round a wrist, some cracked
export function bangles({ at, ang = 0, r, k, n = 7, seed = 1, spread = 1 }) {
  let bk = "", fr = "", s = "", cr = ""; const st = .042 * k * spread, R = r * 1.42, w = inkW(k), tw = .03 * k;
  for (let i = 0; i < n; i++) { const g = (i - (n - 1) / 2) * st + jit(seed, i, st * .25), tl0 = jit(seed + 1, i, 9), a = ang + tl0, c = rot([g, .1 * r], ang), p = [at[0] + c[0], at[1] + c[1]], e0 = rot([0, -R], a), e1 = rot([0, R], a), b = rot([R * .42, 0], a), A = [p[0] + e0[0], p[1] + e0[1]], B = [p[0] + e1[0], p[1] + e1[1]], arc = (m) => `M${f1(A[0])} ${f1(A[1])}C${f1(A[0] + b[0] * m * 1.3)} ${f1(A[1] + b[1] * m * 1.3)} ${f1(B[0] + b[0] * m * 1.3)} ${f1(B[1] + b[1] * m * 1.3)} ${f1(B[0])} ${f1(B[1])}`;
    bk += arc(-1); fr += arc(1); const m = (u) => { const v = 1 - u; return [v * v * v * A[0] + 3 * v * v * u * (A[0] + b[0] * 1.3) + 3 * v * u * u * (B[0] + b[0] * 1.3) + u ** 3 * B[0], v * v * v * A[1] + 3 * v * v * u * (A[1] + b[1] * 1.3) + 3 * v * u * u * (B[1] + b[1] * 1.3) + u ** 3 * B[1]]; };
    s += poly([m(.18), m(.27), m(.36)], false); if (h2(seed + 7, i) > .62) { const q0 = m(.6), q1 = rot([tw * .5, tw * .2], a); cr += `M${f1(q0[0] - q1[0])} ${f1(q0[1] - q1[1])}L${f1(q0[0] + q1[0] * .2)} ${f1(q0[1] + q1[1] * 1.4)}L${f1(q0[0] + q1[0])} ${f1(q0[1] + q1[1])}`; } }
  return { back: strokeD(bk, E.ink, tw + w * .8) + strokeD(bk, M.bangD, tw), front: strokeD(fr, E.ink, tw + w * .8) + strokeD(fr, M.bang, tw) + strokeD(s, M.bangL, tw * .36) + strokeD(cr, M.bangL, w * .35) };
}

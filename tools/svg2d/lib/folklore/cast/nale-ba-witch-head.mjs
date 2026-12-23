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
  for (let i = 0; i < N; i++) { const a = Q[(i + N - 1) % N], b = Q[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, nx = dy / q * sg, ny = -dx / q * sg; V.push([Math.max(0, ((nx * dir[0] + ny * dir[1]) / l - thr) / (1 - thr)) ** .6 * (.3 + .75 * Math.abs(Math.sin(i * .37 + 1.3) * Math.cos(i * .13))), nx, ny]); }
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
  for (let i = 0; i < N; i++) { const p = at((i + .5) / N, .36), q = at((i + 1) / N, .66), r = wd * .075; dots += `M${f1(p[0] - r)} ${f1(p[1])}L${f1(p[0])} ${f1(p[1] - r)}L${f1(p[0] + r)} ${f1(p[1])}L${f1(p[0])} ${f1(p[1] + r)}ZM${f1(q[0] - r)} ${f1(q[1])}L${f1(q[0])} ${f1(q[1] - r)}L${f1(q[0] + r)} ${f1(q[1])}L${f1(q[0])} ${f1(q[1] + r)}Z`; if (h2(o.seed ?? 1, i) > .45) { const g0 = at((i + .12) / N, .1), g1 = at((i + .8) / N, .1); glint += `M${f1(g0[0])} ${f1(g0[1])}L${f1(g1[0])} ${f1(g1[1])}`; } }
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
  return { d: path([...A, ...B.reverse()]) + tl([fork, [fork[0] + jit(s, 5, w * .6), fork[1] + L * .13], [fork[0] + jit(s, 5, w * .9), fork[1] + L * .26]], w * .32, w * .3), hi: tl(hi, w * .17), tip: P[N] };
}

// ================================================================ THE SKULL SURFACE.  s = level on the face at rest (crown -.5, chin .5), x = from the middle line, both hh
const LV = [-.5, -.42, -.32, -.22, -.12, -.02, .08, .18, .28, .38, .46, .5];
const WS = [.02, .2, .295, .33, .325, .33, .355, .3, .235, .2, .155, .075], WK = [.02, .2, .295, .325, .335, .338, .335, .315, .272, .2, .118, .05];
const FS = [.1, .27, .345, .375, .4, .355, .35, .37, .375, .365, .375, .3], FK = [.1, .27, .345, .37, .385, .362, .372, .385, .4, .378, .385, .32];
const tab = (T, s) => { if (s <= LV[0]) return T[0]; let i = 0; while (i < LV.length - 2 && s > LV[i + 1]) i++; const u = clamp((s - LV[i]) / (LV[i + 1] - LV[i])), a = T[Math.max(0, i - 1)], b = T[i], c = T[i + 1], d = T[Math.min(T.length - 1, i + 2)]; return b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); };
const NOSE = (s) => s < -.1 || s > .175 ? 0 : s < .11 ? .125 * sm(-.12, .115, s) ** 1.25 : .125 * (1 - sm(.11, .172, s));

const DEF = { x: 540, y: 960, k: 300, yaw: 35, pitch: 0, roll: 0, kind: 0, suck: 0, mouth: 1, talk: 0, round: 0, smile: .6, slip: 0, hood: 0, dark: .55, light: 1, holes: null, drip: 1, t: 0, seed: 1, veil: 0, veilSide: -1, hair: 1, trail: [0, 0], lod: null, rim: [-.35, -1], log: true };
export function witchHead(o = {}) {
  const v = { ...DEF, ...Object.fromEntries(Object.entries(o).filter(([, q]) => q !== undefined)) }, { x: X0, y: Y0, k, t, seed } = v, pn = { on: 1, size: 1, look: [0, 0], ...(v.points ?? {}) }, small = v.lod ?? k < 190, w = inkW(k);
  const yaw = ((v.yaw + 540) % 360) - 180, fs = yaw < 0 ? -1 : 1, cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(v.pitch * D), sp = Math.sin(v.pitch * D), cr = Math.cos(v.roll * D), sr = Math.sin(v.roll * D), behind = Math.abs(yaw) > 112;
  const T = (p) => [X0 + (p[0] * cr - p[1] * sr) * k, Y0 + (p[0] * sr + p[1] * cr) * k], P3 = (x, y, z) => { const y2 = y * cp + z * sp, z2 = z * cp - y * sp; return [x * cy + z2 * sy, y2, z2 * cy - x * sy]; };   // hh -> screen
  const kd = v.slip > 0 ? 0 : clamp(v.kind), mo = clamp(v.mouth, 0, 1.3) * (v.slip > 0 ? sm(.02, .5, v.slip) : 1), talk = clamp(v.talk, 0, 1.2);
  // how far the pulled cloth has come: everything below `front` is her mother's face, everything above still the skull
  const front = kd < .45 ? lerp(.64, .115, kd / .45) : lerp(.115, -.62, (kd - .45) / .55), q = (s) => kd <= 0 ? 0 : kd >= 1 ? 1 : sm(front - .1, front + .06, s);
  const make = (Q, opt = {}) => {   // Q(s) 0 skull .. 1 kind
    const drop = lerp(.165 * mo, .055 * talk, Q(.42)), J = (s) => s < .15 ? s : .15 + (s - .15) * (.35 + drop) / .35, W = (s) => { const kk = Q(s); return lerp(tab(WS, s) * (1 - .06 * mo * sm(.2, .4, s)), tab(WK, s), kk); }, Fz = (s) => lerp(tab(FS, s), tab(FK, s), Q(s));
    const z0 = (x, s) => { const ww = Math.max(.02, W(s)), u = Math.min(1, Math.abs(x) / ww), ns = lerp(.32, 1, Q(s)) * NOSE(s); const zb = -.03 + .25 * sm(.2, .52, s); return zb + (Fz(s) - zb) * (1 - u ** 2.3) ** .55 + ns * Math.exp(-((x / .052) ** 2)); };
    const hz = new Map(), horizon = (s) => { const key = Math.round(s * 80); if (hz.has(key)) return hz.get(key); const ww = W(s); let best = [-9, 0, 0], worst = [9, 0, 0]; for (let i = 0; i <= 28; i++) { const x = lerp(-ww, ww, i / 28), p = P3(x, J(s), z0(x, s)); if (p[0] > best[0]) best = [p[0], p[1], x]; if (p[0] < worst[0]) worst = [p[0], p[1], x]; } const r = { r: best, l: worst }; hz.set(key, r); return r; };
    const at = (x, s, dz = 0) => { const h = horizon(s), ww = W(s); let xx = clamp(x, -ww, ww); if (sy > 0) xx = Math.min(xx, h.r[2]); else xx = Math.max(xx, h.l[2]); return T(P3(xx + (x - xx) * .15, J(s), z0(xx, s) + dz)); };
    const seen = (x, s) => { const h = horizon(s); return sy > 0 ? sm(.0, .06, h.r[2] - x) : sm(.0, .06, x - h.l[2]); };
    const outline = (s0 = -.5, s1 = .5, n = 18, grow = 0) => { const R = [], L = []; for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n), h = horizon(s); R.push(T([h.r[0] + grow, h.r[1]])); L.push(T([h.l[0] - grow, h.l[1]])); } return [...R, ...L.reverse()]; };
    return { at, seen, outline, horizon, J, W, L: (a) => a.map(([x, s, dz]) => at(x, s, dz ?? 0)) };
  };
  const S = make(q);   // the surface as it is now
  const K = (n) => n * k;
  const line = (A, a, wm, w0, w1) => tl(dense(A.L(a), false, 3), K(wm), K(w0 ?? 0), K(w1 ?? 0));
  const ring = (A, cx, cs, rx, ry, sd, j = .08, n = 14, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + a0, r = 1 + jit(sd, i, j); return A.at(cx + Math.cos(a) * rx * r, cs + Math.sin(a) * ry * r); });
  const lit = v.light >= 0 ? 1 : -1, dk = clamp(v.dark), C = { base: M.clo, s: M.cloS, ss: M.cloSS, l: M.cloL, so: M.sock };

  // ---------- the skull under wet cloth
  const SKH = [[-.165, -.055], [.165, -.05]], KH = [[-.215, -.185], [.118, .172]], slide = sm(.5, .93, kd), hsz = lerp(1, .62, slide);
  const holeAt = (i) => [lerp(SKH[i][0], KH[i][0], slide), lerp(SKH[i][1], KH[i][1], slide)];
  function skull(A, half) {
    const su = clamp(v.suck), D1 = [], D2 = [], D3 = [], LI = [], IK = []; let s = "";
    // big shadow masses: the dark half, the caved cheeks, the temples, under the brow
    const e = -lit * .035, hx = (a) => a.map(([x, l]) => [x * -lit, l]);
    if (dk > 0) s += fillD(path(A.L([[e, -.52], [e + .02, -.36], [e - .02 * lit, -.24], [e + .03, -.12], [e - .03, 0], [e + .03 * lit, .1], [e - .015, .18], [e + .02, .3], [e - .03, .42], [e, .53]]).concat(A.L([[-lit * .2, .56], [-lit * .45, .3], [-lit * .5, 0], [-lit * .5, -.3], [-lit * .3, -.55]]))), C.ss, .62 * dk);
    for (const m of [-1, 1]) {
      D1.push(path(A.L([[m * .33, .1], [m * .235, .125], [m * .15, .175], [m * .165, .27], [m * .15, .37], [m * .12, .45], [m * .2, .43], [m * .3, .3], [m * .4, .2]])));        // the cheek fallen in under its bone
      D1.push(path(A.L([[m * .34, -.31], [m * .27, -.25], [m * .262, -.17], [m * .3, -.09], [m * .4, -.1], [m * .42, -.3]])));                                                // temple
      LI.push(line(A, [[m * .315, .045], [m * .25, .085], [m * .17, .105], [m * .1, .1]], .03), line(A, [[m * .06, -.205], [m * .13, -.225], [m * .22, -.2], [m * .27, -.15]], .026));   // the bone under the cloth: cheek, brow
      LI.push(line(A, [[m * .045, -.38], [m * .1, -.33], [m * .17, -.31]], .03));
    }
    s += fillD(D1.join(""), C.s, .85) + fillD(LI.join(""), C.l, .85);
    // sockets: three steps down into black
    let sk1 = "", sk2 = "", sk3 = "", rings = "", lids = "";
    SKH.forEach((_, i) => { const [cx, cs] = holeAt(i), z = hsz, m = i ? 1 : -1, tl0 = m * .012;
      if (Math.abs(yaw) > 62 && m === fs && slide < .5) return;
      sk1 += path(ring(A, cx + tl0, cs + .004, .138 * z, .15 * z, seed + 11 + i, .07)); sk2 += path(ring(A, cx, cs, .114 * z, .125 * z, seed + 21 + i, .06)); sk3 += path(ring(A, cx - tl0 * .4, cs + .006, .09 * z, .1 * z, seed + 31 + i, .07));
      for (let j = 0; j < (small ? 1 : k < 340 ? 3 : 5); j++) { const r = 1.02 + j * .13, a0 = (i ? -.5 : 2.4) + jit(seed + i, j, .5), a1 = a0 + 1.5 + h2(seed + i, j + 9) * 1.3; rings += tl(Array.from({ length: 6 }, (_, n) => { const a = lerp(a0, a1, n / 5); return A.at(cx + Math.cos(a) * .118 * z * r, cs + Math.sin(a) * .13 * z * r); }), K(.011 * (1 - j * .13))); }
      lids += tl(Array.from({ length: 7 }, (_, n) => { const a = lerp(3.6, 5.85, n / 6); return A.at(cx + Math.cos(a) * .13 * z, cs + Math.sin(a) * .14 * z); }), K(.02 * z));
    });
    s += fillD(sk1, C.ss, .85) + fillD(sk2, mix(C.ss, C.so, .55)) + fillD(sk3, C.so) + fillD(rings, mix(C.ss, E.ink, .5)) + fillD(lids, E.ink);
    // nose: the cloth lies on the bone and falls into two slits
    s += fillD(line(A, [[-lit * .02, -.1], [-lit * .034, -.02], [-lit * .04, .05], [-lit * .062, .1]], .03), C.ss, .8) + fillD(path(A.L([[-.012, .055], [-.05, .085], [-.056, .122], [-.032, .128], [-.014, .1]])) + path(A.L([[.012, .055], [.045, .085], [.052, .118], [.03, .126], [.013, .1]])), C.so) + fillD(line(A, [[lit * .008, -.08], [lit * .012, 0], [lit * .006, .06]], .02), C.l);
    // THE MOUTH: the cloth is drawn in. rim, throat, folds that run into it, threads that did not tear
    const open = Math.max(.05, mo), hw = (.112 + .052 * Math.min(1, open)) * (1 - .1 * su), top = .186 - .018 * open, bot = .213 + .2 * Math.min(1, open) + .02 * Math.max(0, open - 1), mc = (top + bot) / 2, mh = (bot - top) / 2;
    const RM = (a, r, rr = r) => { const c = Math.cos(a), n = Math.sin(a), sq = n > 0 ? 1 - .22 * n : 1 + .08 * n; return A.at(c * hw * r * sq + .012 * lit, mc + n * mh * rr); };
    const loop = (r, rr, j, n, sd) => Array.from({ length: n }, (_, i) => RM(i / n * 6.283, r * (1 + jit(sd, i, j)), rr * (1 + jit(sd, i, j))));
    const mid = k < 340, N = small ? 9 : mid ? 14 : 21; let fD = "", fL = "", fK = "", inn = "", innL = "";
    for (let i = 0; i < N; i++) {
      const a = (i + .5 * h2(seed, i)) / N * 6.283, up = Math.sin(a) < 0, sd = Math.abs(Math.cos(a)), len = (.5 + 1.15 * h2(seed + 3, i)) * (1 + .5 * su) * (.75 + .55 * sd), r1 = 1.12 + len * .75, r2 = 1.12 + len * (up ? 1.0 : .55);
      const bend = jit(seed + 5, i, .2) + (Math.cos(a) > 0 ? -1 : 1) * (up ? .1 : -.1), pts = [RM(a, .78, .8), RM(a + bend * .3, 1.02), RM(a + bend, lerp(1.02, r1, .5), lerp(1.02, r2, .5)), RM(a + bend * 1.6 + (Math.cos(a) > 0 ? -1 : 1) * (up ? .12 : -.05), r1, r2)];
      (i % 3 === 1 ? (x) => (fL += x) : i % 3 ? (x) => (fD += x) : (x) => (fK += x))(tl(dense(pts, false, 3), K(i % 3 === 1 ? .022 : i % 3 ? .026 : .013) * (.7 + .6 * h2(seed + 7, i)), K(i % 3 ? .012 : .003)));
      if (!mid || (!small && i % 2)) { const g = tl([RM(a + .02, 1.03), RM(a + bend * .2, .88 - .06 * h2(seed, i + 4)), RM(a - bend * .3, .72 - .16 * h2(seed + 9, i) - .14 * su, .78 - .16 * h2(seed + 9, i) - .1 * su)], K(.026), K(.034)); if (i % 3) inn += g; else innL += g; }
    }
    s += fillD(path(loop(1.3, 1.24, .06, 16, seed + 41)), C.s) + fillD(fD, C.ss) + fillD(fL, C.l, .9) + fillD(path(loop(1.1, 1.08, .05, 18, seed + 42)), C.ss) + fillD(path(loop(1, 1, .045, 22, seed + 43)), C.so) + fillD(inn, C.ss) + fillD(innL, C.s) + fillD(fK, mix(C.ss, E.ink, .65));
    if (!small || k > 100) { let th = "", thL = "", thK = "", nT = small ? 3 : k < 330 ? 4 : 6; const vis = sm(.12, .5, open);
      for (let i = 0; i < nT; i++) { const u = (i + .5 + jit(seed + 13, i, .22)) / nT, xa = lerp(-.86, .86, u) - fs * .3 * sm(10, 40, Math.abs(yaw)), xb = xa * .8 + jit(seed + 14, i, .24), ya = -Math.sqrt(Math.max(.06, 1 - xa * xa)) * .98, yb = Math.sqrt(Math.max(.1, 1 - xb * xb)) * (h2(seed + 15, i) > .8 ? .35 : .97), bow = jit(seed + 16, i, .16) - xa * (.02 + .16 * su); const pt = (n) => { const yy = lerp(ya, yb, n), xx = lerp(xa, xb, n) + bow * Math.sin(n * 3.14); return A.at(xx * hw + .012 * lit, mc + yy * mh); };
        const P = [-.1, .02, .12, .28, .5, .72, .88, .98, 1.1].map(pt), f0 = .7 + .7 * h2(seed + 17, i), f2 = .7 + .7 * h2(seed + 18, i), wt = [.06, .042, .019, .0085, .0055, .0085, .02, .044, .062].map((q, n) => K(q * (n < 4 ? f0 : n > 4 ? f2 : 1) * Math.max(.35, vis))), Aa = P.map((p, n) => [p[0] - wt[n] / 2, p[1]]), Bb = P.map((p, n) => [p[0] + wt[n] / 2, p[1]]);
        th += path([...Aa, ...[...Bb].reverse()]); thK += tl(dense(Aa.slice(1, 8), false, 2), w * .42) + tl(dense(Bb.slice(1, 8), false, 2), w * .42); thL += tl(P.slice(1, 7).map((p, n) => [p[0] - wt[n + 1] * .22, p[1]]), K(.006)); }
      s += fillD(th, mix(M.thread, C.base, .55)) + fillD(thK, E.ink) + fillD(thL, C.l); }
    s += fillD(tl(dense([.35, .8, 1.3, 1.8, 2.3, 2.8].map((a) => RM(a, 1.12, 1.13)), false, 2), K(.02)), C.l);   // the lower rim catches the light
    // long folds: from the bones into the mouth, sagging bags under the sockets, the brow, the chin
    let lf = "", lt = ""; const F = (a, wm, w0, w1) => { lf += line(A, a, wm, w0, w1); }, FL = (a, wm) => { lt += line(A, a, wm); };
    for (const m of [-1, 1]) {
      F([[m * .3, .06], [m * .27, .15], [m * .21, .22], [m * (hw + .03), .27]], .017); F([[m * .335, .02], [m * .31, .17], [m * .25, .28], [m * (hw + .012), .35]], .014); F([[m * .2, .1], [m * .175, .15], [m * .14, .185]], .017); F([[m * .285, .24], [m * .22, .33], [m * .13, .4]], .013);
      F([[m * .07, .06], [m * .13, .1], [m * .21, .095], [m * .27, .05]], .012); if (!small) { F([[m * .09, .1], [m * .15, .128], [m * .22, .12]], .009); F([[m * .22, .36], [m * .17, .43], [m * .1, .47]], .012); F([[m * .1, .16], [m * .085, .18], [m * .06, .2]], .012);
        F([[m * .31, -.12], [m * .325, -.02], [m * .345, .06]], .012); F([[m * .29, -.27], [m * .24, -.21], [m * .19, -.2]], .011); FL([[m * .285, .1], [m * .25, .18], [m * .19, .245]], .018); FL([[m * .315, .16], [m * .27, .27], [m * .19, .34]], .014); FL([[m * .13, .43], [m * .08, .465], [m * .02, .475]], .018); }
    }
    F([[-.13, -.265], [-.05, -.25], [.03, -.262], [.12, -.25]], .012); F([[-.03, -.21], [-.022, -.165], [-.03, -.12]], .014); F([[.03, -.215], [.026, -.17], [.032, -.125]], .012); if (!small) { F([[-.17, -.31], [-.06, -.298], [.06, -.31], [.16, -.3]], .01); F([[-.1, -.23], [-.03, -.222], [.05, -.232]], .009); FL([[-.12, -.282], [-.02, -.272], [.09, -.285]], .014); F([[-.02, .455], [.01, .47], [.05, .46]], .01); }
    s += fillD(lt, C.l, .8) + fillD(lf, mix(C.ss, E.ink, .55));
    return s;
  }
  // ---------- the lovely one, out of the same cloth
  function mother(A) {
    let s = ""; const sml = clamp(v.smile), li = lit, brow = mix(C.ss, M.whair, .45), soft = mix(C.base, C.l, .42), shd = mix(C.base, C.s, .62), lipc = mix(M.wlip, C.s, .35);
    s += fillD(path(A.outline(-.5, .5, 14, .02)), soft);
    const e = -li * .1;   // the turned-away side: one soft hard-edged shadow that goes round brow, cheek and chin
    s += fillD(path(A.L([[e - li * .06, -.5], [e - li * .07, -.3], [e - li * .13, -.18], [e - li * .08, -.09], [e - li * .12, .0], [e - li * .14, .1], [e - li * .1, .2], [e - li * .06, .3], [e - li * .02, .4], [e, .53]]).concat(A.L([[-li * .3, .56], [-li * .5, .2], [-li * .5, -.2], [-li * .35, -.55]]))), shd, .5 + .5 * dk);
    let sh = "", lt = "", IKs = "", fold = "";
    for (const m of [-1, 1]) {
      sh += path(A.L([[m * .06, -.085], [m * .1, -.112], [m * .17, -.118], [m * .235, -.09], [m * .25, -.045], [m * .19, -.062], [m * .12, -.06], [m * .075, -.04]]));   // the hollow over the closed eye
      lt += path(A.L([[m * .1, -.052], [m * .15, -.066], [m * .2, -.05], [m * .205, -.028], [m * .15, -.012], [m * .1, -.026]]));                                        // the round of the lid
      lt += path(A.L([[m * .13, .045], [m * .2, .03], [m * .265, .05], [m * .25, .1], [m * .18, .115], [m * .13, .09]]));                                                 // cheek
      IKs += line(A, [[m * .073, -.03], [m * .105, -.012], [m * .152, -.003], [m * .2, -.013], [m * .24, -.036]], .015, .004); fold += line(A, [[m * .08, -.062], [m * .15, -.084], [m * .225, -.06]], .011) + line(A, [[m * .1, .02], [m * .155, .032], [m * .21, .018]], .011);
      fold += line(A, [[m * .055, .13], [m * .098, .17], [m * .128, .225 - .01 * sml]], .008 + .006 * sml);
    }
    s += fillD(sh, shd) + fillD(lt, C.l, .75);
    // brows: only two ridges in the cloth
    let bs = "", bl = ""; for (const m of [-1, 1]) { bs += line(A, [[m * .062, -.118], [m * .12, -.142], [m * .19, -.142], [m * .262, -.105]], .026, .01); bl += line(A, [[m * .07, -.14], [m * .13, -.166], [m * .2, -.164], [m * .25, -.135]], .016); }
    s += fillD(bs, mix(C.s, C.ss, .3)) + fillD(bl, C.l, .8);
    // nose
    s += fillD(path(A.L([[-li * .03, -.1], [-li * .022, -.03], [-li * .018, .05], [-li * .012, .115], [-li * .03, .14], [-li * .07, .135], [-li * .062, .1], [-li * .05, .03], [-li * .062, -.05]])), shd) + fillD(line(A, [[li * .006, -.05], [li * .008, .03], [li * .004, .095]], .024), C.l) + fillD(line(A, [[-.066, .105], [-.074, .13], [-.054, .143]], .01) + line(A, [[.066, .105], [.074, .13], [.054, .143]], .01) + line(A, [[-.048, .144], [-.03, .137], [-.012, .148]], .013) + line(A, [[.048, .144], [.03, .137], [.012, .148]], .013) + line(A, [[-li * .034, -.09], [-li * .026, -.02], [-li * .032, .06]], .007), mix(C.ss, E.ink, .5));
    // mouth
    const rd = clamp(v.round), cw = lerp(.098 + .016 * sml, .062, rd) * (1 - .12 * talk * (1 - sml)), cyy = .262 - .02 * sml * (1 - rd), op = talk, u0 = .262 - .006 * op, lw = .27 + (.062 + .018 * rd) * op;
    const up = [[-cw, cyy], [-cw * .55, .246], [-.022, .234], [0, .241], [.022, .234], [cw * .55, .246], [cw, cyy]], mid = [[cw * .55, u0 + .003], [0, u0 + .005], [-cw * .55, u0 + .003]], lowI = [[cw * .55, lerp(u0 + .005, lw - .008, clamp(op * 3))], [0, lw], [-cw * .55, lerp(u0 + .005, lw - .008, clamp(op * 3))]], low = [[-cw * .6, lw + .022], [0, lw + .038], [cw * .6, lw + .022]];
    s += fillD(path(A.L([...up, ...[...low].reverse()])), lipc) + fillD(path(A.L([[-cw, cyy], [-cw * .5, .247], [0, .243], [cw * .5, .247], [cw, cyy], ...mid])), mix(lipc, C.ss, .4)) + (op > .02 ? fillD(path(A.L([[-cw * .93, cyy + .001], ...[...mid].reverse(), [cw * .93, cyy + .001], ...lowI])), C.so) : "") + fillD(line(A, [[-cw * .4, lw + .02], [0, lw + .026], [cw * .3, lw + .02]], .011), C.l, .8);
    IKs += op > .02 ? line(A, [[-cw, cyy], ...[...mid].reverse(), [cw, cyy]], .011) + line(A, [[-cw, cyy], ...[...lowI].reverse(), [cw, cyy]], .009) : line(A, [[-cw - .012, cyy - .008 * sml], [-cw * .6, u0 + .002], [0, u0 + .005], [cw * .6, u0 + .002], [cw + .012, cyy - .008 * sml]], .013, .008, .008);
    s += fillD(path(A.L([[-.05, lw + .055], [0, lw + .05], [.05, lw + .055], [.03, lw + .072], [-.03, lw + .072]])), shd) + fillD(line(A, [[-.03, .425], [.02, .418], [.06, .43]], .03), C.l, .7);
    s += fillD(IKs, mix(C.ss, E.ink, .72)) + fillD(fold, mix(C.ss, C.s, .3));
    // still cloth: it is stretched from the hood, thin folds at the edges, weave over all, water
    let wf = "", wl = ""; const n = small ? 3 : 7;
    for (const m of [-1, 1]) for (let i = 0; i < n; i++) { const a = -.34 + i / (n - 1) * .7, len = .05 + .07 * h2(seed + 51, i + m * 9), ww = A.W(a); wf += line(A, [[m * ww * 1.02, a - .02], [m * (ww - len * .5), a + .004 + jit(seed, i, .01)], [m * (ww - len), a + .012]], .017); wl += line(A, [[m * ww, a + .012], [m * (ww - len * .4), a + .028], [m * (ww - len * .9), a + .034]], .01); }
    wf += line(A, [[-.06, .47], [-.02, .44], [-.03, .395]], .012) + line(A, [[.055, .475], [.03, .44], [.045, .4]], .01) + line(A, [[-.12, -.36], [-.09, -.29], [-.1, -.21]], .012) + line(A, [[.07, -.37], [.06, -.28], [.09, -.2]], .011);
    if (!small) for (const m of [-1, 1]) { wf += line(A, [[m * .3, -.33], [m * .24, -.25], [m * .16, -.21]], .016) + line(A, [[m * .32, .16], [m * .27, .21], [m * .2, .235]], .016) + line(A, [[m * .3, .24], [m * .25, .31], [m * .17, .345]], .014) + line(A, [[m * .2, .42], [m * .15, .4], [m * .08, .395]], .012); wl += line(A, [[m * .31, .19], [m * .26, .24], [m * .2, .26]], .013) + line(A, [[m * .28, -.3], [m * .22, -.23], [m * .15, -.195]], .012) + line(A, [[m * .27, .29], [m * .22, .34], [m * .16, .37]], .012); }
    s += fillD(wf, C.s) + fillD(wl, C.l);
    if (!small) { let wv = "", wv2 = ""; for (let i = 0; i < 90; i++) { const x = jit(seed + 61, i, .31), l = lerp(-.36, .46, h2(seed + 62, i)), q2 = .012 + .02 * h2(seed + 63, i), a = A.at(x - q2, l), b = A.at(x + q2, l + .002); if (A.seen(Math.abs(x) * fs, l) < .5) continue; const st = `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; if (i % 2) wv += st; else wv2 += st; } s += strokeD(wv, C.s, K(.0045), .75) + strokeD(wv2, C.l, K(.0045), .8); }
    // the two black holes that belong to the skull: they stay where they should not be
    if ((v.holes ?? (v.hood > .6 ? 0 : 1)) > 0) KH.forEach(([a, b], i) => { const hp = kd < 1 && v.slip <= 0 ? holeAt(i) : [a, b], z = lerp(.4, 1, 0) * 1; if (A.seen(hp[0], hp[1]) < .3) return; s += fillD(path(ring(A, hp[0], hp[1], .108 * z, .104 * z, seed + 71 + i, .1, 12)), C.s) + fillD(path(ring(A, hp[0], hp[1], .086 * z, .083 * z, seed + 72 + i, .1, 12)), C.ss) + fillD(path(ring(A, hp[0], hp[1] + .004, .068 * z, .066 * z, seed + 73 + i, .1, 12)), C.so);
      let rr = ""; for (let j = 0; j < (small ? 4 : 8); j++) { const an = j / 8 * 6.283 + jit(seed + i, j, .3), r0 = .074, r1 = .115 + .08 * h2(seed + i, j + 20); rr += tl([A.at(hp[0] + Math.cos(an) * r0, hp[1] + Math.sin(an) * r0), A.at(hp[0] + Math.cos(an + .1) * (r0 + r1) / 2, hp[1] + Math.sin(an + .1) * (r0 + r1) / 2), A.at(hp[0] + Math.cos(an) * r1, hp[1] + Math.sin(an) * r1)], K(.012), K(.012)); } s += fillD(rr, C.ss); });
    return s;
  }

  // ---------- the hood
  const hd = clamp(v.hood), HR0 = [[0, -.385, .43], [.13, -.375, .41], [.245, -.31, .355], [.312, -.19, .28], [.345, -.03, .225], [.35, .14, .19], [.33, .31, .14], [.29, .49, .08]], HR1 = [[0, -.29, .58], [.15, -.285, .56], [.29, -.22, .49], [.39, -.08, .4], [.44, .1, .32], [.455, .28, .26], [.44, .44, .2], [.4, .6, .14]];
  const rimP = HR0.map((p, i) => p.map((c, j) => lerp(c, HR1[i][j], hd) - (j === 2 ? .15 * sm(.75, 1, Math.abs(sy)) * sm(0, 3, i) : 0))), bw = lerp(.085, .095, hd);
  const half = (m, off) => rimP.map(([x, y, z], i) => { const u = i / (rimP.length - 1); return T(P3(m * (x + off * lerp(.15, .95, sm(0, .5, u))), y - off * lerp(1, .05, sm(0, .6, u)), z - off * .45)); });
  const R0 = half(1, 0), L0 = half(-1, 0), R1 = half(1, bw), L1 = half(-1, bw), rimIn = [...L0].reverse().concat(R0.slice(1)), rimOut = [...L1].reverse().concat(R1.slice(1));
  // silhouette of the hood = hull of the head's shell and the rim
  const shell = [], rr = [.432 + .043 * hd, .485 + .045 * hd, .49], cc = [0, -.075 - .015 * hd, -.1];
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, dx = Math.cos(a), dy = Math.sin(a), nx = dx * cy, nz0 = dx * sy, ny = dy * cp, nz = nz0 * cp + dy * sp, l = Math.hypot(nx * rr[0], ny * rr[1], nz * rr[2]) || 1; const p = P3(cc[0] + nx * rr[0] ** 2 / l, cc[1] + (ny - nz0 * sp * 0) * rr[1] ** 2 / l, cc[2] + nz * rr[2] ** 2 / l); if (p[1] < .44) shell.push(T(p)); }
  const HU = hull([...shell, ...rimOut]), hu = resample(HU, small ? 22 : 34);
  const pat = v.pat ?? silkPat(k, seed), sharedPat = !!v.pat;
  let back = sharedPat ? "" : pat.defs, fr = "";
  const inside = path(hu, true, 1), dark = mix(M.silkDD, M.whairS, .6);
  // a wet veil falls from the hood's side by real gravity (screen down)
  let veil = ""; if (v.veil > 0) { const m = v.veilSide, E0 = m < 0 ? L0 : R0, E1 = m < 0 ? L1 : R1; const a = E0[4], b = E1[7], top = E1[3], outP = hu.reduce((z, p) => (p[0] * m > z[0] * m ? p : z), hu[0]), Ln = v.veil * k, xo = outP[0] + m * K(.03), xi = E0[7][0] - m * K(.02), yb = Math.max(outP[1], b[1]) + Ln, sw = v.trail;
    const Lx = (u) => xo + m * K(.05) * Math.sin(u * 3) + sw[0] * u * u * .5, Rx = (u) => lerp(xi, xo - m * K(.27), u ** .7) + sw[0] * u * u * .5, y0 = lerp(top[1], outP[1], .5);
    const edge = [[top[0], top[1]], [outP[0], outP[1]], [Lx(.35), lerp(y0, yb, .35)], [Lx(.7), lerp(y0, yb, .7)], [Lx(1), yb, 1]], tear = []; for (let i = 1; i < 7; i++) tear.push([lerp(Lx(1), Rx(1), i / 7), yb - K(.05) + (i % 2 ? K(.1 + .16 * h2(seed, i)) : -K(.06 * h2(seed, i))), 1]);
    const inE = [[Rx(1), yb - K(.1), 1], [Rx(.7), lerp(y0, yb, .7)], [Rx(.4), lerp(y0, yb, .42)], [E0[7][0], E0[7][1]], [E0[5][0], E0[5][1]]], P = [...edge, ...tear, ...inE]; const fo = []; for (let i = 0; i < (small ? 3 : 7); i++) { const u = (i + .5) / 7; fo.push(tl([[lerp(edge[1][0], inE[4][0], u), y0 + K(.05)], [lerp(Lx(.35), Rx(.4), u) + jit(seed, i, K(.02)), lerp(y0, yb, .35)], [lerp(Lx(.7), Rx(.7), u) + jit(seed, i + 3, K(.02)), lerp(y0, yb, .7)], [lerp(Lx(1), Rx(1), u), yb]], K(.02 + .014 * h2(seed, i)))); }
    const bi = [[E0[5][0], E0[5][1]], [E0[7][0], E0[7][1]], [Rx(.4), lerp(y0, yb, .42)], [Rx(.7), lerp(y0, yb, .7)], [Rx(1), yb - K(.1)]], bo = bi.map((p, i) => [p[0] + m * K(bw), p[1]]);
    veil = form(P, { fill: M.silk, pat: pat.id, w, in: [[path([[Rx(0), y0], [Rx(.4), lerp(y0, yb, .4)], [Rx(1), yb + K(.2)], [lerp(Lx(1), Rx(1), .45), yb + K(.2)], [lerp(Lx(.5), Rx(.5), .55), lerp(y0, yb, .5)]]), M.silkD], [fo.filter((_, i) => i % 2).join(""), M.silkDD], [fo.filter((_, i) => !(i % 2)).join(""), M.silkL, .75]], extra: border(bo, bi, k, { seed: seed + 3 }), rim: v.rim, rimW: K(.03) });
    for (let i = 0; i < 3; i++) veil += water(drip(tear[i * 2][0], tear[i * 2][1], K(.16), K(.016), t, seed + 90 + i), k); }
  back += veil + `<path d="${inside}" fill="${dark}" stroke="${E.ink}" stroke-width="${f1(w)}"/>`;
  // wet hair: a black mass between hood and face, ropes that fall
  if (!behind && v.hair > 0) { let hs = "", hi = ""; const n = small ? 4 : 8; for (const m of [-1, 1]) for (let i = 0; i < n; i++) { const u = i / (n - 1), a = l2(m < 0 ? L0[4] : R0[4], S.at(m * .3, .2), .25 + .5 * h2(seed + m, i)), r = rope([a[0] + jit(seed + m, i, K(.05)), a[1] - K(.05) + K(.1) * u], K((.75 + .85 * h2(seed + 4 + m, i)) * v.hair), K(.06 + .05 * h2(seed + 5 + m, i)), { seed: seed + i * 3 + (m > 0 ? 50 : 0), t, sway: v.trail, out: m * .05 * (u - .3) }); hs += r.d; hi += r.hi; }
    back += fillD(hs, M.whair) + strokeD(hs, E.ink, w * .3) + fillD(hi, M.whairL); }

  const at = {}; const now = (i) => S.at(...holeAt(i));
  if (!behind) {
    const OUT = S.outline(-.5, .5, 20), faceD = path(OUT), layers = [];
    const wave = (u, off = 0) => { const x = lerp(-.42, .42, u); return S.at(x, clamp(front + off + .02 * Math.sin(u * 7 + seed) - .02 * (1 - (2 * u - 1) ** 2) + .012 * Math.sin(u * 17 + seed * 2), -.6, .58)); };
    let face = "";
    if (kd <= 0) face = skull(S); else if (kd >= 1) face = mother(S);
    else {
      const lnP = Array.from({ length: 13 }, (_, i) => wave(i / 12)), dn = rot([0, K(2)], v.roll), sd = rot([K(1.2), 0], v.roll), id = uid("c"), cl = [[lnP[0][0] - sd[0], lnP[0][1] - sd[1]], ...lnP, [lnP[12][0] + sd[0], lnP[12][1] + sd[1]], [lnP[12][0] + sd[0] + dn[0], lnP[12][1] + sd[1] + dn[1]], [lnP[0][0] - sd[0] + dn[0], lnP[0][1] - sd[1] + dn[1]]];
      face = skull(S) + `<clipPath id="${id}"><path d="${poly(cl)}"/></clipPath><g clip-path="url(#${id})">${mother(S)}</g>`;
      // the travelling fold: a thick wet roll, and what it pushes up in front of it
      const act = Math.min(1, kd * 5, (1 - kd) * 5), n = 14, th = (u) => (.03 + .022 * Math.sin(u * 5 + seed) + .012 * Math.sin(u * 13)) * act + .008, band = (o0, o1) => [...Array.from({ length: n + 1 }, (_, i) => wave(i / n, -o0(i / n))), ...Array.from({ length: n + 1 }, (_, i) => wave(1 - i / n, -o1(1 - i / n)))];
      let up = "", upl = "", upk = "", rl = "", rk = "";
      for (let i = 0; i < (small ? 7 : 17); i++) { const u = (i + .5) / 17 * (small ? 17 / 7 : 1), sp = (u - .5), xx = lerp(-.42, .42, u), l = (.09 + .16 * h2(seed + 31, i)) * (slide < .6 && front < .3 && Math.abs(Math.abs(xx) - .165) < .13 ? .25 : 1), q = tl([wave(u, -.02), wave(u + sp * .12, -.02 - l * .5), wave(u + sp * .34, -.02 - l)], K(.024 * act), K(.026 * act)); if (i % 3 === 0) upl += q; else if (i % 3 === 1) up += q; else upk += tl([wave(u, -.03), wave(u + sp * .1, -.02 - l * .4), wave(u + sp * .25, -.02 - l * .8)], K(.01 * act), K(.012 * act)); }
      for (let i = 0; i < (small ? 5 : 12); i++) { const u = (i + .3 + .5 * h2(seed + 32, i)) / 12 * (small ? 12 / 5 : 1); (i % 2 ? (x) => (rl += x) : (x) => (rk += x))(tl([wave(u - .035, -th(u) * 1.7), wave(u, -th(u) * .8), wave(u + .05, -.002)], K(.014 * act), K(.004))); }
      face += fillD(up, C.ss) + fillD(upk, E.ink, .85) + fillD(upl, C.l) + fillD(path(band(() => -.035, (u) => th(u))), C.ss, .75) + fillD(path(band(() => -.004, (u) => th(u) * 2)), C.base) + fillD(path(band(() => -.004, (u) => th(u) * .7)), C.s) + fillD(path(band((u) => th(u) * 1.45, (u) => th(u) * 1.85)), C.l) + fillD(rk, C.ss) + fillD(rl, C.l, .9)
        + fillD(tl(Array.from({ length: n + 1 }, (_, i) => wave(i / n, .002)), K(.014)) + tl(Array.from({ length: n + 1 }, (_, i) => wave(i / n, -th(i / n) * 2)), K(.011)), E.ink);
    }
    // points of cold light
    const pts = (p, sz) => { const r = K(.0135 * pn.size * sz), a = [p[0] + pn.look[0] * K(.035), p[1] + pn.look[1] * K(.035)]; return `<circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="${f1(r * 1.5)}" fill="${E.pointG}" opacity=".28"/><circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="${f1(r)}" fill="${E.point}"/>`; };
    let points = ""; if (pn.on > 0) { const pq = [0, 1].map((i) => { const h = holeAt(i); return S.seen(h[0], h[1]) > .45 && !(Math.abs(yaw) > 62 && (i ? 1 : -1) === fs) ? pts(now(i), lerp(1, .72, slide)) : ""; }).join(""); points = pn.on >= 1 ? pq : `<g opacity="${f1(pn.on * 10) / 10}">${pq}</g>`; }
    // shadow of the hood on the brow; deep hood: everything above the cheekbones is gone in black
    const sl = lerp(-.3, .0, hd), shade = hd > .3 ? "" : ""; const cast = path([T([-.7, -1]), T([-.6, sl + .1]), S.at(-.45, sl + .1 + .06 * hd), S.at(-.3, sl + .035 + .05 * hd), S.at(-.17, sl - .005 + .05 * hd), S.at(0, sl - .03), S.at(.17, sl - .005 + .05 * hd), S.at(.3, sl + .035 + .05 * hd), S.at(.45, sl + .1 + .06 * hd), T([.6, sl + .1]), T([.7, -1])]);
    // hair on the brow, parted, wet
    const hl = [-.36, -.28, -.2, -.13, -.06, 0, .06, .13, .2, .28, .36], HB = [S.at(-.45, -.55)]; hl.forEach((x, i) => { HB.push(S.at(x, -.345 + Math.abs(x) * .5 + (i % 2 ? .012 : -.004))); }); HB.push(S.at(.45, -.5), S.at(0, -.5));
    let st = "", sth = ""; const nS = small ? 3 : 7, far = fs; const lock = (Q, w0, wm, seed2) => { const q = dense(Q, false, 3); st += tl(q, K(wm), K(w0), 0); sth += tl(q.slice(1, -3).map((p) => [p[0] - K(wm * .16), p[1]]), K(wm * .2)); };
    for (let i = 0; i < nS; i++) { const m = i % 3 === 2 ? far : -far, x = m * (.06 + .2 * h2(seed + 80, i)), w1 = jit(seed + 86, i, .03), e = m * (.27 + .06 * h2(seed + 82, i)), le = lerp(-.12, .2, h2(seed + 83, i)); if (m === far && i > 3 || m !== far && (kd > .5 || v.slip > 0)) continue; lock([S.at(x, -.36 + Math.abs(x) * .4), S.at(lerp(x, e, .35) + w1, lerp(-.33, le, .22)), S.at(lerp(x, e, .8) - w1 * .6, lerp(-.33, le, .55)), S.at(e + w1 * .4, le)], .03, .013 + .012 * h2(seed + 85, i)); }
    for (const m of [-1, 1]) for (let i = 0; i < (small ? 1 : m === far ? 2 : 4); i++) { const a = S.at(m * (.3 + .012 * i), -.27 + i * .04), b = S.at(m * (.33 + .02 * i), -.1 + .07 * i), c = S.at(m * (.345 + .015 * i), .1 + .06 * i), l = K(.22 + .5 * h2(seed + m, i)), jx = jit(seed + m, i, K(.05)); lock([a, b, c, [c[0] + jx * .4 + K(.015) * m, c[1] + l * .5], [c[0] + jx + v.trail[0] * .3, c[1] + l]], .03, .05 - .009 * i); }
    const FI = uid("f");
    fr += `<defs><path id="${FI}" d="${faceD}"/><clipPath id="${FI}c"><use href="#${FI}"/></clipPath></defs><use href="#${FI}" fill="${C.base}"/><g clip-path="url(#${FI}c)">${face}${fillD(cast, hd > .3 ? C.so : C.ss, hd > .3 ? sm(.3, .7, hd) * .97 : .8)}${hd > .3 && hd < 1 ? fillD(cast, C.ss, (1 - sm(.3, .7, hd)) * .8) : ""}</g><use href="#${FI}" fill="none" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
    if (v.slip > 0) { fr += points; points = ""; fr += splitMask({ ...v, u: v.slip, S: make(() => 1), mother, T, K, dots: pn.on > 0 && v.slip < .15 ? (P) => `<g opacity="${f1((1 - v.slip / .15) * 10) / 10}">${P.map((p) => pts(p, .72)).join("")}</g>` : null }); }
    fr += fillD(path(HB), M.whairS) + fillD(st, M.whair) + fillD(sth, M.whairL) + points;
    // water runs off the chin
    if (v.drip > 0 && v.slip < .05) { let wd = ""; const ps = [[-.1, .47], [-.045, .5], [.03, .505], [.09, .47], [.17, .4], [-.2, .35]]; ps.slice(0, small ? 3 : 6).forEach(([x, s], i) => { const p = S.at(x, s); wd += drip(p[0], p[1] - K(.012), K((.1 + .26 * h2(seed + 95, i)) * v.drip), K(.013 + .008 * h2(seed + 96, i)), t, seed + 97 + i); });
      if (k > 230 && hd < .3) { const m = -fs, L1 = [[[-.06, -.35], [-.1, -.25], [-.19, -.13], [-.275, .0], [-.262, .15], [-.19, .3], [-.13, .43]], [[-.19, -.13], [-.1, -.105], [-.045, -.15]], [[.11, -.31], [.065, -.2], [.05, -.06], [.075, .06], [.115, .1]], [[-.262, .15], [-.18, .2], [-.15, .31]], [[.08, .3], [.1, .38], [.06, .46]]]; fr += fillD(L1.map((a, i) => line(S, a.map(([x, s]) => [x * -m, s]), .0085, .002, .006)).join(""), M.dripL, .42); }
      if (!small) { let rn = ""; for (let i = 0; i < 4; i++) { const p = S.at(...[[-.14, .1], [.24, .07], [-.05, -.24], [.05, .36]][i]); rn += run(p, K(.1 + .1 * h2(seed + 98, i)), K(.012), seed + i); } fr += fillD(rn, M.dripL, .5); } fr += water(wd, k); }
    // ---- hood front: the shell with the face cut out of it
    const face2 = (P, m) => m === far ? P.map((p, i) => { const s = [-.4, -.36, -.28, -.17, -.02, .14, .3, .46][i], h = S.horizon(clamp(s, -.5, .5)), q0 = T([(m > 0 ? h.r[0] : h.l[0]) + m * .02, h[m > 0 ? "r" : "l"][1]]), a = rot([p[0] - X0, p[1] - Y0], -v.roll), b = rot([q0[0] - X0, q0[1] - Y0], -v.roll); return i > 2 && b[0] * m > a[0] * m ? q0 : p; }) : P;
    const LL = face2(L0, -1), RR = face2(R0, 1), dn = rot([0, K(1.1)], v.roll), open = [...LL].reverse().concat(RR.slice(1)).map((p, i, A) => i === 0 || i === A.length - 1 ? [p[0], p[1], 1] : p), cut = [[LL[7][0] + dn[0], LL[7][1] + dn[1], 1], ...open, [RR[7][0] + dn[0], RR[7][1] + dn[1], 1]];
    fr += hoodCloth(inside, path(cut));
  } else fr += hoodCloth(inside, "");
  // G(u, v) on the hood: u along the rim (0 = her near side, bottom .. .5 top .. 1 far side), v 0 at the rim .. 1 at the silhouette: long folds run along the rim
  function hoodCloth(d, opened) {
    const mid0 = rimIn.reduce((z, p) => [z[0] + p[0] / rimIn.length, z[1] + p[1] / rimIn.length], [0, 0]), sh0 = rot([sy * K(.3), 0], v.roll), O = opened ? [mid0[0] + sh0[0], mid0[1] + sh0[1]] : T([0, .1]), RO = opened ? (fs > 0 ? rimOut : [...rimOut].reverse()) : null;
    const hit = (p) => { const dx = p[0] - O[0], dy = p[1] - O[1]; let best = 1; for (let i = 0; i < hu.length; i++) { const a = hu[i], b = hu[(i + 1) % hu.length], ex = b[0] - a[0], ey = b[1] - a[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-6) continue; const tt = ((a[0] - O[0]) * ey - (a[1] - O[1]) * ex) / den, w0 = ((a[0] - O[0]) * dy - (a[1] - O[1]) * dx) / den; if (tt > 0 && w0 >= 0 && w0 <= 1) best = Math.max(best, tt); } return [O[0] + dx * best, O[1] + dy * best]; };
    const G = (u, q0) => { let a; if (RO) { const q = clamp(u) * (RO.length - 1), j = Math.min(RO.length - 2, Math.floor(q)); a = l2(RO[j], RO[j + 1], q - j); } else { const an = lerp(2.6, 6.8, u); a = T([Math.cos(an) * .06 * -fs, .1 + Math.sin(an) * .06]); } const e = hit(a); return [lerp(a[0], e[0], q0), lerp(a[1], e[1], q0)]; };
    const fo = [], fl = [], fk = [], n = small ? 7 : 17, wv = (u, i) => .035 * Math.sin(u * 9 + i * 2.1);
    for (let i = 0; i < n; i++) { const q0 = .07 + .88 * (i + .5) / n, u0 = .02 + .62 * h2(seed + 33, i) * (i % 4 === 3 ? 1.2 : 1), ln = .2 + .34 * h2(seed + 34, i), dr = jit(seed + 35, i, .1), L = Array.from({ length: 6 }, (_, j) => { const u = u0 + ln * j / 5; return G(u, clamp(q0 + dr * j / 5 + wv(u, i), .02, .97)); }); (i % 3 === 0 ? fl : i % 3 === 1 ? fo : fk).push(tl(L, K((i % 3 === 2 ? .013 : .024) * (.6 + .9 * h2(seed + 36, i))), K(.004))); }
    if (!small) for (let i = 0; i < 9; i++) { const u = .04 + .1 * i, q0 = .02 + .1 * h2(seed + 37, i); fo.push(tl([G(u, q0), G(u + .02, q0 + .1), G(u + .05, q0 + .2 + .12 * h2(seed + 38, i))], K(.02), K(.018))); }   // gathers where the border holds the cloth
    const S1 = [], S2 = []; for (let j = 0; j <= 9; j++) { const u = j / 9 * .62; S1.push(G(u, clamp(.2 + .95 * (u / .62) ** 1.6 + .09 * Math.sin(u * 17 + seed), 0, 1.2))); } const E1 = [], E2 = []; for (let j = 0; j <= 6; j++) { E1.push(G(.62 - .62 * j / 6, 1.35)); }
    for (let j = 0; j <= 7; j++) { const u = j / 7 * .4; S2.push(G(u, clamp(.52 + .62 * (u / .4) ** 1.5 + .08 * Math.sin(u * 23 + 2), 0, 1.2))); } for (let j = 0; j <= 5; j++) E2.push(G(.4 - .4 * j / 5, 1.35));
    const F2 = []; for (let j = 0; j <= 5; j++) F2.push(G(1 - .3 * j / 5, .15 + .9 * (j / 5) ** 2)); for (let j = 0; j <= 4; j++) F2.push(G(.7 + .3 * j / 4, 1.35));
    const hi = tl([.36, .44, .52, .6, .66].map((u, i) => G(u, .52 + wv(u, 1))), K(.075)) + tl([.4, .48, .55].map((u) => G(u, .78)), K(.04));
    if (!opened) { fo.length = fl.length = fk.length = 0; for (let i = 0; i < (small ? 8 : 18); i++) { const u = (i + .5) / (small ? 8 : 18) * 2 - 1, q = tl([T([u * .12, -.5]), T([u * .34, -.28]), T([u * .43 + jit(seed, i, .02), .05]), T([u * .4, .46])], K(.012 + .026 * h2(seed + 34, i)), 0, K(.014)); (i % 3 === 0 ? fl : i % 3 === 1 ? fo : fk).push(q); } S1.length = E1.length = S2.length = E2.length = F2.length = 0; S1.push(T([.1 * -lit, -.6]), T([.2 * -lit, -.2]), T([.12 * -lit, .1]), T([.2 * -lit, .6]), T([.8 * -lit, .6]), T([.8 * -lit, -.6])); S2.push(T([.3 * -lit, -.4]), T([.36 * -lit, 0]), T([.3 * -lit, .6]), T([.8 * -lit, .6]), T([.8 * -lit, -.6])); }
    let rn = ""; if (!small) for (let i = 0; i < 6; i++) { const p = G(.12 + .6 * h2(seed + 39, i), .3 + .55 * h2(seed + 40, i)); rn += run(p, K(.12 + .16 * h2(seed + 41, i)), K(.013), seed + i); }
    return form(hu, { d, cut: opened, fill: M.silk, pat: pat.id, w, in: [[path([...S1, ...E1]) + (F2.length ? path(F2) : ""), M.silkD], [path([...S2, ...E2]), mix(M.silkD, M.silkDD, .55)], [hi, M.silkL, .5], [fo.join(""), M.silkDD], [fl.join(""), M.silkL], [fk.join(""), E.ink, .8], [rn, M.dripL, .5]], extra: opened ? border(rimOut, rimIn, k, { seed }) : "", rim: v.rim, rimW: K(.03), Q: hu });
  }
  const c3 = (x, s) => S.at(x, s);
  Object.assign(at, { face: c3(0, .05), mouth: c3(0, .28), forehead: c3(0, -.24), hole1: now(0), hole2: now(1), chin: c3(0, .5), crown: T([0, -.5]), nape: T(P3(0, .3, -.4)), hoodBack: hu.reduce((z, p) => ((p[0] - X0) * fs < (z[0] - X0) * fs ? p : z), hu[0]), rimL: L0[7], rimR: R0[7], hull: hu });
  if (v.log) logHead({ owner: v.owner ?? "witch", head: [X0, Y0], rot: v.roll, headH: k, headW: .9 * k, jaw: at.chin, neckTop: at.nape, neckBase: v.neckBase ?? at.nape, k: 1, view: Math.abs(yaw) > 112 ? "back" : Math.abs(yaw) > 45 ? "side" : "front", hidden: true });
  return { back, front: fr, at };
}
const CR = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
function hull(P) { const S = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), H = (L) => { const h = []; for (const p of L) { while (h.length > 1 && CR(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...H(S), ...H([...S].reverse())].map((p) => [p[0], p[1]]); }
function resample(P, n) { const Q = [...P, P[0]], S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + dist(Q[i], Q[i - 1])); const L = S[S.length - 1], o = []; let j = 0; for (let i = 0; i < n; i++) { const s = i / n * L; while (S[j + 1] < s) j++; o.push(l2(Q[j], Q[j + 1], (s - S[j]) / ((S[j + 1] - S[j]) || 1))); } return o; }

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
// finger({ tip, base, k, bend (-1..1: which way the two soft bends go), drops, dust, t }) -> svg.  chalk white from the knuckle to the worn tip
export function finger({ tip, base, k, unroll = 1, bend = 1, drops = 0, dust = 0, t = 0, seed = 1, cx = null, ink = 1, size = 1 } = {}) {
  const L = dist(tip, base), a = Math.atan2(tip[1] - base[1], tip[0] - base[0]) / D, q = (u, o) => { const r = rot([L * u, L * o * bend], a); return [base[0] + r[0], base[1] + r[1]]; }, z = k * size, w = inkW(k) * ink;
  let C = cx ?? [q(-.1, .035), q(0, 0), q(.2, -.062), q(.39, -.108), q(.47, -.106), q(.6, -.082), q(.71, -.054), q(.77, -.04), q(.9, -.015), q(1, 0)];
  if (unroll < 1) { const e = 1 - unroll, S = C.slice(1), o = [C[0], C[1]]; let p = C[1]; for (let i = 1; i < S.length; i++) { const d0 = Math.atan2(S[i][1] - S[i - 1][1], S[i][0] - S[i - 1][0]) / D, l = dist(S[i], S[i - 1]) * lerp(1, .62, e), an = d0 + (o.curl ?? 1) * bend * e * (40 + 330 * (i / S.length) ** 1.1); const r = rot([l, 0], an); p = [p[0] + r[0], p[1] + r[1]]; o.push(p); } C = o; }
  const U = tube(C, [.074, .076, .068, .063, .067, .057, .05, .054, .046, .041, .034].map((v) => v * z), { m: 6 }), P = [...Array.from({ length: 13 }, (_, i) => U.at(i / 12 * .985, -1)), U.at(1.012, -.5), U.at(1.02, .4), ...Array.from({ length: 13 }, (_, i) => U.at(.985 - i / 12 * .985, 1))];
  const sd = Math.abs(a) > 90 ? -1 : 1, sh = [...Array.from({ length: 9 }, (_, i) => U.at(i / 8, sd * (-.16 + .1 * Math.sin(i * 1.7)))), ...Array.from({ length: 9 }, (_, i) => U.at(1 - i / 8, -1.2 * sd))];
  let s = form(P, { fill: M.fing, w, in: [[path(sh), M.fingS], [tl(U.line(.415, -.98 * sd, .445, -.3 * sd, 4), .014 * z, .014 * z) + tl(U.line(.72, -.98 * sd, .745, -.35 * sd, 4), .012 * z, .012 * z), M.fingD], [tl(U.line(.86, -.5 * sd, .985, -.35 * sd, 4), .012 * z), M.fingD, .8]] });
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

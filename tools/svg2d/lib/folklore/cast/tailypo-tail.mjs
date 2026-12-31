// The Tailypo's TAIL and the HAIR in the soup (A2, 23 Dec 2026). Truth: key-I8. Also the coat painter the whole bodies use (coat, tubeP, hairs).
// ============================== USAGE ==============================
//   import * as TT from "./tailypo-tail.mjs";      call TP.mood() first; every colour comes from TP.M
//   tail(points | o)  -> { svg, shadow, at: { line (the centre points), root, tip, mid, near(x, y) -> [x, y, s] } }     shadow = draw it before the tail, on the floor or cloth it lies on
//      o.mode "feel"  (6a, 6b) alive like an arm out of the gap: { root: [x, y], l: length px, w: half width px (0.062 l), out 0..1 (how much of it is out), ang [deg ...] directions root -> tip (-90 up, 0 right; FEEL = the poses,
//                      lagged([[time, pose], ...], t, lag) moves through them with the tip late), wave deg (runs root -> tip all the time, 7), floor y (where its shadow lies; left out = none), dark -1 | 1 (which side is in shadow) }
//      o.mode "cut"   (6b end, 6c) lies on the boards, only fur: { x, y (its middle), l, w, curl 0..1 (the tip rolls in) or curlAt(s) (the same per place s 0 root .. 1 tip: lets the tip lag), ang deg (0 = flat), t }
//      o.mode "strip" (26, 28a, 29) the same tail, younger: softer, shinier: { pts: [[x, y] ... root (under the cloth) -> tip], w, tight 0..1 (wavy -> pulled straight), tipLift 0..1 (the last fifth rises and falls: thump), wag deg, t }
//                      w = its half width with the fur; the last quarter thins to a point. The root is a round end in fur: lay the first 70 px under a lip of cloth. Points from PL work as they are (UNDER.tail; PINCH.path runs tip -> root: pass it reversed).
//      common: young 0..1 (strip: 1), light: { c: [dx, dy] towards the cold light, w: [dx, dy] towards the fire, ca, wa 0..1 }, seed
//   feelAt(t, { t0, blow, root, l })  -> the o of "feel" for shot 6b: out of the gap, rears up, pats twice, finds the crumb (put it where the tip is), curls round it. After t = blow draw mode "cut" with cutAt(t - blow).
//   hair(o)  one long black hair with a bright rim: hangs: { x, y, l, t, amp px (swing), w (3.2) } | pulled: { x, y, to: [x, y], sag px } | grows: change l. shine 0..1 = where light runs along it (null = none), back: "#.." a pale line round it when it must read on dark
//   -- the painter, for tailypo-body.mjs --
//   coat(P, o)  P = closed control points [x, y, amp px (fur length), flow 1 | -1 (clumps lean along the point order or against)]: fur silhouette in cel tones with ink, shadow side, lit plane, thin rims
//      o: { k (px per hh), sh: [dx, dy] shadow width px, hi: [dx, dy] lit plane, light, seed, open: [i0, i1] (control points between which no ink and no rim is drawn), every, cols: { base, lit, dark }, inner: svg clipped into the shape, rim 0..1 }
//   tubeP(C, o) centre line [x, y, half width, fur left, fur right] -> control points + open range for coat     hairs(list) tapered single hairs [x, y, dx, dy, w]
import * as TP from "../../legend-tp-look.mjs";
import { sample } from "./kun-hands.mjs";
const { M, E, hash, clamp, lerp, mix } = TP;
export const D = Math.PI / 180, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ramp = (t, a, b) => ease((t - a) / (b - a));
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q); };
export const LIGHT = { c: [-0.78, -0.62], w: [0.97, 0.24], ca: 1, wa: 0.8 };
const unit = ([x, y]) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
// Catmull-Rom over any number of columns
export function spline(P, st = 4, closed = false) {
  const N = P.length, m = P[0].length, out = [], at = (i) => closed ? P[(i + N) % N] : P[clamp(i, 0, N - 1)];
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u, r = []; for (let q = 0; q < m; q++) r.push(q < 2 ? 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3) : lerp(b[q], c[q], u)); out.push(r); } }
  if (!closed) out.push(P[N - 1].slice()); return out;
}
// one tapered hair, filled
export const sliver = (x, y, dx, dy, w, bow = 0.12) => { const nx = -dy, ny = dx, l = Math.hypot(dx, dy) || 1, a = w / l; return `M${f1(x - nx * a / 2)} ${f1(y - ny * a / 2)}Q${f1(x + dx * .5 + nx * (bow - a / 2))} ${f1(y + dy * .5 + ny * (bow - a / 2))} ${f1(x + dx)} ${f1(y + dy)}Q${f1(x + dx * .5 + nx * (bow + a / 2))} ${f1(y + dy * .5 + ny * (bow + a / 2))} ${f1(x + nx * a / 2)} ${f1(y + ny * a / 2)}Z`; };
export const hairs = (L, col, op = 1) => L.length ? `<path d="${L.map((h) => sliver(...h)).join("")}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>` : "";
export const needle = (x, y, a, l) => { const c = Math.cos(a * D), s = Math.sin(a * D), c2 = Math.cos((a + 12) * D), s2 = Math.sin((a + 12) * D); return hairs([[x, y, c * l, s * l, Math.max(1.6, l * .05), .05], [x, y, c2 * l * .86, s2 * l * .86, Math.max(1.4, l * .045), .05]], mix(M.needle, M.skinB, .46)); };
// a centre line with half widths -> closed control points for coat. fur left / right in px; flow toward the end
export function tubeP(C, { tip = "round", root = "open" } = {}) {
  const N = C.length, L = [], R = [];
  for (let i = 0; i < N; i++) { const a = C[Math.max(0, i - 1)], b = C[i], c = C[Math.min(N - 1, i + 1)], t0 = unit(i ? [b[0] - a[0], b[1] - a[1]] : [c[0] - b[0], c[1] - b[1]]), t1 = unit(i < N - 1 ? [c[0] - b[0], c[1] - b[1]] : [b[0] - a[0], b[1] - a[1]]), t = unit([t0[0] + t1[0] + 1e-6, t0[1] + t1[1]]), w = b[2];
    L.push([b[0] + t[1] * w, b[1] - t[0] * w, b[3] ?? 0, 1]); R.push([b[0] - t[1] * w, b[1] + t[0] * w, b[4] ?? b[3] ?? 0, -1]); }
  const z = C[N - 1], y = C[N - 2], a = unit([z[0] - y[0], z[1] - y[1]]), cap = tip === "round" ? [[z[0] + a[0] * z[2] * .9, z[1] + a[1] * z[2] * .9, (z[3] ?? 0), 1]] : [];
  const P = [...L, ...cap, ...R.reverse()]; P.open = root === "open" ? [P.length - 1, P.length] : null; return P;
}
export function coat(P, o = {}) {
  const st = 4, S = spline(P, st, true), N = S.length, ev = o.every ?? 2, seed = o.seed ?? 1, k = o.k ?? 250, lt = { ...LIGHT, ...o.light }, C = { base: M.fur, lit: M.furL, dark: M.furD, ...o.cols }, iw = o.ink ?? Math.max(2.6, k * .018), lay = o.lay ?? .55;
  let ar = 0; for (let i = 0; i < N; i++) { const a = S[i], b = S[(i + 1) % N]; ar += a[0] * b[1] - b[0] * a[1]; } const sg = ar > 0 ? 1 : -1;
  const op0 = o.open ?? P.open, op = op0 ? (Array.isArray(op0[0]) ? op0 : [op0]) : [], isOpen = (i) => op.some((q) => i / st >= q[0] - .01 && i / st < q[1] - .01), stops = op.flatMap((q) => [q[0] * st, q[1] * st]);
  let d = `M${f1(S[0][0])} ${f1(S[0][1])}`, di = "", pen = false, rc = "", rw = ""; const lc = unit(lt.c), lw = unit(lt.w), rimW = (o.rimW ?? k * .017);
  const nrm = S.map((p, i) => { const a = S[(i + N - 1) % N], b = S[(i + 1) % N], t = unit([b[0] - a[0], b[1] - a[1] + 1e-6]); return [t[1] * sg, -t[0] * sg]; }), smooth = new Array(N).fill(false);
  // slow noise: where a light line swells, thins and breaks off
  const slow = (i, c) => { const q = i / 9 + c * 5.3, a = Math.floor(q), f = q - a; return lerp(hash(seed * 5 + a, 61 + c), hash(seed * 5 + a + 1, 61 + c), f * f * (3 - 2 * f)); };
  // clumps of uneven size: the pattern hangs on the point numbers, so nothing crawls when the shape moves
  for (let i = 0, c = 0, sp; i < N; i += sp, c++) {
    sp = ev * (1 + Math.floor(hash(seed * 3 + c, 29) * (o.vary ?? 2.6))); for (const q of stops) if (i < q && i + sp > q) sp = q - i; if (i + sp > N) sp = N - i;
    const a = S[i], b = S[(i + sp) % N], m = S[(i + (sp >> 1)) % N], t = unit([b[0] - a[0], b[1] - a[1]]), nx = t[1] * sg, ny = -t[0] * sg, h = hash(seed * 7 + c, 3), len = Math.hypot(b[0] - a[0], b[1] - a[1]), A = (h < .2 ? .1 : .35 + h * .95) * m[2] * (sp > ev ? 1.15 : .8), fl = m[3] >= 0 ? 1 : -1;
    let sgm = "", tip = null;
    if (A < 1.1) { for (let j = i; j < i + sp; j++) { smooth[j] = true; const p = S[(j + 1) % N]; sgm += `L${f1(p[0])} ${f1(p[1])}`; } }
    else { const lean = A * (.85 + .7 * hash(seed + c, 11)), e = fl > 0 ? b : a; tip = [e[0] + nx * A * lay + t[0] * lean * fl, e[1] + ny * A * lay + t[1] * lean * fl];
      const far = [(a[0] + b[0]) / 2 + nx * A * lay * .62, (a[1] + b[1]) / 2 + ny * A * lay * .62], nr = [e[0] + nx * A * .1 + t[0] * lean * .2 * fl, e[1] + ny * A * .1 + t[1] * lean * .2 * fl];
      sgm = fl > 0 ? `Q${f1(far[0])} ${f1(far[1])} ${f1(tip[0])} ${f1(tip[1])}Q${f1(nr[0])} ${f1(nr[1])} ${f1(b[0])} ${f1(b[1])}` : `Q${f1(nr[0])} ${f1(nr[1])} ${f1(tip[0])} ${f1(tip[1])}Q${f1(far[0])} ${f1(far[1])} ${f1(b[0])} ${f1(b[1])}`; }
    d += sgm; if (isOpen(i)) { pen = false; for (let j = i; j < i + sp; j++) smooth[j] = false; continue; }
    if (!pen) { di += `M${f1(a[0])} ${f1(a[1])}`; pen = true; } di += sgm;
    if (o.rim === 0 || !tip) continue;
    for (const [L, who, am] of [[lc, 0, lt.ca], [lw, 1, lt.wa]]) { const q = nx * L[0] + ny * L[1]; if (q < .3 || am <= 0 || slow(i, who) < .34) continue;
      const e = iw * .5, w = rimW * am * (o.rim ?? 1) * clamp((q - .22) * 1.7, .3, 1) * (.6 + .6 * hash(seed + c, 23)), pt = (p, z, s = 0) => `${f1(p[0] - nx * z + t[0] * s)} ${f1(p[1] - ny * z + t[1] * s)}`, mid = [(a[0] + b[0]) / 2 + nx * A * lay * .6, (a[1] + b[1]) / 2 + ny * A * lay * .6], [p0, p1] = fl > 0 ? [a, b] : [b, a], T = [lerp(p1[0], tip[0], .62), lerp(p1[1], tip[1], .62)];
      const s = `M${pt(p0, e)}Q${pt(mid, e)} ${pt(T, e * .5)}Q${pt(mid, e + w * 1.7)} ${pt(p0, e + w * .5)}Z`; if (who) rw += s; else rc += s; }
  }
  // along smooth skin the light is one long line that swells and thins
  if (o.rim !== 0) for (const [L, who, am] of [[lc, 0, lt.ca], [lw, 1, lt.wa]]) { if (am <= 0) continue; let A = [], B = []; const flush = () => { if (A.length > 2) { const s = "M" + [...A, ...B.reverse()].map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z"; if (who) rw += s; else rc += s; } A = []; B = []; };
    for (let i = 0; i <= N; i++) { const j = i % N, [nx, ny] = nrm[j], q = nx * L[0] + ny * L[1], w = smooth[j] ? rimW * am * (o.rim ?? 1) * clamp((q - .12) * 1.7) * clamp((slow(i, who) - .22) * 2.2) * 1.15 : 0; if (w < rimW * .06) { flush(); continue; } const e = iw * .5, p = S[j]; A.push([p[0] - nx * e, p[1] - ny * e]); B.push([p[0] - nx * (e + w), p[1] - ny * (e + w)]); } flush(); }
  d += "Z"; const id = TP.uid("c"), sh = o.sh ?? [k * .06, k * .03], hi = o.hi ?? null, u = (dx, dy, f) => `<use href="#${id}" x="${f1(-dx)}" y="${f1(-dy)}" fill="${f}"/>`;
  return { d, id, svg: `<defs><path id="${id}" d="${d}"/><clipPath id="${id}k"><use href="#${id}"/></clipPath></defs><g clip-path="url(#${id}k)"><use href="#${id}" fill="${C.dark}"/>${u(sh[0], sh[1], C.base)}${hi ? u(hi[0], hi[1], C.lit) : ""}${o.inner ?? ""}</g>` +
    `<path d="${di}" fill="none" stroke="${o.inkCol ?? M.furD}" stroke-width="${f1(iw)}" stroke-linejoin="round" stroke-linecap="round"/>` + (rc ? `<path d="${rc}" fill="${lt.cc ?? M.rimC}"/>` : "") + (rw ? `<path d="${rw}" fill="${lt.wc ?? M.rimW}"/>` : "") + (o.over ?? "") };
}

// ---------- centre lines
const lenOf = (P) => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };
export function resample(P, n) { const T = lenOf(P), out = []; let i = 1, acc = 0; for (let j = 0; j <= n; j++) { const want = T * j / n; for (;;) { const s = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (acc + s >= want - 1e-6 || i === P.length - 1) { const u = s ? clamp((want - acc) / s) : 0; out.push([lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)]); break; } acc += s; i++; } } return out; }
// the living tail is posed by DIRECTIONS (deg, screen: -90 up, 0 right, 90 down), root -> tip, any number of knots: a soft line of constant length that cannot break. sq < 1 = it lies on the floor (heights shrink)
const NL = 56, cat = (K, s) => { const n = K.length - 1, q = clamp(s) * n, i = Math.min(n - 1, Math.floor(q)), u = q - i, g = (j) => K[clamp(j, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); };
const relax = (P, k) => { for (let q = 0; q < k; q++) P = P.map((p, i) => i && i < P.length - 1 ? [(P[i - 1][0] + 2 * p[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * p[1] + P[i + 1][1]) / 4] : p); return P; };
function alongAng(root, l, ang, sq = 1) { const P = [[...root]], m = 160; let [x, y] = root; for (let i = 1; i <= m; i++) { const a = cat(ang, (i - .5) / m) * D; x += Math.cos(a) * l / m; y += Math.sin(a) * l / m * sq; P.push([x, y]); } return resample(relax(resample(P, NL), 14), NL); }
// a wave that runs from the root to the tip (deg at s), bigger toward the tip
const running = (t, s, deg = 7, hz = .9) => deg * (.25 + s) * Math.sin(6.283 * (hz * t - s * .95));
// its painter: root 1.3 x as wide as the middle, the last quarter thins to a point, uneven clumps that lean to the tip on both edges, shadow side with its own ragged edge, hairs, a cold and a warm rim that follow the light
function paintLive(C, w, o) {
  const N = C.length - 1, seed = o.seed ?? 4, lt = { ...LIGHT, ...o.light }, iw = Math.max(2.8, w * .075), rk = o.rim ?? 1;
  const wd = (s) => w * .84 * (1.3 - .3 * ease(s / .45)) * (s < .74 ? 1 : Math.pow(clamp((1 - s) / .26), .74)) * (o.cut ? Math.pow(clamp((s + .02) / .17), .55) : 1);
  const dir = C.map((p, i) => unit([C[Math.min(N, i + 1)][0] - C[Math.max(0, i - 1)][0], C[Math.min(N, i + 1)][1] - C[Math.max(0, i - 1)][1]]));
  const at = (s, v) => { const q = clamp(s) * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, t = unit([lerp(dir[i][0], dir[i + 1][0], f), lerp(dir[i][1], dir[i + 1][1], f)]), h = wd(s) * v; return { p: [lerp(C[i][0], C[i + 1][0], f) + t[1] * h, lerp(C[i][1], C[i + 1][1], f) - t[0] * h], t }; };
  const z = (p) => `${f1(p[0])} ${f1(p[1])}`, NC = 19;
  // the clumps hang on s, never on the screen: nothing crawls. sd 1 = left of the way to the tip
  const clumps = (v, sd, amp, off) => Array.from({ length: NC }, (_, j) => { const jt = (i) => (i + off + .5 * (hash(seed * 3 + i, 31 + sd) - .5)) / (NC + off) * .965, s0 = j ? jt(j) : 0, s1 = jt(j + 1), h = hash(seed * 7 + j, 3 + sd), a = at(s0, v), b = at(s1, v), A = w * amp * (h < .22 ? .22 : .34 + .34 * h) * clamp((1.05 - s1) * 3.2, .3, 1), n = [b.t[1] * sd, -b.t[0] * sd], m = at((s0 + s1) / 2, v).p;
    return { s: s1, n, a: a.p, b: b.p, f: [m[0] + n[0] * A * .4, m[1] + n[1] * A * .4], T: [b.p[0] + b.t[0] * A * 1.15 + n[0] * A * .5, b.p[1] + b.t[1] * A * 1.15 + n[1] * A * .5], g: [b.p[0] + b.t[0] * A * .35, b.p[1] + b.t[1] * A * .35] }; });
  const fwd = (L) => L.map((c) => `L${z(c.a)}Q${z(c.f)} ${z(c.T)}Q${z(c.g)} ${z(c.b)}`).join(""), bwd = (L) => L.slice().reverse().map((c) => `L${z(c.b)}Q${z(c.g)} ${z(c.T)}Q${z(c.f)} ${z(c.a)}`).join("");
  const A = clumps(1, 1, 1, .3), B = clumps(-1, -1, 1, .75), tp = at(1, 0), tip = [tp.p[0] + tp.t[0] * w * .32, tp.p[1] + tp.t[1] * w * .32];
  // which side lies in the shadow: decided by the first two thirds, so that it never flips when the tip rolls
  const q = o.dark ?? -1, sh = (s0) => { const L = clumps(q * .34, -q, .9, .5).filter((c) => c.s > s0), back = []; for (let i = 0; i <= 14; i++) back.push(at(lerp(1, s0, i / 14), q * 1.9).p); return `M${z(at(s0, q * .34).p)}` + fwd(L) + `L${z(tip)}` + back.map((p) => `L${z(p)}`).join("") + "Z"; };
  const H = [], Hd = [], Hc = []; for (let j = 0; j < 34; j++) { const s = .03 + .82 * ((j * .618 + .2) % 1), v = -q * (.86 - 1.5 * hash(seed + j, 5)), a = at(s, v), l = w * (.6 + .7 * hash(seed + j, 9)) * (1 - .4 * s), n = [a.t[1] * v, -a.t[0] * v], c = -q * v; (c > .45 && j % 3 === 0 ? Hc : j % 3 === 1 ? Hd : H).push([s, ...a.p, (a.t[0] + n[0] * .2) * l, (a.t[1] + n[1] * .2) * l, Math.max(1.6, w * (.045 + .04 * hash(j, 2))), .08 * Math.sign(v)]); }
  const hs = (L, s0, c, op) => hairs(L.filter((h) => h[0] > s0).map((h) => h.slice(1)), c, op), cool = lt.cc ?? M.rimC, warm = lt.wc ?? M.rimW;
  const rims = (s0) => { let rc = "", rw = ""; for (const [L, sd] of [[A, 1], [B, -1]]) L.forEach((c, j) => { if (c.s <= s0 + .02) return; for (const [Lt, who, am] of [[unit(lt.c), 0, lt.ca], [unit(lt.w), 1, lt.wa]]) { const g = c.n[0] * Lt[0] + c.n[1] * Lt[1], h = hash(seed * 5 + (j >> 1), 61 + who + sd * 3), W = w * .085 * rk * am * clamp((g - .15) * 1.8) * clamp((h - .2) * 2.4) * (1 - .4 * c.s); if (W < .5) continue; const e = iw * .45, d = (p, k) => [p[0] - c.n[0] * k, p[1] - c.n[1] * k], T = [lerp(c.b[0], c.T[0], .6), lerp(c.b[1], c.T[1], .6)], r = `M${z(d(c.a, e))}Q${z(d(c.f, e))} ${z(d(T, e * .4))}Q${z(d(c.f, e + W * 1.9))} ${z(d(c.a, e + W * .5))}Z`; if (who) rw += r; else rc += r; } }); return (rc ? `<path d="${rc}" fill="${cool}"/>` : "") + (rw ? `<path d="${rw}" fill="${warm}"/>` : ""); };
  const body = mix(M.fur, M.furL, .3), deep = mix(M.furD, M.fur, .3), lit = mix(M.furL, M.skinBL, .3);
  // s0 > 0 = only the piece from s0 on, open where it starts: laid over the rest, so a rolled tip really lies ON the tail
  const piece = (s0) => { const s1 = Math.max(0, s0 - .1), a = A.filter((c) => c.s > s0), b = B.filter((c) => c.s > s0), r = at(0, 0), nose = o.cut ? `L${z([r.p[0] - r.t[0] * w * .16, r.p[1] - r.t[1] * w * .16])}` : "", id = TP.uid("c"), d = "M" + fwd(a).slice(1) + `L${z(tip)}` + bwd(b);
    return `<defs><path id="${id}" d="${d}${s0 ? "" : nose}Z"/><clipPath id="${id}k"><use href="#${id}"/></clipPath></defs><use href="#${id}" fill="${body}"/><g clip-path="url(#${id}k)"><path d="${sh(s1)}" fill="${deep}"/>${hs(Hd, s1, deep)}${hs(H, s1, lit)}${hs(Hc, s1, cool, .5 * lt.ca)}</g><path d="${d}${s0 || !o.cut ? "" : nose + "Z"}" fill="none" stroke="${M.furD}" stroke-width="${f1(iw)}" stroke-linejoin="round" stroke-linecap="round"/>${rims(s0)}`; };
  const r = at(0, 0), back = o.cut ? hairs([0, 1, 2, 3, 4].map((j) => { const v = (j - 2) / 2.2, a = at(.03, v * .7), l = w * (.55 + .4 * hash(j, 7)) * (1 - .3 * Math.abs(v)); return [...a.p, (-r.t[0] + r.t[1] * v * .3) * l, (-r.t[1] - r.t[0] * v * .3) * l, w * .42, .1 * Math.sign(v)]; }), M.furD) : "";
  return { svg: back + piece(0) + (o.over ? piece(o.over) : ""), T: C.map((p, i) => [...p, wd(i / N)]) };
}
// the strip: soft, shaggy, alive or not. Clumps lean to the tip on both edges, a second brown-black tone with its own ragged edge, a few fine hairs; both ends run out in fur
const soft = (P, n, max) => { let S = resample(P, n); for (let q = 0; q < 60; q++) { let worst = 0; for (let i = 1; i < n; i++) { const a = Math.atan2(S[i][1] - S[i - 1][1], S[i][0] - S[i - 1][0]), b = Math.atan2(S[i + 1][1] - S[i][1], S[i + 1][0] - S[i][0]); worst = Math.max(worst, Math.abs(((b - a) / D + 540) % 360 - 180)); } if (worst < max) break; S = resample(S.map((p, i) => i && i < n ? [(S[i - 1][0] + 2 * p[0] + S[i + 1][0]) / 4, (S[i - 1][1] + 2 * p[1] + S[i + 1][1]) / 4] : p), n); } return S; };
function paintStrip(C, w, o) {
  const N = C.length - 1, seed = o.seed ?? 4, lt = { ...LIGHT, ...o.light }, base = mix(M.furD, M.hairS, .2), dark = mix(M.furD, M.hairS, .05), hi = mix(M.hairS, M.claw, .22), iw = Math.max(2.4, w * .06);
  const wd = (s) => w * .72 * Math.pow(clamp((s + .035) / .16), .55) * (s < .72 ? 1 - .1 * Math.pow(Math.abs(s - .4) / .4, 2) : (1 - .1 * .64) * Math.pow(clamp((1 - s) / .28), .72));
  const dir = C.map((p, i) => unit([C[Math.min(N, i + 1)][0] - C[Math.max(0, i - 1)][0], C[Math.min(N, i + 1)][1] - C[Math.max(0, i - 1)][1]]));
  const at = (s, v) => { const q = clamp(s) * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, t = unit([lerp(dir[i][0], dir[i + 1][0], f), lerp(dir[i][1], dir[i + 1][1], f)]), h = wd(s) * v; return { p: [lerp(C[i][0], C[i + 1][0], f) + t[1] * h, lerp(C[i][1], C[i + 1][1], f) - t[0] * h], t }; };
  const z = (p) => `${f1(p[0])} ${f1(p[1])}`, NC = 15, S = 1.0;
  // one ragged edge at v (share of the half width, signed), root to tip (or back): bow out, spike along the tail, short way in
  const edge = (v, sd, amp, off, back) => { const L = []; for (let j = 0; j < NC; j++) { const s0 = (j + off) / (NC + off) * .97 * S, s1 = (j + 1 + off) / (NC + off) * .97 * S, h = hash(seed * 7 + j, 3 + v * 9), a = at(s0, v), b = at(s1, v), A = w * amp * (.35 + .15 * h) * 1.35 * clamp((1.06 - s1) * 3.4, .25, 1) * clamp(s0 * 7 + .35), n = [b.t[1] * sd, -b.t[0] * sd], T = [b.p[0] + b.t[0] * A * 1.0 + n[0] * A * .52, b.p[1] + b.t[1] * A * 1.0 + n[1] * A * .52], m = at((s0 + s1) / 2, v).p, f = [m[0] + n[0] * A * .36, m[1] + n[1] * A * .36], g = [b.p[0] + b.t[0] * A * .4 + n[0] * A * .04, b.p[1] + b.t[1] * A * .4 + n[1] * A * .04]; L.push([a.p, f, T, g, b.p]); }
    return back ? L.reverse().map(([a, f, T, g, b]) => `L${z(b)}Q${z(g)} ${z(T)}Q${z(f)} ${z(a)}`).join("") : L.map(([a, f, T, g, b]) => `L${z(a)}Q${z(f)} ${z(T)}Q${z(g)} ${z(b)}`).join(""); };
  const r = at(0, 0), r0 = [r.p[0] - r.t[0] * w * .2, r.p[1] - r.t[1] * w * .2], tp = at(1, 0), tip = [tp.p[0] + tp.t[0] * w * .3, tp.p[1] + tp.t[1] * w * .3];
  const d = `M${z(r0)}` + edge(1, 1, 1, .3, false) + `L${z(tip)}` + edge(-1, -1, 1, .75, true) + "Z", id = TP.uid("c");
  // which side lies in shadow: away from the light, decided once for the whole tail so that nothing flips
  const q = C.reduce((a, p, i) => a + dir[i][1] * lt.c[0] - dir[i][0] * lt.c[1], 0) >= 0 ? -1 : 1, d2 = `M${z(at(0, q * .1).p)}` + edge(q * .12, -q, .9, .5, false) + `L${z(tip)}` + C.slice().reverse().filter((_, i) => i % 3 === 0).map((p, i, A) => `L${z(at(1 - i / (A.length - 1), q * 1.9).p)}`).join("") + "Z";
  const H = [], Hd = []; for (let j = 0; j < 13; j++) { const s = .07 + .78 * ((j * .618 + .2) % 1), v = -q * (.75 - 1.3 * hash(seed + j, 5)), a = at(s, v), l = w * (.55 + .5 * hash(seed + j, 9)) * (1 - .35 * s), n = [a.t[1] * v, -a.t[0] * v]; H.push([...a.p, (a.t[0] + n[0] * .16) * l, (a.t[1] + n[1] * .16) * l, Math.max(1.5, w * .034), .07 * Math.sign(v)]); }
  for (let j = 0; j < 12; j++) { const s = .05 + .8 * ((j * .618 + .5) % 1), v = -q * (.8 - 1.0 * hash(seed + j, 15)), a = at(s, v), l = w * (.6 + .5 * hash(seed + j, 19)); Hd.push([...a.p, a.t[0] * l, a.t[1] * l, w * .06, .06 * Math.sign(v)]); }
  return { svg: `<defs><path id="${id}" d="${d}"/><clipPath id="${id}k"><use href="#${id}"/></clipPath></defs><use href="#${id}" fill="${base}"/><g clip-path="url(#${id}k)"><path d="${d2}" fill="${dark}"/>${hairs(Hd, dark)}${hairs(H, hi)}</g><use href="#${id}" fill="none" stroke="${E.ink}" stroke-width="${f1(iw)}" stroke-linejoin="round"/>`, T: C.map((p, i) => [...p, wd(i / N)]) };
}
export function tail(o) {
  if (Array.isArray(o)) o = { mode: "strip", pts: o };
  const l = o.l ?? 900, t = o.t ?? 0; let C, w = o.w ?? l * .062, sh = "", po = { seed: o.seed, light: o.light, rim: o.rim };
  if (o.mode === "feel") { const L = Math.max(24, l * (o.out ?? 1)), K = o.ang ?? FEEL.rear; C = alongAng(o.root, L, Array.from({ length: 25 }, (_, i) => cat(K, i / 24) + running(t, i / 24, o.wave ?? 7))); w *= lerp(.72, 1, ease((o.out ?? 1) * 1.4)); po.over = .52; po.dark = o.dark ?? -1; }
  else if (o.mode === "cut") {
    const cu = o.curl ?? 0, K = Array.from({ length: 25 }, (_, i) => { const s = i / 24, c = clamp(o.curlAt ? o.curlAt(s) : cu, -.3, 1.2); return cat(LIE, s) + (cat(ROLL, s) - cat(LIE, s)) * c + running(t, s, 3, .7) + (o.ang ?? 0); });
    const P = alongAng([0, 0], l, K, .76), m = P[Math.round(NL * .36)]; C = P.map(([a, b]) => [o.x + a - m[0], o.y + b - m[1]]); po.cut = true; po.over = .5; po.dark = -1;
  } else {
    const n = 44, pts = o.pts, S = soft(sample(pts, 8), n, 10), A = S[0], Z = S[n], L = lenOf(S), tg = clamp(o.tight ?? 0), nx = -(Z[1] - A[1]), ny = Z[0] - A[0], nl = Math.hypot(nx, ny) || 1; l || 0;
    w = o.w ?? L * .075; const lift = clamp(o.tipLift ?? 0);
    C = S.map(([x, y], i) => { const s = i / n, wv = Math.sin(s * 8.5 + 1) * w * .22 * (1 - tg) * Math.sin(s * Math.PI); return [lerp(x, lerp(A[0], Z[0], s), tg) + nx / nl * wv, lerp(y, lerp(A[1], Z[1], s), tg) + ny / nl * wv]; });
    const i0 = 32, wag = (o.wag ?? 0) * D; if (lift || wag) for (let i = i0; i <= n; i++) { const p = C[i0 - 1], q = (i - i0 + 1) / (n - i0 + 1), r = wag * q, dx = C[i][0] - p[0], dy = C[i][1] - p[1]; C[i] = [p[0] + dx * Math.cos(r) - dy * Math.sin(r), p[1] + dx * Math.sin(r) + dy * Math.cos(r) - lift * w * 2.6 * q * q]; }
    po.young = o.young ?? 1; w *= 1 - .06 * tg;
  }
  const { svg, T } = (o.mode ?? "strip") === "strip" && o.pts ? paintStrip(C, w, po) : paintLive(C, w, po), g = o.mode === "cut" ? w * .55 : w * .4;
  // the shadow it throws: flat, hard edged, under the parts that lie
  const base = o.mode === "strip" || o.mode === "cut" ? T.map(([x, y, q], i) => [x + g * .7, y + g + (o.tipLift && i > 31 ? o.tipLift * w * 1.3 * ((i - 31) / 13) : 0), q * .96]) : null;
  if (base) { const P = spline(tubeP(base, { tip: "round" }).map((p) => p.slice(0, 2)), 2, true); sh = `<path d="M${P.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z" fill="${E.vig}" opacity=".42"/>`; }
  else if (o.mode === "feel" && o.floor != null) { const n = T.length - 1, a = T[Math.round(n * .7)], b = T[n], up = Math.max(0, o.floor - Math.max(a[1], b[1], T[Math.round(n * .85)][1])), op = .44 * clamp(1 - up / (w * 4.5)), y = o.floor + w * .5, x0 = Math.min(a[0], b[0]) - w * .3, x1 = Math.max(a[0], b[0]) + w * .5, h = w * .34; if (op > .02) sh = `<path d="M${f1(x0)} ${f1(y)}C${f1(lerp(x0, x1, .2))} ${f1(y - h)} ${f1(lerp(x0, x1, .7))} ${f1(y - h * 1.1)} ${f1(x1)} ${f1(y - h * .1)}C${f1(lerp(x0, x1, .75))} ${f1(y + h)} ${f1(lerp(x0, x1, .3))} ${f1(y + h * 1.2)} ${f1(x0)} ${f1(y)}Z" fill="${E.vig}" opacity="${op.toFixed(2)}"/>`; }
  const at = { line: C, root: C[0], tip: C[C.length - 1], mid: C[C.length >> 1], near: (x, y) => { let b = [0, 0, 0], bd = 1e9; C.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - y); if (q < bd) { bd = q; b = [p[0], p[1], i / (C.length - 1)]; } }); return b; } };
  return { svg: `<g data-part="tail">${svg}</g>`, shadow: sh, at };
}
// poses of the living tail out of the gap, directions root -> tip
export const FEEL = {
  peek: [-96, -100, -98, -92, -84, -70], rear: [-112, -112, -92, -58, -18, 34],
  pat1: [-128, -112, -66, -4, 52, 14], up1: [-120, -110, -74, -26, -2, -40], pat2: [-116, -100, -56, 2, 50, 6], up2: [-112, -100, -64, -20, 6, -30],
  find: [-104, -88, -40, 18, 66, 70], curl: [-102, -84, -30, 40, 124, 236],
  high: [-108, -122, -98, -52, 8, 62], sniffL: [-100, -116, -106, -76, -40, -4],
};
const LIE = [16, 4, -14, -20, -4, 20], ROLL = [18, 2, -34, -92, -168, -244];
const poseAt = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[i - 1][1].map((v, j) => lerp(v, K[i][1][j], u)); } return K[K.length - 1][1]; };
// K = [[time, pose], ...]; lag = how much later the tip does it than the root (s)
export const lagged = (K, t, lag = .16) => Array.from({ length: 25 }, (_, i) => cat(poseAt(K, t - lag * i / 24), i / 24));
export function feelAt(t, o) {
  const { t0 = 0, blow = 2, root, l = 760 } = o, m = (t - t0) / (blow - t0), F = FEEL;
  return { mode: "feel", root, l, t, out: lerp(.3, 1, ramp(m, .04, .4)), ang: lagged([[.02, F.peek], [.22, F.rear], [.36, F.pat1], [.46, F.up1], [.57, F.pat2], [.66, F.up2], [.78, F.find], [.98, F.curl]], m, .09), ...o.add };
}
// after the axe: springs loose, whips over once, then lies and curls: the o of "cut" (x, y = where it comes to lie)
export const curlAfter = (q) => .1 + .5 * Math.exp(-q * 5) * Math.abs(Math.cos(q * 13)) + .5 * ramp(q, .5, 1.1);
export function cutAt(q, { x, y, l = 900, ...r }) { const j = clamp(q / .34), hop = Math.sin(j * Math.PI) * (1 - .2 * j), w = Math.exp(-q * 4) * Math.sin(q * 26); return { mode: "cut", x: x - 90 * (1 - ease(j)), y: y - hop * l * .16, l, ang: 16 * w, curl: 0, curlAt: (s) => curlAfter(Math.max(0, q - .1 * s)), t: q, ...r }; }

export function hair(o) {
  const { x, y, t = 0, w = 3.2 } = o; let P;
  if (o.to) { const [a, b] = [x, y], [c, d] = o.to, sag = o.sag ?? 0; P = Array.from({ length: 15 }, (_, i) => { const s = i / 14, q = Math.sin(s * Math.PI); return [lerp(a, c, s) + Math.sin(s * 7 + t * 2) * sag * .06, lerp(b, d, s) + q * sag]; }); if (o.rest) { const e = P[14]; for (let i = 1; i <= 10; i++) P.push([e[0] + Math.sin(i * .7 + t * 3) * o.rest * .08 * (i / 10), e[1] + o.rest * i / 10]); } }
  else { const l = o.l ?? 330, A = o.amp ?? l * .1; P = Array.from({ length: 19 }, (_, i) => { const s = i / 18, sw = A * Math.pow(s, 1.25) * Math.sin(t * (o.hz ?? .75) * 6.283 - s * 1.35), curl = l * (.035 * Math.sin(s * 5.2) + .075 * Math.pow(s, 4)); return [x + sw + curl, y + l * s * (1 - .02 * Math.abs(sw) / (A || 1))]; }); }
  const S = spline(P, 3), N = S.length - 1, edge = (off, wf) => { const L = [], R = []; S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(N, i + 1)], q = unit([b[0] - a[0], b[1] - a[1]]), h = wf(i / N); L.push([p[0] + q[1] * h + off, p[1] - q[0] * h]); R.push([p[0] - q[1] * h + off, p[1] + q[0] * h]); }); return "M" + [...L, ...R.reverse()].map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z"; };
  const tp = (s) => w * .5 * (s < .08 ? .6 + 5 * s : 1) * (1 - .75 * Math.pow(s, 3)), sh = o.shine;
  const run = sh == null ? "" : `<path d="${edge(-w * .1, (s) => tp(s) * 1.25 * Math.exp(-Math.pow((s - sh) / .11, 2)))}" fill="${E.glint}"/>`;
  return { svg: (o.back ? `<path d="${edge(0, (s) => tp(s) + w * .5)}" fill="${o.back}" opacity=".55"/>` : "") + `<path d="${edge(-w * .5, (s) => tp(s) * .8)}" fill="${o.rimCol ?? M.rimC}"/><path d="${edge(0, tp)}" fill="${M.furD}"/>${run}`, at: { root: P[0], tip: P[P.length - 1] } };
}

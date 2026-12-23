// The Tailypo's TAIL and the HAIR in the soup (A2, 23 Dec 2026). Truth: key-I8. Also the coat painter the whole bodies use (coat, tubeP, hairs).
// ============================== USAGE ==============================
//   import * as TT from "./tailypo-tail.mjs";      call TP.mood() first; every colour comes from TP.M
//   tail(points | o)  -> { svg, shadow, at: { root, tip, mid, near(x, y) -> [x, y, s] } }     shadow = draw it before the tail, on the floor or cloth it lies on
//      o.mode "feel"  (6a, 6b) alive like an arm out of the gap: { root: [x, y], l: length px, w: half width px (0.062 l), out 0..1 (how much of it is out), to: [x, y] (the spot on the boards the tip feels at),
//                      pat 0..1 (tip lifted off the boards and down again: drive it with |sin|), curl 0..1 (tip rolls up, round a crumb at `to`), aim deg (direction it leaves the gap, -90 = up), spring 0..1 (the jump after the axe) }
//      o.mode "cut"   (6b end, 6c) lies on the boards, cut end away from us, only fur: { x, y (its middle), l, w, curl 0..1 (the tip rolls in, slowly), ang deg, t }
//      o.mode "strip" (26, 28a, 29) the same tail, younger: softer, shinier: { pts: [[x, y] ... root (under the cloth) -> tip], w, tight 0..1 (wavy -> pulled straight), tipLift 0..1 (the last fifth rises and falls: thump), wag deg, t }
//                      w = its half width with the fur; the last quarter thins to a point. The root is a round end in fur: lay the first 70 px under a lip of cloth. Points from PL work as they are (UNDER.tail; PINCH.path runs tip -> root: pass it reversed).
//      common: young 0..1 (strip: 1), light: { c: [dx, dy] towards the cold light, w: [dx, dy] towards the fire, ca, wa 0..1 }, seed
//   feelAt(t, { t0, blow, crumb: [x, y], pats: [[x, y] ...] })  -> the o of "feel" for shot 6b: out of the gap, pats, finds the crumb, curls round it. After t = blow draw mode "cut" with cutAt(t - blow).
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
// walk on from a point: angle a0 (deg), curvature k0 -> k1 (deg over the whole walk)
const walk = (p, a0, l, n, k0, k1) => { const out = []; let [x, y] = p, a = a0; for (let i = 1; i <= n; i++) { a += lerp(k0, k1, i / n) / n; x += Math.cos(a * D) * l / n; y += Math.sin(a * D) * l / n * (.82); out.push([x, y]); } return out; };
// from the gap in an arch to a spot on the boards, always the same length
function archPts({ root, l, out = 1, to, pat = 0, curl = 0, aim = -90, spring = 0 }) {
  const L = Math.max(20, l * out), tipL = L * .3, B = L - tipL, side = to[0] >= root[0] ? 1 : -1, tx = lerp(root[0] + side * L * .1, to[0], ease(out * 1.15)), ty = lerp(root[1] - L * .55, to[1], ease(out * 1.3 - .3)) - pat * L * .13 - spring * L * .3;
  const bz = (h) => { const p1 = [root[0] + Math.cos(aim * D) * h, root[1] + Math.sin(aim * D) * h], p2 = [tx - side * h * .62, ty - h * .8]; return Array.from({ length: 19 }, (_, i) => { const u = i / 18, v = 1 - u; return [0, 1].map((q) => v * v * v * root[q] + 3 * v * v * u * p1[q] + 3 * v * u * u * p2[q] + u * u * u * [tx, ty][q]); }); };
  let a = 0, b = L * 1.6; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (lenOf(bz(m)) < B) a = m; else b = m; }
  const body = bz(a), n = body.length, an = Math.atan2(body[n - 1][1] - body[n - 2][1], body[n - 1][0] - body[n - 2][0]) / D, flat = side > 0 ? 0 : 180, turn = side > 0 ? 1 : -1;
  let da = ((flat - an + 540) % 360) - 180; const start = an + da * .35 * (1 - pat * .5);
  return resample([...body, ...walk(body[n - 1], start, tipL, 14, (da * 1.2) * (1 - pat * .6) - turn * curl * 160, -turn * (20 + 560 * curl) - turn * pat * 40)], 26);
}
const profile = (s, young) => (.74 + .32 * Math.sin(Math.min(1, s * 1.5 + .12) * Math.PI * .62)) * (s < .5 ? 1 : 1 - .9 * Math.pow((s - .5) / .5, 1.7));
function paint(C, w, o) {
  const N = C.length - 1, y = o.young ?? 0, seed = o.seed ?? 4, H = [], Hd = [], Hs = [], amp = w * lerp(.82, .74, y);
  const T = C.map(([x, yy], i) => { const s = i / N, cw = w * profile(s, y) * (o.cut ? clamp(.55 + s * 9, 0, 1) : 1); const a = C[Math.max(0, i - 2)], b = C[Math.min(N, i + 2)], q = unit([x - a[0], yy - a[1] + 1e-6]), r = unit([b[0] - x, b[1] - yy + 1e-6]), calm = i < 2 || i > N - 2 ? 1 : 1 - .72 * clamp((1 - (q[0] * r[0] + q[1] * r[1])) * 2.2); return [x, yy, cw, amp * (1.1 - .6 * s) * calm, amp * (1.05 - .6 * s) * calm]; });
  const lt = { ...LIGHT, ...o.light }, dirs = T.map((p, i) => unit([T[Math.min(N, i + 1)][0] - T[Math.max(0, i - 1)][0], T[Math.min(N, i + 1)][1] - T[Math.max(0, i - 1)][1]]));
  for (let j = 0; j < 58; j++) { const s = .03 + .9 * ((j * .618) % 1), v = 1.55 * (hash(seed + j, 5) - .5), i = Math.min(N - 1, Math.floor(s * N)), u = s * N - i, a = T[i], b = T[i + 1], cw = lerp(a[2], b[2], u), [tx, ty] = dirs[i], nx = ty, ny = -tx, L = w * (.8 + .9 * hash(seed + j, 9)) * (1 - .4 * s), x = lerp(a[0], b[0], u) + nx * cw * v, yy = lerp(a[1], b[1], u) + ny * cw * v;
    const q = nx * v * lt.c[0] + ny * v * lt.c[1], h = [x, yy, (tx + nx * v * .34) * L, (ty + ny * v * .34) * L, w * (.06 + .07 * hash(j, 2)), .1 * Math.sign(v || 1)]; (q > .2 ? (j % 3 ? H : Hs) : j % 4 === 1 ? H : Hd).push(h); }
  const lit = y > 0 ? mix(M.furL, M.skinBL, .55 * y) : M.furL;
  const inner = hairs(H, lit) + hairs(Hd, M.furD) + hairs(Hs, y ? mix(lit, lt.cc ?? M.rimC, .3) : lt.cc ?? M.rimC, y ? 1 : .4 * lt.ca) + (o.stripe ?? "");
  const cap = o.cut ? "round" : "open", P = tubeP(T, { tip: "round", root: cap }); if (o.cut) { P[0][2] = P[P.length - 1][2] = amp * 1.5; P[0][3] = -1; P[P.length - 1][3] = 1; }
  const over = o.cut ? hairs([0, 1, 2, 3, 4, 5, 6].map((j) => { const v = (j - 3) / 3.2, [tx, ty] = dirs[0], a = T[1]; return [a[0] + ty * a[2] * v * .8 + tx * w * .3, a[1] - tx * a[2] * v * .8 + ty * w * .3, -tx * w * (.95 + .5 * hash(j, 7)) + ty * v * w * .3, -ty * w * (.95 + .5 * hash(j, 7)) - tx * v * w * .3, w * .62, .08]; }), M.furD) : "";
  const c = coat(P, { k: w * 5, every: 5, vary: 2.3, lay: .4, seed, light: o.light, sh: [w * .36, w * .22], hi: [w * 1.35, w * .85], cols: { lit: mix(M.fur, lit, .6) }, inner, ink: Math.max(2.6, w * .085), rimW: w * lerp(.075, .085, y), rim: o.rim ?? 1 });
  return { svg: over + c.svg, T };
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
  if (o.mode === "feel") C = archPts({ ...o, l });
  else if (o.mode === "cut") {
    const cu = o.curl ?? 0, br = Math.sin(t * 2.1) * 3, half = [], a0 = (o.ang ?? -8) + 180, P = [[0, 0]]; let x = 0, y = 0, a = 34 + br; const n = 26;
    for (let i = 1; i <= n; i++) { const s = i / n; a += (-7.2 + 5 * Math.sin(s * 7 + .6)) * (1 - .3 * cu) + (s > .5 ? (17 + 5 * s) * cu * ease((s - .45) * 2.4) : 0); x += Math.cos(a * D) * l / n; y += Math.sin(a * D) * l / n * .55; P.push([x, y]); }
    const [cs, sn] = [Math.cos((o.ang ?? -4) * D), Math.sin((o.ang ?? -4) * D)], mx = P[9][0], my = P[9][1]; C = P.map(([q, r]) => [o.x + (q - mx) * cs - (r - my) * sn, o.y + (q - mx) * sn + (r - my) * cs]); po.cut = true;
  } else {
    const n = 44, pts = o.pts, S = soft(sample(pts, 8), n, 10), A = S[0], Z = S[n], L = lenOf(S), tg = clamp(o.tight ?? 0), nx = -(Z[1] - A[1]), ny = Z[0] - A[0], nl = Math.hypot(nx, ny) || 1; l || 0;
    w = o.w ?? L * .075; const lift = clamp(o.tipLift ?? 0);
    C = S.map(([x, y], i) => { const s = i / n, wv = Math.sin(s * 8.5 + 1) * w * .22 * (1 - tg) * Math.sin(s * Math.PI); return [lerp(x, lerp(A[0], Z[0], s), tg) + nx / nl * wv, lerp(y, lerp(A[1], Z[1], s), tg) + ny / nl * wv]; });
    const i0 = 32, wag = (o.wag ?? 0) * D; if (lift || wag) for (let i = i0; i <= n; i++) { const p = C[i0 - 1], q = (i - i0 + 1) / (n - i0 + 1), r = wag * q, dx = C[i][0] - p[0], dy = C[i][1] - p[1]; C[i] = [p[0] + dx * Math.cos(r) - dy * Math.sin(r), p[1] + dx * Math.sin(r) + dy * Math.cos(r) - lift * w * 2.6 * q * q]; }
    po.young = o.young ?? 1; w *= 1 - .06 * tg;
  }
  const { svg, T } = (o.mode ?? "strip") === "strip" && o.pts ? paintStrip(C, w, po) : paint(C, w, po), g = o.mode === "cut" ? w * .55 : w * .4;
  // the shadow it throws: flat, hard edged, under the parts that lie
  const base = o.mode === "strip" || o.mode === "cut" ? T.map(([x, y, q], i) => [x + g * .7, y + g + (o.tipLift && i > 31 ? o.tipLift * w * 1.3 * ((i - 31) / 13) : 0), q * .96]) : null;
  if (base) { const P = spline(tubeP(base, { tip: "round" }).map((p) => p.slice(0, 2)), 2, true); sh = `<path d="M${P.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z" fill="${E.vig}" opacity=".42"/>`; }
  else if (o.mode === "feel") { const Z = T.filter((p, i) => i > 15); const fy = o.to[1] + w * .8; sh = Z.map(([x, y, q], i) => i % 2 ? "" : `<ellipse cx="${f1(x + w * .3)}" cy="${f1(fy)}" rx="${f1(q * 1.6)}" ry="${f1(q * .4)}" fill="${E.vig}" opacity="${f1(.4 * clamp(1 - (fy - y) / (w * 7)) + .04)}"/>`).join(""); }
  const at = { root: C[0], tip: C[C.length - 1], mid: C[C.length >> 1], near: (x, y) => { let b = [0, 0, 0], bd = 1e9; C.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - y); if (q < bd) { bd = q; b = [p[0], p[1], i / (C.length - 1)]; } }); return b; } };
  return { svg: `<g data-part="tail">${svg}</g>`, shadow: sh, at };
}
export function feelAt(t, o) {
  const { t0 = 0, blow = 2, root, l = 900, crumb = [root[0] + 330, root[1] - 40] } = o, u = (t - t0) / (blow - t0), P = o.pats ?? [[crumb[0] - 250, crumb[1] + 60], [crumb[0] - 40, crumb[1] + 90], crumb];
  const m = clamp(u * 1.0, 0, 1), a = ramp(m, .36, .46), b = ramp(m, .58, .68), to = [0, 1].map((q) => lerp(lerp(P[0][q], P[1][q], a), P[2][q], b)), hop = (c, w) => { const q = (m - c) / w; return q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0; };
  return { mode: "feel", root, l, to: [to[0] + 6 * Math.sin(t * 5.1), to[1]], out: ramp(m, -.05, .3) * .94 + .06 * m, pat: Math.max(hop(.26, .07), hop(.35, .12), hop(.49, .06), hop(.57, .12), .1 * (1 - ramp(m, .2, .3))), curl: ramp(m, .72, .95), aim: -96 + 10 * Math.sin(t * 2.6), ...o.add };
}
// after the axe: springs loose, whips over once, then lies and curls: the o of "cut" (x, y = where it comes to lie)
export function cutAt(q, { x, y, l = 900, ...r }) { const j = clamp(q / .34), hop = Math.sin(j * Math.PI) * (1 - .2 * j), w = Math.exp(-q * 4) * Math.sin(q * 26); return { mode: "cut", x: x - 90 * (1 - ease(j)), y: y - hop * l * .16, l, ang: -4 + 16 * w, curl: clamp(.1 + .55 * Math.exp(-q * 5) * Math.abs(Math.cos(q * 13)) + .62 * (ramp(q, .55, 1.15) - .7 * ramp(q, 1.2, 1.5) + .7 * ramp(q, 1.6, 2.2))), t: q, ...r }; }

export function hair(o) {
  const { x, y, t = 0, w = 3.2 } = o; let P;
  if (o.to) { const [a, b] = [x, y], [c, d] = o.to, sag = o.sag ?? 0; P = Array.from({ length: 15 }, (_, i) => { const s = i / 14, q = Math.sin(s * Math.PI); return [lerp(a, c, s) + Math.sin(s * 7 + t * 2) * sag * .06, lerp(b, d, s) + q * sag]; }); if (o.rest) { const e = P[14]; for (let i = 1; i <= 10; i++) P.push([e[0] + Math.sin(i * .7 + t * 3) * o.rest * .08 * (i / 10), e[1] + o.rest * i / 10]); } }
  else { const l = o.l ?? 330, A = o.amp ?? l * .1; P = Array.from({ length: 19 }, (_, i) => { const s = i / 18, sw = A * Math.pow(s, 1.25) * Math.sin(t * (o.hz ?? .75) * 6.283 - s * 1.35), curl = l * (.035 * Math.sin(s * 5.2) + .075 * Math.pow(s, 4)); return [x + sw + curl, y + l * s * (1 - .02 * Math.abs(sw) / (A || 1))]; }); }
  const S = spline(P, 3), N = S.length - 1, edge = (off, wf) => { const L = [], R = []; S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(N, i + 1)], q = unit([b[0] - a[0], b[1] - a[1]]), h = wf(i / N); L.push([p[0] + q[1] * h + off, p[1] - q[0] * h]); R.push([p[0] - q[1] * h + off, p[1] + q[0] * h]); }); return "M" + [...L, ...R.reverse()].map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z"; };
  const tp = (s) => w * .5 * (s < .08 ? .6 + 5 * s : 1) * (1 - .75 * Math.pow(s, 3)), sh = o.shine;
  const run = sh == null ? "" : `<path d="${edge(-w * .1, (s) => tp(s) * 1.25 * Math.exp(-Math.pow((s - sh) / .11, 2)))}" fill="${E.glint}"/>`;
  return { svg: (o.back ? `<path d="${edge(0, (s) => tp(s) + w * .5)}" fill="${o.back}" opacity=".55"/>` : "") + `<path d="${edge(-w * .5, (s) => tp(s) * .8)}" fill="${o.rimCol ?? M.rimC}"/><path d="${edge(0, tp)}" fill="${M.furD}"/>${run}`, at: { root: P[0], tip: P[P.length - 1] } };
}

// Teke Teke: THE ONE LONG RED SCARF, always slack (A2, 22 Dec 2026). Typed off crop-I1-heads / crop-I8-heads: two broad knitted bands under the chins, long ends with a thick fringe.
// ============================== USAGE ==============================
//   import { scarf } from "./tt-scarf.mjs";      TT.resetIds() + TT.mood() first
//   scarf(state, st) -> { back, front, at }      draw: head.back, [scarf.back], body.back, body.front, scarf.front, head.front, body.hands.   With two people: both bodies first, then scarf.front, then both heads.
//   A neck N = body.at.neck = { x, y, k, ang (deg, lean of the trunk), yaw } or [x, y] + st.k. It is the middle of the collar, 0.62 hh under the head centre: works on every body of tt-girls and on A1's half body.
//   st in every state: t, seed, past: (t) => ({ neck | a | b, ... }) = the same necks at an earlier time (the ends then swing behind the body, 5-8 f, one overshoot), snow 0..1, frost 0..1 (Hana's stages 2-3), end: { len hh 1, lean hh, side: -1 | 1 (SCREEN side), none }
//   one      { neck, end, end2 }                                     Hana alone (or Mika): two wraps + a hanging end (end2: a second one)
//   two      { a: left neck, b: right neck, endA, endB }             round BOTH necks (frame 0, FACE_M, FACE_H, WALL): two long bands that dip between the two, one end over each outer shoulder
//   loop     { neck, l: [x, y], r: [x, y] (the two hands), drop hh }  round Hana's neck, the empty loop hangs open between her two hands (7). Hands: pose holdEdge over it.
//   across   { a: Hana's neck, b: Mika's neck, hand: [x, y], u, sag }  over the table: u 0 = Mika's hand holds the end; 0..1 she lays it once round her own neck; 1 = both wear it, a slack bow between them. at.hand = where her hand must be at this u
//   through  { a: Hana's neck, b: Mika's neck, u, endA }             31b: Hana lays the free half round Mika too; u 1 = the same picture as `two`. at.hand = Hana's hand on the travelling end
//   cloth(P, { k, w, end }) = one loose strip of the same knit along typed points (RUN: the scarf in the windows; TRAIN: the flash). end: a fringe at the last point
//   at = { hand, tips: [[x, y] ...], mid (the lowest point between two necks) }
// ===================================================================
import * as TT from "../../legend-tt-look.mjs";
import { chain } from "../stock/life.mjs";
import { path, poly, sample, tubePts, f1, l2, lineW } from "./tt-hands.mjs";
const { M, E, lerp, clamp, mix, hash } = TT, D = Math.PI / 180;
const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const WB = 0.142;   // half width of a band, hh

// ---------- the knit: one strip along a dense line. w = half width (px or (u) => px)
function strip(C, w, k, o = {}) {
  if (C.length < 2) return ""; const W = typeof w === "function" ? w : () => w, lw = lineW(k), N = C.length, id = TT.uid("s"), L = [0]; for (let i = 1; i < N; i++) L.push(L[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const tot = L[N - 1] || 1, fr = (d) => { let i = 0; while (i < N - 2 && L[i + 1] < d) i++; const v = (d - L[i]) / (L[i + 1] - L[i] || 1), p = l2(C[i], C[i + 1], v), a = C[Math.max(0, i - 1)], b = C[Math.min(N - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p, t, n: [-t[1], t[0]], h: W(d / tot) }; };
  const at = (d, v, g = 0) => { const q = fr(d); return [q.p[0] + q.n[0] * v * q.h + q.t[0] * g, q.p[1] + q.n[1] * v * q.h + q.t[1] * g]; }, T = tubePts(C, (u) => W(u), { tip: !!o.round, root: !!o.round }), d = path(T), dn = o.shade ?? (() => { const q = fr(tot / 2); return q.n[1] >= 0 ? 1 : -1; })();
  const dk = o.dark ?? 0, base = mix(M.scarf, M.scarfD, dk), low = mix(M.scarfD, M.scarfDD, dk * 0.6), rib = mix(M.scarfDD, M.scarfD, 0.25), M2 = 9;
  const edge = (v0) => [...Array.from({ length: M2 }, (_, i) => at(tot * i / (M2 - 1), v0 * dn + 0.06 * Math.sin(i * 2.1))), ...Array.from({ length: M2 }, (_, i) => at(tot * (1 - i / (M2 - 1)), 1.3 * dn))];
  let ribs = ""; const step = 0.088 * k; for (let x = (o.phase ?? 0.04) * k; x < tot; x += step) { const a = at(x, -1.02), b = at(x, 0, 0.022 * k * dn), c = at(x, 1.02); ribs += `M${f1(a[0])} ${f1(a[1])}Q${f1(b[0])} ${f1(b[1])} ${f1(c[0])} ${f1(c[1])}`; }
  const lon = [-0.36, 0.3].map((v) => path(Array.from({ length: 6 }, (_, i) => at(tot * i / 5, v)), false)).join("");
  let s = `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + (o.ink === 0 ? "" : `<use href="#${id}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>`);
  s += `<g clip-path="url(#${id}c)"><use href="#${id}" fill="${base}"/><path d="${path(edge(0.42))}" fill="${low}" opacity=".8"/><path d="${path(Array.from({ length: 7 }, (_, i) => at(tot * (0.04 + 0.92 * i / 6), -0.78 * dn)), false)}" fill="none" stroke="${M.scarfL}" stroke-width="${f1(0.032 * k)}" stroke-linecap="round" opacity="${1 - dk}"/><path d="${ribs}" fill="none" stroke="${rib}" stroke-width="${f1(Math.max(1.5, 0.0135 * k))}" opacity=".8"/><path d="${lon}" fill="none" stroke="${rib}" stroke-width="${f1(Math.max(1.2, 0.009 * k))}" opacity=".45"/>${o.inside ?? ""}</g>`;
  return s;
}
// six thick strands at the end of a strip. p = the end's middle, a = its direction (rad), sw = extra swing of the tips (rad)
function fringe(p, a, h, k, sw = 0, seed = 1) {
  const n = 6, lw = lineW(k), c = Math.cos(a), s = Math.sin(a), at = (x, v, e = 0) => { const q = a + e, X = Math.cos(q) * x, Y = Math.sin(q) * x; return [p[0] + X - s * v * h, p[1] + Y + c * v * h]; }; let r = "", ink = "";
  for (let i = 0; i < n; i++) { const v0 = -1 + 2 * i / n, v1 = -1 + 2 * (i + 1) / n, L = (0.31 + 0.05 * hash(seed + i * 3.3)) * k, e = sw * (0.8 + 0.5 * hash(seed + i)) + (v0 + 1 / n) * 0.07, pts = [at(-0.02 * k, v0), at(L * 0.55, v0 * 1.04, e * 0.6), at(L, v0 * 1.08 + 0.03, e), at(L * 1.03, (v0 + v1) / 2 * 1.08, e), at(L * 0.98, v1 * 1.08 - 0.03, e), at(L * 0.55, v1 * 1.04, e * 0.6), at(-0.02 * k, v1)], d = path(pts); ink += d; r += `<path d="${d}" fill="${i % 2 ? M.scarf : mix(M.scarf, M.scarfD, 0.45)}" stroke="${E.ink}" stroke-width="${f1(lw * 0.62)}"/>`; }
  return `<path d="${ink}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>` + r + `<path d="${poly([at(-0.005 * k, -1), at(-0.005 * k, 1)], false)}" stroke="${E.ink}" stroke-width="${f1(lw * 0.9)}"/>`;
}
export function cloth(P, o) { const C = sample(P, 5), n = C.length, k = o.k, w = (o.w ?? WB) * k, a = Math.atan2(C[n - 1][1] - C[n - 3][1], C[n - 1][0] - C[n - 3][0]); return (o.end ? fringe(C[n - 1], a, w, k, o.swing ?? 0, o.seed) : "") + strip(C, w, k, { shade: o.shade, dark: o.dark }); }

// ---------- necks
const neckOf = (n, st) => Array.isArray(n) ? { x: n[0], y: n[1], k: st.k, ang: 0, yaw: 0 } : { k: st.k, ang: 0, yaw: 0, ...n };
const loc = (N) => { const a = (N.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a), sh = Math.sin((N.yaw ?? 0) * D) * 0.05; return ([x, y]) => [N.x + ((x + sh) * c - y * s) * N.k, N.y + ((x + sh) * s + y * c) * N.k]; };
const part = (C, u0, u1) => { const n = C.length - 1, a = clamp(u0) * n, b = clamp(u1) * n; if (b - a < 0.05) return []; const at = (q) => { const i = Math.min(n - 1, Math.floor(q)); return l2(C[i], C[i + 1], q - i); }, r = [at(a)]; for (let i = Math.floor(a) + 1; i < b; i++) r.push(C[i]); r.push(at(b)); return r; };
// a hanging end on chain(): root(t) = where it leaves the wrap
function tail(st, root, o, k, side, seed) {
  const len = (o.len ?? 0.95) * k, lean = o.lean ?? 0.16, t = st.t ?? 0, base = 90 - side * lean * 38, vx = (tt) => { if (!st.past) return 0; const a = root(tt), b = root(tt - 0.1); return clamp((a[0] - b[0]) / k * 60, -34, 34); };
  const c = chain(t, { root, aim: () => base, bend: (tt) => vx(tt) * 1.2 + side * 6 + (o.wind ?? 0) * (18 + 9 * Math.sin(tt * 5.1 + seed)), len: [0.3, 0.34, 0.36].map((v) => v * len), wave: { amp: 2.2, hz: 0.33, phase: seed } });
  const P = c.map((q) => [q.x, q.y]), C = sample(P, 5), h = (u) => (WB * lerp(0.92, 1.36, ss(0, 0.8, u))) * k, e = c[3].ang * D, sw = ((c[3].ang - c[1].ang) * 0.35 + 3 * Math.sin(t * 2.3 + seed)) * D;
  return { svg: fringe(P[3], e, h(1), k, sw, seed) + strip(C, h, k, { shade: -side, phase: 0.02 }), tip: P[3], under: strip };
}
const past = (st, key, now) => { if (!st.past) return () => now; return (tt) => { if (tt >= (st.t ?? 0)) return now; const q = st.past(tt)?.[key]; return q ? neckOf(q, st) : now; }; };

// ---------- the wraps of ONE neck (hh round the collar's middle)
const BACK = [[-0.44, 0.04], [-0.3, -0.13], [0, -0.21], [0.3, -0.13], [0.44, 0.04]], UP = [[-0.42, -0.1], [-0.27, 0.035], [0, 0.1], [0.27, 0.035], [0.42, -0.1]], LOW = [[-0.52, 0.0], [-0.36, 0.215], [0, 0.325], [0.36, 0.215], [0.52, 0.0]];
const flake = (st, C, k) => { const f = Math.max(st.frost ?? 0, st.snow ?? 0); if (f < 0.05) return ""; let d = ""; for (let i = 0; i < 9; i++) { if (hash(i * 3.3 + 2) > 0.35 + f) continue; const p = C[Math.floor(hash(i * 7.7) * (C.length - 1))], x = p[0] + (hash(i) - 0.5) * 0.16 * k, y = p[1] - (0.04 + 0.09 * hash(i * 1.3)) * k, r = (0.012 + 0.014 * hash(i * 5)) * k; d += `M${f1(x - r)} ${f1(y)}l${f1(r)} ${f1(-r * 0.9)}l${f1(r)} ${f1(r)}l${f1(-r)} ${f1(r * 0.8)}Z`; } return `<path d="${d}" fill="${M.snowL}"/>`; };
function wrapOne(N, st, side, u = 1) {   // u < 1: only so much of it lies round the neck (0..0.4 behind, 0.4..1 across the front), from the side `from`
  const T = loc(N), k = N.k, w = WB * k, f = (L) => sample((side < 0 ? L : L.map(([x, y]) => [-x, y])).map(T), 5), bk = f(BACK), up = f(UP), lo = f(LOW);
  return { back: strip(bk, w * 0.9, k, { dark: 0.9, round: true, shade: 1 }), low: strip(lo, w * 1.12, k, { round: true, shade: 1 }) + flake(st, lo, k), up: strip(up, w, k, { round: true, shade: 1, phase: 0.07 }) + flake(st, up, k), T, k };
}
export function scarf(state, st = {}) {
  const at = { tips: [] }, seed = st.seed ?? 1, t = st.t ?? 0, pull = (key, now, p) => { const g = past(st, key, now); return (tt) => loc(g(tt))(p); };
  if (state === "one" || state === "loop") {
    const N = neckOf(st.neck, st), k = N.k, e = st.end ?? {}, side = e.side ?? (N.yaw > 0 ? -1 : 1), R = wrapOne(N, st, side); let ends = "";
    if (state === "one") for (const [q, sd, sh] of [[e, side, 0], ...(st.end2 ? [[st.end2, st.end2.side ?? -side, 3]] : [])]) if (!q.none) { const r = tail(st, pull("neck", N, [sd * 0.22, 0.24]), q, k, sd, seed + sh); ends += r.svg; at.tips.push(r.tip); }
    if (state === "one") return { back: R.back, front: ends + R.low + R.up, at };
    // the empty loop: two slack bands run from her neck to her hands, between the hands it hangs open
    const l = st.l, r = st.r, dr = (st.drop ?? 0.62) * k, w = WB * k, sway = Math.sin(t * 2.1 + seed) * 0.02 * k, m = l2(l, r, 0.5), sag = (a, b, s) => sample([a, l2(l2(a, b, 0.33), [l2(a, b, 0.33)[0], l2(a, b, 0.33)[1] + s], 1), l2(l2(a, b, 0.7), [l2(a, b, 0.7)[0], l2(a, b, 0.7)[1] + s * 0.9], 1), b], 5);
    const farArc = sample([[l[0], l[1]], [lerp(l[0], r[0], 0.2) + sway, m[1] + dr * 0.34], [m[0] + sway, m[1] + dr * 0.46], [lerp(l[0], r[0], 0.8) + sway, m[1] + dr * 0.34], [r[0], r[1]]], 5), nearArc = sample([[l[0], l[1]], [lerp(l[0], r[0], 0.1) + sway * 0.6, m[1] + dr * 0.62], [m[0] + sway * 1.4, m[1] + dr * 1.05], [lerp(l[0], r[0], 0.9) + sway * 0.6, m[1] + dr * 0.62], [r[0], r[1]]], 6);
    at.mid = nearArc[Math.floor(nearArc.length / 2)];
    return { back: R.back, front: strip(sag(R.T([-0.3, 0.16]), l, 0.22 * k), w * 0.95, k, { shade: 1 }) + strip(sag(R.T([0.3, 0.16]), r, 0.22 * k), w * 0.95, k, { shade: 1 }) + R.low + R.up + strip(farArc, w * 0.9, k, { dark: 0.85, shade: 1, round: true }) + strip(nearArc, w * 1.05, k, { shade: 1, round: true }), at };
  }
  // ---- two necks
  const A0 = neckOf(st.a, st), B0 = neckOf(st.b, st), k = (A0.k + B0.k) / 2, w = WB * k, left = A0.x <= B0.x, L = left ? A0 : B0, R = left ? B0 : A0, TL = loc(L), TR = loc(R), gap = (R.x - L.x) / k, dip = clamp(0.1 + (gap - 1) * 0.12, 0.04, 0.5), key = (N) => N === A0 ? "a" : "b";
  const mid = (y, d) => [(L.x + R.x) / 2, (L.y + R.y) / 2 + (y + d) * k], breathe = Math.sin(t * 1.5 + seed) * 0.008 * k;
  const upper = [TL([-0.46, -0.08]), TL([-0.26, 0.02]), TL([0.1, 0.1]), mid(0.13, dip * 0.9 + breathe / k), TR([-0.1, 0.1]), TR([0.26, 0.02]), TR([0.46, -0.08])], lower = [TL([-0.6, 0.12]), TL([-0.4, 0.27]), TL([0.05, 0.37]), mid(0.41, dip + breathe / k), TR([-0.05, 0.37]), TR([0.4, 0.27]), TR([0.6, 0.12])];
  const bk = (T) => strip(sample(BACK.map(([x, y]) => T([x, y])), 4), w * 0.9, k, { dark: 0.9, round: true, shade: 1 }), eL = (left ? st.endA : st.endB) ?? {}, eR = (left ? st.endB : st.endA) ?? {};
  const outer = (N, sd, e, sh) => { if (e.none) return ""; const r = tail(st, pull(key(N), N, [sd * 0.56, 0.2]), { lean: 0.42, len: 1.05, ...e }, k, sd, seed + sh); at.tips.push(r.tip); return r.svg; };
  if (state === "two") { const lo = sample(lower, 5), up = sample(upper, 5); at.mid = lo[Math.floor(lo.length / 2)]; return { back: bk(TL) + bk(TR), front: outer(L, -1, eL, 0) + outer(R, 1, eR, 4) + strip(lo, w * 1.1, k, { round: true, shade: 1 }) + flake(st, lo, k) + strip(up, w, k, { round: true, shade: 1, phase: 0.07 }) + flake(st, up, k), at }; }
  if (state === "through") {   // Hana (a) lays it round Mika (b): the upper band is there, the lower one travels from her side to the other
    const u = clamp(st.u ?? 0), aL = A0 === L, sd = aL ? 1 : -1, up = sample(aL ? upper : upper.slice().reverse(), 5), lo = sample(aL ? lower : lower.slice().reverse(), 5), u1 = ss(0, 0.62, u), u2 = ss(0.38, 1, u), Pu = part(up, 0, lerp(0.42, 1, u1)), Pl = part(lo, 0, lerp(0.34, 1, u2)), tip = (P, live) => { const n = P.length - 1, p = P[n], q = P[Math.max(0, n - 3)]; return Math.atan2(p[1] - q[1], p[0] - q[0]); };
    let s = outer(A0, -sd, st.endA ?? {}, 0); const B = B0, endU = u2;
    if (endU > 0.985) s += outer(B0, sd, st.endB ?? {}, 4);
    else { const p = Pl[Pl.length - 1], a0 = tip(Pl), hang = (0.35 + 0.7 * endU) * k, C = sample([p, [p[0] + Math.cos(a0) * 0.12 * k + sd * 0.05 * k, p[1] + 0.1 * k], [p[0] + sd * 0.16 * k, p[1] + hang * 0.6], [p[0] + sd * (0.14 + 0.2 * endU) * k, p[1] + hang]], 5), e = C[C.length - 1], f = C[C.length - 3]; s += fringe(e, Math.atan2(e[1] - f[1], e[0] - f[0]), w * 1.2, k, Math.sin(t * 6) * 0.08, seed) + strip(C, (v) => w * lerp(1.05, 1.2, v), k, { shade: -sd }); at.tips.push(e); }
    const pn = Pl[Pl.length - 1]; at.hand = pn; at.mid = lo[Math.floor(lo.length / 2)];
    return { back: bk(loc(A0)) + (u1 > 0.4 ? bk(loc(B0)) : ""), front: s + strip(Pl, w * 1.1, k, { round: true, shade: 1 }) + strip(Pu, w, k, { round: true, shade: 1, phase: 0.07 }), at };
  }
  if (state === "across") {   // over the table; a = Hana (keeps her own wraps), b = Mika
    const u = clamp(st.u ?? 0), sd = B0.x > A0.x ? 1 : -1, RA = wrapOne(A0, st, -sd), TB = loc(B0), sag = (st.sag ?? 0.42) * k, h0 = st.hand ?? TB([-sd * 0.45, 0.75]);
    // the hand's way: to her near shoulder, behind her own head, down over the far shoulder, across the front
    const W7 = [h0, TB([-sd * 0.5, 0.0]), TB([-sd * 0.3, -0.16]), TB([sd * 0.3, -0.16]), TB([sd * 0.46, -0.04]), TB([sd * 0.27, 0.05]), TB([0, 0.11]), TB([-sd * 0.2, 0.09])], way = sample(W7, 6), q = u * u * (3 - 2 * u), hand = u <= 0.001 ? h0 : part(way, 0, Math.max(0.004, q)).pop(), S7 = 1 / 7; at.hand = hand;
    const near = q <= S7 ? hand : W7[1], a = RA.T([sd * 0.34, 0.16]), m = l2(a, near, 0.5), C = sample([a, [lerp(a[0], near[0], 0.2), lerp(a[1], near[1], 0.2) + sag * 0.75], [m[0], m[1] + sag], [lerp(a[0], near[0], 0.82), lerp(a[1], near[1], 0.82) + sag * 0.6], near], 6); at.mid = C[Math.floor(C.length / 2)];
    const S = (L) => sample(L.map(([x, y]) => TB([x * sd, y])), 5), g2 = ss(0.72, 0.99, u); let back = RA.back, fr = "", mine = "";
    if (q > S7) back += strip(part(way, S7 * 0.9, Math.min(q, S7 * 4)), w * 0.9, k, { dark: 0.75, round: true, shade: 1 });
    const own = tail(st, pull("a", A0, [-sd * 0.24, 0.24]), { len: 0.8, ...(st.endA ?? {}) }, k, -sd, seed); if (!st.endA?.none) { at.tips.push(own.tip); fr += own.svg; }
    fr += strip(C, w * 1.02, k, { shade: 1, round: true }) + RA.low + RA.up;
    const endLen = lerp(0.42, 0.7, u), e2 = { len: endLen, lean: 0.1, ...(st.endB ?? {}) }, r = tail(st, () => hand, e2, k, -sd, seed + 5); at.tips.push(r.tip);
    if (g2 > 0.01) mine += strip(part(S(LOW.map(([x, y]) => [x * 0.92, y * 0.95])).reverse(), 0, g2), w * 1.05, k, { round: true, shade: 1 });
    if (!st.endB?.none) mine += r.svg; if (q > S7 * 4) mine += strip(part(way, S7 * 3.85, q), w, k, { round: true, shade: 1, phase: 0.07 });
    if (q > S7 * 1.4 && q < S7 * 3.7) { back += mine; mine = ""; }   // behind her head
    return { back, front: fr + mine, at };
  }
  throw new Error(`tt-scarf: no state "${state}" (have one, two, loop, across, through)`);
}

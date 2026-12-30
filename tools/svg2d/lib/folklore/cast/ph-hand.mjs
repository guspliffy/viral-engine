// The Pied Piper of Hamelin: THE HAND, the main character of the film. Papa's hand, in wood and alive, one hand for every big picture. Opus 5.6, 30 Dec 2026. After design/google/s3-cast + k15-coin-v2 + k20-last-v2.
// ============================== USAGE (after PH.mood(..)) ==============================
//   hand({ x, y (WRIST px), k (px wrist to middle finger tip), ang (deg, where the fingers point), pitch (+ = tips toward us), turn (roll round its long axis), persp 0..1, pose, to, u, c, p, a (extra bend per finger), th 0..1 (thumb folds), wood 0..1, lt 1 | -1, t, seed })
//     -> { under, mid, over, svg, T(u, v, n) -> px, at: { palm, tips [4], thumb, web, wrist }, scale }      draw under, then what lies IN the palm (coin, ribbon in front), then over (bent fingers, thumb)
//     we look into the palm, thumb up (ang 0 = fingers to the right). flip: true = mirrored.   poses: open (stiff, spread) | half | fist | coin (shut round a coin) | reach | flat | hold
//   sleeve({ h, len, dir, w }) -> { under, over, svg }     fur cuff + dark coat arm of this hand (h); svg = all three in order; else under, h.under, .., h.over, over
//   coin(x, y, r, o) -> svg      THE coin: thick, gold, lying (sq), standing (sq 1), turn
//   No nails, no knuckle lines on the living hand; joints of the wooden one are fine cuts.
// ===================================================================
import * as PP from "../../legend-ph-look.mjs";
import { chain, hull } from "./bn-hands.mjs";
const { M, INK, lerp, clamp, mix, hash, R1, ss, sm, brush, curve, fillP, oval, clipTo, uid } = PP, D = Math.PI / 180;
export const WOOD = { f: "#dfc297", s: "#ab8358", l: "#f4e2bd", d: "#7a5638", c: "#4c3223" };
const POSE = {
  open: { c: [2, -2, -1, 3], p: [9, 8, 9, 11], q: [6, 6, 7, 9], a: [13, 3, -8, -21], th: 0 }, flat: { c: [4, 4, 4, 4], p: [5, 5, 5, 5], q: [4, 4, 4, 4], a: [6, 2, -3, -9], th: .12 },
  half: { c: [34, 36, 40, 46], p: [40, 42, 46, 52], q: [22, 24, 26, 28], a: [7, 2, -4, -11], th: .3 }, fist: { c: [84, 86, 88, 92], p: [98, 100, 100, 98], q: [52, 52, 52, 50], a: [2, 0, -1, -3], th: 1 },
  coin: { c: [74, 76, 79, 84], p: [88, 90, 92, 94], q: [46, 46, 46, 46], a: [3, 1, -1, -4], th: .86 }, reach: { c: [-4, -8, -6, 0], p: [12, 9, 11, 14], q: [8, 6, 8, 10], a: [16, 4, -9, -25], th: -.08 }, hold: { c: [46, 48, 52, 58], p: [58, 60, 62, 66], q: [30, 30, 30, 30], a: [4, 1, -2, -6], th: .55 },
};
export const HAND_POSES = Object.keys(POSE);
const mixP = (A, B, u) => Object.fromEntries(Object.keys(A).map((k) => [k, Array.isArray(A[k]) ? A[k].map((v, i) => lerp(v, B[k][i], u)) : lerp(A[k], B[k], u)]));
const ROOT = [[.5, .165], [.525, .05], [.505, -.066], [.45, -.172]], LEN = [.415, .465, .425, .33], RAD = [.061, .063, .059, .051], SEG = [.46, .3, .24];
const TH = [[[.12, .13, .02], [.235, .275, .03], [.345, .395, .035], [.445, .5, .03]], [[.12, .12, .05], [.27, .2, .14], [.42, .12, .235], [.5, -.02, .235]]], TR = [.092, .083, .066, .054];
const tap = (P, w, c, a = 1) => brush(P, P.map((_, i) => (i === 0 || i === P.length - 1 ? .08 : 1) * w), c, a);
const area = (d, c, a = 1) => (d && a > .01 ? `<path d="${d}" fill="${c}"${a < .995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : ""), inkd = (d, w) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${R1(w * 2)}" stroke-linejoin="round"/>`;
export function hand(o) {
  const { x, y, k } = o, fat = o.fat ?? 1, P0 = POSE[o.pose ?? "open"], P = o.to ? mixP(P0, POSE[o.to], clamp(o.u ?? 0)) : P0, wood = o.wood ?? 1, lt = o.lt ?? 1, fl = o.flip ? -1 : 1, S = o.seed ?? 3, small = k < 150, lw = o.lw ?? clamp(2 + k * .0105, 2.2, 8.5), pr = o.persp ?? 0;
  const live = o.skin ?? { f: M.skNm, s: M.skNmS, l: M.skNmL }, W0 = o.woodC ?? { f: M.skWd, s: M.skWdS, l: M.skWdL, d: WOOD.d, c: WOOD.c }, C = { f: mix(live.f, W0.f, wood), s: mix(live.s, W0.s, wood), l: mix(live.l, W0.l, wood), d: mix(mix(live.s, INK, .3), W0.d, wood), c: mix(mix(live.s, INK, .55), W0.c, wood) };
  const a = (o.ang ?? 0) * D, pt = (o.pitch ?? 0) * D, tn = (o.turn ?? 0) * D, ca = Math.cos(a), sa = Math.sin(a);
  // hand space: u along the fingers, v to the thumb, n out of the palm (toward us)
  const T3 = (u, v, n = 0) => { const v1 = v * Math.cos(tn) - n * Math.sin(tn), n1 = v * Math.sin(tn) + n * Math.cos(tn), u1 = u * Math.cos(pt) - n1 * Math.sin(pt), z = u * Math.sin(pt) + n1 * Math.cos(pt), g = 1 / Math.max(.25, 1 - pr * z), X = u1 * g * k, Y = -v1 * fl * g * k; return [x + X * ca - Y * sa, y + X * sa + Y * ca, z, g]; }, T = (u, v, n = 0) => T3(u, v, n).slice(0, 2);
  const m = 15, F = [];
  for (let i = 0; i < 4; i++) {
    const c = (P.c[i] + (o.c?.[i] ?? 0)) * D, p = (P.p[i] + (o.p?.[i] ?? 0)) * D, q = (P.q[i] + (o.q?.[i] ?? 0)) * D, ab = (P.a[i] + (o.a?.[i] ?? 0)) * D * Math.cos(clamp(c, 0, 1.45)); let [u, v] = ROOT[i], n = 0; const Q = [T3(u - .07, v * .96, 0)], R = [fat * RAD[i] * k * T3(u, v, 0)[3]], L3 = [[u - .07, v, 0]];
    for (let j = 0; j <= m; j++) { const s = j / m; if (j) { const h = (j - .5) / m, g = c * ss(clamp((h + .08) / .22)) + p * ss(clamp((h - .36) / .2)) + q * ss(clamp((h - .68) / .16)), d = LEN[i] / m; u += d * Math.cos(g) * Math.cos(ab); v += d * Math.cos(g) * Math.sin(ab); n += d * Math.sin(g); } const w = T3(u, v, n), bump = 1 + .055 * Math.exp(-(((s - .46) / .07) ** 2)) + .035 * Math.exp(-(((s - .76) / .06) ** 2)) - .03 * Math.exp(-(((s - .25) / .12) ** 2)); Q.push(w); R.push(fat * RAD[i] * k * w[3] * lerp(1, .8, s) * bump); L3.push([u, v, n]); }
    F.push(mk(i, Q, R, c + p));
  }
  { const th = clamp(P.th + (o.th ?? 0), -.2, 1), A = TH[0], B = TH[1], C4 = A.map((q, i) => q.map((v, j) => lerp(v, B[i][j], th))), Q = [], R = []; if (th < 0) C4[3][1] += -.2 * th; for (let j = 0; j <= m; j++) { const s = j / m * 3, i = Math.min(2, Math.floor(s)), w = s - i, g = (e) => { const p0 = C4[Math.max(0, i - 1)][e], p1 = C4[i][e], p2 = C4[i + 1][e], p3 = C4[Math.min(3, i + 2)][e]; return .5 * (2 * p1 + (p2 - p0) * w + (2 * p0 - 5 * p1 + 4 * p2 - p3) * w * w + (3 * p1 - p0 - 3 * p2 + p3) * w ** 3); }, q = T3(g(0), g(1), g(2)); Q.push(q); R.push(fat * lerp(TR[i], TR[i + 1], w) * k * q[3] * (1 + .05 * Math.exp(-(((s - 1.95) / .3) ** 2)))); } F.push(mk(4, Q, R, th * 2)); }
  function mk(i, Q, R, bend) { const N = Q.length - 1, off = i < 4 ? 1 : 0, at = (s, q = 0) => { const f = clamp(s) * (N - off) + off, j = Math.min(N - 1, Math.floor(f)), w = f - j, A = Q[j], B = Q[j + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, r = lerp(R[j], R[j + 1], w); return [lerp(A[0], B[0], w) - (B[1] - A[1]) / l * r * q, lerp(A[1], B[1], w) + (B[0] - A[0]) / l * r * q]; }; return { i, Q, R, bend, at, z: (s) => Q[Math.round(clamp(s) * N)][2], r: (s) => R[Math.round(clamp(s) * N)] }; }
  // ---------- the palm: one hand-drawn outline
  const cup = (u, v) => .035 * Math.max(0, 1 - ((u - .3) / .32) ** 2) * (Math.abs(v) / .2) ** 2, out = [[-.16, .128], [-.02, .13], [.05, .165], [.13, .215], [.22, .235], [.31, .213], [.4, .195], [.48, .212], [.535, .2], [.565, .11], [.578, .0], [.555, -.1], [.52, -.2], [.46, -.226], [.34, -.236], [.2, -.232], [.08, -.196], [-.02, -.142], [-.16, -.132]], pal = curve(out.map(([u, v]) => T(u, v, cup(u, v))), [0, 18]);
  const web = hull([T(.2, .18, .01), T(.32, .27 * (1 - .3 * P.th), .02 + .08 * Math.max(0, P.th)), T(.42, .17, 0)], [.07, .045, .05].map((v) => v * k), 12);
  const lx = -lt * .02 * k, up = -.026 * k, de = o.de ? [o.de[0] * k, o.de[1] * k] : [-lx, up];   // the light comes from above, a little from the side
  const shiftC = (f, e0 = 0) => { const n = f.Q.length; return [f.Q.map((q, j) => { const e = lerp(e0, 1, ss(clamp(j / n / .25))); return [q[0] + de[0] * e * .72, q[1] + de[1] * e * .72]; }), f.R.map((r, j) => Math.max(1, r - .021 * k * ss(clamp(j / n / .25))))]; };
  const g3 = (i, j) => hash(S * 7.3 + i * 13.7 + j * 3.1);
  const fing = (f, from = 0, to = 1) => {   // one finger or the thumb: ink that swells from the root, shadow tone, light tone, grain, joints
    const n = f.Q.length - 1, th4 = f.i === 4, a0 = th4 ? .34 : -.2, ramp = (j) => ss(clamp((j / n - a0) / .16)), cutF = (P) => P.filter((_, j) => j / n >= from - .001 && j / n <= to + .001), d = chain(cutF(f.Q), cutF(f.R)), id = uid("f"); let s = area(chain(cutF(f.Q), cutF(f.R.map((r, j) => r + lw * ramp(j) - 1.5 * (1 - ramp(j))))), INK);
    s += area(chain(cutF(f.Q), cutF(f.R.map((r, j) => r - 1.6 * (1 - ramp(j))))), C.s) + area(chain(...shiftC(f).map(cutF)), C.f);
    let e = ""; const open = 1 - clamp(f.bend / 1.6);
    if (!small) {
      e += tap([.36, .5, .64].map((v) => f.at(v, f.i === 4 ? -.42 : -.46)), .02 * k, C.l, .95) + tap([.8, .88, .95].map((v) => f.at(v, -.36)), .022 * k, C.l, .95);
      if (wood > .05) for (let j = 0; j < 6; j++) { const q = lerp(-.74, .78, (j + .4 * g3(f.i, j)) / 5.4), s0 = lerp(.02, .5, g3(f.i, j + 9)), s1 = Math.min(.96, s0 + .24 + .4 * g3(f.i, j + 20)); e += tap([0, .33, .66, 1].map((v) => f.at(lerp(s0, s1, v), q * (1 - .12 * v) + .06 * Math.sin(v * 5 + j))), (.0052 + .004 * g3(f.i, j + 4)) * k, j % 3 === 2 ? C.l : C.d, .62 * wood); }
      if (f.i < 4) for (const v of [.44, .75]) { const w = .9; e += tap([-w, -.4, .3, w * .9].map((q) => { const p = f.at(v + .02 * (1 - q * q), q); return p; }), lerp(.009, .0125, wood) * k, wood > .4 ? C.c : C.s, wood > .4 ? .85 : .9); if (wood > .4) e += tap([-w * .8, 0, w * .7].map((q) => f.at(v + .035, q)), .008 * k, C.l, .8); } else e += tap([-.9, -.2, .8].map((q) => f.at(.66, q)), .011 * k, wood > .4 ? C.c : C.s, .85);
      if (wood < .6 && open > .2) e += oval(...f.at(.9, .1), f.r(.9) * .62, f.r(.9) * .7, "#d8765a", .2 * (1 - wood));   // living blood in the finger tips
    }
    return s + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${e}</g>`;
  };
  let mid = ""; const L = (Q, w, c, al) => tap(Q.map((q) => T(...q)), w * k, c, al);
  if (!small) {
    // the ball of the thumb and the edge of the hand, then the three lines everybody has
    mid += brush([[.0, .02], [.1, -.012], [.21, .01], [.3, .075], [.35, .15]].map((q) => T(...q)), [.004, .034, .05, .036, .004].map((v) => v * k), mix(C.f, C.s, .55), .75);
    mid += brush([[.02, -.13], [.16, -.185], [.32, -.19], [.44, -.17]].map((q) => T(...q)), [.004, .04, .045, .004].map((v) => v * k), mix(C.f, C.s, .5), .8);
    mid += brush([[.06, .13], [.14, .165], [.22, .172], [.29, .15]].map((q) => T(...q)), [.004, .035, .035, .004].map((v) => v * k), C.l, .7) + brush([[.2, -.08], [.32, -.09], [.43, -.07]].map((q) => T(...q)), [.004, .03, .004].map((v) => v * k), C.l, .55);
    mid += L([[.02, .01], [.1, -.018], [.2, -.002], [.29, .055], [.355, .135], [.375, .17]], .0125, wood > .4 ? C.d : C.s, .95) + L([[.375, .165], [.36, .09], [.31, .0], [.25, -.09], [.215, -.15]], .0105, wood > .4 ? C.d : C.s, .9) + L([[.46, .1], [.41, .04], [.385, -.06], [.375, -.15], [.36, -.215]], .0115, wood > .4 ? C.d : C.s, .95);
    for (let i = 0; i < 4; i++) { const [u, v] = ROOT[i]; mid += L([[u + .008, v + .056], [u + .022, v], [u + .004, v - .05]], .0095, wood > .4 ? C.d : C.s, .85 * (1 - clamp(P.c[i] / 60))); }
    for (const v of [.1, .03, -.05]) mid += L([[-.05, v + .03], [-.045, v], [-.052, v - .03]], .007, C.d, .8);
    if (wood > .05) {   // carved from one piece: the grain runs from the wrist to the fingers and round the ball of the thumb
      for (let i = 0; i < 17; i++) { const v0 = lerp(.12, -.13, i / 16), v1 = lerp(.17, -.2, i / 16), u0 = lerp(-.15, .1, g3(8, i)), u1 = u0 + .2 + .34 * g3(9, i); if (v0 > .0 && i < 8 && i % 2) continue; mid += L([0, .35, .7, 1].map((w) => { const u = lerp(u0, u1, w); return [u, lerp(v0, v1, clamp((u + .1) / .6)) + .008 * Math.sin(u * 17 + i)]; }), .0046 + .0032 * g3(10, i), i % 4 === 3 ? C.l : C.d, .6 * wood); }
      for (let j = 1; j < 5; j++) mid += L([-.9, -.3, .3, .95].map((e) => [.165 + Math.cos(2.3 + e * 1.25) * (.03 + .029 * j) * 1.25, .125 + Math.sin(2.3 + e * 1.25 - 3.4) * (.022 + .021 * j)]), .0052, C.d, .55 * wood);
      mid += L([[.42, -.14], [.35, -.128], [.285, -.142]], .0125, C.c, .9 * wood) + L([[.0, .075], [.055, .07], [.1, .088]], .0105, C.c, .85 * wood) + L([[.47, .13], [.43, .118], [.395, .126]], .009, C.c, .8 * wood);
    }
    mid += o.palmArt?.(T, k) ?? "";
  }
  const ord = [3, 2, 1, 0, 4], lifted = (f) => f.bend > .5 || f.i === 4 && P.th + (o.th ?? 0) > .25, id = uid("pm"), web0 = lifted(F[4]) ? "" : web;
  let under = inkd(pal, lw) + (web0 ? inkd(web0, lw) : "") + F.map((f) => inkd(chain(f.Q, f.R), lw)).join("");
  // cast shadow of bent fingers on the palm
  const sh = F.filter(lifted).map((f) => area(chain(f.Q.map((q, j) => [q[0] + lt * .02 * k + .12 * k * Math.max(0, q[2] - f.Q[1][2]) * lt, q[1] + .035 * k + .2 * k * Math.max(0, q[2] - f.Q[1][2])]), f.R), C.d, .42)).join("");
  under += ord.slice(0, 4).map((i) => F[i]).map((f) => lifted(f) ? fing(f, 0, .34) : fing(f)).join("");
  under += area(pal, C.s) + (web0 ? area(web0, C.s) : "") + `<clipPath id="${id}"><path d="${pal}"/>${web0 ? `<path d="${web0}"/>` : ""}</clipPath><g clip-path="url(#${id})">` + (web0 ? area(hull([T(.2, .18), T(.32, .26), T(.42, .17)].map((p) => [p[0] + de[0] * .4, p[1] + de[1] * .5]), [.065, .04, .045].map((v) => v * k), 12), C.f) : "") + area(curve(out.map(([u, v], i) => { const p = T(u, v, cup(u, v)); return [p[0] + de[0], p[1] + de[1] * 1.1]; }), [0, 18]), C.f) + mid + sh + "</g>";
  const ups = ord.map((i) => F[i]).filter(lifted).sort((p, q) => p.i === 4 ? 1 : q.i === 4 ? -1 : q.i - p.i); if (!lifted(F[4])) under += fing(F[4]);
  // the root of a bent finger melts into the palm
  const over = ups.map((f) => fing(f, f.i === 4 ? 0 : .27)).join("");
  return { under, over, svg: under + over, T, T3, k, ang: o.ang ?? 0, fl, wood, lw, C, lt, at: { palm: T(.27, -.01, .02), wrist: [x, y], tips: F.slice(0, 4).map((f) => f.at(1)), thumb: F[4].at(1), web: T(.36, .2, .02), finger: (i, s, q) => F[i].at(s, q) }, F };
}
const furC = () => ({ f: "#7a5236", s: "#452b1f", l: "#a87a50", d: "#2c1a16" });
// tufts of fur along a closed or open line: every tuft leans with the wind
export function fur(P, r, o = {}) { const c = o.c ?? furC(), n = o.n ?? 60, S = o.seed ?? 5, t = o.t ?? 0, L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const tot = L[L.length - 1], at = (s) => { s = clamp(s) * tot; let i = 1; while (i < P.length - 1 && L[i] < s) i++; const w = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]), a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [lerp(a[0], b[0], w), lerp(a[1], b[1], w), (b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }; let d = "";
  for (let i = 0; i < n; i++) { const s = (i + .5) / n, p = at(s), q = at(s + .9 / n), z = at(s - .9 / n), h = r * (.75 + .6 * hash(S + i * 3.3)), le = (hash(S + i * 5.1) - .5) * .9 + .1 * Math.sin(t * 1.7 + i * .4), g = o.out ?? 1, tx = p[0] + p[2] * h * g + p[3] * h * le, ty = p[1] + p[3] * h * g - p[2] * h * le; d += `M${R1(z[0])} ${R1(z[1])}Q${R1(p[0] + p[2] * h * .55 * g)} ${R1(p[1] + p[3] * h * .55 * g)} ${R1(tx)} ${R1(ty)}Q${R1(p[0] + p[2] * h * .3 * g + (q[0] - p[0]) * .7)} ${R1(p[1] + p[3] * h * .3 * g + (q[1] - p[1]) * .7)} ${R1(q[0])} ${R1(q[1])}Z`; } return d; }
// a pelt: closed outline P with tufts all round, tone rows inside
export function pelt(P, r, o = {}) { const c = o.c ?? furC(), lw = o.lw ?? 5, d0 = curve(P, o.cor ?? []), Q = [...P, P[0]], S = o.seed ?? 5, xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys), out = fur(Q, r, { ...o, out: o.out ?? 1, n: o.n ?? 46 }), id = uid("fu"), flow = o.flow ?? [.2, 1]; let ins = "";
  const N = o.hairs ?? 90; for (let i = 0; i < N; i++) { const px = lerp(X0, X1, hash(S + i * 1.7)), py = lerp(Y0, Y1, hash(S + i * 4.3)), l = r * (1 + 1.1 * hash(S + i * 2.9)), a = Math.atan2(flow[1], flow[0]) + (hash(S + i * 6.1) - .5) * .9, e = [px + Math.cos(a) * l, py + Math.sin(a) * l], m = [(px + e[0]) / 2 + Math.sin(a) * l * .16, (py + e[1]) / 2 - Math.cos(a) * l * .16]; ins += tap([[px, py], m, e], r * (.16 + .12 * hash(i)), i % 5 < 2 ? c.s : i % 5 < 4 ? c.l : c.d, i % 5 < 2 ? .85 : .6); }
  return `<path d="${out}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * 1.6)}" stroke-linejoin="round"/>` + inkd(d0, lw * .9) + area(out, c.f) + area(d0, c.f) + `<clipPath id="${id}"><path d="${d0}"/><path d="${out}"/></clipPath><g clip-path="url(#${id})">${o.shade ? area(o.shade, c.s, .7) : ""}${ins}</g>`; }
// the arm of the coat: from the wrist back along dir (deg, away from the hand)
export function sleeve(o) {
  const { h } = o, k = h.k, a = (o.dir ?? h.ang + 180) * D, w0 = (o.w ?? .2) * k, L = (o.len ?? 1.2) * k, p0 = h.at.wrist, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, q = (u, v) => [p0[0] + ux * u * k + nx * v * k, p0[1] + uy * u * k + ny * v * k], sg = ny < 0 ? 1 : -1 /* sg*v up */, lw = h.lw, c = { f: M.coat, s: M.coatS, l: M.coatL }, w = w0 / k, l = L / k, up = (u, v) => q(u, v * sg);
  const bow = o.bow ?? 0, tp = o.taper ?? 1, body = [up(.16, w * 1.12), up(.45, w * 1.32 * (1 + tp) / 2 + bow), up(l * .7, w * 1.55 * tp + bow), up(l * .94, w * 1.3 * tp), ...(o.round ? [up(l + w * .5, w * .72 * tp), up(l + w * .5, -w * .66 * tp)] : [up(l + w * .7, w * .2)]), up(l * .96, -w * 1.2 * tp), up(l * .6, -w * 1.72 * (1 + 2 * tp) / 3 + bow), up(.4, -w * 1.5 + bow), up(.16, -w * 1.22)], cf = o.cuff ?? .78, d = curve(body, [0, 8]);
  const fold = (L0, ww, col, al) => tap(L0.map(([u, v]) => up(u, v * w)), ww * k, col, al);
  let s = inkd(d, lw) + area(d, c.f) + clipTo(d, brush([up(.1, -w * 1.25), up(.5, -w * 1.2), up(l, -w * 1.3)], [w * k * .9, w * k * 1.1, w * k * 1.3], c.s, .85) + fold([[.2, .9], [.5, 1.0], [l * .9, 1.15]], .03, c.l, .75) + [[.36, .9, .5, -.4, .44, -1.2], [.62, 1.2, .74, 0, .66, -1.1], [.92, 1.2, 1.04, .1, .98, -1]].map(([u0, v0, u1, v1, u2, v2]) => fold([[u0, v0], [u1, v1], [u2, v2]], .026, c.s, .95) + fold([[u0 + .04, v0], [u1 + .035, v1], [u2 + .03, v2 * .4]], .011, c.l, .7)).join(""));
  if (o.shirt) return { under: s, over: "", svg: s + h.svg };
  // linen that looks out, then the fur
  const li = curve([up(-.005, w * .74), up(.1, w * .86), up(.1, -w * .9), up(-.005, -w * .78), up(.018, 0)], [0, 1, 2, 3]); s = s + inkd(li, lw * .9) + area(li, M.lin) + clipTo(li, tap([up(.02, -w * .5), up(.06, -w * .55), up(.1, -w * .5)], .05 * k, M.linS));
  const F = [[-.02, .98], [-.035, .45], [-.03, -.1], [-.035, -.62], [-.02, -1.12], [.1, -1.46], [.25, -1.5], [.36, -1.2], [.375, -.5], [.37, .2], [.355, .95], [.25, 1.34], [.09, 1.3]].map(([u, v]) => up(u * cf, v * w));
  const P2 = pelt(F, .042 * k, { n: 54, hairs: 110, seed: 4, lw, t: o.t, flow: [-ux * .6 + .1, .9], shade: curve([up(.0, -w * .55), up(.2, -w * .5), up(.42, -w * .6), up(.42, -w * 1.7), up(.0, -w * 1.6)], []) });
  return { under: s, over: P2, svg: s + h.svg + P2 };
}
export function coin(x, y, r, o = {}) {
  const sq = o.sq ?? .5, rot = o.rot ?? 0, th = (o.th ?? .16) * r, lw = o.lw ?? clamp(r * .06, 1.6, 6), G = o.c ?? { f: "#eab93c", s: "#a86f1e", l: "#fff0a8", d: "#7a4a16" }, e = (R, dy, c, a) => oval(x, y + dy, R, R * sq, c, a); let s = oval(x, y + th, r + lw, r * sq + lw, INK) + oval(x, y, r + lw, r * sq + lw, INK) + e(r, th, G.s) + e(r, 0, G.f) + `<rect x="${R1(x - r)}" y="${R1(y)}" width="${R1(2 * r)}" height="${R1(th)}" fill="${G.s}"/>` + e(r, 0, G.f);
  if (r > 12) s += `<ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(r * .8)}" ry="${R1(r * .8 * sq)}" fill="none" stroke="${G.s}" stroke-width="${R1(r * .06)}"/>` + clipTo(`M${R1(x - r)} ${R1(y)}a${R1(r)} ${R1(r * sq)} 0 1 0 ${R1(2 * r)} 0a${R1(r)} ${R1(r * sq)} 0 1 0 ${R1(-2 * r)} 0`, tap([[x - r * .9, y - r * sq * .1], [x - r * .5, y - r * sq * .72], [x + r * .1, y - r * sq * .86]], r * .13, G.l, .95) + tap([[x - r * .34, y + r * sq * .34], [x, y - r * sq * .5], [x + r * .34, y + r * sq * .34]], r * .1, G.s, .9) + tap([[x - r * .2, y + r * sq * .08], [x + r * .2, y + r * sq * .08]], r * .09, G.s, .9) + tap([[x - r * .42, y + r * sq * .36], [x, y + r * sq * .46], [x + r * .42, y + r * sq * .36]], r * .08, G.s, .9));
  return rot ? `<g transform="rotate(${R1(rot)} ${R1(x)} ${R1(y)})">${s}</g>` : s;
}
// the sky-blue ribbon along points: a flat band that shows its darker back where it turns over
export function ribbon(P, w, o = {}) { const c = { f: M.rib, s: M.ribS, l: M.ribL }, lw = o.lw ?? clamp(w * .12, 1.8, 6), n = P.length, W = o.W ?? P.map(() => 1), d = PP.brushD(P, W.map((v) => v * w)); return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/>` + area(d, o.back ? c.s : c.f) + clipTo(d, brush(P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + (b[1] - a[1]) / l * w * .3, p[1] - (b[0] - a[0]) / l * w * .3]; }), W.map((v) => v * w * .2), o.back ? c.f : c.l, .8) + brush(P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * w * .36, p[1] + (b[0] - a[0]) / l * w * .36]; }), W.map((v) => v * w * .26), c.s, .8)); }
void sm; void fillP;

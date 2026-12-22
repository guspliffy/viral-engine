// Jiangshi: HANDS and ARMS of the living, and the bare hands Dad borrows (B1, 22 Dec 2026). Truth: key-I1-v2, key-I7. Mittens: ONE outline, a clear thumb, no finger lines.
// ============================== USAGE ==============================
//   import { hand, handAt, arm, limb } from "./js-hands.mjs";      JS.resetIds() + JS.mood(..) first in every frame
//   hand(pose, { x, y (WRIST, screen px), k (px per hh of that person), ang (deg clockwise; 0 = the hand works toward screen RIGHT, -90 up, 90 down), side 1 | -1 (which side the thumb is on: with ang 0 the thumb
//        is up for 1, down for -1), who "girl" | "mom" | "walker" | "dad" (size + default skin), size (extra factor), skin: { f, s } (Dad: always pass it), light 1 | -1 (lamp right | left),
//        to + u (on the way to another pose, every point moves: { to: "point", u: 0.4 }), owner "girl.near" (gate log), fdir + stub (= arm().dir / .stub), grey: { u 0..1, f, s } (another skin runs in from the finger ends to the wrist, hard edge) })
//      -> { svg, under, over, at: { wrist, palm, tip (end of the mitten), thumb, finger (end of the pointing finger), grip } }     under = what lies BEHIND the held thing, over = in front; svg = both
//      grip = where the held thing (or the touched place) sits: pinch point, fist hole, the middle of a flat palm, the fingertip of point / press.
//   handAt(pose, { grip: [x, y], ... })   the same, the grip lands exactly there (by: "tip" | "palm" | "thumb" | "finger" = another point)
//   POSES   rest (hangs, use ang 90) | flat (on a mouth, a back, a chest, a cheek) | point (one finger) | press (the finger bent down onto something) | pinch (thumb + one finger, holds a paper by its edge) | palmUp (offered) |
//           fist | grip (round a handle that crosses it at 90 deg: bell, lantern ring) | push (both palms against a stool) | feel (open, thumb wide, searching) | thumb (cups a cheek, the thumb strokes: grip = the thumb's end) | clasp (round another hand)
//   arm({ from: [x, y] shoulder, to: [x, y] wrist, k, who "girl" | "mom" | "walker", bend 1 | -1 (side of the elbow, FIXED per shot: 1 = clockwise of the line shoulder -> wrist), l: [upper, fore] hh, light, elbow: [x, y] (typed),
//         size (sleeve width), root: true (the shoulder flows out of a torso of the same cloth: no ink over the shoulder, draw .pre UNDER the torso; body: [x, y] = the chest, there the line starts at the armpit), part: "fore" (upper arm hidden), pat: deg (girl: how the sparrows sit on the sleeve; -80 = upright on a hanging arm, 0 = along it), owner })
//      -> { svg, pre, wrist (softly clamped to the reach: put the hand HERE), elbow, dir (deg), stub, miss (px) }
//   limb({ from, pose, grip: [x, y] | wrist: [x, y], ang, ...all of arm and hand }) -> { arm, pre, under, over, at, dir, elbow, miss }   arm + hand solved together. This is the one to use.
//      left out ang = the pose's natural angle on this forearm. flexMax 60 = how far the wrist may bend. to2 + u = blend to another hand pose.
//   Sleeves: girl = padded plum, sparrows, quilt seams, too long | mom = grey-blue with small four-petal flowers | walker = ochre, patched, frayed.
//   Tools for bodies: path, poly, sample, tubePts, ink, taperLine, f1, motif(kind "bird" | "dots" | "flower", x, y, r, ang), stamp()   SIZE, REACH (hh)
// Pure functions: no state, no random.
import * as JS from "../../legend-js-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix } = JS, D = Math.PI / 180;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- drawing tools (screen px)
// a curve through typed points; [x, y, 1] = a cut corner
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)], r1 = (v) => Math.round(v * 10) / 10, g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`;
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export const poly = (P, closed = true) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + (closed ? "Z" : "");
export function sample(P, st = 4) {
  const N = P.length, out = [], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h, p[1] + Math.sin(an + v) * h]), a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(C[N - 1], a, w(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, w(0)) : [])];
}
export function ink(d, w, { col = E.ink, swell = 0.2 } = {}) {
  const a = `fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
  if (!swell || w < 4) return `<path d="${d}" ${a}/>`;
  const id = JS.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
export function taperLine(P, w, { col = E.ink, a = 0.12, b = 0.12, op = 1 } = {}) {
  const C = sample(P, 3);
  return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
export const lineW = (k) => Math.max(3.5, 0.026 * k);
export const skinOf = (who) => who === "walker" ? { f: M.wskin, s: M.wskinS } : who === "dad" ? { f: M.waxF, s: M.waxS } : { f: M.skin, s: mix(M.skin, M.skinS, 0.75) };

// ---------- the poses. 1 = an open hand, wrist to its end; wrist at 0,0, working toward the right, thumb up. T thumb; A B C the mitten's three inner lobes: [root, joint, tip] (they lie together: one round outline)
// under = drawn behind the held thing, top = drawn over the rest with its own ink, arm = the natural forearm direction (deg)
const PALM = [[-0.06, -0.15], [0.14, -0.21], [0.34, -0.25], [0.52, -0.25], [0.62, -0.02], [0.54, 0.24], [0.36, 0.26], [0.15, 0.22], [-0.06, 0.15]];
const FISTP = [[-0.06, -0.15], [0.12, -0.24], [0.32, -0.29], [0.5, -0.24], [0.56, -0.01], [0.5, 0.22], [0.34, 0.28], [0.15, 0.23], [-0.06, 0.15]];
const A = {};
const add = (n, o) => { const pm = o.palm ?? PALM, e = pm.length - 1; A[n] = { under: [], top: [], arm: 0, ...o, palm: [[0.01, pm[0][1] * 0.96], ...pm.slice(1, e), [0.01, pm[e][1] * 0.96], [-0.1, 0]], w: { T: [0.125, 0.108], A: [0.14, 0.142], B: [0.145, 0.152], C: [0.135, 0.142], ...(o.w ?? {}) } }; };
const FLAT = { A: [[0.4, -0.11], [0.62, -0.12], [0.8, -0.09]], B: [[0.42, 0.0], [0.66, 0.0], [0.84, 0.01]], C: [[0.4, 0.12], [0.6, 0.12], [0.78, 0.11]] };
add("flat", { mitt: true, ...FLAT, T: [[0.14, -0.1], [0.31, -0.29], [0.49, -0.37]], grip: [0.52, 0.0] });
add("rest", { mitt: true, arm: -4, T: [[0.14, -0.09], [0.32, -0.25], [0.54, -0.27]], A: [[0.4, -0.11], [0.63, -0.1], [0.81, 0.0]], B: [[0.4, 0.02], [0.63, 0.04], [0.8, 0.1]], C: [[0.38, 0.12], [0.56, 0.15], [0.73, 0.18]], grip: [0.6, 0.12] });
add("feel", { mitt: true, arm: -10, ...FLAT, A: [[0.4, -0.12], [0.64, -0.14], [0.84, -0.14]], B: [[0.42, 0.0], [0.68, -0.02], [0.87, -0.05]], T: [[0.14, -0.1], [0.27, -0.33], [0.36, -0.52]], grip: [0.88, -0.02] });
add("push", { mitt: true, arm: 24, T: [[0.14, -0.1], [0.36, -0.28], [0.52, -0.42]], A: [[0.4, -0.12], [0.64, -0.14], [0.82, -0.18]], B: [[0.42, 0.0], [0.68, -0.02], [0.87, -0.07]], C: [[0.4, 0.12], [0.62, 0.12], [0.79, 0.07]], grip: [0.46, 0.14] });
add("palmUp", { mitt: true, arm: -14, palm: [[-0.06, -0.14], [0.13, -0.2], [0.33, -0.21], [0.52, -0.2], [0.62, -0.05], [0.54, 0.13], [0.38, 0.21], [0.17, 0.2], [-0.06, 0.15]], T: [[0.13, -0.08], [0.23, -0.31], [0.38, -0.46]], A: [[0.42, -0.1], [0.66, -0.14], [0.84, -0.18]], B: [[0.42, -0.02], [0.68, -0.05], [0.87, -0.1]], C: [[0.4, 0.07], [0.64, 0.05], [0.83, -0.01]], grip: [0.5, -0.2] });
const CURL = { B: [[0.3, 0.02], [0.46, 0.04], [0.55, 0.05]], C: [[0.28, 0.12], [0.42, 0.14], [0.49, 0.14]] };
add("point", { palm: FISTP, ...CURL, T: [[0.14, -0.06], [0.32, 0.0], [0.48, 0.03]], A: [[0.36, -0.15], [0.68, -0.18], [0.98, -0.17]], top: ["T"], by: "finger", grip: [1.07, -0.17], w: { T: [0.115, 0.1], A: [0.125, 0.092] } });
add("press", { arm: -14, palm: FISTP, ...CURL, T: [[0.14, -0.04], [0.34, 0.04], [0.52, 0.06]], A: [[0.34, -0.16], [0.68, -0.27], [0.95, -0.14]], top: ["T"], by: "finger", grip: [1.03, -0.1], w: { T: [0.115, 0.1], A: [0.125, 0.092] } });
add("pinch", { arm: 4, palm: FISTP, T: [[0.16, 0.0], [0.42, 0.05], [0.72, 0.04]], A: [[0.34, -0.14], [0.62, -0.25], [0.8, -0.09]], B: [[0.32, 0.06], [0.46, 0.12], [0.53, 0.17]], C: [[0.3, 0.12], [0.4, 0.17], [0.45, 0.2]], grip: [0.86, -0.01], top: ["T"], under: ["A"], w: { T: [0.115, 0.092], A: [0.12, 0.092], B: [0.12, 0.11], C: [0.12, 0.11] } });
const CLOSED = { A: [[0.28, -0.12], [0.42, -0.12], [0.5, -0.1]], B: [[0.28, 0.0], [0.44, 0.0], [0.53, 0.01]], C: [[0.26, 0.12], [0.41, 0.12], [0.49, 0.11]] };
add("fist", { palm: FISTP, ...CLOSED, T: [[0.14, -0.06], [0.31, 0.0], [0.45, 0.03]], grip: [0.42, 0.0], top: ["T"], w: { T: [0.115, 0.1] } });
add("grip", { mitt: true, palm: FISTP, ...CLOSED, T: [[0.14, -0.16], [0.34, -0.27], [0.52, -0.3]], grip: [0.44, 0.0], under: ["T"] });
add("thumb", { mitt: true, arm: 10, A: [[0.4, -0.1], [0.64, -0.07], [0.81, 0.01]], B: [[0.42, 0.02], [0.64, 0.05], [0.81, 0.11]], C: [[0.38, 0.12], [0.56, 0.16], [0.74, 0.19]], T: [[0.14, -0.1], [0.36, -0.3], [0.6, -0.4]], by: "thumb", grip: [0.66, -0.42], w: { T: [0.125, 0.1] } });
add("clasp", { arm: -8, T: [[0.16, -0.1], [0.38, -0.12], [0.6, -0.01]], A: [[0.4, -0.08], [0.64, 0.02], [0.72, 0.18]], B: [[0.38, 0.04], [0.56, 0.14], [0.62, 0.27]], C: [[0.34, 0.12], [0.46, 0.21], [0.5, 0.31]], grip: [0.44, 0.08], under: ["palm", "A", "B", "C"], top: ["T"], w: { T: [0.12, 0.095] } });
export const HANDS = A;
export const SIZE = { girl: 0.45, mom: 0.44, walker: 0.46, dad: 0.54 };
const FN = ["T", "A", "B", "C"], ALL = ["palm", ...FN];
const lp = (a, b, u) => a.map((p, i) => l2(p, b[i], u));
function poseOf(n, to, u = 0) {
  const a = A[n]; if (!a) throw new Error(`js-hands: no pose "${n}" (have ${Object.keys(A).join(", ")})`);
  if (!to || u <= 0) return a; const b = A[to]; if (!b) throw new Error(`js-hands: no pose "${to}"`); if (u >= 1) return b;
  const o = u < 0.5 ? a : b, r = { under: o.under, top: o.top, mitt: o.mitt, arm: lerp(a.arm, b.arm, u), palm: lp(a.palm, b.palm, u), grip: l2(a.grip, b.grip, u), w: {} };
  for (const f of FN) { r[f] = lp(a[f], b[f], u); r.w[f] = l2(a.w[f], b.w[f], u); }
  return r;
}
export const natural = (n, side = 1, to, u) => poseOf(n, to, u).arm * side;     // the forearm direction the pose wants at ang 0
const place = (o) => { const S = (SIZE[o.who ?? "girl"] ?? 0.45) * (o.k ?? 200) * (o.size ?? 1), side = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a), X = o.x ?? 0, Y = o.y ?? 0; return { S, side, T: (p) => { const x = p[0] * S, y = p[1] * S * side; return [X + x * c - y * s, Y + x * s + y * c]; } }; };

export function hand(name, o = {}) {
  const P = poseOf(name, o.to, clamp(o.u ?? 0)), { S, side, T } = place(o), k = o.k ?? 200, w = o.w ?? lineW(k), slim = w * 0.45, lt = o.light ?? -1, X = o.x ?? 0, Y = o.y ?? 0;
  const sk = o.skin ?? skinOf(o.who), fdir = (o.fdir ?? (o.ang ?? 0) + P.arm * side) * D, stub = o.stub ?? { len: 0.1 * k }, hw = (d) => 0.152 * S + d * 0.04 - slim * 0.6;
  const C = {}, HW = {}, D1 = { palm: path(P.palm.map(T)) }; for (const f of FN) { C[f] = sample(P[f].map(T), 4); const [a, b] = P.w[f].map((v) => v * S); HW[f] = (s) => Math.max(1, lerp(a, b, s) - slim); D1[f] = path(tubePts(C[f], HW[f])); }
  // one smooth end over the three inner lobes: a mitten, no bumps
  if (P.mitt) { const TA = tubePts(C.A, HW.A), TC = tubePts(C.C, HW.C), n = C.A.length, e = (f, v) => { const c = C[f], m = c.length - 1, a = Math.atan2(c[m][1] - c[m - 1][1], c[m][0] - c[m - 1][0]) + v * side, h = HW[f](1); return [c[m][0] + Math.cos(a) * h, c[m][1] + Math.sin(a) * h]; }, As = side > 0 ? TA.slice(0, n) : TA.slice(n + 3).reverse(), Cs = side > 0 ? TC.slice(n + 3) : TC.slice(0, n).reverse();
    D1.A = path([As[0], As[4], As[8], e("A", -0.55), e("B", 0), e("C", 0.55), Cs[0], Cs[4], Cs[8]]); D1.B = D1.C = ""; }
  // the last bit of the wrist belongs to the hand: it comes out of the cuff as one outline with the mitten
  const q = (d) => [X + Math.cos(fdir) * d, Y + Math.sin(fdir) * d], sl = stub.len, into = 0.2 * S;
  const st0 = tubePts([-sl, -sl * 0.5, 0, into].map(q), (v) => hw([sl, sl * 0.5, 0, 0][Math.round(v * 3)]), { tip: false });
  const has = (L, f) => L.includes(f), un = P.under;
  const layer = (L0, top) => {
    const L = L0.filter((f) => D1[f]);
    if (!L.length && !top.length) return ""; let s = ""; const wr = has(L, "palm"), IN = `fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"`;
    if (L.length) {
      if (wr) s += `<path d="${path(st0.slice(0, 4), false)}M${path(st0.slice(4), false).slice(1)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linecap="butt"/>`;
      const id = JS.uid("h"), all = L.map((f) => D1[f]).join("") + (wr ? path(st0) : ""), sh = 0.05 * S;
      s += L.map((f) => `<path d="${D1[f]}" ${IN}/>`).join("");
      // flat skin, one hard shadow along the side away from the lamp
      s += `<clipPath id="${id}">${L.map((f) => `<path d="${D1[f]}"/>`).join("")}${wr ? `<path d="${path(st0)}"/>` : ""}</clipPath><g clip-path="url(#${id})"><path d="${all}" fill="${sk.s}"/>`;
      s += `<g fill="${sk.f}" stroke="${sk.f}" stroke-width="${f1(w * 0.7)}" transform="translate(${f1(sh * lt * 0.8)} ${f1(-sh * 1.1)})">${L.map((f) => `<path d="${D1[f]}"/>`).join("")}${wr ? `<path d="${path(st0)}"/>` : ""}</g>${greyOf(0)}</g>`;
    }
    for (const f of top) {   // a thumb across the others: its own ink, thinning out at the root
      const cc = C[f].slice(1), iw = w * 0.95, id = JS.uid("h");
      s += `<path d="${path(tubePts(cc, (v) => HW[f](v) - 1.5 + (iw + 1.5) * clamp((v - 0.04) * 3)))}" fill="${E.ink}"/><path d="${D1[f]}" fill="${sk.f}"/>` + (o.grey ? `<clipPath id="${id}"><path d="${D1[f]}"/></clipPath><g clip-path="url(#${id})">${greyOf(1)}</g>` : "");
    }
    return s;
  };
  const greyOf = (flat) => {   // a hard, hand-cut edge that creeps from the finger ends to the wrist
    const g = o.grey; if (!g || !(g.u > 0)) return ""; const xf = lerp(1.05, -0.4, clamp(g.u)), Z = Array.from({ length: 9 }, (_, i) => T([xf + (i % 2 ? 0.03 : -0.03) * (0.5 + 1.2 * JS.hash(i * 3.7 + 5)), -0.7 + i * 0.175])), d = path([...Z.map((p, i) => i && i < 8 ? p : [...p, 1]), [...T([1.7, 0.8]), 1], [...T([1.7, -0.8]), 1]]);
    return `<path d="${d}" fill="${g.f}" opacity="${flat ? 1 : 0.94}"/><path d="${path(Z, false)}" fill="none" stroke="${g.s}" stroke-width="${f1(w * 0.8)}"/>`;
  };
  const base = (L) => ALL.filter((f) => L(f) && !has(P.top, f));
  const under = layer(base((f) => has(un, f)), P.top.filter((f) => has(un, f))), over = layer(base((f) => !has(un, f)), P.top.filter((f) => !has(un, f)));
  const end = (f) => { const c = C[f], n = c.length - 1, a = Math.atan2(c[n][1] - c[n - 1][1], c[n][0] - c[n - 1][0]), r = HW[f](1); return [c[n][0] + Math.cos(a) * r, c[n][1] + Math.sin(a) * r]; };
  const at = { wrist: [X, Y], palm: T([0.4, 0]), tip: end("B"), thumb: end("T"), finger: end("A"), grip: T(P.grip) };
  if (o.owner) logHand({ owner: o.owner, wrist: [X, Y], tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: o.big ?? true, cover: o.cover, arm: o.arm });
  return { svg: under + over, under, over, at, arm: P.arm };
}
export function wristFor(name, o) {
  const P = poseOf(name, o.to, clamp(o.u ?? 0)), { T } = place({ ...o, x: 0, y: 0 }), g = { tip: [P.B[2][0] + P.w.B[1], P.B[2][1]], thumb: P.T[2], finger: P.A[2], palm: [0.4, 0] }[o.by] ?? P.grip, r = T(g); return [o.grip[0] - r[0], o.grip[1] - r[1]];
}
export const handAt = (name, o) => { const [x, y] = wristFor(name, o); return hand(name, { ...o, x, y }); };

// ---------- the painted patterns (screen px): placed one by one, so none is ever cut in two by a grid
const BIRD = { body: "M100-40L76-50C66-66 42-62 32-44C22-26 6-6-12 8C-32 26-52 46-66 70L-42 62L-30 78C-14 56 14 48 38 30C60 14 74-6 76-28Z", wing: "M28-14C6-36-34-64-94-72C-90-56-82-46-70-40C-72-28-62-20-50-17C-48-4-24 8 0 10C16 8 30 2 28-14Z", lines: "M-70-40C-46-36-24-26-6-14M-50-17C-34-14-18-8-4-2" };
export function motif(kind, x, y, r, ang = 0, o = {}) {
  if (kind === "bird") return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${((o.flip ? -1 : 1) * r / 100).toFixed(3)} ${(r / 100).toFixed(3)})"><path d="${BIRD.body}" fill="${M.jacPat}"/><path d="${BIRD.wing}" fill="${M.jacPatD}"/><path d="${BIRD.lines}" fill="none" stroke="${M.jacPat}" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="-42" r="6" fill="${E.ink}"/></g>`;
  if (kind === "dots") return `<path d="${[[0, 0], [2.6, -1.5], [-1.9, 2.5]].map(([a, b]) => { const c = Math.cos(ang * D), q = Math.sin(ang * D), z = r * 0.5; return `M${f1(x + (a * c - b * q) * r - z)} ${f1(y + (a * q + b * c) * r)}a${f1(z)} ${f1(z)} 0 1 0 ${f1(z * 2)} 0a${f1(z)} ${f1(z)} 0 1 0 ${f1(-z * 2)} 0`; }).join("")}" fill="${M.jacPatD}"/>`;
  return `<path d="${[0, 1, 2, 3].map((i) => { const a = (ang + i * 90) * D, c = Math.cos(a), s = Math.sin(a), P = (u, v) => `${f1(x + (c * u - s * v) * r)} ${f1(y + (s * u + c * v) * r)}`; return `M${P(0.16, 0)}C${P(0.4, -0.42)} ${P(1, -0.4)} ${P(1, 0)}C${P(1, 0.4)} ${P(0.4, 0.42)} ${P(0.16, 0)}`; }).join("")}" fill="${M.bloPat}"/>`;
}

// the same motif many times: drawn once, then only placed
export function stamp() { const ids = {}; return (kind, x, y, r, ang = 0, o = {}) => { let d = ""; if (!ids[kind]) { ids[kind] = JS.uid("m"); d = `<defs><g id="${ids[kind]}">${motif(kind, 0, 0, 100)}</g></defs>`; } return `${d}<use href="#${ids[kind]}" transform="translate(${f1(x)} ${f1(y)})rotate(${Math.round(ang)})scale(${((o.flip ? -1 : 1) * r / 100).toFixed(3)} ${(r / 100).toFixed(3)})"/>`; }; }

// ---------- the arm: one soft sleeve, a curve through shoulder, elbow and cuff
export const REACH = { girl: [0.965, 0.765], mom: [1.21, 0.93], walker: [1.19, 0.92] };      // shoulder -> elbow -> WRIST, hh; the hand comes on top (SIZE)
const WID = { girl: [0.27, 0.262, 0.25, 0.235, 0.215], mom: [0.265, 0.255, 0.25, 0.235, 0.215], walker: [0.255, 0.24, 0.235, 0.22, 0.215] };
const CUFF = { girl: 0.0, mom: 0.07, walker: 0.08 };                                  // the cuff ends this far before the wrist
export const CLOTH = (who) => who === "girl" ? { f: M.jac, s: M.jacD, in: mix(M.jacD, E.ink, 0.5) } : who === "mom" ? { f: M.blo, s: M.bloD, in: mix(M.bloD, E.ink, 0.5) } : { f: M.och, s: M.ochD, in: mix(M.ochD, E.ink, 0.5) };
export function arm(o) {
  const who = o.who ?? "girl", k = o.k, q = o.size ?? 1, S = o.from, lt = o.light ?? -1, bend = o.bend ?? 1, w = o.w ?? lineW(k), slim = w * 0.45, [a1, a2] = (o.l ?? REACH[who]).map((v) => v * k); let W = o.to.slice(0, 2);
  let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1; const max = (a1 + a2) * 0.997, soft = max * 0.95;
  if (d > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft))); W = [S[0] + dx / d * e, S[1] + dy / d * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; d = e; }
  const nr = Math.max(d, Math.abs(a1 - a2) + 0.1 * k), an = Math.atan2(dy, dx) + bend * Math.acos(clamp((a1 * a1 + nr * nr - a2 * a2) / (2 * a1 * nr), -1, 1));
  // a hand close to its own body: the elbow drops under the shoulder and points a little at us (both bones look shorter), blended so nothing pops
  const cz = o.l || o.elbow ? 0 : 1 - clamp((d / k - 0.45) / 0.7), cl = cz * cz * (3 - 2 * cz), rise = Math.max(0, S[1] - W[1]) / k, drop = [S[0] - bend * 0.1 * k, S[1] + clamp(REACH[who][1] * 0.98 - rise, 0.36, 0.74) * k];
  const El = o.elbow ?? l2([S[0] + Math.cos(an) * a1, S[1] + Math.sin(an) * a1], drop, cl), fdir = Math.atan2(W[1] - El[1], W[0] - El[0]), udir = Math.atan2(El[1] - S[1], El[0] - S[0]), fl = Math.hypot(W[0] - El[0], W[1] - El[1]) || 1, ul = Math.hypot(El[0] - S[0], El[1] - S[1]) || 1, f = [Math.cos(fdir), Math.sin(fdir)], n = [-f[1], f[0]], cu = Math.min(CUFF[who] * k, fl * 0.4);
  const Cw = [W[0] - f[0] * cu, W[1] - f[1] * cu], r = Math.min(0.28 * k, ul * 0.4, fl * 0.4), e0 = l2(El, S, r / ul), e1 = l2(El, Cw, r / fl), Q = (u) => l2(l2(e0, El, u), l2(El, e1, u), u), fore = o.part === "fore";
  // centre line: 0..5 upper arm, 6..10 round the elbow, 11..15 forearm; a slight sag so nothing is a ruler line
  const bs = Math.sign(Math.sin(fdir - udir)) || 1, sag = (P, i, m, A0, B0, b) => { const v = Math.sin(Math.PI * i / m) * b * bs; return [P[0] + (B0[1] - A0[1]) * v, P[1] - (B0[0] - A0[0]) * v]; };
  const C = [...(fore ? [] : [0, 1, 2, 3, 4].map((i) => sag(l2(S, e0, i / 5), i, 5, S, e0, 0.03))), ...(fore ? [0.5, 0.75, 1] : [0, 0.25, 0.5, 0.75, 1]).map(Q), ...[1, 2, 3, 4, 5].map((i) => sag(l2(e1, Cw, i / 5), i, 5, e1, Cw, 0.025))], N = C.length, V = WID[who];
  const turn = Math.abs(((fdir - udir) / D + 540) % 360 - 180), wd = (v) => { const x = v * 4, i = Math.min(3, Math.floor(x)); return lerp(V[i], V[i + 1], x - i) * k * q; }, u0 = fore ? 0.5 : 0;
  const L = [], R = [], sh = []; C.forEach((c, i) => { const p = i ? C[i - 1] : fore ? Q(0.25) : C[0], z = C[Math.min(N - 1, i + 1)], a = Math.atan2(z[1] - p[1], z[0] - p[0]), h = wd(lerp(u0, 1, i / (N - 1))) - slim, s = Math.sin(a), c2 = Math.cos(a); L.push([c[0] + s * h, c[1] - c2 * h]); R.push([c[0] - s * h, c[1] + c2 * h]); sh.push(((-s) * (-lt) * 0.45 + c2 * 0.9)); });   // sh > 0: the R side lies away from the lamp
  const root = o.root && !fore, a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI, h0 = wd(u0) - slim, cf = root ? 0.5 : 1, cap = [-1.05, -0.5, 0, 0.5, 1.05].map((v) => { const x = Math.cos(v) * h0 * cf, y = Math.sin(v) * h0; return [S[0] + Math.cos(a0) * x - Math.sin(a0) * y, S[1] + Math.sin(a0) * x + Math.cos(a0) * y]; });
  const lipA = [Cw[0] + f[0] * 0.035 * k, Cw[1] + f[1] * 0.035 * k], out = path([...L.slice(0, -1), [...L[N - 1], 1], lipA, [...R[N - 1], 1], ...R.slice(0, -1).reverse(), ...(fore ? [] : cap)]);
  const c = CLOTH(who), id = JS.uid("a"), IW = `stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" stroke-linecap="round"`, pre = `<path d="${out}" fill="${E.ink}" ${IW}/>`;
  const at = (u, b) => { const x = clamp(fore ? (u - u0) / (1 - u0) : u) * (N - 1), i = Math.min(N - 2, Math.floor(x)), m = l2(C[i], C[i + 1], x - i), e = l2(R[i], R[i + 1], x - i); return [lerp(m[0], e[0], b), lerp(m[1], e[1], b)]; }, dirAt = (u) => { const p = at(u - 0.05, 0), z = at(u + 0.05, 0); return Math.atan2(z[1] - p[1], z[0] - p[0]) / D; };
  // the shadow: a strip along the side away from the lamp, it thins out at the shoulder
  const strip = (Sd, sg) => { const q2 = C.map((m, i) => l2(Sd[i], m, clamp(sh[i] * sg * 0.62, 0, 0.62) * (root ? clamp((i - 0.5) / 4) : 1))); return path([...Sd, ...q2.reverse()]); };
  let inside = `<path d="${strip(R, 1)}" fill="${c.s}"/><path d="${strip(L, -1)}" fill="${c.s}"/>`; const lineC = mix(c.s, E.ink, 0.55), cross = (u, b0, b1, bow, ww = 0.5, col = lineC) => { const p = at(u, b0), z = at(u, b1), m = at(u + bow, (b0 + b1) / 2); return taperLine([p, m, z], w * ww, { col, a: 0.2, b: 0.2 }); };
  const up = (u) => fore && u < 0.56 ? 0 : 1, mo = (kd, u, b, rr, da = 0, x = {}) => { if (!up(u)) return ""; const p = at(u, b); return put(kd, p[0], p[1], rr * k, dirAt(u) + da, x); }, put = stamp();
  if (who === "girl") { const pa = o.pat ?? -80; inside += [0.24, 0.5, 0.76].map((u) => up(u) ? cross(u, -1, 0.72, -0.045, 0.6) : "").join("") + mo("bird", 0.13, -0.05, 0.135, pa) + mo("dots", 0.27, 0.5, 0.04) + mo("bird", 0.4, 0.0, 0.135, pa - 6) + mo("dots", 0.53, -0.6, 0.04, 40) + mo("bird", 0.66, 0.05, 0.13, pa + 4) + mo("dots", 0.78, 0.62, 0.038, 80) + mo("bird", 0.9, -0.05, 0.12, pa - 4); }
  else if (who === "mom") { for (let i = 0; i < 8; i++) { const u = 0.1 + i * 0.112; inside += (i % 2 ? [-0.62, 0.42] : [-0.12, 0.8]).map((b) => mo("flower", u, b, 0.052, 45)).join(""); } inside += cross(0.945, -1, 1, 0.03, 0.55); }
  else { // the Walker: a square patch, sewn on, frayed cuff
    const pq = [[0.6, -0.55], [0.77, -0.6], [0.79, 0.35], [0.62, 0.42]].map(([u, b]) => at(u, b)); inside += `<path d="${poly(pq)}" fill="${M.ochPat}" stroke="${lineC}" stroke-width="${f1(w * 0.6)}" stroke-linejoin="round"/>`;
    for (let i = 0; i < 4; i++) for (const v of [0.25, 0.75]) { const a = pq[i], b = pq[(i + 1) % 4], m = l2(a, b, v), nn = [-(b[1] - a[1]), b[0] - a[0]], ln = Math.hypot(...nn) || 1, s = 0.022 * k; inside += `<path d="${poly([[m[0] - nn[0] / ln * s, m[1] - nn[1] / ln * s], [m[0] + nn[0] / ln * s, m[1] + nn[1] / ln * s]], false)}" stroke="${M.hatS}" stroke-width="${f1(w * 0.5)}" stroke-linecap="round"/>`; }
    inside += cross(0.3, -0.9, 0.2, 0.05, 0.45) + cross(0.93, -1, 1, 0.03, 0.5);
  }
  if (turn > 28 && !fore) { // folds in the bend of the elbow
    const m = [Math.cos(fdir) - Math.cos(udir), Math.sin(fdir) - Math.sin(udir)], l = Math.hypot(...m) || 1, z = clamp((turn - 28) / 40), I = (a, b) => [El[0] + m[0] / l * a * k + f[0] * b * k, El[1] + m[1] / l * a * k + f[1] * b * k];
    inside += taperLine([I(0.27, 0.0), I(0.12, 0.03), I(-0.06, 0.02)], w * 0.85 * z, { a: 0, b: 0.7 }) + taperLine([I(0.24, 0.12), I(0.1, 0.13), I(-0.02, 0.16)], w * 0.55 * z, { a: 0, b: 0.7, col: lineC });
  }
  // the outline: closed when the arm stands alone; with root the side that meets the torso starts lower, at the armpit (o.body = the chest, screen px)
  const start = (sg) => { if (!o.body) return 1 / (N - 1); const v = [o.body[0] - S[0], o.body[1] - S[1]], l = Math.hypot(...v) || 1; return (0.3 + 0.75 * clamp((-Math.sin(udir) * v[0] + Math.cos(udir) * v[1]) / l * sg * 1.3 + 0.15)) / (N - 1); };
  const edge = (Sd, sg) => { const u = start(sg) * (N - 1), i = Math.floor(u); return [l2(Sd[i], Sd[i + 1], u - i), ...Sd.slice(i + 1, -1), [...Sd[N - 1], 1]]; };
  let s = root ? `<path d="${path([...edge(L, -1), lipA, ...edge(R, 1).reverse()], false)}" fill="none" ${IW}/>` : fore ? `<path d="${path([...L.slice(bs < 0 ? 1 : 0, -1), [...L[N - 1], 1], lipA, [...R[N - 1], 1], ...R.slice(bs > 0 ? 1 : 0, -1).reverse()], false)}" fill="none" ${IW}/>` : pre;
  s += `<clipPath id="${id}"><path d="${out}"/></clipPath><path d="${out}" fill="${c.f}"/><g clip-path="url(#${id})">${inside}</g>`;
  // the open cuff: a dark slit the wrist comes out of
  const hc = wd(1) - slim, slit = path([[Cw[0] - n[0] * hc, Cw[1] - n[1] * hc], [Cw[0] - n[0] * hc * 0.55 - f[0] * 0.022 * k, Cw[1] - n[1] * hc * 0.55 - f[1] * 0.022 * k], [Cw[0] - f[0] * 0.034 * k, Cw[1] - f[1] * 0.034 * k], [Cw[0] + n[0] * hc * 0.55 - f[0] * 0.022 * k, Cw[1] + n[1] * hc * 0.55 - f[1] * 0.022 * k], [Cw[0] + n[0] * hc, Cw[1] + n[1] * hc], [Cw[0] + n[0] * hc * 0.5 + f[0] * 0.03 * k, Cw[1] + n[1] * hc * 0.5 + f[1] * 0.03 * k], lipA, [Cw[0] - n[0] * hc * 0.5 + f[0] * 0.03 * k, Cw[1] - n[1] * hc * 0.5 + f[1] * 0.03 * k]]);
  s += `<path d="${slit}" fill="${c.in}" stroke="${E.ink}" stroke-width="${f1(w * 0.7)}"/>`;
  if (o.owner) logArm({ owner: o.owner, shoulder: S, elbow: El, wrist: W, k: 1, headH: k * 0.9, headW: 0.7 * k, handLen: SIZE[who] * k, sleeveW: V[0] * 2 * k, cuff: W, glove: W, side: true, holding: !!o.holds, edge: o.edge, fore: (o.fore ?? 1) * (1 - 0.4 * cl), deep: !!o.elbow || cl > 0.02 || (o.fore ?? 1) < 0.97 });
  return { svg: s, pre, wrist: W, elbow: El, dir: fdir / D, stub: { len: cu + 0.02 * k }, miss: Math.hypot(W[0] - o.to[0], W[1] - o.to[1]) };
}
// arm + hand solved together: the grip (or the wrist) lands where it is asked for
export function limb(o) {
  const side = o.side ?? 1, pose = o.pose ?? "rest"; let ang = o.ang, A0 = null; const nat = natural(pose, side, o.to2, o.u), h = { ...o, to: o.to2, side };
  let dir = o.ang !== undefined ? o.ang + nat : 0;
  for (let i = 0; i < 6; i++) {
    const a = o.ang !== undefined ? o.ang : dir - nat, to = o.grip ? wristFor(pose, { ...h, ang: a, grip: o.grip }) : o.wrist;
    A0 = arm({ ...o, to, owner: i === 5 ? o.owner : null }); ang = a; if (o.ang === undefined) dir = i ? lerpA(dir, A0.dir, 0.7) : A0.dir;
  }
  if (o.ang !== undefined) { const lim = o.flexMax ?? 60, e = ((A0.dir - nat - ang + 540) % 360 + 360) % 360 - 180; if (Math.abs(e) > lim && !o.grip) ang += e - Math.sign(e) * lim; }
  const H = hand(pose, { ...h, x: A0.wrist[0], y: A0.wrist[1], ang, fdir: A0.dir, stub: A0.stub, owner: o.owner });
  return { arm: A0.svg, pre: A0.pre, under: H.under, over: H.over, at: H.at, dir: A0.dir, elbow: A0.elbow, miss: A0.miss };
}
const lerpA = (a, b, u) => a + (((b - a + 540) % 360 + 360) % 360 - 180) * u;

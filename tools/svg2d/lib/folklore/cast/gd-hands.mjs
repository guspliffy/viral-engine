// Godfather Death: THE PEOPLE'S HANDS AND FEET CLOSE UP: Jakob, Anna, the boy, the baby's fist; two bare feet, toes up. P1, 23 Dec 2026. SIMPLE: one shape, a clear thumb, three short lobes; feet: one shape, a big toe, a soft row.
// ============================== USAGE ==============================
//   import { hand, handAt, feetUp, WRIST, SIZE } from "./folklore/cast/gd-hands.mjs";      GD.resetIds() and GD.mood() first
//   hand(who, pose, { x, y (WRIST, screen px), k (px per hh of that person), ang (deg clockwise: 0 = works toward screen RIGHT, -90 up, 90 down, 180 left), side 1 | -1 (thumb: ang 0, side 1 = thumb UP, -1 = DOWN; ang 90 side 1 = thumb toward screen RIGHT), t,
//        to + u (on the way to another pose: { to: "flat", u: .4 }), thumb -1..1 (the thumb alone strokes to and fro, 29), frost 0..1 (white from the tips to the wrist, needles), white 0..1 (cold skin), rosy 0..1 (Anna, like her head), light 1 | -1,
//        fdir (deg: direction of the forearm at the wrist, default ang), stub: { len, hw(d) } | false, owner (gate log; null = none), holds, touch, cover, arm })
//      -> { under, over, svg, shadow, at: { wrist, palm, tip, thumb, grip, lobes } }     under = behind the held thing, over = in front of it; svg = both; shadow = flat shadow on what it touches (draw first).
//      Sleeve: draw the cuff over the hand's stub. Half width at the wrist = WRIST[who] * k; wrist -> tip = SIZE[who] * k.
//   handAt(who, pose, { grip: [x, y], by: "grip" | "palm" | "tip" | "thumb", ...the same })     the same, but that point lands exactly there; at.wrist says where the arm goes
//   who jakob | anna | boy | baby
//   POSES  grip (round a rail or headboard that crosses it: lobes come over the top toward us: ang 90, or -90 from below) | hold (thing in the hand: palm + lobes under, thumb over) | wrap (lobes round the front of a candle, thumb behind) | sleeve (a handful of cloth)
//          round (her hand round a foot: palm on it, lobes over the edge) | flat (palm on a wall, a chest) | press (on the baby's back, soft) | on (relaxed, a cheek or a head lies on it) | rest | shoulder (= press)
//   TWO HANDS  hand(who, "hold2", { x, y (the CENTRE of the held thing), k, on: "sleeve" | "candle", axis (deg, direction of the held thing: candle 90, sleeve = its own), from (deg: where the arms come from, seen from the thing; default 180 = from the left), gap (hh between the hands, default .3) })
//          -> { under, over, svg, at: { wrists: [upper, lower], grip } }
//   THE FIST  hand("baby", "fistBaby", { x, y (wrist), k (baby's hh), ang, side, u 0 closed .. 1 open, t })     closed round a finger: draw under, the finger, over (at.grip = where the finger goes; it crosses the fist)
//   feetUp({ x, y (CENTRE of the pair when out), w (both feet together, px), whose: "anna" | "jakob", frost 0..1, white 0..1, rosy, u 0..1 (0 = pulled in under the quilt, 1 = out), t, curl 0..1 (toes curl: cold), k }) -> { svg, needles, at: { hem: [x, y], toeL, toeR, top, gap } }
//          height = 1.08 w (jakob) | 1.02 w (anna); it is cut off at the hem (at.hem): draw the quilt's hem over that line. needles = the ice in front (draw last).
// Pure functions: no state, no random.
import * as GD from "../../legend-gd-look.mjs";
import { logHand } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix, hash } = GD, D = Math.PI / 180;
const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q); };
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const SIZE = { jakob: .57, anna: .51, boy: .5, baby: .46 };       // hh, wrist to the longest tip
export const WRIST = { jakob: .092, anna: .076, boy: .08, baby: .1 };    // hh, half width
export const lineW = (k) => clamp(k < 400 ? 0.0215 * k : 8.6 + (k - 400) * 0.006, 3.2, 12);

// ---------- drawing tools (screen px)
export function path(P, closed = true) {      // a soft curve through typed points; [x, y, 1] = a cut corner
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let d = `M${f1(P[0][0])} ${f1(P[0][1])}`;
  for (let i = 0; i < last; i++) { const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35, t = tan(i, 1), v = tan(i + 1, -1); d += `C${f1(a[0] + t[0] * L)} ${f1(a[1] + t[1] * L)} ${f1(b[0] - v[0] * L)} ${f1(b[1] - v[1] * L)} ${f1(b[0])} ${f1(b[1])}`; }
  return d + (closed ? "Z" : "");
}
export function rel(P, closed = true) {      // the same curve, written short
  const c = path(P, closed).match(/-?[\d.]+/g).map((v) => Math.round(v * 10)), g = (v) => { const q = String(v / 10).replace(/^(-?)0\./, "$1."); return q[0] === "-" ? q : " " + q; }; let x = c[0], y = c[1], d = `M${x / 10} ${y / 10}`;
  for (let i = 2; i < c.length; i += 6) { d += "c" + [0, 2, 4].map((j) => g(c[i + j] - x) + g(c[i + j + 1] - y)).join("").trimStart(); x = c[i + 4]; y = c[i + 5]; } return d + (closed ? "Z" : "");
}
export const poly = (P, closed = true) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + (closed ? "Z" : "");
export function sample(P, st = 4) {
  const N = P.length, out = [], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function tube(C, w, { tip = true, root = false } = {}) {      // the outline of a soft limb round a centre line
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h) => [-0.8, 0, 0.8].map((v) => [p[0] + Math.cos(an + v) * h, p[1] + Math.sin(an + v) * h]), a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(C[N - 1], a, w(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, w(0)) : [])];
}
export function stroke(P, w, { col = E.ink, a = 0.3, b = 0.7, op = 1 } = {}) {      // a hand-made line that swells and thins (a, b = share that thins at each end)
  const C = sample(P, 3), W = (s) => w / 2 * Math.max(0.1, Math.min(1, a > 0 ? 0.1 + s / a : 1, b > 0 ? 0.1 + (1 - s) / b : 1));
  return `<path d="${rel(tube(C, W, { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}

// ---------- the poses. Hand units: 1 = wrist to the longest tip, wrist at 0,0, working toward the right, thumb up. T thumb, A B C the lobes: [root, joint, tip]. w = half widths [root, tip].
const PP = [[-0.08, -0.13], [0.14, -0.2], [0.34, -0.225], [0.5, -0.2], [0.57, 0], [0.52, 0.19], [0.34, 0.225], [0.14, 0.19], [-0.08, 0.13]], FP = [[-0.08, -0.13], [0.13, -0.23], [0.3, -0.27], [0.45, -0.22], [0.5, 0], [0.46, 0.19], [0.32, 0.245], [0.14, 0.21], [-0.08, 0.13]];
const PW = { T: [0.118, 0.088], A: [0.112, 0.094], B: [0.116, 0.098], C: [0.108, 0.088] }, P = {};
const add = (n, o) => { P[n] = { palm: PP, under: [], top: [], nick: [0.13, 0.13], grip: [0.45, 0], ...o, w: { ...PW, ...(o.w ?? {}) } }; };
add("flat", { T: [[0.15, -0.09], [0.35, -0.27], [0.5, -0.36]], A: [[0.31, -0.108], [0.67, -0.15], [0.87, -0.15]], B: [[0.4, 0.01], [0.7, 0], [0.91, 0]], C: [[0.31, 0.112], [0.62, 0.15], [0.79, 0.16]], grip: [0.5, 0] });
add("press", { T: [[0.15, -0.09], [0.36, -0.25], [0.56, -0.3]], A: [[0.31, -0.108], [0.66, -0.13], [0.87, -0.08]], B: [[0.4, 0.01], [0.69, 0.015], [0.89, 0.06]], C: [[0.31, 0.112], [0.6, 0.15], [0.75, 0.2]], grip: [0.5, 0.02] });
add("rest", { T: [[0.14, -0.08], [0.34, -0.21], [0.55, -0.22]], A: [[0.31, -0.108], [0.66, -0.09], [0.85, 0.01]], B: [[0.4, 0.02], [0.65, 0.05], [0.81, 0.14]], C: [[0.31, 0.112], [0.57, 0.16], [0.68, 0.24]], grip: [0.6, 0.12] });
add("round", { T: [[0.14, -0.09], [0.34, -0.26], [0.58, -0.32]], A: [[0.31, -0.108], [0.66, -0.1], [0.88, -0.0]], B: [[0.4, 0.02], [0.66, 0.05], [0.83, 0.14]], C: [[0.31, 0.112], [0.57, 0.16], [0.69, 0.25]], grip: [0.55, 0], nick: [0.12, 0.12] });
add("wrap", { T: [[0.14, -0.1], [0.36, -0.24], [0.6, -0.22]], A: [[0.31, -0.108], [0.66, -0.12], [0.88, -0.07]], B: [[0.4, 0.01], [0.69, 0.02], [0.9, 0.06]], C: [[0.31, 0.112], [0.61, 0.15], [0.79, 0.18]], grip: [0.56, 0.02], under: ["T"], nick: [0.12, 0.12] });
add("hold", { T: [[0.15, -0.1], [0.36, -0.14], [0.6, -0.03]], A: [[0.31, -0.108], [0.64, 0.01], [0.73, 0.2]], B: [[0.38, 0.04], [0.56, 0.14], [0.62, 0.3]], C: [[0.31, 0.112], [0.46, 0.21], [0.5, 0.34]], grip: [0.45, 0.05], under: ["palm", "A", "B", "C"], top: ["T"], nick: [0.12, 0.12] });
const FA = { palm: FP, A: [[0.26, -0.135], [0.45, -0.145], [0.56, -0.125]], B: [[0.26, 0.01], [0.47, 0.01], [0.59, 0.015]], C: [[0.24, 0.135], [0.42, 0.145], [0.53, 0.15]], w: { T: [0.115, 0.092], A: [0.1, 0.092], B: [0.1, 0.094], C: [0.096, 0.086] } };
add("grip", { ...FA, T: [[0.12, -0.15], [0.27, -0.27], [0.42, -0.31]], grip: [0.4, 0], nick: [0.2, 0.18] });
add("sleeve", { ...FA, T: [[0.12, -0.14], [0.28, -0.2], [0.44, -0.15]], grip: [0.5, 0], top: ["T"], nick: [0.2, 0.18] });
const BP = [[-0.1, -0.2], [0.12, -0.3], [0.36, -0.36], [0.6, -0.3], [0.68, 0], [0.62, 0.27], [0.38, 0.34], [0.14, 0.29], [-0.1, 0.2]], BW = { T: [0.15, 0.13], A: [0.15, 0.14], B: [0.155, 0.145], C: [0.145, 0.13] };
add("fistBaby", { palm: BP, T: [[0.16, -0.16], [0.36, -0.27], [0.56, -0.2]], A: [[0.44, -0.18], [0.66, -0.2], [0.74, -0.17]], B: [[0.44, 0.02], [0.7, 0.02], [0.79, 0.03]], C: [[0.42, 0.18], [0.63, 0.2], [0.71, 0.2]], grip: [0.5, 0.02], under: ["palm"], top: ["T"], nick: [0.14, 0.14], w: BW });
add("openBaby", { palm: BP, T: [[0.16, -0.16], [0.36, -0.42], [0.5, -0.56]], A: [[0.44, -0.18], [0.76, -0.27], [0.98, -0.3]], B: [[0.46, 0.02], [0.8, 0.02], [1, 0.02]], C: [[0.42, 0.18], [0.72, 0.27], [0.92, 0.32]], grip: [0.5, 0.02], under: ["palm"], nick: [0.02, 0.02], w: BW });
P.on = P.rest; P.shoulder = P.press; P.stroke = P.rest;
export const POSES = Object.keys(P);
const FN = ["T", "A", "B", "C"], lp = (a, b, u) => a.map((p, i) => l2(p, b[i], u));
function poseOf(n, to, u = 0) {
  const a = P[n]; if (!a) throw new Error(`gd-hands: no pose "${n}" (have ${POSES.join(", ")}, hold2)`); if (!to || u <= 0) return a; const b = P[to]; if (!b) throw new Error(`gd-hands: no pose "${to}"`); if (u >= 1) return b;
  const o = u < 0.5 ? a : b, r = { under: o.under, top: o.top, nick: l2(a.nick, b.nick, u), palm: lp(a.palm, b.palm, u), grip: l2(a.grip, b.grip, u), w: {} }; for (const f of FN) { r[f] = lp(a[f], b[f], u); r.w[f] = l2(a.w[f], b.w[f], u); } return r;
}
const place = (who, o) => { const S = SIZE[who] * (o.k ?? 200) * (o.size ?? 1), side = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a), X = o.x ?? 0, Y = o.y ?? 0; return { S, side, T: (p) => { const x = p[0] * S, y = p[1] * S * side; return [X + x * c - y * s, Y + x * s + y * c]; } }; };
const skinOf = (who, o) => { const r = clamp(o.rosy ?? (who === "anna" ? 0 : 1)), an = who === "anna", w = clamp(o.white ?? 0), c = (a, b, x) => mix(mix(an ? M[a] : M[b], M[b], an ? r : 0), x, w); return { f: c("pale", "skin", mix(E.frost, M.paleS, .3)), s: mix(c("paleS", "skinS", mix(E.frostD, M.paleS, .4)), c("pale", "skin", E.frost), .12), l: c("paleL", "skinL", E.frostL) }; };
const defaults = (who, name, o) => name === "fistBaby" ? { ...o, to: "openBaby", u: clamp(o.u ?? 0) } : o;

export function hand(who, name, o = {}) {
  if (name === "hold2") return hold2(who, o); o = defaults(who, name, o); if (!SIZE[who]) throw new Error(`gd-hands: nobody called "${who}" (have ${Object.keys(SIZE).join(", ")})`);
  const Q0 = poseOf(name, o.to, clamp(o.u ?? 0)), th = (o.thumb ?? 0) * 11 * D, Q = th ? { ...Q0, T: Q0.T.map((p, i) => { const r = Q0.T[0], x = p[0] - r[0], y = p[1] - r[1], a = th * (i === 2 ? 1.25 : 1); return i ? [r[0] + x * Math.cos(a) - y * Math.sin(a), r[1] + x * Math.sin(a) + y * Math.cos(a)] : p; }) } : Q0, { S, side, T } = place(who, o), k = o.k ?? 200, w = o.w ?? lineW(k), slim = w * 0.45, lt = o.light ?? 1, X = o.x ?? 0, Y = o.y ?? 0, fr = clamp(o.frost ?? 0), sk = skinOf(who, o);
  const fdir = (o.fdir ?? o.ang ?? 0) * D, fa = Math.cos(fdir), fb = Math.sin(fdir), wr0 = WRIST[who] * k * (o.size ?? 1), stub = o.stub === false ? null : { len: 0.16 * k, hw: (d) => wr0 + d * 0.06, ...(o.stub ?? {}) };
  const C = {}, HW = {}, d0 = {};
  for (const f of FN) { C[f] = sample(Q[f].map(T), 3); const [a, b] = Q.w[f].map((v) => v * S); HW[f] = (s) => Math.max(1, lerp(a, b, Math.pow(s, 1.25)) - slim); d0[f] = rel(tube(C[f], HW[f])); }
  { const z = Q.palm.map(T); d0.palm = rel(side < 0 ? z.reverse() : z); }      // every part runs the same way round: one union
  const q = (d) => [X + fa * d, Y + fb * d], sl = stub?.len ?? 0;
  const stubT = (ext) => tube([q(-sl - ext), q(-sl * 0.5), q(0), T([0.11, 0])], (v) => stub.hw([sl + ext, sl * 0.5, 0, 0][Math.round(v * 3)]) * (v > 0.9 ? 0.97 : 1) - slim, { tip: false }), stubP = stub ? stubT(0) : null;
  const near = (f, p) => { let m = 1e9; const n = C[f].length - 1; for (let i = 0; i < n; i++) { const [ax, ay] = C[f][i], [bx, by] = C[f][i + 1], dx = bx - ax, dy = by - ay, u = clamp(((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1)); m = Math.min(m, Math.hypot(p[0] - ax - dx * u, p[1] - ay - dy * u) - HW[f]((i + u) / n)); } return m; };
  const seam = (a, b, len) => {       // the cut between two lobes: from the notch where they part into the palm, thinning out
    if (len <= 0.02) return ""; const m = C.A.length - 1, mid = (u) => { const i = Math.min(m - 1, Math.floor(u * m)), v = u * m - i, p = l2(C[a][i], C[a][i + 1], v), r = l2(C[b][i], C[b][i + 1], v); return l2(p, r, HW[a](u) / (HW[a](u) + HW[b](u))); };
    const e = mid(1), e0 = mid(0.8), at = (u) => u <= 1 ? mid(u) : [e[0] + (e[0] - e0[0]) * (u - 1) * 5, e[1] + (e[1] - e0[1]) * (u - 1) * 5], gap = (u) => Math.min(near(a, at(u)), near(b, at(u)));
    let u0 = 0.3; while (u0 < 1.4 && gap(u0) < w * 0.25) u0 += 0.02;       // here the two lobes part
    const tot = Math.hypot(e[0] - C[a][0][0], e[1] - C[a][0][1]) || 1, u1 = Math.max(0.02, Math.min(u0 - 0.1, 0.55) - len * S / tot);
    return stroke([at(u0 + 0.02), at(lerp(u0, u1, 0.35)), at(lerp(u0, u1, 0.7)), at(u1)], w * 1.05, { a: 0, b: 0.9 });
  };
  const ice = () => { if (fr < .03) return ""; const L = [], n = 9, x0 = 1.08 - 1.25 * fr; for (let i = 0; i <= n; i++) L.push([x0 - (i % 2 ? .1 + .08 * hash(i * 2.7) : 0), -.6 + i * 1.2 / n]); const pt = (dx) => "M" + [...L.map(([x, y]) => [x + dx, y]), [1.4, .7], [1.4, -.7]].map(T).map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z";
    return `<path d="${pt(0)}" fill="${E.frost}" opacity=".8"/><path d="${pt(.16)}" fill="${E.frostL}" opacity=".7"/>` + [["A", .55], ["B", .7], ["C", .5], ["B", .15]].map(([f, u], i) => { const c = C[f][Math.round(u * (C[f].length - 1))], b = T([-.1, .03 * (i % 2 ? 1 : -1)]), z = T([0, 0]), g = sm(.1 * i, .5 + .1 * i, fr); return stroke([c, [c[0] + (b[0] - z[0]) * g, c[1] + (b[1] - z[1]) * g]], w * .55, { col: E.frostL, a: 0, b: 1 }); }).join(""); };
  const needles = () => fr < .1 ? "" : [["A", 1], ["B", 1], ["C", 1], ["T", 1], ["B", .8], ["C", .7]].map(([f, u], i) => { const m = C[f].length - 1, c = C[f][Math.round(u * m)], h = HW[f](1) * .7, a0 = (o.ang ?? 0) * D + side * (hash(i * 3.1) - .45) * 1.7, l = (.05 + .05 * hash(i * 1.9)) * k * fr, p = [c[0] + Math.cos(a0) * h, c[1] + Math.sin(a0) * h]; return stroke([p, [p[0] + Math.cos(a0) * l, p[1] + Math.sin(a0) * l]], w * .95, { col: E.frostL, a: 0, b: 1 }); }).join("");
  const ALL = ["palm", ...FN], un = Q.under;
  const layer = (L, top) => {
    let s = ""; const pal = L.includes("palm"), wr = pal && stub;
    if (L.length) {
      const id = GD.uid("h"), sh = 0.045 * S, ext = wr ? `<path d="${rel(stubT(0.12 * k))}"/>` : "", rd = o.rimDir ?? [-0.5, -1], rw = o.rim ? w * 1.15 / Math.hypot(...rd) : 0, use = `<use href="#${id}"/>`;
      s += `<defs><path id="${id}" d="${L.map((f) => d0[f]).join("")}"/></defs>`;
      if (wr) { const E1 = rel(stubP.slice(0, 4), false) + rel(stubP.slice(4), false); s += `<path d="${E1}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 1.9)}"/>`; }
      s += `<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 1.75)}" stroke-linejoin="round">${use}<use href="#${id}" x="${f1(w * -0.12 * lt)}" y="${f1(w * 0.3)}"/></g>`;
      s += `<clipPath id="${id}c">${use}${wr ? `<path d="${rel(stubP)}"/>` : ""}</clipPath><g clip-path="url(#${id}c)">`;
      const body = (dx, dy, c, sw) => `<g fill="${c}"${sw ? ` stroke="${c}" stroke-width="${f1(sw)}"` : ""} transform="translate(${f1(dx)} ${f1(dy)})">${use}${ext}</g>`;
      s += (o.rim ? body(0, 0, o.rim) : "") + body(-rd[0] * rw, -rd[1] * rw, sk.s, o.rim ? 0 : w) + (o.rim ? `<clipPath id="${id}r"><use href="#${id}" x="${f1(-rd[0] * rw)}" y="${f1(-rd[1] * rw)}"/>${ext.replace("<path", `<path transform="translate(${f1(-rd[0] * rw)} ${f1(-rd[1] * rw)})"`)}</clipPath><g clip-path="url(#${id}r)">` : "") + body(sh * lt * 0.7, -sh * 1.2, sk.f, w * 0.7);
      // two light strokes where the light lies: the back of the hand, the first lobe
      if (L.includes("A") && !o.rim) { const z = tube(C.A, (v) => HW.A(v) * 0.55, { tip: false }), g = lt * side >= 0 ? z.slice(2, 6) : z.slice(8, 12).reverse(); s += stroke(g, w * 0.55, { col: sk.l, a: 0.5, b: 0.5 }); }
      if (pal && !o.rim) s += stroke([[0.02, -0.075], [0.13, -0.095], [0.23, -0.125]].map(([a, b]) => T([a, b * (lt * side >= 0 ? 1 : -1)])), w * 0.6, { col: sk.l, a: 0.5, b: 0.5 });
      s += ice();
      s += (o.rim ? "</g>" : "") + "</g>" + (L.includes("A") && L.includes("B") ? seam("A", "B", Q.nick[0]) : "") + (L.includes("B") && L.includes("C") ? seam("B", "C", Q.nick[1]) : "");
    }
    for (const f of top) { const cc = C[f].slice(1), iw = w * 0.9; s += `<path d="${rel(tube(cc, (v) => HW[f](v) - 1.5 + (iw + 1.5) * clamp((v - 0.04) * 3)))}" fill="${E.ink}"/><path d="${d0[f]}" fill="${sk.f}"/>`; }
    return s;
  };
  const base = (t) => ALL.filter((f) => un.includes(f) === t && !Q.top.includes(f));
  let under = layer(base(true), Q.top.filter((f) => un.includes(f))), over = layer(base(false), Q.top.filter((f) => !un.includes(f)));
  if (name === "fistBaby" && o.u > .25) over += `<g opacity="${f1(sm(.25, .7, o.u) * 10) / 10}">${layer(["palm", "T", "A", "B", "C"], [])}</g>`;      // opening: the fold across the palm goes away
  if (o.icicles !== false) over += needles();
  const sd = 0.05 * S, shadow = `<path d="${ALL.map((f) => d0[f]).join("")}" fill="${mix(M.skinS, E.ink, 0.35)}" opacity=".55" transform="translate(${f1(-sd * 0.5 * lt)} ${f1(sd)})"/>`;
  const m = C.A.length - 1, at = { wrist: [X, Y], palm: T([0.34, 0]), tip: C.B[m], thumb: C.T[m], grip: T(Q.grip), lobes: [C.A[m], C.B[m], C.C[m]] };
  if (o.owner !== null) logHand({ owner: o.owner ?? who, wrist: [X, Y], tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: o.big, cover: o.cover, arm: o.arm });
  return { svg: under + over, under, over, shadow, at };
}
export function handAt(who, pose, o) {
  if (pose === "hold2") return hold2(who, { ...o, x: o.grip[0], y: o.grip[1] }); const z = defaults(who, pose, o), Q = poseOf(pose, z.to, clamp(z.u ?? 0)), { T } = place(who, { ...o, x: 0, y: 0 }), g = T({ tip: Q.B[2], thumb: Q.T[2], palm: [0.34, 0] }[o.by] ?? Q.grip); return hand(who, pose, { ...o, x: o.grip[0] - g[0], y: o.grip[1] - g[1] });
}
function hold2(who, o) {      // two hands on one thing: one above the other along its axis, both arms from the same side
  const k = o.k ?? 200, cl = o.on !== "candle", ax = (o.axis ?? 90) * D, from = (o.from ?? 180) + 180, g = (o.gap ?? (cl ? .27 : .34)) * k / 2, ux = Math.cos(ax), uy = Math.sin(ax), up = uy > 0 || (uy === 0 && ux > 0) ? -1 : 1, right = Math.cos(from * D) >= 0, sd = right ? 1 : -1, t = o.t ?? 0, br = Math.sin(t * 1.6) * .6;
  const one = (m, tilt) => handAt(who, cl ? "sleeve" : "wrap", { ...o, u: 0, to: undefined, grip: [o.x + ux * g * m * up, o.y + uy * g * m * up], by: "grip", ang: from + tilt * sd + br, side: sd, owner: o.owner }), A = one(1, 9), B = one(-1, -9);
  return { under: B.under + A.under, over: B.over + A.over, svg: B.svg + A.svg, shadow: B.shadow + A.shadow, at: { wrists: [A.at.wrist, B.at.wrist], wrist: A.at.wrist, grip: [o.x, o.y], hands: [A.at, B.at] } };
}

// ---------- TWO BARE FEET, TOES UP: each one shape; the big toe on the inner side, the others one soft row. Foot units: 1 = height, origin = middle of the hem, x + = toward the outer side ----------
const FEET = { jakob: { h: 1.08, foot: [[-.2, 0], [-.205, -.2], [-.222, -.4], [-.25, -.56], [-.262, -.68], [-.262, -.8], [-.25, -.92], [-.19, -.995], [-.115, -.985], [-.072, -.9], [-.06, -.83, 1], [-.035, -.905], [.012, -.945], [.055, -.9], [.066, -.855, 1], [.09, -.89], [.128, -.905], [.162, -.86], [.168, -.815, 1], [.19, -.835], [.224, -.84], [.248, -.79], [.25, -.75, 1], [.272, -.76], [.3, -.745], [.31, -.68], [.29, -.58], [.25, -.42], [.215, -.22], [.2, 0]], cuts: [[-.062, -.84, -.078, -.68], [.066, -.86, .05, -.72], [.168, -.82, .145, -.7], [.25, -.755, .22, -.655]], ball: [[-.17, -.66], [0, -.62], [.2, -.585]] },
  anna: { h: 1.02, foot: [[-.155, 0], [-.158, -.2], [-.176, -.4], [-.205, -.56], [-.218, -.68], [-.216, -.81], [-.2, -.925], [-.15, -.985], [-.09, -.965], [-.056, -.88], [-.047, -.82, 1], [-.022, -.89], [.016, -.92], [.052, -.875], [.06, -.835, 1], [.08, -.862], [.112, -.872], [.14, -.83], [.145, -.79, 1], [.165, -.806], [.194, -.805], [.214, -.755], [.215, -.725, 1], [.234, -.732], [.258, -.715], [.265, -.655], [.245, -.55], [.205, -.4], [.168, -.21], [.155, 0]], cuts: [[-.048, -.83, -.062, -.69], [.06, -.84, .046, -.715], [.145, -.795, .124, -.69], [.215, -.73, .19, -.64]], ball: [[-.14, -.66], [0, -.62], [.17, -.58]] } };
export function feetUp(o) {
  const F = FEET[o.whose ?? "jakob"], ann = o.whose === "anna", W = o.w ?? 300, HH = F.h * W, u = clamp(o.u ?? 1), t = o.t ?? 0, wh = clamp(o.white ?? 0), fr = clamp(o.frost ?? 0), C = skinOf(ann ? "anna" : "jakob", { ...o, white: Math.max(wh, fr * .35) }), S = HH, lw = clamp(.026 * W, 4, 10), hem = [o.x ?? 0, (o.y ?? 0) + HH / 2], id = GD.uid("ft"), curl = clamp((o.curl ?? 0) + (u > .02 && u < .98 ? .5 * Math.sin(u * Math.PI) : 0)), at = { hem, top: hem[1] - HH * u };
  let s = "", ndl = ""; const sway = (1 - Math.max(wh, .0)) * Math.sin(t * 1.3) * .5;
  for (const m of [-1, 1]) {      // -1 = the foot at screen left
    const tilt = m * (ann ? 5 : 5.5) + sway * (m > 0 ? 1 : .6), c = Math.cos(tilt * D), n = Math.sin(tilt * D), bx = hem[0] + m * W * (ann ? .2 : .215), dy = (1 - u) * 1.08 * S, T = ([x, y, q]) => { const cy = y < -.6 ? y + curl * .11 * ((-y - .6) / .4) : y, X = x * S * m * (ann ? .8 : .8), Y = cy * S; return [bx + X * c - Y * n, hem[1] + dy + X * n + Y * c, ...(q ? [1] : [])]; };
    const P0 = F.foot.map(T), d = "M" + path(P0, false).slice(1), cid = id + (m > 0 ? "r" : "l"), sh = (A, col, op = 1) => `<path d="${path(A.map(T))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
    at[m > 0 ? "toeR" : "toeL"] = T([-.17, -1]).slice(0, 2);
    s += `<clipPath id="${cid}"><path d="${d}Z"/></clipPath><path d="${d}" fill="${C.f}" stroke="${E.ink}" stroke-width="${f1(lw * 1.9)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}Z" fill="${C.f}"/><g clip-path="url(#${cid})">`;
    // one shadow side (the outer one of the left foot, the inner one of the right: the light comes from the right), the arch, two light strokes
    const e = -m; s += sh(e > 0 ? [[.1, .05, 1], [.13, -.25], [.17, -.45], [.21, -.62], [.2, -.76], [.4, -.8, 1], [.4, .05, 1]] : [[-.1, .05, 1], [-.12, -.25], [-.155, -.45], [-.185, -.62], [-.2, -.8], [-.21, -.95], [-.4, -1, 1], [-.4, .05, 1]], C.s, .85);
    s += stroke([[-.02 * m, -.12], [-.03, -.34], [-.06, -.54]].map((p) => T(p).slice(0, 2)), lw * 1.3, { col: C.l, a: .5, b: .5 }) + stroke([[-.2, -.88], [-.16, -.94], [-.12, -.92]].map((p) => T([p[0] * (ann ? .85 : 1), p[1]]).slice(0, 2)), lw * 1.1, { col: C.l, a: .5, b: .5 });
    if (fr > .02) { const L = [], N = 11, y0 = lerp(-1.1, -.3, fr); for (let i = 0; i <= N; i++) L.push([-.4 + i * .8 / N, y0 + (i % 2 ? .07 + .07 * hash(i * 2.1 + m) : 0), 1]); const pl = (off, c2, op) => `<path d="M${[...L.map(([x, y]) => [x, y + off * fr]), [.5, -1.3], [-.5, -1.3]].map((p) => T(p)).map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${c2}" opacity="${op}"/>`; s += pl(0, E.frost, .6) + pl(-.24, E.frostL, .6); for (const [x, y, a] of [[-.1, -.5, 20], [.08, -.42, -14], [-.04, -.24, 8], [.12, -.6, -24], [-.16, -.7, 10]]) { const g = sm(-y * .6 - .1 + .5 * (1 + y), 1, fr + .25); if (g < .1) continue; const q = (v, z) => T([x + Math.sin(a * D) * v + z, y - Math.cos(a * D) * v]).slice(0, 2); s += stroke([q(0, 0), q(.13 * g, 0)], lw * .8, { col: E.frostL, a: 0, b: 1 }); for (const v of [.04, .08]) for (const z of [-1, 1]) s += stroke([q(v * g, 0), q((v + .035) * g, .04 * z * g)], lw * .6, { col: E.frostL, a: 0, b: 1 }); } }
    s += `</g>`; F.cuts.forEach((q, i) => { s += stroke([T([q[0], q[1] - .015]).slice(0, 2), T([(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]).slice(0, 2), T([q[2], lerp(q[1], q[3], i ? .75 : 1)]).slice(0, 2)], lw * (i ? .85 : 1), { a: 0, b: .8 }); });
    // ice between the toes: three or four needles from every gap, each at its own time
    if (fr > .02) { const G = [...F.cuts.map((q, i) => [q[0], q[1] + .03, i]), [-.24, -.86, 4], [F.foot[25][0], F.foot[25][1], 5], [-.15, -.98, 6], [.02, -.92, 7]]; for (const [x, y, i] of G) for (let j = 0; j < (i < 4 ? 3 : 2); j++) { const g = sm(.06 * i + .05 * j, .4 + .06 * i, fr) * (u > .5 ? 1 : 0); if (g < .05) continue; const a = (x * 60 + (j - (i < 4 ? 1 : .5)) * 26 + 12 * (hash(i * 3 + j) - .5)) * D, l = (.12 + .13 * hash(i * 5.3 + j * 1.7 + (m > 0 ? 9 : 0))) * g, w = .014, q = (v, z) => T([x + Math.sin(a) * v + Math.cos(a) * z, y - Math.cos(a) * v + Math.sin(a) * z]).slice(0, 2), D1 = (z, e2) => "M" + [q(-.02, -w * z), q(l * .45, -w * z * .8), q(l + e2, 0), q(l * .45, w * z * .8), q(-.02, w * z)].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z"; ndl += `<path d="${D1(1.75, .02)}" fill="${mix(E.frostD, E.ink, .35)}"/><path d="${D1(1, 0)}" fill="${j % 2 ? E.frost : E.frostL}"/>`; } }
  }
  at.gap = [hem[0], hem[1] - HH * .5]; const cut = (z) => z ? `<clipPath id="${id}"><rect x="${f1(hem[0] - W)}" y="${f1(hem[1] - HH * 1.6)}" width="${f1(2 * W)}" height="${f1(HH * 1.6)}"/></clipPath><g clip-path="url(#${id})">${z}</g>` : "";
  return { svg: u < .01 ? "" : cut(s), needles: ndl, at };
}

// Teke Teke: HANDS and ARMS of everybody human: Mika, Hana (all her stages), Grandma (A2, 22 Dec 2026). Truth: crop-girls, key-I5, key-I8: ONE soft mitten outline + a thumb. Way of re-hands.mjs, no rings, no paper.
// ============================== USAGE ==============================
//   import { hand, handAt, arm, limb } from "./tt-hands.mjs";      TT.resetIds() + TT.mood() first
//   hand(pose, { x, y (WRIST, screen px), k (px per hh), ang (deg clockwise; 0 = the hand works toward screen RIGHT, -90 up, 90 down), side 1 | -1 (thumb: with ang 0 it is UP for 1, DOWN for -1),
//        who "mika" | "hana" | "gran", glove: true (cream wool mitten: outside in the snow; bare is the default), stage 1 | 1.5 | 2 | 3 (Hana's skin; tips turn black from 1.75 on; own value: tips 0..1), skin: { f, s } (any other skin),
//        to + u (on the way to another pose, every point moves), size, light 1 | -1, owner "mika.near" (gate log), fdir + stub (= arm().dir / .stub: hand and forearm one outline) })
//      -> { svg, under, over, at: { wrist, palm, tip, thumb, grip, lobes: [[x, y, deg] x3], thumbDeg } }     under = what lies BEHIND the held thing, over = in FRONT of it; svg = both. lobes = the three tips with their direction (claws, frost).
//      grip = where the held thing sits (pinch point, fist hole, the pad under a flat palm)
//   handAt(pose, { grip: [x, y], by: "grip" | "tip" | "palm" | "thumb", ... })   the same, that point lands exactly there
//   POSES   rest (hangs with ang 90) | open | flat (lies on a back, a cheek, a table) | stop (raised palm) | point (thumb + ONE finger) | fist | grip (round a bar that crosses it at 90 deg; thumb behind) | pinch | palmUp (offered; under a heel) |
//           holdEdge (thumb in FRONT of an edge, lobes behind: quilt, scarf loop) | holdFront (lobes in front, thumb behind) | clasp (round another hand or a wrist) | lay (rests on something, lobes droop) | knock (loose fist)
//   arm({ from: [x, y] shoulder, to: [x, y] wrist, k, who, sleeve "coat" | "knit" (navy school pullover, ribbed cuff) | "jacket" (Grandma, quilted) | "none" (bare) | { f, s, l }, bend 1 | -1 (side of the elbow, FIXED per shot: 1 = clockwise of the line shoulder -> wrist),
//         l: [upper, fore] hh, elbow: [x, y] (force it), part: "fore" (forearm only), light, size, owner }) -> { svg, wrist (softly clamped to the reach), elbow, dir, stub, miss (px) }.  The shoulder end is round and open: draw the torso's shoulder over or under it.
//   limb({ from, pose, grip: [x, y] | wrist: [x, y], ang, ...all of arm and hand }) -> { arm, under, over, at, dir, elbow, miss }   arm + hand solved together. This is the one to use. left out ang = the pose's natural angle on this forearm; flexMax 55
//   glove left out: true with sleeve "coat" on Mika, false otherwise. skin(who, stage) -> { f, s, l } (the one place where Hana's stages are mixed).
//   Tools for bodies: path, poly, sample, tubePts, ink, taperLine, f1, l2
// Pure functions: no state, no random.
import * as TT from "../../legend-tt-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix } = TT, D = Math.PI / 180;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const WOOL = TT.palette({ f: { room: "#f0dcb0", night: "#dcc4a8", morning: "#f4e4c0", hall: "#c0b0b8", under: "#ffcf94" }, s: { room: "#c39a78", night: "#8a7288", morning: "#c8ab98", hall: "#7e6c92", under: "#c06a3c" } });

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
const turnOf = (P) => { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a < 0 ? P.slice().reverse() : P; };   // same winding everywhere: overlapping parts never cut holes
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
  const id = TT.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
export function taperLine(P, w, { col = E.ink, a = 0.12, b = 0.12, op = 1 } = {}) {
  const C = sample(P, 3);
  return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
export function skin(who = "mika", stage = 1) {
  if (who === "gran") return { f: M.gskin, s: M.gskinS, l: M.gskinL }; const v = who === "hana" ? stage : 1;
  if (v <= 1) return { f: M.skin, s: M.skinS, l: M.skinL };
  const A = [[1, M.skin, M.skinS, M.skinL], [1.5, mix(M.skin, M.h2skinL, 0.42), mix(M.skinS, M.h2skinS, 0.42), mix(M.skinL, M.h2skinL, 0.5)], [2, M.h2skin, M.h2skinS, M.h2skinL], [3, M.h3skin, M.h3skinS, M.h3skinL]];
  let i = 0; while (i < 2 && v > A[i + 1][0]) i++; const u = clamp((v - A[i][0]) / (A[i + 1][0] - A[i][0])), g = (j) => mix(A[i][j], A[i + 1][j], u); return { f: g(1), s: g(2), l: g(3) };
}
export const lineW = (k) => Math.max(3.5, 0.021 * k);

// ---------- the poses. 1 = an open hand, wrist to longest tip; wrist at 0,0, working toward the right, thumb up. T thumb, A B C the three lobes: [root, joint, tip].
// under = drawn behind the held thing, top = drawn over the rest with its own ink, nick = how deep the cuts A|B and B|C run in, arm = the natural forearm direction (deg)
const PALM = [[-0.05, -0.125], [0.16, -0.195], [0.36, -0.215], [0.5, -0.19], [0.56, -0.02], [0.52, 0.17], [0.36, 0.215], [0.16, 0.19], [-0.05, 0.125]];
const A = {};
const add = (n, o) => { A[n] = { palm: PALM, under: [], top: [], nick: [0.16, 0.16], arm: 0, ...o, w: { T: [0.12, 0.092], A: [0.11, 0.094], B: [0.115, 0.098], C: [0.11, 0.09], ...(o.w ?? {}) } }; };
add("open", { T: [[0.16, -0.09], [0.34, -0.27], [0.47, -0.39]], A: [[0.4, -0.11], [0.65, -0.15], [0.85, -0.17]], B: [[0.42, 0.01], [0.69, 0.0], [0.89, 0.02]], C: [[0.4, 0.11], [0.61, 0.14], [0.77, 0.19]], grip: [0.5, 0.04] });
add("rest", { arm: -6, T: [[0.14, -0.08], [0.34, -0.21], [0.55, -0.23]], A: [[0.4, -0.1], [0.66, -0.09], [0.85, 0.0]], B: [[0.4, 0.02], [0.65, 0.04], [0.82, 0.13]], C: [[0.38, 0.11], [0.58, 0.15], [0.7, 0.23]], grip: [0.6, 0.14] });
add("flat", { T: [[0.16, -0.09], [0.36, -0.25], [0.54, -0.33]], A: [[0.4, -0.11], [0.66, -0.12], [0.86, -0.1]], B: [[0.42, 0.01], [0.69, 0.02], [0.89, 0.05]], C: [[0.4, 0.11], [0.61, 0.15], [0.77, 0.19]], grip: [0.46, 0.02] });
add("stop", { arm: 22, T: [[0.16, -0.08], [0.34, -0.26], [0.42, -0.41]], A: [[0.4, -0.11], [0.66, -0.15], [0.86, -0.19]], B: [[0.42, 0.01], [0.7, 0.0], [0.91, -0.02]], C: [[0.4, 0.11], [0.62, 0.13], [0.79, 0.15]], grip: [0.45, 0.02], nick: [0.2, 0.2] });
// key-I6, his second hand: the palm is up, the lobes lie together, the thumb stands off
add("palmUp", { arm: -20, palm: [[-0.05, -0.12], [0.13, -0.2], [0.33, -0.22], [0.52, -0.2], [0.6, -0.05], [0.54, 0.1], [0.38, 0.17], [0.17, 0.175], [-0.05, 0.125]], T: [[0.13, -0.1], [0.24, -0.33], [0.4, -0.5]], A: [[0.42, -0.12], [0.68, -0.18], [0.9, -0.24]], B: [[0.42, -0.03], [0.72, -0.07], [0.95, -0.13]], C: [[0.4, 0.05], [0.66, 0.03], [0.86, -0.04]], grip: [0.42, -0.18], nick: [0.18, 0.18] });
add("pinch", { arm: 4, T: [[0.16, -0.06], [0.42, -0.02], [0.72, 0.0]], A: [[0.36, -0.12], [0.62, -0.23], [0.78, -0.08]], B: [[0.38, 0.05], [0.55, 0.1], [0.6, 0.19]], C: [[0.34, 0.12], [0.45, 0.18], [0.46, 0.26]], grip: [0.82, -0.02], top: ["T"], nick: [0, 0.1], w: { T: [0.115, 0.076] } });
// key-I1b, screen left: thumb in front of the sheet, the lobes go round its edge
add("holdEdge", { arm: -20, palm: [[-0.05, -0.12], [0.14, -0.24], [0.32, -0.3], [0.46, -0.24], [0.5, -0.02], [0.46, 0.19], [0.34, 0.25], [0.16, 0.2], [-0.05, 0.125]], T: [[0.18, -0.16], [0.46, -0.2], [0.73, -0.18]], A: [[0.36, -0.12], [0.58, -0.1], [0.74, -0.06]], B: [[0.36, 0.03], [0.56, 0.06], [0.71, 0.08]], C: [[0.32, 0.14], [0.5, 0.19], [0.62, 0.21]], grip: [0.55, -0.1], under: ["A", "B", "C"], top: ["T"], nick: [0, 0], w: { T: [0.12, 0.094] } });
// key-I1b, screen right: three lobes over the front of the sheet, the thumb behind
add("holdFront", { arm: -48, palm: [[-0.05, -0.12], [0.1, -0.26], [0.26, -0.34], [0.42, -0.26], [0.46, -0.03], [0.42, 0.16], [0.3, 0.22], [0.14, 0.19], [-0.05, 0.125]], T: [[0.2, -0.14], [0.4, -0.12], [0.58, -0.08]], A: [[0.27, -0.21], [0.47, -0.22], [0.62, -0.19]], B: [[0.28, -0.03], [0.5, -0.03], [0.66, -0.01]], C: [[0.26, 0.12], [0.44, 0.15], [0.58, 0.16]], grip: [0.55, -0.02], under: ["T"], nick: [0.34, 0.32], w: { A: [0.105, 0.1], B: [0.105, 0.1], C: [0.098, 0.09] } });
const FISTP = [[-0.05, -0.125], [0.13, -0.22], [0.3, -0.26], [0.44, -0.21], [0.48, -0.02], [0.45, 0.17], [0.32, 0.23], [0.15, 0.2], [-0.05, 0.125]];
add("fist", { palm: FISTP, T: [[0.12, -0.14], [0.27, -0.22], [0.44, -0.2]], A: [[0.26, -0.13], [0.42, -0.14], [0.53, -0.12]], B: [[0.26, 0.01], [0.44, 0.01], [0.56, 0.02]], C: [[0.24, 0.13], [0.4, 0.14], [0.5, 0.15]], grip: [0.42, 0.0], top: ["T"], nick: [0.3, 0.28], w: { T: [0.115, 0.09], A: [0.1, 0.092], B: [0.1, 0.094], C: [0.095, 0.086] } });
add("grip", { palm: FISTP, T: [[0.14, -0.16], [0.32, -0.24], [0.5, -0.22]], A: [[0.26, -0.13], [0.44, -0.14], [0.55, -0.12]], B: [[0.26, 0.01], [0.46, 0.01], [0.58, 0.02]], C: [[0.24, 0.13], [0.41, 0.14], [0.52, 0.15]], grip: [0.4, 0.0], under: ["T"], nick: [0.32, 0.3], w: { T: [0.115, 0.09], A: [0.1, 0.092], B: [0.1, 0.094], C: [0.095, 0.086] } });
add("clasp", { arm: -8, T: [[0.16, -0.1], [0.36, -0.13], [0.6, -0.02]], A: [[0.4, -0.08], [0.64, 0.02], [0.72, 0.2]], B: [[0.38, 0.04], [0.56, 0.14], [0.62, 0.29]], C: [[0.34, 0.12], [0.46, 0.21], [0.5, 0.33]], grip: [0.44, 0.06], under: ["palm", "A", "B", "C"], top: ["T"], nick: [0.12, 0.12], w: { T: [0.115, 0.085] } });
// key-I8: her hand on his: a soft hump, the lobes droop over the far side
add("lay", { arm: 12, palm: [[-0.05, -0.12], [0.18, -0.225], [0.38, -0.25], [0.56, -0.2], [0.64, -0.03], [0.56, 0.11], [0.38, 0.11], [0.18, 0.15], [-0.05, 0.13]], T: [[0.2, 0.0], [0.36, 0.06], [0.5, 0.12]], A: [[0.46, -0.13], [0.72, -0.09], [0.92, 0.08]], B: [[0.42, -0.03], [0.66, 0.02], [0.82, 0.15]], C: [[0.38, 0.03], [0.55, 0.08], [0.68, 0.18]], grip: [0.55, 0.14], nick: [0.26, 0.26] });
// thumb + ONE finger, the rest a closed mitten
add("point", { arm: 4, palm: FISTP, T: [[0.14, -0.14], [0.3, -0.29], [0.42, -0.41]], A: [[0.3, -0.12], [0.64, -0.15], [0.98, -0.15]], B: [[0.26, 0.04], [0.42, 0.06], [0.5, 0.07]], C: [[0.24, 0.13], [0.38, 0.15], [0.46, 0.16]], grip: [0.98, -0.15], nick: [0.0, 0.0], w: { T: [0.115, 0.085], A: [0.105, 0.08], B: [0.1, 0.1], C: [0.095, 0.09] } });
add("knock", { arm: 14, palm: FISTP, T: [[0.12, -0.14], [0.28, -0.2], [0.42, -0.12]], A: [[0.26, -0.13], [0.44, -0.12], [0.54, -0.06]], B: [[0.26, 0.01], [0.44, 0.02], [0.55, 0.05]], C: [[0.24, 0.13], [0.4, 0.14], [0.5, 0.15]], grip: [0.54, 0.02], top: ["T"], nick: [0.2, 0.2], w: { T: [0.115, 0.088], A: [0.1, 0.092], B: [0.1, 0.094], C: [0.095, 0.086] } });
export const HANDS = A;
export const SIZE = { mika: 0.5, hana: 0.5, gran: 0.54 };
const FN = ["T", "A", "B", "C"], ALL = ["palm", ...FN], lp = (a, b, u) => a.map((p, i) => l2(p, b[i], u));
function poseOf(n, to, u = 0) {
  const a = A[n]; if (!a) throw new Error(`tt-hands: no pose "${n}" (have ${Object.keys(A).join(", ")})`);
  if (!to || u <= 0) return a; const b = A[to]; if (!b) throw new Error(`tt-hands: no pose "${to}"`); if (u >= 1) return b;
  const o = u < 0.5 ? a : b, r = { under: o.under, top: o.top, nick: l2(a.nick, b.nick, u), arm: lerp(a.arm, b.arm, u), palm: lp(a.palm, b.palm, u), grip: l2(a.grip, b.grip, u), w: {} };
  for (const f of FN) { r[f] = lp(a[f], b[f], u); r.w[f] = l2(a.w[f], b.w[f], u); }
  return r;
}
export const natural = (n, side = 1, to, u) => poseOf(n, to, u).arm * side;
const place = (o) => { const S = (SIZE[o.who ?? "mika"] ?? 0.5) * (o.k ?? 200) * (o.size ?? 1) * (o.glove ? 1.18 : 1), side = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a), X = o.x ?? 0, Y = o.y ?? 0; return { S, side, T: (p) => { const x = p[0] * S, y = p[1] * S * side; return [X + x * c - y * s, Y + x * s + y * c]; } }; };
export function hand(name, o = {}) {
  const P = poseOf(name, o.to, clamp(o.u ?? 0)), { S, side, T } = place(o), k = o.k ?? 200, w = o.w ?? lineW(k), slim = w * 0.45, lt = o.light ?? 1, X = o.x ?? 0, Y = o.y ?? 0, gl = !!o.glove, stage = o.stage ?? 1;
  const sk = gl ? WOOL : typeof o.skin === "object" && o.skin ? o.skin : skin(o.who, stage), tips = gl ? 0 : clamp(o.tips ?? (o.who === "hana" ? (stage - 1.6) / 0.35 : 0));
  const fdir = (o.fdir ?? (o.ang ?? 0) + P.arm * side) * D, stub = o.stub ?? { len: 0.16 * k, hw: (d) => (0.088 + d / k * 0.05) * k * (o.size ?? 1) - slim }, hwS = (d) => stub.hw(d) * (gl ? 1.22 : 1);
  const fat = gl ? 1.16 : 1.06, C = {}, HW = {}; for (const f of FN) { C[f] = sample(P[f].map(T), 4); const [a, b] = P.w[f].map((v) => v * S * fat); HW[f] = (s) => Math.max(1, lerp(a, b, s) - slim); }
  const palm = P.palm.map(([x, y]) => T([x, y * (gl ? lerp(1.3, 1.02, clamp((x + 0.05) / 0.35)) : 1)])), D1 = { palm: path(turnOf(palm)) }; for (const f of FN) D1[f] = path(turnOf(tubePts(C[f], HW[f])));
  // what fills the valleys between the lobes: the hand stays ONE mitten, the lobes only show at its end
  const web = (L) => { const q = ["A", "B", "C"].filter((f) => L.includes(f)); if (q.length < 2 || (name === "point" && !(o.to && (o.u ?? 0) > 0.5)) || o.to === "point") return ""; const e = gl ? 8 : 6; return poly(turnOf([...q.map((f) => C[f][0]), ...q.map((f) => C[f][e]).reverse()])); };
  const q = (d) => [X + Math.cos(fdir) * d, Y + Math.sin(fdir) * d], into = 0.045 * k, sl = stub.len;
  const stubT = (ext) => tubePts([-sl - ext, -sl * 0.66, -sl * 0.33, 0, into].map(q), (v) => { const d = [sl + ext, sl * 0.66, sl * 0.33, 0, 0][Math.round(v * 4)]; return hwS(d); }, { tip: false });
  const st0 = stubT(0), has = (L, f) => L.includes(f), un = P.under, base = (L) => ALL.filter((f) => L(f) && !has(P.top, f));
  const nick = (a, b, len, W2) => {
    if (len <= 0.02) return ""; const m = C.A.length - 1, mid = (u) => { const i = Math.min(m - 1, Math.floor(u * m)), v = u * m - i, A1 = l2(C[a][i], C[a][i + 1], v), B1 = l2(C[b][i], C[b][i + 1], v); return [l2(A1, B1, HW[a](u) / (HW[a](u) + HW[b](u))), Math.hypot(A1[0] - B1[0], A1[1] - B1[1])]; };
    let u0 = 1; while (u0 > 0.3 && mid(u0)[1] > (HW[a](u0) + HW[b](u0)) * 0.98) u0 -= 0.04;
    const mm = mid(1), m0 = mid(0.8), ml = Math.hypot(mm[0][0] - m0[0][0], mm[0][1] - m0[0][1]) || 1, ex = u0 >= 1 ? Math.sqrt(Math.max(0, (HW[a](1) + HW[b](1)) ** 2 / 4 - mm[1] ** 2 / 4)) + w * 0.4 : 0, st = u0 >= 1 ? [mm[0][0] + (mm[0][0] - m0[0][0]) / ml * ex, mm[0][1] + (mm[0][1] - m0[0][1]) / ml * ex] : mid(Math.min(1, u0 + 0.25))[0];
    const tot = Math.hypot(C[a][m][0] - C[a][0][0], C[a][m][1] - C[a][0][1]) || 1, u1 = Math.max(0.02, u0 - len * S / tot); return taperLine([st, mid((u0 + u1) / 2)[0], mid(u1)[0]], W2, { a: 0, b: 0.7 });
  };
  const nk = gl ? 0 : 0.8, nicks = (L) => (has(L, "A") && has(L, "B") ? nick("A", "B", P.nick[0] * nk, w * 0.75) : "") + (has(L, "B") && has(L, "C") ? nick("B", "C", P.nick[1] * nk, w * 0.75) : "");
  const dark = (L) => { if (tips < 0.02) return ""; let s = ""; for (const f of FN) if (has(L, f)) { const n = C[f].length - 1, i0 = Math.max(0, Math.round(n * lerp(0.95, f === "T" ? 0.5 : 0.42, tips))), c = C[f].slice(Math.min(i0, n - 1)), tp = tubePts(c, () => HW[f](0.8) * 1.25), a = Math.atan2(c[1][1] - c[0][1], c[1][0] - c[0][0]), j = 0.05 * S; s += `<path d="${poly([...tp, [c[0][0] - Math.cos(a) * j, c[0][1] - Math.sin(a) * j]])}" fill="${mix(sk.s, M.black, 0.35 + 0.65 * tips)}"/>`; const e = C[f][n], e0 = C[f][n - 2]; s += `<path d="${path(tubePts([l2(e0, e, 0.1), l2(e0, e, 1.1)].map(([x, y]) => [x + lt * 0.018 * S, y - 0.03 * S]), (v) => 0.016 * S * (1 - 0.4 * v)))}" fill="${M.blackL}"/>`; } return s; };
  const layer = (L, top) => {
    if (!L.length && !top.length) return ""; let s = ""; const wr = has(L, "palm");
    if (L.length) {
      if (wr) s += `<path d="${path(st0.slice(0, 5), false)}M${path(st0.slice(5), false).slice(1)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linecap="butt"/>`;
      const wb = web(L), ds = [...L.map((f) => D1[f]), ...(wb ? [wb] : [])].join(""), id = TT.uid("h"), sh = 0.042 * S;
      s += `<defs><path id="${id}s" d="${ds}"/></defs><use href="#${id}s" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>`;
      s += `<clipPath id="${id}"><use href="#${id}s"/>${wr ? `<path d="${path(st0)}"/>` : ""}</clipPath><g clip-path="url(#${id})"><path d="${wr ? poly([[-sl + 2, -3 * S], [2.5 * S, -3 * S], [2.5 * S, 3 * S], [-sl + 2, 3 * S]].map(([a, b]) => [X + Math.cos(fdir) * a - Math.sin(fdir) * b, Y + Math.sin(fdir) * a + Math.cos(fdir) * b])) : poly([[X - 2 * S, Y - 2 * S], [X + 2 * S, Y - 2 * S], [X + 2 * S, Y + 2 * S], [X - 2 * S, Y + 2 * S]])}" fill="${sk.s}"/><g fill="${sk.f}" stroke="${sk.f}" stroke-width="${f1(w * 0.9)}" transform="translate(${f1(sh * lt * 0.8)} ${f1(-sh * 1.35)})"><use href="#${id}s"/>${wr ? `<path d="${path(stubT(0.12 * k))}"/>` : ""}</g>${dark(L)}</g>${nicks(L)}${wr && stub.edge ? stub.edge : ""}`;
    }
    for (const f of top) { const cc = C[f].slice(1), iw = w * 0.95; s += `<path d="${path(tubePts(cc, (v) => HW[f](v) - 1.5 + (iw + 1.5) * clamp((v - 0.04) * 3)))}" fill="${E.ink}"/><path d="${D1[f]}" fill="${sk.f}"/>`; if (tips > 0.02) { const id = TT.uid("h"); s += `<clipPath id="${id}"><path d="${D1[f]}"/></clipPath><g clip-path="url(#${id})">${dark([f])}</g>`; } }
    return s;
  };
  const under = layer(base((f) => has(un, f)), P.top.filter((f) => has(un, f))), over = layer(base((f) => !has(un, f)), P.top.filter((f) => !has(un, f)));
  const G = T(P.grip), dg = (f) => { const n = C[f].length - 1; return Math.atan2(C[f][n][1] - C[f][n - 2][1], C[f][n][0] - C[f][n - 2][0]) / D; }, end = (f) => { const e = C[f][C[f].length - 1], a = dg(f) * D, h = HW[f](1); return [e[0] + Math.cos(a) * h * 0.7, e[1] + Math.sin(a) * h * 0.7, dg(f)]; };
  const at = { wrist: [X, Y], palm: T([0.32, 0]), tip: C.B[C.B.length - 1], thumb: C.T[C.T.length - 1], grip: G, lobes: ["A", "B", "C"].map(end), thumbDeg: dg("T") }; if (name === "point") at.tip = C.A[C.A.length - 1];
  if (o.owner) logHand({ owner: o.owner, wrist: [X, Y], tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: o.big ?? true, cover: o.cover, arm: o.arm });
  return { svg: under + over, under, over, at, arm: P.arm };
}
export function wristFor(name, o) {
  const P = poseOf(name, o.to, clamp(o.u ?? 0)), { T } = place({ ...o, x: 0, y: 0 }), g = { tip: name === "point" ? P.A[2] : P.B[2], thumb: P.T[2], palm: [0.32, 0] }[o.by] ?? P.grip, r = T(g); return [o.grip[0] - r[0], o.grip[1] - r[1]];
}
export const handAt = (name, o) => { const [x, y] = wristFor(name, o); return hand(name, { ...o, x, y }); };

// ---------- the arm: a soft sleeve over a real elbow. half widths in hh
export const REACH = { mika: [0.75, 0.71], hana: [0.77, 0.73], gran: [0.8, 0.76] };
const WID = { coat: { U: [0.2, 0.195, 0.182, 0.176], S: [0.176, 0.17, 0.182] }, knit: { U: [0.168, 0.16, 0.148, 0.142], S: [0.142, 0.132, 0.112] }, jacket: { U: [0.215, 0.215, 0.205, 0.2], S: [0.2, 0.185, 0.18] }, F: [0.115, 0.11, 0.084] };
const CLOTH = (s) => typeof s === "object" ? s : s === "jacket" ? { f: M.jacket, s: M.jacketD, l: M.jacketL } : s === "knit" ? { f: mix(M.coat, M.coatL, 0.2), s: M.coatD, l: M.coatL } : { f: M.coat, s: M.coatD, l: M.coatL };
export function arm(o) {
  const who = o.who ?? "mika", k = o.k, kind = o.sleeve ?? (who === "gran" ? "jacket" : "coat"), V = WID[typeof kind === "object" ? "coat" : kind] ?? WID.coat, bareArm = kind === "none";
  const [a1, a2] = (o.l ?? REACH[who] ?? REACH.mika).map((v) => v * k), w = o.lw ?? lineW(k), slim = w * 0.45, q = o.size ?? 1, S = o.from, lt = o.light ?? 1, bend = o.bend ?? 1; let W = o.to.slice(0, 2);
  let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1; const max = (a1 + a2) * 0.997, soft = max * 0.95;
  if (d > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft))); W = [S[0] + dx / d * e, S[1] + dy / d * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; d = e; }
  const nr = Math.max(d, Math.abs(a1 - a2) + 0.1 * k), an = Math.atan2(dy, dx) + bend * Math.acos(clamp((a1 * a1 + nr * nr - a2 * a2) / (2 * a1 * nr), -1, 1));
  // a hand close to its own body: the elbow drops under the shoulder and points a little at us (both bones look shorter), blended so nothing pops
  const cz = o.l || o.elbow ? 0 : 1 - clamp((d / k - 0.5) / 0.6), cl = cz * cz * (3 - 2 * cz), rise = Math.max(0, S[1] - W[1]) / k, drop = [S[0] - bend * 0.1 * k, S[1] + clamp((REACH[who] ?? REACH.mika)[1] * 0.98 - rise, 0.36, 0.74) * k];
  const El = o.elbow ?? l2([S[0] + Math.cos(an) * a1, S[1] + Math.sin(an) * a1], drop, cl), fdir = Math.atan2(W[1] - El[1], W[0] - El[0]), udir = Math.atan2(El[1] - S[1], El[0] - S[0]), fl = Math.hypot(W[0] - El[0], W[1] - El[1]) || 1;
  const wid = (L) => (s) => { const n = L.length - 1, i = clamp(Math.floor(s * n), 0, n - 1), v = clamp(s * n - i); return Math.max(1, lerp(L[i], L[i + 1], v * v * (3 - 2 * v)) * k * q - slim); };
  const seg = (A0, B0, ws, op, bow = 0) => { const x = -(B0[1] - A0[1]) * bow, y = (B0[0] - A0[0]) * bow; return tubePts([0, 1, 2, 3, 4, 5, 6].map((i) => { const c = l2(A0, B0, i / 6), b = Math.sin(Math.PI * i / 6); return [c[0] + x * b, c[1] + y * b]; }), wid(ws), op); };
  const f = [Math.cos(fdir), Math.sin(fdir)], n = [-f[1], f[0]], c = CLOTH(kind), skn = o.skin && typeof o.skin === "object" ? o.skin : skin(who, o.stage), bs = Math.sign(Math.sin(fdir - udir)) || 1;
  const cuffAt = 0.052 * k, edgeH = V.S[2] * k * q * 0.98, stub = { len: bareArm ? 0.16 * k : cuffAt, hw: (d2) => wid(WID.F)(clamp(1 - d2 / fl)) }, Cw = [W[0] - f[0] * cuffAt, W[1] - f[1] * cuffAt];
  if (!bareArm) { const h = Math.min(edgeH, stub.hw(cuffAt) * (o.glove || (kind === "coat" && who === "mika") ? 1.3 : 1.1)); stub.edge = `<path d="${path([-1, 0, 1].map((b) => [Cw[0] + n[0] * b * h + f[0] * 0, Cw[1] + n[1] * b * h + f[1] * 0]), false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linecap="round"/>`; }
  const join = (list, fill, shade, inside = "") => {
    const id = TT.uid("a"), ds = list.map((L) => path(turnOf(L))).join(""), sh = 0.034 * k * q, g = `<use href="#${id}s"/>`;
    return `<defs><path id="${id}s" d="${ds}"/></defs><use href="#${id}s" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><clipPath id="${id}">${g}</clipPath><g clip-path="url(#${id})">${g.replace("/>", ` fill="${shade}"/>`)}<g fill="${fill}" stroke="${fill}" stroke-width="${f1(w * 0.9)}" transform="translate(${f1(sh * lt * 1.1)} ${f1(-sh * 1.1)})">${g}</g>${inside}</g>`;
  };
  const turn = Math.abs(((fdir - udir) / D + 540) % 360 - 180), crease = (r) => { if (turn < 25) return ""; const m = [Math.cos(fdir) - Math.cos(udir), Math.sin(fdir) - Math.sin(udir)], l = Math.hypot(m[0], m[1]) || 1, z = clamp((turn - 25) / 30) * (1 - 0.85 * cl), p = [El[0] + m[0] / l * r * k, El[1] + m[1] / l * r * k]; return taperLine([p, l2(p, El, 0.5), [El[0] - f[0] * 0.05 * k, El[1] - f[1] * 0.05 * k]], w * 0.8 * z, { a: 0, b: 0.7 }); };
  let s = "";
  if (bareArm) s = join([...(o.part === "fore" ? [] : [seg(S, El, [0.13, 0.13, 0.12], { root: true })]), seg(El, W, WID.F, { root: true })], skn.f, skn.s) + crease(0.12);
  else {
    const at = (a, b) => { const h = V.S[2] * k * q; return [Cw[0] + f[0] * a * k + n[0] * b * h, Cw[1] + f[1] * a * k + n[1] * b * h]; }, un = [Math.cos(udir), Math.sin(udir)], pn = [-un[1] * bs, un[0] * bs], U = (a, b) => [S[0] + un[0] * a * a1 + pn[0] * b * k, S[1] + un[1] * a * a1 + pn[1] * b * k], ln = mix(c.s, E.ink, 0.55);
    const L = [...(o.part === "fore" ? [] : [seg(S, El, V.U, { root: true }, -0.035 * bs)]), seg(El, Cw, V.S, { root: true, tip: false }, -0.025 * bs)];
    let ins = o.part === "fore" ? "" : taperLine([U(0.98, 0.12), U(0.82, 0.02), U(0.66, -0.02)], w * 0.5 * (1 - cl), { a: 0, b: 0.7, col: ln });
    if (kind === "coat") ins += `<path d="${path([at(-0.24, -1.15), at(-0.225, 0), at(-0.24, 1.15)], false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.62)}"/>` + taperLine([at(-0.19, -0.72), at(-0.1, -0.76), at(-0.02, -0.74)], w * 0.6, { col: c.l });
    if (kind === "knit") { ins += `<path d="${path([at(-0.13, -1.2), at(-0.12, 0), at(-0.13, 1.2)], false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.55)}"/>`; for (const b of [-0.6, -0.2, 0.2, 0.6]) ins += taperLine([at(-0.1, b), at(-0.01, b)], w * 0.45, { col: ln }); }
    if (kind === "jacket") for (const [A0, B0, N] of [[S, El, 3], [El, Cw, 3]]) if (!(o.part === "fore" && A0 === S)) for (let i = 1; i < N; i++) { const p = l2(A0, B0, i / N + 0.04), a = Math.atan2(B0[1] - A0[1], B0[0] - A0[0]), h = 0.24 * k, g = [Math.cos(a), Math.sin(a)]; ins += `<path d="${path([[p[0] + g[1] * h, p[1] - g[0] * h], [p[0] + g[0] * 0.05 * k, p[1] + g[1] * 0.05 * k], [p[0] - g[1] * h, p[1] + g[0] * h]], false)}" fill="none" stroke="${ln}" stroke-width="${f1(w * 0.5)}"/>`; }
    s = join([seg(El, W, WID.F, { tip: true, root: true })], skn.f, skn.s) + join(L, c.f, c.s, ins) + (o.part === "fore" ? "" : crease(0.15));
  }
  if (o.owner) logArm({ owner: o.owner, shoulder: S, elbow: El, wrist: W, k: 1, headH: k * 0.9, headW: 0.7 * k, handLen: (SIZE[who] ?? 0.5) * k, sleeveW: V.U[0] * 2 * k, cuff: Cw, glove: Cw, side: true, holding: !!o.holds, edge: o.edge, fore: (o.fore ?? 1) * (1 - 0.4 * cl) * (o.elbow ? Math.min(1, (Math.hypot(El[0] - S[0], El[1] - S[1]) + fl) / (a1 + a2)) : 1), deep: !!o.elbow || cl > 0.02 || (o.fore ?? 1) < 0.97 });
  return { svg: s, wrist: W, elbow: El, dir: fdir / D, stub, miss: Math.hypot(W[0] - o.to[0], W[1] - o.to[1]) };
}
const lerpA = (a, b, u) => a + (((b - a + 540) % 360 + 360) % 360 - 180) * u;
// arm + hand solved together: the grip (or the wrist) lands where it is asked for
export function limb(o) {
  const side = o.side ?? 1, pose = o.pose ?? "rest", kind = o.sleeve ?? (o.who === "gran" ? "jacket" : "coat"), nat = natural(pose, side, o.to2, o.u), h = { ...o, to: o.to2, side, glove: o.glove ?? (kind === "coat" && (o.who ?? "mika") === "mika") }; let ang = o.ang, A0 = null, dir = o.ang !== undefined ? o.ang + nat : 0, to = null;
  for (let i = 0; i < 6; i++) { const a = o.ang !== undefined ? o.ang : dir - nat; to = o.grip ? wristFor(pose, { ...h, ang: a, grip: o.grip }) : o.wrist; A0 = arm({ ...o, sleeve: kind, to, owner: i === 5 ? o.owner : null }); ang = a; if (o.ang === undefined) dir = i ? lerpA(dir, A0.dir, 0.7) : A0.dir; }
  if (o.ang !== undefined) { const lim = o.flexMax ?? 55; const e = ((A0.dir - nat - ang + 540) % 360 + 360) % 360 - 180; if (Math.abs(e) > lim && !o.grip) ang += e - Math.sign(e) * lim; }
  const H = hand(pose, { ...h, x: A0.wrist[0], y: A0.wrist[1], ang, fdir: A0.dir, stub: A0.stub, owner: o.owner });
  return { arm: A0.svg, under: H.under, over: H.over, at: H.at, dir: A0.dir, elbow: A0.elbow, miss: A0.miss };
}

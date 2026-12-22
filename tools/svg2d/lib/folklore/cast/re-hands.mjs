// The Red Envelope: HANDS and ARMS of Jun and Lin, living and paper (B1, 22 Dec 2026). Truth: key-I1b, I4, I6, I8. Simple mitten hands: ONE outline, a thumb, three short lobes.
// ============================== USAGE ==============================
//   import { hand, handAt, arm, limb, ringMini } from "./re-hands.mjs";      RE.mood() and RE.resetIds() first
//   hand(pose, { x, y (WRIST, screen px), k (px per hh), ang (deg clockwise; 0 = the hand works toward screen RIGHT, -90 up, 90 down), side 1 | -1 (-1 = the thumb is on the other
//        side: with ang 0 the thumb is up for 1, down for -1), who "jun" | "lin" (size), size (extra factor), skin (skin = RE.M's) | glove: true (Mei's white cloth) | skin: { f, s }, light 1 | -1,
//        paper 0..1 (0..0.3 the ring lobe turns, 0.3..1 the front runs from the lobe tips to the wrist), ring: true (a gold band on the ring lobe; in offerRing / pinch / fistGap the ring held there),
//        u + to (on the way to another pose: { to: "fist", u: 0.4 }; every point moves), owner "jun.near" (gate log), fdir + stub (= arm().dir / .stub: hand and forearm one outline) })
//      -> { svg, under, over, at: { wrist, palm, tip, thumb, grip, ringBase, ringAng } }     under = what lies BEHIND the held thing, over = in front; svg = both
//      grip = where the held thing sits (pinch point, ring centre, fist hole, the pad under a flat palm). ringBase = middle of the ring lobe's root, ringAng = direction of that lobe.
//   handAt(pose, { grip: [x, y], ... })   the same, the grip lands exactly there (by: "tip" | "palm" | "thumb" | "ringBase" = another point)
//   POSES   rest (relaxed, hangs with ang 90) | holdEdge (thumb in FRONT of a sheet's edge, lobes behind) | holdFront (lobes in front, thumb behind) | pinch (thumb + one finger) | offerRing (ring held up between
//           thumb and finger) | palmUp (offered / begging) | open | fist | fistGap (a finger's width open) | flat (lies on a back, a chest, a mouth) | clasp (round another hand: palm + lobes under, thumb over) |
//           stop (raised palm, use ang -80) | grip (round a handle that crosses it at 90 deg) | lay (rests on another hand, lobes droop)
//   arm({ from: [x, y] shoulder, to: [x, y] wrist, k, who "jun" | "lin", bend 1 | -1 (side of the elbow, FIXED per shot: 1 = clockwise of the line shoulder -> wrist), l: [upper, fore] hh, light,
//         paper 0..1 (from the wrist up; Lin: the blue sleeve becomes Mei's red pleated one with a gold border; Jun: his own cream, creased), bell 0..1 (how wide her red sleeve hangs, default 1), sleeve: false = bare, front: true = the forearm points at the camera and lies over the sleeve (Jun), part: "fore" = forearm only (the rest is behind somebody), owner })
//      -> { svg, wrist (softly clamped to the reach: put the hand HERE), elbow, dir (deg), stub, miss (px) }.  Shoulder end is open: draw the torso's armhole over or under it.
//   limb({ from, pose, grip: [x, y] | wrist: [x, y], ang, ...all of arm and hand, handPaper, armPaper }) -> { arm, under, over, at, dir, elbow, miss }   arm + hand solved together. This is the one to use.
//      left out ang = the pose's natural angle on this forearm. flexMax 55 = how far the wrist may bend.
//   ringMini(x, y, r, { ang, yaw 0..1 (0 = open circle, 1 = edge on), glint 0..1 }) -> svg small gold ring.  skin() -> { f, s }.   Tools for bodies: path, poly, sample, tubePts, ink, taperLine, f1
// Pure functions: no state, no random.
import * as RE from "../../legend-re-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = RE, D = Math.PI / 180;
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
  const id = RE.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
export function taperLine(P, w, { col = E.ink, a = 0.12, b = 0.12, op = 1 } = {}) {
  const C = sample(P, 3);
  return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
export const skin = () => ({ f: M.skin, s: mix(M.skin, M.skinS, 0.62) });
const paperTone = () => ({ f: M.paper, s: M.paperS, l: M.paperL });
const lineW = (k) => Math.max(3.5, 0.026 * k);

// ---------- the poses. 1 = an open hand, wrist to longest tip; wrist at 0,0, working toward the right, thumb up. T thumb, A B C the three lobes (C carries the ring): [root, joint, tip].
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
// key-I6, the ring hand: thumb and one finger like a small cup, the other lobes closed into the palm's edge
add("offerRing", { arm: 6, palm: [[-0.05, -0.125], [0.13, -0.19], [0.3, -0.21], [0.47, -0.17], [0.56, 0.0], [0.53, 0.15], [0.36, 0.215], [0.16, 0.19], [-0.05, 0.125]], T: [[0.18, -0.08], [0.46, -0.2], [0.73, -0.2]], A: [[0.36, 0.06], [0.64, 0.1], [0.86, -0.02]], B: [[0.36, 0.1], [0.54, 0.14], [0.63, 0.1]], C: [[0.32, 0.12], [0.47, 0.16], [0.54, 0.15]], grip: [0.93, -0.18], nick: [0, 0], w: { T: [0.12, 0.078], A: [0.115, 0.078] } });
add("pinch", { arm: 4, T: [[0.16, -0.06], [0.42, -0.02], [0.72, 0.0]], A: [[0.36, -0.12], [0.62, -0.23], [0.78, -0.08]], B: [[0.38, 0.05], [0.55, 0.1], [0.6, 0.19]], C: [[0.34, 0.12], [0.45, 0.18], [0.46, 0.26]], grip: [0.82, -0.02], top: ["T"], nick: [0, 0.1], w: { T: [0.115, 0.076] } });
// key-I1b, screen left: thumb in front of the sheet, the lobes go round its edge
add("holdEdge", { arm: -20, palm: [[-0.05, -0.12], [0.14, -0.24], [0.32, -0.3], [0.46, -0.24], [0.5, -0.02], [0.46, 0.19], [0.34, 0.25], [0.16, 0.2], [-0.05, 0.125]], T: [[0.18, -0.16], [0.46, -0.2], [0.73, -0.18]], A: [[0.36, -0.12], [0.58, -0.1], [0.74, -0.06]], B: [[0.36, 0.03], [0.56, 0.06], [0.71, 0.08]], C: [[0.32, 0.14], [0.5, 0.19], [0.62, 0.21]], grip: [0.55, -0.1], under: ["A", "B", "C"], top: ["T"], nick: [0, 0], w: { T: [0.12, 0.094] } });
// key-I1b, screen right: three lobes over the front of the sheet, the thumb behind
add("holdFront", { arm: -48, palm: [[-0.05, -0.12], [0.1, -0.26], [0.26, -0.34], [0.42, -0.26], [0.46, -0.03], [0.42, 0.16], [0.3, 0.22], [0.14, 0.19], [-0.05, 0.125]], T: [[0.2, -0.14], [0.4, -0.12], [0.58, -0.08]], A: [[0.27, -0.21], [0.47, -0.22], [0.62, -0.19]], B: [[0.28, -0.03], [0.5, -0.03], [0.66, -0.01]], C: [[0.26, 0.12], [0.44, 0.15], [0.58, 0.16]], grip: [0.55, -0.02], under: ["T"], nick: [0.34, 0.32], w: { A: [0.105, 0.1], B: [0.105, 0.1], C: [0.098, 0.09] } });
const FISTP = [[-0.05, -0.125], [0.13, -0.22], [0.3, -0.26], [0.44, -0.21], [0.48, -0.02], [0.45, 0.17], [0.32, 0.23], [0.15, 0.2], [-0.05, 0.125]];
add("fist", { palm: FISTP, T: [[0.12, -0.14], [0.27, -0.22], [0.44, -0.2]], A: [[0.26, -0.13], [0.42, -0.14], [0.53, -0.12]], B: [[0.26, 0.01], [0.44, 0.01], [0.56, 0.02]], C: [[0.24, 0.13], [0.4, 0.14], [0.5, 0.15]], grip: [0.42, 0.0], top: ["T"], nick: [0.3, 0.28], w: { T: [0.115, 0.09], A: [0.1, 0.092], B: [0.1, 0.094], C: [0.095, 0.086] } });
add("fistGap", { palm: FISTP, T: [[0.12, -0.16], [0.3, -0.31], [0.5, -0.34]], A: [[0.24, -0.15], [0.44, -0.2], [0.62, -0.2]], B: [[0.26, 0.05], [0.46, 0.07], [0.62, 0.08]], C: [[0.24, 0.14], [0.41, 0.19], [0.54, 0.21]], grip: [0.5, -0.065], top: ["T"], nick: [0, 0.24], hollow: true, w: { T: [0.115, 0.088], A: [0.09, 0.08], B: [0.09, 0.084], C: [0.09, 0.082] } });
add("grip", { palm: FISTP, T: [[0.14, -0.16], [0.32, -0.24], [0.5, -0.22]], A: [[0.26, -0.13], [0.44, -0.14], [0.55, -0.12]], B: [[0.26, 0.01], [0.46, 0.01], [0.58, 0.02]], C: [[0.24, 0.13], [0.41, 0.14], [0.52, 0.15]], grip: [0.4, 0.0], under: ["T"], nick: [0.32, 0.3], w: { T: [0.115, 0.09], A: [0.1, 0.092], B: [0.1, 0.094], C: [0.095, 0.086] } });
add("clasp", { arm: -8, T: [[0.16, -0.1], [0.36, -0.13], [0.6, -0.02]], A: [[0.4, -0.08], [0.64, 0.02], [0.72, 0.2]], B: [[0.38, 0.04], [0.56, 0.14], [0.62, 0.29]], C: [[0.34, 0.12], [0.46, 0.21], [0.5, 0.33]], grip: [0.44, 0.06], under: ["palm", "A", "B", "C"], top: ["T"], nick: [0.12, 0.12], w: { T: [0.115, 0.085] } });
// key-I8: her hand on his: a soft hump, the lobes droop over the far side
add("lay", { arm: 12, palm: [[-0.05, -0.12], [0.18, -0.225], [0.38, -0.25], [0.56, -0.2], [0.64, -0.03], [0.56, 0.11], [0.38, 0.11], [0.18, 0.15], [-0.05, 0.13]], T: [[0.2, 0.0], [0.36, 0.06], [0.5, 0.12]], A: [[0.46, -0.13], [0.72, -0.09], [0.92, 0.08]], B: [[0.42, -0.03], [0.66, 0.02], [0.82, 0.15]], C: [[0.38, 0.03], [0.55, 0.08], [0.68, 0.18]], grip: [0.55, 0.14], nick: [0.26, 0.26] });
export const HANDS = A;
export const SIZE = { jun: 0.52, lin: 0.47 };
const FN = ["T", "A", "B", "C"], ALL = ["palm", ...FN];
const lp = (a, b, u) => a.map((p, i) => l2(p, b[i], u));
function poseOf(n, to, u = 0) {
  const a = A[n]; if (!a) throw new Error(`re-hands: no pose "${n}" (have ${Object.keys(A).join(", ")})`);
  if (!to || u <= 0) return a; const b = A[to]; if (!b) throw new Error(`re-hands: no pose "${to}"`); if (u >= 1) return b;
  const o = u < 0.5 ? a : b, r = { under: o.under, top: o.top, hollow: o.hollow, nick: l2(a.nick, b.nick, u), arm: lerp(a.arm, b.arm, u), palm: lp(a.palm, b.palm, u), grip: l2(a.grip, b.grip, u), w: {} };
  for (const f of FN) { r[f] = lp(a[f], b[f], u); r.w[f] = l2(a.w[f], b.w[f], u); }
  return r;
}
export const natural = (n, side = 1, to, u) => poseOf(n, to, u).arm * side;     // the forearm direction the pose wants at ang 0
const place = (o) => { const S = (SIZE[o.who ?? "jun"] ?? 0.5) * (o.k ?? 200) * (o.size ?? 1), side = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a), X = o.x ?? 0, Y = o.y ?? 0; return { S, side, T: (p) => { const x = p[0] * S, y = p[1] * S * side; return [X + x * c - y * s, Y + x * s + y * c]; } }; };
const ringPt = (P) => [l2(P.C[0], P.C[1], 0.95), Math.atan2(P.C[2][1] - P.C[0][1], P.C[2][0] - P.C[0][0])];
export function ringMini(x, y, r, { ang = 0, yaw = 0, glint = 0, w } = {}) {
  const lw = w ?? Math.max(2.5, r * 0.2), rx = Math.max(r * 0.16, r * Math.cos(yaw * Math.PI / 2)), b = r * 0.36, el = (sw, c, x2 = "") => `<ellipse rx="${f1(rx)}" ry="${f1(r)}" fill="none" stroke="${c}" stroke-width="${f1(sw)}"${x2}/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})">${el(b + lw * 2, E.ink)}${el(b, E.ring)}${el(b * 0.36, E.ringD, ` transform="translate(${f1(b * 0.2)} ${f1(b * 0.24)})"`)}${el(b * 0.34, E.ringL, ` stroke-dasharray="${f1(r * 1.5)} ${f1(r * 9)}" stroke-dashoffset="${f1(-r * 3.1)}" stroke-linecap="round"`)}</g>` +
    (glint > 0 ? `<path d="${star(x + rx * 0.7, y - r * 0.8, r * 0.95 * glint)}" fill="${E.glint}"/>` : "");
}
const star = (x, y, r) => poly([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * 45 * D, q = i % 2 ? r * 0.2 : r; return [x + Math.sin(a) * q, y - Math.cos(a) * q]; }));

export function hand(name, o = {}) {
  const P = poseOf(name, o.to, clamp(o.u ?? 0)), { S, side, T } = place(o), k = o.k ?? 200, w = o.w ?? lineW(k), slim = w * 0.45, lt = o.light ?? 1, X = o.x ?? 0, Y = o.y ?? 0, p = clamp(o.paper ?? 0);
  const sk = o.glove ? { f: M.glove, s: M.gloveS } : typeof o.skin === "object" && o.skin ? o.skin : skin();
  const fdir = (o.fdir ?? (o.ang ?? 0) + P.arm * side) * D, stub = o.stub ?? { len: 0.16 * k, hw: (d) => (0.085 + d / k * 0.05) * k * (o.size ?? 1) - slim };
  const C = {}, HW = {}; for (const f of FN) { C[f] = sample(P[f].map(T), 4); const [a, b] = P.w[f].map((v) => v * S); HW[f] = (s) => Math.max(1, lerp(a, b, s) - slim); }
  const palm = P.palm.map(T), D1 = { palm: path(palm) }; for (const f of FN) D1[f] = path(tubePts(C[f], HW[f]));
  // the last bit of the forearm belongs to the hand: wrist and arm are one outline in every layer order
  const q = (d) => [X + Math.cos(fdir) * d, Y + Math.sin(fdir) * d], into = 0.045 * k, sl = stub.len;
  const stubT = (ext) => tubePts([-sl - ext, -sl * 0.66, -sl * 0.33, 0, into].map(q), (v) => { const d = [sl + ext, sl * 0.66, sl * 0.33, 0, 0][Math.round(v * 4)]; return stub.hw(d); }, { tip: false });
  const st0 = stubT(0), has = (L, f) => L.includes(f), un = P.under, base = (L) => ALL.filter((f) => L(f) && !has(P.top, f));
  const paperD = () => { const q2 = {}; q2.palm = poly(palm); for (const f of FN) { const c = [C[f][0], C[f][4], C[f][8]]; q2[f] = poly(tubePts(c, (s) => HW[f](s) * 1.04)); } return q2; };
  const DP = p > 0.001 ? paperD() : null, pt = paperTone();
  const inkOf = (DD, f, x = 1) => `<path d="${DD[f]}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2 * x)}" stroke-linejoin="round"/>`;
  const halfLobe = (f) => { const c = [C[f][0], C[f][4], C[f][8]], t = tubePts(c, (s) => HW[f](s) * 1.04); return poly([c[0], c[1], c[2], ...t.slice(4)]); };   // the lower half of a folded lobe
  const nick = (a, b, len, W2) => {
    if (len <= 0.02) return ""; const m = C.A.length - 1, mid = (u) => { const i = Math.min(m - 1, Math.floor(u * m)), v = u * m - i, A1 = l2(C[a][i], C[a][i + 1], v), B1 = l2(C[b][i], C[b][i + 1], v); return [l2(A1, B1, HW[a](u) / (HW[a](u) + HW[b](u))), Math.hypot(A1[0] - B1[0], A1[1] - B1[1])]; };
    let u0 = 1; while (u0 > 0.3 && mid(u0)[1] > (HW[a](u0) + HW[b](u0)) * 0.98) u0 -= 0.04;
    const mm = mid(1), m0 = mid(0.8), ml = Math.hypot(mm[0][0] - m0[0][0], mm[0][1] - m0[0][1]) || 1, ex = u0 >= 1 ? Math.sqrt(Math.max(0, (HW[a](1) + HW[b](1)) ** 2 / 4 - mm[1] ** 2 / 4)) + w * 0.4 : 0, st = u0 >= 1 ? [mm[0][0] + (mm[0][0] - m0[0][0]) / ml * ex, mm[0][1] + (mm[0][1] - m0[0][1]) / ml * ex] : mid(Math.min(1, u0 + 0.25))[0];
    const tot = Math.hypot(C[a][m][0] - C[a][0][0], C[a][m][1] - C[a][0][1]) || 1, u1 = Math.max(0.02, u0 - len * S / tot); return taperLine([st, mid((u0 + u1) / 2)[0], mid(u1)[0]], W2, { a: 0, b: 0.7 });
  };
  const nicks = (L) => ((has(L, "A") && has(L, "B") ? nick("A", "B", P.nick[0], w * 0.8) : "") + (has(L, "B") && has(L, "C") ? nick("B", "C", P.nick[1], w * 0.8) : ""));
  // one layer (under or over) as skin or as paper
  const layer = (L, pap, top) => {
    if (!L.length && !top.length) return ""; let s = "";
    const DD = pap ? DP : D1, wr = has(L, "palm");
    if (L.length) {
      if (wr) s += `<path d="${path(st0.slice(0, 5), false)}M${path(st0.slice(5), false).slice(1)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linecap="butt"/>`;
      s += L.map((f) => inkOf(DD, f)).join("");
      if (!pap) {
        const id = RE.uid("h"), g = RE.uid("h"), sh = 0.042 * S;
        s += `<clipPath id="${id}">${L.map((f) => `<path d="${DD[f]}"/>`).join("")}${wr ? `<path d="${path(st0)}"/>` : ""}</clipPath>${wr ? `<path d="${path(st0)}" fill="${sk.f}"/>` : ""}<g clip-path="url(#${id})"><path d="${wr ? poly([[-sl + 4, -3 * S], [2.5 * S, -3 * S], [2.5 * S, 3 * S], [-sl + 4, 3 * S]].map(([a, b]) => [X + Math.cos(fdir) * a - Math.sin(fdir) * b, Y + Math.sin(fdir) * a + Math.cos(fdir) * b])) : poly([[X - 2 * S, Y - 2 * S], [X + 2 * S, Y - 2 * S], [X + 2 * S, Y + 2 * S], [X - 2 * S, Y + 2 * S]])}" fill="${sk.s}"/><g fill="${sk.f}" stroke="${sk.f}" stroke-width="${f1(w * 0.9)}" transform="translate(${f1(sh * lt * 0.7)} ${f1(-sh * 1.25)})">${L.map((f) => `<path d="${DD[f]}"/>`).join("")}${wr ? `<path d="${path(stubT(0.12 * k))}"/>` : ""}</g></g>`;
        s += nicks(L);
      } else {
        const wrP = wr ? `<path d="${poly(st0)}" fill="${pt.f}"/><path d="${poly([...st0.slice(5), q(into), q(-sl)])}" fill="${pt.s}"/>` : "";
        const mP = l2(palm[3], palm[4], 0.5), wP = l2(palm[0], palm[8], 0.45), id = RE.uid("h");
        s += wrP + L.filter((f) => f !== "palm").map((f) => `<path d="${DD[f]}" fill="${pt.f}"/><path d="${halfLobe(f)}" fill="${pt.s}"/>`).join("");
        if (wr) s += `<clipPath id="${id}"><path d="${DD.palm}"/></clipPath><path d="${DD.palm}" fill="${pt.f}"/><g clip-path="url(#${id})"><path d="${poly([wP, mP, palm[4], palm[5], palm[6], palm[7], palm[8]])}" fill="${mix(pt.f, pt.s, 0.55)}"/><path d="${poly([wP, l2(palm[5], palm[4], 0.35), palm[5], palm[6], palm[7], palm[8]])}" fill="${pt.s}"/><path d="${poly([wP, mP], false)}M${poly([wP, l2(palm[5], palm[4], 0.35)], false).slice(1)}" stroke="${M.crease}" stroke-width="${f1(w * 0.42)}" fill="none"/></g>`;
        s += nicks(L);
      }
    }
    for (const f of top) {   // a part that crosses the others: its own ink, thinning out at the root
      const cc = C[f].slice(1), iw = w * 0.95;
      s += `<path d="${path(tubePts(cc, (v) => HW[f](v) - 1.5 + (iw + 1.5) * clamp((v - 0.04) * 3)))}" fill="${E.ink}"/>` + (pap ? `<path d="${DD[f]}" fill="${pt.f}"/><path d="${halfLobe(f)}" fill="${pt.s}"/>` : `<path d="${DD[f]}" fill="${sk.f}"/>`);
    }
    return s;
  };
  // paper runs in: 0..0.3 the ring lobe from its root to the tip, 0.3..1 a jagged front from the tips to the wrist
  const both = (L, top) => {
    if (!DP) return layer(L, false, top); if (p >= 0.999) return layer(L, true, top);
    let s = layer(L, false, top); const all = [...L, ...top]; if (!all.length) return s;
    if (has(all, "C")) { const a = clamp(p / 0.3), i = Math.max(1, Math.round(lerp(2, 8, a))), c = [C.C[1], C.C[Math.max(2, Math.ceil(i / 2))], C.C[i]].filter((v, j, z) => !j || v !== z[j - 1]);
      if (c.length > 2) { const tp = tubePts(c, (v) => HW.C(lerp(0.12, i / 8, v)) * 1.04, { tip: i === 8 }); s += `<path d="${poly(tp)}" fill="${pt.f}"/><path d="${poly([...c, ...tp.slice(i === 8 ? 6 : 3)])}" fill="${pt.s}"/><path d="${poly([tp[0], c[0], tp[tp.length - 1]], false)}" fill="none" stroke="${M.crease}" stroke-width="${f1(w * 0.45)}"/>`; } }
    const v = clamp((p - 0.3) / 0.7); if (v <= 0) return s;
    const xf = lerp(1.05, -0.36, v), Z = Array.from({ length: 9 }, (_, i) => { const y = -0.62 + i * 0.155; return T([xf + (i % 2 ? 0.045 : -0.045) * (0.25 + 1.3 * hash(i * 3.7 + 5)), y]); }), id = RE.uid("h"), id2 = RE.uid("h");
    s += `<clipPath id="${id}"><path d="${poly([...Z, T([1.6, 0.7]), T([1.6, -0.7])])}"/></clipPath><g clip-path="url(#${id})">${layer(L, true, top)}</g>`;
    s += `<clipPath id="${id2}">${all.map((f) => `<path d="${D1[f]}"/>`).join("")}${has(L, "palm") ? `<path d="${path(st0)}"/>` : ""}</clipPath><g clip-path="url(#${id2})" fill="none" stroke-linejoin="round"><path d="${poly(Z, false)}" stroke="${E.ink}" stroke-width="${f1(w * 1.1)}" opacity="0.8"/><path d="${poly(Z, false)}" stroke="${pt.l}" stroke-width="${f1(w * 0.5)}"/></g>`;
    return s;
  };
  const uL = base((f) => has(un, f)), uT = P.top.filter((f) => has(un, f)), oL = base((f) => !has(un, f)), oT = P.top.filter((f) => !has(un, f));
  let under = both(uL, uT), over = both(oL, oT); const G = T(P.grip), [rb, ra] = ringPt(P), RB = T(rb), RT = T([rb[0] + Math.cos(ra) * 0.1, rb[1] + Math.sin(ra) * 0.1]), rAng = Math.atan2(RT[1] - RB[1], RT[0] - RB[0]) / D;
  if (o.ring) {
    const nm = o.to && (o.u ?? 0) > 0.5 ? o.to : name;
    if (nm === "offerRing" || nm === "pinch") under += ringMini(G[0], G[1], 0.115 * k, { ang: (o.ang ?? 0) + 90, glint: o.glint ?? 0, w: w * 0.7 });
    else if (nm === "fistGap") { const a = T([0.3, -0.05]), b = T([0.62, -0.06]); over += `<path d="${path(tubePts([a, G, b], (s) => S * 0.05 * (0.5 + s * 0.6), { root: true }))}" fill="${E.ink}"/>` + ringMini(G[0], G[1], 0.05 * k, { ang: (o.ang ?? 0), glint: o.glint ?? 0.6, w: w * 0.4 }); }
    else { const h = HW.C(0.45) + w * 0.45, n = [-Math.sin(rAng * D), Math.cos(rAng * D)], a = [RB[0] - n[0] * h, RB[1] - n[1] * h], b = [RB[0] + n[0] * h, RB[1] + n[1] * h], m = [RB[0] + Math.cos(rAng * D) * h * 0.22, RB[1] + Math.sin(rAng * D) * h * 0.22], d = path([a, m, b], false), rw = Math.max(5, 0.036 * k);
      const s = `<path d="${d}" stroke="${E.ink}" stroke-width="${f1(rw + w * 1.1)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${E.ring}" stroke-width="${f1(rw)}" fill="none" stroke-linecap="round"/><path d="${path([l2(a, m, 0.35), l2(a, m, 0.95)], false)}" stroke="${E.ringL}" stroke-width="${f1(rw * 0.4)}" fill="none" stroke-linecap="round"/>` + (o.glint > 0 ? `<path d="${star(a[0], a[1], 0.12 * k * o.glint)}" fill="${E.glint}"/>` : "");
      if (has(un, "C")) under += s; else over += s; }
  }
  const at = { wrist: [X, Y], palm: T([0.32, 0]), tip: C.B[C.B.length - 1], thumb: C.T[C.T.length - 1], grip: G, ringBase: RB, ringAng: rAng };
  if (o.owner) logHand({ owner: o.owner, wrist: [X, Y], tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: o.big ?? true, cover: o.cover, arm: o.arm });
  return { svg: under + over, under, over, at, arm: P.arm };
}
export function wristFor(name, o) {
  const P = poseOf(name, o.to, clamp(o.u ?? 0)), { T } = place({ ...o, x: 0, y: 0 }), g = { tip: P.B[2], thumb: P.T[2], palm: [0.32, 0], ringBase: ringPt(P)[0] }[o.by] ?? P.grip, r = T(g); return [o.grip[0] - r[0], o.grip[1] - r[1]];
}
export const handAt = (name, o) => { const [x, y] = wristFor(name, o); return hand(name, { ...o, x, y }); };

// ---------- plum blossom of Lin's blouse (one path, screen px)
export function blossom(x, y, r, ang = 0) {
  let d = ""; for (let i = 0; i < 5; i++) { const a = (ang + i * 72) * D, c = [x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56], q = r * 0.43; d += `M${f1(c[0] - q)} ${f1(c[1])}a${f1(q)} ${f1(q)} 0 1 0 ${f1(q * 2)} 0a${f1(q)} ${f1(q)} 0 1 0 ${f1(-q * 2)} 0`; }
  return `<path d="${d}" fill="${M.bloPat}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.24)}" fill="${M.bloC}"/>`;
}
// ---------- the arm
export const REACH = { jun: [1.14, 0.88], lin: [1.04, 0.8] };
const WID = { jun: { U: [0.225, 0.215, 0.232, 0.225], S: [0.225, 0.225], F: [0.15, 0.142, 0.085] }, lin: { U: [0.195, 0.18, 0.172], S: [0.172, 0.168, 0.15], F: [0.12, 0.115, 0.076] } };
const FRONT = [0.158, 0.148, 0.088];
export function arm(o) {
  let [a1, a2] = (o.l ?? REACH[o.who ?? "jun"]).map((v) => v * o.k); const who = o.who ?? "jun", k = o.k, w = o.lw ?? lineW(k), slim = w * 0.45, q = o.size ?? 1, S = o.from, lt = o.light ?? 1, p = clamp(o.paper ?? 0), bend = o.bend ?? 1; let W = o.to.slice(0, 2);
  let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1; 
  const max = (a1 + a2) * 0.997, soft = max * 0.95;
  if (d > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft))); W = [S[0] + dx / d * e, S[1] + dy / d * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; d = e; }
  const nr = Math.max(d, Math.abs(a1 - a2) + 0.1 * k), an = Math.atan2(dy, dx) + bend * Math.acos(clamp((a1 * a1 + nr * nr - a2 * a2) / (2 * a1 * nr), -1, 1));
  // a hand close to its own body: the elbow drops under the shoulder and points a little at us (both bones look shorter), blended so nothing pops
  const cz = o.l || o.elbow ? 0 : 1 - clamp((d / k - 0.5) / 0.75), cl = cz * cz * (3 - 2 * cz), rise = Math.max(0, S[1] - W[1]) / k, drop = [S[0] - bend * 0.1 * k, S[1] + clamp((o.l ?? REACH[who])[1] * 0.98 - rise, 0.36, 0.74) * k];
  const El = o.elbow ?? l2([S[0] + Math.cos(an) * a1, S[1] + Math.sin(an) * a1], drop, cl), fdir = Math.atan2(W[1] - El[1], W[0] - El[0]), udir = Math.atan2(El[1] - S[1], El[0] - S[0]), fl = Math.hypot(W[0] - El[0], W[1] - El[1]) || 1, V = WID[who];
  const wid = (L) => (s) => { const n = L.length - 1, i = clamp(Math.floor(s * n), 0, n - 1), v = clamp(s * n - i); return Math.max(1, lerp(L[i], L[i + 1], v * v * (3 - 2 * v)) * k * q - slim); };
  const seg = (A0, B0, ws, op, bow = 0) => { const x = -(B0[1] - A0[1]) * bow, y = (B0[0] - A0[0]) * bow; return tubePts([0, 1, 2, 3, 4, 5, 6].map((i) => { const c = l2(A0, B0, i / 6), b = Math.sin(Math.PI * i / 6); return [c[0] + x * b, c[1] + y * b]; }), wid(ws), op); };
  const bs0 = Math.sign(Math.sin(fdir - udir)) || 1;
  const stub = { len: (who === "lin" && o.sleeve !== false ? 0.09 : clamp(fl / k - (o.roll ?? 0.2) - 0.16, 0.015, 0.16)) * k, hw: (d2) => wid(o.front ? FRONT : V.F)(clamp(1 - d2 / fl)) }, f = [Math.cos(fdir), Math.sin(fdir)], n = [-f[1], f[0]], sk = skin(), LW = `stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"`;
  // two tubes that share a joint: one ink outline, one hard shadow on the lower side
  const join = (list, fill, shade, inside = "") => {
    const id = RE.uid("a"), ds = list.map((L) => `<path d="${typeof L === "string" ? L : path(L)}"/>`).join(""), sh = 0.022 * k * q;
    return `<g fill="${E.ink}" ${LW}>${ds}</g><clipPath id="${id}">${ds}</clipPath><g clip-path="url(#${id})"><path d="${poly([[S[0] - 3 * k, S[1] - 3 * k], [S[0] + 3 * k, S[1] - 3 * k], [S[0] + 3 * k, S[1] + 3 * k], [S[0] - 3 * k, S[1] + 3 * k]])}" fill="${shade}"/><g fill="${fill}" stroke="${fill}" stroke-width="${f1(w * 0.9)}" transform="translate(${f1(sh * lt * (list.big ? 1.9 : 0.7))} ${f1(-sh * (list.big ? 1.9 : 1.25))})">${ds}</g>${inside}</g>`;
  };
  const turn = Math.abs(((fdir - udir) / D + 540) % 360 - 180), crease = (r, col = E.ink) => { if (turn < 25) return ""; const m = [Math.cos(fdir) - Math.cos(udir), Math.sin(fdir) - Math.sin(udir)], l = Math.hypot(m[0], m[1]) || 1, z = clamp((turn - 25) / 30), c = [El[0] + m[0] / l * r * k, El[1] + m[1] / l * r * k]; return taperLine([c, l2(c, El, 0.5), [El[0] - f[0] * 0.05 * k, El[1] - f[1] * 0.05 * k]], w * 0.8 * z, { a: 0, b: 0.7, col }); };
  const bare = () => join([seg(l2(El, W, 0.0), W, V.F, { tip: true, root: true })], sk.f, sk.s);
  let s = "", fore = "";
  const living = () => {
    if (o.sleeve === false) return join([seg(S, El, [0.15, 0.15, 0.14], { root: true }), seg(El, W, V.F, { root: true })], sk.f, sk.s) + crease(0.14);
    if (who === "jun") {   // key-I6: a soft cream sleeve over the elbow, a thick roll, the bare forearm comes out of it
      const r = o.roll ?? 0.2, Cw = [El[0] + f[0] * r * k, El[1] + f[1] * r * k], hb = 0.235 * k * q - slim, at = (a, b) => [Cw[0] + f[0] * a * k + n[0] * b * hb, Cw[1] + f[1] * a * k + n[1] * b * hb], bs = Math.sign(Math.sin(fdir - udir)) || 1, sl = [seg(S, El, V.U, { root: true }, -0.045 * bs0), seg(El, Cw, V.S, { root: true, tip: false })]; sl.big = true;
      const un = [Math.cos(udir), Math.sin(udir)], pn = [-un[1] * bs, un[0] * bs], U = (a, b) => [S[0] + un[0] * a * a1 + pn[0] * b * k, S[1] + un[1] * a * a1 + pn[1] * b * k];
      const folds = `<path d="${path([U(0.98, 0.24), U(0.78, 0.1), U(0.5, 0.02), U(0.72, 0.15), U(0.86, 0.26)])}" fill="${M.shirtD}" opacity="${f1(1 - cl)}"/>` + taperLine([U(0.96, 0.16), U(0.8, 0.02), U(0.62, -0.05)], w * 0.5 * (1 - cl), { a: 0, b: 0.7 }) + taperLine([U(0.88, -0.2), U(0.74, -0.1), U(0.62, -0.08)], w * 0.42 * (1 - cl), { a: 0, b: 0.7, col: M.shirtD });
      if (o.front) {   // the forearm points at us: it lies over the sleeve, the roll sits behind the elbow
        const c0 = [El[0] - un[0] * 0.1 * k, El[1] - un[1] * 0.1 * k], n2 = [-un[1], un[0]], b2 = (a, b) => [c0[0] + un[0] * a * k + n2[0] * b * hb * 1.06, c0[1] + un[1] * a * k + n2[1] * b * hb * 1.06];
        return join([seg(S, El, V.U, { root: true }, -0.045 * bs0)], M.shirt, M.shirtD, folds) + join([[b2(-0.13, -0.92), b2(-0.17, -0.4), b2(-0.18, 0.1), b2(-0.16, 0.6), b2(-0.11, 0.98), b2(0.02, 1.08), b2(0.15, 1.0), b2(0.22, 0.5), b2(0.24, 0), b2(0.22, -0.5), b2(0.15, -1.0), b2(0.01, -1.06)]], M.shirt, M.shirtD, taperLine([b2(-0.04, 0.5), b2(-0.07, 0), b2(-0.04, -0.45)], w * 0.5, { col: M.shirtD })) + (fore = join([seg(El, W, FRONT, { root: true })], sk.f, sk.s));
      }
      let z = bare() + join(sl, M.shirt, M.shirtD, folds) + (r > 0.1 ? crease(0.2) : "");
      const roll = [at(-0.09, -0.94), at(0.0, -1.06), at(0.085, -0.98), at(0.125, -0.5), at(0.13, 0.1), at(0.115, 0.7), at(0.075, 1.0), at(-0.02, 1.06), at(-0.1, 0.92), at(-0.07, 0.45), at(-0.055, 0), at(-0.07, -0.5)];
      z += `<path d="${path([at(0.1, -0.62), at(0.22, -0.5), at(0.2, 0.1), at(0.17, 0.62), at(0.08, 0.6)])}" fill="${sk.s}" opacity="0"/>`;
      return z + join([roll], M.shirt, M.shirtD, taperLine([at(0.1, -0.35), at(0.03, 0.0), at(0.02, 0.35)], w * 0.42, { a: 0.3, b: 0.4, col: M.shirtD }));
    }
    const Cw = [W[0] - f[0] * 0.13 * k, W[1] - f[1] * 0.13 * k], L = [...(o.part === "fore" ? [] : [seg(S, El, V.U, { root: true }, -0.04 * bs0)]), seg(El, Cw, V.S, { root: true, tip: false }, -0.03 * bs0)], hc = V.S[2] * k * q - slim, bar = (a) => [[Cw[0] - f[0] * a * k - n[0] * hc * 1.1, Cw[1] - f[1] * a * k - n[1] * hc * 1.1], [Cw[0] - f[0] * (a - 0.02) * k, Cw[1] - f[1] * (a - 0.02) * k], [Cw[0] - f[0] * a * k + n[0] * hc * 1.1, Cw[1] - f[1] * a * k + n[1] * hc * 1.1]]; L.big = true;
    const fw = (A0, B0, u, v, r, g) => { const c = l2(A0, B0, u), a = Math.atan2(B0[1] - A0[1], B0[0] - A0[0]); return blossom(c[0] - Math.sin(a) * v * k, c[1] + Math.cos(a) * v * k, r * k, a / D + g); };
    const flowers = (o.part === "fore" ? "" : fw(S, El, 0.3, -0.06, 0.082, 10) + fw(S, El, 0.56, 0.09, 0.066, 40) + fw(S, El, 0.8, -0.08 * bs0, 0.072, 70)) + fw(El, Cw, 0.42, 0.05, 0.07, 20) + fw(El, Cw, 0.74, -0.055, 0.062, 50);
    return bare() + join(L, M.blo, M.bloD, flowers + `<path d="${path(bar(0.045), false)}" fill="none" stroke="${M.bloPat}" stroke-width="${f1(0.026 * k)}"/>`) + (o.part === "fore" ? "" : crease(0.17));
  };
  // the arm as paper. Jun: his own shirt, straight cuts and creases. Lin: Mei's red pleated sleeve, wide mouth, gold border
  const tot = fl + a1, dist = p >= 0.999 ? tot : p * (tot + 0.35 * k) - 0.05 * k, onF = dist < fl, fc = onF ? l2(W, El, Math.max(0, dist) / fl) : l2(El, S, Math.min(1, (dist - fl) / a1));
  const paper = (zig = "") => {
    const pt = paperTone(), pd = who === "lin" && o.sleeve !== "own" ? Math.min(0.24 * k, Math.max(0.03 * k, dist)) / fl : 1, fa = tubePts([0, 1, 2, 3, 4, 5, 6].map((i) => l2(l2(W, El, pd), W, i / 6)), (u) => wid(V.F)(lerp(1 - pd, 1, u)), { tip: false }), pal = `<path d="${poly([fa[0], fa[3], fa[6], fa[7], fa[10], fa[13]])}" fill="${E.ink}" ${LW}/><path d="${poly([fa[0], fa[3], fa[6], fa[7], fa[10], fa[13]])}" fill="${pt.f}"/><path d="${poly([l2(W, El, pd), W, fa[7], fa[10], fa[13]])}" fill="${pt.s}"/>`;
    const facet = (A0, B0, ws, ro, c1, c2, c3) => { const t = seg(A0, B0, ws, { tip: true, root: ro }), P = [t[0], t[3], t[6], t[7], t[9], t[10], t[13], t[16], ...(ro ? [t[17], t[19]] : [])], c = [l2(A0, B0, 0.08), l2(A0, B0, 0.94)], u = l2(t[1], t[15], 0.28); return { P, svg: `<path d="${poly(P)}" fill="${c1}"/><path d="${poly([c[0], c[1], P[4], P[5], P[6], P[7]])}" fill="${c2}"/><path d="${poly([u, l2(P[2], P[5], 0.2), c[1], c[0]])}" fill="${c3}"/><path d="${poly(c, false)}" stroke="${M.crease}" stroke-width="${f1(w * 0.4)}" fill="none"/>` }; };
    if (who === "jun" || o.sleeve === "own") {
      const c1 = mix(M.shirt, M.paperL, 0.25), c2 = mix(M.shirt, M.shirtD, 0.75), c3 = mix(c1, c2, 0.4), r = o.roll ?? 0.2, Cw = [El[0] + f[0] * r * k, El[1] + f[1] * r * k], A1 = facet(S, El, V.U, true, c1, c2, c3), B1 = facet(El, Cw, V.S, true, c1, c2, c3), hb = 0.24 * k * q, at = (a, b) => [Cw[0] + f[0] * a * k + n[0] * b * hb, Cw[1] + f[1] * a * k + n[1] * b * hb], R = [at(-0.1, -0.95), at(0.08, -1.02), at(0.13, 0), at(0.09, 1), at(-0.1, 0.95), at(-0.05, 0)];
      return pal + `<g fill="${E.ink}" ${LW}><path d="${poly(A1.P)}"/><path d="${poly(B1.P)}"/></g>` + A1.svg + B1.svg + (r > 0.1 ? crease(0.2) : "") + `<path d="${poly(R)}" fill="${E.ink}" ${LW}/><path d="${poly(R)}" fill="${c1}"/><path d="${poly([at(-0.05, 0), at(0.13, 0), at(0.09, 1), at(-0.1, 0.95)])}" fill="${c2}"/>`;
    }
    const cuffD = 0.1 * k; if (dist < cuffD * 1.6) return pal; const sg = n[1] >= 0 ? 1 : -1, Er = onF ? fc : El, b = (o.bell ?? 1) * clamp((dist - cuffD) / (fl - cuffD)) ** 0.7, down = [n[0] * sg * 0.45, 0.55 + 0.45 * n[1] * sg], dl = Math.hypot(down[0], down[1]) || 1, g = [down[0] / dl, down[1] / dl], Cw = [W[0] - f[0] * 0.1 * k, W[1] - f[1] * 0.1 * k], h = 0.15 * k * q;
    const top = [Cw[0] - n[0] * sg * h, Cw[1] - n[1] * sg * h], bot = [Cw[0] + n[0] * sg * h * 0.7 + g[0] * 0.52 * b * k - f[0] * 0.06 * k, Cw[1] + n[1] * sg * h * 0.7 + g[1] * 0.52 * b * k - f[1] * 0.06 * k], eT = [Er[0] - n[0] * sg * 0.18 * k * q, Er[1] - n[1] * sg * 0.18 * k * q], eB = [Er[0] + n[0] * sg * 0.19 * k * q + g[0] * 0.03 * b * k, Er[1] + n[1] * sg * 0.19 * k * q + g[1] * 0.03 * b * k];
    const N = 6, m = (u) => { const c = l2(top, bot, u); return [c[0] + f[0] * (0.05 * Math.sin(Math.PI * u)) * k, c[1] + f[1] * (0.05 * Math.sin(Math.PI * u)) * k]; }, e = (u) => l2(eT, eB, u), Up = onF ? null : facet(p >= 0.999 ? S : fc, El, V.U.map((v) => v * 1.05), p >= 0.999, M.red, M.redD, mix(M.red, M.redD, 0.4)), mouth = Array.from({ length: N + 1 }, (_, i) => m(i / N)), bell = [eT, ...mouth, eB, ...(onF ? [] : [[El[0] - f[0] * 0.17 * k, El[1] - f[1] * 0.17 * k]])];
    let z = `<g fill="${E.ink}" ${LW}>${Up ? `<path d="${poly(Up.P)}"/>` : ""}<path d="${poly(bell)}"/></g>`;
    const hid = [m(0.02), [m(0.3)[0] + f[0] * 0.1 * k, m(0.3)[1] + f[1] * 0.1 * k], [m(0.75)[0] + f[0] * 0.09 * k, m(0.75)[1] + f[1] * 0.09 * k], m(0.98)]; z = `<path d="${poly(hid)}" fill="${M.redDD}" ${LW}/>` + pal + z + (Up ? Up.svg + zig : "") + `<path d="${poly(bell)}" fill="${M.red}"/>`;
    for (let i = 0; i < N; i++) if (i % 2) z += `<path d="${poly([e(i / N), m(i / N), m((i + 1) / N), e((i + 0.6) / N)])}" fill="${i > 2 ? M.redD : mix(M.red, M.redD, 0.6)}"/>`; else if (i === 0) z += `<path d="${poly([e(0), m(0), m(0.08)])}" fill="${M.redL}"/>`;
    const bd = (u0) => poly([...mouth.map((c, i) => l2(c, e(i / N), u0)), ...mouth.map((c, i) => l2(c, e(i / N), u0 + 0.12)).reverse()]); z += `<path d="${bd(0.03)}" fill="${M.gold}"/><path d="${poly(mouth.map((c, i) => l2(c, e(i / N), 0.15)), false)}" stroke="${M.redDD}" stroke-width="${f1(w * 0.45)}" fill="none"/>`;
    const cl = (u, v, r) => { const c = l2(m(u), e(u), v), a = Math.atan2(g[1], g[0]) / D - 90; return `<g transform="translate(${f1(c[0])} ${f1(c[1])}) rotate(${f1(a)}) scale(${(r * k / 100).toFixed(3)})" fill="none" stroke="${M.gold}" stroke-width="15" stroke-linecap="round"><path d="M-80 30H70C105 30 105-15 70-15C70-55 20-65 5-35C-15-60-60-45-50-10C-90-15-105 30-80 30M-18 8C-22-14 14-18 14 4"/></g>`; };
    return z + (Up ? "" : zig) + cl(0.36, 0.4, 0.13 * Math.min(1, 0.6 + 0.4 * b)) + (b > 0.5 ? cl(0.72, 0.36, 0.11) : "");
  };
  const mid = () => (o.mid ? o.mid(El) : "");   // the torso's shoulder seam lies between the cloth sleeve and what turns to paper
  if (p <= 0.001) s = living() + mid(); else if (p >= 0.999) s = paper(); else {
    // the front climbs from the wrist to the shoulder along the bent arm
    const c = fc, a = onF ? fdir : lerp(fdir, udir, clamp((dist - fl) / (0.15 * k))), ff = [Math.cos(a), Math.sin(a)], nn = [-ff[1], ff[0]];
    const Z = Array.from({ length: 11 }, (_, i) => { const y = (-0.55 + i * 0.11) * k, x = (i % 2 ? 1 : -1) * (0.022 + 0.03 * hash(i * 2.3 + 3)) * k; return [c[0] + ff[0] * x + nn[0] * y, c[1] + ff[1] * x + nn[1] * y]; });
    const wP = [W[0] + f[0] * 0.4 * k, W[1] + f[1] * 0.4 * k], far = 0.95 * k, side = (sg) => [[wP[0] + n[0] * sg * far, wP[1] + n[1] * sg * far], ...(onF ? [] : [[El[0] + (n[0] + nn[0]) * sg * far * 0.62, El[1] + (n[1] + nn[1]) * sg * far * 0.62]])], id = RE.uid("a");
    const hz = (who === "lin" ? 0.19 : 0.23) * k, Z2 = Z.filter((_, i) => Math.abs(-0.55 + i * 0.11) * k <= hz + 0.03 * k), zig = `<path d="${poly(Z2, false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 1.6)}" stroke-linejoin="round"/><path d="${poly(Z2, false)}" fill="none" stroke="${M.paperL}" stroke-width="${f1(w * 0.6)}" stroke-linejoin="round"/>`;
    s = living() + mid() + (who === "lin" ? paper(zig) : `<clipPath id="${id}"><path d="${poly([...Z, ...side(1).reverse(), ...side(-1)])}"/></clipPath><g clip-path="url(#${id})">${paper()}</g>` + zig);
  }
  if (o.owner) logArm({ owner: o.owner, shoulder: S, elbow: El, wrist: W, k: 1, headH: k * 0.9, headW: 0.7 * k, handLen: SIZE[who] * k, sleeveW: V.U[0] * 2 * k, cuff: W, glove: W, side: true, holding: !!o.holds, edge: o.edge, fore: (o.fore ?? 1) * (1 - 0.4 * cl), deep: !!o.elbow || cl > 0.02 || (o.fore ?? 1) < 0.97 });
  return { svg: s, fore, wrist: W, elbow: El, dir: fdir / D, stub, miss: Math.hypot(W[0] - o.to[0], W[1] - o.to[1]) };
}
// arm + hand solved together: the grip (or the wrist) lands where it is asked for
export function limb(o) {
  const side = o.side ?? 1, pose = o.pose ?? "rest"; let ang = o.ang, A0 = null; const nat = natural(pose, side, o.to2, o.u), h = { ...o, to: o.to2, side };
  let dir = o.ang !== undefined ? o.ang + nat : 0, to = null;
  for (let i = 0; i < 6; i++) {
    const a = o.ang !== undefined ? o.ang : dir - nat; to = o.grip ? wristFor(pose, { ...h, ang: a, grip: o.grip }) : o.wrist;
    A0 = arm({ ...o, to, paper: o.armPaper ?? o.paper ?? 0, owner: i === 5 ? o.owner : null }); ang = a; if (o.ang === undefined) dir = i ? lerpA(dir, A0.dir, 0.7) : A0.dir;
  }
  if (o.ang !== undefined) { const lim = o.flexMax ?? 60; let e = ((A0.dir - nat - ang + 540) % 360 + 360) % 360 - 180; if (Math.abs(e) > lim && !o.grip) ang += e - Math.sign(e) * lim; }
  const H = hand(pose, { ...h, x: A0.wrist[0], y: A0.wrist[1], ang, fdir: A0.dir, stub: A0.stub, paper: o.handPaper ?? o.paper ?? 0, owner: o.owner });
  return { arm: A0.svg, fore: A0.fore, under: H.under, over: H.over, at: H.at, dir: A0.dir, elbow: A0.elbow, miss: A0.miss };
}
const lerpA = (a, b, u) => a + (((b - a + 540) % 360 + 360) % 360 - 180) * u;

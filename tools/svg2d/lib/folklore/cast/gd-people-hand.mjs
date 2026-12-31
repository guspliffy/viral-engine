// Godfather Death: HANDS ON BODIES (P2, 23 Dec 2026): Jakob, Anna, the boy, the baby at the size of a body. SIMPLE: one shape, a clear thumb, three short lobes. From ug-hands.mjs, only its human set, GD colours. Close-ups: gd-hands.mjs.
//   hand(who, pose, { x, y (WRIST px), k, ang (0 = works toward screen right, 90 down), side 1 | -1 (ang 0: thumb up | down), to + u, fdir, stub, light, frost 0..1, owner (null = no log), touch, holds, cover, size }) -> { under (behind the held thing), over, svg, shadow, at: { wrist, palm, tip, thumb, grip, lobes } }
//   poses: clap stroke rest shake push wipe put hold wrap lay grip fist ring bar
import * as GD from "../../legend-gd-look.mjs";
import { logHand } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix } = GD, D = Math.PI / 180;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q); };
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const SIZE = { jakob: 0.58, anna: 0.5, boy: 0.48, baby: 0.36 }, WRIST = { jakob: 0.094, anna: 0.076, boy: 0.08, baby: 0.085 };
export const lineW = (k) => clamp(k < 400 ? 0.0215 * k : 8.6 + (k - 400) * 0.006, 3.2, 13);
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
const PP = [[-0.08, -0.13], [0.14, -0.2], [0.34, -0.225], [0.5, -0.2], [0.57, 0], [0.52, 0.19], [0.34, 0.225], [0.14, 0.19], [-0.08, 0.13]];
const FP = [[-0.08, -0.13], [0.13, -0.23], [0.3, -0.27], [0.45, -0.22], [0.5, 0], [0.46, 0.19], [0.32, 0.245], [0.14, 0.21], [-0.08, 0.13]];
const PW = { T: [0.118, 0.088], A: [0.112, 0.092], B: [0.116, 0.096], C: [0.108, 0.086] };
const P = {};
const add = (S, n, o) => { S[n] = { palm: PP, under: [], top: [], nick: [0.15, 0.15], grip: [0.45, 0], ...o, w: { ...PW, ...(o.w ?? {}) } }; };
add(P, "clap", { T: [[0.14, -0.1], [0.33, -0.27], [0.53, -0.36]], A: [[0.31, -0.108], [0.66, -0.15], [0.86, -0.12]], B: [[0.4, 0.01], [0.7, 0], [0.9, 0.03]], C: [[0.31, 0.112], [0.62, 0.155], [0.78, 0.18]], grip: [0.4, 0] });
add(P, "stroke", { T: [[0.15, -0.09], [0.34, -0.24], [0.54, -0.27]], A: [[0.31, -0.108], [0.66, -0.12], [0.88, -0.03]], B: [[0.4, 0.01], [0.68, 0.03], [0.87, 0.11]], C: [[0.31, 0.112], [0.6, 0.16], [0.74, 0.23]], grip: [0.72, 0.06] });
add(P, "rest", { T: [[0.14, -0.08], [0.34, -0.21], [0.55, -0.22]], A: [[0.31, -0.108], [0.66, -0.09], [0.85, 0.01]], B: [[0.4, 0.02], [0.65, 0.05], [0.81, 0.14]], C: [[0.31, 0.112], [0.57, 0.16], [0.68, 0.24]], grip: [0.6, 0.12] });
add(P, "shake", { T: [[0.15, -0.09], [0.32, -0.28], [0.42, -0.44]], A: [[0.31, -0.108], [0.67, -0.19], [0.86, -0.24]], B: [[0.4, 0.01], [0.71, 0], [0.92, -0.01]], C: [[0.31, 0.112], [0.63, 0.17], [0.79, 0.21]], grip: [0.45, 0.02], nick: [0.08, 0.08] });
add(P, "push", { T: [[0.15, -0.09], [0.35, -0.27], [0.5, -0.36]], A: [[0.31, -0.108], [0.67, -0.15], [0.87, -0.15]], B: [[0.4, 0.01], [0.7, 0], [0.91, 0]], C: [[0.31, 0.112], [0.62, 0.15], [0.79, 0.16]], grip: [0.5, 0] });
add(P, "wipe", { palm: FP, T: [[0.12, -0.14], [0.3, -0.25], [0.5, -0.24]], A: [[0.26, -0.13], [0.5, -0.14], [0.66, -0.06]], B: [[0.28, 0.01], [0.5, 0.02], [0.63, 0.09]], C: [[0.26, 0.13], [0.45, 0.16], [0.53, 0.22]], grip: [0.4, -0.2], nick: [0.24, 0.22] });
add(P, "put", { palm: [[-0.08, -0.13], [0.12, -0.21], [0.28, -0.25], [0.42, -0.21], [0.48, 0], [0.44, 0.19], [0.3, 0.23], [0.13, 0.2], [-0.08, 0.13]], T: [[0.12, -0.12], [0.33, -0.38], [0.66, -0.43]], A: [[0.32, -0.1], [0.62, -0.13], [0.88, -0.09]], B: [[0.34, 0.03], [0.63, 0.06], [0.88, 0.09]], C: [[0.3, 0.14], [0.55, 0.23], [0.77, 0.25]], grip: [0.68, -0.08], under: ["T"], nick: [0.14, 0.14], w: { T: [0.115, 0.082] } });
add(P, "hold", { T: [[0.15, -0.1], [0.36, -0.14], [0.6, -0.03]], A: [[0.31, -0.108], [0.64, 0.01], [0.73, 0.2]], B: [[0.38, 0.04], [0.56, 0.14], [0.62, 0.3]], C: [[0.31, 0.112], [0.46, 0.21], [0.5, 0.34]], grip: [0.45, 0.05], under: ["palm", "A", "B", "C"], top: ["T"], nick: [0.12, 0.12] });
// round the front of a candle that stands upright (ang 0 = from the left): the back of the hand and three lobes in front, the thumb behind; "lay" = the same hand let go, soft and flat
add(P, "wrap", { T: [[0.14, -0.1], [0.36, -0.25], [0.62, -0.24]], A: [[0.31, -0.108], [0.66, -0.13], [0.9, -0.07]], B: [[0.4, 0.01], [0.69, 0.02], [0.91, 0.06]], C: [[0.31, 0.112], [0.61, 0.15], [0.8, 0.18]], grip: [0.6, 0.02], under: ["T"], nick: [0.13, 0.13] });
add(P, "lay", { T: [[0.15, -0.09], [0.35, -0.25], [0.56, -0.29]], A: [[0.31, -0.108], [0.66, -0.12], [0.88, -0.03]], B: [[0.4, 0.01], [0.68, 0.03], [0.87, 0.11]], C: [[0.31, 0.112], [0.6, 0.16], [0.74, 0.23]], grip: [0.72, 0.06], under: ["T"] });
const FA = { palm: FP, A: [[0.26, -0.135], [0.45, -0.145], [0.56, -0.125]], B: [[0.26, 0.01], [0.47, 0.01], [0.59, 0.015]], C: [[0.24, 0.135], [0.42, 0.145], [0.53, 0.15]], w: { T: [0.115, 0.092], A: [0.1, 0.092], B: [0.1, 0.094], C: [0.096, 0.086] } };
add(P, "grip", { ...FA, T: [[0.13, -0.15], [0.3, -0.225], [0.47, -0.19]], grip: [0.42, 0], top: ["T"], nick: [0.26, 0.24] });
add(P, "fist", { ...FA, T: [[0.12, -0.14], [0.28, -0.2], [0.44, -0.15]], grip: [0.5, 0], top: ["T"], nick: [0.26, 0.24] });
add(P, "ring", { ...FA, T: [[0.12, -0.14], [0.29, -0.23], [0.46, -0.22]], grip: [0.5, 0], top: ["T"], nick: [0.26, 0.24] });
add(P, "bar", { palm: [[-0.08, -0.13], [0.12, -0.24], [0.27, -0.29], [0.4, -0.24], [0.45, 0], [0.4, 0.19], [0.28, 0.24], [0.14, 0.2], [-0.08, 0.13]], T: [[0.14, -0.12], [0.36, -0.29], [0.6, -0.27]], A: [[0.36, -0.14], [0.55, -0.15], [0.66, -0.13]], B: [[0.36, 0.01], [0.57, 0.01], [0.69, 0.02]], C: [[0.33, 0.145], [0.51, 0.155], [0.62, 0.16]], grip: [0.5, 0], under: ["palm", "T"], nick: [0.3, 0.3], w: { A: [0.1, 0.094], B: [0.102, 0.096], C: [0.096, 0.088] } });
add(P, "spoon", { palm: FP, T: [[0.14, -0.1], [0.38, -0.17], [0.62, -0.14]], A: [[0.26, -0.13], [0.5, -0.17], [0.64, -0.06]], B: [[0.26, 0.02], [0.47, 0.03], [0.57, 0.07]], C: [[0.24, 0.14], [0.41, 0.155], [0.49, 0.18]], grip: [0.6, -0.12], top: ["T"], nick: [0.12, 0.2], w: { T: [0.112, 0.082], A: [0.1, 0.088] } });
P.flat = P.push;
const FN = ["T", "A", "B", "C"], lp = (a, b, u) => a.map((p, i) => l2(p, b[i], u));
function poseOf(who, n, to, u = 0) {
  const S = P, a = S[n]; if (!a) throw new Error(`gd-people-hand: ${who} has no pose "${n}" (have ${Object.keys(S).join(", ")})`);
  if (!to || u <= 0) return a; const b = S[to]; if (!b) throw new Error(`gd-people-hand: ${who} has no pose "${to}"`); if (u >= 1) return b;
  const o = u < 0.5 ? a : b, r = { under: o.under, top: o.top, nick: l2(a.nick, b.nick, u), palm: lp(a.palm, b.palm, u), grip: l2(a.grip, b.grip, u), w: {} };
  for (const f of FN) { r[f] = lp(a[f], b[f], u); r.w[f] = l2(a.w[f], b.w[f], u); }
  return r;
}
const place = (who, o) => { const S = SIZE[who] * (o.k ?? 200) * (o.size ?? 1), side = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a), X = o.x ?? 0, Y = o.y ?? 0; return { S, side, T: (p) => { const x = p[0] * S, y = p[1] * S * side; return [X + x * c - y * s, Y + x * s + y * c]; } }; };
const PEEL = { A: -20, B: 16, C: 34, T: -30 }, LI = { A: 0, B: 1, C: 2, T: 3 };      // a lobe that lifts off swings about its root, comes a little toward us (shorter), its tip curls back
function lifted(pts, f, v) {
  if (!v) return pts; const e = v * v * (3 - 2 * v), a = PEEL[f] * D * e, r = pts[0], rot = (p, x, s) => { const dx = (p[0] - r[0]) * s, dy = (p[1] - r[1]) * s; return [r[0] + dx * Math.cos(x) - dy * Math.sin(x), r[1] + dx * Math.sin(x) + dy * Math.cos(x)]; };
  return [r, rot(pts[1], a * 0.8, 1 - 0.1 * e), rot(pts[2], a * 1.5, 1 - 0.24 * e)];
}
export function hand(who, name, o = {}) {
  const Q = poseOf(who, name, o.to, clamp(o.u ?? 0)), { S, side, T } = place(who, o), k = o.k ?? 200, w = o.w ?? lineW(k), slim = w * 0.45, lt = o.light ?? 1, X = o.x ?? 0, Y = o.y ?? 0;
  const fr = clamp(o.frost ?? 0), sk = { f: mix(o.skin?.f ?? M.skin, "#e6f2fa", fr * 0.8), s: mix(o.skin?.s ?? mix(M.skinS, M.skin, 0.15), "#8fb4d6", fr * 0.8), l: mix(o.skin?.l ?? M.skinL, "#ffffff", fr) };
  const fdir = (o.fdir ?? o.ang ?? 0) * D, fa = Math.cos(fdir), fb = Math.sin(fdir), wr0 = WRIST[who] * k * (o.size ?? 1), stub = o.stub === false ? null : { len: 0.16 * k, hw: (d) => wr0 + d * 0.06, ...(o.stub ?? {}) };
  const lf = o.lift ?? [0, 0, 0, 0], C = {}, HW = {}, d0 = {};
  for (const f of FN) { C[f] = sample(lifted(Q[f], f, clamp(lf[LI[f]])).map(T), 3); const [a, b] = Q.w[f].map((v) => v * S); HW[f] = (s) => Math.max(1, lerp(a, b, Math.pow(s, 1.25)) - slim); d0[f] = rel(tube(C[f], HW[f])); }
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
      s += (o.rim ? "</g>" : "") + "</g>" + (L.includes("A") && L.includes("B") ? seam("A", "B", Q.nick[0]) : "") + (L.includes("B") && L.includes("C") ? seam("B", "C", Q.nick[1]) : "");
    }
    for (const f of top) { const cc = C[f].slice(1), iw = w * 0.9; s += `<path d="${rel(tube(cc, (v) => HW[f](v) - 1.5 + (iw + 1.5) * clamp((v - 0.04) * 3)))}" fill="${E.ink}"/><path d="${d0[f]}" fill="${sk.f}"/>`; }
    return s;
  };
  const base = (t) => ALL.filter((f) => un.includes(f) === t && !Q.top.includes(f));
  let under = layer(base(true), Q.top.filter((f) => un.includes(f))), over = layer(base(false), Q.top.filter((f) => !un.includes(f)));
  const sd = 0.05 * S * (1 + Math.max(...lf) * 0.8), shadow = `<path d="${ALL.map((f) => d0[f]).join("")}" fill="${mix(sk.s, E.ink, 0.35)}" opacity=".55" transform="translate(${f1(-sd * 0.5 * lt)} ${f1(sd)})"/>`;
  const m = C.A.length - 1, at = { wrist: [X, Y], palm: T([0.34, 0]), tip: C.B[m], thumb: C.T[m], grip: T(Q.grip), lobes: [C.A[m], C.B[m], C.C[m]] };
  if (o.owner !== null) logHand({ owner: o.owner ?? who, wrist: [X, Y], tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: o.big ?? true, cover: o.cover, arm: o.arm });
  return { svg: under + over, under, over, shadow, at };
}

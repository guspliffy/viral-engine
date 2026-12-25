// The coin game (Kokkuri-san): THE BLACK FINGER and the black hand (H1, 25 Dec 2026). Truth: DESIGN.md, keys p5 / p5b-fix. Long, black, wet, one joint too many, rounded blunt tip: no claw, no nail.
// ============================== USAGE ==============================
//   import { blackFinger, blackHand, foldPts } from "./ko-finger.mjs";      KL.resetIds(), KL.mood() first
//   blackFinger({ from: [x, y] (root, may lie off the frame), to: [x, y] (THE VERY END OF THE TIP: lands exactly there), w = 150 (full width at the root, px; the tip is .74 of it), bend = .12 (how far it bows out sideways, in lengths; + = to the
//        right hand of the way root -> tip; a finger that hangs DOWN bows to the LEFT with +, to the right with -), joints = 4, wet 0..1 = 1 (highlights and drops), t (s; drops crawl), rim 1 | -1 (screen side of the ice-blue edge, default 1 = right),
//        pts: [[x, y], ...] (instead of bend: root, every joint, tip; joints + 2 points), warm 0..1 = .5 (candle glints on the last two phalanges, on the side away from the rim), seed, ink (line px) })
//      -> { svg, at: { root, tip, pad (middle of the last pad), joints: [[x, y], ..], dir (deg of the last phalanx) } }
//   foldPts({ from, to, bend, joints | pts (the finished finger), u 0..1, side 1 | -1 })  -> pts: the finger UNFOLDS joint by joint: u 0 = curled up under its root, u 1 = exactly the finger from -> to. Root first, tip last. Give it to blackFinger({ from, to, pts }).
//   blackHand({ wrist: [x, y], tips: [[x, y] x 3-4], w = 70 (one finger's full width at the root), back: [x, y] (a point up the forearm: where the wrist runs to; default straight away from the tips), palm (length px, default 2.6 w), bend: number (each finger bows outwards) | [per finger],
//        thumb: i (that finger starts low on the palm's side, shorter), joints = 4, wet, t, rim, warm, seed, pts: [per finger pts | null], order: [indices back to front] })
//      -> { svg, at: { wrist, palm: [x, y], roots: [..], tips: [..], halfW (half width of the wrist: the arm must be that wide there) } }      The wrist end is open (no ink line across): draw the arm / fur OVER it.
//   Under w 90 the fine marks fall away by themselves. Weight: one big finger about 25 KB, a hand of four at w 40-70 about 45 KB.
//   Pure in (t, numbers). Colours KL.M claw clawL clawD, E.rim.
// PEN for ko-hands.mjs / legend-ko-coin.mjs / others: ribbon(P, H) form strokeIn lineAlong bandD
import * as KL from "../../legend-ko-look.mjs";
import { path, sample, f1 } from "../base/limbs.mjs";
const { M, E, clamp, lerp, mix, hash } = KL, D = Math.PI / 180;
export { path, sample, f1 };
export const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const add = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
export const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- the pen
// a tube along control points: H(s) = half width; at(s, q) = the point s along (0..1), q across (-1 = screen-left of the way, 1 = right of it, seen along the way: q 1 = the side the way's right hand shows on the screen)
export function ribbon(P, H, { st = 6, N = 40 } = {}) {
  const S = P.length > 2 ? sample(P, st) : Array.from({ length: 9 }, (_, i) => l2(P[0], P[1], i / 8)), A = [0];
  for (let i = 1; i < S.length; i++) A.push(A[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
  const len = A[A.length - 1] || 1, C = []; let j = 0;
  for (let i = 0; i <= N; i++) { const d = i / N * len; while (j < A.length - 2 && A[j + 1] < d) j++; C.push(l2(S[j], S[j + 1], clamp((d - A[j]) / (A[j + 1] - A[j] || 1)))); }
  const T = C.map((_, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const mid = (s) => { const v = clamp(s) * N, i = Math.min(N - 1, Math.floor(v)); return [l2(C[i], C[i + 1], v - i), l2(T[i], T[i + 1], v - i)]; };
  const at = (s, q = 0) => { const [p, t] = mid(s), h = H(clamp(s)) * q, o = s > 1 ? (s - 1) * len : s < 0 ? s * len : 0; return [p[0] - t[1] * h + t[0] * o, p[1] + t[0] * h + t[1] * o]; };
  const ang = (s) => { const t = mid(s)[1]; return Math.atan2(t[1], t[0]); };
  const outline = (n = 26, { cap = true, s0 = 0, s1 = 1 } = {}) => {
    const L = [], R = []; for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n); L.push(at(s, -1)); R.push(at(s, 1)); }
    const e = at(s1, 0), a = ang(s1), h = H(s1); return [...L, ...(cap ? [-1.05, -0.52, 0, 0.52, 1.05].map((v) => add(e, a + v, h)) : []), ...R.reverse()];
  };
  return { at, ang, len, H, C, outline };
}
export const rel = (P, closed = true) => path(P, closed);
// a painted form: swelling ink round it, shadow tone, the same shape moved = the lit tone, marks inside its outline. open: its own ink line (path d) when an end must stay open
export function form(d, lit, shade, w, { mv = [-6, -6], inside = "", open = null, col = null } = {}) {
  const id = KL.uid("f"), c = col ?? E.ink;
  return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + (open !== null ? (open ? `<path d="${open}" fill="none" stroke="${c}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${open}" transform="translate(${f1(w * -0.14)} ${f1(w * 0.32)})" fill="none" stroke="${c}" stroke-width="${f1(w * 1.8)}" stroke-linejoin="round" stroke-linecap="round"/>` : "") : `<g fill="${c}" stroke="${c}" stroke-width="${f1(w * 1.8)}" stroke-linejoin="round"><use href="#${id}"/><use href="#${id}" x="${f1(w * -0.14)}" y="${f1(w * 0.32)}"/></g>`) +
    `<use href="#${id}" fill="${shade}"/><g clip-path="url(#${id}c)">${lit ? `<use href="#${id}" x="${f1(mv[0])}" y="${f1(mv[1])}" fill="${lit}"/>` : ""}${inside}</g>`;
}
// a hand-made stroke through points: thin - thick - thin; a / b = how long it takes to swell at either end (0 = blunt)
export function strokeIn(P, w, { col = E.ink, a = 0.35, b = 0.5, op = 1 } = {}) {
  const C = P.length > 3 ? P : P.length > 2 ? sample(P, 2) : [P[0], l2(P[0], P[1], 0.5), P[1]], n = C.length - 1, L = [], R = [];
  for (let i = 0; i <= n; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = i / n, h = w / 2 * Math.max(0.08, Math.min(1, a ? s / a : 1, b ? (1 - s) / b : 1)), x = -(q[1] - p[1]) / l * h, y = (q[0] - p[0]) / l * h; L.push([C[i][0] + x, C[i][1] + y]); R.push([C[i][0] - x, C[i][1] - y]); }
  return `<path d="${path([...L, ...R.reverse()])}" fill="${col}"${op < 1 ? ` opacity="${f1(op * 10) / 10}"` : ""}/>`;
}
export const lineAlong = (R, s0, s1, q, w, o = {}) => { const n = Math.max(3, Math.round((s1 - s0) * 10)); return strokeIn(Array.from({ length: n + 1 }, (_, i) => R.at(lerp(s0, s1, i / n), typeof q === "function" ? q(i / n) : q)), w, o); };
// a band along the tube between q0(u) and q1(u)
export const bandD = (R, s0, s1, q0, q1, n = 14) => { const a = [], b = []; for (let i = 0; i <= n; i++) { const u = i / n, s = lerp(s0, s1, u); a.push(R.at(s, q0(u, s))); b.push(R.at(s, q1(u, s))); } return path([...a, ...b.reverse()]); };

// ---------- one finger
const JOINT = (n) => { const L = Array.from({ length: n + 1 }, (_, i) => 1 - 0.115 * i * (4 / n)), sum = L.reduce((a, b) => a + b); let s = 0; return L.slice(0, -1).map((l) => (s += l / sum)); };      // where the joints sit: each phalanx a little shorter
function bones({ from, to, bend = 0.12, joints = 4 }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], J = JOINT(joints);
  return [from, ...J.map((s, i) => { const b = bend * (Math.sin(Math.PI * Math.pow(s, 0.9)) + (i % 2 ? -0.16 : 0.16)); return [from[0] + dx * s - dy * b, from[1] + dy * s + dx * b]; }), to];
}
export function foldPts({ from, to, bend = 0.12, joints = 4, u = 1, side = 1, pts }) {
  const P = pts ?? bones({ from, to, bend, joints }); if (u >= 1) return P;
  const n = P.length - 1, out = [P[0]]; let curl = 0;
  for (let i = 0; i < n; i++) { const a = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]), l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), v = ss(i / n * 0.55, i / n * 0.55 + 0.45, u); curl += (i ? 0.92 : 0.35) * (1 - v); out.push(add(out[i], a + curl * side, l)); }
  return out;
}
export function blackFinger(o) {
  const { from, to, w = 150, joints = 4, wet = 1, t = 0, warm = 0.5, seed = 3 } = o, B = o.pts ?? bones({ from, to, bend: o.bend, joints }), nB = B.length - 1, h0 = w / 2, big = w >= 90, rimS = o.rim ?? 1;
  const tipA = Math.atan2(B[nB][1] - B[nB - 1][1], B[nB][0] - B[nB - 1][0]), ht = h0 * 0.74, end = add(B[nB], tipA, -ht * 0.97), Q = [...B.slice(0, nB), end];
  const P = []; Q.forEach((p, i) => { if (i && i < nB) { const r = 0.2; P.push(l2(p, Q[i - 1], r), p, l2(p, Q[i + 1], r)); } else P.push(p); });      // straight bones, tight joints
  const cum = [0]; for (let i = 1; i < Q.length; i++) cum.push(cum[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  const len = cum[nB] || 1, J = cum.slice(1, nB).map((v) => v / len), wj = h0 * 0.62 / len;      // wj = half length of a joint's swelling in s
  const H = (s) => { let v = lerp(h0 * 0.93, ht * 0.9, Math.pow(s, 0.85)); let b = -0.09; for (const j of J) { const d = (s - j) / (wj * 1.25); b += 0.25 * Math.exp(-d * d * 1.6); } const e = (s - 1) / (wj * 1.7); b += 0.17 * Math.exp(-e * e); return v * (1 + b) * (1 + 0.016 * Math.sin(s * 47 + seed)); };
  const R = ribbon(P, H, { st: 4, N: big ? 64 : 34 }), d = path(R.outline(big ? 30 : 20)), lw = o.ink ?? Math.max(3.2, w * 0.045);
  const m = R.ang(0.6), sg = (-Math.sin(m) >= 0 ? 1 : -1) * rimS;      // q sign of the rim side (its normal points to the wanted screen side)
  const wob = (k) => (u, s) => 0.05 * Math.sin(s * 31 + seed * k) + 0.04 * Math.sin(s * 73 + k);
  const dents = (u, s) => { let v = 0; for (const j of J) { const q = (s - j) / wj; v += Math.exp(-q * q * 2.2); } return Math.min(1, v); };
  const deep = E.hole, skin = M.claw, skinL = mix(M.claw, M.clawL, 0.38), blue = E.rim;
  const e1 = R.at(1, 0), hT = H(1), cap = (k, a0, a1, n = 6) => Array.from({ length: n }, (_, i) => add(e1, tipA + lerp(a0, a1, i / (n - 1)), hT * k));
  let s = `<path d="${path([R.at(1 - wj * 1.6, -sg * 0.3), R.at(1 - wj * 0.4, -sg * 0.42), add(e1, tipA - sg * 0.7, hT * 0.6), add(e1, tipA, hT * 0.66), add(e1, tipA + sg * 0.8, hT * 0.74), R.at(1 - wj * 0.3, sg * 0.74), R.at(1 - wj * 1.6, sg * 0.7)])}" fill="${skin}"/><path d="${bandD(R, 0, 1.02, (u, q) => sg * (-0.34 + wob(1)(u, q)), (u, q) => sg * (0.72 - 0.1 * dents(u, q)), big ? 20 : 12)}" fill="${skin}"/>`;      // the round front of the bone
  // light that runs along the edge away from the rim (the candle side): thin, broken at the joints
  const seg = [0, ...J, 1];
  for (let i = 0; i < seg.length - 1; i++) {
    const a = seg[i] + (i ? wj * 0.75 : 0), b = seg[i + 1] - (i < seg.length - 2 ? wj * 0.8 : -0.005), l = b - a; if (l <= 0) continue; const last = i >= seg.length - 3;
    s += `<path d="${bandD(R, a, b, () => -sg * 1.2, (u, q) => -sg * (0.88 - 0.12 * Math.sin(Math.PI * u) + wob(4)(u, q) * 0.5), 4)}" fill="${last && warm ? mix(M.clawL, E.rimWarm, warm * 0.75) : mix(M.claw, M.clawL, 0.62)}"/>`;
    if (big) s += lineAlong(R, a + l * 0.05, b - l * 0.1, (u) => -sg * (0.5 - 0.08 * Math.sin(u * 5 + i)), w * 0.028, { col: skinL }) + lineAlong(R, a + l * 0.3, b, (u) => sg * (0.36 + 0.06 * Math.sin(u * 4 + i * 2)), w * 0.03, { col: deep }) + lineAlong(R, a, b - l * 0.35, (u) => -sg * (0.2 + 0.05 * Math.sin(u * 6 + i)), w * 0.02, { col: deep });
    // hard wet lights: one long stroke, a dot under it
    if (wet > 0) { const q = -sg * (0.24 + 0.1 * hash(seed + i)), e = a + l * (0.5 + 0.18 * hash(seed + i * 3)); s += lineAlong(R, a + l * 0.12, e, q, w * 0.12 * wet, { col: mix(M.clawL, blue, 0.3), a: 0.5, b: 0.6 }) + lineAlong(R, a + l * 0.18, lerp(a, e, 0.72), q * 1.06, w * 0.05 * wet, { col: E.lightL, a: 0.5, b: 0.5 }); if (big) s += lineAlong(R, e + l * 0.07, e + l * 0.13, q, w * 0.04 * wet, { col: E.light, a: 0.4, b: 0.4 }); }
  }
  // the swollen joints: a dark fold above, two rings round the knob, a light on its crown
  J.forEach((j, i) => {
    const arc = (ds, k, q0, q1) => Array.from({ length: 5 }, (_, n) => { const u = n / 4, q = lerp(q0, q1, u); return R.at(j + ds * wj + k * wj * (1 - q * q), q); });
    s += `<path d="${path([...arc(-0.78, -0.35, -0.96, 0.96), ...arc(-0.5, -0.2, -0.96, 0.96).reverse()])}" fill="${deep}"/>`;
    s += strokeIn(arc(0.72, 0.38, -0.94, 0.9), w * 0.045, { col: deep, a: 0.2, b: 0.3 });
    if (big) s += strokeIn(arc(-0.2, -0.16, -0.7, 0.62), w * 0.026, { col: deep }) + strokeIn(arc(0.22, 0.14, -0.62, 0.72), w * 0.026, { col: deep }) + strokeIn(arc(-0.36, -0.18, -0.62, 0.3), w * 0.022, { col: skinL }) + strokeIn(arc(0.42, 0.2, -0.5, 0.4), w * 0.02, { col: skinL });
    if (wet > 0) s += strokeIn(arc(0.02, 0, -sg * 0.5, -sg * 0.05), w * 0.06 * wet, { col: mix(M.clawL, E.light, 0.65), a: 0.5, b: 0.5 });
  });
  // ice-blue rim: a hard band, broad on the knobs, thin in the waists
  s += `<path d="${bandD(R, 0, 1.03, () => sg * 1.3, (u, q) => sg * (0.86 - 0.12 * dents(u, q) + wob(2)(u, q) * 0.7), big ? 26 : 16)}" fill="${mix(M.clawL, blue, 0.55)}"/><path d="${bandD(R, 0, 1.03, () => sg * 1.3, (u, q) => sg * (0.945 - 0.05 * dents(u, q) + wob(3)(u, q) * 0.4), big ? 26 : 16)}" fill="${blue}"/>`;
  s += `<path d="${path([...cap(1.3, sg * 1.7, sg * 0.05), ...cap(0.93, sg * 0.35, sg * 1.62, 5)])}" fill="${blue}"/>`;
  // the pad of the tip: one soft light, no nail
  const pad = R.at(1 - wj * 0.2, 0); s += strokeIn([R.at(1 - wj * 1.1, -sg * 0.42), R.at(1 - wj * 0.35, -sg * 0.5), R.at(1 + wj * 0.25, -sg * 0.3)], w * 0.07, { col: mix(M.clawL, warm ? E.rimWarm : E.light, 0.4) });
  let out = form(d, null, M.clawD, lw, { inside: s, open: path(R.outline(big ? 30 : 20), false) });
  if (wet > 0.1) for (let i = 0; i < (big ? 4 : 1); i++) {      // drops crawl down the edge, hang under a joint, grow, let go
    const T = 2.3 + hash(seed + i * 7) * 1.3, v = (t / T + hash(seed + i * 5)) % 1, j = J[i % J.length], sd = i % 2 ? sg : -sg, sS = j + wj * (0.1 + 1.6 * ss(0, 0.7, v)), g = ss(0, 0.45, v) * (1 - ss(0.86, 1, v)) * wet, p = R.at(sS, sd * (0.96 - 0.2 * hash(i))), r = w * 0.055 * g, fall = v > 0.7 ? (v - 0.7) ** 2 * w * 14 : 0; if (r < 0.6) continue;
    out += `<path d="M${f1(p[0])} ${f1(p[1] + fall - r * 3.4)}c${f1(r * 0.3)} ${f1(r * 1.7)} ${f1(r)} ${f1(r * 2.4)} ${f1(r)} ${f1(r * 3.4)}a${f1(r)} ${f1(r)} 0 0 1 ${f1(-2 * r)} 0c0 ${f1(-r)} ${f1(r * 0.7)} ${f1(-r * 1.7)} ${f1(r)} ${f1(-r * 3.4)}z" fill="${mix(M.clawL, E.spit, 0.45)}" stroke="${E.ink}" stroke-width="${f1(Math.max(1.4, r * 0.35))}"/><circle cx="${f1(p[0] - r * 0.3)}" cy="${f1(p[1] + fall)}" r="${f1(r * 0.34)}" fill="${E.lightL}"/>`;
  }
  return { svg: `<g>${out}</g>`, at: { root: B[0], tip: B[nB], pad, joints: B.slice(1, nB), dir: tipA / D } };
}

// ---------- the hand: a long narrow paddle of bone, four fingers fan out of it
export function blackHand(o) {
  const { wrist, tips, w = 70, t = 0, wet = 1, seed = 11, joints = 4 } = o, N = tips.length, c = tips.reduce((a, p) => [a[0] + p[0] / N, a[1] + p[1] / N], [0, 0]), back = o.back ?? [wrist[0] * 2 - c[0], wrist[1] * 2 - c[1]];
  const a = Math.atan2(c[1] - wrist[1], c[0] - wrist[0]), pl = o.palm ?? w * 2.6, k = add(wrist, a, pl), ba = Math.atan2(back[1] - wrist[1], back[0] - wrist[0]), nx = -Math.sin(a), ny = Math.cos(a), span = w * 0.92 * (N - 1) / 2;
  const cross = tips.map((p, i) => [(p[0] - wrist[0]) * nx + (p[1] - wrist[1]) * ny, i]).filter(([, i]) => i !== o.thumb).sort((p, q) => p[0] - q[0]).map((p) => p[1]), roots = [];
  cross.forEach((i, r) => { const q = cross.length > 1 ? lerp(-span, span, r / (cross.length - 1)) : 0, dn = -Math.abs(q) * 0.22; roots[i] = [k[0] + nx * q + Math.cos(a) * dn, k[1] + ny * q + Math.sin(a) * dn]; });
  if (o.thumb !== undefined) { const p = tips[o.thumb], sd = Math.sign((p[0] - wrist[0]) * nx + (p[1] - wrist[1]) * ny) || 1; roots[o.thumb] = [wrist[0] + Math.cos(a) * pl * 0.42 + nx * sd * w * 0.62, wrist[1] + Math.sin(a) * pl * 0.42 + ny * sd * w * 0.62]; }
  const hw = w * 0.62, pt = (l, q) => [wrist[0] + Math.cos(a) * l + nx * q, wrist[1] + Math.sin(a) * l + ny * q], bk = (l, q) => [wrist[0] + Math.cos(ba) * l - -Math.sin(ba) * q, wrist[1] + Math.sin(ba) * l - Math.cos(ba) * q];
  const R = [bk(w * 0.9, hw * 0.94), pt(0, hw), pt(pl * 0.35, hw * 1.12), pt(pl * 0.72, span + w * 0.36), pt(pl * 1.02, span + w * 0.3)], L = [bk(w * 0.9, -hw * 0.94), pt(0, -hw), pt(pl * 0.35, -hw * 1.08), pt(pl * 0.72, -span - w * 0.36), pt(pl * 1.02, -span - w * 0.3)];
  const rimS = o.rim ?? 1, sg = nx * rimS >= 0 ? 1 : -1, side = sg > 0 ? R : L, other = sg > 0 ? L : R, lw = Math.max(3, w * 0.05);
  let ins = `<path d="${path([...other.map((p) => l2(p, k, 0.1)), pt(pl * 0.9, sg * span * 0.3), pt(pl * 0.4, sg * hw * 0.35), pt(0, sg * hw * 0.2)])}" fill="${M.claw}"/>`;
  roots.forEach((r, i) => { if (i === o.thumb) return; const e = pt(pl * 0.24, ((r[0] - wrist[0]) * nx + (r[1] - wrist[1]) * ny) * 0.42); ins += strokeIn([l2(r, e, 0.02), l2(r, e, 0.5), e], w * 0.16, { col: mix(M.claw, M.clawL, 0.4), a: 0.3, b: 0.8 }) + strokeIn([l2(r, e, 0.06), l2(r, e, 0.4), l2(r, e, 0.7)].map((p) => [p[0] - w * 0.03, p[1]]), w * 0.05 * wet, { col: mix(M.clawL, E.light, 0.6), a: 0.4, b: 0.7 }) + strokeIn([l2(r, e, 0), l2(r, e, 0.55), e].map((p) => [p[0] + nx * w * 0.19 * sg, p[1] + ny * w * 0.19 * sg]), w * 0.07, { col: E.hole, a: 0.2, b: 0.8 }); });      // sinews
  ins += strokeIn(side, w * 0.3, { col: mix(M.clawL, E.rim, 0.55), a: 0.1, b: 0.2 }) + strokeIn(side, w * 0.15, { col: E.rim, a: 0.1, b: 0.2 }) + strokeIn(other, w * 0.12, { col: mix(M.claw, M.clawL, 0.6), a: 0.1, b: 0.3 });
  const scal = []; cross.forEach((i, r) => { const q = (roots[i][0] - wrist[0]) * nx + (roots[i][1] - wrist[1]) * ny; scal.push(pt(pl * 1.16 - Math.abs(q) * 0.22, q - w * 0.2), pt(pl * 1.16 - Math.abs(q) * 0.22, q + w * 0.2)); if (r < cross.length - 1) scal.push(pt(pl * 0.98 - Math.abs(q) * 0.1, q + w * 0.46)); });      // knuckles: the edge of the palm steps down over every finger
  const palm = form(path([...L, ...scal, ...R.slice().reverse()]), null, M.clawD, lw, { inside: ins, open: path(L, false) + path(R, false) });
  const F = (i) => { const u = i === o.thumb ? 0.92 : 1, b = Array.isArray(o.bend) ? o.bend[i] : (o.bend ?? 0.1) * clamp(-((tips[i][0] - wrist[0]) * nx + (tips[i][1] - wrist[1]) * ny - ((roots[i][0] - wrist[0]) * nx + (roots[i][1] - wrist[1]) * ny) * 0.6) / (w * 1.1), -1, 1); return blackFinger({ from: roots[i], to: tips[i], w: w * u, bend: b, joints: i === o.thumb ? Math.max(2, joints - 1) : joints, wet, t: t + i * 0.37, warm: o.warm ?? 0.3, rim: rimS, seed: seed + i * 13, pts: o.pts?.[i] ?? undefined }).svg; };
  const ord = o.order ?? tips.map((_, i) => i); return { svg: ord.map(F).join("") + palm, at: { wrist, palm: pt(pl * 0.55, 0), roots, tips, halfW: hw } };
}

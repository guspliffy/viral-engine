// Was it like this?: THE TURNING HEAD the five people share (P, 24 Dec 2026). Use the heads through np-heads.mjs (USAGE there); this file is the pen and the engine.
//   makeHead(D) -> head(o)     D = { who, skin: ["skin", "skinL", "skinS"] (NB.M names), warp(p, i, yaw) face shape, line(a deg) hairline height, cap: art of the hair, B0, EXPR, eye: {...}, brow, nose, mouth, extra: { feat(c), skin(c), under(c), over(c), back(c) } }
//   c = everything a design needs to draw: { k, lw, F(u, v, dz) a point ON THE FACE (u own right - left +, hh) -> px, S(a, v, out) a point ON THE SKULL (azimuth, height) -> [px, py, facing 0..1], T(u, v, z) flat, yaw (0..180), sg (+1 looks right), e expression numbers, o, lag [dx, dy] px of loose hair, faceD path }
import * as NB from "../../legend-np-look.mjs";
import { logHead } from "../../limbs.mjs";
import { path } from "./kun-hands.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = NB, D = Math.PI / 180, TAU = Math.PI * 2;
const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const LW = (k) => Math.max(k < 140 ? 2.4 : 3.4, Math.min(12, 0.0175 * k));
// ---------- the pen (px); [x, y, 1] = a cut corner
export const fillP = (d, c, op = 1) => (d ? `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>` : "");
export const lineP = (d, w, c = E.ink, op = 1) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>` : "");
export const inkP = (d, w, c = E.ink) => { const i = uid("i"), o = R1(w * 0.22); return `<g fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"><path id="${i}" d="${d}"/><use href="#${i}" x="${o}" y="${o}"/></g>`; };
export const shapeP = (P, c, w, o = {}) => { const d = typeof P === "string" ? P : path(P), q = R1(w * 0.22), ik = o.ink ?? E.ink; return lineP(d, w, ik) + (o.swell === false || w < 3 ? "" : `<g transform="translate(${q} ${q})">${lineP(d, w * 0.9, ik)}</g>`) + fillP(d, c) + clipped(d, o.in) + lineP(d, w * 0.62, ik); };
export function brush(P, ws, col = E.ink, op = 1) {
  const N = P.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(0.5, ws[i]) / 2, e = i === 0 || i === N - 1 ? 1 : 0; A.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w, e]); B.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w, e]); }
  return fillP(path(A.concat(B.reverse())), col, op);
}
export const stroke = (P, w, col = E.ink, op = 1) => (P.length < 2 ? "" : brush(P, P.map((_, i) => w * (0.18 + 0.82 * Math.sin(Math.PI * clamp((i + 0.55) / P.length)))), col, op));      // thin - thick - thin
export const taper = (P, w, col = E.ink, op = 1) => (P.length < 2 ? "" : brush(P, P.map((_, i) => w * (1 - 0.92 * i / (P.length - 1))), col, op));      // thick -> thin
export const clipped = (d, inside) => { if (!inside) return ""; const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`; };
export const curve = (f, n = 8) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
export const blob = (cx, cy, rx, ry, seed, amp = 0.06, N = 10) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
// uneven seeded blinks, 7 f each
export function blinkAt(t, seed = 1) { const S = 3.1, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const u = (t - (j + 0.1 + 0.75 * hash(seed * 3.1 + j * 7.7)) * S) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } return v; }

// ---------- the outline of the face at seven turns (hh, crown -.5, chin .5, facing screen right), typed off key-i1-v2
const YAWS = [0, 35, 62, 88, 120, 150, 180];
// 0 top  1 2 forehead far  3 brow  4 socket  5 cheek -> nose tip  6 under the nose  7 upper lip  8 mouth  9 lower lip  10 dip  11 chin front  12 chin  13 14 jaw  15 16 before the ear  17 18 temple near
const FACE = [
  [[0, -0.44], [0.2, -0.39], [0.3, -0.24], [0.327, -0.1], [0.322, 0.02], [0.324, 0.11], [0.315, 0.19], [0.3, 0.26], [0.279, 0.32], [0.248, 0.375], [0.2, 0.428], [0.12, 0.48], [0, 0.5], [-0.12, 0.48], [-0.248, 0.375], [-0.315, 0.19], [-0.322, 0.02], [-0.3, -0.24], [-0.2, -0.39]],
  [[0.1, -0.44], [0.25, -0.37], [0.318, -0.25], [0.334, -0.1], [0.308, 0.025], [0.313, 0.105], [0.294, 0.18], [0.262, 0.25], [0.238, 0.315], [0.216, 0.37], [0.186, 0.425], [0.135, 0.482], [0.03, 0.505], [-0.095, 0.482], [-0.24, 0.385], [-0.31, 0.21], [-0.31, 0.03], [-0.26, -0.22], [-0.08, -0.39]],
  [[0.16, -0.44], [0.28, -0.36], [0.335, -0.24], [0.352, -0.1], [0.322, 0.012], [0.4, 0.165], [0.347, 0.21], [0.351, 0.27], [0.33, 0.325], [0.332, 0.372], [0.303, 0.42], [0.272, 0.476], [0.165, 0.505], [0.035, 0.475], [-0.105, 0.395], [-0.19, 0.24], [-0.19, 0.05], [-0.14, -0.2], [0.02, -0.38]],
  [[0.18, -0.44], [0.3, -0.35], [0.36, -0.24], [0.378, -0.11], [0.345, 0.005], [0.452, 0.172], [0.378, 0.216], [0.392, 0.275], [0.364, 0.325], [0.379, 0.372], [0.343, 0.417], [0.345, 0.475], [0.235, 0.507], [0.115, 0.475], [0, 0.4], [-0.065, 0.24], [-0.07, 0.05], [-0.035, -0.2], [0.06, -0.38]],
  [[0.18, -0.42], [0.28, -0.34], [0.335, -0.22], [0.35, -0.1], [0.345, 0.01], [0.362, 0.1], [0.366, 0.17], [0.358, 0.24], [0.342, 0.295], [0.32, 0.35], [0.29, 0.405], [0.245, 0.455], [0.175, 0.48], [0.115, 0.46], [0.065, 0.385], [0.025, 0.26], [0.02, 0.08], [0.04, -0.2], [0.1, -0.36]],
  [[0.15, -0.37], [0.22, -0.32], [0.28, -0.2], [0.315, -0.1], [0.325, 0], [0.33, 0.08], [0.327, 0.15], [0.317, 0.22], [0.298, 0.28], [0.27, 0.33], [0.24, 0.375], [0.2, 0.41], [0.15, 0.43], [0.11, 0.41], [0.08, 0.35], [0.07, 0.25], [0.07, 0.08], [0.08, -0.15], [0.11, -0.3]],
  [[0, -0.3], [0.1, -0.27], [0.2, -0.2], [0.26, -0.1], [0.28, 0], [0.28, 0.08], [0.272, 0.15], [0.255, 0.22], [0.23, 0.28], [0.195, 0.32], [0.145, 0.35], [0.08, 0.37], [0, 0.375], [-0.08, 0.37], [-0.195, 0.32], [-0.272, 0.15], [-0.28, 0], [-0.2, -0.2], [-0.1, -0.27]]];
const SKULL = { cy: -0.06, cz: -0.07, rx: 0.358, ry: 0.44, rz: 0.45 };
const keyed = (yaw) => { let i = 0; while (i < YAWS.length - 2 && yaw > YAWS[i + 1]) i++; const u = clamp((yaw - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); return FACE[i].map((p, j) => [lerp(p[0], FACE[i + 1][j][0], u), lerp(p[1], FACE[i + 1][j][1], u)]); };
// blend of two expressions, numbers only
const exprOf = (Dn, ex) => { const one = (q) => { const Z = { er: 1, pu: 1, mw: 1, ...Dn.B0 }; if (q === undefined) return Z; if (typeof q === "string") { const e = Dn.EXPR[q]; if (!e) throw new Error(`${Dn.who}: no expression "${q}" (have ${Object.keys(Dn.EXPR).join(", ")})`); return { ...Z, ...e }; } if (q.from !== undefined || q.to !== undefined) { const a = one(q.from ?? q.to), b = one(q.to ?? q.from), u = clamp(q.u ?? 1), r = {}; for (const key in { ...a, ...b }) r[key] = lerp(a[key] ?? 0, b[key] ?? 0, u); return r; } const { name, ...rest } = q; return { ...one(name), ...rest }; }; return one(ex); };

export function makeHead(Dn) {
  return function head(o) {
    const k = o.k, x = o.x, y = o.y, t = o.t ?? 0, seed = o.seed ?? 1; let yw = (((o.yaw ?? 0) + 180) % 360 + 360) % 360 - 180; const sg = yw < 0 ? -1 : 1, yaw = Math.abs(yw), cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), p = clamp(o.pitch ?? 0, -45, 60) * D, cp = Math.cos(p), sp = Math.sin(p), r = (o.roll ?? 0) * D, cr = Math.cos(r), sr = Math.sin(r), lw = LW(k) * (Dn.lw ?? 1);
    const at0 = (u, v) => { const X = u * sg, Y = v; return [x + (X * cr - Y * sr) * k, y + (X * sr + Y * cr) * k]; }, T = (u, v, z = 0, c) => { const q = at0(u, v * cp + z * sp); if (c) q.push(1); return q; };
    const dep = lerp(0.17, 0.33, sm(28, 88, yaw)), zf = (u) => Math.sqrt(Math.max(0.02, 1 - (u / 0.37) ** 2));
    const F = (u, v, dz = 0, kd = 1) => { const z = dep * zf(u) * kd * (1 - 0.0) + dz; return T(u * cy + z * sy, v, 0.33 * zf(u) * cy); };      // on the face: u + = the far side when the head is turned
    const K = Dn.skull ?? SKULL, vz = [-sy, 0, cy], S = (a, v, out = 0) => { const h = clamp((v - K.cy) / K.ry, -0.999, 0.999), q = Math.sqrt(1 - h * h), sa = Math.sin(a * D), ca = Math.cos(a * D), P = [K.rx * q * sa * (1 + out), K.cy + K.ry * h * (1 + out), K.cz + K.rz * q * ca * (1 + out)], n = [P[0] / K.rx ** 2, 0, (P[2] - K.cz) / K.rz ** 2], l = Math.hypot(n[0], h / K.ry, n[2]) || 1, w = (n[0] * vz[0] + n[2] * vz[2]) / l, pz = P[2] * cy - P[0] * sy; const s = T(P[0] * cy + P[2] * sy, P[1], pz); s.f = w - h * sp * 0.4; return s; };      // on the skull: .f > 0 = we see it
    const e = exprOf(Dn, o.expr), past = o.past, lag = [0, 0]; if (past) { const q = past(t - 0.2); if (q) { lag[0] = clamp((q.x ?? x) - x, -0.5 * k, 0.5 * k); lag[1] = clamp((q.y ?? y) - y, -0.3 * k, 0.3 * k); } } lag[0] += (o.wind ?? 0) * 0.12 * k + Math.sin(t * 1.5 + seed) * 0.012 * k;
    // face outline: none = the nose and lips of the profile are smoothed away, noMouth = only the lips
    let P = keyed(yaw).map((q, i) => Dn.warp ? Dn.warp(q, i, yaw) : q); const noseless = o.face === "none" ? 1 : typeof o.smooth === "number" ? o.smooth : Dn.flat ? 0.55 : 0, lipless = o.face === "noMouth" ? 1 : noseless, pr = sm(35, 62, yaw) * (1 - sm(100, 125, yaw)), open = clamp(jaw(e, o.talk) * 0.9) * (o.face === "none" || o.face === "noMouth" ? 0 : 1);
    { const L = (a, b, u) => [lerp(P[a][0], P[b][0], u), lerp(P[a][1], P[b][1], u)], mixTo = (i, q, u) => { P[i] = [lerp(P[i][0], q[0], u), lerp(P[i][1], q[1], u)]; }; if (noseless * pr > 0) { const n5 = L(3, 11, 0.42), n6 = L(3, 11, 0.53); n5[0] += 0.016; n6[0] += 0.02; mixTo(4, [L(3, 11, 0.2)[0] + 0.008, P[4][1]], noseless * pr); mixTo(5, n5, noseless * pr); mixTo(6, n6, noseless * pr); }
      if (lipless * pr > 0) for (const [i, u, b] of [[7, 0.25, 0.012], [8, 0.45, 0.016], [9, 0.64, 0.014], [10, 0.82, 0.008]]) { const q = L(6, 11, u); q[0] += b; mixTo(i, q, lipless * pr); } }
    if (open > 0) { P = P.map((q, i) => (i >= 9 && i <= 14 ? [q[0] - (i <= 11 ? 0.02 * open * pr : 0), q[1] + 0.05 * open * (i === 9 ? 0.75 : i === 14 ? 0.5 : 1)] : q)); if (pr > 0) P[8] = [P[8][0] - 0.05 * open * pr, P[8][1] + 0.012 * open]; }
    const faceP = P.map(([u, v], i) => T(u, v, i >= 9 && i <= 13 ? 0.12 * cy : 0)), faceD = path(faceP), c = { k, lw, F, S, T, yaw, cy, sy, sg, e, o, t, seed, lag, faceP, faceD, P, pr, open, K, small: k < 130, tiny: k < 100, sp, cp };
    const sk = Dn.skin.map((n) => M[n]), skin = sk[0], skinL = sk[1], skinS = sk[2]; c.sk = sk;
    // ---------- the skin: a finished smooth face
    const shift = (dx, dy) => `transform="translate(${R1(dx * k * sg)} ${R1(dy * k)})"`; let ear = ""; const eN = earAt(c, -1), eF = earAt(c, 1);
    const inner = `<path d="${faceD}" fill="${mix(skin, skinL, 0.25)}" ${shift(0.055, -0.035)}/>` + (k > 130 && !Dn.noGlow ? `<path d="${faceD}" fill="${mix(skin, skinL, 0.75)}" ${shift(0.055 + 0.17 * cy, -0.12)} opacity=".55"/>` : "") + (Dn.extra?.skin?.(c) ?? "") + (o.under ? underLight(c, sk) : "");
    let front = shapeP(faceP, mix(skin, skinS, 0.62), lw, { in: inner }); void ear;
    const earFar = yaw < 14 ? eF : "", nearOver = yaw >= 5 && yaw < 178; const cap = Dn.cap(c), loose = k > 110;
    const lower = (cap.under ?? "") + earFar + (nearOver ? "" : eN) + front; let upper = cap.front + (nearOver ? eN : "") + (cap.over ?? "");
    const rim = o.rim ? rimLine(c, cap.arc) : ""; void loose; upper += rim; front = lower + upper;
    // ---------- the features, one group of their own
    const seen = yaw < 108 && o.face !== "none", feat = seen ? `<g>${features(c, Dn)}</g>` : "";
    const mz = 0.72 + 0.38 * sm(40, 88, yaw), ey = [F(-Dn.eye.x, Dn.eye.y), F(Dn.eye.x, Dn.eye.y)], br = [F(-Dn.eye.x, Dn.eye.y - 0.13), F(Dn.eye.x, Dn.eye.y - 0.13)], [l, rr] = sg > 0 ? [0, 1] : [1, 0];
    const at = { crown: T(K.cz * sy, -0.5), chin: T(P[12][0], P[12][1]), mouth: F(0, Dn.mouth.y, 0, mz), eyeL: ey[l], eyeR: ey[rr], browL: br[l], browR: br[rr], ear: S(-95, 0.02).slice(0, 2), neckTop: T(-0.1 * sy, 0.42), nose: F(0, 0.17, 0.05), nape: S(180, 0.25).slice(0, 2), face: faceP };
    if (!o.quiet) { const nt = T(-0.1 * sy, 0.42), nb = o.neckBase ?? T(-0.14 * sy, 0.76); logHead({ owner: o.owner ?? Dn.who, head: [x, y], rot: o.roll ?? 0, headH: k, headW: 0.8 * k, jaw: nt, neckTop: nt, neckBase: nb, k: 1, view: yaw < 60 ? "front" : yaw < 110 ? "side" : "back" }); }
    return { back: cap.back ?? "", front, feat, at, withSkin: (z) => lower + z + upper, faceD };
  };
}
const TALK = (v) => { const u = clamp(v ?? 0); return { mo: u < 0.34 ? u / 0.34 * 0.24 : u < 0.67 ? lerp(0.24, 0.62, (u - 0.34) / 0.33) : lerp(0.62, 0.55, (u - 0.67) / 0.33), rd: sm(0.67, 1, u) }; };
const jaw = (e, talk) => Math.max(e.mo ?? 0, TALK(talk).mo);

function earAt(c, side) {   // side -1 = the near ear
  const { S, k, lw, yaw, sk, sg, sy } = c, q = S(side < 0 ? -97 : 97, 0.02, 0.0), wide = clamp(0.045 + 0.085 * (side < 0 ? Math.sin(clamp(yaw, 0, 180) * D) : 0), 0.04, 0.13), h = 0.112; if (side > 0 && yaw > 14) return ""; if (yaw > 172) return "";
  const dir = (side < 0 ? -1 : 1) * sg, r = (c.o.roll ?? 0) * D, X = (u, v) => { const a = u * wide * dir * k * (sy > 0.98 && yaw > 90 ? 1 : 1), b = v * h * k; return [q[0] + a * Math.cos(r) - b * Math.sin(r), q[1] + a * Math.sin(r) + b * Math.cos(r)]; };
  const P = [X(-0.55, 0.62), X(-0.6, 0), X(-0.5, -0.6), X(0.1, -1.05), X(0.75, -0.92), X(1.02, -0.35), X(0.85, 0.25), X(0.5, 0.65), X(0.25, 1.05), X(-0.25, 1.1)];
  return shapeP(P, mix(sk[0], sk[2], 0.18), lw * 0.85, { in: c.k > 130 ? fillP(path([X(-0.2, 0.5), X(-0.1, -0.35), X(0.4, -0.7), X(0.75, -0.3), X(0.4, 0.3), X(0.1, 0.75)]), sk[2], 0.75) : "" }) + (c.k > 180 && wide > 0.07 ? stroke([X(-0.3, -0.45), X(0.2, -0.75), X(0.66, -0.5), X(0.62, 0.0), X(0.25, 0.4)], lw * 0.6) + stroke([X(-0.15, 0.1), X(0.2, -0.15), X(0.25, 0.25), X(-0.1, 0.45)], lw * 0.5) : "");
}
function rimLine(c, arc) { const { o, k, faceP } = c, sd = o.rim.side ?? 1, cx = o.x, w = Math.max(2.5, Math.min(5, 0.011 * k)), ins = (P) => P.map((p) => [p[0] - sd * c.lw * 0.75, p[1] + (p[1] < o.y ? 0.3 : -0.3) * c.lw]), J = faceP.filter((p) => (p[0] - cx) * sd > 0.1 * k && p[1] > o.y + 0.12 * k).sort((a, b) => a[1] - b[1]), A = (arc ?? []).filter((p) => (p[0] - cx) * sd > -0.05 * k && p[1] < o.y + 0.05 * k); return stroke(ins(A), w, o.rim.col ?? E.moonRim, o.rim.a ?? 0.85) + stroke(ins(J), w, o.rim.col ?? E.moonRim, o.rim.a ?? 0.85); }
function underLight(c, sk) { const { F, o } = c, a = clamp(o.under), g = mix(sk[1], E.lampRim, 0.45); return fillP(path([F(-0.36, 0.52), F(-0.33, 0.27), F(-0.24, 0.2, 0), F(-0.17, 0.27), F(-0.1, 0.215), F(-0.05, 0.27), F(0.05, 0.265), F(0.1, 0.21), F(0.18, 0.265), F(0.25, 0.19), F(0.35, 0.25), F(0.36, 0.52), F(0, 0.62)]), g, 0.55 * a) + fillP(path([F(-0.3, -0.14), F(-0.15, -0.18), F(0, -0.16), F(0.15, -0.18), F(0.3, -0.14), F(0.36, -0.5), F(0, -0.6), F(-0.36, -0.5)]), sk[2], 0.4 * a); }

// ---------- brows, eyes, nose, mouth
function features(c, Dn) {
  const { k, lw, F, e, o, yaw, sg, sk } = c, I = Dn.eye, tl = TALK(o.talk); let s = ""; const lk = o.look ?? [e.lx ?? 0, e.ly ?? 0], look = [lk[0] * sg, lk[1]], blink = clamp(o.blink ?? 0), flesh = mix(sk[2], E.ink, 0.35), soft = mix(sk[0], sk[2], 0.7);
  s += Dn.extra?.featUnder?.(c) ?? "";
  for (const g of yaw > 78 ? [-1] : [1, -1]) {
    const far = g > 0, ew = (far && yaw > 40 ? lerp(1, 0.7, sm(40, 78, yaw)) : 1), er = e.er ?? 1, hw = I.w / 2 * ew * (0.96 + 0.04 * er), hh = I.h / 2 * er, up = -(e.sq ?? 0) * 0.01, lift = (e.in ?? 0), cxu = g * I.x, X = (a, v, dz = 0) => F(cxu + g * a * hw * (yaw > 60 && !far ? 1.35 : 1), I.y + v + up, dz);
    const lid = clamp(Math.max(e.lid ?? 0, blink)), lo = clamp(e.lo ?? 0), tilt = I.tilt ?? 0.012;   // a: -1 inner corner .. 1 outer
    const topOpen = [[-1, 0.016], [-0.62, -hh * 0.72 + lift * 0.01], [-0.12, -hh * 1.08], [0.42, -hh * 0.93], [1, -tilt]], bot = [[1, -tilt], [0.5, hh * 0.62 * (1 - 0.7 * lo)], [-0.1, hh * 0.78 * (1 - 0.7 * lo)], [-0.65, hh * 0.5 * (1 - 0.6 * lo)], [-1, 0.016]], down = [[-1, 0.018], [-0.55, hh * 0.45], [0, hh * 0.66], [0.52, hh * 0.46], [1, -tilt]], top = topOpen.map((q, i) => [q[0], lerp(q[1], down[i][1], lid)]);
    const A = top.map(([a, v]) => X(a, v)), B = bot.map(([a, v]) => X(a, v)), d = path([...A.map((q, i) => (i === 0 || i === 4 ? [...q, 1] : q)), ...B.slice(1, -1)]), ir = I.iris * (0.92 + 0.08 * er) * (e.pu ?? 1);
    if (lid < 0.93) { const m = F(cxu + g * 0.0 + look[0] * hw * 0.5, I.y + up + look[1] * hh * 0.55 - hh * 0.08), rx = ir * k * (yaw > 60 ? 0.62 : far ? 0.94 : 1), ry = ir * k; const disc = (z, col, dx = 0, dy = 0) => `<ellipse cx="${R1(m[0] + dx * k)}" cy="${R1(m[1] + dy * k)}" rx="${R1(rx * z)}" ry="${R1(ry * z)}" fill="${col}"/>`;
      s += fillP(d, mix(E.eyeW, sk[2], 0.06)) + clipped(d, fillP(path([X(-1.1, -hh * 1.6), X(1.1, -hh * 1.6), X(1.1, -hh * 0.55 + lid * hh), X(0, -hh * 0.72 + lid * hh), X(-1.1, -hh * 0.4 + lid * hh)]), sk[2], 0.42) + disc(1, E.ink) + (k > 150 ? disc(0.8, E.iris) + disc(0.42, E.ink) : "") + disc(0.27, E.glint, -0.012, -0.016) + ((e.wet ?? 0) > 0.05 ? stroke([X(-0.8, hh * 0.42), X(-0.1, hh * 0.62), X(0.7, hh * 0.38)], 0.016 * k * e.wet, E.tear) : "")); }
    else s += fillP(d, soft);
    s += brush([...A, X(1.12, -tilt - 0.004)], [0.5, 0.95, 1.25, 1.35, 1.1, 0.3].map((v) => v * lw * (Dn.lash ?? 1.1)));   // the upper lid
    if (!c.small) { s += stroke(B.slice(0, 4), lw * 0.5, flesh); if (lid < 0.75) s += stroke([[-0.75, -hh * 1.05 - 0.016], [0, -hh * 1.45 - 0.014], [0.8, -hh * 1.0 - 0.018]].map(([a, v]) => X(a, v + lid * hh * 0.5)), lw * 0.5, flesh); if (e.bag ?? Dn.bag) s += stroke([X(-0.7, hh * 1.0 + 0.016), X(0, hh * 1.25 + 0.02), X(0.72, hh * 0.85 + 0.016)], lw * 0.45, flesh, 0.8); }
    if (Dn.lashes && k > 200) for (const [a, l] of [[0.72, 0.02], [0.95, 0.026]]) { const i = lid, q = X(a, lerp(-hh * 0.62 * (1.25 - a) - tilt, hh * 0.2, i)), z = X(a + 0.2, lerp(-hh * 0.8 * (1.25 - a) - tilt - l * 0.6, hh * 0.25 + l * 0.5, i)); s += taper([q, z], lw * 0.8); }
    // brow
    const Bw = Dn.brow, by = I.y - Bw.up - (e.by ?? 0) * 0.03, b = [[-0.92, -(e.bi ?? 0) * 0.055 + (e.bf ?? 0) * 0.022, 0.72], [-0.45, -(e.bi ?? 0) * 0.036 - Bw.arch * 0.55, 1], [0.15, -(e.bi ?? 0) * 0.008 - (e.bo ?? 0) * 0.026 - Bw.arch, 0.95], [0.75, -(e.bo ?? 0) * 0.04 - Bw.arch * 0.55, 0.62], [1.28, -(e.bo ?? 0) * 0.036 + Bw.end, 0.18]].map(([a, v, w]) => [F(cxu + g * (a - (e.bf ?? 0) * 0.13 * (a < 0 ? 1 : 0.4)) * I.w * 0.53, by + v), w * Bw.w * k]);
    s += brush(b.map((q) => q[0]), b.map((q) => q[1]), Bw.col ? M[Bw.col] : M.hairS);
  }
  if ((e.bf ?? 0) > 0.25 && !c.small) for (const g of yaw > 60 ? [-1] : [1, -1]) s += stroke([F(g * 0.026, I.y - 0.125), F(g * 0.018, I.y - 0.085), F(g * 0.026, I.y - 0.055)], lw * 0.6 * e.bf, flesh);
  if ((e.wr ?? 0) > 0.2 && k > 150) for (const [v, w] of [[-0.215, 0.13], [-0.255, 0.1]]) s += stroke(curve((u) => F(lerp(-w, w, u), v - 0.012 * Math.sin(Math.PI * u * 2)), 6), lw * 0.55, flesh, clamp(e.wr));
  // nose
  { const N = Dn.nose, nx = 0.035 * sm(0, 60, yaw), wide = N.w, yb = N.y; if (yaw < 70) { const turn = sm(6, 30, yaw); s += stroke([F(0.045, I.y - 0.02, 0.0), F(0.03, 0.06, 0.02), F(0.052, yb - 0.055, 0.035 + nx)], lw * 0.7 * turn, flesh) + stroke([F(0.052, yb - 0.055, 0.03 + nx), F(0.066, yb - 0.012, 0.03 + nx), F(0.03, yb + 0.012, 0.04 + nx), F(-0.012, yb + 0.006, 0.03 + nx)], lw * lerp(0.8, 1.05, turn)); if (!c.small) s += fillP(path([F(-wide * 0.2, yb - 0.02, 0.02), F(0.05, yb - 0.005, 0.03 + nx), F(0.02, yb + 0.03, 0.03), F(-wide * 0.7, yb + 0.022, 0)]), sk[2], 0.55); }
    s += stroke([F(-wide * 0.72, yb - 0.052, 0.01), F(-wide * 1.08, yb - 0.014, 0.0), F(-wide * 0.86, yb + 0.012, 0.0), F(-wide * 0.45, yb + 0.004, 0.02)], lw * 0.95) + (yaw < 45 ? stroke([F(wide * 0.8, yb - 0.045, 0.01), F(wide * 1.06, yb - 0.012, 0), F(wide * 0.8, yb + 0.01, 0.0)], lw * 0.7 * (1 - sm(8, 42, yaw))) : ""); }
  if (o.face !== "noMouth") s += mouthArt(c, Dn, tl);
  const mo = jaw(e, o.talk); if (!c.small && o.face !== "noMouth" && ((e.fold ?? 0) + mo * 0.5 > 0.15 || Dn.fold)) { const q = Dn.young ? clamp(((e.fold ?? 0) - 0.45) * 0.8) : clamp(Math.max(e.fold ?? 0, mo * 0.6, Dn.fold ?? 0)); if (q > 0.05) for (const g of yaw > 50 ? [-1] : [1, -1]) s += stroke([F(g * 0.1, 0.2), F(g * (0.14 + 0.02 * (e.mc ?? 0)), 0.265), F(g * (0.142 + 0.02 * mo), 0.34)], lw * 0.6 * q, flesh, 0.85); }
  if ((e.tear ?? 0) > 0.05 && k > 130) for (const g of yaw > 60 ? [-1] : [-1, 1]) { const u = clamp(e.tear), q = curve((v) => F(g * (0.175 + 0.02 * v), I.y + 0.05 + 0.24 * v * u), 5); s += stroke(q, 0.026 * k, E.tear, 0.9) + stroke(q.map((r) => [r[0] - 0.004 * k, r[1]]), 0.008 * k, E.white); }
  if ((e.sweat ?? 0) > 0.1 && k > 150) for (const [u, v, l] of [[-0.22, -0.16, 0.05], [0.2, -0.2, 0.035], [-0.27, 0.12, 0.045]]) { const a = F(u, v), b = F(u - 0.004, v + l); s += stroke([a, [(a[0] + b[0]) / 2 - 0.006 * k, (a[1] + b[1]) / 2], b], 0.018 * k, E.tear, clamp(e.sweat)); }
  return s + (Dn.extra?.feat?.(c) ?? "");
}
export function mouthArt(c, Dn, tl) {   // three real shapes from talk: small, open, round; the corners keep the expression
  const { k, lw, F, e, yaw, sk } = c, Mo = Dn.mouth, mo = Math.max(e.mo ?? 0, tl.mo), rd = Math.max(e.rd ?? 0, tl.rd), mz = 0.72 + 0.38 * sm(40, 88, yaw), w = Mo.w / 2 * (e.mw ?? 1) * (1 - 0.42 * rd) * (1 - 0.12 * mo), h = mo * 0.17 * (1 + 0.15 * rd), mc = (e.mc ?? 0) * 0.05, crook = (e.crook ?? 0) * 0.02, y0 = Mo.y + (e.my ?? 0) * 0.02 - 0.012 * mo, flesh = mix(sk[2], E.ink, 0.35), tr = (e.tremble ?? 0) * 0.006 * Math.sin(c.t * 34), G = (a, v) => F(a * w, y0 + v + tr * Math.sin(a * 5 + c.t * 20) + crook * a, 0, mz), corner = (a) => -mc * a * a + mc * 0.25; let s = "";
  const lipC = mix(sk[2], M.lip, Mo.lip ?? 0.35);
  if (h < 0.012) { const L = [-1, -0.55, -0.15, 0, 0.15, 0.55, 1].map((a) => G(a, corner(a) + (Math.abs(a) < 0.1 ? 0.006 : -0.002) + (e.press ?? 0) * 0.004)); const lipH = Mo.lipH * (1 - 0.75 * (e.press ?? 0)); if (!c.small && lipH > 0.004) s += fillP(path([G(-0.8, corner(-0.8)), G(-0.3, corner(-0.3) - lipH * 0.8), G(0, corner(0) - lipH * 0.45), G(0.3, corner(0.3) - lipH * 0.8), G(0.8, corner(0.8)), G(0.4, corner(0.4) + lipH * 1.15), G(0, corner(0) + lipH * 1.35), G(-0.4, corner(-0.4) + lipH * 1.15)]), lipC, 0.75); s += brush(L, [0.4, 0.9, 1.0, 1.15, 1.0, 0.9, 0.4].map((v) => v * lw * 1.05)); }
  else { const rh = lerp(0, 1, rd), U = [-1, -0.62, -0.2, 0, 0.2, 0.62, 1].map((a) => G(a, corner(a) - h * 0.36 * (1 - a * a * lerp(0.75, 1, rh)) + (Math.abs(a) < 0.1 ? 0.006 : 0))), B = [0.9, 0.5, 0, -0.5, -0.9].map((a) => G(a, corner(a) * 0.6 + h * 0.64 * (1 - a * a * lerp(0.62, 0.95, rh)))), P = [[...U[0], rh < 0.5 ? 1 : 0], ...U.slice(1, -1), [...U[6], rh < 0.5 ? 1 : 0], ...B], d = path(P); const out = path([...U.map((q, i) => { const m = G(0, h * 0.14), z = 1 + (i === 0 || i === 6 ? 0.06 : 0.16 + 0.5 * (0.02 / Math.max(0.03, h))); return [m[0] + (q[0] - m[0]) * (1 + (z - 1) * 0.35), m[1] + (q[1] - m[1]) * z]; }), ...B.map((q) => { const m = G(0, h * 0.14); return [m[0] + (q[0] - m[0]) * 1.06, m[1] + (q[1] - m[1]) * (1.1 + 0.6 * 0.02 / Math.max(0.03, h))]; })]);
    s += (c.small ? "" : fillP(out, lipC, 0.8)) + fillP(d, M.mouthIn) + clipped(d, (h > 0.045 && rh < 0.7 ? fillP(path([...U.map((q) => [q[0], q[1] - 4]), ...[1, 0.5, 0, -0.5, -1].map((a) => G(a, corner(a) - h * 0.36 * (1 - a * a * 0.75) + Math.min(0.032, h * 0.3)))]), mix(E.white, sk[2], 0.12)) : "") + (h > 0.06 ? fillP(path([G(-0.7, h * 0.75), G(-0.35, h * 0.36), G(0, h * 0.42), G(0.35, h * 0.36), G(0.7, h * 0.75)]), M.tongue) : "")) + lineP(d, lw * 0.95); }
  if (!c.small) s += stroke([G(-0.42, corner(0) + h * 0.7 + 0.052), G(0, corner(0) + h * 0.7 + 0.06), G(0.42, corner(0) + h * 0.7 + 0.052)], lw * 0.6, flesh, 0.8) + (Math.abs(e.mc ?? 0) > 0.25 ? [-1, 1].map((a) => (yaw > 60 && a > 0 ? "" : stroke([G(a * 1.06, corner(1) - 0.016), G(a * 1.14, corner(1) + 0.004), G(a * 1.08, corner(1) + 0.022)], lw * 0.55, flesh))).join("") : "");
  return s;
}

// ---------- hair that lies on the skull: line(a) = height of its lower edge at azimuth a (deg, 0 front, 180 back)
export function capShape(c, line, puff = 0.02, o = {}) {
  const { S, K, sy, cy, T, sp } = c, N = 72, L = []; for (let i = 0; i < N; i++) { const a = -180 + 360 * i / N; const q = S(a, line(Math.abs(a), a), o.off ?? 0.012); L.push(q); }
  let s0 = L.findIndex((q, i) => q.f > 0 && L[(i + N - 1) % N].f <= 0); if (s0 < 0) s0 = 0; const V = []; for (let i = 0; i < N; i++) { const q = L[(s0 + i) % N]; if (q.f <= 0) break; V.push(q); }
  // V runs own right -> left = screen left -> right in head units; close it over the crown along the outline of the skull
  const W = Math.sqrt((K.rx * cy) ** 2 + (K.rz * sy) ** 2), cx = K.cz * sy, zc = K.cz * cy, arcAt = (g, out) => T(cx + Math.cos(g) * W * (1 + out), K.cy + Math.sin(g) * K.ry * (1 + out), zc), ang = (q) => { let b = null, bd = 1e9; for (let i = 0; i <= 90; i++) { const g = -Math.PI * 1.5 + i / 90 * TAU, p = arcAt(g, puff), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; b = g; } } return b; };
  if (V.length < 3) return { P: [], arc: [], V }; const sw = c.sg; void sw; let g1 = ang(V.at(-1)), g0 = ang(V[0]); const top = -Math.PI / 2; while (g1 < top) g1 += TAU; while (g1 - top > Math.PI) g1 -= TAU; while (g0 > top) g0 -= TAU; while (top - g0 > Math.PI) g0 += TAU; if (g1 < g0) [g0, g1] = [g1, g0];
  const n = o.n ?? 16, arc = Array.from({ length: n + 1 }, (_, i) => arcAt(lerp(g1, g0, i / n), puff * sm(0, 0.14, Math.min(i / n, 1 - i / n) + (o.edge ?? 0)))); void sp;
  const keep = V.filter((_, i) => i % (c.small ? 4 : 2) === 0 || i === V.length - 1); return { P: [...keep.map((q) => q.slice(0, 2)), ...arc], arc, V };
}
// strands over the skull from a place at the hairline to a place on the head (a, v) -> (a, v); only what we see
export const strand = (c, a0, v0, a1, v1, n = 7, out = 0.02) => { const dir = (a, v) => { const h = clamp((v - c.K.cy) / c.K.ry, -1, 1), q = Math.sqrt(1 - h * h); return [q * Math.sin(a * D), h, q * Math.cos(a * D)]; }, A = dir(a0, v0), B = dir(a1, v1), L = []; for (let i = 0; i <= n; i++) { const u = i / n, m = A.map((x, j) => lerp(x, B[j], u)), l = Math.hypot(...m) || 1, w = m.map((x) => x / l), q = c.S(Math.atan2(w[0], w[2]) / D, c.K.cy + w[1] * c.K.ry, out); if (q.f > 0.04) L.push(q.slice(0, 2)); else if (L.length) break; } return L; };
export { M, E, lerp, clamp, hash, mix, uid, path, D, TAU, NB };

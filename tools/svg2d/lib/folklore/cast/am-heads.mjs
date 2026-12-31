// Red or blue? (Aka Manto): THE TWO HEADS. kiyoHead (12: round face, big honest dark eyes, short black hair, white cotton headscarf tied at the nape) and manHead (the caretaker, 22: the face of the mask in warm skin, flat dark blue cap, eyes that never close). K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { kiyoHead, manHead, KIYO_EXPR, MAN_EXPR, blinkAt } from "./folklore/cast/am-heads.mjs";      per frame AM.resetIds(); AM.mood(..) first; every colour is AM.M
//   kiyoHead({ x, y (HEAD CENTRE px), k (px crown to chin, without scarf / cap), yaw (0 faces us, + = faces screen right, -90..90 and 130..180 from behind), pitch (+ down), roll (+ clockwise),
//              expr: name | { from, to, u } | { name, ...own numbers of B0 }, look: [x, y] (-1..1 SCREEN), talk 0..1, blink 0..1, t, seed, lt: 1 | -1 (the lamp stands screen right / left),
//              rim: colour | null (hard edge light on the side away from the lamp), past(t) -> { x, y, yaw } (hair and scarf ends lag), wind -1..1 }) -> { back, front, at }      draw back, the body, front
//     tear 0..1   both cheeks, drops run      wetFace 0..1   rain drops run down the face      rainEyes 0..1   thin water runs over the OPEN eyes and down, no blink
//     beads 0..1   rain that never looks like tears: single beads that swell and drop off the tip of the nose, the jaw and the brow's outer end (Kiyo) or the cap's brim (man); nothing in or under an eye. Use it INSTEAD of the three above
//     porcelain 0..1 (Kiyo)   0 .. .55 skin turns to porcelain from the chin up, cheeks lose colour; .55 .. 1 the eyes empty, the mask's brows, smile and the ONE crack over her right cheek. At 1 she is the mask; talk still moves the lips
//   Kiyo: calm afraid pressed brave smirk shout puzzled realise resolve tempted relief wary thankful blissful horror fading mask
//   man:  kind kindTalk still      blink is ignored
//   at = { crown, top (scarf / cap), chin, mouth, nose, eyeL, eyeR (SCREEN left / right), ear, neckTop, knot }      Weight: Kiyo 24 KB, the man 20
// ===================================================================
import * as AM from "../../legend-am-look.mjs";
import { logHead } from "../../limbs.mjs";
import { path, sample } from "../base/limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = AM, D = Math.PI / 180, TAU = Math.PI * 2;
const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// Kiyo's own skin: paler and cooler than the lamp makes it (key-i1-v2). Head, hands and the close-ups take it from here
export const kiyoSkin = (pale = 0) => { const q = (a, b, u, p) => mix(mix(a, b, u), p, pale); return { f: q(M.skin, M.white, 0.3, M.porc), s: q(M.skinS, mix(M.white, M.blush, 0.5), 0.2, M.porcS), l: q(M.skinL, M.white, 0.45, M.porcL) }; };
export const LW = (k) => Math.max(k < 140 ? 2.6 : 3.5, 0.022 * k);
export function blinkAt(t, seed = 1) { const S = 3.3, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const u = (t - (j + 0.1 + 0.75 * hash(seed * 3.1 + j * 7.7)) * S) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } return v; }

// ---------- the pen (px); a point [x, y, 1] = a cut corner
const op1 = (o) => (o < 0.995 ? ` opacity="${Math.round(o * 100) / 100}"` : "");
export const fillP = (d, c, op = 1) => (!d || op <= 0.01 ? "" : `<path d="${d}" fill="${c}"${op1(op)}/>`);
export const lineP = (d, w, c = INK, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${op1(op)}/>`;
export const inkP = (d, w, c = INK) => { const i = uid("i"), o = R1(w * 0.2); return `<g fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"><path id="${i}" d="${d}"/><use href="#${i}" x="${o}" y="${o}"/></g>`; };
export function brush(P, ws, col = INK, op = 1) {
  const N = P.length, A = [], B = []; if (op <= 0.01) return "";
  for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(0.4, ws[i]) / 2, e = i === 0 || i === N - 1 ? 1 : 0; A.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w, e]); B.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w, e]); }
  return fillP(path(A.concat(B.reverse())), col, op);
}
// thin - thick - thin, one light lens of few points (a third of the weight of brush)
export function stroke(P, w, col = INK, op = 1) {
  if (op <= 0.01 || P.length < 2) return ""; const m = Math.min(5, Math.max(3, P.length)), Q = Array.from({ length: m }, (_, i) => { const x = i * (P.length - 1) / (m - 1), j = Math.min(P.length - 2, Math.floor(x)), u = x - j; return [lerp(P[j][0], P[j + 1][0], u), lerp(P[j][1], P[j + 1][1], u)]; }), A = [], B = [];
  for (let i = 1; i < m - 1; i++) { const dx = Q[i + 1][0] - Q[i - 1][0], dy = Q[i + 1][1] - Q[i - 1][1], l = Math.hypot(dx, dy) || 1, h = Math.max(0.5, w * (m === 3 ? 1 : 0.62 + 0.38 * Math.sin(Math.PI * i / (m - 1)))) / 2 * (m === 3 ? 1.7 : 1.15); A.push([Q[i][0] - dy / l * h, Q[i][1] + dx / l * h]); B.push([Q[i][0] + dy / l * h, Q[i][1] - dx / l * h]); }
  let c = [Math.round(Q[0][0] * 10), Math.round(Q[0][1] * 10)], d = `M${c[0] / 10} ${c[1] / 10}`; const T = (p) => { const x = Math.round(p[0] * 10), y = Math.round(p[1] * 10), a = (x - c[0]) / 10, b = (y - c[1]) / 10; return `${a}${b < 0 ? "" : " "}${b}`; }, go = (L, end) => { for (let i = 0; i < L.length; i++) { const e = i === L.length - 1 ? end : [(L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2]; d += `q${T(L[i])} ${T(e)}`; c = [Math.round(e[0] * 10), Math.round(e[1] * 10)]; } }; go(A, Q[m - 1]); go(B.reverse(), Q[0]);
  return `<path d="${d}z" fill="${col}"${op1(op)}/>`;
}
const oval = (cx, cy, rx, ry, c, op = 1) => (op <= 0.01 ? "" : `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op1(op)}/>`);
export const lump = (cx, cy, rx, ry, seed, amp = 0.06, N = 10) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
export const clipped = (d, inside) => { if (!inside) return ""; const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`; };
export const hull = (P) => { const Q = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (L) => { const o = []; for (const p of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...half(Q), ...half(Q.reverse())]; };
const thin = (H, d) => { const o = []; for (const p of H) if (!o.length || Math.hypot(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]) > d) o.push(p); if (o.length > 3 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < d * 0.6) o.pop(); return o; };
const poly = (P) => "M" + P.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L") + "Z";
// any number of overlapping shapes = ONE soft form: ink, base, hard shadow on the side away from the lamp, what lies on it
export function form(paths, c, k, o = {}) {
  const id = uid("f"), lw = o.lw ?? LW(k), lt = o.lt ?? 1, sh = (o.sh ?? 0.055) * k, L = paths.filter(Boolean), P = L.map((d, i) => `<path id="${id}p${i}" d="${d}"/>`).join(""), PC = L.map((d, i) => `<use href="#${id}p${i}"/>`).join(""), dark = o.dark ?? mix(c.f, c.s, 0.85), rim = o.rim;
  return `<defs><g id="${id}">${P}</g></defs><clipPath id="${id}c">${PC}</clipPath>` + (o.ink === false ? "" : `<use href="#${id}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/><use href="#${id}" x="${R1(lw * 0.3)}" y="${R1(lw * 0.3)}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * 1.9)}" stroke-linejoin="round"/>`)
    + `<use href="#${id}" fill="${rim ?? dark}"/><g clip-path="url(#${id}c)">${rim ? `<use href="#${id}" x="${R1(0.02 * k * lt)}" y="${R1(0.006 * k)}" fill="${dark}"/>` : ""}<use href="#${id}" x="${R1(sh * lt)}" y="${R1(-sh * 0.55)}" fill="${c.f}"/>${o.inside ?? ""}</g>`;
}

// ---------- key drawings of the face (hh, origin = head centre, crown -.5, chin .5; facing screen right) at seven turns
const YAWS = [0, 35, 60, 88, 120, 150, 180];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = sm(0, 1, (a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])) * 0.5 + 0.5 * clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1]); };
// 0 top  1 2 forehead far  3 brow  4 bridge / socket  5 cheek -> nose tip  6 under the nose  7 upper lip  8 mouth  9 lower lip  10 dip  11 chin front  12 chin  13 14 jaw  15 16 before the ear  17 18 temple near
const KIYO_FACE = [
  [[0, -0.42], [0.2, -0.36], [0.305, -0.2], [0.34, -0.06], [0.346, 0.04], [0.352, 0.13], [0.348, 0.2], [0.322, 0.27], [0.285, 0.335], [0.235, 0.39], [0.168, 0.442], [0.084, 0.485], [0, 0.5], [-0.084, 0.485], [-0.235, 0.39], [-0.342, 0.2], [-0.346, 0.04], [-0.305, -0.2], [-0.2, -0.36]],
  [[0.1, -0.42], [0.24, -0.35], [0.32, -0.21], [0.342, -0.08], [0.324, 0.015], [0.35, 0.12], [0.35, 0.195], [0.326, 0.27], [0.296, 0.332], [0.258, 0.388], [0.212, 0.441], [0.148, 0.485], [0.066, 0.5], [-0.045, 0.482], [-0.185, 0.4], [-0.305, 0.235], [-0.3, 0.05], [-0.24, -0.2], [-0.08, -0.36]],
  [[0.16, -0.42], [0.28, -0.34], [0.335, -0.22], [0.352, -0.09], [0.322, 0.025], [0.38, 0.172], [0.35, 0.22], [0.36, 0.28], [0.342, 0.325], [0.34, 0.37], [0.314, 0.418], [0.268, 0.474], [0.165, 0.5], [0.045, 0.475], [-0.085, 0.4], [-0.19, 0.25], [-0.185, 0.07], [-0.13, -0.2], [0.02, -0.36]],
  [[0.18, -0.42], [0.3, -0.33], [0.36, -0.22], [0.374, -0.09], [0.347, 0.03], [0.424, 0.178], [0.378, 0.226], [0.395, 0.282], [0.373, 0.325], [0.382, 0.367], [0.35, 0.41], [0.325, 0.468], [0.232, 0.5], [0.125, 0.472], [0.015, 0.4], [-0.07, 0.25], [-0.075, 0.07], [-0.035, -0.2], [0.06, -0.36]],
  [[0.18, -0.4], [0.28, -0.32], [0.335, -0.21], [0.352, -0.09], [0.35, 0.02], [0.375, 0.11], [0.382, 0.17], [0.374, 0.235], [0.36, 0.29], [0.337, 0.345], [0.303, 0.4], [0.255, 0.45], [0.185, 0.475], [0.125, 0.455], [0.075, 0.385], [0.03, 0.26], [0.02, 0.08], [0.04, -0.2], [0.1, -0.34]],
  [[0.15, -0.35], [0.22, -0.3], [0.28, -0.2], [0.32, -0.1], [0.335, 0], [0.345, 0.08], [0.345, 0.15], [0.335, 0.22], [0.315, 0.28], [0.285, 0.33], [0.25, 0.375], [0.21, 0.41], [0.16, 0.43], [0.12, 0.41], [0.09, 0.35], [0.08, 0.25], [0.08, 0.08], [0.09, -0.15], [0.11, -0.3]],
  [[0, -0.3], [0.1, -0.27], [0.2, -0.2], [0.26, -0.1], [0.28, 0], [0.28, 0.08], [0.275, 0.15], [0.26, 0.22], [0.235, 0.28], [0.2, 0.32], [0.15, 0.35], [0.08, 0.37], [0, 0.375], [-0.08, 0.37], [-0.2, 0.32], [-0.275, 0.15], [-0.28, 0], [-0.2, -0.2], [-0.1, -0.27]]];
const KF = {   // eyes cx cy w h profile; nose 4 points; mouth cx cy half widths; ear cx cy size; blush
  eyeN: [[-0.163, 0.045, 0.205, 0.15, 0], [-0.058, 0.045, 0.205, 0.15, 0], [0.098, 0.04, 0.18, 0.148, 0.2], [0.262, 0.034, 0.115, 0.142, 1], [0.335, 0.03, 0.06, 0.12, 1], [0.36, 0.02, 0.02, 0.1, 1], [0.36, 0, 0.01, 0.1, 1]],
  eyeF: [[0.163, 0.045, 0.205, 0.15, 0], [0.22, 0.045, 0.155, 0.148, 0], [0.302, 0.04, 0.078, 0.136, 0.4], [0.39, 0.03, 0.02, 0.1, 1], [0.42, 0.03, 0.01, 0.1, 1], [0.42, 0.02, 0.01, 0.1, 1], [0.42, 0, 0.01, 0.1, 1]],
  nose: [[[0.004, 0.14], [0.012, 0.175], [0.026, 0.212], [-0.024, 0.224]], [[0.128, 0.05], [0.152, 0.125], [0.184, 0.19], [0.132, 0.216]], [[0.29, 0.04], [0.316, 0.105], [0.346, 0.168], [0.31, 0.206]], [[0.36, 0.15], [0.383, 0.168], [0.388, 0.192], [0.358, 0.204]], [[0.38, 0.11], [0.385, 0.13], [0.39, 0.15], [0.38, 0.16]], [[0.4, 0.1], [0.4, 0.11], [0.4, 0.12], [0.4, 0.13]], [[0.4, 0.1], [0.4, 0.11], [0.4, 0.12], [0.4, 0.13]]],
  mouth: [[0, 0.342, 0.092, 0.092], [0.114, 0.34, 0.09, 0.07], [0.27, 0.333, 0.075, 0.045], [0.35, 0.322, 0.068, 0.018], [0.38, 0.31, 0.04, 0.012], [0.4, 0.22, 0.01, 0.01], [0.4, 0.22, 0.01, 0.01]],
  ear: [[-0.37, 0.115, 0.95], [-0.332, 0.13, 1.05], [-0.205, 0.135, 1.08], [-0.055, 0.125, 1.1], [0.09, 0.13, 1.02], [0.2, 0.14, 0.85], [0.37, 0.11, 0.8]],
  earF: [[0.37, 0.115, 0.95], [0.345, 0.1, 0.6], [0.29, 0.12, 0.3], [0.2, 0.12, 0.3], [0.1, 0.12, 0.3], [-0.2, 0.12, 0.5], [-0.37, 0.11, 0.8]],
  blN: [[-0.225, 0.2], [-0.15, 0.206], [0.045, 0.2], [0.22, 0.195], [0.29, 0.18], [0.36, 0.14], [0.4, 0.1]], blF: [[0.225, 0.2], [0.262, 0.2], [0.335, 0.19], [0.42, 0.18], [0.42, 0.18], [0.42, 0.18], [0.42, 0.1]],
  neck: [[0, 0.4], [-0.04, 0.4], [-0.07, 0.39], [-0.1, 0.38], [-0.03, 0.38], [0.03, 0.37], [0, 0.36]],
};
// a girl of twelve, not a doll: eyes, nose and mouth sit higher, the eyes are smaller, the cheeks run down to a slim chin
KIYO_FACE.slice(0, 5).forEach((L, y) => { const cx = L[12][0]; L.forEach((p, i) => { if (y > 0 && i >= 3 && i <= 9) p[1] -= [0.02, 0.045, 0.045, 0.045, 0.04, 0.038, 0.03][i - 3]; const u = clamp((p[1] - 0.02) / 0.42), w = 0.15 * Math.sin(Math.PI * 0.5 * u) * (y < 2 ? 1 : i >= 12 ? 0.7 : 0); if (i !== 12 && p[1] > 0.02) p[0] = cx + (p[0] - cx) * (1 - w); if (y === 0) p[0] *= 0.985; }); });
for (const n of ["eyeN", "eyeF"]) KF[n].forEach((e) => { e[1] -= 0.052; e[2] *= 0.9; e[3] *= 0.93; });
KF.nose.forEach((L) => L.forEach((p) => { p[1] -= 0.047; })); KF.mouth.forEach((m) => { m[1] -= 0.038; m[2] *= 0.95; m[3] *= 0.95; }); for (const n of ["ear", "earF"]) KF[n].forEach((e) => { e[1] -= 0.045; e[0] *= 0.97; e[2] *= 0.92; }); for (const n of ["blN", "blF"]) KF[n].forEach((e) => { e[1] -= 0.035; });
// the caretaker = the mask: a long smooth oval, no cheeks, a straight thin nose
const MAN_FACE = [
  [[0, -0.42], [0.18, -0.36], [0.272, -0.22], [0.302, -0.07], [0.308, 0.03], [0.304, 0.12], [0.294, 0.19], [0.276, 0.26], [0.25, 0.325], [0.213, 0.385], [0.162, 0.44], [0.086, 0.488], [0, 0.502], [-0.086, 0.488], [-0.213, 0.385], [-0.294, 0.19], [-0.308, 0.03], [-0.272, -0.22], [-0.18, -0.36]],
  [[0.1, -0.42], [0.23, -0.35], [0.297, -0.22], [0.318, -0.1], [0.3, 0.0], [0.316, 0.1], [0.312, 0.18], [0.298, 0.25], [0.278, 0.315], [0.252, 0.375], [0.215, 0.432], [0.148, 0.487], [0.058, 0.502], [-0.055, 0.482], [-0.17, 0.4], [-0.256, 0.225], [-0.262, 0.04], [-0.21, -0.2], [-0.07, -0.36]],
  [[0.16, -0.42], [0.28, -0.34], [0.335, -0.23], [0.35, -0.12], [0.322, -0.015], [0.402, 0.158], [0.346, 0.2], [0.354, 0.262], [0.336, 0.308], [0.336, 0.355], [0.312, 0.41], [0.27, 0.476], [0.168, 0.502], [0.05, 0.474], [-0.07, 0.395], [-0.165, 0.24], [-0.165, 0.06], [-0.115, -0.2], [0.02, -0.36]],
  [[0.18, -0.42], [0.3, -0.33], [0.358, -0.23], [0.372, -0.12], [0.346, -0.018], [0.462, 0.158], [0.378, 0.202], [0.39, 0.262], [0.37, 0.307], [0.378, 0.352], [0.348, 0.402], [0.33, 0.472], [0.235, 0.502], [0.125, 0.47], [0.02, 0.392], [-0.055, 0.24], [-0.065, 0.06], [-0.03, -0.2], [0.06, -0.36]],
  ...KIYO_FACE.slice(4)];
MAN_FACE.slice(0, 4).forEach((L, y) => { const cx = L[12][0]; L.forEach((p, i) => { const u = clamp((p[1] - 0.02) / 0.42), w = 0.13 * Math.sin(Math.PI * 0.5 * u) * (y < 2 ? 1 : i > 12 ? 0.7 : 0); if (i !== 12 && p[1] > 0.02) p[0] = cx + (p[0] - cx) * (1 - w); }); });
const MF = {
  eyeN: [[-0.148, -0.012, 0.162, 0.086, 0], [-0.045, -0.012, 0.162, 0.086, 0], [0.11, -0.014, 0.145, 0.085, 0.2], [0.268, -0.014, 0.1, 0.084, 1], [0.335, 0.0, 0.05, 0.08, 1], [0.36, 0.0, 0.02, 0.07, 1], [0.36, 0, 0.01, 0.07, 1]],
  eyeF: [[0.148, -0.012, 0.162, 0.086, 0], [0.212, -0.012, 0.124, 0.085, 0], [0.305, -0.014, 0.062, 0.08, 0.4], [0.39, 0.0, 0.02, 0.07, 1], [0.42, 0.0, 0.01, 0.07, 1], [0.42, 0, 0.01, 0.07, 1], [0.42, 0, 0.01, 0.07, 1]],
  nose: [[[0.026, -0.03], [0.032, 0.09], [0.05, 0.168], [-0.03, 0.188]], [[0.136, -0.03], [0.17, 0.09], [0.21, 0.162], [0.142, 0.19]], [[0.292, -0.015], [0.34, 0.09], [0.378, 0.155], [0.32, 0.188]], [[0.37, 0.12], [0.41, 0.15], [0.418, 0.18], [0.368, 0.19]], ...KF.nose.slice(4)],
  mouth: [[0, 0.3, 0.092, 0.092], [0.108, 0.3, 0.09, 0.072], [0.272, 0.296, 0.075, 0.046], [0.348, 0.29, 0.068, 0.018], ...KF.mouth.slice(4)],
  ear: [[-0.33, 0.06, 0.98], [-0.29, 0.075, 1.08], [-0.185, 0.08, 1.12], [-0.045, 0.075, 1.14], [0.09, 0.08, 1.05], [0.2, 0.09, 0.9], [0.35, 0.07, 0.84]],
  earF: [[0.33, 0.06, 0.98], [0.318, 0.06, 0.6], [0.27, 0.08, 0.3], [0.2, 0.08, 0.3], [0.1, 0.08, 0.3], [-0.2, 0.08, 0.5], [-0.35, 0.07, 0.84]],
  blN: [[-0.2, 0.15], [-0.12, 0.155], [0.06, 0.15], [0.22, 0.15], [0.29, 0.15], [0.36, 0.14], [0.4, 0.1]], blF: [[0.2, 0.15], [0.24, 0.15], [0.325, 0.15], [0.42, 0.15], [0.42, 0.15], [0.42, 0.15], [0.42, 0.1]],
  neck: KF.neck,
};

for (const n of ["ear", "earF"]) MF[n].forEach((e) => { e[2] *= 0.8; e[0] *= 0.98; });
// ---------- the faces in numbers. open upper lid, low lower lid up, shut, arc (+ closes in an upward bow), bi bo ba brow inner / outer / arch (+ up), kn brows together, ms corners up, mo mouth open, mr round, mw width, my down, press, bl blush, iris size,
// lx ly own look, wet, sk one corner (screen right at yaw 0) up, teeth, sq mouth pulled square, tr trembles
export const B0 = { open: 1, low: 0, shut: 0, arc: 0, bi: 0, bo: 0, ba: 0, kn: 0, ms: 0.08, mo: 0, mr: 0, mw: 0.78, my: 0, press: 0, bl: 1, iris: 1, lx: 0, ly: 0, wet: 0, sk: 0, teeth: 0, sq: 0, tr: 0 };
export const KIYO_EXPR = {
  calm: {},
  afraid: { open: 1.2, low: -0.06, bi: 0.062, bo: -0.014, kn: 0.004, ms: -0.14, mo: 0.056, mr: 0, mw: 0.74, teeth: 0.6, iris: 0.96, ly: -0.62, wet: 0.35, tr: 0.4 },
  pressed: { open: 1.28, low: -0.1, bi: 0.054, bo: -0.004, kn: 0.012, ms: -0.16, mw: 0.6, press: 1, iris: 0.84, wet: 0.3, bl: 1.15, tr: 0.5 },
  brave: { open: 0.96, low: 0.12, bi: -0.032, bo: 0.022, kn: 0.018, ms: 0.02, mw: 0.74, press: 0.35, bl: 1.2 },
  smirk: { open: 0.84, low: 0.18, bi: -0.012, bo: 0.022, ba: 0.008, ms: 0.5, mw: 0.92, sk: 1, bl: 1.25 },
  shout: { open: 1.36, low: -0.06, bi: 0.056, bo: 0.0, kn: 0.014, ms: -0.3, mo: 0.2, mr: 0.45, mw: 1.12, my: -0.03, iris: 0.78, bl: 1.1, wet: 0.5, teeth: 1, tr: 0.7 },
  puzzled: { open: 0.96, low: 0.02, bi: 0.034, bo: 0.004, kn: 0.012, ms: -0.22, mw: 0.56, mo: 0.012, mr: 0.3, ly: 0.7, lx: 0.05 },
  realise: { open: 1.36, low: -0.12, bi: 0.05, bo: 0.022, ba: 0.012, ms: 0.0, mo: 0.034, mr: 0.9, mw: 0.44, iris: 0.86, bl: 0.95 },
  resolve: { open: 0.66, low: 0.24, bi: -0.044, bo: 0.026, kn: 0.028, ms: -0.12, mw: 0.78, press: 0.75, bl: 1.2 },
  tempted: { open: 0.68, low: 0.06, bi: 0.044, bo: -0.008, ms: 0.16, mo: 0.014, mr: 0.4, mw: 0.56, iris: 1.12, ly: 0.12, wet: 0.35, bl: 1.35 },
  relief: { open: 0.62, low: 0.34, bi: 0.064, bo: -0.022, ms: 0.85, mo: 0.08, mw: 1.12, teeth: 1, wet: 1, bl: 1.4, iris: 1 },
  wary: { open: 0.8, low: 0.16, bi: 0.004, bo: 0.004, kn: 0.018, ms: -0.22, mw: 0.62, press: 0.3, lx: 0.4 },
  thankful: { open: 0.8, low: 0.18, bi: 0.044, bo: -0.012, ms: 0.66, mw: 0.92, mo: 0.012, wet: 0.5, bl: 1.35 },
  blissful: { open: 0.5, shut: 1, arc: 0.55, bi: 0.03, bo: 0.004, ba: 0.008, ms: 0.78, mw: 0.98, bl: 1.6 },
  horror: { open: 1.5, low: -0.18, bi: 0.07, bo: -0.008, kn: 0.008, ms: -0.55, mo: 0.09, mr: 0.35, mw: 0.92, sq: 0.6, iris: 0.68, wet: 0.7, bl: 0.35, tr: 1 },
  fading: { open: 0.76, low: 0.02, bi: 0.024, bo: -0.012, ms: -0.05, mo: 0.018, mr: 0.5, mw: 0.54, iris: 1.08, ly: 0.06, bl: 0.2 },
  mask: { open: 0.84, low: 0.08, bi: 0.0, bo: -0.004, ba: 0.012, ms: 0.36, mw: 1.08, bl: 0 },
};
export const MAN_EXPR = {
  kind: { open: 0.98, low: 0.1, bi: 0.014, bo: -0.004, ba: 0.006, ms: 0.46, mw: 1.12, bl: 1 },
  kindTalk: { open: 1, low: 0.1, bi: 0.022, bo: 0, ba: 0.01, ms: 0.36, mw: 1.06, mo: 0.026, bl: 1 },
  still: { open: 1.1, low: -0.02, bi: 0, bo: -0.004, ba: 0.004, ms: 0.42, mw: 1.12, iris: 0.8, bl: 0.4 },
};
const KEYS = Object.keys(B0), blendE = (a, b, u) => { const o = {}; for (const f of KEYS) o[f] = lerp(a[f], b[f], clamp(u)); return o; };
const dry = (X, o) => ((o.beads ?? 0) > 0 ? { ...X, wet: X.wet * (1 - clamp(o.beads)) } : X);   // no wet line on the lower lid either
function expression(TB, e, who) {
  const one = (q) => { if (q == null) q = Object.keys(TB)[0]; if (typeof q === "string") { if (!TB[q]) throw new Error(`am-heads ${who}: no expr "${q}" (have ${Object.keys(TB).join(", ")})`); return { ...B0, ...TB[q] }; } if (q.from !== undefined) return blendE(one(q.from), one(q.to), q.u ?? 0); const { name, ...r } = q; return { ...one(name ?? Object.keys(TB)[0]), ...r }; };
  return one(e);
}

// ---------- the frame of one head: P = a point of the key drawings (mirrored for the other side), P3 = a real 3-D point (hair, scarf, cap, skull)
function frameOf(o) {
  const k = o.k ?? 240, pitch0 = clamp(o.pitch ?? 0, -40, 40), yaw = (((o.yaw ?? 0) % 360) + 540) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pf = sm(40, 85, a) * (1 - sm(100, 140, a)), roll = (o.roll ?? 0) + pitch0 * pf * s, pitch = pitch0 * (1 - pf);
  const cr = Math.cos(roll * D), sr = Math.sin(roll * D), sp = Math.sin(pitch * D), front = Math.cos(a * D), cp = Math.cos(pitch * D), cy = Math.cos(yaw * D), sy = Math.sin(yaw * D);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k];
  const P = ([x, y, c], z = 0) => { const q = scr(x * s, y + sp * z * 0.9 * (front < 0 ? Math.max(-1, front * 1.5) : 1)); if (c) q.push(1); return q; };
  const zf = ([, y]) => 0.38 * Math.sqrt(Math.max(0.05, 1 - (y / 0.75) ** 2)) * (0.4 + 0.6 * Math.max(0, front)) + 0.03, Pf = (p) => P(p, zf(p));
  const P3 = (p, tw = 0, off) => { const c = tw ? Math.cos((yaw + tw) * D) : cy, z = tw ? Math.sin((yaw + tw) * D) : sy, Zy = p[2] * c - p[0] * z, X = p[0] * c + p[2] * z, Y = p[1] * cp + Zy * sp, d = Zy * cp - p[1] * sp, q = scr(X, Y); if (off) { q[0] += off[0]; q[1] += off[1]; } q.d = d; return q; };
  return { k, yaw, s, a, roll, pitch, front, P, Pf, P3, scr, lw: LW(k), cr, sr, lt: (o.lt ?? 1) < 0 ? -1 : 1, rim: o.rim ?? null };
}
const lagOf = (F, o) => { const t = o.t ?? 0, w = (o.wind ?? 0) * (0.09 + 0.03 * Math.sin(t * 5.1)); if (!o.past) return { sway: [w, 0], twist: 0 }; const n = o.past(t), p = o.past(t - 0.13), q = o.past(t - 0.24), d = (u, v) => ((u - v + 540) % 360) - 180, x = (p.x - n.x) * 0.55 + (q.x - n.x) * 0.18, y = (p.y - n.y) * 0.4; return { sway: [clamp(x / F.k, -0.3, 0.3) + w, clamp(y / F.k, -0.12, 0.12)], twist: clamp(p.yaw === undefined ? 0 : d(p.yaw, n.yaw ?? 0) * 0.55, -26, 26) }; };
// a hard edge light on the outline of a mass of points
function rimOf(F, pts, yMax, wide = 1) { if (!F.rim || pts.length < 3) return ""; const H = hull(pts), c = H.reduce((q, p) => [q[0] + p[0] / H.length, q[1] + p[1] / H.length], [0, 0]), sd = -F.lt, k = F.k, y1 = F.scr(0, yMax)[1], L = H.filter((p) => (p[0] - c[0]) * sd > 0.14 * k && p[1] < y1).sort((a, b) => a[1] - b[1]); if (L.length < 3) return ""; const w = Math.max(3, 0.018 * k) * wide; return stroke(L.map((p) => [p[0] - sd * w * 0.9, p[1] + w * 0.35]), w, F.rim); }

// ---------- the face
function faceArt(F, o, C) {
  const { k, s, a, P, Pf, lw, lt } = F, X = C.X, talk = clamp(o.talk ?? 0), sk = keyed(C.face, a).map((p) => [...p]), show = a < 168, at = {}, g = (n) => keyed(C.feat[n], a), seed = o.seed ?? 3, pc = C.porc, fine = k > 150, big = k > 300;
  const jaw = talk * 0.018 + X.mo * 0.15; for (const [i, w] of [[8, 0.12], [9, 0.4], [10, 0.8], [11, 1], [12, 1], [13, 1], [14, 0.5]]) sk[i][1] += jaw * w;
  const S = sk.map((p) => P(p, 0.1 + 0.16 * (1 - Math.abs(p[1])))), d = path(S), col = C.col;
  const ear = (key, far) => {
    const [ex, ey, es] = g(key), vis = far ? a < 40 || a > 140 : true; if (!vis || es < 0.2) return ""; const back = far ? sm(120, 150, a) : sm(112, 150, a), r = 0.09 * es * (far ? (a < 90 ? 1 - sm(8, 40, a) * 0.75 : sm(140, 180, a)) : 1), e = far ? -1 : 1, wd = lerp(0.9, 0.62, Math.max(a < 30 ? 0.25 : 0, back * 0.6)); if (r < (a > 90 ? 0.045 : 0.012)) return "";
    const Q = ([x, y]) => P([ex + e * x * r * wd, ey + y * r], -0.05), E1 = path([[0.62, -0.7], [0.2, -1.12], [-0.45, -1.15], [-0.98, -0.72], [-0.95, 0], [-0.66, 0.55], [-0.35, 1.08], [0.2, 1.12], [0.6, 0.72]].map(Q)), sh = mix(col.s, INK, 0.12); at[far ? "earF" : "ear"] = P([ex, ey], -0.05);
    let q = back < 0.5 ? fillP(path([[0.5, -0.4], [-0.1, -0.75], [-0.6, -0.45], [-0.55, 0.1], [-0.2, 0.55], [0.35, 0.6], [0.7, 0]].map(Q)), col.s, 0.75) + (fine ? stroke([[0.12, -0.72], [-0.42, -0.72], [-0.68, -0.25], [-0.5, 0.25], [-0.2, 0.5]].map(Q), 0.011 * k, sh) + stroke([[0.25, -0.28], [-0.12, -0.3], [-0.2, 0.05], [0.1, 0.25]].map(Q), 0.012 * k, sh) : "") : fillP(path([[0.7, -1.1], [0.1, -0.9], [0.0, 0], [0.2, 1.2], [0.8, 1.2]].map(Q)), col.s, 0.8);
    q += fillP(path(lump(...Q([-0.72, -0.35]), r * 0.55 * k, r * 0.85 * k, 5)), M.blush, 0.34 * C.warm); return form([E1], col, k, { lw: lw * 0.42, lt, sh: 0.02, inside: q });
  };
  const ears = { n: ear("ear", false), f: ear("earF", true) }; at.ear ??= P(g("ear").slice(0, 2), -0.05);
  // the skin, drawn for one set of colours: base, one hard shadow on the side away from the lamp, forehead shade, cheeks
  const id = uid("s"), skin = (c, warm) => {
    let q = `<use href="#${id}" fill="${F.rim ?? mix(c.f, c.s, 0.8)}"/>` + (F.rim ? `<use href="#${id}" x="${R1(0.018 * k * lt)}" y="0" fill="${mix(c.f, c.s, 0.8)}"/>` : "") + `<use href="#${id}" x="${R1(0.058 * k * lt)}" y="${R1(-0.03 * k)}" fill="${c.f}"/>`;
    q += C.shade(F, c, sk);
    for (const n of ["blN", "blF"]) { const p = g(n), z = Pf(p), rx = (C.child ? 0.092 : 0.078) * k * (n === "blF" ? lerp(1, 0.35, sm(0, 60, a)) : lerp(1, 0.75, sm(60, 100, a))), op = C.bl * Math.min(1.5, X.bl) * warm; if (a > 130 || op < 0.02) continue; q += fillP(path(lump(z[0], z[1], rx, 0.05 * k, seed + 4, 0.06, 9)), M.blush, op); if (C.child) q += fillP(path(lump(z[0], z[1], rx * 0.62, 0.032 * k, seed + 9, 0.08, 9)), M.blush, op * 0.7); else if (big && C.hatch) q += [-0.45, 0, 0.45].map((u) => stroke([[z[0] + (u - 0.12) * rx, z[1] + 0.02 * k], [z[0] + (u + 0.12) * rx, z[1] - 0.02 * k]], 0.0075 * k, mix(M.blush, M.lip, 0.5), 0.55 * op / C.bl)).join(""); }
    if (a < 112 && fine) { const m = g(lt * s > 0 ? "blF" : "blN"), z = 1 - (lt * s > 0 ? sm(25, 55, a) : 0); q += brush([[-0.055, -0.052], [0, -0.066], [0.06, -0.058]].map(([x, y]) => Pf([m[0] + x, m[1] + y])), [0.004, 0.018, 0.003].map((v) => v * k), c.l, 0.85 * z); }   // the lamp on the cheekbone
    const n = g("nose"); if (a < 104) q += C.child ? fillP(path(lump(...Pf([(n[2][0] + n[3][0]) / 2, n[3][1] - 0.014]), 0.05 * k * (1 - 0.3 * sm(50, 90, a)), 0.034 * k, 6, 0.08, 9)), M.blush, 0.4 * warm) : fillP(path([n[0], [n[1][0] + 0.004, n[1][1]], n[2], n[3], [n[3][0] - 0.022, n[3][1] - 0.02], [n[1][0] - 0.034, n[1][1] - 0.01]].map(Pf)), c.s, 0.6);
    return q; };
  // porcelain: the blood leaves the whole face at once (a front that climbed from the chin read as a paper mask)
  const pu = sm(0, 0.85, pc), pcol = pc > 0.01 ? { ...col, f: mix(col.f, M.porc, pu), s: mix(col.s, M.porcS, pu), l: mix(col.l, M.porcL, pu) } : col;
  let sh = skin(pcol, C.warm * (1 - sm(0, 0.5, pc)));
  let f = `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * 1.1)}" stroke-linejoin="round"/><use href="#${id}" x="${R1(lw * 0.25)}" y="${R1(lw * 0.25)}" fill="none" stroke="${INK}" stroke-width="${R1(lw)}"/><g clip-path="url(#${id}c)">${sh}</g>`;
  // features
  let fe = "", over = ""; const ey = {}, rain = clamp(o.rainEyes ?? 0), blink = C.noBlink ? 0 : clamp(o.blink ?? 0) * (1 - rain) * (1 - C.hole);
  if (show) {
    for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = g(n); ey[n] = Pf(e); if (n === "eyeN" ? a < 140 : a < 80) fe += eye(e, side, X, { ...F, blink, look: [clamp((o.look ? o.look[0] : X.lx) * s, -1, 1), clamp(o.look ? o.look[1] : X.ly, -1, 1)], C }); }
    if (a < 104) fe += nose(g("nose"), F, C);
    if (a < 125) fe += mouth(g("mouth"), X, talk, F, C);
    for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) if (n === "eyeN" ? a < 135 : a < 72) fe += brow(g(n), side, X, F, C, blink);
    if (C.crack > 0.01 && a < 125) fe += crack(g, F, C);
    if (a < 130) { if ((o.tear ?? 0) > 0.02) over += tears(g, F, o); if (rain > 0.02) over += eyeRain(g, F, o, rain, C); if ((o.wetFace ?? 0) > 0.02) over += wetArt(F, o, sk, C); }
    fe = clipped(path(S.map((p, i) => (i > 1 && i < 12 ? [p[0] + s * lw * 0.4, p[1]] : p))), fe + over);
  }
  if ((o.beads ?? 0) > 0.02 && a < 100) { const eN = g("eyeN"), eF = g("eyeF"), n = g("nose")[2], far = a < 40; C.beads = [[Pf([n[0] + 0.012, n[1] - 0.012]), 0.017, 0.0], [L2(S[12], S[a < 60 ? 10 : 11], 0.45), 0.026, 0.41, 1], ...(C.child ? [far ? [Pf([eF[0] + 0.165, eF[1] - 0.115]), 0.018, 0.7] : [Pf([eN[0] - 0.15, eN[1] - 0.115]), 0.018, 0.7]] : [])]; }
  Object.assign(at, { chin: S[12], mouth: Pf(g("mouth")), nose: Pf(g("nose")[2]), crown: F.P3([0, -0.5, -0.03]).slice(0, 2), neckTop: P(g("neck"), -0.05) }); at.eyeL = (s > 0 ? ey.eyeN : ey.eyeF) ?? at.crown; at.eyeR = (s > 0 ? ey.eyeF : ey.eyeN) ?? at.crown;
  logHead({ owner: o.owner ?? C.id, head: [o.x, o.y], rot: F.roll, headH: k, headW: 0.8 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([g("neck")[0], g("neck")[1] + 0.34], -0.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { skin: f, fe, ears, at, S };
}
function eye(e, side, X, q) {
  const [cx, cy, w, h, pr] = e, { Pf, k, C, a, lt, s: ms } = q, B = Math.max(q.blink, X.shut), adult = !C.child, up = h * 0.55 * X.open + h * 0.05, lo = h * 0.42 * (1 - X.low), arc = lerp(-0.4, X.arc, clamp(X.shut * 1.2)), big = k > 300, hole = C.hole;
  const base = (u) => (adult ? -0.09 : -0.07) * w * u * (1 - pr), c = (u, v) => [cx + side * u * w, cy + v];
  const U = pr > 0.5 ? [[-0.5, -0.35], [-0.38, -0.82], [-0.1, -1], [0.18, -0.82], [0.38, -0.4], [0.5, 0]] : adult ? [[-0.5, 0.18], [-0.33, -0.5], [-0.08, -0.94], [0.18, -0.95], [0.38, -0.52], [0.5, 0.02]] : [[-0.485, 0.12], [-0.39, -0.5], [-0.15, -0.95], [0.14, -1], [0.37, -0.68], [0.49, -0.04]], L = pr > 0.5 ? [[0.5, 0], [0.3, 0.55], [0, 0.95], [-0.3, 0.92], [-0.48, 0.5], [-0.5, -0.35]] : adult ? [[0.5, 0.02], [0.3, 0.6], [0.04, 0.95], [-0.24, 0.85], [-0.42, 0.5], [-0.5, 0.18]] : [[0.49, -0.04], [0.37, 0.56], [0.1, 0.96], [-0.22, 0.9], [-0.42, 0.56], [-0.485, 0.12]];
  const shut = (u) => base(u) + h * (0.16 - arc * 0.4 * (1 - 4.2 * u * u)), Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, shut(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + (v < 0 ? v * up : v * lo), shut(u), B)));
  const pts = [...Up, ...Lo.slice(1, -1)].map(Pf); pts[0][2] = 1; pts[5][2] = 1; const D0 = path(pts), lash = mix(M.lash, INK, 0.5); let s = "";
  if (a > 116) return stroke([Up[1], Up[3], Up[4], [Up[5][0] + 0.03, Up[5][1] - 0.01]].map(Pf), 0.024 * k);
  if (B < 0.93) {
    const el = (x, y, rx, ry, col, op) => { const p = Pf([x, y]); return oval(p[0], p[1], rx * k, ry * k, col, op); };
    let i = fillP(D0, mix(M.white, E.hole, sm(0.1, 0.8, hole)));
    if (hole < 0.98) {
      const v = 1 - hole, ir = C.iris * X.iris * Math.min(1, w / 0.15 + 0.2), sq = lerp(1, 0.6, pr), ix = cx + q.look[0] * (w * 0.5 - ir * 0.72 * sq) * 0.9, iy = cy - h * 0.03 + q.look[1] * h * 0.26, brown = C.irisC, gx = ms * lt;
      i += el(ix, iy, ir * sq, ir * 1.07, INK, 1) + el(ix, iy + ir * 0.08, ir * 0.84 * sq, ir * 0.86, mix(brown, E.hole, hole)) + el(ix, iy + ir * 0.44, ir * 0.56 * sq, ir * 0.38, mix(brown, M.skinS, 0.42), 0.75 * v) + el(ix, iy - ir * 0.02, ir * 0.5 * sq, ir * 0.54, E.hole);
      if (big && !adult) i += [-0.9, -0.45, 0, 0.45, 0.9].map((g) => stroke([Pf([ix + Math.sin(g) * ir * 0.58 * sq, iy + Math.cos(g) * ir * 0.56]), Pf([ix + Math.sin(g) * ir * 0.8 * sq, iy + Math.cos(g) * ir * 0.82])], 0.005 * k, mix(brown, M.skin, 0.5), 0.7 * v)).join("");
      i += fillP(path([...Up.map(Pf), ...[...Up].reverse().map(([x, y]) => Pf([x, y + h * 0.13]))]), C.col.s, 0.45 * v);
      i += el(ix + ir * 0.36 * sq * gx, iy - ir * 0.4, ir * 0.27 * sq, ir * 0.3, E.glint, v * C.glint) + el(ix - ir * 0.36 * sq * gx, iy + ir * 0.48, ir * 0.13 * sq, ir * 0.12, E.glint, 0.85 * v * C.glint);
      if (X.wet > 0.05) i += stroke(Lo.slice(1, 5).map(([x, y]) => Pf([x, y - h * 0.055])), 0.022 * k * X.wet, E.drop, 0.95 * v) + el(cx + side * w * 0.16, cy + base(0.16) + lo * 0.72, 0.012 * X.wet, 0.011 * X.wet, E.glint, v);
    }
    if (hole > 0.02) i += brush([...Up.slice(0, 5)].map(([x, y]) => Pf([x, y + h * 0.03])), [0.004, 0.012, 0.016, 0.012, 0.004].map((v) => v * k), M.porcD, 0.75 * hole);   // the thickness of the mask in the upper rim of the hole
    s += clipped(D0, i);
  }
  if (B < 0.97) s += brush(Lo.map(Pf), [0.012, 0.013, 0.01, 0.007, 0.006, 0.004].map((v) => v * k * C.lower), mix(mix(INK, C.col.s, 0.25), M.porcD, 0.5 * hole));
  if (hole > 0.3 && k > 130) s += brush(Lo.slice(0, 5).map(([x, y]) => Pf([x, y + 0.014])), [0.003, 0.009, 0.011, 0.009, 0.003].map((v) => v * k), M.porcS, hole);
  if (big && B < 0.6 && pr < 0.6) s += stroke(Lo.slice(1, 5).map(([x, y]) => Pf([x, y + 0.02])), 0.006 * k, C.col.s, 0.85 * (1 - hole));
  const v5 = Up[5][1] - cy, wing = pr > 0.5 ? [] : [c(0.515, v5 - 0.002), c(0.53 + 0.03 * B, v5 - 0.004 - 0.012 * B)], lk = C.lid * (1 - 0.32 * hole);
  s += brush([...Up, ...wing].map(Pf), (pr > 0.5 ? [0.011, 0.02, 0.025, 0.026, 0.022, 0.012] : [0.007, 0.015, 0.022, 0.026, 0.026, 0.021, 0.01, 0.003]).map((v) => v * k * lk), lash);
  if (pr <= 0.6 && C.lash * (1 - hole) > 0.1) for (const [u, dx, dy] of B > 0.5 ? [[0.22, 0.02, 0.022], [0.36, 0.034, 0.016], [0.47, 0.044, 0.002]] : [[0.41, 0.03, -0.016], [0.49, 0.036, -0.006]]) { const j = u < 0.38 ? lerp(3, 4, (u - 0.16) / 0.22) : lerp(4, 5, (u - 0.38) / 0.12), i0 = Math.min(4, Math.floor(j)), p = [lerp(Up[i0][0], Up[i0 + 1][0], j - i0), lerp(Up[i0][1], Up[i0 + 1][1], j - i0)]; s += brush([p, [p[0] + side * dx * 0.6, p[1] + dy * 0.5], [p[0] + side * dx, p[1] + dy]].map(Pf), [0.013, 0.009, 0.002].map((v) => v * k * C.lash * (1 - hole)), lash); }
  if (X.open > 0.6 && B < 0.5 && pr < 0.6) s += stroke(U.slice(1, 5).map(([u, v]) => Pf(c(u, base(u) + v * up - (adult ? 0.02 : 0.024)))), 0.0085 * k, mix(mix(C.col.s, INK, 0.15), M.porcS, hole), 0.9);
  return s;
}
function brow(e, side, X, F, C, B) {
  const [cx, cy, w] = e, { Pf, k } = F, f = w / C.feat.eyeN[0][2], h = C.hole, p = (x, y, l) => Pf([cx + side * x * f, cy + y + C.by - l * 0.9 - Math.max(0, X.open - 1) * 0.03 + Math.max(B, X.shut) * 0.014]), kn = X.kn, m = C.child ? h : 1;
  const G = [[0.125, -0.1], [0.062, -0.13], [-0.028, -0.13], [-0.098, -0.11]], K = [[0.118, -0.088], [0.05, -0.126], [-0.03, -0.12], [-0.09, -0.086]], q = G.map((v, i) => [lerp(v[0], K[i][0], m), lerp(v[1], K[i][1], m)]);
  const L = [p(...q[0], X.bo), p(...q[1], X.bo * 0.6 + X.bi * 0.2 + X.ba), p(...q[2], X.bi * 0.6 + X.bo * 0.2 + X.ba), p(q[3][0] - kn, q[3][1], X.bi)];
  let s = brush(L, [0.004, 0.0165, 0.024, 0.017].map((v, i) => v * k * lerp(C.browW, [1, 0.7, 0.62, 0.7][i] * 0.9, C.child ? h : 0)), mix(M.hairK, M.hairKS, 0.5)); if (kn > 0.012 && k > 200 && F.a < 60) s += stroke([[-0.112, -0.14], [-0.105, -0.115], [-0.109, -0.09]].map(([x, y]) => Pf([cx + side * x * f, cy + y + C.by - X.bi * 0.4])), 0.008 * k * clamp(kn * 40), C.col.s, 1 - h); return s;
}
function nose(p, F, C) {
  const { Pf, k, a } = F, h = C.hole, c = mix(mix(C.col.s, INK, 0.62), M.porcD, h); let s = "";
  if (C.child && h > 0.05 && a < 60) s += fillP(path([[p[0][0] + 0.02, p[0][1] - 0.12], [p[1][0] + 0.022, p[1][1] - 0.02], [p[2][0] + 0.004, p[2][1]], p[3], [p[3][0] + 0.02, p[3][1] - 0.04]].map(Pf)), M.porcS, 0.6 * h);
  const q = C.child && a < 24 ? p.slice(1).map(([x, y], i) => [x + [0.012, 0, 0][i] * (1 - a / 24), y]) : p; s += brush(q.map(Pf), (q.length === 3 ? [0.003, 0.012, 0.009] : [0.003, C.child ? 0.008 : 0.006, 0.015, 0.009]).map((v) => v * k * (1 - 0.45 * sm(70, 88, a))), c);
  if (k > 200 && a < 60) { const n = p[3]; s += stroke([[n[0] - 0.028, n[1] - 0.028], [n[0] - 0.038, n[1] - 0.012], [n[0] - 0.026, n[1] + 0.002]].map(Pf), 0.008 * k, c, C.child ? 0.5 : 0.9) + stroke([[n[0] + 0.036, n[1] + 0.012], [n[0] + 0.004, n[1] + 0.02], [n[0] - 0.02, n[1] + 0.012]].map(Pf), 0.012 * k, mix(C.col.s, M.porcS, h), 0.6); }
  return s;
}
function mouth(m, X, talk, F, C) {
  const { Pf, k, lw } = F, [cx, cy, wn, wf] = m, h = C.hole, rd = clamp(X.mr + sm(0.55, 0.95, talk) * 0.5 * (1 - sm(0, 0.12, X.mo))), mo = X.mo * (1 - 0.35 * talk) + talk * lerp(0.062, 0.03, h) + 0.4 * X.mo * talk, wide = X.mw * (1 - talk * 0.2 * (1 - Math.min(1, X.mo * 3))), N = 9, up = [], lo = [], bow = X.ms * 0.036 * (1 + 0.4 * sm(0.06, 0.2, mo)), smile = clamp(X.ms - 0.4), share = lerp(0.36 + 0.14 * rd, 0.08, smile), dark = mix(INK, M.lip, C.child ? 0.5 : 0.22), pw = lerp(lerp(0.62, 0.5, rd), 0.36, X.sq), skS = mix(C.col.s, M.porcS, h);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, ac = 1 - u * u, y = cy + X.my + bow * (ac * 2 - 1) - X.sk * (u > 0 ? 0.036 * u * u : -0.008 * u) * (F.s > 0 ? 1 : 1); up.push([x, y - Math.pow(Math.max(0, ac), pw) * mo * share - (mo > 0.01 && smile < 0.1 ? 0.005 * Math.exp(-((Math.abs(u) - 0.28) ** 2) * 30) : 0)]); lo.push([x, y + Math.pow(Math.max(0, ac), lerp(pw, 0.42, smile * 0.6)) * mo * (1 - share)]); }
  let s = ""; const lipC = mix(mix(M.lip, C.col.f, C.child ? 0.45 * (1 - h) : 0.25), M.porc, 0.18 * h), lips = Math.max(h, C.child ? 0 : 1);
  if (lips > 0.05) { // the mask's mouth: two soft closed lips
    const A = up.map(([x, y], i) => { const u = i / (N - 1) * 2 - 1; return [x, y - 0.024 * (1 - Math.abs(u)) ** 0.7 * (1 - 0.45 * Math.exp(-(u * u) * 40))]; }), B = lo.map(([x, y], i) => { const u = i / (N - 1) * 2 - 1; return [x, y + 0.038 * Math.max(0, 1 - (u / 0.82) ** 2) ** 0.6]; }).slice(1, -1).reverse(); s += fillP(path([...A, ...B].map((p, i) => { const z = Pf(p); return i === 0 || i === N - 1 ? [...z, 1] : z; })), lipC, 0.9 * lips); if (k > 200) s += stroke(B.slice(2, 5).map(([x, y]) => Pf([x, y - 0.014])), 0.009 * k, mix(lipC, M.porcL, 0.5), 0.7 * lips); }
  if (mo > 0.008) {
    const L = [...up, ...lo.slice(1, -1).reverse()].map(Pf); if (rd < 0.6) { L[0][2] = 1; L[N - 1][2] = 1; } const d = path(L); let i = "";
    if (mo > 0.035) { const c = Pf([cx + (wf - wn) * 0.3 * wide, cy + X.my - bow * 0.2 + mo * (1 - share) * 1.02]), tw = (wn + wf) * 0.37 * wide * k; i += fillP(path(lump(c[0], c[1], tw, mo * 0.36 * k, 4, 0.05)), M.lip) + (mo > 0.12 && k > 180 ? stroke([[c[0], c[1] - mo * 0.24 * k], [c[0] + 0.002 * k, c[1] - mo * 0.02 * k]], 0.01 * k, dark, 0.5) : ""); }
    if (mo > (C.child ? 0.03 : 0.055)) { const th = Math.min(0.034, mo * 0.24) * (0.45 + 0.55 * X.teeth), q = up.slice(1, N - 1), low = q.map(([x, y], j) => [x, y + th * Math.sin(Math.PI * clamp((j + 0.9) / (q.length + 0.8))) ** 0.45]); i += fillP(path([...up.map(Pf), ...low.reverse().map(Pf)]), M.white); }
    s += fillP(d, mix(dark, E.hole, h)) + clipped(d, i) + lineP(d, lw * 0.6);
    if (k > 150 && lips < 0.5) s += stroke([[-0.42, 0.024], [0, 0.034], [0.42, 0.024]].map(([u, v]) => Pf([cx + u * (u < 0 ? wn : wf) * wide, lo[4][1] + v])), 0.012 * k, C.col.s, 0.75);
  } else {
    const th = 0.0205 * k * (1 - 0.15 * X.press) * (1 - 0.25 * lips); s += brush(up.map(Pf), [0.25, 0.62, 0.85, 1, 0.9, 1, 0.85, 0.62, 0.25].map((v) => v * th), mix(M.lip, INK, 0.62)); if (lips < 0.5) s += stroke([[-0.36, 0.044], [0, 0.052], [0.36, 0.044]].map(([u, v]) => Pf([cx + u * (u < 0 ? wn : wf) * wide, cy + X.my + Math.max(0, bow) + v])), 0.012 * k, C.col.s, 0.8);
    if (X.press > 0.3) s += [-1, 1].map((g) => { const w = g < 0 ? wn : wf; return w < 0.03 ? "" : stroke([[cx + g * w * (wide + 0.12), cy + X.my - bow - 0.022], [cx + g * w * (wide + 0.22), cy + X.my - bow], [cx + g * w * (wide + 0.12), cy + X.my - bow + 0.024]].map(Pf), 0.011 * k * X.press, mix(C.col.s, INK, 0.25)); }).join("");
  }
  if (X.ms > 0.42 || X.sk > 0.3) s += [[-1, wn], [1, wf]].map(([g, w]) => { const y = cy + X.my - bow - (g > 0 ? 0.036 * X.sk : -0.008 * X.sk), z = Math.max(sm(0.42, 0.6, X.ms), g > 0 ? X.sk : 0); return w < 0.03 || (X.sk > 0.3 && g < 0) ? "" : stroke([[cx + g * (w * wide + 0.006), y - 0.022], [cx + g * (w * wide + 0.018), y], [cx + g * (w * wide + 0.008), y + 0.02]].map(Pf), 0.0105 * k, mix(skS, INK, 0.35), z); }).join("");
  return s;
}
// ONE crack over HER right cheek: from under the eye to the jaw, with one short branch
function crack(g, F, C) {
  const her = F.s > 0 ? "eyeN" : "eyeF", sd = F.s > 0 ? -1 : 1; if (her === "eyeF" && F.a > 55) return ""; const [cx, cy, w, h] = g(her), q = (x, y) => F.Pf([cx + sd * x * w, cy + h * 0.42 + y]), k = F.k;
  const L = [q(0.2, 0.012), q(0.29, 0.055), q(0.19, 0.092), q(0.28, 0.142), q(0.22, 0.186), q(0.33, 0.24), q(0.27, 0.3)], n = L.length - 1, u = C.crack * n, on = L.slice(0, Math.floor(u) + 1), i = Math.floor(u); if (i < n) on.push([0, 1].map((j) => lerp(L[i][j], L[i + 1][j], u - i))); if (on.length < 2) return "";
  const cut = (P) => P.map((p) => [p[0], p[1], 1]), W = (m) => [0.0105, 0.0085, 0.01, 0.0085, 0.009, 0.007, 0.003].slice(0, m).map((v) => v * k); let s = brush(cut(on.map(([x, y]) => [x + 0.007 * k, y + 0.003 * k])), W(on.length), M.porcL, 0.9) + brush(cut(on), W(on.length), mix(M.porcD, INK, 0.7));
  if (C.crack > 0.6) { const z = sm(0.6, 1, C.crack), a = q(0.28, 0.142), b = q(0.45, 0.16), c = q(0.56, 0.2); s += brush(cut([a, [lerp(a[0], b[0], z), lerp(a[1], b[1], z)], [lerp(a[0], c[0], z), lerp(a[1], c[1], z)]]), [0.008, 0.006, 0.002].map((v) => v * k), mix(M.porcD, INK, 0.65)); } return s;
}
const dropD = (p, r, k) => path([[0, -1.8, 1], [0.55, -0.55], [0.95, 0.25], [0.55, 1], [0, 1.12], [-0.55, 1], [-0.95, 0.25], [-0.55, -0.55]].map(([x, y, c]) => (c ? [p[0] + x * r * k, p[1] + y * r * k, 1] : [p[0] + x * r * k, p[1] + y * r * k])));
const dropArt = (p, r, k, lw) => { const d = dropD(p, r, k); return fillP(d, E.drop) + oval(p[0] - r * 0.3 * k, p[1] + r * 0.2 * k, r * 0.28 * k, r * 0.4 * k, E.glint) + lineP(d, Math.max(1.2, lw * 0.3), mix(INK, E.drop, 0.35)); };
// rain on a face that is not crying: [point, radius in hh, phase, 1 = falls free]. Each bead swells where it hangs, lets go and is gone; the next one starts small
const L2 = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
function beadArt(F, o, list = []) {
  const { k } = F, u = clamp(o.beads ?? 0), t = o.t ?? 0; let s = ""; if (u <= 0.02) return s;
  for (const [p, r0, ph, free] of list) { const T = 2.3 + 0.9 * hash(ph * 17 + 2), c = (t / T + ph) % 1, off = clamp((c - 0.88) / 0.12), r = r0 * u * sm(0, 0.55, c) * (1 - sm(0.45, 1, off)); if (r > 0.004) s += dropArt([p[0], p[1] + r * 0.9 * k + off * off * (free ? 0.42 : 0.05) * k], r, k, F.lw * 0.8); }
  return s;
}
// tears over both cheeks, a drop runs down each
function tears(g, F, o) {
  const { Pf, k, a } = F, u = clamp(o.tear), t = o.t ?? 0; let s = "";
  for (const [n, sd, ph] of [["eyeN", 1, 0], ["eyeF", -1, 0.43]]) {
    if (n === "eyeF" && a > 62) continue; const [cx, cy, w, h] = g(n), S5 = sample([[-0.1 * w, h * 0.4], [-0.2 * w, h * 0.9], [-0.3 * w, h * 1.5], [-0.3 * w, h * 2.1], [-0.16 * w, h * 2.7]].map(([x, y]) => [cx + x * sd, cy + y]), 4), at = (v) => { const j = clamp(v) * (S5.length - 1), i = Math.min(S5.length - 2, Math.floor(j)); return [lerp(S5[i][0], S5[i + 1][0], j - i), lerp(S5[i][1], S5[i + 1][1], j - i)]; }, L = clamp(u * 1.35 - ph * 0.3); if (L < 0.03) continue;
    const N = 7, T = Array.from({ length: N }, (_, i) => Pf(at(L * i / (N - 1)))); s += brush(T, T.map((_, i) => (0.015 + 0.009 * Math.sin(i * 1.9 + ph * 9)) * k), E.drop, 0.8) + stroke(T.slice(1, 5).map(([x, y]) => [x - 0.003 * k, y]), 0.006 * k, E.glint);
    const c = ((t * 0.62 + ph) % 1), r = 0.022 * sm(0, 0.15, c) * (1 - sm(0.9, 1, c)); if (r > 0.003) s += dropArt(Pf(at(sm(0.12, 0.92, c) * L)), r, k, F.lw);
  }
  return s;
}
// rain runs over the open eyes: thin threads from the brow over the lid, the eye and the cheek
function eyeRain(g, F, o, u, C) {
  const { Pf, k, a } = F, t = o.t ?? 0; let s = "";
  for (const [n, sd, ph] of [["eyeN", -1, 0], ["eyeF", 1, 0.37]]) { if (n === "eyeF" && a > 62) continue; const [cx, cy, w, h] = g(n);
    for (const [x0, v, q, wd, st] of (sd < 0 ? [[-0.1, 1.0, 0, 1, 0.056], [0.27, 0.78, 0.45, 0.7, 0.04]] : [[0.06, 0.9, 0.3, 0.95, 0.047], [-0.26, 1.1, 0.8, 0.65, 0.036]])) { const L = Array.from({ length: 10 }, (_, i) => { const y = -0.15 + st * i; return Pf([cx + sd * w * (x0 + 0.1 * Math.sin(i * 0.8 + q * 9 + t * 0.9) + 0.012 * i * (q > 0.5 ? 1 : -1)), cy + y + 0.0 * h]); }), W = L.map((_, i) => 0.011 * wd * k * (0.35 + 0.65 * Math.sin(Math.PI * clamp((i + 1) / 10)) + 0.35 * Math.sin(i * 1.7 - t * 9 + q * 8)) * u); s += brush(L, W, C.hole > 0.5 ? mix(M.porcS, E.drop, 0.45) : E.drop, 0.78 - 0.2 * C.hole) + (C.hole > 0.5 ? "" : brush(L.map(([x, y]) => [x - 0.003 * k, y]), W.map((v2, i) => v2 * (Math.sin(i * 1.7 - t * 9 + q * 8) > 0.2 ? 0.55 : 0)), E.glint, 0.95));
      const c = ((t * v + q + ph) % 1), j = c * 9, i = Math.min(8, Math.floor(j)), p = [lerp(L[i][0], L[i + 1][0], j - i), lerp(L[i][1], L[i + 1][1], j - i)], r = 0.015 * wd * u * sm(0, 0.12, c) * (1 - sm(0.85, 1, c)); if (r > 0.003 && k > 120) s += dropArt(p, r, k, F.lw * 0.8); } }
  void C; return s;
}
function wetArt(F, o, sk, C) {
  const { Pf, k, a } = F, u = clamp(o.wetFace), t = o.t ?? 0; let s = ""; const x0 = lerp(sk[16][0], sk[14][0], 0.5), x1 = lerp(sk[4][0], sk[9][0], 0.4), n = Math.round(3 + 5 * u); void a; void C;
  for (let i = 0; i < n; i++) { const h = hash(i * 7.3 + 1), h2 = hash(i * 3.1 + 5), side = i % 2, X = side ? lerp(x1 - 0.02, lerp(x0, x1, 0.64), h) : lerp(x0 + 0.03, lerp(x0, x1, 0.36), h), y0 = lerp(-0.22, 0.12, h2), len = 0.24 + 0.2 * h, v = 0.26 + 0.3 * h2, c = ((t * v + h) % 1), at = (q) => Pf([X + 0.016 * Math.sin(q * 5 + i), y0 + len * q]), q1 = sm(0.05, 0.95, c), fade = 1 - sm(0.86, 1, c), T = [0, 0.25, 0.5, 0.75, 1].map((q) => at(lerp(Math.max(0, q1 - 0.62), q1, q))); s += brush(T, [0.002, 0.005, 0.007, 0.009, 0.011].map((z) => z * k), E.drop, 0.75 * fade); const r = (0.013 + 0.007 * h) * sm(0, 0.08, c) * fade; if (r > 0.003) s += dropArt(at(q1), r, k, F.lw * 0.8); }
  for (let i = 0; i < 4 * u; i++) { const h = hash(i * 5.9 + 2), p = Pf([lerp(x0 + 0.05, x1 - 0.05, hash(i * 2.7)), lerp(0.1, 0.4, h)]); s += oval(p[0], p[1], 0.008 * k, 0.01 * k, E.drop, 0.9); } return s;
}

// ================================================================== hair and cloth on a real round head. phi 0 = front, + = screen right at yaw 0, 180 = back
const HR = { rx: 0.42, ry: 0.462, rz: 0.465, cy: -0.04, cz: -0.055 };
function hairPt(R, phi, v, hem, flare = 0.14, lift = 0) {   // v 0 (whorl) .. 1 (hem at height hem); flare = how far the hem stands off
  const low = Math.max(0, hem - R.cy), arc = R.ry * 1.45, thM = hem < R.cy ? Math.acos(clamp((R.cy - hem) / R.ry)) : Math.PI / 2, L = arc * thM / (Math.PI / 2) + low, l = v * L, a = arc * thM / (Math.PI / 2), f = phi * D; let r, y;
  if (l < a || low <= 0) { const th = Math.min(1, l / a) * thM; r = Math.sin(th); y = R.cy - R.ry * Math.cos(th); } else { const u = (l - a) / Math.max(1e-6, low); y = R.cy + (l - a); r = 1 + flare * Math.sin(Math.min(1, u) * Math.PI * 0.5) * (low / 0.46); }
  r *= 1 + lift; return [Math.sin(f) * R.rx * r, y, R.cz * (l < a ? Math.min(1, r * 1.2) : 1) + Math.cos(f) * R.rz * r];
}
function lockArt(F, R, L, sway, twist) {
  const N = L.n ?? 8, A = [], B = [], C = []; let dep = 0;
  for (let i = 0; i <= N; i++) { const v = i / N, prof = (L.root ?? 1) * (v < 0.3 ? 0.75 + 0.83 * v : 1) * (1 - (1 - (L.tip ?? 0.7)) * clamp((v - (L.tp ?? 0.72)) / (1 - (L.tp ?? 0.72))) ** 1.25), w = L.w * prof, e = v * v, off = [sway[0] * e * F.k, sway[1] * e * F.k], q = (g) => F.P3(hairPt(R, L.phi + g + (L.curl ?? 0) * v * v, v, L.hem + (L.cut ?? 0) * g / L.w, L.flare, L.lift ?? 0), twist * e, off); A.push(q(-w)); B.push(q(w)); const c = q(0); C.push(c); if (i >= N * 0.5) dep += c.d; }
  const O = [...A.map((p) => [p[0], p[1]]), ...B.reverse().map((p) => [p[0], p[1]])]; O.splice(N, 2, [(O[N][0] + O[N + 1][0]) / 2, (O[N][1] + O[N + 1][1]) / 2, 1]); return { d: path(O), depth: dep / (N * 0.5 + 1), C, L };
}
function locksSvg(F, list, seed = 1) {   // one inked mass, then each lock with its own thin edge, strands and shine
  if (!list.length) return ""; const { k, lw } = F, id = uid("h"), fine = k > 150; list.sort((a, b) => a.depth - b.depth);
  let s = `<g fill="${M.hairKS}" stroke="${M.hairKS}" stroke-width="${R1(lw * 1.05)}" stroke-linejoin="round">${list.map((l, i) => `<path id="${id}${i}" d="${l.d}"/>`).join("")}</g>`;
  list.forEach((l, i) => { s += `<use href="#${id}${i}" fill="${mix(M.hairK, M.hairKS, 0.55)}" stroke="${mix(M.hairKS, INK, 0.5)}" stroke-width="${R1(lw * 0.42)}"/>`; if (!fine || l.depth < -0.12) return; const h = hash(i * 3.1 + seed + l.L.phi), n = l.C.length, a = l.C.slice(Math.round(n * (l.L.g === "fringe" ? 0.45 : 0.3)), Math.round(n * (0.72 + 0.24 * h))); if (a.length > 2) s += stroke(a.map((p) => [p[0] + 0.012 * (h - 0.5) * k, p[1]]), (0.008 + 0.013 * h) * k * clamp(l.depth * 5 + 0.4, 0.2, 1), M.hairKL, 0.55 + 0.4 * h); });
  return s;
}
const table = (T, f) => { const x = Math.abs(((f + 540) % 360) - 180); let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], sm(0, 1, (x - T[i][0]) / (T[i + 1][0] - T[i][0]))); };

// ================================================================== KIYO
const LOCKS = (() => { const L = [], lock = (g, phi, w, hem, o) => L.push({ g, phi, w, hem, cut: 0, ...o });
  for (const [phi, w, hem, c] of [[-58, 17, 0.0, -5], [-46, 18, -0.14, 5], [-34, 19, -0.2, -9], [-20, 19, -0.17, -9], [-7, 18, -0.21, -10], [5, 17, -0.11, 9], [18, 19, -0.2, 10], [32, 19, -0.17, 8], [46, 18, -0.17, -5], [58, 17, 0.02, 5]]) lock("fringe", phi, w, hem, { tip: 0.02, tp: 0.5, n: 6, flare: 0, curl: c });
  for (const [phi, w, hem, c] of [[-63, 6, 0.2, 3], [-69, 6, 0.33, 5], [62, 6, 0.24, -3], [69, 6, 0.31, -5]]) lock("side", phi, w, hem, { tip: 0.03, tp: 0.42, flare: 0.03, curl: c * 1.5, n: 9 });
  for (let i = 0; i < 13; i++) { const phi = 87 + i * 15.5, h = hash(i * 3.7), e = Math.abs(phi - 180) / 90; lock("back", phi > 180 ? phi - 360 : phi, 17, 0.27 + 0.13 * h, { tip: 0.02, tp: 0.45, flare: 0.05 + 0.12 * e * e, curl: 30 * (hash(i * 5.3) - 0.5) - 14 * Math.sign(180 - phi) * e, n: 6 }); }
  return L; })();
// the headscarf: a triangle of cotton over the crown. Its front edge lies over the forehead, runs down before the ears, stands off in a corner there and goes round to the knot at the nape
const SR = { rx: 0.445, ry: 0.482, rz: 0.487, cy: -0.055, cz: -0.052 };
const HEM = [[0, -0.405], [22, -0.385], [40, -0.315], [56, -0.205], [70, -0.09], [84, 0.0], [102, 0.09], [135, 0.23], [180, 0.34]], OFF = [[0, 0.012], [50, 0.01], [75, 0.02], [100, 0.035], [180, 0.0]];
const cloth = (phi, v) => { const hem = table(HEM, phi) + 0.006 * Math.sin(phi * 0.21), e = sm(0.62, 1, v) ** 1.4; return hairPt(SR, phi, v, hem, 0, table(OFF, phi) * e + 0.012 * Math.sin(phi * 0.13 + 1) * e); };
function scarfArt(F, o, g, hc) {
  const { k, P3, lt, lw, a } = F, y0 = F.yaw, c = { f: M.scarf, s: M.scarfS, l: M.scarfL }, t = o.t ?? 0, lim = 91, N = 26, hem = Array.from({ length: N + 1 }, (_, i) => P3(cloth(-y0 - lim + 2 * lim * i / N, 1)).slice(0, 2)), side = (p, up) => { const L = [0.9, 0.78, 0.64, 0.5, 0.36].map((v) => P3(cloth(p, v)).slice(0, 2)); return up ? L : L.reverse(); };
  const ring = []; for (let p = -180; p < 180; p += 9) for (const v of [0, 0.12, 0.24, 0.36, 0.46, 0.55, 0.64]) { const q = P3(cloth(p, v)); if (q.d > -0.05) ring.push(q.slice(0, 2)); } const dome = (() => { const h = hull(ring); let l = 0, r = 0; h.forEach((p, i) => { if (p[0] < h[l][0]) l = i; if (p[0] > h[r][0]) r = i; }); const up = [], walk = (s) => { const o = []; for (let i = l; ; i = (i + s + h.length) % h.length) { o.push(h[i]); if (i === r) break; } return o; }, A = walk(1), B = walk(-1), my = (L) => L.reduce((q, p) => q + p[1], 0) / L.length; up.push(...(my(A) < my(B) ? A : B)); return a > 125 ? h : [...up, ...hem.filter((p) => p[0] > h[l][0] && p[0] < h[r][0]).sort((p, q) => q[0] - p[0])]; })(), cor = (p, i, L) => (i === 0 || i === L.length - 1 ? [...p, 1] : p), patch = [...hem.map(cor), ...side(-y0 + lim, true), P3(cloth(0, 0.1)).slice(0, 2), ...side(-y0 - lim, false)];
  // folds: they run from the front edge back to the knot
  const vis = (L) => { const q = L.map(([p, v]) => P3(cloth(p, v))); return q.every((z) => z.d > -0.02) ? q.map((z) => z.slice(0, 2)) : null; }; let ins = "";
  const dk = mix(c.s, INK, 0.18), F1 = [[[20, 0.62], [55, 0.66], [92, 0.72], [128, 0.8]], [[46, 0.78], [72, 0.8], [104, 0.83], [138, 0.88]], [[8, 0.36], [58, 0.46], [104, 0.6], [150, 0.8]], [[72, 0.92], [96, 0.9], [120, 0.92], [148, 0.95]], [[150, 0.42], [160, 0.6], [168, 0.76], [174, 0.9]]];
  for (const sd of [-1, 1]) F1.forEach((L, i) => { const q = vis(L.map(([p, v]) => [sd * p + (sd > 0 ? 3 : 0), v + (sd > 0 ? 0.03 : 0)])); if (!q) { const h = vis(L.slice(0, 3).map(([p, v]) => [sd * p, v])) ?? vis(L.slice(1).map(([p, v]) => [sd * p, v])); if (h) ins += stroke(h, 0.013 * k, dk, 0.75); return; } ins += brush(q, [0.004, 0.013, 0.02, 0.012].map((v) => v * k * (i % 2 ? 0.8 : 1)), dk, 0.75) + (k > 130 ? brush(q.map(([x, y]) => [x, y - 0.018 * k]), [0.002, 0.01, 0.012, 0.004].map((v) => v * k), c.l, 0.9) : ""); });
  // the shade under the folds at the side, the turned hem
  for (const sd of [-1, 1]) { const q = vis([[sd * 58, 0.72], [sd * 78, 0.8], [sd * 98, 0.84], [sd * 104, 0.97], [sd * 88, 0.98], [sd * 70, 0.96]]); if (q) ins += fillP(path(q), c.s, 0.42); }
  const hl = Array.from({ length: 21 }, (_, i) => [-y0 - 84 + 168 * i / 20, 0.945]).map(([p, v]) => P3(cloth(p, v)).slice(0, 2)); ins += lineP(path(hl, false), Math.max(1.6, 0.0085 * k), dk, 0.85);
  const top = [-50, -25, 0, 25].map((p) => P3(cloth(-y0 + p + lt * 28, 0.3 + 0.08 * Math.cos(p * D))).slice(0, 2)); ins += brush(top, [0.004, 0.026, 0.03, 0.005].map((v) => v * k), c.l);
  const shell = form([poly(dome), path(patch)], c, k, { lt, sh: 0.05, lw: lw * 0.8, rim: F.rim, inside: ins });
  // knot, two ends, the third corner: at the nape, in front of or behind the head by their own depth
  const kn = [0, 0.32, -0.525], sw = (u, i) => [(g.sway[0] * 1.5 * u * u + 0.018 * Math.sin(t * 2.1 + i * 1.7) * u) * k, (g.sway[1] * 1.6 * u * u + 0.012 * Math.sin(t * 2.7 + i) * u) * k], tail = (sd, i) => {
    const C0 = [[0, 0, 0], [0.15, 0.015, 0.0], [0.3, 0.05, 0.05], [0.41, 0.17, 0.1]].map(([x, y, z]) => [kn[0] + sd * x, kn[1] + y, kn[2] + z]), q = (j, dy, dx = 0) => P3([C0[j][0] + sd * dx, C0[j][1] + dy, C0[j][2]], g.twist * j / 3, sw(j / 3, i)), T = [q(0, -0.03), q(1, -0.055), q(2, -0.085), q(3, -0.12, 0.03), q(3, 0.12, -0.05), q(2, 0.075), q(1, 0.045), q(0, 0.03)], d = path(T.map((p, j) => (j === 3 || j === 4 ? [p[0], p[1], 1] : p.slice(0, 2)))), m = [q(1, 0), q(2, 0.0), q(3, 0.02, -0.03)].map((p) => p.slice(0, 2));
    return { d: q(2, 0).d, svg: form([d], c, k, { lt, sh: 0.022, lw: lw * 0.7, rim: F.rim, inside: stroke(m, 0.014 * k, dk, 0.8) + stroke([q(2, 0.045), q(3, 0.07, -0.04)].map((p) => p.slice(0, 2)), 0.01 * k, dk, 0.6) }) }; };
  // the corners of the triangle: they come out from under the shell behind the ear and stand off a little, soft
  const flap = (sd) => { const q = (x, y, z, u = 0) => P3([sd * x, y, z], g.twist * 0.4 * u, sw(0.55 * u, 4 + sd)), T = [q(0.33, -0.36, -0.06), q(0.44, -0.2, -0.07), q(0.52, -0.07, -0.1, 0.5), q(0.615, 0.075, -0.15, 1), q(0.52, 0.12, -0.2, 0.9), q(0.36, 0.17, -0.3, 0.6), q(0.16, 0.26, -0.42), q(0.2, -0.1, -0.4)], m = [q(0.4, -0.16, -0.12), q(0.47, 0.02, -0.14, 0.5), q(0.555, 0.06, -0.165, 0.9)], m2 = [q(0.3, -0.04, -0.28), q(0.4, 0.02, -0.24, 0.4), q(0.49, 0.07, -0.2, 0.7)];
    return { d: T[3].d, svg: form([path(T.map((p, j) => (j === 3 ? [p[0], p[1], 1] : p.slice(0, 2))))], c, k, { lt, sh: 0.045, lw: lw * 0.8, rim: F.rim, inside: stroke(m.map((p) => p.slice(0, 2)), 0.016 * k, dk, 0.8) + stroke(m2.map((p) => p.slice(0, 2)), 0.013 * k, dk, 0.7) + stroke([T[1], T[2], T[3]].map((p, j) => [p[0] - sd * F.s * 0 - (p[0] - T[5][0]) * 0.06, p[1] + 0.012 * k * j]), 0.012 * k, c.l, 0.9) }) }; };
  const FL = [flap(-1), flap(1)], flB = FL.filter((q) => q.d < 0.02), flF = FL.filter((q) => q.d >= 0.02);
  const T = [tail(-1, 0), tail(1, 1)], K = P3(kn), kr = 0.062 * k, knot = form([path(lump(K[0], K[1], kr * lerp(0.75, 1, Math.abs(Math.cos(y0 * D))), kr * 0.92, 3, 0.09, 8))], c, k, { lt, sh: 0.02, lw: lw * 0.7, inside: stroke([[K[0] - kr * 0.5, K[1] - kr * 0.5], [K[0] + kr * 0.05, K[1]], [K[0] - kr * 0.2, K[1] + kr * 0.6]], 0.012 * k, dk, 0.8) });
  const third = (() => { const q = (x, y, z, u) => P3([x, y, z], 0, sw(u, 2)).slice(0, 2), L = [q(-0.2, 0.28, -0.46, 0), q(0.2, 0.28, -0.46, 0), q(0.13, 0.46, -0.5, 0.5), q(0.02, 0.64, -0.47, 1), q(-0.12, 0.46, -0.5, 0.5)]; return form([path(L.map((p, i) => (i < 2 || i === 3 ? [...p, 1] : p)))], c, k, { lt, sh: 0.03, lw: lw * 0.7, inside: stroke([L[2], [lerp(L[2][0], L[4][0], 0.5), lerp(L[2][1], L[4][1], 0.5) + 0.02 * k], L[4]], 0.011 * k, dk, 0.6) }); })();
  const behind = K.d > 0.02, far = T.filter((q) => q.d < 0), near = T.filter((q) => q.d >= 0);
  void hc; void a; return { back: (behind ? "" : third) + far.map((q) => q.svg).join("") + (behind ? "" : knot) + flB.map((q) => q.svg).join(""), front: flF.map((q) => q.svg).join("") + shell + (behind ? third : "") + near.map((q) => q.svg).join("") + (behind ? knot : ""), pts: ring.concat(hem), top: P3(cloth(0, 0)).slice(0, 2), knot: K.slice(0, 2) };
}
export function kiyoHead(o = {}) {
  const pc = clamp(o.porcelain ?? 0), t = o.t ?? 0, seed = o.seed ?? 3, X0 = expression(KIYO_EXPR, o.expr, "kiyo"), m = sm(0.5, 0.95, pc), X = blendE(dry(X0, o), { ...expression(KIYO_EXPR, "mask"), mo: 0 }, m), tr = X.tr * (o.still ? 0 : 1);
  const F = frameOf({ ...o, roll: (o.roll ?? 0) + 0.35 * tr * Math.sin(t * 41 + seed) }), { k, a } = F, col = kiyoSkin(0.55 * pc);
  const C = { id: "kiyo", X, face: KIYO_FACE, feat: KF, col: kiyoSkin(), child: true, lash: 0.3, lid: 0.95, lower: 0.85, by: 0.012, browW: 0.92, bl: 0.2, warm: 1 - sm(0, 0.5, pc), iris: 0.063, irisC: mix(M.hairK, M.patch, 0.3), glint: 1, porc: pc, hole: sm(0.55, 0.95, pc), crack: sm(0.62, 1, pc),
    shade: (F2, c) => { const q = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.06], [0.33, -0.05], [0.2, -0.075], [0.09, -0.115], [-0.03, -0.075], [-0.14, -0.125], [-0.26, -0.07], [-0.35, -0.02], [-0.5, 0.08]].map((p) => F2.P([p[0] + 0.12 * Math.sin(F2.a * D), p[1] + 0.012], 0.35)); return fillP(path(q), c.s, 0.7); } };
  const A = faceArt(F, o, C), g = lagOf(F, o), bits = LOCKS.map((L) => lockArt(F, HR, L, [g.sway[0] * (L.g === "fringe" ? 0.45 : 1) + 0.004 * Math.sin(t * 1.7 + L.phi), g.sway[1]], g.twist * (L.g === "fringe" ? 0.35 : 1))), y0 = F.yaw * D, facing = (l) => Math.cos(l.L.phi * D + y0);
  if (pc > 0) A.ears = faceArt(F, { ...o, owner: "none" }, { ...C, col: kiyoSkin(pc), warm: 1 - pc, porc: 0 }).ears;
  const back = bits.filter((l) => (l.L.g === "back" ? facing(l) < 0.12 : facing(l) < -0.25)), near = bits.filter((l) => l.L.g === "back" && facing(l) >= 0.12), fr = bits.filter((l) => l.L.g !== "back" && facing(l) >= -0.25);
  const ring = []; for (let p = -180; p < 180; p += 20) for (const v of [0.3, 0.55, 0.8]) { if (Math.abs(p) < 84 && v > 0.4) continue; const q = F.P3(hairPt(HR, p, v, 0.36, 0.1), 0, [g.sway[0] * k * v * v, 0]); if (q.d < 0.06 || a > 120) ring.push([q[0], q[1]]); }
  const massD = path(thin(hull(ring), 0.06 * k)), sc = scarfArt(F, o, g), ears = a < 122;
  const back1 = sc.back + `<path d="${massD}" fill="${M.hairKS}" stroke="${M.hairKS}" stroke-width="${R1(F.lw * 1.3)}" stroke-linejoin="round"/>` + (a < 120 ? locksSvg(F, back, seed) : "");
  const front = (a < 150 ? A.skin + A.fe : a < 168 ? A.skin : "") + locksSvg(F, near, seed) + (a < 40 ? A.ears.f : "") + (ears ? A.ears.n : "") + locksSvg(F, fr, seed + 2) + beadArt(F, o, C.beads) + sc.front;
  return { back: back1, front, at: { ...A.at, top: sc.top, knot: sc.knot } };
}

// ================================================================== THE CARETAKER
const SK = { rx: 0.4, ry: 0.46, rz: 0.465, cy: -0.02, cz: -0.05 };
const onSkull = (R, phi, y, out = 0) => { const u = clamp((y - R.cy) / R.ry, -1, 1), r = (y < R.cy ? Math.sqrt(1 - u * u) : 1 - 0.12 * u * u) + out, f = phi * D; return [Math.sin(f) * R.rx * r, y, R.cz + Math.cos(f) * R.rz * r]; };
const MAN_LINE = [[0, -0.33], [34, -0.32], [50, -0.22], [62, -0.03], [70, 0.09], [78, 0.09], [84, -0.03], [94, -0.05], [106, 0.03], [122, 0.12], [150, 0.2], [180, 0.22]];
// the cap: [half width, half depth, height, forward]; a soft wide crown over a band, a short brim
const CROWN = [[0.385, 0.45, -0.275, 0], [0.42, 0.48, -0.345, -0.01], [0.45, 0.51, -0.42, -0.03], [0.435, 0.495, -0.5, -0.045], [0.345, 0.4, -0.57, -0.05], [0.14, 0.16, -0.605, -0.05]];
function capArt(F, g) {
  const { k, P3, lt, lw, yaw } = F, c = { f: M.cap, s: M.capS, l: M.capL }, wob = g.sway[0] * 0.06 * k, pt = ([rx, rz, y, z], f, m = 1) => P3([Math.sin(f * D) * rx * m, y - 0.03 * Math.cos(f * D), -0.045 + z + Math.cos(f * D) * rz * m], 0, [wob * (-y), 0]), ring = (r) => Array.from({ length: 24 }, (_, i) => pt(r, i * 15).slice(0, 2)), R = Array.from({ length: 11 }, (_, i) => { const u = i / 2, j = Math.min(4, Math.floor(u)), g4 = (q) => CROWN[clamp(q, 0, 5)], e = u - j; return ring([0, 1, 2, 3].map((q) => { const [a0, b0, c0, d0] = [g4(j - 1), g4(j), g4(j + 1), g4(j + 2)].map((v) => v[q]); return 0.5 * (2 * b0 + (c0 - a0) * e + (2 * a0 - 5 * b0 + 4 * c0 - d0) * e * e + (3 * b0 - a0 - 3 * c0 + d0) * e ** 3); })); }), hulls = R.slice(1).map((q, i) => poly(hull([...R[i], ...q])));
  const at = (f, u) => { const j = clamp(u * 5, 0, 4.999), i = Math.floor(j), e = j - i, A = CROWN[i], B = CROWN[i + 1]; return pt(A.map((v, q) => lerp(v, B[q], e)), f); }, dk = mix(c.s, INK, 0.35); let ins = "";
  for (const f of [0, 60, 120, 180, 240, 300]) { const L = [0.24, 0.4, 0.55, 0.7, 0.85, 1].map((u) => at(f + 10, u)).filter((p) => p.d > (F.pitch > 12 ? -0.4 : -0.06)); if (L.length > 2) ins += stroke(L.map((p) => p.slice(0, 2)), 0.011 * k, dk, 0.9); }
  for (const [f, u, v, w] of [[25, 0.3, 0.5, 0.02], [48, 0.34, 0.62, 0.014], [-38, 0.3, 0.48, 0.014], [90, 0.4, 0.6, 0.016]]) { const L = [0, 0.33, 0.66, 1].map((q) => at(-yaw + lt * f + 8 * q, lerp(u, v, q))); if (L.every((p) => p.d > 0)) ins += stroke(L.map((p) => p.slice(0, 2)), w * k, c.l, 0.8); }
  for (const f of [-64, -30, 8, 40, 72]) { const L = [0.02, 0.14, 0.26].map((u, i) => at(-yaw + f + 4 * i, u)); ins += stroke(L.map((p) => p.slice(0, 2)), 0.014 * k, dk, 0.8); }
  const crown = form(hulls, c, k, { lt, sh: 0.075, lw: lw * 0.85, rim: F.rim, inside: ins });
  const vis = (r, m = 1) => Array.from({ length: 15 }, (_, i) => pt(r, -yaw - 91 + 13 * i, m).slice(0, 2)), b0 = [0.39, 0.455, -0.255, 0], b1 = [0.4, 0.465, -0.33, 0], band = form([poly([...vis(b0), ...vis(b1).reverse()])], { f: mix(c.f, c.s, 0.35), s: c.s }, k, { lt, sh: 0.05, lw: lw * 0.6 });
  const BR = 15, brimPt = (f, u) => { const w = Math.cos(f / 76 * Math.PI / 2) ** 0.55; return P3([Math.sin(f * D) * (0.4 + 0.05 * u * w), -0.268 - 0.03 * Math.cos(f * D) + u * w * 0.085, -0.045 + Math.cos(f * D) * 0.465 + 0.2 * u * w], 0, [wob * 0.2, 0]); }, ar = (u) => Array.from({ length: BR }, (_, i) => brimPt(-72 + 144 * i / (BR - 1), u)), out = ar(1), inn = ar(0), under = F.pitch < -4;
  const brim = form([poly([...out, ...inn.reverse()])], under ? { f: mix(c.s, INK, 0.2), s: mix(c.s, INK, 0.5) } : { f: mix(c.f, c.s, 0.15), s: c.s }, k, { lt, sh: 0.03, lw: lw * 0.75, inside: stroke(Array.from({ length: 8 }, (_, i) => brimPt(-48 + 96 * i / 7, 0.8).slice(0, 2)), 0.011 * k, c.l, 0.8) });
  const bd = P3([0, -0.628, -0.075]), button = bd.d > -0.62 ? form([path(lump(bd[0], bd[1] + 0.01 * k, 0.035 * k, 0.02 * k, 2, 0.05, 8))], c, k, { lt, sh: 0.01, lw: lw * 0.5 }) : "", front = Math.cos(yaw * D) > -0.25;
  return { back: front ? "" : brim, front: button + crown + band + (front ? brim : ""), top: bd.slice(0, 2), pts: R.flat(), drip: [[-50, 0.02, 0.63, 1], [46, 0.022, 0.2, 1]].filter(([f]) => Math.abs(yaw + f) < 78).map(([f, ...q]) => [brimPt(f, 1).slice(0, 2), ...q]) };
}
export function manHead(o = {}) {
  const pc = clamp(o.porcelain ?? 0);   // shot 24 (28 Dec 2026): behind her back his face goes empty like the mask
  const F = frameOf(o), { k, a } = F, X = dry(expression(MAN_EXPR, o.expr, "man"), o), col = kiyoSkin(0.12), g = lagOf(F, o);
  const C = { id: "man", X, face: MAN_FACE, feat: MF, col, lash: 0, lid: 0.78, lower: 0.75, by: -0.012, browW: 0.8, bl: 0.13, warm: 1, iris: 0.044, irisC: mix(M.patch, M.hairKS, 0.25), glint: X.iris < 0.9 ? 0 : 0.8, porc: pc, hole: sm(0.4, 0.95, pc), crack: 0, noBlink: true,
    shade: (F2, c) => fillP(path([[-0.5, -0.6], [0.5, -0.6], [0.5, -0.17], [0.26, -0.215], [0, -0.225], [-0.26, -0.215], [-0.5, -0.16]].map((p) => F2.P([p[0] + 0.12 * Math.sin(F2.a * D), p[1]], 0.35))), c.s, 0.78) };
  const A = faceArt(F, o, C), Q = []; for (let p = -180; p < 180; p += 15) for (const [y, v, dz] of [[-0.42, 1, 0], [-0.3, 1, 0], [-0.1, 1, 0], [0.05, a < 50 ? 0.9 : 0.98, 0], [0.17, a < 50 ? 0.7 : 0.88, 0.01], [0.27, 0.66, 0.04], [0.33, 0.42, 0.06]]) { const q = onSkull(SK, p, Math.min(y, 0.3)), xl = (q[0] * Math.cos(F.yaw * D) + q[2] * Math.sin(F.yaw * D)) * F.s; if (a < 118 && y > -0.35 && (xl > 0.27 || -xl > lerp(0.29, 0.6, sm(0, 40, a)))) continue; Q.push(F.P3([q[0] * v, y, (q[2] - SK.cz) * v + SK.cz + dz]).slice(0, 2)); }
  const sd = path(thin(hull(Q), 0.05 * k)), R2 = { ...SK, rx: 0.415, rz: 0.48 }, H = Array.from({ length: 31 }, (_, i) => F.P3(onSkull(R2, -F.yaw - 93 + 186 * i / 30, table(MAN_LINE, -F.yaw - 93 + 186 * i / 30) + (i % 2 ? 0.012 : -0.008), 0.004)).slice(0, 2)), hair = poly([...H, F.P3(onSkull(R2, -F.yaw + 93, -0.3)).slice(0, 2), F.P3(onSkull(R2, -F.yaw - 93, -0.3)).slice(0, 2)]);
  let st = ""; if (k > 130) for (let i = 0; i < 34; i++) { const f = -F.yaw - 88 + 176 * hash(i * 2.3), y1 = table(MAN_LINE, f), y0 = y1 - 0.07 - 0.1 * hash(i * 5.1); if (y1 < -0.2) continue; const L = [0, 0.5, 1].map((u) => F.P3(onSkull(R2, f + 3 * u * Math.sign(((f + 540) % 360) - 180), lerp(y0, y1 - 0.01, u), 0.006)).slice(0, 2)); st += stroke(L, 0.009 * k, i % 3 ? M.hairKS : M.hairKL, 0.8); }
  const hairS = inkP(hair, F.lw * 0.5) + fillP(hair, M.hairK) + clipped(hair, st), skull = form([sd], col, k, { lt: F.lt, sh: 0.04, lw: F.lw * 0.55 }), cap = capArt(F, g);
  const front = skull + (a < 40 ? A.ears.f : "") + (a < 160 ? A.skin + A.fe : "") + hairS + (a < 135 ? A.ears.n : A.ears.n + A.ears.f) + cap.front + beadArt(F, o, [...(C.beads ?? []), ...(a < 100 ? cap.drip : [])]); void rimOf;
  return { back: cap.back, front, at: { ...A.at, top: cap.top, knot: A.at.neckTop } };
}

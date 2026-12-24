// Was it like this?: CLOSE-UPS of sleeve and hands (P, 24 Dec 2026). Colours from NB.M: NB.mood() first.
import * as NB from "../../legend-nb-look.mjs";
import { path, fillP, lineP, shapeP, stroke, taper, brush, clipped, sm } from "./nb-heads-kit.mjs";
const { M, E, hash, mix, clamp, lerp } = NB, D = Math.PI / 180;
const frame = (x, y, k, ang = 0, sx = 1) => { const c = Math.cos(ang * D), s = Math.sin(ang * D); return ([a, b, q]) => { const X = a * sx * k, Y = b * k, p = [x + X * c - Y * s, y + X * s + Y * c]; if (q) p.push(1); return p; }; };
// five finger marks and the palm, printed on cloth. k = px of the whole hand's length; ang 0 = fingers point up
const PR = { palm: [[-0.21, 0.2], [-0.19, 0.06], [-0.07, 0.015], [0.08, 0.02], [0.19, 0.07], [0.215, 0.2], [0.17, 0.36], [0.08, 0.44], [-0.06, 0.445], [-0.16, 0.37]], fing: [[-0.155, 0.05, -11, 0.33], [-0.045, 0.01, -3, 0.42], [0.065, 0.01, 4, 0.4], [0.17, 0.06, 13, 0.31], [-0.17, 0.27, -52, 0.27]] };
export function handPrint(o) {
  const F = frame(o.x, o.y, o.k, o.ang ?? 0, o.side ?? 1), col = o.col ?? M.mark, l2 = o.colL ?? M.printL; let d = path(PR.palm.map(([u, v], i) => F([u * (1 + 0.1 * (hash(i * 2.1) - 0.5)), v]))), hi = "";
  for (const [x, y, a, l] of PR.fing) { const G = ([u, v]) => { const c = Math.cos(a * D), s = Math.sin(a * D); return F([x + u * c - v * s, y + u * s + v * c]); }; d += path([[-0.036, 0.07], [-0.042, -l * 0.3], [-0.052, -l * 0.7], [-0.04, -l * 0.95], [0.004, -l], [0.045, -l * 0.93], [0.05, -l * 0.68], [0.04, -l * 0.3], [0.036, 0.07]].map(G)); hi += path([[-0.012, -l * 0.3], [-0.02, -l * 0.6], [-0.008, -l * 0.85], [0.016, -l * 0.6]].map(G)); }
  return `<g opacity="${Math.round((o.a ?? 1) * 100) / 100}">` + fillP(d, col) + (o.k > 60 ? fillP(hi, l2, 0.75) : "") + "</g>";
}
export function sleeveMarks(o) { const V = NB, x = o.x ?? 540, y = o.y ?? 900, w = o.w ?? 560, T = o.tearY ?? 1320; void V; const L = x - w * 0.95, R = x + w * 0.95, P = [[L, -140], [L - 30, y], [L - 10, T, 1], ...Array.from({ length: 9 }, (_, i) => [lerp(L, R, (i + 0.5) / 9), T + (i % 2 ? -30 : 90), 1]), [R + 10, T, 1], [R + 30, y], [R, -140]]; return { svg: shapeP(P, M.ochre, 9) + handPrint({ x, y: y - w * 0.1, k: w * 1.05, a: 1 }), at: { marks: [x, y], tear: [x, T] } }; }
export function grabHand(o) { const F = frame(o.x, o.y, o.k ?? 300, o.ang ?? 0); return { back: "", front: shapeP([[-1.4, -0.2], [-0.3, -0.18], [0, -0.3], [0.4, -0.25], [0.5, 0], [0.4, 0.25], [0, 0.3], [-0.3, 0.2], [-1.4, 0.26]].map(F), M.dyeN, 8), at: { grip: [o.x, o.y] } }; }
export function fistStrip(o = {}) { const v = { x: 400, y: 1080, w: 380, ...o }, F = frame(v.x, v.y, v.w, o.ang ?? 0); return { svg: shapeP([[-0.2, 0.3], [0.15, 0.32], [0.2, 0.9], [0.05, 1.4], [-0.15, 1.35], [-0.1, 0.8]].map(F), M.ochre, 9) + shapeP([[-1.6, 0.3], [-0.5, -0.1], [-0.3, -0.4], [0.2, -0.45], [0.5, -0.1], [0.4, 0.3], [0, 0.42], [-0.4, 0.35], [-1.6, 0.9]].map(F), M.dyeN, 9), at: { fist: [v.x, v.y] } }; }
export function handFind(o = {}) { return { svg: sleeveMarks({ x: 690, y: 820, w: 230, tearY: 1010 }).svg + grabHand({ x: 520, y: 1100, k: 300 }).front, at: {} }; }
void lineP; void stroke; void taper; void brush; void clipped; void sm; void E;

// Movement base: THE BRAID as a thing in the room. Its points come from swing.mjs; every plait knows whether it lies in front of the body or behind it, so nothing jumps when the camera walks round her.
//   braidArt(st, cam, c) -> { back, front }     c = { f, d, l } the hair, tie: { f, d, l }
import { lerp, clamp, sub, unit, len } from "../../kit/skeleton.mjs";
import { curve, brush } from "../cast/dul-heads.mjs";
import { solved, torsoRings } from "./figure.mjs";
import { lineW, mixc, INK, f1 } from "./limbs.mjs";
const fillP = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`, inked = (d, c, w) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
export function braidArt(st, cam, c, h = 0) {   // h = which one, if the person has more
  const H = [].concat(st.P.hang)[h], k = cam.k, B = st.swing.braid[h], n = B.length - 1, W = H.r * 1.08 * k, lw = lineW(k) * 0.95, PX = B.map((p) => cam.px(p)), rings = torsoRings(st), J = solved(st).J;
  // a point u of its length: place, direction and how much of it the picture shows
  const cat = (a, b, q, d, u) => 0.5 * (2 * b + (q - a) * u + (2 * a - 5 * b + 4 * q - d) * u * u + (3 * b - a - 3 * q + d) * u ** 3), g = (i) => PX[clamp(i, 0, n)], pt = (u) => { const x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; return [0, 1].map((q) => cat(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], f)); };
  const at = (u) => { const a = pt(u - 0.05), b = pt(u + 0.05), p = pt(u), l = Math.hypot(b[0] - a[0], b[1] - a[1]) / ((clamp(u + 0.05) - clamp(u - 0.05)) * H.len * k); return { x: p[0], y: p[1], an: Math.atan2(b[1] - a[1], b[0] - a[0]), sh: clamp(l, 0.4, 1.05) }; };
  const w3 = (u) => { const x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)); return B[i].map((v, q) => lerp(v, B[i + 1][q], x - i)); };
  const front = (u) => { const p = w3(u); let r = rings[0], bd = 1e9; for (const q of rings) { const d = Math.abs(p[1] - q.c[1]) + 0.3 * len(sub(p, q.c)); if (d < bd) { bd = d; r = q; } } const top = rings[rings.length - 1].c; return cam.z(sub(p, p[1] > top[1] ? [lerp(top[0], J.head[0], 0.5), 0, lerp(top[2], J.head[2], 0.5)] : r.c)) > -0.03; };
  const T = (o, w, h) => (m, v) => [o.x + Math.cos(o.an) * v * h - Math.sin(o.an) * m * w, o.y + Math.sin(o.an) * v * h + Math.cos(o.an) * m * w], out = { back: "", front: "" }, put = (u, s) => { out[front(u) ? "front" : "back"] += s; };
  const uT = 0.68, N = 6, step = uT / (N + 0.35), e = at(uT), tip = at(0.97), tl = (1 - uT) * H.len * k * Math.min(1, (e.sh + tip.sh) / 2), an2 = Math.atan2(tip.y - e.y, tip.x - e.x), Q = T({ ...e, an: Math.hypot(tip.x - e.x, tip.y - e.y) > 0.08 * k ? an2 : e.an }, W, tl);
  put(uT + 0.12, inked(curve([Q(0.42, -0.02), Q(0.72, 0.2), Q(0.8, 0.48), Q(0.42, 0.78), Q(0.05, 1.02), Q(-0.28, 0.74), Q(-0.74, 0.46), Q(-0.7, 0.2), Q(-0.42, -0.02)], [0, 4, 8]), c.f, lw) + brush([Q(-0.36, 0.1), Q(-0.46, 0.4), Q(-0.12, 0.76)], [0.01, 0.4, 0.02].map((v) => v * W), c.d, 0.85) + brush([Q(0.26, 0.1), Q(0.42, 0.38), Q(0.26, 0.66)], [0.01, 0.22, 0.02].map((v) => v * W), c.l, 0.9) + brush([Q(0, 0.12), Q(0, 0.4), Q(0.1, 0.68)], [0.3, 1, 0.2].map((v) => v * lw * 0.6), INK));
  for (let j = N - 1; j >= 0; j--) {   // left and right in turn, the upper one over the lower one
    const u = (j + 0.55) * step, o = at(u), z = j % 2 ? 1 : -1, w = W * (1 - 0.16 * u), L = T(o, w, step * H.len * k * o.sh);
    put(u, inked(curve([L(-z * 0.78, -0.82), L(-z * 0.1, -1.0), L(z * 0.66, -0.74), L(z * 1.08, -0.1), L(z * 1.0, 0.48), L(z * 0.58, 1.02), L(-z * 0.02, 1.26), L(-z * 0.4, 1.12), L(-z * 0.34, 0.62), L(-z * 0.5, 0.1), L(-z * 0.8, -0.3)]), c.f, lw)
      + fillP(curve([L(z * 0.86, 0.4), L(z * 0.5, 0.96), L(-z * 0.02, 1.17), L(-z * 0.34, 1.06), L(-z * 0.28, 0.6), L(-z * 0.34, 0.16), L(z * 0.2, 0.56)], [0]), c.d, 0.7)
      + brush([L(-z * 0.1, -0.72), L(z * 0.5, -0.5), L(z * 0.82, -0.06), L(z * 0.78, 0.34)], [0.02, 0.17, 0.2, 0.02].map((v) => v * W), mixc(c.f, c.l, 0.6), 0.9) + brush([L(-z * 0.5, -0.52), L(z * 0.08, -0.2), L(z * 0.4, 0.34)], [0.1, 0.85, 0.1].map((v) => v * lw * 0.62), INK));
  }
  const R = T(at(uT), W, W); put(uT, inked(curve([R(-0.7, -0.34), R(0, -0.42), R(0.7, -0.34), R(0.78, 0.3), R(0, 0.38), R(-0.78, 0.3)], [0, 2, 3, 5]), c.tie.f, lw) + brush([R(-0.5, 0.16), R(0, 0.22), R(0.52, 0.16)], [0.04, 0.2, 0.04].map((v) => v * W), c.tie.d, 0.9) + brush([R(-0.45, -0.16), R(-0.05, -0.22), R(0.3, -0.18)], [0.04, 0.14, 0.04].map((v) => v * W), c.tie.l, 0.9));
  return out;
}
void unit;

// Was it like this?: HARU'S LONG WET HAIR (P). Used by nb-heads.mjs only. hairLong(c, H, cap) -> { back, under, front, over, arc }: the mass behind neck and shoulders, two curtains beside the face down to the chest, wet strands, all with lag.
import { M, E, lerp, clamp, mix, path, fillP, shapeP, stroke, taper, brush, sm } from "./nb-heads-kit.mjs";
// one wet lock: P = its middle line, w = widest place (px)
export function lock(P, w, lw, c, o = {}) { const N = P.length, ws = P.map((_, i) => { const u = i / (N - 1); return w * (o.root ?? 0.55) * (1 - u) + w * Math.sin(Math.PI * clamp(0.15 + u * 0.8)) * 0.75 + w * 0.06; }); ws[N - 1] = w * 0.08; return brush(P, ws.map((v) => v + lw * 1.7), E.ink) + brush(P, ws, M.hair) + (c.tiny ? "" : stroke(P.slice(1, N - 1).map((p, i) => [p[0] - w * 0.16 + (i % 2) * w * 0.05, p[1]]), Math.max(1.5, w * 0.16), M.sheen, 0.8) + stroke(P.map((p, i) => [p[0] + w * 0.18 * (1 - i / N), p[1]]), lw * 0.6, M.hairS)); }
export function hairLong(c, H, cap) {
  const { k, lw, T, S, lag, yaw, cy, sy, t, small, o } = c, G = (u, v, z = 0) => { const p = T(u, v, z), w = clamp((v + 0.1) / 1.2), s = Math.sin(t * 1.3 + u * 3 + v * 1.7) * 0.012 * k * w; return [p[0] + lag[0] * 0.75 * w * w + s, p[1] + lag[1] * 0.35 * w]; }, away = yaw > 100, sh = (o.shoulder ?? 0.4), cx = -0.07 * sy;
  // behind neck and shoulders: one wide mass with an uneven wet end; seen from behind it lies over the back
  const wd = lerp(1, 0.8, sy), e = away ? 1.25 : 0.95, A = [[-0.415, -0.1], [-0.46, 0.12], [-0.475, 0.36], [-0.49, 0.6], [-0.45, 0.82], [-0.4, e, 1], [-0.34, e - 0.1, 1], [-0.27, e + 0.08, 1], [-0.17, e - 0.05, 1], [-0.07, e + 0.13, 1], [0.04, e - 0.02, 1], [0.14, e + 0.11, 1], [0.23, e - 0.08, 1], [0.32, e + 0.05, 1], [0.37, e - 0.13, 1], [0.43, 0.76], [0.46, 0.5], [0.45, 0.3], [0.44, 0.1], [0.4, -0.12], [0.2, -0.42], [-0.2, -0.42]].map(([u, v, q]) => { const p = G((u * wd + cx) * (v < 0.1 ? 1 : 1), v); if (q) p.push(1); return p; });
  let ins = ""; if (!small) for (const [u, l] of [[-0.38, 0.8], [-0.26, 0.98], [-0.14, 0.86], [0.0, 1.0], [0.13, 0.88], [0.25, 0.96], [0.36, 0.7]]) { const P = [G(u * 0.75 + cx, away ? -0.3 : 0.1), G(u * 0.95 + cx, 0.3), G(u + cx, 0.55), G(u * 1.04 + cx, l * e)]; ins += stroke(P, lw * 0.8, M.hairS) + stroke(P.map((p) => [p[0] + 0.024 * k, p[1]]).slice(0, 3), 0.02 * k, M.sheen, 0.6); }
  const mass = shapeP(A, M.hair, lw, { in: ins });
  // the curtains beside the face: near side starts behind the ear, far side falls along the cheek
  let locks = ""; const L = (Q, w, q) => lock(Q.map(([u, v]) => G(u, v)), w * k, lw * 0.85, c, q);
  if (!away) {
    const f = sm(8, 50, yaw), nx = (u) => u * lerp(1, 0.78, f) - 0.05 * f, fx = (u) => u * lerp(1, 0.9, f) + 0.045 * f, far = 1 - sm(40, 52, yaw);
    if (far > 0.02) locks += L([[fx(0.33), -0.12], [fx(0.385), 0.1], [fx(0.385), 0.35], [fx(0.33), 0.6], [fx(0.3), 0.85], [fx(0.255), 1.08]], 0.12 * far) + L([[fx(0.31), -0.2], [fx(0.352), 0.0], [fx(0.35), 0.2], [fx(0.318), 0.42], [fx(0.33), 0.66]], 0.075 * far);
    locks += L([[nx(-0.4), 0.02], [nx(-0.455), 0.22], [nx(-0.45), 0.45], [nx(-0.4), 0.7], [nx(-0.385), 0.96]], 0.15) + L([[nx(-0.37), 0.12], [nx(-0.36), 0.32], [nx(-0.31), 0.55], [nx(-0.31), 0.8], [nx(-0.27), 1.05]], 0.095) + L([[nx(-0.47), 0.1], [nx(-0.53), 0.32], [nx(-0.52), 0.56], [nx(-0.56), 0.78]], 0.08);
  }
  // two locks that fall over the breast beside the neck, one over each shoulder
  if (!away && !c.tiny) { const f = sm(8, 50, yaw); locks = (yaw < 45 ? L([[0.29, 0.28], [0.27, 0.5], [0.3, 0.75], [0.25, 1.0], [0.27, 1.22]], 0.085) + L([[0.33, 0.3], [0.36, 0.55], [0.345, 0.8], [0.38, 1.05]], 0.06) + L([[0.4, 0.2], [0.47, 0.42], [0.5, 0.62], [0.47, 0.86]], 0.09) : "") + L([[-0.3 + 0.1 * f, 0.3], [-0.27 + 0.1 * f, 0.55], [-0.3 + 0.1 * f, 0.8], [-0.25 + 0.1 * f, 1.02], [-0.28 + 0.1 * f, 1.25]], 0.09) + L([[-0.45, 0.2], [-0.53, 0.42], [-0.57, 0.66], [-0.53, 0.92], [-0.56, 1.1]], 0.12) + locks; }
  // thin wet strands that stick to the face
  let thin = ""; if (!small && yaw < 95) { const q = (Q, w) => taper(Q.map(([a, v, out], i) => { const p = S(a, v, out ?? 0.01); return [p[0] + lag[0] * 0.06 * i, p[1]]; }), w, M.hair); for (const [g, Q, w] of [[-1, [[34, -0.25], [42, -0.1], [47, 0.06], [46, 0.2, -0.02], [42, 0.34, -0.06]], 1.5], [-1, [[26, -0.29], [32, -0.17], [40, -0.05]], 0.9], [1, [[30, -0.27], [40, -0.12], [48, 0.04], [50, 0.17, -0.02]], 1.35], [1, [[16, -0.345], [24, -0.23], [27, -0.12]], 0.9]]) if (S(g * Q[1][0], Q[1][1]).f > 0.05) thin += q(Q.map(([a, v, x]) => [a * g, v, x]), lw * w); }
  return { back: away ? "" : mass, under: "", front: cap, over: (away ? mass.replace(/^/, "") + "" : thin + locks), arc: H.arc, cy };
}
void path; void fillP; void mix;

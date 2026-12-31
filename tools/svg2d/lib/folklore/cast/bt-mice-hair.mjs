// After you: MIO'S FROZEN BOB (A2, 23 Dec 2026). Internal part of bt-mice-face.mjs. Locks on a turning shell: blunt fringe like B's Mio, each lock ends in a sleeve of clear ice and an icicle; heavy snow on the crown.
//   bob(S, o, k, detail) -> { back, front, sil }     S = the face's space (S.shell(azimuth rad, y, f) -> [x, y, depth], S.yawR)      o: sway -1..1, snow 0..1, rim, seed
import { M, E, D, PI, R1, ss, h2, hash, clamp, lerp, mix, uid, lw, path, sample, fillP, line, inkP, clipped, brush, star } from "./bt-mice-kit.mjs";
const LOCKS = [
  ...[[-60, 9, 0.02, -8], [-45, 8.6, -0.08, 4], [-30, 8.6, -0.095, -3], [-15, 8.6, -0.125, 5], [0, 8.4, -0.09, -4], [15, 8.6, -0.135, 3], [30, 8.6, -0.1, -5], [45, 8.6, -0.095, 4], [60, 9, 0.015, 8]].map(([s, hw, tip, lean], i) => ({ s, hw, tip, lean, fr: 1, i })),
  ...[[-76, 9.5, 0.43, 3], [76, 9.5, 0.4, -3]].map(([s, hw, tip, lean], i) => ({ s, hw, tip, lean, i: 10 + i })),
  ...Array.from({ length: 13 }, (_, i) => ({ s: 93 + i * 14.5, hw: 9.4, tip: 0.435 + 0.045 * h2(i * 5.7 + 2), lean: 4 * h2(i * 3.3), i: 12 + i })),
];
const hull = (P) => { const Q = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (L) => { const o = []; for (const p of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...half(Q), ...half(Q.reverse())]; };
const thin = (P, d) => P.filter((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > d; });
export function bob(S, o, k, detail) {
  const sw = clamp(o.sway ?? 0, -1, 1), W = lw(k), sd = o.seed ?? 1, hair = mix(M.hair, "#17152a", 0.55), dark = mix(M.hairS, "#0c0b1a", 0.5), sheen = mix(M.sheen, M.iceD, 0.25), V = [-0.5, -0.42, -0.3, -0.12, 0.08, 0.26];
  const only = o.hair === "mask", L = LOCKS.filter((c) => !only || c.fr || c.i === 10).map((c0) => { const c = only ? { ...c0, tip: c0.tip + (c0.fr ? -0.1 + 0.3 * hash(c0.i * 4.1) ** 2 : 0.12), lean: c0.lean * 4.5 } : c0;
    const v0 = -0.505, len = c.tip - v0, a = c.s * D, flare = c.fr ? 0 : 0.05, zz = S.shell(a, lerp(v0, c.tip, 0.7))[2];
    const pt = (u, e) => { const v = v0 + len * u, w = c.hw * D * (1.06 - 0.3 * ss(0.68, 1, u)), q = S.shell(a + e * w + c.lean * D * 0.35 * u * u, v + (u > 0.9 ? 0.012 * e * Math.sign(c.lean) : 0), 1 + flare * ss(0.4, 1, u) * (0.6 + 0.7 * hash(c.i * 1.7)) + (c.fr ? 0.012 : 0)); return [q[0] + sw * k * 0.055 * u * u * (c.fr ? 0.5 : 1), q[1], q[2]]; };
    const us = c.fr ? [0, 0.16, 0.36, 0.6, 0.82] : [0, 0.1, 0.24, 0.45, 0.68, 0.86], x2 = (p) => [p[0], p[1]], P = [...us.map((u) => x2(pt(u, -1))), [...x2(pt(1, -0.9)), 1], [...x2(pt(1.012, 0.75)), 1], ...us.slice().reverse().map((u) => x2(pt(u, 1)))];
    return { c, pt, Z: zz, d: path(P), i: c.i };
  });
  // the mass behind everything
  const ring = []; for (let i = 0; i < 40; i++) for (const v of [...V, 0.35]) { const q = S.shell(i / 40 * 2 * PI, v); ring.push([q[0] + sw * k * 0.055 * ss(-0.4, 0.4, v) ** 2, q[1]]); }
  const sil = thin(hull(ring), 0.03 * k), md = path(sil), far = L.filter((l) => l.Z <= -0.04), near = L.filter((l) => l.Z > -0.04).sort((a, b) => (a.c.fr ? 1 : 0) - (b.c.fr ? 1 : 0) || a.Z - b.Z), fd = far.map((l) => l.d).join("");
  const back = `<path d="${md}${fd}" fill="${dark}" stroke="${E.ink}" stroke-width="${R1(W * 2)}" stroke-linejoin="round"/>` + fillP(md, dark) + fillP(fd, dark);
  void 0;
  // the cap over the forehead, then the locks
  const cap = []; for (let i = 0; i < 36; i++) for (const v of [-0.505, -0.46, -0.38, -0.28, -0.2]) { const a = i / 36 * 2 * PI, q = S.shell(a, v); if (q[2] > -0.02 && (!only || Math.cos(a) > 0.2)) cap.push([q[0], q[1]]); } const cd = path(thin(hull(cap), 0.03 * k));
  const nd = near.map((l) => l.d).join(""); let f = `<path d="${cd}${nd}" fill="${hair}" stroke="${E.ink}" stroke-width="${R1(W * 1.7)}" stroke-linejoin="round"/>` + fillP(cd, hair), sleeve = "", iceE = "", iceW = "", ic = "", icL = "", sh = "", sh2 = "", fro = "", dots = "";
  for (const l of near) {
    const { pt, c, i } = l, on = ss(-0.04, 0.1, l.Z); f += `<path d="${l.d}" fill="${hair}" stroke="${dark}" stroke-width="${R1(W * 0.62)}" stroke-linejoin="round"/>`; const q = (u, e) => { const p = pt(u, e); return [p[0], p[1]]; };
    // the shine: one broken band round the head, a cut facet per lock
    const T = (v) => (v + 0.505) / (c.tip + 0.505), a = T(-0.31 + 0.03 * h2(i * 3.1)), b = T(-0.2 + 0.05 * h2(i * 1.9));
    if (detail > 0.3) { sh += path([[...q(a, -0.62), 1], [...q(a + 0.02, 0.1), 1], [...q(a - 0.03, 0.62), 1], [...q(b, 0.5), 1], [...q(b - 0.05 * (c.fr ? 1 : 0.5), 0.05), 1], [...q(b + 0.03, -0.5), 1]]); if (!c.fr && detail > 0.6) sh2 += path([q(0.52, -0.45), q(0.68, -0.4), q(0.8, -0.42)], false) + path([q(0.42, 0.35), q(0.6, 0.42)], false); }
    // frost creeping up the lock from its icy end
    const u0 = c.fr ? 0.8 : 0.87; sleeve += path([[...q(u0 + 0.04, -1), 1], [...q(u0 - 0.05, -0.5), 1], [...q(u0 + 0.05, -0.12), 1], [...q(u0 - 0.02, 0.35), 1], [...q(u0 + 0.06, 0.95), 1], [...q(1.0, 0.8), 1], [...q(0.995, -0.93), 1]]);
    iceW += path([q(u0 + 0.06, -0.6), q(0.985, -0.55)], false); if (i % 2) iceE += path([q(u0 + 0.05, 0.3), q(0.99, 0.35)], false);
    if (detail > 0.3) { for (const [e, n] of i % 2 ? [[-0.2, 0]] : [[-0.45, 0], [0.4, 1]]) { const p = q(1.0, e), z = k * (0.035 + 0.075 * hash(i * 7.7 + n)) * (c.fr ? 0.8 : 1.15) * on, w = k * 0.013; ic += `M${R1(p[0] - w)} ${R1(p[1] - 2)}L${R1(p[0] + sw * z * 0.4)} ${R1(p[1] + z)}L${R1(p[0] + w)} ${R1(p[1] - 2)}Z`; icL += `M${R1(p[0] - w * 0.4)} ${R1(p[1])}L${R1(p[0] + sw * z * 0.3)} ${R1(p[1] + z * 0.7)}`; }
      for (const e of detail > 0.8 ? [-0.7, 0.15] : [-0.3]) { const u = u0 - 0.12 - 0.2 * hash(i * 2.3 + e); fro += path([q(u0, e), q(lerp(u, u0, 0.5), e + 0.1), q(u, e + 0.02)], false); } }
    if (detail > 0.8) for (let j = 0; j < 2; j++) { const p = q(0.35 + 0.55 * hash(i * 3 + j), h2(i + j * 5) * 0.7); dots += star(p[0], p[1], k * (0.004 + 0.006 * hash(i * j + 1))); }
  }
  f = (ic ? `<path d="${ic}" fill="${M.iceL}" stroke="${E.ink}" stroke-width="${R1(W * 1.1)}" stroke-linejoin="round"/>` + fillP(ic, M.iceL) + line(icL, Math.max(1, W * 0.3), "#ffffff") : "") + f + fillP(sh, sheen, 0.95) + line(sh2, Math.max(1, k * 0.008), sheen, 0.75) + line(fro, Math.max(1.2, k * 0.007), M.ice, 0.8) + fillP(sleeve, mix(M.iceD, M.ice, 0.35), 0.9) + line(iceE, Math.max(1.2, k * 0.011), M.iceDD, 0.6) + line(iceW, Math.max(1.4, k * 0.012), M.iceLL) + fillP(dots, M.iceLL, 0.85);
  f += snowCrown(S, k, clamp(o.snow ?? 1), sd, W);
  if (o.rim && (o.rim.a ?? 1) > 0.02) { const s = o.rim.side ?? 1, c = sil.reduce((a, p) => a + p[0], 0) / sil.length, R = sil.filter((p) => (p[0] - c) * s > 0.3 * k).sort((a, b) => a[1] - b[1]); if (R.length > 2) f += brush(R.map((p) => [p[0] - s * 0.008 * k, p[1]]), Math.max(4, k * 0.014), o.rim.col ?? E.moonRim, o.rim.a ?? 1); }
  return { back: only ? "" : back, front: f, sil };
}
// heavy snow on the crown: soft lobes hang down between the locks
function snowCrown(S, k, amt, sd, W) {
  if (amt < 0.04) return ""; const N = 30, lo = [], up = [];
  const edge = (a) => { const q = ((a / D) % 360 + 360) % 360, j = q / 360 * 22, i = Math.floor(j), g = (n) => (0.3 + 0.9 * hash(((n + 22) % 22) * 4.7 + sd)) * (n % 2 ? 1 : 0.35), u = ss(0, 1, j - i); return -0.44 + (0.04 + 0.14 * lerp(g(i), g(i + 1), u)) * amt; };
  for (let i = 0; i <= N; i++) { const a = lerp(-96, 96, i / N) * D - S.yawR, q = S.shell(a, edge(a), 1.035); lo.push([q[0], q[1]]); }
  for (let i = 0; i < 36; i++) for (const v of [-0.508, -0.47, -0.4, -0.33]) { const a = i / 36 * 2 * PI; if (v > edge(a) - 0.03) continue; const q = S.shell(a, v, 1.05 + 0.03 * h2(i * 3 + sd)); up.push([q[0], q[1] - (0.03 + 0.02 * Math.sin(a * 2 + sd)) * k * amt]); }
  const H = thin(hull([...up, lo[0], lo[N]]), 0.04 * k), A = lo[0], B = lo[N], sideOf = (p) => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]), top = H.filter((p) => sideOf(p) < -1).sort((a, b) => ((a[0] - b[0]) * (B[0] - A[0]) + (a[1] - b[1]) * (B[1] - A[1])));
  if (top.length < 2) return ""; const P = [A, ...top, ...lo.slice().reverse()], d = path(P), white = mix(M.snowL, "#ffffff", 0.45), sh = mix(M.snow, M.snowL, 0.25);
  return inkP(d, W) + fillP(d, white) + clipped(d, fillP(path([...lo.map((p, i) => [p[0], p[1] - k * (0.022 + 0.035 * hash(sd + Math.floor(i / 3) * 2.2))]), ...lo.slice().reverse().map((p) => [p[0], p[1] + 0.05 * k])]), sh) + fillP(path([[...B], [B[0] + 9, B[1] - 0.4 * k], ...top.slice(-3).reverse().map((p) => [p[0] - 0.05 * k, p[1] + 0.045 * k])]), sh, 0.7)
    + line([4, 11, 17, 23].map((i) => { const p = lo[i], y = p[1] - k * (0.09 + 0.03 * hash(i)), r = k * 0.03; return `M${R1(p[0] - r)} ${R1(y)}q${R1(r)} ${R1(r * 0.7)} ${R1(r * 2)} ${R1(-r * 0.2)}`; }).join(""), Math.max(1.4, k * 0.008), sh)) ;
}

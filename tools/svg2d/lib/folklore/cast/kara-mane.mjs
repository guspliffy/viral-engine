// Say "black": THE KARAKONCOLOS, its mane of frozen strips (M1, 24 Dec 2026). USAGE: kara-head.mjs calls it; other files use only lock() for fur strips.
//   mane(S, o) -> { back, top, strips }   S = the head's space (kara-head.mjs: S.at(p3, u) -> screen px of a head point, u = how late 0..1)
//   lock(pts, w, { c, d, l, lw, sd, snow 0..1, ice 0..1, lines, k, prof, rim }) -> svg     one frozen strip along px points: body, shadow half, hairs, light, snow on its upper side, icicles
import * as KK from "../../legend-kk-look.mjs";
import { R, rnd, sm, fill, pen, inked, tube, open, curve, icicle, spine, normal, D2R, mid } from "./kara-ink.mjs";
const { M, E, INK, lerp, clamp, mix } = KK;
const PROF = [0.62, 0.92, 1, 0.94, 0.8, 0.6, 0.36, 0.14, 0.02], at1 = (a, u) => { const i = clamp(u) * (a.length - 1), j = Math.min(a.length - 2, Math.floor(i)); return lerp(a[j], a[j + 1], i - j); };
export function lock(pts, w, o) {
  const n = o.n ?? 7, sd = o.sd ?? 1, k = o.k ?? 370, prof = o.prof ?? PROF, q = spine(pts, n), nr = q.map((_, i) => normal(q, i)), hw = q.map((_, i) => at1(prof, i / n) * w / 2), lw = o.lw ?? 2, off = (i, v) => [q[i][0] + nr[i][0] * hw[i] * v, q[i][1] + nr[i][1] * hw[i] * v];
  const body = tube(q, hw.map((h) => h * 2)); let s = lw > 0 ? `<path d="${body}" fill="${o.c}" stroke="${o.ink ?? INK}" stroke-width="${R(lw)}" stroke-linejoin="round"/>` : fill(body, o.c);
  if (o.lines === 0) return s;
  const lo = nr[2][1] > 0 ? 1 : -1;   // the side that looks down on the screen lies in shadow
  s += fill(curve([...q.map((_, i) => off(i, lo * 0.92)), ...q.map((_, i) => off(i, lo * (0.12 + 0.3 * rnd(sd, i)))).reverse()], [0, n, n + 1, 2 * n + 1]), o.d, 0.85);
  let a = "", b = ""; const m = o.lines ?? 4; for (let j = 0; j < m; j++) { const v0 = lerp(-0.78, 0.78, (j + 0.5) / m) + (rnd(sd, j + 20) - 0.5) * 0.3, i0 = Math.floor(rnd(sd, j + 30) * 2), i1 = Math.min(n, i0 + 3 + Math.floor(rnd(sd, j + 40) * (n - 2))), l = []; for (let i = i0; i <= i1; i++) l.push(off(i, v0 * (1 - 0.25 * i / n))); if (l.length > 2) (v0 * lo < 0.1 && j % 2 ? (d) => (b += d) : (d) => (a += d))(open(l)); }
  s += pen(a, Math.max(0.9, k * 0.0042), mix(o.d, INK, 0.45), 0.85) + pen(b, Math.max(1, k * 0.0052), o.l, 0.9);
  if ((o.lit ?? 1) > 0.02) s += fill(tube([1, 2, 3, 4].map((i) => off(Math.min(n, i), -lo * 0.5)), [0.3, w * 0.13, w * 0.1, 0.3]), o.l, 0.9 * (o.lit ?? 1));
  if (o.rim) s += pen(open(q.slice(1).map((_, i) => off(i + 1, -lo * 0.86))), Math.max(1.6, k * 0.0075), o.rim, 0.9);
  if (o.ice > 0) { let ic = ""; const N = o.nIce ?? 3; for (let j = 0; j < N; j++) { const u = lerp(0.5, 0.93, (j + rnd(sd, j + 50) * 0.7) / N), i = Math.min(n - 1, Math.round(u * n)), p = off(i, lo * 0.6), l = k * (0.05 + 0.13 * rnd(sd, j + 60)) * o.ice; ic += icicle(p, l, k * 0.0075 * (0.7 + o.ice * 0.4)); } s += `<path d="${ic}" fill="${mix(M.ice, M.iceL, 0.3)}" stroke="${mix(INK, M.ice, 0.35)}" stroke-width="${R(Math.max(0.8, k * 0.0035))}"/>`; }
  if (o.snow > 0) { // snow lies on the upper side, thick in the middle, crumbling
    const i0 = o.s0 ?? 2, i1 = o.s1 ?? n - 1, T = [], B = []; for (let i = i0; i <= i1; i++) { const e = Math.sin(Math.PI * (i - i0) / (i1 - i0)); T.push(off(i, -lo * (0.85 + 0.55 * e * o.snow))); B.push(off(i, -lo * (0.75 - (0.5 + 0.7 * rnd(sd, i + 70)) * e * o.snow))); }
    const d = curve([...T, ...B.reverse()], [0, i1 - i0, i1 - i0 + 1]); s += fill(d, M.snowS) + `<g transform="translate(${R(k * 0.003)} ${R(-k * 0.007)})">${fill(d, mix(M.snowL, M.iceL, 0.4))}</g>`;
    let sp = ""; for (let j = 0; j < 5; j++) { const p = off(Math.min(n, i0 + Math.floor(rnd(sd, j + 80) * (i1 - i0 + 1))), lo * (0.6 * rnd(sd, j + 90) - 0.3)); sp += `M${R(p[0])} ${R(p[1])}h0`; } s += pen(sp, k * 0.012, M.snowL, 0.9);
  }
  return s;
}
const UP = -90;
export function mane(S, o) {
  const k = S.k, t = o.t ?? 0, wet = clamp(o.wet ?? 0), wind = o.wind ?? 0, seed = o.seed ?? 1, lw = Math.max(1.4, k * 0.0072), lt = o.light?.from ?? -1, out = { back: "", top: "", strips: "" }, rr = (a, b) => rnd(a * 1.31 + seed * 7, b);
  const T = { far: { c: mix(M.furD, M.furS, 0.25), d: M.furD, l: M.furS }, back: { c: mix(M.furS, M.fur, 0.12), d: mix(M.furD, M.furS, 0.3), l: M.fur }, mid: { c: mix(M.furS, M.fur, 0.62), d: mix(M.furS, M.furD, 0.25), l: M.furL }, top: { c: mix(M.fur, M.furL, 0.12), d: M.furS, l: M.furL } };
  // a strip in the head's own space: root r [x, y, z], ang deg on the face plane (-90 = up), length, curl (deg over its length), dz how it leans back; grav = how much it falls
  const strip = (i, r, ang, len, curl, dz, grav, hang = 0) => {
    const N = 6, P = [], sx = Math.sign(r[0]) || (i % 2 ? 1 : -1), g = lerp(grav, 0.5, wet), fl = lerp(0, 1, wet), ph = rr(i, 9) * 6.3; let p = [...r], a = ang;
    for (let j = 0; j <= N; j++) {
      const u = j / N, sway = (Math.sin(t * 1.25 + ph - u * 1.6) * 0.022 + Math.sin(t * 2.9 + ph * 2 - u * 2) * 0.007) * u * (1 + Math.abs(wind)), q = S.at(p, u);
      // the wet way: it lies down along the skull and hangs
      const hx = sx * lerp(Math.abs(r[0]), 0.55 + 0.12 * rr(i, 11) + 0.1 * hang, sm(0, 0.45, u)), hy = lerp(r[1], lerp(-0.05, 0.3, rr(i, 12)) + 1.0 * len, u ** 1.25), hq = S.at([hx, hy, lerp(r[2], -0.12, u)], u * 0.6), w = fl * 0.92;
      P.push([lerp(q[0], hq[0], w) + (sway + wind * 0.34 * u ** 1.6 * len) * k, lerp(q[1], hq[1], w) + g * u * u * len * k * 0.55]);
      const st = len / N; a = ang + curl * u ** 1.3; p = [p[0] + Math.cos(a * D2R) * st, p[1] + Math.sin(a * D2R) * st, p[2] + dz * st];
    }
    return P;
  };
  const wide = 1 - 0.42 * wet, dry = 1 - sm(0, 0.35, wet), L = [];
  const add = (z, i, pts, w, tone, more = {}) => L.push([z, () => lock(pts, w * k * wide, { ...tone, lw, k, sd: i + seed * 3, lit: 1, ...more })]);
  // dark ground under everything: no light comes through the mane
  const g = [[-0.66, 0.9], [-0.86, 0.3], [-0.84, -0.2], [-0.62, -0.62], [-0.2, -0.86], [0.24, -0.86], [0.64, -0.6], [0.84, -0.18], [0.84, 0.3], [0.64, 0.9], [0.3, 1.25], [-0.3, 1.25]].map(([x, y], i) => { const w = lerp(1, i > 1 && i < 8 ? 0.72 : 0.85, wet); return S.at([x * w, y * (y < 0 ? lerp(1, 0.75, wet) : 1), -0.25], 0.2); });
  out.back += fill(curve(g), mix(M.furD, INK, 0.35));
  // long hanging strands left and right, behind the jaw: thin, waved, late
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1, u = (i >> 1) / 12, r = [s * lerp(0.62, 0.34, u) + (rr(i, 1) - 0.5) * 0.1, lerp(-0.2, 0.42, rr(i, 2)), -0.22 + 0.16 * rr(i, 3)], len = lerp(0.95, 1.5, rr(i, 4)), P = [];
    for (let j = 0; j <= 7; j++) { const v = j / 7, q = S.at([r[0] + s * 0.2 * Math.sin(v * 2.2) * (1 - 0.6 * wet), r[1], r[2]], v), wv = Math.sin(v * 7.5 + i * 1.9) * 0.035 * v * (1 - 0.5 * wet), sw = (Math.sin(t * 1.1 + i - v * 2) * 0.03 + wind * 0.4 * v) * v; P.push([q[0] + (wv + sw) * k, q[1] + len * v * k * 0.95]); }
    add(-3 + i * 0.02, 300 + i, P, lerp(0.05, 0.13, rr(i, 5)), i % 3 ? T.back : T.mid, { lines: 3, prof: [0.7, 1, 0.95, 0.85, 0.75, 0.6, 0.4, 0.2, 0.03], ice: i % 4 === 0 ? 0.8 * dry : 0, nIce: 2, lit: i % 3 ? 0.3 : 0.8 });
  }
  // three rings round the skull, from behind to the front; the outer ones flick up at their ends like horns
  const ring = (n, id, z, tone, a0, a1, l0, l1, w0, w1, rad, more) => { for (let i = 0; i < n; i++) { const v = (i + 0.5) / n + (rr(id + i, 1) - 0.5) * 0.6 / n, a = lerp(a0, a1, v), s = a < UP ? -1 : 1, c = Math.cos(a * D2R), si = Math.sin(a * D2R), len = lerp(l0, l1, rr(id + i, 2)), up = Math.abs(a - UP) / 110, r = [c * rad * 1.02, -0.06 + si * rad, z + 0.08 * rr(id + i, 6)], curl = s * (rr(id + i, 3) < 0.72 ? -lerp(20, 75, rr(id + i, 4)) : lerp(10, 50, rr(id + i, 4))) * (0.4 + up);
    add(z * 4 + rr(id + i, 7) * 0.4, id + i, strip(id + i, r, a + s * 14 * up, len, curl, -0.25, 0.1 + 0.3 * up), lerp(w0, w1, rr(id + i, 5)), tone, more(i, up, a)); } };
  ring(24, 400, -0.42, T.far, -262, 82, 0.62, 0.98, 0.13, 0.21, 0.44, () => ({ lines: 3, lit: 0.25 }));
  ring(26, 500, -0.28, T.back, -248, 68, 0.52, 0.86, 0.12, 0.2, 0.42, (i) => ({ lines: 4, lit: 0.6, ice: i % 3 === 0 ? dry : 0, nIce: 2 }));
  ring(22, 600, -0.1, T.mid, -232, 52, 0.36, 0.66, 0.11, 0.17, 0.43, (i) => ({ lines: 5, snow: i % 4 === 1 ? 0.6 * dry : 0 }));
  // the big frozen horns: each placed by hand (angle, length, curl, width)
  const H = [[-208, 0.98, 62, 0.19], [-190, 1.06, 48, 0.21], [-168, 1.12, 40, 0.22], [-146, 1.06, 26, 0.2], [-120, 0.88, -30, 0.18], [-97, 0.96, 34, 0.19], [-74, 0.86, 26, 0.17], [-52, 0.98, -20, 0.19], [-30, 1.12, -34, 0.21], [-8, 1.14, -46, 0.22], [12, 1.02, -56, 0.2], [30, 0.94, -60, 0.18]];
  H.forEach(([a, l, cu, w], i) => { const c = Math.cos(a * D2R), si = Math.sin(a * D2R), up = Math.abs(a - UP) / 110, id = 700 + i; add(-1.02 + 0.1 * (i % 3), id, strip(id, [c * 0.43, -0.06 + si * 0.43, -0.2], a + (a < UP ? -10 : 10) * up, l, cu, -0.12, 0.1 + 0.16 * up), w, T.mid, { lines: 6, snow: dry, ice: dry * (0.7 + 0.5 * rr(id, 3)), nIce: 3, n: 8, s0: 3, s1: 7, rim: dry > 0.5 && (i % 2 ? 1 : a > UP) ? mix(M.furL, E.iceRim, 0.6) : null }); });
  L.sort((a, b) => a[0] - b[0]); for (const [, f] of L) out.back += f();
  // loose hairs, thin as breath
  let h1 = "", h2 = ""; for (let i = 0; i < 46; i++) { const a = lerp(-225, 45, rr(i, 20)), s = a < UP ? -1 : 1, P = strip(800 + i, [Math.cos(a * D2R) * 0.5, -0.06 + Math.sin(a * D2R) * 0.5, -0.2], a, lerp(0.6, 1.05, rr(i, 21)), -s * lerp(-40, 120, rr(i, 22)), -0.1, 0.25); (i % 2 ? (v) => (h1 += v) : (v) => (h2 += v))(open(P)); }
  out.back += pen(h1, k * 0.005, M.furS) + pen(h2, k * 0.0042, M.fur);
  // the hairline: strips that rise from the forehead and fall back over the skull, right in front of us
  const TOP = []; for (let i = 0; i < 21; i++) { const v = (i + 0.5) / 21, x = lerp(-0.46, 0.46, v), s = Math.sign(x) || 1, e = Math.abs(x) / 0.46, y = -0.47 + 0.34 * e ** 2.6 + 0.03 * (rr(i, 41) - 0.5), a = UP + x * 135 + (rr(i, 42) - 0.5) * 20, len = lerp(0.42, 0.66, rr(i, 43)) * (1 - 0.15 * e); TOP.push([rr(i, 44) - 2 * e, i, strip(900 + i, [x, y, S.zs(x, y) * 0.95], a, len, s * lerp(-30, 60, rr(i, 45)), -0.75, 0.05), lerp(0.1, 0.17, rr(i, 46))]); }
  TOP.sort((a, b) => a[0] - b[0]); for (const [, i, P, w] of TOP) out.top += lock(P, w * k * wide, { ...(i % 3 === 0 ? T.mid : T.top), lw, k, sd: 900 + i, lines: 5, n: 7, prof: [0.16, 0.55, 0.9, 1, 0.86, 0.62, 0.36, 0.14, 0.02], snow: i % 5 === 2 ? 0.7 * dry : 0, s0: 3 });
  // the strips over the face
  const F = [[[-0.05, -0.5], [0.03, -0.6], [0.13, -0.55], [0.17, -0.42], [0.2, -0.3], [0.27, -0.17]], [[-0.2, -0.47], [-0.29, -0.5], [-0.37, -0.38], [-0.4, -0.2], [-0.47, -0.06], [-0.44, 0.06]], [[-0.36, -0.36], [-0.47, -0.3], [-0.53, -0.1], [-0.55, 0.12], [-0.6, 0.36], [-0.55, 0.62], [-0.58, 0.9]], [[0.36, -0.36], [0.49, -0.28], [0.53, -0.04], [0.54, 0.2], [0.6, 0.42], [0.55, 0.7], [0.6, 1.0]], [[0.08, -0.49], [0.03, -0.38], [-0.02, -0.3], [-0.01, -0.22]]];
  F.forEach((f, i) => { const m = f.length - 1, P = f.map(([x, y], j) => { const u = j / m, q = S.at([x * lerp(1, 0.97, wet), y + wet * 0.12 * u, S.zs(clamp(x, -0.4, 0.4), clamp(y, -0.5, 0.5)) * (Math.abs(x) > 0.45 ? 0.45 : 1.06)], u * 0.8); return [q[0] + (Math.sin(t * 1.5 + i * 2 - u * 2) * 0.014 * u + wind * 0.2 * u * u) * k, q[1]]; }); out.strips += lock(P, [0.05, 0.055, 0.075, 0.075, 0.022][i] * k, { ...T.top, lw: lw * 0.9, k, sd: 960 + i, lines: 2, n: 9, prof: [0.4, 0.8, 1, 0.95, 0.85, 0.7, 0.5, 0.25, 0.04], ice: i === 2 ? 0.5 * dry : 0, nIce: 1 }); });
  if (wet > 0.05) { let dr = ""; for (let i = 0; i < 12; i++) { const u = (t * 0.45 + rr(i, 70)) % 1, s = i % 2 ? 1 : -1, p = S.at([s * lerp(0.45, 0.68, rr(i, 71)), 0.3 + 0.7 * rr(i, 72), 0], 0); dr += icicle([p[0], p[1] + u * u * k * 0.9], k * 0.05, k * 0.008); } out.strips += fill(dr, M.iceL, 0.75 * wet); }
  return out;
}

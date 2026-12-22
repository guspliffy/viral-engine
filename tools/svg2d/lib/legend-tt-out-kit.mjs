// Teke Teke: the painter's KIT of the outdoor sets (station, train, school): boards, snow caps, icicles, trees, falling snow, light. A3 (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   Scene writers need one function of it: fall(t, o) -> { far, mid, near } three svg strings (small behind the people, big in front), slow.
//     o: wind 0..1, a number (steady) or a function (time) -> 0..1 (a GUST: use this for anything that changes, it is summed over time, so nothing jumps) | amt 0..1.5 how much | dir -1 | 1 (to the left | right) | seed | lanes [[x0, x1], ...] where the big near flakes may be (keep them off a face) | col
//   The rest is for the set files: P(pts) path d; shape(pts, fill, { w, seed, a, wob, ink }) a hand-cut inked form; planks(quad, n, o); snowOn(a, b, h, o); icicles(a, b, n, o); cedar(x, y, h, o); print(x, y, s, o); clip(d, inner, blend); glow(x, y, r, col, a); pathS(pts) smooth open path.
// Pure functions of their numbers. Colours follow TT.mood().
import * as TT from "./legend-tt-look.mjs";
const { M, E, hash, mix, lerp, clamp } = TT;
export const r1 = (v) => Math.round(v * 10) / 10, j = (s, a = 1) => (hash(s) * 2 - 1) * a, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1], r0 = (v) => Math.round(v);
export const P = (pts, closed = true) => { let px = r0(X(pts[0])), py = r0(Y(pts[0])), d = `M${px},${py}l`; for (let i = 1; i < pts.length; i++) { const nx = r0(X(pts[i])), ny = r0(Y(pts[i])), dx = nx - px, dy = ny - py; d += (i > 1 && dx >= 0 ? " " : "") + dx + (dy < 0 ? "" : ",") + dy; px = nx; py = ny; } return d + (closed ? "Z" : ""); };
export const pathS = (pts, closed = false, ten = 0.5) => TT.smoothPath(pts, closed, ten).replace(/-?\d+\.\d+/g, (v) => r1(+v));
export const fill = (d, f, a) => (d ? `<path d="${d}" fill="${f}"${a != null && a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}/>` : "");
export const line = (d, c, w, a, cap = "round") => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="${cap}" stroke-linejoin="round"${a != null && a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}/>` : "");
export const clip = (d, inner, blend) => { if (!d || !inner) return ""; const id = TT.uid("o"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}>${inner}</g>`; };
export const g = (inner, a) => (inner ? `<g${a != null && a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}>${inner}</g>` : "");
export const ink = (d, w = 5, seed = 1, c = E.ink) => line(d, c, w) + `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w * 1.75)}" stroke-dasharray="${[0, 1, 2, 3].map((i) => r0(14 + hash(seed * 7 + i) * 70)).join(" ")}" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>`;
export const cut = (pts, seed = 1, amp = 2.5, per = 90) => TT.wob(pts, seed, amp, per);
export const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// a hand-cut form: fill, inner (clipped), ink
export function shape(pts, f, o = {}) {
  const d = o.smooth ? pathS(pts, true, o.ten ?? 0.6) : P(o.wob === 0 ? pts : cut(pts, o.seed ?? 1, o.wob ?? 2.5, o.per ?? 90));
  return fill(d, f, o.a) + (o.inner ? clip(d, o.inner) : "") + (o.w === 0 ? "" : ink(d, o.w ?? 5, o.seed ?? 1, o.ink ?? E.ink));
}
// boards inside a quad [tl, tr, br, bl]; they run tl -> bl. cols = tones, seam, hi = lit edge, grain colour
export function planks(q, n, o = {}) {
  const at = (u, v) => [lerp(lerp(q[0][0], q[1][0], u), lerp(q[3][0], q[2][0], u), v), lerp(lerp(q[0][1], q[1][1], u), lerp(q[3][1], q[2][1], u), v)];
  const seed = o.seed ?? 1, cols = o.cols, T = cols.map(() => ""); let seam = "", hi = "", gr = "", kn = "";
  const us = [0]; for (let i = 0; i < n; i++) us.push(us[i] + 0.8 + 0.4 * hash(seed + i * 3.3)); const tot = us[n];
  const len = Math.hypot(at(0, 1)[0] - at(0, 0)[0], at(0, 1)[1] - at(0, 0)[1]), wid = Math.hypot(at(1, 0)[0] - at(0, 0)[0], at(1, 0)[1] - at(0, 0)[1]) / n;
  for (let i = 0; i < n; i++) {
    const a = us[i] / tot, b = us[i + 1] / tot, h = hash(seed + i * 7.1); T[Math.floor(h * cols.length)] += P([at(a, 0), at(b, 0), at(b, 1), at(a, 1)]);
    if (i) { seam += P([at(a, 0), at(a + j(i) * 0.002, 0.5), at(a, 1)], false); if (o.hi) hi += P([at(a + 0.12 / n, 0.01), at(a + 0.12 / n, 0.99)], false); }
    const m = Math.max(1, Math.round((o.grain ?? 2) * (0.5 + hash(seed + i))));
    for (let k = 0; k < m; k++) { const u = lerp(a, b, 0.25 + 0.55 * hash(seed + i * 5 + k * 1.7)), v = hash(seed + i * 9 + k * 3.1) * 0.8, dv = Math.min(0.99 - v, (90 + 260 * hash(i + k * 2)) / len), e = j(i * 3 + k, 0.12) / n; const A = at(u, v), B = at(u + e, v + dv * 0.5), C = at(u - e * 0.4, v + dv); gr += `M${r0(A[0])},${r0(A[1])}Q${r0(B[0])},${r0(B[1])} ${r0(C[0])},${r0(C[1])}`; }
    if (hash(seed + i * 11.3) < (o.knots ?? 0.25) && wid > 22) { const c = at((a + b) / 2, 0.15 + 0.7 * hash(seed + i * 2.9)), r = wid * 0.12; kn += `M${r0(c[0] - r)},${r0(c[1])}q${r0(r)},${r0(-r * 1.9)} ${r0(2 * r)},0q${r0(-r)},${r0(r * 1.9)} ${r0(-2 * r)},0Z`; }
  }
  return cols.map((c, i) => fill(T[i], c)).join("") + line(gr, o.gc ?? o.seam, o.gw ?? 2.5, o.ga ?? 0.45) + line(kn, o.gc ?? o.seam, 2.5, 0.6) + (o.hi ? line(hi, o.hi, 2.5, o.ha ?? 0.4) : "") + line(seam, o.seam, o.sw ?? 4);
}
// a cap of snow lying on an edge a -> b (left to right), h = height at its middle
export function snowOn(a, b, h, o = {}) {
  const s = o.seed ?? 1, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, N = Math.max(3, Math.round(L / (o.per ?? Math.max(34, h * 1.7)))), over = o.over ?? h * 0.25, c = o.cols ?? [M.snowL, M.snow, M.snowS];
  const top = [], low = [], mid = [];
  for (let i = 0; i <= N; i++) { const u = i / N, k = (i === 0 || i === N ? (o.open ? 0.85 : 0.35) : 0.8 + 0.4 * hash(s + i * 2.3)), x = a[0] + ux * L * u, y = a[1] + uy * L * u, e = i === 0 ? -over : i === N ? over : j(s + i, L / N * 0.18); top.push([x + ux * e, y + uy * e - h * k]); low.push([x + ux * e * 0.7, y + uy * e + h * (0.08 + 0.26 * hash(s + i * 5.7))]); mid.push([x + ux * e, y + uy * e - h * k * (0.3 + 0.28 * hash(s + i * 3.9))]); }
  const d = pathS(top.concat(low.slice().reverse()), true, 0.8), dm = pathS([[top[0][0] - 60, top[0][1] - h * 2], ...mid.map((p) => p), [top[N][0] + 60, top[N][1] - h * 2]], true, 0.5);
  const hi = pathS(top.map((p, i) => [p[0] + 1, p[1] + h * (0.16 + 0.1 * hash(s + i * 9))]).slice(0, Math.max(3, Math.ceil(N * 0.8))), false, 0.8);
  return fill(d, c[2]) + clip(d, fill(dm, c[1]) + line(hi, c[0], Math.max(3, h * 0.2), 0.95)) + (o.w === 0 ? "" : ink(d, o.w ?? 4.5, s));
}
export function icicles(a, b, n, o = {}) {
  const s = o.seed ?? 1, L = o.len ?? 60; let d = "", hi = "";
  for (let i = 0; i < n; i++) { const u = (i + 0.5 + j(s + i * 3.7, 0.42)) / n, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - 3, l = L * (0.25 + 0.95 * hash(s + i * 5.3) ** 1.6), w = Math.min(l * 0.2, 5 + l * 0.085); d += `M${r1(x - w)},${r1(y)}Q${r1(x - w * 0.45)},${r1(y + l * 0.55)} ${r1(x + j(i, 1.5))},${r1(y + l)}Q${r1(x + w * 0.55)},${r1(y + l * 0.5)} ${r1(x + w)},${r1(y)}Z`; if (l > 18) hi += `M${r1(x - w * 0.3)},${r1(y + 4)}L${r1(x - w * 0.1)},${r1(y + l * 0.6)}`; }
  return fill(d, o.col ?? M.ice, o.a ?? 1) + line(hi, o.hi ?? E.irisTTL, Math.max(2, L * 0.045), 0.9) + (o.w === 0 ? "" : line(d, E.ink, o.w ?? 3));
}
// a dark cedar with snow on its tiers; (x, y) = foot
export function cedar(x, y, h, o = {}) {
  const s = o.seed ?? 1, n = o.tiers ?? 7, W0 = h * (o.wide ?? 0.21); let body = [[x - h * 0.012, y - h]], R = [], sn = "";
  for (let i = 1; i <= n; i++) { const u = i / n, yy = y - h + h * 0.93 * u, w = W0 * (0.16 + 0.84 * u ** 0.85) * (0.86 + 0.28 * hash(s + i)), w2 = w * 0.5, w3 = W0 * (0.16 + 0.84 * u ** 0.85) * (0.86 + 0.28 * hash(s + i + 50));
    body.push([x - w * 0.55, yy - h * 0.045], [x - w, yy + j(s + i * 2, h * 0.012)], [x - w * 0.72, yy - h * 0.004], [x - w2, yy - h * 0.012]); R.push([x + w3 * 0.55, yy - h * 0.045], [x + w3, yy + j(s + i * 4, h * 0.012)], [x + w3 * 0.7, yy - h * 0.002], [x + w2, yy - h * 0.012]);
    if (o.snow !== 0) for (const [sd, ww] of [[-1, w], [1, w3]]) { if (hash(s + i * 7 + sd) < 0.2) continue; const a = 0.3 + 0.2 * hash(s + i * 3 + sd); sn += `M${r0(x + sd * ww * 0.97)},${r0(yy - h * 0.004)}Q${r0(x + sd * ww * 0.7)},${r0(yy - h * 0.05)} ${r0(x + sd * ww * a)},${r0(yy - h * 0.066)}Q${r0(x + sd * ww * 0.55)},${r0(yy - h * 0.022)} ${r0(x + sd * ww * 0.97)},${r0(yy - h * 0.004)}Z`; } }
  const d = P(body.concat(R.reverse())); return fill(P(box(x - h * 0.014, y - h * 0.12, x + h * 0.014, y)), o.trunk ?? M.sky) + fill(d, o.col ?? M.far) + (o.shade ? clip(d, fill(P([[x + W0 * 0.12, y - h], [x + W0 * 1.4, y - h], [x + W0 * 1.4, y], [x + W0 * 0.3, y]]), o.shade)) : "") + fill(sn, o.snowCol ?? M.snowS, o.sa ?? 0.9) + (o.w ? line(d, E.ink, o.w) : "");
}
// one shoe print in snow: sole + heel, lying in perspective. s = length px, sq = flatness, ang = direction in degrees (0 = away from us)
export function print(x, y, s, o = {}) {
  const sq = o.sq ?? 0.42, a = (o.ang ?? 0) * Math.PI / 180, pt = (u, v) => { const X0 = u * Math.cos(a) - v * Math.sin(a), Y0 = u * Math.sin(a) + v * Math.cos(a); return [x + X0 * s, y + Y0 * s * sq]; };
  const sole = [[-0.16, 0.02], [-0.19, -0.26], [-0.08, -0.5], [0.1, -0.48], [0.18, -0.24], [0.13, 0.03]].map((p) => pt(...p)), heel = [[-0.12, 0.14], [-0.13, 0.38], [0, 0.48], [0.12, 0.37], [0.11, 0.14]].map((p) => pt(...p));
  const d = pathS(sole, true, 0.8) + pathS(heel, true, 0.8); return { d, lit: pathS(sole.slice(2, 6).map((p) => [p[0] + s * 0.03, p[1] + s * 0.05 * sq]), false, 0.8) + pathS(heel.slice(1, 5).map((p) => [p[0] + s * 0.03, p[1] + s * 0.05 * sq]), false, 0.8) };
}
export function prints(list, o = {}) { let d = "", l = ""; for (const p of list) { const q = print(...p); d += q.d; l += q.lit; } return fill(d, o.col ?? M.snowD, o.a ?? 0.75) + line(l, o.lit ?? M.snowL, o.lw ?? 4, o.la ?? 0.8); }
// light in the air: ONE soft fall-off, no ring, no edge (screen). a = strength at the source
export const glow = (x, y, r, col, a = 0.1, seed = 3, sq = 1) => { const id = TT.uid("g"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r1(a * 300) / 100}"/><stop offset=".22" stop-color="${col}" stop-opacity="${r1(a * 150) / 100}"/><stop offset=".55" stop-color="${col}" stop-opacity="${r1(a * 50) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(r * sq)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
// low snow humps along the bottom or in front of something
export function humps(x0, x1, y, h, o = {}) {
  const s = o.seed ?? 1, N = Math.max(3, Math.round((x1 - x0) / (o.per ?? 150))), top = [], c = o.cols ?? [M.snowL, M.snow, M.snowS]; for (let i = 0; i <= N; i++) { const u = i / N, k = o.taper ? Math.sin(Math.PI * clamp(u, 0.06, 0.94)) : o.sink ? sm((o.sink > 0 ? 1 - u : u) * 1.6) : 1; top.push([lerp(x0, x1, u), y - h * (0.35 + 0.65 * hash(s + i * 2.7)) * k + (o.sink ? (1 - k) * h * 1.4 : 0)]); }
  const yb = o.yb ?? y + h * 1.5, d = pathS(top, false, 0.9) + `L${r0(x1)},${r0(yb)}L${r0(x0)},${r0(yb)}Z`, low = pathS([...top.map((p, i) => [p[0], p[1] + h * (0.35 + 0.35 * hash(s + i * 4.1))]), [x1, yb + 40], [x0, yb + 40]], true, 0.6), hi = pathS(top.map((p, i) => [p[0], p[1] + h * 0.1]), false, 0.9);
  return fill(d, c[1]) + clip(d, fill(low, c[2], 0.75) + line(hi, c[0], Math.max(4, h * 0.13), 0.9)) + (o.w === 0 ? "" : ink(pathS(top, false, 0.9), o.w ?? 4.5, s));
}
// ---------------------------------------------------------------- falling snow in three depths
const DEPTH = [{ n: 95, v: 62, r: [1.6, 3], drift: 26, blow: 420 }, { n: 42, v: 112, r: [4, 6.5], drift: 40, blow: 760 }, { n: 11, v: 185, r: [11, 19], drift: 60, blow: 1300 }];
export function fall(t, o = {}) {
  const w = o.wind ?? 0, dir = o.dir ?? -1, amt = o.amt ?? 1, seed = o.seed ?? 5, fn = typeof w === "function"; let I = 0;
  if (fn) { const N = Math.max(1, Math.ceil(t * 30)), h = t / N; for (let i = 0; i < N; i++) I += clamp(w((i + 0.5) * h)) * h; } else I = w * t;
  const now = fn ? clamp(w(t)) : w, out = DEPTH.map((D, k) => {
    let d = "", d2 = ""; const m = 60, n = Math.round(D.n * amt);
    for (let i = 0; i < n; i++) {
      const s = seed + k * 300 + i * 2.37, z = 0.7 + 0.6 * hash(s + 9), vy = D.v * z * (1 + 0.5 * now * 0), r = lerp(D.r[0], D.r[1], hash(s + 4)), y = ((hash(s + 1) * 2040 + vy * t) % 2040) - m;
      let x = hash(s) * 1200 + D.drift * Math.sin(t * (0.5 + 0.5 * hash(s + 2)) + s * 5) + dir * I * D.blow * z; x = (((x % 1200) + 1200) % 1200) - m;
      if (k === 2 && o.lanes && !o.lanes.some(([a, b]) => x > a && x < b)) continue;
      const st = now * D.blow * z / 30 * 0.55 * dir, sy = D.v / 30 * 0.5 * now;      // stretched along its own way in a gust: real distance per frame
      if (k < 2) { const a = hash(s + 6) * 3, q = r * 0.55; const e = `M${r1(x)},${r1(y)}l${r1(Math.cos(a) * q + st)},${r1(Math.sin(a) * q * 0.6 + sy)}`; if (hash(s + 8) < 0.45) d2 += e; else d += e; }
      else { const N = 7, rot = t * j(s, 0.7) + s; let q = []; for (let c = 0; c < N; c++) { const an = c / N * 6.283 + rot, rr = r * (0.78 + 0.42 * hash(s + c * 1.9)); q.push([x + Math.cos(an) * rr + (Math.cos(an) * dir < 0 ? -st : 0), y + Math.sin(an) * rr * 0.86]); } d += pathS(q, true, 0.95); d2 += pathS([[x - r * 0.45, y - r * 0.25], [x - r * 0.05, y - r * 0.5], [x + r * 0.35, y - r * 0.3]], false, 0.9); }
    }
    const c = o.col ?? M.snowL; return k < 2 ? line(d, k ? c : mix(c, M.snowS, 0.4), D.r[1] * 1.9, k ? 0.92 : 0.8) + line(d2, k ? mix(c, M.snowS, 0.25) : mix(c, M.snowS, 0.6), D.r[0] * 2, 0.9) : fill(d, mix(c, M.snowS, 0.22), 0.94) + line(d2, c, 6, 0.95);
  });
  return { far: out[0], mid: out[1], near: out[2] };
}

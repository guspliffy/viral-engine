// What are you eating, Grandma?: THE TAIL, a creature of its own (T1, 26 Dec 2026). Orange, black bands that wrap round it, short dense fur, lit. Truth: design/DESIGN.md, keys n4 n5.
// ============================== USAGE ==============================
//   import { tail } from "./folklore/cast/tg-tail.mjs";   TL.resetIds(), TL.mood() first. Whole shots with it: TC.ankle, TC.eat35 (tg-closeups.mjs).
//   tail({ pts: [[x, y], ...] root -> tip (4+ points, a soft line; later parts lie over earlier ones, so it may cross itself) | from, via: [..], to,
//        coil: { at: [x, y], r (half width of the leg), loops = 2, tight 0..1, ang deg (lean of the leg), side 1 | -1 (comes from the right | left) }, after: [[x, y], ...] (its way from the leg to the tip),
//        w = 170 (full width), grow 0..1 (how much of the way it has gone, tip first: it creeps along its own line like a snake), wave px (alive; still: [s0, s1] = the part that is held), tip 0..1 (rolls in), tipSide 1 | -1, zone (length of the moving tip, in w),
//        flick 0..1 (the tip jerks), squeeze 0..1 (muscles swell), bitten: true (the tip end is bitten off) | bittenAt: "root" (the beginning is), win: [y0, y1] (leave out what lies outside), light, t })
//     -> { back: "", front, svg, at: { root, tip, len, along(s) -> [x, y], dirAt(s) -> deg } }      With a coil: leg first, then svg over it; behind the leg nothing shows.
//   Bands and fur are nailed to the tail (counted from the tip): when it moves on, they move with it. Its tip curls slowly when she enjoys herself; fast only in 13 (snap) and 36 (flick).
//   In the body views (UNDER, TWO, BOYF, BED): w 50-90, pts by hand, tip .4 + .3 * sin(t * 1.6). Weight KB: w 170 one round 80, w 60-90 40-60.
import * as TL from "../../legend-tg-look.mjs";
import { f1, ss, l2, dist, strokeD, strokeIn, fill, lightDir, inkW } from "./tg-hands.mjs";
const { M, E, clamp, lerp, mix, hash } = TL, D = Math.PI / 180, pt = (p) => `${f1(p[0])} ${f1(p[1])}`;
const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);

// the rounds the tail makes about a leg: each front half is a broad sausage across the leg whose ends turn away behind it; behind the leg nothing is seen -> one list of points per front half
export function coilPts({ at, r, loops = 2, tight = 0.6, w = 170, ang = 0, side = 1 }) {
  const R = r + w * lerp(0.34, 0.16, tight), pitch = w * lerp(1.02, 0.8, tight), c = Math.cos(ang * D), s = Math.sin(ang * D), sag = w * lerp(0.34, 0.2, tight), drop = w * lerp(0.3, 0.16, tight);
  return Array.from({ length: loops }, (_, k) => Array.from({ length: 7 }, (_, i) => { const u = i / 6, x = lerp(R, -R, u) * side, y = (k - (loops - 1) / 2) * pitch + sag * Math.sin(Math.PI * u) + drop * (u - 0.5); return [at[0] + x * c - y * s, at[1] + x * s + y * c]; }));
}
// the line of the whole tail, sampled evenly: [x, y, z, dir]; z -1 = behind the leg (not drawn)
function lineOf(o, step) {
  const P = o.pts ?? [o.from, ...(o.via ?? []), ...(o.to ? [o.to] : [])], S = [], sec = [P.map((p) => p.slice(0, 2))];
  if (o.coil) coilPts({ w: o.w, ...o.coil }).forEach((q, k, all) => { if (k) sec.push(q); else sec[0].push(...q); if (k === all.length - 1) sec[k].push(...(o.after ?? [])); });
  sec.forEach((P, k) => { const n = P.length, g = (i) => P[clamp(i, 0, n - 1)]; if (k) { const a = S[S.length - 1]; S.push([a[0], a[1], -1], [P[0][0], P[0][1], -1]); } for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], m = Math.max(4, Math.ceil(dist(b, c) / step)); for (let j = 0; j < m; j++) { const u = j / m; S.push([cr(a[0], b[0], c[0], d[0], u), cr(a[1], b[1], c[1], d[1], u), 1]); } } S.push([...P[n - 1], 1]); });
  const A = [0]; for (let i = 1; i < S.length; i++) A.push(A[i - 1] + dist(S[i], S[i - 1])); const full = A[A.length - 1], len = full * clamp(o.grow ?? 1, 0.02, 1), N = Math.max(6, Math.round(len / step)), C = []; let j = 0;
  for (let i = 0; i <= N; i++) { const d = i / N * len; while (j < A.length - 2 && A[j + 1] < d) j++; const u = clamp((d - A[j]) / (A[j + 1] - A[j] || 1)); C.push([lerp(S[j][0], S[j + 1][0], u), lerp(S[j][1], S[j + 1][1], u), S[j][2] < 0 || S[j + 1][2] < 0 ? -1 : 1]); }
  const st = len / N, wv = o.wave ?? 0, nb = (i, k) => { const q = clamp(i + k, 0, N); return C[q][2] === C[i][2] ? C[q] : C[i]; }, dirs = C.map((_, i) => { const a = nb(i, -1), b = nb(i, 1); return Math.atan2(b[1] - a[1], b[0] - a[0]); });
  // alive: a slow wave runs down it; only where nothing holds it (hold: [s0, s1] of the line stays still)
  const [h0, h1] = o.still ?? [2, 2]; if (wv) C.forEach((p, i) => { const s = i / N, k = Math.sin(Math.PI * clamp(s * 1.02)) * (1 - ss(h0 - 0.12, h0, s) * (1 - ss(h1, h1 + 0.1, s))), v = Math.sin(i * st / (o.w * 1.5) - (o.t ?? 0) * 2.1) * wv * k; p[0] -= Math.sin(dirs[i]) * v; p[1] += Math.cos(dirs[i]) * v; });
  // the tip curls / flicks: its last part turns more and more
  const cv = (o.tip ?? 0) * (o.tipSide ?? 1) * 165 + (o.flick ?? 0) * 75, zone = Math.min(len * 0.6, o.w * (o.zone ?? 3.6)), k0 = Math.max(1, N - Math.round(zone / st)); if (cv) { let x = C[k0][0], y = C[k0][1], a0 = 0; for (let i = k0 + 1; i <= N; i++) { const u = (i - k0) / (N - k0), b = C[i], d0 = dirs[Math.min(N, i)]; a0 = cv * D * Math.pow(u, 1.25); x += Math.cos(d0 + a0) * st; y += Math.sin(d0 + a0) * st; C[i] = [x, y, b[2]]; } }
  for (let i = 0; i <= N; i++) { const a = nb(i, -1), b = nb(i, 1); C[i][3] = Math.atan2(b[1] - a[1], b[0] - a[0]); }
  return { C, N, st, len };
}

// ============================== THE TAIL
export function tail(o) {
  const w = o.w ?? 170, big = w > 90, step = w * 0.085, { C, N, st, len } = lineOf({ ...o, w }, step), t = o.t ?? 0, L = o.light ?? lightDir(), lw = o.ink ?? inkW(w * 1.1), bit = !!o.bitten, seed = o.seed ?? 3, back = o.bittenAt === "root";
  const dT = (i) => (N - i) * st, prof = (i) => { const d = dT(i), e = d / w; let h = w / 2 * lerp(1, 0.93, ss(0, 1, 1 - i / N)); if (!bit) h *= e > 1.7 ? 1 : lerp(0.62, 1, ss(0, 1.7, e)); return h * (1 + 0.035 * Math.sin(d / w * 2.3 + t * 1.7)) * (1 + (o.squeeze ?? 0) * 0.07 * Math.sin(d / w * 5)); };
  const turn = C.map((_, i) => { const z = (k) => { const q = clamp(i + k, 0, N); return C[q][2] === C[i][2] ? C[q] : C[i]; }, a = z(-2)[3], b = z(2)[3]; let q = b - a; while (q > Math.PI) q -= 2 * Math.PI; while (q < -Math.PI) q += 2 * Math.PI; return q / (st * (Math.min(N, i + 2) - Math.max(0, i - 2)) || 1); });
  // a point of the tail: i along the line (may be a fraction), q across -1 .. 1; the inner side of a tight bend never folds over
  let LO = 0, HI = N; const at = (i0, q) => { const i = clamp(i0, LO, HI), over = i0 - i, j = clamp(Math.floor(i), LO, HI - 1), u = clamp(i - j), a = C[j], b = C[j + 1]; let da = b[3] - a[3]; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; const an = a[3] + da * u, k = lerp(turn[j], turn[j + 1], u); let h = prof(i); if (k && Math.sign(k) === Math.sign(q)) h = Math.min(h, 0.96 / Math.abs(k)); return [lerp(a[0], b[0], u) - Math.sin(an) * h * q + Math.cos(an) * over * st, lerp(a[1], b[1], u) + Math.cos(an) * h * q + Math.sin(an) * over * st]; };
  // fur teeth are nailed to the tail (counted from the tip), so they travel with it
  const idx = (d) => N - d / st, teeth = (i0, i1, sg) => { const s = w * 0.092, out = []; const k1 = Math.floor(dT(i0) / s), k0 = Math.ceil(dT(i1) / s); out.push(at(i0, sg)); for (let k = k1; k >= k0; k--) { const h = hash(k * 1.7 + sg * 9 + seed), i = idx(k * s); if (i < i0 || i > i1) continue; out.push(at(i, sg * 0.985)); if (i + 1 < i1) out.push(at(i + s / st * 0.8, sg * (1.03 + 0.17 * h * h))); } out.push(at(i1, sg)); return out; };
  const poly = (P) => "M" + P.map(pt).join("L");
  const endCap = () => { if (bit) return []; const h = prof(N), a = C[N][3], c = C[N], out = []; for (let i = 0; i <= 12; i++) { const v = lerp(-1.5, 1.5, i / 12), long = 1.6 * Math.pow(Math.max(0, Math.cos(v)), 0.9) + 0.1, r = i % 2 ? 0.92 : 1.02 + 0.08 * hash(i + seed); out.push([c[0] + (Math.cos(a) * long - Math.sin(a) * Math.sin(v)) * h * r, c[1] + (Math.sin(a) * long + Math.cos(a) * Math.sin(v)) * h * r]); } return out; };
  // pieces: cut where it goes behind / in front, and every few widths so it can lie over itself
  const cut = [0]; for (let i = 1; i < N; i++) if (C[i][2] !== C[i - 1][2] || (i - cut[cut.length - 1]) * st > w * 2.6) { if (i - cut[cut.length - 1] >= 2) cut.push(i); } if (N - cut[cut.length - 1] < 5 && cut.length > 1 && C[N][2] === C[cut[cut.length - 1] - 1][2]) cut.pop(); cut.push(N);
  const nx = (i) => -Math.sin(C[clamp(i, 0, N)][3]), ny = (i) => Math.cos(C[clamp(i, 0, N)][3]), P = w * 0.92, out = { back: "", front: "" };
  const zig = (d, amp, sd, bow) => Array.from({ length: 19 }, (_, j) => { const q = lerp(-1.18, 1.18, j / 18), e = bow * (1 - q * q) + (j % 2 ? amp : -amp * 0.4) * (0.6 + 0.8 * hash(sd + j * 1.3)) + w * 0.035 * Math.sin(q * 3 + sd); return at(idx(d - e), clamp(q, -1.18, 1.18)); });
  for (let c = 0; c < cut.length - 1; c++) {
    const i0 = cut[c], i1 = cut[c + 1], last = c === cut.length - 2, first = c === 0; if (C[Math.min(N, i0 + 1)][2] < 0) continue; if (o.win) { let y0 = 1e9, y1 = -1e9; for (let i = i0; i <= i1; i++) { y0 = Math.min(y0, C[i][1]); y1 = Math.max(y1, C[i][1]); } if (y1 + w < o.win[0] || y0 - w > o.win[1]) continue; } LO = i0; while (LO > 0 && C[LO - 1][2] > 0) LO--; HI = i1; while (HI < N && C[HI + 1][2] > 0) HI++; if (C[LO][2] < 0) LO++; if (C[HI][2] < 0) HI--; const capA = !first && i0 - 1 <= LO, capB = !last && i1 + 1 >= HI && HI < N, e0 = Math.max(LO, i0 - (first ? 0 : 1.2)), e1 = Math.min(HI, i1 + (last ? 0 : 1.6)), A = teeth(e0, e1, -1), B = teeth(e0, e1, 1), turnAway = (i, sg) => Array.from({ length: 17 }, (_, k) => { const v = lerp(-1.5, 1.5, k / 16), r = k % 2 ? 0.95 : 1.05 + 0.05 * hash(k + i); return at(i + sg * Math.cos(v) * w * 0.4 * r / st, Math.sin(v) * r); }), tip = last ? endCap() : capB ? turnAway(HI, 1) : [], tail0 = capA ? turnAway(LO, -1).reverse() : [], d = poly([...A, ...tip, ...B.slice().reverse(), ...tail0]) + "Z", id = TL.uid("t");
    const line = tip.length && tail0.length ? d : tip.length ? poly([...A, ...tip, ...B.slice().reverse()]) : tail0.length ? poly([...B.slice().reverse(), ...tail0, ...A]) : poly(A) + poly(B); let ins = "";
    // light: which side of the tail is turned to it, smoothly along the piece
    const lit = (i) => clamp((nx(i) * L[0] + ny(i) * L[1]) * 1.5, -1, 1), run = (q0, q1, m = Math.max(4, Math.round((e1 - e0) / 3))) => { const a = [], b = []; for (let j = 0; j <= m; j++) { const i = lerp(e0 - (capA ? w * 0.5 / st : 1), e1 + (capB ? w * 0.5 / st : 1), j / m), k = Math.round(clamp(i, 0, N)); a.push(at(i, q0(k, j))); b.push(at(i, q1(k, j))); } return poly([...a, ...b.reverse()]) + "Z"; };
    const wob = (k) => 0.05 * Math.sin(dT(k) / w * 6.1) + 0.03 * Math.sin(dT(k) / w * 13);
    const tightAt = (k, sd) => Math.sign(turn[k]) === sd ? clamp((Math.abs(turn[k]) * w * 0.5 - 0.6) / 0.3) : 0, bandOf = (f, sg, q1) => [-1, 1].map((sd) => run(() => sd * 1.3, (k) => sd * lerp(1.3, q1 + wob(k), clamp(f(k) * sg * sd * 1.25) * (q1 > 0.7 ? 1 - tightAt(k, sd) : 1)))).join("");
    ins += fill(bandOf(lit, -1, 0.15), M.tlS) + fill(bandOf(lit, 1, 0.5), M.tlL);
    if (big) { // short lying hair in the orange
      let hd = "", hl = ""; const s = w * 0.2, k1 = Math.floor(dT(e0) / s), k0 = Math.max(0, Math.floor(dT(e1) / s)); for (let k = k1; k >= k0; k--) for (let j = 0; j < 5; j++) { const h = hash(k * 5.3 + j * 2.1 + seed), h2 = hash(k * 2.9 + j * 7.7 + seed), q = -0.84 + j * 0.42 + (h - 0.5) * 0.3, i = idx((k + h2) * s), l = w * (0.09 + 0.08 * h) / st; if (i < e0 - 2 || i > e1) continue; const a = at(i, q), b = at(i + l, q * 1.04 + (h2 - 0.5) * 0.06); (q * lit(Math.round(clamp(i, 0, N))) > 0 ? (hl += `M${pt(a)}L${pt(b)}`) : (hd += `M${pt(a)}L${pt(b)}`)); }
      ins += `<path d="${hd}" stroke="${mix(M.tlS, E.ink, 0.35)}" stroke-width="${f1(w * 0.016)}" stroke-linecap="round" opacity=".75"/><path d="${hl}" stroke="${mix(M.tlL, M.tw, 0.55)}" stroke-width="${f1(w * 0.015)}" stroke-linecap="round"/>`; }
    // the black bands wrap round it, each one different
    let bd = "", bl = "", bs = ""; const b1 = Math.floor(dT(e0) / P) + 1, b0 = Math.max(0, Math.floor(dT(e1) / P) - 1);
    for (let b = b1; b >= b0; b--) { const h = hash(b * 3.7 + seed), dm = (b + 0.62) * P + (h - 0.5) * P * 0.12, wd = P * (0.165 + 0.06 * h); if (b === 0 && !bit) { bd += poly([...zig(dm + wd * 0.2, w * 0.05, b * 9 + 2, w * 0.2), ...[1.2, 0.5, 0, -0.5, -1.2].map((q) => at(N + w * 1.6 / st, q * 1.6))]) + "Z"; continue; }
      bd += poly([...zig(dm + wd, w * 0.045, b * 9 + 1, w * 0.17), ...zig(dm - wd, w * 0.06, b * 9 + 5, w * 0.17).reverse()]) + "Z";
      if (big) for (let j = 0; j < 7; j++) { const hh = hash(b * 11 + j), q = lerp(0.2, 0.95, hh), i = idx(dm + (hash(b + j * 3.1) - 0.5) * wd * 1.5 - w * 0.15), k = Math.round(clamp(i, 0, N)); if (i < e0 || i > e1) continue; bl += `M${pt(at(i, lit(k) * q))}L${pt(at(i + w * 0.11 / st, lit(k) * q))}`; }
      if (h > 0.62) bs += strokeD([1.15, 0.7, 0.2].map((q) => at(idx(dm - P * 0.5 - w * 0.1 * (1 - q)), q * (h > 0.8 ? 1 : -1))), w * 0.08, 0.05, 0.9); }
    ins += fill(bd + bs, M.tk) + (bl ? `<path d="${bl}" stroke="${M.tkL}" stroke-width="${f1(w * 0.024)}" stroke-linecap="round"/>` : "");
    for (const [on, i, sg] of [[capA, LO, -1], [capB, HI, 1]]) if (on) ins += fill(poly([...[-1.3, -0.7, -0.2, 0.3, 0.8, 1.3].map((q, k) => at(i + sg * (w * (0.04 + 0.1 * (1 - q * q) + (k % 2 ? 0.03 : 0))) / st, q)), at(i + sg * w / st, 1.3), at(i + sg * w / st, -1.3)]) + "Z", E.ink, 0.42);
    if (last && !bit) ins += `<path d="${[-0.6, -0.25, 0.1, 0.5].map((q, j) => `M${pt(at(N - 4 - j % 2, q))}L${pt(at(N + 2, q * 0.9))}`).join("")}" stroke="${M.tkL}" stroke-width="${f1(w * 0.022)}" stroke-linecap="round"/>`;
    // edge light
    const up = (k) => clamp((-nx(k) * 0.6 - ny(k) * 0.8) * 1.6, -1, 1); ins += fill(bandOf(lit, 1, 0.88), mix(M.tlL, M.tw, 0.6), 0.9) + fill(bandOf(up, 1, 0.93), E.rim, 0.5);
    const svg = `<path d="${line}" fill="none" stroke="${E.ink}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/><path d="${line}" transform="translate(${f1(lw * 0.32)} ${f1(lw * 0.4)})" fill="none" stroke="${E.ink}" stroke-width="${f1(lw * 1.7)}" stroke-linejoin="round"/><defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${M.tl}"/><g clip-path="url(#${id}c)">${ins}</g>`;
    out[C[Math.min(N, i0 + 1)][2] < 0 ? "back" : "front"] += svg;
  }
  // bitten off short: dark wet tufts, nothing else
  const stump = (i, sgn) => { const a = C[i][3] + (sgn < 0 ? Math.PI : 0), c = C[i], h = prof(i), nA = [-Math.sin(a), Math.cos(a)]; let s1 = "", s2 = "", s3 = ""; const dk = mix(M.tlS, E.ink, 0.55);
    const row = (n, back0, lk, wk) => { let o1 = "", o2 = "", o3 = ""; for (let j = 0; j < n; j++) { const q = lerp(-0.93, 0.93, j / (n - 1)), r = hash(j * 2.3 + seed + n), ll = w * (0.26 + 0.3 * r) * (1 - 0.3 * q * q) * lk, b = [c[0] + nA[0] * q * h - Math.cos(a) * w * back0, c[1] + nA[1] * q * h - Math.sin(a) * w * back0], aa = a + q * 0.42 + (r - 0.5) * 0.55, e = pol(b, aa, ll + w * back0), m = [(b[0] + e[0]) / 2 + nA[0] * h * 0.08 * (r - 0.4), (b[1] + e[1]) / 2 + nA[1] * h * 0.08 * (r - 0.4)], tr = strokeD([b, l2(b, m, 0.5), m, e], w * wk, 0.02, 0.85); o1 += strokeD([b, l2(b, m, 0.5), m, pol(e, aa, lw * 1.6)], w * wk + lw * 2.2, 0.02, 0.9); if (j % 4 === 1) o3 += tr; else o2 += tr; } return [o1, o2, o3]; };
    const A = row(9, 0.2, 1, 0.24), B = row(7, 0.3, 0.62, 0.22); s1 = A[0]; s2 = A[1]; s3 = A[2]; const wet = fill(B[1] + B[2], mix(M.tk, dk, 0.45));
    return fill(s1, E.ink) + fill(s2, dk) + fill(s3, mix(M.tlS, dk, 0.4)) + wet + [1, 3, 5, 8, 9].map((j) => { const q = -0.95 + j * 0.19, b = [c[0] + nA[0] * q * h, c[1] + nA[1] * q * h]; return strokeIn([b, [b[0] + Math.cos(a + q * 0.5) * w * 0.12, b[1] + Math.sin(a + q * 0.5) * w * 0.12]], w * 0.03, { col: mix(M.tkL, E.rim, 0.5) }); }).join(""); };
  const pol = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
  if (bit) out[C[N][2] < 0 ? "back" : "front"] += stump(N, 1); if (back) out[C[0][2] < 0 ? "back" : "front"] = stump(0, -1) + out[C[0][2] < 0 ? "back" : "front"];
  return { ...out, svg: out.back + out.front, at: { tip: C[N].slice(0, 2), root: C[0].slice(0, 2), len, along: (s) => C[Math.round(clamp(s) * N)].slice(0, 2), dirAt: (s) => C[Math.round(clamp(s) * N)][3] / D } };
}

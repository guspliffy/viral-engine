// THE MULE'S BRUSHES (Hide your teeth): what every view of her is painted with. Opus, 24 Dec 2026. The shot writer does not need this file (USAGE: hm-mule.mjs); the look = legend-hm-look.mjs.
//   path(pts, closed)  a line through points; a point [x, y, 1] is a sharp corner        tape(pts, w, a, b)  a brush stroke that swells (a / b = width share at its ends)
//   piece(P, map, st)  a painted part: P = { o outline, sh dark planes, li light planes, fi fire-lit edges, mo moon-lit edges, ln ink lines, ha hatchings } in the units it was drawn in, map moves its points
//   bone(A0, B0, A, B, w0, w1) -> map: a part drawn between A0 and B0 now lies between A and B      ik(A, B, l1, l2, side) -> the joint
//   jet({...}) her fire      mouth({...}) the torn hole      hoof({...})      ribFire({...})      breathAt(t), sobAt(t)
import * as HM from "../../legend-hm-look.mjs";
const { E, lerp, clamp, mix, uid } = HM;
export const INK = E.ink, TAU = Math.PI * 2;
// path precision: 10 = a tenth of a unit, 1 = whole units (the far drawing is scaled down to a quarter)
let PR = 10; export const precision = (p) => { const o = PR; PR = p; return o; };
export const f1 = (v) => Math.round(v * PR) / PR, P2 = (p) => `${f1(p[0])} ${f1(p[1])}`;
export const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (v) => Math.hypot(v[0], v[1]), unit = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; }, lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const frac = (v) => v - Math.floor(v);
export const breathAt = (t) => Math.sin(TAU * (t / 2.4 - 0.25));
// a sob: two short jerks and a long one, then a held breath (1.9 s)
export const sobAt = (t) => { const p = frac(t / 1.9) * 1.9; let j = 0; for (const [a, h, d] of [[0.05, 0.75, 0.2], [0.36, 0.8, 0.2], [0.7, 1, 0.5]]) { const q = p - a; if (q > 0) j = Math.max(j, h * sm(0, 0.07, q) * (1 - sm(0.07, 0.07 + d, q))); } return j; };

const rel = (v) => { const r = Math.round(v * PR); if (r === 0) return "0"; const a = Math.abs(r), w = Math.floor(a / PR), d = a % PR; return (r < 0 ? "-" : "") + (w || !d ? w : "") + (d ? "." + d : ""); };
const cat = (a) => { let s = ""; for (const v of a) { const q = rel(v); s += s && q[0] !== "-" ? " " + q : q; } return s; };
export function path(p, closed = true) {
  const N = p.length, g = (i) => (closed ? p[(i + N * 2) % N] : p[clamp(i, 0, N - 1)]); let x = f1(p[0][0]), y = f1(p[0][1]), d = `M${x} ${y}c`;
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2), l = Math.hypot(c[0] - b[0], c[1] - b[1]), t1 = b[2] ? sub(c, b) : sub(c, a), t2 = c[2] ? sub(c, b) : sub(e, b);
    const lim = (v, cor) => { const q = len(v), m = cor ? l * 0.3 : Math.min(q / 5.4, l * 0.45); return q > 0 ? [v[0] / q * m, v[1] / q * m] : v; }, q1 = lim(t1, b[2]), q2 = lim(t2, c[2]), nx = f1(c[0]), ny = f1(c[1]);
    const seg = cat([b[0] + q1[0] - x, b[1] + q1[1] - y, c[0] - q2[0] - x, c[1] - q2[1] - y, nx - x, ny - y]); d += (i && seg[0] !== "-" ? " " : "") + seg; x = nx; y = ny;
  }
  return d + (closed ? "Z" : "");
}
export const poly = (p) => "M" + p.map(P2).join("L") + "Z";
export const fill = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
export const line = (d, w, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
export const inked = (d, c, w, i = INK) => `<path d="${d}" fill="${c}" stroke="${i}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
export const group = (s, a = 1) => (a >= 0.995 ? s : a < 0.01 ? "" : `<g opacity="${f1(a * 100) / 100}">${s}</g>`);
// a small mark: two bows between a and b (light in the file)
export function lens(a, c, b, w) { const n = unit([-(b[1] - a[1]), b[0] - a[0]]), x = f1(a[0]), y = f1(a[1]), ex = f1(b[0]) - x, ey = f1(b[1]) - y, h = Math.max(0.8, w); return `M${x} ${y}q${cat([c[0] + n[0] * h - x, c[1] + n[1] * h - y, ex, ey])}${" " + cat([c[0] - n[0] * h - x - ex, c[1] - n[1] * h - y - ey, -ex, -ey])}`; }
// a swelling stroke: the outline of a line with widths a*w .. w .. b*w
export function tapeD(p, w, a = 0.15, b = 0.1, at = 0.5) {
  const N = p.length, L = [], R = []; if (N === 3 && w <= 8 && a <= 0.6 && b <= 0.6) return lens(p[0], [2 * p[1][0] - (p[0][0] + p[2][0]) / 2, 2 * p[1][1] - (p[0][1] + p[2][1]) / 2], p[2], w);
  for (let i = 0; i < N; i++) { const q = unit(sub(p[Math.min(N - 1, i + 1)], p[Math.max(0, i - 1)])), s = i / (N - 1), u = s < at ? s / at : (1 - s) / (1 - at), h = (w / 2) * lerp(s < at ? a : b, 1, Math.sin(u * Math.PI / 2)); L.push([p[i][0] - q[1] * h, p[i][1] + q[0] * h, i === 0 || i === N - 1 ? 1 : 0]); R.push([p[i][0] + q[1] * h, p[i][1] - q[0] * h, i === 0 || i === N - 1 ? 1 : 0]); }
  return path(L.concat(R.reverse()));
}
export const tape = (p, w, c, a = 0.15, b = 0.1, at = 0.5) => fill(tapeD(p, w, a, b, at), c);
export const clipTo = (d, inner) => { const id = uid("m"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };

export function bone(A0, B0, A, B, w0 = 1, w1 = w0, mir = 1) {
  const d0 = sub(B0, A0), l0 = len(d0), e0 = [d0[0] / l0, d0[1] / l0], d = sub(B, A), l = len(d) || 1, e = [d[0] / l, d[1] / l];
  return (p) => { const q = sub(p, A0), s = (q[0] * e0[0] + q[1] * e0[1]), v = (-q[0] * e0[1] + q[1] * e0[0]) * mir, u = s / l0, over = u < 0 ? s : u > 1 ? l + (s - l0) : u * l, w = v * lerp(w0, w1, clamp(u)); return [A[0] + e[0] * over - e[1] * w, A[1] + e[1] * over + e[0] * w, p[2]]; };
}
export function ik(A, B, l1, l2, side) {
  const d = sub(B, A), L = len(d) || 1, s = L > (l1 + l2) * 0.992 ? L / ((l1 + l2) * 0.992) : 1, a = l1 * s, b = l2 * s, x = clamp((a * a - b * b + L * L) / (2 * L), -a, a), h = Math.sqrt(Math.max(0, a * a - x * x)), e = [d[0] / L, d[1] / L];
  return [A[0] + e[0] * x - e[1] * h * side, A[1] + e[1] * x + e[0] * h * side];
}
// hide colours (from the picture): base, dark plane, light plane
export const HIDE = { b: mix(mix(E.hide, E.hideL, 0.62), E.bone, 0.12), s: mix(E.hideD, E.hide, 0.5), l: mix(E.hideL, E.bone, 0.25), ll: mix(E.hideL, E.bone, 0.85), far: mix(E.hideD, E.hide, 0.6), farL: mix(E.hide, E.hideL, 0.15) };
// one painted part. st: { lw ink width, g fire light 0..1.3, mo moon 0..1, det 0..1, tone: HIDE-like, seed }
export function piece(P, m, st) {
  const lw = st.lw, T = st.tone ?? HIDE, det = st.det ?? 1, M = (a) => a.map(m), d = path(M(P.o)), id = uid("p"); let s = "";
  for (const a of P.sh ?? []) s += fill(path(M(a)), T.s);
  for (const a of P.li ?? []) s += fill(path(M(a)), T.l);
  if (det > 0.5) for (const a of P.ll ?? []) s += fill(path(M(a)), T.ll);
  if (det >= 0.5 && P.tx !== 0) { // burnt leather: warm stains, pores, short scratches
    const xs = P.o.map((a) => a[0]), ys = P.o.map((a) => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.round(clamp((x1 - x0) * (y1 - y0) / 1100, 5, 20)), sd = st.seed ?? 1; let a = "", b = "", c = "";
    if (det > 0.5) for (let i = 0; i < k; i++) { const x = lerp(x0, x1, rnd(i, sd)), y = lerp(y0, y1, rnd(i, sd + 9)), l = 4 + 9 * rnd(i, 3), an = 1.2 + 1.2 * rnd(i, sd + 4), e = [Math.cos(an) * l, Math.sin(an) * l], q = tapeD([[x, y], [x + e[0] * 0.5 + 1, y + e[1] * 0.5], [x + e[0], y + e[1]]].map(m), 1.4 + 2.2 * rnd(i, 5), 0.2, 0.2); if (i % 3 === 0) a += q; else b += q; if (i % 6 === 0) c += path([[x - l, y - l * 0.6], [x + l * 0.8, y - l], [x + l * 1.3, y + l * 0.9], [x - l * 0.4, y + l * 1.2]].map(m)); }
    s += fill(c, mix(T.b, E.boneD, 0.55)) + fill(a, T.ll) + fill(b, mix(T.s, INK, 0.4));
    // worn places (the leather's red comes through, a dark lip under it) and dry cracks that fork: few, on fixed spots of the part
    let wr = "", wl = "", cr = ""; const nW = k < 6 ? 0 : clamp(Math.round(k / 5), 2, 4), fit = (i, q) => { const a = P.o[Math.floor(rnd(i, sd + q) * P.o.length)], b0 = P.o[Math.floor(rnd(i, sd + q + 1) * P.o.length)]; return lerp2(a, b0, 0.35 + 0.3 * rnd(i, sd + q + 2)); };
    for (let i = 0; i < nW; i++) { const [x, y] = fit(i, 31), r = 6 + 6 * rnd(i, sd + 33), o0 = Array.from({ length: 8 }, (_, j) => { const an = TAU * j / 8, rr = r * (0.62 + 0.6 * rnd(j + i * 8, sd)) * (j % 3 === 1 ? 0.7 : 1); return [x + Math.cos(an) * rr * 0.75, y + Math.sin(an) * rr * 1.45, j % 3 === 2 ? 1 : 0]; }); wr += path(o0.map(m)); wl += tapeD(o0.slice(0, 5).map((p) => m([p[0], p[1]])), 2.6, 0.1, 0.1); }
    for (let i = 0; i < nW; i++) { const [x, y] = fit(i, 51), l = 11 + 10 * rnd(i, sd + 53), an = 1.57 + 1.5 * (rnd(i, sd + 54) - 0.5), e = [Math.cos(an) * l, Math.sin(an) * l], n = [-e[1] * 0.22, e[0] * 0.22], p = [[x, y], [x + e[0] * 0.35 + n[0], y + e[1] * 0.35 + n[1]], [x + e[0] * 0.6 - n[0] * 0.5, y + e[1] * 0.6 - n[1] * 0.5], [x + e[0], y + e[1]]]; cr += tapeD(p.map((v) => m([...v, 1])), 3, 0.5, 0.05, 0.4) + tapeD([p[1], [p[1][0] + n[0] * 1.4 + e[0] * 0.14, p[1][1] + n[1] * 1.4 + e[1] * 0.14], [p[1][0] + n[0] * 2.6 + e[0] * 0.2, p[1][1] + n[1] * 2.6 + e[1] * 0.2]].map(m), 2, 0.6, 0.05); }
    s += fill(wr, mix(T.b, "#7c3a28", 0.4)) + fill(wl + cr, mix(INK, T.s, 0.15));
  }
  const g = clamp(st.g ?? 1, 0, 1.3), fc = mix(mix(T.b, E.flameD, 0.6), g > 1 ? E.flame : E.fireRim, clamp(g)), fr = mix(T.b, E.flameR, 0.5 * clamp(g));
  if (g > 0.03) for (const [a, w, soft] of P.fi ?? []) { s += tape(M(a), w * 2.3 * (0.7 + 0.3 * g), fr); if (!soft) s += tape(M(a), w * (0.55 + 0.45 * g), fc); }
  if ((st.mo ?? 1) > 0.03) for (const [a, w, aa = 0.3, bb = 0.15] of P.mo ?? []) s += tape(M(a), w * 1.7 * (0.4 + 0.6 * (st.mo ?? 1)), mix(T.b, E.moonRim, st.mo ?? 1), aa, bb);
  for (const [a, w, aa, bb] of P.ln ?? []) s += tape(M(a), Math.max(w, lw * 0.5), INK, aa, bb);
  if (det > 0.35) for (const h of P.ha ?? []) s += hatch(h, m, st.seed ?? 1);
  return `<clipPath id="${id}c"><path id="${id}" d="${d}"/></clipPath><use href="#${id}" fill="${T.b}"/><g clip-path="url(#${id}c)">${s}</g><use href="#${id}" fill="none" stroke="${INK}" stroke-width="${f1(lw)}" stroke-linejoin="round"/>${det > 0.35 ? `<use href="#${id}" transform="translate(${f1(lw * 0.32)} ${f1(lw * 0.4)})" fill="none" stroke="${INK}" stroke-width="${f1(lw * 0.9)}" stroke-linejoin="round"/>` : ""}`;
}
// a row of short strokes from a to b, each going (dx, dy): [a, b, [dx, dy], n, w, col]
export function hatch([a, b, v, k, w = 2, col = INK], m, seed = 1) {
  let d = ""; for (let i = 0; i < k; i++) { const u = (i + 0.2 + 0.6 * rnd(seed + i, a[0])) / k, p = lerp2(a, b, u), q = 0.55 + 0.6 * rnd(seed + i * 3, b[1]), e = [p[0] + v[0] * q, p[1] + v[1] * q], c = [(p[0] + e[0]) / 2 + v[1] * 0.1, (p[1] + e[1]) / 2 - v[0] * 0.1]; const A = m(p), C = m(c), B = m(e), n = unit([-(B[1] - A[1]), B[0] - A[0]]), h = w / 2 * (0.7 + 0.6 * rnd(seed, i)); d += lens(A, C, B, h); }
  return fill(d, col);
}

// ---------------------------------------------------------------- FIRE
// a drop of fire at p, going along e, len l, half width w: S-shaped, its tail curls (c = to which side)
const lick = (p, e, l, w, c = 1) => { const n = [-e[1] * c, e[0] * c]; return path([[...add(add(p, e, -l * 0.5), n, w * 0.9), 1], add(add(p, e, -l * 0.14), n, w * 0.75), add(add(p, e, l * 0.18), n, w * 0.55), [...add(add(p, e, l * 0.5), n, w * 1.1), 1], add(add(p, e, l * 0.2), n, -w * 0.75), add(add(p, e, -l * 0.12), n, -w)]); };
// jet({ at [x, y] the middle of the hole, aim [dx, dy], w (half width of the hole), len, t, seen 0..1, amp (how much it licks), bend [x, y] | null (it leans there), cap 0..1 (how open the hole is above it), rise (hot air: px the tip is lifted), dim 0..1 (dying: only red), seed, det }) -> { svg, tip, mid }
//   Three outlines (red, orange, cream). Each edge is a row of hooks: belly, tip, round notch. A hook is born in the hole, travels along the aim at one steady speed, keeps its own shape all its life and melts into the end: no number of hooks ever changes at once, so nothing pops when the length breathes.
export function jet(o) {
  const { at, w, t = 0, seen = 0, seed = 1, det = 1, rise = 0, dim = 0 } = o, L = o.len, A = unit(o.aim), N = [-A[1], A[0]], amp = (o.amp ?? 1) * (1 - 0.6 * seen); if (L < w * 0.12) return { svg: "", tip: at, mid: at };
  let B = [0, 0]; if (o.bend) { const q = sub(o.bend, at), l = len(q) || 1; B = [(q[0] / l - A[0]) * L * 0.75, (q[1] / l - A[1]) * L * 0.75]; }
  // the middle line; sp(s, off) = off px beside it
  const mid = (s) => { const lat = L * 0.034 * amp * s * Math.sin(TAU * (0.9 * s - t * 1.15) + seed) + w * 0.36 * amp * s * s * s * Math.sin(TAU * (1.5 * s - t * 1.5) + seed * 2); return [at[0] + A[0] * L * s + B[0] * s * s + N[0] * lat, at[1] + A[1] * L * s + B[1] * s * s + N[1] * lat - rise * s * s]; };
  const sp = (s, off = 0) => { const p = mid(s); if (!off) return p; const e = unit(sub(mid(s + 0.03), mid(s - 0.03))); return [p[0] - e[1] * off, p[1] + e[0] * off]; };
  const KN = [[0, 0.68], [0.1, 0.7], [0.3, 0.6], [0.55, 0.56], [0.72, 0.44], [0.86, 0.3], [0.95, 0.15], [1, 0]], core = (q) => { let i = 0; while (i < KN.length - 2 && KN[i + 1][0] < q) i++; const u = clamp((q - KN[i][0]) / (KN[i + 1][0] - KN[i][0])); return lerp(KN[i][1], KN[i + 1][1], u) + 0.12 * seen * Math.sin(Math.PI * q); };
  const V = 2.1, P0 = 1 / Math.max(1 / (w * (1.36 + 0.5 * seen)), 2.4 / L), zk = clamp(P0 / (w * 1.36), 0, 1.3), roomy = det > 0.3;
  // one layer: wk its width, tip its share of the length, hk how far the hooks stand out, zl how long they are, ph its phase
  const layer = (wk, tip, hk, zl, ph, pk = 1, top = wk, cp = 0.1) => {
    const cap = w * cp * (o.cap ?? 0.4) * clamp(L / w / 1.5), Lt = L * tip, P = P0 * pk, side = (sd) => { const pts = [], f = t * V / pk + ph + (sd > 0 ? 0 : 0.46) + seed * 0.13, fl = Math.floor(f), fr = f - fl, n0 = Math.ceil(Lt / P) + 1;
      for (let i = -1; i <= n0; i++) { const id = i - fl + 400, r1 = rnd(id, ph + sd * 3), r2 = rnd(id, ph + sd * 7 + 2), dT = (i + fr + 0.34 * (r2 - 0.5)) * P, q = clamp(dT / Lt), e = sm(0.02, 0.24, q) * (1 - sm(0.74, 0.98, q)) * (0.72 + 0.5 * r1) * (0.72 + 0.28 * Math.min(1.3, amp)), h = w * hk * e * zk, z = w * zl * zk * (0.35 + 0.65 * e), out = 0.36 * r2 * r2, at_ = (d, v, c = 0) => { const s = clamp((dT + d * z) / Lt); return [...sp(s * tip, sd * (w * lerp(top, wk, sm(0.02, 0.3, s)) * core(s) + h * v * (1 - sm(0.93, 1, s)))), c]; };
        pts.push(at_(-1.04, 0.42), at_(-0.8, 0.9), at_(-0.52, 1.06), at_(-0.22, 0.96 + 0.3 * out), at_(0, 0.76 + out, 1), at_(-0.2, 0.7 + 0.35 * out), at_(-0.38, 0.56 + 0.1 * out), at_(-0.43, 0.34));
        if (r1 > 0.58 && roomy) pts.push(at_(-0.3, 0.26), at_(-0.02, 0.3, 1), at_(-0.2, 0.1), at_(-0.04, -0.04)); else pts.push(at_(-0.34, 0.12), at_(-0.14, 0), at_(0.1, 0)); }
      return pts; };
    // points that are squeezed together at the two ends are one point
    const l = side(1), r = side(-1).reverse(), all = [...l, [...sp(tip), 1], ...r], o2 = []; for (const p of all) { const b = o2[o2.length - 1]; if (b && Math.abs(b[0] - p[0]) + Math.abs(b[1] - p[1]) < w * 0.012) { if (p[2]) b[2] = 1; } else o2.push(p); }
    o2.push([...sp(0, -w * top * 0.6).map((v, a) => v - A[a] * cap * 0.6), 0], [...sp(0, 0).map((v, a) => v - A[a] * cap), 0], [...sp(0, w * top * 0.6).map((v, a) => v - A[a] * cap * 0.6), 0]); return path(o2);
  };
  const D = clamp(dim), cR = mix(mix(E.flameR, E.flame, 0.75 * seen), E.flameD, D), cO = mix(mix(E.flame, E.cream, 0.75 * seen), E.flameR, D), cC = mix(mix(E.cream, E.core, 0.4 + 0.6 * seen), E.flame, D), cL = mix(E.emberL, E.flameR, D), cE = mix(E.flameD, E.hideD, 0.25 + 0.3 * D);
  const dR = layer(1, 1, 0.56, 1, 0), dO = layer(0.54 + 0.3 * seen, 0.92, 0.3, 1.05, 0.42, 0.87, 0.94, 0.26), dC = layer(0.28 + 0.44 * seen, 0.7 + 0.22 * seen, 0.27, 1.25, 0.7, 0.93, 0.6, 0.34);
  const lwE = Math.max(3, w * 0.075); let s = line(dR, lwE * 2, cE) + line(dR, lwE, cL) + fill(dR, cR) + fill(dO, cO) + fill(dC, cC);
  // licks that travel with the flow: red in the orange, orange in the cream, cream in the orange
  const fleck = (n0, s0, s1, off, l, wd, ph, sp1) => { let d = ""; for (let i = 0; i < n0; i++) { const u = frac(i / n0 + t * sp1 + ph + rnd(i, ph * 9) * 0.3), e = Math.sin(Math.PI * u), q = lerp(s0, s1, u), sd = i % 2 ? 1 : -1, v = sd * w * off * (0.35 + 0.65 * rnd(i, 4 + ph)) * core(q) * 1.35; if (e < 0.06) continue; const a = sp(q - 0.02, v), b = sp(q + 0.02, v * 0.97); d += lick(a, unit(sub(b, a)), l * w * 7 * zk * e * (0.6 + 0.6 * rnd(i, 6)), w * wd * e, sd); } return d; };
  if (roomy) s += fill(fleck(8, 0.2, 0.82, 0.66, 0.15, 0.11, 0.2, 0.62), cR) + fill(fleck(10, -0.04, 0.6, 0.42, 0.17, 0.1, 0.55, 0.7), cO) + fill(fleck(13, 0.06, 0.88, 0.74, 0.1, 0.075, 0.83, 0.66), cC);
  // torn-off drops beside and below the tip
  let o1 = ""; for (let i = 0; i < (roomy ? 6 : 3); i++) { const u = frac(i / 6 + t * 0.5 + rnd(i, seed) * 0.4), e = Math.sin(Math.PI * Math.min(1, u * 1.05)), q = 0.58 + 0.62 * u, sd = i % 2 ? 1 : -1, a = sp(q, sd * w * (1.3 - 0.95 * u + 0.35 * rnd(i, 3))); if (e > 0.1) o1 += lick(a, unit(add(A, N, 0.25 * Math.sin(i * 5 + t * 2.2))), w * (0.55 + 0.35 * rnd(i, 8)) * zk * e, w * 0.085 * zk * e, sd); }
  s += line(o1, lwE * 1.8, cE) + line(o1, lwE * 0.9, cL) + fill(o1, cR);
  return { svg: s, tip: sp(1), mid: sp(0.35) };
}
// embers that rise from a box: small seeds, never a snow
export function embers(box, n0, t, a = 1, seed = 1, sz = 4, up = 120) {
  let s = "", d = "", d2 = ""; for (let i = 0; i < n0; i++) { const u = frac(rnd(i, seed) + t * (0.18 + 0.12 * rnd(i, 2))), e = Math.sin(Math.PI * u) * a, x = lerp(box[0], box[2], rnd(i, seed + 5)) + Math.sin(t * 2 + i * 2.1) * sz * 3, y = lerp(box[1], box[3], rnd(i, seed + 8)) - u * up, r = sz * (0.5 + 0.8 * rnd(i, 9)) * e; if (r < 0.4) continue; const q = lick([x, y], unit([Math.sin(i * 3 + t), -1.2]), r * 3.2, r * 0.6); if (i % 3) d += q; else d2 += q; }
  return fill(d, E.emberL) + fill(d2, E.ember) + s;
}
// sparks of iron on stone: white strokes that fly out from the EDGE of the shoe. p = the middle of its edge on the ground, r0 = its half width there, u 0..1 = their life. Half of them hang on the edge as long as they burn, the others tear off.
export function sparks(p, u, r, seed = 1, n0 = 12, half = true, r0 = 0) {
  if (u <= 0 || u >= 1) return ""; let d = ""; for (let i = 0; i < n0; i++) { const sd = i % 2 ? 1 : -1, k = (i >> 1) / Math.max(1, (n0 >> 1) - 1), a = half ? -(0.1 + 1.12 * k + 0.12 * (rnd(i, seed) - 0.5)) : Math.PI * (k - 0.5), q = [Math.cos(a) * sd, Math.sin(a) * 0.95], o0 = [p[0] + sd * r0 * (1 - 0.26 * k), p[1] - r0 * 0.06 * k], l = r * (0.4 + 0.65 * rnd(i, seed + 2)) * (1 - 0.2 * k), e = 1 - Math.pow(1 - u, 2.2), e0 = i % 3 ? Math.max(0, (u - 0.62) / 0.38) * 0.95 * e : e * (0.45 + 0.4 * u), dr = 0.1 * r * u * u, A = add(add(o0, q, l * e0), [0, 1], dr * e0), B = add(add(o0, q, l * e), [0, 1], dr), h = Math.max(1.3, r * 0.021) * (1 - 0.6 * u) * (0.7 + 0.6 * rnd(i, 7)), n = [-q[1], q[0]], M = lerp2(A, B, 0.6); d += `M${P2(A)}L${P2(add(M, n, h))}L${P2(B)}L${P2(add(M, n, -h))}Z`; }
  return fill(d, E.spark, 1 - sm(0.8, 1, u));
}

// ---------------------------------------------------------------- THE FIRE INSIDE: fills a box, tongues go up; heat 0..1.3 (1.3 = white-hot), dim = dying
export function ribFire(box, t, heat, seed = 1, n0 = 7) {
  const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0, H = clamp(heat, 0, 1.3), hot = clamp((H - 0.75) / 0.5), low = clamp(H / 0.5); if (H < 0.02) return fill(`M${x0} ${y0}H${x1}V${y1}H${x0}Z`, E.hideD);
  const c1 = mix(E.hideD, mix(E.flame, E.cream, hot * 0.6), low), cR = mix(mix(E.hideD, E.flameD, low), mix(E.flameR, E.flame, hot), low), cC = mix(E.flameR, mix(E.cream, E.core, hot), low), cO = mix(E.flameD, mix(E.flameR, E.flame, 0.35 + 0.4 * hot), low);
  let s = fill(`M${f1(x0)} ${f1(y0)}H${f1(x1)}V${f1(y1)}H${f1(x0)}Z`, c1);
  const tongues = (base, dir, hk, wk, ph, k, sp) => { let d = ""; for (let i = 0; i < k; i++) { const x = x0 + w * (i + 0.5 + 0.3 * (rnd(i, ph) - 0.5)) / k, hh = h * hk * (0.65 + 0.35 * Math.sin(t * sp + i * 2.3 + ph) + 0.15 * Math.sin(t * sp * 1.9 + i)), ww = w / k * wk, tx = x + ww * 0.6 * Math.sin(t * sp * 0.8 + i * 1.3 + ph); { const c = i % 2 ? 1 : -1, X = (v, y) => [x + v * ww * c + (tx - x) * y, base - dir * hh * y]; d += path([[...X(-1.05, 0), 1], X(-1.15, 0.26), X(-0.55, 0.56), X(-0.35, 0.78), [...X(-0.95, 1), 1], X(0.3, 0.8), X(0.55, 0.5), X(1.1, 0.22), [...X(1.05, 0), 1]]); } } return d; };
  s += fill(tongues(y0 - 2, -1, 0.46 * (1.15 - 0.6 * hot), 0.4, 1.7, n0 + 5, 3.1), cR) + fill(tongues(y0 - 2, -1, 0.26 * (1.1 - 0.7 * hot), 0.36, 4.2, n0 + 6, 4.3), cO) + fill(tongues(y1 + 2, 1, 0.4 + 0.42 * H, 0.42, 2.9, n0 + 5, 3.7), cC);
  let d = "", d2 = ""; for (let i = 0; i < n0 * 4; i++) { const u = frac(i * 0.381 + t * (0.5 + 0.25 * rnd(i, 3))), e = Math.sin(Math.PI * u), x = lerp(x0, x1, rnd(i, seed + 3)) + w * 0.03 * Math.sin(t * 4 + i), y = lerp(y1, y0, u), q = lick([x, y], unit([0.25 * Math.sin(i + t * 2), -1]), h * 0.24 * e, w * 0.017 * e + 0.5); if (i % 2) d += q; else d2 += q; }
  return s + fill(d, cR) + fill(d2, cC);
}

// ---------------------------------------------------------------- THE HOLE: a neck torn open like burnt tin
// mouth({ at, aim, w (half width), open 0.2..1 (how far we look into it), t, heat 0..1.3, breath, lw, det, seed, petals: [[angle deg (0 = right of the aim, 90 = along it), length, width, seed]] }) -> svg (the jet goes on top)
const PET = [[-119, 0.62, 0.52, 1, 5], [-58, 0.54, 0.62, 2, 5, -1], [-84, 0.24, 0.3, 7, 4], [124, 0.46, 0.42, 8, 4], [55, 0.56, 0.36, 9, 3], [194, 0.8, 0.84, 3, 0, -1], [-13, 0.86, 0.8, 4, 1], [150, 0.8, 0.94, 5, 2, -1], [31, 0.84, 0.78, 6, 3]];
// torn leaves of burnt tin after the picture, [out, across, corner]: 0 a wide one bitten twice, 1 a thin hook, 2 a big one with a hole, 3 a long narrow rag, 4 a stump that broke off, 5 a bent thorn over the neck
const LEAF = [[[-0.1, -0.5], [0.2, -0.42], [0.52, -0.3], [0.88, -0.46, 1], [0.78, -0.12], [0.84, 0.06], [1.04, 0.25, 1], [0.76, 0.21], [0.6, 0.52, 1], [0.46, 0.4], [0.2, 0.36], [-0.1, 0.5]], [[-0.1, -0.5], [0.12, -0.38], [0.38, -0.16], [0.62, -0.04], [1.08, -0.02, 1], [0.84, 0.16], [0.76, 0.3], [0.92, 0.5, 1], [0.58, 0.4], [0.4, 0.62, 1], [0.2, 0.34], [-0.1, 0.5]], [[-0.1, -0.5], [0.25, -0.46], [0.5, -0.46], [0.72, -0.6, 1], [0.67, -0.28], [0.76, -0.06], [1.1, 0.1, 1], [0.74, 0.18], [0.7, 0.5, 1], [0.42, 0.3], [0.32, 0.52, 1], [0.14, 0.42], [-0.1, 0.5]], [[-0.1, -0.5], [0.3, -0.42], [0.62, -0.34], [0.88, -0.2], [1.26, 0.06, 1], [0.92, 0.06], [0.72, 0.08], [0.64, 0.38, 1], [0.4, 0.24], [0.12, 0.4], [-0.1, 0.5]], [[-0.1, -0.5], [0.24, -0.5], [0.62, -0.38, 1], [0.5, -0.12], [0.78, 0.04, 1], [0.52, 0.14], [0.66, 0.42, 1], [0.24, 0.42], [-0.1, 0.5]], [[-0.1, -0.5], [0.3, -0.34], [0.68, -0.22], [1.2, -0.34, 1], [0.86, 0.02], [0.52, 0.14], [0.56, 0.38, 1], [0.2, 0.36], [-0.1, 0.5]]];
export function mouth(o) {
  const { at, w, t = 0, heat = 1, breath = 0, lw = 4, det = 1, seed = 1 } = o, A = unit(o.aim), ry = (o.open ?? 0.85), X = [A[1], -A[0]], loc = (x, y) => [at[0] + X[0] * x * w + A[0] * y * w, at[1] + X[1] * x * w + A[1] * y * w], el = (a, r = 1) => [Math.cos(a) * r, Math.sin(a) * r * ry];
  const g = clamp(heat, 0, 1.2), tin = mix(E.char, E.bone, 0.2), tinD = mix(E.hideD, E.char, 0.4), edge = mix(E.char, E.bone, 0.1), warm = mix(tin, mix(E.flameD, E.flame, 0.35), 0.62 * g); let s = "";
  for (const [an, l0, wd, sd, kd = sd % 3, fl = 1] of o.petals ?? PET) {
    const a = an * Math.PI / 180, stir = 0.05 * Math.sin(t * TAU / 2.4 + sd * 1.7) + 0.07 * breath, l = l0 * (1 + stir), b = el(a, 0.84), dir = unit([Math.cos(a), Math.sin(a) * lerp(0.75, 1, ry) - 0.28 * (1 - ry)]), n = [-dir[1] * fl, dir[0] * fl], j = (i) => rnd(sd * 3 + i, seed), q = (u, v, c) => { const d = add(add(b, dir, u * l), n, v * wd); return [...loc(d[0] + 0.05 * Math.sin(u * 3) * l, d[1] - 0.1 * u * u * l), c]; };
    const lf = LEAF[kd], d = path(lf.map(([u, v, c]) => q(u, v, c)));
    let h = "", h2 = "", h3 = ""; if (det > 0.35) for (let i = 0; i < 7; i++) { const v = -0.42 + 0.84 * rnd(sd * 11 + i, 2), r = j(i + 9), a = [q(-0.05, v * 0.9), q(0.24 + 0.12 * r, v), q(0.36 + 0.5 * r * r, v * 1.12 + 0.04)]; if (i % 3 === 0) h += tapeD(a, w * 0.03, 0.6, 0.05, 0.2); else if (i % 3 === 1) h2 += tapeD(a, w * (0.07 + 0.08 * r), 1, 0.05, 0.2); else h3 += tapeD([a[0], a[1], q(0.3 + 0.2 * r, v)], w * 0.05, 1, 0.05, 0.2); }
    s += inked(d, tin, lw) + clipTo(d, fill(path([q(0.62, -1), q(0.56, -0.5), q(0.7, -0.2), q(0.6, 0.1), q(0.44, 0.7), q(1.5, 0.9), q(1.5, -0.9)]), edge) + (g > 0.05 ? fill(path([q(-0.2, -0.7), q(0.3, -0.6), q(0.26, -0.34), q(0.5, -0.2, 1), q(0.32, -0.08), q(0.44, 0.1, 1), q(0.28, 0.2), q(0.36, 0.42, 1), q(0.2, 0.6), q(-0.2, 0.7)]), warm) + fill(path([q(-0.2, -0.6), q(0.12, -0.5), q(0.08, 0), q(0.14, 0.5), q(-0.2, 0.6)]), mix(warm, E.flame, 0.4 * g)) + fill(h2, mix(tin, E.fireRim, 0.8 * g)) + fill(h3, mix(tin, E.emberL, 0.75 * g)) : "") + fill(h, tinD) + (det > 0.5 ? tape([q(0.5, -0.5), q(0.78, -0.62), q(0.95, -0.82)], w * 0.022, mix(edge, E.bone, 0.7), 0.1, 0.1) : ""));
    if (det > 0.6 && kd === 2 && sd === 5) { const c = q(0.42, 0.1), e = q(0.58, 0.06); s += inked(path([c, add(lerp2(c, e, 0.5), n, w * 0.045), e, add(lerp2(c, e, 0.5), n, -w * 0.045)]), INK, lw * 0.4); }
  }
  if (o.rich) { let c1 = "", c2 = ""; for (let i = 0; i < 16; i++) { const a = TAU * (i + 0.6 * rnd(i, 8)) / 16, r = 1.12 + 0.3 * rnd(i, 9), p = [el(a, 1.02), el(a + 0.05, (1 + r) / 2), el(a - 0.03, r)].map((v) => loc(v[0], v[1])); (i % 2 ? (c1 += tapeD(p, w * 0.03, 0.6, 0.05)) : (c2 += tapeD(p, w * 0.022, 0.6, 0.05))); } s += fill(c1, mix(tin, E.crack, clamp(g))) + fill(c2, mix(tin, E.emberL, clamp(g))); }
  // the hot rim (outer, uneven) and the throat behind a torn inner edge
  const K = 26, out = [], inn = []; for (let i = 0; i < K; i++) { const a = TAU * i / K, r = 1 + 0.035 * Math.sin(i * 2.7 + seed), p = el(a, r); out.push(loc(p[0], p[1])); const top = clamp(-Math.sin(a) * 1.2 + 0.25), r2 = 0.92 - 0.07 * top - (i % 2 ? 0.05 + 0.07 * rnd(i, seed) * (0.4 + top) : 0), q = el(a, r2); inn.push([...loc(q[0], q[1]), 1]);  }
  const dO = path(out), dI = path(inn), rim = mix(E.char, mix(E.flameD, E.flameR, 0.45 * g), clamp(g * 1.2)), thr = mix(E.hideD, mix(E.flameR, E.flame, 0.45 + 0.2 * g), clamp(g)); let w1 = "", w2 = "";
  if (det > 0.35) for (let i = 0; i < 22; i++) { const a = TAU * (i + 0.4 * rnd(i, 2)) / 22, r0 = 0.9, r1 = 0.6 - 0.15 * rnd(i, 3), a2 = a + 0.12; const d = tapeD([el(a, r0), el(a + 0.05, (r0 + r1) / 2), el(a2, r1)].map((p) => loc(p[0], p[1])), w * 0.035, 0.5, 0.05, 0.3); if (i % 3) w1 += d; else w2 += d; }
  s += inked(dO, rim, lw * 1.1) + inked(dI, thr, lw * 0.7) + clipTo(dI, fill(path(Array.from({ length: 12 }, (_, i) => { const p = el(TAU * i / 12, 0.7 + 0.04 * Math.sin(i * 3)); return loc(p[0], p[1] + 0.1); })), mix(thr, E.cream, 0.55 * clamp(g))) + fill(w1, mix(E.flameD, INK, 0.3)) + fill(w2, mix(thr, E.cream, 0.6 * g)));
  if (o.rich) { const J = Array.from({ length: 22 }, (_, i) => { const a = TAU * i / 22, p = el(a, (i % 2 ? 0.66 : 0.8) + 0.04 * Math.sin(i * 2.3)); return [...loc(p[0], p[1] + 0.05), 1]; }); let fl = ""; for (let i = 0; i < 18; i++) { const a = TAU * rnd(i, 14), r = 0.72 + 0.2 * rnd(i, 15), p = el(a, r), c = loc(p[0], p[1]), e = w * (0.02 + 0.03 * rnd(i, 16)); fl += path([add(c, [-e, 0]), add(c, [0, -e * 0.7]), add(c, [e, 0.2 * e]), add(c, [0.1 * e, e * 0.8])]); } s += clipTo(dI, inked(path(J), mix(thr, E.emberL, 0.5 * clamp(g)), lw * 0.45, mix(E.flameD, INK, 0.45)) + fill(fl, mix(E.flameD, INK, 0.6))); }
  if (det > 0.35 && g > 0.05) { let r = ""; for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + 0.84 * (i + 0.3 * rnd(i, 4)) / 8.5); r += tapeD([el(a - 0.09, 0.965), el(a, 0.95), el(a + 0.1, 0.965)].map((p) => loc(p[0], p[1])), w * 0.04, 0.1, 0.1); } s += fill(r, mix(rim, E.fireRim, g)); }
  // the lip: the torn upper edge hangs over the fire
  const lp = [], lq = []; for (let i = 0; i <= 26; i++) { const a = -Math.PI * (0.03 + 0.94 * i / 26), e = Math.sin((i / 26) * Math.PI), p = el(a, 0.985), r = el(a, 0.955 - (0.3 + 0.7 * e) * (i % 2 ? 0.07 + 0.17 * rnd(i, seed + 2) : 0.03 + 0.03 * rnd(i, 5))); if (i % 2 === 0) lp.push(loc(p[0], p[1])); lq.push([...loc(r[0], r[1]), i % 2]); }
  const dL = path([...lp, ...lq.reverse()]); return { svg: s, lip: inked(dL, rim, lw * 0.75) + clipTo(dL, tape(lp.map((p) => add(p, A, w * 0.025)), w * 0.034, mix(rim, E.fireRim, g), 0.1, 0.1)) };
}

// ---------------------------------------------------------------- HOOF: one solid round hoof with a worn silver shoe
// hoof({ at (the middle of the shoe's plane), up [x, y] (from the shoe to the leg), r (half width), show 0..1 (sole turned to us), lw, g, det, seed, dark (far one) }) -> { svg, top: [x, y] (coronet), topW }
export function hoof(o) {
  const { at, r, show = 0, lw = 4, g = 0.6, det = 1, seed = 1, dark = 0 } = o, U = unit(o.up ?? [0, -1]), X = [-U[1], U[0]], ry = 0.06 + 0.82 * Math.sin(clamp(show) * Math.PI / 2), wall = lerp(1.18, 0.5, sm(0, 1, show)), th = lerp(0.2, 0.12, show), L = (x, y) => [at[0] + X[0] * x * r + U[0] * y * r, at[1] + X[1] * x * r + U[1] * y * r];
  const dk = (c) => (dark ? mix(c, E.hideD, dark) : c), topY = ry + wall, tw = lerp(0.76, 0.78, show), arc = (rx, ryy, a0, a1, k, dy = 0) => Array.from({ length: k + 1 }, (_, i) => { const a = lerp(a0, a1, i / k); return [Math.cos(a) * rx, Math.sin(a) * ryy + dy]; });
  const T = (p) => p.map((q) => [...L(q[0], q[1]), q[2]]), hf = lerp(0, 1, show);
  // wall
  const wallPts = [[-tw, topY, 1], ...arc(1.02, ry, Math.PI, 1.02 * Math.PI, 1), ...(show > 0.02 ? [] : []), ...arc(1.02, ry + 0.01, Math.PI, TAU, 8).slice(1, -1).map(([x, y]) => [x, lerp(-Math.sqrt(Math.max(0, 1 - x * x)) * 0.1, ry * 0.25, hf)]), [1.02, 0], [tw, topY, 1], [tw * 0.4, topY + 0.1], [-tw * 0.4, topY + 0.1]];
  const dW = path(T(wallPts)), hc = dk(mix(E.hoof, E.hideL, 0.2)); let grain = "", lt = ""; if (det > 0.35) for (let i = 0; i < 9; i++) { const x = -0.8 + 0.2 * i + 0.08 * rnd(i, seed), d = tapeD(T([[x * 0.78, topY * 0.98], [x * 0.92, topY * 0.7], [x * 1.0, ry * 0.9 + 0.15 + 0.3 * rnd(i, 4)]]), r * 0.045, 0.7, 0.05, 0.3); if (i % 3 === 1) lt += d; else grain += d; }
  let s = inked(dW, hc, lw) + clipTo(dW, fill(path(T([[-1.2, topY + 0.2], [-0.45, topY + 0.2], [-0.62, topY * 0.6], [-0.55, -0.2], [-1.3, -0.2]])), dk(E.hoofD)) + fill(path(T([[0.5, topY + 0.1], [0.72, topY * 0.6], [0.78, 0], [1.2, 0], [1, topY]])), dk(mix(hc, E.fireRim, 0.45 * g))) + fill(grain, dk(mix(E.hoofD, INK, 0.3))) + fill(lt, dk(mix(E.hoof, E.bone, 0.2))) + fill(path(T([[0.1, topY], [0.26, topY], [0.34, ry + 0.2], [0.16, ry + 0.3]])), dk(mix(E.hoof, E.silver, 0.25))));
  // the shoe: its worn upper edge (a bright, ragged band along the toe) ...
  const sil = dk(E.silver), silL = dk(E.silverL), silD = dk(E.silverD), k = 14, up = [], lo = [];
  for (let i = 0; i <= k; i++) { const a = Math.PI * i / k, x = Math.cos(a) * 1.05, e = Math.sin(a), y = lerp(-e * 0.13, e * ry, hf), rag = (i === 4 || i === 10 ? 0.24 : i % 2 ? 0.05 : 0) * (0.6 + 0.7 * rnd(i, seed)); up.push([x * 1.0, y + th * (0.45 + 0.4 * e) + rag, i === 4 || i === 10 ? 1 : 0]); lo.push([x, y - th * 0.55]); }
  s += inked(path(T([...up, ...lo.reverse()])), silL, lw * 0.8);
  // ... and, turned to us, the iron horseshoe with its groove and nails round the dark sole
  if (show > 0.04) {
    const gp = 0.3, a0 = -Math.PI / 2 + gp, a1 = Math.PI * 1.5 - gp, R = arc(1, ry, a0, a1, 20), I = arc(0.62, ry * 0.64, a0 + 0.12, a1 - 0.12, 16, ry * 0.02), so = arc(0.7, ry * 0.72, 0, TAU, 14).slice(0, -1); R[0][2] = R[20][2] = I[0][2] = I[16][2] = 0;
    s += inked(path(T(arc(0.97, ry * 0.97, 0, TAU, 16).slice(0, -1).map(([x, y]) => [x, y < -ry * 0.62 ? -ry * 0.62 + (Math.abs(x) < 0.2 ? ry * 0.2 : 0) : y]))), dk(mix(E.char, E.hoofD, 0.25)), lw * 0.7) + (det > 0.35 ? clipTo(path(T(so)), hatch([[-0.5, ry * 0.5], [0.55, ry * 0.55], [0.03, -0.35 * ry], 12, r * 0.02, INK], (p) => L(p[0], p[1]), seed)) : "");
    s += tape(T([[0.02, ry * 0.12], [-0.02, -ry * 0.2], [-0.16, -ry * 0.62]]), r * 0.09, INK, 0.9, 0.4) + tape(T([[0.03, ry * 0.12], [0.1, -ry * 0.2], [0.22, -ry * 0.6]]), r * 0.06, INK, 0.9, 0.4);
    const dS = path(T([...R, ...I.reverse()])); s += inked(dS, mix(sil, silD, 0.35), lw * 0.9) + clipTo(dS, fill(path(T([...arc(1, ry, 0.15, 2.0, 8), ...arc(0.84, ry * 0.84, 0.15, 2.0, 8).reverse()])), silL) + fill(path(T([...arc(1.02, ry * 1.02, 2.5, 4.2, 8), ...arc(0.9, ry * 0.9, 2.5, 4.2, 8).reverse()])), silD));
    if (det > 0.35) for (const [b0, b1] of [[0.02, 1.15], [2.35, 3.75]]) { const q = [...arc(0.85, ry * 0.86, b0, b1, 8), ...arc(0.77, ry * 0.78, b0, b1, 8).reverse()]; s += inked(path(T(q)), mix(silD, INK, 0.25), lw * 0.5); let nn = ""; for (let i = 0; i < 4; i++) { const p = arc(0.81, ry * 0.82, lerp(b0, b1, 0.12 + 0.25 * i), 9, 1)[0], c = L(p[0], p[1]), e = r * 0.03; nn += `M${P2([c[0] - e, c[1]])}a${f1(e)} ${f1(e)} 0 1 0 ${f1(2 * e)} 0a${f1(e)} ${f1(e)} 0 1 0 ${f1(-2 * e)} 0Z`; } s += fill(nn, INK); }
  }
  return { svg: s, top: L(0, topY), topW: tw * r, L };
}
// the hairy cuff over the hoof
export function cuff(c, U, w, h, col, seed, lw) { const X = [-U[1], U[0]], q = (x, y, k) => [c[0] + X[0] * x * w + U[0] * y * h, c[1] + X[1] * x * w + U[1] * y * h, k], p = [q(-0.84, 1.1), q(-0.97, 0.35)]; for (let i = 0; i <= 14; i++) { const x = -1.08 + 2.16 * i / 14; p.push(q(x, (i % 2 ? 0.02 : -0.42 - 0.35 * rnd(i, seed)) - 0.12 * (1 - x * x), 1)); } p.push(q(0.97, 0.35), q(0.84, 1.1), q(0, 1.3)); let hs = ""; for (let i = 0; i < 9; i++) { const x = -0.85 + 0.21 * i; hs += tapeD([q(x * 0.9, 0.5 + 0.3 * rnd(i, 3)), q(x, 0.1), q(x * 1.06, -0.25)], w * 0.06, 0.1, 0.1); } return fill(path(p), col) + line(path(p.slice(1, -2), false), lw, INK) + fill(hs, mix(col, INK, 0.6)); }

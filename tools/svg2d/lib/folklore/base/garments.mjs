// Movement base: GARMENTS. Ready pieces for the wardrobe, so a new person is a short list instead of a page of drawing.
//   X = the marks of a body part (q.S torso, q.Q skirt), i = its ring (0 .. X.n), f = degrees round the body (0 front, + = toward THEIR left, 180 back)
//   lines      hline(X, i, c, w)  vline(X, f, i0, i1, c, w)  band(q, X, i0, i1, c)  buttons(q, X, f, [i], c)  folds(X, m, c, [f])  shade(X, n, c)  ribs(q, X, i0, i1, c)
//   patterns   scatter(X, k, { rows, cols, r, i0, i1 }, motif, c)   onSleeve([[a, v]], motif, r, c)      motifs: dot cross spark blossom vee bird curl star leaf diamond
//              zigzag(X, i, a, n, c, w)   plaid(q, X, i0, i1, { cols, rows, c, mark })
//   openings   jacket(q, { e(v), i0, inner, line })  strap(q, X, f0, f1, i0, i1, c)  braces(q, prop, c)  wrap(q, { h0, w, to, band, c, skin })  frogs(q, X, L, c)      a coat below the waist: openSkirt(q, e(v), inner, edge, art), furHem(q, c)
//   collars    rollCollar  scarf  cape (round the shoulders: ruffle, yoke, flat collar, fur)      sleevePatch(q, a, c)
//   feelings(B0, E, calm, over, z) = the five feelings from the common numbers of the film heads; over = own changes per feeling, z = how wide this mouth opens
import { lerp, clamp, add, sub, mul, mv, len } from "../../kit/skeleton.mjs";
import { skinOfRings, chainHulls, blob } from "./figure.mjs";
import { taperLine, mixc, INK, f1, uid } from "./limbs.mjs";
import { ringPts, onArm, vNeck, loose, scallops } from "./wardrobe.mjs";
import { brush } from "../cast/dul-heads.mjs";
const TAU = Math.PI * 2, P2 = (p) => `${f1(p[0])} ${f1(p[1])}`, polyOf = (L) => `M${L.map(P2).join("L")}Z`;

// ---------- lines and bands
const round = (X, i, n = 36) => Array.from({ length: n + 1 }, (_, j) => X.pt(X.at(i).mid - 89 + j * 178 / n, i));
export const hline = (X, i, c, w) => taperLine(round(X, i), w, { a: 0, b: 0, col: c });
export const vline = (X, f, i0, i1, c, w, o = {}) => { const g = typeof f === "function" ? f : () => f, l = X.line(Array.from({ length: 11 }, (_, i) => [g(i / 10), lerp(i0, i1, i / 10)]), o.min ?? 0.06); return l ? taperLine(l, w, { a: o.a ?? 0, b: o.b ?? 0, col: c }) : ""; };
export const band = (q, X, i0, i1, c, o = {}) => { const a = round(X, i0), b = round(X, i1); return `<path d="${polyOf([...a, ...b.slice().reverse()])}" fill="${c}"/>` + (o.ink === false ? "" : taperLine(a, q.w * 0.6, { a: 0, b: 0 }) + taperLine(b, q.w * 0.6, { a: 0, b: 0 })); };
export const buttons = (q, X, f, L, c, r = 0.034) => L.map((i) => { if (X.seen(f, i) < 0.2 || X.folded(f, i)) return ""; const p = X.pt(f, i); return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(r * q.k * Math.max(0.45, X.seen(f, i)))}" ry="${f1(r * q.k)}" fill="${c}" stroke="${INK}" stroke-width="${f1(q.w * 0.5)}"/>`; }).join("");
export const folds = (X, m, c, L = [-150, -115, 115, 150, 75, -75, 38, -40], op = 0.5, i0 = 0.22) => `<path d="${L.map((f) => X.strip((v) => f + 1 - 4 * v, (v) => f + 2 + 6 * v, m * i0, m, 12, true)).join("")}" fill="${c}" opacity="${op}"/>`;
export const pleats = (q, X, m, c, n = 16, i0 = 0.06) => { let s = ""; for (let j = 0; j < n; j++) { const f = -180 + 360 * (j + 0.5) / n, L = Array.from({ length: 12 }, (_, i) => [f, lerp(m * i0, m, i / 11)]).filter(([a, i]) => !X.folded(a, i)), l = X.line(L, 0.12); if (l) s += taperLine(l, q.w * 0.55, { a: 0.5, b: 0, col: c }); } return s; };
export const shade = (X, n, c, op = 0.4) => { const g = (v) => 34 * (1 - Math.max(0, v * 1.5 - 0.5) ** 2); return `<path d="${X.patch((v) => 92 - g(v), (v) => 92 + g(v) * 0.8, 0, n * 0.8, 10)}${X.patch((v) => -92 - g(v) * 0.8, (v) => -92 + g(v), 0, n * 0.8, 10)}" fill="${c}" opacity="${op}"/>`; };
export const shadeLow = (X, m, c, op = 0.4) => `<path d="${X.strip(58, 119, 0, m, 6)}${X.strip(-119, -58, 0, m, 6)}" fill="${c}" opacity="${op}"/>`;   // the same shade on the piece below the waist
export const ribs = (q, X, i0, i1, c, n = 26) => { let d = ""; for (let j = 0; j < n; j++) { const f = -180 + 360 * j / n; if (X.seen(f, (i0 + i1) / 2) < 0.1) continue; d += `M${P2(X.pt(f, i0))}L${P2(X.pt(f, i1))}`; } return `<path d="${d}" stroke="${c}" stroke-width="${f1(q.w * 0.55)}" fill="none"/>`; };

// ---------- patterns. motif(p, r, sx) -> path data; sx = how much of the width the turn leaves
const ell = ([x, y], rx, ry, n = 8) => polyOf(Array.from({ length: n }, (_, i) => [x + Math.cos(TAU * i / n) * rx, y + Math.sin(TAU * i / n) * ry]));
export const MOTIF = {
  dot: (p, r, sx) => ell(p, r * sx, r, 10),
  cross: ([x, y], r, sx) => { const a = r * sx, t = r * 0.18; return [1, -1].map((g) => polyOf([[x - a - t, y - g * (r - t)], [x - a + t, y - g * (r + t)], [x + a + t, y + g * (r - t)], [x + a - t, y + g * (r + t)]])).join(""); },
  spark: ([x, y], r, sx) => { const a = r * sx, u = 0.2; return polyOf([[x, y - r], [x + a * u, y - r * u], [x + a, y], [x + a * u, y + r * u], [x, y + r], [x - a * u, y + r * u], [x - a, y], [x - a * u, y - r * u]]); },
  star: ([x, y], r, sx) => polyOf(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * q * sx, y + Math.sin(a) * q]; })),
  blossom: ([x, y], r, sx) => Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * TAU / 5; return ell([x + Math.cos(a) * r * 0.58 * sx, y + Math.sin(a) * r * 0.58], r * 0.4 * sx, r * 0.4); }).join(""),
  blossom4: ([x, y], r, sx) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => ell([x + u * r * 0.52 * sx, y + v * r * 0.52], r * 0.4 * sx, r * 0.4, 7)).join(""),
  vee: ([x, y], r, sx) => polyOf([[x - r * 0.75 * sx, y - r], [x, y + r * 0.45], [x + r * 0.75 * sx, y - r], [x + r * 0.5 * sx, y - r], [x, y + r * 0.05], [x - r * 0.5 * sx, y - r]]),
  bird: ([x, y], r, sx) => { const X = (u, v) => [x + u * r * sx, y + v * r]; return `M${P2(X(-1, 0.2))}Q${P2(X(-0.4, -0.1))} ${P2(X(-0.5, -0.9))}Q${P2(X(0.1, -0.6))} ${P2(X(0.25, -0.05))}Q${P2(X(0.5, -0.4))} ${P2(X(1, -0.2))}Q${P2(X(0.6, 0.55))} ${P2(X(-0.05, 0.5))}Q${P2(X(-0.5, 0.75))} ${P2(X(-1.05, 0.7))}L${P2(X(-0.6, 0.35))}Z`; },
  leaf: ([x, y], r, sx) => [-0.85, 0, 0.85].map((a) => { const c = Math.cos(a - Math.PI / 2), d = Math.sin(a - Math.PI / 2), l = a ? r : r * 1.25, X = (u, v) => [x + (c * u - d * v) * l * sx, y + r * 0.45 + (d * u + c * v) * l]; return `M${P2(X(0.08, 0))}Q${P2(X(0.6, 0.42))} ${P2(X(1.25, 0))}Q${P2(X(0.6, -0.42))} ${P2(X(0.08, 0))}Z`; }).join(""),
  diamond: ([x, y], r, sx) => polyOf([[x, y - r], [x + r * 0.8 * sx, y], [x, y + r], [x - r * 0.8 * sx, y]]),
  curl: ([x, y], r, sx) => { const L = Array.from({ length: 13 }, (_, i) => { const a = i * 0.5, q = r * (1 - i * 0.062); return [x + Math.cos(a) * q * sx, y + Math.sin(a) * q]; }), I = Array.from({ length: 13 }, (_, i) => { const a = i * 0.5, q = r * (0.6 - i * 0.048); return [x + Math.cos(a) * q * sx, y + Math.sin(a) * q]; }); return polyOf([...L, ...I.reverse()]); },
};
export function scatter(X, k, o, motif, c, mid) {
  let d = "", m = ""; const M = MOTIF[motif], r = (o.r ?? 0.05) * k, i0 = o.i0 ?? X.n * 0.05, i1 = o.i1 ?? X.n * 0.95, nr = o.rows, nc = o.cols;
  for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { const f = -180 + 360 * (j + (i % 2) / 2 + (o.turn ?? 0)) / nc, y = nr > 1 ? lerp(i0, i1, i / (nr - 1)) : i0, v = X.seen(f, y); if (v < 0.16 || X.folded(f, y, 1) || o.skip?.(f, y)) continue; const p = X.pt(f, y), sx = Math.max(0.35, v); d += M(p, r, sx); if (mid) m += ell(p, r * 0.3 * sx, r * 0.3); }
  return `<path d="${d}" fill="${c}"/>` + (m ? `<path d="${m}" fill="${mid}"/>` : "");
}
// a zigzag round the body at ring i, a rings high, n teeth; plaid = woven squares with a small diamond in each
export const zigzag = (X, i, a, n, c, w) => { const m = X.at(i).mid, L = Array.from({ length: n * 2 }, (_, j) => [-180 + 180 * j / n, i + (j % 2 ? a : -a)]), P = [...L.map(([f, y]) => [f - 360, y]), ...L, ...L.map(([f, y]) => [f + 360, y])].filter(([f]) => Math.abs(f - m) < 86).map(([f, y]) => X.pt(f, y)); return P.length > 2 ? `<path d="M${P.map(P2).join("L")}" stroke="${c}" stroke-width="${f1(w)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` : ""; };
export const plaid = (q, X, i0, i1, o) => { const nc = o.cols ?? 14, nr = o.rows ?? 8, w = q.w * (o.w ?? 0.55); let s = ""; for (let j = 0; j < nc; j++) { const f = -180 + 360 * j / nc, L = Array.from({ length: 12 }, (_, i) => [f, lerp(i0, i1, i / 11)]).filter(([a, i]) => !X.folded(a, i, 0.5)), l = L.length > 2 && X.line(L, 0.1); if (l) s += taperLine(l, w, { a: 0, b: 0, col: o.c }); } for (let i = 1; i < nr; i++) s += hline(X, lerp(i0, i1, i / nr), o.c, w); let d = ""; const r = (o.r ?? 0.04) * q.k; for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { const f = -180 + 360 * (j + 0.5) / nc, y = lerp(i0, i1, (i + 0.5) / nr), v = X.seen(f, y); if (v < 0.16 || X.folded(f, y, 1)) continue; d += MOTIF.diamond(X.pt(f, y), r, Math.max(0.35, v)); } return `<g opacity="${o.op ?? 1}">${s}</g><path d="${d}" fill="${o.mark ?? o.c}"/>`; };
export const onSleeve = (L, motif, r, c, mid) => (q) => { const A = onArm(q); return L.map(([a, v]) => A(a, v)).filter(Boolean).map((e) => `<path d="${MOTIF[motif](e.p, r * q.k, 1)}" fill="${c}"/>` + (mid ? `<path d="${ell(e.p, r * 0.3 * q.k, r * 0.3 * q.k)}" fill="${mid}"/>` : "")).join(""); };
export const sleeves = (fn) => ({ inside: fn, foreInside: (q) => fn({ ...q, fore: true }) });
export function sleevePatch(q, a, c, stitch = INK) { const E = onArm(q)(a, 0); if (!E) return ""; const h = E.r, P = [[-0.95, -0.62], [0.9, -0.7], [1, 0.62], [-0.85, 0.7]].map(([x, y]) => [E.p[0] + (Math.cos(E.dir) * x - Math.sin(E.dir) * y) * h, E.p[1] + (Math.sin(E.dir) * x + Math.cos(E.dir) * y) * h]); return `<path d="${polyOf(P)}" fill="${c}" stroke="${stitch}" stroke-width="${f1(h * 0.1)}" stroke-dasharray="${f1(h * 0.28)} ${f1(h * 0.15)}"/>`; }
export const sewn = (q, X, f0, f1_, i0, i1, c) => { const d = X.patch(f0, f1_, i0, i1, 4, 6); return d ? `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(q.w * 0.8)}" stroke-dasharray="${f1(0.055 * q.k)} ${f1(0.03 * q.k)}" stroke-linejoin="round"/>` : ""; };

// ---------- openings
// open in front: what is worn under it shows between -e(v) and e(v); e in degrees, v 0 = lowest ring .. 1 = collar
export function jacket(q, o) {
  const { S, n, w, k } = q, i0 = o.i0 ?? 0, e = (v) => (typeof o.e === "function" ? o.e(v) : o.e), at = (v) => lerp(i0, n, v), d = S.patch((v) => -e(v), (v) => e(v), i0, n, 14); let s = d ? `<path d="${d}" fill="${o.inner.f}"/><path d="${S.patch((v) => -e(v), (v) => -e(v) * 0.62, i0, n, 14)}${S.patch((v) => e(v) * 0.72, (v) => e(v), i0, n, 14)}" fill="${o.inner.d}" opacity=".5"/>` : "";
  s += o.marks?.(q) ?? ""; for (const g of [-1, 1]) { if (o.edge) { const z = S.strip((v) => (g < 0 ? -e(v) - o.edge.w : e(v)), (v) => (g < 0 ? -e(v) : e(v) + o.edge.w), i0, n, 14); s += z ? `<path d="${z}" fill="${o.edge.c}"/>` + vline(S, (v) => g * (e(v) + o.edge.w), i0, n, INK, w * 0.7) : ""; } s += vline(S, (v) => g * e(v), i0, n, INK, w * 0.95); } void at; void k; return s;
}
// the piece below the waist open in front: skirt.marks of a coat. inner = the dress under it, edge = { c, w } fur or trim
export const openSkirt = (q, e, inner, edge, art) => { const { Q, m, w } = q, d = Q.patch((v) => -e(v), (v) => e(v), 0, m, 12); if (!d) return ""; const id = uid("o"); let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${inner.f}"/><path d="${Q.patch((v) => -e(v), (v) => -e(v) * 0.45, 0, m, 12)}" fill="${inner.d}" opacity=".6"/><g clip-path="url(#${id})">${art ?? ""}</g>`; for (const g of [-1, 1]) { const z = Q.patch((v) => (g < 0 ? -e(v) - edge.w : e(v)), (v) => (g < 0 ? -e(v) : e(v) + edge.w), 0, m, 12); if (z) s += `<path d="${z}" fill="${edge.c}"/>` + vline(Q, (v) => g * (e(v) + edge.w), 0, m, INK, w * 0.7) + vline(Q, (v) => g * e(v), 0, m, INK, w * 0.9); } return s; };
// a fur hem: skirt.over
export const furHem = (q, c, o = {}) => { const { Q, K, m, w, k, cam } = q, i = m * (o.from ?? 0.92), a = round(Q, i), b = round(Q, m); return blob([polyOf([...a, ...b.slice().reverse()]), ...scallops(q, K, o.r ?? 0.075, o.n ?? 20), ...a.filter((_, j) => j % 4 === 2).map((p) => ell(p, 0.06 * k, 0.055 * k, 10))], c, cam, "", { sh: 0.04, w: w * 0.9 }); };
export const strap = (q, X, f0, f1_, i0, i1, c, h = 6.5) => { const d = X.patch((v) => lerp(f0, f1_, v) - h, (v) => lerp(f0, f1_, v) + h, i0, i1, 10); return d ? `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(q.w * 0.8)}" stroke-linejoin="round"/>` : ""; };
export const braces = (q, prop, c, h = 6.5) => { const sh = q.iOf(prop.shoulder + 0.1), mid = q.iOf(lerp(prop.hip, prop.shoulder, 0.66)); return strap(q, q.S, -29, -40, 0, sh, c, h) + strap(q, q.S, 29, 40, 0, sh, c, h) + strap(q, q.S, 180, 180, 0, mid, c, h) + strap(q, q.S, 178, 141, mid, sh, c, h) + strap(q, q.S, -178, -141, mid, sh, c, h); };
// cloth laid over from their left (kimono, robe): a V of skin, its two edges, the upper one runs on across the body
export function wrap(q, o) {
  const { S, iOf, w } = q, i0 = iOf(o.h0), b = o.band ?? 14, to = o.to ?? -52, run = (u) => (v) => lerp(to, 0, v ** 0.9) + b * u, X = S.strip(run(0), run(1), 0, i0, 8);
  return vNeck(q, { h0: o.h0, w: o.w ?? 34, skin: o.skin, band: b, c: o.c }) + (X ? `<path d="${X}" fill="${o.c}"/>` : "") + vline(S, run(0), 0, i0, INK, w * 0.85) + vline(S, run(1), 0, i0, INK, w * 0.7);
}
export const frogs = (q, X, L, c, f = 0) => L.map((i) => { const p = [-9, 0, 9].map((g) => [f + g, i]); return p.every(([a, b]) => X.seen(a, b) > 0.15) ? taperLine(p.map(([a, b]) => X.pt(a, b)), q.k * 0.052, { a: 0, b: 0 }) + taperLine(p.map(([a, b]) => X.pt(a, b)), q.k * 0.03, { a: 0, b: 0, col: c }) : ""; }).join("");

// ---------- collars
export function rollCollar(q, c, o = {}) {   // a knitted roll neck
  const { T, n, s, cam, w } = q, h = o.h ?? 0.2, R = [[-0.09, 1.36], [0.02, 1.34], [h * 0.6, 1.22], [h, 1.06]].map(([y, z]) => ({ c: add(T[n].c, mv(s.Ru, [0, y, 0.01])), a: mul(T[n].a, z), b: mul(T[n].b, z) })), X = skinOfRings(R, cam);
  return blob(chainHulls(R.map((r) => ringPts(r, cam))), c, cam, ribs(q, X, 0.2, 3, mixc(c.d, INK, 0.25), o.n ?? 22), { sh: 0.03, w: w * 0.85 });
}
export function scarf(q, c, o = {}) {   // wound twice round the neck, one end in front
  const { T, n, s, cam, w, S, k } = q, dk = mixc(c.d, INK, 0.3), ring = (y0, y1, z) => { const R = [[y0, z * 0.9], [lerp(y0, y1, 0.3), z], [lerp(y0, y1, 0.7), z], [y1, z * 0.86]].map(([y, v]) => ({ c: add(T[n].c, mv(s.Ru, [0, y, 0.05])), a: mul(T[n].a, v), b: mul(T[n].b, v * 1.08) })), X = skinOfRings(R, cam); return blob(chainHulls(R.map((r) => ringPts(r, cam))), c, cam, ribs(q, X, 0.1, 2.9, dk, 34), { sh: 0.045, w: w * 0.9 }); };
  const z = o.wide ?? 1, hw = o.half ?? 19, f = o.tail ?? 24, i1 = q.iOf(q.P.prop.shoulder - 0.05), i0 = q.iOf(q.P.prop.shoulder - (o.len ?? 1.05)), D = S.strip(f - hw, f + hw, i0, i1, 10); let t = "";
  if (o.tail !== null && D && S.seen(f, i0) > 0.15) { const fr = [-0.85, -0.5, -0.15, 0.2, 0.55, 0.85].map((g) => S.pt(f + g * hw, i0)).map((p) => `M${P2(p)}l0 ${f1(0.1 * k)}`).join(""); t = `<path d="${fr}" stroke="${INK}" stroke-width="${f1(0.05 * k + w)}" stroke-linecap="round"/><path d="${fr}" stroke="${c.f}" stroke-width="${f1(0.045 * k)}" stroke-linecap="round"/>` + blob([D], c, cam, [0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84].map((v) => { const l = S.line([[f - hw, lerp(i0, i1, v)], [f, lerp(i0, i1, v)], [f + hw, lerp(i0, i1, v)]], 0); return l ? taperLine(l, w * 0.5, { a: 0, b: 0, col: dk }) : ""; }).join(""), { sh: 0.04, w: w * 0.9 }); }
  return t + ring(-0.24, 0.1, 2.35 * z) + ring(0.0, 0.29, 1.85 * z);
}
// a piece that lies round the shoulders: its lower edge at height low(a), a = 0 front .. 180 back. bumps = a frilled or furry edge, gap = open in front (deg)
export function cape(q, c, o) {
  const { S, n, cam, k, w, iOf } = q, mid = S.at(n * 0.7).mid, abs = (f) => Math.abs(((f + 540) % 360) - 180), out = o.out ?? 0.05, top = o.top ?? 0.15, gap = o.gap ?? 0, N = o.n ?? 36, low = (f) => iOf(typeof o.low === "function" ? o.low(abs(f)) : o.low);
  const P = (f, i, e = out) => { const p = S.p3(f, i), v = sub(p, S.at(i).c), l = len(v) || 1; return cam.px(add(p, mul(v, e / l))).slice(0, 2); };
  const part = (a, b) => {
    const F = Array.from({ length: N + 1 }, (_, j) => lerp(a, b, j / N)), lo = F.map((f) => P(f, low(f))), edge = (f) => Array.from({ length: 7 }, (_, j) => P(f, lerp(low(f), n - top, (j + 0.5) / 7))), D = [polyOf([...edge(a), ...F.map((f) => P(f, n - top, 0.03)), ...edge(b).reverse(), ...lo.slice().reverse()])];
    if (o.bumps) { const r = o.bumps * k, m = Math.max(3, Math.round(N / 2.4)); for (let j = 0; j <= m; j++) { const f = lerp(a, b, j / m), p = P(f, low(f), out), z = 1 + 0.18 * Math.sin(j * 2.3); D.push(ell(p, r * z * Math.max(0.6, S.seen(f, low(f)) + 0.25), r * z, 14)); } if (o.fur) for (const f of [a, b]) for (let j = 0; j < 4; j++) D.push(ell(P(f, lerp(low(f), n - top, (j + 0.5) / 4)), r, r, 12)); }
    const y = (f, v) => P(f, lerp(low(f), n - top, v), out), F2 = F; let m = "";
    if (o.stripe) for (const v of o.stripe.v) m += `<path d="M${F2.map((f) => P2(y(f, v))).join("L")}" stroke="${o.stripe.c}" stroke-width="${f1((o.stripe.w ?? 0.03) * k)}" fill="none"/>`;
    if (o.motif) for (const [v, name, r, col, cnt] of o.motif) { let d = ""; for (let j = 0; j < cnt; j++) { const f = -180 + 360 * (j + 0.5) / cnt; if (f < a + 3 && f + 360 > b - 3) continue; const g = f < a ? f + 360 : f; if (g > b - 2 || g < a + 2 || S.seen(g, low(g)) < 0.15) continue; d += MOTIF[name](y(g, v), r * k, Math.max(0.4, S.seen(g, low(g)))); } m += `<path d="${d}" fill="${col}"/>`; }
    if (o.rays) for (const f of F2.filter((_, j) => j % 3 === 1)) m += taperLine([y(f, 0.08), y(f, 0.55)], w * 0.5, { a: 0, b: 0.7, col: mixc(c.d, INK, 0.3) });
    return blob(D, c, cam, m, { sh: o.sh ?? 0.045, w: w * 0.9 });
  };
  if (!gap) return part(mid - 92, mid + 92);
  const V = [mid - 92, mid + 92], z = []; for (const s of [-360, 0, 360]) { const a = Math.max(V[0], gap + s), b = Math.min(V[1], 360 - gap + s); if (b > a + 3) z.push(part(a, b)); } return z.join("");
}

// ---------- the five feelings in the words the film heads share
export function feelings(B0, E, calm = "calm", over = {}, z = 1, map = (e) => e) {   // map = translates the numbers for a head with words of its own
  const has = (n, alt) => (E[n] ? n : alt), m = (v) => v * z, F = {
    fear: [{ open: 1.26, low: -0.1, bi: 0.058, bo: -0.012, mo: m(0.034), mw: 0.66, mr: 0.4, ms: -0.4, iris: 0.8, bl: 0.2 }, { open: 1.36, low: -0.14, bi: 0.066, bo: -0.004, mo: m(0.075), mw: 0.74, mr: 0.6, ms: -0.35, iris: 0.74, bl: 0.15 }],
    cry: [{ open: 0.7, low: 0.22, bi: 0.072, bo: -0.032, ms: -0.9, mw: 0.82, mo: m(0.008), wet: 1, bl: 0.8 }, { open: 0.62, low: 0.26, bi: 0.078, bo: -0.036, kn: 0.008, ms: -1.1, mw: 1.06, mo: m(0.066), sq: 0.65, mr: 0.3, wet: 1, bl: 0.9 }],
    scream: [{ open: 1.26, low: -0.06, bi: 0.052, bo: -0.004, mo: m(0.125), mw: 1.0, mr: 0.6, ms: -0.3, iris: 0.8, bl: 0.3 }, { open: 1.36, low: -0.08, bi: 0.06, bo: 0, kn: 0.008, mo: m(0.175), mw: 1.12, mr: 0.6, ms: -0.35, iris: 0.74, bl: 0.35 }],
    lie: [{ ms: 0.4, mw: 0.86, bi: 0.016, bo: 0, bl: 0.8 }, { ms: 1.05, mw: 1.06, bi: 0.032, open: 1.04, bl: 0.9 }],
    relief: [{ open: 0.8, bi: 0.036, bo: -0.012, mo: m(0.024), mr: 0.6, mw: 0.7, ms: 0.15, bl: 0.6 }, { open: 0.72, low: 0.18, bi: 0.03, bo: -0.006, ms: 0.95, mw: 1.02, bl: 0.8, wet: 0.5 }],
  }; void has;
  return { B0, E: { calm: {}, ...E }, calm, ...Object.fromEntries(Object.entries(F).map(([n, [a, b]]) => [n, [{ ...map(a), ...(over[n]?.[0] ?? {}) }, { ...map(b), ...(over[n]?.[1] ?? {}) }]])) };
}
// a fur or knitted top of a boot: foot.marks
export const bootTop = (c, u = 0.9, h = 0.12) => ({ at, cam, k }) => { const p = cam.px(at(u, 0)), q = cam.px(at(u - 0.4, 0)), l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, n = [-(p[1] - q[1]) / l * 0.3 * k, (p[0] - q[0]) / l * 0.3 * k], d = `M${P2([p[0] - n[0], p[1] - n[1]])}L${P2([p[0] + n[0], p[1] + n[1]])}`; return `<path d="${d}" stroke="${INK}" stroke-width="${f1((h + 0.045) * k)}"/><path d="${d}" stroke="${c}" stroke-width="${f1(h * k)}"/>`; };
export const trousers = (prop, o = {}) => ({ top: { h: prop.hip + (o.up ?? 0.44), w: o.w ?? 0.52, d: o.d ?? 0.375 }, r: o.r ?? [0.3, 0.225, 0.185], hem: o.hem ?? 0.92 });
void clamp;
// a film look in one of its lights: its skin (keys of its palette) for body and hands
export const skinFrom = (LOOK, mood, f = "skin", s = f + "S", l = f + "L") => { LOOK.mood(mood); const M = LOOK.M ?? LOOK.C; return { f: M[f], s: M[s], l: M[l] ?? M[f] }; };
export const hairFrom = (LOOK, mood, tie, f = "hair", d = f + "S") => { LOOK.mood(mood); const M = LOOK.M ?? LOOK.C, l = M[f + "L"] ?? mixc(M[f], "#8f7cc0", 0.38); return tie ? plaitArt(M[f], M[d] ?? mixc(M[f], INK, 0.5), l, tie) : { f: M[f], d: M[d] ?? mixc(M[f], INK, 0.5), l }; };
export const colour = (f, d, l) => ({ f, d, l: l ?? f });
// two plaits, one over each shoulder; one plait on the left or right shoulder
export const twoPlaits = (o = {}) => [-1, 1].map((g) => ({ root: [g * (o.x ?? 0.36), o.y ?? -0.25, -0.02], back: [g * 0.28, -0.3, -0.2], backPhi: g * 148, len: o.len ?? 1.0, r: o.r ?? 0.09, side: "front", phi: [50, 36] }));
export const onePlait = (g = -1, o = {}) => ({ root: [g * 0.33, o.y ?? -0.2, -0.13], back: [0, -0.34, -0.26], len: o.len ?? 1.25, r: o.r ?? 0.1, side: o.side ?? "front", ...(o.phi ? { phi: o.phi } : {}) });
// a film head drawn in somebody else's colours: over = the keys of that look's palette, put back afterwards
export const inColours = (LOOK, over, fn) => { const M = LOOK.M ?? LOOK.C, old = {}; for (const k in over) { old[k] = M[k]; M[k] = over[k]; } try { return fn(); } finally { Object.assign(M, old); } };
// sandals: foot.marks (straps over the bare foot), together with foot.sole
export const straps = (c, L = [0.42, 0.72]) => ({ sole, cam, k }) => L.map((u) => { const P = [-1.25, -0.8, 0, 0.8, 1.25].map((v) => { const p = sole(u, v), q = cam.px([p[0], p[1] + (Math.abs(v) > 1 ? -0.06 : Math.abs(v) > 0.5 ? 0.0 : 0.05), p[2]]); return q.slice(0, 2); }); const d = `M${P.map(P2).join("L")}`; return `<path d="${d}" stroke="${INK}" stroke-width="${f1(0.075 * k)}" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${f1(0.047 * k)}" fill="none" stroke-linejoin="round"/>`; }).join("");
export const plaitArt = (f, d, l, tie) => ({ f, d, l, tie: { f: tie, d: mixc(tie, INK, 0.4), l: mixc(tie, "#ffffff", 0.35) } });
export const SHAPES = {
  boy: [[0.14, 0.4, 0.3], [0.3, 0.4, 0.3], [0.5, 0.41, 0.305], [0.68, 0.43, 0.31, 0.01], [0.86, 0.465, 0.31, 0.01], [1, 0.46, 0.28], [1.116, 0.4, 0.22, -0.01], [1.196, 0.27, 0.18, -0.01], [1.246, 0.18, 0.16]],
  dress: [[0.36, 0.43, 0.345], [0.46, 0.43, 0.335], [0.66, 0.445, 0.33, 0.01], [0.86, 0.475, 0.325, 0.01], [1, 0.47, 0.285], [1.116, 0.4, 0.22, -0.01], [1.196, 0.27, 0.18, -0.01], [1.246, 0.18, 0.16]],   // under it a skirt in one piece, waist: prop.hip + 0.46 (times its size)
  jumper: [[0.1, 0.42, 0.34], [0.26, 0.43, 0.345], [0.44, 0.43, 0.335], [0.66, 0.445, 0.33, 0.01], [0.86, 0.475, 0.325, 0.01], [1, 0.47, 0.285], [1.116, 0.4, 0.22, -0.01], [1.196, 0.27, 0.18, -0.01], [1.246, 0.18, 0.16]],
};
export const SKIRTS = {
  child: [[0, 0.36, 0.3], [0.18, 0.43, 0.37], [0.42, 0.49, 0.43], [0.7, 0.55, 0.49], [1, 0.61, 0.55]],
  narrow: [[0, 0.38, 0.31], [0.16, 0.47, 0.39], [0.4, 0.49, 0.42], [0.7, 0.48, 0.42], [1, 0.48, 0.42]],
  woman: [[0, 0.38, 0.31], [0.14, 0.47, 0.39], [0.4, 0.55, 0.47], [0.7, 0.62, 0.54], [1, 0.7, 0.62]],
  short: [[0, 0.43, 0.34], [0.35, 0.47, 0.385], [0.7, 0.5, 0.42], [1, 0.53, 0.45]],
};

// long open hair in one's own colours: hang = looseHang(..), hair = looseHair({ f, d, l }, ..)
export const looseHang = (g = 1, o = {}) => ({ root: [g * 0.27, -0.12, -0.22], back: [0, -0.2, -0.34], len: o.len ?? 2.1, r: o.r ?? 0.2, side: o.side ?? "back", phi: o.phi ?? [44, 26] });
export const looseHair = (c, o = {}) => (st, cam, i) => loose(st, cam, i, { n: o.n ?? 6, lw: o.lw ?? 0.2, width: (u) => lerp(o.w0 ?? 0.2, o.w1 ?? 0.24, clamp(u * 3)) * (1 - (o.taper ?? 0.6) * clamp((u - 0.5) / 0.5) ** 1.5), lock: (P, w, j) => {
  const k = cam.k, n = P.length - 1, prof = P.map((_, q) => { const u = q / n; return w * (u < 0.12 ? 0.75 + 2 * u : 1 - 0.92 * clamp((u - 0.45) / 0.55) ** 1.7); }), e = 0.03 * k, off = (z) => P.map((p, q) => { const a = P[Math.max(0, q - 1)], b = P[Math.min(n, q + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * prof[q] * z, p[1] + (b[0] - a[0]) / l * prof[q] * z]; });
  return brush(P, prof.map((v) => v + e), INK) + brush(P, prof, c.f) + brush(off(0.22), prof.map((v) => v * 0.3), c.d, 0.8) + (j % 2 ? "" : brush(off(-0.2).slice(1, n), prof.slice(1, n).map((v, q) => v * (q === 0 || q === n - 2 ? 0.05 : 0.2)), c.l, 0.8)); } });

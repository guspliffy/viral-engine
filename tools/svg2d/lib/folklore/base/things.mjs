// Movement base: SMALL THINGS PEOPLE HOLD (step 2, 23 Dec 2026). Each one is turned on a lathe round an axis, so it is right from every side; the hand that holds it closes over it.
//   cup({ at (bottom middle), axis, r, h })          a cup or mug; rimAt(dir) = a point on its wall
//   rod({ id, grip, axis, prof: [[v, r], ...] })     anything on a stick: v runs along the axis, 0 = in the fist. candleIn, spoon, knife, comb, match are made of it
//   lantern({ grip, swing: [side, front] deg, lit })  hangs under the hand from its bail
//   candle({ at, h, lit, t })                        a candle that stands on something | flame(p, s, t, cam) = the picture of a small flame
//   held(hand point) things carry sign(): the hand and the wrist lie over them, the rest goes by depth. New design = other colours and another prof, the holding stays the same.
import { add, sub, mul, dot, unit, mv, Ry, clamp, lerp } from "../../kit/skeleton.mjs";
import { blob, chainHulls, cross } from "./figure.mjs";
import { INK, lineW, mixc, f1, path, taperLine, uid } from "./limbs.mjs";
const TAU = Math.PI * 2, poly = (P) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z";
export const WAX = { f: "#f0dfb8", d: "#b79a78", l: "#fff4d8" }, TIN = { f: "#6c6a80", d: "#3a3850", l: "#a09eb8" }, STEEL = { f: "#b9bfcc", d: "#767c92", l: "#e8ecf4" }, WOOD = { f: "#a8703f", d: "#5f382a", l: "#cc935a" }, EARTH = { f: "#7f8fa6", d: "#4c5872", l: "#b4c2d4" }, BREAD = { f: "#c98a4a", d: "#8a5230", l: "#eec98c" };
const across = (ax) => { const x = unit(Math.abs(ax[1]) < 0.95 ? cross([0, 1, 0], ax) : cross([0, 0, 1], ax)); return [x, unit(cross(ax, x))]; };
export function rings(at, axis, prof) { const ax = unit(axis), [x, y] = across(ax); return prof.map(([v, r]) => ({ c: add(at, mul(ax, v)), a: mul(x, r), b: mul(y, r) })); }
const egg = (q, cam, m = 28) => { const c = cam.px(q.c), a = cam.dir(q.a), b = cam.dir(q.b), k = cam.k; return Array.from({ length: m }, (_, i) => { const t = TAU * i / m; return [c[0] + (a[0] * Math.cos(t) + b[0] * Math.sin(t)) * k, c[1] + (a[1] * Math.cos(t) + b[1] * Math.sin(t)) * k]; }); };
export const lathe = (R, c, cam, o = {}) => blob(chainHulls(R.map((q) => egg(q, cam))), c, cam, o.inside ?? "", { sh: o.sh ?? 0.03, w: o.w ?? lineW(cam.k) * 0.85 });
const disc = (q, cam, fill, w = 0.6) => `<path d="${poly(egg(q, cam))}" fill="${fill}" stroke="${INK}" stroke-width="${f1(lineW(cam.k) * w)}" stroke-linejoin="round"/>`;
// the hand lies over what it holds; everything else in front or behind by depth
const near = (a, b, p) => { const d = sub(b, a), l = dot(d, d) || 1e-6; return add(a, mul(d, clamp(dot(sub(p, a), d) / l))); };
export function holdSign(grip, ends, r, reach = 0.36, small = false) { return (p, cam) => {   // small: too thin to hide an arm, only its own hand counts
  if (Math.hypot(...sub(p, grip)) < reach) return 1; if (small) return 0;
  let s = 0; for (const [a, b] of ends) { const A = cam.px(a), B = cam.px(b), P = cam.px(p), dx = B[0] - A[0], dy = B[1] - A[1], u = clamp(((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / (dx * dx + dy * dy || 1)); if (Math.hypot(P[0] - A[0] - dx * u, P[1] - A[1] - dy * u) / cam.k < r + 0.13) s = P[2] >= lerp(A[2], B[2], u) ? 1 : -1; }
  return s; }; }
const solidOf = (id, grip, ends, r, svg, o = {}) => ({ id, ends, above: o.above, z: (cam) => cam.z(o.mid ?? near(ends[0][0], ends[0][1], grip)) + (o.lift ?? 0), sign: holdSign(grip, ends, r, o.reach, o.small), inside: () => 0, svg });

// ---------- a flame: a soft drop that leans and breathes, always upright. s = its height in hh
export function flame(p, s, t, cam, o = {}) {
  if (s < 0.01) return ""; const [x, y] = cam.px(p), k = cam.k * s, q = o.seed ?? 0, f = Math.sin(t * 9.1 + q) * 0.5 + Math.sin(t * 14.7 + q * 2) * 0.3 + Math.sin(t * 5.3 + q) * 0.4, lean = 0.1 * f - (o.wind ?? 0) * 0.5, h = 1 + 0.09 * Math.sin(t * 11.3 + q), id = uid("f");
  const drop = (w, hh, y0) => path([[x - w * k, y - y0 * k], [x - w * 0.62 * k, y - (y0 + 0.36 * hh) * k], [x + (lean * 0.8) * k, y - (y0 + hh * h) * k, 1], [x + w * 0.72 * k, y - (y0 + 0.34 * hh) * k], [x + w * k, y - y0 * k], [x, y - (y0 - 0.16) * k]]);
  return `<radialGradient id="${id}"><stop offset="0" stop-color="#ffd27a" stop-opacity=".5"/><stop offset=".45" stop-color="#ffab4a" stop-opacity=".18"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient><circle cx="${f1(x)}" cy="${f1(y - 0.5 * k)}" r="${f1((o.glow ?? 0.95) * cam.k * (0.7 + 0.3 * clamp(s / 0.3)) * (1 + 0.03 * f))}" fill="url(#${id})"/>`
    + `<path d="${drop(0.25, 1, 0.08)}" fill="#f2832c" stroke="${INK}" stroke-width="${f1(lineW(cam.k) * 0.7)}" stroke-linejoin="round"/><path d="${drop(0.16, 0.68, 0.06)}" fill="#ffd257"/><path d="${drop(0.08, 0.34, 0.05)}" fill="#fff6d2"/>`;
}
// ---------- cup
export function cup(o) {
  const ax = unit(o.axis ?? [0, 1, 0]), r = o.r ?? 0.17, h = o.h ?? 0.32, at = o.at, c = o.colours ?? EARTH, R = rings(at, ax, [[0, r * 0.74], [0.03, r * 0.84], [h * 0.5, r * 0.95], [h, r]]), I = rings(at, ax, [[h, r * 0.8]])[0];
  return { id: o.id ?? "cup", above: o.above, rings: R, gap: 0.09, r, h, axis: ax, z: (cam) => cam.z(add(at, mul(ax, h / 2))) + (o.lift ?? 0), rim: (dir) => add(add(at, mul(ax, h)), mul(unit(sub(dir, mul(ax, dot(dir, ax)))), r)), wall: (dir, v = 0.5) => add(add(at, mul(ax, h * v)), mul(unit(sub(dir, mul(ax, dot(dir, ax)))), r)),
    svg(cam) { const open = cam.dir(ax)[1] * 0 + cam.z(ax) + cam.tilt * ax[1] > 0; return lathe(R, c, cam) + (open ? disc(R[3], cam, c.l) + disc(I, cam, o.fill ?? "#4a2e2a", 0.4) : ""); } };
}
// ---------- on a stick
export function rod(o) { const ax = unit(o.axis), R = rings(o.grip, ax, o.prof), a = R[0].c, b = R[R.length - 1].c; return solidOf(o.id, o.grip, [[a, b]], Math.max(...o.prof.map((p) => p[1])), (cam) => (o.under?.(cam) ?? "") + lathe(R, o.colours ?? WOOD, cam, { sh: 0.02 }) + (o.over?.(cam, R) ?? ""), { above: o.above, lift: o.lift, reach: o.reach, small: o.small }); }
export function candleIn(o) {   // a candle in the fist: 0 = the fist, it sticks out above and a little below
  const up = o.up ?? 0.44, ax = unit(o.axis ?? [0, 1, 0]), top = add(o.grip, mul(ax, up)), wick = add(top, [0, 0.075, 0]);
  return { ...rod({ id: o.id ?? "candle", grip: o.grip, axis: ax, colours: o.colours ?? WAX, prof: [[-0.2, 0.07], [up - 0.03, 0.066], [up, 0.056]], lift: o.lift, over: (cam) => taperLine([cam.px(top), cam.px(wick)].map((p) => p.slice(0, 2)), lineW(cam.k) * 0.8, { a: 0, b: 0 }) + flame(wick, (o.lit ?? 1) * 0.3, o.t ?? 0, cam, { wind: o.wind }) }), wick, flame: add(wick, [0, 0.14, 0]) };
}
export function candle(o) {   // stands in a small dish
  const h = o.h ?? 0.5, at = o.at, top = add(at, [0, h + 0.05, 0]), wick = add(top, [0, 0.08, 0]), D = rings(at, [0, 1, 0], [[0, 0.17], [0.05, 0.24]]), R = rings(at, [0, 1, 0], [[0.03, 0.085], [h, 0.078], [h + 0.05, 0.064]]);
  return { id: o.id ?? "candle", above: o.above ?? "table", wick, rings: R, gap: 0.08, z: (cam) => cam.z(at), svg: (cam) => lathe(D, o.dish ?? TIN, cam) + disc(D[1], cam, (o.dish ?? TIN).l, 0.6) + lathe(R, o.colours ?? WAX, cam, { sh: 0.025 }) + taperLine([cam.px(top), cam.px(wick)].map((p) => p.slice(0, 2)), lineW(cam.k) * 0.8, { a: 0, b: 0 }) + flame(wick, (o.lit ?? 0) * 0.34, o.t ?? 0, cam) };
}
export function lantern(o) {   // grip = the middle of the bail; swing leans it to the side (deg) and to the front in the frame yaw
  const s = o.size ?? 1, M = Ry(o.yaw ?? 0), [a, b] = (o.swing ?? [0, 0]).map((v) => v * Math.PI / 180), dn = unit(mv(M, [Math.sin(a), -Math.cos(a) * Math.cos(b), Math.sin(b)])), at = (v) => add(o.grip, mul(dn, v * s)), up = mul(dn, -1), T = o.colours ?? TIN, lit = o.lit ?? 1;
  const L = (v0, P) => rings(at(v0), up, P.map(([v, r]) => [v * s, r * s])), cap = L(0.56, [[0, 0.24], [0.05, 0.23], [0.13, 0.12], [0.2, 0.1], [0.22, 0.05]]), glass = L(1.02, [[0, 0.19], [0.12, 0.235], [0.3, 0.235], [0.46, 0.18]]), base = L(1.2, [[0, 0.25], [0.05, 0.26], [0.14, 0.24], [0.18, 0.18]]), x = unit(mv(M, [Math.cos(a), Math.sin(a), 0]));
  const bail = [-1, -0.92, -0.6, 0, 0.6, 0.92, 1].map((q) => add(at(lerp(0, 0.62, Math.abs(q) ** 2.4)), mul(x, 0.235 * s * Math.sign(q) * Math.min(1, Math.abs(q) * 1.15))));
  return { ...solidOf(o.id ?? "lantern", o.grip, [[at(0.36), at(1.2)]], 0.26 * s, (cam) => {
    const w = lineW(cam.k), wire = `<path d="${path(bail.map((p) => cam.px(p).slice(0, 2)), false)}" fill="none" stroke="${INK}" stroke-width="${f1(w * 1.7)}" stroke-linecap="round"/>`, g = mixc("#4a4458", "#ffcf6a", lit), id = uid("l"), c = cam.px(at(0.82));
    const bars = [0, 90, 180, 270].map((d) => { const y = unit(cross(up, x)), v = add(mul(x, Math.cos(d * Math.PI / 180 + 0.6)), mul(y, Math.sin(d * Math.PI / 180 + 0.6))); return cam.z(v) < 0 ? "" : taperLine([0.58, 0.72, 0.9, 1.04].map((q, i) => cam.px(add(at(q), mul(v, [0.18, 0.24, 0.24, 0.2][i] * s))).slice(0, 2)), w * 0.9, { a: 0, b: 0 }); }).join("");
    return `<radialGradient id="${id}"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset=".4" stop-color="#ffab4a" stop-opacity=".2"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>` + (lit > 0.02 ? `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(1.35 * cam.k * s)}" fill="url(#${id})" opacity="${f1(lit)}"/>` : "") + wire + lathe(glass, { f: g, d: mixc(g, "#d0702c", 0.6), l: g }, cam) + flame(at(0.95), 0.3 * s * lit, o.t ?? 0, cam, { glow: 0.01 }) + bars + lathe(base, T, cam) + lathe(cap, T, cam);
  }, { mid: at(0.8), reach: 0.36, lift: o.lift }), light: at(0.85) };
}
const flat = (id, grip, ends, r, P, o = {}) => solidOf(id, grip, ends, r, P, o);
// ---------- spoon, knife, comb, match: 0 = where the fingers hold it, the axis points to its working end; flatN = the way its flat side looks
export function spoon(o) { const ax = unit(o.axis), l = o.l ?? 0.42, c = o.colours ?? WOOD, tip = add(o.grip, mul(ax, l)), n = unit(sub(o.up ?? [0, 1, 0], mul(ax, dot(o.up ?? [0, 1, 0], ax)))), x = unit(cross(n, ax));
  const H = rings(o.grip, ax, [[-0.2, 0.026], [l - 0.08, 0.024]]), B = (h, s) => ({ c: add(tip, mul(n, h)), a: mul(ax, 0.115 * s), b: mul(x, 0.078 * s) });
  return { ...flat(o.id ?? "spoon", o.grip, [[H[0].c, tip]], 0.06, (cam) => { const seen = cam.z(n) + cam.tilt * n[1] > 0; return lathe(H, c, cam, { sh: 0.012 }) + lathe([B(-0.05, 0.5), B(-0.03, 0.85), B(0, 1)], c, cam, { sh: 0.015 }) + (seen ? disc(B(0.002, 0.8), cam, o.full ? o.food ?? "#c8512e" : c.d, 0.35) : ""); }, { lift: o.lift, reach: 0.3, small: true }), tip }; }
export function knife(o) { const ax = unit(o.axis), l = o.l ?? 0.78, e = unit(o.edge), H = rings(o.grip, ax, [[-0.19, 0.05], [0.14, 0.048]]), q = (v, u) => add(add(o.grip, mul(ax, v)), mul(e, u)), P = [q(0.13, -0.045), q(l * 0.6, -0.045), q(l * 0.86, -0.02), q(l, 0.075), q(l * 0.8, 0.09), q(0.15, 0.09)];
  return { ...flat(o.id ?? "knife", o.grip, [[H[0].c, q(l, 0)]], 0.07, (cam) => { const w = lineW(cam.k), p = P.map((v) => cam.px(v).slice(0, 2)); return `<path d="${poly(p)}" fill="${STEEL.f}" stroke="${INK}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="round"/><path d="${poly([p[2], p[3], p[4], p[5], cam.px(q(0.15, 0.045)).slice(0, 2), cam.px(q(l * 0.8, 0.045)).slice(0, 2)])}" fill="${STEEL.l}"/>` + lathe(H, o.colours ?? WOOD, cam, { sh: 0.02 }); }, { lift: o.lift, reach: 0.3, small: true }), tip: q(l, 0.05), at: q }; }
export function comb(o) { const ax = unit(o.axis), e = unit(o.edge), l = o.l ?? 0.4, c = o.colours ?? { f: "#e2cfa4", d: "#9c8260", l: "#f6ead0" }, q = (v, u) => add(add(o.grip, mul(ax, v)), mul(e, u));
  return flat(o.id ?? "comb", o.grip, [[q(-0.16, 0.05), q(l, 0.05)]], 0.1, (cam) => { const w = lineW(cam.k), S = (P, f, g = 1.4) => `<path d="${poly(P.map((v) => cam.px(v).slice(0, 2)))}" fill="${f}" stroke="${INK}" stroke-width="${f1(w * g)}" stroke-linejoin="round"/>`, teeth = Array.from({ length: 8 }, (_, i) => { const v = lerp(0, l - 0.05, i / 7); return S([q(v - 0.012, 0.04), q(v + 0.02, 0.04), q(v + 0.004, 0.2)], c.f, 0.7); }).join(""); return teeth + S([q(-0.17, -0.05), q(l, -0.05), q(l + 0.02, 0.05), q(-0.17, 0.05)], c.f) + taperLine([q(-0.12, -0.01), q(l - 0.04, -0.01)].map((v) => cam.px(v).slice(0, 2)), w * 0.6, { col: c.d }); }, { lift: o.lift, reach: 0.3, small: true }); }
export function match(o) { const ax = unit(o.axis), l = 0.25, tip = add(o.grip, mul(ax, l)), R = rings(o.grip, ax, [[-0.05, 0.017], [l - 0.03, 0.017]]), H = rings(o.grip, ax, [[l - 0.05, 0.02], [l - 0.02, 0.036], [l + 0.02, 0.022]]), lit = o.lit ?? 0;
  return { ...flat(o.id ?? "match", o.grip, [[o.grip, tip]], 0.04, (cam) => lathe(R, { f: "#dcb98a", d: "#9a7650" }, cam, { sh: 0.01, w: lineW(cam.k) * 0.7 }) + lathe(H, { f: lit ? "#3a2630" : "#b8322c", d: "#6a1c24" }, cam, { sh: 0.01, w: lineW(cam.k) * 0.7 }) + flame(tip, 0.24 * lit, o.t ?? 0, cam, { seed: 2, glow: 0.7 + (o.flash ?? 0) }), { lift: o.lift, reach: 0.3, small: true }), tip }; }
// a block with a paper label: matchbox, loaf of bread; c centre, half axes a b u
export function box(o) { const { c, a, b, u } = o, C = (i, j, q) => add(add(add(c, mul(a, i)), mul(u, j)), mul(b, q)), col = o.colours ?? { f: "#c65a3a", d: "#7c2c2c", l: "#e8b878" };
  return flat(o.id ?? "box", o.grip ?? c, [[C(-1, 0, 0), C(1, 0, 0)]], Math.max(Math.hypot(...b), Math.hypot(...u)), (cam) => { const w = lineW(cam.k), toCam = (n) => cam.z(n) + cam.tilt * n[1]; let s = "";
    for (const [n, L, f] of [[a, [[1, 1, 1], [1, 1, -1], [1, -1, -1], [1, -1, 1]], col.d], [mul(a, -1), [[-1, 1, 1], [-1, 1, -1], [-1, -1, -1], [-1, -1, 1]], col.d], [b, [[1, 1, 1], [-1, 1, 1], [-1, -1, 1], [1, -1, 1]], col.f], [mul(b, -1), [[1, 1, -1], [-1, 1, -1], [-1, -1, -1], [1, -1, -1]], col.f], [u, [[1, 1, 1], [-1, 1, 1], [-1, 1, -1], [1, 1, -1]], col.l], [mul(u, -1), [[1, -1, 1], [-1, -1, 1], [-1, -1, -1], [1, -1, -1]], col.l]]) if (toCam(n) > 0) s += `<path d="${poly(L.map((v) => cam.px(C(...v)).slice(0, 2)))}" fill="${f}" stroke="${INK}" stroke-width="${f1(w * 1.4)}" stroke-linejoin="round"/>`; return s; }, { above: o.above, lift: o.lift, reach: o.reach ?? 0.3, small: true }); }
export function loaf(o) { const l = o.l ?? 0.9, ax = unit(o.axis), at = o.at, R = rings(at, ax, [[0, 0.12], [0.03, 0.2], [0.1, 0.235], [l * 0.5, 0.25], [l, 0.25]].map(([v, r]) => [v, r])); for (const q of R) for (const n of ["a", "b"]) if (Math.abs(q[n][1]) > 0.01) q[n] = mul(q[n], 0.86); const cut = R[4];
  return { id: o.id ?? "loaf", above: o.above ?? "table", rings: R, gap: 0.12, z: (cam) => cam.z(add(at, mul(ax, l / 2))), end: cut.c, svg: (cam) => { const w = lineW(cam.k); return lathe(R, BREAD, cam, { sh: 0.04, inside: [0.3, 0.52, 0.74].map((v) => { const c = add(at, mul(ax, l * v)), y = [0, 0.2, 0], z = mul(across(ax)[0], 0.16); return taperLine([add(add(c, y), z), add(c, mul(y, 1.1)), sub(add(c, y), z)].map((p) => cam.px(p).slice(0, 2)), w * 0.9, { col: BREAD.d }); }).join("") }) + (cam.z(ax) + cam.tilt * ax[1] > 0 ? disc(cut, cam, BREAD.l, 0.8) : ""); } }; }
export { across };

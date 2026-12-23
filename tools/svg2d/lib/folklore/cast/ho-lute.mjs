// Hoichi: THE LUTE, a biwa (A2, 23 Dec 2026): pear body, bent-back peg box with four pegs, two crescent sound holes, dark band, four strings, ivory plectrum.
// ============================== USAGE ==============================
//   lute({ x, y (px, the middle of its length), len (px, tail to nut), ang (deg, where the neck points: 0 right, -90 up), squash (1 = seen flat from above, 0.55 = lying on boards seen from a low camera), t, seed,
//          strings: { broken 0 | 1, snap 0..1 (0 whole, 0.05 it breaks at the bridge, whips up in two curls, 1 lies still), tremble 0..1 (the thickest string shakes, tighter), pluck 0..1 (all four shake) },
//          hang (deg; a broken string falls this way: default = it lies on the wood; 90 = it hangs straight down), print 0..1 (the wet black iron hand comes up in the wood), shadow 0..1, light: { from: [x, y] } }) -> { svg, at: { tail, bridge, nut, peg, holeL, holeR, print, snap } }
//      size: len = 2.25 hh of Hoichi (SEEN: k 253, on the boards: len 440, ang -42, squash 0.8 | LUTE from above: len 1150)
//   In his arms and on his back it is drawn by hoichi(pose, { lute: { broken, snap, tremble, pluck, print } }).
//   luteArt(P(u, v, d) -> [x, y] px, L px, o)     the same drawing on any plane: u -0.5 tail .. 0.5 nut, v across (+ = his left hand's side turned down), d = off the wood; all in lengths of L        o.back = its back
//   plectrumArt(P(u, v) -> px, L)         the wide wedge: u 0 handle .. 1 edge
// ===================================================================
import * as HO from "../../legend-ho-look.mjs";
import { path, taperLine as taperB, tubePts, sample, f1 } from "../base/limbs.mjs";
const { clamp, lerp, hash, mix } = HO, D = Math.PI / 180, ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const HALF = [[-0.5, 0], [-0.49, 0.062], [-0.455, 0.122], [-0.39, 0.172], [-0.3, 0.2], [-0.21, 0.197], [-0.12, 0.166], [-0.03, 0.12], [0.05, 0.08], [0.12, 0.053], [0.19, 0.039], [0.3, 0.034], [0.42, 0.032], [0.505, 0.032]];
export const OUTLINE = [...HALF, ...HALF.slice(1).reverse().map(([u, v]) => [u, -v])];
export const luteInside = (u, v, pad = 0) => { if (u < -0.5 - pad || u > 0.6 + pad) return false; let i = 0; while (i < HALF.length - 2 && HALF[i + 1][0] < u) i++; const [a, b] = [HALF[i], HALF[i + 1]]; return Math.abs(v) < lerp(a[1], b[1], clamp((u - a[0]) / (b[0] - a[0]))) + pad; };
const SV = [-0.034, -0.0115, 0.0115, 0.034], BR = -0.405, NUT = 0.488;
export function luteArt(P0, L, o = {}) {
  const { M, E } = HO, t = o.t ?? 0, seed = o.seed ?? 1, S = o.strings ?? {}, w = o.w ?? Math.max(3.2, 0.0085 * L), P = (u, v, d = 0) => P0(u, v, d).slice(0, 2), T = (Q, wd, q = {}) => taperB(Q, wd, { col: E.ink, a: 0.3, b: 0.3, ...q }), Pt = (Q, d = 0) => Q.map(([u, v]) => P(u, v, d)), fill = (Q, c, q = "") => `<path d="${path(Q)}" fill="${c}"${q}/>`, id = HO.uid("lu"), big = L > 700;
  const front = sample([...OUTLINE.map(([u, v]) => [u, v]), OUTLINE[0]], 2).slice(0, -1).map(([u, v]) => [u, v]), F = Pt(front), B = Pt(front.map(([u, v]) => [u, v * 0.9]), -0.07), q2 = (L2) => "M" + L2.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z", quads = front.map((_, i) => { const j = (i + 1) % front.length, a = [F[i], F[j], B[j], B[i]], ar = a.reduce((s, p, k) => s + p[0] * a[(k + 1) % 4][1] - a[(k + 1) % 4][0] * p[1], 0); return q2(ar < 0 ? a.reverse() : a); }).join("");
  const run = (Q) => (Q.reduce((a, p, k) => a + p[0] * Q[(k + 1) % Q.length][1] - Q[(k + 1) % Q.length][0] * p[1], 0) < 0 ? Q.slice().reverse() : Q), shell = q2(run(B));
  const deep = Math.hypot(P(0, 0, -0.07)[0] - P(0, 0)[0], P(0, 0, -0.07)[1] - P(0, 0)[1]) > 1.5, d = q2(F), pb = (() => { const A = [[0.485, -0.034, 0.004], [0.545, -0.036, -0.03], [0.595, -0.042, -0.1], [0.612, -0.03, -0.135], [0.612, 0.03, -0.135], [0.595, 0.042, -0.1], [0.545, 0.036, -0.03], [0.485, 0.034, 0.004]].map((p) => P(...p)); return path(A.map((p, i) => (i === 0 || i === 7 ? [...p, 1] : p))); })();
  let s = "";
  // the pegs go through the bent box, two from each side
  const pegs = [[0.535, 1, -0.022], [0.557, -1, -0.045], [0.578, 1, -0.075], [0.597, -1, -0.105]].map(([u, g, dd]) => { const Q = [P(u - 0.004, -g * 0.052, dd), P(u, g * 0.04, dd), P(u + 0.006, g * 0.098, dd), P(u + 0.012, g * 0.152, dd)], c = tubePts(sample(Q, 3), (v) => (0.0065 + 0.0095 * ss(0.5, 0.85, v)) * L, { root: true }), dd2 = path(c); return `<path d="${dd2}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round"/><path d="${dd2}" fill="${M.luteD}"/>` + T(Q.slice(1).map(([x, y]) => [x, y - 0.004 * L]), 0.007 * L, { col: M.luteL, a: 0.4, b: 0.3 }); }).join("");
  const box = `<path d="${pb}" fill="${M.luteDark}" stroke="${E.ink}" stroke-width="${f1(w * 1.6)}" stroke-linejoin="round" paint-order="stroke"/>` + fill([[0.5, -0.02, 0.0], [0.555, -0.022, -0.036], [0.592, -0.024, -0.096], [0.592, 0.01, -0.096], [0.55, 0.012, -0.034], [0.5, 0.01, 0]].map((p) => P(...p)), M.luteD);
  s += pegs + box;
  s += (deep ? `<path d="${quads}${shell}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>` : "") + `<path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" transform="translate(${f1(w * 0.25)} ${f1(w * 0.25)})"/>` + (deep ? `<path d="${quads}${shell}" fill="${M.luteD}"/>` : "");
  const lt = o.light?.from ? Math.sign(o.light.from[0] - P(0, 0)[0]) || 1 : -1, sgn = (P(-0.3, 0.1)[0] - P(-0.3, -0.1)[0]) * lt >= 0 ? 1 : -1, at = { tail: P(-0.5, 0), bridge: P(BR, 0), nut: P(NUT, 0), peg: P(0.56, 0, -0.04), holeL: P(-0.02, 0.07), holeR: P(-0.02, -0.07), print: P(-0.13, 0.07), snap: P(BR, SV[3]) };
  if (o.back) {   // his back is turned: one rounded shell of dark wood; a broken string hangs from the nut
    if (S.broken) s = broken(P, L, 1, t, o, M.string, E) + s;
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.luteD}"/><g clip-path="url(#${id})">` + fill(Pt([[-0.46, -0.08], [-0.3, -0.13], [-0.1, -0.1], [0.1, -0.02], [0.48, -0.004], [0.48, 0.012], [0.06, 0.03], [-0.2, 0.06], [-0.42, 0.04]]), M.lute, ` opacity=".5"`) + [-0.12, -0.05, 0.03, 0.11].map((v) => T(Pt([[-0.48, v * 0.7], [-0.3, v * 1.15], [-0.05, v * 0.7], [0.15, v * 0.25]]), w * 0.42, { col: M.luteDark, op: 0.7 })).join("") + `</g>`; return { svg: s, at };
  }
  // the soundboard
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.lute}"/><g clip-path="url(#${id})">`;
  s += fill(Pt([[-0.5, sgn * -0.2], [-0.49, sgn * -0.06], [-0.4, sgn * -0.135], [-0.25, sgn * -0.155], [-0.08, sgn * -0.105], [0.08, sgn * -0.045], [0.2, sgn * -0.02], [0.5, sgn * -0.017], [0.5, sgn * -0.1], [0, sgn * -0.25]]), mix(M.lute, M.luteD, 0.62));
  s += fill(Pt([[-0.38, sgn * 0.135], [-0.27, sgn * 0.17], [-0.13, sgn * 0.145], [-0.02, sgn * 0.092], [-0.06, sgn * 0.085], [-0.2, sgn * 0.115], [-0.33, sgn * 0.11]]), M.luteL, ` opacity=".75"`);
  const NG = big ? 17 : 6; for (let i = 0; i < NG; i++) { const v = lerp(-0.185, 0.185, (i + 0.5) / NG) + 0.008 * (hash(i + seed) - 0.5), a = lerp(-0.47, -0.4, hash(i * 3 + 1)), b = lerp(0.0, 0.16, hash(i * 7 + 2)), wv = (u) => v * (1 - 0.45 * clamp((u + 0.1) / 0.4)) + 0.006 * Math.sin(u * 17 + i * 1.7), Q = [0, 0.2, 0.4, 0.6, 0.8, 1].map((z) => { const u = lerp(a, b, z); return P(u, wv(u)); }); s += T(Q, w * (0.26 + 0.2 * hash(i * 5)), { col: M.luteD, a: 0.4, b: 0.5, op: 0.55 }); }
  if (big) { const eye = (u, v, r) => [1, 0.6].map((z) => `<path d="${path(Array.from({ length: 9 }, (_, i) => { const a = i * Math.PI * 2 / 9; return P(u + Math.cos(a) * r * 2.1 * z, v + Math.sin(a) * r * z); }))}" fill="none" stroke="${M.luteD}" stroke-width="${f1(w * 0.4)}" opacity=".6"/>`).join(""); s += eye(-0.09, -0.098, 0.011) + eye(-0.44, 0.075, 0.009); }
  // edge band, one mended corner with two little staples
  s += `<path d="${q2(Pt(front.map(([u, v]) => [u * 0.965 - 0.006, v * 0.9])))}" fill="none" stroke="${M.luteD}" stroke-width="${f1(w * 0.55)}"/>`;
  s += fill(Pt([[-0.5, -0.02], [-0.44, -0.052], [-0.4, -0.115], [-0.37, -0.22], [-0.52, -0.2]]).map((p, i) => (i < 4 ? [...p, 1] : p)), mix(M.luteL, M.lute, 0.35)) + T(Pt([[-0.495, -0.024], [-0.442, -0.052], [-0.402, -0.115], [-0.375, -0.19]]), w * 0.75) + [[-0.452, -0.045, -0.425, -0.075], [-0.412, -0.1, -0.385, -0.14]].map(([a, b, c, e]) => { const m = [(a + c) / 2, (b + e) / 2]; return T(Pt([[m[0] - 0.022, m[1] + 0.012], [m[0] + 0.02, m[1] - 0.01]]), w * 1.5, { a: 0.1, b: 0.1 }) + T(Pt([[m[0] - 0.02, m[1] + 0.011], [m[0] + 0.018, m[1] - 0.009]]), w * 0.6, { a: 0.1, b: 0.1, col: M.goldL }); }).join("");
  // the dark band where the plectrum strikes, worn by years of playing
  const bandQ = Pt([[-0.295, -0.23], [-0.302, 0], [-0.295, 0.23], [-0.165, 0.23], [-0.157, 0], [-0.165, -0.23]]).map((p, i) => (i === 1 || i === 4 ? p : [...p, 1])); s += `<path d="${path(bandQ)}" fill="${M.luteD}" stroke="${E.ink}" stroke-width="${f1(w * 0.7)}"/>` + [[-0.284, 0.7], [-0.176, 0.7]].map(([u]) => T(Pt([[u, -0.21], [u - 0.004, 0], [u, 0.21]]), w * 0.45, { col: M.gold, a: 0.02, b: 0.02 })).join("");
  for (let i = 0; i < (big ? 13 : 4); i++) { const v = lerp(-0.1, 0.12, hash(i * 3.3 + 5)), u = lerp(-0.272, -0.205, hash(i * 5.1 + 2)), l = 0.03 + 0.03 * hash(i); s += T(Pt([[u, v], [u + l * 0.6, v + 0.012], [u + l, v + 0.03]]), w * (0.5 + 0.5 * hash(i * 2)), { col: M.luteD, a: 0.5, b: 0.6, op: 0.85 }); }
  // crescents
  for (const g of [-1, 1]) s += `<path d="${path(Pt([[-0.075, g * 0.062], [-0.05, g * 0.093], [-0.01, g * 0.09], [0.018, g * 0.055], [-0.008, g * 0.069], [-0.045, g * 0.073]]).map((p, i) => (i === 0 || i === 3 ? [...p, 1] : p)))}" fill="${E.ink}"/>` + T(Pt([[-0.08, g * 0.072], [-0.05, g * 0.103], [-0.008, g * 0.1], [0.022, g * 0.066]]), w * 0.4, { col: M.luteL });
  // neck, frets
  s += fill(Pt([[0.13, sgn * -0.055], [0.13, sgn * -0.012], [0.5, sgn * -0.01], [0.5, sgn * -0.04]]), M.luteD, ` opacity=".55"`) + "</g>";
  for (const u of [0.22, 0.29, 0.355, 0.42]) { const Q = Pt([[u - 0.009, -0.037], [u - 0.007, 0.037], [u + 0.007, 0.037], [u + 0.009, -0.037]], 0.012).map((p) => [...p, 1]); s += `<path d="${path(Q)}" fill="${M.luteL}" stroke="${E.ink}" stroke-width="${f1(w * 0.7)}" stroke-linejoin="round"/>`; }
  { const Q = Pt([[NUT - 0.01, -0.038], [NUT - 0.01, 0.038], [NUT + 0.012, 0.038], [NUT + 0.012, -0.038]], 0.008).map((p) => [...p, 1]); s += `<path d="${path(Q)}" fill="${E.white}" stroke="${E.ink}" stroke-width="${f1(w * 0.7)}" stroke-linejoin="round"/>`; }
  // the bridge: a dark block with two feet
  s += `<path d="${path(Pt([[-0.424, -0.088], [-0.408, -0.1], [-0.392, -0.082], [-0.39, 0], [-0.392, 0.082], [-0.408, 0.1], [-0.424, 0.088], [-0.428, 0]], 0.008))}" fill="${M.luteDark}" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/>` + T(Pt([[-0.402, -0.07], [-0.4, 0], [-0.402, 0.07]], 0.01), w * 0.6, { col: M.lute });
  if (o.print > 0.01) s += `<g clip-path="url(#${id})">${handPrint(P, L, o.print, t)}</g>`;
  // the strings
  const sn = S.broken ? 1 : clamp(S.snap ?? 0), whole = sn < 0.05; for (let i = 0; i < 4; i++) {
    const thick = i === 3, sw = L * (0.0027 + 0.0009 * i), a = [BR + 0.004, SV[i]], b = [NUT, SV[i] * 0.72], am = Math.max(thick ? (S.tremble ?? 0) * 0.8 : 0, S.pluck ?? 0) * 0.0105, line = (h) => [0, 0.25, 0.5, 0.75, 1].map((u) => P(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + h * Math.sin(Math.PI * u) * (1 + 0.3 * Math.sin(u * 9 + i)), 0.012)); if (thick && !whole) continue;
    s += T(line(0).map(([x, y]) => [x + sw * 1.2, y + sw * 1.4]), sw * 1.2, { col: M.luteDark, a: 0, b: 0, op: 0.45 });
    if (am > 0.0006) { const h = am * Math.sin(t * 61 + i * 1.9); s += `<path d="${path([...line(am), ...line(-am).reverse()])}" fill="${M.string}" opacity=".3"/>` + T(line(h), sw, { col: M.string, a: 0, b: 0 }); } else s += T(line(0), sw * 1.05, { col: M.string, a: 0, b: 0 });
    s += T([P(...b, 0.01), P(0.54, SV[i] * 0.6, -0.025)], sw * 0.9, { col: M.string, a: 0, b: 0 });
  }
  if (!whole) s += broken(P, L, sn, t, o, M.string, E);
  s += [0, 1, 2, 3].map((i) => (i === 3 && !whole ? "" : `<circle cx="${f1(P(BR, SV[i], 0.012)[0])}" cy="${f1(P(BR, SV[i], 0.012)[1])}" r="${f1(0.0052 * L)}" fill="${M.string}" stroke="${E.ink}" stroke-width="${f1(w * 0.35)}"/>`)).join("");
  return { svg: s, at };
}
// the broken string: a long piece from the nut, a short one from the bridge; both whip up in curls and then lie on the wood or hang
function broken(P, L, u, t, o, col, E) {
  const e = clamp((u - 0.05) / 0.95), whip = Math.sin(Math.PI * clamp(e * 1.9)) * (1 - ss(0.4, 0.8, e) * 0.9), rest = ss(0.35, 1, e), damp = Math.exp(-e * 3), sw = 0.0062 * L; let s = "";
  const run = (p0, a0, l, curl, end, wob) => { const n = 26, Q = [p0]; let a = a0; for (let i = 0; i < n; i++) { const v = i / n; a += (curl * (0.3 + 1.2 * v) + end * ss(0.55, 1, v) * 2 + wob * Math.sin(v * 9 + t * 21)) / n; Q.push([Q[i][0] + Math.cos(a) * l * L / n, Q[i][1] + Math.sin(a) * l * L / n]); } return Q; };
  const nut = P(NUT, SV[3] * 0.72, 0.012), br = P(BR, SV[3], 0.012), A = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), down = o.hang !== undefined, g = (o.hang ?? 0) * D, dn = A(nut, P(0, SV[3])), up = A(br, P(0, SV[3])), sd = Math.sign((P(0, 0.1)[0] - P(0, 0)[0]) * -Math.sin(dn) + (P(0, 0.1)[1] - P(0, 0)[1]) * Math.cos(dn)) || 1, near = (a, b) => b + (((a - b) / D + 540) % 360 - 180) * D;
  const swing = 0.1 * Math.sin(t * 2.3 + (o.seed ?? 1)) + 0.05 * Math.sin(t * 3.7) + (o.swing ?? 0), a1 = down ? lerp(dn, near(g, dn) + swing, rest) : dn + sd * lerp(0.05, 0.16, rest), long = run(nut, a1 + sd * 1.0 * whip, 0.62, sd * (6.5 * whip + (down ? 0.25 * Math.sin(t * 2.3 - 0.8) : 0.55 * rest)), down ? 1.4 : sd * 1.9 * rest, 2.2 * damp * (e < 1 ? 1 : 0)), short = run(br, down ? lerp(up, near(g - 0.5, up), rest * 0.75) : up + sd * lerp(0.2, 0.75, rest), 0.2, sd * (5 * whip + 1.6 * rest), sd * 2.4 * rest, 2 * damp * (e < 1 ? 1 : 0));
  for (const [Q, k] of [[long, 1], [short, 1]]) { const C = Q.filter((_, i) => i % 2 === 0 || i === Q.length - 1); s += taperB(C.map(([x, y]) => [x + 0.004 * L * (1 + 3 * whip), y + 0.006 * L * (1 + 4 * whip)]), sw, { col: E.ink, a: 0, b: 0.1, op: 0.35 }) + taperB(C, sw + Math.max(2, 0.004 * L), { col: E.ink, a: 0, b: 0.05 }) + taperB(C, sw * k, { col, a: 0, b: 0.05 }); }
  return s;
}
// palm, thumb and three thick pointed fingers, black water that comes up out of the wood
export function handPrint(P, L, u, t = 0) {
  const { E } = HO, g = ss(0, 1, u), c = [-0.16, 0.03], sc = 0.104, a = -0.1, X = (x, y) => P(c[0] + (x * Math.cos(a) - y * Math.sin(a)) * sc, c[1] + (x * Math.sin(a) + y * Math.cos(a)) * sc, 0.002), blob = (Q, o) => `<path d="${path(Q.map((p) => X(...p)))}" fill="${E.deep}" opacity="${o}"/>`; let s = "";
  const rim = (Q, v) => `<path d="${path(Q.map((p) => X(...p)))}" fill="none" stroke="${E.deepLit}" stroke-width="${f1(0.014 * L)}" stroke-linejoin="round" opacity="${(0.6 * v).toFixed(2)}"/>`;   // a wet rim, so the hand stands off the dark band
  const cap = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0), q = [(x1 - x0) / l, (y1 - y0) / l], m = [-q[1], q[0]]; return [[0, 0.8], [0.3, 1], [0.7, 0.98], [0.9, 0.72], [1, 0]].map(([a, b]) => [x0 + q[0] * l * a + m[0] * w * b, y0 + q[1] * l * a + m[1] * w * b]).concat([[0.9, -0.72], [0.7, -0.98], [0.3, -1], [0, -0.8], [-0.04, 0]].map(([a, b]) => [x0 + q[0] * l * a + m[0] * w * b, y0 + q[1] * l * a + m[1] * w * b])); };
  const parts = [[[-0.72, -0.3], [-0.5, -0.56], [0.0, -0.64], [0.44, -0.56], [0.5, 0], [0.44, 0.56], [0.0, 0.6], [-0.5, 0.5], [-0.74, 0.15]], cap(0.62, -0.46, 1.52, -0.66, 0.19), cap(0.66, 0, 1.78, 0, 0.2), cap(0.6, 0.46, 1.44, 0.68, 0.19), cap(-0.32, 0.72, 0.36, 1.3, 0.2)];
  parts.forEach((Q, i) => { const v = clamp(g * 1.6 - i * 0.12); if (v <= 0) return; const m = Q.reduce((p, q) => [p[0] + q[0] / Q.length, p[1] + q[1] / Q.length], [0, 0]), z = 0.55 + 0.45 * v; s += blob(Q.map(([x, y]) => [m[0] + (x - m[0]) * z * 1.12, m[1] + (y - m[1]) * z * 1.12]), (0.3 * v).toFixed(2)) + rim(Q.map(([x, y]) => [m[0] + (x - m[0]) * z, m[1] + (y - m[1]) * z]), v) + blob(Q.map(([x, y]) => [m[0] + (x - m[0]) * z, m[1] + (y - m[1]) * z]), (0.88 * v).toFixed(2)); });
  if (g > 0.5) { s += taperB([X(-0.35, -0.3), X(0.0, -0.42), X(0.25, -0.25)], 0.007 * L, { col: E.deepLit, a: 0.4, b: 0.5, op: 0.8 }) + taperB([X(0.75, -0.08), X(1.2, -0.1), X(1.5, -0.04)], 0.005 * L, { col: E.deepLit, a: 0.4, b: 0.5, op: 0.8 }); for (const [x, y, q] of [[0.1, 0.5, 0], [1.4, 0.68, 1], [-0.5, 0.3, 2]]) { const p = X(x, y), l = (0.02 + 0.05 * ss(0.5, 1, g) * (0.7 + 0.3 * Math.sin(t * 0.7 + q))) * L; s += taperB([p, [p[0] + 1, p[1] + l * 0.6], [p[0], p[1] + l]], 0.012 * L, { col: E.deep, a: 0, b: 0.2 }); } }
  return s;
}
export function plectrumArt(P, L) {
  const { M, E } = HO, Q = [[0, -0.07], [0.3, -0.08], [0.6, -0.2], [1, -0.4], [1.06, 0], [1, 0.4], [0.6, 0.2], [0.3, 0.08], [0, 0.07]].map(([u, v], i) => [...P(u, v).slice(0, 2), ...(i === 3 || i === 5 ? [1] : [])]), d = path(Q), w = Math.max(3, 0.05 * L); void M;
  return `<path d="${d}" fill="${E.white}" stroke="${E.ink}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="round" paint-order="stroke"/><path d="${path([[0.35, 0.02], [1.0, 0.1], [0.97, 0.34], [0.6, 0.17]].map(([u, v]) => P(u, v).slice(0, 2)))}" fill="${M.reed}" opacity=".75"/>` + [-0.2, 0, 0.2].map((v) => taperB([P(0.45, v * 0.35), P(0.95, v)].map((p) => p.slice(0, 2)), w * 0.35, { col: M.reedD, a: 0.4, b: 0.3 })).join("");
}
export function lute(o = {}) {
  const L = o.len ?? 600, a = (o.ang ?? -40) * D, q = o.squash ?? 1, x = o.x ?? 540, y = o.y ?? 1600, c = Math.cos(a), s = Math.sin(a), P = (u, v, d = 0) => [x + (u * c - v * s) * L, y + (u * s + v * c) * L * q - d * L * Math.sqrt(1 - q * q) + (q > 0.97 ? 0 : 0)], r = luteArt(P, L, o); const sh = o.shadow ?? 0.55;
  const sd = sh ? `<path d="${path(OUTLINE.map(([u, v]) => { const p = P(u, v * 1.04, -0.05); return [p[0] + 0.035 * L * (o.light?.from ? -Math.sign(o.light.from[0] - x) : 1), p[1] + 0.035 * L]; }))}" fill="${HO.E.ink}" opacity="${f1(sh * 10) / 10 * 0.6}"/>` : ""; return { svg: sd + r.svg, at: r.at };
}

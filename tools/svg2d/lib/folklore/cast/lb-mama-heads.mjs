// Count the brothers (Lobizon): THE HEADS of MAMA (45), MATEO (13) and the sleeping BROTHERS (designer B2, 24 Dec 2026). Every angle, k 80 to 560.
// ============================== USAGE ==============================
// Scenes with bodies: use who() / sleeper() of cast/lb-mama.mjs. A head on its own:
//   import { mamaHead, mateoHead, brotherHead } from "./folklore/cast/lb-mama-heads.mjs";      LB.resetIds(); LB.mood(...) first
//   mamaHead({ x, y (head centre), k (px crown to chin), yaw (+ = faces screen right, 180 from behind), pitch (+ down), roll (+ clockwise), t, expr, look: [x, y] -1..1, talk 0..1, blink (left out = by itself), rim: { side, col, a }, light: 1 | -1 (lamp from the right | left),
//              tears 0..1 (two tracks run), hairBlow -1..1 (breath at her temple: + = blown to screen right), count 0..7 (lips form a small word round each whole number, eyes go bed by bed, on 7 she shuts them), wind: [dx, dy] hh })
//     expr: calm tender worried awayLook sit see out knows calmTears smile        a name | { from, to, u } | { name, ...own numbers }.      No expression of hers has raised eyebrows AND an open mouth: she never screams.
//     Her PLAIT belongs to the body (base hang + braid): it is not in this drawing.
//   mateoHead({ ..., expr: asleep | sick (half open) | cold (shivers; use with talk) | calm, eyes 0..1 (lids up onto all white eyes with a red point; ease it over 5 f), damp hair falls by itself towards the floor (lying: pass roll and pitch), lying: true })
//   brotherHead(n, { ... })   n = 1 Bruno's stand-in (20, moustache), 2 (18, curls, long face), 3 (17, round, mouth open), 4 (16, thick straight hair), 5 (14, small, freckles).  Eyes shut unless expr: "calm"
//     -> { back, front, at: { crown, chin, mouth, nose, eyeL, eyeR, cheekL, cheekR, templeL, templeR, brow, earL, earR, neckTop } }   back behind neck and body, front over them. Screen px; L / R = HER left / right
// ===================================================================
import * as K from "./lb-mama-kit.mjs";
import * as LB from "../../legend-lb-look.mjs";
import { logHead } from "../../limbs.mjs";
const { hash, clamp, lerp, mix, path, sample, tubePts, taperLine, lineW, f1, poly, skull, stand, outline, nape, eye, brow, mouth, ear, stream, lock, blades, form, P0, rimArt, blinkNow, ss, region, strokesOn, DOWN } = K;
const { M, E } = LB, D = Math.PI / 180, TAU = Math.PI * 2, gs = (x, a) => Math.exp(-(x * x) / (a * a)), g1 = (y, c, a, b = a) => gs(y - c, y < c ? a : b), wrap = (f) => ((f + 540) % 360) - 180, abs = Math.abs;
export const B0 = { ...K.B0, crow: 0, fold: 0.55, sad: 0, white: 0, press: 0 };
const exprOf = (T, e, def) => { if (e == null) return { ...B0, ...T[def] }; if (typeof e === "string") { if (!T[e]) throw new Error(`lb-mama heads: no expr "${e}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[e] }; } if (e.from !== undefined) { const a = exprOf(T, e.from, def), b = exprOf(T, e.to, def), u = clamp(e.u ?? 0), o = {}; for (const q in B0) o[q] = lerp(a[q], b[q], u); return o; } const { name, ...r } = e; return { ...exprOf(T, name ?? def, def), ...r }; };

// ---------------------------------------------------------------- what all heads share
function begin(o, table, S, seed, def) {
  const V = stand(o), k = o.k, t = o.t ?? 0, e = exprOf(table, o.expr, def), z = V.rot([0, 0, 1]), zf = z[2], yw = Math.atan2(z[0], zf) / D;
  const inv = o.R ? (v) => [0, 1, 2].map((j) => o.R[0][j] * v[0] + o.R[1][j] * v[1] + o.R[2][j] * v[2]) : (() => { const c = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((v) => V.rot(v)); return (v) => c.map((q) => q[0] * v[0] + q[1] * v[1] + q[2] * v[2]); })();
  const lag = o.past ? (() => { const q = o.past(Math.max(0, t - 0.1)); return [clamp((q.x - o.x) / k, -0.2, 0.2), clamp((q.y - o.y) / k * 0.6, -0.15, 0.1)]; })() : [0, 0], wi = o.wind ?? [0, 0], bl = o.hairBlow ?? 0;
  const sx = wi[0] + lag[0] + 0.006 * Math.sin(t * 1.7 + seed) + bl * (0.1 + 0.02 * Math.sin(t * 13)), dn = inv([0, 1, 0]), g = o.fall ?? 0.55, s0 = inv([sx, wi[1] * 0.5 + lag[1] - abs(bl) * 0.02, 0]), sway = [s0[0] + dn[0] * g, s0[1] + (dn[1] - 1) * g, s0[2] + dn[2] * g];
  const nz = (x, y) => { const p = S.on(x, y), a = Math.atan2(p[0], p[2]); return V.rot([Math.sin(a), 0, Math.cos(a)])[2]; }, look = o.look ?? [e.lx, e.ly];
  return { o, S, V, k, w: lineW(k), t, e, zf, yw, bk: e.open < 0.02 ? 0 : o.blink ?? blinkNow(t, o.seed ?? seed), look: [clamp(look[0], -1, 1), clamp(look[1], -1, 1)], F: DOWN(S, V), sway, light: o.light ?? 1, talk: clamp(o.talk ?? 0), tears: Math.max(o.tears ?? 0, e.tear), nz, seed: o.seed ?? seed, ns: abs(yw) > 7 ? Math.sign(yw) : -(o.light ?? 1) };
}
// the front of a face. s = its numbers, sk = { f, s, l }
function faceArt(c, s, sk) {
  const { S, V, k, w, e, zf, yw, F, light: lx, talk, t, ns } = c; if (zf < -0.42) return ""; let f = ""; const line = mix(sk.s, E.ink, 0.42), soft = mix(sk.s, E.ink, 0.18), open = e.open * (1 - c.bk);
  const wr = (L, wd, op = 1, col = line) => { const P = sample(L, 3).filter(([x, y]) => c.nz(x, y) > 0.1); return P.length > 2 && wd > 0.05 && op > 0.04 ? taperLine(P.map(([x, y]) => V.p(S.on(x, y))), w * wd, { a: 0.4, b: 0.55, st: 1, col, op }) : ""; };
  const area = (P, col, op) => (op > 0.02 ? P0(path(F(P)), col, ` opacity="${f1(op * 100) / 100}"`) : "");
  // the shadow side of the face: one hand-cut shape from the temple over the cheek to the chin
  f += area([[-lx * 0.4, -0.2], [-lx * 0.245, -0.12], [-lx * 0.262, 0.0], [-lx * 0.25, 0.1], [-lx * 0.215, 0.2], [-lx * 0.17, 0.27], [-lx * 0.15, 0.36], [-lx * 0.07, 0.425], [lx * 0.02, 0.47], [lx * 0.02, 0.56], [-lx * 0.4, 0.5]], sk.s, 0.55);
  f += area([[lx * 0.1, 0.13], [lx * 0.17, 0.105], [lx * 0.24, 0.12], [lx * 0.215, 0.185], [lx * 0.15, 0.2]], sk.l, 0.3) + area([[-0.05, -0.2], [0.06 * lx, -0.24], [0.13 * lx, -0.19], [0.06 * lx, -0.13], [-0.03, -0.14]], sk.l, 0.22);
  // the socket: shade above the eye, the pool under it
  for (const g of [1, -1]) if (c.nz(g * s.ex, s.ey) > 0.12) f += area([[g * (s.ex - s.ew * 1.15), s.ey + 0.01], [g * (s.ex - s.ew * 0.7), s.ey - s.eh * 1.25], [g * s.ex, s.ey - s.eh * 1.65], [g * (s.ex + s.ew * 1.05), s.ey - s.eh * 0.7], [g * (s.ex + s.ew * 1.1), s.ey], [g * s.ex, s.ey - s.eh * 0.2]], s.pool ?? sk.s, s.lidShade ?? 0.3) + area([[g * (s.ex - s.ew * 1.1), s.ey + 0.012], [g * (s.ex - s.ew * 0.3), s.ey + s.eh * 0.7], [g * (s.ex + s.ew * 1.0), s.ey + s.eh * 0.3], [g * (s.ex + s.ew * 0.75), s.ey + s.eh * 1.35], [g * s.ex, s.ey + s.eh * (1.5 + (s.bag ?? 0.2))], [g * (s.ex - s.ew * 0.8), s.ey + s.eh * 1.15]], s.pool ?? sk.s, s.under ?? 0.3);
  for (const g of [-1, 1]) { const [bx, by, br] = s.blush; if (c.nz(g * bx, by) < 0.12) continue; f += area(Array.from({ length: 9 }, (_, i) => [g * bx + Math.cos(i / 9 * TAU) * br * (1 + 0.06 * Math.sin(i * 2.7)), by + Math.sin(i / 9 * TAU) * br * 0.6]), M.blush, 0.2 * clamp(e.bl, 0, 1.3)); }
  if (s.freckles) { let d = ""; for (let i = 0; i < s.freckles; i++) { const x = (hash(i * 5 + 3) * 2 - 1) * 0.23, y = s.ny - 0.075 + 0.085 * hash(i * 7 + 1), r = (0.0055 + 0.004 * hash(i * 3)) * k; if (c.nz(x, y) < 0.2) continue; const [p] = F([[x, y]]); d += `M${f1(p[0] - r)} ${f1(p[1])}a${f1(r)} ${f1(r * 0.85)} 0 1 1 ${f1(2 * r)} 0a${f1(r)} ${f1(r * 0.85)} 0 1 1 ${f1(-2 * r)} 0Z`; } f += P0(d, sk.s, ' opacity=".8"'); }
  // eyes
  const eo = { w: s.ew, h: s.eh, x: s.ex, y: s.ey, e, blink: c.bk, look: c.look, iris: s.iris, col: E.iris, colL: mix(E.iris, "#b07848", 0.6), light: lx, up: s.up, lo: s.lo, wet: Math.max(e.wet, c.tears * 0.9), line: mix(sk.s, E.ink, 0.3), lashW: s.lashW ?? 1.5, flick: s.flick ?? 0.03, white: mix(E.eyeW, sk.f, 0.06), crease: s.crease, shade: "#3a2630" };
  if (e.white > 0) f += whiteEyes(c, s, e.white); else f += eye(S, V, { ...eo, side: 1 }).svg + eye(S, V, { ...eo, side: -1 }).svg;
  f += s.lines?.(c, wr, sk, open) ?? "";
  // the nose: its shaded side, ONE line down the side away from the light, the hook under the tip, the wing
  const wn = s.nw, y = s.ny, side = ss(6, 34, abs(yw)), top = lerp(s.ey + 0.02, s.ey - 0.03, side);
  f += area([[ns * 0.004, s.ey - 0.02], [ns * wn * 0.7, lerp(s.ey, y, 0.5)], [ns * wn * 1.7, y - 0.005], [ns * wn * 1.1, y + 0.03], [-ns * wn * 0.7, y + 0.034], [ns * wn * 0.25, y - 0.01]], sk.s, 0.5);
  if (abs(yw) < 78) f += taperLine(F([[ns * wn * 0.3, top], [ns * wn * 0.42, lerp(s.ey, y, 0.45)], [ns * wn * 0.8, y - 0.045], [ns * wn * 1.15, y - 0.012], [ns * wn * 0.9, y + 0.016], [ns * wn * 0.1, y + 0.026], [-ns * wn * 0.5, y + 0.016]]), w * (s.noseW ?? 0.85), { a: 0.6, b: 0.35, col: mix(E.ink, sk.s, 0.15) });
  if (s.wings) f += [1, -1].map((g) => wr([[g * wn * 1.45, y - 0.026], [g * wn * 1.85, y + 0.002], [g * wn * 1.35, y + 0.02]], 0.62, 0.9)).join("");
  // lips, mouth
  const mo = Math.max(0, e.mo + talk * s.talkH), W = s.mw * e.mw * (1 - 0.14 * talk) * lerp(1, 0.78, e.mr * clamp(mo * 12)), ms = e.ms * 0.022, my = s.my, base = (x) => my - ms * abs(x) ** 1.6 * 1.1;
  if (s.lips && zf > 0) f += P0(path(F([[-W * 0.8, base(0.8)], [-W * 0.4, my + mo * 0.5 + 0.026 * s.lips], [0, my + mo * 0.62 + 0.034 * s.lips], [W * 0.4, my + mo * 0.5 + 0.026 * s.lips], [W * 0.8, base(0.8)], [W * 0.3, my - mo * 0.34 - 0.018 * s.lips], [0, my - mo * 0.34 - 0.011 * s.lips], [-W * 0.3, my - mo * 0.34 - 0.018 * s.lips]])), M.lip, ' opacity=".5"');
  f += mouth(S, V, { y: my, w: s.mw, e, talk, t, line, talkH: s.talkH, inside: M.mouthIn, tongue: M.tongue, teeth: "#efe4d0" }).svg;
  f += s.over?.(c, wr, sk) ?? "";
  for (const g of [1, -1]) f += brow(S, V, { side: g, e, pts: s.brow, col: mix(M.hairS, sk.s, 0.08) });
  if (c.tears > 0.02) f += stream(S, V, { side: 1, x: s.ex, y: s.ey - 0.01, a: c.tears, t, seed: 0.3 }) + stream(S, V, { side: -1, x: s.ex, y: s.ey - 0.01, a: c.tears * 0.88, t, seed: 0.75 });
  void soft; return f;
}
// his eyes of the end: no lids left, round, all white in a dark ring, one red point each
// the white itself: its upper edge comes down flat and hard toward the nose (no astonished circle)
const whiteOf = (c, s, g, v) => { const h = s.eh * lerp(.08, 1, v), w = s.ew * .86; return path(c.F([[-1, .02], [-.86, -.42], [-.4, -.72], [.2, -.9], [.7, -.74], [1, -.1], [.84, .52], [.4, .9], [-.15, .96], [-.7, .62]].map(([a, b]) => [g * (s.ex + a * w), s.ey + .004 + b * h]))); };
function whiteEyes(c, s, u) {
  const { S, V, k, w, F } = c; let f = ""; const v = ss(0, 1, u);
  for (const g of [1, -1]) { if (c.nz(g * s.ex, s.ey) < 0.05) continue; const cx = g * s.ex, cy = s.ey + 0.004, R = (rx, ry, n = 14, sd = 0) => path(F(Array.from({ length: n }, (_, i) => { const a = i / n * TAU, z = 1 + 0.03 * Math.sin(i * 2.4 + sd + g); return [cx + Math.cos(a) * rx * z, cy + Math.sin(a) * ry * z + (Math.sin(a) < 0 ? 0 : 0.0)]; }))), h = s.eh * lerp(0.1, 1.14, v), wd = s.ew * lerp(1, 0.94, v);
    // the face of the wolf already sits in his: black hollows with a hand-cut edge, deeper toward the nose and down the cheek; the white lies small and hard in them
    const HO = (m, dn) => path(F([[-1.3, -.1], [-1.05, -.95], [-.35, -1.42], [.45, -1.36], [1.12, -.82], [1.38, -.02], [1.2, .86], [.62, 1.5], [.1, 1.78 + dn], [-.52, 1.42], [-1.08, .78]].map(([a, b]) => [cx + g * a * wd * m, cy + b * s.eh * lerp(.55, 1, v) * m])));
    f += P0(HO(1.16, .35), M.shadowE, ` opacity="${f1(5 + 4 * v) / 10}"`) + P0(HO(.97, .1), mix(M.shadowE, E.ink, .82), ` opacity="${f1(10 * ss(0, .5, v)) / 10}"`) + P0(whiteOf(c, s, g, v), E.wolfEye) + (v > 0.35 ? P0(R(0.0125 * v, 0.0135 * v, 9), E.wolfRed) : ""); }
  void S; void V; return f;
}
const skinOf = (c, sk, inside, o = {}) => { const { S, V, light } = c, d = path(outline(S, V, { mid: [0, 0.02, 0], map: nape(V), n: 60 })); return K.skinForm(d, V, sk, inside + rimArt(d, V, c.o.rim), { light, sh: o.sh ?? 0.045 }); };
const earsOf = (c, s, sk) => { const L = [1, -1].map((g) => ({ ...ear(c.S, c.V, { side: g, y: s.y, phi: s.phi ?? 92, off: s.off ?? 32, s: s.s ?? 1, skin: sk.f, skinS: sk.s }), side: g })); return { L, back: L.filter((q) => q.z < -0.02).map((q) => q.svg).join(""), front: L.filter((q) => q.z >= -0.02).map((q) => q.svg).join("") }; };
function piece(c, inside, col, o = {}) {
  const { S, V, w, light } = c, r = region(S, V, inside, o); if (!r.d) return { svg: "", d: "" };
  const sh = o.shade === false ? "" : region(S, V, inside, { ...o, light: [0.62 * light, -0.55, 0.56], dark: o.dark ?? 0.12, tol: 0.006 }).d;
  return { d: r.d, svg: form([r.d], col.f, w * (o.lw ?? 1)) + (sh ? P0(sh, col.s, ` opacity="${o.shadeA ?? 0.6}"`) : "") + rimArt(r.d, V, c.o.rim) };
}
// the shade the hair throws on the skin: the hair's own edge pushed down a little
const hairShade = (c, inside, sk, o = {}) => { const r = region(c.S, c.V, (p, phi, v) => inside([p[0], p[1] - (o.dy ?? 0.035), p[2]], phi, v), { lift: 0, tol: 0.006 }).d; return r ? P0(r, sk.s, ` opacity="${o.a ?? 0.6}"`) : ""; };
const done = (c, s, back, front, ears, own) => { const { S, V, o, k } = c, P = (x, y) => V.p(S.on(x, y)), at = { crown: V.p([0, -0.5, 0]), chin: P(0, 0.485), mouth: P(0, s.my), nose: P(0, s.ny), eyeL: P(s.ex, s.ey), eyeR: P(-s.ex, s.ey), cheekL: P(0.23, 0.22), cheekR: P(-0.23, 0.22), templeL: P(0.29, -0.08), templeR: P(-0.29, -0.08), brow: P(0, -0.12), earL: ears.L[0].at, earR: ears.L[1].at, neckTop: V.p([0, 0.34, -0.06]) }; if (o.log !== false) logHead({ owner: o.owner ?? own, head: [o.x, o.y], headH: k, headW: 0.8 * k, rot: o.roll ?? 0, jaw: V.p([0, 0.3, 0]), neckTop: at.neckTop, neckBase: at.neckTop, k: 1, hidden: true }); return { back, front, at }; };
const rowsOf = (L) => L;

// ================================================================== MAMA
// a long calm oval: broad cheekbones, soft jaw, straight nose
const AS = skull(rowsOf([[-0.5, -0.5, 0, 0, 0], [-0.485, -0.485, 0.135, 0.13, 0.17], [-0.43, -0.43, 0.24, 0.245, 0.31], [-0.33, -0.33, 0.306, 0.322, 0.4], [-0.2, -0.2, 0.334, 0.358, 0.43], [-0.06, -0.07, 0.336, 0.366, 0.42], [0.05, 0.03, 0.332, 0.357, 0.385], [0.15, 0.11, 0.325, 0.355, 0.33], [0.24, 0.17, 0.309, 0.35, 0.27], [0.32, 0.21, 0.288, 0.34, 0.22], [0.395, 0.245, 0.25, 0.326, 0.17], [0.45, 0.27, 0.194, 0.302, 0.13], [0.485, 0.29, 0.126, 0.258, 0.1], [0.5, 0.31, 0, 0.12, 0.05]]),
  (x, y) => gs(x, 0.052) * 0.09 * g1(y, 0.215, 0.13, 0.03) + gs(x, 0.085) * (0.018 * g1(y, 0.31, 0.022) + 0.018 * g1(y, 0.355, 0.022)) + gs(x, 0.09) * 0.02 * g1(y, 0.46, 0.04) - (gs(x - 0.155, 0.07) + gs(x + 0.155, 0.07)) * 0.022 * g1(y, 0.045, 0.055) + (gs(x - 0.21, 0.07) + gs(x + 0.21, 0.07)) * 0.01 * g1(y, 0.15, 0.06));
const ALID = [[-1, 0.3], [-0.7, -0.34], [-0.2, -0.86], [0.36, -0.88], [0.8, -0.44], [1, 0.1]], ALO = [[-1, 0.3], [-0.6, 0.66], [-0.1, 0.84], [0.42, 0.74], [0.82, 0.46], [1, 0.1]];
const AF = { ex: 0.155, ey: 0.05, ew: 0.08, eh: 0.056, iris: 0.046, up: ALID, lo: ALO, ny: 0.225, nw: 0.031, wings: true, my: 0.33, mw: 0.098, lips: 0.85, blush: [0.2, 0.205, 0.08], under: 0.34, bag: 0.45, lidShade: 0.34, talkH: 0.062, lashW: 1.5, flick: 0.02,
  brow: [[0.052, -0.05, 0.0115], [0.105, -0.078, 0.0165], [0.17, -0.083, 0.0135], [0.225, -0.062, 0.0075], [0.258, -0.036, 0.002]],
  lines: (c, wr, sk, open) => [1, -1].map((g) => { const s = AF, e = c.e, x = g * s.ex, y = s.ey, q = 0.3 * e.low; return wr([[x - g * 0.07, y + 0.058], [x - g * 0.02, y + 0.083], [x + g * 0.045, y + 0.077]], 0.62, 0.8)   // the tired fold under the eye
    + wr([[x + g * 0.094, y + 0.012], [x + g * 0.122, y + 0.004 - 0.012 * e.crow], [x + g * 0.142, y - 0.012 - 0.01 * e.crow]], 0.5 * (0.5 + 0.5 * e.crow), 0.9) + wr([[x + g * 0.092, y + 0.03], [x + g * 0.12, y + 0.038], [x + g * 0.138, y + 0.052]], 0.5 * (0.45 + 0.55 * e.crow), 0.9) + wr([[x + g * 0.088, y + 0.046], [x + g * 0.108, y + 0.062], [x + g * 0.12, y + 0.082]], 0.45 * e.crow, 0.9)
    + (q && open < 0.2 ? "" : ""); }).join(""),
  over: (c, wr) => { const e = c.e, m = e.ms * 0.012, W = AF.mw * e.mw; return [1, -1].map((g) => wr([[g * 0.068, 0.232], [g * (0.105 + m), 0.268], [g * (0.128 + m), 0.312], [g * (0.129 + m), 0.352]], 0.55, clamp(e.fold + 0.3 * e.ms)) + wr([[g * (W + 0.012), 0.345 - m], [g * (W + 0.02), 0.366], [g * (W + 0.012), 0.386]], 0.42, 0.55)).join("") + wr([[-0.09, -0.185], [-0.02, -0.192], [0.075, -0.183]], 0.45, 0.3 + 0.5 * e.pit) + wr([[-0.07, -0.152], [0.0, -0.158], [0.085, -0.15]], 0.42, 0.18 + 0.6 * e.pit) + (e.pit > 0.05 ? [1, -1].map((g) => wr([[g * 0.02, -0.06], [g * 0.027, -0.035], [g * 0.021, -0.008]], 0.7 * e.pit)).join("") : ""); } };
export const MAMA_EXPR = {
  calm: { open: 0.9, ms: 0.12, bi: 0.006, bl: 0.45 },
  tender: { open: 0.74, low: 0.1, bi: 0.026, bo: -0.01, ms: 0.42, mw: 0.94, bl: 0.65, ly: 0.45, pit: 0.15 },
  worried: { open: 0.92, low: 0.06, bi: 0.038, bo: -0.016, kn: 0.008, ms: -0.22, mw: 0.86, bl: 0.3, pit: 0.55 },
  awayLook: { open: 0.82, low: 0.08, bi: 0.032, bo: -0.014, ms: -0.24, mw: 0.84, bl: 0.3, wet: 0.45, lx: 0.85, ly: -0.05, pit: 0.3 },
  sit: { open: 0.68, low: 0.08, bi: 0.024, bo: -0.012, ms: 0.05, mw: 0.88, bl: 0.4, ly: 0.5, pit: 0.25 },
  see: { open: 1.24, low: -0.08, iris: 0.84, bi: 0.05, bo: -0.004, ms: -0.12, mw: 0.72, bl: 0.08, wet: 0.5, pit: 0.35, fold: 0.7 },
  out: { open: 1.04, low: 0.02, iris: 0.92, bi: 0.044, bo: -0.014, ms: -0.2, mw: 0.78, bl: 0.15, wet: 0.7, lx: 0.85, ly: -0.1, pit: 0.45 },
  knows: { open: 0, arc: -0.12, low: 0.1, bi: 0.05, bo: -0.022, kn: 0.004, ms: -0.12, mw: 0.84, bl: 0.35, tear: 0.6, pit: 0.6, crow: 0.4 },
  calmTears: { open: 0.86, low: 0.1, bi: 0.04, bo: -0.018, ms: 0.12, mw: 0.92, bl: 0.5, wet: 1, tear: 0.9, pit: 0.35 },
  smile: { open: 0.74, low: 0.26, bi: 0.036, bo: -0.004, ms: 1.05, mw: 1.18, bl: 0.95, wet: 1, tear: 1, crow: 1, fold: 0.9, pit: 0.15 },
};
// one ... seven without a sound: [open, round, wide]
const WORDS = [[0.03, 0.9, 0.72], [0.022, 1, 0.6], [0.02, 0.1, 1.06], [0.032, 0.8, 0.78], [0.036, 0.2, 1.04], [0.016, 0, 1.0], [0.03, 0.2, 0.96]];
export function mamaHead(o0) {
  let o = o0; if (o.count != null) { const n = clamp(o.count, 0, 7), i = Math.round(n), u = i === 7 ? 1 - ss(0.06, 0.3, abs(n - 6.55)) : 1 - ss(0.1, 0.46, abs(n - i)), q = i > 0 ? WORDS[i - 1] : [0, 0, 0.8], last = ss(6.35, 6.95, n), b = Math.max(0, Math.ceil(n - 0.4)), g = ss(0, 0.3, n - 0.4 - (b - 1)), lk = (j) => [lerp(-0.75, 0.6, clamp((j - 1) / 6)), 0.62], A = lk(Math.max(1, b - 1)), B = lk(Math.max(1, b)), base = exprOf(MAMA_EXPR, { from: o.expr ?? "worried", to: "knows", u: last }, "worried"); o = { ...o, expr: { ...base, mo: q[0] * u, mr: q[1] * u, mw: lerp(base.mw, q[2] * 0.92, u), tear: 0.65 * last }, look: o.look ?? [lerp(A[0], B[0], g), A[1]], blink: 0 }; }
  const c = begin(o, MAMA_EXPR, AS, 1, "calm"), { S, V, k, w } = c, sk = { f: M.mskin, s: M.mskinS, l: M.mskinL }, H = { f: M.hair, s: M.hairS, l: M.sheen };
  // parted in the middle, two heavy wings that hang over the temples and the top of the ears, back to the nape
  const hl = (phi) => { const a = abs(wrap(phi)); return a < 5 ? lerp(-0.305, -0.29, a / 5) : a < 64 ? lerp(-0.29, 0.0, ((a - 5) / 59) ** 1.35) : a < 98 ? lerp(0.0, 0.085, ss(64, 98, a)) : lerp(0.085, 0.29, ss(98, 150, a)); }, inH = ([, y], phi) => hl(phi) - y, L = 0.048;
  const hair = piece(c, inH, H, { lift: L, dark: 0.02, shadeA: 0.75 }), comb = [], shine = [], grey = [], g2 = [];
  for (const g of [1, -1]) { const way = (u) => [[g * (1.5 + u * 2), lerp(-0.3, -0.485, u)], [g * lerp(24, 40, u), lerp(-0.225, -0.425, u)], [g * lerp(50, 72, u), lerp(-0.095, -0.31, u)], [g * lerp(80, 98, u), lerp(0.03, -0.14, u)], [g * lerp(112, 128, u), lerp(0.12, 0.03, u)], [g * lerp(142, 160, u), lerp(0.21, 0.17, u)]];
    for (const u of [0.12, 0.3, 0.46, 0.62, 0.8]) comb.push(way(u)); for (const [u, a, b] of [[0.2, 1, 4], [0.38, 1, 3], [0.54, 1, 4], [0.7, 1, 3]]) shine.push(way(u).slice(a, b)); if (g > 0) grey.push(way(0.1).slice(0, 5)); g2.push(way(g > 0 ? 0.2 : 0.1).slice(g > 0 ? 1 : 0, 4)); }
  const hArt = strokesOn(S, V, shine, w * 2.1, { lift: L + 0.001, col: H.l, op: 0.7 }) + strokesOn(S, V, comb, w * 0.6, { lift: L + 0.001, col: E.ink }) + strokesOn(S, V, grey, w * 1.7, { lift: L + 0.001, col: M.grey, op: 0.8, a: 0.6, b: 0.6 }) + strokesOn(S, V, g2, w * 0.6, { lift: L + 0.002, col: M.grey, op: 0.7 }) + strokesOn(S, V, [[[0, -0.295], [0, -0.38], [0, -0.45], [3, -0.49]]], w * 1.0, { lift: L + 0.002, col: mix(sk.s, H.f, 0.3) });
  // thin hairs that came loose: at the temples and before the ears (the breath moves them)
  const wisps = [[-60, 0.1, 0.006, -6, -0.12], [64, 0.17, 0.006, 7, -0.08], [72, 0.27, 0.0055, -5, -0.04], [-72, 0.23, 0.006, 6, -0.04]].map(([phi, y, wd, d, y0]) => lock(S, V, { phi, y0, y, w: wd, d, thick: 0.008, out: 0.03, loose: 1.1, cut: 0.02, pt: 0.2, flick: 0.7 }, { sway: c.sway, wide: 0.1 })).filter((q) => q.zTip > -0.1);
  const E2 = earsOf(c, { y: 0.095, s: 0.95, off: 26 }, sk), f = hairShade(c, inH, sk) + faceArt(c, AF, sk);
  const back = form([path(outline(S, V, { lift: L, mid: [0, -0.1, 0], keep: (i, phi) => i < 8 || abs(phi) > 95, map: nape(V) }))], H.f, w), front = E2.back + skinOf(c, sk, f) + E2.front + hair.svg + hArt + (wisps.length ? form(wisps.map((q) => q.d), H.f, w * 0.12) : "");
  void k; return done(c, AF, back, front, E2, "mama");
}

// ================================================================== BOYS: one soft skull from a few numbers
const boyRows = ({ w = 1, jaw = 1, ch = 1, d = 1 }) => [[-0.49, 0, 0, 0], [-0.475, 0.13, 0.135, 0.16], [-0.42, 0.24, 0.25, 0.3], [-0.32, 0.316, 0.335, 0.4], [-0.19, 0.348, 0.375, 0.43], [-0.06, 0.352, 0.378, 0.42], [0.05, 0.346, 0.366, 0.385], [0.15, 0.335 * ch, 0.362, 0.335], [0.24, 0.312 * ch, 0.356, 0.275], [0.32, 0.274 * jaw * ch, 0.344, 0.22], [0.395, 0.224 * jaw, 0.328, 0.17], [0.452, 0.162 * jaw, 0.302, 0.13], [0.488, 0.1 * jaw, 0.255, 0.1], [0.5, 0, 0.12, 0.05]].map(([y, x, zf, zb], i) => [y, y < -0.1 ? y : [0, 0, 0, 0, 0, -0.07, 0.03, 0.11, 0.17, 0.21, 0.245, 0.27, 0.29, 0.31][i], x * w, zf * d, zb * d]);
const boyBump = (nose = 1, ny = 0.235) => (x, y) => gs(x, 0.047) * 0.068 * nose * g1(y, ny, 0.1, 0.03) + gs(x, 0.075) * (0.017 * g1(y, 0.335, 0.022) + 0.014 * g1(y, 0.378, 0.02) + 0.02 * g1(y, 0.46, 0.035)) - (gs(x - 0.165, 0.07) + gs(x + 0.165, 0.07)) * 0.014 * g1(y, 0.07, 0.06);
const BLID = [[-1, 0.2], [-0.74, -0.44], [-0.26, -0.9], [0.3, -0.92], [0.78, -0.5], [1, 0.06]], BLO = [[-1, 0.2], [-0.62, 0.62], [-0.1, 0.86], [0.45, 0.76], [0.82, 0.42], [1, 0.06]];
// hair from locks: a cap on the skull + locks in rows; all one form, then the lines and the light between them
function lockHair(c, H, inside, locks, o = {}) {
  const { S, V, w } = c, cap = region(S, V, inside, { lift: o.lift ?? 0.04 }).d, Q = locks.map(([phi, y, wd, d = 0, x = {}]) => lock(S, V, { phi0: x.p0 ?? phi * 0.55, phi, y0: x.y0 ?? -0.44, y, w: wd, d, thick: x.thick ?? 0.022, out: x.out ?? 0.045, loose: x.loose ?? 0.8, cut: x.cut ?? 0.04, pt: x.pt ?? 0.4, flick: x.flick ?? 0.2, in: x.in ?? 0.1 }, { sway: c.sway, wide: x.wide ?? 0.08 }));
  const fr = Q.filter((q) => q.z > (o.min ?? -0.06)).sort((a, b) => a.z - b.z), bk = Q.filter((q) => q.z <= (o.min ?? -0.06)), ds = [cap, ...fr.map((q) => q.d)].filter(Boolean), id = LB.uid("h");
  const L = fr.map((q) => K.along(q, 0.28, 0.95, 0.96, w * 0.42)).concat(fr.map((q) => K.along(q, 0.35, 0.9, -0.15, w * 0.26))), sh = fr.filter((_, i) => i % 2 === 0).map((q) => K.along(q, 0.12, 0.55, -0.5, w * 0.75));
  return { d: ds.join(""), back: bk.length ? form(bk.map((q) => q.d), H.f, w) : "", front: form(ds, H.f, w) + `<clipPath id="${id}"><path d="${ds.join("")}"/></clipPath><g clip-path="url(#${id})">` + blades(sh, H.l, 0.75) + blades(L, E.ink) + `</g>` + rimArt(ds.join(""), V, c.o.rim) };
}
export const MATEO_EXPR = {
  calm: { open: 0.62, bi: 0.02, bo: -0.01, ms: -0.2, mw: 0.9, bl: 0 }, asleep: { open: 0, low: 0.05, arc: -0.1, bi: 0.018, bo: -0.01, ms: -0.12, mw: 0.85, mo: 0.004, bl: 0 },
  sick: { open: 0.42, low: 0.08, bi: 0.036, bo: -0.018, ms: -0.35, mw: 0.9, mo: 0.008, bl: 0.1, ly: 0.1 }, cold: { open: 0.55, low: 0.16, bi: 0.05, bo: -0.022, kn: 0.012, ms: -0.4, mw: 0.95, mo: 0.02, mt: 0.6, bl: 0.05, wob: 1, pit: 0.4 },
};
const TS = skull(boyRows({ w: 0.97, jaw: 0.95, ch: 0.94 }), boyBump(0.95, 0.24));
const TF = { ex: 0.165, ey: 0.075, ew: 0.088, eh: 0.066, iris: 0.052, up: BLID, lo: BLO, ny: 0.24, nw: 0.026, noseW: 0.7, my: 0.35, mw: 0.086, lips: 0.55, blush: [0.2, 0.22, 0.08], under: 0.72, bag: 0.75, lidShade: 0.6, get pool() { return M.shadowE; }, talkH: 0.06, lashW: 1.7,
  brow: [[0.062, -0.022, 0.01], [0.12, -0.05, 0.0135], [0.19, -0.056, 0.0115], [0.245, -0.038, 0.006], [0.274, -0.012, 0.002]],
  lines: (c, wr) => [1, -1].map((g) => wr([[g * 0.09, 0.15], [g * 0.15, 0.176], [g * 0.225, 0.158]], 0.6, 0.75) + wr([[g * 0.265, 0.215], [g * 0.235, 0.262], [g * 0.225, 0.3]], 0.5, 0.6) + wr([[g * 0.242, 0.232], [g * 0.215, 0.27], [g * 0.208, 0.295]], 0.4, 0.5)).join("") };   // hollow cheeks
const TLOCKS = [
  // round the back and the sides, wet strings down to the jaw, stuck together, none like the next
  [176, 0.33, 0.1, 5], [152, 0.38, 0.09, -7], [-150, 0.36, 0.095, 6], [128, 0.3, 0.085, 7], [-126, 0.37, 0.08, -8], [112, 0.4, 0.07, -7], [-108, 0.31, 0.075, 7], [100, 0.24, 0.05, 6], [-98, 0.39, 0.055, -5, { pt: 0.3 }], [84, 0.36, 0.034, 5, { pt: 0.2, y0: -0.36 }], [-80, 0.27, 0.03, -7, { pt: 0.2, y0: -0.36 }], [73, 0.2, 0.026, 8, { pt: 0.2, y0: -0.36 }],
  // the fringe: spikes stuck together by sweat
  [64, 0.03, 0.062, 7], [-62, 0.06, 0.06, -5], [47, -0.09, 0.06, -7], [-44, -0.055, 0.055, 7], [29, -0.045, 0.052, 6], [-27, -0.12, 0.055, -7], [13, 0.045, 0.043, -6, { pt: 0.25 }], [-8, -0.075, 0.048, 7], [2, -0.14, 0.05, -8]];
export function mateoHead(o0) {
  const o = { ...o0 }, sick = clamp(o.eyes ?? 0); let e = exprOf(MATEO_EXPR, o.expr, "asleep"); if (sick > 0) e = { ...e, open: 0, white: sick, bi: lerp(e.bi, -0.016, sick), bo: lerp(e.bo, 0.0, sick), ms: lerp(e.ms, -0.1, sick), bl: 0 }; const t = o.t ?? 0, sv = e.wob * (o.shiver ?? 1); o.x += sv * 0.0045 * o.k * Math.sin(t * 57); o.roll = (o.roll ?? 0) + sv * 0.35 * Math.sin(t * 49 + 1); o.expr = e; o.fall ??= 0.22;
  const c = begin(o, MATEO_EXPR, TS, 6, "asleep"), { S, V, w } = c, sk = { f: M.tskin, s: M.tskinS, l: M.tskinL }, H = { f: M.hair, s: M.hairS, l: M.sheen };
  const hl = (phi) => { const a = abs(wrap(phi)); return a < 60 ? -0.24 + 0.05 * a / 60 : a < 100 ? lerp(-0.19, 0.04, ss(60, 100, a)) : lerp(0.04, 0.3, ss(100, 150, a)); }, inH = ([, y], phi) => hl(phi) - y;
  // on the pillow the strings lie closer to the head and spread instead of hanging straight
  const lie = o.lying ? 1 : 0, LK = lie ? TLOCKS.map(([phi, y, wd, d, x], i) => (abs(phi) > 70 ? [phi, lerp(y, 0.12, 0.42 + 0.3 * hash(i)), wd * 1.05, d * (2.2 + 2 * hash(i + 9)), x] : [phi, y, wd, d, x])) : TLOCKS;
  const hair = lockHair(c, H, inH, LK), E2 = earsOf(c, { y: 0.115, s: 1.0, off: 36 }, sk);
  // the fringe's shade on the forehead + a few drops of sweat
  const f = hairShade(c, ([, y], phi) => hl(phi) + 0.1 + 0.03 * Math.cos(phi * 0.17) - y, sk, { a: 0.5 }) + faceArt(c, TF, sk) + (o.sweat === false ? "" : [[0.24, -0.02, 0.011], [-0.12, -0.12, 0.009], [0.12, 0.43, 0.009]].map(([x, y, r]) => { if (c.nz(x, y) < 0.3) return ""; const p = V.p(S.on(x, y)); return K.bead(p[0], p[1], r * o.k * 0.8); }).join(""));
  const back = form([path(outline(S, V, { lift: 0.04, mid: [0, -0.1, 0], keep: (i, phi) => i < 8 || abs(phi) > 95, map: nape(V) }))], H.f, w) + hair.back;
  const r = done(c, TF, back, E2.back + skinOf(c, sk, f) + E2.front + hair.front, E2, "mateo"); if (sick > 0) r.at.whites = [1, -1].filter((g) => c.nz(g * TF.ex, TF.ey) > 0.05).map((g) => whiteOf(c, TF, g, ss(0, 1, sick)));      // px paths of the two whites: a scene can leave them out of its dark (28b)
  return r;
}

// ================================================================== THE SLEEPERS: Bruno's stand-in and four brothers, each somebody
const SLEEP = { asleep: { open: 0, arc: -0.1, bi: 0.008, ms: 0.1, mw: 0.9, bl: 0.45 }, snore: { open: 0, arc: -0.1, bi: 0.02, bo: 0.006, mo: 0.062, mr: 0.55, mw: 0.92, ms: -0.1, bl: 0.55 }, calm: { open: 0.95, ms: 0.15, bl: 0.4 } };
const face = (o) => ({ ex: 0.162, ey: 0.075, ew: 0.084, eh: 0.062, iris: 0.05, up: BLID, lo: BLO, ny: 0.235, nw: 0.029, my: 0.348, mw: 0.092, lips: 0.6, blush: [0.21, 0.23, 0.08], under: 0.2, talkH: 0.07, lashW: 1.7, brow: [[0.056, -0.02, 0.013], [0.115, -0.052, 0.0195], [0.19, -0.058, 0.017], [0.248, -0.034, 0.009], [0.28, -0.008, 0.002]], ...o });
const around = (n, y, wd, j = 0.03, o = {}) => Array.from({ length: n }, (_, i) => { const phi = -180 + 360 * (i + 0.5) / n; return [phi, (typeof y === "function" ? y(abs(phi)) : y) + j * Math.sin(i * 2.4), wd, 7 * Math.sin(i * 1.9), o]; });
const BRO = [null,
  { S: skull(boyRows({ w: 1.04, jaw: 1.22, ch: 1.06 }), boyBump(1.15)), F: face({ mw: 0.098, brow: [[0.052, -0.018, 0.016], [0.115, -0.052, 0.024], [0.19, -0.06, 0.021], [0.25, -0.034, 0.011], [0.284, -0.006, 0.002]] }), stache: 1, hl: -0.24, locks: [...around(13, (a) => (a < 70 ? -0.16 : a < 110 ? 0.03 : 0.24), 0.085, 0.03), [22, -0.12, 0.08, 12], [-20, -0.15, 0.08, 10], [2, -0.17, 0.08, 14]] },
  { S: skull(boyRows({ w: 0.95, jaw: 1.0, ch: 0.94 }), boyBump(1.25)), F: face({ ex: 0.155, nw: 0.031, mw: 0.088 }), stache: 0.4, hl: -0.2, curls: true, locks: [] },
  { S: skull(boyRows({ w: 1.08, jaw: 1.24, ch: 1.12 }), boyBump(0.9)), F: face({ ex: 0.17, nw: 0.034, mw: 0.1, blush: [0.225, 0.23, 0.095] }), expr: "snore", hl: -0.27, ears: 1.16, locks: around(16, (a) => (a < 70 ? -0.23 : a < 110 ? -0.03 : 0.2), 0.07, 0.015, { out: 0.03 }) },
  { S: skull(boyRows({ w: 1.0, jaw: 1.08 }), boyBump(1)), F: face({}), hl: -0.22, locks: [...around(15, (a) => (a < 70 ? -0.09 : a < 110 ? 0.12 : 0.32), 0.088, 0.03), [172, 0.36, 0.08, -9], [-166, 0.34, 0.08, 10]] },
  { S: skull(boyRows({ w: 0.99, jaw: 0.92, ch: 1.04 }), boyBump(0.8, 0.228)), F: face({ ex: 0.166, ey: 0.09, eh: 0.066, ny: 0.23, nw: 0.024, mw: 0.08, freckles: 11, blush: [0.215, 0.235, 0.09] }), hl: -0.24, locks: [...around(13, (a) => (a < 70 ? -0.1 : a < 110 ? 0.06 : 0.26), 0.075, 0.05), [30, 0.02, 0.05, 14], [-12, -0.02, 0.055, -12], [160, -0.56, 0.035, 20, { y0: -0.42, out: 0.09 }]] }];
export function brotherHead(n, o0) {
  const B = BRO[n], o = { fall: 0.35, ...o0, expr: o0.expr ?? B.expr ?? "asleep" }, c = begin(o, SLEEP, B.S, 10 + n, "asleep"), { S, V, w, k } = c, sk = { f: M.skin, s: M.skinS, l: M.skinL }, H = { f: M.hair, s: M.hairS, l: M.sheen };
  const hl = (phi) => { const a = abs(wrap(phi)); return a < 58 ? B.hl + 0.03 * a / 58 : a < 100 ? lerp(B.hl + 0.03, 0.02, ss(58, 100, a)) : lerp(0.02, 0.27, ss(100, 150, a)); }, inH = ([, y], phi) => hl(phi) - y, E2 = earsOf(c, { y: 0.11, s: B.ears ?? 1.02, off: B.ears > 1.1 ? 46 : 32 }, sk);
  let hair; if (B.curls) { // tight curls: round tufts all over, one form
    const cap = region(S, V, inH, { lift: 0.05 }).d, ds = [cap], arcs = []; for (let i = 0; i < 46; i++) { const phi = (i * 137.5) % 360 - 180, y0 = -0.4 + 0.7 * ((i * 0.618) % 1), y = Math.min(y0, hl(phi) + 0.01), p3 = S.at(S.vOf(y, phi), phi, 0.055), q = V.P(p3), z = q[2]; if (z < -0.12) continue; const r = (0.066 + 0.02 * hash(i * 3)) * k, a0 = hash(i) * 6; ds.push(path(Array.from({ length: 7 }, (_, j) => { const a = a0 + j / 7 * TAU, R = r * (1 + 0.1 * Math.sin(j * 2 + i)); return [q[0] + Math.cos(a) * R, q[1] + Math.sin(a) * R]; }))); if (z > 0) arcs.push([0, 1, 2, 3, 4].map((j) => { const a = a0 + j * 0.75; return [q[0] + Math.cos(a) * r * (0.75 - 0.09 * j), q[1] + Math.sin(a) * r * (0.75 - 0.09 * j)]; })); }
    const dd = ds.filter(Boolean); hair = { back: "", d: dd.join(""), front: form(dd, H.f, w) + arcs.map((L, i) => taperLine(L, w * (i % 3 ? 0.5 : 0.9), { col: i % 3 ? E.ink : H.l, st: 1 })).join("") }; } else hair = lockHair(c, H, inH, B.locks);
  const st = B.stache ? (B.stache > 0.5 ? [1, -1].map((g) => P0(path(c.F([[0.004 * g, 0.288], [g * 0.05, 0.283], [g * 0.1, 0.306], [g * 0.125, 0.33], [g * 0.085, 0.327], [g * 0.04, 0.316], [g * 0.006, 0.312]])), mix(H.f, sk.s, 0.1))).join("") : blades([...Array(9)].map((_, i) => { const x = (i - 4) * 0.021, a = c.F([[x, 0.29]])[0], b = c.F([[x * 1.12, 0.31]])[0]; return [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, w * 0.45]; }), mix(H.f, sk.s, 0.35))) : "";
  const f = hairShade(c, inH, sk, { dy: 0.045, a: 0.45 }) + faceArt(c, B.F, sk) + (c.zf > -0.1 ? st : ""), back = form([path(outline(S, V, { lift: 0.035, mid: [0, -0.1, 0], keep: (i, phi) => i < 8 || abs(phi) > 95, map: nape(V) }))], H.f, w) + hair.back;
  return done(c, B.F, back, E2.back + skinOf(c, sk, f) + E2.front + hair.front, E2, `br${n}`);
}
export const blinkAt = blinkNow;
void poly; void tubePts;

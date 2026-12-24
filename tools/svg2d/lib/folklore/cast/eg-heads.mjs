// White foam, red foam: THE HEADS OF THE PEOPLE. See the usage header (filled in below).
import * as K from "./eg-headkit.mjs";
import * as EG from "../../legend-eg-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix, path, sample, tubePts, taperLine, lineW, f1, poly, skull, stand, outline, nape, eye, brow, mouth, ear, stream, bead, lock, blades, along, form, P0, rimArt, rimHeap, blinkNow, exprOf, ss, region, onSkin, strokesOn, DOWN } = K;
const D = Math.PI / 180, TAU = Math.PI * 2, gs = (x, a) => Math.exp(-(x * x) / (a * a)), g1 = (y, c, a, b = a) => gs(y - c, y < c ? a : b), wrap = (f) => ((f + 540) % 360) - 180;
export const B0 = { ...K.B0, crow: 0, fur: 0 };

// ---------------------------------------------------------------- what all heads share
function begin(o, table, S, seed) {
  const V = stand(o), k = o.k, t = o.t ?? 0, e = exprOf(table, o.expr, B0), zf = V.rot([0, 0, 1])[2], yw = Math.atan2(V.rot([0, 0, 1])[0], zf) / D;
  const bk = e.open < 0.02 ? 0 : o.blink ?? blinkNow(t, o.seed ?? seed), look = o.look ?? [0, 0], F = DOWN(S, V);
  const inv = o.R ? (v) => [0, 1, 2].map((j) => o.R[0][j] * v[0] + o.R[1][j] * v[1] + o.R[2][j] * v[2]) : (v) => { const a = (o.yaw ?? 0) * D; return [v[0] * Math.cos(a) - v[2] * Math.sin(a), v[1], v[0] * Math.sin(a) + v[2] * Math.cos(a)]; };
  const lag = o.past ? (() => { const q = o.past(Math.max(0, t - 0.1)); return [clamp((q.x - o.x) / k, -0.2, 0.2), clamp((q.y - o.y) / k * 0.6, -0.15, 0.1)]; })() : [0, 0], wi = o.wind ?? [0, 0], sx = wi[0] + lag[0] + 0.006 * Math.sin(t * 1.7 + seed), sway = inv([sx, wi[1] * 0.5 + lag[1], 0]);
  const nz = (x, y) => { const p = S.on(x, y), a = Math.atan2(p[0], p[2]); return V.rot([Math.sin(a), 0, Math.cos(a)])[2]; };
  return { o, S, V, k, w: lineW(k), t, e, zf, yw, bk, look: [clamp(look[0] + e.lx, -1, 1), clamp(look[1] + e.ly, -1, 1)], F, sway, sx, light: o.light ?? 1, talk: clamp(o.talk ?? 0), wet: clamp(o.wet ?? 0), tears: o.tears ?? 0, nz, seed: o.seed ?? seed, ns: Math.abs(yw) > 8 ? Math.sign(yw) : -(o.light ?? 1) };
}
// the front of the face: blush, eyes, brows, nose, lips, mouth, freckles, wrinkles, tears. s = the numbers of this face
function faceArt(c, s, sk) {
  const { S, V, k, w, e, zf, yw, F, light, talk, t, ns } = c; if (zf < -0.4) return ""; let f = ""; const line = mix(sk.s, E.ink, 0.42), lx = c.light;
  // hollow beside the nose and under the brow
  for (const g of [1, -1]) if (c.nz(g * s.ex, s.ey) > 0.15) f += P0(path(F([[g * (s.ex - s.ew * 1.05), s.ey - 0.03], [g * s.ex, s.ey - s.eh * 1.5], [g * (s.ex + s.ew * 1.05), s.ey - 0.03], [g * s.ex, s.ey - s.eh * 0.5]])), sk.s, ` opacity="${s.lidShade ?? 0.22}"`);
  for (const g of [-1, 1]) { const [bx, by, br] = s.blush; if (c.nz(g * bx, by) < 0.12) continue; const id = EG.uid("g"); f += `<radialGradient id="${id}"><stop offset=".3" stop-color="${M.blush}" stop-opacity="${f1(clamp(e.bl) * 6.5) / 10}"/><stop offset="1" stop-color="${M.blush}" stop-opacity="0"/></radialGradient>` + P0(path(F(Array.from({ length: 12 }, (_, i) => [g * bx + Math.cos(i / 12 * TAU) * br, by + Math.sin(i / 12 * TAU) * br * 0.62]))), `url(#${id})`); }
  if (s.freckles) { let d = ""; for (let i = 0; i < s.freckles; i++) { const x = (hash(i * 5 + 3) * 2 - 1) * 0.23, y = s.ny - 0.075 + 0.085 * hash(i * 7 + 1) - 0.02 * Math.cos(x * 9), r = (0.0055 + 0.004 * hash(i * 3)) * k; if (c.nz(x, y) < 0.2) continue; const [p] = F([[x, y]]); d += `M${f1(p[0] - r)} ${f1(p[1])}a${f1(r)} ${f1(r * 0.85)} 0 1 1 ${f1(2 * r)} 0a${f1(r)} ${f1(r * 0.85)} 0 1 1 ${f1(-2 * r)} 0Z`; } f += P0(d, mix(sk.s, M.hairS, 0.3), ' opacity=".55"'); }
  f += P0(path(F([[-0.018 * lx, s.ey], [0.022 * lx, s.ey], [0.03 * lx, s.ny - 0.055], [0.022 * lx, s.ny - 0.02], [-0.004 * lx, s.ny - 0.035]])), sk.l, ' opacity=".42"');
  const wr = (L, wd, op = 1) => { const P = sample(L, 3).filter(([x, y]) => c.nz(x, y) > 0.1); return P.length > 2 && wd > 0.05 ? taperLine(P.map(([x, y]) => V.p(S.on(x, y))), w * wd, { a: 0.4, b: 0.55, st: 1, col: line, op }) : ""; };
  f += s.under?.(c, wr, sk) ?? "";
  // eyes
  const eo = { w: s.ew, h: s.eh, x: s.ex, y: s.ey, e, blink: c.bk, look: c.look, iris: s.iris, col: s.col ?? E.iris, colL: s.colL ?? mix(E.iris, "#cfe6da", 0.5), light: lx, up: s.up, lo: s.lo, wet: Math.max(e.wet, c.tears), line: mix(sk.s, E.ink, 0.3), lashW: s.lashW ?? 1.5, flick: s.flick ?? 0.03, white: mix(E.white, sk.f, 0.08), dy: s.idy };
  f += eye(S, V, { ...eo, side: 1 }).svg + eye(S, V, { ...eo, side: -1 }).svg;
  if (s.lashes && e.open > 0.3) for (const g of [1, -1]) if (c.nz(g * (s.ex + s.ew), s.ey) > 0.05) f += blades([[1.0, 0.1, 1.34, -0.3], [0.86, -0.34, 1.12, -0.82]].map(([a, b, x, y]) => { const T = (u, v) => V.p(S.on(g * (s.ex + u * s.ew), s.ey + v * s.eh * Math.min(1.1, e.open * (1 - c.bk)) + (e.slant ?? 0) * u * s.eh, 0.004)), A = T(a, b), B = T(x, y); return [A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.008 * k], B, w * 0.55]; }), E.ink);
  // nose
  const wn = s.nw ?? 0.034, y = s.ny; f += P0(path(F([[-wn * 1.2, y + 0.022], [0, y + 0.034], [wn * 1.2, y + 0.022], [wn * 0.6, y + 0.052], [-wn * 0.6, y + 0.052]])), sk.s, ' opacity=".45"') + taperLine(F([[wn * 0.8 * ns, y], [wn * 1.05 * ns, y + 0.017], [wn * 0.45 * ns, y + 0.028], [-wn * 0.5 * ns, y + 0.025]]), w * 0.85, { a: 0.4, b: 0.5 });
  if (s.wings) f += [1, -1].map((g) => taperLine(F([[g * wn * 1.35, y - 0.024], [g * wn * 1.72, y + 0.004], [g * wn * 1.2, y + 0.022]]), w * 0.7, { a: 0.5, b: 0.4 })).join("");
  if (Math.abs(yw) > 12 && Math.abs(yw) < 78) f += taperLine(F([[wn * 0.5 * ns, s.ey + 0.02], [wn * 0.62 * ns, lerp(s.ey, y, 0.5)], [wn * 0.85 * ns, y - 0.03], [wn * 1.0 * ns, y - 0.006]]), w * 0.62 * ss(12, 34, Math.abs(yw)), { a: 0.75, b: 0.2, col: mix(E.ink, sk.s, 0.25) });
  if (e.pit > 0.05) f += [1, -1].map((g) => wr([[g * 0.02, s.ey - 0.09], [g * 0.026, s.ey - 0.065], [g * 0.019, s.ey - 0.04]], 0.75 * e.pit)).join("");
  // lips under the mouth line, then the mouth
  const mo = Math.max(0, e.mo + talk * (s.talkH ?? 0.07)), W = s.mw * e.mw * (1 - 0.14 * talk) * lerp(1, 0.78, e.mr * clamp(mo * 12)), ms = e.ms * 0.022, my = s.my;
  if (s.lips && zf > 0) { const q = [[-1, 0], [-0.5, 0.022], [0, 0.034], [0.5, 0.022], [1, 0]], base = (x) => my - ms * Math.abs(x) ** 1.6 * 1.1; f += P0(path(F([...q.map(([x, h]) => [x * W * 0.82, base(x * 0.82) + mo * 0.66 * (1 - x * x) ** 0.7 + h * s.lips]), ...q.slice().reverse().map(([x]) => [x * W * 0.82, base(x * 0.82) + mo * 0.5 * (1 - x * x) ** 0.7])])), M.lip, ' opacity=".62"') + P0(path(F([[-W * 0.86, base(0.86)], [-W * 0.3, my - mo * 0.34 - 0.021 * s.lips], [0, my - mo * 0.34 - 0.014 * s.lips], [W * 0.3, my - mo * 0.34 - 0.021 * s.lips], [W * 0.86, base(0.86)], [0, my - mo * 0.3 + 0.004]])), M.lip, ' opacity=".8"'); }
  f += mouth(S, V, { y: my, w: s.mw, e, talk, t, line, talkH: s.talkH ?? 0.07, lip: !s.lips, teeth: "#f2e8d2" }).svg;
  if (s.gap && mo > 0.03 && e.mt < 0.3) f += P0(poly(F([[-0.007, my - mo * 0.3], [0.013, my - mo * 0.3], [0.011, my - mo * 0.02], [-0.005, my - mo * 0.02]], 0.005)), "#3b2620");
  f += s.over?.(c, wr, sk) ?? "";
  for (const g of [1, -1]) f += brow(S, V, { side: g, e, pts: s.brow, col: s.browC ?? M.hairS, ink: s.browInk, over: s.browOver?.(c, g) });
  const tr = Math.max(e.tear, c.tears); if (tr > 0.02) f += stream(S, V, { side: 1, x: s.ex, y: s.ey, a: tr, t, seed: 0.3 }) + stream(S, V, { side: -1, x: s.ex, y: s.ey, a: tr * 0.85, t, seed: 0.75 });
  if (c.wet > 0.05) f += K.drops(S, V, { n: 8, t, seed: c.seed, a: c.wet });
  return f;
}
const skinOf = (c, sk, inside, o = {}) => { const { S, V, light } = c, d = path(outline(S, V, { mid: [0, 0.02, 0], map: nape(V), n: 60 })); return K.skinForm(d, V, sk, inside + rimArt(d, V, c.o.rim), { light, sh: o.sh ?? 0.055 }); };
const earsOf = (c, s, sk) => { const L = [1, -1].map((g) => ({ ...ear(c.S, c.V, { side: g, y: s.y, phi: s.phi ?? 92, off: s.off ?? 32, s: s.s ?? 1, skin: sk.f, skinS: sk.s }), side: g })); return { L, back: L.filter((q) => q.z < -0.02).map((q) => q.svg).join(""), front: L.filter((q) => q.z >= -0.02).map((q) => q.svg).join("") }; };
// a patch of the surface with its ink, shade side and own border line
function piece(c, inside, col, o = {}) {
  const { S, V, w, light } = c, X = o.S ?? S, r = region(X, V, inside, o); if (!r.d) return { svg: "", d: "" };
  const sh = o.shade === false ? "" : region(X, V, inside, { ...o, light: [0.62 * light, -0.55, 0.56], dark: o.dark ?? 0.12, tol: 0.006 }).d;
  return { d: r.d, edges: r.edges, svg: form([r.d], col.f, w * (o.lw ?? 1)) + (sh ? P0(sh, col.s ?? col.d, ` opacity="${o.shadeA ?? 0.6}"`) : "") + (o.art ?? "") + rimArt(r.d, V, c.o.rim) };
}
const done = (c, s, back, front, ears, own) => { const { S, V, o, k } = c, at = { crown: V.p([0, -0.5, 0]), chin: V.p(S.on(0, 0.485)), mouth: V.p(S.on(0, s.my)), nose: V.p(S.on(0, s.ny)), eyeL: V.p(S.on(s.ex, s.ey)), eyeR: V.p(S.on(-s.ex, s.ey)), cheekL: V.p(S.on(0.23, 0.22)), cheekR: V.p(S.on(-0.23, 0.22)), brow: V.p(S.on(0, -0.12)), earL: ears.L[0].at, earR: ears.L[1].at, neckTop: V.p([0, 0.34, -0.06]) }; if (o.log !== false) logHead({ owner: o.owner ?? own, head: [o.x, o.y], headH: k, headW: 0.8 * k, rot: o.roll ?? 0, jaw: V.p([0, 0.3, 0]), neckTop: at.neckTop, neckBase: at.neckTop, k: 1, hidden: true }); return { back, front, at }; };

// ================================================================== EGLE
const EROWS = [[-0.5, -0.5, 0, 0, 0], [-0.485, -0.485, 0.13, 0.13, 0.17], [-0.43, -0.43, 0.235, 0.245, 0.31], [-0.33, -0.33, 0.302, 0.33, 0.4], [-0.2, -0.2, 0.333, 0.368, 0.43], [-0.06, -0.07, 0.337, 0.374, 0.42], [0.05, 0.03, 0.336, 0.362, 0.385], [0.15, 0.11, 0.33, 0.362, 0.33], [0.24, 0.17, 0.311, 0.36, 0.27], [0.32, 0.21, 0.287, 0.35, 0.22], [0.395, 0.245, 0.247, 0.338, 0.17], [0.45, 0.27, 0.19, 0.315, 0.13], [0.485, 0.29, 0.122, 0.268, 0.1], [0.5, 0.31, 0, 0.12, 0.05]];
const EBUMP = (x, y) => gs(x, 0.05) * 0.078 * g1(y, 0.182, 0.105, 0.03) + gs(x, 0.085) * (0.02 * g1(y, 0.288, 0.022) + 0.02 * g1(y, 0.332, 0.022)) + gs(x, 0.09) * 0.022 * g1(y, 0.46, 0.04) - (gs(x - 0.155, 0.07) + gs(x + 0.155, 0.07)) * 0.018 * g1(y, 0.02, 0.05) - gs(x, 0.12) * 0.012 * g1(y, 0.02, 0.05);
const ES = skull(EROWS, EBUMP), LID = [[-1, 0.22], [-0.72, -0.42], [-0.22, -0.9], [0.34, -0.92], [0.8, -0.46], [1, 0.02]], LIDLO = [[-1, 0.22], [-0.6, 0.64], [-0.1, 0.84], [0.42, 0.74], [0.82, 0.42], [1, 0.02]];
const EF = { ex: 0.152, ey: 0.034, ew: 0.084, eh: 0.07, iris: 0.052, up: LID, lo: LIDLO, ny: 0.182, nw: 0.03, my: 0.306, mw: 0.094, lips: 1.1, blush: [0.2, 0.19, 0.092], freckles: 13, lashes: true, brow: [[0.052, -0.066, 0.011], [0.11, -0.1, 0.0185], [0.18, -0.112, 0.016], [0.235, -0.088, 0.008], [0.268, -0.058, 0.002]], talkH: 0.075, over: (c, wr) => [1, -1].map((g) => wr([[g * 0.085, 0.205], [g * (0.118 + 0.01 * c.e.ms), 0.245], [g * (0.124 + 0.012 * c.e.ms), 0.292]], 0.55 * clamp(c.e.ms * 1.2 - 0.1), 0.8) + wr([[g * 0.232, 0.055], [g * 0.262, 0.068], [g * 0.28, 0.09]], 0.5 * c.e.crow) + wr([[g * 0.24, 0.032], [g * 0.272, 0.032]].concat([[g * 0.29, 0.038]]), 0.5 * c.e.crow)).join("") };
export const EGLE_EXPR = {
  calm: { ms: 0.45, bl: 0.6, open: 0.94 }, smile: { ms: 1.15, mw: 1.14, open: 0.84, low: 0.12, bl: 0.85, crow: 0.6, bi: 0.008, bo: 0.008 },
  laughs: { open: 0.5, low: 0.34, arc: 0.12, bi: 0.018, bo: 0.024, mo: 0.1, mw: 1.4, ms: 1.5, bl: 1, crow: 1 }, loves: { open: 0, arc: 0.25, bi: 0.03, bo: -0.004, ms: 0.85, mw: 1.02, bl: 0.95 },
  longing: { open: 0.9, low: 0.06, bi: 0.04, bo: -0.012, mo: 0.008, mw: 0.86, ms: -0.12, wet: 0.7, bl: 0.4, ly: -0.35 }, calls: { open: 0.8, low: 0.1, bi: 0.026, bo: 0.002, mo: 0.014, mw: 0.94, ms: 0.4, bl: 0.6, wet: 0.2 },
  waits: { open: 1.02, bi: 0.03, bo: 0.006, ms: 0.02, mw: 0.84, mo: 0.006, wet: 0.25, bl: 0.4 }, relief: { open: 0.62, low: 0.24, bi: 0.048, bo: -0.008, mo: 0.05, mw: 1.16, ms: 1, wet: 1, tear: 0.35, bl: 0.95, crow: 0.6 },
  sleepy: { open: 0.4, low: 0.08, bi: 0.02, bo: -0.004, ms: 0.45, mw: 0.92, bl: 0.6 }, puzzled: { open: 0.94, bi: -0.004, bo: 0.022, kn: 0.012, skew: 0.8, ms: -0.1, mw: 0.86, bl: 0.4, pit: 0.45 },
  heKnows: { open: 1.26, iris: 0.86, bi: 0.05, bo: 0.004, mo: 0.026, mw: 0.78, mr: 0.4, ms: -0.35, bl: 0.12, pit: 0.2 }, runs: { open: 1.1, bi: 0.05, bo: -0.02, kn: 0.01, mo: 0.055, mw: 0.96, ms: -0.6, wet: 0.6, bl: 0.85, pit: 0.5 },
  callsBroken: { open: 0.84, low: 0.16, bi: 0.07, bo: -0.034, kn: 0.008, mo: 0.034, mw: 0.96, ms: -0.85, wet: 1, tear: 0.75, bl: 0.75, pit: 0.6, wob: 1 }, hope: { open: 1.08, bi: 0.056, bo: 0.002, mo: 0.026, mw: 1.02, ms: 0.75, wet: 1, tear: 0.55, bl: 0.8 },
  listens: { open: 1.12, bi: 0.05, bo: -0.006, mo: 0.012, mw: 0.74, ms: -0.3, wet: 0.9, tear: 0.5, bl: 0.25, ly: -0.45 }, seesHand: { open: 1.1, low: 0.06, iris: 0.9, bi: 0.078, bo: -0.034, kn: 0.006, mo: 0.03, mw: 0.74, ms: -0.62, mr: 0.3, wet: 1, tear: 1, bl: 0.35, ly: 0.7, pit: 0.75 },
  sleeps: { open: 0, ms: 0.25, bi: 0.012, bl: 0.6 }, sees: { open: 1.2, iris: 0.92, bi: 0.05, bo: 0.01, mo: 0.03, mw: 0.78, mr: 0.4, bl: 0.4 },
  afraid: { open: 1.22, iris: 0.88, bi: 0.062, bo: -0.014, mo: 0.03, mw: 0.8, ms: -0.4, bl: 0.2 }, cry: { open: 0.5, low: 0.3, bi: 0.078, bo: -0.036, kn: 0.01, mo: 0.06, mw: 1.05, ms: -1, wet: 1, tear: 1, bl: 0.85 },
};
export function egleHead(o) {
  const c = begin(o, EGLE_EXPR, ES, 1), { S, V, k, w, zf, light } = c, sk = { f: M.skin, s: M.skinS, l: M.skinL }, H = { f: M.hair, s: M.hairS, l: M.hairL }, cl = clamp(o.cloth ?? 0), bare = !!o.bare;
  // her hair: parted a little left of the middle, combed softly over the top of the ears to the nape
  const hl = (phi) => { const a = Math.abs(wrap(phi - 8 * (1 - Math.abs(phi) / 180))); return a < 14 ? lerp(-0.335, -0.3, a / 14) : a < 64 ? lerp(-0.3, -0.075, ss(14, 64, a) * 0.35 + 0.65 * (a - 14) / 50) : a < 104 ? lerp(-0.075, 0.075, ss(64, 104, a)) : lerp(0.075, 0.26, ss(104, 160, a)); };
  const hair = piece(c, ([, y], phi) => hl(phi) - y, H, { lift: 0.03, dark: 0.05, shadeA: 0.5 });
  const comb = [], shine = []; for (const g of [1, -1]) for (let i = 0; i < 9; i++) { const u = i / 8, p0 = 8 + g * (3 + u * 3), y0 = lerp(-0.32, -0.478, u); comb.push([[p0, y0], [g * lerp(34, 50, u) + 4, lerp(-0.235, -0.41, u)], [g * lerp(66, 84, u), lerp(-0.1, -0.28, u)], [g * lerp(96, 112, u), lerp(0.02, -0.1, u)], [g * lerp(124, 140, u), lerp(0.12, 0.04, u)], [g * lerp(150, 164, u), lerp(0.2, 0.16, u)]]); if (i % 2) shine.push([[g * lerp(24, 40, u), lerp(-0.27, -0.43, u)], [g * lerp(40, 58, u), lerp(-0.2, -0.38, u)], [g * lerp(60, 76, u), lerp(-0.12, -0.3, u)]]); }
  const hArt = strokesOn(S, V, comb.filter((_, i) => i % 9), w * 0.62, { lift: 0.031, col: mix(H.s, E.ink, 0.25) }) + strokesOn(S, V, shine, w * 1.5, { lift: 0.032, col: H.l, op: 0.85 }) + strokesOn(S, V, [[[8, -0.335], [9, -0.4], [12, -0.46], [20, -0.492]]], w * 0.8, { lift: 0.031, col: mix(H.s, E.ink, 0.5) });
  const wisps = [[-58, 0.16, 0.015, -9], [66, 0.21, 0.016, 10], [82, 0.27, 0.013, -8], [-80, 0.25, 0.014, 9]].map(([phi, y, wd, d]) => lock(S, V, { phi, y0: -0.2, y, w: wd, d, thick: 0.009, out: 0.022, loose: 0.9, cut: 0.02, pt: 0.2, flick: 0.9 }, { sway: c.sway, wide: 0.1 })).filter((q) => q.zTip > -0.12);
  // the white linen cloth: behind a slanting line over the crown; tied (cloth 1) it comes forward, down the cheeks and under the chin
  const zc = (y) => lerp(lerp(0.09, -0.1, clamp((y + 0.5) / 0.6)), lerp(0.2, 0.2, clamp((y + 0.5) / 0.9)), cl), low = (phi) => { const a = Math.abs(phi); return a > 118 ? lerp(0.2, 0.34, ss(118, 160, a)) : lerp(lerp(-0.02, 0.2, ss(80, 118, a)), 0.52, cl); };
  const C = { f: M.linen, s: M.linenD, l: M.linenL }, inC = ([, y, z], phi) => Math.min(zc(y) - z, (low(phi) - y) * 0.8); let cloth = "", knot = "", tails = "";
  if (!bare) {
    const L = 0.056, q = piece(c, inC, C, { lift: L, dark: 0.16 }), foldsC = []; for (const g of [1, -1]) for (let i = 0; i < 5; i++) foldsC.push([[g * lerp(96, 172, i / 4), lerp(-0.2, -0.44, i / 4)], [g * lerp(112, 172, i / 4), lerp(-0.02, -0.12, i / 4)], [g * lerp(140, 174, i / 4), lerp(0.14, 0.16, i / 4)]]);
    const ed = (off, wd, col, dash) => (q.edges ?? []).map((r) => { const P = r.filter((p) => p[1] < 1e9).map((p) => V.p([p[3][0] * 1, p[3][1] + off * 0.25, p[3][2] - off])); return P.length > 3 ? `<path d="${path(P, false)}" fill="none" stroke="${col}" stroke-width="${f1(wd)}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>` : ""; }).join("");
    cloth = q.svg + strokesOn(S, V, foldsC, w * 0.7, { lift: L + 0.001, col: mix(C.s, E.ink, 0.25) }) + ed(0.03, w * 0.8, M.skirt) + ed(0.052, w * 1.5, M.sashD, `${f1(0.02 * k)} ${f1(0.022 * k)}`);
    const T = (p3) => V.p(p3), kz = V.rot([0, 0, -1])[2];
    const tail = (P, wd) => { const L2 = P.map(T); return form([path(tubePts(sample(L2, 3), (u) => k * wd * (0.45 + 0.75 * u), { tip: false }).map((p, i, A) => (i === A.length / 2 || i === A.length / 2 - 1 ? [...p, 1] : p)))], C.f, w) + taperLine(L2, w * 0.6, { col: C.s, a: 0.3, b: 0.4 }); }, sw = c.sway;
    if (cl < 0.5) { const u = 1 - cl * 2; tails = tail([[0.02, 0.24, -0.33], [0.05, 0.4, -0.4], [0.1 + sw[0], 0.4 + 0.22 * u, -0.38 + sw[2]]], 0.055) + tail([[-0.02, 0.24, -0.33], [-0.06, 0.42, -0.42], [-0.09 + sw[0], 0.42 + 0.3 * u, -0.41 + sw[2]]], 0.05); knot = tails + form([path([[-0.06, 0.2], [0, 0.17], [0.06, 0.2], [0.06, 0.27], [0, 0.29], [-0.06, 0.27]].map(([x, y]) => T([x, y, -0.37])))], C.f, w); tails = kz > 0 ? knot : ""; knot = kz > 0 ? "" : knot; }
  }
  const E2 = earsOf(c, { y: 0.075, s: 0.92, off: 24 }, sk), f = faceArt(c, EF, sk), wd = wisps.map((q) => q.d);
  const back = knot + form([path(outline(S, V, { lift: 0.03, mid: [0, -0.1, 0], keep: (i, phi) => i < 8 || Math.abs(phi) > 95, map: nape(V) }))], H.f, w), front = E2.back + skinOf(c, sk, f) + E2.front + (wd.length ? form(wd, H.f, w * 0.6) : "") + hair.svg + hArt + cloth + tails;
  void light; void zf; return done(c, EF, back, front, E2, "egle");
}

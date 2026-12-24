// Count the brothers (Lobizón): THE HEADS OF THE MEN'S SIDE (designer B1): Nico (8), Bruno (20), Papa and the brothers of beds 2-5 (far, hats). All angles, all sizes.
// ============================== USAGE ==============================
// In a scene with bodies you do NOT call this file: who() in cast/lb-boys.mjs draws the head with the body. For a close face without a body:
//   import { nicoHead, brunoHead } from "./folklore/cast/lb-boys-heads.mjs";       LB.resetIds() + LB.mood() first
//   const h = nicoHead({ x, y (head centre), k (px crown to chin), yaw (+ = faces screen right, 0 front, 85 profile, 180 behind), pitch (+ = looks down), roll (+ clockwise), expr, look: [lx, ly] -1..1 (screen), talk 0..1, blink 0..1 (left out = by itself, uneven), t, seed, past, wind: [x, y], rim: { side: -1 | 1, col, a } })
//     -> { back, front, at: { crown, chin, mouth, nose, eyeL, eyeR, ear, earL, earR, neckTop } }     back goes behind neck and body, front over them. Points are screen px (L / R = HIS left / right)
//   expr = a name | { from, to, u } (every value moves, nothing pops; u is eased inside) | { name: "calm", ly: 0.4, ... } (a name with own numbers, the numbers: BB below)
//   nicoHead   calm guilty alone ask stare mean sleep snore sleepy understand laughOut freeze scream listen wide wait waitGone(= wait at its end: { from: "wait", to: "waitGone", u }) smile effort        + straw 0..1 (straw in the hair)   tired 0..1 (red-rimmed eyes)   lash [x, y] (hair thrown by a snort, 0..1)
//   brunoHead  calm unwilling puzzled sure warm fear relief laughTears freeze dread shout empty effort smile sleep       + tired 0..1.   The beret is always on.
//   manHead    { i: 0 Papa | 1..4 = br2..br5, far: true (light) }   hat, hair, Papa a grey moustache; expr calm | count | tired
// The LAUGH: { from: "understand", to: "laughOut", u } over 0.25 s, then pitch -14 (head back) and laughBeat(t) added to talk.
// ===================================================================
import * as LB from "../../legend-lb-look.mjs";
import * as EG from "../../legend-eg-look.mjs";
import * as K from "./eg-headkit.mjs";
import { logHead } from "../../limbs.mjs";
const { M, hash, clamp, lerp, mix } = LB;
const { path, sample, tubePts, taperLine, f1, poly, skull, stand, outline, nape, eye, brow, mouth, ear, lock, blades, along, form, P0, rimArt, exprOf, ss, region, strokesOn, DOWN, stream } = K;
const D = Math.PI / 180, TAU = Math.PI * 2, gs = (x, a) => Math.exp(-(x * x) / (a * a)), g1 = (y, c, a, b = a) => gs(y - c, y < c ? a : b);
export const lineW = (k) => (k < 400 ? Math.max(3.2, 0.021 * k) : 8.4 + (k - 400) * 0.006);
// the head kit draws with its own ink and counts its own ids: for one head it gets this film's ink, eye white and ids
const SWAP = { ink: LB.E.ink, white: LB.E.eyeW, iris: LB.E.iris, tear: LB.E.tear };
function inFilm(fn) { const E = EG.E, old = {}; for (const q in SWAP) { old[q] = E[q]; E[q] = SWAP[q]; } EG.resetIds(); try { const h = fn(), u = LB.uid("h") + "_", f = (s) => s.replace(/(id="|#)eg/g, `$1${u}`); return { ...h, back: f(h.back), front: f(h.front) }; } finally { Object.assign(E, old); } }
export const BB = { ...K.B0, puff: 0, crow: 0, fur: 0, red: 0 };
export const laughBeat = (t) => 0.35 + 0.35 * Math.sin(t * 23) * (0.75 + 0.25 * Math.sin(t * 5.1));

export const NICO_EXPR = {
  calm: { ms: -0.02, mw: 0.86, open: 0.98, bi: -0.002, bl: 0.5 }, smile: { ms: 0.85, mw: 1.1, open: 0.95, low: 0.1, bi: 0.01, bl: 0.7 },
  guilty: { open: 0.92, bi: 0.058, bo: -0.022, ms: -0.72, mw: 0.74, bl: 0.4, wet: 0.75, pit: 0.4 }, alone: { open: 0.86, low: 0.02, bi: 0.034, bo: -0.014, ms: -0.42, mw: 0.74, ly: 0.2, bl: 0.35, wet: 0.25 },
  ask: { open: 1.1, bi: 0.044, bo: 0.012, ms: -0.12, mw: 0.72, mo: 0.012, bl: 0.45 }, stare: { open: 1.16, iris: 0.94, bi: 0.036, bo: 0.004, ms: -0.35, mw: 0.72, mo: 0.02, bl: 0.35 },
  mean: { open: 0.94, low: 0.05, bi: -0.022, bo: 0.004, kn: 0.012, ms: -0.3, mw: 0.8, bl: 0.4 }, sleep: { open: 0, ms: 0.12, mw: 0.74, bi: 0.008, bl: 0.6 }, snore: { open: 0, bi: 0.018, mo: 0.075, mw: 0.92, mr: 0.6, ms: 0.1, bl: 0.75 },
  sleepy: { open: 0.46, low: 0.05, bi: 0.03, bo: 0.004, ms: -0.12, mw: 0.78, mo: 0.012, bl: 0.6 }, understand: { open: 1.1, bi: 0.04, bo: 0.02, ms: 0.5, mw: 0.92, mo: 0.026, bl: 0.6 },
  laughOut: { open: 0.04, arc: 1, bi: 0.052, bo: 0.026, mo: 0.15, mw: 1.62, ms: 1.5, bl: 1.15 }, freeze: { open: 1.2, iris: 0.9, bi: 0.048, bo: 0.006, mo: 0.05, mw: 1.12, ms: 0.55, bl: 0.6 },
  scream: { open: 0.62, low: 0.22, bi: 0.05, bo: -0.034, kn: 0.01, mo: 0.175, mw: 1.22, mr: 0.5, ms: -0.5, bl: 0.95, wet: 1, tear: 0.7 }, listen: { open: 0.92, low: 0.04, bi: 0.016, bo: 0.012, ms: -0.15, mw: 0.68, bl: 0.35, wet: 0.4 },
  wide: { open: 1.26, iris: 0.82, bi: 0.058, bo: 0.008, ms: -0.3, mw: 0.66, mo: 0.02, bl: 0.12, wet: 0.7 }, wait: { open: 1.08, bi: 0.048, bo: 0.004, ms: 0.22, mw: 0.76, mo: 0.02, bl: 0.45, wet: 0.7 }, waitGone: { open: 0.9, low: 0.03, bi: 0.066, bo: -0.026, ms: -0.62, mw: 0.7, mo: 0.008, bl: 0.35, wet: 1 },
  effort: { open: 0.55, low: 0.25, bi: -0.016, bo: 0.0, kn: 0.014, ms: -0.6, mw: 0.95, mt: 0.6, mo: 0.03, bl: 0.8 },
};
export const BRUNO_EXPR = {
  calm: { ms: 0.12, open: 0.9 }, smile: { ms: 1.0, mw: 1.15, low: 0.16, open: 0.85, bi: 0.012, crow: 0.6, bl: 0.6 }, unwilling: { open: 0.86, bi: 0.046, bo: -0.016, kn: 0.008, ms: -0.5, mw: 0.84, fur: 0.5, bl: 0.25 }, puzzled: { open: 0.88, low: 0.08, bi: -0.004, bo: 0.014, kn: 0.014, ms: -0.32, mw: 0.84, skew: 1.2, fur: 0.9, bl: 0.25 },
  sure: { open: 0.86, low: 0.06, bi: -0.012, bo: 0.004, kn: 0.004, ms: 0.35, mw: 0.95, bl: 0.35 }, warm: { open: 0.78, low: 0.2, bi: 0.022, bo: 0.006, ms: 0.9, mw: 1.1, skew: 0.8, crow: 0.8, bl: 0.6 }, fear: { open: 1.26, iris: 0.8, bi: 0.054, bo: -0.004, mo: 0.05, mw: 0.95, ms: -0.6, fur: 0.8, bl: 0 },
  relief: { open: 0.3, low: 0.1, bi: 0.04, bo: -0.01, mo: 0.03, mw: 1.05, ms: 0.6, crow: 0.4, bl: 0.4 }, laughTears: { open: 0.04, arc: 1, bi: 0.036, bo: 0.014, mo: 0.13, mw: 1.42, ms: 1.45, crow: 1, bl: 0.95, wet: 1, tear: 0.55 }, freeze: { open: 1.16, iris: 0.86, bi: 0.036, bo: 0.004, mo: 0.04, mw: 1.12, ms: 0.5, crow: 0.2, fur: 0.4, bl: 0.35 },
  dread: { open: 1.14, iris: 0.84, bi: 0.04, bo: -0.012, kn: 0.008, mo: 0.012, mw: 0.82, ms: -0.6, fur: 1, bl: 0 }, shout: { open: 0.96, bi: -0.014, bo: -0.012, kn: 0.012, mo: 0.155, mw: 1.12, mr: 0.35, ms: -0.4, fur: 1, bl: 0.6 }, empty: { open: 0.74, low: 0.0, bi: 0.022, bo: -0.014, ms: -0.4, mw: 0.84, bl: 0.05, red: 1 },
  effort: { open: 0.4, low: 0.28, bi: -0.022, bo: 0, kn: 0.014, mt: 0.7, mo: 0.032, mw: 1.05, ms: -0.5, fur: 1, bl: 0.7 }, sleep: { open: 0, ms: 0.2, mw: 0.9, bl: 0.35 },
};
const nx = (T) => (e) => (e && typeof e === "object" && "from" in e ? { mix: [e.from, e.to, clamp(e.u ?? 0)] } : e ?? "calm");
export const blinkNow = (t, seed = 1) => K.blinkNow(t, seed);

// ---------------------------------------------------------------- what all heads share
function begin(o, table, S, seed) {
  const V = stand(o), k = o.k, t = o.t ?? 0, e = exprOf(table, nx(table)(o.expr), BB), z = V.rot([0, 0, 1]), zf = z[2], yw = Math.atan2(z[0], zf) / D, sd = o.seed ?? seed, a = (o.yaw ?? 0) * D;
  const inv = (v) => [v[0] * Math.cos(a) - v[2] * Math.sin(a), v[1], v[0] * Math.sin(a) + v[2] * Math.cos(a)];
  const lag = o.past ? (() => { const q = o.past(Math.max(0, t - 0.1)); return [clamp((q.x - o.x) / k, -0.2, 0.2), clamp((q.y - o.y) / k * 0.6, -0.15, 0.1)]; })() : [0, 0], wi = o.wind ?? [0, 0], sway = inv([wi[0] + lag[0] + 0.006 * Math.sin(t * 1.7 + sd), wi[1] * 0.5 + lag[1], 0]);
  const nz = (x, y) => { const p = S.on(x, y), b = Math.atan2(p[0], p[2]); return V.rot([Math.sin(b), 0, Math.cos(b)])[2]; }, look = o.look ?? [0, 0];
  return { o, S, V, k, t, e, zf, yw, w: lineW(k), F: DOWN(S, V), bk: e.open < 0.06 ? 0 : o.blink ?? K.blinkNow(t, sd), look: [clamp(look[0] + e.lx, -1, 1), clamp(look[1] + e.ly, -1, 1)], sway, light: o.light ?? o.rim?.side ?? 1, talk: clamp(o.talk ?? 0), tears: o.tears ?? 0, nz, seed: sd, ns: Math.abs(yw) > 8 ? Math.sign(yw) : 1 };
}
const redRim = () => mix(M.skinS, "#a83c44", 0.55);
// the front of the face. s = the numbers of this face
function faceArt(c, s, sk) {
  const { S, V, k, w, e, zf, yw, F, light: lx, talk, t, ns } = c; if (zf < -0.4) return ""; let f = ""; const line = mix(sk.s, SWAP.ink, 0.42);
  const wr = (L, wd, op = 1) => { const P = sample(L, 3).filter(([x, y]) => c.nz(x, y) > 0.1); return P.length > 2 && wd > 0.05 ? taperLine(P.map(([x, y]) => V.p(S.on(x, y))), w * wd, { a: 0.4, b: 0.55, st: 1, col: line, op }) : ""; };
  for (const g of [1, -1]) if (c.nz(g * s.ex, s.ey) > 0.15) f += P0(path(F([[g * (s.ex - s.ew * 1.05), s.ey - 0.03], [g * s.ex, s.ey - s.eh * 1.45], [g * (s.ex + s.ew * 1.05), s.ey - 0.03], [g * s.ex, s.ey - s.eh * 0.5]])), sk.s, ` opacity="${s.lidShade ?? 0.2}"`);
  // cheeks: a flat soft tone with a hand-cut edge
  for (const g of [-1, 1]) { const [bx, by, br] = s.blush; if (e.bl < 0.06 || c.nz(g * bx, by) < 0.18) continue; f += P0(path(F([[-1, 0.05], [-0.55, -0.55], [0.15, -0.66], [0.85, -0.3], [0.95, 0.25], [0.3, 0.62], [-0.5, 0.52]].map(([x, y]) => [g * (bx + x * br), by + y * br * 0.78]))), M.blush, ` opacity="${f1(clamp(e.bl, 0, 1.3) * 2.6) / 10}"`); }
  f += P0(path(F([[-0.014 * lx, s.ey + 0.01], [0.022 * lx, s.ey], [0.032 * lx, s.ny - 0.055], [0.024 * lx, s.ny - 0.02], [-0.004 * lx, s.ny - 0.035]])), sk.l, ' opacity=".5"');
  f += s.under?.(c, wr, sk) ?? "";
  const rd = Math.max(e.red, c.o.tired ?? 0);
  if (rd > 0.04) for (const g of [1, -1]) if (c.nz(g * s.ex, s.ey) > 0.1) { const q = (L) => path(F(L.map(([x, y]) => [g * (s.ex + x * s.ew), s.ey + y * s.eh]))); f += P0(q([[-1.12, 0.1], [-0.7, -0.62], [0, -1.08], [0.75, -0.7], [1.12, 0.02], [0.8, 0.66], [0, 1.22], [-0.75, 0.86]]), redRim(), ` opacity="${f1(rd * 5) / 10}"`); }
  const eo = { w: s.ew, h: s.eh, x: s.ex, y: s.ey, e, blink: c.bk, look: c.look, iris: s.iris, col: LB.E.iris, colL: mix(LB.E.iris, "#8a5a3c", 0.55), light: lx, up: s.up, lo: s.lo, wet: Math.max(e.wet, c.tears), line: mix(sk.s, SWAP.ink, 0.3), lashW: s.lashW ?? 1.5, flick: s.flick ?? 0.02, white: LB.E.eyeW, dy: s.idy };
  f += eye(S, V, { ...eo, side: 1 }).svg + eye(S, V, { ...eo, side: -1 }).svg;
  if (rd > 0.3) for (const g of [1, -1]) f += wr([[g * (s.ex - s.ew * 0.9), s.ey + s.eh * 0.75], [g * s.ex, s.ey + s.eh * 1.42], [g * (s.ex + s.ew * 0.8), s.ey + s.eh * 0.95]], 0.5 * rd);
  // nose
  const wn = s.nw, y = s.ny; f += P0(path(F([[-wn * 1.2, y + 0.022], [0, y + 0.034], [wn * 1.2, y + 0.022], [wn * 0.6, y + 0.05], [-wn * 0.6, y + 0.05]])), sk.s, ' opacity=".45"') + taperLine(F([[wn * 0.8 * ns, y], [wn * 1.05 * ns, y + 0.017], [wn * 0.45 * ns, y + 0.028], [-wn * 0.5 * ns, y + 0.025]]), w * 0.85, { a: 0.4, b: 0.5 });
  if (s.wings) f += [1, -1].map((g) => (c.nz(g * wn * 1.5, y) > 0.05 ? taperLine(F([[g * wn * 1.35, y - 0.024], [g * wn * 1.72, y + 0.004], [g * wn * 1.2, y + 0.022]]), w * 0.65, { a: 0.5, b: 0.4 }) : "")).join("");
  if (Math.abs(yw) > 12 && Math.abs(yw) < 78) f += taperLine(F([[wn * 0.5 * ns, s.ey + 0.02], [wn * 0.62 * ns, lerp(s.ey, y, 0.5)], [wn * 0.85 * ns, y - 0.03], [wn * 1.0 * ns, y - 0.006]]), w * 0.62 * ss(12, 34, Math.abs(yw)), { a: 0.75, b: 0.2, col: mix(SWAP.ink, sk.s, 0.25) });
  if (e.pit > 0.05) f += [1, -1].map((g) => wr([[g * 0.02, s.ey - 0.09], [g * 0.026, s.ey - 0.065], [g * 0.019, s.ey - 0.04]], 0.75 * e.pit)).join("");
  // mouth
  const mo = Math.max(0, e.mo + talk * s.talkH), W = s.mw * e.mw * (1 - 0.14 * talk), my = s.my + mo * 0.12;
  if (mo > 0.05) f += P0(path(F([[-W * 0.6, my + mo * 0.75 + 0.02], [0, my + mo * 0.8 + 0.036], [W * 0.6, my + mo * 0.75 + 0.02], [0, my + mo * 0.72 + 0.014]])), sk.s, ' opacity=".4"');
  f += mouth(S, V, { y: my, w: s.mw, e, talk, t, line, talkH: s.talkH, lip: true, teeth: "#f6ecd8", inside: M.mouthIn, tongue: M.tongue }).svg;
  if (e.ms > 0.7) for (const g of [1, -1]) f += wr([[g * (W + 0.026), my - 0.075], [g * (W + 0.05), my - 0.03], [g * (W + 0.036), my + 0.012]], 0.6 * clamp((e.ms - 0.7) * 2));
  f += s.over?.(c, wr, sk, my, mo) ?? "";
  for (const g of [1, -1]) f += brow(S, V, { side: g, e, pts: s.brow, col: M.hairS });
  const tr = Math.max(e.tear, c.tears); if (tr > 0.02) f += stream(S, V, { side: 1, x: s.ex, y: s.ey, a: tr, t, seed: 0.3 }) + stream(S, V, { side: -1, x: s.ex, y: s.ey, a: tr * 0.85, t, seed: 0.75 });
  return f;
}
const skinOf = (c, sk, inside) => { const { S, V, light } = c, d = path(outline(S, V, { mid: [0, 0.02, 0], map: nape(V), n: 60 })); return K.skinForm(d, V, sk, inside + rimArt(d, V, c.o.rim), { light, sh: 0.055 }); };
const earsOf = (c, s, sk) => { const L = [1, -1].map((g) => ({ ...ear(c.S, c.V, { side: g, y: s.y, phi: s.phi ?? 92, off: s.off ?? 32, s: s.s ?? 1, skin: sk.f, skinS: sk.s }), side: g })); return { L, back: L.filter((q) => q.z < -0.02).map((q) => q.svg).join(""), front: L.filter((q) => q.z >= -0.02).map((q) => q.svg).join("") }; };
const done = (c, s, back, front, ears, own) => { const { S, V, o, k } = c, at = { crown: V.p([0, -0.5, 0]), chin: V.p(S.on(0, 0.485)), mouth: V.p(S.on(0, s.my)), nose: V.p(S.on(0, s.ny)), eyeL: V.p(S.on(s.ex, s.ey)), eyeR: V.p(S.on(-s.ex, s.ey)), earL: ears.L[0].at, earR: ears.L[1].at, ear: ears.L[ears.L[0].z > ears.L[1].z ? 0 : 1].at, neckTop: V.p([0, 0.34, -0.06]) }; if (o.log !== false) logHead({ owner: o.owner ?? own, head: [o.x, o.y], headH: k, headW: 0.8 * k, rot: o.roll ?? 0, jaw: V.p([0, 0.3, 0]), neckTop: at.neckTop, neckBase: at.neckTop, k: 1, hidden: true }); return { back, front, at }; };
const skinC = () => ({ f: M.skin, s: M.skinS, l: M.skinL }), hairC = () => ({ f: M.hair, s: M.hairS, l: M.sheen });

// ================================================================== NICO
const NS = skull([[-0.5, -0.5, 0, 0, 0], [-0.485, -0.485, 0.14, 0.14, 0.18], [-0.43, -0.43, 0.262, 0.255, 0.325], [-0.33, -0.33, 0.336, 0.34, 0.415], [-0.2, -0.2, 0.368, 0.374, 0.445], [-0.06, -0.07, 0.375, 0.378, 0.432], [0.05, 0.03, 0.376, 0.366, 0.395], [0.15, 0.11, 0.38, 0.37, 0.34], [0.24, 0.17, 0.37, 0.37, 0.28], [0.32, 0.21, 0.342, 0.36, 0.22], [0.395, 0.245, 0.294, 0.344, 0.17], [0.45, 0.27, 0.23, 0.314, 0.13], [0.485, 0.29, 0.152, 0.264, 0.1], [0.5, 0.31, 0, 0.12, 0.05]],
  (x, y) => gs(x, 0.05) * 0.06 * g1(y, 0.2, 0.085, 0.03) + gs(x, 0.08) * (0.018 * g1(y, 0.31, 0.022) + 0.017 * g1(y, 0.352, 0.022)) + gs(x, 0.08) * 0.018 * g1(y, 0.46, 0.04) - (gs(x - 0.16, 0.07) + gs(x + 0.16, 0.07)) * 0.014 * g1(y, 0.03, 0.05));
const NUP = [[-1, 0.2], [-0.8, -0.42], [-0.32, -0.92], [0.28, -0.98], [0.78, -0.6], [1, 0.0]], NLO = [[-1, 0.2], [-0.68, 0.66], [-0.12, 0.94], [0.42, 0.86], [0.82, 0.48], [1, 0.0]];
const NF = { ex: 0.163, ey: 0.085, ew: 0.084, eh: 0.088, iris: 0.0585, up: NUP, lo: NLO, ny: 0.215, nw: 0.028, my: 0.34, mw: 0.078, blush: [0.232, 0.235, 0.09], lashW: 1.55, flick: 0.012, brow: [[0.07, -0.038, 0.011], [0.118, -0.062, 0.0165], [0.185, -0.066, 0.015], [0.236, -0.046, 0.009], [0.262, -0.022, 0.002]], talkH: 0.09 };
// the fringe: cut straight with house scissors, so all ends at almost one height; [phi, tip y, half width, drift]
const NFR = [[-68, 0.0, 0.085, -3], [-53, -0.075, 0.085, 5], [-37, -0.13, 0.09, 9], [-21, -0.112, 0.095, 12], [-4, -0.15, 0.095, 12], [13, -0.108, 0.095, 10], [30, -0.14, 0.09, 6], [46, -0.085, 0.085, 0], [61, -0.03, 0.08, -4], [72, 0.03, 0.07, -3]];
export const nicoHead = (o) => inFilm(() => {
  const c = begin(o, NICO_EXPR, NS, 3), { S, V, k, w, zf } = c, sk = skinC(), H = hairC(), dkl = mix(H.l, H.f, 0.45), E2 = earsOf(c, { y: 0.12, phi: 93, off: 38, s: 1.02 }, sk), face = skinOf(c, sk, faceArt(c, NF, sk)), fly = o.lash ? Math.hypot(...o.lash) : 0;
  const hl = (phi) => { const a = Math.abs(phi); return a < 60 ? -0.235 : a < 86 ? lerp(-0.235, 0.0, ss(60, 82, a)) : a < 104 ? lerp(0.0, -0.02, ss(86, 104, a)) : lerp(-0.02, 0.28, ss(100, 128, a)); };
  const hr = region(S, V, ([, y], phi) => hl(phi) - y, { lift: 0.04 }), sway = o.lash ? [c.sway[0] + o.lash[0] * 0.3, c.sway[1] + o.lash[1] * 0.3, c.sway[2]] : c.sway;
  const mk = (phi, y, wd, d, x = {}) => lock(S, V, { phi, y: y - 0.16 * fly * Math.abs(Math.sin(phi)), w: wd, d, out: 0.046 + 0.05 * fly, cut: 0.05, pt: 0.42, ...x }, { sway, wide: 0.08 });
  const fr = NFR.map(([a, y, wd, d]) => mk(a, y, wd, d)).sort((a, b) => a.z - b.z).filter((q) => q.zTip > -0.05), nap = [-172, -158, -144, 144, 158, 172].map((phi, j) => mk(phi, [0.33, 0.3, 0.27, 0.28, 0.31, 0.34][j], 0.075, j % 2 ? 3 : -3, { y0: -0.2, cut: 0.06 })).filter((q) => q.zTip > 0), side = [-82, 82].map((phi) => mk(phi, 0.08, 0.05, phi > 0 ? 4 : -4, { y0: -0.25, cut: 0.05 })).filter((q) => q.zTip > 0);
  const sees = (q) => V.rot([Math.sin(q.l.phi * D), 0, Math.cos(q.l.phi * D)])[2] > -0.06, frF = fr.filter(sees), frB = fr.filter((q) => !sees(q)), dome = region(S, V, ([, y]) => -0.3 - y, { lift: 0.038 }).d;
  // ONE tuft that stands up at the crown, and two short ones that lie behind it
  const tuft = [[148, 1.25, 0.1], [-160, 0.62, -0.05], [95, 0.5, 0.06]].map(([phi, z, side_], j) => { const b = S.at(S.vOf(-0.45 + 0.015 * j, phi), phi, 0.02), h = 0.09 * z * (c.o.tuft ?? 1), up = 1 + 0.2 * fly, P = [b, [b[0] * 0.92 + side_ * 0.1, b[1] - h * 0.55 * up, b[2] * 0.92], [b[0] * 0.95 + side_ * 0.2 + sway[0] * 0.9, b[1] - h * up, b[2] * 0.95 + sway[2]], [b[0] + side_ * 0.35 + sway[0] * 1.4, b[1] - h * 1.08 * up, b[2] + sway[2] * 1.4]].map(V.p); return path(tubePts(sample(P, 4), (u) => k * (0.046 - 0.01 * j) * (1 - u ** 1.5 * 0.95), { tip: false })); });
  const comb = []; for (let j = 0; j < 16; j++) { const f = -180 + j * 360 / 16, a = Math.abs(f); if (a < 70) continue; const y1 = Math.min(hl(f), 0.16) - 0.02; comb.push([[f * 0.98, -0.44 + 0.05 * hash(j)], [f, lerp(-0.42, y1, 0.5)], [f + 3 * (hash(j * 3) - 0.5), y1 - 0.06 * hash(j * 7)]]); }
  // the light on black hair: a broken band of short hand-cut strokes over the fringe
  const L2 = [...nap, ...side, ...fr], small = k < 135, tex = (small ? "" : strokesOn(S, V, comb, w * 0.55, { lift: 0.041, col: dkl })) + blades(frF.flatMap((q, j) => [...(hash(j * 7 + 2) > 0.3 ? [along(q, 0.24 + 0.05 * hash(j), 0.46 + 0.08 * hash(j * 3), -0.3, w * 1.5)] : []), ...(small || j % 2 ? [] : [along(q, 0.3, 0.42, 0.35, w * 0.9)])]), mix(H.l, "#8a86b0", 0.25), 0.8) + (small ? "" : blades([...nap, ...side].map((q, j) => along(q, 0.35, 0.9, 0.5 * (j % 2 ? 1 : -1), w * 0.6)), dkl));
  const all = [...tuft, hr.d, ...[...nap, ...side, ...frB].map((q) => q.d)], rim = o.rim ? rimArt(hr.d, V, o.rim, 1.1) : "";
  let st = ""; if ((o.straw ?? 0) > 0.02) st = [[-30, -0.33, 0.24, 24], [18, -0.4, 0.2, -38], [52, -0.2, 0.22, 66], [-58, -0.12, 0.18, -30], [-8, -0.22, 0.17, 80], [128, -0.3, 0.22, 20], [-125, -0.22, 0.24, -50], [172, -0.1, 0.22, 35]].slice(0, Math.ceil(8 * o.straw)).map(([phi, y, l, an], j) => { const p = S.at(S.vOf(y, phi), phi, 0.075); if (V.rot([Math.sin(phi * D), -0.25, Math.cos(phi * D)])[2] < 0.12) return ""; const q = V.p(p), a = an * D + (o.roll ?? 0) * D, u = [Math.cos(a) * l * k / 2, Math.sin(a) * l * k / 2], b = 0.018 * k * (j % 2 ? 1 : -1), P = [[q[0] - u[0], q[1] - u[1]], [q[0] + u[1] * 0.12, q[1] - u[0] * 0.12 + b], [q[0] + u[0], q[1] + u[1]]]; return taperLine(P, w * 2.5, { a: 0.1, b: 0.1 }) + taperLine(P, w * 1.35, { a: 0.1, b: 0.1, col: j % 3 ? M.straw : M.strawL }); }).join("");
  const front = E2.back + face + E2.front + form(all, H.f, w) + (L2.length ? "" : "") + form(frF.map((q) => q.d), H.f, w * 0.8) + P0(dome, H.f) + tex + rim + st; void zf;
  return done(c, NF, form(tuft, H.f, w), front, E2, o.owner ?? "nico");
});

// ================================================================== GROWN MEN: Bruno, Papa, the brothers
const MROW = [[-0.5, 0, 0, 0], [-0.485, 0.14, 0.14, 0.17], [-0.43, 0.25, 0.255, 0.31], [-0.33, 0.32, 0.34, 0.4], [-0.2, 0.346, 0.378, 0.432], [-0.06, 0.348, 0.384, 0.422], [0.05, 0.347, 0.37, 0.386], [0.15, 0.345, 0.374, 0.335], [0.25, 0.334, 0.372, 0.28], [0.33, 0.312, 0.364, 0.23], [0.4, 0.272, 0.354, 0.18], [0.455, 0.208, 0.334, 0.14], [0.488, 0.132, 0.282, 0.1], [0.5, 0, 0.13, 0.05]].map(([y, x, f, b], i) => [y, y < -0.1 ? y : [0, 0, 0, 0, 0, -0.07, 0.03, 0.11, 0.17, 0.21, 0.245, 0.27, 0.29, 0.31][i], x, f, b]);
const MS = skull(MROW, (x, y) => gs(x, 0.058) * 0.088 * g1(y, 0.168, 0.12, 0.034) + (gs(x - 0.055, 0.034) + gs(x + 0.055, 0.034)) * 0.022 * g1(y, 0.182, 0.035, 0.026) + 0.016 * gs(x, 0.26) * g1(y, -0.07, 0.045) - (gs(x - 0.155, 0.07) + gs(x + 0.155, 0.07)) * 0.018 * g1(y, 0.02, 0.05) + gs(x, 0.095) * (0.014 * g1(y, 0.296, 0.02) + 0.016 * g1(y, 0.342, 0.02) + 0.018 * g1(y, 0.46, 0.04)));
const MUP = [[-1, 0.24], [-0.74, -0.42], [-0.22, -0.88], [0.34, -0.88], [0.8, -0.44], [1, 0.08]], MLO = [[-1, 0.24], [-0.62, 0.64], [-0.1, 0.84], [0.42, 0.76], [0.82, 0.44], [1, 0.08]];
// moustache: two leaves from under the nose, [x, y, half height]; it lifts with the smile
const mous = (H, z = 1) => (c, _wr, _sk, my, mo) => { const { S, V, w, e } = c, up = 0.008 * clamp(e.ms, -1, 1.4) + 0.1 * mo * 0.25, q = [[0.006, 0.262, 0.012], [0.04, 0.253, 0.021], [0.085, 0.262, 0.018], [0.118 + 0.012 * (e.mw - 1), 0.282, 0.009], [0.14 + 0.02 * (e.mw - 1), 0.3, 0.002]]; void my; return [1, -1].map((g) => { if (c.nz(g * 0.07, 0.27) < -0.05) return ""; const A = q.map(([x, y, h]) => [g * x, y - up * (x / 0.14) - h * z]), B = q.map(([x, y, h]) => [g * x, y - up * (x / 0.14) + h * z]).reverse(); const pt = [...A, ...B].map(([x, y]) => V.p(S.on(x, y, 0.012))); return P0(path(pt.map((p, i) => (i === 4 || i === 5 ? [...p, 1] : p))), H) + (V.k > 200 ? blades([[V.p(S.on(g * 0.03, 0.247 - up * 0.2, 0.014)), V.p(S.on(g * 0.06, 0.252 - up * 0.4, 0.014)), V.p(S.on(g * 0.1, 0.272 - up * 0.7, 0.014)), w * 0.4]], M.sheen, 0.8) : ""); }).join(""); };
const manLines = (age) => (c, wr) => { const e = c.e; let f = ""; const up = clamp(0.3 * age + (e.bi + e.bo) * 4 + e.fur * 0.5, 0, 1); f += wr([[-0.15, -0.135], [-0.07, -0.152 - 0.2 * e.bi], [0, -0.142 - 0.2 * e.bi], [0.07, -0.152 - 0.2 * e.bi], [0.15, -0.135]], 0.6 * up * (e.fur > 0.4 || age ? 1 : 0)); for (const g of [1, -1]) { const q = clamp(0.4 * age + 0.75 * e.crow); f += wr([[g * 0.243, 0.024], [g * 0.276, 0.012], [g * 0.3, 0.012]], 0.6 * q) + wr([[g * 0.24, 0.056], [g * 0.268, 0.07], [g * 0.288, 0.088]], 0.55 * q); if (e.fur > 0.35) f += wr([[g * 0.022, -0.075], [g * 0.028, -0.045], [g * 0.019, -0.015]], 0.85 * e.fur); } return f; };
const BF = { ex: 0.152, ey: 0.052, ew: 0.073, eh: 0.064, iris: 0.05, up: MUP, lo: MLO, ny: 0.178, nw: 0.04, wings: true, my: 0.335, mw: 0.094, blush: [0.222, 0.175, 0.08], lashW: 1.4, flick: 0.006, lidShade: 0.26, brow: [[0.05, -0.052, 0.015], [0.108, -0.083, 0.0255], [0.185, -0.09, 0.023], [0.245, -0.066, 0.014], [0.282, -0.034, 0.003]], talkH: 0.085 };
// the beret: a soft flat cap that hangs over to his left and back, with its little stalk
const BR = skull([[-0.572, -0.52, 0, 0, 0], [-0.566, -0.513, 0.24, 0.2, 0.28], [-0.538, -0.48, 0.43, 0.36, 0.46], [-0.478, -0.415, 0.538, 0.445, 0.57], [-0.4, -0.33, 0.565, 0.475, 0.605], [-0.335, -0.258, 0.522, 0.46, 0.56], [-0.282, -0.188, 0.43, 0.425, 0.485], [-0.24, -0.13, 0.358, 0.394, 0.44]]);
const brT = ([x, y, z]) => { const a = 9 * D, h = clamp((-0.28 - y) / 0.2), X = x + 0.075 * h, Y = y + 0.38 + 0.3 * Math.max(0, x) ** 2; return [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a) - 0.38, z - 0.02 * h]; };
const manHair = (c, H, far) => { const { S, V, k, w } = c, hl = (phi) => { const a = Math.abs(phi); return a < 50 ? -0.2 : a < 80 ? lerp(-0.2, 0.075, ss(50, 76, a)) : a < 88 ? 0.075 : a < 106 ? lerp(0.075, -0.01, ss(88, 104, a)) : lerp(-0.01, 0.255, ss(102, 132, a)); }, r = region(S, V, ([, y], phi) => hl(phi) - y, { lift: 0.03, nc: far ? 40 : 52, nr: far ? 20 : 26 }), dk = mix(H.l, H.f, 0.4), L = []; if (!far) for (const phi of [-172, -156, -140, -124, -112, -84, 84, 112, 124, 140, 156, 172]) L.push([[phi, hl(phi) - 0.16], [phi * 1.005, hl(phi) - 0.09], [phi * 1.01, hl(phi) - 0.02]]);
  const sees = V.rot([0, 0, -1])[2] > 0.1, nap = far || !sees ? [] : [-170, -150, 150, 170].map((phi) => lock(S, V, { phi, y: hl(phi) + 0.025, w: 0.075, d: phi > 0 ? 3 : -3, out: 0.034, y0: -0.12, cut: 0.05 }, { sway: c.sway })).filter((q) => q.zTip > 0); void k;
  return form([r.d, ...nap.map((q) => q.d)], H.f, w) + strokesOn(S, V, L, w * 0.7, { lift: 0.031, col: dk }) + rimArt(r.d, V, c.o.rim); };
const beretKeep = (V) => { const fr = Array.from({ length: 13 }, (_, i) => V.P(brT(BR.at(1, i * 30)))).filter((p) => p[2] > 0), lo = fr.length ? Math.min(...fr.map((p) => p[1])) : 1e9; return (i, phi) => { const p = V.P(brT(BR.at(i / BR.NR, phi))); return p[2] > -0.04 || p[1] < lo; }; };
function beret(c) {
  const { V, k, w, light } = c, d = path(outline(BR, V, { map: brT, mid: [0.03, -0.42, 0], n: 56, keep: beretKeep(V) })), id = EG.uid("b"), T = (p) => V.P(brT(p)), dk = mix(M.beret, "#000000", 0.4);
  const rimL = []; for (let j = -90; j <= 90; j += 12) rimL.push(j); const yaw = Math.atan2(V.rot([0, 0, 1])[0], V.rot([0, 0, 1])[2]) / D, near = rimL.map((a) => T(BR.at(0.93, a - yaw)).slice(0, 2)), hi = [-52, -36, -18, 0, 18, 34].map((a) => T(BR.at(0.4, a - yaw + 18 * light)).slice(0, 2)), hi2 = [-46, -20, 6, 30].map((a) => T(BR.at(0.5, a - yaw + 18 * light)).slice(0, 2)).reverse();
  const s0 = T(BR.at(0.02, 0)), s1 = T([0.018, -0.63, 0.0]), st = path(tubePts([s0.slice(0, 2), [(s0[0] + s1[0]) / 2 + 0.006 * k, (s0[1] + s1[1]) / 2], s1.slice(0, 2)], () => 0.017 * k));
  const fold = [[-30, 0.55, -14, 0.8], [12, 0.58, 22, 0.82], [-64, 0.5, -50, 0.76]].map(([a, v, b, u]) => [T(BR.at(v, a - yaw)).slice(0, 2), T(BR.at((v + u) / 2, (a + b) / 2 - yaw + 3)).slice(0, 2), T(BR.at(u, b - yaw)).slice(0, 2)]);
  return form([st], M.beret, w * 0.9) + form([d], M.beret, w) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + P0(path([...near.map(([x, y]) => [x, y - 0.055 * k]), ...near.slice().reverse().map(([x, y]) => [x, y + 0.2 * k])]), dk) + P0(path([...hi, ...hi2]), M.beretL, ' opacity=".8"') + fold.map((p) => taperLine(p, w * 0.7, { a: 0.5, b: 0.3, col: dk })).join("") + `</g>` + rimArt(d, V, c.o.rim);
}
export const brunoHead = (o) => inFilm(() => {
  const c = begin(o, BRUNO_EXPR, MS, 7), sk = skinC(), H = hairC(), E2 = earsOf(c, { y: 0.085, phi: 91, off: 32, s: 1.06 }, sk), s = { ...BF, over: (cc, wr, k2, my, mo) => manLines(0)(cc, wr) + mous(M.hairS, 1)(cc, wr, k2, my, mo) };
  return done(c, s, "", E2.back + skinOf(c, sk, faceArt(c, s, sk)) + manHair(c, H, false) + E2.front + beret(c), E2, o.owner ?? "bruno");
});

// ---------------------------------------------------------------- Papa and the brothers: hats; made to be seen at k 84..120
export const MEN = [
  { name: "papa", hat: "A", crown: 0.27, brim: 0.72, age: 1, mous: 1.5, grey: 0.35, seed: 21 }, { name: "br2", hat: "B", crown: 0.23, brim: 0.62, age: 0, mous: 1, grey: 0, seed: 22 }, { name: "br3", hat: "B", crown: 0.29, brim: 0.66, age: 0.2, mous: 0, grey: 0, seed: 23 },
  { name: "br4", hat: "A", crown: 0.21, brim: 0.6, age: 0, mous: 0, grey: 0, seed: 24 }, { name: "br5", hat: null, age: 0, mous: 0, grey: 0, seed: 25 },
];
const HS = MEN.map((m) => (m.hat ? skull([[-0.32 - m.crown, 0, 0, 0], [-0.31 - m.crown, 0.17, 0.2, 0.21], [-0.26 - m.crown, 0.275, 0.32, 0.34], [-0.4, 0.33, 0.385, 0.41], [-0.3, 0.355, 0.405, 0.44], [-0.22, 0.365, 0.415, 0.45]].map(([y, w, f, b]) => [y, y, w, f, b]), (x, y) => -0.035 * gs(x, 0.1) * g1(y, -0.29 - m.crown, 0.06, 0.12)) : null));
const manExpr = { ...BRUNO_EXPR, count: { ...BRUNO_EXPR.calm, open: 0.92, mo: 0.014, bi: 0.01, fur: 0.4 }, tired: { open: 0.6, low: 0.02, bi: 0.02, bo: -0.012, ms: -0.3, mw: 0.86, fur: 0.3, bl: 0.1 } };
export const manHead = (o) => inFilm(() => {
  const X = MEN[o.i ?? 0], c = begin(o, manExpr, MS, X.seed), { V, k, w } = c, sk = skinC(), h0 = hairC(), H = { ...h0, f: mix(h0.f, M.grey, X.grey), s: mix(h0.s, M.grey, X.grey * 0.8) }, E2 = earsOf(c, { y: 0.085, phi: 91, off: 32, s: 1.04 }, sk), s = { ...BF, over: (cc, wr, a, b, d) => (k > 150 ? manLines(X.age)(cc, wr) : "") + (X.mous ? mous(H.s, X.mous)(cc, wr, a, b, d) : "") };
  let hat = ""; if (X.hat) {
    const f = M["hat" + X.hat], d2 = M["hat" + X.hat + "D"], ring = (r, y, lift) => Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU; return V.P([Math.sin(a) * r, y - lift * Math.abs(Math.sin(a)) ** 1.6 + 0.02 * Math.cos(a), Math.cos(a) * r * 1.04]); }), R = ring(X.brim, -0.235, 0.05).map((p) => [p[0], p[1]]), cx = V.p([0, -0.235, 0]), minH = 0.05 * k, P = R.map(([x, y]) => { const u = (y - cx[1]); return [x, y + (u >= 0 ? 1 : -1) * minH * Math.sqrt(Math.max(0, 1 - ((x - cx[0]) / (X.brim * 1.04 * k)) ** 2))]; }), bd = path(P), cd = path(outline(HS[o.i ?? 0], V, { mid: [0, -0.4, 0], n: 44 })), id = EG.uid("t"), id2 = EG.uid("t"), n1 = [-88, -60, -30, 0, 30, 60, 88], yaw = c.yw, bnd = (v) => n1.map((a) => V.p(HS[o.i ?? 0].at(v, a - yaw)));
    const crownArt = form([cd], f, w) + `<clipPath id="${id}"><path d="${cd}"/></clipPath><g clip-path="url(#${id})">` + P0(path([...bnd(0.78), ...bnd(1).reverse()]), mix(d2, SWAP.ink, 0.35)) + P0(cd, d2, ` transform="translate(${f1(-0.42 * k * c.light)} ${f1(0.05 * k)})" opacity=".55"`) + `</g>` + rimArt(cd, V, c.o.rim);
    hat = form([bd], f, w) + `<clipPath id="${id2}"><path d="${bd}"/></clipPath><g clip-path="url(#${id2})">` + P0(bd, d2, ` transform="translate(0 ${f1(0.045 * k)})" opacity=".8"`) + `</g>` + crownArt;
  }
  let own = ""; if (!X.hat) { const hl = (phi) => { const a = Math.abs(phi); return a < 56 ? -0.17 : a < 104 ? lerp(-0.17, 0.02, ss(56, 84, a)) : lerp(0.02, 0.25, ss(104, 134, a)); }, r = region(MS, V, ([, y], phi) => hl(phi) - y, { lift: 0.042, nc: 44, nr: 22 }), L = [-60, -38, -16, 8, 30, 54, 150, 172, -165, -145].map((phi) => lock(MS, V, { phi, y: hl(phi) + 0.06, w: 0.1, d: 7, out: 0.045, cut: 0.1, y0: -0.3 }, { sway: c.sway })).filter((q) => q.zTip > 0); own = form([r.d, ...L.map((q) => q.d)], H.f, w) + blades(L.map((q) => along(q, 0.3, 0.6, -0.3, w * 0.8)), H.l) + rimArt(r.d, V, c.o.rim); } else own = manHair(c, H, true);
  return done(c, s, "", E2.back + skinOf(c, sk, faceArt(c, s, sk)) + own + E2.front + hat, E2, o.owner ?? "men." + X.name);
});

// THE MULE VERY NEAR (Hide your teeth): the hole of the neck, one hoof, the flank that runs past. Used through hm-mule.mjs. Opus, 24 Dec 2026.
import * as HM from "../../legend-hm-look.mjs";
import { INK, TAU, HIDE, path, fill, line, inked, tape, tapeD, clipTo, f1, rnd, sm, add, sub, len, unit, lerp2, bone, piece, hatch, sparks, hoof, cuff, embers } from "./hm-mule-kit.mjs";
import { neck } from "./hm-mule-neck.mjs";
import { drawSide } from "./hm-mule-side.mjs";
import { SHANK, CAP } from "./hm-mule-front.mjs";
const { E, lerp, clamp, mix } = HM, r4 = (v) => Math.round(v * 1e4) / 1e4;

export function nearHole(S, o) {
  const { x, y, k } = o, sc = k / 156, L = (p) => [(p[0] - x) / sc, (p[1] - y) / sc], U = (p) => [p[0] * sc + x, p[1] * sc + y], A = unit(o.aim ?? [0, 1]), from = L(o.from ?? [x - A[0] * k * 1.5 + k * 0.5, Math.min(-k * 0.35, y - k * 2.6)]), d = len(from), lw = Math.max(3.4, 4 / sc);
  const N = neck({ ...S, det: o.detail ?? 1 }, { B: from, T0: o.T0 ?? unit([-0.55, 0.8]), hf: 0.5, ca: o.ca ?? 0.4, hole: [0, 0], aim: A, open: o.open ?? 0.95, L0: Math.max(d * 1.1, 330), w0: 0.95, lean: 0, lw, wind: o.wind ?? 0, bend: o.bend ? L(o.bend) : null, rise: o.rise ?? 0, bridle: o.bridle, hot: o.hot, swing: o.swing, tip: o.tip, bar: o.bar ? L(o.bar) : null, bAng: o.bAng, bSide: o.bSide, jet: o.jet, rich: 1, wk: o.wk ?? 1 });
  const T = `matrix(${r4(sc)} 0 0 ${r4(sc)} ${f1(x)} ${f1(y)})`, w = (s) => (s ? `<g transform="${T}">${s}</g>` : ""), at = Object.fromEntries(Object.entries(N.at).map(([q, v]) => [q, U(v)]));
  const parts = { neck: w(N.loose + N.svg + (o.hair === false ? "" : N.hair)), hole: w(N.hole), fire: w(N.fire), bridle: w(N.bridle) };
  return { ...parts, svg: parts.neck + parts.hole + parts.fire + parts.bridle, at, miss: N.miss ? [N.miss] : [] };
}
export function nearHoof(S, o) {
  const { x, y, k, t = 0 } = o, sc = k / 105, lift = o.lift ?? 0, show = clamp(o.sole ?? 0), sd = o.side ?? 1, g = S.g, lw = Math.max(3.2, 4 / sc), U = unit([-(o.lean ?? 0.05) * sd + 0.1 * show * sd, -1]), at = [0, -lift * 105 - lerp(12, 44, show)], hf = hoof({ at, up: U, r: 50, show, lw, g: 0.9 * g, det: 1, seed: o.seed ?? 3, rich: 1 }), F = add(hf.top, U, 62), K = add(F, unit([U[0] + 0.12 * sd, -1]), 420), nx0 = [], ax = unit(sub(hf.top, F)), nx = [-ax[1], ax[0]], q = (p, v) => add(p, nx, v), m = lerp2(F, hf.top, 0.5), pw = 34; void nx0;
  const dP = path([q(F, -pw), q(m, -pw * 0.82), q(hf.top, -hf.topW * 1.02), q(hf.top, hf.topW * 1.02), q(m, pw * 0.78), q(F, pw), add(F, ax, -14)]), st = { lw, g, mo: S.moon, det: 1, seed: 9 }, ms = bone([690, 607], [611, 930], K, F, 1.02, 1.08, sd);
  let s = hf.svg + inked(dP, HIDE.b, lw) + clipTo(dP, fill(path([q(F, sd * -5), q(m, sd * -4), q(hf.top, sd * -8), q(hf.top, sd * -80), q(F, sd * -80)]), HIDE.s) + tape([q(F, sd * pw * 0.72), q(m, sd * pw * 0.6), q(hf.top, sd * hf.topW * 0.82)], 14, mix(HIDE.b, E.flameR, 0.55 * g), 0.6, 0.6) + tape([q(F, sd * pw * 0.84), q(m, sd * pw * 0.7), q(hf.top, sd * hf.topW * 0.94)], 6, mix(HIDE.b, E.fireRim, g), 0.6, 0.6) + hatch([q(F, -pw * 0.7), q(F, pw * 0.7), [ax[0] * 30, ax[1] * 30], 11, 2, INK], (p) => p, 5) + hatch([q(m, -pw * 0.6), q(m, pw * 0.7), [ax[0] * 24, ax[1] * 24], 9, 1.8, HIDE.ll], (p) => p, 8));
  let hr = "", h2 = ""; for (let i = 0; i < 26; i++) { const v = lerp(-1.02, 1.02, (i + 0.5 * rnd(i, 2)) / 26), a = q(add(hf.top, ax, -16), v * hf.topW * 0.95), l = 30 + 18 * rnd(i, 4); const hd = tapeD([a, add(a, [ax[0] * l * 0.5 + nx[0] * v * 5, ax[1] * l * 0.5 + nx[1] * v * 5]), add(a, [ax[0] * l + nx[0] * v * 14 + Math.sin(t * 1.4 + i) * 1.2, ax[1] * l + nx[1] * v * 14])], 7, 0.6, 0.05); if (i % 3 === 0) h2 += hd; else hr += hd; }
  s += cuff(add(hf.top, U, 4), U, hf.topW * 1.05, 17, HIDE.b, 6, lw * 0.8) + fill(hr, mix(HIDE.b, HIDE.s, 0.7)) + fill(h2, HIDE.l) + piece(SHANK, ms, st) + piece(CAP, ms, st);
  if (o.spark > 0 && o.spark < 1) s += sparks([0, -4], o.spark, 170, 4, 20, true, 50);
  const gs = `<g transform="matrix(${r4(sc)} 0 0 ${r4(sc)} ${f1(x)} ${f1(y)})">`, sh = path(Array.from({ length: 9 }, (_, i) => [Math.cos(TAU * i / 9) * 82 * (1 - 0.25 * lift), 8 + Math.sin(TAU * i / 9) * 13 * (1 - 0.25 * lift)]));
  return { svg: gs + s + "</g>", ground: gs + fill(sh, E.hideD, 0.5) + "</g>", at: { hoof: [x + at[0] * sc, y + at[1] * sc], top: [x + F[0] * sc, y + F[1] * sc] } };
}

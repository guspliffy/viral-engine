import * as HM from "../../legend-hm-look.mjs";
import * as HP from "../../legend-hm-plan.mjs";
import { sm, add, sub, unit, breathAt, sobAt, f1 } from "./hm-mule-kit.mjs";
import { drawFront, O0, K0 } from "./hm-mule-front.mjs";
import { drawSide } from "./hm-mule-side.mjs";
export { breathAt, sobAt } from "./hm-mule-kit.mjs";
export { bridle, scar } from "./hm-bridle.mjs";
const { E, lerp, clamp, mix } = HM;
// the numbers every view reads
export function state(o) {
  const t = o.t ?? 0, b = o.breath ?? breathAt(t), seen = clamp(o.seen ?? 0), cry = clamp(o.cry ?? 0), out = clamp(o.out ?? 0), j = cry * sobAt(o.cryT ?? t), al = 1 - sm(0, 1, out), base = lerp(lerp(0.24, 0.86, sm(-1, 0, b)), 1.2, clamp(b));
  const lenK = Math.max(0, lerp(base, 1.95 + 0.12 * b, seen) * (1 - 0.42 * cry) * (1 - 0.6 * j) * Math.pow(al, 1.3)), ribs = clamp((0.72 - 0.42 * b + 0.2 * seen) * (1 - 0.3 * cry) * (1 - 0.35 * j) * al, 0, 1.25), g = clamp((0.82 + 0.16 * b + 0.35 * seen) * (1 - 0.35 * cry) * (1 - 0.4 * j) * al, 0, 1.25);
  return { t, b: b * al, seen: seen * al, cry, out, j, lenK, ribs, g, dim: clamp(0.25 * cry + 0.35 * j + out), amp: 1 + 0.25 * b, moon: o.moon ?? 0.9 };
}
const wrap = (s, T) => (s ? `<g transform="${T}">${s}</g>` : "");
export function mule(o = {}) {
  const S = state(o), { x = 540, y = 1500, k = 170, view = "front" } = o; S.det = o.detail ?? (k < 70 ? 0.2 : k < 100 ? 0.45 : view === "side" ? 0.62 : 1);
  if (view === "side") {
    const sc = k / K0, d = (o.dir ?? 1) > 0 ? -1 : 1, T = `matrix(${Math.round(sc * d * 1e4) / 1e4} 0 0 ${Math.round(sc * 1e4) / 1e4} ${f1(x)} ${f1(y)})`, L = (p) => [(p[0] - x) / (sc * d), (p[1] - y) / sc], U = (p) => [p[0] * sc * d + x, p[1] * sc + y], hk = o.hooves ? Object.fromEntries(Object.entries(o.hooves).map(([q, h]) => { const p = h.x !== undefined || h.y !== undefined ? L([h.x ?? x, h.y ?? y]) : null; return [q, { ...h, x: p?.[0], y: p?.[1] }]; })) : null;
    return pack(drawSide(S, { ...o, sc, hole: o.hole ? L(o.hole) : null, aim: o.aim ? [o.aim[0] * d, o.aim[1]] : null, bend: o.bend ? L(o.bend) : null, bar: o.bar ? L(o.bar) : null, bAng: o.bAng !== undefined ? o.bAng * d : undefined, hooves: hk }), S, T, U);
  }
  const sc = k / K0, T = `translate(${f1(x - O0[0] * sc)} ${f1(y - O0[1] * sc)}) scale(${Math.round(sc * 1e4) / 1e4})`, L = (p) => [(p[0] - x) / sc + O0[0], (p[1] - y) / sc + O0[1]], U = (p) => [(p[0] - O0[0]) * sc + x, (p[1] - O0[1]) * sc + y];
  const crouch = clamp(o.crouch ?? 1), RH = { fl: { x: 176, y: 1196, lift: 0, show: 1 }, fr: { x: 592, y: 1066, lift: 0, show: 0 }, hl: { x: 208, y: 868, lift: 0, show: 0 }, hr: { x: 571, y: 862, lift: 0, show: 0 } }, H = {};
  for (const q in RH) { const h = o.hooves?.[q] ?? {}, p = h.x !== undefined || h.y !== undefined ? L([h.x ?? U([RH[q].x, 0])[0], h.y ?? U([0, RH[q].y])[1]]) : [RH[q].x, RH[q].y]; H[q] = { x: p[0], y: p[1], lift: h.lift ?? 0, show: clamp(h.show ?? (o.hooves ? 0 : RH[q].show)), tilt: h.tilt ?? 0 }; }
  const hole = o.hole ? L(o.hole) : [410, 746 - 190 * (1 - crouch)], bend = o.bend ? L(o.bend) : null;
  const r = drawFront(S, { sc, hole, aim: o.aim ?? [0, 1], open: o.open ?? 0.85, crouch, hooves: H, sway: (o.sway ?? 0) / sc, bend, bridle: o.bridle, hot: o.hot, swing: o.swing, tip: o.tip, spark: o.spark, wind: o.wind, rise: o.rise, jet: o.jet, bar: o.bar ? L(o.bar) : null });
  return pack(r, S, T, U);
}
function pack(r, S, T, U) {
  const at = {}; for (const q in r.at) { const v = r.at[q]; at[q] = Array.isArray(v) && typeof v[0] === "number" ? U(v) : Array.isArray(v) ? v.map(U) : Object.fromEntries(Object.entries(v).map(([a, p]) => [a, U(p)])); }
  const back = wrap(r.back, T), front = wrap(r.front, T), ground = wrap(r.ground, T);
  return { back, front, ground, svg: ground + back + front, at, light: { at: at.mid, a: clamp(S.g * 0.8), col: mix(E.glow, E.cream, 0.5 * S.seen) }, miss: r.miss };
}

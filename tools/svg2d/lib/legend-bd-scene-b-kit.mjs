// Only in the mirror: THE FRAMINGS OF SHOTS 18-31 (composer SB, 23 Dec 2026). From proof/combo.mjs (design check). Shots and their motion: legend-bd-scene-b.mjs.
// ============================== USAGE ==============================
//   Every framing: f(s) -> inner svg 1080 x 1920. s = { t (second for rain, wipers, road, breath: BOARD time), mood, cam [zoom, [px, py], [dx, dy], roll], drive 0..1, ... } + the fields in its first line. It opens the frame itself (ids, mood). Pure in s.
//   out (18) rear (19) frontIn (20, 31) nose (21) shoe (22) raceFront raceSeat raceBeam (23) past (24) reveal (25) pov (26) turn (27) hand (28) door (29) phone (30)
//   keyed(t, [[t0, v], ...]) = eased keys, v number or list      pulse(t, t0, hz, fall) = a kick that rings out      expr(t, [[t0, "a"], [t1, "b", dur], ...]) = an expression that changes by itself
// ===================================================================
import * as BD from "./legend-bd-look.mjs";
import * as BP from "./legend-bd-plan.mjs";
import * as BT from "./legend-bd-taxi.mjs";
import * as SX from "./legend-bd-props.mjs";
import * as OUT from "./legend-bd-out.mjs";
import * as PH from "./legend-bd-phone.mjs";
import * as DR from "./folklore/cast/bd-driver.mjs";
import * as LD from "./folklore/cast/bd-lady.mjs";
import { ladyGlass, roundRect } from "./folklore/cast/bd-lady-glass.mjs";
import { womanBody } from "./folklore/cast/bd-women.mjs";
import { blinkAt } from "./folklore/cast/bd-driver-head.mjs";
import { resetIds as resetFigure } from "./folklore/base/figure.mjs";
import { resetIds as resetStock } from "./folklore/stock/draw.mjs";
const { M, E, lerp, clamp, mix } = BD, V = BP.VIEWS;
export { BD, BP, BT, SX, OUT, LD, womanBody, blinkAt, lerp, clamp, mix, M, E };
export const G = (tr, s) => (s ? `<g transform="${tr}">${s}</g>` : "");
export const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ramp = (t, a, b) => clamp((t - a) / (b - a)), er = (t, a, b) => ez(ramp(t, a, b));
export function keyed(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; if (t <= K[0][0]) return K[0][1]; const b = K[i + 1]; if (!b) return K[i][1]; const u = ez((t - K[i][0]) / (b[0] - K[i][0])), a = K[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[1][j], u)) : lerp(a, b[1], u); }
export const pulse = (t, t0, hz = 4, fall = 4) => (t < t0 ? 0 : Math.exp(-(t - t0) * fall) * Math.sin((t - t0) * hz * 2 * Math.PI));
export function expr(t, K) { let e = K[0][1]; for (const [t0, to, d = 0.25] of K.slice(1)) { if (t <= t0) break; const u = er(t, t0, t0 + d); e = u >= 1 ? to : { from: e, to, u }; } return e; }
export function open(mood) { const m = Array.isArray(mood) ? mood : [mood]; BD.resetIds(); DR.resetIds(); resetFigure(); resetStock(); BD.mood(...m); }
export const scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : "");
export function glow(x, y, rx, ry, col, a) { if (a < 0.01) return ""; const id = BD.uid("bg"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r2(a)}"/><stop offset=".55" stop-color="${col}" stop-opacity="${r2(a * 0.42)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="url(#${id})"/>`; }
export const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
const shot = (s, inner) => (s.cam ? G(BP.cam(...s.cam), inner) : inner), man = (d) => d.back + d.body + d.front;
const calm = (pts, s) => { const r = BP.road(s.t, s.drive ?? 0); return pts.map(([x, y]) => [x - r.x, y - r.y]); };
const inGlass = (R, pts, s, o) => R.wrap(ladyGlass("mirror", { outline: calm(pts, s), clear: true, t: s.t, light: s.light ?? 1, ...o }).svg);
const clipTo = (pts, svg) => { const id = BD.uid("cb"); return `<clipPath id="${id}"><path d="${SX.po(pts)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
const R0 = (R, s, name) => { const p = R.at(name), r = BP.road(s.t, s.drive ?? 1); return [p.x - r.x, p.y - r.y]; };

// ================================================================= INSIDE
// FRONT_IN.  mirror "open" | "towel" | "empty", light (her eye), who "lady" | "both", driver false, steer, him, her, two (he in the mirror), taxi
export function frontIn(s) {
  open(s.mood ?? "night"); const light = s.light ?? 1, open_ = (s.mirror ?? "open") === "open", here = s.driver !== false, two = s.who === "both";
  const lady = two ? { x: 398, y: 482, k: 384, ...s.her } : { ...V.FRONT_IN.heads.lady, ...s.her };
  const d = here ? DR.driver("wheel", { t: s.t, expr: "eyesUp", sweat: 0.8, pressed: s.pressed, steer: s.steer, towel: s.mirror === "towel" || s.mirror === "empty" ? "none" : "neck", blink: blinkAt(s.t, 3), ...s.him }) : null;
  if (s.pull && d) s = { ...s, taxi: { ...s.taxi, towelOff: s.pull, towelTo: d.at.gripR } };      // 20: the set's own towel runs into his hand
  const R = BT.inside("FRONT_IN", s.t, { eye: two ? [lady.x - 0.283 * lady.k, lady.y - 0.075 * lady.k] : undefined, drive: s.drive ?? 1, mirror: s.mirror, driver: s.driver, beam: open_ ? light : 0, steer: s.steer, ...s.taxi });
  let her = "";
  if (open_) {
    const o = { head: lady };
    if (two) { const at = { x: 742, y: 470, k: 262, ...s.two }, g = DR.driver("bust", { ...at, yaw: -4, t: s.t, expr: "grey", grey: 1, towel: "none", ride: 0, belt: 0, breath: 0, ...s.grey }); Object.assign(o, { pose: "beside", him: { at, back: man(g), front: "" } }); }
    her = inGlass(R, R.glass.mirror, s, o);
  }
  return shot(s, R.back + her + R.mid + (d ? R.wrap(man(d)) : "") + R.front + (d ? R.wrap(d.hands) : "") + R.light);
}
// OUT.  world = fields of outside(); street = a name of outside(); hang = svg between the world and the glass; lit = the same, but over the light of the lamps (a solid body the beam falls ON); him = driver("handsPast")
export function out(s) {
  const view = s.street ?? "OUT_TREE"; open(s.mood ?? OUT.MOOD[view]); const W = OUT.outside(view, s.t, { ...s.world });
  const R = BT.inside("OUT", s.t, { drive: s.drive ?? 1, mirror: s.mirror, steer: s.steer, flash: s.world?.flash, ...s.taxi });
  const d = DR.driver("handsPast", { t: s.t, grip: 1, hands: [R0(R, s, "handL"), R0(R, s, "handR")], ...s.him });
  return shot(s, W.back + W.mid + (s.hang ? s.hang(W) : "") + W.light + (s.lit ? s.lit(W) : "") + R.back + R.mid + R.front + R.wrap(d.back + d.body + d.front + d.hands) + R.light + (s.over ?? ""));
}
// MIRROR of that night (24).  away 0..1, u 0..1 = the small figure lifts her hand, grip, hands
export function past(s) {
  open(s.mood ?? "past"); const W = OUT.outside("RACE_BEAM", s.t, { ...s.world }), R = BT.inside("MIRROR", s.t, { reflect: false, old: true, drive: s.drive ?? 1, steer: s.steer, ...s.taxi }), g = R.glass.mirror;
  const B = OUT.outside("PAST_BEHIND", s.t, { away: s.away ?? 0 }), f = B.at("figure"), z = s.big ?? 1, k = f.k * z;
  const her = clipTo(g, B.back + womanBody("road", { x: f.x, y: f.y - 1.1 * k - (s.lift ?? 0), k, t: s.t, u: s.u ?? 1, expr: "sad", ...s.woman }).svg + B.mid + B.front + B.light);
  const d = DR.driver("handsPast", { t: s.t, grip: 1, hands: V.MIRROR.handsPast.map((p) => [p.x, p.y]), ...s.him });
  return shot(s, W.back + W.mid + W.light + R.back + her + R.mid + R.front + R.wrap(man(d) + d.hands) + R.light);
}
// PHONE (30).  phone = fields of phone(); street behind the glass
export function phone(s) {
  open(s.mood ?? "hope"); const st = s.street ?? "OUT_TREE", W = OUT.outside(st, s.t, { ...s.world }), R = BT.inside("PHONE", s.t, { drive: s.drive ?? 0, mirror: "open", reflect: false, warm: s.phone?.lit ?? 1, ...s.taxi });
  const p = PH.phone(s.t, { state: "awake", small: null, ...s.phone });
  return shot(s, W.back + W.mid + W.light + R.back + R.mid + (s.cold ?? "") + R.wrap(p.back + p.front) + R.front + R.wrap(p.spill) + R.light);
}
// REAR (19).  door 0..1, press 1 -> 0; over = svg at the door (a splash)
export function rear(s) {
  open(s.mood ?? "night"); const R = BT.inside("REAR", s.t, { drive: 0, mirror: "towel", door: s.door ?? 0, pressSeat: s.press ?? 0, ...s.taxi });
  const d = DR.driver("rear", { t: s.t, expr: "dread", dark: 0.55, towel: "none", blink: 0, ...s.him });
  return shot(s, R.back + (s.over ?? "") + R.mid + man(d) + R.front + d.hands + R.light);
}
export function raceSeat(s) { open("past"); const R = BT.inside("RACE_SEAT", s.t, { drive: 1, old: true, ...s.taxi }); return shot(s, R.back + R.mid + R.front + R.light + (s.over ?? "")); }

// ================================================================= OUTSIDE
// NOSE (21) and the same in the past (23a: view "RACE_FRONT", world.come).  world = { way, rain, car }, him, driver false
export function nose(s) {
  const v = s.view ?? "NOSE"; open(s.mood ?? OUT.MOOD[v]); const W = OUT.outside(v, s.t, { ...s.world }), h = W.at("head"), m = W.at("mirror"), w = m.w / 2, e = w * 0.34;
  const d = s.driver === false ? null : DR.driver("bust", { x: h.x, y: h.y, k: h.k, t: s.t, expr: "forced", ride: 0, blink: blinkAt(s.t, 3), ...s.him });
  const mir = `<path d="${SX.po(roundRect({ x0: m.x - w - 7, x1: m.x + w + 7, y0: m.y - e - 7, y1: m.y + e + 7 }, 16))}" fill="${M.dash}" stroke="${E.ink}" stroke-width="4"/>`;
  return shot(s, W.back + W.clip((d ? man(d) : "") + mir) + W.mid + W.front + W.light);
}
// SHOE (22).  world { beam, car }, him, grow = svg over the shoe
export function shoe(s) {
  open(s.mood ?? OUT.MOOD.SHOE); const W = OUT.outside("SHOE", s.t, { beam: 1, ...s.world }), h = W.at("head"), c = W.at("dentHand");
  const d = DR.driver("stand", { x: h.x, y: h.y, k: h.k, dent: [c.x, c.y], yaw: -30, headPitch: 14, t: s.t, expr: "knows", wet: 0.6, rim: E.rimWarm, blink: blinkAt(s.t, 3), ...s.him });
  // near = street, car and man nearer than the plan (1.25 x), the shoe and its roots stay: the roots in front cover the seam
  const z = s.near ?? 1, N = (q) => (z === 1 ? q : G(`translate(${r1(s.nearAt[0])} ${r1(s.nearAt[1])}) scale(${z}) translate(${r1(-s.nearAt[0])} ${r1(-s.nearAt[1])})`, q));
  return shot(s, N(W.back + man(d) + d.hands) + W.mid + (s.grow ? s.grow() : "") + W.front + (W.lamp ? N(W.lamp) : "") + W.light);
}
// REVEAL (25).  part 0..1, light 0..1 her eye, grip 0..1 her hand on the curtain, talk (her roots), him
export function reveal(s) {
  open(s.mood ?? OUT.MOOD.REVEAL); const li = s.light ?? 1, H = V.REVEAL.heads, W = OUT.outside("REVEAL", s.t, { part: s.part ?? 1, glow: li, ...s.world }), e = V.REVEAL.eye;
  const h = LD.rootHand("reveal", { x: e.x, y: e.y, k: H.lady.k, yaw: H.lady.yaw, light: li, u: s.part ?? 1, t: s.t, creep: s.creep, talk: s.talk, grip: s.grip ?? 1, hold: [560, 1130], beam: { to: [330, 1180], w: 380, a: 0.3 }, ...s.her });
  const d = DR.driver("bust", { ...H.driver, t: s.t, expr: "guilt", wet: 1, towel: "none", ride: 0, lit: "right", rim: mix(E.rimIce, E.rimWarm, li), blink: blinkAt(s.t, 3), ...s.him });
  return shot(s, W.back + h.svg + W.mid + h.hand + man(d) + d.hands + W.front + (h.light ?? "") + W.light + (s.over ?? ""));
}
// POV (26).  u 0..1 = root fingers creep in; shake [dx, dy] = what the engine does to the loose things in the car
export function pov(s) {
  open(s.mood ?? OUT.MOOD.POV); const W = OUT.outside("POV", s.t, { ...s.world }), c = W.at("cake"), f = W.at("phone"), q = s.shake ?? [0, 0], p = PH.phone(s.t, { state: "frozen", frozenAt: 0, girl: { pose: "wave", u: 1, expr: "sad" }, small: null });
  const F = LD.rootHand("creepIn", { ...V.POV.fingers, x: -105, k: 420, u: s.u ?? 1, t: s.t }).svg;
  return shot(s, W.back + SX.cakeSmall(c.x + q[0], c.y + q[1], c.w, { warm: 1 }) + G(`translate(${r1(f.x - q[0])} ${r1(f.y + q[1] * 0.6)}) scale(${f.s}) translate(-541 -1154)`, p.back + p.front) + W.mid + W.front + (F ? rimmed(F, E.yellow) : "") + W.light);
}
// a warm edge behind something dark: the same drawing in one flat colour, shifted toward the light and drawn under it
export const rimmed = (svg, col, dx = 3, dy = -6) => G(`translate(${dx} ${dy})`, svg.replace(/<path[^>]*opacity="[^"]*"[^>]*\/>/g, "").replace(/(fill|stroke)="#[0-9a-fA-F]{3,6}"/g, `$1="${col}"`)) + svg;
// lamps from below on a figure: the same drawing as a mask, a hard warm light in two steps that ends at `y1` (upper edge). The body stays solid, ink and black hair stay black
export function lampLit(svg, { x, y0, y1, w, col = E.yellowL, a = 0.7 }) { const m = BD.uid("lm"), g = BD.uid("lg"), flat = svg.replace(/<path[^>]*opacity="[^"]*"[^>]*\/>/g, "").replace(/(fill|stroke)="#([0-9a-fA-F]{6})"/g, (_, p, c) => `${p}="${parseInt(c.slice(0, 2), 16) + parseInt(c.slice(2, 4), 16) < 130 ? "#000" : "#fff"}"`); return `${svg}<mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">${flat}</mask><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y0)}" x2="0" y2="${r1(y1)}"><stop offset="0" stop-color="${col}" stop-opacity="${a}"/><stop offset=".55" stop-color="${col}" stop-opacity="${r2(a * 0.62)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient><g mask="url(#${m})" style="mix-blend-mode:screen"><rect x="${r1(x - w)}" y="${r1(y1)}" width="${r1(2 * w)}" height="${r1(y0 - y1)}" fill="url(#${g})"/></g>`; }
// TURN (27): his face, very big.  him, light = [x, y, a] the yellow light that wanders over it
export function turn(s) {
  open(s.mood ?? OUT.MOOD.TURN); const W = OUT.outside("TURN", s.t, { skip: [{ x: 540, y: 900, rx: 400, ry: 540 }], ...s.world }), h = V.TURN.heads.driver;
  const d = DR.driver("bust", { ...h, t: s.t, expr: "torn", wet: 1, towel: "none", ride: 0, belt: 0, ...s.him }), [x, y, a] = s.light ?? [200, 800, 0.4];
  return shot(s, W.back + man(d) + d.hands + scr(glow(x, y, 520, 760, E.yellow, a)) + W.front + W.light);
}
// HAND (28).  u she lifts her root arm, give 0..1 he lays his hand in it, close 0..1 the roots close round it, step 0..1
export function hand(s) {
  open(s.mood ?? OUT.MOOD.HAND); const H = V.HAND, r = H.reach, W = OUT.outside("HAND", s.t, { skip: [{ x: 790, y: 575, rx: 130, ry: 160 }, { x: 790, y: 1080, rx: 200, ry: 620 }, { x: 150, y: 850, rx: 300, ry: 300 }, { x: 180, y: 1600, rx: 430, ry: 560 }, { x: 640, y: 1410, rx: 170, ry: 190 }], ...s.world });
  const w = womanBody("stand", { ...H.heads.woman, t: s.t, u: s.u ?? 1, expr: "pleads", ...s.woman }), a = w.at.sleeve;
  const d = DR.driver("behind", { ...H.heads.driver, t: s.t, expr: "sorry", give: s.give ?? 1, step: s.step ?? 1, wet: 0.7, reach: [r.x, r.y], ...s.him });
  const g = LD.rootHand("give", { from: a.p, to: s.to ?? [r.x, r.y], k: 210, u: s.close ?? 1, t: s.t });
  return shot(s, W.back + g.arm + w.svg + W.mid + man(d) + d.hands + g.hand + W.front + W.light);
}
export function door(s) { open(s.mood ?? OUT.MOOD.DOOR); const W = OUT.outside("DOOR", s.t, { ...s.world }); return shot(s, W.back + W.mid + W.front + (s.over ?? "") + W.light); }

// Jersey Devil slice p3b: shots 24, 25 (SHOT-SPEC-P3.md 66-96). RAW px (the board mirrors: final x = 1080 - raw x); every number from R.cam + the spec.
//   24  65.60-68.70  A JD-HEARTH (65.60-67.35): dropIn f 0-30 + stepOut from f 30 on the same clock, ash, horns at the lintel, clipped to the opening until he ducks out
//                    B F-CLX (67.35-68.70): him stepping out + rising to 7.5 hh facing final LEFT; Mother kneels at M-RUG facing final RIGHT, blanket on her lap, openArms in from 67.45
//   25  68.70-71.10  A F-CLX (68.70-69.48): the girl planted at G-MID, horseshoe up in both hands; rearScream from 68.75 / B F-CLXC STILL (69.48-71.10): scream at her face
import { jdRoom } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import * as JD from "../../../../tools/svg2d/lib/folklore/cast/jersey-devil.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { holdBoth } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { prop } from "../../../../tools/svg2d/lib/folklore/props/index.mjs";
import { bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const girl = preset("girl-linen", { owner: "girl" }), mother = preset("mother-mobcap", { owner: "mother" });
const pxAt = (R, p) => { const q = R.cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
const surf = (id, x, y, w = 600) => logSurface({ id, a: [x - w, y], b: [x + w, y] });
const rim = (R, person, pose, at, heads) => (R.light.fire ? bodyLight(person, pose, at, { ...R.light.fire, heads }) : R.light.cold ? bodyLight(person, pose, at, { from: R.light.cold.from, col: R.light.cold.col, a: R.light.cold.a, heads }) : "");
const shakeG = (svg, a, u) => `<g transform="translate(${(a * Math.sin(u * 95)).toFixed(2)} ${(a * 0.6 * Math.sin(u * 71 + 1)).toFixed(2)})">${svg}</g>`;

const M_RUG = [330, 250, 0], G_MID = [370, 235, 0], HEARTH_AT = [455, 205, 0];
const WALK = 2.56;   // stepOut's walk in hh
let HIP_E = null;    // plan x of his hips at the END of stepOut so that his hooves land at final x 751 (raw 329) in F-CLX; y 215 (k 108 vs the girl's 98)
function hipEnd() {
  if (HIP_E) return HIP_E;
  const R = jdRoom("F-CLX", 68.3, { seed: 24 });
  let a = 380, b = 520;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; (R.cam.project([m, 215, 0]).x > 329 ? (a = m) : (b = m)); }   // raw x falls as plan x grows
  return (HIP_E = (a + b) / 2);
}
// Sol 15: a soft cold glow BEHIND a dark body (moonlight in the room / steam), so his step and Mother's open arms read as silhouettes. clip = [x, y, w, h] keeps it inside the hearth opening
const glow = (id, cx, cy, rx, ry, a, col = "#8fa2e6", clip) => `<defs><radialGradient id="${id}g"><stop offset="0" stop-color="${col}" stop-opacity="${a.toFixed(3)}"/><stop offset="0.6" stop-color="${col}" stop-opacity="${(a * 0.45).toFixed(3)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>${clip ? `<clipPath id="${id}c"><rect x="${clip[0].toFixed(1)}" y="${clip[1].toFixed(1)}" width="${clip[2].toFixed(1)}" height="${clip[3].toFixed(1)}"/></clipPath>` : ""}</defs><ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="url(#${id}g)"${clip ? ` clip-path="url(#${id}c)"` : ""}/>`;
const FIX = (x, o) => x.face(o.x, o.y, o.r);

// ---- Mother: kneels at M-RUG facing final RIGHT (raw dir -1); openArms keep from the kneel hold, ramp in from 67.45
const MA = actor(mother, { dir: -1 }), MC = MA.openArms(3, { keep: true, down: true, up: false, yaw: 70 * -1 });
const mTc = (t) => MC.hold[0] - 0.6 + Math.max(0, t - 67.45);
function motherAt(R, t, expr) {
  const s = play(mTc(t), MC), ft = pxAt(R, M_RUG), k = ft.k, at = { x: ft.x + s.x * k, y: ft.y, k, yaw: s.yaw, on: "floorM" };
  surf("floorM", ft.x, ft.y);
  const pose = { ...s.pose, expr };
  // the empty blanket folded on her thighs (sets.blanket onLap): a flat bundle at the knees
  const bl = JD.blanket("lap", 0, { at: [at.x - 0.9 * k, at.y - 1.5 * k], k: k * 0.55, id: "p3bl" });
  return { svg: drawLayered(mother, pose, at) + bl.svg, pose, at, k, pool: R.poolAt([330, 250, 0], { r: 60 }) };
}

// ---- the girl: stands at G-MID facing final RIGHT (raw dir -1), the horseshoe up in both hands (holdBoth)
const GA = actor(girl, { dir: -1 });
const shoeSpec = (k, f) => { const h = prop("jd-horseshoe").hold(k / HH, { grip: "L" }); return { ...h, grip2: [f * 9, 0] }; };
function girlAt(R, u, expr, br = 0, tb = 0) {   // br 0..1: Sol 10, the braced pose gives under the scream (the shoe sinks 0.14 hh toward her chest, the arms tremble)
  const ft = pxAt(R, G_MID), k = ft.k, s0 = GA.rest(0), at = { x: ft.x + (s0.x ?? 0) * k, y: ft.y, k, yaw: s0.Y, on: "floorG" }, f = GA.dir;
  surf("floorG", ft.x, ft.y);
  const e = ease(u / 0.35), target = () => [f * (0.45 - 0.05 * br), 3.6 + (5.2 - 3.6) * e - 0.14 * br + 0.045 * br * Math.sin(tb * 2 * Math.PI * 7.5)];
  const hb = holdBoth(GA, { ...s0 }, at, shoeSpec(k, f), { target, t: u, t0: -1, ramp: 0.01, log: true });
  const pose = { ...hb.pose, expr };
  return { svg: drawLayered(girl, pose, at) + hb.svg, pose, at, k, ft, pool: R.poolAt([370, 235, 0], { r: 55 }) };
}

// =============================================================== SHOT 24
function shot24(t, x) {
  const u = t - x.t0, A = x.fr === "A" || (u < 1.75 && x.fr !== "B"), f = u * 30;
  resetIds();
  if (A) {
    // Sol 22: the burst is ash + steam on the DEAD hearth: no flames, no fire light (fire 0, level 0); the steam (wet) takes over at 0.6 s
    const R = jdRoom("JD-HEARTH", t, { sets: x.TIM.sets, seed: 24, fire: 0, hearthState: u < 0.6 ? { state: "ashBurst", u, level: 0 } : { state: "wet", u: t - 59.33 } }), land = pxAt(R, HEARTH_AT), k = land.k;
    const S = u < 1.0 ? JD.dropIn(u, { yaw: 40 }) : JD.stepOut(u - 1.0, { yaw: 40 });
    const at = { x: land.x, y: land.y, k };
    // clipped to the opening while he is inside (until his head ducks out at f 36)
    const m = R.hearth.mouth, clip = f < 36 ? [m.x - 3.0 * k, m.y - 4.6 * k, 6.0 * k, 4.8 * k] : undefined;
    const D = JD.draw(S, at, clip ? { clip } : {});
    const ash = u < 26 / 30 ? JD.ashCloud(u, { at: [land.x, land.y], k }) : "";
    const gl = u >= 0.55 && u < 1.6 ? glow("p3ba", m.x, m.y - 2.4 * k, 3.2 * k, 3.4 * k, 0.34 * ease((u - 0.55) / 0.4) * (1 - ease((u - 1.2) / 0.4)), "#8fa2e6", [m.x - 3.0 * k, m.y - 4.6 * k, 6.0 * k, 4.8 * k]) : "";
    const body = R.back + R.floor + R.mid + gl + D.back + D.mid + D.front + ash + R.over + R.front + R.tail;
    return u < 0.15 ? shakeG(body, 3, u) : body;
  }
  const R = jdRoom("F-CLX", t, { sets: x.TIM.sets, seed: 24 }), ex = hipEnd();
  const so = JD.stepOut(u - 1.0, { yaw: 90 }), walk = so.walk ?? 0, px = ex + (WALK - walk) * HH;   // plan x of his hips: ends at ex
  const hp = pxAt(R, [px, 215, 0]), at = { x: hp.x, y: hp.y, k: hp.k, walk: false };
  const D = JD.draw(so, at, {}), m = motherAt(R, t, { state: "tearful", look: { x: 1, y: 0 } });
  const mf = R.cam.project([330, 250, 112]); FIX(x, { x: mf.x, y: mf.y, r: 0.7 * m.k });
  const hf = JD.pointAt(so, at, "eye") ?? { x: hp.x, y: hp.y - 7 * hp.k }; FIX(x, { x: hf.x ?? hf[0], y: hf.y ?? hf[1], r: 0.6 * hp.k });
  const fl = JD.floorShadow(so, at, {});
  const gD = glow("p3bd", hp.x - 1.3 * hp.k, hp.y - 4.2 * hp.k, 4.6 * hp.k, 5.0 * hp.k, 0.34), gM = glow("p3bm", m.at.x, m.at.y - 3.0 * m.k, 2.6 * m.k, 3.4 * m.k, 0.28);
  return R.back + R.floor + (fl.svg ?? "") + m.pool + R.mid + gD + gM + D.back + m.svg + D.mid + D.front + rim(R, mother, m.pose, m.at, 6.4) + R.over + R.front + R.tail;
}

// =============================================================== SHOT 25
function shot25(t, x) {
  const u = t - x.t0, B = x.fr === "B" || t >= 69.48, tr = t - 68.75;
  resetIds();
  const R = jdRoom(B ? "F-CLXC" : "F-CLX", t, { sets: x.TIM.sets, seed: 25 }), ex = hipEnd();
  const hp = pxAt(R, [ex, 215, 0]), at = { x: hp.x, y: hp.y, k: hp.k, walk: false };
  const fq = R.cam.project([370, 235, 120]), face = [fq.x, fq.y];
  const br = ease((t - 70.2) / 0.9), g = girlAt(R, B ? 1.0 : u, { state: "fear", look: { x: 1, y: 0 } }, br, t);
  const m = motherAt(R, t, { state: "tearful", look: { x: 1, y: 0 } });
  const mq = R.cam.project([330, 250, 112]);
  const S0 = JD.rearScream(Math.max(0, tr), { at, face, yaw: 90, gap: 0.5, top: 8.4 });
  // Sol 10: the scream is alive in the jaw and throat and breaks toward the cry: jaw chatter 6.3 Hz (+-5 deg, growing), closing 9 deg over 70.45-71.10 with a quiver, the throat pulses (neck +-1.2 deg)
  const sc = ease((t - 69.55) / 0.3), cl = ease((t - 70.45) / 0.65), jaw = sc * (5 * Math.sin(2 * Math.PI * 6.3 * t) * (1 + 0.3 * cl) - 9 * cl + 1.5 * cl * Math.sin(2 * Math.PI * 17 * t));
  // the claws hang beside his head and ran into her head (HAND_IN_FACE 69.88-71.05): from the framing cut at 69.47 both arms are tucked at his chest (the TUCK arm of the creature file)
  const tuck = t >= 69.47 ? { armL: { o: [0.04, -0.5, 0.52], hand: "tuck" }, armR: { o: [0.04, -0.5, 0.52], hand: "tuck" } } : {};
  const S = { ...S0, pose: { ...S0.pose, ...tuck, jaw: (S0.pose.jaw ?? 0) + jaw, neck: S0.pose.neck + sc * 1.2 * Math.sin(2 * Math.PI * 3.4 * t) } };
  const D = JD.draw(S, at, { keepOut: [{ x: face[0], y: face[1], r: 0.6 * g.k }, { x: mq.x, y: mq.y, r: 0.6 * m.k }] });
  FIX(x, { x: face[0], y: face[1], r: 0.7 * g.k });
  const fl = JD.floorShadow(S, at, {});
  const body = R.back + R.floor + (fl.svg ?? "") + g.pool + m.pool + R.mid + D.back + m.svg + g.svg + D.mid + D.front + rim(R, girl, g.pose, g.at, 5) + R.over + R.front + R.tail;
  return B && t >= 69.5 && t < 70.3 ? shakeG(body, 4, t) : body;
}

export const shots = [{ shot: 24, draw: shot24 }, { shot: 25, draw: shot25 }];

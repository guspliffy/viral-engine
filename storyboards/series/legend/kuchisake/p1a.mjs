// Kuchisake-onna, board slice p1a = shots 1-3 (SHOT-SPEC-P1.md lines 80-142, 10 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Frame order (street): S.back -> people / creature -> S.mid -> S.front -> S.light -> LK.grade() -> LK.vignette() -> LK.grain(frame).
// Shot 1 places the pair at shifted plan points through S.cam.project + S.k (spec: C.x -40 -> -130, people 90 cm west); shots 2-3 put the head centre on the spec's px.
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KS from "../../../../tools/svg2d/lib/legend-kuchi-street.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { attachedArm } from "../../../../tools/svg2d/lib/limbs.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const her = KC.kuchi();
const girlL = preset("girl-school", { owner: "girl", cheek: "left" });
const GA_L = actor(girlL, { dir: -1 }), GA_C = actor(girlL, { dir: 1 });   // FIX-1 Sol 1: one cheek (her own LEFT, the candy side) through S01-S03; no preset swap at the click
const STAND1 = GA_L.stand(1.55), STAND3 = GA_C.stand(2.5);

let LT = null;
const light = (x) => (LT ??= KW.light(x.T));
let BEATS = null;
const beats = (x) => (BEATS ??= KW.shotBeats(x.T, {}));

// the head centre of `owner` from a throw-away draw of fn() (all limb logs off so the real draw is the only one logged)
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__FOOTLOG", "__HEADLOG", "__SURFLOG", "__PROPLOG"];
function headOf(fn, owner) {
  const keep = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { if (globalThis[g] !== undefined) globalThis[g] = null; });
  globalThis.__HEADLOG = [];
  try { fn(); return globalThis.__HEADLOG.find((h) => h.owner === owner)?.head ?? null; }
  finally { LOGS.forEach((g, i) => { globalThis[g] = keep[i]; }); }
}
const girlExpr = (st, t, x, id) => (id && x.talk(id, t) > 0.03 ? { state: "talk", talk: x.talk(id, t) } : st);
const finish = (S, mid, seed) => S.back + mid + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed);
const mood = (n, x, t) => { const th = LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0)); LK.resetIds(); KP.resetIds(); resetIds(); LK.mood(th); return th; };

// ------------------------------------------------------------------------------------------------ shot 1
// FIX-1 D4 (the bend read like a table): low camera, 3/4 yaw, the bend held at BEND_U of 82 deg (an arc, her head above the girl's)
const FOOT_LIFT = 0.13;   // hh: the 0.72 bend sank her planted feet ~19 px into the floor line (limbgate FOOT_SINK)
const LOWZ = 85, YAWOFF = 8, PITCHOFF = 0, BEND_U = 0.72;
function draw1(t, x) {
  const th = mood(1, x, t), u = t - x.t0, e = ease(u / (x.t1 - x.t0));
  const view = KW.viewAt(t, beats(x)); view.C = [-130, view.C[1], LOWZ]; view.yaw += YAWOFF; view.pitch += PITCHOFF; view.cx += view.F * Math.tan(YAWOFF * Math.PI / 180);   // C.x -40 -> -130 = the override (the spec px 910 -> 963 only fit a fixed -130)
  const S = KS.street(null, t, { view, shot: 1, threat: th, lights: light(x) });
  const wf = S.cam.project([-181, -20, 0]), kw = S.k(-181, -20), gf = S.cam.project([-70, -20, 0]), kg = S.k(-70, -20);
  logSurface({ id: "floor", a: [0, gf.y], b: [1080, gf.y] });
  // woman: bent from the waist, held at 82 deg from frame 0, facing screen right; shears on the back
  const b = KC.bend(her, 1.5, { dir: 1, u: BEND_U });
  const open = u < 0.25 ? 0 : u < 0.40 ? 55 * ease((u - 0.25) / 0.15) : KC.snip(u - 1.00);
  const st = { ...b.st, face: 1, jaw: 0.35 * x.talk("L01", t), shears: { ...(b.st.shears ?? { hand: "R" }), open } };
  const wAt = { x: wf.x, y: wf.y - FOOT_LIFT * kw, k: kw, yaw: b.yaw, on: "floor" };
  // girl: profile, faces screen left at her, frozen, cheek left
  const gs = play(u + 0.6, STAND1), gpose = { ...gs.pose, expr: girlExpr({ state: "fear", look: 0 }, t, x, null) };
  const gAt = { x: gf.x, y: gf.y, k: kg, yaw: -90, on: "floor" };
  const gh = headOf(() => drawLayered(girlL, gpose, gAt), "girl");
  const girlSvg = drawLayered(girlL, gpose, gAt);
  const bag = gh ? KP.prop("candyBag", gh[0] + -0.10 * kg, gh[1] + 1.05 * kg, kg / 25.5, { state: "strap", n: 9 }, t) : "";
  const womanSvg = KC.draw(her, b.pose, wAt, st);
  const wh = KC.last?.head;
  if (wh) x.face(wh[0], wh[1], 60);
  if (gh) x.face(gh[0], gh[1], 60);
  // FIX-1 D4: her mask lit by L1 (a soft lamp-colour pool on the gauze, screen blend)
  const lit = wh ? LK.lightBlobs(wh[0] + 0.1 * kw, wh[1] + 0.1 * kw, [0.35 * kw, 0.6 * kw, 0.9 * kw], LK.E.bulbPool, [0.2, 0.12, 0.07], 7, 1) : "";
  return finish(S, girlSvg + bag + womanSvg + lit, Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 2
function draw2(t, x) {
  const th = mood(2, x, t), u = t - x.t0;
  const view = KW.view("A-MASK", { cy: 1080 });
  const S = KS.street(null, t, { view, shot: 2, threat: th, lights: light(x) });
  const s = KC.stand(her, u, { yaw: 0, carry: "none" });
  const st = { ...s.st, face: 1 + ease((t - 1.75) / 1.20), blink: 0 };
  const at = KC.atForHead(her, s.pose, { k: 551, yaw: s.yaw, on: "floor" }, [540, 930]);
  const svg = KC.draw(her, s.pose, at, st);
  x.face(540, 930, 60);
  return finish(S, svg, Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 3
function draw3(t, x) {
  const th = mood(3, x, t), u = t - x.t0;
  const view = KW.view("A-GIRL");
  const S = KS.street(null, t, { view, shot: 3, threat: th, lights: light(x) });
  const click = t >= 4.55, girl = girlL, GS = STAND3, k = 533;
  const gs = play(t + 2.2, GS);
  const look = t >= 4.95 ? { up: 0, down: ease((t - 4.95) / 0.15) } : { look: 0 };
  const expr = click ? { state: "fear", ...look } : { state: "calm", look: 0 };
  const pose = { ...gs.pose, expr: t >= 3.95 && t < 4.08 ? { ...expr, blink: 1 } : expr };
  const at0 = { x: 540, y: 0, k, yaw: 0, on: "floor" };
  const h0 = headOf(() => drawLayered(girl, pose, at0), "girl");
  const at = { ...at0, x: 540 + (540 - (h0?.[0] ?? 540)), y: 1129 - (h0?.[1] ?? 0) };
  let svg = drawLayered(girl, pose, at);
  // strap at the frame bottom: origin head centre + 1.05 hh (chin + 1.05 hh = y 1966 would be off frame: ASSUMPTION, see report)
  svg += KP.prop("candyBag", 540 + 0.10 * k, 1129 + 1.05 * k, k / 25.5, { state: "strap", n: 9 }, t);
  x.face(540, 1129, 60);
  // the mitten: enters frame left at 4.90, reaches by 5.90, then held. DEPARTURE (spec: wrist (230,1250), scale 1.25): that hand is 375 px long, its fingers cover her left eye
  // (tip x 595 vs cheek 410); scale 0.6 + wrist (100,1275) puts the fingertips ~110 px short of the cheek blush (spec CHECK / NOT lines win). Director to confirm.
  const HAND = { from: [-60, 1330], to: [100, 1275], scale: 0.6 };
  if (t >= 4.90) {
    const m = ease((t - 4.90) / 1.00), hand = { x: lerp(HAND.from[0], HAND.to[0], m), y: lerp(HAND.from[1], HAND.to[1], m) };
    svg += attachedArm({ owner: "kuchi", root: { edge: "left", at: 0.70 }, hand, scale: HAND.scale, pose: "open", sleeve: KC.COL.coat, skin: KC.COL.skin, cuff: true });
  }
  return finish(S, svg, Math.round(t * 30));
}

export const shots = [{ shot: 1, draw: draw1 }, { shot: 2, draw: draw2 }, { shot: 3, draw: draw3 }];

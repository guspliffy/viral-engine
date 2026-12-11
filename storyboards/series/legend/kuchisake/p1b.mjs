// Kuchisake-onna, board slice p1b = shots 4-6 (SHOT-SPEC-P1.md lines 143-196; rules lines 8-78). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Frame order (street, lib header): S.back -> people / creature -> S.mid -> S.front -> S.light -> LK.grade() -> LK.vignette() -> LK.grain(frame).
// Shot 4: A-GIRL pull F 1500 -> 1100 (KW.PUSH[4]) on the girl (still stand; the turn is dropped, see draw4), the shot 3 mitten arm held, the strap bag.
// Shot 5: A-RUN, the bent woman (side view, back carry, yaw 90) until 9.93 then the empty street; the girl runs along the plan path out left; bag bounces.
// Shot 6: A-TRACK on the girl (C.x = girl x), run in stride, a glance back after the far snip (sound only), bag bounces.
// Deterministic: no Math.random, no clock; every number from the spec.
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KS from "../../../../tools/svg2d/lib/legend-kuchi-street.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { attachedArm } from "../../../../tools/svg2d/lib/limbs.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const PI = Math.PI;

const girl = preset("girl-school", { owner: "girl", cheek: "left" });   // candyCheek is anatomical now: the candy is in the girl's LEFT cheek (screen right in a front view), as before the swap in shot 3
const her = KC.kuchi();
const GA = actor(girl, { dir: 1 }), GL = actor(girl, { dir: -1 });
const G_STAND = GA.stand(2.4), G_RUN4 = GL.run(4), G_RUN6 = GA.run(6);

let LT = null, BEATS = null, BEATS_T = null;
const light = (x) => (LT ??= KW.light(x.T));
const beats = (x) => (BEATS && BEATS_T === x.T ? BEATS : (BEATS_T = x.T, BEATS = KW.shotBeats(x.T, { g6: [2200, 2740] })));

// run a draw with the head log open and return the heads logged
function probe(fn) { const prev = globalThis.__HEADLOG; globalThis.__HEADLOG = []; fn(); const h = globalThis.__HEADLOG; globalThis.__HEADLOG = prev; return h; }
const headOf = (heads, owner) => heads.find((h) => h.owner === owner);

// the stock run clip travels its pelvis forward inside the pose (root z, hh): cancel it, the plan path / the tracking camera moves her (spec: s.x is not used)
const travelPx = (s, k) => { const Y = s.yaw * PI / 180, r = s.pose.root ?? [0, 0, 0]; return (r[0] * Math.cos(Y) + r[2] * Math.sin(Y)) * k; };

// the frame: mood first, set, `people(S)` (svg between S.back and S.mid), light, grade
function frame(x, t, n, view, spots, people, dip) {
  resetIds(); LK.resetIds(); KP.resetIds();
  const th = LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0)); LK.mood(th);
  const S = KS.street(null, t, { view, shot: n, threat: th, lights: light(x), spots, ...(dip ? { dip } : {}) });
  return S.back + people(S) + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 4
// the shot 3 arm AS p1a BUILT IT (DEPARTURE from the spec's wrist (230, 1250) scale 1.25, whose fingers cover her eye): root left edge 0.70, wrist (60, 1280), scale 0.7 at the shot 3 end;
// here scaled about (540, 960) by the pull F / 1500 (it stays the same hand's width from her cheek)
const ARM3 = { x: 60, y: 1280, scale: 0.7 };
function draw4(t, x) {
  const u = x.u, view = KW.viewAt(t, beats(x)), f = view.F / 1500;
  return frame(x, t, 4, view, null, (S) => {
    const a = S.at.face, gk = a.k;   // spec: face3 (540, 1129 -> 1084), k 533 -> 391: the girl's head centre sits ON the anchor (shift measured from a probe draw)
    // acting: still stand at yaw 0 (breath + blink, tc = t + 2.2); lips part 6.35-6.80 (silent); eyes slide right 6.80; first turn stage 7.45-7.85
    // TURN DROPPED (spec: "if the gates flag the turn, drop it and end on the look"): armcheck ARM_POP / legcheck LEG_POP flagged A.turn() stage 1 at k ~ 400 (7.37-7.67 s); the shot ends on the look
    const pose0 = play(t + 2.2, G_STAND).pose, yaw = 0;
    let pose = pose0;
    const talk = t >= 6.35 && t < 6.80, look = -0.7 * (1 - smooth((t - 7.15) / 0.1)) + 0.7 * smooth((t - 7.15) / 0.1) * 1;   // FIX-1 Sol 2: pupils on the glove (screen left) until 7.15, then the glance away (right) cues the escape
    pose = { ...pose, expr: { state: "fear", look, ...(talk ? { talk: 0.25 } : {}) } };
    const at0 = { x: a.x, y: a.y, k: gk, yaw, on: "floor" }, h0 = headOf(probe(() => drawLayered(girl, pose, at0)), "girl").head;
    const at = { ...at0, x: at0.x + (a.x - h0[0]), y: at0.y + (a.y - h0[1]) };
    const gh = headOf(probe(() => drawLayered(girl, pose, at)), "girl");
    x.face(gh.head[0], gh.head[1], 60);
    const p = drawLayered(girl, pose, at);
    // candy bag on the strap exactly as p1a shot 3 (head centre + 0.10 hh across, + 1.05 hh down; n 9), the prop k = girl k / 25.5
    const bag = KP.prop("candyBag", gh.head[0] + 0.10 * gk, gh.head[1] + 1.05 * gk, gk / 25.5, { state: "strap", n: 9 }, t);
    // the mitten arm, held still at the same world place: wrist about (540, 960) scaled by f, hand scaled by f
    const wx = 540 + (ARM3.x - 540) * f, wy = 960 + (ARM3.y - 960) * f;
    const arm = attachedArm({ root: { edge: "left", at: 0.70 }, hand: { x: wx, y: wy }, scale: ARM3.scale * f, pose: "open", sleeve: KC.COL.coat, skin: KC.COL.skin, cuff: true, owner: "woman" });
    return p + bag + arm;
  });
}

// ------------------------------------------------------------------------------------------------ shot 5
const P5 = [[150, 89], [480, 185]], T5RUN = 7.95, DIP5 = { t: 9.85, dur: 0.25, depth: 0.85 }, T5CUT = DIP5.t + DIP5.dur / 2;   // FIX-1 Sol 28: lamp dip, the woman is cleared at the darkest frame (9.975)
function draw5(t, x) {
  const view = KW.viewAt(t, beats(x));
  return frame(x, t, 5, view, null, (S) => {
    let out = "";
    // the bent woman: side view of the bend held (u 1), dir 1, back carry, shears closed; gone from 9.95 (one-frame cut-out)
    if (t < T5CUT) {
      const a = S.at.she5, s = KC.bend(her, t - 6, { u: 1, carry: "back", dir: 1, open: 0 });
      out += KC.draw(her, s.pose, { x: a.x, y: a.y, k: a.k, yaw: s.yaw, on: "floor" }, { ...s.st, look: 0 });
    }
    // the girl: along the plan path at 245 cm/s, k per frame from the camera; not drawn once off frame left
    const w = clamp((t - T5RUN) / (9.35 - T5RUN)), px = lerp(P5[0][0], P5[1][0], w), py = lerp(P5[0][1], P5[1][1], w);
    const q = S.cam.project([px, py, 0]), k = 25.5 * q.s, s = play(t - T5RUN, G_RUN4);
    if (q.x + 1.3 * k > 0 && q.x - 1.3 * k < 1080) {
      const at = { x: q.x - travelPx(s, k), y: q.y, k, yaw: s.yaw, on: "floor" };
      const gh = headOf(probe(() => drawLayered(girl, s.pose, at)), "girl");
      x.face(gh.head[0], gh.head[1], 40);
      const bag = KP.prop("candyBag", gh.head[0], gh.head[1] + 1.05 * k, k / 25.5, { state: "strap", n: 9, rot: 8 * Math.sin(2 * PI * (t - T5RUN) / 0.733) }, t);
      out += drawLayered(girl, s.pose, at) + bag;
    }
    return out;
  }, DIP5);
}

// ------------------------------------------------------------------------------------------------ shot 6
function draw6(t, x) {
  const view = KW.viewAt(t, beats(x)), gx = lerp(2200, 2740, clamp((t - x.t0) / (x.t1 - x.t0)));
  return frame(x, t, 6, view, { girl: [gx, 0] }, (S) => {
    const a = S.at.girl, k = a.k, s = play(t - x.t0 + 1.6, G_RUN6);
    // glance back after the far snip: head yaw -40 for 8 f from 11.65 (2 f in, 4 f hold, 2 f out), then ahead
    const g = smooth((t - 11.65) / (2 / 30)) * (1 - smooth((t - 11.65 - 6 / 30) / (2 / 30)));
    const pose = { ...s.pose, head: { ...(s.pose.head ?? {}), yaw: (s.pose.head?.yaw ?? 0) - 40 * g } };
    const at = { x: a.x - travelPx(s, k), y: a.y, k, yaw: s.yaw, on: "floor" };
    const gh = headOf(probe(() => drawLayered(girl, pose, at)), "girl");
    x.face(gh.head[0], gh.head[1], 60);
    const bag = KP.prop("candyBag", gh.head[0], gh.head[1] + 1.05 * k, k / 25.5, { state: "strap", n: 9, rot: 8 * Math.sin(2 * PI * (t - x.t0 + 1.6) / 0.733) }, t);
    return drawLayered(girl, pose, at) + bag;
  });
}

export const shots = [{ shot: 4, draw: draw4 }, { shot: 5, draw: draw5 }, { shot: 6, draw: draw6 }];

// Kuchisake-onna, board slice p2b = shots 16-18 (SHOT-SPEC-P2.md lines 73-132 + SHOT-SPEC-P1 rules; builder 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
//   16 street A-SHADOW (KS): the girl runs past the lens, her shadow sweeps past her feet.   17 box P-OUT (KB): slam, coin, dial; the woman at the corner, head tilted, snaps upright.
//   18 box P-CLOSE (KB): the girl, receiver at her ear: "Grandma! She's here!".
// Frame order: street  S.back -> shadow -> people -> S.mid -> S.front -> S.light -> grade;  box  S.back -> woman beyond -> S.mid -> girl inside -> S.glass -> S.front -> S.light -> grade.
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import * as KS from "../../../../tools/svg2d/lib/legend-kuchi-street.mjs";
import * as KB from "../../../../tools/svg2d/lib/legend-kuchi-box.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const R2D = 180 / Math.PI;

const girlL = preset("girl-school", { owner: "girl", cheek: "left" });
const her = KC.kuchi();
const GA = actor(girlL, { dir: 1 });
const G_RUN = GA.run(4), G_STAND = GA.stand(0.61), G_REACH = GA.reach(2.6), G_IDLE = GA.stand(3);

let LCACHE = null;
const lightOf = (x) => (LCACHE ??= KW.light(x.T));
// head screen position of an owner from a throw-away draw (the head log)
function headOf(owner, fn) {
  const prev = globalThis.__HEADLOG; globalThis.__HEADLOG = [];
  fn(); const h = globalThis.__HEADLOG.find((e) => e.owner === owner); globalThis.__HEADLOG = prev; return h;
}
const wrap = (S, t, seed) => S.light + LK.grade() + LK.vignette() + LK.grain(seed);
function begin(n, t, x) {
  resetIds(); LK.resetIds(); KP.resetIds();
  const th = LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0)); LK.mood(th); return th;
}

// ------------------------------------------------------------------------------------------------ shot 16
const L3 = [5000, -130, 460], HEAD_H = 186;
function draw16(t, x) {
  const th = begin(16, t, x), L = lightOf(x), u = t - x.t0;
  const view = KW.view("A-SHADOW", { cy: 1230 });
  const S = KS.street(null, t, { view, shot: 16, threat: th, lights: L });
  // woman: a glide, no cycle
  const wx = 5500 + 118 * u, wp = S.cam.project([wx, 10, 0]), wk = S.k(wx, 10);
  // shadow tip: L3 + (head - L3) * 460 / (460 - 186), on the ground
  const f = L3[2] / (L3[2] - HEAD_H), tx = L3[0] + (wx - L3[0]) * f, ty = L3[1] + (10 - L3[1]) * f, tp = S.cam.project([tx, ty, 0]);
  const dx = tp.x - wp.x, dy = tp.y - wp.y, ang = Math.atan2(dy, dx) * R2D, len = Math.hypot(dx, dy) / (7.8 * wk);
  const open = KC.snips(t, [32.20, 32.75, 33.30]);
  let svg = S.back;
  svg += KC.shadow(her, t, { x: wp.x, y: wp.y, k: wk }, { ang, len, flat: 0.9, open, dir: 1 });
  // the woman (idle frozen except hair; shears snip with the cues)
  const s = KC.stand(her, u, { yaw: 0, carry: "out", open });
  const st = { ...s.st, hem: 0.12, lag: [0, 0.2], shears: s.st.shears ? { ...s.st.shears, open } : null };
  svg += KC.draw(her, s.pose, { x: wp.x, y: wp.y, k: wk, yaw: s.yaw, on: "floor" }, st);
  x.face(KC.last.head[0], KC.last.head[1], 0.4 * wk);
  // the girl: feet (5900, 60) -> (6080, -110) over 31.51 -> 32.60, drawn while on frame, k <= 125
  const gu = clamp((t - 31.51) / (32.60 - 31.51)), gx = lerp(5900, 6080, gu), gy = lerp(60, -110, gu);
  const gp = S.cam.project([gx, gy, 0]), gk = S.k(gx, gy);
  if (gk <= 125 && gp.x > -150 && gp.x < 1230 && gp.y < 2100) {
    const g = play(t - 31.51 + 1.6, G_RUN), pose = { ...g.pose, expr: "fear" };
    const gat = { x: gp.x, y: gp.y, k: gk, yaw: g.yaw, on: "floor" };
    const h = headOf("girl", () => drawLayered(girlL, pose, gat));
    svg += drawLayered(girlL, pose, gat);
    if (h) x.face(h.head[0], h.head[1], 0.5 * gk);
  }
  return svg + S.mid + S.front + wrap(S, t, Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 17
function draw17(t, x) {
  const th = begin(17, t, x), L = lightOf(x);
  const door = t < 34.05 ? 0.6 * (1 - clamp((t - 33.89) / (34.05 - 33.89))) : 0;
  const S = KB.box(null, t, { view: "P-OUT", door, receiver: 0, fog: 0, light: L, threat: th });
  const spot = KW.PLAN.SPOTS.she17, wp = S.cam.project([spot[0], spot[1], 0]), wk = S.k(spot[0], spot[1]);
  // woman beyond the box: tilt held, snaps upright at 36.20 in 5 f
  const tt = t < 36.20 ? 1.5 : Math.max(0, 0.167 - (t - 36.20));
  const s = KC.tilt(her, tt, { side: -1, yaw: 0, carry: "low" });
  const st = { ...s.st, face: 3, mask: 1 };
  const woman = KC.draw(her, s.pose, { x: wp.x, y: wp.y, k: wk, yaw: 0, on: "floor" }, st);
  x.face(KC.last.head[0], KC.last.head[1], 0.4 * wk);
  // girl inside: slam, then stand, reach to the phone (coin 34.95, dial 35.40)
  const gi = S.at.girlInside, g = play(t - 33.89, G_STAND, G_REACH), pose = { ...g.pose, expr: "fear" };
  const gat = { x: gi.x, y: gi.y, k: gi.khh, yaw: 90, on: "floor" };
  const girl = drawLayered(girlL, pose, gat);
  return S.back + woman + S.mid + girl + S.glass + S.front + wrap(S, t, Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 18
function draw18(t, x) {
  const th = begin(18, t, x), L = lightOf(x), u = t - x.t0;
  const S = KB.box(null, t, { view: "P-CLOSE", receiver: 1, door: 0, light: L, threat: th });
  const gi = S.at.girlInside, g = play(u + 0.4, G_IDLE), tk = x.talk("L13", t);
  const sob = 1.6, down = clamp((t - 38.88) / 0.25);   // after the last word her eyes go down
  const pose = { ...g.pose, breathAmp: (g.pose.breathAmp ?? 0.05) * sob,
    blink: t >= 38.95 && t < 39.04 ? Math.sin(Math.PI * (t - 38.95) / 0.09) : (g.pose.blink ?? 0),
    head: { ...(g.pose.head ?? {}), nod: (g.pose.head?.nod ?? 0) + 10 * down },
    expr: tk > 0.03 ? { state: "talk", talk: tk, look: -0.3 } : { state: "fear", look: down > 0 ? 0 : -0.3 } };
  const gat = { x: gi.x, y: gi.y, k: 459, yaw: 35, on: "floor" };
  const h = headOf("girl", () => drawLayered(girlL, pose, gat));
  const girl = drawLayered(girlL, pose, gat);
  if (h) x.face(h.head[0], h.head[1], 0.5 * 459);
  return S.back + S.mid + girl + S.glass + S.front + wrap(S, t, Math.round(t * 30));
}

export const shots = [{ shot: 16, draw: draw16 }, { shot: 17, draw: draw17 }, { shot: 18, draw: draw18 }];

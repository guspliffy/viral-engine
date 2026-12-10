// Kuchisake-onna, board slice p1d = shots 10-12 (SHOT-SPEC-P1.md lines 8-78 + 260-317; 10 Dec 2026). Exports shots = [{ shot, draw(t, x) }].
// 10 (18.36-20.30) A-TALL: she stands up, one hand to the mask top.  11 (20.30-22.26) A-UNMASK: the mask slides down, "Even like this?".
// 12 (22.26-26.01) A-BLADES: the open shears at the girl's mouth corner, SNIP on "no".
// Frame order (street): S.back -> people / creature -> S.mid -> S.front -> S.light -> LK.grade() -> LK.vignette() -> LK.grain(frame).
// The woman is placed by her HEAD CENTRE (KC.atForHead) on the projected plan point of her head, so the low camera's perspective is the set's.
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KS from "../../../../tools/svg2d/lib/legend-kuchi-street.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const F30 = 1 / 30;
// a blink: 0 -> 1 -> 0 over 5 frames starting at t0 (the lids close in 2 f, open in 3 f)
const blinkAt = (t, t0) => { const f = (t - t0) / F30; return f < 0 || f >= 5 ? 0 : f < 2 ? f / 2 : 1 - (f - 2) / 3; };

const her = KC.kuchi();
const girlL = preset("girl-school", { owner: "girl", cheek: "left" });
const GA = actor(girlL, { dir: -1 }), G_STAND = GA.stand(4);
let LIGHT = null;

// the frame: set, then people(S) between S.back and S.mid
function frame(x, t, view, people) {
  resetIds(); LK.resetIds(); KP.resetIds();
  const th = LK.shotThreat(x.shot, (t - x.t0) / (x.t1 - x.t0));
  LK.mood(th);
  LIGHT = LIGHT ?? KW.light(x.T);
  const S = KS.street(null, t, { view, shot: x.shot, threat: th, lights: LIGHT });
  const mid = people(S);
  return S.back + mid + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
}
// where her head centre (7.3 hh up) lands on screen at this view, and the stock k there
function headAnchor(S) {
  const p = S.cam.project([5000, -47, 7.3 * 25.5]);
  return { px: [p.x, p.y], k: 25.5 * p.s };
}

// ------------------------------------------------------------------------------------------------ shot 10
function draw10(t, x) {
  const u = x.u, view = KW.view("A-TALL");
  return frame(x, t, view, (S) => {
    const h = headAnchor(S);
    let s;
    if (u < 0.90) {
      s = KC.stand(her, u, { yaw: 35, carry: "low", hand: "L" });   // hand "L": the shears stay in the SAME (far) hand the unmask move keeps them in (the default near hand swapped hands at 19.26)
      s.st = { ...s.st, hem: KC.hemSwing(u), lag: [0, 0.35 * (1 - ease(u / 0.4))] };
    } else {
      // hand to the cheek in 10 f, thumb on the mask top at 19.59, then FROZEN at 10 f; hair sway and blink keep going
      s = KC.unmask(her, Math.min(u - 0.90, 10 * F30), { dir: 1, carry: "low" });
      s.st = { ...s.st, sway: u * 1.9, blink: KC.stand(her, u, { yaw: 35 }).st.blink };
    }
    const at = KC.atForHead(her, s.pose, { k: h.k, yaw: s.yaw, on: "floor" }, h.px);
    return KC.draw(her, s.pose, at, s.st);
  });
}

// ------------------------------------------------------------------------------------------------ shot 11
function draw11(t, x) {
  const view = KW.view("A-UNMASK", { F: 2800, cy: 1075 });
  return frame(x, t, view, (S) => {
    const h = headAnchor(S), tk = x.talk("L07", t);
    // FIX-1 Sol 7: the glove keeps the hook until 20.37 (the loop taken by 20.38), then mask and grip go down TOGETHER in 6 f (0.2 s), done at 20.57 (koto stab)
    const s = KC.unmask(her, 10 * F30 + Math.max(0, t - 20.37) * (8 / 6), { dir: 1, carry: "low" });
    const st = { ...s.st, sway: (t - x.T[10]) * 1.9, blink: blinkAt(t, 22.10) };
    if (tk > 0.03) st.face = 3 + clamp(1.4 * tk);   // the slit opens (face 4) with each syllable of "Even like this?"
    else if (t >= 20.57) st.face = 3;               // the grin holds, mouth closed
    const at = KC.atForHead(her, s.pose, { k: h.k, yaw: s.yaw, on: "floor" }, h.px);
    const svg = KC.draw(her, s.pose, at, st);
    x.face(KC.last.head[0], KC.last.head[1], 60);
    return svg;
  });
}

// ------------------------------------------------------------------------------------------------ shot 12
const K12 = 636, HEAD12 = [671, 962];   // measured: the stock fear mouth corner (screen left) lands on (540, 1180); the spec head ~(600, 989) put it at (469, 1207)
function draw12(t, x) {
  const view = KW.view("A-BLADES", { cy: 1180 });
  return frame(x, t, view, () => {
    const gp = play(t, G_STAND);
    // FIX-1 Sol 4: flinch on the closure (25.65, 0.15 s): the head recoils 14 px away from the blades and tucks 5 deg, the lids squeeze shut
    const fw = Math.sin(Math.PI * clamp((t - 25.65) / 0.15)), blink = Math.max(blinkAt(t, 24.40), 0.95 * clamp(fw * 2));
    const pose0 = { ...gp.pose, expr: { state: "fear", look: -0.6, blink: 0 } };
    const pose = { ...gp.pose, head: { ...(gp.pose.head ?? {}), nod: (gp.pose.head?.nod ?? 0) + 5 * fw }, expr: { state: "fear", look: -0.6, blink } };
    // her head centre on the anchor: the stock pose is placed with a probe draw (unflinched), then moved by the measured offset
    const at0 = { x: 0, y: 0, k: K12, yaw: -35, on: "floor" };
    const prev = globalThis.__HEADLOG; globalThis.__HEADLOG = [];
    drawLayered(girlL, pose0, at0); const hd = globalThis.__HEADLOG.find((q) => q.owner === "girl"); globalThis.__HEADLOG = prev;
    const at = { ...at0, x: HEAD12[0] - hd.head[0] + 14 * fw, y: HEAD12[1] - hd.head[1] };
    const girl = drawLayered(girlL, pose, at);
    x.face(HEAD12[0], HEAD12[1], 60);
    // the open blades slide in from frame left (bows off frame), dir 22 deg down so the open upper blade stays at mouth level, not over the cheek / eye (Sol 14);
    // the closed tips register on the mouth corner (540, 1180): tip = grip + 560 px along dir 22: end grip (11, 970) -> tip (530, 1180)
    const e = ease((t - 22.40) / 1.20), c = ease((t - 23.60) / 1.60);
    const gx = lerp(-560, -34, e) + 45 * c, gy = lerp(1090, 970, e);
    const open = t < 25.55 ? 55 : KC.snip(t - 25.55);
    return girl + KC.shearsSvg([gx, gy], 22, 400, open);
  });
}

export const shots = [{ shot: 10, draw: draw10 }, { shot: 11, draw: draw11 }, { shot: 12, draw: draw12 }];

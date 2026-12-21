// S0b proof board: the flat scene composer (tools/svg2d/lib/legend-lusca-scene-flat.mjs) at the proof frames of its shots.
//   node storyboards/series/legend/lusca/proof/scene-flat.mjs table                    -> weight (KB) of every frame + mean luminance
//   node storyboards/series/legend/lusca/proof/scene-flat.mjs one <id> [out.png]       -> one 1080 x 1920 still (or the frame's svg with .svg)
//   node storyboards/series/legend/lusca/proof/scene-flat.mjs sheets                   -> sceneB-1.jpg, sceneB-2.jpg (5 x 2 frames) + sceneB-27.jpg
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/lusca/proof/scene-flat.mjs      (the board: every frame lives 0.5 s from its time)
// The frame table FRAMES is also the copyable example of every call: one `scene(x, t, {...})` per view.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as LU from "../../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as LP from "../../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import * as SEA from "../../../../../tools/svg2d/lib/legend-lusca-sea.mjs";
import * as K from "../../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { rope as ropeSvg } from "../../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { scene } from "../../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
import { preset } from "../../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds as stockReset } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import * as BM from "../../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
import { kitAt } from "../board.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "", SUBS = { on: false };
const { M, E } = LU, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const BOY = preset("boy-fisher", { owner: "boy" }), PAPA = preset("papa-fisher", { owner: "papa" }), aB = (d) => actor(BOY, { dir: d }), aP = (d) => actor(PAPA, { dir: d });
// a person for scene(): { person, state: (ctx) -> stock state with .at }
const who = (person, f) => ({ person, state: f });
// a standing / kneeling stock state placed on px (x, y = feet) at k, facing dir (+1 right, -1 left), seen at `yaw` deg, with an expression
const put = (A, clip, t, x, y, k, o = {}) => { const s = play(t, clip), expr = o.expr ?? s.pose.expr; return { ...s, pose: { ...s.pose, expr }, at: { x, y, k, yaw: o.yaw ?? s.yaw } }; };

// ------------------------------------------------------------------------------------------------ the proof frames
// { id, t (board s), what (the spec block it is judged against), draw: (x, t) -> svg }
export const FRAMES = [
  { id: "24", t: 57.2, what: "24 standing: waist-deep boy at STAND k 194, Papa left kneeling, milk, rope loose between", draw: (x, t) => {
    const u = x.u;
    return scene(x, t, {
      boy: who(BOY, (c) => { const [px, py] = c.feet(LP.PLACES.STAND); return put(aB(-1), aB(-1).stand(), 1.3, px, py, c.k([...LP.PLACES.STAND, 0]), { expr: "smile", yaw: -20 }); }),
      papa: who(PAPA, (c) => put(aP(1), aP(1).kneel(), 1.7, 195, 1450, 170, { expr: "calm", yaw: 35 })),
    });
  } },
  { id: "28", t: 66.0, what: "28 pull: boy left (yaw 60), Papa right, both hands on his forearm", draw: (x, t) => {
    const u = x.u;
    return scene(x, t, {
      boy: who(BOY, (c) => {
        const pa = BM.giveArm(aP(-1), u, { k: 150, x: 741, y: 1659, yaw: -35, hand: () => [560, 1230] });
        const s = BM.pullArm(aB(1), u, { k: 153, x: 326, y: 1669, yaw: 60, grab: () => pa.forearm.at(0.55), grab2: () => pa.forearm.at(0.8), lean: clamp((u - 0.5) / 0.8) });
        s.pose = { ...s.pose, expr: "tearful" }; return s;
      }),
      papa: who(PAPA, (c) => { const s = BM.giveArm(aP(-1), u, { k: 150, x: 741, y: 1659, yaw: -35, hand: () => [560, 1230] }); s.pose = { ...s.pose, expr: "calm" }; return s; }),
    });
  } },
];

// ------------------------------------------------------------------------------------------------ the board
const DUR_EACH = 0.5;
export const TIMELINE = FRAMES.map((f, i) => ({ id: "P" + f.id, at: i * DUR_EACH, end: (i + 1) * DUR_EACH }));
export const DUR = FRAMES.length * DUR_EACH;
export function frameSvg(i, dt = 0) {
  const F = FRAMES[i], t = F.t + dt; LU.resetIds(); stockReset(); const x = kitAt(t); x.mood();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LU.defs()}` + F.draw(x, t);
}
export function draw(time) { const i = Math.min(FRAMES.length - 1, Math.floor(time / DUR_EACH)); return frameSvg(i, time - i * DUR_EACH) + "</svg>"; }

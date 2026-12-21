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
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import * as BM from "../../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
import { kitAt } from "../board.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "", SUBS = { on: false };
const { M, E, n } = LU, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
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

  // ---- UNDER: shot 7, the hand drags the rope down (K.dragOff), the boat's underside at the top; shot 13, the forest (K.forest) laid on the keel line
  { id: "7", t: 11.8, what: "7 drag: hull top, hand k 124 round the rope going down, rope whipping after it, anchor below", draw: (x, t) => {
    const u = x.u;
    return scene(x, t, { boat: true, lusca: (c) => {
      const r = K.dragOff(u, { target: [540, 912], root: [540, 2150], dir: -90, k: 124, t0: 0.25, dur: 1.1, state: "rope", seed: 6, owner: "lusca.drag", via: [[600, 1500]] }), a = (r.pts.dir ?? -90) * Math.PI / 180, p = r.at, d = [Math.cos(a), Math.sin(a)];
      const tail = [p[0] - d[0] * 520 * (0.4 + 0.6 * sm(1 - (u - 0.25) / 1.2)), clamp(p[1] - 520, 640, 2000)];
      const rope = ropeSvg([p, [lerp(p[0], tail[0], 0.5) + 36 * Math.sin(u * 6), lerp(p[1], tail[1], 0.5)], tail], "cutEnd", t, { k: 124, seed: 3 }) + ropeSvg([p, [p[0] + 6, p[1] + 150]], "slack", t, { k: 124 })
        + `<path d="M${p[0] - 24},${p[1] + 150}h48l-8,40h-32z" fill="${M.ink}" stroke="${E.ink}" stroke-width="3"/>`;
      return { back: r.back, mid: rope, over: r.front };
    } });
  } },
  { id: "13", t: 29.5, what: "13 forest: hull from below, 8 arms with palms on the keel band, two new hands arriving", draw: (x, t) => {
    const u = x.u;
    return scene(x, t, { boat: true, lusca: (c) => {
      const line = [-120, -80, -40, 0, 40, 80, 120].map((X) => { const q = c.b.at("keel", X); return [q.x, q.y + 6]; });
      return { front: K.forest(line, u, { k: 112, n: 8, times: [-2, -2, -2, -2, -2, -2, 1.0, 1.4] }).svg };
    } });
  } },
  // ---- RIM: shot 20B (the leap), 21 (the claw). The boat stands on its end (x.pose), hands on both gunwales (K.rim), people in the air / prone on the bared lip
  { id: "20B", t: 48.3, what: "20B leap: bow up over the lip (pitch -62), pale hands on both gunwales, Papa + boy in the air between bow and sand", draw: (x, t) => {
    const u = x.u, s = clamp((t - 47.8) / 0.9), fly = (x0, y0, x1, y1, lift) => ({ x: lerp(x0, x1, s), y: lerp(y0, y1, s) - lift * Math.sin(Math.PI * Math.pow(s, 0.7)) });
    const papa = fly(550, 700, 720, 1240, 190), boy = fly(640, 740, 830, 1255, 150), A = aP(1), Ab = aB(1);
    const run = (AA, P, o) => who(P, () => put(AA, AA.run(), 0.2, o.x, o.y + 3.1 * o.k, o.k, { expr: o.expr, yaw: 60 }));
    const lean = (person, pose, at2) => `<g transform="rotate(12 ${n(at2.x)} ${n(at2.y - 3 * at2.k)})">${drawLayered(person, pose, at2)}</g>`;
    const line = (c, side) => [-180, -120, -60, 0, 60, 120, 180].map((X) => { const q = c.b.at(side, X); return [q.x, q.y]; });
    return scene(x, t, {
      boat: true, shake: 4,
      extra: (c) => ({ back: K.rim(line(c, "gunFar"), [-3, -3], u, { k: 88, view: "in", at: [0.3, 0.6], seed: 9, deep: 11 }).svg }),
      lusca: (c) => { const r = K.rim(line(c, "gunNear"), [-3, -3], u, { k: 88, view: "out", at: [0.3, 0.6], seed: 4, deep: 11 }); return { over: r.back, front: r.front }; },
      papa: { ...run(A, PAPA, { ...papa, k: 90, expr: "scream" }), drawn: lean },
      boy: { ...run(Ab, BOY, { ...boy, k: 90, expr: "fear" }), drawn: lean },
      rope: false,
    });
  } },
  { id: "21", t: 50.0, what: "21 claw: both prone on the bared lip clawing right, boat sunk to its lantern a hand behind their heels, run-off water", draw: (x, t) => {
    const u = x.u, claw = (A, P, feet, k, o) => who(P, (c) => { const [fx, fy] = c.pt(feet); const s = BM.clawSand(A, u, { k, x: fx + 2.6 * k, y: fy, face: 1, reach: 0.3, slip: 30, slipAt: 1.0, expr: o.expr }); return s; });
    return scene(x, t, {
      boat: true, shake: lerp(9, 3, clamp(u / 2.4)),
      papa: { ...claw(aP(1), PAPA, [712, 40, -20], 100, { expr: "fear" }), drawn: (person, pose, at, st) => BM.drawClaw(person, st), mode: "dry" },
      boy: { ...claw(aB(1), BOY, [730, 85, -20], 111, { expr: "fear" }), drawn: (person, pose, at, st) => BM.drawClaw(person, st), mode: "dry" },
      rope: false,
    });
  } },
  // ---- SHAFT: shot 22 (the light falls, walls, the eye), 23 is the same call with x.lantern -> 0
  ...[["22A", 52.0], ["22", 53.9]].map(([id, tt]) => ({ id, t: tt, what: id === "22A" ? "22A shaft: the lantern falls past the rings, empty boat a third size, walls' hands turn after it" : "22 the eye open under the light, boat's splinter above its lid", draw: (x, t) => {
    const u = x.u, d = (() => { const ks = x.TIM.sets.shaft_d; for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], (t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])); return ks[ks.length - 1][1]; })();
    const sh = SEA.shaft(d, t, { light: x.lantern }), off = LP.boatPoint([178, 0, 135], { pitch: -70 }), pose = { x: sh.plan[0] - off[0], y: sh.plan[1] - off[1], h: sh.plan[2] - off[2], yaw: 40 * u / 3.2, pitch: -70, roll: 0 };
    const w = K.walls(u, { light: [sh.x, sh.y], lit: x.lantern, n: 20, far: 44, seed: 3 }), open = sm((u - 2.0) / 0.47);
    return scene(x, t, { boat: { pose, opts: { cargo: false } }, extra: { back: w.back + (open > 0 ? K.eye(open, u, { at: [540, 1500], w: 480, light: 0.95 * x.lantern }).svg : "") }, lusca: () => ({ front: w.front }) });
  } })),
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

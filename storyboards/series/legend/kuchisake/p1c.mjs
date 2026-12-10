// Kuchisake-onna, board slice p1c = shots 7-9 (SHOT-SPEC-P1.md lines 8-78 + 199-259, 10 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Frame order (street): S.back -> people / creature -> S.mid -> S.front -> S.light -> LK.grade() -> LK.vignette() -> LK.grain(frame).
// Shot 7 A-BACK: girl back 3/4 panting under L3, head turns back; the far mask waits in the L4 pool. Shot 8 A-FRONT: bent woman, open blades at the girl's lip.
// Shot 9 A-WALL: the woman's POV, girl at the wall says "yes"; the CLICK at 17.70 is sound only (FIX-1: the candy is in her left cheek all video, no cheek swap).
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KS from "../../../../tools/svg2d/lib/legend-kuchi-street.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const girl = preset("girl-school", { owner: "girl", cheek: "left" });   // FIX-1: candyCheek is anatomical now: the candy sits in her own LEFT cheek, one side all video (no swap)
const her = KC.kuchi();
const GA = (p, dir) => actor(p, { dir });
const G7 = GA(girl, 1).stand(9), G8 = GA(girl, -1).stand(4), G9 = GA(girl, 1).lookUp(2.4);

let LT = null;
const light = (x) => (LT ??= KW.light(x.T));

// run fn with the head log open; returns the logged heads (the caller's log stays untouched)
function probe(fn) { const prev = globalThis.__HEADLOG; globalThis.__HEADLOG = []; fn(); const h = globalThis.__HEADLOG; globalThis.__HEADLOG = prev; return h; }
const headOf = (heads, owner) => heads.find((h) => h.owner === owner);

// the frame: mood first (same threat to the set), then the set call order of the lib header
function frame(x, t, n, view, people) {
  resetIds(); LK.resetIds(); KP.resetIds();
  const th = LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0));
  LK.mood(th);
  const S = KS.street(null, t, { view, shot: n, threat: th, lights: light(x) });
  const mid = people(S);
  return S.back + mid + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 7
function draw7(t, x) {
  const view = "A-BACK";
  return frame(x, t, 7, view, (S) => {
    const gat = { x: S.at.girl7.x, y: S.at.girl7.y, k: S.at.girl7.k, yaw: 160, on: "floor" };
    // girl: stand idle, tc = t + 4.0, panting breath x 1.8; head back toward the lens 13.20-13.65; look away until then
    const s = play(t + 4.0, G7), p = s.pose, turn = smooth((t - 13.20) / 0.25);
    const pose = { ...p, breathAmp: (p.breathAmp ?? 0.05) * 1.8, breathSh: (p.breathSh ?? 0.05) * 1.8, twist: (p.twist ?? 0) + TW7 * smooth((t - 13.05) / 0.30), head: { ...p.head, yaw: 130 * turn },
      expr: turn > 0.02 ? { state: "fear", look: -0.3 } : { state: "calm", look: 0 } };
    // the head lands on the design anchor (818, 1110) with the head still straight (a fixed probe, so only the head moves in the turn)
    const h0 = headOf(probe(() => drawLayered(girl, { ...pose, head: { ...p.head, yaw: 0 } }, gat)), "girl");
    gat.x += 818 - h0.head[0]; gat.y += 1110 - h0.head[1];
    const gs = drawLayered(girl, pose, gat);
    const gh = headOf(probe(() => drawLayered(girl, pose, gat)), "girl");
    if (gh) x.face(gh.head[0], gh.head[1], 60);
    // woman: far, upright, faces the lens, hem swing 6 f after the stop; nothing else
    const sh = KC.stand(her, x.u, { yaw: 0, carry: "down" });
    const wat = { x: S.at.she7.x, y: S.at.she7.y, k: S.at.she7.k, yaw: sh.yaw, on: "floor" };
    const ws = KC.draw(her, sh.pose, wat, { ...sh.st, face: 1, hem: KC.hemSwing(x.u), look: 0 });
    // candy bag on the strap, still (rot 0 after 13.0): hangs from the girl's far shoulder in the back view
    const k = gat.k, bag = gh ? KP.prop("candyBag", h0.head[0] + BAG7[0] * k, h0.head[1] + BAG7[1] * k, k / 25.5, { state: "strap", n: 6, rot: t < 13.0 ? 6 * (13.0 - t) : 0 }) : "";
    return ws + gs + bag;
  });
}
const TW7 = 25;   // shoulder shift (deg) that leads the head turn
const BAG7 = [-0.5, 1.0];   // strap origin from the head centre in hh (back 3/4 view): near shoulder top

// ------------------------------------------------------------------------------------------------ shot 8
const SH8 = { dir: -35, open: 55 };
function draw8(t, x) {
  const view = KW.view("A-FRONT", { cy: 980 });
  return frame(x, t, 8, view, (S) => {
    const k = 459, mk = KW.anchor(view, "mask8");   // mask 360,980 (calc)
    // woman: fully bent, shears low carry, side view yaw 90, head centre 0.12 hh above the mask point
    const b = KC.bend(her, 9, { dir: 1, u: 1, carry: "low" });
    const wat = KC.atForHead(her, b.pose, { k, yaw: b.yaw, on: "floor" }, [mk.x + 60, mk.y - 0.12 * k]);
    const st = { ...b.st, face: 1, jaw: 0.35 * x.talk("L05", t), shears: null };   // FIX-1 13: the lib's bend + carry "low" now holds the shears at the back (grip -647,1100: off frame), so they are drawn loose below (BLOCKED note in the report)
    const ws = KC.draw(her, b.pose, wat, st);
    const wl = KC.last;
    // girl: profile facing screen left, still stand, fear, no other move
    const gp = play(t, G8).pose, pose = { ...gp, expr: { state: "fear", look: 0 } };
    const gat = { x: S.at.girl8.x, y: S.at.girl8.y, k: S.at.girl8.k, yaw: -90, on: "floor" };
    const gs = drawLayered(girl, pose, gat);
    const gh = headOf(probe(() => drawLayered(girl, pose, gat)), "girl");
    x.face(wl.head[0], wl.head[1], 60); if (gh) x.face(gh.head[0], gh.head[1], 60);
    globalThis.__P1C = { woman: wl, girl: gh, wat, gat };
    // FIX-1 13: loose open shears, the upper blade's tip 25 px short of the girl's lip (lip = head centre -0.30 k, +0.32 k), blades pointing up-right at the girl
    const gk = gat.k, lip = gh ? [gh.head[0] - 0.30 * gk, gh.head[1] + 0.32 * gk] : [637, 1024];
    const D = SH8.dir, upA = (D - SH8.open / 2) * Math.PI / 180, a0 = D * Math.PI / 180, tip = [lip[0] - 25 * Math.cos(a0), lip[1] - 25 * Math.sin(a0)];
    const piv = [tip[0] - 0.95 * gk * Math.cos(upA), tip[1] - 0.95 * gk * Math.sin(upA)], grip = [piv[0] - 0.44 * gk * Math.cos(a0), piv[1] - 0.44 * gk * Math.sin(a0)];
    return ws + gs + KC.shearsSvg(grip, D, gk, SH8.open);
  });
}

// ------------------------------------------------------------------------------------------------ shot 9
function draw9(t, x) {
  const view = KW.view("A-WALL", { cy: 1110 });
  return frame(x, t, 9, view, (S) => {
    const s = play(t - 16.86 + 0.6, G9), tk = x.talk("L06", t);
    const pose = { ...s.pose, expr: tk > 0.03 ? { state: "talk", talk: tk } : { state: "lookUp", up: 1 } };
    // FIX-1 D6: figure 20 % bigger (k x 1.2), her head centre kept where it was (head y >= 700, caption band)
    const gat = { x: S.at.girl9.x, y: S.at.girl9.y, k: S.at.girl9.k, yaw: 0, on: "floor" };
    const hOld = headOf(probe(() => drawLayered(girl, pose, gat)), "girl");
    gat.k *= 1.2;
    const hNew = headOf(probe(() => drawLayered(girl, pose, gat)), "girl");
    gat.x += hOld.head[0] - hNew.head[0]; gat.y += hOld.head[1] - hNew.head[1];
    const gs = drawLayered(girl, pose, gat);
    const gh = headOf(probe(() => drawLayered(girl, pose, gat)), "girl");
    if (gh) x.face(gh.head[0], gh.head[1], 60);
    // her POV: open shears point into frame from the bottom right edge, closing in 55 -> 40
    const open = lerp(55, 40, smooth(x.u / (x.t1 - x.t0)));
    return gs + KC.shearsSvg([940, 1860], -125, 300, open);
  });
}

export const shots = [{ shot: 7, draw: draw7 }, { shot: 8, draw: draw8 }, { shot: 9, draw: draw9 }];

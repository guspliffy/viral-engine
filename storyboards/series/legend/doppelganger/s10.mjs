// The Doppelgaenger, slice s10: shots 22, 23, 24. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
import * as FR from "../../../../tools/svg2d/lib/legend-dg-frost.mjs";
import { girlCol } from "../../../../tools/svg2d/lib/folklore/cast/dg-girl.mjs";
const { LD, SC, MI, lin, seg, track, exprs, head, punch, cam, G, Ma, at } = SH;
const D = {};
// ---------------------------------------------------------------- shot 22
const a22 = (t, x) => { const V = cam("PAST-ELBOW", t, x, { z: 1.05, at: [600, 900], to: 78.95 }), s = x.cues.smile;
  return SC.scene(V, t, { die: x.die, door: 98, snowIn: 0.4, wreath: false, cast: [
    G(at("dg", -22, 330, 0, -8), "handUp", (p) => ({ st: { turn: 0, near: { pose: "relax", at: [p.x - 0.55 * p.k, p.y - 1.95 * p.k] }, up: 0.35 + 0.65 * lin(t, 77.35, 26) }, head: head(t, { yaw: 8, look: (q) => track(q, [-0.4, 0.1], [77.5, [0.35, 0.2], 5]), expr: (q) => ({ from: "cold", to: "trueSmile", u: seg(q, s, 24) }) }) })),
    Ma(at("mama", track(t, 96, [77.3, 70, 50]), 392, 188), "offer", { st: { u: lin(t, 77.27, 18), step: lin(t, 77.3, 50), shawl: "none" } }) ] }); };
const b22 = (t, x) => { const p = [540, 900], V = cam("SWAP-ROOM", t, x, { z: 1.03, at: p, from: 78.95 });
  return SC.scene(V, t, { die: x.die, wreath: { at: [47, 48, 80] }, pane: false, cast: [ SH.palmActor(V, { p, k: 330, t, press: 0, left: { up: 0.8 + 0.06 * lin(t, 78.95, 30), gap: 1.12, head: { expr: "trueSmile", look: [0.9, 0.1] } }, right: { colours: MI.emberLit(girlCol(0), 0.08), up: 0.75 * lin(t, 79.05, 30), gap: 1.12 + 0.5 * (1 - lin(t, 79.0, 28)), head: head(t, { expr: (q) => exprs(q, "fear", [79.2, "wonder", 14]), look: (q) => track(q, [-0.9, -0.1], [79.3, [-0.8, 0.6], 5]) }) } })] }); };
D[22] = (t, x) => t < 78.95 ? a22(t, x) : b22(t, x);

// ---------------------------------------------------------------- shot 23
const die23 = (t, x) => SC.scene(cam(punch("WREATH", 1.9, [780, 1010], [540, 1040]), t, x, { z: 1 }), t, { die: x.die, wreath: { lean: 1 }, room: { chair: false }, cast: [] });
D[23] = (t, x) => { if (t >= 80.36 && t < 80.93) return die23(t, x); const p = [540, 980], c = x.cues, V = cam(punch("SWAP-ROOM", 1.25, [540, 760], [540, 800]), t, x, { z: 1.05, at: p, drift: 0 });
  return SC.scene(V, t, { die: x.die, wreath: { at: [47, 48, 80] }, pane: false, cast: [ SH.palmActor(V, { p, k: 470, t, press: seg(t, c.palms_meet, 5), lit: { u: lin(t, 80.95, 14), w: 470, h: 1900 },
    left: { up: 0.86 + 0.14 * lin(t, c.palms_meet - 0.1, 4), head: { expr: "trueSmile", look: [0.9, 0.1] } }, right: { up: 0.8 + 0.2 * lin(t, c.palms_meet - 0.1, 4), head: head(t, { expr: (q) => exprs(q, "wonder", [c.warm_runs, "fear", 10]), look: (q) => track(q, [-0.9, 0.3], [c.flame4_dies + 0.1, [-0.9, 0], 4]) }) } })] }); };

// ---------------------------------------------------------------- shot 24
D[24] = (t, x) => { const p = [540, 960], c = x.cues, V = cam(punch("SWAP-ROOM", 2.0, [540, 760], [540, 800]), t, x, { z: 1.04, at: p, drift: 0 }), F = FR.frostClose({ x: 540, y: 900, k: 640 }, "edge", lin(t, c.frost_closes, 24), { sides: [0.3, 0.6], size: 0.85 });
  return SC.scene(V, t, { die: x.die, wreath: false, pane: false, over: F.front, cast: [ SH.palmActor(V, { p, k: 900, t, press: 1 - lin(t, c.palm_leaves - 0.05, 4), mid: F.back,
    left: { colours: MI.emberLit(girlCol(1), 0.14), up: 1 - 0.12 * lin(t, c.palm_leaves, 14), x: p[0] - 900 * (1 + 1.1 * seg(t, c.palm_leaves + 0.05, 17)), head: { expr: "trueSmile", look: [0.8, 0.3] } }, right: { colours: LD.person(girlCol(0), "out"), head: { expr: "fear", look: [-0.9, 0.4] } } })] }); };

export const shots = [{ shot: 22, draw: D[22] }, { shot: 23, draw: D[23] }, { shot: 24, draw: D[24] }];

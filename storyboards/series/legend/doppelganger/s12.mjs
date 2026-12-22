// The Doppelgaenger, slice s12: shots 27, 28. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
import { girlBody, girlCol } from "../../../../tools/svg2d/lib/folklore/cast/dg-girl.mjs";
import { girlHead } from "../../../../tools/svg2d/lib/folklore/cast/dg-heads.mjs";
import { hug28 } from "../../../../tools/svg2d/lib/folklore/cast/dg-parents.mjs";
const { DW, LD, SC, MI, DP, lin, seg, track, exprs, head, hits, view, punch, cam, Pa, at } = SH;
const D = {};
// ---------------------------------------------------------------- shot 27
const a27 = (t, x) => { const c = x.cues.candle_lit, V = cam("CANDLE-ON", t, x, { z: 1.03, to: 90.85 });
  return SC.scene(V, t, { die: x.die, wreath: false, mirror: "off", room: { lamp: [150, 128, 105] }, cast: [ Pa(at("papa", 150, 120, 60), "light", { st: { u: lin(t, c - 0.35, 14), flame: seg(t, c, 8) }, head: head(t, { expr: "reliefCry", look: (q) => track(q, [0, 0.8], [90.45, [0.8, 0.4], 5]) }) }) ] }); };
const hugActor = (t, V, o, d = [-0.2, -0.13, 0.9]) => ({ spot: "mama28", shadow: false, draw: (p) => hug28({ x: p.x + d[0] * p.k, y: p.y + d[1] * p.k, k: p.k * d[2], t, ...o, colours: { mama: SH.mamaCol(), girl: LD.person(girlCol(1), "in") } }).svg });
const b27 = (t, x) => { const V = cam(view("BENCH", { cy: 330 }), t, x, { z: 1.05, at: [540, 1000], from: 90.85 });
  return SC.scene(V, t, { die: x.die, wreath: false, mirror: "off", room: { lamp: [212, 40, 70] }, cast: [ hugActor(t, V, { rock: 1.6 * Math.sin((t - 90.8) * 2.6), rise: 0, turn: 0, girl: { expr: { name: "calm", open: 0.1, low: 0.5 }, blink: 0 }, mama: { talk: x.talk("L25", t) } }) ],
    over: () => DP.candle({ x: 860, y: 1000, k: 13, lit: 1, t }).svg }); };
D[27] = (t, x) => t < 90.85 ? a27(t, x) : b27(t, x);

// ---------------------------------------------------------------- shot 28
D[28] = (t, x) => { const V = cam(punch("BENCH", 1.15, [540, 460], [540, 500]), t, x, { z: 1.06, at: [540, 640], drift: 2 }), m = DW.MIRROR_AT[28], B = hits(t, x.cues.blows, 1), last = [...x.cues.blows].reverse().find((c) => t >= c - 0.24) ?? 1e9;
  const klara = (P) => { const k = P.k, w = 1 - B.hit, X = P.x - 0.16 * k, b = girlBody("mirrorBeat", { x: X, y: P.y + 0.65 * k, k, t, beat: B.hit, colours: LD.person(girlCol(0), 0.35), near: { grip: [P.palmL[0] - 10 * w, P.palmL[1] + 26 * w] }, far: { grip: [P.palmR[0] + 10 * w, P.palmR[1] + 26 * w] } });
    const h = girlHead({ ...b.at.headAt, colours: LD.person(girlCol(0), 0.35), t, seed: 3, blink: 0, ...head(t, { expr: (q) => exprs(q, "fear", [94.6, "shout", 10]), look: (q) => track(q, [0, 0.7], [95.2, [0, 0.2], 6]), talk: (q) => 0.75 * seg(q, 94.7, 8) + 0.2 * B.hit }) }); return { under: h.back + b.back + b.front + h.front, hands: b.hands }; };
  const inside = (V2, near) => SC.scene(V2, t, { die: x.die, door: 0, wreath: false, mirror: "off", snow: false, room: { lamp: [212, 40, 70] }, cast: [], over: () => SC.mama(DW.place(V2, "mama28"), "kneelEmpty", { st: { sink: lin(t, 93, 60) }, head: { expr: "relief" } }) }, { near: near + 45 });
  const mir = () => MI.behindGlass(V, m, { ...MI.GLASS28, pan: [232 * V.F / 3335, -545 * V.F / 3335], big: 0.78, dim: 0.12, frost: { grow: 1, right: 0.4 }, person: klara, inside, t: Math.min(t, last + 0.26), t0: last - 0.24 });
  return SC.scene(V, t, { die: x.die, wreath: false, mirror: "off", room: { lamp: [212, 40, 70] }, under: mir, cast: [ hugActor(t, V, { rock: 0.6 * Math.sin((t - 90.8) * 2.2) * (1 - seg(t, 93.4, 20)), rise: seg(t, 93.9, 24), turn: lin(t, x.cues.mama_turns, 24), girl: { look: [0, 0], blink: 0 } }, [-0.25, -2.0, 0.85]) ],
    over: () => DP.candle({ x: 930, y: 1250, k: 13, lit: 1, t }).svg }); };

export const shots = [{ shot: 27, draw: D[27] }, { shot: 28, draw: D[28] }];

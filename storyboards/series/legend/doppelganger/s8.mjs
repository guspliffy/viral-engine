// The Doppelgaenger, slice s8: shots 17, 18, 19. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
import * as OS from "../../../../tools/svg2d/lib/legend-dg-outside.mjs";
import { girlBody, girlCol } from "../../../../tools/svg2d/lib/folklore/cast/dg-girl.mjs";
import { holdHands } from "../../../../tools/svg2d/lib/folklore/cast/dg-parents.mjs";
const { DW, LD, SC, lin, seg, track, exprs, head, breath, view, punch, cam, G, Pa, at } = SH;
const D = {};
// ---------------------------------------------------------------- shot 17
const a17 = (t, x) => SC.scene(cam(punch("DOOR-FACE", 0.85, [540, 780], [540, 900]), t, x, { z: 1.02, to: 56.6 }), t, { die: x.die, door: 98, wreath: false, cast: [ G("dg16", "bustFront", (p) => ({ st: { y: p.y - 3.4 * p.k, turn: track(t, 0, [56.3, 1, 9]) }, head: head(t, { yaw: (q) => track(q, 0, [x.cues.turn_round - 0.1, 88, 9]), look: (q) => track(q, [0, 0.4], [56.15, [1, 0.4], 4]), expr: "stunned" }) }))] });
const b17 = (t, x) => { const V0 = SH.view("YARD"), u = seg(t, 56.6, 60), V = cam({ ...V0, C: [64 - 30 * u, 352 + 16 * u, 128 + 22 * u], pitch: 8 + 3 * u }, t, x, { z: 1.03, from: 56.6, to: 58.55 });
  return SC.scene(V, t, { die: x.die, door: 98, light: 0, wreath: false, cast: [ G(at("dg", -40, 340, 178, -8), "back", { st: { lean: 0.4 * breath(t), sway: track(t, 5, [56.6, 0, 20, 0.2]) }, head: head(t, { yaw: (q) => track(q, 170, [57.0, 186, 14], [57.9, 176, 14]), pitch: (q) => track(q, 0, [57.0, 12, 14]) }) })] }); };
const c17 = (t, x) => { const V = cam("BOOTS", t, x, { z: 1.05, at: [540, 1200], from: 58.55 }), s = at("dg", -58, 352, 180, -20);
  return SC.scene(V, t, { die: x.die, door: 98, out: { lit: 0.1 }, wreath: false, cast: [ { spot: s, shadow: false, draw: (p) => { const b = girlBody("hover", { x: p.x, y: p.y, k: p.k, t, colours: LD.person(girlCol(1), "out"), double: 1, sway: breath(t), lift: 0.24 }); return b.back + b.front; } }],
    over: () => { const p = DW.place(V, s), y = p.y, M = LD.M, ridge = `<path d="M-10 ${LD.n(y + 34)}C160 ${LD.n(y - 6)} 330 ${LD.n(y + 6)} 540 ${LD.n(y)}S900 ${LD.n(y - 14)} 1090 ${LD.n(y + 26)}V1930H-10Z" fill="${M.snow}"/><path d="M-10 ${LD.n(y + 120)}C240 ${LD.n(y + 60)} 420 ${LD.n(y + 130)} 640 ${LD.n(y + 96)}S960 ${LD.n(y + 60)} 1090 ${LD.n(y + 104)}V1930H-10Z" fill="${M.snowS}" opacity=".6"/><path d="M150 ${LD.n(y + 8)}C330 ${LD.n(y + 2)} 760 ${LD.n(y - 4)} 930 ${LD.n(y + 4)}L1010 1930H70Z" fill="${LD.E.candle}" opacity=".5"/>`;      // the snow's surface: a clear gap of night between it and her soles, no shadow on it
      return ridge + [[58.75, 0.02, 12, 50], [59.05, 0.1, 9, 44], [59.4, 0.05, 11, 40]].map(([t0, d, r, F], i) => { const u = lin(t, t0, F); return u <= 0 || u >= 1 ? "" : OS.flake([[p.x - 1.5 * p.k, p.y - (0.75 - d) * p.k], [p.x - 0.5 * p.k, p.y - (0.13 + d * 0.4) * p.k], [p.x + 0.4 * p.k, p.y - (0.1 + d * 0.4) * p.k], [p.x + 1.4 * p.k, p.y - 0.02 * p.k]], u, { r: r * 1.5, seed: i + 3 }); }).join(""); } }); };      // flakes drift through UNDER her soles
D[17] = (t, x) => t < 56.6 ? a17(t, x) : t < 58.55 ? b17(t, x) : c17(t, x);

// ---------------------------------------------------------------- shot 18
const a18 = (t, x) => { const V = cam("SHIELD", t, x, { z: 1.05, at: [600, 900], to: 62.2 }), st = seg(t, 60.2, 12), m = { at: [44 - 28 * st, 356, 100 + 3 * Math.sin(Math.PI * lin(t, 60.2, 12)) - 8], yaw: 180, tilt: 0 }, cor = DW.mirrorPoly(V, m, DW.MIRROR.w, DW.MIRROR.h);
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, mirror: { m, dz: -10 }, cast: [
    Pa(at("papa", 72 - 28 * st, 356, 180), "holdMirror", { st: { corners: cor, step: lin(t, 60.2, 14) }, head: head(t, { expr: (q) => exprs(q, "urgent", [61.2, "stern", 8]), look: (q) => track(q, [-0.7, 0.4], [61.25, [0.8, 0.2], 4], [61.8, [-0.7, 0.4], 4]), yaw: (q) => track(q, -14, [61.3, 24, 9], [61.85, -10, 9]), talk: (q) => x.talk("L17", q) }) }),
    G(at("dg", -46, 330, 6, -8), "back", { st: { lean: track(t, 1.5, [60.25, -3, 9, 0.1]), sway: track(t, 0, [60.25, 2, 12], [60.8, 0, 14]) } })] }); };
const b18 = (t, x) => { const h = x.cues.hands_close, V = cam(punch("HANDS", 1.0, [540, 960]), t, x, { z: 1.05, at: [540, 960], from: 62.2 });
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [], over: () => holdHands({ p: [520, 1000 + 6 * breath(t, 2.8)], k: 780, t, open: 1 - lin(t, h - 0.6, 22), squeeze: track(t, 0, [h + 0.1, 1, 6], [63.6, 0.6, 12]), mama: { colours: SH.mamaCol(), size: 0.88 }, girl: { colours: SH.klaraCol() } }).svg }); };
D[18] = (t, x) => t < 62.2 ? a18(t, x) : b18(t, x);

// ---------------------------------------------------------------- shot 19
const a19 = (t, x) => SC.scene(cam(punch("CANDLES", 1.6, [700, 950], [420, 1050]), t, x, { z: 1.05, at: [560, 1000], to: 66.0 }), t, { die: x.die, door: 98, snowIn: 0.3, room: { chair: false }, wreath: { lean: -1 }, cast: SH.doorFar(t, { mama: { head: { expr: "guard" } }, klara: { head: { expr: "fear" } }, dg: { head: head(t, { expr: "stunned", yaw: -38, look: [-0.4, 0.6] }) } }) });
const b19 = (t, x) => { const V = cam(punch("DOOR-FACE", 0.92, [540, 800], [540, 860]), t, x, { z: 1.05, at: [540, 860], from: 66.0, to: 67.35 }), e = x.cues.eyes_to_klara;
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [ G("dg16", "bustFront", (p) => ({ st: { y: p.y - 3.4 * p.k, ownPalm: 0.55 + 0.45 * lin(t, 66.0, 12) }, head: head(t, { yaw: (q) => track(q, 12, [e + 0.12, -8, 12]), pitch: (q) => track(q, 14, [e + 0.12, 2, 12]), look: (q) => track(q, [0.45, 0.9], [e, [-0.75, 0.35], 4]), expr: (q) => exprs(q, "stunned", [e + 0.1, "cold", 14]) }) }))] }); };
const freeHand = (z) => { const v = SH.view("FREE-HAND"), q = DW.place(v, at("klara", 82, 330, 180)); return punch(v, z, [q.x - 0.56 * q.k, q.y - 1.85 * q.k], [500, 1010]); };
const c19 = (t, x) => { const V = cam(freeHand(1.9), t, x, { z: 1.06, at: [540, 960], from: 67.35 }), kl = at("klara", 82, 330, 180), ma = at("mama", 84, 366, 180);
  return SC.scene(V, t, { die: x.die, wreath: false, cast: [ ...SH.letGoPair(V, t, { at: { mama: ma, klara: kl }, klara: { st: { sway: 0.8 * breath(t, 2.6), up: 0.13 * lin(t, 67.75, 14) } } }) ] }); };
D[19] = (t, x) => t < 66 ? a19(t, x) : t < 67.35 ? b19(t, x) : c19(t, x);

export const shots = [{ shot: 17, draw: D[17] }, { shot: 18, draw: D[18] }, { shot: 19, draw: D[19] }];

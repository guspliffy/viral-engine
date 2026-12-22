// The Doppelgaenger, slice s2: shots 3, 4. From SHOT-SPEC (22 Dec 2026). Pure functions of (t, x).
import * as SH from "./shared.mjs";
const { SC, lin, seg, track, exprs, head, punch, cam, Ma, Pa, at, tab } = SH;
const D = {};
// ---------------------------------------------------------------- shot 3
D[3] = (t, x) => {
  const p = [540, 960], c = x.cues.palm_lands, V = cam("PANE-PALM", t, x, { z: 1.03, at: p, drift: 0 });
  return SC.scene(V, t, { die: x.die, wreath: false, pane: { frost: 1, bar: false, clear: [[760, 1180]], melt: { y: 960, h: 300, u: lin(t, c, 14) } }, cast: [
    SH.palmActor(V, { p, k: 760, t, press: seg(t, c, 5), left: { head: { expr: "wonder", look: [0.9, 0.3] } }, right: { up: 0.5 + 0.5 * lin(t, x.t0, 8), head: { expr: "softSmile", look: [-0.9, 0.3] } } })] });
};

// ---------------------------------------------------------------- shot 4
const a4 = (t, x) => { const f1 = x.cues.flame1_dies, V = t < 9.5 ? cam(punch("PANE", 1.18, [470, 1130], [500, 1160]), t, x, { z: 1.04, at: [500, 1100], to: 10.6 }) : cam(punch("PANE", 1.62, [330, 1130], [470, 1120]), t, x, { z: 1.04, at: [500, 1100], from: 9.8, to: 10.6 });
  return SC.scene(V, t, { die: x.die, wreath: { at: [47, 48, 80] }, pane: { clear: [[820, 1600]] }, cast: SH.paneCast(t, x, {
    klara: { head: head(t, { expr: (q) => exprs(q, "softSmile", [f1 + 0.3, "wonder", 9]), look: (q) => track(q, [-0.9, 0], [f1 + 0.1, [0.3, -0.8], 4], [f1 + 0.9, [-0.9, 0], 4]) }) },
    dg: { head: head(t, { expr: (q) => exprs(q, "wonder", [f1 + 0.35, "stunned", 8]), look: (q) => track(q, [0.9, 0], [f1 + 0.2, [0.6, -0.8], 4]) }) } }) }); };
const b4 = (t, x, z = 1.05, to = [540, 1000], p = [540, 1000], z0 = 1) => SC.scene(cam(punch("WREATH", z0, p, to), t, x, { z, at: to, from: t < 13 ? 10.6 : 14.05, to: t < 13 ? 12.25 : 15.8 }), t, { die: x.die, wreath: { lean: 1 }, room: { chair: false, people: ["mama1", "papa1", "klara1"], max: 0.5 }, cast: [
    Ma("mama1", "tableSmall", { st: { u: 0.5 - 0.5 * Math.cos(t * 1.5) }, head: { expr: "loving" } }), Pa("papa1", "tableSmall", { st: { u: 0.5 - 0.5 * Math.cos(t * 1.3 + 2) }, head: { expr: "calm" } })].map(tab) });
const c4 = (t, x) => { const V = cam(punch("PANE", 1.75, [470, 1130], [540, 1080]), t, x, { z: 1.05, at: [540, 1080], from: 12.25, to: 14.05 });
  return SC.scene(V, t, { die: x.die, wreath: false, pane: { clear: [[500, 1700]] }, cast: SH.paneCast(t, x, { far: false, klara: { head: head(t, { expr: (q) => exprs(q, "wonder", [12.9, "softSmile", 18]), look: [-0.9, 0] }) }, dg: { head: head(t, { expr: "stunned", look: (q) => track(q, [0.9, 0], [12.9, [0.85, 0.7], 5], [13.6, [0.9, 0], 5]) }) } }) }); };
// the first flame dies in its own picture: it leans, shrinks, the wick glows, the smoke rises
const die4 = (t, x) => t >= 8.9 && t < 9.84;
D[4] = (t, x) => die4(t, x) ? b4(t, x, 1.0, [540, 1040], [540, 1010], 1.9) : t < 10.6 ? a4(t, x) : t < 12.25 ? b4(t, x) : t < 14.05 ? c4(t, x) : b4(t, x, 1.06, [540, 1040], [700, 880], 1.85);

export const shots = [{ shot: 3, draw: D[3] }, { shot: 4, draw: D[4] }];

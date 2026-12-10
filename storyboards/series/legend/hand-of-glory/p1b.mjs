// The Hand of Glory, board slice p1b = shots 3, 4, 4b (SHOT-SPEC-P1.md, 10 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Shot 3: B1 settle as a backdrop + the Hand huge in screen px, an off-frame holder (R9). Shot 4: B2 stairsDown, the one wide.
// Shot 4b: B2 chair, the father asleep. Frame order (R2): S.back + S.mid + H.light + people + H.back + holder + H.front + S.front + S.light + grade.
import { LK, moodFor, resetIds, camBeats, toScreen, place, settle } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { HOUSE } from "../../../../tools/svg2d/lib/legend-glory-sets-house.mjs";
import { makeStock, drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { handOfGlory, gloryRim, gloryFace, HOLD_AT } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const D2R = Math.PI / 180;
const homeOf = (C, s) => [C.x + (s[0] - 540) / C.z, C.y + (s[1] - 960) / C.z];   // R2

// R3 people (one makeStock each)
const thief = makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" });
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
const father = makeStock("man", { owner: "father", head: "round", hair: "nightcap", face: "beard", garment: "nightshirt", palette: "linen" });
const T3 = actor(thief, { dir: -1 }).reach(12), T4 = (d) => actor(thief, { dir: d }).reach(12);
const G = actor(girl, { dir: -1 }), GSIT = G.sit(50.20);          // R7: tc = t + 1.65
const F = actor(father, { dir: -1 }), FSIT = F.sit(74.60);        // R7: tc = t + 1.65

// R8 grip point (screen) of the holding hand from the solved pose
const gripOf = (P, pose, at, S) => {
  const q = P.def.pose ? P.def.pose(pose, at) : pose, R = P.fig.solve(q, at), el = R.P["elbow" + S], wr = R.P["wrist" + S];
  const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), L = P.fig.P.hand * at.k * 0.74;
  return [wr[0] + Math.cos(a) * 0.5 * L, wr[1] + Math.sin(a) * 0.5 * L];
};
// the head centre of a dry draw (logHead)
function headOf(person, pose, at) {
  const prev = globalThis.__HEADLOG; globalThis.__HEADLOG = [];
  drawStock(person, pose, at); const h = globalThis.__HEADLOG.find((e) => e.owner === person.owner); globalThis.__HEADLOG = prev; return h;
}
// ------------------------------------------------------------------------------------------------ shot 3
const T3A = 4.05, T3CUT = 6.25, T3END = 8.45, C3 = { z: 2.0, x: 720, y: 560 };
function draw3(t, x) {
  resetIds(); stockReset(); LK.mood(moodFor("3").th);
  const C = camBeats(t, [[0, C3]]);
  // the Hand in SCREEN px (spec WHERE)
  const A = t < T3CUT, e = E((t - T3CUT) / (T3END - T3CUT));
  const hx = A ? 600 : 520, hy = A ? 1800 : 1480;
  const L = A ? 780 : lerp(820, 860, e), rot = A ? lerp(-10, 10, clamp((t - T3A) / (T3CUT - T3A))) : lerp(6, -4, e);
  const H = handOfGlory({ x: hx, y: hy, L, rot, state: "held", fire: "lit4", view: "back", t, detail: 3, id: "h3" });
  const S = settle(C, { t, fire: 0.85, hand: 1, handAt: homeOf(C, H.flameRow) });
  // R9 off-frame holder: thief reach (dir -1), screen k = L / 0.9, tc = t + 1.2, the far arm "R" holds
  const k = L / 0.9, s = play(t + 1.2, T3);
  const pose = { ...s.pose, expr: { state: "calm" }, hands: { ...s.pose.hands, R: { ...s.pose.hands.R, pose: "grip" } } };
  const at0 = { x: 1100, y: 2400, k, yaw: s.yaw, on: "floor" };
  const d = -HOLD_AT[1] * L, target = [hx - d * Math.sin(rot * D2R), hy + d * Math.cos(rot * D2R)];   // grip point on screen: 0.07 L below the rag centre, turning with rot
  const g0 = gripOf(thief, pose, at0, "R"), at = { ...at0, x: at0.x + target[0] - g0[0], y: at0.y + target[1] - g0[1] };
  const hd = headOf(thief, pose, at);
  const fig = gloryRim(drawStock(thief, pose, at), { id: "rim3", at: hd.head, from: H.flameRow, k, level: H.level, reach: 1.27 * k });
  return S.back + S.mid + H.light + H.back + fig + H.front + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(3);
}

// ------------------------------------------------------------------------------------------------ shot 4
function draw4(t, x) {
  resetIds(); stockReset(); LK.mood(moodFor("4").th);
  const C = camBeats(t, [[8.45, { z: 1 }], [10.40, { z: 1.06 }]]);
  const S = HOUSE.stairsDown(LK, C, { light: { fire: 0.85, spread: E((t - 8.45) / 1.9), hand: 1 } }), A = S.A;
  // girl seated (R7), drawn between S.back and S.mid
  const kh = A.kChild, sw = G.seatW(), seat = [A.girlSeat[0] ? A.girlSeat[0] : 0, 0];
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(4);
}

// ------------------------------------------------------------------------------------------------ shot 4b
function draw4b(t, x) {
  resetIds(); stockReset(); LK.mood(moodFor("4b").th);
  const C = camBeats(t, [[10.40, { z: 1.6, x: 520, y: 760 }], [12.20, { z: 1.7, x: 520, y: 760 }]]);
  const S = HOUSE.chair(LK, C, { light: { spread: 1 } });
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(5);
}

export const shots = [{ shot: 3, draw: draw3 }, { shot: 4, draw: draw4 }, { shot: "4b", draw: draw4b }];

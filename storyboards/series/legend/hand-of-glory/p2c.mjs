// Hand of Glory, board slice p2c = shots 17, 17b, 18 (SHOT-SPEC-P1 R1-R16, SHOT-SPEC-P2 R17-R19 + shots 17, 17b, 18; 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
//   17   45.50-46.90  B1 settle, eye ECU: girl (R7 seated) fakeSleep -> wide at 46.10; the Hand lies off frame right (fall only)
//   17b  A 46.90-47.40  B1 settleSide: the settle EMPTY (she has sprung off)
//        B 47.40-48.65  B2 door over B3 moor: thief outside (clipped by the opening), girl HELD at the door (reach 1.2), the leaf closes
//        C 48.65-49.10  B2 door bar insert: the bar drops into the hook, bounce, dust
//   18   49.10-50.50  B2 door, four blows, the bar jumps in its hooks, no people
// Local helpers (lib gaps): probe (head / hand logs), homeOf (R2), a home-frame identity camera for the thief inside the moor plate.
import { LK, moodFor, resetIds, camBeats, toScreen, place } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { settle, settleSide } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { HOUSE, barPose } from "../../../../tools/svg2d/lib/legend-glory-sets-house.mjs";
import { moor } from "../../../../tools/svg2d/lib/legend-glory-sets-out.mjs";
import { makeStock, drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { handOfGlory, gloryRim, gloryFace } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// R3 people (the thief / father slots are in man.mjs: the exact calls)
const thief = makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" });
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
const T = actor(thief, { dir: 1 }), G = actor(girl, { dir: -1 }), G2 = actor(girl, { dir: 1 });
const T_STAND = T.stand(30), G_SIT = G.sit(50.20), G_REACH = G2.reach(30);

// ---- local helpers
const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
function probe(person, pose, at) {   // a dry draw: head centre + hand logs (screen); logs put back so the gates see every limb once
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  drawStock(person, pose, at);
  const hands = globalThis.__HANDLOG.filter((e) => e.owner?.startsWith(person.owner + ".")), head = globalThis.__HEADLOG.at(-1)?.head;
  for (const [n, v] of keep) globalThis[n] = v;
  return { head, hands };
}
const homeOf = (C, s) => [C.x + (s[0] - 540) / C.z, C.y + (s[1] - 960) / C.z];
const HOME = { z: 1, x: 540, y: 960 };   // identity camera: the moor plate lives in home px inside the door's layer

// fire level (R17 rule): .85 to the slam, then 0.85 -> 0.45 from 48.50 over 0.4 s
const fireAt = (t) => lerp(0.85, 0.45, E((t - 48.50) / 0.4));

// ------------------------------------------------------------------------------------------------ shot 17
const KH = 520;   // girl home k (screen k = 520 * 2.12 = 1102: R14 eye ECU)
const CAM17Y = 540 - 103 + 116;   // spec y 540 lowered 103 home px (= ~222 screen px at z 2.12-2.2): director note (stock girl sits ~90 px higher than the spec assumed) + FIX-1 (Sol 4): picture moved up ~250 px so mouth and chin show (eye row ~y 1340)
function draw17(t, x) {
  const th = moodFor("17").th;
  LK.mood(th);
  const C = camBeats(t, [[45.50, { z: 2.12, x: 470, y: CAM17Y }], [46.90, { z: 2.2, x: 470, y: CAM17Y }]]);
  resetIds(); stockReset();
  // R7: seat -> floor point, settle seat top anchor [470, 1920]
  const sw = G.seatW(), gs = play(t + 1.65, G_SIT), seat = [470, 1920], floorHome = [seat[0] - sw[0] * KH, seat[1] + sw[1] * KH];
  const gAt = { ...place(C, floorHome, 1, KH), yaw: gs.yaw, on: "floor" };
  const gp = { ...gs.pose, expr: t < 46.10 ? { state: "fakeSleep", wing: -1 } : "wide" };
  // the Hand lies off frame right (table side): only its light falls into the frame
  const hs = toScreen(C, [1100, 1300]);
  const H = handOfGlory({ x: hs[0], y: hs[1], state: "table", fire: "lit4", dir: -1, tableY: hs[1], L: 236 * C.z, t, id: "hg17" });
  const S = settle(C, { t, fire: 0.85, hand: 1, handAt: [1100, 1300] });
  const head = probe(girl, gp, gAt).head;
  x.face(head[0], head[1], 0.5 * gAt.k);
  logSurface({ id: "floor", a: [0, toScreen(C, [0, S.A.floor])[1]], b: [1080, toScreen(C, [0, S.A.floor])[1]] });
  const gSvg = gloryRim(drawStock(girl, gp, gAt), { id: "rg17", at: head, from: H.flameRow, k: gAt.k, level: H.level }) + gloryFace({ id: "gg17", head, k: gAt.k, from: H.flameRow, level: H.level });
  return S.back + S.mid + H.light + gSvg + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(17);
}

// ------------------------------------------------------------------------------------------------ shot 17b
function draw17bA(t) {
  LK.mood(moodFor("17b").th); resetIds(); stockReset();
  const C = { z: 1.4, x: 330, y: 900 };
  const S = settleSide(C, { t, fire: 0.85, hand: 1, handAt: [1180, 1250] });
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(171);
}
const GK = 207, DOOR_X0 = 232, MIT = [DOOR_X0 + 30];
function draw17bB(t, x) {
  LK.mood(moodFor("17b").th); resetIds(); stockReset();
  const C = { z: 0.85, x: 190, y: 960 }, open = 1 - E((t - 48.25) / 0.2);   // director answer: pan left + zoom out so her head, upper body and mitten are in frame
  // thief outside, inside the moor plate (clipped by the opening): stand, yaw 180, feet (540, 1690), k 170
  const ts = play(t - 47.40, T_STAND), tAt = { ...place(HOME, [540, 1690], 1, 170), yaw: 180, on: "floor" };
  const tSvg = () => drawStock(thief, { ...ts.pose, expr: { state: "calm" } }, tAt);
  const S = HOUSE.door(LK, C, { bar: 0.5, open, light: { door: 1, fire: fireAt(t) }, t,
    moor: (Cm) => { const M = moor(LK, HOME, { light: "MOON" }); return M.back + M.mid + tSvg() + M.light; } });
  // girl HELD (G2.reach, tc 1.2 fixed), feet on floor 1700; x solved so her mitten sits at DOOR_X0 + 30
  const gs = play(1.2, G_REACH), gp0 = { ...gs.pose, expr: "wide" };
  const at0 = { ...place(C, [540, 1700], 1, GK), yaw: gs.yaw, on: "floor" };
  const m0 = probe(girl, gp0, at0).hands.map((h) => h.grip).filter(Boolean).sort((a, b) => Math.abs(b[0] - at0.x) - Math.abs(a[0] - at0.x))[0];
  // FIX-1 (Sol 14): the mitten rides the MOVING leaf edge (XF = 848 - 616 cos phi, +30 cos phi onto the leaf) and ends at DOOR_X0 + 30; the body glides with it
  const phi = open * 78 * Math.PI / 180, mx = 848 - 616 * Math.cos(phi) + 30 * Math.cos(phi);
  const gAt = { ...at0, x: at0.x + (toScreen(C, [mx, 0])[0] - m0[0]) };
  const head = probe(girl, gp0, gAt).head;
  x.face(head[0], head[1], 0.5 * gAt.k);
  logSurface({ id: "floor", a: [0, toScreen(C, [0, 1700])[1]], b: [1080, toScreen(C, [0, 1700])[1]] });
  return S.back + S.mid + drawStock(girl, gp0, gAt) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(172);
}
function draw17bC(t) {
  LK.mood(moodFor("17b").th); resetIds(); stockReset();
  const C = { z: 2.4, x: 904, y: 986 };
  const bar = 0.5 + 0.5 * E((t - 48.65) / 0.15), bounce = t >= 48.80 && t < 48.90 ? 4 : 0, dust = t >= 48.80 ? 1 : 0;
  const S = HOUSE.door(LK, C, { bar, bounce, dust, light: { door: 1, fire: fireAt(t) }, t });
  // FIX-1 (Sol 14): her held reach (tc 1.2) rides the falling bar: mitten on the bar 650 px from the pivot; body off frame (k 497, held pose), glides with the bar
  const bp = barPose(bar, bounce), a = bp.deg * Math.PI / 180, pt = [S.A.pivot[0] + 650 * Math.cos(a), S.A.pivot[1] - 650 * Math.sin(a)];
  const gs = play(1.2, G_REACH), gp0 = { ...gs.pose, expr: "wide" };
  const at0 = { ...place(C, [540, 1700], 1, GK), yaw: gs.yaw, on: "floor" };
  const m0 = probe(girl, gp0, at0).hands.map((h) => h.grip).filter(Boolean).sort((p, q) => Math.abs(q[0] - at0.x) - Math.abs(p[0] - at0.x))[0], tg = toScreen(C, pt);
  const gAt = { ...at0, x: at0.x + (tg[0] - m0[0]), y: at0.y + (tg[1] - m0[1]) };
  return S.back + S.mid + drawStock(girl, gp0, gAt) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(173);
}
const draw17b = (t, x) => (t < 47.40 ? draw17bA(t) : t < 48.65 ? draw17bB(t, x) : draw17bC(t));

// ------------------------------------------------------------------------------------------------ shot 18
const BLOWS = [49.30, 49.62, 49.95, 50.27];
function draw18(t) {
  LK.mood(moodFor("18").th); resetIds(); stockReset();
  const C = camBeats(t, [[49.10, { z: 1.6, x: 540, y: 986 }], [50.50, { z: 1.7, x: 540, y: 986 }]]);
  const last = BLOWS.filter((b) => b <= t).at(-1), J = last == null ? 0 : 6 * (1 - clamp((t - last) / (4 / 30))), D = t >= 49.30 ? 1 : 0;
  const S = HOUSE.door(LK, C, { bar: 1, jump: J, dust: D, light: { door: 1, fire: 0.45 }, t });
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(18);
}

export const shots = [{ shot: 17, draw: draw17 }, { shot: "17b", draw: draw17b }, { shot: 18, draw: draw18 }];

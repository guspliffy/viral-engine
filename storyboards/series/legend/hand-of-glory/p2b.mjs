// Hand of Glory, board slice p2b = shots 15, 16 (SHOT-SPEC-P1 R1-R16, SHOT-SPEC-P2 R17-R19 + shots 15, 16; 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
//   15 A 38.40-40.30  B1 settleSide: thief standing (held), the Hand lit4 in his near hand R, girl asleep on the settle (R7)
//   15 B 40.30-41.70  B1 table: the Hand lying lit between the mug and the milk jug (state "table"), no people
//   16 A 41.70-43.30  B2 door opening on B3 moor: thief from behind in the doorway
//   16 B 43.30-45.50  B3 moor: five gang silhouettes rise from the heather behind the wall and come
// Local helpers (lib gaps): probe (head / hand logs), gripOf (R8), gangH (figure heights in hh from the B3 header).
import { LK, moodFor, resetIds, camBeats, toScreen, place } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { settleSide, table } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { HOUSE } from "../../../../tools/svg2d/lib/legend-glory-sets-house.mjs";
import { moor, gang } from "../../../../tools/svg2d/lib/legend-glory-sets-out.mjs";
import { makeStock, drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { handOfGlory, gloryRim, gloryFace, HOLD_AT } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// R3 people (the thief / father slots are in man.mjs: the exact calls)
const thief = makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" });
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
const T = actor(thief, { dir: 1 }), G = actor(girl, { dir: -1 });
const T_STAND = T.stand(30), G_SIT = G.sit(50.20);

// ---- local helpers
const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
function probe(person, pose, at) {   // a dry draw: head centre (screen), logs put back so the gates see every limb once
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  drawStock(person, pose, at);
  const head = globalThis.__HEADLOG.at(-1)?.head; for (const [n, v] of keep) globalThis[n] = v;
  return { head };
}
const gripOf = (P, pose, at, S) => { const q = P.def.pose ? P.def.pose(pose, at) : pose, R = P.fig.solve(q, at), el = R.P["elbow" + S], wr = R.P["wrist" + S];
  const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), L = P.fig.P.hand * at.k * 0.74; return [wr[0] + Math.cos(a) * 0.5 * L, wr[1] + Math.sin(a) * 0.5 * L]; };
const homeOf = (C, s) => [C.x + (s[0] - 540) / C.z, C.y + (s[1] - 960) / C.z];

// ------------------------------------------------------------------------------------------------ shot 15
const C15A = { z: 1.1, x: 400, y: 660 };
function draw15A(t, x) {
  const th = moodFor("15").th, C = C15A, u = t - 38.40;
  LK.mood(th);
  const S0 = settleSide(C, { t }), kT = 210, kG = 237;
  resetIds(); stockReset();
  // thief: held standing, feet at S.A.thief; head nod +20 / yaw -20 (at the Hand) -> nod -6 / yaw +15 (at her) 39.40-39.70
  const ts = play(u, T_STAND), r = E((t - 39.40) / 0.30);
  const TDX = -190;   // FIX-1 p2b: stand-spot moved left (home px) so his arm and body leave her face clear and visible
  const tAt = { ...place(C, [S0.A.thief[0] + TDX, S0.A.thief[1]], 1, kT), yaw: ts.yaw, on: "floor" };
  const tp = { ...ts.pose, head: { ...(ts.pose.head ?? {}), nod: lerp(20, -6, r), yaw: lerp(-20, 15, r) } };
  tp.expr = { state: t >= 38.50 ? "talk" : "calm", talk: x.talk("L14", t) };
  tp.hands = { ...tp.hands, R: { ...(tp.hands?.R ?? {}), pose: "grip" } };
  const g = gripOf(thief, tp, tAt, "R"), L = 0.9 * tAt.k;
  const H = handOfGlory({ x: g[0] - HOLD_AT[0] * L, y: g[1] + HOLD_AT[1] * L, L, state: "held", fire: "lit4", view: "back", t, id: "hg15" });
  // girl R7 on the settle: seat -> floor point, kh 237, fakeSleep
  const sw = G.seatW(), gs = play(t + 1.65, G_SIT), seat = S0.A.seat, floorHome = [seat[0] - sw[0] * kG, seat[1] + sw[1] * kG];
  const gAt = { ...place(C, floorHome, 1, kG), yaw: gs.yaw, on: "floor" };
  const gp = { ...gs.pose, expr: { state: "fakeSleep", wing: -1 } };
  // the set with the Hand's fall at the flame row
  const S = settleSide(C, { t, fire: 0.85, hand: 1, handAt: homeOf(C, H.flameRow) });
  logSurface({ id: "floor", a: [0, toScreen(C, [0, S.A.floor])[1]], b: [1080, toScreen(C, [0, S.A.floor])[1]] });
  const th_ = probe(thief, tp, tAt).head, gh_ = probe(girl, gp, gAt).head;
  x.face(th_[0], th_[1], 60); x.face(gh_[0], gh_[1], 50);
  let gFig = drawStock(girl, gp, gAt);
  gFig = gloryRim(gFig, { id: "rg15", at: gh_, from: H.flameRow, k: gAt.k, level: H.level }) + gloryFace({ id: "gg15", head: gh_, k: gAt.k, from: H.flameRow, level: H.level });
  const tFig = gloryRim(drawStock(thief, tp, tAt), { id: "rt15", at: th_, from: H.flameRow, k: tAt.k, level: H.level }) + gloryFace({ id: "gt15", head: th_, k: tAt.k, from: H.flameRow, level: H.level });
  return S.back + S.mid + H.light + gFig + H.back + tFig + H.front + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(15);
}

function draw15B(t, x) {
  const th = moodFor("15").th;
  LK.mood(th);
  const C = camBeats(t, [[40.30, { z: 1.2, x: 540, y: 1400 }], [41.70, { z: 1.3, x: 540, y: 1400 }]]);
  const S0 = table(C, { t });
  resetIds(); stockReset();
  const S = table(C, { t, fire: 0.85, hand: 1, handAt: S0.A.contact });
  const c = toScreen(C, S.A.contact);
  const H = handOfGlory({ x: c[0], y: c[1], state: "table", fire: "lit4", dir: -1, tableY: c[1], L: 236 * C.z, t, id: "hg15b" });
  return S.back + S.mid + H.light + H.back + H.front + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(15);
}
const draw15 = (t, x) => (t < 40.30 ? draw15A(t, x) : draw15B(t, x));

// ------------------------------------------------------------------------------------------------ shot 16
const GH = [0, 6.6, 5.6, 6.9, 6.2, 5.0];   // figure heights in hh, B3 header (ids 1-5)
function draw16A(t, x) {
  const th = moodFor("16").th;
  LK.mood(th); resetIds(); stockReset();
  const C = camBeats(t, [[41.70, { z: 1.0 }], [43.30, { z: 1.08 }]]);
  const S = HOUSE.door(LK, C, { bar: 0.5, open: E((t - 42.00) / 0.6), light: { door: 1 }, t,
    moor: (Cm) => { const M = moor(LK, Cm, { light: "MOON" }); return M.back + M.mid + M.light; } });
  const ts = play(t - 41.70, T_STAND), kh = 183;
  const tAt = { ...place(C, [540, 1700], 1, kh), yaw: 180, on: "floor" };
  const tp = { ...ts.pose, expr: { state: "calm" } };
  logSurface({ id: "floor", a: [0, toScreen(C, [0, 1700])[1]], b: [1080, toScreen(C, [0, 1700])[1]] });
  return S.back + S.mid + drawStock(thief, tp, tAt) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(16);
}
function draw16B(t, x) {
  const th = moodFor("16").th;
  LK.mood(th);
  const C = camBeats(t, [[43.30, { z: 1.0 }], [45.50, { z: 1.1, x: 560, y: 1300 }]]);
  const slots = moor(LK, C, { light: "MOON" }).A.slots;
  resetIds(); stockReset();
  const figs = slots.map((sl, i) => {
    const id = i + 1, rise = 1 - E((t - (43.50 + 0.133 * i)) / 0.333), run = clamp((t - 44.30) / 1.2);
    const k = sl.k * (t >= 44.30 ? lerp(1, 1.2, run) : 1), yy = sl.y + (t >= 44.30 ? 60 * run : 0) + rise * GH[id] * sl.k;
    const pose = t < 44.30 ? "stand" : (Math.floor((t - 44.30) * 30 / 8) % 2 ? "run2" : "run1");
    const cid = "gw16_" + id;   // clipped at the wall base (y 1380): the wall hides the rest, so nobody crosses the wall line
    return { y: Math.min(1379, sl.y), svg: `<clipPath id="${cid}"><rect x="-1200" y="0" width="4400" height="1380"/></clipPath><g clip-path="url(#${cid})">${gang(id, pose, sl.x, yy, k, true)}</g>` };
  });
  const S = moor(LK, C, { light: "MOON", figs });
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(16);
}
const draw16 = (t, x) => (t < 43.30 ? draw16A(t, x) : draw16B(t, x));

export const shots = [{ shot: 15, draw: draw15 }, { shot: 16, draw: draw16 }];

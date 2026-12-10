// Hand of Glory, board slice p3a = shots 25, 26, 26b (SHOT-SPEC-P1 R1-R16, SHOT-SPEC-P3 R20-R21 + shots 25, 26, 26b; 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
//   25  66.40-68.60  B1 table, DARK: she throws the milk, the flames hiss out, the glove jerks back (girl: held off-frame reach)
//   26  68.60-71.30  B2 chair, DARK moon: A the whole room (z 1.0), B the father's face (z 1.75), his eyes snap open at 70.25
//   26b 71.30-73.40  B2 chair: he stands, mitten on the gun on its pegs (held `point`, D8), pan up to the gun
// Local helpers (lib gaps): probe (head / hand logs), gripOf (R8), homeOf.
import { LK, moodFor, resetIds, camBeats, toScreen, place } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { table } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { HOUSE } from "../../../../tools/svg2d/lib/legend-glory-sets-house.mjs";
import { armPane } from "../../../../tools/svg2d/lib/legend-glory-sets-out.mjs";
import { makeStock, drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { handOfGlory } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// R3 people
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
const father = makeStock("man", { owner: "father", head: "round", hair: "nightcap", face: "beard", garment: "nightshirt", palette: "linen" });
const G = actor(girl, { dir: -1 }), F = actor(father, { dir: -1 }), F2 = actor(father, { dir: -1 });
const G_REACH = G.reach(30), F_SIT = F.sit(74.60), F_POINT = F2.point(30);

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

// ------------------------------------------------------------------------------------------------ shot 25
const JUG_DIR = -1;   // director item 3: the tongue runs from the mouth back over the Hand (the jug lies on its right base edge, mouth right of the flames)
const K_GIRL = 330;   // girl screen k (head heights in px) in 25: big enough that her head is off frame right (R9)
function draw25(t, x) {
  LK.mood(moodFor("25").th);
  const C = camBeats(t, [[66.40, { z: 1.4, x: 520, y: 1380 }], [68.60, { z: 1.5, x: 520, y: 1400 }]]);
  const d = E((t - 66.75) / 0.27), S0 = table(C, { t });
  resetIds(); stockReset();
  const S = table(C, { t, fire: 0.15, hand: 1 - d, blaze: 0.7 * (1 - d), dark: d, crack: 1, handAt: S0.A.contact,
    jug: { angle: 100 * E((t - 66.55) / 0.2), pivot: [S0.A.jug[0] + 6.2 * S0.A.s, S0.A.jug[1]], spill: E((t - 66.70) / 0.3), dir: JUG_DIR } });
  const c = toScreen(C, S.A.contact);
  const H = handOfGlory({ x: c[0], y: c[1], state: "table", fire: t < 66.75 ? "blaze" : "hissOut", st: Math.max(0, t - 66.75), dir: -1, tableY: c[1], L: 236 * C.z, t, id: "hg25" });
  // the gloved arm in the crack: reach 1 -> 0.2 over 66.80-67.10, gone after 67.10
  let arm = "";
  if (t < 67.10) {
    const cr = S.A.crack, cc = toScreen(C, [cr.reduce((a, p) => a + p[0], 0) / cr.length, cr.reduce((a, p) => a + p[1], 0) / cr.length]);
    const to = toScreen(C, S.A.arm.to), vx = to[0] - cc[0], vy = to[1] - cc[1], ang = Math.atan2(-vx, vy) * 180 / Math.PI;   // glove tip (3.1 hh at reach 1) lands on the Hand's end of A.arm
    arm = armPane(cc[0], cc[1], Math.hypot(vx, vy) / 3.1, true, { reach: lerp(1, 0.2, E((t - 66.80) / 0.30)), dir: 1, ang });
  }
  // girl: held off-frame reach (tc 1.2 fixed), far arm R, mitten on the upright jug handle
  const gs = play(1.2, G_REACH), tp = { ...gs.pose, expr: { state: "calm" } };
  tp.hands = { ...tp.hands, R: { ...(tp.hands?.R ?? {}), pose: "grip" } };
  const jh = toScreen(C, S.A.jugHandle), at0 = { x: 0, y: 0, k: K_GIRL, yaw: gs.yaw, on: "floor" }, g0 = gripOf(girl, tp, at0, "R");
  const gAt = { ...at0, x: jh[0] - g0[0], y: jh[1] - g0[1] };
  const gFig = drawStock(girl, tp, gAt);
  logSurface({ id: "floor", a: [0, gAt.y], b: [1080, gAt.y] });
  return S.back + S.mid + arm + gFig + S.front + H.light + H.back + H.front + S.light + LK.grade() + LK.vignette() + LK.grain(25);
}

// ------------------------------------------------------------------------------------------------ shot 26
const KH = 183;
function father26(t, S, C) {   // R7 asleep -> the snap at 70.25 (DESIGN 3.2)
  const s = play(t + 1.65, F_SIT), sw = F.seatW(), seat = S.A.seat, floorHome = [seat[0] - sw[0] * KH, seat[1] + sw[1] * KH];
  const at = { ...place(C, floorHome, 1, KH), yaw: s.yaw, on: "floor" }, p = s.pose, u = t - 70.25;
  if (t < 70.25) { p.head = { ...p.head, nod: 20 * (p.cloth?.sit ?? 1) }; p.expr = { state: "calm", blink: 1, talk: 0.12 }; }
  else {
    p.head = { ...p.head, nod: u < 0.17 ? lerp(20, -7.6, E(u / 0.17)) : lerp(-7.6, -4, E((u - 0.17) / 0.13)) };
    p.expr = { state: "calm", blink: 1 - E(u / 0.067), talk: 0 };
    p.tail = 14 * Math.sin(u * 12.6) * Math.exp(-u / 0.35);   // tassel swing: a damped swing (slot pose.tail, deg)
  }
  return { at, p, logFloor: () => logSurface({ id: "floor", a: [0, toScreen(C, [0, S.A.floor])[1]], b: [1080, toScreen(C, [0, S.A.floor])[1]] }) };
}
function draw26(t, x) {
  LK.mood(moodFor("26").th);
  const C = t < 69.90 ? camBeats(t, [[68.60, { z: 1.0 }]]) : camBeats(t, [[69.90, { z: 1.75, x: 520, y: 820 }], [71.30, { z: 1.8, x: 520, y: 820 }]]);
  resetIds(); stockReset();
  const S = HOUSE.chair(LK, C, { light: { dark: 1 } });
  const f = father26(t, S, C); f.logFloor();
  const h = probe(father, f.p, f.at).head; x.face(h[0], h[1], 60);
  return S.back + S.mid + drawStock(father, f.p, f.at) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(26);
}

// ------------------------------------------------------------------------------------------------ shot 26b
const GUN_GRIP_X = 160;   // director fix 1: mitten x on the gun, 60 px inside the muzzle end (home px; the gun runs x 100..1185, axis y 496)
function draw26b(t, x) {
  LK.mood(moodFor("26b").th);
  const DY = -150;   // director fix 2: the scene sits 150 px lower on screen (camera y - 150 / z)
  const C = camBeats(t, [[71.30, { z: 1.0, x: 540, y: 900 + DY }], [71.60, { z: 1.0, x: 540, y: 900 + DY }], [72.60, { z: 1.3, x: 250, y: 760 + DY / 1.3 }], [73.40, { z: 1.32, x: 250, y: 760 + DY / 1.32 }]]);
  resetIds(); stockReset();
  const S = HOUSE.chair(LK, C, { light: { dark: 1 } });
  const sw = F.seatW(), seat = S.A.seat, floorHome = [seat[0] - sw[0] * KH, seat[1] + sw[1] * KH];
  const s = play(1.2, F_POINT), p = s.pose;
  p.head = { ...p.head, nod: -4 };
  p.expr = { state: "stern" };
  p.hands = { ...p.hands, R: { ...(p.hands?.R ?? {}), pose: "grip" } };
  // fix 1: the stand-spot moves (he is already standing at the cut, no glide): shift the floor point so the held `point` mitten lands on the gun
  const at0 = { ...place(C, floorHome, 1, KH), yaw: s.yaw, on: "floor" }, g0 = gripOf(father, p, at0, "R"), gt = toScreen(C, [GUN_GRIP_X, S.A.gun.y]);
  const at = { ...at0, x: at0.x + gt[0] - g0[0], y: at0.y + gt[1] - g0[1] };
  logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
  const h = probe(father, p, at).head; x.face(h[0], h[1], 60);
  return S.back + S.mid + drawStock(father, p, at) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(26);
}

export const shots = [{ shot: 25, draw: draw25 }, { shot: 26, draw: draw26 }, { shot: "26b", draw: draw26b }];
export { gripOf, probe };

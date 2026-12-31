// The Hand of Glory, board slice p2a = shots 12, 13, 14 (the torture tests; SHOT-SPEC-P2.md + rules R1-R19 of SHOT-SPEC-P1.md, 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs() and captions.
// 12: B1 settle, the Hand under her nose (off-frame holder, R9). 13: A settleSide (thief kneels, Hand held on the thigh), B settle (free Hand at her sole).
// 14: B1 settle, her shut face (tremble + one tear), the Hand's light from below.
// Frame order (R2): S.back + S.mid + H.light + people + H.back + holder + H.front + S.front + S.light + LK.grade + LK.vignette + LK.grain.
import { LK, moodFor, resetIds as setReset, camBeats, toScreen, place, settle, settleSide } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { makeStock, drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { handOfGlory, handLight, gloryRim, gloryFace, HOLD_AT } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const D2R = Math.PI / 180;
// screen -> home frame (R2)
const homeOf = (C, s) => [C.x + (s[0] - 540) / C.z, C.y + (s[1] - 960) / C.z];

// R3 people (stock slots exist in man.mjs / child.mjs)
const thief = makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" });
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
const G = actor(girl, { dir: -1 }), GSIT = G.sit(50.20);                 // R7: seated at t 0, tc = t + 1.65
const KR = actor(thief, { dir: -1 }), KREACH = KR.reach(8);              // shot 12: reach held (long clip: tc = t + 1.2 stays inside the hold, R4b)
const KN = actor(thief, { dir: 1 }), KKNEEL = KN.kneel(30);              // shot 13A: kneel hold at tc 2.0

// dry draw: run fn with the head / hand logs open, return both (logs of the real draw untouched)
const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
function probe(fn) {
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  fn(); const hands = globalThis.__HANDLOG, head = globalThis.__HEADLOG.at(-1), feet = globalThis.__FOOTLOG;
  for (const [n, v] of keep) globalThis[n] = v;
  return { hands, head, feet };
}

// the girl seated on the settle (R7): floor point from the seat, drawn with her expr
function girlDraw(C, seat, kh, t, expr, lift = 0) {   // lift: FIX-1 #13, the test foot L raised `lift` hh off the floor (a gap under the sole)
  const sw = G.seatW(), floorHome = [seat[0] - sw[0] * kh, seat[1] + sw[1] * kh], at0 = place(C, floorHome, 1, kh);
  const s = play(t + 1.65, GSIT), pose0 = { ...s.pose, expr }, pose = lift ? { ...pose0, feet: { ...pose0.feet, L: { ...pose0.feet.L, ball: [pose0.feet.L.ball[0], lift, pose0.feet.L.ball[2]], planted: false } } } : pose0, at = { x: at0.x + s.x * at0.k, y: at0.y, k: at0.k, yaw: s.yaw, on: "floor" };
  const pr = probe(() => drawStock(girl, pose, at)), feet = probe(() => drawStock(girl, pose0, at)).feet;   // feet: the planted (unlifted) spots
  return { pose, at, feet, head: pr.head.head, k: at0.k, draw: () => drawStock(girl, pose, at), floorY: at0.y };
}
// the Hand's light on the girl: rim on the contour that faces it + the lit side of the face (R12)
const lit = (id, g, H) => gloryRim(g.draw(), { id: "rim" + id, at: g.head, from: H.flameRow, k: g.k, level: H.level, reach: 1.27 * g.k })
  + gloryFace({ id: "gf" + id, head: g.head, k: g.k, from: H.flameRow, level: H.level });

// ------------------------------------------------------------------------------------------------ shot 12
function draw12(t, x) {
  const id = Math.round(t * 30);
  setReset(); stockReset(); LK.mood(moodFor("12").th);
  const C = camBeats(t, [[30.60, { z: 1.5, x: 470, y: 800 }], [33.10, { z: 1.58, x: 470, y: 800 }]]);
  const S0 = settle(C, { t });                                            // anchors only
  const kh = 520;
  const g = girlDraw(C, S0.A.seat, kh, t, { state: "fakeSleep", wing: -1 });
  // the Hand: origin path x 760 -> 600 (E, 30.60-31.40), y 1780, rot -10, L 560 (screen)
  const L = 560, rot = -10, ox = lerp(760, 600, E((t - 30.60) / 0.8)), oy = 1580;   // FIX-1 #12: raised 200 px (was 1780), nearest flame at the tip of her nose
  const nose = [g.head[0] - 0.12 * g.k, g.head[1] + 0.1 * g.k];
  const hOpt = { x: ox, y: oy, L, state: "held", fire: "lit4", view: "back", rot, t, id: "hg12",
    breath: { nose, k: g.k, phase: 0, hold: t >= 31.90 } };
  const H = handOfGlory(hOpt);
  // R9 holder: thief reach (dir -1, grip "R"), shifted so his grip lands on the Hand (origin + 0.07 L along the rag, rotated)
  const k = L / 0.9, s = play(x.u + 1.2, KREACH), hands = { ...s.pose.hands, R: { ...s.pose.hands.R, pose: "grip" } }, pose = { ...s.pose, hands };
  const d = -HOLD_AT[1] * L, target = [ox - d * Math.sin(rot * D2R), oy + d * Math.cos(rot * D2R)];   // grip point = origin + the fist offset (0.07 L down the rag), rotated
  let at = { x: 1700, y: 2600, k, yaw: s.yaw, on: "floor" };
  const gr = probe(() => drawStock(thief, pose, at)).hands.find((h) => h.owner === "thief.R").grip;
  at = { ...at, x: at.x + target[0] - gr[0], y: at.y + target[1] - gr[1] };
  const th = probe(() => drawStock(thief, pose, at));
  const hd = th.head.head, out = Math.max(hd[0] - 1080, -hd[0], hd[1] - 1920, -hd[1]) / k;
  if (out < 0.6) throw new Error("shot 12: thief head only " + out.toFixed(2) + " hh outside the frame");
  x.face(g.head[0], g.head[1], 60);
  logSurface({ id: "floor", a: [0, g.floorY], b: [1080, g.floorY] });
  const holder = gloryRim(drawStock(thief, pose, at), { id: "rt" + id, at: hd, from: H.flameRow, k, level: H.level, reach: 3 * k });
  const S = settle(C, { t, fire: 0.85, hand: 1, handAt: homeOf(C, H.flameRow) });
  return S.back + S.mid + H.light + lit("12" + id, g, H) + H.back + holder + H.front + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(12);
}

// ------------------------------------------------------------------------------------------------ shot 13
const T13B = 34.50;
function draw13A(t, x) {
  const id = Math.round(t * 30);
  setReset(); stockReset(); LK.mood(moodFor("13").th);
  const C = camBeats(t, [[33.10, { z: 1.0, x: 400, y: 690 }], [34.50, { z: 1.1, x: 400, y: 690 }]]);
  const S0 = settleSide(C, { t });
  const g = girlDraw(C, S0.A.seat, 237, t, { state: "fakeSleep", wing: -1 });
  // thief held on one knee (tc 2.0), feet at [thief x - 40, 1760], kh 210; head nod +20 (granny face by R5); Hand in the near hand R (on the thigh)
  const tp = place(C, [S0.A.thief[0] - 40, 1760], 1, 210), s = play(2.0, KKNEEL), k = tp.k, L = 0.9 * k;
  const pose0 = { ...s.pose, head: { ...(s.pose.head ?? {}), nod: 20 }, hands: { ...s.pose.hands, R: { ...s.pose.hands.R, pose: "grip" } } };
  const at = { x: tp.x + s.x * k, y: tp.y, k, yaw: s.yaw, on: "floor" };
  const pr = probe(() => drawStock(thief, pose0, at)), grip = pr.hands.find((h) => h.owner === "thief.R").grip;
  const H = handOfGlory({ x: grip[0], y: grip[1] + HOLD_AT[1] * L, L, state: "held", fire: "lit4", view: "back", t, id: "hg13" });
  x.face(g.head[0], g.head[1], 60); x.face(pr.head.head[0], pr.head.head[1], 60);
  logSurface({ id: "floor", a: [0, tp.y], b: [1080, tp.y] });
  const holder = gloryRim(drawStock(thief, pose0, at), { id: "rt" + id, at: pr.head.head, from: H.flameRow, k, level: H.level, reach: 1.27 * k })
    + gloryFace({ id: "gt" + id, head: pr.head.head, k, from: H.flameRow, level: H.level });
  const S = settleSide(C, { t, fire: 0.85, hand: 1, handAt: homeOf(C, H.flameRow) });
  // 13A: the Hand lies in FRONT of his lap, so it goes over the figure (the spec order H.back + holder hid its fingers behind his gown)
  return S.back + S.mid + H.light + lit("13" + id, g, H) + holder + H.back + H.front + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(13);
}
function draw13B(t, x) {
  const id = Math.round(t * 30);
  setReset(); stockReset(); LK.mood(moodFor("13").th);
  const C = camBeats(t, [[34.50, { z: 0.77, x: 560, y: 2280 }], [36.40, { z: 0.85, x: 560, y: 2280 }]]);
  const S0 = settle(C, { t });
  const LIFT = 0.1, g = girlDraw(C, S0.A.seat, 520, t, { state: "fakeSleep", wing: -1 }, LIFT);   // FIX-1 #13: test foot L lifted 0.1 hh (small gap under the sole)
  // R10 free Hand from the bottom edge: L 720, rot -15, origin y 2420 -> end (E, 34.50-35.10). FIX-1 #13: the end y / x put the flame nearest the ball
  // of the lifted foot directly under it (tip 10 px under the sole) and keep it there through the hold.
  const ball = g.feet.find((f) => f.owner === "girl.L").at, sole = [ball[0], ball[1] - LIFT * g.k];
  const hAt = (xx, yy, tt) => handOfGlory({ x: xx, y: yy, L: 720, state: "lit4", view: "back", rot: -15, t: tt, st: tt - 34.50, id: "hg13b" });
  const T0 = hAt(470, 1980, 35.6), fl = T0.flames.reduce((m, f) => (Math.abs(f.tip[0] - sole[0]) < Math.abs(m.tip[0] - sole[0]) ? f : m));
  const ox = 470 + sole[0] - fl.tip[0], yEnd = 1980 + sole[1] + 10 - fl.tip[1];
  const oy = lerp(2420, yEnd, E((t - 34.50) / 0.6));
  const H = hAt(ox, oy, t);
  logSurface({ id: "floor", a: [0, g.floorY], b: [1080, g.floorY] });
  const S = settle(C, { t, fire: 0.85, hand: 1, handAt: homeOf(C, H.flameRow) });
  return S.back + S.mid + H.light + g.draw() + H.back + H.front + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(13);
}
const draw13 = (t, x) => (t < T13B ? draw13A(t, x) : draw13B(t, x));

// ------------------------------------------------------------------------------------------------ shot 14
function draw14(t, x) {
  const id = Math.round(t * 30);
  setReset(); stockReset(); LK.mood(moodFor("14").th);
  const C = camBeats(t, [[36.40, { z: 1.73, x: 470, y: 800 }], [38.40, { z: 1.78, x: 470, y: 800 }]]);
  const S0 = settle(C, { t });
  const g = girlDraw(C, S0.A.seat, 520, t, { state: "tremble", t: x.u, tear: t - 36.80 });
  const at = toScreen(C, [700, 1500]);
  const hl = handLight({ at, k: g.k, level: 1, t });
  const fromH = { flameRow: at, level: 1 };
  x.face(g.head[0], g.head[1], 60);
  logSurface({ id: "floor", a: [0, g.floorY], b: [1080, g.floorY] });
  const S = settle(C, { t, fire: 0.85, hand: 1, handAt: [700, 1500] });
  return S.back + S.mid + hl + lit("14" + id, g, fromH) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(14);
}

export const shots = [{ shot: 12, draw: draw12 }, { shot: 13, draw: draw13 }, { shot: 14, draw: draw14 }];

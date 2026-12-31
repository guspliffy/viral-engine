// Hand of Glory, board slice p1c = shots 5, 6, 7, 7b (SHOT-SPEC-P1 lines 161-223 + rules R1-R16, 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds the root svg, LK.defs() and the captions.
// Frame order (R2): S.back + S.mid + H.light + people + H.back + holder + H.front + S.front + S.light + grade + vignette + grain.
import { LK, resetIds, moodFor, camBeats, toScreen, place, settle, settleSide } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { makeStock, drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface, heldProp } from "../../../../tools/svg2d/lib/contacts.mjs";
import { handOfGlory, handLight, gloryRim, gloryFace, HOLD_AT } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// R3 people (one makeStock each, module level)
const thief = makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" });
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
const T_REACH = actor(thief, { dir: -1 }).reach(12), T_STAND = actor(thief, { dir: 1 }).stand(30);
const G_SIT = actor(girl, { dir: -1 }).sit(50.20);   // R7: one clip for shots 1-17b, tc = t + 1.65
const GA = actor(girl, { dir: -1 });

// ---- helpers (local: no lib gaps) ----
const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
// a dry draw: where the figure's hands and head are (logs put back, so the gates see every limb once)
function probe(person, pose, at) {
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  drawStock(person, pose, at);
  const hands = globalThis.__HANDLOG.filter((e) => e.owner?.startsWith(person.owner + ".")), head = globalThis.__HEADLOG.at(-1)?.head;
  for (const [n, v] of keep) globalThis[n] = v;
  return { hands, head };
}
// R8 grip point (screen) of the hand S of `P` drawn with `pose` at `at`
const gripOf = (P, pose, at, S) => { const q = P.def.pose ? P.def.pose(pose, at) : pose, R = P.fig.solve(q, at), el = R.P["elbow" + S], wr = R.P["wrist" + S];
  const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), L = P.fig.P.hand * at.k * 0.74; return [wr[0] + Math.cos(a) * 0.5 * L, wr[1] + Math.sin(a) * 0.5 * L]; };
const homeOf = (C, s) => [C.x + (s[0] - 540) / C.z, C.y + (s[1] - 960) / C.z];
const withGrip = (pose, S) => ({ ...pose, hands: { ...(pose.hands ?? {}), [S]: { ...(pose.hands?.[S] ?? {}), pose: "grip" } } });
// the Hand held in the fist at screen grip point g (header: HOLD_AT of the rag on the mitten's grip point)
function heldHand(g, by, L, rot, o) {
  const hp = heldProp({ id: "glory", hand: { grip: g, ang: 0 }, by, grip: [HOLD_AT[0] * L, -HOLD_AT[1] * L], k: 1, turn: false, rot0: rot });
  return handOfGlory({ x: hp.x, y: hp.y, L, rot, state: "held", view: "back", ...o });
}
const frameOut = (parts, seed) => parts + LK.grade() + LK.vignette() + LK.grain(seed);
const seedOf = (t) => Math.round(t * 30);

// ------------------------------------------------------------------------------------------------ shot 5
function draw5(t, x) {
  resetIds(); stockReset(); LK.mood(moodFor("5").th);
  const u = x.u, inB = t >= 14.5;
  const C = inB ? camBeats(t, [[14.5, { z: 2.3, x: 960, y: 640 }], [16.9, { z: 2.4, x: 960, y: 640 }]]) : { z: 2.2, x: 960, y: 640 };
  const k = inB ? lerp(300, 320, clamp((t - 14.5) / 2.4)) : 300, target = inB ? [560, 1160] : [560, 1180];
  const s = play(t - 11.0, T_REACH);   // tc = t + 1.2 shot-local = held reach (R4b: k > 100)
  // looks: A down at the girl (nod +14, tilt 4: granny); B lifts to the Hand at 14.70: nod +14 -> -6 over 0.27 s, hold
  const nod = lerp(14, -6, E((t - 14.70) / 0.27));
  s.pose.head = { ...(s.pose.head ?? {}), nod, tilt: 4, yaw: 5 };   // director 10 Dec: total head yaw capped at 30 (body -35 + 5)
  s.pose.expr = { state: "talk", talk: x.talk("L04", t) };
  // FIX-1 item 5: from the lift (14.70) heavier upper lids (blink .35) and both pupils at the girl (screen left, below), kept through the turn
  if (t >= 14.70) s.pose.expr = { ...s.pose.expr, blink: 0.35 * E((t - 14.70) / 0.27), look: -0.8 };
  const S = "R";   // dir -1: far arm = "R" (R8)
  const pose = withGrip(s.pose, S), yaw = -35;
  const at = { x: 560, y: 3100, k, yaw, on: "floor" };
  const h0 = probe(thief, pose, at).head; at.x += target[0] - h0[0]; at.y += target[1] - h0[1];
  logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
  const pr = probe(thief, pose, at), g = gripOf(thief, pose, at, S);
  const H = heldHand(g, "thief." + S, 0.9 * k, 0, { fire: "lit4", t, detail: 3, id: "hg5" });
  const St = settle(C, { t, fire: 0.85, hand: 1, handAt: homeOf(C, H.flameRow) });
  x.face(pr.head[0], pr.head[1], 0.5 * k);
  const fig = gloryRim(drawStock(thief, pose, at), { id: "rim5", at: pr.head, from: H.flameRow, k, level: H.level }) + gloryFace({ id: "gf5", head: pr.head, k, from: H.flameRow, level: H.level });
  return frameOut(St.back + St.mid + H.light + H.back + fig + H.front + St.front + St.light, seedOf(t));
}

// ------------------------------------------------------------------------------------------------ shot 6
function draw6(t, x) {
  resetIds(); stockReset(); LK.mood(moodFor("6").th);
  const C = camBeats(t, [[16.9, { z: 2.4, x: 780, y: 900 }], [19.3, { z: 2.5, x: 780, y: 900 }]]);
  const rot = lerp(0, -8, clamp((t - 16.9) / 2.4)), k = 867, L = 780;
  const sput = t >= 17.30, st = t - (t < 18.55 ? 17.30 : 18.55), G = sput && st >= 0.20 && st <= 0.40 ? 1 : 0;
  const s = play(t - 11.0, T_REACH);
  const S = "R", pose = withGrip(s.pose, S), yaw = -35;
  // R9: Hand origin at screen (560, 1500); the holder's grip lands 0.07 L below it along the hand's axis
  const d = -HOLD_AT[1] * L, r = rot * Math.PI / 180, gT = [560 - d * Math.sin(r), 1500 + d * Math.cos(r)];
  const at = { x: 560, y: 3600, k, yaw, on: "floor" }, g0 = gripOf(thief, pose, at, S);
  at.x += gT[0] - g0[0]; at.y += gT[1] - g0[1];
  logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
  const pr = probe(thief, pose, at), g = gripOf(thief, pose, at, S);
  const H = heldHand(g, "thief." + S, L, rot, sput ? { fire: "sputter", st, t, detail: 3, awake: -1, id: "hg6" } : { fire: "lit4", t, detail: 3, id: "hg6" });
  const St = settle(C, { t, fire: 0.85, hand: 1, gutter: G, handAt: homeOf(C, H.flameRow) });
  const fig = gloryRim(drawStock(thief, pose, at), { id: "rim6", at: pr.head, from: H.flameRow, k, level: H.level, reach: 3 * k });
  return frameOut(St.back + St.mid + H.light + H.back + fig + H.front + St.front + St.light, seedOf(t));
}

// ------------------------------------------------------------------------------------------------ shot 7
function draw7(t, x) {
  resetIds(); stockReset(); LK.mood(moodFor("7").th);
  const C = camBeats(t, [[19.30, { z: 1.4, x: 330, y: 610 }], [20.80, { z: 1.45, x: 330, y: 610 }]]);
  C.y -= 90 / C.z;   // director 10 Dec: scene 90 px lower on screen
  const S = settleSide(C, { t, fire: 0.85, hand: 1 });   // anchors only (S.A); the drawn set is S2 below, once the Hand is placed
  const tp = place(C, S.A.thief, 1, 210);
  // thief: stand idle, head only
  const s = play(t - 19.30, T_STAND);
  const nod = lerp(24, 8, E((t - 19.70) / 0.70)), hy = Math.min(-5, lerp(-25, 20, E((t - 19.70) / 0.70)));   // director 10 Dec: total head yaw capped at 30 (body +35, head <= -5)
  s.pose.head = { ...(s.pose.head ?? {}), nod, yaw: hy };
  s.pose.expr = { state: "calm" };
  const pose = withGrip(s.pose, "R"), yaw = 35, at = { x: tp.x - 260, y: tp.y, k: tp.k, yaw, on: "floor" };   // FIX-1 item 7: 260 px left so his far arm (thief.L) passes left of her face, not over it
  logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
  const pr = probe(thief, pose, at), g = gripOf(thief, pose, at, "R");
  const H = heldHand(g, "thief.R", 0.9 * at.k, 0, { fire: "lit4", t, detail: 2, id: "hg7" });
  // girl: R7 seat (same sit clip)
  const gs = play(t + 1.65, G_SIT), sw = GA.seatW(), seat = S.A.seat, kh = 237, floorHome = [seat[0] - sw[0] * kh, seat[1] + sw[1] * kh];
  const gpl = place(C, floorHome, 1, kh);
  gs.pose.expr = { state: "fakeSleep", wing: -1 };
  const gat = { x: gpl.x, y: gpl.y, k: gpl.k, yaw: -35, on: "floor" }, gr = probe(girl, gs.pose, gat);
  const S2 = settleSide(C, { t, fire: 0.85, hand: 1, handAt: homeOf(C, H.flameRow) });
  x.face(pr.head[0], pr.head[1], 0.5 * at.k); x.face(gr.head[0], gr.head[1], 0.5 * gat.k);
  const thiefSvg = gloryRim(drawStock(thief, pose, at), { id: "rim7", at: pr.head, from: H.flameRow, k: at.k, level: H.level }) + gloryFace({ id: "gf7", head: pr.head, k: at.k, from: H.flameRow, level: H.level });
  const girlSvg = gloryRim(drawStock(girl, gs.pose, gat), { id: "rim7g", at: gr.head, from: H.flameRow, k: gat.k, level: H.level }) + gloryFace({ id: "gf7g", head: gr.head, k: gat.k, from: H.flameRow, level: H.level });
  // the Hand hangs in front of his body (its fingers over the forearm), so the Hand is drawn after the figure; the girl sits beside him, in front of his hem
  return frameOut(S2.back + S2.mid + H.light + thiefSvg + H.back + H.front + girlSvg + S2.front + S2.light, seedOf(t));
}

// ------------------------------------------------------------------------------------------------ shot 7b
function draw7b(t, x) {
  resetIds(); stockReset(); LK.mood(moodFor("7b").th);
  const C = camBeats(t, [[20.80, { z: 1.6, x: 470, y: 800 }], [22.40, { z: 1.7, x: 470, y: 800 }]]);
  C.y -= 150 / C.z;   // director 10 Dec: the stock girl sits ~90 px high; scene lower on screen (forehead >= 790)
  const S = settle(C, { t, fire: 0.85, hand: 1, handAt: [820, 760] });
  const gs = play(t + 1.65, G_SIT), sw = GA.seatW(), seat = S.A.seat, kh = 520, floorHome = [seat[0] - sw[0] * kh, seat[1] + sw[1] * kh];
  const gpl = place(C, floorHome, 1, kh);
  gs.pose.expr = { state: "fakeSleep", wing: -1 };
  const gat = { x: gpl.x, y: gpl.y, k: gpl.k, yaw: -35, on: "floor" }, gr = probe(girl, gs.pose, gat), from = toScreen(C, [820, 760]);
  logSurface({ id: "floor", a: [0, gat.y], b: [1080, gat.y] });
  x.face(gr.head[0], gr.head[1], 0.5 * gat.k);
  const fig = drawStock(girl, gs.pose, gat) + gloryFace({ id: "gf7b", head: gr.head, k: gat.k, from, level: 1 });
  const light = handLight({ at: from, k: 600 * C.z, level: 1, t });
  return frameOut(S.back + S.mid + light + fig + S.front + S.light, seedOf(t));
}

export const shots = [{ shot: 5, draw: draw5 }, { shot: 6, draw: draw6 }, { shot: 7, draw: draw7 }, { shot: "7b", draw: draw7b }];

// Hand of Glory, slice p1a = shots 1, 2 (SHOT-SPEC-P1 lines 73-111, 10 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Frame order (R2): LK.mood -> S.back + S.mid + H.light + girl + H.back + thief (off-frame holder) + H.front + S.front + S.light + grade + vignette + grain.
// Shot 1 = the push on the sleeping girl, the Hand held out of the dark by a sleeve from the right edge, her eye opens a slit from 1.75.
// Shot 2 = ECU on her camera-side eye, the flame light slides over it, the lid quivers shut at 3.30-3.50.
import { LK, resetIds, camBeats, toScreen, place, settle, moodFor } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { makeStock, drawStock, resetIds as resetStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface, heldProp } from "../../../../tools/svg2d/lib/contacts.mjs";
import { handOfGlory, gloryRim, gloryFace, HOLD_AT } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;

// R3 people. The thief slots (square / bonnet / powder / gown / soot) are in the stock now, so the exact R3 calls are live.
const thief = makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" });
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
const G = actor(girl, { dir: -1 }), GSIT = G.sit(50.20);        // R7: ONE clip for shots 1-17b, tc = t + 1.65
const T = actor(thief, { dir: -1 }), TREACH = T.reach(12);      // shots 1, 2: tc = t + 1.2 (arm fully out from frame 0)
const KH = 520, KT = 600;                                        // home k: girl, thief

// dry draw: head + hands logged by the figure (logs put back, so the gates see every limb once)
const LOGS = ["__ARMLOG", "__LEGLOG", "__HANDLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
function probe(person, pose, at) {
  const keep = LOGS.map((n) => [n, globalThis[n]]); for (const n of LOGS) globalThis[n] = [];
  drawStock(person, pose, at);
  const hands = globalThis.__HANDLOG.filter((e) => e.owner?.startsWith(person.owner + ".")), head = globalThis.__HEADLOG.at(-1)?.head;
  for (const [n, v] of keep) globalThis[n] = v;
  return { hands, head };
}

// ---- the shared frame: shot 1 and 2 differ only in camera, path, girl face, th
// beats: camBeats list; path(tt) -> home origin of the Hand; face(t) -> girl expr
function frame(t, x, o) {
  resetIds(); resetStock(); LK.mood(o.th);
  const C = camBeats(t, o.beats), C_at = (tt) => camBeats(tt, o.beats);
  const handPath = (tt) => toScreen(C_at(tt), o.path(tt));
  // the Hand first (its flame row drives the set's own Hand fall and the face pull)
  const sw = G.seatW(), seatH = [470, 1920], floorHome = [seatH[0] - sw[0] * KH, seatH[1] + sw[1] * KH];
  const gAt = { ...place(C, floorHome, 1, KH), on: "floor" };
  const gs = play(t + 1.65, GSIT), gpose = gs.pose;
  gpose.expr = o.face(t);
  gAt.yaw = gs.yaw;
  const gp = probe(girl, gpose, gAt), head = gp.head, nose = [head[0] - 0.12 * gAt.k, head[1] + 0.08 * gAt.k];
  const H = handOfGlory({ path: handPath, L: (o.L ?? 540) * C.z, state: "held", fire: "lit4", view: "back", t, id: "hg",
    breath: { nose, k: KH * C.z, phase: 0 } });
  const homeOf = (s) => [C.x + (s[0] - 540) / C.z, C.y + (s[1] - 960) / C.z];
  const S = settle(C, { t, fire: 0.85, hand: 1, handAt: homeOf(H.flameRow) });
  x.face(head[0], head[1], 0.5 * gAt.k);
  logSurface({ id: "floor", a: [0, toScreen(C, [0, S.A.floor])[1]], b: [1080, toScreen(C, [0, S.A.floor])[1]] });
  // girl (rim + face pull from the Hand)
  const gfig = gloryRim(drawStock(girl, gpose, gAt), { id: "rimg", at: head, from: H.flameRow, k: gAt.k, level: H.level });
  const gsvg = gfig + gloryFace({ id: "gfg", head, k: gAt.k, from: H.flameRow, level: H.level });
  // thief: off-frame holder (R9). Hand origin = the target; shift him so his grip lands on it.
  const tAt = { ...place(C, [1250, 1700], 1, KT), on: "floor", yaw: undefined };
  const ts = play(t + 1.2, TREACH), tpose = ts.pose; tAt.yaw = ts.yaw;
  const Lh = (o.L ?? 540) * C.z;
  const target = handPath(t);
  const grabbed = (at) => {
    const far = probe(thief, tpose, at).hands.sort((a, b) => Math.abs(b.grip[0] - at.x) - Math.abs(a.grip[0] - at.x))[0];
    const S2 = far.owner.split(".")[1], p2 = { ...tpose, hands: { ...tpose.hands, [S2]: { ...tpose.hands[S2], pose: "grip" } } };
    const g = probe(thief, p2, at).hands.find((e) => e.owner === far.owner).grip;
    return { p2, hp: heldProp({ id: "glory", hand: { grip: g, ang: 0 }, by: far.owner, grip: [HOLD_AT[0] * Lh, -HOLD_AT[1] * Lh], k: 1, turn: false }) };
  };
  let r = grabbed(tAt);
  tAt.x += target[0] - r.hp.x; tAt.y += target[1] - r.hp.y;
  r = grabbed(tAt);
  const tsvg = drawStock(thief, r.p2, tAt);
  return S.back + S.mid + H.light + gsvg + H.back + tsvg + H.front + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(o.seed);
}

// ------------------------------------------------------------------------------------------------ shot 1
const B1 = [[0, { z: 1, y: 870 }], [1.6, { z: 1.35, x: 470, y: 740 }], [2.4, { z: 1.42, x: 470, y: 740 }]];   // director 10 Dec: every camera y - 90
const path1 = (tt) => { const s = Math.pow(Math.min(1, Math.max(0, tt) / 2.0), 0.8); return [940 - 200 * s, 1290 - 40 * s]; };   // director 10 Dec: moves from frame 0
function draw1(t, x) {
  return frame(t, x, { th: moodFor("1").th, beats: B1, path: path1, L: 620, seed: 11,
    face: (tt) => (tt < 1.75 ? { state: "fakeSleep", wing: -1 } : { state: "slit", slit: E((tt - 1.75) / 0.13), flame: 1 }) });
}

// ------------------------------------------------------------------------------------------------ shot 2
const B2 = [[2.40, { z: 2.1, x: 470, y: 830 - 90 }], [4.05, { z: 2.25, x: 470, y: 833 - 90 }]];   // director 10 Dec: wider
const path2 = (tt) => [tt < 3.20 ? lerp(720, 640, E((tt - 2.40) / 0.80)) : lerp(640, 760, E((tt - 3.20) / 0.85)), 1290];
function face2(tt) {
  if (tt < 3.30) return { state: "slit", slit: 1, flame: 1 };
  if (tt >= 3.50) return { state: "fakeSleep", wing: -1 };
  const s = tt < 3.37 ? lerp(1, 0.5, (tt - 3.30) / 0.07) : tt < 3.43 ? lerp(0.5, 0.9, (tt - 3.37) / 0.06) : lerp(0.9, 0, (tt - 3.43) / 0.07);
  return { state: "slit", slit: s, flame: 1 };
}
function draw2(t, x) {
  // the Hand's earlier path points (flame drag) at tt < 2.40 sit on the camera's first beat (camBeats clamps), path2 holds at 720
  return frame(t, x, { th: moodFor("2").th, beats: B2, path: (tt) => (tt < 2.40 ? [720, 1290] : path2(tt)), seed: 22, face: face2 });
}

export const shots = [{ shot: 1, draw: draw1 }, { shot: 2, draw: draw2 }];

// Painted Skin, board slice p2c = shots 24-27 (SHOT-SPEC-P2.md lines 150-212, SHOT-SPEC-P1.md rules, SLICES.md Departure 1 / 6 / 14; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions.
// SHOT 24 (depth run, Departure 1): both play the stock A.run pose at tc = 1.5 + u (past the 0.4 s ease-in) at yaw 180; the plan point moves vg along the lane. vg = d pose.root[2] / dt (the clip travels through pose.root, state.x stays 0),
//   measured once over tc 1.5..3.5 (hh/s) x 25.5 cm (x 1.06 for the Taoist, whose k carries 1.06). The camera is the PW.shotBeats g24 track, 300 cm north of the Taoist at his speed. The Taoist carries the sword (carry, near-camera-left hand L).
// SHOT 25: Crone = A.sit(60) held at tc 2.0 + u (yaw 45; spec 60 trips FOOT_OFF 0.43 > 0.35, 45 is clean), feet [-370, 85] on the mattress (h 55). The wipe is reachTo on Wang's chest anchor +- 0.15 hh sine 1 Hz; the silk cloth is holdProp in her R hand. Wang headInBed from the s3WangFace anchor.
//   Set order: back, Wang's head, MID (quilt hides his body), the crone + cloth (she sits nearer than the quilt), front, light.
// SHOT 26: the same pose + wipe at k 1775; her `at` is solved once (reference t 56.40, wipe offset 0) so the R wrist lands on (540, 962); pose.sleeveBack / sleeveArm "R".
// SHOT 27: the sit clip's up phase (tc = 58.35 + u: down 1.5 + hold 56.4 + bridge 0.45), then turnTo -90, then the elder run at 1.5x cadence; the Taoist = A.strike({ up: 1.2, wait: 0.2 }) at the clip's own yaw 35 (the arc is built for 35: at yaw 90 the blow would
//   foreshorten), sword holdProp in his far hand (L). The crone's skin colour runs through a per-step preset copy (cached).
// LIB GAP (same as p1d): headInBed's face ctx has no `sp`, which scholarFace reads: a local copy of Wang whose def.face adds it.
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PB from "../../../../tools/svg2d/lib/legend-pskin-bedroom.mjs";
import * as PL from "../../../../tools/svg2d/lib/legend-pskin-lane.mjs";
import * as PP from "../../../../tools/svg2d/lib/legend-pskin-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered, headInBed } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play, bridge } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp, carry } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { torso } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { floorPool, bodyLight, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const HH = 25.5, LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a, b, u) => "#" + hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], u)).toString(16).padStart(2, "0")).join("");

const wang = preset("scholar-blue", { owner: "wang" });
const wangBed = { ...wang, def: { ...wang.def, face: (F, c, fb, ctx) => wang.def.face(F, c, fb, { ...ctx, sp: wang.def.faceSpec(ctx.id) }) } };
const chen = preset("wife-pine", { owner: "chen" });
const tao = preset("taoist-grey", { owner: "taoist" });
const taoNoSword = { ...tao, layers: (tao.layers ?? []).filter((l) => l !== "backSword") };   // the sword is out (shot 23): no sheath / hilt on his back
const crone = preset("servant-brown", { owner: "crone" });
const Ac = actor(chen, { dir: 1 }), At = actor(tao, { dir: 1 }), Acr = actor(crone, { dir: 1 }), AcrL = actor(crone, { dir: -1 });

// DEPARTURE: the spec puts her feet on the mattress (h 55); A.sit seats her at her own knee height above her feet, so she would hover 50 cm over the mattress (head 176 px above the calc 338, 756).
// So her feet stand at h 22 (a seat on the quilt's soft edge, calc head 338, 756).
const FLOOR_H = 22;   // solved from the spec's calc head 338, 756 (h 0 gives head y 874, h 55 gives ~580): the bed's edge sag + her seat on the quilt
let LT = null;
const light = (x) => (LT ??= PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 }));
const mood = (n) => { PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)); return PK.SHOT_TH[n]; };
const finish = (set, t) => set + PK.grade() + PK.vignette() + PK.grain(Math.round(t * 30));
const mouthExpr = (x, id, t, other) => { const m = x.talk(id, t); return m > 0.03 ? { state: "talk", talk: m } : other; };
const off = (fn) => { const sv = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { globalThis[g] = null; }); try { return fn(); } finally { LOGS.forEach((g, i) => { globalThis[g] = sv[i]; }); } };
// a test draw with the logs captured (and kept off the real logs): the last log entry of `key` for `owner`
function probeLog(person, pose, at, key, pick) {
  const sv = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { globalThis[g] = []; });
  try { drawLayered(person, pose, at); return pick(globalThis[key]); } finally { LOGS.forEach((g, i) => { globalThis[g] = sv[i]; }); }
}
const probeHead = (person, pose, at) => probeLog(person, pose, at, "__HEADLOG", (L) => L.at(-1).head);
const probeWrist = (person, pose, at, side) => probeLog(person, pose, at, "__HANDLOG", (L) => L.filter((e) => e.owner === `${person.owner}.${side}`).at(-1).wrist);

// ------------------------------------------------------------------------------------------------ shot 24
const VG = (() => {   // ground speed of the stock run, hh/s, over tc 1.5 .. 3.5 (steady part)
  const m = (p, A) => { const c = A.run(8), r = (t) => play(t, c).pose.root[2]; return (r(3.5) - r(1.5)) / 2; };
  return { t: m(tao, At), c: m(chen, Ac) };
})();
const VT = VG.t * HH * 1.06, VC = VG.c * HH;   // cm/s
if (process.env.DBG24) console.error("VT", VT, "VC", VC);
// FIX S9 / P CROSS (chen, 51.77-53.70): seen from behind the stock pump folds each forearm up in the picture plane and the flat arms cross over the back
// (0.59 head widths over the midline). Local helper: both elbows and hands stay outside their own shoulder (x +-0.95 / +-0.85 hh), heights and depth from the clip.
const outArms = (pose, per) => { const T = torso(pose, per.fig.P), h = pose.hands; return { ...h, ...Object.fromEntries(["L", "R"].map((S) => { const sx = S === "L" ? 1 : -1, a = h[S], sh = S === "L" ? T.sL : T.sR, pump = 0;
  return [S, { ...a, at: [sx * (0.56 + 0.45), sh[1] - 1.75, sh[2] + (a.at[2] - 4.6) * 0.1], elbow: [sx * 2.2, sh[1] - 0.9, sh[2] - 0.4] }]; })) }; };
let BEATS24 = null;
const beats24 = (x) => (BEATS24 ??= PW.shotBeats(x.T, { g24: [950, 950 + VT * 2.0] }));
const sword24 = (k) => PP.holdSpec("sword", k / HH, {});   // S24 starts with the sword in his LEFT hand, lowered (the carry hand hangs at his hip, blade up and leaning back: rot0 150 = blade out of frame, 210 = blade over his head, 180 is the one that clears both)
let CARRY = null;
function draw24(t, x) {
  const th = mood(24), u = t - x.t0, tc = 1.5 + u;
  // FIX S9: framed knee-up (the stock depth run cannot show the stride in the picture, so planted feet would slide on the scrolling paving): bigger and lower, feet out
  const v = { ...PW.viewAt(t, beats24(x)), F: 2600, cy: 1300 }, cam = PW.camera(v);
  const P = PL.laneParts(v, t, { threat: th });
  const person = (A, who, y0, v0, px, k1, pers, extra) => {
    const q = cam.project([px, y0 + v0 * u, 0]), k = k1 * HH * q.s;
    return { q, k };
  };
  // the Taoist (right of Chen in the picture): plan [-30, 950 + VT u]
  const tq = cam.project([-30, 950 + VT * u, 0]), tk = 1.06 * HH * tq.s;
  CARRY ??= carry(At, [At.run(8)], "L", sword24(100), {});
  const tcarry = carry(At, [At.run(8)], "L", sword24(tk), {});
    // FIX S9: the robe and the framing hide his legs, so the stride shows in the body: a step bounce (one per 0.4 s), a side lean and a deeper hem sway
  const ts = tcarry.play(tc), ph = 2 * Math.PI * tc / 0.8, tpose = { ...ts.pose, expr: "stern", side: (ts.pose.side ?? 0) + 5 * Math.sin(ph), sway: (ts.pose.sway ?? 0) * 2.5 };
  { const T = torso(tpose, tao.fig.P), hs = tpose.hands; tpose.hands = { ...hs, ...Object.fromEntries(["L", "R"].map((S) => { const sx = S === "L" ? 1 : -1, sh = S === "L" ? T.sL : T.sR; return [S, { ...hs[S], elbow: [sx * 1.1, sh[1] - 1.0, sh[2] - 0.3] }]; })) }; }   // elbows out (the flat arm flipped its elbow side as the lean moved the wrist: ARM_POP)
  const tAt = { x: tq.x + 0.06 * tk * Math.sin(ph), y: tq.y - 0.05 * tk * Math.abs(Math.sin(ph)), k: tk, yaw: 180, on: "floorT" };
  logSurface({ id: "floorT", a: [0, tq.y], b: [1080, tq.y] });
  // Chen leads: plan [30, 990 + VC u] (she pulls ahead)
  const cq = cam.project([30, 990 + VC * u, 0]), ck = HH * cq.s;
  const cs = play(tc, Ac.run(8)), cpose = { ...cs.pose, expr: "fear", root: [cs.pose.root[0], 2.9 + (cs.pose.root[1] - 2.9) * 0.3, cs.pose.root[2]], hands: outArms(cs.pose, chen) };
  const cAt = { x: cq.x, y: cq.y, k: ck, yaw: 180, on: "floorC" };
  logSurface({ id: "floorC", a: [0, cq.y], b: [1080, cq.y] });
  const lamp = [540, 260];
  const chenSvg = drawLayered(chen, cpose, cAt);
  const chenL = bodyLight(chen, cpose, cAt, { from: lamp, col: PK.E.lantern, a: 0.3 });
  const taoSvg = drawLayered(taoNoSword, tpose, tAt);
  const sw = tcarry.hold(taoNoSword, { pose: tpose }, tAt);
  const taoL = bodyLight(taoNoSword, tpose, tAt, { from: lamp, col: PK.E.lantern, a: 0.3 });
  const pools = floorPool({ x: tq.x, y: tq.y, rx: 1.4 * tk, col: PK.E.lanternPool, k: 0.4 }) + floorPool({ x: cq.x, y: cq.y, rx: 1.4 * ck, col: PK.E.lanternPool, k: 0.4 });
  void person; void CARRY;
  const set = P.back + P.mid + pools + chenSvg + chenL + taoSvg + sw.svg + taoL + P.front + P.light(faceBoxes());
  return finish(set, t);
}

// ------------------------------------------------------------------------------------------------ shot 25 / 26 (the wipe)
const wipeOff = (t, amp) => (t < 55.10 ? Math.sin(2 * Math.PI * (t - 53.75)) * amp : Math.sin(2 * Math.PI * (55.10 - 53.75)) * amp * (1 - ease((t - 55.10) / 0.15)));
function cronePose(t, u, headTurn) {
  const s0 = play(2.0 + u, Acr.sit(60));
  const turn = ease((t - 55.15) / 0.30);
  const pose = { ...s0.pose, head: { ...(s0.pose.head ?? {}), yaw: 35 * turn * headTurn, nod: (s0.pose.head?.nod ?? 0) - 10 * turn * headTurn } };
  return { pose, Y: 45, x: 0 };
}
function draw25(t, x) {
  const th = mood(25), u = t - x.t0, dur = x.t1 - x.t0, L = light(x);
  const v = PW.view("s3-bed-med", { F: lerp(1000, 1040, ease(u / dur)) }), cam = PW.camera(v);
  const lampLv = PW.lampLevel(L.level("lamp", t), t);
  const fq = cam.project([-370, 85, FLOOR_H]), k = HH * fq.s;
  const base = cronePose(t, u, 1);
  const chestQ = cam.project(PW.ANCHORS.s3WangChest);
  const w = wipeOff(t, 0.15);
  const st1 = reachTo(Acr, base, "R", () => [(chestQ.x + w * k - fq.x) / k, (fq.y - chestQ.y) / k], { t, t0: 53.75, ramp: 0.01, step: false, pose: "hold" });
  const pose = { ...st1.pose, expr: mouthExpr(x, "L13", t, "warm") };
  const at = { x: fq.x + st1.x * k, y: fq.y, k, yaw: 45, on: "mattress" };
  logSurface({ id: "mattress", a: [0, fq.y], b: [1080, fq.y] });
  const cronySvg = drawLayered(crone, pose, at);
  const cloth = holdProp(crone, pose, at, "R", PP.holdSpec("silk", k / HH, { drape: 0.3 }));
  const head = probeHead(crone, pose, at); x.face(head[0], head[1], 0.5 * k);
  if (process.env.DBG) console.error("crone25 head", head, "k", k);
  const lampQ = cam.project(PW.ANCHORS.s3Lamp);
  const cl = bodyLight(crone, pose, at, { from: [lampQ.x, lampQ.y], col: PK.E.lamp, a: 0.35 });
  const pq = cam.project([-370, 110, 0]);
  const pool = floorPool({ x: pq.x, y: pq.y, rx: 1.4 * k, col: PK.E.lampPool, k: 0.6 });
  // Wang: head on the pillow, eyes open, no blink, the quilt to the chin (calc 395, 935, k 94 at F 1000)
  const wq = cam.project(PW.ANCHORS.s3WangFace), wk = 94 * (v.F / 1000);
  const wangSvg = headInBed(u, { person: wangBed, rise: 99, x: wq.x, y: wq.y, k: wk, dir: -1, door: -1, turn: 0, expr: { state: "calm", blink: 0 }, cover: true });
  x.face(wq.x, wq.y, 0.5 * wk);
  const S = PB.bedroom(v, t, { lamp: lampLv, lampFallen: 0, door: 1, faces: faceBoxes(), quiltFront: true });
  return finish(S.back + pool + wangSvg + S.mid + cronySvg + cl + cloth.svg + S.front + S.light, t);
}

let AT26 = null;
function draw26(t, x) {
  const th = mood(26), u = t - x.t0, dur = x.t1 - x.t0, L = light(x), k = 1775;
  const v = PW.view("s3-wrist", { F: lerp(6500, 6700, ease(u / dur)) });
  const lampLv = PW.lampLevel(L.level("lamp", t), t);
  const base = cronePose(t, u, 0);
  const tgt0 = [0.55, 2.1];   // a fixed hh point in front of / above the pelvis: the pose is what matters; `at` then moves the wrist onto (540, 962)
  const wob = (tt) => Math.sin(2 * Math.PI * (tt - 53.75)) * 0.05;   // +-0.05 hh
  const st1 = reachTo(Acr, base, "R", () => [tgt0[0] + wob(t), tgt0[1]], { t, t0: 53.75, ramp: 0.01, step: false, pose: "hold" });
  const sb = Math.max(0.004, ease((t - 56.60) / 0.47));   // FIX P SNAP 56.60-56.77: the greenWrist layer (cuff + glove edge) only draws at sleeveBack > 0 and popped in there: it is in from the first frame
  // FIX P HAND_EDGE (crone.L 56.42-57.85): her far hand's wrist sat at the bottom edge with the hand outside the frame ("loose at the edge"): the left hand goes 0.2 hh lower, so the whole hand is out of frame
  const hL = st1.pose.hands?.L, pose = { ...st1.pose, hands: { ...st1.pose.hands, ...(hL ? { L: { ...hL, at: [hL.at[0], hL.at[1] - 0.2, hL.at[2]] } } : {}) }, sleeveBack: sb, sleeveArm: "R", expr: "warm" };
  // solve `at` once: the R wrist of the reference pose (t 56.40, wipe 0) lands on (540, 962)
  if (AT26 == null) {
    const r = reachTo(Acr, cronePose(56.40, 2.5, 0), "R", () => [tgt0[0], tgt0[1]], { t: 56.40, t0: 53.75, ramp: 0.01, step: false, pose: "hold" });
    const a0 = { x: 0, y: 0, k, yaw: 45, on: "floor" }, wr = off(() => probeWrist(crone, { ...r.pose, sleeveBack: 0, sleeveArm: "R", expr: "warm" }, a0, "R"));
    AT26 = { x: 540 - wr[0], y: 962 - wr[1] };
  }
  const at = { x: AT26.x + st1.x * k, y: AT26.y, k, yaw: 45, on: "mattress" };
  logSurface({ id: "mattress", a: [0, at.y], b: [1080, at.y] });
  const croneSvg = drawLayered(crone, pose, at);
  const cloth = holdProp(crone, pose, at, "R", PP.holdSpec("silk", k / HH, { drape: 0.3 }));
  const cl = bodyLight(crone, pose, at, { from: [900, 300], col: PK.E.lamp, a: 0.3 });
  const S = PB.bedroom(v, t, { lamp: lampLv, lampFallen: 0, door: 1, faces: faceBoxes(), quiltFront: true });
  void th;
  return finish(S.back + S.mid + croneSvg + cl + cloth.svg + S.front + S.light, t);
}

// ------------------------------------------------------------------------------------------------ shot 27
const SIT_UP = 0.45 + 1.5 + (60 - 1.5 - 1.2 - 0.9), SIT_END = SIT_UP + 1.2 + 0.45;
// FIX S27 (Sol 27 + 18): she is up EARLIER (the same sit clip, started SH s before the shot: she is already rising at the cut) so the turn is 58.65 and the dash toward the window runs 59.01 -> 59.70 (0.7 s, travel computed from the clip's own ground speed, no slide).
// The Taoist plays the SAME clip as p2d's shot 28 (strike up 1.2, wait 0, clip start 58.77, blow lands 60.17): at the end of this shot (59.70) the sword is RAISED (arc 0.93 of 1.2 s done), no downswing, and shot 28 starts on that pose.
const SH = 0.55, TURN_T0 = 59.10 - SH, T_STRIKE0 = 58.77, CAD = 1.6, BD = 0.25, TCG = 1.2;   // TCG: the stride starts at the stock clip time 1.2 (past its 0.4 s speed ramp), so she is at full speed from the first step
let TURN = null, RUN = null, TURN_END = null, RUN_G0 = null;
const skinCache = new Map();
function croneAt(w) {   // the skin goes cream #e9e4dc, shadow tone to match
  const i = Math.round(clamp(w) * 6);
  if (!skinCache.has(i)) skinCache.set(i, i === 0 ? crone : preset("servant-brown", { owner: "crone", colours: { skin: mixHex("#e6bf9e", "#e9e4dc", i / 6), skinS: mixHex("#d7ab8a", "#cfc9bf", i / 6) } }));
  return skinCache.get(i);
}
function draw27(t, x) {
  const th = mood(27), u = t - x.t0, dur = x.t1 - x.t0, L = light(x);
  const v = PW.view("s3-fight", { cx: 400, F: lerp(900, 930, ease(u / dur)) }), cam = PW.camera(v);
  const lampLv = PW.lampLevel(L.level("lamp", t), t);
  // ---- the old woman
  const fq = cam.project([-370, 85, FLOOR_H]), k = HH * fq.s;
  const stand = play(SIT_UP + 1.2, Acr.sit(60));   // the end of the up phase (SIT_END would add the clip's own 0.45 s bridge-out that she skips here: a foot jump at the turn)
  TURN ??= turnTo(Acr, { pose: stand.pose, Y: stand.yaw, x: 0 }, -90, { dur: 0.36 });
  RUN ??= AcrL.run(8);
  TURN_END ??= play(TURN.dur, TURN); RUN_G0 ??= play(TCG, RUN);
  const tEnd = TURN_T0 + TURN.dur;
  let cs;
  if (t < TURN_T0) { const s = play(SIT_UP + (t - x.t0) + SH, Acr.sit(60)); cs = { pose: s.pose, yaw: s.yaw, x: 0 }; }
  else if (t < tEnd) { const s = play(t - TURN_T0, TURN); cs = { pose: s.pose, yaw: s.yaw, x: 0 }; }
  else if (t < tEnd + BD) { const g = bridge({ pose: TURN_END.pose, Y: -90, x: 0 }, { pose: RUN_G0.pose, Y: -90, x: RUN_G0.x }, (t - tEnd) / BD, { first: "R" }); cs = { pose: g.pose, yaw: g.Y, x: g.x }; }   // stand -> first stride in 0.25 s (the stock run clip takes 0.7 s for this)
  else { const s = play(TCG + CAD * (t - tEnd - BD), RUN); cs = { pose: s.pose, yaw: -90, x: s.x }; }   // the stride: the pelvis travels through pose.root (feet planted), x stays 0
  const cpose = { ...cs.pose, expr: "fear" };
  const person = croneAt(ease((t - 58.40) / 0.20));
  const at0 = { x: fq.x, y: fq.y, k, yaw: cs.yaw, on: "mattress" };
  const cAt = { ...at0, x: at0.x + cs.x * k };
  logSurface({ id: "mattress", a: [0, fq.y], b: [1080, fq.y] });
  const croneSvg = drawLayered(person, cpose, cAt);
  const head = probeHead(person, cpose, cAt); x.face(head[0], head[1], 0.5 * k);
  if (process.env.DBG) console.error("crone27 head", head, "k", k, "tao k");
  const lampQ = cam.project(PW.ANCHORS.s3Lamp);
  const cl = bodyLight(person, cpose, cAt, { from: [lampQ.x, lampQ.y], col: PK.E.lamp, a: 0.3 });
  // ---- the Taoist: strike (up 1.2, wait 0.2, blow 59.30-59.50), sword in his far hand (L)
  const tq = cam.project([-280, 40, 0]), tk = 1.06 * HH * tq.s;
  const ts = play(Math.max(0, t - T_STRIKE0), At.strike({ up: 1.2, wait: 0 }));
  const tpose = { ...ts.pose, expr: mouthExpr(x, "L14", t, "stern") };
  // FIX P ARM_POP (taoist.L 59.37): in the wind-up the flat arm swapped its elbow side as the hand passed the shoulder line: the elbow hangs UNDER the hand through the whole swing
  { const hL = tpose.hands?.L; if (hL?.at) tpose.hands = { ...tpose.hands, L: { ...hL, elbow: [hL.at[0], hL.at[1] - 1.2, hL.at[2]] } }; }
  const tAt = { x: tq.x, y: tq.y, k: tk, yaw: ts.yaw, on: "floorT" };
  logSurface({ id: "floorT", a: [0, tq.y], b: [1080, tq.y] });
  const taoSvg = drawLayered(taoNoSword, tpose, tAt);
  const sw = holdProp(taoNoSword, tpose, tAt, "L", PP.holdSpec("sword", tk / HH, { rot0: 230 }));
  const th2 = probeHead(taoNoSword, tpose, tAt); x.face(th2[0], th2[1], 0.5 * tk);
  const taoL = bodyLight(taoNoSword, tpose, tAt, { from: [lampQ.x, lampQ.y], col: PK.E.lamp, a: 0.3 });
  const pq = cam.project([-330, 60, 0]);
  const pool = floorPool({ x: pq.x, y: pq.y, rx: 1.6 * tk, col: PK.E.lampPool, k: 0.6 });
  const S = PB.bedroom(v, t, { lamp: lampLv, lampFallen: 0, door: 1, faces: faceBoxes(), quiltFront: true });
  void th;
  return finish(S.back + pool + S.mid + taoSvg + taoL + sw.svg + croneSvg + cl + S.front + S.light, t);
}

export const shots = [{ shot: 24, draw: draw24 }, { shot: 25, draw: draw25 }, { shot: 26, draw: draw26 }, { shot: 27, draw: draw27 }];

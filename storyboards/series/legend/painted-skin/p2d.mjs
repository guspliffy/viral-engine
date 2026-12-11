// Painted Skin, board slice p2d = shots 28-31 (SHOT-SPEC-P2.md lines 213-286, SLICES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions.
// Frame order (bedroom): PB.bedroom is called AFTER the people (faceBoxes needs their heads), then: S.back -> floor pools -> people / creature far to near (each + bodyLight) -> S.mid -> S.front -> S.light -> PK.grade -> vignette -> grain.
// 28 s3-fight cx 400 (crone hobbles from 27 and freezes at the blow, PS.slideOff from 60.30, PS.allFours from 60.83, the brush falls 60.57-60.90); 29 s3-screen (paper shadows + PS.smokeBurst in the room);
// 30 s3-gourd (head target, near hand = gourd, far hand = cork, the SAME smokeBurst clock t - 62.60 with o.to); 31 push s3-skin-roll -> s3-brush-floor (kneel + roll + brush).
// DEPARTURES (also in the report): see the NOTE lines next to each.
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PB from "../../../../tools/svg2d/lib/legend-pskin-bedroom.mjs";
import * as PS from "../../../../tools/svg2d/lib/legend-pskin-creature.mjs";
import * as PP from "../../../../tools/svg2d/lib/legend-pskin-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { skinCloth } from "../../../../tools/svg2d/lib/folklore/stock/skin.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { torso } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { floorPool, bodyLight, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface, logProp } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const HH = 25.5, F30 = 1 / 30, D2R = Math.PI / 180;

const girl = preset("girl-loops", { owner: "girl" });
// the old woman after 58.60-58.80 (shot 27): skin #e9e4dc (skinS pulled the same way)
const crone = preset("servant-brown", { owner: "crone", colours: { skin: "#e9e4dc", skinS: "#c9c3ba" } });
// the Taoist: the sword in the hand (28, 29) = no sword on the back; the gourd in the hand (30, 31) = no gourd on the belt
const tao = preset("taoist-grey", { owner: "taoist", layers: ["crossCollar", "hairPin", "beltGourd"] });
const tao2 = preset("taoist-grey", { owner: "taoist", layers: ["crossCollar", "hairPin", "backSword"] });
const tao3 = preset("taoist-grey", { owner: "taoist", layers: ["crossCollar", "hairPin", "backSword", "beltGourd"] });   // shot 31: the sword on his back AND the gourd hung on the belt (it was in his hand at the end of 30)
const her = PS.demon();
const Ac = actor(crone, { dir: -1 }), At = actor(tao, { dir: 1 }), At2 = actor(tao, { dir: -1 }), A3 = actor(tao2, { dir: -1 }), Ah = actor(tao2, { dir: 1 });
const E30 = process.env.P30 ? JSON.parse(process.env.P30) : {};
const A3g = Ah;   // shot 30: the Taoist stands at the RIGHT of the frame (as his silhouette did in 29), the cloud is left of the gourd
const Ad = actor(her, { dir: 1 });

let LT = null;
const light = (x) => (LT ??= PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 }));
const mood = (n) => { PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)); return PK.SHOT_TH[n]; };
const finish = (set, t) => set + PK.grade() + PK.vignette() + PK.grain(Math.round(t * 30));
// a floor line LOCKED to the world: horizontal on screen, its start is the world point the thing stands on, so a camera creep / push / shake moves the line with the floor (a foot or a prop on it only "slides" when it really moves over the floor)
const worldFloor = (id, cam, w) => { const a = cam.project(w); logSurface({ id, a: [a.x, a.y], b: [a.x + 1000, a.y] }); };
const lampPx = (cam) => { const q = cam.project(PW.ANCHORS.s3Lamp); return [q.x, q.y]; };
const room = (x, t, v, th, o = {}) => PB.bedroom(v, t, { lamp: PW.lampLevel(light(x).level("lamp", t), t), door: 1, th, faces: faceBoxes(), ...o });

// ------------------------------------------------------------------------------------------------ the brush at rest (shots 28 end, 31): s3BrushFloor, rot 70
const BRUSH_REST = PW.ANCHORS.s3BrushFloor, BRUSH_ROT = 70;
function brushAtRest(cam, t, mul = 1) {
  const q = cam.project(BRUSH_REST), k = q.s * mul;
  worldFloor("floorB", cam, BRUSH_REST);
  logProp({ id: "brush", at: [q.x, q.y], base: [q.x, q.y], on: "floorB" });
  return PP.brush({ x: q.x, y: q.y, k, rot: BRUSH_ROT, t });
}

// ------------------------------------------------------------------------------------------------ shot 28
const T_LAND = 60.17, T_SLIDE = 60.30, T_FOURS = T_SLIDE + 20 * F30;   // blow lands; slideOff t 0 (= landing + 4 f); edge f 0-14, pile f 14-20 (Fable's 357c916 timing) -> all fours from 60.97 (drop 18 f ends 61.57)
const E28 = process.env.P28 ? JSON.parse(process.env.P28) : {};
// FIX PASS 11 Dec (key I10): the camera is IN (F 1350), the Taoist stands in the left third (deeper than the crone), the crone stands centre-right and drops
// to all fours with her head toward him: nothing overlaps, the sword arm and the blow are in the clear.
const CRONE_FEET = E28.cf || [-286, 100, 0], TAO_FEET = E28.tf || [-157, 130, 0];   // PSKIN_ALT=1 (sheet only): the spec point hides the demon behind the Taoist from 60.63, see the report
const BR28 = 1.4;                                          // the brush is drawn 1.4 x in shot 28 so it reads on a phone (shot 31 pushes in to it anyway)
const SHAKE = [[6, -3], [-6, 4], [3, -2]];                // 3 frames from the landing, +-6 px
function shake28(t) { const f = Math.floor((t - T_LAND) / F30 + 1e-6); return f >= 0 && f < 3 ? SHAKE[f] : [0, 0]; }
function draw28(t, x) {
  const th = mood(28), u = t - x.t0, dur = x.t1 - x.t0, base = PW.view("s3-fight"), sk = shake28(t);
  const v = PW.view("s3-fight", { ...(E28.v || {}), cx: (E28.cx ?? 540) + sk[0], cy: (E28.cy ?? base.cy) + sk[1], F: (E28.F ?? 1350) * lerp(1, 1390 / 1350, ease(u / dur)) }), cam = PW.camera(v);
  const lp = lampPx(cam), lv = PW.lampLevel(light(x).level("lamp", t), t), dir = -1;
  // ---- the old woman: hobbles (elder run clip, 1.5x cadence, tc 0.75 at 59.45) and stops at the blow with both feet down (tc 1.83)
  const qC = cam.project(CRONE_FEET), kC = HH * qC.s, sC = play(0.75 + (Math.min(t, T_LAND) - 59.45) * 1.5, Ac.run(2));
  const cpose = { ...sC.pose, expr: "fear" };
  // spec: her HEAD stops at the calc point (731, 863 at cx 400 = the projection of [-335, 120]): anchor the stop pose's head there
  const sStop = play(0.75 + (T_LAND - 59.45) * 1.5, Ac.run(2)), Ts = torso(sStop.pose, crone.fig.P), Ys = sStop.yaw * D2R, headOff = (Ts.head[0] * Math.cos(Ys) + Ts.head[2] * Math.sin(Ys)) * kC;
  const cAt = { x: qC.x - headOff + sC.x * kC, y: qC.y, k: kC, yaw: sC.yaw, on: "floor" };
  worldFloor("floor", cam, CRONE_FEET);
  const pileX = cAt.x + (E28.px ?? -1.7) * kC;                                                    // pileDx = -1.3 x facing (facing -1: screen right = behind her)
  const slide = () => PS.slideOff(her, crone, t - T_SLIDE, cAt, { pose: cpose, girl, face: "grind", pileDx: E28.pdx ?? -2 });
  // the demon's floor point while the skin leaves (the same head-target slideOff uses): all fours continues from it
  const Tc = torso(cpose, crone.fig.P), Yc = cAt.yaw * D2R, chx = cAt.x + (Tc.head[0] * Math.cos(Yc) + Tc.head[2] * Math.sin(Yc)) * kC;
  const dX = PS.atForHead(her, PS.inSkin(her, 0, { yaw: cAt.yaw, dir }).pose, { k: kC, yaw: cAt.yaw }, [chx, 0], { hunch: 1 }).x;
  if (process.env.DBG28) console.error("t", t.toFixed(2), "cAt.x", cAt.x.toFixed(0), "kC", kC.toFixed(0), "chx", chx.toFixed(0), "dX", dX.toFixed(0), "pileX", pileX.toFixed(0));
  let figSvg, lit;
  if (t < T_FOURS) { figSvg = slide(); lit = () => slide(); }
  else {
    const s = PS.allFours(her, t - T_FOURS, { dir, yaw: -90, drop: E28.drop ?? 36, steps: 0, lungeAt: Infinity });
    const pile = skinCloth(crone, "pile", 1, { at: { x: pileX, y: cAt.y, k: kC }, lining: girl, dir: -dir });
    const fAt = { x: dX, y: cAt.y, k: kC, yaw: s.yaw, on: "floor" }, f = () => PS.draw(her, s.pose, fAt, s.st);
    figSvg = pile + f(); lit = () => pile + f();
  }
  const pool = floorPool({ x: cAt.x, y: cAt.y, rx: 1.4 * kC, col: PK.E.lampPool, k: lv });
  const herLight = bodyLight(lit, null, { x: cAt.x, y: cAt.y, k: kC }, { from: lp, col: PK.E.lamp, a: 0.3 });
  // ---- the brush: out of the empty sleeve f 12-22 of the slide-off (60.70-61.03: 6 f fall, 4 f bounce of 0.3 hh), then at rest on s3BrushFloor.
  // The shot draws it (not slideOff's o.brush): the lib lands it beside the pile on the crone's floor line, shot 31 needs it at s3BrushFloor, rot 70.
  let brushSvg = "";
  if (t >= T_SLIDE + 12 * F30) {
    const q = cam.project(BRUSH_REST), s = clamp((t - (T_SLIDE + 12 * F30)) / (10 * F30)), x0 = chx - dir * 0.5 * kC, y0 = cAt.y - 2.3 * kC;
    if (s >= 1) brushSvg = brushAtRest(cam, t, BR28);
    else {
      let yy, rot;
      if (s < 0.6) { const a = s / 0.6; yy = lerp(y0, q.y, a * a); rot = lerp(15, BRUSH_ROT + 40, a); }                                   // falls
      else { const a = (s - 0.6) / 0.4; yy = q.y - 0.3 * kC * Math.sin(Math.PI * a); rot = lerp(BRUSH_ROT + 40, BRUSH_ROT, a) - 14 * Math.sin(Math.PI * a); }   // the one bounce
      const xx = lerp(x0, q.x, ease(Math.min(1, s / 0.8)));
      logProp({ id: "brush", at: [xx, yy], base: [xx, yy], free: "falling out of the skin" });
      brushSvg = PP.brush({ x: xx, y: yy, k: q.s * BR28, rot, t });
    }
  }
  // ---- the Taoist: strike with up 1.2 wait 0 (Departure 14 fallback: armcheck fails the 0.4 s wind-up, so it starts 0.8 s earlier = the clip starts 58.77, no faster arm); the 6 f blow ENDS = lands at 60.17
  const qT = cam.project(TAO_FEET), kT = HH * qT.s * 1.06, sT = play(t - (T_LAND - 1.4), At.strike({ up: 1.2, wait: 0 }));
  worldFloor("floorT", cam, TAO_FEET);
  const tAt = { x: qT.x + sT.x * kT, y: qT.y, k: kT, yaw: sT.yaw, on: "floorT" };
  const taoSvg = drawLayered(tao, sT.pose, tAt) + bodyLight(tao, sT.pose, tAt, { from: lp, col: PK.E.lamp, a: 0.3 });
  const sword = holdProp(tao, sT.pose, tAt, "L", PP.holdSpec("sword", kT / HH, { t }));
  const poolT = floorPool({ x: tAt.x, y: tAt.y, rx: 1.4 * kT, col: PK.E.lampPool, k: lv });
  const S = room(x, t, v, th);
  return finish(S.back + pool + poolT + figSvg + herLight + brushSvg + taoSvg + sword.svg + S.mid + S.front + S.light, t);
}

// ------------------------------------------------------------------------------------------------ shot 29
const T_BURST = 62.60;
const E29s = process.env.P29S ? JSON.parse(process.env.P29S) : {};
const FOURS29 = { dir: 1, yaw: 90, drop: 18, steps: 0, lungeAt: 2.10 };
const E29 = process.env.P29 ? JSON.parse(process.env.P29) : {};
function draw29(t, x) {
  const th = mood(29), u = t - x.t0, dur = x.t1 - x.t0;
  // FIX PASS 11 Dec (Sol 28): the camera is IN on the paper (the paper fills the frame, 856 px tall), the silhouettes are BIG (the Taoist ~1050 px, her lunge ~ 750 px long), the burst + smoke roll along the floor strip in front of the screen
  const v = PW.view("s3-screen", { F: (E29.F ?? 2250) * lerp(1, 1.04, ease(u / dur)) }), cam = PW.camera(v);
  const lv = PW.lampLevel(light(x).level("lamp", t), t);
  const dem = PS.allFours(her, t - 62.10 + 2.0, FOURS29), tt = At2.strike({ up: 1.2, wait: 0 }), tS = play(t - 61.30, tt);   // the same blow at 62.50-62.70; the wind-up starts 0.8 s before the cut so the arm is already rising at 62.10 (armcheck: no 0.4 s wind-up)
  const paper = (ctx) => {
    if (t >= T_BURST) return "";                                               // at 62.60 her silhouette leaves the paper
    const k = ctx.k * HH * (E29.sk ?? 0.95), by = ctx.proj(0, E29.dh ?? 45)[1], bx = (du) => ctx.proj(-400 + du, 0)[0];
    const dAt = { x: bx(E29.dx ?? -80), y: by, k, yaw: dem.yaw }, tAt = { x: bx(E29.tx ?? 70), y: ctx.proj(0, 0)[1] + (E29.ty ?? -120), k: ctx.k * HH * (E29.stk ?? 0.82), yaw: tS.yaw };
    const d = PS.shadow(her, dem.pose, dAt, dem.st, { col: PK.E.shadowPaper, op: 0.85, silent: true });
    const ts = PS.girlShadow(tao, tS.pose, tAt, { col: PK.E.shadowPaper, skirt: false });
    const sw = holdProp(tao, tS.pose, tAt, "L", PP.holdSpec("sword", tAt.k / HH, { sil: PK.E.shadowPaper, t })).svg;   // the SAME hand as shot 28 (CUT_HOLDER)
    if (process.env.DBG29) console.error("paper", dAt, tAt, d.length, ts.length, sw.length, ctx.k);
    return d + ts + sw;
  };
  const S = room(x, t, v, th, { screenShadow: paper });
  // the burst in the ROOM in front of the screen's foot: the lunge's last pose breaks into the 9 shapes, where her silhouette was
  const q = cam.project([-400 + (E29.dx ?? -80), E29.by ?? -205, 0]), lunge = PS.allFours(her, 2.10 + 0.4, FOURS29);
  const smoke = PS.smokeBurst(her, lunge.pose, t - T_BURST, { x: q.x, y: q.y, k: HH * q.s * (E29.bk ?? 1.1), yaw: 90 }, { st: lunge.st, dir: 1 });
  if (process.env.DBG29) console.error("q", q.x.toFixed(0), q.y.toFixed(0), q.s.toFixed(2));
  return finish(S.back + S.mid + smoke + S.front + S.light, t);
}

// ------------------------------------------------------------------------------------------------ shot 30
// the gourd's neck + cork in the prop's own frame (cm, from the grip): the cork centre (14 c, -18.7 - 24 c), the neck top (0, -17.5); the jump tilts / lifts the whole prop
function gourdPoint(h, kcm, lx, ly, jump) {
  const jp = clamp(jump), tilt = 9 * Math.sin(jp * Math.PI * 2) * D2R, dy = -6.5 * Math.sin(jp * Math.PI);
  const ax = lx * Math.cos(tilt) - ly * Math.sin(tilt), ay = lx * Math.sin(tilt) + ly * Math.cos(tilt) + dy, r = h.rot * D2R;
  return [h.x + (ax * Math.cos(r) - ay * Math.sin(r)) * kcm, h.y + (ax * Math.sin(r) + ay * Math.cos(r)) * kcm];
}
const corkAt = (t) => (t < 63.65 ? 0 : t < 63.78 ? 0.35 * ease((t - 63.65) / 0.13) : t < 64.85 ? 0.35 : t < 64.95 ? 0.35 * (1 - (t - 64.85) / 0.10) : 0);
// the 3 jumps sit on the smoke's 3 gulps (PS.smokeGulps: 63.95, 64.30, 64.65 on the burst clock), 6 f each, centred on the gulp: a smooth sine, no snap
const jumpAt = (t) => Math.max(0, ...[63.95, 64.30, 64.65].map((c) => Math.sin(Math.PI * clamp((t - (c - 3 * F30)) / (6 * F30)))));
function atRoom30(cam) { const q = cam.project([-400, -150, 0]); return { x: q.x, y: q.y, k: HH * q.s, yaw: 90 }; }
function draw30(t, x) {
  const NEAR = E30.near ?? "L", FAR = E30.far ?? "R";
  const th = mood(30), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s3-gourd", { F: lerp(1500, 1560, ease(u / dur)) }), cam = PW.camera(v);
  const lp = lampPx(cam), lv = PW.lampLevel(light(x).level("lamp", t), t);
  const k = 246, P = tao2.fig.P, at0 = { x: 790, y: 620 + P.head * k, k };
  const g = cam.project(PW.ANCHORS.s3GourdHands), cork = corkAt(t), jump = jumpAt(t), kcm = k / HH;
  const base = A3g.rest(u);
  // near hand = the gourd's grip (hold); far hand = the cork (the reach starts 0.2 s before the cut: the hand is already there at 63.60, no pop)
  let st1 = reachTo(A3g, base, NEAR, () => [(g.x - at0.x) / k, (at0.y - g.y) / k], { t: u, t0: -0.25, ramp: 0.25, pose: "hold", step: false });
  const at = { x: at0.x + st1.x * k, y: at0.y, k, yaw: st1.Y, on: "floor" };
  logSurface({ id: "floor", a: [0, at0.y], b: [1080, at0.y] });
  // the gourd from the near hand (a probe of the cork point: the far hand needs it; the real draw is the one holdProp logs below)
  const spec = { ...PP.holdSpec("gourd", kcm, { cork, jump, t }), turn: false, rot0: 0 };   // the gourd hangs upright from the near hand whatever the forearm angle (neck + cork up)
  const probe = holdProp(tao2, st1.pose, at, NEAR, spec), cp = gourdPoint(probe, kcm, 14 * cork, -18.7 - 24 * cork, jump);
  st1 = reachTo(A3g, st1, FAR, () => [(cp[0] - at0.x) / k, (at0.y - cp[1]) / k], { t: u, t0: -0.25, ramp: 0.25, pose: "hold", step: false });
  const at2 = { x: at0.x + st1.x * k, y: at0.y, k, yaw: st1.Y, on: "floor" };
  const person = drawLayered(tao2, st1.pose, at2) + bodyLight(tao2, st1.pose, at2, { from: lp, col: PK.E.lamp, a: 0.3 });
  const gh = holdProp(tao2, st1.pose, at2, NEAR, spec);
  // the smoke: the SAME call as shot 29 (t - 62.60), continued; the room point projected in THIS view; the stream into the gourd's neck
  const neck = gourdPoint(gh, kcm, 0, -17.5, jump), lunge = PS.allFours(her, 2.10 + 0.4, FOURS29);
  const smoke = PS.smokeBurst(her, lunge.pose, t - T_BURST, atRoom30(cam), { st: lunge.st, dir: 1, to: neck, streamAt: 1.20, cloud: E30.cloud ?? [260, 1560], cloudK: E30.ck ?? 215 });
  const pool = floorPool({ x: at2.x, y: Math.min(1860, at2.y), rx: 1.4 * k, col: PK.E.lampPool, k: lv * 0.5 });
  const S = room(x, t, v, th);
  return finish(S.back + pool + smoke + person + gh.svg + S.mid + S.front + S.light, t);
}

// ------------------------------------------------------------------------------------------------ shot 31
let BEATS31 = null;
const beats31 = (x) => (BEATS31 ??= [{ t0: x.t0, t1: x.t0 + 0.25, view: "s3-skin-roll", shot: 31 }, { t0: x.t0 + 0.25, t1: x.t0 + 1.5, view: "s3-skin-roll", to: "s3-brush-floor", shot: 31 }, { t0: x.t0 + 1.5, t1: x.t1, view: "s3-brush-floor", shot: 31 }]);
function draw31(t, x) {
  const th = mood(31), u = t - x.t0;
  const v = PW.viewAt(t, beats31(x)), cam = PW.camera(v);
  const lp = lampPx(cam), lv = PW.lampLevel(light(x).level("lamp", t), t);
  const qR = cam.project(PW.ANCHORS.s3SkinRoll), kR = HH * qR.s;
  const qT = cam.project([-330, 20, 0]), kT = HH * qT.s * 1.06;
  // Taoist kneeling behind the roll (held kneel tc 2.1 + u); both hands to the two roll ends (centre +- 1.0 hh of the skin's k along the axis)
  const s = play(2.1 + u, A3.kneel(60)), base = { pose: s.pose, Y: s.yaw, x: 0 }, at0 = { x: qT.x, y: qT.y, k: kT };
  // DEPARTURE (report): the spec's ends (centre -+ 1.0 hh) are 3.1 hh from the shoulder: the kneeling arm falls 200 px short on the far end. Reachable: the near end (+1.0 hh) and a point 0.45 hh right of the centre, both on the roll's top edge.
  const onRoll = (hx) => [(qR.x + hx * kR - at0.x) / kT, (at0.y - (qR.y - 0.2 * kR)) / kT];
  let st1 = reachTo(A3, base, "L", () => onRoll(0.45), { t: u, t0: -0.25, ramp: 0.25, pose: "hold", step: false });
  st1 = reachTo(A3, st1, "R", () => onRoll(1.0), { t: u, t0: -0.25, ramp: 0.25, pose: "hold", step: false });
  const at = { x: qT.x + st1.x * kT, y: qT.y, k: kT, yaw: st1.Y, on: "floor" };
  worldFloor("floor", cam, [-330, 20, 0]);
  const person = (cam.depth([-330, 20, 0]) > 60 ? drawLayered(tao3, st1.pose, at) + bodyLight(tao3, st1.pose, at, { from: lp, col: PK.E.lamp, a: 0.3 }) : "");
  const roll = skinCloth(crone, "roll", ease((t - 65.30) / 1.0), { at: { x: qR.x, y: qR.y, k: kR }, rot: 0, lining: girl });
  const pool = floorPool({ x: qT.x, y: qT.y, rx: 1.4 * kT, col: PK.E.lampPool, k: lv * 0.5 });
  const S = room(x, t, v, th);
  return finish(S.back + pool + person + roll + brushAtRest(cam, t) + S.mid + S.front + S.light, t);
}

export const shots = [{ shot: 28, draw: draw28 }, { shot: 29, draw: draw29 }, { shot: 30, draw: draw30 }, { shot: 31, draw: draw31 }];

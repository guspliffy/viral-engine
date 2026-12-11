// Painted Skin, board slice p2b = shots 20-23 (SHOT-SPEC-P2.md lines 82-149, SHOT-SPEC-P1.md rules, SLICES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions.
// Frame order (bedroom 20, 21): people first (they log heads for faceBoxes), then the set: PB.bedroom(view, t, { faces }) -> back, people, mid, front, light. Lane (22, 23): PL.laneParts: back, Taoist (behind the table),
//   mid (table), Chen (in front of it), front, light(faceBoxes()).
// SHOT 20: the heart is not in PB / PP (the headers say "silhouette only"): a local flat heart shape (heartSil) drawn in the screen content, same fill as the claw (one shape, no colour inside).
//   Her silhouette is drawn silent (PS.shadow o.silent: no limb logs: a shadow on paper is not a body for armcheck). The screen content is a function (ctx): feet on the paper's foot line h 42, x px 600.
// SHOT 21: Chen = A.sit(60) at tc 2.0 + u, yaw 150 (a held pose: no yaw change), head target from a probe draw (logs cut). Wang = headInBed at the view's s3WangFace.
// SHOT 22: Chen walkTo (0.70 s) from lane x -3.0; whisk in her near hand (holdProp, torn) from frame 0; strands from the whisk's end.
// SHOT 23: the Taoist by head target (k 318, still pose + reachTo hands, ramp 0.3). LIB GAP: layers.mjs backSword has no sheath-only state: from 51.35 the Taoist is drawn from a copy of his person without the backSword layer
//   (hilt + sheath tip gone, the sword in his hand): one sword per frame. The hilt grip target is the right shoulder + 0.2 hh up (swordPts is not exported).
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PB from "../../../../tools/svg2d/lib/legend-pskin-bedroom.mjs";
import * as PL from "../../../../tools/svg2d/lib/legend-pskin-lane.mjs";
import * as PS from "../../../../tools/svg2d/lib/legend-pskin-creature.mjs";
import * as PP from "../../../../tools/svg2d/lib/legend-pskin-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered, headInBed } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { floorPool, bodyLight, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const HH = 25.5, LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];

const wang = preset("scholar-blue", { owner: "wang" });
const chen = preset("wife-pine", { owner: "chen" });
const tao = preset("taoist-grey", { owner: "taoist" });
const taoNoSword = { ...tao, layers: (tao.layers ?? []).filter((l) => l !== "backSword") };   // the sheath-only state is not in layers.mjs (see header)
const her = PS.demon();
const Ah = actor(her, { dir: 1 }), Ac = actor(chen, { dir: 1 }), Ac3 = actor(chen, { dir: -1 }), At = actor(tao, { dir: -1 });

let LT = null;
const light = (x) => (LT ??= PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 }));
const mood = (n) => { PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)); return PK.SHOT_TH[n]; };
const finish = (set, t) => set + PK.grade() + PK.vignette() + PK.grain(Math.round(t * 30));
const mouthExpr = (x, id, t, other) => { const m = x.talk(id, t); return m > 0.03 ? { state: "talk", talk: m } : other; };

// a draw with every log switched off, to measure the head (or any geometry) from a test draw
function probeHead(person, pose, at) {
  const sv = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { globalThis[g] = null; }); globalThis.__HEADLOG = [];
  try { drawLayered(person, pose, at); return globalThis.__HEADLOG.at(-1).head; } finally { LOGS.forEach((g, i) => { globalThis[g] = sv[i]; }); }
}
// the at that puts the head centre on (hx, hy): shift by the measured difference
function atForHead(person, pose, at, hx, hy) { const h = probeHead(person, pose, at); return { ...at, x: at.x + hx - h[0], y: at.y + hy - h[1] }; }
// holdProp logs the held prop (contactcheck): only the real holder may log, so a measuring call runs with the prop log off
const quietHold = (...a) => { const sv = globalThis.__PROPLOG; globalThis.__PROPLOG = null; try { return holdProp(...a); } finally { globalThis.__PROPLOG = sv; } };
const solveP = (person, pose, at) => { const sv = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { globalThis[g] = null; }); try { return person.fig.solve(pose, { ...at, k: at.k, on: undefined }); } finally { LOGS.forEach((g, i) => { globalThis[g] = sv[i]; }); } };

// ------------------------------------------------------------------------------------------------ shot 20
// a flat heart, origin = the point the claw holds (bottom tip), size s px wide; never an organ (no vessels, no colour)
const heartSil = (x, y, s) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(1)})" d="M0,0 C-0.62,-0.38 -0.58,-0.92 -0.25,-0.97 C-0.1,-0.99 0,-0.88 0,-0.78 C0,-0.88 0.1,-0.99 0.25,-0.97 C0.58,-0.92 0.62,-0.38 0,0Z"/>`;
const bump = (t, p, w = 0.1) => Math.max(0, 1 - Math.abs(t - p) / w);
// F-p2b (D 20 + S26, key-I8): the camera stands 110 cm from the paper (C y -100, h 125, aimed at the paper centre) so the paper fills the frame and her shadow is ~60 % of its height; the heart rises over the whole shot and beats lub-dub (x1.18) every 24 f
const CAM20 = { C: [-400, -100, 125], P: [-400, -210, 105] };
const beat = (t, t0) => { const ph = ((t - t0) % 0.8 + 0.8) % 0.8; return Math.max(bump(ph, 0.06, 0.09), bump(ph, 0.26, 0.09)); };   // two pulses per 24 f
function draw20(t, x) {
  const th = mood(20), u = t - x.t0, dur = x.t1 - x.t0;
  const v = aimView("s3-screen", CAM20, lerp(1300, 1360, ease(u / dur)));
  const FOOT = 0, X0 = 330;   // feet on the floor line (h 0, hidden under the bed shape); the figure is scaled to the paper (kS = 22 px per cm of paper scale) so head + claw + heart fit the paper
  const screenShadow = (ctx) => {
    const kS = 22 * ctx.k, foot = ctx.proj(-400, FOOT)[1];
    const s = PS.stand(her, u, { yaw: 90, hunch: 1 }), base = { pose: { ...s.pose, head: { ...(s.pose.head ?? {}), nod: -10 } }, Y: s.yaw, x: 0 };
    const at0 = { x: X0, y: foot, k: kS, yaw: 90 };
    const head0 = PS.headXY(her, base.pose, at0, s.st); if (process.env.DBG) console.error("head0", head0, "foot", foot, "kS", kS);
    const chest = ctx.proj(-362, 66), up = [X0 + 1.3 * kS, head0[1] + 0.7 * kS];
    const q = ease((t - 44.28) / 0.47), q2 = ease((t - 44.75) / (x.t1 - 44.75));   // down + up 44.28-44.75, then on up to the shot's end
    const target = () => { const px = lerp(chest[0], up[0], q) + 0.2 * kS * q2, py = lerp(chest[1], up[1], q) - 0.5 * kS * q2; return [(px - X0) / kS, (foot - py) / kS]; };
    const st1 = reachTo(Ah, base, "R", target, { t, t0: 43.95, ramp: 0.15, step: false });
    const at = { x: X0 + st1.x * kS, y: foot, k: kS, yaw: st1.Y };
    const body = PS.shadow(her, st1.pose, at, s.st, { col: PK.E.shadowPaper, op: 1, silent: true });
    const grip = PS.last.hands.R.grip;
    let heart = "";
    if (t >= 44.28) heart = heartSil(grip[0], grip[1] + 0.08 * kS, 0.85 * kS * (1 + 0.18 * (t >= 44.75 ? beat(t, 44.75) : 0)));
    // the bed: the mattress edge across the paper and Wang's low hump under it (no limbs)
    const P = (u2, h) => ctx.proj(u2, h), pts = [[-520, 0], [-520, 55], [-500, 56], [-470, 66], [-430, 74], [-390, 76], [-350, 70], [-325, 58], [-300, 56], [-290, 55], [-290, 0]];
    const bed = `<path d="M${pts.map(([a, h]) => P(a, h).map((n) => n.toFixed(1)).join(",")).join("L")}Z"/>`;
    return bed + body + heart;
  };
  const S = PB.bedroom(v, t, { lamp: 0, lampFallen: 1, door: 1, faces: faceBoxes(), screenShadow, quiltFront: true });
  return finish(S.back + S.mid + S.front + S.light, t);
}

// ------------------------------------------------------------------------------------------------ shot 21
// F-fix2 (Sol N12): the camera is at the FOOT side of the bed (east, a little north of the bed axis, 150 cm up, aimed at the pillow end) like shot 15, so Wang's head lies UPRIGHT on the pillow
// (crown toward the headboard, chin toward us, neck tilted 34 deg toward his feet, as in 15) instead of upside down; Chen sits at the bed edge on the north side (as 15) and the lamp is in frame at the right
const LAMP_HAND = "L", HEAD_LAMP = 25, HEAD_WANG = -25;   // her hand on the lamp (screen right) and head yaw (deg, + toward the lamp) before / after the turn to Wang (screen left)
const CAM21 = { C: [-40, -50, 150], P: [-380, -38, 85] };
// a named view with the camera moved to C and re-aimed at P (same aim formula as legend-pskin-world look())
function aimView(name, { C, P }, F) {
  const v0 = PW.view(name, { F }), d = [P[0] - C[0], P[1] - C[1], P[2] - C[2]], h = Math.hypot(d[0], d[1]);
  return { ...v0, C, yaw: (Math.atan2(d[1], d[0]) * 180) / Math.PI, pitch: (-Math.atan2(d[2], h) * 180) / Math.PI };
}
const CHEN21_FEET = [-420, -35, 55];   // as p1d CHEN_FEET: she sits on the bed edge, north of Wang
function draw21(t, x) {
  const th = mood(21), u = t - x.t0, dur = x.t1 - x.t0;
  const F21 = lerp(2300, 2360, ease(u / dur)), v = aimView("s3-bed-two", CAM21, F21), cam = PW.camera(v);
  const lampLv = PW.lampLevel(lerp(0.3, 1, ease((t - 46.30) / 0.20)), t);
  // Chen: held sit (tc 2.0 + u) at yaw -35 (toward Wang, 3/4 to us, as shot 15); head target = her s3ChenHead anchor
  const hq = cam.project(PW.ANCHORS.s3ChenHead), fq = cam.project(CHEN21_FEET), k = HH * fq.s;
  const s0 = play(2.0 + u, Ac.sit(60)), hang = { pose: s0.pose, Y: -35, x: 0 };
  const lampP = cam.project([-330, -105, 88]);
  const at00 = { x: fq.x, y: fq.y, k, yaw: -35, on: "floor" };
  const atH = atForHead(chen, hang.pose, at00, hq.x, hq.y);
  // her hand on the lamp dish 46.30-46.60, kept up while she turns to Wang
  let st1 = reachTo(Ac, hang, LAMP_HAND, () => [(lampP.x - atH.x) / k, (atH.y - lampP.y) / k], { t, t0: 45.70, ramp: 0.65, step: false, pose: "hold" });
  const turn = ease((t - 47.00) / 0.30), fear = t >= 47.00;
  const pose = { ...st1.pose, head: { ...(st1.pose.head ?? {}), yaw: HEAD_LAMP * (1 - turn) + HEAD_WANG * turn }, expr: fear ? "fear" : "calm" };
  const at = { ...atH, yaw: -35 };
  logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
  const chenSvg = drawLayered(chen, pose, at);
  x.face(hq.x, hq.y, 0.5 * k);
  const chenLight = bodyLight(chen, pose, at, { from: [lampP.x, lampP.y], col: PK.E.lamp, a: 0.3 });
  // Wang LIES IN the bed (as shot 15, same spot): head on the pillow, body under the quilt along the bed to the feet end (cm anchors), eyes open, no blink
  const wq = cam.project([-468, 40, 70]), wk = 24 * wq.s, wf = cam.project([-318, 40, 52]);
  const wangSvg = headInBed(u, { person: wang, rise: 99, x: wq.x, y: wq.y, k: wk, dir: 1, door: -1, turn: 0, expr: { state: "calm", blink: 0 }, cover: true, quilt: { a: PK.mix(PK.M.quilt, PB.WARM.quilt, lampLv * (1 - 0.7 * PK.dawnAmt())) }, body: { to: [wf.x, wf.y], kTo: 24 * wf.s } });
  x.face(wq.x, wq.y, 0.5 * wk);
  const S = PB.bedroom(v, t, { lamp: lampLv, lampFallen: 0, door: 1, faces: faceBoxes(), quiltFront: true });
  void th;
  return finish(S.back + chenSvg + chenLight + S.mid + wangSvg + S.front + S.light, t);   // as shot 15: Chen behind the quilt layer, Wang on it
}

// ------------------------------------------------------------------------------------------------ shot 22
// F-p2b (S17): the hand-over is SHOWN. Chen's whisk reaches the Taoist's near (R, screen-left) hand at the meeting point; he reaches to the handle's butt (7 cm above her grip), touches at u 1.55, the whisk slides to his grip over 0.15 s, she lets go and her arm drops;
// shot 23 starts with the whisk in the same hand at the same place against his shoulder (hand22 in hh from his feet)
const T_REACH = 0.85, T_TOUCH = 1.5, T_SLIDE = 0.15, WB = 7;   // the Taoist's reach starts / touches / the whisk slides / px-per-cm offset of his grip above hers (cm)
function g22(F) {
  const v = PW.view("s2-stall", { F }), cam = PW.camera(v);
  const tq = cam.project([-250, 360, 0]), tk = 1.06 * HH * tq.s, cq = cam.project([-205, 520, 0]), ck = HH * cq.s;
  const hand = [(cq.x + tq.x) / 2, tq.y - 3.7 * tk], pk = ck / HH, T = [hand[0], hand[1] - WB * pk];
  return { v, cam, tq, tk, cq, ck, hand, pk, T, lane: (p) => [(p[0] - tq.x) / tk, (tq.y - p[1]) / tk] };
}
const HAND22 = (() => { const g = g22(1150); return g.lane(g.T); })();   // where the Taoist's grip is at the end of 22, in hh from his feet
function draw22(t, x) {
  const th = mood(22), u = t - x.t0, dur = x.t1 - x.t0;
  const { v, tq, tk, cq, ck, hand, pk, T, lane } = g22(lerp(1100, 1150, ease(u / dur)));
  const P = PL.laneParts(v, t, { threat: th });
  // Taoist: stand, stern, yaw -35; his head turns to her from 48.00; his near hand reaches the whisk from u 1.15
  const ts = play(1.0 + u, At.stand(4)), tb = { pose: ts.pose, Y: -35, x: 0 };
  const tst = reachTo(At, tb, "R", () => lane(T), { t: u, t0: T_REACH, ramp: 0.6, step: false, pose: "hold" });
  const tpose = { ...tst.pose, head: { ...(tst.pose.head ?? {}), yaw: -25 * ease((t - 48.00) / 0.3) }, expr: "stern" };
  const tAt = { x: tq.x, y: tq.y, k: tk, yaw: -35, on: "floorT" };
  logSurface({ id: "floorT", a: [0, tq.y], b: [1080, tq.y] });
  // Chen: quick run-in from frame left (walkTo 0.70 s), then the hand-over; her arm drops once he has the whisk
  const clip = walkTo(Ac, { ...Ac.rest(0), x: -3.0 }, 0, { dur: 0.70 });
  // walkTo ignores the 0.70 s (its tIn + walk run ~1.9 s): the clip is played 0.9 s in, so she steps in from the frame edge at 47.60 and has arrived by ~48.5 (spec: quick run-in)
  const cs = play(u + 0.9, clip), cb = { pose: cs.pose, Y: cs.yaw, x: cs.x };
  const cst = reachTo(Ac, cb, "R", () => [(hand[0] - cq.x) / ck, (cq.y - hand[1]) / ck], { t: u, t0: 0.60, t1: dur + 0.05, ramp: 0.45, step: false, pose: "hold" });
  const cpose = { ...cst.pose, expr: mouthExpr(x, "L11", t, "fear") };
  const cAt = { x: cq.x + cst.x * ck, y: cq.y, k: ck, yaw: cst.Y, on: "floor" };
  logSurface({ id: "floor", a: [0, cq.y], b: [1080, cq.y] });
  const lanternPool = (q, k2) => floorPool({ x: q.x, y: q.y, rx: 1.4 * k2, col: PK.E.lanternPool, k: 0.5 });
  const taoSvg = drawLayered(tao, tpose, tAt);
  x.face(tq.x, tq.y - 5.1 * tk, 0.5 * tk);
  const taoL = bodyLight(tao, tpose, tAt, { from: [tq.x, tq.y - 650], col: PK.E.lantern, a: 0.3 });
  const chenSvg = drawLayered(chen, cpose, cAt);
  const cl = bodyLight(chen, cpose, cAt, { from: [cq.x, cq.y - 650], col: PK.E.lantern, a: 0.3 });
  const hd = probeHead(chen, cpose, cAt); x.face(hd[0], hd[1], 0.5 * ck);
  // the whisk: Chen's hand until the touch, then it slides to his grip, then his hand (one prop, one holder per frame)
  const spec = (k2) => PP.holdSpec("whisk", k2 / HH, { torn: 1 });
  let wh;
  if (u < T_TOUCH) wh = holdProp(chen, cpose, cAt, "R", spec(ck));
  else {
    const e = ease((u - T_TOUCH) / T_SLIDE), a = quietHold(chen, cpose, cAt, "R", spec(ck)), b = quietHold(tao, tpose, tAt, "R", spec(tk));
    const real = e < 0.5 ? holdProp(chen, cpose, cAt, "R", spec(ck)) : holdProp(tao, tpose, tAt, "R", spec(tk));   // the one holder that logs (the hand that has it)
    wh = e >= 1 ? real : { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), rot: lerp(a.rot, b.rot, e), svg: PP.whisk({ x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), k: lerp(ck, tk, e) / HH, rot: lerp(a.rot, b.rot, e), torn: 1 }) };
  }
  const strands = PP.whiskStrands(t, { x: wh.x, y: wh.y + 52 * (ck / HH), k: ck / HH, n: 4, seed: 3, len: 30 });
  const set = P.back + lanternPool(tq, tk) + taoSvg + taoL + P.mid + lanternPool(cq, ck) + chenSvg + cl + wh.svg + strands + P.front + P.light(faceBoxes());
  return finish(set, t);
}

// ------------------------------------------------------------------------------------------------ shot 23
// F-p2b (S17 + D 23): the whisk is in his R hand (the near hand at the hand-over, screen-left: the L arm would cross his body) from the first frame, at the hand-over place (HAND22), and rises to look. At 51.00 it drops. The sword is drawn by the far hand (R) up and OUT to the side (the apex at his right,
// outside the beard), comes in to the chest centre below the beard where the L hand waits, is taken there (slide 0.07 s) and the shot ends with it in the LEFT hand, lowered.
function draw23(t, x) {
  const th = mood(23), u = t - x.t0, dur = x.t1 - x.t0, k = 318;
  const v = PW.view("s2-taoist-close", { F: lerp(2300, 2400, ease(u / dur)) });
  const P = PL.laneParts(v, t, { threat: th });
  const ts = play(1.0 + u, At.stand(4)), tb = { pose: { ...ts.pose, expr: "stern" }, Y: -15, x: 0 };
  const at00 = { x: 540, y: 870 + 5.1 * k, k, yaw: -15, on: "floor" };
  const atT = atForHead(tao, tb.pose, at00, 540, 870);
  const sh = solveP(tao, tb.pose, atT).P;   // screen px of the joints (shoulderL / shoulderR)
  const shL = sh.shoulderL ?? [540 + 0.8 * k, atT.y - 5.3 * k], shR = sh.shoulderR ?? [540 - 0.8 * k, atT.y - 5.3 * k];
  const lane = (p) => [(p[0] - atT.x) / k, (atT.y - p[1]) / k];
  const px = (h) => [atT.x + h[0] * k, atT.y - h[1] * k];   // hh from his feet -> px
  // whisk hand (R, screen-left, as in 22): the whisk at the hand-over place (HAND22), lifted to look 49.95-50.45 (0.45 hh in from the shoulder, 1.3 hh below it: a comfortable reach, the elbow does not flip), held to 51.00; then to the hilt over the shoulder 51.00-51.30,
  // draws up and OUT 51.35-51.47 (apex beside the head, outside the beard), down his right side 51.47-51.57, in to the chest centre 51.57-51.70
  const lift = lane([shR[0] + 0.45 * k, shR[1] + 1.3 * k]), hilt = lane([shR[0] - 0.1 * k, shR[1] - 0.2 * k]), apex = lane([shR[0] - 0.9 * k, shR[1] - 0.1 * k]), via = lane([shR[0] - 0.7 * k, shR[1] + 1.2 * k]);   // apex: out to his right beside the head; via: down his right side, clear of the shoulder (the elbow flips when the wrist passes close to it)
  const low = lane([540 + 0.05 * k, atT.y - 2.9 * k]);   // the chest centre under the beard, where the sword is taken (the L hand waits there)
  const qa = ease((t - 49.95) / 0.5), qh = ease((t - 51.00) / 0.30), qo = ease((t - 51.35) / 0.12), qv = ease((t - 51.47) / 0.10), qi = ease((t - 51.57) / 0.13);
  const mix2 = (a2, b2, q) => [lerp(a2[0], b2[0], q), lerp(a2[1], b2[1], q)];
  const start = lane([shR[0] - 0.1 * k, shR[1] + 1.3 * k]);   // the hand-over place seen from the close-up (HAND22 is 0.4 hh from this shoulder: too close for the elbow; the cut moves it < 1.2 hh)
  const Rt = () => mix2(mix2(mix2(mix2(mix2(start, lift, qa), hilt, qh), apex, qo), via, qv), low, qi);
  let s1 = reachTo(At, tb, "R", Rt, { t, t0: 49.30, ramp: 0.5, step: false, pose: "hold" });
  s1 = reachTo(At, s1, "L", () => low, { t, t0: 51.00, ramp: 0.5, step: false, pose: "hold" });
  const drawn = t >= 51.35, person = drawn ? taoNoSword : tao;
  const pose = { ...s1.pose, expr: mouthExpr(x, "L12", t, "stern") };
  const at = { ...atT, yaw: -15 };
  logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
  const taoSvg = drawLayered(person, pose, at);
  x.face(540, 870, 0.5 * k);
  let props = "";
  const sw = (side) => holdProp(tao, pose, at, side, PP.holdSpec("sword", k / HH, {}));
  if (t < 51.00) props += holdProp(tao, pose, at, "R", PP.holdSpec("whisk", k / HH, { torn: 1 })).svg;
  else if (t < 51.00 + 5 / 30) { const d = (t - 51.0) / (5 / 30), w0 = quietHold(tao, pose, at, "R", PP.holdSpec("whisk", k / HH, { torn: 1 })); props += PP.whisk({ x: w0.x, y: w0.y + 1400 * d * d, k: k / HH, rot: w0.rot + 20 * d, torn: 1 }); }   // released: it falls free (not logged as held)
  if (drawn) {
    const TK = 51.68, TS = 0.07;
    if (t < TK) props += sw("R").svg;
    else { const e = ease((t - TK) / TS), a = quietHold(tao, pose, at, "R", PP.holdSpec("sword", k / HH, {})), b = quietHold(tao, pose, at, "L", PP.holdSpec("sword", k / HH, {})), real = sw("L"); props += e >= 1 ? real.svg : PP.sword({ x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), k: k / HH, rot: lerp(a.rot, b.rot, e) }); }
  }
  const lit = bodyLight(person, pose, at, { from: [120, 700], col: PK.E.lantern, a: 0.3 });
  const set = P.back + taoSvg + lit + props + P.mid + P.front + P.light(faceBoxes());
  return finish(set, t);
}

export const shots = [{ shot: 20, draw: draw20 }, { shot: 21, draw: draw21 }, { shot: 22, draw: draw22 }, { shot: 23, draw: draw23 }];

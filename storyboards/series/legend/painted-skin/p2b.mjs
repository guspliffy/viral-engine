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
const CAM21 = { C: [-548, 15, 185], P: [-300, 0, 50] };
// a named view with the camera moved to C and re-aimed at P (same aim formula as legend-pskin-world look())
function aimView(name, { C, P }, F) {
  const v0 = PW.view(name, { F }), d = [P[0] - C[0], P[1] - C[1], P[2] - C[2]], h = Math.hypot(d[0], d[1]);
  return { ...v0, C, yaw: (Math.atan2(d[1], d[0]) * 180) / Math.PI, pitch: (-Math.atan2(d[2], h) * 180) / Math.PI };
}
function draw21(t, x) {
  const th = mood(21), u = t - x.t0, dur = x.t1 - x.t0, k0 = 172;
  // F-p2b (S12): the camera is lifted over the headboard (C h 150 -> 185, aim lowered to the bed) so Wang's head on the pillow shows above the foreground rail; same x, F as the spec
  const F21 = lerp(940, 980, ease(u / dur)), v = aimView("s3-door-out", CAM21, F21), cam = PW.camera(v), cam0 = PW.camera(PW.view("s3-door-out", { F: F21 }));
  const lampLv = PW.lampLevel(lerp(0.3, 1, ease((t - 46.30) / 0.20)), t);
  // Chen sits on the bed edge as 11: held sit, yaw 150, head target = her s3ChenHead anchor (calc 226, 917 at F 940)
  const hq = cam.project(PW.ANCHORS.s3ChenHead), k = k0 * (hq.s / cam0.project(PW.ANCHORS.s3ChenHead).s) * (F21 / 940);
  const s0 = play(2.0 + u, Ac3.sit(60)), hang = { pose: s0.pose, Y: 150, x: 0 };
  const lampP = cam.project([-330, -105, 88]);
  const foot0 = cam.project([-420, -35, 55]);
  const at00 = { x: foot0.x, y: foot0.y, k, yaw: 150, on: "floor" };
  const atH = atForHead(chen, hang.pose, at00, hq.x, hq.y);
  // her near hand (screen-left in the back view = L) on the lamp dish 46.30-46.60, back to rest by 46.95
  const w = ease((t - 46.30) / 0.15) * (1 - ease((t - 46.60) / 0.35));
  let st1 = reachTo(Ac3, hang, "L", () => [(lampP.x - atH.x) / k, (atH.y - lampP.y) / k], { t, t0: 46.30, t1: 46.95, ramp: 0.3, step: false, pose: "hold" });
  const turn = ease((t - 47.00) / 0.30), fear = t >= 47.00;
  const pose = { ...st1.pose, head: { ...(st1.pose.head ?? {}), yaw: 30 * turn }, expr: fear ? "fear" : "calm" };
  const at = { ...atH, yaw: 150 };
  logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
  const chenSvg = drawLayered(chen, pose, at);
  x.face(hq.x, hq.y, 0.5 * k);
  const chenLight = bodyLight(chen, pose, at, { from: [lampP.x, lampP.y], col: PK.E.lamp, a: 0.3 });
  // Wang LIES IN the bed (as shot 15): head on the pillow at the headboard, body under the quilt along the bed to the feet end (cm anchors, same bed spot), eyes open, no blink
  const wq = cam.project([-468, 40, 70]), wk = 24 * wq.s, wf = cam.project([-318, 40, 52]);
  const wangSvg = headInBed(u, { person: wang, rise: 99, x: wq.x, y: wq.y, k: wk, dir: -1, door: -1, turn: 0, expr: { state: "calm", blink: 0 }, cover: true, quilt: { a: PK.mix(PK.M.quilt, PB.WARM.quilt, lampLv * (1 - 0.7 * PK.dawnAmt())) }, body: { to: [wf.x, wf.y], kTo: 24 * wf.s } });
  x.face(wq.x, wq.y, 0.5 * wk);
  const S = PB.bedroom(v, t, { lamp: lampLv, lampFallen: 0, door: 1, faces: faceBoxes(), quiltFront: true });
  void th; void w;
  return finish(S.back + S.mid + chenSvg + chenLight + S.front + wangSvg + S.light, t);   // Chen sits on the quilt layer; Wang rests ON the bolster (drawn over it) and clear of the headboard rail
}

// ------------------------------------------------------------------------------------------------ shot 22
function draw22(t, x) {
  const th = mood(22), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s2-stall", { F: lerp(1100, 1150, ease(u / dur)) }), cam = PW.camera(v);
  const P = PL.laneParts(v, t, { threat: th });
  // Taoist: stand, stern, yaw -35; his head turns to her from 48.00
  const tq = cam.project([-250, 360, 0]), tk = 1.06 * HH * tq.s;
  const ts = play(1.0 + u, At.stand(4)), tb = { pose: ts.pose, Y: -35, x: 0 };
  const tpose = { ...tb.pose, head: { ...(tb.pose.head ?? {}), yaw: -25 * ease((t - 48.00) / 0.3) }, expr: "stern" };
  const tAt = { x: tq.x, y: tq.y, k: tk, yaw: -35, on: "floorT" };
  logSurface({ id: "floorT", a: [0, tq.y], b: [1080, tq.y] });
  // Chen: quick run-in from frame left (walkTo 0.70 s), then the hand-over
  const cq = cam.project([-205, 520, 0]), ck = HH * cq.s;
  const clip = walkTo(Ac, { ...Ac.rest(0), x: -3.0 }, 0, { dur: 0.70 });
  const cs = play(u, clip), cb = { pose: cs.pose, Y: cs.yaw, x: cs.x };
  const mid = [(cq.x + tq.x) / 2, (cq.y + tq.y) / 2 - 0.0], chestY = tq.y - 4.4 * tk;
  const hand = [mid[0], chestY];
  const cst = reachTo(Ac, cb, "R", () => [(hand[0] - cq.x) / ck, (cq.y - hand[1]) / ck], { t: u, t0: 0.80, ramp: 0.35, step: false, pose: "hold" });
  const cpose = { ...cst.pose, expr: mouthExpr(x, "L11", t, "fear") };
  const cAt = { x: cq.x + cst.x * ck, y: cq.y, k: ck, yaw: cst.Y, on: "floor" };
  logSurface({ id: "floor", a: [0, cq.y], b: [1080, cq.y] });
  const lanternPool = (q, k2) => floorPool({ x: q.x, y: q.y, rx: 1.4 * k2, col: PK.E.lanternPool, k: 0.5 });
  const taoSvg = drawLayered(tao, tpose, tAt);
  x.face(tq.x, tq.y - 5.1 * tk, 0.5 * tk);
  const taoL = bodyLight(tao, tpose, tAt, { from: [tq.x, tq.y - 650], col: PK.E.lantern, a: 0.3 });
  const chenSvg = drawLayered(chen, cpose, cAt);
  const wh = holdProp(chen, cpose, cAt, "R", PP.holdSpec("whisk", ck / HH, { torn: 1 }));
  const chenHead = PS.last ? null : null; void chenHead;
  const cl = bodyLight(chen, cpose, cAt, { from: [cq.x, cq.y - 650], col: PK.E.lantern, a: 0.3 });
  const hd = probeHead(chen, cpose, cAt); x.face(hd[0], hd[1], 0.5 * ck);
  const strands = PP.whiskStrands(t, { x: wh.x + 0.0, y: wh.y + 52 * (ck / HH), k: ck / HH, n: 4, seed: 3, len: 30 });
  const set = P.back + lanternPool(tq, tk) + taoSvg + taoL + P.mid + lanternPool(cq, ck) + chenSvg + cl + wh.svg + strands + P.front + P.light(faceBoxes());
  return finish(set, t);
}

// ------------------------------------------------------------------------------------------------ shot 23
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
  // near hand (L): the torn whisk, lifted to look 49.80-50.30 (0.6 hh in front of the chest at shoulder height)
  const lift = [shL[0] - 0.55 * k, shL[1] + 0.2 * k];
  let s1 = reachTo(At, tb, "L", () => lane(lift), { t, t0: 49.80, ramp: 0.5, step: false, pose: "hold" });
  // far hand (R): to the hilt 51.00-51.35, then up and forward 51.35-51.75
  const hilt = [shR[0] - 0.1 * k, shR[1] - 0.2 * k], fwd = [540 - 1.2 * k, atT.y - 6.6 * k];
  const q = ease((t - 51.35) / 0.40);
  s1 = reachTo(At, s1, "R", () => lane([lerp(hilt[0], fwd[0], q), lerp(hilt[1], fwd[1], q)]), { t, t0: 51.00, ramp: 0.35, step: false, pose: "hold" });
  const drawn = t >= 51.35, person = drawn ? taoNoSword : tao;
  const pose = { ...s1.pose, expr: mouthExpr(x, "L12", t, "stern") };
  const at = { ...atT, yaw: -15 };
  logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
  const taoSvg = drawLayered(person, pose, at);
  x.face(540, 870, 0.5 * k);
  let props = "";
  if (t < 51.00) props += holdProp(tao, pose, at, "L", PP.holdSpec("whisk", k / HH, { torn: 1 })).svg;
  else if (t < 51.00 + 5 / 30) { const d = (t - 51.0) / (5 / 30), g = solveP(tao, pose, at); void g; props += PP.whisk({ x: lift[0], y: lift[1] + 1400 * d * d, k: k / HH, rot: 180 + 20 * d, torn: 1 }); }
  if (drawn) props += holdProp(tao, pose, at, "R", PP.holdSpec("sword", k / HH, {})).svg;
  const lit = bodyLight(person, pose, at, { from: [120, 700], col: PK.E.lantern, a: 0.3 });
  const set = P.back + taoSvg + lit + props + P.mid + P.front + P.light(faceBoxes());
  return finish(set, t);
}

export const shots = [{ shot: 20, draw: draw20 }, { shot: 21, draw: draw21 }, { shot: 22, draw: draw22 }, { shot: 23, draw: draw23 }];

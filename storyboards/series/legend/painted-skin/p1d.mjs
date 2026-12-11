// Painted Skin, board slice p1d = shots 11-15 (SHOT-SPEC-P1.md lines 298-384, SLICES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions.
// Frame order (bedroom): PB.back (room + pools) -> people (far to near) -> PB.mid (quilt) -> PB.front -> PB.light (flame halos, faces cut out) -> PK.grade -> PK.vignette -> PK.grain.
// The people are placed through PW.camera(view) BEFORE PB.bedroom is called (so faceBoxes() holds this frame's heads for the halos); PB gets the same view.
// SHOT 11 door open, Wang outside at the hook (depth run toward the camera at the clip's own ground speed: his plan point travels exactly the clip's root x, so no foot slides along the view axis),
//   Chen sits on the mattress. SHOT 12 POV of the shut door (director answer 3: two backs of heads at the lower edge). SHOT 13 + 14: the girl's shadow on the door paper (PB doorShadow fn), I6.
// SHOT 15 relief two-shot (Chen sits, Wang headInBed).
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PB from "../../../../tools/svg2d/lib/legend-pskin-bedroom.mjs";
import * as PS from "../../../../tools/svg2d/lib/legend-pskin-creature.mjs";
import * as PP from "../../../../tools/svg2d/lib/legend-pskin-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered, headInBed } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const HH = 25.5;

const wang = preset("scholar-blue", { owner: "wang" });
const chen = preset("wife-pine", { owner: "chen" });
const girl = preset("girl-loops", { owner: "girl" });
const AW = actor(wang, { dir: -1 }), AC = actor(chen, { dir: 1 }), AG = actor(girl, { dir: 1 });

let LT = null;
const light = (x) => (LT ??= PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 }));
const mood = (n) => { PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)); return PK.SHOT_TH[n]; };
const finish = (set, t) => set + PK.grade() + PK.vignette() + PK.grain(Math.round(t * 30));
// a pendulum that dies away: amplitude a0 at t0, period per, time constant tau
const swing = (t, t0, a0, per = 0.9, tau = 1.4) => (t < t0 ? 0 : a0 * Math.exp(-(t - t0) / tau) * Math.cos((2 * Math.PI * (t - t0)) / per));
// head position of a drawn person (a quiet probe: the checkers' logs stay untouched)
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
function headOf(person, pose, at) {
  const keep = LOGS.map((n) => globalThis[n]); LOGS.forEach((n) => { globalThis[n] = []; });
  try { drawLayered(person, pose, at); const h = globalThis.__HEADLOG.at(-1); return h ? h.head : null; } finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); }
}
const floorLog = (y) => logSurface({ id: "floor", a: [0, y], b: [1080, y] });

// ---------------------------------------------------------------- Chen sitting up on the mattress (shots 11 and 15): the clip's sit hold at tc 2.0 + u
const CHEN_FEET = [-420, -35, 55];
// calc head targets of the spec (px at the view's start): 11 = (226, 917) k 172 at F 900; 15 = (867, 586) k 235 at F 1500. The stock sit hangs her seat at her own knee height above the feet point, so the
// sit is shifted (in k units, once per shot) until the drawn head lands on the spec's calc head; the shift then scales with k as the view creeps.
const SHIFT = {};
function chenSit(cam, u, yaw, pose2, calc) {
  const q = cam.project(CHEN_FEET), k = HH * q.s, s = play(2.0 + u, AC.sit(60));
  const pose = { ...s.pose, ...pose2, head: { ...(s.pose.head ?? {}), ...(pose2.head ?? {}) } };
  if (!SHIFT[calc.shot]) {
    const c0 = PW.camera(PW.view(calc.view, { F: calc.F })), q0 = c0.project(CHEN_FEET), k0 = HH * q0.s, s0 = play(2.0, AC.sit(60));
    const h = headOf(chen, s0.pose, { x: q0.x + s0.x * k0, y: q0.y, k: k0, yaw, on: "bed" });
    SHIFT[calc.shot] = [(calc.head[0] - h[0]) / k0, (calc.head[1] - h[1]) / k0];
  }
  const sh = SHIFT[calc.shot];
  return { q, k, s, pose, at: { x: q.x + s.x * k + sh[0] * k, y: q.y + sh[1] * k, k, yaw, on: "bed" } };
}

// ================================================================================================ shot 11
const HOOK_T = 27.25, RUN_T0 = 28.00, TURN_T0 = 27.55;
const WANG_OUT = [22, -62];
let RUN = null, RUNZ0 = 0, RUN_RATE = 1;
const RUN_TC0 = 0.8;
function draw11(t, x) {
  const th = mood(11), u = t - x.t0, dur = x.t1 - x.t0, L = light(x);
  const v = PW.view("s3-door-out", { F: lerp(900, 940, ease(u / dur)) }), cam = PW.camera(v);
  const lamp = PW.lampLevel(L.level("lamp", t), t);
  const lampPx = cam.project(PW.ANCHORS.s3Lamp);
  // ---- Chen: back 3/4 toward the door, head +15 to the door, the lamp-side (screen left) hand on the lamp dish
  const talk = x.talk("L09", t), expr = talk > 0.03 ? { state: "talk", talk } : { state: "stern", look: 0.3, blink: PS.blinkAt(t) };
  const c0 = chenSit(cam, u, 150, { expr, head: { yaw: 15 } }, { shot: 11, view: "s3-door-out", F: 900, head: [226, 917] });
  let cs = reachTo(AC, { pose: c0.pose, Y: 150, x: 0 }, "L", () => [(lampPx.x - c0.at.x) / c0.k, (c0.at.y - lampPx.y) / c0.k], { t: u, t0: -0.3, ramp: 0.25, pose: "open", step: false });
  const cAt = { ...c0.at, x: c0.at.x + (cs.x - c0.s.x) * c0.k };
  logSurface({ id: "bed", a: [0, cAt.y], b: [1080, cAt.y] });
  const chenSvg = drawLayered(chen, cs.pose, cAt) + bodyLight(chen, cs.pose, cAt, { from: [lampPx.x, lampPx.y], col: PK.E.lamp, a: 0.35 });
  
  // ---- Wang outside: reach to the hook (whisk in the hand until 27.25), turn to the room, run toward us
  const A0 = { x: WANG_OUT[0], y: WANG_OUT[1] }, hookQ = cam.project(PW.ANCHORS.s3Hook);
  let wangSvg = "", wq = cam.project([WANG_OUT[0], WANG_OUT[1], 0]);
  const toCam = (() => { const dx = cam.C[0] - A0.x, dy = cam.C[1] - A0.y, d = Math.hypot(dx, dy); return [dx / d, dy / d]; })();
  if (!RUN) {   // the run clip: turn into profile clip t 0-0.8, then the root travels (root z). Played in place at yaw 0 from clip t 0.8 at the rate that covers the spec's 82 cm in 1.05 s (stride = ground speed, no slide)
    RUN = AW.run(4); RUNZ0 = play(RUN_TC0, RUN).pose.root[2];
    let tc1 = RUN_TC0; while ((play(tc1, RUN).pose.root[2] - RUNZ0) * HH < 82 && tc1 < RUN.dur) tc1 += 0.01;
    RUN_RATE = (tc1 - RUN_TC0) / (x.t1 - RUN_T0);
  }
  const stand = (tc) => { const s = play(tc, AW.stand(60)); return { pose: s.pose, Y: -90, x: 0 }; };
  let state, yaw, plan = [A0.x, A0.y], moving = false;
  const turnDur = 0.45;
  if (t < TURN_T0) { state = stand(1.0 + u); yaw = -90; }
  else {
    const from = stand(1.0 + (TURN_T0 - x.t0)), tc = turnTo(AW, from, 0, { dur: turnDur });
    if (t < RUN_T0) { const s = play(t - TURN_T0, tc); state = { pose: s.pose, Y: s.yaw, x: 0 }; yaw = s.yaw; }
    else {
      const s = play(RUN_TC0 + RUN_RATE * (t - RUN_T0), RUN); state = { pose: s.pose, Y: 0, x: 0 }; yaw = 0;
      const travel = Math.abs(s.pose.root[2] - RUNZ0) * HH;                                  // cm the clip's own root has moved: the plan point goes exactly that far toward the camera
      plan = [A0.x + toCam[0] * travel, A0.y + toCam[1] * travel]; moving = true;
    }
  }
  wq = cam.project([plan[0], plan[1], 0]);
  const wk = HH * wq.s;
  if (cam.depth([plan[0], plan[1], 100]) > 60) {
    let ws = state; const whiskInHand = t < HOOK_T;
    const wAt0 = { x: wq.x, y: wq.y, k: wk, yaw, on: "floor" };
    if (t < RUN_T0) {
      // F-fix: shot 10 ends with the whisk in Wang's RIGHT hand at his chest: shot 11 starts there (the hand is at the chest from frame 0), then the right arm carries it to the hook (26.85-27.25), he hangs it and lets go
      const sg = Math.sign(hookQ.x - wq.x) || -1, chest = [sg * 0.45, 4.6];
      const target = () => { const h = [(hookQ.x - wq.x) / wk, (wq.y - hookQ.y) / wk], u2 = ease((t - 26.85) / 0.40); return [lerp(chest[0], h[0], u2), lerp(chest[1], h[1], u2)]; };
      ws = reachTo(AW, state, "R", target, { t, t0: 26.35, t1: 27.80, ramp: 0.3, pose: "open", step: false });
    }
    const wAt = { ...wAt0, x: wq.x + ws.x * wk };
    floorLog(wAt.y);
    wangSvg = drawLayered(wang, ws.pose, wAt);
    if (whiskInHand) wangSvg += holdProp(wang, ws.pose, wAt, "R", { ...PP.holdSpec("whisk", wk / HH, { swing: 0 }), turn: false, rot0: 0 }).svg;
    const dq = cam.project(PW.ANCHORS.s3DoorMid);
    wangSvg += bodyLight(wang, ws.pose, wAt, { from: [dq.x, dq.y], col: PK.E.moon, a: 0.2, mode: "multiply" });
  }
  const S = PB.bedroom(v, t, { th, lamp, door: 1, quiltFront: true, whisk: t >= HOOK_T ? { swing: swing(t, HOOK_T, 0.8) } : null, faces: faceBoxes() });
  return finish(S.back + chenSvg + S.mid + wangSvg + S.front + S.light, t);
}

// ================================================================================================ shot 12
// POV of the shut door: the whisk's shadow on the paper, the quilt edge low, the two backs of heads at the lower edge (director answer 3)
const BACK = { chen: { hx: 262, hy: 1700, k: 230 }, wang: { hx: 800, hy: 1735, k: 230 } };
function backOf(person, A, p, u, yaw, off = {}) {
  const s = play(2.0 + u, A.sit(60)), pose = { ...s.pose, expr: { state: "calm", blink: 0 }, head: { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + (off.nod ?? 0) } }, k = p.k * (off.k ?? 1);
  const at = { x: p.hx, y: p.hy + person.fig.P.head * k, k, yaw, on: "floor" }, h = headOf(person, pose, at);
  at.y += p.hy + (off.y ?? 0) - h[1]; at.x += p.hx + (off.x ?? 0) - h[0];
  return drawLayered(person, pose, at);
}
function draw12(t, x) {
  const th = mood(12), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s3-bed-to-door", { F: lerp(1500, 1580, ease(u / dur)) });
  // F-fix (Sol 22): the 0.4 s before the room goes cool shows the dive: Wang comes down into the bed from the right (nearer + higher, 0.4 s, ease-in), Chen leans to the lamp and turns it down (the lamp dims 29.15-29.45 as her head dips), then the cool
  const lamp = lerp(1, 0.35, ease((t - 29.15) / 0.30));
  const dv = ease((t - 29.05) / 0.40), lean = Math.sin(Math.PI * clamp((t - 29.05) / 0.50));
  const people = backOf(chen, AC, BACK.chen, u, 180, { x: -45 * lean, y: 30 * lean, nod: 12 * lean }) + backOf(wang, AW, BACK.wang, u, 180, { x: 300 * (1 - dv), y: -430 * (1 - dv) * (1 - dv), k: 1 + 0.2 * (1 - dv), nod: 10 * (1 - dv) });
  const S = PB.bedroom(v, t, { th, lamp: PW.lampLevel(lamp, t), door: 0, quiltFront: true, whisk: { swing: swing(t, x.t0, 0.15, 0.9, 1.0) }, whiskDx: WHISK_DX, faces: faceBoxes() });
  return finish(S.back + S.mid + S.front + people + S.light, t);
}

// ================================================================================================ shots 13 + 14: the girl's shadow on the door paper
// walkTo's own timing (feet.mjs): the clip is tIn 0.7 (turn into profile) + the walk (the root runs from clip t 1.1 to 2.5 = the spec's dur 1.40) + tOut (settle): 4.81 s at the normal cycle (o.dur 1.40 would clamp the cycle to half = 2x cadence: LEG_POP 114 px at k 107; the walk is mostly off the paper). The clip
// starts at 27.60: she enters the paper at 30.8 (clip t 3.2, root travel 3.3 hh), arrives under the whisk at 31.5 and has settled at 32.4. The exit (spec 33.80-34.35, dur 0.55) cannot be done in 0.55 s: walkTo against her facing turns
// through the front for 0.99 s first, then the walk. It starts at the jerk (33.10: the recoil), she walks off from 34.1 and is at the paper's left edge at the cut 34.65 (OPEN for the director).
const JERK_T = 33.10, WALK_X0 = -4.0, WALK_X1 = 0.3, WALK_T0 = 28.00;   // F-fix (Sol 8): the clip starts 0.4 s later so she is still OUTSIDE the paper's left edge at the cut 30.65 and the steady-speed part of the walk (root 2.45 hh/s) slides her in
let WALK = null, BACKWALK = null;
const girlState = (t) => {                                                    // the shadow girl's state at board time t (shots 13 + 14)
  if (!WALK) {
    WALK = walkTo(AG, { ...AG.rest(0), x: WALK_X0 }, WALK_X1, {});
    BACKWALK = walkTo(AG, { ...AG.rest(0), x: WALK_X1 }, WALK_X0, { dur: 0.55 });
  }
  if (t < WALK_T0) return { pose: AG.rest(0).pose, yaw: AG.rest(0).Y, x: WALK_X0 };
  if (t < JERK_T) return play(t - WALK_T0, WALK);
  return play(t - JERK_T, BACKWALK);
};
const WHISK_DX = 69, WHISK_HY = -92 + WHISK_DX, WHISK_H = 157.5, GAP = 1.9;          // the whisk shadow's grip on the paper plane (PB: hook y -92 + whiskDx 69 = 35 % across the paper (F-fix), handle h 175 - 17.5); GAP hh: she stands left of the whisk shadow, facing it
function shadowFor(t, x, v, hold) {
  return (ctx) => {
    const x0 = ctx.proj(WHISK_HY, 0)[0], footY = ctx.proj(0, 25)[1], k = HH * ctx.k * lerp(0.80, 1.0, ease((t - 30.65) / 1.50));   // F-fix (Sol 8): the shadow grows 0.80 -> 1.0 as she nears the door
    const grip = ctx.proj(WHISK_HY, WHISK_H), s0 = girlState(t);
    let s = s0, svg = "";
    if (t >= 32.55 && t < 34.20) {
      // reach to the whisk handle, jolted back at 33.10, shaking 33.20-33.60
      const tg = (tt) => {
        let dx = 0; if (tt >= 33.10) dx = 1.0 * ease((tt - 33.10) / 0.10) + (tt >= 33.20 && tt < 33.60 ? 0.05 * Math.sin(2 * Math.PI * 7.5 * (tt - 33.20)) : 0);
        return [(grip[0] - x0) / k + GAP + dx, (footY - grip[1]) / k];
      };
      const nod = tt => (tt >= 33.10 && tt < 33.30 ? 8 * Math.sin(Math.PI * (tt - 33.10) / 0.20) : 0);
      const base = { pose: { ...s0.pose, head: { ...(s0.pose.head ?? {}), nod: (s0.pose.head?.nod ?? 0) + nod(t) } }, Y: s0.yaw, x: s0.x };
      const r = reachTo(AG, base, "L", () => tg(t), { t, t0: 32.55, t1: 34.15, ramp: 0.4, pose: "open", step: false });
      s = { pose: r.pose, yaw: r.Y, x: r.x };
    }
    const at = { x: x0 + (s.x - GAP) * k, y: footY, k, yaw: s.yaw };
    svg += PS.girlShadow(girl, s.pose, at, { col: PK.E.shadowPaper });
    // I6 (F-fix, Sol 23): at the touch 33.05 a contact FLASH at the whisk shadow's handle (warm white, over the paper, 7 f) + a bigger smoke puff (5 teardrops 0.5 -> 1.3 hh tall, 60 % fill, drifting 0.8 hh up, 33.10-33.90)
    hold.top = "";
    if (t >= 33.05 && t < 33.28) {
      const g = clamp((t - 33.05) / 0.22), R = lerp(0.35, 1.3, ease(g)) * k, op = (1 - g * g).toFixed(3), id = PK.uid("fl");
      let rays = "";
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI + 0.3, r1 = R * 0.5, r2 = R * (i % 2 ? 1.1 : 1.6); rays += `M${(grip[0] + r1 * Math.cos(a)).toFixed(1)},${(grip[1] + r1 * Math.sin(a)).toFixed(1)}L${(grip[0] + r2 * Math.cos(a)).toFixed(1)},${(grip[1] + r2 * Math.sin(a)).toFixed(1)}`; }
      hold.top = `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#fffbe6" stop-opacity="1"/><stop offset="0.5" stop-color="#ffe9a8" stop-opacity="0.7"/><stop offset="1" stop-color="#ffd37a" stop-opacity="0"/></radialGradient></defs><g opacity="${op}"><circle cx="${grip[0].toFixed(1)}" cy="${grip[1].toFixed(1)}" r="${R.toFixed(1)}" fill="url(#${id})"/><path d="${rays}" stroke="#fff6d0" stroke-width="6" stroke-linecap="round" fill="none"/></g>`;
    }
    if (t >= 33.10 && t < 33.90) {
      const g = clamp((t - 33.10) / 0.60), op = 0.6 * (1 - clamp((t - 33.55) / 0.35));
      for (const [dx, d0] of [[-0.35, 0.05], [-0.12, 0], [0.1, 0.08], [0.32, 0.02], [0.0, 0.2]]) {
        const gg = clamp(g - d0), h = lerp(0.5, 1.3, gg) * k, w = 0.45 * h, cx = grip[0] + dx * k, cy = grip[1] - 0.8 * k * gg;
        svg += `<path d="M${cx.toFixed(1)},${cy.toFixed(1)} C${(cx - w).toFixed(1)},${(cy - h * 0.35).toFixed(1)} ${(cx - w * 0.5).toFixed(1)},${(cy - h * 0.8).toFixed(1)} ${cx.toFixed(1)},${(cy - h).toFixed(1)} C${(cx + w * 0.5).toFixed(1)},${(cy - h * 0.8).toFixed(1)} ${(cx + w).toFixed(1)},${(cy - h * 0.35).toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)}Z" fill="${PK.E.shadowPaper}" opacity="${op.toFixed(3)}"/>`;
      }
    }
    return svg;
  };
}
function drawDoor(n, t, x, F0, F1, whisk) {
  const hold = { top: "" }, th = mood(n), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s3-door-paper", { F: lerp(F0, F1, ease(u / dur)) });
  const S = PB.bedroom(v, t, { th, lamp: PW.lampLevel(0.35, t), door: 0, quiltFront: true, whisk, whiskDx: WHISK_DX, doorShadow: shadowFor(t, x, v, hold), faces: faceBoxes() });
  return finish(S.back + S.mid + S.front + hold.top + S.light, t);
}
const draw13 = (t, x) => drawDoor(13, t, x, 1250, 1300, { swing: swing(t, x.t0, 0.1, 0.9, 1.0) });
const draw14 = (t, x) => drawDoor(14, t, x, 1300, 1340, { swing: t < 33.10 ? swing(t, x.t0 - 1.8, 0.1, 0.9, 1.0) : swing(t, 33.10, 0.9, 0.8, 1.2) });

// ================================================================================================ shot 15
function draw15(t, x) {
  const th = mood(15), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s3-bed-two", { F: lerp(1500, 1540, ease(u / dur)) }), cam = PW.camera(v);
  const lampPx = cam.project(PW.ANCHORS.s3Lamp);
  const br = ease((t - 34.75) / 0.50), laugh = t >= 35.30 && t < 35.90;
  const cExpr = { state: "calm", look: -0.3, blink: PS.blinkAt(t) };
  const c0 = chenSit(cam, u, -35, { expr: cExpr }, { shot: 15, view: "s3-bed-two", F: 1500, head: [867, 586] });
  const root = c0.pose.root ? [c0.pose.root[0], c0.pose.root[1] - 0.03 * Math.sin(Math.PI * clamp((t - 34.75) / 0.50)), c0.pose.root[2]] : c0.pose.root;
  const cPose = { ...c0.pose, root, head: { ...(c0.pose.head ?? {}), nod: (c0.pose.head?.nod ?? 0) - 8 * (1 - br) } };
  logSurface({ id: "bed", a: [0, c0.at.y], b: [1080, c0.at.y] });
  const chenSvg = drawLayered(chen, cPose, c0.at) + bodyLight(chen, cPose, c0.at, { from: [lampPx.x, lampPx.y], col: PK.E.lamp, a: 0.35 });
  const ch = headOf(chen, cPose, c0.at); if (ch) x.face(ch[0], ch[1], 0.45 * c0.k);
  const hq = cam.project(PW.ANCHORS.s3WangFace);
  const wExpr = laugh ? { state: "talk", talk: 0.35 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 5 * (t - 35.30))), look: 0.3 } : { state: "calm", look: 0.3, blink: t >= 35.95 && t < 36.07 ? 1 : 0 };
  const wangSvg = headInBed(t, { person: wang, x: hq.x, y: hq.y, k: 194, dir: 1, door: -1, cover: true, rise: 1e6, expr: wExpr, quilt: { a: PK.mix(PK.M.quilt, PB.WARM.quilt, PW.lampLevel(0.35, t) * (1 - 0.7 * PK.dawnAmt())) }, body: ((f) => ({ to: [f.x, f.y], kTo: 194 * f.s / hq.s }))(cam.project([-318, 40, 52])) });   // L1: the sleeper, feet at the bed's foot end
  x.face(hq.x, hq.y, 0.45 * 194);
  const S = PB.bedroom(v, t, { th, lamp: PW.lampLevel(0.35, t), door: 0, quiltFront: true, faces: faceBoxes() });
  return finish(S.back + chenSvg + S.mid + wangSvg + S.front + S.light, t);
}

export const shots = [{ shot: 11, draw: draw11 }, { shot: 12, draw: draw12 }, { shot: 13, draw: draw13 }, { shot: 14, draw: draw14 }, { shot: 15, draw: draw15 }];
export const _girlState = girlState;   // for the yawSnap check only

// El Silbon, board slice p1a = shots 1-4 (SHOT-SPEC-P1.md lines 104-180, 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Porch frame order: SP.back -> SP.light -> him D.back -> hammock + girl (drawHammock) -> him D.front -> SP.mid -> SP.front -> SP.glow -> grade, vignette, grain.
// Every position is a plan point through the view (SW.camera(view).project); stock k = 25.5 * s at the person's feet point. Times come from x (T, TIM.cues), never typed twice.
import * as LK from "../../../../tools/svg2d/lib/legend-silbon-look.mjs";
import * as SW from "../../../../tools/svg2d/lib/legend-silbon-world.mjs";
import * as SP from "../../../../tools/svg2d/lib/legend-silbon-porch.mjs";
import * as S from "../../../../tools/svg2d/lib/folklore/cast/silbon.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds, drawStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { hammock, hammockSit, drawHammock, hammockSwing } from "../../../../tools/svg2d/lib/folklore/stock/hammock.mjs";
import { faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const girl = preset("girl-llano", { owner: "girl", hat: "on" });
const gran = preset("abuela-shawl", { owner: "gran" });
const gA = actor(girl, { dir: -1 });      // dir -1: faces screen left (spec shot 1)
const nA = actor(gran, { dir: -1 });
const EAR = nA.earCup(3.6, { yaw: -82 });  // profile, facing INTO the house; clip t 0.45 + 1.3 = the cup is up, the hold follows
const EAR_HOLD = 2.0;                      // earCup clip time where the cup is up and folded: its hands + fold ride on the walk (fix pass, Sol 15)
const GRAN_X0 = 1.05, GRAN_STEP = 0.4;      // lane x (hh, screen right +) she stands at, and the one step into the room (screen left): she starts 1.05 hh right of the old mark so her arm clears the girl's face (facecheck 4.3-4.7)
const WALK = walkTo(nA, { ...nA.rest(0), x: GRAN_X0 }, GRAN_X0 - GRAN_STEP, { dur: 1.5 });   // T 0.6 s: 2 planted steps; the step reads 3.70-4.50 (clip t 0.98 = the first step; the bridge in is cut away)

// the slide: 0.45 hh down the W rope over 0.4-1.6 s (Sol 13), then the hand rests there
const SLIDE = (t) => 0.45 * ease((t - 0.4) / 1.2);
const HIM = { pelvisFeet: [-40, 140, 0], head: [-25, 195, 125], ropeAt: [-115, 225, 148], girlSeat: [-8, 225, 0], hooks: SW.PLAN.PORCH.chinchorro.hooks, rise: SW.PLAN.MARKS.himRise };

// the head log is only on while a check tool runs: switch it on for this frame (faceBoxes needs it) and restore it in faces()
let KEEP = null;
const begin = (n) => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); LK.resetIds(); const th = LK.shotThreat(n); LK.mood(th); return th; };
const cuesOf = (x) => x.TIM.cues;
// no glow over a face (hard rule 6): the jamb glow is masked out of every face box (padded), computed after the people are drawn
function cutGlow(glow) {
  const fb = faceBoxes(); if (!glow || !fb.length) return glow;
  const id = LK.uid("gm");
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="#fff"/>${fb.map((f) => `<ellipse cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" rx="${(f.rx * 1.35).toFixed(1)}" ry="${(f.ry * 1.35).toFixed(1)}" fill="#000" transform="rotate(${(f.rot ?? 0).toFixed(1)} ${f.x.toFixed(1)} ${f.y.toFixed(1)})"/>`).join("")}</mask><g mask="url(#${id})">${glow}</g>`;
}
const faces = (x) => { for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };

// the porch rig of shots 1-3: view -> { Sx, cam, q (screen of a plan point), girl, him }
function rig(n, t, x, view, th, o = {}) {
  const cam = SW.camera(view), q = (px, py, ph = 0) => cam.project([px, py, ph]);
  const Sx = SP.porch(view, t, { shot: n, threat: th });
  const seat = o.seat ?? HIM.girlSeat, headMark = o.headMark ?? HIM.head;
  // her: hammockSit in the chinchorro, seat at the screen x of the plan seat point
  const gf = q(...seat), kG = 25.5 * gf.s, a = q(...HIM.hooks[0]), b = q(...HIM.hooks[1]);
  const H = hammock([a.x, a.y], [b.x, b.y], 1, { k: kG, floor: gf.y, seat: 1.9, seatX: gf.x, sway: hammockSwing(t), colour: LK.M.hamGirl, legs: -1 });
  let gs = hammockSit(gA, H, t, { dangle: true, ...(o.sit ?? {}) });
  gs = { ...gs, pose: { ...gs.pose, expr: o.expr ?? "calm", ...(o.head ? { head: { ...gs.pose.head, ...o.head } } : {}) } };
  // him: eaveBend continues from t = 0, head on the head mark, feet at the fold mark
  let rope = q(...HIM.ropeAt), ropeDir = 75;
  // fix pass (Sol 13): his fingertips HOOKED over the W rope (the hammock's near strand, hook -> cloth ring); o.slide = hh down the strand from its first point
  let tip = null;
  if (o.slide != null) {
    const A0 = H.A[0], A1 = H.A[1], T = (p) => [p[0] + H.sh(p[0], p[1]), p[1]], xr = A0 + 0.605 * kG;
    const p0 = T([A0 + 0.055 * kG, A1]), p1 = T([xr, H.R(xr)]), len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const d = Math.min(len - 0.05 * kG, (0.1 + o.slide) * kG), f = d / len;
    tip = [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f];
  }
  const head = q(...headMark), kHim = 25.5 * q(...HIM.pelvisFeet).s;
  const note = o.notes ? S.notePulse(t, o.notes) : 0;
  const s = S.eaveBend(t, { dir: 1, ...(tip ? { tip, whistle: o.whistle ?? 0.5 + 0.5 * note } : { ropeAt: [rope.x, rope.y], ropeDir }), face: o.face ?? "whistle", note, lower: o.lower ?? 0 });
  const at = S.atForHead(s, kHim, [head.x, head.y], s.yaw);
  const D = S.draw({ ...s, st: { ...s.st, ...(o.rim ? { rim: o.rim } : {}) } }, at);
  return { Sx, cam, q, D, H, gs, kG, gf, s, rope, tip };
}
// shots 1-2 (director 11 Dec): P-YARD re-framed closer / lower; cx, cy solved so a plan point lands on a screen point (the push then holds that point)
const NEAR = { C: [-170, 560, 30], yaw: -66, pitch: 3 };
const SEAT = [-35, 225, 0], HEAD12 = [-80, 195, 155], FINGER12 = [-70, 222, 96];
function fitView(over, plan, px) {
  const v0 = SW.view("P-YARD", { ...NEAR, ...over, cx: 540, cy: 1050 }), q = SW.camera(v0).project(plan);
  return { ...v0, cx: 540 + px[0] - q.x, cy: 1050 + px[1] - q.y };
}
const porchFinish = (R, mid, t) => R.Sx.back + R.Sx.light + R.D.back + mid + R.D.front + R.Sx.mid + R.Sx.front + cutGlow(R.Sx.glow) + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));

// ------------------------------------------------------------------------------------------------ shot 1
function draw1(t, x) {
  const th = begin(1), u = t - x.t0, dur = x.t1 - x.t0, cues = cuesOf(x);
  const view = fitView({ F: lerp(1950, 2555, ease(u / dur)) }, [SEAT[0] + 12, 225, 107], [740, 1230]);   // push F 1950 -> 2555 (x1.31 as the spec), her head held at (640,1230)
  const gnotes = cues.whistle_girl.notes;
  const expr = u < 0.70 ? { state: "whistle", talk: S.notePulse(t, gnotes) } : { state: "calm" };
  const R = rig(1, t, x, view, th, { notes: null, face: "whistle", expr, seat: SEAT, headMark: HEAD12, slide: SLIDE(t) });
  const svg = porchFinish(R, drawHammock(girl, R.H, R.gs), t);
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 2
function draw2(t, x) {
  const th = begin(2), u = t - x.t0, dur = x.t1 - x.t0, cues = cuesOf(x);
  const view = fitView({ F: lerp(3600, 3680, ease(u / dur)) }, HEAD12, [300, 1020]);   // the close on him: head target (300,1020): his face whole in frame, the mouth in the lower-middle third (Sol 14)
  const nts = cues.whistle.find((w) => w.shot === 2).notes;
  const blink = Math.abs(t - 2.9) < 0.07 ? 1 : 0;
  const R = rig(2, t, x, view, th, { notes: nts, face: "whistle", expr: { state: "calm", blink }, seat: SEAT, headMark: HEAD12, slide: SLIDE(t) });
  const svg = porchFinish(R, drawHammock(girl, R.H, R.gs), t);
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 3
const CUT_B = 5.55;   // (A) -> (B) cut-in, spec: 3.70-5.55 / 5.55-6.65
const GRAN_FEET = [-5, -35, 0];
function draw3(t, x) {
  const th = begin(3), u = t - x.t0, B = t >= CUT_B;
  // (A) his body hid grandma in plain P-GIRL (cx 640): the spec's own fallback `over` is used (girl (546,996), his head (417,917), doorway 497-784); (B) the same with F 2100, face x 539 y >= 1000
  const OVER = { C: [40, 470, 108], yaw: -98.6, pitch: -0.3 };
  const view = B ? SW.view("P-GIRL", { ...OVER, F: 2100, cx: 530, cy: 1010 }) : SW.viewAt("P-GIRL", { ...OVER, to: { F: 1560 }, u: (t - x.t0) / (CUT_B - x.t0) });
  const lower = ease((t - 3.90) / 1.50);
  const talk = x.talk("L02", t);
  const expr = talk > 0.03 ? { state: "talk", talk, look: 0 } : { state: "calm" };
  // her head turns toward him in the last 10 f of the shot (head leads, body stays)
  const turn0 = x.t1 - 10 / 30, hy = 60 * ease((t - turn0) / (10 / 30));
  const R = rig(3, t, x, view, th, { lower, slide: SLIDE(t), face: "shadow", expr, rim: { col: "#cfe0f5", side: 1 }, head: { yaw: hy } });
  // grandma in the lit doorway (A only): earCup held, one step deeper 4.6-5.4
  let gSvg = "";
  if (!B) {
    const gf = R.q(...GRAN_FEET), kg = 25.5 * gf.s, w = play(Math.min(2.6, 0.88 + u), WALK), e = play(EAR_HOLD, EAR);
    // the walk's body, the earCup's near hand + fold + head roll on top (the hand stays at the ear through the step)
    const cup = "L", pose = { ...w.pose, hands: { ...w.pose.hands, [cup]: e.pose.hands[cup] }, fold: e.pose.fold, head: { ...w.pose.head, tilt: e.pose.head.tilt } };
    logSurface({ id: "floor", a: [0, gf.y], b: [1080, gf.y] });
    gSvg = drawLayered(gran, pose, { x: gf.x + w.x * kg, y: gf.y, k: kg, yaw: w.yaw, on: "floor" });
  }
  const svg = R.Sx.back + R.Sx.light + gSvg + R.D.back + drawHammock(girl, R.H, R.gs) + R.D.front + R.Sx.mid + R.Sx.front + cutGlow(R.Sx.glow) + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 4
const RISE_T = 6.85, STAND_T = 8.05, TURN = 70;
function draw4(t, x) {
  const th = begin(4), view = SW.view("P-LOW"), cam = SW.camera(view), q = (px, py, ph = 0) => cam.project([px, py, ph]);
  const Sx = SP.porch(view, t, { shot: 4, threat: th, roofFront: false });
  // her seat is on frame in P-LOW (733,1436): hammock + hammockSit, body 90 -> 35 deg toward him over 7.00-7.33 (linear 5.5 deg a frame), head leads 3 f
  let girlSvg = "";
  const gq = q(...HIM.girlSeat), gk = 25.5 * gq.s, ha = q(...HIM.hooks[0]), hb = q(...HIM.hooks[1]);
  const yawAt = (tt) => lerp(-90, -35, clamp((tt - 7.00) / 0.33)), yb = yawAt(t), yh = yawAt(t + 3 / 30);
  const H = hammock([ha.x, ha.y], [hb.x, hb.y], 1, { k: gk, floor: gq.y, seat: 1.9, seatX: gq.x, sway: hammockSwing(t), colour: LK.M.hamGirl, legs: -1 });
  let gs = hammockSit(gA, H, t, { dangle: true, yaw: yb });
  gs = { ...gs, pose: { ...gs.pose, expr: "calm", head: { ...gs.pose.head, yaw: yh - yb } } };
  girlSvg = drawHammock(girl, H, gs);
  const f = q(HIM.rise[0], HIM.rise[1], 0), k = 25.5 * f.s, o = { yaw: 150, turn: TURN };
  const s = t < STAND_T ? S.rise(Math.max(0, t - RISE_T), o)
    : S.blend(S.rise(1.2, o), S.stand(t - STAND_T, { yaw: 150, face: "stare", headYaw: -TURN, nod: 9, rattleAt: [8.10 - STAND_T] }), (t - STAND_T) / 0.1);
  // glint >= 16 px at k 99: gl 0.17 (stare's 0.12 gives 12 px); same state otherwise (director 11 Dec, point 4)
  const tu = ease((t - RISE_T) * 30 - 26 > 0 ? ((t - RISE_T) * 30 - 26) / 10 : 0), STARE17 = { sh: 0.3, gl: 0.17, half: 0, ring: 0, purse: 0, cheek: 1, brim: -10, gap: 0, cut: 0.3 };
  const D = S.draw({ ...s, st: { ...s.st, rim: { col: "#cfe0f5", side: 1 }, face: ["shadow", STARE17, tu] } }, { x: f.x, y: f.y, k }, { elev: -25 });
  const svg = Sx.back + Sx.light + Sx.mid + girlSvg + D.back + D.front + Sx.front + cutGlow(Sx.glow) + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
  faces(x);
  return svg;
}

export const shots = [{ shot: 1, draw: draw1 }, { shot: 2, draw: draw2 }, { shot: 3, draw: draw3 }, { shot: 4, draw: draw4 }];

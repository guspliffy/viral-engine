// El Silbon, board slice p1c = shots 8-10 (SHOT-SPEC-P1.md lines 231-267, 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Room frame order (H-DOOR shots: the people stand IN FRONT of the door): R.back -> R.mid (door, bar) -> people -> R.front -> R.light -> grade, vignette, grain.
// Hammock shots (9B, 10): R.back -> R.mid -> hammock + sitter (drawHammock) -> R.front -> R.light. Every position is a plan point through the view (SW.reach); stock k = 25.5 * s at the feet.
import * as LK from "../../../../tools/svg2d/lib/legend-silbon-look.mjs";
import * as SW from "../../../../tools/svg2d/lib/legend-silbon-world.mjs";
import * as RM from "../../../../tools/svg2d/lib/legend-silbon-room.mjs";
import * as PR from "../../../../tools/svg2d/lib/legend-silbon-props.mjs";
import * as S from "../../../../tools/svg2d/lib/folklore/cast/silbon.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { hammock, hammockSit, drawHammock } from "../../../../tools/svg2d/lib/folklore/stock/hammock.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { faceBoxes, bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const girl = preset("girl-llano", { owner: "girl", hat: "back" });   // from shot 6 the hat hangs on her back (DESIGN)
const gran = preset("abuela-shawl", { owner: "gran" });

// the head log is only on while a check tool runs: switch it on for this frame (faceBoxes needs it) and restore it in faces()
let KEEP = null;
const begin = (n) => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); LK.resetIds(); const th = LK.shotThreat(n); LK.mood(th); return th; };
const faces = (x) => { for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };
const finish = (t) => LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
const roomOf = (n, view, t, x, th) => RM.room(view, t, { ...RM.optsFor(n, t - x.t0, x.t1 - x.t0), threat: th, seed: n });
const placed = (view, p) => { const q = SW.reach(view, p); return { x: q.x, y: q.y, k: 25.5 * q.s, s: q.s }; };

// ------------------------------------------------------------------------------------------------ shots 8 + 9A: grandma and the girl at the door (H-DOOR)
const GRAN_FEET = [-30, -45, 0], GIRL_FEET = [-10, -70, 0];          // spec shot 8 (A)
const gA = actor(girl, { dir: -1 }), nA = actor(gran, { dir: -1 });  // both face the door (screen left, 3/4)
const HIDE = gA.hideFace(3.8);                        // the girl's hideFace clip, held at its peek frame
const peekT = (u) => 2.1 + 0.12 * Math.sin(2 * Math.PI * u / 3.2);   // stays in the peek plateau (1.95-2.25 s of the clip): breath and blinks only

function doorPeople(t, x, view, gSt, gExtra = {}) {
  const gq = placed(view, GRAN_FEET), hq = placed(view, GIRL_FEET), u = t - x.t0;
  const hs = play(peekT(u), HIDE);
  const girlSvg = drawLayered(girl, hs.pose, { x: hq.x + hs.x * hq.k, y: hq.y, k: hq.k, yaw: hs.yaw, on: "floor" });
  const granSvg = drawLayered(gran, gSt.pose, { x: gq.x + (gSt.x ?? 0) * gq.k, y: gq.y, k: gq.k, yaw: gSt.Y ?? gSt.yaw, on: "floor" });
  return { girlSvg, granSvg, gq, hq };
}

// grandma's head: tilts toward the whistle (screen left, the door), eyes up; on "good," a small nod
function draw8(t, x) {
  const th = begin(8), u = t - x.t0;
  const CUT = 17.95;
  if (t >= CUT) return draw8B(t, x, th);
  const view = SW.viewAt("H-DOOR", { to: { F: 1350 }, u: u / (CUT - x.t0) });
  const R = roomOf(8, view, t, x, th);
  const nail = R.at.ajiNail, nailSvg = PR.prop("nail", nail.x, nail.y, nail.s, { id: "nail8" }, t);
  const st = nA.rest(t);
  const tilt = 7 * ease((t - 15.2) / 0.5), gd = x.word("L06", 1), nod = gd != null ? 6 * Math.sin(Math.PI * clamp((t - gd) / 0.3)) : 0;
  const talk = x.talk("L06", t);
  const look = { look: -0.8, up: 0.5 };
  const expr = talk > 0.03 ? { state: "talk", talk, ...look } : { state: "calm", ...look };
  const pose = { ...st.pose, head: { ...st.pose.head, tilt: (st.pose.head?.tilt ?? 0) - tilt, nod: (st.pose.head?.nod ?? 0) + nod }, expr };
  const P = doorPeople(t, x, view, { pose, Y: st.Y, x: st.x });
  const svg = R.back + R.mid + nailSvg + P.girlSvg + P.granSvg + R.front + R.light + finish(t);
  faces(x);
  return svg;
}

// (B) 17.95-19.20 C-CRACK: the far figure through the slit, walking away to the left, sil only
function draw8B(t, x, th) {
  const view = SW.view("C-CRACK", { cx: 540 + 236 }), R = roomOf(8, view, t, x, th);
  const f = placed(view, "figFeet" in SW.ANCHORS ? SW.ANCHORS.figFeet : [300, 1150, 0]);
  const s = S.farWalk(t - 17.95, { dir: -1, sil: "#1a1730" });
  const D = S.draw(s, { x: f.x, y: f.y, k: f.k }, { silent: true });
  const svg = R.back + D.back + D.front + R.front + R.light + finish(t);
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 9
const AJI_HANG_T = 19.85;
function draw9(t, x) {
  const th = begin(9), u = t - x.t0, CUT = 20.10;
  return t < CUT ? draw9A(t, x, th, u) : draw9B(t, x, th, u);
}
function draw9A(t, x, th, u) {
  const view = SW.view("H-DOOR"), R = roomOf(9, view, t, x, th), nail = R.at.ajiNail, gq = placed(view, GRAN_FEET);
  // her grip lands on the string's top = the nail (the knot hangs 3.2 cm above the grip): target in hh from her rest spot, y above the floor
  const gp = SW.reach(view, [0, -4.6, 175 - 3.2]);
  const target = () => [(gp.x - gq.x) / gq.k, (gq.y - gp.y) / gq.k];
  const side = nA.dir > 0 ? "L" : "R";
  const st = reachTo(nA, nA.rest(t), side, target, { t, t0: x.t0 - 0.9, t1: x.t1 + 1.3, ramp: 1.25, pose: "hold" });
  const pose = { ...st.pose, expr: { state: "calm", look: -0.8, up: 0.4 } };
  const P = doorPeople(t, x, view, { pose, Y: st.Y, x: st.x });
  const kc = nail.s;   // px per cm
  let ajiSvg;
  if (t < AJI_HANG_T) {
    const prop = { id: "aji", grip: [0, 3.2 * kc], k: 1, turn: false, draw: (px, py, rot) => PR.prop("aji", px, py, kc, { state: "held", id: "ajiH", rot }, t) };
    const hp = holdProp(gran, pose, { x: P.gq.x + st.x * P.gq.k, y: P.gq.y, k: P.gq.k, yaw: st.Y, on: "floor" }, side, prop);
    ajiSvg = hp.svg;
  } else {
    const tau = t - AJI_HANG_T, sw = (tt) => 9 * Math.sin(2 * Math.PI * Math.max(0, tt) / 0.5) * (1 - ease(Math.max(0, tt) / 0.6));
    ajiSvg = PR.prop("aji", nail.x, nail.y, kc, { state: "hung", id: "ajiN", swing: sw }, tau);
  }
  const svg = R.back + R.mid + P.girlSvg + P.granSvg + ajiSvg + R.front + R.light + finish(t);
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ the two hammocks (9B, 10)
const SWAY0 = 20.10;   // the swing starts here at amp 6 and dies to the 3 deg steady over 45 f
const swayOf = (t) => (3 + 3 * (1 - ease((t - SWAY0) / 1.5))) * Math.sin(2 * Math.PI * (t - SWAY0) / 2);
const WHO = {
  gran: { person: gran, A: actor(gran, { dir: 1 }), seat: 1.5, dangle: false, legs: 1, col: () => LK.M.hamGran, us: 0.25, span: 110, lean: 20, side: null },
  girl: { person: girl, A: actor(girl, { dir: -1 }), seat: 1.9, dangle: true, legs: -1, col: () => LK.M.hamGirl, us: 0.2, span: 90, lean: 26, side: null },
};
// one sitter in her hammock: { H, s, at, k, near }; seatX = the plan x of the pelvis (the head lands about on the plan head point)
function sitter(view, who, t, x, o = {}) {
  // the stock cloth spans only the hammock's own length (gran 166, girl 127.5 cm), hung from the world's INNER hook (hookE gran / hookW girl); the outer end is one cloth length away
  const W = WHO[who], HP = SW.PLAN.HAMMOCKS[who], cam = SW.camera(view), inner = who === "gran" ? HP.hookE : HP.hookW, out = [inner[0] - W.legs * (o.span ?? W.span), inner[1], inner[2]];
  const a = cam.project(inner), b = cam.project(out), sx = inner[0] - W.legs * (o.us ?? W.us) * (o.span ?? W.span), fq = cam.project([sx, HP.head[1], 0]), k = 25.5 * fq.s;
  const H = hammock([a.x, a.y], [b.x, b.y], 1, { k, floor: fq.y, seat: W.seat, seatX: fq.x, sway: swayOf(t), colour: W.col(), legs: W.legs });
  let s = hammockSit(W.A, H, t, { dangle: W.dangle, lean: o.lean ?? W.lean });
  return { who, W, H, s, k, floor: fq.y, fq };
}
// a hand held out to the meeting point (screen px): already there at the cut, nothing travels on screen
function handTo(sit, view, t, px) {
  const { s, k, H, W } = sit, at = s.at;
  const target = () => [(px.x - at.x) / k, (H.floor - px.y) / k];
  const r = reachTo(W.A, s.state, s.near, target, { t, t0: -9, ramp: 0.4, step: false, lean: 0, pose: "hold" });
  return r.pose;
}
function drawSitter(sit, pose, flame) {
  const { W, H, s } = sit;
  const p = { ...s, pose };
  const svg = drawHammock(W.person, H, p);
  return svg;
}

function draw9B(t, x, th, u) {
  const view = SW.view("H-WIDE", { F: 1500 }), R = roomOf(9, view, t, x, th);
  const gr = sitter(view, "girl", t, x), gn = sitter(view, "gran", t, x);
  const bl = (Math.abs(t - 20.9) < 0.07 ? 1 : 0);
  gr.s.pose = { ...gr.s.pose, expr: { state: "calm", look: -1, blink: bl } };
  gn.s.pose = { ...gn.s.pose, expr: { state: "calm", look: 1 } };
  const svg = R.back + R.mid + drawHammock(gn.W.person, gn.H, gn.s) + drawHammock(gr.W.person, gr.H, gr.s) + R.front + R.light + finish(t);
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 10
function draw10(t, x) {
  const th = begin(10), u = t - x.t0, CUT = 24.80, A = t < CUT;
  const view = A ? SW.viewAt("H-HAMS", { F: 1300, to: { F: 1380 }, u: u / (CUT - x.t0) }) : SW.viewAt("H-GRAN", { to: { F: 1800 * 1.08 }, u: (t - CUT) / (x.t1 - CUT) });
  const R = roomOf(10, view, t, x, th);
  const gr = sitter(view, "girl", t, x), gn = sitter(view, "gran", t, x);
  const hm = SW.reach(view, "handMeet");
  gr.s.pose = { ...handTo(gr, view, t, hm) };
  gn.s.pose = { ...handTo(gn, view, t, hm) };
  const tg = Math.max(x.talk("L07", t), x.talk("L08", t));
  const blink = ((t * 30 | 0) % 97 === 0) ? 1 : 0;
  gn.s.pose.expr = tg > 0.03 ? { state: "talk", talk: tg, look: 1 } : { state: "stern", look: 1 };
  gr.s.pose.expr = { state: "fear", look: -1, blink };
  let rim = "";
  const fl = R.at.flame;
  if (fl) rim = bodyLight(gran, gn.s.pose, { ...gn.s.at, on: "floor" }, { from: [fl.x, fl.y], col: LK.E.candle, a: 0.3 });
  const svg = R.back + R.mid + drawHammock(gn.W.person, gn.H, gn.s) + rim + drawHammock(gr.W.person, gr.H, gr.s) + R.front + R.light + finish(t);
  faces(x);
  return svg;
}

export const shots = [{ shot: 8, draw: draw8 }, { shot: 9, draw: draw9 }, { shot: 10, draw: draw10 }];

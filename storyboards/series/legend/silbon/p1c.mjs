// El Silbon, board slice p1c = shots 8-10 (SHOT-SPEC-P1.md lines 231-267, 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Room frame order (H-DOOR shots: the people stand IN FRONT of the door): R.back -> R.mid (door, bar) -> people -> R.front -> R.light -> grade, vignette, grain.
// Hammock shots (9B, 10): R.back -> R.mid -> hammock + sitter (drawHammock) -> R.front -> R.light. Every position is a plan point through the view (SW.reach); stock k = 25.5 * s at the feet.
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-silbon-look.mjs";
import * as SW from "../../../../tools/svg2d/lib/legend-silbon-world.mjs";
import * as RM from "../../../../tools/svg2d/lib/legend-silbon-room.mjs";
import * as PR from "../../../../tools/svg2d/lib/legend-silbon-props.mjs";
import * as S from "../../../../tools/svg2d/lib/folklore/cast/silbon.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import * as HM from "../../../../tools/svg2d/lib/legend-silbon-hammock.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { faceBoxes, bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const girl = preset("girl-llano", { owner: "girl", hat: "back" });   // from shot 6 the hat hangs on her back (DESIGN)
const gran = preset("abuela-shawl", { owner: "gran" });

// the head log is only on while a check tool runs: switch it on for this frame (faceBoxes needs it) and restore it in faces()
let KEEP = null;
const begin = (n) => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); LK.resetIds(); const th = GR_TH; LK.mood(th); return th; };   // ONE interior grade for shots 8-10 (GR_TH, below)
const faces = (x) => { for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };
const finish = (t) => LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
const roomOf = (n, view, t, x, th) => RM.room(view, t, { ...RM.optsFor(n, t - x.t0, x.t1 - x.t0), threat: th, seed: n });
const placed = (view, p) => { const q = SW.reach(view, p); return { x: q.x, y: q.y, k: 25.5 * q.s, s: q.s }; };

// ------------------------------------------------------------------------------------------------ shots 8 + 9A: grandma and the girl at the door (H-DOOR)
const GRAN_FEET = [-30, -45, 0], GIRL_FEET = [-10, -70, 0];          // spec shot 8 (A)
const gA = actor(girl, { dir: -1 }), nA = actor(gran, { dir: -1 });  // both face the door (screen left, 3/4)
const HIDE = gA.hideFace(3.8);                        // the girl's hideFace clip, held at its peek frame
const peekT = (u) => 1.55 + 0.6 * ease(0.5 + 0.9 * Math.sin(2 * Math.PI * (u - 0.3) / 2.6)) + 0.05 * Math.sin(2 * Math.PI * u / 3.2);   // peek out of the mittens (clip 1.55 hidden .. 2.15 peek) and back, ~2.6 s a cycle; breath + blinks ride on top

function doorPeople(t, x, view, gSt, gExtra = {}) {
  const gq = placed(view, GRAN_FEET), hq = placed(view, GIRL_FEET), u = t - x.t0;
  logSurface({ id: "floor", a: [-300, gq.y], b: [1400, gq.y] }); logSurface({ id: "floorH", a: [-300, hq.y], b: [1400, hq.y] });   // grandma and the girl stand on two depths of the same floor
  const hs = play(peekT(u), HIDE);
  const girlSvg = drawLayered(girl, hs.pose, { x: hq.x + hs.x * hq.k, y: hq.y, k: hq.k, yaw: hs.yaw, on: "floorH" });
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
  // the aji string in her R fist from frame 1 (S07 ended with it there): the fist hangs at her side, the same hang point as the end of S07 (dx -0.3 hh, 2.9 hh up)
  const side = nA.dir > 0 ? "L" : "R";
  const st = reachTo(nA, nA.rest(t), side, () => [-0.3, 2.9], { t, t0: x.t0 - 9, ramp: 0.2, pose: "hold" });
  const tilt = 7 * ease((t - 15.2) / 0.5), gd = x.word("L06", 1), nod = gd != null ? 6 * Math.sin(Math.PI * clamp((t - gd) / 0.3)) : 0;
  const talk = x.talk("L06", t);
  const look = { look: -0.8, up: 0.5 };
  const expr = talk > 0.03 ? { state: "talk", talk, ...look } : { state: "calm", ...look };
  const pose = { ...st.pose, head: { ...st.pose.head, tilt: (st.pose.head?.tilt ?? 0) - tilt, nod: (st.pose.head?.nod ?? 0) + nod }, expr };
  const P = doorPeople(t, x, view, { pose, Y: st.Y, x: st.x });
  const kc = R.at.ajiNail.s;
  const hp = holdProp(gran, pose, { x: P.gq.x + st.x * P.gq.k, y: P.gq.y, k: P.gq.k, yaw: st.Y, on: "floor" }, side,
    { id: "aji", grip: [0, 3.2 * kc], k: 1, turn: false, draw: (px, py, rot) => PR.prop("aji", px, py, kc, { state: "held", id: "ajiH8", rot }, t) });
  const svg = R.back + R.mid + nailSvg + P.girlSvg + P.granSvg + hp.svg + R.front + R.light + finish(t);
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

// ------------------------------------------------------------------------------------------------ the two hammocks (9B, 10): HM.roomHammock (FIX-PASS R1, pelvis in the cloth)
const SWAY0 = 20.10;   // the swing starts here at amp 6 and dies to the 3 deg steady over 45 f (the amp is computed per frame, the lib's die goes to 0)
const swayOf = (t) => ({ amp: 3 + 3 * (1 - ease((t - SWAY0) / 1.5)), T: 2, t0: SWAY0 });
// the sit x of each sitter, taken ONCE from the widest framing of 9B + 10A (H-HAMS default), so a push never moves her
const HAMS = SW.view("H-HAMS", { cx: 505 }), GRAN_X = HM.sitXFor(HAMS, "gran");
// the girl at 132.5 (sitXFor) has her face 33 % over the right edge (FACE_EDGE): x 125 (not nearer her hook: 105 threw her arm up, the cloth clamps 20 cm there) + the view 35 px left (cx 505) keep it in; gran in H-GRAN at -90 keeps her face in through the push
const GIRL_X = 125, GRAN_XB = -90;
// ONE interior grade for 8, 9, 10 (Sol 12: no peach wash): th GR_TH; the relief of 9B = th -0.15 eased in over 0.5 s from the cut, out over 0.5 s in 10A, plus a warm spill round the candle
const GR_TH = 0.4, RELIEF_TH = -0.15, REL_IN = 20.10, REL_OUT = 21.40;
const gradeTh = (t) => lerp(GR_TH, RELIEF_TH, ease((t - REL_IN) / 0.5) * (1 - ease((t - REL_OUT) / 0.5)));
const reliefOf = (t) => clamp((GR_TH - gradeTh(t)) / (GR_TH - RELIEF_TH));
const spill = (view, t) => {
  const r = reliefOf(t); if (r <= 0.001) return "";
  const q = SW.reach(view, SW.ANCHORS.flame), id = "spill" + Math.round(t * 30), R = clamp(160 * q.s, 350, 900);
  return `<defs><radialGradient id="${id}" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${R.toFixed(0)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${LK.E.candle}" stop-opacity="${(0.26 * r).toFixed(3)}"/><stop offset="0.55" stop-color="${LK.E.candle}" stop-opacity="${(0.08 * r).toFixed(3)}"/><stop offset="1" stop-color="${LK.E.candle}" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
};

function draw9B(t, x, th, u) {
  const view = HAMS, R = roomOf(9, view, t, x, gradeTh(t));
  const bl = (Math.abs(t - 20.9) < 0.07 ? 1 : 0), swing = swayOf(t);
  const gn = HM.roomHammock(view, "gran", t, { pose: "sit", x: GRAN_X, swing, expr: { state: "calm", look: 1 } });
  const gr = HM.roomHammock(view, "girl", t, { pose: "sit", x: GIRL_X, swing, expr: { state: "calm", look: -1, blink: bl } });
  const svg = R.back + R.mid + gn.svg + gr.svg + R.front + R.light + spill(view, t) + finish(t);
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 10
function draw10(t, x) {
  const u = t - x.t0, CUT = 24.80, A = t < CUT;
  begin(10);
  // 10A keeps H-HAMS held (both sitters fit only at F 900: any push of the spec's 1300 -> 1380 drops the girl's face out of the frame)
  const view = A ? HAMS : SW.viewAt("H-GRAN", { to: { F: 1800 * 1.08 }, u: (t - CUT) / (x.t1 - CUT) });
  const R = roomOf(10, view, t, x, A ? gradeTh(t) : GR_TH);
  const hm = SW.ANCHORS.handMeet, swing = swayOf(t);
  const tg = Math.max(x.talk("L07", t), x.talk("L08", t));
  const blink = ((t * 30 | 0) % 97 === 0) ? 1 : 0;
  const gn = HM.roomHammock(view, "gran", t, { pose: "sit", x: A ? GRAN_X : GRAN_XB, swing, hand: A ? "lap" : hm, expr: tg > 0.03 ? { state: "talk", talk: tg, look: 1 } : { state: "stern", look: 1 } });
  const gr = A ? HM.roomHammock(view, "girl", t, { pose: "sit", x: GIRL_X, swing, hand: "lap", expr: { state: "fear", look: -1, blink } }) : null;   // 10B (H-GRAN): the girl is out of frame, not drawn (no face logged for her)
  let rim = "";
  const fl = SW.reach(view, SW.ANCHORS.flame);
  if (fl) rim = bodyLight(gran, gn.s.pose, { ...gn.s.at, on: "floor" }, { from: [fl.x, fl.y], col: LK.E.candle, a: 0.3 });
  const svg = R.back + R.mid + gn.svg + rim + (gr ? gr.svg : "") + R.front + R.light + (A ? spill(view, t) : "") + finish(t);
  faces(x);
  return svg;
}

export const shots = [{ shot: 8, draw: draw8 }, { shot: 9, draw: draw9 }, { shot: 10, draw: draw10 }];

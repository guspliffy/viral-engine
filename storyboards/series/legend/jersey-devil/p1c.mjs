// Jersey Devil slice p1c: shots 6 (F-FLOOR), 7 (F-MSIT / F-TWO), 9 (F-TWO / F-MSIT). SHOT-SPEC-P1.md. Draws RAW (the board mirrors).
// Frame order: jdRoom (S0) back, floor, pools, mid, bedBack, cover, people on the floor / bed edge, over, front, light, tail.
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { jdRoom } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import * as JD from "../../../../tools/svg2d/lib/folklore/cast/jersey-devil.mjs";

const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const girl = preset("girl-linen", { owner: "girl" }), mother = preset("mother-mobcap", { owner: "mother" });
const pxAt = (R, p) => { const q = R.cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
const surf = (id, x, y, w = 500) => logSurface({ id, a: [x - w, y], b: [x + w, y] });
const rim = (R, person, pose, at, heads) => (R.light.fire ? bodyLight(person, pose, at, { ...R.light.fire, heads }) : R.light.cold ? bodyLight(person, pose, at, { from: R.light.cold.from, col: R.light.cold.col, a: R.light.cold.a, heads }) : "");
const lapBlanket = (k, id, t = 0) => (x, y) => JD.blanket("lap", t, { at: [x, y], k, id }).svg;

// actors + clips, built once. Girl faces final right = raw left (dir -1); Mother faces final left = raw right (dir 1).
const GA = actor(girl, { dir: -1 }), MA = actor(mother, { dir: 1 });
const KN = GA.kneel(6), tK = 1.2 + 0.45 + 0.6;
const HM_START = 13.35;   // handToMouth in-phase 1.2 s ends 14.55 (mitten at the mouth), hold to 19.0, out 0.9 s to 19.9
const HM = MA.handToMouth(19.9 - HM_START, { seated: true, down: false, up: false, keep: false, side: "near" });
const RB8 = MA.rockBundle(6, { up: false, lean: 8 }), RB4 = MA.rockBundle(6, { up: false, lean: 4 });

// Mother on the bed's N edge (M-SIT feet (420, 300, 0)); clip time tc; blanket in her arms when cradle
function sit(R, clip, tc, o = {}) {
  const s = play(tc, clip), ft = pxAt(R, [420, 300, 0]), k = ft.k, at = { x: ft.x + s.x * k, y: ft.y, k, yaw: s.yaw, on: "floorM" };
  surf("floorM", ft.x, ft.y);
  const cr = o.cradle && clip.cradle ? clip.cradle(tc) : null;
  const bl = cr ? JD.blanket("lap", ((tc % 2) / 2), { at: [at.x + cr[0] * k, at.y - cr[1] * k], k, id: "bM" + (o.id ?? 0), t: tc }).svg : "";
  return { s, at, k, bl, pose: s.pose, floor: R.poolAt([420, 300], { r: 50 }) };
}
const drawM = (R, m, expr, headYaw = 0, nod = 0) => {
  const pose = { ...m.pose, head: { ...(m.pose.head ?? {}), yaw: (m.pose.head?.yaw ?? 0) + headYaw, nod: (m.pose.head?.nod ?? 0) + nod }, expr };
  return { pose, svg: drawLayered(mother, pose, m.at) + m.bl + rim(R, mother, pose, m.at, 6.4) };
};
const MEXPR = (x, t, id, look, win) => { const tk = x.talk(id, t); return (win ? win(t) : 1) && tk > 0.03 ? { state: "talk", talk: tk, look } : { state: "calm", look }; };
// vary the open-mouth amount so repeated poses do not read as one (deterministic, by time)
const vary = (tk, t) => tk * (0.55 + 0.45 * Math.abs(Math.sin(t * 9.1 + 0.7)));
const win = (x, id, i) => (t) => { const v = x.TIM.voiced[id]; return v.some(([a, b]) => t - x.LINE[id].at >= a - 0.05 && t - x.LINE[id].at <= b + 0.05) ? 1 : 0; };

// the girl standing at G-ROOM, blanket held (7B) or empty (9A): STILL pose (k 177), head only
function girlStill(R, held, headYaw, nod = 0, expr = "calm") {
  const ft = pxAt(R, [340, 280, 0]), k = ft.k, s0 = GA.rest(1.0), at = { x: ft.x, y: ft.y, k, yaw: s0.Y, on: "floorG" };
  surf("floorG", ft.x, ft.y);
  let st = s0;
  if (held) st = reachTo(GA, s0, "L", () => [-0.3, 2.5], { t: 1.0, t0: 0, ramp: 0.01, step: false });
  const pose = { ...st.pose, head: { ...(st.pose.head ?? {}), yaw: (st.pose.head?.yaw ?? 0) + headYaw, nod }, expr };
  const hp = held ? holdProp(girl, pose, at, "L", { id: "blanketG", grip: [0, 0], k: 1, turn: false, draw: lapBlanket(k, "bG7") }).svg : "";
  return { svg: drawLayered(girl, pose, at) + hp + rim(R, girl, pose, at, 5), pose, at, floor: R.poolAt([340, 280], { r: 55 }) };
}
const frame = (R, x, parts) => R.back + R.floor + parts.floor + R.mid + R.bedBack + R.cover + parts.on + R.over + R.front + R.tail;

// ---------------------------------------------------------------- shot 6 (11.65-14.65) F-FLOOR
function shot6(t, x) {
  resetIds();
  const u = t - 11.65, R = jdRoom("F-FLOOR", t, { sets: x.TIM.sets, over: { push: [620, 660] }, p: u / 3.0, seed: 6 });
  const gp = [370, 280, 0], bl = [395, 295, 0], ft = pxAt(R, gp), k = ft.k, bq = pxAt(R, bl), s0 = KN.at(tK), at = { x: ft.x, y: ft.y, k, yaw: s0.Y, on: "floorG" };
  surf("floorG", ft.x, ft.y);
  const chest = [-0.35, 2.6], target = (tt) => { const a = sm((tt - 0.67) / 0.63); return [(bq.x - ft.x) / k * (1 - a) + chest[0] * a, (ft.y - bq.y) / k * (1 - a) + chest[1] * a]; };
  const st = reachTo(GA, s0, "L", target, { t: u, t0: 0.25, ramp: 0.42, step: false });
  // head: bowed to the blanket after the lift; 14.30 the eyes + head 20 deg to the window (final left = raw right), lead 3 f
  const toWin = sm((u - (14.30 - 11.65)) / 0.1), bow = sm((u - 1.0) / 0.3) * 10;
  const gpose = { ...st.pose, head: { ...(st.pose.head ?? {}), yaw: (st.pose.head?.yaw ?? 0) + 20 * toWin, nod: bow * (1 - toWin) }, expr: { state: "calm", look: 0.5 * toWin } };
  const held = u >= 0.67, kb = bq.k;
  let bsvg;
  if (held) bsvg = holdProp(girl, gpose, at, "L", { id: "blanketG", grip: [0, 0], k: 1, turn: false, draw: lapBlanket(k, "bG6") }).svg;
  else bsvg = JD.blanket("floor", 1, { at: [bq.x, bq.y - 0.1 * kb], k: kb * 0.55, id: "bF6", t }).svg;
  const m = sit(R, HM, t - HM_START), tk = x.talk("L04", t);
  const md = drawM(R, m, { state: tk > 0.03 ? "talk" : "calm", talk: tk, look: -0.5 }, 0, 6);
  const q = R.cam.project([420, 310, 108]); x.face(q.x, q.y, 55);
  const g = R.cam.project([370, 280, 95]); x.face(g.x, g.y, 45);
  return frame(R, x, { floor: R.poolAt([370, 280], { r: 60 }) + m.floor, on: md.svg + drawLayered(girl, gpose, at) + bsvg + rim(R, girl, gpose, at, 5) });
}

// ---------------------------------------------------------------- shot 7 (14.65-21.20) A F-MSIT STILL, B F-TWO
function shot7(t, x) {
  resetIds();
  const u = t - 14.65, A = t < 17.3, tc = t - HM_START;
  if (A) {
    const R = jdRoom("F-MSIT", t, { sets: x.TIM.sets, over: { push: [1300, 1380] }, p: u / 2.65, seed: 7 }), m = sit(R, HM, tc);
    // eyes to the window (final left) at 14.80, back to the blanket's direction (down, final right) at 16.40
    const up = sm((t - 14.80) / 0.4) * (1 - sm((t - 16.40) / 0.4));
    const md = drawM(R, m, { state: "calm", look: -0.8 * up }, 12 * up, 4 * (1 - up));
    const q = R.cam.project([420, 310, 108]); x.face(q.x, q.y, 70);
    return frame(R, x, { floor: m.floor, on: md.svg });
  }
  const R = jdRoom("F-TWO", t, { sets: x.TIM.sets, over: { push: [900, 960] }, p: (t - 17.3) / 3.9, seed: 7 }), m = sit(R, HM, tc);
  const toM = sm((t - x.wordEnd("L06", "stands") + 0.0) / (8 / 30)), toM2 = t >= x.word("L06", "stands") ? sm((t - x.word("L06", "stands")) / (8 / 30)) : 0;
  void toM;
  const g = girlStill(R, true, 25 * (1 - toM2), 0);
  const md = drawM(R, m, { state: "calm", look: 0.4 }, 0, 6);
  const q = R.cam.project([420, 310, 108]); x.face(q.x, q.y, 55);
  const gq = R.cam.project([340, 280, 95]); x.face(gq.x, gq.y, 50);
  return frame(R, x, { floor: g.floor + m.floor, on: md.svg + g.svg });
}

// ---------------------------------------------------------------- shot 9 (25.75-30.55) A F-TWO, B F-MSIT STILL
function shot9(t, x) {
  resetIds();
  const u = t - 25.75, A = t < 28.2, w = win(x, "L08"), tcl = RB8.hold[0] + 0.7 + u;
  if (A) {
    const R = jdRoom("F-TWO", t, { sets: x.TIM.sets, over: { push: [900, 940] }, p: u / 2.45, seed: 9 }), m = sit(R, RB8, tcl, { cradle: false });
    // Mother's head lifts to the girl on "And" (25.90, nod -15 over 10 f), holds
    const lift = sm((t - 25.90) / (10 / 30)), tk = w(t) ? x.talk("L08", t) : 0;
    const md = drawM(R, m, { state: tk > 0.03 ? "talk" : "calm", talk: vary(tk, t), look: -0.4 * lift }, 0, 0 - 15 * lift);
    const blink = t > 26.97 && t < 27.07 ? 1 : 0;
    const g = girlStill(R, false, 0, 0, { state: "calm", look: 0, blink });
    const q = R.cam.project([420, 310, 108]); x.face(q.x, q.y, 55);
    const gq = R.cam.project([340, 280, 95]); x.face(gq.x, gq.y, 50);
    return frame(R, x, { floor: g.floor + m.floor, on: md.svg + g.svg });
  }
  const R = jdRoom("F-MSIT", t, { sets: x.TIM.sets, over: { push: [1300, 1400] }, p: (t - 28.2) / 2.35, seed: 9 }), m = sit(R, RB4, RB4.hold[0] + 1.0 + (t - 28.2), { cradle: true, id: 9 });
  const down = sm((t - 28.40) / 0.3), tk = w(t) ? x.talk("L08", t) : 0;
  const md = drawM(R, m, { state: tk > 0.03 ? "talk" : "calm", talk: vary(tk, t), look: -0.4 * (1 - down) + 0.9 * down }, 0, 0 - 15 * (1 - down) + 22 * down);
  const q = R.cam.project([420, 310, 108]); x.face(q.x, q.y, 70);
  return frame(R, x, { floor: m.floor, on: md.svg });
}

export const shots = [{ shot: 6, draw: shot6 }, { shot: 7, draw: shot7 }, { shot: 9, draw: shot9 }];
void MEXPR;

// Slice p2b (Jersey Devil, 11 Dec 2026): shots 16 (F-REV), 17 (F-MDOOR STILL), 18 (F-DOOR). SHOT-SPEC-P2 l.109-142. Raw px (the board mirrors).
// Stock clips only: rockBundle (Mother, out at 46.85), turnTo (girl, front over 0.5 s), head turns by pose.head.yaw, reachTo (girl skirt, Mother bar grip).
import { readFileSync } from "node:fs";
import { jdRoom } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { blanket } from "../../../../tools/svg2d/lib/folklore/cast/jersey-devil.mjs";

const TIM = JSON.parse(readFileSync(new URL("./timing.json", import.meta.url), "utf8")), SETS = TIM.sets;
const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const girl = preset("girl-linen", { owner: "girl" }), mother = preset("mother-mobcap", { owner: "mother" });
const pxAt = (R, p) => { const q = R.cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
const surf = (id, x, y, w = 500) => logSurface({ id, a: [x - w, y], b: [x + w, y] });
const rim = (R, person, pose, at, heads) => (R.light.fire ? bodyLight(person, pose, at, { ...R.light.fire, heads }) : R.light.cold ? bodyLight(person, pose, at, { from: R.light.cold.from, col: R.light.cold.col, a: R.light.cold.a, heads }) : "");
const frame = (R, onFloor, floor = "") => R.back + R.floor + floor + R.mid + R.bedBack + R.cover + onFloor + R.over + R.front + R.tail;
const mk = (view, t, n, p, over) => { resetIds(); return jdRoom(view, t, { sets: SETS, seed: n, over: over ?? {}, p }); };
const withHead = (pose, dy, nod = 0) => ({ ...pose, head: { ...(pose.head ?? {}), yaw: (pose.head?.yaw ?? 0) + dy, nod: (pose.head?.nod ?? 0) + nod } });

// ---- tunables (staging answers: raw yaws, tuned on the stills)
const MDIR = -1, GDIR = 1;           // Mother / girl facing in 16-17 (raw; dir -1 = faces raw left)
const HEADTURN = 35 * -MDIR;         // her head turn toward the lens (deg, raw sign)
const MA = actor(mother, { dir: MDIR }), rb = MA.rockBundle(2.5, { up: false, lean: 4 });   // hold 2.5: rock to 46.85 (offset 1.0 + 0.3 s... ), then the 0.6 s out ramp
const rbT = (t) => rb.hold[0] + 1.0 + (t - 46.55);            // rock phase at 46.55 = 1.0 s in
const mSit = (R, t, expr, o = {}) => {
  const s = play(clamp(rbT(t), 0, rb.dur), rb), ft = pxAt(R, o.feet ?? [420, 300, 0]), k = ft.k, at = { x: ft.x + s.x * k, y: ft.y, k, yaw: s.yaw, on: "floorM" };
  surf("floorM", ft.x, ft.y);
  const pose = withHead({ ...s.pose, expr }, o.turn ?? 0, o.nod ?? 0);
  return { pose, at, k, svg: drawLayered(mother, pose, at) };
};

// ================================================================ SHOT 16  F-REV 46.55-48.60
function shot16(t, x) {
  const u = t - x.t0, R = mk("F-REV", t, 16, clamp(u / (x.t1 - x.t0)), { F: 950 + 60 * clamp(u / (x.t1 - x.t0)) });
  const turnM = ease((t - 46.85) / 0.35);                        // head 35 deg, lead 3 f ahead of the girl's body
  const m = mSit(R, t, { state: "tearful", look: 0 }, { turn: HEADTURN * turnM });
  const GA = actor(girl, { dir: GDIR }), ft = pxAt(R, [300, 270, 0]), k = ft.k;
  const clip = turnTo(GA, GA.rest(0), 0, { via: "front", dur: 0.5, lead: 0.1 }), s = play(Math.max(0, t - 46.85), clip);
  const at = { x: ft.x + s.x * k, y: ft.y, k, yaw: s.yaw, on: "floorG" };
  surf("floorG", ft.x, ft.y);
  const gp = { ...s.pose, expr: { state: "wide", blink: 0 } };
  x.face(ft.x, ft.y - 4.6 * k, 0.45 * k); x.face(m.at.x, m.at.y - 4.4 * m.k, 0.45 * m.k);
  const floor = R.poolAt([420, 300], { r: 50 }) + R.poolAt([300, 270], { r: 55 });
  return frame(R, m.svg + rim(R, mother, m.pose, m.at, 6.4) + drawLayered(girl, gp, at) + rim(R, girl, gp, at, 5), floor);
}

// ================================================================ SHOT 17  F-MDOOR STILL 48.60-50.00
function shot17(t, x) {
  const u = t - x.t0, R = mk("F-MDOOR", t, 17, clamp(u / (x.t1 - x.t0)), { F: 1250 + 50 * clamp(u / (x.t1 - x.t0)) });
  const lean = ease((t - 49.30) / 0.65), cue = ease((t - 49.05) / 0.3);   // Sol 7: concern, then the lead-in to the rise starts 0.5 s earlier
  const tk = x.talk("L13", t), expr = { state: "tearful", talk: tk, look: 0, up: 0.5 * cue };
  const m = mSit(R, t, expr, { turn: HEADTURN * (1 - 0.12 * cue), nod: 8 * lean });
  const bq = pxAt(R, [395, 322, 38]);
  const bl = blanket("lap", 0, { at: [bq.x, bq.y], k: HH * bq.s, t, id: "bl17" }).svg;
  x.face(m.at.x, m.at.y - 4.4 * m.k, 0.45 * m.k);
  const cold = R.light.cold ? bodyLight(mother, m.pose, m.at, { from: R.light.cold.from, col: R.light.cold.col, a: 0.2, heads: 6.4 }) : "";
  return frame(R, bl + m.svg + cold, R.poolAt([420, 300], { r: 50 }));
}

// ================================================================ SHOT 18  F-DOOR 50.00-53.30
const MY = -145, GY = -50;                     // Mother 3/4 back (faces the door S), girl 3/4 facing Mother (raw)
const MD = actor(mother, { dir: -1 }), GD = actor(girl, { dir: -1 });
function shot18(t, x) {
  const u = t - x.t0, R = mk("F-DOOR", t, 18, clamp(u / (x.t1 - x.t0)), { F: 840 + 30 * clamp(u / (x.t1 - x.t0)) });
  const fm = pxAt(R, [90, 340, 0]), fg0 = pxAt(R, [50, 352, 0]);
  const fg = { ...fg0, x: fg0.x + 0.4 * fg0.k, y: fg0.y + 0.6 * fg0.k };   // DIRECTOR F4: 0.6 hh to camera, 0.4 hh toward the door
  const near = (Y) => (Math.sin(Y * Math.PI / 180) >= 0 ? "R" : "L");
  // Mother: hand to the bar grip (contact 50.67, out 51.33-51.60)
  const sM = { ...MD.rest(0), Y: MY }, grip = R.door.anchors.barGrip;
  const mS = reachTo(MD, sM, near(MY), () => [(grip.x - fm.x) / fm.k, (fm.y - grip.y) / fm.k], { t, t0: 50.28, t1: 51.60, ramp: 0.39, step: false });
  const turnM = ease((t - 51.90) / 0.9), eyesUp = ease((t - 51.55) / 0.1);
  const mp = withHead({ ...mS.pose, expr: { state: "tearful", look: 0, up: 0.8 * eyesUp * (1 - turnM) } }, 30 * -MD.dir * turnM * -1);
  const mAt = { x: fm.x, y: fm.y, k: fm.k, yaw: MY, on: "floorM" };
  // girl: near hand pinches the skirt fold at 2.2 hh on Mother's near side (contact 50.20)
  const sG = { ...GD.rest(0), Y: GY }, side = Math.sin(MY * Math.PI / 180) >= 0 ? -1 : 1;
  const fold = [fm.x + 0.30 * fm.k * (GY < 0 ? 1 : -1), fm.y - 2.2 * fm.k];
  const gS = reachTo(GD, sG, near(GY), () => [(fold[0] - fg.x) / fg.k, (fg.y - fold[1]) / fg.k], { t, t0: 49.93, ramp: 0.27, step: false });
  const tk = x.talk("L14", t), up = ease((t - 51.55) / 0.1);
  const gp = withHead({ ...gS.pose, expr: tk > 0.03 ? { state: "talk", talk: tk, look: 0.3, up: 0.6 } : { state: "fear", look: 0.3, up: 0.8 * up } }, -15 * up + 3 * Math.sin((t - 51.6) * 5) * ease((t - 51.6) / 0.3));
  const gAt = { x: fg.x, y: fg.y, k: fg.k, yaw: GY, on: "floorG" };
  surf("floorM", fm.x, fm.y); surf("floorG", fg.x, fg.y);
  void side;
  x.face(fg.x, fg.y - 4.4 * fg.k, 0.45 * fg.k);
  const floor = R.poolAt([90, 340], { r: 45 }) + R.poolAt([50, 352], { r: 40 });
  return frame(R, drawLayered(mother, mp, mAt) + rim(R, mother, mp, mAt, 6.4) + drawLayered(girl, gp, gAt) + rim(R, girl, gp, gAt, 5), floor);   // OPEN: depth-correct the girl (feet y 1541) is hidden behind Mother (1641); drawn in front so she is seen (director call)
}

export const shots = [{ shot: 16, draw: shot16 }, { shot: 17, draw: shot17 }, { shot: 18, draw: shot18 }];

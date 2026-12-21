// Slice p1d (Jersey Devil): shots 8 (A F-MCL2 / B F-DOOR / C F-MCL2 / D F-HEARTHTWO), 10 (F-BEDDOOR), 15 (F-HEARTHTWO). SHOT-SPEC-P1 l.208-229, P2 l.22-38 + 97-108.
// Draw returns the RAW body (the board mirrors). Frame order: SHOT-SPEC-P1 "Frame call order". Every number from R.cam (staging camera) + the specs; stock clips only (rockBundle, reachTo, holdProp, holdBoth, headInBed).
import { readFileSync } from "node:fs";
import { jdRoom } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered, headInBed } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo, holdProp, holdBoth } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { prop } from "../../../../tools/svg2d/lib/folklore/props/index.mjs";
import { blanket } from "../../../../tools/svg2d/lib/folklore/cast/jersey-devil.mjs";

const TIM = JSON.parse(readFileSync(new URL("./timing.json", import.meta.url), "utf8")), SETS = TIM.sets;
const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const girl = preset("girl-linen", { owner: "girl" }), mother = preset("mother-mobcap", { owner: "mother" });
const pxAt = (R, p) => { const q = R.cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
const surf = (id, x, y, w = 500) => logSurface({ id, a: [x - w, y], b: [x + w, y] });
const rim = (R, person, pose, at, heads) => (R.light.fire ? bodyLight(person, pose, at, { ...R.light.fire, heads }) : R.light.cold ? bodyLight(person, pose, at, { from: R.light.cold.from, col: R.light.cold.col, a: R.light.cold.a, heads }) : "");
const frame = (R, pf) => R.back + R.floor + (pf.floor ?? "") + R.mid + R.bedBack + (pf.inBed ?? "") + R.cover + (pf.onFloor ?? "") + R.over + R.front + R.tail;
const mk = (view, t, n, p, over) => { resetIds(); return jdRoom(view, t, { sets: SETS, seed: n, over: { ...(over ?? {}) }, p }); };

// Mother on the bed's N edge (M-SIT): feet (420, 300, 0); rockBundle with the empty blanket (JD.blanket "lap" = sets.blanket cradleMother), expr talk / half-lidded
const MA = actor(mother, { dir: 1 }), rb = MA.rockBundle(6, { up: false, lean: 4 });
function sitting(R, tc, expr, id, o = {}) {
  const s = play(tc, rb), ft = pxAt(R, [420, 300, 0]), k = ft.k, at = { x: ft.x + s.x * k, y: ft.y, k, yaw: s.yaw, on: "floorM" };
  surf("floorM", ft.x, ft.y);
  const pose = { ...s.pose, head: { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + (o.nod ?? 0) }, expr }, cr = tc < rb.hold[1] ? rb.cradle(tc) : null;
  const bl = cr ? blanket("lap", ((tc - rb.hold[0]) / 2) % 1, { at: [at.x + cr[0] * k, at.y - cr[1] * k], k: HH * ft.s, t: tc, id: `bl${id}` }).svg : "";
  return { svg: drawLayered(mother, pose, at) + bl, pose, at, k, floor: R.poolAt([420, 300], { r: 50 }), head: o };
}
const halfLid = (talk, t = 0) => {   // Sol 4: the eyes slide blanket-ward / to the side on each phrase, a full blink every ~1.1 s, the mouth never holds one shape
  const ph = Math.sin(t * 5.1) * 0.5 + Math.sin(t * 2.3 + 1) * 0.5, look = 0.45 * ph, bl = (t * 0.9) % 1 < 0.09 ? 1 : 0.4;
  return talk > 0.03 ? { state: "talk", talk: talk * (0.65 + 0.35 * Math.sin(t * 17)), look, blink: bl } : { state: "calm", look, blink: bl };
};

// ================================================================ SHOT 8
const GD = actor(girl, { dir: 1 }), GH = actor(girl, { dir: -1 });
const Y8 = 145, st8 = { ...GD.rest(0), Y: Y8 };
const LOGS_T = { rel: 0.02, land: [24.80, 25.05] };
function shot8(t, x) {
  const u = t - x.t0, fr = x.fr || (u < 1.25 ? "A" : u < 2.05 ? "B" : u < 3.4 ? "C" : "D");
  if (fr === "A" || fr === "C") {
    const R = mk("F-MCL2", t, 8, clamp(u / 3.4), { push: [1200, 1240] });
    const ms = sitting(R, rb.hold[0] + 1.0 + u, halfLid(x.talk("L07", t), t), 8, { nod: 12 + 5 * Math.sin(t * 3.1) });
    const pf = { floor: ms.floor, onFloor: ms.svg + rim(R, mother, ms.pose, ms.at, 6.4) };
    x.face(ms.at.x + 0.2 * ms.k, ms.at.y - 4.4 * ms.k, 0.45 * ms.k);
    return frame(R, pf);
  }
  if (fr === "B") {
    const bu = t - 22.45, R = mk("F-DOOR", t, 8, 0);
    const ft = pxAt(R, [95, 360, 31]), k = ft.k, at = { x: ft.x, y: ft.y, k, yaw: Y8, on: "stool" }, nl = R.door.anchors.nail, hole = R.door.anchors.hole ?? nl;
    surf("stool", ft.x, ft.y, 200);
    const near = Math.sin(Y8 * Math.PI / 180) >= 0 ? "R" : "L", far = near === "R" ? "L" : "R";
    const shoeSpec = prop("jd-horseshoe").hold(k / HH, { grip: "mid" }), hamSpec = prop("jd-hammer").hold(k / HH, {});
    // near hand: the shoe's hang hole on the nail (grips sit 9 cm above the hang hole); far hand: hammer 0.45 hh over the nail head, blows at bu 0.40 / 0.65 (down 3 f, contact 1 f, up 3 f: the director's 8 f do not fit in 0.25 s)
    const tn = () => [(hole.x - ft.x) / k, (ft.y - hole.y) / k + 9 / HH], tH = () => [(nl.x - ft.x) / k + 0.1, (ft.y - nl.y) / k];
    const s1 = reachTo(GD, st8, near, tn, { t: bu, t0: -0.05, ramp: 0.3, step: false });
    const dn = (c) => 1 - ease((bu - (c - 0.1)) / 0.1), upk = (c) => ease((bu - (c + 0.033)) / 0.107);
    const lift = bu < 0.30 ? 1 : bu < 0.433 ? dn(0.40) : bu < 0.54 ? upk(0.40) : bu < 0.65 ? 1 - ease((bu - 0.54) / 0.11) : upk(0.65);
    const s2 = reachTo(GD, s1, far, () => { const a = tH(); return [a[0], a[1] + 0.45 * lift]; }, { t: bu, t0: -0.05, ramp: 0.3, step: false });
    const hh = holdProp(girl, s2.pose, at, far, hamSpec), hs = bu < 0.15 ? holdProp(girl, s2.pose, at, near, shoeSpec) : { svg: "" };   // from bu 0.15 S0 draws the shoe on the nail
    const pf = { floor: R.poolAt([95, 360], { r: 45 }), onFloor: drawLayered(girl, s2.pose, at) + hs.svg + hh.svg + rim(R, girl, s2.pose, at, 5) };
    return frame(R, pf);
  }
  // D: F-HEARTHTWO, the girl tosses the two logs (u 0.03-0.23 sweep, release 0.10), Mother in the back rocks
  const du = t - 24.6, R = mk("F-HEARTHTWO", t, 8, clamp(du / 1.15), { push: [900, 930] });
  const ft = pxAt(R, [390, 250, 0]), k = ft.k, f = GH.dir, at = { x: ft.x, y: ft.y, k, yaw: GH.rest(0).Y, on: "floorG" };
  surf("floorG", ft.x, ft.y);
  const sw = clamp(du / 0.12), tgt = () => [f * (0.55 + 0.5 * ease(sw)), 2.6];
  const lg = prop("jd-logs").hold(k / HH, { n: 2 }), spec = { ...lg, grip: [-9 * f, 0], grip2: [9 * f, 0] };
  const hb = holdBoth(GH, GH.rest(0), at, spec, { target: tgt, t: du, t0: -1, ramp: 0.25, log: du < LOGS_T.rel, reach: { t1: 0.7 } });
  const ms = sitting(R, rb.hold[0] + 0.5 + du, halfLid(0, t), 8);
  // the two logs fly as n 1 props from the hands' point to the opening, landing 24.80 / 25.05
  let fly = "";
  const m = R.hearth.mouth, rel = { x: hb.x ?? at.x, y: hb.y ?? at.y }, sp1 = prop("jd-logs");
  if (du >= LOGS_T.rel) LOGS_T.land.forEach((tl, i) => {
    const t0 = x.t0 + 24.6 - x.t0 + LOGS_T.rel + 24.6 - 24.6 - 0 + 0, a = clamp((t - (24.6 + LOGS_T.rel)) / (tl - (24.6 + LOGS_T.rel)));
    if (a >= 1) return;
    const sx = rel.x + (m.x - rel.x) * a, sy = rel.y + (m.y - rel.y) * a - Math.sin(Math.PI * a) * (0.9 + 0.8 * i) * k * 1.2;
    fly += sp1.draw({ x: sx, y: sy, k: k / HH, rot: (i ? -1 : 1) * 200 * a, n: 1 }, { threat: SETS.threat[8] });
    void t0;
  });
  LOGS_T.land.forEach((tl, i) => { if (t >= tl) fly += sp1.draw({ x: m.x + (i ? 14 : -14) * k / HH, y: m.y + (i ? -4 : 2) * k / HH, k: k / HH, rot: i ? -80 : 70, n: 1 }, { threat: SETS.threat[8] }); });   // landed on the grate
  const pf = { floor: ms.floor + R.poolAt([390, 250], { r: 60 }), onFloor: ms.svg + drawLayered(girl, hb.pose, at) + (du < LOGS_T.rel ? hb.svg : "") + fly + rim(R, mother, ms.pose, ms.at, 6.4) + rim(R, girl, hb.pose, at, 5) };
  return frame(R, pf);
}

// ================================================================ SHOT 10 (both in bed, F-BEDDOOR)
const sleeper = (R, person, head, foot, o) => {
  const h = pxAt(R, head), f = pxAt(R, foot);
  return headInBed(o.t, { person, x: h.x, y: h.y, k: h.k, dir: 1, door: 1, eyes: "open", body: { to: [f.x, f.y], kTo: f.k }, ...o.st });
};
function shot10(t, x) {
  const u = t - x.t0, R = mk("F-BEDDOOR", t, 10, clamp(u / 3.45), { push: [850, 900], cx: 760 });
  const gUp = t >= 31.45, mUp = t >= 32.25;
  const mom = sleeper(R, mother, [315, 362, 46], [455, 368, 38], { t: u, st: { quiltUp: 0.2 + 0.02 * Math.sin(u * 2.4), expr: mUp ? { state: "lookUp", up: 1, blink: 0 } : { state: "calm", look: -0.6 + 0.4 * Math.sin(u * 1.7), blink: (u > 0.7 && u < 0.83) || (u > 1.9 && u < 2.0) ? 1 : 0 }, turn: mUp ? 10 : 0, turnAt: 1.7, turnDur: 0.25 } });
  const gl = sleeper(R, girl, [376, 340, 60], [455, 368, 38], { t: u, st: { quiltUp: 0.2 + 0.015 * Math.sin(u * 2.9) + 0.6 * ease((t - 32.25) / 0.5), expr: gUp ? { state: "lookUp", up: 1, blink: 0 } : { state: "calm", look: 0.3 * Math.sin(u * 2.1), blink: (u > 1.3 && u < 1.42) ? 1 : 0 }, turn: gUp ? 10 : 0, turnAt: 0.9, turnDur: 0.25 } });
  const bq = pxAt(R, [400, 356, 42]);
  const bl = blanket("lap", 0, { at: [bq.x, bq.y], k: HH * bq.s, t, id: "bl10" }).svg;   // sets.blanket onQuilt: the rolled blanket on the quilt top under Mother's near hand
  x.face(pxAt(R, [315, 362, 46]).x, pxAt(R, [315, 362, 46]).y, 40); x.face(pxAt(R, [376, 340, 60]).x, pxAt(R, [376, 340, 60]).y, 40);
  return frame(R, { inBed: mom + gl, onFloor: bl });
}

// ================================================================ SHOT 15 (F-HEARTHTWO: Mother rocks + hums, the girl STILL at G-ROOM-W looks at her, then the embers)
function shot15(t, x) {
  const u = t - x.t0, R = mk("F-HEARTHTWO", t, 15, clamp(u / 3.25), { push: [900, 940] });
  const ms = sitting(R, rb.hold[0] + 0.5 + u, { state: "calm", look: 0, blink: 0.4 }, 15);
  // hum: mouth shut, jaw pulse 2 % on the lullaby phrases (score cue): a 2 % scale of the lower face is the stock mouth at talk 0.02
  const GA = actor(girl, { dir: -1 }), ft = pxAt(R, [300, 270, 0]), k = ft.k, s = GA.rest(0), at = { x: ft.x, y: ft.y, k, yaw: -145, on: "floorG" };   // back 3/4 to us, facing Mother (final right)
  surf("floorG", ft.x, ft.y);
  const turn = ease((t - 45.30) / (10 / 30)), blink = t >= 44.6 && t < 44.6 + 4 / 30 ? 1 : 0;
  const pose = { ...s.pose, head: { ...(s.pose.head ?? {}), yaw: (s.pose.head?.yaw ?? 0) + 30 * turn }, expr: { state: "calm", look: 0.3 * turn, blink } };
  const pf = { floor: ms.floor + R.poolAt([300, 270], { r: 55 }), onFloor: ms.svg + drawLayered(girl, pose, at) + rim(R, mother, ms.pose, ms.at, 6.4) + rim(R, girl, pose, at, 5) };
  return frame(R, pf);
}

export const shots = [{ shot: 8, draw: shot8 }, { shot: 10, draw: shot10 }, { shot: 15, draw: shot15 }];

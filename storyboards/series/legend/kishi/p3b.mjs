// Kishi slice p3b = shots 23-26 (FIX-1.md section p3b, 10 Dec 2026): the chase. He follows walking backwards, hyena face leading (KC yaw 180); the jaws tear the girl wrap tail away at "caught"; grandma bars the door; the calm beat.
// Camera of 23/24: at the house looking out over the yard (world +y), the girls run at it. 25/26 R-DOOR from inside. Kept from the draft: planX run-travel cancel, the bar swing, the wrap prop calls.
//   23 Y-RUN pushed in, jaws snap at u 1.1 / 1.9   24 close, the jaws take the wrap at word L25 "caught"   25 R-DOOR, the bar slam   26 R-DOOR calm beat
import * as LK from "../../../../tools/svg2d/lib/legend-kishi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kishi-world.mjs";
import * as KY from "../../../../tools/svg2d/lib/legend-kishi-yard.mjs";
import * as RM from "../../../../tools/svg2d/lib/legend-kishi-room.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kishi-people.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kishi-creature.mjs";
import * as PR from "../../../../tools/svg2d/lib/legend-kishi-props.mjs";
import { drawStock, resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, w) => a + (b - a) * w;
const seg = (u, a, b) => ease((u - a) / (b - a));
const FR = 1 / 30, HH = 25.5;

const KISHI = KC.kishi(), GIRL = KP.girl(), SIS = KP.sister(), GRAN = KP.grandma();

// the caption-safe shake (common rule), amplitude amp: dx = 14 sin(2 pi 11 u'), dy = 10 sin(2 pi 7 u' + 1), linear decay over 0.4 s
const shake = (up, amp = 1) => (up < 0 || up >= 0.4 ? [0, 0] : [amp * 14 * Math.sin(2 * Math.PI * 11 * up) * (1 - up / 0.4), amp * 10 * Math.sin(2 * Math.PI * 7 * up + 1) * (1 - up / 0.4)]);
const wrapG = (svg, sh) => (sh[0] || sh[1] ? `<g transform="translate(${sh[0].toFixed(2)} ${sh[1].toFixed(2)})">${svg}</g>` : svg);

// run a draw while collecting the leg log (the girl's pelvis = the sash knot) and still feeding the checks' own log arrays
function withLegs(fn) {
  const prev = globalThis.__LEGLOG, mine = []; globalThis.__LEGLOG = mine;
  const svg = fn(); globalThis.__LEGLOG = prev; if (Array.isArray(prev)) prev.push(...mine);
  return { svg, mine };
}
function withHeads(fn) {
  const prev = globalThis.__HEADLOG, mine = []; globalThis.__HEADLOG = mine;
  const svg = fn(); globalThis.__HEADLOG = prev; if (Array.isArray(prev)) prev.push(...mine);
  return { svg, mine };
}
// DEV: the run clips carry their own body travel inside the pose (pelvis ~2 hh/s from the draw origin), on top of the spec's plan path. The plan path wins
// (head positions of the spec), so the draw origin is shifted back by the pose's own pelvis offset: the pelvis then follows the plan point exactly.
function planX(person, pose, at) {
  const prev = globalThis.__LEGLOG, mine = []; globalThis.__LEGLOG = mine;
  drawStock(person, pose, { ...at, x: 0 }); globalThis.__LEGLOG = prev;
  const e = mine.find((q) => String(q.owner).startsWith(person.owner)); return at.x - (e ? e.pelvis[0] : 0);
}
const exprL = (pose, look) => ({ ...(pose.expr && typeof pose.expr === "object" ? pose.expr : { state: pose.expr ?? "calm" }), look });
const at3 = (cam, px, py, h = 0) => { const q = cam.project(KW.at(px, py, h)); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };

// ---------------------------------------------------------------- yard frame (shots 23, 24): a camera at the house looking out over the yard (+y), the girls run toward it
function yardFrame(t, th, yardOpts, scene, sh = [0, 0]) {
  resetIds(); LK.resetIds(); LK.mood(th);
  const S = KY.yard(null, t, { night: 3, fire: 0, embers: 0.25, beadsU: 1, ...yardOpts });
  return wrapG(S.back + scene(S) + S.mid + S.front + S.light, sh) + LK.grade() + LK.vignette() + LK.grain(23);
}
const CAMY = { C: [0, 250, 120], yaw: 90, pitch: 2 };               // FIX-1 p3b: toward the camera / the house
const FACE = 0, BACKV = 180;                                         // stock yaw: 0 = front to camera, 180 = back to camera (hyena face to camera, FIX-1)
const GJ = 0.4, SNAP = [1.1, 1.9];                                   // S23 jaw 0.4 -> 1 -> 0.4 at 76.2 and 77.0 (u 1.1, 1.9)
const jaw23 = (u) => GJ + (1 - GJ) * Math.max(0, ...SNAP.map((s) => 1 - Math.abs(u - s) / 0.2));

// ---------------------------------------------------------------- shot 23  75.10-77.50: the girls run at the camera, he follows walking backwards, the jaws snapping
const A23 = { k: actor(KISHI), g: actor(GIRL, { dir: 1 }), s: actor(SIS, { dir: 1 }) };
const RUN_STEPS = 12;                                              // DEV: the run clip's out leg is steps x 0.4 s; the girls need the legs for 2.4 s + shot 24
const C23g = A23.g.run(RUN_STEPS), C23s = A23.s.run(RUN_STEPS), C23k = A23.k.stand(2.6);
const depth = (d) => 250 + d;                                      // world y of a point d cm in front of the camera
function s23(t, x) {
  const u = x.u, view = KW.view("Y-RUN", { ...CAMY, F: 1300 }), w = clamp(u / 2.4);
  return yardFrame(t, 1.0, { view }, (S) => {
    const cam = S.cam, ak = at3(cam, 6, depth(lerp(620, 477, w))), ag = at3(cam, lerp(-50, -62, w), depth(lerp(480, 360, w))), as = at3(cam, lerp(62, 85, w), depth(lerp(540, 410, w)));
    const rk = play(u, C23k), rs = play(u, C23s), rg = play(u, C23g);
    x.face(ak.x, ak.y - 5.0 * ak.k, 0.5 * ak.k); x.face(ag.x, ag.y - 5.6 * ag.k, 0.5 * ag.k); x.face(as.x, as.y - 4.2 * as.k, 0.5 * as.k);
    const ps = { ...rs.pose, expr: { ...(typeof rs.pose.expr === "object" ? rs.pose.expr : { state: rs.pose.expr ?? "calm" }), state: "fear" } };
    const pg = { ...rg.pose, wrap: "on", expr: { ...(typeof rg.pose.expr === "object" ? rg.pose.expr : { state: rg.pose.expr ?? "calm" }), state: "fear" } };
    const kd = KC.draw(KISHI, rk.pose, { x: ak.x, y: ak.y, k: ak.k, yaw: BACKV, on: "floor" }, { face: 3, jaw: jaw23(u), part: 1, rim: true, t: u, look: 0.3 * Math.sin(u * 5) });
    const sis = drawStock(SIS, ps, { x: planX(SIS, ps, { x: as.x, y: as.y, k: as.k, yaw: FACE, on: "floor" }), y: as.y, k: as.k, yaw: FACE, on: "floor" });
    const girl = drawStock(GIRL, pg, { x: planX(GIRL, pg, { x: ag.x, y: ag.y, k: ag.k, yaw: FACE, on: "floor" }), y: ag.y, k: ag.k, yaw: FACE, on: "floor" });
    return kd + sis + girl;
  });
}

// ---------------------------------------------------------------- shot 24  77.50-80.26: close; she runs past, the jaws bite at "caught", the cloth hangs from the jaws
const A24 = { k: actor(KISHI), g: actor(GIRL, { dir: 1 }) }, C24k = A24.k.stand(2.9), C24g = A24.g.run(RUN_STEPS);
const KX = 560, KY0 = 1080, KK = 520;                              // Kishi's head at (KX, KY0), head height 520 px (spec: >= 500)
const GX = (u) => lerp(-160, 1300, ease(u / 2.0)), GK = 380;       // she crosses screen left to right
function s24(t, x) {
  const u = x.u, view = KW.view("Y-RUN", { ...CAMY, F: lerp(1300, 1400, u / 2.76) }), tw = x.word("L25", "caught") - x.t0, up = u - tw;
  return yardFrame(t, 0.9, { view }, () => {
    const r = play(u + 2.4, C24g), gy = 1450;
    x.face(GX(u), gy, 0.5 * GK); x.face(KX, KY0, 0.45 * KK);
    const st = { face: 3, jaw: up < 0 ? lerp(0.4, 1, ease(1 - Math.abs(up + 0.25) / 0.25)) : lerp(1, 0.2, ease(up / 0.1)), part: 0.5, rim: true, t: u, look: 0 };
    const hd = withHeads(() => KC.draw(KISHI, play(u, C24k).pose, { x: KX, y: KY0 + 5.8 * KK, k: KK, yaw: BACKV, on: "floor" }, st));
    const hl = hd.mine.find((q) => String(q.owner).startsWith("kishi")) ?? hd.mine[0];
    const hc = hl ? hl.head : [KX, KY0], hh = hl?.headH ?? KK, jawPt = [hc[0], hc[1] + 0.4 * hh];
    const torn = up >= 0;
    const pg = { ...r.pose, wrap: torn ? "torn" : "on", expr: { ...(typeof r.pose.expr === "object" ? r.pose.expr : { state: r.pose.expr ?? "calm" }), state: "fear" } };
    const at = { x: GX(u), y: gy + 5.6 * GK, k: GK, yaw: 90, on: "floor" };
    const gl = withLegs(() => drawStock(GIRL, pg, { ...at, x: planX(GIRL, pg, at) }));
    let wrap = "";
    if (torn) {
      const gp = gl.mine.find((q) => q.owner.startsWith("girl"))?.pelvis ?? [at.x, at.y - 2.05 * at.k];
      wrap = up < 4 * FR ? PR.prop("wrap", gp[0], gp[1], GK / HH, { state: "caught", pin: jawPt, seed: 311 }, t) : PR.prop("wrap", jawPt[0], jawPt[1], KK / HH * 0.55, { state: "caught", hang: true, len: 40, seed: 311 }, t);
    }
    return hd.svg + gl.svg + wrap;
  });
}

// ---------------------------------------------------------------- room frame (shots 25, 26)
const DOORY = 212;
function roomFrame(t, th, ro, people, over, sh = [0, 0]) {
  resetIds(); LK.resetIds(); RM.resetIds(); LK.mood(th);
  const S = RM.room(null, t, { fire: 0.5, crack: 1, slivers: 1, ...ro });
  return wrapG(S.back + (over?.back?.(S) ?? "") + people(S) + S.mid + S.front + S.light, sh) + LK.grade() + LK.vignette() + LK.grain(25);
}
const rp = (cam, px, py, h = 0) => { const q = cam.project([px, py, h]); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
const POS25 = { gran: [58, 180, 90], girl: [-42, 190, 0], sis: [-64, 180, 0] };       // S25: grandma at screen left in profile toward the door, the girls at screen right, facing camera
const POS26 = { gran: [0, 178, 0], girl: [40, 182, 0], sis: [-42, 182, 0] };         // S26: grandma between the girls, all facing camera
const A25 = { g: actor(GIRL, { dir: 1 }), n: actor(GRAN, { dir: 1 }), s: actor(SIS, { dir: 1 }) };
const T_SLAM = 1.6;                                               // local: the reach clip's max hand distance from the shoulder (probe: plateau 1.0-1.6 s, max at 1.6 s)
const C25n = [A25.n.reach(2.6), A25.n.stand(2.0)], C25g = A25.g.stand(2.7), C25s = A25.s.stand(2.7);
const fear = (pose, look = 0) => ({ ...pose, expr: { ...(typeof pose.expr === "object" ? pose.expr : { state: pose.expr ?? "calm" }), state: "fear", look } });

function people3(S, P, rg, rn, rs, x, o = {}) {
  const cam = S.cam, g = rp(cam, P.girl[0], P.girl[1]), n = rp(cam, P.gran[0], P.gran[1]), s = rp(cam, P.sis[0], P.sis[1]);
  x.face(g.x, g.y - 5.5 * g.k, 0.5 * g.k); x.face(n.x, n.y - 5.0 * n.k, 0.5 * n.k); x.face(s.x, s.y - 4.2 * s.k, 0.5 * s.k);
  const dr = (Pp, pose, a, yaw) => drawStock(Pp, pose, { x: a.x, y: a.y, k: a.k, yaw, on: "floor" });
  return dr(GRAN, { ...rn.pose, expr: exprL(rn.pose, o.lookN ?? 0) }, n, o.yawN ?? P.gran[2]) + dr(SIS, fear(rs.pose, o.lookS ?? 0), s, P.sis[2]) + dr(GIRL, fear(rg.pose, o.lookG ?? 0), g, P.girl[2]);
}

// ---------------------------------------------------------------- shot 25  80.26-82.84: grandma slams the bar (from inside, the door and the bar clear)
function s25(t, x) {
  const u = x.u, up = u - T_SLAM, view = KW.view("R-DOOR", { F: u < T_SLAM + 0.4 ? 1000 : lerp(1000, 1060, ease((u - T_SLAM - 0.4) / (2.59 - T_SLAM - 0.4))) });
  const slamU = clamp(up / (4 * FR)), mid = up >= 0 && up < 4 * FR;          // the bar's 4 frame swing: own prop between lean and across
  const bar = up < 0 ? "lean" : "across";
  const people = (S) => people3(S, POS25, play(u, C25g), play(u, ...C25n), play(u, C25s), x, { lookG: 0.5 * seg(u, 0.3, 0.45) * (1 - seg(u, 1.0, 1.1)) });
  const over = { back: (S) => { if (!mid) return ""; const a = S.cam.project([-68, 179, 58]), b = S.cam.project([0, DOORY - 6, 95]), w = ease(slamU);
    return PR.prop("bar", lerp(a.x, b.x, w), lerp(a.y, b.y, w), lerp(a.s, b.s, w), { rot: lerp(78, 0, w) }, t); } };
  return roomFrame(t, 0.9, { view, bar: mid ? false : bar }, people, over, shake(up, 0.5));
}

// ---------------------------------------------------------------- shot 26  82.84-84.84: the calm beat: slow push in, grandma turns to camera between the girls (no caption, no new action)
const A26 = { g: actor(GIRL, { dir: 1 }), n: actor(GRAN, { dir: 1 }), s: actor(SIS, { dir: 1 }) };
const C26 = { g: A26.g.stand(2.4), n: A26.n.stand(2.4), s: A26.s.stand(2.4) };
function s26(t, x) {
  const u = x.u, view = KW.view("R-DOOR", { F: lerp(1000, 1200, ease(u / 2.0)) });
  return roomFrame(t, 0.6, { view, bar: "across" }, (S) => people3(S, POS26, play(u, C26.g), play(u, C26.n), play(u, C26.s), x, { yawN: lerp(90, 0, seg(u, 0.1, 0.8)), lookG: 0.2, lookS: -0.2 }));
}

export const shots = [{ shot: 23, draw: s23 }, { shot: 24, draw: s24 }, { shot: 25, draw: s25 }, { shot: 26, draw: s26 }];

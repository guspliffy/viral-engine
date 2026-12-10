// Kishi slice p3b = shots 23-26 (SHOT-SPEC-P3.md + SPEC-DECISIONS.md, 10 Dec 2026): the jaws take her wrap tail, the girls run in, grandma slams the bar, the calm beat.
// Built from the director's spec only: every view, key, time and size below is typed from SHOT-SPEC-P3.md. Deviations are marked DEV.
//   23 Y-RUN side view, bite at u 1.95 + 4 f punch-in   24 Y-DOOR, the wrap tears at u 0.35, she goes in, door shuts   25 R-DOOR, the bar slam   26 R-DOOR calm beat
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

// ---------------------------------------------------------------- yard frame (shots 23, 24)
function yardFrame(t, th, yardOpts, scene, sh = [0, 0]) {
  resetIds(); LK.resetIds(); LK.mood(th);
  const S = KY.yard(null, t, { night: 3, fire: 0, embers: 0.25, beadsU: 1, ...yardOpts });
  return wrapG(S.back + scene(S) + S.mid + S.front + S.light, sh) + LK.grade() + LK.vignette() + LK.grain(23);
}

// ---------------------------------------------------------------- shot 23  75.10-77.50: the girls run past him, the jaws catch her wrap
const TB = 1.95;                                                   // T_bite, local (77.05 - 75.10)
const A23 = { k: actor(KISHI), g: actor(GIRL, { dir: -1 }), s: actor(SIS, { dir: -1 }) };
// DEV: A.run(steps 2) is a 0.8 s "out" leg and then turns round; the girl needs the legs for 2.25 s here and 1.6 s more in shot 24, so steps 12 (out leg 4.8 s)
const RUN_STEPS = 12;
const C23g = [A23.g.stand(0.15), A23.g.run(RUN_STEPS)], C23s = A23.s.run(RUN_STEPS), C23k = A23.k.stand(2.6);
const Wsis = (u) => [lerp(38, 20, clamp(u / 1.9)), lerp(520, 250, clamp(u / 1.9))];
const Wgirl = (u) => [-25, lerp(520, 300, clamp((u - 0.15) / 2.25))];

function s23(t, x) {
  const u = x.u, F = 1300 + 100 * ease((u - TB) / (4 * FR)), view = KW.view("Y-RUN", { F });
  return yardFrame(t, 1.0, { view }, (S) => {
    const cam = S.cam, ak = at3(cam, 0, 380), ps = Wsis(u), pg = Wgirl(u), as = at3(cam, ps[0], ps[1]), ag = at3(cam, pg[0], pg[1]);
    const rk = play(u, C23k), rs = play(u, C23s), rg = play(u, ...C23g);
    const bitten = u >= TB;
    // caption probes: faces of the three (all y 750-940)
    x.face(ak.x, ak.y - 4.9 * ak.k, 0.5 * ak.k); x.face(ag.x, ag.y - 5.6 * ag.k, 0.5 * ag.k); x.face(as.x, as.y - 4.2 * as.k, 0.5 * as.k);
    const psx = { ...rs.pose, expr: exprL(rs.pose, 0) }, sis = drawStock(SIS, psx, { x: planX(SIS, psx, { x: as.x, y: as.y, k: as.k, yaw: -90, on: "floor" }), y: as.y, k: as.k, yaw: -90, on: "floor" });
    const jaw = u < 1.2 ? 1 : 0;
    const st = { face: 3, laugh: u < 1.2 ? 1 : 0, jaw: u < TB ? 1 : lerp(1, 0.25, clamp((u - TB) / (3 * FR))), part: 1, rim: true, t: u, look: -0.6 * seg(u, 1.2, 1.5) };
    const hd = withHeads(() => KC.draw(KISHI, rk.pose, { x: ak.x, y: ak.y, k: ak.k, yaw: 90, on: "floor" }, st));
    const hl = hd.mine.find((q) => String(q.owner).startsWith("kishi")) ?? hd.mine[0];
    const pgx = { ...rg.pose, wrap: bitten ? "gone" : "on", expr: exprL(rg.pose, 0) }, gx = planX(GIRL, pgx, { x: ag.x, y: ag.y, k: ag.k, yaw: -90, on: "floor" });
    const gl = withLegs(() => drawStock(GIRL, pgx, { x: gx, y: ag.y, k: ag.k, yaw: -90, on: "floor" }));
    const gp = gl.mine.find((q) => q.owner.startsWith("girl"))?.pelvis ?? [ag.x, ag.y - 2.05 * ag.k];
    let wrap = "";
    if (bitten) {   // pin = his jaw point = head centre + (-0.45 hh, +0.35 hh) at yaw +90
      const hc = hl ? hl.head : [ak.x, ak.y - 4.9 * ak.k], hh = hl?.headH ?? ak.k;
      wrap = PR.prop("wrap", gp[0], gp[1], ag.k / HH, { state: "caught", pin: [hc[0] - 0.45 * hh, hc[1] + 0.35 * hh], seed: 311 }, t);
    }
    return sis + hd.svg + gl.svg + wrap;
  });
}

// ---------------------------------------------------------------- shot 24  77.50-80.26: it tears; she runs through the open door; the door shuts
const TR = 0.35, RIP = 0.4;                                        // rip key u, rip length
const C24g = [A23.g.stand(0.15), A23.g.run(RUN_STEPS)];
const A24 = { k: actor(KISHI), g: actor(GIRL, { dir: -1 }) }, C24k = A24.k.stand(2.9), C24stand = A24.g.stand(2.0);
const view24 = (u) => KW.view("Y-DOOR", { cy: 1110, F: lerp(2300, 2500, ease(u / 2.76)) });
const Wgirl24 = (u) => (u < 1.6 ? [lerp(-25, 0, u / 1.6), lerp(330, 232, u / 1.6)] : [0, lerp(232, 200, clamp((u - 1.6) / 0.4))]);
const yaw24 = (u) => lerp(-90, -180, ease(u / 1.2));
const PIN24 = [0, 700];

// the girl at shot-24 time u: pose, screen foot + k, pelvis (the knot); camera from the view of that u
function girl24(u, cam, expr = true) {
  const w = Wgirl24(u), a = at3(cam, w[0], w[1]), r = u < 1.6 ? play(u + 2.25, ...C24g) : play(u - 1.6, C24stand);
  return { w, a, r };
}
function s24(t, x) {
  const u = x.u, view = view24(u), door = u < 2.1 ? 1 : 1 - ease((u - 2.1) / 0.5);
  return yardFrame(t, 0.9, { view, door }, (S) => {
    const cam = S.cam, ak = at3(cam, 0, 380), { w, a, r } = girl24(u, cam), ripped = u >= TR;
    // Kishi: off frame left, yaw 0, the bite jaw 0.25, hair parted
    const kd = KC.draw(KISHI, play(u, C24k).pose, { x: ak.x, y: ak.y, k: ak.k, yaw: 0, on: "floor" }, { face: 3, jaw: 0.25, part: 1, rim: true, t: u });
    x.face(a.x, a.y - 5.6 * a.k, 0.5 * a.k);
    const pgx = { ...r.pose, wrap: ripped ? "torn" : "gone", expr: exprL(r.pose, 0) }, gx = planX(GIRL, pgx, { x: a.x, y: a.y, k: a.k, yaw: yaw24(u), on: "floor" });
    const gl = withLegs(() => drawStock(GIRL, pgx, { x: gx, y: a.y, k: a.k, yaw: yaw24(u), on: "floor" }));
    let girl = gl.svg;
    if (w[1] < 235) {   // inside the doorway: clip to the projected door opening (x +-36, h 0-165 at y 230)
      const q = [[-36, 0], [36, 0], [36, 165], [-36, 165]].map(([dx, h]) => cam.project(KW.at(dx, 230, h))), id = "kz24gd";
      girl = `<clipPath id="${id}"><path d="M${q.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${girl}</g>`;
    }
    const pelvisNow = gl.mine.find((q) => q.owner.startsWith("girl"))?.pelvis ?? [a.x, a.y - 2.05 * a.k];
    let wrap = "";
    if (!ripped) wrap = PR.prop("wrap", pelvisNow[0], pelvisNow[1], a.k / HH, { state: "caught", pin: PIN24, seed: 311 }, t);
    else {
      // the rip frame: where she was at u = TR (knot, foot); the girl's part is world-locked (scaled with F about the view centre), the pinned part hangs from the screen pin
      const vR = view24(TR), camR = KW.camera(vR), g0 = girl24(TR, camR);
      const p0 = { ...g0.r.pose, wrap: "torn" }, x0 = planX(GIRL, p0, { x: g0.a.x, y: g0.a.y, k: g0.a.k, yaw: yaw24(TR), on: "floor" });
      const kn = withLegs(() => drawStock(GIRL, p0, { x: x0, y: g0.a.y, k: g0.a.k, yaw: yaw24(TR), on: "floor" })).mine.find((q) => q.owner.startsWith("girl"));
      const knot = kn?.pelvis ?? [g0.a.x, g0.a.y - 2.05 * g0.a.k], e = clamp((u - TR) / RIP), kk = g0.a.k / HH;
      const lock = view.F / vR.F, cx = 540, cy = 1110;
      wrap = `<g transform="translate(${cx} ${cy}) scale(${lock.toFixed(4)}) translate(${-cx} ${-cy})">` + PR.prop("wrap", knot[0], knot[1], kk, { state: "torn", u: e, pin: PIN24, only: "girl", floor: g0.a.y - 4 * kk, seed: 311 }, t) + "</g>"
        + PR.prop("wrap", knot[0], knot[1], kk, { state: "torn", u: e, pin: PIN24, only: "pin", seed: 311 }, t);
    }
    return kd + girl + wrap;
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
const POS = { girl: [25, 174, 20], gran: [0, 176, 0], sis: [-25, 172, -20] };
const A25 = { g: actor(GIRL, { dir: 1 }), n: actor(GRAN, { dir: 1 }), s: actor(SIS, { dir: 1 }) };
const T_SLAM = 1.6;                                               // local: the reach clip's max hand distance from the shoulder (probe: plateau 1.0-1.6 s, max at 1.6 s)
const C25n = [A25.n.reach(2.6), A25.n.stand(2.0)], C25g = A25.g.stand(2.7), C25s = A25.s.stand(2.7);

function threeBacks(S, rg, rn, rs, lookG, x, lookN = 0, lookS = 0) {
  const cam = S.cam, g = rp(cam, POS.girl[0], POS.girl[1]), n = rp(cam, POS.gran[0], POS.gran[1]), s = rp(cam, POS.sis[0], POS.sis[1]);
  x.face(g.x, g.y - 5.5 * g.k, 0.5 * g.k); x.face(n.x, n.y - 5.0 * n.k, 0.5 * n.k); x.face(s.x, s.y - 4.2 * s.k, 0.5 * s.k);
  const dr = (P, pose, a, yaw, look) => drawStock(P, { ...pose, expr: exprL(pose, look) }, { x: a.x, y: a.y, k: a.k, yaw, on: "floor" });
  return dr(GIRL, rg.pose, g, POS.girl[2], lookG) + dr(SIS, rs.pose, s, POS.sis[2], lookS) + dr(GRAN, rn.pose, n, POS.gran[2], lookN);
}

// ---------------------------------------------------------------- shot 25  80.26-82.84: grandma slams the bar
function s25(t, x) {
  const u = x.u, up = u - T_SLAM, view = KW.view("R-DOOR", { F: u < T_SLAM + 0.4 ? 1300 : lerp(1300, 1450, ease((u - T_SLAM - 0.4) / (2.59 - T_SLAM - 0.4))) });
  const lookG = 0.6 * seg(u, 0.3, 0.45) * (1 - seg(u, 1.0, 1.1));
  const slamU = clamp(up / (4 * FR)), mid = up >= 0 && up < 4 * FR;          // the bar's 4 frame swing: own prop between lean and across
  const bar = up < 0 ? "lean" : "across";
  const people = (S) => threeBacks(S, play(u, C25g), play(u, ...C25n), play(u, C25s), lookG, x);
  const over = { back: (S) => { if (!mid) return ""; const a = S.cam.project([-68, 179, 58]), b = S.cam.project([0, DOORY - 6, 95]), w = ease(slamU);
    return PR.prop("bar", lerp(a.x, b.x, w), lerp(a.y, b.y, w), lerp(a.s, b.s, w), { rot: lerp(78, 0, w) }, t); } };
  return roomFrame(t, 0.9, { view, bar: mid ? false : bar }, people, over, shake(up, 0.5));
}

// ---------------------------------------------------------------- shot 26  82.84-84.84: the calm beat (no shake, no new action)
const A26 = { g: actor(GIRL, { dir: 1 }), n: actor(GRAN, { dir: 1 }), s: actor(SIS, { dir: 1 }) };
const C26 = { g: A26.g.stand(2.4), n: A26.n.stand(2.4), s: A26.s.stand(2.4) };
function s26(t, x) {
  const u = x.u, view = KW.view("R-DOOR", { F: lerp(1600, 1700, ease(u / 2.0)) });
  return roomFrame(t, 0.6, { view, bar: "across" }, (S) => threeBacks(S, play(u, C26.g), play(u, C26.n), play(u, C26.s), 0.6, x));
}

export const shots = [{ shot: 23, draw: s23 }, { shot: 24, draw: s24 }, { shot: 25, draw: s25 }, { shot: 26, draw: s26 }];

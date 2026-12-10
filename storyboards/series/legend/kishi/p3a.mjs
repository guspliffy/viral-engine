// Kishi slice p3a = shots 19-22 (SHOT-SPEC-P3.md + SPEC-DECISIONS.md, 10 Dec 2026): beads roll, "turn around", the hyena face, the throw.
// Built from the director's spec only: every view, key, time and size below is typed from SHOT-SPEC-P3.md.
import * as LK from "../../../../tools/svg2d/lib/legend-kishi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kishi-world.mjs";
import * as KY from "../../../../tools/svg2d/lib/legend-kishi-yard.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kishi-people.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kishi-creature.mjs";
import { drawStock, resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const seg = (u, a, b) => ease((u - a) / (b - a));            // eased 0..1 between two local times
const mixn = (a, b, w) => a + (b - a) * w;
const FPS = 30, HEAD = { him: 161.5, girl: 150, sis: 107 };   // head heights (cm) used for the caption-face probes

const KISHI = KC.kishi(), GIRL = KP.girl(), SIS = KP.sister();

// the caption-safe shake (common rule): dx = 14 sin(2 pi 11 u'), dy = 10 sin(2 pi 7 u' + 1), linear decay over 0.4 s
const shake = (up) => (up < 0 || up >= 0.4 ? [0, 0] : [14 * Math.sin(2 * Math.PI * 11 * up) * (1 - up / 0.4), 10 * Math.sin(2 * Math.PI * 7 * up + 1) * (1 - up / 0.4)]);

// the yard frame: mood first, set back, people (the callback), front, light, grade, vignette, grain
const RLIGHT = {};                                              // KW.light per board T (cached), the yard fire / ember levels over time
function frame(t, th, yardOpts, people, sh = [0, 0], T = null) {
  resetIds(); LK.resetIds(); LK.mood(th);
  const L = T ? (RLIGHT.L ??= KW.light(T)) : null;
  const S = KY.yard(null, t, { night: 3, fire: L ? L.level("yardFire", t) : 0, embers: L ? L.level("embers", t) : 0.25, ...yardOpts });
  const scene = S.back + people(S) + S.mid + S.front + S.light;
  const g = sh[0] || sh[1] ? `<g transform="translate(${sh[0].toFixed(2)} ${sh[1].toFixed(2)})">${scene}</g>` : scene;
  return g + LK.grade() + LK.vignette() + LK.grain(7);
}
// a person at a ground anchor of the yard call, clip pose from `play`, yaw from the spec (replaces the clip yaw)
const place = (S, name, kscale = 1) => { const a = S.at[name]; return { x: a.x, y: a.y, k: a.khh * kscale }; };
const headXY = (S, p, h) => { const q = S.cam.project(KW.at(p[0], p[1], h)); return [q.x, q.y]; };

// ---------------------------------------------------------------- shot 19
const A19 = actor(KISHI);
function shot19(t, x) {
  // FIX-1 F3: nearer + lower camera (y 440, was 480): the beads stay >= 24 px (s >= 13.3), his shins and feet fill the lower frame
  const u = x.u, view = KW.view("Y-BEADS", { C: [0, 440, 24], F: 1650 + 200 * seg(u, 1.6, 3.57) });
  const beadsU = ease((u - 0.25) / 2.3);
  return frame(t, 0.5, { view, beadsU }, (S) => {
    const r = play(u, A19.stand(3.6)), a = place(S, "him3");
    return KC.draw(KISHI, r.pose, { x: a.x + r.x * a.k, y: a.y, k: a.k, yaw: 0, on: "floor" }, { face: 0 });
  }, [0, 0], x.T);
}

// ---------------------------------------------------------------- shot 20
const A20k = actor(KISHI), A20g = actor(GIRL);
function shot20(t, x) {
  const u = x.u, view = KW.view("Y-BETWEEN", { C: [10, 640, 160], yaw: -97, cy: 840, F: mixn(1700, 2200, seg(u, 0.4, 4.12)) });   // FIX-1 F1: over her LEFT shoulder: her head lower-left (x 263 -> 181), his face right of it (x 683 -> 725, y ~770)
  return frame(t, 0.8, { view, beadsU: 1 }, (S) => {
    const rk = play(u, A20k.stand(4.2)), rg = play(u, A20g.stand(4.2)), ak = place(S, "him3"), ag = place(S, "girl3");
    const [hx, hy] = headXY(S, [0, 380], HEAD.him); x.face(hx, hy, 0.5 * ak.k);
    const st = { face: 0, front: "sweet", part: 0.2 * seg(u, 2.4, 3.4), sway: 1.2 * u, swayAmp: 0.6, t: u };
    // the girl is nearer the camera (OTS): him first, then her
    return KC.draw(KISHI, rk.pose, { x: ak.x + rk.x * ak.k, y: ak.y, k: ak.k, yaw: 0, on: "floor" }, st)
      + drawStock(GIRL, { ...rg.pose, expr: { state: "calm", look: 0 } }, { x: ag.x + rg.x * ag.k, y: ag.y, k: ag.k, yaw: 180, on: "floor" });
  }, [0, 0], x.T);
}

// ---------------------------------------------------------------- shots 21 + 22 (same set, behind him)
const A21 = { k: actor(KISHI), g: actor(GIRL), s: actor(SIS) };
const A22 = { k: actor(KISHI), g: actor(GIRL, { dir: -1 }), s: actor(SIS, { dir: 1 }) };
// both girls look at him: the girl (screen right of him) looks left, the sister (screen left) looks right
const LOOK = { g: -0.6, s: 0.6 };
function behind(t, x, view, th, rk, rg, rs, st, sh) {
  return frame(t, th, { view, beadsU: 1 }, (S) => {
    const ak = place(S, "him3"), ag = place(S, "girl3"), as = place(S, "sis3");
    const pg = headXY(S, [-25, 520], HEAD.girl), ps = headXY(S, [38, 520], HEAD.sis), pk = headXY(S, [0, 380], HEAD.him);
    x.face(pg[0], pg[1], 0.5 * ag.k); x.face(ps[0], ps[1], 0.5 * as.k); x.face(pk[0], pk[1], 0.5 * ak.k);
    const ex = (r, who) => ({ ...r.pose.expr && typeof r.pose.expr === "object" ? r.pose.expr : { state: r.pose.expr ?? "calm" }, look: LOOK[who] });
    // he is the near figure (camera behind him): the girls first, him last
    return drawStock(SIS, { ...rs.pose, expr: ex(rs, "s") }, { x: as.x + rs.x * as.k, y: as.y, k: as.k, yaw: 0, on: "floor" })
      + drawStock(GIRL, { ...rg.pose, expr: ex(rg, "g") }, { x: ag.x + rg.x * ag.k, y: ag.y, k: ag.k, yaw: 0, on: "floor" })
      + KC.draw(KISHI, rk.pose, { x: ak.x + rk.x * ak.k, y: ak.y, k: ak.k, yaw: 180, on: "floor" }, st);
  }, sh, x.T);
}
const slide = (u) => 0.45 * seg(u, 1.2, 1.8);     // back-face gaze: 0 until u 1.2, +0.45 by 1.8

function shot21(t, x) {
  const u = x.u, view = KW.view("Y-BEHIND3", { cy: 1240, F: mixn(1250, 1600, seg(u, 0, 3.53)) });
  const st = { face: 1, part: 0.35, sway: 1.6 * u, swayAmp: 1, rim: true, front: "sweet", look: slide(u), t: u };
  return behind(t, x, view, 0.9, play(u, A21.k.stand(3.6)), play(u, A21.g.stand(3.6)), play(u, A21.s.stand(3.6)), st);
}

// face ramp of shot 22: the spec cues, with the state-1 cue moved one second before the cut so the ramp starts AT face 1 (shot 21 ends open at 1)
const faceOf = (x, t) => KC.faceAt(t, [[x.t0 - 1, 1], [x.t0 + 0.18, 3]]);
function tPeak(x) { for (let i = 0; i < 400; i++) { const tt = x.t0 + i / FPS; if (faceOf(x, tt) >= 2.9) return tt; } return x.t0 + 1.1; }

function shot22(t, x) {
  const u = x.u, tp = tPeak(x), up = u - (tp - x.t0);
  // FIX-1 F2: push in from S21's end view (C 240, F 1600) to the peak view over 1.3 s: camera nearer + lower so his head and the thrown hair
  // (~37 cm span at s 22) fill the frame width (>= 800 px), head centre y ~830, the girl small beyond him (head y ~690, out of the caption band)
  const w = seg(u, 0, 1.3), L = (a, b) => mixn(a, b, w);
  const view = KW.view("Y-BEHIND3", { C: [L(-8, 4), L(240, 320), L(215, 178)], yaw: L(91, 90), pitch: L(26, 12), F: L(1600, 1420) * (1 + 0.04 * seg(u, 2.5, 4.48)), cy: L(1240, 811) });
  const st = { face: faceOf(x, t), laugh: clamp((t - (tp + 0.10)) / (6 / FPS)), sway: 1.6 * u, swayAmp: 1, rim: true, front: "sweet", look: 0.45, t: u };
  const sc = tp + 0.15 - x.t0, rk = play(u, A22.k.stand(4.6));
  const rg = play(u, A22.g.stand(sc), A22.g.scream(2.6)), rs = play(u, A22.s.stand(sc), A22.s.scream(2.6));
  return behind(t, x, view, 1.0, rk, rg, rs, st, shake(up));
}

export const shots = [{ shot: 19, draw: shot19 }, { shot: 20, draw: shot20 }, { shot: 21, draw: shot21 }, { shot: 22, draw: shot22 }];

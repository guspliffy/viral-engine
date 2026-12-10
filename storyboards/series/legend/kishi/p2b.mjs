// Kishi part 2, slice b: shots 14-18 (S1 yard, night 3) per SHOT-SPEC-P2.md + SPEC-DECISIONS.md (10 Dec 2026). Numbers are the director's.
//   exports shots = [{ shot, draw: (t, x) => svg }] (board.mjs kit x). People at fixed plan points on night 3: Kishi (0,380) = at.him3,
//   girl (-25,520) = at.girl3, sister (15,520). Shot 14 girls: A.turn() frozen at its held back stage (yaw 180). Shot 16: the sister's reach frozen at the catch.
import * as LK from "../../../../tools/svg2d/lib/legend-kishi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kishi-world.mjs";
import * as KY from "../../../../tools/svg2d/lib/legend-kishi-yard.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kishi-creature.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kishi-people.mjs";
import { drawStock, resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";

const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
const GIRL_P = [-25, 520], SIS_P = [15, 520];
// held back stage of A.turn() (clip seconds, measured on 10 Dec: girl yaw 180 holds 5.2-5.8, sister 4.9-5.6; dir -1 gives -180 = the same back)
const BACK_T = { girl: 5.5, sister: 5.3 };
// shot 16 (solved 10 Dec with the hand log, grip points): the sister's reach hand y = the girl's hand y at clip t 0.61 (catch local 0.81 <= 1.0);
// the grips meet (gap < 1 px, also at the push end) at plan x 48.27. OPEN: the spec range is 5..25 (there the hand is 360-550 px short of her fingers): director to confirm.
// shot 14 (FIX-1 F4): Kishi stands clear to the right of the girls (plan x 55 instead of 0) so his face is not behind their heads
const KISHI14 = [55, 380];
const SIS16 = { x: 48.27, tc: 0.61 };

const people = { K: KC.kishi(), g: KP.girl(), s: KP.sister() };
const A = {
  K1: actor(people.K, { dir: -1 }),
  g: actor(people.g, { dir: -1 }), s: actor(people.s, { dir: -1 }),
  g1: actor(people.g, { dir: 1 }), s1: actor(people.s, { dir: 1 }),
};
const CLIP = {
  reach: A.K1.reach(2.6), stand26: A.K1.stand(2.6), stand44: A.K1.stand(4.4),
  gTurn: A.g.turn(), sTurn: A.s.turn(),
  gStand: A.g.stand(2.6), gLook: A.g1.lookUp(2.4), sReach: A.s1.reach(2.6),
};

const headOf = (p, at) => ({ x: at.x, y: at.y - p.def.prop.head * at.k, r: 0.5 * at.k });
const withTalk = (pose, v) => { pose.expr = { state: "talk", talk: v }; return pose; };
const withTalkKeep = (pose, v) => { pose.expr = { ...(typeof pose.expr === "object" ? pose.expr : { state: pose.expr ?? "calm" }), talk: v }; return pose; };
const kishiSt = (t, amp, extra = {}) => ({ face: 0, front: "sweet", sway: t * 1.1, swayAmp: amp, t, ...extra });

// one shot's camera: a view (name + override) pushing to `to` over the full shot (smoothstep, KW.viewAt)
const camAt = (x, t, name, over, to) => KW.viewAt(t, [{ t0: x.t0, t1: x.t1, view: KW.view(name, over), to, shot: x.shot }]);
const frame = (x, t, th, view, body, seed) => {
  LK.resetIds(); LK.mood(th); resetIds();
  const S = KY.yard({}, t, { view, night: 3, fire: 0, embers: 0.25, door: 1 });
  const people_ = body(S);
  return S.back + people_ + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed);
};
const at = (S, nm) => { const a = S.at[nm]; return { x: a.x, y: a.y, k: a.khh }; };
const atPlan = (S, [px, py]) => { const q = S.cam.project(KW.at(px, py, 0)); return { x: q.x, y: q.y, k: 25.5 * q.s }; };
const body = (p, pose, yaw, a) => drawStock(p, pose, { x: a.x, y: a.y, k: a.k, yaw, on: "floor" });

export const shots = [
  { shot: 14, draw: (t, x) => frame(x, t, 0.4, camAt(x, t, "Y-BETWEEN", { C: [0, 700, 150], yaw: -90, F: 1700 }, { F: 2000 }), (S) => {
    const u = t - x.t0, hk = atPlan(S, KISHI14), hg = atPlan(S, GIRL_P), hs = atPlan(S, SIS_P);
    const rk = play(u - 1.0, CLIP.reach), rg = play(BACK_T.girl, CLIP.gTurn), rs = play(BACK_T.sister, CLIP.sTurn);
    const hd = [headOf(people.K, hk), headOf(people.g, hg), headOf(people.s, hs)]; hd.forEach((h) => x.face(h.x, h.y, h.r));
    return KC.draw(people.K, rk.pose, { x: hk.x, y: hk.y, k: hk.k, yaw: rk.yaw, on: "floor" }, kishiSt(t, 1.0))
      + body(people.g, rg.pose, rg.yaw, hg) + body(people.s, rs.pose, rs.yaw, hs);
  }, 14) },
  { shot: 15, draw: (t, x) => frame(x, t, 0.45, camAt(x, t, "Y-FACE3", {}, { F: 2400 }), (S) => {
    const u = t - x.t0, hk = at(S, "him3"), r = play(u, CLIP.stand26), h = headOf(people.K, hk); x.face(h.x, h.y, h.r);
    withTalk(r.pose, x.talk("L17", t));
    return KC.draw(people.K, r.pose, { x: hk.x, y: hk.y, k: hk.k, yaw: r.yaw, on: "floor" }, kishiSt(t, 1.2));
  }, 15) },
  { shot: 16, draw: (t, x) => frame(x, t, 0.4, camAt(x, t, "Y-HANDS", { C: [-5, 440, 75], yaw: 90, pitch: 0, F: 1800, cy: 1140 }, { F: 2100 }), (S) => {
    const hg = atPlan(S, GIRL_P), hs = atPlan(S, [SIS16.x, SIS_P[1]]);
    const rg = play(0, CLIP.gStand), rs = play(clampN(x.u - 0.2, 0, SIS16.tc), CLIP.sReach);
    return body(people.g, rg.pose, rg.yaw, hg) + body(people.s, rs.pose, rs.yaw, hs);
  }, 16) },
  { shot: 17, draw: (t, x) => frame(x, t, 0.4, camAt(x, t, "Y-GIRL3", { yaw: 101.8, F: 2200, cy: 1040 }, { F: 2400, cy: 1060 }), (S) => {
    const u = t - x.t0, hg = at(S, "girl3"), r = play(u - 0.25, CLIP.gLook), h = headOf(people.g, hg); x.face(h.x, h.y, h.r);
    withTalkKeep(r.pose, x.talk("L19", t));
    return body(people.g, r.pose, r.yaw, hg);
  }, 17) },
  { shot: 18, draw: (t, x) => frame(x, t, 0.7, camAt(x, t, "Y-FACE3", {}, { F: 2700, cy: 960 }), (S) => {
    const u = t - x.t0, hk = at(S, "him3"), r = play(u, CLIP.stand44), h = headOf(people.K, hk); x.face(h.x, h.y, h.r);
    return KC.draw(people.K, r.pose, { x: hk.x, y: hk.y, k: hk.k, yaw: r.yaw, on: "floor" }, kishiSt(t, 1.4));
  }, 18) },
];

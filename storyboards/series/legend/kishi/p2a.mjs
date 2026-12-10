// Kishi slice p2a = shots 10-13 (S2 room, second night + grandma's warning). Spec: SHOT-SPEC-P2.md + SPEC-DECISIONS.md (10 Dec 2026).
// Interface: export const shots = [{ shot, draw: (t, x) => svg }] (board.mjs header). Every number below is from the spec; computed bits are marked SOLVED.
// Deterministic: no random, no clock; module-level solves (shot 11 reach, stool fit) run once at import.
import * as LK from "../../../../tools/svg2d/lib/legend-kishi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kishi-world.mjs";
import * as RM from "../../../../tools/svg2d/lib/legend-kishi-room.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kishi-people.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kishi-creature.mjs";
import * as KPR from "../../../../tools/svg2d/lib/legend-kishi-props.mjs";
import { drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { headFrame, P2 } from "../../../../tools/svg2d/lib/folklore/stock/draw.mjs";

const sm = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const lin = (u) => Math.min(1, Math.max(0, u));
const lerp = (a, b, u) => a + (b - a) * u;

// ---------------------------------------------------------------- the cast (one clip per person; the hold is long so it lasts the whole shot)
const kishi = KC.kishi(), girl = KP.girl(), sister = KP.sister(), granny = KP.grandma();
const AK = actor(kishi, { dir: -1 }), AGk = actor(girl, { dir: 1 }), AGs = actor(girl, { dir: 1 }), ASd = actor(sister, { dir: 1 }), ASm = actor(sister, { dir: -1 }), AN = actor(granny, { dir: 1 });
// A.sit(8) / A.kneel() hold ends inside the shots (sit 3.85 s after its start, kneel 1.15 s): the same clips with a longer dur (the hold is what grows).
const SIT = 14, KNEEL = 16, STAND = 30;
const CLIP = { kSit: AK.sit(SIT), gKneel: AGk.kneel(KNEEL), nSit: AN.sit(SIT), sStandR: ASd.stand(STAND), sStandL: ASm.stand(STAND), gStand: AGs.stand(STAND), gReach: AGs.reach(2.6), sReach: ASd.reach(3.4) };

// ---------------------------------------------------------------- helpers
// joints of a figure as drawStock would solve it: head frame + wrist / elbow screen points
function jnt(person, pose, at) {
  const pose2 = person.def.pose ? person.def.pose(pose, at) : pose, R = person.fig.solve(pose2, at);
  return { R, F: headFrame(R, at.k, person.def.heads[person.id.head]), wr: (S) => P2(R.P["wrist" + S]), el: (S) => P2(R.P["elbow" + S]) };
}
// centre of the open hand (mitten grip ~ 0.44 x 0.88 hand along the forearm from the wrist)
function handC(person, J, S, k) { const w = J.wr(S), e = J.el(S), d = [w[0] - e[0], w[1] - e[1]], l = Math.hypot(d[0], d[1]) || 1, h = 0.44 * 0.88 * person.fig.P.hand * k; return [w[0] + d[0] / l * h, w[1] + d[1] / l * h]; }
const plan = (cam, x, y, h = 0) => { const q = cam.project(KW.at(x, y, h)); return { x: q.x, y: q.y, s: q.s, z: cam.depth(KW.at(x, y, 0)) }; };

// ---------------------------------------------------------------- shot 11 reach solve (SOLVED once, R-WALL-out view; screen points as the spec)
const DIR = [0.766, 0.643], VOUT = KW.view("R-WALL", { F: 1200, yaw: -58, cy: 900 }), CAMO = KW.camera(VOUT);
const GP0 = [84, -161], SP0 = [78, -95], TARGET = [471, 1135];
const atAt = (pt, p) => ({ x: pt.x, y: pt.y, k: 25.5 * pt.s, yaw: p.yaw, on: "floor" });
const poseOf = (clip, tc) => play(tc, clip);
function reachAt(person, clip, tc, planPt, d) { const pt = plan(CAMO, planPt[0] + DIR[0] * d, planPt[1] + DIR[1] * d), pl = poseOf(clip, tc), at = atAt(pt, pl), J = jnt(person, pl.pose, at); return { pt, at, J, hand: handC(person, J, "L", at.k), wr: J.wr("L") }; }
// girl: slide along DIR so the FULL-reach hand (clip time 1.5) lands nearest TARGET
let gd = 0, gErr = 1e9;
for (let d = -15; d <= 15.001; d += 0.05) { const r = reachAt(girl, CLIP.gReach, 1.5, GP0, d), e = Math.hypot(r.hand[0] - TARGET[0], r.hand[1] - TARGET[1]); if (e < gErr) { gErr = e; gd = d; } }
// sister: fixed plan point; the girl's clip time tc on the rise (0.25..1.0) where the girl's wrist is nearest the sister's full-reach hand; slide the sister if the gap > 6 px
function catchAt(sd) { const s = reachAt(sister, CLIP.sReach, 1.5, SP0, sd); let best = { gap: 1e9, tc: 0.7 }; for (let tc = 0.25; tc <= 1.0001; tc += 0.005) { const g = reachAt(girl, CLIP.gReach, tc, GP0, gd).wr, gap = Math.hypot(g[0] - s.hand[0], g[1] - s.hand[1]); if (gap < best.gap) best = { gap, tc }; } return best; }
let sd = 0, cb = catchAt(0);
if (cb.gap > 6) { let bb = null; for (let d = -15; d <= 15.001; d += 0.25) { const c = catchAt(d); if (!bb || c.gap < bb.c.gap - 1e-9 || (Math.abs(c.gap - bb.c.gap) < 1e-9 && Math.abs(d) < Math.abs(bb.d))) bb = { d, c }; } sd = bb.d; cb = bb.c; }
export const SOLVE11 = { ok: gErr <= 12 && cb.gap <= 6 && Math.abs(gd) < 14.9 && Math.abs(sd) < 14.9, girlSlide: +gd.toFixed(2), girlHandErr: +gErr.toFixed(1), sisterSlide: +sd.toFixed(2), tc: +cb.tc.toFixed(3), gap: +cb.gap.toFixed(1) };
let girlStart = 1.0, tcL = girlStart + 2 * cb.tc;
if (tcL < 2.4) { girlStart += 2.4 - tcL; tcL = 2.4; }
const sisStart = tcL - 1.0;
const GP = [GP0[0] + DIR[0] * gd, GP0[1] + DIR[1] * gd], SP = [SP0[0] + DIR[0] * sd, SP0[1] + DIR[1] * sd];

// ---------------------------------------------------------------- drawing a figure at a screen point
// fig: { p person, clip(s), tl clip time, pt {x, y, s} (ground point, px/cm), xoff px, st (creature state), talk 0..1 } -> { svg, F }
function fig(f, x) {
  const k = 25.5 * f.pt.s, pl = play(f.tl, ...f.clips), pose = { ...pl.pose };
  if (f.talk > 0.03) pose.expr = { state: "talk", talk: f.talk };
  const at = { x: f.pt.x + (f.xoff ?? 0) + pl.x * k, y: f.pt.y, k, yaw: pl.yaw, on: "floor" };
  const svg = f.st ? KC.draw(f.p, pose, at, f.st) : drawStock(f.p, pose, at);
  const J = jnt(f.p, pose, at);
  if (f.face !== false) x.face(J.F.x, J.F.y, 0.5 * k);
  return { svg, J, at, k, pose };
}
// seat fit (SPEC-DECISIONS 8): the stool is drawn at the sit pose's seat height (uniform height scale, seat width squeezed), the body is shifted so its seat point sits over the stool; never lifted
function seatFit(A, pt, stoolSt = {}) {
  const sw = A.seatW(), kk = 25.5 * pt.s, seatCm = sw[1] * 25.5, sc = seatCm / 24, sq = 1.2 / sc;
  const stool = `<g transform="translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) scale(${sq.toFixed(3)} 1) translate(${(-pt.x).toFixed(1)} ${(-pt.y).toFixed(1)})">${KPR.prop("stool", pt.x, pt.y, pt.s * sc, stoolSt, 0)}</g>`;
  return { xoff: -sw[0] * kk, stool, seatCm };
}
const ap = (a) => ({ x: a.x, y: a.y, s: a.k });   // room at.<name> {x, y, k px/cm} -> the ground point shape the helpers take
const near = (items) => items.sort((a, b) => b.z - a.z).map((i) => i.svg).join("");

// ---------------------------------------------------------------- the frame
const GRAIN = (shot, t) => LK.grain(shot * 1000 + Math.round(t * 30));
function frame(x, t, o) {
  LK.resetIds(); RM.resetIds(); stockReset(); LK.mood(o.threat);
  const Lt = KW.light(x.T), S = RM.room({}, t, { view: o.view, fire: Lt.level("hearth", t), slivers: Lt.level("crack", t), ...(o.still ? { still: true } : {}) });
  const items = o.people(S, t);
  return S.back + (Array.isArray(items) ? near(items) : items) + S.mid + S.front + S.light + LK.grade() + LK.vignette() + GRAIN(x.shot, t);
}
const beatsOf = (list) => list.map(([t0, t1, view, to, extra]) => ({ t0, t1, view, ...(to ? { to } : {}), ...(extra ?? {}) }));

// the people of the room (shots 10, 13c): Kishi on his stool, girl kneeling, grandma seated with the spindle, sister standing
const KST = (t, swayAmp, part = 0) => ({ face: 0, front: "sweet", sway: t * 1.1, swayAmp, ...(part ? { part } : {}) });
function kishiSeated(S, t, t0, st) {
  const pt = ap(S.at.kStool), fit = seatFit(AK, pt), f = fig({ p: kishi, clips: [CLIP.kSit], tl: t - (t0 - 2.5), pt, xoff: fit.xoff, st, face: false }, { face() {} });
  return { svg: fit.stool + f.svg, J: f.J, k: f.k, at: f.at, z: S.cam.depth(KW.at(138, -116, 0)) };
}
function grannySeat(S, t, t0, o = {}) {
  const pt = ap(S.at.granny), fit = seatFit(AN, pt, { granny: true }), f = fig({ p: granny, clips: [CLIP.nSit], tl: t - (t0 - 2.5), pt, xoff: fit.xoff, talk: o.talk ?? 0, face: false }, { face() {} });
  return { f, stool: fit.stool };
}
// the spindle: its hold point (0,-22) on grandma's screen-right wrist
function spindle(S, g, t, spin, rot) {
  const J = g.f.J, wr = [J.wr("L"), J.wr("R")].sort((a, b) => b[0] - a[0])[0], s = S.at.granny.k;
  return KPR.prop("spindle", wr[0], wr[1] + 22 * s, s, { spin, rot, thread: [10, -26] }, t);
}
const gourd = (S, t) => { const q = plan(S.cam, 112, -96); return { z: q.z, svg: KPR.prop("honeyGourd", q.x, q.y, q.s, { honey: 0.3, lit: -1 }, t) }; };

// ================================================================ SHOT 10
const V10 = (T) => beatsOf([[T[10], T[11], "R-WIDE", { F: 1300, yaw: -72 }]]);
function draw10(t, x) {
  const view = KW.viewAt(t, V10(x.T));
  return frame(x, t, { threat: 0.0, view, people: (S) => {
    const k = kishiSeated(S, t, x.t0, KST(t, 1.0)); x.face(k.J.F.x, k.J.F.y, 0.5 * k.k);
    const g = fig({ p: girl, clips: [CLIP.gKneel], tl: t - (x.t0 - 2.0), pt: ap(S.at.girlKneel) }, x), gz = S.cam.depth(KW.at(20, -88, 0));
    const n = grannySeat(S, t, x.t0), nz = S.cam.depth(KW.at(-70, -30, 0)); x.face(n.f.J.F.x, n.f.J.F.y, 0.5 * n.f.k);
    const sp = plan(S.cam, -20, -60), s = fig({ p: sister, clips: [CLIP.sStandL], tl: t - x.t0, pt: sp }, x);
    return [k, { z: gz, svg: g.svg }, { z: nz, svg: n.stool + n.f.svg + spindle(S, n, t, true, 0) }, { z: sp.z, svg: s.svg }, gourd(S, t)];
  } });
}

// ================================================================ SHOT 11
const V11 = (T) => { const a = T[11], b = T[12], R = (o) => KW.view("R-WALL", o); return beatsOf([[a, a + 1.3, R({ F: 2000 }), { F: 2150 }], [a + 1.3, a + 2.4, R({ F: 2150 }), { F: 1200, yaw: -58, cy: 900 }], [a + 2.4, b, R({ F: 1200, yaw: -58, cy: 900 }), { F: 1300, yaw: -59, cy: 900 }]]); };
function draw11(t, x) {
  const view = KW.viewAt(t, V11(x.T)), u = t - x.t0;
  return frame(x, t, { threat: 0.75, view, still: true, people: (S) => {
    const k = kishiSeated(S, t, x.t0, KST(t, 1.8)); x.face(k.J.F.x, k.J.F.y, 0.5 * k.k);
    const gp = plan(S.cam, GP[0], GP[1]), sp = plan(S.cam, SP[0], SP[1]);
    const gtl = u < tcL ? Math.max(0, (u - girlStart) * 0.5) : cb.tc;
    // PLACEHOLDER while the spec's reach cannot be solved (SOLVE11.ok false): the two stand (A.stand), no reach, no contact
    const g = SOLVE11.ok ? fig({ p: girl, clips: [CLIP.gReach], tl: gtl, pt: gp }, x) : fig({ p: girl, clips: [CLIP.gStand], tl: u, pt: plan(S.cam, GP0[0], GP0[1]) }, x);
    const s = SOLVE11.ok ? fig({ p: sister, clips: [CLIP.sReach], tl: Math.max(0, u - sisStart), pt: sp }, x) : fig({ p: sister, clips: [CLIP.sStandR], tl: u, pt: plan(S.cam, SP0[0], SP0[1]) }, x);
    return [k, { z: gp.z, svg: g.svg }, { z: sp.z - 1e-3, svg: s.svg }];
  } });
}

// ================================================================ SHOT 12
const V12 = (T) => beatsOf([[T[12], T[13], KW.view("R-GRAN", { F: 1500, cy: 1300 }), { F: 1600, cy: 1340 }]]);
function draw12(t, x) {
  const view = KW.viewAt(t, V12(x.T)), u = t - x.t0;
  return frame(x, t, { threat: 0.5, view, people: (S) => {
    const sp = plan(S.cam, -80, -62), s = fig({ p: sister, clips: [CLIP.sStandL], tl: u, pt: sp, talk: x.talk("L12", t) }, x);
    const n = grannySeat(S, t, x.t0); x.face(n.f.J.F.x, n.f.J.F.y, 0.5 * n.f.k);
    return s.svg + n.stool + n.f.svg + spindle(S, n, t, true, 8 * sm((u - 2.0) / 0.4));
  } });
}

// ================================================================ SHOT 13 (13a grandma, 13b the girl at the stone, 13c him)
const CUT_A = 1.9, CUT_B = 3.6;
const V13 = (T) => { const a = T[13], g = KW.view("R-GRIND", { C: [-90, -215, 105], yaw: 43.7, pitch: 19.9, F: 1500, cy: 1110 });
  return beatsOf([[a, a + CUT_A, KW.view("R-GRAN", { F: 1600, cy: 1340 }), { F: 1750, cy: 1380 }], [a + CUT_A, a + CUT_B, g, { F: 1650 }], [a + CUT_B, T[14], KW.view("R-WIDE", { F: 1300, yaw: -72 }), { F: 1500, yaw: -72 }]]); };
function draw13(t, x) {
  const view = KW.viewAt(t, V13(x.T)), u = t - x.t0;
  if (u < CUT_A) {   // 13a
    const th = u < 0.9 ? 0.2 : lerp(0.2, 0.85, lin((u - 0.9) / 0.8));
    return frame(x, t, { threat: th, view, people: (S) => {
      const n = grannySeat(S, t, x.t0 - 4.1, { talk: x.talk("L15", t) }); x.face(n.f.J.F.x, n.f.J.F.y, 0.5 * n.f.k);
      const spinning = u < 0.6, tt = spinning ? t : x.t0 + 0.6;
      return n.stool + n.f.svg + spindle(S, n, tt, spinning, 8);
    } });
  }
  if (u < CUT_B) {   // 13b
    return frame(x, t, { threat: 0.85, view, people: (S) => {
      const g = fig({ p: girl, clips: [CLIP.gKneel], tl: t - (x.t0 + CUT_A - 2.0), pt: ap(S.at.girlKneel), xoff: 0 }, x);
      return g.svg;
    } });
  }
  const u2 = u - CUT_B, hairSway = 1.0 + 0.6 * sm(lin((u2 - 0.0) / 1)) * 0, c = x.t0 + CUT_B;
  const swell = (u2 < 0.65 ? 0 : u2 < 1.0 ? 0.35 * (u2 - 0.65) / 0.35 : u2 < 1.5 ? 0.35 * (1 - (u2 - 1.0) / 0.5) : 0);
  const amp = u2 < 0.65 ? 1.0 : u2 < 1.5 ? (u2 < 1.0 ? lerp(1.0, 1.6, (u2 - 0.65) / 0.35) : lerp(1.6, 1.0, (u2 - 1.0) / 0.5)) : 1.0;
  return frame(x, t, { threat: 0.85, view, people: (S) => {
    const k = kishiSeated(S, t, c, KST(t, amp, swell)); x.face(k.J.F.x, k.J.F.y, 0.5 * k.k);
    const g = fig({ p: girl, clips: [CLIP.gKneel], tl: t - (c - 2.0), pt: ap(S.at.girlKneel) }, x), gz = S.cam.depth(KW.at(20, -88, 0));
    const n = grannySeat(S, t, c), nz = S.cam.depth(KW.at(-70, -30, 0)); x.face(n.f.J.F.x, n.f.J.F.y, 0.5 * n.f.k);
    const sp = plan(S.cam, -20, -60), s = fig({ p: sister, clips: [CLIP.sStandL], tl: t - c, pt: sp }, x);
    return [k, { z: gz, svg: g.svg }, { z: nz, svg: n.stool + n.f.svg }, { z: sp.z, svg: s.svg }, gourd(S, t)];
  } });
}

export const shots = [{ shot: 10, draw: draw10 }, { shot: 11, draw: draw11 }, { shot: 12, draw: draw12 }, { shot: 13, draw: draw13 }];

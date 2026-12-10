// Kishi slice p2a = shots 10-13 (S2 room, second night + grandma's warning). Spec: FIX-1.md section p2a (10 Dec 2026, wins over SHOT-SPEC-P2 10-13).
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


// ---------------------------------------------------------------- shot 11b reach solve (SOLVED once at import; R-WALL-out view, screen points from the spec)
// girl: full-reach hand lands on his hair (TARGET); the freeze is the clip time where the hand is ~11 cm short (spec 8-15 cm);
// sister: 2-D grid search over plan points (any point in the room) so her full-reach hand lands on the girl's frozen wrist (gap <= 6 px).
// 11b camera (mine, from the spec's "medium side two-shot"): LOW (60 cm): only a low camera lets a child's flat reach meet a woman's wrist on screen (zr = sister px/cm over girl px/cm, in SOLVE11)
const CAM11 = { C: [10, -20, 60], yaw: -52, pitch: -4, F: 800 };
const V11B0 = KW.view("R-WALL", { ...CAM11, cx: 540, cy: 960 }), V11B = (() => { const c = KW.camera({ ...V11B0, cx: 0, cy: 0 }).project(KW.at(138, -116, 125)); return { ...V11B0, cx: 870 - c.x, cy: 940 - c.y }; })(), CAMO = KW.camera(V11B);
// TARGET = the screen-left edge of his hair (head centre - 0.5 hh) as he is drawn on his stool in this view
const poseOf = (clip, tc) => play(tc, clip);
const KPT = plan(CAMO, 138, -116), KFIT = seatFit(AK, KPT), KPL = poseOf(CLIP.kSit, 4), KJ = jnt(kishi, KPL.pose, { x: KPT.x + KFIT.xoff + KPL.x * 25.5 * KPT.s, y: KPT.y, k: 25.5 * KPT.s, yaw: KPL.yaw, on: "floor" });
const TARGET = [KJ.F.x - 0.5 * KJ.F.k, KJ.F.y], SP0 = [78, -95];
const atAt = (pt, p) => ({ x: pt.x, y: pt.y, k: 25.5 * pt.s, yaw: p.yaw, on: "floor" });
function reachP(person, pl, pp) { const pt = plan(CAMO, pp[0], pp[1]), at = atAt(pt, pl), J = jnt(person, pl.pose, at); return { pt, at, J, hand: handC(person, J, "L", at.k), wr: J.wr("L") }; }
// coarse-to-fine grid search of a plan point: cost(px, py) (Infinity = not allowed)
function search(cost, [x0, x1, y0, y1], steps) {
  let best = [0, 0], bc = Infinity, X0 = x0, X1 = x1, Y0 = y0, Y1 = y1;
  for (const st of steps) { for (let px = X0; px <= X1 + 1e-6; px += st) for (let py = Y0; py <= Y1 + 1e-6; py += st) { const c = cost(px, py); if (c < bc) { bc = c; best = [px, py]; } } X0 = best[0] - st; X1 = best[0] + st; Y0 = best[1] - st; Y1 = best[1] + st; }
  return { p: best, c: bc };
}
const okPlan = (px, py) => Math.hypot(px, py) <= 185 && Math.hypot(px - 138, py + 116) >= 30;
const gPl = poseOf(CLIP.gReach, 1.5);
const gS = search((px, py) => { if (!okPlan(px, py)) return Infinity; const r = reachP(girl, gPl, [px, py]); return Math.hypot(r.hand[0] - TARGET[0], r.hand[1] - TARGET[1]); }, [-40, 200, -200, 0], [16, 4, 1]);
const GP = gS.p, gErr = gS.c;
let tcF = 1.0, hairCm = 0;
for (let tc = 0.25; tc <= 1.0001; tc += 0.005) { const r = reachP(girl, poseOf(CLIP.gReach, tc), GP); hairCm = Math.hypot(r.hand[0] - TARGET[0], r.hand[1] - TARGET[1]) / r.pt.s; if (hairCm <= 11) { tcF = tc; break; } }
const gWr = reachP(girl, poseOf(CLIP.gReach, tcF), GP).wr, sPl = poseOf(CLIP.sReach, 1.5);
const sS = search((px, py) => { if (!okPlan(px, py) || Math.hypot(px - GP[0], py - GP[1]) < 22) return Infinity; const r = reachP(sister, sPl, [px, py]); return Math.hypot(r.hand[0] - gWr[0], r.hand[1] - gWr[1]) + 0.03 * Math.hypot(px - SP0[0], py - SP0[1]); }, [-60, 200, -200, 40], [16, 4, 1]);
const SP = sS.p, sGap = (() => { const r = reachP(sister, sPl, SP); return Math.hypot(r.hand[0] - gWr[0], r.hand[1] - gWr[1]); })();
export const SOLVE11 = { zr: +(plan(CAMO, SP[0], SP[1]).s / plan(CAMO, GP[0], GP[1]).s).toFixed(2), ok: gErr <= 12 && sGap <= 6 && hairCm >= 8 && hairCm <= 15, target: TARGET.map((v) => +v.toFixed(0)), girlPlan: GP.map((v) => +v.toFixed(1)), girlHandErr: +gErr.toFixed(1), tcF: +tcF.toFixed(3), hairCm: +hairCm.toFixed(1), sisterPlan: SP.map((v) => +v.toFixed(1)), gap: +sGap.toFixed(1) };
const U_FREEZE = 33.0 - 29.92, U_CATCH = 33.2 - 29.92;
const girlTl = (u) => (u >= U_FREEZE ? tcF : Math.max(0, (u - (U_FREEZE - 2 * tcF)) * 0.5));
const sisTl = (u) => (u >= U_CATCH ? 1.5 : Math.max(0, 1.5 - (U_CATCH - u) * 1.6));

// ---------------------------------------------------------------- drawing a figure at a screen point
// fig: { p person, clip(s), tl clip time, pt {x, y, s} (ground point, px/cm), xoff px, st (creature state), talk 0..1 } -> { svg, F }
function fig(f, x) {
  const k = 25.5 * f.pt.s, pl = play(f.tl, ...f.clips), pose = { ...pl.pose };
  if (f.talk > 0.03) pose.expr = { state: "talk", talk: f.talk };
  if (f.expr) pose.expr = f.expr;
  if (f.head) pose.head = { ...pose.head, ...f.head };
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
// aim a view: shift cx / cy so the world point P lands on screen (sx, sy); F stays
const aimView = (v, P, sx, sy) => { const c = KW.camera({ ...v, cx: 0, cy: 0 }).project(KW.at(P[0], P[1], P[2])); return { ...v, cx: sx - c.x, cy: sy - c.y }; };
const th = (n, x, t) => LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0));
const DEBUG = !!process.env.P2A_DEBUG;
const dbg = (...a) => { if (DEBUG) console.error(...a); };
const HEAD_K = [138, -116, 125], HEAD_G = [-70, -30, 85], HEAD_GIRL = [20, -88, 85];

// the people of the room (shots 10, 13c): him on his stool, girl kneeling at the stone, grandma seated with the spindle, sister standing beside grandma
const KST = (t, swayAmp, part = 0) => ({ face: 0, front: "sweet", sway: t * 1.1, swayAmp, ...(part ? { part } : {}) });
function kishiSeated(S, t, t0, st, expr) {
  const pt = ap(S.at.kStool), fit = seatFit(AK, pt), f = fig({ p: kishi, clips: [CLIP.kSit], tl: t - (t0 - 2.5), pt, xoff: fit.xoff, st, face: false, expr }, { face() {} });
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
const SIS10 = [-48, -58];   // sister standing beside grandma (R-WIDE shots)
function room4(S, t, x, c, o = {}) {
  const k = kishiSeated(S, t, c, KST(t, o.amp ?? 1.0, o.part ?? 0)); x.face(k.J.F.x, k.J.F.y, 0.5 * k.k);
  const g = fig({ p: girl, clips: [CLIP.gKneel], tl: t - (c - 2.0), pt: ap(S.at.girlKneel) }, x), gz = S.cam.depth(KW.at(20, -88, 0));
  const n = grannySeat(S, t, c), nz = S.cam.depth(KW.at(-70, -30, 0)); x.face(n.f.J.F.x, n.f.J.F.y, 0.5 * n.f.k);
  const sp = plan(S.cam, SIS10[0], SIS10[1]), s = fig({ p: sister, clips: [CLIP.sStandR], tl: t - c, pt: sp }, x);
  dbg("room4 t", t.toFixed(2), "head px: him", k.k.toFixed(0), "girl", g.k.toFixed(0), "gran", n.f.k.toFixed(0), "sis", s.k.toFixed(0), "y: him", k.J.F.y.toFixed(0), "girl", g.J.F.y.toFixed(0), "gran", n.f.J.F.y.toFixed(0), "sis", s.J.F.y.toFixed(0));
  return [k, { z: gz, svg: g.svg }, { z: nz, svg: n.stool + n.f.svg + spindle(S, n, t, o.spin ?? false, o.rot ?? 0) }, { z: sp.z, svg: s.svg }, gourd(S, t)];
}

// ================================================================ SHOT 10  26.32-29.92: all four readable, each >= 330 px tall
const W4 = aimView(KW.view("R-WIDE", { F: 1250, yaw: -72 }), HEAD_G, 175, 1080);   // all four in frame
const V10 = (T) => beatsOf([[T[10], T[11], W4, { F: 1290, cx: W4.cx, cy: W4.cy }]]);
function draw10(t, x) {
  const view = KW.viewAt(t, V10(x.T));
  return frame(x, t, { threat: th(10, x, t), view, people: (S) => room4(S, t, x, x.t0, { amp: 1.0, spin: true, rot: 0 }) });
}

// ================================================================ SHOT 11  29.92-34.00 (11a him close, 11b the reach)
const CUT11 = 31.90 - 29.92;
const V11 = (T) => { const a = T[11], b = T[12], R = (o) => KW.view("R-WALL", o), A = aimView(R({ F: 2500 }), HEAD_K, 540, 1000);
  return beatsOf([[a, a + CUT11, A, { F: 2560, cx: A.cx - 3 }], [a + CUT11, b, V11B, { F: V11B.F + 60 }]]); };
function draw11(t, x) {
  const view = KW.viewAt(t, V11(x.T)), u = t - x.t0;
  if (u < CUT11) {   // 11a: head and hair against the wall, half-lidded eyes on the girl (screen left)
    return frame(x, t, { threat: th(11, x, t), view, still: true, people: (S) => {
      const k = kishiSeated(S, t, x.t0, KST(t, 1.8), { state: "calm", look: -0.9, blink: 0.4 }); x.face(k.J.F.x, k.J.F.y, 0.5 * k.k);
      dbg("11a head k", k.k.toFixed(0), "x", k.J.F.x.toFixed(0), "y", k.J.F.y.toFixed(0));
      return [k];
    } });
  }
  return frame(x, t, { threat: th(11, x, t), view, still: true, people: (S) => {
    const k = kishiSeated(S, t, x.t0, KST(t, 1.8)); x.face(k.J.F.x, k.J.F.y, 0.5 * k.k);
    const gp = plan(S.cam, GP[0], GP[1]), sp = plan(S.cam, SP[0], SP[1]);
    const g = fig({ p: girl, clips: [CLIP.gReach], tl: girlTl(u), pt: gp }, x);
    const s = fig({ p: sister, clips: [CLIP.sReach], tl: sisTl(u), pt: sp }, x);
    return [k, { z: gp.z, svg: g.svg }, { z: sp.z - 1e-3, svg: s.svg }];
  } });
}

// ================================================================ SHOT 12  34.00-38.10 grandma from the front, the sister whispers at her ear
const R_GRAN_C = KW.camera(KW.view("R-GRAN")), SIS12 = (() => { const th0 = KW.view("R-GRAN").yaw * Math.PI / 180, r = [-Math.sin(th0), Math.cos(th0)], f = [Math.cos(th0), Math.sin(th0)], a = 30, b = 8; return [HEAD_G[0] - r[0] * a - f[0] * b * -1, HEAD_G[1] - r[1] * a - f[1] * b * -1]; })();
const V12 = (T) => { const A = aimView(KW.view("R-GRAN", { F: 1800 }), HEAD_G, 640, 1110); return beatsOf([[T[12], T[13], A, { F: 1900 }]]); };
function draw12(t, x) {
  const view = KW.viewAt(t, V12(x.T)), u = t - x.t0;
  return frame(x, t, { threat: th(12, x, t), view, people: (S) => {
    const sp = plan(S.cam, SIS12[0], SIS12[1]), s = fig({ p: sister, clips: [CLIP.sStandR], tl: u, pt: sp, talk: 0.5 * x.talk("L12", t), head: { nod: 14, yaw: 12 } }, x);
    const n = grannySeat(S, t, x.t0); x.face(n.f.J.F.x, n.f.J.F.y, 0.5 * n.f.k);
    dbg("12 t", t.toFixed(2), "gran y", n.f.J.F.y.toFixed(0), "x", n.f.J.F.x.toFixed(0), "k", n.f.k.toFixed(0), "sis x", s.J.F.x.toFixed(0), "y", s.J.F.y.toFixed(0));
    const items = [{ z: sp.z, svg: s.svg }, { z: S.cam.depth(KW.at(-70, -30, 0)), svg: n.stool + n.f.svg + spindle(S, n, t, false, 0) }];
    return items;
  } });
}

// ================================================================ SHOT 13  38.10-43.61 (13a grandma, 13b the girl, 13c him)
const CUT_A = 40.00 - 38.10, CUT_B = 41.80 - 38.10;
const V13 = (T) => { const a = T[13], gr = aimView(KW.view("R-GRAN", { F: 2500 }), HEAD_G, 540, 1170), gg = aimView(KW.view("R-GRIND", { C: [-90, -215, 105], yaw: 43.7, pitch: 19.9, F: 2700 }), HEAD_GIRL, 540, 950);
  const w = aimView(KW.view("R-WIDE", { F: 1290, yaw: -72 }), HEAD_G, 175, 1080), w2 = aimView(KW.view("R-WIDE", { F: 1500, yaw: -72 }), HEAD_K, 640, 900);
  return beatsOf([[a, a + CUT_A, gr, { F: 2620, cx: gr.cx, cy: gr.cy }], [a + CUT_A, a + CUT_B, gg, { F: 2780 }], [a + CUT_B, T[14], w, { F: 1500, cx: w2.cx, cy: w2.cy }]]); };
function draw13(t, x) {
  const view = KW.viewAt(t, V13(x.T)), u = t - x.t0, T = th(13, x, t);
  if (u < CUT_A) {   // 13a: grandma close, the spindle hand still, the warm light leaves her face
    return frame(x, t, { threat: T, view, people: (S) => {
      const n = grannySeat(S, t, x.t0 - 4.1); x.face(n.f.J.F.x, n.f.J.F.y, 0.5 * n.f.k);
      dbg("13a gran head k", n.f.k.toFixed(0), "y", n.f.J.F.y.toFixed(0));
      return n.stool + n.f.svg + spindle(S, n, x.t0, false, 8);
    } });
  }
  if (u < CUT_B) {   // 13b: the girl at the stone, her eyes turn to screen right
    const look = 0.8 * sm((u - CUT_A - 0.25) / 0.5);
    return frame(x, t, { threat: T, view, people: (S) => {
      const g = fig({ p: girl, clips: [CLIP.gKneel], tl: t - (x.t0 + CUT_A - 2.0), pt: ap(S.at.girlKneel), expr: { state: "calm", look } }, x);
      dbg("13b girl head k", g.k.toFixed(0), "y", g.J.F.y.toFixed(0));
      return g.svg;
    } });
  }
  const u2 = u - CUT_B, c = x.t0 + CUT_B, part = u2 >= 0.8 && u2 <= 1.6 ? 0.15 * Math.sin(Math.PI * (u2 - 0.8) / 0.8) : 0;   // hair swells once, 42.6 .. 43.4
  return frame(x, t, { threat: T, view, people: (S) => room4(S, t, x, c, { amp: 1.0, part }) });
}

export const shots = [{ shot: 10, draw: draw10 }, { shot: 11, draw: draw11 }, { shot: 12, draw: draw12 }, { shot: 13, draw: draw13 }];

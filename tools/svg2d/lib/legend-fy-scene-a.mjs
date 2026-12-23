// The ladle (Funayurei): THE SCENES, part A (shots 1 - 10c). Composer SA, 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as A from "./legend-fy-scene-a.mjs";      A.draw("2a", t, x) -> svg of the whole picture (no defs / grade / vignette / captions: the board does that). x = the kit of CLIP/board.mjs.
//   A.VIEW[name](state) -> svg: one function per framing, state = plain numbers. ACT[shot](q, x) types the motion (q = seconds since the cut).
//   For the others (SB, SC): A.above(t, st), A.rail(t, st)
// ====================================================================
import * as FY from "./legend-fy-look.mjs";
import * as FP from "./legend-fy-plan.mjs";
import * as SEA from "./legend-fy-sea.mjs";
import * as BO from "./legend-fy-boat.mjs";
import * as FD from "./folklore/cast/fy-dead.mjs";
import { FM, aimCam, spot, kf } from "./folklore/cast/fy-moves.mjs";
import { makeNami } from "./folklore/base/people/fy-nami.mjs";
import { makeGran } from "./folklore/base/people/fy-gran.mjs";
import { scene, resetIds } from "./folklore/base/figure.mjs";
import { well } from "./folklore/cast/fy-tower.mjs";
import { hand, knockMove, sleeveEnd } from "./folklore/cast/fy-hands.mjs";
import { ladle, ring, burst } from "./folklore/cast/fy-ladle.mjs";
import { cordInsert, overHand } from "./folklore/cast/fy-inserts.mjs";
import { namiHead } from "./folklore/cast/fy-nami.mjs";
const { M, E, lerp, clamp, hash, mix } = FY, V = FP.VIEWS, TAU = Math.PI * 2, D = Math.PI / 180;
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => ez((t - a) / (b - a));
const G = (tr, s) => `<g transform="${tr}">${s}</g>`, scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : "");
const once = (f) => { let v; return () => (v ??= f()); };
const NAMI = once(makeNami), GRAN = once(makeGran);
const RL = { side: 1, col: E.rimLamp, a: 0.95 }, RI = { side: -1, col: E.rimIce, a: 0.85 };

// ================================================================== ABOVE (1, 3)
const kneel = once(() => { const mv = FM.kneelLadle({ a: NAMI() }); return { mv, cam: aimCam(mv, 0, V.ABOVE.heads.nami) }; });
export function above(t, st = {}) {
  const s = SEA.sea("ABOVE", t, { lanterns: 0 }), b = BO.boat("ABOVE", t, { oar: "in" }), r = FD.ring(t, st.ring ?? {}), { mv, cam } = kneel(), f = mv.at(t);
  return G(FP.cam(...(st.cam ?? [1])), s.back + r.behind + s.mid + G(b.bob, b.back + b.mid + scene(f.people, f.solids, cam).svg + b.front) + r.front + s.front + scr(s.light + b.light));
}
// ================================================================== FACE_D (2a)
export function faceD(t, st = {}) {
  const s = SEA.sea("FACE_D", t), b = BO.boat("FACE_D", t), d = FD.faceUp(t, st.u, { rim: { side: -1, col: E.rimLamp, a: 0.8 } }), h = V.FACE_D.heads.nami, n = namiHead({ ...h, expr: "stops", t, rim: { side: 1, col: E.rimIce, a: 0.8 } });
  return G(FP.cam(...(st.cam ?? [1])), s.back + d.back + s.mid + G(b.bob, b.back + b.mid + n.back + `<path d="M40 1200C-40 1300 -200 1400 -200 1960H520C520 1700 480 1380 360 1290Z" fill="${M.jacket}" stroke="${E.ink}" stroke-width="9"/>` + n.front + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================== FACE_N (4a)
export function faceN(t, st = {}) {
  const s = SEA.sea("FACE_N", t), h = V.FACE_N.heads.nami, n = namiHead({ ...h, expr: "search", t, look: st.look, rim: RL });
  return G(FP.cam(...(st.cam ?? [1])), s.back + s.mid + n.back + `<path d="M420 1230C300 1330 -80 1400 -160 1960H1240C1180 1400 780 1330 660 1230Z" fill="${M.jacket}" stroke="${E.ink}" stroke-width="10"/>` + n.front + s.front + scr(s.light));
}
// ================================================================== RAIL (6, 7, 9a)
const rail6 = once(() => { const mv = FM.knockRail({ a: NAMI() }); return { mv, cam: aimCam(mv, FP.KNOCKS[6][0], V.RAIL.heads.nami) }; });
const rail9 = once(() => { const mv = FM.overRail({ a: GRAN() }); return { mv, cam: aimCam(mv, 1.0, { ...V.RAIL.heads.gran }) }; });
export function rail(t, st = {}) {
  const s = SEA.sea("RAIL", t), b = BO.boat("RAIL", t, st.boat ?? {}), c = FD.crowd(t, { y: 1190, rows: 3, k: 190, turn: 0, at: [470, 860], palms: 1, ...(st.crowd ?? {}) }); let p = "";
  if (st.nami !== undefined) { const { mv, cam } = rail6(), f = mv.at(st.nami); p += scene(f.people, f.solids, cam).svg; }
  if (st.gran !== undefined) { const { mv, cam } = rail9(), f = mv.at(st.gran); p += scene(f.people, f.solids, cam).svg; }
  return G(FP.cam(...(st.cam ?? [1])), s.back + c.back + s.mid + G(b.bob, b.back + b.mid + p + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================== SWIM (8)
const swim8 = once(() => { const mv = FM.swim({ a: GRAN() }); return { mv }; });
export function swim(t, st = {}) {
  const s = SEA.sea("SWIM", t, { lanterns: 1 }), w = FD.wall(t, { pass: st.pass ?? 0.5 }), b = BO.boat("SWIM", t), { mv } = swim8(), k = st.k ?? 220, f = mv.at(t), cam = aimCam(mv, 0, { ...V.SWIM.heads.gran, k });
  return s.back + w.back + s.mid + scene(f.people, f.solids, cam).svg + G(b.bob, b.back + b.mid + b.front) + s.front + scr(s.light + b.light);
}
// ================================================================== OLD (10a, 10c)
const old10 = once(() => { const mv = FM.smash({ a: GRAN() }); return { mv, cam: aimCam(mv, 0.8, V.OLD.heads.gran) }; }), old10c = once(() => { const mv = FM.throwIt({ a: GRAN() }); return { mv, cam: aimCam(mv, 0.3, V.OLD.heads.gran) }; });
export function old(t, st = {}) {
  const s = SEA.sea("OLD", t), b = BO.boat("OLD", t), { mv, cam } = st.c ? old10c() : old10(), f = mv.at(st.u ?? t);
  return G(FP.cam(...(st.cam ?? [1])), s.back + s.mid + G(b.bob, b.back + scene(f.people, f.solids, cam).svg + b.mid + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================== HOLE (10b)
export function hole(t, st = {}) {
  const s = SEA.sea("FACE_N", t), h = V.HOLE.heads.nami, n = namiHead({ ...h, expr: "afraid", t, rim: RL }), r = ring({ kind: "old", ...V.HOLE.ring, t });
  return G(FP.cam(...(st.cam ?? [1])), s.back + s.mid + n.back + `<path d="M420 1230C300 1330 -80 1400 -160 1960H1240C1180 1400 780 1330 660 1230Z" fill="${M.jacket}" stroke="${E.ink}" stroke-width="10"/>` + n.front + r.svg + scr(s.light));
}
// ================================================================== the shots
const push = (u, z0, z1, at = [540, 960]) => [lerp(z0, z1, u), at];
const ACT = {
  "1": (q, x) => above(q, { ring: { reach: 0.4 * FD.turn10((q - 0.4) / 0.35), cord: "half" }, cam: push(x.u, 1, 1.04, [540, 900]) }),
  "2a": (q, x) => faceD(q, { cam: push(x.u, 1, 1.03) }),
  "2b": (q, x) => well(q, { fall: x.u }),
  "3a": (q, x) => above(q + 5, { ring: { cord: "full", turnUp: 0 }, cam: push(x.u, 1.16, 1.19, [538, 860]) }),
  "3b": (q, x) => above(q + 7, { ring: { cord: "full", turnUp: (q - 0.12) / 0.34, near: q / 0.8 }, cam: push(x.u, 1.7, 1.74, [538, 960]) }),
  "4a": (q, x) => faceN(q, { cam: push(x.u, 1, 1.04) }),
  "4b": (q, x) => { const c = cordInsert(q); return G(FP.cam(...push(x.u, 1, 1.05, [540, 1080])), c.svg); },
  "5": (q, x) => { const o = overHand(q), h = V.OVER.heads.nami, n = namiHead({ ...h, t: q, expr: "search" }); return G(FP.cam(...push(x.u, 1, 1.03)), o.back + n.back + `<path d="M210 1080C60 1180 -120 1300 -160 1960H700C700 1500 600 1180 450 1080Z" fill="${M.jacket}" stroke="${E.ink}" stroke-width="9"/>` + n.front + o.front); },
  "6": (q, x) => rail(q, { nami: q, cam: push(x.u, 1, 1.04) }),
  "7": (q, x) => { FY.mood("lamp", "sea", q / 0.5); const e = x.LINE.L07.voEnd - x.t0 - 0.5; return rail(q + 3, { nami: 3 + q, crowd: { turn: (q - e) / 0.34 }, cam: push(x.u, 1.04, 1.1) }); },
  "8": (q, x) => swim(q, { pass: x.u, k: lerp(150, 330, x.u ** 1.4) }),
  "9a": (q) => rail(q, { nami: 3, gran: q * 1.4 }),
  "9b": (q) => { const b = BO.boat("FLOOR", q, { crack: clamp((q - 0.12) / 0.18) }); return b.back + b.mid + b.front + scr(b.light); },
  "10a": (q) => old(q, { u: q }),
  "10b": (q, x) => hole(q, { cam: push(x.u, 1, 1.03) }),
  "10c": (q) => old(q, { c: true, u: q }),
};
export function draw(shot, t, x) { resetIds(); return ACT[shot](t - x.t0, x); }

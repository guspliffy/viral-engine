// The ladle (Funayurei): THE SCENES 24-35 (composer SC, 23 Dec 2026). One function per framing takes a plain state and returns the frame's body; draw(shot, t, x) types the motion of each shot.
// Used by storyboards/series/legend/ladle/s3.mjs only. SHOT-SPEC.md part C, briefs/S0-notes.md. All pure in the board's time.
import * as FY from "./legend-fy-look.mjs";
import * as FP from "./legend-fy-plan.mjs";
import * as SEA from "./legend-fy-sea.mjs";
import * as BO from "./legend-fy-boat.mjs";
import * as SH from "./legend-fy-shore.mjs";
import * as FD from "./folklore/cast/fy-dead.mjs";
import { father, arm, bailPhase } from "./folklore/cast/fy-father.mjs";
import { ladleAt, ring as ladleRing } from "./folklore/cast/fy-ladle.mjs";
import { field, cordOnLadle } from "./folklore/cast/fy-inserts.mjs";
import { FM, aimCam, spot, kf, soft } from "./folklore/cast/fy-moves.mjs";
import { makeNami } from "./folklore/base/people/fy-nami.mjs";
import { makeGran } from "./folklore/base/people/fy-gran.mjs";
import { scene, camera, resetIds } from "./folklore/base/figure.mjs";
const { M, E, lerp, clamp, mix, hash } = FY, V = FP.VIEWS, TAU = Math.PI * 2;
const NAMI = makeNami(), GRAN = makeGran();
const G = (tr, s) => (tr && s ? `<g transform="${tr}">${s}</g>` : s), scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : ""), op = (a, s) => (a >= 0.995 ? s : a <= 0.005 ? "" : `<g opacity="${a.toFixed(3)}">${s}</g>`);
const lampRim = (side, a = 0.9) => ({ side, col: E.rimLamp, a }), iceRim = (side, a = 0.7) => ({ side, col: E.rimIce, a });
const pushHit = (e) => 0.02 * (1 - soft(0, 0.133, e)); // the 2 % hit on a hard cut, 4 frames
const once = {}, make = (id, f) => (once[id] ??= f());

// ================================================================ ABOVE, the climax (24)
const SCOOP24 = [[0, 0.17, 0.33, 178, 126, 26, 0], [0.12, 0.13, 0.46, 176, 138, 36, 0.6], [0.27, 0.32, 0.22, 194, 196, 34, 1], [0.41, 0.17, 0.03, 210, 258, 12, 0.95], [0.52, 0, 0, 212, 296, -30, 0.1], [0.66, 0.04, 0.06, 204, 262, -12, 0], [0.84, 0.22, 0.2, 190, 188, 15, 0]];
export function above(t, s) { // s { water, press, grab, n, dips, face, granFace, rock, z, at, drift, lanterns, rowT }
  const A6 = V.ABOVE.i6, sea = SEA.sea("ABOVE", t, { lanterns: s.lanterns, press: s.press }), b = BO.boat("ABOVE", t, { water: s.water, press: s.press, crack: 1, leak: 0.6, oar: false }), r = FD.ring(t, { grab: s.grab, press: 16, cord: "none", without: [5], look: [790, 700], near: 0 });
  const mN = make("n24", () => FM.row({ a: NAMI, T: 1.05, face: (q) => ({ look: [0.55, 0.12] }) })), cN = make("cn24", () => aimCam(mN, 0.2, { ...A6.nami, yaw: 20 }, { tilt: 0.3 })), fN = mN.at(t + 0.2);
  const mG = make("g24", () => FM.plank({ a: GRAN })), cG = make("cg24", () => aimCam(mG, 0.7, { ...A6.gran, yaw: 8 }, { tilt: 0.3 })), fG = mG.at(t + 0.7);
  const nami = b.wet(scene(fN.people, fN.solids, cN).svg, { x: A6.nami.x, hw: 118, y: 858 }), gran = b.wet(scene(fG.people, fG.solids, cG).svg, { x: A6.gran.x, hw: 165, y: 1210 });
  const a = arm(t, { hand: [790, 700], k: 330, u: bailPhase(t, s.dips), n: s.n, pull: s.pull ?? 0.6, keys: SCOOP24 });
  let back = "", front = ""; for (const d of s.dips) { const u = (t - d - 0.3) / 0.78; if (u <= 0 || u >= 1.25) continue; const q = SEA.arc(t, { from: [862, 470], via: [560, 268], to: [262, 590], u, w: 150, seed: 1 + Math.round(d * 10) }); back += q.back; front += q.front; }
  const body = sea.back + r.behind + sea.mid + G(b.bob, b.back + b.mid + nami + gran + b.front) + r.front + back + a.svg + front + sea.front + scr(sea.light + b.light);
  return { svg: G(FP.cam(s.z, s.at, s.drift, s.rock), body), at: a.at };
}
// ================================================================ THREE: one framing, three places (25)
export function three(part, t, s) { // s { water, z }
  const h = V.THREE.heads, sea = SEA.sea("THREE", t, { lanterns: s.lanterns ?? 0.6 }), st = part === "c", b = BO.boat("THREE", t, { part: st ? "c" : "a", water: s.water, crack: 1, leak: part === "a" ? 1 : 0.4, oar: false }); let ppl = "", over = "";
  const crowd = FD.crowd(t, { y: 1330, rows: 2, k: 150, turn: 1, at: [540, 1000], palms: 0, seed: 4, rim: iceRim(1, 0.5) });
  if (part === "a") { const m = make("g25", () => FM.plank({ a: GRAN, push: 1, face: { expr: "strain" } })), c = make("cg25", () => aimCam(m, 0.5, h.gran)), f = m.at(t); ppl = b.wet(scene(f.people, f.solids, c).svg, { x: 540, hw: 230 }); }
  if (part === "b") { const u = bailPhase(t, s.dips), a = arm(t, { hand: [650, 900], from: [1120, 1380], k: 400, u, n: 3 }); over = a.svg; for (const d of s.dips) { const v = (t - d - 0.3) / 0.7; if (v > 0 && v < 1.25) { const q = SEA.arc(t, { from: [760, 560], via: [430, 480], to: [70, 1050], u: v, w: 130, seed: 5 }); over = q.back + over + q.front; } } }
  if (part === "c") { const m = make("n25", () => FM.row({ a: NAMI, T: 0.9 })), c = make("cn25", () => aimCam(m, 0, { ...h.nami, yaw: 10 })), f = m.at(t); ppl = b.wet(scene(f.people, f.solids, c).svg, { x: 540, hw: 230 }); }
  return G(FP.cam(1 + s.z, [540, 960]), sea.back + crowd.back + sea.mid + G(b.bob, b.back + b.mid + ppl + b.front) + over + sea.front + scr(sea.light + b.light));
}
// ================================================================ FATHER (26a, 28a)
export function dad(t, s) { // s { pose, u, n, rise, lift, look, z, crowd, warm, soft, sorrow, dips }
  const sea = SEA.sea("FACE_N", t, { lanterns: 0, lamp: s.warm }), cr = s.crowd > 0 ? FD.crowd(t, { y: 1500, rows: 3, k: 190, up: 1.05 * s.crowd, turn: 1, at: [520, 1300], palms: s.palms ?? 0, both: true, jaw: 0.6, seed: 6, rim: iceRim(1, 0.5) }).back : "";
  const f = father(s.pose, { t, x: 520, y: 820, k: 420, u: s.u, n: s.n, rise: s.rise, lift: s.lift, look: s.look, pull: s.pull ?? 0.7, sorrow: s.sorrow ?? 0.6, soft: s.soft ?? 0.3, roll: s.roll, yaw: s.yaw, rim: { side: -1, col: mix(E.rimIce, E.rimLamp, s.warm), a: 0.9 } });
  let over = ""; for (const d of s.dips ?? []) { const v = (t - d - 0.26) / 0.7; if (v > 0 && v < 1.25) over += SEA.arc(t, { from: [930, 900], via: [560, 620], to: [30, 1300], u: v, w: 130, seed: 3 }).front; }
  return G(FP.cam(s.z, [520, 860]), sea.back + G(`translate(0 ${((1 - s.crowd) * 260).toFixed(1)})`, cr) + sea.mid + f.svg + over + sea.front + scr(sea.light));
}
// ================================================================ ROW (26c)
export function row(t, s) {
  const h = V.ROW.heads.nami, sea = SEA.sea("ROW", t, { lanterns: 1.3 }), b = BO.boat("ROW", t, { water: s.water, oar: false, crack: 1 }), m = make("n26", () => FM.row({ a: NAMI, T: 0.8, face: { expr: "strength" } })), c = make("cn26", () => aimCam(m, 0, h)), f = m.at(t);
  return G(FP.cam(s.z, [500, 800]), sea.back + sea.mid + G(b.bob, b.back + b.mid + b.wet(scene(f.people, f.solids, c).svg, { x: h.x, hw: 150 }) + b.front) + sea.front + scr(sea.light + b.light));
}
// ================================================================ SHORE (27, 29)
const RUN = 1.0;
export function beach(t, s) { // s { warm, nt (the clock of her run), gap, pose, u, n, sea (0..1), noDad }
  const h = V.SHORE.heads, o = { warm: s.warm, alone: s.alone }, S = SH.shore("SHORE", t, o), rm = SH.rimFrom("SHORE", o), m = make("n27", () => FM.runSurf({ a: NAMI, stop: RUN })), c = make("cn27", () => aimCam(m, RUN + 1.2, h.nami)), f = m.at(s.nt), tip = spot(c, f.at.tip), q = s.sea === undefined ? null : SH.closeSea(t, { u: s.sea });
  for (const p of f.people) { p.rim = rm; if (s.face) p.face = { ...p.face, ...s.face }; }
  const nami = scene(f.people, f.solids, c).svg, d = s.noDad ? "" : father(s.pose, { t, x: h.father.x, y: h.father.y, k: h.father.k, u: s.u, n: s.n ?? 0, rise: s.rise ?? 1, hand: [tip[0] + s.gap, tip[1] + 4], look: [-0.8, 0.05], sorrow: 0.7, soft: s.soft ?? 0.5, rim: { ...rm, side: -1 } }).svg;
  return { svg: G(FP.cam(s.z, s.at ?? [545, 1010], s.drift), S.back + S.mid + (q ? q.back : "") + (s.fall ? s.fall(d) : d) + nami + S.front + (q ? q.front : "") + scr(S.light)), tip };
}
// ================================================================ FACE_G at the shore (28c)
export function granFace(t, s) {
  const S = SH.shore("HOLE", t, { night: true }), m = make("g28", () => FM.nod({ a: GRAN, t0: 0.45, wet: 0.8, face: (q) => ({ tears0: 1, tears: 1 }) })), c = make("cg28", () => aimCam(m, 0, V.FACE_G.heads.gran)), f = m.at(t); f.people[0].rim = lampRim(1);
  return G(FP.cam(s.z, [540, 960]), S.back + S.mid + scene(f.people, f.solids, c).svg + S.front + scr(S.light));
}
// ================================================================ LISTEN (30)
export function listen(t, s) {
  const o = { lamp: s.lamp, out: s.out, ring: s.ring }, S = SH.shore("LISTEN", t, o), m = make("two", () => FM.standTwo({ a: GRAN, b: NAMI, find: 1.5 })), h = V.LISTEN.heads, c = make("ctwo", () => aimCam(m, 0, { ...h.gran, k: 220 })), f = m.at(t); for (const p of f.people) p.rim = SH.rimFrom("LISTEN", o);
  return G(FP.cam(s.z, [550, 900]), S.back + S.mid + scene(f.people, f.solids, c).svg + S.front + scr(S.light));
}
// ================================================================ FIND (31a)
export function findIt(t, s) {
  const S = SH.shore("FIND", t, { u: s.u }), q = S.at("carry"), l = ladleAt("goodBroken", { cup: [q.x + 60, q.y], k: 560, ang: q.ang, tilt: 50, t, wet: q.wet });
  return G(FP.cam(s.z, [540, 1200]), S.back + S.mid + l.svg + S.front + scr(S.light));
}
// ================================================================ HOLE at dawn (31b)
export function hole(t, s) {
  const S = SH.shore("HOLE", t, {}), H = V.HOLE, m = make("nh", () => FM.waistDeep({ a: NAMI })), c = make("cnh", () => aimCam(m, 0, H.heads.nami)), f = m.at(0.0); const p = f.people[0]; p.t = t; p.face = { ...p.face, ...s.face };
  const rg = ladleRing({ kind: "good", x: H.ring.x + s.dx, y: H.ring.y + s.dy, r: H.ring.r, rIn: H.ring.rIn, t, wet: 1, seed: 2 });
  return G(FP.cam(s.z, [540, 990]), S.back + S.mid + scene(f.people, [], c).svg + S.front + rg.svg + scr(S.light));
}
// ================================================================ HOLD (33)
export function holdIt(t, s) {
  const S = SH.shore("HOLD", t, {}), m = make("ch", () => FM.cheek({ a: NAMI, b: GRAN, stop: s.stop, face: s.face })), c = make("cch", () => aimCam(m, 1, V.HOLD.heads.nami)), f = m.at(t);
  return G(FP.cam(s.z, s.at), S.back + S.mid + scene(f.people, f.solids, c).svg + S.front + scr(S.light));
}
// ================================================================ LAST (34, 35)
export function last(t, s) {
  const S = SH.shore("LAST", t, { wave: s.shoreWave, push: s.push }), m = make("fb", () => FM.fromBehind({ a: NAMI })), c = make("cfb", () => aimCam(m, 0, V.LAST.heads.nami)), f = m.at(t);
  return G(FP.cam(s.z, s.at ?? [540, 900], s.drift), S.back + G(S.cam.field, field(t, { wave: s.wave, clear: s.clear })) + S.mid + (s.push < 0.95 ? G(S.cam.nami, scene(f.people, f.solids, c).svg) : "") + S.front + scr(S.light));
}

// ================================================================ THE MOTION, shot by shot. e = seconds since this shot began, T = its length
const D = {
  24: (e, T, x) => above(e, { water: 0.75, press: 1, grab: 1, lanterns: 0.35, n: 3, dips: [-0.6, ...FP.SCOOPS[24]], z: 1.02 + 0.035 * e / T, at: [540, 800], rock: 0.8 * Math.sin(e * TAU / 2.6) }).svg,
  "25a": (e) => three("a", e, { water: 0.72, z: pushHit(e) }),
  "25b": (e) => three("b", e, { water: 0.7, z: pushHit(e), dips: [-0.45, FP.SCOOPS[25][0]] }),
  "25c": (e) => three("c", e, { water: 0.68, z: pushHit(e) }),
  "26a": (e, T) => dad(e, { pose: "bail", u: bailPhase(e, FP.SCOOPS[26]), dips: [-0.5, ...FP.SCOOPS[26]], n: lerp(4, 9, soft(0.2, 1.7, e)), rise: 1, look: [-0.3, 0.1], z: 1 + 0.05 * e / T, crowd: 1, warm: 0.25 }),
  "26b": (e, T, x) => { const L = x.cues.lights3, i = L.filter((q) => x.t0 + e >= q - 1e-6).length - 1, s = SEA.sea("LIGHTS", e, { lanterns: FP.LANTERNS[26][Math.max(0, i)] }); return G(FP.cam(1 + 0.03 * (e % 0.3667)), s.back + s.mid + s.front + scr(s.light)); },
  "26c": (e, T) => row(e, { water: lerp(0.72, 0.15, soft(0, T, e)), z: 1 + 0.04 * e / T }),
  27: (e, T) => beach(e, { warm: 1, nt: e + 0.35, gap: lerp(60, 14, soft(1.0, 3.2, e)), pose: "kneel", z: 1 + 0.05 * e / T }).svg,
  "28a": (e, T) => { const w = 1 - soft(0.1, 1.0, e); FY.mood("lamp", "sea", 1 - w); return dad(e, { pose: "front", n: lerp(4, 14, soft(0.1, 1.1, e)), rise: 1, lift: soft(0.3, 0.7, e), look: [-0.2, 0.05], z: 1 + 0.03 * e / T, crowd: soft(0, 0.9, e), palms: 0, warm: w }); },
  "28b": (e, T, x) => { const i = Math.min(2, Math.floor(e / (T / 3))); FY.mood("lamp", "sea", 0.4); const S = SH.boats(i, e); return G(FP.cam(1 + 0.05 * (e % (T / 3)) / (T / 3)), S.back + S.mid + S.front + scr(S.light)); },
  "28c": (e, T) => granFace(e, { z: 1 + 0.04 * e / T }),
  29: (e, T) => { FY.mood("lamp", "sea", 0.6); const u = clamp((e - 1.0) / 1.1), fall = (s) => s; return beach(e, { warm: 0.15, nt: 3.6 + e, gap: 14, pose: e < 0.75 ? "takeback" : "fall", u: e < 0.75 ? e / 0.75 : (e - 0.75) / 0.8, sea: u, noDad: e > 1.7, alone: e > 1.6, fall, z: 1.05 }).svg; },
  30: (e, T) => { const l = 1 - soft(1.2, 2.4, e); FY.mood("lamp", "dark", 1 - l); return listen(e, { lamp: l, out: Math.max(0, e - 2.4), ring: e / 7, z: 1 + 0.03 * e / T }); },
  "31a": (e, T) => findIt(e, { u: clamp(e / 1.35), z: 1 + 0.03 * e / T }),
  "31b": (e, T) => hole(e, { dx: 0, dy: lerp(900, 0, soft(0, 0.45, e)), z: 1 + 0.03 * e / T, face: { expr: "dawn" } }),
  32: (e, T) => G(FP.cam(1 + 0.04 * e / T), cordOnLadle(e).svg),
  33: (e, T, x) => { const cut = x.word("L26", "So") - 0.1 - x.t0, stop = x.cues.stops - x.t0, near = e >= cut; return holdIt(e, { stop, face: (t) => ({}), z: near ? 1.35 : 1 + 0.03 * e / cut, at: near ? [560, 860] : [540, 960] }); },
  34: (e, T) => last(e, { z: 1.0 + 0.02 * e / T, push: 0, wave: 0 }),
  35: (e, T) => last(2.667 + e, { z: 1.02, push: soft(0.3, T - 0.5, e), wave: clamp((e - 1.8) / 1.6), clear: { x: 540, w: 0 } }),
};
export function draw(shot, t, x) { resetIds(); const e = t - x.t0; return D[shot](e, x.t1 - x.t0, x); }

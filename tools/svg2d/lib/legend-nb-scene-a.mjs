// Was it like this? (Noppera-bo): SCENES, part A (composer SA): the water and the lane: 1-5, 25, 29, 30a. 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as A from "./legend-nb-scene-a.mjs";      A.draw(shot, t, x) -> svg of the whole picture (t = BOARD seconds, x = the kit of CLIP/board.mjs)
//   One function per framing takes a plain STATE and returns the layers in order: water1(s), sleeve(s), mouth(s), fist(s), laneBack(s), laneFwd(s), handFind(s), bench(s), clappers(s). All numbers in s are seconds since the shot began or 0..1.
//   lit(svg, marks) = light and shadow ON a finished figure only: marks are drawn through the figure's own shape (alpha mask, no blur).
//   Shot 25 = shot 1: water1() with the same camera; frame 0 of both has the same numbers.
// ===================================================================
import * as NB from "./legend-nb-look.mjs";
import * as NP from "./legend-nb-plan.mjs";
import * as WA from "./legend-nb-water.mjs";
import * as ST from "./legend-nb-stall.mjs";
import * as TH from "./legend-nb-things.mjs";
import { act, fistStrip, handFind } from "./folklore/base/people/noppera.mjs";
const { M, E, clamp, lerp, mix, uid } = NB, V = NP.VIEWS, r1 = (v) => Math.round(v * 10) / 10;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (a, b, t) => ease((t - a) / (b - a)), hump = (a, b, t) => Math.sin(Math.PI * clamp((t - a) / (b - a)));
const world = (cam, s) => `<g transform="${cam}">${s}</g>`;

// ---------------------------------------------------------------- light on a figure
export function lit(svg, marks) { if (!svg || !marks) return svg; const g = uid("ft"), m = uid("fm"); return `<g id="${g}">${svg}</g><mask id="${m}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="2320" style="mask-type:alpha"><use href="#${g}"/></mask><g mask="url(#${m})" style="mix-blend-mode:normal">${marks}</g>`; }

// ---------------------------------------------------------------- WATER1: 1 and 25
const W1 = V.WATER1;
export function water1(s) {
  const lamp = { ...W1.lantern, y: W1.lantern.y - 110 * (s.lampUp ?? 0), a: 1 }, w = WA.water("WATER1", s.w, { lamp, wind: 0.3, fog: 0.6 }), rim = { side: 1, col: E.moonRim, a: 0.7 }; let L;
  const A = act("shiro", "WATER1", s.t, { rim, hold: { L: ([x, y]) => (L = TH.lantern({ x, y: y + W1.lantern.r * 1.62, r: W1.lantern.r, hold: [x, y], lit: 1, t: s.w })).svg }, ...s.shiro });
  const B = act("haru", "WATER1", s.t, { rim: { ...rim, side: -1 }, ...s.haru });
  return world(NP.cam(s.z ?? 1, s.at ?? [400, 880]), w.back + A.back + w.mid + B.back + A.front + B.front + w.front + (L?.light ?? "") + w.light);
}
// ---------------------------------------------------------------- SLEEVE: 2 and 4a
export function sleeve(s) {
  const lamp = { ...V.SLEEVE.lantern, a: 1 }, w = WA.water("SLEEVE", s.w, { lamp, wind: 0.5, fog: 0.6 }); let L;
  const A = act("shiro", "SLEEVE", s.t, { rim: { side: 1, col: E.moonRim, a: 0.7 }, hold: { R: ([x, y]) => (L = TH.lantern({ x, y: y + 210, r: lamp.r, hold: [x, y], swing: s.swing ?? 0, lit: 1, t: s.w })).svg }, ...s.shiro });
  const B = act("haru", "SLEEVE", s.t, { rim: { side: -1, col: E.moonRim, a: 0.7 }, ...s.haru });
  return world(NP.cam(s.z ?? 1, s.at ?? [540, 1050], s.d ?? [0, 0], s.rot ?? 0), w.back + A.back + w.mid + B.back + A.front + B.front + w.front + (L?.light ?? "") + w.light);
}
// ---------------------------------------------------------------- MOUTH: 3a, 3b
export function mouth(s) {
  const w = WA.water("MOUTH", s.w, { wind: 0.4, fog: 0.6 }), B = act("haru", "WATER1", s.t, { ...V.MOUTH.heads.haru, body: false, rim: { side: -1, col: E.moonRim, a: 0.7 }, ...s.haru });
  return world(NP.cam(s.z ?? 1, s.at ?? [540, 1240], s.d ?? [0, 0]), w.back + w.mid + B.back + B.front + w.front + w.light);
}
// ---------------------------------------------------------------- FIST: 4b
export function fist(s) {
  const lamp = { x: 850, y: 1160, r: 26, a: 0.9 }, w = WA.water("FIST", s.w, { lamp, wind: 0.6, fog: 0.7 }); let L;
  const A = act("shiro", "FIST", s.t, { hold: { R: ([x, y]) => (L = TH.lantern({ x, y: y + 42, r: 26, hold: [x, y], swing: 16 * Math.sin(s.t * 11), lit: 1, t: s.w })).svg }, ...s.shiro });
  const F = fistStrip({ t: s.t, ...s.fist });
  return world(NP.cam(s.z ?? 1, [400, 1080]), w.back + A.back + w.mid + A.front + w.front + (L?.light ?? "") + F.svg + w.light);
}
// ---------------------------------------------------------------- the lane: 5a, 5b
export function laneBack(s) {
  const l = ST.stall("LANEBACK", s.w, { lamp: 1 }), H = act("haru", "LANEBACK", s.t, s.haru), A = act("shiro", "LANEBACK", s.t, { rim: { side: -1, col: E.moonRim, a: 0.7 }, ...s.shiro });
  return world(NP.cam(s.z ?? 1, [430, 900]), l.back + H.back + H.front + l.mid + A.back + A.front + l.front + l.light);
}
export function laneFwd(s) {
  const l = ST.stall("LANEFWD", s.w, { lamp: 1 }), A = act("shiro", "LANEFWD", s.t, { rim: { side: 1, col: E.lampRim, a: 0.8 }, ...s.shiro }), c = TH.chime({ ...l.at.chime, t: s.w, ...TH.ringing(s.t, s.hits, 0.6), lit: 1 });
  return world(NP.cam(s.z ?? 1, [590, 960]), l.back + c.svg + l.mid + A.back + A.front + l.front + c.light + l.light);
}
// ---------------------------------------------------------------- HANDFIND, BENCH: 29a, 29b
export function handfind(s) { const w = WA.water("HANDFIND", s.w, {}), h = handFind({ t: s.t, T: s.T }); return world(NP.cam(s.z ?? 1, [560, 1050]), w.back + w.mid + h.svg + w.front + w.light); }
export function bench(s) {
  const w = WA.water("BENCH", s.w, { rings: s.rings }), rim = { col: E.moonRim, a: 0.7 }, L = TH.lantern({ ...V.BENCH.lantern, float: true, lit: 0, turn: s.turn, t: s.w });
  const A = act("shiro", "BENCH", s.t, { rim: { ...rim, side: 1 }, ...s.shiro }), B = act("haru", "BENCH", s.t, { rim: { ...rim, side: -1 }, ...s.haru });
  return world(NP.cam(s.z ?? 1, [575, 1000]), w.back + A.back + w.mid + B.back + A.front + B.front + w.front + L.svg + w.light);
}
// ---------------------------------------------------------------- CLAPPERS: 30a
export function clappers(s) {
  const lamp = { ...V.CLAPPERS.lantern, a: 1 }, w = WA.water("CLAPPERS", s.w, { lamp }); let L;
  const G = act("guard", "CLAPPERS", s.t, { hold: { R: ([x, y]) => (L = TH.lantern({ x, y: y + 205, r: lamp.r, hold: [x, y], swing: s.swing ?? 0, lit: 1, t: s.w })).svg }, under: 0.4, ...s.guard });
  const H = act("haru", "CLAPPERS", s.t, { rim: { side: -1, col: E.lampRim, a: 0.8 }, ...s.haru }), A = act("shiro", "CLAPPERS", s.t, { rim: { side: -1, col: E.lampRim, a: 0.8 }, ...s.shiro });
  return world(NP.cam(s.z ?? 1, [600, 830]), w.back + G.back + w.mid + G.front + H.back + A.back + H.front + A.front + w.front + (L?.light ?? "") + w.light);
}

// ================================================================== the shots
const SHOTS = {
  1: (t, x) => water1({ t, w: t + 1, z: 1 + 0.05 * ease(t / 2.4), shiro: { T: { back: 1.6 } } }),
  2: (t, x) => sleeve({ t, w: t + 4, z: 1 + 0.03 * x.u, shiro: { T: { stumble: 0, grab: 0.4, pull: [0.68, 1.05] }, talk: x.talk("L02", x.now) }, haru: { T: { out: 0.22, close: x.cues.grab - x.t0 }, } }),
  "3a": (t, x) => mouth({ t, w: t + 7, z: 1 + 0.03 * x.u, haru: { mouth: 0.9, talk: 0.7 } }),
  "3b": (t, x) => mouth({ t: t + 1.7, w: t + 8.7, z: 1.35 + 0.05 * x.u, haru: { mouth: 0.9, talk: 0.7 } }),
  "4a": (t, x) => sleeve({ t, w: t + 10, shiro: { do: "tear", T: { rip: x.cues.rip - x.t0 } }, haru: { do: "tear", T: { rip: x.cues.rip - x.t0 } } }),
  "4b": (t, x) => fist({ t, w: t + 12, fist: { tight: t } }),
  "5a": (t, x) => laneBack({ t, w: t + 1 }),
  "5b": (t, x) => laneFwd({ t, w: t + 3, hits: [[x.cues.chime5 - x.t0, 0.9]] }),
  25: (t, x) => { const T = { tear: x.cues.tearsAway - x.t0, go: x.cues.tearsAway - x.t0 + 0.25, grab: 0.5, loose: x.cues.tearsAway - x.t0 }; return water1({ t, w: t + 1, shiro: { do: "held", T }, haru: { do: "hold", T, talk: x.talk("L25", x.now) , real: seg(x.cues.realFace - x.t0 - 0.2, x.cues.realFace - x.t0 + 0.2, t) * (1 - seg(x.cues.skinCloses - x.t0, x.cues.skinCloses - x.t0 + 0.25, t)) } }); },
  "29a": (t, x) => handfind({ t, w: t + 3 }),
  "29b": (t, x) => bench({ t, w: t + 6, turn: t * 9, rings: [{ x: 860, y: 1700, t: 6.4 }] }),
  "30a": (t, x) => clappers({ t, w: t + 12, guard: { T: { fall: x.cues.clapFall - x.t0 } } }),
};
export function draw(shot, time, x) { return SHOTS[shot](time - x.t0, { ...x, now: time }); }
void r1; void hump; void M; void mix;

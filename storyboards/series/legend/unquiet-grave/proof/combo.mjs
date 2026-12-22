// The Unquiet Grave: everything TOGETHER at the plan's anchors: set + people + hands + props, one function per framing (design check, 22 Dec 2026). The scene writers start from here.
// Placings that differ from the plan / from the defaults on purpose (DESIGN-CHECK.md): palm.ang in s1 + kiss, the shifts and the order in s12, the stone in s13, far.target in s14, yaw + order in s18B.
// USAGE (repo root): node storyboards/series/legend/unquiet-grave/proof/combo.mjs <outDir> [names, comma list | all]     writes <outDir>/<name>.svg (1080x1920) and prints KB.   then: node out/ug/shot.cjs a.svg a.jpg 540 960
//   every FRAMES.<name>(t, st) returns the inner svg of one frame; full(name, t, st) = the whole <svg> with grade, vignette, grain.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const LIB = process.env.UGLIB ?? "../../../../../tools/svg2d/lib/";
const [UG, UP, YS, UH, PR, RB, RH, HD, BD, HN, CU] = await Promise.all(["legend-ug-look", "legend-ug-plan", "legend-ug-yard", "legend-ug-home", "legend-ug-props", "folklore/cast/rose-body", "folklore/cast/rose-head", "folklore/cast/ug-heads", "folklore/cast/ug-bodies", "folklore/cast/ug-hands", "folklore/cast/ug-closeups"].map((f) => import(new URL(LIB + f + ".mjs", import.meta.url))));
const V = UP.VIEWS, { yard } = YS;

// ---------- people. tom / nell / rose -> { under: all but the hands, hands, handsUnder, head, body }
const pack = (h, b) => ({ under: h.back + b.back + b.front + h.front, handsUnder: b.handsUnder ?? "", hands: b.hands, head: h.at, body: b.at, holes: b.holes });
const living = (bodyFn, headFn) => (pose, a, st = {}, hd = {}) => {
  let b = bodyFn(pose, { ...a, ...st }); if (!b.at.headAt) return pack({ back: "", front: "", at: {} }, b);   // sleeveSide, holdHand: no head in the picture
  const h = headFn({ ...b.at.headAt, t: st.t, seed: 3, ...hd });
  if (st.onMouth) b = bodyFn(pose, { ...a, ...st, near: { ...(st.near ?? {}), target: h.at.mouth } });   // his / her hand lies on the own mouth
  return pack(h, b);
};
const tom = living(BD.tomBody, HD.tomHead), nell = living(BD.nellBody, HD.nellHead);
const rose = (pose, a, st = {}, hd = {}) => { const b = RB.roseBody(pose, { ...a, ...st }); return pack(RH.roseHead({ stage: st.stage ?? 2, t: st.t, ...b.at.headAt, ...hd }), b); };
const all = (p) => p.under + p.handsUnder + p.hands;
const lamp = (ring, w, t, o = {}) => { const l = PR.lantern({ x: ring[0] ?? ring.x, y: (ring[1] ?? ring.y) + 0.92 * w, w, t, ...o }); return l; };   // hangs from a ring point; .glow goes BEHIND the one who holds it, else it dulls the face
const withLamp = (N, w, t, hands = N.hands) => { const l = lamp(N.body.lantern, w, t); return l.glow + N.under + N.handsUnder + l.svg + hands; };
const prop = (p) => p.glow + p.svg;

const a0 = V.BEDTOP.at;
// ---------- the framings
export const FRAMES = {
  s1(t = 0.3, { palm = { ang: -160 } } = {}) { UG.mood("tender"); const Y = yard("SIDE", t), T = tom("lieGrave", V.SIDE.at.t, { t }, { expr: "weep", tears: 0.6 });
    const R = rose("grave", V.SIDE.at.r, { t, stage: 1, reach: 1, near: { mouth: T.head.mouth, ...palm } }, { expr: "hurtSmile", hair: { mode: "lie" } });
    return Y.back + all(T) + all(R) + Y.front + Y.over; },
  s4(t = 1) { UG.mood("tender"); const Y = yard("TWO", t), T = tom("lieGrave", V.TWO.at.t, { t }, { expr: "worried", talk: 0.4 });
    const R = rose("grave", V.TWO.at.r, { t, stage: 1, reach: 0 }, { expr: "lieSmile", cheek: 1, strand: 0.6, hair: { mode: "lie" } });
    return Y.back + all(T) + all(R) + Y.front + Y.over; },
  s5(t = 1) { UG.mood("tender"); const Y = yard("CUT", t), R = rose("inEarth", V.CUT.at.r, { t, stage: 1 }, { expr: "hurtSmile", cheek: 1, strand: 1 });
    const T = tom("lieCut", V.CUT.at.t, { t, stroke: 0.4 }, { expr: "happy" });
    return Y.back + all(R) + all(T) + Y.front + Y.over; },
  kiss(t = 1, { night = 1, out = 0, hand = 1, stage = 1, lean = 1, palm = { ang: -155 } } = {}) { UG.mood(night === 1 ? "tender" : "cold"); const Y = yard("KISS", t, { night }), T = tom("kissBust", V.KISS.at.t, { t, up: night === 1 ? 0 : 1, lean }, { expr: "kiss" });
    const R = rose("kiss", V.KISS.at.r, { t, stage, out, hand, near: { mouth: T.head.mouth, ...palm } }, { expr: stage === 1 ? "serious" : "hungry", cheek: 1, strand: 1, ...(night === 1 ? { hair: { mode: "lie" } } : {}) });
    return Y.back + T.under + T.hands + all(R) + Y.front + Y.over; },
  s6: (t) => FRAMES.kiss(t),
  s9B: (t) => FRAMES.kiss(t, { night: 3, out: 1, hand: 0.45, stage: 2 }),
  s8(t = 1) { UG.mood("cold"); const Y = yard("UNDER", t, { jump: 0.4 }), h = RH.roseHead({ ...V.UNDER.at.r, t, stage: 2, expr: "hungry", cheek: 1, temple: 1, hair: { mode: "sun" } });
    return Y.back + h.back + h.front + Y.front + Y.over; },
  s11(t = 1) { UG.mood("cold"); const a = V.NELL.at, N = nell("lantern", a.n, { t, u: 1 }, { expr: "brave", look: [-0.7, -0.4] }), Y = yard("NELL", t);
    const R = rose("backBust", a.r, { t, stage: 2, coat: 1, rim: UG.E.rim });
    return Y.back + withLamp(N, a.lantern.w, t) + all(R) + Y.front + Y.over; },
  s12(t = 1, { dt = 0, dr = 0, dn = 0, over = true } = {}) { UG.mood("cold"); const a = V.BEAMS.at, Y = yard("BEAMS", t), N = nell("lanternSide", { ...a.n, x: a.n.x + dn }, { t, u: 1 }, { expr: "brave" }), R = rose("beamStand", { ...a.r, x: a.r.x + dr }, { t, stage: 2, coat: 1, lit: 1, rim: UG.E.rim }, { expr: "hungry", cheek: 1, holeLit: 1 }), T = tom("stand", { ...a.t, x: a.t.x + dt }, { t }, { expr: "blank" });
    const NL = withLamp(N, a.lantern.w, t); return Y.back + (over ? all(R) + NL : NL + all(R)) + all(T) + Y.front + Y.over; },
  s13(t = 1, { stand = true } = {}) { UG.mood("cold"); const a = V.SLEEVE.at, Y = yard("SLEEVE", t), T = tom("sleeveSide", a.tShoulder, { t, pull: 0.5 }), sl = T.body.sleeve, p = [sl[0] ?? sl.x, sl[1] ?? sl.y];
    const R = rose("small", a.r, { t, stage: 2, coat: 1, rim: UG.E.rim }, { yaw: -20, roll: 16, expr: "listen", cheek: 1 }), N = nell("holdSleeve", a.n, { t, near: { target: [p[0] + 8, p[1] + 28] }, far: { target: [p[0] - 6, p[1] - 30] } }, { expr: "tearHeld" });
    return Y.back + all(R) + (stand ? YS.stone({ x: a.lantern.x, y: 1840, w: 300, h: 380, seed: 4 }) : "") + lampAt(a.lantern, t) + N.under + T.under + T.hands + N.handsUnder + N.hands + Y.front + Y.over; },
  s14(t = 1, st = { far: { target: [590, 1330], by: "palm" } }) { UG.mood("cold"); const a = V.GATE.at, Y = yard("GATE", t, { gate: 1 }), N = nell("atGate", a.n, { t, u: 0 }, { expr: "urgent" }), T = tom("gate", a.t, { t, u: 1, down: 0.4, ...st }, { expr: "ashamed" });
    return Y.back + withLamp(N, a.lantern.w, t, "") + Y.mid + N.hands + all(T) + Y.front + Y.over; },
  s16(t = 1) { UG.mood("cold"); const Y = yard("STONETOP", t); return Y.back + CU.stoneTop({ t, chop: 0.62, spray: 0.4 }).svg + Y.front + Y.over; },
  s16B(t = 1) { UG.mood("cold"); const Y = yard("ONIONEYES", t); return Y.back + all(tom("faceBust", V.ONIONEYES.at.t, { t, lean: 3 }, { expr: "onion", tears: 0.7, tearCol: "milk" })) + Y.front + Y.over; },
  s18A(t = 1, { v = 0.6, expr = "monster" } = {}) { UG.mood("cold"); const a = V.LOW.at, Y = yard("LOW", t), R = rose("low", a.r0, { t, stage: 3, v, to: a.r1, rim: UG.E.moonRim }, { expr, hair: { mode: "curtains" }, rim: 1 });
    const H = HN.tomHand("shake", { x: a.handT.x, y: a.handT.y, k: 380, ang: -80 }), S = CU.sleeve({ from: [60, 2050], via: [130, 1830], to: [a.handT.x, a.handT.y], k: 380, who: "tom" });
    return Y.back + all(R) + Y.front + H.svg + (S.svg ?? S) + Y.over; },
  s18B(t = 1, { pull = 0.4, phase = 0.6, yaw = -45, over = true } = {}) { UG.mood("cold"); const a = V.CRAWL.at, Y = yard("CRAWL", t, { foot: pull }), R = rose("hook", a.r, { t, stage: 3, pull, rim: UG.E.moonRim }, { expr: "monster", rim: 1, yaw }), T = tom("crawl", a.t, { t, phase, lift: 0.6 }, { expr: "fright" });
    return Y.back + (over ? all(T) + all(R) : all(R) + all(T)) + Y.front + Y.over; },
  s20(t = 1, { night = 2 } = {}) { UG.mood("lamp"); const a = V.SUPPER.at, spot = night === 1 ? a.gateR : a.gardenR, out = night === 3 ? "" : all(rose("garden", spot, { t, stage: 3 }, { expr: "monster" }));
    const H = UH.home("SUPPER", t, { night, out, bread: 0 }), T = tom("supper", a.t, { t, spoon: 0, bread: 1 }, { expr: "happy", look: [0.6, 0] }), N = nell("supper", a.n, { t, spoon: 0.3, bread: 0 }, { expr: "eatLaugh", look: [-0.6, 0] });
    const g = T.body.far.grip, sp = (p) => PR.spoon({ x: p[0], y: p[1], w: 110, ang: -30 }).svg;
    return H.back + T.under + N.under + H.front + T.handsUnder + N.handsUnder + PR.bread({ x: g[0], y: g[1], w: 90, slice: true }).svg + T.hands + N.hands + H.over; },
  bedside(t = 1, { shot = 22, hair = { mode: "hang", len: 1.6 }, expr = "sad" } = {}) { UG.mood("bed"); const a = V.BEDSIDE.at, back = shot === 22, H = UH.home("BEDSIDE", t);
    const R = back ? rose("bedBack", a.rBack, { t, stage: 3, lit: 1, rim: UG.E.moonRim }, { hair }) : rose("bedTurn", a.r, { t, stage: 3, u: 1, rim: UG.E.moonRim }, { expr });
    const T = tom("bedSit", a.t, { t, clap: 1, onMouth: 1 }, { expr: "hush", look: [0.7, 0] }), C = PR.candle({ x: a.candle.x, y: a.candle.y, h: H.at.candleFoot.y - a.candle.y, t });
    return H.back + all(R) + T.under + H.mid + T.handsUnder + T.hands + H.front + prop(C) + H.over; },
  s22: (t) => FRAMES.bedside(t), s23: (t) => FRAMES.bedside(t, { shot: 23 }),
  bedtop(t = 1, { shot = 25, nh = [a0.nHand.x, a0.nHand.y], dn = 0 } = {}) { UG.mood("lantern"); const a = V.BEDTOP.at, wake = shot === 28, H = UH.home("BEDTOP", t, { people: "two" }), clay = wake ? 1 : 0.85;
    const T = tom("bedTop", a.t, { t, clay, u: wake ? 1 : 0 }, { expr: wake ? "clayLook" : "sleep", clay, ...(wake ? { look: [1, 0.2] } : {}) }), R = rose("bedTop", a.r, { t, stage: 3 }, { expr: "calm", shut: wake ? 0 : 1, look: [1, 0.2], hair: { mode: "pillow" } });
    const N = nell("kneelTop", { ...a.n, x: a.n.x + dn }, { t, near: { target: nh } }, { expr: wake ? "frozen" : "dread" });
    return H.back + T.under + R.under + H.mid + R.handsUnder + R.hands + T.handsUnder + T.hands + all(N) + lampAt(a.lantern, t) + H.over; },
  s25: (t) => FRAMES.bedtop(t), s28: (t) => FRAMES.bedtop(t, { shot: 28 }),
  s27(t = 1) { UG.mood("lantern"); const H = UH.home("HANDS", t); return H.back + CU.handsOnQuilt({ t, clay: 0.8, hole: 1 }).svg + H.mid + H.front + H.over; },
};
function lampAt(a, t, o) { return prop(PR.lantern({ x: a.x, y: a.y, w: a.w, t, ...o })); }   // the plan's lantern anchor = its glass centre
export function full(name, t = 1, st) { UG.resetIds(); const s = FRAMES[name](t, st); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${UG.defs()}${s}${UG.grade()}${UG.vignette()}${UG.grain()}</svg>`; }
export const NAMES = ["s1", "s4", "s5", "s6", "s8", "s9B", "s11", "s12", "s13", "s14", "s16", "s16B", "s18A", "s18B", "s20", "s22", "s23", "s25", "s27", "s28"];
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , out = ".", which = "all"] = process.argv;
  for (const nm of which === "all" ? NAMES : which.split(",")) try { const s = full(nm, nm === "s1" ? 0.3 : 1); fs.writeFileSync(path.join(out, nm + ".svg"), s); console.log(nm, (s.length / 1024).toFixed(0) + " KB", /NaN|undefined/.test(s) ? "NaN/undefined!" : ""); } catch (e) { console.log(nm, "ERR", e.stack.split("\n").slice(0, 3).join(" | ")); }
}

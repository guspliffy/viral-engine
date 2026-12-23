// Don't take the cross (Santa Compana): COMBO, every framing with all parts standing together. C1 (the one design check), 23 Dec 2026. THE SCENE WRITERS START FROM THIS FILE.
// ============================== USAGE ==============================
//   import { STATES, open, close } from ".../proof/combo.mjs";      const svg = STATES.FRONT1(t, o)      a whole <svg>, pure function of (t, o). t = seconds of the SHOT, o = the state 0..1 (every function names its own), o.cam = SP.cam numbers
//   node storyboards/series/legend/santa-compana/proof/combo.mjs <outdir> [STATE[:{json of o, "t": s}] ...]      writes <outdir>/<STATE>.svg (default: all) and prints KB and ms.   Picture: node /tmp/shot.cjs <abs.svg> <out.png> 1080 1920
//   DRAW ORDER   lane:    L.back -> chalk -> dead.back -> L.mid -> people -> dead.front -> the near hand and the cross (A5) -> L.front -> boneLight / warmHands -> L.light
//                kitchen: R.back -> people behind the table -> R.table -> things and hands -> R.front -> R.light        bedroom: R.back -> the lying one / the dead -> R.front -> people -> R.fore -> R.light
//                then close(): one <g SP.cam> round everything, SC.grade -> SC.vignette -> SC.grain
//   Rules learned while putting it together stand as NOTE lines at the state they belong to; the table "Numbers that worked" is in design/DESIGN-CHECK.md.
// ===================================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as SC from "../../../../../tools/svg2d/lib/legend-sc-look.mjs";
import * as SP from "../../../../../tools/svg2d/lib/legend-sc-plan.mjs";
import { lane, chalkIn, chalkLine, boneLight, warmHands } from "../../../../../tools/svg2d/lib/legend-sc-lane.mjs";
import * as SH from "../../../../../tools/svg2d/lib/legend-sc-house.mjs";
import * as PR from "../../../../../tools/svg2d/lib/legend-sc-props.mjs";
import * as DD from "../../../../../tools/svg2d/lib/folklore/cast/shroud.mjs";
import * as CU from "../../../../../tools/svg2d/lib/folklore/cast/sc-closeups.mjs";
import { handAt, cuff, crossK } from "../../../../../tools/svg2d/lib/folklore/cast/sc-hands.mjs";
import { HEADS, blinkAt, soupSink } from "../../../../../tools/svg2d/lib/folklore/cast/sc-heads.mjs";
import { resetIds } from "../../../../../tools/svg2d/lib/folklore/base/figure.mjs";
import { SC_PEOPLE } from "../../../../../tools/svg2d/lib/folklore/base/people/santa-compana.mjs";
import { stage } from "../../../../../tools/svg2d/lib/folklore/base/people/santa-compana-moves.mjs";
const V = SP.VIEWS, { clamp, lerp } = SC, u = (v) => () => v, STEP = 0.62;
export const ease = (a, b, t) => { const v = clamp((t - a) / (b - a)); return v * v * (3 - 2 * v); };

// ---------- one frame
export function open(...mood) { SC.resetIds(); resetIds(); SC.mood(...mood); }
export const close = (s, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${SC.defs()}<g transform="${SP.cam(o.cam)}">${s}</g>${SC.grade()}${SC.vignette()}${SC.grain(o.grain ?? 3)}</svg>`;
// the cast and its stages are made once, on first use
const cast = {}, person = (n, shoes = false) => (cast[n + shoes] ??= SC_PEOPLE[n](shoes ? { shoes: true } : {}));
const stages = new Map(), on = (key, make) => { if (!stages.has(key)) stages.set(key, make()); return stages.get(key); };
const rim = (side, col = "rim") => ({ rim: { col, side } });
const wood = (o = {}) => (g) => PR.cross({ x: g.x, y: g.y, h: g.h, ang: g.ang, wax: 0.7, t: g.t, ...o }).svg;
const at = (key, name, o, anchor, q) => on(key, () => stage(name, o, anchor, q));

// ---------- FRONT: 1, 28, 29, 30 (one camera)
// the near arm of the carrier: cross straight at us, A5's fist and sleeve. push 0..1: the cross comes at us (its own scale 1 -> 1.16)
function crossAtUs(who, shoulder, { push = 0, grey = 1, wax = 1, cuffWax = 0.3, x, y, h, ang } = {}) {
  const c = V.FRONT.cross, hh = (h ?? c.h) * lerp(1, 1.16, push), C = PR.cross({ x: x ?? c.at[0], y: (y ?? c.at[1]) + 40 * push, h: hh, ang: ang ?? c.lean, near: 1, wax });
  const H = handAt(who, "holdUs", { grip: C.at.grip, by: "grip", k: crossK(hh) * 1.2, ang: -8, side: 1, grey }), w = H.at.wrist;
  return H.under + cuff({ who, from: shoulder, via: [lerp(shoulder[0], w[0], 0.45) - 70, lerp(shoulder[1], w[1], 0.62)], to: w, k: 400, wax: cuffWax }).svg + C.svg + H.over;
}
const frontLights = (D, t, L, warm) => L.front + boneLight(D.at.flames.map(([x, y]) => [x, y, 1]), { t }) + (warm ? warmHands(warm, 210, { t }) : "") + L.light;
export const STATES = {
  // shot 1. o: push 0..1, tilt (deg of the big face)
  FRONT1(t, o = {}) {
    open("night"); const F = V.FRONT, L = lane("FRONT", t), wk = Math.min(1, t / 0.35), tilt = o.tilt ?? lerp(-14, 10, ease(0.4, 0.9, t)), D = DD.lane({ t, view: "FRONT", walk: wk, big: { tilt }, hands: { u: o.hands ?? ease(1.2, 1.7, t) } });
    const boy = at("F1", "carryCross", { a: person("boy"), cross: false, state: u({ grey: 1, mud: 0.8, ...rim("both") }) }, F.boy, { feetY: F.feetY, hide: { R: true } }).draw(t);
    return close(L.back + D.back + L.mid + boy.svg + D.front + crossAtUs("boy", boy.at.boy.shoulderR, { push: o.push ?? 0 }) + frontLights(D, t, L, [500, 1500]), o);
  },
  // shot 28: the other way round. o: reach 0..1 (his open hand)
  FRONT28(t, o = {}) {
    open("night"); const F = V.FRONT, L = lane("FRONT", t), D = DD.lane({ t, view: "FRONT", stop: 0, empty: { at: [330, 990], h: 262, u: 1 }, hands: { u: 1 } });
    const girl = at("F28", "carryCross", { a: person("girl"), cross: false, state: u({ grey: 1, mud: 0.8, ...rim("both") }) }, F.girl28, { feetY: F.feetY, hide: { R: true } }).draw(t);
    return close(L.back + D.back + L.mid + girl.svg + D.front + crossAtUs("girl", girl.at.girl.shoulderR, { cuffWax: 1 }) + CU.reachIn({ t, u: o.reach ?? 1 }).svg + frontLights(D, t, L, [500, 1500]), o);
  },
  // shot 29. o: u 0..1 of the swap, from "girl" | "boy", age 0..3, year, season
  FRONT29(t, o = {}) {
    open("night"); const L = lane("FRONT", t, { year: o.year ?? 0, season: o.season }), D = DD.lane({ t, view: "FRONT" });
    return close(L.back + D.back + L.mid + CU.swap({ t, u: o.u ?? 0.5, from: o.from ?? "girl", age: o.age ?? 0, ageTo: o.ageTo }).svg + frontLights(D, t, L, V.FRONT.hands29.cross), o);
  },
  // shot 30 A. o: over 0..1 (his hand goes to hers)
  OLD30A(t, o = {}) {
    open("night"); const P = V.FRONT.old, L = lane("FRONT", t, { year: 60, season: "snow", snow: 1 }), D = DD.lane({ t, view: "FRONT", big: { x: P.bigFace[0], y: P.bigFace[1], k: P.bigFace[2], tilt: 0 } }), grip = [548, 1320];
    const her = at("30g", "oldGive", { a: person("oldgirl"), cross: wood({ worn: 1, wax: 0.3 }), state: u({ grey: 1, wax: 0.6, snow: 0.8, ...rim("left") }) }, P.girl, { grip }).draw(t), him = at("30b" + (o.over ?? 0), "oldTake", { a: person("oldboy"), over: u(o.over ?? 0), state: u({ snow: 0.8, ...rim("right") }) }, P.boy, { grip }).draw(t);
    return close(L.back + D.back + L.mid + him.svg + her.svg + frontLights(D, t, L, grip), o);
  },
  // shot 30 B. o: u (his hand closes over hers), stroke, pink
  OLD30B(t, o = {}) {
    open("night"); const L = lane("FRONT", t, { year: 60, season: "snow", snow: 1 }), D = DD.lane({ t, view: "FRONT" }), H = CU.oldHands({ t, u: o.u ?? 1, stroke: o.stroke ?? 0, pinkShe: o.pink ?? 0.3, greyHe: o.pink ?? 0.3 });
    return close(`<g transform="${SP.cam({ z: 1.35, at: [540, 820] })}">${L.back}${D.back}</g><rect x="-60" y="-60" width="1200" height="2040" fill="${SC.M.sky}" opacity=".45"/>` + H.svg + L.front + warmHands([540, 1170], 330, { t }) + L.light, o);
  },
  // ---------- EAR 2. o: y (it comes down 640 -> 830), suck, blow, drop 0..1, land 0..1
  EAR(t, o = {}) {
    open("night"); const E = V.EAR, L = lane("EAR", t), D = DD.lane({ t, view: "EAR", big: { y: o.y ?? 830, ...(o.suck === undefined ? {} : { suck: o.suck, blow: o.blow ?? 0 }), slide: o.slide ?? 0 }, drip: { u: o.drop ?? 0.7, to: E.drop[1] } });
    const boy = at("EAR", "carryCross", { a: person("boy"), cross: false, state: u({ grey: 1, ...rim("right") }) }, E.boy, { hide: { R: true, L: true } }).draw(t), arm = cuff({ who: "boy", from: [70, 1500], via: [150, 1650], to: [560, 1720], k: 600, wax: o.land ? 1 : 0, land: o.land ?? 1, waxAt: [0.5, 0] });
    return close(L.back + D.back + L.mid + boy.svg + arm.svg + D.front + L.front + boneLight([[D.at.tip[0], D.at.tip[1], 1.6]], { t }) + L.light, o);
  },
  // ---------- SIDE 3. o: walk (steps), u (the dead run round), squeeze
  SIDE(t, o = {}) {
    open("night"); const S = V.SIDE, L = lane("SIDE", t), D = DD.flow({ t, view: "SIDE", walk: o.walk ?? t / STEP, u: o.u ?? 1 });
    const boy = at("SIDEb", "carryCross", { a: person("boy"), cross: wood(), phase: u(2), state: u({ grey: 1, mud: 0.8, wax: 0.8, ...rim("left") }) }, S.boy, { feetY: S.feetY, grip: [515, 1225] }).draw(t), girl = at("SIDEg", "handsBehind", { a: person("girl"), squeeze: u(1), state: (q) => ({ face: { expr: "holdBreath", look: [-0.7, 0], blink: blinkAt(q, 2) }, ...rim("left") }) }, S.girl, { feetY: S.feetY }).draw(t);
    return close(L.back + D.back + chalkIn("SIDE") + L.mid + girl.svg + boy.svg + D.front + L.front + boneLight(D.at.flames.map(([x, y]) => [x, y, 1]), { t }) + L.light, o);
  },
  // ---------- SNIFF 4. o: sniff, talk, run 0..1 (the chalk runs)
  SNIFF(t, o = {}) {
    open("night"); const S = V.SNIFF, L = lane("SNIFF", t), D = DD.wall({ t, x: S.wall, side: S.deadSide, bottom: 1690, faces: S.faces.map(([x, y, k, yaw], i) => ({ x, y, k, yaw, kind: [1, 0, 3][i], sniff: o.sniff ?? 0.8, talk: o.talk ?? 0 })) });
    const girl = at("SNIFF", "handsBehind", { a: person("girl"), squeeze: u(1), state: u({ face: { expr: "holdBreath", look: [-0.8, 0.1] }, ...rim("left") }) }, S.girl).draw(t);
    return close(L.back + chalkIn("SNIFF", { runs: [{ at: 0.55, u: o.run ?? 0.6 }] }) + D.back + L.mid + girl.svg + L.front + L.light, o);
  },
  // ---------- EVENING 5: o: reach, step (the row of feet takes one step)
  EVE5(t, o = {}) {
    open("evening"); const S = V.EVENING, L = lane("EVENING", t), feet = DD.feetRow({ ...S.feetRow, h: 90, step: o.step ?? 0 }), grip = [560, 1215];
    const boy = at("E5b" + (o.reach ?? 1), "takes", { a: person("boy", true), reach: u(o.reach ?? 1), close: u(0.2), sack: true, state: u({ face: { expr: "kind" } }) }, S.boy, { feetY: S.feetY, grip: [585, 1255] }).draw(t), man = at("E5m", "offer", { a: person("man"), cross: wood(), state: u({ grey: 1, mud: 0.7, wax: 0.3 }) }, S.man, { feetY: S.feetY, grip }).draw(t);
    return close(L.back + feet.back + L.mid + boy.svg + man.svg + L.front + L.light, o);
  },
  // shot 6. o: rise 0..1, n (evening -> night)
  EVE6(t, o = {}) {
    open("evening", "night", o.n ?? 0.4); const S = V.EVENING, L = lane("EVENING", t), top = L.at("gate.topLine"), D = DD.rise({ t, over: top, u: o.rise ?? 1 }), feet = DD.feetRow({ ...S.feetRow, h: 90 });
    const boy = at("E6b", "takes", { a: person("boy", true), cross: wood(), reach: u(1), close: u(1), asleep: u(1), sack: true, state: u({ grey: 1 }) }, S.boy, { feetY: S.feetY, grip: [585, 1255] }).draw(t), man = at("E6m", "offer", { a: person("man"), cross: false, open: u(1), look: u(1), state: u({ mud: 0.7, face: { expr: "empty", look: [0, 0.6] } }) }, S.man, { feetY: S.feetY }).draw(t);
    return close(L.back + feet.back + L.mid + D.back + boy.svg + man.svg + D.front + L.front + L.light, o);
  },
  // ---------- WALK 9 B. o: walk (steps)
  WALKB(t, o = {}) {
    open("night"); const S = V.WALK, wk = o.walk ?? t / STEP, L = lane("WALK", t, { walk: wk * 90 }), D = DD.flow({ t, view: "WALK", walk: wk });
    const boy = at("WALK", "carryCross", { a: person("boy"), cross: wood(), phase: (q) => q / STEP, travel: false, state: u({ grey: 1, thin: 0.6, wax: 0.6, ...rim("left") }) }, S.boy, { grip: [S.cross[0] - 60, S.cross[1] + 60] }).draw(t);
    return close(L.back + D.back + L.mid + boy.svg + D.front + L.front + boneLight(D.at.flames.map(([x, y]) => [x, y, 1]), { t }) + L.light, o);
  },
  // ---------- SHOULDER 19. o: up 0..1 (her hand)
  SHOULDER(t, o = {}) {
    open("night"); const S = V.SHOULDER, L = lane("SHOULDER", t, { stops: [[0, 99]] }), D = DD.lane({ t, view: "SHOULDER", stop: 0, hands: null });
    const boy = at("SHb", "carryCross", { a: person("boy"), cross: wood(), state: u({ grey: 1, wax: 0.6, ...rim("both") }) }, S.boy, { grip: [450, 1260] }).draw(0), girl = at("SHg" + (o.up ?? 1), "fromBehind", { a: person("girl"), up: u(o.up ?? 1), state: u(rim("left")) }, S.girl, { grip: S.hand }).draw(t);
    return close(L.back + D.back + L.mid + boy.svg + D.front + L.front + boneLight(D.at.flames.map(([x, y]) => [x, y, 1]), { t }) + girl.svg + L.light, o);
  },
  // ---------- GRAB 20, 21 A. o: u (grabHand 0..1), turn, sleeve 0..1, pull
  GRAB20: (t, o = {}) => grab(t, { u: 0.55, turn: 0, sleeve: 0, pull: 0, stop: 0, ...o }),
  GRAB21A: (t, o = {}) => grab(t, { u: 1, turn: 1, sleeve: 1, pull: 1, ...o }),
  // ---------- HEEL 21 B-D. o: gap 230 | 110 | 50, sky 0..1
  HEEL(t, o = {}) {
    const n = o.sky ?? 0.3; open("night", "dawn", n); const L = lane("HEEL", t, { u: n });
    return close(L.back + chalkIn("HEEL") + CU.heelFoot({ t, gap: o.gap ?? 110, tremble: 0.7, ridge: o.ridge ?? 0.7 }).svg + L.mid + L.front + L.light, o);
  },
  // ---------- DAWN 22. o: sink, lie, mist, open 0..1
  DAWN(t, o = {}) {
    open("dawn"); const S = V.DAWN, L = lane("DAWN", t), D = DD.empty({ t, u: o.sink ?? 1, lie: o.lie ?? 1, mist: o.mist ?? 0.15, ground: S.cloth });
    const girl = at("DAWN", "lookHand", { a: person("girl"), state: u({ mud: 0.4, ...rim("right", "rimDawn") }) }, S.girl, { feetY: S.feetY, grip: S.hand }).draw(t);
    return close(L.back + D.back + chalkIn("DAWN") + L.mid + girl.svg + L.front + L.light, o);
  },
  // ---------- HUG 23 B. o: s (seconds of the move)
  HUGB(t, o = {}) {
    open("dawn"); const L = lane("HUG.B", t), q = at("HUGB", "flyHug", { a: person("girl"), b: person("boy"), state: u({ mud: 0.4 }), stateB: u({ mud: 0.8 }) }, V.HUG.B.boy, { who: 1 }).draw(o.s ?? 0.8);
    return close(L.back + L.mid + q.svg + L.front + L.light, o);
  },
  // ---------- TABLE 7 A, 24 A
  TABLE7A(t, o = {}) {
    open(...SH.moodOf("TABLE", {})); const S = V.TABLE, R = SH.kitchen("TABLE", t, { lines: 10 });
    const boy = at("T7b", "table", { a: person("boy"), sit: "talk", state: u({ grey: 0.75, face: { expr: "sleepSmile" } }) }, S.boy, { t0: 2 }).draw(2 + t), girl = at("T7g", "table", { a: person("girl"), sit: "talk", state: u({ face: { expr: "worried", look: [-0.8, 0] } }) }, S.girl, { t0: 2 }).draw(2 + t);
    return close(R.back + boy.svg + girl.svg + R.table + R.front + R.light, o);
  },
  TABLE24A(t, o = {}) {
    const q = { light: "gold", tower: 6, flour: true }; open(...SH.moodOf("TABLE", q)); const S = V.TABLE, R = SH.kitchen("TABLE", t, q);
    const boy = at("T24b", "eat", { a: person("boy"), state: u({ face: { expr: "laugh" } }) }, S.boy, { t0: 2 }).draw(2 + t), girl = at("T24g", "table", { a: person("girl"), sit: "talk", state: u({ grey: 0.1, face: { expr: "laugh", look: [-0.7, 0] } }) }, S.girl, { t0: 2 }).draw(2 + t);
    return close(R.back + boy.svg + girl.svg + R.table + R.front + R.light, o);
  },
  // ---------- SOUPB 8. o: u 0..1 of the soup move
  SOUPB(t, o = {}) {
    open(...SH.moodOf("SOUPB", {})); const S = V.SOUPB, R = SH.kitchen("SOUPB", t), v = o.u ?? 0.3, q = soupSink(v, { sink: S.sink, grey0: 0.75 }), m = CU.soupMove(v), B = CU.soupBowl({ who: "boy", t, swell: m.swell, rings: m.rings, drips: m.drips }), [x, y, k, yaw] = S.face;
    const boy = at("SB", "table", { a: person("boy"), sit: "talk", state: u({ grey: 0.75 }) }, S.face, { t0: 2 }), h = HEADS.boy({ x, y: y + q.dy, k, yaw, seed: 1, t, ...q.head });
    void boy; return close(R.back + h.back + h.front + R.table + B.back + B.front + R.front + R.light, o);
  },
  // ---------- BED 11. o: earth 0..1, smile 0..1
  BED(t, o = {}) {
    open(...SH.moodOf("BED", {})); const S = V.BED, R = SH.bedroom("BED", t, { earth: o.earth ?? 0.6, breath: 0.5 + 0.5 * Math.sin(t * 2) }), h = HEADS.boy({ x: S.boy[0], y: S.boy[1], k: S.boy[2], yaw: S.boy[3], roll: -62, grey: 0.5, expr: "asleep", seed: 1, t });
    const girl = at("BED", "bedEdge", { a: person("girl"), up: false, state: u({ face: { expr: "relief", look: [-0.8, 0.3] } }) }, S.girl, { t0: 3 }).draw(3);
    return close(R.back + h.back + h.front + R.front + girl.svg + CU.chalkFist({ t, at: [690, 1130], k: 285, lap: false }).svg + R.fore + R.light, o);
  },
  // ---------- PULL 12. o: off 0..1 (the blanket), u (his fingers close)
  PULL(t, o = {}) {
    open(...SH.moodOf("PULL", {})); const S = V.PULL, R = SH.bedroom("PULL", t, { u: o.off ?? 0.7, earth: 1 }), h = HEADS.boy({ x: S.chin[0], y: S.chin[1] - 190, k: 400, yaw: 0, roll: -4, grey: 0.5, expr: "asleep", seed: 1, t });
    return close(R.back + h.back + CU.pullHands({ t, u: o.u ?? 0.7 }).svg + h.front + R.front + R.fore + R.light, o);
  },
  // ---------- WINDOW 13. o: s (seconds since the first face), open 0..1, bend, cracks
  WINDOW(t, o = {}) {
    open(...SH.moodOf("WINDOW", {})); const S = V.WINDOW, bend = o.bend ?? 0.8, R = SH.bedroom("WINDOW", t, { bend, cracks: o.cracks ?? 0.7, tracks: 1 }), D = DD.window({ t: o.s ?? 2.4, t0: 0, panes: S.frame, hero: { x: S.hero[0], y: S.hero[1], k: S.hero[2], u: o.open ?? 1 }, bend, clip: false });
    const girl = at("WIN", "stand", { a: person("girl"), state: u(rim("both")) }, S.girl).draw(t), id = SC.uid("pn");
    return close(R.back + `<clipPath id="${id}"><path d="${R.at("panes")}"/></clipPath><g clip-path="url(#${id})">${D.back}</g>` + R.front + girl.svg + R.fore + R.light, o);
  },
  // ---------- POUR 14. o: u (the cloth), draw (her circle)
  POUR(t, o = {}) {
    open("candle", "night", 0.6); const S = V.POUR, R = SH.bedroom("POUR", t), D = DD.pour({ t, from: S.window, u: o.u ?? 1, circle: S.circle });
    const boy = at("PRb", "carryCross", { a: person("boy"), both: true, cross: wood({ earth: 0.6 }), phase: u(1.4), state: u({ grey: 1, ...rim("right") }) }, S.boy).draw(t), girl = at("PRg", "drawCircle", { a: person("girl"), u: u(o.draw ?? 0.85), from: -150, state: u({ mud: 0.1, ...rim("both") }) }, S.girl).draw(t);
    return close(R.back + D.back + R.front + boy.svg + chalkLine({ ...S.circle, u: o.draw ?? 0.85, a0: 60, wet: false }) + girl.svg + R.fore + R.light, o);
  },
  // ---------- GLASSAIR 15. o: hand 0..1, slide px, out (she breathes out)
  GLASSAIR(t, o = {}) {
    open("candle", "night", 0.6); const S = V.GLASSAIR, R = SH.bedroom("GLASSAIR", t), D = DD.wall({ t, x: S.wall, side: S.deadSide, faces: S.faces, hand: { at: S.hand, u: o.hand ?? 1, slide: o.slide ?? 0 }, bottom: 1700 });
    const girl = at("GA", "handsBehind", { a: person("girl"), squeeze: u(1), shrink: u(1), state: u({ face: { expr: "fear", look: [-0.8, 0] }, ...rim("left") }) }, S.girl).draw(t), boy = at("GAb", "carryCross", { a: person("boy"), both: true, cross: wood(), phase: u(1.4), state: u({ grey: 1 }) }, S.boy).draw(t);
    return close(R.back + boy.svg + D.back + R.front + chalkLine({ through: [[500, 1990], [560, 1760], [820, 1690], [1160, 1700]], thick: 40, wet: false }) + girl.svg + R.fore + R.light, o);
  },
  // ---------- DOOR 27. o: look 0..1 (back over the shoulder)
  DOOR(t, o = {}) {
    open(...SH.moodOf("DOOR", {})); const S = V.DOOR, R = SH.kitchen("DOOR", t), boy = at("DOOR" + (o.look ?? 1), "walkOut", { a: person("boy", true), phase: u(3), last: 2, look: u(o.look ?? 1), state: u({ face: { look: [-0.6, 0.3] }, ...rim("left", "rimWarm") }) }, S.boy, { feetY: S.door.sill }).draw(t);
    return close(R.back + boy.svg + R.table + PR.chalk({ x: S.chalk[0], y: S.chalk[1], k: S.chalk[2] * 3, ang: -8, dust: 1 }).svg + R.front + R.light, o);
  },
  // ---------- ARM 26. o: u, turn, thumb, drain
  ARM(t, o = {}) {
    const d = o.drain ?? 0.5; open("gold", "drained", d); const R = SH.kitchen("ARM", t, { drain: d });
    return close(R.back + R.table + CU.armLift({ t, u: o.u ?? 1, turn: o.turn ?? 1, thumb: o.thumb ?? 1 }).svg + R.front + R.light, o);
  },
};
function grab(t, o) {
  open("night", "dawn", o.sky ?? 0); const S = V.GRAB, L = lane("GRAB", t, { u: o.sky ?? 0 }), D = DD.wall({ t, stop: o.stop, x: S.wall, side: S.deadSide, faces: S.faces, rays: { to: S.cross.at, u: o.sleeve }, turn: { to: S.girl, u: o.turn } });
  const boy = at("GRb", "carryCross", { a: person("boy"), kneel: true, cross: false, open: u(1), state: u({ grey: 0.6, ...rim("right") }) }, S.boy, { hide: { R: true } }).draw(t);
  const girl = at("GRg" + o.pull, "reachOver", { a: person("girl"), cross: false, grab: u(1), pull: u(o.pull), state: u({ face: { expr: o.pull ? "scream" : "strain", look: [0.8, 0.2] }, ...rim("right") }) }, S.girl, { grip: [790, 1120], hide: { R: true } }).draw(t), H = CU.grabHand({ t, u: o.u, pull: o.pull, from: girl.at.girl.shoulderR });
  const sleeve = o.sleeve > 0 ? DD.armSleeve({ t, from: H.at.wrist, to: [S.wall, lerp(H.at.shoulder[1], H.at.wrist[1], 0.6)], u: o.sleeve }).front : "";
  return close(L.back + chalkIn("GRAB") + D.back + boy.svg + L.mid + girl.svg + CU.grabFoot({ t, press: 0.3 + 0.7 * o.pull, hem: true }).svg + H.svg + sleeve + L.front + L.light, o);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , out = "/tmp/sc-combo", ...L] = process.argv; mkdirSync(out, { recursive: true });
  for (const c of L.length ? L : Object.keys(STATES)) { const i = c.indexOf(":"), n = i < 0 ? c : c.slice(0, i), { t = 0, as = n, ...o } = i < 0 ? {} : JSON.parse(c.slice(i + 1)), t0 = performance.now(), s = STATES[n](t, o); writeFileSync(`${out}/${as}.svg`, s); console.log(as.padEnd(10), String(Math.round(s.length / 1024)).padStart(4), "KB", String(Math.round(performance.now() - t0)).padStart(5), "ms", /NaN|undefined|Infinity/.test(s) ? "NaN INSIDE" : ""); }
}

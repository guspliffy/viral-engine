// Godfather Death: everything TOGETHER at the plan's anchors: set + people + Death + hands + frost + candles, one function per framing (design check, 23 Dec 2026). The scene writers start from here.
// Placings that differ from the plan on purpose (DESIGN-CHECK.md): 3 (Jakob steps aside at 180, camera .925 at 90, no less: the bleed ends), 5A (k 2200), 6 (his hand stays down), 10A (camera 1.18), 14 + 20 (Death nearer, wax runs, cold rim), 16B (hand 40 px lower), 24 (arm behind the tall candle).
// feetUp frost over .45 buries the toes: keep it under. Blinks come by themselves: check a still at another t before you call eyes wrong.
// USAGE (repo root): node storyboards/series/legend/godfather-death/proof/combo.mjs <names, comma list | all> [outDir = out/gd/check]     writes <outDir>/<name>.svg (1080x1920), prints KB.   then: node out/tools/shot.cjs a.svg a.jpg 360 640
//   FRAMES.<name>(t, st) -> inner svg of one frame in the right layer order. t = seconds, st = plain numbers (0..1 unless noted; the defaults are the held picture). cell names (s4_1, s3_90 ...) = CELLS: a framing + its numbers.
//   full(name, t, st, cam) -> the whole <svg> with grade, vignette, grain; cam = [z, [px, py], dx, dy] (GP.push round everything).
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import * as GD from "../../../../../tools/svg2d/lib/legend-gd-look.mjs";
import * as GP from "../../../../../tools/svg2d/lib/legend-gd-plan.mjs";
import * as GR from "../../../../../tools/svg2d/lib/legend-gd-room.mjs";
import * as WX from "../../../../../tools/svg2d/lib/legend-gd-wax.mjs";
import * as CV from "../../../../../tools/svg2d/lib/legend-gd-cave.mjs";
import * as DH from "../../../../../tools/svg2d/lib/folklore/cast/gd-death-head.mjs";
import { death, deathHand, wallArms } from "../../../../../tools/svg2d/lib/folklore/cast/gd-death-body.mjs";
import { jakob, anna, boy, baby, topAt as GR_TOP } from "../../../../../tools/svg2d/lib/folklore/cast/gd-people.mjs";
import { feetUp } from "../../../../../tools/svg2d/lib/folklore/cast/gd-hands.mjs";
const V = GP.VIEWS, { M, E } = GD, c1 = GD.clamp, xy = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
// ---------- small helpers
const bf = (p) => p.back + p.front, all = (p) => p.back + p.front + (p.hands ?? "");
const scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : "");
const fume = (D) => (D.smoke ?? "") + scr(D.light);                       // Death's smoke + the light of his flames, always last on him
const wrap = (T, s) => (T ? `<g transform="${T}">${s}</g>` : s);
const quiltFrost = (R, u, t, o = {}) => (u > 0 ? wrap(R.at.quilt.T, WX.frostOn(R.at.quilt.d, { from: R.at.quilt.from, to: R.at.quilt.to, u, size: 110, t, seed: 3, ...o })) : "");
const puff = (h, t, k, dir, t0 = 0, a = 1) => { const [x, y] = xy(h.mouth); return WX.breath({ x, y, t, t0, dir, k, seed: 2, a }); };   // white breath from a head's mouth
export const FRAMES = {
  // ---------- Part A
  // 1 DOORLOW: reach = his arm comes down, jump = the frost leaps from his lobe to her toes, frost = on toes, board, quilt
  s1(t = 0, { reach = 0.35, jump = 0, frost = 0, want = 0.3 } = {}) { GD.mood("lamp"); const a = V.DOORLOW.at, R = GR.room("DOORLOW", t, { lamp: 1 }), D = death("door", { ...a.d, t, seed: 1, reach, want });
    const A = anna("pillowLow", { ...a.a, t, expr: "still", look: [0.2, -0.9] }), F = feetUp({ x: a.feet.x, y: a.feet.y, w: a.feet.w, whose: "anna", frost: frost * 0.45, t });
    return R.back + bf(D) + R.doorFront + R.mid + (frost ? WX.crystals([[330, 1090], [470, 1070], [600, 1062], [730, 1070], [870, 1090]], { u: frost, h: 60, t, seed: 4 }) : "") + F.svg + bf(A) + R.front + quiltFrost(R, frost * 0.6, t) + A.hands + F.needles
      + D.hands + (jump ? WX.frostJump({ a: D.at.tipR ?? [640, 990], b: [R.at.toes.x, R.at.toes.y], u: jump, t }) : "") + fume(D) + puff(A.at.head, t, a.a.k, -120) + R.over; },
  // 2 HEADJ: pull = his weight; swing = bed, Anna and quilt start to turn
  s2(t = 1.3, { pull = 1, swing = 0.5, expr = "strain" } = {}) { GD.mood("lamp"); const a = V.HEADJ.at, dx = -60 * swing, R = GR.room("HEADJ", t, {}), T = `translate(${dx} 0) rotate(${-3 * swing} 540 1500)`;
    const J = jakob("pullHead", { ...a.j, t, pull, board: [dx, 14 * swing], expr }), A = anna("pillowFront", { ...a.a, t, expr: "afraid", look: [0, -0.8] });
    return R.back + bf(J) + wrap(T, R.mid) + J.hands + wrap(T, bf(A) + A.hands + R.front) + R.over; },
  // 3 TOP: deg 0 feet to the door .. 180 head to the door. side 1 = Jakob has let go and stands at the bed's right side (at 180 the head board is under Death's face: he must be out of there)
  s3(t = 0.5, { deg = 0, side = deg >= 180 ? 1 : 0, strain = deg > 0 && deg < 180 ? 1 : 0.4, arm = 1, frost = 0.35 } = {}) { GD.mood("lamp"); const a = V.TOP.at, R = GR.room("TOP", t, { deg }), D = death("top", { ...a.d, t, seed: 1, arm, turn: 20 * Math.sin((deg * Math.PI) / 180) });
    const A = anna("top", { x: R.at.a0.x, y: R.at.a0.y, k: a.k, t, expr: "afraid" }), J = jakob("top", { t, strain, expr: "strain", ...(side > 0 ? { deg: 90, x: GD.lerp(GR_TOP(deg).x, 822, side), y: GD.lerp(GR_TOP(deg).y, 860, side) } : { deg }) });
    return R.back + wrap(null, R.mid) + wrap(R.at.bedT, bf(A)) + R.front + quiltFrost(R, frost, t, { size: 60 }) + wrap(R.at.bedT, A.hands) + all(J) + D.back + D.front + D.hands + fume(D) + R.over; },
  // 4 UNDER: lift = his face from hers up into the lens; rosy = colour comes back
  s4(t = 1, { lift = 0, curl = lift, rosy = 0.8, talk = 0, expr = "breath" } = {}) { GD.mood("lamp"); const a = V.UNDER.at, R = GR.room("UNDER", t, {}), D = death("over", { ...a.d, t, seed: 1, lift, curl, talk, want: 0.2 + 0.6 * lift });
    const A = anna("pillowFront", { ...a.a, t, expr, rosy });
    return R.back + bf(D) + R.doorFront + R.mid + bf(A) + A.hands + R.front + D.hands + fume(D) + R.over; },
  // 5A DFACE (closer than the plan: k 2200 instead of 1500, DESIGN-CHECK): side = the flames slide sideways (to the cradle) and grow
  s5A(t = 0.5, { side = 0, x = 500, y = 1330, k = 2200 } = {}) { GD.mood("lamp"); const R = GR.room("DFACE", t, {}), h = DH.deathHead({ ...V.DFACE.at.d, x, y, k, t, seed: 1, want: 0.3 + 0.7 * side, look: [side, 0], jaw: 0.1, rim: "gold" });
    return R.back + h.smoke + h.back + h.front + scr(h.light) + R.over; },
  s5B(t = 0.8, { u = 1, open = 0.4 } = {}) { GD.mood("lamp"); const R = GR.room("CRADLECLOSE", t, {}), B = baby("fistRim", { ...V.CRADLECLOSE.at.fist, k: 480, t, u, open }), H = baby("cradle", { ...R.at.b, yaw: -25, t, fist: [R.at.b.x - 60, R.at.b.y + 330], expr: "calm" });
    return R.back + bf(H) + all(B) + R.mid + R.front + R.over; },
  // 6 BESIDE: no Death; frost creeps
  s6(t = 1.3, { u = 0, frost = 0.45 } = {}) { GD.mood("lamp"); const a = V.BESIDE.at, R = GR.room("BESIDE", t, {}), J = jakob("bedsideStare", { ...a.j, t, u, expr: "fright", sweat: 1 }), A = anna("pillowFront", { ...a.a, t, expr: "wary", rosy: 0.3 });
    return R.back + R.doorFront + R.mid + bf(A) + A.hands + bf(J) + R.front + quiltFrost(R, frost, t) + J.hands + R.over; },
  // 7 and 31: ONE framing. finger comes down, close = lobes fold round the fist. past / dawn, jstump on the sleeve
  s7(t = 1, { finger = 1, close = 1, dawn = false, look = [0.6, 0.6], want = 0.15 } = {}) { GD.mood(dawn ? "dawn" : "past"); const a = V.CRADLE.at, R = GR.room("CRADLE", t, { past: dawn ? 0 : 1 }), D = death("cradle", { ...a.d, t, seed: 1, finger, close, want, look, jstump: dawn, rim: dawn ? "cold" : "gold" });
    const B = baby("cradle", { ...a.b, t, grab: close, fist: xy(a.fist), expr: "calm" });
    return R.back + bf(D) + bf(B) + D.hands + B.hands + R.mid + (dawn ? "" : deadHand(t)) + R.front + fume(D) + R.over; },
  s8(t = 1, { weigh = 1, nod = 0 } = {}) { GD.mood("past"); const a = V.EAR.at, R = GR.room("EAR", t, { past: 1 }), D = death("ear", { ...a.d8, t, seed: 1, hand: "shoulder", frost: 0.4 }), B = boy("bag", { ...a.boy, t, weigh, nod, expr: "brave" });
    return R.back + bf(D) + all(B) + D.hands + fume(D) + R.over; },
  s9A(t = 1, { stroke = 0.5, expr = "rigid" } = {}) { GD.mood("lamp"); const a = V.EAR.at, R = GR.room("EAR", t, {}), D = death("ear", { ...a.d, t, seed: 1, hand: "hair", stroke, frost: 0.3, rim: "cold" }), J = jakob("bust", { ...a.j, t, expr, streak: stroke, sh: 0.4 });
    return R.back + bf(D) + all(J) + D.hands + fume(D) + R.over; },
  s9B(t = 1, { u = 0.35, drop = 0 } = {}) { GD.mood("lamp"); const a = V.DOORGO.at, R = GR.room("DOORGO", t, {}), D = death("goOut", { ...a.d, t, seed: 1, u }), J = jakob("backBust", { ...a.j, t, streak: 1, drop }), b = a.door, id = GD.uid("go");
    return R.back + `<clipPath id="${id}"><path d="M${b.x - b.w / 2} ${b.y - b.h / 2}h${b.w}V1420h${-b.w}Z"/></clipPath><g clip-path="url(#${id})">${bf(D)}${D.hands}${fume(D)}</g>` + R.doorFront + all(J) + R.over; },
  // ---------- Part B
  s10A(t = 0.6, { gap = 0, bang = 0.2, u = 1 } = {}) { GD.mood("cold"); const a = V.FOOT.at, R = GR.room("FOOT", t, { lamp: 0.45, gap, bang }), dx = R.at.dx ?? 0, J = jakob("shove", { ...a.j, t, u, bang, streak: 1, expr: "strain", board: [317 + dx, 1030] }), A = anna("propped", { ...a.a, x: a.a.x + dx, t, jolt: bang, grab: 1, expr: "wary" });
    return R.back + R.mid + bf(J) + bf(A) + R.front + quiltFrost(R, 0.3, t, { size: 60 }) + A.hands + J.hands + R.over; },
  s10B(t = 1, { creep = 1, knock = 0, feel = 0, leave = 0, relief = 0 } = {}) { GD.mood("cold"); const a = V.KNOCK.at, R = GR.room("KNOCK", t, { lamp: 0.45 }), D = death("behindBed", { x: a.coat.x, y: a.coat.y, k: 520, t, seed: 1, creep, knock, feel, leave }), J = jakob("crouch", { ...a.j, t, streak: 1, relief, expr: relief ? "relief" : "strain" });
    return R.back + bf(D) + R.mid + R.front + D.hands + fume(D) + all(J) + R.over; },
  s11(t = 1.4, { d1 = 0.8, d2 = 0.3, frost = 0.3 } = {}) { GD.mood("cold"); const a = V.WALL.at, R = GR.room("WALL", t, { lamp: 0.4 });
    return R.back + WX.drop({ x: a.crack.x, y0: a.crack.y, y1: a.crack.y + 200, u: d1, w: 26, seed: 1 }) + WX.drop({ x: a.crack2.x, y0: a.crack2.y, y1: a.crack2.y + 200, u: d2, w: 22, seed: 2 }) + R.mid + R.front + quiltFrost(R, frost, t) + R.over; },
  // 12 / 13A: u = arms grow, out = the face, stretch, snap, bed = ripped towards us
  s12(t = 1.3, { u = 1, out = 0.85, frost = 0.6, stretch = 0, snap = 0, bed = 0, jak = 0, want = 0.8 } = {}) { GD.mood("cold"); const a = V.WALL.at, R = GR.room("WALL", t, { lamp: 0.35, bed }), W = wallArms({ t, u, stretch, snap, frost: 0.8, drop: [0, 150 * bed] }), F = DH.wallFace({ ...a.d, side: 0, out, want, jaw: 0.2, rim: "cold", t, seed: 1 }), z = R.at.z ?? 1;
    const rail = (x, y) => [540 + (x - 540) * z, 760 + (y - 760) * z + 150 * bed], J = jak ? jakob("rip", { ...a.j, x: a.j.x - 40 * bed, y: a.j.y + 60 * bed, t, u: jak, rail: [rail(396, 1140), rail(492, 1126)], streak: 1, expr: "strain" }) : null;
    return R.back + W.back + F.smoke + wallRuns(a.d, out) + F.back + F.front + R.mid + R.front + quiltFrost(R, frost, t, { size: 130 }) + W.front + scr(F.light) + (J ? all(J) : "") + R.over; },
  s13A: (t = 1, st = {}) => FRAMES.s12(t, { bed: 0.8, stretch: 0.85, jak: 1, ...st }),
  s13B(t = 0.8, { fall = 1, melt = 0 } = {}) { GD.mood("cold"); const R = GR.room("FLOOR", t, { lamp: 0.4 }); return R.back + R.mid + WX.waxHands({ fall, melt, t }) + R.front + R.over; },
  s14(t = 0.8, { out = 1, talk = 0.5, look = 0.9 } = {}) { GD.mood("cold"); const a = V.EARWALL.at, R = GR.room("EARWALL", t, { lamp: 0.35 }), F = DH.wallFace({ ...a.d, x: a.d.x - 95, y: a.d.y + 40, side: 0, out, want: 0.4, talk, jaw: 0.1, rim: "cold", t, seed: 1 }), J = jakob("bust", { ...a.j, t, streak: 1, breath: 2.5, chest: 1, expr: { name: "breathless", lx: look }, sweat: 0.7 });
    return R.back + F.smoke + wallRuns({ ...a.d, x: a.d.x - 75, y: a.d.y + 40 }, out, [[0.02, 0.24, 0.42], [0.09, 0.1, 0.5], [0.15, -0.12, 0.5]]) + F.back + F.front + all(J) + scr(F.light) + R.over; },
  s15A(t = 0.8, { tug = 0.6 } = {}) { GD.mood("cold"); const a = V.BEDSIDE.at, R = GR.room("BEDSIDE", t, { lamp: 0.5 }), J = jakob("edge", { ...a.j, t, streak: 1, expr: "noAnswer", tug }), A = anna("sit", { ...a.a, t, expr: "wary", tug, sleeve: J.at.sleeve, sleeveDir: J.at.sleeveDir });
    return R.back + R.mid + bf(A) + R.front + quiltFrost(R, 0.7, t) + all(J) + A.hands + R.over; },
  s15B(t = 1.6, { u = 0.6 } = {}) { GD.mood("cold"); const R = GR.room("FLOOR", t, { lamp: 0.5 }); return R.back + R.mid + WX.puddle({ u, t }) + R.front + R.over; },
  // 16: A death 0, B death 1: same rocking
  s16(t = 0.6, { who = 0, rock = Math.sin(t * 3), sit = { dx: -10, dy: 40 } } = {}) { GD.mood("cold"); const a = V.CRADLE.at, R = GR.room("CRADLE", t, { lamp: 0.45, rock: 3.5 * rock }), b = R.at.b, B = baby("cradle", { ...a.b, ...b, k: a.b.k, t, laugh: 1, wave: 1, expr: "laugh", lookAt: who ? [a.sit.x, a.sit.y] : [400, 860] }), D = who ? death("sit", { ...a.sit, t, seed: 1, rock, ...sit }) : null;
    return R.back + (D ? bf(D) : "") + all(B) + R.mid + R.front + (D ? D.hands + fume(D) : "") + R.over; },
  s17(t = 1, { reach = 1 } = {}) { GD.mood("cold"); const a = V.BEDSIDE.at, R = GR.room("BEDSIDE", t, { lamp: 0.5 }), C = baby("held", { ...a.b, t, reach, air: xy(a.air), expr: "delight" }), A = anna("sit", { ...a.a, t, expr: "pressed", baby: true, seat: C.at.seat, back: C.at.back }), J = jakob("edge", { ...a.j, t, streak: 1, expr: "noAnswer" });
    return R.back + R.mid + bf(A) + R.front + quiltFrost(R, 1, t) + bf(C) + A.hands + reachOver(C, a.b) + all(J) + R.over; },
  // ---------- Part C
  s18(t = 1.6, { u = 1 } = {}) { GD.mood("hope"); const a = V.SIDEBED.at, R = GR.room("SIDEBED", t, { mound: c1(u * 1.5 - 0.5) }), J = jakob("lieDown", { ...a.j0, t, u, to: a.j1, wear: "night", streak: 1, expr: "relief" }), A = anna("propped", { ...a.a, t, expr: "puzzled" });
    return R.back + bf(J) + R.mid + bf(A) + R.front + quiltFrost(R, 0.5, t, { size: 70 }) + J.hands + A.hands + R.over; },
  s19(t = 1, { turn = 0, expr = "hope" } = {}) { GD.mood("hope"); const a = V.TOPCARD.at, R = GR.room("TOPCARD", t, { turn }), J = jakob("topCard", { ...a.j, k: a.k, t, streak: 1, expr }), A = anna("top", { ...a.a, k: a.k, t, rot: 180, expr: "smile" });
    return R.back + R.mid + wrap(R.at.bedT, bf(J) + bf(A)) + R.front + quiltFrost(R, 0.4, t, { size: 60 }) + wrap(R.at.bedT, J.hands + A.hands) + R.over; },
  s20(t = 1, { out = 1, want = 1, jaw = 0.7, laugh = 0, expr = "fright", dx = -74, dy = 95, yaw = V.NOSE.at.d.yaw, roll = V.NOSE.at.d.roll } = {}) { GD.mood("hope"); const a = V.NOSE.at, R = GR.room("NOSE", t, {}), J = jakob("noseLie", { ...a.j, t, wear: "night", streak: 1, laugh, expr }), F = DH.wallFace({ ...a.d, x: a.d.x + dx, y: a.d.y + dy, yaw, roll, side: 1, wallX: a.wall.x, out, want, jaw, t, seed: 1 });
    return R.back + R.mid + bf(J) + R.front + J.hands + F.smoke + F.back + F.front + scr(F.light) + R.over; },
  // 21, 22A, 22C, 29: FEET. door 0..1, dark = hope -> blue, fall = his shadow (21), dead = Death stands there, close = his hand shuts (22C), feet = u of Jakob's feet, frost = Anna's face
  s21(t = 1, st = {}) { return FRAMES.feet(t, { dark: 0.6, fall: 0.8, lamp: 0.5, expr: "hearsIt", ...st }); },
  s22A(t = 1, st = {}) { return FRAMES.feet(t, { dead: 1, feet: 0, frost: 0.85, breath: 1, expr: "plead", tears: 0.4, ...st }); },
  s22C(t = 1, st = {}) { return FRAMES.feet(t, { dead: 1, close: 1, frost: 0.1, rosy: 0.6, qfrost: 0.5, lamp: 0, expr: "afraid", feetFrost: 0.25, ...st }); },
  feet(t, { dark = 1, door = 1, lamp = 0.25, fall = 0, dead = 0, close = 0, feet = 1, feetFrost = 0, frost = 0, qfrost = 0.7, rosy = 0, expr = "still", tears = 0, breath = 0 }) { GD.mood("hope", "blue", dark); const a = V.FEET.at, R = GR.room("FEET", t, { door, lamp }), D = dead ? death("stand", { ...a.d, t, seed: 1, close, rim: dark > 0.5 ? "cold" : "gold" }) : null;
    const A = anna("pillowFront", { ...a.a, t, expr, frost, rosy, tears }), F = feetUp({ x: a.feet.x, y: a.feet.y, w: a.feet.w, whose: "jakob", u: feet, frost: feetFrost, t });
    return R.back + (D ? bf(D) : "") + R.doorFront + R.mid + bf(A) + F.svg + A.hands + R.front + quiltFrost(R, qfrost, t) + F.needles + (D ? D.hands + fume(D) : "") + (fall ? death("shadow", { ...a.d, t, fall }).front : "") + (breath ? puff(A.at.head, t, a.a.k, -60, t - 0.5) : "") + R.over; },
  s22B(t = 1, { u = 1, tears = 0.35 } = {}) { GD.mood("blue"); const a = V.JEND.at, R = GR.room("JEND", t, { lamp: 0.3 }), J = jakob("bust", { ...a.j, t, wear: "night", lie: true, streak: 1, expr: { from: "sees", to: "decide", u }, tears, fill: 0.7 });
    return R.back + R.mid + bf(J) + R.front + J.hands + R.over; },
  s29(t = 1, { u = 0, rub = 0.5 } = {}) { GD.mood("dawn"); const a = V.FEET.at, R = GR.room("FEET", t, { door: 0.5 }), F = feetUp({ x: a.feet.x, y: a.feet.y, w: a.feet.w, whose: "jakob", white: 1, frost: 0.3, t }), A = anna("pillowFront", { ...a.a, t, out: 1, close: 1, rub, hold: xy(a.hold), rosy: 1, expr: { from: "wake", to: "fades", u } });
    return R.back + R.doorFront + R.mid + bf(A) + F.svg + F.needles + A.hands + R.front + R.over; },
  s30(t = 0.8, { cold = 1, rock = 4, turn = 0 } = {}) { GD.mood("dawn"); const a = V.FEETWIDE.at, R = GR.room("FEETWIDE", t, { cold, rock }), F = feetUp({ x: a.feet.x, y: a.feet.y, w: a.feet.w, whose: "jakob", white: 1, frost: 0.3, t }), A = anna("pillowFront", { ...a.a, yaw: a.a.yaw + 30 * turn, t, rosy: 1, out: 1, close: 1, hold: [a.feet.x - 55, a.feet.y + 50], expr: "fades" }), B = baby("cradle", { ...V.CRADLE.at.b, ...R.at.b, t, expr: "calm" });
    return R.back + bf(B) + R.doorFront + R.mid + bf(A) + F.svg + F.needles + A.hands + R.front + R.over; },
  s31: (t = 2.4, st = {}) => FRAMES.s7(t, { dawn: true, want: 0.6, look: [-0.2, 0], ...st }),
  // ---------- Part D
  s23(t = 1.4, { unfold = 1, bow = 0.4, rise = 1, out = 0 } = {}) { GD.mood("cave"); const a = V.CAVEWIDE.at, C = CV.cave("CAVEWIDE", t, { rise, out }), D = death("cave", { ...a.d, t, seed: 1, unfold, bow }), J = jakob("tiny", { ...a.j, t, wear: "night", frost: 1, streak: 1 });
    return C.back + bf(D) + D.hands + fume(D) + C.mid + all(J) + C.front + C.over; },
  // 24A finger at the tall one, 24C at the stump (dip 0..1)
  s24A(t = 0.8, { at = 0, dip = 0 } = {}) { GD.mood("cave"); const a = V.LEDGE.at, C = CV.cave("LEDGE", t, { split: true, stump: { power: 0.6 }, tall: {}, little: {} }), p = [GD.lerp(a.finger.x, a.finger2.x, at), GD.lerp(a.finger.y, a.finger2.y, at) + 40 * dip], h = pointAt(p, { t, ang: 128 });
    return C.back + C.mid + C.parts.ring + C.parts.stump + h + C.parts.tall + C.parts.little + C.front + C.over; },   // his arm goes BEHIND the tall candle: it stays whole while the finger is at the stump
  s24C: (t = 0.8, st = {}) => FRAMES.s24A(t, { at: 1, dip: 1, ...st }),
  s24B(t = 1, { u = 0, over = false, expr } = {}) { GD.mood("cave"); const a = V.JCAVE.at, C = CV.cave("JCAVE", t, {}), J = jakob("bust", { ...a.j, t, wear: "night", over, ...(over ? { expr: expr ?? "tender", pitch: 10, frost: 0, streak: 0, wet: 0.5 } : { expr: expr ?? { from: "happyTears", to: "freeze", u }, frost: 1, streak: 1, tears: 0.6 }) });
    return C.back + C.mid + all(J) + C.front + C.over; },
  s25(t = 1, { take = 1, turn = 0, frost = 0.5, lift = 1 } = {}) { GD.mood("cave"); const a = V.CAVETWO.at, C = CV.cave("CAVETWO", t, {}), D = death("offer", { ...a.d, t, seed: 1, lift }), J = jakob("takes", { ...a.j, t, wear: "night", take, turn, frost, melt: true, streak: frost, expr: "tender" });
    const g = xy(take > 0.5 ? J.at.candle ?? a.candle : D.at.grip ?? a.candle), K = WX.candle3({ which: "tall", x: g[0], y: g[1] + 250, w: 72, h: 420, t });
    return C.back + bf(D) + C.mid + J.back + J.front + K.svg + D.hands + J.hands + fume(D) + C.front + C.over + K.glow; },
  s26A: (t = 1, st = {}) => FRAMES.s24B(t, { over: true, ...st }),
  s26B(t = 1, { lean = 0.6 } = {}) { GD.mood("cave"); const a = V.LEDGE.at, C = CV.cave("LEDGE", t, { split: true, tall: null, stump: { power: 0.5 }, little: { lean } }), h = deathHand("shield", { x: a.shield.x + 175, y: a.shield.y - 70, ang: 132, k: 520, side: 1, t });
    return C.back + C.mid + (C.parts.ring ?? "") + C.parts.stump + h.back + C.parts.little + h.front + C.front + C.over; },
  // 27: u = the candle comes home into its ring, rest = his hand by the little flame, out = the stump drowns
  s27(t = 1, { u = 1, rest = 0, away = 0, frost = 0, out = 0 } = {}) { GD.mood("cave"); const a = V.LEDGE.at, G = { x: a.tall.x, y: 1050, k: 340 }, J = jakob("puts", { ...G, t, wear: "night", u, rest, away, frost, little: [a.little.x, a.little.y - 190] }), g = xy(J.at.candle ?? G);
    const C = CV.cave("LEDGE", t, { split: true, stump: { out }, tall: { x: g[0], y: a.tall.y + g[1] - G.y }, little: {} });
    return C.back + C.mid + C.parts.ring + C.parts.stump + bf(J) + C.parts.tall + C.parts.little + J.hands + C.front + C.over; },
  s28(t = 1, { smoke = 1, reveal = 1 } = {}) { GD.mood("cave"); return DH.coatClose({ t, smoke, reveal }); },
};
// wax that has run down the plaster out of the same cracks: draw UNDER wallFace, so the face hangs together with the wall. L = [dx, dy, length] in hh of his head
export function wallRuns({ x, y, k }, out, L = [[-0.3, -0.12, 0.62], [-0.2, 0.2, 0.52], [-0.02, 0.4, 0.4], [0.13, 0.3, 0.62], [0.27, -0.05, 0.5], [0.25, -0.24, 0.46]], w = 34) { const u = c1(out * 1.15 - 0.15); return u <= 0 ? "" : L.map(([dx, dy, l], i) => WX.runWax([[x + dx * k, y + dy * k], [x + dx * k + 5, y + (dy + l * 0.35) * k], [x + dx * k - 4, y + (dy + l * 0.7) * k], [x + dx * k, y + (dy + l) * k]], { w: w * (0.75 + 0.5 * GD.hash(i + 3)), u, seed: i + 5 })).join(""); }
// 17: his reaching arm lies OVER her shawl (until gd-people-small gives the arm in .hands: DESIGN-CHECK)
function reachOver(C, b) { if (C.hands) return C.hands; const id = GD.uid("ra"); return `<clipPath id="${id}"><path d="M${b.x + 48} ${b.y + 98}L${b.x + 72} ${b.y - 10}L${b.x + 330} ${b.y - 260}V${b.y + 130}L${b.x + 66} ${b.y + 128}Z"/></clipPath><g clip-path="url(#${id})">${C.front.replace(/(id="|url\(#|href="#)([\w-]+)/g, `$1${id}$2`)}</g>`; }
// Death's pointing hand comes in from the top right; its tip lands on p
function pointAt(p, { t, ang = 128, k = 460, side = 1 }) { const c = Math.cos(ang * Math.PI / 180), s = Math.sin(ang * Math.PI / 180), arm = [[-c * 1.2 * k + s * 0.12 * k, -s * 1.2 * k - c * 0.12 * k], [-c * 3.2 * k, -s * 3.2 * k]], o = { ang, k, side, t }, h0 = deathHand("point", { ...o, x: 0, y: 0 }), q = xy(h0.at.tip), X = p[0] - q[0], Y = p[1] - q[1], h = deathHand("point", { ...o, x: X, y: Y, arm: arm.map(([x, y]) => [x + X, y + Y]) }); return h.back + h.front; }
// 7: the dead man's hand hangs over the bed's edge
function deadHand(t) { const a = V.CRADLE.at.deadhand; const x = a.x + 34, y = a.y - 10, h = HN.hand("jakob", "rest", { x, y, k: 250, ang: 92, side: 1, white: 1, t, owner: null });
  return h.svg + `<path d="M${x - 130} ${y - 92}C${x - 70} ${y - 118} ${x + 20} ${y - 116} ${x + 38} ${y - 78}C${x + 44} ${y - 50} ${x + 40} ${y - 20} ${x + 38} ${y + 6}Q${x} ${y + 16} ${x - 36} ${y + 6}C${x - 40} ${y - 26} ${x - 70} ${y - 34} ${x - 130} ${y - 30}Z" fill="${M.linen}" stroke="${E.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M${x - 34} ${y - 14}Q${x} ${y - 4} ${x + 38} ${y - 14}" fill="none" stroke="${E.ink}" stroke-width="4"/>`; }
import * as HN from "../../../../../tools/svg2d/lib/folklore/cast/gd-hands.mjs";
// name -> [framing, t, st, cam]: 3 needs the camera back while the bed lies across (Jakob is 80 px out of the picture at 90 degrees), 10A closer
export const CELLS = { s1_0: ["s1", 0, {}], s1_15: ["s1", 1.5, { reach: 1, jump: 1, frost: 1 }], s2: ["s2"], s3_0: ["s3", 0.5, { deg: 0 }], s3_90: ["s3", 1, { deg: 90 }, [0.925, [540, 960], -28]], s3_180: ["s3", 2, { deg: 180, strain: 0, arm: 0.45 }], s4_0: ["s4", 0.5, { lift: 0 }], s4_1: ["s4", 1.6, { lift: 1, talk: 0.5 }],
  s5A: ["s5A"], s5A_side: ["s5A", 1.4, { side: 1 }], s5B: ["s5B"], s6: ["s6"], s7: ["s7"], s8: ["s8"], s9A: ["s9A"], s9B: ["s9B"], s10A: ["s10A", 0.6, {}, [1.18, [420, 1300]]], s10B: ["s10B"], s11: ["s11"], s12: ["s12"], s13A: ["s13A"], s13B: ["s13B"], s14: ["s14"], s15A: ["s15A"], s15B: ["s15B"], s16A: ["s16", 0.6, { who: 0 }], s16B: ["s16", 0.6, { who: 1 }], s17: ["s17"],
  s18: ["s18"], s19: ["s19"], s20: ["s20"], s21: ["s21"], s22A: ["s22A"], s22B: ["s22B"], s22C: ["s22C"], s23: ["s23"], s24A: ["s24A"], s24B: ["s24B"], s24C: ["s24C"], s25: ["s25"], s26A: ["s26A"], s26B: ["s26B"], s27: ["s27"], s28: ["s28"], s29: ["s29"], s30: ["s30"], s31: ["s31"] };
export function full(name, t, st, cam) { GD.resetIds(); cam ??= CELLS[name]?.[3]; const [f, t0, s0, cam0] = CELLS[name] ?? [name], inner = FRAMES[f](t ?? t0, { ...s0, ...st }); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${GD.defs()}${cam ? `<g transform="${GP.push(...cam)}">${inner}</g>` : inner}${GD.grade()}${GD.vignette()}${GD.grain(3)}</svg>`; }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , names = "all", dir = fileURLToPath(new URL("../../../../../out/gd/check", import.meta.url))] = process.argv; fs.mkdirSync(dir, { recursive: true });
  for (const q of names === "all" ? Object.keys(CELLS) : names.split(",")) try { const s = full(q); fs.writeFileSync(path.join(dir, q + ".svg"), s); const ids = [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); console.log(q.padEnd(9), (s.length / 1024).toFixed(0) + " KB", /NaN|undefined|Infinity/.test(s) ? "NaN / undefined!" : "", new Set(ids).size < ids.length ? "double ids!" : ""); } catch (e) { console.log(q, "ERROR", e.stack.split("\n").slice(0, 3).join(" ")); }
}

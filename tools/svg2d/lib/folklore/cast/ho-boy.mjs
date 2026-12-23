// Hoichi: THE TEMPLE BOY (A3, 23 Dec 2026), nine years old. cast-sheet-google-v1: shaved head, round cheeks, dark quick eyes, ink on the cheek, grey-blue jacket, rope belt, shorts, bare feet.
// ============================== USAGE ==============================
//   import { boy, boyHead, boyFoot, makeBoy, BOY_POSES, BOY_EXPR } from "./folklore/cast/ho-boy.mjs";       per frame: HO.resetIds(); resetIds() (base/figure.mjs); HO.mood(...); then
//   const b = boy(pose, { x, y, k, yaw, t, ... })  -> { svg, back, front, hands, at }     svg = front = the finished person with everything he holds, back and hands are empty strings (depth is solved inside); at.* in screen px, L / R = HIS own
//   x, y = the HEAD CENTRE at the start of the pose (u 0, no bob); anchor: "floor" -> the floor point between his feet. k = px per hh (his crown to chin). He is 4.6 hh tall; kneeling the floor is 2.75 hh under the head centre. Walk / run stay on the spot, the ground moves.
//   poses (u 0..1 = the pose's own gesture, linear in; the ease is inside)
//     stand            quiet                                     walk | trot | run     speed 0..2 (1); trot = proud, chin up; run: yaw 0..20 toward us, 160..180 away
//     lantern          paper lantern on a stick in his right hand; move: "stand" | "walk" | "run"; swing 0..1.5; carry: "side" | "front" (front = held out, for 14, 15); at.light = the middle of the flame
//     paint            kneels, the brush touches `to` [x, y] px; stroke = length of the strokes in hh (0.09; 0 = the tip stays on `to`), rate (strokes per s, 1.5)
//     wave             kneels, waves it off with the brush hand  jumpUp                u 0 kneels .. 1 stands, with a hop
//     lookDown         u: looks at his foot                      ear                   u: his left hand goes to his own ear
//     hold             u: both hands fly up and press over the mouth (25, 29); shake 0..1       flinch     u: jumps together, shoulders up, hands before the chest
//     hang             both hands hold `to` [x, y] px and pull (36); tug 0..1 = the way of the pull                    hug          both arms round something at `to`, cheek on it (30)
//   st also: seed, lean (deg, + forward), breath (1; 2 = pants), light { kind, from: [x, y], a 0..1 }, brush: true | false | { drip 0..1 } (paint, wave, jumpUp, run, trot, lookDown, ear have one), drop 0..1 (the brush falls out of the fist),
//     head: { yaw (where the face looks on the picture, like yaw), pitch (+ down), roll, expr: name | { from, to, u }, u, look: [-1..1, -1..1], talk 0..1, blink 0..1 }, tears 0..1, wet 0..1, stain 0..1, armL / armR: { to: [x, y] px, hand: pose name, aim, z } | null
//   boyHead({ x, y, k, yaw, pitch, roll, expr, u, look, talk, blink, t, seed, light, tears, wet, stain }) -> { back, front, at }     only the head (it needs a neck under it)
//   expr: calm laugh proud busy gape puzzled horror run scared seeShout(u) holdIn(u) sob hugHappy beg given      "scared" looks to HIS left (picture right from the front); look [-1.9, 0] turns it round
//   boyFoot({ x, y (the ball of the foot), k, u })    shot 22: the bare foot very big (k = px per hh, 900 fills the picture); u 0 the drop is high above, 0.4 lands, 1 has run between the toes
//   makeBoy({ id }) = the person for scene() of the movement base (ho-together.mjs uses it); call it after HO.mood
// ===================================================================
import * as HO from "../../legend-ho-look.mjs";
import { person, ringsFor, grow, mixc, INK, taperLine } from "../base/wardrobe.mjs";
import { SHAPES, shade, shadeLow, folds, vline, hline, wrap, colour } from "../base/garments.mjs";
import { KATE_PROP } from "../base/people/kate.mjs";
import { reach, within, solved } from "../base/figure.mjs";
import { standing, hang } from "../base/stand.mjs";
import { hanging, blendReach } from "../base/moves.mjs";
import { walkPose, run as runMove, kneel as kneelMove } from "../base/moves-ground.mjs";
import { kneelTall } from "../base/moves-pair.mjs";
import { throat } from "../base/wardrobe.mjs";
import { lineW, path, f1, uid, clamp, lerp } from "../base/limbs.mjs";
import { add, sub, mul, unit, mv, Ry } from "../../kit/skeleton.mjs";
import { paintHead, sym, stage, cached, headFor, faceOf, headTurn, soft, X, Hh, HD, toWorld, brush, brushArt, lanternStick, gripWorld } from "./ho-people-kit.mjs";
const { M, E } = HO, TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1);

// ---------- the head
const FRONT = sym([[0, -0.5], [0.2, -0.467], [0.345, -0.355], [0.415, -0.175], [0.422, 0.01], [0.43, 0.17], [0.355, 0.335], [0.175, 0.458], [0, 0.497]]);
export const BOY = {
  name: "boy", seed: 3, R: [0.33, 0.09], jaw: 0.05, talk: 0.1, mouthY: 0.292, mouthZ: 1, blushY: 0.2, tearLen: 0.34, lipW: 0.85,
  shape: [[0, FRONT],
    [35, [[-0.02, -0.5], [0.195, -0.462], [0.345, -0.345], [0.4, -0.175], [0.378, -0.005], [0.408, 0.155], [0.352, 0.32], [0.22, 0.448], [0.065, 0.497], [-0.12, 0.445], [-0.285, 0.315], [-0.395, 0.16], [-0.445, 0], [-0.455, -0.175], [-0.385, -0.35], [-0.215, -0.468]]],
    [62, [[-0.03, -0.5], [0.19, -0.462], [0.34, -0.342], [0.398, -0.175], [0.37, -0.005], [0.392, 0.14], [0.37, 0.305], [0.27, 0.442], [0.13, 0.495], [-0.05, 0.445], [-0.21, 0.33], [-0.335, 0.215], [-0.435, 0.07], [-0.485, -0.13], [-0.425, -0.33], [-0.25, -0.466]]],
    [90, [[-0.05, -0.5], [0.17, -0.462], [0.32, -0.345], [0.382, -0.175], [0.355, -0.005], [0.366, 0.13], [0.374, 0.29], [0.315, 0.432], [0.2, 0.488], [0.03, 0.442], [-0.13, 0.345], [-0.27, 0.285], [-0.415, 0.14], [-0.5, -0.08], [-0.46, -0.3], [-0.28, -0.46]]],
    [135, [[-0.02, -0.5], [0.2, -0.462], [0.35, -0.345], [0.412, -0.165], [0.408, 0.02], [0.405, 0.17], [0.335, 0.325], [0.2, 0.43], [0.05, 0.455], [-0.12, 0.415], [-0.25, 0.345], [-0.37, 0.2], [-0.44, 0.02], [-0.452, -0.17], [-0.385, -0.35], [-0.215, -0.468]]],
    [180, sym([[0, -0.5], [0.2, -0.467], [0.35, -0.352], [0.42, -0.17], [0.425, 0.02], [0.4, 0.17], [0.315, 0.32], [0.185, 0.42], [0, 0.45]])]],
  hair: [[0, -0.265], [30, -0.268], [50, -0.215], [64, -0.09], [76, 0.0], [92, 0.1], [120, 0.24], [180, 0.285]],
  cap: () => ({ f: mixc(M.skin, M.scalp, 0.52), d: mixc(M.skinS, M.scalpD, 0.6), l: mixc(M.skinL, M.scalp, 0.35), line: 0 }),
  ear: { phi: 95, r: 0.92, off: 0.1, deep: 0.085, h: 0.12, y: 0.075 }, nose: { y: 0.165, out: 0.05, len: 0.1, under: 0.045, w: 0.032 },
  eye: { phi: 25, dphi: 12.5, y: 0.035, h: 0.088, iris: 0.066, round: 0.5, lash: 1.2 }, brow: { p0: 11, p1: 38, y: -0.112, arch: 0.026, w: 0.042 },
  B0: { open: 1, low: 0, happy: 0, iris: 1, lx: 0, ly: 0, by: 0, bi: 0, bo: 0, bsk: 0, mw: 12, mc: 0.015, mo: 0, up: 0.3, mr: 0.6, skew: 0, wob: 0, jaw: 0, tongue: 0, tip: 0, blush: 0.55, tears: 0, brim: 0, pale: 0 },
  expr: {
    calm: {}, laugh: { happy: 1, mo: 0.17, up: 0.12, mc: 0.06, mw: 22, jaw: 0.7, by: 0.03, tongue: 0.9, blush: 1, mr: 0.9 }, proud: { mc: 0.055, mw: 18, open: 0.9, low: 0.3, by: 0.02, bi: 0.004, skew: 0.012, blush: 0.9 },
    busy: { tip: 1, open: 0.78, ly: 0.4, bi: -0.022, bo: 0.006, mw: 10, mc: 0.012 }, gape: { open: 1.22, iris: 0.98, by: 0.05, mo: 0.15, mw: 13, mr: 1, up: 0.2, jaw: 0.8, mc: 0.03, tongue: 0.7, blush: 0.9 },
    puzzled: { bsk: 0.036, bi: 0.008, mw: 9, skew: 0.014, mc: -0.012, ly: 0.35 }, horror: { open: 1.36, iris: 0.7, by: 0.035, bi: 0.05, bo: -0.012, mo: 0.2, mw: 15, up: 0.25, jaw: 1, pale: 0.65, mr: 0.8, tongue: 0.35, mc: -0.03, blush: 0.2 },
    run: { mo: 0.11, mw: 17, open: 1.08, mc: 0.03, up: 0.2, jaw: 0.4, tongue: 0.6, by: 0.012 }, scared: { open: 1.24, iris: 0.76, by: 0.02, bi: 0.055, bo: -0.015, lx: 0.95, mo: 0.028, mw: 10, mc: -0.03, wob: 0.8, pale: 0.4, blush: 0.25 },
    seeShout: [{ open: 1.2, iris: 0.8, by: 0.03, bi: 0.04, mo: 0.035, mw: 10, mc: -0.01, pale: 0.35, blush: 0.4 }, { open: 1.4, iris: 0.66, by: 0.04, bi: 0.058, bo: -0.01, mo: 0.21, mw: 16, up: 0.25, jaw: 1, mr: 0.8, tongue: 0.4, mc: -0.03, pale: 0.6, brim: 0.35, blush: 0.3 }],
    holdIn: [{ open: 1.4, iris: 0.66, by: 0.04, bi: 0.06, bo: -0.01, mo: 0.16, mw: 14, jaw: 0.6, mc: -0.03, pale: 0.6, brim: 0.4, blush: 0.3 }, { open: 1.26, iris: 0.8, by: 0.012, bi: 0.082, bo: -0.032, low: 0.16, mo: 0.02, mw: 10, mc: -0.02, pale: 0.4, brim: 1, tears: 0.6, blush: 0.85 }],
    sob: { open: 0.9, iris: 0.84, low: 0.42, bi: 0.088, bo: -0.035, by: -0.004, mo: 0.05, mw: 13, mc: -0.045, wob: 1, brim: 1, tears: 1, pale: 0.25, blush: 1 }, hugHappy: { happy: 1, mc: 0.062, mw: 18, tears: 0.3, blush: 1, by: 0.018, bi: 0.02 },
    beg: { open: 0.72, low: 0.3, bi: 0.088, bo: -0.032, mo: 0.16, mw: 18, up: 0.25, jaw: 0.7, mc: -0.05, mr: 0.4, tongue: 0.7, wob: 0.7, brim: 0.9, tears: 1, blush: 1 }, given: { open: 1.04, iris: 0.92, bi: 0.075, bo: -0.025, mo: 0.014, mw: 9, mc: -0.022, brim: 1, tears: 0.6, ly: -0.25, blush: 0.75, pale: 0.15 },
  },
  // two short upper teeth with a gap, only in an open mouth
  teeth: ({ mo, mw, my, e, Q, k, w }) => { const top = (v) => my - e.mc * v * v - e.skew * v + e.mc * 0.55 - mo * e.up * (1 - v * v) ** 0.55, h = Math.min(0.062, mo * 0.42); if (mo < 0.05) return ""; return [-1, 1].map((g) => { const a = g * 0.09, b = g * Math.min(0.5, 7.5 / mw), p = [Q(a * mw, top(a) - 0.02, 0.02), Q(b * mw, top(b) - 0.02, 0.02), Q(b * mw * 0.97, top(b) + h * 0.86, 0.02), Q((a + b) / 2 * mw, top(a) + h, 0.02), Q(a * mw * 1.15, top(a) + h * 0.9, 0.02)]; return `<path d="${path(p)}" fill="${E.white}" stroke="${INK}" stroke-width="${f1(Math.max(1, w * 0.45))}"/>`; }).join("") + (k ? "" : ""); },
  // ink from the work: a thumb-wide smear and three splashes on his left cheek, one on the temple
  stain: (C, v) => { const { Q, seen, k } = C, col = mixc(E.mark, M.skinS, 0.28), blot = (ph, y, r, sd) => { if (seen(ph) < 0.1) return ""; const kx = 1 / 0.0072; return `<path d="${path(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, q = r * (0.72 + 0.5 * HO.hash(sd * 13 + i * 3.7)); return Q(ph + Math.cos(a) * q * kx, y + Math.sin(a) * q); }))}" fill="${col}"/>`; };
    return `<g opacity="${f1(0.9 * v)}">` + blot(49, 0.185, 0.034, 1) + blot(53, 0.235, 0.024, 2) + (k > 95 ? blot(42, 0.25, 0.011, 3) + blot(60, 0.16, 0.012, 4) + blot(-52, -0.13, 0.014, 5) + blot(46, 0.13, 0.009, 6) : "") + `</g>`; },
  over: (C) => C.fine ? C.ln([[-6, 0.442], [0, 0.45], [6, 0.442]], 0.4, { col: mixc(C.SK.s, INK, 0.15) }) : "",
};
export const BOY_EXPR = Object.keys(BOY.expr);
export const boyHead = (o) => paintHead(BOY, o);

// ---------- the person
const skin = () => ({ f: M.skin, s: M.skinS, l: M.skinL });
export function makeBoy(o = {}) {
  return cached("boy" + (o.id ?? ""), () => {
    const c = { robe: M.boyR, robeD: M.boyD, robeL: M.boyL, rope: M.rope, ropeD: M.ropeD }, cl = colour(c.robe, c.robeD, c.robeL), dark = mixc(c.robeD, INK, 0.12), prop = { ...grow(KATE_PROP, 0.84), head: 3.78, hw: 0.15 }, SK = skin(), sh = colour(mixc(c.robeD, "#4a4258", 0.45), mixc(c.robeD, INK, 0.5));
    // a rope tied in front: twist marks and a knot with two ends
    const rope = (q) => { const { S, w, k } = q, i = 0.35, at = (f, j = i) => S.pt(f, j), m = S.at(i).mid; let s = ""; for (let j = 0; j < 17; j++) { const f = m - 84 + j * 10.5; s += taperLine([at(f, -0.0), at(f + 5, 0.75)], w * 0.5, { col: c.ropeD, a: 0, b: 0 }); }
      const g = 8; if (S.seen(g, i) > 0.2) { const p = at(g), L = (a, b, l) => taperLine([p, [p[0] + a * k * 0.5, p[1] + b * k * 0.55], [p[0] + a * k, p[1] + b * k]], l, { a: 0, b: 0 }) + taperLine([p, [p[0] + a * k * 0.5, p[1] + b * k * 0.55], [p[0] + a * k, p[1] + b * k]], l - w * 1.5, { a: 0, b: 0, col: c.rope }), t = q.st.t ?? 0, sw = 0.02 * Math.sin(t * 2.1) + (q.st.swing?.rope ?? 0); s += L(-0.1 + sw, 0.33, 0.07 * k + w * 1.6) + L(0.09 + sw, 0.27, 0.07 * k + w * 1.6) + `<path d="${path([[p[0] - 0.085 * k, p[1] - 0.045 * k], [p[0] + 0.07 * k, p[1] - 0.06 * k], [p[0] + 0.09 * k, p[1] + 0.045 * k], [p[0] - 0.07 * k, p[1] + 0.06 * k]])}" fill="${c.rope}" stroke="${INK}" stroke-width="${f1(w * 1.1)}"/>`; }
      return s; };
    return person({
      id: o.id ?? "boy", kind: "child", prop, handLen: 0.43, headSize: 0.92, skin: SK, colours: c, hangOut: 0.27, neckR: 0.118, rings: ringsFor(prop, SHAPES.dress, { w: 0.96, n: 15 }), waist: prop.hip + 0.4, skirtLen: 0.82, onePiece: true,
      top: { c: cl, marks: (q) => shade(q.S, q.n, c.robeD, 0.45) + folds(q.S, q.n * 0.62, c.robeD, [-62, 58, 24], 0.4, 0) + wrap(q, { h0: prop.shoulder - 0.46, w: 31, band: 10, c: mixc(c.robe, c.robeD, 0.5), skin: SK, to: -40 }) + folds(q.S, q.n * 0.7, c.robeL, [-22, 84], 0.35, 0.1) },
      belt: { c: colour(c.rope, c.ropeD), low: -0.05, high: 0.055, wide: 1.05, art: rope },
      skirt: { rings: [[0, 0.42, 0.345], [0.4, 0.47, 0.395], [0.75, 0.505, 0.43], [1, 0.525, 0.45]].map(([s, w, d]) => ({ s, w, d })), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.robeD, 0.4) + folds(q.Q, q.m, c.robeD, [-140, -70, 64, 140, 30], 0.5, 0) + vline(q.Q, (v) => -34 + 6 * v, 0, q.m, INK, q.w * 0.8) + hline(q.Q, q.m * 0.84, dark, q.w * 0.55), over: (q) => (cos(q, 0) ? rope({ ...q }) : "") },
      seamArt: (q, Z) => shadeLow(Z, Z.n, c.robeD, 0.4),
      collar: (q) => ({ front: throat(q, { w: 31, skin: SK }) }),
      arm: { widths: [0.12, 0.112, 0.1, 0.085], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 1, widths: [0.19, 0.205, 0.215, 0.235], cloth: () => cl, cuff: 0.075, inside: (q) => { const { C, H, k } = q, n = C.length, l = [0.45, 0.68, 0.94].map((u) => C[Math.min(n - 1, Math.round(u * (n - 1)))]); return taperLine(l.map((p) => [p[0] + H(0.6) * 0.35, p[1] + H(0.6) * 0.2]), 0.035 * k, { col: mixc(c.robe, c.robeD, 0.55), a: 0.6, b: 0.3 }); } } },
      leg: { top: { h: prop.hip + 0.12, w: 0.37, d: 0.28 }, r: [0.185, 0.128, 0.098], hem: 1 }, legC: { f: SK.f, d: SK.s }, bareLegs: true, shorts: { c: sh, from: 0, to: 0.5, skin: 0.38, wide: 1.25 },
      foot: { w: 0.122, h: 0.165, ankle: 0.095, shaft: 0.095, up: 0.3, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
      head: headFor(boyHead, "boy"),
    });
  });
}
const cos = () => false;

// ---------- the poses
const EX = { stand: "calm", walk: "calm", trot: "proud", run: "run", lantern: "run", paint: "busy", wave: "laugh", jumpUp: "run", lookDown: "puzzled", ear: "horror", hold: "holdIn", flinch: "scared", hang: "beg", hug: "hugHappy" };
export const BOY_POSES = Object.keys(EX);
const brushOn = (c) => (c.brush === false ? null : { drip: 0, ...(typeof c.brush === "object" ? c.brush : {}) });
export const boyFace = (c, pose) => { const f = faceOf(c, EX[pose], 3); if ((pose === "hold") && c.head?.u === undefined && c.eu === undefined) f.u = soft(0.25, 0.9, c.u ?? 1); return f; };
// one standing instant: own = { root, bend, pitch, side, twist, feet .. }, hd = { yaw, nod, tilt } on top of st.head
export function boyAt(c, pose, own = {}, hd = {}) {
  const P = c.P ?? makeBoy(), t = c.t, b = c.breath ?? 1, le = c.lean ?? 0;
  const st = standing(P, { t, yaw: c.yaw ?? 0, pos: c.pos, seed: c.seed ?? 0, stance: P.prop.hw * 1.4, face: boyFace(c, pose), pose: { breath: Math.sin(t * (b > 1.4 ? 5.6 : 1.85) + (c.seed ?? 0)), breathAmp: (b > 1.4 ? 0.024 : 0.022) * b, ...own, pitch: (own.pitch ?? 0) + le * 0.5, bend: (own.bend ?? 0) + le * 0.5, head: headTurn(c, c.yaw ?? 0, hd) } });
  st._arms = { L: c.armL, R: c.armR }; st.seed = c.seed ?? 0; return st;
}
const kneelPose = (P, lean = 0) => { const K = kneelTall(P.prop, 10 + lean * 0.4, 1.55); return K; };
// hand targets that belong to his own body
export const onMouth = (st, S, press = 1) => { const g = sdOf(S); return { p: Hh(st, [g * 0.085, -0.315 + (S === "L" ? 0.012 : -0.022), 0.53 + (S === "R" ? 0.07 : 0) - 0.02 * press]), aim: HD(st, [-g * 0.8, 0.6, 0.06]), palm: HD(st, [-g * 0.1, 0, -1]), pose: "cover", pole: [0.55, -1, 0.15] }; };
export const onEar = (st, S) => { const g = sdOf(S); return { p: Hh(st, [g * 0.5, -0.1, 0.06]), aim: HD(st, [-g * 0.05, 0.95, -0.25]), palm: HD(st, [-g, 0, 0.1]), pose: "chest", pole: [1, -0.45, 0.2] }; };
const fistUp = (st, S, o = [0.12, -0.5, 0.5]) => ({ p: add(solved(st).J["shoulder" + S], X(st, [sdOf(S) * o[0], o[1], o[2]])), aim: X(st, [-sdOf(S) * 0.2, 0.55, 0.8]), palm: X(st, [-sdOf(S), 0, 0.1]), pose: "fist", swing: 25 });
const go = (st, S, r) => { const q = within(st, S, r); reach(st, S, q.p, q); return q; };
const withBrush = (c, st, S, dir) => { const b = brushOn(c); if (!b) return {}; const dr = c.drop ?? 0; if (dr > 0) return { front: (cam) => { const g = cam.px(gripWorld(st, S)), k = cam.k * st.P.headSize, a = 1.2 + 4.2 * dr, p = [g[0] - 0.12 * dr * k, g[1] + (0.05 * dr + 3.4 * dr * dr) * k]; return dr >= 1 ? "" : brushArt(p, [p[0] + Math.cos(a) * 0.42 * k, p[1] + Math.sin(a) * 0.42 * k], k, {}); } }; return { things: () => [brush(st, S, dir(st), b)] }; };
const BUILD = {
  stand: (c) => ({ people: [boyAt(c, "stand", { side: 1.2 * Math.sin(c.t * 0.9), twist: 2 * Math.sin(c.t * 0.7) }, { yaw: 3 * Math.sin(c.t * 0.8), tilt: 1.5 * Math.sin(c.t * 0.62) })] }),
  walk: (c, pose = "walk", o = {}) => { const P = c.P ?? makeBoy(), T = (o.T ?? 0.92) / (c.speed ?? 1), ph = c.t / T, q = walkPose(P, ph, { stride: o.stride ?? 1.25 }), st = boyAt(c, pose, { root: add(q.root, [0, o.up ?? 0, 0]), feet: q.feet, roll: q.roll, pitch: q.pitch + (o.pitch ?? 0), bend: q.bend + (o.bend ?? 0), twist: q.twist, legPole: [0.1, -0.3, 1] }, { yaw: -q.twist * 0.8, nod: 1.5 * Math.cos(TAU * 2 * ph) + (o.nod ?? 0), tilt: (o.tilt ?? 0) * Math.sin(TAU * ph) }), l = P.prop.ua + P.prop.fa;
    for (const S of ["L", "R"]) { const s = -sdOf(S) * Math.cos(TAU * (ph - 0.05)); hang(st, S, { fwd: l * (0.09 + (o.arm ?? 0.26) * s), bend: 0.3 + 0.55 * clamp(s), out: 0.03 }); } st.ph = ph; return { people: [st] }; },
  trot: (c) => { const r = BUILD.walk(c, "trot", { T: 0.66, stride: 1.05, nod: -7, bend: -4, arm: 0.42, tilt: 4 }), st = r.people[0], k = Math.cos(TAU * st.ph); go(st, "R", fistUp(st, "R", [0.16, -0.5 + 0.05 * k, 0.42 + 0.16 * k])); return { ...r, ...withBrush(c, st, "R", (s) => X(s, [-0.12, 0.92, 0.34])) }; },
  run: (c, pose = "run") => { const P = c.P ?? makeBoy(), R = (P._run ??= runMove({ a: P, dist: 90, style: "run" })), q = R.at(1.2 + c.t * (c.speed ?? 1)).people[0], st = boyAt(c, pose, { ...q.pose, hands: {} }, { nod: (q.pose.head?.nod ?? 0) * 0.5 - 2, yaw: q.pose.head?.yaw ?? 0 }); st.pose = { ...st.pose, hands: q.pose.hands }; st.hands = q.hands && Object.fromEntries(["L", "R"].map((S) => [S, { ...q.hands[S], aim: X(st, mv(Ry(-(q.yaw ?? 0)), q.hands[S].aim ?? [0, -1, 0.3])), thumb: X(st, mv(Ry(-(q.yaw ?? 0)), q.hands[S].thumb ?? [0, 0, 1])), target: null, touching: false }])); st._s = null; st.miss = {};
    return { people: [st], ...(pose === "run" && c.brush ? withBrush(c, st, "R", (s) => X(s, [-0.2, 0.75, 0.6])) : {}) }; },
  lantern: (c) => { const mode = c.move ?? "run", r = mode === "stand" ? { people: [boyAt(c, "lantern", {}, { yaw: 2 * Math.sin(c.t * 0.9) })] } : mode === "walk" ? BUILD.walk(c, "lantern") : BUILD.run(c, "lantern"), st = r.people[0], z = (c.swing ?? 1), w = mode === "run" ? TAU / 0.7 * (c.speed ?? 1) : mode === "walk" ? TAU / 0.92 * (c.speed ?? 1) : 1.7, amp = (mode === "run" ? 17 : mode === "walk" ? 10 : 3.5) * z, bob = mode === "stand" ? 0 : 0.05 * Math.sin(w * 2 * c.t), front = (c.carry ?? "side") === "front";
    if (c.expr === undefined && !c.head?.expr && mode === "stand") st.face.expr = "calm";
    go(st, "R", { p: add(solved(st).J.shoulderR, X(st, front ? [-0.1, -0.32 + bob, 0.95] : [-0.5, -0.34 + bob, 0.62])), aim: X(st, front ? [0.15, 0.25, 1] : [-0.45, 0.25, 0.85]), palm: X(st, [1, 0, 0.1]), pose: "fist", pole: [0.8, -0.9, -0.1] });
    const d = front ? [-0.25, 0.42, 0.75] : [-0.85, 0.42, 0.4]; return { ...r, things: () => [lanternStick(st, "R", X(st, d), { a: amp * Math.sin(w * c.t - 0.9) + 2 * z * Math.sin(1.9 * c.t), t: c.t, lit: c.lit ?? 1, l: 0.7 })], at: (cam) => ({ light: lanternStick(st, "R", X(st, d), { a: amp * Math.sin(w * c.t - 0.9) + 2 * z * Math.sin(1.9 * c.t), t: c.t, l: 0.7 }).light(cam) }) }; },
  paint: (c) => { const P = c.P ?? makeBoy(), K = kneelPose(P), t = c.t, rt = (c.rate ?? 1.5) * TAU, st = boyAt(c, "paint", { ...K, pitch: 5, bend: 6 + 1.5 * Math.sin(t * rt * 0.25), side: 2 }, { nod: 3, tilt: 5 + 2 * Math.sin(t * rt * 0.25), yaw: 0 }); let tip = null;
    if (c.cam && (c.to || c.tip)) { const a = c.stroke ?? 0.09, f = [a * Math.sin(t * rt) * 0.45, a * Math.sin(t * rt + 0.6)], q = c.tip ?? toWorld(c.cam, [c.to[0] + f[0] * c.k, c.to[1] + f[1] * c.k], c.depth ?? c.cam.z(solved(st).J.shoulderR) + 0.95), dir = unit(X(st, [0.12, 0.1 + 0.3 * f[1], 1])); tip = { q: c.tip ? add(q, [f[0], -f[1], 0]) : q, dir }; go(st, "R", { p: sub(tip.q, mul(dir, 0.42)), aim: X(st, [0.25, 0.3, 0.9]), palm: X(st, [0.9, -0.3, 0.2]), pose: "hold", pole: [0.7, -0.9, 0] }); st.miss = {}; }
    else go(st, "R", { p: add(solved(st).J.shoulderR, X(st, [0.12, -0.05, 0.85])), aim: X(st, [0.25, 0.3, 0.9]), palm: X(st, [0.9, -0.3, 0.2]), pose: "hold", pole: [0.7, -0.9, 0] });
    go(st, "L", { p: add(solved(st).J.hipL, X(st, [0.1, 0.02, 0.33])), aim: X(st, [-0.35, -0.6, 0.6]), palm: X(st, [-0.1, -0.5, -0.8]), pose: "relax", pole: [0.9, -0.4, -0.4] });
    return { people: [st], ...withBrush(c, st, "R", () => tip?.dir ?? X(st, [0.12, 0.1, 1])), solids: [] }; },
  wave: (c) => { const P = c.P ?? makeBoy(), K = kneelPose(P), u = soft(0, 1, c.u ?? 1), w = Math.sin(c.t * 9.5), st = boyAt(c, "wave", { ...K, pitch: 1, bend: 1 - 4 * u, side: -3 * u }, { nod: -4 * u, tilt: -5 * u + 2 * w * u }), a = { p: add(solved(st).J.shoulderR, X(st, [0.12, -0.05, 0.85])), aim: X(st, [0.25, 0.3, 0.9]), palm: X(st, [0.9, -0.3, 0.2]), pose: "hold", pole: [0.7, -0.9, 0] }, b = { p: add(solved(st).J.shoulderR, X(st, [-0.42 + 0.16 * w, 0.36, 0.55])), aim: X(st, [-0.1 + 0.35 * w, 0.9, 0.3]), palm: X(st, [0.2, 0, 1]), pose: "hold", pole: [0.9, -0.7, 0] };
    blendReach(st, "R", within(st, "R", a), within(st, "R", b), u, { arc: 0.05 }); go(st, "L", { p: add(solved(st).J.hipL, X(st, [0.1, 0.02, 0.33])), aim: X(st, [-0.35, -0.6, 0.6]), palm: X(st, [-0.1, -0.5, -0.8]), pose: "relax", pole: [0.9, -0.4, -0.4] }); return { people: [st], ...withBrush(c, st, "R", (s) => X(s, [0.25 + 0.4 * w * u, 0.35 + 0.5 * u, 0.8 - 0.5 * u])) }; },
  jumpUp: (c) => { const P = c.P ?? makeBoy(), Kn = (P._kn ??= kneelMove({ a: P, stay: 0.1 })), t1 = 0.3 + 1.45 + 0.1, u = clamp(c.u ?? 0), q = Kn.at(t1 + 1.45 * u).people[0], hop = Math.sin(Math.PI * clamp((u - 0.62) / 0.38)) * 0.22, st = boyAt({ ...c, pos: [0, hop, 0] }, "jumpUp", { ...q.pose, hands: {} }, { nod: -4 }); for (const S of ["L", "R"]) { const s = sdOf(S), e = soft(0, 0.6, u); go(st, S, { p: add(solved(st).J["shoulder" + S], X(st, [s * (0.2 + 0.25 * e), -0.75 + 0.35 * hop / 0.22 + 0.2 * e, 0.45])), aim: X(st, [s * 0.2, -0.4 + 0.9 * e, 0.8]), palm: X(st, [-s, 0, 0.1]), pose: "fist", swing: 35 }); } return { people: [st], ...withBrush(c, st, "R", (s) => X(s, [-0.2, 0.7, 0.6])) }; },
  lookDown: (c) => { const u = soft(0, 1, c.u ?? 1), st = boyAt(c, "lookDown", { bend: 12 * u, pitch: 2 * u, side: 2 * u, twist: -4 * u }, { nod: 34 * u, tilt: -5 * u }); st.face.look = [st.face.look[0], st.face.look[1] + 0.5 * u]; hang(st, "L", { out: 0.05 + 0.08 * u, bend: 0.3 }); go(st, "R", fistUp(st, "R", [0.24, -0.72, 0.36])); return { people: [st], ...withBrush(c, st, "R", (s) => X(s, [-0.35, 0.2, 0.9])) }; },
  ear: (c) => { const u = soft(0, 1, c.u ?? 1), st = boyAt(c, "ear", { bend: -2 * u, side: -2 * u, root: [0, (c.P ?? makeBoy()).prop.hip - 0.014 - 0.03 * u, -0.05 * u] }, { nod: 2 * u, tilt: 4 * u }), S = "L", r = within(st, S, onEar(st, S)); u < 1 ? blendReach(st, S, hanging(st, S), r, u, { arc: 0.06, via: X(st, [0.35, 0, 0.45]), aimVia: X(st, [0.4, 0, 0.7]) }) : reach(st, S, r.p, r); go(st, "R", fistUp(st, "R", [0.24, -0.72, 0.36])); return { people: [st], ...withBrush(c, st, "R", (s) => X(s, [-0.35, 0.2, 0.9])) }; },
  hold: (c) => { const u = soft(0, 1, c.u ?? 1), sh = (c.shake ?? 0.6) * u, tr = (f, s = 0) => Math.sin(c.t * f + s) * sh, hit = Math.exp(-((((c.u ?? 1) - 0.92) / 0.09) ** 2)), st = boyAt(c, "hold", { bend: 4 * u + 0.5 * tr(23), side: 0.7 * tr(17), root: [0.006 * tr(29), (c.P ?? makeBoy()).prop.hip - 0.014 - 0.05 * u + 0.004 * tr(26), -0.05 * u - 0.03 * hit] }, { nod: 5 * u - 3 * hit, tilt: 0.9 * tr(21, 1), yaw: 0.8 * tr(14) });
    for (const S of ["L", "R"]) { const v = clamp(S === "R" ? u * 1.06 : u * 1.12 - 0.1), g = sdOf(S), r = within(st, S, onMouth(st, S)), h = hanging(st, S); v < 1 && u < 1 ? blendReach(st, S, h, r, v, { arc: 0.02, via: X(st, [g * 0.22, 0, 0.5]), aimVia: X(st, [g * 0.2, 0, 0.8]) }) : reach(st, S, r.p, r); } return { people: [st] }; },
  flinch: (c) => { const u = soft(0, 1, c.u ?? 1), st = boyAt(c, "flinch", { bend: -5 * u, pitch: -3 * u, breathSh: 0.02, root: [0, (c.P ?? makeBoy()).prop.hip - 0.014 - 0.08 * u, -0.12 * u] }, { nod: 10 * u, tilt: 5 * u }); st.face.blink = Math.max(st.face.blink, 0.75 * u * (1 - soft(0.9, 1, c.open ?? 0))); for (const S of ["L", "R"]) { const g = sdOf(S), r = within(st, S, { p: add(solved(st).J.chest, X(st, [g * 0.2, -0.22 + 0.06 * g, 0.62])), aim: X(st, [-g * 0.3, 0.95, 0.1]), palm: X(st, [-g * 0.2, 0, 1]), pose: "relax", pole: [0.7, -1, 0] }); u < 1 ? blendReach(st, S, hanging(st, S), r, u, { arc: 0, via: X(st, [g * 0.1, 0, 0.35]) }) : reach(st, S, r.p, r); } return { people: [st] }; },
  hang: (c) => { const u = c.tug ?? 0.5, P = c.P ?? makeBoy(), le = 13 + 9 * u, st = boyAt(c, "hang", { pitch: -le * 0.55, bend: -le * 0.35, root: [0, P.prop.hip - 0.12 - 0.06 * u, -0.3 - 0.12 * u], feet: { L: { ball: [0.2, 0, 0.32], yaw: 6, planted: true }, R: { ball: [-0.17, 0, -0.1], yaw: -10, planted: true } }, side: 3 * Math.sin(c.t * 5) * u }, { nod: -12 + 3 * Math.sin(c.t * 5), tilt: 4 * Math.sin(c.t * 2.5) });
    if (c.cam && (c.to || c.gripAt)) for (const S of ["L", "R"]) { const g = sdOf(S), G = c.gripAt ?? toWorld(c.cam, c.to, c.depth ?? c.cam.z(solved(st).J.chest) + 0.35); go(st, S, { p: add(G, add(X(st, [g * 0.09, 0, 0]), [0, S === "L" ? 0.13 : -0.12, 0])), aim: X(st, [-g * 0.25, 0.75, 0.7]), palm: X(st, [-g, 0, 0.2]), pose: "grip", pole: [0.75, -0.9, 0] }); } return { people: [st] }; },
  hug: (c) => { const P = c.P ?? makeBoy(), u = soft(0, 1, c.u ?? 1), st = boyAt(c, "hug", { bend: 5 * u, pitch: 6 * u, side: 3 * u + 1.2 * Math.sin(c.t * 1.8) }, { nod: -4, tilt: 9 * u }); if (c.cam) for (const S of ["L", "R"]) { const g = sdOf(S), r = within(st, S, { p: c.to ? toWorld(c.cam, c.to, c.cam.z(solved(st).J.chest) + (S === "L" ? 0.5 : 0.1)) : add(solved(st).J.chest, X(st, [g * 0.2, -0.05, 1])), aim: X(st, [-g * 0.5, 0.15, 0.8]), palm: X(st, [-g, 0, 0]), pose: "chest", pole: [0.9, -0.5, 0] }); u < 1 ? blendReach(st, S, hanging(st, S), r, u, {}) : reach(st, S, r.p, r); } return { people: [st] }; },
};
export const boyBuild = (pose, c) => { if (!BUILD[pose]) throw new Error(`boy: no pose "${pose}" (have ${BOY_POSES.join(", ")})`); return BUILD[pose](c); };
export function boy(pose, st = {}) { const o = { x: 540, y: 900, k: 220, yaw: 0, t: 0, ...st, at: st.anchor }; return stage(o, (c) => boyBuild(pose, { ...c, ...(c.ref ? { drop: 0 } : {}) })); }

// ---------- shot 22: the bare foot, very big; a black drop falls on it and runs between the toes
export function boyFoot(o) {
  const { x, y, k } = o, u = clamp(o.u ?? 0), w = lineW(k) * 0.62, id = uid("f"), T = (a, b) => [x + a * k, y + b * k], SK = skin(), P = (L) => path(L.map(([a, b, c]) => (c ? [...T(a, b), 1] : T(a, b))));
  const foot = P([[-0.155, -0.72], [-0.17, -0.5], [-0.235, -0.26], [-0.275, -0.02], [-0.25, 0.16], [-0.16, 0.22], [0.02, 0.235], [0.19, 0.2], [0.27, 0.09], [0.255, -0.1], [0.19, -0.3], [0.155, -0.5], [0.165, -0.72]]), toes = [[-0.178, 0.205, 0.088, 0.12], [-0.058, 0.247, 0.056, 0.088], [0.05, 0.24, 0.05, 0.08], [0.146, 0.212, 0.046, 0.07], [0.227, 0.158, 0.042, 0.062]];
  const toe = ([a, b, rx, ry]) => P([[a - rx, b - ry * 0.7], [a - rx * 0.98, b + ry * 0.35], [a - rx * 0.45, b + ry], [a + rx * 0.45, b + ry], [a + rx * 0.98, b + ry * 0.35], [a + rx, b - ry * 0.7], [a, b - ry * 1.1]]), Z = (d, f, q = "") => `<path d="${d}" fill="${f}" ${q}/>`, ST = `stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"`;
  const D = [foot, ...toes.map(toe)], land = clamp((u - 0.4) / 0.6), fall = clamp(u / 0.4), hit = T(-0.055, 0.02); let s = `<ellipse cx="${f1(x + 0.02 * k)}" cy="${f1(y + 0.24 * k)}" rx="${f1(0.42 * k)}" ry="${f1(0.13 * k)}" fill="${M.pathD}" opacity=".55"/>` + D.map((d) => Z(d, INK, ST)).join("") + `<clipPath id="${id}">${D.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${id})">` + D.map((d) => Z(d, mixc(SK.f, SK.s, 0.6))).join("") + `<g transform="translate(${f1(0.035 * k)} ${f1(-0.04 * k)})">` + D.map((d) => Z(d, SK.f)).join("") + `</g>`;
  s += [0, 1, 2, 3].map((i) => { const a = toes[i], b = toes[i + 1], m = (a[0] + a[2] + b[0] - b[2]) / 2; return taperLine([T(m - 0.004, 0.09 + 0.012 * i), T(m, 0.16), T(m + 0.002, 0.27)], w * 1.1, { a: 0.5, b: 0 }); }).join("") + taperLine([T(-0.12, -0.42), T(-0.16, -0.2), T(-0.15, -0.02)], w, { col: SK.s, a: 0.6, b: 0.6 }) + Z(P([[0.05, -0.62], [0.09, -0.4], [0.13, -0.16], [0.1, -0.14], [0.05, -0.36]]), M.skinL, `opacity=".6"`);
  s += Z(P([[-0.15, 0.24], [-0.19, 0.24], [-0.215, 0.27], [-0.18, 0.305], [-0.145, 0.285]]), M.skinL, `opacity=".55"`);
  if (land > 0) { const q = soft(0, 0.35, land), r = soft(0.2, 1, land), blot = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU, z = (0.03 + 0.028 * HO.hash(i * 5.1)) * (0.4 + 0.6 * q); return [hit[0] + Math.cos(a) * z * k * 1.25, hit[1] + Math.sin(a) * z * k * 0.8]; }), run = [[-0.06, 0.03], [-0.098, 0.1], [-0.112, 0.17], [-0.108, 0.25], [-0.112, 0.34]], n = 1 + r * 3.99, L = run.slice(0, Math.floor(n) + 1).map((p) => T(...p)); const i = Math.min(3, Math.floor(n)), e = n - i; if (i < 4) L.push(T(lerp(run[i][0], run[i + 1][0], e), lerp(run[i][1], run[i + 1][1], e))); s += Z(path(blot), E.mark) + (r > 0 ? taperLine(L, 0.045 * k, { col: E.mark, a: 0, b: 0 }) : "") + `<ellipse cx="${f1(hit[0] - 0.016 * k)}" cy="${f1(hit[1] - 0.014 * k)}" rx="${f1(0.014 * k)}" ry="${f1(0.007 * k)}" fill="${E.deepLit}"/>`; }
  s += `</g>` + Z(P([[-0.155, -0.9, 1], [-0.24, -0.7], [-0.23, -0.66, 1], [0.24, -0.66, 1], [0.25, -0.7], [0.18, -0.9, 1]]), "none");
  if (land > 0 && land < 0.5) for (const [a, b, r] of [[-0.12, -0.09, 0.012], [0.09, -0.12, 0.015], [0.02, -0.16, 0.009]]) { const q = land * 2; s += `<circle cx="${f1(hit[0] + a * k * q * 1.3)}" cy="${f1(hit[1] + b * k * Math.sin(Math.PI * q))}" r="${f1(r * k)}" fill="${E.mark}"/>`; }
  if (fall < 1) { const yy = hit[1] - (1 - fall * fall) * 1.25 * k, r = 0.042 * k; s += Z(path([[hit[0], yy - r * 2.7, 1], [hit[0] + r, yy - r * 0.2], [hit[0], yy + r], [hit[0] - r, yy - r * 0.2]]), E.mark, `stroke="${INK}" stroke-width="${f1(w * 0.6)}"`) + `<ellipse cx="${f1(hit[0] - r * 0.35)}" cy="${f1(yy - r * 0.2)}" rx="${f1(r * 0.18)}" ry="${f1(r * 0.36)}" fill="${E.deepLit}"/>`; }
  return { svg: s, back: "", front: s, hands: "", at: { drop: hit } };
}

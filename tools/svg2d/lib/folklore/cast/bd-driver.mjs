// Only in the mirror: THE DRIVER, whole man: movement base body (person(), reach(), scene()) + his head + the white towel. A2, 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as DR from "./folklore/cast/bd-driver.mjs";      per frame: BD.resetIds(); DR.resetIds(); BD.mood("night"); then
//   const d = DR.driver(pose, st)    -> { back, body, front, hands, at, notes }      draw: set.back, d.back, d.body, d.front, (steering wheel, dash, mirror), d.hands
//        d.hands = hands + wrists (wheel), or the whole free forearm with the flying towel: it goes over wheel, dash and mirror. body holds the forearms too, so the dash may cover them
//   st, all poses: x, y, k = head centre at rest + px per hh (default: the plan's view) | yaw = BODY (+ faces screen right) | headYaw headPitch headRoll = the head on top of the body
//        expr look talk blink sweat tear grey wet t seed rim   = driverHead() (its own header) | lean 0..1 toward the wheel / camera | breath (default 1) | shrug 0..1
//        dark 0..1 = he is a dark shape near the camera | past: (t) => ({ x, y, roll }) = the head's place earlier: hair and towel ends lag
//        towel: "neck" (default in wheel, bust, profile, rear) | "none" (default outside) | belt 0..1 (default 1 in wheel) + beltFrom [x, y] = its anchor on the door post
//        ride 0..1 = the towel ends swing with the taxi's shake (default 1 inside, 0 outside); sway: (t) => deg = a push of your own (a bend, the brake). lit "left" | "right". shirt, skin and light follow BD.mood()
//        pressed 0..1 = three finger dents press into the shirt on his shoulder (screen left in front views); nobody is there
//   poses  "wheel"     shots 1, 2, 11, 12, 20. st.hands [[x, y] screen left, [x, y] screen right] (default BP.TWIN.hands), steer deg (-15..15) carries the hands round the wheel
//                      free: { do: "towel" | "eyes" | "pull", u 0..1 } his hand nearest the mirror leaves the rim and comes back:
//                        the free move runs only while 0 < u < 1: before pull (u 0) and after towel (u 1) the SET draws the towel on the mirror; after pull the set draws it on the dash
//                        towel (11, about 1.5 s): takes the towel from his neck, throws it up; at u .8 it lies spread over st.mirror (default the plan's), from there the set's towel takes over (over: .72 = already from that u on)
//                        eyes (20, about 1.8 s): wipes his eyes      pull (20, about 1.2 s): takes the towel off the mirror and drops it on the dash (st.dashAt [x, y]); fly: false = the hand only (the set's towelOff runs into at.gripR)
//          "bust"      FACE, TURN, SMALL, REVEAL: shoulders, collar, arms hang        "rear"  19: the same, big and dark
//          "profile"   6, 16. mic 0..1 = the near hand lifts the microphone to his lips (draw the prop at at.grip, angle at.gripAng, BEFORE d.hands: the lobes close over it; it stands .15 k in front of his lips); yaw -90 turns the whole pose; hands[1] = the wheel at the right edge
//          "stand"     22: feet on the ground, weight on one leg, near hand on st.dent [x, y]
//          "behind"    28: over his shoulder. give 0..1 = he lifts his hand and lays it on st.reach [x, y] (default the plan's HAND.reach); his head is turned 24 deg less than his back (headYaw -24), so cheek, brow and moustache are seen; step 0..1 = half a step nearer
//          "handsPast" 24: only the two forearms and hands from his own eyes. hands [[x, y], [x, y]], grip 0..1
//   at = the head's at + { neck, shoulderL, shoulderR, wristL, wristR, gripL, gripR (HIS left / right), grip, gripAng, press, towel }
//   DR.makeDriver(o) = the person for any move of the base (MOVES), o = { grey, wet, dark, towel }
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
import * as BP from "../../legend-bd-plan.mjs";
import { driverHead, toneOf, lean } from "./bd-driver-head.mjs";
import { curve, brush } from "./kun-heads.mjs";
import { camera, scene, reach, solved, resetIds } from "../base/figure.mjs";
import { person, SHAPE, ringsFor, onArm, blob, ringPts, chainHulls } from "../base/wardrobe.mjs";
import { colour, trousers } from "../base/garments.mjs";
import { standing } from "../base/stand.mjs";
import { HANDS, INK as BINK, lineW, hand, mixc } from "../base/limbs.mjs";
import { TOM_PROP } from "../base/people/grave.mjs";
import { chain } from "../stock/life.mjs";
import { logArm, logHand } from "../../limbs.mjs";
import { add, mul, mv, lerp, clamp } from "../../kit/skeleton.mjs";
export { resetIds };
const { M, E, mix, hash, uid } = BD, D2R = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const fillP = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`, wrapA = (a) => ((a + 540) % 360 + 360) % 360 - 180;
export const DRIVER_PROP = { ...TOM_PROP, H: 6.45, hip: 3.3, shoulder: 5.0, neck: 5.22, head: 5.92, sw: 0.52 };
// two more grips of the one simple hand (the base's units): round the rim of a wheel, thumb along it; and the open, giving hand
HANDS.rim ??= { arm: 0, f: HANDS.fist.f, fw: .07, tw: [.12, .092], grip: [.4, .0], m: [[0, -.165], [.12, -.25], [.28, -.315], [.46, -.32], [.62, -.275], [.71, -.15], [.735, 0], [.705, .15], [.61, .275], [.42, .33], [.19, .265], [0, .165]], t: [[.16, -.1], [.3, -.26], [.43, -.36], [.56, -.37]], n: [[[.735, -.075], [.64, -.085], [.52, -.075]], [[.715, .1], [.62, .095], [.5, .1]]] };

// ---------- the painter on the shirt. phi = degrees round the body (0 front, + his left), u = 0 hip .. 1 shoulder line .. 1.15 collar
function painter(q) {
  const { S, k, iOf, P } = q, H = P.prop, at = (u) => iOf(H.hip + u * (H.shoulder - H.hip)), mid = (i) => S.at(i).mid;
  const B = (phi, u) => { const i = at(u), m = mid(i); return S.pt(m + clamp(wrapA(phi - m), -88, 88), i).slice(0, 2); }, V = (d, u) => { const i = at(u); return S.pt(mid(i) + d, i).slice(0, 2); }, see = (phi, u) => sm(.0, .3, Math.cos(wrapA(phi - mid(at(u))) * D2R));   // B: glued to the body. V: glued to the light (d = degrees away from us)
  const line = (L, w, c, op = 1) => { const v = L.reduce((a, [f, u]) => a + see(f, u), 0) / L.length; return v < .15 ? "" : brush(L.map((p) => B(...p)), L.map((p, i) => w * k * (i === 0 || i === L.length - 1 ? .12 : 1) * see(...p)), c, op); };
  const form = (L, c, op, cor = []) => { const v = L.reduce((a, [f, u]) => a + see(f, u), 0) / L.length; return v < .2 ? "" : fillP(curve(L.map((p) => B(...p)), cor), c, op * sm(.2, .5, v)); };
  return { B, V, see, line, form };
}
function shirtPaint(q, o, C) {
  const { B, V, line, form } = painter(q), k = q.k, w = o.lit === "right" ? -1 : 1, fine = sm(90, 200, k); let s = "";
  // hand-cut shadow side, a second deeper tone at its edge, and the light on the other shoulder
  s += fillP(curve([V(w * 92, 0), V(w * 92, .4), V(w * 92, .8), V(w * 92, 1.02), V(w * 66, 1.0), V(w * 58, .86), V(w * 66, .72), V(w * 40, .56), V(w * 50, .4), V(w * 34, .2), V(w * 38, -.02)], [0, 3, 10]), C.shirtS, .5);
  s += fillP(curve([V(w * 92, 0), V(w * 92, .4), V(w * 92, .8), V(w * 78, .74), V(w * 66, .5), V(w * 70, .3), V(w * 58, 0)], [0, 2, 6]), mix(C.shirtS, E.ink, .22), .55);
  s += fillP(curve([V(-w * 80, 1.0), V(-w * 40, 1.0), V(-w * 26, .9), V(-w * 34, .78), V(-w * 52, .74), V(-w * 62, .6), V(-w * 76, .64), V(-w * 86, .84)]), C.shirtL, .55) + fillP(curve([V(-w * 30, .56), V(-w * 14, .6), V(-w * 10, .46), V(-w * 22, .3), V(-w * 38, .26), V(-w * 44, .42)]), C.shirtL, .32);
  s += fillP(curve([V(-w * 92, .7), V(-w * 74, .66), V(-w * 66, .5), V(-w * 74, .34), V(-w * 70, .1), V(-w * 92, .06)], [0, 5]), C.shirtS, .5);
  // front: cloth pulled between armpit, buttons and belly
  const F = C.fold, f = (L, wd = .022, op = .85) => line(L, wd * lerp(1.4, 1, fine), F, op);
  for (const g of [-1, 1]) {
    s += form([[g * 66, .9], [g * 48, .8], [g * 34, .66], [g * 44, .7], [g * 60, .74]], C.shirtS, .7, [0, 2]) + form([[g * 64, .58], [g * 44, .5], [g * 22, .46], [g * 42, .42], [g * 62, .44]], C.shirtS, .55, [0, 2]) + form([[g * 60, .22], [g * 36, .27], [g * 14, .24], [g * 34, .16], [g * 58, .1]], C.shirtS, .6, [0, 2]);
    s += f([[g * 68, .92], [g * 52, .84], [g * 40, .72], [g * 35, .62]]) + f([[g * 66, .8], [g * 57, .72], [g * 52, .6]], .016) + f([[g * 60, .56], [g * 42, .5], [g * 24, .475]], .016, .7) + f([[g * 58, .3], [g * 38, .28], [g * 18, .25]], .018, .75);
  }
  // button strip, buttons, pocket on his left
  s += form([[-7.5, 1.0], [-7.5, .5], [-7.5, 0], [-12, 0], [-12, .5], [-10, .97]], C.shirtS, .55) + line([[7, .98], [7, .66], [7, .33], [7, 0]], .011, F, .55) + line([[-7, 1.0], [-7, .72], [-7, .45], [-7, .2], [-7, -.02]], .02, C.line);
  for (const u of [.86, .56, .26]) if (Math.cos(wrapA(0 - q.S.at(q.iOf(q.P.prop.hip + u * 1.7)).mid) * D2R) > .25) { const p = B(0, u), r = .031 * k; s += line([[-6, u - .015], [-14, u - .05], [-24, u - .06]], .014, F, .6) + fillP(curve([[p[0] - r, p[1]], [p[0], p[1] - r], [p[0] + r, p[1]], [p[0], p[1] + r]]), C.ink) + fillP(curve([[p[0] - r * .6, p[1] - r * .1], [p[0], p[1] - r * .7], [p[0] + r * .6, p[1]], [p[0], p[1] + r * .5]]), C.button) + fillP(curve([[p[0] - r * .35, p[1] - r * .3], [p[0], p[1] - r * .55], [p[0] + r * .2, p[1] - r * .2]]), C.shirtL, .8); }
  const PK = [[20, .72], [35, .725], [50, .715], [50, .56], [49, .44], [35, .39], [21, .44], [20, .57]];
  s += form(PK.map(([a, u]) => [a + 2.5, u - .018]), C.shirtS, .7, [0, 2, 4, 6]) + form(PK, C.shirt, .85, [0, 2, 4, 6]) + form([[44, .7], [50, .715], [50, .44], [35, .39], [40, .46], [44, .55]], C.shirtS, .55, [1, 3]) + line(PK, .017, C.line) + line([PK[0], PK[1], PK[2]], .022, C.line) + line([[21.5, .675], [35, .68], [48.5, .67]], .009, F, .8);
  // from behind: yoke, middle fold, pull at the shoulder blades
  s += line([[112, .9], [146, .865], [180, .855], [214, .865], [248, .9]], .02, C.line) + line([[176, .85], [176, .6], [175, .3], [176, .02]], .017, F, .9) + line([[186, .85], [187, .62], [187, .35]], .012, F, .6) + form([[176, .85], [186, .85], [190, .5], [186, .1], [176, .1]], C.shirtS, .4);
  for (const g of [-1, 1]) s += form([[g * 112, .82], [g * 132, .7], [g * 152, .52], [g * 136, .54], [g * 114, .66]], C.shirtS, .7, [0, 2]) + f([[g * 112, .84], [g * 130, .72], [g * 146, .54]]) + f([[g * 114, .6], [g * 134, .44], [g * 154, .38]], .016, .7) + f([[g * 118, .3], [g * 142, .22], [g * 164, .2]], .016, .7);
  if (q.k > 150) { let a = "", b = ""; for (let i = 0; i < 70; i++) { const d = -80 + 160 * hash(i * 3.3), u = 1.02 * hash(i * 5.9 + 1), p = V(d, u); if (p[1] > 1990) continue; const l = k * (.012 + .03 * hash(i)), z = `M${R1(p[0])},${R1(p[1])}q${R1(l)},${R1(-l * .4)} ${R1(l * 2)},${R1(l * .15)}q${R1(-l)},${R1(l * .45)} ${R1(-l * 2)},${R1(-l * .15)}Z`; if (d * w < 10) a += z; else b += z; } s += `<path d="${a}" fill="${C.shirtL}" opacity=".32"/><path d="${b}" fill="${C.shirtS}" opacity=".3"/>`; }
  if (o.wet) { const W = (g) => fillP(curve([V(g * 92, 1.1), V(g * 8, 1.16), V(g * 10, .94), V(g * 20, .74 + .02 * g), V(g * 28, .86), V(g * 40, .66), V(g * 50, .8), V(g * 66, .52), V(g * 92, .6)], [0, 1, 8]), C.wetC, .62 * o.wet); s += W(1) + W(-1) + line([[-30, .5], [-31, .36], [-29, .28]], .03, C.wetC, .5 * o.wet) + line([[28, .42], [30, .26], [28, .16]], .03, C.wetC, .5 * o.wet); }
  if (C.rim) { const L = [.12, .3, .5, .7, .86, .97, 1.02]; for (const g of [-1, 1]) s += brush(L.map((u) => V(g * 84, u)), L.map((_, i) => k * (g === -w ? .026 : .016) * [.1, .8, 1, .7, 1, 1, .1][i]), C.rim, g === -w ? .7 : .4); }
  return s;
}
// sleeve and bare forearm: a = 0 shoulder .. 1 elbow .. 2 wrist, v = -1..1 across
function sleevePaint(z, o, C) { const A = onArm(z), k = z.k, N = z.C.length, T = (u, v) => { const j = Math.max(0, Math.min(N - 2, Math.floor(u * (N - 1)))), e = u * (N - 1) - j, p = L2(z.C[j], z.C[j + 1], e), t = Math.atan2(z.C[j + 1][1] - z.C[j][1], z.C[j + 1][0] - z.C[j][0]), h = z.H(clamp(u)) * v; return [p[0] - Math.sin(t) * h, p[1] + Math.cos(t) * h]; }; void A;
  const t0 = T(.5, 1), t1 = T(.5, -1), g = ((t0[0] - t1[0]) * (o.lit === "right" ? -1 : 1) > 0) ? 1 : -1, F = C.fold, b = (L, w, c, op) => brush(L.map((p) => T(...p)), L.map((_, i) => k * w * (i === 0 || i === L.length - 1 ? .12 : 1)), c, op);
  const sm1 = curve([T(.1, -1.05), T(.045, -.5), T(.03, 0), T(.045, .5), T(.1, 1.05)], [], false); return `<path d="${sm1}" fill="none" stroke="${C.line}" stroke-width="${R1(.013 * k)}"/>` + fillP(curve([T(.0, g * 1.1), T(.4, g * 1.1), T(1, g * 1.1), T(1, g * .25), T(.8, g * .45), T(.62, g * .3), T(.45, g * .55), T(.2, g * .5)], [0, 2, 3]), C.shirtS, .6) + fillP(curve([T(.12, -g * .9), T(.5, -g * 1), T(.8, -g * .9), T(.7, -g * .5), T(.45, -g * .55), T(.25, -g * .35)]), C.shirtL, .5)
    + fillP(curve([T(.42, g * 1), T(.55, g * .1), T(.66, -g * .3), T(.68, g * .1), T(.62, g * 1)], [2]), C.shirtS, .6) + b([[.36, g * .95], [.5, g * .3], [.6, -g * .3]], .02, F, .9) + b([[.62, g * .95], [.7, g * .4], [.74, -g * .1]], .017, F, .8) + b([[.9, -1.05], [.893, -.4], [.893, .4], [.9, 1.05]], .012, F, .8)
    + (o.wet ? fillP(curve([T(-.1, -1.1), T(.4, -1.1), T(.62, -.5), T(.48, 0), T(.7, .5), T(.45, 1.1), T(-.1, 1.1)]), C.wetC, .55 * o.wet) : "") + (C.rim ? b([[.1, -g * .9], [.4, -g * .9], [.7, -g * .9], [.97, -g * .9]], .022, C.rim, .65) : "");
}
function skinPaint(z, o, C) { const N = z.C.length, k = z.k, T = (u, v) => { const j = Math.min(N - 2, Math.floor(clamp(u, 0, .999) * (N - 1))), e = u * (N - 1) - j, p = L2(z.C[j], z.C[j + 1], e), t = Math.atan2(z.C[j + 1][1] - z.C[j][1], z.C[j + 1][0] - z.C[j][0]), h = z.H(clamp(u)) * v; return [p[0] - Math.sin(t) * h, p[1] + Math.cos(t) * h]; };
  const a = T(.7, 1), b = T(.7, -1), g = ((a[0] - b[0]) * (o.lit === "right" ? -1 : 1) + (a[1] - b[1]) * .5) > 0 ? 1 : -1, br = (L, w, c, op) => brush(L.map((p) => T(...p)), L.map((_, i) => k * w * (i === 0 || i === L.length - 1 ? .1 : 1)), c, op);
  let s = fillP(curve([T(0, g * 1.1), T(.5, g * 1.1), T(1, g * 1.1), T(1, g * .35), T(.86, g * .4), T(.7, g * .1), T(.55, g * .35), T(.4, g * .2), T(.2, g * .4)], [0, 2, 3]), C.skinS, .58) + fillP(curve([T(.5, g * 1.1), T(1, g * 1.1), T(.95, g * .72), T(.7, g * .58), T(.6, g * .75)], [0, 1]), mix(C.skinS, E.ink, .28), .5) + fillP(curve([T(.56, -g * .8), T(.75, -g * .85), T(.95, -g * .7), T(.85, -g * .4), T(.68, -g * .35)]), C.skinL, .55);
  if (k > 150) { let h = ""; for (let i = 0; i < 16; i++) { const u = .56 + .4 * hash(i * 2.7), v = -.75 + 1.4 * hash(i * 4.9), p = T(u, v), q = T(u + .045, v + .12 * (hash(i) - .2)); h += `M${R1(p[0])},${R1(p[1])}L${R1(q[0])},${R1(q[1])}`; } s += `<path d="${h}" stroke="${C.lineS}" stroke-width="${R1(Math.max(1, .007 * k))}" stroke-linecap="round" opacity=".55"/>`; }
  return s + (C.rim ? br([[.5, -g * .9], [.65, -g * .92], [.8, -g * .9], [.98, -g * .9]], .017, C.rim, .5) : "");
}
// the base's mitten gets the third tone, light on its back and soft hollows between the lobes: found again in the svg by its own outline
function paintHands(svg, C) {
  return svg.replace(/<defs><path id="(mbh\d+)" d="(M[^"]+)"\/><\/defs>(<use[^>]*\/>)(.*?)<clipPath id="\1c">(.*?)<\/clipPath><g clip-path="url\(#\1c\)">(.*?)<\/g>/g, (_all, id, d, use, mid, clip, inner) => {
    const v = d.match(/-?(?:\d+\.?\d*|\.\d+)/g).map(Number); let x = v[0], y = v[1]; const P = [[x, y]]; for (let i = 2; i + 5 < v.length; i += 6) { x += v[i + 4]; y += v[i + 5]; P.push([x, y]); }
    const a = P[0], b = P[11], S = Math.hypot(b[0] - a[0], b[1] - a[1]) / .325, W = L2(a, b, .5), dn = [(b[0] - a[0]) / (S * .325), (b[1] - a[1]) / (S * .325)], tip = P[6], sx = Math.sign(dn[1] * (tip[0] - W[0]) - dn[0] * (tip[1] - W[1])) || 1, fw = [dn[1] * sx, -dn[0] * sx], T = (p, q) => [W[0] + (fw[0] * p + dn[0] * q) * S, W[1] + (fw[1] * p + dn[1] * q) * S];
    const L = Math.hypot(tip[0] - W[0], tip[1] - W[1]) / S, u = (q) => q * L, low = dn[1] >= 0 ? 1 : -1;
    let s = fillP(curve([T(0, low * .36), T(u(.5), low * .36), T(u(1.03), low * .3), T(u(1.02), low * .02), T(u(.86), low * .12), T(u(.66), low * .1), T(u(.45), low * .19), T(u(.2), low * .12), T(0, low * .1)], [0, 3]), C.skinS, .5) + fillP(curve([T(0, low * .36), T(u(.5), low * .36), T(u(.98), low * .3), T(u(.8), low * .2), T(u(.45), low * .25), T(u(.2), low * .19)], [0, 2]), mix(C.skinS, E.ink, .25), .45) + fillP(curve([T(u(.3), -low * .22), T(u(.55), -low * .25), T(u(.82), -low * .19), T(u(.8), -low * .09), T(u(.55), -low * .12), T(u(.35), -low * .1)]), C.skinL, .6);
    if (C.rim) s += brush([T(u(.12), -low * .2), T(u(.4), -low * .27), T(u(.7), -low * .25), T(u(.95), -low * .14)], [.1, .03 * S, .03 * S, .1], C.rim, .5);
    return `<defs><path id="${id}" d="${d}"/></defs>${use}${mid}<clipPath id="${id}c">${clip}</clipPath><g clip-path="url(#${id}c)">${inner}${s}</g>`;
  });
}
// the base draws in its own ink and a heavier line: this film's ink, a line of .019 hh
const inked = (svg, k) => { const w = lineW(k), f = (v) => R1(v).toString().replace(/^(-?)0\./, "$1."), z = .74; return svg.replaceAll(BINK, E.ink).replaceAll(`stroke-width="${f(w * 2)}"`, `stroke-width="${R1(w * 2 * z)}"`).replaceAll(`stroke-width="${f(w)}"`, `stroke-width="${R1(w * z)}"`).replaceAll(`stroke-width="${f(w * 1.7)}"`, `stroke-width="${R1(w * 1.7 * z)}"`); };

// ---------- colours of one drawing
function colours(o) { const T = toneOf(o), C = {}; for (const c of ["skin", "skinS", "skinL", "shirt", "shirtS", "shirtL", "button", "pants", "pantsS", "shoeM", "towel", "towelS", "towelL", "belt", "hair"]) C[c] = T(M[c]); return Object.assign(C, { ink: E.ink, line: T(mix(M.shirtS, E.ink, .72)), fold: T(mix(M.shirtS, E.ink, .42)), lineS: T(mix(M.skinS, E.ink, .5)), wetC: T(mix(M.shirtS, "#20404a", .5)), stripe: T("#4d8a86"), rim: o.rim === "none" ? null : o.dark ? mix(o.rim ?? E.rimIce, "#0a1318", .3) : o.rim ?? E.rimIce }); }

// ---------- collar, throat, towel: points in the frame of the neck: x out to HIS left, y up, z forward (hh)
function neckFrame(q) { const top = q.T[q.n]; return (x, y, z) => { const p = q.cam.px(add(top.c, mv(q.s.Ru, [x, y, z]))); return [p[0], p[1], p[2]]; }; }
const xy = (L) => L.map((p) => [p[0], p[1]]);
function collarArt(q, o, C) {
  const P = neckFrame(q), { cam, s, k } = q, fr = cam.rot(mv(s.Ru, [0, 0, 1])), front = fr[2] > -.3, lw = .019 * k, B = (L, w, c, op) => brush(xy(L), w.map((v) => v * k), c, op), dk = mix(C.shirtS, E.ink, .3), side = Math.abs(fr[0]);
  const band = (y0, y1, a0, a1) => chainHulls([{ c: P0(q, 0, y0, -.02), a: mv(s.Ru, [a0, 0, 0]), b: mv(s.Ru, [0, 0, a0 * .8]) }, { c: P0(q, 0, y1, -.045), a: mv(s.Ru, [a1, 0, 0]), b: mv(s.Ru, [0, 0, a1 * .84]) }].map((r) => ringPts(r, cam)));
  const ring = blob(band(-.1, .1, .35, .262), front ? { f: dk, d: mix(dk, E.ink, .3) } : { f: C.shirt, d: C.shirtS }, cam, "", { sh: .03 });
  if (!front) { const L = [-1, -.5, 0, .5, 1].map((v) => P(v * .3, -.03 - .035 * (1 - v * v), -.25 * Math.sqrt(1 - v * v * .8))); return { back: "", front: ring + B(L, [.002, .012, .014, .012, .002], C.fold, .8), open: false }; }
  let f = "";
  // the throat: skin in the open V, the jaw's shadow, two cords and the hollow
  const V = [P(-.205, .13, .02), P(-.19, .0, .16), P(-.13, -.13, .3), P(0, -.33, .37), P(.13, -.13, .3), P(.19, .0, .16), P(.205, .13, .02), P(0, .16, .2)], lit = o.lit === "right" ? 1 : -1, sg = Math.sign(cam.dir(mv(s.Ru, [1, 0, 0]))[0] || 1), dkS = -lit * sg, id = uid("n");
  f += `<clipPath id="${id}"><path d="${curve(xy(V), [3])}"/></clipPath>` + fillP(curve(xy(V), [3]), mix(C.skin, C.skinS, .28)) + `<g clip-path="url(#${id})">` + fillP(curve(xy([P(-.24, .3, .1), P(.24, .3, .1), P(.23, .02, .14), P(dkS * .1, -.02, .24), P(0, .05, .24), P(-dkS * .1, .035, .24), P(-.22, .08, .12)]), [0, 1]), C.skinS, .8) + fillP(curve(xy([P(dkS * .24, .1, .1), P(dkS * .22, -.1, .2), P(dkS * .03, -.36, .36), P(dkS * .03, -.2, .32), P(dkS * .1, -.1, .28), P(dkS * .1, .02, .22)]), [0, 2]), C.skinS, .65) + B([P(-.075, .02, .24), P(-.06, -.08, .28), P(-.03, -.15, .31)], [.002, .012, .002], C.lineS, .8) + B([P(.085, .0, .24), P(.06, -.1, .28), P(.03, -.155, .31)], [.002, .012, .002], C.lineS, .8) + B([P(-.13, -.15, .29), P(-.075, -.165, .31), P(-.035, -.19, .325)], [.002, .011, .002], C.lineS, .7) + B([P(.13, -.15, .29), P(.08, -.165, .31), P(.04, -.19, .325)], [.002, .011, .002], C.lineS, .7) + `</g>`;
  // two flaps, the far one first
  const flap = (g) => { const L = [P(g * .2, .15, -.06), P(g * .205, .04, .11), P(g * .165, -.07, .25), P(g * .105, -.15, .32), P(g * .19, -.215, .36), P(g * .285, -.29, .355), P(g * .345, -.15, .25), P(g * .375, -.04, .1), P(g * .33, .06, -.05)], cor = [0, 3, 5, 8], d = curve(xy(L), cor), i2 = uid("k"), dark = g === dkS;
    return fillP(curve(xy([P(g * .1, -.17, .33), P(g * .19, -.25, .37), P(g * .29, -.345, .36), P(g * .37, -.2, .25), P(g * .4, -.08, .08), P(g * .34, .0, .0)]), [0, 2]), C.shirtS, .8)
      + `<clipPath id="${i2}"><path d="${d}"/></clipPath>` + fillP(d, dark ? mix(C.shirt, C.shirtS, .3) : mix(C.shirt, C.shirtL, .3)) + `<g clip-path="url(#${i2})">` + fillP(curve(xy([P(g * .34, .07, -.05), P(g * .39, -.04, .1), P(g * .36, -.17, .26), P(g * .29, -.31, .36), P(g * .27, -.2, .34), P(g * .3, -.08, .2), P(g * .27, .03, .05)]), [0, 3]), C.shirtS, dark ? .7 : .4) + B([P(g * .185, .09, .02), P(g * .19, .0, .16), P(g * .15, -.09, .28), P(g * .125, -.13, .31)], [.002, .022, .02, .002], C.shirtL, .8) + B([P(g * .135, -.155, .33), P(g * .2, -.19, .35), P(g * .27, -.25, .35), P(g * .315, -.15, .26)], [.002, .009, .009, .002], C.fold, .7) + `</g>`
      + brush(xy([...L, L[0]]), L.concat([0]).map((_, i) => lw * [.9, .9, 1, .9, 1.05, 1.1, 1.05, .9, .8, .8][i]), C.ink); };
  const far = fr[0] > 0 ? sg : -sg;
  // the strip under the collar where the shirt closes
  const strip = side < .75 ? [-1, 1].map((g) => B([P(g * .115, -.14, .325), P(g * .06, -.24, .355), P(g * .008, -.34, .375)], [.03, .03, .012], g === dkS ? C.shirtS : C.shirtL) + B([P(g * .1, -.135, .325), P(g * .045, -.235, .355), P(0, -.335, .375)], [.017, .018, .017], C.ink)).join("") : "";
  return { back: side > .5 ? "" : ring, front: f + strip + flap(far) + flap(-far), open: side < .82, farFlap: "" };
}
const P0 = (q, x, y, z) => add(q.T[q.n].c, mv(q.s.Ru, [x, y, z]));
// a strip of cloth along a line of screen points: hw = half widths (px); shadow edge, folds, worn dabs, a thin stripe near each end
function ribbon(Pt, hw, k, C, o = {}) {
  const N = Pt.length, L = [], R = []; Pt.forEach((p, i) => { const a = Pt[Math.max(0, i - 1)], b = Pt[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; L.push([p[0] + n[0] * hw[i], p[1] + n[1] * hw[i]]); R.push([p[0] - n[0] * hw[i], p[1] - n[1] * hw[i]]); });
  const at = (u, v) => { const x = clamp(u) * (N - 1), i = Math.min(N - 2, Math.floor(x)); return L2(L2(L[i], L[i + 1], x - i), L2(R[i], R[i + 1], x - i), (v + 1) / 2); }, dark = (at(.5, 1)[0] > at(.5, -1)[0] ? 1 : -1) * (o.lit === "right" ? -1 : 1), id = uid("t");
  const hem = (u, e) => [at(u, -1), [at(u, -.4)[0], at(u, -.4)[1] + e * .02 * k], [at(u, .3)[0], at(u, .3)[1] - e * .012 * k], at(u, 1)], end = hem(1, 1), cor = [N - 1, N + 2], d = curve([...L.slice(0, -1), ...end, ...R.slice(0, -1).reverse()], [0, N - 1, N + 2, 2 * N + 1]), U = Array.from({ length: 9 }, (_, i) => i / 8), ln = (v, u0, u1, w, c, op, wob = 0) => brush(U.map((u) => at(lerp(u0, u1, u), v + wob * Math.sin(u * 5 + v * 9))), U.map((u) => w * k * Math.sin(Math.PI * clamp(.06 + u * .88)) + .3), c, op); void cor;
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, C.towel) + `<g clip-path="url(#${id})">` + fillP(curve([...U.map((u) => at(u, dark * 1.1)), ...U.slice().reverse().map((u, i) => at(u, dark * (.42 + .22 * Math.sin(i * 2.1))))], [0, 8, 9, 17]), C.towelS, .62) + fillP(curve([...U.map((u) => at(u, -dark * 1)), ...U.slice().reverse().map((u, i) => at(u, -dark * (.55 + .16 * Math.sin(i * 1.7))))], [0, 8, 9, 17]), C.towelL, .7);
  s += ln(-.35, .1, .7, .012, C.towelS, .8, .12) + ln(.3, .45, .98, .014, C.towelS, .85, .1) + ln(dark * .62, .35, .98, .014, mix(C.towelS, E.ink, .4), .8, .06);
  for (const [u, w] of o.stripes ?? [[.86, .022], [.9, .009]]) s += brush([-1.05, -.3, .4, 1.05].map((v) => at(u, v)), [w, w, w * .8, w].map((v) => v * k), C.stripe, .75);
  let w = ""; for (let i = 0; i < 26; i++) { const p = at(hash(i * 3.7 + 1), -.9 + 1.8 * hash(i * 2.3)), q = .006 + .008 * hash(i); w += `M${R1(p[0])},${R1(p[1])}l${R1(q * k * (hash(i + 3) - .3))},${R1(q * k * 1.6)}`; } s += `<path d="${w}" stroke="${C.towelS}" stroke-width="${R1(Math.max(1, .011 * k))}" stroke-linecap="round"/></g>`;
  const lw = .019 * k, e = [...L.slice(0, -1), ...end, ...R.slice(0, -1).reverse()]; return s + brush(e, e.map((_, i) => lw * (o.open && (i === 0 || i === e.length - 1) ? .2 : [1, .8, 1.05, .9, 1.15][i % 5])), C.ink) + (o.open ? "" : brush([R[0], L[0]], [lw, lw], C.ink));
}
// the towel round his neck: nape piece (behind the neck) and two hanging ends; it lags by the head's and the taxi's movement
const swayOf = (o) => (t) => { const r = BP.road(t, o.ride ?? 1); return (r.x * .9 + r.r * 9) + 1.1 * Math.sin(t * 1.3 + 1) + (o.sway?.(t) ?? 0); };
function strandPts(P, g, o, k) {
  const c = [P(g * .16, .19, -.18), P(g * .285, .15, -.07), P(g * .385, .01, .08), P(g * .43, -.14, .24)], e = [P(g * .435, -.33, .35), P(g * .43, -.52 - .05 * (g > 0 ? 1 : 0), .4)], aim = Math.atan2(e[1][1] - c[3][1], e[1][0] - c[3][0]) / D2R, l = Math.hypot(e[1][0] - c[3][0], e[1][1] - c[3][1]) / 3, sw = swayOf(o);
  const T = chain(o.t ?? 0, { root: () => xy([c[3]])[0], aim: (t) => aim - sw(t) * .5, bend: (t) => -sw(t) * 1.6, len: [l, l, l], wave: { amp: .8, hz: .23, phase: g } }); return [...xy(c), ...T.slice(1).map((p) => [p.x, p.y])];
}
const HWN = [.08, .09, .105, .118, .125, .126, .13];
function towelNeck(P, o, k, C, part) {   // part "back" = nape, 1 | -1 = the end on his left | right
  if (part === "back") return ribbon(xy([P(.27, .12, -.05), P(.17, .2, -.17), P(0, .225, -.23), P(-.17, .2, -.17), P(-.27, .12, -.05)]), [.1, .1, .1, .1, .1].map((v) => v * k), k, C, { ...o, stripes: [] });
  const S = strandPts(P, part, o, k), n = S.length, e = S[n - 1], b = S[3]; void b; void e;
  return `<g>${fillP(curve([[S[2][0] + .1 * k, S[2][1]], [S[3][0] + .16 * k, S[3][1] + .03 * k], [S[n - 1][0] + .165 * k, S[n - 1][1] + .035 * k], [S[n - 1][0] - .1 * k, S[n - 1][1] + .05 * k], [S[3][0] - .1 * k, S[3][1]]], [0, 2, 3]), mix(C.shirtS, E.ink, .15), .6)}${ribbon(S, HWN.map((v) => v * k), k, C, { ...o, open: true })}</g>`;
}
// in the air: one ribbon of 9 points between two places (each part leaves later than the one before it)
function towelFly(A, wA, B, wB, u, k, C, o, via) { const n = 9, P = [], W = []; for (let i = 0; i < n; i++) { const f = Math.abs(i - (o.lead ?? 0)) / (n - 1), v = sm(f * .34, .66 + f * .34, u), a = A[i], b = B[i], arc = Math.sin(Math.PI * v); P.push([lerp(a[0], b[0], v) + arc * (via?.[0] ?? 0) + Math.sin(i * 1.3 + u * 9) * .05 * k * arc, lerp(a[1], b[1], v) + arc * (via?.[1] ?? 0) + Math.cos(i * 1.1 + u * 8) * .07 * k * arc]); W.push(lerp(wA[i], wB[i], sm(.2, .9, v))); } return ribbon(P, W, k, C, { ...o, stripes: [[.05, .022], [.95, .022]] }); }
function beltArt(A, B, k, C, u, o = {}) { if (u < .02) return ""; const e = L2(A, B, u), l = Math.hypot(e[0] - A[0], e[1] - A[1]) || 1, n = [-(e[1] - A[1]) / l, (e[0] - A[0]) / l], P = Array.from({ length: 7 }, (_, i) => { const v = i / 6, p = L2(A, e, v), b = Math.sin(Math.PI * v) * (o.bow ?? -.15) * k; return [p[0] + n[0] * b, p[1] + n[1] * b]; }), h = .098 * k, off = (d) => P.map((p) => [p[0] + n[0] * d, p[1] + n[1] * d]), d = curve([...off(h), ...off(-h).reverse()], [0, 6, 7, 13]), s = brush(off(h * 1.35).slice(2), P.slice(2).map((_, i) => (i ? .07 : .02) * k), mix(C.shirtS, E.ink, .3), .4);
  let q = ""; for (let i = 0; i < 7; i++) { const v = .1 + .8 * hash(i * 2.9), pi = v * 6, i0 = Math.min(5, Math.floor(pi)), p = L2(P[i0], P[i0 + 1], pi - i0), x = (hash(i * 5.1) - .5) * 1.3 * h; q += `M${R1(p[0] + n[0] * x)},${R1(p[1] + n[1] * x)}L${R1(p[0] + n[0] * x + (e[0] - A[0]) / l * .1 * k)},${R1(p[1] + n[1] * x + (e[1] - A[1]) / l * .1 * k)}`; }
  return s + fillP(d, C.belt) + brush(off(-h * .55), P.map((_, i) => k * .05 * [.2, 1, .8, 1, .7, 1, .3][i]), mix(C.belt, "#8fb0ac", .3), .7) + brush(off(h * .6), P.map(() => k * .05), mix(C.belt, E.ink, .5), .6) + `<path d="${q}" stroke="${mix(C.belt, E.ink, .55)}" stroke-width="${R1(.007 * k)}" stroke-linecap="round"/>` + brush(off(h), P.map((_, i) => k * (.016 + .005 * (i % 2))), C.ink) + brush(off(-h), P.map((_, i) => k * (.019 - .004 * (i % 2))), C.ink); }
// ---------- three fingers nobody sees: the cloth gives way under them. R(v, d): v 0 neck .. 1 shoulder along the ridge, d hh down from the ridge
function pressedArt(sh, nk, k, u, C) {
  if (u < .02) return { mask: "", art: "", at: null }; const g = sh[0] < nk[0] ? -1 : 1, RX = [.3, .4, .5, .63, .73, .82], RY = [.012, .02, .032, .102, .234, .43], RG = RX.map((x, i) => [nk[0] + g * x * k, nk[1] + RY[i] * k]), R = (x, d) => { let i = 0; while (i < 4 && x > RX[i + 1]) i++; const p = L2(RG[i], RG[i + 1], clamp((x - RX[i]) / (RX[i + 1] - RX[i]))); return [p[0] + g * (d < 0 ? -d * clamp((x - .52) * 9, 0, 1.6) : (x - .52) * d * .5) * k, p[1] + d * k]; };
  let m = "", s = "";
  for (const [i, [x, len]] of [[.43, .2], [.53, .245], [.625, .2]].entries()) { const e = sm(i * .12, .7 + i * .15, u), L = len * lerp(.55, 1, e), w = .037 * (.4 + .6 * e), D = .038 * e, q = (a, d) => R(x + a, d);
    m += curve([q(-w * 1.9, -.09), q(-w * 1.8, -.012), q(-w * .8, D * .75), q(0, D), q(w * .8, D * .75), q(w * 1.8, -.012), q(w * 1.9, -.09)], [0, 6]);
    s += fillP(curve([q(-w * 1.5, -.01), q(-w * 1.15, L * .45), q(-w * .8, L * .85), q(0, L * 1.06), q(w * .85, L * .85), q(w * 1.2, L * .45), q(w * 1.5, -.01)], [0, 6]), C.shirtS, .62 * e) + fillP(curve([q(-w * 1.05, .0), q(-w * .95, L * .45), q(-w * .7, L * .84), q(0, L), q(w * .15, L * .72), q(-w * .2, L * .35), q(-w * .1, D)], [0, 3]), mix(C.shirtS, E.ink, .4), .72 * e) + brush([q(w * 1.35, .03), q(w * 1.3, L * .4), q(w * 1.02, L * .84), q(w * .1, L * 1.1), q(-w * .7, L * 1.0)], [.003, .02, .024, .018, .003].map((z) => z * k * e), C.shirtL, .95)
      + brush([q(-w * 1.9, -.012), q(-w * .85, D * .7), q(0, D), q(w * .85, D * .7), q(w * 1.9, -.012)], [.012, .018, .02, .018, .012].map((z) => z * k), C.ink) + brush([q(-w * .95, D), q(-w * 1.0, L * .45), q(-w * .72, L * .84), q(-w * .1, L * 1.0)], [.004, .013, .013, .002].map((z) => z * k * e), C.line)
      + brush([q(.0, L * 1.14), q(.012 * (1 - i), L * 1.3), q(.05 * (1 - i), L * 1.3 + .1)], [.002, .014, .002].map((z) => z * k * e), C.fold, .8); }
  for (const [a, b, c] of [[[.37, .09], [.4, .2], [.44, .3]], [[.75, .08], [.735, .2], [.7, .31]]]) s += brush([R(...a), R(...b), R(...c)], [.003, .015, .003].map((z) => z * k * u), C.fold, .85);
  return { mask: m, art: s, at: R(.535, .2) };
}

export function makeDriver(o = {}) {
  const C = colours(o), sh = { f: C.shirt, d: C.shirtS, l: C.shirtL }, SK = { f: C.skin, s: C.skinS, l: C.skinL }, prop = { ...DRIVER_PROP };
  return person({
    id: o.id ?? "driver", kind: "man", prop, handLen: .56, headSize: 1, skin: SK, hangOut: .2, neckR: .205, rings: ringsFor(prop, SHAPE.man, { w: .98, d: 1.05 }), waist: prop.hip + .32, skirtLen: .4,
    top: { c: sh, marks: (q) => shirtPaint(q, o, C) },
    belt: { c: colour(mix(C.pantsS, E.ink, .4), E.ink), low: -.1, high: .02, wide: 1.0 },
    collar: (q) => { const c = collarArt(q, o, C); return o.towel === "neck" ? { ...c, back: towelNeck(neckFrame(q), o, q.k, C, "back") + c.back } : c; },
    arm: { widths: [.17, .165, .15, .112], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, inside: (z) => skinPaint(z, o, C), foreInside: (z) => skinPaint(z, o, C), over: { to: .8, widths: [.225, .24, .255, .27], cloth: () => sh, cuff: 0, inside: (z) => sleevePaint(z, o, C) } },
    leg: trousers(prop, { up: .24, w: .5, d: .38 }), legC: { f: C.pants, d: C.pantsS },
    legMarks: ({ G, k, a }) => { const n = G.n, L = (f, i0, i1, w, c, op) => { const l = G.line(Array.from({ length: 5 }, (_, i) => [f + 8 * Math.sin(i * 2), lerp(i0, i1, i / 4) * n])); return l && l.length > 2 ? brush(l, l.map((_, i) => k * w * (i && i < l.length - 1 ? 1 : .15)), c, op) : ""; }, lt = o.lit === "right" ? 1 : -1, m = G.at(n / 2).mid; void a; return fillP(G.patch(m - lt * 20, m - lt * 89, 0, n, 10), C.pantsS, .55) + L(m + lt * 45, .15, .9, .05, mix(C.pants, "#9fb4b8", .25), .5) + L(m - 10, .42, .5, .02, C.ink, .5) + L(m + 25, .52, .62, .018, C.ink, .45) + L(m + 5, .86, .97, .03, C.pantsS, .9); },
    foot: { w: .165, h: .225, ankle: .14, shaft: .14, up: .2, sole: mix(C.shoeM, "#8a7a68", .3), col: () => ({ f: mix(C.shoeM, "#8a5a3a", .35), d: C.shoeM }) },
    head: (st, a) => driverHead({ ...a, ...(st.headO ?? {}), t: st.t ?? 0, seed: st.seed ?? 3 }),
  });
}
const V0 = BP.VIEWS, DEF = {
  wheel: { ...V0.FRONT_IN.heads.driver, towel: "neck", belt: 1, tilt: .08 }, bust: { ...V0.FACE.heads.driver, towel: "neck", tilt: .06 }, rear: { ...V0.REAR.heads.driver, towel: "neck", dark: .7, tilt: .05 }, profile: { ...V0.PROFILE.heads.driver, towel: "neck", tilt: .04 },
  stand: { ...V0.SHOE.heads.driver, towel: "none", ride: 0, dent: [V0.SHOE.dentHand.x, V0.SHOE.dentHand.y], tilt: .1 }, behind: { ...V0.HAND.heads.driver, towel: "none", ride: 0, headYaw: -24, reach: [V0.HAND.reach.x, V0.HAND.reach.y], tilt: .08 }, handsPast: { k: 390, towel: "none" } };
// keyframes of a hand: [u, { p: [x, y, z] world, pose, aim, palm, swing }]
function track(K, u) { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const [a, A] = K[i], [b, B] = K[i + 1], v = sm(a, b, u), l3 = (p, q) => p.map((x, j) => lerp(x, q[j], v)); return { pole: A.pole && B.pole ? l3(A.pole, B.pole) : undefined, p: l3(A.p, B.p), pose: A.pose, to: B.pose, u: A.pose === B.pose ? 0 : v, aim: l3(A.aim, B.aim), palm: l3(A.palm, B.palm), swing: lerp(A.swing ?? 30, B.swing ?? 30, v) }; }
export function driver(pose, st0 = {}) {
  const D = DEF[pose]; if (!D) throw new Error(`bd-driver: no pose "${pose}" (have ${Object.keys(DEF).join(", ")})`);
  const o = { t: 0, ...D, ...st0 }; if (pose === "handsPast") return pastHands(o); const k = o.k, C = colours(o), free = o.free && o.free.u > 0 && o.free.u < 1 ? o.free : null; if (o.free?.do === "towel" && o.free.u > 0) o.towelGone = 1;
  const wearing = o.towel === "neck" && !o.towelGone, yaw = st0.yaw ?? D.yaw ?? 0, P = makeDriver({ ...o, towel: wearing ? "neck" : "none" }), st = standing(P, { t: o.t, yaw, shift: pose === "stand" ? .05 : 0 });
  const c0 = camera({ x: 0, y: 0, k, yaw: 0, tilt: o.tilt }), h0 = c0.px(solved(st).J.head), cam = camera({ x: o.x - h0[0], y: o.y - h0[1], k, yaw: 0, tilt: o.tilt, lt: o.lit === "right" ? -1 : 1 });
  const sig = (o.shrug ?? 0) * .1, br = Math.sin(o.t * 1.8 + 1) * (o.breath ?? 1); st.pose = { ...st.pose, breath: br, breathAmp: .018, breathSh: .024, bend: (o.lean ?? 0) * 14 + (pose === "stand" ? 7 : 0), pitch: (o.lean ?? 0) * 6 }; st._s = null; if (sig) { st.pose.breath = 1; st.pose.breathAmp = br * .018; st.pose.breathSh = br * .024 + sig; }
  st.headO = { yaw: yaw + (o.headYaw ?? 0), pitch: (o.pitch ?? 0) + (o.headPitch ?? 0), roll: o.headRoll ?? 0 }; for (const q of ["expr", "look", "talk", "blink", "sweat", "tear", "grey", "wet", "dark", "rim", "past", "lit", "seed"]) if (o[q] !== undefined) st.headO[q] = o[q];
  const W = (x, y, z) => [(x - cam.x) / k, (cam.y - y) / k + z * o.tilt, z], px = (n) => cam.px(solved(st).J[n]).slice(0, 2), Rt = ([x, y], a) => { const w = BP.TWIN.wheel, c = Math.cos(a * D2R), s = Math.sin(a * D2R), X = x - w.x, Y = y - w.y; return [w.x + X * c - Y * s, w.y + X * s + Y * c]; };
  const G = {}, set = (S, r) => { reach(st, S, r.p, { pose: r.pose, to: r.to, u: r.u, aim: r.aim, palm: r.palm, swing: r.swing, pole: r.pole }); const p = cam.px(r.p), a = cam.dir(r.aim); G[S] = { p: p.slice(0, 2), ang: Math.atan2(a[1], a[0]) / D2R }; };
  let fly = "", yk = [0, 0];
  if (pose === "wheel") {
    const hs = (o.hands ?? BP.TWIN.hands.map((q) => [q.x, q.y])).map((p) => Rt(p, o.steer ?? 0)), a = (o.steer ?? 0) * D2R, tn = (g) => { const v = [g * .62, .78], c = Math.cos(-a), s = Math.sin(-a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, .1]; }, rim = (i) => ({ p: W(...hs[i], 1.45), pose: "rim", aim: tn(i ? -1 : 1), palm: [0, 0, 1], swing: 17 });
    set("L", rim(1));
    if (!free) set("R", rim(0)); else {
      const h = [o.x, o.y], m = o.mirror ?? { x0: 40, x1: 1040, y0: 262, y1: 692 }, r0 = rim(0), n0 = px("neck"), u = free.u; let K;
      const at = (x, y, z, q) => ({ p: W(x, y, z), palm: [0, 0, -1], swing: 45, ...q });
      if (free.do === "eyes") { const rub = Math.sin(clamp((u - .3) / .42) * Math.PI * 4) * .035, e = (g) => at(h[0] + (g - .02) * k, h[1] + .03 * k, .75, { pose: "cover", aim: [.85, .5, .1], swing: 62 }); K = [[0, r0], [.26, e(-.13 + rub)], [.46, e(-.1 + rub)], [.54, e(.16 + rub)], [.72, e(.13 + rub)], [1, r0]]; }
      else if (free.do === "pull") { const g = at(m.x0 + .52 * (m.x1 - m.x0), m.y1 - 20, .95, { pose: "hold", aim: [.15, 1, .1] }), dn = at(o.dashAt?.[0] ?? 330, o.dashAt?.[1] ?? 1650, 1.35, { pose: "hold", aim: [.1, .5, .5] }); K = [[0, r0], [.32, g], [.42, g], [.72, dn], [.8, { ...dn, pose: "relax" }], [1, r0]]; }
      else { const ne = at(n0[0] - .36 * k, n0[1] + .26 * k, .75, { pose: "hold", aim: [.35, .8, -.1] }), out = at(n0[0] - .62 * k, n0[1] - .3 * k, .95, { pose: "hold", aim: [-.1, 1, .1] }), up = at(m.x0 + .5 * (m.x1 - m.x0), m.y1 - 60, 1.0, { pose: "relax", aim: [.1, 1, .1], swing: 50 }); K = [[0, r0], [.22, ne], [.3, ne], [.46, out], [.7, up], [.78, up], [1, r0]]; }
      set("R", track(K, u));
      const n9 = (f) => Array.from({ length: 9 }, (_, i) => f(i / 8)), Pn = (x, y) => [n0[0] + x * k, n0[1] - y * k], neckL = n9((v) => { const T = [[-.4, -.55], [-.39, -.3], [-.36, -.05], [-.22, .16], [0, .2], [.22, .16], [.36, -.05], [.39, -.32], [.4, -.6]]; return Pn(...T[Math.round(v * 8)]); }), mw = m.x1 - m.x0, mid = (m.y0 + m.y1) / 2, mir = n9((v) => [m.x0 - 24 + (mw + 48) * v, mid + 6 + Math.sin(v * 7) * 8]), hN = n9(() => .125 * k), hM = n9((v) => (m.y1 - m.y0) / 2 + 26 + 8 * Math.sin(v * 9)), hand2 = G.R.p, held = n9((v) => [hand2[0] + (v - .25) * .55 * k * (v > .25 ? 1 : .3), hand2[1] + Math.abs(v - .25) * 1.15 * k]), hH = n9(() => .15 * k);
      if (free.do === "towel") { const q1 = sm(.27, .46, u); fly = u < .46 ? (u < .27 ? "" : towelFly(neckL, hN, held, hH, q1, k, C, { ...o, lead: 2 }, [-.1 * k, -.2 * k])) : u < .82 ? towelFly(held, hH, mir, hM, sm(.46, .8, u), k, C, { ...o, lead: 4 }, [0, -.25 * k]) : towelFly(mir, hM, mir, hM, 1, k, C, o); if (free.over && u >= free.over) fly = ""; if (u < .27) o.towelGone = 0; }
      if (free.do === "pull" && free.fly !== false) { const da = o.dashAt ?? [330, 1650], pile = n9((v) => [da[0] + (v - .5) * .8 * k, da[1] + Math.sin(v * 9) * .035 * k]), hP = n9((v) => (.07 + .05 * Math.sin(v * 3.1)) * k); fly = u < .42 ? towelFly(mir, hM, mir, hM, 1, k, C, o) : u < .72 ? towelFly(mir, hM, held, hH, sm(.42, .6, u), k, C, { ...o, lead: 4 }, [0, .1 * k]) : towelFly(held, hH, pile, hP, sm(.7, .84, u), k, C, o); }
    }
  }
  if (pose === "profile") { const m = o.mic ?? 0, mo = [o.x + (yaw < 0 ? -.52 : .52) * k, o.y + .56 * k], g = (yaw < 0 ? -1 : 1), lo = { p: W(o.x + g * .95 * k, o.y + 2.45 * k, .5), pose: "relax", aim: [g * .9, -.3, 0], palm: [0, -1, 0], swing: 10 }, hi = { p: W(mo[0], mo[1], .42), pose: "hold", aim: [-g * .25, .95, 0], palm: [-g * .3, 0, -1], swing: 14 }, near = g > 0 ? "R" : "L", far = near === "R" ? "L" : "R", h = o.hands?.[1] ?? [o.x + .72 * k, o.y + 1.52 * k]; set(near, track([[0, lo], [.55, { ...hi, p: W(o.x + g * .55 * k, o.y + 1.2 * k, .6) }], [1, hi]], clamp(m))); set(far, { p: W(h[0], h[1], -.35), pose: "rim", aim: [.5 * g, .8, 0], palm: [g, 0, 0], swing: 20 }); }
  if (pose === "stand") set("R", { p: W(o.dent[0], o.dent[1], .55), pose: "rest", aim: [-.85, -.12, .3], palm: [0, -1, .1], swing: 35 });
  if (pose === "behind") { // 28: the upper arm hangs, the forearm comes up from the lower edge like key I10, the open hand (its back to us, thumb on our left) ends at st.reach
    const sp = o.step ?? 0; yk = [sp * .12 * k, -sp * .04 * k + Math.sin(Math.PI * sp) * -.03 * k]; const s1 = px("shoulderR"), r = [o.reach[0] - yk[0], o.reach[1] - yk[1]], pole = [.16, -1, -.05], palm = [0, 0, -1];
    const dn = { p: W(s1[0] + .2 * k, s1[1] + 2.0 * k, .25), pose: "relax", aim: [.15, -1, 0], palm, pole }, md = { p: W(lerp(s1[0], r[0], .8) + .06 * k, r[1] + 1.2 * k, -.1), pose: "relax", aim: [.3, .9, 0], palm, pole }, up = { p: W(r[0], r[1], -.25), pose: o.handPose ?? "relax", aim: o.aim ?? [.42, .9, 0], palm, pole };
    set("R", track([[0, dn], [.55, md], [1, up]], clamp(o.give ?? 1))); }
  // draw: body, arms, cloth on top of both, then the forearms once more for the layer over wheel and dash
  const L = P.draw(st, cam), a = solved(st), SKN = { f: C.skin, s: C.skinS, l: C.skinL }, ghost = { ...P, draw: (s, c) => ({ ...P.draw(s, c), lower: "", torso: "\u0001", headBack: "", headFront: "\u0001" }) }, R = scene([{ ...st, P: ghost }], [], cam);
  const seam1 = mixc(C.skinS, BINK, .6), mouth = mixc(C.skinS, BINK, .45), clean = (s) => s.replace(new RegExp(`<path d="[^"]*" fill="(?:${mouth}|${seam1})"[^>]*/>`, "g"), ""), ink = (s) => paintHands(inked(clean(s), k), C), [A0, A1, A2] = R.svg.split("\u0001").map(ink);
  // forearm + hand once more in one piece (no seam at the wrist): lies over belt, towel, wheel and dash, on exactly the same bones
  const fore = (S, from) => { let round = false; if (from === undefined) { const [p0, p1, p2] = [px("shoulder" + S), px("elbow" + S), px("wrist" + S)], b = Math.abs(wrapA((Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) - Math.atan2(p1[1] - p0[1], p1[0] - p0[0])) / D2R)), fs = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / k / P.prop.fa; round = (b > 80 || fs < .55) && !(pose === "behind" && p1[1] < 1950); from = round ? 0 : .47; } const e3 = a.J["elbow" + S], w3 = a.J["wrist" + S], e = px("elbow" + S), w = px("wrist" + S), _f = (from = Math.max(0, Math.min(from, 1 - .25 * k / (Math.hypot(w[0] - e[0], w[1] - e[1]) || 1)))), h = st.hands?.[S] ?? { pose: "relax" }, sd = S === "L" ? 1 : -1, f3 = [0, 1, 2].map((i) => w3[i] - e3[i]), fl = Math.hypot(...f3), aim = h.aim ?? f3, ad = cam.dir(aim), al = Math.hypot(...ad), l = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, f = [(w[0] - e[0]) / l, (w[1] - e[1]) / l], fdir = Math.atan2(f[1], f[0]) / D2R, ang = al > .12 ? Math.atan2(ad[1], ad[0]) / D2R : fdir; void fl;
    const th = h.thumb ?? mv(a.Ru, [-sd * .35, 0, 1]), t2 = cam.dir(th), v = t2[0] * Math.sin(ang * D2R) - t2[1] * Math.cos(ang * D2R), side = h.side ?? (Math.abs(v) > .06 ? Math.sign(v) : sd), cu = clamp((.62 - al) / .5), len = P.handLen * lerp(.84, 1, clamp(al)), H = hand(h.pose, { x: w[0], y: w[1], ang: side > 0 ? ang : ang - 180, side, k, len, skin: SKN, fdir, to: h.to ?? (cu > 0 ? "fist" : undefined), u: h.to ? h.u : cu, lt: cam.lt ?? 1 });
    const n = [-f[1], f[0]], W0 = [.155, .16, .15, .134, .112, .1], g0 = (u) => { const x = clamp(u) * 5, i = Math.min(4, Math.floor(x)); return lerp(W0[i], W0[i + 1], x - i); }, W1 = W0.map((_, i) => g0(lerp(from, 1, i / 5))), Cn = W1.map((_, i) => L2(e, w, lerp(from, 1, i / 5))), N1 = Cn.length, e0 = Cn[0], off = (g) => Cn.map((p, i) => [p[0] + n[0] * g * W1[i] * k, p[1] + n[1] * g * W1[i] * k]), id = uid("F"), cap = round ? [-1.05, -.55, 0, .55, 1.05].map((q) => [e0[0] - (f[0] * Math.cos(q) + n[0] * Math.sin(q)) * .16 * k, e0[1] - (f[1] * Math.cos(q) + n[1] * Math.sin(q)) * .16 * k]) : [[e0[0] - f[0] * .02 * k + n[0] * .1 * k, e0[1] - f[1] * .02 * k + n[1] * .1 * k], [e0[0] - f[0] * .02 * k - n[0] * .1 * k, e0[1] - f[1] * .02 * k - n[1] * .1 * k]], d = curve([...off(1), ...off(-1).reverse(), ...(round ? cap.slice().reverse() : [cap[1], cap[0]])], [5, 6]);
    return ink(H.svg) + `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, C.skin) + `<g clip-path="url(#${id})">${skinPaint({ C: Cn, H: (u) => { const x = clamp(u) * (N1 - 1), i = Math.min(N1 - 2, Math.floor(x)); return lerp(W1[i], W1[i + 1], x - i) * k; }, k }, o, C)}</g>` + (round ? (() => { const L = [...off(1).reverse(), ...cap, ...off(-1)]; return brush(L, L.map((_, i) => .019 * k * [.8, .9, 1, 1.1, 1][i % 5]), C.ink); })() : [1, -1].map((g) => { const e1 = off(g); return brush(e1, e1.map((_, i) => .019 * k * [.95, .95, 1.1, 1, .9, .8][i]), C.ink); }).join("")); };
  const q0 = (() => { let q; const c = P.collar; P.collar = (z) => { q = z; return c(z); }; P.draw(st, cam); P.collar = c; return q; })(), NF = neckFrame(q0);
  let cloth = ""; if (wearing || (o.towel === "neck" && !o.towelGone)) { const fr = cam.rot(mv(a.Ru, [0, 0, 1])), sd = Math.abs(fr[0]) > .7, near = cam.z(mv(a.Ru, [1, 0, 0])) > 0 ? 1 : -1; cloth = fr[2] > -.35 ? (sd ? towelNeck(NF, o, k, C, near) : towelNeck(NF, o, k, C, 1) + towelNeck(NF, o, k, C, -1)) : towelNeck(NF, o, k, C, "back"); }
  const seat = [o.x, o.y + (br * .012 + 0) * k], belt = (o.belt ?? 0) > 0 ? beltArt(o.beltFrom ?? [seat[0] + .75 * k, seat[1] - .14 * k], [seat[0] - .5 * k, seat[1] + 1.64 * k], k, C, clamp(o.belt)) : "";
  const scr = px("shoulderL")[0] < px("shoulderR")[0] ? "L" : "R", pr = pressedArt(px("shoulder" + scr).map((v, i) => v + (i ? -.225 : 0) * k), px("neck").map((v, i) => v + (i ? .0 : 0) * k), k, o.pressed ?? 0, C);
  const mk = pr.mask ? uid("M") : "", nearS = pose === "profile" ? (yaw < 0 ? ["L"] : ["R"]) : pose === "wheel" ? ["L", "R"] : pose === "stand" || pose === "behind" ? ["R"] : [], farS = pose === "profile" ? [nearS[0] === "R" ? "L" : "R"] : [], low = pose === "stand" ? ["L"] : pose === "bust" ? ["L", "R"].filter((S) => px("wrist" + S)[1] < 2050) : [];
  let body = inked((pose === "stand" ? L.lower : "") + L.torso, k) + A1 + A2 + low.map((S) => fore(S)).join("") + cloth + belt + pr.art + (pose === "wheel" ? nearS.filter((S) => !(free && S === "R")).map((S) => fore(S)).join("") : ""); if (mk) body = `<mask id="${mk}" maskUnits="userSpaceOnUse" x="-600" y="-600" width="2400" height="3400"><rect x="-600" y="-600" width="2400" height="3400" fill="#fff"/><path d="${pr.mask}" fill="#000"/></mask><g mask="url(#${mk})">${body}</g>`;
  const back = inked(L.headBack, k) + A0, hands = fly + [...farS, ...nearS].map((S) => fore(S, farS.includes(S) ? .8 : pose === "wheel" && !(free && S === "R") ? .72 : undefined)).join(""), sh = (s) => (yk[0] || yk[1] ? `<g transform="translate(${R1(yk[0])} ${R1(yk[1])})">${s}</g>` : s), mv2 = (v) => (Array.isArray(v) && typeof v[0] === "number" ? [v[0] + yk[0], v[1] + yk[1]] : v), at = { ...L.at, neck: px("neck"), shoulderL: px("shoulderL"), shoulderR: px("shoulderR"), wristL: px("wristL"), wristR: px("wristR"), gripL: G.L?.p, gripR: G.R?.p, grip: (G.R ?? G.L)?.p, gripAng: (G.R ?? G.L)?.ang, press: pr.at, towel: xy([NF(0, -.2, .36)])[0] };
  return { back: sh(lean(back)), body: sh(lean(body)), front: sh(L.headFront), hands: sh(lean(hands)), notes: R.notes, at: Object.fromEntries(Object.entries(at).map(([n, v]) => [n, mv2(v)])) };
}
// 24: from his own eyes, that night: two bare forearms from below, the hands on the rim; grip = harder, they shake a little
function pastHands(o) {
  const k = o.k, C = colours(o), g = clamp(o.grip ?? 0), H = (o.hands ?? V0.MIRROR.handsPast.map((p) => [p.x, p.y])).map((p) => (Array.isArray(p) ? p : [p.x, p.y])), SK = { f: C.skin, s: C.skinS, l: C.skinL }; let s = ""; const at = {};
  for (const [i, S] of [[0, "L"], [1, "R"]]) { const d = i ? 1 : -1, tr = g * Math.sin(o.t * 41 + i) * .004 * k, gp = [H[i][0] + tr, H[i][1] + (o.breath ?? 1) * Math.sin(o.t * 1.8) * .004 * k], side = d, ang = i ? -112 : -68, len = .62, aL = ang * D2R, gx = .4 * len * k * lerp(1, .93, g), w = [gp[0] - Math.cos(aL) * gx, gp[1] - Math.sin(aL) * gx], el = [w[0] + d * .42 * k, w[1] + 1.05 * k], from = [el[0] + d * .55 * k, el[1] + 1.0 * k];
    const l = Math.hypot(w[0] - el[0], w[1] - el[1]), f = [(w[0] - el[0]) / l, (w[1] - el[1]) / l], n = [-f[1], f[0]], h = hand("rim", { x: w[0], y: w[1], ang: side > 0 ? ang : ang - 180, side, k, len: len * lerp(1, .95, g), skin: SK, fdir: Math.atan2(f[1], f[0]) / D2R }), W1 = [.215, .205, .185, .155, .118, .1], Cn = W1.map((_, i) => L2(el, w, i / 5)), off = (q) => Cn.map((p, i) => [p[0] + n[0] * q * W1[i] * k, p[1] + n[1] * q * W1[i] * k]), id = uid("F"), dd = curve([...off(1), ...off(-1).reverse()], [0, 5, 6, 11]), A = { wrist: w };
    s += paintHands(inked(h.svg, k), C) + `<clipPath id="${id}"><path d="${dd}"/></clipPath>` + fillP(dd, C.skin) + `<g clip-path="url(#${id})">${skinPaint({ C: Cn, H: (u) => { const x = clamp(u) * 5, i = Math.min(4, Math.floor(x)); return lerp(W1[i], W1[i + 1], x - i) * k; }, k }, o, C)}</g>` + [1, -1].map((q) => brush(off(q), [.9, 1, 1.1, 1, .9, .8].map((v) => v * .019 * k), C.ink)).join("");
    logArm({ owner: `driver.${S}`, shoulder: from, elbow: el, wrist: A.wrist, k: 1, headH: k, headW: .8 * k, handLen: len * k, sleeveW: .4 * k, cuff: A.wrist, glove: A.wrist, side: false, midX: 540, fore: .6, holding: true }); logHand({ owner: `driver.${S}`, wrist: h.at.wrist, tip: h.at.tip, grip: h.at.grip, pose: "rim", headH: k, big: true }); at["wrist" + S] = A.wrist; at["grip" + S] = gp; }
  return { back: "", body: "", front: "", hands: lean(s), notes: [], at: { ...at, grip: at.gripR } };
}

// Don't take the cross (Santa Compana): SCENE BED, shots 11-16 (composer BED, 23 Dec 2026). Night in their room: he stays in bed, the cross is back, the window, the burst, the circle, the hand on the air, her idea.
// ============================== USAGE ==============================
//   export SHOTS, draw(shot, t, x): the inner svg at board time t (x = the board's kit). The board makes mood, grade, vignette, grain and the ids. Framings inside a shot (hard cuts):
//     14: A the burst, in the window's own picture, the leader comes at us (to CUT14[0]) · B the room from the front, the flood, he rises stiff as a board, she draws (to CUT14[1]) · C close on the gap in the circle
//     15: A the hand on the air (to CUT15[0]) · B her foot inside, the dead feet stop at the line (to CUT15[1]) · C she looks past them at him: he carries the cross out of the door
//   Order in the bedroom: R.back, the lying one / the dead, R.front, people, R.fore, R.light.
// ===================================================================
import * as SC from "./legend-sc-look.mjs";
import * as SP from "./legend-sc-plan.mjs";
import * as SH from "./legend-sc-house.mjs";
import * as PR from "./legend-sc-props.mjs";
import { chalkLine } from "./legend-sc-lane.mjs";
import * as DEAD from "./folklore/cast/shroud.mjs";
import * as CU from "./folklore/cast/sc-closeups.mjs";
import { handAt, cuff } from "./folklore/cast/sc-hands.mjs";
import { HEADS, blinkAt } from "./folklore/cast/sc-heads.mjs";
import { SC_PEOPLE } from "./folklore/base/people/santa-compana.mjs";
import { stage, slim } from "./folklore/base/people/santa-compana-moves.mjs";
const V = SP.VIEWS, { M, E, clamp, lerp } = SC;
export const SHOTS = [11, 12, 13, 14, 15, 16];

// ---------- small tools
const U = (a, b, t) => clamp((t - a) / (b - a)), ease = (a, b, t) => { const v = U(a, b, t); return v * v * (3 - 2 * v); }, out = (a, b, t) => 1 - (1 - U(a, b, t)) ** 3, into = (a, b, t) => U(a, b, t) ** 2.4;
const key = (t, K) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const [a, p] = K[i], [b, q] = K[i + 1], v = ease(a, b, t); return Array.isArray(p) ? p.map((c, j) => lerp(c, q[j], v)) : lerp(p, q, v); };      // [[time, value | [values]], ...], eased from key to key
const jolt = (t, at, a = 12, f = 58, d = 11) => (t < at ? 0 : a * Math.exp(-(t - at) * d) * Math.sin((t - at) * f + 1.2));      // a knock
const sway = (t, a, w, p = 0) => a * Math.sin(t * w + p);
const DD = Object.fromEntries(Object.entries(DEAD).map(([n, f]) => [n, typeof f !== "function" ? f : (o) => { const r = f(o); for (const s of ["back", "front"]) if (typeof r?.[s] === "string" && r[s].length > 2e4) r[s] = slim(r[s]); return r; }]));
const cast = {}, person = (n, o = {}) => (cast[n + JSON.stringify(o)] ??= SC_PEOPLE[n](o)), stages = new Map(), on = (k, make) => { if (!stages.has(k)) stages.set(k, make()); return stages.get(k); };
const rim = (side, col = "rim") => ({ rim: { col, side } }), wood = (o = {}) => (g) => PR.cross({ x: g.x, y: g.y, h: g.h, ang: g.ang, t: g.t, ...o }).svg;
const frame = (c, s) => `<g transform="${SP.cam(c)}">${s}</g>`, put = (tr, s) => `<g transform="${tr}">${s}</g>`, f1 = (v) => Math.round(v * 10) / 10;
const about = (x, y, z, r = 0, dx = 0, dy = 0) => `translate(${f1(x + dx)} ${f1(y + dy)}) rotate(${f1(r)}) scale(${Math.round(z * 1000) / 1000}) translate(${f1(-x)} ${f1(-y)})`;

// ================================================================ 11  he stays in bed. The camera sinks from her smile to the floor
function bed(t, x) {
  const S = V.BED, C = x.cues, sm = ease(C.smile[0], C.smile[1], t), q = t - x.t0, br = 0.5 + 0.5 * Math.sin(q * 2.3 - 0.6), sigh = Math.sin(Math.PI * U(C.smile[0] - 0.35, C.smile[0] + 0.25, t)), sink = 14 * ease(C.smile[0], C.smile[0] + 0.6, t) - 8 * sigh;
  const e = key(t, [[C.earth, 0], [C.earth + 0.3, 0.34], [x.t1 - 0.3, 0.98], [x.t1, 1]]), R = SH.bedroom("BED", t, { earth: e, breath: br });
  const h = HEADS.boy({ x: S.boy[0], y: S.boy[1] - 5 * br, k: S.boy[2], yaw: S.boy[3], roll: -62, grey: 0.5, expr: "asleep", seed: 1, t });
  const g = on("BED", () => stage("bedEdge", { a: person("girl"), up: false, stay: 99, state: (s) => { const T = s - 3; return { face: { expr: { from: "worried", to: "kind", u: ease(C.smile[0] - x.t0, C.smile[1] - x.t0, T) }, look: key(T, [[0, [-0.75, 0.55]], [0.5, [-0.75, 0.55]], [0.75, [-0.95, 0.25]], [2.6, [-0.85, 0.35]]]), blink: Math.max(blinkAt(s, 2), Math.sin(Math.PI * U(0.42, 0.62, T))) }, ...rim("right", "rimWarm") }; } }, S.girl, { t0: 3, bare: true, hide: { L: true } })).draw(3 + q), sh = g.at.girl.shoulderL;
  const fist = CU.chalkFist({ t, u: 1 - sm, at: [690, 1130 + 16 * sm], k: 285, lap: false, cap: true, from: sh, via: [sh[0] - 6, sh[1] + 150] }).svg;
  const cam = key(t, [[x.t0, [1.03, 560, 900, 0, 0]], [C.smile[0], [1.07, 540, 940, 0, 0]], [x.t1 - 0.25, [1.3, 440, 1560, 34, -90]], [x.t1 + 0.6, [1.36, 430, 1560, 40, -100]]]);
  return frame({ z: cam[0], at: [cam[1], cam[2]], d: [cam[3], cam[4]] }, R.back + h.back + h.front + R.front + put(`translate(0 ${f1(sink)})`, g.svg + fist) + R.fore + R.light);
}

// ================================================================ 12  the blanket flies off: the cross. The picture stands 190 px lower than the plan, so the line is not on his face
function pull(t, x) {
  const C = x.cues, S = V.PULL, tug = 0.1 * ease(x.t0 + 0.08, C.blanket, t), u = lerp(tug, 1, ease(C.blanket, C.blanket + 0.42, t)), v = u * u * (3 - 2 * u), R = SH.bedroom("PULL", t, { u, earth: 1 }), br = Math.sin((t - x.t0) * 2.3) * 4;
  const h = HEADS.boy({ x: S.chin[0], y: S.chin[1] - 190 - br * 0.4, k: 400, yaw: sway(t, 2, 1.1), roll: key(t, [[x.t0, -4], [C.fingers[0], -5], [C.fingers[1], 1], [x.t1, 0]]), grey: 0.5, expr: { from: "asleep", to: { name: "asleep", bi: 0.06, kn: 0.02, mo: 0.06 }, u: ease(C.fingers[0], C.fingers[1], t) }, seed: 1, t });
  // her hand holds the blanket's edge and tears it away to the right
  let hand = ""; if (u < 0.99) { const gy = 1010, X = Math.max(26, lerp(-60, 1330, v) + 46 * Math.sin((gy - 600) / 330 + v * 3) * Math.min(1, v * 6)), H = handAt("girl", "fist", { grip: [Math.max(330, X + 130), gy - 40 * Math.sin(Math.PI * v)], k: 560, ang: 188, side: -1, fdir: 205, owner: "girl.R" }), w = H.at.wrist; hand = H.svg + cuff({ who: "girl", from: [w[0] + 900, w[1] + 640], via: [w[0] + 470, w[1] + 250], to: w, k: 560, owner: "girl.R" }).svg; }
  const cam = key(t, [[x.t0, [1.02, 0]], [C.blanket + 0.1, [1.04, 0]], [x.t1, [1.15, -46]]]);
  return frame({ z: cam[0], at: [540, 1080], d: [jolt(t, C.blanket + 0.4, 7), 186 + cam[1]] }, R.back + h.back + CU.pullHands({ t, u: lerp(0, 1, U(C.fingers[0] - 0.04, C.fingers[1] + 0.12, t)) }).svg + h.front + R.front + hand + R.fore + R.light);
}

// ================================================================ 13  the window fills with faces
const FACES = [   // [x, y, k, yaw, roll, kind, cue number | seconds after the last cue]
  [290, 690, 330, 10, -9, 0, 0], [800, 700, 320, -8, 171, 1, 1], [770, 1130, 350, -10, -13, 2, 2], [240, 1120, 320, 14, 78, 4, 3], [285, 310, 310, 6, -14, 5, 4], [790, 310, 330, -10, 160, 1, 5],
  [225, 1470, 330, 12, 11, 1, 5.3], [860, 1460, 330, -12, -16, 3, 5.5], [540, 1430, 300, 0, 186, 2, 5.7], [545, 215, 250, 0, 5, 3, 5.8], [945, 930, 270, -18, -70, 0, 5.9], [125, 890, 260, 16, 24, 3, 6], [960, 150, 230, -4, -28, 2, 6.1], [110, 170, 220, 4, 26, 3, 6.2], [950, 1260, 260, -12, 12, 5, 6.3], [120, 1290, 250, 10, -20, 2, 6.4],
];
const heroAt = (t, C) => ({ x: V.WINDOW.hero[0], y: lerp(900, V.WINDOW.hero[1], out(C.faces[6] - 0.1, C.full, t)), k: V.WINDOW.hero[2] * lerp(0.72, 1, out(C.faces[6] - 0.1, C.full, t)), press: ease(C.faces[6] - 0.14, C.full - 0.05, t), u: key(t, [[C.full, 0.12], [C.full + 0.45, 0.75], [C.full + 0.6, 0.62], [C.bend13[1], 1]]) });
const creak = (t, C) => { const v = U(C.bend13[0], C.bend13[1], t); return 0.34 * out(0, 0.16, v) + 0.26 * out(0.36, 0.5, v) + 0.4 * out(0.7, 0.96, v); };      // the glass gives way in three jerks
function pane(t, C, o = {}) {
  const S = V.WINDOW, at = (i) => (i <= 5 && Number.isInteger(i) ? C.faces[i] : lerp(C.faces[5], C.full - 0.06, (i - 5) / 1.4)), b = creak(t, C), hero = t > C.faces[6] - 0.14 ? heroAt(t, C) : undefined;
  const D = DD.window({ t, panes: S.frame, faces: FACES.map(([x, y, k, yaw, roll, kind, i], n) => ({ x, y: y + (n ? 0 : 70 * ease(C.faces[0] + 0.2, C.faces[0] + 1.3, t)), k, yaw, roll: roll + 3 * Math.sin(t * 2.1 + n), kind, at: at(i) })), hero, bend: b, clip: false }), R = SH.bedroom("WINDOW", t, { bend: b, cracks: clamp(b * 1.05), tracks: ease(C.faces[0] + 0.2, C.full + 0.3, t), out: 0.42 * b, ...o }), id = SC.uid("pn");
  return { R, D, b, back: R.back + `<clipPath id="${id}"><path d="${R.at("panes")}"/></clipPath><g clip-path="url(#${id})">${D.back}</g>` };
}
// she from behind, the chalk up in her fist. s: 1 = one step back (nearer to us)
function fromBack(t, s, dy = 0) {
  const S = V.WINDOW, g = on("WIN", () => stage("stand", { a: person("girl"), state: () => rim("both") }, S.girl, { hide: { R: true } })).draw(t), sh = g.at.girl.shoulderR, fist = CU.chalkFist({ t, u: 1, at: [sh[0] + 86, sh[1] - 40 - 14 * s], k: 210, lap: false, cap: true, ang: -98, from: sh, via: [sh[0] + 74, sh[1] + 108] }).svg;
  return put(about(555, 1900, 1 + 0.16 * s, 0, sway(t, 1.5, 21) * s, dy + 26 * s), g.svg + fist);
}
const knocks = (t, C) => C.faces.reduce((s, a, i) => s + jolt(t, a + 0.05, i === 6 ? 16 : 8), 0) + [0, 0.36, 0.7].reduce((s, q) => s + jolt(t, lerp(C.bend13[0], C.bend13[1], q), 11), 0);
function windowShot(t, x) {
  const C = x.cues, P = pane(t, C), k = knocks(t, C), z = key(t, [[x.t0, [1.34, 330, 820]], [C.faces[1] + 0.1, [1.26, 480, 830]], [C.faces[4], [1.02, 540, 960]], [C.full, [1.0, 540, 960]], [x.t1 + 0.3, [1.13, 520, 1010]]]), s = ease(C.full + 0.15, C.full + 0.6, t);
  return frame({ z: z[0], at: [z[1], z[2]], d: [k, -k * 0.6] }, P.back + P.R.front + fromBack(t, s) + P.R.fore + P.R.light);
}

// ================================================================ 14  the burst, the flood, the last hand's width of the circle
const CUT14 = [39.2, 40.34];
// she never turns her back to us: at the first frame .46 is drawn already (her stage is anchored with .3, at second 0)
const drawn = (t, C) => key(t, [[C.burst + 0.2, 0.46], [CUT14[1], 0.8], [C.close - 0.02, 1], [C.close + 1, 1]]);
function burst(t, x) {      // A: 12 frames. The leader comes through the bars at us
  const C = x.cues, u = U(C.burst, C.burst + 0.42, t), P = pane(t, C, u > 0 ? { burst: Math.max(0.01, 0.92 * u), out: 0.42 + 0.58 * u } : {}), v = into(0, 0.8, u), k = jolt(t, C.burst, 26, 70, 7);
  const big = u > 0 ? DD.bigFace({ t, x: 500 + 40 * v, y: lerp(830, 930, v), k: lerp(690, 1750, v), yaw: -4, roll: lerp(0, -9, v), pitch: -6, kind: 1, seed: 3, suck: 1, blow: 0, from: [520, 1180], press: 1 }).back : "";
  return frame({ z: 1.06 + 0.12 * u, at: [520, 1010], d: [k, k * 0.7] }, P.back + P.R.front + big + fromBack(t, 1, 700 * into(0.1, 1, u)) + P.R.fore + P.R.light);
}
function flood(t, x) {
  const C = x.cues, S = V.POUR, close = t >= CUT14[1], R = SH.bedroom("POUR", t), dr = drawn(t, C), arr = into(CUT14[1] - 0.4, C.clothArrives, t), o = 1 - arr;
  const D = DD.pour({ t, from: S.window, u: key(t, [[C.burst - 0.1, 0.3], [CUT14[0], 0.46], [CUT14[1] - 0.2, 0.96], [C.clothArrives, 1], [99, 1]]), circle: { c: S.circle.c, rx: S.circle.rx + 190 * o, ry: S.circle.ry + 170 * o } });
  // he comes up out of the bed like a plank, asleep, and walks to them
  const up = ease(C.standUp[0] + 0.12, C.standUp[1] - 0.1, t), over = 5 * Math.sin(Math.PI * U(C.standUp[1] - 0.15, C.standUp[1] + 0.25, t)), go = ease(C.standUp[1], x.t1 + 0.3, t);
  const boy = on("PRb", () => stage("carryCross", { a: person("boy"), both: true, travel: false, cross: wood({ earth: 0.6 }), phase: (s) => Math.max(0, (s - C.standUp[1]) / 0.5), state: () => ({ grey: 1, ...rim("right") }) }, [185, 790, 188, 62], { feetY: 1560 })).draw(t);
  const girl = on("PRg", () => stage("drawCircle", { a: person("girl"), u: (s) => (s < 1 ? 0.3 : drawn(s, C)), from: -150, state: (s) => ({ mud: 0.1, face: { expr: s > C.close ? "fear" : "strain", look: s > C.close + 0.05 ? [-0.2, -0.9] : [0.1, 0.8], blink: 0 }, ...rim("both") }) }, S.girl)).draw(t);
  const k = jolt(t, CUT14[0] - 0.1, 14) + jolt(t, C.clothArrives, 16), z = close ? key(t, [[CUT14[1], [1.54, 735, 1375]], [x.t1 + 0.2, [1.68, 760, 1400]]]) : key(t, [[CUT14[0], [1.0, 560, 1000]], [CUT14[1] + 0.2, [1.1, 600, 1150]]]);
  return frame({ z: z[0], at: [z[1], z[2]], d: [k + (close ? 540 - z[1] : 0), k * 0.5 + (close ? 960 - z[2] : 0)] }, R.back + D.back + R.front + (close ? "" : put(about(185, 1560, 1 - 0.06 * go, -82 * (1 - up) + over, 60 * go, -34 * go - 240 * (1 - up)), boy.svg)) + chalkLine({ ...S.circle, u: dr, a0: 30, dir: -1, wet: false }) + girl.svg + R.fore + R.light);
}

// ================================================================ 15  the hand flat on the air
const CUT15 = [42.55, 43.2];
function glass(t, x) {
  const C = x.cues, S = V.GLASSAIR, hit = C.handFlat, R = SH.bedroom("GLASSAIR", t), press = (d) => ease(hit + d, hit + d + 0.2, t), F = S.faces.map(([fx, fy, k, yaw], i) => ({ x: fx - 90 * (1 - press(0.05 + 0.12 * i)), y: fy + 26 * ease(hit + 0.3, C.slideDown[1], t) * (i ? -1 : 1), k, yaw, kind: [1, 0][i], press: 0.75 + 0.25 * press(0.05 + 0.12 * i), roll: sway(t, 2.4, 2.2, i * 2) }));
  const D = DD.wall({ t, x: S.wall, side: S.deadSide, faces: F, hand: { at: S.hand, u: into(hit - 0.13, hit, t), slide: 190 * ease(C.slideDown[0], C.slideDown[1], t) }, bottom: 1670 });
  const g = on("GA", () => stage("handsBehind", { a: person("girl"), squeeze: () => 1, shrink: (s) => lerp(1, 0.35, ease(hit + 0.6, hit + 1, s)), state: (s) => ({ face: { expr: s < hit + 0.5 ? { from: { name: "strain", open: 0.03, low: 0.2, bi: -0.05, kn: 0.03 }, to: "fear", u: ease(hit + 0.32, hit + 0.46, s) } : { from: "fear", to: { name: "relief", open: 1.05 }, u: ease(hit + 0.66, hit + 0.95, s) }, look: key(s, [[hit + 0.3, [-0.9, 0]], [C.eyesFoot - 0.16, [-0.9, 0]], [C.eyesFoot, [-0.5, 1]], [99, [-0.5, 1]]]) }, ...rim("left") }) }, S.girl)).draw(t);
  const back = -26 * out(hit - 0.1, hit + 0.04, t) + 20 * ease(hit + 0.6, hit + 1.05, t), dn = ease(C.eyesFoot - 0.12, C.eyesFoot + 0.1, t), k = jolt(t, hit, 20);
  return frame({ z: lerp(1.02, 1.08, U(x.t0, CUT15[0], t)), at: [500, 900], d: [k, k * 0.4 - 90 * dn] }, R.back + D.back + R.front + chalkLine({ c: [930, 1790], rx: 440, ry: 112, thick: 42, wet: false }) + put(about(820, 1800, 1, -0.09 * back, -back, 0), g.svg) + R.fore + R.light);
}
function footIn(t, x) {      // B: her foot inside, theirs outside, toe to toe with the line
  const R = SH.bedroom("GLASSAIR", t), q = t - CUT15[0], LX = 520, s = Math.max(0, Math.sin(q * 11)) * 0.7;
  const D = DD.wall({ t, x: LX, side: "left", faces: [], bottom: 1290, top: -80 }), feet = DD.feetRow({ x: [70, 225, 385], y: 1450, dy: [-40, 0, 40], h: 230, step: s }).back;
  const g = on("GF", () => stage("handsBehind", { a: person("girl"), state: () => ({ mud: 0, ...rim("left") }) }, [930, -1580, 640, -58])).draw(t);
  return frame({ z: 1.02 + 0.07 * q, at: [540, 1400], d: [0, 0] }, put("translate(540 620) scale(2.3) translate(-540 -1392)", R.back) + D.back + feet + chalkLine({ c: [1010, 1500], rx: 520, ry: 200, thick: 74, wet: false }) + g.svg + R.light);
}
function pastThem(t, x) {      // C: over the bowed heads of the dead: the door, and he goes out with the cross
  const C = x.cues, R = SH.bedroom("GLASSAIR", t), q = t - CUT15[1], z = 1.62;
  const boy = on("GAb", () => stage("carryCross", { a: person("boy"), both: true, travel: false, cross: wood({ earth: 0.3 }), phase: (s) => (s - CUT15[1]) / 0.5 + 0.4, state: () => ({ grey: 1, ...rim("both") }) }, [290, 800, 235, -84])).draw(t);
  const D = DD.wall({ t, x: 640, side: "left", top: 1290, bottom: 1990, faces: [{ x: 150, y: 1500, k: 330, yaw: 40, kind: 3 }, { x: 470, y: 1560, k: 360, yaw: 66, kind: 1 }] });
  const g = on("GAc", () => stage("handsBehind", { a: person("girl"), squeeze: () => 0.4, state: (s) => ({ face: { expr: { from: "worried", to: "cry", u: 0.6 * ease(C.eyesHim, C.eyesHim + 0.4, s) }, look: key(s, [[C.eyesHim - 0.08, [-0.5, 0.9]], [C.eyesHim + 0.06, [-1, -0.05]], [99, [-1, -0.05]]]), blink: 0 }, ...rim("left") }) }, [880, 960, 440, -72])).draw(t);
  return frame({ z: 1.02 + 0.06 * q, at: [330, 950] }, put(`translate(300 1000) scale(${z}) translate(-168 -1020)`, R.back) + put(about(300, 1500, 1 - 0.1 * q, 0, -34 * q, 0), boy.svg) + D.back + g.svg + R.light);
}

// ================================================================ 16  her eyes: the chalk, the cross, a decision
function eyes(t, x) {
  const C = x.cues, S = V.EYES, [gx, gy, k, yaw] = S.girl, R = SH.bedroom("EYES", t), c = ease(C.eyesCross[0] - 0.05, C.eyesCross[0] + 0.12, t), go = U(C.eyesCross[0], C.eyesCross[1] + 0.35, t), dec = ease(C.decide - 0.05, C.decide + 0.28, t), br = 4 * Math.sin((t - x.t0) * 2.4);
  const look = key(t, [[x.t0, [-0.72, 0.95]], [C.eyesCross[0] - 0.02, [-0.72, 0.95]], [C.eyesCross[0] + 0.12, [0.25, -0.05]], [C.eyesCross[1], [0.95, -0.12]], [C.decide - 0.08, [0.95, -0.12]], [C.decide + 0.1, [0.1, 0.02]], [99, [0.1, 0.02]]]);
  const o = { x: gx, y: gy + br * 0.6 + 14 * dec, k, yaw: yaw + 15 * ease(C.eyesCross[0] + 0.08, C.eyesCross[1] + 0.1, t), pitch: lerp(5, 0, c) + 5 * dec, roll: -2 + 2 * dec, seed: 2, t, look, expr: dec > 0 ? { from: "worried", to: "decide", u: dec } : { from: "fear", to: "worried", u: ease(x.t0, C.eyesCross[0], t) }, blink: Math.sin(Math.PI * U(C.decide - 0.14, C.decide + 0.06, t)), rim: { col: "rim", side: "left" },
    // the cross in both eyes: a small light shape that goes across and away. The head draws it INSIDE the eye opening (under the lid), here it is cut to the iris too
    reflect: ({ x: ix, y: iy, rx, ry }) => { if (go <= 0 || go >= 1) return ""; const id = SC.uid("ir"), s = ry * lerp(0.92, 0.55, go), cx = ix + rx * lerp(-0.62, 0.62, go), cy = iy - 2 + 2 * Math.sin(go * 19), a = Math.min(1, go * 8, (1 - go) * 6); return `<clipPath id="${id}"><ellipse cx="${f1(ix)}" cy="${f1(iy)}" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath><g clip-path="url(#${id})" opacity="${f1(a)}"><path transform="translate(${f1(cx)} ${f1(cy)}) rotate(9) scale(${f1(s * 10) / 10})" d="M-.13 -.85L.12 -.88L.14 -.4L.56 -.42L.55 -.13L.13 -.12L.12 .9L-.13 .88L-.12 -.12L-.56 -.1L-.55 -.39L-.13 -.4Z" fill="${E.flameCore}" stroke="${E.halo}" stroke-width=".12"/></g>`; } };
  const h = HEADS.girl(o), body = on("EYb", () => stage("stand", { a: person("girl", { head: false }), state: () => rim("left") }, S.girl, { hide: { L: true, R: true } })).draw(0).svg;
  const fist = CU.chalkFist({ t, u: dec, at: [250, 1590 - 70 * dec + br], k: 620, lap: false, ang: -62, from: [-60, 2260], via: [40, 2010] }).svg, z = key(t, [[x.t0, [1.02, 500, 1080]], [C.eyesCross[0], [1.12, 510, 1040]], [x.t1 + 0.1, [1.5, 530, 1010]]]);
  return frame({ z: z[0], at: [z[1], z[2]] }, R.back + h.back + body + h.front + fist + R.light);
}

export function draw(shot, t, x) {
  if (shot === 11) return bed(t, x);
  if (shot === 12) return pull(t, x);
  if (shot === 13) return windowShot(t, x);
  if (shot === 14) return t < CUT14[0] ? burst(t, x) : flood(t, x);
  if (shot === 15) return t < CUT15[0] ? glass(t, x) : t < CUT15[1] ? footIn(t, x) : pastThem(t, x);
  return eyes(t, x);
}

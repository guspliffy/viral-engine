// Lock it twice (Lobizón redo): THE FILM, PART A: 1-4c, 7-12, outside the barn. Composer SA, 25 Dec 2026, Opus 5.6.
// ============================== USAGE ==============================
//   import * as A from "./legend-l2-scene-a.mjs";   A.draw("3w", t, x) -> svg of the whole frame (no grade, vignette, grain, caption: the board does them).   x = the board's kit (t0, t1, u, cues, word, talk, LINE).
//   Every framing is one function of a plain STATE object (barn, keyFace, doorway, lockOut, cord, mamaNear, brunoNear, vigil, gapDoor, bend, arm, give, keyChest, dogs); DRAW[shot] types the motion into it, only relative to x.
// ===================================================================
import * as LB from "./legend-lb-look.mjs"; import * as L2 from "./legend-l2-plan.mjs"; import * as PR from "./legend-lb-props.mjs"; import * as DG from "./legend-l2-dogs.mjs";
import * as AD from "./folklore/cast/l2-adults.mjs"; import * as TW from "./folklore/cast/l2-twin.mjs"; import * as B from "./folklore/cast/lb-boys.mjs"; import { wolf2 } from "./folklore/cast/l2-wolf.mjs"; import { holdHand } from "./folklore/cast/l2-wolf-limb.mjs";
import { out } from "./legend-l2-out.mjs"; import { inn } from "./legend-l2-in.mjs";
const { E, M, clamp, lerp } = LB, V = L2.VIEWS, { pair, keyHand } = AD, who = AD.who;
const twin = (view, t, o = {}) => TW.who("twin", null, t, view, o);
const moonR = { side: 1, col: E.moonRim, a: 0.7 }, moonL = { ...moonR, side: -1 }, lampR = { side: 1, col: E.rim, a: 0.7 }, lampL = { ...lampR, side: -1 };
const lan = (o, burn = 1, flicker = 0) => PR.lantern({ ...o, burn, flicker, pool: 0 });
// ---------------------------------------------------------------- time
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const R = (t, a, d) => sm((t - a) / d);                                   // eased 0..1 from board time a, d seconds long
const lin = (t, a, d) => clamp((t - a) / d);
const klack = (t, c) => clamp((t - c + 0.1) / 0.1) ** 2.2;                // a bolt: 3 frames, home exactly on the cue
const hit = (t, c, f = 6) => { const n = (t - c) * 30; return n < 0 || n > f ? 0 : (1 - n / f) * Math.abs(Math.cos(n * 1.4)); };   // decaying jump after a blow
const over = (u, b = 0.12) => { u = clamp(u); return sm(u) + b * Math.sin(Math.PI * clamp(u * 1.15)) * u; };                          // arrives a little too far, settles
const near = (z, p, d, s, rot = 0) => `<g transform="${L2.cam(z, p, d, rot)}">${s}</g>`;
const all = (S, mid, ov = "") => S.back + S.mid + mid + S.front + ov + S.light;

// ================================================================ the framings
// 1, 1b: FRAME 0. big = Bruno nearer to the camera than the boy (1b)
function barn(t, o) {
  const s = { push: 0, twin: {}, bruno: {}, z: 1, at: [560, 1050], d: [0, 0], rot: 0, ...o }, S = out("BARN", t, { wind: 1.4 });
  const n = twin("BARN", t, { push: s.push, rim: moonR, ...s.twin }), b = B.who("bruno", null, t, "BARN", { reach: 0, rim: moonR, ...(typeof s.bruno === "function" ? s.bruno(n) : s.bruno) });
  return near(s.z, s.at, s.d, all(S, b.svg + n.svg), s.rot);
}
// 2: his face, the key, the ribbon
function keyFace(t, o) {
  const s = { take: 0, twin: {}, z: 1, at: [500, 1150], d: [0, 0], ...o }, S = out("KEYF", t), n = twin("KEYF", t, { take: s.take, rim: moonR, ...s.twin });
  return near(s.z, s.at, s.d, all(S, n.svg + (s.take > 0 && s.take < 1 ? B.takeHand({ take: s.take, t }).svg : "")));
}
// 3a, 3w: the doorway. boy.sink 0..1 = back into the black; eyes 0..1 = the two points in the black turn white and rise to where ITS eyes are; w = { k, x, y, black, jaw, yaw, pitch, roll } the head; claws 0..1 round the edge of the wood
function doorway(t, o) {
  const s = { a: 150, dust: 0, boy: {}, sink: 0, eyes: 0, wolf: null, claws: 0, cold: 0, z: 1, d: [0, 0], rot: 0, ...o }, S = out("SWING", t, { a: s.a, dust: s.dust }), hole = `<rect x="1120" y="-80" width="400" height="2100" fill="${M.gap}"/>`;
  let mid = "", cl = "";
  if (s.a > 40) {
    const n = twin("SWING", t, { rim: moonL, ...s.boy });
    if (s.sink < 1) mid += n.svg;
    if (s.sink > 0) mid += `<rect x="690" y="-60" width="500" height="2060" fill="${M.gap}" opacity="${Math.min(1, s.sink).toFixed(2)}"/>`;
    if (s.sink > 0.3) {
      const e = s.eyes, h = s.wolf ? wolf2("head", { t, half: 0, warm: 0, ...s.wolf }) : null, A = [n.at.eyeR, n.at.eyeL].map((p) => (Array.isArray(p) ? p : [p.x, p.y])).sort((a, b) => a[0] - b[0]), W = h ? [h.at.eyeR, h.at.eyeL].map((p) => (Array.isArray(p) ? p : [p.x, p.y])).sort((a, b) => a[0] - b[0]) : A;
      if (h && s.wolf.black < 1) mid += h.back + h.front;
      const kw = s.wolf?.k ?? 235, op = clamp((s.sink - 0.8) / 0.09);
      mid += [0, 1].map((i) => { const x = lerp(A[i][0], W[i][0], e), y = lerp(A[i][1], W[i][1], e), r = lerp(16, 0.056 * kw, e), ir = lerp(10, 0.0082 * kw, sm(e * 3)); return `<g opacity="${op.toFixed(2)}"><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 1.18 * (s.blink ? 1 - s.blink : 1)).toFixed(1)}" fill="${e > 0.05 ? E.wolfEye : E.eyeW}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${ir.toFixed(1)}" fill="${e > 0.25 ? E.wolfRed : E.iris}"/>${e < 0.12 ? `<circle cx="${(x + 3).toFixed(1)}" cy="${(y - 5).toFixed(1)}" r="3" fill="${E.eyeW}"/><path d="M${x - 21} ${y - 6}C${x - 12} ${y - 22} ${x + 12} ${y - 22} ${x + 21} ${y - 6}L${x + 21} ${y - 26}H${x - 21}Z" fill="${M.gap}"/>` : ""}</g>`; }).join("");
    }
    if (s.claws > 0) { const c = s.claws, h = holdHand({ at: [700 + 250 * (1 - sm(c * 1.6)), 1330], axis: 90, k: 410, flip: 1, t, open: [1 - clamp(c * 2.2 - 0.7), 1 - clamp(c * 2.2 - 1.15), 1 - clamp(c * 2.2 - 0.95)], warm: 0, dark: 0.1 }); cl = h.back + h.front; }
  }
  return near(s.z, [890, 900], s.d, hole + S.back + mid + (s.a < 101 ? cl + S.mid : S.mid + cl) + S.front + S.light, s.rot);
}
// 3b: the box lock from outside, very big; eye 0..1 = open, seen in the slit between door and post, between the two bolts
function lockOut(t, o) {
  const s = { turn: 0, bolts: [0, 0], jolt: 0, eye: null, z: 1, at: [640, 985], d: [0, 0], rot: 0, ...o }, S = out("LOCKB", t, { bolts: s.bolts, key: null, jolt: s.jolt });
  return near(s.z, s.at, s.d, S.back + (s.eye ? slitEye(t, s.eye) : "") + S.mid + S.front + keyHand({ who: "bruno", turn: s.turn, t }).svg + S.light, s.rot);
}
function slitEye(t, o) {
  const s = { open: 1, dark: 0, look: [-0.5, 0], x: 721, y: 985, k: 540, ...o }; if (s.dark >= 1) return "";
  const n = TW.who("twin", "stand", t, null, { x: 721, y: 985, k: s.k, yaw: -6, wear: "barn", ribbon: false, expr: "plain", blink: 1 - s.open, look: s.look, rim: null }), e = Array.isArray(n.at.eyeL) ? n.at.eyeL : [n.at.eyeL.x, n.at.eyeL.y], id = LB.uid("sl"), c = `M668 906C700 898 740 910 776 900L776 1070C748 1062 706 1076 668 1064Z`;
  return `<clipPath id="${id}"><path d="${c}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${(s.x - e[0]).toFixed(1)} ${(s.y - e[1]).toFixed(1)})">${n.svg}</g><path d="M650 880H790V958C764 940 744 948 722 936C700 940 682 950 650 966ZM650 1090H790V1012C766 1020 748 1034 716 1030C692 1032 676 1016 650 1010Z" fill="${M.gap}" opacity=".6"/><path d="M650 880H790V930C760 916 730 924 706 914C688 922 672 934 650 944ZM650 1090H790V1034C762 1040 742 1056 712 1050C690 1052 670 1040 650 1030Z" fill="${M.gap}" opacity=".85"/><path d="M660 890H684C678 950 688 1010 680 1080H660Z" fill="${M.gap}" opacity=".6"/>${s.dark > 0 ? `<rect x="650" y="880" width="140" height="210" fill="${M.gap}" opacity="${s.dark.toFixed(2)}"/>` : ""}</g>`;
}
// 4a
function cord(t, o) {
  const s = { cord: 0.6, bruno: {}, mama: {}, z: 1, at: [500, 1100], d: [0, 0], ...o }, S = out("MAMAKEY", t, { lamp: 1 }), l = lan(V.MAMAKEY.lantern), p = pair("MAMAKEY", t, { cord: s.cord, rim: moonL, bruno: s.bruno, mama: s.mama });
  return near(s.z, s.at, s.d, S.back + S.mid + l.back + l.front + p.svg + S.front + S.light);
}
// 4b
function mamaNear(t, o) { const s = { touch: 1, startle: 0, bump: 0, dust: 0, mama: {}, z: 1, at: [560, 1050], d: [0, 0], ...o }, S = out("MAMAC", t, { bump: s.bump, dust: s.dust }); return near(s.z, s.at, s.d, all(S, who("mama", null, t, "MAMAC", { rim: moonL, touch: s.touch, startle: s.startle, ...s.mama }).svg)); }
// 4c
function brunoNear(t, o) { const s = { cheek: 0, nod: 0, fist: 0, bruno: {}, mama: {}, bump: 0, dust: 0, z: 1, at: [440, 1000], d: [0, 0], ...o }; return near(s.z, s.at, s.d, all(out("BRUNOC", t, { bump: s.bump, dust: s.dust }), pair("BRUNOC", t, { rim: moonL, cheek: s.cheek, nod: s.nod, fist: s.fist, bruno: s.bruno, mama: s.mama }).svg)); }
// 4d: "Papa opened.": the door stands wide open, nobody there: his hat in the red earth, three furrows run from it into the black
function papaOpened(t, o) {
  const s = { z: 1.6, at: [600, 1500], d: [0, 0], ...o }, S = out("BARN", t, { wind: 1.4 });
  const cut = (P, c, a = 1) => `<path d="${"M" + P.map((q) => q.join(" ")).join("L")}Z" fill="${c}" opacity="${a}"/>`;
  const rut = [[600, 1548, 690, 1748], [634, 1546, 752, 1742], [668, 1548, 812, 1728]].map(([x0, y0, x1, y1], i) => { const n = 9, L = [], Q = []; for (let k = 0; k <= n; k++) { const u = k / n, x = lerp(x0, x1, u) + 9 * Math.sin(u * 7 + i * 2), y = lerp(y0, y1, u), w = lerp(5, 13, Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05))) + 2 * Math.sin(k * 2.7 + i); L.push([+(x - w).toFixed(1), +y.toFixed(1)]); Q.unshift([+(x + w).toFixed(1), +(y - 3).toFixed(1)]); } return cut([...L.map(([x, y]) => [x + 7, y + 6]), ...Q.map(([x, y]) => [x + 9, y + 6])], M.earthL ?? M.moonD, 0.55) + cut([...L, ...Q], M.earthDD); }).join("");
  return near(s.z, s.at, s.d, S.back + S.mid + rut + `<g transform="rotate(-14 800 1720)">${PR.hat(4, { x: 800, y: 1700, w: 250, peg: false, shade: true })}</g>` + S.front + S.light);
}
// 7
function vigil(t, o) {
  const s = { peek: 0, up: [1, 1], bruno: {}, z: 1, at: [560, 1200], d: [0, 0], ...o }, S = out("VIGIL", t), l = lan(V.VIGIL.lantern), d = DG.dogs2(t, { mode: "sit", up: s.up, at: [{ x: 100, y: 1665, k: 0.95 }, { x: 292, y: 1500, k: 0.78 }] }), b = who("bruno", null, t, "VIGIL", { x: 600, peek: s.peek, rim: lampR, ...s.bruno });
  return near(s.z, s.at, s.d, S.back + S.mid + d.svg + b.svg + l.back + l.front + S.front + S.light);
}
// 8, 8b: f = the fingers' numbers
function gapDoor(t, o) {
  const s = { wide: 0, f: {}, bruno: {}, z: 1, at: [275, 1475], d: [0, 0], ...o }, S = out("GAPB", t), l = lan(V.GAPB.lantern), b = who("bruno", null, t, "GAPB", { x: 880, y: 800, k: 345, rim: lampR, wide: s.wide, ...s.bruno });
  return near(s.z, s.at, s.d, S.back + TW.fingersOut({ ...V.GAPB.fingers, x: 275, w: 300, t, ...s.f }).svg + S.mid + b.svg + l.back + l.front + S.front + S.light);
}
// 9a, 9a2, 9a3
function bend(t, o) {
  const s = { down: 1, f: { out: 1 }, bruno: {}, z: 1, at: [420, 1300], d: [0, 0], ...o }, S = out("BEND", t), l = lan(V.BEND.lantern), b = who("bruno", null, t, "BEND", { rim: lampR, down: s.down, ...s.bruno });
  return near(s.z, s.at, s.d, S.back + TW.fingersOut({ ...V.BEND.fingers, w: 300, t, ...s.f }).svg + S.mid + b.svg + l.back + l.front + S.front + S.light);
}
// 9b, 10: arm = svg of TW.armOut / TW.tear, back = under it, over = Bruno's hand
function arm(t, o) { const s = { arm: "", back: "", over: "", z: 1, at: [480, 1130], d: [0, 0], rot: 0, ...o }, S = out("ARM", t); return near(s.z, s.at, s.d, S.back + s.back + s.arm + S.mid + s.over + S.front + S.light, s.rot); }
// 10m: two boys, one face. give 0..1: the ribbon goes over from the one in white to the other
function give(t, o) {
  const s = { give: 0, z: 1, at: [540, 1050], d: [0, 0], ...o }, S = inn("TWINB", t, { gold: 0.8 }), g = s.give, one = (x, yaw, q) => TW.who("twin", "stand", t, null, { x, y: 800, k: 400, yaw, rim: lampL, ...q }).svg;
  const m = [lerp(600, 436, g), lerp(1290, 1335, g) - 26 * Math.sin(Math.PI * g)], lt = R(g, 0.72, 0.28);
  return near(s.z, s.at, s.d, all(S, one(270, 20, { wear: "barn", ribbon: true, blink: 0, look: [lerp(0.7, 0.35, g), lerp(0.1, 0.75, g)], expr: "doubt", grips: { L: m }, hands: { L: { z: 0.8 } } }) + one(832 - 10 * g, -22 - 6 * g, { wear: "house", ribbon: false, blink: 0, look: [-0.75, 0.05], expr: "brave", grips: { L: [965, 1760], R: [m[0] + 104 + 60 * lt, m[1] - 16 + 14 * lt] }, hands: { L: { z: 0.05, aim: [0.05, 1, 0] }, R: { z: 0.45, aim: [-1, 0.06, 0.1] } } })));
}
// 9s: one face twice, big. nod 0..1 = the one in grey says yes. The ribbon is still on the one in white
function swapped(t, o) {
  const s = { nod: 0, a: {}, b: {}, z: 1, at: [540, 950], d: [0, 0], ...o }, S = inn("TWINB", t, { gold: 0.8 }), one = (q) => TW.who("twin", "stand", t, null, { y: 900, k: 500, rim: lampL, blink: 0, ...q }).svg;
  return near(s.z, s.at, s.d, all(S, one({ x: 268, yaw: 24, wear: "barn", ribbon: false, pitch: 15 * s.nod, dy: 16 * s.nod, ...s.a }) + one({ x: 806, yaw: -24, wear: "house", ribbon: { bowW: 240 }, grips: { L: [610, 1420] }, hands: { L: { z: 0.8, aim: [-0.75, -0.55, 0.2] } }, ...s.b })));
}
// 9a4: the empty gap, very big; Bruno's hand waits at its edge
function gapEmpty(t, o) {
  const s = { f: {}, hand: [575, 1560], bruno: {}, z: 1.9, at: [275, 1475], d: [190, -330], ...o }, S = out("BEND", t), b = who("bruno", null, t, "BEND", { rim: lampR, dx: 190, expr: "hard", grips: { L: s.hand, R: s.hand }, ...s.bruno });
  return near(s.z, s.at, s.d, S.back + TW.fingersOut({ ...V.BEND.fingers, w: 300, t, ...s.f }).svg + S.mid + b.svg + S.front + S.light);
}
// 11
function keyChest(t, o) { const s = { press: 0, back: 0, turn: 0, bruno: {}, z: 1, at: [540, 1100], d: [0, 0], ...o }, S = out("KEYCH", t), d = DG.dogsFar(t, S.at("dogs")); return near(s.z, s.at, s.d, all(S, d.svg + who("bruno", null, t, "KEYCH", { rim: moonR, press: s.press, back: s.back, turn: s.turn, ...s.bruno }).svg)); }
// 12
function dogs(t, o) {
  const s = { run: 0, tall: 0, near: 0, bruno: {}, z: 1, at: [1080, 1100], d: [0, 0], ...o }, S = out("DOGS", t, { tall: s.tall, near: s.near }), go = s.run > 0, D = DG.dogs2(t, { at: [{ x: 575, y: 1590, k: 1.25 }, { x: 800, y: 1435, k: 0.92 }], mode: go ? "run" : "stare", u: s.run }), b = who("bruno", null, t, "DOGS", { x: 50, y: 850, rim: moonR, ...s.bruno }).svg;
  return near(s.z, s.at, s.d, S.back + S.mid + D.back + (go ? b + D.front : D.front + b) + S.front + S.light);
}

// ================================================================ the motion
export const DRAW = {
  // he is already pushing the key at him; the big one shakes his head
  "1": (t, x) => { const k = t - x.t0, a = 1 - (1 - lin(k, 0, 0.3)) ** 2, q = a - 0.5 * R(k, 0.36, 0.16) + 0.5 * R(k, 0.54, 0.2), sh = lin(k, 0.1, 0.12) * (1 - 0.35 * lin(k, 0.7, 0.3));      // twice: he pushes it at him, draws breath, pushes again
    return barn(t, { push: 0.05 + 0.95 * q, twin: { dx: -14 + 58 * q, dy: -16 * q, pitch: -7 * q, blink: 0, wind: [0.08, 0], lag: [-0.16 * Math.sin(Math.PI * q), 0] }, bruno: { yaw: -56 + 24 * Math.sin((k - 0.1) * 2 * Math.PI / 0.46) * sh, dx: 16 * a, roll: 3 * a, expr: "unwilling", look: [-0.6, 0.45] }, z: lerp(1.0, 1.15, x.u), at: [640, 1200] }); },
  // much nearer and lower: "they lock him in"
  "1b": (t, x) => { const p = R(t, x.t0, 0.38), sq = Math.sin(Math.PI * lin(t, x.t0 + 0.4, 0.3)), u = x.u; return barn(t, { push: 1, twin: { dx: -12 + 34 * p + 8 * sq, dy: -6 * p, blink: 0, pitch: -14, yaw: 34, expr: "brave", look: [0.7, -0.75] }, bruno: (n) => ({ reach: 1, blink: 0, x: 945, y: 845 + 14 * p, k: 240, yaw: -64 + 10 * p, pitch: 8 + 18 * p, expr: "unwilling", look: [-0.7, 0.6], grips: { L: [lerp(n.at.key.x + 124, n.at.key.x + 92, p), lerp(n.at.key.y + 70, n.at.key.y - 4, p)] }, hands: { L: { elbow: [-0.3, 1.6, 0.2], z: 0.6, aim: [-0.95, 0.1, 0.25] } } }), z: lerp(1.42, 1.62, sm(u)), at: [690, 1080], d: [lerp(-92, -122, sm(u)), 90] }); },
  // he WANTS it
  "2": (t, x) => { const c = x.cues.takeKey, up = R(t, x.t0 + 0.18, 0.85), wd = x.word("L02", "twice.") ?? c + 0.4; return keyFace(t, { take: lin(t, c - 0.4, 0.95), twin: { talk: x.talk("L02", t), nod: R(t, wd - 0.05, 0.16) - R(t, wd + 0.14, 0.2), blink: 0 }, z: lerp(1.5, 1.62, sm(x.u)), at: [500, 1150], d: [lerp(-40, 10, up), lerp(-480, 80, up)] }); },
  // he looks at us until the wood comes
  "3a": (t, x) => { const c = x.cues.swing, v = clamp((t - c) / (x.t1 - c)); return doorway(t, { a: lerp(158, 114, v ** 1.35), sink: 0.36 * sm(v), boy: { sad: 1, blink: 0 }, z: lerp(1.04, 1.26, x.u), d: [lerp(-10, -110, x.u), lerp(0, 40, x.u)] }); },
  // THE FIRST FRIGHT: what the storyteller says
  "3w": (t, x) => { const c = x.cues, f = c.wolfFace, sl = c.slam, v = clamp((t - x.t0) / (sl - x.t0)), rise = R(t, f - 0.36, 0.42), go = lin(t, f + 0.04, 0.26), g = over(go, 0.16), cr = lin(t, f + 0.4, sl - f - 0.4), sh = clamp((t - sl + 0.14) / 0.14), a = t < sl - 0.14 ? lerp(114, 104.5, v)   : 104.5 * (1 - sh ** 2.2), bk = over(lin(t, sl - 0.05, 0.16), 0.2), jo = hit(t, sl, 7);
    return [() => LB.mood("night", "cold", 0.65 * R(t, x.t0, 0.6) * (1 - lin(t, sl, 0.1))), () => doorway(t, { a, dust: t < sl ? 0 : 0.35 + 0.3 * lin(t, sl, 0.3), sink: 0.36 + 0.54 * R(t, x.t0 - 0.02, 0.42) + 0.1 * R(t, f - 0.12, 0.15), boy: { sad: 1, blink: 0, dy: 26 * R(t, x.t0, 0.5) }, eyes: rise,
      wolf: { black: 1 - sm(go * 1.5), x: lerp(890, 884, g), y: lerp(760, 850, g) + 10 * cr, k: lerp(340, 575, g) + 36 * cr, yaw: lerp(4, -14, g), pitch: lerp(-2, 10, g) + 3 * cr, roll: lerp(-6, 5, g) + 2 * Math.sin(t * 9) * go * 0.5, jaw: lerp(0.05, 0.4, sm(go)) + 0.42 * sm(cr * 1.3), sway: 40 * (go - go * go) * 4 }, claws: lin(t, f + 0.26, 0.42),
      z: lerp(lerp(1.26, 1.62, sm(v)), 1.05, bk), d: [lerp(lerp(-110, -290, sm(v)), -20, bk) + 7 * jo * (Math.floor(t * 30) % 2 ? 1 : -1), 40 * (1 - bk) + 10 * jo] })]; },
  // KLACK, KLACK, and a child behind them
  "3b": (t, x) => { const c = x.cues, k1 = c.klack1, k2 = c.klack2, j = Math.max(hit(t, k1), hit(t, k2, 8)), turn = t < k1 ? lerp(0.35, 0.7, sm(lin(t, x.t0, k1 - x.t0))) : t < k2 ? 0.7 + sm(lin(t, k1 + 0.05, k2 - k1 - 0.05)) : 1.7 + 0.12 * R(t, k2, 0.3);
    return lockOut(t, { turn, bolts: [klack(t, k1), klack(t, k2)], jolt: j, eye: { open: 1 - (R(t, k1 - 0.02, 0.07) - R(t, k1 + 0.12, 0.12)), dark: R(t, k2 + 0.06, 0.16), look: [lerp(-0.1, -0.6, R(t, k1 + 0.15, 0.1)), 0] }, z: 1.22 + 0.02 * x.u + 0.09 * over(lin(t, k1 - 0.03, 0.12), 0.4) + 0.12 * over(lin(t, k2 - 0.03, 0.12), 0.4), d: [-90 + 6 * j, 12 * j], rot: 0.5 * j }); },
  // she hangs the key on him: his to keep
  "4a": (t, x) => { const cd = lerp(0.9, 1, R(t, x.t0 - 0.12, 0.6)); return cord(t, { cord: cd, bruno: { blink: 0 }, mama: { blink: 0, talk: x.talk("L04", t) }, z: lerp(1.42, 1.56, sm(x.u)), at: [470, 1050], d: [30, 90] }); },
  // Papa opened
  "4b": (t, x) => mamaNear(t, { touch: R(t, (x.word("L04", "Nico's") ?? x.t0) - 0.1, 0.55), mama: { talk: x.talk("L04", t) }, z: lerp(1.0, 1.14, sm(x.u)) }),
  // Papa opened: his hat, and what is left
  "4d": (t, x) => papaOpened(t, { z: lerp(1.5, 1.95, sm(x.u)), at: [680, 1500], d: [lerp(-60, -140, sm(x.u)), lerp(-170, -330, sm(x.u))] }),
  // not until morning
  "4c": (t, x) => { const m = x.word("L05", "until") ?? x.t1 - 0.8, c = x.cues.bump, b = hit(t, c, 7); return brunoNear(t, { cheek: lin(t, x.cues.cheek, 0.85), nod: lin(t, m + 0.15, 0.5), fist: R(t, m + 0.05, 0.4), bump: b, dust: lin(t, c, 0.9), bruno: t > c - 0.05 && t < c + 0.45 ? { blink: 0 } : {}, mama: { talk: x.talk("L05", t) }, z: lerp(1.0, 1.1, sm(x.u)) + 0.03 * b, d: [8 * b, 5 * b] }); },
  // he waits for the howl
  "7": (t, x) => { const p = R(t, x.t1 - 0.62, 0.26), v = x.LINE.L08.voEnd, up = [over(lin(t, v + 0.02, 0.3), 0.14), over(lin(t, v + 0.42, 0.3), 0.14)]; return vigil(t, { peek: p, up, z: lerp(1.06, 1.3, sm(x.u)), at: [430, 1420], d: [lerp(20, 60, x.u), lerp(0, 20, x.u)] }); },
  // a child's hand where a claw should be
  "8": (t, x) => { const c = x.cues; return gapDoor(t, { wide: lin(t, c.eyesOpen, 0.8), f: { out: R(t, c.fingers, 0.9), feel: 1, tap: R(t, c.fingers + 1.1, 0.3) }, z: lerp(1.0, 1.42, sm(x.u)), at: [300, 1475], d: [lerp(0, -60, sm(x.u)), lerp(0, -40, sm(x.u))] }); },
  // still me
  "8b": (t, x) => gapDoor(t, { wide: 1, f: { out: 1, turn: R(t, x.cues.palmUp, 0.5), tap: 1 - R(t, x.cues.palmUp - 0.1, 0.2) }, z: lerp(1.95, 2.15, sm(x.u)), at: [275, 1475], d: [190, -330] }),
  // he comes down to it
  "9a": (t, x) => { const m = x.word("L10", "Mateo!") ?? x.t1 - 0.3; return bend(t, { down: R(t, x.cues.bend, 0.65), f: { out: 1, turn: 1 - R(t, x.t0 + 0.1, 0.45), tap: 0.6 }, bruno: { expr: { from: "listen", to: "hope", u: lin(t, m, 0.3) } }, z: lerp(1.0, 1.08, sm(x.u)) }); },
  // I just said his words
  "9a2": (t, x) => { const w = x.word("L10", "his") ?? x.t1 - 0.8; return bend(t, { f: { out: 1, tap: 1 }, bruno: { expr: { from: "hope", to: "hard", u: lin(t, w, 0.35) }, yaw: lerp(-58, -44, R(t, w, 0.4)), pitch: lerp(26, 15, R(t, w, 0.4)), dx: 46 * R(t, w, 0.45), dy: -34 * R(t, w, 0.45), blink: 0 }, z: lerp(1.4, 1.26, sm(x.u)), at: [420, 1300], d: [lerp(12, 0, sm(x.u)), lerp(-190, -120, sm(x.u))] }); },
  // he wants to believe, then the rule comes back
  "9a3": (t, x) => { const r = x.word("L11", "ribbon.") ?? x.t0 + 0.8, dn = R(t, r + 0.02, x.t1 - r - 0.08); return bend(t, { f: { out: 1, tap: 1 - dn }, bruno: { ...(t > r - 0.3 ? { blink: 0 } : {}), talk: x.talk("L11", t), expr: { from: "sad", to: "hard", u: lin(t, r - 0.1, 0.5) }, yaw: lerp(-36, -58, dn), pitch: lerp(12, 28, dn), dx: 30 * (1 - dn), dy: lerp(-24, 26, dn) }, z: lerp(1.62, 1.86, sm(x.u)), at: [640, 1080], d: [-60, lerp(-20, -100, dn)] }); },
  // two boys, one face
  "9s": (t, x) => { const w = x.word("L10", "swapped.") ?? x.t0 + 0.2, n = Math.sin(Math.PI * lin(t, w - 0.04, 0.42)); return swapped(t, { nod: n, a: { look: [0.75, 0.05], expr: { from: "doubt", to: "brave", u: lin(t, w - 0.1, 0.3) } }, b: { look: [lerp(-0.2, -0.8, R(t, x.t0 - 0.1, 0.22)), 0.05], expr: "warm", dx: -8 * x.u }, z: lerp(1.0, 1.08, x.u) }); },
  // what comes out of there now?
  "9a4": (t, x) => { const f = R(t, x.t0 - 0.03, 0.26), w = x.word("L11", "wrist.") ?? x.t1 - 0.4; return gapEmpty(t, { f: { out: 1 - f, tap: 0 }, hand: [548 - 30 * R(t, x.t0 + 0.2, 0.7), 1562 + 1.5 * Math.sin(t * 13)], bruno: { talk: x.talk("L11", t) }, z: lerp(1.75, 1.98, sm(x.u)) }); },
  // the ribbon
  "9b": (t, x) => { const c = x.cues, h = AD.backHand({ u: lin(t, c.jumpBack, 0.35), t }); return arm(t, { arm: TW.armOut({ out: lin(t, c.armOut, 0.3), ribbon: true, t }).svg, back: h.shadow, over: TW.jerkHand({ u: lin(t, c.jumpBack, 0.35), t }).svg, z: lerp(1.0, 1.1, sm(x.u)) }); },
  // he gave it to me
  "10m": (t, x) => give(t, { give: R(t, x.cues.give, 0.6), z: lerp(1.03, 1.14, x.u), at: [540, 1000] }),
  // it can simply be taken off
  "10": (t, x) => { const c = x.cues, u = t < c.pull ? 0 : t < c.knot ? 0.3 * lin(t, c.pull, c.knot - c.pull) + 0 : t < c.drop ? lerp(0.3, 0.8, lin(t, c.knot, c.drop - c.knot)) : lerp(0.8, 1, lin(t, c.drop, 0.3)); return arm(t, { arm: TW.tear({ u, turn: R(t, c.drop + 0.2, 0.45), t }).svg, z: lerp(1.1, 1.2, sm(x.u)), at: [560, 1300], d: [-10, 0] }); },
  // what the wolf would say
  "11": (t, x) => { const c = x.cues; return keyChest(t, { press: R(t, c.keyChest, 0.4), back: R(t, c.stepBack, 0.7), turn: lin(t, c.turn, 0.7), bruno: { talk: x.talk("L13", t) }, z: lerp(1.0, 1.1, sm(x.u)), at: [620, 1080] }); },
  // it is in the house
  "12": (t, x) => { const c = x.cues.snap, h = sm(lin(t, x.t0, c - x.t0)), g = R(t, c + 0.02, 0.62), e = lin(t, c + 0.64, x.t1 - c - 0.64), ps = lin(t, c - 0.35, x.t1 - 0.14 - c + 0.35);
    // W = the lit window: it stays the fixed point of the push
    const W = [966, 1076], z0 = lerp(1.12, 1.5, h), z = lerp(z0, 6.2 + 0.5 * e, g), sx = lerp(1080 + lerp(0, -30, h) + (W[0] - 1080) * z0, 540, g), sy = lerp(1130 + (W[1] - 1130) * z0, 960, g);
    return dogs(t, { run: lin(t, c, 0.9), tall: 1 - (1 - ps) ** 1.5, near: g, z, at: W, d: [sx - W[0], sy - W[1]] }); },
};
export const shotIds = ["1", "1b", "2", "3a", "3w", "3b", "4a", "4b", "4d", "4c", "7", "8", "8b", "9a", "9s", "9a2", "9a3", "9a4", "9b", "10m", "10", "11", "12"];
// a shot that sets its own mood returns [mood, body]: the mood first, then the picture
export function draw(shot, t, x) { const r = DRAW[shot](t, x); if (!Array.isArray(r)) return r; r[0](); return r[1](); }

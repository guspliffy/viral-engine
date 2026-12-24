// Was it like this? (Noppera-bo): THE CREATURE. Truth = design/ref/ghost-big-v3.jpg. Its smooth face is not empty: other people press against it from inside. The skin never opens.
// ============================== USAGE ==============================
//   import * as NG from "./folklore/cast/nb-ghost.mjs";      NB.resetIds(); NB.mood(...) first. Everything is a pure function of its numbers. Head place + size come from NP.VIEWS (override: x, y, k).
//   NG.ghost(pose, st) -> { back, front, hand, at }     draw: set back, g.back, (stall roof / counter / wall), g.front, (people), g.hand      at = { head, crown, chin, mouth, palm, grip, wrist ... } screen px. st always takes t (the skin and the drops live), dx, dy.
//   "rise"    { u 0..1 }  RISE. Give u linear in the time of the shot: stops at .22-.34 (over the counter), .5-.62 (crown against the roof, at.roof = true), .8 body up, .8-1 the neck unfolds through the roof. back = all of it; hand = both hands over the counter edge (front of the counter). press 0..1 = the people inside (on "no face of their own")
//   "reach"   { u 0..1 (head comes down; 1 = the painting), swing px (default a slow swing), arm 0..1 (the hand comes from the right), near 0..1 (.. on, up to his face), open 0..1 (hand), whisper [a, b, c] 0..1 (three different mouths say yes), mouth 0..1 (the big one, default a slow breath), under 0..1 (coal) }
//   "speak"   { talk 0..1 (x.talk), under }  SPEAK, k 1250
//   "legs"    { shut 0..1 (the hand closes on nothing), step px }  LEGS: back = hem + legs, hand = the hand
//   "chime"   { u 0..1 (lift - let go .42 - hand away), yaw (default 20 -> -70 from u .55), smile 0..1, grip: [x, y] }  hang the chime at at.grip while at.holds, then on its hook
//   "back"    { u 0..1 (moves in from the left, slow), lift 0..1 (raises the chime), grip }  SHADOWS: the dark back; hang the chime at at.grip
//   "husband" { head: headOut of P's shiroHead({ x, y, k, ... }) (already placed), k, view: "OVERUS" | "COUPLE" | "LAST", hands: [{ to: [x, y], pose, ang, side, size, arm: "L" | "R" }], crooked 0..1, noFace, neck: "man" (no loop: COUPLE, LAST) } -> back = body + neck, front = the borrowed head, hand = hands with arms
//   NG.neckGrow({ u 0..1, t, k (290 -> 300) }) (leave from, to, root, top out: they are P's body in NECK: act("old", "NECK", t, { head: false }), then st.mid, then this) -> { svg (behind the head, over the body), head: [x, y], roll } : put oldHead at .head (same k, same face)
//   NG.borrowed(headOut, { k, crooked 0..1, t }) -> svg: a face like ink on the skin: no nose, slightly slipped.      NG.smileLate(t, t0) -> 0..1: its smile, one beat late.
//   NG.whiteHand(o)   nb-ghost-hands.mjs (header there)
import * as NB from "../../legend-nb-look.mjs";
import * as NP from "../../legend-nb-plan.mjs";
import * as SK from "./nb-skin.mjs";
import * as GB from "./nb-ghost-body.mjs";
import { whiteHand } from "./nb-ghost-hands.mjs";
import { logHead, logHand, logArm, logLeg } from "../../limbs.mjs";
export { whiteHand };
const { M, E, mix, hash, clamp, lerp, smoothPath } = NB, { leaf, wedge, P, S, softly, press, pressFace, pressHand, wander } = SK, { tube, boneArm, fur, cloth, ragged, egg, seg, ss, J, line } = GB;
const add = (p, d) => [p[0] + d[0], p[1] + d[1]], mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], hv = (v, w) => ({ ...NP.VIEWS[v].heads[w] });

// ---------------------------------------------------------------- the people under its skin (u, v in head units, seen from the front)
const pr = (u, v, q) => (m, c) => { const a = c.seen(u) * (q.depth ?? 1); if (a < 0.05) return ""; const [x, y] = m(u, v); return press({ x, y, k: c.k, ...q, depth: a }); };
const pf = (u, v, q) => (m, c) => { const a = c.seen(u) * (q.depth ?? 1); if (a < 0.05) return ""; const [x, y] = m(u, v); return pressFace({ x, y, k: c.k, ...q, depth: a }); };
const ph = (u, v, q) => (m, c) => { const a = c.seen(u) * (q.depth ?? 1); if (a < 0.05) return ""; const [x, y] = m(u, v); return pressHand({ x, y, k: c.k, ...q, depth: a }); };
const wd = (t, seed, box, q = {}) => (m, c) => { const w = wander(t, seed, box); return pr(w.x, w.y, { rx: 0.055, ry: 0.06, folds: 8, seed, t, ...q, depth: w.depth * 0.9, open: w.open, ang: w.ang })(m, c); };
// fingers of somebody who holds on from inside at the edge of the head: they push the outline out (drawn in the head's own clip + over its ink)
const GRIP = [[[0.215, -0.022], [0.268, -0.04], [0.298, 0.022], 0.021], [[0.19, 0.056], [0.262, 0.052], [0.306, 0.1], 0.026], [[0.178, 0.15], [0.232, 0.142], [0.29, 0.176], 0.026], [[0.165, 0.248], [0.206, 0.232], [0.254, 0.244], 0.022]];
function edgeFingers(f0, k, list, t) {
  const T = SK.toneOf("wax"), lw = clamp(k * 0.0115, 4, 11); let o = "", g = "";
  for (const [i, [a, b, c, r]] of list.entries()) {
    const w = 0.004 * Math.sin(t * 2.4 + i * 1.7), g3 = [a, b, [c[0] + w, c[1] + w]], dir = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, d1 = dir(g3[0], g3[1]), d2 = dir(g3[1], g3[2]), q = (p, d, s, e) => f0(p[0] - d[1] * s + d[0] * e, p[1] + d[0] * s + d[1] * e), dm = dir([0, 0], [d1[0] + d2[0], d1[1] + d2[1]]);
    const d = smoothPath([q(a, d1, 0, -r * 0.8), q(a, d1, -r * 0.62, 0), q(b, dm, -r * 1.12, 0), q(g3[2], d2, -r * 0.92, 0), q(g3[2], d2, -r * 0.5, r * 0.82), q(g3[2], d2, r * 0.45, r * 0.85), q(g3[2], d2, r * 0.92, 0), q(b, dm, r * 0.86, 0), q(a, d1, r * 0.62, 0)], true, 0.55);
    // skin over it: flesh tone, pale back, deep under it, folds that start at its root
    const pl = { dk: "", lt: "", hi: "", th: "" }; for (const s of [-1, 1]) SK.pleats(pl, (u) => [q(a, d1, s * r * (0.9 + 2.6 * u), -r * (2.8 - 1.2 * u)), q(a, d1, s * r * (0.7 + 1.1 * u), -r * 0.6), q(b, dm, s * r * (0.95 + 0.15 * u), -r * (0.2 + 0.6 * u))], 2, i * 9 + s, Math.max(1, k * 0.0014), { m: 3 });
    const low = smoothPath([q(a, d1, r * 0.75, 0), q(b, dm, r * 0.15, 0), q(g3[2], d2, r * 0.1, 0), q(g3[2], d2, r * 0.1, r), q(g3[2], d2, r * 1.3, r * 0.6), q(b, dm, r * 1.4, 0), q(a, d1, r * 1.2, 0)], true, 0.5);
    o += d; g += P(pl.dk, mix(T.F, T.D, 0.5), 0.6) + P(pl.th, T.line, 0.5) + P(leaf(q(a, d1, r * 1.0, 0), q(b, dm, r * 1.9, 0), q(g3[2], d2, r * 1.35, 0), k * r * 0.7), T.DD, 0.6) + P(d, mix(T.B, T.F, 0.35)) + SK.inside(d, P(low, mix(T.F, T.D, 0.6), 0.85)) + P(leaf(q(a, d1, -r * 0.3, 0), q(b, dm, -r * 0.95, 0), q(g3[2], d2, -r * 0.5, 0), k * r * 0.46), T.L, 0.9)
      + P(leaf(q(a, d1, r * 0.66, 0), q(b, dm, r * 0.95, 0), q(g3[2], d2, r * 0.98, 0), lw * 0.55) + leaf(q(a, d1, -r * 0.1, r * 0.2), q(b, dm, -r * 1.35, -r * 0.4), q(b, dm, -r * 1.15, r * 0.5), lw * 0.35), T.line, 0.9) + P(leaf(q(b, dm, -r * 0.7, -r * 0.5), q(b, dm, -r * 0.85, 0), q(b, dm, -r * 0.6, r * 0.6), k * r * 0.16) + leaf(q(g3[2], d2, -r * 0.4, 0), q(g3[2], d2, -r * 0.45, r * 0.4), q(g3[2], d2, 0, r * 0.62), k * r * 0.12), "#ffffff", 0.9);
  }
  return { under: GB.rimOf(o, lw * 0.85) + S(o, M.ink, lw * 1.7), over: g };
}
const logH = (h, k, roll, neck, base, owner = "ghost", hidden = false) => logHead({ owner, head: h, rot: roll, headH: k, headW: k * 0.62, jaw: neck, neckTop: neck, neckBase: base, hidden });

// ---------------------------------------------------------------- the body from the front, typed off ghost-big-v3 (painting px, 675 wide). R = painting px -> screen, z = screen px per painting px
export function bodyFront(o) {
  const { R, z } = o, t = o.t ?? 0, sw = (a, s = 0) => a * Math.sin(t * 1.3 + s), k = z * 460, un = o.under ?? 0, bot = o.bottom ?? 720, dark = o.dark ?? 0, lw = clamp(z * 4.6, 3.4, 9), q = (a) => a.map(([x, y]) => R(x, y)), C = (c) => (dark ? mix(c, M.coatGD, dark) : c), T = SK.toneOf("wax");
  const base = { k, lw, dark, rim: o.rim ?? 1 }, coal = (x, y, r, a) => (un ? softly({ k: z }, (u, v) => R(u, v), x, y, r, r * 0.7, M.waxR, a * un) : "");
  let s = "";
  // behind the neck: the inside of the collar, the starved chest
  s += P(smoothPath(q([[250, 100], [330, 70], [425, 85], [470, 180], [430, 320], [352, 430], [270, 330], [235, 190]])), M.ink);
  if (o.chest ?? true) {
    const cd = smoothPath(q([[262, 190], [335, 165], [432, 190], [436, 250], [398, 335], [352, 425], [300, 335], [262, 250]])); let rb = "", rl = "";
    for (let i = 0; i < 6; i++) { const y = 232 + i * 27; for (const sd of [-1, 1]) { const x = 350; rb += leaf(R(x + sd * 8, y + 6), R(x + sd * 48, y - 12 + i * 2), R(x + sd * (88 - i * 9), y + 20), 9 * z); rl += leaf(R(x + sd * 10, y - 4), R(x + sd * 48, y - 23 + i * 2), R(x + sd * (84 - i * 9), y + 8), 5 * z); } }
    s += P(cd, C(T.B)) + SK.inside(cd, softly({ k: z }, (u, v) => R(u, v), 350, 330, 60, 160, C(T.DD), 0.6) + P(rb, C(T.DD), 0.72) + P(rl, C(T.LL), 0.6) + P(leaf(R(350, 215), R(343, 300), R(352, 420), 7 * z), C(T.DD), 0.8) + P(leaf(R(270, 212), R(310, 192), R(346, 214), 9 * z) + leaf(R(354, 214), R(392, 192), R(430, 212), 9 * z), C(T.LL), 0.8) + P(leaf(R(270, 222), R(312, 206), R(346, 226), 6 * z) + leaf(R(354, 226), R(392, 206), R(430, 222), 6 * z), C(T.line), 0.7));
  }
  s += o.neck ?? "";   // the neck's root lies behind the collar
  // torso: two halves, crossed
  const hemB = ragged(R(350, bot), R(196, bot), 8, z * 12, 3), hemC = ragged(R(520, bot), R(330, bot), 10, z * 12, 7);
  s += cloth(q([[196, bot], [184, 560], [186, 420], [176, 270], [190, 170], [240, 118], [246, 200], [268, 280], [306, 360], [352, 428], [352, bot]]), hemB, { ...base, seed: 2, stripes: 9, gL: q([[176, 200], [184, 450], [196, bot]]), gR: q([[262, 160], [350, 440], [352, bot]]), folds: [[...q([[200, 300], [226, 430], [214, 560]]), 9 * z], [...q([[260, 330], [280, 440], [262, 600]]), 7 * z]], hatch: [[R(192, 200), R(200, 420), 9, 22 * z]], shade: [[q([[170, 260], [230, 320], [300, 430], [352, 560], [352, 740], [170, 740]]), 0.55]], holes: [[...R(236, 470), 12 * z]] })
    + cloth(q([[330, bot], [338, 560], [345, 430], [392, 345], [436, 240], [440, 120], [505, 160], [516, 280], [510, 420], [512, 560], [520, bot]]), hemC, { ...base, seed: 5, stripes: 10, gL: q([[430, 140], [350, 440], [334, bot]]), gR: q([[512, 180], [512, 450], [520, bot]]), folds: [[...q([[470, 290], [420, 420], [372, 520]]), 10 * z], [...q([[500, 380], [450, 480], [420, 640]]), 8 * z]], hatch: [[R(486, 210), R(478, 420), 9, 20 * z]], shade: [[q([[520, 180], [470, 330], [430, 470], [440, 740], [540, 740]]), 0.55]], holes: [[...R(455, 342), 19 * z, C(M.coatGL)], [...R(400, 560), 11 * z]], glow: coal(420, 460, 130, 0.4) });
  if (bot > 640) { const y = 600; s += cloth(q([[182, y], [260, y + 16], [350, y + 20], [440, y + 14], [518, y - 4], [520, y + 26], [440, y + 44], [350, y + 50], [262, y + 46], [182, y + 28]]), [R(182, y + 28)], { ...base, rim: 0, folds: [[...q([[200, y + 12], [350, y + 38], [505, y + 10]]), 4 * z]] }) + cloth(q([[330, y + 14], [368, y + 12], [374, y + 46], [336, y + 52]]), [R(330, y + 30)], { ...base, rim: 0 }) + cloth(q([[340, y + 46], [330, y + 90], [318, y + 130], [338, y + 134], [352, y + 90], [358, y + 48]]), [R(350, y + 46)], { ...base, rim: 0 }); }
  // hair out of the collar, over the shoulders
  const fr = { seed: 3, dark, rim: o.rim ?? 1, sway: sw(0.06) };
  s += fur(q([[222, 292], [184, 232], [174, 170], [206, 118], [258, 98]]), 30 * z, { ...fr, n: 26, out: -1 }) + fur(q([[428, 86], [492, 104], [538, 146], [526, 220], [476, 284]]), 30 * z, { ...fr, n: 28, out: -1, seed: 9 });
  // collar bands
  const band = (a, sd, fo) => cloth(q(a), [R(...a[a.length - 1])], { ...base, seed: sd, rim: 0, folds: fo.map(([x, y, w, r]) => [R(...x), R(...y), R(...w), r * z]), hatch: [[R(...a[1]), R(...a[3]), 7, 12 * z]] });
  s += band([[262, 92], [238, 108], [230, 160], [240, 232], [272, 322], [338, 420], [356, 432], [366, 408], [312, 326], [274, 236], [264, 160]], 11, [[[250, 120], [250, 230], [330, 400], 5]]) + band([[398, 76], [438, 84], [468, 128], [466, 208], [434, 292], [388, 372], [352, 432], [340, 410], [374, 336], [414, 250], [432, 172], [420, 112]], 13, [[[444, 110], [452, 220], [372, 385], 6]]);
  // sleeves: far too short for its arms, torn
  const slL = () => cloth(q([[206, 140], [156, 172], [124, 206], [106, 268], [80 + sw(2), 334], [45 + sw(4), 396]]), [...ragged(R(45 + sw(4), 398), R(184 + sw(3), 452), 11, 13 * z, 21), ...q([[194, 380], [214, 300], [226, 220]])], { ...base, seed: 8, stripes: 8, gL: q([[150, 170], [100, 270], [54, 396]]), gR: q([[222, 180], [214, 300], [184, 448]]), folds: [[...q([[196, 210], [178, 320], [140, 430]]), 10 * z], [...q([[150, 230], [130, 330], [96, 414]]), 7 * z]], hatch: [[R(206, 190), R(196, 380), 11, 20 * z]], shade: [[q([[214, 150], [186, 240], [170, 330], [120, 450], [240, 480], [240, 160]]), 0.6], [q([[120, 215], [118, 290], [84, 380], [96, 420], [140, 320], [150, 230]]), 0.35]], holes: [[...R(140, 236), 21 * z, C(M.coatGL)], [...R(101, 322), 12 * z, C(M.waxD)]], glow: coal(110, 440, 90, 0.75) });
  const slR = () => cloth(q([[478, 170], [500, 132], [560, 164], [606, 202], [624, 272], [643 + sw(2, 1), 372], [662 + sw(4, 1), 472]]), [...ragged(R(662 + sw(4, 1), 478), R(524 + sw(3, 1), 546), 13, 15 * z, 33), ...q([[510, 460], [484, 360], [472, 250]])], { ...base, seed: 14, stripes: 9, gL: q([[488, 170], [482, 340], [528, 540]]), gR: q([[588, 184], [628, 320], [660, 476]]), folds: [[...q([[506, 200], [508, 350], [546, 520]]), 12 * z], [...q([[570, 230], [590, 370], [612, 506]]), 9 * z]], hatch: [[R(486, 210), R(500, 440), 13, 22 * z]], shade: [[q([[470, 160], [500, 180], [520, 300], [560, 420], [556, 560], [470, 520]]), 0.65], [q([[590, 200], [596, 300], [628, 420], [622, 520], [668, 500], [640, 330], [610, 210]]), 0.45]], holes: [[...R(574, 212), 20 * z, C(M.coatGL)], [...R(612, 374), 18 * z, C(M.waxD)], [...R(566, 420), 11 * z]], glow: coal(600, 520, 120, 0.85) });
  const cuffL = (w = 1) => fur(q([[50, 398], [110, 428], [180, 448]]), 17 * z * w, { ...fr, n: 12, out: 1, rim: 0, seed: 15 }), cuffR = (w = 1) => fur(q([[526, 540], [590, 512], [656, 478]]), 17 * z * w, { ...fr, n: 13, out: 1, rim: 0, seed: 19 });
  return { svg: s, slL, slR, cuffL, cuffR, inL: R(118, 385), inR: R(592, 465) };
}
const viewR = (x0, y0, z, px = 350, py = 200) => (x, y) => [x0 + (x - px) * z, y0 + (y - py) * z];
// a starved arm out of a sleeve to a hand: bent at the elbow, `out` px to the side
function armTo(a, w, z, out, o = {}) { const m = mid(a, w, 0.42), l = Math.hypot(w[0] - a[0], w[1] - a[1]) || 1, n = [-(w[1] - a[1]) / l, (w[0] - a[0]) / l]; return boneArm([a, add(m, [n[0] * out, n[1] * out]), mid(add(m, [n[0] * out, n[1] * out]), w, 0.55), w], (o.w0 ?? 27) * z, o.w1 ?? 20 * z, { tendons: 4, seed: 6, ...o }); }

// ---------------------------------------------------------------- THE PAINTING
function reachPress(st, t) {
  const wh = st.whisper ?? [0, 0, 0], big = st.mouth ?? 0.62 + 0.1 * Math.sin(t * 1.7), T = 0.0;
  return [
    ph(0.13, -0.02, { s: 0.0001, depth: T }),
    pf(-0.165, -0.235, { s: 0.43, side: -1, ang: -7, mouth: 0.5 + 0.2 * Math.sin(t * 1.1 + 1) + 0.3 * wh[1], eyes: 1, seed: 4, t, under: 0.12 }),
    wd(t, 7, [0.0, -0.22, 0.16, -0.05]),
    pr(0.165, -0.245, { rx: 0.05, ry: 0.055, open: 0.75 * wh[2], depth: 0.35 + 0.65 * wh[2], folds: 9, seed: 12, t, ang: 12 }),
    pr(0.01, 0.262, { rx: 0.128, ry: 0.168, open: clamp(big + 0.3 * wh[0]), seed: 3, t, under: st.under ?? 1, folds: 15, reach: 0.95 }),
  ];
}
function headReach(x, y, k, st, t, more = {}) {
  const roll = more.roll ?? 0, f0 = SK.frame({ x, y, k, ang: roll }), g = edgeFingers(f0, k, GRIP, t);
  const e = egg({ x, y, k, roll, yaw: more.yaw ?? 0, t, under: st.under ?? 1, run: st.run ?? 1, press: more.press ?? reachPress(st, t) });
  return { ...e, svg: g.under + e.svg + g.over };
}
// the neck comes out from BEHIND the right collar band: once under the coat, once over it without its root
function collared(neck, R) { const id = NB.uid("n"), c = NB.uid("c"), q = (a) => a.map(([x, y]) => R(x, y).map((v) => Math.round(v)).join(",")).join("L"); return [`<g id="${id}">${neck.svg}</g>`, `<clipPath id="${c}"><path clip-rule="evenodd" d="M-600,-900H1700V2600H-600Z M${q([[402, 74], [418, 112], [430, 172], [413, 250], [390, 306], [386, 430], [560, 430], [600, 20], [420, 20]])}Z"/></clipPath><g clip-path="url(#${c})"><use href="#${id}"/></g>`]; }
function reach(st) {
  const t = st.t ?? 0, v = { ...hv("REACH", "ghost"), ...pick(st) }, z = v.k / 460, R = viewR(v.x + (st.dx ?? 0) + (350 - 321) * z, v.y + (st.dy ?? 0) - 400 * z, z), u = clamp(st.u ?? 1), e = u >= 1 ? 1 : ss(u) + 0.035 * Math.sin(Math.PI * clamp((u - 0.62) / 0.38)) ** 2, swing = st.swing ?? 7 * Math.sin(t * 0.9), un = st.under ?? 1;
  const A = [[404, 235], [402, 150], [394, 60], [380, -30], [364, -120], [350, -200], [342, -270], [338, -330], [334, -380]], B = [[404, 235], [418, 150], [398, 92], [335, 72], [268, 104], [254, 176], [292, 250], [330, 318], [330, 404]];
  const pts = B.map((p, i) => { const q = mid(A[i], p, clamp(e, 0, 1.06)), lag = i / 8; return add(R(...q), [swing * z * lag ** 2 * 1.2, 0]); }), hp = add(pts[8], [(321 - 330) * z, (600 - 404) * z]), roll = swing * 0.22;
  const neck = tube(pts, (q) => (45 + 20 * q ** 5 + 5 * Math.sin(q * 7)) * z, { bones: 13, boneSide: 1, tendons: 3, N: 34, seed: 5, night: st.night ?? 0.72, warmAt: un ? [[0.98, 0.3 * un]] : null }), [neckIn, neckOver] = collared(neck, R), b = bodyFront({ R, z, t, under: un, chest: true, bottom: 720, neck: neckIn });
  const h = headReach(hp[0], hp[1], v.k, st, t, { roll });
  const a = ss(st.arm ?? 1), near = st.near ?? 0, pal = R(lerp(700, 512, a) - 62 * near, lerp(770, 832, a) + 16 * near), hd = whiteHand({ x: pal[0] + 2 * Math.sin(t * 1.1), y: pal[1] + 3 * Math.sin(t * 1.9), size: 268 * z, ang: 194 + 5 * near, side: -1, pose: "open", open: st.open ?? 1, ink: 1, under: 0.7 * un }), w = hd.wrist;
  const arm = boneArm([R(612, 440), R(628, 520), R(lerp(660, 604, a), 600), R(lerp(700, 566, a) - 34 * near, lerp(640, 684, a) + 6 * near), w], 36 * z, hd.w * 0.385, { tendons: 3, elbow: 0.34, night: 0.12, pale: 1, seed: 8, owner: "ghost.R", headH: v.k });
  const armL = boneArm([R(116, 400), R(84, 480), R(70, 610)], 27 * z, 20 * z, { tendons: 3, seed: 3 });
  logH(hp, v.k, roll, h.crown, pts[0]); logHand({ owner: "ghost.R", wrist: w, tip: hd.tip, grip: hd.grip, pose: "open", headH: v.k, big: true });
  return { back: b.svg + armL.svg + b.cuffL() + b.slL(), front: arm.svg + b.cuffR() + b.slR() + neckOver + h.svg, hand: hd.svg, at: { head: hp, crown: h.crown, chin: h.chin, mouth: h.m(0.01, 0.262), palm: hd.grip, wrist: w, tip: hd.tip } };
}
const pick = (st) => Object.fromEntries(["x", "y", "k"].filter((q) => st[q] !== undefined).map((q) => [q, st[q]]));

function speak(st) {
  const t = st.t ?? 0, v = { ...hv("SPEAK", "ghost"), ...pick(st) }, k = v.k, x = v.x + (st.dx ?? 0), y = v.y + (st.dy ?? 0) + 4 * Math.sin(t * 1.4), un = st.under ?? 1, tk = st.talk ?? 0;
  const f0 = SK.frame({ x, y, k, ang: 0 }), g = edgeFingers(f0, k, GRIP, t);
  const e = egg({ x, y, k, t, under: un, run: 1, press: [pf(-0.17, -0.235, { s: 0.42, side: -1, ang: -8, mouth: 0.3 + 0.2 * Math.sin(t * 1.3), eyes: 1, seed: 4, t }), wd(t, 7, [-0.02, -0.24, 0.18, -0.08]), ph(-0.17, 0.12, { s: 0.13, ang: 62, side: 1, depth: 0.75, seed: 6, t }), pr(0.01, 0.2, { rx: 0.15, ry: 0.15, open: 1, talk: 0.12 + 0.88 * tk, seed: 3, t, under: un, folds: 19, reach: 1.05 })] });
  const neck = tube([[x + 0.12 * k, y - 0.95 * k], [x + 0.06 * k, y - 0.62 * k], [x + 0.02 * k, y - 0.36 * k]], () => 0.13 * k, { bones: 4, boneSide: -1, tendons: 5 });
  logH([x, y], k, 0, e.crown, [x + 0.1 * k, y - 0.9 * k]);
  return { back: neck.svg, front: g.under + e.svg + g.over, hand: "", at: { head: [x, y], crown: e.crown, chin: e.chin, mouth: e.m(0.01, 0.2) } };
}

// u -> four moves: s1 over the counter, s2 crown against the roof (the hands let go of the wood), s3 its BACK breaks through the roof while the head still hangs below, s4 the neck unfolds last, up into the sky, and bends the face down again
function rise(st) {
  const t = st.t ?? 0, v = { ...hv("RISE", "ghost"), ...pick(st) }, u = clamp(st.u ?? 1), s1 = st.s1 ?? seg(u, 0, 0.22), s2 = st.s2 ?? seg(u, 0.34, 0.5), s3 = st.s3 ?? seg(u, 0.62, 0.72), s4 = st.s4 ?? clamp((u - 0.72) / 0.26), x = v.x + 30 + (st.dx ?? 0), dy = st.dy ?? 0, ct = NP.VIEWS.RISE.counter;
  const upN = ss(s4 / 0.62), dn = ss((s4 - 0.5) / 0.5), k = v.k * (1 + 0.14 * dn), z = 0.86 + 0.12 * s3, sway = 5 * Math.sin(t * 1.1), pop = Math.sin(Math.PI * clamp(s3 * 1.0)) * 16;
  const ry = lerp(lerp(lerp(1560, 1335, s1), 1085, s2), 770, s3) - pop + 3 * Math.sin(t * 1.6) + dy;
  // where the head is after every move: [x, y, roll]
  const K = [[20, 1130, 2], [-20, 965, -5], [-6, 832, 13], [-44, 905, -9], [30, 470, 3], [-64, 588, -15]], W = [s1, s2, s3, upN, dn].map((q) => q); let hd0 = K[0]; W.forEach((q, i) => { hd0 = hd0.map((a, j) => lerp(a, K[i + 1][j], q)); });
  const hx = x + hd0[0] + sway - 90 * Math.sin(Math.PI * upN), hy = hd0[1] + dy + 4 * Math.sin(t * 1.3), roll = hd0[2] + sway * 0.4;
  const R = viewR(x, ry, z, 350, 160), root = R(404, 250), rel = (a) => a.map(([p, q]) => [x + p, q + dy]);
  // the neck between collar and head, typed per state
  const N = [rel([[150, 1500], [210, 1400], [150, 1270]]), rel([[170, 1270], [190, 1160], [100, 1075]]), rel([[215, 1060], [220, 960], [90, 905]]), rel([[205, 742], [150, 640], [10, 690]]), rel([[120, 760], [104, 660], [54, 560]]), rel([[190, 610], [150, 380], [16, 378]])];
  let nb3 = N[0]; W.forEach((q, i) => { nb3 = nb3.map((p, j) => mid(p, N[i + 1][j], q)); });
  const low = 1 - s3 + s3 * upN * (1 - dn), nb = [hx + 0.05 * k * low, hy + lerp(-0.3, 0.3, low) * k], pts = [root, ...nb3, nb], neck = tube(pts, (q) => (44 - 5 * Math.sin(q * 3.1)) * z, { bones: 11, boneSide: 1, tendons: 5, N: 34, seed: 5, night: 0.35 }), b = bodyFront({ R, z, t, chest: true, bottom: 1000, under: 0.25 });
  const pa = st.press ?? seg(u, 0.7, 0.95), h = egg({ x: hx, y: hy, k, t, under: 0.35, run: 1, roll, yaw: -6 - 12 * dn, press: [pf(-0.14, -0.2, { s: 0.42, side: -1, mouth: 0.75 * pa, depth: pa, seed: 4, t }), pr(0.03, 0.24, { rx: 0.115, ry: 0.15, open: 0.3 + 0.7 * pa, seed: 3, t, under: 0.4, folds: 14 }), pr(0.16, -0.16, { rx: 0.06, ry: 0.07, open: 0.8 * pa, depth: pa, seed: 9, t, folds: 9 }), ph(0.18, 0.05, { s: 0.2, ang: 38, depth: pa, seed: 5, t }), wd(t, 7, [-0.2, 0.02, 0.0, 0.14])] });
  // the white hands: over the edge of the counter; on the way to the roof they drag back over the wood, let go, and hang down as far as its knees
  const drag = ss(s2 / 0.45), hang = ss((s2 - 0.35) / 0.65); let hands = "", arms = "";
  for (const sd of [-1, 1]) {
    const sw = 7 * Math.sin(t * 1.5 + sd) * hang, a0 = [x + sd * 250, ct + 8], a1 = [x + sd * 214, ct - 70], a2 = [x + sd * 300 + sw, ct - 118 - 14 * s3], p = mid(mid(a0, a1, drag), a2, hang), on = hang < 0.12, hd = whiteHand({ x: p[0], y: p[1] + dy, size: 200, ang: 180 - sd * lerp(8, 3, hang) + sw * 0.6, side: sd, pose: on ? "shoulder" : "lap", under: 0.3 });
    const a = armTo(sd < 0 ? b.inL : b.inR, hd.wrist, z, (sd < 0 ? 60 : -46) * z * (1 - 0.55 * hang), { owner: sd < 0 ? "ghost.L" : "ghost.R", headH: k, w1: hd.w * 0.42, seed: 8 + sd }); arms += a.svg; hands += hd.svg; logHand({ owner: sd < 0 ? "ghost.L" : "ghost.R", wrist: hd.wrist, tip: hd.tip, grip: hd.grip, pose: "palm", headH: k, big: true });
  }
  logH([hx, hy], k, roll, nb, root);
  const top = s3 > 0.6;   // once the back is through, neck and head are in front of the broken roof
  return { back: b.svg + arms + b.cuffL() + b.slL() + b.cuffR() + b.slR() + (top ? "" : neck.svg + h.svg), front: top ? neck.svg + h.svg : "", hand: hands, at: { head: [hx, hy], crown: h.crown, chin: h.chin, mouth: h.m(0.03, 0.24), shoulders: ry, roof: s2 > 0.9, through: s4 } };
}

function legs(st) {
  const t = st.t ?? 0, V = NP.VIEWS.LEGS, hem = V.hem + (st.dy ?? 0), G = V.ground + (st.dy ?? 0); let s = "";
  for (const [i, x0] of [V.legs.L, V.legs.R].entries()) {
    const sd = i ? 1 : -1, x = x0 + (st.dx ?? 0) + (i ? 1 : 0) * (st.step ?? 0), w = V.legs.w / 2, sh = 3 * Math.sin(t * 1.2 + i * 2);
    const W = (u) => w * (0.94 + 0.56 * Math.exp(-(((u - 0.3) / 0.075) ** 2)) - 0.2 * Math.exp(-(((u - 0.44) / 0.1) ** 2)) + 0.16 * Math.exp(-(((u - 0.62) / 0.13) ** 2)) - 0.26 * Math.exp(-(((u - 0.9) / 0.1) ** 2)));
    const knee = (at) => { const q = (a, b) => at(0.3 + a, b); return P(smoothPath([q(-0.07, -0.3), q(-0.05, 0.2), q(-0.055, 0.5), q(0.0, 0.56), q(0.036, 0.34), q(0.062, -0.1), q(0.03, -0.52), q(-0.03, -0.56)]), mix(M.wax, M.waxL, 0.6), 0.85) + P(leaf(q(0.02, -0.75), q(0.085, 0.0), q(0.02, 0.8), 15) + leaf(q(-0.03, 0.7), q(0.03, 0.92), q(0.09, 0.62), 12) + leaf(q(-0.075, -0.6), q(-0.1, 0.0), q(-0.075, 0.6), 9), M.waxDD, 0.8) + P(leaf(q(-0.045, -0.3), q(-0.055, 0.0), q(-0.04, 0.2), 6), "#ffffff", 0.8) + P(leaf(at(0.42, -0.12), at(0.62, -0.02), at(0.86, -0.1), 16), M.waxLL, 0.85) + P(leaf(at(0.42, 0.1), at(0.62, 0.22), at(0.86, 0.08), 12), M.waxDD, 0.75); };
    // foot: long, flat, bony, one shape
    const fx = x + sd * 8, foot = smoothPath([[fx - 42, G - 120], [fx - 58, G - 50], [fx - 80, G + 14], [fx - 78, G + 46], [fx - 30, G + 58], [fx + 30, G + 60], [fx + 80, G + 44], [fx + 82, G + 12], [fx + 58, G - 52], [fx + 40, G - 120]]);
    s += `<g transform="translate(-2 -2.5)">${S(foot, E.rim, 20)}</g>` + S(foot, M.ink, 14) + P(foot, M.wax) + SK.inside(foot, P(smoothPath([[fx + 10, G - 130], [fx + 24, G - 30], [fx + 34, G + 30], [fx + 26, G + 70], [fx + 100, G + 60], [fx + 90, G - 120]]), M.waxD, 0.75) + P([-46, -14, 16, 45].map((d) => leaf([fx + d, G + 22], [fx + d * 1.05, G + 42], [fx + d * 1.06, G + 62], 6)).join(""), M.waxDD, 0.9) + P(leaf([fx - 30, G - 60], [fx - 44, G - 10], [fx - 56, G + 24], 13), M.waxLL, 0.95));
    const lg = tube([[x + sd * 26, hem - 60], [x + sd * 20 + sh, hem + 300], [x - sd * 6, hem + 640], [x + sd * 6, G - 64]], W, { tendons: 3, N: 40, seed: 3 + i * 5, extra: knee, wet: 1, warmAt: [[0.95, 0.35]] }); s += lg.svg;
    logLeg({ owner: `ghost.${i ? "R" : "L"}`, fig: "ghost", hip: [x + sd * 26, hem - 300], knee: lg.at(0.3, 0), ankle: [x, G - 64], heel: [fx, G - 10], toe: [fx, G + 50], headH: 520, fwd: [0, 0], fore: 0.7, planted: true, pelvis: [540, hem - 300], creature: true, edge: true });
  }
  const z = 2.35, R = viewR(540 + (st.dx ?? 0), hem, z, 350, 700), hh = ragged(R(585, 706), R(118, 700), 24, 34, 5), sw = 5 * Math.sin(t * 1.3);
  s += fur([R(120, 698), R(350, 706), R(584, 700)], 58, { n: 40, out: 1, seed: 4, sway: sw * 0.01 }) + cloth([[-140, hem + 10], [-140, hem - 700], [1220, hem - 700], [1220, hem + 10], ...[]], hh.map((p) => [p[0] + sw, p[1]]), { k: 720, lw: 8, seed: 4, stripes: 21, gL: [[-80, -200], [-60, 200], [-20, hem + 40]], gR: [[1160, -200], [1150, 200], [1100, hem + 40]], folds: [[[300, -20], [330, 260], [280, hem], 26], [[620, -20], [590, 260], [640, hem - 10], 30], [[900, 0], [880, 250], [930, hem], 24], [[80, 0], [110, 240], [60, hem - 20], 20]], hatch: [[[330, 120], [320, 440], 12, 46], [[660, 140], [660, 460], 12, 46]], holes: [[210, 330, 44, M.coatGL], [820, 400, 38], [470, 430, 26, M.waxD]], shade: [[[[-200, hem - 130], [540, hem - 60], [1280, hem - 130], [1280, hem + 100], [-200, hem + 100]], 0.45]] });
  const hd = whiteHand({ x: V.hand.x + (st.dx ?? 0), y: V.hand.y + (st.dy ?? 0) + 60 + 4 * Math.sin(t * 2), size: V.hand.w * 1.18, ang: 184, side: -1, pose: "open", open: 1 - ss(st.shut ?? 0), ink: 1 }), arm = boneArm([[930, -60], [900, 190], [780, 380], hd.wrist], 62, hd.w * 0.46, { owner: "ghost.R", headH: 520, tendons: 5, elbow: 0.45 }); logHand({ owner: "ghost.R", wrist: hd.wrist, tip: hd.tip, grip: hd.grip, pose: "open", headH: 520, big: true });
  return { back: s, front: "", hand: arm.svg + hd.svg, at: { palm: hd.grip, wrist: hd.wrist, hem, ground: G } };
}

function chime(st) {
  const t = st.t ?? 0, u = clamp(st.u ?? 0), V = NP.VIEWS.CHIME, v = { ...hv("CHIME", "ghost"), ...pick(st) }, z = v.k / 460, turn = seg(u, 0.55, 0.78), yaw = st.yaw ?? lerp(v.yaw, v.toYaw, turn), sm = st.smile ?? seg(u, 0.78, 0.96), hx = v.x + (st.dx ?? 0) + 4 * Math.sin(t * 0.9), hy = v.y + (st.dy ?? 0) + 5 * Math.sin(t * 0.7);
  const R = viewR(hx + 29 * z, hy - 400 * z, z), pts = [[404, 235], [418, 150], [398, 92], [335, 72], [268, 104], [254, 176], [292, 250], [328, 318], [334, 410]].map((p) => R(...p)), neck = tube(pts, (q) => (45 + 14 * q ** 5) * z, { bones: 13, boneSide: 1, tendons: 3, N: 34, seed: 5, night: 0.5 }), [neckIn, neckOver] = collared(neck, R), b = bodyFront({ R, z, t, dark: 0.25, under: 0.35, neck: neckIn, bottom: st.bottom ?? 720 });
  // the smile lies where the face will look: it turns with the head, so it is typed at the far left of the skin
  const h = egg({ x: hx, y: hy, k: v.k, yaw, t, under: 0.5, roll: -3 * turn, press: [wd(t, 5, [-0.16, -0.24, 0.12, -0.02], { depth: 1 }), pf(0.16, -0.18, { s: 0.36, side: 1, depth: 0.8 * (1 - turn), seed: 4, t }), pr(0.03, 0.18, { rx: 0.09, ry: 0.1, open: 0.5 * (1 - turn), depth: 1 - turn * 0.999, seed: 8, t, folds: 10 }), pr(0.13 * turn, 0.2, { rx: 0.18, ry: 0.055, open: 0.07, smile: 1 * sm, depth: Math.max(0.06, sm), seed: 3, t, folds: 13, under: 0.4 })] });
  const up = seg(u, 0.04, 0.32), go = seg(u, 0.42, 0.62), hook = st.grip ?? [V.chime.x, V.chime.y - 205], grip = [hook[0] - 26 * (1 - up) + 150 * go, hook[1] + 120 * (1 - up) - 90 * go], hd = whiteHand({ x: grip[0], y: grip[1], size: V.hand.w * 1.08, ang: 222 - 10 * up, side: -1, pose: go > 0.12 ? "open" : "hold", open: 0.3 + 0.6 * go, ink: go > 0.12 ? 1 : 0 });
  const arm = boneArm([[1170, 150], [1120, 330], mid([1120, 330], hd.wrist, 0.5), hd.wrist], 58, hd.w * 0.44, { owner: "ghost.R", headH: v.k, tendons: 5, elbow: 0.4 }); logHand({ owner: "ghost.R", wrist: hd.wrist, tip: hd.tip, grip: hd.grip, pose: "pinch", headH: v.k, big: true }); logH([hx, hy], v.k, -3 * turn, h.crown, pts[0]);
  const T0 = R(592, 465);
  return { back: b.svg + b.cuffL() + b.slL() + b.slR() + neckOver + h.svg, front: "", hand: arm.svg + hd.svg, at: { head: [hx, hy], crown: h.crown, chin: h.chin, grip, holds: go < 0.02, hook, wrist: hd.wrist, sleeve: T0 } };
}

// typed off key-i4-v2 (painting px, 667 wide): the tall back from behind, bent neck, egg in profile; everything nearly black, ice-blue on the night side, a warm edge from the paper
function back(st) {
  const t = st.t ?? 0, V = NP.VIEWS.SHADOWS, v = { ...hv("SHADOWS", "ghost"), ...pick(st) }, z = 1.619 * v.k / 340, u = st.u ?? 1, e = u >= 1 ? 1 : 1 - (1 - clamp(u)) ** 2.2, step = Math.sin(clamp(u) * Math.PI * 3) * (1 - clamp(u)), ox = v.x - 313 * z + (st.dx ?? 0) + lerp(-760, 0, e), oy = v.y - 388 * z + (st.dy ?? 0) + 7 * step + 2 * Math.sin(t * 1.3), R = (x, y) => [ox + x * z, oy + y * z], q = (a) => a.map(([x, y]) => R(x, y)), dk = 0.62, base = { k: 460 * z * 0.75, lw: 7, dark: dk }, bob = 3 * Math.sin(t * 1.1);
  const warm = (d, w = 4, a = 0.85) => `<g transform="translate(2.5 1)">${S(d, M.lit, w * 2, a)}</g>`;
  // the arm that holds the chime
  const lf = ss(st.lift ?? 1), gp = st.grip ?? [V.chime.x + (ox - (v.x - 313 * z)), lerp(1800, V.chime.y - 62, lf)], hd = whiteHand({ x: gp[0], y: gp[1], size: 215, ang: 196, side: -1, pose: "hold", rim: true });
  const arm = boneArm([R(172, 842), R(236, 868), mid(R(236, 868), hd.wrist, 0.6), hd.wrist], 21 * z, hd.w * 0.4, { owner: "ghost.R", headH: v.k, tendons: 4, elbow: 0.42, dark: 0.35 }), armL = boneArm([R(120, 880), R(150, 1010), R(212, 1250)], 26 * z, 18 * z, { tendons: 4, dark: 0.55 });
  // legs under the hem
  const lg = [[60, 1040, 48, 1300], [146, 1040, 158, 1300]].map(([a, b, c, d], i) => tube([R(a, b), R((a + c) / 2 + 5, (b + d) / 2), R(c, d)], () => 24 * z, { dark: 0.6, tendons: 2, seed: i + 3 }).svg).join("");
  const right = q([[108, 506], [158, 540], [190, 590], [206, 660], [204, 740], [212, 800], [206, 860], [196, 940], [206, 1040], [214, 1096]]), coat = cloth([...q([[-40, 1100], [-40, 800], [-40, 600], [10, 540], [58, 512]]), ...right], ragged(R(214, 1096), R(-40, 1100), 15, 17 * z, 7), { ...base, seed: 4, stripes: 13, gL: q([[-10, 540], [-34, 800], [-30, 1100]]), gR: q([[120, 520], [214, 760], [212, 1100]]), folds: [[...q([[90, 560], [110, 760], [84, 900]]), 11 * z], [...q([[160, 620], [150, 760], [176, 920]]), 9 * z], [...q([[30, 860], [60, 960], [40, 1090]]), 8 * z]], hatch: [[R(60, 600), R(40, 860), 12, 24 * z], [R(150, 640), R(150, 840), 10, 20 * z]], holes: [[...R(44, 640), 20 * z, mix(M.coatGL, M.coatGD, 0.4)], [...R(166, 762), 17 * z, mix(M.waxD, M.coatGD, 0.35)], [...R(92, 980), 13 * z]] });
  const belt = cloth(q([[-40, 900], [60, 916], [150, 908], [202, 890], [200, 918], [150, 936], [60, 946], [-40, 930]]), [R(-40, 910)], { ...base, rim: 0 });
  const slv = cloth(q([[150, 590], [190, 610], [208, 680], [214, 760], [212, 830], [216, 880]]), [...ragged(R(216, 884), R(118, 906), 9, 14 * z, 5), ...q([[118, 800], [124, 680]])], { ...base, seed: 9, stripes: 5, gL: q([[150, 600], [124, 740], [124, 900]]), gR: q([[194, 620], [216, 740], [214, 880]]), folds: [[...q([[150, 640], [160, 760], [146, 890]]), 9 * z]], holes: [[...R(186, 752), 15 * z, mix(M.waxD, M.coatGD, 0.35)]] });
  const sp = [R(74, 556), R(116, 498), R(176, 464), R(238, 446), add(R(290, 420), [bob, 0])], neck = tube(sp, (w) => lerp(44, 27, w) * z, { bones: 7, boneSide: -1, tendons: 4, dark: 0.5, N: 30, rim: 1, seed: 5, lit: -1 });
  const E0 = [[250, 352], [262, 312], [298, 289], [342, 291], [371, 322], [379, 372], [370, 424], [350, 466], [326, 488], [304, 472], [282, 444], [261, 416], [250, 385]].map((p) => add(R(...p), [bob, 0])), d = smoothPath(E0, true, 0.5), T = SK.toneOf("wax"), Dk = (c, a = 0.55) => mix(c, M.coatGD, a), f0 = (x, y) => add(R(x, y), [bob, 0]), lk = (a, b, c, w) => leaf(f0(...a), f0(...b), f0(...c), w * z), w1 = wander(t, 6, [300, 330, 352, 420]), wp = f0(w1.x, w1.y);
  const skin = P(d, Dk(T.D, 0.72)) + SK.inside(d, softly({ k: z }, f0, 288, 340, 60, 70, Dk(T.D, 0.2), 0.9) + P(smoothPath([[352, 280], [350, 330], [356, 390], [338, 440], [310, 470], [330, 510], [400, 440], [400, 300]].map((p) => f0(...p))), M.ink, 0.55) + `<g opacity="0.55">${press({ x: wp[0], y: wp[1], k: v.k, rx: 0.06, ry: 0.07, ...{ depth: w1.depth, open: w1.open, ang: w1.ang }, folds: 9, seed: 3, t })}</g>` + P(lk([262, 372], [262, 320], [302, 299], 6) + lk([318, 297], [334, 297], [346, 304], 4), "#ffffff", 0.85) + P(lk([366, 330], [374, 380], [360, 428], 5) + lk([352, 446], [340, 470], [328, 480], 4), M.lit, 0.9) + SK.inkRun(f0(300, 296), 0.3 * v.k, 5, { seed: 4 }));
  const hood = `<g transform="translate(-2.5 -2.5)">${S(d, E.rim, 21)}</g>` + warm(d, 9) + S(d, M.ink, 13) + skin;
  logH(add(R(313, 388), [bob, 0]), v.k, 18, f0(290, 425), sp[0], "ghost"); logHand({ owner: "ghost.R", wrist: hd.wrist, tip: hd.tip, grip: hd.grip, pose: "pinch", headH: v.k, big: true });
  const s = armL.svg + lg + warm(line(right), 7) + coat + belt + arm.svg + slv + fur(q([[-30, 560], [30, 532], [70, 552], [110, 540], [164, 566], [196, 612]]), 26 * z, { n: 24, out: -1, dark: 0.45, seed: 6 }) + neck.svg + cloth(q([[34, 520], [70, 508], [110, 512], [150, 538], [178, 578], [160, 584], [128, 552], [84, 536], [40, 542]]), [R(34, 530)], { ...base, rim: 0.8 }) + hood;
  return { back: "", front: s, hand: hd.svg, at: { head: R(313, 388), crown: f0(320, 289), chin: f0(326, 488), grip: gp, wrist: hd.wrist } };
}

// ---------------------------------------------------------------- with Shiro's face
export const smileLate = (t, t0, late = 0.5) => { const u = clamp((t - t0 - late) / 0.5); return u <= 0 ? 0 : clamp(ss(u) + 0.08 * Math.sin(u * Math.PI)); };
export function borrowed(h, o = {}) {
  const at = h.at, k = o.k, X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1], c = clamp(o.crooked ?? 0), ex = (X(at.eyeL) + X(at.eyeR)) / 2, ey = (Y(at.eyeL) + Y(at.eyeR)) / 2, mx = X(at.mouth), my = Y(at.mouth), id = NB.uid("b"), a = [lerp(ex, mx, 0.22), lerp(ey, my, 0.22)], b = [lerp(ex, mx, 0.74), lerp(ey, my, 0.74)], w = 0.082 * k, hole = smoothPath([[a[0] - w * 0.45, a[1]], [a[0] + w * 0.45, a[1]], [b[0] + w, b[1] - 0.05 * k], [b[0] + w * 0.9, b[1] + 0.012 * k], [b[0], b[1] + 0.025 * k], [b[0] - w * 0.9, b[1] + 0.012 * k], [b[0] - w, b[1] - 0.05 * k]]);
  // no nose: two faint ink ticks where it was painted on. The whole face has slipped a little
  const tick = P(leaf([b[0] - 0.026 * k, b[1] - 0.012 * k], [b[0] - 0.018 * k, b[1]], [b[0] - 0.004 * k, b[1] - 0.006 * k], 0.007 * k) + leaf([b[0] + 0.012 * k, b[1] - 0.006 * k], [b[0] + 0.022 * k, b[1]], [b[0] + 0.03 * k, b[1] - 0.012 * k], 0.006 * k), M.ink, 0.5), wet = P(leaf([X(at.browL) - 0.03 * k, Y(at.browL) - 0.09 * k], [ex, Y(at.browL) - 0.14 * k], [X(at.browR) + 0.02 * k, Y(at.browR) - 0.095 * k], 0.011 * k), "#ffffff", 0.35);
  return `${h.front}<clipPath id="${id}"><path clip-rule="evenodd" d="M-600,-600H1700V2600H-600Z ${hole}"/></clipPath><g transform="translate(${GB.r1(ex + 0.02 * k * c)} ${GB.r1(ey + 0.012 * k * c)}) rotate(${GB.r1(4.5 * c)}) skewX(${GB.r1(-5 * c)}) translate(${GB.r1(-ex)} ${GB.r1(-ey)})"><g clip-path="url(#${id})">${h.feat}</g>${tick}</g>${wet}`;
}
function husband(st) {
  const t = st.t ?? 0, h = st.head, at = h.at, k = st.k ?? hv(st.view ?? "LAST", "husband").k, X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1], cr = [X(at.crown), Y(at.crown)], ch = [X(at.chin), Y(at.chin)], hx = (cr[0] + ch[0]) / 2, hy = (cr[1] + ch[1]) / 2, z = (st.size ?? 1) * k * 2.05 / 460;
  const R = viewR(hx + 0.06 * k + (st.dx ?? 0), hy - 0.02 * k + (st.dy ?? 0), z, 350, 196), b = bodyFront({ R, z, t, under: st.under ?? 0, bottom: 900, chest: st.neck !== "man" });
  const nt = at.neckTop ? [X(at.neckTop), Y(at.neckTop)] : ch, root = R(404, 262), skT = SK.toneOf("skin"), wxT = SK.toneOf("wax"), tone = Object.fromEntries(Object.keys(wxT).map((q) => [q, mix(wxT[q], skT[q], 0.3)]));
  // out of the collar, up over the head and down behind it: the head hangs on it like a lamp
  const neck = tube([root, R(436, 205), R(446, 140), [lerp(R(420, 80)[0], hx, 0.3), Math.min(R(420, 88)[1], cr[1] - 0.36 * k)], [hx + 0.06 * k, cr[1] - 0.2 * k], [hx, hy - 0.12 * k]], () => 0.135 * k * (st.size ?? 1), { bones: 9, boneSide: 1, tendons: 5, tone, N: 32, seed: 5 });
  // neck: "man" (COUPLE, LAST) = no loop: only a man who is too tall and bent. His back rises behind the head, the neck is hidden by the face
  const man = st.neck === "man", qb = (a) => a.map(([x, y]) => R(x, y)), bs = { k: z * 460, lw: clamp(z * 4.6, 3.4, 9), rim: 1 };
  const hump = man ? cloth(qb([[170, 230], [172, 120], [206, 40], [272, -18], [356, -36], [440, -14], [502, 48], [532, 130], [530, 240]]), qb([[430, 300], [260, 300]]), { ...bs, seed: 12, stripes: 9, gL: qb([[250, -20], [190, 100], [180, 240]]), gR: qb([[450, -10], [520, 100], [530, 240]]), folds: [[...qb([[300, -20], [262, 40], [240, 110]]), 8 * z], [...qb([[430, -8], [462, 50], [470, 120]]), 8 * z]] }) + fur(qb([[196, 60], [262, -10], [356, -34], [446, -10], [510, 60]]), 24 * z, { n: 30, out: -1, seed: 14, sway: 0.03 * Math.sin(t * 1.3) }) : "";
  const nkD = man ? smoothPath(qb([[306, 262], [312, 318], [304, 352], [326, 392], [352, 416], [380, 388], [398, 350], [392, 316], [396, 262]])) : "", stub = man ? P(nkD, tone.B) + SK.inside(nkD, P(smoothPath(qb([[290, 250], [306, 336], [350, 362], [396, 334], [410, 250]])), tone.DD, 0.75) + P(leaf(R(322, 340), R(332, 372), R(350, 408), 5 * z) + leaf(R(384, 336), R(376, 370), R(356, 408), 5 * z), tone.D, 0.9)) + S(nkD, M.ink, 2.2 * z) : "";
  let hands = ""; const atH = [];
  for (const [i, q] of (st.hands ?? []).entries()) { const right = (q.arm ?? "R") === "R", hd = whiteHand({ x: q.to[0], y: q.to[1], size: q.size ?? k * 0.98, ang: q.ang ?? 0, side: q.side ?? (right ? -1 : 1), pose: q.pose ?? "wipe", open: q.open, ink: q.ink ?? 0 }), a = armTo(right ? b.inR : b.inL, hd.wrist, z, (q.bend ?? (right ? -1 : 1)) * 48 * z, { owner: right ? "husband.R" : "husband.L", headH: k, w1: hd.w * 0.44, w0: 25 }); hands += a.svg + (right ? b.cuffR() + b.slR() : b.cuffL() + b.slL()) + hd.svg; atH.push(hd); logHand({ owner: right ? "husband.R" : "husband.L", wrist: hd.wrist, tip: hd.tip, grip: hd.grip, pose: "open", headH: k, big: true, ...(q.touch ? { touch: q.touch } : {}) }); }
  const used = new Set((st.hands ?? []).map((q) => q.arm ?? "R")); let rest = ""; for (const sd of ["L", "R"]) if (!used.has(sd)) { const a = sd === "L" ? b.inL : b.inR, g = sd === "L" ? -1 : 1, w = add(a, [g * 26 * z, 330 * z]); rest += boneArm([a, add(a, [g * 34 * z, 130 * z]), add(a, [g * 34 * z, 210 * z]), w], 25 * z, 18 * z, { tendons: 3, pale: 1 }).svg + whiteHand({ x: w[0] - g * 4 * z, y: w[1] + 62 * z, size: k * 0.98, ang: 180 + g * 4, side: g, pose: "lap" }).svg + (sd === "L" ? b.cuffL() + b.slL() : b.cuffR() + b.slR()); }
  logH([hx, hy], k, 0, nt, [hx, hy + 0.7 * k], "husband", true);
  return { back: hump + b.svg + rest + (man ? stub : neck.svg), front: (h.back ?? "") + (st.noFace ? h.front : borrowed(h, { k, crooked: st.crooked ?? 0.4, t })), hand: hands, at: { head: [hx, hy], grip: atH[0]?.grip, grips: atH.map((q) => q.grip) } };
}

// ---------------------------------------------------------------- shot 7: the old man's neck grows
export function neckGrow(o = {}) {
  const V = NP.VIEWS.NECK, k = o.k ?? 300, t = o.t ?? 0, u = clamp(o.u ?? 1), from = o.from ?? [V.oldFrom.x, V.oldFrom.y], to = o.to ?? [V.oldTo.x, V.oldTo.y], root = o.root ?? [V.oldFrom.x - 0.066 * k, V.oldFrom.y + 0.84 * k], cl = (o.collar ?? [[-0.25, 0.55], [-0.066, 0.86], [0.145, 0.52]]).map(([a, b]) => `${Math.round(V.oldFrom.x + a * k)},${Math.round(V.oldFrom.y + b * k)}`), cid = NB.uid("c"),   // it stands IN his collar: cut along the V of his coat
    top = o.top ?? V.arch.top;
  // the way of the head: up out of the collar, under the roof, over, down beside his ear
  const way = [from, [lerp(from[0], top[0], 0.3), lerp(from[1], top[1], 0.45)], [top[0] - 0.12 * k, top[1] + 0.02 * k], [lerp(top[0], to[0], 0.92), lerp(top[1], to[1], 0.24)], [to[0] - 0.03 * k, lerp(top[1], to[1], 0.62)], to], sp = GB.spine(way, 60), e = u * 60, i = Math.min(59, Math.floor(e)), head = u >= 1 ? to : u <= 0 ? from : mid(sp[i], sp[i + 1], e - i);
  const ov = seg(u, 0.3, 0.8), back_ = [head[0] + 0.02 * k, head[1] + 0.18 * k * (1 - ov) - 0.1 * k * ov], ax = lerp(back_[0], top[0], ov), ay = lerp(back_[1], top[1] - 0.12 * k, ov), sw = 3 * Math.sin(t * 1.6);
  const straight = [root, mid(root, back_, 0.25), mid(root, back_, 0.5), mid(root, back_, 0.75), mid(root, back_, 0.9), back_], arch = [root, [root[0] + 0.08 * k, root[1] - 0.44 * k], [root[0] + 0.5 * k + sw, lerp(root[1], ay, 0.62)], [ax, ay], [lerp(ax, back_[0], 0.8), lerp(ay, back_[1], 0.32)], back_], pts = straight.map((p, j) => add(mid(p, arch[j], ov), [Math.sin(j * 1.25) * 0.05 * k * seg(u, 0.05, 0.3) * (1 - ov), 0]));
  const st = seg(u, 0.1, 0.9), a = SK.toneOf("oskin"), b = SK.toneOf("wax"), tone = Object.fromEntries(Object.keys(a).map((q) => [q, mix(a[q], b[q], 0.55 * st)])), nk = tube(pts, (q) => k * lerp(0.185, 0.125 + 0.03 * Math.abs(q - 0.5) * 2, st), { bones: Math.round(lerp(3, 11, st)), boneSide: 1, tendons: 4, wrinkle: 1 - 0.7 * st, tone, N: 34, seed: 7, rim: 0.25 + 0.75 * st, wet: 0.4 + 0.6 * st });
  logH(head, k, 0, back_, root, "old", true);
  return { svg: `<clipPath id="${cid}"><path d="M-600,-600H1700V${cl[2].split(",")[1]}L${cl[2]}L${cl[1]}L${cl[0]}L-600,${cl[0].split(",")[1]}Z"/></clipPath><g clip-path="url(#${cid})">${nk.svg}</g>`, head, roll: -3 * Math.sin(u * Math.PI), at: { top: [ax, ay], neck: nk.at } };
}

const POSES = { rise, reach, speak, legs, chime, back, husband };
// weight only, the picture stays the same: one decimal, and an outline that is used three times (rim, ink, fill, clip) is written once
function slim(s) {
  if (!s) return s; s = s.replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/-?\d*\.\d+/g, (v) => String(Math.round(+v * 10) / 10))}"`);
  const c = new Map(); for (const m of s.matchAll(/<path d="([^"]{160,})"/g)) c.set(m[1], (c.get(m[1]) ?? 0) + 1);
  let defs = ""; for (const [d, k] of c) if (k > 1) { const id = NB.uid("p"); defs += `<path id="${id}" d="${d}"/>`; c.set(d, id); } else c.delete(d);
  return (defs ? `<defs>${defs}</defs>` : "") + s.replace(/<path d="([^"]{160,})"/g, (m, d) => (c.has(d) ? `<use href="#${c.get(d)}"` : m));
}
export function ghost(pose, st = {}) { const f = POSES[pose]; if (!f) throw new Error(`nb-ghost: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`); const g = f(st); return { ...g, back: slim(g.back), front: slim(g.front), hand: slim(g.hand) }; }

// He is already home (vardøger): THE FILM, shots 19-34 (two Dads and one door, the hug, the three sounds again, the body). SB (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   stateOf(shot, t, x) -> the plain numbers of that frame, typed from SHOT-SPEC in seconds inside the shot (x.s) or the framing (x.f), or hung on a word / sound of the kit.
//   FRAME[name](state) -> svg: one function per framing, from CLIP/proof/frames.mjs.
//   lock34({ x, y, k, turn, bolt }) the lock of the last picture: iron plate, the big key of shot 26 in it, bolt into the post; at.toe(turn) = where the toe lies on the bow.
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as VD from "./legend-vd-look.mjs";
import * as VP from "./legend-vd-plan.mjs";
import * as VN from "./legend-vd-kitchen.mjs";
import * as VS from "./legend-vd-stairs.mjs";
import * as VR from "./legend-vd-props.mjs";
import * as PP from "./legend-vd-people.mjs";
import * as VT from "./folklore/cast/vd-thing.mjs";
import { gapArt, gapFrame } from "./legend-vd-scene-a.mjs";
import { camera, scene, solved } from "./folklore/base/figure.mjs";
import { standing, hang } from "./folklore/base/stand.mjs";
import { MAKE } from "./folklore/base/people/vardoger.mjs";
import { halo, pool, line, O, P as P0, grad, quad, oval, fill, contact } from "./legend-vd-kit.mjs";
const { M, E, INK, clamp, lerp, mix } = VD, V = VP.VIEWS, P = PP.person, D2R = Math.PI / 180, f1 = (v) => Math.round(v * 10) / 10;
// ---- time: seg = smooth 0..1 from a to b; tk = keys [[s, value | [values]], ...] smooth between them; ex = the same for faces; hit = a short pulse 1 -> 0
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (s, a, b) => sm((s - a) / (b - a));
const L_ = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return L_(K[i - 1][1], K[i][1], sm((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const lin = (s, K) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return lerp(K[i - 1][1], K[i][1], (s - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
const ex = (s, K, d = .16) => { let i = 0; while (i + 1 < K.length && s >= K[i + 1][0]) i++; if (i && s < K[i][0] + d) return { from: K[i - 1][1], to: K[i][1], u: sm((s - K[i][0]) / d) }; return K[i][1]; };
const hit = (s, a, d) => (s < a || s > a + d ? 0 : 1 - (s - a) / d), hz = (t, f, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
const pushed = (z, at, body, dx = 0, dy = 0) => (z === 1 && !dx && !dy ? body : `<g transform="${VP.push(z, at, dx, dy)}">${body}</g>`), al = (a, s) => (a >= .995 ? s : a <= .005 || !s ? "" : `<g opacity="${f1(a * 100) / 100}">${s}</g>`);
const at = (view, who) => { const [x, y, k] = V[view].people[who]; return { x, y, k }; }, stand = (who, x, y, floor) => ({ x, y, k: PP.fitK(who, y, floor) });
const warm = (view, a = .3) => ({ from: V[view].candle ?? [300, 1500], col: E.candlePool, a }), cold = (x, y, a = .3) => ({ from: [x, y], col: E.snowLight, a });
export const FRAME = {}, STATE = {};

// ================================================================ 34 REVEAL: the last picture
const CAM = { z: .92, dx: 22, dy: 130 }, room = (x, y) => [x * CAM.z + CAM.dx, y * CAM.z + CAM.dy];
export function lock34({ x, y, k = 180, turn = 0, bolt = turn }) {       // the bow stands up, the toe pushes it over to the left and down: a quarter turn
  const K = k * 1.5, pl = VR.lockPlate({ x, y, k, key: 0, bolt }), h = pl.at.hole, a = lerp(180, 84, sm(turn)) * D2R, T = ([u, v]) => [h[0] + (u * Math.cos(a) - v * Math.sin(a)) * K, h[1] + (u * Math.sin(a) + v * Math.cos(a)) * K];
  const c = mix(M.keyL, M.key, .3), d = mix(M.key, INK, .25), w = .024 * K, ring = (r, b) => P0(Array.from({ length: 30 }, (_, i) => { const q = i / 30 * 2 * Math.PI, rr = r * (1 + b * Math.cos(3 * q)); return T([Math.sin(q) * rr, .5 + Math.cos(q) * rr]); }));
  const parts = [[P0([[-.05, -.04], [.05, -.04], [.045, .34], [-.045, .34]].map(T)), d], [P0([[-.09, .19], [.09, .19], [.09, .245], [-.09, .245]].map(T)), c], [ring(.2, .1) + ring(.095, .06), c]];
  const ky = parts.map(([p, f]) => `<path fill-rule="evenodd" d="${p}" fill="${f}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`).join("") + line(O([[-.145, .42], [-.165, .52], [-.12, .62]].map(T)), M.keyL, w * .9) + line(O([[-.02, .0], [-.02, .16]].map(T)), M.keyL, w * .7);
  return { svg: pl.plate + `<g transform="translate(6 12)" opacity=".45">${parts.map(([p]) => fill(p, INK)).join("")}</g>` + ky, at: { hole: h, toe: T([-.19, .5]) } };
}
// the room sinks away from the candle and from the door: this shot's own light (R.light is centred on the candle alone)
function light34(c, l, a, t) {
  const sh = mix("#ffffff", mix(M.dark, M.sky, .5), .8), md = mix("#ffffff", sh, .42), [d, u] = grad("r", [lerp(c[0], l[0], .45), 1120, 900, 1230], [[0, "#ffffff"], [.42, "#ffffff"], [.72, md], [1, sh]]);
  const fk = 1 + .05 * hz(t, 1.7) + .03 * hz(t, 4.1, 1); return d + fill(quad(-160, -160, 1240, 2080), u, 1, "multiply") + halo(c[0], c[1], 330, .6 * a * fk) + halo(...room(318, 1012), 220, .5);
}
// whole px for every number over 99 (this frame carries five bodies: it has to stay under 700 KB)
const thin = (v) => v.replace(/([ "MLCQHV,-]\d{3,4})\.\d+(?=[ "a-zA-Z,-])/g, "$1");
FRAME.REVEAL = (s) => {
  const t = s.t, v = V.REVEAL, R = VN.kitchen("REVEAL", { t, cam: CAM, key: "gone", astridChair: false, herbs: false, nailLeft: s.nailIn, candle: s.candle }), LK = room(946, 872), nh = [331.2, 1291.7];
  const lk = lock34({ x: LK[0], y: LK[1], turn: s.turn, bolt: s.bolt }), T = VT.thing({ view: "REVEAL", u: s.u, t, x: 588, stand: [735, 560, 185], lock: lk.at.toe, keyBoot: [.82, -16, -44, 8], bootCold: .15, light: { from: R.at.flame } }), light = { from: R.at.flame, col: E.candlePool, a: .5 };
  const planks = pool(LK[0] - 60, LK[1] + 20, 330, .42) + halo(LK[0] - 40, LK[1] + 40, 420, .4, E.candlePool);
  const m = { x: 742, y: 1262, k: 136 }, a = { x: 850, y: 1330, k: 122 };
  const w = PP.group([{ who: "mother", lite: true, ...m, t, pose: "kneel", yaw: 24, light, ...s.mother, hands: { L: { at: [a.x - 26, a.y + 150], z: 1.3, pose: "chest", aim: [1, -.1, 0], pole: [-.6, 1, 0] } } }, { who: "astrid", z: .3, ...a, t, pose: "kneel", yaw: -20, light, ...s.astrid, hands: { R: { at: [a.x + 10, a.y + 116], z: .9, pose: "chest", aim: [-.6, -.7, 0], pole: [.8, 1, 0] } } }]);
  const h = [nh[0] + 6 + s.nail[0], nh[1] + 2 + s.nail[1]], n = P("nils", { lite: true, x: 372, y: 1128, k: 156, t, yaw: -14, table: 1262, light, ...s.nils, hands: { R: { at: h, z: .7, pose: "pointUp", aim: [-1, .12, .1], pole: [.8, 1, .1] }, L: { at: [262, 1300], z: .5, pose: "rest", aim: [.3, .3, .6], over: false } } });
  const nl = s.nailIn ? "" : VR.nail({ x: nh[0] + s.nail[0] - 21, y: nh[1] + s.nail[1] + 1, k: 138, ang: -4 }).svg;
  return pushed(s.push, [LK[0] - 60, LK[1]], thin(R.back) + planks + lk.svg + thin(T.back + T.mid + w.svg + n.front) + R.table + R.things + nl + n.hands + R.front + T.front + light34(R.at.flame, LK, 1, t));
};
STATE[34] = (s, t, x) => {
  const lk = x.EV.lockLast[0] - x.t0, ni = x.EV.nailIn[2] - x.t0, up = seg(s, .5, 2.7), tl = x.talk("L24", t);
  return { t, push: 1 + .04 * seg(s, x.d - 1.1, x.d - .1), u: lin(s, [[0, .36], [1.33, .52], [2.913, .77], [3.42, .89], [lk - .36, .954], [lk - .24, .957], [lk, 1]]), turn: sm((s - lk + .24) / .24) , bolt: seg(s, lk - .07, lk), nailIn: s >= ni, candle: 1,
    nail: [s < ni ? lerp(34, 0, sm(s / ni) ** 2) : tk(s, [[ni + .2, 0], [ni + .55, 62]]), s < ni ? 0 : tk(s, [[ni + .2, 0], [ni + .55, 44]])],
    nils: { headYaw: tk(s, [[.5, -18], [.9, -2], [2.2, 4], [3, -8]]), pitch: tk(s, [[.45, 8], [.85, 0]]) - 3 * tl, roll: 3 * hz(s, .7), look: tk(s, [[.5, [-.5, .6]], [.9, [0, .1]], [2.4, [.1, .1]], [2.9, [-.4, .6]]]), expr: "joy", talk: tl },
    mother: { headYaw: 14, pitch: -11 * up, look: [.1, lerp(-.3, -1, up)], expr: ex(s, [[0, "stare"], [.9, "afraid"]]) }, astrid: { headYaw: tk(s, [[0, -10], [3.3, -4], [3.7, 6]]), pitch: -11 * up, look: [tk(s, [[3.3, -.2], [3.6, .2]]), lerp(-.3, -1, up)], expr: ex(s, [[0, "afraid"], [1.4, "terror"]]) } };
};

// ================================================================ 33 LEGS: Nils beams at the candle, behind him Dad's legs lift off the floor and are arms
FRAME.LEGS = (s) => {
  const t = s.t, R = VN.kitchen("LEGS", { t, nailLeft: false }), T = VT.thing({ view: "LEGS", u: s.u, t, light: { from: V.LEGS.candle } }), run = s.run !== null;
  const h = s.hand, n = P("nils", { x: s.x, y: 930 + s.bob, k: 300, t, light: warm("LEGS", .45), ...s.nils, ...(run ? { pose: "run", step: s.run } : {}), hands: { R: { at: h, z: 1.0, pose: "pointUp", aim: [-1, .12, .1], pole: [.8, 1, .1] }, L: { at: s.left, z: .4, pose: "relax", aim: [.1, 1, .3], over: false } } });
  const nl = VR.nail({ x: h[0] - 64, y: h[1] + 2, k: 340, ang: -6 }).svg;
  return pushed(s.push, [540, 1100], R.back + pool(620, 1420, 520, .3) + T.svg + n.front + R.table + R.things + nl + n.hands + R.front + R.light);
};
STATE[33] = (s, t, x) => {
  const run = s < .7, v = clamp(s / .86), X = lerp(735, 252, v < .72 ? v / .86 : 1 - (1 - v) ** 2 / (.28 * 2 * .86));      // he is running at the cut: one speed, he brakes in the last quarter
  return { t, push: 1, u: VT.STAGE.swing[1] * s / x.d, x: X, bob: run ? -16 * Math.abs(Math.sin(s * Math.PI / .22)) : 10 * hit(s, .7, .25) - 5 * Math.abs(hz(s, .8)) * seg(s, 1, 1.3), run: run ? .2 + s * 1.7 : null, left: [X + lerp(60 + 30 * hz(s, 1.7), -132, seg(s, .55, .95)), 1410], hand: s < .85 ? [lerp(X - 90, 470, seg(s, .3, .85)), 1330 + 10 * hz(s, 3.4) * (1 - seg(s, .5, .85))] : tk(s, [[.85, [470, 1330]], [1.5, [450, 1330]], [2.7, [412, 1352]]]),
    nils: { ...(s < 1.3 ? { blink: 0 } : {}), yaw: tk(s, [[.5, -66], [.8, 6]]), headYaw: tk(s, [[.45, -58], [.8, -8], [1.6, -4], [2.4, -14]]), roll: 3 * hz(s, .6), expr: "joy", look: tk(s, [[.6, [-.8, .1]], [1, [-.1, .1]], [1.7, [0, 0]], [2.2, [.3, .7]]]) } };
};

// ================================================================ 28, 29 FROMDOOR: all four in one knot; the one boot has its heel to us
const arms = (q) => ({ R: { at: [q.x + 1.02 * q.k, q.y + .98 * q.k], z: 1.0, pose: "flat", palm: "away", aim: [.95, -.35, 0], pole: [.1, 1, .2] }, L: { at: [q.x + .55 * q.k, q.y + 1.25 * q.k], z: .1, pose: "flat", palm: "away", aim: [.9, -.3, 0], pole: [0, 1, 0] } });       // she stands at his side: the near arm lies across his coat
// 27B-29 (28 Dec 2026, no false ending): the shadow the candle throws behind him does not stay his. It climbs the wall to the ceiling, bends over them, and its arms come down on both sides. u 0 = a man's shadow, 1 = all of it
const wrongShadow = (u, t) => {
  if (u <= 0) return ""; const e = (a, b) => seg(u, a, b), q = (A, B, v) => A.map((p, i) => [lerp(p[0], B[i][0], v), lerp(p[1], B[i][1], v)]), w = (i) => 7 * Math.sin(t * 1.7 + i * 1.9) * u;
  const B = q([[700, 1250], [716, 1040], [722, 860], [716, 720], [700, 640], [690, 600]], [[690, 1250], [748, 940], [742, 560], [640, 300], [440, 262], [300, 470]], e(0, .8)), H = B[5];
  const L = q([[716, 720], [640, 800], [600, 920], [590, 1010]], [[690, 420], [430, 660], [120, 690], [196, 930]], e(.2, 1)), Rr = q([[716, 720], [800, 800], [836, 920], [846, 1010]], [[740, 420], [985, 330], [930, 640], [1010, 840]], e(.2, 1));
  const line = (P, W) => `<path d="${"M" + P.map((p, i) => `${f1(p[0] + (i > 1 ? w(i) : 0))} ${f1(p[1])}`).join("L")}" fill="none" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="round"/>`, smooth = (P, W) => `<path d="${O(P.map((p, i) => [p[0] + (i > 1 ? w(i) : 0), p[1]]))}" fill="none" stroke-width="${W}" stroke-linecap="round"/>`;
  const hx = H[0] + w(5), hy = H[1], tilt = lerp(0, -38, e(.2, .9)), boot = (p, i, f) => `<path transform="translate(${f1(p[0] + w(i))} ${f1(p[1])}) scale(${f} 1)" d="M-26 -34L26 -34L30 20Q70 26 74 52L-30 52Z" stroke="none"/>`;
  return `<g opacity="${(.62 * seg(u, 0, .12)).toFixed(3)}" fill="#1b0f1c" stroke="#1b0f1c">${smooth(B, lerp(150, 104, u))}<g transform="translate(${f1(hx)} ${f1(hy)}) rotate(${f1(tilt)})" stroke="none"><ellipse rx="66" ry="84"/><path d="M-58 20Q-46 128 0 136Q46 128 58 20Z"/></g>${line(L, 46)}${line(Rr, 46)}${boot(L[3], 3, -1)}${boot(Rr[3], 3, 1)}</g>`;
};
FRAME.HUG = (s) => {
  const t = s.t, R = VN.kitchen("FROMDOOR", { t, open: s.open, nailLeft: false, stove: .3 * (1 - s.cold) }), as = { x: 440 + s.sway, y: 962, k: 162 }, LT = { from: [330, 1100], col: E.candlePool, a: .4 };
  const g = PP.hugAll({ t, x: 610, light: LT, dad: { expr: "joy", stance: 1.15, backToe: null, ...s.dad }, astrid: { ...as, yaw: 78, hands: arms(as), ...s.astrid }, mother: { x: 790 + s.come + s.sway, ...s.mother }, nils: { x: 879, hands: { L: { at: [690, 1306], z: .95, pose: "flat", palm: "away", aim: [-1, .1, .2], pole: [0, 1, .3] }, R: { at: [700, 1352], z: 1.0, pose: "flat", palm: "away", aim: [-1, .1, .1], pole: [.4, 1, .3] } }, ...s.nils } });
  const cl = VD.uid("wf"), feet = [[566, 0, "L", 206], [684, 1, "R", 226]].map(([x, u, side, k]) => VT.wrongFoot({ x, y: 1576, k, up: 1.05, u, side, t, look: 30, light: { from: [330, 1100], a: 1 } }).svg).join("");
  // the backward boot: its knot is on the far side, two loose ends come round the ankle from there
  const LC = [[[646, 1482], [626, 1486], [614, 1506], [617, 1534], [606 + 2 * hz(t, .4), 1562]], [[698, 1480], [722, 1484], [738, 1506], [735, 1538], [750 + 2 * hz(t, .4, 1), 1566]]].map((L) => { const e = L[4], q = L[3], v = Math.hypot(e[0] - q[0], e[1] - q[1]), n = [e[0] + (e[0] - q[0]) / v * 9, e[1] + (e[1] - q[1]) / v * 9]; return line(O(L), INK, 14) + line(O([e, n]), INK, 11) + line(O(L), M.lace, 7) + line(O(L.map(([x, y]) => [x - 1.5, y - 1])), M.laceL, 2.6); }), id = VD.uid("lc"), lace = LC.join(""), over = `<clipPath id="${id}"><rect x="713" y="1440" width="80" height="150"/></clipPath><g clip-path="url(#${id})">${LC[1]}</g>`;
  const patch = pool(676, 1580, 300, .5 * (1 - .6 * s.cold), 110) + fill(oval(690, 1586, 150, 34), E.flameCore, .3 * (1 - .7 * s.cold)) + contact({ x: 690, y: 1584, w: 170, h: 30, a: .5 });
  return pushed(s.push, [620, 1260], R.back + `<clipPath id="${cl}w"><rect x="-200" y="-200" width="1500" height="1462"/></clipPath><g clip-path="url(#${cl}w)">${wrongShadow(s.wrong ?? 0, t)}</g>` + R.table + R.things + patch + g.svg + `<clipPath id="${cl}"><rect x="400" y="1361" width="420" height="320"/></clipPath><g clip-path="url(#${cl})">${lace}${feet}${over}</g>` + R.front + R.light);
};
STATE[28] = (s, t, x) => {
  const sh = x.EV.doorShut[1] - x.t0, sw = 5 * hz(s, .36), tl = x.talk("L22", t);
  return { t, wrong: lerp(.1, .86, seg(s, .1, 2.3)), push: 1.06 + .03 * seg(s, 0, 2.6), cold: 0, open: .3 * (1 - seg(s, sh - .3, sh)), sway: sw, come: 46 * (1 - seg(s, .1, .62)), dad: { lean: .9 * hz(s, .36), roll: 2 * hz(s, .36, -.5), pitch: 5, headYaw: tk(s, [[0, -16], [1.2, -10], [2.2, -4]]), look: tk(s, [[0, [-.4, .5]], [1.3, [-.1, .2]], [2.2, [.1, .1]]]), blink: 0 },
    astrid: { headYaw: 66 + 3 * hz(s, .36, .4), roll: 3 + 2 * hz(s, .36), expr: "relief" }, mother: { expr: "smile", talk: tl, blink: tk(s, [[.5, 0], [.75, 1], [2.1, 1], [2.3, .9]]), roll: -6 + 2 * hz(s, .36, .3) }, nils: { roll: -8 + 4 * hz(s, .5), lean: -7 + 1.5 * hz(s, .5), expr: "joy" } };
};
STATE[29] = (s) => {
  const c = seg(s, .1, .9), st = 1 - seg(s, .1, .5), a = seg(s, .2, .5), m = seg(s, .5, .8), n = seg(s, .8, 1.1);
  return { t: s + 2.5, wrong: lerp(.86, 1, seg(s, 0, .8)), push: 1.09 + .02 * seg(s, 0, 1.5), cold: c, open: 0, sway: 5 * hz(s + 2.5, .36) * st, come: 0, dad: { lean: .9 * hz(s + 2.5, .36) * st, roll: 2 * hz(s + 2.5, .36, -.5) * st, pitch: lerp(5, 0, seg(s, .9, 1.4)), headYaw: -4, look: [.1, .1], blink: 0, expr: ex(s, [[0, "joy"], [1.2, "blank"]], .2) },
    astrid: { headYaw: lerp(66, 18, seg(s, .24, .5)), roll: 3 * (1 - a), look: [lerp(0, .1, seg(s, .16, .26)), -.1], expr: ex(s, [[0, "relief"], [.2, "listen"], [1, "afraid"]], .2) }, mother: { headYaw: lerp(-50, -8, seg(s, .56, .84)), roll: -6 * (1 - m), blink: 1 - seg(s, .46, .56), look: [0, 0], expr: ex(s, [[0, "smile"], [.5, "stare"], [1.1, "afraid"]], .2) }, nils: { headYaw: lerp(-26, 0, seg(s, .84, 1.06)), roll: -8 * (1 - n), lean: -7, look: [0, -.1], expr: ex(s, [[0, "joy"], [.8, "listen"]], .2) } };
};

// ================================================================ 27 A DOORWAY: the door flies open, Dad; B from behind him her face, the empty chair
FRAME.OPEN = (s) => {
  const t = s.t, R = VN.kitchen("DOORWAY", { t, open: s.open, oldBoots: false, key: "lock" }), show = s.open > .3;
  const g = show ? PP.hugTwo({ t, u: s.u, x: 590, y: 760, k: 205, light: { from: [420, 1900], col: E.candlePool, a: .75 }, dad: { pale: .05, expr: "smile", ...s.dad }, astrid: { expr: "joy", ...s.astrid } }) : { svg: "" };
  return pushed(s.push, [585, 900], R.back + (show ? pool(585, 900, 420, .4) : "") + g.svg + (s.wind > .02 ? VS.snowAir({ t: t * 1.6, a: s.wind, box: [120, 300, 1080, 1700], near: true, wind: -.4 }) : "") + R.table + R.things + R.front + R.light, 0, s.shake);
};
STATE["27A"] = (s, t, x) => { const o = x.EV.doorOpen[2] - x.t0, tl = x.talk("L21", t); return { t, push: 1 + .05 * seg(s, .2, 1.3), shake: 9 * hit(s, o + .18, .2) * hz(s, 14), open: clamp(1.03 * (1 - (1 - clamp((s - o) / .2)) ** 2.2)), wind: seg(s, o, o + .15), u: clamp((s - .12) / .95), dad: { talk: tl, blink: 0 }, astrid: {} }; };
FRAME.HUGBACK = (s) => {
  const t = s.t, R = VN.kitchen("FROMDOOR", { t, open: s.open, nailLeft: false, stove: .3 }), g = PP.hugTwo({ t, u: s.u, from: "back", x: 610 + s.sway, y: 780, k: 236, light: warm("ROOM", .35), dad: s.dad, astrid: { expr: "joy", ...s.astrid } });
  return pushed(s.push, [470, 900], R.back + R.table + R.things + g.svg + R.front + R.light);
};
STATE["27B"] = (s, t) => ({ t, push: 1 + .06 * seg(s, 0, 1.7), open: .6, sway: 5 * hz(s, .45), u: lerp(.8, 1, seg(s, 0, .7)), dad: {}, astrid: { roll: 4 * hz(s, .45), tear: seg(s, .1, .9), blink: tk(s, [[.35, 0], [.5, 1], [1.05, 1], [1.2, 0]]), expr: ex(s, [[0, "relief"], [.5, "joy"]], .3) } });

// ================================================================ 19 LISTEN: three knocks at her ear
FRAME.LISTEN = (s) => {
  const t = s.t, R = VN.kitchen("LISTEN", { t, knock: s.knock }), k = 480, X = s.x, Y = 880 + s.y;
  const a = P("astrid", { x: X, y: Y, k, t, yaw: 58, light: cold(700, 1900, .3), ...s.astrid, hands: { L: { at: s.hand, z: .75, pose: "flat", palm: "away", aim: [.45, -1, 0], pole: [-.1, 1, .2] } } });
  return pushed(s.push, [640, 900], R.back + fill(oval(X + 46, Y + 20, 236, 262) + (s.touch > .9 ? oval(s.hand[0] + 24, s.hand[1] - 20, 74, 100) : ""), INK, .3) + a.svg + R.table + R.things + R.front + R.light);
};
STATE[19] = (s, t, x) => {
  const K = x.EV.knocks.map((v) => v - x.t0), w = (n) => x.word("L15", n) - x.t0, st = Math.max(...K.map((k) => hit(s, k + .02, .3))), back = seg(s, K[0], K[0] + .1) * (1 - seg(s, w(0) + .05, w(0) + .55));
  const go = seg(s, w(0) + .1, w(0) + .55), X = 566 - 34 * back; return { t, touch: go, hand: L_([X + 215 - 16 * st, 1210], [902, 1120], go), knock: x.knock, push: 1 + .05 * seg(s, .8, 4), x: 566 - 34 * back - 10 * st + 12 * seg(s, w(1), w(1) + .5), y: 8 * hz(s, .3) * .5 - 6 * st, astrid: { headYaw: 84 - 18 * back, roll: tk(s, [[w(0), 0], [w(0) + .5, 9], [w(3), 9], [w(6), 12]]), pitch: tk(s, [[w(3), 0], [w(6) + .2, 5]]), shake: .3 * st, blink: Math.max(hit(s, 1.45, .16), hit(s, 2.7, .16)) > .3 ? 1 : 0, look: tk(s, [[.5, [.8, 0]], [w(0) + .4, [.3, .1]], [w(1), [.4, .3]], [w(3), [.2, .5]], [w(6), [.6, .5]]]), expr: ex(s, [[0, "afraid"], [w(0) + .2, "listen"], [w(1) + .15, "relief"], [w(4), "doubt"], [w(6) - .05, "plead"]], .22) } };
};
// ================================================================ 20 ROOM: he stands up and goes to the door without a sound
// Dad's own walk: x = his hips, floor = px, up 1 (half out of a chair) .. 0 (upright), step in double steps of TREAD.S heads. The head stays level, legs nearly straight, soles a finger over the boards.
const TREAD = { S: 1.05, st: .62 };
function tread({ t, x, floor, k, yaw = 80, headYaw = 74, look = [.7, 0], up = 0, step = 0 }) {
  const p = MAKE.dad({ size: 1, wear: "in" }), Q = p.prop, S = TREAD.S * (1 - up), feet = {};
  for (const [L, ph, sd] of [["L", 0, 1], ["R", .5, -1]]) {
    const q = ((step + ph) % 1 + 1) % 1, w = clamp((q - TREAD.st) / (1 - TREAD.st)), e = sm(w), hump = Math.sin(Math.PI * w);
    feet[L] = { ball: [sd * Q.hw * .8, .07 * hump * (1 - up), S * (TREAD.st / 2 - q + e) + .47 * Q.foot], pitch: 9 * hump * (w < .5 ? 1 : .6) * (1 - up), planted: w <= 0, yaw: sd * 5 };
  }
  const c = Math.cos(step * 2 * Math.PI), st = standing(p, { t, yaw, seed: 1, pose: { root: [0, Q.hip - .045 - .62 * up, -.42 * up], feet, legPole: [.1, 0, 1], pitch: 20 * up, bend: 24 * up, hands: {}, head: { yaw: headYaw - yaw, tilt: 0, nod: -14 * up }, breath: 0 } });
  for (const [L, sd] of [["L", 1], ["R", -1]]) hang(st, L, { fwd: .08 + .1 * c * sd * (1 - up) + .5 * up, bend: .5 });
  const Y = floor, cam = camera({ x, y: Y, k, tilt: .12, lt: 1 }), h = cam.px(solved(st).J.head);
  st.idle = 0; st.face = { expr: "blank", look, talk: 0, blink: 0, still: true, snow: 0, slack: 0, pale: 0, rim: null, light: 1, yaw: headYaw, roll: 0, pitch: 4 * up, k, x: h[0], y: h[1] };
  return { svg: scene([st], [], cam).svg.replace(/(-?\d+\.\d)\d+/g, "$1") };
}
FRAME.ROOM = (s) => {
  const t = s.t, R = VN.kitchen("ROOM", { t, gap: { a: 1, boots: 1, snow: .5, step: 1, art: gapArt(1) }, nail: "gone", nailLeft: false, astridChair: false }), light = warm("ROOM");
  const c = PP.carryNils({ t, light, mother: { x: 215, y: 925, k: 178, expr: "afraid", ...s.mother }, nils: { expr: "afraid", ...s.nils, x: 215 + .6 * 178 + s.slide[0], y: 925 + .42 * 178 + s.slide[1], k: .78 * 178 } }), a = P("astrid", { x: 430, y: 1010, k: 178, t, yaw: 30, table: V.ROOM.tableBack, light, ...s.astrid });
  const d = tread({ t, x: s.x, floor: s.floor, k: s.k, ...s.dad });
  return pushed(s.push, [870, 1000], R.back + a.front + c.svg + R.table + R.things + a.hands + contact({ x: s.x, y: s.floor - 2, w: 230, h: 34, a: .45 }) + d.svg + R.front + R.light);
};
STATE[20] = (s, t, x) => {
  const u = seg(s, .3, 1.75), X = lerp(652, 806, u), up = 1 - seg(s, -.1, .46), k = PP.fitK("dad", 600, 1600);      // half up at the cut, upright at .45, then two small level steps
  return { t, push: 1 + .04 * seg(s, 0, 1.9), x: X, k, floor: lerp(1612, 1590, u), slide: [26 * up, 34 * up], dad: { up, step: .08 + (X - 652) / (TREAD.S * k * .985) },
    mother: { headYaw: lerp(20, 34, u), look: [lerp(.5, .9, u), -.1] }, nils: { headYaw: lerp(-20, 32, seg(s, .3, .7)), look: [lerp(-.2, .8, seg(s, .22, .5)), -.1] }, astrid: { headYaw: lerp(24, 50, u), look: [.9, -.3], expr: "stare" } };
};
// ================================================================ 21, 24B, 26B GUARD: the man before the door; she takes the key; she alone
const GB = { a: 1, boots: 1, step: 1, k: 136, at: [[548, 1470], [646, 1470]], art: gapArt(.8) }, BAR = { L: { at: [304, 868], z: .1, pose: "flat", palm: "away", aim: [-1, .04, 0], pole: [-.1, .2, 1], over: false }, R: { at: [886, 868], z: .1, pose: "flat", palm: "away", aim: [1, .04, 0], pole: [.1, .2, 1], over: false } };      // hands on the two door posts, elbows a little toward us: straight bars across the door
FRAME.GUARD = (s) => {
  const t = s.t, R = VN.kitchen("GUARD", { t, gap: { ...GB, art: gapArt(.8, { swing: 9 * s.knock }) }, sway: s.sway, knock: s.knock, key: s.key, handle: s.handle, armShadow: 0 }), q = stand("dad", 595, 715, 1490);
  const sh = s.dad && s.turned > .5 ? fill(`M318 ${f1(850 + 90 * (1 - s.arms))}L480 850L712 850L872 ${f1(850 + 90 * (1 - s.arms))}L872 ${f1(905 + 100 * (1 - s.arms))}C780 935 726 950 716 1000L700 1190L492 1190L476 1000C466 950 410 935 318 ${f1(905 + 100 * (1 - s.arms))}Z`, INK, .28) : "";
  const d = s.dad ? P("dad", { ...q, t, stance: 3.3, pose: "guard", blink: 0, light: cold(595, 1470, .3), hands: s.hands ?? BAR, ...s.dad }).svg : "";
  let a = "", ky = "", hnd = ""; if (s.astrid) { const A = s.astrid, p = P("astrid", { t, light: cold(595, 1470, .3), ...A }); a = p.front; hnd = p.hands; const o = [M.key, M.keyD]; M.key = mix(M.key, M.keyL, .55); M.keyD = o[0]; if (s.inHand) ky = VR.bigKey({ x: p.at.handL[0] - 2, y: p.at.handL[1] - 8, k: 215, ang: s.keyAng, anchor: "grip" }).svg; [M.key, M.keyD] = o; }
  return pushed(s.push, s.pushAt ?? [560, 960], R.back + sh + d + a + ky + hnd + R.table + R.things + R.front + R.light);
};
STATE[21] = (s, t, x) => {
  const B = .35, k = hit(s, B, .22), u = clamp(s / .33), open = seg(s, .14, B), tl = x.talk("L16", t), W = (S) => { const z = S === "L" ? -1 : 1, b = BAR[S]; return { ...b, at: [lerp(595 + z * (196 + 40 * seg(s, 0, .14)), b.at[0], open), lerp(985, b.at[1], open)], z: lerp(.5, b.z, open), aim: L_([z * .8, .5, .2], b.aim, open) }; };
  return { t, push: 1.09 + .03 * seg(s, B, 1.8), knock: k, sway: 9 * Math.exp(-(Math.max(0, s - B)) * 1.6) * (s > B ? 1 : 0), key: "hook", handle: 0, turned: 1, arms: open, hands: { L: W("L"), R: W("R") }, dad: { yaw: 0, headYaw: 12 * (1 - sm(u)), look: [0, .05], talk: tl, pitch: 3 * seg(s, .55, .8), expr: "blank" } };
};
STATE["24B"] = (s, t, x) => {
  const h = x.word("L18", "heard") - x.f0, on = s >= h, [hx, hy] = V.GUARD.hook, g = [hx + 6, hy + 66], k = 172, A = [388, 1634 - 4.02 * k + 26 * seg(s, h + .15, h + .5)], chest = [A[0] - 26, A[1] + 1.28 * k];
  const p = on ? L_(g, chest, seg(s, h + .06, h + .75)) : L_([A[0] - 60, A[1] + 1.4 * k], g, seg(s, .1, h - .1)), dn = seg(s, h + .1, h + .7);
  return { t, push: 1.1, pushAt: [330, 1000], knock: 0, sway: on ? 0 : 2 * seg(s, h - .2, h), key: on ? "gone" : "hook", handle: 0, turned: 1, arms: 1, hands: { L: { ...BAR.L, at: [304, 836] }, R: { ...BAR.R, at: [886, 836] } }, inHand: on, keyAng: lerp(90, 118, dn), 
    dad: { headYaw: -44 * seg(s, h - .1, h + .9), look: [-.8 * seg(s, h - .25, h + .2), .4 * seg(s, h - .25, h + .2)], expr: ex(s, [[0, "blank"], [h + .5, "plead"]], .5) }, astrid: { x: A[0], y: A[1], k, pose: "tiptoe", yaw: lerp(-60, -30, dn), headYaw: tk(s, [[h, -64], [h + .55, 30]]), pitch: lerp(-12, -6, dn), look: tk(s, [[h - .05, [-.6, -.4]], [h + .3, [.7, -.7]]]), expr: ex(s, [[0, "brave"], [h + .4, "afraid"]], .3), hands: { L: { at: p, z: lerp(.5, .55, dn), pose: "grip", aim: L_([-.7, -.7, .1], [.5, -.75, .2], dn), pole: [-.3, 1, 0] }, R: { at: L_([A[0] + 66, A[1] + 2.1 * k], [chest[0] + 34, chest[1] + 20], dn), z: .5, pose: dn > .5 ? "chest" : "relax", aim: L_([.2, 1, .1], [-.5, -.8, .1], dn), pole: [.5, 1, 0] } } } };
};
STATE["26B"] = (s, t) => ({ t, push: 1.02 + .05 * seg(s, 0, .7), pushAt: [620, 1080], knock: 0, sway: 0, key: "lock", handle: hit(s, .4, .28) > 0 ? Math.sin(Math.PI * clamp((s - .4) / .3)) ** .6 : 0, dad: null, turned: 0, astrid: { x: 600 - 10 * seg(s, .1, .5) + 5 * hit(s, .4, .3), y: 1540 - 4.02 * 150, k: 150, pose: "stand", yaw: 172, headYaw: 160, look: [.4, 0], expr: "brave" } });
// ================================================================ 22 FLOORFACE: his face in the gap
FRAME.FLOOR = (s) => {
  const t = s.t, R = VN.kitchen("FLOORFACE", { t, gap: { a: 1 } }), v = V.FLOORFACE, d = PP.floorDad({ ...at("FLOORFACE", "dadOut"), t, ...s.dadOut }), a = PP.floorAstrid({ ...at("FLOORFACE", "astrid"), t, ...s.astrid }), id = VD.uid("ff"), b = R.at.boots ?? v.boots;
  const bt = [["L", -14], ["R", 14]].map(([side, yaw], i) => VR.boot({ x: b[i][0], y: b[i][1], k: v.bootK, yaw, side, look: 10, laces: "black", old: .2 }).svg).join("");
  return pushed(s.push, [620, 1080], R.back + `<clipPath id="${id}"><rect x="-120" y="${v.gap[0]}" width="1320" height="${v.gap[1] - v.gap[0] + 20}"/></clipPath><g clip-path="url(#${id})">${d.svg}</g>` + (R.door ?? "") + bt + a.svg + R.table + R.things + R.front + R.light);
};
STATE[22] = (s, t, x) => {
  const w = (n) => x.word("L17", n) - x.t0, you = w(7);
  return { t, push: 1 + .06 * seg(s, .2, 2.9), dadOut: { talk: x.talk("L17", t), look: tk(s, [[.16, [.4, .0]], [.3, [-.7, .5]], [you - .05, [-.7, .45]], [you + .2, [-.1, -1]], [you + .6, [-.1, -1]]]), expr: ex(s, [[0, "frozen"], [.32, "relief"], [w(1), "frozen"], [you, "afraid"]], .22), roll: 3 * seg(s, .3, .7) + 1.5 * hz(s, 6) * .4, blink: hit(s, 1.05, .14) > .2 ? 1 : 0, pale: .45 }, astrid: { ...(s < .9 ? { blink: 0 } : {}), expr: ex(s, [[0, "stare"], [.42, "relief"], [you - .1, "stare"], [you + .3, "terror"]], .25), look: tk(s, [[.3, [.8, -.1]], [you + .25, [.8, -.2]], [you + .5, [.6, -1]]]), yaw: tk(s, [[0, 54], [.4, 64]]), pitch: tk(s, [[you + .25, 4], [you + .6, -6]]) } };
};
// ================================================================ 23 CUTOPEN: the same man twice
FRAME.CUT = (s) => {
  const t = s.t, C = VS.cutOpen({ t, skip: [{ x: 650, y: 810, rx: 95, ry: 130 }] }), k = 156, y = 1556 - 4.92 * k;
  VD.mood("candle"); const a = P("dad", { x: 398 - s.press, y, k, t, blink: 0, yaw: -58, headYaw: -40, light: { from: [120, 1200], col: E.candlePool, a: .35 }, hands: { R: { at: [470, y + 1.9 * k], z: -.2, pose: "flat", palm: "away", aim: [.2, 1, 0], over: false } }, ...s.dad });
  VD.mood("door"); const b = P("dad", { x: 672 + s.dx, y: y + s.dy, k, t, wear: "coat", yaw: -88, headYaw: -84, light: { from: [900, 700], col: E.candlePool, a: .7 }, ...s.dadOut });
  return pushed(s.push, [540, 960], C.back + a.svg + b.svg + C.front + C.light);
};
STATE[23] = (s, t) => { const k = 156, y = 1556 - 4.92 * k, u = seg(s, .75, 1.2); return { t, push: 1.02 + .06 * (s / 2.2), press: -3 * hit(s, 1.2, .35), dx: 2.2 * hz(s, 7) * (1 - .6 * u) + 2 * hz(s, .5), dy: 3 * hz(s, .55), dad: { headYaw: -40 + 8 * seg(s, 1.3, 1.9), look: [lerp(-.3, .5, seg(s, 1.25, 1.5)), 0] }, dadOut: { expr: "plead", look: [-.6, .4], lean: -7, blink: s > .5 && s < .62 ? 1 : 0, hands: { L: { at: L_([640, y + 1.7 * k], [585, y + .9 * k], u), z: .3, pose: "flat", palm: [-1, 0, 0], aim: L_([-.3, .9, 0], [0, -1, 0], u) } } } }; };
// ================================================================ 24 A CORNER: Mother with Nils; she nods
FRAME.CORNER = (s) => {
  const t = s.t, R = VN.kitchen("CORNER", { t }), c = PP.carryNils({ t, light: { from: [884, 1330], col: E.candlePool, a: .45 }, mother: s.mother, nils: s.nils });
  return pushed(s.push, [560, 900], fill(quad(-160, 1480, 1240, 1540), M.floorD) + R.back + c.svg + R.table + R.things + R.front + R.light);
};
STATE["24A"] = (s, t, x) => { const n = x.word("L18", "comes.") - x.t0, nod = Math.sin(Math.PI * clamp((s - n) / .42)); return { t, push: 1.05 + .05 * (s / 2.2), mother: { legs: true, headYaw: tk(s, [[.55, 38], [1.0, -20]]), look: tk(s, [[.45, [.8, 0]], [.75, [-.6, .3]], [2, [-.55, .4]]]), pitch: 15 * nod, blink: nod > .5 && nod < .8 && s < n + .2 ? 1 : 0, expr: ex(s, [[0, "stare"], [.85, "plead"], [n, "brave"]], .25) }, nils: { headYaw: tk(s, [[0, 24], [1.2, 24], [1.6, -20]]), look: [.6, 0], shake: .15, roll: -6 + 2 * hz(s, .4) } }; };
// ================================================================ 25 he cannot speak
FRAME.NEAR = (s) => {
  const t = s.t, R = VN.kitchen("LISTEN", { t, key: "gone" }), d = P("dad", { ...at("DADSEAT", "dad"), t, legs: false, still: false, light: cold(540, 1900, .35), ...s.dad }), S = 510, H = PP.bigHand(s.wrist, s.ang, -1, S, s.close, { lt: 1 }), arm = H.svg + PP.bigSleeve(s.wrist, s.from, S * .86, "knit", { lt: 1, t }).svg;
  return pushed(s.push, [540, 800], `<g transform="${VP.push(1.75, [1130, 700])}">${R.back}</g>` + d.front + arm + R.light);
};
STATE[25] = (s, t, x) => {
  const tl = x.talk("L19", t), a = x.word("L19", 0) - x.t0, b = x.word("L19", 1) - x.t0, mute = Math.max(Math.sin(Math.PI * clamp(s / .15)) * .7, .75 * Math.sin(Math.PI * clamp((s - a - .5) / .32)), .5 * Math.sin(Math.PI * clamp((s - 1.65) / .4))), r = seg(s, .75, 1.7), tr = 5 * hz(s, 6.3) * seg(s, 1.3, 1.7);
  return { t, push: 1 + .05 * seg(s, 0, 2.2), dad: { y: 800 + 4 * hz(s, .5) + 14 * r, roll: -4 * r, headYaw: -10 * r, yaw: -14 * r, look: tk(s, [[.3, [-.1, .1]], [.9, [-.35, .5]], [1.7, [-.2, .25]]]), expr: ex(s, [[0, "cannotSpeak"], [1.0, { name: "cannotSpeak", kn: 1 }]]), talk: Math.max(tl, mute), blink: hit(s, .62, .14) > .2 ? 1 : 0, tear: .3 * seg(s, 1, 2),
    hands: { R: { at: [900, 1900], z: .4, pose: "relax", aim: [0, 1, .1] } } }, wrist: [lerp(720, 545, r) + tr, lerp(2420, 1490, r) + tr * .6], from: [1440, lerp(2170, 1190, r)], ang: lerp(166, 157, r), close: lerp(.5, .1, r) + .1 * Math.abs(hz(s, 1.6)) * r };
};
const even = (v) => .5 - Math.sin(Math.asin(1 - 2 * clamp(v)) / 3);      // keyHand eases by itself: this undoes it, the turn runs at one speed
// ================================================================ 26 A LOCK: her hand, the key; his shadow goes out
FRAME.LOCK = (s) => {
  const t = s.t, R = VN.kitchen("LOCK", { t, key: "gone", armShadow: s.arm }), [x, y] = R.at.lock ?? V.LOCK.lock, h = PP.keyHand({ x: x + s.dx, y, turn: s.turn, t });
  return pushed(s.push, [540, 1000], R.back + R.table + R.things + h.svg + R.front + R.light);
};
STATE["26A"] = (s, t, x) => { const u = x.EV.unlock[0] - x.f0; return { t, push: 1 + .07 * seg(s, 0, 1.4), arm: 1 - seg(s, u, u + .25), dx: 2.6 * hz(s, 8) * (1 - seg(s, u - .3, u)), turn: even(tk(s, [[0, 0], [.35, .03], [u - .65, .06], [u - .22, .38]]) + .62 * clamp((s - u + .22) / .22)) }; };
// ================================================================ 30, 32 WALL: in his arms, near
FRAME.ARMS = (s) => {
  const t = s.t, R = VN.kitchen("WALL", { t }), k = 400, light = { from: [160, 1500], col: E.candlePool, a: .4 }, as = { x: 456, y: 1010, k: 348 }, sl = s.slack;
  const g = PP.hugAll({ t, x: 600, k, floor: 690 + 4.92 * k + s.dy, light, mother: false, nils: false, dad: { expr: "blank", blink: 0, ...(sl == null ? {} : { headArt: (a) => VT.slackDad({ ...a, u: sl }) }), ...s.dad }, astrid: { ...as, yaw: 150, hands: undefined, ...s.astrid } });
  return pushed(s.push, [580, 850], R.back + g.svg + R.table + R.things + R.front + R.light);
};
STATE[30] = (s, t, x) => {
  const c = x.EV.cough[2] - x.t0; return { t, push: 1 + .05 * seg(s, 0, 1.5), dy: 9 * VT.cough(clamp((s - c) / .5)).dy, dad: { headYaw: 4, look: [.2, 0] },
    astrid: { headYaw: tk(s, [[c + .06, 46], [c + .2, 58], [c + .55, 58], [c + .8, 40]]), roll: 0, pitch: tk(s, [[c + .5, -2], [c + .85, -14]]), look: tk(s, [[c, [.1, .2]], [c + .12, [1, 0]], [c + .42, [1, 0]], [c + .6, [.25, -1]]]), blink: 0, expr: ex(s, [[0, "listen"], [c + .12, "stare"], [c + .55, { name: "afraid", mo: .05, bi: .062 }]], .2) } };
};
STATE[32] = (s, t, x) => {
  const e = x.voEnd("L23") - x.t0; return { t, push: 1.05 + .06 * seg(s, .3, 2.8), dy: 0, slack: .75 * seg(s, e - .1, e + 1.0), dad: { headYaw: lerp(4, -14, seg(s, e - .3, e + .5)), pitch: lerp(0, 10, seg(s, e - .3, e + .5)), look: [lerp(.2, -.3, seg(s, e - .4, e)), lerp(0, .9, seg(s, e - .4, e))] },
    astrid: { talk: x.talk("L23", t), headYaw: tk(s, [[.05, 40], [.35, -46], [e + .06, -46], [e + .75, 40]]), pitch: tk(s, [[e + .05, 0], [e + .8, -14]]), look: tk(s, [[0, [-.2, 0]], [.16, [-1, .2]], [e - .12, [-1, .2]], [e + .15, [.1, -.9]], [e + .5, [.2, -1]]]), blink: 0, tear: .3 * seg(s, .4, 1.2), expr: ex(s, [[0, "doubt"], [.3, "understand"], [e + .45, "afraid"], [e + .9, "terror"]], .3) } };
};
// ================================================================ 31 GAP: the third sound, and nobody
FRAME.GAP = gapFrame;
STATE[31] = (s, t, x) => { const k = x.EV.key[2] - x.t0; return { t, push: 1 + .06 * seg(s, 0, x.d), a: 1, boots: 0, dust: 1, knock: Math.max(hit(s, k, .18), .6 * hit(s, k + .28, .16), .35 * hit(s, k + .52, .14)) }; };

const VIEW = { 19: () => "LISTEN", 20: () => "ROOM", 21: () => "GUARD", 22: () => "FLOOR", 23: () => "CUT", 24: (x) => (x.fr ? "GUARD" : "CORNER"), 25: () => "NEAR", 26: (x) => (x.fr ? "GUARD" : "LOCK"), 27: (x) => (x.fr ? "HUGBACK" : "OPEN"), 28: () => "HUG", 29: () => "HUG", 30: () => "ARMS", 31: () => "GAP", 32: () => "ARMS", 33: () => "LEGS", 34: () => "REVEAL" }, TWO = [24, 26, 27];
export const HAS = Object.keys(VIEW).map(Number);
export const stateOf = (shot, t, x) => (TWO.includes(shot) ? STATE[shot + (x.fr ? "B" : "A")](x.f, t, x) : STATE[shot](x.s, t, x));
export function draw(shot, t, x) { PP.resetIds(); if (shot === 34) VD.mood("black", "uneasy", .3); if (shot === 27 && !x.fr) VD.mood("door", "glad", .25 + .3 * seg(x.f, .2, 1)); return FRAME[VIEW[shot](x)](stateOf(shot, t, x)); }

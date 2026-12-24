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
FRAME.REVEAL = (s) => {
  const t = s.t, v = V.REVEAL, R = VN.kitchen("REVEAL", { t, cam: CAM, key: "gone", astridChair: false, herbs: false, nailLeft: s.nailIn, candle: s.candle }), LK = room(946, 872), nh = [331.2, 1291.7];
  const lk = lock34({ x: LK[0], y: LK[1], turn: s.turn, bolt: s.bolt }), T = VT.thing({ view: "REVEAL", u: s.u, t, x: 588, stand: [735, 560, 185], lock: lk.at.toe, keyBoot: [.82, -16, -44, 8], bootCold: .15, light: { from: R.at.flame } }), light = { from: R.at.flame, col: E.candlePool, a: .5 };
  const planks = pool(LK[0] - 60, LK[1] + 20, 330, .42) + halo(LK[0] - 40, LK[1] + 40, 420, .4, E.candlePool);
  const m = { x: 742, y: 1262, k: 136 }, a = { x: 850, y: 1330, k: 122 };
  const w = PP.group([{ who: "mother", lite: true, ...m, t, pose: "kneel", yaw: 24, light, ...s.mother, hands: { L: { at: [a.x - 26, a.y + 150], z: 1.3, pose: "chest", aim: [1, -.1, 0], pole: [-.6, 1, 0] } } }, { who: "astrid", z: .3, ...a, t, pose: "kneel", yaw: -20, light, ...s.astrid, hands: { R: { at: [a.x + 10, a.y + 116], z: .9, pose: "chest", aim: [-.6, -.7, 0], pole: [.8, 1, 0] } } }]);
  const h = [nh[0] + 6 + s.nail[0], nh[1] + 2 + s.nail[1]], n = P("nils", { lite: true, x: 372, y: 1128, k: 156, t, yaw: -14, table: 1262, light, ...s.nils, hands: { L: { at: h, z: .8, pose: "pointUp", aim: [-1, .1, .2], pole: [-.4, 1, 0] }, R: { at: [470, 1330], z: .7, pose: "flat", palm: "down", aim: [-.6, .5, .3] } } });
  const nl = s.nailIn ? "" : VR.nail({ x: nh[0] + s.nail[0] - 21, y: nh[1] + s.nail[1] + 1, k: 138, ang: -4 }).svg;
  return pushed(s.push, [LK[0] - 60, LK[1]], R.back + planks + lk.svg + T.back + T.mid + w.svg + n.front + R.table + R.things + nl + n.hands + R.front + T.front + light34(R.at.flame, LK, 1, t));
};
STATE[34] = (s, t, x) => {
  const lk = x.EV.lockLast[0] - x.t0, ni = x.EV.nailIn[2] - x.t0, up = seg(s, .5, 2.7), tl = x.talk("L24", t);
  return { t, push: 1 + .04 * seg(s, x.d - 1.1, x.d - .1), u: lin(s, [[0, .36], [1.33, .52], [2.913, .77], [3.42, .89], [lk - .36, .954], [lk - .24, .957], [lk, 1]]), turn: sm((s - lk + .24) / .24) , bolt: seg(s, lk - .07, lk), nailIn: s >= ni, candle: 1,
    nail: [s < ni ? lerp(34, 0, sm(s / ni) ** 2) : tk(s, [[ni + .2, 0], [ni + .55, 62]]), s < ni ? 0 : tk(s, [[ni + .2, 0], [ni + .55, 44]])],
    nils: { headYaw: tk(s, [[.5, -18], [.9, -2], [2.2, 4], [3, -8]]), pitch: tk(s, [[.45, 8], [.85, 0]]) - 3 * tl, roll: 3 * hz(s, .7), look: tk(s, [[.5, [-.5, .6]], [.9, [0, .1]], [2.4, [.1, .1]], [2.9, [-.4, .6]]]), expr: "joy", talk: tl },
    mother: { headYaw: 14, pitch: -11 * up, look: [.1, lerp(-.3, -1, up)], expr: ex(s, [[0, "stare"], [.9, "afraid"]]) }, astrid: { headYaw: tk(s, [[0, -10], [3.3, -4], [3.7, 6]]), pitch: -11 * up, look: [tk(s, [[3.3, -.2], [3.6, .2]]), lerp(-.3, -1, up)], expr: ex(s, [[0, "afraid"], [1.4, "terror"]]) } };
};

const VIEW = { 34: () => "REVEAL" };
export const HAS = Object.keys(STATE).map(Number);
export const stateOf = (shot, t, x) => STATE[shot](x.s, t, x);
export function draw(shot, t, x) { PP.resetIds(); if (shot === 34) VD.mood("black", "uneasy", .3); return FRAME[VIEW[shot](x)](stateOf(shot, t, x)); }
void [VS, contact, oval, V, stand, warm, cold, al, at, hit];

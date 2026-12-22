// The Deacon of Dark River: THE HUG, seen twice (shot 1 = shot 25 with the roles swapped), and a plain STAND-IN for him (D2, 22 Dec 2026). Truth: key-I1, key-I8, head places = DP.VIEWS.SIDE / LAST.
// ============================== USAGE ==============================
//   import { hug, standIn, stack } from "./dr-hug.mjs";   DR.mood() + DR.resetIds() first.
//   const H = hug("ride" | "coat", { g: { x, y, k }, d: { x, y, k } (default: the plan's heads), t, seed, gust, ... }) -> { layers: [{ slot, svg }], at, headG, headD }
//     headG / headD = { x, y, k, yaw, roll, bodyYaw } AFTER bounce and drag: spread them into gudrunHead({ ...H.headG, expr, ... }) and deaconHead({ ...H.headD, ... }).
//     stack(H, { g: gudrunHead(...), d: deaconHead(...), "deacon.body": svg, ... }) -> the whole picture; any slot can be replaced by name ("" = leave it out).
//   "ride" (1, 9B, 10A): he front right, she behind left.   bounce 0..1 (1) = the 14 f gallop clock, she 3 f after him; gust 0..1; pat 0..1 (her near hand strokes his chest 0.1 hh)
//     slots, back to front: gudrun.headBack | gudrun.coatBack | gudrun.dress | deacon.headBack | deacon.back (far arm) | deacon.body | gudrun.farHand | deacon.nearArm | deacon.headFront | gudrun.nearArm | gudrun.collar | gudrun.headFront
//   "coat" (25): he behind left, she front right, both in the red coat.   drag 0..1 = both torn back to the left; armL { tip: [x, y] } (default the plan's handG), squeeze 0..1 (his arm draws tighter, her waist gives)
//     slots: gudrun.headBack | gudrun.farArm | coat.back | deacon.headBack | deacon.body | deacon.headFront | gudrun.dress | coat.panels | coat.fur | coat.lapel | gudrun.headFront | deacon.farHand | coat.hole | deacon.nearArm | deacon.nearHand
//
//   ===== H.at: EVERY CONTACT POINT (screen px, already bounced / dragged). The real deacon is drawn to THESE, never to new numbers =====
//     both modes:
//       dNeck      where his neck enters the collar            dShN, dShF   his near / far shoulder
//       dWaist     middle of his body at belt height           dBack        the point of his back nearest to her (ride) / to us (coat)
//       handN, handF { wrist, tip, thumb, grip }               the hand on top (near) and the hand from the far side (far): HERS in ride, HIS in coat
//       hold       centre of the two hands on the body         scaleD      px per hh of his body     clock   the gallop phase 0..1 (ride)
//     ride:  chest = where her palm lies on his coat; chestF = the front edge of his chest, her far fingers come round it; rein = his near hand on the reins; dElbow; seat = his seat on the horse; tail = [corner, corner] of his coat tail
//            His chest must stay solid paint from dBack to chestF at the height of `chest` (hers lies on it), and 0.3 hh above and below.
//     coat:  hole { x, y, rx, ry, ang } = the empty arm hole his near arm comes out of; dWrist = his near wrist, dWristF = his far wrist (behind her); belt = her belt; cheek = where his cheek touches her back; handL = her stretched hand
//     SCENES (SA, 22 Dec): hug(mode, { body: deaconBody }) draws HIM with any body function of the standIn contract. It must return, besides { back, front, hands, at }: "ride" arm (near arm + hand, over her far hand) and back (far arm);
//            "heldBehind" arm (near sleeve out of the hole), hand (near hand), farHand (behind-her hand). Ride targets for both his arms (shot 9B: hands on hers, sprung open, closing):
//            near / far: { target: [x, y] px, by: "wrist" | "grip", pose, to, u, ang, bend } instead of the reins. The gallop bounce is faxi.mjs bounce(), he 3 f after the horse, she 6 f: put the same t into both.
//   standIn(pose, { x, y (HIS head centre), k (his), t, ...targets }) -> { back, front, hands, at }   plain dark coat, 7 hh tall, narrow, long arms and neck, no head. Poses and the anchors the real one must keep:
//     ride        key-I1.   at.chest, chestF, rein, seat, tail
//     frontRide   2         bust from the front; hands: [x, y] = where the four hands lie (default 1.43 hh below the head centre): his two hands (at.handL, handR) lie over hers
//     lift        11 (I4)   take: [x, y] = her hand in his left hand; show: [x, y] his right hand, open, pointing at the grave. at.handL, handR, feet
//     pull        12        fists: [x, y] = both fists in the red cloth (redCoat("band").a = at.fists); lean 0..1 (his weight backwards)
//     dragged     13        fists: [x, y] stay behind (to the right), hips first to the lower left; u 0..1. at.fists, hips, heels
//     door        17 (I6)   faces screen left, forehead at x - 0.42 k; the coat hangs over the forearm at.coatA (elbow end) -> at.coatB (wrist end): draw front, then redCoat("overArm", { a, b }), then hands
//     heldBehind  25        only his chest between the furs + near arm out of the hole + far hand
import * as DR from "../../legend-dr-look.mjs";
import * as DP from "../../legend-dr-plan.mjs";
import * as DH from "./dr-hands.mjs";
import * as DC from "./dr-coat.mjs";
import { gudrunBody, tipBack } from "./dr-gudrun.mjs";
import { bounce as horseBounce } from "./faxi.mjs";
const { M, E, clamp, lerp } = DR, { form, line, ease, uni, tubePts, sample } = DH, { rig, chestW, leanW } = DC;
const TAU = Math.PI * 2;
export const CLOCK = 14 / 30;   // s per gallop stride
export const bounce = (t, amp = 1, lag = 0) => { const p = (t - lag) / CLOCK; return { y: -amp * (0.055 * Math.sin(TAU * p) + 0.014 * Math.sin(TAU * p * 2 + 0.7)), x: amp * 0.014 * Math.sin(TAU * p + 1.2), rot: amp * 1.0 * Math.sin(TAU * p + 0.6), p: ((p % 1) + 1) % 1 }; };

const rideArm = (R, S, to, base, o) => (o ? limbD(R, S, o.target ?? R.T(to), { ...base, ...o, px: true }) : limbD(R, S, to, base));
const dark = (R, P, o = {}) => form(R.P(P), M.black, { k: R.k, w: R.w, shade: M.blackD, so: 0.9, sh: [-0.06, -0.04], ...o });
const limbD = (R, S, to, o) => DH.limb(R.T(S), o.px ? to : R.T(to), { k: R.k, lw: R.w, sleeve: "black", skin: "d", ...o, owner: "deacon." + (o.who ?? "R") });
const neckD = (R, P) => form(R.P(P), M.dead, { k: R.k, w: R.w, shade: M.deadS });
const SI = {
  ride(st) {   // key-I1 px
    const R = rig(st, [625, 405], 210, [chestW(580, 700, 130, 210, st), leanW(560, 960, 380, st.lean ?? 0), ...(st.warps ?? [])]), f = st.flap ?? 0;
    const tail = [[446, 880], [380, 930], [232, 1036 - 14 * f], [112, 1118 - 30 * f], [54, 1176 - 44 * f, 1], [146, 1216 - 34 * f], [246, 1276 - 20 * f], [328, 1326 - 8 * f, 1], [392, 1230], [440, 1120], [560, 1040], [706, 1000], [710, 900]], body = [[590, 552], [540, 566], [492, 596], [460, 648], [446, 722], [444, 806], [456, 900], [448, 960], [560, 1010], [706, 990], [712, 890], [716, 806], [706, 736], [694, 656], [672, 560]];
    const col = [[582, 492], [572, 548], [580, 580], [630, 592], [680, 574], [674, 506], [628, 520]], near = rideArm(R, [506, 652], [716, 862], { pose: "hold", bend: 1, side: 1, ang: -24, open: [0.2, 0.05], who: "R", holding: true }, st.near), far = rideArm(R, [640, 700], [772, 846], { pose: "hold", bend: 1, side: 1, ang: -20, who: "L", l: [0.6, 0.62], holding: true }, st.far);
    return { back: far.svg, front: dark(R, tail, { inside: line(R.P([[640, 900], [480, 1040], [330, 1180]]), R.w * 0.8) }) + dark(R, body) + dark(R, col), arm: near.svg, hands: "", at: { dNeck: R.T([628, 545]), dShN: R.T([506, 640]), dShF: R.T([672, 640]), dWaist: R.T([580, 880]), dBack: R.T([448, 740]), chest: R.T([592, 752]), chestF: R.T([708, 742]), rein: near.at.grip, dElbow: near.at.elbow, seat: R.T([560, 1000]), tail: [R.T(tail[4]), R.T(tail[7])], headAt: head(R, [625, 405], 88), miss: near.miss } };
  },
  frontRide(st) {
    const R = rig(st, [0, 0], 100, [chestW(0, 120, 60, 100, st)]), h = st.hands ?? R.T([-6, 143]), q = R.inv(h), T = [[-17, 74], [-40, 84], [-58, 100], [-62, 130], [-54, 180], [-52, 260], [52, 260], [54, 180], [62, 130], [58, 100], [40, 84], [17, 74]];
    const a = limbD(R, [-48, 112], [q[0] - 34, q[1] + 14], { pose: "grip", bend: 1, side: 1, ang: -8, who: "R", l: [0.82, 0.62] }), b = limbD(R, [48, 112], [q[0] + 38, q[1] - 2], { pose: "grip", bend: -1, side: -1, ang: 186, who: "L", l: [0.8, 0.66] });
    return { back: "", front: neckD(R, [[-13, 30], [-14, 78], [14, 78], [13, 30]]) + dark(R, T) + dark(R, [[-20, 62], [-24, 84], [0, 94], [24, 84], [20, 62], [0, 72]]), hands: b.svg + a.svg, at: { dNeck: R.T([0, 74]), handR: a.at, handL: b.at, hold: h, headAt: head(R, [0, 0], 0), miss: Math.max(a.miss, b.miss) } };
  },
  lift(st) {   // key-I4 px, bowed to her
    const R = rig(st, [475, 455], 165, [chestW(420, 660, 100, 165, st), leanW(330, 900, 300, st.lean ?? 0)]), T = [[446, 536], [392, 540], [326, 578], [280, 640], [246, 760], [206, 920], [160, 1070], [134, 1170, 1], [300, 1192], [482, 1172, 1], [476, 1000], [468, 850], [486, 740], [508, 650], [506, 590], [494, 540]], y = 1232;
    const L = limbD(R, [486, 628], st.take ?? [606, 756], { px: !!st.take, by: st.take ? "grip" : "wrist", pose: "cup", bend: 1, side: 1, who: "L" }), Rr = limbD(R, [326, 628], st.show ?? [214, 768], { px: !!st.show, pose: "reach", bend: 1, side: 1, ang: 122, who: "R", l: [0.6, 0.52] });
    const boot = (x) => form(R.P([[x - 24, y - 70], [x + 22, y - 70], [x + 24, y - 8], [x + 60, y + 14], [x + 66, y + 34], [x - 26, y + 34], [x - 30, y]]), M.blackL, { k: R.k, w: R.w, shade: M.blackD });
    return { back: "", front: boot(240) + boot(352) + neckD(R, [[448, 500], [440, 560], [496, 560], [496, 500]]) + dark(R, T, { inside: line(R.P([[432, 600], [420, 860], [418, 1180]]), R.w * 0.9) }) + L.svg + Rr.svg, hands: "", at: { dNeck: R.T([470, 545]), handL: L.at, handR: Rr.at, feet: R.T([300, 1266]), headAt: head(R, [475, 455], 34), miss: Math.max(L.miss, Rr.miss) } };
  },
  pull(st) {
    const ln = -10 * (st.lean ?? 0.6), R = rig(st, [0, 0], 100, [chestW(-10, 130, 60, 100, st), leanW(-20, 230, 150, ln)]), f = st.fists ?? R.T([49, 126]), S = R.P([[-34, 112], [16, 108]]), T = [[-22, 72], [-46, 86], [-62, 112], [-66, 150], [-60, 210], [-76, 300], [-96, 420], [60, 420], [48, 300], [34, 210], [36, 150], [36, 112], [20, 84], [6, 72]];
    const a = DH.limb(S[0], f, { k: R.k, lw: R.w, sleeve: "black", skin: "d", pose: "fist", by: "grip", bend: 1, side: 1, owner: "deacon.R", l: [0.9, 0.84] }), b = DH.limb(S[1], [f[0] - 0.06 * R.k, f[1] - 0.15 * R.k], { k: R.k, lw: R.w, sleeve: "black", skin: "d", pose: "fist", by: "grip", bend: 1, side: 1, owner: "deacon.L", l: [0.8, 0.78] });
    return { back: b.svg, front: neckD(R, [[-20, 30], [-24, 76], [8, 76], [4, 40]]) + dark(R, T, { inside: line(R.P([[10, 120], [14, 260], [20, 410]]), R.w * 0.9) }) + a.svg, hands: "", at: { dNeck: R.T([-8, 72]), fists: f, handR: a.at, handL: b.at, headAt: head(R, [0, 0], 72), miss: Math.max(a.miss, b.miss) } };
  },
  dragged(st) {
    const u = clamp(st.u ?? 0.5), R = rig(st, [0, 0], 100, [chestW(-40, 110, 60, 100, st)]), b = lerp(0.6, 1, ease(u)), C = [[-10, 64], [-52 * b, 112], [-124 * b, 176], [-205 * b, 258], [-268 * b, 352]].map((p) => p), f = st.fists ?? R.T([158, 58]);
    const body = sample(R.P(C), 6), w = (s) => (s < 0.12 ? lerp(0.3, 0.44, s / 0.12) : s < 0.45 ? lerp(0.44, 0.42, (s - 0.12) / 0.33) : lerp(0.42, 0.68, (s - 0.45) / 0.55)) * R.k;
    const a = DH.limb(R.T([-36, 118]), f, { k: R.k, lw: R.w, sleeve: "black", skin: "d", pose: "fist", by: "grip", bend: 1, side: 1, owner: "deacon.R" }), c = DH.limb(R.T([14, 92]), [f[0] - 0.1 * R.k, f[1] - 0.16 * R.k], { k: R.k, lw: R.w, sleeve: "black", skin: "d", pose: "fist", by: "grip", bend: 1, side: 1, owner: "deacon.L" });
    const ft = [[-250 * b, 372], [-294 * b, 340]].map(([x, y]) => form(R.P([[x - 34, y - 22], [x + 4, y - 26], [x + 12, y + 8], [x - 4, y + 34], [x - 40, y + 30], [x - 52, y + 4]]), M.blackL, { k: R.k, w: R.w, shade: M.blackD })).join("");
    return { back: c.svg, front: ft + neckD(R, [[-16, 30], [-30, 70], [2, 84], [8, 44]]) + uni([tubePts(body, w, undefined, { tip: false })], M.black, { k: R.k, w: R.w, shade: M.blackD, sh: [-0.03, -0.12], inside: line(body.filter((_, i) => i % 5 === 1), R.w * 0.8) }) + a.svg, hands: "", at: { dNeck: R.T([-14, 74]), fists: f, handR: a.at, handL: c.at, hips: R.T(C[2]), heels: R.T([C[4][0] - 20, C[4][1] + 20]), headAt: head(R, [0, 0], 70), miss: Math.max(a.miss, c.miss) } };
  },
  door(st) {   // key-I6 px, faces screen left
    const R = rig(st, [655, 440], 280, [chestW(820, 760, 150, 280, st)]), T = [[716, 560], [690, 620], [684, 760], [676, 940], [640, 1200], [606, 1440], [596, 1650, 1], [800, 1672], [1044, 1630, 1], [1010, 1400], [986, 1160], [968, 940], [950, 780], [926, 680], [880, 612], [800, 560]], arm = limbD(R, [868, 676], st.wrist ?? [622, 866], { px: !!st.wrist, pose: "fist", bend: -1, side: -1, ang: 182, open: [0.05, 0.2], who: "L" }), el = arm.at.elbow, wr = arm.at.wrist;
    const boot = (x) => form(R.P([[x - 34, 1640], [x + 40, 1640], [x + 42, 1760], [x - 40, 1790], [x - 92, 1794], [x - 94, 1772], [x - 38, 1740]]), M.blackL, { k: R.k, w: R.w, shade: M.blackD });
    return { back: "", front: boot(720) + boot(850) + dark(R, T, { sh: [0.06, -0.04], inside: line(R.P([[720, 640], [710, 1000], [668, 1640]]), R.w * 0.9) }) + dark(R, [[706, 520], [704, 580], [760, 600], [846, 584], [836, 520], [770, 540]]) + arm.arm, hands: arm.hand, at: { dNeck: R.T([760, 560]), coatA: [lerp(el[0], wr[0], 0.12), lerp(el[1], wr[1], 0.12) - 0.14 * R.k], coatB: [lerp(el[0], wr[0], 0.82), lerp(el[1], wr[1], 0.82) - 0.14 * R.k], handL: arm.at, elbow: el, headAt: head(R, [655, 440], -80), miss: arm.miss } };
  },
  heldBehind(st) {   // key-I8 px, moved to the plan's head place
    const W = st.warps ?? [], R = rig(st, [290, 520], 243.7, [chestW(270, 760, 120, 243, st), ...W]), R0 = rig(st, [290, 520], 243.7, W), sq = st.squeeze ?? 0, T = [[236, 610], [184, 660], [150, 740], [150, 830], [190, 900], [300, 940], [400, 900], [430, 800], [440, 700], [420, 650], [370, 626]];
    const wr = R0.T([436 + 3 * sq, 962 - 2 * sq]), near = DH.limb(R0.T([306, 892]), wr, { k: R.k, lw: R.w, sleeve: "black", skin: "d", pose: "grip", bend: 1, side: 1, ang: 14 + (st.rollDeg ?? 0), l: [0.34, 0.34], owner: "deacon.R", edge: true }), wf = R0.T([580 - 3 * sq, 1006]), far = DH.hand("flat", { x: wf[0], y: wf[1], ang: -88 + (st.rollDeg ?? 0), k: R.k, side: 1, skin: "d", owner: "deacon.L", cover: "his far arm comes round behind her" });
    return { back: "", front: dark(R, T) + dark(R, [[250, 580], [236, 640], [290, 672], [372, 660], [372, 600], [320, 620]]), arm: near.arm, hand: near.hand, farHand: far.svg, hands: "", at: { dNeck: R.T([310, 622]), dShN: R.T([190, 700]), dShF: R.T([420, 700]), dWaist: R.T([300, 900]), dBack: R.T([160, 800]), dWrist: near.at.wrist, dWristF: wf, handN: near.at, handF: far.at, headAt: head(R, [290, 520], 82), miss: near.miss } };
  },
};
function head(R, o, yaw) { const p = R.T(o); return { x: p[0], y: p[1], k: R.k, yaw, bodyYaw: yaw, roll: R.rot([o[0], o[1] + 0.2 * R.U]) * 0.8 }; }
export const STANDINS = Object.keys(SI);
export function standIn(pose, st) { const f = SI[pose]; if (!f) throw new Error(`dr-hug: no stand-in "${pose}" (have ${STANDINS.join(", ")})`); return f({ t: 0, seed: 5, breath: 0, ...st }); }

export function hug(mode, st = {}) {
  const t = st.t ?? 0, seed = st.seed ?? 1, V = DP.VIEWS[mode === "ride" ? "SIDE" : "LAST"].at, g = { ...V.g, ...(st.g ?? {}) }, d = { ...V.d, ...(st.d ?? {}) }, L = [], BD = st.body ?? standIn, put = (slot, svg = "") => L.push({ slot, svg });
  if (mode === "ride") {
    const a = st.bounce ?? 1, hb = (late) => { const q = horseBounce(t, late), r = bounce(t, a, late); return { x: r.x, y: a * q.dy, rot: a * q.tilt * 0.7, p: r.p }; }, bd = hb(0.1), bg = hb(0.2), D0 = BD("ride", { near: st.near, far: st.far, open: st.open, x: d.x + bd.x * d.k, y: d.y + bd.y * d.k, k: d.k, t, seed: 5, lean: bd.rot + (st.leanD ?? 0), flap: a * Math.sin(TAU * (t / CLOCK) - 1.4) * 0.8 }), ch = D0.at.chest, pat = (st.pat ?? 0) * 0.05 * d.k * Math.sin(t * 4.2);
    const G = gudrunBody("rideBack", { x: g.x + bg.x * g.k, y: g.y + bg.y * g.k, k: g.k, t, seed, gust: st.gust ?? 0.6, lean: (st.lean ?? 0) + bg.rot * 1.3, breath: st.breath ?? 1, headRoll: st.headRoll ?? -9, armR: { grip: [ch[0] + pat, ch[1] + pat * 0.5], pose: "flat", ang: -7 } });
    // the far hand comes round the front edge of his chest: blue cuff behind it, the fingers on the cloth
    const cf = D0.at.chestF, k = g.k, wf = [cf[0] + 0.05 * k, cf[1] + 0.02 * k], fh = DH.hand("flat", { x: wf[0], y: wf[1], ang: 188, k, side: -1, skin: "g", owner: "gudrun.L", cover: "her far arm is behind him" }), cu = DH.arm([cf[0] - 0.75 * k, cf[1] + 0.16 * k], [cf[0] + 0.0 * k, cf[1] + 0.02 * k], { k, sleeve: "wool", l: [0.42, 0.42], bend: -1 });
    const bulge = form([[cf[0] - 0.2 * k, cf[1] - 0.12 * k], [cf[0] + 0.04 * k, cf[1] - 0.13 * k], [cf[0] + 0.125 * k, cf[1] - 0.02 * k], [cf[0] + 0.05 * k, cf[1] + 0.14 * k], [cf[0] - 0.2 * k, cf[1] + 0.15 * k]], M.dress, { k, shade: M.dressD });
    put("gudrun.headBack"); put("gudrun.coatBack", G.parts.coatBack); put("gudrun.dress", G.parts.dress); put("deacon.headBack"); put("deacon.back", D0.back + bulge); put("deacon.body", D0.front); put("gudrun.farHand", fh.svg); put("deacon.nearArm", D0.arm ?? D0.hands ?? ""); put("deacon.headFront"); put("gudrun.nearArm", G.parts.handR + G.parts.armR); put("gudrun.collar", G.parts.collar); put("gudrun.headFront");
    const at = { ...D0.at, handN: G.at.handR, handF: fh.at, hold: [(ch[0] + fh.at.grip[0]) / 2, (ch[1] + fh.at.grip[1]) / 2], scaleD: d.k, clock: bd.p, gCoat: G.at.coat, gShR: G.at.shR, miss: G.at.missR, seatG: G.at.seat };
    return { layers: L, at, headG: { ...G.at.headAt, yaw: g.yaw }, headD: { ...D0.at.headAt, yaw: d.yaw } };
  }
  const u = clamp(st.drag ?? 0), W = u > 0 ? [tipBack(u)] : [], sq = st.squeeze ?? 0.5 + 0.5 * Math.sin(TAU * t / 3.6), deg = -32 * ease(u ** 1.2), G = gudrunBody("held", { ...g, x: g.x, y: g.y, t, seed, breath: st.breath ?? 1, warps: W, armL: st.armL ?? (u > 0 ? undefined : { tip: [V.handG.x + 0.12 * g.k, V.handG.y - 0.1 * g.k + 0.02 * g.k * Math.sin(t * 5)], pose: "reach" }) });
  const c = DC.redCoat("shared", { ...g, t, seed, gust: st.gust ?? 0.4, len: st.len, warps: W }), D1 = BD("heldBehind", { ...d, t, squeeze: sq, warps: W, rollDeg: deg });
  put("gudrun.headBack"); put("gudrun.farArm", G.back); put("coat.back", c.back); put("deacon.headBack"); put("deacon.body", D1.front); put("deacon.headFront"); put("gudrun.dress", G.parts.torso); put("coat.panels", c.panels); put("coat.fur", c.nearFur); put("coat.lapel", c.lapel); put("gudrun.headFront"); put("deacon.farHand", D1.farHand ?? ""); put("coat.hole", c.front); put("deacon.nearArm", D1.arm ?? ""); put("deacon.nearHand", D1.hand ?? D1.hands ?? "");
  const hp = D1.at.handN.grip, hf = D1.at.handF.grip;
  return { layers: L, at: { ...D1.at, hole: c.at.hole, belt: c.at.belt, cheek: [D1.at.headAt.x + 0.4 * d.k, D1.at.headAt.y + 0.22 * d.k], handL: G.at.handL, hold: [(hp[0] + hf[0]) / 2, (hp[1] + hf[1]) / 2], scaleD: d.k, miss: D1.at.miss }, headG: { ...G.at.headAt, yaw: g.yaw }, headD: { ...D1.at.headAt, yaw: d.yaw, roll: D1.at.headAt.roll + (st.headRoll ?? 6) } };
}
export function stack(H, o = {}) {
  const f = { "gudrun.headBack": o.g?.back, "gudrun.headFront": o.g?.front, "deacon.headBack": o.d?.back, "deacon.headFront": o.d?.front }; for (const q in o) if (q.includes(".")) f[q] = o[q];
  return H.layers.map((l) => f[l.slot] ?? l.svg).join("");
}
// a plain oval for him until the real head is there
export const oval = (h) => { const a = (h.roll ?? 0) * Math.PI / 180, r = ([x, y]) => [h.x + (x * Math.cos(a) - y * Math.sin(a)) * h.k, h.y + (x * Math.sin(a) + y * Math.cos(a)) * h.k], sg = h.yaw < 0 ? -1 : 1, prof = Math.abs(h.yaw) > 50 ? 1 : 0, face = [[-0.3, -0.36], [0, -0.5], [0.28, -0.42], [0.36, -0.12], [0.36 + 0.1 * prof, 0.08], [0.34, 0.24], [0.2, 0.5], [-0.05, 0.44], [-0.3, 0.2], [-0.38, -0.1]].map(([x, y]) => r([x * sg, y])), hair = [[-0.34, -0.36], [0, -0.55], [0.3, -0.45], [0.1, -0.3], [0.0, 0.0], [-0.06, 0.4], [-0.4, 0.5], [-0.44, 0.0]].map(([x, y]) => r([x * sg, y])); return { back: "", front: form(face, M.dead, { k: h.k, shade: M.deadS }) + form(hair, M.wet, { k: h.k, shade: E.ink }) }; };

// The Deacon of Dark River: GUDRUN'S BODY in every pose of the film, dress, coat and torn sleeve included (D2, 22 Dec 2026). Truth: key-I1 (ride), I4 (at the grave), I6 (door), I8 (held).
// ============================== USAGE ==============================
//   import { gudrunBody, POSES, person } from "./dr-gudrun.mjs";   DR.mood() + DR.resetIds() first.
//   const b = gudrunBody(pose, { x, y (HEAD CENTRE wanted: the plan's anchor), k, t, seed, ... }) -> { back, front, hands, at, parts: { armR, handR, armL, handL, coatBack, coatFront } }
//     DRAW: head.back, b.back, b.front, head.front, b.hands.   Head: gudrunHead({ ...b.at.headAt, expr, ... }) (x, y, k, yaw, roll, bodyYaw are in headAt; the head rides on the body, never on the plan's number).
//     person(pose, st, headOptions) -> { svg, b, h } does exactly that.
//   st for every pose: lean deg (+ = clockwise on screen), twist -1..1, sh 0..1 (shoulders up), breath (1; 0 = off), sway (cloth hems, from your own lag), wind / gust 0..1, headYaw (default = the plan's)
//     armR, armL (HER own right / left): { wrist | grip | tip: [x, y] screen px, pose, to, u, ang (deg on screen), turn, bend, elbow: [x, y] (screen px: lets the elbow travel through a straight arm instead of flipping), sleeve, hide: true }. Left out = the pose's own rest place. The wrist is clamped softly to her reach (b.at.missR / missL px).
//     hem = y of the skirt's hem in hh below the head centre (standing poses; plan feet = (feet - y) / k)
//   HER RIGHT ARM: "coat" sleeve in the ride (1-11), TORN from pull on. HER LEFT: blue wool; the good red sleeve in slipOn / tug / front / held.
//   POSES
//     rideBack  1, 9B, 10A   key-I1, profile right, behind him; armR = red round his chest, armL is behind him (use dr-hug.mjs)
//     rideBust  4            front 3/4, coat collar; armL up to the hat: give armL { grip } = hatHand; arm in front, hand in hands (draw him between them)
//     faceBust  6, 8         shoulders, fur collar, arms going forward round him
//     lifted    11           key-I4, he holds her right hand: armR { grip } = his hand. The coat hangs from her right shoulder
//     pull      12           medium 3/4 right: armR { wrist } dragged back by the coat, armL { tip } = the rope. at.coatB = where redCoat("band").b goes; band.back BEFORE her, band.front AFTER b.front: until it tears her arm is inside the band. Give fists: [x, y] and the same tear 0..1: from 0.78 on the arm springs free in its red sleeve
//     fallBack  13B          u 0 standing .. 1 sitting in the snow, faces screen left, falls to the right. flip: true = the other way
//     ground    14           sits, front, both hands behind her in the snow; breathing hard: at.mouthBreath
//     kneelSide 15           kneels, front 3/4, hands in her lap
//     bolt      16A          from 3/4 behind, both hands push the bolt: armR / armL { grip }
//     doorLean  17           key-I6, profile right, forehead and right hand on the wood; wall = x px of the wood; tug: [x, y] = where the sister's fist pulls the skirt (folds run from it)
//     listen    19           bust, faces screen left, right hand flat on the planks; wall = x px
//     hold      18C, 20      front 3/4 right, right hand on the bolt: armR { grip }; lift 0..1 = the bolt goes up
//     crouchLift 21B         crouched, both arms down to the coat: armR / armL { grip }
//     slipOn    21C          u 0 coat over her shoulders, open .. 0.5 left arm through the sleeve .. 1 shut, right hand inside at the collar
//     tug       23           worn, tight 0..1, pulls at the collar with both hands; tug 0..1 = how hard this pull is
//     front     24           worn; armL free (red sleeve). at.hole, at.rim, at.rimAng for the hand that comes out
//     held      25           key-I8, profile right, left arm stretched far out: armL { tip }. The coat is NOT drawn (redCoat "shared"; dr-hug.mjs does all of it)
//     draggedBack 25         held, tipped to the left: u 0..1 (dr-hug.mjs: drag)
//   at: neck, headAt, shL, shR, handL, handR ({ wrist, tip, thumb, grip, elbow }), waist, chest, hem + what is named above
import * as DR from "../../legend-dr-look.mjs";
import * as DH from "./dr-hands.mjs";
import * as DC from "./dr-coat.mjs";
import { gudrunHead } from "./dr-heads.mjs";
import { logLeg } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp } = DR, { path, line, form, uni, fur, zig, dots, stroke, mixc, ease, sample, tubePts } = DH, { rig, leanW, chestW, mesh, panel, belt, redCoat, ss, lobe } = DC;
const D = Math.PI / 180, TAU = Math.PI * 2, over = (u, a = 0.08) => ease(u) + a * Math.sin(Math.PI * clamp((u - 0.55) / 0.45));
const mixL = (A, B, u) => A.map((p, i) => [lerp(p[0], B[i][0], u), lerp(p[1], B[i][1], u)]);

// one of her arms. d = the pose's own (typed points), o = the scene's wish (screen px)
function A(R, S, d, o = {}, who = "R") {
  if (o.hide || d.hide) return { arm: "", hand: "", svg: "", at: { wrist: R.T(d.to), tip: R.T(d.to), thumb: R.T(d.to), grip: R.T(d.to), elbow: R.T(S), shoulder: R.T(S) }, miss: 0 };
  const by = o.grip ? "grip" : o.tip ? "tip" : o.wrist ? "wrist" : d.by ?? "wrist", to = o.grip ?? o.tip ?? o.wrist ?? R.T(d.to), ang = o.ang ?? (d.ang === undefined ? undefined : R.f > 0 ? d.ang + R.st.lean0 : 180 - d.ang - R.st.lean0);
  return DH.limb(R.T(S), to, { k: R.k, lw: R.w, sleeve: o.sleeve ?? d.sleeve ?? "wool", pose: o.pose ?? d.pose ?? "rest", to: o.to, u: o.u, bend: (o.bend ?? d.bend ?? 1) * (o.bend !== undefined ? 1 : R.f), side: (o.side ?? d.side ?? 1) * (o.side !== undefined ? 1 : R.f), ang, turn: o.turn ?? d.turn, by, l: o.l ?? d.l, open: d.open, size: d.size, sag: d.sag, owner: "gudrun." + who, edge: d.edge, fore: o.fore ?? d.fore, bendMax: o.bendMax ?? d.bendMax, elbow: o.elbow, holding: o.holding, cover: d.cover, holds: o.holds, touch: o.touch });
}
const neck = (R, P, sh) => form(R.P(P), M.skin, { k: R.k, w: R.w, shade: M.skinS, sh: [0, 0], inside: `<path d="${path(R.P(sh))}" fill="${M.skinS}" opacity="0.75"/>` });
// blue wool torso with the cream knitted neck. c = [top edge, bottom edge] of the collar band; rows = lines of the zigzag yoke
function torso(R, P, c, rows, o = {}) {
  const ins = rows.map((L, i) => zig(R.P(L), o.n?.[i] ?? 7, 0.034 * R.k, 0.036 * R.k, M.dressPat)).join("") + (o.lines ?? []).map((L) => line(R.P(L), R.w * 0.7, { b: 0.6 })).join("");
  const band = [...c[0], ...c[1].slice().reverse()].map((p, i, a) => (i === 0 || i === c[0].length - 1 || i === c[0].length || i === a.length - 1 ? [...p, 1] : p)), m = c[0].map((p, i) => [(p[0] + c[1][i][0]) / 2, (p[1] + c[1][i][1]) / 2]);
  return form(R.P(P), M.dress, { k: R.k, w: R.w, shade: M.dressD, sh: o.sh ?? [-0.07, -0.03], so: 0.9, inside: ins, ink: o.ink }) + form(R.P(band), M.dressPat, { k: R.k, w: R.w * 0.85, shade: M.linenD, so: 0.6, sh: [-0.02, -0.02], inside: zig(R.P(m), o.nc ?? 6, 0.03 * R.k, 0.03 * R.k, M.dress) });
}
const boots = (R, L, o = {}) => L.map(([x, y, dir = 1, a = 0], i) => { const f = ([p, q]) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [x + (p * c - q * s) * dir, y + p * s + q * c]; }, P = [[-13, -34], [13, -34], [13, -4], [30, 8], [35, 20], [30, 26], [-14, 26], [-17, 10]].map(f); logLeg({ owner: "gudrun." + (i ? "L" : "R"), fig: "gudrun", hip: R.T([x, y - 2.6 * R.U]), knee: R.T([x + 0.06 * R.U * dir, y - 1.25 * R.U]), ankle: R.T([x, y]), heel: R.T(f([-14, 22])), toe: R.T(f([33, 22])), k: 1, headH: R.k * 0.8, fwd: [dir * R.f * (o.fwd ?? 0.6), 0], planted: o.planted ?? true, pelvis: R.T([o.px ?? x, y - 2.7 * R.U]) }); return form(R.P(P), M.wood, { k: R.k, w: R.w, shade: M.woodD, so: 0.9 }); }).join("");

// ---------- the front 3/4 figure (hh x 100, head centre at 0,0)
const FT = [[-20, 66], [-40, 75], [-58, 90], [-62, 114], [-52, 148], [-38, 178], [38, 178], [52, 148], [62, 114], [58, 90], [40, 75], [20, 66]], FC = [[[-17, 57], [0, 65], [17, 57]], [[-22, 72], [0, 82], [22, 72]]], FR = [[[-46, 84], [-20, 96], [20, 96], [46, 84]], [[-58, 100], [-22, 114], [22, 114], [58, 100]]];
const FN = [[-13, 20], [-13, 56], [-20, 72], [0, 80], [20, 72], [13, 56], [13, 20]], FNS = [[-20, 30], [20, 30], [16, 58], [0, 66], [-16, 54]], SR = [-47, 103], SL = [47, 103];
function front(R, o = {}) {
  const b = o.belt === false ? "" : belt(R, [[-39, 172], [0, 178], [39, 172]], 0.075, 0.5), L = o.skirt ?? [[[-38, 178], [-60, 232], [-86, 330], [-108, o.hem ?? 480]], [[38, 178], [60, 232], [86, 330], [108, o.hem ?? 480]]], F = mesh(R, L[0], L[1], { bow: o.bow ?? 0.12, wave: (s, v) => [(R.st.sway ?? 0) * 0.02 * s * s + 0.012 * s * s * Math.sin(TAU * (R.st.t ?? 0) / 4.1), 0.02 * s ** 3 * Math.sin(v * TAU * 2.3 + 1)] });
  const sk = panel(R, F, { cloth: "dress", n: o.n ?? 11, folds: o.folds ?? [[0.2, 0.14, 0.1, 0.02], [0.42, 0.36, 0.07, 0.04], [0.62, 0.62, 0.1, 0.03], [0.82, 0.86, 0.08, 0.06]], border: o.border, ink: [0, 28] });
  return { torso: neck(R, FN, FNS) + torso(R, FT, FC, FR), skirt: sk, belt: b, F };
}
const FW = (st, o = {}) => [chestW(0, 112, 62, 100, st), leanW(o.px ?? 0, o.py ?? 178, o.h ?? 90, (st.lean ?? 0) + 0.5 * Math.sin(TAU * (st.t ?? 0) / 3.4 + (st.seed ?? 1)) * (st.breath ?? 1))];
const setup = (st, org, U, warps, yaw) => { const R = rig({ ...st, lean0: 0 }, org, U, warps), h = R.T(org), r = R.rot([org[0], org[1] + 0.2 * U]), n = (st.headYaw ?? yaw) * (st.flip ? -1 : 1); return [R, { x: h[0], y: h[1], k: st.k, yaw: n, roll: r * 0.8 + (st.headRoll ?? 0), bodyYaw: yaw * (st.flip ? -1 : 1) }]; };
const done = (R, headAt, Bk, F, H, a, at = {}, parts = {}) => ({ back: Bk, front: F, hands: H, parts: { armR: a.R?.arm ?? "", handR: a.R?.hand ?? "", armL: a.L?.arm ?? "", handL: a.L?.hand ?? "", ...parts }, at: { headAt, neck: R.T(at.neck ?? [0, 66]), waist: R.T(at.waist ?? [0, 178]), chest: R.T(at.chest ?? [0, 115]), hem: R.T(at.hem ?? [0, 480]), shR: a.R?.at.shoulder, shL: a.L?.at.shoulder, handR: a.R?.at, handL: a.L?.at, missR: a.R?.miss ?? 0, missL: a.L?.miss ?? 0, ...(at.px ?? {}) } });
const T4 = [[-36, 180], [-30, 178]];

const B = {
  rideBack(st) {   // key-I1 px
    const w = [chestW(400, 700, 110, 193, st), leanW(380, 860, 200, st.lean ?? 0)], [R, h] = setup(st, [425, 492], 193, w, 78), c = redCoat("flying", { ...st, warps: w });
    const seat = [[338, 850], [452, 860], [486, 930], [470, 1010], [360, 1090], [230, 1150], [110, 1150], [150, 1060], [226, 968], [292, 906]], sk = form(R.P(seat), M.dress, { k: R.k, w: R.w, shade: M.dressD, sh: [-0.05, -0.12], so: 0.9, inside: line(R.P([[372, 866], [330, 950], [240, 1050], [170, 1120]]), R.w * 0.9, { b: 0.1 }) + line(R.P([[410, 872], [390, 960], [320, 1050], [250, 1110]]), R.w * 0.8, { b: 0.2 }) + `<path d="${path(R.P([[430, 880], [440, 960], [380, 1050], [280, 1120], [400, 1080], [480, 960]]))}" fill="${M.dressD}" opacity="0.8"/>` });
    const T = neck(R, [[388, 520], [386, 566], [380, 600], [458, 612], [450, 566], [456, 540]], [[380, 530], [470, 530], [456, 590], [420, 580]]) + torso(R, [[384, 588], [462, 598], [486, 670], [490, 770], [456, 858], [340, 846], [356, 760], [366, 680]], [[[383, 562], [420, 578], [460, 578]], [[378, 592], [420, 610], [466, 610]]], [[[372, 640], [430, 652], [484, 648]], [[366, 668], [430, 682], [488, 678]]], { n: [6, 6] }) + belt(R, [[336, 838], [395, 852], [458, 852]], 0.08, 0.42);
    const arm = A(R, [366, 700], { to: [548, 762], sleeve: "coat", pose: "flat", bend: 1, side: 1, open: [0.12, 0.3], l: [0.8, 0.72] }, st.armR, "R");
    return done(R, h, c.back, sk + T + c.collar, arm.hand + arm.arm, { R: arm }, { neck: [420, 590], waist: [400, 850], chest: [430, 700], hem: [160, 1130], px: { coat: c.at, shLfar: R.T([452, 668]), seat: R.T([300, 1010]) } }, { coatBack: c.back, collar: c.collar, dress: sk + T });
  },
  rideBust(st, face) {
    const w = FW(st), [R, h] = setup(st, [0, 0], 100, w, face ? 26 : 20), f = front(R, { hem: 330, border: false }), c = redCoat("flying", { ...st, x: st.x - 0.18 * st.k, y: st.y + 0.12 * st.k }), k = R.k;
    const L = A(R, SL, face ? { to: [104, 186], pose: "rest", bend: 1, sleeve: "wool", cover: "off the frame round his chest" } : { to: [84, -30], by: "grip", pose: "press", bend: 1, side: -1, sleeve: "wool", ang: 200, bendMax: 52 }, st.armL, "L"), Ra = A(R, SR, { to: [34, 206], pose: "flat", bend: 1, side: -1, sleeve: "coat", l: [0.78, 0.8], cover: "round his chest" }, st.armR, "R");
    const cap = form(R.P([[-26, 68], [-54, 78], [-72, 98], [-74, 140], [-64, 200], [-70, 300], [-40, 320], [-34, 220], [-26, 150], [-20, 100]]), M.coat, { k, w: R.w, shade: M.coatD, so: 0.85, inside: line(R.P([[-50, 130], [-46, 200], [-56, 300]]), R.w * 0.9, { col: mixc(M.coatD, E.ink, 0.55) }) }), edge = fur(R.P([[-24, 118], [-30, 170], [-38, 230], [-42, 322]]), 0.12 * k, { k, seed: 121, n: 12, flecks: 11, w: R.w * 0.85 });
    const col = fur(R.P([[-30, 134], [-52, 116], [-60, 88], [-44, 60]]), 0.155 * k, { k, seed: 123, n: 8, flecks: 7, w: R.w * 0.9, round: 0.5 }), colB = fur(R.P([[-46, 66], [-22, 54], [18, 54], [44, 66], [60, 88]]), 0.13 * k, { k, seed: 125, n: 10, flecks: 9, w: R.w * 0.9, round: 0.6 });
    const armIn = L.arm; return done(R, h, c.back + colB + (face ? "" : armIn), f.skirt + f.torso + f.belt + cap + edge + (face ? L.hand + L.arm : "") + Ra.hand + Ra.arm + col, face ? "" : L.hand, { R: Ra, L }, {}, { coatBack: c.back });
  },
  faceBust: (st) => B.rideBust(st, true),
  lifted(st) {   // key-I4 px; her right arm (screen left) is in his hand and in the red sleeve, the coat hangs from that shoulder
    const w = [chestW(850, 690, 90, 138, st), leanW(835, 760, 130, (st.lean ?? 0) + 0.5 * Math.sin(TAU * (st.t ?? 0) / 3.4))], [R, h] = setup(st, [905, 536], 138, w, -34), k = R.k, hem = 1205 + ((st.hem ?? 4.85) - 4.85) * 138, sw = (st.sway ?? 0) * 0.03;
    const F = mesh(R, [[786, 748], [742, 830], [682, 960], [630, 1090], [598, hem - 8]], [[886, 762], [928, 860], [944, 1010], [940, hem + 14]], { bow: 0.14, wave: (s) => [sw * s * s, 0] }), sk = panel(R, F, { cloth: "dress", n: 11, folds: [[0.2, 0.16, 0.1, 0.02], [0.45, 0.4, 0.08, 0.05], [0.68, 0.68, 0.32, 0.04]] });
    const CF = mesh(R, [[800, 640], [742, 720], [668, 850], [610, 990], [590, 1120]], [[850, 640], [840, 760], [800, 900], [770, 1040], [764, 1168]], { bow: 0.1, wave: (s, v) => [sw * 1.6 * s * s + 0.02 * s * s * Math.sin(TAU * (st.t ?? 0) / 2.7), 0.03 * s ** 3 * Math.sin(v * 12)] });
    const T = neck(R, [[874, 560], [872, 612], [864, 632], [920, 640], [916, 610], [920, 570]], [[868, 580], [926, 580], [914, 622], [884, 616]]) + torso(R, [[872, 624], [832, 632], [806, 652], [792, 700], [786, 752], [888, 766], [908, 728], [930, 690], [940, 662], [922, 638]], [[[870, 610], [893, 620], [920, 616]], [[862, 632], [890, 644], [922, 638]]], [[[826, 654], [880, 668], [930, 660]], [[806, 676], [870, 692], [930, 684]]], { n: [7, 8] }) + belt(R, [[785, 744], [834, 758], [889, 760]], 0.085, 0.4);
    const Ra = A(R, [818, 664], { to: [640, 742], sleeve: "coat", pose: "fist", bend: -1, side: 1, by: "grip", l: [0.74, 0.7] }, st.armR, "R"), L = A(R, [922, 672], { to: [962, 886], sleeve: "wool", pose: "rest", bend: -1, side: 1, turn: 6 }, st.armL, "L");
    const col = fur(R.P([[858, 706], [826, 678], [822, 640], [852, 612]]), 0.15 * k, { k, seed: 131, n: 7, flecks: 6, w: R.w * 0.9 });
    const empty = [[782, 700], [716, 860], [700, 980]], sl = uni([tubePts(sample(R.P(empty), 5), (s) => lerp(0.18, 0.2, s) * k, undefined, { tip: false })], M.coat, { k, w: R.w, shade: M.coatD, sh: [-0.05, -0.02], so: 0.9 }) + fur(R.P([[672, 976], [700, 984], [728, 978]]), 0.09 * k, { k, seed: 133, n: 4, flecks: 3, w: R.w * 0.85 });
    const y0 = hem + 34, coat = panel(R, CF, { n: 6, furHem: 0.15, furR: 0.12, nE: 20, seed: 135, folds: [[0.3, 0.24, 0.16, 0.08], [0.66, 0.6, 0.1, 0.15]] }) + sl;
    return done(R, h, coat, boots(R, [[700, y0, -1], [772, y0 + 8, -1]].map(([x, y, d]) => [x, y, d]), { px: 770 }).replace(/^/, "") + sk + T + (st.armL?.front ? "" : L.hand + L.arm) + Ra.arm + col, Ra.hand + (st.armL?.front ? L.hand + L.arm : ""), { R: Ra, L }, { neck: [892, 632], waist: [836, 756], chest: [866, 690], hem: [770, hem] }, { coatBack: coat });
  },
  pull(st) {   // 3/4 right, her weight goes to the rope
    const w = FW(st, { px: -6 }), [R, h] = setup(st, [0, 0], 100, w, 62), sway = (st.sway ?? 0) * 0.03;
    const F = mesh(R, [[-52, 178], [-86, 240], [-130, 340], [-160, 470]], [[26, 180], [44, 240], [58, 340], [66, 470]], { bow: 0.12, wave: (s) => [sway * s * s, 0] }), sk = panel(R, F, { cloth: "dress", n: 10, folds: [[0.3, 0.12, 0.1, 0.02], [0.5, 0.36, 0.09, 0.03], [0.74, 0.66, 0.1, 0.04]] });
    const T = neck(R, [[-26, 20], [-26, 56], [-36, 76], [6, 78], [2, 56], [6, 30]], [[-30, 30], [10, 30], [0, 62], [-20, 60]]) + torso(R, [[-34, 68], [-56, 78], [-70, 98], [-70, 126], [-58, 154], [-52, 180], [26, 184], [36, 152], [42, 122], [38, 94], [22, 78], [6, 70]], [[[-31, 58], [-14, 66], [5, 60]], [[-37, 74], [-14, 84], [9, 76]]], [[[-60, 88], [-24, 100], [30, 92]], [[-70, 106], [-26, 118], [38, 110]]], { n: [8, 9], lines: [[[-40, 176], [-30, 150], [-34, 124]], [[6, 178], [14, 150], [30, 126]]] }) + belt(R, [[-53, 174], [-12, 182], [27, 178]], 0.075, 0.62);
    const L = A(R, [30, 100], { to: [106, 44], by: "tip", sleeve: "wool", pose: "reach", bend: 1, side: 1 }, st.armL, "L"), tr = clamp(st.tear ?? 0), fr = ss(0.78, 1, tr), S0 = R.T([-52, 108]), fi = st.fists ?? R.T([-146, 116]), ds = Math.hypot(fi[0] - S0[0], fi[1] - S0[1]) || 1, rc = Math.min(1.05 * R.k, ds * 0.62), W1 = [S0[0] + (fi[0] - S0[0]) / ds * rc, S0[1] + (fi[1] - S0[1]) / ds * rc], W2 = R.T([-104, 168]);
    const Ra = A(R, [-52, 108], { to: [-104, 168], sleeve: "torn", pose: "open", bend: -1, side: -1 }, { wrist: DC.mid(W1, W2, over(fr)), l: [lerp(rc / R.k * 0.54, 0.92, fr), lerp(rc / R.k * 0.5, 0.84, fr)], fore: fr < 1 ? 0.6 : 1, pose: "fist", to: "open", u: fr, ...(st.armR ?? {}) }, "R");
    return done(R, h, L.hand + L.arm, sk + T + Ra.hand + Ra.arm, "", { R: Ra, L }, { neck: [-14, 72], waist: [-12, 178], px: { coatB: R.T([-68, 112]) } });
  },
  fallBack(st) {   // drawn facing right and flipped: she faces left (him) and goes down to the right
    const u = clamp(st.u ?? 0), v = ease(u), fl = !(st.flip ?? false), dn = 235 * ease(u ** 1.35), bk = 78 * v, tilt = -34 * Math.sin(Math.PI * clamp(u * 0.9)) - 10 * v, s2 = { ...st, flip: fl, lean: 0 };
    const w = [chestW(-10, 112, 62, 100, st), ([x, y]) => { const a = tilt * D * ss(230, 60, y), dx = x + 14, dy = y - 178, c = Math.cos(a), s = Math.sin(a); return [-14 + dx * c - dy * s - bk * ss(420, 200, y), 178 + dx * s + dy * c + dn * ss(470, 200, y)]; }], [R, h] = setup(s2, [0, 0], 100, w, 60), wp = (p) => w.reduce((q, g) => g(q), p), wA = wp([-54, 180]), wB = wp([28, 182]);
    const F = mesh(rig({ ...s2, lean0: 0 }), mixL([[-54, 178], [-84, 250], [-110, 350], [-126, 470]], [[-136, 400], [-160, 440], [-150, 474], [-90, 486]], v).map((p, i) => (i ? p : wA)), mixL([[28, 180], [46, 250], [60, 350], [70, 470]], [[-50, 398], [24, 372], [96, 400], [128, 478]], v).map((p, i) => (i ? p : wB)), { bow: 0.06, wave: (s, q) => [0, 0.03 * Math.sin(Math.PI * u) * s * Math.sin(q * 7 + u * 9)] }), Rs = rig({ ...s2, lean0: 0 });
    const ft = boots(Rs, [[lerp(-4, 128, v), lerp(478, 470, v), 1, -48 * v], [lerp(36, 156, v), lerp(484, 484, v), 1, -40 * v]], { px: -20, planted: u < 0.05 }), sk = panel(Rs, F, { cloth: "dress", n: 10, folds: [[0.3, 0.2, 0.12, 0.05], [0.62, 0.55, 0.1, 0.08]] });
    const T = neck(R, [[-26, 20], [-26, 56], [-36, 76], [6, 78], [2, 56], [6, 30]], [[-30, 30], [10, 30], [0, 62], [-20, 60]]) + torso(R, [[-34, 68], [-56, 78], [-70, 98], [-70, 126], [-58, 154], [-54, 188], [28, 192], [36, 152], [42, 122], [38, 94], [22, 78], [6, 70]], [[[-31, 58], [-14, 66], [5, 60]], [[-37, 74], [-14, 84], [9, 76]]], [[[-60, 88], [-24, 100], [30, 92]], [[-70, 106], [-26, 118], [38, 110]]], { n: [8, 9] }) + belt(R, [[-55, 178], [-12, 186], [28, 182]], 0.075, 0.62);
    // she faces screen left: her LEFT arm is the near one; the right (red, torn) reaches after the coat, then both go back to catch her
    const c1 = ss(0.45, 0.95, u), near = A(R, [-46, 108], { to: [lerp(-74, -98, c1), lerp(210, 168 + 40, c1)], sleeve: "wool", pose: "open", bend: 1, side: -1 }, { to: "flat", u: ss(0.4, 0.8, u), ...(st.armL ?? {}) }, "L"), far = A(R, [22, 100], { to: [lerp(104, 92, u), lerp(82, 60, u)], sleeve: "torn", pose: "open", bend: 1, side: 1 }, st.armR, "R");
    return done(R, h, far.hand + far.arm, ft + sk + T + near.hand + near.arm, "", { R: far, L: near }, { neck: [-14, 72], waist: [-12, 184], hem: [0, 470] });
  },
  ground(st) {
    const pant = (st.pant ?? 1) * 0.5 * (1 + Math.sin(TAU * (st.t ?? 0) / 1.25)), w = FW({ ...st, sh: (st.sh ?? 0.25) + 0.35 * pant, lean: st.lean ?? 0 }), [R, h] = setup(st, [0, 0], 100, w, 10), R0 = rig({ ...st, lean0: 0 });
    const kneeUp = [[-38, 178], [-74, 194], [-118, 226], [-150, 270], [-172, 312, 1], [-110, 326], [-30, 330], [60, 330], [130, 322], [176, 308, 1], [152, 262], [112, 214], [70, 190], [38, 178]], sk = form(R0.P(kneeUp), M.dress, { k: R.k, w: R.w, shade: M.dressD, so: 0.9, sh: [-0.06, -0.1], inside: `<path d="${path(R0.P([[-10, 200], [40, 206], [70, 250], [60, 330], [0, 330], [10, 260]]))}" fill="${M.dressD}" opacity="0.8"/>` + dots(R0.P([[-168, 296], [-60, 312], [60, 312], [170, 292]]), 26, 0.05 * R.k, M.dressPat) + zig(R0.P([[-158, 280], [-60, 296], [60, 296], [158, 276]]), 18, 0.045 * R.k, 0.036 * R.k, M.dressPat) + line(R0.P([[-24, 186], [-62, 222], [-104, 280]]), R.w * 0.9) + line(R0.P([[20, 188], [66, 220], [100, 276]]), R.w * 0.9) + line(R0.P([[-2, 190], [-14, 236], [-4, 280]]), R.w * 0.7) });
    const f = front(R), a = A(R, SR, { to: [-146, 238], sleeve: "torn", pose: "flat", bend: 1, side: 1, ang: 122 }, st.armR, "R"), l = A(R, SL, { to: [146, 236], sleeve: "wool", pose: "flat", bend: -1, side: -1, ang: 58 }, st.armL, "L");
    return done(R, h, a.hand + a.arm + l.hand + l.arm, sk + f.torso + f.belt, "", { R: a, L: l }, { hem: [0, 330], px: { mouthBreath: pant } });
  },
  kneelSide(st) {
    const w = FW(st), [R, h] = setup(st, [0, 0], 100, w, 24), R0 = rig({ ...st, lean0: 0 }), f = front(R);
    const P = [[-38, 178], [-66, 206], [-88, 250], [-96, 300], [-110, 344, 1], [-40, 360], [50, 360], [120, 340, 1], [112, 288], [92, 236], [66, 200], [38, 178]], sk = form(R0.P(P), M.dress, { k: R.k, w: R.w, shade: M.dressD, so: 0.9, sh: [-0.06, -0.06], inside: `<path d="${path(R0.P([[4, 190], [26, 240], [20, 360], [60, 360], [66, 250], [36, 190]]))}" fill="${M.dressD}" opacity="0.8"/>` + dots(R0.P([[-106, 326], [-30, 342], [50, 342], [118, 322]]), 18, 0.05 * R.k, M.dressPat) + zig(R0.P([[-104, 308], [-30, 324], [50, 324], [116, 304]]), 13, 0.045 * R.k, 0.036 * R.k, M.dressPat) + line(R0.P([[-22, 186], [-50, 230], [-60, 296]]), R.w * 0.9) + line(R0.P([[24, 188], [56, 226], [76, 290]]), R.w * 0.8) });
    const l = A(R, SL, { to: [22, 214], sleeve: "wool", pose: "rest", bend: 1, side: 1, ang: 160 }, st.armL, "L"), a = A(R, SR, { to: [-14, 212], sleeve: "torn", pose: "rest", bend: -1, side: 1, ang: 24 }, st.armR, "R");
    return done(R, h, "", sk + f.torso + f.belt + l.hand + l.arm + a.hand + a.arm, "", { R: a, L: l }, { hem: [0, 350] });
  },
  bolt(st) {   // from 3/4 behind, facing screen right and away: her right shoulder is the near one
    const w = [chestW(-10, 112, 62, 100, st), leanW(-10, 178, 90, (st.lean ?? 3) + 0.4 * Math.sin(TAU * (st.t ?? 0) / 3.4))], [R, h] = setup(st, [0, 0], 100, w, 118), hem = (st.hem ?? 4.1) * 100, R0 = rig({ ...st, lean0: 0 });
    const F = mesh(R0, [[-46, 178], [-72, 230], [-96, 320], [-116, hem]], [[34, 178], [54, 230], [74, 320], [88, hem]], { bow: 0.12, wave: (s) => [(st.sway ?? 0) * 0.03 * s * s, 0] }), sk = panel(R0, F, { cloth: "dress", n: 11, folds: [[0.24, 0.16, 0.1, 0.02], [0.46, 0.42, 0.08, 0.02], [0.7, 0.72, 0.1, 0.03]] });
    const T = neck(R, [[-26, 20], [-24, 54], [-34, 74], [12, 74], [6, 54], [8, 20]], [[-30, 24], [12, 24], [6, 60], [-24, 60]]) + torso(R, [[-30, 66], [-52, 76], [-66, 96], [-66, 124], [-54, 152], [-46, 180], [34, 180], [42, 150], [48, 120], [46, 94], [30, 76], [10, 66]], [[[-29, 56], [-10, 60], [8, 56]], [[-34, 72], [-10, 77], [12, 71]]], [[[-58, 86], [-10, 94], [40, 86]], [[-66, 104], [-10, 112], [48, 104]]], { n: [8, 9], lines: [[[-10, 116], [-8, 150], [-9, 172]]] }) + belt(R, [[-47, 173], [-8, 178], [35, 174]], 0.07, 1.6);
    const L = A(R, [34, 102], { to: [84, 124], by: "grip", sleeve: "wool", pose: "hold", bend: 1, side: 1 }, st.armL, "L"), a = A(R, [-46, 106], { to: [44, 134], by: "grip", sleeve: "torn", pose: "hold", bend: 1, side: 1 }, st.armR, "R");
    return done(R, h, L.hand + L.arm, sk + T + a.hand + a.arm, "", { R: a, L }, { hem: [-14, hem] });
  },
  doorLean(st) {   // key-I6 px
    const w = [chestW(340, 760, 140, 255, st), leanW(340, 955, 260, st.lean ?? 0)], [R, h] = setup(st, [425, 493], 255, w, 88), R0 = rig({ ...st, lean0: 0 }, [425, 493], 255), hem = 493 + (st.hem ?? 4.85) * 255, wall = st.wall === undefined ? 502 : R.inv([st.wall, 0])[0];
    const F = mesh(R0, [[278, 952], [228, 1110], [176, 1360], [128, hem]], [[404, 958], [444, 1130], [470, 1400], [486, hem]], { bow: 0.05, wave: (s) => [(st.sway ?? 0) * 0.03 * s * s, 0] }), tugAt = Array.isArray(st.tug) ? R0.inv(st.tug) : null, sk = panel(R0, F, { cloth: "dress", n: 10, folds: [[0.3, 0.14, 0.08, 0.02], [0.46, 0.36, 0.08, 0.03], [0.62, 0.58, 0.07, 0.03], [0.8, 0.78, 0.26, 0.05]], inside: tugAt ? [0, 1, 2].map((i) => line([R0.T(tugAt), R0.T([tugAt[0] + 70 + 20 * i, tugAt[1] + 60 + 90 * i])], R.w, { a: 0, b: 0.7 })).join("") : "" });
    const T = neck(R, [[348, 470], [340, 560], [318, 626], [400, 646], [398, 580], [424, 540]], [[346, 500], [430, 520], [402, 600], [366, 590]]) + torso(R, [[330, 602], [284, 622], [250, 668], [238, 750], [244, 850], [276, 954], [404, 958], [418, 880], [430, 780], [424, 690], [398, 632]], [[[326, 590], [362, 606], [402, 606]], [[314, 620], [360, 640], [406, 638]]], [[[262, 664], [340, 684], [418, 674]], [[246, 700], [340, 722], [426, 706]]], { n: [8, 9], sh: [-0.05, -0.04] }) + belt(R, [[275, 944], [340, 956], [406, 950]], 0.08, 0.42);
    const yk = [0, 1].map((i) => { const q = 0.14 + 0.13 * i; return q; }), a = A(R, [304, 694], { to: [wall - 21, 762], sleeve: "torn", pose: "flat", bend: 1, side: 1, ang: -84, l: [1.02, 0.86], open: [0.3, 0.06] }, { ...(st.armR ?? {}), bendMax: 80 }, "R");
    return done(R, h, "", sk + T + a.arm + a.hand, "", { R: a }, { neck: [360, 620], waist: [340, 952], chest: [360, 780], hem: [310, hem], px: { skirtBack: R0.T([222, 1130]) } }, { yk });
  },
  listen(st) {
    const w = FW(st), [R, h] = setup(st, [0, 0], 100, w, -40), f = front(R, { hem: 440 }), wall = st.wall === undefined ? -94 : R.inv([st.wall, 0])[0];
    const a = A(R, SR, { to: [wall + 14, 96], sleeve: "torn", pose: "flat", bend: -1, side: 1, ang: -97, l: [0.6, 0.6] }, st.armR, "R"), l = A(R, SL, { to: [64, 270], sleeve: "wool", pose: "rest", bend: -1, side: 1 }, st.armL, "L");
    return done(R, h, "", f.skirt + f.torso + f.belt + l.hand + l.arm + a.arm + a.hand, "", { R: a, L: l });
  },
  hold(st) {
    const w = FW(st), [R, h] = setup(st, [0, 0], 100, w, 34), f = front(R, { hem: (st.hem ?? 4.6) * 100 }), up = -16 * ease(st.lift ?? 0);
    const l = A(R, SL, { to: [72, 268], sleeve: "wool", pose: "rest", bend: -1, side: 1 }, st.armL, "L"), a = A(R, SR, { to: [54, 158 + up], by: "grip", sleeve: "torn", pose: "hold", bend: 1, side: 1, ang: -6, l: [0.86, 0.82] }, st.armR && st.armR.grip ? { ...st.armR, grip: [st.armR.grip[0], st.armR.grip[1] + up * R.s] } : st.armR, "R");
    return done(R, h, "", f.skirt + f.torso + f.belt + l.hand + l.arm + a.hand + a.arm, "", { R: a, L: l });
  },
  crouchLift(st) {
    const w = FW({ ...st, lean: (st.lean ?? 0) + 2 }), [R, h] = setup(st, [0, 0], 100, w, 20), R0 = rig({ ...st, lean0: 0 }), f = front(R);
    const P = [[-38, 178], [-86, 176], [-116, 196], [-128, 240], [-120, 300], [-134, 330, 1], [-40, 346], [50, 346], [138, 328, 1], [124, 296], [130, 236], [116, 192], [84, 174], [38, 178]], sk = form(R0.P(P), M.dress, { k: R.k, w: R.w, shade: M.dressD, so: 0.9, sh: [-0.06, -0.08], inside: `<path d="${path(R0.P([[-20, 196], [20, 196], [44, 260], [40, 346], [-40, 346], [-34, 260]]))}" fill="${M.dressD}" opacity="0.9"/>` + line(R0.P([[-30, 188], [-62, 214], [-72, 280]]), R.w * 0.9) + line(R0.P([[30, 188], [66, 212], [78, 280]]), R.w * 0.9) + zig(R0.P([[-130, 312], [-40, 328], [50, 328], [134, 310]]), 15, 0.045 * R.k, 0.036 * R.k, M.dressPat) });
    const a = A(R, SR, { to: [-40, 226], by: "grip", sleeve: "torn", pose: "hold", bend: 1, side: -1 }, st.armR, "R"), l = A(R, SL, { to: [40, 226], by: "grip", sleeve: "wool", pose: "hold", bend: -1, side: 1 }, st.armL, "L");
    return done(R, h, "", sk + f.torso + f.belt + a.arm + l.arm, a.hand + l.hand, { R: a, L: l }, { hem: [0, 340] });
  },
  slipOn(st) {
    const u = clamp(st.u ?? 0), op = 1 - ss(0.5, 0.95, u), w = FW(st), [R, h] = setup(st, [0, 0], 100, w, -8), f = front(R, { hem: 470 }), c = redCoat("worn", { ...st, open: op, warps: w, tight: 0 }), o1 = ss(0.0, 0.42, u), o2 = ss(0.4, 0.95, u);
    // her left hand dives into the sleeve, comes out at the far end, then brings the front shut; the right one vanishes under the cloth and shows at the collar
    const p = o2 > 0 ? [lerp(128, 20, o2), lerp(196, 172, o2) + 24 * Math.sin(Math.PI * o2)] : [lerp(60, 128, o1), lerp(206, 196, o1) + 14 * Math.sin(Math.PI * o1)], L = A(R, SL, { to: p, sleeve: "coat", pose: "rest", bend: -1, side: 1, size: Math.max(0.3, ss(0.12, 0.3, u)) }, { to: "hold", u: o2, ...(st.armL ?? {}) }, "L"), hid = u < 0.14;
    const Rr = A(R, SR, { to: [lerp(-40, -58, ss(0.36, 0.56, u)), lerp(204, 194, ss(0.36, 0.56, u))], sleeve: "torn", pose: "rest", bend: 1, side: 1, l: [0.62, 0.56] }, st.armR, "R"), hr = collarHand(R, c, ss(0.78, 1, u));
    return done(R, h, "", f.skirt + f.torso + f.belt + (u < 0.56 ? Rr.hand + Rr.arm : "") + c.front + (hid ? "" : L.hand) + L.arm + hr.svg + c.collar, "", { R: { ...Rr, arm: Rr.arm }, L }, { hem: [0, 420], px: { ...c.at, shR: Rr.at.shoulder, shL: L.at.shoulder } });
  },
  tug(st) {
    const g = clamp(st.tug ?? 0.5), tg = clamp(st.tight ?? 0.6), w = FW({ ...st, sh: (st.sh ?? 0) + 0.5 * g, lean: (st.lean ?? 0) + 2.2 * g * Math.sin((st.t ?? 0) * 9) }), [R, h] = setup(st, [0, 0], 100, w, -8), c = redCoat("worn", { ...st, tight: tg, warps: w }), hr = collarHand(R, c, 1, g);
    const cl = R.inv(c.at.collarR), L = A(R, SL, { to: [cl[0] + 2 + 7 * g, cl[1] - 2 + 8 * g], by: "grip", sleeve: "coat", pose: "hold", bend: -1, side: 1, ang: 205, l: [0.8, 0.74] }, st.armL, "L");
    return done(R, h, "", front(R).torso + c.front + hr.svg + c.collar + hr.over + L.arm + L.hand, "", { L, R: { arm: "", hand: hr.svg, at: hr.at, miss: 0 } }, { hem: [0, 420], px: { ...c.at, shL: L.at.shoulder } });
  },
  front(st) {
    const w = FW(st), [R, h] = setup(st, [0, 0], 100, w, -8), c = redCoat("worn", { ...st, tight: st.tight ?? 0.5, warps: w }), hr = collarHand(R, c, 1, 0), L = A(R, SL, { to: [78, 268], sleeve: "coat", pose: "rest", bend: -1, side: 1 }, st.armL, "L");
    return done(R, h, "", front(R).torso + c.front + hr.svg + c.collar + hr.over + L.hand + L.arm, "", { L, R: { arm: "", hand: hr.svg, at: hr.at, miss: 0 } }, { hem: [0, 420], px: { ...c.at, shL: L.at.shoulder } });
  },
  held(st) {   // key-I8 px; only her: dress, neck, the stretched arm. The coat comes from redCoat("shared")
    const w = [chestW(540, 720, 120, 230, st), ...(st.warps ?? [])], [R, h] = setup(st, [590, 437], 230, w, 88);
    const F = mesh(R, [[455, 880], [412, 980], [416, 1130], [440, 1330]], [[575, 880], [584, 1010], [650, 1200], [716, 1400]], { bow: 0 }), sk = panel(R, F, { cloth: "dress", n: 6, border: false, folds: [[0.3, 0.34, 0.08, 0.02], [0.55, 0.55, 0.07, 0.03], [0.8, 0.78, 0.12, 0.05]] });
    const T = neck(R, [[534, 470], [524, 556], [500, 596], [604, 606], [598, 560], [622, 520]], [[530, 500], [628, 510], [600, 580], [552, 566]]) + torso(R, [[500, 584], [602, 592], [616, 640], [616, 720], [596, 800], [574, 878], [452, 874], [470, 780], [480, 700], [478, 630]], [[[508, 556], [552, 572], [602, 568]], [[494, 590], [548, 612], [606, 604]]], [[[486, 650], [550, 668], [616, 660]], [[482, 684], [550, 702], [616, 694]]], { n: [7, 7], lines: [[[520, 870], [530, 800], [548, 740]]] }) + belt(R, [[450, 866], [515, 882], [578, 876]], 0.085, 0.68);
    const L = A(R, [600, 648], { to: [902, 500], sleeve: "coat", pose: "reach", by: "wrist", bend: 1, side: 1, l: [0.82, 0.76] }, st.armL, "L");
    return done(R, h, L.hand + L.arm, sk + T, "", { L }, { neck: [555, 590], waist: [515, 876], chest: [545, 720], hem: [580, 1400] }, { torso: sk + T });
  },
  draggedBack: (st) => B.held({ ...st, warps: [tipBack(clamp(st.u ?? 0))] }),
};
// both of them go over to the left round their heels; typed in key-I8 px (used by the hug too)
export const tipBack = (u) => { const v = ease(u ** 1.2), a = -32 * v * D, px = 420, py = 1560, c = Math.cos(a), s = Math.sin(a); return ([x, y]) => { const dx = x - px, dy = y - py; return [px + dx * c - dy * s - 120 * v, py + dx * s + dy * c + 30 * v]; }; };
// her right hand holds the collar shut FROM INSIDE: knuckles come up behind the fur, the thumb lies over it
function collarHand(R, c, u, g = 0) {
  if (u <= 0.01) return { svg: "", over: "", at: null };
  return { svg: "", over: "", at: { ...DH.hand("hold", { x: 0, y: 0, k: 1 }).at, elbow: R.T([-70, 176]), shoulder: R.T(SR) } };   // design check 2: loose knuckles at her throat read as a third hand; her right arm is simply inside the coat
  const p = R.inv(c.at.collarL), q = [p[0] + 6 - 5 * g, p[1] + lerp(34, 6, ease(u)) + 6 * g], W = R.T(q), h = DH.hand("hold", { x: W[0], y: W[1], ang: R.f > 0 ? -78 : -102, k: R.k, side: R.f, split: true, owner: null });
  return { svg: h.over, over: u > 0.6 ? h.under : "", at: { ...h.at, elbow: R.T([-70, 176]), shoulder: R.T(SR) } };
}
export const POSES = Object.keys(B);
export function gudrunBody(pose, st) { const f = B[pose]; if (!f) throw new Error(`dr-gudrun: no pose "${pose}" (have ${POSES.join(", ")})`); return f({ t: 0, seed: 1, ...st }); }
export function person(pose, st, h = {}) { const b = gudrunBody(pose, st), H = gudrunHead({ expr: "softLit", t: st.t ?? 0, seed: st.seed ?? 1, wind: 0, ...b.at.headAt, ...h }); return { b, h: H, svg: H.back + b.back + b.front + H.front + b.hands }; }

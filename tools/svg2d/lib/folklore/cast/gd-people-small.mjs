// Godfather Death: THE BOY (Jakob at nine, picture 8) and THE BABY (P2). Use gd-people.mjs. Units 1/100 hh round the head centre.
import * as GD from "../../legend-gd-look.mjs";
import { M, E, D, TAU, clamp, lerp, mix, f1, ease, ss, over, l2, rotW, shiftW, chestW, rig as rig0, sliver, form, path, armOf, headAt, neckOf, shirt, jack, swad, collar, mir, folds, stitch, button } from "./gd-people-kit.mjs";
export const B = {}, C = {}; let WHO = "boy"; const rig = (st, w) => rig0(st, w, WHO);
// the doctor's bag: x, y = the middle of its handle (units)
function bagOf(R, x, y, w = 74) {
  const P = (L) => L.map(([a, b, c]) => [x + a * w / 74, y + b, ...(c ? [1] : [])]), k = R.k;
  const body = form(R, P([[-62, 22], [-30, 14], [30, 14], [62, 22], [76, 44], [82, 100], [80, 170], [-80, 170], [-82, 100], [-76, 44]]), M.bag, M.bagD, R.S(P([[-70, 60], [-74, 100], [-70, 160]]), 0.06, M.bagD) + R.S(P([[-50, 40], [0, 34], [52, 40]]), 0.03, M.bagL) + R.S(P([[52, 60], [58, 100], [54, 150]]), 0.022, M.bagL) + R.S(P([[-30, 60], [-22, 90], [-34, 130]]), 0.03, M.bagD) + stitch(R, P([[-66, 54], [0, 48], [66, 54]]), M.bagL));
  const clasp = form(R, P([[-66, 18], [-32, 9], [32, 9], [66, 18], [66, 29], [32, 20], [-32, 20], [-66, 29]]), E.brass, E.brassD, "", { sh: 0.02, w: 0.8 }) + form(R, P([[-10, 14, 1], [10, 14, 1], [11, 40], [0, 47], [-11, 40]]), E.brass, E.brassD, R.line(P([[0, 26], [0, 36]]), 0.7), { sh: 0.02, w: 0.8 });
  const h = R.P(P([[-34, 14], [-33, -4], [-18, -10], [18, -10], [33, -4], [34, 14]])), hd = `<path d="${path(h, false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(0.115 * k)}" stroke-linecap="round"/><path d="${path(h, false)}" fill="none" stroke="${M.bagD}" stroke-width="${f1(0.115 * k - 1.9 * R.w)}" stroke-linecap="round"/><path d="${path(h.map(([a, b]) => [a, b - 0.012 * k]), false)}" fill="none" stroke="${M.bagL}" stroke-width="${f1(0.018 * k)}" stroke-linecap="round"/>`;
  return { handle: hd, bag: body + clasp };
}
// 8: brave, the bag in both hands. weigh 0..1 = the hand has settled on his shoulder (his right, screen left): it goes down; nod 0..1
B.bag = (st) => { WHO = "boy";
  const w = ease(st.weigh ?? 0), nd = Math.sin(Math.PI * clamp(st.nod ?? 0)), R = rig(st, [chestW(0, 120, 70, st), ([x, y]) => { const v = ss(20, -90, x) * ss(30, 90, y) * ss(260, 150, y); return [x + 3 * w * v, y + 13 * w * v]; }])
  const neck = neckOf(R, [[-18, 20], [18, 20], [19, 52], [28, 76], [0, 98], [-28, 76], [-19, 52]], [[-22, 38], [22, 38], [20, 58], [0, 66], [-20, 58]]);
  const sh = shirt(R, [[-24, 66], [0, 92], [24, 66], [36, 90], [34, 200], [-34, 200], [-36, 90]], R.line([[0, 92], [1, 130], [0, 170]], 0.5) + R.S([[-10, 100], [-14, 130], [-8, 160]], 0.03, M.shirtS));
  const oi = {}, half = (m) => jack(R, mir([[27, 64], [56, 74], [82, 92], [96, 120], [96, 160], [92, 220], [98, 320], [-6, 320, 1], [-4, 176, 1], [12, 140], [24, 100]], m), folds(R, [[mir([[80, 116], [74, 170], [82, 260]], m), 0.07], [mir([[44, 150], [40, 200], [48, 270]], m), 0.06]], M.jackD) + R.S(mir([[90, 122], [88, 160], [86, 200]], m), 0.02, mix(M.jack, "#fff0c8", 0.25)) + R.line(mir([[64, 84], [74, 120], [68, 170]], m), 0.4, mix(M.jackD, E.ink, 0.4)), { out: oi[m] = {} });
  const lap = (m) => jack(R, mir([[25, 58], [38, 62], [50, 80], [52, 104, 1], [42, 108, 1], [45, 122, 1], [20, 152], [-2, 178, 1], [8, 138], [20, 100], [22, 78]], m), R.line(mir([[42, 106], [32, 104], [26, 100]], m), 0.6), { sh: 0.035 });
  const patch = form(R, [[60, 196, 1], [84, 192, 1], [86, 218, 1], [62, 222, 1]], mix(M.jack, M.qplum, 0.45), M.jackD, "", { sh: 0.02, w: 0.6 }) + stitch(R, [[63, 199, 1], [81, 196, 1], [83, 215, 1], [65, 218, 1], [63, 199, 1]], M.qcream);
  const hv = half(1) + half(-1), y0 = 196, bg = bagOf(R, 0, y0, 78), arm = (m, nm, o) => armOf(R, nm, { S: [76 * m, 122], to: [17 * m, y0 - 9], pose: "grip", by: "grip", ang: m > 0 ? 146 : 34, side: -m, bend: m, elbow: [92 * m, 206], w: 1.02, l: [0.95, 0.85], seam: oi[m]?.id, holds: "bag" }, o), r = arm(-1, "R", st.R), l = arm(1, "L", st.L);
  return { body: neck + sh + hv + lap(1) + lap(-1) + collar(R, mir([[16, 56], [24, 60], [28, 78, 1], [6, 98, 1], [0, 92, 1], [12, 78]], 1)) + collar(R, mir([[16, 56], [24, 60], [28, 78, 1], [6, 98, 1], [0, 92, 1], [12, 78]], -1)) + button(R, -2, 190, 4, [E.brass, E.brassL]) + patch, arms: r.arm + l.arm + (st.bag === false ? "" : bg.bag + bg.handle) + r.under + r.over + l.under + l.over, hands: "", at: { headAt: headAt(R, st, { yaw: -6, pitch: -4, dp: 13 * nd }), handR: r.at, handL: l.at, shoulder: R.T([-76, 88]), bag: R.T([0, y0]), neck: R.T([0, 60]), chest: R.T([0, 140]) }, miss: [r.miss, l.miss] };
};

// ---------- the baby
const wraps = (R, L) => L.map((l) => R.line(l, 0.5, mix(M.swadS, E.ink, 0.25))).join("");
const fist = (st) => { const g = clamp(st.grab ?? 0), idle = 0.5 + 0.5 * Math.sin(TAU * (st.t ?? 0) / 1.7 + 1); return { pose: "shake", to2: "bar", u: st.open === undefined ? Math.max(g, 0.62 + 0.38 * idle * (1 - g)) : 1 - st.open }; };
// 5B wide, 7, 16, 31: in the cradle, body away to the left under the blanket, one arm up. fist [x, y] px = where the hand is (default the plan's); grab 0..1 closes round Death's finger (draw the finger between front and hands); laugh 0..1; wave 0..1
C.cradle = (st) => { WHO = "baby";
  const oi = {}, t = st.t ?? 0, la = clamp(st.laugh ?? 0), g = clamp(st.grab ?? 0), wv = clamp(st.wave ?? 0.35) * (1 - g), bo = la * Math.abs(Math.sin(TAU * t / 0.42)), R = rig(st, [chestW(-60, 90, 70, { ...st, breath: 1.4 }), shiftW(0, -5 * bo)]);
  const bundle = swad(R, [[34, 44], [10, 42], [-24, 34], [-70, 40], [-130, 66], [-190, 88], [-214, 112], [-206, 150], [40, 158], [60, 120], [54, 70]], folds(R, [[[[-20, 60], [-70, 100], [-90, 170]], 0.08], [[[-100, 80], [-140, 120], [-150, 200]], 0.08]], M.swadS) + wraps(R, [[[46, 74], [-10, 110], [-90, 128]], [[50, 120], [-30, 158], [-140, 160]], [[-60, 46], [-90, 100], [-60, 190]]]) + R.S([[-30, 44], [-80, 52], [-140, 76]], 0.025, M.swadL), { out: oi });
  const F = st.fist ?? [st.x - 0.88 * st.k, st.y - 0.65 * st.k], px = [F[0] + (7 * Math.sin(TAU * t / 0.9) + 4 * Math.sin(TAU * t / 0.37)) * wv * st.k / 100, F[1] + (6 * Math.sin(TAU * t / 0.7 + 1)) * wv * st.k / 100 - 0.04 * bo * st.k];
  const arm = armOf(R, "R", { S: [-60, 56], px, ...fist(st), by: "grip", ang: -104 + 8 * Math.sin(TAU * t / 0.9) * wv, side: -1, bend: -1, l: [0.56, 0.52], w: 0.66, size: 1.3, seam: oi.id, seamR: 0.3, holds: g > 0.5 ? "death.finger" : undefined }, st.R);
  return { body: bundle, arms: arm.arm + arm.under, hands: arm.over, at: { headAt: headAt(R, st, { yaw: -25, roll: 14, dr: -4 * bo }), handR: arm.at, neck: R.T([-10, 46]), chest: R.T([-70, 90]) }, miss: [arm.miss] };
};
// 5B close: only the arm and the fist over the rim. x, y = the fist, k about 480; open 0..1 (left out: opens and closes by itself). Rim of the cradle: between front (arm) and hands (hand)
C.fistRim = (st) => { WHO = "baby";
  const t = st.t ?? 0, up = over(st.u ?? 1), R = rig(st, []), arm = armOf(R, "R", { S: [16, 84 + 70 * (1 - up)], px: [st.x + 2.5 * Math.sin(TAU * t / 2.3) * st.k / 100, st.y + (1 - up) * 0.7 * st.k], ...fist(st), ...(st.open === undefined ? { u: 0.5 + 0.5 * Math.sin(TAU * t / 1.9 + 1.2) } : {}), by: "palm", ang: -96 + 6 * Math.sin(TAU * t / 2.3), side: -1, bend: -1, l: [0.55, 0.52], w: 0.66, size: 1.12, edge: true }, st.R);
  return { body: arm.arm, hands: arm.under + arm.over, at: { headAt: null, handR: arm.at }, miss: [arm.miss] };
};
// 17: held against her, twists round and reaches past her to the right. reach 0..1, air [x, y] px = what he looks at
C.held = (st) => { WHO = "baby";
  const oi = {}, t = st.t ?? 0, u = over(st.reach ?? 1), R = rig(st, [chestW(0, 100, 60, { ...st, breath: 1.4 }), rotW(0, 230, 180, 7 * u)]);
  const body = swad(R, [[-24, 40], [22, 42], [46, 62], [54, 110], [50, 170], [30, 226], [-4, 244], [-38, 224], [-56, 170], [-58, 110], [-46, 62]], folds(R, [[[[-34, 80], [-30, 140], [-20, 210]], 0.08], [[[26, 80], [30, 130], [14, 200]], 0.06]], M.swadS) + wraps(R, [[[-50, 84], [0, 118], [50, 112]], [[-54, 140], [0, 172], [46, 158]], [[-40, 200], [0, 214], [32, 196]]]) + R.S([[34, 66], [42, 100], [40, 150]], 0.025, M.swadL), { out: oi });
  const air = st.air ?? [st.x + 1.39 * st.k, st.y - 1.21 * st.k], S = R.T([28, 66]), ax = air[0] + 0.2 * st.k, ay = air[1] + 0.6 * st.k, d = Math.hypot(ax - S[0], ay - S[1]) || 1, len = 1.42 * st.k, far = [S[0] + (ax - S[0]) / d * len, S[1] + (ay - S[1]) / d * len], gr = 4 * Math.sin(TAU * t / 0.62) * u;      // past her shawl, the palm open, he grabs at the air
  const arm = armOf(R, "L", { S: [30, 68], px: l2(R.T([20, 120]), [far[0], far[1] + gr * st.k / 100], u), pose: "fist", to2: "shake", u: clamp(u * (0.88 + 0.12 * Math.sin(TAU * t / 0.62))), by: "palm", ang: lerp(60, Math.atan2(far[1] - S[1], far[0] - S[0]) / D, u), side: 1, bend: 1, l: [0.62, 0.6], w: 0.6, size: 1.3, seam: oi.id }, st.L);
  return { body, arms: "", hands: arm.arm + arm.under + arm.over, at: { headAt: headAt(R, st, { yaw: 50 }), handL: arm.at, seat: R.T([4, 214]), back: R.T([-44, 120]), neck: R.T([0, 46]), chest: R.T([0, 120]) }, miss: [arm.miss] };
};
void [GD, sliver];

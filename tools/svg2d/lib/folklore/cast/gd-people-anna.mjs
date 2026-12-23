// Godfather Death: ANNA's bodies (P2). Use gd-people.mjs. Units 1/100 hh round the head centre. Her plait belongs to her head (gd-heads).
import * as GD from "../../legend-gd-look.mjs";
import { M, E, D, TAU, clamp, lerp, mix, hash, f1, ease, ss, over, l2, K, rotW, shiftW, chestW, rig as rig0, sliver, form, path, sample, armOf, headAt, neckOf, gown, mir, folds, swing } from "./gd-people-kit.mjs";
export const A = {}; const rig = (st, w) => rig0(st, w, "anna");
const G = (R, L) => folds(R, L, mix(M.gown, M.gownS, 0.75)), S = (L, w) => [L, w];
// the embroidery of her collar: small red bows with green dots along a line (units)
function stitchery(R, L, n = 9, o = {}) {
  const P = sample(R.P(L), 6), k = R.k, z = (o.r ?? 0.034) * k; if (k < 130) return ""; let a = "", b = ""; for (let i = 0; i <= n; i++) { const p = P[Math.round((i + 0.5) / (n + 1) * (P.length - 1))]; if (i % 2) b += `M${f1(p[0])} ${f1(p[1])}h.1`; else a += `M${f1(p[0] - z)} ${f1(p[1] - z * 0.7)}L${f1(p[0])} ${f1(p[1] + z * 0.6)}L${f1(p[0] + z)} ${f1(p[1] - z * 0.7)}`; }
  return `<path d="${a}" fill="none" stroke="${M.qred}" stroke-width="${f1(0.016 * k)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${b}" stroke="${M.qgreen}" stroke-width="${f1(0.03 * k)}" stroke-linecap="round"/>`;
}
// a collar half (m = 1 | -1): round, soft, embroidered
const roundCol = (R, m, o = {}) => gown(R, mir([[17, 54], [27, 58], [40, 72], [44, 92], [30, 104], [6, 104, 1], [2, 92, 1], [12, 80]], m), stitchery(R, mir([[36, 74], [38, 90], [28, 98], [10, 99]], m), 7, o), { sh: 0.03 });
const neckF = (R) => neckOf(R, [[-20, 14], [20, 14], [21, 52], [30, 74], [0, 98], [-30, 74], [-21, 52]], [[-24, 34], [24, 34], [22, 58], [0, 66], [-22, 58]]);
// lying or sitting, from the front, to y 320
function gownFront(R, o = {}) {
  return neckF(R) + gown(R, [[-26, 62], [-52, 74], [-74, 94], [-80, 126], [-76, 190], [-82, 320], [82, 320], [76, 190], [80, 126], [74, 94], [52, 74], [26, 62], [14, 88], [0, 98], [-14, 88]],
    G(R, [S([[-56, 112], [-50, 160], [-58, 240]], 0.06), S([[-28, 122], [-24, 160], [-30, 230]], 0.045), S([[22, 122], [28, 166], [22, 240]], 0.045), S([[56, 110], [54, 160], [62, 240]], 0.055)]) + [-30, -18, -6, 6, 18, 30].map((x) => R.line([[x, 108 - Math.abs(x) * 0.12], [x * 1.05, 118], [x * 1.12, 130]], 0.3, M.gownS)).join("") + R.line([[1, 100], [2, 130], [0, 170]], 0.5) + [116, 138, 160].map((y) => { const p = R.T([5, y]); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.018 * R.k)}" fill="${M.gownL}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.45)}"/>`; }).join(""), { out: o.out }) + roundCol(R, -1) + roundCol(R, 1);
}
// 2, 4, 6, 21, 22, 29: her head on the pillow toward us. out 0..1 = her left arm lies on the quilt, the hand at `hold` (px) = round the foot; stroke 0..1.. thumb moves
A.pillowFront = (st) => {
  const R = rig(st, [chestW(0, 128, 70, { ...st, breath: (st.breath ?? 1) * 1.3 })]), b = {}, body = gownFront(R, { out: b }), u = ease(st.out ?? 0);
  const l = u > 0 ? armOf(R, "L", { S: [62, 98], seamR: 0.17, to: [76, 31], px: st.hold, pose: "stroke", to2: "ring", u: clamp(st.close ?? 0.45), by: "palm", ang: lerp(-20, -46, u) + 3 * Math.sin(TAU * (st.rub ?? 0)), side: 1, bend: 1, elbow: [104, 168], l: [0.8, 1.35], fore: 0.8, seam: b.id, holds: "foot" }, { ...(st.L ?? {}), hide: u <= 0 }) : null;
  return { body, head: { pillow: 1, plait: { side: "front", shoulder: st.plaitSide ?? "left" } }, arms: "", hands: l ? l.arm + l.under + l.over : "", at: { headAt: headAt(R, st, { yaw: 0, pitch: -4 }), handL: l?.at, neck: R.T([0, 60]), chest: R.T([0, 130]), quilt: R.T([0, 150]) }, miss: [l?.miss ?? 0] };
};
// 1: big in front, lying on her side, crown to the left, one arm on the quilt (typed from key-I1)
const K1 = K(232, 1165, 290);
A.pillowLow = (st) => {
  const oi = {}, R = rig(st, [chestW(85, -20, 60, { ...st, breath: (st.breath ?? 1) * 1.2 })]), P = K1;
  const neck = neckOf(R, P([[310, 1090], [352, 1078], [392, 1120], [412, 1176], [388, 1206], [330, 1212], [300, 1160]]), P([[318, 1100], [342, 1104], [360, 1150], [352, 1212], [318, 1212]]));
  const body = gown(R, P([[346, 1064], [372, 1030], [430, 1002], [520, 1000], [610, 1040], [700, 1080], [700, 1290], [560, 1290], [470, 1262], [404, 1222], [384, 1202], [400, 1168], [384, 1112]]), G(R, [S(P([[420, 1050], [470, 1062], [560, 1050]]), 0.05), S(P([[430, 1100], [470, 1130], [500, 1180]]), 0.05), S(P([[420, 1210], [500, 1232], [600, 1240]]), 0.06)]) + R.line(P([[398, 1140], [450, 1128], [520, 1096]]), 0.5), { out: oi });
  const col = gown(R, P([[334, 1072], [352, 1050], [382, 1062], [410, 1100], [420, 1140, 1], [402, 1152, 1], [384, 1116], [360, 1090]]), stitchery(R, P([[352, 1058], [384, 1078], [408, 1112], [414, 1140]]), 6), { sh: 0.03 }) + gown(R, P([[402, 1150], [422, 1146, 1], [430, 1180], [416, 1216], [392, 1232], [376, 1212], [398, 1184]]), stitchery(R, P([[424, 1158], [420, 1192], [398, 1222]]), 4), { sh: 0.03 });
  const n = armOf(R, "L", { S: P([[492, 1190]])[0], to: P([[404, 1004]])[0], pose: "rest", by: "palm", ang: 190, side: 1, bend: -1, elbow: P([[588, 1112]])[0], l: [0.72, 0.95], fore: 0.75, w: 0.98, seam: oi.id, touch: { id: "quilt", at: [0, 0] } }, st.L);
  return { back: neck, body: body + col, arms: "", hands: n.arm + n.under + n.over, head: { pillow: 1, plait: { side: "front", shoulder: "right", dir: 14, bend: 0.12 } }, at: { headAt: headAt(R, st, { yaw: 18, roll: -74 }), handL: n.at, neck: R.T([45, 0]), chest: R.T([90, -20]) }, miss: [n.miss] };
};
// 3, 19: from above on her back; the arms lie on the quilt (layer hands). rot = the bed's turn
A.top = (st) => {
  const oi = {}, R = rig(st, [chestW(0, 120, 70, st)]), body = gownFront(R, { out: oi }), sq = clamp(st.grab ?? 0);
  const arm = (m, nm, o) => armOf(R, nm, { S: [62 * m, 112], to: [78 * m, 252], pose: "rest", to2: "fist", u: sq, by: "palm", ang: 90 + 4 * m, side: -m, bend: -m, taut: 1.03, seam: oi.id, touch: { id: "quilt", at: [0, 0] } }, o), r = arm(-1, "R", st.R), l = arm(1, "L", st.L);
  return { body, arms: "", hands: r.arm + r.under + r.over + l.arm + l.under + l.over, at: { headAt: headAt(R, st, { yaw: 0 }), handR: r.at, handL: l.at, neck: R.T([0, 60]), chest: R.T([0, 130]) }, miss: [r.miss, l.miss] };
};
// 3/4 to the left (typed as she faces screen left): gown, shawl
const neckL = (R) => neckOf(R, [[-20, 14], [19, 12], [21, 52], [28, 72], [4, 90], [-20, 72], [-18, 50]], [[-20, 36], [19, 34], [21, 58], [-4, 62]]);
const gown34 = (R, o = {}) => gown(R, [[-22, 62], [-42, 76], [-52, 100], [-58, 134], [-54, 180], [-60, 300], [76, 300], [70, 180], [68, 130], [60, 98], [44, 76], [24, 62], [8, 88], [-10, 90]], G(R, [S([[-34, 120], [-30, 170], [-38, 250]], 0.05), S([[4, 122], [6, 170], [0, 250]], 0.05), S([[44, 106], [42, 170], [50, 260]], 0.065)]) + [-26, -14, -2, 10].map((x) => R.line([[x - 6, 108], [x - 7, 120], [x - 8, 132]], 0.3, M.gownS)).join("") + R.line([[-8, 92], [-14, 130], [-16, 180]], 0.5), o) + gown(R, [[-20, 54], [-10, 66], [-6, 90, 1], [-12, 102, 1], [-32, 100], [-38, 82], [-30, 66]], stitchery(R, [[-32, 72], [-34, 88], [-16, 97]], 5), { sh: 0.03 }) + gown(R, [[22, 52], [32, 60], [34, 82], [16, 102], [-8, 102, 1], [-6, 90, 1], [10, 80]], stitchery(R, [[30, 66], [27, 84], [12, 95], [-2, 97]], 6), { sh: 0.03 });
// the grey shawl: two woven stripes near the hem, a fringe that lags
function shawlOf(R, L, hem, ins = "", o = {}) {
  const k = R.k, t = R.st.t ?? 0, n = o.n ?? 16, H = sample(R.P(hem), 10), per = H.length - 1, len = (o.len ?? 0.12) * k; let a = "";
  for (let i = 0; i <= n; i++) { const p = H[Math.round(i / n * per)], s = Math.sin(TAU * t / 3.1 + i * 0.5) * 0.015 * k + (R.st.sway ?? 0) * 0.05 * k, l = len * (0.85 + 0.3 * hash(i * 3.1 + 2)); a += `M${f1(p[0])} ${f1(p[1] - 0.02 * k)}q${f1(s * 0.3)} ${f1(l * 0.6)} ${f1(s)} ${f1(l)}`; }
  const fr = `<g fill="none" stroke-linecap="round"><path d="${a}" stroke="${E.ink}" stroke-width="${f1(0.032 * k + R.w * 1.1)}"/><path d="${a}" stroke="${M.shawl}" stroke-width="${f1(0.032 * k)}"/></g>`, sh = (d) => R.P(hem.map(([x, y]) => [x + (o.dx ?? 0) * d, y - d]));
  const kn = sample(sh(17), 8); let x = ""; for (let i = 2; i < kn.length - 2; i += 4) { const p = kn[i], z = 0.022 * k; x += `M${f1(p[0] - z)} ${f1(p[1] - z)}l${f1(2 * z)} ${f1(2 * z)}m0 ${f1(-2 * z)}l${f1(-2 * z)} ${f1(2 * z)}`; }
  return fr + form(R, L, M.shawl, M.shawlD, ins + sliver(sh(8), 0.02 * k, M.shawlPat, 0.8) + sliver(sh(26), 0.02 * k, M.shawlPat, 0.8) + `<path d="${x}" stroke="${M.shawlPat}" stroke-width="${f1(0.013 * k)}" stroke-linecap="round" fill="none"/>`, { sh: 0.045 });
}
const shawl34 = (R, half, open = 0) => {
  const o = (L) => L.map(([x, y, c]) => [x < 40 && y > 76 ? lerp(x, 44 + (y - 76) * 0.02, open) : x, y, ...(c ? [1] : [])]);
  const far = shawlOf(R, [[-28, 58], [-46, 72], [-62, 98], [-72, 140], [-70, 190], [-40, 200], [-24, 176], [-22, 130], [-20, 92]], [[-71, 188], [-40, 200], [-24, 178]], R.S([[-44, 84], [-48, 130], [-44, 180]], 0.05, M.shawlD), { n: 5 }), near = shawlOf(R, o([[26, 54], [48, 68], [72, 92], [84, 130], [88, 190], [78, 226], [36, 228], [0, 208], [-10, 176], [4, 136], [14, 100], [14, 74]]), o([[87, 200], [78, 226], [36, 228], [0, 208], [-9, 182]]), R.S([[52, 80], [56, 130], [50, 200]], 0.07, M.shawlD) + (open ? "" : R.S([[26, 86], [24, 130], [12, 180]], 0.05, M.shawlD)) + R.line([[70, 104], [76, 150], [74, 196]], 0.4), { n: 13 });
  return half === "far" ? far : near;
};
// 15, 17: sits up against the headboard. sleeve [x, y] px = where both hands hold on (default the plan's), tug 0..1; baby: true = her arms go round him instead (layer hands, over the baby)
A.sit = (st) => {
  const tg = clamp(st.tug ?? 0), R = rig(st, [chestW(0, 118, 70, st), rotW(0, 260, 190, (st.lean ?? 0) + (st.baby ? 3 : -5 - 2 * tg))]);
  const bd = gown34(R); let n, f;
  if (st.baby) { n = armOf(R, "L", { S: [52, 118], px: st.seat, to: [-14, 200], pose: "rest", by: "palm", ang: 188, side: 1, bend: 1, elbow: [78, 206], under: [[26, 54], [48, 68], [72, 92], [84, 130], [88, 190], [78, 226], [50, 229], [46, 180], [45, 100]], holds: "baby" }, st.L); f = armOf(R, "R", { S: [-42, 112], px: st.back, to: [-8, 138], pose: "stroke", by: "palm", ang: -8, side: 1, bend: 1, elbow: [-72, 186], l: [0.8, 0.8], fore: 0.8, holds: "baby" }, st.R); }
  else { const T = st.sleeve ?? [st.x - 0.79 * st.k, st.y + 1.03 * st.k], a = (st.sleeveDir ?? 0) * D, d = 0.17 * st.k; n = armOf(R, "L", { S: [48, 116], px: [T[0] + Math.cos(a) * d, T[1] + Math.sin(a) * d], pose: "grip", to2: "bar", by: "palm", ang: 172, side: 1, bend: -1, elbow: [44, 192], holds: "jakob.sleeve" }, st.L); f = armOf(R, "R", { S: [-42, 110], px: [T[0] - Math.cos(a) * d * 0.7, T[1] - Math.sin(a) * d * 0.7], pose: "grip", by: "palm", ang: 184, side: 1, bend: -1, taut: 1.5, holds: "jakob.sleeve" }, st.R); }
  const sh = st.shawl !== false;
  const N = sh ? shawl34(R, "near", st.baby ? 1 : 0) : "", F = sh ? shawl34(R, "far") : "";
  return { body: st.baby ? bd + F + N : bd + F, arms: "", hands: (f.arm + f.under + f.over) + n.arm + (st.baby ? "" : N) + n.under + n.over, at: { headAt: headAt(R, st, { yaw: -36 }), handL: n.at, handR: f.at, neck: R.T([0, 60]), chest: R.T([0, 130]) }, miss: [n.miss, f.miss] };
};
// 10A, 18: small, from the side, propped on the pillow, looks right along the bed; jolt 0..1 = the bed is pushed
A.propped = (st) => {
  const oi = {}, j = clamp(st.jolt ?? 0) * 3 * Math.sin((st.t ?? 0) * 34), R = rig(st, [chestW(0, 120, 60, st), shiftW(j, 0)]);
  const neck = neckOf(R, [[-24, 16], [14, 22], [16, 52], [18, 74], [-4, 88], [-28, 70]], [[-18, 38], [14, 38], [16, 58], [-4, 62]]);
  const body = gown(R, [[-28, 60], [-46, 74], [-58, 100], [-60, 140], [-54, 200], [120, 240], [130, 196], [90, 172], [58, 150], [44, 124], [32, 94], [16, 70], [6, 92]], G(R, [S([[-34, 100], [-28, 150], [-10, 190]], 0.06), S([[10, 110], [24, 150], [70, 184]], 0.05)]) + R.line([[10, 92], [22, 126], [40, 154]], 0.5), { out: oi }) + gown(R, [[-26, 54], [-8, 68], [6, 90, 1], [-6, 104, 1], [-26, 98], [-36, 76]], "", { sh: 0.03 }) + gown(R, [[14, 56], [22, 66], [22, 88, 1], [8, 94, 1], [8, 80]], "", { sh: 0.03 });
  const n = armOf(R, "R", { S: [-26, 112], to: [st.reachX ?? 88, 164], pose: "rest", to2: "fist", u: clamp(st.grab ?? 0), by: "palm", ang: 12, side: 1, bend: 1, taut: 1.12, seam: oi.id, touch: { id: "quilt", at: [0, 0] } }, st.R);
  return { back: neck, body, arms: "", hands: n.arm + n.under + n.over, at: { headAt: headAt(R, st, { yaw: 60 }), handR: n.at, neck: R.T([0, 60]), chest: R.T([10, 130]) }, miss: [n.miss] };
};
void [GD, mix, ss, over, l2, swing, path];

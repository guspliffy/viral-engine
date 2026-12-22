// The Kuntilanak: HANDS, ARMS and the puppet's drawing tools (K2, 21 Dec 2026). Truth: key-I1, key-I9, key-I8.try1, the three hands of the sheet.
// ============================== USAGE ==============================
//   import { hand, handAt, arm, skinOf, HANDS } from "./kun-hands.mjs";   colours come from KU.M, so call KU.mood() first
//   hand(pose, { x, y (WRIST, screen px), ang (deg added to the pose as typed; 0 = the hand works toward screen right), k (px per hh), side 1 | -1 (-1 mirrors: the
//        hand works toward screen left), size "child" | "woman" | "ghost", fdir + stub (= arm().dir and arm().stub: wrist and forearm become one outline), skin (skinOf(grey 0..1); default by size), nails 0..1 (black claws), u, to, detail 0..1 })
//      -> { svg, under, over, at: { wrist, tip (longest finger), index, thumb, grip } }   under = fingers that go BEHIND what is held, over = palm + thumb; svg = both
//      Blend: { to: "pinch", u: 0.4 } = the pose on its way to another one: every joint moves, nothing pops. Any pair works, neighbours look best.
//   handAt(pose, { grip: [x, y], ... }) = the same, but the pose's GRIP point (pinch point, thumb pad, fist hole) lands exactly on [x, y]; o.by = "index" | "thumb" | "tip" picks another point
//   poses (HANDS): rest (on a lap) relax (hangs, ang 90 = down) open spread openFear flatWall point touch pinch pull thumbPress thumbSide (the thumb pushes, fingers curled) fist holdComb gripWrist close (on a back) flick
//   Each pose has a natural forearm direction (HANDS[p].arm, deg); arm() + a hand up to 60 deg off it still reads as a bent wrist.
//   arm({ from: [x, y] shoulder, to: [x, y] wrist, bend: 1 | -1 (which side the elbow goes; fixed per shot), k, size, sleeve: "keb" | "blo" | "gown" | null, skin, w: scale, l: [upper, fore] hh, owner, far })
//      elbow: [x, y] = place the elbow yourself (an arm that swings up).
//      -> { svg, wrist: [x, y] (clamped softly to the reach: put the hand HERE), elbow, dir (forearm direction, deg), cuff }. Shoulder end is open: it flows out of the torso line.
//   comb(x, y, ang, k, { catch }) -> svg of the dark wood comb, held at its handle; teeth point to the right of its axis
//   Tools for kun-bodies: path, tube, ink, shape, taperLine, motif, tr
// Pure functions, no state, no random.
import * as KU from "../../legend-kun-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp } = KU;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
const D = Math.PI / 180;
export const mixc = KU.mix;

// ---------- drawing tools (screen px)
// a closed or open curve through hand-typed points; [x, y, 1] = a cut corner. Handles are a third of each segment, so uneven spacing never overshoots.
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1); let q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  // relative commands from the rounded pen position: a third lighter, and no error adds up
  const r1 = (v) => Math.round(v * 10) / 10; let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.34, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
// sample a smooth line through a few points (n steps per segment)
export function sample(P, st = 4) {
  const N = P.length, out = []; if (N < 2) return P;
  const at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
// a soft tube round a centre line: w(s) half width; round tip, open or round root. -> points
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const N = C.length, L = [], R = [];
  let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h, f = 0.95) => [-0.6, 0, 0.6].map((v) => [p[0] + Math.cos(an + v) * h * f, p[1] + Math.sin(an + v) * h * f]);
  const a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(C[N - 1], a, w(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, w(0)) : [])];
}
export const tube = (C, w, o) => path(tubePts(C, w, o));
// the ink line: one even stroke, a second one pushed to the lower right (away from the lamp) so it swells there
export function ink(d, w, { col = E.ink, swell = 0.22 } = {}) {
  const a = `fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
  if (!swell || w < 3) return `<path d="${d}" ${a}/>`;
  const id = KU.uid("i"), o = f1(w * swell);
  return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
// a line that thins at its ends: P = points, w = widest
export function taperLine(P, w, { col = E.ink, a = 0.12, b = 0.12, op = 1 } = {}) {
  const C = sample(P, 3), N = C.length;
  return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
// a painted form: fill, what lies inside it (clipped), then the ink. inside(id) optional string
export function shape(P, fill, inside = "", w = 0, o = {}) {
  const d = typeof P === "string" ? P : path(P); let s = `<path d="${d}" fill="${fill}"/>`;
  if (inside) { const id = KU.uid("c"); s = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + s + `<g clip-path="url(#${id})">${inside}</g>`; }
  return s + (w > 0 ? ink(d, w, o) : "");
}
export const tr = (ox, oy, u, L) => L.map((p) => [(p[0] - ox) / u, (p[1] - oy) / u, ...p.slice(2)]);
const rotP = (p, a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };

// ---------- skin
export function skinOf(grey = 0) { const g = clamp(grey); return { f: mixc(M.skin, M.ghost, g), s: mixc(M.skinS, M.ghostS, g), l: mixc(M.skinL, M.ghostL, g), b: mixc(M.blush, M.ghostS, g) }; }

// ---------- the poses. Units: 1 = an open hand from wrist to middle fingertip; wrist at 0,0; typed as they stand on screen, working toward the right.
// fingers = { T I M R P: [base, joint, joint, tip] }, w = half widths [root, tip]; palm = 9 points round; order = drawing order; under = names drawn behind the thing held
const A = {};
const px = (ox, oy, u) => (...L) => tr(ox, oy, u, L);
const down = (ox, oy, u) => (...L) => L.map((p) => [(p[1] - oy) / u, -(p[0] - ox) / u]);   // the sheet's hands hang down: turned to point right, thumb up
const add = (name, o) => { A[name] = { order: ["P", "R", "M", "I", "T"], under: [], arm: 0, ...o, w: { T: [0.085, 0.052], I: [0.056, 0.043], M: [0.058, 0.044], R: [0.055, 0.042], P: [0.048, 0.037], ...(o.w ?? {}) } }; };
{ const q = down(387, 1030, 160);
  add("relax", { arm: 0, palm: q([372, 1024], [402, 1024], [405, 1050], [409, 1076], [396, 1104], [374, 1110], [351, 1102], [353, 1076], [371, 1048]), grip: q([380, 1130])[0],
    P: q([356, 1090], [346, 1115], [344, 1132], [350, 1152]), R: q([365, 1096], [357, 1130], [357, 1152], [362, 1174]), M: q([376, 1098], [371, 1140], [370, 1163], [373, 1187]), I: q([390, 1096], [385, 1135], [383, 1158], [383, 1180]), T: q([399, 1062], [403, 1086], [404, 1105], [402, 1128]) }); }
{ const q = down(690, 1030, 165), T4 = { T: q([703, 1062], [721, 1080], [731, 1100], [738, 1124]) };
  const palm = q([674, 1022], [707, 1022], [709, 1042], [718, 1068], [706, 1092], [678, 1100], [652, 1090], [662, 1066], [675, 1044]);
  add("spread", { palm, grip: q([680, 1100])[0], ...T4, I: q([694, 1082], [690, 1118], [694, 1146], [704, 1178]), M: q([680, 1088], [667, 1126], [664, 1152], [669, 1194]), R: q([668, 1086], [644, 1118], [632, 1144], [634, 1184]), P: q([661, 1074], [638, 1088], [618, 1106], [603, 1136]) });
  add("open", { palm, grip: q([680, 1100])[0], ...T4, I: q([694, 1082], [692, 1122], [694, 1150], [699, 1182]), M: q([681, 1088], [675, 1130], [673, 1160], [674, 1196]), R: q([669, 1086], [656, 1122], [651, 1150], [651, 1182]), P: q([660, 1078], [640, 1102], [631, 1124], [627, 1148]) });
  add("flatWall", { palm, grip: q([680, 1100])[0], T: q([704, 1062], [726, 1072], [743, 1084], [757, 1100]), I: q([696, 1080], [704, 1118], [710, 1146], [716, 1176]), M: q([681, 1088], [680, 1130], [680, 1160], [681, 1194]), R: q([668, 1086], [655, 1122], [648, 1150], [642, 1182]), P: q([660, 1076], [638, 1098], [624, 1118], [612, 1140]) });
  add("openFear", { arm: -8, palm, grip: q([680, 1100])[0], T: q([704, 1060], [727, 1066], [744, 1078], [750, 1096]), I: q([697, 1080], [710, 1112], [716, 1136], [712, 1162]), M: q([682, 1088], [682, 1128], [681, 1154], [672, 1180]), R: q([668, 1086], [651, 1118], [640, 1140], [628, 1160]), P: q([660, 1074], [636, 1088], [620, 1101], [604, 1112]) });
  add("close", { arm: 6, palm: palm.map(([x, y]) => [x, y * 0.92]), grip: q([676, 1110])[0], T: q([704, 1060], [724, 1078], [728, 1102], [722, 1126]), I: q([695, 1082], [698, 1122], [693, 1152], [682, 1180]), M: q([681, 1088], [679, 1132], [671, 1164], [658, 1192]), R: q([668, 1086], [660, 1126], [650, 1156], [636, 1180]), P: q([660, 1078], [645, 1108], [633, 1132], [618, 1152]) }); }
{ const q = px(628, 1382, 160);
  add("rest", { arm: 14, soft: true, palm: q([622, 1362], [660, 1368], [705, 1375], [745, 1390], [752, 1408], [735, 1430], [708, 1434], [664, 1420], [619, 1398]), grip: q([760, 1440])[0], order: ["T", "I", "M", "R", "P"],
    T: q([672, 1378], [712, 1368], [738, 1374], [757, 1388]), I: q([724, 1388], [757, 1404], [775, 1422], [786, 1446]), M: q([716, 1398], [748, 1417], [765, 1436], [774, 1458]), R: q([706, 1409], [735, 1428], [751, 1445], [760, 1463]), P: q([694, 1419], [718, 1434], [732, 1447], [741, 1460]), w: { T: [0.06, 0.045] } }); }
{ const q = px(413, 903, 160), arm = -46, palm = q([399, 892], [430, 852], [458, 821], [474, 822], [478, 842], [470, 862], [468, 890], [436, 907], [424, 916]), grip = q([533, 845])[0], order = ["P", "R", "M", "I", "T"];
  const T = q([443, 880], [474, 875], [498, 862], [521, 853]);
  add("pinch", { arm, palm, grip, order, T, I: q([468, 824], [502, 808], [523, 822], [537, 836]), M: q([467, 837], [498, 825], [513, 836], [523, 848]), R: q([462, 847], [488, 842], [499, 852], [497, 865]), P: q([460, 856], [477, 855], [484, 864], [478, 874]), w: { T: [0.095, 0.05] } });
  add("pull", { arm, palm, grip, order, T: q([443, 880], [477, 868], [502, 857], [524, 851]), I: q([468, 824], [505, 813], [523, 824], [536, 836]), M: q([467, 837], [497, 830], [514, 839], [527, 848]), R: q([462, 847], [484, 844], [491, 855], [483, 866]), P: q([460, 856], [473, 857], [477, 867], [468, 875]), w: { T: [0.095, 0.054], I: [0.058, 0.046] } });
  add("touch", { arm, palm, grip: q([546, 822])[0], order, T: q([443, 880], [470, 876], [490, 872], [506, 870]), I: q([468, 824], [500, 810], [522, 812], [544, 822]), M: q([467, 837], [497, 827], [513, 836], [522, 850]), R: q([462, 847], [486, 844], [496, 855], [494, 868]), P: q([460, 856], [476, 857], [482, 867], [476, 877]), w: { T: [0.095, 0.05] } });
  add("point", { arm: -14, palm: palm.map((p) => { const r = rotP(p, 34); return [r[0], r[1]]; }), grip: [0.98, -0.12], order: ["I", "P", "R", "M", "T"], I: [[0.42, -0.14], [0.64, -0.16], [0.8, -0.15], [0.97, -0.12]], M: [[0.44, -0.06], [0.6, -0.05], [0.62, 0.05], [0.5, 0.08]], R: [[0.43, 0.02], [0.57, 0.04], [0.57, 0.13], [0.46, 0.14]], P: [[0.4, 0.1], [0.51, 0.13], [0.5, 0.2], [0.41, 0.2]], T: [[0.18, 0.0], [0.34, 0.03], [0.46, 0.04], [0.56, -0.01]], w: { T: [0.09, 0.05], M: [0.06, 0.052], R: [0.057, 0.05], P: [0.05, 0.044] } });
  A.point.palm = [[0.0, -0.12], [0.2, -0.16], [0.4, -0.2], [0.5, -0.16], [0.52, -0.02], [0.47, 0.13], [0.36, 0.2], [0.18, 0.18], [0.0, 0.11]];
  add("flick", { arm, palm, grip: q([540, 836])[0], order, T: q([443, 880], [472, 872], [492, 862], [508, 850]), I: q([468, 824], [500, 806], [515, 822], [506, 840]), M: q([467, 837], [500, 822], [519, 828], [537, 840]), R: q([462, 847], [492, 842], [512, 850], [526, 862]), P: q([460, 856], [482, 858], [498, 868], [508, 880]), w: { T: [0.095, 0.05] } });
  add("thumbPress", { arm: -40, palm: [[-0.06, -0.1], [0.05, -0.3], [0.15, -0.49], [0.29, -0.58], [0.42, -0.49], [0.43, -0.29], [0.36, -0.08], [0.2, 0.04], [0.05, 0.09]], grip: [0.77, -0.2], order: ["P", "R", "M", "I", "T"], under: ["I", "M", "R", "P"],
    T: [[0.2, -0.16], [0.42, -0.15], [0.6, -0.23], [0.79, -0.24]], I: [[0.37, -0.4], [0.58, -0.51], [0.74, -0.5], [0.91, -0.43]], M: [[0.34, -0.47], [0.56, -0.62], [0.74, -0.63], [0.93, -0.56]], R: [[0.28, -0.51], [0.49, -0.71], [0.67, -0.75], [0.86, -0.7]], P: [[0.21, -0.5], [0.37, -0.74], [0.52, -0.82], [0.69, -0.81]], w: { T: [0.1, 0.066] } });
}
// thumbSide: the thumb pushes something from the side (a nail's head): pad flat on it, the four fingers curled under it, seen from the side
add("thumbSide", { arm: -45, palm: [[-0.09, -0.07], [0.0, -0.22], [0.05, -0.38], [0.17, -0.47], [0.33, -0.45], [0.43, -0.29], [0.4, -0.06], [0.27, 0.07], [0.09, 0.11]], grip: [0.79, -0.46], order: ["P", "R", "M", "I", "T"],
  I: [[0.3, -0.36], [0.46, -0.37], [0.54, -0.31], [0.51, -0.23]], M: [[0.31, -0.25], [0.47, -0.25], [0.55, -0.18], [0.51, -0.11]], R: [[0.3, -0.14], [0.44, -0.14], [0.51, -0.07], [0.47, -0.01]], P: [[0.25, -0.05], [0.38, -0.04], [0.44, 0.02], [0.4, 0.07]], T: [[0.14, -0.33], [0.36, -0.46], [0.56, -0.5], [0.76, -0.47]], w: { T: [0.098, 0.06], I: [0.064, 0.056], M: [0.065, 0.057], R: [0.062, 0.054], P: [0.054, 0.046] } });
{ const q = px(258, 1135, 160);
  add("holdComb", { arm: 8, palm: q([246, 1113], [272, 1117], [300, 1106], [326, 1102], [340, 1116], [330, 1144], [306, 1164], [276, 1167], [248, 1156]), grip: q([322, 1132])[0], order: ["T", "P", "R", "M", "I"],
    T: q([284, 1116], [312, 1102], [334, 1096], [350, 1088]), I: q([318, 1111], [342, 1112], [354, 1124], [354, 1138]), M: q([312, 1124], [334, 1127], [345, 1139], [344, 1152]), R: q([307, 1137], [326, 1141], [335, 1153], [332, 1165]), P: q([300, 1150], [317, 1156], [323, 1167], [317, 1176]), w: { T: [0.07, 0.048], I: [0.064, 0.056], M: [0.064, 0.056], R: [0.062, 0.054], P: [0.056, 0.048] } });
  add("gripWrist", { arm: -30, palm: [[0.0, -0.13], [0.16, -0.24], [0.34, -0.32], [0.46, -0.3], [0.5, -0.16], [0.44, 0.02], [0.34, 0.12], [0.17, 0.14], [0.02, 0.11]], grip: [0.56, -0.08], order: ["T", "P", "R", "M", "I"], under: ["T"],
    T: [[0.22, 0.02], [0.4, 0.12], [0.56, 0.15], [0.72, 0.12]], I: [[0.42, -0.26], [0.62, -0.28], [0.74, -0.18], [0.76, -0.04]], M: [[0.42, -0.16], [0.6, -0.16], [0.71, -0.06], [0.71, 0.07]], R: [[0.4, -0.06], [0.56, -0.04], [0.65, 0.05], [0.63, 0.17]], P: [[0.36, 0.03], [0.5, 0.07], [0.56, 0.14], [0.53, 0.24]] }); }
{ const q = px(434, 1158, 128);
  add("fist", { arm: -45, palm: q([420, 1148], [433, 1128], [438, 1106], [456, 1094], [478, 1096], [490, 1120], [486, 1150], [468, 1168], [446, 1176]), grip: q([474, 1100])[0], order: ["P", "R", "M", "I", "T"],
    I: q([470, 1106], [488, 1105], [497, 1111], [496, 1120]), M: q([472, 1121], [491, 1119], [501, 1126], [499, 1135]), R: q([472, 1135], [489, 1134], [499, 1141], [496, 1149]), P: q([466, 1148], [482, 1149], [491, 1155], [486, 1163]), T: q([450, 1114], [464, 1104], [478, 1096], [492, 1097]), w: { T: [0.09, 0.075], I: [0.07, 0.062], M: [0.072, 0.064], R: [0.068, 0.06], P: [0.06, 0.052] } }); }
export const HANDS = A;
export const natural = (name, o = {}) => { const v = poseOf(name, o.to, clamp(o.u ?? 0)).arm; return (o.side ?? 1) > 0 ? v : 180 - v; };   // the forearm direction a pose wants at ang 0
export const SIZE = { child: { len: 0.46, w: 1.14, claw: 0, fing: 1 }, woman: { len: 0.56, w: 1, claw: 0.36, fing: 1 }, ghost: { len: 0.66, w: 0.8, claw: 0.42, fing: 1.24 } };
const FN = ["T", "I", "M", "R", "P"];
const L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i] ?? v, u));
function poseOf(name, to, u) {
  const a = A[name]; if (!a) throw new Error(`kun-hands: no pose "${name}" (have ${Object.keys(A).join(", ")})`);
  if (!to || !u) return a; const b = A[to]; if (!b) throw new Error(`kun-hands: no pose "${to}"`); if (u >= 1) return b;
  const o = u < 0.5 ? a : b, r = { order: o.order, under: o.under, soft: o.soft, arm: lerp(a.arm, b.arm, u), palm: a.palm.map((p, i) => L2(p, b.palm[i], u)), grip: L2(a.grip, b.grip, u), w: {} };
  for (const f of FN) { r[f] = a[f].map((p, i) => L2(p, b[f][i], u)); r.w[f] = L2(a.w[f], b.w[f], u); }
  return r;
}
const CURLED = new Set(["fist", "holdComb", "gripWrist", "pinch", "pull", "touch", "flick", "point", "thumbPress", "thumbSide"]);   // bent fingers: the wrist-to-tip length says nothing about the hand's size
export function hand(name, o = {}) {
  const P = poseOf(name, o.to, clamp(o.u ?? 0)), Z = SIZE[o.size ?? "woman"], k = o.k ?? 200, S = Z.len * k * (o.scale ?? 1), side = o.side ?? 1, ang = o.ang ?? 0, sk = o.skin ?? skinOf(o.size === "ghost" ? 1 : 0), nails = o.nails ?? (o.size === "ghost" ? 1 : 0), det = o.detail ?? clamp((S - 150) / 200);
  const X = o.x ?? 0, Y = o.y ?? 0, cs = Math.cos(ang * D), sn = Math.sin(ang * D);
  const T = (p) => { const x = p[0] * S * side, y = p[1] * S; return [X + x * cs - y * sn, Y + x * sn + y * cs]; };
  const w = o.w ?? Math.max(3.5, 0.026 * k), slim = w * 0.3;
  const F = {};
  for (const f of FN) {
    let c = P[f]; if (Z.fing !== 1) c = c.map((p, i) => i === 0 ? p : [c[0][0] + (p[0] - c[0][0]) * Z.fing, c[0][1] + (p[1] - c[0][1]) * Z.fing]);
    const C = sample(c.map(T), 4), [w0, w1] = P.w[f].map((v) => v * S * Z.w), hw = (s) => Math.max(1, lerp(w0, w1, Math.pow(s, 0.8)) * (1 + 0.07 * Math.cos(s * Math.PI * 6)) - slim);
    F[f] = { C, hw, tip: C[C.length - 1], dir: Math.atan2(C[C.length - 1][1] - C[C.length - 3][1], C[C.length - 1][0] - C[C.length - 3][0]) };
  }
  const palm = P.palm.map(T), pd = path(palm);
  const fd = (f) => tube(F[f].C, F[f].hw);
  const line = `stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round" stroke-linecap="round"`, hid = KU.uid("g"), defs = `<defs>${FN.map((f) => `<path id="${hid}${f}" d="${fd(f)}"/>`).join("")}</defs>`;
  const claw = (f) => {
    const q = F[f], h = q.hw(1);
    if (nails > 0.02 && Z.claw) {
      const L = Z.claw * k * nails * (f === "T" ? 0.7 : f === "P" ? 0.75 : 1) * 0.55, n = [Math.cos(q.dir), Math.sin(q.dir)], c = curlSide(q), at = (a, b) => [q.tip[0] + n[0] * a - n[1] * b, q.tip[1] + n[1] * a + n[0] * b];
      const pts = [[...at(-h * 1.5, -h * 0.55), 0], at(-h * 0.2, -h * 1.02), [...at(h * 0.6 + L * 0.5, -h * 0.55 + c * L * 0.1)], [...at(h + L, c * L * 0.3), 1], at(h * 0.6 + L * 0.5, h * 0.62 + c * L * 0.1), at(-h * 0.2, h * 1.02), at(-h * 1.5, h * 0.55)];
      return `<path d="${path(pts)}" fill="${E.claw}" stroke="${mixc(M.ghostS, E.ink, 0.55)}" stroke-width="${f1(w * 0.42)}"/>` + taperLine([at(-h * 0.4, -h * 0.35), at(h * 0.5 + L * 0.4, -h * 0.2 + c * L * 0.08)], Math.max(1, h * 0.3), { col: M.ghostL, op: 0.7 });
    }
    if (det > 0.15 && !(P.hideNails)) {   // a small human nail, close-ups only
      const n = [Math.cos(q.dir), Math.sin(q.dir)], c = -Math.sign(curlSide(q) || 1) * h * 0.28, at = (a, b) => [q.tip[0] + n[0] * a - n[1] * (b + c), q.tip[1] + n[1] * a + n[0] * (b + c)];
      return `<path d="${path([at(-h * 0.85, -h * 0.42), at(-h * 0.1, -h * 0.5), at(h * 0.55, -h * 0.28), at(h * 0.66, 0), at(h * 0.5, h * 0.34), at(-h * 0.1, h * 0.48), at(-h * 0.85, h * 0.4), at(-h * 1.05, 0)])}" fill="${mixc(sk.l, "#ffffff", 0.12)}" stroke="${mixc(sk.s, E.ink, 0.25)}" stroke-width="${f1(w * 0.28)}" opacity="${f1(clamp(det * 2))}"/>`;
    }
    return "";
  };
  // which way a finger curls (screen): the nail sits on the outside, claws bend inside
  function curlSide(q) { const a = q.C[0], b = q.C[Math.floor(q.C.length / 2)], c = q.tip; const v = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); return Math.tanh(v / (S * S * 0.01)); }
  const finger = (f) => {   // ink that thins out toward the root (the cut between two fingers), fill, light tube, creases
    const q = F[f], iw = w * 0.86;
    let s = `<path d="${tube(q.C.slice(1), (v) => { const u = lerp(1 / 12, 1, v); return q.hw(u) - 1.5 + (iw + 1.5) * (P.soft && f !== "T" ? 0.72 * clamp((u - 0.38) * 2.6) : clamp((u - 0.1) * 3.4)); })}" fill="${E.ink}"/><use href="#${hid}${f}" fill="${sk.f}"/>`;
    if (!P.soft) s += `<path d="${path(tubePts(q.C.slice(3), (u) => q.hw(0.25 + u * 0.75) * 0.52 * Math.sin(Math.PI * clamp(0.12 + u * 0.8))).map(([x, y]) => [x + q.hw(0.6) * 0.28, y + q.hw(0.6) * 0.42]))}" fill="${sk.s}" opacity="0.32"/>`;
    if (det > 0.2 && !P.soft) for (const u of [4, 8]) { const i = Math.min(q.C.length - 2, u), a = Math.atan2(q.C[i + 1][1] - q.C[i - 1][1], q.C[i + 1][0] - q.C[i - 1][0]), h = q.hw(i / (q.C.length - 1)); for (const e of [-0.12, 0.16]) { const c = [q.C[i][0] + Math.cos(a) * e * h * 2, q.C[i][1] + Math.sin(a) * e * h * 2]; s += taperLine([[c[0] + Math.sin(a) * h * 0.5, c[1] - Math.cos(a) * h * 0.5], [c[0] + Math.cos(a) * h * 0.12, c[1] + Math.sin(a) * h * 0.12], [c[0] - Math.sin(a) * h * 0.45, c[1] + Math.cos(a) * h * 0.45]], w * 0.34, { col: mixc(sk.s, E.ink, 0.3), a: 0.4, b: 0.4, op: 0.75 }); } }
    return s + claw(f);
  };
  const isU = (f) => (o.under ?? P.under).includes(f);
  const U = P.order.filter(isU), O = P.order.filter((f) => !isU(f));
  const under = U.map((f) => `<use href="#${hid}${f}" fill="${E.ink}" ${line}/>`).join("") + U.map(finger).join("");
  const id = KU.uid("h"), c = palm.reduce((a, p) => [a[0] + p[0] / palm.length, a[1] + p[1] / palm.length], [0, 0]);
  const wr = [(palm[0][0] + palm[8][0]) / 2, (palm[0][1] + palm[8][1]) / 2];
  // the palm's open wrist: the outline stroke is cut off behind the wrist, where the arm's own lines take over
  let over = defs + `<path d="${pd}" fill="${E.ink}" ${line}/>` + O.map((f) => `<use href="#${hid}${f}" fill="${E.ink}" ${line}/>`).join("");
  if (o.fdir !== null) {   // the last bit of the forearm, drawn again between the hand's ink and its skin: wrist and arm are one outline in every layer order
    const fa = (o.fdir ?? (side > 0 ? P.arm + ang : 180 - P.arm + ang)) * D, hw = o.stub?.hw ?? (() => 0.066 * k * (o.scale ?? 1) - w * 0.4), L = o.stub?.len ?? 0.1 * k, q = (a2) => [X + Math.cos(fa) * a2, Y + Math.sin(fa) * a2];
    const C = [-L, -L * 0.75, -L * 0.5, -L * 0.25, 0, 0.045 * k].map(q), T2 = tubePts(C, (v) => hw(Math.max(0, L - v * (L + 0.045 * k))), { tip: false }), n2 = C.length;
    over += `<path d="${path(T2)}" fill="${sk.f}"/>` + ink(path(T2.slice(0, n2 - 1), false), w, { swell: 0 }) + ink(path(T2.slice(n2 + 1), false), w, { swell: 0 });
  }
  over += `<clipPath id="${id}"><path d="${pd}"/></clipPath><path d="${pd}" fill="${sk.f}"/><g clip-path="url(#${id})"><path d="${path(palm.map((p) => [p[0] + (p[0] - c[0]) * 0.05 + S * 0.1, p[1] + S * 0.17]))}" fill="${sk.s}" opacity="0.26"/>${o.blush === 0 ? "" : `<ellipse cx="${f1(lerp(c[0], F.I.C[0][0], 0.8))}" cy="${f1(lerp(c[1], F.I.C[0][1], 0.8))}" rx="${f1(S * 0.1)}" ry="${f1(S * 0.07)}" fill="${sk.b}" opacity="0.16"/>`}</g>`;
  if ((o.size === "ghost" || nails > 0.5) && O.includes("M")) for (const f of ["I", "M", "R"]) over += taperLine([[lerp(wr[0], F[f].C[0][0], 0.45), lerp(wr[1], F[f].C[0][1], 0.45)], [lerp(wr[0], F[f].C[0][0], 0.95), lerp(wr[1], F[f].C[0][1], 0.95)]], w * 0.5, { col: sk.s, a: 0.5, b: 0.3 });
  over += O.map(finger).join("");
  const at = { wrist: [X, Y], tip: F.M.tip, index: F.I.tip, thumb: F.T.tip, grip: T(P.grip), ring: F.R.tip, pinky: F.P.tip };
  if (o.owner) logHand({ owner: o.owner, wrist: [X, Y], tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: o.big ?? (o.size === "ghost" || CURLED.has(name) || CURLED.has(o.to)), cover: o.cover, arm: o.arm });
  return { svg: under + over, under, over, at, arm: P.arm };
}
// where the wrist must be so that the pose's grip point lands on o.grip
export function wristFor(name, o) {
  const P = poseOf(name, o.to, clamp(o.u ?? 0)), Z = SIZE[o.size ?? "woman"], S = Z.len * (o.k ?? 200) * (o.scale ?? 1), side = o.side ?? 1, a = o.ang ?? 0;
  const key = { index: "I", thumb: "T", tip: "M" }[o.by], g = key ? P[key][3] : P.grip, base = key ? P[key][0] : null, q = key && Z.fing !== 1 ? [base[0] + (g[0] - base[0]) * Z.fing, base[1] + (g[1] - base[1]) * Z.fing] : g, r = rotP([q[0] * S * side, q[1] * S], a);
  return [o.grip[0] - r[0], o.grip[1] - r[1]];
}
export function handAt(name, o) { const [x, y] = wristFor(name, o); return hand(name, { ...o, x, y }); }

// ---------- the comb (key-I1): handle at x, y; ang = direction of its back edge, teeth to the right of it
export function comb(x, y, ang, k, o = {}) {
  const U = k / 262, a = ang * D, T = (p) => [x + (p[0] * Math.cos(a) - p[1] * Math.sin(a)) * U, y + (p[0] * Math.sin(a) + p[1] * Math.cos(a)) * U, ...p.slice(2)], w = Math.max(3.5, 0.024 * k);
  const body = [[-52, -9], [-50, 11], [-20, 12], [22, 13], [24, 20, 1], [126, 20, 1], [133, 2], [120, -13], [84, -20], [30, -14], [-20, -12]].map(T);
  let teeth = ""; for (let i = 0; i < 11; i++) { const X = 28 + i * 9.4, L = i === 0 || i === 10 ? 55 : 52 - (i % 3), end = i === 0 || i === 10 ? 3.4 : 2.7; teeth += path([[X - end, 14, 1], [X + end, 14, 1], [X + end * 0.8, L - 2], [X, L + 1.5], [X - end * 0.8, L - 2]].map(T)); }
  return `<path d="${teeth}" fill="${E.comb}" stroke="${E.ink}" stroke-width="${f1(w * 1.05)}" stroke-linejoin="round"/><path d="${teeth}" fill="${E.comb}"/>` + shape(body, E.comb, `<path d="${path([[-60, 4], [20, 5], [130, 10], [130, 26], [-60, 26]].map(T))}" fill="${E.combD}" opacity="0.55"/>` + taperLine([[-40, -4], [30, -7], [84, -13], [116, -6]].map(T), w * 0.55, { col: mixc(E.comb, M.skinL, 0.55) }), w);
}

// ---------- the arm: two soft tubes that share an elbow, joined under the ink
const REACH = { child: [0.72, 0.64], woman: [0.92, 0.86], ghost: [1.3, 1.25] };
export function arm(o) {
  const size = o.size ?? "woman", k = o.k, [l1, l2] = (o.l ?? REACH[size]).map((v) => v * k), S = o.from; let W = o.to.slice(0, 2);
  let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1; const max = (l1 + l2) * 0.995, soft = max * 0.94;
  if (d > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft))); W = [S[0] + dx / d * e, S[1] + dy / d * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; d = e; }
  const near = Math.max(d, Math.abs(l1 - l2) + 0.12 * k), ca = clamp((l1 * l1 + near * near - l2 * l2) / (2 * l1 * near), -1, 1), a = Math.atan2(dy, dx) + (o.bend ?? 1) * Math.acos(ca);
  const El = o.elbow ? o.elbow : [S[0] + Math.cos(a) * l1, S[1] + Math.sin(a) * l1];
  const sk = o.skin ?? skinOf(size === "ghost" ? 1 : 0), w = o.lw ?? Math.max(3.5, 0.026 * k), q = o.w ?? 1, sleeve = o.sleeve, lt = o.light ?? 1;
  const line = `stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"`, slim = w * 0.4;
  const seg = (A0, B0, ws, op) => { const n = ws.length - 1, C = Array.from({ length: 7 }, (_, i) => [lerp(A0[0], B0[0], i / 6), lerp(A0[1], B0[1], i / 6)]); return tubePts(C, (s) => { const i = Math.min(n - 1, Math.floor(s * n)), v = s * n - i; return Math.max(1, lerp(ws[i], ws[i + 1], v * v * (3 - 2 * v)) * k * q - slim); }, op); };
  const wsF = { child: [0.106, 0.105, 0.066], woman: [0.112, 0.105, 0.066], ghost: [0.1, 0.088, 0.055] }[size], stub = { len: (sleeve === "keb" ? 0.13 : sleeve === "gown" ? 0.2 : 0.24) * k, hw: (d2) => { const fl = Math.hypot(W[0] - El[0], W[1] - El[1]) || 1, A3 = sleeve === "keb" ? [0.1, 0.1, 0.072, 0.064] : sleeve === "gown" ? [0.085, 0.08, 0.055] : wsF, sp = sleeve === "gown" ? 1 - d2 / (fl * 0.7) : 1 - d2 / fl, nn = A3.length - 1, ii = clamp(Math.floor(sp * nn), 0, nn - 1), v = clamp(sp * nn - ii); return Math.max(1, lerp(A3[ii], A3[ii + 1], v * v * (3 - 2 * v)) * k * q - slim) - w * 0.0; } };
  const fdir = Math.atan2(W[1] - El[1], W[0] - El[0]), udir = Math.atan2(El[1] - S[1], El[0] - S[0]), bendA = Math.abs(((fdir - udir) * 180 / Math.PI + 540) % 360 - 180), bs = Math.sign(Math.sin(fdir - udir)) || 1;
  const crease = (sc = 1) => { if (bendA < 28) return ""; const m = [(-Math.cos(udir) + Math.cos(fdir)), (-Math.sin(udir) + Math.sin(fdir))], ml = Math.hypot(m[0], m[1]) || 1, r = (size === "child" ? 0.105 : 0.15) * k * q * sc; const p = [El[0] + m[0] / ml * r * 0.95, El[1] + m[1] / ml * r * 0.95]; return taperLine([p, [lerp(p[0], El[0], 0.45), lerp(p[1], El[1], 0.45)], [El[0] - Math.cos(fdir) * r * 0.35, El[1] - Math.sin(fdir) * r * 0.35]], w * 0.72, { a: 0, b: 0.7 }); };
  const out = (x) => x; let s = "", cuff = null;
  const wp = { child: [[0.12, 0.118, 0.104], [0.106, 0.105, 0.066]], woman: [[0.125, 0.12, 0.11], [0.112, 0.105, 0.066]], ghost: [[0.12, 0.11, 0.1], [0.1, 0.088, 0.055]] }[size];
  const tone = (pts, fill, shade, inside = "") => shape(pts, fill, `<path d="${path(pts.map(([x, y]) => [x + 0.055 * k * q, y + 0.075 * k * q]))}" fill="${shade}" opacity="0"/>` + inside);
  const both = (U, Fo, fill, shade, inU = "", inF = "") => {
    const i1 = KU.uid("a"), i2 = KU.uid("a"), lt2 = mixc(fill, shade, 0.42), one = (i, dx2, dy2, x) => `<clipPath id="${i}c"><use href="#${i}"/></clipPath><use href="#${i}" fill="${lt2}"/><g clip-path="url(#${i}c)"><use href="#${i}" x="${f1(dx2)}" y="${f1(dy2)}" fill="${fill}"/>${x}</g>`;
    return `<defs><path id="${i1}" d="${path(U)}"/><path id="${i2}" d="${path(Fo)}"/></defs><use href="#${i1}" fill="${E.ink}" ${line}/><use href="#${i2}" fill="${E.ink}" ${line}/>` + one(i1, 0.05 * k * lt, -0.03 * k, inU) + one(i2, 0.035 * k * lt, -0.045 * k, inF);
  };
  const sprig = (A0, B0, col, len, id) => { const a2 = Math.atan2(B0[1] - A0[1], B0[0] - A0[0]), c = [lerp(A0[0], B0[0], 0.52), lerp(A0[1], B0[1], 0.52)]; return motif(o.motif ?? "sprig", c[0], c[1], a2 / D - 90 + 180, len, col); };
  if (sleeve === "keb") {
    const Cw = [W[0] - Math.cos(fdir) * 0.16 * k, W[1] - Math.sin(fdir) * 0.16 * k];   // the wrist shows below the cuff
    s += both(seg(El, W, [0.1, 0.1, 0.072, 0.064], { tip: true, root: true }), seg(El, W, [0.1, 0.1, 0.072, 0.064], { tip: true, root: true }), sk.f, sk.s);
    const U = seg(S, El, [0.178, 0.186, 0.17, 0.165], { root: true }), Fo = seg(El, Cw, [0.165, 0.165, 0.152, 0.158], { root: true, tip: false });
    // scalloped lace edge: three lobes across the cuff
    const n = [-Math.sin(fdir), Math.cos(fdir)], f = [Math.cos(fdir), Math.sin(fdir)], h = 0.158 * k * q - slim, lobes = [], NL = 3;
    for (let i = 0; i <= NL * 2; i++) { const v = -1 + i / NL, e = i % 2 ? 0.075 * k : 0; lobes.push([Cw[0] + n[0] * h * v + f[0] * e, Cw[1] + n[1] * h * v + f[1] * e, i % 2 ? 0 : 1]); }
    const fo = [...Fo.slice(0, 7), ...lobes.map((p) => p), ...Fo.slice(7)];
    const band = path([...lobes, ...lobes.slice().reverse().map((p) => [p[0] - f[0] * 0.05 * k, p[1] - f[1] * 0.05 * k, p[2]])]);
    s += both(U, fo, M.keb, M.kebD, sprig(S, El, M.kebPat, 0.62 * k), sprig(El, Cw, M.kebPat, 0.5 * k) + `<path d="${band}" fill="${M.kebPat}" opacity="0.75"/>` + motif("dot", lerp(El[0], Cw[0], 0.9) + n[0] * h * 0.5, lerp(El[1], Cw[1], 0.9) + n[1] * h * 0.5, 0, 0.045 * k, M.kebPat)) + crease(1.15);
    cuff = Cw;
  } else if (sleeve === "blo") {
    const U = seg(S, El, wp[0], { root: true }), Fo = seg(El, W, wp[1], { root: true, tip: true });
    s += both(U, Fo, sk.f, sk.s) + crease();
    const c = 0.56, Cp = [lerp(S[0], El[0], c), lerp(S[1], El[1], c)], n = [-Math.sin(udir), Math.cos(udir)], u = [Math.cos(udir), Math.sin(udir)], sl = seg(S, Cp, [0.165, 0.185, 0.2, 0.215], { root: true, tip: false }), h = 0.215 * k * q - slim;
    sl.splice(7, 0, [Cp[0] - n[0] * h, Cp[1] - n[1] * h, 1], [Cp[0] + u[0] * 0.035 * k, Cp[1] + u[1] * 0.035 * k], [Cp[0] + n[0] * h, Cp[1] + n[1] * h, 1]);
    s += `<path d="${path([[Cp[0] - n[0] * h * 0.55, Cp[1] - n[1] * h * 0.55], [Cp[0] + u[0] * 0.13 * k, Cp[1] + u[1] * 0.13 * k], [Cp[0] + n[0] * h * 0.55, Cp[1] + n[1] * h * 0.55]])}" fill="${sk.s}" opacity="0.35"/>`;
    s += shape(sl, M.blo, `<path d="${path([[Cp[0] + n[0] * h * -0.2 * bs, Cp[1] + n[1] * h * -0.2 * bs], [lerp(S[0], Cp[0], 0.3) - n[0] * h * 0.55, lerp(S[1], Cp[1], 0.3) - n[1] * h * 0.55], [S[0] - n[0] * h * 1.2, S[1] - n[1] * h * 1.2], [Cp[0] - n[0] * h * 1.3 + u[0] * 0.1 * k, Cp[1] - n[1] * h * 1.3 + u[1] * 0.1 * k]])}" fill="${M.bloD}" opacity="0.5"/>` + motif("spray", Cp[0] - u[0] * 0.13 * k, Cp[1] - u[1] * 0.13 * k, udir / D - 90, 0.3 * k, M.bloPat), 0);
    s += ink(path(sl.slice(o.root === "open" ? 1 : 0, sl.length - (o.root === "open" ? 4 : 0)), o.root !== "open"), w);
    cuff = Cp;
  } else if (sleeve === "gown") {   // the sheet's wide sleeve: tight to the elbow, then a long opening that hangs in torn strips; the bare forearm comes out of its dark lining
    const f = [Math.cos(fdir), Math.sin(fdir)], g = o.hang ?? [0, 1], cr = f[0] * g[1] - f[1] * g[0], sg = Math.abs(cr) < 0.12 ? (o.bend ?? 1) * -1 : Math.sign(cr), n = [-f[1] * sg, f[0] * sg], H = (o.drape ?? 1) * k, Cw = lerp2(El, W, 0.7), sw = (o.sway ?? 0) * k;
    const par = Math.abs(f[0] * g[0] + f[1] * g[1]) ** 2, sp = 0.45 + 0.3 * par; let h2 = [g[0] + n[0] * sp, g[1] + n[1] * sp];   // par: an arm that hangs opens its sleeve sideways const hl = Math.hypot(h2[0], h2[1]) || 1; h2 = [h2[0] / hl, h2[1] / hl];
    const at = (P, a2, b2, c2 = 0) => [P[0] + f[0] * a2 * k + n[0] * b2 * k + h2[0] * c2 * H + sw * c2, P[1] + f[1] * a2 * k + n[1] * b2 * k + h2[1] * c2 * H];   // along the arm, across it, hanging
    // the bell of the sheet: it widens from the elbow, the mouth hangs open to the hip in torn strips
    const lip = at(Cw, 0.08, -0.165), tears = [[0.1, 0.02, 1.38], [0.04, 0.05, 1.02], [-0.03, 0.04, 1.62], [-0.13, 0.06, 1.12], [-0.22, 0.05, 1.36], [-0.32, 0.07, 0.92], [-0.42, 0.06, 1.04], [-0.5, 0.08, 0.66]];
    const outer = [at(El, -0.1, -0.16), at(El, 0.12, -0.168), at(lerp2(El, Cw, 0.6), 0, -0.165), [...lip, 1], at(Cw, 0.1, 0.02, 0.12), at(Cw, 0.13, 0.03, 0.6), ...tears.map((q, i) => [...at(Cw, ...q), 1]), at(lerp2(El, Cw, 0.32), 0, 0.14, 0.34), at(El, 0.03, 0.19, 0.06), at(El, -0.13, 0.15), at(El, -0.175, 0)];
    const lining = [[...lip, 1], at(Cw, 0.2, 0.05, 0.14), at(Cw, 0.27, 0.06, 0.6), [...at(Cw, 0.23, 0.06, 1.16), 1], at(Cw, 0.14, 0.06, 0.86), [...at(Cw, 0.08, 0.06, 1.24), 1], at(Cw, -0.1, 0.04, 0.6), at(Cw, -0.1, 0, 0)];
    s += shape(lining, M.gownS, `<path d="${path([at(Cw, 0.02, 0, 0), at(Cw, 0.12, 0.05, 0.2), at(Cw, 0.1, 0.05, 0.6), at(Cw, -0.1, 0.05, 0.6)])}" fill="${E.ink}" opacity="0.25"/>`, w);
    const Fa = seg(lerp2(El, W, 0.3), W, [0.085, 0.08, 0.055], { root: true, tip: true }), dF = path(Fa); s += `<path d="${dF}" fill="${E.ink}" ${line}/><path d="${dF}" fill="${sk.f}"/>` + taperLine([lerp2(El, W, 0.62), lerp2(El, W, 0.8), lerp2(El, W, 0.96)].map((q) => [q[0] + n[0] * 0.03 * k, q[1] + n[1] * 0.03 * k]), 0.03 * k, { col: sk.s, op: 0.6 });
    const ha = Math.atan2(h2[1], h2[0]) / D - 90;
    s += both(seg(S, El, [0.15, 0.158, 0.155], { root: true }), outer, M.gown, M.gownD, sprig(S, El, M.gownPat, 0.7 * k), motif("sprig", ...at(Cw, -0.16, 0, 0.42), ha + 4, 0.62 * k, M.gownPat, 0.9) + motif("sprig", ...at(El, 0.12, 0, 0.08), ha + 20, 0.36 * k, M.gownPat, 0.9) + taperLine([at(Cw, -0.02, 0, 0.05), at(Cw, -0.05, 0, 0.4), at(Cw, -0.1, 0.03, 0.8)], w * 0.6, { col: M.gownD }));
    if (bendA > 40) s += crease(1);
    cuff = Cw;
  } else s += both(seg(S, El, wp[0], { root: true }), seg(El, W, wp[1], { root: true, tip: true }), sk.f, sk.s) + crease();
  // key-I1's people have heads a quarter larger than life: the arm is judged against a life-size head
  if (o.owner) logArm({ owner: o.owner, shoulder: S, elbow: El, wrist: W, k: 1, headH: k * (size === "child" ? 0.66 : 0.76), headW: 0.7 * k, handLen: SIZE[size].len * k, sleeveW: 0.36 * k * q, cuff: W, glove: W, side: o.side ?? true, creature: size === "ghost", holding: !!o.holding, edge: o.edge, fore: o.fore ?? 1 });
  return { svg: s, wrist: W, elbow: El, dir: fdir / D, udir: udir / D, cuff, stub };
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- cloth motifs: drawn once per frame-id, reused by <use>. size = length in px, ang 0 = upright
const LEAF = (x, y, a, l, w) => { const c = Math.cos(a), s = Math.sin(a), T = (u, v) => `${f1(x + (c * u - s * v))},${f1(y + (s * u + c * v))}`; return `M${T(0, 0)}C${T(l * 0.25, -w)} ${T(l * 0.75, -w)} ${T(l, 0)}C${T(l * 0.7, w * 0.9)} ${T(l * 0.25, w * 0.8)} ${T(0, 0)}Z`; };
const MOT = {
  sprig() { let d = `M-1.4,50L-1,-34L1,-34L1.4,50Z` + LEAF(0, -31, -Math.PI / 2, 21, 8.5); for (const [y, l] of [[-14, 18], [5, 21], [24, 21], [42, 19]]) d += LEAF(1, y, -0.72, l, 7) + LEAF(-1, y, -Math.PI + 0.72, l, 7); return d; },
  fern() { let d = `M-1.3,50L-1,-40L1,-40L1.3,50Z` + LEAF(0, -36, -1.75, 16, 5); for (let i = 0; i < 6; i++) { const y = -24 + i * 13, l = 15 + 8 * Math.sin((i + 1) / 6.5 * 3); d += LEAF(1, y, -0.62, l, 5.6) + LEAF(-1, y + 5, -Math.PI + 0.62, l, 5.6); } return d; },
  spray() { let d = ""; for (const [a, l, r, w] of [[-90, 26, 10, 7], [-150, 22, 12, 6], [-30, 22, 12, 6], [-172, 20, 26, 6], [-8, 20, 26, 6]]) d += LEAF(Math.cos(a * D) * r, Math.sin(a * D) * r + 12, a * D, l, w); return d + LEAF(-42, 14, -0.4, 14, 6) + LEAF(30, 10, 0.4, 14, 6) + LEAF(0, 18, 1.57, 14, 5); },
  flower() { let d = ""; for (let i = 0; i < 4; i++) d += LEAF(Math.cos(i * 1.5708) * 9, Math.sin(i * 1.5708) * 9, i * 1.5708, 30, 13); return d + "M-5,0A5,5 0 1 0 5,0A5,5 0 1 0 -5,0Z"; },
  neck() { return LEAF(-3, -8, -1.9, 26, 8) + LEAF(3, 2, 1.45, 26, 7) + LEAF(-12, 4, 2.9, 14, 6) + LEAF(12, 0, 0.1, 14, 6); },
  dot() { return "M-48,4C-46,-34 -10,-54 22,-44C52,-32 56,12 34,36C8,58 -46,46 -48,4Z"; },
  diamond() { let d = ""; const q = (x, y, s) => `M${x},${y - s * 1.25}L${x + s},${y}L${x},${y + s * 1.25}L${x - s},${y}Z`; for (const [i, j] of [[0, -2], [-1, -1], [1, -1], [-2, 0], [0, 0], [2, 0], [-1, 1], [1, 1], [0, 2]]) d += q(i * 13, j * 17, 9.5); return d; },
};
export function motif(kind, x, y, ang, size, col, op = 1) {
  return `<use href="#kum${kind}" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${f3(size / 100)})" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
const f3 = (v) => (Math.round(v * 1000) / 1000).toString();
// the motifs as symbols: every body puts them in front of its own back layer (the same ids, the same shapes)
export function motifDefs() { return `<defs>${Object.keys(MOT).map((m) => `<path id="kum${m}" d="${MOT[m]()}"/>`).join("")}</defs>`; }

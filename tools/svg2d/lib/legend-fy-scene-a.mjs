// The ladle (Funayurei): THE SCENES, part A (shots 1 - 10c). Composer SA, 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as A from "./legend-fy-scene-a.mjs";      A.draw("2a", t, x) -> svg of the whole picture (no defs / grade / vignette / captions: the board does that). x = the kit of CLIP/board.mjs.
//   A.VIEW[name](state) -> svg: one function per framing, state = plain numbers. ACT[shot](q, x) types the motion (q = seconds since the cut).
//   For the others (SB, SC): A.above(t, st), A.rail(t, st)
// ====================================================================
import * as FY from "./legend-fy-look.mjs";
import * as FP from "./legend-fy-plan.mjs";
import * as SEA from "./legend-fy-sea.mjs";
import * as BO from "./legend-fy-boat.mjs";
import * as FD from "./folklore/cast/fy-dead.mjs";
import { FM, aimCam, spot, kf, ladleIn } from "./folklore/cast/fy-moves.mjs";
import { makeNami } from "./folklore/base/people/fy-nami.mjs";
import { makeGran } from "./folklore/base/people/fy-gran.mjs";
import { scene, solved, resetIds } from "./folklore/base/figure.mjs";
import { well } from "./folklore/cast/fy-tower.mjs";
import { hand, handAt, cord, knockMove, sleeveEnd, path, tubePts, taperLine, sample, drop } from "./folklore/cast/fy-hands.mjs";
import { ladle, ring, burst } from "./folklore/cast/fy-ladle.mjs";
import { cordInsert, overHand } from "./folklore/cast/fy-inserts.mjs";
import { logHead } from "./limbs.mjs";
import { namiHead, blinkNow } from "./folklore/cast/fy-nami.mjs";
const { M, E, lerp, clamp, hash, mix } = FY, V = FP.VIEWS, TAU = Math.PI * 2, D = Math.PI / 180;
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => ez((t - a) / (b - a));
const hump = (t, a, b, c, d) => seg(t, a, b) * (1 - seg(t, c, d));
const G = (tr, s) => `<g transform="${tr}">${s}</g>`, scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : "");
// a painted set in whole pixels: the rounded pen place is carried along, so nothing drifts (boat and sea a third lighter)
const slimD = (d) => { let x = 0, y = 0, X = 0, Y = 0, sx = 0, sy = 0, o = "", m; const re = /([a-zA-Z])([^a-zA-Z]*)/g, NN = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7 }, R = Math.round, pr = (a) => a.reduce((r, v) => r + (v < 0 || r === "" ? v : " " + v), "");
  while ((m = re.exec(d))) { const U = m[1].toUpperCase(), rel = m[1] !== U; if (U === "Z") { o += "Z"; x = sx; y = sy; X = R(x); Y = R(y); continue; } const a = (m[2].match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number), k = NN[U]; if (!k) return d;
    for (let i = 0; i + k <= a.length; i += k) { const g = a.slice(i, i + k), bx = rel ? x : 0, by = rel ? y : 0; let q;
      if (U === "H") { x = bx + g[0]; q = [R(x) - X]; X = R(x); } else if (U === "V") { y = by + g[0]; q = [R(y) - Y]; Y = R(y); }
      else if (U === "A") { x = bx + g[5]; y = by + g[6]; q = [n1(g[0]), n1(g[1]), g[2], g[3], g[4], R(x) - X, R(y) - Y]; X = R(x); Y = R(y); }
      else { q = []; for (let j = 0; j < k; j += 2) q.push(R(bx + g[j]) - X, R(by + g[j + 1]) - Y); x = bx + g[k - 2]; y = by + g[k - 1]; if (U === "M" && !i) { sx = x; sy = y; q = [R(x), R(y)]; } X = R(x); Y = R(y); }
      o += (U === "M" ? (i ? "l" : "M") : U.toLowerCase()) + pr(q); } } return o.replace(/([clqst])([^a-zA-Z]*)(?:\1([^a-zA-Z]*))+/g, (w, c) => c + w.slice(1).split(c).reduce((r, v) => r + (v[0] === "-" || r === "" ? v : " " + v), "")); };
export const slim = (svg) => svg.replace(/ d="([^"]*)"/g, (_, d) => ` d="${slimD(d)}"`);
const n2 = (v) => Math.round(v * 100) / 100;
const once = (f) => { let v; return () => (v ??= f()); };
const NAMI = once(makeNami), GRAN = once(makeGran);
const RL = { side: 1, col: E.rimLamp, a: 0.95 }, RI = { side: -1, col: E.rimIce, a: 0.85 };

// ================================================================== NAMI KNEELS (1, 3): drawn by hand over key-I1, seen from above; only the head, the hands and the ladle are the shared ones
// st { t, pull 0..1 (makes herself small), look [x, y], yaw (added), pitch, roll, expr, tight 0..1 (fists), dx (sways) }
const J = (P, f, w = 5, x = "") => `<path d="${path(P)}" fill="${f}" stroke="${E.ink}" stroke-width="${w}" stroke-linejoin="round"${x}/>`, F0 = (P, f, a = 1) => `<path d="${path(P)}" fill="${f}"${a < 1 ? ` opacity="${a}"` : ""}/>`, LN = (P, w = 4, col = E.ink, a = 0.35, b = 0.45, op = 1) => taperLine(P, w, { col, a, b, op, st: 2 });
const inP = (d, s) => { const id = FY.uid("k"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const GP = FY.palette({ tr: { lamp: "#4a453f", sea: "#363a46" }, trL: { lamp: "#67604f", sea: "#4d5666" }, hair: { lamp: "#17181f", sea: "#141a2c" }, hairL: { lamp: "#454a5e", sea: "#3e5678" }, hairD: "#0b0c12", mouth: "#5a2420", iris: { lamp: "#1d1210", sea: "#141220" }, irisL: { lamp: "#8a5230", sea: "#5c5468" } });
export function girl(st = {}) {
  const t = st.t ?? 0, p = st.pull ?? 0, br = Math.sin(t * 2.1), hx = 1.6 * Math.sin(t * 0.9), sw = 2.2 * Math.sin(t * 2.1 - 0.9);
  // the body as one soft field: breath lifts chest and shoulders, pull draws shoulders up and arms in; the knees stay on the boards
  const W = (q) => { const [x, y, c] = q, up = clamp((1080 - y) / 160), sh = clamp((1010 - y) / 90), r = [x + hx * up * 0.7 - (x - 548) * 0.055 * p * up, y - (2.2 * br + 4) * sh - 7 * p * sh + 9 * p * up * (1 - sh)]; return c ? [...r, 1] : r; }, A = (L) => L.map(W), ink = E.ink;
  const cs = M.jacket, cd = M.jacketD, cl = M.jacketL, cm = mix(M.jacket, M.jacketD, 0.5), trs = GP.tr, trl = GP.trL;
  let s = F0([[398, 1112], [440, 1078], [560, 1060], [668, 1076], [684, 1112], [640, 1150], [628, 1182], [540, 1194], [470, 1178], [412, 1146]], M.woodDD, 0.55);
  // the bare foot under her, sole to us
  const foot = [[408, 1112], [414, 1101], [428, 1097], [446, 1101], [474, 1108], [512, 1112], [540, 1130, 1], [530, 1160, 1], [498, 1147], [462, 1138], [432, 1131], [413, 1124]];
  s += J(foot, M.skin) + inP(path(foot), F0([[400, 1121], [440, 1122], [486, 1130], [548, 1142], [540, 1166], [470, 1150], [410, 1136]], M.skinS, 0.75) + F0([[424, 1101], [456, 1106], [500, 1115], [470, 1113], [430, 1108]], M.skinL, 0.7)) + LN([[417, 1106], [423, 1111], [421, 1118]], 3) + LN([[427, 1101], [432, 1107], [431, 1114]], 3);
  // legs: the far knee, the near knee
  const far = [[585, 1040], [612, 1040], [640, 1060], [657, 1084], [655, 1106], [638, 1122], [612, 1124], [585, 1112], [572, 1080]], near = [[512, 1112, 1], [534, 1092], [570, 1080], [598, 1092], [616, 1114], [619, 1138], [606, 1160], [580, 1171], [546, 1172], [520, 1163], [512, 1140]];
  s += J(far, trs) + inP(path(far), F0([[560, 1072], [600, 1082], [636, 1112], [650, 1130], [570, 1130]], M.trouserD) + F0([[612, 1046], [636, 1062], [650, 1084], [640, 1082], [622, 1064]], trl)) + LN([[598, 1068], [622, 1078], [640, 1096]], 3.5);
  s += J(near, trs) + inP(path(near), F0([[505, 1130], [540, 1146], [580, 1152], [624, 1130], [620, 1180], [505, 1180]], M.trouserD) + F0([[548, 1092], [574, 1088], [596, 1100], [608, 1122], [590, 1110], [568, 1102]], trl)) + LN([[522, 1118], [548, 1126], [576, 1122]], 3.5) + LN([[520, 1136], [546, 1144], [566, 1158]], 3.5) + LN([[602, 1120], [592, 1134], [574, 1140]], 3);
  // the jacket: back, skirt, chest in one silhouette
  const body = A([[500, 876], [478, 890], [462, 914], [450, 944], [441, 972], [438, 996], [444, 1010], [437, 1030], [433, 1056], [438, 1082], [450, 1102], [472, 1119], [500, 1126], [526, 1120, 1], [520, 1106, 1], [548, 1098], [556, 1086, 1], [562, 1090, 1], [600, 1066], [630, 1046, 1], [612, 1030], [604, 1000], [606, 960], [600, 920], [588, 892], [570, 874]]), bodyD = path(body);
  s += J(body, cs, 6) + inP(bodyD, F0(A([[430, 870], [482, 880], [470, 930], [462, 985], [470, 1010], [462, 1050], [478, 1090], [520, 1112], [540, 1140], [420, 1140]]), cd) + F0(A([[478, 1046], [494, 1074], [520, 1092], [508, 1108], [482, 1088]]), cl, 0.5)
    + F0(A([[560, 1030], [600, 1030], [628, 1046], [596, 1066], [570, 1078], [556, 1062]]), mix(cs, cl, 0.45)) + F0(A([[470, 1100], [500, 1112], [526, 1118], [500, 1130], [470, 1124]]), mix(cd, ink, 0.25))
    // patches on back and skirt
    + patch(A([[446, 1034], [468, 1026], [470, 1062], [448, 1070]]), mix(M.patchA, cd, 0.35), t) + patch(A([[478, 1066], [522, 1058], [530, 1094], [488, 1104]]), M.patchB) + patch(A([[584, 1032], [612, 1026], [606, 1052], [580, 1062]]), M.patchA) + patch(A([[452, 918], [468, 908], [474, 934], [454, 946]]), mix(M.patchB, cd, 0.3))
    + LN(A([[540, 1056], [546, 1078], [540, 1100]]), 3.5) + LN(A([[566, 1052], [574, 1070], [572, 1086]]), 3.5) + LN(A([[470, 1020], [462, 1050], [470, 1082]]), 3.5, ink, 0.3, 0.6));
  // the rope round her waist
  s += `<path d="${path(tubePts(sample(A([[440, 1000], [456, 1016], [480, 1028], [510, 1032]]), 3), () => 6))}" fill="${M.rope}" stroke="${ink}" stroke-width="4" paint-order="stroke"/>` + [0, 1, 2, 3, 4].map((i) => LN(A([[446 + i * 13, 1002 + i * 6.4], [456 + i * 13, 1015 + i * 5.4]]), 3, M.ropeD, 0.1, 0.1)).join("");
  // neck and the open collar
  const skin = A([[528, 868], [530, 890], [546, 916], [559, 944, 1], [566, 916], [572, 890], [574, 866]]);
  s += J(skin, M.skin, 4) + inP(path(skin), F0(A([[520, 868], [580, 868], [576, 890], [560, 898], [540, 892], [534, 910], [552, 940], [530, 920]]), M.skinS, 0.85));
  const colR = A([[522, 874, 1], [534, 900], [549, 926], [562, 956, 1], [552, 984, 1], [536, 960], [518, 926], [504, 888, 1]]), colL = A([[572, 872, 1], [582, 880, 1], [586, 906], [576, 940], [556, 978, 1], [548, 962, 1], [562, 932], [570, 902]]);
  s += J(colL, mix(cl, cs, 0.4), 4.5) + J(colR, mix(cl, cs, 0.25), 4.5) + LN(A([[517, 892], [530, 926], [546, 956]]), 3, cd) + F0(A([[528, 892], [536, 908], [532, 912], [524, 896]]), cl);
  // shoulder light and folds of the chest
  s += LN(A([[600, 924], [590, 948], [574, 966]]), 4) + LN(A([[592, 902], [596, 930]]), 5, cl, 0.4, 0.5, 0.8);
  // ladle: one line from the skirt to beside her head
  const tilt = 0.8 * br, g = W([525, 1051]), top = W([626, 906]), ang = Math.atan2(top[1] - g[1], top[0] - g[0]) / D, L = ladle("good", { x: g[0], y: g[1], k: 142, ang: ang + tilt * 0.2, tilt: 46, len: 1.2, side: 1, t, lean: 10, rim: { side: 1, col: E.rimLamp, a: 0.8 } });
  // HER left arm (screen right): sleeve, forearm, fist over the handle
  const armL = A([[596, 892], [612, 912], [628, 944], [640, 974], [641, 996], [632, 1010], [616, 1016], [604, 1006], [600, 990], [586, 978], [580, 950], [584, 915]]), hl = W([601, 961]);
  // HER right arm first (screen left): wrist with the cord goes under the left forearm
  const hr = W([590, 990]), HR = hand("fist", { x: hr[0], y: hr[1], k: 158, ang: -38, side: -1, who: "nami", t, fore: 0.3, fdir: -16, light: [0.5, -0.8] });
  const inn = A([[602, 938, 1], [614, 936], [626, 950], [632, 972], [628, 992], [616, 1002], [606, 996], [604, 976]]), RB = J(armL, cs, 5.5) + inP(path(armL), F0(A([[588, 900], [604, 912], [618, 938], [602, 946], [590, 930]]), cl)) + J(inn, cd, 4);
  const lip = A([[624, 930, 1], [632, 945], [642, 972], [643, 996], [633, 1011], [616, 1017], [605, 1008], [602, 998, 1], [614, 1000], [623, 988], [626, 970], [622, 950, 1]]), RF = `<path d="${path(lip)}" fill="${cs}"/>` + inP(path(lip), F0(A([[640, 950], [652, 1000], [622, 1022], [600, 1010], [616, 1006], [632, 988]]), cd) + "") + LN(A([[624, 930], [632, 945], [642, 972], [643, 996], [633, 1011], [616, 1017], [605, 1008], [602, 998]]), 5.5, ink, 0.1, 0.1) + LN(A([[621, 948], [626, 970], [623, 988], [614, 1000], [603, 999]]), 4, ink, 0.1, 0.1);
  const HL = hand("gripBack", { x: hl[0] + 8, y: hl[1] + 3, k: 160, ang: 196, side: 1, who: "nami", t, fore: 0.17, fdir: 200, light: [0.5, -0.8] });
  s += RB + L.back + L.front + HR.under + HR.over + HL.under + HL.over + RF;
  // the right sleeve: from the shoulder over the elbow to the cuff
  const armR = A([[486, 884], [502, 888], [520, 908], [534, 944], [547, 978], [566, 982], [578, 986, 1], [583, 1016], [576, 1048, 1], [548, 1056], [520, 1054], [500, 1042], [484, 1018], [472, 984], [466, 944], [470, 906]]), armD = path(armR);
  s += `<path d="${armD}" fill="${cs}"/>` + inP(armD, F0(A([[460, 900], [474, 916], [478, 960], [492, 1004], [520, 1036], [580, 1036], [580, 1064], [500, 1064], [460, 990]]), cd) + F0(A([[490, 892], [508, 902], [524, 934], [540, 976], [522, 966], [504, 930]]), cl, 0.75) + F0(A([[540, 984], [566, 985], [572, 1000], [548, 1002]]), cl, 0.7)
    + patch(A([[474, 984], [504, 970], [518, 1004], [492, 1024]]), M.patchA) + patch(A([[496, 1024], [540, 1022], [546, 1056], [512, 1060]]), mix(M.patchB, cd, 0.25)) + patch(A([[488, 902], [512, 896], [520, 926], [492, 932]]), M.patchB)
    + LN(A([[548, 980], [534, 996], [512, 1002]]), 4) + LN(A([[550, 1050], [544, 1028], [550, 1010]]), 3.5));
  s += LN(A([[474, 900], [467, 920], [466, 946], [472, 984], [485, 1019], [501, 1043], [521, 1055], [549, 1057], [577, 1049]]), 6, ink, 0.25, 0.05) + LN(A([[508, 896], [522, 914], [535, 946], [548, 979], [579, 985]]), 5, ink, 0.3, 0.05);
  const cuff = A([[561, 981, 1], [580, 985, 1], [586, 1015], [578, 1050, 1], [558, 1056, 1], [566, 1018]]); s += J(cuff, mix(cl, cs, 0.35), 5) + LN(A([[572, 988], [577, 1016], [569, 1050]]), 3, cd);
  // the cord on her right wrist, over cuff's edge
  s += st.cord === false ? "" : HRcord(W, t);
  return { back: "", svg: s, W, at: { hand: hl, cup: L.at.cup } };
}
const patch = (P, f) => { const z = (q) => [...q, 1], c = [0, 1].map((i) => P.reduce((a, q) => a + q[i], 0) / P.length); let d = ""; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l0 = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(l0 / 7)); for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), l = Math.hypot(c[0] - x, c[1] - y), dx = (c[0] - x) / l, dy = (c[1] - y) / l; d += `M${n1(x - dx * 2.6)} ${n1(y - dy * 2.6)}l${n1(dx * 6.2)} ${n1(dy * 6.2)}`; } } const o = path(P.map(z)); return `<path d="${o}" fill="${f}" stroke="${mix(f, E.ink, 0.6)}" stroke-width="3" stroke-linejoin="round"/>` + inP(o, F0([P[0], [lerp(P[0][0], P[1][0], 0.3), lerp(P[0][1], P[1][1], 0.3)], [lerp(P[3][0], P[2][0], 0.45), lerp(P[3][1], P[2][1], 0.45)], P[3]], mix(f, M.jacketD, 0.4), 0.8)) + `<path d="${d}" stroke="${mix(f, E.ink, 0.82)}" stroke-width="2" stroke-linecap="round"/>`; }, n1 = (v) => Math.round(v * 10) / 10;
const HRcord = (W, t) => { const q = W([606, 987]), k = W([595, 1000]), e = (x, y, i) => Array.from({ length: 5 }, (_, j) => { const u = j / 4; return [k[0] + x * u + Math.sin(t * 2.2 + i * 2 - u * 1.4) * 2.6 * u, k[1] + y * u]; }); return cord({ x: q[0], y: q[1], k: 158, who: "nami", ang: -28, t, seed: 2, wet: 0, bw: 0.034, ends: [e(-6, 24, 0), e(5, 20, 1)] }).svg; };
// her head from above, typed over key-I1; yaw / pitch = px the face slides over the skull (about -12..12), roll in deg
const BROW = { afraid: [[[511, 807], [526, 799], [547, 794]], [[566, 795], [580, 798], [594, 804]]], waiting: [[[511, 803], [527, 797], [546, 796]], [[567, 797], [580, 797], [594, 801]]] };
export function girlHead(st = {}) {
  const t = st.t ?? 0, bk = clamp(st.blink ?? blinkNow(t, 3)), yw = st.yaw ?? 0, pt = st.pitch ?? 0, a = ((st.roll ?? 0) + 1.1 * Math.sin(t * 0.9)) * D, c = Math.cos(a), sn = Math.sin(a), o = st.at ?? [0, 0], wd = 2.4 * Math.sin(t * 1.6) + (st.wind ?? 0), Z = st.z ?? 1;
  const H = (q, d = 0) => { const x = (q[0] + d * yw - 546) * Z, y = (q[1] + d * pt - 882) * Z, r = [546 + x * c - y * sn + o[0], 882 + x * sn + y * c + o[1]]; return q[2] ? [...r, 1] : r; }, A = (L, d = 0) => L.map((q) => H(q, d)), tip = (x, y, v = 1) => [x + wd * v, y, 1], h0 = GP.hair, hl = GP.hairL, ink = E.ink;
  // hair behind: the bob down to the collar
  const back = J(A([[468, 800], [470, 770], [500, 732], [560, 726], [604, 750], [618, 800], [614, 840], tip(622, 852), [608, 858], tip(610, 880), [596, 872], tip(586, 890), [560, 880], [520, 884], tip(500, 896), [496, 880], tip(478, 888), [477, 868], tip(462, 866), [470, 850], tip(448, 850), [464, 834]], -0.25), h0, 5);
  let f = "";
  f += J(A([[483, 826], [490, 819], [500, 823], [505, 840], [500, 855], [490, 850], [483, 838]], 0.1), M.skin, 4) + LN(A([[489, 829], [496, 833], [495, 845]], 0.1), 3, M.skinS);
  const face = A([[506, 776, 1], [502, 806], [503, 832], [511, 854], [526, 871], [546, 881], [562, 881], [580, 873], [594, 856], [602, 832], [604, 800], [596, 770, 1]], 0.25), fd = path(face);
  f += J(face, M.skin, 5) + inP(fd, F0(A([[496, 800], [508, 826], [518, 850], [536, 868], [566, 876], [560, 892], [500, 880]], 0.3), M.skinS, 0.8) + F0(A([[596, 806], [606, 806], [604, 850], [586, 878], [572, 880], [590, 856]], 0.3), M.skinL, 0.85)
    + F0(A([[500, 760], [610, 760], [606, 800], [596, 806], [580, 796], [562, 802], [545, 798], [528, 786], [514, 806], [506, 830], [498, 800]], 0.5), M.skinS, 0.55)
    + `<ellipse cx="${n1(H([522, 846], 0.8)[0])}" cy="${n1(H([522, 846], 0.8)[1])}" rx="11" ry="7" fill="${M.blush}" opacity=".3"/><ellipse cx="${n1(H([587, 838], 0.8)[0])}" cy="${n1(H([587, 838], 0.8)[1])}" rx="9" ry="7" fill="${M.blush}" opacity=".4"/>`);
  // eyes: big, wide open, white all round the iris; they look up at us
  const L = st.look ?? [0, 0], op = (1 - bk) * (st.open ?? 1);
  for (const [x, y, rx, ry, m] of [[529, 821, 14.5, 13, 1], [580.5, 813, 12.5, 13, -1]]) {
    const T = ry * op, B = ry * (0.35 + 0.6 * op), q = (dx, dy) => H([x + dx, y + dy], 1), e = [[...q(-rx, 1), 1], q(-rx * 0.55, -T * 0.86), q(0, -T), q(rx * 0.6, -T * 0.8), [...q(rx, 0), 1], q(rx * 0.55, B * 0.82), q(0, B), q(-rx * 0.6, B * 0.8)], d = path(e), i0 = H([x + L[0] * 5.5, y + L[1] * 5 - 0.5], 1.05);
    f += F0(e, E.white) + (op > 0.12 ? inP(d, F0([q(-rx, -T), q(0, -T - 3), q(rx, -T), q(rx, -T + 5), q(0, -T + 5), q(-rx, -T + 6)], mix(E.white, M.skinS, 0.5)) + `<circle cx="${n1(i0[0])}" cy="${n1(i0[1])}" r="9" fill="${GP.iris}"/><path d="M${n1(i0[0] - 5)} ${n1(i0[1] + 3.5)}a5.6 5.6 0 0 0 10 0a8 8 0 0 1 -10 0z" fill="${GP.irisL}"/><circle cx="${n1(i0[0] + 2.8)}" cy="${n1(i0[1] - 3.4)}" r="2.9" fill="#fff"/><circle cx="${n1(i0[0] - 3.2)}" cy="${n1(i0[1] + 3)}" r="1.3" fill="#fff" opacity=".8"/>`) : "");
    f += LN([q(-rx - 1.5 * m, 2 - (1 - op) * 0), q(-rx * 0.55, -T * 0.88), q(0, -T - 0.5), q(rx * 0.62, -T * 0.82), q(rx + 1.5, 1)], 5, ink, 0.2, 0.2) + LN([q(-rx * 0.75, B * 0.72), q(0, B + 0.6), q(rx * 0.75, B * 0.7)], 2.6, ink, 0.4, 0.4);
    if (op > 0.5) f += LN([q(-rx * 0.8, -T * 0.9 - 5), q(0, -T - 5), q(rx * 0.7, -T * 0.9 - 4)], 1.8, M.skinS, 0.4, 0.4);
  }
   // nose, mouth
  f += LN(A([[568, 832], [571, 840], [565, 844]], 1.15), 3, mix(M.skinS, ink, 0.4)) + F0(A([[556, 843], [562, 845], [566, 848], [558, 848]], 1.1), M.skinS, 0.7);
  const mo = st.mouth ?? 1, m = A([[551, 865, 1], [556, 858.5], [564, 856], [572, 859, 1], [569, 860 + 4 * mo], [561, 862 + 4.5 * mo], [555, 864 + 2 * mo]], 1);
  f += J(m, GP.mouth, 3) + (mo > 0.4 ? inP(path(m), F0(A([[549, 860], [556, 855], [572, 853], [571, 859.5], [558, 862], [551, 864]], 1), E.white, 0.9)) : "") + LN(A([[555, 870 + 2 * mo], [562, 870 + 2 * mo]], 1), 2.4, M.skinS);
  // the fringe and the sides, over the face
  const cap = A([[464, 806], [466, 772], [478, 747], [500, 730], [528, 721], [556, 722], [584, 731], [604, 748], [616, 772], [619, 792], tip(630, 808, 0.8), [617, 806], [618, 826], tip(626, 845), [612, 842], tip(612, 868), [603, 858], tip(598, 874, 0.8), [597, 848], [602, 822], [600, 800], tip(599, 797, 0.3), [586, 788], [574, 772], [571, 762, 1], [572, 780], tip(578, 794, 0.4), [560, 784], [540, 762], [529, 755, 1], [535, 772], tip(549, 790, 0.4), [530, 782], [522, 768, 1], [517, 790], [509, 806], tip(504, 812, 0.3), [506, 822], [497, 820], [485, 822], [483, 840], [490, 858], tip(499, 878), [486, 870], tip(484, 884), [474, 868], tip(466, 872), [468, 852], tip(449, 848), [462, 834]], 0.12), cd = path(cap);
  f += J(cap, h0, 5) + inP(cd, F0(A([[462, 830], [472, 800], [480, 770], [474, 760], [455, 800]], 0.12), GP.hairD) + F0(A([[604, 810], [612, 846], [600, 876], [630, 870], [630, 800]], 0.12), GP.hairD, 0.7));
  // sheen: a band of short strokes that follows the skull
  for (let i = 0; i < 17; i++) { const u = i / 16, x = lerp(474, 606, u), y = 772 - 26 * Math.sin(u * Math.PI) + 5 * hash(i * 3), l = 11 + 9 * hash(i * 7), ln = (u - 0.45) * 9; if (Math.abs(u - 0.4) < 0.1) continue; f += LN(A([[x - ln * 0.4, y], [x, y + l / 2], [x + ln * 0.5, y + l]], 0.12), 2.6 + 1.6 * hash(i * 5), hl, 0.45, 0.5); }
  for (const P of [[[520, 728], [500, 752], [489, 790], [486, 818]], [[531, 726], [527, 742], [529, 756]], [[545, 727], [562, 744], [571, 763]], [[570, 734], [592, 760], [603, 796]], [[474, 830], [480, 850], [487, 868]]]) f += LN(A(P, 0.12), 2.6, GP.hairD, 0.5, 0.4);
  f += LN(A([[512, 727], [500, 726], [494, 733]], 0.1), 4.5, h0, 0.1, 0.8) + LN(A([[514, 726], [514, 716], [524, 712]], 0.1), 4.5, h0, 0.1, 0.8) + LN(A([[590, 738], [604, 748], [620, 750]], 0.1), 3.5, h0, 0.1, 0.8);
  const bu = st.brow ?? 0; for (const B of BROW.afraid) f += LN(A(B.map((q) => [q[0], q[1] + 1.5 - bu]), 1), 6.5, ink, 0.25, 0.4);
  // the lamp's edge, from the right
  f += LN(A([[588, 736], [604, 750], [615, 772], [618, 792]], 0.12), 3.4, E.rimLamp, 0.4, 0.4, 0.85) + LN(A([[600, 812], [599, 836], [592, 856], [580, 870]], 0.28), 3.6, E.rimLamp, 0.4, 0.5, 0.7);
  return { back, front: f, eyes: H([555, 817], 1) };
}
export function girlWhole(st = {}) {
  const t = st.t ?? 0, g = girl(st), p = st.pull ?? 0, w = g.W([546, 878]), h = girlHead({ t, ...st, at: [w[0] - 546 + (st.hx ?? 0), w[1] - 878 + 7 * p + (st.hy ?? 0)], pitch: (st.pitch ?? 0) + 4 * p });
  logHead({ owner: "nami", head: [h.eyes[0], h.eyes[1] - 15], headH: 160, headW: 130, rot: (st.roll ?? 0) - 5, jaw: [w[0], w[1]], neckTop: w, neckBase: w, k: 1, hidden: true }); return { svg: h.back + g.svg + h.front, at: g.at };
}
// ================================================================== ABOVE (1, 3)
const kneel = once(() => { const mv = FM.kneelLadle({ a: NAMI() }); return { mv, cam: aimCam(mv, 0, V.ABOVE.heads.nami) }; });
// the pool of light: the wood sinks into the dark away from her and the lamp, so she is the warm middle of the picture (key-I1)
const DK = FY.palette({ far: { lamp: "#74655f", sea: "#54586a" }, mid: { lamp: "#a48e7e", sea: "#7e8190" }, near: { lamp: "#e2cdb4", sea: "#c9cbd2" } });
const dusk = () => { const id = FY.uid("d"), B = "M538 470C640 560 790 740 806 1000C806 1240 700 1450 538 1590C376 1450 274 1240 274 1000C290 740 440 560 538 470Z"; return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="575" cy="850" r="640"><stop offset="0" stop-color="${DK.near}"/><stop offset=".3" stop-color="${DK.near}"/><stop offset=".62" stop-color="${DK.mid}"/><stop offset="1" stop-color="${DK.far}"/></radialGradient><path d="${B}" fill="url(#${id})" style="mix-blend-mode:multiply"/>`; };
export function above(t, st = {}) {
  const s = SEA.sea("ABOVE", t, { lanterns: 0 }), b = BO.boat("ABOVE", t, { oar: false, cloth: false, coil: false, basket: false, ...(st.boat ?? {}) }), r = FD.ring(t, st.ring ?? {}), { mv, cam } = kneel(), f = mv.at(t);
  return G(FP.cam(...(st.cam ?? [1])), slim(s.back) + r.behind + s.mid + G(b.bob, slim(b.back) + b.mid + dusk() + scr(s.light + b.light.replace(/id="|#(?=fy)/g, (m) => m + "u")) + (st.base ? scene(f.people, f.solids, cam).svg : girlWhole({ t, ...(st.girl ?? {}) }).svg) + b.front) + r.front + s.front + `<g style="mix-blend-mode:screen" opacity="${st.veil ?? 0.45}">${b.light}</g>`);
}
// Nami close, whole, from the movement base: she kneels with the ladle at her chest, the head of FP.VIEWS[v] at time 0. st { q, pull, face, turn, up, ladle: false }
const HOLDS = {}, near = (v, h, st) => { const c = (HOLDS[v] ??= (() => { const z = {}, mv = FM.kneelLadle({ a: NAMI(), pull: () => z.st?.pull ?? 0.3, turn: () => z.st?.turn ?? 0, up: st.up ?? -12, face: () => z.st?.face ?? {}, rim: () => z.st?.rim, wet: st.wet }); z.mv = mv; z.st = { face: { blink: 0 } }; z.cam = aimCam(mv, 0, h, { tilt: st.tilt }); return z; })()); c.st = st; const f = c.mv.at(st.q);
  if (st.wrap) { // both fists closed ROUND the handle, thumbs across: H's hands over the base's wrists (its own hands shrink away under them)
    const p = f.people[0], J = solved(p).J, g = f.solids[0].at, a0 = spot(c.cam, g.grip), a1 = spot(c.cam, g.grip.map((q, i) => q + g.ax[i] * 0.4)), la = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]) * 180 / Math.PI, k = h.k, on = (v) => [a0[0] + Math.cos(la / 180 * Math.PI) * v * k, a0[1] + Math.sin(la / 180 * Math.PI) * v * k]; p.P = { ...p.P, handLen: 0.1 }; p.hide = { L: true };
    const fist = (S, v, ang, side, o) => { const w = spot(c.cam, J["wrist" + S]), e = spot(c.cam, J["elbow" + S]); return handAt("gripBack", { grip: on(v), k, ang, side, who: "nami", t: st.q, fdir: Math.atan2(w[1] - e[1], w[0] - e[0]) * 180 / Math.PI, light: [0.6, -0.8], owner: `nami.${S}`, holds: true, seed: side + 2, ...o }); };
    const hR = fist("R", -0.27, la + 84, 1, { fore: 0.16, cord: { seed: 4, wet: 0 } }), hL = fist("L", 0.15, la + 262, -1, { fore: 0.34, fdir: 200 });
    // her left arm hangs from the shoulder, the elbow away from us, the forearm comes back to the handle: one sleeve, typed over the picture
    const S0 = spot(c.cam, J.shoulderL), q = (x, y) => [S0[0] + (x / 269 - 0.593) * k, S0[1] + (y / 269 - 0.762) * k], lw = 0.021 * k, br = Math.sin(st.q * 2) * 1.6, jk = path([q(140, 204), q(180, 178), q(222, 196), q(262, 250 + br), q(312, 326 + br), q(366, 386), q(398, 430), q(390, 472), q(348, 488), q(303, 472), q(308, 430), q(318, 400), q(286, 398), q(230, 380), q(186, 330), q(158, 276)]), P2 = (L, f, a = 1) => `<path d="${path(L)}" fill="${f}" opacity="${a}"/>`;
    const slv = `<path d="${jk}" fill="${M.jacket}" stroke="${E.ink}" stroke-width="${n1(lw * 2)}" stroke-linejoin="round" paint-order="stroke"/>` + P2([q(186, 326), q(232, 344), q(290, 366), q(340, 408), q(392, 440), q(386, 470), q(348, 485), q(306, 470), q(318, 402), q(286, 396), q(230, 378)], M.jacketD, 0.75) + P2([q(190, 190), q(218, 202), q(256, 254), q(306, 332), q(352, 384), q(330, 372), q(270, 296), q(222, 226)], M.jacketL, 0.65) + taperLine([q(300, 352), q(330, 392), q(372, 420)], lw, { st: 1 }) + taperLine([q(344, 398), q(338, 430), q(352, 456)], lw * 0.8, { st: 1 }) + patch([q(214, 236), q(250, 224), q(278, 280), q(242, 300)], M.patchB);
    const wl = hL.at.wrist, da = hL.at.dir * Math.PI / 180, cu = sleeveEnd({ x: wl[0] - Math.cos(da) * 0.26 * k, y: wl[1] - Math.sin(da) * 0.26 * k, k, ang: hL.at.dir, who: "nami", t: st.q, len: 0.06, w: 0.15, flare: 1.2 });
    return { svg: scene(f.people, [], c.cam).svg + slv + f.solids[0].svg(c.cam) + cu.back + hL.svg + cu.front + hR.svg, at: f.at, cam: c.cam }; }
  return { svg: scene(f.people, st.ladle === false ? [] : f.solids, c.cam).svg, at: f.at, cam: c.cam }; };
// ================================================================== FACE_D (2a)
export function faceD(t, st = {}) {
  const s = SEA.sea("FACE_D", t), b = BO.boat("FACE_D", t), d = FD.faceUp(st.dt ?? t, st.u, { rim: { side: -1, col: E.rimLamp, a: 0.8 } }), c = FD.crowd(t, { y: 1400, rows: 3, k: 150, turn: 1, at: [300, 1100], seed: 4 });
  const n = near("FACE_D", V.FACE_D.heads.nami, { q: t, pull: st.pull, turn: st.turn, face: st.face, wrap: true, rim: { side: 1, col: E.rimIce, a: 0.8 } });
  return G(FP.cam(...(st.cam ?? [1])), slim(s.back) + c.back + s.mid + G(FP.cam(1.14, [770, 1420]), d.back) + G(b.bob, slim(b.back) + b.mid + G(FP.cam(1, [200, 1700], [-34 * (st.back ?? 0), 0], -3.2 * (st.back ?? 0)), n.svg) + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================== FACE_N (4a)
export function faceN(t, st = {}) {
  const s = SEA.sea("FACE_N", t), n = near("FACE_N", V.FACE_N.heads.nami, { q: t, pull: 0.2, turn: st.turn, face: st.face, rim: RL }), c = FD.crowd(t, { y: 1330, rows: 2, k: 165, turn: 0.4, at: [540, 960], seed: 7 }), sw = FD.sway(t, 6);
  // the fingertips of those in front of her: grey, out of the light, at the lower edge
  const H1 = [[70, 2110, 620, -70, -1], [925, 2130, 680, -110, 1], [420, 2190, 600, -88, -1]].map(([x, y, k, ang, side], i) => hand("ask", { x: x + sw, y: y + 26 * (1 - seg(t, 0.1 + i * 0.3, 0.7 + i * 0.3)), k, ang, side, who: "dead", t, seed: i + 2, light: [0.4, -0.8], water: 0.4, fore: 0.3, rim: { side: 1, col: E.rimLamp, a: 0.7 }, owner: `dead${i}.R`, cover: "frame edge" }).svg).join("");
  return G(FP.cam(...(st.cam ?? [1])), slim(s.back) + `<g opacity=".6">${c.back}</g>` + s.mid + n.svg + H1 + s.front + scr(s.light + SEA.glow(1010, 420, 900, E.lamp, 0.28)));
}
// ================================================================== RAIL (6, 7, 9a)
const R6 = { face: {}, turn: null }, rail6 = once(() => { const mv = FM.knockRail({ a: NAMI(), railY: 0.92, face: () => R6.face, turn: (t) => R6.turn ?? 0 }); return { mv, cam: aimCam(mv, FP.KNOCKS[6][0], V.RAIL.heads.nami) }; });
const rail6b = once(() => { const mv = FM.knockRail({ a: NAMI(), railY: 0.92, face: () => R6.face, turn: () => R6.turn ?? 0 }); return { mv, cam: aimCam(mv, FP.KNOCKS[6][0], { ...V.RAIL.heads.nami, x: 330 }) }; });
const rail9 = once(() => { const mv = FM.overRail({ a: GRAN(), wet: 1 }); return { mv, cam: aimCam(mv, 1.0, { ...V.RAIL.heads.gran, x: 735, y: 760 }) }; });
// the good ladle in the crook of her left arm while the hand holds the edge
const crook = (p, t) => { const J0 = solved(p).J, a = J0.elbowL, b = J0.shoulderL, c = J0.chest, g = [0, 1, 2].map((i) => lerp(a[i], lerp(b[i], c[i], 0.55), 0.42)); return ladleIn({ kind: "good", grip: [g[0], g[1] - 0.1, g[2] + 0.12], axis: [0.42, 0.9, 0.12], up: [-0.4, 0.3, 0.85], len: 0.5, t, lift: -0.05 }); };
// a folded arm: the base lays the round end of the bare elbow over the short straw sleeve, a loose ball of skin on the cape. Here the straw lies on top: that one clipped piece (circle clip, its group, its arc) is left out
function noCap(svg) { let i; const re = /<clipPath id="([^"]+)"><circle [^>]*\/><\/clipPath><g clip-path="url\(#\1\)">/; for (let n = 0; n < 6 && (i = svg.search(re)) >= 0; n++) { const m = svg.slice(i).match(re)[0]; let j = i + m.length, d = 1; while (d > 0) { const o = svg.indexOf("<g", j), c = svg.indexOf("</g>", j); if (c < 0) return svg; if (o >= 0 && o < c) { d++; j = o + 2; } else { d--; j = c + 4; } } const arc = svg.slice(j).match(/^<path [^>]*\/>/); svg = svg.slice(0, i) + svg.slice(j + (arc ? arc[0].length : 0)); } return svg; }
// st { nami: seconds of knockRail (undefined = not there), face, turn, gran: seconds of overRail, granBack, crowd, hand: { close 0..1, rise } | undefined, knock: [seconds since each knock], cam, boat, over (svg over the people) }
export function rail(t, st = {}) {
  const s = SEA.sea("RAIL", t, st.sea ?? {}), b = BO.boat("RAIL", t, { cloth: false, ...(st.boat ?? {}) }), c = FD.crowd(t, { y: 1190, rows: 3, k: 190, turn: 0, at: [470, 860], palms: 1, up: 1.3, seed: 1, ...(st.crowd ?? {}) }); let p = "", hd = "", w = "";
  if (st.hand) { const H0 = V.RAIL.cordHand, u = ez(st.hand.close), sw = FD.sway(t, 5); hd = hand("ask", { x: H0.x + sw, y: H0.y + 300 * (1 - ez(st.hand.rise ?? 1)), k: H0.k, ang: lerp(-97, -88, u), fdir: -86, side: 1, who: "father", to: u > 0 ? "fist" : undefined, u, t, fore: 0.6, water: 0.5, light: [0.6, -0.7], rim: { side: 1, col: E.rimLamp, a: 0.8 }, owner: "father.R", cover: "rail, water", arm: true }).svg; }
  if (st.nami !== undefined) { R6.face = st.face ?? {}; R6.turn = st.turn; const { mv, cam } = st.gran === undefined ? rail6() : rail6b(), f = mv.at(st.nami), sh = st.shrink ?? 0; p += scene(f.people, [...f.solids, crook(f.people[0], st.nami)], cam).svg; if (sh) p = G(FP.cam(1, [300, 1420], [-26 * sh, 6 * sh], -4.5 * sh), p); }
  if (st.gran !== undefined) { const { mv, cam } = rail9(), f = mv.at(st.gran); p += noCap(scene(f.people, f.solids, cam).svg); }
  // her knocks run out as rings in the black water under the wood
  for (const e of st.knock ?? []) if (e > 0 && e < 1.6) for (const d of [0, 0.16]) { const v = (e - d) / 1.4; if (v <= 0 || v >= 1) continue; const R = 60 + 420 * (1 - (1 - v) ** 2), a = (1 - v) ** 1.3; w += taperLine([-1, -0.8, -0.45, 0, 0.45, 0.8, 1].map((q) => [600 + q * R, 1700 + Math.sqrt(1.001 - q * q) * R * 0.2]), 7 * (1 - 0.5 * v), { col: M.glint, a: 0.3, b: 0.3, op: n2(a), st: 2 }); }
  return G(FP.cam(...(st.cam ?? [1])), slim(s.back) + c.back + hd + s.mid + (st.behind ?? "") + G(b.bob, slim(b.back + b.mid) + p + slim(b.front) + (st.over ?? "")) + w + s.front + scr(s.light + b.light));
}
// ================================================================== SWIM (8)
const R8 = { face: {} }, swim8 = once(() => { const mv = FM.swim({ a: GRAN(), T: 1.15, face: () => R8.face }), S = {}; return { mv, cam: (k, y) => { const q = (S.c ??= aimCam(mv, 0.29, { ...V.SWIM.heads.gran, x: 0, y: 0, k: 100 })), z = k / 100; void q; return aimCam(mv, 0.29, { ...V.SWIM.heads.gran, y, k }); } }; });
export function swim(t, st = {}) {
  const s = SEA.sea("SWIM", t, { lanterns: 1 }), w = FD.wall(t, { pass: st.pass ?? 0.5, rim: { side: 1, col: E.rimIce, a: 0.6 } }), b = BO.boat("SWIM", t), { mv, cam } = swim8(), k = st.k ?? 220, y = st.y ?? 1100, wy = y + k * 0.86; R8.face = st.face ?? {};
  const f = mv.at(st.q ?? t), g = scene(f.people, f.solids, cam(k, y)).svg, id = FY.uid("s"); let sp = "";
  // he comes out of the black water: below the line he is cut, foam heaps round chest and arms; every stroke throws a splash where the hand goes in
  const T = 1.15, L = []; for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1, r = (0.06 + 0.07 * hash(i * 3.1)) * k * (0.8 + 0.3 * Math.sin(t * 5 + i * 1.9)); L.push([540 + u * k * 0.98, wy + (1 - u * u) * k * 0.16 + 5 * Math.sin(t * 6 + i), r]); }
  sp += SEA.heaps(L, 0.95) + SEA.rings(t, [[540, wy + k * 0.1, k * 1.05, 0.22, 3]]);
  for (const [sd, off] of [[1, 0.25], [-1, 0.75]]) for (let n = -1; n < 5; n++) { const h = (n + off) * T; if (t - h > 0 && t - h < 1.4) sp += (SEA.splash(t, { x: 540 + sd * k * 0.62, y: wy + k * 0.18, k: k * 0.42, t0: h, gold: 0, seed: n + 3 + off })); }
  return G(FP.cam(...(st.cam ?? [1])), slim(s.back) + w.back + s.mid + `<clipPath id="${id}"><path d="M-200 -200H1300V${n1(wy + k * 0.14)}H-200Z"/></clipPath><g clip-path="url(#${id})">${g}</g>` + sp) + G(`translate(0 ${st.bow ?? 0})`, G(b.bob, slim(b.back) + b.mid + b.front)) + s.front + scr(s.light + b.light);
}
// ================================================================== OLD (10a, 10c)
const R10 = { face: {} }, HIT10 = 1.15, old10 = once(() => { const mv = FM.smash({ a: GRAN(), hit: HIT10, benchY: 1.74, benchZ: 1.4, face: () => R10.face }); return { mv, cam: aimCam(mv, 0.8, V.OLD.heads.gran) }; }), old10c = once(() => { const mv = FM.throwIt({ a: GRAN(), face: () => R10.face }); return { mv, cam: aimCam(mv, 0.3, V.OLD.heads.gran) }; });
// st { u (seconds of the move), c: true = 10c, face, burst 0..1, snatch: seconds since he let go, cam }
export function old(t, st = {}) {
  const s = SEA.sea("OLD", t), b = BO.boat("OLD", t, { tip: st.tip ?? 0 }), { mv, cam } = st.c ? old10c() : old10(); R10.face = st.face ?? {}; const f = mv.at(st.u ?? t), c = FD.crowd(t, { y: 1140, rows: 2, k: 165, up: 1.25, turn: 1, palms: st.c ? 0 : 1, at: st.c ? [900, 780] : [600, 1200], seed: 5 });
  let hands = "", over = ""; if (st.c) hands = snatch(st.snatch ?? -1, t, st.rel ? st.rel : spot(cam, mv.at(0.62).at.grip)); else if (st.u > HIT10 - 0.1) { over = f.solids[0].svg(cam); if (st.burst > 0) { const p = spot(cam, f.at.cup); over += burst(st.burst, { x: p[0] + 20, y: p[1] + 10, k: 480, ang: 20, seed: 3, kind: "old" }); } }
  return G(FP.cam(...(st.cam ?? [1])), slim(s.back) + c.back + s.mid + hands + G(b.bob, slim(b.back) + scene(f.people, f.solids, cam).svg + b.mid + over + b.front) + s.front + scr(s.light + b.light));
}
// 10c: the old ladle flies over the edge, its open bottom to us; a dozen hands come up, catch it out of the air and take it down. e = seconds since it left his hand
const CATCH = [[-70, 4, -28, -1, 1040, 0], [60, 4, -152, 1, 800, 0.03], [185, 4, -28, -1, 1010, 0.05], [330, 112, -118, 1, 690, 0.06], [330, -118, -60, -1, 900, 0.02]], OPEN9 = [[1010, 800, -74, 1070], [655, 760, -112, 650], [1000, 560, -84, 1090], [610, 960, -100, 600]];
function snatch(e, t, P0) {
  if (e < -0.3) return ""; const fly = clamp(e / 0.26), T1 = [930, 850], dn = ez((e - 0.46) / 0.5), tug = e > 0.26 ? 8 * Math.sin(t * 43) * (1 - 0.5 * dn) : 0, X = lerp(P0[0], T1[0], fly) + tug, Y = lerp(P0[1], T1[1], fly) - 120 * Math.sin(fly * Math.PI) + 330 * dn, ang = lerp(-34, -115, 1 - (1 - fly) ** 1.4) + (e > 0.26 ? 7 * Math.sin(t * 31) * (1 - dn) + 14 * dn : 0);
  const a = ang * D, L = ladle("oldBroken", { x: X, y: Y, k: 400, ang, tilt: 74, len: 0.78, t, seed: 3 }), at = (d, h) => [X + Math.cos(a) * d - Math.sin(a) * h, Y + Math.sin(a) * d + Math.cos(a) * h]; let un = "", ov = "", bk = "";
  const o = { who: "dead", t, water: 0.6, light: [0.5, -0.7], rim: { side: 1, col: E.rimLamp, a: 0.6 } };
  OPEN9.forEach(([x, y, an, rx], i) => { const u = ez((e + 0.22 - 0.05 * i) / 0.4), sw = 7 * Math.sin(t * 9 + i * 2); bk += hand("reach", { ...o, x: lerp(rx, x, u) + sw, y: lerp(1330, y, u) + 200 * dn, k: 270, ang: an + sw, fdir: -90, side: i % 2 ? 1 : -1, fore: 2.2, seed: i + 9, tone: { f: mix(M.dskin, M.fog2, 0.35), s: mix(M.dskinS, M.fog2, 0.35), d: mix(M.dskinD, M.fog2, 0.2), l: mix(M.dskinL, M.fog2, 0.35), i: E.ink } }).svg; });
  CATCH.forEach(([d, h, an, side, rx, del], i) => { const u = ez((e + 0.2 - del) / 0.42), hold = ez((e - 0.2 - del) / 0.1), tg = at(d, h), g0 = [lerp(rx, tg[0], u), lerp(1330, tg[1] + (1 - hold) * 70, u)], aa = lerp(-90, an, hold);
    const q = handAt("reach", { ...o, by: "grip", grip: g0, k: 340, ang: aa, fdir: lerp(-90, an > -90 ? -72 : -108, hold), side, to: hold > 0 ? "grip" : undefined, u: hold, seed: i + 1, held: true, fore: 1.9 }); un += q.under; ov += q.over; });
  return bk + un + (e > 0 ? L.back + L.front : "") + ov;
}
// ================================================================== HOLE (10b)
export function hole(t, st = {}) {
  const s = SEA.sea("FACE_N", t), R = V.HOLE.ring, n = near("HOLE", V.HOLE.heads.nami, { q: t, pull: 0.2, ladle: false, face: st.face, rim: RL }), r = ring({ kind: "old", ...R, t }), sw = 5 * Math.sin(t * 1.9);
  // Grandpa's fist holds it up by the handle, from the right below; behind her the dead wait
  const A = [R.x + 300, R.y + 372], B = [960, 1960], u = Math.atan2(B[1] - A[1], B[0] - A[0]), q = (d, h) => [A[0] + Math.cos(u) * d - Math.sin(u) * h, A[1] + Math.sin(u) * d + Math.cos(u) * h], hd = [q(-70, -38), q(260, -36), q(700, -34, 1), q(700, 34), q(260, 36), q(-70, 38)], hp = path(hd);
  const H1 = handAt("grip", { by: "grip", grip: q(330, 0), k: 560, ang: u / D + 90, fdir: u / D + 112, side: -1, who: "gran", t, fore: 0.9, light: [0.5, -0.8], rim: { side: 1, col: E.rimLamp, a: 0.8 }, owner: "gran.R", cover: "frame edge" }), stick = J(hd, M.old, 11) + inP(hp, F0([q(-80, 4), q(300, 8), q(720, 6), q(720, 50), q(-80, 50)], M.oldD) + LN([q(-60, -20), q(200, -18), q(640, -16)], 9, M.oldL)) + LN([q(120, -8), q(210, -4), q(300, -9)], 5, M.oldDD);
  return G(FP.cam(...(st.cam ?? [1])), slim(s.back) + `<g opacity=".7">${FD.crowd(t, { y: 1500, rows: 2, k: 190, turn: 1, palms: 0, seed: 6 }).back}</g>` + s.mid + n.svg + G(`translate(${n1(sw)} ${n1(sw * 0.6)})`, H1.under + stick + H1.over + r.svg) + scr(s.light + SEA.glow(1000, 500, 900, E.lamp, 0.22)));
}
// ================================================================== FLOOR (9b): his knee comes down, the plank breaks; the knee goes, the crack stays, one dark bead stands in it
function floor9(q) {
  // the crack opens in steps under his weight, not in one glide
  const hit = 0.12, e0 = q - hit, C1 = e0 < 0 ? 0 : e0 < 0.05 ? 0.28 : e0 < 0.12 ? 0.52 : e0 < 0.24 ? 0.76 : 1, dn = q < hit ? (q / hit) ** 2 : 1, off = seg(q, 0.46, 0.84), jolt = q > hit ? Math.exp(-e0 * 11) * Math.sin(e0 * 62) : 0, b = BO.boat("FLOOR", q + 2, { crack: C1, bead: clamp((q - 0.72) / 0.24) });
  // ONE bent leg: the thigh comes down from the upper right, the knee stands on the board, the shin lies on the boards behind it (to the right). It swings a little round the knee, sinks 14 px when the wood gives
  const dx = 330 * (1 - dn) + 420 * off, dy = -760 * (1 - dn) + (e0 > 0 ? 16 * (1 - Math.exp(-e0 * 16)) : 0) - 980 * off, an = (-9 * (1 - dn) - 13 * off) * D, W = (P) => P.map((p) => { const x = p[0] - 480, y = p[1] - 1200; return [480 + x * Math.cos(an) - y * Math.sin(an) + dx, 1200 + x * Math.sin(an) + y * Math.cos(an) + dy, ...(p[2] ? [1] : [])]; }), g = M.gtrouser, gd = M.gtrouserD, gl = mix(M.gtrouser, M.woodL, 0.3), wet = mix(M.gtrouser, M.glint, 0.62);
  const sh = clamp(1 - off * 2.2) * dn, dy1 = 60 * (1 - dn) + 90 * off; let k = sh > 0.01 ? `<path d="${path([[292 - dy1, 1190], [360, 1262 + dy1 * 0.3], [520, 1286 + dy1 * 0.3], [820, 1262], [1090, 1262], [1170, 1230], [1120, 1170], [700, 1130], [360, 1140]])}" fill="${M.woodDD}" opacity="${n2(0.62 * sh)}"/>` : "";
  const leg = [[1010, -760, 1], [890, -400], [752, -60], [612, 280], [492, 560], [388, 810], [326, 980], [312, 1086], [348, 1184], [430, 1238], [540, 1240], [680, 1222], [790, 1212], [872, 1212, 1], [884, 1140], [870, 1062, 1], [784, 1052], [690, 1020], [628, 958], [662, 880], [770, 690], [890, 440], [1010, 180], [1130, -100], [1270, -400], [1400, -760, 1]], ld = path(W(leg)), F = (P, c, a) => F0(W(P), c, a), T = (P, w, ...o) => LN(W(P), w, ...o);
  // the bare foot first: it lies on its back, the sole to us
  const foot = [[840, 1080], [900, 1066], [956, 1046], [1000, 1062], [1040, 1110], [1096, 1158], [1130, 1190], [1120, 1220], [1060, 1226], [960, 1212], [840, 1206]]; k += J(W(foot), M.gskin, 11) + inP(path(W(foot)), F([[830, 1150], [920, 1160], [1010, 1160], [1080, 1190], [1150, 1200], [1130, 1240], [830, 1230]], M.gskinS)) + T([[1010, 1090], [990, 1120], [1000, 1150]], 7) + T([[1092, 1160], [1084, 1186], [1090, 1206]], 7);
  k += J(W(leg), g, 12) + inP(ld,
    F([[628, 958], [590, 1040], [520, 1090], [560, 1120], [660, 1110], [780, 1120], [900, 1124], [900, 1240], [600, 1270], [400, 1250], [350, 1180], [430, 1170], [480, 1110], [470, 1050], [540, 960], [620, 820], [720, 620], [850, 330], [980, 0], [1120, -400], [1240, -760], [1440, -760], [1200, 0], [800, 700]], gd) +
    F([[980, -760], [900, -330], [790, -40], [650, 290], [528, 580], [430, 820], [372, 985], [360, 1080], [338, 1060], [350, 980], [404, 820], [506, 570], [628, 290], [770, -50]], gl, 0.6) + F([[352, 1040], [392, 992], [446, 1000], [462, 1056], [424, 1112], [368, 1108]], gl, 0.55) + F([[690, 1040], [780, 1068], [868, 1078], [868, 1094], [770, 1086]], gl, 0.5)) +
    // the crook and the wet folds that run out of it
    T([[628, 958], [592, 1020], [520, 1072], [450, 1092]], 13, undefined, 0.15, 0.9) + T([[640, 1000], [700, 1070], [770, 1100]], 9, undefined, 0.2, 0.9) + T([[620, 930], [540, 960], [450, 940]], 9, undefined, 0.2, 0.9) + T([[640, 890], [560, 890], [490, 850]], 8) + T([[700, 790], [630, 780], [560, 720]], 8) + T([[800, 600], [730, 590], [650, 530]], 8) + T([[336, 1140], [400, 1176], [480, 1172], [540, 1140]], 8) + T([[600, 1226], [630, 1170], [690, 1140]], 8) + T([[850, 1080], [846, 1140], [852, 1200]], 8, M.gtrouserD) +
    F([[374, 1024], [398, 1004], [428, 1012], [422, 1026], [400, 1020], [382, 1040]], wet, 0.95) + F([[430, 792], [470, 690], [482, 694], [444, 798]], wet, 0.75) + F([[560, 480], [600, 384], [612, 390], [574, 486]], wet, 0.75) + F([[700, 1050], [780, 1072], [778, 1080], [698, 1060]], wet, 0.8);
  // his green jacket: only the hem, at the upper edge
  const hem = [[620, -820, 1], [1500, -820, 1], [1300, 60], [1250, 330, 1], [1130, 262], [1020, 270, 1], [900, 196], [770, 190, 1], [650, 116], [540, 100, 1], [600, -200]]; k += J(W(hem), M.green, 12) + inP(path(W(hem)), F([[1040, -820], [1520, -820], [1300, 360], [1010, 300], [1000, 40]], M.greenD) + T([[820, -300], [770, 0], [780, 170]], 9, M.greenD) + T([[550, 60], [650, 74], [775, 148], [900, 152], [1024, 226], [1130, 218], [1260, 284]], 8, M.wave, 0.05, 0.05));
  // water runs off him; splinters jump when it breaks
  let d = ""; for (let i = 0; i < 16; i++) { const v = ((q + 0.4) * 1.7 + hash(i * 3.7)) % 1, x0 = 400 + 700 * hash(i * 9.1), y0 = 300 + 760 * hash(i * 5.3) + dy; d += y0 + 900 * v * v < 1260 ? drop(x0 + dx, y0 + 900 * v * v, 9 + 7 * hash(i)) : ""; }
  if (q > hit) for (let i = 0; i < 18; i++) { const e = q - hit, a = -Math.PI * (0.06 + 0.88 * hash(i * 2.3)), v0 = 900 + 1300 * hash(i * 7.7), x = 300 + 520 * hash(i * 4.1) + Math.cos(a) * v0 * e * 0.8, y = 1200 + Math.sin(a) * v0 * e + 2600 * e * e, L = 22 + 60 * hash(i * 5.9), r = hash(i * 1.7) * 6 + e * 14 * (hash(i) - 0.5), cx = Math.cos(r) * L, cy = Math.sin(r) * L; if (y > 1500 + 300 * hash(i)) continue; { const N = 5 + 5 * hash(i * 6.1), ux = -Math.sin(r) * N, uy = Math.cos(r) * N; d += J([[x - cx, y - cy, 1], [x - cx * 0.4 + ux, y - cy * 0.4 + uy, 1], [x + cx * 0.7 + ux, y + cy * 0.7 + uy, 1], [x + cx, y + cy, 1], [x + cx * 0.5 - ux, y + cy * 0.5 - uy, 1], [x - cx * 0.6 - ux * 0.8, y - cy * 0.6 - uy * 0.8, 1]], i % 3 ? M.boardL : M.woodL, 4.5); } }
  return G(FP.cam(1.05 + 0.03 * q, [540, 1200], [7 * jolt, 16 * jolt], 0.5 * jolt), slim(b.back) + b.mid + (off < 0.995 ? k : "") + d + b.front + scr(b.light));
}
// ================================================================== the shots
const push = (u, z0, z1, at = [540, 960]) => [lerp(z0, z1, u), at];
const CROWD67 = { k: 158, up: 2.15, gap: 0.94 };   // 6 and 7 are one place: the same dead
const ACT = {
  "1": (q, x) => { const u = seg(q, 0.44, 0.72), lk = kf(q, [[0, [0, 0]], [0.38, [0, 0]], [0.5, [-0.85, 0.05]], [0.92, [-0.85, 0.1]], [1.06, [0.9, 0.1]], [1.62, [0.85, 0.15]], [1.8, [0, -0.1]], [3, [0, -0.1]]]), hd = kf(q, [[0, 0], [0.46, 0], [0.66, -5], [1.04, -5], [1.28, 6], [1.74, 5], [2, 0], [3, 0]]);
    return above(q, { ring: { reach: 0.4 * FD.turn10((q - 0.4) / 0.35), cord: "half", push: { 6: -14, 7: -34 } }, girl: { pull: 0.85 * u, look: lk, yaw: hd, roll: hd * 0.35, open: 1 + 0.12 * u, mouth: 1 - 0.45 * u }, cam: push(x.u, 1, 1.04, [540, 900]) }); },
  // 2a he is up by 0.7 s; at 1.2 his pinpoints drop to the ladle; her breath stops, only her eye goes to him, then down to what he looks at, and the ladle comes in
  "2a": (q, x) => { const tr = q > 0.75 ? 1.6 * Math.sin(q * 41) * seg(q, 0.75, 1) : 0, lk = kf(q, [[0, [0.1, 0]], [0.16, [0.1, 0]], [0.3, [0.85, -0.05]], [1.3, [0.85, -0.1]], [1.45, [0.6, 0.8]], [1.8, [0.6, 0.8]], [1.92, [0.9, -0.1]], [3, [0.9, -0.1]]]);
    return faceD(q, { u: 1 - (1 - clamp((q + 0.24) / 0.92)) ** 2.4, dt: q < 0.7 ? q * 1.5 : 1.05 + (q - 0.7) * 1.1, pull: 0.3 - 0.25 * seg(q, 0.1, 0.4), back: seg(q, 0.18, 0.42) * 0.5 + 0.6 * seg(q, 1.3, 1.6), turn: 7 * seg(q, 0.3, 0.6), face: { expr: { mix: ["search", "afraid", seg(q, 0.1, 0.35)] }, blink: 0, look: lk }, cam: [...push(x.u, 1.08, 1.13, [620, 1080]), [tr, 0]] }); },
  // 2b the camera already falls at the cut; at the end the black takes the picture from the middle
  "2b": (q, x) => { const id = FY.uid("b"), u = seg(x.u, 0.66, 1), R = 120 + 330 * u; return well(q, { fall: 0.04 + 0.96 * x.u }) + `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${V.WELL.eye.x}" cy="${V.WELL.eye.y}" r="${n1(R)}"><stop offset="0" stop-color="${M.hole}"/><stop offset=".45" stop-color="${M.hole}" stop-opacity=".94"/><stop offset="1" stop-color="${M.hole}" stop-opacity="0"/></radialGradient>` + (u > 0.01 ? `<circle cx="${V.WELL.eye.x}" cy="${V.WELL.eye.y}" r="${n1(R)}" fill="url(#${id})" opacity="${n2(Math.min(1, u * 3))}"/>` : ""); },
  // 3a the hands lie on the air, palms down; one of them (left, upper) goes for the ladle and stops dead. 3b on "They" all palms turn up in one frame, a finger's width from her
  "3a": (q, x) => { const go = seg(q, 0.35, 0.62) - 0.12 * seg(q, 0.62, 0.8), u = seg(q, 0.5, 0.78), lk = kf(q, [[0, [0.2, 0.1]], [0.28, [0.2, 0.1]], [0.42, [0.95, 0.1]], [1.15, [0.9, 0.2]], [1.35, [-0.4, 0.2]], [2, [-0.4, 0.2]]]);
    return above(q + 6.9, { ring: { reach: 0.4, cord: "full", turnUp: 0.0001, push: { 6: -14, 7: -44 + 50 * go } }, girl: { t: q + 6.9, pull: 0.85 + 0.15 * u, look: lk, yaw: 6 * seg(q, 0.4, 0.62) - 9 * seg(q, 1.2, 1.5), hx: -7 * u, roll: -3 * u, mouth: 0.4, blink: 0 }, cam: push(x.u, 1.16, 1.2, [538, 880]) }); },
  "3b": (q, x) => { const t0 = x.LINE.L03.abs[6][1] - x.t0, u = FD.turn10((q - t0) / 0.34), lk = kf(q, [[0, [-0.3, 0.3]], [t0 + 0.05, [-0.3, 0.3]], [t0 + 0.18, [-0.8, 0.7]], [t0 + 0.6, [-0.8, 0.7]], [t0 + 0.75, [0.8, 0.7]], [3, [0.8, 0.7]]]);
    return above(q + 8.57, { ring: { reach: 0.4, cord: "full", turnUp: clamp((q - t0) / 0.34, 0.0001, 1), near: seg(q, t0 - 0.05, t0 + 0.7), push: { 0: -16 * u, 1: -22 * u, 6: -14 - 50 * u, 7: -40 - 66 * u, 2: -10 * u, 8: -12 * u, 3: -14 * u, 9: -10 * u } }, girl: { pull: 0.95 + 0.25 * u, look: lk, yaw: -3 + 6 * seg(q, t0 + 0.7, t0 + 1), pitch: 3 * u, open: 1.1, mouth: 0.35, blink: 0 }, cam: push(x.u, 1.7, 1.76, [538, 985]) }); },
  // 4a her eyes go from hand to hand on HER left (screen right to left): three stops, the head 3-4 frames later
  "4a": (q, x) => { const E1 = [[0, [0.85, 0.35]], [0.5, [0.85, 0.4]], [0.62, [0.1, 0.6]], [1.12, [0.05, 0.6]], [1.24, [-0.85, 0.4]], [3, [-0.8, 0.35]]], T1 = [[0, 11], [0.6, 11], [0.9, 1], [1.22, 0], [1.55, -12], [3, -13]];
    return faceN(q, { turn: kf(q, T1), face: { expr: { mix: ["search", "hope", 0.35 * hump(q, 1.2, 1.4, 1.7, 2.2)] }, look: kf(q, E1), blink: hump(q, 0.5, 0.56, 0.57, 0.66) }, cam: push(x.u, 1, 1.05, [540, 1000]) }); },
  "4b": (q, x) => { const c = cordInsert(q); return G(FP.cam(...push(x.u, 1, 1.05, [540, 1080])), c.svg); },
  // 5 she looks for him on the wrong side; the hand with the cord stops a palm behind her back
  "5": (q, x) => { const u = 1 - (1 - clamp(q / 1.5)) ** 3, sw = FD.sway(q, 5), o = overHand(q, { hand: { x: 918 - 22 * u + sw, y: 1330 - 46 * u, k: 680, ang: -141, fdir: -163 } }), n = near("OVER", { x: 232, y: 800, k: 450, yaw: -150 }, { q, pull: 0.1 * Math.sin(q * 1.4), turn: kf(q, [[0, 6], [0.5, 8], [0.95, -9], [1.5, -10], [1.9, 2], [3, 3]]), ladle: false, face: { expr: "search" }, rim: { side: 1, col: E.rimIce, a: 0.7 } });
    const s = SEA.sea("OVER", q), b = BO.boat("OVER", q); return G(FP.cam(...push(x.u, 1, 1.04, [700, 1150])), slim(s.back) + FD.crowd(q, { y: 1000, rows: 2, k: 130, turn: 0, seed: 9 }).back + s.mid + G(b.bob, slim(b.back) + b.mid + n.svg) + G(b.bob, b.front) + o.front + scr(s.light + b.light)); },
  // 6 she says it into the water, small and brave, then three knocks; after the third she listens, breath held
  "6": (q, x) => { const K = FP.KNOCKS[6], e = K[2], sp = seg(q, 0.95, 1.3); return rail(q, { nami: q, face: { expr: q < e + 0.2 ? { mix: ["hope", "search", 0.45 + 0.35 * sp] } : { mix: ["search", "hope", seg(q, e + 0.2, e + 0.45)] }, talk: x.talk("L06", x.t0 + q), blink: hump(q, 1.02, 1.08, 1.09, 1.18) },
    turn: kf(q, [[0, -4], [0.9, -6], [e + 0.25, -5], [e + 0.6, 8], [4, 8]]), knock: K.map((k) => q - k), crowd: CROWD67, hand: { close: 0, rise: 1 }, cam: push(x.u, 1.34, 1.28, [290, 1300]) }); },
  // 7 hope; behind her his hand closes on "always came home"; half a second before the end every dead head turns to her in one move; her eyes know it first
  "7": (q, x) => { FY.mood("lamp", "sea", 0.72 * ez(q / 0.5)); const L = x.LINE.L07, h = L.voEnd - x.t0 - 0.5, c0 = x.word("L07", "always") - x.t0 - 0.1, u = (q - h) / 0.34, fz = seg(q, h + 0.12, h + 0.3);
    return rail(q + 2.97, { nami: 2.97 + q * (1 - 0.0), face: { expr: { mix: ["hope", "stops", fz] }, look: kf(q, [[0, [0.55, 0.1]], [0.8, [0.55, 0.05]], [1.0, [0.1, 0.45]], [h + 0.08, [0.1, 0.45]], [h + 0.2, [-0.95, 0]], [9, [-0.95, 0]]]), blink: hump(q, 0.86, 0.92, 0.93, 1.02) }, turn: kf(q, [[0, 8], [0.9, 8], [1.3, 2], [h + 0.3, 2], [h + 0.55, -9], [9, -9]]),
      crowd: { ...CROWD67, up: 2.5, away: true, turn: clamp(u), jaw: 0.46 + 0.42 * ez(u) }, hand: { close: seg(q, c0, h + 0.05) }, cam: push(ez(q / (x.t1 - x.t0)), 1.17, 1.2, [250, 1330]) }); },
  // 8 out of the fog straight at us, shouting; the palms he passes turn to him, nobody touches him
  "8": (q, x) => { const u = q / (x.t1 - x.t0), k = 150 * (330 / 150) ** (u ** 1.15), tk = x.talk("L08", x.t0 + q); return swim(q, { pass: 0.1 + 0.8 * u, k, y: lerp(980, 1130, u) + 7 * Math.sin(q / 1.15 * TAU * 2), face: { expr: "shout", talk: tk, look: [0, -0.1], blink: 0 }, bow: 150 + 90 * u, cam: push(u, 1, 1.05, [540, 900]) }); },
  // 9a he throws himself over the edge: water flies, the boat rocks, she shrinks back, then her head comes to him
  "9a": (q, x) => { const u = 0.36 + q * 1.12, rk = Math.exp(-Math.max(0, q - 0.3) * 2.2) * Math.sin(Math.max(0, q - 0.12) * 7.5), sh = seg(q, 0.08, 0.3) * (1 - 0.75 * seg(q, 0.62, 0.92)); let w = "";
    const bk = SEA.splash(q + 0.14, { x: 830, y: 1200, k: 170, t0: 0, gold: 0.15, seed: 4, n: 26 });
    for (let i = 0; i < 26; i++) { const e = q - 0.04 - 0.4 * hash(i * 1.3), z = hash(i * 5.7); if (e < 0) continue; const X = 760 + 170 * hash(i * 2.9) - e * (420 + 700 * z), Y = 900 + 260 * hash(i * 8.3) - e * (500 + 500 * hash(i * 3.3)) + 1900 * e * e; if (Y < 1440) w += drop(X, Y, 6 + 11 * z); }
    return rail(q + 6, { nami: 9 + q, turn: 24, shrink: sh, face: { expr: { mix: ["stops", "hope", seg(q, 0.6, 0.85)] }, blink: 0, look: [0.8, -0.1] }, gran: u, crowd: { rows: 2, palms: 0.5, up: 1.1, gap: 1.3 }, boat: { tip: 3.4 * rk, heave: 14 * rk }, over: w, behind: bk, cam: push(q, 1.16, 1.2, [560, 1240]) }); },
  "9b": (q, x) => floor9(q),
  // 10a pulls the old ladle out while he talks, lifts it, one blow on "bottom,": the bottom flies out
  "10a": (q, x) => { const h = x.word("L09", "bottom,") - x.t0 - 0.03, u = kf(q, [[0, 0.12], [0.55, 0.42], [h - 0.52, 0.5], [h - 0.2, 0.78], [h, HIT10], [h + 1, HIT10 + 1]]), j = q > h ? Math.exp(-(q - h) * 12) : 0;
    return old(q, { u, face: { expr: q < h - 0.4 ? { mix: ["urgent", "strain", 0.25] } : q < h + 0.1 ? "strain" : "urgent", talk: x.talk("L09", x.t0 + q), blink: q > h - 0.05 && q < h + 0.08 ? 1 : 0 }, burst: clamp((q - h) / 0.6), tip: 1.2 * j, cam: [...push(q / 2.2, 1.06, 1.14, [560, 1240]), [0, 14 * j]] }); },
  // 10b the ring of the old ladle before her face: afraid; her eyes go once round the splinters; she understands
  "10b": (q, x) => { const un = seg(q, 0.62, 0.95), a = -2.4 + 5.6 * seg(q, 0.2, 0.75), r = hump(q, 0.12, 0.25, 0.7, 0.86); return hole(q, { face: { expr: { mix: ["afraid", "itsYou", 0.6 * un] }, look: [0.8 * r * Math.cos(a), 0.7 * r * Math.sin(a) - 0.05], blink: hump(q, 0.8, 0.85, 0.86, 0.93) }, cam: [...push(x.u, 1.11, 1.15, [540, 1000]), [0, 135]] }); },
  // 10c he throws at 0.35
  "10c": (q, x) => { const R = 0.35; return old(q, { c: true, u: q < R ? q * 0.62 / R : 0.62 + (q - R) * 1.2, snatch: q - R, face: { expr: "shout", talk: 0.25 }, cam: push(q / 1.05, 1.2, 1.24, [900, 1010]).concat([[-60, 0]]) }); },
};
export function draw(shot, t, x) { resetIds(); return ACT[shot](t - x.t0, x); }

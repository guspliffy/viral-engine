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
import { FM, aimCam, spot, kf } from "./folklore/cast/fy-moves.mjs";
import { makeNami } from "./folklore/base/people/fy-nami.mjs";
import { makeGran } from "./folklore/base/people/fy-gran.mjs";
import { scene, resetIds } from "./folklore/base/figure.mjs";
import { well } from "./folklore/cast/fy-tower.mjs";
import { hand, handAt, cord, knockMove, sleeveEnd, path, tubePts, taperLine, sample } from "./folklore/cast/fy-hands.mjs";
import { ladle, ring, burst } from "./folklore/cast/fy-ladle.mjs";
import { cordInsert, overHand } from "./folklore/cast/fy-inserts.mjs";
import { logHead } from "./limbs.mjs";
import { namiHead, blinkNow } from "./folklore/cast/fy-nami.mjs";
const { M, E, lerp, clamp, hash, mix } = FY, V = FP.VIEWS, TAU = Math.PI * 2, D = Math.PI / 180;
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => ez((t - a) / (b - a));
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
// ================================================================== FACE_D (2a)
export function faceD(t, st = {}) {
  const s = SEA.sea("FACE_D", t), b = BO.boat("FACE_D", t), d = FD.faceUp(t, st.u, { rim: { side: -1, col: E.rimLamp, a: 0.8 } }), h = V.FACE_D.heads.nami, n = namiHead({ ...h, expr: "stops", t, rim: { side: 1, col: E.rimIce, a: 0.8 } });
  return G(FP.cam(...(st.cam ?? [1])), s.back + d.back + s.mid + G(b.bob, b.back + b.mid + n.back + `<path d="M40 1200C-40 1300 -200 1400 -200 1960H520C520 1700 480 1380 360 1290Z" fill="${M.jacket}" stroke="${E.ink}" stroke-width="9"/>` + n.front + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================== FACE_N (4a)
export function faceN(t, st = {}) {
  const s = SEA.sea("FACE_N", t), h = V.FACE_N.heads.nami, n = namiHead({ ...h, expr: "search", t, look: st.look, rim: RL });
  return G(FP.cam(...(st.cam ?? [1])), s.back + s.mid + n.back + `<path d="M420 1230C300 1330 -80 1400 -160 1960H1240C1180 1400 780 1330 660 1230Z" fill="${M.jacket}" stroke="${E.ink}" stroke-width="10"/>` + n.front + s.front + scr(s.light));
}
// ================================================================== RAIL (6, 7, 9a)
const rail6 = once(() => { const mv = FM.knockRail({ a: NAMI() }); return { mv, cam: aimCam(mv, FP.KNOCKS[6][0], V.RAIL.heads.nami) }; });
const rail9 = once(() => { const mv = FM.overRail({ a: GRAN() }); return { mv, cam: aimCam(mv, 1.0, { ...V.RAIL.heads.gran }) }; });
export function rail(t, st = {}) {
  const s = SEA.sea("RAIL", t), b = BO.boat("RAIL", t, st.boat ?? {}), c = FD.crowd(t, { y: 1190, rows: 3, k: 190, turn: 0, at: [470, 860], palms: 1, ...(st.crowd ?? {}) }); let p = "";
  if (st.nami !== undefined) { const { mv, cam } = rail6(), f = mv.at(st.nami); p += scene(f.people, f.solids, cam).svg; }
  if (st.gran !== undefined) { const { mv, cam } = rail9(), f = mv.at(st.gran); p += scene(f.people, f.solids, cam).svg; }
  return G(FP.cam(...(st.cam ?? [1])), s.back + c.back + s.mid + G(b.bob, b.back + b.mid + p + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================== SWIM (8)
const swim8 = once(() => { const mv = FM.swim({ a: GRAN() }); return { mv }; });
export function swim(t, st = {}) {
  const s = SEA.sea("SWIM", t, { lanterns: 1 }), w = FD.wall(t, { pass: st.pass ?? 0.5 }), b = BO.boat("SWIM", t), { mv } = swim8(), k = st.k ?? 220, f = mv.at(t), cam = aimCam(mv, 0, { ...V.SWIM.heads.gran, k });
  return s.back + w.back + s.mid + scene(f.people, f.solids, cam).svg + G(b.bob, b.back + b.mid + b.front) + s.front + scr(s.light + b.light);
}
// ================================================================== OLD (10a, 10c)
const old10 = once(() => { const mv = FM.smash({ a: GRAN() }); return { mv, cam: aimCam(mv, 0.8, V.OLD.heads.gran) }; }), old10c = once(() => { const mv = FM.throwIt({ a: GRAN() }); return { mv, cam: aimCam(mv, 0.3, V.OLD.heads.gran) }; });
export function old(t, st = {}) {
  const s = SEA.sea("OLD", t), b = BO.boat("OLD", t), { mv, cam } = st.c ? old10c() : old10(), f = mv.at(st.u ?? t);
  return G(FP.cam(...(st.cam ?? [1])), s.back + s.mid + G(b.bob, b.back + scene(f.people, f.solids, cam).svg + b.mid + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================== HOLE (10b)
export function hole(t, st = {}) {
  const s = SEA.sea("FACE_N", t), h = V.HOLE.heads.nami, n = namiHead({ ...h, expr: "afraid", t, rim: RL }), r = ring({ kind: "old", ...V.HOLE.ring, t });
  return G(FP.cam(...(st.cam ?? [1])), s.back + s.mid + n.back + `<path d="M420 1230C300 1330 -80 1400 -160 1960H1240C1180 1400 780 1330 660 1230Z" fill="${M.jacket}" stroke="${E.ink}" stroke-width="10"/>` + n.front + r.svg + scr(s.light));
}
// ================================================================== the shots
const push = (u, z0, z1, at = [540, 960]) => [lerp(z0, z1, u), at];
const ACT = {
  "1": (q, x) => { const u = seg(q, 0.44, 0.72), lk = kf(q, [[0, [0, 0]], [0.38, [0, 0]], [0.5, [-0.85, 0.05]], [0.92, [-0.85, 0.1]], [1.06, [0.9, 0.1]], [1.62, [0.85, 0.15]], [1.8, [0, -0.1]], [3, [0, -0.1]]]), hd = kf(q, [[0, 0], [0.46, 0], [0.66, -5], [1.04, -5], [1.28, 6], [1.74, 5], [2, 0], [3, 0]]);
    return above(q, { ring: { reach: 0.4 * FD.turn10((q - 0.4) / 0.35), cord: "half", push: { 6: -14, 7: -34 } }, girl: { pull: 0.85 * u, look: lk, yaw: hd, roll: hd * 0.35, open: 1 + 0.12 * u, mouth: 1 - 0.45 * u }, cam: push(x.u, 1, 1.04, [540, 900]) }); },
  "2a": (q, x) => faceD(q, { cam: push(x.u, 1, 1.03) }),
  "2b": (q, x) => well(q, { fall: x.u }),
  // 3a the hands lie on the air, palms down; one of them (left, upper) goes for the ladle and stops dead. 3b on "They" all palms turn up in one frame, a finger's width from her
  "3a": (q, x) => { const go = seg(q, 0.35, 0.62) - 0.12 * seg(q, 0.62, 0.8), u = seg(q, 0.5, 0.78), lk = kf(q, [[0, [0.2, 0.1]], [0.28, [0.2, 0.1]], [0.42, [0.95, 0.1]], [1.15, [0.9, 0.2]], [1.35, [-0.4, 0.2]], [2, [-0.4, 0.2]]]);
    return above(q + 6.9, { ring: { reach: 0.4, cord: "full", turnUp: 0.0001, push: { 6: -14, 7: -44 + 50 * go } }, girl: { t: q + 6.9, pull: 0.85 + 0.15 * u, look: lk, yaw: 6 * seg(q, 0.4, 0.62) - 9 * seg(q, 1.2, 1.5), hx: -7 * u, roll: -3 * u, mouth: 0.4, blink: 0 }, cam: push(x.u, 1.16, 1.2, [538, 880]) }); },
  "3b": (q, x) => { const t0 = x.LINE.L03.abs[6][1] - x.t0, u = FD.turn10((q - t0) / 0.34), lk = kf(q, [[0, [-0.3, 0.3]], [t0 + 0.05, [-0.3, 0.3]], [t0 + 0.18, [-0.8, 0.7]], [t0 + 0.6, [-0.8, 0.7]], [t0 + 0.75, [0.8, 0.7]], [3, [0.8, 0.7]]]);
    return above(q + 8.57, { ring: { reach: 0.4, cord: "full", turnUp: clamp((q - t0) / 0.34, 0.0001, 1), near: seg(q, t0 - 0.05, t0 + 0.7), push: { 0: -16 * u, 1: -22 * u, 6: -14 - 50 * u, 7: -40 - 66 * u, 2: -10 * u, 8: -12 * u, 3: -14 * u, 9: -10 * u } }, girl: { pull: 0.95 + 0.25 * u, look: lk, yaw: -3 + 6 * seg(q, t0 + 0.7, t0 + 1), pitch: 3 * u, open: 1.1, mouth: 0.35, blink: 0 }, cam: push(x.u, 1.7, 1.76, [538, 985]) }); },
  "4a": (q, x) => faceN(q, { cam: push(x.u, 1, 1.04) }),
  "4b": (q, x) => { const c = cordInsert(q); return G(FP.cam(...push(x.u, 1, 1.05, [540, 1080])), c.svg); },
  "5": (q, x) => { const o = overHand(q), h = V.OVER.heads.nami, n = namiHead({ ...h, t: q, expr: "search" }); return G(FP.cam(...push(x.u, 1, 1.03)), o.back + n.back + `<path d="M210 1080C60 1180 -120 1300 -160 1960H700C700 1500 600 1180 450 1080Z" fill="${M.jacket}" stroke="${E.ink}" stroke-width="9"/>` + n.front + o.front); },
  "6": (q, x) => rail(q, { nami: q, cam: push(x.u, 1, 1.04) }),
  "7": (q, x) => { FY.mood("lamp", "sea", q / 0.5); const e = x.LINE.L07.voEnd - x.t0 - 0.5; return rail(q + 3, { nami: 3 + q, crowd: { turn: (q - e) / 0.34 }, cam: push(x.u, 1.04, 1.1) }); },
  "8": (q, x) => swim(q, { pass: x.u, k: lerp(150, 330, x.u ** 1.4) }),
  "9a": (q) => rail(q, { nami: 3, gran: q * 1.4 }),
  "9b": (q) => { const b = BO.boat("FLOOR", q, { crack: clamp((q - 0.12) / 0.18) }); return b.back + b.mid + b.front + scr(b.light); },
  "10a": (q) => old(q, { u: q }),
  "10b": (q, x) => hole(q, { cam: push(x.u, 1, 1.03) }),
  "10c": (q) => old(q, { c: true, u: q }),
};
export function draw(shot, t, x) { resetIds(); return ACT[shot](t - x.t0, x); }

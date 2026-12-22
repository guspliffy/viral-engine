// The Deacon of Dark River: FAXI the horse and THE SPADE (D3, 22 Dec 2026). Every curve typed off key-I1 (side) and the deacon sheet (whole, standing); one rig in key px.
// ============================== USAGE ==============================
//   import { faxi, spade, bounce, hoofBeats, hoofStrikes, leapArc, STRIDE, SPEED } from "./faxi.mjs";   DR.resetIds(); DR.mood(...) first. Pure functions of (t, numbers).
//   const h = faxi(view, st)  ->  { back, front, svg (= back + front), at }.   DRAW: h.back (tail, legs, body, saddle cloth) -> riders -> h.front (mane, head, steam, rein). In the key the mane blows OVER his coat.
//   st = { x, y, k, t, phase 0 (strides), look [lx, ly], blink, rein: [x, y] (screen point of the hand that holds it), wet 1 | 0 (drops, small ice), steam 1 | 0, flip (faces screen left), flat: "#hex" (one-colour silhouette for shadows: all in back), ground: true (legs on) }
//   x, y = THE PLAN'S WITHERS ANCHOR (DP.VIEWS.SIDE.at.withers): the top of the mane above the withers. With it the eye lands on SIDE.at.horseEye, and the riders' heads of SIDE and LEAP land on their anchors.
//        The horse keeps the KEY's proportion (small horse, big riders): true back 1.86 hh under that point (at.seat), hooves on the ground 4.83 hh under it (GROUND), not 5.6.
//   VIEWS   side      k 193 (the key) .. 260: shots 1, 9B. The whole horse is there, the frame crops it.
//           whole     the same horse with less detail, k 40-110; with `flat` for the shadow in shot 10C
//           leap      st.u 0..1 LINEAR time (gather 0-.2, push .3, stretched .5, front hooves land .72, all four .9), k ~105. x, y stay the galloping place: the arc is inside (leapArc(u) = { dy, tilt } hh / deg, for riders: use at.g / at.d).
//                     u .26 = hind hooves push off, .72 = front hooves land: spray is drawn at both places (spray: 0 = off); the caller moves the world under him.
//           flank     shot 3, k 420: { ...FLANK, t }: belly at y 1180, the saddle cloth and stirrup strap by her knee, big knit detail, hind leg passes below. front = two mane tips only.
//           ears      shot 9A: x, y = the point between the ears' feet, k 236 = ears 260 px apart: backs of the ears, forelock, parted mane; reaches 3.2 hh down (out of the frame)
//           standing  shot 11: quiet, mane hangs, breath, ear flick, tail swings; x, y as above; hooves STAND.ground hh under y. k = the k of the people beside him
//   at  screen px: { eye, ring (bit), muzzle, poll, seat (his), seatG (hers), withers, knee, stirrup, spade: { x, y, ang } (where the tie sits), belly, tailRoot, hooves: { hn, hf, fn, ff }, ground, g: { x, y }, d: { x, y } (riders' head places, bounce or leap inside), tilt deg, dy px }
//   bounce(t, late s) -> { dy, tilt } hh / deg (dy + = down). Riders: 3 f late: bounce(t, 0.1). One stride = 14 f; dy moves 5.6 px a frame at k 250.
//   hoofBeats(t0, t1) -> [s, ...] all four hooves; hoofStrikes(t0, t1) -> [{ t, leg "hf" | "hn" | "ff" | "fn", x (hh from st.x at that moment) }]. SPEED = hh/s the ground must run back so that hooves do not slide.
//   spade(st) -> svg.  { x, y (middle), len 1050, t, ang 11 (deg, + = grip to the right), swing 1 }. It knocks on the gallop clock round its rope. len < 260 = simple version (SIDE: len 40-200 at at.spade).
// Weight: side ~75 KB, whole ~45 KB, leap ~50 KB, spade ~8 KB.
// ===================================================================
import * as DR from "../../legend-dr-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { drips, icicles } from "./dr-water.mjs";
const { M, E, clamp, lerp, hash, mix, smoothPath } = DR, D = Math.PI / 180, TAU = Math.PI * 2, U = 193, OX = 637, OY = 938, GY = 1870;
const f1 = (v) => Math.round(v * 10) / 10, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, frac = (v) => v - Math.floor(v), mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const STRIDE = 14 / 30, GROUND = (GY - OY) / U, FLANK = { x: 1056, y: -111, k: 420 }, STAND = { ground: (GY + 72 - OY) / U };
const LAND = { hf: 0.9, hn: 0.04, ff: 0.24, fn: 0.42 }, STANCE = 0.24;
export const SPEED = (345 / U) / (STANCE * STRIDE);
const clock = (t, ph = 0) => t / STRIDE + ph;
const rock = (p) => ({ dy: -0.05 * Math.cos(TAU * (p - 0.85)) - 0.008 * Math.cos(TAU * 2 * (p - 0.1)), tilt: 2.3 * Math.sin(TAU * (p - 0.25)) });
export const bounce = (t, late = 0) => rock(clock(t - late));
export const hoofStrikes = (t0, t1) => { const o = []; for (let i = Math.floor(clock(t0)) - 1; i <= clock(t1) + 1; i++) for (const leg in LAND) { const t = (i + LAND[leg]) * STRIDE; if (t >= t0 && t < t1) o.push({ t, leg, x: ((leg[0] === "f" ? 680 + 175 : 190 + 170) - OX) / U }); } return o.sort((a, b) => a.t - b.t); };
export const hoofBeats = (t0, t1) => hoofStrikes(t0, t1).map((q) => q.t);
// eased keys through [t, ...numbers], smooth (Hermite); loop = periodic over 1
function track(K, u, loop = false) {
  const n = K.length; let i = K.length - 1; if (loop) u = frac(u); else u = clamp(u, K[0][0], K[n - 1][0]);
  while (i > 0 && K[i][0] > u) i--; if (!loop && i === n - 1) i = n - 2;
  const g = (j) => { if (!loop) return K[clamp(j, 0, n - 1)]; const q = ((j % n) + n) % n, w = Math.floor(j / n); return [K[q][0] + w, ...K[q].slice(1)]; };
  const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), h = c[0] - b[0], v = (u - b[0]) / h, v2 = v * v, v3 = v2 * v;
  return b.slice(1).map((_, m) => { m++; const s1 = c[0] === a[0] ? 0 : (c[m] - a[m]) / (c[0] - a[0]) * h, s2 = d[0] === b[0] ? 0 : (d[m] - b[m]) / (d[0] - b[0]) * h; return (2 * v3 - 3 * v2 + 1) * b[m] + (v3 - 2 * v2 + v) * s1 + (3 * v2 - 2 * v3) * c[m] + (v3 - v2) * s2; });
}
// one stride of a hoof, c = 0 when it lands: [c, fetlock x from its root, fetlock height, pastern deg (42 = sole flat, less = folds back)]
const FORE = [[0, 172, 94, 34], [0.12, 0, 90, 42], [0.24, -172, 104, 14], [0.35, -196, 190, -55], [0.49, -70, 262, -95], [0.64, 100, 268, -72], [0.78, 246, 226, -22], [0.9, 316, 150, 14]];
const HIND = [[0, 165, 92, 32], [0.12, 0, 90, 42], [0.24, -180, 106, 8], [0.34, -240, 185, -50], [0.47, -150, 250, -85], [0.62, 60, 245, -62], [0.76, 200, 190, -22], [0.89, 246, 125, 12]];
// the leap: u, then fore near dx h P, fore far, hind near, hind far (h over the ground line of the horse as he flies)
const LEAP = [
  [0, -60, 200, -60, -150, 170, -50, 120, 110, 25, 170, 96, 34], [0.14, 60, 260, -90, -10, 250, -90, 60, 92, 40, 120, 90, 42], [0.27, 150, 300, -88, 90, 300, -92, -150, 100, 14, -90, 92, 30], [0.4, 260, 285, -40, 210, 300, -62, -285, 180, -38, -250, 170, -30],
  [0.53, 330, 215, 0, 290, 235, -16, -290, 235, -62, -300, 205, -50], [0.66, 300, 140, 20, 330, 165, 12, -200, 285, -84, -240, 270, -78], [0.75, 170, 92, 38, 235, 98, 32, -60, 280, -76, -110, 285, -82], [0.88, -90, 98, 26, -20, 90, 42, 170, 180, -14, 120, 210, -34], [1, -200, 180, -48, -170, 120, -8, 150, 92, 38, 190, 104, 28]];
const LARC = [[0, 0, 0], [0.13, 0.13, 3], [0.26, -0.12, -12], [0.4, -0.86, -11], [0.52, -1.12, -1], [0.64, -0.82, 9], [0.76, -0.1, 11], [0.88, 0.14, 2], [1, 0, -1]];
export const leapArc = (u) => { const [dy, tilt] = track(LARC, u); return { dy, tilt }; };

const BODY = [[960, 1030], [900, 1010], [830, 1030], [750, 1085], [670, 1165], [600, 1238], [520, 1280], [430, 1300], [330, 1302], [250, 1285], [182, 1268], [118, 1290], [76, 1350], [68, 1420], [108, 1482], [190, 1512], [290, 1500], [370, 1522], [450, 1535], [540, 1535], [620, 1522], [700, 1505], [752, 1478], [790, 1425], [805, 1365], [812, 1312], [836, 1246], [866, 1188], [900, 1150], [950, 1100]];
const HEAD = [[948, 1002], [1000, 1000], [1026, 1032], [1046, 1082], [1058, 1132], [1070, 1176], [1077, 1212], [1068, 1244], [1048, 1267], [1022, 1264], [1000, 1259], [982, 1246], [974, 1224], [972, 1204], [958, 1182], [930, 1168], [905, 1154], [889, 1132], [880, 1092], [888, 1056], [910, 1022]];
// mane locks: [width, root ... tip], back to front
const MANE = [
  [44, [860, 1010], [720, 1072], [610, 1102], [520, 1100], [440, 1112], [380, 1098], [340, 1108], [306, 1143]], [40, [840, 1030], [690, 1090], [560, 1110], [450, 1128], [390, 1148], [336, 1174], [282, 1174]],
  [50, [860, 1030], [700, 1090], [590, 1128], [500, 1152], [420, 1170], [356, 1184], [320, 1212], [304, 1258]], [44, [850, 1040], [700, 1105], [580, 1160], [500, 1196], [430, 1210], [370, 1220], [344, 1250], [333, 1284]],
  [26, [780, 1070], [640, 1140], [550, 1186], [480, 1214], [436, 1230], [401, 1256]], [46, [860, 1030], [740, 1090], [640, 1160], [570, 1212], [500, 1250], [440, 1266], [416, 1290], [411, 1317]],
  [22, [760, 1090], [640, 1180], [585, 1228], [556, 1262], [544, 1294]], [54, [880, 1010], [780, 1066], [700, 1130], [635, 1196], [590, 1256], [548, 1300], [502, 1321]],
  [46, [890, 1005], [810, 1060], [752, 1114], [710, 1168], [680, 1206], [644, 1232]], [44, [900, 1000], [840, 1040], [800, 1092], [772, 1148], [750, 1190], [715, 1217]], [44, [945, 988], [900, 1014], [874, 1058], [848, 1102], [806, 1137]],
  [52, [945, 978], [860, 976], [780, 1026], [700, 1062], [620, 1056], [550, 1044], [480, 1062], [422, 1092]], [54, [950, 968], [880, 950], [800, 976], [720, 1010], [640, 1012], [560, 1000], [490, 1006], [444, 1034], [421, 1066]],
  [40, [955, 962], [890, 928], [820, 934], [750, 960], [690, 970], [627, 978]], [38, [962, 958], [920, 920], [860, 902], [805, 902], [752, 918]], [30, [972, 962], [968, 934], [944, 908], [904, 900]]];
const FORELOCK = [[30, [1000, 984], [1030, 1002], [1052, 1044], [1060, 1084], [1058, 1124]], [18, [998, 988], [1016, 1016], [1034, 1042], [1048, 1064], [1056, 1092]]];
const TX = ([x, y]) => [157 + (x - 225) * 2.25, 1290 + (y - 1285) * 2.25];
const TAIL = [[21, [215, 1285], [160, 1290], [112, 1312], [76, 1342], [60, 1372], [55, 1392]], [26, [214, 1290], [165, 1302], [122, 1342], [82, 1378], [38, 1402], [15, 1440]], [16, [205, 1297], [182, 1322], [172, 1362], [160, 1400], [130, 1432]], [25, [208, 1295], [162, 1326], [150, 1372], [128, 1416], [98, 1440], [75, 1466]],
  [31, [214, 1292], [158, 1318], [124, 1370], [98, 1412], [56, 1452], [18, 1482]], [25, [222, 1286], [184, 1268], [140, 1272], [98, 1290], [62, 1304], [40, 1333]], [20, [226, 1285], [200, 1256], [165, 1244], [126, 1254], [100, 1274]]].map(([w, ...p]) => [w * 2.25, ...p.map(TX)]);
const HMANE = [[50, [905, 1000], [800, 1050], [738, 1130], [712, 1230], [704, 1330], [690, 1400]], [52, [900, 995], [840, 1040], [790, 1120], [768, 1220], [760, 1320], [738, 1420]], [46, [920, 990], [866, 1050], [840, 1130], [826, 1220], [808, 1300]], [40, [935, 986], [900, 1040], [880, 1110], [868, 1190], [850, 1250]], [58, [820, 1030], [730, 1090], [672, 1170], [650, 1270], [652, 1360], [630, 1430]], [54, [740, 1090], [664, 1160], [614, 1240], [598, 1320], [590, 1390]]].map((a, i, A) => A[[5, 4, 0, 1, 2, 3][i]]);
const HTAIL = [[60, [168, 1286], [96, 1300], [48, 1370], [30, 1480], [34, 1600], [20, 1700]], [52, [165, 1290], [112, 1340], [92, 1430], [90, 1540], [82, 1650], [92, 1740]], [58, [170, 1284], [104, 1290], [62, 1350], [56, 1450], [66, 1570], [50, 1730]]];

function spline(P, u) { const n = P.length - 1, q = clamp(u) * n, i = Math.min(n - 1, Math.floor(q)), v = q - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * v + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * v * v + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * v * v * v)); }
const line = (P) => "M" + P.map((p) => `${f1(p[0])},${f1(p[1])}`).join("L"), poly = (P) => line(P) + "Z", R1 = (d) => d.replace(/-?\d+\.\d+/g, (v) => f1(+v)), sp = (P, c = true, t = 0.5) => R1(smoothPath(P, c, t));
// a fan of hair locks with chevrons. L = [[width, spine], ...] already moved to the screen (spines of N + 1 points), s = scale, w = ink px
function locks(L, s, w, o = {}) {
  let base = "", over = ""; const flat = [];
  L.forEach(([W, P], i) => {
    const N = P.length - 1, A = [], B = [], F = []; let len = 0; P.forEach((p, j) => { if (j) len += Math.hypot(p[0] - P[j - 1][0], p[1] - P[j - 1][1]); });
    for (let j = 0; j <= N; j++) { const u = j / N, a = P[Math.max(0, j - 1)], b = P[Math.min(N, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = W * s / 2 * (0.6 + 0.4 * sm(0, 0.4, u)) * (1 - u ** 2.7) + 0.2; A.push([P[j][0] + nx * h, P[j][1] + ny * h]); B.push([P[j][0] - nx * h, P[j][1] - ny * h]); F.push(h); }
    const d = sp([...A, ...B.slice(0, N).reverse()]), id = DR.uid("l"); flat.push(d);
    base += `<path id="${id}" d="${d}"/>`;
    const at = (u, v) => { const q = clamp(u) * N, j = Math.min(N - 1, Math.floor(q)), z = q - j, c = [lerp(A[j][0], A[j + 1][0], z), lerp(A[j][1], A[j + 1][1], z)], e = [lerp(B[j][0], B[j + 1][0], z), lerp(B[j][1], B[j + 1][1], z)]; return mid(c, e, (v + 1) / 2); };
    let ch = ""; const step = (o.step ?? 34) * s / len, th = step * 0.46;
    if (!o.plain) for (let u = step * (0.7 + 0.5 * hash(i + 3)), j = 0; u < 0.9; u += step * (0.9 + 0.2 * hash(i * 7 + j)), j++) { const dv = (0.36 * W * s * (1 - u * 0.5)) / len, e = hash(i * 13 + j) < 0.22 ? 0.2 : 0.92, a = th * (1 - 0.5 * u); ch += poly([at(u + dv, -0.92), at(u, 0), at(u + dv, e), at(u + dv + a, e), at(u + a * 1.15, 0), at(u + dv + a, -0.92)]); }
    const cut = Math.round(N * 0.74), tone = mix(M.mane, M.maneD, (o.tone ?? 0.16) * hash(i * 3.3 + 1));
    over += `<use href="#${id}" fill="${tone}"/>${ch ? `<path d="${ch}" fill="${M.maneD}"/>` : ""}<path d="${sp(A.slice(0, cut), false)}${sp(B.slice(0, cut), false)}" fill="none" stroke="${M.maneDD}" stroke-width="${f1(6.4 * s)}" stroke-linecap="round"/>`;
  });
  return { svg: `<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round">${base}</g>${o.mass ? `<path d="${o.mass}" fill="${M.maneDD}"/>` : ""}${over}`, flat };
}
// a woven band: ochre with dark arrow heads that run along it (towards + of the line)
function band(P, wd, s, o = {}) {
  const cum = [0]; P.forEach((p, i) => { if (i) cum.push(cum[i - 1] + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])); }); const L = cum[cum.length - 1];
  const at = (d, v) => { let i = 1; while (i < P.length - 1 && cum[i] < d) i++; const z = clamp((d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)), p = mid(P[i - 1], P[i], z), dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * v * wd / 2, p[1] + dx / l * v * wd / 2]; };
  const n = Math.max(1, Math.round((L - wd * 0.5) / (wd * (o.gap ?? 0.72)))), g = (L - wd * 0.5) / n, a = wd * 0.3; let d = "";
  for (let i = 0; i < n; i++) { const c = wd * 0.25 + g * (i + 0.5) - a * 0.5; d += poly([at(c - a * 0.7, -0.62), at(c + a * 0.45, -0.62), at(c + a * 1.5, 0), at(c + a * 0.45, 0.62), at(c - a * 0.7, 0.62), at(c + a * 0.35, 0)]); }
  return `<path d="${d}" fill="${o.col ?? M.blackD}"/>`;
}
// IK in the plane: a -> b with bone lengths; side + = the joint goes to the front (screen right when the leg hangs)
function ik(a, b, l1, l2, side) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const max = (l1 + l2) * 0.985, st = d > max ? d / max : 1; l1 *= st; l2 *= st; d = Math.max(d, Math.abs(l1 - l2) * 1.05 + 1); const q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)); return [a[0] + dx / d * q + dy / d * h * side, a[1] + dy / d * q - dx / d * h * side]; }

// one leg in key px: T = body transform (roots move with the body), foot = [x, height, pastern], gy ground
function leg(kind, far, foot, T, gy, tall = 0) {
  const fore = kind === "f", rx = fore ? 680 - (far ? 34 : 0) : 190 + (far ? 34 : 0), [dx, h, P] = foot, up = far ? -8 : 0, F = [rx + dx, gy + up - h];
  const stand = fore ? 0 : 58, top = T(fore ? [676 + dx * 0.05 - (far ? 40 : 0), 1392] : [186 + (far ? 24 : 0), 1392]), root = T(fore ? [668 + dx * 0.26 - (far ? 34 : 0), 1462 - Math.abs(dx) * 0.03] : [rx + stand + dx * 0.2, 1476]);
  const J = fore ? ik(root, F, 196 + tall * 0.5, 156 + tall * 0.5, 1) : ik(root, F, 184 + tall * 0.5, 184 + tall * 0.5, -1), r = (42 - P) * D, c = Math.cos(r), s = Math.sin(r), H = (x, y) => [F[0] + x * c - y * s, F[1] + x * s + y * c];
  const m = far ? 0.92 : 1, C = fore ? [[top, 66, 70], [root, 58, 62], [mid(root, J, 0.55), 44, 46], [J, 37, 42], [mid(J, F, 0.5), 30, 31], [F, 37, 33], [H(24, 32), 34, 32]] : [[top, 96, 96], [mid(top, root, 0.55), 100, 88], [root, 80, 72], [mid(root, J, 0.58), 50, 48], [J, 45, 36], [mid(J, F, 0.5), 32, 32], [F, 38, 34], [H(24, 32), 35, 32]];
  const off = (i, v) => { const a = C[Math.max(0, i - 1)][0], b = C[Math.min(C.length - 1, i + 1)][0], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = v < 0 ? C[i][1] : C[i][2]; return [C[i][0][0] + (b[1] - a[1]) / l * q * v * m, C[i][0][1] - (b[0] - a[0]) / l * q * v * m]; };
  const n = C.length, out = [...C.map((_, i) => off(i, 1)), ...C.map((_, i) => off(n - 1 - i, -1))], hoof = [H(2, 32), H(30, 28), H(58, 34), H(76, 60), H(97, 90), H(52, 92), H(6, 91), H(-2, 62)];
  // the lower leg as a strip: s 0 (joint) .. 1 (hoof), v -1 back .. 1 front
  const q0 = n - 4, Q = (u, v) => { const z = clamp(u) * 3, i = Math.min(2, Math.floor(z)), a = off(q0 + i, v), b = off(q0 + i + 1, v); return mid(a, b, z - i); };
  return { out, hoof, Q, off, n, J, F, root, top, H, fore, far };
}
function sock(g, S, w, k, seed) {   // hoar frost and ice on the fetlock: jagged rim, blue leaves, spikes over the hoof
  const Q = (u, v) => S(g.Q(u, v)), tp = [[0.2, -1.05], [0.34, -0.62], [0.14, -0.3], [0.38, 0.02], [0.12, 0.36], [0.33, 0.66], [0.18, 1.05]], sp2 = [[0.62, 1.1], [0.88, 1.12]], H = (x, y) => S(g.H(x, y));
  const P = [...tp.map(([u, v]) => Q(u, v)), ...sp2.map(([u, v]) => Q(u, v)), H(62, 40), H(52, 62), H(42, 38), H(30, 58), H(20, 38), H(6, 76), H(0, 40), H(-26, 58), Q(0.8, -1.25), H(-34, 22), Q(0.62, -1.15), Q(0.7, -1.7), Q(0.46, -1.05)];
  return `<path d="${poly(P)}" fill="${g.far ? mix(M.mane, M.maneD, 0.55) : M.mane}" stroke="${E.ink}" stroke-width="${f1(w * 0.55)}" stroke-linejoin="round"/>` + (k > 60 ? `<path d="${poly([Q(0.4, -0.55), Q(0.5, -0.2), Q(0.46, 0.05), Q(0.56, 0.35), Q(0.48, 0.62), Q(0.86, 0.5), Q(0.72, 0.18), Q(0.95, 0), Q(0.7, -0.3), Q(0.8, -0.6)])}" fill="${M.maneD}"/>` : "") + (k > 90 ? `<path d="${line([Q(0.3, 0.86), Q(0.8, 0.86)])}" stroke="${M.runL}" stroke-width="${f1(w * 0.5)}" stroke-linecap="round" fill="none"/>` : "");
}

function horse(view, st) {
  const k = st.k, s = k / U, t = st.t ?? 0, standing = view === "standing", leap = view === "leap", big = view === "flank", small = view === "whole" || (k < 140 && !big), w = Math.max(small ? 2.6 : 3.5, 0.034 * k * (big ? 0.72 : 1)), fl = st.flip ? -1 : 1, u = clamp(st.u ?? 0), wet = st.wet ?? 1;
  const br = Math.sin(TAU * t / 3.7), pose = (T) => { if (standing) return { dy: 0, tilt: 0, neck: -13 + 1.6 * Math.sin(T * 0.8) + 0.8 * Math.sin(T * 0.37 + 1), nod: 4 + 1.2 * Math.sin(T * 0.8 - 0.6) };
    if (leap) { const du = (T - t) / (st.dur ?? 1.2), a = leapArc(u + du); return { ...a, neck: track([[0, 2], [0.14, 5], [0.3, -9], [0.52, 5], [0.7, -4], [0.86, 7], [1, 1]], u + du)[0], nod: 2 }; }
    const p = clock(T, st.phase), a = rock(p); return { ...a, neck: 2.6 * Math.sin(TAU * (p - 0.42)), nod: 2 * Math.sin(TAU * (p - 0.55)) }; };
  const now = pose(t);
  const nw = (p) => sm(60, 330, ((p[0] - 640) - (p[1] - 1350)) * 0.7071), rot = ([x, y], [cx, cy], a) => { const c = Math.cos(a * D), q = Math.sin(a * D); return [cx + (x - cx) * c - (y - cy) * q, cy + (x - cx) * q + (y - cy) * c]; };
  const TB = (p, q = now) => { const r = rot(p, [430, 1420], q.tilt); return [r[0], r[1] + q.dy * U]; };
  const TN = (p, q = now, m = nw(p)) => TB(m > 0 ? rot(p, [610, 1340], q.neck * m) : p, q);
  const TH = (p, q = now) => TN(rot(p, [925, 1070], q.nod), q, 1);
  const S = ([x, y]) => [st.x + (x - OX) * s * fl, st.y + (y - OY) * s], B = (p) => S(TB(p)), N = (p) => S(TN(p)), H = (p) => S(TH(p)), gy = GY + (standing ? 72 : 0);
  // ---- legs
  const ph = clock(t, st.phase), stand = { fn: [6, 92, 42], ff: [40, 92, 42], hn: [-34, 92, 42], hf: [14, 92, 42] }, lp = leap ? track(LEAP, u) : null, air = leap ? leapArc(u).dy * U : 0;
  const foot = (id) => standing ? stand[id] : leap ? lp.slice({ fn: 0, ff: 3, hn: 6, hf: 9 }[id], { fn: 0, ff: 3, hn: 6, hf: 9 }[id] + 3) : track(id[0] === "f" ? FORE : HIND, ph - LAND[id], true);
  const G = {}; for (const id of ["ff", "hf", "fn", "hn"]) G[id] = leg(id[0], id[1] === "f", foot(id), TB, gy + Math.min(0, air) * (leap ? 1 : 0), standing ? 72 : 0);
  for (const id in G) { const g = G[id]; logLeg({ owner: `faxi.${id}`, fig: "faxi", creature: true, hip: S(g.root), knee: S(g.J), ankle: S(g.F), heel: S(g.H(6, 91)), toe: S(g.H(97, 90)), k: 1, headH: k, fwd: [fl, 0], planted: standing || (!leap && frac(ph - LAND[id]) < STANCE) }); }
  const legD = (g) => sp(g.out.map(S), true, 0.55), hoofD = (g) => sp(g.hoof.map(S), true, 0.3), bodyD = sp(BODY.map(N), true, 0.55), headD = sp(HEAD.map(H), true, 0.5);
  // ---- hair: every lock a wave that runs root -> tip on the gallop clock, its points hang behind the body's movement
  const hair = (L, neck, n, amp = 1) => L.map(([W, ...P], i) => { const root = neck ? nw(P[0]) : 0, lag = 0.045 + 0.02 * hash(i * 5.1), Q = []; for (let j = 0; j <= n; j++) { const v = j / n, p = spline(P, v), T = t - lag * v * 4, q = v === 0 ? now : pose(T), b = neck === 2 ? TH(p, q) : TN(p, q, root * (1 - 0.45 * v)), e = spline(P, Math.min(1, v + 0.06)), a = spline(P, Math.max(0, v - 0.06)), l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1;
      const g = (standing ? 9 * Math.sin(TAU * 0.33 * t - v * 2.2 + i * 0.7) : (17 + 9 * hash(i * 2.9)) * Math.sin(TAU * (ph - 0.95 * v) + i * 1.15) + 9 * Math.sin(TAU * 0.6 * t - v * 2 + i * 2.1)) * v ** 1.4 * amp * Math.min(1, W / 34 + 0.3); Q.push(S([b[0] - (e[1] - a[1]) / l * g, b[1] + (e[0] - a[0]) / l * g])); } return [W, Q]; });
  const np = small ? 8 : 10, maneP = hair(standing ? HMANE : MANE, 1, np), foreP = hair(FORELOCK, 2, 5, 0.6), tailP = hair(standing ? HTAIL : TAIL, 0, np, 1.25);
  const ear = (sd) => { const fk = Math.max(0, Math.sin(t * 1.9 + sd * 2)) ** 14 * 14, a = (standing ? 0 : -9 + 4 * Math.sin(TAU * (ph - 0.3))) + fk + (st.ear ?? 0) * 20 + sd * 9; return (p) => H(rot([p[0] + sd * 22, p[1] + sd * 4], [972, 1000], a)); };
  const EAR = [[940, 1006], [952, 980], [984, 954], [1023, 928], [1024, 958], [1012, 984], [1000, 1004]], at = {};
  const ret = (back, front) => {
    const seat = B([420, 1290]); Object.assign(at, { eye: H([992, 1067]), ring: H([998, 1195]), muzzle: H([1060, 1240]), poll: H([955, 990]), seat, seatG: B([285, 1290]), withers: B([590, 1245]), knee: B([392, 1400]), stirrup: B([398, 1545]), spade: { x: B([330, 1395])[0], y: B([330, 1395])[1], ang: 11 * fl }, belly: B([440, 1535]), tailRoot: B([160, 1285]), hooves: Object.fromEntries(Object.entries(G).map(([i, g]) => [i, S(g.H(50, 91))])), ground: S([0, gy])[1], tilt: now.tilt * fl, dy: now.dy * k });
    const hd = (x, y) => { const q = pose(t - (leap ? 0.05 : 0.1)), b = rot([OX + x * U, OY + y * U], [430, 1300], q.tilt * 0.45); const r = S([b[0], b[1] + q.dy * U]); return { x: r[0], y: r[1] }; }; at.g = hd(-1.102, -2.288); at.d = hd(0.203, -2.648);
    return { back, front, svg: back + front, at };
  };
  if (st.flat) { const c = st.flat, hairD = [...tailP, ...maneP, ...foreP].map(([W, P]) => sp(DR.taperPts(P, W * s * 0.7, 1, W * s * 0.5, 2), true, 0.5)); return ret(`<path d="${[bodyD, headD, sp(EAR.map(ear(0)), true, 0.3), ...Object.values(G).flatMap((g) => [legD(g), hoofD(g)]), ...hairD].join("")}" fill="${c}" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`, ""); }

  // ---- paint
  const farC = mix(M.horse, M.horseD, 0.6), hoofC = mix(M.horseD, M.earth, 0.45), ink = (d, m = 2) => `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * m)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const legs = (ids, far) => { let a = "", b = ""; for (const id of ids) { const g = G[id], ld = legD(g), hd = hoofD(g); a += `<path d="${ld}${hd}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>`; const O = (i, v) => S(g.off(i, v)), m = g.n;
      const shade = Array.from({ length: m - 1 }, (_, i) => O(i + 1, -0.94)).concat(Array.from({ length: m - 1 }, (_, i) => O(m - 1 - i, -0.35 + 0.15 * hash(i))));
      b += `<path d="${ld}" fill="${far ? farC : M.horse}"/><path d="${sp(shade, true, 0.4)}" fill="${M.horseD}" opacity="${far ? 0.8 : 0.5}"/>` + (far || small ? "" : `<path d="${sp([O(2, 0.8), O(3, 0.86), O(m - 4, 0.84), O(m - 4, 0.4), O(3, 0.45)], true, 0.5)}" fill="${M.horseL}" opacity="0.35"/>`) + `<path d="${hd}" fill="${hoofC}"/><path d="${line([S(g.H(66, 56)), S(g.H(80, 82))])}" stroke="${M.horseL}" stroke-width="${f1(w * 0.8)}" stroke-linecap="round" opacity="0.5"/>` + sock(g, S, w, k, id.charCodeAt(0)); } return { a, b }; };
  const fL = legs(["hf", "ff"], true), nL = legs(["hn", "fn"], false), cid = DR.uid("fb");
  // coat: shadow under the mane and belly, a lighter back and chest, two sizes of flecks along the fur
  const shape = (P, f, a, X = N) => `<path d="${sp(P.map(X))}" fill="${f}" opacity="${a}"/>`; let fd = "", fd2 = ""; const nF = small ? 46 : 120;
  for (let i = 0; i < nF; i++) { const x = lerp(80, 880, hash(i * 3.17 + 0.4)), y = lerp(1130, 1530, hash(i * 5.3 + 2)); if (x > 180 && x < 480 && y < 1432) continue; const l = 7 + 9 * hash(i * 1.7), an = (x < 260 ? 62 : 80) + 24 * (hash(i * 2.3) - 0.5), a = N([x, y]), b = N([x - l * Math.cos(an * D), y + l * Math.sin(an * D)]), q = `M${f1(a[0])},${f1(a[1])}L${f1(b[0])},${f1(b[1])}`; if (i % 3) fd += q; else fd2 += q; }
  let strands = ""; if (big) for (let i = 0; i < 260; i++) { const x = lerp(70, 800, hash(i * 4.1 + 9)), y = lerp(1300, 1530, hash(i * 6.7 + 5)), a = B([x, y]), b = B([x - 5, y + 9]); strands += `M${f1(a[0])},${f1(a[1])}L${f1(b[0])},${f1(b[1])}`; }
  const coat = `<clipPath id="${cid}"><path d="${bodyD}"/></clipPath><path d="${bodyD}" fill="${M.horse}"/><g clip-path="url(#${cid})">` + shape([[60, 1500], [200, 1478], [330, 1488], [470, 1500], [640, 1486], [760, 1440], [820, 1470], [700, 1560], [300, 1570], [60, 1560]], M.horseD, 0.62) + shape([[590, 1250], [640, 1290], [720, 1240], [800, 1160], [850, 1100], [920, 1050], [900, 980], [760, 1040], [620, 1180]], M.horseD, 0.55)
    + shape([[120, 1300], [180, 1282], [240, 1300], [236, 1350], [190, 1400], [130, 1420], [92, 1390]], M.horseL, 0.34) + shape([[640, 1400], [720, 1420], [770, 1440], [742, 1476], [660, 1480], [610, 1450]], M.horseL, 0.26) + shape([[800, 1220], [840, 1180], [868, 1172], [828, 1262], [806, 1330], [786, 1300]], M.horseL, 0.3) + `</g><path d="${fd}" stroke="${M.horseD}" stroke-width="${f1(7 * s)}" stroke-linecap="round" fill="none"/><path d="${fd2}" stroke="${M.horseL}" stroke-width="${f1(5.5 * s)}" stroke-linecap="round" fill="none" opacity="0.7"/>` + (strands ? `<path d="${strands}" stroke="${M.horseD}" stroke-width="2.4" stroke-linecap="round" opacity="0.45"/>` : "");
  const crease = (P, m = 1, a = 1) => `<path d="${sp(P, false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * m)}" stroke-linecap="round" opacity="${a}"/>`, near = [G.hn, G.fn];
  const folds = crease([B([300, 1496]), B([262, 1462]), B([240, 1418])], 0.9) + crease([B([590, 1440]), B([588, 1476]), B([606, 1506]), S(mid(G.fn.root, G.fn.off(2, -1), 0.75))], 0.9) + crease([B([668, 1372]), B([712, 1400]), B([742, 1436])], 0.6, 0.8);
  // saddle cloth, girth, chest band: knitted, moving with the back
  const strap = (P, wd, c = M.blackD) => `<path d="${sp(P, false)}" fill="none" stroke="${E.ink}" stroke-width="${f1((wd + 12) * s)}"/><path d="${sp(P, false)}" fill="none" stroke="${c}" stroke-width="${f1(wd * s)}"/>`;
  const stud = (p, r = 5, c = M.maneD) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * s)}" fill="${c}"/>`;
  const flap = standing ? 0 : 3.2 * Math.sin(TAU * (ph - 0.38)), C = (p) => B([p[0] - flap * sm(1300, 1430, p[1]) * 0.8, p[1] + flap * sm(1300, 1430, p[1])]);
  const outer = [[212, 1284], [204, 1330], [190, 1382], [175, 1428], [280, 1434], [380, 1436], [476, 1431], [486, 1380], [496, 1326], [508, 1276], [400, 1300], [300, 1300]].map(C), inner = [[250, 1284], [243, 1334], [228, 1388], [320, 1394], [440, 1391], [450, 1330], [462, 1286], [400, 1300], [300, 1302]].map(C);
  const bandL = [[226, 1300], [214, 1350], [199, 1404]].map(C), bandB = [[186, 1411], [280, 1415], [380, 1416], [466, 1411]].map(C), bandR = [[460, 1392], [470, 1340], [484, 1292]].map(C); let dots = "";
  const dia = (x, y, r) => poly([[x, y - r], [x + r * 0.95, y], [x, y + r], [x - r * 0.95, y]].map(C));
  for (let i = 0; i < 7; i++) dots += dia(262 + i * 27.5, 1370, i % 2 ? 5.5 : 9); for (let i = 0; i < 3; i++) dots += dia(262 - i * -3, 1344 - i * 22, 6) + dia(424 + i * 5, 1344 - i * 22, 6);
  if (big) for (let i = 0; i < 6; i++) dots += dia(292 + i * 23, 1342, 8.5) + dia(303 + i * 23, 1322, 4.5);
  let knit = ""; if (big) for (let i = 0; i < 9; i++) { const y = 1310 + i * 13; knit += line([C([215, y]), C([350, y + 2]), C([480, y])]); }
  const cloth = strap([[392, 1424], [398, 1480], [420, 1538]].map(B), 22) + strap([[446, 1424], [452, 1480], [470, 1540]].map(B), 18, M.bridle) + [[396, 1452], [400, 1484], [410, 1514]].map((p) => stud(B(p))).join("")
    + `<path d="${poly(outer)}" fill="${M.gold}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round" paint-order="stroke"/><path d="${poly([outer[2], outer[3], outer[4], outer[5], outer[6], outer[7], ...[[452, 1420], [380, 1425], [280, 1423], [196, 1417]].map(C)])}" fill="${M.goldD}" opacity="0.55"/>` + band(bandL, 30 * s, s) + band(bandB, 30 * s, s) + band(bandR, 30 * s, s)
    + `<path d="${poly(inner)}" fill="${M.black}" stroke="${E.ink}" stroke-width="${f1(w * 0.7)}" stroke-linejoin="round"/><path d="${dots}" fill="${M.gold}"/>` + (knit ? `<path d="${knit}" stroke="${E.ink}" stroke-width="3" opacity="0.28" fill="none"/>` : "")
    + `<path d="${sp([[216, 1296], [234, 1266], [280, 1272], [360, 1282], [440, 1268], [476, 1232], [500, 1240], [500, 1284], [400, 1312], [290, 1312]].map(B))}" fill="${M.bridle}" stroke="${E.ink}" stroke-width="${f1(w)}"/>`;
  const upB = [[590, 1250], [650, 1272], [722, 1304], [800, 1362]].map(N), loB = [[562, 1284], [634, 1298], [706, 1338], [768, 1398]].map(N), tipB = [[766, 1400], [790, 1376], [806, 1348]].map(N);
  const cut = (P, wd) => `<path d="${line(P)}" fill="none" stroke="${E.ink}" stroke-width="${f1(wd * s + w * 1.7)}" stroke-linejoin="round"/>`, chest = cut(upB, 34) + `<path d="${sp(upB, false)}" fill="none" stroke="${M.black}" stroke-width="${f1(34 * s)}"/>` + [[618, 1262], [664, 1279], [712, 1302], [758, 1334]].map((p) => stud(N(p), 4.6)).join("") + cut(loB, 36) + cut(tipB, 30) + `<path d="${line(tipB)}" stroke="${M.goldD}" stroke-width="${f1(30 * s)}" fill="none"/><path d="${sp(loB, false)}" fill="none" stroke="${M.gold}" stroke-width="${f1(36 * s)}" stroke-linejoin="round"/>` + band(Array.from({ length: 9 }, (_, i) => spline(loB, i / 8)), 32 * s, s) + band(tipB, 24 * s, s, { gap: 0.9 });
  const mass = (P, X) => sp(P.map(X), true, 0.5), tail = locks(tailP, s, w, { step: 40, mass: standing ? "" : mass([[160, 1284], [60, 1230], [0, 1240], [-60, 1330], [-70, 1450], [-20, 1520], [20, 1440], [70, 1340], [140, 1300]], B) });
  let sw = ""; if (big || st.stirrup) { const a = standing ? 0 : 5 * Math.sin(TAU * (ph - 0.5)), X = (p) => B(rot(p, [398, 1380], a)); sw = strap([[398, 1360], [396, 1430], [398, 1494]].map(X), 13, M.bridle) + `<path d="${sp([[398, 1492], [374, 1512], [366, 1546], [398, 1552], [430, 1546], [422, 1512]].map(X), true, 0.5)}" fill="none" stroke="${E.ink}" stroke-width="${f1(17 * s)}"/><path d="${sp([[398, 1492], [374, 1512], [366, 1546], [398, 1552], [430, 1546], [422, 1512]].map(X), true, 0.5)}" fill="none" stroke="${M.silverD}" stroke-width="${f1(8 * s)}"/>`; }
  const wind = standing ? 0 : leap ? -5 : -2.2, wst = { t, k: Math.max(k * 0.85, 60), wind, ground: big ? undefined : S([0, gy])[1], seed: 5 };
  let back = tail.svg + fL.a + fL.b + `<path d="${bodyD}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>` + nL.a + coat + nL.b + folds + cloth + chest + sw;
  if (wet) back += (small ? "" : icicles([[330, 1512], [390, 1527]].map(B), { k, seed: 4, len: 0.26, every: 0.13 }) + icicles([[480, 1536], [545, 1537]].map(B), { k, seed: 8, len: 0.24, every: 0.13 })) + drips((T) => [...(standing ? [[40, 1700]] : [[-10, 1500], [90, 1430]]), [420, 1540], [640, 1525], [240, 1512]].map((p) => S(TB(p, pose(T)))), wst);
  if (leap && st.spray !== 0) back = spray(S([190 - 120, GY]), (u - 0.26) * 1.2, k, 3) + spray(S([720 + 170, GY]), (u - 0.73) * 1.2, k, 6) + back;
  if (big) { const f = locks(maneP.slice(4, 8), s, w, { step: 34 }); return ret(back, f.svg); }

  // ---- mane + head
  const mane = locks(maneP, s, w, { mass: standing ? mass([[930, 990], [820, 1020], [720, 1090], [640, 1190], [600, 1290], [640, 1340], [700, 1310], [780, 1240], [860, 1120]], N) : mass([[950, 985], [880, 935], [800, 935], [700, 990], [600, 1020], [510, 1050], [440, 1110], [440, 1190], [540, 1200], [600, 1200], [700, 1140], [820, 1050], [930, 1004]], N) }), fore = locks(foreP, s, w, { step: 30 });
  const hid = DR.uid("fh"), [lx, ly] = st.look ?? [0, 0], blink = st.blink ?? (() => { const b = Math.floor(t / 2.7), q = t - b * 2.7 - 0.6 - 1.4 * hash(b + 3); return q > 0 && q < 0.2 ? Math.sin(Math.PI * q / 0.2) : 0; })(), e = ear(0), e2 = ear(1);
  const Hp = (P, o = true, tn = 0.5) => sp(P.map(H), o, tn), bs = (P, wd, c = M.blackD) => `<path d="${Hp(P, false)}" fill="none" stroke="${E.ink}" stroke-width="${f1((wd + 11) * s)}" stroke-linejoin="round"/><path d="${Hp(P, false)}" fill="none" stroke="${c}" stroke-width="${f1(wd * s)}" stroke-linejoin="round"/>`;
  const px = 992 + lx * 5 * fl, py = 1067 + ly * 5, eye = `<path d="${Hp([[971, 1052], [990, 1050], [1005, 1060], [1012, 1088], [996, 1084], [984, 1077]], true, 0.35)}" fill="${E.white}" stroke="${E.ink}" stroke-width="${f1(6 * s)}" stroke-linejoin="round"/><path d="${Hp([[px - 13, py - 6], [px, py - 14], [px + 13, py - 7], [px + 13, py + 7], [px + 2, py + 14], [px - 11, py + 8]], true, 0.55)}" fill="${E.pupil}"/>${`<circle cx="${f1(H([px - 4, py - 5])[0])}" cy="${f1(H([px - 4, py - 5])[1])}" r="${f1(3.4 * s)}" fill="${M.maneD}"/>`}<path d="${Hp([[966, 1050], [990, 1046], [1007, 1057], [1015, 1090]], false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(8 * s)}" stroke-linecap="round"/>` + (blink > 0.05 ? `<path d="${Hp([[966, 1046], [990, 1043], [1010, 1056], [1015, 1088], [lerp(1006, 998, blink), lerp(1064, 1086, blink)], [lerp(990, 984, blink), lerp(1052, 1078, blink)]], true, 0.4)}" fill="${M.horseD}" stroke="${E.ink}" stroke-width="${f1(4 * s)}"/>` : "");
  const head = `<path d="${sp(EAR.map(e2), true, 0.3)}" fill="${farC}" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/><path d="${headD}" fill="${M.horse}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/><clipPath id="${hid}"><path d="${headD}"/></clipPath><g clip-path="url(#${hid})">` + shape([[870, 1090], [900, 1100], [935, 1150], [975, 1185], [1000, 1225], [1040, 1275], [960, 1290], [860, 1170]], M.horseD, 0.6, H) + shape([[1000, 1000], [1034, 1040], [1052, 1100], [1072, 1180], [1040, 1160], [1024, 1100], [1004, 1040]], M.horseL, 0.36, H) + shape([[925, 1075], [955, 1090], [972, 1130], [950, 1140], [922, 1110]], M.horseL, 0.2, H) + `</g>`
    + `<path d="${Hp([[1004, 1222], [1008, 1244], [1024, 1262]], false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.85)}" stroke-linecap="round"/><path d="${Hp([[1054, 1208], [1056, 1224], [1044, 1240], [1043, 1224]], true, 0.5)}" fill="${E.ink}"/>` + eye
    + bs([[918, 1052], [896, 1090], [889, 1136]], 7) + bs([[918, 1006], [926, 1036]], 13) + bs([[934, 1052], [962, 1110], [994, 1180]], 15) + bs([[1006, 1184], [1034, 1167], [1068, 1158]], 13) + bs([[936, 1034], [966, 1024], [998, 1012]], 11, M.fur) + `<circle cx="${f1(H([928, 1039])[0])}" cy="${f1(H([928, 1039])[1])}" r="${f1(9 * s)}" fill="${M.fur}" stroke="${E.ink}" stroke-width="${f1(5 * s)}"/>` + stud(H([961, 1116]), 4.6)
    + `<circle cx="${f1(at.ring?.[0] ?? H([998, 1195])[0])}" cy="${f1(H([998, 1195])[1])}" r="${f1(12.5 * s)}" fill="${M.horseD}" stroke="${E.ink}" stroke-width="${f1(15 * s)}"/><circle cx="${f1(H([998, 1195])[0])}" cy="${f1(H([998, 1195])[1])}" r="${f1(12.5 * s)}" fill="none" stroke="${M.fur}" stroke-width="${f1(6.5 * s)}"/>`
    + `<path d="${sp(EAR.map(e), true, 0.3)}" fill="${M.horse}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round" paint-order="stroke"/><path d="${sp([[972, 1000], [980, 976], [1006, 950], [999, 974], [986, 994]].map(e), true, 0.4)}" fill="${E.ink}"/>`;
  let rein = ""; if (st.rein !== null) { const a = H([992, 1200]), b = st.rein ?? N([690, 1130]), sag = st.rein ? 0.1 * k : 0.34 * k, c = [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) + sag], P = [a, mid(mid(a, c), mid(c, b)), b], d = sp([a, mid(mid(a, c), c, 0.3), mid(mid(a, c), mid(c, b)), mid(c, mid(c, b), 0.7), b], false); rein = `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(17 * s)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${M.bridle}" stroke-width="${f1(7.5 * s)}"/>`; }
  // breath: one puff a stride, blown back along the cheek
  let steam = ""; if (st.steam !== 0) { const per = standing ? 2.6 : STRIDE, life = standing ? 1.7 : 0.8, n0 = Math.floor((t - 0.05) / per); for (let i = 0; i <= Math.ceil(life / per); i++) { const a = t - 0.05 - (n0 - i) * per, v = a / life; if (v <= 0 || v >= 1) continue; const [X, Y] = S(TH([1058, 1232], pose(t - a))), r = k * (0.06 + 0.24 * Math.sqrt(v)), x = X + fl * k * (standing ? 0.5 * v : 0.12 * Math.sin(Math.PI * Math.min(1, v * 2)) - 2 * v * v), y = Y + k * (standing ? 0.12 * v - 0.2 * v * v : 0.05 - 0.34 * v), Pt = Array.from({ length: 9 }, (_, j) => { const an = j / 9 * TAU, q = 1 + 0.34 * (hash(j * 3.1 + n0 - i) - 0.5); return [x + Math.cos(an) * r * q * (standing ? 1.1 : 1.5), y + Math.sin(an) * r * q * 0.7]; }); steam += `<path d="${sp(Pt)}" fill="${E.breath}" opacity="${(0.34 * sm(0, 0.12, v) * (1 - v) ** 1.2).toFixed(2)}"/>`; } }
  const wetF = wet ? drips((T) => { const q = pose(T); return [...(standing ? [[690, 1405], [738, 1425], [808, 1305]] : [[500, 1322], [645, 1235], [716, 1220], [806, 1140], [304, 1260]]).map((p) => S(TN(p, q))), S(TH([890, 1150], q)), S(TH([985, 1215], q))]; }, { ...wst, seed: 9 }) : "";
  return ret(back, rein + mane.svg + head + fore.svg + wetF + steam);
}
// water and ice thrown up at a place, a = s since the hoof
function spray([x, y], a, k, seed) {
  if (a <= 0 || a > 0.62) return ""; let s = ""; const v = a / 0.62;
  for (let i = 0; i < 9; i++) { const q = i / 8 * 2 - 1, L = k * (0.5 + 0.6 * hash(seed + i)) * (1 - 0.45 * Math.abs(q)) * Math.sin(Math.PI * Math.min(1, v * 1.15 + 0.12)), bx = x + q * k * 0.55 * (0.6 + v), tx = bx + q * L * 0.9 - k * 0.1, ty = y - L, wd = k * 0.07 * (1 - v * 0.7); s += `<path d="M${f1(bx - wd)},${f1(y)}Q${f1(bx + q * L * 0.2)},${f1(y - L * 0.5)} ${f1(tx)},${f1(ty)}Q${f1(bx + q * L * 0.5 + wd)},${f1(y - L * 0.4)} ${f1(bx + wd)},${f1(y)}Z" fill="${i % 3 ? M.run : M.runL}"/>`; }
  for (let i = 0; i < 10; i++) { const vx = (hash(seed + i * 3) * 2 - 1.15) * 3.4, vy = 4 + 4 * hash(seed + i * 5), X = x + vx * k * a, Y = y - k * (vy * a - 12 * a * a), r = k * 0.05 * (0.6 + hash(i + seed)); if (Y > y) continue; s += i % 2 ? `<path d="${poly([[X - r, Y], [X, Y - r * 0.8], [X + r * 1.2, Y - r * 0.1], [X + r * 0.2, Y + r * 0.7]])}" fill="${M.iceL}" stroke="${E.ink}" stroke-width="${f1(k * 0.012)}"/>` : `<circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(r * 0.6)}" fill="${M.runL}"/>`; }
  return s;
}

// shot 9A, from the rider's place
function ears(st) {
  const k = st.k ?? 236, s = k / 236, t = st.t ?? 0, ph = clock(t, st.phase), r = rock(ph), dy = (r.dy * 1.5) * k, a0 = 1.4 * Math.sin(TAU * (ph * 0.5)), w = 0.034 * k, X = (p) => { const c = Math.cos(a0 * D), q = Math.sin(a0 * D); return [st.x + (p[0] * c - (p[1] - 500) * q) * s, st.y + (p[0] * q + (p[1] - 500) * c + 500) * s + dy * (1 - clamp(p[1] / 900) * 0.6)]; };
  const neck = [[-52, 20], [0, -8], [52, 20], [84, 90], [112, 200], [168, 380], [250, 580], [300, 780], [-300, 780], [-250, 580], [-168, 380], [-112, 200], [-84, 90]].map(X), flick = (sd) => 5 * Math.sin(TAU * (ph - 0.25) + sd * 0.7) + Math.max(0, Math.sin(t * 2.3 + sd * 2)) ** 12 * 16 * sd;
  const earP = (sd) => { const a = (flick(sd) + 7 * sd) * D, c = Math.cos(a), q = Math.sin(a), R = (p) => { const x = p[0] * sd, y = p[1]; return X([sd * 62 + (x * c - y * q), 48 + (x * q + y * c)]); }, O = [[-38, 14], [-44, -44], [-30, -112], [6, -176], [22, -186], [34, -160], [48, -100], [52, -36], [38, 20]].map(R); return `<path d="${sp(O, true, 0.5)}" fill="${M.horse}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" paint-order="stroke" stroke-linejoin="round"/><path d="${sp([[14, -160], [36, -112], [44, -40], [32, 10], [16, -40], [14, -100]].map(R))}" fill="${M.horseD}" opacity="0.7"/><path d="${sp([[-28, -36], [-18, -100], [6, -154], [-2, -90], [-12, -30]].map(R))}" fill="${M.horseL}" opacity="0.45"/><path d="${line([[6, -120], [0, -60]].map(R))}" stroke="${M.horseD}" stroke-width="${f1(5 * s)}" stroke-linecap="round"/>`; };
  const mk = (L, n = 9) => L.map(([W, ...P], i) => { const Q = []; for (let j = 0; j <= n; j++) { const v = j / n, p = spline(P, v), g = (15 * Math.sin(TAU * (ph - 0.9 * v) + i * 1.3) + 8 * Math.sin(TAU * 0.55 * t - v * 2 + i)) * v ** 1.3, lag = (rock(ph - 0.35 * v).dy - r.dy) * 1.5 * 236; Q.push(X([p[0] + g, p[1] + lag + g * 0.35])); } return [W, Q]; });
  const L = []; for (let i = 0; i < 6; i++) { const y = 470 - i * 88, z = 1 + 0.5 * (y / 470); for (const sd of [-1, 1]) L.push([(58 + 14 * hash(i + sd)) * z, [sd * 4, y], [sd * 70 * z, y + 30], [sd * (120 + 20 * hash(i * 3 + sd)) * z, y + 120 * z], [sd * (150 + 40 * hash(i + 4 * sd)) * z, y + 230 * z], [sd * (212 + 50 * hash(i * 5 + sd)) * z, y + 330 * z]]); }
  const FL = [[44, [0, 40], [-14, -20], [-44, -66], [-86, -84]], [48, [4, 40], [6, -30], [-10, -90], [-48, -124]], [40, [8, 40], [28, -22], [36, -70], [18, -112]], [54, [0, 10], [-12, 60], [-30, 130], [-62, 200]], [52, [6, 6], [20, 60], [34, 140], [58, 214]]];
  const body = `<path d="${sp(neck, true, 0.5)}" fill="${M.horse}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" paint-order="stroke"/><path d="${sp([[60, 40], [100, 200], [160, 380], [280, 700], [120, 760], [70, 400], [40, 160]].map(X))}" fill="${M.horseD}" opacity="0.6"/>`;
  const f = locks(mk(FL.slice(0, 3), 6), s, w, { step: 32 }), g = locks(mk(FL.slice(3), 6), s, w, { step: 32 }), m = locks(mk(L), s, w, { step: 40 }), band0 = `<path d="${sp([[-72, 72], [0, 52], [72, 72]].map(X), false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(26 * s)}"/><path d="${sp([[-72, 72], [0, 52], [72, 72]].map(X), false)}" fill="none" stroke="${M.bridle}" stroke-width="${f1(14 * s)}"/>`;
  const reinP = (sd) => { const d = sp([[sd * 92, 150], [sd * 170, 330], [sd * 190, 560], [sd * 120, 800]].map(X), false); return `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(20 * s)}"/><path d="${d}" fill="none" stroke="${M.bridle}" stroke-width="${f1(10 * s)}"/>`; };
  const back = f.svg + body + band0 + earP(-1) + earP(1) + m.svg + g.svg + reinP(-1) + reinP(1); return { back, front: "", svg: back, at: { earL: X([-90, -130]), earR: X([90, -130]), poll: X([0, 20]), dy } };
}
export function faxi(view, st) { if (view === "ears") return ears(st); if (!["side", "whole", "leap", "flank", "standing"].includes(view)) throw new Error(`faxi: no view "${view}"`); return horse(view, { ...(view === "flank" ? FLANK : {}), ...st }); }

// ---------- THE SPADE: worn wood, T grip, a wooden blade with an iron shoe, black wet earth, one grass root, two turns of rope
export function spade(st) {
  const len = st.len ?? 1050, s = len / 1050, t = st.t ?? 0, ph = clock(t, st.phase), sw = st.swing ?? 1, easy = len < 260;
  // it lies against the flank, is thrown off by the stride and knocks back: two unequal hops a stride
  const hop = (p) => { p = frac(p); return p < 0.6 ? Math.sin(Math.PI * p / 0.6) : 0.4 * Math.sin(Math.PI * (p - 0.6) / 0.4); }, a = (st.ang ?? 11) - sw * 2.6 * hop(ph - 0.1), jy = sw * 7 * Math.sin(TAU * (ph - 0.4)), c = Math.cos(a * D), q = Math.sin(a * D), T0 = [0, -45], X = ([x, y]) => { const dx = x - T0[0], dy = y - T0[1]; return [st.x + (T0[0] + dx * c - dy * q) * s, st.y + (T0[1] + dx * q + dy * c + jy) * s]; };
  const w = Math.max(easy ? 2 : 3.5, 9 * s), P = (pts, o = true, k = 0.5) => sp(pts.map(X), o, k), fill = (pts, f, o = "", k = 0.5) => `<path d="${P(pts, true, k)}" fill="${f}" ${o}/>`, stroke = (pts, col, wd, o = "") => `<path d="${P(pts, false)}" fill="none" stroke="${col}" stroke-width="${f1(wd * s)}" stroke-linecap="round" ${o}/>`;
  const shaft = [[-20, -500], [-23, -380], [-19, -240], [-22, -90], [-24, 60], [-30, 200], [-30, 260], [30, 260], [30, 200], [24, 60], [21, -90], [24, -240], [20, -380], [22, -500]], grip = [[-92, -522], [-84, -536], [-30, -530], [30, -534], [84, -538], [94, -520], [90, -492], [70, -484], [26, -488], [-28, -486], [-74, -484], [-92, -496]];
  const blade = [[-28, 176], [-70, 188], [-104, 210], [-112, 270], [-111, 380], [-104, 460], [-86, 512], [-40, 528], [20, 530], [74, 518], [100, 466], [110, 380], [112, 270], [104, 206], [68, 186], [28, 176]], iron = [[-116, 300], [-114, 390], [-107, 466], [-88, 518], [-40, 534], [20, 536], [76, 524], [104, 470], [114, 390], [116, 296], [88, 300], [84, 390], [70, 446], [44, 470], [0, 476], [-46, 470], [-74, 444], [-86, 390], [-88, 302]];
  const O = `stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"`, earth = [[-119, 372], [-92, 350], [-70, 372], [-40, 344], [-12, 376], [16, 402], [44, 380], [70, 420], [100, 410], [116, 430], [112, 480], [94, 524], [62, 548], [36, 540], [14, 566], [-16, 546], [-44, 556], [-80, 536], [-104, 500], [-118, 440]];
  let r = fill(shaft, M.wood, O, 0.5) + fill(blade, M.wood, O, 0.4) + fill(shaft.slice(0, 7).concat([[-4, 250], [-6, 60], [-5, -200], [-6, -500]]), M.woodL, `opacity="0.75"`) + fill(grip, M.wood, O, 0.4) + fill([[-84, -530], [0, -528], [84, -532], [80, -516], [0, -512], [-80, -514]], M.woodL, `opacity="0.8"`);
  if (easy) return `<g>${r}${fill(iron, M.iron)}${fill(earth, M.earthD, O)}</g>`;
  r += fill([[-24, 184], [-66, 196], [-98, 216], [-104, 300], [-60, 300], [-30, 260]], M.woodL, `opacity="0.55"`) + fill([[40, 190], [96, 214], [104, 320], [60, 400], [50, 280]], M.woodD, `opacity="0.7"`);
  for (const [x0, y0, x1, y1] of [[-8, -460, -12, -320], [9, -420, 6, -250], [-10, -250, -8, -130], [8, -190, 11, -80], [-12, 40, -9, 170], [6, 90, 10, 230], [-70, 220, -76, 330], [-46, 230, -50, 350], [70, 224, 74, 320], [44, 240, 50, 340], [-60, -508, -30, -506], [40, -512, 66, -510]]) r += stroke([[x0, y0], [(x0 + x1) / 2 + 3, (y0 + y1) / 2], [x1, y1]], M.woodD, 4.5);
  r += stroke([[-26, 200], [-14, 232], [0, 244], [14, 232], [26, 200]], M.woodD, 6) + fill([[-6, -396], [2, -404], [8, -392], [2, -382]], M.woodD);
  r += fill(iron, M.iron, `stroke="${E.ink}" stroke-width="${f1(w * 0.9)}"`, 0.4) + stroke([[-110, 306], [-106, 390], [-98, 460], [-80, 508]], M.ironL, 6) + [[-101, 330], [-98, 372], [101, 328], [98, 374]].map((p) => fill([[p[0] - 5, p[1]], [p[0], p[1] - 5], [p[0] + 5, p[1]], [p[0], p[1] + 5]], M.ironL)).join("");
  // the earth: black, wet, crumbs; a grass root with a few pale blades still on it
  r += fill(earth, M.earthD, O, 0.42) + fill([[-104, 400], [-84, 376], [-62, 396], [-38, 368], [-14, 398], [-30, 440], [-70, 452], [-100, 440]], M.earth) + fill([[30, 440], [66, 436], [100, 440], [92, 486], [54, 500], [26, 476]], M.earth) + stroke([[-96, 396], [-84, 384], [-70, 394]], M.runL, 5, `opacity="0.75"`) + stroke([[-44, 384], [-32, 374], [-22, 386]], M.runL, 5, `opacity="0.75"`) + stroke([[62, 444], [78, 440], [92, 448]], M.run, 5, `opacity="0.7"`);
  for (let i = 0; i < 9; i++) { const x = -90 + 190 * hash(i * 3 + 1), y = 420 + 100 * hash(i * 5 + 2), z = 5 + 6 * hash(i); r += fill([[x - z, y], [x, y - z * 0.8], [x + z, y - 1], [x + 1, y + z * 0.8]], i % 2 ? M.earthL : M.blackD); }
  const wv = (i) => 9 * Math.sin(TAU * (ph - 0.35) + i) * sw, rt = (d, i, wd = 5) => { const p = d.map((q2, j) => [q2[0] + wv(i) * (j / (d.length - 1)) ** 1.4, q2[1]]); return stroke(p, E.ink, wd + 6) + stroke(p, i > 3 ? M.herb : M.linenD, wd); };
  r += rt([[-52, 536], [-66, 572], [-58, 606], [-76, 640]], 0, 6) + rt([[-62, 566], [-92, 590], [-98, 622]], 1, 4) + rt([[-60, 590], [-40, 616], [-44, 650]], 2, 4) + rt([[-74, 604], [-90, 628]], 3, 3) + rt([[-86, 372], [-118, 344], [-146, 336], [-172, 352]], 4, 7) + rt([[-88, 366], [-112, 316], [-142, 290]], 5, 6) + rt([[-82, 364], [-90, 318], [-104, 280]], 6, 5);
  // the rope: two turns and two ends
  const turn = (y) => { const p = [[-38, y + 20], [-16, y + 14], [8, y], [36, y - 14]]; let z = stroke(p, E.ink, 40) + stroke(p, M.linenD, 25) + stroke(p.map(([x, v]) => [x, v - 5]), M.linen, 9); for (let i = 0; i < 5; i++) z += stroke([[-30 + i * 14, y + 24 - i * 7], [-22 + i * 14, y + 4 - i * 7]], M.woodD, 4); return z; };
  const endR = (i, d) => { const p = d.map((q2, j) => [q2[0] + wv(i + 2) * 1.3 * j / 3, q2[1]]); return stroke(p, E.ink, 27) + stroke(p, M.linenD, 14) + stroke(p.map(([x, y]) => [x - 2, y]), M.linen, 5); };
  r += endR(0, [[24, -40], [52, -10], [58, 40], [48, 86]]) + endR(1, [[20, -36], [34, 6], [30, 52], [38, 104]]) + turn(-78) + turn(-44) + fill([[10, -66], [34, -70], [46, -50], [36, -28], [12, -30], [2, -48]], M.linenD, `stroke="${E.ink}" stroke-width="${f1(w)}"`) + stroke([[16, -56], [30, -48], [36, -38]], M.linen, 7);
  return `<g>${r}</g>`;
}

// The Dullahan: HIS HORSE and the ride away (D1, 22 Dec 2026). A copy of Faxi's rig (Dark River), 1.24 x bigger against his riders, longer legs, black with a blue rim, mane and tail like smoke, plain dark saddle, brown bridle.
// ============================== USAGE ==============================
//   import { dulHorse, rideOff, runX, hoofStrikes, GO, STRIDE, SPEED, GROUND } from "./folklore/cast/dullahan-horse.mjs";   DU.resetIds(); DU.mood("yard") first. Pure functions.
//   x, y = the saddle where HE sits; hooves stand GROUND (4.17) hh under it. The horse reaches 3.4 hh behind it (tail in the gallop) and 5 hh before it, ears 2.4 hh above. k = px per hh of the people on it. flip = faces screen left.
//   r = rideOff({ x, y, k, t, go, gran: (seat) => svg, head: {...dulHead overrides}, flip })  ->  { back (horse), gran, rider (body, head on his knee, arm), front (rein, mane, horse's head), svg (all in this order), at }
//     gran gets seat = { x, y, k, lean }: K2's body: gran: (q) => { const b = granBody("ride", q); ... return svg; }. The mane blows over her chest, never over her face.
//     view: "stand" = he waits, reins loose, mane hangs (30, behind Grandma; without gran). view "whole" (default) = 31.
//   go = seconds since the horse begins to gather: < 0 stands, 0-.4 (12 f) haunches sink, front rises and goes, then the gallop (one stride = 14 f). 9 or left out = full gallop.
//   runX(go) = hh he has run: x += runX(go) * k (or move the world back by it). hoofStrikes(go0, go1) -> [{ t (on the go clock), leg, x (hh from st.x at that moment) }] for splashes and the mix.
//   h = dulHorse("stand" | "whole", { x, y, k, t, go, look, blink, rein: [x, y] | null (null = none, left out = loose on the neck) })  ->  { back, front, svg, at: { seat, gran, eye, muzzle, poll, withers, ring, tailRoot, hooves, ground (y), tilt } }
//   Mirror on the wet stones: draw svg again in <g transform="translate(0 2*ground) scale(1 -1)"> with its own resetIds-free call.
// Weight: horse 57 KB, rideOff without Grandma 180 KB at any k.
// ===================================================================
import * as DU from "../../legend-dul-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { dulBody, dulHead, path, shape, fill, ink, taper, f1 } from "./dullahan.mjs";
const { M, E, hash, clamp, lerp, mix } = DU, D = Math.PI / 180, TAU = Math.PI * 2;
// key px of the horse: 156 px = 1 hh (Faxi's drawing, 1.24 x bigger against his riders, 60 px longer legs). x, y = the saddle where HE sits
const U = 156, OX = 300, OY = 1288, GY = 1938;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, frac = (v) => v - Math.floor(v), mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const STRIDE = 14 / 30, GROUND = (GY - OY) / U, GO = 0.4;
const LAND = { hf: 0.8, hn: 0.04, ff: 0.24, fn: 0.42 }, STANCE = 0.24, PH0 = 0.62;   // PH0 = the gallop phase in which the gather lets go
export const SPEED = (345 / U) / (STANCE * STRIDE);
// how far (hh) he has run at `go` seconds after he starts to gather: the caller moves the world by it; a standing hoof keeps its fetlock still (the toe rolls in its last frame)
export const runX = (go) => { const a = 0.2, b = 0.5; if (go <= a) return 0; if (go >= b) return SPEED * (go - (a + b) / 2); const u = (go - a) / (b - a); return SPEED * (b - a) * (u ** 3 - u ** 4 / 2); };
export const hoofStrikes = (t0, t1) => { const o = []; for (let i = -1; i <= (t1 - GO) / STRIDE + 3; i++) for (const leg in LAND) { const t = GO + (i + LAND[leg] - PH0) * STRIDE; if (t >= Math.max(t0, GO * 0.9) && t < t1) o.push({ t, leg, x: ((leg[0] === "f" ? 680 + 175 : 190 + 170) - OX) / U }); } return o.sort((a, b) => a.t - b.t); };
function track(K, u) {
  const n = K.length; let i = n - 1; u = frac(u); while (i > 0 && K[i][0] > u) i--;
  const g = (j) => { const q = ((j % n) + n) % n, w = Math.floor(j / n); return [K[q][0] + w, ...K[q].slice(1)]; }, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), h = c[0] - b[0], v = (u - b[0]) / h, v2 = v * v, v3 = v2 * v;
  return b.slice(1).map((_, m) => { m++; const s1 = (c[m] - a[m]) / (c[0] - a[0]) * h, s2 = (d[m] - b[m]) / (d[0] - b[0]) * h; return (2 * v3 - 3 * v2 + 1) * b[m] + (v3 - 2 * v2 + v) * s1 + (3 * v2 - 2 * v3) * c[m] + (v3 - v2) * s2; });
}
// one stride of a hoof, 0 = it lands: [c, x from its root, fetlock height, pastern deg]
const FORE = [[0, 172, 94, 34], [0.12, 0, 90, 42], [0.24, -172, 104, 14], [0.35, -196, 190, -55], [0.49, -70, 272, -95], [0.64, 100, 282, -72], [0.78, 246, 236, -22], [0.9, 316, 150, 14]];
const HIND = [[0, 165, 92, 32], [0.12, 0, 90, 42], [0.24, -180, 106, 8], [0.31, -240, 128, -22], [0.42, -200, 222, -72], [0.52, -80, 256, -84], [0.62, 60, 245, -62], [0.76, 200, 190, -22], [0.89, 246, 125, 12]];
const STANDF = { fn: [6, 92, 42], ff: [84, 92, 42], hn: [-14, 92, 42], hf: [40, 92, 42] };
const BODY = [[960, 1030], [900, 1010], [830, 1030], [750, 1085], [676, 1160], [606, 1230], [522, 1274], [430, 1290], [330, 1290], [250, 1278], [182, 1264], [118, 1288], [76, 1350], [68, 1420], [106, 1482], [190, 1506], [290, 1490], [370, 1506], [450, 1522], [540, 1526], [620, 1518], [700, 1505], [752, 1478], [790, 1425], [805, 1365], [812, 1312], [836, 1246], [866, 1188], [900, 1150], [950, 1100]];
const HEAD = [[948, 1002], [1000, 1000], [1026, 1032], [1046, 1082], [1058, 1132], [1070, 1176], [1077, 1212], [1068, 1244], [1048, 1267], [1022, 1264], [1000, 1259], [982, 1246], [974, 1224], [972, 1204], [958, 1182], [930, 1168], [905, 1154], [889, 1132], [880, 1092], [888, 1056], [910, 1022]];
// smoke: [width, in the gallop, standing], back to front
const MANE = [
  [48, [[770, 1095], [712, 1132], [668, 1178], [630, 1196], [588, 1186], [548, 1206]], [[770, 1095], [710, 1140], [668, 1210], [650, 1285], [652, 1350], [634, 1400]]],
  [54, [[820, 1060], [750, 1086], [700, 1130], [650, 1152], [600, 1140], [548, 1158]], [[820, 1060], [755, 1105], [712, 1180], [696, 1260], [698, 1330], [678, 1385]]],
  [58, [[860, 1030], [786, 1044], [730, 1086], [674, 1108], [618, 1092], [560, 1108]], [[860, 1030], [795, 1075], [755, 1150], [738, 1230], [742, 1300], [722, 1360]]],
  [60, [[895, 1005], [820, 1006], [756, 1040], [696, 1058], [636, 1036], [580, 1046]], [[895, 1005], [830, 1045], [792, 1120], [778, 1200], [784, 1270], [766, 1330]]],
  [58, [[925, 990], [850, 972], [782, 992], [718, 1004], [656, 976], [600, 980]], [[925, 990], [868, 1015], [830, 1085], [815, 1160], [822, 1225], [806, 1290]]],
  [52, [[945, 975], [876, 940], [806, 946], [744, 954], [688, 922], [636, 918]], [[945, 975], [895, 990], [862, 1050], [850, 1120], [856, 1180], [842, 1240]]],
  [42, [[960, 965], [906, 916], [846, 904], [790, 908], [742, 880], [700, 866]], [[960, 965], [920, 960], [890, 1010], [880, 1080], [890, 1140], [880, 1190]]]];
const FORELOCK = [[34, [[996, 986], [1016, 990], [1034, 1016], [1040, 1050], [1036, 1090]], [[996, 986], [1022, 1002], [1042, 1036], [1050, 1070], [1046, 1108]]], [26, [[990, 984], [1000, 996], [1010, 1022], [1010, 1052], [1000, 1080]], [[990, 984], [1006, 1004], [1020, 1032], [1026, 1062], [1020, 1094]]]];
const TAIL = [
  [44, [[165, 1282], [80, 1230], [-20, 1226], [-108, 1268], [-190, 1258], [-262, 1282]], [[165, 1285], [82, 1290], [36, 1360], [20, 1470], [24, 1570], [-4, 1660]]],
  [66, [[172, 1288], [88, 1258], [0, 1282], [-88, 1342], [-172, 1342], [-262, 1392]], [[172, 1290], [100, 1296], [60, 1370], [50, 1480], [60, 1590], [30, 1700]]],
  [70, [[168, 1300], [80, 1298], [2, 1356], [-78, 1434], [-168, 1454], [-250, 1524]], [[168, 1300], [112, 1320], [80, 1410], [76, 1520], [84, 1640], [64, 1760]]],
  [58, [[172, 1312], [98, 1344], [42, 1426], [-26, 1514], [-104, 1552], [-160, 1632]], [[172, 1310], [130, 1350], [108, 1440], [108, 1550], [112, 1650], [100, 1740]]]];
function spline(P, u) { const n = P.length - 1, q = clamp(u) * n, i = Math.min(n - 1, Math.floor(q)), v = q - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * v + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * v * v + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * v * v * v)); }
function ik(a, b, l1, l2, side) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const max = (l1 + l2) * 0.985, st = d > max ? d / max : 1; l1 *= st; l2 *= st; d = Math.max(d, Math.abs(l1 - l2) * 1.05 + 1); const q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)); return [a[0] + dx / d * q + dy / d * h * side, a[1] + dy / d * q - dx / d * h * side]; }
function leg(kind, far, foot, T, gy, st) {
  const fore = kind === "f", rx = fore ? 680 - (far ? 34 : 0) : 190 + (far ? 34 : 0), [dx, h, P0] = foot, P = P0 < 0 ? P0 * 0.74 : P0, F = [rx + dx, gy + (far ? -10 : 0) - h];
  const top = T(fore ? [676 + dx * 0.05 - (far ? 40 : 0), 1392] : [186 + (far ? 24 : 0), 1392]), root = T(fore ? [668 + dx * 0.26 - (far ? 34 : 0), 1462 - Math.abs(dx) * 0.03] : [rx + 58 * st + dx * 0.2, 1476]);
  const J = fore ? ik(root, F, 218, 176, 1) : ik(root, F, 216, 216, -1), r = (42 - P) * D, c = Math.cos(r), s = Math.sin(r), H = (x, y) => [F[0] + x * c - y * s, F[1] + x * s + y * c], m = far ? 0.9 : 1;
  const C = fore ? [[top, 62, 66], [root, 54, 58], [mid(root, J, 0.55), 39, 42], [J, 33, 38], [mid(J, F, 0.5), 25, 26], [F, 32, 29], [H(24, 32), 31, 30]] : [[top, 92, 92], [mid(top, root, 0.55), 96, 84], [root, 74, 68], [mid(root, J, 0.58), 45, 43], [J, 40, 32], [mid(J, F, 0.5), 27, 27], [F, 33, 30], [H(24, 32), 32, 30]];
  const off = (i, v) => { const a = C[Math.max(0, i - 1)][0], b = C[Math.min(C.length - 1, i + 1)][0], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = v < 0 ? C[i][1] : C[i][2]; return [C[i][0][0] + (b[1] - a[1]) / l * q * v * m, C[i][0][1] - (b[0] - a[0]) / l * q * v * m]; };
  const n = C.length; return { out: [...C.map((_, i) => off(i, 1)), ...C.map((_, i) => off(n - 1 - i, -1))], hoof: [H(-2, 30), H(30, 26), H(58, 32), H(78, 60), H(100, 90, 1), H(52, 93), H(4, 91), H(-5, 62)], off, n, J, F, root, H };
}

export function dulHorse(view, st) {
  if (view !== "stand" && view !== "whole") throw new Error(`dulHorse: no view "${view}" (have stand, whole)`);
  const k = st.k, s = k / U, t = st.t ?? 0, go = view === "stand" ? -1 : st.go ?? 9, G0 = sm(0.02, GO, go), S0 = 1 - G0, w = Math.max(Math.min(3.2, 0.045 * k), 0.026 * k), fl = st.flip ? -1 : 1, small = k < 90;
  // gather: haunches sink, front rises; then he lets go into the stride whose phase waits at PH0
  const pose = (T) => {
    const g = go - (t - T), a = sm(0.02, GO, g), b = 1 - a, p = PH0 + (g - GO) / STRIDE, q = Math.sin(Math.PI * clamp(g / GO)) * (g > 0 && g < GO ? 1 : 0);
    const br = 0.008 * Math.sin(TAU * T / 3.4), ro = { dy: -0.062 * Math.cos(TAU * (p - 0.85)) - 0.01 * Math.cos(TAU * 2 * (p - 0.1)), tilt: 1.9 * Math.sin(TAU * (p - 0.25)) };
    return { dy: b * br + a * ro.dy + 0.11 * q, tilt: a * ro.tilt - 8.5 * q, neck: b * (-13 + 1.6 * Math.sin(T * 0.8) + 0.8 * Math.sin(T * 0.37 + 1)) + a * (4 + 2.4 * Math.sin(TAU * (p - 0.42))) - 7 * q, nod: b * (5 + 1.4 * Math.sin(T * 0.8 - 0.6)) + a * 1.6 * Math.sin(TAU * (p - 0.55)), p };
  };
  const now = pose(t), rot = ([x, y], [cx, cy], a) => { const c = Math.cos(a * D), q = Math.sin(a * D); return [cx + (x - cx) * c - (y - cy) * q, cy + (x - cx) * q + (y - cy) * c]; }, nw = (p) => sm(60, 330, ((p[0] - 640) - (p[1] - 1350)) * 0.7071);
  const TB = (p, q = now) => { const r = rot(p, [330, 1420], q.tilt); return [r[0], r[1] + q.dy * U]; }, TN = (p, q = now, m = nw(p)) => TB(m > 0 ? rot(p, [610, 1340], q.neck * m) : p, q), TH = (p, q = now) => TN(rot(p, [925, 1070], q.nod), q, 1);
  const S = ([x, y, c]) => [st.x + (x - OX) * s * fl, st.y + (y - OY) * s, ...(c ? [1] : [])], B = (p) => S(TB(p)), N = (p) => S(TN(p)), H = (p) => S(TH(p));
  const L = {}; for (const id of ["ff", "hf", "fn", "hn"]) { const c0 = frac(now.p - LAND[id]), gal = track(id[0] === "f" ? FORE : HIND, c0), a = sm(id[0] === "f" ? 0.02 : 0.16, id[0] === "f" ? 0.32 : GO + 0.04, go), foot = STANDF[id].map((v, i) => lerp(v, gal[i], a)); if (c0 < STANCE && a > 0.99) foot[0] = lerp(id[0] === "f" ? 172 : 165, id[0] === "f" ? -173 : -180, c0 / STANCE); L[id] = leg(id[0], id[1] === "f", foot, TB, GY, 1 - a);
    const g = L[id]; logLeg({ owner: `horse.${id}`, fig: "horse", creature: true, hip: S(g.root), knee: S(g.J), ankle: S(g.F), heel: S(g.H(6, 91)), toe: S(g.H(97, 90)), k: 1, headH: k, fwd: [fl, 0], planted: a < 0.02 || (go > GO && frac(now.p - LAND[id]) < STANCE) }); }
  const bodyD = path(BODY.map(N)), headD = path(HEAD.map(H)), rimC = M.horseL, HC = M.horse, farC = mix(M.horse, M.horseD, 0.65), hoofC = mix(M.horseD, M.stone, 0.62);
  const edge = (d) => `<path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 3)}" stroke-linejoin="round"/>`, rim = (d, m = 1) => `<path d="${d}" fill="none" stroke="${rimC}" stroke-width="${f1(w * 1.8 * m)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  // ---- hair like smoke: wide locks, long S waves that run to the tips, darker outside, a lighter breath inside
  const hair = (A, kind, amp) => A.map(([W0, P1, P0], i) => { const n = small ? 8 : 12, Q = [], root = kind === "tail" ? 0 : nw(P1[0]); for (let j = 0; j <= n; j++) { const v = j / n, T = t - 0.2 * v, q = v === 0 ? now : pose(T), a = spline(P0, v), b = spline(P1, v), f = sm(0.02, 1, go - 0.12 * v > 0 ? clamp((go - 0.1 * v) / 0.5) : 0), p = mid(a, b, f), e = spline(f > 0.5 ? P1 : P0, Math.min(1, v + 0.06)), z = spline(f > 0.5 ? P1 : P0, Math.max(0, v - 0.06)), l = Math.hypot(e[0] - z[0], e[1] - z[1]) || 1, c = kind === "fore" ? TH(p, q) : TN(p, q, root * (1 - 0.4 * v));
      const g = (lerp(9 * Math.sin(TAU * 0.33 * t - v * 2.6 + i * 0.7), 26 * Math.sin(TAU * (t / STRIDE * 0.86 - 1.05 * v) + i * 0.8) + 8 * Math.sin(TAU * 0.6 * t - v * 2 + i * 2.1), f)) * v ** 1.3 * amp; Q.push(S([c[0] - (e[1] - z[1]) / l * g, c[1] + (e[0] - z[0]) / l * g])); }
    return [W0, Q, i]; });
  const lock = ([W0, Q, i], z = 1) => { const n = Q.length - 1, hw = (u) => W0 * s / 2 * z * (0.5 + 0.5 * sm(0, 0.35, u)) * (1 - sm(0.35, 1.02, u) * 0.96), side = (m, sh = 0) => { const A = [], R = []; for (let j = 0; j <= n; j++) { const a = Q[Math.max(0, j - 1)], b = Q[Math.min(n, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = hw(j / n), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; A.push([Q[j][0] + nx * h * (sh + m), Q[j][1] + ny * h * (sh + m)]); R.push([Q[j][0] + nx * h * (sh - m), Q[j][1] + ny * h * (sh - m)]); } return path([...A.slice(0, n), [...Q[n], 1], ...R.slice(0, n).reverse()]); };
    return { d: side(1), svg: fill(side(1), i % 2 ? M.mane : mix(M.mane, M.maneD, 0.45)) + fill(side(0.4, 0.5), i % 2 ? M.maneD : M.maneDD, 0.85) + fill(side(0.12, -0.42), mix(M.mane, rimC, 0.6), 0.8) }; };
  const bunch = (A) => { const o = A.map((q) => lock(q)); return `<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="round">${o.map((q) => `<path d="${q.d}"/>`).join("")}</g>` + o.map((q) => q.svg).join(""); };
  const wisps = (A, op) => A.map(([W0, Q, i]) => { const P = Q.map((p, j) => { const v = j / (Q.length - 1); return [p[0] - fl * k * 0.42 * v * v * (0.4 + G0), p[1] - k * (0.16 + 0.1 * hash(i)) * v]; }); return fill(lock([W0 * 0.8, P, i]).d, M.mane, op); }).join("");
  const mane = hair(MANE, "mane", 1), tail = hair(TAIL, "tail", 1.25), fore = hair(FORELOCK, "fore", 0.5);
  // ---- legs, body
  const legs = (ids, far) => { const D1 = ids.map((id) => [L[id], path(L[id].out.map(S)), path(L[id].hoof.map(S))]); return { a: D1.map(([, l, h]) => edge(l + h) + rim(l)).join(""), b: D1.map(([g, l, h]) => { const O = (i, v) => S(g.off(i, v)), m = g.n, cl = DU.uid("h"); return fill(l, far ? farC : HC) + (far ? "" : fill(path([O(2, -0.95), O(3, -0.95), O(m - 3, -0.95), O(m - 2, -0.9), O(m - 2, -0.2), O(m - 3, -0.3), O(3, -0.25), O(2, -0.2)]), M.horseD, 0.75) + fill(path([O(2, 0.78), O(3, 0.82), O(m - 4, 0.8), O(m - 4, 0.45), O(3, 0.5)]), M.horseL, 0.2)) + `<clipPath id="${cl}"><path d="${h}"/></clipPath>` + fill(h, hoofC) + `<g clip-path="url(#${cl})">${fill(path([S(g.H(-8, 70)), S(g.H(60, 74)), S(g.H(110, 70)), S(g.H(110, 100)), S(g.H(-8, 100))]), M.horseD, 0.45)}</g>` + ink(h, w * 0.7); }).join("") }; };
  const fL = legs(["hf", "ff"], true), nL = legs(["hn", "fn"], false), cid = DU.uid("hb"), pat = (P, c, a, X = N) => fill(path(P.map(X)), c, a);
  const coat = `<clipPath id="${cid}"><path d="${bodyD}"/></clipPath>` + fill(bodyD, HC) + `<g clip-path="url(#${cid})">` + pat([[60, 1500], [200, 1474], [330, 1470], [470, 1486], [640, 1476], [760, 1430], [820, 1470], [700, 1560], [300, 1570], [60, 1560]], M.horseD, 0.85) + pat([[590, 1250], [640, 1290], [720, 1240], [800, 1160], [850, 1100], [920, 1050], [900, 980], [760, 1040], [620, 1180]], M.horseD, 0.6)
    + pat([[116, 1302], [180, 1284], [232, 1300], [224, 1344], [176, 1390], [120, 1420], [92, 1392]], M.horseL, 0.24) + pat([[640, 1396], [720, 1412], [772, 1420], [748, 1462], [668, 1470], [612, 1444]], M.horseL, 0.15) + pat([[806, 1216], [842, 1180], [866, 1176], [832, 1256], [808, 1330], [790, 1300]], M.horseL, 0.24) + "</g>";
  const crease = (P, m = 1) => taper(P.map((p) => N(p)), w * m, { col: rimC, op: 0.75, a: 0.4, b: 0.5 }), folds = crease([[300, 1486], [262, 1452], [240, 1408]]) + crease([[598, 1430], [592, 1470], [606, 1500]]) + crease([[668, 1372], [712, 1396], [742, 1430]]);
  // plain dark saddle, girth, breast strap
  const sadC = mix(M.bridle, M.horseD, 0.62), strap = (P, wd, X = B, c = M.bridle) => { const d = path(P.map(X), false); return ink(d, wd * s + w * 1.3) + ink(d, wd * s, c); }, saddle = strap([[392, 1330], [400, 1430], [420, 1530]], 20, B, sadC) + shape([[196, 1296], [202, 1262], [240, 1262], [300, 1284], [400, 1286], [470, 1270], [512, 1240], [536, 1250], [530, 1296], [488, 1330], [462, 1392], [400, 1404], [290, 1398], [226, 1376]].map(B), sadC, fill(path([[202, 1264], [240, 1262], [300, 1286], [400, 1288], [470, 1272], [514, 1242], [500, 1272], [440, 1302], [300, 1304], [216, 1284]].map(B)), mix(sadC, M.horseL, 0.35), 0.7), w), breast = strap([[520, 1290], [620, 1310], [712, 1350], [790, 1392]], 17, N);
  const back = wisps(tail, 0.28) + bunch(tail) + fL.a + fL.b + edge(bodyD) + rim(bodyD) + nL.a + coat + nL.b + folds + breast + saddle;
  // ---- head
  const hid = DU.uid("hh"), [lx, ly] = st.look ?? [0, 0], blink = st.blink ?? (() => { const b = Math.floor(t / 2.7), q = t - b * 2.7 - 0.6 - 1.4 * hash(b + 3); return q > 0 && q < 0.2 ? Math.sin(Math.PI * q / 0.2) : 0; })(), Hp = (P, c = true) => path(P.map(H), c);
  const EAR = [[940, 1006], [952, 976], [984, 944], [1022, 912, 1], [1024, 954], [1012, 984], [1000, 1004]], ear = (sd) => { const fk = Math.max(0, Math.sin(t * 1.9 + sd * 2)) ** 14 * 14, a = -24 * S0 + (-16 + 4 * Math.sin(TAU * (now.p - 0.3))) * G0 + fk + sd * 9; return (p) => [...H(rot([p[0] + sd * 22, p[1] + sd * 4], [972, 1000], a)), ...(p[2] ? [1] : [])]; }, e1 = path(EAR.map(ear(0))), e2 = path(EAR.map(ear(1)));
  const eye = shape([[970, 1058, 1], [986, 1048], [1003, 1056], [1010, 1080, 1], [992, 1080]].map((p) => [...H(p), ...(p[2] ? [1] : [])]), mix(E.eye, M.horseL, 0.18), fill(path(Array.from({ length: 8 }, (_, i) => H([993 + lx * 5 * fl + 9 * Math.cos(i / 8 * TAU), 1064 + ly * 4 + 11 * Math.sin(i / 8 * TAU)]))), E.pupil), w * 0.8) + (blink > 0.05 ? fill(path([[964, 1044], [990, 1040], [1012, 1054], [1014, 1082], [lerp(1004, 996, blink), lerp(1056, 1084, blink)], [lerp(986, 984, blink), lerp(1050, 1078, blink)]].map(H)), M.horseD) : "") + taper([[964, 1050], [986, 1042], [1006, 1052], [1015, 1084]].map(H), w * 1.1, { a: 0.3, b: 0.2 });
  const bs = (P, wd) => strap(P, wd, H), ring = H([998, 1195]), disc = (c, r) => path(Array.from({ length: 8 }, (_, i) => [c[0] + Math.cos(i / 8 * TAU) * r * s, c[1] + Math.sin(i / 8 * TAU) * r * s]));
  const head = edge(e2) + rim(e2, 0.8) + fill(e2, farC) + edge(headD) + rim(headD) + `<clipPath id="${hid}"><path d="${headD}"/></clipPath>` + fill(headD, HC) + `<g clip-path="url(#${hid})">` + pat([[870, 1090], [900, 1100], [935, 1150], [975, 1185], [1000, 1225], [1040, 1275], [960, 1290], [860, 1170]], M.horseD, 0.8, H) + pat([[1006, 1010], [1034, 1040], [1050, 1100], [1068, 1180], [1042, 1160], [1026, 1100], [1008, 1044]], M.horseL, 0.32, H) + pat([[925, 1075], [955, 1090], [970, 1130], [948, 1138], [922, 1110]], M.horseL, 0.2, H) + "</g>"
    + taper([[1004, 1222], [1008, 1244], [1026, 1260]].map(H), w, { b: 0.5, a: 0.02 }) + fill(Hp([[1054, 1208], [1057, 1224], [1045, 1240], [1043, 1224]]), E.ink) + eye + bs([[918, 1006], [926, 1040], [962, 1110], [994, 1186]], 13) + bs([[924, 1046], [902, 1096], [893, 1138]], 9) + bs([[1002, 1186], [1034, 1167], [1068, 1158]], 12) + bs([[930, 1036], [966, 1024], [1004, 1010]], 11)
    + shape(disc(ring, 15), M.goldD, fill(disc([ring[0], ring[1]], 8), M.horseD), w * 0.7, 0) + shape(disc(H([927, 1040]), 9), M.goldD, "", w * 0.6, 0), earN = edge(e1) + rim(e1, 0.8) + fill(e1, HC) + fill(path([[972, 998], [982, 974], [1008, 936], [1000, 970], [986, 994]].map(ear(0))), M.horseD);
  let rein = ""; if (st.rein !== null) { const a = H([996, 1204]), b = st.rein ?? N([640, 1246]), sag = (st.rein ? 0.16 : 0.42) * k, c = [lerp(a[0], b[0], 0.45), lerp(a[1], b[1], 0.45) + sag], d = path([a, mid(a, c, 0.6), c, mid(c, b, 0.5), b], false); rein = ink(d, 13 * s + w * 1.2) + ink(d, 9 * s, M.bridle); }
  const front = rein + wisps(mane, 0.26) + bunch(mane) + head + bunch(fore) + earN;
  const pt = (p, late = 0) => { const r = S(TB(p, pose(t - late))); return { x: r[0], y: r[1] }; }, tl = pose(t - 0.08);
  return { back, front, svg: back + front, at: { seat: { ...pt([300, 1284], 0.05), k, lean: tl.tilt * 0.7 * fl }, gran: { ...pt([522, 1262], 0.07), k, lean: tl.tilt * 0.6 * fl }, eye: H([992, 1064]), muzzle: H([1060, 1240]), poll: H([955, 990]), withers: B([590, 1240]), ring, tailRoot: B([160, 1285]), hooves: Object.fromEntries(Object.entries(L).map(([i, g]) => [i, S(g.H(50, 91))])), ground: S([0, GY])[1], tilt: now.tilt * fl } };
}

export function rideOff(st) {
  const h = dulHorse(st.view ?? "whole", { ...st, rein: st.rein }), tail = st.tail ?? sm(0.1, 0.7, (st.view === "stand" ? -1 : st.go ?? 9)), r = dulBody("ride", { x: h.at.seat.x, y: h.at.seat.y, k: st.k, t: st.t, flip: st.flip, lean: h.at.seat.lean, tail, seed: st.seed });
  const gr = st.gran ? st.gran(h.at.gran) : "", hd = dulHead({ ...r.at.head, t: st.t, seed: st.seed ?? 1, wind: 0.62 * tail * (st.flip ? -1 : 1), ...(st.head ?? {}) });
  const riders = r.back + r.front + r.arm.under + r.over + hd.back + hd.front + r.hands;
  return { back: h.back, gran: gr, rider: riders, front: h.front, svg: h.back + gr + riders + h.front, at: { ...h.at, head: hd.at, rider: r.at } };
}

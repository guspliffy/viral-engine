// The Unquiet Grave: THE HEADS OF TOM AND NELL (tomHead, nellHead). Typed off key-I1 (Tom's profile), I6 (3/4), I7 (clay Tom, Nell), I3. P1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { tomHead, nellHead, blinkAt } from "./folklore/cast/ug-heads.mjs";      UG.resetIds() + UG.mood() first, once per frame
//   const h = tomHead({ x, y, k, yaw: 42, pitch: 0, roll: 0, expr: "worried", look: [lx, ly], talk: 0..1, blink: blinkAt(t, 2), t, seed })   -> { back, front, at }
//   draw: h.back, body.back, body.front (its neck), h.front, body.hands
//   x, y = head centre (px); k = px per hh (crown to chin). yaw + = faces screen right (0 front, 90 profile, 180 from behind), minus = left. pitch + = looks down, roll + = tips clockwise.
//   PITCH IN A PROFILE turns the head in the picture (nose down), as a neck does it: yaw 90 with pitch 12 = 12 degrees of nodding.
//   Tom: any yaw -30..95 is one drawing that turns; below -30 he is mirrored (a cut, not a move). Nell: any yaw, all the way round.
//   look -1..1 in SCREEN directions (x right, y down), added to the look of the expression.
//   expr: a name | { from, to, u } (a blend, always use it for a change) | { name, ...overrides } (fields: see B0)
//     TOM_EXPR   calm weep worried happy kiss inLove search sly squeeze (sly with eyes shut hard) blank ashamed dry onion fright spent laugh sleep hush no clayLook
//     NELL_EXPR  calm brave urgent tearHeld firm eatLaugh dread crying frozen
//   blank: `fade` 0..1 = the smile goes out (0 = inLove, 1 = blank; default 1).  crying: `fill` 0..1 = water rises in the eyes (default 1; works on every expr).
//   talk opens the mouth of every expression: .3 slit, .6 oval, 1 wide. blink works on every one. shake 0..1: one head shake "no" (two turns), 0 and 1 = rest, plan 24-30 f.
//   tears 0..1: a drop wells (0-.2) and runs down the cheek (1 = at the jaw), wet trail behind it. tearSide: "near" (default) | "both". tearCol: "milk" = the cloudy onion tear. The FALLING drop is R1's.
//   redEyes 0..1: cried rims (default Tom .55, Nell 0).  clay 0..1 (Tom): skin goes grey as Rose's, lips pale with earth on them, hair dull.
//   rim: "moon" | "lamp" | "lantern" | { col: name or hex, side: "left" | "right" } (SCREEN side; default the side he faces): a hand-cut light edge on hair and face. Default none.
//   past: (t) => ({ x, y, roll }) = the same head at an earlier time: locks, plait and strands lag 5-8 f and settle. Leave out = slow breath of the hair only (shake lags by itself).
//   Nell: plait: { side: "front" (over the shoulder, in `front`) | "back" (down her back; from behind it lies on top), shoulder: "right" | "left" (SCREEN side; default the side she turns away from; name it for a whole shot), len: 1, lean: hh, none: true }
//   at = { crown, chin, mouth, eyeL, eyeR, earL, earR, cheekL, cheekR (L / R = the person's own), neckTop, lash (lowest point of the near lower lid: where a tear leaves), noseTip, plaitTie } screen px
//   KEY_FIT = the placings that lay the heads on the painted keys (measured crown to chin).
// ===================================================================
import * as UG from "../../legend-ug-look.mjs";
import { logHead } from "../../limbs.mjs";
import { blinkAt } from "./kun-heads.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = UG;
export { blinkAt };
const D2R = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const fillP = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const oval = (cx, cy, rx, ry, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot); return Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * c - y * s, cy + x * s + y * c]; }); };
export const KEY_FIT = { I1: { x: 417, y: 784, k: 545, yaw: 90, roll: 37 }, I6: { x: 245, y: 705, k: 430, yaw: 42, roll: 0 }, I7tom: { x: 258, y: 581, k: 213, yaw: 14, roll: 10 }, I7nell: { x: 855, y: 722, k: 175, yaw: -60, pitch: -20 } };

// ---------- the pen: a soft closed or open curve through points (corners stay sharp) and a brush line that swells; written with relative steps (a third smaller) ----------
const num = (v) => { const a = Math.abs(v), t = a % 10, w = (a - t) / 10; return (v < 0 ? "-" : "") + (w || !t ? w : "") + (t ? "." + t : ""); }, join = (L) => { let o = ""; for (const v of L) { const q = num(v); o += (o && q[0] !== "-" ? " " : "") + q; } return o; };
export function curve(pts, corners = [], closed = true) {
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N], T = (v) => Math.round(v * 10); let X = T(pts[0][0]), Y = T(pts[0][1]), d = `M${join([X, Y])}`;
  const tan = (i, side) => {   // side -1 = arriving, +1 = leaving
    const open = !closed && (i === 0 || i === N - 1);
    if (C.has(i) || open) { const j = i + side, q = at(j), z = at(i), n2 = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (C.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; const m = [(n2[0] - z[0]) / 2 * side, (n2[1] - z[1]) / 2 * side]; return [c[0] * 1.5 - m[0] * .5, c[1] * 1.5 - m[1] * .5]; }
    const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, f = Math.min(1, L * 1.25 / l) / 3; return [v[0] * f, v[1] * f]; }, A = cap(tan(i, 1)), B = cap(tan((i + 1) % N, -1)), x = T(q[0]), y = T(q[1]);
    d += "c" + join([T(p[0] + A[0]) - X, T(p[1] + A[1]) - Y, T(q[0] - B[0]) - X, T(q[1] - B[1]) - Y, x - X, y - Y]); X = x; Y = y; }
  return d + (closed ? "Z" : "");
}
export function brush(pts, ws, col, op = 1) {
  if (Math.max(...ws) < .85) return "";   // thinner than a hair on the phone
  const N = pts.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
}
// ---------- numbers between typed drawings ----------
const mixDeep = (p, q, u) => Array.isArray(p) ? p.map((v, j) => mixDeep(v, q[j], u)) : lerp(p, q, u);
const keyed = (Y, T, a) => { let i = 0; while (i < Y.length - 2 && a > Y[i + 1]) i++; return mixDeep(T[i], T[i + 1], clamp((a - Y[i]) / (Y[i + 1] - Y[i]))); };
const sym = (a, N) => { const o = a.slice(); for (let i = a.length; i < N; i++) { const [x, y] = a[N - i]; o.push([-x, y]); } return o; };

// ---------- the skin, 20 points (hh, faces right): 0 top, 1 forehead 2 brow 3 bridge 4 nose tip 5 nose base 6 upper lip 7 mouth 8 lower lip 9 chin front, 10 chin, 11-19 near side up ----------
const BACKSKIN = sym([[0, -.2], [.1, -.18], [.18, -.1], [.2, -.03], [.21, .05], [.21, .12], [.2, .18], [.18, .22], [.15, .26], [.1, .3], [0, .33]], 20);
const TSKIN = { y: [0, 33, 42, 90], T: [
  sym([[0, -.36], [.225, -.29], [.3, -.13], [.314, -.03], [.322, .06], [.322, .14], [.314, .215], [.294, .29], [.256, .365], [.17, .452], [0, .497]], 20),
  [[.05, -.3], [.235, -.255], [.325, -.14], [.334, -.045], [.33, .045], [.342, .13], [.334, .205], [.312, .275], [.277, .35], [.212, .438], [.085, .498], [-.035, .488], [-.133, .445], [-.21, .378], [-.255, .295], [-.272, .2], [-.27, .1], [-.26, 0], [-.235, -.14], [-.14, -.32]],
  [[.1, -.31], [.235, -.24], [.305, -.1], [.278, .06], [.335, .225], [.278, .272], [.286, .318], [.262, .345], [.262, .388], [.212, .466], [.12, .506], [.035, .507], [-.035, .485], [-.103, .443], [-.153, .382], [-.185, .29], [-.2, .15], [-.19, 0], [-.15, -.15], [-.05, -.27]],
  [[.17, -.25], [.285, -.2], [.328, -.1], [.342, .015], [.412, .198], [.357, .248], [.37, .298], [.345, .333], [.352, .372], [.322, .458], [.235, .507], [.14, .49], [.06, .445], [0, .385], [-.035, .31], [-.05, .2], [-.045, .1], [-.02, 0], [.02, -.12], [.08, -.22]]] };
const NSKIN = { y: [0, 30, 60, 90, 135, 180], T: [
  sym([[0, -.4], [.23, -.31], [.315, -.13], [.334, -.03], [.348, .06], [.352, .15], [.342, .235], [.312, .32], [.262, .395], [.165, .465], [0, .497]], 20),
  [[.04, -.4], [.25, -.32], [.342, -.14], [.352, -.04], [.36, .05], [.37, .15], [.362, .23], [.336, .31], [.29, .385], [.215, .456], [.085, .5], [-.04, .488], [-.14, .446], [-.22, .378], [-.268, .295], [-.284, .2], [-.278, .1], [-.265, 0], [-.235, -.14], [-.13, -.32]],
  [[.1, -.4], [.27, -.32], [.366, -.14], [.366, -.03], [.374, .07], [.388, .16], [.377, .235], [.352, .31], [.318, .38], [.25, .456], [.13, .5], [.02, .49], [-.07, .455], [-.145, .4], [-.195, .325], [-.222, .23], [-.225, .12], [-.21, 0], [-.165, -.14], [-.06, -.32]],
  [[.12, -.38], [.25, -.3], [.328, -.13], [.322, -.02], [.398, .15], [.352, .198], [.366, .255], [.34, .298], [.348, .342], [.318, .44], [.225, .495], [.12, .485], [.035, .447], [-.035, .39], [-.08, .315], [-.1, .21], [-.095, .1], [-.07, 0], [-.02, -.14], [.03, -.3]],
  [[.25, -.3], [.3, -.23], [.335, -.12], [.345, -.03], [.362, .06], [.37, .14], [.36, .21], [.338, .285], [.305, .355], [.25, .42], [.2, .435], [.17, .42], [.15, .38], [.14, .32], [.135, .25], [.135, .18], [.14, .1], [.15, 0], [.17, -.12], [.2, -.23]],
  BACKSKIN] };
const SKZ = [.15, .16, .14, .12, .12, .12, .11, .11, .11, .11, .11, .1, .08, .06, .04, .02, 0, 0, .05, .1];
// ---------- where the features sit: near eye, far eye [x, y, width], nose line (4 points) + its strength, mouth [x, y, half width near, far], near ear, far ear [x, y, rx, ry], brow widths, cheek ----------
const FK = (y, n, f, nose, no, m, ear, fear, bw, ch) => ({ y, v: [n, f, nose, no, m, ear, fear, bw, ch] });
const TF = [
  FK(0, [-.152, .054, .212], [.152, .054, .212], [[-.024, .212], [-.01, .225], [.01, .225], [.024, .212]], 1, [0, .335, .08, .08], [-.325, .12, .055, .095], [.325, .12, .055, .095], [.215, .215], [-.2, .2]),
  FK(16, [-.112, .052, .222], [.19, .052, .184], [[.074, .01], [.092, .13], [.092, .216], [.045, .228]], 1, [.045, .335, .085, .07], [-.318, .125, .06, .1], [.33, .11, .02, .06], [.225, .18], [-.18, .2]),
  FK(33, [-.02, .048, .202], [.246, .052, .104], [[.184, .085], [.208, .15], [.232, .216], [.176, .236]], 1, [.122, .34, .088, .046], [-.29, .14, .072, .102], [.3, .11, .01, .03], [.222, .08], [-.12, .2]),
  FK(42, [.098, .042, .172], [.335, .056, .05], [[.27, .08], [.3, .16], [.33, .225], [.274, .27]], 0, [.196, .348, .09, .06], [-.25, .172, .085, .106], [.25, .11, .01, .03], [.236, .0], [-.02, .205]),
  FK(90, [.226, .072, .15], [.34, .06, .0], [[.342, .08], [.37, .16], [.4, .198], [.36, .245]], 0, [.343, .334, .13, .0], [-.089, .131, .092, .125], [.2, .11, .01, .03], [.178, .0], [.13, .21])];
const NF = [
  FK(0, [-.153, .075, .185], [.153, .075, .185], [[-.018, .204], [-.008, .214], [.008, .214], [.018, .204]], 1, [0, .33, .07, .07], [-.35, .155, .05, .085], [.35, .155, .05, .085], [.18, .18], [-.215, .225]),
  FK(30, [-.04, .075, .185], [.235, .075, .14], [[.142, .15], [.162, .18], [.165, .206], [.135, .215]], 1, [.11, .335, .07, .05], [-.315, .165, .07, .092], [.33, .15, .01, .03], [.18, .13], [-.13, .23]),
  FK(60, [.082, .072, .175], [.312, .055, .1], [[.262, .13], [.292, .165], [.288, .195], [.258, .198]], 1, [.24, .335, .068, .04], [-.275, .19, .09, .098], [.33, .15, .01, .03], [.17, .085], [.02, .235]),
  FK(90, [.21, .07, .14], [.33, .06, .0], [[.32, .08], [.36, .12], [.385, .15], [.355, .19]], 0, [.338, .298, .105, .0], [-.13, .17, .085, .1], [.2, .11, .01, .03], [.16, .0], [.12, .21])];
const feat = (T, a) => { const v = keyed(T.map((q) => q.y), T.map((q) => q.v), Math.min(a, 90)); return { n: v[0], f: v[1], nose: v[2], no: v[3], m: v[4], ear: v[5], fear: v[6], bw: v[7], ch: v[8] }; };

// ---------- TOM'S HAIR: every lock is its own hand-cut outline, typed three times: "16" in hh, "42" in px of key I6 (crop x 1.786), "90" in px of key I1 (crop x 1.871), "-24" where a turn needs it ----------
const c37 = Math.cos(37 * D2R), s37 = Math.sin(37 * D2R), HY = [-24, 16, 42, 90];
const f42 = ([x, y]) => [(x / 1.786 - KEY_FIT.I6.x) / 430, (440 + y / 1.786 - KEY_FIT.I6.y) / 430];
const f90 = ([x, y]) => { const a = 90 + x / 1.871 - KEY_FIT.I1.x, b = 440 + y / 1.871 - KEY_FIT.I1.y; return [(a * c37 + b * s37) / 545, (-a * s37 + b * c37) / 545]; };
const warp = ([x, y]) => { const R = .5, p = Math.asin(clamp(x / R, -1, 1)), q = p - 40 * D2R * Math.cos(p) ** 2; return [Math.abs(x) >= R ? x : R * Math.sin(q), y]; };   // the front drawing slid round the skull; the edge of the hair stays
const I = (kind, tips, k16, k42, k90, o = {}) => ({ kind, tips, ...o, K: [o.km ?? (o.still ? k16 : k16.map(warp)), k16, k42.map(f42), k90.map(f90)], X: o.x ? [o.x[3] ?? o.x[0].map(warp), o.x[0], o.x[1].map(f42), o.x[2].map(f90)] : null });
const CAP = I("cap", [], [[-.27, .33], [-.35, .31], [-.42, .23], [-.46, .12], [-.49, .02], [-.5, -.08], [-.49, -.18], [-.45, -.28], [-.38, -.37], [-.29, -.435], [-.18, -.475], [-.07, -.49], [.02, -.495], [.12, -.49], [.23, -.455], [.33, -.38], [.4, -.27], [.42, -.13], [.395, 0], [.3, .08], [0, .1], [-.2, .25]],
  [[200, 610], [165, 625], [115, 640], [62, 605], [30, 520], [15, 440], [10, 370], [45, 310], [110, 280], [150, 243], [200, 185], [285, 165], [330, 158], [450, 145], [560, 165], [660, 190], [705, 240], [715, 330], [690, 380], [640, 420], [400, 480], [250, 590]],
  [[245, 650], [215, 640], [155, 592], [168, 520], [200, 420], [178, 345], [245, 328], [290, 280], [330, 215], [440, 190], [590, 185], [665, 180], [757, 210], [815, 200], [890, 285], [960, 330], [1003, 385], [1008, 440], [1000, 495], [960, 600], [700, 650], [400, 640]], { still: 1 });
const BACKLOCKS = [
  I("lock", [2, 4], [[-.42, .2], [-.42, .27], [-.39, .34], [-.345, .37], [-.3, .36], [-.28, .3], [-.27, .22], [-.3, .15]], [[135, 610], [150, 690], [150, 742], [200, 768], [245, 735], [255, 700], [250, 650], [230, 600]], [[212, 625], [240, 706], [300, 668], [286, 715], [303, 768], [335, 715], [370, 690], [390, 600]], { dark: .75, darkTo: 0, still: 1 }),
  I("lock", [3], [[-.46, .02], [-.5, .1], [-.5, .18], [-.53, .27], [-.46, .26], [-.41, .19], [-.37, .08]], [[130, 520], [110, 570], [105, 640], [80, 716], [125, 700], [155, 640], [195, 575]], [[240, 430], [185, 475], [163, 535], [152, 597], [200, 588], [250, 545], [310, 490]], { still: 1 }),
  I("lock", [4], [[-.43, -.2], [-.5, -.15], [-.535, -.07], [-.54, .02], [-.565, .1], [-.5, .06], [-.46, 0], [-.42, -.08]], [[60, 300], [15, 350], [12, 420], [20, 460], [-2, 515], [55, 508], [100, 472], [140, 420]], [[230, 370], [185, 383], [130, 405], [98, 465], [100, 527], [125, 475], [180, 440], [245, 420]], { still: 1 }),
  I("lock", [3], [[-.36, -.36], [-.43, -.36], [-.49, -.33], [-.53, -.27], [-.49, -.29], [-.45, -.27], [-.4, -.22]], [[155, 245], [100, 232], [55, 240], [25, 275], [60, 262], [110, 264], [130, 290]], [[250, 330], [180, 344], [130, 330], [110, 288], [112, 345], [143, 395], [200, 400]], { still: 1 }),
  I("lock", [5], [[-.1, -.46], [-.17, -.49], [-.25, -.48], [-.33, -.44], [-.39, -.39], [-.43, -.32], [-.38, -.345], [-.32, -.38], [-.25, -.405], [-.16, -.41]], [[300, 180], [270, 155], [225, 158], [175, 172], [140, 205], [125, 240], [165, 225], [210, 192], [260, 182], [300, 190]], [[565, 215], [500, 160], [400, 150], [310, 172], [245, 235], [225, 305], [265, 255], [310, 225], [400, 207], [470, 205]], { still: 1 }),
  I("lock", [4], [[0, -.47], [.02, -.53], [.09, -.575], [.18, -.565], [.245, -.52], [.2, -.525], [.13, -.54], [.08, -.53], [.05, -.505], [.04, -.47]], [[325, 168], [355, 115], [430, 82], [500, 92], [545, 125], [515, 132], [455, 108], [400, 110], [360, 135], [340, 165]], [[598, 188], [583, 133], [640, 112], [735, 122], [800, 175], [845, 235], [757, 212], [735, 185], [680, 153], [635, 158]], { dark: .3, still: 1 }),
  I("lock", [4], [[-.02, -.47], [-.03, -.53], [-.07, -.57], [-.12, -.585], [-.18, -.57], [-.125, -.55], [-.09, -.51], [-.09, -.46]], [[325, 170], [322, 135], [305, 98], [280, 82], [243, 73], [270, 95], [292, 130], [290, 185]], [[600, 212], [588, 170], [545, 112], [478, 93], [410, 125], [470, 118], [525, 150], [562, 207]], { still: 1 }),
  I("lock", [4], [[.1, -.46], [.17, -.475], [.24, -.47], [.285, -.49], [.31, -.53], [.335, -.48], [.32, -.43], [.28, -.4], [.22, -.4]], [[420, 175], [500, 152], [570, 152], [605, 135], [618, 98], [635, 130], [628, 165], [590, 188], [540, 192]], [[925, 320], [912, 268], [925, 225], [950, 200], [982, 190], [958, 228], [948, 262], [950, 300], [962, 335]], { still: 1 })];
const FRINGE = I("lock", [4, 7, 14, 15, 17], [[.17, -.36], [.155, -.27], [.11, -.2], [.06, -.155], [-.01, -.125], [.035, -.18], [.055, -.23], [.06, -.29], [.02, -.225], [-.05, -.19], [-.13, -.185], [-.2, -.185], [-.235, -.1], [-.24, -.01], [-.205, .07], [-.262, .01], [-.265, .08], [-.25, .155], [-.295, .11], [-.32, .04], [-.4, .1]],
  [[574, 262], [566, 310], [545, 350], [520, 380], [484, 403], [505, 375], [515, 350], [525, 300], [500, 345], [460, 365], [420, 373], [378, 372], [366, 430], [368, 500], [395, 555], [345, 520], [345, 570], [357, 623], [300, 595], [268, 520], [190, 575]],
  [[968, 588], [925, 648], [870, 700], [810, 717], [750, 724], [800, 692], [850, 635], [888, 573], [830, 602], [785, 628], [730, 658], [675, 670], [640, 708], [612, 765], [585, 804], [581, 730], [555, 775], [529, 807], [538, 720], [552, 650], [548, 575]],
  { swayK: .35, km: [[-.1, -.36], [-.11, -.28], [-.14, -.21], [-.17, -.165], [-.22, -.13], [-.19, -.18], [-.18, -.23], [-.185, -.28], [-.21, -.23], [-.24, -.19], [-.27, -.16], [-.295, -.14], [-.315, -.07], [-.32, 0], [-.3, .06], [-.33, .01], [-.34, .07], [-.335, .13], [-.37, .1], [-.39, .03], [-.43, .08]],
    x: [[[-.4, -.1], [-.2, -.38], [.18, -.42]], [[200, 480], [300, 268], [562, 194]], [[560, 500], [800, 440], [990, 480]], [[-.44, -.1], [-.3, -.35], [-.1, -.42]]] });
const SHADES = [
  I("shade", [0, 3], [[0, -.28], [.07, -.31], [.12, -.37], [.11, -.3], [.05, -.26], [-.02, -.25], [-.06, -.265]], [[420, 345], [490, 305], [530, 240], [505, 310], [440, 355], [380, 352], [340, 338]], [[590, 372], [700, 343], [820, 358], [925, 425], [830, 418], [720, 385], [650, 370]]),
  I("shade", [0, 3], [[-.4, -.03], [-.37, -.14], [-.28, -.22], [-.2, -.23], [-.27, -.185], [-.33, -.11], [-.36, -.05]], [[145, 470], [165, 385], [230, 335], [300, 325], [240, 352], [190, 395], [170, 440]], [[260, 405], [330, 350], [400, 300], [385, 350], [392, 400], [412, 440], [335, 428]]),
  I("shade", [0, 3], [[-.09, -.25], [-.06, -.31], [-.01, -.37], [-.02, -.33], [-.04, -.29], [-.055, -.26], [-.07, -.25]], [[385, 335], [410, 290], [450, 232], [440, 260], [425, 300], [415, 325], [400, 335]], [[412, 437], [470, 362], [560, 312], [662, 295], [600, 332], [545, 388], [470, 432]]),
  I("shade", [0, 3], [[-.38, -.33], [-.3, -.385], [-.22, -.41], [-.13, -.39], [-.2, -.375], [-.28, -.35], [-.33, -.32]], [[150, 245], [210, 192], [275, 183], [335, 208], [280, 215], [220, 225], [180, 240]], [[255, 268], [330, 225], [440, 203], [562, 228], [440, 285], [370, 275], [300, 278]], { still: 1 }),
  I("shade", [0, 4], [[.17, -.36], [.24, -.32], [.3, -.24], [.325, -.15], [.31, -.15], [.275, -.22], [.23, -.28], [.19, -.32]], [[555, 245], [600, 262], [640, 310], [660, 370], [650, 385], [625, 330], [595, 285], [570, 262]], [[615, 455], [650, 495], [715, 492], [800, 457], [887, 452], [830, 500], [740, 530], [660, 515]]),
  I("shade", [], [[-.3, -.02], [-.27, -.09], [-.275, 0], [-.262, .09], [-.285, .08], [-.3, .03]], [[350, 420], [370, 380], [365, 450], [375, 520], [350, 510], [345, 480]], [[548, 565], [640, 552], [688, 600], [620, 640], [568, 662], [552, 620]]),
  I("shade", [2, 5], [[-.36, -.27], [-.42, -.2], [-.455, -.12], [-.46, -.06], [-.435, -.12], [-.4, -.18]], [[185, 305], [120, 345], [65, 395], [55, 435], [75, 400], [115, 365]], [[270, 545], [340, 520], [430, 530], [340, 580], [280, 605], [235, 632]], { still: 1 })];
const DEEP = I("shade", [0, 4], [[.315, -.1], [.335, -.05], [.34, 0], [.335, .04], [.328, 0], [.32, -.05], [.315, -.09]], [[655, 350], [668, 365], [676, 390], [675, 410], [668, 395], [664, 375], [655, 355]], [[972, 605], [1028, 618], [1056, 672], [1050, 742], [978, 795], [985, 740], [975, 660]], { km: [[.215, -.05], [.235, -.03], [.25, 0], [.25, .03], [.24, .02], [.23, -.01], [.22, -.04]] });   // the dark inside of the lock beside the brow
const LINES = [
  [1.15, I("line", [], [[-.4, -.03], [-.39, -.1], [-.35, -.17], [-.28, -.22], [-.2, -.235], [-.13, -.225], [-.06, -.22], [0, -.235], [.06, -.27], [.1, -.32], [.12, -.38]], [[145, 470], [155, 410], [185, 360], [240, 330], [300, 325], [345, 337], [395, 345], [440, 335], [485, 305], [515, 270], [530, 240]], [[258, 404], [340, 435], [415, 448], [480, 435], [560, 385], [640, 345], [720, 337], [820, 355], [910, 400], [960, 440], [1000, 490]])],
  [.8, I("line", [], [[-.2, -.17], [-.25, -.12], [-.31, -.08], [-.38, -.05]], [[305, 385], [270, 425], [215, 448], [145, 470]], [[440, 285], [400, 320], [392, 380], [412, 437]])],
  [.85, I("line", [], [[-.09, -.25], [-.06, -.31], [-.03, -.345], [-.005, -.38]], [[385, 335], [410, 290], [430, 262], [450, 232]], [[412, 437], [470, 362], [560, 312], [662, 295]])],
  [1.05, I("line", [], [[-.36, .03], [-.335, .02], [-.31, 0], [-.29, -.03], [-.275, -.06], [-.265, -.09], [-.26, -.12]], [[195, 500], [240, 486], [290, 470], [325, 450], [350, 425], [365, 400], [370, 380]], [[615, 455], [622, 515], [665, 572], [735, 606], [810, 603], [870, 575], [915, 550]])],
  [.85, I("line", [], [[-.3, -.31], [-.26, -.335], [-.21, -.35], [-.16, -.355]], [[215, 245], [250, 222], [290, 212], [335, 207]], [[260, 543], [330, 520], [430, 510], [515, 470]], { still: 1 })],
  [.85, I("line", [], [[-.46, -.06], [-.46, -.12], [-.42, -.2], [-.36, -.27]], [[60, 440], [60, 390], [110, 345], [185, 300]], [[240, 632], [290, 605], [350, 580], [410, 538]], { still: 1 })],
  [.8, I("line", [], [[-.04, -.4], [.03, -.42], [.09, -.42], [.17, -.4]], [[385, 215], [450, 187], [510, 185], [620, 192]], [[810, 240], [835, 300], [880, 380], [920, 410]])],
  [.8, I("line", [], [[-.24, -.28], [-.2, -.305], [-.16, -.32], [-.11, -.33]], [[270, 280], [305, 258], [345, 240], [385, 228]], [[660, 550], [600, 565], [540, 568], [485, 562]])],
  [.8, I("line", [], [[-.34, 0], [-.355, .04], [-.365, .08], [-.365, .13]], [[225, 455], [205, 490], [190, 530], [185, 575]], [[215, 558], [220, 510], [245, 480], [280, 460]])]];
const FRONTLOCKS = [
  I("lock", [3, 5, 7], [[.37, -.1], [.385, -.02], [.375, .07], [.343, .155], [.34, .1], [.338, .035], [.322, .05], [.302, .07], [.312, -.05], [.27, -.25], [.17, -.36]], [[700, 340], [712, 380], [706, 415], [680, 447], [675, 425], [672, 405], [668, 402], [661, 412], [655, 350], [620, 285], [570, 248]], [[1060, 650], [1078, 745], [1060, 850], [960, 916], [1010, 862], [1015, 787], [990, 815], [932, 833], [968, 790], [974, 700], [960, 588]],
    { swayK: .5, km: [[.36, 0], [.345, .06], [.31, .1], [.25, .15], [.255, .09], [.245, .03], [.23, .05], [.2, .06], [.215, -.05], [.12, -.22], [-.1, -.36]], x: [[[.24, -.45], [.4, -.27]], [[600, 230], [680, 300]], [[990, 540], [1040, 600]], [[-.1, -.45], [.42, -.2]]] }),
  I("lock", [4], [[.36, -.2], [.41, -.16], [.445, -.1], [.455, -.03], [.44, .04], [.425, -.02], [.4, -.06], [.375, -.08], [.34, -.1]], [[660, 275], [705, 330], [750, 350], [768, 385], [755, 418], [735, 385], [712, 362], [690, 350], [660, 340]], [[1015, 545], [1080, 575], [1125, 635], [1135, 700], [1108, 792], [1103, 735], [1070, 665], [1030, 630], [985, 605]], { still: 1 }),
  I("lock", [4], [[.32, -.34], [.38, -.31], [.42, -.26], [.445, -.21], [.45, -.15], [.425, -.19], [.4, -.22], [.37, -.24], [.33, -.25]], [[640, 206], [655, 206], [668, 210], [680, 215], [692, 224], [676, 223], [665, 221], [650, 219], [640, 216]], [[1010, 500], [1060, 505], [1100, 535], [1115, 565], [1118, 608], [1105, 575], [1080, 555], [1050, 548], [1010, 550]], { still: 1 }),
  I("lock", [0, 3], [[.3, -.4], [.35, -.385], [.385, -.35], [.4, -.3], [.37, -.33], [.34, -.36]], [[620, 204], [640, 205], [660, 209], [675, 218], [655, 215], [635, 212]], [[1070, 450], [1135, 470], [1168, 540], [1152, 640], [1134, 560], [1112, 502]], { still: 1 }),
  I("lock", [4], [[.2, -.44], [.27, -.42], [.33, -.385], [.39, -.34], [.44, -.26], [.385, -.3], [.34, -.32], [.28, -.33], [.2, -.34]], [[560, 190], [610, 188], [660, 192], [705, 215], [737, 272], [705, 245], [665, 232], [620, 230], [570, 240]], [[985, 480], [1025, 462], [1046, 435], [1048, 405], [1034, 362], [1072, 392], [1086, 438], [1066, 492], [1005, 530]])];

// ---------- NELL'S HAIR: smooth, a side parting, back to one loose plait; it turns with the skull ----------
const NCAP = { y: [0, 35, 60, 90, 135, 180], T: [
  sym([[0, -.5], [.152, -.474], [.288, -.39], [.38, -.25], [.412, -.07], [.402, .1], [.34, .25], [0, .32]], 14),
  [[.03, -.505], [.18, -.468], [.315, -.365], [.385, -.215], [.392, -.06], [.36, .08], [.26, .2], [0, .32], [-.31, .34], [-.45, .23], [-.535, .04], [-.535, -.15], [-.43, -.36], [-.22, -.478]],
  [[.05, -.505], [.21, -.472], [.33, -.38], [.4, -.25], [.4, -.1], [.33, .04], [.22, .16], [0, .33], [-.33, .36], [-.49, .25], [-.6, .04], [-.605, -.15], [-.49, -.355], [-.24, -.478]],
  [[.05, -.505], [.21, -.475], [.32, -.4], [.375, -.3], [.355, -.19], [.28, -.08], [.18, .03], [0, .28], [-.27, .37], [-.46, .26], [-.6, .06], [-.605, -.14], [-.49, -.355], [-.24, -.475]],
  [[0, -.505], [.17, -.48], [.32, -.39], [.41, -.25], [.432, -.07], [.41, .08], [.31, .22], [.05, .37], [-.23, .38], [-.42, .27], [-.54, .08], [-.55, -.12], [-.45, -.33], [-.22, -.475]],
  sym([[0, -.5], [.16, -.487], [.315, -.405], [.415, -.26], [.445, -.07], [.43, .1], [.31, .27], [0, .37]], 14)] };
const PART = .07;   // the parting sits a little to her left
const NTOP = [[.37, -.12, -.06], [.31, -.3, 0], [.16, -.425, .1], [0, -.45, .13], [-.16, -.425, .1], [-.31, -.3, 0], [-.37, -.12, -.06]];
const NLINE = [[-.325, .17, -.05, 1], [-.305, .06, .04], [-.285, -.05, .12], [-.23, -.17, .21], [-.12, -.28, .29], [PART, -.36, .32, 1], [.17, -.27, .27], [.25, -.16, .19], [.29, -.05, .12], [.305, .06, .04], [.325, .17, -.05, 1], ...NTOP];
const NLOCKS = [[.095, [.1, -.4, .29], [-.015, -.285, .33], [-.125, -.195, .325]], [.09, [.05, -.4, .29], [.155, -.285, .31], [.21, -.165, .29]], [.045, [-.325, -.1, .04], [-.298, .06, .1], [-.262, .17, .16]], [.045, [.325, -.1, .04], [.298, .06, .1], [.262, .17, .16]]];
const mirS = (L) => L.concat(L.map(([w, ...p]) => [w, ...p.map(([a, b]) => [-a, b])]));
const NINK = mirS([[.017, [22, 60], [56, 44], [92, 20], [122, -8], [146, -24]], [.014, [38, 34], [70, 22], [104, 2], [132, -16]], [.015, [20, 76], [92, 68], [134, 40], [156, 6]], [.012, [140, 76], [160, 46], [168, 14], [172, -12]]]);
const NLIGHT = mirS([[.034, [30, 50], [62, 36], [92, 14], [110, -4]], [.026, [50, 74], [104, 60], [134, 30], [146, 4]], [.02, [120, 80], [152, 58], [164, 26]]]);

// ---------- expressions. open = upper lid, low = lower lid pushed up, arc = where shut lids meet (+1 a happy bow, -1 a resting one), bi / bo / ba = brow inner / outer / arch lift (+ up), kn = brows drawn together,
//   mo = mouth open, ms = corners (+ smile, - down), mw = width, mr = roundness, mx = one-sided corner, pk = lips pointed for a kiss, sq = square crying mouth, puff = full cheeks, bl = blush, iris = size, lx / ly = its own look, wet = water line, red = cried rims, lash = wet lashes ----------
export const B0 = { open: 1, low: 0, arc: -.35, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .15, mw: 1, mr: 0, mx: 0, pk: 0, sq: 0, puff: 0, bl: .3, iris: 1, lx: 0, ly: 0, wet: 0, red: 0, lash: 0, skew: 0, gulp: 0 };
export const TOM_EXPR = {
  calm: { bi: .006 }, weep: { open: 0, arc: -.75, bi: .028, bo: -.008, ms: -.6, mw: .8, wet: 1, red: .5, lash: 1, bl: .5 }, worried: { open: .96, bi: .032, bo: -.026, ms: -.5, mw: .75, wet: .5, red: .15, bl: .2 },
  happy: { open: .8, low: .22, bi: .012, bo: .004, ms: 1.15, mw: 1.12, bl: .8 }, kiss: { open: 0, arc: -.55, lash: .4, bi: .02, bo: .002, ms: .25, mw: .5, pk: 1, bl: .85 }, inLove: { open: .9, low: .16, bi: .024, bo: .004, ms: .95, mw: 1, wet: .7, ly: -.05, bl: .8 },
  search: { open: 1.08, bi: .02, bo: .004, ms: -.1, mw: .72, skew: .7, bl: .15 }, sly: { open: .74, low: .2, bi: -.006, bo: .02, ms: .85, mx: .55, mw: .92, skew: 1, bl: .35 }, squeeze: { open: 0, low: 0, arc: .25, bi: -.03, bo: -.012, kn: .022, ms: .6, mx: .4, mw: .85, lash: 1, wet: .6, bl: .4, crow: 1 },
  blank: { open: 1.16, bi: .022, bo: .002, ba: .008, ms: -.12, mw: .72, mo: .012, iris: .86, bl: 0 }, ashamed: { open: .66, low: .08, bi: .042, bo: -.022, ms: -.45, mw: .75, ly: .75, lx: -.3, bl: .7 }, dry: { open: .2, low: .3, arc: .1, bi: -.012, bo: -.02, kn: .024, ms: -1, mw: .95, crow: 1, bl: .4 },
  onion: { open: .5, low: .34, bi: .05, bo: -.034, kn: .012, ms: -1.15, mw: 1, mo: .012, sq: .6, wet: 1.3, red: 1, lash: 1, bl: .9 }, fright: { open: 1.32, bi: .05, bo: .004, ba: .012, mo: .06, ms: -.35, mw: .72, mr: .5, iris: .76, bl: 0 }, spent: { open: .56, low: .06, bi: .028, bo: -.03, ms: -.35, mw: .82, mo: .014, wet: .8, red: .6, bl: .3 },
  laugh: { open: 0, arc: 1, bi: .012, bo: .008, mo: .052, ms: 1.35, mw: 1.25, bl: .9 }, sleep: { open: 0, arc: -.6, ms: .1, mw: .8, bl: .2 }, hush: { open: 1.08, bi: .046, bo: -.016, ms: -.4, mw: .7, wet: .8, red: .2, iris: .88, bl: .2 },
  no: { open: .72, low: .12, bi: .05, bo: -.03, ms: -.7, mw: .8, wet: 1, red: .3, bl: .3 }, clayLook: { open: .94, bi: .004, ms: .02, mw: .8, iris: .96, bl: 0 },
};
export const NELL_EXPR = {
  calm: { open: .94 }, brave: { open: 1.02, bi: -.016, bo: .006, kn: .006, ms: -.2, mw: .72, bl: .5 }, urgent: { open: 1.1, bi: .034, bo: -.012, ms: -.4, mw: .85, mo: .008, bl: .5 }, tearHeld: { open: .98, low: .14, bi: .056, bo: -.024, ms: -.85, mw: .72, wet: 1.4, red: .4, bl: .8 },
  firm: { open: .84, low: .1, bi: -.034, bo: .004, kn: .014, ms: -.5, mw: .72, bl: .5 }, eatLaugh: { open: .0, arc: 1, bi: .016, bo: .008, ms: 1, mw: 1.4, mo: .026, puff: 1, bl: 1 }, dread: { open: 1.2, bi: .05, bo: -.01, ms: -.45, mw: .62, mo: .014, mr: .4, iris: .8, bl: .1 },
  crying: { open: 1.04, bi: .06, bo: -.022, ms: -.95, mw: .82, sq: .4, wet: 1, red: .7, bl: .8 }, frozen: { open: 1.24, bi: .034, bo: .006, ms: -.1, mw: .5, mo: .016, mr: .8, iris: .74, bl: 0 },
};
function expression(T, o) {
  const one = (q) => { if (q && typeof q === "object" && q.from !== undefined) return blend(q); const nm = typeof q === "string" ? q : q?.name ?? "calm"; if (!T[nm]) throw new Error(`ug-heads: no expr "${nm}" (have ${Object.keys(T).join(", ")})`); return { ...B0, crow: 0, ...T[nm], ...(q && typeof q === "object" ? q : {}) }; };
  const blend = (e) => { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), r = {}; for (const q of Object.keys(a)) if (typeof a[q] === "number") r[q] = lerp(a[q], b[q] ?? a[q], u); return r; };
  return o.expr === "blank" && o.fade !== undefined ? blend({ from: "inLove", to: "blank", u: o.fade }) : one(o.expr);
}

// ---------- one head's geometry ----------
const shakeYaw = (u) => u <= 0 || u >= 1 ? 0 : 8.5 * Math.sin(u * Math.PI * 4) * sm(0, .12, u) * (1 - .45 * sm(.4, .9, u)) * (1 - sm(.88, 1, u));
function geo(o, mirrorBelow) {
  const k = o.k ?? 200; let yaw = ((((o.yaw ?? 0) + shakeYaw(o.shake ?? 0)) + 540) % 360) - 180; if (yaw === -180) yaw = 180;
  const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), roll = (o.roll ?? 0) + (o.pitch ?? 0) * sy, pitch = (o.pitch ?? 0) * cy, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R);
  const put = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => put(x * s, y * cp + z * sp);
  const Z = ([x, , z]) => (z - .04) * cy - x * sy, Q = ([x, y, z]) => put(x * cy + (z - .04) * sy, y * cp + Z([x, y, z]) * sp);
  return { k, yaw, s, a, roll, pitch, P, Q, Z, put, lw: Math.max(3, .0195 * k), cy, sy, hy: yaw < mirrorBelow ? -yaw : yaw, hs: yaw < mirrorBelow ? -1 : 1 };
}
// how far the tips of the hair stay behind (px, screen): 4 f and 9 f ago, one small overshoot
function lagOf(o, k) {
  let x = 0, y = 0; const t = o.t ?? 0;
  if (o.past) { const q = o.past(t - .13), r = o.past(t - .3), f = (m) => [(m.x ?? o.x) + (m.roll ?? o.roll ?? 0) * D2R * .45 * k, m.y ?? o.y], a = f(o), b = f(q), c = f(r); x += (b[0] - a[0]) * .55 - (c[0] - b[0]) * .28; y += (b[1] - a[1]) * .45 - (c[1] - b[1]) * .2; }
  if (o.shake) x += (shakeYaw(o.shake - .1) - shakeYaw(o.shake)) * D2R * .3 * k;
  const m = .07 * k; return [clamp(x, -m, m), clamp(y, -m, m)];
}
const RIMS = { moon: () => E.moonRim, lamp: () => E.rim, lantern: () => E.flame };
const rimOf = (o, s) => { if (!o.rim) return null; const c = o.rim.col ?? o.rim; return { col: RIMS[c] ? RIMS[c]() : c, d: o.rim.side === "left" ? -1 : o.rim.side === "right" ? 1 : s }; };
// the light edge: along the runs of an outline that face the light
function rimRun(pts, R, k, w = .015) {
  const N = pts.length; let run = [], r = ""; const flush = () => { if (run.length > 2) r += brush(run, run.map((_, i) => w * k * (i === 0 || i === run.length - 1 ? .08 : 1)), R.col, .85); run = []; };
  let ar = 0; for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N]; ar += p[0] * q[1] - q[0] * p[1]; } const sg = ar > 0 ? 1 : -1;
  for (let i = 1; i < N - 1; i++) { const a = pts[i - 1], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l * sg, ny = -dx / l * sg; if (nx * R.d - ny * .45 > .35) run.push([pts[i][0] - nx * .022 * k, pts[i][1] - ny * .022 * k]); else flush(); } flush(); return r;
}

// ---------- the face both share ----------
function colours(o, who) {
  const c = who === "tom" ? clamp(o.clay ?? 0) : 0, m = (a, b, f = 1) => c > 0 ? mix(a, b, c * f) : a;
  return { c, skin: m(M.skin, M.clay), skinS: m(M.skinS, M.clayS), skinL: m(M.skinL, M.clayL), lip: m(M.lip, mix(M.clayS, M.lip, .22)), blush: M.blush, red: m(M.red, M.clayS), white: m(M.white, M.clayL, .5), iris: m(M.iris, mix(M.iris, M.clayS, .45)), hair: m(M.hair, mix(M.hair, M.clayS, .42)), hairS: m(M.hairS, mix(M.hairS, M.clayD, .42)), hairL: m(M.hairL, mix(M.hairL, M.clayS, .5)) };
}
const TOM = { who: "tom", skin: TSKIN, F: TF, eyeH: .114, iris: .0455, lash: .024, wing: 0, browW: .031, brow: [-.058, -.092, -.102, -.096, -.082], lipW: .0135, red: .55 };
const NELL = { who: "nell", skin: NSKIN, F: NF, eyeH: .158, iris: .059, lash: .022, wing: .5, browW: .026, brow: [-.1, -.126, -.134, -.127, -.112], lipW: .0125, red: 0 };

function face(G, C, X, o, col, shadow) {   // -> { svg, skP, at }
  const { k, a, s, P, lw } = G, at = {}, f = feat(C.F, a), talk = clamp(o.talk ?? 0), mo = X.mo + talk * .062, prof = sm(55, 88, a), sk = keyed(C.skin.y, C.skin.T, a).map((p) => [...p]);
  // the jaw follows the mouth; lips come forward for a kiss; full cheeks
  const jd = mo * .42; [[8, .5], [9, .85], [10, 1], [11, .8], [12, .4], [13, .15]].forEach(([i, w]) => { sk[i][1] += jd * w; });
  const nz = sm(32, 44, a); sk[7][0] -= mo * .5 * nz; sk[7][1] += mo * .4 * nz; sk[6][0] += .024 * X.pk * nz; sk[7][0] += .012 * X.pk * nz; sk[8][0] += .018 * X.pk * nz; sk[6][1] += .01 * X.pk * nz; sk[8][1] -= .008 * X.pk * nz;
  if (X.puff) { const w = .024 * X.puff; sk[13][0] -= w * .8; sk[14][0] -= w; sk[15][0] -= w * .6; if (a < 40) { sk[6][0] += w; sk[7][0] += w; } }
  const skP = sk.map((p, i) => P(p, SKZ[i])), d = curve(skP, []), id = uid("f"), FZ = .27, n0 = sm(4, 26, a);
  let inn = "", ft = "";
  if (shadow) inn += shadow;
  { const e = [18, 17, 16, 15, 14, 13, 12, 11], out = e.map((i) => skP[i]), into = e.slice().reverse().map((i, j) => P([sk[i][0] + [.02, .024, .03, .034, .034, .03, .024, .012][j] * n0, sk[i][1] - [0, .02, .02, .015, .01, 0, 0, 0][j]], SKZ[i])); if (n0 > .05) inn += fillP(curve(out.concat(into), [0, 7, 8, 15]), col.skinS, .42); }
  const wsc = (w) => clamp(w / .17, .25, 1), chX = [f.ch, [lerp(-f.ch[0], .3, sm(0, 30, a)), f.ch[1]]];
  if (col.c < .95) chX.forEach((c, i) => { const v = (i ? 1 - sm(8, 34, a) : 1) * X.bl * (1 - col.c); if (v > .03) inn += fillP(curve(oval(...P(c, FZ), .1 * k * (i ? 1 - .5 * sm(0, 34, a) : 1), .058 * k, G.roll * D2R)), col.blush, .3 * v); });
  if (C.who === "nell") for (const [x, y] of [[-.05, .0], [-.015, .018], [.03, -.006], [.0, -.03]]) { const p = P([f.ch[0] + x + .01, f.ch[1] + y - .015], FZ); inn += fillP(curve(oval(...p, .0075 * k, .0065 * k)), mix(M.skinS, M.hairS, .5), .7); if (a < 26) { const q = P([-f.ch[0] - x + .02 * sm(0, 26, a), f.ch[1] + y - .015], FZ); inn += fillP(curve(oval(...q, .0075 * k * (1 - .5 * sm(0, 26, a)), .0065 * k)), mix(M.skinS, M.hairS, .5), .7 * (1 - sm(12, 26, a))); } }
  if (col.c > .15) for (const [x, y, r] of [[.1, .026, .019], [-.75, .036, .0085], [.8, .05, .0065]]) { const p = P([f.m[0] + x * (x < 0 ? f.m[2] : Math.max(.03, f.m[3])), f.m[1] + y], FZ); inn += fillP(curve(oval(p[0], p[1], r * k * 1.3, r * k * .8, x * 2)), y < 0 ? M.dirtD : M.dirt, sm(.15, .7, col.c)); }
  // eyes, brows
  const eyes = [[f.n, -1, f.bw[0]], [f.f, 1, f.bw[1]]].map(([c, sd, bw]) => ({ c, sd, bw, on: c[2] > .053, pt: (u, v) => P([c[0] + sd * u * c[2], c[1] + v], FZ) }));
  at.near = P(f.n, FZ); at.far = P(f.f, FZ);
  for (const e of eyes) if (e.on) { ft += eye(G, C, X, e, o, col, wsc(e.c[2]), at); }
  // nose: a short line that becomes the outline
  const no = f.no * (1 - 0); if (no > .03) ft += brush(f.nose.map((p) => P(p, .3)), [.003, .008, .0125, .004].map((v) => v * k), mix(E.ink, col.skinS, .1), Math.round(Math.min(1, no) * 100) / 100);
  if (nz > .1) { const c7 = P([sk[7][0] - .05, sk[7][1]], .2), li = (.32 + .4 * X.pk) * nz * (1 - .55 * (1 - prof)); inn += fillP(curve([P([lerp(sk[5][0], sk[6][0], .45), lerp(sk[5][1], sk[6][1], .55)], .12), P([sk[6][0] + .04, sk[6][1]], .12), P([sk[7][0] + .03, sk[7][1]], .12), c7], [0, 1, 2, 3]), col.lip, li) + fillP(curve([P([sk[7][0] + .03, sk[7][1]], .12), P([sk[8][0] + .04, sk[8][1]], .12), P([lerp(sk[8][0], sk[9][0], .3), lerp(sk[8][1], sk[9][1], .3)], .12), P([sk[8][0] - .035, sk[8][1] + .004], .2), c7], [0, 1, 2, 4]), col.lip, li * 1.15); }
  if (X.lash > .3 && a > 34 && C.who === "tom") { const q = eyes[0], p0 = q.pt(-.42, .02), p1 = q.pt(-.36, .075), p2 = q.pt(-.12, .125); ft += brush([p0, p1, p2], [.003, .01, .002].map((v) => v * k * sm(34, 60, a)), mix(E.ink, col.skinS, .2)); }   // the crease a crying cheek pushes up (key I1)
  ft += mouth(G, C, X, f, mo, talk, col);
  at.mouth = P([f.m[0], f.m[1]], FZ); at.nose = skP[4]; at.chN = P(f.ch, FZ); at.chF = P(chX[1], .2);
  let svg = `<clipPath id="${id}"><path d="${d}"/></clipPath>`, behind = "";
  // the sliver of the far eye behind the bridge of the nose (key I6)
  const sv = sm(38, 42.5, a) * (1 - sm(52, 66, a)); if (sv > .05 && C.who === "tom") {
    const b = [sk[3][0] + .004, sk[3][1]], w = .034 * sv, S = [[b[0] - .02, b[1] - .12], [b[0] + w * .9, b[1] - .07], [b[0] + w * 1.05, b[1]], [b[0] + w * .75, b[1] + .05], [b[0] - .01, b[1] + .06]].map((p) => P(p, .12)), sd = curve(S, [0, 4]), i2 = uid("s"), shut = Math.max(clamp(o.blink ?? 0), 1 - clamp(X.open / .22)), eo = shut < .6;
    behind = fillP(sd, col.skin) + `<clipPath id="${i2}"><path d="${sd}"/></clipPath><g clip-path="url(#${i2})">` + (eo ? fillP(curve(oval(...P([b[0] + w * .6, b[1] - .006], .12), .03 * k, .042 * k)), col.white) + fillP(curve(oval(...P([b[0] + w * .85, b[1] - .004], .12), .017 * k, .032 * k)), col.iris) : "") + brush([P([b[0] - .01, b[1] - .05 + shut * .05], .12), P([b[0] + w * .6, b[1] - .052 + shut * .06], .12), P([b[0] + w * 1.4, b[1] - .035 + shut * .05], .12)], [.012, .018, .01].map((v) => v * k), E.ink) + `</g>` + line(curve(S, [], false), lw * .8);
    const v = -X.bi * .8; behind += brush([[b[0] - .005, b[1] - .16 + v], [b[0] + w * .6, b[1] - .135 + v], [b[0] + w * 1.0, b[1] - .1]].map((p) => P(p, .12)), [.024, .022, .004].map((q) => q * k), E.ink);
  }
  svg += behind + fillP(d, col.skin) + `<g clip-path="url(#${id})">${inn}${ft}</g>`;
  const w = skP.map((_, i) => lw * (i <= 10 ? 1 : i < 14 ? 1.08 : i === 14 ? lerp(1, .85, n0) : lerp(.9, i === 15 ? .35 : 0, n0))); svg += brush(skP.slice(1), w.slice(1), E.ink);
  for (const e of eyes) if (e.bw > .045 && (e.on || e.sd < 0)) svg += brow(G, C, X, e, o);
  if ((o.tears ?? 0) > 0) for (const e of eyes) if (e.on && (e.sd < 0 || o.tearSide === "both")) svg += tear(G, C, e, o.tears * (e.sd < 0 ? 1 : .82), o, col);
  const L = { near: at.near, far: at.far }, R = (n, fr) => s > 0 ? [fr, n] : [n, fr];   // yaw + shows his own right side
  [at.eyeL, at.eyeR] = R(L.near, L.far); [at.cheekL, at.cheekR] = R(at.chN, at.chF); at.chin = skP[10]; at.noseTip = at.nose;
  return { svg, skP, sk, f, at };
}
function eye(G, C, X, e, o, col, sq, at) {
  const { k, a, s } = G, { pt, sd } = e, h = C.eyeH * (1 - .14 * sm(50, 90, a)), op = X.open, up = h * .56 * op, lo = h * .44 * (1 - X.low) * clamp(op * 3), B = clamp(o.blink ?? 0), shut = Math.max(B, 1 - clamp(op / .22)), tom = C.who === "tom";
  const base = (u) => (tom ? .012 : 0) * -u * 1.6 * (1 - sm(50, 90, a) * 1.6), bow = lerp(X.arc, -.35, B * clamp(op / .22)), meet = (u) => base(u) + (bow > 0 ? .006 : .022) - bow * .1 * .4 * (1 - 4 * u * u);   // u -.5 inner .. .5 outer
  const U = tom ? [[-.5, .02], [-.42, -.72], [-.14, -1], [.16, -.82], [.36, -.42], [.5, .04]] : [[-.5, .1], [-.4, -.68], [-.1, -1.02], [.2, -.94], [.42, -.5], [.5, .06]], L = tom ? [[.5, .04], [.28, .66], [-.02, 1], [-.32, .82], [-.5, .02]] : [[.5, .06], [.34, .74], [.02, 1.04], [-.32, .8], [-.5, .1]];
  const Up = U.map(([u, v]) => pt(u, lerp(base(u) + v * up, meet(u), shut))), Lo = L.map(([u, v]) => pt(u, lerp(base(u) + v * lo, meet(u) + .001, shut))); let r = "";
  if (sd < 0) at.lash = Lo[2];
  // cried rims: one hard red crescent under the lid, a thin darker line in it, a tired line over the lid
  const red = clamp((o.redEyes ?? C.red) * (1 - col.c) * .9 + X.red * .45 * (1 - col.c)); if (red > .03) {
    const R = L.map(([u, v]) => [u, lerp(base(u) + v * lo, meet(u), shut)]), D1 = R.map(([u, v]) => pt(u * 1.1, v)), D2 = R.slice().reverse().map(([u, v]) => pt(u * 1.12, v + (.05 + .018 * red) * (1 - 3.2 * u * u) + .004)); r += fillP(curve([...D1, ...D2], [0, 4, 5, 9]), col.red, .3 + .5 * red) + brush([1, 2, 3].map((i) => pt(R[i][0], R[i][1] + .03)), [.002, .007, .002].map((v) => v * k), mix(col.red, E.ink, .4), .4 + .5 * red);
    if (op > .3 && shut < .7) r += fillP(curve([...Up, ...U.slice().reverse().map(([u, v]) => pt(u * 1.04, lerp(base(u) + v * up * 1.24, meet(u) - .01, shut)))], [0, 5, 6, 11]), col.red, .35 * red); }
  if (shut < .96) {
    const D = curve([...Up, ...Lo.slice(1, -1)], [0, 5]), id = uid("e"), ir = C.iris * X.iris, w = e.c[2], fw = tom ? .5 * sm(20, 44, a) : .3 * sm(16, 50, a);
    const lx = clamp(((o.look?.[0] ?? 0) + X.lx * (o.look ? .4 : 1)) * s * sd + (sd < 0 ? -fw : fw * .6), -1, 1) , ly = clamp((o.look?.[1] ?? 0) + X.ly * (o.look ? .4 : 1), -1, 1);
    const ic = pt(lx * (.5 - ir * .75 * sq / w), -h * .02 + ly * h * .3 + (op < 1 ? (1 - op) * h * .16 : 0)), sqi = lerp(1, sq, .75) * (1 - .22 * sm(30, 60, a)), rx = ir * k * sqi, ry = ir * k * 1.08, rot = G.roll * D2R;
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, col.white) + `<g clip-path="url(#${id})">`
      + fillP(curve(oval(...ic, rx + .006 * k, ry + .006 * k, rot)), mix(col.iris, E.ink, .62)) + fillP(curve(oval(...ic, rx, ry, rot)), col.iris) + fillP(curve(oval(ic[0], ic[1] + ry * .42, rx * .62, ry * .4, rot)), mix(col.iris, M.white, .32), .8) + fillP(curve(oval(...ic, rx * .5, ry * .52, rot)), E.pupil)
      + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => pt(u, lerp(base(u) + v * up * .74, meet(u), shut)))), [0, 5, 6, 11]), col.skinS, .55)
      + fillP(curve(oval(ic[0] + rx * .36, ic[1] - ry * .4, (tom ? .0095 : .014) * k, (tom ? .0115 : .016) * k)), E.glint);
    const fillW = clamp(o.fill ?? (X.wet > .9 ? .35 : 0)); if (fillW > .02) { const y1 = lo - fillW * .055, wv = (u) => .004 * Math.sin(u * 9 + (o.t ?? 0) * 3); r += fillP(curve([[-.6, y1 + .01], [-.3, y1 + wv(-.3)], [0, y1 + .004 + wv(0)], [.3, y1 + wv(.3)], [.6, y1 + .01], [.6, lo + .05], [-.6, lo + .05]].map(([u, v]) => pt(u, base(u) + v)), [0, 4, 5, 6]), E.tear, .72) + brush([-.36, -.1, .16, .36].map((u) => pt(u, base(u) + y1 + .003 + wv(u))), [.001, .007, .006, .001].map((v) => v * k), E.tearL); }
    r += `</g>` + brush(Lo, [.004, .009, .01, .008, .003].map((v) => v * k), mix(E.ink, col.skinS, .12));
    if (X.wet > .1) r += brush([Lo[1], Lo[2], Lo[3]].map(([x, y]) => [x, y - .006 * k]), [.001, .009, .001].map((v) => v * k * Math.min(1.2, X.wet)), E.tearL, .9);
  }
  const W = C.lash * k * lerp(1, .86, shut), wg = C.wing, e5 = U[5], y5 = lerp(base(.5) + e5[1] * up, meet(.5), shut);
  r += brush([...Up.slice(0, 5), pt(.5, y5), pt(.5 + .1 * wg, y5 - .02 * wg)], (shut > .5 ? [1.0, 1.2, 1.1, .95, .7, .45, .08] : [.55, 1, 1.12, 1, .85, .6, .08]).map((v) => v * W), E.ink);
  if (op > .45 && shut < .6) r += brush(U.slice(1, 5).map(([u, v]) => pt(u * .94, base(u) + v * up - .028)), [.001, .007, .007, .001].map((v) => v * k * (1 - shut)), mix(col.skinS, E.ink, .3));   // lid crease
  if (X.lash > .1 && (shut > .5 || op < .7)) for (const [u, dx, dy] of [[-.46, -.14, -.05]]) { const q = [u, lerp(base(u) + (u < 0 ? 0 : lo * .8), meet(u), shut)]; r += brush([pt(...q), pt(u + dx * .5, q[1] + dy * .6), pt(u + dx, q[1] + dy)], [.013, .009, .002].map((v) => v * k * X.lash), E.ink); }   // lashes stuck together by the wet
  if (X.crow > .1) for (const q of [-.018, .02]) r += brush([pt(.56, .012 + q * .3), pt(.66, .008 + q * 1.1), pt(.74, q * 1.9)], [.003, .0075, .001].map((v) => v * k * X.crow), mix(col.skinS, E.ink, .4));
  return r;
}
function brow(G, C, X, e, o) {
  const { k, s } = G, B = clamp(o.blink ?? 0), up = (X.open > 1 ? (X.open - 1) * .06 : 0) - B * .006, sk = X.skew * (e.sd < 0 ? -.006 : .026), pf = 1 - .45 * sm(36, 80, G.a), bi = X.bi * pf, bo = X.bo * pf, sad = Math.max(0, bi - bo) * .16, li = .012 * sm(16, 42, G.a) + .013 * sm(55, 85, G.a), D = [bo + li, bo * .75 + X.ba * .6 - sad * .3 + li, X.ba + (bi + bo) * .5 - sad * .6 + li, bi * .75 + X.ba * .5 - sad * .4 + li, bi + li], U = [.52, .27, 0, -.27, -.5];
  return brush(U.map((u, i) => G.P([e.c[0] + e.sd * (u * e.bw - X.kn * i / 4), e.c[1] + C.brow[i] - D[i] - up - sk * (i < 4 ? 1 : .5)], .27)), [.1, .7, 1, .98, .34].map((v) => v * C.browW * k * (e.sd > 0 ? sm(.045, .1, e.bw) : 1)), (o.clay ?? 0) > 0 && C.who === "tom" ? mix(E.ink, M.clayD, .3 * o.clay) : E.ink);
}
function mouth(G, C, X, f, mo, talk, col) {
  const { k, lw, P } = G, [cx, cy, hn, hf] = f.m, wd = X.mw * lerp(1, .82, talk * (1 - X.mr)) * lerp(1, .78, X.mr * clamp(mo * 14)) * (1 - .3 * X.pk), F = ([u, y], up = 0) => P([cx + u * (u < 0 ? hn : hf) * wd, y], .28), N = 9, up = [], lo = [], ink = mix(E.ink, col.lip, .18);
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1) * 2 - 1, arc = 1 - u * u, side = 1 - X.mx * u, y = cy + X.ms * .02 * (arc * 1.5 - 1) * side, b = Math.sqrt(arc), o1 = lerp(b, Math.min(1, b * 1.35), X.sq);
    up.push([u, y - mo * o1 * lerp(.42, .55, X.mr) * (X.ms > .6 ? .35 : 1)]); lo.push([u, y + mo * o1 * (X.ms > .6 ? 1.25 : .95)]);
  }
  const Pu = up.map((p) => F(p)), Pl = lo.map((p) => F(p)); let r = "";
  // the lower lip: one soft hard-edged shape, no lipstick
  const dy = (.021 + .012 * X.pk) * k, lp = Pl.slice(2, 7), c1 = Math.cos(G.roll * D2R), s1 = Math.sin(G.roll * D2R); if (G.a < 60) r += fillP(curve([...lp, ...lp.slice(1, -1).reverse().map(([x, y], i) => { const q = dy * (1 - ((i - 1) / 2) ** 2 * .35); return [x - s1 * q, y + c1 * q]; })], [0, 4]), col.lip, .5 + .3 * X.pk);
  if (X.pk > .1 && G.a < 60) { const uq = Pu.slice(2, 7); r += fillP(curve([...uq, ...uq.slice(1, -1).reverse().map(([x, y], i) => { const q = -.018 * k * X.pk * [.8, .75, .8][i]; return [x - s1 * q, y + c1 * q]; })], [0, 4]), col.lip, .7); }
  if (mo > .004) {
    const D = curve([...Pu, ...Pl.slice(1, -1).reverse()], [0, N - 1]), id = uid("m"), tg = F([-.15, cy + mo * (X.ms > .6 ? 1.35 : 1.05)]);
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, mix(E.ink, M.lip, .16)) + (mo > .026 ? `<g clip-path="url(#${id})">${fillP(curve(oval(...tg, Math.max(.02, (hn + hf) * wd * .42) * k, mo * .55 * k, G.roll * D2R)), mix(M.lip, M.red, .3), sm(.026, .04, mo))}</g>` : "") + line(D, Math.max(2, lw * .55), E.ink);
  } else r += brush(Pu, [.25, .65, .9, 1, 1, 1, .9, .65, .25].map((v) => v * C.lipW * k), ink);
  if (X.ms > .5) for (const i of [0, N - 1]) { if (i && G.a > 36) continue; const d = i ? 1 : -1, c = up[i], q = .016; r += brush([[c[0] - d * .03, c[1] + .008], [c[0] + d * .1, c[1] - .004], [c[0] + d * .12, c[1] - q]].map((p) => F(p)), [.002, .009, .001].map((v) => v * k * sm(.5, 1, X.ms)), ink); }
  return r;
}
function tear(G, C, e, u, o, col) {
  if (u <= .02) return ""; const { k, P, a } = G, X0 = e.c[0] - e.sd * .1 * e.c[2], y0 = e.c[1] + C.eyeH * .38 + .022, run = sm(.15, 1, u), prof = sm(36, 80, a) * (e.sd < 0 ? 1 : 0);
  const path = (v) => { const y = y0 + v * .24; return P([X0 + e.sd * lerp(.02, -.02, prof) * Math.sin(v * 2.6) + .03 * prof * v - e.sd * .012 * v, y], .27); }, r = (.026 + .006 * (C.who === "nell" ? 1 : 0)) * k * sm(0, .25, u), p = path(run), c0 = o.tearCol === "milk" ? E.milk : E.tear, edge = mix(col.skinS, E.ink, .25); let s = "";
  if (run > .05) { const T = [0, .33, .66, 1].map((q) => path(run * q)); s += brush(T, [.012, .017, .02, .03].map((v) => v * k + Math.max(1.5, .008 * k)), edge, .7) + brush(T, [.012, .017, .02, .03].map((v) => v * k), c0); }
  const D = curve([[p[0], p[1] - r * 2], [p[0] + r * .95, p[1] + r * .15], [p[0], p[1] + r * 1.15], [p[0] - r * .95, p[1] + r * .15]], [0]);
  return s + `<path d="${D}" fill="${c0}" stroke="${edge}" stroke-width="${R1(Math.max(1.2, .009 * k))}"/>` + brush([[p[0] - r * .45, p[1] - r * .3], [p[0] - r * .5, p[1] + r * .3], [p[0] - r * .1, p[1] + r * .75]], [.1, r * .34, .1], E.tearL);
}
function ear(G, C, c, col, far = 0) {
  const { k, P, lw } = G, [cx, cy, rx, ry] = c, q = (u, v) => P([cx + (far ? -u : u) * rx, cy + v * ry], -.04);
  const O = [[.72, -.72], [.2, -1.02], [-.5, -.86], [-.98, -.25], [-.92, .35], [-.5, .85], [.1, 1.05], [.62, .92]].map((p) => q(...p)), D = curve([...O, q(.9, .1)], []);
  return fillP(D, col.skin) + line(curve(O, [], false), lw * .92) + (rx > .04 ? brush([[-.05, -.52], [.32, -.6], [.52, -.3], [.42, .02], [.12, .28], [.02, .58]].map((p) => q(-p[0], p[1])), [.003, .012, .0135, .012, .009, .002].map((v) => v * k), E.ink) : "");
}
function finish(o, C, G, back, front, at, F) {
  at.neckTop = G.P([lerp(0, -.1, sm(0, 45, G.a)) * (1 - sm(100, 180, G.a)), .4], -.02);
  logHead({ owner: o.owner ?? C.who, head: [o.x, o.y], rot: G.roll, headH: G.k, headW: .95 * G.k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: [at.neckTop[0] - Math.sin(G.roll * D2R * .5) * .4 * G.k, at.neckTop[1] + Math.cos(G.roll * D2R * .5) * .4 * G.k], k: 1, view: G.a < 60 ? "front" : G.a < 110 ? "side" : "back", hidden: true });
  const { crown, chin, mouth, eyeL, eyeR, earL, earR, cheekL, cheekR, neckTop, lash, noseTip, plaitTie } = at; return { back, front, at: { crown, chin, mouth, eyeL, eyeR, earL, earR, cheekL, cheekR, neckTop, lash, noseTip, plaitTie } };
}

// ---------- TOM ----------
export function tomHead(o) {
  const G = geo(o, -30), { k, a, s, lw, hs } = G, X = expression(TOM_EXPR, o), col = colours(o, "tom"), lag = lagOf(o, k), t = o.t ?? 0, seed = o.seed ?? 1, R = rimOf(o, s), hy = Math.min(G.hy, 95);
  const HP = ([x, y], z) => G.put(x * hs, y * Math.cos(G.pitch * D2R) + z * Math.sin(G.pitch * D2R));
  const pts = (it, z, i0 = 0) => { const K = keyed(HY, it.K, hy), N = K.length, sw = it.kind === "cap" || it.kind === "shade" ? 0 : it.kind === "line" ? 0 : it.swayK ?? 1, br = Math.sin(t * 1.7 + seed + i0 * 1.3) * .007 * k; return K.map((p, i) => { const q = HP(p, z), w = sw * Math.sin(Math.PI * i / (N - 1)) ** 1.4; return [q[0] + (lag[0] + br) * w, q[1] + (lag[1] + br * .4) * w]; }); };
  const lock = (it, z, i) => { const p = pts(it, z, i), dk = (it.dark ?? 0) * (it.darkTo === undefined ? 1 : 1 - sm(60, 90, hy)), x = it.X ? keyed(HY, it.X, hy).map((q) => HP(q, z)) : [], N = p.length, c = dk ? mix(col.hair, col.hairS, Math.min(1, dk)) : col.hair; return fillP(curve([...p, ...x], [0, N - 1, ...it.tips, ...x.map((_, j) => N + j)]), c) + line(curve(p, it.tips, false), lw * .92) + (R && it.kind === "lock" ? rimRun(p, R, k, .012) : ""); };
  const capP = pts(CAP, -.05), capD = curve(capP, []);
  let hb = `<path d="${capD}" fill="${col.hair}" stroke="${E.ink}" stroke-width="${R1(lw * 1.9)}" stroke-linejoin="round"/>`; hb = lock(BACKLOCKS[0], -.1, 9) + hb + fillP(capD, col.hair);
  if (R) hb += rimRun(capP, R, k, .013);
  BACKLOCKS.slice(1).forEach((it, i) => { hb += lock(it, -.06, i); });
  const fz = .22, frP = pts(FRINGE, fz, 20), frX = keyed(HY, FRINGE.X, hy).map((q) => HP(q, fz)), c1 = Math.cos(G.roll * D2R), s1 = Math.sin(G.roll * D2R), sh = .04 * k, shd = fillP(curve([...frP, ...frX].map(([x, y]) => [x - s1 * sh, y + c1 * sh]), [...FRINGE.tips, 20, 21, 22, 23]), col.skinS, .55);
  const F = face(G, TOM, X, o, col, shd), f = F.f, at = F.at;
  let ears = ear(G, TOM, f.ear, col); if (a < 12) ears = ear(G, TOM, f.fear, col, 1) + ears;
  let hf = lock(FRINGE, fz, 20);
  for (const it of SHADES) hf += fillP(curve(pts(it, .1), it.tips), col.hairS);
  // light strokes: short hand-made marks beside the swoop
  const strokes = [[[-.33, -.3], [-.27, -.335], [-.2, -.345]], [[.0, -.44], [.08, -.455], [.17, -.435]], [[-.36, -.13], [-.31, -.17], [-.25, -.19]]], st42 = [[[165, 300], [215, 265], [265, 250]], [[430, 168], [500, 170], [570, 172]], [[205, 385], [245, 355], [300, 345]]], st90 = [[[300, 460], [360, 475], [440, 465]], [[620, 210], [690, 215], [760, 260]], [[640, 420], [720, 425], [800, 435]]];
  if (k > 230) strokes.forEach((p, i) => { const q = keyed(HY, [p.map(warp), p, st42[i].map(f42), st90[i].map(f90)], hy).map((v) => HP(v, .05)); hf += brush(q, [.002, .017, .002].map((v) => v * k), col.hairL, .9); });
  for (const [w, it] of LINES) { const p = pts(it, .1), n = p.length; hf += brush(p, p.map((_, i) => (i === 0 || i === n - 1 ? .15 : .75 + .35 * Math.sin(Math.PI * i / (n - 1))) * w * .0165 * k), E.ink); }
  FRONTLOCKS.forEach((it, i) => { hf += lock(it, .04, 11 + i); if (!i) hf += fillP(curve(pts(DEEP, .04), DEEP.tips), col.hairS); });
  const rf = R ? rimRun(F.skP, R, k, .011) : "";
  const e1 = G.P(f.ear.slice(0, 2), -.04), e2 = G.P(f.fear.slice(0, 2), -.04); [at.earL, at.earR] = s > 0 ? [e2, e1] : [e1, e2]; at.crown = G.P([lerp(-.02, -.12, sm(40, 90, a)), -.495], -.05);
  return finish(o, TOM, G, "", hb + F.svg + rf + ears + hf, at, F);
}

// ---------- NELL ----------
const ballPts = (L) => L.map(([lo, la]) => { const c = Math.cos(la * D2R); return [Math.sin(lo * D2R) * c * .39, -.055 - Math.sin(la * D2R) * .41, Math.cos(lo * D2R) * c * .46 - .05]; });
function ballStroke(G, L, w) { const q = ballPts(L), v = q.map((p) => sm(-.03, .1, G.Z(p))), N = q.length, ws = q.map((_, i) => (i === 0 || i === N - 1 ? .12 : 1) * w * G.k * v[i]); let i0 = 0, i1 = N - 1; while (i0 < i1 && ws[i0 + 1] < .6) i0++; while (i1 > i0 && ws[i1 - 1] < .6) i1--; return i1 - i0 < 1 ? null : { pts: q.slice(i0, i1 + 1).map((p) => G.Q(p)), ws: ws.slice(i0, i1 + 1) }; }
export function nellHead(o) {
  const G = geo(o, -999), { k, a, s, lw, P, Q, Z } = G, X = expression(NELL_EXPR, o), col = colours(o, "nell"), lag = lagOf(o, k), t = o.t ?? 0, seed = o.seed ?? 1, R = rimOf(o, s), br = Math.sin(t * 1.6 + seed) * .006 * k;
  const cap = keyed(NCAP.y, NCAP.T, a), capP = cap.map((p, i) => P(p, i > 3 && i < 11 ? -.1 : -.05)), capD = curve(capP, []);
  const wisp = (L, w = .02, j = 0) => { const n = L.length, p = L.map((q, i) => { const v = Q(q), f = (i / (n - 1)) ** 1.5; return [v[0] + (lag[0] * 1.2 + br * 1.6 + Math.sin(t * 2.1 + j * 2 + seed) * .008 * k) * f, v[1] + lag[1] * f]; }); return brush(p, p.map((_, i) => ((i === n - 1 ? .1 : 1 - .4 * i / n) * w + .016) * k), E.ink) + brush(p, p.map((_, i) => (i === n - 1 ? .1 : 1 - .5 * i / n) * w * k), col.hair); };
  let hb = wisp([[.02, -.44, -.05], [.09, -.53, -.03], [.17, -.55, .02]], .012, 1) + wisp([[-.1, -.42, -.2], [-.19, -.5, -.22], [-.27, -.49, -.2]], .012, 2) + `<path d="${capD}" fill="${col.hair}" stroke="${E.ink}" stroke-width="${R1(lw * 1.05)}" stroke-linejoin="round"/>` + (R ? rimRun(capP, R, k, .015) : "");
  let fr = "", F = null, at = {}, ears = "", shd = "";
  const edge = keyed(NSKIN.y, NSKIN.T, a)[2][0] + .04, LN = 11, onHead = (p) => { const z = Z(p), v = Q(p), far = p[0] * s > 0 ? sm(.17, 0, z) : a > 90 ? sm(0, -.12, z) : 0; if (far <= 0) return v; const y0 = Math.min(p[1], lerp(.06, -.17, sm(30, 88, a))), T = P([Math.max(edge - Math.max(0, -.2 - y0) * .55, .1), y0], .05); return [lerp(v[0], T[0], far), lerp(v[1], T[1], far)]; };
  if (a < 150) {
    const lp = NLINE.map(onHead), co = [0, 5, 10], c1 = Math.cos(G.roll * D2R), s1 = Math.sin(G.roll * D2R), sh = .034 * k, D = curve(lp, co); shd = fillP(curve(lp.map(([x, y], i) => i < LN ? [x - s1 * sh, y + c1 * sh] : [x, y]), co), col.skinS, .5);
    fr = fillP(D, col.hair) + line(curve(lp.slice(0, LN), co, false), lw * .82);
    for (const [w, ...L] of NLOCKS) { const c = L[1][0], vis = sm(-.02, .08, Z(L[1])); if (vis < .3 || (c > .2 || c < -.2) && a > 70 && c * s > 0) continue; const q = L.map((p, i) => { const v = Q(p); return [v[0] + (lag[0] + br) * i * .5, v[1] + lag[1] * i * .4]; }), dx = q[2][0] - q[0][0], dy = q[2][1] - q[0][1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w * k * .5, ny = dx / l * w * k * .5, O = [[q[0][0] + nx, q[0][1] + ny], [q[1][0] + nx * .8, q[1][1] + ny * .8], q[2], [q[1][0] - nx * .8, q[1][1] - ny * .8], [q[0][0] - nx, q[0][1] - ny]]; { const wd = [.15, .72, .6].map((v) => v * lw); fr += fillP(curve(O, [0, 2, 4]), col.hair) + brush([O[0], O[1], O[2]], wd, E.ink) + brush([O[4], O[3], O[2]], wd, E.ink); } }
    F = face(G, NELL, X, o, col, shd); at = F.at; ears = ear(G, NELL, F.f.ear, col); if (a < 22) ears = ear(G, NELL, F.f.fear, col, 1) + ears;
  } else { const e = (sd) => Q([sd * .345, .16, -.08]); for (const sd of [-1, 1]) { const c = e(sd), D = curve(oval(c[0] + sd * G.cy * .03 * k, c[1], .055 * k, .085 * k)); ears += `<path d="${D}" fill="${col.skin}" stroke="${E.ink}" stroke-width="${R1(lw * .9)}"/>`; } const c0 = P([0, .4], .1), f0 = [0, .05, .3]; hb = ears + hb; ears = ""; Object.assign(at, { mouth: Q([0, .33, .32]), chin: P([0, .497], .1), noseTip: Q(f0), eyeL: Q([.15, .07, .28]), eyeR: Q([-.15, .07, .28]), cheekL: Q([.21, .22, .22]), cheekR: Q([-.21, .22, .22]), lash: c0 }); }
  if (F) { at.earL = Q([.345, .16, -.08]); at.earR = Q([-.345, .16, -.08]); } else { at.earL = Q([.345, .16, -.08]); at.earR = Q([-.345, .16, -.08]); }
  at.crown = P([cap[0][0], -.5], -.05);
  // strokes that run from the parting round the skull into the plait
  let sh = ""; for (const [w, ...L] of NLIGHT) { const b = ballStroke(G, L, w); if (b) sh += brush(b.pts, b.ws, col.hairL, .85); }
  for (const [w, ...L] of NINK) { const b = ballStroke(G, L, w); if (!b) continue; const dn = b.pts.map(([x, y], i) => [x, y + b.ws[i] * .9]); sh += brush(dn, b.ws.map((v) => v * 1.7), col.hairS) + brush(b.pts, b.ws, E.ink); }
  { const b = ballStroke(G, [[14, 58], [12, 78], [165, 80], [178, 50], [180, 26]], .012); if (b && a > 100) sh += brush(b.pts, b.ws, mix(E.ink, col.hairS, .3)); }
  const B = plait(o, G, col, lag), over = a > 100;
  if (B) at.plaitTie = B.tie;
  const pb = B ? B.svg : "", side = B?.side;
  return finish(o, NELL, G, side === "back" && !over ? pb : "", (side === "front" ? pb : "") + hb + (F ? F.svg : "") + (R && F ? rimRun(F.skP, R, k, .011) : "") + ears + fr + sh + (side === "back" && over ? pb : ""), at, F);
}
// a loose plait: five soft lobes, a dull red ribbon with two ends, an open tuft, strands that have come out
function plait(o, G, col, lag) {
  const B = o.plait ?? {}; if (B.none) return null; const { k, a, s, P, Q, lw } = G, t = o.t ?? 0, seed = o.seed ?? 1, side = B.side ?? (a > 110 ? "back" : "front"), len = B.len ?? 1, sh = (B.shoulder ?? (s < 0 ? "right" : "left")) === "right" ? 1 : -1;
  const near = sh === -s, root = side === "back" ? (a > 100 ? Q([0, .24, -.36]) : Q([-.1 * s, .3, -.3])) : P([near ? lerp(-.33, -.4, sm(10, 60, a)) : lerp(.33, .2, sm(0, 40, a)), lerp(.2, .27, sm(10, 60, a))], -.1), J = 13, LL = 1.06 * len * k, c = [];
  for (let i = 0; i < J; i++) { const u = i / (J - 1); c.push([root[0] + (sh * .09 * Math.sin(u * 2.2) * (side === "front" ? 1 : .3) + (B.lean ?? 0) * u * u + Math.sin(t * 1.55 - u * 1.5 + seed) * .012 * u) * k + lag[0] * 1.7 * u ** 1.2, root[1] + u * LL + lag[1] * u]); }
  const at = (u) => { const q = clamp(u) * (J - 1), i = Math.min(J - 2, Math.floor(q)), v = q - i, p = c[i], n = c[i + 1], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return { p: [lerp(p[0], n[0], v), lerp(p[1], n[1], v)], d: [(n[0] - p[0]) / l, (n[1] - p[1]) / l] }; }, loc = (u, x, y) => { const q = at(u); return [q.p[0] - q.d[1] * x + q.d[0] * y, q.p[1] + q.d[0] * x + q.d[1] * y]; };
  const N = 4, tie = .62, W = (u) => (.108 - .045 * u) * k, w0 = W(tie); let r = "";
  const both = (p, co, c1, w) => `<path d="${curve(p, co)}" fill="${c1}" stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
  r += both([[-.5, 0], [-1.05, .09], [-1.0, .2], [-.55, .3], [-.1, .37], [.05, .27], [.32, .335], [.85, .2], [.95, .1], [.5, 0]].map(([x, y]) => loc(tie + y, x * w0, 0)), [0, 4, 5, 6, 9], col.hair, lw * .85) + brush([[-.3, .06], [-.45, .15], [-.2, .28]].map(([x, y]) => loc(tie + y, x * w0, 0)), [.002, .02, .002].map((v) => v * k), col.hairL) + brush([[.12, .05], [.2, .14], [.08, .24]].map(([x, y]) => loc(tie + y, x * w0, 0)), [.002, .011, .002].map((v) => v * k), E.ink);
  for (let i = N - 1; i >= 0; i--) {
    const u0 = i / N * tie, L = tie / N * 1.5 * LL, q = i % 2 ? 1 : -1, w = W(u0) * (1 + .1 * hash(seed + i * 3.3)), p = [[-.62, -.3], [.1, -.44], [.9, -.08], [1.08, .45], [.7, 1.02], [-.1, 1.22], [-.62, .85], [-.9, .3]].map(([x, y]) => loc(u0, x * w * q, y * L)), g = (A) => A.map(([x, y]) => loc(u0, x * w * q, y * L));
    r += both(p, [5], col.hair, lw * .85) + fillP(curve(g([[-.62, .82], [-.1, 1.16], [.6, .98], [.1, .92], [-.35, .55], [-.85, .3]]), [1, 5]), col.hairS) + brush(g([[.3, -.02], [.66, .3], [.55, .72]]), [.003, .024, .003].map((v) => v * k), col.hairL);
  }
  for (const [u, x, dx, dy] of [[.12, 1.0, .55, .1], [.36, -1.0, -.6, .12], [.5, .95, .5, .13]]) r += brush([loc(u, x * W(u) * .9, 0), loc(u + dy * .5, (x + dx * .7) * W(u), 0), loc(u + dy, (x + dx) * W(u), 0)], [.018, .015, .004].map((v) => v * k), E.ink) + brush([loc(u, x * W(u) * .8, 0), loc(u + dy * .5, (x + dx * .68) * W(u), 0), loc(u + dy * .94, (x + dx * .96) * W(u), 0)], [.009, .006, .002].map((v) => v * k), col.hair);
  for (const [x1, x2, y] of [[-1.25, -.85, .15], [1.15, .95, .17]]) r += both([loc(tie, x1 * .15 * w0, 0), loc(tie + .05, x1 * w0, 0), loc(tie + y, x1 * w0 * 1.12, 0), loc(tie + y - .025, x2 * w0 * .85, 0), loc(tie + .06, x2 * w0 * .55, 0)], [0, 2, 3], M.ribbon, lw * .7);
  r += both([[-.66, -.022], [.66, -.022], [.72, .03], [-.72, .03]].map(([x, y]) => loc(tie + y, x * w0, 0)), [0, 1, 2, 3], M.ribbon, lw * .75) + brush([[-.4, -.004], [0, .002], [.4, -.004]].map(([x, y]) => loc(tie + y, x * w0, 0)), [.002, .008, .002].map((v) => v * k), mix(M.ribbon, M.white, .35));
  return { svg: r, side, tie: at(tie).p };
}

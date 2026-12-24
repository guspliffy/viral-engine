// THE CURUPIRA, ITS HEAD: a burnt wooden face with a jaw that hangs far too long. Designed + coded by Opus (creative director), 24 Dec 2026, from creature-face-v2 / key-i1-v3. Second painting (M3): ONE carved skull, calm, two black holes, a jaw on burnt fibres.
// ============================== USAGE ==============================
//   import { head, inLeaves, hairOnly, hairShadow, faceFull } from "./folklore/cast/curupira-head.mjs";     CU.resetIds() + CU.mood() first, once per frame
//   const H = head({ x, y, h, yaw, pitch, roll, t, ... })  -> { back, front, svg, at: { eyeL, eyeR, mouth, jawTip, crown, neck, brow } }     DRAW ORDER: H.back, (the body), H.front
//      x, y   middle of the face; h = px from the hairline (where the parting is) to the jaw tip at jaw .85. The hair stands .1 h higher and is .8 h wide. CP.VIEWS[..].people.it = [x, y, h]
//      yaw -90..90 (+ = looks to screen right)   pitch (+ = looks down)   roll (+ = tips clockwise)   t seconds (breath, flames; loops of 2 s and 4 s)
//      jaw 0..1 (.85 = how it always hangs; 0 = half open, it never shuts; 1 only in the scare; change it slowly, never with a voice)   throat 0..1 (ember in the throat: 1 while a copied voice speaks, it flickers by itself; the mouth stays still)
//      look [x, y] -1..1 (the two cold points move in their holes)   cracks 0..1 (1)   dim 0..1 (the wood sinks into the dark; eyes, cracks, throat stay)   fire 0..1 (1; 0 = the hair burnt down)
//      lit { from: [x, y] screen px, a: 0..1 } = his pale lantern on the wood, from below or the side   rim 0..1 (1; its own fire on the edges)   wind, calm, len, lick, hair: false (no mane), neck: false (no short neck stump: a body or shoulders are there)   lod 0..3 (left out = by h: 200, 330, 800 px; a push that crosses one of these passes a fixed lod, or the detail pops)
//      at: eyeL / eyeR = SCREEN left / right eye (null when turned away), neck = where the neck enters the skull (lay the end of the body's neck here, about .2 h wide), brow, crown (top of the skull)
//   faceFull({ t, u 0..1, throat, lit, x, y, h, ... })  -> svg      shot 12C at CP.VIEWS.FACE (its numbers are the defaults): the richest picture, with neck cords, collar bones, shoulders, ferns, orchid and hair fire down to both lower corners (yaw within +-8). u = the slow push of the jaw (.85 -> 1) and the head coming nearer
//   inLeaves({ x, y, k, open 0..1, throat, t, look })  -> svg       states 0 and 1 (4B, 6B), draw it INTO the black hole between the leaves; k = px like h of head(). open 0 = only two points, 1 = the whole burnt skull, guessed in the dark (dim .72): teeth, ember, a green rim of leaf light, the bones lit from the throat. The hole behind it must be dark (E.hole)
//   hairOnly({ x, y, h, t, near 0..1, yaw, roll })  -> svg          state 5 (13): in the dark only the burning mane and two points; near 0 = far off and small (.4 h, dark red), 1 = h
//   hairShadow({ x, y, h, t, yaw, roll, col, a })  -> svg           flat shadow of head + mane with moving edges (21B); yaw 72 by itself, so that the hanging jaw and the teeth show
//   The mouth never grins, never moves with a voice. No light blobs: put its orange light on the set yourself.
// ===================================================================
import * as CU from "../../legend-cu-look.mjs";
import * as CP from "../../legend-cu-plan.mjs";
import { mane, sparks, frame, lodOf, flameBody } from "./curupira-fire.mjs";
import { curve, sample, bust } from "./curupira-body.mjs";
const { M, E, INK, lerp, clamp, mix, uid } = CU;
const D2R = Math.PI / 180, TAU = Math.PI * 2, f1 = (v) => Math.round(v * 10) / 10;
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const fill = (d, c, a = 1) => (d ? `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
const inked = (d, c, w, col = INK) => (d ? `<path d="${d}" fill="${c}" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" paint-order="stroke"/>` : "");
const clip = (d, inner) => { if (!inner || !d) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
// a carved line: swells in the middle (0), or thick at its start (1), along a smooth path
function carve(P, w, mode = 0) { if (P.length < 2) return ""; const S = sample(P, P.length > 3 ? 7 : 5), n = S.length - 1, A = [], B = []; if (S.len < w * 1.6) return ""; S.forEach((c, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / n, k = w / 2 * (mode ? (1 - u) ** .7 : Math.sin(Math.PI * clamp(u * .92 + .04)) ** .7); A.push([c[0] - (b[1] - a[1]) / l * k, c[1] + (b[0] - a[0]) / l * k]); B.unshift([c[0] + (b[1] - a[1]) / l * k, c[1] - (b[0] - a[0]) / l * k]); }); return curve([[...A[0], 1], ...A.slice(1, -1), [...A[n], 1], ...B.slice(1, -1)]); }

// ---------------------------------------------------------------- the face is carved in the pixels of the painting (creature-face-v2: middle x 378, hairline y 285, jaw tip y 1105 = 820 px) and laid on two turned bodies: skull and jaw
const PX = 820, X0 = 378, Y0 = 285, Yn = (y) => (y - Y0) / PX - .5;
// y, half width, depth to the front, depth to the back (px)
const surface = (ROW) => { const row = (y) => { let i = 0; while (i < ROW.length - 2 && ROW[i + 1][0] < y) i++; const A = ROW[i], B = ROW[i + 1], u = clamp((y - A[0]) / (B[0] - A[0])); return [1, 2, 3].map((k) => lerp(A[k], B[k], u)); }, EX = 2 / 2.3, sp = (v) => Math.sign(v) * Math.abs(v) ** EX;
  return { row, az: (x, y) => { const q = clamp((x - X0) / row(y)[0], -1, 1); return Math.sign(q) * Math.asin(Math.abs(q) ** (1 / EX)) / D2R; }, pt: (a, y) => { const [w, f, b] = row(y), c = sp(Math.cos(a * D2R)); return [w * sp(Math.sin(a * D2R)), y, (c > 0 ? f : b) * c]; } }; };
const SK = surface([[196, 20, 18, 20], [206, 78, 70, 90], [222, 116, 112, 140], [250, 150, 150, 175], [285, 166, 166, 192], [335, 172, 180, 198], [400, 174, 192, 198], [440, 175, 204, 192], [475, 174, 200, 186], [505, 173, 176, 176], [540, 178, 184, 164], [582, 189, 194, 140], [612, 184, 196, 110], [636, 168, 192, 70], [652, 146, 188, 30], [672, 116, 186, -10], [700, 92, 184, -30], [712, 86, 178, -40]]);
const JW = surface([[840, 97, 150, 30], [900, 95, 158, 34], [950, 92, 164, 30], [990, 82, 168, 20], [1030, 68, 170, 5], [1072, 56, 166, -15], [1098, 44, 156, -30], [1106, 34, 146, -40]]);
const mir = (P, dx = 0, dy = 0) => P.map(([x, y, c]) => [2 * X0 - x + dx, y + dy, c]);
const ring = (cx, cy, rx, ry, a0, a1, n = 6) => Array.from({ length: n }, (_, i) => { const a = lerp(a0, a1, i / (n - 1)) * D2R; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const EYE_L = [287, 514, 62, 61], EYE_R = [463, 529, 64, 66];
// light planes: [shape, normal x, normal y]    shadow shapes, lines: [points, width], cracks
const LIGHT = [
  [[[330, 306], [352, 296], [402, 298], [424, 312], [430, 352], [404, 358], [378, 362], [344, 356], [322, 350]], 0, -.5],
  [[[262, 440, 1], [284, 418], [320, 410], [350, 414], [366, 428, 1], [348, 428], [318, 426], [286, 434]], -.3, -.8],
  [[[494, 442, 1], [470, 420], [436, 414], [408, 418], [394, 430, 1], [412, 432], [440, 430], [470, 438]], .3, -.8],
  [[[206, 578, 1], [226, 592], [252, 600], [290, 604], [326, 592], [342, 572, 1], [340, 600], [314, 620], [272, 628], [236, 622], [212, 606]], -.5, -.2],
  [[[550, 584, 1], [532, 604], [500, 616], [464, 618], [430, 604], [414, 580, 1], [418, 612], [446, 634], [486, 640], [520, 632], [546, 612]], .5, -.2],
  [[[364, 470], [380, 464], [394, 472], [396, 520], [402, 570], [394, 590, 1], [384, 560], [372, 562], [364, 592, 1], [356, 570], [362, 520]], 0, -.2],
  [[[336, 668], [352, 650], [378, 660], [406, 650], [424, 668], [430, 692], [404, 698], [378, 694], [352, 698], [328, 692]], 0, .3]];
const DARK = [
  // under the hair: its shadow drips over the forehead
  [[196, 270], [350, 270], [350, 288, 1], [334, 300], [330, 330], [322, 372, 1], [314, 330], [306, 312, 1], [298, 352], [282, 392, 1], [276, 360], [262, 372, 1], [248, 420], [234, 452], [222, 500, 1], [204, 500], [196, 400]],
  [[560, 270], [408, 270], [406, 288, 1], [424, 302], [430, 332], [440, 366, 1], [444, 326], [452, 310, 1], [462, 350], [480, 386, 1], [484, 356], [498, 378, 1], [510, 426], [520, 456], [534, 508, 1], [552, 500], [560, 400]],
  // the brow falls in to the sockets, the root of the nose
  [[218, 512, 1], [226, 478], [248, 452], [284, 440], [322, 442], [346, 458], [354, 484], [356, 520], [346, 560], [336, 588, 1], [334, 540], [300, 460], [240, 480]],
  [[538, 526, 1], [530, 490], [508, 464], [472, 450], [434, 450], [410, 466], [402, 494], [402, 532], [410, 572], [418, 598, 1], [420, 550], [456, 470], [516, 492]],
  // cheeks hollow in under the cheekbone
  [[205, 664, 1], [226, 648], [258, 642], [280, 642], [300, 630], [322, 642, 1], [326, 668], [312, 690], [298, 712], [230, 712], [205, 660]],
  [[551, 668, 1], [530, 654], [500, 648], [480, 648], [456, 636], [434, 648, 1], [430, 672], [444, 694], [458, 712], [530, 712], [551, 660]]];
const BLACK = [[[240, 652, 1], [270, 646], [300, 656, 1], [310, 676], [302, 712], [262, 712], [246, 684]], [[516, 658, 1], [488, 652], [458, 662, 1], [446, 682], [452, 712], [494, 712], [510, 690]], [[206, 300, 1], [226, 330], [236, 372], [226, 420], [214, 460, 1], [196, 420], [196, 320]], [[550, 300, 1], [532, 332], [520, 376], [530, 424], [544, 466, 1], [560, 420], [560, 320]]];
const LINES = [
  [[[362, 290], [364, 318], [361, 346], [366, 372]], 5], [[[343, 296], [340, 316], [342, 342]], 3], [[[398, 288], [401, 312], [397, 340]], 4], [[[414, 300], [410, 326], [404, 346], [406, 360]], 3], [[[384, 296], [383, 316]], 2.4],
  [[[318, 366], [344, 376], [378, 380], [412, 375], [442, 362]], 5.5], [[[306, 386], [340, 396], [378, 400], [418, 395], [452, 380]], 6], [[[336, 412], [360, 417], [388, 417], [416, 410]], 4], [[[344, 356], [378, 362], [408, 357]], 3],
  // brows without anger: they rise to the middle
  [[[220, 500], [228, 470], [252, 446], [290, 434], [328, 436], [356, 452], [362, 470]], 8], [[[538, 510], [528, 480], [504, 456], [466, 443], [428, 444], [400, 460], [394, 478]], 8], [[[244, 430], [278, 412], [316, 410], [350, 420]], 4.5], [[[512, 440], [480, 420], [440, 416], [406, 428]], 4.5], [[[300, 418], [326, 416], [344, 421]], 2.6], [[[456, 426], [434, 423], [418, 428]], 2.6],
  // circles round the eyes
  [ring(287, 516, 76, 78, 20, 150), 5], [ring(287, 518, 90, 90, 40, 140), 4], [ring(287, 516, 74, 74, 165, 215), 4], [ring(463, 530, 79, 82, 35, 165), 5], [ring(463, 532, 92, 94, 45, 135), 4], [ring(463, 530, 78, 80, -40, 5), 4], [ring(287, 520, 103, 104, 62, 112), 3], [ring(463, 534, 104, 106, 70, 118), 3],
  // nose
  [[[356, 500], [360, 534], [352, 570], [340, 604], [334, 634]], 5], [[[400, 506], [398, 540], [406, 576], [418, 610], [424, 640]], 5], [[[366, 486], [378, 492], [391, 486]], 3.4], [[[378, 588], [379, 616], [377, 640]], 3],
  // hollow cheeks, roots of the teeth
  [[[322, 612], [330, 640], [326, 672], [312, 704]], 6], [[[436, 622], [430, 648], [434, 676], [446, 706]], 6], [[[296, 636], [310, 652], [308, 680]], 5], [[[462, 642], [450, 660], [452, 684]], 5], [[[262, 644], [284, 660], [292, 692]], 5], [[[496, 652], [474, 668], [466, 694]], 5],
  [[[338, 672], [336, 698]], 4], [[[356, 664], [354, 698]], 4.4], [[[378, 668], [379, 700]], 4.4], [[[402, 662], [404, 698]], 4.4], [[[422, 672], [424, 700]], 4],
  // cheekbones, temples
  [[[208, 596], [226, 612], [246, 618]], 4], [[[548, 600], [530, 618], [508, 628]], 4], [[[214, 616], [232, 628], [250, 630]], 3], [[[238, 380], [230, 410], [232, 440]], 4], [[[520, 384], [528, 414], [526, 446]], 4]];
// the side of the head, by azimuth: seen only when it turns
const SIDE = [[[[64, 420], [74, 470], [72, 520], [80, 560]], 6], [[[84, 330], [90, 400], [86, 470], [94, 540]], 6], [[[76, 330], [80, 370], [77, 410]], 4], [[[100, 380], [104, 450], [100, 520]], 5], [[[70, 590], [84, 596], [98, 580]], 5], [[[66, 606], [80, 616], [96, 604]], 4], [[[96, 300], [100, 340]], 4]];
const HATCH = [[300, 300, 8, 34], [308, 322, 4, 26], [330, 320, 2, 20], [428, 316, -4, 26], [446, 340, -6, 30], [288, 396, 14, -6], [470, 398, -14, -6], [270, 476, 16, -8], [226, 520, 4, 22], [218, 540, 5, 24], [541, 548, -3, 20], [534, 596, -10, 12], [222, 600, 14, 9], [240, 612, 18, 5], [262, 620, 18, 2], [296, 622, 14, -5], [520, 606, -14, 8], [470, 626, -18, 2], [446, 622, -14, -8], [346, 540, 0, 24], [352, 600, -5, 18], [410, 546, 0, 22], [332, 650, -3, 26], [348, 652, -2, 22], [366, 660, 0, 24], [390, 660, 1, 26], [412, 656, 2, 22], [428, 654, 3, 24], [318, 654, -4, 28], [440, 660, 4, 26], [252, 656, 10, 20], [272, 658, 8, 26], [504, 662, -10, 20], [484, 664, -8, 26], [366, 430, 1, 18], [390, 432, -1, 20], [374, 510, 1, 24], [386, 530, 1, 20], [306, 446, 12, 2], [450, 456, -12, 1]];
const CRACKS = [[[[272, 372], [277, 400], [270, 418], [277, 438], [270, 452], [282, 466]], 1.15], [[[440, 312], [430, 334], [420, 350], [422, 372], [417, 392]], 1.1], [[[496, 384], [486, 416], [494, 444], [482, 468]], 1.05], [[[262, 582], [252, 604], [256, 624], [268, 642]], .9], [[[492, 604], [503, 620], [500, 640]], .85]];
const UP = [[-68, 50, 17], [-48, 82, 21], [-29, 96, 24], [-10, 60, 24, 1], [8, 88, 24], [27, 112, 25], [47, 76, 21], [67, 46, 17, 1]];
const LO = [[-76, 40, 14], [-54, 78, 21], [-31, 94, 22], [-9, 70, 24], [13, 86, 23], [34, 100, 23], [55, 52, 20, 1]];
const gumY = (a) => 1018 - 74 * Math.abs(a / 80) ** 2.2;

export function head(o) {
  const { h, yaw = 0, t = 0, jaw = .85, throat = .25, look = [0, 0], cracks = 1, dim = 0, rim = 1, lit = null, fire = 1 } = o, lod = o.lod ?? lodOf(h), F = frame(o), u1 = h / PX, dk = (c) => mix(c, "#07070b", dim * .94);
  const lw = Math.max(1.6, h * .0085), breath = .5 + .5 * Math.sin(TAU * t / 4), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cr = Math.cos((o.roll ?? 0) * D2R), sr = Math.sin((o.roll ?? 0) * D2R), P3 = ([x, y, z]) => F.P(x / PX, Yn(y), z / PX), xy = (p) => p.slice(0, 2);
  // ---- light: his lantern warms the planes that look at it
  const mid = P3([0, 660, 100]); let LX = 0, LY = -1, la = 0; if (lit) { const dx = lit.from[0] - mid[0], dy = lit.from[1] - mid[1], l = Math.hypot(dx, dy) || 1; LX = dx / l; LY = dy / l; la = clamp(lit.a ?? 1); }
  const lamp = (c, nx = 0, ny = 0, k = .3) => dk(la ? mix(c, E.lampPool, la * k * (.25 + .75 * clamp(nx * LX + ny * LY + .25))) : c);
  const cB0 = mix(M.barkS, M.ash, .47), cB = lamp(cB0), cL0 = mix(cB0, mix(M.barkL, M.ash, .7), .7), cS = lamp(mix(M.barkS, M.ash, .12), 0, 0, .1), cD = dk(M.barkD), cR = o.rimCol ? mix(o.rimCol, "#07070b", .3) : dk(mix(M.barkR, M.barkL, .42)), LN = dk(mix(INK, M.barkD, .4));
  // ---- laying a drawing on a turned body
  const lay = (Sf) => { const seen = new Map(), range = (y) => { const k = Math.round(y / 6); if (seen.has(k)) return seen.get(k); let A = 0, B = 0, a0 = 1e9, b0 = -1e9; for (let i = -96; i <= 96; i += 3) { const a = -yaw + i, p = Sf.pt(a, k * 6), X = p[0] * cy + p[2] * sy; if (X > b0) { b0 = X; B = a; } if (X < a0) { a0 = X; A = a; } } const r = [A, B]; seen.set(k, r); return r; };
    const on = (q, r = 1) => { const a = typeof q[0] === "number" ? (q.az ? q[0] : Sf.az(q[0], q[1])) : 0, [A, B] = range(q[1]), p = Sf.pt(clamp(a, A, B), q[1]); return P3([p[0] * r, my(q[1], Sf), p[2] * r]); };
    const shape = (P, r = 1) => { const S = P.map((q) => { const p = on(q, r); return q[2] === 1 ? [p[0], p[1], 1] : [p[0], p[1]]; }); return Math.abs(area(S)) < 6 * u1 * u1 * 4 ? "" : curve(S); }, stroke = (P, w, mode, r = 1) => carve(P.map((q) => xy(on(q, r))), w * u1 * (lod > 1 ? 1.2 : 1.45), mode), inR = (a, y, m = 3) => { const [A, B] = range(y); return a > A - m && a < B + m; };
    return { on, shape, stroke, range, inR }; };
  // ---- the jaw hangs: everything below the cheekbones goes with it
  const dj = PX * lerp(-.145, 0, jaw / .85) * (1 + .03 * Math.sin(TAU * t / 4 + 1)) + PX * .004 * Math.sin(TAU * t / 4), my = (y, Sf) => y + dj * (Sf === SK ? 0 : clamp((y - 655) / 260)), S = lay(SK), J = lay(JW);
  const side = (x, y, z) => P3([x - X0, my(y), z]), depth = (x) => lerp(74, -62, clamp((Math.abs(x - X0) - 74) / 66)), strap = (P) => P.map(([x, y, c]) => { const p = side(x, y, depth(x)); return c ? [p[0], p[1], 1] : [p[0], p[1]]; });
  const edgeOf = (Sf, y, K = 1) => { let a = null, b = null, A = 1e9, B = -1e9; for (let i = -180; i < 180; i += 6) { const q = Sf.pt(i, y), p = P3([q[0] * K, my(y, Sf), q[2] * K]), e = p[0] * cr + p[1] * sr; if (e < A) { A = e; a = p; } if (e > B) { B = e; b = p; } } return [xy(a), xy(b)]; };
  // outline of the skull: chars and small bites, never a perfect curve
  const ys = [198, 206, 220, 246, 285, 330, 385, 440, 478, 508, 545, 582, 610, 634, 652, 674, 700, 711], EL = [], ER = []; ys.forEach((y, i) => { const [a, b] = edgeOf(SK, y), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k = (q, s) => { const m = 1 + (i > 3 ? (rnd(i, s) - .5) * .03 : 0); return [lerp(c[0], q[0], m), lerp(c[1], q[1], m), i === 11 || i === 13 ? 1 : 0]; }; EL.push(k(a, 1)); ER.push(k(b, 2)); });
  const gumU = [-78, -58, -38, -20, -2, 16, 36, 55, 78].map((a, i) => { const [A, B] = S.range(706), q = SK.pt(clamp(a, A, B), 706), p = P3([q[0], i % 2 ? 699 : 712, q[2]]); return [p[0], p[1]]; }), skD = curve([...EL.slice(0, -1), ...gumU, ...ER.slice(0, -1).reverse()]);
  const zF = lerp(100, 6, sm(48, 86, Math.abs(yaw))), mouthRow = (y) => { const v = (y - 690) / 320, w = lerp(76, 60, clamp(v)); let a, b, A = 1e9, B = -1e9; for (let i = -90; i <= 90; i += 15) { const p = P3([w * Math.sin(i * D2R), my(y), 74 + zF * Math.cos(i * D2R)]), e = p[0] * cr + p[1] * sr; if (e < A) { A = e; a = p; } if (e > B) { B = e; b = p; } } return [xy(a), xy(b)]; }, mR = [686, 740, 800, 860, 920, 970, 1010].map(mouthRow), mouthD = curve([...mR.map((r) => r[0]), ...mR.map((r) => r[1]).reverse()]);
  const at = { mouth: xy(P3([0, my(820), 70])), jawTip: xy(P3([0, my(1104), 140])), crown: xy(F.P(0, -.6, 0)), neck: xy(F.P(0, .02, -.13)), brow: xy(F.P(0, -.3, .22)) };

  // ---- eyes: two big black holes; one cold point in each
  const eyeShape = ([cx, cy, rx, ry], k, seed) => { const P = ring(cx, cy, rx * k, ry * k, 0, 336, 15).map(([x, y], i) => [x + (rnd(seed, i) - .5) * 7, Math.max(y, cy - ry * .9 * k) + (rnd(seed, i + 20) - .5) * 7]); return P; };
  const TORN = [[526, 520], [538, 534, 1], [532, 545], [546, 560, 1], [534, 566], [541, 584, 1], [524, 576], [514, 566]];
  const eye = (Ey, seed, torn) => { const a = SK.az(Ey[0], Ey[1]); if (!S.inR(a, Ey[1], -2)) return { s: "", at: null, d: "" };
    const rimD = S.shape(eyeShape(Ey, 1.06, seed)), tornD = torn ? S.shape(TORN) : "", hole = S.shape([...ring(Ey[0] + 1, Ey[1] - 3, Ey[2] * .95, Ey[3] * .94, 0, 336, 14)].map(([x, y], i) => [x + (rnd(seed, i + 40) - .5) * 5, Math.max(y, Ey[1] - Ey[3] * .86) + (rnd(seed, i + 60) - .5) * 5])), c = S.on([Ey[0], Ey[1] - 2]), deep = SK.pt(a, Ey[1]), dp = P3([deep[0] * .72, Ey[1], deep[2] * .72]), q = [lerp(c[0], dp[0], .3) + look[0] * 14 * u1, lerp(c[1], dp[1], .3) + look[1] * 13 * u1], r = Math.max(1.5, h * .0068) * (o.pt ?? 1);
    let inn = ""; if (lod > 0) inn = [[.9, 30, 150, 4.5], [.8, 45, 128, 3.2], [.93, 170, 212, 3], [.86, -30, 8, 3]].map(([k, a0, a1, w]) => S.stroke(ring(Ey[0], Ey[1], Ey[2] * k, Ey[3] * k, a0, a1), w)).join("");
    const id = uid("e"), glow = lod > 0 ? `<radialGradient id="${id}"><stop offset="0" stop-color="${E.ember}" stop-opacity=".5"/><stop offset="1" stop-color="${E.emberD}" stop-opacity="0"/></radialGradient><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r * 3.6)}" fill="url(#${id})"/>` : "";
    return { at: q, s: inked(rimD + tornD, cD, lw * 1.6) + fill(S.stroke(ring(Ey[0], Ey[1] + 1, Ey[2] * 1.1, Ey[3] * 1.12, 25, 150), 5.5), cR, rim) + fill(hole + tornD, E.hole) + fill(inn, dk(mix(M.barkS, M.ash, .2))) + clip(rimD, glow), pt: `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r)}" fill="${E.point}"/>` }; };
  const eL = eye(EYE_L, 3, 0), eR = eye(EYE_R, 8, 1); at.eyeL = eL.at; at.eyeR = eR.at;

  // ---- teeth: long, narrow, uneven, wet green glass
  const glass = o.glass ?? 1, gk = (c, k = 1) => mix(E.hole, c, k * glass * (1 - dim * .25)), tG = [gk(E.toothD), gk(mix(E.toothD, E.tooth, .7)), gk(mix(E.tooth, mix(E.toothL, "#c8dcb4", .35), .62)), gk(mix(E.toothL, "#e4f0cc", .5))];
  const tooth = (b0, b1, tip, seed, broke) => { const c = [(b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2], len = Math.hypot(tip[0] - c[0], tip[1] - c[1]) || 1, ax = [(tip[0] - c[0]) / len, (tip[1] - c[1]) / len], nx = [-ax[1], ax[0]], hw = Math.max(Math.hypot(b1[0] - b0[0], b1[1] - b0[1]) * .5, len * .09), bow = (rnd(seed, 1) - .5) * len * .14, sg = nx[0] > 0 ? 1 : -1, Q = (u, v, k) => { const q = [c[0] + ax[0] * len * u + nx[0] * sg * (v * hw + bow * Math.sin(u * 2.6)), c[1] + ax[1] * len * u + nx[1] * sg * (v * hw + bow * Math.sin(u * 2.6))]; return k ? [...q, 1] : q; };
    const d = broke ? curve([Q(-.08, -.8), Q(.25, -1), Q(.6, -.7, 1), Q(.5, -.2, 1), Q(.74, .1, 1), Q(.6, .5, 1), Q(.25, 1), Q(-.08, .8)]) : curve([Q(-.08, -.78), Q(.2, -1.02), Q(.6, -.62), Q(1, 0, 1), Q(.6, .66), Q(.2, 1.02), Q(-.08, .78)]);
    if (lod < 1) return inked(d, tG[2], lw); let inn = fill(curve([Q(-.1, .1), Q(.4, .12), Q(1.02, .02, 1), Q(.6, 1.2), Q(-.1, 1.3)]), tG[1]) + fill(curve([Q(.06, -.74), Q(.3, -.8), Q(.66, -.46), Q(.94, -.06, 1), Q(.6, -.2), Q(.3, -.34)]), tG[3]); if (lod > 1) inn += fill(curve([Q(-.1, -1.2, 1), Q(-.1, 1.2, 1), Q(.16, .8), Q(.08, 0), Q(.18, -.8)]), tG[0]) + fill(carve([Q(.2, .5), Q(.5, .42), Q(.78, .16)], hw * .28), tG[0]); return inked(d, tG[2], lw * 1.3) + clip(d, inn); };
  const arch = (L, Sf, sf, y, dir) => L.map((q, i) => [q, i]).filter(([[a]]) => { const [A, B] = sf.range(typeof y === "function" ? y(a) : y), m = dir > 0 ? 16 : 4; return a > A - m && a < B + m; }).map(([[a, len, w, br], i]) => { const y0 = typeof y === "function" ? y(a) : y, e = w / Sf.row(y0)[0] / 2 / D2R * .98, k = .97, A = Sf.pt(a - e, y0), B = Sf.pt(a + e, y0), C = Sf.pt(a, y0), T = [C[0] * .97 + (rnd(i, dir + 5) - .5) * 9, y0 + dir * len, C[2] * .95]; const p = [A, B, T].map((v) => P3([v[0] * k, my(v[1], Sf), v[2] * k])); return { z: p[2][2], s: tooth(p[0], p[1], p[2], i * 3 + dir, br) }; }).sort((a, b) => a.z - b.z).map((v) => v.s).join("");
  const upper = arch(UP, SK, S, 698, 1), lower = arch(LO, JW, J, gumY, -1);
  // ---- ember, small and deep
  const flick = throat * (.74 + .26 * Math.sin(TAU * t * 3.5 + 1) * Math.sin(TAU * t * 2 + 2)), TH = P3([0, my(934), 20]), rT = h * (.045 + .06 * flick), idT = uid("t"), g2 = clamp(glass * 1.4), bit = (dx, dy, w, k) => curve([[TH[0] + (dx - w) * k, TH[1] + dy * k + w * k * .3, 1], [TH[0] + dx * k, TH[1] + (dy - w * 1.5) * k, 1], [TH[0] + (dx + w * .7) * k, TH[1] + dy * k, 1], [TH[0] + (dx + w * .2) * k, TH[1] + (dy + w * .8) * k, 1]]);
  const ember = g2 < .02 ? "" : `<radialGradient id="${idT}"><stop offset="0" stop-color="${E.ember}" stop-opacity="${f1((.45 + .5 * flick) * g2)}"/><stop offset=".4" stop-color="${E.emberD}" stop-opacity="${f1((.35 + .4 * flick) * g2)}"/><stop offset="1" stop-color="${E.emberD}" stop-opacity="0"/></radialGradient><circle cx="${f1(TH[0])}" cy="${f1(TH[1])}" r="${f1(rT)}" fill="url(#${idT})"/>` + fill(bit(0, 0, 10, u1) + bit(-12, 9, 4, u1) + bit(11, 6, 5, u1) + bit(-3, -24, 2.4, u1) + bit(9, -34, 2, u1), mix(E.emberD, E.ember, .4 + .6 * flick), g2) + fill(bit(0, 2, 4 + 2 * flick, u1), mix(E.ember, E.emberCore, flick), g2);

  // ---- in the leaves: the points alone (the shot fades the dark skull in behind them)
  if (o.shine === "points") return { back: "", svg: "", at, front: (eL.pt ?? "") + (eR.pt ?? "") };

  // ---- straps of burnt fibre between cheek and jaw
  const WEB = [[212, 610, 1], [236, 664], [246, 780], [270, 840], [292, 940], [312, 960, 1], [306, 800], [308, 620, 1]];
  const sgOf = (sd) => sd * -.86 * sy + .5 * cy, facing = (sd) => sgOf(sd) > .06;
  const OUT = [[206, 628, 1], [230, 646], [237, 700], [243, 750], [248, 798], [262, 832], [275, 870], [286, 920], [297, 900, 1], [290, 860], [284, 800], [277, 740], [280, 690], [296, 636, 1]], CUT = [[262, 664, 1], [272, 700], [266, 760], [272, 810], [284, 856, 1], [276, 800], [276, 740], [284, 700], [282, 664, 1]];
  const INN = [[296, 640, 1], [286, 700], [288, 780], [289, 860], [287, 930], [294, 974, 1], [310, 1002], [322, 990], [312, 950], [306, 880], [305, 800], [303, 740], [306, 690], [322, 650, 1]], SLIT = [[280, 680, 1], [288, 740], [289, 800], [290, 868], [287, 906, 1], [279, 850], [273, 790], [271, 730]];
  const strapSide = (sd) => { if (!facing(sd)) return { back: "", front: "", d: "" }; const G = (P, dx = 0, dy = 0) => curve(strap(sd < 0 ? P : mir(P, dx, dy))), ln = (P, w, m) => carve(strap(sd < 0 ? P : mir(P, 0, 6)).map(xy), w * u1 * (lod > 1 ? 1 : 1.3), m), dO = G(OUT, 0, sd > 0 ? 8 : 0), dI = G(INN);
    let a = inked(dO, cS, lw * 2.2), b = inked(dI, cB, lw * 1.8), i1 = fill(G([[238, 640, 1], [246, 700], [254, 760], [264, 806], [280, 850], [292, 900, 1], [276, 880], [262, 836], [246, 800], [232, 700]], 0, 8), cB) + fill(ln([[233, 652], [241, 710], [248, 790], [264, 836], [282, 890]], 9), cR, rim), i2 = fill(G([[312, 700], [314, 800], [316, 900], [330, 1000], [300, 960], [300, 860], [299, 760]]), cS) + fill(ln([[291, 660], [291, 740], [294, 850], [292, 930], [302, 984]], 6.5), cR, rim);
    if (lod > 0) { i1 += fill(ln([[252, 660], [258, 730], [262, 790], [276, 840]], 5) + ln([[268, 654], [272, 700], [270, 760]], 5) + ln([[244, 668], [250, 740]], 3.5), LN); i2 += fill(ln([[300, 700], [300, 800], [299, 900], [306, 970]], 4) + ln([[296, 740], [297, 800]], 2.6), LN); }
    const slit = fill(G(CUT, 0, 8), cD) + (fire > .1 && dim < .6 && lod > 0 ? inked(G(SLIT, 0, 10), dk(E.flameO), lw * .8, dk(E.emberD)) + fill(ln([[281, 720], [283, 790], [283, 870]], 5), dk(E.flameY)) + clip(G(SLIT, 0, 10), inked(ln([[266, 752], [282, 766], [300, 770]], 11), cB, lw * .7) + inked(ln([[268, 826], [284, 820], [300, 826]], 10), cB, lw * .7)) : "");
    return { d: G(WEB, 0, 4) + dO + dI, back: fill(G(WEB, 0, 4), cD) + a + clip(dO, i1) + slit, front: b + clip(dI, i2) }; };
  const sL = strapSide(-1), sR = strapSide(1), farE = Math.abs(yaw) > 14 ? (() => { const s = yaw < 0 ? 0 : 1, P = mR.map((r) => r[s]), w = 11 * sm(14, 40, Math.abs(yaw)); return inked(carve(P, w * u1 * 1.6), cS, lw * 1.4) + fill(carve(P.slice(1), w * u1 * .5), cR); })() : "";

  // ---- the jaw: a cracked block; the lip bends down between the two arms
  const lipA = [-92, -76, -56, -36, -16, 4, 24, 44, 62, 78, 92], lipY = (a, i) => gumY(a) + (i % 2 ? -9 : 5) + 6, jy = [900, 940, 978, 1004, 1036, 1066, 1090], jl = [], jr = []; jy.forEach((y, i) => { const [a, b] = edgeOf(JW, y), n = (rnd(i, 31) - .5) * 5 * u1; jl.push([a[0] + n, a[1], i === 5 || i === 2 ? 1 : 0]); jr.push([b[0] + n, b[1], i === 5 || i === 3 ? 1 : 0]); });
  const jp = (a, y, c) => { const [A, B] = J.range(y), q = JW.pt(clamp(a, A, B), y), p = P3([q[0], my(y, JW), q[2]]); return c ? [p[0], p[1], 1] : [p[0], p[1]]; }, mj = (y) => my(y, JW);
  const lip = lipA.map((a, i) => jp(a, lipY(a, i), 1)), tipP = [[-60, 1099], [-34, 1106], [-8, 1101], [18, 1107], [46, 1098]].map(([a, y]) => jp(a, y, 1)), jD = curve([...jl.slice(lip[0][1] < jl[0][1] ? 0 : 1), ...tipP, ...jr.slice(1).reverse(), ...lip.slice().reverse()]); void mj;
  const gumD = curve([...lip, ...lipA.map((a, i) => jp(a, gumY(a) + 20 + (i % 2 ? 4 : -2))).reverse()]);
  let ji = fill(J.shape([[318, 1010], [342, 1034], [378, 1044], [414, 1034], [438, 1010], [432, 1052], [420, 1062], [378, 1068], [336, 1062], [324, 1048]]), lamp(cL0, 0, .9)) + fill(J.shape([[330, 1064, 1], [378, 1072], [426, 1064, 1], [418, 1076], [378, 1084], [338, 1076]]), cS) + fill(J.shape([[290, 960], [312, 1010], [326, 1060], [334, 1110], [290, 1110]]), cS) + fill(J.shape([[466, 960], [446, 1012], [436, 1060], [428, 1110], [470, 1110]]), cS);
  ji += fill(gumD, dk(mix(M.barkD, E.emberD, .3))) + fill(J.stroke([[322, 1000], [350, 1030], [378, 1037], [408, 1030], [434, 998]], 5), LN);
  if (lod > 0) ji += fill([[[[360, 1072], [357, 1090], [361, 1108]], 6], [[[392, 1074], [396, 1092], [391, 1108]], 5], [[[340, 1040], [344, 1064], [350, 1088]], 4], [[[414, 1042], [410, 1066], [408, 1090]], 4], [[[376, 1048], [379, 1062]], 4], [[[318, 1020], [326, 1050]], 4], [[[440, 1018], [432, 1050]], 4]].map(([P, w]) => J.stroke(P, w)).join(""), LN);
  ji += fill(carve(jl.slice(1).map(([x, y]) => [x + lw * 1.3 * cr, y]), 9 * u1) + carve(jr.slice(1).map(([x, y]) => [x - lw * 1.3 * cr, y]), 9 * u1), cR, rim);
  const jawS = inked(jD, cB, lw * 2.2) + clip(jD, ji);

  // ---- the skull: one shape, three values, carved
  let k = fill(DARK.map((d) => S.shape(d)).join(""), cS) + fill(S.shape([[60, 250], [62, 380], [70, 440], [76, 500], [84, 560], [110, 560], [130, 400], [120, 250]].map((q) => Object.assign([...q], { az: 1 }))), cS);
  k += fill(BLACK.map((d) => S.shape(d)).join(""), LN);
  LIGHT.forEach(([P, nx, ny]) => { k += fill(S.shape(P), lamp(cL0, nx, ny, .32)); });
  k += fill(LINES.filter(([, w]) => w >= [5, 4, 3.2, 0][lod]).map(([P, w]) => S.stroke(P, w)).join("") + SIDE.map(([P, w]) => S.stroke(P.map((q) => Object.assign([...q], { az: 1 })), w)).join(""), LN);
  if (lod > 1) k += fill([[[270, 420], [300, 407], [336, 404]], [[492, 432], [462, 416], [430, 411]], [[214, 588], [244, 606], [284, 611]], [[542, 596], [512, 614], [474, 622]], [[371, 500], [373, 530], [368, 562]], [[340, 384], [378, 389], [410, 385]]].map((P) => S.stroke(P, 3.4)).join(""), lamp(mix(cL0, M.barkR, .4)), .9);
  if (lod > 2) k += fill(HATCH.map(([x, y, dx, dy]) => S.stroke([[x, y], [x + dx * .5 + 1.5, y + dy * .5], [x + dx, y + dy]], 2.7)).join(""), LN);
  // its own fire along the edge of the bone
  const rl = (E_, s) => carve(E_.slice(7, 14).map(([x, y]) => [x + s * lw * 1.5 * cr, y + s * lw * 1.5 * sr]), 13 * u1); k += fill(rl(EL, 1) + rl(ER, -1), cR, rim);
  // two thin slits for a nose
  const nose = fill(S.shape([[369, 592, 1], [361, 612], [351, 640], [352, 655, 1], [362, 646], [371, 620]]) + S.shape([[389, 598, 1], [396, 616], [404, 640], [402, 652, 1], [394, 642], [387, 620]]), E.hole) + fill(S.stroke([[352, 606], [345, 636], [350, 660]], 4) + S.stroke([[402, 610], [411, 636], [405, 657]], 4), cR, rim);
  const crackOf = (P, seed, w) => { const Q = P.map((q) => xy(S.on(q))), g = cracks * (.6 + .4 * Math.sin(TAU * t / 4 + seed * 1.7)), kw = 9.5 * w * u1 * (lod > 1 ? 1 : 1.25), z = (m) => { const A = [], B = [], n = Q.length - 1; Q.forEach((c, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = kw * m / 2 * (i === 0 ? .1 : i === n ? .25 : .5 + .7 * rnd(seed, i)); A.push([c[0] - (b[1] - a[1]) / l * e, c[1] + (b[0] - a[0]) / l * e, 1]); B.unshift([c[0] + (b[1] - a[1]) / l * e, c[1] - (b[0] - a[0]) / l * e, 1]); }); return curve([...A, ...B]); }; if (sample(Q, 6).len < 12 * u1) return ""; return fill(z(1.75), LN) + (cracks > .02 ? fill(z(1), mix(E.emberD, E.ember, .4 + .6 * g)) + fill(z(.32), mix(E.ember, E.emberCore, g)) : ""); };
  const ck = CRACKS.map(([P, w], i) => { const a = SK.az(P[1][0], P[1][1]); return S.inR(a, P[1][1], 0) ? crackOf(P, i + 1, w) : ""; }).join("");

  const mn = o.hair === false ? { back: "", front: "" } : mane({ ...o, lod, fire, flat: typeof o.blank === "string" ? o.blank : undefined });
  if (o.blank) { const c = o.blank === true ? "#07070b" : o.blank, flat = [skD, jD, sL.d, sR.d, o.blank === true ? mouthD : ""].filter(Boolean), tt = typeof o.blank === "string" ? (upper + lower).replace(/<clipPath[\s\S]*?<\/clipPath>|<g [\s\S]*?<\/g>/g, "").replace(/fill="[^"]*"/g, `fill="${c}"`).replace(/stroke="[^"]*"/g, `stroke="${c}"`) : "", front = tt + `<g fill="${c}" stroke="${c}" stroke-width="${f1(lw)}">${flat.map((d) => `<path d="${d}"/>`).join("")}</g>` + mn.front + (o.eyes === false ? "" : (eL.pt ?? "") + (eR.pt ?? "")); return { back: mn.back, front, svg: mn.back + front, at }; }
  // a short neck behind the jaw, for a head without a body
  const nP = [[-52, 640, -70], [-60, 760, -80], [-50, 860, -92], [-36, 900, -96], [-22, 868, -98], [-6, 930, -98], [16, 880, -98], [34, 912, -96], [50, 850, -90], [60, 760, -80], [54, 640, -70]].map((p, i) => { const q = P3(p); return i > 2 && i < 9 ? [q[0], q[1], 1] : xy(q); }), stump = o.neck === false ? "" : inked(curve(nP), cS, lw * 2) + fill([-34, -8, 20, 40].map((x) => carve([[x, 660, -40], [x * 1.05, 760, -50], [x * .9, 860, -60]].map((p) => xy(P3(p))), 7 * u1)).join(""), LN);
  // under: the throat lights the bones from below (brow, cheekbones, lip of the jaw), so a dark face is guessed
  if (o.under) { const w = o.under, U = mix(E.hole, E.ember, .5 * w * (.8 + .2 * flick)), q = (P, z) => fill(S.stroke(P, z), U, .9); k += q([[250, 452], [284, 442], [324, 440], [352, 452]], 9) + q([[404, 454], [440, 446], [480, 450], [508, 466]], 9) + q([[336, 676], [378, 690], [420, 676]], 11) + q([[362, 572], [378, 584], [394, 574]], 7) + q([[216, 612], [250, 640], [300, 652]], 9) + q([[540, 616], [506, 644], [458, 656]], 9); }
  const front = sL.back + sR.back + fill(mouthD, E.hole) + clip(mouthD, ember) + farE + lower + jawS + sL.front + sR.front + upper + inked(skD, cB, lw * 2.4) + clip(skD, k) + eL.s + eR.s + (eL.pt ?? "") + (eR.pt ?? "") + nose + ck + mn.front;
  void breath; return { back: mn.back + stump, front, svg: mn.back + stump + front, at };
}
export function faceFull(o = {}) {
  const [x, y, h] = CP.VIEWS.FACE.people.it, u = o.u ?? 0, t = o.t ?? 0, H = head({ x, y, h, lick: .72, neck: false, ...o, lod: 3, jaw: o.jaw ?? lerp(.85, 1, sm(0, 1, u)) }), X = o.x ?? x, Y = o.y ?? y, K = o.h ?? h; let f = "", g = "";
  // flakes of ash sink past it and are drawn in to the jaw; sparks go up into the hair
  for (let i = 0; i < 16; i++) { const v = (rnd(i, 61) + t / 4) % 1, sd = i % 2 ? 1 : -1, c = [X + sd * K * (.44 - .2 * v * v) + Math.sin(v * 7 + i) * K * .03, Y + K * (.62 - 1.0 * v)], r = K * .009 * lerp(.5, 1.3, rnd(i, 62)) * Math.sin(Math.PI * v) ** .5, a = v * 9 + i; if (r > 1) { const q = (A, B) => [c[0] + Math.cos(a) * A * r - Math.sin(a) * B * r, c[1] + Math.sin(a) * A * r * .7 + Math.cos(a) * B * r]; f += curve([q(-1.2, 0), q(-.3, -.7), q(.9, -.5), q(1.2, .3), q(0, .6)]); g += curve([q(-1, -.1), q(-.3, -.6), q(.7, -.45), q(-.1, 0)]); } }
  // behind its shoulders the hair burns on, down to both lower corners
  const q = K / PX, scr = (P) => P.map(([x, y]) => [X + (x - X0) * q, Y + (y - 695) * q]), cD = mix(E.emberD, INK, .45), low = []; [[[[250, 640], [190, 800], [130, 930], [96, 1080], [60, 1240]], 74, 4], [[[210, 560], [120, 760], [40, 930], [-10, 1090], [-90, 1260]], 84, 5], [[[230, 700], [214, 860], [196, 980], [180, 1120]], 64, 3]].forEach(([P, w, nl], i) => { for (const s of [-1, 1]) low.push(flameBody(scr(s < 0 ? P : mir(P, 0, 14 * i - 10)), { w: w * q, h: K, t, seed: 80 + i * 2 + (s > 0), face: -s * -1 * (s < 0 ? -1 : -1) * s, out: s < 0 ? 1 : -1, nl, ll: .2, lod: 2, u0: .16 })); });
  const lowS = low.map((v) => `<path d="${v.red}" fill="${E.flameR}" stroke="${cD}" stroke-width="${f1(K * .006)}" stroke-linejoin="round" paint-order="stroke"/>`).join("") + fill(low.map((v) => v.or).join(""), E.flameO) + fill(low.map((v) => v.ye).join(""), E.flameY);
  return lowS + H.back + sparks({ from: [X, Y + K * .75], to: [X, Y - K * .35], t, n: 18, spread: K * .5, r: K * .006, seed: 5 }) + bust(X, Y, K, { t }).svg + H.front + fill(f, mix(M.barkS, M.ash, .4)) + fill(g, mix(M.ash, "#c8beb4", .35));
}
export function inLeaves(o) {
  const q = clamp(o.open ?? 0), h = o.k ?? o.h, g = sm(0, 1, q) ** 1.5, base = { ...o, h, hair: false, neck: false, lod: 2, pt: 2 }, H0 = head({ ...base, shine: "points" }), pts = H0.front; if (g < .02) return pts;
  const id = uid("d"), [cx, cy] = H0.at.crown, dusk = `<radialGradient id="${id}"><stop offset=".35" stop-color="${E.hole}"/><stop offset="1" stop-color="${E.hole}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(h * .36)}" ry="${f1(h * .27)}" fill="url(#${id})"/>`;   // the skull goes up into the dark, no bald edge
  return `<g opacity="${f1(g * 100) / 100}">${head({ ...base, dim: o.dim ?? .72, cracks: .35, glass: 1, throat: (o.throat ?? .3) * q, fire: 0, rimCol: mix(M.leafD, M.leafL, .45), under: .55 + .45 * (o.throat ?? .3) }).front}${dusk}</g>` + pts;
}
export function hairOnly(o) { const n = clamp(o.near ?? 1), k = lerp(.4, 1, n); return head({ ...o, h: o.h * k, blank: true, fire: lerp(.62, 1, sm(0, .6, n)) }).svg; }
export function hairShadow(o) { const c = o.col ?? M.dark, H = head({ yaw: 72, len: .9, ...o, blank: c, eyes: false }); return `<g${o.a !== undefined && o.a < 1 ? ` opacity="${o.a}"` : ""}>${H.svg}</g>`; }

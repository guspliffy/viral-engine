// Count the brothers (Lobizón): THINGS (24 Dec 2026, Opus 5.6). Truth: cast-sheet.jpg (lantern, key in Nico's hands), key-barn-v2.jpg (key).
// ============================== USAGE ==============================
//   import * as PR from "./legend-lb-props.mjs";     LB.resetIds(); LB.mood(...) first, as everywhere. All numbers screen px, angles deg clockwise. Pure functions.
//   lantern({ x, y, r | k, by, burn, flicker, hook, ang, pool, seed, wide }) -> { back, front, light, at: { flame, grip, base, top } }
//        x, y + r = BP's numbers (y = the MIDDLE of the lantern, r = half its width: r 70..330) | k = height of the lamp without its wire handle (60..1200; k = 3.5 r)
//        by "mid" (default) | "base" (y = the ground under it) ; hook: [x, y] = it hangs from this hand instead (the handle's top sits there; ang = swing)
//        burn 0..1 (1 full flame, 0.3 low, 0 out), flicker -1..1 (feed it 0.5 * sin + seeded jumps), pool 0..1 = strength of the warm light on the ground (hand-cut tones, `wide` = its half width in px, default 3.2 r)
//        order: light (under everybody who stands on the ground) -> back (handle behind) -> front
//   key({ x, y, len, ang, by, flip, cord, w }) -> { back, front, svg, at: { ring, mid, tip, collar } }      ang 0 = ring at the left, bit at the right, teeth up; 90 = hangs, tip down, teeth right (flip = teeth on the other side)
//        by "mid" (default) | "ring" | "tip" = which point sits on x, y ; cord: [[x, y], [x, y]] = the two places where the cord leaves the picture (the sides of the neck), it runs from there through the ring; back = far cord, front = key
//   lock({ x, y, r, ang, jump, shut, bar, key, keyCol }) -> { back, front, svg, at: { hole, grip (under the body), top } }      x, y = middle of the body, r = half its width (60..200)
//        jump 0..1 (the body hops up and falls back), ang = it swings when somebody tugs (turns about the shackle), shut 1 | 0 (shackle open), bar true = hasp + iron bolt on the planks behind it, key: null | 0..1 = the key sticks in it, turned that far (0..1 = half a turn)
//        order: back (hasp, bolt) -> front
//   ringHandle({ x, y, r, ang }) -> svg   an iron ring on a round plate (house door, outside). ang = the ring swings
//   bowl({ x, y, w, n (1..7), spoon: deg | null, soup 0..1, tilt }) -> svg   one clay bowl, w = its width in px; n picks shape, glaze band and spoon; seven different
//   bowls({ view: "TABLE", push 0..1, spoons: true }) -> { near (svg, the six), far (svg, Nico's), at: { near: [[x, y]..], nico: [x, y], spoons: [[x, y] the handle ends] } }   push = his slides away from them (about 34 px back + left) ; each bowl takes o.spoon null when a hand holds the spoon: `skip: [1, 4]` = no spoon in these
//   spoon({ x, y, len, ang }) -> svg   x, y = the end of the handle; ang 0 = bowl of the spoon at the right
//   hat(n, { x, y, w, peg: true, shade }) -> svg   n 1..6 the men's hats, 7 the small one (bed 7); x, y = the peg, w = width of the brim in px (true size 150..190 at GLIDE)
//   flowerY({ x, y, k, ang, laid }) -> svg   the yellow flower, k = length in px; x, y = end of the stem; laid true = lies on the ground (ang 0 = head right)
//   strawHeap({ x, y, w, h, seed, tone }) -> { back, front }   a heap: y = ground; people sit between back and front
//   strawBits({ x0, x1, y0, y1, count, seed, len }) -> svg   single stalks on the ground (strawBits(seed) = a default patch 300 x 60 round 0, 0)
//   strawIn({ pts: [[x, y, ang]..], len }) -> svg   stalks stuck in hair or wool
//   dust(t, { x, y, w, h, dir, dur, count, seed, col }) -> svg   puffs from t = 0 on: they rise, drift, thin out and are gone after dur
//   blanketRoll({ x, y, w }) -> svg
// Tools for the animals file: form, line, tube, q.
import * as LB from "./legend-lb-look.mjs";
import { path, sample } from "./folklore/cast/kun-hands.mjs";
const { M, E, clamp, lerp, hash, mix } = LB;
const r1 = (v) => Math.round(v * 10) / 10;
export const q = (ox, oy, u, s = 1) => (...L) => L.map((p) => [(p[0] - ox) / u * s, (p[1] - oy) / u * s, ...p.slice(2)]);
// a painted form: fill, what lies in it (clipped), ink. P = points or a path string
export function form(P, fill, inside = "", w = 0, seed = 1, col = E.ink) {
  const d = typeof P === "string" ? P : path(P); let s = `<path d="${d}" fill="${fill}"/>`;
  if (inside) { const id = LB.uid("c"); s = `<clipPath id="${id}"><path d="${d}"/></clipPath>${s}<g clip-path="url(#${id})">${inside}</g>`; }
  return s + inkd(d, w, seed, col);
}
// the ink: one line, laid twice a hair apart, so it swells on two sides and thins on the others (no dashes)
export function inkd(d, w, seed = 1, col = E.ink) {
  if (w <= 0) return ""; const a = `fill="none" stroke="${col}" stroke-width="${r1(w * (w > 2.4 ? 0.8 : 1))}" stroke-linejoin="round" stroke-linecap="round"`; if (w <= 2.4) return `<path d="${d}" ${a}/>`;
  const id = LB.uid("i"), an = 0.5 + hash(seed) * 0.9; return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${r1(Math.cos(an) * w * 0.38)}" y="${r1(Math.sin(an) * w * 0.38)}"/>`;
}
export const fil = (P, col, op = 1) => `<path d="${typeof P === "string" ? P : path(P)}" fill="${col}"${op < 1 ? ` opacity="${r1(op * 100) / 100}"` : ""}/>`;
// outline points of a band round a centre line, w(s) = half width
export function tube(P, w, st = 4) {
  const C = sample(P, st), N = C.length, f = typeof w === "function" ? w : () => w, L = [], R = [];
  C.forEach((c, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = f(i / (N - 1)); L.push([c[0] - dy / l * h, c[1] + dx / l * h]); R.push([c[0] + dy / l * h, c[1] - dx / l * h]); });
  return [...L, ...R.reverse()];
}
// an inked stroke that thins at both ends
export const line = (P, w, col = E.ink, op = 1) => fil(tube(P, (s) => w / 2 * Math.max(0.15, Math.min(1, s * 5 + 0.15, (1 - s) * 4 + 0.15)), 3), col, op);
const G = (x, y, ang, s) => `<g transform="translate(${r1(x)} ${r1(y)})${ang ? ` rotate(${r1(ang)})` : ""}">${s}</g>`;
const rot = ([x, y], a, [ox, oy] = [0, 0]) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return [ox + x * c - y * s, oy + x * s + y * c]; };

// ------------------------------------------------------------ the lantern. Typed off cast-sheet (crop x 8): middle x 267, foot 712, 487 px high without the handle
export function lantern(o = {}) {
  const { r = 88, x = 540, y = 1200, by = "mid", burn = 1, flicker = 0, hook = null, pool = 0, seed = 1 } = o, k = o.k ?? r * 3.5, hw = k * 0.286;
  const T = (...L) => q(267, 712, 487, k)(...L), big = k > 260, tiny = k < 110, w = clamp(k * 0.011, 1.6, 9), wi = w * 0.55;
  const top = -k * 1.155, ang = o.ang ?? 0, bu = clamp(burn), lit = bu > 0.02 ? 0.45 + 0.55 * bu + 0.06 * flicker : 0;
  const O = hook ? rot([0, -top], ang, hook) : by === "base" ? [x, y] : [x, y + k / 2];
  const B = { f: M.brass, s: M.brassD, l: M.brassL }, warm = mix(M.brass, M.brassL, 0.45 * lit);
  const poly = (L, col, op) => fil(T(...L), col, op);
  // wire handle: stands up in a point, as in the sheet
  const hand = T([166, 330], [161, 262], [170, 206], [212, 172], [263, 150], [314, 168], [350, 200], [361, 262], [369, 330]);
  const wire = fil(tube(hand, k * 0.0085, 4), E.ink) + (tiny ? "" : fil(tube(hand, k * 0.0045, 4), B.s) + line(T([166, 262], [174, 210], [213, 176], [258, 156]), k * 0.005, B.l));
  // the two side tubes of the frame
  const side = (m) => { const mx = (p) => m > 0 ? p : [534 - p[0], p[1], ...p.slice(2)], P = [[214, 306], [186, 312], [170, 334], [158, 410], [146, 500], [138, 560], [142, 596], [162, 618], [196, 630]].map(mx), C = T(...P);
    return form(tube(C, (s) => k * (0.024 + 0.006 * Math.sin(s * Math.PI)), 3), B.f, tiny ? "" : fil(tube(T(...P.map(([a, b]) => [a - 12, b + 3])), k * 0.012, 3), B.s) + fil(tube(T(...[[196, 316], [184, 336], [172, 410], [160, 500], [152, 556], [158, 590]].map(mx)), k * 0.006, 3), m > 0 ? B.l : warm), w, seed + m); };
  // glass: pear shape, sooty at the top, flame behind
  const gP = [[209, 398], [267, 394], [326, 398], [343, 436], [349, 486], [338, 532], [314, 578], [267, 584], [220, 578], [196, 532], [185, 486], [191, 436]], gl = T(...gP);
  const fh = (0.32 + 0.68 * bu) * (1 + 0.1 * flicker) * 92, fx = 3 * flicker, flame = T([267 - 17 - 5 * bu, 552, 0], [267 - 20 - 5 * bu, 552 - fh * 0.32], [262 + fx, 552 - fh * 0.74], [270 + fx * 2.4, 552 - fh], [280 + fx, 552 - fh * 0.62], [267 + 18 + 5 * bu, 552 - fh * 0.26], [267 + 15 + 4 * bu, 554]);
  const core = T([258, 552], [256, 552 - fh * 0.24], [266 + fx * 0.6, 552 - fh * 0.58], [276, 552 - fh * 0.24], [276, 552]);
  const gOff = mix(M.glass, M.woodDD, 0.68), gIn = mix(gOff, M.glass, lit), halo = mix(M.glass, M.glassL, 0.55);
  const inG = (lit ? poly([[222, 566], [204, 500], [214, 446], [262, 424 + (1 - bu) * 60], [316, 440 + (1 - bu) * 30], [331, 496], [314, 566]], halo, 0.35 + 0.65 * bu) : "")
    + fil(T([262, 584], [259, 552], [276, 552], [273, 584]), M.woodDD) + (lit ? fil(flame, E.flame) + fil(core, E.flameL) : "")
    + (big ? line(T([258, 556], [267, 550], [277, 556]), k * 0.006) : "")
    + poly([[180, 384], [360, 384], [350, 424], [330, 418], [312, 436], [292, 420], [270, 430], [246, 418], [226, 438], [208, 424], [186, 446]], M.woodDD, 0.5) + (big ? poly([[320, 420], [352, 440], [352, 520], [334, 548], [338, 490], [330, 450]], M.brassD, 0.4) : "")
    + poly([[199, 452], [208, 440], [207, 486], [212, 530], [204, 528], [196, 490]], E.flameL, 0.75);
  const guard = tiny ? "" : [[[184, 455], [228, 492], [268, 528], [322, 566]], [[350, 455], [306, 492], [266, 528], [212, 566]]].map((L) => line(T(...L), k * 0.0095, mix(E.ink, M.brassD, 0.35))).join("");
  // tank with foot, burner above it
  const tank = form(T([172, 616], [204, 602], [267, 597], [330, 602], [364, 616], [372, 652], [382, 676], [378, 694], [330, 708], [267, 713], [204, 708], [157, 694], [153, 676], [164, 652]), B.f,
    poly([[150, 664], [204, 680], [267, 684], [330, 678], [390, 660], [390, 720], [150, 720]], B.s) + poly([[318, 596], [372, 600], [390, 700], [340, 712], [346, 660]], B.s) + poly([[176, 612], [222, 602], [290, 600], [340, 606], [300, 616], [230, 618]], warm)
    + (tiny ? "" : poly([[176, 630], [190, 628], [190, 654], [178, 658]], B.l) + line(T([164, 658], [210, 670], [267, 673], [330, 668], [372, 656]), wi))
    + (big ? poly([[232, 632], [252, 626], [268, 636], [258, 652], [238, 650]], B.s) + line(T([234, 648], [252, 655], [268, 638]), k * 0.006, B.l) + line(T([200, 696], [240, 701], [290, 701]), k * 0.005, B.l, 0.7) : ""), w, seed + 3);
  const burner = form(T([218, 574], [267, 570], [316, 574], [312, 592], [324, 604], [267, 612], [210, 604], [222, 592]), B.f, poly([[280, 565], [330, 565], [330, 615], [290, 612]], B.s) + poly([[222, 576], [267, 573], [306, 577], [267, 582]], warm), w * 0.8, seed + 4)
    + (big ? form(T([308, 580], [334, 580], [340, 570], [352, 570], [354, 592], [342, 595], [334, 590], [308, 591]), B.f, "", wi, 5) : "");
  // chimney: skirt, collar, cap with air holes, knob
  const hood = form(T([204, 402], [212, 366], [221, 350], [313, 350], [322, 366], [330, 402], [267, 409]), B.f, poly([[284, 340], [340, 340], [340, 412], [292, 412]], B.s) + poly([[212, 396], [267, 402], [322, 396], [330, 410], [204, 410]], mix(B.s, E.flame, 0.5 * lit)) + poly([[222, 360], [232, 356], [226, 392], [216, 394]], B.l), w * 0.9, seed + 5)
    + form(T([214, 292], [267, 287], [320, 292], [322, 340], [328, 350], [267, 358], [206, 350], [212, 340]), B.f, poly([[288, 280], [340, 280], [340, 362], [286, 362], [292, 330]], B.s) + poly([[222, 298], [234, 296], [232, 338], [220, 340]], B.l) + (tiny ? "" : line(T([211, 338], [267, 345], [323, 338]), wi)), w * 0.9, seed + 6)
    + form(T([246, 262], [250, 240], [262, 230], [276, 231], [286, 242], [288, 262]), B.f, poly([[270, 225], [292, 235], [292, 265], [274, 265]], B.s), w * 0.8, seed + 7)
    + form(T([200, 268], [240, 257], [294, 257], [336, 268], [330, 280], [320, 292], [267, 298], [214, 292], [206, 280]), B.f, poly([[290, 250], [342, 262], [324, 296], [286, 298]], B.s) + poly([[208, 268], [244, 260], [280, 260], [240, 268]], B.l), w * 0.9, seed + 8)
    + (big ? [[232, 318], [254, 321], [278, 321], [300, 318]].map(([a, b], i) => fil(T([a - 5, b - 8 + i % 2], [a + 4, b - 8], [a + 5, b + 8], [a - 4, b + 7]), E.ink)).join("") : "");
  const glass = form(gl, gIn, inG, w * 0.7, seed + 9);
  const front = G(O[0], O[1], ang, glass + guard + burner + tank + side(1) + side(-1) + hood), back = G(O[0], O[1], ang, wire);
  // warm light on the ground: ragged flat tones, no blur
  let light = ""; const pw = o.wide ?? hw * 3.2;
  if (pool > 0 && lit) { const gy = by === "ground" ? y : O[1] - k * 0.02, rag = (R, sd, sq) => LB.smoothPath(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, rr = R * (1 + 0.03 * flicker) * (0.9 + 0.2 * hash(sd + i * 1.7) + (i % 2 ? 0.05 : -0.05)); return [O[0] + Math.cos(a) * rr, gy + Math.sin(a) * rr * sq]; }), true, 0.35);
    light = [[1, 0.2, 3], [0.68, 0.3, 17], [0.4, 0.42, 41]].map(([f, a, sd], i) => fil(rag(pw * f, seed + sd, 0.3), i < 2 ? M.lampG : M.lampGL, a * pool * lit)).join(""); }
  const at = (p) => rot(T(p)[0], ang, O);
  return { back, front, light, at: { flame: at([267, 520]), grip: at([263, 150]), base: at([267, 712]), top: at([267, 230]), k, half: hw } };
}

// ------------------------------------------------------------ the key. Typed off cast-sheet (crop x 8, turned level): ring left, two-tooth bit up at the right end. 1 = whole length
const KB = { out: [[0.0, 0.03], [0.012, -0.075], [0.07, -0.142], [0.145, -0.152], [0.225, -0.118], [0.268, -0.045], [0.28, -0.03], [0.281, 0.035], [0.268, 0.05], [0.232, 0.118], [0.155, 0.158], [0.075, 0.143], [0.018, 0.092]], hole: [[0.062, 0.02], [0.072, -0.052], [0.118, -0.092], [0.172, -0.083], [0.212, -0.035], [0.215, 0.034], [0.18, 0.084], [0.122, 0.1], [0.077, 0.071]] };
export function key(o = {}) {
  const { x = 540, y = 1200, len = 200, ang = 0, by = "mid", flip = false, cord = null } = o, f = flip ? -1 : 1, w = o.w ?? clamp(len * 0.016, 1.8, 7.5), big = len > 150;
  const an = { mid: 0.5, ring: 0.03, tip: 1 }[by] ?? 0.5, S = (L) => L.map(([a, b, c]) => [(a - an) * len, b * len * f, ...(c ? [c] : [])]), K = { f: M.key, s: M.keyD, l: M.keyL };
  const lo = f > 0 ? (L) => S(L) : (L) => S(L.map(([a, b, c]) => [a, -b, c]));   // the light always from above
  const bit = form(S([[0.762, 0.0, 1], [0.758, -0.09], [0.744, -0.165, 1], [0.79, -0.178, 1], [0.799, -0.132, 1], [0.838, -0.136, 1], [0.836, -0.186, 1], [0.902, -0.196, 1], [0.907, -0.1], [0.912, 0.0, 1]]), K.f, fil(S([[0.87, -0.2], [0.92, -0.2], [0.92, 0.0], [0.875, 0.0], [0.865, -0.1]]), K.s) + (big ? fil(S([[0.77, -0.16], [0.783, -0.165], [0.785, -0.06], [0.772, -0.05]]), K.l) + fil(S([[0.8, -0.1], [0.84, -0.105], [0.842, -0.075], [0.803, -0.07]]), K.s) : ""), w, 3);
  const shaft = form(S([[0.26, -0.031], [0.5, -0.029], [0.75, -0.034], [0.955, -0.034], [0.988, -0.024], [1.0, 0.0], [0.988, 0.026], [0.955, 0.036], [0.7, 0.032], [0.5, 0.032], [0.26, 0.034]]), K.f, fil(lo([[0.25, 0.008], [0.6, 0.011], [1.0, 0.006], [1.0, 0.05], [0.25, 0.05]]), K.s) + line(lo([[0.36, -0.016], [0.55, -0.015], [0.72, -0.018]]), len * 0.011, K.l) + (big ? line(lo([[0.93, -0.017], [0.96, -0.018], [0.983, -0.008]]), len * 0.01, K.l) + line(lo([[0.76, 0.013], [0.82, 0.016], [0.86, 0.013]]), len * 0.006) : ""), w, 5);
  const col = (a, h, b) => form(S([[a, -h], [a + b * 0.5, -h * 1.1], [a + b, -h], [a + b * 1.05, 0], [a + b, h], [a + b * 0.5, h * 1.1], [a, h], [a - b * 0.05, 0]]), K.f, fil(lo([[a - 0.01, h * 0.25], [a + b + 0.01, h * 0.2], [a + b + 0.01, h * 1.3], [a - 0.01, h * 1.3]]), K.s) + fil(lo([[a + b * 0.25, -h * 0.85], [a + b * 0.7, -h * 0.8], [a + b * 0.6, -h * 0.4], [a + b * 0.25, -h * 0.4]]), K.l), w * 0.9, 7);
  const dO = path(S(KB.out)), dH = path(S(KB.hole)), id = LB.uid("k");
  const ring = `<clipPath id="${id}"><path clip-rule="evenodd" d="${dO}${dH}"/></clipPath><path fill-rule="evenodd" d="${dO}${dH}" fill="${K.f}"/><g clip-path="url(#${id})">${fil(lo([[0.0, 0.05], [0.05, 0.115], [0.13, 0.135], [0.21, 0.1], [0.262, 0.02], [0.3, 0.03], [0.26, 0.17], [0.1, 0.19], [-0.02, 0.12]]), K.s)}${line(lo([[0.03, 0.0], [0.045, -0.07], [0.1, -0.118], [0.16, -0.122], [0.21, -0.09]]), len * 0.014, K.l)}${big ? line(lo([[0.07, 0.075], [0.115, 0.108], [0.17, 0.1], [0.215, 0.05]]), len * 0.008, K.l, 0.7) : ""}</g>` + inkd(dO, w, 2) + `<path d="${dH}" fill="none" stroke="${E.ink}" stroke-width="${r1(w * 0.85)}"/>`;
  const at = (u, v = 0) => rot([(u - an) * len, v * len * f], ang, [x, y]), R = at(0.035), front = G(x, y, ang, bit + shaft + col(0.285, 0.05, 0.03) + col(0.33, 0.042, 0.022) + ring);
  let back = "", over = "";
  if (cord) { const cw = clamp(len * 0.017, 2, 8), mk = (E1, bend) => { const m = [lerp(E1[0], R[0], 0.55) + bend, lerp(E1[1], R[1], 0.55)], P = [E1, m, [lerp(E1[0], R[0], 0.93) + bend * 0.2, lerp(E1[1], R[1], 0.93)], R]; return fil(tube(P, cw + w * 0.55, 5), E.ink) + fil(tube(P, cw, 5), M.rope) + fil(tube(P.map((p) => [p[0] + cw * 0.45, p[1] + cw * 0.2]), cw * 0.38, 5), mix(M.rope, E.ink, 0.35)); };
    back = mk(cord[1], 0.04 * len); over = mk(cord[0], -0.04 * len) + form([[R[0] - cw * 1.6, R[1] - cw * 1.7], [R[0] + cw * 1.3, R[1] - cw * 1.9], [R[0] + cw * 1.9, R[1] + cw * 0.4], [R[0] + cw * 0.6, R[1] + cw * 2], [R[0] - cw * 1.5, R[1] + cw * 1.3]], M.rope, "", w * 0.7); }
  return { back, front: front + over, svg: back + front + over, at: { ring: R, mid: at(0.5), tip: at(1), collar: at(0.31) } };
}

// ------------------------------------------------------------ the barn lock: a heavy hand-forged padlock, on hasp and bolt. 1 = half its width
export function lock(o = {}) {
  const { x = 540, y = 1000, r = 130, ang = 0, jump = 0, shut = 1, bar = true, key: kt = null } = o, w = clamp(r * 0.036, 2.2, 8), S = (L) => L.map(([a, b, c]) => [a * r, b * r, ...(c ? [c] : [])]), I = { f: M.iron, s: M.ironD, l: M.ironL }, mid = mix(I.f, I.l, 0.42), big = r > 95;
  const piv = [x, y - r * 1.34], a2 = ang + Math.sin(clamp(jump) * Math.PI) * 5, up = -r * 0.16 * Math.sin(clamp(jump) * Math.PI), wrap = (s) => `<g transform="translate(0 ${r1(up)}) rotate(${r1(a2)} ${r1(piv[0])} ${r1(piv[1])}) translate(${r1(x)} ${r1(y)})">${s}</g>`;
  const P = (L, c, op) => fil(S(L), c, op), rust = mix(M.scarD, I.f, 0.45);
  const rivet = (a, b, z = 0.09) => form(S([[a - z, b], [a - z * 0.6, b - z * 0.85], [a + z * 0.3, b - z], [a + z, b - z * 0.1], [a + z * 0.6, b + z * 0.8], [a - z * 0.4, b + z * 0.9]]), I.f, P([[a, b - z * 0.2], [a + z, b - z], [a + z, b + z], [a - z, b + z]], I.s) + P([[a - z * 0.6, b - z * 0.3], [a - z * 0.1, b - z * 0.7], [a + z * 0.1, b - z * 0.3], [a - z * 0.3, b]], I.l), w * 0.55);
  // hasp plate + the square bolt that runs across the door's edge
  const back = !bar ? "" : G(x, y, 0, form(S([[-3.1, -1.66, 1], [-1.2, -1.69], [1.0, -1.65], [2.75, -1.68, 1], [2.77, -1.32, 1], [0.6, -1.29], [-1.4, -1.32], [-3.12, -1.28, 1]]), I.f, P([[-3.2, -1.44], [-1, -1.47], [1, -1.43], [2.9, -1.46], [2.9, -1.2], [-3.2, -1.2]], I.s) + line(S([[-2.9, -1.6], [-1.6, -1.62], [-0.7, -1.6]]), r * 0.045, I.l) + line(S([[0.9, -1.59], [1.8, -1.61], [2.6, -1.6]]), r * 0.04, I.l) + P([[-2.5, -1.5], [-2.1, -1.55], [-1.9, -1.42], [-2.3, -1.36]], rust, 0.6), w, 11)
    + [-2.25, 1.75].map((c, i) => form(S([[c - 0.2, -1.92, 1], [c + 0.22, -1.94, 1], [c + 0.24, -1.05, 1], [c - 0.21, -1.02, 1]]), I.f, P([[c + 0.04, -2], [c + 0.3, -2], [c + 0.3, -1], [c + 0.06, -1]], I.s) + P([[c - 0.15, -1.86], [c - 0.08, -1.87], [c - 0.07, -1.1], [c - 0.14, -1.1]], I.l), w, 13 + i) + rivet(c, -1.8) + rivet(c, -1.16)).join("")
    + form(S([[-0.5, -1.86], [-0.2, -2.0], [0.24, -2.0], [0.52, -1.84], [0.56, -1.4], [0.44, -1.06], [0.0, -0.98], [-0.44, -1.06], [-0.55, -1.4]]), I.f, P([[0.1, -2.1], [0.7, -2.1], [0.7, -0.9], [0, -0.9], [0.22, -1.4]], I.s), w, 17));
  const open = 1 - clamp(shut), sh = S([[-0.6, -0.55], [-0.62, -1.0], [-0.5, -1.42], [-0.2, -1.68], [0.2, -1.69], [0.5, -1.44], [0.62, -1.0], [0.61, -0.55 - 0.42 * open]]).map((p) => open ? rot([p[0] + 0.6 * r, p[1] + 0.5 * r], -26 * open, [-0.6 * r, -0.5 * r]) : p);
  const shackle = form(tube(sh, (s) => r * (0.145 - 0.012 * Math.sin(s * Math.PI)), 4), I.f, fil(tube(sh.map((p) => [p[0] + r * 0.06, p[1] + r * 0.05]), r * 0.075, 4), I.s) + fil(tube(sh.slice(0, 6).map((p) => [p[0] - r * 0.05, p[1] - r * 0.055]), r * 0.024, 4), I.l), w, 19);
  // body: a shield, wider at the shoulders, hammered, one dent, rust at the lower edge
  const body = form(S([[-0.86, -0.68], [-0.45, -0.76], [0.0, -0.72], [0.46, -0.77], [0.88, -0.67], [1.0, -0.4], [0.97, 0.05], [0.86, 0.48], [0.56, 0.86], [0.04, 1.08], [-0.52, 0.9], [-0.85, 0.5], [-0.98, 0.06], [-1.0, -0.42]]), mid,
    P([[0.42, -0.9], [1.1, -0.9], [1.1, 0.6], [0.3, 1.2], [-0.8, 1.0], [-0.72, 0.72], [-0.1, 0.86], [0.42, 0.62], [0.68, 0.18], [0.72, -0.4]], I.f) + P([[0.78, -0.8], [1.1, -0.8], [1.1, 0.7], [0.2, 1.2], [-0.5, 1.05], [0.1, 0.96], [0.62, 0.7], [0.84, 0.2], [0.88, -0.3]], I.s)
    + P([[-0.88, -0.5], [-0.74, -0.6], [-0.3, -0.63], [-0.52, -0.55], [-0.74, -0.48], [-0.84, -0.2], [-0.84, 0.1], [-0.92, 0.0]], I.l) + P([[-0.7, 0.42], [-0.5, 0.5], [-0.34, 0.74], [-0.46, 0.84], [-0.72, 0.66]], rust, 0.75) + P([[0.36, -0.58], [0.6, -0.55], [0.56, -0.4], [0.4, -0.42]], rust, 0.6)
    + (big ? line(S([[-0.62, 0.2], [-0.52, 0.32], [-0.36, 0.34]]), w * 0.6) + line(S([[0.5, 0.42], [0.6, 0.3], [0.62, 0.16]]), w * 0.6) + line(S([[-0.3, -0.56], [-0.18, -0.5], [-0.02, -0.52]]), w * 0.5) : ""), w * 1.1, 23);
  const rim = line(S([[-0.84, -0.42], [-0.4, -0.5], [0.0, -0.46], [0.44, -0.51], [0.86, -0.41]]), w * 0.7) + [[-0.78, -0.24], [0.8, -0.25], [-0.02, 0.88]].map(([a, b]) => rivet(a, b, 0.075)).join("");
  const plate = form(S([[-0.3, -0.26], [0.0, -0.34], [0.32, -0.25], [0.36, 0.1], [0.22, 0.5], [0.0, 0.62], [-0.23, 0.49], [-0.35, 0.1]]), I.f, P([[0.1, -0.4], [0.5, -0.4], [0.5, 0.7], [-0.1, 0.7], [0.14, 0.3]], I.s) + P([[-0.24, -0.18], [-0.02, -0.26], [-0.16, -0.12], [-0.24, 0.1]], I.l), w * 0.8, 29);
  const hole = fil(S([[-0.1, -0.06], [0.0, -0.16], [0.11, -0.06], [0.08, 0.06], [0.05, 0.12, 1], [0.1, 0.36, 1], [-0.09, 0.37, 1], [-0.04, 0.12, 1], [-0.09, 0.05]]), E.ink);
  let kk = "";
  if (kt !== null && kt !== undefined) { const kl = r * 2.5, tw = clamp(kt) * 180;   // the key end-on: the shaft comes out toward us, the ring stands across and turns
    kk = `<g transform="translate(0 ${r1(r * 0.02)}) rotate(${r1(-90 + tw)})">` + form([[-r * 0.13, -r * 0.13], [r * 0.12, -r * 0.14], [r * 0.15, r * 0.11], [0, r * 0.17], [-r * 0.14, r * 0.12]], M.key, P([[0, -0.2], [0.2, -0.2], [0.2, 0.2], [-0.1, 0.2]], M.keyD), w * 0.8)
      + (() => { const Z = (L) => L.map(([a, b]) => [(a - 0.31) * -kl, b * kl * 0.8]), dO = path(Z(KB.out)), dH = path(Z(KB.hole)), id = LB.uid("k"); return `<clipPath id="${id}"><path clip-rule="evenodd" d="${dO}${dH}"/></clipPath><path fill-rule="evenodd" d="${dO}${dH}" fill="${M.key}"/><g clip-path="url(#${id})">${fil(Z([[0.0, 0.05], [0.05, 0.115], [0.13, 0.135], [0.21, 0.1], [0.262, 0.02], [0.3, 0.03], [0.26, 0.17], [0.1, 0.19], [-0.02, 0.12]]), M.keyD)}${line(Z([[0.03, 0.0], [0.045, -0.07], [0.1, -0.118], [0.16, -0.122], [0.21, -0.09]]), kl * 0.016, M.keyL)}</g>` + inkd(dO, w, 2) + `<path d="${dH}" fill="none" stroke="${E.ink}" stroke-width="${r1(w * 0.8)}"/>`; })() + "</g>"; }
  const front = wrap(shackle + body + rim + plate + hole + kk), at = (a, b) => { const p = rot([x + a * r - piv[0], y + b * r - piv[1]], a2, piv); return [p[0], p[1] + up]; };
  return { back, front, svg: back + front, at: { hole: at(0, 0), grip: at(0, 0.95), top: at(0, -1.6), left: at(-1, 0), right: at(1, 0) } };
}

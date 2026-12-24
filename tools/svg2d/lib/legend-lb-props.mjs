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

// ------------------------------------------------------------ iron ring on the house door
export function ringHandle({ x = 540, y = 1000, r = 40, ang = 0 } = {}) {
  const w = clamp(r * 0.09, 1.8, 7), S = (L) => L.map(([a, b]) => [a * r, b * r]), I = { f: M.iron, s: M.ironD, l: M.ironL };
  const plate = form(S([[-0.5, -0.78], [0.02, -0.92], [0.54, -0.76], [0.66, -0.3], [0.5, 0.12], [0.0, 0.26], [-0.52, 0.1], [-0.66, -0.32]]), I.f, fil(S([[0.1, -1], [0.8, -1], [0.8, 0.3], [-0.2, 0.4], [0.3, -0.1]]), I.s) + fil(S([[-0.46, -0.66], [-0.05, -0.8], [-0.3, -0.6], [-0.52, -0.3]]), I.l), w, 3);
  const R = S([[0.02, -0.36], [0.5, -0.2], [0.84, 0.22], [0.82, 0.72], [0.46, 1.12], [-0.04, 1.22], [-0.52, 1.08], [-0.84, 0.68], [-0.84, 0.18], [-0.48, -0.22], [-0.02, -0.36]]);
  const ring = `<g transform="rotate(${r1(ang)} 0 ${r1(-0.36 * r)})">` + fil(tube(R, r * 0.115 + w * 0.7, 4), E.ink) + fil(tube(R, r * 0.115, 4), I.f) + fil(tube(R.map((p) => [p[0] + r * 0.035, p[1] + r * 0.04]), r * 0.06, 4), I.s) + line(R.slice(6, 10).map((p) => [p[0] - r * 0.03, p[1] - r * 0.03]), r * 0.07, I.l) + "</g>";
  return G(x, y, 0, plate + ring + form(S([[-0.2, -0.5], [0.02, -0.6], [0.22, -0.48], [0.2, -0.24], [0.0, -0.16], [-0.2, -0.26]]), I.f, fil(S([[-0.12, -0.44], [0.0, -0.52], [0.06, -0.4], [-0.06, -0.34]]), I.l), w * 0.8, 5));
}

// ------------------------------------------------------------ seven clay bowls with milk soup, wooden spoons
export function spoon({ x = 0, y = 0, len = 120, ang = 0 } = {}) {
  const w = clamp(len * 0.022, 1.4, 5), S = (L) => L.map(([a, b]) => [a * len, b * len]), c = M.tableL;
  return G(x, y, ang, form(S([[0.0, -0.022], [0.2, -0.03], [0.45, -0.02], [0.66, -0.026], [0.74, -0.075], [0.86, -0.1], [0.97, -0.06], [1.0, 0.0], [0.97, 0.062], [0.86, 0.1], [0.74, 0.078], [0.66, 0.028], [0.45, 0.024], [0.2, 0.034], [0.0, 0.026]]), c, fil(S([[0, 0.006], [0.5, 0.006], [0.7, 0.04], [0.86, 0.075], [1, 0.05], [1, 0.12], [0, 0.12]]), M.tableD) + fil(S([[0.77, -0.02], [0.86, -0.058], [0.94, -0.02], [0.93, 0.03], [0.84, 0.05], [0.77, 0.03]]), M.table), w, 3));
}
const BOWLS = [   // profile of the right side from the rim down (x, y in half widths), rim depth, clay, band colours, band kind
  { p: [[1, 0.02], [0.97, 0.22], [0.82, 0.5], [0.56, 0.7], [0.5, 0.82]], ry: 0.37, c: 0, b: "b4", kind: "line" }, { p: [[1, 0.0], [0.88, 0.16], [0.86, 0.4], [0.7, 0.66], [0.52, 0.76]], ry: 0.35, c: 0.35, b: "b7", kind: "zig" },
  { p: [[1, 0.04], [1.0, 0.3], [0.92, 0.56], [0.72, 0.74], [0.62, 0.8]], ry: 0.38, c: -0.3, b: "b3", kind: "dots" }, { p: [[1, 0.0], [0.9, 0.26], [0.7, 0.5], [0.44, 0.62], [0.42, 0.76]], ry: 0.36, c: 0.15, b: "b5", kind: "line2" },
  { p: [[1, 0.03], [0.98, 0.34], [0.86, 0.64], [0.6, 0.84], [0.54, 0.88]], ry: 0.38, c: -0.15, b: "b7", kind: "wave" }, { p: [[1, 0.0], [0.93, 0.2], [0.78, 0.44], [0.6, 0.6], [0.56, 0.7]], ry: 0.34, c: 0.5, b: "b4", kind: "zig" },
  { p: [[1, 0.02], [0.96, 0.28], [0.8, 0.54], [0.54, 0.68], [0.48, 0.76]], ry: 0.37, c: 0.1, b: "stripeT", kind: "line" },
];
export function bowl({ x = 540, y = 1200, w: W0 = 180, n: k = 1, spoon: sp = 200, soup = 0.8, tilt = 0 } = {}) {
  const b = BOWLS[(k - 1) % 7], R = W0 / 2, w = clamp(R * 0.045, 1.8, 5.5), S = (L) => L.map(([a, c, z]) => [a * R, c * R, ...(z ? [z] : [])]), cl = b.c > 0 ? mix(M.bowl, M.b7, b.c * 0.6) : mix(M.bowl, M.bowlD, -b.c), D = mix(cl, M.bowlD, 0.75), Lt = mix(cl, M.milk, 0.35), ry = b.ry, bc = M[b.b];
  const el = (a, c, dy = 0, s = 1) => [[-a, dy], [-a * 0.82, dy - c * 0.6], [-a * 0.42, dy - c * 0.93], [a * 0.06, dy - c * 1.0], [a * 0.5, dy - c * 0.88], [a * 0.86, dy - c * 0.52], [a, dy + 0.01], [a * 0.84, dy + c * 0.57], [a * 0.44, dy + c * 0.92], [-a * 0.03, dy + c * 1.02], [-a * 0.47, dy + c * 0.9], [-a * 0.85, dy + c * 0.55]].map(([p, q2]) => [p * s, q2 * s]);
  const low = b.p[b.p.length - 1], bd = [[-1, 0.0], ...b.p.slice(1).map(([a, c]) => [-a, c]), [-low[0] * 0.5, low[1] + 0.12], [low[0] * 0.5, low[1] + 0.13], ...b.p.slice(1).reverse(), [1, 0]];
  const arc = (h, amp = 0) => Array.from({ length: 13 }, (_, i) => { const u = -1 + i / 6; return [u, h + ry * 0.92 * Math.sqrt(Math.max(0, 1 - u * u)) + (amp ? (i % 2 ? amp : -amp) : 0)]; });
  const bw = R * 0.075, band = { line: () => fil(tube(S(arc(0.16)), bw, 2), bc), line2: () => fil(tube(S(arc(0.12)), bw * 0.6, 2), bc) + fil(tube(S(arc(0.29)), bw * 0.6, 2), bc), zig: () => `<path d="M${S(arc(0.17, 0.05)).map((p) => p.map(r1).join(" ")).join("L")}" fill="none" stroke="${bc}" stroke-width="${r1(bw)}"/>`, wave: () => fil(tube(S(arc(0.18, 0.035)), bw * 0.8, 3), bc), dots: () => S(arc(0.18)).slice(1, 12).map(([a, c]) => fil([[a - bw * 0.8, c], [a, c - bw * 0.9], [a + bw * 0.9, c], [a, c + bw * 0.8]], bc)).join("") }[b.kind]();
  const out = form(S(bd), cl, band + fil(S([[0.42, -0.1], [1.1, -0.1], [1.1, 1.2], [-0.4, 1.2], [-0.2, 0.8], [0.3, 0.72], [0.62, 0.42], [0.72, 0.1]]), D, 0.7) + fil(S([[-0.9, 0.2], [-0.82, 0.22], [-0.7, 0.48], [-0.6, 0.64], [-0.78, 0.5]]), Lt), w, k);
  const lv = lerp(0.2, 0.05, clamp(soup)), sa = 0.88 - lv * 0.4, inner = form(S(el(0.9, ry * 0.87)), D, fil(S(el(sa, ry * sa * 0.92, lv)), M.milk) + fil(S([[0.1, lv + 0.32], [0.6, lv + 0.18], [0.8, lv - 0.06], [0.95, lv + 0.1], [0.6, lv + 0.4], [0, lv + 0.45]]), mix(M.milk, M.bowlD, 0.25)) + [[-0.34, -0.04, 1], [0.12, 0.09, 0.8], [0.34, -0.1, 0.9]].map(([a, c, z], i) => form(S([[a - 0.12 * z, c + lv], [a - 0.02, c - 0.07 * z + lv], [a + 0.12 * z, c - 0.03 + lv], [a + 0.1 * z, c + 0.05 * z + lv], [a - 0.05, c + 0.07 * z + lv]]), mix(M.scar, M.milk, 0.3), "", w * 0.45, i)).join(""), w * 0.6, k + 9);
  const rim = form(S(el(1, ry)), Lt, "", w, k + 5), hs = sp === null ? "" : (() => { const a = sp * Math.PI / 180, e = [Math.cos(a) * 1.62 * R, Math.sin(a) * 0.7 * R - 0.16 * R], t = [0.18 * R, (lv + 0.05) * R], an = Math.atan2(t[1] - e[1], t[0] - e[0]) * 180 / Math.PI; return spoon({ x: e[0], y: e[1], len: Math.hypot(t[0] - e[0], t[1] - e[1]), ang: an }) + fil(S([[-0.02, lv + 0.02], [0.2, lv - 0.05], [0.42, lv + 0.04], [0.3, lv + 0.16], [0.04, lv + 0.15]]), M.milk); })();
  const sh = fil(S([[-0.55, low[1] + 0.02], [0.4, low[1] - 0.04], [1.25, low[1] - 0.18], [1.3, low[1] + 0.02], [0.7, low[1] + 0.2], [-0.2, low[1] + 0.22]]), M.tableD, 0.6);
  return G(x, y, tilt, sh + out + rim + inner + hs);
}
const NEAR = [[250, 1420], [470, 1440], [700, 1430], [300, 1290], [520, 1300], [740, 1290]], SPD = [150, 200, 20, 205, 335, 345];
export function bowls({ push = 0, spoons = true, skip = [], near = NEAR, nico = [540, 1060], soup = 0.8 } = {}) {
  const ord = near.map((p, i) => [p, i]).sort((a, b) => a[0][1] - b[0][1]), wd = (y) => lerp(150, 186, clamp((y - 1290) / 140)), u = clamp(push), e = u * u * (3 - 2 * u), N = [nico[0] - 14 * e, nico[1] - 31 * e];
  const end = (p, i, wq) => { const a = SPD[i] * Math.PI / 180; return [p[0] + Math.cos(a) * 0.81 * wq, p[1] + (Math.sin(a) * 0.35 - 0.08) * wq]; };
  return { near: ord.map(([p, i]) => bowl({ x: p[0], y: p[1], w: wd(p[1]), n: i + 1, soup: soup - (i % 3) * 0.2, spoon: spoons && !skip.includes(i + 1) ? SPD[i] : null })).join(""), far: bowl({ x: N[0], y: N[1], w: 96, n: 7, soup, spoon: spoons && !skip.includes(7) ? 25 : null }), at: { near, nico: N, spoons: near.map((p, i) => end(p, i, wd(p[1]))) } };
}

// ------------------------------------------------------------ hats on pegs: 1 Bruno's beret, 2-5 the brothers' felt and straw hats, 6 Mateo's cap, 7 the small one
export function hat(k = 2, { x = 540, y = 600, w: W0, peg = true, shade = true } = {}) {
  const Wd = W0 ?? [150, 180, 186, 176, 190, 140, 118][k - 1], R = Wd / 2, w = clamp(R * 0.045, 1.8, 6), S = (L) => L.map(([a, b, c]) => [a * R, b * R, ...(c ? [c] : [])]), P = (L, c, o) => fil(S(L), c, o);
  const pg = peg ? form(S([[-0.07, -0.2], [0.02, -0.25], [0.09, -0.18], [0.08, 0.14], [-0.06, 0.14]].map(([a, b]) => [a, b - 0.09])), M.peg, "", w * 0.7) : "", sh = (L) => shade ? `<g opacity=".3">${P(L.map(([a, b]) => [a + 0.12, b + 0.14]), E.ink)}</g>` : "";
  let O, s;
  if (k === 1) { O = [[-0.98, 0.44], [-0.86, 0.12], [-0.42, -0.1], [0.06, -0.14], [0.6, 0.0], [0.96, 0.34], [0.9, 0.72], [0.4, 0.94], [-0.24, 0.98], [-0.8, 0.84]];
    s = form(S(O), M.beret, P([[0.3, -0.2], [1.1, 0.0], [1.1, 1.1], [-0.8, 1.1], [-0.6, 0.86], [0.1, 0.84], [0.62, 0.6], [0.66, 0.26]], E.ink, 0.45) + P([[-0.8, 0.34], [-0.5, 0.06], [-0.05, 0.0], [-0.42, 0.18], [-0.68, 0.48]], M.beretL) + line(S([[-0.3, 0.7], [0.0, 0.62], [0.36, 0.66]]), w * 0.6, M.beretL), w, 3) + form(S([[-0.04, -0.12], [-0.06, -0.26], [0.03, -0.29], [0.06, -0.12]]), M.beret, "", w * 0.7); }
  else if (k === 6) { O = [[-0.86, 0.5], [-0.78, 0.1], [-0.36, -0.16], [0.16, -0.18], [0.66, 0.04], [0.86, 0.46], [0.8, 0.66], [0.98, 0.92], [0.4, 1.06], [-0.4, 1.06], [-0.96, 0.9], [-0.8, 0.66]];
    s = form(S(O), M.pBlue, P([[0.3, -0.3], [1, -0.1], [1, 1.1], [0.1, 1.1], [0.46, 0.6]], M.pBlueD) + line(S([[-0.02, -0.2], [-0.08, 0.2], [-0.04, 0.6]]), w * 0.6) + line(S([[-0.5, -0.06], [-0.56, 0.3], [-0.46, 0.62]]), w * 0.5) + P([[-1, 0.84], [-0.4, 0.68], [0.4, 0.68], [1, 0.84], [1, 1.2], [-1, 1.2]], M.pBlueD) + P([[-0.7, 0.88], [-0.3, 0.78], [0.2, 0.78], [-0.2, 0.86]], M.pBlue), w, 5) + line(S([[-0.8, 0.68], [-0.3, 0.6], [0.3, 0.6], [0.8, 0.68]]), w * 0.8); }
  else { const V = { 2: { c: "hatA", ch: 0.62, cw: 0.5, by: 0.3, band: M.hatAD, dip: 0.08 }, 3: { c: "hatB", ch: 0.5, cw: 0.52, by: 0.27, band: M.pBrownD, dip: 0.02 }, 4: { c: "pBrown", ch: 0.42, cw: 0.56, by: 0.25, band: M.pOchre, dip: 0.0 }, 5: { c: "hatB", ch: 0.66, cw: 0.46, by: 0.32, band: M.pBlueD, dip: 0.13 }, 7: { c: "hatB", ch: 0.56, cw: 0.5, by: 0.3, band: M.stripeT, dip: 0.06 } }[k], c = M[V.c], d = M[V.c + "D"], l = mix(c, M.linenL, 0.28), cy = 0.42, t = cy - V.ch, b = V.by, straw = V.c === "hatB";
    O = [[-1, cy + 0.03], [-0.84, cy - b * 0.55], [-0.4, cy - b * 0.86], [0.1, cy - b * 0.88], [0.6, cy - b * 0.72], [0.98, cy - 0.03], [0.9, cy + b * 0.62], [0.44, cy + b * 1.08], [-0.1, cy + b * 1.22], [-0.6, cy + b * 1.02], [-0.92, cy + b * 0.6]];
    s = form(S(O), c, P([[0.2, cy + 0.02], [1.1, cy - 0.3], [1.1, 1.2], [-0.7, 1.2], [-0.5, cy + b * 0.9], [0.1, cy + b * 0.86], [0.6, cy + b * 0.44]], d) + P([[-0.9, cy + 0.05], [-0.72, cy - b * 0.34], [-0.52, cy - b * 0.4], [-0.66, cy + 0.02], [-0.7, cy + b * 0.4]], l) + (straw ? [0.5, 0.75].map((f) => line(S([[-0.98 * f - 0.1, cy + 0.12], [-0.5 * f, cy + b * 1.2 * f], [0.1, cy + b * 1.3 * f], [0.6 * f + 0.1, cy + b * f]]), w * 0.4, d)).join("") : ""), w, k)
      + form(S([[-V.cw, cy + 0.02], [-V.cw * 0.94, t + 0.2], [-V.cw * 0.7, t + 0.03], [-V.cw * 0.25, t - 0.02], [0.02, t + V.dip], [V.cw * 0.35, t - 0.03], [V.cw * 0.78, t + 0.05], [V.cw * 0.98, t + 0.24], [V.cw * 1.02, cy + 0.03], [V.cw * 0.5, cy + 0.15], [-0.05, cy + 0.19], [-V.cw * 0.6, cy + 0.14]]), c, P([[V.cw * 0.2, t - 0.1], [1, t - 0.1], [1, 1], [0, 1], [V.cw * 0.42, cy - 0.1]], d) + P([[-V.cw * 0.84, cy - 0.1], [-V.cw * 0.8, t + 0.22], [-V.cw * 0.5, t + 0.08], [-V.cw * 0.56, cy - 0.12]], l) + fil(tube(S([[-0.7, cy - 0.08], [-V.cw * 0.6, cy + 0.02], [0, cy + 0.06], [V.cw * 0.6, cy + 0.02], [0.7, cy - 0.08]]), R * 0.075, 3), V.band) + (V.dip > 0.05 ? line(S([[0.01, t + V.dip - 0.02], [0.03, t + V.dip + 0.12], [0.0, t + V.dip + 0.2]]), w * 0.7) : ""), w * 0.9, k + 9); }
  return G(x, y, 0, pg + sh(O) + s);
}

// ------------------------------------------------------------ the yellow flower
export function flowerY({ x = 540, y = 1500, k = 120, ang = 0, laid = false } = {}) {
  const w = clamp(k * 0.022, 1.6, 5), S = (L) => L.map(([a, b]) => [a * k, b * k]), g = mix(M.b5, M.flower, 0.12), gd = M.b5d;
  const stem = fil(tube(S([[0, 0], [0.22, -0.035], [0.46, -0.03], [0.72, 0.0]]), k * 0.018 + w * 0.5, 4), E.ink) + fil(tube(S([[0, 0], [0.22, -0.035], [0.46, -0.03], [0.72, 0.0]]), k * 0.018, 4), g);
  const leaf = (P, sd) => form(S(P), g, line(S([P[0], [(P[0][0] + P[3][0]) / 2, (P[0][1] + P[3][1]) / 2], P[3]]), w * 0.6, gd), w * 0.8, sd);
  const pet = [-168, -118, -66, -18, 34, 84, 136].map((a, i) => { const L = 0.205 + 0.03 * hash(i + 3), f = 0.72 + 0.28 * Math.abs(Math.cos(a * Math.PI / 180)); return form(S([[0.02, 0], [0.08, -0.058], [L * 0.8, -0.072 + 0.02 * hash(i)], [L, -0.008], [L * 0.86, 0.062], [0.08, 0.05]].map((p) => { const r = rot(p, a); return [0.8 + r[0] * (laid ? f : 1), r[1] * (laid ? 0.7 : 1)]; })), i % 3 === 1 ? mix(M.flower, M.flowerD, 0.22) : M.flower, line(S([[0.05, 0], [L * 0.6, 0.004]].map((p) => { const r = rot(p, a); return [0.8 + r[0], r[1] * (laid ? 0.7 : 1)]; })), w * 0.6, M.flowerD), w * 0.8, i); }).join("");
  const eye = form(S([[0.73, -0.02], [0.77, -0.065], [0.83, -0.06], [0.872, -0.01], [0.85, 0.05], [0.785, 0.058]]), M.flowerD, fil(S([[0.76, -0.03], [0.8, -0.05], [0.83, -0.02], [0.79, 0.0]]), M.flower), w * 0.8);
  const sh = laid ? fil(S([[0.02, 0.05], [0.4, 0.04], [0.6, 0.1], [0.84, 0.2], [1.04, 0.12], [0.9, 0.24], [0.62, 0.2], [0.3, 0.09]]), M.earthDD, 0.55) : "";
  return G(x, y, ang, sh + stem + leaf([[0.3, -0.03], [0.36, -0.12], [0.5, -0.17], [0.6, -0.13], [0.5, -0.07], [0.4, -0.02]], 3) + leaf([[0.18, -0.02], [0.26, 0.06], [0.4, 0.12], [0.5, 0.1], [0.4, 0.03], [0.28, -0.01]], 5) + pet + eye);
}

// ------------------------------------------------------------ straw
// many stalks in one path per tone: each a sliver with a small bend
function stalks(list, tones) {
  const d = tones.map(() => ""); list.forEach(([x, y, a, len, w], i) => { const c = Math.cos(a), s = Math.sin(a), b = (hash(i * 3.1 + x) - 0.5) * len * 0.16, m = [x + c * len * 0.5 - s * b, y + s * len * 0.5 + c * b], e = [x + c * len, y + s * len], ox = -s * w / 2, oy = c * w / 2;
    d[Math.floor(hash(i * 7.7 + y) * tones.length)] += `M${r1(x + ox)} ${r1(y + oy)}Q${r1(m[0] + ox)} ${r1(m[1] + oy)} ${r1(e[0])} ${r1(e[1])}Q${r1(m[0] - ox)} ${r1(m[1] - oy)} ${r1(x - ox)} ${r1(y - oy)}Z`; });
  return d.map((v, i) => v ? `<path d="${v}" fill="${tones[i]}"/>` : "").join("");
}
export function strawBits(o = {}) {
  if (typeof o === "number") o = { seed: o, x0: -150, x1: 150, y0: -30, y1: 30 };
  const { x0 = 0, x1 = 1080, y0 = 1600, y1 = 1720, count = 60, seed = 1, len = 60 } = o;
  const L = Array.from({ length: count }, (_, i) => { const h = (k) => hash(seed * 31 + i * 5.3 + k); return [lerp(x0, x1, h(1)), lerp(y0, y1, h(2)), (h(3) - 0.5) * 1.5 + (h(4) > 0.5 ? Math.PI : 0), len * (0.5 + 0.9 * h(5)), len * 0.075 * (0.7 + 0.7 * h(6))]; });
  return stalks(L.map(([x, y, a, l, w]) => [x + w * 0.5, y + w * 0.9, a, l, w]), [M.strawDD]) + stalks(L, [M.straw, M.strawL, M.strawD, M.straw]);
}
export const strawIn = ({ pts = [], len = 40 } = {}) => pts.map(([x, y, a], i) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), P = [[x - c * len * 0.4, y - s * len * 0.4], [x + (hash(i) - 0.5) * len * 0.16, y + (hash(i + 5) - 0.5) * len * 0.14], [x + c * len * 0.6, y + s * len * 0.6]]; return fil(tube(P, len * 0.055 + 1.6, 3), E.ink) + fil(tube(P, len * 0.055, 3), i % 2 ? M.strawL : M.straw); }).join("");
export function strawHeap({ x = 540, y = 1640, w = 800, h = 200, seed = 1, tone = 1 } = {}) {
  const f = tone < 1 ? (c) => mix(M.strawDD, c, tone) : (c) => c, T = [f(M.straw), f(M.strawL), f(M.strawD)], prof = (u) => Math.pow(Math.max(0, Math.sin(Math.PI * clamp(u))), 0.62) * (0.86 + 0.14 * Math.sin(u * 9 + seed));
  const edge = (h0, sd, N) => { const P = []; for (let i = 0; i <= N; i++) { const u = i / N, a = hash(sd + i * 1.9); P.push([x - w / 2 + u * w + (a - 0.5) * w / N, y - h0 * prof(u) - (i % 2 ? h0 * 0.1 * a + 5 : 0), 1]); } return P; };
  const mk = (h0, sd, base, cnt, up) => { const E0 = edge(h0, sd, 26), P = [...E0, [x + w * 0.44, y + h * 0.1, 1], [x + w * 0.18, y + h * 0.17], [x - w * 0.2, y + h * 0.16], [x - w * 0.45, y + h * 0.09, 1]];
    const st = Array.from({ length: cnt }, (_, i) => { const g = (k) => hash(sd * 13 + i * 4.7 + k), u = g(1), top = h0 * prof(u), v = Math.pow(g(2), 0.8); const a = (u - 0.5) * 1.3 + (g(3) - 0.5) * 1.5 + (g(4) > 0.5 ? Math.PI : 0); return [x - w / 2 + u * w, y + h * 0.1 - top * v, a, h * (0.24 + 0.3 * g(5)), clamp(h * 0.024, 2.2, 7)]; });
    const rim = Array.from({ length: 34 }, (_, i) => { const g = (k) => hash(sd * 17 + i * 3.3 + k), u = 0.03 + 0.94 * g(1); return [x - w / 2 + u * w, y - h0 * prof(u) * 0.95, -Math.PI / 2 + (u - 0.5) * 2 + (g(3) - 0.5) * 1.7, h * (0.12 + 0.2 * g(5)), clamp(h * 0.022, 2, 6)]; });
    return stalks(rim.map(([a, b, c, l, z]) => [a, b, c, l + 4, z + 4]), [E.ink]) + form(P, base, fil([[x - w * 0.6, y - h0 * 0.35], [x - w * 0.2, y - h0 * 0.55], [x + w * 0.05, y - h0 * 0.25], [x + w * 0.36, y - h0 * 0.45], [x + w * 0.6, y - h0 * 0.1], [x + w * 0.6, y + h], [x - w * 0.6, y + h]], T[2], 0.7) + stalks(st, [T[0], T[1], T[2], T[1], f(M.strawDD)]), up, sd) + stalks(rim, [T[0], T[1]]); };
  return { back: mk(h, seed + 1, T[0], 110, 3.5), front: mk(h * 0.42, seed + 40, T[0], 70, 3.5) + strawBits({ x0: x - w * 0.6, x1: x + w * 0.52, y0: y + h * 0.06, y1: y + h * 0.34, count: 40, seed: seed + 9, len: h * 0.3 }) };
}

// ------------------------------------------------------------ dust, blanket roll
export function dust(t, { x = 540, y = 1500, w = 300, h = 90, dir = 0, dur = 0.9, count = 9, seed = 1, col = M.pathL } = {}) {
  if (t <= 0 || t >= dur * 1.25) return ""; const d = ["", ""];   // the puffs of one tone are ONE shape, so where they overlap nothing shows; they shrink away, they don't blink out
  for (let i = 0; i < count; i++) { const g = (k) => hash(seed * 19 + i * 6.1 + k), t0 = g(1) * 0.2 * dur, u = (t - t0) / (dur * (0.75 + 0.3 * g(2))); if (u <= 0 || u >= 1) continue; const e = 1 - (1 - u) * (1 - u), px = x + (g(3) - 0.5) * w + dir * e * w * (0.3 + 0.5 * g(4)) + (g(3) - 0.5) * w * 0.4 * e, R = h * (0.16 + 0.3 * g(5)) * Math.min(1, u * 5) * (0.5 + 0.7 * e) * Math.min(1, (1 - u) * 2.2), py = y - R * 0.5 - e * h * (0.3 + 0.75 * g(6));
    d[i % 3 ? 0 : 1] += path(Array.from({ length: 9 }, (_, j) => { const a = j / 9 * 6.283, rr = R * (0.8 + 0.4 * hash(seed + i * 9 + j)); return [px + Math.cos(a) * rr * 1.35, py + Math.sin(a) * rr * 0.8]; })); }
  const op = 0.6 * Math.min(1, (dur * 1.25 - t) / (dur * 0.6)); return `<g opacity="${r1(op * 100) / 100}">${d.map((v, i) => v ? `<path d="${v}" fill="${i ? mix(col, M.earthL, 0.5) : col}"/>` : "").join("")}</g>`;
}
export function blanketRoll({ x = 540, y = 1600, w: W0 = 260 } = {}) {
  const R = W0 / 2, w = clamp(R * 0.03, 2, 5.5), S = (L) => L.map(([a, b]) => [a * R, b * R]), P = (L, c, o) => fil(S(L), c, o);
  const st = (a, wd, c) => fil(tube(S([[a, -0.62], [a + 0.1, -0.3], [a + 0.07, 0.02]]), wd * R, 3), c);
  return G(x, y, 0, P([[-1, -0.06], [0.2, -0.02], [1.2, -0.08], [1.2, 0.08], [0, 0.12], [-0.9, 0.06]], E.ink, 0.35)
    + form(S([[-0.78, -0.54], [-0.3, -0.58], [0.3, -0.55], [0.86, -0.58], [1.02, -0.34], [0.98, -0.08], [0.84, 0.03], [0.2, 0.02], [-0.4, 0.04], [-0.8, 0.02]]), M.b4, st(-0.36, 0.05, M.stripe) + st(-0.2, 0.024, M.b3) + st(0.3, 0.05, M.stripe) + st(0.46, 0.024, M.b3) + st(0.8, 0.04, M.stripe) + P([[-1, -0.2], [0, -0.17], [1.1, -0.24], [1.1, 0.1], [-1, 0.1]], M.b4d, 0.65) + P([[-0.6, -0.5], [0, -0.53], [0.7, -0.52], [0.1, -0.47]], M.stripe, 0.35), w, 3)
    + form(S([[-0.98, -0.3], [-0.92, -0.5], [-0.76, -0.56], [-0.6, -0.46], [-0.55, -0.24], [-0.62, -0.04], [-0.78, 0.04], [-0.93, -0.06]]), M.b4d, line(S([[-0.62, -0.1], [-0.6, -0.36], [-0.76, -0.48], [-0.9, -0.34], [-0.87, -0.1], [-0.74, -0.06], [-0.68, -0.22], [-0.76, -0.34], [-0.81, -0.2]]), w * 1.5, M.stripe), w, 5)
    + [[-0.06, 1], [0.6, 2]].map(([a, sd]) => fil(tube(S([[a, -0.61], [a + 0.11, -0.3], [a + 0.07, 0.05]]), R * 0.035 + w * 0.6, 3), E.ink) + fil(tube(S([[a, -0.61], [a + 0.11, -0.3], [a + 0.07, 0.05]]), R * 0.035, 3), M.rope)).join(""));
}

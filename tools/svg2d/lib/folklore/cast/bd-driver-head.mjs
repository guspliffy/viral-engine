// Only in the mirror: THE DRIVER'S HEAD (about 45, round tired face, bags, grey temples, thin moustache, stubble). Typed off key-I1-v2 on a grid. A2, 23 Dec 2026.
// ============================== USAGE ==============================
//   import { driverHead, DRIVER_EXPR, blinkAt } from "./folklore/cast/bd-driver-head.mjs";      BD.resetIds() + BD.mood() first, once per frame
//   driverHead({ x, y (head centre), k (px per hh, 100..900), yaw, pitch, roll, expr, look: [lx, ly], talk, blink, t, seed, past, rim, wet, sweat, tear, grey, dark }) -> { back, front, at }
//     yaw + = faces screen right: -20..20 front, 25..60 three-quarter, 75..100 profile, 130..180 from behind; every angle between is drawn. pitch + = looks down (-25..25). roll + = tips clockwise
//     expr: a name | { from, to, u } (always for a change) | { name, ...overrides } (fields: B0). Shots:
//       eyesUp 1 | forced 2 | whisper 6 | dread | relief 12 | dadSmile 13 | smileDies 14 | shutTight 17 | brake 18 | laughCry 20 | puzzled 21 | knows 22 | guilt 25 | torn 26 | shutCalm, afraid, open 27 | sorry 28 | grey 31 | calm
//     look: SCREEN directions -1..1, moves the irises for real; added to the look an expression has of its own (eyesUp looks up, forced straight). Side-eye of shot 16: look [-1, 0] at yaw 90
//     talk 0..1 per syllable opens the mouth of every expression. blink: blinkAt(t, 3) = his seeded uneven blinks (add it always, not in shutTight / shutCalm / grey)
//     sweat 0..1: drops well at forehead, temples and cheek and creep down with t. tear 0..1: 0-.2 wells, then runs to the jaw. wet 0..1: hair in strands, water on the skin
//     grey 0..1: colours go out, fine root veins grow up cheek and jaw. dark 0..1: a dark shape near the camera
//     lit "left" (default) | "right": side the light comes from; rim: a colour, default BD.E.rimIce, or "none"
//     warm 0..1 (profile only) = a warm light from the side he looks to: brow, nose, cheek.  under 0..1 (front to three-quarter) = a yellow lamp from below: chin, cheeks, lids
//     past: (t) => ({ x, y, roll }) = the same head earlier: the loose strands lag
//   at = { crown, chin, mouth, eyeL, eyeR, earL, earR (screen left / right eye; ears of the signed head), neckTop }
//   Bodies: driver() of bd-driver.mjs places this head by itself.
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
import { logHead } from "../../limbs.mjs";
import { curve, brush, blinkAt } from "./kun-heads.mjs";
export { blinkAt };
const { M, E, lerp, clamp, hash, mix, uid } = BD, D2R = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const fillP = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const oval = (cx, cy, rx, ry, rot = 0, N = 8) => { const c = Math.cos(rot), s = Math.sin(rot); return Array.from({ length: N }, (_, i) => { const a = i * 2 * Math.PI / N, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * c - y * s, cy + x * s + y * c]; }); };
// one colour rule for head and body: wet cloth darkens, grey = he is hers now, dark = a shape against the light
export const toneOf = (o) => (c) => { let v = c; if (o.wet) v = mix(v, "#20303a", .1 * o.wet); if (o.grey) { const p = [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)), g = Math.round(p[0] * .34 + p[1] * .5 + p[2] * .16).toString(16).padStart(2, "0"); v = mix(mix(v, `#${g}${g}${g}`, .86 * o.grey), "#8fa39c", .22 * o.grey); } if (o.dark) v = mix(v, "#0a1318", .7 * o.dark); return v; };

// file weight only: the same picture with relative numbers; a curve that is straight to a third of a pixel becomes a line; a clip shares its filled twin
export function lean(svg) {
  const q = (v) => { const r = Math.round(v * 10) / 10; return (Object.is(r, -0) ? 0 : r).toString().replace(/^(-?)0\./, "$1."); }, j = (L) => L.reduce((a, v) => { const t = q(v); return a + (a && t[0] !== "-" ? " " : "") + t; }, "");
  return BD.compact(svg).replace(/ d="(M[-\d., MCLZ]+)"/g, (m, d) => { let x = 0, y = 0, x0 = 0, y0 = 0, o = "", last = ""; for (const [, c, a] of d.matchAll(/([MCLZ])([^MCLZ]*)/g)) { if (c === "Z") { o += "z"; x = x0; y = y0; last = "z"; continue; } const v = (a.match(/-?\d*\.?\d+/g) ?? []).map(Number); if (c === "M") { [x, y] = v; x0 = x; y0 = y; o += "M" + j(v.slice(0, 2)); last = "M"; continue; }
      const st = c === "C" ? 6 : 2; for (let i = 0; i + st <= v.length; i += st) { const e = [v[i + st - 2], v[i + st - 1]], dx = e[0] - x, dy = e[1] - y, l = Math.hypot(dx, dy) || 1, line = c === "L" || (Math.abs((v[i] - x) * dy - (v[i + 1] - y) * dx) / l < .3 && Math.abs((v[i + 2] - x) * dy - (v[i + 3] - y) * dx) / l < .3 && l < 60), n = line ? "l" : "c", t = j(line ? [dx, dy] : [v[i] - x, v[i + 1] - y, v[i + 2] - x, v[i + 3] - y, dx, dy]); o += (last === n ? (t[0] === "-" ? "" : " ") : n) + t; last = n; [x, y] = e; } } return ` d="${o}"`; });
}
// ---------- outlines (hh, origin = head centre) at these yaws; minus yaw = mirrored
const YAWS = [0, 35, 60, 90, 135, 180];
// skin, 20 points: 0 top, 1-9 far side down (1 forehead 2 brow 3 bridge 4 nose tip 5 nose base 6 upper lip 7 mouth 8 lower lip 9 chin front), 10 chin, 11-19 near side up
const sym = (a, N) => { const o = a.slice(); for (let i = a.length; i < N; i++) { const [x, y] = a[N - i]; o.push([-x, y]); } return o; };
const SKIN = [
  sym([[0, -.42], [.21, -.36], [.272, -.22], [.288, -.08], [.294, .04], [.298, .14], [.3, .22], [.289, .3], [.259, .378], [.17, .458], [0, .502]], 20),
  [[.02, -.42], [.21, -.36], [.288, -.2], [.302, -.075], [.297, .02], [.316, .11], [.312, .2], [.306, .275], [.292, .355], [.232, .445], [.1, .503], [-.04, .496], [-.158, .458], [-.24, .39], [-.274, .3], [-.28, .2], [-.276, .1], [-.264, 0], [-.235, -.14], [-.14, -.34]],
  [[.08, -.42], [.24, -.35], [.312, -.18], [.314, -.055], [.335, .055], [.362, .145], [.332, .206], [.336, .275], [.31, .355], [.254, .447], [.15, .508], [.035, .498], [-.05, .462], [-.112, .402], [-.15, .32], [-.166, .22], [-.162, .1], [-.144, 0], [-.1, -.14], [-.02, -.34]],
  [[.1, -.4], [.235, -.335], [.302, -.19], [.3, -.045], [.41, .148], [.352, .206], [.37, .262], [.342, .306], [.348, .352], [.314, .458], [.222, .514], [.1, .505], [.005, .472], [-.062, .412], [-.1, .32], [-.11, .22], [-.1, .1], [-.075, 0], [-.02, -.14], [.03, -.32]],
  [[.25, -.3], [.29, -.24], [.32, -.14], [.33, -.04], [.352, .06], [.362, .14], [.356, .21], [.342, .28], [.315, .35], [.262, .43], [.21, .45], [.175, .435], [.15, .395], [.14, .33], [.135, .25], [.135, .18], [.14, .1], [.15, 0], [.17, -.12], [.2, -.23]],
  sym([[0, -.2], [.1, -.18], [.18, -.1], [.2, -.03], [.21, .05], [.21, .12], [.2, .18], [.18, .22], [.15, .26], [.1, .3], [0, .33]], 20)];
const SKZ = [.15, .14, .1, .08, .07, .07, .07, .08, .09, .1, .11, .1, .08, .06, .04, .02, 0, 0, .05, .1];
// short hair, 14 points: 0 crown, 1-5 far side down, 6 far low (corner), 7 under, 8 near low (corner), 9-13 near side up
const CAP = [
  sym([[0, -.492], [.15, -.482], [.278, -.418], [.347, -.3], [.368, -.17], [.352, -.05], [.312, .055], [0, .12]], 14),
  [[.04, -.502], [.19, -.468], [.305, -.38], [.366, -.255], [.378, -.13], [.348, -.02], [.306, .05], [0, .2], [-.3, .28], [-.4, .19], [-.475, .04], [-.488, -.14], [-.412, -.335], [-.21, -.468]],
  [[.04, -.502], [.195, -.47], [.31, -.39], [.36, -.28], [.355, -.17], [.31, -.07], [.23, .02], [0, .2], [-.27, .315], [-.41, .215], [-.505, .05], [-.522, -.14], [-.435, -.345], [-.225, -.47]],
  [[.05, -.497], [.2, -.467], [.31, -.4], [.36, -.31], [.34, -.22], [.27, -.12], [.18, 0], [0, .2], [-.23, .335], [-.4, .235], [-.518, .07], [-.535, -.13], [-.445, -.345], [-.235, -.467]],
  [[0, -.497], [.17, -.473], [.31, -.385], [.385, -.25], [.4, -.09], [.375, .04], [.29, .17], [.05, .35], [-.2, .35], [-.38, .23], [-.485, .07], [-.5, -.12], [-.415, -.325], [-.215, -.463]],
  sym([[0, -.492], [.15, -.482], [.285, -.412], [.37, -.285], [.398, -.13], [.38, .02], [.31, .18], [0, .345]], 14)];
// hairline, SIGNED points on the head (x right at yaw 0, y, z toward us, 1 = corner): left temple .. right temple, then closed over the top. A high forehead, thin at the temples
const TOP = [[.36, -.12, -.06], [.3, -.3, 0], [.16, -.425, .1], [0, -.45, .13], [-.16, -.425, .1], [-.3, -.3, 0], [-.36, -.12, -.06]];
const LINE = [[-.302, .075, -.03, 1], [-.287, -.04, .05], [-.272, -.15, .12], [-.246, -.255, .19, 1], [-.17, -.285, .25], [-.08, -.3, .29], [.02, -.325, .3], [.11, -.34, .29, 1], [.18, -.315, .25], [.246, -.255, .19, 1], [.272, -.15, .12], [.287, -.04, .05], [.302, .075, -.03, 1], ...TOP];
// the same line from behind (yaw 120, flat), near temple .. fringe .. over the top
const LINEB = [[.118, .045], [.134, -.02], [.148, -.09], [.17, -.165], [.205, -.215], [.24, -.245], [.27, -.255], [.3, -.215], [.335, -.185], [.36, -.2], [.375, -.24], [.368, -.3], [.345, -.35], [.3, -.42], [.2, -.45], [.1, -.45], [.02, -.4], [-.02, -.25], [-.01, -.1], [.02, .04]];
const LN = LINE.length - 7, LCO = LINE.map((p, i) => p[3] ? i : -1).filter((i) => i >= 0);
// loose locks over the forehead (combed from his left to his right, the tips fall): width, root .. tip
const LOCKS = [[.085, [.0, -.375, .27], [-.085, -.31, .3], [-.148, -.222, .31]], [.075, [.13, -.385, .25], [.045, -.335, .3], [-.012, -.262, .335]], [.06, [-.14, -.34, .23], [-.205, -.275, .23], [-.245, -.2, .19]], [.05, [.14, -.375, .24], [.2, -.32, .23], [.236, -.235, .19]]];
const WETL = [[.055, [-.06, -.37, .27], [-.11, -.25, .31], [-.1, -.115, .335]], [.045, [.06, -.37, .28], [.075, -.24, .32], [.05, -.145, .345]], [.05, [.16, -.36, .24], [.21, -.24, .23], [.205, -.1, .235]], [.045, [-.2, -.31, .2], [-.25, -.18, .17], [-.268, -.03, .12]]];
// strands on the hair ball: width, [lon, lat] degrees (lon 0 = front, 90 = screen right)
const LIGHT = [[.02, [36, 72], [2, 66], [-28, 52], [-46, 34]], [.014, [20, 58], [-8, 54], [-30, 42], [-42, 28]], [.02, [-36, 78], [-66, 60], [-80, 38], [-84, 18]], [.014, [-60, 74], [-88, 52], [-98, 30], [-100, 12]], [.013, [60, 66], [72, 46], [78, 28], [80, 14]], [.016, [92, 70], [104, 46], [108, 24], [108, 6]], [.018, [-124, 66], [-138, 42], [-143, 18], [-141, -2]], [.018, [124, 66], [138, 42], [143, 18], [141, -2]], [.018, [-162, 68], [-172, 44], [-175, 18], [-174, -4]], [.016, [168, 60], [170, 36], [171, 14], [171, -8]]];
const GREY = []; for (const sd of [-1, 1]) for (let i = 0; i < 13; i++) { const lo = 60 + i * 5.8 + 3 * hash(i * 5.1), h = hash(i * 3.7 + sd), top = 8 - Math.abs(i - 3) * 1.6 + h * 22; GREY.push([.006 + .013 * hash(i * 2.3 + 9), [sd * lo, top], [sd * (lo + 2.5), (top - 12) / 2], [sd * (lo + 4), -13 - 8 * hash(i * 1.9 + sd) - Math.max(0, i - 5) * 1.6]]); }

// ---------- expressions. open = upper lid, low = lower lid pushed up, arc = where shut lids meet (+1 happy bow, -1 resting), ti = upper lid falls to the outer end (sad), bi / bo / ba = brow inner / outer / arch (+ up), kn = drawn together,
//   mo = mouth open, ms = corners (+ smile, - down), mw = width, mr = round, mx = one-sided, sq = square crying mouth, tk = how far talk opens, te = upper teeth, iris = size, lx / ly = its own look, wr = forehead lines, cf = crow's feet, nl = folds nose to mouth, bag = bags, wet = eyes swim, pr = lips pressed
export const B0 = { open: .84, low: .04, arc: -.5, ti: .35, bi: .012, bo: -.012, ba: 0, kn: 0, mo: 0, ms: -.22, mw: 1, mr: 0, mx: 0, sq: 0, tk: 1, te: 0, iris: 1, lx: 0, ly: 0, wr: .3, cf: .35, nl: .6, bag: .8, wet: 0, pr: 0, sk: 0, sq2: 0 };
export const DRIVER_EXPR = {
  calm: {},
  eyesUp: { open: 1.12, low: -.02, ti: .5, bi: .046, bo: -.022, ms: -.95, ly: -.95, lx: -.12, wr: 1, nl: 1, bag: 1 },
  forced: { open: 1.16, low: .1, ti: .1, bi: .02, bo: -.004, kn: .014, ms: -.55, mw: .84, pr: .8, iris: .84, wr: .65, nl: .9, ly: .05 },
  whisper: { open: .95, low: .08, ti: .3, bi: .034, bo: -.012, kn: .006, ms: -.35, mw: .72, mo: .012, tk: .34, iris: .92, wr: .7, nl: .7 },
  dread: { open: 1.38, low: -.12, ti: .1, bi: .06, bo: .002, ms: -.9, mw: .84, mo: .04, mr: .35, iris: .74, wr: 1, nl: 1, bag: 1 },
  relief: { open: .42, low: .16, ti: .4, bi: .034, bo: -.016, ms: .12, mw: .66, mo: .036, mr: .8, wr: .6, nl: .5, cf: .7 },
  dadSmile: { open: .72, low: .24, ti: .3, bi: .036, bo: -.012, ms: 1.05, mw: 1.2, mo: .016, te: 1, wr: .7, cf: 1, nl: 1, bag: .9 },
  smileDies: { open: 1.2, low: .02, ti: .25, bi: .05, bo: -.006, ms: .1, mw: 1.02, mo: .026, te: .5, iris: .8, wr: .9, cf: .3, nl: .9 },
  shutTight: { open: 0, low: .3, arc: .5, ti: .2, bi: -.026, bo: -.03, kn: .034, sq2: 1, ms: -1.25, mw: .95, pr: 1, wr: .9, cf: 1, nl: 1, bag: .7 },
  brake: { open: 1.44, low: -.1, ti: 0, bi: .044, bo: .016, ms: -.5, mw: 1.0, mo: .085, mr: .5, sq: .4, te: .6, iris: .72, wr: 1, nl: 1 },
  laughCry: { open: .3, low: .5, arc: .75, ti: .2, bi: .062, bo: -.022, ms: 1.35, mw: 1.32, mo: .072, te: 1, wr: 1, cf: 1, nl: 1.1, bag: .8, wet: 1 },
  puzzled: { open: .98, ti: .2, bi: .012, bo: -.004, kn: .014, ms: -.3, mw: .8, mx: .35, sk: 1, wr: .5, nl: .6 },
  knows: { open: 1.02, low: -.1, ti: .62, bi: .05, bo: -.03, ms: -.5, mw: .82, mo: .022, mr: .2, iris: .84, ly: .3, wr: .35, cf: 0, nl: 1.1, bag: 1.2, wet: .7 },
  guilt: { open: .6, low: .12, ti: .75, bi: .058, bo: -.036, ms: -1.15, mw: .84, pr: .3, ly: .55, wr: .8, nl: 1.1, bag: 1.1, wet: .8 },
  torn: { open: .92, low: .14, ti: .6, bi: .064, bo: -.032, kn: .012, ms: -1.2, mw: .98, mo: .02, sq: .6, wr: 1, nl: 1.1, bag: 1, wet: 1 },
  shutCalm: { open: 0, low: .05, arc: -.7, ti: .5, bi: .03, bo: -.02, ms: -.3, mw: .86, wr: .3, cf: .4, nl: .7, wet: .6 },
  afraid: { open: 1.3, low: -.04, ti: .2, bi: .058, bo: -.008, ms: -.6, mw: .8, mo: .022, mr: .2, iris: .78, wr: 1, nl: .9, wet: .9 },
  open: { open: .96, low: .06, ti: .5, bi: .04, bo: -.018, ms: .08, mw: .86, mo: .012, iris: 1.06, wr: .35, cf: .4, nl: .55, wet: 1 },
  sorry: { open: .8, low: .18, ti: .7, bi: .062, bo: -.034, ms: -.5, mw: .9, mo: .01, wr: .8, nl: .9, bag: 1, wet: 1 },
  grey: { open: 1.06, low: -.04, ti: .45, bi: .028, bo: -.02, ms: -.55, mw: .86, iris: .9, wr: .3, cf: .1, nl: 1, bag: 1.3 },
};
function expression(e) {
  if (e && typeof e === "object" && e.from !== undefined) { const a = expression(e.from), b = expression(e.to), u = clamp(e.u ?? 0), o = {}; for (const q in a) o[q] = lerp(a[q], b[q] ?? a[q], u); return o; }
  const nm = typeof e === "string" ? e : e?.name ?? "calm"; if (!DRIVER_EXPR[nm]) throw new Error(`bd-driver-head: no expr "${nm}" (have ${Object.keys(DRIVER_EXPR).join(", ")})`);
  const { name: _n, ...over } = e && typeof e === "object" ? e : {}; return { ...B0, ...DRIVER_EXPR[nm], ...over };
}
const TUFTS = [[.55, .34, .042, 1.5], [1.25, .3, .06, 1.5], [1.95, .3, .05, 1.4], [2.75, .24, .03, 1.2], [4.3, .24, .024, 1.2], [10.0, .24, .022, -1.3], [11.3, .28, .036, -1.5], [12.2, .28, .036, -1.6]];
function tufted(P, corners, k, s, wt, wet, a) {
  const N = P.length, at = (i) => P[((i % N) + N) % N], pt = (v) => { const i = Math.floor(v), u = v - i, [A, B, C, D] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; return [0, 1].map((q) => .5 * (2 * B[q] + (C[q] - A[q]) * u + (2 * A[q] - 5 * B[q] + 4 * C[q] - D[q]) * u * u + (3 * B[q] - A[q] - 3 * C[q] + D[q]) * u ** 3)); };
  const out = [], cor = [], T = TUFTS.map((t) => [t, t[0] - t[1], t[0] + t[1]]); for (let i = 0; i < N; i++) { if (!T.some(([, x, y]) => (i > x && i < y) || (i + N > x && i + N < y))) out.push([i, at(i)]); if (i < N - 1 && i !== 5 && i !== 6 && i !== 7 && i !== 8 && !T.some(([, x, y]) => i + .5 > x && i + .5 < y)) out.push([i + .5, pt(i + .5)]); }
  for (const [t, x, y] of T) { const p0 = pt(x), p1 = pt(y), d = [p1[0] - p0[0], p1[1] - p0[1]], l = Math.hypot(...d) || 1, n = [d[1] / l * s, -d[0] / l * s], L = t[2] * k * (1 - .45 * wet), ln = t[3] * L, c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], tip = [c[0] + n[0] * L + d[0] / l * ln + wt * .8, c[1] + n[1] * L + d[1] / l * ln], fw = t[3] > 0;
    out.push([x, p0, 1]); const m0 = [lerp(p0[0], tip[0], .55) + n[0] * L * (fw ? .1 : -.3), lerp(p0[1], tip[1], .55) + n[1] * L * (fw ? .1 : -.3)], m1 = [lerp(tip[0], p1[0], .45) + n[0] * L * (fw ? -.3 : .1), lerp(tip[1], p1[1], .45) + n[1] * L * (fw ? -.3 : .1)]; out.push([x + .01, m0], [t[0], tip, 1], [y - .01, m1], [y, p1, 1]); }
  out.sort((u, v) => u[0] - v[0]); out.forEach((q, i) => { if (q[2] || corners.includes(q[0])) cor.push(i); }); void a; return curve(out.map((q) => q[1]), cor);
}
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); return T[i].map((p, j) => [lerp(p[0], T[i + 1][j][0], u), lerp(p[1], T[i + 1][j][1], u)]); };
const surf = (x, y) => .335 * Math.sqrt(Math.max(.04, 1 - (x / .35) ** 2)) * (1 - .26 * ((y - .08) / .5) ** 2);

function geo(o) {
  const k = o.k ?? 200; let yaw = (((o.yaw ?? 0) + 540) % 360) - 180; if (yaw === -180) yaw = 180;
  const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), roll = o.roll ?? 0, pitch = o.pitch ?? 0, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const pr = sm(55, 90, a) * (1 - sm(95, 130, a)), tip = pitch * pr * .8 * s * D2R, ct = Math.cos(tip), st = Math.sin(tip);   // seen from the side a nod turns the whole head in the picture
  const spf = sp * (1 - pr), put = (x0, y0) => { const x = x0 * ct - (y0 - .25) * st, y = x0 * st + (y0 - .25) * ct + .25; return [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k]; };
  const P = ([x, y], z = 0) => put(x * s, y * lerp(cp, 1, pr) + z * spf), Z = ([x, , z]) => (z - .04) * cy - x * sy;
  const Q = ([x, y, z]) => put(x * cy + (z - .04) * sy, y * lerp(cp, 1, pr) + Z([x, y, z]) * spf), F = ([x, y], up = 0) => Q([x, y, surf(x, y) + up]);
  return { k, yaw, s, a, roll, pitch, P, Q, Z, F, cy, sy, pr, lw: Math.max(3.2, .021 * k), big: sm(430, 760, k), fine: sm(130, 260, k) };
}
const ballPts = (L) => L.map(([lo, la]) => { const c = Math.cos(la * D2R); return [Math.sin(lo * D2R) * c * .355, -.055 - Math.sin(la * D2R) * .405, Math.cos(lo * D2R) * c * .43 - .02]; });
function ballStroke(G, L, w) { const q = ballPts(L), v = q.map((p) => sm(-.02, .14, G.Z(p))), N = q.length, ws = q.map((_, i) => (i === 0 || i === N - 1 ? .12 : 1) * w * G.k * v[i]); if (Math.max(...ws) < .9) return null; let i0 = 0, i1 = N - 1; while (i0 < i1 && ws[i0 + 1] < .5) i0++; while (i1 > i0 && ws[i1 - 1] < .5) i1--; return i1 - i0 < 1 ? null : { pts: q.slice(i0, i1 + 1).map((p) => G.Q(p)), ws: ws.slice(i0, i1 + 1) }; }
const strandLag = (o, k) => { if (!o.past) return Math.sin((o.t ?? 0) * 1.9 + (o.seed ?? 1)) * .003 * k; const q = o.past((o.t ?? 0) - .13), r = o.past((o.t ?? 0) - .3); return clamp(((q.x ?? o.x) - o.x) * .5 - ((r.x ?? o.x) - (q.x ?? o.x)) * .25, -.05 * k, .05 * k); };

export function driverHead(o) {
  const G = geo(o), { k, a, s, P, Q, Z, F, lw, pr } = G, X = expression(o.expr), T = toneOf(o), t = o.t ?? 0, seed = o.seed ?? 3, wet = clamp(o.wet ?? 0), lit = o.lit === "right" ? 1 : -1, at = {};
  const C = { skin: T(M.skin), skinS: T(M.skinS), skinL: T(M.skinL), lip: T(M.lip), hair: T(M.hair), hairS: T(M.hairS), hairL: T(mix(M.hair, "#9fb4b8", .34)), grey: T(M.hairG), st: T(M.stubble), white: T(E.white), line: T(mix(M.skinS, E.ink, .5)), ink: E.ink, lit, rim: o.rim === "none" ? null : o.dark ? mix(o.rim ?? E.rimIce, "#0a1318", .3) : o.rim ?? E.rimIce };
  const talk = clamp(o.talk ?? 0), blink = clamp(o.blink ?? 0), mo = X.mo + talk * .058 * X.tk, wt = strandLag(o, k), px = (v) => v * k;
  const B = (pts, ws, c, op = 1) => brush(pts, ws.map(px), c, op);
  const lock = (p, w, col = C.hair, lead = .7) => { const N = p.length, A = [], R = []; p.slice(0, -1).forEach((q, i) => { const n = p[i + 1], b = p[Math.max(0, i - 1)], dx = n[0] - b[0], dy = n[1] - b[1], l = Math.hypot(dx, dy) || 1, h = w * k * [.46, .36][i]; A.push([q[0] - dy / l * h, q[1] + dx / l * h]); R.push([q[0] + dy / l * h, q[1] - dx / l * h]); }); const c = [...A, p[N - 1], ...R.reverse()], e = c.slice(1, -1); return fillP(curve(c, [A.length]), col) + (lead ? B(e, [.004, .5, .5, .004].map((v, i) => (i % 3 ? lw / k * lead * 1.1 : .004)).slice(0, e.length), C.ink) : ""); };
  // ---- hair: outer form with the tufts that break it
  const cap = keyed(CAP, a), capP = cap.map((p, i) => P(p, i > 3 && i < 11 ? -.1 : -.05)), capD = tufted(capP, [6, 8], k, s, wt, wet, a);
  // the outline itself breaks into tufts: each one [place on the outline 0..14, half width, length hh, lean along the outline]
  let hair = "";
  hair += `<path d="${capD}" fill="${C.hair}" stroke="${C.ink}" stroke-width="${R1(lw * 1.05)}" stroke-linejoin="round"/>`;
  const hid = uid("h"); let hin = "";
  { const side = lit > 0 ? -1 : 1, iR = side === s ? [0, 1, 2, 3, 4, 5, 6] : [0, 13, 12, 11, 10, 9, 8], out = iR.map((i) => capP[i]), inn = iR.slice().reverse().map((i, j) => P([cap[i][0] - side * s * [.03, .1, .09, .12, .1, .13, .02][j], cap[i][1] + [0, .01, .02, .03, .06, .07, .02][j]], -.05)); hin += fillP(curve(out.concat(inn), [0, 6, 7, 13]), C.hairS, .85); }   // the shadow half of the hair
  for (const [w, ...L] of LIGHT) { const b = ballStroke(G, L, w * (1 + .5 * wet)); if (b) hin += brush(b.pts, b.ws, mix(C.hairL, "#9ab0b0", .16), .8); }
  for (let i = 0; i < 16; i++) { const lo = -150 + i * 19 + 8 * hash(i * 4.1), b = ballStroke(G, [[lo, 60 + 14 * hash(i)], [lo + 8 * (hash(i + 3) - .5), 42], [lo + 10 * (hash(i + 7) - .5), 24 - 10 * hash(i * 2.2)]], .008 + .006 * hash(i + 1)); if (b) hin += brush(b.pts, b.ws, i % 3 ? C.hairL : C.hairS, .6); }   // fine single strands
  for (const [w, ...L] of LIGHT) { const b = ballStroke(G, L.map(([p, q]) => [p + 9, q + 3]), w * .8); if (b) hin += brush(b.pts, b.ws, C.hairS); }
  let greyS = ""; for (const [i, [w, ...L]] of GREY.entries()) { const b = ballStroke(G, L, w); if (b) greyS += brush(b.pts, b.ws, mix(C.grey, C.hair, .08 + .5 * hash(i * 1.7))); }
  if (C.rim) { const idx = lit === s ? [0, 1, 2, 3, 4, 5, 6] : [0, 13, 12, 11, 10, 9, 8], out = idx.map((i) => capP[i]); hin += B(out.map(([x, y], i) => [x - lit * px(.012), y + px(.012) * (i < 2 ? 1 : 0)]), [.004, .02, .026, .018, .028, .02, .004], C.rim, .8); }
  hair += `<clipPath id="${hid}"><path d="${capD}"/></clipPath><g clip-path="url(#${hid})">${hin}${greyS}</g>`;
  // ---- ears, standing off a little
  const ear = (side) => {
    const c = [side * .33, .125, -.09], z = Z(c), w = .5 + .5 * Math.abs(G.sy), out = side === -s ? -s : s, R = .122, q0 = Q(c), cr = Math.cos(G.roll * D2R), sr = Math.sin(G.roll * D2R), p = (u, v) => { const x = px(u * out * w * R), y = px(v * R); return [q0[0] + x * cr - y * sr, q0[1] + x * sr + y * cr]; };
    const L = [[-.45, -.62], [.05, -1.0], [.6, -.94], [.98, -.4], [.92, .22], [.6, .78], [.12, 1.12], [-.35, .98], [-.55, .4]].map(([u, v]) => p(u, v)), d = curve(L), id = uid("r");
    return `<path d="${d}" fill="${C.skin}" stroke="${C.ink}" stroke-width="${R1(lw)}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + fillP(curve([[-.6, -.5], [.2, -.72], [.62, -.45], [.5, .1], [.3, .6], [.05, 1.1], [-.6, 1.1]].map(([u, v]) => p(u, v))), C.skinS, .8) + fillP(curve([[-.2, -.1], [.25, -.25], [.3, .15], [0, .5], [-.3, .4]].map(([u, v]) => p(u, v))), mix(C.skinS, E.ink, .35), .7) + (C.rim && side === lit ? B([[.2, -1], [.75, -.75], [.92, -.2], [.8, .4]].map(([u, v]) => p(u, v)), [.003, .014, .014, .003], C.rim, .8) : "") + `</g>`
      + B([[-.25, -.42], [.2, -.66], [.62, -.5], [.68, .0], [.42, .42]].map(([u, v]) => p(u, v)), [.002, .009, .011, .009, .002], C.line) + B([[.02, -.28], [.3, -.1], [.22, .3], [-.05, .55]].map(([u, v]) => p(u, v)), [.002, .01, .011, .003], C.line);
  };
  const eN = ear(-s), eF = ear(s); at.earL = Q([-.33, .125, -.09]); at.earR = Q([.33, .125, -.09]);
  const ears = a < 150 ? (a < 48 ? eF : "") + eN : "", earsB = a >= 150 ? eN + eF : "";
  // ---- the hairline over the face
  const sk = keyed(SKIN, a).map((p) => [...p]), bk = sm(95, 114, a), gone = sm(126, 150, a); if (gone) sk.forEach((p, i) => { p[0] = lerp(p[0], .31 - .03 * (i > 10 ? 1 : 0), gone * (i > 10 || !i ? 1 : .55)); }); let fr = "", lp = null;
  if (a < 150) {
    const edge = sk[2][0] + .04, ty = lerp(.0, -.17, sm(45, 88, a));
    const onHead = (p) => { const z = Z(p), v = Q(p); const far = p[0] * s > 0 ? sm(.16, .0, z) : a > 90 ? sm(.0, -.12, z) : 0; if (far <= 0) return v; const y0 = Math.min(p[1], ty), R = P([Math.max(edge - Math.max(0, -.2 - y0) * .55, .1), y0], .05); return [lerp(v[0], R[0], far), lerp(v[1], R[1], far)]; };
    lp = LINE.map(onHead); if (bk) lp = lp.map((v, i) => { const [x, y] = LINEB[s > 0 ? i : i < LN ? LN - 1 - i : LINE.length - 1 - (i - LN)], q = P([lerp(x, .33, gone * .9), y]); return [lerp(v[0], q[0], bk), lerp(v[1], q[1], bk)]; }); const L = curve(lp, LCO), id = uid("l");
    fr = fillP(L, C.hair) + `<clipPath id="${id}"><path d="${L}"/></clipPath><g clip-path="url(#${id})">${greyS}</g>`; { const e = lp.slice(0, LN); fr += brush(e, e.map((_, i) => lw * (LCO.includes(i) ? .5 : .8)), C.ink); }
    if (G.fine > .3 && a < 104) for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const y = .055 - i * .042, p0 = [sd * (.297 - .006 * i), y, -.01 + .03 * i]; if (Z(p0) < .03) continue; const u = onHead(p0), v = onHead([p0[0] - sd * .022, y + .03, p0[2] + .03]); fr += B([u, [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2 - px(.004)], v], [.008, .007, .002], i % 2 ? C.grey : C.hairS); }   // the grey sideburn ends in short hairs
    if (a < 104) for (const [w, ...L2] of [...LOCKS, ...(wet > .05 ? WETL : [])]) { const isW = WETL.some((q) => q[1] === L2[0]), q = L2.map((p, i) => onHead(isW ? [lerp(L2[0][0], p[0], wet), lerp(L2[0][1], p[1], wet), p[2]] : [p[0], p[1] - .02 * G.pr, p[2]])); q[2] = [q[2][0] + wt * 1.5, q[2][1]]; if (Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]) > .05 * k) { fr += lock(q, w, C.hair, .75); if (!isW || wet > .5) fr += B(q.map((v, i) => [v[0] - px(.008), v[1] + px(.004) * i]), [.002, .009, .001], C.hairL, .7); } }
  }
  // ---- the face
  let f = "";
  { const jd = mo * .34; [[8, .3], [9, .8], [10, 1], [11, .9], [12, .5], [13, .2]].forEach(([i, w]) => { sk[i][1] += jd * w; }); }
  const skP = sk.map((p, i) => P(p, SKZ[i])), d = curve(skP), near = sm(4, 26, a);
  const eyes = [-1, 1].map((sd) => { const c = [sd * .138, .0]; at[sd < 0 ? "eyeL" : "eyeR"] = F(c); return { sd, vis: sm(-.04, .05, Z([c[0], 0, .28])) }; });
  if (a < 150) {
    const id = uid("f"), sh = -lit; let inn = "", wash = "";
    f += `<path d="${d}" fill="${C.skin}"/><clipPath id="${id}"><path d="${d}"/></clipPath>`;
    // three hand-cut tones: lit forehead and cheek, middle, the shadow side with an uneven inner edge
    { const L = lit, lx = (x, y) => { const p = [L * x, y]; return F(p); }; if (Z([L * .16, 0, .28]) > -.02) inn += fillP(curve([lx(.27, -.24), lx(.12, -.29), lx(.0, -.27), lx(-.03, -.17), lx(.06, -.12), lx(.16, -.14), lx(.25, -.07)], [0, 3]), C.skinL, .6) + fillP(curve([lx(.262, .06), lx(.215, .1), lx(.155, .115), lx(.12, .15), lx(.135, .2), lx(.19, .228), lx(.24, .2), lx(.268, .13)]), C.skinL, .28); }
    { const far = sh === s, idx = far ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [19, 18, 17, 16, 15, 14, 13, 12, 11, 10], out = idx.map((i) => skP[i]), dep = far ? [.03, .035, .05, .035, .045, .062, .075, .088, .085, .03] : [.04, .05, .06, .085, .1, .12, .125, .11, .09, .03], g = far ? lerp(1, .55, near) : lerp(1, 1.25, near), into = idx.map((i, j) => P([sk[i][0] - (far ? 1 : -1) * dep[j] * g * (far && a > 70 ? .4 : 1), sk[i][1] - [0, 0, 0, .01, .012, .018, .026, .034, .04, .055][j]], SKZ[i])).reverse(); inn += fillP(curve(out.concat(into), [0, 9, 10, 19]), C.skinS, .62); inn += fillP(curve(out.concat(idx.map((i, j) => P([sk[i][0] - (far ? 1 : -1) * dep[j] * .42 * g, sk[i][1] - .012], SKZ[i])).reverse()), [0, 9, 10, 19]), mix(C.skinS, E.ink, .25), .5); }
    { const e = lp.slice(0, LN); inn += fillP(curve([...e.map(([x, y], i) => [x + px(.006), y + px(.034 + .014 * hash(i * 2.3))]), ...lp.slice(LN)], LCO), C.skinS, .5); }   // the fringe throws a shadow
    // beard shadow and stubble
    { const J = [[-.24, .2], [-.19, .235], [-.16, .3], [-.13, .37], [0, .4], [.13, .37], [.16, .3], [.19, .235], [.24, .2], [.27, .34], [.17, .5], [0, .56], [-.17, .5], [-.27, .34]], v = J.map(([x, y]) => F([x, y + mo * .3 * sm(.25, .4, y)])); if (a < 75) inn += fillP(curve(v), C.st, .2 * (1 - pr)); else inn += fillP(curve([[-.08, .24], [.06, .3], [.2, .37], [.32, .4], [.33, .56], [.05, .56], [-.12, .42]].map((p) => P(p))), C.st, .2 * pr);
      if (G.fine > .1) { let q = ""; const N = Math.round(lerp(26, 74, G.big)); for (let i = 0; i < N; i++) { const x = (hash(i * 3.1 + 7) - .5) * .42, y0 = .39 + .075 * hash(i * 5.7 + 2) + .0 - Math.max(0, Math.abs(x) - .1) * .85, y = y0 + mo * .3; if (Z([x, y, surf(x, y)]) < .06) continue; const p = F([x, y]), l = px(.006 + .006 * hash(i)); q += `M${R1(p[0])},${R1(p[1])}l${R1((hash(i + 4) - .5) * l)},${R1(l)}`; } inn += `<path d="${q}" stroke="${mix(C.st, E.ink, .5)}" stroke-width="${R1(Math.max(1, px(.0055)))}" stroke-linecap="round" opacity="${R1(.8 * G.fine)}"/>`; } }
    // warm: her side is warm. A hand-cut light on everything that looks forward (profile: brow, nose, lip, chin; and the cheek), with a paler core
    if (o.warm && a > 60 && a < 104) { const w1 = mix(C.skinL, E.rimWarm, .3), w2 = mix(C.skinL, E.yellowL, .45), I = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], strip = (D) => curve([...I.map((i) => skP[i]), ...I.map((i, j) => P([sk[i][0] - D[j], sk[i][1]], SKZ[i])).reverse()], [0, 9, 10, 19]), c = (L) => curve(L.map(([x, y]) => F([-s * x, y])));
      inn += fillP(strip([.12, .07, .085, .15, .07, .075, .06, .07, .09, .02]), w1, .75 * o.warm) + fillP(strip([.05, .025, .035, .07, .025, .03, .02, .03, .03, .01]), w2, .8 * o.warm) + fillP(c([[.07, .07], [.13, .085], [.2, .075], [.235, .12], [.205, .19], [.15, .235], [.115, .2], [.1, .14]]), w1, .7 * o.warm) + fillP(c([[.1, .085], [.15, .098], [.185, .115], [.16, .15], [.12, .14]]), w2, .5 * o.warm); }
    // under: a lamp shines up at him: chin, lower lip, under the nose, the cheeks' lower half, the lids and the brow ridge. The forehead stays in the night
    if (o.under) { const w1 = mix(C.skinL, E.yellow, .34), w2 = mix(C.skinL, E.yellowL, .5), q = (L, sd = 1) => curve(L.map(([x, y]) => F([sd * x, y + (y > .3 ? mo * .3 : 0)]))), L = (o.lit === "right" ? 1 : -1);
      inn += fillP(q([[-.24, .27], [-.17, .36], [-.1, .4], [0, .385], [.1, .4], [.17, .36], [.24, .27], [.25, .36], [.16, .5], [0, .55], [-.16, .5], [-.25, .36]]), w1, .8 * o.under) + fillP(q([[-.085, .43], [0, .415], [.085, .43], [.06, .49], [0, .505], [-.06, .49]]), w2, .8 * o.under) + fillP(q([[-.06, .222], [0, .2], [.06, .222], [.03, .256], [-.03, .256]]), w2, .5 * o.under);
      for (const sd of [-1, 1]) { const g = o.under * (sd === L ? 1 : .6); inn += fillP(q([[.09, .115], [.15, .1], [.22, .07], [.265, .08], [.255, .19], [.2, .275], [.155, .25], [.125, .19]], sd), w1, .75 * g) + fillP(q([[.13, .135], [.19, .115], [.23, .13], [.205, .195], [.165, .2]], sd), w2, .6 * g) + fillP(q([[.055, -.075], [.1, -.088], [.17, -.082], [.225, -.05], [.2, -.035], [.14, -.052], [.08, -.045]], sd), w1, .85 * g); } }
    // eye hollows, brow shadow down to the nose
    for (const { sd, vis } of eyes) if (vis > .1) { const p = (x, y) => F([sd * x, y]); inn += fillP(curve([p(.045, -.115), p(.12, -.085), p(.2, -.07), p(.235, -.02), p(.19, -.045), p(.13, -.06), p(.075, -.03), p(.062, .035), p(.05, .1), p(.032, .04)], [0, 3]), C.skinS, .55 * vis) + fillP(curve([p(.07, .042), p(.13, .062), p(.2, .035), p(.205, .075), p(.14, .1), p(.08, .085)]), C.skinS, .34 * vis * X.bag); }
    const face = 1 - sm(97, 104, a), outer = inn; inn = nose(G, C, X, sh);
    let feat = ages(G, C, X) + mouth(G, C, X, mo, talk);
    for (const { sd, vis } of eyes) if (vis > .12) feat += eye(G, C, X, sd, blink, o);
    if (face < 1) { feat = face > .02 ? `<g opacity="${R1(face)}">${inn}${feat}</g>` : ""; inn = ""; feat += lost(G, C, X, sk, 1 - face); }
    { const g = uid("g"), x1 = o.x + lit * -.42 * k, W1 = o.grey ? mix("#f7c96a", "#a8b4a8", o.grey) : "#f7c96a";
      inn = outer + inn; const box = `x="${R1(o.x - .7 * k)}" y="${R1(o.y - .7 * k)}" width="${R1(1.4 * k)}" height="${R1(1.4 * k)}"`, off = o.dark ? .3 : 1;
      wash = `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${R1(o.x + lit * .34 * k)}" y1="${R1(o.y - .42 * k)}" x2="${R1(x1)}" y2="${R1(o.y + .4 * k)}"><stop offset="0" stop-color="${W1}" stop-opacity="${R1(.42 * off)}"/><stop offset=".42" stop-color="${W1}" stop-opacity="0"/><stop offset=".6" stop-color="#3a1f2c" stop-opacity="0"/><stop offset="1" stop-color="#3a1f2c" stop-opacity="${o.grey ? .22 : .32}"/></linearGradient><rect ${box} fill="url(#${g})"/>`; }
    // veins of root: grey only
    if ((o.grey ?? 0) > .05) feat += veins(G, C, o.grey);
    if (C.rim) { const idx = lit === s ? [2, 3, 4, 5, 6, 7, 8, 9] : [18, 17, 16, 15, 14, 13, 12, 11]; feat += B(idx.map((i) => { const [x, y] = skP[i]; return [x - lit * px(.008), y]; }), [.002, .008, .014, .012, .015, .012, .01, .002], C.rim, .55); }
    f += `<g clip-path="url(#${id})">${inn}${wash}${dabsOn(G, C, o)}${feat}</g>`;
    const w = skP.map((_, i) => lw * (i <= 10 ? [.8, .7, .7, .7, .75, .8, .8, .85, .95, 1, 1.05][i] : i < 14 ? .95 : i === 14 ? lerp(.9, .75, near) : lerp(.95, i === 15 ? .4 : 0, near))); f += brush(skP.slice(1), w.slice(1), C.ink);
    for (const { sd } of eyes) { const vis = sm(-.05, .05, Z([sd * .15, -.1, .3])); if (vis > .1 && a < 104) f += brow(G, C, X, sd, blink); }
    for (const { sd, vis } of eyes) if ((o.tear ?? 0) > .01 && vis > .4) if (a < 104) f += tear(G, C, sd, clamp(o.tear * (sd === s ? .86 : 1.05)), t);
    if (a < 104) f += sweats(G, C, clamp(o.sweat ?? 0) + wet * .5, t, seed);
  } else { // from behind: two folds in the neck under the hair
    f += B([[-.12, .3, -.2], [0, .325, -.24], [.12, .3, -.2]].map(Q), [.002, .009, .002], C.line);
  }
  if (a >= 100) { let q = ""; for (let i = 0; i < 9; i++) { const x = -.16 + i * .04, y = .27 - x * x * 1.6; const p = [x, y, -.3], z = Z(p); if (z < .1) continue; q += B([Q(p), Q([x * .97, y + .04, -.28]), Q([x * .95, y + .062 + .02 * hash(i), -.26])], [.03, .02, .002], C.hair); } fr += q; }   // the nape ends in short hairs
  Object.assign(at, { crown: P([cap[0][0], -.495], -.05), chin: skP[10], mouth: F([0, .325]), neckTop: P([lerp(-.02, -.1, sm(0, 60, a)) * (1 - sm(100, 180, a)), .4], -.02) });
  if (pr > .3) at.mouth = P([.33, .315]);
  logHead({ owner: o.owner ?? "driver", head: [o.x, o.y], rot: G.roll, headH: k, headW: .74 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: o.neckBase ?? [at.neckTop[0], at.neckTop[1] + .3 * k], k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { back: "", front: lean(earsB + hair + ears + f + fr), at };
}

// ---------- features ----------
// his face turned away (yaw 100..150): only the ends of brow, lashes, moustache and mouth look past the cheek
function lost(G, C, X, sk, op) {
  const { P, k } = G, B = (i, L, ws, c, q = 1) => brush(L.map(([x, y]) => P([sk[i][0] + x, sk[i][1] + y], .08)), ws.map((v) => v * k), c, q * op), smi = clamp(X.ms) * .02;
  return B(2, [[-.075, -.012 - X.bo], [-.035, -.026 - X.bo], [.02, -.004 - X.bi * .4]], [.004, .026, .02], C.ink) + B(3, [[-.045, .012], [-.015, .016], [.03, .028]], [.002, .013, .006], C.ink) + B(3, [[-.075, .0], [-.055, .012], [-.05, .03]], [.001, .006, .001], C.line) + B(3, [[-.055, .07], [-.03, .083], [.0, .08]], [.001, .007, .001], C.line)
    + fillP(curve([[-.03, .008], [.02, -.012], [.03, .03], [.0, .052], [-.045, .066], [-.058, .05]].map(([x, y]) => P([sk[5][0] + x, sk[5][1] + y]))), mix(C.hair, C.skinS, .15), .9 * op) + B(7, [[-.05, .004 - smi], [-.02, .0], [.02, -.004]], [.002, .011, .008], C.ink) + B(5, [[-.05, -.03], [-.075, .03], [-.075, .09]], [.001, .008, .001], C.line);
}
function eye(G, C, X, sd, bl, o) {
  const { k, F, pr, big } = G, cx = .137, cy = .004, w = .133, h = .084, op = X.open, up = h * .58 * op, lo = h * .42 * (1 - X.low) * clamp(op * 3), shut = Math.max(bl, 1 - clamp(op / .22)), px = (v) => v * k, B = (p, ws, c, q = 1) => brush(p, ws.map(px), c, q);
  const pt = (u, v) => F([sd * (cx + u * w + pr * .02 * (u + .5)), cy + v]), base = (u) => -.012 * u + .02 * X.ti * (u + .15), bow = lerp(X.arc, -.5, bl * (1 - clamp(1 - op / .22))), meet = (u) => base(u) + .018 - bow * h * .34 * (1 - 4 * u * u);
  const U = [[-.5, .16], [-.36, -.55], [-.1, -1], [.18, -.96], [.38, -.55], [.5, .06]], L = [[.5, .06], [.32, .66], [.04, 1], [-.28, .82], [-.5, .16]], lid = (u) => 1 - .3 * X.ti * clamp(u + .2);
  const Up = U.map(([u, v]) => pt(u, lerp(base(u) + v * up * (v < 0 ? lid(u) : 1), meet(u), shut))), Lo = L.map(([u, v]) => pt(u, lerp(base(u) + v * lo, meet(u) + .001, shut))); let r = "";
  if (shut < .96) {
    const d = curve([...Up, ...Lo.slice(1, -1)], [0, 5]), id = uid("e"), lx = clamp((o.look?.[0] ?? 0) + X.lx, -1, 1), ly = clamp((o.look?.[1] ?? 0) + X.ly, -1, 1), ir = .0365 * X.iris;
    const wide = Math.hypot(pt(.3, 0)[0] - pt(-.3, 0)[0], pt(.3, 0)[1] - pt(-.3, 0)[1]) / (w * .6 * k), sq = .45 + .55 * clamp(wide), ic = F([sd * cx + lx * (w * .5 - ir * .72) * .86 + pr * sd * .004, cy - .006 + (ly < 0 ? ly * up * .74 : ly * lo * .62)]);
    r += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, C.white) + `<g clip-path="url(#${id})">`;
    r += fillP(curve([...Up, ...U.slice().reverse().map(([u, v]) => pt(u, lerp(base(u) + v * up * .62 + .004, meet(u), shut)))], [0, 5, 6, 11]), mix(C.skinS, "#7a8a90", .5), .5) + fillP(curve(oval(...pt(-.47, .02), px(.012), px(.012))), mix(C.lip, C.skin, .3), .8);
    if (big > .05) for (const [u0, v0, u1, v1, u2, v2] of [[-.48, .3, -.36, .22, -.27, .3], [-.46, .5, -.32, .5, -.24, .42], [.47, .25, .38, .3, .3, .22], [.42, .45, .34, .5, .28, .44]]) r += B([pt(u0, v0 * lo), pt(u1, v1 * lo), pt(u2, v2 * lo)], [.0022, .002, .0008], mix(C.lip, "#c0544a", .4), .55 * big);
    r += fillP(curve(oval(...ic, px(ir * sq), px(ir * 1.04), 0, 10)), E.iris) + fillP(curve(oval(ic[0], ic[1] + px(ir * .22), px(ir * .72 * sq), px(ir * .66), 0, 10)), mix(E.iris, "#8a5430", .5), .85);
    if (big > .05) for (let i = 0; i < 9; i++) { const q = .5 + i * .27, c = Math.cos(q), n = Math.sin(q); r += B([[ic[0] + c * px(ir * .45 * sq), ic[1] + n * px(ir * .45)], [ic[0] + c * px(ir * .7 * sq), ic[1] + n * px(ir * .7)], [ic[0] + c * px(ir * .92 * sq), ic[1] + n * px(ir * .92)]], [.001, .003, .001], mix(E.iris, "#c88a50", .6), .7 * big); }
    r += fillP(curve(oval(...ic, px(ir * .46 * sq), px(ir * .48))), "#0b0807") + fillP(curve(oval(ic[0] - px(ir * .36 * sq), ic[1] - px(ir * .4), px(.0105), px(.0125))), "#fffdf4") + (X.wet > .1 ? fillP(curve(oval(ic[0] + px(ir * .42 * sq), ic[1] + px(ir * .5), px(.007 * X.wet), px(.006 * X.wet))), E.tear, .9) : "");
    if (X.wet > .1) r += B([Lo[0], Lo[1], Lo[2], Lo[3], Lo[4]].map(([x, y]) => [x, y - px(.005)]), [.002, .009, .013, .01, .003].map((v) => v * X.wet), E.tear, .9);
    r += `</g>` + B(Lo, [.004, .0085, .0095, .0075, .003], C.line);
  }
  const W = lerp(.019, .0165, shut), e5 = Up[5]; r += B([Up[0], Up[1], Up[2], Up[3], Up[4], e5, [e5[0] + (e5[0] - Up[4][0]) * .3, e5[1] + (e5[1] - Up[4][1]) * .25]], [.2, .7, 1, 1.05, 1, .7, .08].map((v) => v * W), C.ink);
  if (X.sq2) for (const [u0, v0, u1, v1, u2, v2] of [[-.62, -.012, -.8, -.03, -.92, -.05], [-.6, .012, -.78, .018, -.9, .03], [.62, -.02, .8, -.045, .96, -.066], [.64, .004, .84, .004, 1.02, .002], [.6, .026, .78, .044, .94, .06]]) r += B([pt(u0, v0 + .018), pt(u1, v1 + .018), pt(u2, v2 + .018)], [.003, .009 * X.sq2, .001], C.line);
  // the heavy lid: a second fold over the eye, lashes only when he fills the picture
  const cre = U.map(([u, v]) => pt(u * 1.02, lerp(base(u) + v * up * (v < 0 ? lid(u) : 1), base(u) - Math.abs(v) * h * .22, shut) - .02 - .006 * (1 - shut))); r += B(cre.slice(0, 6), [.001, .006, .0085, .0085, .006, .001], C.line, .9);
  if (big > .05) { const src = shut > .5 ? Up : Up; for (const [i, u] of [[2, .1], [3, 0], [3, .55], [4, 0], [4, .5]]) { const p = [lerp(src[i][0], src[i + 1][0], u), lerp(src[i][1], src[i + 1][1], u)], dir = sd * (.35 + i * .12); r += B([p, [p[0] + px(.012 * dir), p[1] + px(lerp(-.012, .012, shut))], [p[0] + px(.026 * dir), p[1] + px(lerp(-.018, .02, shut))]], [.006, .0045, .001], C.ink, big); } }
  // bags
  const bg = X.bag, bp = (u, v) => pt(u, base(u) + h * .42 + v); r += B([bp(-.46, .006), bp(-.2, .033 + .006 * bg), bp(.12, .037 + .006 * bg), bp(.42, .012)], [.001, .0068, .0075, .001].map((v) => v * (.5 + .5 * bg)), C.line) + (bg > .7 ? B([bp(-.3, .018), bp(-.06, .025), bp(.12, .022)], [.001, .0045, .001], C.line, .6) : "");
  // crow's feet
  if (X.cf > .05 && pr < .9) for (const [dy, l] of [[-.012, .03], [.012, .034], [.034, .026]]) r += B([pt(.58, dy + base(.5)), pt(.7, dy * 1.5 + base(.5)), pt(.58 + l * 7 * (.5 + X.cf * .5), dy * 2.2 + base(.5))], [.0015, .0062, .001].map((v) => v * (.4 + .6 * X.cf)), C.line);
  return r;
}
function brow(G, C, X, sd, bl) {
  const { k, F, s, a, big } = G, pv = sm(50, 88, a), up = (X.open > 1 ? (X.open - 1) * .06 : 0) - bl * .007, sk = X.sk * (sd * s < 0 ? .03 : -.004);
  const Bw = [[.246, -.074], [.208, -.097], [.155, -.112], [.1, -.115], [.05, -.106]], D = [X.bo, X.bo * .75 + X.ba * .6, X.ba + (X.bi + X.bo) * .5, X.bi * .8 + X.ba * .5, X.bi], pts = Bw.map(([x, y], i) => F([sd * (x - X.kn * (i / 4)), y - D[i] - up - sk * (i < 4 ? 1 : .5)], .01 + pv * ((.3 - (x - .055) * 1.2) - surf(x, y))));
  let r = brush(pts, [.1, .74, 1.12, 1.2, .86].map((v) => v * .034 * k), T0(C)); const N = 7;
  if (k > 170) for (let i = 0; i < N; i++) { const u = (i + .4) / N * 4, j = Math.min(3, Math.floor(u)), v = u - j, p = [lerp(pts[j][0], pts[j + 1][0], v), lerp(pts[j][1], pts[j + 1][1], v)], dx = pts[j][0] - pts[j + 1][0], dy = pts[j][1] - pts[j + 1][1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; if (u < 1) continue; r += brush([[p[0] - ux * .012 * k, p[1] + .008 * k], [p[0] + ux * .004 * k, p[1] - .006 * k], [p[0] + ux * .032 * k, p[1] + uy * .032 * k - .017 * k]], [.006, .009, .001].map((q) => q * k), i % 4 === 2 && big > .2 ? C.grey : C.ink); }
  return r;
}
const T0 = (C) => mix(C.hairS, C.ink, .4);
function nose(G, C, X, sh) {
  const { k, Q, F, a, s, pr } = G, B = (p, ws, c, q = 1) => brush(p, ws.map((v) => v * k), c, q), wing = .088 + .006 * clamp(X.ms) + .004 * clamp(X.nl - 1); let r = "";
  const n = (x, y, z) => Q([x, y, z]), op = 1 - sm(70, 88, a);
  // shadow plane of the nose on the dark side, light on the bridge and the tip
  if (op > .02) {
    r += fillP(curve([n(sh * .022, -.05, .335), n(sh * .03, .06, .365), n(sh * .036, .13, .41), n(sh * .05, .185, .405), n(sh * wing, .2, .34), n(sh * .1, .16, .315), n(sh * .064, .09, .325), n(sh * .058, .0, .315)], [0]), C.skinS, .62 * op);
    r += fillP(curve([n(-.07, .212, .35), n(0, .225, .38), n(.07, .212, .35), n(.05, .25, .33), n(-.05, .25, .33)]), C.skinS, .5 * op);
    r += fillP(curve([n(-sh * .016, .0, .355), n(-sh * .006, .06, .385), n(-sh * .006, .11, .41), n(-sh * .022, .1, .4), n(-sh * .026, .03, .36)]), C.skinL, .5 * op) + fillP(curve(oval(...n(-sh * .014, .152, .43), .017 * k, .021 * k, .3)), C.skinL, .85 * op);
    if (G.big > .05) r += fillP(curve(oval(...n(-sh * .017, .148, .43), .006 * k, .009 * k, .3)), "#fff6dc", .7 * op * G.big);
    r += B([n(-.03, .218, .375), n(-.012, .232, .395), n(.012, .232, .395), n(.03, .218, .375)], [.003, .012, .012, .003], C.ink, op);
  }
  for (const sd of [-1, 1]) { const v = sd === s ? 1 - sm(28, 52, a) : 1; if (v < .05) continue; const z = pr * .02;
    r += B([n(sd * .068, .125, .33), n(sd * (wing + .004), .165, .322 + z), n(sd * wing, .208, .33 + z), n(sd * .062, .216, .352 + z)], [.002, .0065, .0085, .002], C.ink, v);
    r += fillP(curve([n(sd * .028, .214, .385), n(sd * .046, .2, .378), n(sd * .066, .21, .352), n(sd * .048, .221, .365)]), mix(C.ink, C.lip, .2), v);
    r += B([n(sd * .052, .125, .345), n(sd * .058, .14, .345), n(sd * .056, .155, .35)], [.001, .005, .001], C.line, v * .7); }
  // bridge line on the dark side, from the inner corner of the eye
  if (op > .02) r += B([F([sh * .058, -.03]), F([sh * .05, .03]), F([sh * .054, .075])], [.001, .008, .001], C.line, .85 * op) + B([F([-sh * .058, -.02]), F([-sh * .052, .02]), F([-sh * .054, .05])], [.001, .005, .001], C.line, .6 * op);
  return r;
}
function mouth(G, C, X, mo, talk) {
  const { k, lw, a, Q, big, pr } = G, cy = .322, s = G.s, pv = sm(48, 88, a), F2 = ([x0, y], up = 0) => { const x = x0 * s > 0 ? x0 * (1 - pv) : x0; return Q([x, y, surf(x, y) + up + pv * (.055 - 4.6 * x * x)]); }, B = (p, ws, c, q = 1) => brush(p, ws.map((v) => v * k), c, q);
  const w = .098 * X.mw * lerp(1, .86, talk * (1 - X.mr)) * lerp(1, .78, X.mr * clamp(mo * 14)) * (1 - .05 * X.pr), N = 9, up = [], lo = [], ink = mix(E.ink, C.lip, .2), smi = clamp(X.ms); let r = "";
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, arc = 1 - u * u, side = 1 + X.mx * u * s, y = cy + X.ms * .023 * (arc * 1.5 - 1) * side, b = Math.sqrt(arc), o1 = lerp(b, Math.min(1, b * 1.35), X.sq); up.push([u * w, y - mo * o1 * lerp(.42, .55, X.mr) * lerp(1, .4, smi)]); lo.push([u * w * lerp(1, .97, X.sq), y + mo * o1 * lerp(.95, 1.25, smi)]); }
  const Pu = up.map((p) => F2(p, .008)), Pl = lo.map((p) => F2(p, .008)), dn = (p, v) => [p[0], p[1] + v * k];
  // lips: a darker upper, a soft lower with a light edge, the shadow under it
  const band = (P, h, c, op) => fillP(curve([...P, ...P.slice(1, -1).reverse().map((p, i) => dn(p, h * (1 - ((i - (N - 3) / 2) / ((N - 1) / 2)) ** 2)))], [0, N - 1]), c, op);
  r += band(Pu, -.014 * (1 - .8 * X.pr), C.lip, .55) + band(Pl, .026 * (1 - .6 * X.pr), mix(C.lip, C.skin, .45), .9);
  if (mo > .004) {
    const d = curve([...Pu, ...Pl.slice(1, -1).reverse()], [0, N - 1]), id = uid("m");
    r += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, mix(E.ink, C.lip, .16)) + `<g clip-path="url(#${id})">` + (mo > .02 ? fillP(curve(oval(...F2([-pv * w * .5 * s, cy + mo * 1.0 + smi * mo * .4], 0), w * .78 * k * (1 - pv * .4), mo * .5 * k)), C.lip, sm(.02, .04, mo)) : "") + (X.te > .05 && mo > .008 ? fillP(curve([...Pu, ...Pu.slice(1, -1).reverse().map((p, i) => dn(p, Math.min(.026, mo * .62) * (1 - .5 * ((i - 3) / 4) ** 2)))], [0, N - 1]), mix(C.white, C.skinS, .22), clamp(X.te)) : "") + `</g>` + B(Pu, [.2, .7, .95, 1, 1, 1, .95, .7, .2].map((v) => v * .0125), ink) + B(Pl, [.2, .6, .7, .75, .8, .75, .7, .6, .2].map((v) => v * .0095), ink);
  } else r += B(Pu, [.2, .7, .95, 1, 1.1, 1, .95, .7, .2].map((v) => v * .0135), ink);
  for (const i of [0, N - 1]) { const dd = i ? 1 : -1, c = up[i], v = i ? dd === s : dd === s; if (v && pv > .5) continue; r += B([[c[0] - dd * .008, c[1] - .004], [c[0] + dd * .008, c[1] + .004], [c[0] + dd * .01, c[1] + lerp(.022, -.014, smi)]].map((p) => F2(p, .006)), [.002, .009, .001], ink, .9); }
  const ly = lo[4][1] + .032; r += B([[-.05, ly - .002], [0, ly + .004], [.05, ly - .002]].map((p) => F2(p, .004)), [.002, .01, .002], C.line, .9) + fillP(curve([[-.06, ly], [0, ly + .003], [.06, ly], [.03, ly + .022], [-.03, ly + .022]].map((p) => F2(p, .002))), C.skinS, .45);
  // the thin moustache: a soft dark base and single hairs that fan out from under the nose; it rides on the upper lip
  const lift = (u) => { const j = Math.min(N - 1.001, (clamp(u, -1, 1) + 1) / 2 * (N - 1)), i = Math.floor(j); return lerp(up[i][1], up[i + 1][1], j - i); }, wm = .135 * lerp(1, X.mw, .45);
  for (const sd of [-1, 1]) { const my = (u) => lift(sd * u * .98) - .034 - .006 * (1 - u), pt = (u, v) => F2([sd * (.012 + u * wm), my(u) + v + .03 * u * u], .012); if (sd === s && pv > .95) continue; const op = sd === s ? 1 - pv : 1;
    r += fillP(curve([pt(0, -.03), pt(.3, -.036), pt(.65, -.02), pt(1, .012), pt(.95, .024), pt(.6, .016), pt(.25, .006), pt(0, .004)], [0, 3, 7]), mix(C.hair, C.skinS, .2), .74 * op); const n = big > .3 ? 26 : 17;
    for (let i = 0; i < n; i++) { const u = (i + .3) / n, h = hash(i * 2.7 + sd), f = .1 + u * .75; r += B([pt(u, -.036 + .02 * u + .004 * h + .014 * Math.max(0, 1 - u * 5)), pt(u + .03 * f, -.014 + .012 * u), pt(u + .1 * f, .012 + .008 * h + .006 * u)], [.002, .0062, .001], i % 7 === 4 ? mix(C.grey, C.hair, .3) : C.ink, op); } }
  return r;
}
function ages(G, C, X) {
  const { k, F, Z, a, pr } = G, B = (p, ws, c, q = 1) => brush(p, ws.map((v) => v * k), c, q), sml = clamp(X.ms) * .02, col = C.line; let r = "";
  for (const sd of [-1, 1]) { const v = sm(0, .12, Z([sd * .14, .25, .29])); if (v < .1) continue; const p = (x, y) => F([sd * x, y]), nl = X.nl * v;
    r += fillP(curve([p(.098, .2), p(.128 + sml, .245), p(.146 + sml, .3), p(.128, .3), p(.1, .24)], [0]), C.skinS, .4 * nl) + B([p(.092, .178), p(.118 + sml * .7, .225), p(.142 + sml, .275), p(.15 + sml * .8, .318)], [.002, .009, .0098, .001].map((q) => q * (.35 + .65 * nl)), col);
    r += B([p(.158, .33), p(.166, .355), p(.16, .385)], [.001, .007, .001].map((q) => q * v), col, .8) + B([p(.23, .19), p(.205, .245), p(.2, .31)], [.001, .005, .001].map((q) => q * v), col, sd === (C.lit ?? -1) ? 0 : .4);
    if (X.bi > .025 || X.kn > .004) { const f = clamp((X.bi - .02) * 26 + X.kn * 40) * v; r += B([p(.03 - X.kn * .5, -.165 - X.bi * .3), p(.021 - X.kn * .5, -.135 - X.bi * .3), p(.028 - X.kn * .5, -.1 - X.bi * .2)], [.001, .0085, .001].map((q) => q * f), col); } }
  if (a < 80) for (const [y, w0, h, need] of [[-.182, .15, .0095, .1], [-.216, .125, .0075, .3], [-.247, .07, .006, .75]]) { const f = sm(need - .15, need + .25, X.wr) * (1 - pr * .8); if (f > .03) r += B([[-w0, y + .012], [-w0 * .5, y + .001 - X.bi * .06], [0, y + .003], [w0 * .5, y - X.bi * .06], [w0 * .95, y + .01]].map((p) => F(p)), [.001, h, h * .7, h, .001].map((q) => q * f), col, .9); }
  if (G.fine > .2) for (const [x, y, q] of [[-.205, .125, .0055], [.12, -.235, .005], [.215, .1, .004], [-.08, .4, .0045]]) if (Z([x, y, surf(x, y)]) > .08) r += fillP(curve(oval(...F([x, y]), q * k, q * k)), col, .75);
  return r;
}
// dry brush: small dabs of the two skin tones, the painted grain of the keys
function dabsOn(G, C, o) { const { F, Z, k } = G; if (k < 170) return ""; let a = "", b = ""; const N = Math.round(lerp(34, 90, G.big)); for (let i = 0; i < N; i++) { const x = (hash(i * 2.9 + 1) - .5) * .58, y = -.3 + .78 * hash(i * 4.3 + 2); if (Z([x, y, surf(x, y)]) < .08) continue; const p = F([x, y]), l = k * (.008 + .016 * hash(i * 1.3)), q = `M${R1(p[0])},${R1(p[1])}q${R1(l)},${R1(-l * .35)} ${R1(l * 2)},${R1(l * .2)}q${R1(-l)},${R1(l * .5)} ${R1(-l * 2)},${R1(-l * .2)}Z`; if (x * C.lit > -.02) a += q; else b += q; } return `<path d="${a}" fill="${C.skinL}" opacity=".3"/><path d="${b}" fill="${C.skinS}" opacity=".34"/>`; }
function drop(p, r, C, k) { const d = curve([[p[0], p[1] - r * 2.3], [p[0] + r * .92, p[1] + r * .1], [p[0], p[1] + r * 1.1], [p[0] - r * .92, p[1] + r * .1]], [0]); return `<path d="${d}" fill="${E.tear}" stroke="${mix(C.skinS, E.ink, .45)}" stroke-width="${R1(Math.max(1, .0065 * k))}"/>` + brush([[p[0] - r * .35, p[1] - r * .5], [p[0] - r * .45, p[1] + r * .1], [p[0] - r * .2, p[1] + r * .55]], [.2, r * .32, .2], "#ffffff"); }
function tear(G, C, sd, u, t) {
  const { k, F } = G, y0 = .05, x0 = .125, run = sm(.15, 1, u) * .27, r = .021 * k * sm(0, .25, u), e = [sd * (x0 + run * .2), y0 + run], top = y0 + run * .3 * sm(.5, 1, u), p = F(e, .006); let s = "";
  if (run > .02) { const L = [F([sd * (x0 + .01), top], .004), F([sd * (x0 + run * .16), lerp(top, e[1], .5)], .006), p]; s += brush(L, [.006, .013, .022].map((v) => v * k), mix(C.skinS, E.ink, .15), .45) + brush(L, [.003, .008, .015].map((v) => v * k), E.tear, .72); } void t;
  return s + drop(p, r, C, k);
}
const SW = [[-.2, -.16, 1, .1], [.2, -.235, .95, .2], [-.235, .15, .9, .35], [.215, .14, .85, .3], [-.06, -.255, .6, .6], [.252, -.03, .7, .5], [.09, .4, .55, .8], [-.13, .34, .55, .7]];
function sweats(G, C, v, t, seed) {
  if (v < .03) return ""; const { k, F, Z } = G; let s = "";
  SW.forEach(([x, y, z, need], i) => { const on = sm(need * .8, need * .8 + .25, v); if (on < .05) return; const per = 7 + 4 * hash(i + seed), u = ((t / per + hash(i * 3.3 + seed)) % 1), run = u < .7 ? u * .03 : .021 + (u - .7) ** 1.6 * .55, sz = Math.min(1, u * 6) * (1 - sm(.93, 1, u)), yy = y + run; if (Z([x, yy, surf(x, yy)]) < .05 || sz < .05) return; const p = F([x, yy], .004), r = .0165 * k * z * on * sz; if (u > .72) s += brush([F([x, y + .02]), F([x, (y + yy) / 2]), p], [.001, .006 * k, .012 * k], E.tear, .55); s += drop(p, r, C, k); }); return s;
}
// roots under the skin: they come up from the neck over the jaw to the cheek, thinner at every fork
const VEIN = [[[-.2, .5], [-.19, .4], [-.21, .3], [-.19, .22], [-.2, .15]], [[-.21, .3], [-.165, .25], [-.15, .19]], [[-.19, .22], [-.24, .17], [-.25, .1]], [[-.19, .4], [-.14, .36], [-.12, .31]], [[.17, .52], [.19, .42], [.175, .34], [.2, .27], [.19, .2]], [[.175, .34], [.225, .3], [.24, .22]], [[.2, .27], [.16, .22], [.15, .17]], [[.05, .56], [.07, .47], [.05, .41]]];
function veins(G, C, u) { const { k, F, Z } = G; let s = ""; VEIN.forEach((L, i) => { const g = sm(i % 4 * .12, .55 + i % 4 * .15, u), n = L.length, P = L.filter((p) => Z([p[0], p[1], surf(...p)]) > .02); if (g < .05 || P.length < 3) return; const y0 = P[0], q = P.map((p, j) => [lerp(y0[0], p[0], g), lerp(y0[1], p[1], g)]), w = (i % 4 ? .009 : .016) * g; s += brush(q.map((p) => F(p)), q.map((_, j) => k * lerp(w, .002, j / (n - 1))), mix(M.rootS, "#2c3a34", .3), .9) + brush(q.map((p) => { const z = F(p); return [z[0] - .004 * k, z[1] - .002 * k]; }), q.map((_, j) => k * .35 * lerp(w, .001, j / (n - 1))), mix(M.rootL, "#a8b8ac", .4), .7); }); return s; }

// La Tunda: THE FIVE FACES (mamaHead for the real Mama AND La Tunda, niloHead, luzHead, abuelaHead, godfatherHead). Hand-cut key drawings typed off key-I1 / I4 / I5 / I7 / I8 and the sheet, blended by yaw. K1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { mamaHead, niloHead, luzHead, abuelaHead, godfatherHead, blinkAt, tundaBlink, EXPR, HEAD_COL } from "./folklore/cast/tunda-heads.mjs";
//   per frame: TL.resetIds(); TL.mood(..);
//   const h = mamaHead({ x, y, k, yaw: -35, roll: -20, expr: "loving", look: [-1, .3], blink: tundaBlink(t), t, seed: 3 });
//   -> { back, front, at }      draw: h.back, body.back, body.front (with its neck), h.front, body.hands
//   x, y      head centre in px: half way between the top of the SKULL and the chin, on the skull's axis.   k = px per hh = chin to top of skull WITHOUT hair / headwrap / hat
//             (over the skull: wrap + knot .39 hh, Nilo's hair .10, Luz's puffs .28, Abuela .10, hat .33. Widest: wrap 1.2 hh, Nilo 1.1, Luz's puffs 1.5, hat brim 1.5)
//   yaw       + faces screen right: 0 front, 35 the 3/4, 90 profile, 180 from behind; minus = the other way (default 35). Mama's headwrap is NOT mirrored: the big fold always starts on HER right side.
//             Mama: -100..100 and from behind (every |yaw| > 125 shows the back view). Nilo, Luz: all angles. Abuela, godfather: -60..60 (clamped).
//   pitch     + looks down, -25..25 (0).    roll + tips clockwise, -30..30 (0), about the head centre
//   expr      name | { from, to, u 0..1 } (blend, both ends a name or object) | { name, ...overrides } (fields: BASE below)
//               mama       loving wonder counting delight still | laugh call worried reliefCry          "still": pass blink 0 and a frozen t yourself
//               nilo       trust wonder stare sadAngry chew dazed iKnow closeToTears lipTwitch shoutCuatro fear relief laugh
//               luz        calm call outOfBreath relieved wary clever alarm shout pleading fear laugh suspicion stunned
//               abuela     calm laugh drumming relief            godfather  calm uneasy relief
//   look      [lx, ly] -1..1 in SCREEN directions (x right, y down). Default [0, 0] = straight ahead; "suspicion" and "wonder" bring their own (added)
//   talk 0..1 mouth opening while speaking (lips move round the expression's own mouth)
//   mouth     null | "u" | "o" | "e" | "a" | { name, u 0..1 }    the counted numbers uno / dos / tres / cuatro. Ease u 0 -> 1 in 3-4 f, or { from: "u", to: "o", u }. On "loving" the eyes and brows never change
//   blink 0..1 (1 = shut), t seconds, seed
//   chew      0..1 nilo: how far through ONE bite he is (0 = 1; about .55 s a bite), only with expr chew;   twitch 0..1 nilo: the corner of the mouth jumps up on one side (lipTwitch = twitch 1)
//   tear      0..1 overrides the expression's tear
//   past      (t) => ({ x, y, roll, yaw }) = this head at an earlier time: hoops and puffs then follow late and settle once (leave out = a small slow sway)
//   colours   { skin, hair, wrap, wrapDot, gold, coral, straw } each a TL.C entry { f, s, d, h } (default HEAD_COL[who]; pass TL.person(...) tints)
//   sunlit    0..1 hand-cut light spots on the wrap / hair / cheek (default 1)
//   owner     name in the head log (default "mama" | "nilo" | "luz" | "abuela" | "godfather"; La Tunda: owner "tunda")
//   at = { crown (top of what is on the head), chin, mouth, eyeL, eyeR (SCREEN left / right), nape, neckTop (where the middle of the neck goes in: the neck must reach it), ear (the near one: changes sides at yaw 0), hoops [[x, y], ..], curls (where a hand lies on the hair / wrap) } px
//   blinkAt(t, seed) 0..1 uneven seeded blinks, 7 f long;   tundaBlink(t, at = 0) one slow even blink (18 f) every 7 s, first at t = at + 3.5
//   Fine lines (lashes, cloth weave, lip light) come by themselves from k 230 / 450. Under k 130 small lines are left out.
//   Beside the keys: I1 Mama = { x: 602, y: 537, k: 320, yaw: -35, roll: -21, look: [-1, .5] }, I1 Nilo = { x: 189, y: 702, k: 285, yaw: 38, roll: -20, look: [.7, -1] } on 1080 x 1920.
// ===================================================================
import * as TL from "../../legend-tunda-look.mjs";
import { logHead } from "../../limbs.mjs";
const { lerp, clamp, hash, mix, uid, C: PC, E } = TL, INK = E.ink;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const wear = { wrap: PC.wrap, wrapDot: PC.wrapDot, gold: PC.gold, coral: PC.coral, straw: PC.straw };
export const HEAD_COL = { mama: { skin: PC.mama, hair: PC.hair, ...wear }, nilo: { skin: PC.nilo, hair: PC.hair, ...wear }, luz: { skin: PC.luz, hair: PC.hair, ...wear }, abuela: { skin: PC.abuela, hair: PC.hairWhite, ...wear }, godfather: { skin: PC.godfather, hair: { f: "#877a70", s: "#665852", d: "#463a3c", h: "#c0b4a6" }, ...wear } };

// ---------- curves ----------
export function curve(pts, corners = [], closed = true) {   // Catmull-Rom with real corners
  const N = pts.length, K = new Set(corners), at = (i) => pts[(i + N) % N]; let d = `M${R1(pts[0][0])},${R1(pts[0][1])}`;
  const tan = (i, side) => {
    if (K.has((i + N) % N) || (!closed && (i === 0 || i === N - 1))) { const j = i + side, q = at(j), z = at(i), m = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (K.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; return [c[0] * 1.5 - (m[0] - z[0]) * .25 * side, c[1] * 1.5 - (m[1] - z[1]) * .25 * side]; }
    const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p = at(i), q = at(i + 1), a = tan(i, 1), b = tan(closed ? (i + 1) % N : i + 1, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b);
    d += `C${R1(p[0] + A[0])},${R1(p[1] + A[1])} ${R1(q[0] - B[0])},${R1(q[1] - B[1])} ${R1(q[0])},${R1(q[1])}`; }
  return d + (closed ? "Z" : "");
}
export function brush(pts, ws, col, op = 1) {   // a brush line whose width follows ws (px, one per point)
  const N = pts.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
}
const op_ = (o) => (o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : "");
const fillP = (d, c, o = 1, x = "") => (o <= .01 || !d ? "" : `<path d="${d}" fill="${c}"${op_(o)}${x}/>`);
const line = (d, w, c, o = 1) => (o <= .01 ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${op_(o)}/>`);
const oval = (cx, cy, rx, ry, c, o = 1) => `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op_(o)}/>`;
const clip = (d, inner) => { const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const blob = (cx, cy, rx, ry, seed, amp = .1, N = 9) => curve(Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; }));
// a cut-out shape: base + hand-cut shade on the lower right (light always comes from the upper left of the SCREEN) + a light inner edge upper left + what lies on it + outline. The path is written once.
const shape = (d, { f, s = f, sa = 1, dx = 0, dy = 0, h = null, hw = 0, inner = "", lw = 0 }) => { const c = uid("h"), p = uid("p"), u = (x, y, at) => `<use href="#${p}"${x || y ? ` x="${R1(x)}" y="${R1(y)}"` : ""} ${at}/>`;
  return `<clipPath id="${c}"><path id="${p}" d="${d}"/></clipPath>` + u(0, 0, `fill="${mix(f, s, sa)}"`) + `<g clip-path="url(#${c})">` + u(dx, dy, `fill="${f}"`) + (h ? u(hw * .8, hw, `fill="none" stroke="${h}" stroke-width="${R1(hw * 1.7)}"`) : "") + inner + "</g>" + (lw ? u(0, 0, `fill="none" stroke="${INK}" stroke-width="${R1(lw)}" stroke-linejoin="round"`) : ""); };
const along = (pts, closed) => { const S = [], N = pts.length, at = (i) => (closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]); for (let i = 0; i < (closed ? N : N - 1); i++) for (let j = 0; j < 8; j++) { const u = j / 8, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), f = (q) => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3); S.push([f(0), f(1)]); } S.push(closed ? pts[0] : pts[N - 1]);
  const L = [0]; for (let i = 1; i < S.length; i++) L.push(L[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1])); const f = (u) => { const q = clamp(u) * L[L.length - 1]; let i = 1; while (i < S.length - 1 && L[i] < q) i++; const w = (q - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [lerp(S[i - 1][0], S[i][0], w), lerp(S[i - 1][1], S[i][1], w)]; }; f.len = L[L.length - 1]; return f; };
// n curls along a line, uneven but the same from both ends (so the mirror at yaw 0 is seamless); sweep = which side they bulge to
const scallop = (pts, closed, n, sweep, start = true, r = .56, jit = .22) => { const f = along(pts, closed), w = Array.from({ length: n }, (_, i) => 1 + (hash(Math.min(i, n - 1 - i) * 7.3 + n) - .5) * 2 * jit), W = w.reduce((a, b) => a + b, 0); let u = 0, p = f(0), d = start ? `M${R1(p[0])},${R1(p[1])}` : ""; for (let i = 0; i < n; i++) { u += w[i] / W; const q = f(u), l = Math.hypot(q[0] - p[0], q[1] - p[1]) * r; d += `A${R1(l)},${R1(l)} 0 0 ${sweep} ${R1(q[0])},${R1(q[1])}`; p = q; } return d; };
// mean value coordinates: a dot or a fold typed once in one view stays on its cloth in every other view
const mvc = (poly, [x, y]) => { const N = poly.length, D = poly.map((p) => [p[0] - x, p[1] - y]), r = D.map((d) => Math.hypot(...d) + 1e-6), t = D.map((d, i) => { const e = D[(i + 1) % N], a = Math.atan2(d[0] * e[1] - d[1] * e[0], d[0] * e[0] + d[1] * e[1]); return Math.tan(clamp(a, -3.1, 3.1) / 2); }), w = D.map((_, i) => (t[(i + N - 1) % N] + t[i]) / r[i]), W = w.reduce((a, b) => a + b, 0); return w.map((v) => v / W); };
const onPoly = (w, poly) => { let x = 0, y = 0; for (let i = 0; i < w.length; i++) { x += w[i] * poly[i][0]; y += w[i] * poly[i][1]; } return [x, y]; };

// ---------- keyed drawings (hh; origin = head centre, skull top -.5, chin .5; the face looks right; near side = -x) ----------
const YAWS = [0, 35, 90, 135, 180];
const deep = (a, b, u) => (typeof a === "number" ? lerp(a, b, u) : a.map((v, i) => deep(v, b[i], u)));
const keyed = (arr, a, Y = YAWS) => { let i = 0; while (i < Y.length - 2 && a > Y[i + 1]) i++; return deep(arr[i], arr[i + 1], clamp((a - Y[i]) / (Y[i + 1] - Y[i]))); };
const sym = (half) => half.concat(half.slice(1, -1).reverse().map(([x, y]) => [-x, y]));   // from a middle point down the far side to the other middle point
// skin: 0 top far 1 forehead 2 eye level 3 bridge 4 nose tip 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw front 12 jaw 13 near ear 14 near temple 15 top near
const back135 = (q) => [[.2, -.36], [.3, -.25], [.335, -.1], [.35, 0], [.36, .08], [.362, .15], [.355, .21], [.34, .27], [.32, .32], [.265, .41], [.18, .455], [.105, .43], [.07, .365], [.08, .27], [.05, -.1], [.08, -.36]].map(([x, y]) => [x * q, y]);
const back180 = [[.2, .33], [.28, .33], [.29, .34], [.29, .355], [.285, .37], [.28, .385], [.265, .4], [.24, .42], [.21, .435], [.11, .465], [0, .475], [-.11, .465], [-.21, .435], [-.28, .385], [-.29, .33], [-.2, .33]];
const front = (h) => { const n = h.length - 1; return h.concat(h.slice(0, n).reverse().map(([x, y]) => [-x, y])).filter((_, i, a) => a.length <= 16 || i < 16); };
const MAMA = {
  skin: [
    [[.25, -.42], [.36, -.27], [.392, -.12], [.392, 0], [.386, .09], [.374, .16], [.355, .23], [.33, .297], [.294, .354], [.176, .457], [0, .5], [-.176, .457], [-.312, .325], [-.38, .11], [-.392, -.12], [-.25, -.42]],
    [[.2, -.46], [.328, -.31], [.372, -.16], [.368, -.05], [.345, .045], [.32, .13], [.288, .205], [.248, .283], [.196, .36], [.11, .447], [-.01, .497], [-.145, .478], [-.275, .395], [-.4, .23], [-.48, -.02], [-.36, -.42]],
    [[.2, -.44], [.352, -.29], [.366, -.12], [.35, -.02], [.462, .118], [.408, .165], [.43, .222], [.4, .262], [.414, .306], [.364, .41], [.27, .497], [.1, .452], [-.02, .37], [-.13, .2], [-.12, -.1], [0, -.44]], back135(1), back180],
  eyeN: [[-.205, -.02, .262, .115, 10], [-.145, -.032, .285, .132, 11], [.268, .0, .15, .125, 6], [.45, 0, .05, .1, 0], [.45, 0, .03, .1, 0]],
  eyeF: [[.205, -.02, .262, .115, 10], [.246, -.018, .225, .115, 11], [.47, 0, .06, .1, 0], [.6, 0, .05, .1, 0], [.6, 0, .03, .1, 0]],
  U: [[-.5, -.02], [-.41, -.25], [-.2, -.47], [.05, -.52], [.28, -.37], [.42, -.06], [.5, .3]], L: [[-.5, -.02], [-.22, .4], [.14, .5], [.5, .3]], wing: 1, lash: .024, iris: .058,
  brow: { o: [-.118, -.088], m: [0, -.147], i: [.112, -.128], w: .025, by: [0, -.045, -.03, 0, 0], bx: [0, .02, .02, 0, 0] },
  nose: [[[.07, .132], [.057, .165], [0, .181], [-.057, .165], [-.07, .132]], [[.11, .07], [.142, .158], [.115, .206], [.066, .212], [.02, .19]], [[.392, .168], [.37, .172], [.345, .168], [.33, .148], [.336, .122]]],
  mouth: [[0, .268, 1, 1], [.03, .272, 1, .7], [.395, .263, .78, .02]], lipT: .036, blush: [[-.23, .12, .23, .12], [-.17, .13, .27, .13], [.2, .13, .5, .13]],
  ear: [[-.4, .1, 1], [-.49, .1, 1], [-.1, .1, 1.15], [.16, .1, 1], [.4, .12, .8]], earF: [[.4, .1, 1], [.34, .1, .1], [.2, .1, .1], [-.2, .1, .1], [-.4, .12, .8]], earR: .072, hoopN: [[-.424, .225], [-.524, .212], [-.1, .235], [.2, .235], [.41, .25]], hoopF: [[.424, .225], [.285, .25], [.1, .24], [-.25, .24], [-.41, .25]],
};
const NILO = {
  skin: [
    [[.24, -.42], [.36, -.28], [.405, -.12], [.424, 0], [.432, .1], [.426, .18], [.405, .255], [.372, .325], [.325, .385], [.19, .478], [0, .508], [-.19, .478], [-.34, .368], [-.428, .15], [-.405, -.12], [-.24, -.42]],
    [[.3, -.39], [.39, -.25], [.43, -.12], [.446, 0], [.462, .1], [.466, .19], [.452, .28], [.424, .345], [.378, .408], [.25, .485], [.075, .51], [-.08, .468], [-.19, .375], [-.262, .22], [-.24, -.09], [-.08, -.38]],
    [[.22, -.42], [.365, -.28], [.385, -.12], [.372, 0], [.47, .118], [.42, .165], [.444, .222], [.415, .262], [.424, .308], [.375, .42], [.265, .503], [.1, .46], [-.02, .38], [-.09, .2], [-.08, -.1], [0, -.42]], back135(1.02), back180],
  line: [[[-.418, .05], [-.408, -.1], [-.355, -.22], [-.22, -.315], [0, -.345], [.22, -.315], [.355, -.22], [.408, -.1], [.418, .05]],
    [[-.245, .13], [-.255, .02], [-.225, -.11], [-.15, -.24], [-.03, -.335], [.12, -.385], [.255, -.37], [.35, -.3], [.41, -.18]],
    [[-.06, .16], [-.07, .05], [-.03, -.07], [.04, -.18], [.11, -.28], [.19, -.345], [.27, -.355], [.33, -.32], [.375, -.24]],
    [[.1, .2], [.12, .1], [.145, 0], [.17, -.1], [.2, -.18], [.23, -.23], [.265, -.25], [.3, -.23], [.335, -.16]], [[-.27, .33], [-.24, .355], [-.17, .385], [-.09, .4], [0, .405], [.09, .4], [.17, .385], [.24, .355], [.27, .33]]],
  lineN: 9, capN: 19,
  // hair cloud: 0 bottom 1-5 up the far side 6 top 7-11 down the near side
  cap: [sym([[0, .28], [.39, .2], [.475, .03], [.488, -.18], [.405, -.39], [.228, -.535], [0, -.585]]),
    [[.1, .3], [.32, .08], [.43, -.12], [.45, -.31], [.36, -.48], [.17, -.595], [-.09, -.61], [-.35, -.525], [-.535, -.32], [-.595, -.03], [-.535, .24], [-.315, .415]],
    [[0, .35], [.15, 0], [.36, -.2], [.41, -.34], [.31, -.51], [.1, -.605], [-.14, -.62], [-.39, -.51], [-.54, -.28], [-.575, 0], [-.5, .25], [-.28, .42]],
    [[.1, .42], [.27, .28], [.4, .05], [.46, -.18], [.4, -.4], [.22, -.565], [-.02, -.62], [-.27, -.56], [-.45, -.39], [-.54, -.12], [-.5, .15], [-.25, .39]],
    sym([[0, .415], [.25, .355], [.445, .16], [.52, -.1], [.45, -.37], [.26, -.555], [0, -.615]])],
  eyeN: [[-.19, -.005, .214, .2, 0], [.045, -.012, .226, .212, 0], [.27, .0, .14, .2, 0], [.45, 0, .05, .1, 0], [.45, 0, .03, .1, 0]],
  eyeF: [[.19, -.005, .214, .2, 0], [.352, -.02, .165, .178, 0], [.5, 0, .06, .1, 0], [.6, 0, .05, .1, 0], [.6, 0, .03, .1, 0]],
  U: [[-.42, .38], [-.5, 0], [-.31, -.4], [.02, -.52], [.36, -.35], [.5, .04], [.4, .34]], L: [[-.42, .38], [-.18, .5], [.14, .51], [.4, .34]], wing: 0, lash: .02, iris: .063,
  brow: { o: [-.125, -.125], m: [-.03, -.188], i: [.09, -.182], w: .029, by: [0, -.02, -.01, 0, 0], bx: [0, .01, .01, 0, 0] },
  nose: [[[.05, .1], [.055, .135], [0, .155], [-.055, .135], [-.05, .1]], [[.275, .05], [.335, .072], [.345, .118], [.295, .155], [.235, .148]], [[.4, .17], [.375, .172], [.35, .166], [.338, .146], [.345, .125]]],
  mouth: [[0, .3, 1, 1], [.235, .298, 1, .72], [.41, .263, .8, .02]], blush: [[-.25, .16, .25, .16], [-.02, .18, .4, .16], [.22, .17, .5, .13]],
  ear: [[-.44, .13, 1], [-.33, .245, 1.1], [-.1, .16, 1.1], [.14, .16, 1], [.38, .2, .7]], earF: [[.44, .13, 1], [.42, .06, .15], [.2, .1, .1], [-.2, .1, .1], [-.38, .2, .7]], earR: .1,
};
const LUZ = {
  ...NILO, eyeN: [[-.185, 0, .235, .165, 7], [.025, -.005, .235, .17, 6], [.268, .005, .148, .165, 4], [.45, 0, .05, .1, 0], [.45, 0, .03, .1, 0]], eyeF: [[.185, 0, .235, .165, 7], [.318, -.012, .165, .16, 6], [.48, 0, .06, .1, 0], [.6, 0, .05, .1, 0], [.6, 0, .03, .1, 0]],
  skin: [
    [[.22, -.42], [.33, -.29], [.366, -.14], [.38, 0], [.384, .09], [.378, .17], [.358, .25], [.324, .327], [.28, .39], [.155, .484], [0, .515], [-.155, .484], [-.295, .367], [-.38, .13], [-.366, -.14], [-.22, -.42]],
    [[.27, -.41], [.35, -.28], [.385, -.14], [.394, -.02], [.404, .08], [.404, .17], [.388, .25], [.356, .33], [.31, .4], [.19, .488], [.04, .516], [-.1, .474], [-.205, .375], [-.29, .2], [-.27, -.08], [-.12, -.4]],
    [[.22, -.42], [.358, -.28], [.374, -.12], [.358, 0], [.456, .125], [.405, .172], [.43, .23], [.4, .272], [.41, .318], [.36, .428], [.25, .51], [.09, .462], [-.03, .38], [-.1, .2], [-.08, -.1], [0, -.42]], back135(1), back180],
  line: [[[-.372, .05], [-.366, -.1], [-.31, -.24], [-.18, -.345], [0, -.415], [.18, -.345], [.31, -.24], [.366, -.1], [.372, .05]],
    [[-.275, .13], [-.28, 0], [-.235, -.14], [-.12, -.27], [.13, -.41], [.25, -.375], [.33, -.3], [.375, -.2], [.388, -.09]],
    [[-.07, .15], [-.08, .04], [-.04, -.08], [.05, -.2], [.18, -.33], [.24, -.35], [.3, -.33], [.34, -.28], [.366, -.21]], NILO.line[3], NILO.line[4]],
  part: [[0, -.555], [.12, -.555], [.1, -.545], [.0, -.545], [0, -.53]], capN: 0, lineN: 0,
  cap: [sym([[0, .28], [.36, .24], [.44, .06], [.455, -.14], [.385, -.35], [.21, -.5], [0, -.54]]),
    [[.1, .3], [.3, .08], [.4, -.1], [.412, -.28], [.33, -.43], [.16, -.525], [-.08, -.55], [-.32, -.475], [-.48, -.29], [-.525, -.04], [-.47, .2], [-.28, .37]],
    [[0, .35], [.15, 0], [.35, -.19], [.385, -.31], [.29, -.45], [.1, -.54], [-.12, -.55], [-.34, -.455], [-.475, -.26], [-.505, -.02], [-.44, .21], [-.24, .38]],
    [[.1, .4], [.26, .27], [.38, .05], [.425, -.15], [.365, -.35], [.2, -.5], [-.02, -.55], [-.25, -.495], [-.41, -.34], [-.48, -.1], [-.44, .14], [-.22, .36]],
    sym([[0, .39], [.23, .33], [.4, .15], [.46, -.08], [.4, -.33], [.23, -.495], [0, -.55]])],
  U: [[-.5, .16], [-.46, -.12], [-.26, -.42], [.03, -.52], [.32, -.37], [.47, 0], [.46, .3]], L: [[-.5, .16], [-.2, .47], [.14, .52], [.46, .3]], wing: .75, lash: .021, iris: .058,
  brow: { o: [-.13, -.115], m: [-.03, -.165], i: [.1, -.142], w: .031, by: [0, -.02, -.01, 0, 0], bx: [0, .01, .01, 0, 0] },
  nose: [[[.055, .125], [.05, .155], [0, .172], [-.05, .155], [-.055, .125]], [[.215, .07], [.262, .115], [.265, .158], [.215, .186], [.165, .172]], [[.388, .178], [.362, .18], [.338, .174], [.326, .154], [.333, .132]]],
  mouth: [[0, .325, 1, 1], [.17, .322, 1, .72], [.396, .273, .8, .02]], blush: [[-.23, .15, .23, .15], [-.05, .17, .35, .16], [.2, .16, .5, .13]],
  ear: [[-.4, .14, .95], [-.35, .235, 1.02], [-.12, .16, 1.05], [.12, .16, 1], [.37, .2, .7]], earF: [[.4, .14, .95], [.38, .09, .15], [.2, .1, .1], [-.2, .1, .4], [-.37, .2, .7]],
};
const ABUELA = {
  ...NILO, eyeN: [[-.19, 0, .215, .125, 4], [-.02, -.005, .22, .128, 4], NILO.eyeN[2], NILO.eyeN[3], NILO.eyeN[4]], eyeF: [[.19, 0, .215, .125, 4], [.29, -.012, .165, .12, 4], NILO.eyeF[2], NILO.eyeF[3], NILO.eyeF[4]],
  skin: [[[.24, -.42], [.35, -.28], [.392, -.12], [.4, 0], [.404, .1], [.4, .18], [.384, .255], [.35, .325], [.305, .385], [.18, .475], [0, .505], [-.18, .475], [-.325, .362], [-.402, .14], [-.392, -.12], [-.24, -.42]],
    [[.28, -.4], [.37, -.27], [.405, -.13], [.41, 0], [.412, .1], [.41, .19], [.394, .27], [.364, .34], [.318, .402], [.2, .482], [.04, .507], [-.11, .468], [-.225, .375], [-.32, .2], [-.3, -.08], [-.12, -.4]], NILO.skin[2], NILO.skin[3], NILO.skin[4]],
  line: [[[-.4, .02], [-.385, -.12], [-.33, -.23], [-.2, -.315], [0, -.34], [.2, -.315], [.33, -.23], [.385, -.12], [.4, .02]], [[-.31, .1], [-.31, -.02], [-.27, -.14], [-.18, -.25], [-.05, -.325], [.1, -.36], [.235, -.34], [.33, -.27], [.385, -.16]], NILO.line[2], NILO.line[3], NILO.line[4]],
  cap: [sym([[0, .28], [.4, .2], [.49, .05], [.49, -.16], [.4, -.38], [.225, -.535], [0, -.585]]), [[.1, .3], [.32, .1], [.42, -.1], [.43, -.29], [.35, -.45], [.17, -.565], [-.08, -.6], [-.34, -.515], [-.52, -.31], [-.57, -.04], [-.52, .22], [-.32, .4]], NILO.cap[2], NILO.cap[3], NILO.cap[4]],
  U: [[-.5, .1], [-.44, -.15], [-.24, -.42], [.04, -.5], [.3, -.36], [.44, -.02], [.5, .28]], L: [[-.5, .1], [-.2, .44], [.14, .5], [.5, .28]], wing: .5, lash: .02, iris: .05, brow: { o: [-.12, -.1], m: [-.02, -.145], i: [.1, -.125], w: .022, by: [0, -.015, 0, 0, 0], bx: [0, .01, 0, 0, 0] },
  nose: [[[.072, .115], [.062, .155], [0, .172], [-.062, .155], [-.072, .115]], [[.225, .05], [.275, .125], [.262, .172], [.205, .188], [.15, .165]], NILO.nose[2]], mouth: [[0, .3, 1, 1], [.15, .3, 1, .72], NILO.mouth[2]], hoopN: [[-.44, .275], [-.395, .36]], hoopF: [[.44, .275], [.425, .24]], ear: [[-.425, .12, .95], [-.375, .215, 1.05], NILO.ear[2], NILO.ear[3], NILO.ear[4]], earF: [[.425, .12, .95], [.38, .1, .15], NILO.earF[2], NILO.earF[3], NILO.earF[4]],
};
const GOD = {
  ...ABUELA, skin: [[[.24, -.42], [.34, -.28], [.375, -.12], [.38, 0], [.38, .1], [.376, .18], [.364, .255], [.342, .33], [.31, .39], [.2, .475], [0, .505], [-.2, .475], [-.33, .36], [-.38, .14], [-.375, -.12], [-.24, -.42]],
    [[.28, -.4], [.355, -.27], [.386, -.13], [.39, -.02], [.396, .08], [.396, .18], [.386, .26], [.362, .34], [.325, .405], [.21, .485], [.05, .508], [-.1, .472], [-.22, .378], [-.31, .2], [-.3, -.08], [-.12, -.4]], NILO.skin[2], NILO.skin[3], NILO.skin[4]],
  eyeN: [[-.185, 0, .2, .105, 2], [-.02, -.005, .205, .108, 2], NILO.eyeN[2], NILO.eyeN[3], NILO.eyeN[4]], eyeF: [[.185, 0, .2, .105, 2], [.28, -.01, .155, .102, 2], NILO.eyeF[2], NILO.eyeF[3], NILO.eyeF[4]], wing: .1, iris: .047,
  brow: { o: [-.125, -.095], m: [-.02, -.125], i: [.11, -.1], w: .04, by: [0, -.01, 0, 0, 0], bx: [0, .01, 0, 0, 0] }, hoopN: null, hoopF: null, mouth: [[0, .315, 1, 1], [.15, .312, 1, .72], NILO.mouth[2]],
};

// ---------- Mama's headwrap: SCREEN drawings (never mirrored), A bump behind, B knob, D the band over the skull, C the big fold with its rolled end ----------
const tr = (cx, cy, k, roll) => (p) => p.map(([x, y]) => { const a = -roll * D2R, c = Math.cos(a), s = Math.sin(a), X = (x - cx) / k, Y = (y - cy) / k; return [X * c - Y * s, X * s + Y * c]; }), I1 = tr(527, 469, 279, -21), SH = tr(423, 775, 134, 0);
for (const [i, f] of [[0, 1.02], [1, 1.045]]) LUZ.skin[i] = LUZ.skin[i].map(([x, y]) => [x * f, y]);
const WY = [-180, -90, -35, 0, 35, 90, 180];
const WRAP = {
  C: [[[.1, .36], [.3, .3], [.46, .12], [.53, -.1], [.52, -.3], [.42, -.48], [.25, -.6], [.05, -.645], [-.12, -.63], [-.15, -.58], [-.12, -.5], [-.08, -.4], [-.02, -.15], [.02, .15]],
    [[-.365, -.33], [-.385, -.36], [-.4, -.41], [-.405, -.46], [-.41, -.51], [-.42, -.58], [-.37, -.67], [-.25, -.705], [-.15, -.65], [-.16, -.56], [-.24, -.47], [-.355, -.38], [-.36, -.36], [-.36, -.34]],
    I1([[421, 476], [395, 430], [393, 390], [405, 360], [418, 344], [405, 310], [420, 280], [465, 257], [508, 266], [520, 293], [508, 322], [480, 344], [448, 385], [424, 430]]),
    [[-.445, .15], [-.522, -.022], [-.545, -.201], [-.493, -.321], [-.433, -.388], [-.336, -.47], [-.209, -.53], [-.082, -.545], [0, -.5], [.012, -.44], [-.01, -.405], [-.04, -.38], [-.172, -.284], [-.33, -.11]],
    [[-.5, .16], [-.62, -.02], [-.67, -.2], [-.64, -.36], [-.56, -.49], [-.43, -.59], [-.27, -.645], [-.07, -.65], [.07, -.6], [.11, -.53], [.09, -.475], [.06, -.445], [-.11, -.345], [-.33, -.13]],
    [[-.36, .27], [-.51, .12], [-.59, -.08], [-.6, -.28], [-.54, -.45], [-.41, -.58], [-.22, -.655], [.02, -.665], [.2, -.62], [.3, -.54], [.345, -.46], [.355, -.38], [.14, -.25], [-.12, -.02]]],
  D: [[[.1, .36], [-.1, .36], [-.25, .32], [-.36, .25], [-.45, .13], [-.51, 0], [-.53, -.14], [-.51, -.29], [-.44, -.43], [-.32, -.55], [-.17, -.63], [0, -.65], [.15, -.63], [.3, -.55], [.35, -.3], [.25, .1]],
    [[-.355, -.38], [-.22, -.32], [-.08, -.2], [.04, -.07], [.13, .05], [.34, .27], [.42, .24], [.54, .09], [.6, -.1], [.59, -.31], [.505, -.49], [.36, -.61], [.15, -.665], [-.05, -.665], [-.2, -.62], [-.3, -.52]],
    I1([[480, 344], [540, 364], [600, 390], [645, 412], [680, 440], [697, 462], [708, 442], [733, 400], [728, 360], [715, 330], [700, 285], [665, 255], [610, 247], [566, 270], [530, 284], [505, 318]]),
    [[-.04, -.38], [.104, -.336], [.239, -.231], [.33, -.11], [.39, .01], [.43, .13], [.475, .05], [.52, -.07], [.528, -.18], [.5, -.3], [.44, -.41], [.35, -.49], [.24, -.54], [.15, -.545], [.07, -.51], [0, -.45]],
    [[.06, -.445], [.17, -.4], [.25, -.33], [.31, -.25], [.35, -.16], [.378, -.06], [.42, -.1], [.45, -.19], [.455, -.3], [.43, -.4], [.385, -.48], [.32, -.55], [.25, -.59], [.18, -.6], [.12, -.57], [.09, -.51]],
    [[.355, -.38], [.36, -.365], [.363, -.355], [.366, -.345], [.369, -.335], [.373, -.325], [.38, -.35], [.392, -.39], [.396, -.43], [.39, -.47], [.37, -.51], [.34, -.55], [.31, -.57], [.28, -.57], [.29, -.54], [.32, -.47]]],
  B: [[[-.2, -.6], [-.22, -.7], [-.15, -.79], [0, -.82], [.13, -.8], [.22, -.73], [.23, -.64], [.15, -.58], [0, -.56], [-.1, -.57]],
    [[-.28, -.66], [-.28, -.76], [-.19, -.84], [-.04, -.87], [.11, -.84], [.19, -.76], [.19, -.66], [.1, -.6], [-.08, -.57], [-.2, -.6]],
    I1([[458, 262], [462, 232], [490, 212], [530, 204], [570, 210], [596, 228], [608, 252], [575, 276], [530, 294], [480, 275]]),
    [[-.215, -.52], [-.245, -.63], [-.195, -.715], [-.06, -.754], [.08, -.737], [.175, -.672], [.21, -.59], [.17, -.5], [0, -.44], [-.14, -.48]],
    [[-.28, -.62], [-.29, -.73], [-.22, -.81], [-.07, -.85], [.08, -.835], [.18, -.765], [.215, -.68], [.17, -.58], [.02, -.54], [-.17, -.58]],
    [[-.22, -.63], [-.23, -.74], [-.15, -.83], [0, -.865], [.15, -.835], [.245, -.76], [.26, -.66], [.21, -.58], [.07, -.56], [-.1, -.59]]],
  A: [[[.28, -.5], [.29, -.6], [.36, -.67], [.45, -.67], [.53, -.6], [.555, -.5], [.51, -.4], [.4, -.42]],
    [[-.1, -.5], [-.12, -.6], [-.1, -.66], [0, -.68], [.1, -.68], [.15, -.65], [.1, -.55], [0, -.5]],
    [[-.18, -.5], [-.21, -.58], [-.17, -.64], [-.1, -.67], [-.03, -.68], [.02, -.66], [.02, -.58], [-.08, -.5]],
    [[-.46, -.34], [-.49, -.43], [-.47, -.53], [-.4, -.61], [-.306, -.65], [-.22, -.655], [-.18, -.53], [-.32, -.44]],
    [[-.58, -.43], [-.635, -.53], [-.61, -.64], [-.525, -.715], [-.41, -.74], [-.3, -.72], [-.28, -.6], [-.43, -.5]],
    [[-.5, -.47], [-.56, -.56], [-.54, -.66], [-.45, -.73], [-.33, -.75], [-.23, -.72], [-.2, -.61], [-.36, -.53]]],
  // typed in one view (index into WY), carried by mvc
  folds: { C: [3, [[[-.13, -.47], [-.235, -.4], [-.34, -.27], [-.42, -.12]], [[-.05, -.5], [-.13, -.44], [-.2, -.36]]]], D: [2, [I1([[540, 280], [600, 278], [660, 302], [712, 352]]), I1([[500, 324], [540, 319], [600, 335], [650, 360], [688, 398], [700, 438]])]],
    B: [2, [I1([[540, 232], [549, 250], [541, 268], [528, 280]])]], A: [3, [[[-.42, -.5], [-.36, -.56], [-.27, -.59]]]] },
  dots: { C: [3, SH([[392, 716], [365, 735], [384, 732], [397, 727], [407, 717], [401, 709], [416, 708], [377, 723], [358, 748], [371, 753], [380, 744], [365, 764], [362, 779]])], B: [2, I1([[543, 220], [511, 234], [483, 239], [570, 243], [589, 232], [526, 254], [560, 262]])], A: [3, SH([[383, 697], [372, 704], [366, 714]])],
    D: [2, I1([[619, 262], [650, 273], [678, 292], [694, 306], [580, 290], [537, 300], [562, 308], [603, 314], [629, 301], [668, 324], [641, 331], [687, 361], [713, 389], [587, 345], [545, 335], [512, 336], [528, 344], [566, 356], [617, 364], [657, 388], [676, 413], [698, 434]])] },
};
const WI = (yaw) => { const y = yaw < -125 ? -180 : yaw > 125 ? 180 : yaw < -90 ? -90 : yaw > 90 ? 90 : yaw; return y; };
const wrapAt = (key, yaw) => keyed([...WRAP[key], WRAP[key][0]], WI(yaw), WY);
const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const q = p[(i + 1) % p.length]; return s + x * q[1] - q[0] * y; }, 0)) / 2;
const CARRY = {}; for (const key of ["A", "B", "C", "D"]) { const f = WRAP.folds[key], d = WRAP.dots[key]; CARRY[key] = { area: area(WRAP[key][d[0]]), folds: f[1].map((l) => l.map((p) => mvc(WRAP[key][f[0]], p))), dots: d[1].map((p) => mvc(WRAP[key][d[0]], p)) }; }

// ---------- expressions ----------
// bo bm bi brow lift outer / mid / inner (hh, + up) · sk brow skew · open lids 0..1.3 · low lower lid pushed up · happy eyes closed in joy 0..1 · iris size · lx ly own look · m { mouth name: weight } · mw width · my drop · jaw · cheek puffed 0..1 · tear 0..1 · tw one corner up · lines laughing lines
const BASE = { bo: 0, bm: 0, bi: 0, sk: 0, open: 1, low: 0, happy: 0, iris: 1, lx: 0, ly: 0, m: { smile: 1 }, mw: 1, my: 0, jaw: 0, cheek: 0, tear: 0, tw: 0, lines: 0 };
// mouths in hh: w half width · c corners (+ down) · a / b middle of the upper / lower edge (+ down) · ea / eb how round the edges are (.5 round .. 3 pointed) · lip how much the lips push out · tg tongue
const MOUTH = {
  smile: { w: .158, c: -.046, a: .024, b: .024, ea: 1.6, eb: 1.6, lip: 0, tg: 0 }, soft: { w: .1, c: -.014, a: .008, b: .008, ea: 2, eb: 2, lip: 0, tg: 0 }, flat: { w: .085, c: .004, a: -.003, b: -.003, ea: 2, eb: 2, lip: 0, tg: 0 }, sad: { w: .085, c: .02, a: -.014, b: -.014, ea: 2, eb: 2, lip: 0, tg: 0 }, tight: { w: .092, c: .006, a: -.006, b: -.006, ea: 3, eb: 3, lip: -.5, tg: 0 },
  u: { w: .036, c: 0, a: -.03, b: .032, ea: 1, eb: 1, lip: 1, tg: 0 }, o: { w: .068, c: 0, a: -.078, b: .082, ea: 1, eb: 1, lip: .55, tg: 0 }, e: { w: .155, c: -.024, a: -.03, b: .056, ea: 1.3, eb: .9, lip: .1, tg: .75 }, a: { w: .112, c: -.012, a: -.068, b: .138, ea: 1, eb: .9, lip: .25, tg: 1 },
  ooh: { w: .037, c: 0, a: -.052, b: .055, ea: 1, eb: 1, lip: .3, tg: 0 }, part: { w: .055, c: .006, a: -.022, b: .026, ea: 1.2, eb: 1, lip: .1, tg: 0 }, laugh: { w: .145, c: -.052, a: -.02, b: .14, ea: 2.4, eb: 1.05, lip: 0, tg: 1 }, joy: { w: .125, c: -.036, a: -.052, b: .15, ea: 1.6, eb: .95, lip: 0, tg: 1 },
  shout: { w: .096, c: .006, a: -.066, b: .125, ea: 1, eb: .9, lip: .2, tg: 1 }, fear: { w: .115, c: .062, a: -.06, b: .082, ea: .95, eb: 1.8, lip: 0, tg: 1 }, worry: { w: .07, c: .026, a: -.028, b: .024, ea: 1.2, eb: 1.4, lip: 0, tg: 0 }, pant: { w: .078, c: .01, a: -.04, b: .07, ea: 1.1, eb: 1, lip: 0, tg: .6 }, cryM: { w: .11, c: -.018, a: -.03, b: .07, ea: 1.6, eb: 1.1, lip: 0, tg: .7 },
};
const LOVE = { bo: 0, bm: .004, bi: .004, low: .06 };
export const EXPR = {
  mama: { loving: { ...LOVE }, still: { ...LOVE }, wonder: { ...LOVE, bo: .012, bm: .03, bi: .034, open: 1.06 }, counting: { ...LOVE, bm: .012, bi: .008, open: 1.04, ly: .15 }, delight: { ...LOVE, bo: .016, bm: .03, bi: .022, open: 1.24, low: .1 },
    laugh: { happy: 1, bo: .02, bm: .035, bi: .025, m: { laugh: 1 }, lines: 1 }, call: { bo: .0, bm: .022, bi: .042, open: 1.18, m: { shout: 1 }, mw: 1.05, jaw: .5 }, worried: { bo: -.018, bm: .005, bi: .045, open: 1.08, m: { worry: 1 } }, reliefCry: { happy: 1, open: .7, low: .3, bo: -.012, bm: .012, bi: .05, m: { cryM: 1 }, tear: 1, lines: .6 } },
  nilo: { trust: { bm: .008, m: { soft: 1 }, mw: 1.15, low: .06 }, wonder: { bo: .02, bm: .052, bi: .045, open: 1.1, m: { ooh: 1 } }, stare: { bo: .005, bm: .015, bi: .012, open: 1.06, m: { part: 1 } }, sadAngry: { bo: .024, bm: .0, bi: -.052, open: .8, low: .14, m: { sad: 1 }, mw: .95, my: -.008, tear: .8 }, chew: { bm: .012, bi: .008, open: .95, low: .08, m: { soft: 1 }, mw: .62, cheek: 1 },
    dazed: { bo: 0, bm: .012, bi: .016, open: .74, iris: 1.04, m: { soft: 1 }, mw: .86 }, iKnow: { bo: -.02, bm: -.004, bi: .034, open: .86, m: { flat: .55, smile: .45 }, mw: .8 }, closeToTears: { bo: -.022, bm: .008, bi: .062, open: .98, low: .14, m: { sad: 1 }, mw: .78, my: -.004, tear: .4 }, lipTwitch: { bo: .0, bm: .012, bi: .016, open: .8, iris: 1.04, m: { soft: 1 }, mw: .86, tw: 1 },
    shoutCuatro: { bo: .03, bm: .055, bi: .046, open: 1.22, m: { joy: 1 }, jaw: .7 }, fear: { bo: -.062, bm: -.012, bi: .066, open: .9, iris: .86, m: { fear: 1 }, mw: 1.1, jaw: .3 }, relief: { happy: .0, bo: -.01, bm: .016, bi: .036, open: .92, low: .2, m: { smile: 1 }, mw: .82, tear: .3 }, laugh: { happy: 1, bo: .02, bm: .035, bi: .025, m: { laugh: 1 }, jaw: .3 } },
  luz: { calm: { bm: .006, m: { soft: 1 }, mw: 1.05, low: .05 }, call: { bo: 0, bm: .02, bi: .034, open: 1.1, m: { shout: 1 }, jaw: .5 }, outOfBreath: { bo: -.01, bm: .012, bi: .04, open: 1, m: { pant: 1 }, jaw: .2 }, relieved: { bo: -.01, bm: .014, bi: .034, open: .95, low: .16, m: { cryM: .5, smile: .5 }, mw: .9 }, wary: { bo: .004, bm: -.004, bi: -.018, open: 1.04, low: .1, iris: .94, m: { flat: 1 }, mw: .82 }, clever: { bo: .012, bm: .004, bi: -.024, open: .9, low: .12, sk: .7, m: { flat: .35, smile: .65 }, mw: .74, tw: .35 },
    alarm: { bo: .01, bm: .036, bi: .044, open: 1.24, iris: .86, m: { part: 1 }, mw: 1.15 }, shout: { bo: .012, bm: -.008, bi: -.042, open: 1.04, m: { shout: 1 }, mw: 1.15, jaw: .8 }, pleading: { bo: -.026, bm: .01, bi: .066, open: 1.04, low: .1, m: { worry: .7, soft: .3 }, mw: .95, tear: .45 }, fear: { bo: -.058, bm: -.012, bi: .062, open: .98, iris: .86, m: { fear: 1 }, mw: 1.1, jaw: .35 }, laugh: { happy: 1, bo: .02, bm: .032, bi: .022, m: { laugh: 1 }, jaw: .2 },
    suspicion: { bo: -.006, bm: -.002, bi: .02, sk: -.4, open: 1.02, low: .1, ly: -.55, m: { flat: 1 }, mw: .72 }, stunned: { bo: .012, bm: .034, bi: .036, open: 1.2, iris: .82, m: { part: 1 }, mw: .95 } },
  abuela: { calm: { bm: .006, m: { smile: 1 }, mw: .78, lines: .35, low: .1 }, laugh: { happy: 1, bo: .014, bm: .03, bi: .02, m: { laugh: 1 }, mw: 1.2, lines: 1 }, drumming: { bo: .01, bm: .016, bi: .0, open: 1.34, m: { tight: 1 }, mw: 1.1, jaw: -.15, lines: .15 }, relief: { bo: -.01, bm: .012, bi: .034, open: .86, low: .2, m: { cryM: .6, smile: .4 }, tear: .7, lines: .7 } },
  godfather: { calm: { m: { soft: 1 }, lines: .2 }, uneasy: { bo: -.012, bm: -.006, bi: .024, open: 1.16, m: { flat: .6, sad: .4 } }, relief: { bo: -.004, bm: .014, bi: .026, open: .8, low: .22, m: { smile: 1 }, mw: .85, lines: .7 } },
};
const num = (a, b, u) => { const o = {}; for (const key in BASE) o[key] = key === "m" ? null : lerp(a[key], b[key], u); o.m = {}; for (const [w, q] of [[a.m, 1 - u], [b.m, u]]) for (const n in w) o.m[n] = (o.m[n] ?? 0) + w[n] * q; return o; };
function exprOf(who, e) {
  if (e && typeof e === "object" && "from" in e) return num(exprOf(who, e.from), exprOf(who, e.to), clamp(e.u ?? 0));
  const name = typeof e === "string" ? e : e?.name, T = EXPR[who], b = name ? T[name] : null; if (name && !b) throw new Error(`tunda-heads: ${who} has no expr ${name} (${Object.keys(T).join(" ")})`); return { ...BASE, ...(b ?? Object.values(T)[0]), ...(typeof e === "object" ? e : {}) };
}
const mixM = (w) => { const o = { w: 0, c: 0, a: 0, b: 0, ea: 0, eb: 0, lip: 0, tg: 0 }; let W = 0; for (const n in w) W += w[n]; for (const n in w) { if (!MOUTH[n]) throw new Error(`tunda-heads: no mouth ${n}`); for (const q in o) o[q] += MOUTH[n][q] * w[n] / (W || 1); } return o; };
export function blinkAt(t, seed = 1) { const S = 3.4, i = Math.floor(t / S), one = (j) => { const c = j * S + .4 + hash(seed * 7.7 + j * 3.1) * 2.4, f = (t - c) * 30, b = (q) => (q < 0 || q > 7 ? 0 : q < 2.5 ? sm(0, 2.5, q) : q < 3.5 ? 1 : 1 - sm(3.5, 7, q)); return Math.max(b(f), hash(seed + j * 5.3) > .82 ? b(f - 9) : 0); }; return Math.max(one(i), one(i - 1)); }
export const tundaBlink = (t, at = 0) => { const f = ((((t - at) % 7) + 7) % 7 - 3.5) * 30 + 9; return f < 0 || f > 18 ? 0 : f < 7.5 ? sm(0, 7.5, f) : f < 10.5 ? 1 : 1 - sm(10.5, 18, f); };

// ---------- the shared head ----------
function head(o, G, who, max = 180) {
  const k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, yaw0 = (((o.yaw ?? 35) + 540) % 360 + 360) % 360 - 180, yaw = clamp(yaw0, -max, max), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -28, 28), roll = o.roll ?? 0, C = { ...HEAD_COL[who], ...(o.colours ?? {}) };
  let X = exprOf(who, o.expr); if (o.tear !== undefined) X = { ...X, tear: o.tear }; if (o.twitch !== undefined) X = { ...X, tw: o.twitch };
  const sp = Math.sin(pitch * D2R), cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R);
  // z: 0 the outline .. 1 the middle of the face; nodding slides the face over the skull and shortens the far end
  const P = ([x, y], z = 0) => { const yy = y + sp * (.17 * z) - sp * (y > 0 ? .07 * y : .05 * -y) * 1, X0 = x * s, u = X0 * k, v = yy * k; return [o.x + u * cr - v * sr, o.y + u * sr + v * cr]; };
  const Ps = ([x, y], z = 0) => P([x * s, y], z), kk = (arr) => keyed(arr, a), look = o.look ?? [0, 0];
  const lk = [clamp(look[0] * cr + look[1] * sr, -1.1, 1.1) * s + X.lx, clamp(-look[0] * sr + look[1] * cr, -1.1, 1.1) + X.ly];
  return { o, k, t, seed, yaw, s, a, roll, pitch, sp, C, X, P, Ps, K: kk, G, who, look: lk, blink: clamp(o.blink ?? 0), small: k < 130, fine: k >= 230, big: k >= 450, lw: Math.max(2.2, .0195 * k), li: Math.max(1.4, .0125 * k), sun: o.sunlit ?? 1, ink: INK };
}
// a jaw that drops: the outline from the mouth down follows the open mouth
const jawed = (h, S, d) => S.map(([x, y], i) => [x - (h.a > 50 && i > 7 && i < 11 ? d * .1 : 0), y + (i >= 7 && i <= 12 ? d * [.25, .7, .95, 1, .85, .35][i - 7] : 0)]);
function mouthOf(h) {
  const { o, X } = h, m = mixM(X.m), talk = clamp(o.talk ?? 0), M = o.mouth; let w = X.mw, tw = X.tw, set = 0;
  if (M) { const q = typeof M === "string" ? { name: M, u: 1 } : M, to = q.from ? mixM({ [q.from]: 1 - q.u, [q.to]: q.u }) : MOUTH[q.name]; set = q.from ? 1 : clamp(q.u ?? 1); if (!to) throw new Error(`tunda-heads: no mouth ${q.name}`); for (const p in m) m[p] = lerp(m[p], to[p], set); w = lerp(w, 1, set); tw *= 1 - set; }
  if (talk > 0) { const g = talk * (1 - set); m.b += .075 * g; m.a -= .016 * g; m.w *= 1 - .16 * g; m.ea = lerp(m.ea, 1.3, g * .7); m.eb = lerp(m.eb, 1, g * .7); m.tg = Math.max(m.tg, .5 * g); }
  return { ...m, w: m.w * w, tw, open: Math.max(0, m.b - m.a) };
}
const skinOf = (h, m) => jawed(h, h.K(h.G.skin), clamp((m.open - .06) * .32 + h.X.jaw * .02, -.01, .07));

function eye(h, side) {   // side -1 near, 1 far
  const { G, X, k, lw, li, C, ink, blink } = h, [cx, cy, w, hh, tilt] = h.K(side < 0 ? G.eyeN : G.eyeF); { const S = h.K(G.skin); if (w < .055 || h.a > 112 || (side > 0 && h.a > 40 && cx - w * .22 > lerp(S[2][0], S[3][0], .7))) return { s: "", under: "" }; }
  const prof = sm(50, 88, h.a), dir = side < 0 ? 1 : -1, ta = tilt * D2R * dir, ct = Math.cos(ta), st = Math.sin(ta), op = X.open * (1 - blink), hp = X.happy, H = hh * (1 + .12 * Math.max(0, X.open - 1)), drop = lerp(0, .16, clamp(1 - op) * (1 - hp));
  const T = ([u, v]) => { const x = u * w * dir, y = v * H; return h.P([cx + x * ct - y * st, cy + x * st + y * ct], .9); };
  const shut = (u) => .22 + .2 * (1 - 4 * u * u), arc = (u) => .22 - .62 * (1 - 4 * u * u), oh = Math.max(0, 1 - hp * 1.25) * op;
  const Lo = G.L.map(([u, v]) => [u, lerp(v - X.low * .3 * (1 - 2 * Math.abs(u)), lerp(shut(u), arc(u), hp), clamp(1 - oh * 1.02))]), low = (u) => { let i = 0; while (i < Lo.length - 2 && u > Lo[i + 1][0]) i++; return lerp(Lo[i][1], Lo[i + 1][1], clamp((u - Lo[i][0]) / (Lo[i + 1][0] - Lo[i][0]))); };
  const Up = G.U.map(([u, v], i) => { if (i === 0 || i === 6) return [u, lerp(v, lerp(shut(u), arc(u), hp), 1 - clamp(oh))]; const c = lerp(shut(u), arc(u), hp); return [u, oh > 1 ? v * (1 + (oh - 1) * .75) : lerp(c, v, oh)]; });
  let s = ""; const U = Up.map(T), L = Lo.map(T), D = curve([...U, ...L.slice(1, -1).reverse()], [0, 6]);
  // the lid above the eye (skin fold) and the eye itself
  if (h.fine && G.wing && oh > .35 && hp < .3) s += brush([[-.4, -.5], [-.16, -.76], [.12, -.78], [.36, -.56]].map(([u, v]) => T([u, v * lerp(.6, 1, clamp(oh))])), [.1, 1, .8, .1].map((v) => v * li * .8), C.skin.d, .55);
  if (oh > .06) {
    const rx = G.iris * X.iris * lerp(1, .62, prof), ry = G.iris * X.iris * 1.04, mx = Math.max(.01, w / 2 - rx * 1.12), my = Math.max(.012, H / 2 - ry * .5);
    const ix = cx + lerp(0, .3 * w, prof) + (h.look[0]) * mx * lerp(1, .5, prof), iy = cy + .004 + h.look[1] * my + (1 - clamp(oh)) * H * .1, [x, y] = h.P([ix, iy], .9), q = h.roll * D2R;
    let i0 = fillP(D, E.eye) + (h.small ? "" : fillP(curve([...U, ...Up.slice().reverse().map(([u, v]) => T([u, v + .17]))], [0, 6, 7, 13]), "#d8c0b4", .75));
    i0 += oval(x, y, rx * k, ry * k, "#1a0c0c") + (h.small ? "" : fillP(curve([[-.78, .12], [-.3, .42], [.3, .42], [.78, .12], [.62, .6], [0, .88], [-.62, .6]].map(([p, r]) => [x + p * rx * k, y + r * ry * k]), [0, 3]), "#6a3a1c")) + (h.big ? [0, 1, 2, 3, 4].map((i) => line(`M${R1(x + (i - 2) * .24 * rx * k)},${R1(y + .45 * ry * k)}L${R1(x + (i - 2) * .3 * rx * k)},${R1(y + (.8 - .08 * Math.abs(i - 2)) * ry * k)}`, .008 * k, "#9a5c2c")).join("") : "");
    i0 += oval(x - rx * .3 * k, y - ry * .36 * k, rx * .27 * k, ry * .27 * k, E.glint) + (h.fine ? oval(x + rx * .36 * k, y + ry * .34 * k, rx * .12 * k, ry * .12 * k, E.glint, .8) : "");
    s += clip(D, i0) + line(curve(L, [], false), li * (G.wing ? .8 : 1.05), ink);
  }
  const W = G.lash * k * lerp(1, 1.12, clamp(1 - oh)), out = T([-.5 - .1 * G.wing, Up[0][1] - .1 * G.wing * (1 - hp)]);
  s += brush([...(G.wing ? [out] : []), ...U], (G.wing ? [.08] : []).concat([.55, .85, 1, 1, .95, .7, .35]).map((v) => v * W), ink);
  if (h.big && G.wing && who_(h)) for (const [u, v, l] of [[-.47, -.14, 1], [-.38, -.31, .9], [-.27, -.42, .75]]) { const e = Up[1][1] / (G.U[1][1] || 1), p = [u, lerp(shut(u), v, clamp(oh))]; s += brush([T(p), T([p[0] - .055 * l, p[1] - .1 * l * e]), T([p[0] - .12 * l, p[1] - .15 * l * e])], [.55, .45, .1].map((v2) => v2 * W), ink); }
  if (X.tear > .02) s += tear(h, T, side, low);
  return { s, eye: h.P([cx, cy], .9) };
}
const who_ = (h) => h.who === "mama";
function tear(h, T, side, low) {   // water on the lower lid, then a drop that runs down the cheek
  const { X, k, li, t, seed } = h, z = X.tear, C = "#e4f4fa"; let s = brush([[-.3, low(-.3)], [0, low(0) - .03], [.3, low(.3)]].map(T), [.1, 1, .1].map((v) => v * .03 * k * Math.min(1, z * 1.6)), C, .95); if (z < .5) return s;
  const g = clamp((z - .45) / .35), p = ((t / 2.6 + (side > 0 ? .45 : 0) + seed * .13) % 1 + 1) % 1, u = p * p * .5 + p * .5, y0 = low(-.12), at = (q) => T([-.12 - .1 * Math.sin(q * 2.2), y0 + .1 + q * (h.G.wing > .9 ? 2.3 : 1.25)]), r = .02 * k * g * sm(0, .14, p) * (1 - sm(.9, 1, p));
  s += brush([0, .3, .65, 1].map((q) => at(q * u)), [.1, .7, .9, .8].map((v) => v * .018 * k * g), C, .6 * (1 - sm(.92, 1, p))); if (r < .8) return s; const [x, y] = at(u);
  return s + `<path d="M${R1(x)},${R1(y - r * 2)}C${R1(x + r * .5)},${R1(y - r)} ${R1(x + r)},${R1(y - r * .5)} ${R1(x + r)},${R1(y + r * .1)}A${R1(r)},${R1(r)} 0 0 1 ${R1(x - r)},${R1(y + r * .1)}C${R1(x - r)},${R1(y - r * .5)} ${R1(x - r * .5)},${R1(y - r)} ${R1(x)},${R1(y - r * 2)}Z" fill="${C}" stroke="#6a98b4" stroke-width="${R1(li * .55)}"/>` + oval(x - r * .3, y - r * .1, r * .24, r * .34, "#ffffff");
}
function brow(h, side) {
  const { G, X, k } = h, [cx, cy, w] = h.K(side < 0 ? G.eyeN : G.eyeF); if (w < (side > 0 ? .1 : .055) || h.a > 104) return ""; const b = G.brow, f = Math.min(1, w / G.eyeN[0][2] * lerp(1, 1.35, sm(50, 90, h.a))), dir = side < 0 ? 1 : -1, by = h.K(b.by), bx = h.K(b.bx) * dir, bd = h.blink * .01, sk = X.sk * .03 * (side < 0 ? 1 : -.5);
  const p = ([x, y], l) => h.P([cx + bx + dir * x * f, cy + by + y - l - sk + bd], .8), o = p(b.o, X.bo), m = p(b.m, X.bm), i = p(b.i, X.bi), qd = (A, B, D, u) => A * (1 - u) * (1 - 2 * u) + B * 4 * u * (1 - u) + D * u * (2 * u - 1), g = (u) => p([qd(b.o[0], b.m[0], b.i[0], u), qd(b.o[1], b.m[1], b.i[1], u)], qd(X.bo, X.bm, X.bi, u)), om = g(.25), mi = g(.75);
  const lineB = brush([o, om, m, mi, i], [.22, .72, 1, 1.02, .72].map((v) => v * b.w * k), h.who === "abuela" ? mix(h.C.skin.d, INK, .45) : h.who === "godfather" ? mix(h.C.hair.d, INK, .25) : h.ink); return side > 0 && h.a > 42 ? clip(curve(h.K(G.skin).map((q) => h.P(q))), lineB) : lineB;
}
function noseOf(h) { const { G, k, a, C } = h; if (a > 112) return ""; const N = [...G.nose, G.nose[2], G.nose[2]], pf = sm(45, 85, a), p = h.K(N).map((q) => h.P(q, 1.05)), col = mix(C.skin.d, INK, .45); return (h.small ? "" : brush([p[1], p[2], p[3]].map(([x, y]) => [x, y + .012 * k]), [.1, 1, .1].map((v) => v * .034 * k * (1 - pf * .7)), C.skin.s, .8)) + brush(p, [.3, .85, 1, .9, .35].map((v) => v * .0165 * k), col, .95) + (h.fine && a < 60 ? brush([[-.012, -.02], [0, .06], [-.004, .11]].map(([x, y]) => { const q = h.K(N)[2]; return h.P([q[0] * .82 + x - .02, q[1] - .13 + y], 1); }), [.1, 1, .1].map((v) => v * .013 * k), C.skin.h, .32) : ""); }
function mouthDraw(h, m) {
  const { k, li, C, a, X } = h; if (a > 112) return { s: "", at: h.P([.36, .28], .9) }; const [cx, cy0, sn, sf] = h.K([...h.G.mouth, h.G.mouth[2], h.G.mouth[2]]), cy = cy0 + X.my, prof = sm(55, 88, a), N = 9, up = [], lo = [], full = who_(h) ? 1 : h.who === "nilo" || h.who === "luz" ? .62 : .75;
  const pt = (u, y) => { const x = u * m.w * (u < 0 ? sn : sf); return [cx + x - prof * Math.max(0, y) * .12, cy + y - m.tw * .042 * Math.max(0, -u) ** 1.6]; };
  for (let i = 0; i < N; i++) { const th = (i / (N - 1) - .5) * Math.PI, u = Math.sin(th), c = Math.cos(th), fa = c ** m.ea, fb = c ** m.eb, dip = m.open > .01 ? .1 * Math.exp(-u * u * 22) * Math.min(.05, m.open) : 0; up.push(pt(u, lerp(m.c, m.a + dip, fa))); lo.push(pt(u, lerp(m.c, m.b, fb))); }
  const Q = (p) => h.P(p, 1), ink2 = mix(C.skin.d, INK, .5), lipU = mix(C.skin.s, "#a03830", who_(h) ? .5 : .38), lipL = mix(C.skin.f, "#c8483c", who_(h) ? .5 : .36); let s = "";
  // full lips: a darker upper and a lighter, warmer lower one, cut round the mouth line
  const lt = .036 * full, push = 1 + .55 * m.lip, wr = Math.min(1, m.w / .1), U2 = up.map(([x, y], i) => { const u = i / (N - 1) * 2 - 1, b = Math.max(0, 1 - Math.abs(u) ** 2.2), cup = 1 - .3 * Math.exp(-u * u * 30); return [x + u * .014 * m.lip, y - lt * .82 * b * cup * push * wr - .012 * Math.max(0, m.lip) * full]; }), L2 = lo.map(([x, y], i) => { const u = i / (N - 1) * 2 - 1, b = Math.max(0, 1 - Math.abs(u) ** 2); return [x + u * .014 * m.lip, y + lt * 1.25 * b * push * wr + .01 * Math.max(0, m.lip) * full]; });
  if (!h.small || m.open > .02) { const g = who_(h) ? (m.open > .02 ? .8 : .42) : .6; s += fillP(curve([...U2, ...up.slice().reverse()].map(Q), [0, 8, 9, 17]), lipU, g) + fillP(curve([...lo, ...L2.slice().reverse()].map(Q), [0, 8, 9, 17]), lipL, g); }
  if (h.fine && who_(h)) s += brush([3, 4, 5].map((i) => Q([lerp(lo[i][0], L2[i][0], .5) - .012, lerp(lo[i][1], L2[i][1], .55)])), [.1, 1, .1].map((v) => v * .011 * k), C.skin.h, .7);
  if (m.open > .008) { const round = m.ea < 1.25 && m.eb < 1.25, D = curve([...up, ...lo.slice(1, -1).reverse()].map(Q), round ? [] : [0, 8]); const [tx, ty] = Q([cx + (sf - sn) * m.w * .25, cy + m.b + .012]);
    s += fillP(D, "#3a1016") + (m.tg > .05 ? clip(D, fillP(blob(tx, ty, m.w * .74 * (sn + sf) / 2 * k, m.open * .42 * m.tg * k, 4, .04), "#d8504c") + (h.small ? "" : fillP(blob(tx - .01 * k, ty - .004 * k, m.w * .4 * (sn + sf) / 2 * k, m.open * .22 * m.tg * k, 5, .05), "#f07868", .7))) : "") + line(D, li * 1.15, ink2); }
  else s += brush(up.map(Q), [.35, .7, .95, 1, 1, 1, .95, .7, .35].map((v) => v * .0195 * k), ink2);
  // the little dimple at the corner of a smile
  const g = clamp((-m.c - .012) * 45 - m.lip); if (g > .05 && !h.small && !who_(h)) for (const i of [0, 8]) { if (i && a > 45) continue; const c = up[i], d = i ? 1 : -1; s += brush([[c[0] + d * .004, c[1] - .018], [c[0] + d * .013, c[1] - .002], [c[0] + d * .012, c[1] + .016]].map(Q), [.1, 1, .1].map((v) => v * .012 * k * g * (who_(h) ? .7 : 1)), ink2); }
  if (!who_(h) && h.fine && m.open < .01) s += brush([-.35, 0, .35].map((u) => Q([cx + u * m.w * .7, cy + m.b + .055 + .008 * (1 - u * u)])), [.1, 1, .1].map((v) => v * .01 * k), C.skin.d, .5);
  return { s, at: Q([cx, cy + (m.a + m.b) / 2]) };
}
function ear(h, key) { const { G, C, k, lw, li, s } = h, [x, y, z] = h.K(G[key]); if (z < .25 || (key === "earF" && h.a > 90 && h.a < 158)) return ""; const r = G.earR * z, far = key === "earF" ? -1 : 1, T = ([u, v]) => h.P([x + u * r * far, y + v * r]), D = curve([[.75, -.62], [.2, -1.05], [-.5, -.95], [-.95, -.35], [-.88, .35], [-.45, .95], [.1, 1.1], [.7, .7]].map(T)); return fillP(D, C.skin.f) + (h.small || h.a > 112 ? "" : fillP(curve([[-.5, -.3], [-.1, -.55], [.35, -.35], [.25, .35], [-.05, .5], [-.3, .15]].map(T)), C.skin.s, .75) + brush([[.2, -.62], [-.32, -.55], [-.52, -.05], [-.25, .3], [.02, .12]].map(T), [.2, .9, 1, .8, .2].map((v) => v * li), mix(C.skin.d, INK, .4))) + line(D, lw * .95, INK); }
function lag(h, d) { const { o, t } = h; if (!o.past) return { x: 0, r: 0 }; const f = (q) => ({ x: o.x, y: o.y, roll: h.roll, yaw: h.yaw, ...o.past(q) }), a = f(t - d), b = f(t - 2 * d); return { x: (1.3 * a.x - .3 * b.x - o.x) / h.k + (1.3 * a.yaw - .3 * b.yaw - h.yaw) * .004, r: (1.3 * a.roll - .3 * b.roll - h.roll) }; }
function hoop(h, key) {   // hangs straight down whatever the head does
  const { G, C, k, lw, t, seed } = h; if (!G[key]) return ["", null]; const near = key === "hoopN", q = h.K([...G[key], ...Array(5 - G[key].length).fill(G[key].at(-1))]), hide = near ? 0 : sm(48, 62, h.a) * (1 - sm(150, 165, h.a)); if (hide > .5) return ["", null];
  const top = h.P([q[0], q[1] - .075]), L = lag(h, .16), sw = Math.sin(t * 1.9 + seed + (near ? 0 : 1.4)) * 2.2 + clamp(L.x * 60 - L.r * .7, -26, 26), R = .086 * k, wx = lerp(.82, 1, sm(20, 80, h.a) * (near ? 1 : 0)) * (h.who === "abuela" ? .85 : 1), a = sw * D2R, c = Math.cos(a), z = Math.sin(a), T = (x, y) => [top[0] + x * c * wx + y * z * -1, top[1] + x * z * wx + y * c], E1 = (r, yy, n = 10) => Array.from({ length: n }, (_, i) => T(Math.cos(i / n * 6.283) * r, R + yy + Math.sin(i / n * 6.283) * r));
  const O = curve(E1(R, 0)), I = curve(E1(R * .46, -R * .26)), D = O + I; return [`<path d="${D}" fill="${C.gold.f}" fill-rule="evenodd"/>` + (h.small ? "" : brush([-2.6, -2.95, -3.35, -3.8].map((e) => T(Math.cos(-e) * R * .78, R * .96 + Math.sin(-e) * R * .8)), [.1, 1, .9, .1].map((v) => v * R * .24), C.gold.h) + brush([.1, .7, 1.3, 1.9].map((e) => T(Math.cos(e) * R * .82, R * .97 + Math.sin(e) * R * .84)), [.1, 1, .9, .1].map((v) => v * R * .2), C.gold.s)) + `<path d="${D}" fill="none" stroke="${INK}" stroke-width="${R1(lw * .85)}"/>`, T(0, 2 * R)];
}
// the skin with its tones: D = the outline, S = keyed points, forehead = d of the shade under hair or cloth
function skinDraw(h, D, S, hairline) {
  const { C, k, a, X, sun } = h; let z = "";
  if (hairline) z += hairline;
  if (a < 112 && !h.small) { const b = h.K([...h.G.blush, h.G.blush[2], h.G.blush[2]]), n = h.P([b[0], b[1]], .85), f = h.P([b[2], b[3]], .85), sf = 1 - .75 * sm(15, 45, a), blushOp = who_(h) ? .16 : h.who === "nilo" || h.who === "luz" ? .22 : .14;
    z += fillP(blob(...n, .088 * k, .058 * k, 3, .06), "#d85c34", blushOp) + (a < 58 ? fillP(blob(...f, .088 * k * sf, .058 * k, 5, .06), "#d85c34", blushOp) : "");
    if (sun > 0) { const c = h.P([b[0] - .015, b[1] - .052], .85), l = h.s > 0 ? n : f; z += fillP(blob(...c, .042 * k, .013 * k, 7, .12), C.skin.h, .45 * sun); } }
  return z;
}
function finish(h, at, extra = {}) {
  const { o, k, roll, a, G, who } = h, P = h.P, e1 = P(h.K(G.eyeN).slice(0, 2), .9), e2 = P(h.K(G.eyeF).slice(0, 2), .9), L = e1[0] <= e2[0] ? [e1, e2] : [e2, e1], nt = P([keyed([0, -.03, -.06, -.02, 0], a), .4]), nb = P([keyed([0, -.03, -.08, -.02, 0], a), .8]);
  const r = { crown: P([0, -.6]), chin: P(h.K(G.skin)[10]), eyeL: L[0], eyeR: L[1], nape: P([keyed([0, -.3, -.36, -.2, 0], a), .36]), neckTop: nt, ear: P(h.K(G.ear).slice(0, 2)), hoops: [], ...at, ...extra };
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .86 * k, jaw: nt, neckTop: nt, neckBase: nb, k: 1, view: a < 60 ? "front" : a < 115 ? "side" : "back", hidden: true }); return r;
}
// one jaw line, thicker underneath: the outline that swells
const swell = (h, S, from = 7, to = 12) => brush(S.slice(from, to + 1).map((p) => h.P(p)), S.slice(from, to + 1).map((_, i, q) => h.lw * lerp(.5, 1.35, Math.sin(i / (q.length - 1) * Math.PI))), INK);

// ---------- Mama / La Tunda ----------
export function mamaHead(o) {
  const h = head(o, MAMA, "mama"), { C, k, a, lw, li, G, X } = h, m = mouthOf(h), S = skinOf(h, m), D = curve(S.map((p) => h.P(p)), a > 60 && a < 115 ? [4, 7] : []), back = a > 125;
  const W = {}, wd = {}; for (const key of ["A", "B", "C", "D"]) { W[key] = wrapAt(key, h.yaw).map(([x, y]) => [x, y + (y < -.35 ? -h.sp * .03 : 0)]); wd[key] = curve(W[key].map((p) => h.Ps(p)), key === "D" && !back ? [0, 5] : key === "C" ? [0] : []); }
  const cloth = (key) => { const d = wd[key], c = CARRY[key]; let i = ""; const at = (w) => h.Ps(onPoly(w, W[key]));
    if (h.big) for (let q = 0; q < 9; q++) { const f = c.folds[q % c.folds.length], g = (q - 4) * .018, p = f.map((w) => { const z = onPoly(w, W[key]); return h.Ps([z[0] + g * .5, z[1] + g]); }); i += line(curve(p, [], false), .0025 * k, C.wrap.s, .55); }
    const keep = c.dots.length * Math.min(1, area(W[key]) / c.area * 1.25);
    c.dots.forEach((w, q) => { const [x, y] = at(w), z = clamp(keep - q * (key === "D" ? 1 : 0)), r = z * (.0215 + .006 * hash(q * 3.1 + key.charCodeAt(0))) * k; if (z < .1) return; i += h.small ? oval(x, y, r, r, C.wrapDot.f) : fillP(blob(x, y, r, r * 1.06, q + 2, .1, 7), C.wrapDot.f); });
    if (h.sun > 0 && !h.small && key !== "A") { const p = onPoly(c.folds[0][1], W[key]), z = h.Ps([p[0] - .05, p[1] - .055]); i += fillP(blob(...z, .062 * k, .03 * k, 9, .14), E.sun, .34 * h.sun); }
    for (const f of c.folds) { const p = f.map(at), n = p.length; i += (h.small ? "" : brush(p.map(([x, y]) => [x + .006 * k, y + .015 * k]), p.map((_, j) => .03 * k * Math.sin((j + .5) / n * Math.PI)), C.wrap.s, .8)) + brush(p, p.map((_, j) => lw * [.35, .85, .95, .6, .4, .15][Math.min(5, Math.round(j / (n - 1) * 5))]), mix(C.wrap.d, INK, .62)); }
    return shape(d, { f: C.wrap.f, s: C.wrap.s, sa: .75, dx: -.05 * k, dy: -.045 * k, h: h.small ? null : C.wrap.h, hw: .02 * k, inner: i, lw }); };
  const order = back ? ["B", "D", "A", "C"] : ["A", "B", "D", "C"], wrap = order.map(cloth).join("");
  if (back) { const [hn] = hoop(h, "hoopN"), [hf] = hoop(h, "hoopF"), sd = fillP(D, C.skin.s) + line(D, lw, INK); return { back: "", front: sd + ear(h, "ear") + ear(h, "earF") + hn + hf + wrap, at: finish(h, { crown: h.Ps(W.B[3]), mouth: h.P([0, .28]), curls: h.Ps([0, -.5]) }) }; }
  // the shade the cloth throws on the forehead: the wrap's lower edges once more, moved down
  const sh = [["D", 0, 5], ["C", 11, 13]].map(([key]) => fillP(curve(W[key].map(([x, y]) => h.Ps([x + .012, y + .034]))), C.skin.d, .5)).join("");
  let face = "";
  const en = eye(h, -1), ef = eye(h, 1), M = mouthDraw(h, m);
  // two small hairs escape at the near temple (key I1)
  const nt = h.yaw < 0 ? [W.D[4], W.D[3]] : [W.C[13], W.C[12]], tp = (u, y) => h.Ps([lerp(nt[0][0], nt[1][0], u), lerp(nt[0][1], nt[1][1], u) + y]);
  const wisp = h.small || a > 100 ? "" : fillP(curve([tp(.05, -.03), tp(.28, -.03), tp(.6, -.03), tp(.34, .055), tp(.2, .1)], [0, 2, 4]), C.hair.f);
  const smile = X.lines > .05 && a < 60 ? laughLines(h, X.lines * .7) : "";
  face += shape(D, { f: C.skin.f, s: C.skin.s, sa: .6, dx: -.045 * k, dy: -.03 * k, inner: skinDraw(h, D, S, sh) + en.s + ef.s, lw: lw * .92 }) + smile + noseOf(h) + M.s + brow(h, -1) + brow(h, 1) + swell(h, S);
  const [hn, h1] = hoop(h, "hoopN"), [hf, h2] = hoop(h, "hoopF");
  return { back: "", front: hf + ear(h, "earF") + (a < 60 ? ear(h, "ear") : "") + face + (a >= 60 ? ear(h, "ear") : "") + wisp + wrap + hn, at: finish(h, { crown: h.Ps(W.B[3]), mouth: M.at, curls: h.Ps([0, -.55]), hoops: [h1, h2].filter(Boolean) }) };
}
function laughLines(h, u) { const { C, k } = h, c = mix(C.skin.d, INK, .25), [cx, cy, sn, sf] = h.K([...h.G.mouth, h.G.mouth[2], h.G.mouth[2]]); let s = ""; for (const d of [-1, 1]) { const f = d < 0 ? sn : sf, e = h.K(d < 0 ? h.G.eyeN : h.G.eyeF); s += brush([[.165, -.13], [.2, -.07], [.205, -.005]].map(([x, y]) => h.P([cx + d * x * f, cy + y], 1)), [.1, 1, .1].map((v) => v * .013 * k * u), c, .85); if (h.a < 45 || d < 0) for (const j of [0, 1]) s += brush([[.56, .02 + j * .05], [.64, .015 + j * .075], [.7, j * .1]].map(([x, y]) => h.P([e[0] + d * x * e[2], e[1] + y], .9)), [.1, 1, .1].map((v) => v * .01 * k * u), c, .7); } return s; }

// ---------- heads with curls: Nilo, Luz, Abuela, the godfather ----------
const p3 = (h, [x, y, z]) => { const q = h.a * D2R, c = Math.cos(q), s = Math.sin(q); return [x * c + z * s, y, z * c - x * s]; };
function curlMarks(h, R, ry, n, col, op = 1, sc = 1) {   // the little light arcs on the curls, on a ball that turns with the head
  if (h.k < 100) return ""; const g = [[], [], []]; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 1.7, ph = i * 2.39996 + h.seed * 0, r = Math.sqrt(Math.max(0, 1 - y * y)), p = p3(h, [Math.cos(ph) * r * R, -y * ry - .06, Math.sin(ph) * r * R - .05]), v = p[2] / R; if (v < .12) continue; const q = v > .42 ? 2 : v > .26 ? 1 : 0, w = .045 * sc * (.8 + .5 * hash(i * 1.7)), e = hash(i * 4.3) * 1.6 - 2.6, T = (u) => h.P([p[0] * 1.04 + Math.cos(e + u) * w, p[1] + Math.sin(e + u) * w]), A = T(-1.1), B = T(1.1), rr = w * h.k * 1.02; g[q].push(`M${R1(A[0])},${R1(A[1])}A${R1(rr)},${R1(rr)} 0 0 ${h.s > 0 ? 1 : 0} ${R1(B[0])},${R1(B[1])}`); }
  return g.map((d, i) => (d.length ? line(d.join(""), .016 * h.k * sc, col, op * [.4, .7, 1][i]) : "")).join("");
}
function curly(o, G, who, extra = {}) {
  const h = head(o, G, who, extra.max), { C, k, a, lw, li, X } = h, m = mouthOf(h); let S = skinOf(h, m); const L = h.K(G.line);
  if (X.cheek > .01 && a < 112) { const c = o.chew ?? 0, w = Math.sin(c * Math.PI * 2) * .5 + .5, b = X.cheek * (.026 + .02 * w), dy = (1 - Math.cos(c * Math.PI * 2)) * .008; S = S.map(([x, y], i) => [x + (i >= 4 && i <= 8 && a < 60 ? b * [.12, .55, 1, .95, .5][i - 4] : 0), y + (i >= 8 && i <= 12 ? dy : 0)]); h.X = { ...X, my: X.my + dy * .9 - .004 }; h.chewW = w; }
  const Lp = L.map((p) => h.P(p)), jaw = S.slice(2, 14).map((p, i) => { const y = L[8][1] + .03 * (i + 1); return i < 2 && p[1] < y ? h.P([Math.max(p[0], lerp(L[8][0], S[4][0], .3 * (i + 1))), y]) : h.P(p); }), sweepIn = h.s > 0 ? 0 : 1;
  // face = jaw line + hairline in one shape, as the keys cut it
  const jawD = curve([Lp[8], ...jaw, Lp[0]], a > 60 && a < 115 ? [3, 6] : [], false), D = jawD + (G.lineN ? scallop(Lp, false, G.lineN, sweepIn, false, .6, .2) : curve(Lp, a < 60 ? [4] : [], false).replace(/^M[^C]+/, "")) + "Z";
  const cp = h.K(G.cap).map((p) => h.P(p)), sweepOut = h.s > 0 ? 0 : 1, capD = G.capN ? scallop(cp, true, G.capN, sweepOut, true, .56, .16) + "Z" : curve(cp), white = who === "abuela";
  const marks = curlMarks(h, G.capN ? .5 : .43, G.capN ? .5 : .43, white ? 44 : who === "luz" ? 0 : 46, white ? C.hair.s : mix(C.hair.h, "#fff0e8", .14), white ? 1 : .85, white ? 1.05 : 1);
  let hair = shape(capD, { f: C.hair.f, s: C.hair.s, sa: white ? .8 : .7, dx: -.05 * k, dy: -.045 * k, inner: marks + (extra.inCap ? extra.inCap(h) : ""), lw });
  const shadeL = curve(L.map(([x, y]) => h.P([x, y - .04])).concat(L.slice().reverse().map(([x, y]) => h.P([x * .96 + .008, y + .036]))), [0, 8, 9, 17]);
  let face = "";
  const en = eye(h, -1), ef = eye(h, 1), M = mouthDraw(h, m);
  const inner = shape(D, { f: C.skin.f, s: C.skin.s, sa: .6, dx: -.045 * k, dy: -.03 * k, inner: skinDraw(h, D, S, a < 150 ? fillP(shadeL, C.skin.s, .7) : "") + en.s + ef.s, lw: lw * .95 }) + (X.lines > .05 && a < 60 ? laughLines(h, X.lines) : "") + noseOf(h) + (extra.beard ? extra.beard(h, S, D, m) : "") + M.s + brow(h, -1) + brow(h, 1) + (h.chewW !== undefined && a < 60 ? brush([[-.13, -.03], [-.165, .02], [-.14, .075]].map(([x, y]) => { const q = h.K([...G.mouth, G.mouth[2], G.mouth[2]]); return h.P([q[0] + x - .03 * h.chewW, q[1] + y], 1); }), [.1, 1, .1].map((v) => v * .015 * k * X.cheek), mix(C.skin.d, INK, .2), .8) : "");
  face += inner + swell(h, S);
  const [hn, h1] = hoop(h, "hoopN"), [hf, h2] = hoop(h, "hoopF"), ears = ear(h, "earF") + (a < 60 ? "" : "");
  const over = extra.over ? extra.over(h) : { back: "", front: "" };
  const at = finish(h, { crown: h.P([0, -.61]), mouth: M.at, curls: h.P([keyed([0, -.1, -.1, 0, 0], a), -.56]), hoops: [h1, h2].filter(Boolean) }, over.at);
  return { back: "", front: (over.back ?? "") + hair + hf + ears + face + ear(h, "ear") + hn + over.front, at };
}
export const niloHead = (o) => curly(o, NILO, "nilo");
export function luzHead(o) {
  // two puffs: balls on the skull; the row of beads is the front half of a real ring, so it turns with her and never jumps
  const puffs = (h) => { const { C, k, lw, li } = h; let back = "", front = ""; const near = p3(h, [-.56, -.58, -.19]), L = lag(h, .13), wob = (sd) => [Math.sin(h.t * 2.1 + sd + h.seed) * .004 + clamp(L.x * .5, -.07, .07) * h.s, Math.sin(h.t * 1.7 + sd * 2) * .003 + clamp(-L.r * .002 * sd * h.s, -.04, .04)];
    const N0 = [-.60, -.62, -.20]; for (const sd of [1, -1]) { const n0 = [N0[0] * -sd, N0[1], N0[2]], ln = Math.hypot(...n0), n = p3(h, n0.map((v) => v / ln)), c = [n[0] * .405, n[1] * .405 - .06, n[2] * .405], w = wob(sd), pc = [n[0] * .67 + w[0], n[1] * .67 - .045 + w[1]], r = .3 * (1 + .1 * n[2]);
      const e1 = [-n[2] * n[0], -n[2] * n[1], 1 - n[2] * n[2]], l1 = Math.hypot(...e1), u = e1.map((v) => v / l1), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], R = .245, on = (q) => [c[0] + R * (Math.cos(q) * u[0] + Math.sin(q) * v[0]), c[1] + R * (Math.cos(q) * u[1] + Math.sin(q) * v[1])];
      const ball = Array.from({ length: 12 }, (_, i) => h.P([pc[0] + Math.cos(i / 12 * 6.2832) * r, pc[1] + Math.sin(i / 12 * 6.2832) * r * .96])), bd = scallop(ball, true, 13, h.s > 0 ? 1 : 0, true, .56, .16) + "Z";
      let p = shape(bd, { f: C.hair.f, s: C.hair.s, sa: .7, dx: -.05 * k, dy: -.045 * k, lw, inner: h.small ? "" : line([[-.5, -.4, .3], [.1, -.55, .9], [.45, -.1, 1.6], [-.15, 0, .2], [-.55, .2, -.3], [.2, .4, .6]].map(([x, y, e]) => { const f = (g) => h.P([pc[0] + x * r * h.s + Math.cos(e + g) * .042, pc[1] + y * r + Math.sin(e + g) * .042]), A = f(-2.6), B = f(-.6), rr = .042 * k; return `M${R1(A[0])},${R1(A[1])}A${R1(rr)},${R1(rr)} 0 0 ${h.s > 0 ? 1 : 0} ${R1(B[0])},${R1(B[1])}`; }).join(""), .016 * k, mix(C.hair.h, "#fff0e8", .14), .9) });
      const pid = uid("f"); back += `<g id="${pid}">${p}</g>`; const Q = Array.from({ length: 9 }, (_, i) => on((i / 8 - .5) * Math.PI * .98)), ends = [Q[0], Q[8]], far = (q) => [q[0] + n[0] * 2, q[1] + n[1] * 2], reg = curve([...Q.map((q) => h.P(q)), h.P(far(ends[1])), h.P(far(ends[0]))], [0, 8, 9, 10]);
      let beads = ""; const nb = 6; for (let i = 0; i < nb; i++) { const g = on(((i + .5) / nb - .5) * Math.PI * .92), nx = on(((i + .6) / nb - .5) * Math.PI * .92), [x, y] = h.P(g), [x2, y2] = h.P(nx), rot = Math.atan2(y2 - y, x2 - x) / D2R, sq = .72 + .28 * Math.cos(((i + .5) / nb - .5) * Math.PI * .92), rx = .054 * k * sq, ry = .047 * k; const hid = sd > 0 && h.a > 50 ? clamp((Math.hypot(g[0] - near[0] * .8, g[1] - near[1] * .8 + .045) / .3 - 1.02) * 7) : 1; if (hid < .3) continue; beads += `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(rot)})">` + oval(0, 0, rx, ry, C.coral.f) + `</g>` + (h.small ? "" : oval(x + .012 * k, y + .016 * k, rx * .6, ry * .5, C.coral.s, .7) + oval(x - .014 * k, y - .016 * k, .013 * k, .011 * k, C.coral.h)) + `<ellipse cx="0" cy="0" rx="${R1(rx)}" ry="${R1(ry)}" fill="none" stroke="${INK}" stroke-width="${R1(lw * .72)}" transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(rot)})"/>`; }
      const vis = n[2] > -.75; front += (n[2] > -.35 ? clip(reg, `<use href="#${pid}"/>`) : "") + (vis ? beads : ""); }
    return { back, front, at: { crown: h.P([0, -.56]), curls: h.P([0, -.5]) } }; };
  const inCap = (h) => { const { C, k, li } = h; if (h.small) return ""; let s = ""; for (const sd of [-1, 1]) for (const j of [0, 1, 2]) { const p = [0, .5, 1].map((u) => { const q = p3(h, [sd * lerp(.06 + j * .02, .34 + j * .035, u), lerp(-.52 + j * .02, -.36 + j * .15, u), lerp(.1 - j * .16, .02 - j * .14, u)]); return [h.P(q), q[2]]; }); if (p[1][1] > -.05) s += brush(p.map((q) => q[0]), [.1, 1, .1].map((v) => v * li), C.hair.h, .8 * clamp((p[1][1] + .05) * 8)); } return s; };
  const over = (h) => { const z = puffs(h), { C, k, a, lw } = h; if (a < 62) { const b = h.K(LUZ.line)[4], t = h.K(LUZ.part), op = 1 - sm(48, 60, a), D = curve([[b[0] - .022, b[1] + .012], [lerp(b[0], t[0], .5) - .012, lerp(b[1], t[1], .5)], [t[0] - .003, t[1] + .015], [lerp(b[0], t[0], .5) + .006, lerp(b[1], t[1], .5)], [b[0] + .022, b[1] + .012]].map((p) => h.P(p)), [0, 2, 4]); z.front = (op > .02 ? `<g opacity="${Math.round(op * 100) / 100}">${fillP(D, C.skin.s)}${line(D.replace("Z", ""), h.li * .6, INK)}</g>` : "") + z.front; } return z; };
  return curly(o, LUZ, "luz", { over, inCap });
}
export const abuelaHead = (o) => curly(o, ABUELA, "abuela", { max: 60 });
export function godfatherHead(o) {
  const beard = (h, S, D, m) => { const { C, k, li } = h, [cx, cy, sn, sf] = h.K([...h.G.mouth, h.G.mouth[2], h.G.mouth[2]]), P = (p) => h.P(p), j = S.slice(5, 14), inner = [[-.27, .12], [-.215, .2], [-.12, .225], [0, .205], [.12, .225], [.215, .2], [.27, .12]].map(([x, y]) => h.P([cx + x * (x < 0 ? sn : sf) * 1.05, y + .01], 1)), B = curve([...j.map(P), ...inner], [0, 8]), out = scallop([...inner], false, 9, h.s > 0 ? 1 : 0, true, .6, .2);
    let s = clip(D, fillP(B, C.hair.f) + fillP(B, C.hair.s, .5, ` transform="translate(${R1(.03 * k)} ${R1(.1 * k)})"`)); if (!h.small) { let d = ""; for (let i = 0; i < 15; i++) { const u = (i % 5) / 4 * 2 - 1, r = Math.floor(i / 5), p = [cx + u * (.23 - r * .045) * (u < 0 ? sn : sf) + (r % 2) * .025, .25 + r * .07 + (1 - Math.abs(u)) * .05 * (r + .4)]; if (Math.abs(u) < .45 && r < 2) continue; const A = h.P([p[0] - .018, p[1]], .8), Z = h.P([p[0] + .018, p[1] + .004], .8); d += `M${R1(A[0])},${R1(A[1])}A${R1(.022 * k)},${R1(.022 * k)} 0 0 0 ${R1(Z[0])},${R1(Z[1])}`; } s += clip(D, line(d, li * .8, C.hair.h, .9)); }
    // moustache over the lip, lip free
    const mu = [[-.185, .038], [-.14, -.032], [-.055, -.072], [0, -.058], [.055, -.072], [.14, -.032], [.185, .038], [.12, .03], [.05, .0], [0, -.012], [-.05, .0], [-.12, .03]].map(([x, y]) => h.P([cx + x * (x < 0 ? sn : sf), cy + y], 1)), Md = curve(mu); return s + clip(D, line(out, li * .9, mix(C.hair.d, INK, .5))) + fillP(Md, C.hair.f) + line(Md, li * .7, mix(C.hair.d, INK, .5)); };
  const over = (h) => { const { C, k, lw, li, a, s } = h, T = ([x, y]) => h.P([x + keyed([0, .05, .08, 0, 0], a), y]), brim = [[-.74, -.24], [-.6, -.37], [-.3, -.44], [0, -.46], [.3, -.44], [.6, -.37], [.74, -.26], [.62, -.17], [.34, -.2], [0, -.235], [-.34, -.19], [-.62, -.13]], Bd = curve(brim.map(T)), crown = [[-.4, -.34], [-.375, -.6], [-.3, -.77], [-.14, -.825], [0, -.785], [.14, -.825], [.3, -.77], [.375, -.6], [.4, -.35], [.2, -.31], [0, -.3], [-.2, -.31]], Cd = curve(crown.map(T), [0, 8]);
    const weave = (d, rows) => { let z = ""; for (const r of rows) z += curve(r.map(T), [], false); return line(z, .008 * k, C.straw.s, .85); };
    let f = shape(Bd, { f: C.straw.f, s: C.straw.s, sa: .8, dx: -.03 * k, dy: -.035 * k, lw, inner: (h.small ? "" : weave(0, [[[-.68, -.24], [-.34, -.34], [0, -.375], [.34, -.345], [.68, -.27]], [[-.66, -.19], [-.34, -.27], [0, -.305], [.34, -.275], [.66, -.22]]]) + line(Array.from({ length: 13 }, (_, i) => { const x = -.66 + i * .11, A = T([x, -.16]), B = T([x * .8, -.44]); return `M${R1(A[0])},${R1(A[1])}L${R1(B[0])},${R1(B[1])}`; }).join(""), .006 * k, C.straw.s, .6)) });
    f += shape(Cd, { f: C.straw.f, s: C.straw.s, sa: .8, dx: -.07 * k, dy: -.03 * k, h: C.straw.h, hw: .022 * k, lw, inner: (h.small ? "" : weave(0, [-.52, -.59, -.66, -.73].map((y) => [[-.42, y + .03], [-.2, y - .01], [0, y - .02], [.2, y - .01], [.42, y + .02]]))) + brush([[-.42, -.4], [-.2, -.375], [0, -.365], [.2, -.375], [.42, -.41]].map(T), [1, 1, 1, 1, 1].map((v) => v * .085 * k), C.straw.d) + brush([[0, -.785], [.01, -.7], [-.01, -.62]].map(T), [1, .8, .1].map((v) => v * .03 * k), C.straw.s) });
    return { back: "", front: f, at: { crown: T([0, -.82]), curls: T([0, -.8]) } }; };
  return curly({ ...o }, { ...GOD, capN: 16, cap: GOD.cap.map((c) => c.map(([x, y]) => [x * .87, y * .9])) }, "godfather", { max: 60, beard, over });
}

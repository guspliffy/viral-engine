// Don't take the cross (Santa Compana): THE BIG CLOSE-UPS: hands, feet, the soup, the swaps. Whole pictures on the plan's anchors (A5, 23 Dec 2026). Truth: key-I1-A-v2, I3-v2, I5-v1 with RESULTS.md's corrections.
// ============================== USAGE ==============================
//   import * as CU from "./folklore/cast/sc-closeups.mjs";      SC.resetIds() and SC.mood() first. All frame px at push 0: put it in the same SP.cam <g> as the place. Every state 0..1, pure; t (s) only feeds breath, tremble, drips. Each returns { svg, at, ... }; light 1 | -1 = from the right | left.
//   OUR SIDE OF THE CUT: the place lies behind; where a face or a body goes between, the picture comes in two parts (named below).
//   7B   cuffScratch({ t, u, grey .75 })        his arm on the table, her hand comes (0-.18), the thumb scrapes three times, the wax flakes off (gone at .9), she takes the thumb away.   at { wax, thumb }
//   7C   postHand({ t, u, away, line: [x0, y, x1] })      her hand with the stump draws line 11 (u; feed the SAME u to kitchen's `drawing`), away: the hand leaves. line default = SP.VIEWS.POST.   at { tip }
//   8,25 soupMove(u) -> { sink, swell, rings, drips }: THE one move for both shots (face y = plan y + sink * plan.sink); 1 s long: cue sink / sink25
//        soupBowl({ who "boy" | "girl", t, swell, rings, drips, soup })  -> { back, front, svg, at }: back -> the face -> front
//   12   pullHands({ t, u, earth 1, chest true })      seen from above: his arms round the earthy cross, the lobes close one after the other, first his right hand (screen left), then the left.   at { cross, handL, handR }
//   17B, 11, 16   chalkFist({ t, u (squeeze), crumb 0..1 (falls), who "girl", at: [x, y] (middle of the fist), k, from, lap, grey, light })      lap true (default at FEED) = her apron and skirt under it
//   17A  spoonFeed({ t, u (0 bowl .. 1 his mouth), bowl, mouth, from (her shoulder), k })      her hand with the full spoon.   at { spoon }
//   24B  fingersWalk({ t, u, ring })      the hand comes (0-.12), two lobes walk three steps through the flour, over the furrow: ends one in, one out. Leaves prints.   at { in, out }
//   24C  feetUnder({ t, dy, mud 1, stir 0..1 })      his clean feet (trouser legs), hers in grey mud to the ankle (skirt hem). dy = the place's sink shift (legs run up to y -80).   at { his, hers }
//   26   armLift({ t, u (out of the bowl), turn 0..1 (the cuff turns the wax to us), thumb 0..1 (his other thumb comes and stops a finger before it), bowl true })   at { wax, wrist }
//   18B  stampFoot({ t, u })      comes down .3, squash, the mud jumps till 1      .splash = the mud in front of it (already in svg)
//   20,21A  grabFoot({ t, press, slide px, to: [knee x, y], hem })      the huge LEFT foot in the circle, mud pushed up at the toes
//           grabHand({ t, u, pull 0..1, from (her shoulder), hisFrom, wax })      u: .0-.42 her arm goes out over the line, .42-.56 stops a finger before the wood and trembles, .56-.72 closes, .78-1 his lobes open one after the other and the hand sinks away. pull = the dead pull at the cross (at most 12 px, arm stretched).
//           -> { back (thumbs), cross, front, svg, at { wrist, grip, shoulder, cross } }
//   21B-D heelFoot({ t, gap px (toes to the line: plan gaps 230, 110, 50), tremble, ridge })      gap may run smoothly; the toes and the mud ridge can NEVER touch lineX.   at { toe, ridge }
//   22   emptyHand({ t, u, grey (of the arm), greyU (pink comes back), at: [x, y], k, from })      the fist opens, one lobe after the other: nothing in it
//   28   reachIn({ t, u, at, k, from })      his open hand from the lower right, palm up, calm
//   29   swap({ t, u, from "girl" | "boy" (who gives), age (of the giver) 0..3, ageTo (of the taker, default the same: a hand that comes back may be older), wax true, x, y, h, k, light, rim })
//        0-.3 the taker's hand comes, .3-.45 lobes over lobes, .42-.78 grey runs into the taker from the fingertips, pink into the giver, .5-.64 the giver's lobes open one by one, .6-.95 the hand leaves, .8-.95 a wax drop falls on the new cuff.
//        u 1 of one swap = u 0 of the next with the other `from` (and age = ageTo): cut on nothing. She always left, he always right; the cross moves < 6 px and gets worn with age.
//   30B  oldHands({ t, u (his hand comes and closes OVER hers), stroke 0..1 (the thumb strokes once and comes back), greyHe 0..1, pinkShe 0..1, x, y, h, k })
//   foot({ x, y (middle of the foot, plan anchor), k (length = .77 k), side 1 (toes right) | -1, grey, mud 0 clean .. 1 to the ankle, press 0..1 (toes dig in), ang, to (knee px), light, owner })   side view   -> { svg, at { toe, heel, ankle, sole } }
//   footFront({ x, y, k, big 1 | -1 (screen side of the big toe), mud, grey, to, wig 0..1 })   seen from the front
import * as SC from "../../legend-sc-look.mjs";
import * as SP from "../../legend-sc-plan.mjs";
import { cross, chalk, waxFall, bowl, spoon, clods } from "../../legend-sc-props.mjs";
import { handAt, boyHand, girlHand, cuff, crossK, rel, poly, sample, tube, lineW, f1, stroke, form, weave, ss, clothOf } from "./sc-hands.mjs";
import { logLeg } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix, hash } = SC, V = SP.VIEWS, D = Math.PI / 180;
export { ss };
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], add = (a, x, y) => [a[0] + x, a[1] + y], aim = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
const back = (u, k = 1.4) => { const v = clamp(u) - 1; return 1 + (k + 1) * v * v * v + k * v * v; };      // arrives with one small overshoot
const fl = (d, col, op = 1) => `<path d="${d}" fill="${col}"${op < 1 ? ` opacity="${op.toFixed(2)}"` : ""}/>`;
const blob = (x, y, rx, ry, N, seed, a = 0.3) => Array.from({ length: N }, (_, i) => { const z = i / N * 6.283, v = 1 - a / 2 + a * hash(seed + i * 3.7); return [x + Math.cos(z) * rx * v, y + Math.sin(z) * ry * v]; });
const ccw = (P) => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s < 0 ? P.slice().reverse() : P; };
// several shapes, one body: one ink round all of them, one hard cel shadow
const uni = (parts, f, s, w, o = {}) => form(parts.map((P) => rel(ccw(P))).join(""), f, s, w, o);
const shake = (t, a, seed = 0) => a * (0.6 * Math.sin(t * 41 + seed) + 0.4 * Math.sin(t * 67 + seed * 2.3)), breath = (t) => Math.sin(t * 1.9);
const tone = (g) => { const s = SC.skinOf(g); return { f: s.f, s: mix(s.s, s.f, 0.12), l: s.l, d: mix(s.s, E.ink, 0.35) }; };
// a hand with its sleeve: the hand's grip on a point, the sleeve on the hand's wrist
const arm = (who, pose, o, c) => { const h = handAt(who, pose, o); return { h, c: cuff({ who, k: o.k, age: o.age, light: o.light, owner: o.owner ?? who, ...c, to: h.at.wrist }) }; };
const drip = (x, y, r, v) => { const q = waxFall({ x, y, r, v }).svg; return q.split(M.waxL).join(M.soupL).split(M.wax).join(M.soup).split(mix(M.waxD, M.wax, 0.15)).join(mix(M.soup, E.ink, 0.3)); };

// ================================================================ FEET. Units of the foot: 1 = its length, 0 = heel, 1 = toe tips, y 0 = the ground.
const mudOf = (g = 0) => ({ f: mix(M.mud, M.stone, 0.42 * g), d: mix(M.mudD, M.stoneD, 0.42 * g), l: mix(M.mudLit, M.stoneLit, 0.42 * g) });
export function foot(o) {
  const k = o.k ?? 600, S = 0.77 * k, side = o.side ?? 1, w = lineW(k) * 1.12, pr = clamp(o.press ?? 0), mu = clamp(o.mud ?? 0), lt = (o.light ?? 1) * side, sk = tone(o.grey ?? 0), a = (o.ang ?? 0) * D * side, c = Math.cos(a), v = Math.sin(a), sy = o.y + 0.16 * k;
  const T = ([x, y, z]) => { const p = (x - 0.5) * S, q = y * S, r = [o.x + side * (p * c - q * v), sy + p * v + q * c]; if (z) r.push(z); return r; };
  const bl = [[0.02, -0.1], [0.0, -0.05], [0.05, 0.012], [0.2, 0.024], [0.38, -0.008], [0.52, 0.02], [0.66, 0.05], [0.8, 0.03], [0.88, -0.05], [0.84, -0.155], [0.72, -0.2 - 0.012 * pr], [0.58, -0.27], [0.48, -0.355], [0.43, -0.46], [0.38, -0.52], [0.12, -0.52], [0.09, -0.4], [0.075, -0.28], [0.03, -0.2]];
  const toe = (r, j, tip, h) => tube(sample([r, [j[0] - 0.012 * pr, j[1] - 0.03 * pr], [tip[0] - 0.025 * pr, tip[1] + 0.028 * pr]].map(T), 3), (u) => S * h * (0.94 + 0.1 * u));
  const TO = [toe([0.7, -0.115], [0.83, -0.125], [0.925, -0.09], 0.072), toe([0.68, -0.05], [0.79, -0.075], [0.885, -0.03], 0.055), toe([0.62, -0.01], [0.71, -0.04], [0.795, 0.005], 0.05), toe([0.54, 0.01], [0.61, -0.015], [0.685, 0.026], 0.044)];
  const an = T([0.255, -0.44]), kn = o.to ?? T([0.36, -1.7]), L = Math.hypot(kn[0] - an[0], kn[1] - an[1]) || 1, ux = (kn[0] - an[0]) / L, uy = (kn[1] - an[1]) / L, calf = S * 0.62, leg = tube(sample([T([0.26, -0.3]), an, [an[0] + ux * L * 0.45 - side * 0.02 * S * uy * -1, an[1] + uy * L * 0.45], kn], 4), (u) => { const d = u * L; return S * (0.128 + 0.062 * ss(0, calf, d) ); }, { tip: false });
  const legP = [leg, bl.map(T)], all = [...legP, ...TO];
  const seam = (r, j, tip, h, z = 1) => stroke([[lerp(j[0], tip[0], 1) + h * 0.9, tip[1] - h * 0.55], [tip[0] - 0.02, tip[1] - h * 1.12], [j[0] - 0.01, j[1] - h * 0.95]].map(([x, y]) => T([x, y])), w * 0.85 * z, { a: 0.05, b: 0.75 });
  let ins = "";
  // the shadow side: behind the leg and along the sole
  ins += fl(rel([[0.0, -0.13], [0.12, -0.16], [0.19, -0.3], [0.17, -0.55], [0.17, -1.2], [-0.2, -1.2], [-0.2, -0.1]].map(T)), sk.s) + fl(rel([[-0.05, -0.05], [0.14, -0.045], [0.32, -0.085], [0.46, -0.075], [0.6, -0.012], [0.74, 0.02], [0.8, 0.1], [0.3, 0.12], [-0.05, 0.1]].map(T)), sk.s);
  ins += stroke([[0.245, -0.36], [0.29, -0.33], [0.285, -0.275]].map(T), w * 0.75, { col: sk.d, a: 0.4, b: 0.5 }) + stroke([[0.13, -0.38], [0.155, -0.3], [0.13, -0.22]].map(T), w * 0.6, { col: sk.d, a: 0.5, b: 0.5 });      // ankle, heel cord
  ins += stroke([[0.44, -0.33], [0.56, -0.235], [0.7, -0.17]].map(T), w * 0.9, { col: sk.l, a: 0.5, b: 0.6 }) + stroke([[0.375, -0.75], [0.37, -0.6], [0.4, -0.48]].map(T), w * 0.8, { col: sk.l, a: 0.5, b: 0.5 }) + stroke([[0.88, -0.128], [0.93, -0.13], [0.965, -0.1]].map(T), w * 0.7, { col: sk.l, a: 0.4, b: 0.5 });
  if (pr > 0.1) ins += [[0.6, -0.2, 0.68, -0.13], [0.52, -0.17, 0.6, -0.09]].map(([x0, y0, x1, y1]) => stroke([T([x0, y0]), T([(x0 + x1) / 2 + 0.01, (y0 + y1) / 2 - 0.012]), T([x1, y1])], w * 0.6 * pr, { col: sk.d, a: 0.5, b: 0.4 })).join("");      // strain
  if (mu > 0.02) { const m = mudOf(o.greyMud ?? 0), hM = 0.06 + 0.42 * mu, top = Array.from({ length: 14 }, (_, i) => { const x = -0.12 + i * 0.1; return [x, lerp(-hM, lerp(0.04, -hM * 0.6, ss(0.25, 1, mu)), ss(0.32, 0.66, x)) + 0.03 * (hash(i * 3.1) - 0.5) - (i % 3 === 1 ? 0.03 : 0)]; });
    ins += fl(rel([...top, [1.3, 0.3], [-0.3, 0.3]].map(T)), m.f) + fl(rel([...top.map(([x, y], i) => [x, (y < 0 ? y * 0.4 : y + 0.02) + 0.012 * (i % 2)]), [1.3, 0.3], [-0.3, 0.3]].map(T)), m.d) + stroke(top.slice(3, 8).map(([x, y]) => T([x, y + 0.02])), w * 0.6, { col: m.l, a: 0.4, b: 0.4 }) + [[0.3, -hM - 0.07, 0.018], [0.52, -hM - 0.03, 0.013], [0.2, -hM - 0.13, 0.012], [0.43, -hM - 0.12, 0.01]].map(([x, y, r], i) => fl(rel(blob(...T([x, y]), r * S, r * S * 0.8, 6, i * 4)), m.f)).join(""); }
  const rim = o.rim ? stroke([[0.86, -0.17], [0.72, -0.21], [0.58, -0.28], [0.47, -0.37], [0.42, -0.5], [0.4, -0.7]].map(T), w * 0.8, { col: o.rim, a: 0.3, b: 0.4 }) : "";
  const s = uni(all, sk.f, sk.s, w, { mv: [S * 0.012 * lt * side, -S * 0.02], inside: ins + rim }) + seam([0.7, -0.115], [0.79, -0.075], [0.885, -0.03], 0.055) + seam(0, [0.71, -0.04], [0.795, 0.005], 0.05) + seam(0, [0.61, -0.015], [0.685, 0.026], 0.044);
  if (o.owner !== null) logLeg({ owner: (o.owner ?? "girl") + (o.lr ?? ".L"), fig: o.owner ?? "girl", hip: [kn[0], kn[1] - L * 0.9], knee: kn, ankle: an, heel: T([0, 0]), toe: T([1, 0]), headH: k * 0.9, fwd: [side, 0], planted: o.planted ?? false, edge: true, creature: false });
  return { svg: s, at: { toe: T([1, -0.03]), heel: T([0.03, 0]), ankle: an, sole: sy, T } };
}
export function footFront(o) {
  const k = o.k ?? 380, S = 0.77 * k, b = o.big ?? 1, w = lineW(k) * 1.1, mu = clamp(o.mud ?? 0), sk = tone(o.grey ?? 0), a = (o.ang ?? 0) * D, c = Math.cos(a), v = Math.sin(a), wg = o.wig ?? 0, sy = o.y + 0.16 * k;
  const T = ([x, y, z]) => { const p = x * b * S, q = y * S, r = [o.x + p * c - q * v, sy + p * v + q * c]; if (z) r.push(z); return r; };
  const an = T([0, -0.5]), kn = o.to ?? T([0, -1.8]), L = Math.hypot(kn[0] - an[0], kn[1] - an[1]) || 1;
  const leg = tube(sample([T([0, -0.36]), an, l2(an, kn, 0.5), kn], 4), (u) => S * (0.122 + 0.075 * ss(0, S * 0.8, u * L)), { tip: false });
  const body = [[-0.115, -0.55], [-0.13, -0.42], [-0.165, -0.3], [-0.235, -0.16], [-0.25, -0.05], [-0.12, 0.0], [0.05, 0.01], [0.17, -0.02], [0.2, -0.13], [0.165, -0.28], [0.135, -0.42], [0.12, -0.55]].map(T);
  const tz = (x, y, h, i) => tube(sample([[x * 0.75, y - 0.13], [x * 0.95, y - 0.07 - 0.03 * wg * Math.sin(i * 1.3 + 1)], [x, y - 0.045 * wg * (0.6 + 0.4 * Math.sin(i * 2))]].map(T), 3), () => S * h), Q = [[0.125, -0.02, 0.083], [-0.012, 0.0, 0.06], [-0.118, -0.018, 0.054], [-0.205, -0.052, 0.048]], toes = Q.map(([x, y, h], i) => tz(x, y, h, i));
  let ins = fl(rel([[-0.3, -0.32], [-0.13, -0.32], [-0.08, -0.6], [-0.07, -1.8], [-0.4, -1.8]].map(T)), sk.s) + stroke([[0.03, -0.42], [0.05, -0.3], [0.09, -0.17]].map(T), w * 1.1, { col: sk.l, a: 0.5, b: 0.6 }) + stroke([[-0.09, -0.47], [-0.115, -0.43], [-0.1, -0.385]].map(T), w * 0.7, { col: sk.d }) + stroke([[0.1, -0.49], [0.118, -0.45], [0.102, -0.4]].map(T), w * 0.7, { col: sk.d }) + stroke([[0.05, -1.3], [0.06, -0.95], [0.04, -0.65]].map(T), w * 0.8, { col: sk.l, a: 0.5, b: 0.5 });
  if (mu > 0.02) { const m = mudOf(o.greyMud ?? 1), hM = 0.06 + 0.54 * mu, top = Array.from({ length: 11 }, (_, i) => [-0.4 + i * 0.08, -hM + 0.05 * (hash(i * 5.3 + b) - 0.5) - (i % 4 === 2 ? 0.05 : 0)]); ins += fl(rel([...top, [0.6, 0.3], [-0.6, 0.3]].map(T)), m.f) + fl(rel([[-0.5, -hM * 0.8], [-0.12, -hM * 0.75], [-0.08, -hM * 0.4], [0.02, -hM * 0.28], [0.2, -0.05], [0.4, 0.2], [-0.5, 0.2]].map(T)), m.d) + stroke([[0.04, -hM * 0.86], [0.06, -hM * 0.6], [0.1, -hM * 0.36]].map(T), w * 1.3, { col: m.l, a: 0.4, b: 0.5 }) + stroke([[0.13, -0.085], [0.17, -0.06], [0.18, -0.02]].map(T), w * 0.9, { col: m.l }) + [[0.04, -hM - 0.1, 0.022], [-0.05, -hM - 0.17, 0.015], [0.09, -hM - 0.24, 0.012]].map(([x, y, r], i) => fl(rel(blob(...T([x, y]), r * S, r * S * 1.2, 6, i * 4)), m.f)).join(""); }
  const cut = (i, j) => { const [x0, y0, h0] = Q[i], [x1, y1, h1] = Q[j], m = (x0 - h0 + x1 + h1) / 2, y = (y0 + y1) / 2; return stroke([[m, y + 0.055], [m, y - 0.02], [m * 0.9, y - 0.115]].map(T), w * 0.9, { a: 0.02, b: 0.8 }); };
  const s = uni([leg, body, ...toes], sk.f, sk.s, w, { mv: [S * 0.02 * (o.light ?? 1), -S * 0.02], inside: ins }) + cut(0, 1) + cut(1, 2) + cut(2, 3);
  if (o.owner !== null) logLeg({ owner: (o.owner ?? "girl") + (o.lr ?? ".L"), fig: o.owner ?? "girl", hip: [kn[0], kn[1] - L], knee: kn, ankle: an, heel: T([0, -0.05]), toe: T([0, 0.03]), headH: k * 0.9, fwd: [0, 0], planted: false, edge: true });
  return { svg: s, at: { ankle: an, sole: sy } };
}
// mud pushed up in front of the toes: lumps that lean forward, wet tops. x0 = at the toes, x1 = never reached, yb = ground
function ridge({ x0, x1, y, h, seed = 3, w = 8 }) {
  const L = x1 - x0; if (h < 4 || L < 8) return ""; const m = mudOf(0), N = 7, top = Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return [x0 + L * u, y - h * Math.sin(3.14 * Math.pow(0.18 + 0.82 * u, 1.1)) * (0.78 + 0.3 * hash(seed + i * 5.1))]; });
  const P = [[x0 - L * 0.35, y - h * 0.2], ...top.slice(0, N - 1), [x1, y + h * 0.05], [x0 + L * 0.6, y + h * 0.2], [x0 - L * 0.4, y + h * 0.22]];
  return form(rel(P), m.f, m.d, w, { mv: [-L * 0.03, -h * 0.13], inside: top.slice(1, 5).map(([a, b], i) => stroke([[a - L * 0.09, b + h * 0.12], [a, b + h * 0.07], [a + L * 0.08, b + h * 0.16]], w * 0.9, { col: m.l, a: 0.4, b: 0.5 }) + stroke([[a + L * 0.07, b + h * 0.1], [a + L * 0.09, b + h * 0.34], [a + L * 0.03, b + h * 0.6]], w * 0.7, { col: mix(m.d, E.ink, 0.5), a: 0.3, b: 0.6 })).join("") }) + clods({ at: [[0.44, 0.2, 0.09], [0.84, 0.12, 0.13]].map(([a, b, r], i) => [x0 + L * a, y - h * b, Math.min(h * r * 1.5, L * r * 0.8)]), seed, w: w * 0.75 }).svg;
}
// a bank of trodden mud along a line of points [x, y]: lumps of uneven size, wet tops, never a plank
function bank(P, h, seed, w) {
  const m = mudOf(0), C = sample(P, 4), n = C.length - 1, H = (i) => h * (0.45 + 0.75 * hash(seed + i * 2.7)) * Math.sin(3.14 * clamp(0.08 + 0.84 * i / n)), top = C.map(([a, b], i) => [a, b - H(i)]), bot = C.map(([a, b], i) => [a + 6 * hash(i + seed), b + h * (0.28 + 0.3 * hash(seed + 9 + i * 3.3))]);
  const lit = top.map((p, i) => i % 3 === 1 && i < n ? stroke([[p[0] - h * 0.42, p[1] + h * 0.24], [p[0], p[1] + h * 0.14], [p[0] + h * 0.4, p[1] + h * 0.28]], w * 0.9, { col: m.l, a: 0.4, b: 0.5 }) : "").join(""), cut = top.map((p, i) => i % 3 === 2 && i < n ? stroke([[p[0] + h * 0.1, p[1] + h * 0.1], [p[0] - h * 0.05, p[1] + h * 0.4], [p[0] + h * 0.14, p[1] + h * 0.66]], w * 0.7, { col: mix(m.d, E.ink, 0.5), a: 0.2, b: 0.7 }) : "").join("");
  return form(rel([...top, ...bot.reverse()]), mix(m.f, m.l, 0.12), m.d, w * 0.85, { mv: [0, -h * 0.22], inside: lit + cut }) + clods({ at: C.filter((_, i) => i % 3 === 0 && i > 0 && i < n).map(([a, b], i) => [a + 10, b - h * 0.1 + h * 0.5 * hash(seed + i), h * (0.16 + 0.14 * hash(seed * 3 + i))]), seed, w: w * 0.7 }).svg;
}
const splash = (x, y, u, n, R, seed, w) => { let s = ""; const m = mudOf(0); if (u <= 0 || u >= 1) return ""; for (let i = 0; i < n; i++) { const a = -3.0 + 2.85 * (i + 0.5) / n + 0.25 * (hash(seed + i) - 0.5), v = R * (0.75 + 0.75 * hash(seed + i * 2.3)), px = x + Math.cos(a) * v * (0.25 + 1.0 * u), py = y + Math.sin(a) * v * 1.9 * u + R * 2.5 * u * u, r = R * (0.028 + 0.05 * hash(seed + i * 4.7)) * (1 - 0.35 * u); if (py > y + R * 0.5) continue; const vx = Math.cos(a) * v, vy = Math.sin(a) * v * 1.9 + R * 5 * u, q = Math.hypot(vx, vy) || 1, st = r * 1.5; s += form(rel([[px + vx / q * r, py + vy / q * r], [px - vy / q * r * 0.8, py + vx / q * r * 0.8], [px - vx / q * (r + st), py - vy / q * (r + st), 1], [px + vy / q * r * 0.8, py - vx / q * r * 0.8]]), i % 3 ? mix(m.f, m.l, 0.6) : m.f, m.d, w * 0.55, { mv: [2, -r * 0.25], inside: r > R * 0.045 ? fl(rel(blob(px + r * 0.2, py - r * 0.3, r * 0.3, r * 0.18, 5, i)), m.l) : "" }); } return s; };

// ================================================================ THE KITCHEN
export function cuffScratch(o = {}) {      // 7B
  const t = o.t ?? 0, u = clamp(o.u ?? 0), P = V.CUFF, [cx, cy, k] = P.cuff, dir = -8, X = [Math.cos(dir * D), Math.sin(dir * D)], wr = [cx + X[0] * 0.175 * k, cy + X[1] * 0.175 * k + breath(t) * 2], g = o.grey ?? 0.75;
  const h = boyHand("rest", { x: wr[0], y: wr[1], k, ang: dir + 5, fdir: dir, grey: g, light: o.light, owner: "boy.R" }), sc = u < 0.22 ? 0 : clamp((u - 0.22) / 0.66);
  const c = cuff({ who: "boy", from: [-190, cy + 250], via: [180, cy + 96], to: h.at.wrist, k, wax: 1, scratched: sc, owner: "boy.R" }), w0 = c.at.wax;
  // three scrapes: slow push to the left, quick back
  const v = clamp((u - 0.18) / 0.7) * 3, n = Math.floor(Math.min(v, 2.999)), q = v - n, sw = u < 0.18 || u > 0.88 ? 0 : q < 0.7 ? ss(0, 0.7, q) : 1 - ss(0.7, 1, q), come = 1 - back(ss(0, 0.18, u), 0.8), go = ss(0.9, 1, u);
  const tip = [w0[0] + 62 - 26 * n * 0.6 - 74 * sw + come * 330 + go * 90, w0[1] + 4 + 10 * sw + come * 360 + go * 80], H = arm("girl", "scratch", { grip: tip, by: "thumb", k: k * 0.88, ang: 214 + 5 * sw, side: 1, fdir: 226, light: o.light, owner: "girl.R" }, { from: [1250, 1960], via: [1010 + come * 60, 1640 + come * 80], owner: "girl.R" });
  return { svg: h.shadow + h.svg + c.svg + H.h.shadow + H.h.svg + H.c.svg, at: { wax: w0, thumb: H.h.at.thumb } };
}
export function postHand(o = {}) {      // 7C
  const L = V.POST.lines, [x0, y, x1] = o.line ?? [L.x, L.y0 + 10 * L.dy, L.x + L.len], u = clamp(o.u ?? 0), aw = ss(0, 1, o.away ?? 0), t = o.t ?? 0, k = o.k ?? 640, tip = [lerp(x0, x1, u) + aw * 210, y + 3 * Math.sin(u * 9) + shake(t, 1.2) * (u > 0 && u < 1 ? 1 : 0) + aw * 150], a = 205;
  const cl = 0.27 * k, ca = (a + 18) * D, cc = [tip[0] - Math.cos(ca) * cl * 0.5, tip[1] - Math.sin(ca) * cl * 0.5], ch = chalk({ x: cc[0], y: cc[1], k, ang: a + 18 }), H = arm("girl", "draw", { grip: [tip[0] - Math.cos(ca) * cl * 0.46, tip[1] - Math.sin(ca) * cl * 0.46], k, ang: a, side: -1, fdir: 222, light: o.light, owner: "girl.R" }, { from: [1210, 2060], via: [1010, 1800], owner: "girl.R" });
  let dust = ""; for (let i = 0; i < 9; i++) { const b = (i + 0.5) / 9; if (u < b) continue; const f = (u - b) * 2.4, p = [lerp(x0, x1, b), y + 8 + 240 * f * f + 10 * hash(i)]; if (f < 1) dust += fl(rel(blob(p[0] + 5 * hash(i * 3), p[1], 4 + 3 * hash(i * 7), 4, 5, i)), M.chalk, 1 - f); }
  return { svg: dust + ch.svg + H.h.svg + H.c.svg, at: { tip } };
}
export const soupMove = (u) => { const v = clamp(u); return { sink: ss(0, 0.74, v) * 0.97 + 0.03 * ss(0.7, 1, v), swell: 0.95 * ss(0.46, 0.7, v) - 0.55 * ss(0.72, 1, v), rings: ss(0.52, 1, v), drips: ss(0.6, 1, v) }; };
export function soupBowl(o = {}) {      // 8, 25
  const who = o.who ?? "boy", P = who === "girl" ? V.SOUPI : V.SOUPB, [x, y, r] = o.at ?? P.bowl; return bowl({ x, y, r, who, soup: o.soup ?? 0.85, swell: o.swell, rings: o.rings, drips: o.drips, t: o.t });
}
export function chalkFist(o = {}) {      // 17B, 11, 16
  const P = V.FEED, k = o.k ?? P.hand[2], c = o.at ?? [P.hand[0], P.hand[1]], who = o.who ?? "girl", u = ss(0, 1, o.u ?? 0), t = o.t ?? 0, a = o.ang ?? 188, g = [c[0] - 0.03 * k, c[1] - 0.015 * k + 0.012 * k * u], cz = [g[0] - 0.012 * k, g[1] - 0.105 * k], w = lineW(k);
  const ch = chalk({ x: cz[0], y: cz[1], k, ang: -84 }), H = arm(who, "fist", { grip: [g[0] + shake(t, 1.8 * u), g[1]], k: k * (1 - 0.02 * u), ang: a + 3 * u, side: -1, fdir: a + 20, grey: o.grey, age: o.age, light: o.light, owner: who + ".L" }, { from: o.from ?? [c[0] + 0.95 * k, c[1] + 0.62 * k], via: [c[0] + 0.72 * k, c[1] + 0.2 * k], owner: who + ".L", grey: o.grey });
  let lap = ""; if (o.lap ?? !o.at) { const y = c[1] + 0.22 * k, m = M.red, fold = (P2, z, col) => stroke(P2, w * z, { col, a: 0.1, b: 0.7 });
    lap = form(rel([[-120, y + 30], [120, y - 34], [420, y + 6], [640, y - 8], [900, y - 40], [1200, y + 30], [1200, 2060, 1], [-120, 2060, 1]]), m, M.redD, w, { mv: [10, -26], inside: fold([[90, y + 40], [150, y + 260], [110, y + 520]], 1.4, M.redD) + fold([[960, y + 30], [900, y + 300], [960, y + 560]], 1.4, M.redD) + fold([[1010, y + 10], [990, y + 150], [1030, y + 300]], 1, M.redL) });
    const wv = weave(M.apronD, 0.03 * k, 0.3, 4); lap += wv.defs + form(rel([[230, y + 14], [430, y + 2], [640, y - 8], [820, y - 6], [850, y + 260], [905, 2040], [170, 2040], [205, y + 300]]), M.apron, M.apronD, w, { mv: [14, -22], inside: `<rect x="100" y="${f1(y - 60)}" width="860" height="900" fill="${wv.fill}"/>` + fold([[380, y + 10], [360, y + 200], [300, y + 470]], 1.2, M.apronD) + fold([[640, y + 40], [690, y + 280], [670, y + 520]], 1.3, M.apronD) + fold([[540, y + 90], [560, y + 210], [520, y + 330]], 0.8, M.linenL) }); }
  const cr = clamp(o.crumb ?? 0); let s = lap + ch.svg + H.h.svg + H.c.svg;
  if (cr > 0 && cr < 1) for (const [dx, dl, r] of [[-0.05, 0, 0.022], [-0.015, 0.16, 0.014], [-0.075, 0.26, 0.01]]) { const f = clamp((cr - dl) / (1 - dl)); if (f <= 0) continue; s += form(rel(blob(g[0] + dx * k - 0.03 * k * f, c[1] + 0.13 * k + 0.62 * k * f * f, r * k, r * k * 0.8, 6, dx * 90, 0.4).map((p, i) => i % 2 ? [...p, 1] : p)), M.chalk, M.chalkD, w * 0.5, { mv: [-1, -3] }); }
  return { svg: s, at: { fist: g, chalk: cz } };
}
export function spoonFeed(o = {}) {      // 17A
  const u = ss(0, 1, o.u ?? 0), t = o.t ?? 0, k = o.k ?? 280, B = o.bowl ?? [430, 1345], Mo = o.mouth ?? [424, 966], a = lerp(196, 190, u), p = l2(B, Mo, u), q = [p[0] + 46 * Math.sin(3.14 * u) + shake(t, 0.8), p[1] - 14 * Math.sin(3.14 * u)], len = 0.62 * k, A = a * D, sp = spoon({ x: q[0] - Math.cos(A) * len * 0.6, y: q[1] - Math.sin(A) * len * 0.6, w: len, ang: a, soup: 1 });      // the spoon's bowl on the way
  const H = arm("girl", "spoon", { grip: [q[0] - Math.cos(A) * len * 0.72, q[1] - Math.sin(A) * len * 0.72], k, ang: a, side: -1, fdir: lerp(218, 202, u), light: o.light, owner: "girl.R" }, { cap: true, from: o.from ?? [770, 1120], via: [lerp(760, 790, u), lerp(1370, 1230, u)], owner: "girl.R" });
  return { svg: sp.svg + H.h.svg + H.c.svg, at: { spoon: q } };
}
export function fingersWalk(o = {}) {      // 24B: the lobes stand still on the ground while the hand goes over them
  const u = clamp(o.u ?? 0), R = o.ring ?? V.FLOUR.ring, k = V.FLOUR.hand[2], S = 0.51 * k, come = 1 - ss(0, 0.12, u), v = clamp((u - 0.14) / 0.78) * 3, n = Math.floor(v), ph = n + ss(0, 1, v - n), st = 0.75 + ph / 2;      // each half round = one step
  const half = Math.sin(0.36) * 0.64 * S, end = R.c[0] + 0.755 * R.rx, x = end - (3 - ph) * 2 * half * 0.93, gy = 0.66 * R.ry + R.c[1], bob = Math.abs(Math.sin(ph * 3.1416)) * 9, wr = [x, gy - S * 0.985 - bob - come * 420];
  const h = girlHand("walkFingers", { x: wr[0], y: wr[1], k, ang: 90, side: 1, step: st, fdir: 76, light: o.light, owner: "girl.R" }), c = cuff({ who: "girl", from: [x - 330, -230 - come * 300], via: [x - 105, wr[1] - 330], to: h.at.wrist, k, owner: "girl.R" });
  const pr = []; for (let i = 0; i <= Math.min(3, Math.floor(ph + 0.02)); i++) for (const s of i === 0 ? [-1, 1] : [1]) pr.push([end - (3 - i) * 2 * half * 0.93 + s * half * 0.98, gy + 10]);
  const dark = mix(M.flour, M.woodD, 0.42); let s = come > 0.02 ? "" : pr.map(([a, b], i) => fl(rel(blob(a, b + 3, 0.062 * k, 0.034 * k, 9, i, 0.1)), mix(M.flour, M.woodD, 0.2)) + fl(rel(blob(a, b, 0.047 * k, 0.024 * k, 9, i + 4, 0.1)), dark)).join("");
  const puff = v - n; if (n < 3 && come < 0.02 && puff < 0.5 && ph > 0.1) s += [0, 1, 2, 3].map((i) => { const [a, b] = pr[pr.length - 1]; return fl(rel(blob(a + (i - 1.5) * 26 * (1 + puff * 2), b - 6 - 46 * puff * (1 - puff), 7, 6, 6, i)), M.flour, 1 - 2 * puff); }).join("");
  return { svg: s + h.svg + c.svg, at: { in: h.at.lobes[0], out: h.at.lobes[1], prints: pr } };
}
// a trouser leg | a skirt hem, hanging from under the table top
const trouserLeg = (x, y0, x1, y1, W, w) => form(rel([[x - W * 1.1, y0, 1], [x + W * 1.05, y0, 1], [lerp(x, x1, 0.6) + W * 0.98, lerp(y0, y1, 0.6)], [x1 + W * 0.86, y1 - 8, 1], [x1 + W * 0.3, y1 + 12], [x1 - W * 0.4, y1 + 14], [x1 - W * 0.88, y1 - 4, 1], [lerp(x, x1, 0.55) - W * 1.02, lerp(y0, y1, 0.55)]]), M.trousers, M.trousersD, w, { mv: [14, -6], inside: stroke([[x1 + W * 0.7, y1 - 60], [x1, y1 - 30], [x1 - W * 0.75, y1 - 52]], w * 0.9, { col: M.trousersD, a: 0.1, b: 0.3 }) + stroke([[x + W * 0.3, y0 + 60], [x + W * 0.1, lerp(y0, y1, 0.5)], [x1 + W * 0.2, y1 - 110]], w * 0.8, { col: M.trousersD, a: 0.3, b: 0.6 }) + stroke([[x1 + W * 0.55, y1 - 200], [x1 + W * 0.5, y1 - 120]], w * 0.7, { col: mix(M.trousers, M.linenL, 0.3) }) });
export function feetUnder(o = {}) {      // 24C
  const t = o.t ?? 0, dy = o.dy ?? 0, H = V.UNDER.his, G = V.UNDER.hers, st = clamp(o.stir ?? 0), mu = clamp(o.mud ?? 1), w = lineW(400); let s = "";
  // his: they do not reach the floor, they swing
  for (const [i, dx, b] of [[0, -96, 1], [1, 96, -1]]) { const sw = Math.sin(t * 4.2 + i * 2.6), k = H[2], y = H[1] - 46 + dy + 10 * sw, x = H[0] + dx + 16 * sw, kn = [H[0] + dx * 0.95, 560 + dy]; s += footFront({ x, y, k, big: b, ang: -5 * sw, to: [lerp(kn[0], x, 0.45), 940 + dy], wig: 0.5 + 0.5 * Math.sin(t * 5 + i), lr: i ? ".L" : ".R", owner: "boy", light: o.light }).svg + trouserLeg(kn[0], -80, lerp(kn[0], x, 0.62), 1090 + dy, 0.27 * k, w); }
  // hers: flat on the floor, wet, a puddle of the lane under them
  const m = mudOf(1), sy = G[1] + 0.16 * G[2] + dy; if (mu > 0.05) s += form(rel(blob(G[0] + 4, sy + 6, 275 * mu, 58 * mu, 16, 5, 0.28)), m.d, mix(m.d, E.ink, 0.4), w * 0.8, { mv: [0, -10], inside: [[-170, -8, 60], [140, 18, 74], [30, 34, 46]].map(([a, b, l]) => stroke([[G[0] + a - l, sy + b], [G[0] + a, sy + b - 7], [G[0] + a + l, sy + b]], w * 0.9, { col: m.l })).join("") });
  for (const [i, dx, b] of [[0, -98, 1], [1, 98, -1]]) { const r = st * (0.5 + 0.5 * Math.sin(t * 6 + i * 1.7)); s += footFront({ x: G[0] + dx, y: G[1] + dy, k: G[2], big: b, mud: 0.92 * mu, greyMud: 1, grey: o.grey ?? 0.1, to: [G[0] + dx * 0.88, 860 + dy], wig: r, lr: i ? ".L" : ".R", owner: "girl", light: o.light }).svg; }
  const hy = 1035 + dy, gx = G[0], hem = [[-300, 6], [-215, 34], [-130, 14], [-40, 40], [60, 16], [150, 38], [235, 12], [305, 24]], sw = (i) => 5 * Math.sin(t * 1.6 + i);
  s += form(rel([[gx - 215, -80, 1], [gx + 210, -80, 1], [gx + 262, hy - 330], ...hem.slice().reverse().map(([a, b], i) => [gx + a + sw(i), hy + b, i === 0 || i === 7 ? 1 : 0].slice(0, i === 0 || i === 7 ? 3 : 2)), [gx - 262, hy - 330]]), M.red, M.redD, w, { mv: [16, -12], inside: hem.slice(1, 7).map(([a, b], i) => stroke([[gx + a + (i % 2 ? 34 : -20), hy + b], [gx + a * 0.9, hy - 190 - 40 * (i % 3)], [gx + a * 0.74, hy - 430]], w * 1.5, { col: M.redD, a: 0.05, b: 0.7 })).join("") + [[-160, 0], [110, 1], [250, 2]].map(([a, i]) => stroke([[gx + a, hy - 60], [gx + a * 0.92, hy - 210], [gx + a * 0.86, hy - 330]], w, { col: M.redL })).join("") + `<path d="${rel(hem.map(([a, b]) => [gx + a, hy + b - 34]), false)}" fill="none" stroke="${M.redD}" stroke-width="${f1(w * 0.5)}" stroke-dasharray="15 9"/>` + (mu > 0.05 ? fl(rel([[gx - 320, hy - 14], ...hem.map(([a, b], i) => [gx + a, hy + b - 18 - 26 * hash(i * 3.3)]), [gx + 340, hy + 90], [gx - 340, hy + 90]]), m.f, 0.9) : "") });
  return { svg: s, at: { his: [H[0], H[1] + dy], hers: [G[0], G[1] + dy] } };
}
export function armLift(o = {}) {      // 26
  const t = o.t ?? 0, u = clamp(o.u ?? 1), up = back(ss(0, 1, u), 0.5), tn = ss(0, 1, o.turn ?? 1), th = clamp(o.thumb ?? 0), P = V.ARM, k = P.cuff[2], [bx, by, br] = P.bowl, dir = lerp(190, 205, up), X = [Math.cos(dir * D), Math.sin(dir * D)];
  const c1 = P.cuff, wr = [lerp(bx + 60, c1[0] + X[0] * 0.175 * k, up), lerp(by - 70, c1[1] + X[1] * 0.175 * k, up) + breath(t) * 2 * up], wet = 0.85, hang = lerp(112, 122, ss(0.2, 1, u)) + 3 * Math.sin(t * 3.4) * (1 - 0.5 * u);
  const h = girlHand("rest", { x: wr[0], y: wr[1], k, ang: hang, side: -1, fdir: dir, grey: o.grey ?? 1, light: o.light, owner: "girl.R" });
  const c = cuff({ who: "girl", from: [1290, 1700], via: [lerp(860, 900, up), lerp(1610, 1310, up)], to: wr, k, wet, wax: tn > 0.03 ? 1.3 : 0, waxAt: [0.36, lerp(-1.3, 0.05, tn)], owner: "girl.R" });
  const hk = 790, G = [wr[0] + X[0] * 0.05 * k, wr[1] + X[1] * 0.05 * k + 6], H = handAt("boy", "lift", { grip: G, k: hk, ang: 124, side: -1, fdir: 140, light: o.light, owner: "boy.L" }), Hc = cuff({ who: "boy", from: [1260, 150 + (1 - up) * 420], via: [960, 420 + (1 - up) * 440], to: H.at.wrist, k: hk, owner: "boy.L" });
  // soup on the hand and off the fingers
  let run = ""; const tipP = h.at.lobes; for (const [i, q] of [[0, tipP[0]], [1, tipP[1]], [2, c.at.L(0.55, 1.05)], [3, c.at.L(0.1, 1.05)]]) { const per = 0.62 + 0.13 * i, z = ((t + i * 0.27) % per) / per, amt = i > 1 ? 1 : ss(0.15, 0.4, u) * (1 - 0.35 * ss(0.8, 1, u)), Y = q[1] + 14, room = Math.max(60, by - 10 - Y); if (amt < 0.1) continue; run += z < 0.35 ? drip(q[0], Y, 15 * ss(0, 0.35, z) * amt + 1, 0.1) : (q[0] > bx - br && q[0] < bx + br || i > 1) ? drip(q[0], Y + room * Math.pow((z - 0.35) / 0.65, 2) * (i > 1 ? 1.5 : 1), 15 * amt, 1) : ""; }
  const coat = [[h.at.lobes[1], 0.55], [h.at.lobes[0], 0.6]].map(([q, a], i) => stroke([l2(wr, q, a + 0.14), l2(wr, q, 0.88), l2(wr, q, 1.0)], 40 - 8 * i, { col: M.soup, a: 0.5, b: 0 }) + stroke([l2(wr, q, 0.84), l2(wr, q, 0.98)], 9, { col: M.soupL, a: 0.4, b: 0.4 })).join("");
  const B = o.bowl === false ? null : bowl({ x: bx, y: by, r: br, who: "girl", soup: 0.8, rings: 0.3 + 0.7 * ((t * 0.7) % 1), drips: 0.8, t });
  const sid = SC.uid("y"); let T2 = ""; if (th > 0) { const a = back(ss(0, 0.8, th), 0.4), w0 = c.at.wax, hold = shake(t, 2.4 * ss(0.8, 1, th)), tip = [lerp(1130, w0[0] + 186, a) + hold, lerp(1500, w0[1] + 66, a)], Q = arm("boy", "scratch", { grip: tip, by: "thumb", k: hk, ang: 200, side: 1, fdir: 214, light: o.light, owner: "boy.R" }, { from: [1500, 1700], via: [lerp(1500, 1330, a), lerp(1700, 1420, a)], owner: "boy.R" }); T2 = Q.h.shadow + Q.h.svg + Q.c.svg; }
  return { svg: (B ? B.back : "") + H.under + `<clipPath id="${sid}"><path d="M-300 -300H1500V${by - 40}H${bx + br * 0.88}A${br * 0.88} ${br * 0.24} 0 0 1 ${bx - br * 0.88} ${by}V${by - 40}H-300Z"/></clipPath><g clip-path="url(#${sid})">${h.svg}${coat}</g>` + c.svg + (B ? B.front : "") + run + H.over + Hc.svg + T2, at: { wax: c.at.wax, wrist: wr } };
}

// ================================================================ THE BEDROOM, FROM ABOVE
export function pullHands(o = {}) {      // 12
  const t = o.t ?? 0, u = clamp(o.u ?? 0), P = V.PULL, [cx, cy] = P.cross.at, h = P.cross.h, br = breath(t) * 5, C = cross({ x: cx, y: cy + br, h, ang: P.cross.lean, earth: o.earth ?? 1, t, wax: 0 }), k = 640, w = lineW(k), g = o.grey ?? 0.5;
  const each = (a) => ({ T: ss(a + 0.1, a + 0.3, u), A: ss(a, a + 0.18, u), B: ss(a + 0.09, a + 0.27, u), C: ss(a + 0.18, a + 0.36, u), palm: ss(a, a + 0.3, u) }), ut1 = each(0.04), ut2 = each(0.5), m = (q) => (q.A + q.B + q.C) / 3;
  const R = arm("boy", "reach", { to: "hold", u: m(ut1), ut: ut1, grip: C.at.on(0, 0.045), k, ang: P.cross.lean + 2, side: 1, fdir: -34, grey: g, light: o.light, owner: "boy.R" }, { from: [-120, 1000], via: [40, 1360], elbow: [40, 1400], owner: "boy.R" }), L = arm("boy", "reach", { to: "hold", u: m(ut2), ut: ut2, grip: C.at.on(0, 0.3), k, ang: 180 + P.cross.lean, side: -1, fdir: 208, grey: g, light: o.light, owner: "boy.L" }, { from: [1200, 1080], via: [1050, 1500], elbow: [1050, 1520], owner: "boy.L" });
  let chest = ""; if (o.chest !== false) { const c = clothOf("boy", 0), wv = weave(c.d, 18, 0.2, 3); chest = wv.defs + form(rel([[400, 640 + br], [300, 716], [150, 770 + br], [60, 900], [40, 1300], [110, 1700], [90, 2060, 1], [1000, 2060, 1], [980, 1700], [1050, 1300], [1020, 900], [930, 780 + br], [780, 716], [650, 640 + br], [540, 700 + br]]), c.f, c.s, w, { mv: [22, -16], inside: `<rect x="0" y="600" width="1080" height="1500" fill="${wv.fill}"/>` + [[[250, 860], [330, 1000], [300, 1190]], [[860, 880], [790, 1040], [830, 1230]], [[330, 1560], [420, 1650], [400, 1840]], [[800, 1580], [720, 1700], [760, 1880]], [[560, 1660], [580, 1780], [560, 1960]]].map((q) => stroke(q, w * 1.3, { col: c.d, a: 0.2, b: 0.7 })).join("") + fl(rel([[520, 720 + br], [600, 900], [585, 1240], [600, 1700], [590, 2080], [660, 2080], [680, 1500], [650, 900]]), c.s) + stroke([[404, 652 + br], [470, 742 + br], [540, 786 + br], [610, 740 + br], [650, 652 + br]], w * 1.2, { col: c.d, a: 0.1, b: 0.1 }) + [[250, 1130], [470, 1760]].map(([a, b], i) => fl(rel(blob(a, b, 60, 40, 9, i * 3, 0.4)), M.earth, 0.55)).join("") }); }
  const shade = `<g transform="translate(-16 34)" opacity=".32">${fl(poly([[-0.07, -0.5], [0.07, -0.5], [0.07, 0.5], [-0.07, 0.5]].map(([a, b]) => C.at.on(a, b))) + poly([[-0.31, -0.23], [0.31, -0.23], [0.31, -0.11], [-0.31, -0.11]].map(([a, b]) => C.at.on(a, b))), E.ink)}</g>`;
  const crumbs = clods({ at: [[330, 980, 17], [300, 1290, 12], [742, 1210, 15], [690, 1500, 20], [452, 1590, 14], [804, 960, 11]].map(([a, b, r]) => [a, b + br, r]), seed: 40, w: 5 }).svg;
  return { svg: chest + shade + crumbs + R.h.under + L.h.under + C.svg + L.h.over + L.c.svg + R.h.over + R.c.svg, at: { cross: [cx, cy + br], handL: R.h.at.grip, handR: L.h.at.grip } };
}

// ================================================================ THE LANE
export function stampFoot(o = {}) {      // 18B
  const u = clamp(o.u ?? 0), t = o.t ?? 0, [x, y, k] = V.CIRCLE.B.foot, HIT = 0.3, f = clamp(u / HIT), dn = f * f, sq = u > HIT ? Math.sin(3.14 * clamp((u - HIT) / 0.22)) : 0, S = 0.77 * k, w = lineW(k), hit = clamp((u - HIT) / (1 - HIT)), sink = u > HIT ? 14 : 0, gy = y + 0.16 * k;
  const F = foot({ x: x + 40 * (1 - dn), y: y - 620 * (1 - dn) + sink * ss(HIT, HIT + 0.05, u) + 4 * sq, k, ang: lerp(16, 0, ss(0.55, 1, f)), press: ss(HIT, HIT + 0.2, u) * 0.9, mud: hit > 0 ? 0.1 + 0.1 * ss(0, 0.4, hit) : 0, to: [x - 70 + 30 * (1 - dn), y - 1560 - 560 * (1 - dn)], light: o.light, rim: o.rim ?? E.rim });
  const m = mudOf(0), shadow = fl(rel(blob(x, gy + 8, S * lerp(0.3, 0.6, dn), 30, 12, 3, 0.12)), E.ink, 0.35 * dn + 0.1), dent = u > HIT ? form(rel(blob(x, gy + 16, S * 0.6, 44, 14, 8, 0.22)), m.d, mix(m.d, E.ink, 0.45), w * 0.8, { mv: [0, -12] }) : "";
  const rise = ss(0, 0.22, hit), crown = u > HIT ? ridge({ x0: F.at.toe[0] + 4, x1: F.at.toe[0] + 112, y: gy + 30, h: 62 * rise, seed: 6, w }) + bank([[x - S * 0.6, gy + 40], [x - S * 0.2, gy + 62], [x + S * 0.2, gy + 70], [x + S * 0.52, gy + 56]], 48 * rise + 6, 5, w) : "";
  const sp = splash(x + S * 0.34, gy + 20, Math.pow(hit, 0.75) * 0.99, 13, 430, 7, w), far = splash(x - S * 0.34, gy - 10, Math.pow(hit, 0.75) * 0.99, 8, 330, 23, w);
  return { svg: shadow + dent + far + F.svg + crown + sp, splash: sp, at: F.at };
}
export function grabFoot(o = {}) {      // 20, 21A
  const t = o.t ?? 0, pr = clamp(o.press ?? 0.4), [x, y, k] = V.GRAB.foot, X = x + (o.slide ?? 0), w = lineW(k), S = 0.77 * k, gy = y + 0.16 * k, m = mudOf(0), tr = shake(t, 1.6 * pr), to = o.to ?? [X + 70, y - 560];
  const F = foot({ x: X + tr, y: y + 8 * pr, k, press: pr, mud: 0.16, to, light: o.light, rim: o.rim ?? E.rim }), toe = F.at.toe[0];
  const dent = form(rel(blob(X - 10, gy + 16, S * 0.58, 38, 14, 8, 0.22)), m.d, mix(m.d, E.ink, 0.45), w * 0.8, { mv: [0, -10] }), R = ridge({ x0: toe - 16, x1: Math.min(toe + 56 + 46 * pr, V.GRAB.wall - 14), y: gy + 24, h: 44 + 58 * pr, seed: 4, w }), lip = bank([[X - S * 0.6, gy + 34], [X - S * 0.25, gy + 56], [X + S * 0.12, gy + 64], [X + S * 0.42, gy + 52]], 44, 11, w);
  let hem = ""; if (o.hem) { const [hx, hy] = Array.isArray(o.hem) ? o.hem : to; hem = form(rel([[hx - 190, hy - 200, 1], [hx + 150, hy - 200, 1], [hx + 196, hy + 6, 1], [hx + 110, hy + 44], [hx + 30, hy + 18], [hx - 60, hy + 50], [hx - 150, hy + 26], [hx - 250, hy + 60, 1]]), M.red, M.redD, w, { mv: [14, -14], inside: [[110, -20], [-60, -30], [-150, -70]].map(([a, b]) => stroke([[hx + a, hy + 30], [hx + a + b * 0.2, hy - 70], [hx + a + b, hy - 190]], w * 1.3, { col: M.redD, a: 0.05, b: 0.7 })).join("") }); }
  return { svg: dent + F.svg + hem + lip + R, at: F.at };
}
export function grabHand(o = {}) {      // 20, 21A
  const t = o.t ?? 0, u = clamp(o.u ?? 0), pl = clamp(o.pull ?? 0), P = V.GRAB, sh = o.from ?? P.shoulder, k = o.k ?? 316, kb = o.kb ?? 290, h = P.cross.h, tug = pl * (9 + shake(t, 3)), C = cross({ x: P.cross.at[0] + tug, y: P.cross.at[1] + shake(t, 1.5 * pl, 2), h, ang: 3 * ss(0.8, 1, u) * (1 - pl) + 2.5 * pl, wax: 0.8, light: o.light ?? -1 });
  const go = ss(0, 0.42, u), ta = (a) => ss(a, a + 0.09, u), ut = { T: ta(0.58), A: ta(0.56), B: ta(0.595), C: ta(0.63), palm: ta(0.57) }, cl = (ut.A + ut.B + ut.C) / 3, g = C.at.on(0, 0.115), off = 104 * (1 - go) * 2.6 + 34 * (1 - ss(0.54, 0.62, u)), sk = shake(t, 3.4 * ss(0.05, 0.3, u) * (1 - cl) + 1.6 * pl, 1), gp = [g[0] - off, g[1] + 130 * (1 - go) * (1 - 0.3 * go) + sk];
  const G = arm("girl", "reach", { to: "hold", u: cl, ut, grip: gp, k, ang: lerp(-22, 2, go), side: 1, fdir: lerp(-6, 8, go), light: o.light ?? -1, grey: o.grey, greyU: o.greyU, owner: "girl.R" }, { from: sh, via: [lerp(sh[0], gp[0], 0.42), lerp(sh[1], gp[1], 0.42) + lerp(96, 26, go) * (1 - 0.8 * pl)], cap: true, wide: 2.3, owner: "girl.R" });
  // his hand below hers: the lobes let go one after the other, then it sinks
  const op = (a) => ss(a, a + 0.07, u), ub = { A: op(0.76), B: op(0.81), C: op(0.86), T: op(0.87), palm: op(0.86) }, um = (ub.A + ub.B + ub.C) / 3, lv = ss(0.92, 1, u), g2 = C.at.on(0, 0.35), B = o.his === false ? null : arm("boy", "hold", { to: "reach", u: um, ut: ub, grip: [g2[0] + 54 * lv, g2[1] + 40 * lv], k: kb, ang: 180 - 8 * lv, side: -1, fdir: 192, grey: o.hisGrey ?? 1, greyU: o.hisPink ?? 0, light: o.light ?? -1, owner: "boy.R" }, { from: o.hisFrom ?? [1000, 1215], via: [960, 1262], cap: true, wax: o.wax === false ? 0 : 1, owner: "boy.R" });
  const bk = (B?.h.under ?? "") + G.h.under, fr = (B ? B.h.over + B.c.svg : "") + G.h.over + G.c.svg; return { back: bk, cross: C.svg, front: fr, svg: bk + C.svg + fr, at: { wrist: G.h.at.wrist, grip: G.h.at.grip, shoulder: sh, cross: C.at } };
}
export function heelFoot(o = {}) {      // 21B-D
  const t = o.t ?? 0, P = V.HEEL, k = P.foot[2], S = 0.77 * k, w = lineW(k), gap = Math.max(26, o.gap ?? P.gaps[0]), tr = clamp(o.tremble ?? 0), rg = clamp(o.ridge ?? 0.4), jit = Math.min(0, shake(t, 4.5 * tr)) , toeX = P.lineX - gap + jit, x = toeX - S / 2, y = P.foot[1], gy = y + 0.16 * k, m = mudOf(0);
  const F = foot({ x, y: y + 10 * rg + shake(t, 1.5 * tr, 5), k, press: 0.45 + 0.55 * rg, mud: 0.14 + 0.1 * rg, to: [x - 150, -90], light: o.light, rim: o.rim ?? E.rim });
  // the furrow it leaves: long, wet, with walls
  const fx = x - S * 0.5, fur = form(rel([[-160, gy - 20], [fx * 0.5, gy - 26], [fx + 90, gy - 22], [x + S * 0.42, gy + 10], [x + S * 0.4, gy + 52], [fx + 60, gy + 74], [fx * 0.5, gy + 66], [-160, gy + 80]]), m.d, mix(m.d, E.ink, 0.45), w, { mv: [0, -16], inside: [[8, 0.2], [30, 0.35], [50, 0.1]].map(([b, z], i) => stroke([[-140, gy + b], [fx * z, gy + b - 6], [fx + 40, gy + b + 3]], w * (i === 1 ? 1.2 : 0.8), { col: i === 1 ? M.puddleLit : m.f, a: 0.1, b: 0.4, op: i === 1 ? 0.7 : 1 })).join("") });
  const wall = bank([[-150, gy + 84], [fx * 0.5, gy + 92], [fx + 60, gy + 86], [x, gy + 92], [x + S * 0.36, gy + 78]], 62, 3, w);
  const room = P.lineX - 32 - toeX, h = lerp(40, 150, rg), R = ridge({ x0: toeX - 40, x1: Math.min(toeX + lerp(70, 160, rg), P.lineX - 32), y: gy + 34, h: Math.min(h, 46 + room * 1.5), seed: 4, w });
  let cr = ""; if (tr > 0.05) for (let i = 0; i < 5; i++) { const per = 0.42 + 0.1 * i, z = ((t + i * 0.13) % per) / per, a = toeX - 30 - 26 * i, b = gy - 0.5 * h - 60 * Math.sin(3.14 * z) + 90 * z; cr += clods({ at: [[a - 40 * z, b, 7 + 5 * hash(i)]], seed: i, w: 4 }).svg; }
  return { svg: fur + F.svg + wall + R + cr, at: { toe: [toeX, gy], ridge: Math.min(toeX + lerp(70, 160, rg), P.lineX - 32) } };
}
export function emptyHand(o = {}) {      // 22
  const t = o.t ?? 0, u = clamp(o.u ?? 0), c = o.at ?? V.DAWN.hand, k = o.k ?? 300, q = (a) => ss(a, a + 0.34, u), ut = { C: q(0.02), B: q(0.14), A: q(0.27), T: q(0.45), palm: q(0.2) }, m = (ut.A + ut.B + ut.C) / 3, a = o.ang ?? -34, br = breath(t) * 0.006 * k, fr = o.from ?? [c[0] - 0.95 * k, c[1] + 0.62 * k];
  const H = arm("girl", "fist", { to: "open", u: m, ut, grip: [c[0], c[1] + br + shake(t, 0.004 * k)], by: "palm", k, ang: a, side: 1, fdir: a + 6, grey: o.grey ?? 0.6, greyTo: 0, greyU: o.greyU ?? 0, light: o.light, owner: "girl.R" }, { from: fr, via: [c[0] - 0.6 * k, c[1] + 0.42 * k + br], owner: "girl.R" });
  return { svg: H.h.svg + H.c.svg, at: { palm: H.h.at.palm } };
}
export function reachIn(o = {}) {      // 28
  const t = o.t ?? 0, u = clamp(o.u ?? 0), P = V.FRONT.hand28, k = o.k ?? 440, a = back(ss(0, 0.9, u), 0.5), to = o.at ?? P.to, g = l2([P.from[0] + 260, P.from[1] + 190], to, a), late = l2([P.from[0] + 260, P.from[1] + 190], to, back(ss(0, 0.9, u - 0.07), 0.5));
  const H = arm("boy", "rest", { to: "open", u: ss(0.25, 0.8, u), grip: [g[0], g[1] + breath(t) * 2.5], by: "tip", k, ang: 206, side: -1, fdir: 214, light: o.light, age: o.age, owner: "boy.R" }, { from: o.from ?? [P.from[0] + 180, P.from[1] + 210], via: [late[0] + 0.86 * k, late[1] + 0.62 * k], owner: "boy.R" });
  return { svg: H.h.shadow + H.h.svg + H.c.svg, at: { palm: H.h.at.palm, tip: H.h.at.tip } };
}

// ================================================================ 29: FROM HAND TO HAND, SIXTY YEARS
export function swap(o = {}) {
  const t = o.t ?? 0, u = clamp(o.u ?? 0), P = V.FRONT.hands29, giver = o.from ?? "girl", taker = giver === "girl" ? "boy" : "girl", ag = o.age ?? 0, at = o.ageTo ?? ag, x = o.x ?? P.cross[0], y = o.y ?? P.cross[1], h = o.h ?? P.h, k = o.k ?? crossK(h) * 0.96, dirT = taker === "boy" ? 1 : -1, lt = o.light ?? 1;
  const tug = 5 * (ss(0.3, 0.5, u) * 0.6 + ss(0.6, 0.8, u) * 0.4) - 5 * ss(0.86, 1, u), C = cross({ x: x + dirT * tug, y: y + breath(t) * 1.6, h, ang: dirT * 0.9 * ss(0.32, 0.6, u) * (1 - ss(0.8, 1, u)), wax: 0.8, worn: lerp(ag, at, u) / 3, light: lt });
  const one = (who, role) => {
    const L = who === "girl", s = L ? -1 : 1, age = role === "take" ? at : ag, F = L ? P.giverFrom : P.takerFrom; let b, off, pose, to, ut, m, gr, wax, land = 1;
    if (role === "take") { const a = back(ss(0, 0.3, u), 0.35), q = (z) => ss(z, z + 0.1, u); off = (1 - a) * 640 + 26 * (1 - ss(0.27, 0.36, u)); b = lerp(0.175, 0.28, ss(0.62, 0.84, u)); pose = "reach"; to = "hold"; ut = { T: q(0.31), A: q(0.29), B: q(0.325), C: q(0.36), palm: q(0.3) }; m = (ut.A + ut.B + ut.C) / 3; gr = { grey: 0, greyTo: 1, greyU: ss(0.42, 0.78, u) }; land = clamp((u - 0.9) / 0.1); wax = o.wax === false || u < 0.9 ? 0 : 1; }
    else { const q = (z) => ss(z, z + 0.08, u), a = ss(0.62, 0.95, u); off = a * a * 900; b = 0.28 + 0.05 * ss(0.4, 0.7, u); pose = "hold"; to = "reach"; ut = { A: q(0.48), B: q(0.52), C: q(0.56), T: q(0.57), palm: q(0.56) }; m = (ut.A + ut.B + ut.C) / 3; gr = { grey: 1, greyTo: 0, greyU: ss(0.44, 0.8, u) }; wax = o.wax === false ? 0 : 1; }
    const g = C.at.on(0, b), low = off * 0.2, w = [g[0] + s * off, g[1] + low], late = role === "take" ? (1 - back(ss(0, 0.3, u - 0.04), 0.35)) * 640 : ss(0.62, 0.95, u - 0.04) ** 2 * 900;
    const H = arm(who, pose, { to, u: m, ut, grip: w, k, age, ...gr, ang: L ? -3 : 183, side: L ? 1 : -1, fdir: L ? -11 : 191, light: lt, rim: o.rim, owner: who + ".R" }, { from: [F[0] + s * (120 + off), F[1] + low + 40], via: [g[0] + s * (0.86 * k + late), g[1] + 0.13 * k + late * 0.2], wax, land, owner: who + ".R" });
    return { ...H, wx: H.c.at.wax };
  };
  const G = one(giver, "give"), T = one(taker, "take"); let fall = ""; if (o.wax !== false && u > 0.8 && u < 0.9) { const z = (u - 0.8) / 0.1; fall = waxFall({ x: T.wx[0], y: lerp(T.wx[1] - 760, T.wx[1] - 26, z * z), r: 0.045 * k, v: 0.4 + 0.6 * z }).svg; }
  return { svg: G.h.under + T.h.under + C.svg + G.h.over + G.c.svg + T.h.over + T.c.svg + fall, at: { cross: C.at, giver: G.h.at, taker: T.h.at, waxTaker: T.wx } };
}
export function oldHands(o = {}) {      // 30B
  const t = o.t ?? 0, u = clamp(o.u ?? 0), sv = clamp(o.stroke ?? 0), x = o.x ?? 540, y = o.y ?? 860, h = o.h ?? 1240, k = o.k ?? 800, lt = o.light ?? 1, br = breath(t) * 3, C = cross({ x, y: y + br, h, worn: 1, wax: 0.55, ang: 1.2, light: lt }), g = C.at.on(0, 0.25);
  const S = arm("girl", "hold", { grip: g, k, age: 3, ang: -4, side: 1, fdir: -14, grey: 1, greyTo: 0.25, greyU: ss(0, 1, o.pinkShe ?? 0), light: lt, owner: "girl.R" }, { from: [-260, 1660], via: [x - 0.86 * k, g[1] + 0.17 * k], wax: 1, owner: "girl.R" });
  const a = back(ss(0, 0.55, u), 0.3), q = (z) => ss(z, z + 0.18, u), ut = { A: q(0.5), B: q(0.58), C: q(0.66), T: q(0.72), palm: q(0.52) }, m = (ut.A + ut.B + ut.C) / 3, off = (1 - a) * 760 + 40 * (1 - ss(0.48, 0.62, u)), G2 = [g[0] + 0.035 * k + off, g[1] - 0.05 * k + off * 0.12], st = Math.sin(3.1416 * ss(0, 1, sv)), go2 = sv > 0 && sv < 1;
  const H = arm("boy", go2 ? "clasp" : "reach", { to: go2 ? "clasp2" : "clasp", u: go2 ? 0 : m, ut: go2 ? { T: st } : ut, grip: G2, k: k * 1.02, age: 3, ang: 184, side: -1, fdir: 194, grey: 0, greyTo: 0.6, greyU: ss(0, 1, o.greyHe ?? 0), light: lt, owner: "boy.R" }, { from: [1360, 1640], via: [G2[0] + 0.86 * k, G2[1] + 0.18 * k], owner: "boy.R" });
  return { svg: S.h.under + H.h.under + C.svg + S.h.over + S.c.svg + (u > 0.6 ? `<g opacity="${ss(0.6, 0.8, u).toFixed(2)}">${H.h.shadow}</g>` : "") + H.h.over + H.c.svg, at: { cross: C.at, hers: S.h.at, his: H.h.at } };
}

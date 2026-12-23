// Jiangshi: DAD, the jiangshi: one man, three states (D1, Opus, 22 Dec 2026). Truth: dad-monster-v4.jpg (EMPTY = its top panel), dad-sheet-v2.jpg (AWAKE, robe, the four marks), key-I1-v2 / key-I7 (staging).
// ============================== USAGE ==============================
//   import { dad, dadHead, change, jerk, liftHand, DAD_EXPR } from "./folklore/cast/js-dad.mjs";      JS.resetIds() + JS.mood(..) first in every frame. Pure functions of numbers.
//
//   const d = dad(pose, st)  -> { back, front, handsUnder, hands, at }      his head and neck are IN it (back + front). Draw d.back, [post / girl, see the pose], d.front, ..., d.handsUnder, held thing, d.hands.
//   st: head: [x, y] = HEAD CENTRE at rest (JP.VIEWS), k = px per hh (hh = crown -> chin with the mouth SHUT)   |   neckTo: [x, y] = where the head IS now (left out = at rest): the body stays, the neck bends there as one hook
//       state: "asleep" | "awake" | "empty"  = presets of every head option below; single options go over it.      t, seed, breath 0..1 (chest), lean deg, light 1 | -1 (which SCREEN side of the face is lit; the other half is black when dead)
//       ribs 0..1 (EMPTY: belly sucked in, ribs stand out: feed it his breath), torn 0..1 (the patch on his left sleeve; default = empty), points 0..1 (mitten -> dark three-lobed hand; default = empty), drip true, bare: true = no ice / drips
//       near, far = the arm closer to / further from the camera: { wrist: [x, y] | grip: [x, y] (SCREEN; the pose's own grip point lands there), pose (js-hands pose while points < .5), ang, side (1 | -1 thumb; default = thumb on top), size, mix 0..1 (rest -> there), hide }.   flip: true mirrors the whole pose.
//       + EVERY dadHead option (yaw, pitch, roll, expr, jaw, ...). Each pose has a good yaw / pitch / roll of its own; yours replace it.
//   at (screen px): mouth, nose, throat, chin (LOWEST point of face, jaw or strips), forehead, crown, teeth [[x, y]..], eyeL, eyeR, paper (at of the paper), handL, handR (SCREEN left / right: middle of the hand), near, far (the same two by arm: { wrist, palm, tip, grip }),
//       neck (collar), chest, headAt { x, y, k }, + seat (sit), feet (whole figures).
//   POSES (JP view; layers)
//     hang        1, 4A, 31   from the upper right over her. back = far arm | POST | front = body, near arm, neck, head | girl.   sniff 0..1 = ribs + shoulders lift.
//     snap        4A          = hang + u 0..1: the arms drop straight down; the head turns by snapTo (default yaw 95 = to the door)
//     plank       2, 4B-10    upright, stiff, arms straight down, from the front (whole figure; at k > 380 only the bust is drawn). lift 0..1 = his near hand rises. + liftHand() alone for 7B
//     awakeBust   12, 13, 15  chest-up, faces LEFT. near hand reaches (thumb on a cheek: near: { grip, pose: "thumb" }), far holds the paper (far: { grip, pose: "pinch" }). The arm never bends: the shoulder comes along.
//     sit         16-18       on the bench, faces left; at.seat = his near knee, where she sits. back = body, far arm | girl | hands = near arm.   near / far as above
//     hug         20          back = body | front = head | girl | hands = both arms round her.    close 0..1 (0 = open arms). Draw the girl BEFORE d.front, so that his chin lies over her hair
//     handOnBack  21          only the arm + hand on her back: head = the MIDDLE of the hand, k = his px per hh.   grey 0..1 (a hard edge fingertips -> wrist), points 0..1 (it darkens and the lobes run out into points, one after the other; stiff 0..1 = the lobes on a clock of their own, 3 steps of .33)
//     shoulder    22          bust from the front, both arms go down round her. For change(u).
//     over        23, 24      the neck has lifted the head: neckTo; back = body, far arm | girl | front = neck, head | hands = near arm.   open 0..1
//     backTurn    25          bust from behind; yaw 180 -> 90 (bed on the right)
//     land        26, 29, 30  the planted crouch, coming at us: head low between the raised shoulder horns, arms wide.  floor: screen y of the floor (default 1.05 hh under the head centre)  rise 0..1 (29: he straightens; use jerk)  spread hh (1.5)
//     drink       27          = land, huge, arms out of the picture, jaw open over Mom; throat 0..1, ribs 0..1
//     post        32          view "side": post: [x0, x1] screen. u 0..1 the arms snap shut round it. back = far arm | POST | front = body, near arm, neck, head | hands = the far hand's lobes round the post
//                 33          view "low": cheek on the post, free 0..2 (one lobe, a second one lets go)
//                 34-37       view "behind": back = body, neck, head | POST | hands = the hands on it.   loose 0..1 one arm lets go and hangs (hang: { W, EL } = another place for its wrist and elbow, hh from the head); snapTo + u = the head jerks to a yaw
//   liftHand({ to: [x, y], k, lift 0..1, state })  7B: arm + stiff mitten from the right edge; lift 0 = hanging below the picture, 1 = the hand at `to`.  -> { svg, at: { hand } }
//
//   dadHead(o) -> { back "", front, at }      o = { x, y, k, yaw (+ = SCREEN RIGHT, 0 front, 90 profile, 180 from behind, all drawn), pitch (+ down), roll (+ clockwise),
//       state, awake 0..1, empty 0..1 (the green climbs from the neck), eyesOut 0..1, pin 0..1, look [-1..1, -1..1] (screen), cross 0..1 (the eye on the dark side looks straight at US), slit -1..1 (asleep: the milky white rolls),
//       nostril 0..1, jaw 0..2 (0 shut, 1 too wide, 2 unhooked), crack 0..1 (laugh lines open from the nose to the chin), throat 0..1 (cold light), frost 0..1, talk 0..1, expr (awake: name | { from, to, u } | { name, ...}), blink, light, dark 0..1 (black half),
//       under 0..1 (candle light from below), t, seed, paper: { state, u, ... } (JX.paper: place, angle, yaw, teeth and its size 0.74 k are his; held in a hand use 0.74 k too), paperSuck 0..1 }
//     expr: calm waking know laugh serious soft pleading afraid listen hush love sad
//   change(u) -> head options of SHOT 22 for u 0..1 = 2.0 s (steps at .0 smile, .2 eyes go out, .42 pinpoint, .3-.65 green, .5-.78 laugh lines + jaw 1, .82 unhooks). dad("shoulder", { head, k, ...change(u) })
//   jerk(t, [[t0, a], [t1, b], ...], f = 3) exact holds, each new value is reached f frames after its time (fast in, hard stop). Head first: body = jerk(t - 3 / 30, ...).
//   PLACES that work with the real girl, Mom and post: SHOTS in js-dad-proof.mjs (one call per shot 1, 2, 4A .. 37). Copy from there.
//   Staging: EMPTY keeps a roll of -10..-14 (hang, over, land): chin, jaw and strips then hang BESIDE her hair, not on it. Read at.chin.   Weight: head 30-45 KB, close bust 80-130, whole 110-180, k < 145 60-85.
import * as JS from "../../legend-js-look.mjs";
import { logArm, logHand, logLeg } from "../../limbs.mjs";
import { hand, path, poly, sample, tubePts, taperLine, f1, SIZE, HANDS } from "./js-hands.mjs";
import { dadHead, skinAt, iceEdge, icicle, STATES, DAD_EXPR, exprOf, sm, thrift } from "./js-dad-head.mjs";
export { dadHead, DAD_EXPR, STATES };
const { M, E, clamp, lerp, mix, hash } = JS, D = Math.PI / 180;
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), ...(a[2] || b[2] ? [1] : [])];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), dirOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
const fillD = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${f1(op * 100) / 100}"` : ""}/>`;
const strokeD = (d, c, w, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;

export function jerk(t, keys, f = 3) {
  let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [t0, b] = keys[i]; if (t < t0) break; const u = clamp((t - t0) * 30 / f + 1e-6), e = 1 - (1 - u) ** 2; v = Array.isArray(b) ? b.map((q, j) => lerp(v[j], q, e)) : lerp(v, b, e); } return v;
}
export function change(u) {   // the best two seconds of the film: he smiles, he goes out, he finds us, he opens
  const s = u * 2, st = (a, b) => clamp((s - a) / (b - a)), e = (a, b) => sm(a, b, s), unhook = 1 - (1 - st(1.7, 1.8)) ** 2, first = e(1.15, 1.5);
  return { state: "awake", awake: 1, empty: e(.55, 1.3), expr: "love", eyesOut: e(.42, .62), pin: st(.9, .97), look: s < 1.62 ? [-.8, .7] : [0, 0], cross: s > .93 && s < 1.62 ? 1 : 0, crack: e(1.0, 1.35), jaw: first + unhook, nostril: lerp(.1, .8, e(.9, 1.3)), throat: .35 * unhook, dark: e(.45, 1.2), under: .8 * e(.6, 1.3), frost: lerp(.35, 1, e(.6, 1.2)), blink: 0, sleepless: 1 };
}

// ================================================================ the tools of the robe
function ctx(st, pose) {
  const pre = STATES[st.state ?? "asleep"], f = st.flip ? -1 : 1, k = st.k, [X, Y] = st.head;
  const em = clamp(st.empty ?? pre.empty), aw = clamp(st.awake ?? pre.awake), dead = 1 - aw * (1 - em);
  const T = (p) => [X + p[0] * k * f, Y + p[1] * k, ...(p[2] ? [1] : [])], w = Math.max(3.2, .024 * k);
  const c = { st, f, k, X, Y, T, w, em, aw, dead, small: k < 145, pts: clamp(st.points ?? em), torn: clamp(st.torn ?? em), ribs: clamp(st.ribs ?? .3), ice: st.bare ? 0 : clamp(st.frost ?? pre.frost), skin: skinAt(aw, em), lit: (st.light ?? 1), uses: {}, seed: st.seed ?? 1, pose, br: (st.breath ?? 0) };
  c.P = (L) => L.map(T); c.inv = (p) => [(p[0] - X) / k * f, (p[1] - Y) / k];
  c.deadMix = c.dead; c.robe = M.robe; c.robeD = mix(M.robeD, E.ink, .1);
  return c;
}
// a cloud scroll of the sheet, one drawing per call of dad(), stamped
const SPIRAL = (cx, cy, r, a0, turns, d = 1, n = 11) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = a0 * D + d * u * turns * 2 * Math.PI, q = r * (1 - u * .82); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
const CLOUD = [
  [[-1.02, .42], [-.6, .46], [-.2, .4], [.25, .46], [.7, .42], [1.05, .3]],
  SPIRAL(-.02, -.16, .42, 150, 1.35), SPIRAL(-.62, .12, .31, 100, 1.2), SPIRAL(.6, .08, .33, 200, 1.25)];
const CLOUD_B = [[-1.05, .44], [-1.0, .08], [-.72, -.24], [-.44, -.26], [-.28, -.56], [.06, -.66], [.36, -.46], [.46, -.3], [.78, -.3], [1.0, .0], [1.12, .32], [.7, .5], [.2, .52], [-.4, .52]];
function cloud(c, p, r, ang = 0) {
  if (!p) return ""; if (!c.uses.cl) { const id = JS.uid("c"); c.uses.cl = id; const m = 40; c.uses.def = `<defs><g id="${id}"><path d="${path(CLOUD_B.map(([x, y]) => [x * m, y * m]))}" fill="${M.bandB}"/><path d="${CLOUD.map((q) => path(q.map(([x, y]) => [x * m, y * m]), false)).join("")}" fill="none" stroke="${M.cloud}" stroke-width="${.135 * m}" stroke-linecap="round" stroke-linejoin="round"/></g></defs>`; }
  const s = r / 40; return `<use href="#${c.uses.cl}" transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(ang)}) scale(${Math.round(s * 1000) / 1000})"/>`;
}
const gold = (c, P, q = 1, closed = false) => { const d = path(P, closed); return strokeD(d, E.ink, c.w * 3.1 * q) + strokeD(d, M.trim, c.w * 2 * q); };
const dots = (c, L, r, col = M.trim) => `<path d="${L.map(([x, y]) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`).join("")}" fill="${col}"/>`;
// scallops hanging from a line (screen points), n bows, depth d px on the side `s`
function scallop(P, n, d, s = 1) {
  const C = sample(P, 8), L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + dist(C[i], C[i - 1])); const len = L[L.length - 1], at = (u) => { const q = clamp(u) * len; let i = 1; while (i < L.length - 1 && L[i] < q) i++; return [...l2(C[i - 1], C[i], (q - L[i - 1]) / (L[i] - L[i - 1] || 1)), Math.atan2(C[i][1] - C[i - 1][1], C[i][0] - C[i - 1][0])]; };
  const out = []; for (let i = 0; i < n; i++) { const a = at(i / n); out.push([a[0], a[1], 1]); for (const q of [.22, .5, .78]) { const b = at((i + q) / n), h = d * (q === .5 ? 1 : .78); out.push([b[0] - Math.sin(b[2]) * h * s, b[1] + Math.cos(b[2]) * h * s]); } } const e = at(1); out.push([e[0], e[1], 1]); return out;
}
// a piece of cloth: fill, shade shapes and ornament inside, ink outside
function cloth(c, pts, inside = "", o = {}) {
  const id = JS.uid("r"), d = path(pts, true);
  return `<path d="${d}" fill="${o.col ?? c.robe}" stroke="${E.ink}" stroke-width="${f1(c.w * 2)}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`;
}
const folds = (c, L, q = .8, col = E.ink, op = 1) => L.map((A) => taperLine(c.P(A), c.w * q, { col, op, a: .1, b: .5 })).join("");
const shade = (c, L, op = .85) => L.map((A) => fillD(path(c.P(A)), c.robeD, op)).join("");
// the band of waves along a hem or cuff. A..B = lower edge (screen polyline), up = height px
function waveBand(c, P, h, n, rows = 3, s = -1) {
  const C = sample(P, 6), up = (d) => C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = dist(a, b) || 1; return [p[0] - (b[1] - a[1]) / l * d * s, p[1] + (b[0] - a[0]) / l * d * s]; });
  let g = fillD(path([...C.map((p, i) => i % (C.length - 1) ? p : [...p, 1]), ...scallop(up(h * .82), n, h * .17, s).reverse()]), M.bandB);
  g += strokeD(path(scallop(up(h * .82), n, h * .17, s), false), M.trim, c.w * 1.25);
  const at = (u, d) => { const q = up(d), i = clamp(u) * (q.length - 1), j = Math.min(q.length - 2, Math.floor(i)); return l2(q[j], q[j + 1], i - j); };
  let arcs = "", W = dist(C[0], C[C.length - 1]) / n;
  if (!c.small) for (let r = 0; r < rows; r++) for (let i = 0; i <= n; i++) { const u = (i + (r % 2 ? 0 : .5)) / n; if (u > 1.01) continue; const base = h * (.08 + r * .24), b = at(u, base), a = at(u, base + 1), an = Math.atan2(b[0] - a[0], a[1] - b[1]) + Math.PI; for (const q of r === rows - 1 ? [.26] : [.5, .27]) { const R = W * q; const p = (v) => [b[0] + Math.cos(an + v) * R, b[1] + Math.sin(an + v) * R]; const p0 = p(Math.PI), p1 = p(0); arcs += `M${f1(p0[0])} ${f1(p0[1])}A${f1(R)} ${f1(R)} 0 0 1 ${f1(p1[0])} ${f1(p1[1])}`; } }
  g += arcs ? strokeD(arcs, M.trim, c.w * .85) : "";
  g += dots(c, Array.from({ length: n }, (_, i) => at((i + .5) / n, h * 1.12)), c.w * .95);
  g += strokeD(path(up(c.w * .9), false), M.trim, c.w * 2.2); return g;
}
// ================================================================ neck: one hook, five bones along the back, two hard tendons
function neck(c, base, H, o = {}) {
  const { w, k, skin } = c, b = base, t = H, bend = o.bend ?? [0, 0], m = o.mid ?? add(l2(b, t, .5), [bend[0] * k, bend[1] * k]), C = sample([b, m, t], 7), n = C.length - 1, wB = (o.wB ?? .27) * k, wT = (o.wT ?? .19) * k, side = o.back ?? -1;   // back: which side of base -> head the bones are on
  const long = dist(b, t) / k, bony = c.dead * clamp((long - .45) * 2.2), hw = (u) => lerp(wB, wT, sm(0, .55, u)) * (1 - .1 * Math.sin(Math.PI * u) * bony);
  const nrm = (i) => { const a = C[Math.max(0, i - 1)], q = C[Math.min(n, i + 1)], l = dist(a, q) || 1; return [-(q[1] - a[1]) / l, (q[0] - a[0]) / l]; }, at = (u, v) => { const i = clamp(u) * n, j = Math.min(n - 1, Math.floor(i)), p = l2(C[j], C[j + 1], i - j), q = l2(nrm(j), nrm(j + 1), i - j); return [p[0] + q[0] * hw(u) * v, p[1] + q[1] * hw(u) * v]; };
  const bk = -side, S1 = [], S2 = []; const N = 5;
  for (let i = 0; i <= 20; i++) { const u = i / 20, bump = bony * .17 * Math.max(0, Math.sin((u * (N + .2) - .1) * Math.PI) ** 2) * (u > .04 && u < .96 ? 1 : 0); S1.push(at(u, bk * (1 + bump))); if (i % 4 === 0) S2.push(at(u, -bk * (1 + .04 * Math.sin(u * 9) * bony))); }
  const d = path([...S1, ...S2.reverse()]), id = JS.uid("n"), ck = mix(skin.s, E.ink, .55);
  let g = fillD(d, skin.f) + fillD(path([at(0, -bk * 1.3), at(.3, -bk * .2), at(.65, -bk * .15), at(1, -bk * .1), at(1, -bk * 1.4), at(.5, -bk * 1.4)]), skin.s) + fillD(path([at(.62, -1.3), at(.72, 0), at(.62, 1.3), [...at(1, 1.6), 1], [...at(1, -1.6), 1]]), mix(skin.s, E.ink, .3 * c.dead), .85);
  if (bony > .05 && !c.small) for (let i = 0; i < N; i++) { const u = (i + .62) / (N + .2); g += taperLine([at(u - .07, bk * .98), at(u - .015, bk * .62), at(u + .06, bk * .72)], w * .8 * bony, { col: E.ink }); }
  // tendons: long lines from behind the ear to the collar
  for (const [v0, v1, q] of c.dead > .5 ? [[-.1, -.02, 1], [-.52, -.42, 1.1], [.34, .3, .6]] : [[-.35, -.12, .7], [.42, .16, .7]]) g += taperLine([at(.03, bk * v0 * 1.4), at(.4, bk * v0), at(.8, bk * v1), at(.98, bk * v1)], w * q * (.7 + .5 * bony), { col: bony > .3 ? E.ink : ck });
  if (bony > .3 && !c.small) g += [[.1, .1, .42, .24], [.2, -.75, .62, -.66], [.5, .5, .85, .42], [.05, .7, .3, .55]].map(([u0, v0, u1, v1]) => taperLine([at(u0, bk * v0), at((u0 + u1) / 2, bk * (v0 + v1) / 2 + .05), at(u1, bk * v1)], w * .45, { col: ck })).join("");
  return `<path d="${d}" fill="${skin.f}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${g}</g>` + (c.ice > .5 && bony > .5 && o.ice !== false ? iceEdge(S1.slice(2, 18), .05 * k, Math.max(1.4, .009 * k), c.seed + 3, { side: bk > 0 ? -1 : 1, inside: .15 }) : "");
}
// ================================================================ hands. own outline: mitten <-> dark three-lobed hand, every point travels. [along the arm, across (thumb side -)] in hh
const HM = [[-.08, -.1], [.04, -.125], [.13, -.17], [.2, -.215], [.265, -.235], [.32, -.215], [.315, -.17], [.27, -.13], [.24, -.105], [.36, -.115], [.46, -.085], [.505, -.02], [.5, .02], [.49, .035], [.492, .05], [.478, .09], [.44, .13], [.36, .16], [.25, .165], [.14, .145], [.04, .115], [-.08, .1]];
const HP3 = [[-.12, -.1], [.02, -.135], [.1, -.3], [.17, -.44], [.32, -.545], [.58, -.575, 1], [.44, -.45], [.35, -.36], [.3, -.29, 1], [.36, -.3], [.46, -.315], [.62, -.3, 1], [.46, -.16], [.33, -.03], [.27, .07], [.32, .2], [.43, .36], [.6, .54, 1], [.36, .5], [.19, .41], [.05, .17], [-.12, .1]];
const HR3 = [[-.1, -.12], [.06, -.17], [.17, -.25], [.29, -.33], [.41, -.37], [.56, -.36, 1], [.44, -.26], [.35, -.17], [.33, -.11, 1], [.52, -.13], [.72, -.1], [.95, -.0, 1], [.72, .05], [.55, .06], [.42, .075, 1], [.55, .12], [.7, .2], [.87, .32, 1], [.62, .27], [.4, .22], [.12, .17], [-.1, .12]];
const HG3 = [[-.1, -.12], [.06, -.18], [.17, -.24], [.27, -.3], [.38, -.31], [.5, -.24, 1], [.4, -.2], [.32, -.15], [.32, -.09, 1], [.47, -.13], [.64, -.1], [.76, .06, 1], [.62, .03], [.5, .04], [.4, .07, 1], [.5, .1], [.6, .17], [.66, .33, 1], [.52, .27], [.36, .22], [.12, .17], [-.1, .12]];
const CLAWS = { plant: HP3, reach: HR3, hold: HG3 };
function claw(c, W, ang, u, o = {}) {   // u = points 0..1
  const k = c.k * (o.size ?? 1), side = o.side ?? 1, a = ang * D, ca = Math.cos(a), sa = Math.sin(a), T = (p) => { const x = p[0] * k, y = p[1] * k * side; return [W[0] + x * ca - y * sa, W[1] + x * sa + y * ca, ...(p[2] ? [1] : [])]; };
  const Ka = CLAWS[o.kind ?? "reach"], ku = clamp(o.ku ?? 0), B0 = o.kindTo && ku > 0 ? Ka.map((p, i) => [...l2(p, CLAWS[o.kindTo][i], ku).slice(0, 2), ...(p[2] ? [1] : [])]) : Ka, rs = o.raise ?? [0, 0, 0], B = rs.some((q) => q) ? B0.map((p, i) => { const lb = i >= 3 && i <= 7 ? 0 : i >= 9 && i <= 13 ? 1 : i >= 15 && i <= 18 ? 2 : -1; if (lb < 0 || !rs[lb]) return p; const pv = [[.2, -.2], [.32, -.02], [.3, .14]][lb], q = [30, 34, -34][lb] * -rs[lb] * D, x = p[0] - pv[0], y = p[1] - pv[1]; return [pv[0] + x * Math.cos(q) - y * Math.sin(q), pv[1] + x * Math.sin(q) + y * Math.cos(q), ...(p[2] ? [1] : [])]; }) : B0, st = o.stiff, LV = [0, 1, 2].map((l) => st != null ? u * clamp(st * 3 - l) : u), pts = HM.map((p, i) => { const q = B[i], lobe = i >= 3 && i <= 7 ? 0 : i >= 9 && i <= 13 ? 1 : i >= 15 && i <= 18 ? 2 : -1; const v = lobe >= 0 ? LV[lobe] : u; return [lerp(p[0], q[0], v), lerp(p[1], q[1], v), ...(q[2] && v > .5 ? [1] : [])]; });
  const d = path(pts.map(T)), dOpen = path(pts.map(T), false), id = JS.uid("k"), w = c.w, sk = o.skin ?? c.skin, f = mix(sk.f, M.claw, u), s = mix(sk.s, M.clawD, u * .7);
  let g = fillD(path([[.1, .3], [.24, .06], [.5, .1], [.6, .0], [.9, .1], [.9, .6], [.0, .6]].map(T)), s, .55 * (1 - u));
  if (u > .3) g += fillD(path((side > 0 ? [[.0, .3], [.1, .1], [.24, .06], [.3, .1], [.42, .3], [.9, .6], [.3, .8]] : [[.0, -.3], [.1, -.1], [.2, -.1], [.3, -.2], [.5, -.4], [.9, -.7], [.2, -.8]]).map((q) => T(side > 0 ? q : [q[0], q[1] ]))), mix(M.claw, E.ink, .4), u * .8);
  if (o.grey > 0) { const xf = lerp(.62, -.18, clamp(o.grey)), Z = Array.from({ length: 11 }, (_, i) => T([xf + (i % 2 ? .035 : -.035) * (.4 + 1.2 * hash(i * 3.7 + 5)), -.5 + i * .1])); const gf = mix(skinAt(1, 1).f, M.claw, u), gs = mix(M.deadS, E.ink, .35); g += fillD(path([...Z.map((p, i) => i % 10 ? p : [...p, 1]), [...T([1.3, .6]), 1], [...T([1.3, -.6]), 1]]), gf) + strokeD(path(Z, false), gs, w * .9); }
  if (u > .05) {   // the lobes run out into the dark: a ragged hard edge, no nails
    for (const [r, t, m, lb] of [[4, 5, 0, 0], [10, 11, 0, 1], [16, 17, 0, 2]]) { const tip = pts[t], root = l2(pts[t - 2] ?? tip, pts[t + 2], .5), dx = tip[0] - root[0], dy = tip[1] - root[1], q = (al, ac) => T([root[0] + dx * al - dy * ac, root[1] + dy * al + dx * ac]); g += fillD(path([q(.12, -.9), q(.24, -.5), [...q(.1, -.2), 1], q(.2, 0), [...q(.08, .22), 1], q(.26, .5), q(.14, .9), [...q(1.3, .7), 1], [...q(1.3, -.7), 1]]), M.clawD, LV[lb] * .92); }
    if (!c.small) g += (o.kind === "plant" ? [[[.0, -.1], [.12, -.16], [.26, -.33]], [[.12, -.16], [.2, -.27]], [[-.02, -.02], [.14, -.04], [.27, -.12]], [[.14, -.04], [.2, .02]], [[0, .08], [.13, .14], [.27, .32]], [[.13, .14], [.17, .25]]] : [[[0, -.09], [.09, -.12], [.2, -.22]], [[-.02, -.01], [.12, -.03], [.3, -.03]], [[.12, -.03], [.2, .02]], [[0, .07], [.12, .1], [.3, .14]]]).map((A) => taperLine(A.map(T), w * .5, { col: M.clawL, op: u * .85, b: .5 })).join("");
  }
  const tip = T(pts[11]), palm = T([.27, 0]);
  if (o.owner) logHand({ owner: o.owner, wrist: W, tip, grip: palm, pose: "palm", headH: c.k * .9, big: true, holds: o.holds, touch: o.touch, cover: o.cover });
  const rimP = side > 0 ? pts.slice(0, 6) : pts.slice(16, 22);
  return { svg: `<path d="${dOpen}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><path d="${d}" fill="${f}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${g}</g>` + (u > .5 && c.ice > .5 ? iceEdge(sample(pts.slice(1, 5).map(T).map((p) => p.slice(0, 2)), 5), .03 * k, Math.max(1.5, .012 * k), 7 + (o.seed ?? 0), { op: u, inside: .2, side }) + iceEdge(sample(pts.slice(18, 21).map(T).map((p) => p.slice(0, 2)), 5), .03 * k, Math.max(1.5, .012 * k), 9, { op: u, inside: .2, side }) : ""), at: { wrist: W, palm, tip, grip: palm } };
}
// the patch Mom sewed on his left sleeve. torn: one corner hangs, the hole is dark, the threads swing free
function sewn(c, pc, R, deg) {
  const pa = deg * D, tn = c.torn, w = c.w, k = c.k, q = (x, y) => [pc[0] + (x * Math.cos(pa) - y * Math.sin(pa)) * R, pc[1] + (x * Math.sin(pa) + y * Math.cos(pa)) * R];
    let g = "";
    const lo = Math.cos(pa) < -.3 ? 1 : -1, fold = (x, y) => [x * (1 - 0) , y];   // which corner tears: the one that hangs lowest
    const tearC = Math.sin(pa) > .6 ? [1, c.f > 0 ? -1 : -1] : [.2, lo > 0 ? -1 : 1], K = [Math.sign(tearC[0]) || 1, tearC[1]];
    if (tn > .02) { const H = [[-.15, 1.0], [.5, 1.3], [1.22, 1.18], [1.42, .5], [1.05, -.3], [.55, -.1], [.25, .45]].map(([x, y], i) => [...q(K[0] * x, K[1] * y), ...(i % 2 ? [1] : [])]); g += fillD(path(H), E.ink, clamp(tn * 1.5)) + fillD(path([[.35, .8], [.75, .95], [1.1, .6], [.9, .15], [.55, .3]].map(([x, y]) => q(K[0] * x, K[1] * y))), c.skin.s, tn); }
    const PQ = [[-1, -1], [0, -1.04], [1, -.95], [1.02, lerp(0, -.35, tn)], [lerp(.97, .42, tn), lerp(.97, .3, tn)], [lerp(0, -.3, tn), 1.03], [-1, .97], [-1.04, 0]], fl = PQ.map(([x, y], i) => [...q(K[0] * x, K[1] * y), ...(i % 2 ? [] : [1])]);
    g += `<path d="${path(fl)}" fill="${M.patch}" stroke="${E.ink}" stroke-width="${f1(w * .8)}"/>`;
    if (tn > .1) g += `<path d="${poly([[1.02, -.35], [.42, .3], [-.3, 1.03], [.05, .0]].map(([x, y]) => q(K[0] * x, K[1] * y)))}" fill="${mix(M.patch, E.ink, .35)}" stroke="${E.ink}" stroke-width="${f1(w * .8)}" stroke-linejoin="round" opacity="${f1(tn * 10) / 10}"/>`;
    const n4 = [[-1, -1, 1, 0, 0, -1], [1, -1, 0, 1, 1, 0], [1, 1, -1, 0, 0, 1], [-1, 1, 0, -1, -1, 0]]; let sti = "";
    n4.forEach(([x, y, dx, dy, nx, ny], s) => { for (let i = 0; i < 4; i++) { const e = (i + .5) / 4 * 2, px = x + dx * e, py = y + dy * e; const mx = (px * K[0] + py * K[1]); if (tn > .4 && mx > .35) continue; const a = q(px + nx * .2, py + ny * .2), b = q(px - nx * .16, py - ny * .16); sti += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; } }); g += strokeD(sti, M.patchT, w * .75);
    if (tn > .3 && !c.small) for (let i = 0; i < 5; i++) { const s0 = q(K[0] * (.1 + i * .28), K[1] * (1.1 - i * .3)), l = (.2 + .34 * hash(i * 5.3 + 1)) * k * tn, sw = .025 * k; g += taperLine([s0, [s0[0] + sw * (i % 2 ? 1 : -1), s0[1] + l * .35], [s0[0] - sw * (i % 2 ? .6 : -1), s0[1] + l * .7], [s0[0] + sw * .6, s0[1] + l]], w * .95, { col: i % 2 ? M.patchT : E.ink, a: 0, b: .3 }); }
  return g;
}
// ================================================================ one arm: sleeve (tube through 2-3 points), cuff, patch, forearm, hand
function arm(c, o) {   // o: { S shoulder, W wrist (screen), EL elbow (screen, optional), ws, wc half widths hh, cuffAt 0..1 where the sleeve ends, ang, side, kind, pose, patch, owner, clouds: [[u, r], ..], bareRoot }
  const { k, w } = c, S = o.S, W = o.W, C = sample(o.EL ? [S, o.EL, W] : [S, l2(S, W, .34), l2(S, W, .67), W], 8), n = C.length - 1, cu = o.cuffAt ?? lerp(.93, .82, c.pts), ws = (o.ws ?? .27) * k, wc = (o.wc ?? .2) * k, ln = C.reduce((a, p, i) => i ? a + dist(p, C[i - 1]) : 0, 0);
  const nrm = (i) => { const a = C[Math.max(0, i - 1)], q = C[Math.min(n, i + 1)], l = dist(a, q) || 1; return [-(q[1] - a[1]) / l, (q[0] - a[0]) / l]; }, hw = (u) => { const q = clamp(u / cu); return lerp(ws, wc, sm(0, .85, q)) + .035 * k * sm(.8, 1, q); };
  const at = (u, v) => { const i = clamp(u, 0, 1) * n, j = Math.min(n - 1, Math.floor(i)), p = l2(C[j], C[j + 1], i - j), q = l2(nrm(j), nrm(j + 1), i - j), h = hw(u); return [p[0] + q[0] * h * v, p[1] + q[1] * h * v]; };
  const dirU = (u) => { const a = at(Math.max(0, u - .03), 0), b = at(Math.min(1, u + .03), 0); return dirOf(a, b); };
  const U = [0, .1, .22, .36, .5, .64, .78, .9, 1].map((q) => q * cu), sideA = U.map((u) => at(u, -1)), sideB = U.map((u) => at(u, 1)), da = dirU(cu) * D, bow = (v, q = .07) => add(at(cu, v), [Math.cos(da) * q * k * (1 - v * v), Math.sin(da) * q * k * (1 - v * v)]);
  const ang = o.ang ?? dirOf(at(cu, 0), W);
  // forearm out of the sleeve
  const fw = lerp(.115, .13, c.pts) * k, f0 = at(cu - .1, 0), FA = tubePts(sample([f0, l2(f0, W, .5), add(W, [Math.cos(ang * D) * .05 * k, Math.sin(ang * D) * .05 * k])], 3), (u) => fw * lerp(1, .94, u), { tip: false }), fid = JS.uid("f");
  const fSk = mix(c.skin.f, M.claw, 0), H = c.pts > .02 || o.morph ? claw(c, W, ang, c.pts, { ...o, owner: o.owner }) : (() => { const h = hand(o.pose ?? "rest", { x: W[0], y: W[1], k, ang, side: o.side ?? 1, who: "dad", size: o.size, skin: { f: c.skin.f, s: mix(c.skin.f, c.skin.s, .75) }, light: c.lit, owner: o.owner, fdir: dirOf(f0, W), stub: { len: .06 * k }, grey: o.grey > 0 ? { u: o.grey, f: skinAt(0, 1).f, s: skinAt(0, 1).s } : null, holds: o.holds, touch: o.touch, to: o.to2, u: o.u, big: true }); return { ...h, svg: h.svg }; })();
  const veins = c.pts > .3 && !c.small ? [[-.4, .3], [.1, -.2], [.5, .5]].map(([a, b], i) => { const p = (u, v) => { const q = l2(at(cu, 0), W, u), nn = [-Math.sin(ang * D), Math.cos(ang * D)]; return [q[0] + nn[0] * v * fw, q[1] + nn[1] * v * fw]; }; return taperLine([p(0, a), p(.5, (a + b) / 2 + .15), p(1.05, b)], w * .5, { col: i === 1 ? M.vein : mix(c.skin.s, E.ink, .5) }); }).join("") : "";
  const fore = `<path d="${path(FA)}" fill="${c.skin.f}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><clipPath id="${fid}"><path d="${path(FA)}"/></clipPath><g clip-path="url(#${fid})">${strokeD(path(FA.slice(Math.floor(FA.length / 2)), false), c.skin.s, fw * .8)}${veins}${strokeD(path([bow(-1, .1), bow(0, .1), bow(1, .1)], false), mix(c.skin.s, E.ink, .5), w * 3.5)}</g>`;
  // the sleeve
  const id = JS.uid("s"), OPEN = [...sideA.slice(0, -1), [...sideA[8], 1], bow(-.6), bow(0), bow(.6), [...sideB[8], 1], ...sideB.slice(0, -1).reverse()], d0 = dirU(.02) * D, back0 = (q, v) => { const p = at(0, v); return [p[0] - Math.cos(d0) * ws * q, p[1] - Math.sin(d0) * ws * q]; }, SL = [back0(.75, 0), back0(.5, -.75), ...OPEN, back0(.5, .75)], sd = path(SL), so = path(OPEN, false), low = Math.abs(dirU(.5)) > 90 ? -1 : 1, hang = Math.abs(Math.sin(dirU(.5) * D)) > .75, dk = hang ? (c.lit > 0 ? 1 : -1) * (Math.sin(dirU(.5) * D) > 0 ? 1 : -1) : low;
  const band = [...[-1.1, -.55, 0, .55, 1.1].map((v) => at(cu * .84, v)), ...[1.1, .6, 0, -.6, -1.1].map((v) => bow(v))], cl = (u) => [-1.1, -.55, 0, .55, 1.1].map((v) => add(at(cu * u, v), [Math.cos(da) * .07 * k * (1 - Math.min(1, v * v)), Math.sin(da) * .07 * k * (1 - Math.min(1, v * v))]));
  let g = fillD(sd, c.robe) + fillD(path([at(0, dk * 1.3), at(.05, dk * .45), at(.4, dk * .5), at(.7, dk * .3), at(1, dk * .5), at(1, dk * 1.4), at(.5, dk * 1.4)]), c.robeD, .9);
  for (const [u, r, a] of o.clouds ?? [[.42, .3]]) g += cloud(c, at(cu * u, 0), r * k, (a ?? 0) + (hang ? 0 : dirU(u) + (Math.abs(dirU(u)) > 90 ? 180 : 0)));
  // cuff: scallops, gold, dots, gold
  const c0 = cl(.76), c1 = cl(.985); g += fillD(path([...scallop(c0, 4, .06 * k, 1).map((p) => p), ...c1.slice().reverse()]), M.bandB) + strokeD(path(scallop(c0, 4, .06 * k, 1), false), M.trim, w * 1.1) + strokeD(path(cl(.865), false), M.trim, w * 1.3) + dots(c, [-.72, -.36, 0, .36, .72].map((v) => { const p = at(cu * .925, v); return add(p, [Math.cos(da) * .055 * k, Math.sin(da) * .055 * k]); }), w * 1.05) + strokeD(path(c1, false), M.trim, w * 2.2);
  if (!c.small) g += [[.16, .7, .3, .2], [.3, -.8, .4, -.1], [.52, .75, .44, .1]].map(([a, b, e, d2]) => taperLine([at(cu * a, b), at(cu * (a + e) / 2, (b + d2) / 2), at(cu * e, d2)], w * .7, { col: E.ink })).join("");
  // the patch Mom sewed. torn: open, threads hang
  let over = "";
  if (o.patch) { const pu = cu * (o.patchAt ?? .5), pc = at(pu, o.patchV ?? -.05); over += sewn(c, pc, .15 * k, dirU(pu)); }
  const sl = `<path d="${so}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${sd}"/></clipPath><g clip-path="url(#${id})">${g}</g>`;
  let capS = ""; if (o.cap) { const cu1 = o.cap === true ? .24 : o.cap, m1 = 1.1, row = [-1, -.5, 0, .5, 1].map((v) => { const p = at(cu1, v * m1), q = dirU(cu1) * D; return [p[0] + Math.cos(q) * .06 * k * (1 - v * v), p[1] + Math.sin(q) * .06 * k * (1 - v * v)]; }), YL = scallop(row, 4, .07 * k, -1), sA = [at(0, -m1), at(cu1 * .5, -m1)], sB = [at(cu1 * .5, m1), at(0, m1)], cp = [back0(.85, 0), back0(.6, -.8), ...sA, ...YL, ...sB, back0(.6, .8)], cd = path(cp), cid = JS.uid("s");
    capS = strokeD(path([...sA, YL[0]], false) + path([YL[YL.length - 1], ...sB], false), E.ink, w * 2) + `<path d="${cd}" fill="${c.robe}"/><clipPath id="${cid}"><path d="${cd}"/></clipPath><g clip-path="url(#${cid})">${fillD(path([at(cu1 * .62, -1.4), at(cu1 * .7, 0), at(cu1 * .62, 1.4), at(cu1 * 1.6, 1.4), at(cu1 * 1.6, -1.4)]), M.bandB)}${fillD(path([at(0, dk * 1.4), at(0, dk * .5), at(cu1, dk * .55), at(cu1 * 1.5, dk * 1.5)]), c.robeD, .55)}${cloud(c, at(cu1 * .34, 0), .2 * k, hang ? 0 : dirU(.1) + (Math.abs(dirU(.1)) > 90 ? 180 : 0))}</g>` + strokeD(path(YL, false), E.ink, w * 2.8) + strokeD(path(YL, false), M.trim, w * 1.8); }
  // cold: a rim on the upper side, icicles under the cuff and the sleeve
  let ice = ""; if (c.ice > .55 && !c.small) { const up = hang ? -dk : -low; ice += iceEdge([.06, .2, .4, .6, .75].map((u) => at(cu * u, up)), .045 * k, Math.max(1.4, .01 * k), 11 + (o.seed ?? 0), { side: up * 1 > 0 ? -1 : 1, inside: .15 }); if (c.em > .3 || c.ice > .8) { const cc = hang ? [-.85, -.45, .8] : [low * .98]; for (const v of cc) { const p = hang ? add(at(cu, v), [0, .03 * k]) : at(cu * .96, v); ice += icicle(p[0], p[1], (.12 + .12 * hash(v * 7 + (o.seed ?? 1))) * k * (.4 + .6 * c.em), .016 * k); } if (!hang) for (const u of [.3, .55]) { const p = at(cu * u, low); ice += icicle(p[0], p[1], (.08 + .13 * hash(u * 17)) * k * (.35 + .65 * c.em), .015 * k); } } }
  if (o.owner) logArm({ owner: o.owner, shoulder: S, elbow: o.EL ?? null, wrist: W, headH: k, headW: k * .8, sleeveW: ws * 2, cuff: at(cu, 0), glove: null, side: true, creature: true, edge: true, under: o.under });
  return { svg: fore + sl + H.svg + over + capS + ice, fore, sleeve: sl + over + capS + ice, hand: H.svg, at: H.at, atU: at };
}
// ================================================================ ribs and collarbones of EMPTY: skin bars over the dark, r = how far they stand out
function ribCage(c, box, n, o = {}) {   // box: [top, side] typed outline in hh; bars: list of [a, m, b]
  const g = fillD(path(c.P(box)), mix(E.ink, M.maw, .5)), k = c.k; let s = g;
  for (const [a, m, b] of n) { const C = sample(c.P([a, m, b]), 6), th = (o.th ?? .055) * k * lerp(.72, 1.12, c.ribs); s += `<path d="${path(tubePts(C, (u) => th * (.35 + .65 * Math.sin(Math.PI * clamp(.12 + u * .8))), { tip: false }))}" fill="${c.skin.f}" stroke="${E.ink}" stroke-width="${f1(c.w)}"/>` + (c.small ? "" : `<path d="${path(tubePts(C.map((p) => [p[0], p[1] + th * .45]), (u) => th * .33 * Math.sin(Math.PI * clamp(u)), { tip: false }))}" fill="${c.skin.s}"/>`); }
  return s;
}
const horn = (c, A, lines = []) => { const d = path(c.P(A)), id = JS.uid("o"); return `<path d="${d}" fill="${c.skin.f}" stroke="${E.ink}" stroke-width="${f1(c.w * 2)}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${lines.map(([L, q]) => q === "s" ? fillD(path(c.P(L)), c.skin.s) : taperLine(c.P(L), c.w * q, { col: E.ink })).join("")}</g>`; };
const iceOn = (c, L, a = .06, wd = .013, seed = 1, o = {}) => c.small ? (c.ice < .3 ? "" : strokeD(path(c.P(L), false), M.ice, c.w * .9)) : c.ice < .3 ? "" : iceEdge(sample(c.P(L).map((p) => p.slice(0, 2)), 6), a * c.k * (.5 + .5 * c.ice), Math.max(1.5, wd * c.k * c.ice), seed, { side: c.f, inside: .2, core: c.k > 260, op: c.ice, ...o });

// ================================================================ the poses
const HEADKEYS = ["state", "awake", "empty", "eyesOut", "pin", "look", "cross", "slit", "nostril", "jaw", "crack", "throat", "frost", "talk", "expr", "blink", "t", "seed", "paper", "paperSuck", "light", "dark", "under"];
function headOf(c, def = {}) {
  const st = c.st, o = {}; for (const q of HEADKEYS) if (st[q] !== undefined) o[q] = st[q];
  const hd = st.neckTo ?? st.head; return dadHead({ ...o, x: hd[0], y: hd[1], k: c.k, yaw: (st.yaw ?? (def.yaw ?? 0) * c.f), pitch: st.pitch ?? def.pitch ?? 0, roll: (st.roll ?? (def.roll ?? 0) * c.f) });
}
const headShift = (c) => c.st.neckTo ? [(c.st.neckTo[0] - c.X) / c.k * c.f, (c.st.neckTo[1] - c.Y) / c.k] : [0, 0];
// wrist of an arm: rest point (hh) -> wished wrist / grip
const thumbUp = (c) => -c.f;   // side of a hand that reaches toward the front with its thumb on top
function wristOf(c, a, rest, S) {
  const R = c.T(rest); if (!a || (!a.wrist && !a.grip)) return R; let W = a.wrist;
  if (!W) { const pz = a.pose ?? "flat", g = c.pts > .5 ? [.5, 0] : HANDS[pz].grip, q = SIZE.dad * c.k * (a.size ?? 1), side = a.side ?? thumbUp(c), sh = c.T(S); let an = (a.ang ?? dirOf(sh, a.grip)) * D; for (let i = 0; i < 4; i++) { W = [a.grip[0] - (g[0] * Math.cos(an) - g[1] * side * Math.sin(an)) * q, a.grip[1] - (g[0] * Math.sin(an) + g[1] * side * Math.cos(an)) * q]; if (a.ang == null) an = dirOf(sh, W) * D; } a._ang = an / D; }
  return l2(R, W, clamp(a.mix ?? 1));
}
const fin = (c, h, L, A) => {
  const n = A.near?.at, f = A.far?.at, both = [n, f].filter(Boolean).sort((a, b) => a.palm[0] - b.palm[0]);
  const defs = c.uses.def ?? ""; const o = { back: L.back ?? "", front: L.front ?? "", handsUnder: L.handsUnder ?? "", hands: L.hands ?? "" }; if (defs) { const first = ["back", "front", "handsUnder", "hands"].find((q) => o[q].includes("<use")); if (first) o[first] = defs + o[first]; }
  for (const q of ["back", "front", "handsUnder", "hands"]) if (o[q]) o[q] = thrift(o[q]);
  return { ...o, at: { ...(h?.at ?? {}), handL: both[0]?.palm, handR: (both[1] ?? both[0])?.palm, near: n, far: f, headAt: { x: (c.st.neckTo ?? c.st.head)[0], y: (c.st.neckTo ?? c.st.head)[1], k: c.k }, ...(L.at ?? {}) } };
};
// ---- body A: arched in from the upper right (hang, snap)
function bodyHang(c) {
  const e = c.em, b = c.st.sniff ? -.03 * c.st.sniff : 0, up = -.02 * c.br + b;
  const O = [[.98, -.34, 1], [1.16, -.56 + up], [1.45, -.7 + up], [1.85, -.7 + up], [2.3, -.55], [2.75, -.3, 1], [2.75, 3.4, 1], [.98, 3.4, 1], [1.0, 2.2], [1.03, 1.3], [1.02, .85], [.93, .5, 1], [.9, .1]];
  const yk = [[1.0, .5], [1.3, .52], [1.62, .42], [2.0, .3], [2.6, .2]];
  let inn = shade(c, [[[.8, .4], [1.35, .55], [1.32, 1.4], [1.24, 2.4], [1.3, 3.5], [.8, 3.5]], [[1.9, 1.2], [2.1, 1.6], [2.0, 3.5], [1.7, 3.5], [1.75, 2]]], .85);
  inn += folds(c, [[[1.5, .7], [1.42, 1.3], [1.46, 2.4]], [[1.3, 1.0], [1.22, 1.7], [1.26, 2.3]]]);
  inn += cloud(c, c.T([1.3, 1.62]), .3 * c.k) + cloud(c, c.T([1.32, 2.5]), .3 * c.k);
  inn += gold(c, c.P([[1.02, .8], [1.09, 1.5], [1.08, 2.4], [1.08, 3.5]]), .8) + dots(c, Array.from({ length: 12 }, (_, i) => c.T([1.17, 1.0 + i * .2])), c.w);
  let g = cloth(c, c.P(O), inn);
  // yoke: clouds over the shoulder, scalloped gold edge
  const yl = scallop(c.P(yk).slice(), 6, .12 * c.k, 1), Y = [...c.P([[.97, .36, 1], [1.0, -.32, 1], [1.16, -.55 + up], [1.45, -.69 + up], [1.85, -.69 + up], [2.3, -.54], [2.7, -.3, 1], [2.6, .2, 1]]), ...yl.slice(1).reverse()];
  const yid = JS.uid("y"), yd = path(Y); g += `<clipPath id="${yid}"><path d="${yd}"/></clipPath><path d="${yd}" fill="${c.robe}"/><g clip-path="url(#${yid})">${fillD(path([...c.P([[.9, .25], [1.3, .3], [1.62, .2], [2.0, .08], [2.6, 0]]), ...c.P([[2.6, .5], [1.6, .7], [.9, .7]])]), M.bandB)}${cloud(c, c.T([1.5, -.08]), .34 * c.k, -8)}${cloud(c, c.T([2.15, -.2]), .3 * c.k, -8)}</g>${strokeD(path(yl, false), E.ink, c.w * 3)}${strokeD(path(yl, false), M.trim, c.w * 1.9)}`;
  const inside = [[.98, -.34], [.86, -.18], [.84, .1], [.88, .38], [.95, .48], [1.06, .3], [1.1, .05], [1.07, -.2]];
  const cavity = fillD(path(c.P(inside)), mix(E.ink, M.lining, .6));
  const hrn = e > .02 ? horn(c, [[1.02, -.3, 1], [1.12, lerp(-.5, -.86, e)], [1.22, lerp(-.56, -1.06, e), 1], [1.4, lerp(-.6, -.86, e)], [1.6, -.5, 1]], [[[[1.2, -1.0], [1.24, -.7], [1.2, -.4], [1.6, -.4], [1.5, -.8]], "s"], [[[1.2, -.95], [1.14, -.7], [1.12, -.45]], .8], [[[1.26, -.9], [1.34, -.7], [1.36, -.5]], .7]]) + horn(c, [[1.5, -.56, 1], [1.72, lerp(-.66, -.95, e)], [1.86, lerp(-.68, -1.0, e), 1], [2.0, lerp(-.6, -.8, e)], [2.1, -.5, 1]], [[[[1.85, -1], [1.88, -.7], [1.84, -.4], [2.2, -.4]], "s"]]) : "";
  const iceS = iceOn(c, [[1.05, -.42], [1.2, -.58 + up], [1.45, -.71 + up], [1.85, -.71 + up], [2.3, -.56]], .07, .014, 21) + (e > .3 ? iceOn(c, [[1.04, -.36], [1.13, -.86], [1.22, -1.06], [1.4, -.86]], .05, .012, 22) : "");
  const cx = c.ice > .5 && !c.small ? [[1.25, .62, .1], [1.72, .54, .16], [1.45, .6, .2]].map(([x, y, l]) => icicle(...c.T([x, y]), l * c.k * (.6 + .6 * e), .015 * c.k)).join("") : "";
  return { back: hrn, robe: g + iceS + cx, cavity, collar: gold(c, c.P([[1.0, -.34], [1.09, -.2], [1.12, .05], [1.07, .32], [.95, .49]]), 1.1), collarB: gold(c, c.P([[1.0, -.34], [.87, -.18], [.85, .1], [.89, .38], [.95, .49]]), 1.1) };
}
const HX = -.03;   // the body stands this far further left than typed
function hang(c0, drop = 0) {
  const c = { ...c0 }; c.T = (p) => c0.T([p[0] + HX, p[1], p[2]]); c.P = (L) => L.map(c.T); c.inv = (p) => { const q = c0.inv(p); return [q[0] - HX, q[1]]; };
  const st = c.st, B = bodyHang(c), S1 = [1.52, .42], S2 = [1.2, .24], rot = (S, W, u) => { const dx = W[0] - S[0], dy = W[1] - S[1], l = Math.hypot(dx, dy), a0 = Math.atan2(dy, dx) - (dy < 0 ? -2 * Math.PI : 0), a = lerp(a0, Math.PI / 2 + .02, u); return [S[0] + Math.cos(a) * l, S[1] + Math.sin(a) * l]; };
  const sn = (st.sniff ?? 0) * -.012, cl = c.pts > .5, W1 = rot(S1, [(cl ? -.36 : -.5) - HX, .72 + sn], drop), W2 = rot(S2, [(cl ? -.4 : -.54) - HX, .35 + sn], drop), sz = lerp(.8, 1, drop);
  const near = arm(c, { S: c.T(S1), W: wristOf(c, st.near, W1, S1), ws: .28, wc: .19, clouds: [[.6, .28]], patch: true, patchAt: .36, patchV: -.1, owner: "dad.near", side: c.f, pose: "flat", kind: "hold", kindTo: "reach", ku: drop, size: c.pts > .5 ? sz : 1, cap: .2, seed: 1 });
  const far = arm(c, { S: c.T(S2), W: wristOf(c, st.far, W2, S2), ws: .25, wc: .18, clouds: [[.5, .28]], owner: "dad.far", side: c.f, pose: "flat", kind: "hold", kindTo: "reach", ku: drop, size: c.pts > .5 ? sz : 1, seed: 4, under: true });
  const hs = headShift(c), h = headOf(c, { yaw: drop > 0 ? lerp(-35, st.snapTo ?? 95, drop) : c.em > .5 ? -22 : -32, pitch: lerp(c.em > .5 ? 6 : 12, 0, drop), roll: lerp(c.em > .5 ? -13 : 4, 0, drop) });
  const nk = neck(c, c.T([1.08, .06]), l2(h.at.nape, h.at.neckTop, .5), { bend: [c.f * .02, -.24 - .08 * c.em], back: c.f * 1, wB: .33, wT: .21 });
  return fin(c, h, { back: far.svg, front: B.back + B.cavity + B.collarB + nk + B.robe + B.collar + near.svg + h.front, at: { neck: c.T([1.0, .08]), chest: c.T([1.1, .9]) } }, { near, far });
}
// ---- body B: upright, from the front (plank, shoulder, post behind)
function bodyFront(c, o = {}) {
  const e = c.em, ch = -.015 * c.br, bust = c.k > 380, yB = bust ? 3.2 : 5.42, sl = lerp(0, -.1, e), hw = bust ? .66 : .74;
  const O = [[-.24, .58, 1], [-.5, .7 + sl + ch], [-.76, .88 + sl + ch], [-.86, 1.15], [-.68, 1.7], [-.62, 2.6], [-hw, yB, 1], [0, yB + .06], [hw, yB, 1], [.62, 2.6], [.68, 1.7], [.86, 1.15], [.76, .88 + sl + ch], [.5, .7 + sl + ch], [.24, .58, 1], [0, .74]];
  const L = -c.lit * c.f; let inn = shade(c, [[[L * .34, .9], [L * .42, 1.8], [L * .36, 3], [L * .42, 5.6], [L * 1, 5.6], [L * 1, .8]]], .85);
  inn += folds(c, [[[-.5, 1.5], [-.44, 2.3], [-.46, 3.4]], [[.5, 1.6], [.45, 2.5], [.47, 3.6]], ...(bust ? [] : [[[-.5, 3.4], [-.54, 4.2], [-.56, 4.8]], [[.52, 3.5], [.55, 4.2], [.57, 4.9]]])]);
  // the panel down the front (key-I7): clouds, diamonds, two rows of dots
  const y1 = bust ? 3.2 : 4.5; inn += fillD(poly(c.P([[-.3, .7], [.3, .7], [.33, y1 + .3], [-.33, y1 + .3]])), M.lining, .75);
  const nC = bust ? 3 : 4; for (let i = 0; i < nC; i++) { const y = 1.32 + i * .82; inn += cloud(c, c.T([0, y]), .25 * c.k) + fillD(poly(c.P([[0, y + .32], [.045, y + .4], [0, y + .48], [-.045, y + .4]])), M.trim); }
  inn += dots(c, Array.from({ length: Math.round((y1 - .95) / .155) }, (_, i) => [c.T([-.31, .98 + i * .155]), c.T([.31, .98 + i * .155])]).flat(), c.w * .95);
  if (!bust) inn += waveBand(c, c.P([[-hw, yB], [0, yB + .06], [hw, yB]]).sort((a, b) => a[0] - b[0]), .72 * c.k, 6);
  let feet = ""; if (!bust) { for (const s of [-1, 1]) { feet += `<path d="${path(c.P([[s * .06, 5.3, 1], [s * .42, 5.3, 1], [s * .4, 5.92, 1], [s * .08, 5.92, 1]]))}" fill="${mix(M.lining, E.ink, .5)}" stroke="${E.ink}" stroke-width="${f1(c.w * 2)}"/><path d="${path(c.P([[s * .05, 5.86], [s * .24, 5.8], [s * .42, 5.88], [s * .5, 6.0], [s * .48, 6.1, 1], [s * .04, 6.1, 1]]))}" fill="${mix(M.hair, M.robe, .12)}" stroke="${E.ink}" stroke-width="${f1(c.w * 2)}"/>${strokeD(path(c.P([[s * .07, 6.07], [s * .46, 6.07]]), false), M.patch, c.w * .9)}`; logLeg({ owner: `dad.${s < 0 ? "L" : "R"}`, fig: "dad", hip: c.T([s * .25, 3.4]), knee: c.T([s * .25, 4.7]), ankle: c.T([s * .25, 5.92]), heel: c.T([s * .2, 6.08]), toe: c.T([s * .3, 6.1]), headH: c.k, fwd: [0, 0], planted: true, pelvis: c.T([0, 3.3]) }); } }
  const g = feet + cloth(c, c.P(O), inn);
  // yoke
  const YL = scallop(c.P([[-.84, 1.12], [-.5, 1.18], [-.0, 1.2], [.5, 1.18], [.84, 1.12]]).sort((a, b) => a[0] - b[0]), 9, .1 * c.k, 1), Y = [...c.P([[-.24, .6, 1], [-.5, .7 + sl + ch], [-.76, .88 + sl + ch], [-.86, 1.12, 1]]).sort((a, b) => 0), ...(c.f > 0 ? YL : YL.slice().reverse()), ...c.P([[.86, 1.12, 1], [.76, .88 + sl + ch], [.5, .7 + sl + ch], [.24, .6, 1], [0, .76]])], yd = path(Y), yid = JS.uid("y");
  const yoke = `<clipPath id="${yid}"><path d="${yd}"/></clipPath><path d="${yd}" fill="${c.robe}"/><g clip-path="url(#${yid})">${fillD(poly(c.P([[-1, 1.04], [1, 1.04], [1, 1.4], [-1, 1.4]])), M.bandB)}${shade(c, [[[L * .5, .6], [L * .6, 1.3], [L * 1, 1.3], [L * 1, .6]]], .5)}${cloud(c, c.T([-.46, .93]), .22 * c.k, -12 * c.f)}${cloud(c, c.T([.46, .93]), .22 * c.k, 12 * c.f)}</g>${strokeD(path(YL, false), E.ink, c.w * 2.8)}${strokeD(path(YL, false), M.trim, c.w * 1.8)}`;
  const col = gold(c, c.P([[-.27, .56], [-.2, .68], [-.06, .78], [.02, .86], [.03, 1.15]]), 1.15) + gold(c, c.P([[.27, .56], [.2, .68], [.08, .76], [.02, .86]]), 1.15);
  const colB = `<path d="${path(c.P([[-.27, .56], [-.2, .47], [0, .43], [.2, .47], [.27, .56], [.1, .8], [-.05, .8]]))}" fill="${mix(M.lining, E.ink, .3)}" stroke="${E.ink}" stroke-width="${f1(c.w * 1.6)}"/>`;
  const hr = e > .02 ? [-1, 1].map((s) => horn(c, [[s * .2, lerp(1.1, .7, e), 1], [s * .3, lerp(.98, .2, e)], [s * .42, lerp(.92, .02, e), 1], [s * .56, lerp(.98, .3, e)], [s * .74, lerp(1.2, .9, e), 1]], [[[[s * .42, 0], [s * .46, .4], [s * .4, .9], [s * .8, .9], [s * .7, .4]], "s"], [[[s * .4, .12], [s * .33, .4], [s * .3, .7]], .8], [[[s * .45, .2], [s * .55, .45], [s * .58, .7]], .7]])).join("") : "";
  const ice = iceOn(c, [[-.8, .93 + sl], [-.62, .78 + sl], [-.4, .66 + sl]], .06, .013, 31) + iceOn(c, [[.4, .66 + sl], [.62, .78 + sl], [.8, .93 + sl]], .06, .013, 32) + (e > .8 ? [-1, 1].map((s) => iceOn(c, s < 0 ? [[-.52, .3], [-.42, .02], [-.3, .22]] : [[.3, .22], [.42, .02], [.52, .3]], .05, .011, 33 + s, { op: clamp((e - .8) * 5) })).join("") : "");
  return { robe: g, yoke, colB, col, horns: hr, ice };
}
function front(c, o = {}) {
  const st = c.st, B = bodyFront(c), lf = clamp(st.lift ?? 0), h = headOf(c, o.head ?? { yaw: 0 });
  const nk = neck(c, c.T([0, .82]), h.at.neckTop, { back: 1, wB: .24, wT: .2, ice: false, bend: o.bend });
  const mkA = (s, a, name) => { const S = [s * .68, 1.08], rest = o.rest ? o.rest(s) : [s * .8, 3.02]; let R = c.T(rest), kind = "reach", ang; if (name === "near" && lf > 0) { const u = lf, l = 1.94, an = lerp(90, 90 - 62 * s, u) * D; R = c.T([S[0] + Math.cos(an) * l, S[1] + Math.sin(an) * l]); }
    return arm(c, { S: c.T(S), W: a?.wrist || a?.grip ? wristOf(c, a, rest, S) : R, EL: o.EL ? c.T(o.EL(s)) : null, ws: .25, wc: .2, clouds: [[.62, .22, 0]], cap: .18, patch: s > 0, patchAt: .42, owner: `dad.${name}`, side: s * c.f, pose: a?.pose ?? "rest", ang: a?.ang ?? ang, kind, seed: s + 3, cuffAt: o.cuffAt }); };
  const near = mkA(-1, st.near, "near"), far = mkA(1, st.far, "far");
  return { B, h, nk, near, far };
}
function plank(c) { const F = front(c, {}), { B, h, nk, near, far } = F; const s = c.st;
  return fin(c, h, { back: "", front: B.horns + B.colB + nk + (s.near?.hide ? "" : near.svg) + (s.far?.hide ? "" : far.svg) + B.robe + B.yoke + B.col + B.ice + armsOver(c, near, far) + h.front, at: { neck: c.T([0, .7]), chest: c.T([0, 1.3]), feet: c.T([0, 6.1]) } }, { near, far }); }
const armsOver = (c, near, far) => (c.st.near?.hide ? "" : near.svg) + (c.st.far?.hide ? "" : far.svg);
function shoulder(c) { const F = front(c, { head: { yaw: 6, roll: -3, pitch: 3 }, rest: (s) => [s * .66, 2.85], EL: (s) => [s * .9, 1.95] }), { B, h, nk, near, far } = F;
  return fin(c, h, { back: "", front: B.horns + B.colB + nk + B.robe + B.yoke + B.col + B.ice + armsOver(c, near, far) + h.front, at: { neck: c.T([0, .7]), chest: c.T([0, 1.3]) } }, { near, far }); }

// ---- body C: upright, three quarters to the LEFT (awakeBust, sit, hug, over, post side / low)
function bodySide(c, o = {}) {
  const e = c.em, ch = -.015 * c.br, dy = o.dy ?? 0, dx = o.dx ?? 0, yB = o.yB ?? 4.2, q = (L) => L.map(([x, y, z]) => [x + dx, y + dy, ...(z ? [1] : [])]);
  const O = q([[-.16, .7, 1], [-.36, .95], [-.52, 1.3 + ch], [-.56, 1.8], [-.5, 2.5], [-.56, yB, 1], [1.05, yB, 1], [.98, 2.6], [1.06, 1.8], [1.08, 1.3], [.92, .92 + ch], [.62, .68 + ch], [.38, .55, 1], [.12, .74]]);
  const L = c.lit * c.f; let inn = shade(c, [q(L > 0 ? [[-.7, .9], [-.2, 1.2], [-.24, 2], [-.16, 3], [-.2, 4.6], [-.8, 4.6]] : [[1.2, .9], [.62, 1.3], [.7, 2], [.6, 3], [.66, 4.6], [1.3, 4.6]])], .85);
  inn += folds(c, [q([[-.1, 1.5], [-.16, 2.2], [-.12, 3.2]]), q([[.42, 1.9], [.36, 2.6], [.42, 3.6]]), q([[.86, 1.6], [.8, 2.4], [.86, 3.2]])]);
  inn += gold(c, c.P(q([[-.14, .82], [-.3, 1.3], [-.34, 2], [-.3, 3], [-.32, 4.4]])), .8) + dots(c, Array.from({ length: 16 }, (_, i) => c.T(q([[-.2 + .02 * Math.sin(i * .4), 1.15 + i * .19]])[0])), c.w);
  inn += cloud(c, c.T(q([[.12, 2.05]])[0]), .28 * c.k) + cloud(c, c.T(q([[.5, 2.9]])[0]), .3 * c.k) + (yB > 3.5 ? cloud(c, c.T(q([[.0, 3.6]])[0]), .28 * c.k) : "");
  const robe = cloth(c, c.P(O), inn);
  const YL = scallop(c.P(q([[-.5, 1.22], [-.2, 1.3], [.2, 1.36], [.7, 1.34], [1.08, 1.2]])).sort((a, b) => a[0] - b[0]), 8, .11 * c.k, 1), YT = c.P(q([[1.08, 1.2, 1], [.92, .92 + ch], [.62, .68 + ch], [.38, .55, 1], [.12, .76], [-.16, .7, 1], [-.36, .95], [-.5, 1.22, 1]]));
  const yd = path([...(c.f > 0 ? YL : YL.slice().reverse()), ...YT]), yid = JS.uid("y");
  const yoke = `<clipPath id="${yid}"><path d="${yd}"/></clipPath><path d="${yd}" fill="${c.robe}"/><g clip-path="url(#${yid})">${fillD(path(c.P(q([[-.8, 1.1], [.2, 1.23], [1.3, 1.06], [1.3, 1.7], [-.8, 1.7]]))), M.bandB)}${cloud(c, c.T(q([[.58, .98]])[0]), .27 * c.k, 10 * c.f)}${cloud(c, c.T(q([[-.12, 1.05]])[0]), .19 * c.k, -10 * c.f)}</g>${strokeD(path(YL, false), E.ink, c.w * 2.8)}${strokeD(path(YL, false), M.trim, c.w * 1.8)}`;
  const colB = `<path d="${path(c.P(q([[-.19, .68], [-.1, .56], [.1, .47], [.3, .46], [.41, .54], [.3, .72], [.05, .84], [-.1, .82]])))}" fill="${mix(M.lining, E.ink, .3)}" stroke="${E.ink}" stroke-width="${f1(c.w * 1.6)}"/>`;
  const col = gold(c, c.P(q([[.41, .53], [.3, .7], [.1, .8], [-.08, .82], [-.19, .68]])), 1.15);
  const hr = e > .02 ? horn(c, q([[.36, .6, 1], [.44, lerp(.5, .1, e)], [.56, lerp(.55, -.12, e), 1], [.7, lerp(.6, .2, e)], [.98, 1.0, 1]]), [[q([[.55, -.1], [.6, .3], [.5, .9], [1, 1], [.8, .3]]), "s"], [q([[.53, 0], [.46, .3], [.44, .6]]), .8], [q([[.6, .1], [.7, .4], [.72, .7]]), .7]]) + horn(c, q([[-.1, .7, 1], [-.12, lerp(.5, .2, e)], [-.06, lerp(.5, .04, e), 1], [.08, lerp(.5, .3, e)], [.2, .6, 1]]), []) : "";
  const ice = iceOn(c, q([[.42, .54], [.62, .67 + ch], [.92, .91 + ch], [1.07, 1.25]]), .06, .013, 41) + (e > .3 ? iceOn(c, q([[.42, .2], [.56, -.12], [.72, .24]]), .05, .012, 42) : "");
  return { robe, yoke, colB, col, horns: hr, ice, q: (p) => [p[0] + dx, p[1] + dy], neckB: [.12 + dx, .82 + dy] };
}
function awakeBust(c) {
  const st = c.st, B = bodySide(c), S1 = [.52, 1.16], S2 = [-.26, 1.1], h = headOf(c, { yaw: -62 });
  const pull = (S, W, a) => { const w0 = c.inv(W), d = Math.hypot(w0[0] - S[0], w0[1] - S[1]), over = clamp((d - 1.75) / 1), mxx = a?.mix ?? 1; return l2(S, [S[0] - .28, S[1] - .06], over * mxx); };
  const r1 = [.62, 3.0], r2 = [-.36, 2.95], W1 = wristOf(c, st.near, r1, S1), W2 = wristOf(c, st.far, r2, S2);
  const near = arm(c, { S: c.T(pull(S1, W1, st.near)), W: W1, ws: .28, wc: .2, clouds: [[.62, .22]], patch: true, patchAt: .42, cap: .24, owner: "dad.near", side: st.near?.side ?? (st.near ? thumbUp(c) : c.f), pose: st.near?.pose ?? "rest", ang: st.near?.ang ?? st.near?._ang, size: st.near?.size, grey: st.near?.grey ?? st.grey, touch: st.near?.touch, holds: st.near?.holds, seed: 1, to2: st.near?.to2, u: st.near?.u });
  const far = arm(c, { S: c.T(S2), W: W2, ws: .24, wc: .19, clouds: [[.5, .22]], owner: "dad.far", side: st.far?.side ?? (st.far ? thumbUp(c) : c.f), pose: st.far?.pose ?? "rest", ang: st.far?.ang ?? st.far?._ang, size: st.far?.size, grey: st.far?.grey ?? st.grey, touch: st.far?.touch, holds: st.far?.holds, seed: 2, to2: st.far?.to2, u: st.far?.u });
  const nk = neck(c, c.T(B.neckB), h.at.neckTop, { back: c.f, wB: .25, wT: .19, ice: false });
  const nearFore = !(st.near?.hide), farS = st.far?.hide ? "" : far.svg;
  return fin(c, h, { back: "", front: (st.far?.wrist || st.far?.grip ? "" : farS) + B.horns + B.colB + nk + B.robe + (st.far?.wrist || st.far?.grip ? farS : "") + B.yoke + B.col + B.ice + h.front, hands: nearFore ? near.svg : "", at: { neck: c.T([.1, .7]), chest: c.T([-.2, 1.5]) } }, { near, far });
}
function sit(c) {
  const st = c.st, B = bodySide(c, { yB: 3.25 }), h = headOf(c, { yaw: -40, pitch: 6 }), S1 = [.55, 1.16], S2 = [-.24, 1.12];
  const legs = (() => { const F = [[-.4, 2.62], [-.95, 2.66], [-1.22, 2.86], [-1.25, 3.2], [-1.12, 4.6, 1], [-.5, 4.6, 1], [-.55, 3.5], [-.2, 3.3]], N = [[.95, 2.7], [.3, 2.62], [-.45, 2.72], [-.72, 2.95], [-.74, 3.3], [-.66, 4.6, 1], [.08, 4.6, 1], [.02, 3.7], [.3, 3.5], [1.05, 3.5]];
    const f = cloth(c, c.P(F), shade(c, [[[-1.4, 3.2], [-.9, 3.3], [-.86, 4.8], [-.3, 4.8], [-.3, 3], [-1.3, 3.1]]], .7) + waveBand(c, c.P([[-1.14, 4.6], [-.5, 4.6]]), .5 * c.k, 3)), n = cloth(c, c.P(N), shade(c, [[[-.3, 3.3], [.3, 3.2], [1.2, 3.1], [1.2, 3.8], [-.2, 4.8], [-.1, 3.8]]], .8) + cloud(c, c.T([-.3, 3.35]), .28 * c.k, 8) + folds(c, [[[.7, 2.9], [.1, 2.96], [-.4, 3.1]], [[-.45, 3.1], [-.4, 3.7], [-.38, 4.3]]]) + waveBand(c, c.P([[-.68, 4.6], [.1, 4.6]]), .5 * c.k, 4)); return f + n; })();
  const W1 = wristOf(c, st.near, [-.62, 2.2], S1), W2 = wristOf(c, st.far, [-.9, 2.5], S2);
  const el1 = st.near?.straight || st.near?.wrist || st.near?.grip ? bendTo(c, S1, W1, 1.05, -1) : c.T([.62, 2.15]);
  const near = arm(c, { S: c.T(S1), W: W1, EL: el1, ws: .27, wc: .2, clouds: [[.7, .18, 0]], patch: true, patchAt: .48, cap: .22, owner: "dad.near", side: st.near?.side ?? (st.near ? thumbUp(c) : c.f), pose: st.near?.pose ?? "flat", ang: st.near?.ang, size: st.near?.size, grey: st.near?.grey ?? st.grey, touch: st.near?.touch, seed: 1 });
  const far = arm(c, { S: c.T(S2), W: W2, EL: st.far?.wrist || st.far?.grip ? bendTo(c, S2, W2, 1.0, 1) : c.T([-.62, 1.95]), ws: .23, wc: .19, clouds: [[.6, .2, 0]], owner: "dad.far", side: st.far?.side ?? (st.far ? thumbUp(c) : c.f), pose: st.far?.pose ?? "flat", ang: st.far?.ang, size: st.far?.size, grey: st.far?.grey ?? st.grey, touch: st.far?.touch, seed: 2 });
  const nk = neck(c, c.T(B.neckB), h.at.neckTop, { back: c.f, wB: .25, wT: .19, ice: false }), farS = st.far?.hide ? "" : far.svg;
  return fin(c, h, { back: B.horns + B.colB + nk + B.robe + legs + (st.far?.over ? "" : farS) + B.yoke + B.col + B.ice, front: h.front, handsUnder: "", hands: (st.far?.over ? farS : "") + (st.near?.hide ? "" : near.svg), at: { seat: c.T([-.62, 2.66]), knee: c.T([-1.1, 2.75]), neck: c.T([.1, .7]), chest: c.T([-.2, 1.5]) } }, { near, far });
}
// elbow for a stiff arm: only as much bend as the reach asks for
function bendTo(c, S, W, half, side) { const a = c.T(S), d = dist(a, W), m = l2(a, W, .5), h = Math.sqrt(Math.max(0, (half * c.k) ** 2 - d * d / 4)) * .8; return d < 1 ? m : [m[0] - (W[1] - a[1]) / d * h * side * c.f, m[1] + (W[0] - a[0]) / d * h * side * c.f]; }
function hug(c) {
  const st = c.st, B = bodySide(c, { yB: 4.2, dx: .05 }), cl = clamp(st.close ?? 1), h = headOf(c, { yaw: -26, pitch: 14, roll: -9 }), S1 = [.68, 1.2], S2 = [-.3, 1.12];
  const near = arm(c, { S: c.T(S1), W: wristOf(c, st.near, l2([-.46, 2.4], [-.34, 2.0], cl), S1), EL: st.near?.wrist ? null : c.T(l2([.42, 2.36], [.5, 2.26], cl)), ws: .28, wc: .2, clouds: [[.7, .18, 0]], patch: true, patchAt: .46, cap: .22, owner: "dad.near", side: 1, pose: "flat", ang: st.near?.ang ?? 188 * 1, grey: st.near?.grey ?? st.grey, seed: 1, touch: st.near?.touch, morph: false });
  const far = arm(c, { S: c.T(S2), W: wristOf(c, st.far, l2([-1.35, 1.5], [-1.06, 1.4], cl), S2), EL: c.T(l2([-1.05, 1.0], [-1.0, 1.02], cl)), ws: .22, wc: .19, clouds: [], owner: "dad.far", side: -1, pose: "flat", ang: st.far?.ang ?? lerp(80, 28, cl), grey: st.far?.grey ?? st.grey, seed: 2, touch: st.far?.touch });
  const nk = neck(c, c.T(B.neckB), h.at.neckTop, { back: c.f, wB: .26, wT: .2, ice: false });
  return fin(c, h, { back: B.horns + B.colB + nk + B.robe + B.yoke + B.col + B.ice + far.fore + far.sleeve, front: h.front, hands: far.hand + near.svg, at: { neck: c.T([.1, .7]), chest: c.T([-.2, 1.45]) } }, { near, far });
}
function over(c) {
  const st = c.st, op = clamp(st.open ?? 1), dx = .62, dy = 1.02, B = bodySide(c, { dx, dy, yB: 3.4 }), h = headOf(c, { yaw: -18, pitch: 12, roll: -10 }), S1 = [.74 + dx, 1.2 + dy], S2 = [-.22 + dx, 1.08 + dy];
  const near = arm(c, { S: c.T(S1), W: wristOf(c, st.near, [-.74 - .08 * op, 2.24 + .06 * op], S1), ws: .29, wc: .2, clouds: [[.6, .26]], patch: true, patchAt: .38, cap: .2, owner: "dad.near", side: c.f, pose: "flat", kind: "hold", size: .85, seed: 1 });
  const far = arm(c, { S: c.T(S2), W: wristOf(c, st.far, [-.8 - .08 * op, 1.72 - .05 * op], S2), ws: .24, wc: .19, clouds: [[.45, .22]], owner: "dad.far", side: c.f, pose: "flat", kind: "hold", size: .85, seed: 2 });
  const nk = neck(c, c.T(B.neckB), l2(h.at.nape, h.at.neckTop, .7), { back: c.f, wB: .3, wT: .2, bend: [c.f * .2, -.14] });
  return fin(c, h, { back: B.horns + far.svg + B.colB + B.robe + B.yoke + B.ice, front: nk + B.col + h.front, hands: near.svg, at: { neck: c.T(B.neckB), chest: c.T([.3, 2.4]) } }, { near, far });
}
// ---- from behind (25)
function backTurn(c) {
  const h = headOf(c, { yaw: 180 }), e = c.em, O = [[-.3, .5, 1], [-.6, .62], [-1.0, .86], [-1.22, 1.25], [-1.3, 2.4, 1], [1.3, 2.4, 1], [1.22, 1.25], [1.0, .86], [.6, .62], [.3, .5, 1], [0, .42]];
  let inn = shade(c, [[[-1.4, .7], [-.6, .95], [-.7, 1.6], [-.6, 2.6], [-1.4, 2.6]]], .8) + folds(c, [[[-.2, 1.2], [-.24, 1.7], [-.2, 2.3]], [[.3, 1.25], [.36, 1.7], [.3, 2.3]]]) + cloud(c, c.T([.0, 1.75]), .36 * c.k);
  const YL = scallop(c.P([[-1.2, 1.2], [-.6, 1.36], [0, 1.4], [.6, 1.36], [1.2, 1.2]]).sort((a, b) => a[0] - b[0]), 9, .12 * c.k, 1), yd = path([...(c.f > 0 ? YL : YL.slice().reverse()), ...c.P([[1.2, 1.2, 1], [1.0, .86], [.6, .62], [.3, .5, 1], [0, .43], [-.3, .5, 1], [-.6, .62], [-1.0, .86], [-1.2, 1.2, 1]])]), id = JS.uid("y");
  const yoke = `<clipPath id="${id}"><path d="${yd}"/></clipPath><path d="${yd}" fill="${c.robe}"/><g clip-path="url(#${id})">${fillD(path(c.P([[-1.4, 1.05], [0, 1.24], [1.4, 1.05], [1.4, 1.8], [-1.4, 1.8]])), M.bandB)}${cloud(c, c.T([-.66, .98]), .32 * c.k, -14 * c.f)}${cloud(c, c.T([.66, .98]), .32 * c.k, 14 * c.f)}</g>${strokeD(path(YL, false), E.ink, c.w * 2.8)}${strokeD(path(YL, false), M.trim, c.w * 1.8)}`;
  const hr = e > .02 ? [-1, 1].map((s) => horn(c, [[s * .3, .56, 1], [s * .4, .2], [s * .56, -.1, 1], [s * .74, .24], [s * .96, .86, 1], [s * .6, .75]], [[[[s * .56, -.1], [s * .6, .3], [s * .55, .9], [s * 1, .9], [s * .8, .3]], "s"], [[[s * .54, .05], [s * .46, .35], [s * .4, .6]], .8], [[[s * .6, .1], [s * .7, .4], [s * .78, .66]], .7]])).join("") : "";
  const nk = neck(c, c.T([0, .66]), l2(h.at.nape, h.at.neckTop, .3), { back: 1, wB: .27, wT: .2, ice: false }), bones = c.dead > .4 ? [0, 1, 2].map((i) => { const p = c.T([0, .3 + i * .09]); return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(.045 * c.k)}" ry="${f1(.026 * c.k)}" fill="${c.skin.l}" stroke="${E.ink}" stroke-width="${f1(c.w * .8)}"/>`; }).join("") : "";
  const robe = cloth(c, c.P(O), inn), col = gold(c, c.P([[-.31, .5], [-.16, .56], [0, .58], [.16, .56], [.31, .5]]), 1.15);
  return fin(c, h, { back: "", front: nk + bones + robe + yoke + col + hr + iceOn(c, [[-1.18, 1.1], [-1.0, .86], [-.78, .7]], .06, .013, 51) + iceOn(c, [[.78, .7], [1.0, .86], [1.18, 1.1]], .06, .013, 52) + [-1, 1].map((s) => e > .3 ? iceOn(c, s < 0 ? [[-.74, .24], [-.56, -.1], [-.4, .2]] : [[.4, .2], [.56, -.1], [.74, .24]], .05, .012, 53) : "").join("") + h.front, at: { neck: c.T([0, .5]), chest: c.T([0, 1.4]) } }, {});
}
// ---- body E: the planted crouch of the approved panel (land, drink)
function land(c, o = {}) {
  const st = c.st, r = clamp(st.rise ?? 0), fl = st.floor != null ? (st.floor - c.Y) / c.k : (o.floor ?? 1.06), sp = st.spread ?? o.spread ?? 1.5, rb = c.ribs, br = c.br * .02, tall = clamp((fl - 1.06) / 1.6), k = c.k, w = c.w;
  const h = headOf(c, { yaw: 6, pitch: 4, roll: -10 }), hem = Math.min(fl, 6);
  // one side: the raised elbow, the sleeve down to the cuff, the bare wrist, the planted hand. EL = the peak of the elbow
  const side = (s, name) => {
    const EL = [s * lerp(sp + .06, sp * .8, r), lerp(-.5 - br, .2, r)], S = [s * .78, -.16], Wd = [s * lerp(sp + .08, sp * .78, r), Math.max(.42, lerp(hem - .56, Math.min(hem - .75, 2.2), r))], WS = wristOf(c, st[name], Wd, S), W = c.inv(WS), cy = Math.max(.1, W[1] - .34 - .12 * tall), cx = lerp(EL[0], W[0], .92);
    // sleeve below the elbow (screen left / right edges typed from the panel, stretched down to the cuff)
    const at = (u, v) => [lerp(EL[0], cx, u) + s * (v * lerp(.12, .25, sm(0, 1, u)) + lerp(-.02, .02, u)), lerp(EL[1], cy, u) + Math.abs(v) * .03 * (1 - u) + v * s * 0];
    const out = [0.03, .2, .45, .75, 1].map((u) => at(u, 1.05 + .05 * Math.sin(u * 3))), inn = [1, .75, .45, .2].map((u) => at(u, -1)), cuffC = [at(1, 1.1), [lerp(at(1, 1)[0], at(1, -1)[0], .3), cy + .05], [lerp(at(1, 1)[0], at(1, -1)[0], .7), cy + .045], at(1, -1.05)], SLV = [[EL[0] - s * .1, EL[1] + .02], [EL[0] + s * .05, EL[1] - .02], ...out.slice(0, 4), [...cuffC[0], 1], cuffC[1], cuffC[2], [...cuffC[3], 1], ...inn.slice(1)];
    const ln = (u, b = .035) => [1.2, .5, 0, -.5, -1.2].map((v) => { const p = at(u, v); return c.T([p[0], p[1] + b * (1 - Math.min(1, v * v))]); }), srt = (L) => L.slice().sort((a, b) => a[0] - b[0]);
    const H = Math.max(.3, cy - EL[1]), cu = 1 - .1 / H * 1, cu2 = 1 - .22 / H, c0 = srt(ln(cu2)); let g = shade(c, [[at(0, -1.4), at(0, -.2), at(.4, -.35), at(.8, -.1), at(1.1, -.3), at(1.1, -1.6)]], .85);
    g += fillD(path([...scallop(c0, 5, .05 * k, -1), ...srt(ln(1.03)).reverse()]), M.bandB) + strokeD(path(scallop(c0, 5, .05 * k, -1), false), M.trim, w * 1.2) + dots(c, [-.75, -.38, 0, .38, .75].map((v) => { const p = at(1 - .105 / H, v); return c.T([p[0], p[1] + .035 * (1 - v * v)]); }), w * 1.1) + strokeD(path(srt(ln(.985)), false), M.trim, w * 2.3);
    if (s * c.f < 0 || c.small) g += cloud(c, c.T(at(Math.max(.2, cu2 - .24 / H), .05)), .2 * k, -s * c.f * 6);
    for (let q = 1; q < Math.floor(H / .8); q++) g += cloud(c, c.T(at(cu2 - (.24 + q * .75) / H, .1 * (q % 2 ? 1 : -1))), .22 * k, 0);
    g += c.small ? "" : folds(c, [[at(.04, -.2), at(.3, -.55), at(.55, -.6)], [at(.08, .3), at(.35, .45), at(.6, .4)]], .7);
    const sleeve = cloth(c, c.P(SLV), "@@" ), base = sleeve.replace("@@", g);
    let patch = ""; if (s * c.f > 0) { const p = at(clamp(cu2 - .3 / H, .25, .8), .02), pc = c.T(p); patch = sewn(c, pc, .15 * k, 6 * c.f); }
    // bare wrist
    const fw = .095, F = [[cx - .1, cy - .04], [cx - fw, (cy + W[1]) / 2], [W[0] - fw * 1.25, W[1] + .04], [W[0] + fw * 1.25, W[1] + .04], [cx + fw, (cy + W[1]) / 2], [cx + .1, cy - .04]], fd = path(c.P(F)), fid = JS.uid("f"), ck = mix(c.skin.s, E.ink, .5);
    const fore = `<path d="${fd}" fill="${c.skin.f}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><clipPath id="${fid}"><path d="${fd}"/></clipPath><g clip-path="url(#${fid})">${shade(c, [], 1)}${fillD(path(c.P([[cx - s * .02, cy - .1], [W[0] - s * .01, W[1] + .1], [W[0] - s * .3, W[1] + .1], [cx - s * .3, cy - .1]])), c.skin.s)}${fillD(path(c.P([[cx - .3, cy - .1], [cx - .2, cy + .07], [cx, cy + .1], [cx + .2, cy + .07], [cx + .3, cy - .1]])), mix(c.skin.s, E.ink, .5))}${c.small ? "" : [[[-.03, 0], [.01, .5], [-.03, 1]], [[.05, .1], [.03, .5], [.06, 1]], [[-.06, .3], [-.03, .7], [-.06, 1]]].map((A) => taperLine(A.map(([x, u]) => c.T([lerp(cx, W[0], u) + x, lerp(cy, W[1], u)])), w * .5, { col: ck })).join("")}</g>`;
    const hd = claw(c, WS, 90, c.pts, { side: s * c.f > 0 ? 1 : -1, kind: "plant", kindTo: "reach", ku: r, owner: `dad.${name}`, seed: s, size: 1.02 });
    const rim = iceOn(c, s < 0 ? [at(.85, 1.08), at(.5, 1.08), at(.2, 1.08), [EL[0], EL[1] - .02], [EL[0] - s * .12, EL[1]]] : [[EL[0] - s * .12, EL[1]], [EL[0], EL[1] - .02], at(.2, 1.08), at(.5, 1.08), at(.85, 1.08)], .07, .013, 71 + s);
    const drops = c.small || !c.ice ? "" : [[1.0, .2], [.55, .1], [-.35, .13], [-.95, .22]].map(([v, l], i) => { const p = at(1, v); return icicle(...c.T([p[0], cy + .05 * (1 - v * v)]), l * k * (.7 + .5 * hash(i * 3 + s)) * c.ice, .015 * k); }).join("");
    logArm({ owner: `dad.${name}`, shoulder: c.T(S), elbow: c.T(EL), wrist: WS, headH: k, headW: k * .8, sleeveW: .5 * k, cuff: c.T([cx, cy]), glove: null, side: true, creature: true });
    // the drape from the shoulder horn over the upper arm: it sags between horn and elbow
    const sag = lerp(-.3, .0, r), DR = [[s * .58, -.6 - br, 1], [s * .74, -.44], [s * lerp(.78, EL[0] * s, .32), sag], [s * lerp(.78, EL[0] * s, .68), lerp(sag, EL[1], .62)], [EL[0], EL[1] - .02], [EL[0] + s * .04, EL[1] + .2], [lerp(EL[0], s * .8, .3), EL[1] + .5], [s * 1.02, lerp(.42, .75, tall)], [s * .9, lerp(.72, 1.25, tall), 1], [s * .72, .4], [s * .74, .0], [s * .7, -.3]];
    const ye = [[EL[0] - s * .04, EL[1] - .06], [lerp(EL[0], s * .8, .26), EL[1] + .36], [s * 1.0, .2], [s * .8, .24], [s * .7, .12]], YL = scallop(c.P(ye), 7, .055 * k, s * c.f > 0 ? 1 : -1), ddr = shade(c, [[[s * .66, -.2], [s * .84, .1], [s * .98, .3], [s * 1.0, .9], [s * .6, .9]], [[EL[0], EL[1] + .3], [s * 1.12, .1], [s * 1.05, .5], [s * 1.6, .8]]], .8)
      + fillD(path([...c.P([[s * .5, -.75], [EL[0], EL[1] - .3]]), ...YL]), M.bandB, .85) + cloud(c, c.T([lerp(EL[0], s * .8, .36), lerp(EL[1], .1, .42)]), .25 * k, s * -34 * c.f) + cloud(c, c.T([s * .88, .06]), .2 * k, s * -30 * c.f) + strokeD(path(YL, false), E.ink, w * 2.9) + strokeD(path(YL, false), M.trim, w * 1.8)
      + folds(c, [[[s * .8, .3], [s * .9, .45], [s * .9, .66]], [[s * .98, .3], [s * 1.0, .4], [s * .96, .56]], [[s * .8, -.36], [s * .84, -.1], [s * .78, .12]], [[s * .95, sag + .06], [s * .96, -.1], [s * .9, .1]]], .7);
    const drape = cloth(c, c.P(DR), ddr), edge = gold(c, c.P([[s * .585, -.6 - br], [s * .7, -.4], [s * .745, -.14], [s * .72, .12], [s * .74, .4], [s * .9, lerp(.72, 1.25, tall)]]), .9);
    const L2 = [[s * .6, -.61 - br], [s * .74, -.46], [s * lerp(.78, EL[0] * s, .32), sag - .02], [s * lerp(.78, EL[0] * s, .68), lerp(sag, EL[1], .62) - .02], [EL[0] - s * .08, EL[1] - .04]], rim2 = iceOn(c, s < 0 ? L2.slice().reverse() : L2, .075, .015, 61 + s), dr2 = c.small || !c.ice ? "" : [[1.0, .36, .2], [1.06, .3, .1], [.88, .7, .16]].map(([x, y, l]) => icicle(...c.T([s * x, y + (y > .6 ? .45 * tall : 0)]), l * k * c.ice, .014 * k)).join("");
    return { svg: fore + base + patch + hd.svg + rim + drops, drape: drape + edge + rim2 + dr2, at: hd.at };
  };
  const near = side(-1, "near"), far = side(1, "far");
  // the back and the skirt behind him, torn, lying on the floor
  const skirt = (() => { const O = [[-.62, -.2, 1], [-.92, .3], [-1.0, lerp(.6, 1.2, tall)], [-1.02, hem - .3], [-1.22, hem - .16], [-1.1, hem - .1, 1], [-.72, hem - .02], [-.42, hem - .03, 1], [-.5, hem - .3], [-.3, hem - .42, 1], [.0, hem - .3], [.34, hem - .4, 1], [.5, hem - .2], [.4, hem - .04, 1], [.75, hem - .02], [1.1, hem - .1, 1], [1.22, hem - .18], [1.02, hem - .32], [1.0, lerp(.6, 1.2, tall)], [.92, .3], [.62, -.2, 1]];
    const inn = shade(c, [[[-.6, -.1], [-.7, .5], [-.56, hem], [.56, hem], [.7, .5], [.6, -.1]]], 1) + folds(c, [[[-.74, .2], [-.82, .6], [-.8, hem - .2]], [[.74, .2], [.82, .6], [.8, hem - .2]], [[-.58, .7], [-.6, .9], [-.56, hem - .15]], [[.58, .6], [.62, .8], [.56, hem - .15]]], 1) + cloud(c, c.T([-.86, hem - .3]), .2 * k, 8) + cloud(c, c.T([.9, hem - .32]), .2 * k, -8) + waveBand(c, c.P([[-1.24, hem - .1], [-.72, hem], [-.42, hem - .01]]), .2 * k, 5, 1) + waveBand(c, c.P([[.4, hem - .02], [.75, hem], [1.24, hem - .12]]), .2 * k, 5, 1); return cloth(c, c.P(O), inn); })();
  // under him: the dark inside of the robe closes the gap between the two halves of the skirt, and his two boots stand far back in it (SC)
  const under = (() => { const y = hem - .13, bt = (x) => { const B = c.P([[x - .13, y + .07], [x - .14, y - .04], [x - .1, y - .2], [x + .1, y - .2], [x + .14, y - .04], [x + .13, y + .07], [x, y + .1]]); return `<path d="${path(B)}" fill="${mix(M.robeD, E.ink, .62)}" stroke="${E.ink}" stroke-width="${f1(w * 1.6)}"/>` + strokeD(path(c.P([[x - .1, y - .02], [x, y + .01], [x + .1, y - .02]]), false), M.cloudD, w * .6, ' opacity=".6"'); };
    return hem >= 6 ? "" : fillD(path(c.P([[-.62, .1, 1], [-.7, hem - .3], [-.52, y - .02, 1], [-.2, y - .05], [.2, y - .04], [.56, y - .02, 1], [.7, hem - .3], [.62, .1, 1]])), mix(M.robeD, E.ink, .55)) + bt(-.19) + bt(.2); })();
  // the open side: skin stretched over bars of ribs, running into one point. rb = the belly sucks in, the bars stand out
  const cg = 1 + .75 * tall, cage = (s, n, len) => { const O = [[s * .66, -.34], [s * .28, -.34], [s * .1, .0], [s * .08, .34 * cg], [s * .24, .56 * cg], [s * .42, len, 1], [s * .58, .5 * cg], [s * .68, .2], [s * .7, -.05]], id = JS.uid("g"), d = path(c.P(O)); let q = `<clipPath id="${id}"><path d="${d}"/></clipPath>${fillD(d, mix(E.ink, M.maw, .5))}<g clip-path="url(#${id})">`;
    q += fillD(path(c.P([[s * .28, .1], [s * .2, .38 * cg], [s * .4, len], [s * .5, len], [s * .38, .5 * cg], [s * .34, .3 * cg]])), c.skin.s);
    for (let i = n - 1; i >= 0; i--) { const y = -.06 + i * .118 * (1 + .22 * tall), B = [[s * (.72 - i * .012), y - .07], [s * (.6 - i * .012), y + .05], [s * (.44 - i * .004), y + .125 + .012 * rb], [s * (.26 + i * .018), y + .13]], C = sample(c.P(B), 6), th = lerp(.028, .04, rb) * k; q += `<path d="${path(tubePts(C, (u) => th * (.55 + .5 * Math.sin(Math.PI * clamp(.15 + u * .75))), { tip: false }))}" fill="${c.skin.f}" stroke="${E.ink}" stroke-width="${f1(w * .9)}"/>` + (c.small ? "" : taperLine(C.slice(2).map((p) => [p[0], p[1] + th * .5]), th * .7, { col: c.skin.s, a: .3, b: .3 })); }
    return q + "</g>" + strokeD(d, E.ink, w * 1.2); };
  const hn = (s) => horn(c, [[s * .08, -.16], [s * .26, -.4], [s * .44, -.48 - br * .5], [s * .6, -.585 - br, 1], [s * .7, -.42], [s * .74, -.14], [s * .7, .12, 1], [s * .56, .1], [s * .36, .12], [s * .16, .1]], [[[[s * .62, -.6], [s * .56, -.34], [s * .5, -.1], [s * .42, .2], [s * .9, .2], [s * .9, -.5]], "s"], ...[[-.5, -.42, -.32], [-.41, -.31, -.22], [-.31, -.2, -.12], [-.2, -.09, -.03], [-.08, .01, .04]].map(([a, b, e2], i) => [[[s * (.62 + i * .015), a], [s * .45, b - .02], [s * .24, e2]], .75])]);
  const nk = neck(c, c.T([0, -.1]), l2(h.at.nape, h.at.neckTop, .4), { back: 1, wB: .32, wT: .2 });
  return fin(c, h, { back: under + skirt, front: cage(-1, 5 + Math.round((c.small ? 1 : 3) * tall), .72 + .75 * tall) + cage(1, 4 + Math.round((c.small ? 1 : 3) * tall), .5 + .85 * tall) + near.svg + far.svg + hn(-1) + hn(1) + near.drape + far.drape + (dist(c.T([0, 0]), [h.at.headX ?? (st.neckTo ?? st.head)[0], (st.neckTo ?? st.head)[1]]) > .35 * k ? nk : "") + h.front, at: { neck: c.T([0, -.1]), chest: c.T([-.4, .3]), feet: c.T([0, fl]) } }, { near, far });
}
const drink = (c) => land(c, { floor: 3.2, spread: 1.0 });
// ---- the post (32-37)
function post(c) {
  const st = c.st, view = st.view ?? "side", u = clamp(st.u ?? 1);
  if (view === "behind") {
    const px = st.post ?? [845, 944], pc = c.inv([(px[0] + px[1]) / 2, 0])[0], lo = clamp(st.loose ?? 0), B = bodyFront(c), y0 = lerp(-22, st.snapTo ?? -22, st.snapTo != null ? u : 0);
    if (!st.neckTo) c.st = { ...st, neckTo: [c.X - .2 * c.k * c.f, c.Y] };   // the face stands clear of the wood
    const h = headOf(c, { yaw: y0, pitch: 4, roll: 7 }), S1 = [-.68, 1.06], S2 = [.68, 1.06];
    const on = [pc - .3, 1.42], fr = st.hang?.W ?? [-1.38, 1.5], W1 = wristOf(c, st.near, l2(on, fr, lo), S1), EL = l2([-.62, 1.9], st.hang?.EL ?? [-1.12, 1.05], lo);
    const near = arm(c, { S: c.T(S1), W: W1, EL: c.T(EL), ws: .25, wc: .21, clouds: [], patch: false, owner: "dad.near", side: -1, kind: "hold", kindTo: "reach", ku: lo, size: lerp(.85, 1, lo), ang: lerp(-8, 104, lo), seed: 1, pose: "flat" });
    const far = arm(c, { S: c.T(S2), W: wristOf(c, st.far, [pc + .4, .8], S2), EL: c.T([pc + .78, 1.3]), ws: .25, wc: .21, clouds: [], patch: true, patchAt: .4, owner: "dad.far", side: 1, kind: "hold", size: .85, raise: [clamp(st.free ?? 0), clamp((st.free ?? 0) - 1), 0], ang: 186, seed: 2, pose: "flat" });
    const nk = neck(c, c.T([0, .82]), h.at.neckTop, { back: 1, wB: .24, wT: .2, ice: false });
    return fin(c, h, { back: B.horns + B.colB + nk + B.robe + B.yoke + B.col + B.ice + (lo > .02 ? near.svg : near.sleeve) + h.front, front: "", hands: (lo > .02 ? "" : near.svg) + far.svg, at: { neck: c.T([0, .7]), chest: c.T([0, 1.3]) } }, { near, far });
  }
  const low = view === "low", px = st.post ?? (low ? [330, 500] : [360, 470]), a = c.inv([px[0], 0])[0], b = c.inv([px[1], 0])[0], pw = Math.abs(b - a), L = Math.min(a, b), R = Math.max(a, b), B = bodySide(c, { dx: low ? .3 : .1, dy: low ? .12 : 0, yB: 4.4 });
  const h = headOf(c, low ? { yaw: -38, pitch: -4, roll: -16 } : { yaw: -50, pitch: 4, roll: -4 }), S1 = B.q([.62, 1.2]), S2 = B.q([-.26, 1.1]), fy = low ? 1.35 : 1.3, fr = st.free ?? 0;
  const sz = c.pts > .5 ? lerp(.85, Math.min(1, (pw + .16) / .74), u) : 1, W1 = wristOf(c, st.near, l2([L - .35, fy - .15], [R + .13, fy], u), S1), W2 = wristOf(c, st.far, l2([L - .4, fy - .38], [L + pw * .5, fy - .5], u), S2);
  const near = arm(c, { S: c.T(S1), W: W1, EL: u > .2 ? c.T([lerp((S1[0] + L) / 2, Math.max(R + .55, S1[0] - .12), u), lerp(fy - .1, fy + .5, u)]) : null, ws: .28, wc: .2, clouds: [[.68, .18]], patch: true, patchAt: .46, cap: .22, owner: "dad.near", side: c.f, kind: "hold", size: sz, seed: 1, ang: lerp(180, 172, u), raise: [clamp(fr), clamp(fr - 1), 0], pose: "flat" });
  const far = arm(c, { S: c.T(S2), W: W2, ws: .24, wc: .19, clouds: [[.5, .2]], owner: "dad.far", side: c.f, kind: "hold", size: .85, seed: 2, ang: 180, under: true, pose: "flat", cuffAt: u > .5 ? .78 : undefined });
  // the far hand comes round the left edge of the post: only its lobes lie on the wood
  let wrap = ""; if (u > .5) { const cid = JS.uid("w"), hc = c.pts > .5 ? claw(c, c.T([L - .2, fy - .5]), 6 * c.f, c.pts, { side: -c.f, kind: "hold", size: .95 }).svg : hand("flat", { x: c.T([L - .2, fy - .5])[0], y: c.T([L - .2, fy - .5])[1], k: c.k, ang: 4, side: -1, who: "dad", skin: { f: c.skin.f, s: c.skin.s } }).svg, x0 = Math.min(px[0], px[1]); wrap = `<clipPath id="${cid}"><rect x="${f1(x0 - c.w * .6)}" y="${f1(c.Y - c.k)}" width="${f1(c.k * 2)}" height="${f1(c.k * 5)}"/></clipPath><g clip-path="url(#${cid})">${hc}</g>`; }
  const nk = neck(c, c.T(B.neckB), l2(h.at.nape, h.at.neckTop, .6), { back: c.f, wB: .28, wT: .2, bend: [.06 * c.f, -.06] });
  return fin(c, h, { back: u > .5 ? far.fore + far.sleeve : far.svg, front: B.horns + B.colB + B.robe + B.yoke + nk + B.col + B.ice + near.svg + h.front, hands: wrap, at: { neck: c.T(B.neckB), chest: c.T([0, 1.5]) } }, { near, far });
}
// ---- 21: only the arm and the hand on her back
function handOnBack(c) {
  const st = c.st, u = clamp(st.points ?? 0), P0 = c.st.head, W = add(P0, [.3 * c.k * c.f, .02 * c.k]), S = add(P0, [2.6 * c.k * c.f, -.16 * c.k]);
  const gg = sm(.8, 1, st.grey ?? 0), cc = { ...c, pts: u, skin: skinAt(1, gg), ice: c.ice * u };
  const a = arm(cc, { S, W, ws: .3, wc: .25, cuffAt: .84, clouds: [[.4, .3]], ang: c.f > 0 ? 184 : -4, side: c.f, morph: true, kind: "hold", stiff: st.stiff ?? u, grey: st.grey ?? 0, owner: "dad.near", seed: 1, patch: false });
  return fin(c, null, { hands: a.svg, at: { hand: a.at.palm } }, { near: a });
}
export function liftHand(o = {}) {
  const c = ctx({ head: o.to, k: o.k ?? 420, state: o.state ?? "asleep", light: o.light, seed: o.seed, points: 0, ...o }, "liftHand"), u = clamp(o.lift ?? 1), S = add(o.to, [2.3 * c.k, .1 * c.k]), an = lerp(118, 176, u) * D, l = 1.95 * c.k, W = [S[0] + Math.cos(an) * l, S[1] + Math.sin(an) * l];
  const a = arm(c, { S, W, ws: .28, wc: .2, clouds: [[.5, .28]], pose: o.pose ?? "flat", owner: "dad.near", side: 1, seed: 1 }); return { svg: (c.uses.def ?? "") + thrift(a.svg), at: { hand: a.at.palm, wrist: W, tip: a.at.tip } };
}
const POSES = { hang: (c) => hang(c, 0), snap: (c) => hang(c, clamp(c.st.u ?? 1)), plank, awakeBust, sit, hug, handOnBack, shoulder, over, backTurn, land: (c) => land(c), drink, post };
const LOOKS = { awakeBust: "awake", sit: "awake", hug: "awake", shoulder: "awake", handOnBack: "awake", over: "empty", backTurn: "empty", land: "empty", drink: "empty", post: "empty" };
export function dad(pose, st = {}) {
  if (!POSES[pose]) throw new Error(`js-dad: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`);
  return POSES[pose](ctx({ k: 300, head: [540, 700], ...st, state: st.state ?? LOOKS[pose] ?? "asleep" }, pose));
}

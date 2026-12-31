// The Deacon of Dark River: THE TWO GIRLS' FACES (gudrunHead, sisterHead). Hand-cut key drawings typed off key-I1 / I6 / I8, blended by yaw. D1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { gudrunHead, sisterHead, blinkAt, GUDRUN_EXPR, SISTER_EXPR } from "./folklore/cast/dr-heads.mjs";
//   per frame: DR.resetIds(); DR.mood(..) FIRST (colours are read from DR.M at the call)
//   const h = gudrunHead({ x, y, k, yaw: 78, roll: -14, expr: "blissful", look: [0, 0], talk: 0, blink: blinkAt(t, 3), t, seed: 3, bodyYaw: 80, wind: 1, past }) -> { back, front, at }
//   draw: h.back, body.back, body.front (with its neck), h.front, body.hands
//   x, y      head centre px = half way crown to chin.   k = px per hh (crown to chin).   roll + tips clockwise (thrown back while facing right = minus), pitch + looks down (-20 .. 25)
//   yaw       + faces screen right, - screen left; every angle is drawn: 0 front · 30 three-quarter · 78 = THE DRAWING OF KEY I1 (still both eyes) · 86-92 = TRUE PROFILE, one eye (keys I6, I8) · 130 cheek only · 180 from behind.
//             78 -> 86 is a fast change by design: stop at 78 or at 86+, never at 80-84 (view SPLIT: pass 88).
//   expr      name | { from, to, u 0..1 } | { name, ...overrides } (fields: B0 below)
//               gudrun  smile blissful laugh freeze lie startle strain fear breathless broken listen tearProfile torn closedSad horror understand cry softLit
//               sister  calm stare sad shout scared listen horrified hope strain call
//             freeze grows { from: "blissful", to: "freeze", u } over 8-10 f: the smile does not move, only eyes and brows. broken: { from: "listen", to: "broken", u } over 14-18 f.
//   look      [lx, ly] -1..1 SCREEN directions (x right, y down).   talk 0..1 opens the mouth in every expression.   blink 0..1 (1 = shut)
//   wind      0..1 the plaits, the back hair and loose hairs stream away behind the face (key I1).  -1..0 = the wind comes from behind her: plaits fly FORWARD past the chin (key I8: shot 25)
//   bodyYaw   the body's yaw (default = yaw): the plaits hang over THAT chest (from behind: down the back)
//   past      (t) => ({ x, y, roll, yaw }) = this head at an earlier time; the plaits then follow 5-8 f late with one small overshoot (left out = a slow sway)
//   plaits    false = none (another body draws them) | "near" | "far" = only that one.  plaitLen hh ear to tie (gudrun 1.1, sister .95).  plaitLayer "back" | "front" forces both plaits into that layer
//   parts     returned too: { plaitNear, plaitFar } svg if a scene must order them itself (then plaits: false gives the head without them, parts are still filled)
//   colours   overrides of the colour map (keys: girlCols())      owner: name in the head log
//   at = { crown, chin, mouth, eyeL, eyeR (SCREEN left / right eye), nape, neckTop (the neck must reach it), ear, tieNear, tieFar } px [x, y]
//   blinkAt(t, seed): uneven blinks, 7 f long.   plait(pts, o) = one plait along px points (a hand can hold it).
//   Under k 130 the small lines are left out by itself.
// ===================================================================
import * as DR from "../../legend-dr-look.mjs";
import { logHead } from "../../limbs.mjs";
const { lerp, clamp, hash, mix, uid, INK, E } = DR;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180, op2 = (v) => v < 1 ? ` opacity="${Math.round(v * 100) / 100}"` : "";
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- marks ----------
// Catmull-Rom with real corners (from dg-heads), relative numbers = 40 % lighter
export function curve(pts, corners = [], closed = true) {
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N]; let cx = R1(pts[0][0]), cy = R1(pts[0][1]), d = `M${cx},${cy}`;
  const tan = (i, side) => {
    const open = !closed && (i === 0 || i === N - 1);
    if (C.has(i) || open) { const j = i + side, q = at(j), z = at(i), n2 = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (C.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; const m = [(n2[0] - z[0]) / 2 * side, (n2[1] - z[1]) / 2 * side]; return [c[0] * 1.5 - m[0] * .5, c[1] * 1.5 - m[1] * .5]; }
    const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b);
    const l = [p[0] + A[0] - cx, p[1] + A[1] - cy, q[0] - B[0] - cx, q[1] - B[1] - cy, q[0] - cx, q[1] - cy].map(R1); cx = R1(cx + l[4]); cy = R1(cy + l[5]);
    d += "c" + l.map((v, m) => { const z = String(v).replace(/^(-?)0\./, "$1."); return m && v >= 0 ? " " + z : z; }).join("");
  }
  return d + (closed ? "Z" : "");
}
// a brush line: a polygon along pts whose width follows ws (px, one per point; or a function of 0..1)
export function brush(pts, ws, col, op = 1) {
  const N = pts.length, A = [], B = [], wf = typeof ws === "function" ? (i) => ws(i / (N - 1)) : (i) => ws[i];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, wf(i)) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op2(op)}/>`;
}
const fillP = (d, c, op = 1) => op <= .01 || !d ? "" : `<path d="${d}" fill="${c}"${op2(op)}/>`;
const line = (d, w, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const blob = (cx, cy, rx, ry, seed, amp = .1, N = 11) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const oval = (cx, cy, rx, ry, c, op = 1) => `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op2(op)}/>`;
const clip = (d, inner) => { const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const cr3 = (P, x) => { const i = Math.min(P.length - 2, Math.floor(x)), u = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], f = (q) => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3); return [f(0), f(1)]; };
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- colours: read from DR.M after mood() ----------
export function girlCols(who = "gudrun") {
  const M = DR.M, s = who === "sister";
  return { skin: M.skin, skinS: M.skinS, skinL: M.skinL, blush: M.blush, freck: M.freck, lip: M.lip, mouth: mix(M.lip, INK, .74), tongue: mix(M.lip, M.blush, .45), white: mix(E.white, M.skin, .1), whiteS: mix(E.white, M.skinS, .45), iris: s ? E.irisS : E.irisG, pupil: E.pupil, glint: E.glint, tear: M.runL, tearS: M.run,
    hair: s ? M.shair : M.hair, hairD: s ? M.shairD : M.hairD, hairL: s ? M.shairL : M.hairL, strand: s ? INK : mix(M.hairD, INK, .58), brow: s ? mix(M.shairD, INK, .5) : mix(M.hairD, INK, .5), tie: s ? mix(M.gold, M.linen, .3) : M.dressPat, tieS: s ? M.goldD : mix(M.dressPat, M.dressD, .35), ink: INK };
}

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5; the face looks right) ----------
const YAWS = [0, 30, 78, 86, 130, 180];
const sym = (half) => half.concat(half.slice(1, -1).reverse().map(([x, y]) => [-x, y])), mirX = (l) => l.map(([x, y]) => [-x, y]);
const GUD = {
  // 0 top far 1 forehead 2 eye level 3 4 nose tip 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw front 12 jaw 13 near ear 14 near temple 15 top near
  skin: [
    [[.17, -.4], [.315, -.2], [.348, -.03], [.35, .06], [.346, .13], [.336, .19], [.32, .25], [.296, .31], [.262, .365], [.165, .46], [0, .5], [-.165, .46], [-.28, .34], [-.346, .13], [-.348, -.03], [-.17, -.4]],
    [[.22, -.4], [.385, -.18], [.408, -.01], [.411, .07], [.408, .13], [.4, .19], [.386, .25], [.362, .315], [.33, .37], [.24, .458], [.085, .5], [-.075, .462], [-.195, .37], [-.27, .24], [-.265, -.01], [-.08, -.4]],
    [[.28, -.4], [.445, -.16], [.468, -.01], [.474, .075], [.474, .135], [.468, .2], [.454, .262], [.434, .32], [.402, .376], [.322, .452], [.17, .5], [.02, .464], [-.09, .38], [-.17, .26], [-.16, 0], [.0, -.4]],
    [[.3, -.35], [.378, -.18], [.402, -.045], [.412, .03], [.506, .172], [.452, .216], [.466, .262], [.446, .306], [.452, .352], [.402, .444], [.275, .5], [.11, .452], [.01, .37], [-.05, .28], [.0, 0], [.1, -.36]],
    [[.31, -.3], [.375, -.15], [.392, -.03], [.4, .06], [.402, .13], [.398, .2], [.388, .26], [.374, .31], [.35, .37], [.3, .43], [.22, .46], [.14, .43], [.1, .36], [.09, .25], [.13, 0], [.22, -.28]],
    [[.3, -.3], [.36, -.15], [.38, -.03], [.38, .06], [.38, .13], [.37, .2], [.36, .24], [.35, .26], [.34, .28], [.32, .3], [.3, .3], [.28, .3], [.27, .28], [.26, .2], [.26, 0], [.26, -.28]]],
  // the whole hair behind the face. 0 crown 1-4 far side down 5 far low 6 under 7 near low 8-11 near side up
  cap: [
    sym([[0, -.497], [.2, -.468], [.375, -.335], [.465, -.12], [.475, .1], [.41, .36], [0, .34]]),
    [[.06, -.505], [.25, -.465], [.38, -.36], [.455, -.2], [.47, -.03], [.42, .24], [.05, .34], [-.4, .4], [-.505, .15], [-.5, -.1], [-.4, -.335], [-.18, -.485]],
    [[.05, -.505], [.2, -.485], [.34, -.4], [.42, -.285], [.44, -.1], [.25, .1], [0, .33], [-.36, .42], [-.52, .16], [-.515, -.1], [-.4, -.36], [-.19, -.49]],
    [[.08, -.497], [.17, -.475], [.25, -.42], [.3, -.35], [.3, -.2], [.15, .05], [-.05, .34], [-.34, .42], [-.51, .15], [-.507, -.12], [-.38, -.375], [-.15, -.498]],
    [[0, -.5], [.19, -.46], [.345, -.34], [.42, -.19], [.4, .03], [.25, .33], [-.05, .36], [-.36, .44], [-.47, .2], [-.505, 0], [-.435, -.27], [-.22, -.455]],
    sym([[0, -.5], [.22, -.46], [.4, -.33], [.495, -.1], [.49, .1], [.33, .45], [0, .24]])],
  // the near half of the hair. 0 peak at the forehead* 1 parting 2 crown* 3-7 outer edge down 8 tail, the plait begins* 9 under* 10 over the ear 11 temple low 12 temple 13 forehead.   Past 90 the edge 2-8 is the parting down the back of the head
  near: [
    [[0, -.335], [0, -.42], [0, -.497], [-.2, -.468], [-.375, -.34], [-.462, -.13], [-.47, .07], [-.435, .26], [-.42, .47], [-.265, .43], [-.335, .19], [-.338, .03], [-.27, -.14], [-.135, -.265]],
    [[.14, -.335], [.1, -.425], [.06, -.505], [-.18, -.485], [-.4, -.34], [-.497, -.11], [-.5, .1], [-.45, .28], [-.42, .47], [-.25, .43], [-.26, .18], [-.235, .03], [-.15, -.13], [.0, -.265]],
    [[.165, -.36], [.11, -.435], [.05, -.505], [-.19, -.49], [-.4, -.36], [-.515, -.12], [-.515, .09], [-.46, .27], [-.4, .46], [-.2, .42], [-.185, .17], [-.13, .03], [-.055, -.12], [.07, -.26]],
    [[.17, -.405], [.12, -.45], [.08, -.497], [-.15, -.498], [-.38, -.375], [-.507, -.12], [-.505, .09], [-.445, .27], [-.37, .46], [-.17, .42], [-.1, .18], [.0, .05], [.075, -.1], [.14, -.27]],
    [[.355, -.26], [.2, -.41], [0, -.5], [-.17, -.45], [-.3, -.34], [-.375, -.16], [-.38, .04], [-.29, .24], [-.1, .47], [.1, .44], [.13, .24], [.18, .1], [.26, -.05], [.335, -.17]],
    [[.4, -.33], [.22, -.46], [0, -.5], [.006, -.4], [-.004, -.25], [.005, -.1], [.0, .05], [.02, .17], [.115, .46], [.31, .46], [.445, .26], [.49, .12], [.495, -.08], [.46, -.21]]],
  far: [
    mirX([[0, -.335], [0, -.42], [0, -.497], [-.2, -.468], [-.375, -.34], [-.462, -.13], [-.47, .07], [-.435, .26], [-.42, .47], [-.265, .43], [-.335, .19], [-.338, .03], [-.27, -.14], [-.135, -.265]]),
    [[.14, -.335], [.1, -.425], [.06, -.505], [.25, -.465], [.385, -.355], [.46, -.2], [.478, -.03], [.47, .13], [.475, .31], [.4, .27], [.418, .06], [.4, -.05], [.355, -.17], [.265, -.275]],
    [[.165, -.36], [.11, -.435], [.05, -.505], [.2, -.485], [.345, -.4], [.43, -.285], [.468, -.17], [.476, -.12], [.474, -.07], [.466, -.1], [.452, -.14], [.425, -.2], [.36, -.28], [.27, -.335]],
    [[.17, -.405], [.12, -.45], [.08, -.497], [.18, -.478], [.27, -.425], [.33, -.355], [.368, -.285], [.38, -.25], [.385, -.215], [.367, -.235], [.35, -.26], [.32, -.29], [.28, -.325], [.225, -.365]],
    Array(14).fill([.34, -.28]), Array(14).fill([.36, -.28])],
  panC: [0, 2, 8, 9],
  // cx cy width height-scale profile 0..1
  eyeN: [[-.158, .036, .178, 1, 0], [-.045, .036, .18, 1, 0], [.095, .04, .18, 1, 0], [.29, .04, .152, 1, 1], [.4, .05, .05, 1, 1], [.42, .05, .03, 1, 1]],
  eyeF: [[.158, .036, .178, 1, 0], [.292, .032, .156, .98, 0], [.4, .018, .125, .95, 0], [.46, .05, .02, 1, 0], [.5, .05, .02, 1, 0], [.5, .05, .02, 1, 0]],
  iris: [.047, .056], irisP: [.028, .055], lash: .031, wing: 1, browY: [-.142, -.14, -.142, -.15, -.15, -.15], brow: { o: [-.105, .034], m: [-.03, -.008], i: [.075, .008], w: .024 },
  nose: [[[.026, .0], [.03, .1], [.046, .178], [.004, .2]], [[.17, -.005], [.19, .1], [.236, .18], [.186, .206]], [[.298, -.03], [.33, .09], [.388, .178], [.33, .206]], [[.42, .1], [.45, .15], [.47, .19], [.45, .21]], [[.4, .1], [.4, .15], [.4, .19], [.4, .21]], [[.4, .1], [.4, .15], [.4, .19], [.4, .21]]],
  mouth: [[0, .335, .086, .086], [.138, .332, .088, .07], [.268, .326, .09, .078], [.43, .31, .088, .018], [.4, .31, .02, 0], [.36, .28, .01, 0]],
  ear: [[-.365, .2, .95], [-.275, .215, 1], [-.185, .235, 1], [-.085, .235, .95], [.13, .22, .9], [.45, .2, .6]], earF: [[.365, .2, .95], [.43, .16, .5], [.4, .1, .3], [.2, .1, .3], [.1, .1, .3], [-.2, .1, .3]], earR: .088,
  blush: [[-.2, .2], [-.075, .205], [.08, .21], [.235, .2], [.36, .22], [.36, .22]], blushF: [[.2, .2], [.315, .19], [.425, .17], [.5, .2], [.5, .22], [.5, .22]], blushR: .072,
  freck: 1, neck: [[0, .42], [.02, .42], [.0, .4], [-.04, .39], [-.03, .39], [0, .4]], nape: [[0, .42], [-.14, .42], [-.18, .4], [-.24, .38], [-.12, .42], [0, .46]],
  root: [[-.345, .4], [-.335, .4], [-.3, .4], [-.27, .4], [0, .42], [.215, .42]], rootF: [[.345, .4], [.43, .28], [.1, .4], [.02, .4], [-.34, .41], [-.215, .42]],
  hang: [[[-.03, .28], [-.01, .56], [.04, .84], [.06, 1.1]], [[.01, .28], [.07, .56], [.13, .84], [.15, 1.1]], [[.06, .27], [.17, .55], [.25, .83], [.27, 1.1]], [[.06, .27], [.15, .55], [.21, .83], [.22, 1.1]], [[.01, .28], [0, .56], [-.02, .84], [-.01, 1.12]], [[.03, .28], [.04, .57], [.02, .85], [.01, 1.13]]],
  hangF: [[[.03, .28], [.01, .56], [-.04, .84], [-.06, 1.1]], [[.0, .28], [-.04, .56], [-.1, .84], [-.12, 1.1]], [[.1, .24], [.16, .5], [.17, .78], [.16, 1.04]], [[.1, .24], [.17, .5], [.19, .78], [.18, 1.04]], [[-.02, .28], [-.03, .56], [-.02, .84], [-.01, 1.12]], [[-.03, .28], [-.04, .57], [-.02, .85], [-.01, 1.13]]],
  shade: [[[-.4, .02], [-.31, .16], [-.255, .31], [-.12, .44], [0, .52], [-.2, .56], [-.45, .4]], [[-.3, .2], [-.21, .26], [-.12, .35], [.0, .435], [.12, .52], [-.1, .58], [-.38, .4]], [[-.2, .22], [-.1, .28], [-.01, .36], [.1, .435], [.21, .52], [-.02, .58], [-.28, .4]], [[-.08, .26], [.02, .31], [.08, .375], [.16, .44], [.27, .53], [.05, .56], [-.1, .35]], [[.18, .06], [.2, .2], [.22, .3], [.26, .4], [.3, .5], [.13, .5], [.03, .3]], [[.2, .06], [.22, .2], [.24, .3], [.28, .4], [.32, .5], [.15, .5], [.05, .3]]],
  plaitW: .2, plaitN: 7, len: 1.1,
};
// the sister = her own cut: a child's low face, round cheeks, small chin, big eyes. The same drawing pushed (eye line down, cheeks out)
const wy = (y) => y < .035 ? lerp(-.5, .082, (y + .5) / .535) : lerp(.082, .5, (y - .035) / .465), chk = (y) => 1 + .075 * Math.exp(-(((y - .24) / .13) ** 2)) - .05 * sm(.36, .5, y);
const kid = (l, hair) => l.map((p) => Array.isArray(p[0]) ? kid(p, hair) : [p[0] * (hair ? 1 : chk(wy(p[1]))), hair ? p[1] : wy(p[1]), ...p.slice(2)]);
const SIS = {
  ...GUD, skin: kid(GUD.skin), shade: kid(GUD.shade), nose: kid(GUD.nose).map((q) => q.map(([x, y], i) => [x, y - [0, 0, .012, .014][i]])), near: GUD.near.map((q) => q.map(([x, y], i) => [x, i > 8 && i < 13 ? y + .03 : y])),
  eyeN: GUD.eyeN.map(([x, y, w, h, p]) => [x * 1.02, wy(y), w * 1.1, 1.2, p]), eyeF: GUD.eyeF.map(([x, y, w, h, p]) => [x * 1.01, wy(y), w * 1.08, 1.18 * h, p]), mouth: GUD.mouth.map(([x, y, a, b]) => [x, y + .032, a * .86, b * .86]),
  iris: [.054, .068], irisP: [.033, .066], lash: .032, wing: .4, browY: [-.155, -.155, -.155, -.16, -.16, -.16], brow: { o: [-.1, .03], m: [-.03, -.006], i: [.07, .012], w: .031 }, blushR: .088, blush: GUD.blush.map(([x, y]) => [x * 1.02, y + .045]), blushF: GUD.blushF.map(([x, y]) => [x, y + .045]), freck: 0,
  ear: GUD.ear.map(([x, y, r]) => [x, y + .035, r * 1.06]), earF: GUD.earF.map(([x, y, r]) => [x, y + .035, r * 1.06]), plaitW: .16, plaitN: 7, len: .92,
};

// ---------- expressions ----------
// open upper lid (1 = normal, 0 = shut) low = lower lid pushed up, bi / ba / bo = brow inner / middle / outer LIFT (hh, + up), bk = knit, mo = mouth open (hh), sq = open mouth wide below, mr = round, ms = corners up + / down -, mw = width, press = lips pressed,
// teeth 0..1 upper row, clench 0..1 teeth shut, trem = trembling mouth, bl = blush, tear 0..1 running, wet 0..1 water standing on the lid, iris = size, lx ly = look added, skew = one brow up
export const B0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, bk: 0, mo: 0, sq: 0, mr: 0, ms: .4, mw: 1, press: 0, teeth: 0, clench: 0, trem: 0, bl: .5, tear: 0, wet: 0, iris: 1, lx: 0, ly: 0, skew: 0 };
export const GUDRUN_EXPR = {
  smile: { open: .9, low: .12, ba: .006, ms: 1, mw: 1.05, bl: .75 }, blissful: { open: .46, low: .28, bi: .01, ba: .014, bo: .004, ms: 1.15, mw: 1.12, bl: .9 }, laugh: { open: .3, low: .5, bi: .016, ba: .028, bo: .01, ms: 1.2, mw: 1.3, mo: .1, teeth: 1, bl: 1 },
  freeze: { open: 1.24, low: -.06, bi: .034, ba: .034, bo: .018, ms: 1.15, mw: 1.12, iris: .8, bl: .3 }, lie: { open: 1.12, low: .14, bi: .052, ba: .016, bo: -.02, bk: .7, ms: 1.0, mw: 1.08, iris: .84, wet: .8, trem: .6, bl: .25 },
  startle: { open: 1.32, low: -.1, bi: .04, ba: .046, bo: .03, mo: .06, mw: .58, mr: .8, ms: 0, iris: .82, bl: .3 }, strain: { open: .5, low: .34, bi: -.036, ba: -.02, bo: .008, bk: 1, mo: .052, mw: 1.12, ms: -.35, clench: 1, bl: .9 },
  fear: { open: 1.26, low: -.08, bi: .056, ba: .03, bo: -.006, bk: .6, mo: .05, mw: .86, ms: -.65, iris: .78, bl: .25 }, breathless: { open: .86, low: .08, bi: .036, ba: .016, bo: -.006, bk: .3, mo: .075, mw: .74, mr: .5, ms: 0, bl: 1 },
  broken: { open: .98, low: .14, bi: .076, ba: .02, bo: -.03, bk: .8, mo: .036, mw: .76, ms: -.38, iris: .95, wet: 1, tear: .5, trem: 1, bl: .55 }, listen: { open: 1.1, low: 0, bi: .02, ba: .012, bo: .004, bk: .2, mo: .014, mw: .66, ms: 0, lx: .4, bl: .4 },
  tearProfile: { open: 0, low: 0, bi: .026, ba: .004, bo: -.022, bk: .3, mo: .022, mw: .62, ms: -.3, tear: 1, bl: .5 }, torn: { open: .84, low: .2, bi: .046, ba: .01, bo: -.02, bk: .8, ms: -.2, mw: .86, press: 1, tear: 1, wet: .7, bl: .6 },
  closedSad: { open: 0, low: .05, bi: .052, ba: .01, bo: -.026, bk: .5, ms: -.1, mw: .72, tear: .35, bl: .45 }, horror: { open: 1.42, low: -.14, bi: .066, ba: .05, bo: .014, bk: .5, mo: .135, mw: .7, mr: 1, ms: 0, iris: .7, bl: .1 },
  understand: { open: 1.32, low: -.08, bi: .056, ba: .036, bo: .004, bk: .4, mo: .034, mw: .6, mr: .3, ms: -.2, iris: .8, wet: .5, bl: .15 }, cry: { open: 1.28, low: -.08, bi: .07, ba: .034, bo: -.012, bk: .6, mo: .265, sq: .25, mw: .96, mr: .8, ms: 0, iris: .84, wet: .4, bl: .7 },
  softLit: { open: .94, low: .08, bi: .016, ba: .01, ms: .7, mw: .88, bl: .6 },
};
export const SISTER_EXPR = {
  calm: { ms: .15, mw: .84 }, stare: { open: 1.14, bi: .014, ba: .008, ms: -.1, mw: .66, bl: .4 }, sad: { open: .88, low: .1, bi: .06, ba: .014, bo: -.024, bk: .6, ms: -.7, mw: .78, wet: .7, bl: .7 }, shout: { open: 1.2, low: -.06, bi: .04, ba: .03, bo: .0, bk: .5, mo: .19, sq: .7, mw: 1.06, ms: 0, iris: .9, bl: 1 },
  scared: { open: 1.22, low: -.06, bi: .066, ba: .034, bo: -.012, bk: .6, mo: .06, mw: .8, ms: -.7, iris: .84, bl: .5 }, listen: { open: 1.1, bi: .016, ba: .01, bk: .2, mo: .016, mw: .6, ms: 0, lx: .4, bl: .5 }, horrified: { open: 1.38, low: -.12, bi: .07, ba: .05, bo: .012, bk: .5, mo: .11, mw: .68, mr: 1, ms: 0, iris: .72, bl: .15 },
  hope: { open: 1.1, low: .02, bi: .036, ba: .03, bo: .006, ms: .85, mw: .9, mo: .014, wet: .4, bl: .85 }, strain: { open: .42, low: .36, bi: -.034, ba: -.02, bo: .008, bk: 1, mo: .05, mw: 1.1, ms: -.3, clench: 1, bl: 1 }, call: { open: 1.12, bi: .046, ba: .028, bo: -.004, bk: .4, mo: .12, mw: .78, mr: .8, ms: 0, bl: .8 },
};
SIS.skin[3][4] = [.476, .205]; SIS.skin[3][3] = [.408, .1];
function expression(T, e, def) {
  const one = (q) => { if (q == null) return { ...B0, ...T[def] }; if (typeof q === "string") { if (!T[q]) throw new Error(`dr-heads: no expr "${q}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[q] }; } if (q.from !== undefined) return expression(T, q, def); return { ...B0, ...T[q.name ?? def], ...q }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q in B0) o[q] = lerp(a[q], b[q], u); return o; }
  return one(e);
}
export function blinkAt(t, seed = 1) {   // one blink per 2.2-4.8 s, 7 f long, sometimes a double
  const S = 3.4, i = Math.floor(t / S); let v = 0;
  for (const j of [i - 1, i]) { const t0 = (j + .1 + .75 * hash(seed * 3.1 + j * 7.7)) * S; for (const q of hash(seed + j * 1.9) > .8 ? [0, .3] : [0]) { const u = (t - t0 - q) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } }
  return v;
}
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };
const normYaw = (y) => (((y + 540) % 360) + 360) % 360 - 180;

// ---------- the head ----------
function head(o, G, who) {
  const C = { ...girlCols(who), ...(o.colours ?? {}) }, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, small = k < 130, sis = who === "sister", X = expression(sis ? SISTER_EXPR : GUDRUN_EXPR, o.expr, sis ? "calm" : "smile");
  const yaw = normYaw(o.yaw ?? 30), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = o.pitch ?? 0, roll = o.roll ?? 0, wind = clamp(o.wind ?? 0, -1, 1), W = Math.max(0, wind);
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.max(0, Math.cos(a * D2R));
  const P = ([x, y], z = 0) => { const yy = y + sp * z * .85, xx = x * s; return [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; };
  const Pf = (p) => P(p, .36 * Math.sqrt(Math.max(.05, 1 - (p[1] / .75) ** 2)) * (.45 + .55 * front) + .04);
  const K = (q) => keyed(G[q], a), lw = Math.max(k < 60 ? 1.6 : 3, .026 * k), li = Math.max(1.3, .015 * k), ink = C.ink, talk = clamp(o.talk ?? 0), blink = clamp(o.blink ?? 0), side0 = sm(0, 16, a), prof = sm(79, 86, a), at = {};
  // ---- skin: the jaw drops with the mouth; in profile an open mouth cuts into the outline
  const sk = K("skin").map((p) => [...p]), jaw = talk * .03 + X.mo * .3, gape = clamp(X.mo + talk * .07 - .03, 0, .18) * prof * (a < 112 ? 1 : 0);
  for (const [i, w] of [[7, .2], [8, .7], [9, 1], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w; sk[7][0] -= gape * .34; sk[7][1] += gape * .1; sk[8][0] -= gape * .1; sk[6][1] -= gape * .2; sk[5][1] -= gape * .1; sk[4][1] -= gape * .12; sk[8][1] += gape * .12;
  const skz = [.36, .3, .16, .14, .13, .13, .13, .14, .15, .17, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]);
  // ---- hair masses; the wind pulls the back of them out into the plaits
  const wf = W * (1 - sm(100, 150, a)), blow = (p, d, m = 1) => d ? [p[0] + d[0] * wf * m, p[1] + d[1] * wf + Math.sin(t * 9 + p[1] * 5 + seed) * .03 * wf * Math.abs(d[0])] : p, hz = (p) => .22 * front * clamp((.1 - p[1]) * 3), PH = (p) => P(p, hz(p));
  const WN = { 4: [-.015, 0], 5: [-.035, 0], 6: [-.09, -.06], 7: [-.21, -.16], 8: [-.39, -.33], 9: [-.55, -.1] }, WC = { 7: [-.14, -.03], 8: [-.13, -.05], 9: [-.05, 0] };
  const cap = K("cap").map((p, i) => blow(p, WC[i])), capD = curve(cap.map((p, i) => P(p, i > 3 && i < 9 ? -.1 : .02)));
  const nr = K("near").map((p, i) => blow(p, WN[i])), back0 = sm(4, 20, a), WF = { 6: [0, -.02], 7: [-.05, -.07], 8: [-.13, -.13], 9: [-.02, -.07] }, fr = K("far").map((p, i) => blow(p, WN[i] ? [lerp(-WN[i][0], (WF[i] ?? [0, 0])[0], back0), lerp(WN[i][1], (WF[i] ?? [0, 0])[1], back0)] : 0)), nD = curve(nr.map(PH), G.panC), fD = a < 108 ? curve(fr.map(PH), G.panC) : "";
  // a strand runs from the parting to the tail between the two edges of a panel: v 0 = face edge, 1 = outer edge
  const strandPts = (q, v0, v1, u0 = 0, u1 = 1, N = 9, wav = .05) => { const A = [q[0], q[13], q[12], q[11], q[10], q[9], q[8]], B = [q[2], q[3], q[4], q[5], q[6], q[7], q[8]]; return Array.from({ length: N }, (_, j) => { const u = lerp(u0, u1, j / (N - 1)), x = u * 5.999, v = lerp(v0, v1, u) + (sis ? .02 : wav) * Math.sin(u * 6.6 + 3.4); return L2(cr3(A, x), cr3(B, x), v); }); };
  const lock = (q, a0, a1, b0, b1, u0, u1, col, op) => { const m0 = (a0 + b0) / 2, m1 = (a1 + b1) / 2, e0 = strandPts(q, a0, a1, u0, u1, 7), e1 = strandPts(q, b0, b1, u0, u1, 7), md = strandPts(q, m0, m1, u0, u1, 7), w = [.05, .6, .95, 1, .95, .6, .05]; return fillP(curve(e0.map((p, i) => L2(md[i], p, w[i])).concat(e1.map((p, i) => L2(md[i], p, w[i])).reverse()).map(PH), [0, 6, 7, 13]), col, op); };
  const tones = (q) => (sis   // smooth dark hair: broad paler bands (key I6); copper: a dark foot, a pale top, long flowing lines
    ? lock(q, .2, .22, .36, .4, .08, .8, C.hairL, .55) + lock(q, .55, .5, .78, .7, .06, .86, C.hairL, .6) + (small ? "" : lock(q, .86, .82, .95, .9, .16, .6, C.hairL, .45)) + lock(q, 0, .0, .14, .18, .4, 1, C.hairD, .8)
    : lock(q, 0, 0, .3, .32, .42, 1, C.hairD, .42) + lock(q, .74, .62, .97, .92, .1, .62, C.hairL, .5) + (small ? "" : lock(q, .36, .4, .52, .52, .1, .56, C.hairL, .42) + lock(q, .6, .5, .74, .66, .55, 1, C.hairD, .36)));
  const lines = (q, set) => set.map(([v0, v1, u0, u1, w]) => small && w < .9 ? "" : brush(strandPts(q, v0, v1, u0, u1).map(PH), (u) => w * li * 1.35 * Math.min(1, .15 + 4 * u) * Math.min(1, .12 + 3.2 * (1 - u)), C.strand)).join("");
  const LN = sis ? [[.42, .4, .04, .72, .8], [.86, .74, .02, .9, .9]] : [[.12, .16, .3, 1, 1.15], [.42, .46, .04, .5, 1.1], [.6, .44, .34, 1, 1.35], [.3, .3, .06, .4, .8], [.9, .86, .06, .4, .8]];
  const LF = sis ? [[.5, .5, .1, .7, .7]] : [[.38, .5, .08, .8, 1.1]];
  // one lock lying over the others (keys I6, I8): from the crown down the outside, a little proud of the outline
  const over = (q, on = 1) => { if (small || sis) return ""; const e0 = strandPts(q, .72, .5, .03, 1, 8, .09), e1 = strandPts(q, 1, 1, .03, 1, 8, 0).map(([x, y], i) => { const b = .022 * Math.sin(Math.PI * clamp((i - 2) / 5)) * on, l = Math.hypot(x, y) || 1; return [x + x / l * b, y + y / l * b]; }), D = curve(e0.concat(e1.slice().reverse()).map(PH), [0, 7, 8, 15]);
    return fillP(D, C.hair) + clip(D, lock(q, .84, .74, 1.1, 1.1, .1, .75, C.hairL, .5) + lock(q, .7, .5, .78, .62, .3, 1, C.hairD, .42)) + brush(e1.map(PH), [.3, .8, 1, 1, 1, 1, .95, .7].map((v) => v * lw), ink) + brush(e0.map(PH), [.1, .8, 1, 1, 1, 1, .9, .3].map((v) => v * li * 1.5), C.strand) + brush(strandPts(q, .88, .76, .22, .92).map(PH), (u) => li * 1.1 * Math.min(1, 4 * u, 4 * (1 - u)), C.strand); };
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far ? a > 16 : a > 140) return ["", ""]; const r = G.earR * es, d = far ? -1 : 1, Ep = (l) => l.map(([x, y]) => P([ex + d * x * r, ey + y * r], -.04)); if (!far) at.ear = P([ex, ey], -.04);
    const D = curve(Ep([[.5, -.6], [.1, -1], [-.55, -.86], [-.92, -.2], [-.72, .5], [-.2, .98], [.42, .8], [.62, .2]])), flat = a > 20 ? Ep([[.35, .72], [.75, .55], [1.3, .3], [1.3, -.8], [.5, -.9], [.3, 0]]) : null;
    const svg = fillP(D, C.skin) + clip(D, fillP(curve(Ep([[.9, -1.1], [-.75, -1.1], [-.4, -.2], [.05, .1], [0, .6], [.35, 1], [1, .8]])), C.skinS, .5)) + line(D, lw * .85, ink) + (flat ? fillP(curve(flat), C.skin) : "") + (small ? "" : brush(Ep([[-.5, .15], [-.15, -.05], [.12, .22], [.05, .5]]), [.2, 1, .9, .1].map((v) => v * li * .8), mix(C.skinS, C.lip, .5)));
    // the hair that lies over the top of the ear
    const q = far ? fr : nr, low = [q[12], q[11], [ex + d * .42 * r, ey - .5 * r], [ex - d * .1 * r, ey - .12 * r], [ex - d * .7 * r, ey + .3 * r], [ex - d * 1.2 * r, ey + .85 * r]].map(([x, y]) => far || d < 0 ? [x, y] : [Math.max(x, nr[6][0] + .03), y]).map(([x, y]) => d < 0 ? [Math.min(x, -nr[6][0] - .03), y] : [x, y]), over = curve([...low, [d > 0 ? Math.max(ex - 1.2 * r, nr[6][0] + .04) : Math.min(ex + 1.2 * r, -nr[6][0] - .04), ey - .6 * r], [ex - d * .6 * r, ey - 1.6 * r], L2(q[12], q[5], .25)].map((p) => P(p)), [0]);
    return [svg, fillP(over, C.hair) + fillP(curve([...low.slice(1), ...low.slice(1).reverse().map(([x, y]) => [x - d * .02, y - .055])].map((p) => P(p)), [0, 4, 5, 9]), C.hairD, .42) + brush(low.map((p) => P(p)), [.5, .9, 1, 1, .8, .1].map((v) => v * lw), ink)];
  };
  // ---- face ----
  let face = ""; const eyeAt = {}, [earN, overN] = ear("ear", false), [earF, overF] = ear("earF", true);
  if (a < 150) {
    let f = fillP(curve(K("shade").map((p) => P(p, .08))), C.skinS, .5) + `<g transform="translate(${R1(.012 * k * s)},${R1(.036 * k)})">${fillP(nD, C.skinS, .7)}${fillP(fD, C.skinS, .7)}</g>`, fe = "", br = "";
    if (!small) f += brush([1, 2, 3, 4, 5].map((i) => P([sk[i][0] - .03, sk[i][1] + .02], skz[i])), [.1, .8, 1, .7, .1].map((v) => v * .018 * k * side0 * (1 - .4 * prof)), C.skinL, .6);
    for (const [b, n2] of [["blush", 1], ["blushF", 0]]) if (a < 112 && (n2 || a < 84)) { const p = Pf(K(b)), rx = G.blushR * k * (n2 ? 1 : lerp(1, .55, sm(20, 78, a))), ry = G.blushR * k * .9; f += fillP(curve(blob(...p, rx * 1.12, ry * 1.1, seed, .04, 9)), C.blush, (sis ? .2 : .17) * X.bl) + (small || !sis ? "" : fillP(curve(blob(...p, rx * .84, ry * .8, seed + 1, .05, 9)), C.blush, .34 * X.bl)); }
    if (a < 112) { const F = G.freck ? [[-.085, -.02, 1], [-.05, .035, .8], [-.02, -.035, .9], [.012, .018, 1], [.045, -.02, .8], [-.03, .075, .75], [.06, .05, .8], [.085, .01, .7]] : [[-.03, -.03, .7], [.02, .0, .8], [.05, -.035, .6]];
      for (const [key, b, w] of [["eyeN", "blush", 1], ["eyeF", "blushF", 1 - .45 * sm(20, 78, a)]]) if (key === "eyeN" || a < 82) for (const [x, y, r] of small ? F.slice(0, 4) : F) { const c = K(b), d = key === "eyeN" ? 1 : -1; f += oval(...Pf([c[0] + d * x * w + .02 * d * w, c[1] + y - .03]), .0135 * r * k * w, .0125 * r * k, C.freck, .9); }
      if (G.freck && !small && a < 84) { const q = K("nose"); f += oval(...Pf([lerp(q[0][0], q[1][0], .8) + .018, q[1][1] - .005]), .01 * k, .01 * k, C.freck, .85) + oval(...Pf([lerp(q[0][0], q[1][0], .4) - .012, q[1][1] - .035]), .009 * k, .009 * k, C.freck, .8); } }
    for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = K(key); eyeAt[key] = Pf(e); if (key === "eyeN" ? a > 112 : a > 83) continue;
      const q = { Pf, k, blink, look: [clamp(((o.look?.[0] ?? 0) * cr + (o.look?.[1] ?? 0) * sr) * s + X.lx * sm(0, 14, a), -1.2, 1.2), clamp((o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr + X.ly, -1.2, 1.2)], C, ink, li, small, a, t, seed, sis };
      const E1 = eye(e, side, G, X, q); fe += E1; br += brow(e, side, G, X, q, keyed(G.browY, a)); }
    fe += nose(K("nose"), Pf, k, a, yaw, G, C);
    const mth = prof > .5 && gape > .012 ? wideSide(sk, skP, K("mouth"), Pf, P, skz, k, C, li, lw, gape) : mouth(K("mouth"), X, talk, Pf, k, C, li, a, t, seed, small);
    // the outline: full round the face; from the 3/4 on it ends in a taper on the near jaw (the neck begins there)
    const nearOn = 1 - sm(12, 34, a), out = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => skP[i]), nj = [11, 12, 13].map((i) => skP[i]);
    face = fillP(skD, C.skin) + clip(skD, f + fe + mth + br) + line(curve(nearOn > .5 ? out.concat(nj.slice(1), [skP[14]]) : out, [], false), lw, ink);
    if (nearOn <= .5) face += brush([out[11], nj[1], L2(nj[1], nj[2], .5), nj[2]], [lw, lw * .85, lw * lerp(.1, .6, 1 - prof), .3], ink);
    if (prof > .5 && a < 108 && X.tear > .02 && !small) face += tearFall(K, Pf, X.tear, k, C, li, t, seed, skP);
  }
  const [mx, my] = K("mouth"); Object.assign(at, { crown: P(cap[0], .02), chin: skP[10], mouth: Pf([mx, my]), nape: P(K("nape"), -.1), neckTop: P(K("neck"), -.02) }); at.ear ??= P(K("ear").slice(0, 2), -.04);
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]);
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], .82], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  // ---- hair, back to front ----
  const bk = sm(88, 100, a), backFar = bk > 0 ? Array.from({ length: 14 }, (_, i) => [nr[0], nr[1], cap[0], cap[11], cap[10], cap[9], cap[8], cap[7], [lerp(nr[8][0], cap[7][0], .8), cap[7][1] + .02], nr[7], nr[6], nr[5], nr[4], nr[3]][i]) : null;
  if (backFar) backFar[0] = nr[2];
  const capS = fillP(capD, a > 100 ? C.hair : mix(C.hair, C.hairD, .75)) + (backFar && a > 100 ? clip(capD, tones(backFar) + lines(backFar, LN)) : "") + line(capD, lw, ink) + (a > 105 ? fillP(curve(blob(...P([keyed(G.rootF, a)[0], keyed(G.rootF, a)[1] + .02]), .078 * k * (sis ? .8 : 1), .06 * k, 3, .03, 9)), C.hair) : "");
  const seg = (q, I, ws) => brush(I.map((i) => PH(q[i])), ws.map((v) => v * lw), ink), edge = (q) => seg(q, [9, 10, 11, 12, 13, 0], [.2, 1, 1, 1, 1, .9]) + seg(q, [0, 1, 2], [.95, .75, .75]) + seg(q, [2, 3, 4, 5, 6, 7, 8], [.9, 1, 1, 1, 1, 1, .15]), rad = (q) => { if (q === nr && a > 110) return fillP(curve(blob(...P([keyed(G.root, a)[0], keyed(G.root, a)[1] + .02]), .078 * k * (sis ? .8 : 1), .06 * k, 3, .03, 9)), C.hair); const m = [PH(q[8]), PH(q[9])]; return fillP(curve([m[0], L2(m[0], m[1], .5), m[1], PH(L2(q[9], q[7], .3)), PH(q[7])], [0, 2]), C.hair); };
  const panel = (D, q, L) => rad(q) + fillP(D, C.hair) + clip(D, tones(q) + lines(q, L)) + edge(q) + (q === nr && a < 128 ? over(q) : "");
  let loose = ""; if (!small) { const w = Math.sin(t * (2 + 6 * Math.abs(wind)) + seed) * (.01 + .03 * Math.abs(wind)), Lk = (pts, w0, w1) => { const Q = pts.map((p) => P(p)); return brush(Q, (u) => k * w0 * Math.sin(Math.PI * (.12 + .88 * u)) ** .8 + lw * 1.7 * Math.min(1, 6 * u) * (1 - u * .7), ink) + brush(Q, (u) => k * w0 * Math.sin(Math.PI * (.12 + .88 * u)) ** .8, C.hair); };
    if (W > .1 && a < 120) loose += Lk([L2(nr[3], nr[4], .55), [nr[4][0] - .2 * W, nr[4][1] + .01 + w], [nr[4][0] - .37 * W, nr[4][1] + .09 + w * 2], [nr[4][0] - .47 * W, nr[4][1] + .24 + w * 3]].map((p, i) => i ? p : [p[0] + .06, p[1] + .05]), .05);
    const T = (p, d, w0) => W > .3 ? "" : brush([P(p, .1), P([p[0] + d[0] * .4 - .03 * W, p[1] + d[1] * .35], .1), P([p[0] + d[0] * .9 - .1 * W + w * .5, p[1] + d[1] * .7 - .03 * W], .1), P([p[0] + d[0] - .2 * W + w * 1.4, p[1] + d[1] * (1 - .5 * W)], .1)], [1, .9, .6, .1].map((v) => v * li * w0), C.strand);
    if (a < 100) loose += T(L2(nr[12], nr[11], .55), [.025, .13], .8) + T(L2(nr[11], nr[10], .3), [.012, .1], .65) + (a < 60 ? T(L2(fr[12], fr[11], .5), [-.02, .11], .7) : "") + (sis ? "" : T([nr[0][0] - .02, nr[0][1] + .01], [-.05, .055], .6)); }
  return { C, G, X, P, K, k, a, s, yaw, t, seed, small, lw, li, wind, at, front: capS + face + (fD ? panel(fD, fr, LF) : "") + panel(nD, nr, LN) + (a > 6 && earF ? `<g opacity="${R1(1 - sm(6, 16, a))}">${earF}${overF}</g>` : earF + overF) + earN + overN + loose, o };
}

// ---------- eye: u -.5 = outer corner, +.5 = inner corner; v in hh ----------
const EU = [[-.5, .018], [-.36, -.034], [-.12, -.064], [.13, -.062], [.35, -.028], [.5, .03]], EL = [[.5, .03], [.3, .047], [.04, .054], [-.24, .046], [-.5, .018]];
const PU = [[-.45, .004], [-.27, -.034], [0, -.054], [.26, -.056], [.44, -.044], [.5, -.012]], PL = [[.5, -.012], [.44, .046], [.33, .056], [-.03, .042], [-.45, .004]];
function eye(e, side, G, X, q) {
  const [cx, cy, w, hs, pr] = e, { Pf, k, C, ink, li } = q, B = q.blink, near = side < 0 ? 1 : -1, c = ([u, v]) => Pf([cx + near * u * w, cy + v]);
  const mixp = (A, Z) => A.map((p, i) => [lerp(p[0], Z[i][0], pr), lerp(p[1], Z[i][1], pr) * hs]), U0 = mixp(EU, PU), L0 = mixp(EL, PL), base = (u) => lerp(.022, .002, pr) * hs + (u + .5) * lerp(.008, .004, pr);
  const joy = X.open < .4 ? clamp((X.low - .15) * 3) : 0, shut = (u) => base(u) + (1 - 4 * u * u) * lerp(.034, -.03, joy) * hs;   // where the lids meet: a hanging arc in sleep or grief, an arch in a laugh
  const lo = (p) => { const v = base(p[0]) + (p[1] - base(p[0])) * (1 - X.low * .75); return [p[0], lerp(lerp(shut(p[0]), v, clamp(X.open / .3)), shut(p[0]), B * .8)]; };
  const up = (p) => { const op = X.open >= 1 ? 1 + (X.open - 1) * .6 : X.open, v = base(p[0]) + (p[1] - base(p[0])) * op; return [p[0], lerp(lerp(shut(p[0]), v, clamp(op / .3)), shut(p[0]), B)]; };
  const U = U0.map(up), L = L0.map(lo), D = curve(U.concat(L.slice(1, -1)).map(c), [0, 5]), openness = Math.min(1, X.open / .3) * (1 - B); let s = "";
  if (!q.small && openness > .4) s += brush(U.slice(1, 5).map(([u, v], i) => c([u * .92 - .02, v - lerp(.034, .026, i / 3)])), [.1, .8, .8, .1].map((v) => v * li * .6), mix(C.skinS, C.lip, .45), .9);
  if (openness > .06) {
    let i0 = fillP(D, C.white) + fillP(curve(U.concat(U.slice().reverse().map(([u, v]) => [u, v + .026 * openness])).map(c), [0, 5, 6, 11]), C.whiteS, .9);
    const rx = lerp(G.iris[0], G.irisP[0], pr) * X.iris * (side > 0 ? .7 + .3 * Math.min(1, w / G.eyeF[0][2]) : 1), ry = lerp(G.iris[1], G.irisP[1], pr) * X.iris;
    const ix = cx + lerp(0, .27 * w, pr) + q.look[0] * lerp(.23 * w, q.look[0] < 0 ? .3 * w : .06 * w, pr), iy = cy - .002 * hs + q.look[1] * .024, [x, y] = Pf([ix, iy]);
    i0 += oval(x, y, rx * k, ry * k, mix(C.iris, ink, .72)) + oval(x, y + ry * .05 * k, rx * .8 * k, ry * .82 * k, C.iris) + (q.small ? "" : fillP(curve([[-.62, .25], [0, .46], [.62, .25], [.42, .66], [0, .78], [-.42, .66]].map(([p, r]) => [x + p * rx * k, y + r * ry * k]), [0, 2]), mix(C.iris, C.white, .3))) + oval(x, y - ry * .02 * k, rx * .62 * k, ry * .62 * k, C.pupil);
    const g = (q.small ? .32 : .27) * G.iris[0] * k; i0 += oval(x - rx * .32 * k, y - ry * .34 * k, g * lerp(1, .74, pr), g, C.glint) + (q.small ? "" : oval(x + rx * .36 * k, y + ry * .36 * k, g * .42, g * .42, C.glint, .8));
    if (X.wet > .02) i0 += fillP(curve(L.concat(L.slice().reverse().map(([u, v]) => [u, v - .02 * X.wet])).map(c), [0, 4, 5, 9]), C.tear, .85) + (q.small ? "" : oval(...c([.12, L[2][1] - .012]), .012 * k * X.wet, .006 * k, C.glint));
    s += clip(D, i0);
  }
  if (!q.small && openness > .06) s += brush((pr > .6 ? L.slice(1) : L).map(c), (pr > .6 ? [.1, .8, .9, .4] : [.3, .8, 1, .9, .6]).map((v) => v * li * .72), mix(C.skinS, ink, .55));
  // the upper lash line: thick over the iris, a wing at the outer corner; in profile a lash points forward
  const lw = G.lash * k * (1 - .1 * B), u0 = U[0], u5 = U[5], wg = G.wing, wing = c([u0[0] - lerp(.16, .16, pr) * wg, u0[1] + lerp(-.006, .004, pr) + (1 - openness) * .012 * (1 - 2 * joy)]), end = c([u5[0] + lerp(.02, .1, pr), u5[1] + lerp(.006, -.02, pr) * openness]);
  s += brush([wing, ...U.map(c), end], [.06, .55, .95, 1, .95, .72, .34, .05].map((v) => v * lw), ink);
  if (!q.small && openness < .5 && !joy) for (const u of [-.36, -.12, .14]) s += brush([c([u, shut(u) + .004]), c([u - .05, shut(u) + .028]), c([u - .12, shut(u) + .042])], [.9, .6, .1].map((v) => v * li * .8 * (1 - openness * 2)), ink);   // lashes on a shut lid
  if (!q.small && joy && openness < .8) s += brush([c([-.7, base(-.5) + .012]), c([-.6, base(-.5) + .03]), c([-.46, base(-.5) + .04])], [.1, .8, .1].map((v) => v * li * .7), mix(C.skinS, C.lip, .5));
  if (X.tear > .02) s += tears(c, q, X.tear, L, side);
  return s;
}
const drop = (x, y, rr, C, li, small) => { const D = `M${R1(x)},${R1(y - rr * 2.3)}C${R1(x + rr * .4)},${R1(y - rr * 1.1)} ${R1(x + rr)},${R1(y - rr * .5)} ${R1(x + rr)},${R1(y + rr * .15)}A${R1(rr)},${R1(rr)} 0 0 1 ${R1(x - rr)},${R1(y + rr * .15)}C${R1(x - rr)},${R1(y - rr * .5)} ${R1(x - rr * .4)},${R1(y - rr * 1.1)} ${R1(x)},${R1(y - rr * 2.3)}Z`; return fillP(D, C.tear) + (small ? "" : line(D, li * .6, C.tearS) + oval(x - rr * .3, y + rr * .15, rr * .24, rr * .34, "#ffffff")); };
function tears(c, q, amt, L, side) {   // the wet track down the cheek (key I6) and one drop that runs down it
  const { k, C, li, t } = q, v0 = L[2][1], way = [[-.0, v0], [-.03, v0 + .1], [-.1, v0 + .2], [-.13, v0 + .32], [-.1, v0 + .46]], at = (u) => { const x = clamp(u) * 3.999, i = Math.floor(x); return c(L2(way[i], way[i + 1], x - i)); }, len = lerp(.35, 1, amt);
  let s = brush([0, .25, .5, .75, 1].map((u) => at(u * len)), [1.2, .9, .8, .9, .5].map((v) => v * .019 * k * Math.min(1, amt * 1.4)), C.tear, .72);
  const p = (((t / 2.6 + side * .21 + q.seed * .17) % 1) + 1) % 1, u = (p * p * .6 + p * .4) * 1.02, z = sm(0, .14, p) * Math.min(1, amt * 1.3); return z > .05 && u < 1 ? s + drop(...at(u), .019 * k * z, C, li, q.small) : s;
}
function tearFall(K, Pf, amt, k, C, li, t, seed, skP) {   // in profile: the tear hangs at the jaw and drops (key I6)
  const p = (((t / 2.6 - .21 + seed * .17) % 1) + 1) % 1, a = L2(skP[10], skP[11], .35), grow = sm(0, .7, p), fall = sm(.72, 1, p) ** 2; if (amt < .6) return ""; return drop(a[0], a[1] + k * (.03 + .05 * grow + .5 * fall), .021 * k * (.4 + .6 * grow) * (1 - sm(.9, 1, p)), C, li, false);
}
function brow(e, side, G, X, q, by) {
  const [cx, cy, w] = e, { Pf, k, C } = q, b = G.brow, f = w / G.eyeN[0][2], near = side < 0 ? 1 : -1, bd = q.blink * .008 + (X.open < .4 ? .008 : 0), sk = X.skew * (side < 0 ? .04 : 0);
  const p = ([x, y], l, kn = 0) => Pf([cx + near * (x + kn * .02 * X.bk) * f, cy + by + y - l - sk + bd]), o = p(b.o, X.bo), m = p(b.m, X.ba), i = p(b.i, X.bi, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .009], (X.bo + X.ba) / 2), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .003], (X.ba + X.bi) / 2);
  return brush([o, om, m, mi, i], [.1, .62, .95, 1.05, .42].map((v) => v * b.w * k), C.brow);
}
function nose(p0, Pf, k, a, yaw, G, C) {
  let p = p0; if (a < 14) { const u = Math.abs(yaw) / 14; p = p0.map((r, i) => [lerp([.004, .004, .012, -.012][i], r[0], .35 + .65 * u), r[1]]); }
  const col = mix(mix(C.skinS, C.lip, .55), INK, .38), op = 1 - sm(79, 84, a); if (op <= .02) return a < 104 ? brush([[.432, .178], [.418, .19], [.42, .205]].map((q) => Pf([q[0], q[1] + (G === GUD ? 0 : .02)])), [.1, 1, .3].map((v) => v * .012 * k), col) : "";
  return brush([p[0], p[1], L2(p[1], p[2], .6), p[2]].map(Pf), [.001, .008, .012, .014].map((v) => v * k), col, op * lerp(.75, 1, sm(8, 30, a))) + brush([p[2], [lerp(p[2][0], p[3][0], .4) + .003, p[3][1] - .002], p[3]].map(Pf), [.014, .014, .003].map((v) => v * k), col, op);
}
function wideSide(sk, skP, m, Pf, P, skz, k, C, li, lw, g) {   // the open mouth in profile (key I8): it opens the outline itself
  const z = .14, u = [sk[6][0] - .012, sk[6][1] + .014], l = [sk[8][0] - .014, sk[8][1] - .018], h = l[1] - u[1], c = [m[0] - m[2] * lerp(.7, .95, clamp(g * 5)), lerp(u[1], l[1], .5)], q = [[u[0] + .04, u[1] - .004], u, [lerp(u[0], c[0], .62), u[1] + h * .1], [c[0], c[1] - h * .14], [c[0] + .004, c[1] + h * .2], [lerp(l[0], c[0], .6), l[1] - h * .04], l, [l[0] + .04, l[1] + .002]].map((p) => P(p, z)), D = curve([...q, P([sk[7][0] + .06, sk[7][1]], z)], [0, 1, 6, 7]);
  return fillP(D, C.mouth) + clip(D, fillP(curve(blob(...P([lerp(l[0], c[0], .4), l[1] + h * .04], z), .062 * k, h * .3 * k, 4, .05)), C.tongue)) + line(curve(q.slice(1, 7), [], false), li * 1.2, mix(C.lip, INK, .72));
}
function mouth(m, X, talk, Pf, k, C, li, a, t, seed, small) {
  if (a > 112) return ""; const [cx, cy, wn, wf] = m, wide = X.mw * (1 - talk * .16 * (1 - X.mr)), mo = X.mo * (1 - .25 * talk) + talk * (X.mo > .1 ? .05 : .072), N = 9, prof = sm(79, 86, a), bow = X.ms * .03 * (1 - X.sq) * (1 - .4 * prof), up = [], lo = [];
  const shiver = X.trem * .004 * Math.sin(t * 17 + seed);
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1) * 2 - 1, arc = 1 - u * u, wu = u < 0 ? wn : wf, sq = X.sq, xu = cx + u * wu * wide * lerp(1, .84, sq), xl = cx + u * wu * wide * lerp(1, 1.12, sq), y0 = cy + bow * (arc * 2 - 1) + X.trem * (.006 * u + .004 * Math.sin(u * 7)) + shiver * arc;
    const cu = Math.sqrt(Math.max(0, lerp(arc, 1 - u ** 4, sq * .6))), cl = Math.sqrt(Math.max(0, lerp(arc, 1 - u ** 6, sq))), grin = X.ms > .7 && mo > .02 ? 1 : 0;
    up.push([xu, y0 - cu * mo * lerp(.42 + .1 * X.mr, .12, grin) + (mo > .02 && X.ms < -.4 ? -arc * .006 : 0)]); lo.push([xl, y0 + cl * mo * lerp(.6, .92, grin)]);
  }
  if (prof > 0 && mo > .004) for (let i = 0; i < N; i++) { const u = i / (N - 1); lo[i][1] += prof * mo * -.18 * (1 - u); up[i][1] += prof * mo * .32 * (1 - u); up[i][0] += prof * .012 * u; }   // in profile the opening is a wedge
  const dark = mix(C.lip, INK, .45); let s = "";
  if (mo > .006) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .4 || X.sq > .3 ? [] : [0, N - 1]), low = Math.max(...lo.map((q) => q[1])), [tx, ty] = Pf([cx + (wf - wn) * .3 * wide - prof * .02, low + mo * .04]); let inn = "";
    if (X.clench > .3) inn = fillP(D, C.white) + brush(up.map(([x, y], i) => Pf([x, (y + lo[i][1]) / 2])), up.map(() => li * .7), mix(C.whiteS, INK, .45)); else { if (mo > .024) inn += fillP(curve(blob(tx, ty, (wn + wf) * .42 * wide * k, mo * .36 * k, 4, .04)), C.tongue); if (X.teeth > .2 && mo > .04) inn += fillP(curve(up.concat(up.slice().reverse().map(([x, y], i) => [x, y + mo * .24])).map(Pf), [0, N - 1, N, 2 * N - 1]), C.white, X.teeth); }
    s += fillP(D, C.mouth) + clip(D, inn) + line(D, li * 1.05, mix(C.lip, INK, .72));
    if (!small) s += brush(lo.slice(2, 7).map(([x, y]) => Pf([x, y + .02])), [.1, .8, 1, .8, .1].map((v) => v * .015 * k * (1 - prof * .7)), C.lip, .5);
  } else {
    s += brush(up.map(Pf), [.25, .65, .95, 1, .95, 1, .95, .65, .25].map((v) => v * .0165 * k), dark);
    if (!small) s += brush(up.slice(2, 7).map(([x, y]) => Pf([x, y + .026 - .01 * X.press])), [.1, .8, 1, .8, .1].map((v) => v * .016 * k * (1 - .5 * X.press)), C.lip, .42);
  }
  const g = clamp((X.ms - .7) * 1.6); if (g > .05 && !small) for (const [i, j] of [[0, 1], [N - 1, N - 2]]) { if (i && a > 80) continue; const c = up[i], d = Math.sign(up[i][0] - up[j][0]); s += brush([[c[0] - d * .006, c[1] - .016], [c[0] + d * .005, c[1] - .003], [c[0] + d * .012, c[1] + .012]].map(Pf), [.1, 1, .1].map((v) => v * .012 * k * g), dark); }   // the crossing stroke at the corner of a smile
  return s;
}

// ---------- plaits ----------
function along(pts) {
  const S = [], m = pts.length, at = (i) => pts[Math.max(0, Math.min(m - 1, i))];
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < 8; j++) { const u = j / 8, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), f = (q) => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3); S.push([f(0), f(1)]); }
  S.push(pts[m - 1]); const L = [0]; for (let i = 1; i < S.length; i++) L.push(L[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1])); const T = L[L.length - 1];
  return { len: T, f: (u) => { const q = clamp(u) * T; let i = 1; while (i < S.length - 1 && L[i] < q) i++; const f = (q - L[i - 1]) / ((L[i] - L[i - 1]) || 1), a = S[i - 1], b = S[i], a0 = S[Math.max(0, i - 3)], b0 = S[Math.min(S.length - 1, i + 2)], l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1; return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), dx: (b0[0] - a0[0]) / l, dy: (b0[1] - a0[1]) / l }; } };
}
// one thick plait along px points: ONE bulging outline, strands crossing in V's that point to the tip, tie, tail.  o = { k, w (hh), n strands a side, C (girlCols), t, seed, tail hh }
export function plait(pts, o = {}) {
  const k = o.k ?? 200, C = o.C ?? girlCols(o.who), n = o.n ?? 7, w = (o.w ?? .2) * k, small = k < 130, lw = Math.max(k < 60 ? 1.4 : 2.6, .024 * k), li = Math.max(1.2, .0185 * k), { f } = along(pts), wd = (u) => w * lerp(1, .7, u);
  const Q = (u, v) => { const e = f(u), over = u > 1 ? u - 1 : u < 0 ? u : 0, q = wd(clamp(u)); return [e.x - e.dy * v * q + e.dx * over * k, e.y + e.dx * v * q + e.dy * over * k]; };
  const A = [Q(-.02, -.36)], B = [Q(-.02, .36)], ca = [0]; for (let i = 0; i < n; i++) { A.push(Q((i + .5) / n, -.53)); if (i < n - 1) { ca.push(A.length); A.push(Q((i + 1) / n, -.43)); } } A.push(Q(1, -.34)); for (let i = 0; i < n; i++) { if (i) B.push(Q((i + .02) / n, .53)); B.push(Q((i + .5) / n, .43)); } B.push(Q(1, .34));
  const cb = B.map((_, i) => i).filter((i) => i && i % 2 && i < B.length - 1), all = A.concat(B.slice().reverse()), D = curve(all, [...ca, A.length - 1, A.length, all.length - 1, ...cb.map((i) => A.length + B.length - 1 - i)]);
  let sh = "", hi = "", ln = ""; const eL = [], P2 = (l) => curve(l, [], false);
  for (let i = 0; i < n; i++) for (const [sg, off] of [[-1, 0], [1, .5]]) { const u = i + off; if (u < .3 || u > n - .3) { if (u >= .3) continue; if (off === 0) continue; }
    const pt = (v, du) => Q(Math.min(1, (u + du) / n), v * sg), e = [pt(.45, 0), pt(.3, .16), pt(.06, .5), pt(-.16, .86)]; eL.push(e);
    if (!small) { sh += curve([e[0], e[1], e[2], e[3], pt(-.02, .86), pt(.24, .52), pt(.47, .3)], [0, 3, 6]); const h = [pt(.4, .52), pt(.3, .72), pt(.14, .98)]; hi += brush(h, [.1, 1, .1].map((v) => v * .026 * k), C.hairL).match(/d="([^"]+)"/)[1]; } }
  for (const e of eL) ln += small ? P2(e) : brush(e, [.95, 1.1, 1, .15].map((v) => v * li), "x").match(/d="([^"]+)"/)[1];
  // the tail: a brush of hair with three points
  const e1 = f(1), tl = (o.tail ?? .3) * k, wt = wd(1), ph = Math.sin((o.t ?? 0) * 3 + (o.seed ?? 1)) * .06 + (o.flick ?? 0), R = (u, v) => { const x = u * tl, y = v * wt + ph * u * u * tl; return [e1.x + e1.dx * x - e1.dy * y, e1.y + e1.dy * x + e1.dx * y]; };
  const TD = curve([R(-.05, -.3), R(.22, -.62), R(.55, -.66), R(.9, -.42), R(.72, -.22), R(1.12, .0), R(.78, .2), R(.92, .44), R(.55, .58), R(.22, .56), R(-.05, .3)], [0, 3, 4, 5, 6, 7, 10]);
  const tail = fillP(TD, C.hair) + (small ? "" : fillP(curve([R(0, .05), R(.3, .1), R(.75, .22), R(.92, .44), R(.55, .58), R(.22, .56), R(0, .3)], [0, 3, 6]), C.hairD, .5) + brush([R(.1, -.12), R(.4, -.24), R(.74, -.2)], [1, .9, .1].map((v) => v * li * .8), C.strand) + brush([R(.1, .08), R(.4, .12), R(.76, .16)], [1, .9, .1].map((v) => v * li * .8), C.strand)) + line(TD, lw, INK);
  const tie = [R(-.16, -.5), R(-.16, .5), R(.12, .5), R(.12, -.5)], TI = curve(tie, [0, 1, 2, 3]);
  return tail + fillP(D, C.hair) + fillP(sh, C.hairD, .55) + fillP(hi, C.hairL, .85) + (small ? line(ln, li * .8, C.strand) : fillP(ln, C.strand)) + line(D, lw, INK) + fillP(TI, C.tie) + (small ? "" : fillP(curve([R(-.16, .16), R(-.16, .5), R(.12, .5), R(.12, .16)], [0, 1, 2, 3]), C.tieS, .7)) + line(TI, lw * .85, INK);
}
// where a plait lies: the root goes with the head; the rest hangs, streams back (wind) or flies forward (wind < 0); each point follows later than the one before
const STREAM = { near: [[-.28, .1], [-.58, .16], [-.88, .16], [-1.14, .2]], far: [[-.28, .02], [-.58, .02], [-.86, -.04], [-1.1, -.06]] }, FORTH = { near: [[.2, .2], [.48, .34], [.8, .43], [1.1, .52]], far: [[.26, .1], [.58, .19], [.9, .25], [1.2, .28]] };
function plaitPts(h, G, which) {
  const { o, k, t, seed, wind } = h, far = which === "far", past = o.past, len = (o.plaitLen ?? G.len) / 1.1, w = Math.abs(wind), W = Math.max(0, wind), fw = Math.max(0, -wind), pose = (d) => { const now = { x: o.x, y: o.y, roll: o.roll ?? 0, yaw: o.yaw ?? 30 }; return past ? { ...now, ...past(t - d) } : now; };
  const root = (p) => { const y = normYaw(p.yaw), s = y < 0 ? -1 : 1, a = Math.abs(y), r = keyed(far ? G.rootF : G.root, a), wr = keyed(far ? [[.7, .26], [-.1, .2], [-.46, .03], [-.46, .03], [-.3, .4], [-.21, .43]] : [[-.72, .25], [-.72, .25], [-.7, .24], [-.68, .24], [-.05, .43], [.21, .43]], a), q = L2(r, wr, W), c = Math.cos(p.roll * D2R), n = Math.sin(p.roll * D2R); return [p.x + (q[0] * s * c - q[1] * n) * k, p.y + (q[0] * s * n + q[1] * c) * k]; };
  const pts = [root(pose(0))];
  for (let i = 1; i < 5; i++) {
    const d = i * .058, p = pose(d), p2 = pose(d + .1), yB = (q) => o.bodyYaw ?? q.yaw, put = (q) => { const y = normYaw(yB(q)), s = y < 0 ? -1 : 1, a = Math.abs(y), g = keyed(far ? G.hangF : G.hang, a)[i - 1], r = L2(root(q), root({ ...q, yaw: yB(q), roll: q.roll * .3 }), sm(0, 3, i)), dir = s * (far ? lerp(-1, 1, sm(4, 20, a)) : 1), S = STREAM[which][i - 1], F = FORTH[which][i - 1], side = 1 - sm(100, 160, a) * .7;
      const x = lerp(g[0] * s, W ? S[0] * dir * side : F[0] * s, w), yy = lerp(g[1], W ? S[1] + sm(100, 170, a) * .2 : F[1], w); return [r[0] + x * len * k, r[1] + yy * len * k]; };
    const A = put(p), B = past ? put(p2) : A, u = i / 4, sw = past ? .5 : 1, fl = w * Math.sin(t * 8.5 - i * 1.25 + seed + (far ? 1.9 : 0)) * .055 * u * k, idle = (1 - w) * sw * Math.sin(t * 1.55 - i * .45 + seed + (far ? .8 : 0)) * .022 * u * k;
    pts.push([A[0] + (A[0] - B[0]) * .45 + idle, A[1] + (A[1] - B[1]) * .3 + fl]);
  }
  return pts;
}

function whole(o, G, who) {
  const h = head(o, G, who), { k, a, C, wind } = h, w = Math.abs(wind), P = {}, bA = Math.abs(normYaw(o.bodyYaw ?? o.yaw ?? 30));
  for (const q of ["near", "far"]) { const pts = plaitPts(h, G, q), v = pts[4], u = pts[3]; P[q] = plait(pts, { k, w: G.plaitW * (q === "far" && a > 25 && a < 95 ? .92 : 1), n: G.plaitN, C, t: h.t, seed: h.seed + (q === "far" ? 2 : 0), tail: who === "sister" ? .22 : .32, flick: w * Math.sin(h.t * 8.5 - 5.6 + h.seed) * .3 }); h.at[q === "near" ? "tieNear" : "tieFar"] = v; }
  const show = (q) => o.plaits !== false && (o.plaits == null || o.plaits === true || o.plaits === q), lay = (q) => o.plaitLayer ?? (wind > .45 && a < 120 ? "back" : q === "far" && bA > 60 && bA < 115 && wind < -.45 ? "back" : "front");
  let back = "", front = ""; for (const q of ["far", "near"]) if (show(q)) { if (lay(q) === "back") back += P[q]; else front += P[q]; }
  return { back, front: front + h.front, at: h.at, parts: { plaitNear: P.near, plaitFar: P.far } };
}
export const gudrunHead = (o) => whole(o, GUD, "gudrun");
export const sisterHead = (o) => whole(o, SIS, "sister");
export { fillP as fillPath, line as strokeLine, clip as clipPath, cr3, L2 as mixPt, blob };   // painter's helpers for dr-sister.mjs

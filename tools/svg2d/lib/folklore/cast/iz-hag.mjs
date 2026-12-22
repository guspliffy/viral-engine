// Izanami: THE HAG (yomotsu-shikome). Head, hair, neck, bodies, hands. Designed and coded by A1, 22 Dec 2026, off crop-I1-faces / key-I1-v2, then past them.
// ============================== USAGE ==============================
//   import { hag, hagHead, hagHand, hagArm, hagNeck, HAG_EXPR, HAG_HANDS } from "./folklore/cast/iz-hag.mjs";     IZ.resetIds() + IZ.mood(...) first in every frame
//   All numbers are screen px and degrees; k = px per hh (crown to chin, mouth shut). yaw + = faces screen right. pitch + = looks down. roll + = tips clockwise. She has NO red cord.
// 1. hagHead({ x, y, k, yaw: -95..95, pitch: -40..40, roll: any (180 = hangs from a ceiling, hair still falls to the real floor), expr, t, seed: 1,
//      jaw: 0..1 (0 shut line with tooth tips | .35 the held grin | 1 unhinged, twice her head long), grin: 0..1, tremble: 0..1 (laughter held in: cheeks shake), eyes: 0..1 (glow), look: [lx, ly] (screen, -1..1),
//      wet: 0..1 (spit threads, drops), shut: 0..1 (asleep), breath: 0..1 (nose slits flare), hair: 0..1 (length), strands: n per side, strays: 0 = none over the face, past: (t) => ({ x, y }) (hair lags 6-8 f behind it), light, lod: 0 | 1 (far / crowd) }) -> { back, front, at }
//      any of jaw, grin, ... left out comes from the expr. expr = name | { from, to, u } | { name, ...overrides }
//      HAG_EXPR: grin | held (laughing inside, .35) | hungry | listen | gape (jaw 1) | scream (blinded by the flame) | stare (grapes) | chew (jaw moves by itself) | sleep
//      at: { head, crown, chin, mouth, eyeL, eyeR (HER left / right), ear, nape (the neck enters here) }
// 2. hag(pose, { x, y, k, t, seed, flip (she faces LEFT; true = right), lean: deg, breath: 0..1 (left out = held, jerky), head: { any hagHead field; dx, dy = shift in px },
//      armR / armL: { to: [x, y] (where the hand's grip point lands), hand: pose name, ang: deg (hand direction; left out = along the forearm), elbow: [x, y] (left out = a low elbow at her side) or arch: true + bend: 1 | -1 (the wrong way: the elbow stands high above her, spider), size: .86, ...hagHand fields } | null, light, lod }) -> { back, front, hands, at }
//      draw: back, (him), front, hands. The arms are in `hands`, unless { under: true } on the arm: then in back.
//      x, y = HEAD CENTRE for  KISS (IP.KISS.hag; armR = the hand he kisses, default to = IP lips) | LOOM | SNIFF ({ along: 0..1, to: [x, y] }: head travels, body stays, neck stretches) | GIVE (armR + armL) | GAPE ({ rise: 0..1 }) | GRAB (armR grabs) | EAT (armR fist to her mouth; at.gripR = the grapes)
//      x, y = FLOOR POINT for  CROUCH ({ view: "side" | "front" }) | CRAWL ({ view, phase: 0..1 (left out = t, 14 f a cycle), surface: 0 floor | 90 wall at screen left | -90 wall at screen right | 180 ceiling }) | BOW ({ down: 0..1 }) | STAND (sleeping on her feet)
//      REACH: only an arm: { root: [x, y], armR: { to, hand } }, any length
//      at: { head: { x, y, k }, crown, chin, mouth, eyeL, eyeR, ear, neck, shoulderL/R, wristL/R, gripL/R, foot }
// 3. hagHand(pose, { x, y (WRIST), ang (0 = points screen right, 90 down, 180 left), k, side: 1 | -1 (1 = lobes curl clockwise), to: pose, u: 0..1 (blend), size, t, close, light, lod, spread }) -> { back, front, at: { wrist, grip, tips: [3], thumb } }
//      or { gripAt: [x, y] } instead of x, y. back = goes behind the held thing, front = lobes that lie over it. k = her head's k; wrist to claw tips = 1 k.
//      { stroke: 0..1, down: 0..1 } on any pose (shot 1: the given hand lifts ONE claw and draws it down his cheek; at.tips[0] = the claw's tip)
//      given | stroke (one claw lifted) | palm (close 0..1) | wave (t moves the claws; wave: amplitude 0..1) | lay | foldOver (press: 0..3 which lobe pushes) | grip (close 0..3) | edge | grab (close 0..1) | pinch (close 0..1) | laid | fist | plant
// 4. hagArm({ from, to (wrist), k, bend, len: 1 }) -> { svg, at: { elbow, wrist, ang } }.   hagNeck(points, k, { t }) -> svg
// Cost: KISS 108 KB, head 55 KB at any k, hand 11 KB, whole crouch 112 KB, lod 1 figure 25-45 KB. The far arm (armL) in bust poses comes up from under her hair; { arch: true, bend: 1 } = over her head.
// Gates: her neck is a bent stalk by design: headcheck says NECK_LONG / HEAD_TILT for owner "hag" = intended.
//   Lines for a board's .limb-warns.txt (looked at in hag-poses / hag-motion): intended * ARM_RATIO hag.* arms too long and foreshortened by design | intended * ELBOW_UP hag.* spider elbows above her back |
//   intended * ARM_POP / HAND_POP / LEG_POP / KNEE_BACK hag.* the crawl is a 14 frame gait, fast and wrong. (A pop on KISS, GIVE or LOOM is NOT covered: that is a real jump.)
// ===================================================================
import * as IZ from "../../legend-iz-look.mjs";
import { VIEWS } from "../../legend-iz-plan.mjs";
import { logArm, logHand, logLeg, logHead } from "../../limbs.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = IZ;
let PQ = 10;   // decimals of path data: whole px for figures far away
const D2R = Math.PI / 180, R1 = (v) => Math.round(v * PQ) / PQ, TAU = Math.PI * 2;
const W1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const mid = (a, b, u = .5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const rot = (p, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const inkW = (k) => Math.max(3.2, Math.min(9.5, .0185 * k + 1));

// ---------- curves ----------
export function curve(pts, corners = [], closed = true) {   // Catmull-Rom with hard corners
  const N = pts.length, C = new Set(corners), at = (i) => pts[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i) => { if (C.has(i)) return [0, 0]; const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  let cx = R1(pts[0][0]), cy = R1(pts[0][1]), d = `M${cx} ${cy}c`, first = 1;
  const num = (v) => { const q = R1(v), t = q === 0 ? "0" : String(q).replace(/^(-?)0\./, "$1."); const o = first || t[0] === "-" ? t : " " + t; first = 0; return o; };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), a = tan(i), b = tan((i + 1) % N), L = dist(p, q);
    const cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.2 / l) / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b), ex = R1(q[0] - cx), ey = R1(q[1] - cy);
    d += num(p[0] + A[0] - cx) + num(p[1] + A[1] - cy) + num(q[0] - B[0] - cx) + num(q[1] - B[1] - cy) + num(ex) + num(ey); cx = R1(cx + ex); cy = R1(cy + ey);
  }
  return d + (closed ? "Z" : "");
}
const open = (pts) => curve(pts, [], false);
const spot = (pts, u) => { const v = clamp(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(v)), f = v - i, P = (j) => pts[clamp(j, 0, pts.length - 1)], a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); return [0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f)); };
const stop = (st, u) => { for (let i = 1; i < st.length; i++) if (u <= st[i][0]) { const f = (u - st[i - 1][0]) / (st[i][0] - st[i - 1][0]); return lerp(st[i - 1][1], st[i][1], f * f * (3 - 2 * f)); } return st[st.length - 1][1]; };
// a limb: centre line pts, full widths st = [[u, w], ...] (px), n samples; cut 0..1 = which side strip [from, to] across (-1 left .. 1 right)
function tube(pts, st, n = 8, side = [-1, 1], range = [0, 1], ends = 0, ramp = null) {   // ends: 0 cut, 1 open at the start (no ink across the joint) and round at the tip, 2 round both
  const A = [], B = [];
  for (let i = 0; i <= n; i++) { const u = lerp(range[0], range[1], i / n), p = spot(pts, u), a = spot(pts, u - .02), b = spot(pts, u + .02), l = dist(a, b) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = stop(st, u) / 2, f = i / n; let [s0, s1] = side;
    if (ramp) { const q = Math.min(1, ramp[0] ? f / ramp[0] : 1, ramp[1] ? (1 - f) / ramp[1] : 1), v = q * (2 - q); if (Math.abs(s0 + s1) < .02) { s0 *= v; s1 *= v; } else if (Math.abs(s1) > Math.abs(s0)) s0 = lerp(s1, s0, v); else s1 = lerp(s0, s1, v); }   // a cel tone that runs out to a point
    A.push([p[0] + nx * w * s0, p[1] + ny * w * s0]); B.push([p[0] + nx * w * s1, p[1] + ny * w * s1]); }
  if (ends === 1) return curve(A.concat(B.reverse()), [], false);
  return curve(A.concat(B.reverse()), ends === 2 ? [] : [0, n, n + 1, 2 * n + 1]);
}
const blob = (c, rx, ry, a = 0, seed = 1, n = 8) => curve(Array.from({ length: n }, (_, i) => { const q = i / n * TAU, j = 1 + (hash(seed + i * 3.1) - .5) * .22, p = rot([Math.cos(q) * rx * j, Math.sin(q) * ry * j], a); return [c[0] + p[0], c[1] + p[1]]; }));
const fill = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${W1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const both = (d, w, col, ink = E.ink, op = 1) => `<path d="${d}" fill="${col}" stroke="${ink}" stroke-width="${W1(w)}" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"${op < 1 ? ` opacity="${op}"` : ""}/>`;   // ink behind, fill over it: overlapping forms in one path = one silhouette
const lp = (l) => l?.kind ?? "blue";
// the thin second rim on the side away from us (blue) / toward the flame
function rimAt(k, light, c) { const kd = lp(light); if (kd === "day") return null; let dx = .55, dy = -.8; if (kd === "flame" && light.from && c) { const l = dist(light.from, c) || 1; dx = (light.from[0] - c[0]) / l; dy = (light.from[1] - c[1]) / l; } const s = Math.max(2.2, .0085 * k); return [R1(dx * s), R1(dy * s), kd === "flame" ? E.rimWarm : E.rimBlue]; }
function rimOf(d, k, w, light, c) { const q = rimAt(k, light, c); return q ? `<g transform="translate(${q[0]} ${q[1]})">${line(d, w * 1.75, q[2], .9)}</g>` : ""; }
// several overlapping forms as ONE silhouette: rim, ink, fill (path data written once)
function form(d, col, k, w, light, c) { const q = rimAt(k, light, c); if (!q) return both(d, w * 2, col); const id = uid("f"); return `<defs><path id="${id}" d="${d}" stroke-linejoin="round" stroke-linecap="round"/></defs><use href="#${id}" x="${q[0]}" y="${q[1]}" fill="none" stroke="${q[2]}" stroke-width="${W1(w * 1.75)}"/><use href="#${id}" fill="${col}" stroke="${E.ink}" stroke-width="${W1(w * 2)}" paint-order="stroke"/>`; }

// ---------- the skull: outline keys facing right, yaw 0 / 35 / 85 (hh, crown -.5, chin .5) ----------
// 0 crown 1-3 far forehead 4 far brow 5 far eye notch 6 far cheekbone 7 hollow 8 upper lip 9 lower lip 10 jaw 11 chin corner 12 chin 13 14 near jaw 15 16 jaw angle 17 under the ear 18 skull base / near cheekbone 19-23 back of the skull / near forehead
const half = [[.13, -.487], [.232, -.415], [.272, -.29], [.238, -.15], [.246, -.07], [.3, .0], [.262, .075], [.216, .17], [.192, .25], [.172, .33], [.1, .465]];
const OUT = [
  [[0, -.5], ...half, [0, .505], ...half.slice().reverse().map(([x, y]) => [-x, y])],
  [[-.04, -.5], [.12, -.475], [.235, -.39], [.283, -.26], [.29, -.125], [.252, -.045], [.29, .03], [.262, .11], [.268, .2], [.252, .27], [.228, .34], [.2, .45], [.125, .51], [.04, .485], [-.05, .41], [-.125, .32], [-.195, .215], [-.215, .11], [-.31, .1], [-.405, .0], [-.45, -.12], [-.43, -.28], [-.335, -.42], [-.19, -.485]],
  [[-.06, -.5], [.1, -.48], [.225, -.41], [.3, -.28], [.338, -.145], [.282, -.055], [.33, .05], [.32, .115], [.362, .2], [.345, .265], [.31, .335], [.302, .45], [.245, .51], [.15, .485], [.04, .42], [-.06, .34], [-.13, .24], [-.155, .14], [-.25, .13], [-.385, .05], [-.47, -.1], [-.46, -.27], [-.36, -.42], [-.21, -.485]]];
const YAWS = [0, 35, 85], JW = [0, 0, 0, 0, 0, 0, 0, 0, .06, .62, 1, 1, 1, 1, .92, .62, .22, 0, 0, 0, 0, 0, 0, 0], JW0 = [0, 0, 0, 0, 0, 0, 0, 0, .06, .62, 1, 1, 1, 1, 1, .62, .06, 0, 0, 0, 0, 0, 0, 0];
const UPT = [.08, .12, .09, .15, .1, .175, .115, .16, .1, .18, .11, .13, .075], LOT = [.07, .115, .145, .095, .16, .11, .135, .17, .1, .14, .095, .065];
export const HAG_EXPR = {
  grin: { jaw: .3, grin: .8, tremble: 0, eyes: 1, open: 1, slant: .3, wet: .4 },
  held: { jaw: .35, grin: 1, tremble: 1, eyes: 1, open: .86, slant: .5, wet: .7 },
  hungry: { jaw: .46, grin: .35, tremble: 0, eyes: 1, open: .92, slant: .9, wet: 1 },
  listen: { jaw: .05, grin: .55, tremble: 0, eyes: 1, open: 1.12, slant: -.1, wet: .2 },
  gape: { jaw: 1, grin: .2, tremble: 0, eyes: 1, open: 1.1, slant: .6, wet: 1 },
  scream: { jaw: .8, grin: .1, tremble: 1, eyes: .5, open: .2, slant: 1.1, wet: 1, pull: 1 },
  stare: { jaw: .14, grin: .1, tremble: 0, eyes: 1, open: 1.25, slant: -.3, wet: .8 },
  chew: { jaw: .25, grin: .3, tremble: 0, eyes: 1, open: .95, slant: .5, wet: 1, chew: 1 },
  sleep: { jaw: .06, grin: .2, tremble: 0, eyes: 0, open: 1, slant: 0, wet: .3, shut: 1 },
};
const FIELDS = ["jaw", "grin", "tremble", "eyes", "open", "slant", "wet", "pull", "chew", "shut"];
function exprOf(e = "held") {
  if (typeof e === "string") return HAG_EXPR[e] ?? (() => { throw new Error(`hag: no expr "${e}"`); })();
  if (e.from) { const a = exprOf(e.from), b = exprOf(e.to), u = e.u ?? 0; return Object.fromEntries(FIELDS.map((f) => [f, lerp(a[f] ?? 0, b[f] ?? 0, u)])); }
  return { ...exprOf(e.name ?? "held"), ...e };
}
// her eyes jump like an insect: hold, then 2 frames to the next point
function dart(t, seed) { const per = .43, i = Math.floor(t / per + hash(seed)), f = t / per + hash(seed) - i, q = (j, c) => (hash(seed * 7.3 + j * 3.7 + c) - .5) * 2, u = sm(0, .16, f); return [lerp(q(i - 1, 0), q(i, 0), u), lerp(q(i - 1, 5), q(i, 5), u)]; }

export function hagHead(o = {}) {
  const X = exprOf(o.expr ?? "held"), k = o.k ?? 400, t = o.t ?? 0, seed = o.seed ?? 1, lod = o.lod ?? 0, W = inkW(k), light = o.light ?? { kind: "blue" };
  const v = (f) => o[f] ?? X[f] ?? 0, yaw = clamp(o.yaw ?? -30, -95, 95), f = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -45, 45), roll = o.roll ?? 0;
  const tr = v("tremble"), shut = v("shut"), pull = v("pull"), wet = v("wet"), grin = v("grin");
  const jaw = clamp(v("jaw") + v("chew") * .12 * Math.sin(t * TAU * 2.2) + tr * .012 * Math.sin(t * TAU * 9.3));
  const D = .05 * sm(0, .35, jaw) + .86 * Math.pow(clamp((jaw - .3) / .7), 1.25), G = D + .15 * sm(0, .33, jaw);   // chin drop, lip gap
  const jt = .34 * Math.sin(Math.PI * Math.pow(jaw, .7)) * f;                                                          // the jaw lets go at one side first
  const cy = Math.cos(a * D2R), sy = Math.sin(a * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R);
  const S = (x, y) => { const p = rot([x * f * k, y * k], roll); return [o.x + p[0], o.y + p[1]]; };
  const P3 = ([x, y, z]) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, y * cp + z1 * sp, -y * sp + z1 * cp]; };
  const Q = (p) => { const q = P3(p); return S(q[0], q[1]); };
  const shake = (i, amp = .0055) => tr * amp * Math.sin(t * TAU * 10.7 + i * 2.1);
  // ---- outline
  const yi = a < 35 ? 0 : 1, yu = clamp((a - YAWS[yi]) / (YAWS[yi + 1] - YAWS[yi])), prof = sm(20, 40, a);
  const C2 = OUT[yi].map((p, i) => {
    const q = OUT[yi + 1][i]; let x = lerp(p[0], q[0], yu), y = lerp(p[1], q[1], yu); const w = lerp(JW0[i], JW[i], prof);
    x = x * (1 - .28 * jaw * w) + jt * .12 * w * jaw; y += w * D * (1 + x * jt * 1.2);
    if (i > 5 && i < 9 || i > 14 && i < 18) { x += shake(i); if (jaw > .4) x *= 1 - .1 * (jaw - .4) * (1 - prof * .5); }
    if (pull) { if (i > 3 && i < 9) y -= .02 * pull; }
    const zc = .2 * cy * sm(.1, .5, y) - .06 * sm(-.2, -.5, y); return S(x, y * cp + zc * sp);
  });
  const face = curve(C2), cid = uid("hf"), c0 = [o.x, o.y];
  // ---- mouth curves in 3D: s -1 (near corner) .. 1 (far corner)
  const Up = (s) => { const ph = s * 86 * D2R, c = Math.abs(s), y0 = .238 - .15 * Math.pow(c, 1.6) - grin * (.03 + .035 * Math.pow(c, 3)) + .012 * Math.sin(s * f * -9 + 1); return [.243 * Math.sin(ph), y0 + shake(s * 4, .004), .02 + lerp(.272, .335, sm(30, 80, a)) * Math.cos(ph)]; };
  const Lo = (s) => { const u = Up(s), c = Math.abs(s), g = Math.pow(Math.max(0, 1 - Math.pow(c, lerp(2.1, 3.2, jaw))), lerp(.85, .62, jaw)); return [u[0] * (1 - .3 * jaw * g) + jt * .1 * jaw * g, u[1] + .004 + G * g * (1 + u[0] * jt * 1.6), u[2] * (1 - .3 * jaw * g)]; };
  const sPeak = (() => { let b = 1, m = -9; for (let s = -1; s <= 1.001; s += .04) { const x = P3(Up(s))[0]; if (x > m) { m = x; b = s; } } return Math.min(1, b); })();
  const ss = Array.from({ length: 11 }, (_, i) => lerp(-1, sPeak, i / 10)), U2 = ss.map((s) => Q(Up(s))), L2 = ss.map((s) => Q(Lo(s)));
  const mouthD = curve(U2.concat(L2.slice().reverse()), [0, 10, 11, 21]), mid2 = uid("hm");
  let s = "";
  // ---- skin and planes
  const side = [-1, 1].filter((sd) => sd < 0 || a < 62), poly = (pts, sd) => curve(pts.map(([x, y, z]) => Q([x * sd, y, z])));
  const jy = (y) => y + D * sm(.2, .36, y);
  s += form(face, M.hskin, k, W, light, c0) + `<clipPath id="${cid}"><path d="${face}"/></clipPath><g clip-path="url(#${cid})">`;
  const shadeSide = C2.map((p, i) => [p[0] - (i > 8 && i < 17 ? -.02 : f * -.055) * k, p[1] - .035 * k]);
  s += `<path fill-rule="evenodd" d="${face}${curve(shadeSide)}" fill="${M.hskinS}" opacity=".55"/>`;
  let pl = "", dk = "", lt = "";
  for (const sd of side) {
    pl += poly([[.29, .03, .07], [.215, .05, .19], [.155, .09, .26], [.135, jy(.2), .26], [.125, jy(.38), .2], [.19, jy(.36), .1], [.225, jy(.22), .04]], sd);
    pl += poly([[.255, -.3, .1], [.205, -.23, .19], [.2, -.12, .21], [.255, -.06, .12], [.285, -.16, .02]], sd);
    dk += poly([[.285, .035, .07], [.225, .06, .17], [.175, .1, .22], [.19, .17, .16], [.235, .13, .06]], sd);
    dk += poly([[.012, -.12, .3], [.05, -.14, .29], [.075, -.06, .25], [.045, .03, .27], [.022, .0, .3]], sd);
    lt += poly([[.292, -.004, .07], [.235, .022, .19], [.15, .045, .265], [.225, .044, .19]], sd) + poly([[.02, -.41, .2], [.12, -.4, .17], [.175, -.3, .21], [.12, -.205, .28], [.03, -.215, .31]], sd) + poly([[.025, jy(.42), .27], [.07, jy(.44), .24], [.05, jy(.485), .22], [.01, jy(.48), .24]], sd);
  }
  lt += curve([[-.014, -.08, .33], [.014, -.08, .33], [.02, .03, .37], [.012, .075, .375], [-.012, .075, .375], [-.02, .03, .37]].map(Q));
  s += fill(pl, M.hskinS, .85) + fill(dk, M.hskinD, .6) + fill(lt, M.hskinL, .62);
  if (!lod) {   // plates of the skull, veins, spots
    const li = (arr) => arr.map((q) => open(q.map(Q))).join("");
    s += line(li([[[0, -.49, .0], [.012, -.42, .19], [-.008, -.34, .27], [.01, -.25, .3]], [[.01, -.42, .19], [.1, -.44, .1], [.19, -.4, .03]], [[-.01, -.42, .19], [-.11, -.43, .1], [-.19, -.4, .03]]]), W * .5, M.hskinS, .8);
    const vein = (sd) => [[[.275, -.05, .06], [.262, -.12, .11], [.272, -.19, .08], [.25, -.27, .1], [.232, -.35, .08]], [[.262, -.12, .11], [.225, -.17, .19], [.2, -.25, .2]], [[.25, -.27, .1], [.27, -.31, .02]], [[.225, -.17, .19], [.235, -.23, .17]], [[.215, jy(.27), .1], [.18, jy(.34), .15], [.165, jy(.42), .13]]].map((q) => q.map(([x, y, z]) => [x * sd, y, z]));
    s += line(li(side.flatMap(vein)), W * .62, mix(M.hskinS, M.hskinD, .55), .85);
    s += fill([[-.12, -.33, .23, .03], [.05, -.29, .29, .017], [-.21, -.38, .08, .022], [.16, jy(.34), .2, .014]].map(([x, y, z, r], i) => blob(Q([-x * f, y, z]), r * k, r * k * .75, 20 * i, i + 3)).join(""), M.hskinS, .55);
  }
  s += "</g>";
  // ---- light of the flame: a warm wash from below, violet away from it
  if (lp(light) === "flame" && light.from) { const gi = uid("hl"), al = light.a ?? 1, fr = light.from, dd = dist(fr, c0); s += `<radialGradient id="${gi}" gradientUnits="userSpaceOnUse" cx="${R1(fr[0])}" cy="${R1(fr[1])}" r="${R1(dd + k * .75)}"><stop offset="0" stop-color="${E.flame}" stop-opacity=".62"/><stop offset=".45" stop-color="${E.flame}" stop-opacity=".3"/><stop offset=".72" stop-color="${M.hskinD}" stop-opacity=".08"/><stop offset="1" stop-color="${M.hskinD}" stop-opacity=".78"/></radialGradient>` + `<path d="${face}" fill="url(#${gi})" opacity="${al}"/>`; }
  // ---- the mouth
  const teeth = (row, up) => {
    const N = row.length; let body = "", root = "", sh = "";
    for (let i = 0; i < N; i++) {
      const h2 = (N - 1) / 2, q = (i - h2) / h2 * (up ? .93 : .88), an = f > 0 ? i : N - 1 - i; if (q > sPeak) continue;
      const e = up ? Up : Lo, wd = (.31 + .07 * hash(an + 60)) / h2 * (up ? .94 : .9), A = Q(e(Math.max(-1, q - wd))), B = Q(e(Math.min(sPeak, q + wd))), c = e(q), gap = Lo(q)[1] - Up(q)[1];
      const lj = (hash(an * 3.3 + (up ? 1 : 9)) - .5), full = row[an] * (1 + .35 * sm(.45, 1, jaw)), len = Math.max(up ? (.018 + .02 * hash(an + 4)) * (1 - Math.abs(q) * .5) : .004, Math.min(full, gap * .86 + (up ? .012 : 0)));
      const tip = Q([c[0] + lj * .028, c[1] + (up ? len : -len), c[2] + (up ? .012 : .004)]), dir = up ? -1 : 1, bA = mid(A, B, .06), bB = mid(A, B, .94), b0 = mid(A, B), bend = (hash(an * 1.7) - .5) * .16 * dist(A, B);
      const m1 = mid(bA, tip, .5), m2 = mid(bB, tip, .5), g = (w) => [w[0] + (m2[0] - m1[0]) * .1 + bend, w[1]];
      const off = [(b0[0] - tip[0]) * .1, (b0[1] - tip[1]) * .1], T = (w) => `${R1(w[0])},${R1(w[1])}`;
      body += `M${T([bA[0] + off[0], bA[1] + off[1]])}Q${T(g(m1))} ${T(tip)}Q${T([m2[0] - (m2[0] - m1[0]) * .1 + bend, m2[1]])} ${T([bB[0] + off[0], bB[1] + off[1]])}Z`;
      const rA = mid(bA, tip, .05), rB = mid(bB, tip, .05), rt = mid(b0, tip, .2 + .14 * hash(an + 30));
      root += `M${T(bA)}L${T(rA)}Q${T(mid(rA, rt, .7))} ${T(rt)}Q${T(mid(rB, rt, .6))} ${T(rB)}L${T(bB)}Z`;
      const s0 = mid(b0, tip, .3); sh += `M${T(mid(bB, tip, .08))}L${T(tip)}L${T(mid(s0, bB, .35))}Z`;
    }
    return both(body, Math.max(1.6, W * .55), M.tooth) + (lod ? "" : fill(sh, M.toothD, .75)) + fill(root, M.throat, .88);
  };
  const off2 = (e, q, d) => { const p = e(q); return Q([p[0] * .97, p[1] + d, p[2] - .01]); };
  s += line(mouthD, W * 2.3) + line(mouthD, W * 1.1, M.gum) + fill(mouthD, M.throat) + `<clipPath id="${mid2}"><path d="${mouthD}"/></clipPath><g clip-path="url(#${mid2})">`;
  if (jaw > .4) {   // the way down: rings of the throat, a thin black tongue
    const v2 = sm(.4, .8, jaw), cx = (q, d) => { const a0 = Up(q), b0 = Lo(q); return Q([lerp(a0[0], b0[0], d), lerp(a0[1], b0[1], d), .1]); };
    [.8, .55, .32].forEach((r, i) => { s += fill(curve([[-r * .7, .3], [-.0, .16 + i * .05], [r * .7 * Math.min(1, sPeak + .3), .3], [r * .62, .62], [0, .8 - i * .06], [-r * .62, .62]].map(([q, d]) => cx(q, d))), [M.gum, M.hskinD, M.throat][i], (i ? .8 : .5) * v2); });
    s += fill(curve([cx(-.24, .97), cx(-.17, .72), cx(-.06, .5), cx(.05 + .03 * Math.sin(t * 5), .44), cx(.08, .6), cx(.2, .8), cx(.24, .97)]), mix(M.gum, M.hskinS, .35), v2) + line(open([cx(0, .95), cx(.01, .75), cx(.03, .55)]), W * .5, M.throat, v2);
  }
  const gw = .03 + .012 * jaw; if (!lod) for (const [e, d] of [[Up, gw], [Lo, -gw]]) { const g1 = ss.map((q) => off2(e, q, -d * .5)), g2 = ss.map((q, i) => off2(e, q, d * (1 - Math.abs(q) * .45) * (1 + .3 * (i % 2)))); s += fill(curve(g1.concat(g2.reverse())), M.gum) + (lod ? "" : line(open(ss.slice(1, 8).map((q) => off2(e, q, d * .3))), W * .4, mix(M.gum, M.hskinL, .5), .6)); }
  s += "</g>" + teeth(LOT, false) + teeth(UPT, true);
  if (jaw > .45) {   // cheeks that tore and still hold by strings of skin
    const w0 = sm(.45, .75, jaw); let b = ""; for (const q of [-.93, -.79, .79, .93]) if (q < sPeak) { const A = Q(Up(q)), B = Q(Lo(q)), h = dist(A, B), w = (.034 - .012 * hash(q * 9)) * k * Math.min(1, w0 + .3); if (h > .03 * k) b += tube([A, [mid(A, B)[0] - f * Math.sign(q) * .012 * k, mid(A, B)[1]], B], [[0, w * 1.7], [.5, w * .42], [1, w * 1.6]], 6); }
    if (b) s += both(b, W * .9, mix(M.hskinS, M.gum, .25));
  }
  // creases: torn corners, folds beside the mouth, purse lines over the lip
  const L3 = (arr) => arr.map((q) => open(q.map(Q))).join(""); const LA = (arr) => L3(arr.map((q) => q.map(([x, y, z]) => [-x * f, y, z]))); let cr = "", fine = "";
  for (const sd of side) {
    const c = Up(sd), z = (dx, dy, dz = 0) => [c[0] + dx * sd, c[1] + dy, c[2] + dz];
    cr += L3([[z(-.004, 0), z(.02, -.022, -.03), z(.026, -.052, -.055)], [z(-.004, .004), z(.022, .006, -.03), z(.034, .0, -.06)], [z(-.004, .008), z(.012, .036, -.02), z(.012, .066, -.03)]]);
    cr += L3([[[.05 * sd, .085, .345], [.115 * sd, .1 - .02 * grin, .31], [.19 * sd, .08 - .03 * grin, .225], [.23 * sd, .045 - .03 * grin, .15]]]);
    if (!lod) fine += L3([[[.2 * sd, jy(.2), .17], [.185 * sd, jy(.28), .19], [.14 * sd, jy(.36), .2]], [[.232 * sd, jy(.2), .08], [.215 * sd, jy(.29), .1], [.17 * sd, jy(.38), .12]], [[.05 * sd, jy(.445), .27], [.03 * sd, jy(.425), .29], [0, jy(.42), .295]]]);
  }
  if (!lod) for (let i = -4; i < 5; i++) { const q = i * .13 + .03, p = Up(q); if (q < sPeak - .1) fine += L3([[[p[0], p[1] - .014, p[2]], [p[0] * .93, p[1] - .04 - .02 * hash(i + 9), p[2]]]]); }
  s += line(cr, W * .62) + (fine ? line(fine, W * .4, M.hskinD, .85) : "");
  // ---- nose: only a ridge and two slits
  const fl = 1 + .35 * (o.breath ?? (.5 + .5 * Math.sin(t * TAU * (tr ? 2.4 : .3)))) * (tr ? 1 : .5);
  for (const sd of side) { const n1 = [.019 * sd, .068, .37], n2 = [.045 * sd * fl, .118, .345], n3 = [.022 * sd, .126, .36]; s += fill(curve([n1, [.041 * sd * fl, .088, .355], n2, n3].map(Q)), M.throat); }
  s += line(L3([[[.03, -.075, .3], [.026, -.01, .335], [.03, .05, .355], [.046 * fl, .1, .35]].map((q) => [q[0] * lerp(.25, 1, sm(3, 22, a)), q[1], q[2]]), [[-.05 * fl, .1, .335], [-.062, .075, .32]]]), W * .6);
  // ---- eyes
  const at = {}, glowId = uid("hg"), dt = dart(t, seed), lk = o.look ?? [0, 0]; let eyesS = "", usesGlow = false;
  for (const sd of side) {
    const her = sd * f > 0 ? "L" : "R", low = her === "L" ? .02 : 0, big = her === "L" ? 1.07 : 1, C = [.13 * sd, -.032 + low - pull * .02, .205], psi = (a + sd * 25) * D2R, fs = Math.max(.12, Math.cos(psi));
    const c = P3(C), op = v("open") * (1 - shut * .93), sl = v("slant"), hw = .09 * fs * big, hh = .082 * cp * big;
    const EY = (m, u2 = 1) => [[-1, .42], [-.72, -.12], [-.15, -.62], [.5, -.92], [1.04, -.8], [1, -.1], [.52, .62], [-.15, .92], [-.72, .84]].map(([x, y]) => { let yy = y < .2 ? lerp(.35, y, op) : lerp(.45, y, Math.min(1, .3 + op * .75)); yy += (y < .2 ? -x * .22 * sl * (x < 0 ? 1.3 : .5) : 0); return S(c[0] + x * hw * sd * m, c[1] + yy * hh * m * u2 + (m - 1) * .012); });
    at["eye" + her] = S(c[0], c[1]);
    if (!lod) s += fill(curve(EY(1.62)), M.hskinS, .6);
    s += fill(curve(EY(1.3)), M.hskinD, .75) + line(curve(EY(1.03)), W * 1.1) + fill(curve(EY(1)), mix(E.ink, M.throat, .5));
    // creases round the hollow
    const arc = (m, i0, i1) => { const e = EY(m); return open(e.slice(i0, i1)); };
    if (!lod) { s += line(arc(1.4, 5, 9) + arc(1.72, 6, 9) + arc(1.42, 1, 5), W * .5, E.ink, .9) + line(arc(1.98, 6, 9) + arc(1.68, 2, 5) + (fs > .4 ? L3([0, 1, 2].map((i) => [[C[0] + .1 * sd, C[1] - .03 + i * .024, .16], [C[0] + .125 * sd, C[1] - .04 + i * .034, .11], [C[0] + .142 * sd, C[1] - .056 + i * .05, .07]])) : ""), W * .4, M.hskinD, .9); }
    else s += line(arc(1.42, 1, 5), W * .5);
    const g = v("eyes") * (1 - shut); if (g > .01 && fs > .2) {
      usesGlow = true; const lx = clamp(lk[0] * .8 + dt[0] * .22, -1, 1) * .042 * fs, ly = clamp(lk[1] * .8 + dt[1] * .2, -1, 1) * .028, cc = P3([C[0], C[1] + .006, C[2]]), base = S(cc[0], cc[1]), p = [base[0] + lx * k, base[1] + ly * k], r = .0195 * k * (pull ? .7 : 1), ry = r * Math.min(1, .35 + op * .8);
      eyesS += `<ellipse cx="${R1(p[0])}" cy="${R1(p[1])}" rx="${R1(.078 * k * (.4 + .6 * fs))}" ry="${R1(.07 * k * Math.min(1, op + .2))}" fill="url(#${glowId})" opacity="${Math.round(95 * g) / 100}"/>` + fill(blob(p, r * (.5 + .5 * fs), ry, 0, seed + sd, 7), E.hagEye, g) + (lod ? "" : fill(blob(p, r * .34, ry * .4, 0, 3, 5), E.ink));
    }
  }
  if (usesGlow) s += `<radialGradient id="${glowId}"><stop offset="0" stop-color="${E.hagGlow}" stop-opacity=".8"/><stop offset=".45" stop-color="${E.hagGlow}" stop-opacity=".25"/><stop offset="1" stop-color="${E.hagGlow}" stop-opacity="0"/></radialGradient>` + eyesS;
  // forehead: worry lines that pull to one side
  if (!lod) s += line(LA([[[-.15, -.2, .24], [-.06, -.178, .3], [.04, -.19, .31], [.14, -.215, .25]], [[-.13, -.245, .24], [-.03, -.226, .3], [.08, -.24, .29]], [[-.018, -.075, .32], [-.028, -.115, .31], [-.02, -.15, .31]], [[.02, -.08, .32], [.026, -.12, .31]]]), W * .5, E.ink, .85);
  // ---- ear
  if (a > 8) { const e = P3([-.292, .005, -.075]), ew = .062 * sm(5, 45, a) + .012, E2 = (arr) => arr.map(([x, y]) => S(e[0] + x * ew, e[1] + y * .125)), ed = curve(E2([[.55, -.5], [.1, -1.05], [-.75, -1.25], [-1.05, -.55], [-.7, .15], [-.62, .6], [-.2, .72], [-.28, 1.05], [.25, 1.0], [.5, .4]]), [2, 6]); s += both(ed, W * 1.7, M.hskin) + fill(curve(E2([[.3, -.5], [-.15, -.8], [-.65, -.8], [-.7, -.4], [-.35, 0], [-.3, .4], [.2, .3]])), M.hskinS) + line(open(E2([[.25, .35], [-.15, .1], [-.05, -.3], [-.55, -.65]])), W * .5); }
  // ---- hair: straight wet strands; they slide over the skull toward the REAL floor and then hang
  const inv = (g) => { const p = rot([g[0], g[1]], -roll), x = p[0] * f, y = p[1], z = g[2], y1 = y * cp - z * sp, z1 = y * sp + z * cp; return [x * cy - z1 * sy, y1, x * sy + z1 * cy]; };
  const nrm = (q) => { const l = Math.hypot(...q) || 1; return q.map((w) => w / l); }, dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], g3 = inv([0, 1, 0]), SK = (n, l = 1.03) => [n[0] * .283 * l, -.115 + n[1] * .39 * l, -.085 + n[2] * .39 * l];
  const caps = { b: "", f: "" }, prev = {}; const N = o.strands ?? (lod ? 6 : 11), len = o.hair ?? 1, back = [], front = [], drops = [], past = o.past ?? (() => ({ x: o.x, y: o.y })), pp = [0, .08, .16, .25].map((d) => past(t - d)), nw = past(t);
  const lag = (u) => { const i = Math.min(2, Math.floor(u * 3)), w = u * 3 - i; return [lerp(pp[i].x, pp[i + 1].x, w) - nw.x, lerp(pp[i].y, pp[i + 1].y, w) - nw.y]; };
  const strand = (sd, i, stray) => {
    const h = (c) => hash(seed * 17 + i * 5.3 + (sd * f + 2) * 31 + c), q = stray ? h(1) * .2 : (i + .3 + .5 * h(1)) / N, pa = lerp(62 - 34 * sm(40, 80, a), -78, q) * D2R; if (!stray && h(9) < (o.bald ?? .06)) return;
    const n0 = nrm([sd * .05, -Math.cos(pa), Math.sin(pa)]), fall = Math.max(0, -sd * g3[0]), Tg = nrm([0, 1, 2].map((c) => g3[c] * .75 + (c === 0 ? sd * (stray ? [.05, .66, .85, .5][i % 4] : 1.05 + 1.1 * fall) - (stray ? g3[0] * .55 : 0) : 0) + (c === 2 ? (stray ? .95 : lerp(-.12 - .5 * sm(40, 80, a), -1.15, q) - 1.3 * fall) : 0)));
    const om = Math.acos(clamp(dot(n0, Tg), -1, 1)), sl = (u) => { const so = Math.sin(om) || 1; return nrm([0, 1, 2].map((c) => (Math.sin((1 - u) * om) * n0[c] + Math.sin(u * om) * Tg[c]) / so)); };
    const lim = stray ? -.2 : .02 + .14 * h(3); let ue = 1; for (let u = 0; u <= 1; u += .1) if (dot(sl(u), g3) > lim) { let lo = Math.max(0, u - .1), hi = u; for (let j = 0; j < 9; j++) { const m = (lo + hi) / 2; if (dot(sl(m), g3) > lim) hi = m; else lo = m; } ue = hi; break; }
    ue = Math.max(ue, (.1 + .75 * h(3)) * sm(.05, .6, dot(n0, g3)));   // head down: the hair hangs from all over the scalp
    const over = [], zs = []; for (let j = 0; j <= 4; j++) { const p = P3(SK(sl(ue * j / 4), 1.035 + .03 * h(4))); over.push(S(p[0], p[1])); zs.push(p[2]); }
    if (!stray) { const c = caps, pv = prev[sd]; if (pv) { const zz = (zs[2] + pv.zs[2]) / 2, dd = `M${pv.over.concat(over.slice().reverse()).map((p) => R1(p[0]) + "," + R1(p[1])).join("L")}Z`; if (zz > -.05) c.f += dd; else c.b += dd; } prev[sd] = { over, zs }; }
    const e = over[4], pr = over[3], dl = dist(e, pr) || 1, out = (e[0] - pr[0]) / dl, dwn = (e[1] - pr[1]) / dl, Ln = (stray ? .55 + .5 * h(5) : 1.0 + .95 * h(5)) * len * k * (lod ? .8 : 1);
    const hang = [.12, .4, .72, 1].map((u) => { const lg = lag(u), sw = Math.sin(t * 1.3 + i * .8 + u * 2.2) * .012 * u * k; return [e[0] + out * (stray ? .05 : .1) * k * (1 - Math.exp(-u * 9)) + sw + (h(6) - .5) * .13 * k * u + lg[0] * .8, e[1] + Ln * u + lg[1] * .4]; });
    const w = (stray ? .03 : lerp(.085, .15, h(7)) * (lod ? 1.35 : 1)) * k, all = over.concat(hang), z = zs[4], ws = stray ? [[0, w * .08], [.16, w * .9], [.3, w], [.55, w * .7], [.8, w * .4], [1, w * .14]] : [[0, w * .1], [.14, w * .9], [.3, w], [.55, w * .86], [.8, w * .5], [1, w * .1]];
    const item = { stray, d: tube(all, ws, lod ? 5 : 9), z, col: h(8) < .16 ? M.hhair : M.hhairL, hi: null };
    if (z < -.02) { back.push(item);      // it goes over the edge of the head: the part we see runs on down its own strand and ends in a point, never in a cut
      let cr = -1; for (let j = 0; j < 4; j++) if (zs[j] > .02 && zs[j + 1] <= .02) cr = j + (zs[j] - .02) / (zs[j] - zs[j + 1]); const grow = sm(1, 2.2, cr), uE = (cr + .5 + 2.1 * sm(-.34, -.03, z)) / 8;
      if (grow > .02) front.push({ d: tube(all, [[0, w * .08], [uE * .34, w * .9 * grow], [uE * .6, w * grow], [uE * .82, w * .62 * grow], [uE, 0]], lod ? 5 : 9, [-1, 1], [0, uE]), z: -1, col: item.col }); } else front.push({ ...item, line: !lod && h(10) > .35 ? tube(all, [[0, 0], [.3, w * .16], [.8, w * .05], [1, 0]], 7) : null });
    if (h(11) < .5 + wet * .3) { const per = 2.2 + 2.4 * h(12), ph = (t / per + h(13)) % 1, end = hang[3], r = .0135 * k * Math.min(1, .35 + ph * 1.1), y = ph < .78 ? 0 : Math.pow((ph - .78) * per, 2) * 1.6 * k; if (y < 3 * k) (z < -.02 ? back : drops).push({ drop: 1, z, d: `M${R1(end[0])},${R1(end[1] - r * 2.2 + y)}q${R1(r * 1.1)},${R1(r * 2)} ${R1(r)},${R1(r * 2.9)}a${R1(r)},${R1(r)} 0 1 1 ${R1(-2 * r)},0q0,${R1(-r)} ${R1(r)},${R1(-r * 2.9)}Z` }); }
  };
  for (let i = N - 1; i >= 0; i--) for (const sd of [1, -1]) strand(sd, i, false);
  if ((o.strays ?? 1) > 0) for (let i = 0; i < 2; i++) strand((i % 2 ? -1 : 1) * f, i + 40, true);
  const hw = Math.max(1.5, W * .5), dr = (list, cp = "") => { const m = list.filter((q) => !q.drop); return `<path d="${m.filter((q) => !q.stray).map((q) => q.d).join("")}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${W1(W * 2)}" stroke-linejoin="round"/>` + cp + m.map((q) => `<path d="${q.d}" fill="${q.col}" stroke="${q.stray ? M.hskinD : M.hhairD}" stroke-width="${W1(hw * .8)}"/>` + (q.line ? fill(q.line, M.hhairD) : "")).join("") + list.filter((q) => q.drop).map((q) => both(q.d, hw * 1.2, M.hhairL)).join(""); };
  const cap = (d) => d ? `<path d="${d}" fill="${M.hhair}" stroke="${M.hhair}" stroke-width="${W1(W)}"/>` : "", hairF = dr(front, cap(caps.f)) + dr(drops);
  // ---- the bone comb over her LEFT ear, stuck in crooked long ago
  let comb = ""; let combBack = false; if (!lod && (o.comb ?? 1)) { const cn = nrm([.86 * f, -.4, -.34]); combBack = P3(cn)[2] < .1; const c = P3(SK(cn, 1.06)), B = (x, y) => { const p = rot([-x * f * .8, y * .8], 38 * f); return S(c[0] + p[0], c[1] + p[1]); }; const cb = curve([B(-.1, -.035), B(-.05, -.062), B(.05, -.062), B(.1, -.035), B(.098, -.005), B(-.098, -.005)], [0, 3, 4, 5]), tt = [-.085, -.055, -.02, .04, .08].map((x, i) => curve([B(x - .011, -.01), B(x + .011, -.01), B(x + .003, .07 - .03 * (i % 2))], [0, 1, 2])).join(""); comb = both(tt, W * 1.3, M.bone) + both(cb, W * 1.3, M.bone) + line(open([B(-.07, -.03), B(0, -.042), B(.07, -.03)]), W * .4, M.combD); }
  // ---- spit
  let spit = ""; if (wet > .2 && jaw > .16 && !lod) for (const [q, c, h0] of [[-.52, 0, .7], [-.16, 1, 1], [.2, 2, .85]]) if (q < sPeak) { const A = Q([Up(q)[0], Up(q)[1] + .07 * Math.min(1, jaw * 2.5), Up(q)[2]]), B = Q(Lo(q + .05)), sw = .012 * k * Math.sin(t * 2.1 + c); if (c < 2 || wet > .6) { spit += tube([A, [mid(A, B)[0] + sw, mid(A, B)[1] + .02 * k], B], [[0, .014 * k], [.35, .004 * k], [.6, .009 * k], [.75, .004 * k], [1, .015 * k]], 7); } if (c === 1) { const per = 3.1, ph = (t / per + .3) % 1, L = .05 + .2 * ph * h0 * wet; spit += tube([B, [B[0], B[1] + L * k * .5], [B[0] + sw, B[1] + L * k]], [[0, .012 * k], [.7, .004 * k], [.92, .017 * k], [1, .004 * k]], 6); } }
  if (spit) spit = both(spit, Math.max(1, W * .3), E.tear, M.hskinD, .92);
  at.head = { x: o.x, y: o.y, k }; at.crown = C2[0]; at.chin = C2[12]; at.mouth = mid(Q(Up(Math.min(0, sPeak))), Q(Lo(Math.min(0, sPeak)))); at.mouthTop = Q(Up(Math.min(0, sPeak))); at.ear = Q([-.29, .01, -.07]); at.nape = S(lerp(0, -.2, sm(0, 60, a)), .14); at.eyeL ??= at.eyeR; at.eyeR ??= at.eyeL;
  if (o.log !== false) logHead({ owner: o.owner ?? "hag", head: c0, rot: roll, headH: k, headW: .75 * k, jaw: at.nape, neckTop: o.neckTop ?? at.nape, neckBase: o.neckBase ?? at.nape, k: 1, view: a < 60 ? "front" : "side", hidden: !o.neckBase, creature: true });
  return { back: (combBack ? comb : "") + dr(back, cap(caps.b)), front: `<g>${s}${hairF}${combBack ? "" : comb}${spit}</g>`, at };
}

// ---------- the neck: a bent stalk, vertebrae on the outside, two cords ----------
export function hagNeck(pts, k, o = {}) {
  const W = inkW(k), side = o.side ?? 1, st = [[0, .36 * k], [.18, .235 * k], [.5, .165 * k], [.82, .175 * k], [1, .21 * k]], nm = (u) => { const a = spot(pts, u - .02), b = spot(pts, u + .02), l = dist(a, b) || 1; return [-(b[1] - a[1]) / l * side, (b[0] - a[0]) / l * side]; };
  const nk = o.lod ? 3 : 8; let kn = "", kl = ""; for (let i = 0; i < nk; i++) { const u = .08 + i / nk * .86, p = spot(pts, u), n = nm(u), w = stop(st, u) / 2, a = Math.atan2(n[1], n[0]) / D2R, c = [p[0] + n[0] * w * .98, p[1] + n[1] * w * .98]; kn += blob(c, .042 * k, .036 * k, a, i, 6); kl += blob([c[0] + n[0] * .012 * k, c[1] + n[1] * .012 * k], .016 * k, .02 * k, a, i, 5); }
  const d = tube(pts, st, 9, [-1, 1], [0, 1], 1), S = side > 0 ? [-1, -.35] : [.35, 1]; let s = form(kn + d, M.hskin, k, W, o.light, pts[0]);
  s += fill(tube(pts, st, 8, S, [.02, 1], 0, [.3, 0]), M.hskinS, .8) + (o.lod ? "" : fill(kl, M.hskinL, .8));
  if (!o.lod) { s += line(tube(pts, st, 6, [side * .12, side * .13], [.03, .97]) + tube(pts, st, 6, [side * -.42, side * -.43], [.03, .97]), W * .3, E.ink) + fill(tube(pts, st, 6, [side * .16, side * .34], [.1, .92]), M.hskinL, .5) + line(open([.2, .32, .44, .55, .7].map((u, i) => { const p = spot(pts, u), n = nm(u); const q = stop(st, u) * (-.12 + .1 * (i % 2)); return [p[0] + n[0] * q, p[1] + n[1] * q]; })), W * .55, mix(M.hskinS, M.hskinD, .6)); }
  return s;
}

// ---------- hands: one silhouette, three long lobes + thumb, one hooked claw each ----------
// lobe = [base x, base y, angle, bend 1, bend 2, length]; the hand points to +x, palm side = +y (lobes curl that way); hh
export const HAG_HANDS = {
  given: { f: [[.33, -.07, 6, 26, 24, .4], [.35, 0, 16, 26, 24, .43], [.33, .06, 30, 24, 22, .36]], th: [.13, .08, 52, -8, 14, .26], grip: [.3, .02] },
  stroke: { f: [[.33, -.08, -20, 10, 14, .46], [.34, 0, 32, 48, 40, .36], [.31, .06, 46, 48, 40, .32]], th: [.13, .08, 58, 12, 20, .25], grip: [.86, -.12], tip: 0 },
  palm: { f: [[.33, -.085, -24, 10, 10, .44], [.36, 0, -4, 10, 10, .47], [.33, .08, 18, 10, 10, .42]], th: [.12, .1, 78, -24, -14, .3], shut: { f: [[.33, -.085, -14, 52, 44, .44], [.36, 0, 4, 48, 44, .47], [.33, .08, 24, 44, 40, .42]], th: [.12, .1, 70, -34, -20, .3] }, grip: [.36, .1] },
  cup: { f: [[.31, -.12, -14, 4, 4, .36], [.34, -.01, 0, 6, 6, .36], [.31, .1, 4, 5, 5, .25]], th: [.12, .1, 62, -14, -10, .28], shut: { f: [[.31, -.12, -10, 22, 22, .37], [.34, -.01, 3, 22, 20, .35], [.31, .1, 5, 14, 12, .25]], th: [.12, .1, 54, -14, -10, .28] }, grip: [.36, .1] },
  wave: { f: [[.33, -.09, -30, 14, 18, .45], [.36, 0, -3, 16, 20, .48], [.32, .085, 24, 18, 20, .42]], th: [.1, .09, 72, -18, 10, .28], grip: [.7, 0] },
  lay: { f: [[.33, -.07, 10, -16, -20, .4], [.35, -.01, 20, -18, -22, .42], [.32, .05, 32, -20, -22, .36]], th: [.12, -.08, -52, 24, 22, .25], grip: [.42, -.12], palmUp: 1 },
  foldOver: { f: [[.33, -.07, 8, 40, 34, .42], [.35, 0, 22, 40, 34, .44], [.32, .06, 38, 38, 32, .38]], th: [.12, .09, 70, -10, 18, .26], grip: [.58, .3], lift: [-26, -16, -8] },
  grip: { f: [[.32, -.1, -36, 10, 12, .4], [.35, 0, -10, 10, 12, .42], [.32, .095, 14, 10, 12, .39]], th: [.12, .1, 92, -10, -10, .3], shut: { f: [[.31, -.125, -14, 12, 12, .27], [.34, -.005, -3, 12, 12, .27], [.31, .115, 8, 12, 12, .27]], th: [.12, .11, 62, -22, -22, .32] }, grip: [.46, 0], over: 1 },
  edge: { f: [[.3, -.13, -6, 22, 46, .42], [.33, 0, 2, 22, 48, .46], [.3, .13, 10, 22, 46, .4]], th: [.1, .1, 60, 10, 20, .2], grip: [.34, 0], over: 1 },
  grab: { f: [[.33, -.09, -38, 28, 34, .47], [.36, 0, -14, 28, 36, .5], [.33, .085, 10, 28, 34, .44]], th: [.11, .1, 88, -34, -34, .32], shut: { f: [[.33, -.1, -12, 26, 54, .4], [.35, 0, -2, 26, 56, .42], [.32, .09, 8, 26, 56, .38]], th: [.11, .1, 64, -34, -36, .32] }, grip: [.55, .22], over: 1 },
  pinch: { f: [[.33, -.075, -36, 34, 36, .44], [.35, 0, -20, 22, 20, .44], [.32, .03, 6, 24, 26, .4]], th: [.13, .09, 52, -16, -14, .36], shut: { f: [[.33, -.075, -25.4, 47.7, 47.8, .44], [.35, 0, -14, 24, 22, .46], [.32, .03, 10, 26, 28, .42]], th: [.13, .09, 36.2, -23.2, -20.5, .36] }, grip: [.615, .255] },
  laid: { f: [[.34, -.075, -9, 6, 9, .43], [.36, 0, 2, 7, 10, .46], [.33, .075, 14, 7, 10, .4]], th: [.13, .1, 46, -14, -6, .28], grip: [.3, .02] },
  fist: { f: [[.27, -.1, 4, 34, 70, .27], [.3, -.01, 8, 34, 72, .28], [.28, .075, 14, 34, 72, .25]], th: [.12, .09, 48, -26, -30, .26], grip: [.36, .18], over: 1 },
  plant: { f: [[.27, -.09, -22, 20, 22, .4], [.3, 0, 0, 22, 24, .42], [.26, .08, 24, 20, 22, .37]], th: [.08, .09, 66, -10, 16, .24], grip: [.4, 0] },
};
export function hagHand(pose, o = {}) {
  const H0 = HAG_HANDS[pose], H1 = o.to && HAG_HANDS[o.to]; if (!H0) throw new Error(`hagHand: no pose "${pose}" (have ${Object.keys(HAG_HANDS).join(", ")})`);
  const k = (o.k ?? 300) * (o.size ?? 1), t = o.t ?? 0, sd = o.side ?? 1, ang = o.ang ?? 0, W = inkW(k), lod = o.lod ?? 0, light = o.light, u = o.u ?? 0, sprd = o.spread ?? 1;
  const get = (H, name) => { const c = o.close ?? (name === "grip" ? 3 : name === "fist" ? 1 : 0), n = name === "grip" ? c : c * 3; return { f: H.f.map((l, i) => { let q = H.shut ? l.map((v, j) => lerp(v, H.shut.f[i][j], sm(0, 1, clamp(name === "pinch" ? c : n - i)))) : l.slice(); if (name === "wave") { const a = (o.wave ?? 1) * Math.sin(t * TAU * 2.1 - i * .9); q[2] += a * 13; q[3] += a * 12; q[4] += a * 10; } if (H.lift) { const p = o.press ?? 3, d = sm(i, i + 1, p); q[2] += H.lift[i] * (1 - d); q[3] -= 22 * (1 - d); } q[2] *= name === "wave" || name === "plant" ? sprd : 1; return q; }), th: H.shut ? H.th.map((v, j) => lerp(v, H.shut.th[j], sm(0, 1, name === "grip" ? c / 3 : c))) : H.th, grip: H.grip }; };
  let A = get(H0, pose); if (H1 && u > 0) { const B = get(H1, o.to), q = sm(0, 1, u); A = { f: A.f.map((l, i) => l.map((v, j) => lerp(v, B.f[i][j], q))), th: A.th.map((v, j) => lerp(v, B.th[j], q)), grip: mid(A.grip, B.grip, q) }; }
  A.f = A.f.map((l, i) => { const q = l.slice(); q[2] += 1.2 * Math.sin(t * 1.9 + i * 1.3); return q; });   // never quite still
  if (o.stroke) { const l = A.f[0], q = sm(0, 1, o.stroke), dn = o.down ?? 0; A.f[0] = [l[0], l[1], lerp(l[2], lerp(-24, 8, dn), q), lerp(l[3], 8, q), lerp(l[4], 14, q), lerp(l[5], .47, q)]; }   // one claw lifts off and draws a line down his cheek
  let x = o.x ?? 0, y = o.y ?? 0; if (o.gripAt) { const g = rot([A.grip[0] * k, A.grip[1] * sd * k], ang); x = o.gripAt[0] - g[0]; y = o.gripAt[1] - g[1]; }
  const T = (p) => { const q = rot([p[0] * k, p[1] * sd * k], ang); return [x + q[0], y + q[1]]; };
  const root = pose === "grip" || pose === "fist";      // the lobes grow out of the middle of the palm: no square step where they meet it
  const lobe = (l, thumb) => { let [bx, by, a, b1, b2, L] = l; const pts = [root && !thumb ? [bx - .19, by * .3] : [bx - Math.cos(a * D2R) * .1, by - Math.sin(a * D2R) * .1], [bx, by]]; let p = [bx, by], an = a; [.38, .34, .28].forEach((r, i) => { an += [0, b1, b2][i]; p = [p[0] + Math.cos(an * D2R) * L * r, p[1] + Math.sin(an * D2R) * L * r]; pts.push(p); }); const s2 = pts.map(T), w0 = (thumb ? .112 : .108) * k, st = [[0, w0 * 1.05], [.3, w0], [.7, w0 * .72], [1, w0 * .56]];
    const cl = thumb ? .17 : .235, c1 = [p[0] + Math.cos((an + 10) * D2R) * cl * .5, p[1] + Math.sin((an + 10) * D2R) * cl * .5], c2 = [c1[0] + Math.cos((an + 50) * D2R) * cl * .55, c1[1] + Math.sin((an + 50) * D2R) * cl * .55], c0 = [p[0] - Math.cos(an * D2R) * .05, p[1] - Math.sin(an * D2R) * .05], cp3 = [c0, p, c1, c2].map(T), cs = [[0, w0 * .12], [.2, w0 * .44], [.42, w0 * .46], [.7, w0 * .3], [1, w0 * .03]];
    return { d: tube(s2, st, lod ? 4 : 7, [-1, 1], [.1, 1], 1), cap: tube(cp3, cs, lod ? 4 : 6), hi: tube(cp3, cs, 5, [-.55 * sd, -.1 * sd], [.18, .8]), tip: tube(s2, st, 6, [-.99, .99], [.42, 1], 0, [.7, 0]), shade: tube(s2, st, 7, sd > 0 ? [.2, 1] : [-1, -.2], [.1, 1], 0, [.5, .25]), joint: tube(s2, st, 5, [-.9, .9], [0, .46], 0, [0, .5]), end: cp3[3], pt: s2[4] }; };
  const palmD = curve([[-.09, -.04], [.06, -.058], [.2, -.115], [.33, -.13], [.405, -.06], [.41, .03], [.36, .115], [.2, .118], [.06, .062], [-.09, .042]].map(T), [], false), F = A.f.map((l) => lobe(l)), th = lobe(A.th, true);
  if (lod) {   // far away: one silhouette, one shade, the claws
    const d = F.map((l) => l.d).join("") + th.d + palmD, c = F.concat(th).map((l) => l.cap).join(""), s2 = both(c, W * .8, M.claw) + form(d, M.hskin, k, W, light, [x, y]) + fill(F.map((l) => l.tip).join(""), M.hskinS, .6), at = { wrist: [x, y], grip: T(A.grip), tips: F.map((l) => l.end), pads: F.map((l) => l.pt), thumb: th.end, ang };
    if (o.log !== false) logHand({ owner: o.owner ?? "hag.R", wrist: [x, y], tip: at.pads[1], grip: at.grip, pose, headH: k, big: true, creature: true, arm: !!o.arm, touch: o.touch, cover: o.cover });
    return { back: "", front: s2, at };
  }
  if (pose === "cup") {   // (every part wound the same way, or the overlaps become holes) seen close beside his face: lobes, thumb and palm in ONE outline, the wrist runs into the forearm without a line
    const w0 = T([-.075, 0]), palmF = [[-.09, -.04], [.06, -.058], [.2, -.115], [.33, -.13], [.405, -.06], [.41, .03], [.36, .115], [.2, .118], [.06, .062], [-.09, .042]], d = F.map((l) => l.d).join("") + th.d + curve((sd > 0 ? palmF : palmF.slice().reverse()).map(T), [], false), G = F.concat(th), at = { wrist: [x, y], grip: T(A.grip), tips: F.map((l) => l.end), pads: F.map((l) => l.pt), thumb: th.end, ang };
    const s2 = form(d, M.hskin, k, W, light, [x, y]) + fill(blob(w0, .05 * k, .034 * k, ang, 4, 8), M.hskin) + fill(G.map((l) => l.tip).join(""), M.hskinS, .55) + fill(G.map((l) => l.shade).join(""), M.hskinS, .55)
      + [[.31, -.07, .2], [.32, .05, .19]].map(([gx, gy, l]) => line(open([[gx + .04, gy * 1.15], [gx - l * .4, gy * .8], [gx - l, gy * .45]].map(T)), W * .55, mix(M.hskinS, M.hskinD, .5), .8)).join("") + G.map((l) => both(l.cap, W * .7, M.claw) + fill(l.hi, M.clawL)).join("");
    if (o.log !== false) logHand({ owner: o.owner ?? "hag.R", wrist: [x, y], tip: at.pads[1], grip: at.grip, pose, headH: k, big: true, creature: true, arm: !!o.arm, touch: o.touch, cover: o.cover });
    return { back: "", front: s2, at };
  }
  const dl = (l) => form(l.d, M.hskin, k, W, light, [x, y]) + fill(l.tip, M.hskinS, .55) + fill(l.shade, M.hskinS, .75) + both(l.cap, W * .7, M.claw) + (lod ? "" : fill(l.hi, M.clawL));
  const jn = (l) => fill(l.joint, M.hskin);
  const palmS = form(palmD, M.hskin, k, W, light, [x, y]) + fill(curve([[-.09, .0], [.1, .01], [.24, .05], [.36, .07], [.34, .11], [.2, .112], [.06, .058], [-.09, .038]].map(T)), M.hskinS, .75) + (lod || root ? "" : fill(curve([[.02, -.045], [.16, -.088], [.3, -.108], [.2, -.06], [.08, -.03]].map(T)), M.hskinL, .6));
  const wf = lod ? "" : line(open([[-.02, -.02], [.1, -.03], [.2, -.05], [.27, -.04]].map(T)), W * .5, mix(M.hskinS, M.hskinD, .4), .7);
  const ov = (H1 && u > .5 ? H1 : H0).over; let back = "", front = "";
  if (ov) { back = palmS + wf; front = F.map((l) => dl(l)).reverse().join("") + F.map(jn).join("") + dl(th) + jn(th); if (pose === "edge") back = palmS; }
  else front = F.map((l) => dl(l)).reverse().join("") + dl(th) + palmS + F.map(jn).join("") + jn(th) + wf;
  if (!lod && !ov) front += fill(tube([T([.1, -.035]), T([.22, -.06]), T([.36, -.07])], [[0, 0], [.5, .03 * k], [1, 0]], 5), M.hskinL, .5);
  const at = { wrist: [x, y], grip: T(A.grip), tips: F.map((l) => l.end), pads: F.map((l) => l.pt), thumb: th.end, ang };
  if (o.log !== false) logHand({ owner: o.owner ?? "hag.R", wrist: [x, y], tip: at.pads[1], grip: at.grip, pose, headH: k, big: true, creature: true, arm: !!o.arm, touch: o.touch, cover: o.cover });
  return { back, front, at };
}

// ---------- arms: skin on bone, forearm 1.6 x a human's ----------
const UPL = 1.12, FOL = 1.5;
export function hagArm(o) {
  const { from: A, to: B, k } = o, W = inkW(k), light = o.light, D = dist(A, B) / k, q = Math.max((o.len ?? 1), D / ((UPL + FOL) * .985)), a = UPL * q, b = FOL * q, d = Math.max(D, Math.abs(a - b) + .02), bend = o.bend ?? 1;
  const base = Math.atan2(B[1] - A[1], B[0] - A[0]), al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), el = o.elbow ?? [A[0] + Math.cos(base + al * bend) * a * k, A[1] + Math.sin(base + al * bend) * a * k];
  const nrmv = (p, r, w) => { const l = dist(p, r) || 1; return [-(r[1] - p[1]) / l * w * k, (r[0] - p[0]) / l * w * k]; }, n1 = nrmv(A, el, .035 * bend), n2 = nrmv(el, B, .04 * bend), th = o.thin ?? 1;
  const up = [A, [mid(A, el)[0] + n1[0], mid(A, el)[1] + n1[1]], el], fo = [el, [mid(el, B, .4)[0] + n2[0], mid(el, B, .4)[1] + n2[1]], B], s1 = [[0, .175 * k * th], [.22, .135 * k * th], [.6, .094 * k * th], [1, .12 * k * th]], s2 = [[0, .12 * k * th], [.16, .15 * k * th], [.45, .115 * k * th], [.85, .078 * k * th], [1, (o.wristW ?? .078) * k * th]];
  const dirU = Math.atan2(el[1] - A[1], el[0] - A[0]), tipE = [el[0] + Math.cos(dirU) * .035 * k, el[1] + Math.sin(dirU) * .035 * k], knob = blob(tipE, .07 * k * th, .06 * k * th, dirU / D2R, 5, 7), dU = tube(up, s1, 5, [-1, 1], [0, 1], 2), dF = knob + tube(fo.slice().reverse(), s2.map(([u, w]) => [1 - u, w]).reverse(), 7, [-1, 1], [0, 1], 1);
  const lo = B[0] < A[0] ? [-1, -.2] : [.2, 1], lw = Math.cos(dirU) < 0 ? [-1, -.2] : [.2, 1], sU = o.lod ? "" : fill(tube(up, s1, 5, lw, [.02, .98], 0, [.3, .3]), M.hskinS, .75);
  let sF = fill(tube(fo, s2, 6, lo, [.02, .98], 0, [.3, .2]), M.hskinS, .75);
  if (!o.lod) sF += fill(tube(fo, s2, 6, lo.map((v) => -v * .55).sort((p, q) => p - q), [.1, .75], 0, [.4, .6]), M.hskinL, .5) + fill(blob(tipE, .04 * k, .03 * k, dirU / D2R, 6, 6), M.hskinL, .25) + line(open([spot(fo, .3), spot(fo, .6), spot(fo, .9)]), W * .5, mix(M.hskinS, M.hskinD, .4), .8);
  const upper = form(dU, M.hskin, k, W, light, A) + sU, fore = form(dF, M.hskin, k, W, light, A) + sF, s = form(dU + dF, M.hskin, k, W, light, A) + sU + sF;
  if (o.log !== false) logArm({ owner: o.owner ?? "hag.R", shoulder: A, elbow: el, wrist: B, k: 1, headH: k, headW: .75 * k, handLen: .95 * k, sleeveW: .17 * k, cuff: B, glove: B, side: true, creature: true });
  return { svg: s, upper, fore, at: { elbow: el, wrist: B, ang: Math.atan2(B[1] - el[1], B[0] - el[0]) / D2R } };
}

// ---------- cloth: once-fine purple with gold diamonds, now strips; a cape of straw ----------
export function ragPattern(k, ang = 0) { const id = uid("hp"), z = .52 * k; return { id, def: `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse" patternTransform="rotate(${R1(ang)}) scale(${Math.round(z) / 100})"><path d="M50 14L70 40L50 66L30 40Z" fill="none" stroke="${M.ragPat}" stroke-width="4"/><path d="M50 32L57 40L50 48L43 40Z" fill="${M.ragPat}"/><path d="M4 84h.1M16 87h.1M28 84h.1M40 87h.1M52 84h.1M64 87h.1M76 84h.1M88 87h.1M4 97h.1M22 95h.1M40 97h.1M58 95h.1M76 97h.1M92 95h.1" stroke="${M.ragPat}" stroke-width="5" stroke-linecap="round"/></pattern>` }; }
// top = a line of points; the cloth falls from it to the real floor in torn tongues
function rag(top, len, k, o = {}) {
  const n = o.n ?? 7, W = inkW(k), t = o.t ?? 0, sd = o.seed ?? 1, hem = []; for (let i = n; i >= 0; i--) { const u = i / n, p = spot(top, u), L = len * (.72 + .5 * hash(sd + i * 2.7)) * k, sw = Math.sin(t * 1.1 + i * .7 + sd) * .015 * k; hem.push([p[0] + sw + (o.dx ?? 0) * k * .6, p[1] + L]); if (i) { const q = spot(top, u - .5 / n); hem.push([q[0] + sw * .6 + (o.dx ?? 0) * k * .4, q[1] + L * (.42 + .3 * hash(sd + i))]); } }
  const T = [0, .25, .5, .75, 1].map((u) => spot(top, u)), pts = T.concat(hem), co = [0, 4]; hem.forEach((_, i) => co.push(5 + i)); const d = curve(pts, co); let s = form(d, M.rag, k, W, o.light, T[2]);
  if (o.pat) s += `<path d="${d}" fill="url(#${o.pat.id})" opacity=".85"/>`;
  let fo = ""; for (let i = 0; i < n; i++) { const u = (i + .4 + .4 * hash(sd + i * 9)) / n, a = spot(top, u), b = hem[2 * (n - 1 - i) + 1] ?? hem[0]; fo += tube([[a[0], a[1] + .04 * k], mid(a, b, .55), [b[0], b[1] - .01 * k]], [[0, .008 * k], [.6, .04 * k], [1, .075 * k]], 4); }
  return s + fill(fo, M.ragD, .85);
}
function straw(root, n, len, k, o = {}) {
  const W = inkW(k), t = o.t ?? 0, sd = o.seed ?? 1; let s = "";
  for (let j = 0; j < n; j++) {
    const i = (j * 7) % n, h = (c) => hash(sd * 3.1 + i * 7.7 + c), u = (i + .5 * h(1)) / n, p = spot(root, u), L = len * (.6 + .7 * h(2)) * k, w = (.042 + .036 * h(3)) * k * (o.fat ?? 1), a = (o.fan ?? 26) * (u - .5) * 2 * -1 + (h(4) - .5) * 26 + Math.sin(t * 1.2 + i) * 1.3, br = h(5) < .3, dir = (g) => rot([0, 1], g), d1 = dir(a), m = [p[0] + d1[0] * L * .5, p[1] + d1[1] * L * .5], d2 = dir(a * .4 + (br ? (h(6) - .5) * 110 : (h(6) - .5) * 14)), e = [m[0] + d2[0] * L * (br ? .3 : .5), m[1] + d2[1] * L * (br ? .3 : .5)], n1 = [d1[1] * w / 2, -d1[0] * w / 2], n2 = [d2[1] * w / 2, -d2[0] * w / 2];
    s += `<path d="M${[[p[0] - n1[0], p[1] - n1[1]], [m[0] - n1[0], m[1] - n1[1]], [e[0] - n2[0], e[1] - n2[1]], [e[0] + d2[0] * w * .5, e[1] + d2[1] * w * .5], [e[0] + n2[0] * .4, e[1] + n2[1] * .4 - w * .4], [e[0] + n2[0], e[1] + n2[1]], [m[0] + n1[0], m[1] + n1[1]], [p[0] + n1[0], p[1] + n1[1]]].map((q) => R1(q[0]) + "," + R1(q[1])).join("L")}Z" fill="${h(7) < .3 ? M.strawD : h(7) > .74 ? M.strawLit : M.straw}" stroke="${E.ink}" stroke-width="${W1(W * .62)}" stroke-linejoin="round"/>`;
  }
  return s;
}
// ribs, spine, shoulder blade on a torso tube (sp = neck base -> pelvis; bs = which side the back is, 1 / -1)
function torso(sp, k, o = {}) {
  const W = inkW(k), bs = o.back ?? 1, st = (o.w ?? [[0, .3], [.2, .8], [.42, .86], [.68, .5], [.85, .42], [1, .56]]).map(([u, w]) => [u, w * k]), nm = (u) => { const a = spot(sp, u - .02), b = spot(sp, u + .02), l = dist(a, b) || 1; return [-(b[1] - a[1]) / l * bs, (b[0] - a[0]) / l * bs]; }, X = (u, v) => { const p = spot(sp, u), n = nm(u), w = stop(st, u) / 2; return [p[0] + n[0] * w * v, p[1] + n[1] * w * v]; };
  let kn = ""; const nk = o.lod ? 5 : 12; for (let i = 0; i < nk; i++) { const u = .04 + i / nk * .92, n = nm(u); kn += curve([X(u - .032, .9), X(u - .012, 1).map((v, c) => v + n[c] * .055 * k), X(u + .008, 1).map((v, c) => v + n[c] * .062 * k), X(u + .036, .9)], []); }
  const d = tube(sp, st, 9, [-1, 1], [0, 1], 2), cl = uid("ht"); let s = form(kn + d, M.hskin, k, W, o.light, sp[0]);
  s += `<clipPath id="${cl}"><path d="${d}"/></clipPath><g clip-path="url(#${cl})">` + fill(tube(sp, st, 8, bs > 0 ? [-1, .35] : [-.35, 1], [.1, .74]), M.hskinD, .92);
  const nr = o.lod ? 4 : 8; let rb = "", rh = ""; for (let i = 0; i < nr; i++) { const u = .13 + i / nr * .52, br = o.br ?? 0, w = (.052 - .002 * i) * k * (o.lod ? 1.4 : 1), c = [X(u - .03, .72), X(u - .01, .2), X(u + .05 + br, -.4), X(u + .11, -.98)]; rb += tube(c, [[0, w * .6], [.3, w * 1.15], [.7, w], [1, w * .5]], 6); rh += tube(c, [[0, w * .1], [.4, w * .8], [1, w * .1]], 5, bs > 0 ? [.1, .8] : [-.8, -.1]); }
  s += both(rb, W * .8, M.hskin) + (o.lod ? "" : fill(rh, M.hskinL, .75)) + fill(tube(sp, st, 6, bs > 0 ? [-1, -.55] : [.55, 1], [.66, 1]), M.hskinS, .8) + "</g>";
  if (o.blade !== false) { const b = curve([X(.08, .55), X(.12, 1.02), X(.2, 1.22), X(.29, 1.14), X(.39, .8), X(.44, .4), X(.27, .3)], []); s += form(b, M.hskin, k, W * .9, o.light, sp[0]) + fill(curve([X(.22, 1.16), X(.3, 1.08), X(.39, .76), X(.43, .42), X(.3, .5), X(.25, .85)], [0]), M.hskinS, .85) + line(open([X(.13, .9), X(.19, .72), X(.3, .55)]), W * .5); }
  return { s, X };
}
function leg(hip, knee, ankle, toeDir, k, o = {}) {
  const W = inkW(k), th = o.thin ?? 1, s1 = [[0, .24 * k * th], [.3, .17 * k * th], [.75, .12 * k * th], [1, .15 * k * th]], s2 = [[0, .15 * k * th], [.2, .15 * k * th], [.6, .095 * k * th], [1, .085 * k * th]], u = [hip, mid(hip, knee), knee], l = [knee, [mid(knee, ankle)[0] + .02 * k, mid(knee, ankle)[1]], ankle], up = o.up ?? [0, -1], F = (a, b) => [ankle[0] + toeDir[0] * a * k - up[0] * b * k, ankle[1] + toeDir[1] * a * k - up[1] * b * k];
  const ff = o.frontFoot, FF = (x, y) => { const c = up; return [ankle[0] - c[1] * x * k - c[0] * y * k, ankle[1] + c[0] * x * k - c[1] * y * k]; }, claws = ff ? [-.09, 0, .09].map((x) => curve([FF(x - .035, .15), FF(x + .035, .15), FF(x + .02, .24), FF(x, .31), FF(x - .02, .24)], [3])).join("") : [.0, .055, .11].map((q) => curve([F(.5 - q * 1.4, .07 - q * .5), F(.6 - q * 1.2, .055 - q * .4), F(.7 - q, .115), F(.52 - q * 1.4, .115)], [2])).join(""), foot = ff ? curve([FF(-.05, -.05), FF(.05, -.05), FF(.085, .06), FF(.15, .15), FF(.1, .2), FF(-.1, .2), FF(-.15, .15), FF(-.085, .06)]) : curve([F(-.06, -.05), F(.1, -.03), F(.34, .035), F(.54, .06), F(.56, .11), F(.2, .118), F(-.1, .118), F(-.13, .05)]), d = tube(u, s1, o.lod ? 3 : 5) + blob(knee, .095 * k * th, .085 * k * th, 0, 3, 7) + tube(l, s2, o.lod ? 4 : 6) + foot;
  if (o.log !== false) logLeg({ owner: o.owner ?? "hag.R", fig: o.fig ?? "hag", hip, knee, ankle, heel: F(-.1, .115), toe: F(.55, .11), k: 1, headH: k, fwd: toeDir, planted: !o.lift, pelvis: hip, creature: true });
  return both(claws, W, M.claw) + form(d, M.hskin, k, W, o.light, hip) + (o.lod ? "" : fill(tube(l, s2, 5, [-1, -.15], [.05, 1], 0, [.4, 0]), M.hskinS, .7)) + (ff || o.lod ? "" : fill(curve([F(-.1, .118), F(.2, .118), F(.5, .1), F(.2, .07), F(-.1, .08)]), M.hskinS, .7)) + (o.lod ? "" : fill(blob(knee, .045 * k, .035 * k, 0, 4, 6), M.hskinL, .7));
}

// a foot of hers: long, narrow, three claws, heel lifted; a = ankle, dir = 1 | -1 (toes right | left), fl = floor y (px)
function longFoot(a, dir, fl, k, light) {
  const W = inkW(k), F = (x, y) => [a[0] + dir * x * k, fl - y * k], h = (fl - a[1]) / k;
  const toes = [[.76, .13, .2], [.88, .035, .21], [.8, -.075, .2]].map(([x, y, l], i) => ({ p: [F(.26, .09 - .03 * i), F(.5, y + .05), F(x, y)], c: [F(x - .05, y + .005), F(x + l * .45, y + .035), F(x + l, y - .05)] }));
  const cd = toes.map((q) => tube(q.c, [[0, .05 * k], [.4, .055 * k], [1, .004 * k]], 5)).join(""), td = toes.map((q) => tube(q.p, [[0, .1 * k], [.5, .085 * k], [1, .065 * k]], 5, [-1, 1], [0, 1], 2)).join("");
  const d = curve([F(-.06, h + .03), F(.06, h + .02), F(.19, h * .6), F(.36, .16), F(.4, .05), F(.34, -.02), F(.22, .02), F(.04, h * .3), F(-.1, h * .55)], []);
  return both(cd, W * 1.1, M.claw) + form(td + d, M.hskin, k, W, light, a) + fill(curve([F(-.05, h * .6), F(.08, h * .42), F(.3, .06), F(.34, -.01), F(.22, .03), F(.04, h * .32)], []), M.hskinS, .8) + fill(toes.map((q) => tube(q.p, [[0, .1 * k], [.5, .085 * k], [1, .065 * k]], 5, dir > 0 ? [.15, 1] : [-1, -.15], [.3, 1], 0, [.4, 0])).join(""), M.hskinS, .8);
}
// KISS seen whole (4B): she squats, one knee up through the torn strips, the other out to the side. o.floor = floor in hh under her head centre
function squat(T, k, o, { light, lod, t, seed, own, pat }) {
  const fl = T([0, o.floor])[1], W = inkW(k), old = {}, dim = (q, f) => { for (const c of ["hskin", "hskinS", "hskinD", "hskinL", "rag", "ragD", "claw"]) { old[c] = M[c]; M[c] = mix(M[c], M.rockDD, q); } try { return f(); } finally { Object.assign(M, old); } };
  const lg = (hip, kn, an, dir) => { const H = T(hip), K = T(kn), A = T(an), u = [H, mid(H, K), K], l = [K, [mid(K, A)[0] - dir * .03 * k, mid(K, A)[1]], A], s1 = [[0, .26 * k], [.4, .19 * k], [.8, .13 * k], [1, .17 * k]], s2 = [[0, .17 * k], [.22, .16 * k], [.65, .1 * k], [1, .09 * k]];
    logLeg({ owner: own + (dir < 0 ? ".R" : ".L"), fig: own, hip: H, knee: K, ankle: A, heel: [A[0], fl], toe: [A[0] + dir * .7 * k, fl], k: 1, headH: k, fwd: [dir, 0], planted: true, pelvis: H, creature: true });
    return longFoot(A, dir, fl, k, light) + form(tube(l, s2, 6, [-1, 1], [0, 1], 2), M.hskin, k, W, light, K) + form(tube(u, s1, 6, [-1, 1], [0, 1], 2) + blob(K, .1 * k, .09 * k, 0, 3, 7), M.hskin, k, W, light, K) + fill(tube(l, s2, 5, dir < 0 ? [-1, -.1] : [.1, 1], [.05, .98], 0, [.4, .2]), M.hskinS, .8) + fill(blob([K[0], K[1] - .02 * k], .045 * k, .035 * k, 0, 4, 6), M.hskinL, .7); };
  const strip = (x, y, len, w, sd) => { const sw = Math.sin(t * 1.1 + sd) * .02, a = T([x - w / 2, y]), b = T([x + w / 2, y + .02]), q = (dx, u) => T([x + dx + sw * u + .03 * Math.sin(sd * 3 + u * 4), y + len * u]); const d = curve([a, b, q(w * .55, .5), q(w * .42, .84), q(w * .12, .9), q(-w * .1, 1), q(-w * .3, .8), q(-w * .5, .45)], [0, 1, 4, 5, 6]); return form(d, M.rag, k, W, light, a) + fill(tube([T([x + w * .15, y]), q(w * .2, .45), q(0, .85)], [[0, .01 * k], [.5, .05 * k], [1, .02 * k]], 4), M.ragD, .85); };
  let s = dim(.5, () => lg([1.0, 1.42], [1.42, 1.1], [1.12, o.floor - .4], 1) + [[.55, 1.2, .8, .26, 1], [.84, 1.2, 1.02, .24, 2], [1.12, 1.2, .72, .24, 3]].map((q) => strip(...q)).join(""));
  s += dim(.12, () => [[1.3, .98, .74, .2, 4], [1.12, 1.0, .98, .22, 5]].map((q) => strip(...q)).join("") + lg([.86, 1.5], [.22, 1.3], [.66, o.floor - .34], -1));
  return s + dim(.06, () => [[.98, .92, .72, .24, 6], [.36, 1.1, .74, .17, 7], [.8, .92, .92, .24, 8], [.56, .96, .52, .26, 9]].map((q) => strip(...q)).join(""));
}

// ---------- whole figures ----------
// skeletons in hh, she faces LEFT; bust poses: 0,0 = head centre at rest; floor poses: 0,0 = the floor under her
const BUST = { nb: [.74, -.62], n1: [.42, -.98], sp: [[.5, -.72], [.76, -.5], [.76, .12], [.64, .8], [.72, 1.7]], sN: [.56, -.34], sF: [.16, -.3], cape: [[.44, -.72], [.58, -.96], [.9, -1.02], [1.25, -.7]] };
const held = (t, seed) => { const q = t * 1.7 + hash(seed); const i = Math.floor(q), f = q - i; return .5 + .5 * Math.sin(i * 2.4) * .6 + .4 * sm(0, .12, f) - .25 * sm(.5, .62, f); };   // breath held: the ribs move in jerks
export function hag(pose, st = {}) { if (!(st.lod && (st.k ?? 400) < 150)) return hagAt(pose, st); PQ = 1; try { return hagAt(pose, st); } finally { PQ = 10; } }
function hagAt(pose, st) {
  const k = st.k ?? 400, t = st.t ?? 0, seed = st.seed ?? 1, lod = st.lod ?? 0, light = st.light ?? { kind: "blue" }, fl = st.flip ? -1 : 1, W = inkW(k), own = st.owner ?? "hag";
  const br = st.breath ?? held(t, seed), hd = st.head ?? {}, at = {}; let back = "", front = "", hands = "";
  const kv = VIEWS.KISS, X0 = st.x ?? kv.hag[0], Y0 = st.y ?? kv.hag[1], surf = st.surface ?? 0;
  const T = (p) => { let q = rot([p[0] * fl * k, p[1] * k], surf + (st.lean ?? 0) * fl * (["CROUCH", "CRAWL", "BOW", "STAND"].includes(pose) ? 1 : 0)); return [X0 + q[0], Y0 + q[1]]; };
  // a hand on the end of an arm; armS = its shoulder (screen)
  const doArm = (S, a, id, dflt = {}) => {
    const A = { ...dflt, ...a }, side = A.side ?? (st.flip ? 1 : -1), hs = A.size ?? .86; let ang = A.ang; const goal = A.to ?? [S[0] - fl * k, S[1] + k];
    if (ang === undefined) { let w = goal; for (let i = 0; i < 3; i++) { const r = hagArm({ from: S, to: w, k, bend: A.bend, elbow: A.elbow, log: false, len: A.len }); ang = r.at.ang + (A.wrist ?? 0); w = hagHand(A.hand, { ...A, k, size: hs, ang, side, gripAt: goal, t, lod: 1, log: false, to: A.next }).at.wrist; } }
    const h = hagHand(A.hand, { ...A, k, size: hs, ang, side, gripAt: goal, t, light, lod, to: A.next, owner: `${own}.${id}` }), r = hagArm({ from: S, to: h.at.wrist, k, bend: A.bend, elbow: A.elbow, wristW: .084 * hs, light, lod, owner: `${own}.${id}`, len: A.len, thin: A.thin });
    at["shoulder" + id] = S; at["elbow" + id] = r.at.elbow; at["wrist" + id] = h.at.wrist; at["grip" + id] = h.at.grip; at["tips" + id] = h.at.tips;
    return { back: r.svg + h.back, front: h.front, all: r.svg + h.back + h.front, upper: r.upper, lower: r.fore + h.back + h.front, split: A.split };
  };
  const headAt = (hx, hy, def) => { const o = { t, seed, k, light, lod, ...def, ...hd, x: hx + (hd.dx ?? 0), y: hy + (hd.dy ?? 0), owner: own }; if (st.past) o.past = st.past; return o; };
  if (pose === "REACH") {
    const a = { hand: "grab", ...st.armR }, S = st.root ?? [X0, Y0], r = doArm(S, a, "R", { bend: 1 }); return { back: "", front: r.back, hands: r.front, at: { ...at, neck: S } };
  }
  const pat = lod ? null : ragPattern(k, st.flip ? 8 : -8); if (pat) back += pat.def;
  const neckTo = (nb, ctrl, H, creep = 0) => { const na = hagHead({ ...H, log: false, lod: 1 }).at.nape, a = Math.sin(t * .9 + seed) * .03 * k, pts = [nb, ...ctrl.map((p, i) => [p[0] + a * (i + 1) * .4, p[1] + a * .5]), na]; H.neckTop = na; H.neckBase = nb; at.neck = nb; return pts; };

  if (["KISS", "LOOM", "SNIFF", "GIVE", "GAPE", "GRAB", "EAT"].includes(pose)) {
    const B = BUST, along = clamp(st.along ?? 0), rise = pose === "GAPE" ? (1 - sm(0, 1, st.rise ?? 1)) * 1.1 * k : 0; let hx = X0, hy = Y0 + rise;
    if (pose === "SNIFF" && st.to) { hx = lerp(X0, st.to[0], along); hy = lerp(Y0, st.to[1], along) + Math.sin(along * Math.PI * 5) * .025 * k; }
    const Tb = (p) => { const q = T(p); return [q[0], q[1] + rise * 1.0 - br * .012 * k * (p[1] < 0 ? 1 : .4)]; };
    const def = { KISS: { yaw: -30, pitch: 10, roll: -17, expr: "held", look: [-.55, .75] }, LOOM: { yaw: -34, pitch: 4, roll: -8, expr: "held", look: [-.7, .6] }, SNIFF: { yaw: -62, pitch: 14, roll: -20, expr: "hungry", jaw: .14, look: [-.8, .3] }, GIVE: { yaw: -35, pitch: 14, roll: -14, expr: "grin", look: [-.6, .8] }, GAPE: { yaw: -20, pitch: -4, roll: -10, expr: "gape", look: [-.5, .8] }, GRAB: { yaw: -48, pitch: 0, roll: -6, expr: "hungry", look: [-.9, 0] }, EAT: { yaw: -10, pitch: 8, roll: -5, expr: "chew", look: [0, .9] } }[pose], H = headAt(hx, hy, def);
    if (st.flip) for (const f of ["yaw", "roll"]) if (hd[f] === undefined) H[f] = -H[f];
    const nb = Tb(B.nb), far = [hx - X0, hy - Y0 - rise], np = neckTo(nb, [[Tb(B.n1)[0] + far[0] * .45 + (pose === "SNIFF" ? fl * .1 * k : 0), Tb(B.n1)[1] + far[1] * .4], [lerp(Tb(B.n1)[0], hx, .35) + fl * (.02 + .16 * (pose === "SNIFF" ? along : 0)) * k, lerp(Tb(B.n1)[1], hy, .36)]], H);
    // body, back to front: cape behind, ribs, rags, knee
    const sp = B.sp.map(Tb), tr = torso(sp, k, { back: -fl, light, lod, w: [[0, .5], [.2, 1.02 + br * .02], [.42, 1.0 + br * .03], [.68, .62], [.85, .5], [1, .7]] });
    const loc = (p) => p ? [(p[0] - X0) / k * fl, (p[1] - Y0) / k] : [-.6, .8], armF = st.armL === null ? null : st.armL ? doArm(Tb(B.sF), st.armL, "L", { hand: "stroke", bend: fl, ...(st.armL.arch || st.armL.elbow || st.armL.bend ? {} : { elbow: T([.12, clamp(loc(st.armL.to)[1] + .25, .45, 1.15)]), split: true }) }) : null;
    back += tr.s;
    const mant = curve([[.46, -.5], [.44, -.78], [.56, -1.0], [.82, -1.13], [1.1, -1.05], [1.4, -.8], [1.5, .3], [1.25, .05], [1.16, .3], [1.04, -.1], [.95, .12], [.86, -.26], [.76, -.1], [.68, -.4], [.58, -.24]].map(Tb), [0, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
    back += rag([[.38, .98], [.62, .86], [.95, .82], [1.3, .9]].map(Tb), .95, k, { pat, light, t, seed: seed + 5 }) ;
    if (st.squat) back += squat(Tb, k, st.squat, { light, lod, t, seed, own, pat });
    else if (st.knee !== false && pose !== "GAPE") { const kn = curve([[.42, 3.2], [.34, 2.5], [.25, 2.62], [.22, 2.1], [.12, 2.2], [.17, 1.7], [.24, 1.32], [.4, 1.14], [.64, 1.16], [.9, 1.4], [1.3, 1.5], [1.3, 3.2]].map(Tb)); back += form(kn, M.rag, k, W, light, Tb([.4, 1.2])) + (pat ? `<path d="${kn}" fill="url(#${pat.id})" opacity=".85"/>` : "") + fill([[.36, 1.24, .3, 1.8, .38, 2.7], [.6, 1.24, .62, 1.9, .56, 2.8], [.82, 1.4, .9, 1.9, .86, 2.8]].map((q) => tube([Tb([q[0], q[1]]), Tb([q[2], q[3]]), Tb([q[4], q[5]])], [[0, .01 * k], [.6, .07 * k], [1, .13 * k]], 5)).join(""), M.ragD, .85); }
    back += hagNeck(np, k, { light, lod, side: fl });
    back += form(mant, M.rag, k, W, light, Tb([.8, -1])) + (pat ? `<path d="${mant}" fill="url(#${pat.id})" opacity=".7"/>` : "") + straw([[.62, -.8], [.86, -.92], [1.2, -.7]].map(Tb), lod ? 6 : 13, .85, k, { t, seed: seed + 9, fan: 14 }) + straw(B.cape.map(Tb), lod ? 7 : 15, .5, k, { t, seed: seed + 1, fan: 40 });
    if (armF && st.armL.under) back += armF.all; else if (armF && armF.split) { back += armF.upper; hands += armF.lower; } else if (armF) hands += armF.all;
    const h = hagHead(H); back += h.back; front += h.front; Object.assign(at, h.at);
    const mth = h.at.mouthTop, aR = st.armR === null ? null : st.armR ?? ({ KISS: {}, GIVE: {}, GRAB: {}, EAT: {} })[pose];
    if (aR) { const dR = { KISS: { to: [X0 + fl * (kv.lips[0] - kv.hag[0]) / 520 * k, Y0 + (kv.lips[1] - kv.hag[1]) / 520 * k], hand: "given", bend: -fl, ang: st.flip ? -14 : 194 }, GIVE: { to: T([-.75, 1.2]), hand: "lay", bend: -fl }, GRAB: { to: T([-1.1, .4]), hand: "grab", bend: -fl }, EAT: { to: [mth[0], mth[1] + .12 * k], hand: "fist", bend: -fl, ang: st.flip ? -60 : 240 }, LOOM: { to: T([-.5, .95]), hand: "wave", bend: -fl }, SNIFF: { to: T([-.9, .5]), hand: "stroke", bend: -fl }, GAPE: { to: T([-.6, .8]), hand: "grab", bend: -fl } }[pose], g0 = aR.to ?? dR.to, r = doArm(Tb(B.sN), aR, "R", { ...dR, ...(aR.bend || aR.arch ? {} : { elbow: T([.62, clamp(loc(g0)[1] + .5, .6, 1.4)]) }) }); if (aR.under) back += r.all; else hands += r.all + (aR.split ? "" : straw([[.52, -.44], [.6, -.5], [.74, -.42]].map(Tb), lod ? 2 : 5, .4, k, { t, seed: seed + 11, fan: 10 })); }
    at.shoulderR ??= Tb(B.sN); at.shoulderL ??= Tb(B.sF);
    return { back, front, hands, at };
  }

  // ---- floor poses
  const view = st.view ?? "side", ph = st.phase ?? (t * 30 / 14 + hash(seed + 2)) % 1, dn = pose === "BOW" ? sm(0, 1, st.down ?? 1) : 0; let J;
  const foot4 = (o, x0, r) => { const u = (((ph + o) % 1) + 1) % 1; return u < .62 ? [x0 - r + 2 * r * u / .62, 0] : [x0 + r - 2 * r * sm(0, 1, (u - .62) / .38), -.34 * Math.sin(Math.PI * (u - .62) / .38)]; };   // stance slides back, swing snaps forward
  if (pose === "CROUCH" && view === "side") J = { head: [-.62, -1.02], nb: [.1, -1.62], nc: [[-.3, -1.78], [-.44, -1.5]], sp: [[.12, -1.55], [.5, -1.62], [.82, -1.2], [.72, -.5]], sN: [.12, -1.38], sF: [-.02, -1.42], hN: [-.78, 0], hF: [-1.18, -.06], kN: [-.02, -1.98], kF: [.42, -2.12], eN: [.3, -.72], eF: [-.74, -1.9], hip: [.66, -.52], aN: [.5, -.12], aF: [.12, -.16], yaw: -52, pitch: 6, roll: -10, expr: "hungry", bN: 1, bF: 1 };
  else if (pose === "CROUCH") J = { front: 1, head: [0, -1.12], nb: [.06, -1.72], nc: [[-.2, -1.95], [-.1, -1.6]], sp: [[.03, -1.7], [.02, -1.4], [0, -1.0], [0, -.4]], sN: [.44, -1.5], sF: [-.44, -1.5], hN: [.46, .06], hF: [-.42, .1], kN: [.66, -2.0], kF: [-.72, -1.94], hip: [.16, -.5], hipF: [-.16, -.5], aN: [.74, -.16], aF: [-.78, -.16], yaw: -8, pitch: 8, roll: -9, expr: "held", eN: [1.02, -1.0], eF: [-1.0, -.92], bN: -1, bF: 1 };
  else if (pose === "CRAWL" && view === "side") { const a = foot4(0, -.75, .5), b = foot4(.55, -.5, .5), c = foot4(.38, .98, .42), d = foot4(.87, 1.2, .42), bob = .05 * Math.sin(ph * TAU * 2); J = { eN: [-.22 + (a[0] + .75) * .3, -1.62 + a[1] * .7], eF: [-.02 + (b[0] + .5) * .3, -1.56 + b[1] * .7], head: [-1.0, -.62 + bob], nb: [-.28, -1.0 + bob], nc: [[-.55, -1.28 + bob], [-.8, -1.0 + bob]], sp: [[-.3, -.92 + bob], [.1, -1.1 - bob], [.55, -1.02 + bob], [.92, -.86 - bob]], sN: [-.12, -.84 + bob], sF: [-.2, -.9 + bob], hN: a, hF: b, kN: [.62 + c[0] * .12, -1.75 + c[1] * .5], kF: [.42 + d[0] * .1, -1.7 + d[1] * .5], hip: [.88, -.82 - bob], aN: [c[0], c[1] - .12], aF: [d[0], d[1] - .16], yaw: -66, pitch: 0, roll: 10 + 7 * Math.sin(ph * TAU), expr: "hungry", bN: -1, bF: -1, w: [[0, .26], [.25, .72], [.5, .62], [.75, .42], [1, .46]] }; }
  else if (pose === "CRAWL") { const a = foot4(0, 0, .5), b = foot4(.52, 0, .5), bob = .05 * Math.sin(ph * TAU * 2), q = .04 * Math.sin(ph * TAU); J = { front: 1, crawl: 1, eN: [.92, -1.6 + a[1] * .6], eF: [-.94, -1.52 + b[1] * .6], head: [q, -.72 + bob], nb: [0, -1.16 + bob], nc: [[.18, -1.35 + bob], [.1, -1.05]], sp: [[0, -1.1 + bob], [q, -1.2], [-q, -1.3], [0, -1.32]], sN: [.4, -1.02 + bob], sF: [-.4, -1.02 - bob], hN: [.72, a[0] * .3 + a[1]], hF: [-.74, b[0] * .3 + b[1]], kN: [.86, -1.72 - bob], kF: [-.84, -1.68 + bob], hip: [.2, -1.2], hipF: [-.2, -1.2], aN: [1.02, -.5 + b[1]], aF: [-1.02, -.5 + a[1]], yaw: -6 + 14 * q / .04, pitch: -4, roll: 12 * Math.sin(ph * TAU + .6), expr: "hungry", bN: -1, bF: 1, w: [[0, .6], [.4, .8], [1, .5]] }; }
  else if (pose === "BOW") { const L = (a, b) => mid(a, b, dn), h = held(t, seed) * .02; J = { head: L([-.55, -1.35], [-.88, -.42]), nb: L([.0, -1.75], [-.2, -.92]), nc: [L([-.3, -1.95], [-.55, -1.12]), L([-.42, -1.7], [-.72, -.86])], sp: [L([.0, -1.7], [-.22, -.82]), L([.45, -1.65], [.15, -1.12 - h]), L([.72, -1.15], [.58, -1.0]), L([.75, -.5], [.8, -.5])], sN: L([.1, -1.45], [-.1, -.74]), sF: L([0, -1.5], [-.2, -.8]), hN: L([-.5, 0], [-1.28, .0]), hF: L([-.7, -.05], [-1.42, -.08]), kN: L([.1, -1.6], [.2, -1.2]), kF: L([0, -1.6], [.05, -1.15]), hip: [.78, -.48], eN: L([.1, -.7], [-.5, -.66]), eF: L([-.1, -.75], [-.72, -.6]), aN: [.62, -.12], aF: [.5, -.16], yaw: lerp(-60, -78, dn), pitch: 0, roll: lerp(-10, -64, dn), expr: "sleep", eyes: 0, bN: 1, bF: 1 }; }
  else if (pose === "STAND") { const sw = .03 * Math.sin(t * .8 + seed); J = { stand: 1, head: [-.42 + sw, -2.72], nb: [.12, -3.35], nc: [[-.2, -3.52], [-.3, -3.2]], sp: [[.12, -3.28], [.42, -3.1], [.46, -2.5], [.22, -1.8]], sN: [.24, -3.0], sF: [.02, -3.05], hN: [-.0 + sw, -.72], hF: [-.28 + sw, -.9], kN: [-.02, -1.0], kF: [-.2, -1.05], hip: [.2, -1.85], aN: [.16, -.12], aF: [-.12, -.16], yaw: -38, pitch: 22, roll: -14, expr: "sleep", bN: -1, bF: -1 }; }
  else throw new Error(`hag: no pose "${pose}"`);
  const hp = T(J.head), roll0 = J.roll * fl + surf, H = headAt(hp[0], hp[1], { yaw: J.yaw * fl, pitch: J.pitch, roll: roll0, expr: J.expr, look: [-.6 * fl, .4] }), Sg = (v) => v * fl, dirF = rot([-fl, 0], surf), upV = rot([0, -1], surf);
  if (st.headTo) { H.x = st.headTo[0]; H.y = st.headTo[1]; }
  const np = neckTo(T(J.nb), J.nc.map(T), H), hF = J.hipF ? T(J.hipF) : T([J.hip[0] - .1, J.hip[1] - .04]), handA = (h, id, S, b, near) => { const u = st["arm" + id]; if (u === null) return ""; const plant = pose !== "STAND", dd = { to: T([h[0] + (J.front ? 0 : -.18), h[1] - .02]), hand: plant ? "plant" : "given", bend: b * fl, ang: plant ? (J.front ? 90 + (near ? 22 : -22) * -1 + surf : Math.atan2(dirF[1], dirF[0]) / D2R + 6 * -fl) : 90 + (near ? 6 : 14), size: .78, side: J.front ? (near ? -1 : 1) : -fl, elbow: (near ? J.eN : J.eF) && T(near ? J.eN : J.eF) }; return doArm(S, u ?? {}, id, u ? { bend: b * fl, hand: "grab" } : dd).all; };
  const fd = J.front ? [rot([.35, .5], surf), rot([-.35, .5], surf)] : [dirF, dirF], lg = (hip, kn, an, id, i) => leg(hip, T(kn), T(an), fd[i], k, { light, lod, owner: `${own}.${id}`, fig: own, up: upV, frontFoot: J.front, lift: pose === "CRAWL" && an[1] < -.2 });
  const tr = torso(J.sp.map(T), k, { back: -fl, light, lod, blade: !J.front, w: (J.w ?? (J.front ? [[0, .7], [.3, .92], [.6, .7], [1, .55]] : [[0, .28], [.22, .84 + br * .02], [.48, .84 + br * .03], [.78, .5], [1, .56]])) }), capeR = J.front ? [[-.62, .05], [-.3, -.18], [.3, -.18], [.62, .05]].map(([x, y]) => T([x + J.nb[0], y + J.nb[1]])) : [T([J.nb[0] - .1, J.nb[1] - .02]), T([J.sp[1][0] - .1, J.sp[1][1] - .42]), T([J.sp[1][0] + .45, J.sp[1][1] - .2]), T([J.sp[2][0] + .28, J.sp[2][1] + .1])];
  const nearId = "R", farId = "L", hipR = [T([J.hip[0] - .34, J.hip[1] - .34]), T([J.hip[0] - .05, J.hip[1] - .42]), T([J.hip[0] + .22, J.hip[1] - .22]), T([J.hip[0] + .3, J.hip[1]])];
  back += lg(hF, J.kF, J.aF, "L", 1);
  if (J.front) {
    const legs = lg(T(J.hip), J.kN, J.aN, "R", 0); back += legs + straw(capeR, lod ? 6 : 18, J.crawl ? .5 : 1.0, k, { t, seed: seed + 2, fan: 34 }) + tr.s;
    if (!J.crawl) back += rag([T([-.5, -.72]), T([-.2, -.62]), T([.2, -.62]), T([.5, -.72])], .55, k, { pat, light, t, seed: seed + 4, n: 6 });
    back += [[J.kN, J.hip, 1], [J.kF, J.hipF, -1]].map(([kn, hp2, s2]) => J.crawl ? "" : rag([T([kn[0] - .17, kn[1] + .16]), T([kn[0] - .05, kn[1] - .1]), T([kn[0] + .08, kn[1] - .1]), T([kn[0] + .17, kn[1] + .18])], .8, k, { pat, light, t, seed: seed + 6 + s2, n: 3 })).join("");
    back += straw(capeR, lod ? 4 : 13, .42, k, { t, seed: seed + 7, fan: 40 }) + hagNeck(np, k, { light, lod, side: 1 });
    const h = hagHead(H); back += h.back; front += h.front; Object.assign(at, h.at); hands += handA(J.hF, "L", T(J.sF), J.bF, false) + handA(J.hN, "R", T(J.sN), J.bN, true);
  } else {
    back += handA(J.hF, farId, T(J.sF), J.bF, false) + straw(capeR, lod ? 6 : 22, .95, k, { t, seed: seed + 2, fat: 1.35 }) + tr.s;
    back += rag(hipR, pose === "STAND" ? 1.0 : .5, k, { pat, light, t, seed: seed + 4, n: 5 });
    const nl = lg(T(J.hip), J.kN, J.aN, "R", 0), kr = J.stand ? "" : rag([T([J.kN[0] - .11, J.kN[1] + .2]), T([J.kN[0] - .03, J.kN[1] - .1]), T([J.kN[0] + .16, J.kN[1] - .04]), T(mid(J.kN, J.hip, .55).map((v, i) => v + (i ? -.12 : .12))), T([J.hip[0] + .1, J.hip[1] - .22])], .5, k, { pat, light, t, seed: seed + 6, n: 6 });
    back += straw(capeR, lod ? 4 : 18, .55, k, { t, seed: seed + 7, fan: 34, fat: 1.2 }) + hagNeck(np, k, { light, lod, side: fl });
    const h = hagHead(H); Object.assign(at, h.at);
    if (pose === "CROUCH") { back += h.back; front += h.front; hands += nl + kr + handA(J.hN, nearId, T(J.sN), J.bN, true); } else { back += nl + kr + h.back; front += h.front; hands += handA(J.hN, nearId, T(J.sN), J.bN, true); }
  }
  at.shoulderR ??= T(J.sN); at.shoulderL ??= T(J.sF); at.foot = T(J.aN);
  return { back, front, hands, at };
}

// Hoichi: THE DROWNED COURT. Six dead people, whole crowds of them, their hands. Designed and coded by A4, 23 Dec 2026, off key-I7 + crop-sam-face (same sea, same drowned skin).
// ============================== USAGE ==============================
//   import { deadHead, dead, court, deadHand, grasp, KINDS } from "./folklore/cast/ho-dead.mjs";     HO.resetIds() + HO.mood("grave") first in every frame
//   Screen px, degrees, k = px per hh (crown to chin, mouth nearly shut). yaw + = faces screen right (0 front, 90 profile, 180 from behind), pitch + = looks down, roll + = tips clockwise. L / R = THEIR own.
//   KINDS: "lady" (long hair, painted high brows, five silk collars) | "helmet" (warrior, small gold horns) | "warrior" (bareheaded, white band, an arrow in the shoulder plate) | "old" (bald, white hair and beard adrift) | "servant" (kerchief) | "oarsman" (rope round the head, bare chest)
//   They are ALWAYS under water: hair, sleeves, cords rise and drift by themselves with t. They never smile.
// 1. deadHead(kind, { x, y (head centre), k, yaw, pitch, roll, t, seed, look: [lx, ly] -1..1 or lookAt: [x, y] (pupils go there), open: 0..1 (mouth, default .22; 1 = the jaw hangs like the samurai's), cry: 0..1 (default .25),
//      wide: 0..1.3 (lids, default 1), blink: 0..1 (left out = seeded), dark: 0..1 (sinks into the night, eyes stay), light: { kind: "moon" | "lamp", from: [x, y] }, yawV: deg moved in the last .25 s (hair lags), lod: 0 | 1 | 2 (left out = by k) }) -> { back, front, at }
//      close faces: 14 (k 170, wide 1.2, open .5), 9 (k 190)
// 2. dead(kind, pose, { x, y, k, yaw (body), t, seed, cry, dark, light, lod, head: { any deadHead field; yaw is absolute, left out = the body's yaw } , ...pose }) -> { back, front, hands, at }     draw back, front, hands
//      x, y = HEAD CENTRE sitting upright; the floor is 2.95 k under it. Only "stand": head centre standing, floor 5.6 k under it.
//      "sitDown" { u: 0..1 } standing -> sitting, robes float down after | "sit" | "lean" { closer: 0..1 } comes nearer, face up at us | "bow" { u: 0..1 } forehead to the ground | "stand"
//      "headTurn" { turn: { from, to, at, dur } } (yaw in deg; at, dur in seconds of t, dur ~.9; eyes first, head after, hair last; body still)   or { turn: { from, to, u } }
//      "tilt" { lookAt: [x, y], tilt: deg } head on one side, eyes and nose toward the point.     turn, lookAt and tilt work in every pose
//      at: { head: { x, y, k }, crown, chin, mouth, eyeL, eyeR, neck, shoulderL/R, wristL/R, gripL/R, floor }
// 3. court(kind, st) -> { back, front, at: [...] }    back = behind Hoichi / the boy / the stone, front = nearer to us than he is. st = { t, seed: 1, cry, dark, light, list: [[x, y, k, yaw?, kind?], ...] (default = the plan's anchors) }
//      "rows"  (8B)  three rows facing us sit down together.  { start: s of t of the first one (default 0) } each takes 1.1 s, a wave from the middle out; or { u: 0..1 }
//      "ring"  (9)   two rings round HP.VIEWS.TUNE.A, none over his face. { closer: 0..1 } (left out: small shoves by t, .12 every .8 s) { turn: 0..1 } the nearest ones turn to each other ("battle at sea"). The two nearest (from behind) are in front.
//      "bow"   (12)  rows behind HP.VIEWS.TUNE.B. { start: s } a wave of bows from the front row back, or { u }
//      "hush"  (15B) dark rows where the lantern light ends, seen from behind / aside; { starts: [s, ...] or start: s, every: .09 } head after head turns to us; light: { kind: "lamp", from: HP.VIEWS.HUSH.B.lantern }
//      "stone" (34)  close behind the stone, heads tilted, all look at { lookAt } (default between the ears); breathe together
//      "ear"   (35)  the same crowd smaller, right of the samurai
//      Cost at the defaults: see COST at the end of this block; near ones are full figures, far ones simple shapes with eyes that catch light.
// 4. deadHand(pose, { x, y (WRIST), ang (0 = points right, 90 down), k (their head's k), side: 1 | -1 (thumb below / above when ang 0), close: 0..1, t, seed, from: [x, y] (elbow: draws the wet sleeve to it), dark, light }) -> { back, front, at: { wrist, grip, tip } }     back = thumb side under the held thing, front = palm + lobes
//      "lie" (12, on his sleeve; at .85 close 0 -> 1) | "reach" (open, searching) | "grab" (16, round a hem) | "rest" (on a knee)
//    grasp({ t, points: [[x, y (wrist), fromX, fromY, k], ...], hem: [x, y], gets: index, u: 0..1 (how far they are out), dark }) -> { back, front, at }    eight arms out of the grass and the dark, each snatches in its own time; number `gets` closes on `hem`. Default points = HP.VIEWS.DRAG (they run left)
// Logs: owner "dead" + seed (creature: true). No legs are drawn: robes cover them.
// ===================================================================
import * as HO from "../../legend-ho-look.mjs";
import * as HP from "../../legend-ho-plan.mjs";
import { logArm, logHand, logHead } from "../../limbs.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = HO;

// ---------- shared small tools (ho-battle, ho-imagined, ho-ears use them too) ----------
export const D2R = Math.PI / 180, TAU = Math.PI * 2;
export const R1 = (v) => Math.round(v * 10) / 10;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const mid = (a, b, u = .5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const rot = (p, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
export const inkW = (k) => clamp(.021 * k + 1.3, 2.6, 8);
let PQ = 10; export const precision = (q) => { PQ = q; };   // steps per px: 10 near, 2 far
export function curve(pts, corners = [], closed = true) {   // Catmull-Rom with hard corners, relative "s" commands; closed ones always wind the same way, so forms in one path are a union, never a hole
  const N = pts.length; if (closed) { let A = 0; for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; A += a[0] * b[1] - b[0] * a[1]; } if (A < 0) { pts = pts.slice().reverse(); corners = corners.map((c) => N - 1 - c); } }
  const C = new Set(corners), at = (i) => pts[closed ? (i + N) % N : clamp(i, 0, N - 1)], RQ = (v) => Math.round(v * PQ) / PQ;
  const T = pts.map((p, i) => { if (C.has(i)) return [0, 0]; const a = at(i - 1), b = at(i + 1), v = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2], l = Math.hypot(v[0], v[1]) || 1, m = Math.min(dist(p, a) || 1e9, dist(p, b) || 1e9), q = Math.min(1, m * 1.25 / l) / 3; return [v[0] * q, v[1] * q]; });
  let cx = RQ(pts[0][0]), cy = RQ(pts[0][1]), d = `M${cx} ${cy}`, first = 1;
  const num = (v) => { const q = RQ(v), t = q === 0 ? "0" : String(q).replace(/^(-?)0\./, "$1."); const o = first || t[0] === "-" ? t : " " + t; first = 0; return o; };
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p = pts[i], q = at(i + 1), B = T[(i + 1) % N], ex = RQ(q[0] - cx), ey = RQ(q[1] - cy); if (i === 0) { d += "c" + num(p[0] + T[0][0] - cx) + num(p[1] + T[0][1] - cy); } else if (i === 1) { d += "s"; first = 1; } d += num(q[0] - B[0] - cx) + num(q[1] - B[1] - cy) + num(ex) + num(ey); cx = RQ(cx + ex); cy = RQ(cy + ey); }
  return d + (closed ? "Z" : "");
}
export const open = (pts) => curve(pts, [], false);
export const poly = (pts) => "M" + pts.map((p) => R1(p[0]) + " " + R1(p[1])).join("L") + "Z";
export const fill = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const line = (d, w, c = E.ink, op = 1, extra = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}${extra}/>`;
export const both = (d, w, col, ink = E.ink) => `<path d="${d}" fill="${col}" stroke="${ink}" stroke-width="${R1(w * 2)}"/>`;   // ink behind, fill over: overlapping forms in one path = one silhouette. NEEDS G() round the figure
export const G = (s) => s && `<g stroke-linejoin="round" stroke-linecap="round" paint-order="stroke">${s}</g>`;
export const oval = (c, rx, ry, a = 0, seed = 1, n = 8, j = .14) => curve(Array.from({ length: n }, (_, i) => { const q = i / n * TAU, r = 1 + (hash(seed + i * 3.1) - .5) * j, p = rot([Math.cos(q) * rx * r, Math.sin(q) * ry * r], a); return [c[0] + p[0], c[1] + p[1]]; }));
// the slow current: every loose thing in this film's dead drifts to this heading (deg, -90 = up)
export const current = (t) => -80 + 16 * Math.sin(t * .42) + 7 * Math.sin(t * .97 + 1);
// one drifting lock: starts at p outward (deg), turns into the current, tapers to a point. -> closed path; spine: also the middle line
export function lock(p, out, len, w0, t, seed, o = {}) {   // o: n, cur, turn, amp, lag, ph (phase: neighbours that share it move together), ruf (ruffled edge: weed)
  const n = o.n ?? 5, cur = o.cur ?? current(t) + (hash(seed + 4) - .5) * 60, dA = (((cur - out) % 360) + 540) % 360 - 180, pts = [p], ph = o.ph ?? hash(seed) * 9, sp = o.ph == null ? .9 + .5 * hash(seed + 7) : 1.05; let q = p;
  for (let i = 1; i <= n; i++) { const s = i / n, an = (out + dA * Math.pow(s, .7) * (o.turn ?? 1) + (o.amp ?? 26) * (.25 + s) * Math.sin(t * sp - s * 3.6 + ph)) * D2R; q = [q[0] + Math.cos(an) * len / n + (o.lag ?? 0) * s / n, q[1] + Math.sin(an) * len / n]; pts.push(q); }
  const A = [], B = [];
  for (let i = 0; i <= n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = dist(a, b) || 1, s = i / n, w = w0 * (i === n ? .04 : (1 - s * .8) * (1 + .3 * Math.sin(Math.PI * s))) * (1 + (o.ruf ?? 0) * (i % 2 ? 1 : -1)) / 2, w2 = o.ruf ? w * (1 - 2 * o.ruf * (i % 2 ? 1 : -1) / 2) : w, nx = (b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (i === n) { A.push(pts[n]); break; } A.push([pts[i][0] - nx * w, pts[i][1] + ny * w]); B.push([pts[i][0] + nx * w2, pts[i][1] - ny * w2]); }
  const d = curve(A.concat(B.reverse())); return o.spine ? { d, spine: open(pts.slice(0, -1)), tip: pts[n], pts } : d;
}
// a limb along points with widths
export function tube(pts, ws, ends = 2) {
  const N = pts.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], l = dist(a, b) || 1, w = ws[i] / 2, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; A.push([pts[i][0] + nx, pts[i][1] + ny]); B.push([pts[i][0] - nx, pts[i][1] - ny]); }
  return curve(A.concat(B.reverse()), ends === 2 ? [] : [0, N - 1, N, 2 * N - 1]);
}
// where the thin second light sits: sea-green from the moon side, warm toward a lamp
function rimOf(k, light, c) { let dx = .55, dy = -.8, col = E.rimSea; if (light?.kind === "lamp" && light.from) { const l = dist(light.from, c) || 1; dx = (light.from[0] - c[0]) / l; dy = (light.from[1] - c[1]) / l; col = E.rimWarm; } const s = clamp(.017 * k, 1.4, 4); return [R1(dx * s), R1(dy * s), col]; }
function form(g, d, col, c, w = g.W, rim = g.lod === 2) { if (!rim) return both(d, w, col); const q = rimOf(g.k, g.light, c), id = uid("d"); return `<defs><path id="${id}" d="${d}"/></defs><use href="#${id}" x="${q[0]}" y="${q[1]}" stroke="${g.c(q[2])}" stroke-width="${R1(w * 1.7)}" opacity=".9"/><use href="#${id}" fill="${col}" stroke="${E.ink}" stroke-width="${R1(w * 2)}"/>`; }

const skinOf = () => [mix(M.dskin, M.bone, .34), mix(mix(M.dskinS, M.boneS, .22), M.plumD, .1), mix(M.dskinL, M.boneL, .4)];
// ---------- the six ----------
export const KINDS = ["lady", "helmet", "warrior", "old", "servant", "oarsman"];
const f = (a, u = .4) => mix(a, M.dcloth, u);   // splendid once, faded now
const SPEC = {
  lady:    { wide: .95, jaw: .92, eye: 1.05, hair: () => M.hairW, cloth: () => [f(M.plum, .3), f(M.plumD, .2), f(M.plumL, .4)], pat: "flower", patC: () => f(M.goldL, .35), layers: () => [f(M.silk, .45), f(M.goldL, .5), f(M.weed, .45), M.cloth], under: 0 },
  helmet:  { wide: 1.0, jaw: 1.02, eye: 1, hair: () => M.hairW, cloth: () => [M.plate, M.plateD, M.plateL], armour: () => [M.plate, M.plateD, f(M.cord, .25)], sleeve: () => [f(M.sleeve, .2), M.sleeveD, M.dclothL], pat: "scale", patC: () => M.dclothL },
  warrior: { wide: .98, jaw: 1.04, eye: 1, hair: () => M.hairW, cloth: () => [M.plate, M.plateD, M.plateL], armour: () => [mix(M.plate, M.rust, .28), mix(M.plateD, M.rustD, .3), f(M.gold, .35)], sleeve: () => [f(M.weed, .5), f(M.weedD, .4), M.dclothL], pat: "check", patC: () => M.dclothL },
  old:     { wide: .93, jaw: 1, eye: .92, hair: () => mix(M.brow, M.dskin, .3), cloth: () => [M.dcloth, M.dclothD, M.dclothL], pat: "wave", patC: () => M.dclothL, layers: () => [M.cloth, f(M.plumD, .3)] },
  servant: { wide: 1.03, jaw: .95, eye: 1.08, hair: () => M.hairW, cloth: () => [f(M.boyR, .35), f(M.boyD, .3), M.dclothL], pat: "check", patC: () => M.dclothL, layers: () => [f(M.clothD, .3)], scarf: () => [mix(M.clothD, M.dcloth, .35), mix(M.dclothD, M.clothD, .3)] },
  oarsman: { wide: 1.08, jaw: 1.1, eye: .95, hair: () => M.hairW, cloth: () => [f(M.rope, .55), f(M.ropeD, .4), f(M.reed, .4)], pat: "straw", patC: () => f(M.reedD, .2), bare: 1 },
};
// textile patterns, 1 hh wide units, once per figure; ref = a base already defined by a crowd
const PAT = {
  flower: (c) => `<path d="M.16 .1q.05-.09 .1 0q.09 .05 0 .1q-.05 .09-.1 0q-.09-.05 0-.1M.42 .34q.05-.09 .1 0q.09 .05 0 .1q-.05 .09-.1 0q-.09-.05 0-.1" fill="${c}"/><path d="M.02 .42q.12-.1 .22 .02M.4 .06q.1 .1 .2-.02" stroke="${c}" stroke-width=".018" fill="none"/>`,
  scale: (c) => `<path d="M0 .15h.6M0 .45h.6" stroke="${c}" stroke-width=".02" stroke-dasharray=".08 .07" fill="none"/>`,
  check: (c) => `<path d="M0 0h.15v.15h-.15zM.3 0h.15v.15h-.15zM.15 .3h.15v.15h-.15zM.45 .3h.15v.15h-.15z" fill="${c}"/>`,
  wave: (c) => `<path d="M0 .3a.15 .15 0 0 1 .3 0a.15 .15 0 0 1 .3 0M.06 .3a.09 .09 0 0 1 .18 0M.36 .3a.09 .09 0 0 1 .18 0M-.15 .6a.15 .15 0 0 1 .3 0a.15 .15 0 0 1 .3 0a.15 .15 0 0 1 .3 0M.21 .6a.09 .09 0 0 1 .18 0" stroke="${c}" stroke-width=".02" fill="none"/>`,
  straw: (c) => `<path d="M.05 0l.03 .6M.2 0l-.03 .6M.33 0l.02 .6M.48 0l-.02 .6" stroke="${c}" stroke-width=".025" fill="none"/>`,
};
const patDef = (id, name, c) => `<pattern id="${id}" width=".6" height=".6" patternUnits="userSpaceOnUse">${PAT[name](c)}</pattern>`;
const ctx = (kind, o) => { const k = o.k ?? 150, dark = clamp(o.dark ?? 0), fog = mix(E.deep, M.skyLow, .28), S = SPEC[kind]; if (!S) throw new Error(`ho-dead: no kind "${kind}" (have ${KINDS.join(", ")})`);
  PQ = (o.lod ?? (k < 62 ? 0 : k < 118 ? 1 : 2)) === 2 && k >= 230 ? 10 : 2;
  return { kind, S, k, t: o.t ?? 0, seed: o.seed ?? 1, dark, light: o.light, W: inkW(k), lod: o.lod ?? (k < 62 ? 0 : k < 118 ? 1 : 2), c: (v) => (dark ? mix(v, fog, dark) : v), eye: (v) => mix(v, fog, dark * .35) }; };
const blinkAt = (t, seed) => { let b = 0; for (let i = -1; i < 2; i++) { const per = 5.2, n = Math.floor(t / per + hash(seed)) + i, t0 = (n - hash(seed) + .3 + .5 * hash(seed + n * 3.3)) * per; b = Math.max(b, sm(0, .1, t - t0) * (1 - sm(.2, .42, t - t0))); } return b; };   // slow, like something that has forgotten why

// ---------- the skull: 21 points facing right at yaw 0, 35, 90 (180 = 0) ----------
const O0 = [[0, -.5], [.15, -.487], [.27, -.415], [.33, -.28], [.335, -.13], [.312, -.035], [.322, .05], [.272, .17], [.235, .28], [.185, .4], [.1, .485], [0, .505], [-.1, .485], [-.185, .4], [-.235, .28], [-.272, .17], [-.322, .05], [-.335, -.1], [-.33, -.28], [-.27, -.415], [-.15, -.487]];
const O35 = [[-.03, -.5], [.12, -.485], [.235, -.42], [.292, -.3], [.302, -.15], [.258, -.055], [.296, .04], [.25, .16], [.228, .27], [.2, .4], [.13, .49], [.03, .51], [-.07, .47], [-.16, .385], [-.225, .27], [-.26, .13], [-.34, .03], [-.42, -.08], [-.43, -.25], [-.36, -.4], [-.2, -.485]];
const O90 = [[-.05, -.5], [.1, -.48], [.22, -.41], [.28, -.3], [.302, -.17], [.258, -.08], [.27, .04], [.288, .17], [.272, .28], [.255, .41], [.2, .492], [.1, .5], [0, .42], [-.1, .33], [-.15, .22], [-.17, .1], [-.26, .06], [-.42, 0], [-.48, -.18], [-.43, -.38], [-.26, -.48]];
const JAW = { 7: .05, 8: .3, 9: .75, 10: 1, 11: 1, 12: 1, 13: .75, 14: .25 };
function skull(a) { const [A, B, u] = a <= 35 ? [O0, O35, a / 35] : a <= 90 ? [O35, O90, (a - 35) / 55] : [O90, O0, sm(90, 180, a)]; return A.map((p, i) => mid(p, B[i], u)); }

export function deadHead(kind, o = {}) {
  const g = ctx(kind, o), { S, k, t, seed, W, lod } = g, yaw = ((((o.yaw ?? 0) + 180) % 360) + 360) % 360 - 180, a = Math.abs(yaw), F = yaw < 0 ? -1 : 1;
  const pitch = clamp(o.pitch ?? 0, -45, 58), roll = o.roll ?? 0, X0 = o.x ?? 540, Y0 = o.y ?? 960, h = (n) => hash(seed * 7.7 + n), back180 = sm(90, 150, a);
  const opn = clamp((o.open ?? .22) + .02 * Math.sin(t * 1.7 + seed)), drop = .24 * Math.max(0, opn - .12), cry = clamp(o.cry ?? .25), wide = (o.wide ?? 1) * (1 - (o.blink ?? blinkAt(t, seed))) * S.eye;
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), cw = Math.cos(yaw * D2R), sw = Math.sin(yaw * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R);
  const T = ([x, y]) => [X0 + k * (x * cr - y * sr), Y0 + k * (x * sr + y * cr)], deep = (x, y, z) => (-x * sw + z * cw) * cp - y * sp, P = (x, y, z) => { const Z = -x * sw + z * cw; return T([x * cw + z * sw, y * cp + Z * sp]); };
  const zf = (x, y) => .3 * Math.sqrt(Math.max(0, 1 - (x / .385) ** 2)) - (y < -.25 ? (-y - .25) * .45 : 0), q = (x, y, dz = 0) => { const yy = y > .29 ? y + drop * Math.min(1, (y - .29) / .14) : y; return P(x * S.wide, yy, zf(x, y) + dz); }, Q = (pts, dz) => pts.map((p) => q(p[0], p[1], dz));
  const base = skull(a), sk = (gr = 0) => base.map(([x, y], i) => { const w = (JAW[i] ?? 0) * (1 - back180); const l = Math.hypot(x, y) || 1; return [F * x * S.wide * (i > 6 && i < 16 ? lerp(1, S.jaw, .8) : 1) * (1 + gr / l), (y * (1 - .13 * Math.abs(sp)) + w * drop) * (1 + gr / l) - (pitch > 0 ? .03 * sp : 0)]; });
  const c0 = [X0, Y0], face = a < 118, prof = sm(8, 32, a), [skin, skS, skL] = (o.skin ?? skinOf()).map(g.c), hairC = g.c(S.hair()), hairRim = g.c(mix(S.hair(), E.rimSea, kind === "old" ? .25 : .3)), socket = g.c(mix(M.dskinS, M.plumD, .55)), socketD = g.c(mix(M.plumD, E.deep, .55));
  let bk = "", fr = "";
  const out = sk(), dOut = curve(out.map(T));
  // rings round the skull (bands, helmet): azimuth 0 = nose, 180 = back of the head
  const ring = (az, y, gr = 0) => { const s = Math.sin(az * D2R), c = Math.cos(az * D2R); return [(.338 + gr) * s * S.wide, y, (c > 0 ? .3 + gr : .46 + gr) * c]; }, RP = (az, y, gr) => P(...ring(az, y, gr)), RD = (az, y, gr) => deep(...ring(az, y, gr));
  const band = (y0, y1, gr0, gr1, az0 = -180, az1 = 180, n = 24, front = true) => { const runs = []; let cur = null; for (let i = 0; i <= n; i++) { const az = lerp(az0, az1, i / n), vis = front ? RD(az, y0, gr0) > -.02 : RD(az, y0, gr0) <= .04; if (vis) { cur ??= []; cur.push([RP(az, y0, gr0), RP(az, y1, gr1)]); } else if (cur) { runs.push(cur); cur = null; } } if (cur) runs.push(cur); return runs.filter((r) => r.length > 1).map((r) => { const A = r.map((v) => v[0]), B = r.map((v) => v[1]).reverse(); return curve(A.concat(B), [0, A.length - 1, A.length, A.length * 2 - 1]); }).join(""); };

  // ---- hair adrift: roots by azimuth, in front of or behind the head by their depth
  const HL = { lady: [24, 1.6, .12], helmet: [18, 1.35, .11], warrior: [20, 1.15, .115], old: [22, .85, .042], servant: [12, .75, .08], oarsman: [17, .56, .1] }[kind], nH = lod === 2 ? HL[0] : lod === 1 ? Math.ceil(HL[0] * .42) : 5, wH = lod === 2 ? 1 : 1.9, lag = -(o.yawV ?? 0) / 90 * k * .9, low = kind === "old" || kind === "servant", cur0 = current(t), nose = P(0, .02, .3), nL = lod === 2 ? 6 : 4;
  let hb = "", hf = "", hl = "", hlF = ""; const mass = [];
  for (let i = 0; i < nH; i++) {   // one plume: neighbours move together, the ends fan out
    const u = (i + .5) / nH, az = lerp(low ? 82 : 70, low ? 278 : 290, u), mu = Math.sin(Math.PI * u), dp = RD(az, 0, 0), y = kind === "helmet" ? lerp(-.3, .22, sm(-.2, .2, dp)) : low ? lerp(-.02, .16, h(i)) : lerp(-.1, -.4, mu) + .1 * h(i + 3), p = RP(az, y, kind === "helmet" ? .03 : -.03), sx = clamp((p[0] - X0) / (.34 * k), -1.2, 1.2);
    const outA = dp > .05 && face ? Math.atan2(p[1] - nose[1] - .1 * k, p[0] - nose[0]) / D2R : Math.atan2(p[1] - Y0 - .12 * k, p[0] - X0) / D2R, L = lock(p, outA, HL[1] * k * (.6 + .5 * h(i + 20) + .2 * mu), HL[2] * k * wH * (.7 + .7 * h(i + 40)), t, seed * 13 + i, { spine: 1, lag, n: nL, ph: sx * 1.2 + h(i + 50) * .7 + seed, amp: 15 + 8 * h(i + 55), cur: cur0 + sx * 40 + (h(i + 60) - .5) * 30 });
    if (dp > .12) { hf += L.d; if (lod === 2 && i % 2) hlF += L.spine; } else { hb += L.d; mass.push(L.pts); if (lod === 2 && i % 2) hl += L.spine; }
  }
  if (mass.length > 3) hb = curve([mass[0][0], ...mass.map((m) => m[lod === 2 ? 2 : 1]), mass[mass.length - 1][0]]) + hb;
  bk += hb ? form(g, hb, hairC, c0, W, lod > 0) + (hl ? line(hl, W * .5, hairRim, .55) : "") : "";
  // weed: long ruffled ribbons rooted behind the head
  const weeds = (n0) => { let b = "", f2 = "", sb = "", sf = ""; for (let i = 0; i < n0; i++) { const az = (h(80 + i) < .5 ? 1 : -1) * (118 + 40 * h(82 + i)) * (i % 2 ? -1 : 1), p = RP(az, -.14 - .16 * h(84 + i), .03), sx = Math.sign(p[0] - X0), L = lock(p, -90 + sx * 65, k * (.95 + .35 * h(86 + i)), .1 * k, t, seed + 77 + i, { spine: 1, n: 10, ruf: .34, amp: 24, cur: cur0 + sx * 22, lag }); if (RD(az, -.2, 0) > .1) { f2 += L.d; sf += L.spine; } else { b += L.d; sb += L.spine; } } return [b && both(b, W * .6, g.c(mix(M.weed, M.weedD, .75))) + line(sb, W * .4, g.c(mix(M.weedL, M.weed, .5)), .7), f2 && both(f2, W * .6, g.c(mix(M.weed, M.weedD, .65))) + line(sf, W * .4, g.c(mix(M.weedL, M.weed, .5)), .7)]; };
  const wd = lod === 2 ? weeds(kind === "lady" ? 2 : 2 + Math.round(h(88))) : lod === 1 && h(89) > .5 ? weeds(1) : ["", ""]; bk = wd[0] + bk;
  // helmet: the neck guard behind
  const gd = kind === "helmet" ? [[-.13, .04, .07, .16], [.02, .17, .13, .24], [.15, .31, .2, .33]] : null, pl = [g.c(M.plate), g.c(M.plateD), g.c(M.plateL), g.c(f(M.cord, .3)), g.c(M.gold), g.c(M.goldD), g.c(M.goldL)];
  const guard = (front) => gd.slice().reverse().map(([y0, y1, r0, r1], i) => { const d = band(y0, y1, r0, r1, 66, 294, 16, front); if (!d) return ""; return both(d, W * .8, front ? pl[0] : pl[1]) + (lod ? line(band(y1 - .035, y1 - .034, r1 - .01, r1 - .01, 70, 290, 14, front).replace(/Z/g, ""), W * 1.1, pl[3], .85, ` stroke-dasharray="${R1(.035 * k)} ${R1(.06 * k)}"`) : ""); }).join("");
  if (gd) bk += guard(false);

  // ---- ears (not his: small, grey, half hidden)
  const ears = (front) => ["lady", "helmet", "servant"].includes(kind) ? "" : [-1, 1].map((s) => { const D = deep(s * .33, 0, -.03); if ((D > .08) !== front || D < -.12) return ""; const E1 = [[s * .32, -.1, .02], [s * .37, -.13, -.05], [s * .385, -.05, -.1], [s * .36, .05, -.05], [s * .33, .1, .02], [s * .315, 0, .04]].map((p) => P(...p)); return both(curve(E1), W * .8, skS) + (lod === 2 ? line(open([P(s * .33, -.06, .01), P(s * .362, -.05, -.05), P(s * .345, .03, -.02)]), W * .5) : ""); }).join("");
  fr += ears(false);
  // ---- skin
  fr += form(g, dOut, a > 118 ? skS : skin, c0, W, lod > 0); let drip = "";
  const clip = uid("h"), lx = g.light?.from ? clamp((g.light.from[0] - X0) / k / 3, -1, 1) : .45; let s = "";
  if (face) {
    const shd = lx >= 0 ? -1 : 1, near = (sd) => clamp((deep(sd * .14, 0, .25) + .06) / .12), dark2 = g.c(mix(M.plumD, E.deep, .72)), blackW = g.c(mix(E.deep, M.seaD, .25)), one = h(5) < .5 ? -1 : 1;
    // cel shadow on the side away from the light, pale plane on the lit one
    s += fill(curve(Q([[shd * .42, -.5], [shd * .17, -.4], [shd * .235, -.24], [shd * .22, -.02], [shd * .235, .08], [shd * .15, .16], [shd * .185, .3], [shd * .09, .43], [shd * .1, .58], [shd * .44, .56]])), skS, .8);
    if (lod) {
      s += fill(curve(Q([[-shd * .02, -.38], [-shd * .2, -.35], [-shd * .235, -.24], [-shd * .15, -.195], [-shd * .05, -.2], [shd * .06, -.235]])), skL, .6) + fill(curve(Q([[-.05, .415], [.05, .405], [.06, .455], [0, .478], [-.06, .46]])), skL, .45);
      for (const sd of [-1, 1]) { s += fill(curve(Q([[sd * .4, .02], [sd * .265, .09], [sd * .185, .135], [sd * .15, .22], [sd * .165, .33], [sd * .215, .43], [sd * .4, .4]])), g.c(mix(M.dskinS, M.plumD, .38)), .8); if (lod === 2) s += fill(curve(Q([[sd * .265, .055], [sd * .19, .095], [sd * .135, .125], [sd * .185, .122], [sd * .262, .088]])), skL, .9); }   // cheeks fallen in under the bone
    }
    if (lod === 2) {
      for (let i = 0; i < 6; i++) s += fill(oval(q((h(i + 60) - .5) * .56, (h(i + 70) - .5) * .85), k * (.025 + .05 * h(i + 80)), k * (.016 + .03 * h(i + 90)), 60 * h(i), i, 7, .6), g.c(i % 2 ? mix(M.dskinS, M.weed, .4) : mix(M.dskinS, M.plum, .3)), .38);   // where the sea has been at it
      let f1 = "", v = ""; for (const sd of [-1, 1]) { const b = .02 * (h(sd + 20) - .5);   // slack skin hangs in folds from cheekbone to jaw
        f1 += open(Q([[sd * .235, .115], [sd * (.2 + b), .22], [sd * .21, .32], [sd * .165, .44]])) + open(Q([[sd * .19, .135], [sd * (.158 + b), .24], [sd * .162, .34], [sd * .125, .43]])) + open(Q([[sd * .068, .165], [sd * .115, .22], [sd * .122, .3], [sd * .1, .4]])); v += open(Q([[sd * .275, .1], [sd * .25, .2], [sd * .235, .3]])); }
      s += line(f1, W * .5, dark2, .8) + line(v, W * .35, socket, .9);
      const vein = (x, y, dx, dy) => { const p = [[x, y], [x + dx * .4 + .03 * (h(x * 9) - .5), y + dy * .35], [x + dx * .6, y + dy * .7], [x + dx, y + dy]]; return open(Q(p)) + open(Q([p[1], [p[1][0] - dx * .2 + .03, p[1][1] + dy * .35], [p[1][0] - dx * .1 + .035, p[1][1] + dy * .6]])); };
      s += line(vein(-.29, -.24, .13, .06) + vein(.3, -.26, -.14, .08) + vein(one * .06, -.44, -one * .03, .19) + vein(one * .2, .4, -one * .06, .1), W * .32, socket, .85);
    }
    // ---- eyes: milky, sunk in dark holes, heavy lids, a small dark point
    const look = o.lookAt ? (() => { const m = q(0, 0), dx = o.lookAt[0] - m[0], dy = o.lookAt[1] - m[1], l = Math.hypot(dx, dy) || 1, c = Math.min(1, l / (k * 1.4)); return rot([dx / l * c, dy / l * c], -roll); })() : o.look ?? [0, 0];
    for (const sd of [-1, 1]) {
      const vis = near(sd); if (vis <= 0) continue; const ex = sd * .142, ey = -.035, hole = (z, dy = 0) => curve(Q([[.045, -.095], [.1, -.15], [.19, -.14], [.262, -.075], [.268, .015], [.225, .08], [.165, .122 + .02 * h(sd + 9)], [.105, .1], [.055, .04]].map(([x, y]) => [ex + (sd * x - ex) * z, ey + (y - ey) * z + dy])));
      s += fill(hole(1), socket, .95) + fill(hole(.8, -.004), lod === 2 ? socketD : dark2, .92);
      if (lod === 0) { s += wide > .15 ? fill(oval(q(ex, ey), k * .052 * Math.max(.3, Math.abs(cw)), k * .034 * Math.min(1, wide), 0, 3), g.eye(E.cloudEye)) + fill(oval(q(ex + look[0] * .02, ey + look[1] * .015), k * .015, k * .017), E.ink) : ""; continue; }
      const w = clamp(wide, 0, 1.4), up = w < 1 ? lerp(-.026, .036, w) : .036 + .075 * (w - 1), lo = .037 * Math.min(1, .5 + w * .5), rx = .069, out1 = .012, lidLine = [[ex - sd * rx, ey + .004], [ex - sd * .035, ey - up * .86], [ex + sd * .012, ey - up], [ex + sd * .048, ey - up * .55], [ex + sd * rx, ey + out1]], lowLine = [[ex + sd * .045, ey + lo * .86], [ex, ey + lo * 1.05], [ex - sd * .042, ey + lo * .75]];
      if (lod === 2) s += fill(curve(Q([[ex - sd * .078, ey - .002], [ex - sd * .05, ey - .068], [ex, ey - .086], [ex + sd * .055, ey - .066], [ex + sd * .086, ey + .01], [ex + sd * .03, ey + .03], [ex - sd * .03, ey + .03]])), g.c(mix(mix(M.dskinS, M.plumD, .35), E.deep, .12))) + line(open(Q([[ex - sd * .062, ey - .042], [ex - sd * .02, ey - .083], [ex + sd * .04, ey - .076], [ex + sd * .083, ey - .012]])), W * .4, dark2);   // the lid over the ball
      if (w > .12) { const id = uid("e"), dE = curve(Q([...lidLine, ...lowLine])), ix = ex + look[0] * .03, iy = ey + look[1] * .02 - .002, ball = (r, dx = 0, dy = 0, n = 8) => curve(Q(Array.from({ length: n }, (_, i) => [ix + dx + r * Math.cos(i / n * TAU), iy + dy + r * Math.sin(i / n * TAU)])));
        s += `<path d="${dE}" fill="${g.eye(mix(E.cloudEye, M.boneL, .35))}"/>`; if (lod === 2) s += `<clipPath id="${id}"><path d="${dE}"/></clipPath><g clip-path="url(#${id})">${fill(ball(.041), g.eye(mix(E.cloudEyeD, M.dskinS, .5)), .8)}${fill(ball(.03, .003, .004), g.eye(mix(E.cloudEye, E.cloudEyeD, .55)), .85)}${line(open(Q([[ex + sd * .068, ey + .012], [ex + sd * .05, ey + .004], [ex + sd * .036, ey + .012]])) + open(Q([[ex + sd * .05, ey + .004], [ex + sd * .04, ey - .008]])), W * .22, g.c(M.lip), .7)}${line(open(Q(lidLine.map(([x, y]) => [x, y + .013]))), W * .9, socketD, .5)}</g>`;
        s += fill(ball(lod === 2 ? .0115 : .014, 0, 0, 6), E.ink) + (lod === 2 ? fill(oval(q(ix - .024, iy - .008), k * .0085, k * .006, -20), E.glint) : ""); }
      s += line(open(Q(lidLine)), W * .85); if (lod === 2) s += line(open(Q([[ex + sd * .066, ey + .014], ...lowLine, [ex - sd * .064, ey + .01]])), W * .45, g.eye(mix(E.water, M.dskinS, .3)), .9) + line(open(Q([[ex - sd * .062, ey + .06], [ex, ey + .083], [ex + sd * .07, ey + .062]])) + open(Q([[ex - sd * .05, ey + .09], [ex + sd * .015, ey + .118], [ex + sd * .075, ey + .092]])), W * .4, dark2, .85);
      if (lod === 2) { const m = sd === one ? 1 : .55, tb = (pts, w0) => tube(Q(pts), pts.map((_, i) => w0 * k * (1 - i / pts.length * .85))), j = h(sd + 30) * .02;   // black water has eaten its way down the cheek
        s += fill(tb([[sd * .165, .07], [sd * (.178 + j), .13], [sd * .166, .07 + .16 * m], [sd * (.186 + j), .07 + .26 * m], [sd * .17, .07 + .36 * m]], .024) + tb([[sd * .176, .13], [sd * .205, .16], [sd * .212, .13 + .12 * m]], .013) + tb([[sd * .168, .19], [sd * .14, .22], [sd * .136, .19 + .1 * m]], .012), blackW, .92); }
      // brows: the inner ends stand high: grief
      if (kind === "lady") s += fill(oval(q(sd * .112, -.305), k * .06 * Math.max(.45, Math.abs(Math.cos((yaw + sd * 20) * D2R))), k * .026, roll - sd * 16, 5, 8, .4), g.c(M.hairW), .8) + fill(oval(q(sd * .13, -.285), k * .05, k * .03, roll, 7, 8, .5), g.c(M.hairW), .22);
      else if (kind === "old") s += both(curve(Q([[sd * .05, -.17], [sd * .13, -.205], [sd * .22, -.16], [sd * .31, -.06], [sd * .27, -.045], [sd * .21, -.12], [sd * .13, -.155]])), W * .4, hairC);
      else s += fill(curve(Q([[sd * .05, -.192], [sd * .1, -.188], [sd * .19, -.155], [sd * .265, -.095], [sd * .19, -.13], [sd * .1, -.155]])), g.c(M.hairW), .85);
      if (lod === 2) s += line(open(Q([[sd * .035, -.13], [sd * .028, -.18], [sd * .045, -.225]])) + open(Q([[sd * .03, -.215], [sd * .1, -.245], [sd * .17, -.225]])), W * .38, socketD, .7);
    }
    // ---- mouth: slack, hangs open, the water in it stands level and runs over
    { const my = .29, rx = .066 + .014 * opn, ry = .022 + .085 * opn, lw = drop, mp = [[-rx * 1.12, my + .022 + lw * .3], [-rx * .72, my - ry * .55], [-.012, my - ry * .72], [rx * .1, my - ry * .62], [rx * .72, my - ry * .55], [rx * 1.12, my + .022 + lw * .3], [rx * 1.02, my + ry * .9 + lw * .72], [rx * .4, my + ry * 1.3 + lw * .95], [-rx * .4, my + ry * 1.3 + lw * .95], [-rx * 1.02, my + ry * .9 + lw * .72]].map(([x, y]) => P(x * S.wide, y, zf(x, .29) + .01)), dM = curve(mp), ys = mp.map((p) => p[1]), top = Math.min(...ys), bot = Math.max(...ys);
      if (deep(0, .3, .3) > -.05) {
        if (lod) s += fill(curve([[-rx * 1.5, my + .02], [-rx * .7, my - ry * .8 - .02], [0, my - ry - .008], [rx * .7, my - ry * .8 - .02], [rx * 1.5, my + .02], [rx * 1.4, my + ry + lw * .8], [0, my + ry * 1.6 + lw + .026], [-rx * 1.4, my + ry + lw * .8]].map(([x, y]) => P(x * S.wide, y, zf(x, .29)))), kind === "lady" ? g.c(mix(M.lip, M.dskinS, .5)) : g.c(mix(M.dskinS, M.plum, .28)), .9);
        s += both(dM, W * (lod === 2 ? .55 : .4), E.deep);
        if (lod === 2) { const id = uid("m"), wl = lerp(bot, top, .42) + .006 * k * Math.sin(t * 5.1 + seed), xs = mp.map((p) => p[0]), xa = Math.min(...xs) - 4, xb = Math.max(...xs) + 4, wq = `M${R1(xa)} ${R1(wl)}Q${R1((xa + xb) / 2)} ${R1(wl + .014 * k * Math.sin(t * 3.7 + seed))} ${R1(xb)} ${R1(wl)}`;
          s += `<clipPath id="${id}"><path d="${dM}"/></clipPath><g clip-path="url(#${id})">${fill(`${wq}V${R1(bot + 5)}H${R1(xa)}Z`, g.c(mix(E.deepLit, E.deep, .5)))}${line(wq, W * .45, E.water, .8)}${line(`M${R1(lerp(xa, xb, .3))} ${R1(wl + .022 * k)}H${R1(lerp(xa, xb, .52))}M${R1(lerp(xa, xb, .5))} ${R1(wl + .042 * k)}H${R1(lerp(xa, xb, .7))}`, W * .3, E.water, .45)}</g>`;
          // threads over the lip, down the chin and off it
          const thr = (x, l, sd2) => { const p0 = P(x, my + ry * .4 + lw * .8, .31), p1 = P(x * 1.15, .455 + (drop ? 0 : 0), .29), e = [p1[0] + 2 * Math.sin(t * 1.3 + sd2), T([0, .5 + drop])[1] + l * k]; return { d: open([[p0[0], Math.max(wl, p0[1] - .03 * k)], [p0[0], lerp(p0[1], p1[1], .6)], p1, [lerp(p1[0], e[0], .7), lerp(p1[1], e[1], .6)], e]), e }; }, a1 = thr(-.03 * one, .1 + .05 * Math.sin(t * 1.9 + seed), 1), a2 = thr(.036 * one, .02, 2), fallU = (t * .8 + h(33)) % 1;
          drip = line(a1.d + a2.d, W * .7, g.c(mix(E.water, M.dskinS, .6)), .8) + line(a1.d + a2.d, W * .24, E.water, .9) + fill(oval([a1.e[0], a1.e[1] + fallU * fallU * k * .8], .012 * k, .02 * k, 0, 1, 6), E.water, 1 - fallU);
          s += line(open(Q([[-.05, .44], [0, .425], [.05, .44]])), W * .4, dark2, .7); }
      } }
    if (lod === 2 && kind === "old") s += line([[-.22, -.27], [-.2, -.32], [-.16, -.37]].map(([x, y], i) => open(Q([[x, y], [-.07, y - .025 + .01 * i], [.05, y - .01], [-x, y]]))).join("") + [-1, 1].map((d) => open(Q([[d * .245, -.02], [d * .31, -.05]])) + open(Q([[d * .25, .02], [d * .315, .02]])) + open(Q([[d * .24, .06], [d * .3, .09]])) + open(Q([[d * .13, .13], [d * .14, .2], [d * .17, .26]]))).join(""), W * .42, dark2, .8);
    if (lod === 2 && kind === "oarsman") { let d = ""; for (let i = 0; i < 34; i++) { const p = q((h(i + 100) - .5) * .42, .33 + .16 * h(i + 130)); d += `M${R1(p[0])} ${R1(p[1])}l${R1(.005 * k)} ${R1(.022 * k)}`; } s += line(d, W * .35, dark2, .75); }
    if (lod === 2 && kind === "lady") s += fill(curve(Q([[-one * .02, -.3], [-one * .13, -.215], [-one * .2, -.25], [-one * .3, -.1], [-one * .3, .06], [-one * .19, .1], [-one * .22, .2], [-one * .16, .16], [-one * .07, .2], [-one * .03, .08], [one * .02, -.1]])), g.c(M.boneL), .3);   // white powder, half washed off
    // ---- sea water from the eyes
    if (cry > .02 && lod) { let d = "", bead = ""; for (const sd of [-1, 1]) { if (near(sd) <= .3) continue; for (let j = 0; j < (cry > .45 && lod === 2 ? 2 : 1); j++) { const x = sd * (.118 + .068 * j), e = lerp(.12, .47, clamp(cry * 1.5 - j * .3)), P0 = [[x, .0], [x + sd * .004, .1], [x + sd * (.02 - .012 * j), .2], [x - sd * .006, .32], [x - sd * .024, .47]], cut = P0.filter((v) => v[1] <= e + .06); if (cut.length < 2) continue; d += open(Q(cut)); if (lod === 2) for (let b = 0; b < 2; b++) { const u = (t * .42 + b * .5 + h(sd + j * 3)) % 1, yy = lerp(0, cut[cut.length - 1][1], u), i = Math.min(cut.length - 2, cut.findIndex((v, n) => cut[n + 1] && yy <= cut[n + 1][1])), z = Math.max(0, i), pp = mid(cut[z], cut[z + 1], clamp((yy - cut[z][1]) / (cut[z + 1][1] - cut[z][1]))); bead += oval(q(pp[0], pp[1]), .012 * k * (1 + .3 * cry), .02 * k * (1 + .4 * cry), roll, 2, 6); } } }
      if (d) s += line(d, W * (.45 + .45 * cry), g.c(mix(E.water, M.dskinS, .55)), .75) + line(d, W * (.14 + .16 * cry), g.eye(E.tear), .9) + (bead ? fill(bead, g.eye(E.tear)) : ""); }
  }
  // what grows on them: a crust of barnacles, always on one side
  const barn = (p, r) => both(oval(p, r, r * .85, 0, r, 7, .3), W * .45, g.c(M.barnacle)) + fill(oval([p[0], p[1] - r * .12], r * .45, r * .34, 0, r, 6), g.c(mix(M.barnacleD, E.deep, .45)));
  if (lod === 2 && kind !== "helmet") { const sd = h(5) < .5 ? -1 : 1; for (const [x, y, r] of [[.302, -.02, .021], [.29, -.17, .034], [.31, -.105, .026], [.25, -.225, .024], [.275, -.27, .018], [.21, -.262, .014], [.268, .21, .022], [.245, .262, .016]]) { if (deep(sd * x, y, zf(x, y)) > 0 && face) s += barn(q(sd * x, y), r * k); } }
  fr += `<clipPath id="${clip}"><path d="${dOut}"/></clipPath><g clip-path="url(#${clip})">${s}</g>`;
  if (face && lod) {   // the nose stands out of the outline from the side
    const N = [P(.0, -.13, .285), P(0, .0, .335), P(0, .115, .4), P(0, .15, .38), P(0, .172, .3)], nd = P(-F * .056, .135, .3), nw = P(-F * .042, .06, .3), fd = P(F * .05, .14, .3), dk = g.c(mix(M.plumD, E.deep, .72));
    if (deep(0, .1, .38) > -.1) fr += fill(curve([N[0], N[1], N[2], N[3], N[4], nd, nw]), skin) + fill(curve([N[2], N[3], fd, N[4], nd]), skS, .9) + (lod === 2 ? fill(curve([P(0, -.05, .32), P(0, .06, .37), P(0, .1, .395), P(-F * .02, .07, .36)]), skL, .8) : "")
      + (prof > .05 ? line(open([N[0], N[1], N[2], N[3], N[4]]), W * (.35 + .5 * prof), E.ink, clamp(prof * 1.5)) : "") + line(open([fd, N[4], mid(N[3], nd, .55), nd].slice(prof > .5 ? 1 : 0)), W * .5) + fill(oval(P(-F * .028, .15, .33), .017 * k, .011 * k, roll - 14 * F, 1), dk) + (prof < .7 ? fill(oval(P(F * .028, .15, .33), .015 * k, .01 * k, roll + 14 * F, 2), dk) : "");
  }
  fr += drip;
  if (lod === 2 && face && (kind === "lady" || kind === "warrior")) { let d = ""; for (const [az, l] of kind === "lady" ? [[-52, .8], [-44, .55], [50, .7]] : [[-40, .5], [44, .62]]) if (RD(az, -.3, 0) > .05) { const p = RP(az, -.27, .03); d += lock(p, 90 + (p[0] > X0 ? -8 : 8), l * k, .026 * k, t, seed + az, { n: 5, turn: .12, amp: 17 }); } fr += fill(d, hairC); }   // wet strands over the face
  fr += ears(true);
  // ---- hair on the skull
  const nape = [[.2, .3, -.16], [0, .35, -.22], [-.2, .3, -.16]].map(([x, y, z]) => [x * F, y, z]), HLn = { lady: [.02, -.34, -.4], warrior: [.02, -.3, -.36], oarsman: [-.02, -.27, -.31], servant: [.06, -.27, -.3], old: null, helmet: null }[kind];
  const cap = (gr, HLn, col, extra = "") => {
    const I = sk(gr), line3 = [[-.31, HLn[0], .03], [-.315, HLn[0] - .14, .08], [-.25, HLn[1] + .05, .17], [-.12, HLn[1] - .02, .235], [0, HLn[2] + (kind === "lady" ? -.03 : .04), .25], [.12, HLn[1] - .02, .235], [.25, HLn[1] + .05, .17], [.315, HLn[0] - .14, .08], [.31, HLn[0], .03]].map(([x, y, z]) => ({ p: P(x * F * S.wide, y, z), d: deep(x * F, y, z) }));
    let pts; const nk = sm(30, 88, a), side = line3[0].p, nap = nape.map((v) => P(...v));
    if (a <= 90) pts = [...[4, 3, 2, 1, 0, 20, 19, 18, 17, 16].map((i) => T(I[i])), ...nap.map((p) => mid(side, p, nk)).slice(1), ...line3.filter((v, i) => i < 5 || v.d > -.02).map((v) => v.p)];
    else { const e = sm(90, 170, a); pts = [...[mid(I[4], I[5], e), I[3], I[2], I[1], I[0], I[20], I[19], I[18], I[17], I[16]].map(T), ...nap, ...line3.slice(0, 5).map((v, i) => { const r = T(I[Math.max(4, 7 - i)]); return mid(v.p, r, sm(110, 165, a)); })]; }
    return form(g, curve(pts), col, c0) + extra;
  };
  if (HLn) { fr += kind === "servant" ? cap(.05, HLn, g.c(S.scarf()[0])) : cap(.035, HLn, hairC);
    if (lod && kind !== "servant" ) { let d = ""; for (const az of kind === "lady" ? [-60, -35, -14, 14, 35, 60, 100, -100, 140, -140, 175] : [-55, -25, 5, 30, 60, 105, -105, 150, -150, 180]) if (RD(az, -.38, 0) > 0) d += open([P(.05 * Math.sin(az * D2R), -.49, -.03), RP(az, -.44, -.08), RP(az, Math.abs(az) > 80 ? -.1 : -.36, .02)]); if (d) fr += line(d, W * .4, hairRim, .6); }
    if (kind === "servant" && lod) { let d = ""; for (const az of [-50, -18, 20, 55, 110, -110]) if (RD(az, -.35, 0) > 0) d += open([RP(az, -.31 + (Math.abs(az) > 80 ? .2 : 0), .04), RP(az * .8, -.4, .0), P(.1 * Math.sin(az * D2R), -.48, -.05)]); fr += line(d, W * .45, g.c(S.scarf()[1])) + line(band(-.285, -.28, .045, .045, -75, 75, 10).replace(/Z/g, ""), W * .8, g.c(S.scarf()[1])); for (const j of [0, 1]) { const p = RP(158, -.08, .05), L = lock(p, 200 * j - 20, .42 * k, .13 * k, t, seed + j * 3, { lag }); if (RD(158, -.08) > -.05) fr += both(L, W * .8, g.c(S.scarf()[0])); else bk += both(L, W * .8, g.c(S.scarf()[1])); } } }
  if (hf) fr += both(hf, W * .8, hairC) + (hlF ? line(hlF, W * .5, hairRim, .55) : "");
  fr += wd[1];
  if (kind === "warrior" || kind === "oarsman") { const col = kind === "warrior" ? g.c(f(M.cloth, .25)) : g.c(f(M.rope, .25)), d = band(-.275, -.2, .035, .035); fr += both(d, W * .7, col); if (lod === 2) { let e = ""; for (let az = -170; az < 180; az += kind === "warrior" ? 46 : 20) if (RD(az, -.24, 0) > .05) e += open([RP(az, -.27, .037), RP(az + (kind === "warrior" ? 14 : 12), -.205, .037)]); fr += line(e, W * .45, kind === "warrior" ? g.c(M.clothD) : E.ink); }
    for (const j of [0, 1]) { const p = RP(120 * (h(9) < .5 ? 1 : -1), -.23, .04), L = lock(p, j ? 200 : 150, (1.05 - .3 * j) * k, .06 * k, t, seed + 31 + j, { lag, n: 5, ph: j * .5 }), v = RD(120 * (h(9) < .5 ? 1 : -1), -.23) > 0; if (v) fr += both(L, W * .7, col); else bk += both(L, W * .7, col); } }
  if (kind === "warrior" && lod) { const p = P(0, -.5, -.12); fr = both(oval([p[0], p[1] - .02 * k], .085 * k, .06 * k, roll, 3), W * .7, hairC) + fr; }
  if (kind === "old" && face && lod) { let d = ""; const p = P(0, .475 + drop, .27); for (let i = 0; i < 7; i++) d += lock([p[0] + (i - 3) * .036 * k * Math.max(.4, cw), p[1] - .015 * k - Math.abs(i - 3) * .02 * k], 90 + (i - 3) * -9, k * (.72 - .09 * Math.abs(i - 3)) * (.8 + .4 * h(i + 90)), .062 * k * (lod === 2 ? 1 : 1.5), t, seed + 50 + i, { turn: .3, lag, ph: i * .25, amp: 16 }); fr += both(d, W * .55, hairC); let m = ""; for (const sd of [-1, 1]) if (deep(sd * .07, .2, .3) > 0) m += lock(P(sd * .035, .212, .33), 90 - sd * 38, .5 * k, .03 * k, t, seed + 60 + sd, { turn: .16, lag, n: 5, amp: 12 }); fr += both(m, W * .4, hairC); }
  if (gd) {   // the helmet
    const I = sk(.075), az = [-84, -60, -38, -18, 0, 18, 38, 60, 84], brim = az.map((v) => ({ p: RP(v, -.205 + .05 * Math.abs(Math.sin(v * D2R)) - .03 * Math.cos(v * D2R), .085), d: RD(v, -.2, .06) })), bv = brim.filter((v) => v.d > -.03).map((v) => v.p); if (F > 0) bv.reverse();
    const bowl = a < 100 ? [...[17, 18, 19, 20, 0, 1, 2, 3, 4].map((i) => T([I[i][0], Math.min(I[i][1], -.13)])), ...bv] : [...[17, 18, 19, 20, 0, 1, 2, 3, 4].map((i) => T([I[i][0], Math.min(I[i][1], -.13)])), ...[60, 100, 140, 180, 220, 260, 300].map((v) => ({ p: RP(v, -.11, .075), d: RD(v, -.11, .07) })).filter((v) => v.d > -.02).sort((A, B) => (B.p[0] - A.p[0])).map((v) => v.p)];
    fr += guard(true) + form(g, curve(bowl), pl[0], c0); const id = uid("b"); let e = fill(curve(sk(.0).map(([x, y]) => T([x * .72 + .1 * lx, y * .8 - .13]))), g.c(mix(M.plate, M.plateL, .5))); let r = ""; for (const v of [-75, -45, -15, 15, 45, 75, 110, 145, 180, -145, -110]) if (RD(v, -.3, 0) > 0) r += open([P(0, -.575, -.04), RP(v, -.46, .0), RP(v, -.2, .08)]); e += line(r, W * .5); if (lod === 2) for (const [v, y, z] of [[-50, -.33, .03], [-40, -.28, .022], [-58, -.27, .02], [62, -.38, .026], [120, -.3, .03], [150, -.25, .024], [-130, -.33, .03]]) if (RD(v, y, .05) > .03) e += barn(RP(v, y, .055), z * k); fr += `<clipPath id="${id}"><path d="${curve(bowl)}"/></clipPath><g clip-path="url(#${id})">${e}</g>`;
    if (a < 105) { fr += line(open(bv), W * 1.5, pl[1]) + line(open(bv), W * .5, pl[4]); const horn = (s) => [[s * .02, -.215], [s * .1, -.25], [s * .2, -.36], [s * .26, -.53], [s * .25, -.72], [s * .205, -.55], [s * .13, -.4], [s * .02, -.32]].map(([x, y]) => P(x, y, .37)), big = (pts) => pts.map(([x, y]) => P(x, y, .37)), bL = big([[.02, -.21], [-.13, -.25], [-.29, -.37], [-.41, -.58], [-.52, -.86], [-.36, -.79], [-.33, -.83], [-.29, -.68], [-.2, -.5], [-.09, -.39], [.02, -.35]]), bR = big([[-.02, -.21], [.13, -.25], [.27, -.36], [.35, -.5], [.375, -.6], [.33, -.585], [.31, -.63], [.28, -.57], [.255, -.6], [.2, -.46], [.09, -.38], [-.02, -.35]]); fr += both(o.broken ? curve(bL, [4, 5, 6]) + curve(bR, [4, 5, 6, 7, 8]) : curve(horn(-1), [4]) + curve(horn(1), [4]), W * .75, pl[4]) + (lod === 2 && !o.broken ? line([-1, 1].map((s) => open([[s * .05, -.245], [s * .17, -.36], [s * .225, -.55]].map(([x, y]) => P(x, y, .37)))).join(""), W * .5, pl[6]) : "") + both(oval(P(0, -.27, .385), .042 * k * Math.max(.4, cw), .042 * k, 0, 2), W * .5, pl[5]); }
    for (const s of [-1, 1]) if (RD(s * 66, -.1, .1) > -.04) { const fl = [RP(s * 64, -.2, .09), RP(s * 70, -.21, .2), RP(s * 76, -.04, .22), RP(s * 68, .02, .11)]; fr += both(curve(fl, [0, 1, 2, 3]), W * .75, pl[0], E.ink) + (lod === 2 ? line(curve(fl.map((p) => mid(p, [(fl[0][0] + fl[2][0]) / 2, (fl[0][1] + fl[2][1]) / 2], .18)), [0, 1, 2, 3]), W * .5, pl[4]) : ""); if (face) fr += line(open([RP(s * 70, .0, .02), q(s * .27, .2, .02), q(s * .15, .43, .02), q(0, .5, .0)]), W * 1.15, pl[3], .95); }
  }
  if (lod === 2 && kind === "lady") { const p = RP(-38, -.4, .06); if (RD(-38, -.4) > 0) { let fl = ""; for (let i = 0; i < 5; i++) { const v = rot([.055 * k, 0], i * 72 + roll); fl += oval([p[0] + v[0], p[1] + v[1]], .04 * k, .026 * k, i * 72 + roll, i, 7); } fr += both(fl, W * .5, g.c(M.gold)) + fill(oval(p, .025 * k, .025 * k), g.c(M.silkD)); } }
  const at = { head: { x: X0, y: Y0, k }, crown: T(base[0]), chin: T(out[11]), mouth: P(0, .31, .3), eyeL: P(.142, -.04, .27), eyeR: P(-.142, -.04, .27), neck: T([F * -.06 * prof, .36]) };
  if (o.log !== false) logHead({ owner: o.owner ?? "dead" + seed, head: c0, rot: roll, headH: k, headW: .68 * k, jaw: at.neck, neckTop: o.neckTop ?? at.neck, neckBase: o.neckBase ?? at.neck, k: 1, view: a < 60 ? "front" : a < 120 ? "side" : "back", hidden: !o.neckBase, creature: true });
  return { back: G(bk), front: G(fr), at };
}

// ---------- hands: one mitten, three long soft lobes, a thumb, a wet cuff ----------
const HAND = { lie: { c0: .16, c1: .95, sp: .11, th: 34, droop: 14 }, reach: { c0: .1, c1: .9, sp: .24, th: 62, droop: 0 }, grab: { c0: .55, c1: 1.7, sp: .1, th: 40, droop: 0 }, rest: { c0: .3, c1: .6, sp: .08, th: 26, droop: 10 } };
export function deadHand(pose = "lie", o = {}) {
  const H = HAND[pose] ?? (() => { throw new Error(`ho-dead: no hand "${pose}"`); })(), k = o.k ?? 170, g = ctx("old", { ...o, k }), { W, t, seed } = g, ang = o.ang ?? 0, sd = o.side ?? 1, cl = clamp(o.close ?? 0), curl = lerp(H.c0, H.c1, cl), sc = .92 * k * (o.size ?? 1), X = o.x ?? 0, Y = o.y ?? 0;
  const U = ([x, y]) => { const p = rot([x * sc, y * sd * sc], ang); return [X + p[0], Y + p[1]]; }, [skin, skS, skL] = (o.skin ?? skinOf()).map((c) => g.c(mix(c, M.dskinS, o.tone ?? 0))); let fr = "", bk = "";
  // lobes: middle lines bend toward the palm (local +y); a closing hand shortens and hooks
  const lobes = [], tips = [];
  for (let i = 0; i < 3; i++) { const y0 = (i - 1) * .13, L = [.52, .58, .46][i], cu = curl * (1 + .16 * (i - 1)) + (pose === "reach" ? .16 * Math.sin(t * 2.1 + i * 1.1 + seed) : .03 * Math.sin(t * 1.1 + i)), n = 5; let p = [.4, y0], an = (i - 1) * H.sp + H.droop * D2R * .3; const c = [[.22, y0 * .9], p]; for (let j = 0; j < n; j++) { an += cu / n; p = [p[0] + Math.cos(an) * L / n * (1 - .1 * cu), p[1] + Math.sin(an) * L / n]; c.push(p); } tips.push(U(p)); lobes.push(tube(c.map(U), [.18, .175, .17, .16, .15, .135, .1].map((w) => w * sc))); }
  const thA = (H.th - cl * 22) * D2R, tb = [.16, .15], th = tube([[.06, .08], tb, [tb[0] + Math.cos(thA) * .2, tb[1] + Math.sin(thA) * .19], [tb[0] + Math.cos(thA - .5 - cl * .6) * .36, tb[1] + Math.sin(thA - .2 - cl * .3) * .3]].map(U), [.2, .19, .165, .1].map((w) => w * sc));
  const palm = curve([[-.1, -.1], [.08, -.16], [.3, -.21], [.45, -.2], [.46, 0], [.44, .19], [.28, .2], [.08, .15], [-.1, .1]].map(U));
  bk += form(g, th, skS, [X, Y]) + fill(th, skin, .55);
  const d = palm + lobes.join(""); fr += form(g, d, skin, [X, Y]);
  const id = uid("n"); fr += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${fill(curve([[-.12, .06], [.2, .1], [.45, .13], [.7, .22 + curl * .1], [1.1, .3 + curl * .3], [1, .6], [.2, .4], [-.12, .3]].map(U)), skS, .8)}${fill(curve([[.05, -.13], [.3, -.17], [.5, -.17], [.46, -.12], [.25, -.1]].map(U)), skL, .7)}${k > 90 ? fill(oval(U([.24, .0]), .07 * sc, .035 * sc, ang + 20, 3, 7, .5), g.c(mix(M.dskinS, M.weed, .35)), .45) : ""}</g>`;
  // the two notches between the lobes
  for (let i = 0; i < 2; i++) { const y = (i - .5) * .135; fr += line(open([[.37, y * .95], [.5, y + .02 * curl], [.62, y + .04 * curl + (i - .5) * H.sp * .3]].map(U)), W * .55); }
  // wet cuff + sleeve
  const from = o.from, cu = from ? 0 : 1, fa = from ? Math.atan2(Y - from[1], X - from[0]) / D2R : ang, V = ([x, y]) => { const p = rot([x * sc, y * sc], fa); return [X + p[0], Y + p[1]]; }, L = from ? dist(from, [X, Y]) / sc : .5, drift = .06 * Math.sin(t * 1.3 + seed), cc = (o.cloth ?? [M.dcloth, M.dclothD, M.dclothL]).map(g.c);
  if (o.sleeve !== false) { const sl = curve([[-L, -.3], [-L * .5, -.27], [-.02, -.21], [.05, -.02], [.04, .2], [-.03, .36 + drift], [-L * .35, .5 + drift * 2], [-L * .7, .42], [-L, .3]].map(V), [0, 2, 8]); fr += form(g, sl, cc[0], [X, Y]) + fill(curve([[-L, .12], [-L * .5, .16], [-.02, .1], [-.05, .3 + drift], [-L * .35, .45 + drift * 2], [-L, .28]].map(V)), cc[1], .85) + line(open([[-.09, -.2], [-.03, 0], [-.05, .3]].map(V)), W * .5, cc[2]) + line(open([[-L * .8, -.05], [-L * .4, .05], [-.12, .02]].map(V)) + open([[-L * .75, .2], [-L * .45, .25], [-.2, .2]].map(V)), W * .5); if (k > 90) for (let i = 0; i < 2; i++) { const u = ((t * .8 + hash(seed + i)) % 1), p = V([-.1 - .25 * i, .42 + drift]); fr += fill(oval([p[0], p[1] + u * u * .9 * k], .014 * k, .024 * k, 0, 1, 6), E.water, 1 - u); } }
  const at = { wrist: [X, Y], grip: U([.52, .16]), tip: tips[1], cuff: V([-.1, 0]) };
  if (o.log !== false) logHand({ owner: o.owner ?? "dead" + seed + ".R", wrist: [X, Y], tip: at.tip, grip: at.grip, pose, headH: k, big: true, creature: true, arm: !!from || !!o.arm, cover: from || o.arm ? undefined : "wet sleeve out of the dark", touch: o.touch });
  return { back: G(bk), front: G(fr), at };
}
export function grasp(o = {}) {
  const t = o.t ?? 0, seed = o.seed ?? 40, u = clamp(o.u ?? 1), pts = o.points ?? [[930, 1130, 1130, 1010, 170], [900, 1330, 1120, 1420, 185], [985, 890, 1140, 760, 140], [760, 1480, 900, 1720, 190], [560, 1560, 700, 1800, 175], [300, 1600, 400, 1820, 160], [1010, 1500, 1130, 1680, 180], [860, 760, 1040, 640, 120]], gets = o.gets ?? 1, hem = o.hem; let back = "", front = ""; const at = [];
  pts.forEach(([x, y, fx, fy, k], i) => { const ph = hash(seed + i) * 3, c = (t * (.8 + .3 * hash(seed + i + 9)) + ph) % 1.5, snatch = sm(0, .16, c) * (1 - sm(.3, .95, c)), g1 = i === gets && hem, r = u * (.86 + .14 * snatch), [tx, ty] = g1 ? hem : [x + 16 * Math.sin(t * 1.4 + ph), y + 12 * Math.cos(t * 1.1 + ph)], al = Math.atan2(ty - fy, tx - fx), reach = g1 ? 1 : .55, l = dist([fx, fy], [tx, ty]) * lerp(.25, 1, r) - (g1 ? .5 * k : 0), w = [fx + Math.cos(al) * l, fy + Math.sin(al) * l];
    const h = deadHand(g1 ? "grab" : "reach", { x: w[0], y: w[1], ang: al / D2R + (g1 ? 0 : 14 * Math.sin(t * 1.9 + ph)) - (i % 2 ? 8 : -8), side: i % 2 ? -1 : 1, k, t, seed: seed + i, close: g1 ? sm(0, .25, t - (o.getsAt ?? 0)) : snatch * .9, from: [fx, fy], dark: (o.dark ?? 0) + (k < 150 ? .22 : 0), light: o.light }); at[i] = h.at; if (g1) { back += h.back; front += h.front; } else back += h.back + h.front; });
  return { back, front, at };
}

// ---------- bodies ----------
const turnAt = (T, t) => { if (!T) return null; const u = (q) => T.u != null ? T.u : clamp((q - (T.at ?? 0)) / (T.dur ?? .9)), e = (v) => { const s = v * v * (3 - 2 * v); return s + .035 * Math.sin(Math.PI * v) * v * v; }, y = (q) => lerp(T.from, T.to, e(u(q))); return { yaw: y(t), v: T.u != null ? 0 : y(t) - y(t - .25), eyes: clamp(u(t + .14) * 2.2) }; };
export function dead(kind, pose = "sit", st = {}) {
  const g = ctx(kind, st), { S, k, t, seed, W, lod } = g, light = st.light, yaw = st.yaw ?? 0, sB = Math.sin(yaw * D2R), cB = Math.cos(yaw * D2R), rear = cB < -.25, wf = lerp(.74, 1, Math.abs(cB)), h = (n) => hash(seed * 5.3 + n), own = "dead" + seed;
  if (!["sit", "sitDown", "lean", "bow", "headTurn", "tilt", "stand"].includes(pose)) throw new Error(`ho-dead: no pose "${pose}"`);
  const raw = clamp(st.u ?? 1), su = pose === "stand" ? 0 : pose === "sitDown" ? raw * raw * (3 - 2 * raw) : 1, bu = pose === "bow" ? sm(0, 1, raw) : 0, lu = pose === "lean" ? clamp(st.closer ?? 1) : 0, dip = pose === "sitDown" ? Math.sin(Math.PI * raw) : 0, late = pose === "sitDown" ? Math.sin(Math.PI * clamp(raw * 1.05 - .05)) : 0;
  const br = Math.sin(t * TAU / 3.7 + (st.together ? 0 : seed * 1.7)), x = st.x ?? 540, y = (st.y ?? 900) + (pose === "stand" ? 2.65 * k : 0), U = ([a, b]) => [x + a * k, y + b * k];
  const sway = .03 * Math.sin(t * .8 + seed), Fl = 2.95, hy = lerp(-2.65, 0, su), head0 = [sB * (.5 * lu + 1.05 * bu + .3 * dip) + sway, hy + .2 * lu + 1.62 * bu + .1 * dip - .012 * br], sh = [sB * (.28 * lu + .62 * bu + .16 * dip) + sway * .6, hy + .92 + .1 * lu + .98 * bu - .02 * br], hip = lerp(-.45, 1.95, su);
  const xw = (v, fw = 0) => v * wf + sB * fw, cl = S.cloth().map(g.c), sl = (S.sleeve?.() ?? S.cloth()).map(g.c), [skin, skS] = skinOf().map(g.c), arm = S.armour?.().map(g.c), broad = arm ? 1.06 : kind === "lady" ? .88 : kind === "oarsman" ? 1.08 : .95;
  let fr = "", bk = "", hands = "", defs = "";
  // textile in the cloth's own frame
  const pid = lod === 2 ? uid("p") : null; if (pid) defs = `<defs>${patDef(pid + "b", S.pat, g.c(S.patC()))}<pattern id="${pid}" href="#${pid}b" patternTransform="translate(${R1(x)} ${R1(y + hy * k)}) scale(${R1(k)}) rotate(${R1(sB * 8)})"/></defs>`;
  const tex = (d, op = .55) => pid ? `<path d="${d}" fill="url(#${pid})" opacity="${op}"/>` : "";
  // ---- the lap / skirt: from a hanging robe to a wide mound, the hem floats after
  const kw = lerp(.62, 1.32, su), fl = .3 * late, wav = (i) => .035 * Math.sin(t * 1.15 + i * 1.7 + seed), kf = .42 * su;
  const L0 = [[-.46, hip - .15], [-lerp(.52, .98, su), lerp(1.1, 2.18, su)], [-kw - fl * .6 + wav(1), Fl - .34 - fl], [-kw - .04 - fl + wav(2), Fl - .02 - fl * .7], [-kw * .5, Fl + .05 + wav(3)], [0, Fl + .07], [kw * .5, Fl + .05 + wav(4)], [kw + .04 + fl + wav(5), Fl - .02 - fl * .7], [kw + fl * .6 + wav(6), Fl - .34 - fl], [lerp(.52, .98, su), lerp(1.1, 2.18, su)], [.46, hip - .15]].map(([a, b], i) => U([xw(a, i > 1 && i < 9 ? kf : kf * .5) + sway * (1 - su), b]));
  const lapC = arm ? sl : cl, dL = curve(L0, [3, 7]); fr += form(g, dL, lapC[0], U([0, 2]));
  if (lod) { const id = uid("l"); let s = tex(dL); s += fill(curve([L0[2], L0[3], L0[5], L0[7], L0[8], U([xw(kw * .5, kf), Fl - .28]), U([xw(0, kf), Fl - .2]), U([xw(-kw * .55, kf), Fl - .26])]), lapC[1], .8) + fill(curve([[-.5, hip + .1], [.5, hip + .1], [.42, hip + .5], [0, hip + .62], [-.42, hip + .5]].map(([a, b]) => U([xw(a, kf * .5), b]))), lapC[1], .7); let d = ""; for (const v of [-.72, -.36, .05, .4, .76]) d += open([U([xw(v * .55, kf * .6), hip + .28]), U([xw(v * lerp(.5, .95, su), kf), lerp(hip, Fl, .6)]), U([xw(v * kw, kf) + wav(v * 9), Fl - .05])]); s += line(d, W * .55); if (lod === 2) s += line(open([U([xw(-kw * .85, kf), Fl - .42]), U([xw(-kw * .45, kf), Fl - .52]), U([xw(-.12, kf), Fl - .4])]) + open([U([xw(.15, kf), Fl - .44]), U([xw(kw * .5, kf), Fl - .53]), U([xw(kw * .86, kf), Fl - .4])]), W * .6, lapC[2], .8); fr += `<clipPath id="${id}"><path d="${dL}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }
  // ---- arms: where they rest, how they float
  const armAt = (sd) => { const far = sd * sB > .35, S0 = [sh[0] + xw(sd * .7 * broad), sh[1] + .1], o = st[sd > 0 ? "armL" : "armR"], hang = [sh[0] + xw(sd * .82) + .05 * Math.sin(t * .9 + sd + seed), sh[1] + 1.28], rest = [xw(sd * .3, .5) + sway, 2.12 + .02 * br], floor = [xw(sd * .62, .95), Fl - .22];
    let w = mid(hang, rest, su); w = mid(w, floor, bu); w[1] -= .18 * late; w[0] += sd * .16 * late; if (o?.to) w = mid(w, [(o.to[0] - x) / k, (o.to[1] - y) / k], o.u ?? 1); const el = o?.to ? [lerp(S0[0], w[0], .5) + sd * .22, lerp(S0[1], w[1], .5) + .25] : mid([S0[0] + sd * .2 * wf + sd * .05 * Math.sin(t * .7 + seed), lerp(S0[1], w[1], .52) + .12], [S0[0] + sd * .42, lerp(S0[1], w[1], .45)], Math.max(bu, late * .6)); return { sd, far, S0, el, w, pose: o?.hand ?? (bu > .5 ? "reach" : "rest"), close: o?.close }; };
  const drawArm = (A) => { const { sd, S0, el, w } = A, Sp = U(S0), Ep = U(el), Wp = U(w), an = Math.atan2(Wp[1] - Ep[1], Wp[0] - Ep[0]) / D2R; let s = ""; const wd = arm || S.bare ? .3 : .42;
    const dr = .1 * Math.sin(t * .95 + seed + sd), bag = arm || S.bare ? 0 : kind === "lady" ? .85 : .58, sk = sl;
    const hp = deadHand(A.pose, { x: Wp[0], y: Wp[1], ang: bu > .3 ? 90 - sd * 40 : lerp(an, 90 + sd * 25, .5), side: -sd, k: k * .82, lod, t, seed, close: A.close ?? .3, sleeve: false, dark: st.dark, tone: .3, light, owner: own + (sd > 0 ? ".L" : ".R"), arm: true });
    let H = lod ? hp.back + hp.front : both(oval(Wp, .17 * k, .13 * k, an, 2), W, skin);
    const Sq = mid(Sp, U(sh), .3), tb = (q) => tube([Sq, mid(Sp, Ep, .5), Ep, mid(Ep, Wp, .55), mid(Ep, Wp, .95)], [wd * .62, wd * 1.02, wd * 1.1, wd * .95, wd * (bag ? 1 : .75)].map((v) => v * k * q), 0);
    if (bag) { const f1 = current(t), dv = (l) => { const p = rot([l * bag * k, 0], lerp(90, f1, .3 + .14 * Math.sin(t * .6 + seed + sd)) + sd * -18 + dr * 60 * sd * -1); return [Wp[0] + p[0] + sd * .1 * k, Wp[1] + p[1]]; }, bagD = (q) => curve([mid(Ep, Wp, .98), [Wp[0] + sd * .02 * k, Wp[1] - .2 * k], [lerp(Wp[0], dv(q)[0], .5) + sd * .3 * k, lerp(Wp[1], dv(q)[1], .5)], [dv(q)[0] + sd * .24 * k, dv(q)[1]], dv(q * 1.04), [dv(q)[0] - sd * .02 * k + (Ep[0] - Wp[0]) * .5, lerp(dv(q)[1], Ep[1], .3)], Ep]);
      if (kind === "lady" && lod) S.layers().slice(0, lod === 2 ? 3 : 1).forEach((c, i) => { s += both(bagD(1.24 - .08 * i), W * .6, g.c(c)); }); const d = tb(1) + bagD(1); s += form(g, d, sk[0], Wp) + tex(d) + fill(curve([mid(Ep, Wp, .9), dv(.55), dv(.97), mid(dv(.8), Ep, .3), mid(Ep, Wp, .3)]), sk[1], .75); if (lod) s += line(open([mid(Ep, Wp, .2), mid(Ep, dv(.7), .55), dv(.8)]) + open([mid(Sp, Ep, .75), Ep, mid(Ep, Wp, .5)]), W * .5); }
    else { const c = S.bare ? [skin, skS] : sk, d = tb(S.bare ? .82 : 1); s += form(g, d, c[0], Ep) + (S.bare ? "" : tex(d)) + (lod ? fill(tube([mid(Sp, Ep, .2), Ep, mid(Ep, Wp, .9)].map((p) => [p[0] - .06 * k * sd, p[1] + .08 * k]), [.05 * k, .13 * k, .06 * k]), c[1], .75) : ""); if (arm && lod) s += both(tube([mid(Ep, Wp, .25), mid(Ep, Wp, .92)], [.3 * k, .25 * k], 0), W * .7, arm[1]) + line(open([mid(Ep, Wp, .45), mid(Ep, Wp, .46)]), .22 * k, arm[2], .5) + line(open([mid(Ep, Wp, .72), mid(Ep, Wp, .73)]), .2 * k, arm[2], .5); }
    if (arm) { const q = (a, b) => U([S0[0] + a * wf * sd, S0[1] + b]), sw = .05 * Math.sin(t * .8 + seed + sd), pl = (i) => curve([q(-.2 + .02 * i, -.2 + .27 * i), q(.3 + .05 * i + sw * i, -.16 + .27 * i), q(.38 + .05 * i + sw * (i + 1), .15 + .27 * i), q(-.22 + .02 * i, .12 + .27 * i)], [0, 1, 2, 3]); for (let i = 2; i >= 0; i--) s += (i === 0 ? form(g, pl(i), arm[0], Sp) : both(pl(i), W * .8, i % 2 ? arm[1] : arm[0])) + (lod ? line(open([q(-.15 + .02 * i, .05 + .27 * i), q(.32 + .05 * i + sw * i, .08 + .27 * i)]), .085 * k, arm[2], .9, ` stroke-dasharray="${R1(.03 * k)} ${R1(.085 * k)}" style="stroke-linecap:butt"`) : "");
      if (kind === "warrior" && sd > 0 && lod) { const p = U([S0[0] + .1 * sd, S0[1] + .05]), v = rot([k * .95, 0], -62 + 2 * Math.sin(t + seed)), e = [p[0] + v[0] * sd, p[1] + v[1]], m = mid(p, e, .72); s += line(open([p, e]), W * 1.6) + line(open([p, e]), W * .8, g.c(M.reed)) + both(poly([m, [m[0] + .09 * k, m[1] - .07 * k], [e[0] + .08 * k, e[1] - .02 * k], e, [e[0] - .07 * k, e[1] + .06 * k], [m[0] - .06 * k, m[1] + .02 * k]]), W * .5, g.c(f(M.cloth, .3))); } }
    logArm({ owner: own + (sd > 0 ? ".L" : ".R"), shoulder: Sp, elbow: Ep, wrist: Wp, k: 1, headH: k, headW: .68 * k, handLen: .75 * k, sleeveW: wd * k, cuff: Wp, glove: Wp, side: Math.abs(sB) > .6, creature: true, under: A.far });
    A.grip = hp.at.grip; A.wp = Wp; A.sp = Sp; return bag ? H + s : s + H; };   // a wide sleeve falls over the wrist
  const arms = [armAt(-1), armAt(1)], farA = arms.filter((A) => A.far), nearA = arms.filter((A) => !A.far);
  for (const A of farA) fr += drawArm(A);
  // ---- trunk
  const wa = (a, b) => U([sh[0] + xw(a), sh[1] + b]), hx = (a, b) => U([xw(a, kf * .5), b]), dT = curve([wa(-.17, -.26), wa(-.45 * broad, -.13), wa(-.8 * broad, .06), wa(-.72 * broad, .5), hx(-.56, hip - .15), hx(-.52, hip + .18), hx(.52, hip + .18), hx(.56, hip - .15), wa(.72 * broad, .5), wa(.8 * broad, .06), wa(.45 * broad, -.13), wa(.17, -.26)], [5, 6]);
  const cen = sB * .3, cx = (a, b) => wa(a + cen / wf, b), body = S.bare ? skin : arm ? arm[0] : cl[0]; fr += form(g, dT, body, U(sh));
  if (lod) { const id = uid("t"), bot = (hip - sh[1]) ; let s = arm || S.bare ? "" : tex(dT); s += fill(curve([wa(-.85, .1), wa(-.42, .25), wa(-.38, bot * .8), hx(-.6, hip + .3), wa(-.95, bot)]), S.bare ? skS : arm ? arm[1] : cl[1], .75);
    if (arm) { const n = 5; for (let i = 0; i < n; i++) { const b = lerp(.16, bot + .1, i / (n - 1)); s += line(open([wa(-.85, b - .06), wa(cen, b + .05), wa(.85, b - .06)]), W * .7) + line(open([wa(-.8, b + .05), wa(cen, b + .16), wa(.8, b + .05)]), .1 * k, arm[2], .85, ` stroke-dasharray="${R1(.032 * k)} ${R1((i % 2 ? .1 : .07) * k)}" style="stroke-linecap:butt"`); } if (lod === 2 && !rear) s += line(open([cx(-.36, -.2), cx(-.33, .12), cx(0, .2), cx(.33, .12), cx(.36, -.2)]), W * 1.6, g.c(M.goldD)); }
    else if (S.bare) { let d = ""; for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) d += open([cx(sd * .08, .34 + i * .14), cx(sd * .26, .32 + i * .15), cx(sd * .42, .42 + i * .15)]); if (!rear) s += line(d + open([cx(-.4, .06), cx(-.12, .14), cx(0, .1), cx(.12, .14), cx(.4, .06)]), W * .5, g.c(mix(M.dskinS, M.plumD, .4))); }
    fr += `<clipPath id="${id}"><path d="${dT}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }
  if (S.bare) for (const sd of [-1, 1]) { const v = curve([wa(sd * .3, -.2), wa(sd * .84, -.02), wa(sd * .8, .6), hx(sd * .62, hip + .1), hx(sd * .3 + cen * .4, hip + .1), cx(sd * .34, .5)], [0, 3, 4]); fr += both(v, W * .8, cl[0]) + tex(v, .8); }
  // neck and collar
  const HK = k * (1 + .09 * lu * Math.max(0, cB) + .07 * bu * Math.max(0, cB)), hp = U(head0), nb = wa(cen * .5, -.05);
  const tn = turnAt(st.turn, t), hd = st.head ?? {}, tilt = st.tilt ?? 0; let HY = hd.yaw ?? tn?.yaw ?? yaw, hpit = hd.pitch ?? (12 * dip - 14 * lu + 52 * bu), hr = (hd.roll ?? 0) + tilt + 1.6 * Math.sin(t * .6 + seed) - sB * 5 * bu;
  if (st.lookAt && hd.yaw == null && !tn) { const dx = st.lookAt[0] - hp[0], dy = st.lookAt[1] - hp[1]; HY = clamp(Math.atan2(dx, k * 2.4) / D2R, -62, 62); hpit = hd.pitch ?? clamp(Math.atan2(dy, Math.hypot(dx, k * 3)) / D2R * .75, -20, 34); }
  if (bu < .6 || rear) { const nk = tube([mid(hp, nb, .22), mid(hp, nb, .65), [nb[0], nb[1] + .06 * k]], [.32 * k, .29 * k, .42 * k], 0); fr += both(nk, W * .8, skS); if (lod === 2 && !rear) fr += line(open([mid(hp, nb, .55), [nb[0] - .05 * k, nb[1]]].map((p) => [p[0] - .06 * k, p[1]])) + open([mid(hp, nb, .55), nb].map((p) => [p[0] + .07 * k, p[1]])), W * .5, g.c(mix(M.dskinS, M.plumD, .5))); }
  const cols = (S.layers?.() ?? (arm ? [f(M.cloth, .3)] : [])).slice(0, lod === 2 ? 4 : 2).map(g.c);
  if (!rear && !S.bare) { cols.concat(arm ? [] : [cl[0]]).forEach((c, i) => { const e = .055 * i, b = arm ? .22 : .95 + .02 * i, v = (sd) => curve([cx(sd * (.12 + e), -.33 + e * .3), cx(sd * (.24 + e), -.24 + e * .4), cx(sd * (.17 + e) * .8, .12), cx(-sd * .1, b), cx(-sd * .16, b), cx(sd * .03, .2 + e * 1.6), cx(sd * (.1 + e * .7), -.08)], [3, 4]); fr += both(v(1), W * .55, c) + both(v(-1), W * .55, c); }); }
  else if (!S.bare) fr += both(curve([wa(-.26, -.3), wa(0, -.2), wa(.26, -.3), wa(.3, -.18), wa(0, -.04), wa(-.3, -.18)]), W * .7, kind === "lady" ? cols[0] : cl[1]);
  if (!S.bare && lod && bu < .5) { const by = hip - .2, bc = arm ? g.c(f(M.cordD, .3)) : kind === "lady" ? g.c(f(M.silkD, .35)) : cl[1]; fr += both(curve([hx(-.57, by - .09), hx(0, by - .02), hx(.57, by - .09), hx(.57, by + .07), hx(0, by + .14), hx(-.57, by + .07)], [0, 2, 3, 5]), W * .7, bc); if (arm && lod === 2) { let d = ""; for (const j of [0, 1]) d += lock(hx(cen + .05 * j, by + .04), 90, .75 * k, .08 * k, t, seed + 80 + j, { turn: .5 }); fr += both(d, W * .6, g.c(f(M.cord, .3))); } }
  if (S.bare && lod) fr += line(open([hx(-.56, hip - .1), hx(0, hip), hx(.56, hip - .1)]), .12 * k) + line(open([hx(-.56, hip - .1), hx(0, hip), hx(.56, hip - .1)]), .12 * k - W * 1.6, g.c(f(M.rope, .3)), 1);
  if (lod === 2 && !rear && h(33) > .35) { const p = wa(-.45, .22), r = .07 * k; fr += both(curve([[-1, .2], [-.7, -.7], [0, -1], [.7, -.7], [1, .2], [.3, .8], [-.3, .8]].map(([a, b]) => [p[0] + a * r, p[1] + b * r])), W * .5, g.c(M.barnacle)) + line([-.5, 0, .5].map((v) => `M${R1(p[0] + v * .2 * r)} ${R1(p[1] + .7 * r)}L${R1(p[0] + v * 1.2 * r)} ${R1(p[1] - .6 * r)}`).join(""), W * .35, g.c(M.barnacleD)); }   // a scallop
  if (lod === 2 && !rear) { const sd = h(41) < .5 ? -1 : 1, p = wa(sd * .56, -.1), L = lock(p, 90 + sd * 10, 1.15 * k, .12 * k, t, seed + 91, { spine: 1, n: 9, ruf: .34, turn: .1, amp: 14 }); fr += both(L.d, W * .55, g.c(mix(M.weed, M.weedD, .75))) + line(L.spine, W * .35, g.c(mix(M.weedL, M.weed, .5)), .7);
    let b = "", b2 = ""; for (let i = 0; i < 6; i++) { const q = wa(-sd * (.36 + .3 * h(i + 50)), .02 + .42 * h(i + 60) * h(i + 61)), r = k * (.022 + .022 * h(i + 70)); b += oval(q, r, r * .85, 0, i, 6, .3); b2 += oval([q[0], q[1] - r * .1], r * .42, r * .32, 0, i, 5); } fr += both(b, W * .4, g.c(M.barnacle)) + fill(b2, g.c(mix(M.barnacleD, E.deep, .45)));
    if (S.bare || kind === "servant") { let d = ""; for (let i = 0; i < 6; i++) { d += open([wa(-sd * (.78 - i * .13), -.02 - .03 * i), wa(-sd * (.62 - i * .12), .5), wa(-sd * (.3 - i * .12), 1.0 + .06 * Math.sin(t + i))]); if (i) d += open([wa(-sd * .8, .1 + i * .15), wa(-sd * .45, .1 + i * .17), wa(-sd * (.02 + i * .02), i * .16)]); } fr += line(d, W * .3, g.c(M.net), .75); } }
  for (const A of nearA) hands += drawArm(A);
  const H = deadHead(kind, { t, seed, cry: st.cry, dark: st.dark, light, lod, open: .22 + .08 * lu, ...hd, look: hd.look ?? (tn ? [clamp((st.turn.to - tn.yaw) / 40, -1, 1) * tn.eyes, 0] : lu ? [0, -.25] : [0, 0]), lookAt: hd.lookAt ?? st.lookAt, x: hp[0], y: hp[1], k: HK, yaw: HY, pitch: hpit, roll: hr, yawV: tn?.v ?? 0, owner: own, neckBase: bu > .3 ? undefined : nb, neckTop: bu > .3 ? undefined : mid(hp, nb, .4) });
  const at = { ...H.at, neck: nb, shoulderL: arms[1].sp, shoulderR: arms[0].sp, wristL: arms[1].wp, wristR: arms[0].wp, gripL: arms[1].grip, gripR: arms[0].grip, floor: U([0, Fl]) };
  // seen from behind the hair lies over the back; bowing, the head is in front of the hands' sleeves
  const gg = (r) => { for (const q of ["back", "front", "hands"]) r[q] = G(r[q]); return r; };
  return gg({ back: rear ? "" : H.back, front: defs + (rear ? fr + H.back + H.front : fr + (bu > .25 ? "" : hands) + H.front), hands: bu > .25 && !rear ? "" + hands : "", at, ...(rear ? { front: defs + fr + hands + H.back + H.front, hands: "" } : {}) });
}

// ---------- far ones: a shape in the fog, two eyes ----------
function far(kind, st) {   // st.real: a real head (lod 1) on the light body
  const { x, y, k, t = 0, seed = 1, yaw = 0, sit = 1, bow = 0, roll = 0, eyes = 1, real } = st, g = ctx(kind, { ...st, lod: 0 }), S = g.S, W = Math.max(2.2, inkW(k) * .8), cl = (S.armour?.() ?? S.cloth()).map(g.c), hy = lerp(-2.65, 0, sit) + 1.6 * bow, X = (a, b) => [x + a * k, y + b * k], w = sm(0, 1, sit), sw = .03 * Math.sin(t * .8 + seed), a = Math.abs(yaw), F = Math.sign(yaw) || 1, rear = a > 105, [skin, skS] = skinOf().map(g.c), br = .012 * Math.sin(t * TAU / 3.7 + seed);
  const Sy = hy + .85 - .6 * bow + br, hip = lerp(-.45, 1.95, sit), body = curve([X(-.2 + sw, Sy - .2), X(-.82 + sw, Sy + .1), X(-lerp(.62, .98, w), lerp(.8, 1.9, w)), X(-lerp(.62, 1.35, w), 2.95), X(lerp(.62, 1.35, w), 2.95), X(lerp(.62, .98, w), lerp(.8, 1.9, w)), X(.82 + sw, Sy + .1), X(.2 + sw, Sy - .2)], [3, 4]);
  let s = form(g, body, cl[0], [x, y], W, !!real), hr = ""; const hx = x + sw * k, hh = y + hy * k;
  if (k > 40) { s += fill(curve([X(-lerp(.5, .86, w), hip + .08), X(0, hip + .3), X(lerp(.5, .86, w), hip + .08), X(lerp(.6, 1.28, w), 2.9), X(-lerp(.6, 1.28, w), 2.9)], [3, 4]), g.c(mix((S.sleeve ?? S.cloth)()[1], E.deep, .1)), .8) + line(open([X(-.52 + sw, Sy + .35), X(-.62, hip - .15), X(-.18, hip + .12)]) + open([X(.52 + sw, Sy + .35), X(.62, hip - .15), X(.18, hip + .12)]) + (rear ? "" : open([X(-.2 + sw, Sy - .14), X(.1, Sy + .5)]) + open([X(.2 + sw, Sy - .14), X(-.06, Sy + .32)])), W * .6);
    if (S.armour) s += line([.22, .48, .74].map((b) => open([X(-.62 + sw, Sy + b), X(0, Sy + b + .09), X(.62 + sw, Sy + b)])).join(""), .06 * k, cl[2], .8, ` stroke-dasharray="${R1(.04 * k)} ${R1(.08 * k)}" style="stroke-linecap:butt"`);
    if (!rear && sit > .6 && !bow) s += both(oval(X(-.1, hip + .2), .2 * k, .085 * k, 16, seed, 7, .2) + oval(X(.12, hip + .2), .2 * k, .085 * k, -16, seed + 1, 7, .2), W * .5, skS); }
  if (real) { const H = deadHead(kind, { ...real, x: hx, y: hh, k, t, seed, yaw, dark: st.dark, light: st.light, lod: 1, cry: st.cry, owner: "dead" + seed, neckBase: X(sw, Sy + .02), neckTop: [hx, hh + .34 * k] }), nk = both(tube([[hx, hh + .3 * k], X(sw, Sy + .02)], [.3 * k, .36 * k], 0), W, skS); return { back: "", front: G(s + nk) + H.back + H.front, hands: "", at: H.at }; }
  for (let i = 0; i < 5; i++) hr += lock([hx + (i - 2) * .14 * k, hh - .25 * k], -90 + (i - 2) * 30, k * (kind === "lady" ? 1.3 : kind === "old" ? .5 : .8), (kind === "old" ? .1 : .24) * k, t, seed * 3 + i, { n: 3, ph: i * .3 + seed, cur: current(t) + (i - 2) * 18, amp: 16 });
  s += both(hr + (kind === "old" ? "" : oval([hx, hh - .06 * k], .39 * k, .46 * k, roll, 2, 8, .05)), W, g.c(S.hair()));
  if (a < 115) { const sx = Math.sin(yaw * D2R) * .17, tp = (p) => { const q = rot(p, roll); return [hx + q[0] * k, hh + q[1] * k]; }; s += fill(curve([[-.27, -.14], [-.15, kind === "old" ? -.46 : -.31], [.15, kind === "old" ? -.46 : -.31], [.27, -.14], [.25, .1], [.12, .47], [-.12, .47], [-.25, .1]].map((p) => tp([p[0] * lerp(1, .75, a / 90) + sx, p[1]]))), skin); let e1 = "", e2 = ""; const e = (dx, dy, rx, ry) => oval(tp([dx * Math.cos(yaw * D2R) + sx * 1.35, dy]), rx * k, ry * k, roll, 2, 5); for (const sd of [-1, 1]) if (a < 50 || sd !== F) { e1 += e(sd * .13, -.01, .1, .1); if (eyes > .1) e2 += e(sd * .13, -.02, .05, .036 * eyes); } s += fill(e1 + e(0, .29, .055, .085), g.c(mix(M.plumD, E.deep, .7))) + fill(e2, g.eye(E.cloudEye)); }
  return { back: "", front: G(s), hands: "", at: { head: { x: hx, y: hh, k } } };
}

// ---------- crowds ----------
const V = HP.VIEWS, KX = ["lady", "helmet", "old", "warrior", "servant", "oarsman"];
const spread = (n, x0, x1, y, k, seed, gapAt, gap = 0) => Array.from({ length: n }, (_, i) => { let x = lerp(x0, x1, (i + .5) / n) + (hash(seed + i * 2.3) - .5) * k * .5; if (gap && Math.abs(x - gapAt) < gap) x = gapAt + (x < gapAt ? -gap : gap); return [x, y + (hash(seed + i * 3.9) - .5) * k * .4, k * (.92 + .18 * hash(seed + i * 5.1))]; });
const LIST = {
  rows: () => { const r = V.HALL.rows; return [...spread(11, -20, 1100, r[0][1], r[0][2], 11), ...spread(8, -30, 1110, r[1][1], r[1][2], 23), ...spread(6, 0, 1080, r[2][1], r[2][2], 35, 540, 70)]; },
  ring: () => [[95, 690, 98, 34], [255, 640, 92, 26], [395, 610, 88, 14], [690, 605, 88, -14], [835, 640, 94, -26], [990, 695, 98, -34], [150, 905, 142, 40], [950, 890, 145, -42], [45, 1210, 178, 62], [1040, 1190, 182, -64], [205, 1500, 190, 142], [905, 1510, 190, -146]],
  bow: () => [...spread(6, -20, 1100, 470, 84, 71), ...spread(5, -40, 1120, 590, 108, 83), [40, 760, 142, 22], [225, 735, 132, 14], [800, 730, 134, -14], [990, 760, 144, -24], [40, 1090, 180, 40], [1050, 1060, 178, -42]],
  hush: () => [...spread(10, -20, 1100, 575, 74, 41), ...spread(8, -40, 1120, 715, 98, 53), ...spread(6, -30, 1110, 880, 132, 67, 470, 190)],
  stone: () => [...spread(6, -10, 1090, 545, 104, 91), [120, 735, 158, 0, "warrior"], [330, 690, 150, 0, "old"], [560, 665, 146, 0, "lady"], [770, 695, 152, 0, "servant"], [975, 730, 160, 0, "helmet"], [35, 905, 198, 0, "lady"], [1050, 900, 204, 0, "oarsman"]],
  ear: () => [[690, 560, 66], [800, 545, 64], [905, 560, 68], [1010, 548, 66], [715, 690, 92, 0, "warrior"], [850, 665, 96, 0, "old"], [985, 690, 100, 0, "helmet"], [1065, 820, 122, 0, "lady"], [925, 830, 116, 0, "servant"]],
};
export function court(kind, st = {}) {
  if (!LIST[kind]) throw new Error(`ho-dead: no court "${kind}" (have ${Object.keys(LIST).join(", ")})`);
  const t = st.t ?? 0, sd = st.seed ?? 1, list = st.list ?? LIST[kind](), n = list.length, at = []; let back = "", front = "";
  const kindOf = (i, p) => p[4] ?? KX[(i * 5 + Math.floor(hash(sd + i * 1.7) * 3)) % 6], ord = list.map((p, i) => i).sort((a, b) => list[a][1] - list[b][1]);
  const ws = list.map((p) => Math.abs(p[0] - 540) / 540);
  for (const i of ord) {
    const p = list[i], [x, y, k] = p, who = kindOf(i, p), seed = sd * 100 + i, dark = clamp((st.dark ?? 0) + clamp((120 - k) / 190, 0, .42)), b0 = { x, y, k, t, seed, dark, cry: st.cry ?? .3, light: st.light }; let F;
    if (kind === "rows") { const at0 = (st.start ?? 0) + ws[i] * .35 + hash(seed) * .16 + (k > 80 ? 0 : k > 60 ? .1 : .2), u = st.u != null ? clamp(st.u * 1.5 - ws[i] * .3 - hash(seed) * .2) : clamp((t - at0) / 1.1), yaw = (540 - x) * .035; F = k < 78 ? far(who, { ...b0, yaw, sit: u * u * (3 - 2 * u), eyes: 1, real: k > 58 ? { look: [(540 - x) / 900, .3], pitch: 10 * Math.sin(Math.PI * u) } : null }) : dead(who, "sitDown", { ...b0, yaw, u, lod: 1, lookAt: undefined, head: { look: [(540 - x) / 900, .3] } }); }
    else if (kind === "ring") { const step = Math.floor(t / .8 + hash(seed)), fr = t / .8 + hash(seed) - step, cl = st.closer ?? clamp((step - 1 + sm(0, .35, fr)) * .12 + .1), tu = sm(0, 1, clamp((st.turn ?? 0) * 1.4 - hash(seed) * .4)), yb = p[3] ?? 0, near = k > 135, yaw = near && tu ? lerp(yb, yb > 0 ? yb - 70 * (i % 2 ? 1 : .8) : yb + 70 * (i % 2 ? 1 : .8), tu) : yb; F = dead(who, "lean", { ...b0, yaw: yb, closer: cl, head: { yaw, roll: (hash(seed + 5) - .5) * 14, look: near && tu > .2 ? [Math.sign(yaw - yb) * .5, 0] : [Math.sign(540 - x) * .4, .1] } }); }
    else if (kind === "bow") { const row = k < 95 ? 3 : k < 120 ? 2 : k < 160 ? 1 : 0, a0 = (st.start ?? 0) + row * .28 + ws[i] * .12 + hash(seed) * .1, u = st.u != null ? clamp(st.u * 1.9 - row * .28 - hash(seed) * .1) : clamp((t - a0) / 1.15), yaw = p[3] ?? (540 - x) * .03; F = k < 96 ? far(who, { ...b0, yaw, bow: sm(0, 1, u), real: { pitch: 46 * sm(0, 1, u), cry: .6 } }) : dead(who, "bow", { ...b0, yaw, u, lod: k > 140 ? 2 : 1, cry: st.cry ?? .6 }); }
    else if (kind === "hush") { const o = Math.floor(hash(seed + 3) * n), a0 = st.starts?.[i] ?? (st.start ?? .2) + i * (st.every ?? .09) * 1 + hash(seed + 3) * .25, s = x < 540 ? 1 : -1, from = s * (105 + 60 * hash(seed + 8)), to = clamp((470 - x) * .05, -30, 30), lt = st.light ?? { kind: "lamp", from: V.HUSH.B.lantern }; F = k < 122 ? (() => { const T = turnAt({ from, to, at: a0, dur: .75 }, t); return far(who, { ...b0, light: lt, dark: clamp(.3 + (st.dark ?? 0) + (150 - k) / 260, 0, .72), yaw: T.yaw, real: { wide: 1.15, open: .3, yawV: T.v, look: [clamp((to - T.yaw) / 40, -1, 1) * T.eyes, 0] } }); })() : dead(who, "headTurn", { ...b0, light: lt, dark: clamp(.3 + (st.dark ?? 0) + (150 - k) / 260, 0, .72), yaw: s * 128, turn: { from, to, at: a0, dur: .75 }, lod: 1, cry: 0, head: { wide: 1.15, open: .3 } }); }
    else { const la = st.lookAt ?? (kind === "stone" ? [550, 1010] : [735, 1130]), tl = (hash(seed + 6) < .5 ? -1 : 1) * (10 + 15 * hash(seed + 7)); F = k < 112 ? far(who, { ...b0, roll: tl, yaw: clamp((la[0] - x) * .05, -26, 26), real: k > 70 ? { roll: tl + 2 * Math.sin(t * .5 + seed), lookAt: la, pitch: 14 } : null }) : dead(who, "tilt", { ...b0, y: y + .035 * k * Math.sin(t * TAU / 3.7), yaw: clamp((la[0] - x) * .05, -26, 26), lookAt: la, tilt: tl + 2 * Math.sin(t * .5 + seed), together: 1, lod: k > 125 ? 2 : 1, cry: st.cry ?? .5 }); }
    at[i] = { ...F.at, kind: who }; const s = `<g>${F.back}${F.front}${F.hands}</g>`; if (kind === "ring" && y > 1400) front += s; else back += s;
  }
  return { back, front, at };
}

// THE LUSCA (Bahamas; legend/lusca DESIGN.md 1 + 6; Opus 5.6, 21 Dec 2026): a crowd of octopus arms far too long, each ending in a pale human hand, and one
// eye. One rig, drawn many times: a ringed ribbon arm on a smooth spline + a hand that is a small 3D skeleton (palm, thumb, four fingers), so any two hand states
// blend and no finger ever crosses. Deterministic (hashes, t). Colours only from LU.M / LU.E: call LU.resetIds() and LU.mood(...) first. Slice builders use ONLY this header.
// Proof + sheets: cast/lusca-proof.mjs; gate board: storyboards/series/legend/lusca/proof/lusca-moves.mjs.
//
//   import * as K from ".../folklore/cast/lusca.mjs";
//   const G = K.edgeGrip(t, { point: [x, y], normal: [0, -1], k: 160, t0: 0.4, seed: 7 });     // EVERY call returns { back, front, svg, pts }
//   svg += set + G.back + theThingItHolds + G.front;                                          // two layers: back behind the held thing, front over it. Nothing held: G.svg
//
// UNITS  k = px per hh (25.5 cm) AT THE HAND; hand 1.13 hh long (k 170 = 195 px), arm 1.6 hh wide at the root (thinner when the arm is short), 0.3 at the wrist. Points = screen px,
//   angles = screen deg (0 = right, -90 = up, 90 = down), t and all times = seconds of the shot. A target / line / root may be a value or a function of t.
//   pts = { wrist, palm, tips [index, middle, ring, little], thumb, knuckles, target, dir, line (the arm, root -> wrist) }: hang bubbles, drops, rings on these.
// COMMON OPTIONS (every call)
//   root [x, y] (where the arm comes from: inside the hole, or outside the frame), rootDir (deg it leaves the root), via [[x, y], ...] (bends it must pass), bow (-0.12..0.12 S-curve),
//   k, seed (fixes phases, side of the suckers, handedness: keep it per arm for the whole shot), owner (log name, "lusca.<x>"), side 1 | -1 (handedness; the grips choose it: thumb up),
//   trace "none" | "ring" | "cuff" | "rope" | "barnacles" (the leftover: fixed per arm for the whole film), strip (deg: +-62 = suckers on one side, 0 = facing us), sway (hh, 0.3),
//   detail "full" (k >= 60) | "simple" (k 25-60) | "flat" (k < 25: silhouette): set "simple" on arms behind others to save weight, dark 0..1 + darkTo (colour; depth, or water: dark 0.25, darkTo M.waterMid), lit 0..1 (lantern), rootDark 0..1 + rootLen px (120: one smooth gradient, the root is lost in the black), silent (no log).
//   path [[x, y, width px], ...] = the arm's whole way, hole -> wrist, each point with its width (instead of root / via / bow; the last point is the wrist: it follows the grip); it lies on the ground: shadow true | false
//   WEIGHT full arm + hand 22 KB, simple 11, flat 3; crowd 260 KB, forest 223, walls 186, eye 91 (walls + eye under 300), holeShadow 12.
//
// ONE ARM   K.lusca({ root, target, state, dir, ...common })   the PALM lands on target, from any side; dir = the way the fingers point (default: from the root toward the target).
//   target as a function of t: the arm's body leads, the hand comes last, the body swings past and settles. life 0..1 = drift of the hand (1; 0 = locked).
//   state = a name, or [a, b, u] = blend: reach (open, fingers rippling, T 2.4 s) | open (palm to us, spread) | fist | rope (closed, palm view) | over (closed, back of the hand to us) | ankle | flat (pressed
//   on a wall, wrist bent back 60) | edge (over an edge, seen from inside the boat) | edgeOut (the same from outside) | feel (back of the hand, fingertips down).
//   curl 0..1 (or 4 numbers) closes the fingers a little more; tips [[x, y] x 4] = the fingertips stand on these points (use with "feel").
//   K.arm(points, { k, ... }) = the arm alone (string); K.hand(state, wrist, dir, { k, side }) = the hand alone (a cut-off hand: only with the wrist hidden).
//
// MANY   K.crowd(13, seed, null, t, o)   13 = all 17 arms (fewer drops the far ones); frame 0 (shots 1): hands rise out of the hole, back to front; draw it over the water + sand, before the surface. o: tip (the boy's fingertips, [560, 1040]; may be a function),
//     heroK 172 (the nearest hand; right behind it k 138 + 130), gap (px between his fingertips and the hero's: default 96 -> 26 over 1.8 s; a number or t => px), hole { cx, cy, rx, ry } (default 540, 1660, 440, 105: the arms are
//     clipped at its front lip), hero false, rise 0..1. targets = your own list, far -> near: { p: palm [x, y], k, r: root -1..1 across the hole, dir, state, dark, trace, side, bow }. pts[i].hero marks the nearest.
//   K.forest(line, t, { k 112, n 8, times, from 2050, over 0.5 })   shot 13: palms flat on the hull, `over` hh above its lower edge, locked there while the arms flex; line = the hull's lower edge as points; draw AFTER the hull. times[i] = when hand i lands.
//   K.rim(line, times, t, { k, view, at, ks, leave, traces, seed })   shots 16-19: one hand per entry of times, landing at that second; line = the top of the gunwale; at[i] = 0..1 along it.
//     roots[i] = [x, y] or { root, rootDir, via } or { path: [[x, y, w], ...] }: where hand i's arm starts, INSIDE the dark hole (it fades into M.hole); null = straight down and out of the frame. Beside the hole always give it.
//     view "in" = we see the inside of that edge (the far gunwale: arms behind the wood); "out" = the near gunwale (arms in front of the hull). leave[i] = lets go and sinks.
//   K.walls(t, { light, lit, reach, n 12, far 6, keep 235, clear })   shots 22-23: back = 6 far purple arms round the eye, front = 12 near arms from the frame's sides (12 and 6 are also the most); clear { at, w } = the eye no hand covers (default = K.eye's; null = none); the hands point at light ([x, y] or t => ...) and stay `keep` px off it;
//     lit 0..1 (0 = the light is out). Order: shaft + back + eye + boat + front.
//
// MOVES   (t, { targets, ...common })
//   K.snapAt(t, { target, dir, t0 })              closes on nothing at t0 (4 f), opens again (20 f)                                         shot 2
//   K.ropeGrip(t, { line, u, view, t0 })          closed round a line of points at u 0..1; view "palm" (fingers + thumb in front) | "back"; t0 = closes in 10 f, none = closed. Draw back + rope + front     shot 7
//   K.edgeGrip(t, { point, normal, view, t0, leave })   one hand of rim(): up from below, on the wood at t0, 2 f squash, then the fingers work; root default straight below    16-20
//   K.feelPath(t, { points, t0, speed, up, touch })     the fingertips WALK along points (hair, brow, nose, sleeve, rope): index, middle, ring, little in turn, 10 f each, 0.75 hh/s; up = the open side the hand
//                                                 hovers on (a direction, or a point there); it comes down in the 0.35 s before t0; stop = s when it halts; touch: { id: "papa" } for the gates. Hidden by nothing: draw it over the face       17, 18
//   K.closeOnRope(t, { ...the same options, points = the rope, close })            from walking to closed in 12 f at `close`: four finger pads on the rope, the thumb under it. wide 450 = px across the closed hand (instead of k). back + rope + front                             19
//   K.rippedOff(t, { ...the same, close, rip, away })   at `rip` the line tears out toward away [x, y]: the hand is dragged, springs open, fingers wide for 0.4 s, `gap` 60 px off the old line, grabs nothing, draws back; wide 400 = px across the open hand (instead of k). .held = false once the rope is free: move the rope yourself   20
//     feelPath -> closeOnRope -> rippedOff with the SAME options is one unbroken move: call rippedOff for the whole shot.
//   K.ankleGrip(t, { seg: { a, b, r }, t0, pull })       round a leg: a = ankle end, b = up the shin, r = its half width in px (0.2-0.3 k); pull 0..1 = it tugs; t0 = closes in 8 f. Fingers + thumb go behind the far edge. No root, no path = K.ANKLE_PATH (27-30: hole -> sand -> ankle, k 168). back (shadow, thumb, finger ends) + leg + front     27-31
//   K.dragOff(t, { target, root, dir, t0, dur, state, path })   draws back to the root with what it holds, gathering speed: .at + .pts.dir = where the held thing is                     7, 23, 31
//
// K.eye(open, t, { at, w, light, look })          shot 22: open 0..1 (drive it 0 -> 1 in 14 f), w = the opening in px (650; whole eye 2 w x 1.4 w: its folds run out of the frame at 650), light 0..1 (0 = sunk in black), look [-1..1, -1..1], glint false = no white spark (the slice draws its own)
// K.holeShadow(t, { cx, cy, rx, ry, follow, amt })   shot 8: something with three arms turns in the black once in 6 s; follow [x, y] = leans toward the boat; amt 0.62 = how far it stands out
import * as LU from "../../legend-lusca-look.mjs";
import { follow } from "../stock/life.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, hash, mix, lerp, clamp, uid } = LU;
const RAD = Math.PI / 180, TAU = Math.PI * 2;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const f1 = (v) => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };
const P2 = (p) => `${f1(p[0])},${f1(p[1])}`;
const add = (a, b, m = 1) => [a[0] + b[0] * m, a[1] + b[1] * m], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mixP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], len2 = (a) => Math.hypot(a[0], a[1]), nrm = (a) => { const l = len2(a) || 1; return [a[0] / l, a[1] / l]; };
const dirV = (deg) => [Math.cos(deg * RAD), Math.sin(deg * RAD)], angOf = (v) => Math.atan2(v[1], v[0]) / RAD;
const wrapA = (a) => ((((a % 360) + 540) % 360) - 180);
const val = (v, t) => (typeof v === "function" ? v(t) : v);

// open smooth curve through points (Catmull-Rom as cubics), 0.1 px; `more` = continue a path (L instead of M)
function curve(p, more = false, ten = 1) {
  let d = (more ? "L" : "M") + P2(p[0]), cx = f1(p[0][0]), cy = f1(p[0][1]);   // relative cubics: a third shorter
  const num = (v) => { const x = f1(v); return x < 0 ? `${x}` : ` ${x}`; };
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)], q = ten / 6;
    const ex = f1(c[0]), ey = f1(c[1]); d += "c" + (num(b[0] + (c[0] - a[0]) * q - cx) + num(b[1] + (c[1] - a[1]) * q - cy) + num(c[0] - (e[0] - b[0]) * q - cx) + num(c[1] - (e[1] - b[1]) * q - cy) + num(ex - cx) + num(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d;
}
const band = (a, b) => curve(a) + curve([...b].reverse(), true) + "Z";
const oval = (c, rx, ry, ang) => { const v = dirV(ang), a = add(c, v, -rx), dx = Math.abs(v[1]) > 0.5 ? (v[1] > 0 ? -0.1 : 0.1) : 0, dy = Math.abs(v[0]) > 0.5 ? (v[0] > 0 ? 0.1 : -0.1) : 0; return `M${P2(a)}a${f1(rx)} ${f1(ry)} ${Math.round(ang)} 1 1 ${dx} ${dy}z`; };   // one arc that closes on itself
const F = (d, c, o = "") => (d ? `<path d="${d}" fill="${c}"${o}/>` : "");
const S = (d, c, w, o = "") => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${o}/>` : "");
const inkW = (k) => clamp(k * 0.024, 1, 6);

// ================================================= colours: one place where depth, dark and light act on every tone
// the skin the design check fixed (DC 11, DC 6): one place; the mood pulls it a little toward the look file's stops
const SKIN = { arm: "#4b2a86", armD: "#321c66", armFar: "#3a2a78", under: "#b5669a", underD: "#8a4688", fold: "#7a4a9e", foldD: "#5d3690", fade1: "#6c479f", fade2: "#9072b8" }, ROOT_DARK = "#1a1440";
const IRIS = "#d99a2b", IRIS_RIM = "#8a5a1c";
function tones(o = {}) {
  const dk = clamp(o.dark ?? 0), lt = clamp(o.lit ?? 0), to = o.darkTo ?? M.hole;
  const f = (c) => { let x = c; if (lt) x = mix(x, E.lantern, lt * 0.35); if (dk) x = mix(x, to, dk); return x; };
  const T = {}; for (const q of ["arm", "armD", "armFar", "ring", "under", "underD", "sucker", "suckerC", "hand", "handD", "web", "fade1", "fade2"]) T[q] = f(M[q]);
  const pull = 0.3 * LU.threat(); for (const q in SKIN) T[q] = f(M[q] ? mix(SKIN[q], M[q], pull) : mix(SKIN[q], M.arm, pull)); T.armL = f(mix(SKIN.arm, SKIN.fade2, 0.4)); T.handL = f(mix(M.hand, "#ffffff", 0.3)); T.crease = f(mix(M.handD, M.armD, 0.35));
  T.ink = f(M.ink); T.f = f; return T;
}

// ================================================= the arm: centre line
const ARM_W = [[0, 1.6], [0.12, 1.42], [0.35, 0.98], [0.7, 0.45], [1, 0.27]];   // width in hh by u = 0 root .. 1 wrist
export function armWidth(u) { u = clamp(u); for (let i = 1; i < ARM_W.length; i++) if (u <= ARM_W[i][0]) { const [a, x] = ARM_W[i - 1], [b, y] = ARM_W[i]; return lerp(x, y, (u - a) / (b - a)); } return 0.27; }
const bez = (a, b, c, d, u) => { const v = 1 - u, p = v * v * v, q = 3 * v * v * u, r = 3 * v * u * u, s = u * u * u; return [a[0] * p + b[0] * q + c[0] * r + d[0] * s, a[1] * p + b[1] * q + c[1] * r + d[1] * s]; };
function resample(p, n) {
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const T = L[L.length - 1], out = []; let j = 1;
  for (let i = 0; i <= n; i++) { const s = T * i / n; while (j < p.length - 1 && L[j] < s) j++; const g = L[j] - L[j - 1] || 1; out.push(mixP(p[j - 1], p[j], clamp((s - L[j - 1]) / g))); }
  out.len = T; return out;
}
// no kinks: where the radius is under 1.5 x the local width the line is relaxed; both ends and their directions stay
function relax(p, wAt) {
  const n = p.length - 1;
  for (let it = 0; it < 60; it++) {
    let bad = 0; const q = p.map((x) => x);
    for (let i = 2; i < n - 1; i++) {
      const a = sub(p[i], p[i - 1]), b = sub(p[i + 1], p[i]), ds = (len2(a) + len2(b)) / 2 || 1, k = Math.abs(wrapA(angOf(b) - angOf(a))) * RAD / ds, lim = 1 / (1.5 * wAt(i / n));
      const v = clamp(k / lim - 0.85, 0, 1); if (v > 0) { bad++; const m = mixP(p[i - 1], p[i + 1], 0.5); q[i] = mixP(p[i], m, 0.6 * v); }
    }
    p = q; if (!bad) break;
  }
  return p;
}
// root -> wrist. dir = the way the arm runs INTO the wrist (deg), rootDir = the way it leaves the root
function solveArm(o) {
  const { root, wrist, k, t = 0, seed = 1 } = o, D = sub(wrist, root), L = len2(D) || 1, ph = hash(seed * 3.1) * TAU, T = 3 + hash(seed * 5.7), sway = (o.sway ?? 0.3) * k;
  const rd = dirV(o.rootDir ?? angOf(D)), wd = dirV(o.dir ?? angOf(D)), via = (o.via ?? []).map((v) => val(v, t)), raw = [];
  const knots = [root, ...via, wrist], tang = knots.map((p, i) => i === 0 ? rd : i === knots.length - 1 ? wd : nrm(sub(knots[i + 1], knots[i - 1])));
  for (let i = 0; i < knots.length - 1; i++) { const a = knots[i], b = knots[i + 1], l = len2(sub(b, a)), g0 = i === 0 && !via.length ? 0.46 : 0.36, g1 = i === knots.length - 2 && !via.length ? 0.4 : 0.36;
    for (let j = i ? 1 : 0; j <= 16; j++) raw.push(bez(a, add(a, tang[i], l * g0), add(b, tang[i + 1], -l * g1), b, j / 16)); }
  const N = 44; let p = resample(raw, N); const bow = (o.bow ?? 0) * L, lag = o.lag ?? [0, 0], amp = Math.min(sway, L * 0.09);
  p = p.map((q, i) => { const u = i / N, n = nrm([-(p[Math.min(N, i + 1)][1] - p[Math.max(0, i - 1)][1]), p[Math.min(N, i + 1)][0] - p[Math.max(0, i - 1)][0]]), env = Math.pow(Math.sin(Math.PI * u), 1.3);
    const w = env * (amp * Math.sin(TAU * (t / T - 1.15 * u) + ph) + amp * 0.35 * Math.sin(TAU * (t / (T * 0.53) - 1.9 * u) + ph * 2)) + bow * Math.sin(TAU * u) * (o.bowEnv ?? 1);
    return [q[0] + n[0] * w + lag[0] * env, q[1] + n[1] * w + lag[1] * env]; });
  const l2 = resample(p, N).len, wf = (u) => armWidth(u) * k * (o.fat ?? 1);
  return relax(resample(p, N), wf);
}

// ================================================= the arm: skin
// frame of the ribbon: at(s px, lat -1..1) -> screen point; ang(s) = its direction
function ribbonFrame(C, W) {
  const L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const T = L[L.length - 1], n = C.length - 1, tan = C.map((_, i) => nrm(sub(C[Math.min(n, i + 1)], C[Math.max(0, i - 1)])));
  const pos = (s) => { let j = 1; while (j < n && L[j] < s) j++; const u = (s - L[j - 1]) / (L[j] - L[j - 1] || 1), tt = nrm(mixP(tan[j - 1], tan[j], clamp(u))); return { p: mixP(C[j - 1], C[j], u), t: tt, w: W(clamp(s / T)) }; };
  const at = (s, lat) => { const q = pos(s); return [q.p[0] - q.t[1] * lat * q.w / 2, q.p[1] + q.t[0] * lat * q.w / 2]; };
  return { T, at, ang: (s) => angOf(pos(s).t), w: (s) => W(clamp(s / T)), L, C };
}
const latOf = (a) => (Math.abs(a) >= 90 ? Math.sign(a) : Math.sin(a * RAD));
// marks along the arm, each step = g x the local width
const marks = (R, a, b, g, min = 3) => { const o = []; let s = a; while (s < b && o.length < 400) { o.push(s); s += Math.max(min, g * R.w(s)); } return o; };
// a scalloped line along the arm at lateral lat(s): bumps of height h (in lat units) toward `to`
const scallops = (R, ms, lat, h, to, seed = 1) => { let d = ""; for (let i = 0; i < ms.length - 1; i++) { const a = ms[i], b = ms[i + 1], m = (a + b) / 2, H = h * (0.8 + 0.45 * hash(seed + i * 1.7)), q = R.at(m, lat(m) + to * H * 2), e = R.at(b, lat(b)); d += `${i ? "" : "L" + P2(R.at(a, lat(a)))}Q${P2(q)} ${P2(e)}`; } return d; };
// a scalloped line ACROSS the arm at s, bumps toward the root (dir -1) or the tip (+1): from lat a to lat b
const across = (R, s, a, b, h, n, seed, dir = -1, rag = 0.7) => { let d = ""; for (let i = 0; i < n; i++) { const x = lerp(a, b, (i + 1) / n), m = lerp(a, b, (i + 0.5) / n), j = (hash(seed + i * 2.3) - 0.5) * h * rag; d += `Q${P2(R.at(s + dir * (h * 2 + j), m))} ${P2(R.at(s + (i < n - 1 ? j * 0.4 : 0), x))}`; } return d; };

// skin(C, W, o) -> svg of one ribbon. o: k, T (tones), detail, strip (deg: middle of the underside round the arm, 0 = faces the lens, +-62 = along one side), twist (deg over the length), seed,
// fade (hh at the end that turn into hand colour, 0 = none), rootDark (0..1), ink
function skin(C, W, o) {
  const { k, T, seed = 1 } = o, R = ribbonFrame(C, W), N = C.length - 1, iw = o.iw ?? inkW(k), det = o.detail, L = R.T;
  const st = o.step ?? (det === "full" ? (k >= 110 ? 2 : 3) : 4), ss = []; for (let i = 0; i <= N; i += st) ss.push(L * i / N); if (ss[ss.length - 1] < L) ss.push(L);
  const eL = ss.map((s) => R.at(s, -1)), eR = ss.map((s) => R.at(s, 1)), body = band(eL, eR);
  if (det === "flat") return { svg: F(body, T.armFar) + (o.fade ? F(band([L - 0.3 * k, L].map((s) => R.at(s, -1)), [L - 0.3 * k, L].map((s) => R.at(s, 1))), mix(T.armFar, T.hand, 0.5)) : ""), R };
  let g = F(body, T.arm, ` stroke="${T.ink}" stroke-width="${f1(iw * 2)}" stroke-linejoin="round" paint-order="stroke"`);
  const strip = (s) => { const v = (o.strip ?? 62) + (o.twist ?? 0) * (s / L - 0.5); return v; }, sg = Math.sign(o.strip ?? 62) || 1, HALF = 48, FOLD = 17;
  const fadeA = o.fade ? L - 0.36 * k : L, end = o.fade ? L - 0.22 * k : L;
  const inS = ss.filter((s) => s < end).concat([end]);
  // tone on the far edge of the back, with a hand-cut wavy border
  const eg = inS.map((s, i) => R.at(s, -sg * (0.70 + 0.14 * hash(seed + i * 3.7)))), ee = inS.map((s) => R.at(s, -sg));
  g += F(band(ee, eg), T.armD);
  if (det === "full") {   // hand-cut darker cells and light dabs on the back
    let a = "", b = ""; marks(R, 0.2 * k, fadeA, 0.55).forEach((s, i) => { const la = -sg * (0.15 + 0.5 * hash(seed + i)), w = R.w(s), h = hash(seed * 2 + i * 1.9); if (h > 0.45) a += `M${P2(R.at(s, la))}Q${P2(R.at(s + 0.2 * w, la - sg * 0.24))} ${P2(R.at(s + 0.42 * w, la))}Q${P2(R.at(s + 0.2 * w, la + sg * 0.14))} ${P2(R.at(s, la))}`; else b += `M${P2(R.at(s, la))}Q${P2(R.at(s + 0.1 * w, la - sg * 0.05))} ${P2(R.at(s + 0.22 * w, la - sg * 0.02))}`; });
    g += F(a, T.armD, ' opacity=".7"') + S(b, T.armL, Math.max(1, iw * 0.8));
  }
  // rows round the arm: angle (deg from the underside's middle), step and size in widths
  const rows = (list, a, b, tone1, tone2, inner) => { let x = "", y = ""; for (const [off, step, dia, shift] of list) marks(R, a, b, step).forEach((s0) => { const s = s0 + shift * R.w(s0), an = wrapA(strip(s) + off); if (Math.abs(an) > 72 || s > b) return; const c = R.at(s, Math.sin(an * RAD)), r = dia * R.w(s) / 2, sq = Math.max(0.3, Math.cos(an * RAD * 0.9)); if (r < 0.9) return; x += oval(c, r, r * sq, R.ang(s)); if (r > 1.6) y += oval(c, r * inner, r * inner * sq, R.ang(s)); }); return F(x, tone1) + F(y, tone2); };
  const bandLat = (d) => (s) => latOf(strip(s) + d);
  for (const e of [-1, 1]) {   // the folds on either side of the underside (only the ones that show)
    const vis = inS.some((s) => Math.abs(strip(s) + e * (HALF + FOLD)) < 90 ); if (!vis) continue;
    const A = bandLat(e * HALF), B = bandLat(e * (HALF + FOLD)), B2 = bandLat(e * (HALF + FOLD + 9)), base = curve(inS.map((s) => R.at(s, A(s)))), ms = marks(R, 0, end, det === "full" ? 0.25 : 0.4), back = [...ms.filter((s) => s < end - 2), end].reverse();
    if (det === "full") { const mb = marks(R, 0, end, 0.4), bb = [...mb.filter((s) => s < end - 2), end].reverse(); g += F(base + scallops(R, bb, B2, 0.13, e, seed + 9) + "Z", T.foldD); }
    g += F(base + scallops(R, back, B, 0.12, e, seed) + "Z", T.fold);
  }
  g += rows(det === "full" ? [[-93, 0.46, 0.27, 0], [93, 0.46, 0.27, 0], [-127, 0.46, 0.11, 0.23], [127, 0.46, 0.11, 0.23]] : [[-93, 0.6, 0.28, 0], [93, 0.6, 0.28, 0]], 0.16 * R.w(0), fadeA + 0.02 * k, T.ring, T.armD, 0.52);
  if (inS.some((s) => Math.abs(strip(s)) < HALF + 88)) {
    const a = bandLat(-HALF), b = bandLat(HALF), pa = inS.map((s) => R.at(s, a(s))), pb = inS.map((s) => R.at(s, b(s)));
    g += F(band(pa, pb), T.under);
    const da = sg > 0 ? b : a; g += F(band(inS.map((s, i) => R.at(s, lerp(da(s), 0, 0.10 + 0.10 * hash(seed + i * 5.1)))), inS.map((s) => R.at(s, da(s)))), T.underD);
    if (det === "full") g += S(curve(sg > 0 ? pa : pb), T.underD, Math.max(1, iw * 0.55));
    g += rows(det === "full" ? [[-21, 0.3, 0.2, 0], [21, 0.3, 0.2, 0.15]] : [[-21, 0.4, 0.22, 0], [21, 0.4, 0.22, 0.2]], 0.12 * R.w(0), end - 0.10 * k, T.sucker, T.suckerC, 0.46);
  }
  if (o.fade) {   // ragged purple skin: it starts 0.15 hand lengths below the palm, two torn layers, no plain band
    [[L - 0.35 * k, T.fade1, 0.075], [L - 0.265 * k, T.fade2, 0.055], [L - 0.17 * k, T.hand, 0.05]].forEach(([s, c, h], i) => { const m = [0, 0.5, 1].map((u) => lerp(s, L + (i === 2 ? 0.04 * k : 0), u)); g += F(`M${P2(R.at(s, -1))}` + across(R, s, -1, 1, h * k, det === "full" ? 5 - i : 3, seed + i * 7, -1, 1.5) + curve(m.map((x) => R.at(x, 1)), true) + curve(m.map((x) => R.at(x, -1)).reverse(), true) + "Z", c); });
  }
  if (o.rootDark) {   // one smooth gradient into the dark, from where the arm comes into sight (rootS) over rootLen px
    let s0 = 0; if (o.rootLip) { while (s0 < L * 0.6 && !o.rootLip(R.at(s0, 0))) s0 += 6; } const len = Math.min(o.rootLen ?? 120, (L - s0) * 0.45), col = M.hole, id = uid("r"), a = R.at(s0, 0), z = R.at(s0 + len, 0), m = [0, 0.25, 0.5, 0.75, 1].map((x) => lerp(-0.03 * k, s0 + len, x));
    g += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(z[0])}" y2="${f1(z[1])}">` + (o.rootLip ? [[0, 1], [0.42, 0.97], [0.62, 0.72], [0.82, 0.3], [1, 0]] : [[0, 1], [0.22, 0.96], [0.5, 0.5], [0.9, 0]]).map(([q, v]) => `<stop offset="${q}" stop-color="${col}" stop-opacity="${f1(v * o.rootDark * 10) / 10}"/>`).join("") + `</linearGradient>` + F(band(m.map((x) => R.at(x, -1.07)), m.map((x) => R.at(x, 1.07))), `url(#${id})`);
  }
  return { svg: g, R };
}

// ================================================= the hand: a small 3D skeleton (hh; u to the fingers, v across, thumb at -v, z out of the palm)
export const HAND = { len: 1.13, palm: 0.52, wrist: 0.3 };
const ROOT = [[0.45, -0.146], [0.485, -0.044], [0.47, 0.06], [0.41, 0.153]], FLEN = [0.635, 0.715, 0.655, 0.525], FR = [0.058, 0.06, 0.057, 0.049];
const PALM = { th: [[-0.05, -0.132], [0.05, -0.15], [0.17, -0.19], [0.3, -0.218], [0.42, -0.214]], kn: [[0.485, -0.2], [0.515, -0.1], [0.53, 0.01], [0.505, 0.11], [0.465, 0.19]], li: [[0.4, 0.208], [0.3, 0.212], [0.17, 0.187], [0.05, 0.15], [-0.05, 0.132]] };
// every state is ONE list of angles (deg) + layers; any two blend. spread / arc in the plane of the palm, flex = the three joints toward the palm side, thumb az (away from the fingers) el (toward the palm side)
//   roll 0 = the palm faces the lens, 180 = the back; tilt + = the hand leans so that what sticks out toward the lens moves back to the wrist;  layer: b = behind the held thing, f = in front of it
const st = (o) => ({ roll: 0, tilt: 0, spread: [-16, -5, 7, 20], arc: [6, 6, 6, 6], flex: [[10, 14, 10], [8, 12, 10], [10, 14, 10], [14, 18, 12]], az: 50, el: 8, tb: [-22, -16], te: [0, 0], tl: 1, web: 1, wrist: 0, tap: 1, thick: 1, lay: "fff f", ...o });
const same = (a, b, c, d = 0) => [0, 1, 2, 3].map((i) => [a + d * i, b, c]);
export const STATES = {
  reach: st({ roll: 14, spread: [-27, -12, 2, 17], arc: [30, 26, 22, 17] }),
  open: st({ roll: 6, spread: [-28, -11, 7, 25], arc: [10, 8, 5, 2], flex: same(2, 4, 2), az: 62, tb: [-14, -10] }),
  fist: st({ tap: 0.3, thick: 1.04, roll: 10, tilt: 6, spread: [-5, -1, 3, 8], arc: [0, 0, 0, 0], flex: same(74, 98, 52, 2), az: 22, el: 46, tb: [-34, -34], te: [6, -30], web: 0 }),
  rope: st({ tap: 0.3, thick: 1.04, roll: 4, tilt: 8, spread: [-3, -1, 1, 4], arc: [0, 0, 0, 0], flex: same(74, 99, 44, 1), az: 22, el: 34, tb: [-16, -26], te: [6, -22], web: 0, lay: "bbf f" }),
  over: st({ tap: 0.3, thick: 1.04, roll: 176, tilt: 4, spread: [-4, -1, 2, 6], arc: [0, 0, 0, 0], flex: same(28, 62, 64), az: 34, el: 40, tb: [-20, -20], te: [10, 10], web: 0, lay: "fff b" }),
  ankle: st({ tap: 0.22, thick: 1.12, roll: 178, spread: [-2, -0.5, 1, 3], arc: [0, 0, 0, 0], flex: same(16, 34, 48), az: 27, el: 14, tb: [-14, -14], te: [6, -4], tl: 1.62, web: 0, lay: "fff b" }),
  flat: st({ roll: 178, tilt: 0, spread: [-25, -8, 9, 28], arc: [5, 2, -2, -6], flex: same(4, -4, -4), az: 66, el: 0, tb: [-14, -10], web: 1, wrist: 60 }),
  edge: st({ tap: 0.3, thick: 1.16, tilt: 20, spread: [-7, -2, 3, 9], arc: [0, 0, 0, 0], flex: same(54, 98, 16), az: 52, el: 42, tb: [-10, -10], te: [40, 40], tl: 1.15, web: 0, lay: "bff f" }),
  edgeOut: st({ tap: 0.3, thick: 1.04, roll: 180, tilt: 24, spread: [-9, -2, 5, 13], arc: [0, 0, 0, 0], flex: same(28, 72, 40), az: 74, el: 0, tb: [-20, -10], web: 0, lay: "ffx f" }),
  pads: st({ tap: 0.3, thick: 1.06, roll: 178, tilt: 0, spread: [-9, -3, 3, 9], arc: [0, 0, 0, 0], flex: same(30, 44, 30), az: 40, el: 24, tb: [-24, -20], te: [0, 0], tl: 1.5, web: 0, lay: "fff b" }),
  spring: st({ roll: 178, tilt: 0, spread: [-30, -10, 10, 31], arc: [-8, -3, 3, 8], flex: same(3, -6, -8), az: 70, el: 0, tb: [10, 14], web: 1 }),
  feel: st({ roll: 178, tilt: 0, spread: [-22, -7, 8, 24], arc: [0, 0, 0, 0], flex: same(20, 34, 24), az: 48, el: 16, tb: [-8, 6], web: 0.7 }),
};
const lerpD = (a, b, u) => (typeof a === "number" ? lerp(a, b, u) : a.map((x, i) => lerpD(x, b[i], u)));
export function blendState(a, b, u) { const A = typeof a === "string" ? STATES[a] : a, B = typeof b === "string" ? STATES[b] : b; if (!A || !B) throw new Error(`lusca: no hand state "${A ? b : a}" (have ${Object.keys(STATES).join(", ")})`); if (u <= 0) return A; if (u >= 1) return B; const o = {}; for (const q in A) o[q] = q === "lay" ? (u < 0.4 ? A.lay : B.lay) : lerpD(A[q], B[q], u); return o; }
const stateOf = (s) => (Array.isArray(s) ? blendState(stateOf(s[0]), stateOf(s[1]), s[2]) : typeof s === "string" ? blendState(s, s, 0) : s);
const curlBy = (s, c) => ({ ...s, flex: s.flex.map((f, i) => { const q = typeof c === "number" ? c : c[i]; return [f[0] + 26 * q, f[1] + 38 * q, f[2] + 20 * q]; }), arc: s.arc.map((a, i) => a + 26 * (typeof c === "number" ? c : c[i])), el: s.el + 14 * (typeof c === "number" ? c : c[0]) });
// the point of the hand (hh in its own frame, seen from the front) that lands on the target
export const PALM_AT = { reach: [0.36, 0], open: [0.36, 0], fist: [0.4, 0], rope: [0.44, 0.01], over: [0.62, 0], ankle: [0.47, 0], flat: [0.3, 0], edge: [0.36, 0], edgeOut: [0.64, 0], feel: [0.36, 0], pads: [0.36, 0], spring: [0.36, 0] };

function skeleton(H, o) {
  const { at, dir, k, side = 1 } = o, F0 = dirV(dir), R0 = [-F0[1], F0[0]], cr = Math.cos(H.roll * RAD), sr = Math.sin(H.roll * RAD), ct = Math.cos(H.tilt * RAD), stl = Math.sin(H.tilt * RAD), ps = (cr < 0 ? -1 : 1) * Math.max(Math.abs(cr), 0.5);
  const scr = ([u, v, z], flat) => { const v0 = v * side, v1 = flat ? v0 * ps : v0 * cr - z * sr * side, z1 = v0 * sr * side + z * cr, u1 = u * ct - z1 * stl; return { p: [at[0] + (F0[0] * u1 + R0[0] * v1) * k, at[1] + (F0[1] * u1 + R0[1] * v1) * k], z: u * stl + z1 * ct }; };
  const N = 11, J1 = 0.42, J2 = 0.74, bump = (s, j, w) => sm((s - j + w) / (2 * w));
  const chainOf = (root, L, r0, dirAt) => { const base = scr([root[0], root[1], 0], true), off = scr([root[0], root[1], 0]), dx = sub(base.p, off.p), out = []; let q = [root[0], root[1], root[2] ?? 0];
    for (let i = 0; i < N; i++) { const s = i / (N - 1), e = scr(q); out.push({ p: add(e.p, dx), z: e.z, r: r0(s) * k }); const d = dirAt((i + 0.5) / (N - 1)); q = [q[0] + d[0] * L / (N - 1), q[1] + d[1] * L / (N - 1), q[2] + d[2] * L / (N - 1)]; }
    return out; };
  const fing = [0, 1, 2, 3].map((i) => chainOf(ROOT[i], FLEN[i], (s) => FR[i] * H.thick * (1 - H.tap * (0.12 * s + 0.44 * s * s)), (s) => { const f = H.flex[i], a = (f[0] + f[1] * bump(s, J1, 0.11) + f[2] * bump(s, J2, 0.1)) * RAD, g = (H.spread[i] + H.arc[i] * s) * RAD; return [Math.cos(a) * Math.cos(g), Math.cos(a) * Math.sin(g), Math.sin(a)]; }));
  const thumb = chainOf([0.2, -0.135, 0], 0.46 * H.tl, (s) => 0.083 * (1 - 0.32 * s - 0.2 * s * s), (s) => { const a = (H.az + H.tb[0] * bump(s, 0.45, 0.16) + H.tb[1] * bump(s, 0.76, 0.14)) * RAD, e = (H.el + H.te[0] * bump(s, 0.45, 0.16) + H.te[1] * bump(s, 0.76, 0.14)) * RAD; return [Math.cos(e) * Math.cos(a), -Math.cos(e) * Math.sin(a), Math.sin(e)]; });
  return { fing, thumb, scr, face: cr };
}
// two-bone finger from its knuckle to a tip on a surface; bends to the side `b`
function ikFinger(c, tip, L0, b) {
  const a = c[0].p, D = sub(tip, a), L = Math.min(L0, Math.max(len2(D) * 1.22, L0 * 0.3)), d = Math.min(len2(D), L0 * 0.985), dn = nrm(D), l1 = L * 0.5, l2 = L * 0.5, x = (l1 * l1 - l2 * l2 + d * d) / (2 * d || 1), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * b, n = [-dn[1], dn[0]], kn = [a[0] + dn[0] * x + n[0] * h, a[1] + dn[1] * x + n[1] * h], e = add(a, dn, d), out = [];
  for (let i = 0; i < c.length; i++) { const s = i / (c.length - 1), u = s, v = 1 - u, q = [v * v * a[0] + 2 * v * u * kn[0] + u * u * e[0], v * v * a[1] + 2 * v * u * kn[1] + u * u * e[1]], z = s < 0.5 ? mixP(a, kn, s * 2) : mixP(kn, e, s * 2 - 1); out.push({ ...c[i], p: mixP(q, z, 0.55) }); }
  return out;
}
const chord = (c) => nrm(sub(c[c.length - 1].p, c[0].p));
// outline of a finger piece: down one side, round the tip, back up the other: open at the root (capRoot: a round start)
function tube(c0, capRoot, thin) {
  const c = thin && c0.length > 6 ? c0.filter((_, i) => i % 2 === 0 || i === c0.length - 1) : c0, n = c.length - 1, ch = chord(c), far = len2(sub(c[n].p, c[0].p)), T = c.map((q, i) => { const d = sub(c[Math.min(n, i + 1)].p, c[Math.max(0, i - 1)].p); return nrm(add(d, ch, Math.max(0.35 * q.r, far * 0.05))); });
  const side = (e) => c.map((q, i) => [q.p[0] - T[i][1] * q.r * e, q.p[1] + T[i][0] * q.r * e]), cap = (q, d, m) => [-55, 0, 55].map((a) => add(q.p, dirV(angOf(d) + a * m), q.r * 1.0));
  const l = side(-1), r = side(1), tip = cap(c[n], T[n], 1);
  const pts = [...l, ...tip, ...r.reverse()]; const back = capRoot ? cap(c[0], [-T[0][0], -T[0][1]], 1) : null;
  return { d: capRoot ? curve([...pts, ...back, pts[0]]) + "Z" : curve(pts), T };
}
// a shade sliver on the side of the piece that looks down
function sliver(c, T, amt, lx = 0.25, ly = 0.97) {
  let d = ""; for (const e of [-1, 1]) { const q = c.map((x, i) => ({ x, n: [-T[i][1] * e, T[i][0] * e] })), h = q.map(({ n }) => clamp((n[0] * lx + n[1] * ly) * 1.25, 0, 1)); if (Math.max(...h) < 0.12) continue;
    d += band(q.map(({ x, n }) => add(x.p, n, x.r)), q.map(({ x, n }, i) => add(x.p, n, x.r * (1 - amt * h[i])))); }
  return d;
}

// handDraw(state, at (wrist), dir, o) -> { back, front, pts }
function handDraw(state, at, dir, o) {
  const { k, side = 1, T, detail, seed = 1 } = o, H0 = o.curl != null ? curlBy(stateOf(state), o.curl) : stateOf(state), H = o.layer ? { ...H0, lay: o.layer === "b" ? "bbb b" : "fff f" } : H0, K = skeleton(H, { at, dir, k, side }), lay = H.lay, iw = o.iw ?? inkW(k);
  let { fing, thumb } = K; const w = o.tipsW ?? 1;
  if (o.tips && w > 0) { const F0 = dirV(dir), R0 = [-F0[1], F0[0]], K0 = sub(fing[0][0].p, fing[3][0].p), out = K0[0] * R0[0] + K0[1] * R0[1] > 0 ? 1 : -1;   // each finger bows away from the hand's middle: they never cross
    fing = fing.map((c, i) => { if (!o.tips[i]) return c; const q = ikFinger(c, o.tips[i], FLEN[i] * k, out * (o.tipsBow ?? 1) * [0.85, 0.4, -0.4, -0.85][i]); return c.map((x, j) => ({ ...x, p: mixP(x.p, q[j].p, w) })); });
    if (o.tips[4]) { const q = ikFinger(thumb, o.tips[4], 0.46 * H.tl * k, clamp(((o.tips[4][0] - thumb[0].p[0]) * R0[0] + (o.tips[4][1] - thumb[0].p[1]) * R0[1]) / (0.12 * k), -1, 1) * -1); thumb = thumb.map((x, j) => ({ ...x, p: mixP(x.p, q[j].p, o.thumbW ?? w) })); } }
  const WR = o.wrap && o.wrap.w > 0 ? o.wrap : null, wrapped = WR && WR.w > 0.5;
  if (WR) {   // round a leg: the fingers run to its far edge, turn over it and go back behind; the thumb goes behind it and closes over the far edge from the other side
    const f = WR.f, d = (p) => (WR.edge[0] - p[0]) * f[0] + (WR.edge[1] - p[1]) * f[1], up = [-f[1], f[0]], s = (fing[0][0].p[0] - fing[3][0].p[0]) * up[0] + (fing[0][0].p[1] - fing[3][0].p[1]) * up[1] > 0 ? 1 : -1, P = (b, x, y) => add(add(b, f, x), up, y * s * k);
    fing = fing.map((c, i) => { const b = c[0].p, D = d(b) + 0.03 * k, lean = [-0.012, -0.004, 0.008, 0.026][i]; return c.map((q, j) => { const u = Math.min(1, j / 7), v = Math.max(0, (j - 7) / 3), p = P(b, D * u - 0.3 * k * v, lean * u + 0.03 * Math.sin(Math.PI * u) - 0.05 * v); return { ...q, p: mixP(q.p, p, WR.w), r: lerp(q.r, FR[i] * k * 1.1 * (1 - 0.1 * u), WR.w), z: j <= 7 ? 0.05 : -0.3 }; }); });
    { const b = thumb[0].p, D = d(b) + 0.055 * k, lv = ((fing[0][7].p[0] - b[0]) * up[0] + (fing[0][7].p[1] - b[1]) * up[1]) * s / k + 0.135; thumb = thumb.map((q, j) => { const u = Math.min(1, j / 6), v = Math.max(0, (j - 6) / 4), p = P(b, D * u - 0.29 * k * v, lv * sm(u) - 0.10 * v * v); return { ...q, p: mixP(q.p, p, WR.w), r: lerp(q.r, 0.078 * k * (1 - 0.18 * v), WR.w), z: j < 6 ? -0.3 : 0.4 }; }); }
  }
  const pal = (l) => l.map(([u, v]) => K.scr([u, v, 0], true).p), th = pal(PALM.th), kn = pal(PALM.kn), li = pal(PALM.li);
  const palm = { d: curve([...th, ...kn, ...li]), z: 0, lay: lay[0] }, pieces = [];
  if (detail === "flat") { const all = fing.concat([thumb]).map((c) => tube(c.filter((_, i) => i % 2 === 0)).d + "Z").join("") + palm.d + "Z", s = F(all, mix(T.armFar, T.hand, 0.62)); return { back: palm.lay === "b" ? s : "", front: palm.lay === "b" ? "" : s, pts: ptsOf() }; }
  const trace = o.trace ?? "none";
  fing.forEach((c, i) => {
    if (wrapped) { const p0 = c.slice(0, 8), p1 = c.slice(7), q0 = tube(p0), q1 = tube(p1, true); pieces.push({ i, d: q0.d, c: p0, T: q0.T, z: 0.2 - i * 0.01, lay: "f", ring: i === 2 }, { i, d: q1.d, c: p1, T: q1.T, z: -0.3, lay: "b" }); return; }
    const a = nrm(sub(c[3].p, c[0].p)), b = nrm(sub(c[9].p, c[5].p)), turn = Math.acos(clamp(a[0] * b[0] + a[1] * b[1], -1, 1)) / RAD, short = len2(sub(c[4].p, c[0].p)) < 0.12 * k, folded = lay[1] !== lay[2] || turn > 72 || short, zm = (l) => l.reduce((x, q) => x + q.z, 0) / l.length;
    if (!folded) { const q = tube(c, false, detail === "simple"); pieces.push({ i, d: q.d, c, T: q.T, z: zm(c.slice(4)), lay: lay[1], ring: i === 2 }); return; }
    if (lay[1] === lay[2] && len2(sub(c[4].p, c[0].p)) < 0.16 * k) { const p = c.slice(1), q = tube(p, true); pieces.push({ i, d: q.d, c: p, T: q.T, z: zm(p) + 0.2, lay: lay[2], ring: i === 2, sub: 1 }); return; }   // the first joint points at the lens: one round sausage
    const p0 = c.slice(0, 6), p1 = c.slice(4), q0 = tube(p0), q1 = tube(p1, true), top = zm(p1) > zm(p0);
    pieces.push({ i, d: q0.d, c: p0, T: q0.T, z: zm(p0), lay: lay[1], ring: i === 2 && !top, sub: 0 }, { i, d: q1.d, c: p1, T: q1.T, z: zm(p1), lay: lay[2], ring: i === 2 && top, sub: 1 });
  });
  if (wrapped) { const p0 = thumb.slice(0, 7), p1 = thumb.slice(6), q0 = tube(p0), q1 = tube(p1, true); pieces.push({ i: 4, d: q0.d, c: p0, T: q0.T, z: -0.4, lay: "b" }, { i: 4, d: q1.d, c: p1, T: q1.T, z: 0.6, lay: "f" }); }
  else { const cut = lay[0] === "b" && lay[4] === "f" && lay[1] === "f", th4 = cut ? thumb.slice(4) : thumb, q = tube(th4, cut); pieces.push({ i: 4, d: q.d, c: th4, T: q.T, z: thumb[7].z + (lay[4] === "f" && lay[0] === "b" ? 0.5 : 0), lay: lay[4] }); }
  const out = { b: "", f: "", ink: "" }, lo = detail === "simple";
  for (const L of ["b", "f"]) {
    const ps = pieces.filter((p) => p.lay === L).sort((a, b) => a.z - b.z), hasPalm = palm.lay === L; if (!ps.length && !hasPalm) continue;
    ps.forEach((p) => { p.id = uid("h"); }); if (hasPalm) palm.id = uid("h");
    const defs = ps.concat(hasPalm ? [palm] : []).map((p) => `<path id="${p.id}" d="${p.d}"/>`).join(""), use = (p) => `<use href="#${p.id}"/>`;
    let g = `<g stroke="${T.ink}" stroke-width="${f1(iw * 2)}" stroke-linejoin="round" stroke-linecap="round" fill="none">${defs}</g>`; if (hasPalm) { out.ink = g; g = ""; }
    if (hasPalm && H.web > 0.05 && lay[1] === L) { let d = ""; const wb = (a, b, i, j) => { const m = mixP(a[i].p, b[j].p, 0.5), rt = mixP(a[0].p, b[0].p, 0.5), q = mixP(m, rt, 0.3); d += `M${P2(a[0].p)}L${P2(a[i].p)}Q${P2(q)} ${P2(b[j].p)}L${P2(b[0].p)}Z`; }; const n = H.web > 0.5 ? 4 : 2; for (let i = 0; i < 3; i++) wb(fing[i], fing[i + 1], n, n); wb(thumb, fing[0], 6, 3); g += `<path d="${d}" fill="${T.web}" stroke="${T.ink}" stroke-width="${f1(iw * 0.8)}" stroke-linejoin="round"/>`; }
    const one = (p) => { let s = `<g stroke="${T.ink}" stroke-width="${f1(iw * 1.5)}" stroke-linecap="round" fill="none">${use(p)}</g><g fill="${T.hand}">${use(p)}</g>`; if (!lo) s += F(sliver(p.c, p.T, 0.62), T.handD) + F(sliver(p.c.slice(1, -1), p.T.slice(1, -1), 0.3, -0.35, -0.94), T.handL); if (p.ring && trace === "ring") s += ringOn(p.c, p.T, p.sub ? 1 : 3, T, iw); return s; };
    const under = ps.filter((p) => !(p.i === 4 ? p.z > 0.06 : p.z > 0.13)), over = ps.filter((p) => !under.includes(p));
    if (hasPalm) {
      g += under.map(one).join("") + `<g fill="${T.hand}">${use(palm)}</g>`;
      if (!lo) { const cx = mixP(th[2], li[2], 0.5), sh = (e, m) => { const n = e.map((q, i) => { const d = nrm(sub(e[Math.min(e.length - 1, i + 1)], e[Math.max(0, i - 1)])); let v = [-d[1], d[0]]; if (v[0] * (q[0] - cx[0]) + v[1] * (q[1] - cx[1]) < 0) v = [-v[0], -v[1]]; return clamp(v[0] * 0.25 + v[1] * 0.97, 0, 1) * Math.sin(Math.PI * Math.min(1, (i + 0.02) / (e.length - 1) * 0.9 + 0.05)); }); if (Math.max(...n) < 0.1) return ""; return band(e, e.map((q, i) => mixP(q, cx, m * n[i]))); }; g += F(sh(th, 0.4) + sh(li, 0.4), T.handD);
        if (K.face > 0.3 && !over.some((p) => p.i < 4)) { const c = (l) => curve(l.map(([u, v]) => K.scr([u, v, 0], true).p)); g += S(c([[0.34, -0.2], [0.27, -0.06], [0.13, -0.03]]) + c([[0.42, 0.17], [0.36, 0.05], [0.39, -0.08]]), T.crease, Math.max(1, iw * 0.6)); }
        if (K.face < -0.3) { let d = ""; for (let i = 0; i < 3; i++) { const a = mixP(ROOT[i], ROOT[i + 1], 0.5); d += curve([[a[0] + 0.02, a[1] * 1.02], [a[0] - 0.03, a[1]], [a[0] - 0.1, a[1] * 0.93]].map(([u, v]) => K.scr([u, v, 0], true).p)); } g += S(d, lay[4] === "b" || lay[2] === "b" ? T.ink : T.crease, Math.max(1, iw * (lay[4] === "b" || lay[2] === "b" ? 0.75 : 0.55))); } }
      g += over.map(one).join("");
    } else g += ps.map(one).join("");
    out[L] = g;
  }
  function ptsOf() { return { wrist: at, tips: fing.map((c) => c[WR ? 7 : c.length - 1].p), thumb: thumb[thumb.length - 1].p, knuckles: fing.map((c) => c[0].p), palm: K.scr([0.36, 0, 0], true).p }; }
  return { back: out.b, front: out.f, ink: out.ink, pts: ptsOf(), palmBack: palm.lay === "b" };   // ink = the outline under the palm: draw it before the arm
}
// ---- the leftovers
function ringOn(c, T, i, TT, iw) { const q = c[i], n = [-T[i][1], T[i][0]], t = T[i], r = q.r * 1.22, h = q.r * 0.62, P = (a, b) => add(add(q.p, n, a * r), t, b * h), gold = TT.f(E.lantern), gd = TT.f(E.ropeD); return `<path d="M${P2(P(-1, -1))}Q${P2(P(0, -1.7))} ${P2(P(1, -1))}L${P2(P(1, 0.7))}Q${P2(P(0, 0.1))} ${P2(P(-1, 0.7))}Z" fill="${gold}" stroke="${TT.ink}" stroke-width="${f1(iw * 0.9)}" stroke-linejoin="round"/>` + S(`M${P2(P(-0.8, 0.45))}Q${P2(P(0, -0.15))} ${P2(P(0.8, 0.45))}`, gd, h * 0.45); }
function leftover(kind, R, k, T, iw, seed, t) {
  const L = R.T, at = (s, lat) => { const d = s > L ? s - L : 0, a = R.ang(L), p = R.at(Math.min(s, L), lat); return d ? add(p, dirV(a), d) : p; };
  if (kind === "cuff") {   // the end of a striped sleeve, torn off
    const a = L - 0.42 * k, b = L + 0.0 * k, wd = (s) => lerp(1.62, 1.22, (s - a) / (b - a)), n = 6, hem = []; for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2) * 2 - 1, fl = Math.sin(TAU * (t / 2.6) - i * 0.6) * 0.03; hem.push(at(a - k * (i % 2 ? 0.03 : 0.12 + 0.12 * hash(seed + i)) + fl * k, u * wd(a))); }
    const top = [-1, -0.5, 0, 0.5, 1].map((u) => at(b + 0.05 * k * (1 - u * u), u * wd(b))), shape = `M${P2(hem[0])}` + hem.slice(1).map((p) => "L" + P2(p)).join("") + curve([...top].reverse(), true) + "Z", id = uid("c"); let st = "";
    for (let j = 0; j < 3; j++) { const s = lerp(a, b, 0.04 + j * 0.34), q = [-1.1, -0.5, 0, 0.5, 1.1]; st += band(q.map((u) => at(s + 0.05 * k * (1 - u * u), u * wd(s))), q.map((u) => at(s + 0.07 * k + 0.05 * k * (1 - u * u), u * wd(s)))); }
    return `<clipPath id="${id}"><path d="${shape}"/></clipPath>` + S(shape, T.ink, iw * 2) + F(shape, T.f(mix(M.hull, E.rope, 0.18))) + `<g clip-path="url(#${id})">` + F(st, T.f(mix(M.sky1, M.arm, 0.2))) + F(band([a - 0.3 * k, b].map((s) => at(s, 1.7)), [a - 0.3 * k, b].map((s) => at(s, 0.9))), M.ink, ' opacity=".22"') + `</g>`;
  }
  if (kind === "rope") {   // an old rope, twice round the wrist, its end hanging
    const c = T.f(E.rope), cd = T.f(E.ropeD), rw = 0.095 * k; let g = "", tick = "";
    const end = at(L - 0.2 * k, 1.15), sw = Math.sin(TAU * t / 3.1 + seed) * 0.05 * k, tail = [end, add(end, [sw * 0.4 + 0.05 * k, 0.16 * k]), add(end, [sw, 0.36 * k])], dT = curve(tail);
    g += S(dT, T.ink, rw + iw * 1.6) + S(dT, c, rw) + S([-1, 0, 1].map((j) => `M${P2(tail[2])}L${P2(add(tail[2], [j * 0.04 * k, 0.09 * k]))}`).join(""), cd, iw);
    for (const [s, sk] of [[L - 0.36 * k, 0.05], [L - 0.2 * k, -0.04]]) { const q = [-1.28, -0.7, 0, 0.7, 1.28].map((u) => at(s + k * (sk * u + 0.045 * (1 - u * u)), u)), d = curve(q); g += S(d, T.ink, rw + iw * 1.6) + S(d, c, rw); for (let j = 0; j < 6; j++) { const u = -1.05 + j * 0.42; tick += `M${P2(at(s + k * (sk * u + 0.045 - 0.04), u))}L${P2(at(s + k * (sk * u + 0.045 + 0.03), u + 0.2))}`; } }
    return g + S(tick, cd, Math.max(1, iw * 0.8));
  }
  if (kind === "barnacles") { let a = "", b = "", c = ""; [[0.62, -0.9, 0.055], [0.5, -1.05, 0.075], [0.37, -1.0, 0.085], [0.24, -1.08, 0.07], [0.42, -0.45, 0.05], [0.13, -0.85, 0.045]].forEach(([s, l, r], i) => { const p = at(L - s * k, l), an = R.ang(L - s * k); a += oval(p, r * k, r * 0.88 * k, an); b += oval(add(p, [-0.1 * r * k, -0.12 * r * k]), r * 0.42 * k, r * 0.34 * k, an + 20); for (let j = 0; j < 5; j++) { const q = dirV(j * 72 + i * 31); c += `M${P2(add(p, q, r * 0.5 * k))}L${P2(add(p, q, r * 0.86 * k))}`; } }); return S(a, T.ink, iw * 1.7) + F(a, T.f(mix(M.sucker, M.hull, 0.4))) + S(c, T.f(M.underD), Math.max(0.8, iw * 0.45)) + F(b, T.f(M.suckerC)); }
  return "";
}
const TRACES = ["ring", "none", "cuff", "none", "rope", "none", "barnacles", "none"];
const levelOf = (k, d) => d ?? (k >= 60 ? "full" : k >= 25 ? "simple" : "flat");

// ================================================= public: one arm, one hand, both
export function arm(pts, o = {}) {
  const k = o.k ?? 90, T = o.T ?? tones(o), C = pts.length === 45 ? pts : resample(pts.length > 2 ? resample(smooth(pts), 60) : pts, 44);
  return skin(relax(C, (u) => armWidth(u) * k), (u) => armWidth(u) * k * (o.fat ?? 1), { k, T, detail: levelOf(k, o.detail), strip: o.strip, twist: o.twist, seed: o.seed ?? 1, fade: o.fade ?? 0.9, rootDark: o.rootDark ?? 0, rootLen: o.rootLen, iw: o.iw }).svg;
}
function smooth(p) { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; for (let j = i ? 1 : 0; j <= 10; j++) o.push(bez(b, add(b, sub(c, a), 1 / 6), add(c, sub(e, b), -1 / 6), c, j / 10)); } return o; }
export function hand(state, at, dir = -90, o = {}) {
  const k = o.k ?? 120, T = o.T ?? tones(o), r = handDraw(state, at, dir, { ...o, k, T, detail: levelOf(k, o.detail) });
  if (r.palmBack) r.back = r.ink + r.back; else r.front = (r.ink ?? "") + r.front;
  return { ...r, svg: r.back + r.front };
}

// an arm along a given way: path = [[x, y, width px], ...] hole -> wrist; the last point is the wrist (its place follows the grip, its width counts)
function pathArm(path, wrist, dir, k, t, seed, sway) {
  const q = path.map((p) => [p[0], p[1]]), wd = path.map((p) => p[2] ?? 0.6 * k), n = q.length - 1, ph = hash(seed * 3.1) * TAU; q[n] = wrist;
  const into = nrm(add(nrm(sub(wrist, q[n - 1])), dirV(dir), 1.6)), l = Math.min(0.6 * k, 0.35 * len2(sub(wrist, q[n - 1]))); q.splice(n, 0, add(wrist, into, -l)); wd.splice(n, 0, lerp(wd[n], wd[n - 1], 0.18));
  const D = smooth(q), at = [0]; let s = 0; for (let i = 1; i < D.length; i++) { s += len2(sub(D[i], D[i - 1])); if (i % 10 === 0) at.push(s); }
  const W = (u) => { const x = clamp(u) * s; let j = 1; while (j < at.length - 1 && at[j] < x) j++; const w = lerp(wd[j - 1], wd[j], sm((x - at[j - 1]) / (at[j] - at[j - 1] || 1))); return lerp(w, Math.min(w, 0.28 * k), sm((x - s + 0.32 * k) / (0.3 * k))) * (1 + 0.075 * Math.sin(TAU * (t / 2.8 - x / (3.2 * k)) + ph) * sm(x / (0.4 * k)) * sm((s - x) / (0.6 * k))); };   // slow muscle waves run from the hole to the hand
  let C = resample(D, 44); C = C.map((p, i) => { const u = i / 44, d = nrm(sub(C[Math.min(44, i + 1)], C[Math.max(0, i - 1)])), m = Math.sin(Math.PI * u) * sway * 0.2 * W(u) * Math.sin(TAU * (t / 3.4 - 1.3 * u) + ph); return [p[0] - d[1] * m, p[1] + d[0] * m]; });
  return { C: relax(C, W), W };
}
// what lies on the sand darkens it: one soft-edged cut under the arm, low side
const contact = (R, k) => { const ss = Array.from({ length: 16 }, (_, i) => lerp(0.06, 0.985, i / 15) * R.T), g = (m, o) => F(band(ss.map((s) => add(R.at(s, -m), [0.05 * R.w(s), 0.17 * R.w(s)])), ss.map((s) => add(R.at(s, m), [0.05 * R.w(s), 0.17 * R.w(s)]))), M.ink, ` opacity="${o}"`); return g(1.16, ".14") + g(0.98, ".26"); };

export function lusca(o) {
  const { root, k = 120, t = 0, seed = 1 } = o, name = Array.isArray(o.state) ? (o.state[2] >= 0.5 ? o.state[1] : o.state[0]) : o.state ?? "reach", H = stateOf(o.state ?? "reach"), T = o.T ?? tones(o), detail = levelOf(k, o.detail);
  const tg = val(o.target, t), D0 = sub(tg, val(root, t)), side = o.side ?? (hash(seed * 7.3) > 0.5 ? 1 : -1), dir0 = o.dir != null ? val(o.dir, t) : angOf(add(nrm(D0), dirV(o.rootDir ?? angOf(D0)), 0.35));
  const life = o.life ?? 1, dir = dir0 + life * 5 * Math.sin(TAU * t / 3.7 + hash(seed * 9.1) * TAU), pa = (s) => PALM_AT[s] ?? PALM_AT.reach, A = o.anchor ?? (Array.isArray(o.state) && typeof o.state[0] === "string" && typeof o.state[1] === "string" ? mixP(pa(o.state[0]), pa(o.state[1]), clamp(o.state[2])) : pa(typeof name === "string" ? name : "reach"));
  const fv = dirV(dir), rv = [-fv[1], fv[0]], wrist = o.wrist ? val(o.wrist, t) : [tg[0] - (fv[0] * A[0] + rv[0] * A[1]) * k, tg[1] - (fv[1] * A[0] + rv[1] * A[1]) * k];
  const lag = o.lag ?? (typeof o.target === "function" ? (() => { const q = follow((x) => val(o.target, x), t + 0.1, { hz: 1.7, damp: 0.42 }), v = sub(q, tg), l = len2(v), c = 0.9 * k; return l > 0 ? [v[0] * c * Math.tanh(l / c) / l, v[1] * c * Math.tanh(l / c) / l] : v; })() : [0, 0]);
  const LA = len2(sub(wrist, val(root, t))), fat = o.fat ?? clamp(0.5 * LA / (1.6 * k), 0.42, 1);
  const wb = (o.wristBend ?? H.wrist) * (o.bendSide ?? side), PA = o.path ? pathArm(val(o.path, t), wrist, dir, k, t, seed, o.sway ?? 0.3) : null, C = PA ? PA.C : solveArm({ root: val(root, t), wrist, dir: dir + wb * 0.75, rootDir: o.rootDir, via: o.via, k: k, t, seed, sway: (o.sway ?? 0.3) * (life ? 1 : 0), bow: o.bow, lag, fat });
  const ang = angOf(sub(C[44], C[41])), sk = skin(C, PA ? PA.W : (u) => armWidth(u) * k * (u < 0.8 ? lerp(fat, 1, u / 0.8) : 1) * (o.crack ? Math.max(0.05, sm(u / 0.35)) : 1) * (o.slim ? lerp(o.slim, 1, sm(u / 0.42)) : 1), { k, T, detail, strip: (o.strip ?? 62 * (hash(seed * 4.9) > 0.5 ? 1 : -1)) + life * 6 * Math.sin(TAU * t / 4.3 + seed), twist: o.twist ?? 34 * (hash(seed * 2.2) - 0.5), seed, fade: 0.9, rootDark: o.rootDark ?? (PA ? 1 : 0), rootLen: o.rootLen ?? (PA ? 150 : undefined), rootLip: o.rootLip });
  const curl = o.curl ?? (name === "reach" || name === "open" ? [0, 1, 2, 3].map((i) => life * (0.17 + 0.25 * Math.sin(TAU * (t / 2.4 + hash(seed * 1.7)) - i * 0.45))) : null);
  const hd = handDraw(H, wrist, dir, { k, side, T, detail, seed, curl, layer: o.layer, tips: o.tips, tipsW: o.tipsW, thumbW: o.thumbW, tipsBow: o.tipsBow, wrap: o.wrap, trace: o.trace }), tr = detail === "full" ? leftover(o.trace, sk.R, k, T, inkW(k), seed, t) : detail === "simple" && ["cuff", "rope"].includes(o.trace) ? leftover(o.trace, sk.R, k, T, inkW(k), seed, t) : "";
  const pb = hd.palmBack || (detail === "flat" && (o.layer ?? H.lay[0]) === "b"), both = (hd.ink ?? "") + sk.svg, shade = o.shadow ?? !!PA ? contact(sk.R, k) : "", back = shade + (pb ? both : "") + hd.back + (pb ? tr : ""), front = (pb ? "" : both) + hd.front + (pb ? "" : tr);
  if (!o.silent && detail !== "flat") { const owner = o.owner ?? `lusca.a${seed}`, mid = hd.pts.tips[1]; logArm({ owner, shoulder: C[28], elbow: C[36], wrist, k: 1, headH: k, handLen: HAND.len * k, sleeveW: 0.3 * k, cuff: wrist, glove: wrist, creature: true, holding: !!o.holds }); logHand({ owner, wrist, tip: mid, grip: tg, pose: typeof name === "string" ? name : "blend", headH: k, big: true, holds: o.holds, reach: o.reach, touch: o.touch }); }
  return { back, front, svg: back + front, hand: (hd.ink ?? "") + hd.front, pts: { ...hd.pts, target: tg, dir, line: C } };   // hand = the front of the hand without the arm
}

// ================================================= many arms
// the front lip of the hole: everything below it is hidden (the arms come out of the black, never through the sand)
const lipClip = (h, id) => `<clipPath id="${id}"><path d="M-400,-400H1480V${f1(h.cy)}H${f1(h.cx + h.rx)}A${f1(h.rx)},${f1(h.ry)} 0 0 1 ${f1(h.cx - h.rx)},${f1(h.cy)}H-400Z"/></clipPath>`;
export const HOLE0 = { cx: 540, cy: 1660, rx: 440, ry: 105 };
// frame 0, far -> near: palm x, y, k, root (-1..1 of the hole), dir, dark, trace, via (dx, dy from the straight line, in k)
const CROWD0 = [
  { p: [612, 1440], k: 58, r: 0.10, dir: -80, dark: 0.42 }, { p: [492, 1404], k: 66, r: -0.06, dir: -96, dark: 0.38 }, { p: [810, 1450], k: 60, r: 0.40, dir: -62, dark: 0.4 }, { p: [236, 1470], k: 60, r: -0.42, dir: -112, dark: 0.38 },
  { p: [1000, 1380], k: 70, r: 0.62, dir: -62, dark: 0.28, bow: -0.14 }, { p: [74, 1366], k: 74, r: -0.66, dir: -108, dark: 0.26, trace: "cuff", bow: 0.14 }, { p: [700, 1318], k: 76, r: 0.24, dir: -76, dark: 0.26, bow: 0.13 }, { p: [420, 1330], k: 80, r: -0.26, dir: -98, dark: 0.24, bow: -0.13 },
  { p: [668, 1262], k: 88, r: -0.02, dir: -64, dark: 0.18, bow: -0.15, fat: 1.35 }, { p: [430, 1236], k: 92, r: -0.10, dir: -112, dark: 0.15, bow: 0.15, fat: 1.35 },
  { p: [978, 1150], k: 98, r: 0.70, dir: -66, dark: 0.12, trace: "barnacles", bow: 0.15, fat: 1.25 }, { p: [104, 1140], k: 104, r: -0.70, dir: -104, dark: 0.1, trace: "rope", bow: -0.14, fat: 1.25 },
  { p: [922, 1330], k: 104, r: 0.42, dir: -50, dark: 0.06, bow: -0.15, fat: 1.45 }, { p: [168, 1330], k: 104, r: -0.40, dir: -128, dark: 0.05, bow: 0.15, fat: 1.45 },
  { p: [806, 1196], k: 130, r: 0.52, dir: -66, dark: 0.0, trace: "none", bow: 0.15, fat: 1.2 }, { p: [300, 1190], k: 138, r: -0.40, dir: -110, dark: 0.0, trace: "ring", bow: -0.15, fat: 1.2 },
];
export function crowd(n = 12, seed = 1, targets = null, t = 0, o = {}) {
  const h = { ...HOLE0, ...o.hole }, tip = val(o.tip ?? [560, 1040], t), heroK = o.heroK ?? 172, gap = val(o.gap ?? ((x) => lerp(96, 26, sm(x / 1.8))), t), hdir = o.heroDir ?? -93, rise = o.rise ?? 1;
  let list = targets ? targets.map((q, i) => (Array.isArray(q) ? { p: q, k: lerp(50, 130, i / Math.max(1, targets.length - 1)), r: clamp((q[0] - h.cx) / h.rx * 0.8, -0.85, 0.85) } : { ...q, p: q.p ?? [q.x, q.y] })) : CROWD0.slice(Math.max(0, 13 - n)).map((q) => ({ ...q, p: [h.cx + (q.p[0] - 540) * h.rx / 440, q.p[1] + (h.cy - 1660)] }));
  if (o.hero !== false) { const v = dirV(hdir), r = 0.80 * heroK; list.push({ p: [tip[0] - v[0] * (r + gap), tip[1] - v[1] * (r + gap)], k: heroK, r: 0.12, dir: hdir - 5, dark: 0, hero: true, trace: o.heroTrace ?? "none", rootDir: -34, bow: 0 }); }
  const id = uid("lip"), pts = []; let g = "";
  list.forEach((q, i) => {
    const sd = seed * 10 + i, a = i / Math.max(1, list.length - 1), up = q.hero ? 0 : rise * q.k * (0.9 + 0.5 * hash(sd)) * (1 - sm((t + 0.35) / (2.2 + hash(sd + 3)))), root = [h.cx + clamp(q.r * h.rx, -h.rx + 1.5 * q.k * (q.fat ?? 1), h.rx - 1.5 * q.k * (q.fat ?? 1)), h.cy + h.ry * 1.25 + 0.35 * q.k];
    const tgt = [q.p[0] + (q.hero ? 0 : 0.16 * q.k * Math.sin(TAU * t / (3.2 + hash(sd)) + hash(sd * 3) * TAU)), q.p[1] + up + 0.10 * q.k * Math.sin(TAU * t / (2.7 + hash(sd + 1)) + i)];
    const r = lusca({ root, target: tgt, via: q.via, rootDir: q.rootDir ?? -90 + q.r * 16, dir: q.dir ?? -90, state: q.state ?? (q.hero ? "open" : "reach"), k: q.k, t, seed: sd, side: q.side ?? (q.p[0] > tip[0] ? -1 : 1), bow: q.bow ?? (hash(sd * 5) - 0.5) * 0.12, trace: q.trace ?? "none", dark: q.dark ?? 0, darkTo: q.darkTo ?? mix(M.underDeep, M.hole, 0.4), rootDark: 1, rootLen: 2.25 * h.ry, slim: 0.62, rootLip: o.clip === false ? undefined : (p) => { const e = (p[0] - h.cx) / h.rx; return Math.abs(e) < 1 && p[1] < h.cy + h.ry * Math.sqrt(1 - e * e); }, strip: q.strip ?? (q.p[0] > tip[0] ? 1 : -1) * (q.hero ? 66 : 62), fat: q.fat ?? (q.hero ? 0.95 : 1), detail: q.detail ?? (q.k < 125 && q.k >= 60 && !q.trace ? "simple" : undefined) ?? (q.k >= 104 ? "full" : undefined), sway: q.hero ? 0.16 : 0.3, silent: o.silent || q.k < 60, owner: `lusca.c${i}`, curl: q.hero ? [0, 1, 2, 3].map((j) => 0.10 + 0.20 * Math.sin(TAU * t / 2.4 - j * 0.5)) : undefined });
    g += r.svg; pts.push({ ...r.pts, k: q.k, hero: !!q.hero });
  });
  const body = o.clip === false ? g : `${lipClip(h, id)}<g clip-path="url(#${id})">${g}</g>`;
  return { back: body, front: "", svg: body, pts };
}

// points and normals along a line of points
const lineAt = (pts, u) => { const R = resample(pts, 60), i = clamp(u) * 60, a = Math.min(59, Math.floor(i)), p = mixP(R[a], R[a + 1], i - a), v = nrm(sub(R[Math.min(60, a + 2)], R[Math.max(0, a - 1)])); return { p, tan: v, len: R.len }; };

// shot 13: a wood of arms holding the hull still, palms flat against it
export function forest(line, t = 0, o = {}) {
  const n = o.n ?? 8, seed = o.seed ?? 1, k = o.k ?? 112, yF = o.from ?? 2050, L = val(line, t), idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => hash(seed + a * 3.3) - hash(seed + b * 3.3)), pts = []; let far = "", g = "";
  idx.forEach((i, z) => {
    const u = (i + 0.5) / n + (hash(seed + i) - 0.5) * 0.25 / n, q = lineAt(L, u), near = z / (n - 1 || 1), kk = k * lerp(0.74, 1.1, near), up = [q.tan[1], -q.tan[0]][1] < 0 ? [q.tan[1], -q.tan[0]] : [-q.tan[1], q.tan[0]], lt = (o.times ?? [])[i], on = lt == null ? 1 : sm((t - lt + 0.3) / 0.3), sq = lt == null || t < lt ? 0 : Math.exp(-(t - lt) * 9);
    const rest = o.over ?? 0.5, tgt = [q.p[0] - up[0] * kk * ((1 - on) * 2.1 - rest * on), q.p[1] - up[1] * kk * ((1 - on) * 2.1 - rest * on + 0.06 * sq)], dir = angOf(up) + (hash(seed + i * 7) - 0.5) * 34, sd = hash(seed + i * 5) > 0.5 ? 1 : -1;
    const r = lusca({ root: [q.p[0] + (hash(seed + i * 9) - 0.5) * 420 + (540 - q.p[0]) * 0.3, yF + 80 * near], rootDir: -90 + (hash(seed + i) - 0.5) * 40, target: tgt, dir, state: ["open", "flat", on], k: kk, t, seed: seed * 20 + i, side: sd, wristBend: 34, bendSide: (q.p[0] > 540 ? 1 : -1) * (i % 2 ? 1 : -1), dark: lerp(0.3, 0, near), darkTo: M.underDeep, trace: TRACES[(i * 3 + seed) % 8], sway: 0.6, owner: `lusca.f${i}`, life: on > 0.99 ? 0.001 : 0.4 * (1 - on) + 0.001, detail: o.detail ?? (near > 0.35 ? "full" : "simple") });
    if (on > 0.8) { const c = r.pts, sh = [0.05 * kk, 0.09 * kk], a = (on - 0.8) * 5; g += `<g opacity="${f1(3 * a) / 10}"><path d="${oval(add(c.palm, sh), 0.32 * kk, 0.27 * kk, dir)}" fill="${M.ink}"/>` + S(c.knuckles.map((q, j) => `M${P2(add(q, sh))}L${P2(add(c.tips[j], sh))}`).join("") + `M${P2(add(c.palm, sh))}L${P2(add(c.thumb, sh))}`, M.ink, 0.15 * kk) + "</g>"; }   // the whole hand lies on the planks: palm + fingers throw one shadow
    g += r.svg; pts.push({ ...r.pts, k: kk });
  });
  return { back: far, front: g, svg: far + g, pts };
}

// roots[i] = [x, y] or { root, rootDir, via, path, rootDark, ... }; without it the arm runs on until it is outside the frame
const rootOf = (r, def) => (!r ? { root: def() } : Array.isArray(r) || typeof r === "function" ? { root: r, rootDir: null, rootDark: 1, rootLen: 150 } : { rootDir: null, rootDark: 1, rootLen: 150, ...r, root: r.root ?? r.path?.[0] });
// shots 16-19: hands come over the boat's edge one after the other. view "in" = we see the inside of that edge (the arms are behind the wood), "out" = we see the outside (the arms are in front of it)
export function rim(line, times, t = 0, o = {}) {
  const n = times.length, k = o.k ?? 120, seed = o.seed ?? 1, L = val(line, t), outside = (p, v, kk) => { let q = p, i = 0; while (o.deep == null && i++ < 60 && q[0] > -kk && q[0] < 1080 + kk && q[1] > -kk && q[1] < 1920 + kk) q = add(q, v, 0.5 * kk); return q; }, us = o.at ?? times.map((_, i) => (i + 0.5) / n), pts = []; let back = "", front = "";
  times.forEach((t0, i) => { const q = lineAt(L, us[i]), up = q.tan[0] >= 0 ? [q.tan[1], -q.tan[0]] : [-q.tan[1], q.tan[0]], kk = val(o.ks?.[i] ?? k, t), r = edgeGrip(t, { point: q.p, normal: up, t0, k: kk, seed: seed * 30 + i, view: o.view ?? "in", ...rootOf(o.roots?.[i], () => outside(add(add(q.p, up, -(o.deep ?? 5.2) * kk), q.tan, (hash(seed + i * 3) - 0.5) * 3 * kk), [-up[0], -up[1]], kk)), trace: (o.traces ?? TRACES)[(i + seed) % (o.traces ?? TRACES).length], leave: o.leave?.[i], owner: `lusca.r${i}` }); back += r.back; front += r.front; pts.push({ ...r.pts, k: kk, on: t >= t0 }); });
  return { back, front, svg: back + front, pts };
}

// shots 22-23: the walls of the shaft. near arms from the frame's edges, far ones as flat shapes on smaller and smaller rings; every hand follows the light
export function walls(t = 0, o = {}) {
  const n = Math.min(o.n ?? 12, 12), far = Math.min(o.far ?? 6, 6), clear = o.clear === undefined ? { at: [540, 1500], w: 650 } : o.clear, seed = o.seed ?? 1, c = o.centre ?? [540, 900], deep = o.deep ?? [540, 1330], light = val(o.light ?? c, t), lit = clamp(val(o.lit ?? 1, t)), reach = clamp(val(o.reach ?? 0.5, t)), keep = o.keep ?? 235, pts = []; let back = "", front = "";
  for (let i = 0; i < far; i++) {   // the far arms: purple, ringed, out of the dark on both sides of the eye, bent up toward the light
    const L = i % 2 ? 1 : -1, j = i >> 1, ec = clear ? clear.at : [540, 1500], k = [62, 50, 40][j] * (0.92 + 0.16 * hash(seed + i * 3)), end = [ec[0] + L * [410, 290, 160][j] + 30 * (hash(seed + i) - 0.5), ec[1] - [390, 500, 590][j] + 40 * (hash(seed + i * 4) - 0.5)], tw = nrm(sub(light, end)), tg = add(end, tw, k * (0.6 * reach + 0.25 * Math.sin(TAU * t / 3 + i)));
    back = lusca({ root: [ec[0] + L * [640, 610, 560][j], ec[1] + [60, -90, -200][j]], rootDir: L > 0 ? 200 : -20, target: tg, k, t, seed: seed * 7 + i, state: "reach", dir: angOf(tw) + L * 16, side: -L, detail: "simple", strip: L * 62, T: farTone([0.12, 0.26, 0.38][j], lit), silent: true, bow: 0.13 * L, fat: 1 }).svg + back;
  }
  const list = Array.from({ length: n }, (_, i) => { const L = i % 2, j = Math.floor(i / 2), m = Math.ceil(n / 2), y = lerp(-60, 1960, (j + 0.5) / m) + 70 * (hash(seed + i) - 0.5), k = [138, 80, 112, 66, 150][(j + 2 * L) % 5]; return { y, L, k, i }; }).sort((a, b) => a.k - b.k);
  for (const { y, L, k, i } of list) {
    const root = [L ? 1080 + 0.9 * k : -0.9 * k, y], v = sub(light, root), d = len2(v), inn = (3.2 + 1.2 * hash(seed + i * 5)) * k * (0.75 + 0.5 * reach), l = Math.min(inn, d - keep), tw = nrm(v), tg = [root[0] + tw[0] * l, root[1] + tw[1] * l * 0.5 + 40 * (hash(seed + i * 8) - 0.5)], near = clamp(1 - (len2(sub(tg, light)) - 200) / 900);
    if (clear) { const dy = Math.abs(tg[1] - clear.at[1]) / (0.30 * clear.w + 0.8 * k), hx = 0.5 * clear.w * Math.sqrt(Math.max(0, 1 - dy * dy)) + 0.85 * k; if (dy < 1 && Math.abs(tg[0] - clear.at[0]) < hx) tg[0] = clear.at[0] + (L ? 1 : -1) * hx; }   // no hand over the iris
    const r = lusca({ root, rootDir: (L ? 180 : 0) + 40 * (hash(seed + i * 2) - 0.5), target: tg, dir: angOf(sub(light, tg)) + 18 * (hash(seed + i * 6) - 0.5), state: "reach", k, t, seed: seed * 11 + i, side: L ? 1 : -1, trace: TRACES[i % 8], strip: (L ? 1 : -1) * (hash(seed + i) > 0.3 ? 62 : -62), dark: clamp(clamp(0.26 - 0.3 * near) + 0.6 * (1 - lit)), lit: 0.8 * lit * near, bow: 0.09 * (i % 4 < 2 ? 1 : -1), sway: 0.4, silent: o.silent || k < 60, owner: `lusca.w${i}`, detail: o.detail ?? (k > 145 && i % 3 === 0 ? "full" : "simple"), fat: 1 });
    front += r.svg; pts.push({ ...r.pts, k });
  }
  return { back, front, svg: back + front, pts };
}
const farTone = (d, lit) => { const T = tones({ dark: clamp(d + 0.5 * (1 - lit)), darkTo: mix(M.hole, ROOT_DARK, 0.5) }); T.arm = mix(SKIN.armFar, M.hole, clamp(d * 0.6 + 0.5 * (1 - lit))); return T; };

// ================================================= moves: (t, targets) -> { back, front, svg, pts }
// a hand that reaches for `target`, closes on nothing at t0 (4 f) and opens again (20 f)
export function snapAt(t, o) {
  const t0 = o.t0 ?? 0.5, a = sm((t - t0) / (4 / 30)), b = sm((t - t0 - 9 / 30) / (20 / 30)), c = a * (1 - b), dir = val(o.dir ?? -90, t), kick = [0, 0].map((_, i) => dirV(dir)[i] * (o.k ?? 160) * (0.16 * a * Math.exp(-Math.max(0, t - t0 - 0.13) * 5)));
  const free = (x) => { const p = val(o.target, x); return [p[0] + kick[0], p[1] + kick[1]]; };
  return lusca({ ...o, dir, target: typeof o.target === "function" ? free : free(t), anchor: PALM_AT.open, state: ["open", "fist", c], curl: 0.12 * (1 - c), life: o.life ?? 0.5 });
}
const ropeFrame = (line, u, root, prefer) => { const q = lineAt(line, u); let n = [-q.tan[1], q.tan[0]]; const v = prefer ?? sub(q.p, root); if (n[0] * v[0] + n[1] * v[1] < 0) n = [-n[0], -n[1]]; return { ...q, n, dir: angOf(n) }; };
const sideFor = (dir, want, back) => { const f = dirV(dir), r = [-f[1], f[0]], s = r[0] * want[0] + r[1] * want[1] > 0 ? 1 : -1; return back ? s : -s; };   // the side that puts the thumb toward `want`
// a hand closed round a line. view "palm" (the sheet: fingers + thumb in front of the rope, palm behind it) | "back" (the back of the hand to us, thumb behind the rope). t0 = it closes (10 f); without it: closed
export function ropeGrip(t, o) {
  const line = val(o.line, t), k = o.k ?? 120, R = ropeFrame(line, val(o.u ?? 0.5, t), val(o.root, t), o.approach), back = o.view === "back", c = o.t0 == null ? 1 : sm((t - o.t0) / (10 / 30)), st0 = back ? "over" : "rope", dir = R.dir + (o.lean ?? 0);
  const side = o.side ?? sideFor(dir, R.tan[1] < 0 ? R.tan : [-R.tan[0], -R.tan[1]], back), off = (1 - c) * 0.35 * k, f = dirV(dir), tg = [R.p[0] - f[0] * off, R.p[1] - f[1] * off];
  return lusca({ ...o, k, target: tg, anchor: PALM_AT[st0], dir, side, state: [back ? "feel" : "open", st0, c], curl: null, life: o.life ?? 0, lag: o.lag ?? [0, 0], t });
}
// a hand on the boat's edge. point = on the edge, normal = away from the wood (screen, up). It comes up, is over the edge at t0 and lands with a 2 f squash; leave = when it lets go and sinks back
export function edgeGrip(t, o) {
  const k = o.k ?? 120, n = nrm(o.normal ?? [0, -1]), view = o.view ?? "in", inn = view === "in", t0 = o.t0 ?? -9, p = val(o.point, t), up = sm((t - t0 + 0.5) / 0.42), on = sm((t - t0 + 0.09) / 0.13), sq = t < t0 ? 0 : Math.sin(Math.min(1, (t - t0) / (2 / 30)) * Math.PI / 2) * Math.exp(-(t - t0) * 7), gone = o.leave == null ? 0 : sm((t - o.leave) / 0.4), off = gone > 0 ? sm((t - o.leave) / 0.13) : 0;
  const u = on * (1 - off), hh = (inn ? 0.42 : 0.2) * (up * (1 - u)) - 2.1 * (1 - up) - 2.4 * gone * gone, root = o.root ?? add(p, n, -5 * k), side = o.side ?? (hash((o.seed ?? 1) * 7.3) > 0.5 ? 1 : -1);
  const work = t > t0 + 0.4 && !gone ? 0.10 * Math.max(0, Math.sin(TAU * (t - t0) / 1.7 + (o.seed ?? 1))) : 0, S = stateOf(inn ? "edge" : "edgeOut"), H = { ...S, flex: S.flex.map((f, i) => [f[0] + 9 * sq, f[1] + 6 * sq - 10 * work * (1 + Math.sin(i)), f[2]]), spread: S.spread.map((s) => s * (1 + 0.7 * sq)) };
  const tg = add(p, n, k * (hh - 0.07 * sq)), layer = u > 0.55 ? undefined : inn ? "b" : "f";
  if (up <= 0.01 || gone >= 0.99) return { back: "", front: "", svg: "", pts: { target: tg, tips: [tg, tg, tg, tg], palm: tg, wrist: tg, dir: angOf(n), line: [] } };
  return lusca({ ...o, k, root, target: tg, anchor: mixP(PALM_AT.open, PALM_AT[inn ? "edge" : "edgeOut"], u), dir: angOf(n) + 7 * (hash((o.seed ?? 1) * 3) - 0.5), rootDir: o.rootDir === null ? undefined : o.rootDir ?? angOf(n), side, state: [stateOf(inn ? "open" : "feel"), H, u], layer, curl: 0.2 * (1 - u), life: 0, lag: [0, 0], t });
}
// ---- the blind hand: fingertips walk along any list of points (hair, brow, nose, sleeve, then the rope), close on it, or lose it
//   o: points [[x, y]...] or t => points; t0 start; walk { step .25 hh, f 10 }; up = the free side of the surface (default: the root's side); close = s when it shuts on the line (12 f); rip = s when the line is torn out of it
const WIDE = [0.62, 1.08];   // hh across the hand: closed on the rope, sprung open
function feeler(t, o) {
  const k = o.wide ? o.wide / WIDE[o.rip == null ? 0 : 1] : o.k ?? 120, P = val(o.points, t), t0 = o.t0 ?? 0, sp = (o.speed ?? 0.75) * k, R = resample(P, 100), len = R.len, root = val(o.root, t), at = (s) => { const i = clamp(s / len) * 100, a = Math.min(99, Math.floor(i)), q = mixP(R[a], R[a + 1], i - a), ex = s < 0 ? s : s > len ? s - len : 0; return ex ? add(q, nrm(sub(R[Math.min(100, a + 1)], R[Math.max(0, a - (s > len ? 3 : 0))])), ex) : q; };
  const OFF = [0.31, 0.10, -0.11, -0.30], stop = o.close ?? o.stop ?? 1e9, tw = Math.max(0, Math.min(t, stop) - t0), S0 = (o.start ?? 0.34) * k, Smax = len - (o.endGap ?? 0.33) * k, C = 20 / 30, stride = sp * C;
  const body = Math.min(S0 + sp * tw, Smax), land = sm((t - t0 + 0.35) / 0.35), here = [-2, -1, 0, 1, 2].map((i) => at(body + i * 0.17 * k)), mid = here.reduce((a, b) => add(a, b), [0, 0]).map((v) => v / 5), tan = nrm(sub(at(body + 0.45 * k), at(body - 0.45 * k)));
  let n = [tan[1], -tan[0]]; const u0 = o.up ?? sub(root, mid), up = o.up && len2(u0) > 3 ? sub(u0, mid) : u0;   // a direction, or a point on the free side
  if (n[0] * up[0] + n[1] * up[1] < 0) n = [-n[0], -n[1]];
  const dir = angOf([-n[0], -n[1]]) + (o.lean ?? 0), f = dirV(dir), side = o.side ?? sideFor(dir, tan, true), bob = 0.03 * k * Math.sin(TAU * tw / (C / 2)) * (body < Smax ? 1 : 0.2);
  const tips = OFF.map((d, i) => {   // index, middle, ring, little in turn: each foot stands, then swings for 10 f
    const ph = tw / C - i * 0.25, c0 = Math.floor(ph), u = ph - c0, sw = u < 0.5 ? sm(u / 0.5) : 1, stand = (c) => S0 + stride * (c + i * 0.25) + d * k + stride * 0.75, from = Math.max(stand(c0 - 1), S0 + d * k), to = Math.max(stand(c0), S0 + d * k), lim = Smax + d * k, s = lerp(Math.min(from, lim), Math.min(to, lim), sw), lift = to > S0 + d * k && Math.min(from, lim) < lim - 1 && u < 0.5 ? 0.11 * k * Math.sin(Math.PI * u / 0.5) : 0;
    return add(add(at(s), n, lift + 0.028 * k), n, (1 - land) * 0.7 * k); });
  const H = 0.6 * k + bob * 0.5 + (1 - land) * 0.75 * k; let wFeel = add(add(mid, n, H), f, -0.455 * k);   // the wrist that stands over the four tips
  { const rr = [-f[1], f[0]]; for (let q = 0; q < 6; q++) tips.forEach((p, i) => { const kn = add(add(wFeel, f, ROOT[i][0] * k), rr, -ROOT[i][1] * side * k), d = sub(p, kn), l = len2(d), ex = l - 0.93 * FLEN[i] * k; if (ex > 0) wFeel = add(wFeel, d, ex / l * 0.5); }); }   // the hand follows so that every foot can stand
  const c = o.close == null ? 0 : sm((t - o.close) / (12 / 30)), q = at(Math.min(S0 + sp * Math.max(0, stop - t0), Smax)), wGrip = add(q, f, -0.8 * k);
  if (c > 0) { const hold = [0.205, 0.068, -0.068, -0.2].map((d) => add(add(q, tan, d * k), n, -0.035 * k)); for (let i = 0; i < 4; i++) tips[i] = mixP(tips[i], hold[i], c); tips.push(add(add(q, tan, 0.40 * k), n, -0.14 * k)); }   // the pads on the line, the thumb under it
  let op = 0, wrist = mixP(wFeel, wGrip, c), dirN = dir, state = c > 0 ? ["feel", "pads", c] : "feel", layer, anchor = PALM_AT.feel; const held = c > 0.6 && !(o.rip != null && t >= o.rip + 2 / 30);
  if (o.rip != null && t >= o.rip) {   // the rope is torn out: the hand is dragged along, springs open, grabs nothing, draws back
    const d = t - o.rip, a0 = nrm(o.away ?? tan), an = Math.min(0, a0[0] * n[0] + a0[1] * n[1]), aw = add(a0, n, -an), pull = 0.45 * k * Math.sin(clamp(d / 0.16) * Math.PI / 2) * Math.exp(-Math.max(0, d - 0.16) * 6), back = sm((d - 0.8) / 0.8);
    op = sm(d / 0.1); wrist = add(add(wrist, aw, pull), n, (0.40 * k + (o.gap ?? 60)) * op + back * 1.5 * k); dirN = dir + (sideFor(dir, aw, true) * side) * 14 * Math.sin(clamp(d / 0.2) * Math.PI) * Math.exp(-d * 2);
    const sn = sm((d - 0.5) / 0.13) * (1 - sm((d - 0.82) / 0.5)); state = sn > 0 ? [stateOf("spring"), { ...stateOf("fist"), roll: 178, lay: "fff f" }, sn * 0.85] : ["pads", "spring", op]; layer = op > 0.5 ? "f" : undefined;
  }
  return { ...lusca({ ...o, k, target: add(wrist, dirV(dirN), anchor[0] * k), wrist, dir: dirN, side, state, layer, tips: op < 1 ? tips : null, tipsW: land * (1 - op), thumbW: c * (1 - op), tipsBow: 1 - 0.55 * c, curl: null, life: 0, lag: [0, 0], t, wristBend: o.wristBend ?? 12, silent: o.silent }), held, at: q };
}
export const feelPath = (t, o) => feeler(t, { ...o, close: undefined, rip: undefined });
export const closeOnRope = (t, o) => feeler(t, { ...o, close: o.close ?? 0, t0: o.t0 ?? (o.close ?? 0) - 1, rip: undefined });
export const rippedOff = (t, o) => feeler(t, { ...o, rip: o.rip ?? 0, close: o.close ?? (o.rip ?? 0) - 1, t0: o.t0 ?? (o.close ?? (o.rip ?? 0) - 1) - 1 });
// closed round a leg: seg { a: ankle end, b: up the shin, r } in px. t0 = the hand closes (8 f) from open behind it; without it: closed. pull (0..1) = the hold tightens and tugs
export const ANKLE_PATH = [[300, 1000, 70], [120, 1180, 120], [430, 1330, 150], [640, 1620, 70]];   // shots 27-30: out of the hole, over the sand, to the ankle
export function ankleGrip(t, o) {
  const g = val(o.seg, t), path = o.path ? val(o.path, t) : o.root ? null : ANKLE_PATH, k = o.k ?? (path ? 168 : 120), root = path ? path[0] : val(o.root, t), from = path ? path[path.length - 2] : root, ax = nrm(sub(g.b, g.a)), m = mixP(g.a, g.b, o.at ?? 0.5), q = clamp(g.r / k, 0.06, 0.34); let f = [-ax[1], ax[0]]; const v = sub(m, from); if (f[0] * v[0] + f[1] * v[1] < 0) f = [-f[0], -f[1]];
  const dir = angOf(f), c = o.t0 == null ? 1 : sm((t - o.t0) / (8 / 30)), pull = val(o.pull ?? 0, t), side = o.side ?? sideFor(dir, ax, true), tug = 0.05 * pull * Math.sin(TAU * t / 0.9), tg = add(m, f, (-(1 - c) * 0.55 - tug) * k), H = STATES.ankle, w = sm((c - 0.25) / 0.6);
  return lusca({ ...o, k, root, path, target: tg, anchor: [Math.max(0.2 + q, 0.58 - 0.4 * q), 0], dir, side, state: c < 1 ? [stateOf("feel"), H, c] : H, layer: w <= 0.5 ? "f" : undefined, wrap: { edge: add(m, f, g.r), f, w }, curl: null, life: 0, lag: o.lag ?? [0, 0], t });
}
// the arm draws back into the hole with what it holds: from { target, dir } along `path` (points, default straight to the root), gathering speed. pts.target / pts.dir = where the held thing is
export function dragOff(t, o) {
  const t0 = o.t0 ?? 0, dur = o.dur ?? 1.2, u = clamp((t - t0) / dur), e = u * u * (1.6 - 0.6 * u), k = o.k ?? 120, root = val(o.root, t), from = val(o.target, Math.min(t, t0)), path = [from, ...(o.path ?? []), root], q = lineAt(path, e), d0 = o.dir ?? angOf(sub(from, root)), back = angOf([-q.tan[0], -q.tan[1]]), dir = d0 + wrapA(back - d0) * sm(u * 1.6), v = nrm(sub(root, from));
  return { ...lusca({ ...o, k, root: add(root, v, k * 3 * e), target: q.p, dir, state: o.state ?? "rope", curl: null, life: 0, lag: [0, 0], t, fat: o.fat ?? 0.6 }), at: q.p, u };
}

// ================================================= shot 22: the eye. o: at [x, y] the middle, w = width of the opening (px), light 0..1 (from above), look [x, y] -1..1
export function eye(open = 1, t = 0, o = {}) {
  const [cx, cy] = o.at ?? [540, 1500], w = o.w ?? 650, L = clamp(val(o.light ?? 1, t)), op = clamp(open), seed = o.seed ?? 5, look = o.look ?? [0, 0], dk = 1 - L, c = (x, to = M.hole) => mix(x, to, dk * 0.8);
  const H = 0.235 * w * op, U = 24, x = (u, e = 0) => cx + (u - 0.5) * w * (1 + e), sh = (u) => Math.pow(Math.sin(Math.PI * clamp(u)), 0.86), rag = (u, s) => 0.006 * w * (Math.sin(u * 19 + s * 2) + 0.6 * Math.sin(u * 31 + s)) * Math.sin(Math.PI * clamp(u)), tilt = (u) => 0.020 * w * Math.cos(Math.PI * u), lidY = (u, s) => cy + s * H * sh(u) * (s < 0 ? 1.06 : 0.94) + tilt(clamp(u)) + rag(u, s) * op, iw = clamp(w * 0.0062, 1.5, 5), ink = mix(M.ink, M.hole, dk * 0.6);
  const edge = (s, e = 0, dy = 0) => Array.from({ length: U + 1 }, (_, i) => [x(i / U, e), lidY(i / U, s) + dy]);
  // the lids are arms: heavy ringed folds that lie over each other. q = points [x, y] in w from the middle (y without the opening), th = thickness in w, strip = which way the rings sit
  const fold = (s, j, q, th, strip, dark, taper = 0.42, det = "simple") => {
    const sp = smooth(q).map(([a, b], i, l) => { const u = i / (l.length - 1), br = 0.007 * w * Math.sin(TAU * (t / 4.2) + j * 1.3 + u * 3) * Math.sin(Math.PI * u); return [cx + a * w, cy + b * w + s * H * sh(a / 1.24 + 0.5) + br + tilt(clamp(a + 0.5))]; });
    const C = resample(sp, 40), Wf = (u) => Math.max(1, th * w * (0.9 + 0.12 * Math.sin(u * 5 + j)) * Math.pow(Math.sin(Math.PI * clamp(u, 0.004, 0.996)), taper)), T = tones({ dark: clamp(dk * 0.86 + dark), darkTo: mix(M.hole, ROOT_DARK, 0.5), lit: L * (s < 0 ? 0.06 : 0) });
    return skin(C, Wf, { k: 0.12 * w, T, detail: det, strip, twist: 10, seed: seed + j * 3 + (s > 0 ? 40 : 0), iw }).svg; };
  // far, wide folds first; the last of each side is the lid itself
  const UP = [[[[-0.98, 0.10], [-0.62, -0.20], [-0.12, -0.36], [0.40, -0.29], [0.98, 0.06]], 0.20, 118, 0.30], [[[-0.90, -0.02], [-0.42, -0.25], [0.06, -0.245], [0.52, -0.09], [0.92, 0.13]], 0.17, -124, 0.16], [[[-1.0, 0.16], [-0.48, -0.03], [-0.10, -0.135], [0.34, -0.15], [1.02, -0.10]], 0.15, 121, 0.06]];
  const DN = [[[[-0.98, -0.08], [-0.52, 0.22], [0.02, 0.35], [0.50, 0.27], [0.98, -0.04]], 0.19, -120, 0.34], [[[-0.92, -0.12], [-0.50, 0.07], [-0.04, 0.215], [0.44, 0.23], [0.90, 0.08]], 0.16, 122, 0.2]];
  const LID = (s) => fold(s, 5, s < 0 ? [[-0.98, 0.13], [-0.50, -0.005], [0, -0.062], [0.46, -0.022], [0.98, 0.12]] : [[-1.0, -0.07], [-0.52, 0.020], [0, 0.058], [0.46, 0.022], [1.0, -0.10]], s < 0 ? 0.125 : 0.112, s < 0 ? -118 : 116, s < 0 ? 0 : 0.08, 0.36, s < 0 ? "full" : "simple");
  let g = ""; const rim = (s, m) => Array.from({ length: 17 }, (_, i) => { const u = i / 16; return [cx + (u - 0.5) * 1.9 * w, cy + s * (H * sh((u - 0.5) * 1.5 + 0.5) + m * w * Math.pow(Math.sin(Math.PI * u), 0.6) * (0.93 + 0.14 * hash(seed + i * 3 + s)))]; });
  g += F(band(rim(-1, 0.40), rim(1, 0.38)), mix(ROOT_DARK, M.hole, 0.25 + 0.6 * dk));
  UP.slice(0, 2).forEach((q, j) => { g += fold(-1, j, ...q, 0.42, j ? "full" : "simple"); }); DN.forEach((q, j) => { g += fold(1, j, ...q); }); g += fold(-1, 2, ...UP[2]);
  g += F(band(edge(-1, 0.22, -0.012 * w), edge(1, 0.22, 0.012 * w)), ink);   // the dark corners
  if (op > 0.02) {
    const id = uid("e"), alm = band(edge(-1, 0.02), edge(1, 0.02)), ci = (x) => mix(x, M.hole, Math.pow(dk, 2.4)), ir = ci(IRIS), id2 = ci(IRIS_RIM), px = cx + look[0] * 0.07 * w, py = cy + look[1] * 0.05 * w, gl = 0.03 * w; let wv = "", sl = "";
    for (let r = 0; r < 12; r++) { const y0 = cy - 0.25 * w + r * 0.045 * w, a = 0.0115 * w, p = []; for (let i = 0; i <= 26; i++) p.push([px + (i / 26 - 0.5) * w * 1.1, y0 + a * (0.6 + 0.5 * Math.sin(i * 0.4 + r)) * Math.sin(i * 1.45 + r * 1.9 + 0.5 * Math.sin(t * 0.8 + r)) + (y0 - cy) * 0.12 * Math.cos((i / 26 - 0.5) * 3)]); if (r % 2) wv += curve(p); else sl += curve(p); }
    const pw = 0.30 * w, ph = Math.min(H * 0.42, lerp(0.085, 0.043, sm(op)) * w) * (1 + 0.05 * Math.sin(t * 1.7)), pup = Array.from({ length: 21 }, (_, i) => (1 - Math.cos(Math.PI * i / 20)) / 2), lens = (s, m = 1) => pup.map((u) => [px + (u - 0.5) * 2 * pw * (1 + (m - 1) * 0.3), py + s * ph * m * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.72)]);
    const side = (s, a, b2) => band([[px + s * a * w, cy - 0.3 * w], [px + s * (a + 0.035) * w, cy], [px + s * a * w, cy + 0.3 * w]], [[px + s * b2 * w, cy - 0.3 * w], [px + s * b2 * w, cy], [px + s * b2 * w, cy + 0.3 * w]]);
    g += `<clipPath id="${id}"><path d="${alm}"/></clipPath><path d="${alm}" fill="${ir}"/><g clip-path="url(#${id})">` + F(band(edge(1, 0.1, 6), edge(1, 0.1, -0.085 * w)), id2, ' opacity=".38"') + S(wv, id2, 0.010 * w, ' opacity=".8"') + S(sl, id2, 0.005 * w, ' opacity=".6"') + F(side(-1, 0.36, 0.6) + side(1, 0.36, 0.6), id2, ' opacity=".55"') + S([-1, 1].map((s) => curve([[px + s * 0.36 * w, cy - 0.3 * w], [px + s * 0.395 * w, cy], [px + s * 0.36 * w, cy + 0.3 * w]])).join(""), id2, 0.012 * w) + F(band(lens(-1, 1.55), lens(1, 1.55)), id2, ' opacity=".55"') + F(band(lens(-1), lens(1)), c("#07060c")) + F(band(edge(-1, 0.1, -8), edge(-1, 0.1, 0.034 * w)), ink, ' opacity=".5"') + (L > 0.05 && o.glint !== false ? F(`M${P2([px - 0.15 * w - gl, py - 0.068 * w])}q${f1(gl * 0.2)},${f1(-gl)} ${f1(gl)},${f1(-gl * 0.95)}t${f1(gl * 0.85)},${f1(gl * 0.9)}t${f1(-gl * 0.9)},${f1(gl * 0.85)}t${f1(-gl * 0.95)},${f1(-gl * 0.8)}Z`, E.glint, ` opacity="${f1(L * 10) / 10}"`) : "") + `</g>` + S(alm, ink, iw * 1.6);
  }
  g += LID(1) + LID(-1);
  if (op <= 0.02) g += S(curve(edge(1, 0.02)), ink, iw * 2);
  return { back: "", front: g, svg: g, box: [cx - w, cy - H - 0.45 * w, cx + w, cy + H + 0.45 * w] };
}

// ================================================= shot 8: something turns in the black. o: cx, cy, rx, ry of the hole on screen; period 6 s; follow [x, y] = it leans toward this point (the boat)
export function holeShadow(t = 0, o = {}) {
  const { cx = 540, cy = 1000, rx = 465, ry = 465 } = o, a0 = TAU * t / (o.period ?? 6) * (o.turn ?? 1), id = uid("s"), lean = o.follow ? nrm(sub(o.follow, [cx, cy])) : [0, 0], sq = ry / rx, c1 = mix(M.hole, M.holeWall, o.amt ?? 0.62), c2 = mix(M.hole, M.holeWall, (o.amt ?? 0.62) * 0.5), X = (r, a) => [cx + (Math.cos(a) * r + lean[0] * 0.10) * rx, cy + (Math.sin(a) * r + lean[1] * 0.10) * rx * sq];
  let far = "", nearr = "", sk = "";
  for (let i = 0; i < 3; i++) { const p = []; for (let j = 0; j <= 26; j++) { const u = j / 26, r = 0.04 + [0.86, 0.66, 0.80][i] * Math.pow(u, 0.8) * (0.96 + 0.05 * Math.sin(TAU * t / 3 + i * 2)), a = a0 + [0, 1.75, 3.9][i] + [3.1, 2.1, 2.6][i] * u + 0.22 * Math.sin(TAU * (t / 2.6 - u) + i); p.push(X(r * (1 - 0.18 * Math.max(0, u - 0.8) * 5), a)); }
    const C = resample(p, 40), Wf = (u) => rx * ([0.27, 0.22, 0.24][i] * Math.pow(1 - u, 0.8) + 0.007), R = ribbonFrame(C, Wf), ss = Array.from({ length: 27 }, (_, q) => R.T * q / 26); nearr += band(ss.map((s) => R.at(s, -1)), ss.map((s) => R.at(s, 1))); far += band(ss.map((s) => add(R.at(s, -1.25), [0.02 * rx, 0.03 * rx])), ss.map((s) => add(R.at(s, 1.25), [0.02 * rx, 0.03 * rx]))); marks(R, R.T * 0.12, R.T * 0.86, 0.42).forEach((s) => { const w = R.w(s) * 0.1; sk += oval(R.at(s, 0.5), w, w * 0.8 * sq, R.ang(s)); }); }
  const body = `<clipPath id="${id}"><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath><g clip-path="url(#${id})">` + F(far, c2) + F(nearr, c1) + F(sk, mix(c1, M.holeWallLit, 0.2)) + [0.30, 0.19].map((q, j) => F(curve([...Array.from({ length: 13 }, (_, i) => X(q * (0.85 + 0.3 * hash(j * 20 + i % 12)), i / 12 * TAU + a0 * 0.5))]) + "Z", j ? M.hole : mix(M.hole, c1, 0.45))).join("") + `</g>`;
  return { back: body, front: "", svg: body };
}

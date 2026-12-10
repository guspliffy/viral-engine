// Rawhead and Bloody Bones: RAWHEAD, the creature (B6 hero, T-B6, 10 Dec 2026). Spec: rawhead/design/DESIGN.md section 1 (1.1-1.12),
// DECISIONS.md (stairs rise 23.6 / going 20 from legend-rawhead-sets GEO; the 1.10 arm re-solved on them), DESIGN-SETS-2.md row B6.
// Only these pieces are ever drawn: the face in the crack, hand pieces, one arm; the crouch is for the Codex sheet / glimpses.
// Deterministic: hash() seeds + t only. No own arm solver for the strike (keyframed joints, 2-bone IK only between fixed joint pairs).
//
// FACE = Fable (design + code, 10 Dec 2026), drawn to the approved sheet design/codex/rawhead-sheet-b: ONE skull silhouette, wine-red leaf marks
// (shade tone, never orange), big tilted socket wedges with PINPOINT eye dots (no pupil, no lid), no lips, long bare human teeth, neck cords under
// the jaw. Board: legend-rawhead-face-board.mjs. The ARM lives in legend-rawhead-arm.mjs and imports from here: palette, lightOf, filmT, mixc,
// smoothD, hull2, ribbon, resample, pw, jit, leafPts, leafD (stable names). t = seconds in the shot; film time = look.mjs SHOT_T (board seconds).
// faceDoor(beat, t) -> { crack, swing } the set door for a face beat (crack 1.0 = 14 cm; 0.64 in shot 17; shot 26 swings to 40 cm): pass it to room().
// L16_TIMES = vo/L16.words.json x L16_STRETCH 1.25 from the start of shot 17 (board 54.29). rawhead() also returns faceH, box [x0,y0,x1,y1], crack, swing.
//
// ============================== USAGE ==============================
// import * as RC from "./legend-rawhead-creature.mjs";   RC.resetIds() once per <svg>.
// UNITS  world = the set's plan cm (x east, y south, h up; legend-rawhead-sets GEO); creature space cm (head: origin between the sockets,
//        +y down, +z toward the viewer); t = seconds from the START OF THE BEAT'S SHOT (shot 1 = film 0.0, 2 = 2.6, 3 = 5.3, 6 = 16.4,
//        7 = 20.3, 17 = 47.6, 20 = 53.9, 21 = 55.1, 22 = 56.4, 25 = 68.3, 26 = 70.6; SHOTS[n].t). Screen px from cam.project (k = px per cm).
// rawhead(LK, cam, t, beat, st = {}) -> { svg (masked face, put it where the set's inside goes), fog (draw after r.leaf: it is outside
//        the crack), eyes [px], k, toString() = svg + fog }
//   beat  "eye"   shot 1 (2.6 s): yaw 20 pitch 14 tilt 8, eye on the viewer, 0.4 s to Tom (8 f + 1 f overshoot), 0.6-2.4 s rises 9 + pitch 22,
//                 fog from 1.2 s.
//         "slide" shot 2 (2.7 s): fog 0.1-1.6, 1.0-1.6 slides back 12 / down 20, lit 1 -> 0, the eye dots lag 4 f.
//         "speak" shot 17 (2.2 s, fire light): mouth shapes of L16 (1.6), eyes on Tom's bed, glow 1.
//         "up"    shot 26 (1.5 s): f0-6 dots snap up to Granny, f4-34 yaw 20 -> st.yaw1 (35: toward Granny UPPER RIGHT), pitch 22 -> 40,
//                 tilt 8 -> -6, tooth row bows, sockets -> slits; f30-45 in-breath; lit 1 -> 0 over f40-45: two eye dots + 5 tooth glints stay.
//   st    crack / swing (default faceDoor(beat, t); the set door; slitMask + the door-edge shadow band), ax 291 / ay 74 / ah 60 (world point of the head
//         origin at rest, cm; the head stands 6 behind the door plane y 83), light "" | "F" | "M" (palette 1.2; default by beat),
//         glow (0..1, default LT.level("eyes", film t) / 0.8), lit (0..1 override), mouth [[t, shape], ...] (speak; default L16_TIMES = vo L16.words.json
//         + L16_AT 0.05 s), fogAge s (override), mask false (draw unmasked), black false (no cupboard-black rect), yaw1 35.
// arm(LK, cam, t, beat, target = {}) -> { back, front, toString(), W, E, S (world), px {S, E, W, tip} }  back = arm + palm + finger roots
//        (draw it BEFORE Tom / the stair treads that cover it), front = fingertips, thumb, nails over the shin (draw AFTER Tom's leg).
//   beat  "under"   shot 3 (3.7 s) + shot 4 (t 3.7-4.5): fingers under the door (1.9): middle +4 f index +8 f little, 3 pulls of 5 cm,
//                   tips <= 16 cm out, scratch lines stay; t > 3.7 slide back 16 cm in 0.8 s, nails last.  target.door {crack, u 28}
//         "pinch"   shot 6 (evening): thumb + index nail tips close on target.shard [x,y,h] at target.at (0.8 s) in 3 f, jerk 6 cm in 3 f.
//         "nail"    shot 7 (evening): one nail + 3 cm of fingertip over the door's free edge at h 60; on target.jug (1.0 s): lift 1 (4 f),
//                   tap (2 f), slide 2 down (10 f), pale scratch.  target.door {crack 0.2}
//         "strike"  shot 20 (1.2 s): f0-10 out of window 4 lengthwise at 130 deg, f10-13 held open, f13-18 strike, f18-22 close (index,
//                   middle, little, thumb), f24-28 tug 1 (6 cm down the slope).
//         "drag"    shot 21: tug 2 at t 0.7 (6 cm in 4 f).   "hold" shots 22-24: breathing widths +-4 %, nails lift 1 cm on target.lift s.
//         "release" shot 25 (2.3 s): f12 thumb, f15 little, f18 middle, f21 index open (4 f each), press marks fade 1 s, f24-40 slides 20
//                   down the slope, f40-69 folds back to window 4 elbow first (<= 1.9 cm / f).
//   target ankle [x, y, h] Tom's held ankle joint, WORLD cm, AS DRAWN THIS FRAME (tugs included: Tom's board adds tugOffset(beat, t));
//          default ANKLE0 = [227, 62, 148.6] (tread 6: ball on the tread, heel 4 over the nosing); sole (tread 6 top 141.6), fwd 1 (Tom faces
//          +x up the stair), r 2.8 (shin half width), light, lit, rim (0..1 Granny's candle rim, shots 22-24).
// tugOffset(beat, t) -> [dx, 0, dh] world cm: how far the held ankle has been pulled (0 / -6 / -12 cm down the nosing slope).
// pinchShard(t, target) -> [dx, dy, dh]: the shard's jerk (6 cm into the crack).   boneRoll(t) -> 3 x { d cm, rot deg } (shot 2 t; B3 bones).
// crouch(LK, cam, t, st) -> svg: the body silhouette on the bone heap (1.12; st.at [x,y,h] heap point, default [275, 40, 0]); st.mode
//        "full" (Codex / cover: silhouette + rim + eyes) | "glint" (shot 15b: one wet glint + the eye dot in the black, nothing else).
// GRIP   the strike's hand: gripTarget (contacts.mjs) puts the wrist so the grip point (11.5 cm along the hand: the palm's far end, where the
//        fingers wrap) lands on the Achilles at v 0.36 hh (Tom hh 26); the wrist is un-projected onto the arm plane y = ankle y.
// LOGS   logHead (face), logArm (owner "rawhead.arm", creature, side) + logHand (same owner) for every drawn arm, logHand cover "door" /
//        "door edge" / "crack" for the hand pieces, logProp for the shard (pinch).
import { hash, INK } from "./legend.mjs";
import { logArm, logHand, logHead } from "./limbs.mjs";
import { gripTarget, logProp } from "./contacts.mjs";
import { slitMask, GEO, SHOTS } from "./legend-rawhead-sets.mjs";
import { LT, RH, RH_ALPHA, SHOT_T as BOARD_T } from "./legend-rawhead-look.mjs";

let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `rc${p}${UID++}`;
export const BEATS = { face: ["eye", "slide", "speak", "up"], arm: ["under", "pinch", "nail", "strike", "drag", "hold", "release"] };
export const BEAT_DUR = { eye: 2.69, slide: 2.95, speak: 1.56, up: 1.5, under: 4.5, pinch: 1.6, nail: 2.0, strike: 1.2, drag: 1.3, hold: 3.2, release: 2.3 };
export const BEAT_SHOT = { eye: 1, slide: 2, speak: 17, up: 26, under: 3, pinch: 6, nail: 7, strike: 20, drag: 21, hold: 22, release: 25 };

// ---------------------------------------------------------------- small helpers
const D2R = Math.PI / 180, FR = 1 / 30;
const F2 = (v) => Math.round(v * 100) / 100;
const pt = (p) => `${F2(p[0])},${F2(p[1])}`;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => cl((t - a) / (b - a));
const jit = (s, a) => (hash(s) * 2 - 1) * a;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]), nrm = (a) => mul(a, 1 / (len3(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const n2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const mixc = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * cl(u)).toString(16).padStart(2, "0")).join(""); };
function smoothD(P, closed = true, k = 0.5) {
  const n = P.length; if (n < 3) return "M" + P.map(pt).join("L") + (closed ? "Z" : "");
  const g = (i) => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pt(P[0])}`; const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) * k / 3, p1[1] + (p2[1] - p0[1]) * k / 3], c2 = [p2[0] - (p3[0] - p1[0]) * k / 3, p2[1] - (p3[1] - p1[1]) * k / 3];
    d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`; }
  return d + (closed ? "Z" : "");
}
function hull2(P) {
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// one closed outline round a screen polyline; w(s) = half width px at s 0..1; round end caps
function ribbon(sp, wL, wR = wL, capS = false, capE = true) {
  const n = sp.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(n - 1, i + 1)], d = n2([b[0] - a[0], b[1] - a[1]]), nl = [d[1], -d[0]], s = i / (n - 1);
    L.push([sp[i][0] + nl[0] * wL(s), sp[i][1] + nl[1] * wL(s)]); R.push([sp[i][0] - nl[0] * wR(s), sp[i][1] - nl[1] * wR(s)]); }
  const e = sp[n - 1], dE = n2([e[0] - sp[n - 2][0], e[1] - sp[n - 2][1]]), s0 = sp[0], d0 = n2([sp[1][0] - s0[0], sp[1][1] - s0[1]]);
  const ce = capE ? [[e[0] + dE[0] * (wL(1) + wR(1)) * 0.42, e[1] + dE[1] * (wL(1) + wR(1)) * 0.42]] : [];
  const cs = capS ? [[s0[0] - d0[0] * (wL(0) + wR(0)) * 0.42, s0[1] - d0[1] * (wL(0) + wR(0)) * 0.42]] : [];
  return { poly: L.concat(ce, R.slice().reverse(), cs), L, R };
}
const pw = (knots) => (s) => { for (let i = 0; i < knots.length - 1; i++) if (s <= knots[i + 1][0]) { const u = (s - knots[i][0]) / Math.max(1e-6, knots[i + 1][0] - knots[i][0]); return lerp(knots[i][1], knots[i + 1][1], sm(u)); } return knots[knots.length - 1][1]; };
const path = (d, fill, o = "") => `<path d="${d}" fill="${fill}"${o}/>`;
const XY = (q) => [q.x, q.y];

// ---------------------------------------------------------------- palette (DESIGN 1.2 via look.mjs RH: rh<base><suffix>)
const LIDX = { "": 0, F: 1, M: 2, E: 3 };
function palette(LK, suf = "") {
  const i = LIDX[suf] ?? 0, M = LK?.M ?? {}, o = { suf };
  for (const b of Object.keys(RH)) { const j = RH[b].length > i ? i : 0; o[b] = (typeof M["rh" + b + (RH[b].length > i ? suf : "")] === "string" ? M["rh" + b + (RH[b].length > i ? suf : "")] : RH[b][j]); }
  o.A = RH_ALPHA[suf === "F" ? "fire" : suf === "M" ? "morn" : "candle"];
  o.black = "#0d0714"; o.hair = "#2a0c18"; o.scratch = "#c9b99a"; o.press = "#f9e3d2";
  return o;
}
const lightOf = (beat) => (beat === "speak" ? "F" : beat === "pinch" || beat === "nail" ? "E" : "");
// board seconds (look.mjs SHOT_T, TIMING.md): shot n starts at BOARD_T[n - 1]
const filmT = (beat, t) => (BOARD_T[(BEAT_SHOT[beat] ?? 1) - 1] ?? 0) + t;

// ================================================================ THE FACE (1.3-1.7)
// rows: y, half width, front z (at x 0), back z   (crown -13, chin +17; cranium 12 at -6, temples 10.2 at +1, cheekbones 11.5 at +4.5,
// jaw hinge 9.6 at +8, chin 4.2 at +16; depth nape to brow 21)
const ROWS = [[-13, 3.2, -5.5, -12], [-12, 6.4, -2.5, -14.5], [-10, 9.6, 0.2, -17], [-6, 12, 2.4, -18.5], [-2, 11.2, 3.1, -18], [1, 10.2, 2.2, -16.5],
  [4.5, 11.5, 3.6, -13.5], [8, 9.6, 4.6, -9.5], [12, 7.4, 4.8, -6.5], [16, 4.2, 3.8, -2.5], [17, 2.1, 2.7, -0.5]];
function rowAt(y) {
  if (y <= ROWS[0][0]) return { hw: ROWS[0][1], zf: ROWS[0][2], zb: ROWS[0][3] };
  for (let i = 0; i < ROWS.length - 1; i++) { const a = ROWS[i], b = ROWS[i + 1]; if (y <= b[0]) { const u = (y - a[0]) / (b[0] - a[0]); return { hw: lerp(a[1], b[1], u), zf: lerp(a[2], b[2], u), zb: lerp(a[3], b[3], u) }; } }
  const z = ROWS[ROWS.length - 1]; return { hw: z[1], zf: z[2], zb: z[3] };
}
const surfZ = (x, y) => { const r = rowAt(y), zm = (r.zf + r.zb) / 2, q = cl(1 - (x / r.hw) ** 2); return zm + (r.zf - zm) * Math.sqrt(q); };

// mouth shapes (1.6): jaw drop cm, tongue, lower jaw slide (+ forward)
export const SHAPES = { shut: { d: 0 }, breath: { d: 0.6 }, TH: { d: 0.9, tg: "TH" }, T: { d: 1.4, tg: "T" }, A: { d: 3.6, tg: "A" }, O: { d: 2.4, sl: 0.5 }, V: { d: 0.5, sl: -0.7 }, R: { d: 1.2, tg: "R" } };
// "The cat knocked it over" TH-breath / T-A-T / T-A-T-T / breath-T / O-V-R; R held 0.4 s, then shut over 10 f.
// Times = vo/L16.words.json (Whisper: The 0-.174, cat .174-.417, knocked .417-.696, it .696-.87, over .87-1.113) + L16_AT (line start in shot 17).
export const L16_AT = 0, L16_STRETCH = 1.25;   // L16 starts with shot 17 (board 54.29) and is slowed 0.8x in the mix
export const L16_TIMES = [[0, "TH"], [0.11, "breath"], [0.174, "T"], [0.25, "A"], [0.36, "T"], [0.417, "T"], [0.49, "A"], [0.59, "T"], [0.65, "T"], [0.70, "breath"], [0.80, "T"],
  [0.87, "O"], [0.98, "V"], [1.05, "R"], [1.45, "shut"]].map(([t, k]) => [Math.round((t * L16_STRETCH + L16_AT) * 1000) / 1000, k]);
export function mouthAt(t, list = L16_TIMES) {
  let i = -1; for (let j = 0; j < list.length; j++) if (t >= list[j][0]) i = j;
  if (i < 0) return { d: 0, sl: 0, tg: null };
  const cur = SHAPES[list[i][1]], prev = i > 0 ? SHAPES[list[i - 1][1]] : SHAPES.shut, dur = list[i][1] === "shut" ? 10 * FR : 2 * FR, u = sm(seg(t, list[i][0], list[i][0] + dur));
  return { d: lerp(prev.d, cur.d, u), sl: lerp(prev.sl ?? 0, cur.sl ?? 0, u), tg: u > 0.5 ? cur.tg ?? null : prev.tg ?? null };
}

// the pose of the face for a beat at t (s from the shot start)
const TOM = [1.2, -1.2];   // gaze offset (cm in the socket) on Tom: 1.7 up-right (shot 1 end pose)
export function facePose(beat, t, st = {}) {
  const f = t / FR, p = { yaw: 20, pitch: 14, tilt: 8, rise: 0, back: 0, gaze: [0, 0], lit: 1, mouth: { d: 0, sl: 0, tg: null }, fogAge: -1, inhale: 0, upF: 0, half: 0, dot: 1 };
  if (beat === "eye") {
    const r = sm(seg(t, 0.6, 2.4)); p.rise = 9 * r; p.pitch = -22 + 8 * r; p.yaw = 24; p.scale = 1.12;   // frame0 camera is low (h 12): the face tips DOWN at the viewer, drawn 12 % larger
    const u = sm(seg(f, 12, 20)); p.gaze = f < 20 ? [TOM[0] * u, TOM[1] * u] : f < 21 ? [TOM[0] * 1.12, TOM[1] * 1.12] : TOM.slice();
    p.inhale = t < 1.2 ? Math.sin(Math.PI * t / 1.2) : 0; p.fogAge = t - 1.2;
  } else if (beat === "slide") {
    const u = sm(seg(t, 1.0, 1.6)); p.rise = 9 - 20 * u; p.back = 12 * u; p.pitch = 22; p.gaze = TOM.slice(); p.lit = 1 - u; p.fogAge = t - 0.1;
    p.dot = 1 - seg(t, 1.6 + 4 * FR, 1.8);
  } else if (beat === "speak") {
    p.yaw = 14; p.pitch = 12; p.tilt = 6; p.rise = 4; p.gaze = [1.3, 0.25]; p.mouth = mouthAt(t, st.mouth);
  } else if (beat === "up") {
    const g = sm(seg(f, 0, 6)), h = sm(seg(f, 4, 34)); p.rise = 9;
    p.gaze = [lerp(TOM[0], 1.45, g), lerp(TOM[1], -1.6, g)];
    p.yaw = lerp(20, st.yaw1 ?? 35, h); p.pitch = lerp(22, 40, h); p.tilt = lerp(8, -6, h); p.upF = h; p.half = sm(seg(f, 8, 34));
    p.inhale = seg(f, 30, 45) > 0 && f < 45 ? 1 : 0; p.lit = 1 - seg(f, 40, 45);
  }
  for (const k of ["yaw", "pitch", "tilt", "scale", "rise", "back"]) if (st[k] != null) p[k] = st[k];
  if (st.lit != null) p.lit = st.lit;
  if (st.fogAge != null) p.fogAge = st.fogAge;
  return p;
}

function headXf(cam, A, p) {
  const cy = Math.cos(p.yaw * D2R), sy = Math.sin(p.yaw * D2R), cp = Math.cos(p.pitch * D2R), sp = Math.sin(p.pitch * D2R), ct = Math.cos(p.tilt * D2R), stl = Math.sin(p.tilt * D2R);
  const PV = [0, 1, -8];
  const rd = (q) => { let [x, y, z] = q; [x, y] = [x * ct - y * stl, x * stl + y * ct]; [y, z] = [y * cp - z * sp, y * sp + z * cp]; [x, z] = [x * cy + z * sy, -x * sy + z * cy]; return [x, y, z]; };
  const K = p.scale ?? 1, world = (q) => { const r = mul(add(rd(sub(q, PV)), PV), K); return [A[0] + r[0], A[1] + r[2], A[2] - r[1]]; };
  const dirW = (q) => { const r = rd(q); return [r[0], r[2], -r[1]]; };
  const P = (q) => cam.project(world(q));
  const facing = (q, nl) => dot(nrm(dirW(nl)), nrm(sub(cam.C, world(q))));
  return { world, dirW, P, facing };
}
const normalAt = (x, y) => { const r = rowAt(y); return nrm([(x / r.hw) * 1.1, y < -7 ? -0.6 : y > 13.5 ? 0.5 : 0, Math.sqrt(cl(1 - (x / r.hw) ** 2)) + 0.25]); };

// ---------------------------------------------------------------- shared drawing helpers (the arm lib imports these: names are stable)
// leafPts(c, ang, L, Wd) -> [tip, side, tip, side] (any 2D space); leafD(those 4 points, already in screen px) -> a POINTED leaf path (2 arcs).
const leafPts = (c, ang, L, Wd) => { const d = [Math.cos(ang), Math.sin(ang)], n = [-d[1], d[0]]; return [[c[0] - d[0] * L / 2, c[1] - d[1] * L / 2], [c[0] + n[0] * Wd / 2, c[1] + n[1] * Wd / 2], [c[0] + d[0] * L / 2, c[1] + d[1] * L / 2], [c[0] - n[0] * Wd / 2, c[1] - n[1] * Wd / 2]]; };
const leafD = ([a, n1, b, n2]) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c1 = [2 * n1[0] - m[0], 2 * n1[1] - m[1]], c2 = [2 * n2[0] - m[0], 2 * n2[1] - m[1]]; return `M${pt(a)}Q${pt(c1)} ${pt(b)}Q${pt(c2)} ${pt(a)}Z`; };
// closed polyline -> n points evenly spaced along it
function resample(P, n) {
  const m = P.length, len = [0]; for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % m]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const tot = len[m], o = []; let j = 0;
  for (let i = 0; i < n; i++) { const d = tot * i / n; while (j < m - 1 && len[j + 1] < d) j++; const a = P[j], b = P[(j + 1) % m], u = (d - len[j]) / Math.max(1e-6, len[j + 1] - len[j]); o.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); }
  return o;
}
export { palette, lightOf, filmT, mixc, smoothD, hull2, ribbon, resample, pw, jit, leafPts, leafD };

// the set door for a face beat: crack 1.0 = 14 cm (shots 1, 2, 26), 0.64 = 9 cm (shot 17); shot 26 f30-45 swings 14 -> 40 cm
export function faceDoor(beat, t) { return { crack: beat === "speak" ? 0.64 : 1, swing: beat === "up" ? 0.68 * sm(seg(t / FR, 30, 45)) : beat === "eye" ? SHOTS[1].swing ?? 0 : 0 }; }

// teeth (1.4, drawn a little larger as on the approved sheet): [width, length] from the centre outward, per side
// FABLE-CHECK 2: LONG NARROW teeth (length : width >= 1.7 everywhere), square tips, 5 per side up and down; canine = index 2
const UP_T = [[1.35, 3.1], [1.3, 2.9], [1.35, 3.5], [1.25, 2.7], [1.2, 2.5]], LO_T = [[1.25, 2.3], [1.25, 2.3], [1.3, 2.5], [1.25, 2.2], [1.2, 2.1]], T_GAP = 0.12;
const SOCK = [[-2.5, -0.75], [-1.0, -2.0], [1.2, -1.55], [2.5, 0.3], [1.5, 1.9], [-0.6, 2.4], [-2.1, 1.1]];   // socket WEDGE 5.0 x 4.4 for sx +1 (inner corner first; the outer corner sits 12 deg lower), cm round its centre

export function rawhead(LK, cam, t, beat = "eye", st = {}) {
  const suf = st.light ?? lightOf(beat), C0 = palette(LK, suf), T = filmT(beat, t), f = Math.round(t / FR);
  const p = facePose(beat, t, st), lit = cl(p.lit);
  const glow = cl(st.glow ?? (beat === "speak" || beat === "up" ? 1 : LT.level("eyes", T) / 0.8), 0.25, 1) * (1 - 0.3 * p.inhale * (beat === "up" ? 0 : 1));
  const warm = suf === "" ? 0.07 * lit : 0, WARMK = { Skin: 1, SkinL: 1.4, SkinS: 0.35 }, flameC = LK?.M?.glowFire ?? "#FF9A48";   // Tom's candle: raw red -> warm, lights only
  const C = (k) => mixc(mixc(C0[k], flameC, warm * (WARMK[k] ?? 0)), C0.SkinD, 1 - lit), Cn = (k) => mixc(C(k), C0.black, 0.5 + (1 - lit) * 0.45);
  const A0 = [st.ax ?? (beat === "eye" ? 288 : 291), st.ay ?? (beat === "eye" ? 80 : 74), st.ah ?? 60], A = [A0[0], A0[1] - p.back, A0[2] + p.rise];
  const X = headXf(cam, A, p), s0 = X.P([0, 0, 0]).s * (p.scale ?? 1), lw = Math.max(6, 0.42 * s0), boil = Math.floor(f / 4);
  const drop = p.mouth.d, slideZ = p.mouth.sl, upF = p.upF;
  const jw = (y) => cl((y - 8) / 4);
  const L = (x, y, dz = 0, jaw = false) => { const j = jaw ? 1 : 0; return [x * (j && y > 12 ? 1 - 0.03 * drop : 1), y + j * drop, surfZ(x, y) + dz + j * slideZ * 0.6]; };
  const LP = (x, y, dz, jaw) => XY(X.P(L(x, y, dz, jaw)));
  const vis = (x, y) => X.facing(L(x, y), normalAt(x, y)) > 0.04;
  const sh = (pts, jaw = false, dz = 0.05, k = 0.5) => smoothD(pts.map(([x, y]) => LP(x, y, dz, jaw)), true, k);
  const wob = (pts, seed, a = 0.15) => pts.map(([x, y], i) => [x + jit(seed + i * 1.7, a), y + jit(seed + i * 2.3 + 9, a)]);
  const line = (pts, col, w, o = "") => `<path d="M${pts.map(pt).join("L")}" fill="none" stroke="${col}" stroke-width="${F2(w)}" stroke-linecap="round" stroke-linejoin="round"${o}/>`;
  let s = "";
  // --- 1 cupboard black (inside the mask only the opening shows it)
  if (st.black !== false) s += `<rect x="-60" y="-60" width="1200" height="2040" fill="${C0.black}"/>`;
  // --- 2 hair behind the head: 4 lank strands hanging from the back of the crown (world down), sway +-0.4 cm at 0.25 Hz
  const sway = 0.4 * Math.sin(2 * Math.PI * 0.25 * T), hairC = mixc(C0.hair, C0.black, 0.6 * (1 - lit)), hairB = mixc(C0.hair, C0.black, 0.6 * (1 - lit));
  for (const [hx, hy, hz, len, dx] of [[10.2, -7.5, -10, 26, 8], [11.4, -3, -9, 19, 10], [7.5, -11.5, -11, 30, 6], [-10.6, -6, -10, 24, -8], [-8, -11.5, -10, 30, -6]]) {
    const w0 = X.world([hx, hy, hz]), q = []; for (let i = 0; i <= 6; i++) { const u = i / 6; q.push(XY(cam.project([w0[0] + dx * (2 * u - u * u) + sway * u + jit(hx * 9 + i, 0.5) * u, w0[1], w0[2] + len * (0.16 * Math.sin(Math.PI * Math.min(1, u * 2.2)) - u * u)]))); }
    s += `<path d="${smoothD(q, false)}" fill="none" stroke="${hairB}" stroke-width="${F2(Math.max(2, 0.3 * s0))}" stroke-linecap="round"/>`;
  }
  // --- 3 neck under the jaw (as on the sheet): a trunk of 4 cords, its base fixed in the cupboard (it does not turn with the head)
  { const top = X.world([0, 11, -7]), base = [A0[0] - 1.5, A0[1] - p.back - 9, A0[2] - 30 + p.rise * 0.4], cl3 = []; for (let i = 0; i <= 5; i++) cl3.push(lerp3(top, base, i / 5));
    const sp = cl3.map((q) => XY(cam.project(q))), ks = cl3.map((q) => cam.project(q).s), kw = (u) => ks[Math.min(5, Math.round(u * 5))];
    const trunk = ribbon(sp, (u) => (4.4 - 0.9 * u) * kw(u), (u) => (4.4 - 0.9 * u) * kw(u), false, false).poly;
    void trunk;   // FABLE-CHECK 3: no striped post: 4 separate cords, the cupboard black between them
    for (const o of [-3.45, -1.15, 1.15, 3.45]) { const c = sp.map((q, i) => { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(5, i + 1)], d = n2([b[0] - a[0], b[1] - a[1]]); return [q[0] - d[1] * o * ks[i], q[1] + d[0] * o * ks[i]]; });
      s += path(smoothD(ribbon(c, (u) => (0.8 + 0.06 * jit(o * 7, 1)) * kw(u), (u) => 0.8 * kw(u), false, false).poly, true, 0.3), mixc(C(o > 0 ? "Skin" : "SkinS"), C0.black, 0.22 + (1 - lit) * 0.6)); }
    s += path(smoothD(ribbon(sp.slice(2), (u) => 5.4 * kw(u), (u) => 5.4 * kw(u), false, false).poly, true, 0.3), C0.black, ` opacity="0.55"`); }
  // --- 4 head: ONE silhouette (hull of the lofted skull + jaw), hand-cut wobble 0.15 cm, a slow 4-frame line boil of 0.04 cm
  const ringPts = (y, n = 24, from = 0) => { const r = rowAt(y), j = jw(y), yy = y + j * drop, hw = r.hw * (y > 12 ? 1 - 0.03 * drop : 1), zf = r.zf + j * slideZ * 0.6, zm = (zf + r.zb) / 2, hd = (zf - r.zb) / 2, o = [];
    for (let i = from; i < n; i++) { const a = i / n * 2 * Math.PI; o.push(XY(X.P([hw * Math.cos(a), yy, zm + hd * Math.sin(a)]))); } return o; };
  const cloud = []; for (let y = -13; y <= 17.01; y += 0.5) cloud.push(...ringPts(y));
  const outline = resample(hull2(cloud), 44).map((q, i) => [q[0] + jit(7000 + i, 0.13 * s0) + jit(7100 + i + boil * 53, 0.04 * s0), q[1] + jit(7200 + i, 0.13 * s0) + jit(7300 + i + boil * 59, 0.04 * s0)]);
  const headD = smoothD(outline), clipId = uid("hc");
  s += `<clipPath id="${clipId}"><path d="${headD}"/></clipPath>`;
  s += path(headD, C("Skin"), ` stroke="${INK}" stroke-width="${F2(2 * lw)}" stroke-linejoin="round" paint-order="stroke"`);
  let g = "";   // everything clipped to the head
  // jaw underside (seen when the face turns up): a deep-shade crescent
  if (upF > 0.05) g += path(smoothD(hull2(ringPts(17).concat(ringPts(15.5, 24, 12), ringPts(14, 24, 12), ringPts(12, 24, 12)))), C("SkinD"), ` opacity="${F2(0.95 * upF)}"`);
  // tone patches (hand-cut, flat): shade on the door side (-x, away from the candle), one light patch on the brow + one on the cheekbone, cheek hollows
  const toneS = mixc(C("Skin"), C("SkinS"), 0.3);
  const shadeP = []; for (let y = -12; y <= 16; y += 2) shadeP.push([-rowAt(y).hw * (0.5 + 0.12 * Math.sin(y * 0.6)) + jit(y, 0.3), y]); for (let y = 16; y >= -12; y -= 2) shadeP.push([-rowAt(y).hw * 1.05, y]);
  g += path(sh(wob(shadeP, 11)), toneS);
  g += path(sh(wob([[1.8, -10.6], [6.2, -10.2], [9.6, -7.2], [8.6, -5.4], [4.6, -6.6], [2.2, -8.2]], 21)), mixc(C("Skin"), C("SkinL"), 0.7));
  g += path(sh(wob([[7.2, 3.3], [10.2, 3.2], [10.9, 5.0], [8.4, 5.6]], 31)), mixc(C("Skin"), C("SkinL"), 0.7));
  for (const sx of [-1, 1]) g += path(sh(wob([[sx * 8.9, 5.2], [sx * 9.7, 8.5], [sx * 8.3, 13.2], [sx * 7.3, 9.2]], 41 + sx)), toneS);
  // mouth geometry (no lips): bite line 12 (ends 0.5 higher), upper / lower skin edge, per-tooth roots
  const bowK = st.bow ?? 2.2, bite = (x) => 12.6 - (0.5 + (bowK - 0.5) * upF) * (x / 7.5) ** 2, ue = (x) => bite(x) - 3.8 + 0.6 * (x / 8) ** 2, le = (x) => bite(x) + 2.95 - 0.5 * (x / 8) ** 2;
  const mhw = 8.35, tuck = Math.max(0, -slideZ) / 0.7;
  const sockets = [-1, 1].map((sx) => ({ sx, c: [sx * 5.2, sx < 0 ? 0.3 : 0], w: 5.0 * (sx < 0 ? 1.04 : 1), h: 4.4 * lerp(1, 0.59, upF) }));
  // pattern: wine-red LEAF MARKS in the shade tone (never orange), each drawn once, sizes vary 20 %: 2 rings round each socket (radial),
  // 4 fanned rows over brow + cranium, 2 columns down each cheek, a fan on the chin
  const marks = [];
  for (const so of sockets) [[9, 3.7, 3.45], [13, 5.0, 4.7]].forEach(([nm, rx, ry], ri) => { for (let i = 0; i < nm; i++) { const a = (i + 0.5 * ri) / nm * 2 * Math.PI; marks.push([so.c[0] + rx * Math.cos(a), so.c[1] + ry * Math.sin(a), a, so.sx * 100 + ri * 20 + i]); } });
  [[7, 9.7], [9, 11.3], [9, 12.9]].forEach(([nm, R], ri) => { for (let i = 0; i < nm; i++) { const a = (-162 + 144 * (i + 0.5 * (ri % 2)) / (nm - 0.5)) * D2R; marks.push([R * Math.cos(a) * 0.95, 2.2 + R * Math.sin(a), a, 300 + ri * 20 + i]); } });
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const y = 3.4 + i * 1.5; marks.push([sx * (rowAt(y).hw - 1.3), y, Math.PI / 2 + sx * 0.32, 400 + sx * 10 + i]); if (i < 5) marks.push([sx * (rowAt(y + 0.75).hw - 2.8), y + 0.75, Math.PI / 2 + sx * 0.45, 450 + sx * 10 + i]); }
  for (let i = 0; i < 7; i++) { const a = Math.PI / 2 - (i - 3) * 0.22; marks.push([(i - 3) * 0.85, 16.4 - 0.05 * (i - 3) ** 2, a, 500 + i, true]); }
  const inSock = (x, y) => sockets.some((so) => ((x - so.c[0]) / (so.w / 2 + 0.75)) ** 2 + ((y - so.c[1]) / (2.2 + 0.7)) ** 2 < 1);
  const kept = [], markC = mixc(suf === "" ? "#7d1a26" : C0.SkinS, C0.SkinD, 0.9 * (1 - lit));
  for (const m of marks) { const [x, y, a, sd, jaw] = m;
    if (Math.abs(x) > rowAt(y).hw - 0.7 || y < -12.3 || y > 16.8 || inSock(x, y) || (Math.abs(x) < 2.5 && y > 2.4 && y < 8.8) || (Math.abs(x) < mhw + 0.5 && y > ue(x) - 0.6 && y < le(x) + 0.3)) continue;
    if (kept.some((q) => Math.hypot(q[0] - x, q[1] - y) < 1.0) || !vis(x, y)) continue;
    kept.push(m); const k = 1 + jit(sd, 0.1); g += path(leafD(leafPts([x, y], a + jit(sd + 3, 0.12), (jaw ? 1.1 : 1.55) * k, 0.64 * k).map(([qx, qy]) => LP(qx, qy, 0.04, !!jaw || y > 13))), markC); }
  // seams: zigzag stitches on the cranium (crown to brow centre, crown to each temple), deep shade
  for (const [a, b, sd] of [[[0.9, -12.6], [1.6, -6.4], 600], [[1.6, -9.6], [8.6, -7.6], 640]]) {
    const n = 9 + Math.floor(hash(sd) * 3), q = [], d = n2([b[0] - a[0], b[1] - a[1]]); for (let i = 0; i <= 2 * n; i++) { const u = i / (2 * n), o = i % 2 ? 0.42 : -0.42; q.push([lerp(a[0], b[0], u) - o * d[1], lerp(a[1], b[1], u) + o * d[0]]); }
    const vq = q.filter(([x, y]) => vis(x, y)); if (vq.length > 2) g += line(vq.map(([x, y]) => LP(x, y, 0.05)), C("SkinD"), 0.24 * s0);
  }
  // light zone in the crack: the cranium top in deep shade melting into the cupboard black (not when the face turns up)
  if (upF < 0.95) { const capP = (y0) => { const o = []; for (let x = -14; x <= 14; x += 2) o.push([x, y0 + 0.5 * Math.sin(x * 0.9)]); o.push([14, -16], [-14, -16]); return o; };
    g += path(smoothD(capP(-9.6).map(([x, y]) => LP(x, Math.max(y, -13), 0.2))), C0.SkinD, ` opacity="${F2(0.22 * (1 - upF))}"`);
    g += path(smoothD(capP(-11.6).map(([x, y]) => LP(x, Math.max(y, -13), 0.3))), C0.black, ` opacity="${F2(0.3 * (1 - upF))}"`); }
  // sockets: big tilted wedges (never circles), left 0.3 lower + 4 % wider; brow ridge = a light band; deep-shade crescent on the lower rim
  for (const so of sockets) { const { sx, c, w, h } = so, kx = w / 5.0, ky = h / 4.4;
    so.pts = SOCK.map(([x, y]) => [c[0] + sx * x * kx, c[1] + y * ky]); so.vis = vis(c[0], c[1]) || vis(c[0] + sx * 2, c[1]);
    if (!so.vis) continue;
    so.rim = [[-2.5, -1.45], [-1.0, -2.75], [1.3, -2.3], [2.9, -0.35]].map(([x, y]) => LP(c[0] + sx * x * kx, c[1] + y * ky, 0.1));
    so.d = sh(wob(so.pts, 720 + sx, 0.06), false, 0.05, 0.3); g += path(so.d, C0.Dark, ` stroke="${INK}" stroke-width="${F2(0.36 * s0)}" stroke-linejoin="round"`);
    g += `<path d="${smoothD(so.rim, false)}" fill="none" stroke="${C0.Rim}" stroke-width="3.5" stroke-linecap="round" opacity="${F2(0.85 * lit)}"/>`;
  }
  // nose hole: inverted heart, y +3..+8.2, 3.6 wide, septum line
  if (vis(0, 5.5) || vis(1.5, 6)) {
    const nh = [[0, 3], [1.15, 4.6], [1.8, 6.7], [1.3, 8.2], [0.25, 7.6], [0, 7.2], [-0.25, 7.6], [-1.3, 8.2], [-1.8, 6.7], [-1.15, 4.6]];
    g += path(sh(wob(nh, 800, 0.08), false, 0.05, 0.45), C("Dark"), ` stroke="${INK}" stroke-width="${F2(0.3 * s0)}" stroke-linejoin="round"`);
    g += path(sh([[0.4, 4.4], [1.3, 6.6], [0.9, 7.8], [0.35, 6.8]], false, 0.06), C("SkinD"));
  }
  // mouth: dark, tongue, lower gums + teeth (on the jaw), upper gums + teeth, raw rim scallops
  const xs = []; for (let i = 0; i <= 20; i++) xs.push(-mhw + 2 * mhw * i / 20);
  g += path(smoothD(xs.map((x) => LP(x, ue(x), 0.02)).concat(xs.slice().reverse().map((x) => LP(x, le(x), 0.02, true))), true, 0.3), C("Dark"));
  const toothPts = (x, root, w, l, dir, sd, chip) => { const lean = jit(sd, 3) * D2R, tip = root + dir * l, a = 0.3 * dir, cs = Math.cos(lean), sn = Math.sin(lean);
    const q = [[-w / 2, root + a], [-w * 0.27, root + a * 0.22], [0, root], [w * 0.27, root + a * 0.22], [w / 2, root + a], [w / 2, tip - dir * 0.22], [w * 0.4, tip], [-w * 0.4, tip], [-w / 2, tip - dir * 0.22]];
    if (chip) { q[6] = [w * 0.1, tip - dir * 0.1]; q[7] = [-w * 0.12, tip - dir * 0.5]; q[8] = [-w / 2, tip - dir * 0.8]; }
    return q.map(([qx, qy]) => [x + qx * cs - (qy - root) * sn, root + qx * sn + (qy - root) * cs]); };
  const toothSvg = (x, root, w, l, dir, sd, jaw, chip) => { if (!vis(x, 11) && !vis(x - Math.sign(x) * 0.6, 11)) return ["", ""];
    const a = 0.3 * dir, tip = root + dir * l, e = dir * 0.85;
    const gw = w / 2 + T_GAP / 2 + 0.02, gum = path(sh([[x - gw, root + a + e], [x - gw, root + a - e * 0.35], [x - w * 0.3, root - e * 0.95], [x + w * 0.3, root - e * 0.95], [x + gw, root + a - e * 0.35], [x + gw, root + a + e]], jaw, 0.03, 0.4), C("Gum"), ` stroke="${C0.Dark}" stroke-width="${F2(0.12 * s0)}" stroke-linejoin="round"`);
    return [gum, path(sh(toothPts(x, root, w, l, dir, sd, chip), jaw, 0.06, 0.2), C("Teeth"), ` stroke="${C0.Dark}" stroke-width="${F2(0.22 * s0)}" stroke-linejoin="round"`)
      + path(sh([[x - w / 2 + 0.08, root + a + dir * 0.1], [x - w * 0.22, root + a * 0.7 + dir * 0.1], [x - w * 0.26, tip - dir * 0.35], [x - w / 2 + 0.1, tip - dir * 0.5]], jaw, 0.07), C("TeethS"))
      + path(sh([[x - w / 2 + 0.08, root + a + dir * 0.05], [x, root + dir * 0.08], [x + w / 2 - 0.08, root + a + dir * 0.05], [x + w / 2 - 0.08, root + a + dir * 0.5], [x, root + dir * 0.42], [x - w / 2 + 0.08, root + a + dir * 0.5]], jaw, 0.08), C("TeethRoot"))]; };
  let lowT = "", upT = "", lowGum = "", upGum = "", tongueBack = "", tongueFront = "";
  for (const sx of [-1, 1]) { let acc = T_GAP / 2; LO_T.forEach(([w, l], i) => { const x = sx * (acc + w / 2); acc += w + T_GAP; const [gm, tt] = toothSvg(x, bite(x) + 0.08 + l - tuck * 0.6, w, l, -1, 900 + sx * 10 + i, true); lowGum += gm; lowT += tt; }); }
  for (const sx of [-1, 1]) { let acc = T_GAP / 2; UP_T.forEach(([w, l], i) => { const x = sx * (acc + w / 2); acc += w + T_GAP; const [gm, tt] = toothSvg(x, bite(x) - l, w, l, 1, 950 + sx * 10 + i, false, sx < 0 && i === 2); upGum += gm; upT += tt; }); }
  const tg = p.mouth.tg, by = 12.6 + drop;
  if (tg === "T") tongueBack = path(sh([[-3.2, 12.6], [3.2, 12.6], [3.4, 12.8 + drop * 0.6], [-3.4, 12.8 + drop * 0.6]], false, 0.01), C("Tongue"));
  if (tg === "A") tongueBack = path(sh([[-4.2, by - 1.2], [0, by - 1.9], [4.2, by - 1.2], [3.2, by + 0.3], [-3.2, by + 0.3]], false, 0.01), C("Tongue")) + line([LP(-1.2, by - 1.4, 0.05), LP(0.6, by - 1.55, 0.05)], C("Glint"), 0.25 * s0);
  if (tg === "R") tongueBack = path(sh([[-2.4, 12.6 + drop * 0.95], [0, 12.6 + drop * 0.2], [2.4, 12.6 + drop * 0.95], [1.2, 12.6 + drop * 0.75], [0, 12.6 + drop * 0.6], [-1.2, 12.6 + drop * 0.75]], false, 0.01), C("Tongue"));
  if (tg === "TH") tongueFront = path(sh([[-1.15, 12.3], [1.15, 12.3], [1.05, 12.9 + drop * 0.7], [0, 13.3 + drop * 0.7], [-1.05, 12.9 + drop * 0.7]], false, 0.5), C("Tongue"), ` stroke="${C0.Dark}" stroke-width="${F2(0.2 * s0)}"`);
  g += tongueBack + lowGum + lowT + upGum + upT + tongueFront;
  const scal = (fn, n, jaw, sgn) => { const q = []; for (let i = 0; i <= n; i++) { const x = -mhw + 2 * mhw * i / n; q.push(LP(x, fn(x), 0.08, jaw)); if (i < n) { const xm = x + mhw / n; q.push(LP(xm, fn(xm) + sgn * 0.32, 0.08, jaw)); } } return line(q, C("SkinD"), 0.26 * s0); };
  g += scal(ue, 14, false, 1) + scal(le, 12, true, -1);
  // hair on the face: 3 thin strands stuck across the forehead, 2 hanging past the left socket (sway, tips only)
  for (const h of [[[-3.4, -12.5], [-4.6, -9.6], [-3.6, -6.6]], [[-6.4, -11.6], [-7.6, -7.5], [-7.2 + sway, -3.2]]])
    g += `<path d="${smoothD(h.map(([x, y]) => LP(x, y, 0.3)), false)}" fill="none" stroke="${hairC}" stroke-width="${F2(Math.max(2, 0.3 * s0))}" stroke-linecap="round"/>`;
  // glints: small hard pale dashes (brow 2, cheekbones 2, nose rim 1, chin 1; teeth 3 below), each drifts 0.3 cm over 3.2 s
  const drift = 0.3 * Math.sin(2 * Math.PI * T / 3.2), glintOp = 1 - 0.3 * p.inhale;
  for (const [x, y, l, a] of [[-4.2, -4.6, 0.9, 0.1], [5.4, -8.6, 1.5, -0.5], [-10.2, 3.8, 1.0, 1.2], [9.9, 3.9, 1.4, -1.2], [2.3, 5.2, 0.8, 1.3], [1.5, 16.1, 0.9, 0.2]]) if (vis(x, y)) { const d = [Math.cos(a), Math.sin(a)], c = [x + d[0] * drift, y + d[1] * drift];
    g += line([LP(c[0] - d[0] * l / 2, c[1] - d[1] * l / 2, 0.1, y > 12), LP(c[0] + d[0] * l / 2, c[1] + d[1] * l / 2, 0.1, y > 12)], C("Glint"), 0.25 * s0, ` opacity="${F2(glintOp)}"`); }
  for (const sx of [-1, 1]) if (vis(sx * 9.6, 4)) g += `<path d="${smoothD([[8.4, 2.9], [10.3, 3.5], [10.6, 5.1]].map(([x, y]) => LP(sx * x, y, 0.1)), false)}" fill="none" stroke="${C0.Rim}" stroke-width="3.5" stroke-linecap="round" opacity="${F2(0.8 * lit)}"/>`;
  const toothGl = [[-0.75, 10.6], [0.8, 10.7], [3.3, 10.3], [-3.2, 10.4], [4.7, 10.6]];
  const tgl = (k, op) => toothGl.slice(0, k).map(([x, y]) => vis(x, y) ? line([LP(x, y - 0.35 + drift * 0.5, 0.12), LP(x, y + 0.5 + drift * 0.5, 0.12)], C0.Glint, 0.24 * s0, ` opacity="${F2(op)}"`) : "").join("");
  g += tgl(3, glintOp * Math.max(0.3, lit) * 0.9);
  // shot 26: half the face goes dark (the side away from Granny's flame), a hand-cut terminator that creeps across with the turn
  if (p.half > 0.02) { const xT = lerp(-13, 1.5, p.half), q = []; for (let y = -13; y <= 17; y += 2.5) q.push([xT + 1.1 * Math.sin(y * 0.55) + jit(880 + y, 0.4) + 0.12 * y, y]); q.push([-16, 19], [-16, -15]);
    g += path(smoothD(q.map(([x, y]) => LP(cl(x, -13, 13), cl(y, -13, 17), 0.2)).concat([[-200, 2200], [-200, -200]]), true, 0.3), C0.Dark, ` opacity="0.5"`); }
  s += `<g clip-path="url(#${clipId})">${g}`;
  // darkness: he slides out of the candle's reach (lit -> 0 leaves the eye dots + 5 tooth glints)
  if (lit < 0.999) s += `<rect x="-60" y="-60" width="1200" height="2040" fill="${C0.black}" opacity="${F2(0.94 * (1 - lit) ** 1.5)}"/>`;
  s += `</g>`;
  if (beat === "up" && lit < 0.6) s += tgl(5, 0.85 * (1 - lit));
  // rim light on the top contours only, fades with lit
  { const cx = outline.reduce((a, b) => a + b[0], 0) / outline.length, cy = outline.reduce((a, b) => a + b[1], 0) / outline.length; let run = [];
    const flush = () => { if (run.length > 1) s += `<path d="${smoothD(run, false)}" fill="none" stroke="${C0.Rim}" stroke-width="${F2(C0.A.rim)}" stroke-linecap="round" opacity="${F2(0.8 * lit)}"/>`; run = []; };
    for (let i = 0; i < outline.length; i++) { const a = outline[i], b = outline[(i + 1) % outline.length], m = [(a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cy], e = n2([b[0] - a[0], b[1] - a[1]]); let nn = [e[1], -e[0]]; if (nn[0] * m[0] + nn[1] * m[1] < 0) nn = [-nn[0], -nn[1]];
      if (nn[1] < -0.5 && nn[0] > -0.35) { if (!run.length) run.push(a); run.push(b); } else flush(); }
    flush(); }
  // eyes: PINPOINT dots (1.0 cm, no pupil, no lid) + 2 hand-cut glow shapes; brightest when the room is darkest; in "slide" they lag 4 f
  const pe = beat === "slide" ? facePose(beat, Math.max(0, t - 4 * FR), st) : p, XE = X, lagY = cl(-(pe.rise - p.rise) * 0.45, -1.1, 1.1);   // the lag = a slide inside the socket, never out of it
  const eyes = [];
  for (const so of sockets) {
    if (!so.vis) continue;
    const ky = so.h / 4.4, ec = [so.c[0] + cl(pe.gaze[0], -1.7, 1.7) + (so.sx < 0 ? 0.15 : -0.1), so.c[1] + cl(cl(pe.gaze[1], -1.3, 1.3) + lagY, -1.3, 1.3) * ky - 0.1 * ky];
    const q = XE.P(L(ec[0], ec[1], 0.1)), k = q.s, gd = n2([pe.gaze[0] + 1e-3, pe.gaze[1]]), op = pe.dot;
    const cut = (r, n, sd) => { const o = []; for (let i = 0; i < n; i++) { const a = (i + jit(sd + i, 0.25)) / n * 2 * Math.PI, rr = r * (1 + jit(sd + 40 + i, 0.16)); o.push([q.x + 0.2 * k * gd[0] + rr * Math.cos(a), q.y + 0.2 * k * gd[1] + rr * Math.sin(a)]); } return o; };
    const skId = uid("sk"); s += `<clipPath id="${skId}"><path d="${so.d}"/></clipPath>`;
    if (C0.A.glow1 > 0 && glow > 0.01) s += `<g clip-path="url(#${skId})"><g style="mix-blend-mode:screen">${path(smoothD(cut(2.1 * k, 7, 1000 + so.sx * 50)), C0.Glow2, ` opacity="${F2(C0.A.glow2 * glow * op)}"`)}${path(smoothD(cut(0.9 * k, 6, 1100 + so.sx * 50)), C0.Glow1, ` opacity="${F2(C0.A.glow1 * glow * op)}"`)}</g></g>`;
    const dot = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * Math.PI; dot.push([q.x + 0.6 * k * (1 + jit(1200 + so.sx * 9 + i, 0.09)) * Math.cos(a), q.y + 0.6 * k * (1 + jit(1300 + so.sx * 9 + i, 0.09)) * Math.sin(a)]); }
    s += path(smoothD(dot), C0.Eye, ` opacity="${F2(op)}"`) + `<circle cx="${F2(q.x + 0.14 * k * gd[0] * Math.min(1, Math.hypot(pe.gaze[0], pe.gaze[1])))}" cy="${F2(q.y + 0.14 * k * gd[1] * Math.min(1, Math.hypot(pe.gaze[0], pe.gaze[1])))}" r="${F2(0.175 * k)}" fill="${mixc(C0.Glow2, C0.Pupil, 0.45)}" opacity="${F2(op)}"/>`;
    eyes.push([q.x, q.y]);
  }
  // door-edge shadow band (1.2 cm, Dark 60 %) down the door side of the crack
  const dr = faceDoor(beat, t), crack = st.crack ?? dr.crack, swing = st.swing ?? dr.swing, th = GEO.leafAngle(crack, swing) * D2R, ex = 250 + 48 * Math.cos(th), ey = 83 + 48 * Math.sin(th);
  { const a = cam.project([ex, ey, 0]), b = cam.project([ex, ey, 104]), j = cam.project([298, 83, 52]), m = cam.project([ex, ey, 52]), dd = n2([j.x - m.x, j.y - m.y]), w = 1.2 * m.s;
    s += `<path d="M${pt([a.x, a.y])}L${pt([b.x, b.y])}L${pt([b.x + dd[0] * w, b.y + dd[1] * w])}L${pt([a.x + dd[0] * w, a.y + dd[1] * w])}Z" fill="${C0.Dark}" opacity="0.6"/>`; }
  // fog (outside the crack: drawn after the door): 3 nested hand-cut lobes, 30 / 18 / 10 %, 25 -> 40 cm out, sinking 8, gone after 1.5 s
  let fog = "";
  if (p.fogAge >= 0 && p.fogAge < 1.5) {
    const u = p.fogAge / 1.5, m0 = X.world([0, 12 + drop * 0.5, 4]), out = [0, 1, 0], bo = Math.floor(f / 3);
    [[1, 0.3], [0.7, 0.18], [0.45, 0.1]].reverse().forEach(([sc, op], li) => {
      const r = lerp(6, 16, u) * (1.25 - 0.25 * sc) * (li === 2 ? 0.55 : li === 1 ? 0.8 : 1), c = add(m0, add(mul(out, lerp(10, 32, u) * (0.85 + 0.1 * li)), [lerp(-2, 3, u), 0, -8 * u + li * 0.6]));
      const q = cam.project(c), o = [];
      for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI, rr = (r + jit(bo * 31 + li * 7 + i, 1)) * q.s; o.push([q.x + rr * Math.cos(a) * 1.25, q.y + rr * Math.sin(a) * 0.8]); }
      fog += path(smoothD(o), C0.Fog, ` opacity="${F2(op * (li === 0 ? 0.33 : li === 1 ? 0.6 : 1) * (1 - u) ** 0.8)}"`);
    });
  }
  // logs: one head, hidden body (no shoulders drawn)
  const h0 = X.P([0, 2, -8]), up = X.P([0, -10, -8]), dn = X.P([0, 16, -2]), cr = X.P([0, -13, -5]), ch = X.P([0, 17, 2.7]);
  logHead({ owner: "rawhead", head: [h0.x, h0.y], rot: Math.atan2(up.x - h0.x, -(up.y - h0.y)) / D2R, headH: 30 * s0, headW: 24 * s0, jaw: [dn.x, dn.y], neckTop: [h0.x, h0.y], neckBase: [h0.x, h0.y], k: 1, view: "front", hidden: true });
  const masked = st.mask === false ? s : slitMask(cam, crack, swing).wrap(s);
  return { svg: masked, fog, eyes, k: s0, crack, swing, faceH: Math.hypot(cr.x - ch.x, cr.y - ch.y), box: outline.reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])], [1e9, 1e9, -1e9, -1e9]), toString() { return masked + fog; } };
}

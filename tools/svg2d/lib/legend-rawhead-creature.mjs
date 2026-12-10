// Rawhead and Bloody Bones: RAWHEAD, the creature (B6 hero, T-B6, 10 Dec 2026). Spec: rawhead/design/DESIGN.md section 1 (1.1-1.12),
// DECISIONS.md (stairs rise 23.6 / going 20 from legend-rawhead-sets GEO; the 1.10 arm re-solved on them), DESIGN-SETS-2.md row B6.
// Only these pieces are ever drawn: the face in the crack, hand pieces, one arm; the crouch is for the Codex sheet / glimpses.
// Deterministic: hash() seeds + t only. No own arm solver for the strike (keyframed joints, 2-bone IK only between fixed joint pairs).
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
//   st    crack 0.55 / swing 0 (the set door; slitMask + the door-edge shadow band), ax 291 / ay 74 / ah 60 (world point of the head
//         origin at rest, cm; the head stands 6 behind the door plane y 83), light "" | "F" | "M" (palette 1.2; default by beat),
//         glow (0..1, default LT.level("eyes", film t) / 0.8), lit (0..1 override), mouth [[t, shape], ...] (speak; default L16_TIMES = vo L16.words.json
//         + L16_AT 0.05 s), fogAge s (override), mask false (draw unmasked), yaw1 35.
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
import { slitMask, GEO } from "./legend-rawhead-sets.mjs";
import { LT, RH, RH_ALPHA } from "./legend-rawhead-look.mjs";

let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `rc${p}${UID++}`;
export const BEATS = { face: ["eye", "slide", "speak", "up"], arm: ["under", "pinch", "nail", "strike", "drag", "hold", "release"] };
export const BEAT_DUR = { eye: 2.6, slide: 2.7, speak: 2.2, up: 1.5, under: 4.5, pinch: 1.6, nail: 2.0, strike: 1.2, drag: 1.3, hold: 3.2, release: 2.3 };
export const BEAT_SHOT = { eye: 1, slide: 2, speak: 17, up: 26, under: 3, pinch: 6, nail: 7, strike: 20, drag: 21, hold: 22, release: 25 };
const SHOT_T = { 1: 0, 2: 2.6, 3: 5.3, 6: 16.4, 7: 20.3, 17: 47.6, 20: 53.9, 21: 55.1, 22: 56.4, 25: 68.3, 26: 70.6 };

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
const filmT = (beat, t) => (SHOT_T[BEAT_SHOT[beat]] ?? 0) + t;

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
export const L16_AT = 0.05;
export const L16_TIMES = [[0, "TH"], [0.11, "breath"], [0.174, "T"], [0.25, "A"], [0.36, "T"], [0.417, "T"], [0.49, "A"], [0.59, "T"], [0.65, "T"], [0.70, "breath"], [0.80, "T"],
  [0.87, "O"], [0.98, "V"], [1.05, "R"], [1.45, "shut"]].map(([t, k]) => [Math.round((t + L16_AT) * 1000) / 1000, k]);
export function mouthAt(t, list = L16_TIMES) {
  let i = -1; for (let j = 0; j < list.length; j++) if (t >= list[j][0]) i = j;
  if (i < 0) return { d: 0, sl: 0, tg: null };
  const cur = SHAPES[list[i][1]], prev = i > 0 ? SHAPES[list[i - 1][1]] : SHAPES.shut, dur = list[i][1] === "shut" ? 10 * FR : 2 * FR, u = sm(seg(t, list[i][0], list[i][0] + dur));
  return { d: lerp(prev.d, cur.d, u), sl: lerp(prev.sl ?? 0, cur.sl ?? 0, u), tg: u > 0.5 ? cur.tg ?? null : prev.tg ?? null };
}

// the pose of the face for a beat at t (s from the shot start)
const TOM = [1.2, -1.2];   // gaze offset (cm in the socket) on Tom: 1.7 up-right (shot 1 end pose)
export function facePose(beat, t, st = {}) {
  const f = t / FR, p = { yaw: 20, pitch: 14, tilt: 8, rise: 0, back: 0, gaze: [0, 0], lit: 1, mouth: { d: 0, sl: 0, tg: null }, fogAge: -1, inhale: 0, upF: 0, dot: 1 };
  if (beat === "eye") {
    const r = sm(seg(t, 0.6, 2.4)); p.rise = 9 * r; p.pitch = 14 + 8 * r;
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
    p.yaw = lerp(20, st.yaw1 ?? 35, h); p.pitch = lerp(22, 40, h); p.tilt = lerp(8, -6, h); p.upF = h;
    p.inhale = seg(f, 30, 45) > 0 && f < 45 ? 1 : 0; p.lit = 1 - seg(f, 40, 45);
  }
  if (st.lit != null) p.lit = st.lit;
  if (st.fogAge != null) p.fogAge = st.fogAge;
  return p;
}

function headXf(cam, A, p) {
  const cy = Math.cos(p.yaw * D2R), sy = Math.sin(p.yaw * D2R), cp = Math.cos(p.pitch * D2R), sp = Math.sin(p.pitch * D2R), ct = Math.cos(p.tilt * D2R), stl = Math.sin(p.tilt * D2R);
  const PV = [0, 1, -8];
  const rd = (q) => { let [x, y, z] = q; [x, y] = [x * ct - y * stl, x * stl + y * ct]; [y, z] = [y * cp - z * sp, y * sp + z * cp]; [x, z] = [x * cy + z * sy, -x * sy + z * cy]; return [x, y, z]; };
  const world = (q) => { const r = add(rd(sub(q, PV)), PV); return [A[0] + r[0], A[1] + r[2], A[2] - r[1]]; };
  const dirW = (q) => { const r = rd(q); return [r[0], r[2], -r[1]]; };
  const P = (q) => cam.project(world(q));
  const facing = (q, nl) => dot(nrm(dirW(nl)), nrm(sub(cam.C, world(q))));
  return { world, dirW, P, facing };
}
const normalAt = (x, y) => { const r = rowAt(y); return nrm([(x / r.hw) * 1.1, y < -7 ? -0.6 : y > 13.5 ? 0.5 : 0, Math.sqrt(cl(1 - (x / r.hw) ** 2)) + 0.25]); };

// leaf mark (0.9 x 0.4, sizes vary 20 %) in local cm
const leafPts = (c, ang, L, Wd) => { const d = [Math.cos(ang), Math.sin(ang)], n = [-d[1], d[0]]; return [[c[0] - d[0] * L / 2, c[1] - d[1] * L / 2], [c[0] + n[0] * Wd / 2, c[1] + n[1] * Wd / 2], [c[0] + d[0] * L / 2, c[1] + d[1] * L / 2], [c[0] - n[0] * Wd / 2, c[1] - n[1] * Wd / 2]]; };

export function rawhead(LK, cam, t, beat = "eye", st = {}) {
  const suf = st.light ?? lightOf(beat), C0 = palette(LK, suf), T = filmT(beat, t), f = Math.round(t / FR);
  const p = facePose(beat, t, st), lit = cl(p.lit);
  const glow = cl(st.glow ?? (beat === "speak" || beat === "up" ? Math.max(0.9, LT.level("eyes", T)) / 0.9 : LT.level("eyes", T) / 0.8)) * (1 - 0.3 * p.inhale * (beat === "up" ? 0 : 1));
  const C = (k) => mixc(C0[k], C0.SkinD, 1 - lit);
  const A0 = [st.ax ?? 291, st.ay ?? 74, st.ah ?? 60], A = [A0[0], A0[1] - p.back, A0[2] + p.rise];
  const X = headXf(cam, A, p), s0 = X.P([0, 0, 0]).s, lw = Math.max(6, 0.42 * s0);
  const drop = p.mouth.d, slideZ = p.mouth.sl, upF = p.upF;
  // jaw: points below the hinge move with the drop (chin narrows 3 % per cm)
  const jw = (y) => cl((y - 8) / 4);
  const L = (x, y, dz = 0, jaw = false) => { const j = jaw ? 1 : 0; return [x * (j && y > 12 ? 1 - 0.03 * drop : 1), y + j * drop, surfZ(x, y) + dz + j * slideZ * 0.6]; };
  const LP = (x, y, dz, jaw) => XY(X.P(L(x, y, dz, jaw)));
  const vis = (x, y) => X.facing(L(x, y), normalAt(x, y)) > 0.04;
  const sh = (pts, jaw = false, dz = 0.05) => smoothD(pts.map(([x, y]) => LP(x, y, dz, jaw)));
  const wob = (pts, seed, a = 0.15) => pts.map(([x, y], i) => [x + jit(seed + i * 1.7, a), y + jit(seed + i * 2.3 + 9, a)]);
  let s = "";
  // --- 1 cupboard black (inside the mask only the opening shows it)
  s += `<rect x="-60" y="-60" width="1200" height="2040" fill="${C0.black}"/>`;
  // --- 2 neck (leaves the skull at the back-top) + cords
  const NK = [[0, -5, -14], [0, -14, -20], [0, -24, -26], [0, -34, -31]], ringN = (c, r) => { const o = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI; o.push(XY(X.P([c[0] + r * Math.cos(a), c[1], c[2] + r * Math.sin(a)]))); } return o; };
  let neckInk = "", neckFill = "";
  for (let i = 0; i < NK.length - 1; i++) { const d = smoothD(hull2(ringN(NK[i], 4.6).concat(ringN(NK[i + 1], 4.4)))); neckInk += path(d, INK, ` stroke="${INK}" stroke-width="${F2(2 * lw)}"`); neckFill += path(d, C("SkinS")); }
  s += neckInk + neckFill;
  // --- 3 head: union of lofted ring bands (ink stroke under, fill over = one contour)
  const ys = []; for (let y = -13; y <= 17; y += 1) ys.push(y);
  const ring = (y) => { const r = rowAt(y), j = jw(y), yy = y + j * drop, hw = r.hw * (y > 12 ? 1 - 0.03 * drop : 1), zf = r.zf + j * slideZ * 0.6, zm = (zf + r.zb) / 2, hd = (zf - r.zb) / 2, o = [];
    for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * Math.PI; o.push(XY(X.P([hw * Math.cos(a), yy, zm + hd * Math.sin(a)]))); } return o; };
  const rings = ys.map(ring), bands = [];
  for (let i = 0; i < rings.length - 1; i++) bands.push(smoothD(hull2(rings[i].concat(rings[i + 1])), true, 0.3));
  const clipId = uid("hc");
  s += `<clipPath id="${clipId}">${bands.map((d) => `<path d="${d}"/>`).join("")}</clipPath>`;
  s += `<g stroke-linejoin="round">${bands.map((d) => path(d, INK, ` stroke="${INK}" stroke-width="${F2(2 * lw)}"`)).join("")}${bands.map((d) => path(d, C("Skin"))).join("")}</g>`;
  let g = "";   // everything clipped to the head
  // jaw underside (seen when the face turns up)
  if (upF > 0.05) { const under = hull2(ring(17).concat(ring(14).filter((_, i) => i >= 10), ring(12).filter((_, i) => i >= 10))); g += path(smoothD(under), C("SkinD"), ` opacity="${F2(0.9 * upF)}"`); }
  // tone patches: shade on the side away from the light (-x), one light patch (+x brow + cheekbone)
  const shadeP = []; for (let y = -12; y <= 16; y += 2) shadeP.push([-rowAt(y).hw * 0.58 + jit(y, 0.3), y]); for (let y = 16; y >= -12; y -= 2) shadeP.push([-rowAt(y).hw * 1.05, y]);
  g += path(sh(wob(shadeP, 11)), C("SkinS"));
  g += path(sh(wob([[2.8, -7.2], [6.5, -8.4], [9.6, -6.6], [8.2, -5.2], [4.2, -5.3]], 21)), C("SkinL"));
  g += path(sh(wob([[7.4, 3.4], [10.2, 3.6], [10.8, 5.2], [8.2, 5.4]], 31)), C("SkinL"));
  for (const sx of [-1, 1]) g += path(sh(wob([[sx * 8.6, 5], [sx * 9.6, 8.5], [sx * 8.2, 13], [sx * 6.9, 9]], 41 + sx)), C("SkinS"), ` opacity="0.85"`);
  // pattern: leaf marks (shade tone), drawn once each, sizes vary 20 %
  const marks = [];
  for (const sx of [-1, 1]) { const c = [sx * 5.2, sx < 0 ? 0.3 : 0];
    [[9, 3.55, 3.15], [13, 4.75, 4.2]].forEach(([nm, rx, ry], ri) => { for (let i = 0; i < nm; i++) { const a = (i + 0.5 * ri) / nm * 2 * Math.PI; marks.push([c[0] + rx * Math.cos(a), c[1] + ry * Math.sin(a), a + Math.PI / 2, sx * 100 + ri * 20 + i]); } }); }
  [[7, -4.6, 7.5], [9, -6.6, 9.2], [9, -8.6, 9.8]].forEach(([nm, y, hw], ri) => { for (let i = 0; i < nm; i++) { const x = -hw + 2 * hw * i / (nm - 1); marks.push([x, y + jit(ri * 30 + i, 0.25), 0.15 * jit(ri * 7 + i, 1), 300 + ri * 20 + i]); } });
  for (const sx of [-1, 1]) { for (let i = 0; i < 6; i++) marks.push([sx * 9.5, 1.8 + i * 1.25, Math.PI / 2 + sx * 0.2, 400 + sx * 10 + i]); for (let i = 0; i < 5; i++) marks.push([sx * 7.7, 2.6 + i * 1.3, Math.PI / 2 - sx * 0.15, 450 + sx * 10 + i]); }
  for (const [x, y, a, sd] of marks) if (vis(x, y)) { const k = 1 + jit(sd, 0.2); g += path(sh(leafPts([x, y], a, 0.9 * k, 0.4 * k)), C("SkinS")); }
  for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + (i - 3) * 0.32, c = [Math.cos(a) * 1.9, 15.3 + Math.sin(a) * 0.4 - 0.9]; if (vis(c[0], c[1])) { const k = 1 + jit(500 + i, 0.2); g += path(sh(leafPts(c, a, 0.9 * k, 0.4 * k), true), C("SkinS")); } }
  // seams: crown to brow centre, crown to each temple (10 teeth, 0.35 wide, deep shade)
  for (const [a, b, sd] of [[[0, -12.8], [0, -3.8], 600], [[-0.6, -12.6], [-10.2, -3.2], 620], [[0.6, -12.6], [10.2, -3.2], 640]]) {
    const n = 9 + Math.floor(hash(sd) * 3), q = []; for (let i = 0; i <= 2 * n; i++) { const u = i / (2 * n), d = n2([b[0] - a[0], b[1] - a[1]]); q.push([lerp(a[0], b[0], u) + (i % 2 ? 0.35 : -0.35) * -d[1], lerp(a[1], b[1], u) + (i % 2 ? 0.35 : -0.35) * d[0]]); }
    const vq = q.filter(([x, y]) => vis(x, y)); if (vq.length > 2) g += `<path d="M${vq.map(([x, y]) => pt(LP(x, y, 0.05))).join("L")}" fill="none" stroke="${C("SkinD")}" stroke-width="${F2(0.26 * s0)}" stroke-linejoin="round"/>`;
  }
  // light zones in the crack: the cranium (top 15 %) in deep shade melting into the cupboard black
  const capP = (y0) => { const o = []; for (let x = -14; x <= 14; x += 2) o.push([x, y0]); o.push([14, -16], [-14, -16]); return o; };
  g += path(smoothD(capP(-8.6).map(([x, y]) => LP(x, Math.max(y, -13), 0.2))), C0.SkinD, ` opacity="0.8"`);
  g += path(smoothD(capP(-11.2).map(([x, y]) => LP(x, Math.max(y, -13), 0.3))), C0.black, ` opacity="0.55"`);
  // sockets: rounded wedges, outer corners 12 deg lower, left 0.3 lower + 4 % wider; brow ridge light band; deep-shade crescent on the lower rim
  const slit = lerp(1, 0.59, upF), sockets = [];
  for (const sx of [-1, 1]) {
    const c = [sx * 5.2, sx < 0 ? 0.3 : 0], w = 5.0 * (sx < 0 ? 1.04 : 1), h = 4.4 * slit, ox = c[0] + sx * w / 2, ix = c[0] - sx * w / 2;
    const pts = [[ix, c[1] - 0.2], [c[0] - sx * w * 0.2, c[1] - h / 2], [c[0] + sx * w * 0.22, c[1] - h / 2 + 0.15], [ox, c[1] + 0.53], [c[0] + sx * w * 0.15, c[1] + h / 2], [c[0] - sx * w * 0.25, c[1] + h / 2 - 0.2]];
    sockets.push({ sx, c, w, h, pts, vis: vis(c[0], c[1]) });
    if (!vis(c[0], c[1]) && !vis(ox, c[1])) continue;
    g += path(sh(wob([[ix - sx * 0.3, c[1] - 0.9], [c[0], c[1] - h / 2 - 1.5], [ox + sx * 0.4, c[1] - 0.6], [ox, c[1] - 0.1], [c[0], c[1] - h / 2 - 0.4], [ix, c[1] - 0.6]], 700 + sx)), C("SkinL"));
    g += path(sh(wob(pts, 720 + sx, 0.1)), C("Dark"), ` stroke="${INK}" stroke-width="${F2(0.48 * s0)}" stroke-linejoin="round"`);
    g += path(sh([[c[0] - sx * w * 0.3, c[1] + h / 2 - 0.55], [c[0] + sx * w * 0.15, c[1] + h / 2 - 0.25], [ox - sx * 0.4, c[1] + 0.5], [c[0] + sx * w * 0.1, c[1] + h / 2 - 0.75]], false, 0.1), C("SkinD"));
  }
  // nose hole: inverted heart, y +3..+8.2, 3.6 wide, septum line
  if (vis(0, 5.5)) {
    const nh = [[0, 3], [1.15, 4.6], [1.8, 6.7], [1.3, 8.2], [0.25, 7.6], [0, 7.3], [-0.25, 7.6], [-1.3, 8.2], [-1.8, 6.7], [-1.15, 4.6]];
    g += path(sh(wob(nh, 800, 0.08), false, 0.05), C("Dark"), ` stroke="${INK}" stroke-width="${F2(0.36 * s0)}" stroke-linejoin="round"`);
    g += path(sh([[0.4, 4.4], [1.3, 6.6], [0.9, 7.8], [0.35, 6.8]], false, 0.06), C("SkinD"));
    g += `<path d="M${pt(LP(0, 7.4, 0.08))}L${pt(LP(0, 5.6, 0.08))}" stroke="${C("SkinD")}" stroke-width="${F2(0.3 * s0)}" stroke-linecap="round"/>`;
  }
  // mouth: no lips; upper gum line 9.6 (8.6 at +-7.5), bite 12, lower gum 14.4; raw rim scallops; teeth 12 + 10
  const bow = 1.2 * upF, gy = (x) => 9.6 - (x / 7.5) ** 2 - bow * (x / 7.5) ** 2, ue = (x) => gy(x) - 0.9;
  const lg = (x) => 13.9 - 0.8 * (x / 6.5) ** 2, le = (x) => lg(x) + 0.9, tuck = Math.max(0, -slideZ) / 0.7;
  const xs = []; for (let i = 0; i <= 20; i++) xs.push(-8.3 + 16.6 * i / 20);
  const mouthPoly = xs.map((x) => LP(x, ue(x), 0.02)).concat(xs.slice().reverse().map((x) => LP(x, le(x), 0.02, true)));
  g += path(smoothD(mouthPoly, true, 0.3), C("Dark"));
  g += path(sh([[-4.5, 10.6], [4.5, 10.6], [3.5, 12.4 + drop * 0.8], [-3.5, 12.4 + drop * 0.8]], false), C0.Dark);
  const tooth = (x, top, w, l, up, sd, chip) => { const lean = jit(sd, 3) * D2R, dir = up ? 1 : -1, tip = top + dir * l;
    let q = [[x - w / 2, top], [x + w / 2, top], [x + w * 0.47, tip - dir * 0.45], [x + w * 0.2, tip], [x - w * 0.2, tip], [x - w * 0.47, tip - dir * 0.45]];
    if (chip) q = [[x - w / 2, top], [x + w / 2, top], [x + w * 0.47, tip - dir * 0.45], [x + w * 0.2, tip], [x - w * 0.05, tip - dir * 0.4], [x - w * 0.47, tip - dir * 0.6]];
    return q.map(([qx, qy]) => [x + (qx - x) * Math.cos(lean) - (qy - top) * Math.sin(lean), top + (qx - x) * Math.sin(lean) + (qy - top) * Math.cos(lean)]); };
  const UP = [[1.35, 2.3], [1.1, 2.0], [1.2, 2.6], [1.0, 1.8], [1.0, 1.8], [1.4, 1.6]], LO = [[0.9, 1.9], [0.9, 1.9], [1.0, 2.2], [1.0, 1.6], [1.0, 1.6]];
  const toothSvg = (q, jaw, up, sd) => { const qx = q.reduce((a, b) => a + b[0], 0) / q.length, qy = q.reduce((a, b) => a + b[1], 0) / q.length; if (!vis(qx, Math.min(qy, 12))) return "";
    const d = sh(q, jaw, 0.06), x0 = q[0][0], x1 = q[1][0], top = q[0][1], dir = up ? 1 : -1;
    return path(d, C("Teeth"), ` stroke="${C0.Dark}" stroke-width="${F2(0.3 * s0)}" stroke-linejoin="round"`) + path(sh([[x0, top], [lerp(x0, x1, 0.35), top], [lerp(x0, x1, 0.32), q[3][1] - dir * 0.3], [x0 + 0.06, q[5][1]]], jaw, 0.07), C("TeethS"))
      + path(sh([[x0, top], [x1, top], [x1, top + dir * 0.5], [x0, top + dir * 0.5]], jaw, 0.08), C("TeethRoot")); };
  let lowT = "", upT = "", lowGum = "", upGum = "", tongueBack = "", tongueFront = "";
  // lower row (moves with the jaw; V tucks it behind the upper row)
  for (const sx of [-1, 1]) { let acc = 0.05; LO.forEach(([w, l], i) => { const x = sx * (acc + w / 2); acc += w + 0.1; const top = lg(x) - tuck * 0.55; lowT += toothSvg(tooth(x, top, w, l, false, 900 + sx * 10 + i), true, false); }); }
  { const q = xs.map((x) => [x, lg(x) - 0.3]).concat(xs.slice().reverse().map((x) => [x, le(x)])); lowGum = path(sh(q, true, 0.03), C("Gum")); }
  for (const sx of [-1, 1]) { let acc = 0.05; UP.forEach(([w, l], i) => { const x = sx * (acc + w / 2); acc += w + 0.12; upT += toothSvg(tooth(x, gy(x), w, l, true, 950 + sx * 10 + i, sx < 0 && i === 2), false, true); }); }
  { const top = xs.map((x) => [x, ue(x)]), bot = []; for (let i = 20; i >= 0; i--) { const x = xs[i]; bot.push([x, gy(x) + 0.25 + 0.3 * Math.abs(Math.sin(x * 2.3))]); } upGum = path(sh(top.concat(bot), false, 0.03), C("Gum")); }
  const tg = p.mouth.tg;
  if (tg === "T") tongueBack = path(sh([[-3, 12.1], [3, 12.1], [3.2, 12.9 + drop * 0.3], [-3.2, 12.9 + drop * 0.3]], false, 0.01), C("Tongue"));
  if (tg === "A") tongueBack = path(sh([[-4, 12 + drop - 1.1], [0, 12 + drop - 1.7], [4, 12 + drop - 1.1], [3, 12 + drop - 0.2], [-3, 12 + drop - 0.2]], false, 0.01), C("Tongue")) + `<path d="M${pt(LP(-1.2, 12 + drop - 1.3, 0.05))}L${pt(LP(0.6, 12 + drop - 1.45, 0.05))}" stroke="${C("Glint")}" stroke-width="${F2(0.25 * s0)}" stroke-linecap="round"/>`;
  if (tg === "R") tongueBack = path(sh([[-2.4, 12 + drop * 0.9], [0, 12 + drop * 0.25], [2.4, 12 + drop * 0.9], [1.2, 12 + drop * 0.7], [0, 12 + drop * 0.55], [-1.2, 12 + drop * 0.7]], false, 0.01), C("Tongue"));
  if (tg === "TH") tongueFront = path(sh([[-1.1, 11.6], [1.1, 11.6], [1.0, 12.4 + drop * 0.6], [0, 12.7 + drop * 0.6], [-1.0, 12.4 + drop * 0.6]], false, 0.5), C("Tongue"), ` stroke="${C0.Dark}" stroke-width="${F2(0.2 * s0)}"`);
  g += tongueBack + lowGum + lowT + upGum + upT + tongueFront;
  // raw rim: 14 scallops on the upper mouth edge, 12 on the lower (the skin simply ends there)
  const scal = (fn, n, jaw, sgn) => { const q = []; for (let i = 0; i <= n; i++) { const x = -8.3 + 16.6 * i / n; q.push(LP(x, fn(x), 0.08, jaw)); if (i < n) { const xm = x + 8.3 / n; q.push(LP(xm, fn(xm) + sgn * 0.3, 0.08, jaw)); } } return `<path d="M${q.map(pt).join("L")}" fill="none" stroke="${C("SkinD")}" stroke-width="${F2(0.28 * s0)}" stroke-linejoin="round"/>`; };
  g += scal(ue, 14, false, 1) + scal(le, 12, true, -1);
  // hair: 5 lank strands (3 stuck across the forehead, 2 hanging past the left socket), sway +-0.4 at 0.25 Hz
  const sway = 0.4 * Math.sin(2 * Math.PI * 0.25 * T);
  const hair = [[[-2.2, -12.6], [0.5, -9], [2.8, -5.2]], [[0.8, -12.8], [3.6, -9.4], [5.8, -6]], [[-4.4, -12.2], [-3.2, -8.4], [-1.4, -5.0]], [[-8.6, -9.4], [-8.7, -3], [-8.0 + sway, 2.2], [-7.4 + sway * 1.4, 5.2]], [[-9.8, -7.6], [-10.2, -1.5], [-9.9 + sway * 1.2, 4.4]]];
  for (const h of hair) { const q = []; for (let i = 0; i < h.length - 1; i++) for (let j = 0; j < 4; j++) q.push(lerp3([...h[i], 0], [...h[i + 1], 0], j / 4)); q.push([...h[h.length - 1], 0]);
    const sp = q.map(([x, y]) => LP(x, y, 0.35)); g += path(smoothD(ribbon(sp, (u) => 0.16 * s0 * (1 - 0.4 * u)).poly), C0.hair === "#2a0c18" ? mixc(C0.hair, C0.black, 1 - lit) : C0.hair); }
  // glints: 9 dashes (brow 2, cheekbones 2, nose rim 1, chin 1, teeth 3), each drifts 0.3 along its form over 3.2 s
  const drift = 0.3 * Math.sin(2 * Math.PI * T / 3.2), gl = [[-4.6, -3.4, 0.8, 0.1], [5.6, -3.6, 1.2, -0.1], [-10.2, 3.8, 1.0, 1.2], [9.9, 3.6, 1.4, -1.2], [1.6, 4.4, 0.8, 1.3], [1.3, 16.0, 0.9, 0.3]];
  const glintOp = 1 - 0.3 * p.inhale;
  for (const [x, y, l, a] of gl) if (vis(x, y)) { const d = [Math.cos(a), Math.sin(a)], c = [x + d[0] * drift, y + d[1] * drift]; g += `<path d="M${pt(LP(c[0] - d[0] * l / 2, c[1] - d[1] * l / 2, 0.1, y > 12))}L${pt(LP(c[0] + d[0] * l / 2, c[1] + d[1] * l / 2, 0.1, y > 12))}" stroke="${C("Glint")}" stroke-width="${F2(0.25 * s0)}" stroke-linecap="round" opacity="${F2(glintOp)}"/>`; }
  const toothGl = [[-0.7, 10.4], [0.75, 10.5], [-2.9, 10.3], [2.4, 10.2], [3.6, 10.1]];
  const tgl = (k, op) => toothGl.slice(0, k).map(([x, y]) => vis(x, y) ? `<path d="M${pt(LP(x, y - 0.3 + drift * 0.5, 0.12))}L${pt(LP(x, y + 0.5 + drift * 0.5, 0.12))}" stroke="${C0.Glint}" stroke-width="${F2(0.25 * s0)}" stroke-linecap="round" opacity="${F2(op)}"/>` : "").join("");
  g += tgl(3, glintOp * Math.max(0.3, lit));
  // rim light on the top contours (cranium only), fades with lit
  { const cr = hull2(rings.slice(0, 8).flat()), cx = cr.reduce((a, b) => a + b[0], 0) / cr.length, cyy = cr.reduce((a, b) => a + b[1], 0) / cr.length; let run = [], rim = "";
    for (let i = 0; i < cr.length; i++) { const a = cr[i], b = cr[(i + 1) % cr.length], m = [(a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cyy], e = n2([b[0] - a[0], b[1] - a[1]]); let nn = [e[1], -e[0]]; if (nn[0] * m[0] + nn[1] * m[1] < 0) nn = [-nn[0], -nn[1]];
      if (nn[1] < -0.45) { if (!run.length) run.push(a); run.push(b); } else if (run.length) { rim += `<path d="M${run.map(pt).join("L")}" fill="none" stroke="${C0.Rim}" stroke-width="${F2(C0.A.rim)}" stroke-linecap="round" opacity="${F2(0.75 * lit)}"/>`; run = []; } }
    if (run.length) rim += `<path d="M${run.map(pt).join("L")}" fill="none" stroke="${C0.Rim}" stroke-width="${F2(C0.A.rim)}" stroke-linecap="round" opacity="${F2(0.75 * lit)}"/>`;
    s += `<g clip-path="url(#${clipId})">${g}</g>`;
    // darkness: he slides out of the candle's reach (lit -> 0 leaves the eyes + 5 tooth glints)
    if (lit < 0.999) s += `<g clip-path="url(#${clipId})"><rect x="-60" y="-60" width="1200" height="2040" fill="${C0.black}" opacity="${F2(0.92 * (1 - lit) ** 1.5)}"/></g>`;
    if (beat === "up" && lit < 0.6) s += tgl(5, 0.85 * (1 - lit));
    // jaw-up neck cords (4) under the jaw
    if (upF > 0.2) for (const x of [-3, -1, 1, 3]) s += `<path d="M${pt(XY(X.P([x, 16.2, -3])))}Q${pt(XY(X.P([x * 1.1, 12, -9])))} ${pt(XY(X.P([x * 1.2, 4, -13])))}" fill="none" stroke="${mixc(C0.SkinS, C0.black, 1 - lit)}" stroke-width="${F2(0.5 * s0)}" stroke-linecap="round" opacity="${F2(upF)}"/>`;
    s += rim;
  }
  // eyes: glow (2 hand-cut shapes), dot 1.2 across, pupil 0.35; eyes are brightest when the room is darkest; in "slide" they lag 4 f
  const pe = beat === "slide" ? facePose(beat, Math.max(0, t - 4 * FR), st) : p, XE = pe === p ? X : headXf(cam, [A0[0], A0[1] - pe.back, A0[2] + pe.rise], pe);
  const eyes = [];
  for (const so of sockets) {
    if (!(XE.facing(L(so.c[0], so.c[1]), normalAt(so.c[0], so.c[1])) > 0.02)) continue;
    const gy2 = cl(pe.gaze[1] * 1.3, -(so.h / 2 - 0.65), so.h / 2 - 0.65), gx2 = cl(pe.gaze[0] * 1.7 / 1.7, -1.7, 1.7);
    const ec = [so.c[0] + gx2, so.c[1] + gy2], q = XE.P(L(ec[0], ec[1], 0.1)), k = q.s, gd = n2([pe.gaze[0] + 1e-3, pe.gaze[1]]);
    const cut = (r, n, sd) => { const o = []; for (let i = 0; i < n; i++) { const a = (i + jit(sd + i, 0.25)) / n * 2 * Math.PI, rr = r * (1 + jit(sd + 40 + i, 0.16)); o.push([q.x + 0.2 * k * gd[0] + rr * Math.cos(a), q.y + 0.2 * k * gd[1] + rr * Math.sin(a)]); } return o; };
    const op = pe.dot;
    if (C0.A.glow1 > 0 && glow > 0.01) s += path(smoothD(cut(2.1 * k, 8, 1000 + so.sx * 50)), C0.Glow2, ` opacity="${F2(C0.A.glow2 * glow * op)}"`) + path(smoothD(cut(1.1 * k, 7, 1100 + so.sx * 50)), C0.Glow1, ` opacity="${F2(C0.A.glow1 * glow * op)}"`);
    const dot = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI; dot.push([q.x + 0.6 * k * (1 + jit(1200 + so.sx * 9 + i, 0.07)) * Math.cos(a), q.y + 0.6 * k * (1 + jit(1300 + so.sx * 9 + i, 0.07)) * Math.sin(a)]); }
    s += path(smoothD(dot), C0.Eye, ` opacity="${F2(op)}"`) + `<circle cx="${F2(q.x + 0.12 * k * gd[0])}" cy="${F2(q.y + 0.12 * k * gd[1])}" r="${F2(0.175 * k)}" fill="${C0.Pupil}" opacity="${F2(op)}"/>`;
    eyes.push([q.x, q.y]);
  }
  // door-edge shadow band (1.2 cm, Dark 60 %) down the door side of the crack
  const crack = st.crack ?? 0.55, swing = st.swing ?? 0, th = GEO.leafAngle(crack, swing) * D2R, ex = 250 + 48 * Math.cos(th), ey = 83 + 48 * Math.sin(th);
  { const a = cam.project([ex, ey, 0]), b = cam.project([ex, ey, 104]), j = cam.project([298, 83, 52]), m = cam.project([ex, ey, 52]), dd = n2([j.x - m.x, j.y - m.y]), w = 1.2 * m.s;
    s += `<path d="M${pt([a.x, a.y])}L${pt([b.x, b.y])}L${pt([b.x + dd[0] * w, b.y + dd[1] * w])}L${pt([a.x + dd[0] * w, a.y + dd[1] * w])}Z" fill="${C0.Dark}" opacity="0.6"/>`; }
  // fog (outside the crack: drawn after the door): 3 nested hand-cut lobes, 30 / 18 / 10 %, 25 -> 40 cm out, sinking 8, gone after 1.5 s
  let fog = "";
  if (p.fogAge >= 0 && p.fogAge < 1.5) {
    const u = p.fogAge / 1.5, m0 = X.world([0, 12 + drop * 0.5, 4]), out = [0, 1, 0], boil = Math.floor(f / 3);
    [[1, 0.3], [0.7, 0.18], [0.45, 0.1]].reverse().forEach(([sc, op], li) => {
      const r = lerp(6, 16, u) * (1.25 - 0.25 * sc) * (li === 2 ? 0.55 : li === 1 ? 0.8 : 1), c = add(m0, add(mul(out, lerp(10, 32, u) * (0.85 + 0.1 * li)), [lerp(-2, 3, u), 0, -8 * u + li * 0.6]));
      const q = cam.project(c), o = [];
      for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI, rr = (r + jit(boil * 31 + li * 7 + i, 0.4 * 2.5)) * q.s; o.push([q.x + rr * Math.cos(a) * 1.25, q.y + rr * Math.sin(a) * 0.8]); }
      fog += path(smoothD(o), C0.Fog, ` opacity="${F2(op * (li === 0 ? 0.33 : li === 1 ? 0.6 : 1) * (1 - u) ** 0.8 * 3.3 / 3.3)}"`);
    });
  }
  // logs: one head, hidden body (no shoulders drawn)
  const h0 = X.P([0, 2, -8]), up = X.P([0, -10, -8]), dn = X.P([0, 16, -2]);
  logHead({ owner: "rawhead", head: [h0.x, h0.y], rot: Math.atan2(up.x - h0.x, -(up.y - h0.y)) / D2R, headH: 30 * s0, headW: 24 * s0, jaw: [dn.x, dn.y], neckTop: [h0.x, h0.y], neckBase: [h0.x, h0.y], k: 1, view: "front", hidden: true });
  const masked = st.mask === false ? s : slitMask(cam, crack, swing).wrap(s);
  return { svg: masked, fog, eyes, k: s0, faceH: Math.hypot(X.P([0, -13, -5]).x - X.P([0, 17, 2.7]).x, X.P([0, -13, -5]).y - X.P([0, 17, 2.7]).y), toString() { return masked + fog; } };
}

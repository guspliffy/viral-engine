// The Dullahan: THE RIDER: his head, the hair rope, the long arm, the hands, four bodies, the moves (D1, 22 Dec 2026). Typed off dul-sheet.png and key-I1 / I8.
// ============================== USAGE ==============================
//   import * as DR from "./folklore/cast/dullahan.mjs";   DU.resetIds(); DU.mood(...) first. Pure functions of (t, numbers), screen px, k = px per hh.
//
// HEAD   h = dulHead({ x, y (middle of the face), k, yaw, roll, pitch, grin, open, brow, eyes, dartGain, wide, glow, throb, t, seed, fist, past, wind, rest, knot })  ->  { back (glow, loose strands), front (face, hair, rope, knot), svg, at: { fist, chin, mouth, eyeL, eyeR, ear, crown } }
//   the head is 1.35 k tall, ~1 k wide. yaw -60..60 (+ looks to screen right); from behind |yaw| 120..180 (180 = straight from behind, 142 = he looks to screen right and the end of the grin shows, -142 left). 62..118 does not exist: pass it in a cut.
//   roll + = clockwise. pitch + looks down (-25..25). grin 1 ear to ear .. 0 shut (sheet head 5). open 0..0.5 = he talks (the jaw drops inside the grin), 1 = the call (sheet head 3). brow 0..1 = one ridge goes up (18).
//   eyes "dart" (default; dartGain 1 racing .. 0 a slow heavy roll) | "still" (dead still at the camera, both round) | { L: [x, y], R: [x, y] } -1..1 (screen left / right eye). wide 0..1 = both eyes round (follows "still"; ramp it with eyesLock).
//   glow 0..1.6, throb 0..1 (one heart beat). fist [x, y] = where the rope hangs from; left out = straight above him. past: (t) => ({ x, y, roll }) = the same head earlier: hair lags. wind -1..1: strands stream to screen left (+) / right (-).
//   rest: true = he lies on something (25, 27): contact shadow, hair drapes; use roll 50..65 with the fist to the upper right (-50..-65 upper left), yaw 0..15. restShadow [dx, dy] moves the shadow.
// HANG   g = hang(fist, t, { past: (t) => [x, y] of the fist, k, L = 1.44 k, idle 1 })  ->  { x, y, roll }: spread it into dulHead, with fist. 6-10 f behind the fist, one small overshoot. No `past` = only the slow idle swing.
// ARM    a = dulArm({ from, to, k, sag 0.16, width 1 | [root, wrist] half widths in hh, hand "fist" | "feel" | "flat" | "grip" | null, wrinkles 0..1, bend, via, edge, press, handAng, fistRoll, owner })  ->  { under (sleeve), over (hand), svg (sleeve only), at: { shoulder, wrist, dir, grip | tip } }
//   `to` = the hole of the fist (the rope) or the wrist (other hands). One bend at any length; sag = bow up in shares of the length (0 straight, 0.3 strong, negative = hangs). Arm nearly vertical: fix the side with bend 1 | -1. via [x, y] = a real elbow (ride only). edge: true when `from` lies off frame or behind the door edge.
//   ORDER with the head: a.under, h.back, h.front, a.over. Grandma's hands in 28 / 29 go to at.wrist, drawn after a.over.
//   dulFist({ x, y, k, side 1 | -1 (arm comes from screen right | left), ang }), dulHand(pose, { x, y (wrist), k, side, ang, press: [tips, thumb] 0..1 }) alone -> { over, at }; dulArm already draws them.
// BODY   b = dulBody(view, { x, y, k, t, flip, lean deg, breath, chest 0..1 })  ->  { back, front, hands, at: { shoulderR (the holding arm), shoulderL, collar, handFree, seat } }.   ORDER: b.back, a.under, b.front, h.back, h.front, a.over, (the door's lower leaf), b.hands
//   door        1, 2, 5, 12: x, y = the door's top edge under his free hand; collar 4 hh above, body runs 3.2 hh below: the lower leaf covers it. Holding arm goes to screen LEFT. lean = 0 is the key.
//   overCollar  3, 4: x, y = the middle of the black ring; shoulders 4.6 hh wide, reaches 5.6 hh down; shrug 0..1, rim 0..1 (firelight on the shoulders). Draw a.under + head FIRST, then b.front over the shoulder.
//   stand       20A: x, y = the middle of the coat at the hips; ring 3 hh above, hem 1.9 hh below. chest fills, buttons part, collar lifts. Holding arm on screen right (flip = left).
//   ride        side view facing right; x, y = the saddle; tail 0..1 = coat tails fly. Also b.over (cape + collar), b.arm, at.knee, at.fist, at.head (spread into dulHead). rideOff() in dullahan-horse.mjs puts it together.
// MOVES  t = seconds since the move began -> numbers (dx, dy in hh, the rest goes straight into dulHead):
//   bendIn {dx (from the far side, 0 at .6 s), dy, lean} | swingLook {dx, dy, yaw} (from behind; keys: [[t, dx, yaw]]) | pullOut {u 0..1, wind, roll} ({ up: true } in 18) | lampWalk {u, dx, dy, yaw, near} | sinkUnder {dy (-2.6 = above the picture .. 0), roll} |
//   chestFill {chest, lift, open, pitch, glow, shake -1..1} (call at 1.05 s: { call }) | feelWall {dx (grows), dy, press, ang} | listen {dartGain, roll, throb} ({ beats: cue times, t0 }) | throbAt(t, beats) | eyesLock {eyes, wide} ({ at }) | lunge {u, wind (times the way he flies: -m.wind to the left), open, shake} (stop at .45 s) | grinClose {grin, pitch, dy, dartGain, glow}
//   dartEyes(t, seed, gain) -> { L, R }: 5-8 jumps a second and eye.
// Weight at k 330: head 56 KB, arm 19, door 58, stand 63, overCollar 37, ride 62. ONE resetIds() per svg.
// Proof: node tools/svg2d/lib/folklore/cast/dullahan-proof.mjs heads | i1 | body | arm | horse | motion | big | checks
// ===================================================================
import * as DU from "../../legend-dul-look.mjs";
import { logArm, logHand, logHead, logLeg } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = DU;
const D = Math.PI / 180, TAU = Math.PI * 2, HU = 101.5;   // HU = sheet px per hh of the head sheet (head 1.35 hh = 137 px)
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, out3 = (u) => 1 - (1 - clamp(u)) ** 3, mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ==================== drawing tools (mechanics of kun-hands.mjs) ====================
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
// a curve through hand-typed points; [x, y, 1] = a cut corner
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  const r1 = (v) => Math.round(v * 10) / 10; let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < last; i++) { const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.34, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey; }
  return d + (closed ? "Z" : "");
}
const poly = (P) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z";
export function sample(P, st = 4) {
  const N = P.length, out = []; if (N < 2) return P;
  const at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
// normals along a sampled line: at(s 0..1, v px sideways, + = to the right of the walking direction)
function rail(C) {
  const N = C.length - 1; return (s, v = 0) => { const q = clamp(s) * N, i = Math.min(N - 1, Math.floor(q)), z = q - i, a = C[Math.max(0, i - 1)], b = C[i], c = C[i + 1], d = C[Math.min(N, i + 2)], tx = lerp(c[0] - a[0], d[0] - b[0], z), ty = lerp(c[1] - a[1], d[1] - b[1], z), l = Math.hypot(tx, ty) || 1, e = (s < 0 ? s : s > 1 ? s - 1 : 0) * N * Math.hypot(c[0] - b[0], c[1] - b[1]); return [lerp(b[0], c[0], z) - ty / l * v + tx / l * e, lerp(b[1], c[1], z) + tx / l * v + ty / l * e]; };
}
const pointed = (P) => { const h = P.length / 2, a = P[h - 1], b = P[h]; return [...P.slice(0, h - 1), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1], ...P.slice(h + 1)]; };
function tubeP(C, w, tip = true) { const N = C.length, at = rail(C), L = [], R = []; for (let i = 0; i < N; i++) { const s = i / (N - 1), h = w(s); L.push(at(s, -h)); R.push(at(s, h)); } return [...L, ...(tip ? [at(1 + 0.4 / N, 0)] : []), ...R.reverse()]; }
export const ink = (d, w, col = E.ink, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
export const fill = (d, col, op = 1) => `<path d="${d}" fill="${col}"${op < 1 ? ` opacity="${f1(op * 10) / 10}"` : ""}/>`;
export function taper(P, w, { col = E.ink, a = 0.15, b = 0.15, op = 1, st = 3 } = {}) { const C = sample(P, st); return fill(path(tubeP(C, (s) => w / 2 * Math.max(0.1, Math.min(1, a > 0 ? 0.1 + s / a / 1.8 : 1, b > 0 ? 0.1 + (1 - s) / b / 1.8 : 1)), false)), col, op); }
// a painted form: fill, inside (clipped), ink outside. The ink sits half outside the fill, a second stroke swells it to the lower right
export function shape(P, col, inside = "", w = 0, swell = 0.24) {
  const d = typeof P === "string" ? P : path(P); if (!inside && !w) return fill(d, col);
  const id = DU.uid("s"); let s = `<path id="${id}" d="${d}" fill="${col}"/>`;
  if (inside) { const c = DU.uid("c"); s = `<clipPath id="${c}"><use href="#${id}"/></clipPath>` + s + `<g clip-path="url(#${c})">${inside}</g>`; }
  if (!w) return s; const a = `fill="none" stroke="${E.ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="${f1(w)}"`, o = f1(w * swell);
  return s + `<path d="${d}" ${a}/>` + (swell ? `<path d="${d}" ${a} transform="translate(${o} ${o})"/>` : "");
}
// a hanging water streak on wet cloth: thin top, fat round bottom
const drip = (x, y, l, w) => path([[x, y, 1], [x + w * 0.3, y + l * 0.45], [x + w * 0.5, y + l * 0.82], [x, y + l], [x - w * 0.5, y + l * 0.82], [x - w * 0.24, y + l * 0.45]]);
const grain = (box, n, seed, col, z, op) => { let d = ""; for (let i = 0; i < n; i++) { const x = lerp(box[0], box[2], hash(seed + i * 3.1)), y = lerp(box[1], box[3], hash(seed + i * 5.7)), l = z * (0.5 + 1.2 * hash(seed + i * 7.3)); d += `M${f1(x)} ${f1(y)}l${f1(l)} ${f1(l * (hash(seed + i) - 0.4))}`; } return `<path d="${d}" stroke="${col}" stroke-width="${f1(z * 0.42)}" stroke-linecap="round" fill="none" opacity="${op}"/>`; };

// ==================== THE EYES ====================
// 5-8 jumps a second, each eye its own clock; a jump takes 2 frames, then the eye stands. gain 1 = racing, 0 = a slow heavy roll
export function dartEyes(t, seed = 1, gain = 1) {
  const one = (sd, n) => {
    const P = n, i0 = Math.floor(t / P), T = (i) => (i + 0.62 * (hash(sd + i * 1.37) - 0.5)) * P, spot = (i) => { const q = hash(sd * 3 + i * 2.71), a = (i * 137.5 + 150 * hash(sd + i * 4.3)) * D, r = q < 0.16 ? 0.2 : 0.72 + 0.28 * hash(sd + i * 6.1); return [Math.cos(a) * r, Math.sin(a) * r * 0.86]; };
    let i = i0 + 1; while (T(i) > t) i--; const u = clamp((t - T(i)) / (2 / 30)), a = spot(i - 1), b = spot(i); return mid(a, b, u * u * (3 - 2 * u));
  };
  const g = clamp(gain), L = one(seed * 11 + 3, 0.158), R = one(seed * 17 + 40, 0.139), sl = (p) => [0.55 * Math.sin(t * 2.1 + p), 0.5 * Math.cos(t * 1.5 + p * 1.7)];
  return { L: mid(sl(seed), L, g), R: mid(sl(seed + 0.9), R, g) };
}

// ==================== THE HEAD ====================
// Typed off dul-sheet.png, heads 1-5, sheet px, origin = the middle of the face (74, 686). x right, y down.
const ROWY = [-88, -77, -63, -47, -31, -20, -13, 2, 20, 40, 54, 62.5, 68];
const FRONT = [2.4, 9, 26.5, 38.5, 43.5, 46.5, 50.5, 42.5, 32.5, 21.5, 13.4, 9, 4.2], SHUT = [2.4, 9, 26.5, 38.5, 43.5, 44.5, 43.5, 37.5, 28.5, 17.5, 11.2, 7.8, 3.8];
const Y30 = { l: [-5, -14, -30, -41.5, -46.5, -47.5, -47.5, -36, -24.5, -13, -5.5, -2.2, 1.4], r: [5, 10, 22.5, 32.5, 37.5, 39.5, 41, 37, 25, 16.5, 11.6, 9.4, 6.4] };
const Y60 = { l: [-9, -19, -34, -43.5, -47.5, -48.5, -46, -31, -16, -4, 2.6, 6.4, 10], r: [3, 9, 20, 29, 33, 35, 35.5, 31, 24.5, 21, 19.6, 18, 14.6] };
const UP = [[-38, -6], [-33, 1], [-26, 7.6], [-15, 14.6], [0, 18], [15, 14.6], [26, 7.6], [33, 1], [38, -6]], LO = [[-38, -6], [-31.5, 10.5], [-24.5, 24.5], [-13.5, 41], [0, 49.6], [13.5, 41], [24.5, 24.5], [31.5, 10.5], [38, -6]];
const CUP = [[-13.6, 42], [-15.6, 32], [-14.6, 22], [-8.6, 13.5], [0, 10.5], [8.6, 13.5], [14.6, 22], [15.6, 32], [13.6, 42]], CLO = [[-13.6, 42], [-13, 51], [-11, 60], [-6.6, 68.5], [0, 72], [6.6, 68.5], [11, 60], [13, 51], [13.6, 42]];
const SUP = [[-13, 43.6], [-10, 42], [-7, 41.2], [-3.4, 41], [0, 41.6], [3.4, 41], [7, 41.2], [10, 42], [13, 43.6]];
const SPOTS = [[-35, -47, 5.4, 3.8, -30], [-28.5, -52, 3.4, 2.4, -30], [-22, -54.5, 2.6, 1.7, -20], [-42, -33, 3, 4.4, 10], [-43, -24, 3, 3.6, 0], [13, -59, 3, 4.2, -25], [23, -51, 4.4, 4.6, -20], [16.5, -48, 2, 2.4, 0], [33, -45, 4.6, 3.6, 40], [26.5, -43, 1.9, 1.5, 20], [40, -34, 2.4, 4, -10], [41.5, -25, 2, 3, 0]];
// hair: [half width, where it leaves the skull (0..1), root .. tip]
const FRONTHAIR = [[7.6, 0.5, [18, -118], [11, -98], [-8, -81], [-34, -69], [-54, -48], [-61, -24]], [7.8, 0.54, [20, -108], [14, -87], [-6, -70], [-32, -60], [-50, -36], [-61, -6], [-55, 20]], [6.8, 0.56, [16, -104], [20, -83], [31, -63], [44, -47], [51, -28], [57, -5], [50, 15], [46, 40]], [5.8, 0.5, [19, -98], [28, -81], [39, -68], [50, -53], [57, -28]]];
const NAPE = [[9, 0.5, [18, -104], [32, -74], [50, -46], [57, -16], [58, 12]], [9, 0.5, [-6, -98], [-28, -74], [-48, -48], [-57, -16], [-60, 16]], [9.6, 0.56, [14, -104], [22, -72], [37, -40], [44, -4], [42, 38]], [9.6, 0.56, [-2, -100], [-16, -72], [-36, -42], [-45, -4], [-46, 40]], [10, 0.6, [12, -102], [12, -70], [21, -34], [26, 6], [21, 56]], [10, 0.6, [2, -100], [-6, -70], [-20, -34], [-27, 6], [-30, 54]], [10.4, 0.62, [8, -102], [4, -70], [0, -32], [-2, 10], [-6, 64]]];
const BACKHAIR = [[3.8, 0.12, [-38, -16], [-46, 6], [-44, 24], [-49, 38], [-47, 52]], [3.6, 0.1, [36, -10], [38, 10], [33, 26], [33, 44]], [3.2, 0.12, [-42, -34], [-62, -10], [-64, 8], [-58, 26]]];

const rowAt = (R, y) => { let i = 0; while (i < ROWY.length - 2 && ROWY[i + 1] < y) i++; return lerp(R[i], R[i + 1], clamp((y - ROWY[i]) / (ROWY[i + 1] - ROWY[i]))); };

export function dulHead(o) {
  const k = o.k, s = k / HU, t = o.t ?? 0, seed = o.seed ?? 1, yaw0 = ((((o.yaw ?? 0) + 180) % 360) + 360) % 360 - 180, back = Math.abs(yaw0) > 90, roll = o.roll ?? 0, pitch = clamp(o.pitch ?? 0, -30, 30), grin = clamp(o.grin ?? 1), open = clamp(o.open ?? 0), rest = !!o.rest, glow = o.glow ?? 1, throb = o.throb ?? 0;
  const yaw = back ? clamp(Math.sign(yaw0) * (180 - Math.abs(yaw0)), -62, 62) : clamp(yaw0, -62, 62), sg = yaw < 0 ? -1 : 1, ya = Math.abs(yaw), ov = sm(0.55, 1, open), sh = sm(0.35, 1, 1 - grin), w = Math.max(Math.min(3.2, 0.05 * k), 0.0212 * k), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  const still = o.eyes === "still", wide = clamp(o.wide ?? (still ? 1 : 0)), brow = clamp(o.brow ?? 0), E0 = typeof o.eyes === "object" ? o.eyes : still ? { L: [0, 0], R: [0, 0] } : dartEyes(t, seed, o.dartGain ?? 1);
  // ---- the skull: half widths per row for this yaw, then everything on the face is wound round it
  const wf = ROWY.map((_, i) => lerp(FRONT[i], SHUT[i], sh) - (i > 6 && i < 11 ? 2.2 * ov : 0) - 1.6 * ov * (i === 6 ? 1 : 0));
  const pick = (S) => ROWY.map((_, i) => { const f = S === "l" ? -wf[i] : wf[i], K = sg > 0 ? S : S === "l" ? "r" : "l", a = sg * Y30[K][i] + (S === "l" ? 1 : -1) * (FRONT[i] - wf[i]), b = sg * Y60[K][i] + (S === "l" ? 1 : -1) * (FRONT[i] - wf[i]); return ya < 30 ? lerp(f, a, sm(0, 30, ya) * 0.4 + ya / 30 * 0.6) : lerp(a, b, (ya - 30) / 30); });
  const xl = pick("l"), xr = pick("r"), drop = 18 * open;
  const jaw = (y) => y <= 14 ? 0 : drop * sm(14, 56, y), py = (y, m = 1) => y + pitch * 0.62 * m * (y < 0 ? 1 - (y / 84) ** 2 : 1 - (y / 72) ** 2 * (y < 72 ? 1 : 0)) * (y > 72 ? 0 : 1);
  const T = ([x, y]) => [o.x + (x * cr - y * sr) * s, o.y + (x * sr + y * cr) * s];
  // F: a point typed on the flat front face -> screen, wound round the turned skull. jawed = moves with the lower jaw
  const th = yaw * 0.8, wind = (x, y) => { const f = rowAt(wf, y), q = x / f, a = xl0(y), b = xr0(y), c = (a + b) / 2, h = (b - a) / 2; if (Math.abs(q) >= 1) return x < 0 ? a + (x + f) : b + (x - f); return c + h * Math.sin(clamp(Math.asin(q) / D + th, -90, 90) * D); };
  const xl0 = (y) => rowAt(xl, y), xr0 = (y) => rowAt(xr, y);
  const F = ([x, y, c]) => { const p = T([wind(x, y), py(y)]); return c ? [...p, 1] : p; }, FJ = (d) => ([x, y, c]) => { const p = T([wind(x, Math.min(y, 66)), py(y) + d]); return c ? [...p, 1] : p; };
  const hx = (x, y) => { const f = rowAt(wf, y), a = xl0(y), b = xr0(y); return Math.abs(x) >= f ? (x < 0 ? a + x + f : b + x - f) : (a + b) / 2 + (b - a) / 2 * x / f; };
  // ---- contour
  const corner = grin > 0.5 ? 1 : 0, CL = ROWY.map((y, i) => [xl[i], py(y, 0.4) + jaw(y)]), CR = ROWY.map((y, i) => [xr[i], py(y, 0.4) + jaw(y)]);
  const cont = [...CR.map((p, i) => T(p).concat(i === 6 && corner ? [1] : [])), T([(xl[12] + xr[12]) / 2, 70 + drop]), ...CL.slice().reverse().map((p, i) => T(p).concat(12 - i === 6 && corner ? [1] : []))];
  if (back) {
    const H = hairOf(o, { T, hx, py, s, k, t, seed, w, roll, rest, nape: true }), sd = rest ? restShadow(o, cont, s) : "", bk = glowOf(o, s, glow, throb) + sd, ch = T([(xl[12] + xr[12]) / 2, 69 + drop]), fc = T([(sg > 0 ? xr : xl)[5] * 0.9, 0]);
    logHead({ owner: o.owner ?? "rider", head: [o.x, o.y], rot: roll, headH: 1.35 * k, headW: k, jaw: T([2, -72]), neckTop: T([2, -72]), neckBase: H.fist, k: 1, view: "back", hidden: true });
    const fr = backSkin({ xl, xr, py, T, cont, sg, r: ya, w, s, jaw, grin }) + H.front; return { svg: bk + fr, back: bk, front: fr, at: { fist: H.fist, chin: ch, mouth: fc, eyeL: fc, eyeR: fc, ear: T([0, -13]), crown: T([2, -72]) } };
  }
  // ---- the mouth
  const m = sm(0.25, 1, 1 - grin), shutAt = (u) => 1 - sm(0, 1, clamp((1 - grin) * 1.9 - (1 - Math.abs(u)) * 0.9)), N = 8, us = Array.from({ length: 2 * N + 1 }, (_, i) => i / N - 1);
  const cur = (A, u) => { const q = (u + 1) / 2 * 8, i = Math.min(7, Math.floor(q)), z = q - i, a = A[Math.max(0, i - 1)], b = A[i], c = A[i + 1], d = A[Math.min(8, i + 2)]; return [0, 1].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * z + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * z * z + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * z * z * z)); };
  const up = (u) => { const a = cur(UP, u), b = cur(CUP, u), c = cur(SUP, u), p = mid(a, b, ov); p[1] -= 2.5 * open * (1 - ov) * (1 - u * u); return mid(p, c, m); };
  const lo0 = (u) => mid(cur(LO, u), cur(SUP, u), m), lo = (u) => { const a = cur(LO, u), b = cur(CLO, u), q = up(u), p = mid([a[0], a[1] + drop * (1 - u ** 4)], b, ov), c = mid(p, cur(SUP, u), m); return mid(q, c, shutAt(u)); };
  const Mx = (p) => T([wind(p[0], Math.min(p[1], 60)), py(Math.min(p[1], 66)) + Math.max(0, p[1] - 66)]);
  const UPp = us.map((u) => Mx(up(u))), LOp = us.map((u) => Mx(lo(u))), mouthP = [[...UPp[0], 1], ...UPp.slice(1, -1), [...UPp[2 * N], 1], ...LOp.slice(1, -1).reverse()];
  let teeth = "", gaps = ""; const gap = Math.hypot(LOp[N][0] - UPp[N][0], LOp[N][1] - UPp[N][1]);
  if (grin > 0.06) {
    const nU = 13, nL = 11, len = (u) => { const a = up(u), b = mid(cur(LO, u), cur(CLO, u), ov * 0.35); return mid([0, Math.max(3, b[1] - cur(UP, u)[1])], [0, 23], ov)[1]; };
    const tooth = (u, hw, tipY, root, sd, lower) => { const a = root(u - hw), b = root(u + hw), c = root(u), dy = lower ? -1 : 1, L = tipY, jx = (hash(sd) - 0.5) * 1.1, q = 0.58 + 0.2 * hash(sd + 2), P = (x, y) => Mx([x, y]); return poly([P(a[0], a[1] - dy * 2), P(lerp(a[0], c[0], (1 - q) * 0.45), a[1] + dy * L * 0.6), P(lerp(c[0], a[0], q * 0.72) + jx, c[1] + dy * L * 0.94), P(lerp(c[0], a[0], q * 0.2) + jx, c[1] + dy * L * 1.02), P(lerp(c[0], b[0], q * 0.6) + jx, c[1] + dy * L * 0.95), P(lerp(b[0], c[0], (1 - q) * 0.45), b[1] + dy * L * 0.6), P(b[0], b[1] - dy * 2)]); };
    let d = "", dl = "", dk = "";
    for (let i = 0; i < nU; i++) { const e = (i + 0.5) / nU * 2 - 1, u = Math.sign(e) * Math.abs(e) ** 1.06 * 0.95, hw = 0.056 * (1 - 0.2 * Math.abs(e)) * (0.88 + 0.24 * hash(i * 3 + 5)), v = (0.68 + 0.08 * hash(i * 7 + 1)) * (1 - 0.1 * Math.abs(e)); d += tooth(u, hw, len(u) * v, up, i * 3 + 9, false); const a = up(u + hw * 0.25), b = up(u + hw); dk += poly([Mx([a[0], a[1] - 1]), Mx([lerp(a[0], b[0], 0.2), a[1] + len(u) * v * 0.7]), Mx([lerp(a[0], b[0], 0.55), a[1] + len(u) * v * 0.88]), Mx([b[0], b[1] - 1])]); }
    for (let i = 0; i < nL; i++) { const e = (i + 0.5) / nL * 2 - 1, u = e * 0.8, hw = 0.052 * (0.86 + 0.2 * hash(i * 5 + 2)), v = 0.18 + 0.06 * hash(i * 9 + 4) + 0.34 * ov; dl += tooth(u, hw, len(u) * v, lo, i * 3 + 70, true); }
    const lipSh = path([...UPp.map((p) => [p[0], p[1]]), ...us.map((u) => { const a = up(u); return Mx([a[0], a[1] + 4 * (1 - 0.6 * Math.abs(u)) * Math.min(1, gap / (10 * s))]); }).reverse()]);
    teeth = fill(d + dl, mix(M.tooth, M.rope, 0.5)) + fill(dk, M.ropeD, 0.6) + fill(lipSh, M.hollow, 0.5);
  }
  const mouth = gap > 1.2 ? shape(mouthP, M.gum, teeth, 0) : "", lip = ink(path([...UPp, ...LOp.slice(0, -1).reverse()], true), w * (0.72 + 0.12 * grin));
  // ---- eyes
  const eye = (S) => {
    const L = S === "L", st = (a, b, c, d2) => a.map((v, i) => lerp(lerp(lerp(v, b[i], wide), c[i], ov), d2[i], sh));   // cx cy rx ry tilt point
    const q = L ? st([-17, -26, 16, 16, 0, 0], [-18, -26, 14, 14, 0, 0], [-15, -27, 16, 16, 0, 0], [-18, -19, 12, 8.6, 30, 0.42]) : st([26, -23, 11.8, 5.2, -27, 0.5], [22, -24, 11, 11, 0, 0], [24, -25, 8, 7, -8, 0.1], [21, -19, 11.4, 8, -30, 0.42]);
    if (!L) { q[1] -= 2.4 * brow; q[3] += 3.6 * brow * (1 - wide); q[4] *= 1 - 0.35 * brow; q[5] *= 1 - 0.5 * brow; }
    const [cx, cy, rx, ry, ti, pt] = q, c = Math.cos(ti * D), z = Math.sin(ti * D), ring = (g, dy, n = 14, gy = g) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, sn = Math.sin(a), x = Math.cos(a) * (rx + g), y = Math.sign(sn) * Math.abs(sn) ** (1 + pt) * (ry + gy) * (1 + 0.015 * Math.sin(a * 3 + (L ? 1 : 4))); return [cx + x * c - y * z, cy + dy + x * z + y * c]; });
    const al = clamp(pt / 0.42), hood = ring(6.4, -4.2 - 2.2 * brow, 14, 6.2 + 1.6 * brow), hol = ring(4.4 + 0.4 * al, -2.2, 14, 4.6), soft = ring(7, -1.2, 14, 7.2);
    const g = E0[S], pr = Math.max(L ? 2.7 : 2.3, 4.6 / s) * (0.92 + 0.08 * Math.min(1, rx / 11)), PX = cx + (g[0] * (rx - pr - 1.6)) * c - (g[1] * (ry - pr * 0.9 - 0.6)) * z, PY = cy + (g[0] * (rx - pr - 1.6)) * z + (g[1] * (ry - pr * 0.9 - 0.6)) * c;
    const ballD = path(ring(0, 0).map(F)), pup = path(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return [PX + Math.cos(a) * pr * (1 + 0.06 * Math.sin(i * 2)), PY + Math.sin(a) * pr]; }).map(F));
    const shadeTop = path([...ring(0.5, 0).slice(7), ...ring(-0.5, 2.6 + ry * 0.1).slice(7).reverse()].map(F));
    const tail = al > 0.05 ? (L ? [[cx + rx * 1.02 * c, cy + rx * 1.02 * z], [cx + rx * 1.34, cy + rx * z + 6], [cx + rx * 1.3, cy + rx * z + 11]] : [[cx - rx * 1.02 * c, cy - rx * 1.02 * z], [cx - rx * 1.36, cy - rx * z + 5], [cx - rx * 1.34, cy - rx * z + 10]]) : null;
    return { svg: fill(path(soft.map(F)), mix(M.rskinS, M.rskin, 0.25), 0.8) + (al > 0.02 || brow > 0 ? fill(path(hood.map(F)), mix(M.rskinS, M.hollow, 0.34), Math.max(al, brow)) : "") + (tail ? taper(tail.map(F), w * 0.42, { a: 0, b: 0.8, op: al }) : "") + shape(path(hol.map(F)), M.hollow) + shape(ballD, E.eye, fill(shadeTop, mix(E.eye, M.ropeD, 0.45), 0.55), 0) + fill(pup, E.pupil), at: F([cx, cy]), ridge: !L && brow > 0.02 ? taper([[cx - rx - 5, cy - ry - 6 - 2 * brow], [cx - 3, cy - ry - 11 - 5 * brow], [cx + rx + 3, cy - ry - 7 - 4 * brow]].map(F), w * 0.55, { op: brow }) : "" };
  };
  const eL = eye("L"), eR = eye("R");
  // ---- the skin, everything inside the contour
  const deep = mix(M.rskinS, M.hollow, 0.3), hol = (sd) => path([[sd * 52, -13], [sd * 44, -7], [sd * 36, 3], [sd * lerp(30, 21, ov), lerp(16, 20, ov)], [sd * lerp(31, 24, ov), 30], [sd * 38, 15], [sd * 48, 0]].map(F));
  const sunk = (sd) => path([[sd * 46, -9, 1], [sd * 34, lerp(-6, -10, ov)], [sd * 25, 6], [sd * 21, 26], [sd * 25, 34], [sd * 31, 18], [sd * 43, -1]].map(F));
  const blob = ([x, y, a, b, r]) => path(Array.from({ length: 8 }, (_, i) => { const q = i / 8 * TAU, e = 1 + 0.14 * (hash(x * 3 + i) - 0.5), u = Math.cos(q) * a * e, v = Math.sin(q) * b * e, c = Math.cos(r * D), z = Math.sin(r * D); const Y = y + u * z + v * c, m = rowAt(wf, Y) * 0.985; return F([clamp(x + u * c - v * z, -m, m), Y]); }));
  let skin = fill(path([[-30, -60], [-12, -66], [14, -68], [24, -50], [10, -38], [4, -20], [10, 0], [2, 12], [-6, 8], [-4, -14], [-10, -44], [-26, -48]].map(F)), M.rskinL, 0.34)
    + fill(path([...CL.slice(7).map(T), T([(xl[12] + xr[12]) / 2 + 4, 80 + drop]), T([xr[11] * 0.2 + xl[11] * 0.8, 58 + drop]), T([xl[9] * 0.8 + xr[9] * 0.2, 36 + jaw(36)])], true), M.rskinL, 0.55) + fill(path([[xl[9] * 0.55, 54 + drop], [(xl[10] + xr[10]) / 2, 57 + drop], [xr[9] * 0.55, 54 + drop], [xr[11] * 0.7, 63 + drop], [(xl[12] + xr[12]) / 2, 66 + drop], [xl[11] * 0.7, 63 + drop]].map(T)), M.rskinL, 0.8)
    + fill(hol(-1) + hol(1), M.rskinS, 0.72 * grin + 0.1) + fill(path([[-52, -30], [-40, -56], [-14, -66], [8, -72], [20, -66], [40, -54], [52, -30], [44, -38], [28, -52], [14, -62], [2, -60], [-18, -57], [-34, -46], [-44, -30]].map(F)), M.rskinS, 0.7);
  if (ov > 0 || sh > 0) skin += fill(sunk(-1) + sunk(1), deep, 0.62 * ov + 0.62 * sh);
  skin += fill(SPOTS.map(blob).join(""), M.mould, 0.8) + grain([o.x - 50 * s, o.y - 66 * s, o.x + 50 * s, o.y + 80 * s], 34, 7, M.rskinS, 2.6 * s, 0.4);
  // the turned side: a hand-cut shadow along the side that looks away from the light it gives itself
  if (ya > 8) { const S = sg > 0 ? CL : CR, e = sm(8, 40, ya) * 11; skin += fill(path([...S.slice(1).map(T), ...S.slice(1).reverse().map(([x, y]) => T([x + sg * e * (y < 40 ? 1 : 0.4), y]))]), M.rskinS, 0.6); }
  const slit = (P, wd) => fill(path(P.map(F)), E.ink), nose = slit([[2.6, -8.5], [2.4, -2], [0.4, 5.4], [-1.4, 6], [-1.2, 0], [0.8, -7]]) + slit([[6, -8.5], [7.8, -7.5], [8.6, 0], [7.8, 6], [6, 5], [5.4, -2]]);
  const nw = w * 0.5, lines = (sd) => taper([[sd * 49, -13], [sd * 43, -9.5], [sd * 36, -4], [sd * 30, 2]].map(F), nw * 1.5, { a: 0.02, b: 0.6, op: grin }) + taper([[sd * 40, -16 + 3 * ov], [sd * 33, -12], [sd * 27, -6]].map(F), nw * 0.8, { a: 0.5, b: 0.6, col: mix(M.rskinS, E.ink, 0.45) });
  const extra = taper([[-3, -66], [6, -60], [1, -53], [-9, -48]].map(F), nw * 0.8, { col: mix(M.rskinS, E.ink, 0.35), a: 0.4, b: 0.7 }) + (ov > 0.02 ? taper([[-49, -13], [-36, -16], [-26, -8], [-22, 8]].map(F), nw, { op: ov }) + taper([[49, -13], [38, -16], [28, -8], [24, 6]].map(F), nw, { op: ov }) : "") + (sh > 0.02 ? taper([[-43, 0], [-33, 12], [-26, 28]].map(F), nw, { op: sh, a: 0.5, b: 0.6 }) + taper([[43, 0], [33, 12], [26, 28]].map(F), nw, { op: sh, a: 0.5, b: 0.6 }) + taper([[-3, 48], [1, 49], [5, 48]].map(F), nw, { op: sh * 0.5 }) : "");
  const face = shape(path(cont), M.rskin, skin + lines(-1) + lines(1) + extra + eL.svg + eR.svg + eR.ridge + nose + mouth + lip, w);
  // ---- hair
  const H = hairOf(o, { T, hx, py, s, k, t, seed, w, roll, rest });
  const at = { fist: H.fist, chin: T([(xl[12] + xr[12]) / 2, 69 + drop]), mouth: Mx(mid(up(0), lo(0))), eyeL: eL.at, eyeR: eR.at, ear: T([(yaw >= 0 ? xl : xr)[6], py(-13, 0.4)]), crown: T([2, -72]) };
  logHead({ owner: o.owner ?? "rider", head: [o.x, o.y], rot: roll, headH: 1.35 * k, headW: k, jaw: at.crown, neckTop: at.crown, neckBase: H.fist, k: 1, view: ya < 45 ? "front" : "side", hidden: true });
  const sd = rest ? restShadow(o, cont, s) : "", bk = glowOf(o, s, glow, throb) + sd + H.back, fr = face + H.front;
  return { svg: bk + fr, back: bk, front: fr, at };
}
const COLD = "#33632f";   // his light as it falls on the dark: screened over navy it gives the green of the sheet
// cold light round him (real gradients, screened). throb 0..1 = one beat
function glowOf(o, s, glow, throb) {
  if (glow <= 0) return ""; const a = DU.uid("g"), g = clamp(glow, 0, 1.6), r = (122 + 36 * throb) * s, st = (p, c, q) => `<stop offset="${p}" stop-color="${c}" stop-opacity="${f1(q * 100) / 100}"/>`, y = o.y + 8 * s, z = g * (0.72 + 0.38 * throb), gc = mix(COLD, E.glow, 0.22), gd = COLD;
  return `<radialGradient id="${a}">${st(0, gc, z)}${st(0.35, gc, 0.86 * z)}${st(0.52, gd, 0.56 * z)}${st(0.66, gd, 0.3 * z)}${st(0.8, gd, 0.11 * z)}${st(0.9, gd, 0.03 * z)}${st(1, E.glow, 0)}</radialGradient><ellipse cx="${f1(o.x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * 1.12)}" fill="url(#${a})" style="mix-blend-mode:screen"/>`;
}
function restShadow(o, cont, s) { const dx = (o.restShadow?.[0] ?? -3) * s, dy = (o.restShadow?.[1] ?? 11) * s, d = path(cont), g = (f, op) => `<path d="${d}" fill="${M.void}" stroke="${M.void}" stroke-width="${f1(f * s)}" stroke-linejoin="round" opacity="${op}" transform="translate(${f1(dx)} ${f1(dy)})"/>`; return g(15, 0.12) + g(8, 0.16) + g(1, 0.3); }

// rope + cap + loose strands. A strand lies on the skull up to `v0`, from there it hangs by its own weight (world down) and lags
function lagOf(o, k) {
  if (!o.past) return () => 0; const memo = new Map();
  return (t) => { const q = Math.round(t * 1e4); if (!memo.has(q)) { const a = o.past(t - 0.05), b = o.past(t); memo.set(q, clamp((b.x - a.x) / 0.05 / k * 15 + ((b.roll ?? 0) - (a.roll ?? 0)) / 0.05 * 0.14, -70, 70)); } return memo.get(q); };
}
function hairOf(o, c) {
  const { T, hx, py, s, k, t, seed, w, roll, rest, nape } = c, lag = lagOf(o, k), W = clamp(o.wind ?? 0, -1, 1) * 78, big = k > 150, cr0 = Math.cos(roll * D), sr0 = Math.sin(roll * D);
  const strand = ([hw, v0, ...P], i, bk) => {
    const C = sample(P, big ? 4 : 3).map(([x, y]) => T([hx(x, y), py(y, 0.4)])), n = C.length - 1, i0 = Math.round(n * v0), Q = C.slice(0, i0 + 1); let ang0 = 0, sd = i * 2.3 + seed;
    const tipX = P[P.length - 1][0] * cr0 - P[P.length - 1][1] * sr0, off = (a) => a * (tipX * a < 0 ? 1 : 0.28), free = clamp(rest ? -roll * 0.72 : -roll, -150, 150);
    for (let j = i0; j < n; j++) { const v = (j + 1 - i0) / (n - i0), dx = C[j + 1][0] - C[j][0], dy = C[j + 1][1] - C[j][1], a = (free * Math.min(1, v * 1.7) + off(lag(t - 0.05 - 0.2 * v) + W * (0.8 + 0.2 * Math.sin(t * 19 - v * 5 + sd))) * Math.min(1, v * 1.5) + (3.5 + 3 * hash(sd)) * Math.sin(TAU * (0.31 + 0.09 * hash(sd + 1)) * t - v * 2.1 + sd) * v) * D, q = Q[Q.length - 1], cc = Math.cos(a), ss = Math.sin(a); Q.push([q[0] + dx * cc - dy * ss, q[1] + dx * ss + dy * cc]); ang0 = a; }
    const wd = (u) => hw * s * (hw > 5 ? 0.03 + 0.97 * sm(-0.01, 0.26, u) : 1) * (0.72 + 0.4 * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.12))) * (1 - sm(0.42, 1.03, u) * 0.93), at = rail(Q);
    const lineAt = (v, a, b, wl, col, op) => taper(Array.from({ length: 6 }, (_, j) => { const u = lerp(a, b, j / 5); return at(u, v * wd(u)); }), wl, { col, op, a: 0.35, b: 0.6, st: 2 });
    const iw = w * (hw > 4 ? 0.5 : 0.42); return fill(path(pointed(tubeP(Q, (u) => wd(u) + iw * (1 - 0.4 * u), false))), E.ink) + fill(path(pointed(tubeP(Q, wd, false))), bk ? mix(M.rope, M.ropeD, bk === 2 ? 0.25 + 0.12 * (i % 3) : 0.3) : M.rope) + (hw > 4 ? fill(path(pointed(tubeP(Array.from({ length: 9 }, (_, j) => at(j / 8, (i < 2 ? -0.62 : 0.62) * wd(j / 8))), (u) => wd(u) * 0.34, false))), mix(M.rope, M.ropeD, 0.5), 0.8) : "") + (hw > 4 ? lineAt(i < 2 ? 0.2 : -0.1, 0.08, 0.86, w * 0.42, E.ink, 1) + lineAt(i < 2 ? 0.62 : -0.6, 0.25, 0.8, w * 0.5, M.ropeL, 0.8) + (hw > 8 && big ? lineAt(-0.38, 0.3, 0.7, w * 0.3, mix(M.ropeD, E.ink, 0.35), 0.9) : "") : lineAt(0, 0.1, 0.7, w * 0.3, M.ropeL, 0.5));
  };
  // the rope: from the fist down to the crown, lobes that wind round it
  const Cr = T([3, -76]), upv = [Math.sin(roll * D), -Math.cos(roll * D)], Fi = o.fist ?? T([6, -146]), L = Math.hypot(Fi[0] - Cr[0], Fi[1] - Cr[1]) || 1, a = [Cr[0] + upv[0] * L * 0.38, Cr[1] + upv[1] * L * 0.38], b = [Fi[0] + (Cr[0] - Fi[0]) * 0.3, Fi[1] + (Cr[1] - Fi[1]) * 0.3 + L * (rest ? 0.1 : 0.03)];
  const S = Array.from({ length: 13 }, (_, i) => { const u = i / 12, v = 1 - u; return [0, 1].map((q) => v ** 3 * Fi[q] + 3 * v * v * u * b[q] + 3 * v * u * u * a[q] + u ** 3 * Cr[q]); }), R = rail(S), thin = clamp(Math.sqrt(70 * s / L), 0.72, 1.12), rw = (u) => lerp(lerp(7.6, 14.5, sm(0, 0.42, u)), 17, sm(0.45, 1, u)) * s * thin;
  const n = 4, sl = 0.2, lobe = (i) => { const c0 = (i + 0.62) / n, h = 0.6 / n, e = (v) => c0 - sl * Math.sin(v * Math.PI / 2) * -1, P = (v, z, bulge = 1) => { const q = e(v) + z * h; return R(clamp(q, -0.05, 1.06), v * rw(clamp(q)) * bulge); };
    // v -1 .. 1: right .. left of the walking line; low end on the viewer's left
    const top = [-1, -0.5, 0, 0.5, 1].map((v) => P(v, -1)), bot = [1, 0.5, 0, -0.5, -1].map((v) => P(v, 1));
    const body = [...top, P(1.02, -0.2, 1.13), ...bot, P(-1.02, 0.2, 1.1)];
    return shape(body, M.rope, fill(path([P(-1.2, 0.35), P(-0.4, 0.4), P(0.4, 0.45), P(1.2, 0.3), P(1.2, 1.3), P(0.3, 1.3), P(-0.4, 1.3), P(-1.2, 1.3)]), mix(M.rope, M.ropeD, 0.55), 0.85), w * 0.8, 0.12) + taper([P(-0.75, -0.45), P(-0.1, -0.5), P(0.7, -0.3)], w * 0.6, { col: M.ropeL, op: 0.85, a: 0.4, b: 0.5 }) + taper([P(-0.85, 0.12), P(0, 0.05), P(0.86, 0.22)], w * 0.36, { a: 0.4, b: 0.5 }); };
  let rope = fill(path(tubeP(S, (u) => rw(u) * 0.92, false)), M.ropeD); for (let i = n - 1; i >= 0; i--) rope += lobe(i);
  // the knot above the fist
  const B = ([x, y]) => [Fi[0] + x * s, Fi[1] + y * s], bun = [[-20, -4], [-24, -15], [-20, -28], [-9, -37], [4, -38], [16, -31], [21, -19], [18, -4]];
  const kn = (P, wd = 0.42, col = E.ink, op = 1) => taper(P.map(B), w * wd, { col, op, a: 0.12, b: 0.3 });
  const knot = o.knot === false ? "" : shape(bun.map(B), M.rope, fill(path([[-26, -8], [-22, -18], [-14, -26], [-16, -14], [-12, 0], [-24, 2]].map(B)), mix(M.rope, M.ropeD, 0.6), 0.8), w * 0.8, 0.15) + kn([[-22, -20], [-12, -28], [2, -31], [14, -29]]) + kn([[-20, -9], [-10, -20], [6, -24], [20, -17]]) + kn([[-14, -2], [-4, -14], [10, -16], [19, -9]]) + kn([[-15, -32], [-4, -34.5], [6, -35]], 0.5, M.ropeL, 0.9) + kn([[-15, -14.5], [-5, -22.5], [6, -27.5]], 0.45, M.ropeL, 0.8);
  const F4 = FRONTHAIR.map((q, i) => (z = i) => strand(q, z, false)), parts = nape ? rope + shape([...[[22, -84], [36, -64], [50, -40], [55, -14], [50, 14], [40, 2], [30, 22], [16, 10], [2, 26], [-14, 10], [-30, 24], [-40, 4], [-51, 14], [-56, -14], [-50, -40], [-34, -66], [-12, -84]].map(([x, y]) => T([hx(x, y), py(y, 0.4)]))], mix(M.rope, M.ropeD, 0.8), "", w * 0.7, 0) + NAPE.map((q, i) => strand(q, i, 2)).join("") + knot : F4[3]() + rope + F4[2]() + F4[0]() + F4[1]() + knot;
  return { back: nape ? "" : BACKHAIR.map((q, i) => strand(q, i + 5, 1)).join(""), front: parts, fist: Fi };
}
// from behind (yaw 105..180): the same silhouette, hair over the skull; turned, the cheekbone, the jaw and the end of the grin show on the side he looks to
function backSkin(c) {
  const { xl, xr, py, T, cont, sg, r, w, s, jaw, grin } = c, X = sg > 0 ? xr : xl, inn = -sg, e = sm(6, 34, r), edge = (y, d) => T([rowAt(X, y) + inn * d, py(y, 0.4) + jaw(y)]);
  const rimL = path([...[-31, -20, -13, 2, 20, 40, 54, 64].map((y) => edge(y, -2)), ...[64, 54, 40, 20, 2, -13, -20, -31].map((y, i) => edge(y, 3 + 4 * Math.sin(i / 7 * Math.PI)))]);
  const mo = [edge(-4, -2), edge(6, 7 * e), edge(16, 13 * e), edge(28, 12 * e), edge(40, 5 * e), edge(48, -2)], z = (a, b) => poly([edge(a, -1), edge(a + 1, 9 * e * Math.sin((a + 4) / 52 * Math.PI)), edge(b - 1, 9 * e * Math.sin((b + 4) / 52 * Math.PI)), edge(b, -1)]);
  return shape(path(cont), mix(M.rskinS, M.hollow, 0.22), fill(path([[-60, -80], [60, -80], [52, -10], [20, 20], [-20, 24], [-52, -8]].map(T)), mix(M.rskinS, M.hollow, 0.6)) + fill(rimL, M.rskinL, 0.75 * e + 0.15) + (e > 0.05 && grin > 0.2 ? shape(path(mo), M.gum, fill(z(5, 11) + z(13, 20) + z(22, 29) + z(31, 38), mix(M.tooth, M.rope, 0.5)), w * 0.6) + taper([edge(-16, -1), edge(-8, 10 * e), edge(2, 17 * e)], w * 0.7, { a: 0.02, b: 0.7 }) : ""), w);
}

// ==================== THE PENDULUM ====================
export const HANG = 1.44;   // hh from the fist down to the middle of the face
export function hang(fist, t, { past, k = 330, L = HANG * k, idle = 1, seed = 1, hz = 1.12, damp = 0.36 } = {}) {
  let d = 0, v = 0; const w0 = TAU * hz;
  if (past) { const h = 1 / 60, n = 108, X = []; for (let i = -1; i <= n + 1; i++) X.push(past(t - (n - i) * h)[0]); for (let i = 0; i < n; i++) { const acc = (X[i + 2] - 2 * X[i + 1] + X[i]) / (h * h); v += (-acc - w0 * w0 * d - 2 * damp * w0 * v) * h; d += v * h; } }
  const q = clamp(d / L, -1.2, 1.2), th = Math.atan(q) + idle * (2.4 * Math.sin(TAU * 0.37 * t + seed) + 0.9 * Math.sin(TAU * 0.83 * t + seed * 2.7)) * D;
  return { x: fist[0] + L * Math.sin(th), y: fist[1] + L * Math.cos(th), roll: -th / D * 0.92 };
}

// ==================== THE FIST AND THE FREE HAND: one mitten + one thumb ====================
// typed off key-I1 (forearm comes from screen right), origin = where the rope runs through, units of the head sheet
const FIST = [[-22.5, 1], [-20.5, -9.5], [-13.5, -16], [-2, -17.5], [9, -15.5], [18.5, -8.5], [23, 1], [22, 11], [17, 18.5], [9.5, 20], [5.6, 15, 1], [-1.5, 14.6], [-11, 16.4], [-19, 11.5]];
const skinPaint = (P, w) => { const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), W = x1 - x0, H = y1 - y0;
  return fill(path([[x0 - W * 0.1, y0 + H * 0.62], [x0 + W * 0.3, y0 + H * 0.8], [x0 + W * 0.66, y0 + H * 0.76], [x1 + W * 0.1, y0 + H * 0.5], [x1 + W * 0.1, y1 + H * 0.2], [x0 - W * 0.1, y1 + H * 0.2]]), M.rgloveD, 0.55) + grain([x0, y0, x1, y1], 12, 3, M.rgloveD, w * 0.8, 0.5); };
export function dulFist(o) {
  const s = o.k / HU * (o.scale ?? 1), sd = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), z = Math.sin(a), w = Math.max(Math.min(3.2, 0.05 * o.k), 0.0225 * o.k), X = ([x, y, q]) => { const u = x * sd; return [o.x + (u * c - y * z) * s, o.y + (u * z + y * c) * s, ...(q ? [1] : [])]; };
  const P = FIST.map(X), over = shape(P, M.rglove, skinPaint(P, w), w) + taper([[4.4, -3], [8.6, 2], [8.8, 9], [5.4, 15.4]].map(X), w * 0.95, { a: 0.35, b: 0.02 }) + taper([[-14, -10], [-8, -13], [1, -13.6]].map(X), w * 0.7, { col: mix(M.rglove, E.glint, 0.5), op: 0.8 });
  if (o.owner !== null) logHand({ owner: o.owner ?? "rider.R", wrist: o.wrist ?? X([20, 2]), tip: X([-20, 0]), grip: [o.x, o.y], pose: "fist", headH: 1.35 * o.k, holds: true, big: true });
  return { under: "", over, svg: over, at: { grip: [o.x, o.y], wrist: X([19, 2]) } };
}
// the free hand. Typed with the forearm coming from screen right; side -1 mirrors, ang turns it. press [a, b] 0..1 = how hard finger tips and palm lie on the wall
const HANDS = {
  grip: [[-1, -5], [-14, -12.5], [-29, -13.5], [-44, -8.5], [-55, 2], [-58.5, 16], [-56, 28], [-47, 35.5], [-33, 37], [-20.5, 33], [-14.5, 24], [-12, 14.5, 1], [-3, 14], [4, 7]],
  feel: [[0, -9], [-14, -13.5], [-32, -16.5], [-52, -17], [-69, -13], [-77.5, -5], [-73, 3], [-58, 5.5], [-41, 6.5], [-29, 11, 1], [-37, 21], [-43, 30], [-40, 36], [-32, 34.5], [-20, 24], [-8, 13.5], [0, 9.5]],
  flat: [[0, -10], [-12, -17], [-28, -21], [-46, -21.5], [-60, -16], [-66, -5], [-63, 6], [-50, 12], [-36, 13.5], [-26, 15, 1], [-31, 25], [-34, 34], [-29, 39], [-21, 36], [-12, 24], [-3, 14], [1, 8]],
};
export function dulHand(pose, o) {
  const s = o.k / HU * 0.86 * (o.scale ?? 1), sd = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), z = Math.sin(a), w = Math.max(Math.min(3.2, 0.05 * o.k), 0.0212 * o.k), [p0, p1] = o.press ?? [0, 0], X = ([x, y, q]) => { const f = sm(-34, -76, x) * (y < 9 ? 1 : 0), th = y > 12 && x < -18 && pose !== "grip" ? 1 : 0, vx = x + 7 * f * p0 + 3 * th * p1, vy = y + (pose === "grip" ? 0 : -6 * f * (1 - p0) + 5 * f * p0 - 4 * th * (1 - p1)), u = vx * sd; return [o.x + (u * c - vy * z) * s, o.y + (u * z + vy * c) * s, ...(q ? [1] : [])]; };
  const H = HANDS[pose]; if (!H) throw new Error(`dulHand: no pose "${pose}" (have ${Object.keys(HANDS).join(", ")})`);
  const P = H.map(X), tip = X(pose === "grip" ? [-58, 16] : [-77, -5]), notch = pose === "grip" ? [] : pose === "feel" ? [[[-76, -9], [-66, -8.6]], [[-75.4, -2], [-65, -2.4]]] : [[[-64, -10], [-54, -9.6]], [[-65, 0], [-55, 0]]];
  const svg = shape(P, M.rglove, skinPaint(P, w) + taper([[-6, -8], [-26, -11.5], [-50, -11]].map(X), w * 0.8, { col: mix(M.rglove, E.glint, 0.45), op: 0.8 }), w) + notch.map(([q, r]) => taper([q, mid(q, r), r].map(X), w * 0.8, { a: 0.02, b: 0.6 })).join("") + (pose === "grip" ? taper([[-12, 14.5], [-15, 10], [-20, 8.6]].map(X), w * 0.9, { a: 0.02, b: 0.7 }) : taper([H[9], [H[9][0] + 6, H[9][1] - 3], [H[9][0] + 13, H[9][1] - 3]].map(X), w * 0.8, { a: 0.02, b: 0.7 }));
  if (o.owner !== null) logHand({ owner: o.owner ?? "rider.L", wrist: [o.x, o.y], tip, pose, headH: 1.35 * o.k, big: true, touch: true });
  return { under: "", over: svg, svg, at: { wrist: [o.x, o.y], tip } };
}

// ==================== THE LONG ARM: one soft bend, however long ====================
export function dulArm(o) {
  const k = o.k, [ax, ay] = o.from, [bx, by] = o.to, L = Math.hypot(bx - ax, by - ay) || 1, dx = (bx - ax) / L, dy = (by - ay) / L, sg = o.bend ?? (dx >= 0 ? 1 : -1), nx = dy * sg, ny = -dx * sg, sag = (o.sag ?? 0.16) * L, w = Math.max(Math.min(3.2, 0.05 * k), 0.0212 * k), [w0, w1] = Array.isArray(o.width) ? o.width : [0.27 * (o.width ?? 1), 0.165 * (o.width ?? 1)], hnd = o.hand ?? "fist", back = hnd === "fist" ? 0.13 * k : 0;
  const c1 = o.via ? null : [ax + dx * L * 0.3 + nx * sag * 1.35, ay + dy * L * 0.3 + ny * sag * 1.35], c2 = o.via ? null : [bx - dx * L * 0.32 + nx * sag * 1.1, by - dy * L * 0.32 + ny * sag * 1.1];
  let C = o.via ? sample([[ax, ay], mid([ax, ay], o.via, 0.52), mid(mid([ax, ay], o.via, 0.86), mid(o.via, [bx, by], 0.14)), mid(o.via, [bx, by], 0.5), [bx, by]], 6) : Array.from({ length: 25 }, (_, i) => { const u = i / 24, v = 1 - u; return [0, 1].map((q) => v ** 3 * o.from[q] + 3 * v * v * u * c1[q] + 3 * v * u * u * c2[q] + u ** 3 * o.to[q]); });
  // stop at the wrist, the fist sits on it
  const cum = [0]; C.forEach((p, i) => { if (i) cum.push(cum[i - 1] + Math.hypot(p[0] - C[i - 1][0], p[1] - C[i - 1][1])); }); let len = cum[cum.length - 1]; if (back && len > back * 1.5) { const e = len - back; let i = C.length - 1; while (i > 1 && cum[i - 1] > e) i--; const p = mid(C[i - 1], C[i], (e - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)); C = [...C.slice(0, i), p]; len = e; { const N = 24, cu = [0]; C.forEach((q, j) => { if (j) cu.push(cu[j - 1] + Math.hypot(q[0] - C[j - 1][0], q[1] - C[j - 1][1])); }); let j = 1; C = Array.from({ length: N + 1 }, (_, n) => { const d = n / N * cu[cu.length - 1]; while (j < cu.length - 1 && cu[j] < d) j++; return mid(C[j - 1], C[j], (d - cu[j - 1]) / (cu[j] - cu[j - 1] || 1)); }); } }
  const at = rail(C), hw = (u) => k * (lerp(w0, w1, 1 - (1 - clamp(u)) ** 1.35) * (1 + 0.025 * Math.sin(u * len / k * 5.1)) + 0.018 * sm(1 - 0.16 * k / len, 1, u)), up = -clamp(dx * 4, -1, 1), Q = (u, v) => at(u, v * hw(u)), S = tubeP(C, hw, false);
  const strip = (a, b, v0, v1, n = 14) => path([...Array.from({ length: n }, (_, i) => Q(lerp(a, b, i / (n - 1)), v0)), ...Array.from({ length: n }, (_, i) => Q(lerp(b, a, i / (n - 1)), v1))]);
  let inn = fill(strip(-0.02, 1.02, -up * 1.2, -up * 0.42), M.rcoatD, 0.9) + fill(strip(0, 1.02, up * 0.98, up * 0.72), M.rcoatL, 0.8), folds = "", wet = "";
  const nW = Math.min(16, Math.ceil(len / (0.47 * k))), sW = o.wrinkles ?? 1;
  for (let i = 0; i < nW; i++) { const d = (0.3 + i * 0.47 + 0.14 * (hash(i * 3.7) - 0.5)) * k, u = 1 - d / len; if (u < 0.03) break; const op = sm(0.03, 0.14, u) * clamp(sW), g = 0.13 * k / len, lo = i % 2 ? 1 : -1, e = 0.35 + 0.4 * hash(i * 5.1); if (op < 0.03) continue;
    folds += taper([Q(u + g, -up * 0.98 * lo), Q(u + g * 0.15, -up * 0.45 * lo), Q(u - g * 0.25, up * e * lo * 0.4)], w * 0.95, { a: 0.02, b: 0.7, op }) + taper([Q(u + g * 1.5, -up * 0.8 * lo), Q(u + g * 0.7, -up * 0.36 * lo), Q(u + g * 0.3, up * e * 0.2 * lo)], w * 0.8, { col: M.rcoatL, op: 0.65 * op, a: 0.4, b: 0.6 }); }
  const nD = Math.min(14, Math.ceil(len / (0.4 * k)));
  for (let i = 0; i < nD; i++) { const d = (0.14 + i * 0.4 + 0.2 * (hash(i * 9.1) - 0.5)) * k, u = 1 - d / len; if (u < 0.04) break; const p = Q(u, up * (0.86 - 0.7 * hash(i * 2.3) * (i % 2))), l = hw(u) * (0.7 + 0.55 * hash(i * 4.7)); wet += drip(p[0], p[1], l, hw(u) * 0.3); }
  inn += fill(wet, M.rcoatL, 0.62) + folds + taper([Q(1 - 0.13 * k / len, -1), Q(1 - 0.1 * k / len, 0), Q(1 - 0.13 * k / len, 1)], w * 0.7, { a: 0, b: 0 });
  const svg = shape(S, M.rcoat, inn, w), e1 = at(1), e0 = at(0.96), dir = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]) / D;
  if (o.owner !== null) logArm({ owner: o.owner ?? "rider.R", shoulder: o.from, elbow: o.via ?? at(0.5), wrist: e1, k: 1, headH: 1.35 * k, headW: k, handLen: 0.45 * k, sleeveW: 2 * hw(0), cuff: e1, glove: e1, side: true, creature: true, holding: hnd === "fist", edge: !!o.edge, fore: o.fore ?? 1 });
  // the hand grows out of the sleeve in the arm's own direction
  const sd = Math.cos(dir * D) <= 0 ? 1 : -1, an = ((sd > 0 ? dir - 180 : dir) + 540) % 360 - 180, H = hnd === "fist" ? dulFist({ x: bx, y: by, k, side: sd, ang: clamp(an, -70, 70) * 0.55 + (o.fistRoll ?? 0), wrist: e1, owner: o.owner }) : hnd ? dulHand(hnd, { x: e1[0], y: e1[1], k, side: sd, ang: an + (o.handAng ?? 0), press: o.press, owner: o.owner }) : { under: "", over: "", at: {} };
  return { svg, under: svg + H.under, over: H.over, at: { shoulder: o.from, wrist: e1, dir, ...H.at } };
}

// ==================== THE BODY ====================
// collar: a lace ring round NOTHING. c [x, y], rx, ry, tilt, h (band), open = angle of the front gap (90 = straight at us) or null (from behind)
function collar(X, u, w, o) {
  const { c, rx, ry, tilt = 0, h, lob = 1.05 * h, open = 90, n = 8, lift = 0 } = o, ct = Math.cos(tilt * D), st = Math.sin(tilt * D), dn = [-st * 0.55, 0.55 * ct + 0.45], out = [];
  const E2 = (a, q = 1) => { const x = Math.cos(a * D) * rx * q, y = Math.sin(a * D) * ry * q, dip = open === null ? 0 : 0.5 * h * Math.exp(-(((a - open) / 17) ** 2)); return [c[0] + x * ct - y * st + dn[0] * (dip - lift), c[1] + x * st + y * ct + dn[1] * (dip - lift)]; };
  const base = (a, q = 1) => { const p = E2(a, 1.06), f = Math.max(0.3, Math.sin(clamp(a, 0, 180) * D) ** 0.6); return [p[0] + dn[0] * h * f * q, p[1] + dn[1] * h * f * q + lift * 0.4 * q]; };
  const gap = open === null ? [] : [open], A0 = -14, A1 = 194, lobes = []; let s = "", holes = "", ovals = "";
  // petals: outer ones first, so the front lies on top
  for (let i = 0; i < n; i++) { const a = lerp(A0 + 6, A1 - 6, (i + 0.5) / n); lobes.push(a); } lobes.sort((a, b) => Math.abs(b - 90) - Math.abs(a - 90));
  const step = (A1 - A0) / n, col = mix(M.lace, M.laceD, 0.12);
  for (const a of lobes) { if (gap.length && Math.abs(a - open) < 3) continue; const b = base(a), l = base(a - step * 0.46), r = base(a + step * 0.46), f = Math.sin(clamp(a, 0, 180) * D), sx = Math.cos(a * D), d0 = [sx * ct * 0.95 + dn[0] * (0.35 + 0.65 * f), sx * st * 0.95 + dn[1] * (0.35 + 0.65 * f)], dl = Math.hypot(...d0), d = [d0[0] / dl, d0[1] / dl], wd = Math.max(h * 0.36, Math.hypot(r[0] - l[0], r[1] - l[1]) * 0.54), nx = -d[1], ny = d[0], Pt = (q, v) => X([b[0] + d[0] * lob * q + nx * wd * v, b[1] + d[1] * lob * q + ny * wd * v]);
    s += shape([Pt(-0.2, -0.75), Pt(0.3, -1), Pt(0.78, -0.92), Pt(1.02, -0.36), Pt(1.03, 0.36), Pt(0.78, 0.92), Pt(0.3, 1), Pt(-0.2, 0.75)], col, fill(path([Pt(-0.3, -1.2), Pt(0.12, -1.1), Pt(0.2, 0), Pt(0.12, 1.1), Pt(-0.3, 1.2)]), M.laceD, 0.75) + [[0.42, -0.42, 0.13], [0.42, 0.42, 0.13], [0.72, 0, 0.17]].map(([q, v, z]) => fill(path(Array.from({ length: 6 }, (_, j) => { const g = j / 6 * TAU; return Pt(q + Math.sin(g) * z * 1.1, v + Math.cos(g) * z * 1.5); })), mix(M.laceD, M.ink, 0.6))).join(""), w * 0.72, 0); }
  // the standing band, with a row of eyelets, open in front
  const bandOf = (a, b) => { const N = 9, T2 = Array.from({ length: N }, (_, i) => E2(lerp(a, b, i / (N - 1)))), B = Array.from({ length: N }, (_, i) => base(lerp(b, a, i / (N - 1)))); let q = ""; const m = Math.max(2, Math.round((b - a) / 24)); for (let i = 0; i < m; i++) { const g = lerp(a, b, (i + 0.5) / m), p = mid(E2(g), base(g), 0.52), r = [Math.hypot(E2(g + 8)[0] - E2(g - 8)[0], E2(g + 8)[1] - E2(g - 8)[1]) * 0.36, h * 0.24]; q += shape(Array.from({ length: 7 }, (_, j) => { const e = j / 7 * TAU; return X([p[0] + Math.cos(e) * r[0], p[1] + Math.sin(e) * r[1]]); }), mix(M.lace, M.laceD, 0.35), "", w * 0.42, 0) + fill(path(Array.from({ length: 5 }, (_, j) => { const e = j / 5 * TAU; return X([p[0] + Math.cos(e) * r[0] * 0.4, p[1] + Math.sin(e) * r[1] * 0.42]); })), mix(M.laceD, M.ink, 0.6)); }
    return shape([...T2, ...B].map(X), mix(M.lace, M.laceD, 0.3), fill(path([...B, ...B.map((p, i) => mid(p, T2[N - 1 - i], 0.3)).reverse()].map(X)), M.laceD, 0.6), w * 0.72, 0) + q; };
  if (open !== null) s += fill(path([E2(open + 14), E2(open), E2(open - 14), base(open - 12, 1.3), base(open, 1.3), base(open + 12, 1.3)].map(X)), M.rcoatD);
  s += open === null ? bandOf(-4, 184) : bandOf(open + 2.6, 184) + bandOf(-4, open - 2.6);
  // the ring and the hole
  const O = Array.from({ length: 28 }, (_, i) => E2(i / 28 * 360, 1.04)), I = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 360, p = E2(a, 0.93); return [p[0], p[1] - (Math.sin(a * D) > 0 ? h * 0.1 : -h * 0.04)]; });
  return s + shape(O.map(X), M.lace, fill(path([...Array.from({ length: 12 }, (_, i) => E2(lerp(8, 172, i / 11), 1.05)), ...Array.from({ length: 12 }, (_, i) => E2(lerp(172, 8, i / 11), 0.985))].map(X)), M.laceD, 0.8), w * 0.85, 0.1) + shape(I.map(X), M.void, "", w * 0.6, 0);
}
const btn = (X, u, w, p, r) => { const P = (q, ox = 0, oy = 0) => path(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return X([p[0] + ox + Math.cos(a) * q * (1 + 0.04 * Math.sin(i * 3)), p[1] + oy + Math.sin(a) * q]); })); return shape(P(r), M.rbtn, fill(P(r * 0.9, r * 0.35, r * 0.4), mix(M.rbtn, M.goldD, 0.6), 0.8) + fill(P(r * 0.26, -r * 0.35, -r * 0.35), mix(M.rbtn, E.flameCore, 0.6)), w * 0.7, 0.2); };
const wetOn = (X, L, u, op = 0.55) => fill(L.map(([x, y, l, wd]) => { const p = X([x, y]); return drip(p[0], p[1], l * u, wd * u); }).join(""), M.rcoatL, op);

export function dulBody(view, st) {
  const V = { door: DOORB, overCollar: OVERB, stand: STANDB, ride: RIDEB }[view]; if (!V) throw new Error(`dulBody: no view "${view}" (have door, overCollar, stand, ride)`);
  return V({ t: 0, seed: 1, ...st });
}
// a body frame: key px (ox, oy) at `U` px per hh -> screen; lean turns it about the pivot, breath lifts the upper part
function frameOf(st, U, O, piv, topY) {
  const u = st.k / U, fl = st.flip ? -1 : 1, a = (st.lean ?? 0) * D, c = Math.cos(a), z = Math.sin(a), br = (st.breath ?? 0.5 + 0.5 * Math.sin(TAU * (st.t ?? 0) / 4.2)) * 0.022 * U;
  const X = ([x, y, q]) => { const f = clamp((piv[1] - y) / (piv[1] - topY)), dx = x - piv[0], dy = y - br * f - piv[1], m = clamp(f * 1.6), ca = lerp(1, c, m), za = z * m; return [st.x + (piv[0] - O[0] + dx * ca - dy * za) * u * fl, st.y + (piv[1] - O[1] + dx * za + dy * ca) * u, ...(q ? [1] : [])]; };
  return { X, u, w: Math.max(Math.min(3.2, 0.05 * st.k), 0.0235 * st.k) };
}
const box4 = (P) => { const x = P.map((p) => p[0]), y = P.map((p) => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
const cloth = (P, extra, w, col = M.rcoat) => shape(P, col, extra + grain(box4(P), 26, 5, M.rcoatL, w * 0.8, 0.22), w);
// folds of a hanging skirt or cape: [top, mid, bottom] dark wedge + a light edge
const wedge = (X, P, op = 0.95) => fill(path(P.map(X)), M.rcoatD, op);

// 1. bent in over the half-door, typed off key-I1 (key px, 88 px = 1 hh). x, y = the middle of the door's top edge under his hand line: key (590, 678)
function DOORB(st) {
  const { X, u, w } = frameOf(st, 88, [590, 678], [600, 700], 300), sw = 3 * Math.sin(TAU * 0.27 * st.t + 1), ch = clamp(st.chest ?? 0);
  const S = (P) => P.map(([x, y, c]) => X([x + (y > 600 ? sw * (y - 600) / 200 : 0), y, c]));
  const torso = S([[470, 436], [505, 408], [560, 388], [630, 384], [676, 440], [690, 560], [702, 700], [716, 960], [440, 960], [462, 780], [482, 676], [494, 600], [499, 540], [498, 486]]);
  const back = cloth(torso, wedge((p) => S([p])[0], [[528, 470], [546, 492], [557, 580], [563, 680], [572, 960], [530, 960], [540, 760], [536, 640], [534, 560]]) + wedge((p) => S([p])[0], [[604, 470], [650, 470], [640, 560], [634, 640], [652, 760], [670, 960], [640, 960], [622, 760], [614, 620], [608, 540]])
    + fill(path(S([[503, 494], [512, 500], [510, 600], [500, 720], [484, 860], [470, 860], [484, 720], [495, 600]])), M.rcoatL, 0.4) + fill(path(S([[536, 500], [544, 560], [548, 680], [546, 800], [540, 800], [541, 660], [538, 560]])), M.rcoatL, 0.5) + wetOn((p) => S([p])[0], [[522, 512, 58, 8], [517, 590, 44, 9], [506, 600, 66, 8], [533, 600, 66, 13], [648, 498, 48, 9], [498, 690, 60, 9]], u), w);
  const panel = S([[500, 404, 1], [566, 386, 1], [594, 470], [612, 545], [624, 640], [634, 760], [646, 960], [590, 960], [586, 760], [574, 650], [556, 560], [530, 476]]);
  const front0 = cloth(panel, fill(path(S([[500, 404], [512, 410], [540, 476], [566, 560], [584, 650], [596, 760], [600, 960], [588, 960], [582, 760], [570, 650], [552, 560], [526, 476]])), M.rcoatL, 0.32) + wedge((p) => S([p])[0], [[566, 386], [596, 470], [614, 545], [628, 640], [640, 780], [622, 780], [612, 640], [598, 545], [580, 470], [556, 396]], 0.8), w)
    + [[527, 436], [558, 426], [546, 482], [576.5, 472], [564, 531], [595, 520], [580, 579.5], [612, 567], [592, 630], [622, 618]].map((p, i) => btn((q) => S([q])[0], u, w, [p[0] + (i % 2 ? 2 : -2) * ch, p[1]], 6.9)).join("");
  const arm = S([[612, 468], [652, 462], [682, 500], [697, 560], [692, 608], [662, 646], [616, 684], [583, 647], [632, 590], [643, 556], [624, 520]]), sleeve = cloth(arm, wedge((p) => S([p])[0], [[697, 540], [694, 612], [662, 650], [616, 688], [606, 672], [650, 636], [676, 600], [682, 560]]) + fill(path(S([[640, 560], [652, 550], [640, 596], [600, 652], [590, 656], [586, 648], [628, 596]])), M.rcoatL, 0.75) + fill(path(S([[600, 652], [612, 640], [618, 660], [640, 648], [616, 684]])), M.rcoatL, 0.35) + wetOn((p) => S([p])[0], [[641, 500, 46, 9], [664, 522, 40, 8], [642, 596, 28, 6]], u) + taper(S([[648, 562], [668, 572], [690, 570]]), w * 0.8, { a: 0.1, b: 0.6 }) + taper(S([[646, 574], [662, 590], [680, 594]]), w * 0.7, { a: 0.1, b: 0.6 }), w);
  const capeR = S([[556, 374], [596, 346], [636, 350], [668, 372], [688, 412], [696, 462], [670, 470], [636, 462], [594, 468], [582, 430], [568, 398]]), cr = cloth(capeR, fill(path(S([[600, 352], [640, 358], [668, 382], [684, 420], [676, 420], [660, 392], [636, 370], [604, 360]])), M.rcoatL, 0.85) + fill(path(S([[566, 396], [578, 398], [588, 436], [606, 456], [640, 456], [690, 460], [696, 474], [594, 474], [580, 440]])), M.rcoatL, 0.55) + wetOn((p) => S([p])[0], [[604, 388, 46, 10], [632, 376, 34, 9], [634, 408, 48, 12], [612, 364, 18, 6]], u), w);
  const capeL = S([[502, 384], [470, 384], [440, 388], [448, 416], [454, 446], [474, 476], [502, 492], [526, 490], [518, 444], [510, 404]]), cl = cloth(capeL, fill(path(S([[442, 390], [452, 392], [464, 440], [486, 472], [524, 482], [526, 492], [500, 494], [470, 478], [452, 446]])), M.rcoatL, 0.6) + wetOn((p) => S([p])[0], [[481, 424, 46, 10], [505, 454, 32, 9], [462, 400, 30, 8]], u), w);
  const col = collar((p) => S([p])[0], u, w, { c: [519, 327], rx: 63, ry: 31, tilt: -25, h: 24, lob: 27, open: 78, n: 8, lift: 12 * ch }), hd = dulHand("grip", { x: X([602, 662])[0], y: X([602, 662])[1], k: st.k * 1.28, side: st.flip ? -1 : 1, owner: "rider.L" });
  logArm({ owner: "rider.L", shoulder: X([648, 420]), elbow: X([688, 566]), wrist: X([604, 664]), k: 1, headH: 1.35 * st.k, headW: st.k, handLen: 0.5 * st.k, sleeveW: 0.5 * st.k, cuff: X([604, 664]), glove: X([604, 664]), side: true, creature: true });
  return { back, front: front0 + sleeve + cr + cl + col, hands: hd.svg, svg: back + front0 + sleeve + cr + cl + col + hd.svg, at: { shoulderR: X([486, 432]), shoulderL: X([648, 420]), collar: X([519, 327]), handFree: hd.at.wrist, seat: X([600, 700]) } };
}

// 2. from behind and above: big wet shoulders, the lace ring and the black hole. x, y = the middle of the ring. Units: 100 = 1 hh
function OVERB(st) {
  const { X, u, w } = frameOf(st, 100, [0, 0], [0, 520], -30), sh = (st.shrug ?? 0) * 8, Y = ([x, y, c]) => X([x, y - sh * sm(60, 200, Math.abs(x)), c]);
  const cape = [[-60, -8], [-96, 14], [-142, 34], [-186, 66], [-216, 118], [-234, 196], [-246, 300], [-262, 560], [262, 560], [246, 300], [234, 196], [216, 118], [186, 66], [142, 34], [96, 14], [60, -8]].map(Y);
  const fold = (x0, x1, y0) => wedge(Y, [[x0, y0], [x0 + 3, y0 + 2], [x1 + 12, 330], [x1 + 24, 560], [x1 - 26, 560], [x1 - 8, 320]], 0.9), lit = (x0, x1, y0, op = 0.4) => fill(path([[x0, y0], [x0 + 5, y0 + 6], [x1 + 8, 320], [x1 + 10, 560], [x1 - 4, 560], [x1 - 4, 310]].map(Y)), M.rcoatL, op);
  const back = cloth(cape, fold(-92, -128, 70) + fold(94, 134, 70) + fold(-150, -196, 96) + fold(152, 200, 96) + fold(-34, -48, 96) + fold(36, 52, 96) + lit(-80, -100, 74) + lit(108, 158, 76) + lit(-164, -214, 110) + lit(52, 76, 98, 0.32) + lit(-22, -28, 104, 0.28)
    + fill(path([[-96, 12], [-142, 32], [-186, 64], [-216, 116], [-232, 190], [-222, 190], [-206, 124], [-178, 78], [-138, 46], [-96, 26]].map(Y)), M.rcoatL, 0.8) + fill(path([[96, 12], [142, 32], [186, 64], [216, 116], [232, 190], [222, 190], [206, 124], [178, 78], [138, 46], [96, 26]].map(Y)), M.rcoatL, 0.8)
    + taper([[0, 60], [2, 160], [-1, 300], [0, 560]].map(Y), w * 0.9, { a: 0, b: 0 }) + taper([[6, 64], [8, 160], [5, 300], [7, 560]].map(Y), w * 0.6, { a: 0, b: 0, col: M.rcoatL, op: 0.6 }) + wetOn(Y, [[-128, 62, 66, 13], [-178, 96, 74, 14], [128, 58, 60, 12], [176, 92, 84, 15], [-66, 130, 70, 13], [66, 140, 80, 14], [-206, 180, 90, 14], [208, 190, 84, 13], [-24, 190, 76, 12], [26, 250, 80, 12], [-110, 210, 84, 13], [112, 220, 92, 14], [-160, 280, 90, 14], [162, 300, 80, 13]], u, 0.5), w);
  // the light of the room lies on his shoulders from the front
  const rim = (st.rim ?? 1) > 0 ? taper([[-98, 11], [-142, 31], [-186, 63], [-217, 116], [-235, 194]].map(Y), w * 0.9, { col: mix(E.rim, M.rcoatL, 0.25), op: 0.75 * (st.rim ?? 1), a: 0.3, b: 0.4 }) + taper([[98, 11], [142, 31], [186, 63], [217, 116], [235, 194]].map(Y), w * 0.9, { col: mix(E.rim, M.rcoatL, 0.25), op: 0.75 * (st.rim ?? 1), a: 0.3, b: 0.4 }) : "";
  const col = collar(X, u, w, { c: [0, 0], rx: 72, ry: 33, tilt: 0, h: 34, lob: 36, open: null, n: 10 });
  return { back: "", front: back + rim + col, hands: "", svg: back + rim + col, at: { shoulderR: Y([168, 78]), shoulderL: Y([-168, 78]), collar: X([0, 0]), handFree: null, seat: X([0, 520]) } };
}

// 3. from the front, hips up. x, y = the middle of the coat at the hips (key 128, 262); 72.6 px = 1 hh. The holding arm is on screen right (flip = left)
function STANDB(st) {
  const { X, u, w } = frameOf(st, 72.6, [128, 262], [128, 270], 45), ch = clamp(st.chest ?? 0), fly = 2.4 * Math.sin(TAU * 0.3 * st.t);
  const Y = ([x, y, c]) => { const b = Math.exp(-(((y - 122) / 46) ** 2)) * ch, up = sm(210, 80, y) * ch; return X([x + (x - 128) * 0.2 * b + (y > 262 ? fly * (y - 262) / 80 : 0), y - 7.5 * up, c]); };
  const torso = [[84, 90], [100, 70], [128, 64], [156, 70], [168, 88], [160, 120], [155, 160], [158, 200], [168, 252], [184, 330], [198, 400, 1], [58, 400, 1], [72, 330], [82, 250], [86, 200], [86, 150]].map(Y), W = (P, op) => wedge(Y, P, op);
  const back = cloth(torso, W([[84, 128], [100, 122], [98, 200], [90, 270], [78, 400], [60, 400], [78, 300], [84, 220]]) + W([[150, 106], [172, 100], [164, 128], [156, 170], [162, 230], [178, 330], [188, 400], [170, 400], [156, 300], [150, 220]]) + fill(path([[100, 150], [106, 190], [102, 270], [94, 400], [84, 400], [96, 270], [98, 200]].map(Y)), M.rcoatL, 0.35) + fill(path([[152, 160], [158, 210], [168, 270], [180, 400], [174, 400], [160, 290], [152, 220]].map(Y)), M.rcoatL, 0.5) + wetOn(Y, [[94, 214, 38, 6], [156, 196, 60, 7], [92, 290, 40, 6], [166, 280, 50, 7]], u), w);
  // the breast panel: when the chest fills, the two edges part and the lining gapes black between the button rows
  const pn = [[109, 89, 1], [128, 80], [146, 86, 1], [148, 140], [148, 200], [152, 280], [158, 400, 1], [98, 400, 1], [102, 300], [107, 200], [108, 140]].map(Y), gape = ch * 5.2, G = (y) => gape * Math.sin(Math.PI * clamp((y - 92) / 130)) * (0.72 + 0.28 * Math.cos((y - 96) / 30.5 * TAU));
  const slit = ch > 0.03 ? shape([...[92, 104, 111, 118, 127, 135, 142, 150, 157, 165, 172, 180, 188, 200, 222].map((y) => Y([127.5 - G(y), y])), ...[200, 188, 180, 172, 165, 157, 150, 142, 135, 127, 118, 111, 104].map((y) => Y([127.5 + G(y), y]))], M.void, "", w * 0.6, 0) : "";
  const strain = ch > 0.05 ? [96, 126, 156, 186.5].map((y, i) => taper([Y([118.5 - gape * 0.5, y]), Y([124, y + 3]), Y([137 + gape * 0.5, y])], w * 0.8, { op: ch }) + taper([Y([110, y - 9]), Y([115, y - 3]), Y([122, y - 1])], w * 0.7, { op: ch * 0.9 }) + taper([Y([146, y - 9]), Y([141, y - 3]), Y([134, y - 1])], w * 0.7, { op: ch * 0.9 })).join("") : "";
  const panel = cloth(pn, W([[140, 84], [148, 84], [150, 200], [160, 400], [146, 400], [142, 280], [140, 190]], 0.75) + fill(path([[109, 88], [114, 88], [112, 200], [108, 300], [104, 400], [98, 400], [103, 300], [107, 200]].map(Y)), M.rcoatL, 0.42) + W([[118, 252], [123, 240], [126, 300], [128, 400], [114, 400], [117, 320]], 0.7) + wetOn(Y, [[121, 254, 60, 7], [138, 246, 44, 6]], u, 0.4) + slit + strain, w)
    + [96, 126, 156, 186.5, 219.5].map((y, i) => btn(Y, u, w, [116.5 - gape * (0.9 - i * 0.14), y], 3.9) + btn(Y, u, w, [138.5 + gape * (0.9 - i * 0.14), y], 3.9)).join("");
  // the hanging arm
  const sw = 1.6 * Math.sin(TAU * 0.24 * st.t + 2), A = (P) => P.map(([x, y, c]) => Y([x + sw * clamp((y - 130) / 120), y, c])), arm = cloth(A([[72, 122], [92, 118], [90, 150], [87, 200], [84, 251], [60, 249], [64, 196], [69, 150]]), wedge((p) => A([p])[0], [[92, 118], [90, 150], [87, 200], [84, 252], [76, 252], [80, 200], [83, 150], [84, 122]]) + fill(path(A([[70, 130], [76, 134], [71, 190], [66, 248], [61, 248], [65, 190]])), M.rcoatL, 0.5) + taper(A([[88, 178], [80, 182], [72, 180]]), w * 0.8, { a: 0.02, b: 0.7 }) + taper(A([[87, 188], [79, 194], [74, 194]]), w * 0.7, { a: 0.02, b: 0.7 }) + wetOn((p) => A([p])[0], [[74, 152, 22, 4], [70, 208, 30, 5]], u) + taper(A([[61, 243], [72, 246], [84, 245]]), w * 0.7, { a: 0, b: 0 }), w);
  const HD = A([[62.5, 249], [60, 262], [60.5, 278], [65, 289], [72, 291], [77, 284], [76.5, 273, 1], [81, 275], [82.5, 266], [80, 251]]), hand = shape(HD, M.rglove, skinPaint(HD, w), w) + taper(A([[76.5, 273], [75, 267], [75.5, 261]]), w * 0.8, { a: 0.02, b: 0.7 });
  const capeL = [[106, 72], [90, 74], [78, 90], [70, 114], [62, 142], [82, 136], [98, 126], [108, 110], [110, 90]].map(Y), cl = cloth(capeL, fill(path([[66, 134], [84, 128], [100, 114], [108, 100], [108, 112], [98, 128], [62, 144]].map(Y)), M.rcoatL, 0.6) + fill(path([[92, 76], [82, 90], [74, 114], [82, 100], [90, 84], [100, 76]].map(Y)), M.rcoatL, 0.7) + wetOn(Y, [[85, 90, 18, 5], [96, 88, 26, 6], [80, 108, 20, 5]], u), w);
  const cr = cloth([[146, 72], [166, 68], [186, 70], [205, 72, 1], [196, 90], [180, 104], [162, 110], [150, 106], [146, 90]].map(Y), fill(path([[205, 72], [196, 90], [180, 104], [162, 110], [150, 106], [152, 100], [164, 102], [178, 96], [190, 84], [196, 74]].map(Y)), M.rcoatL, 0.7) + wetOn(Y, [[162, 76, 20, 6], [174, 74, 16, 5], [156, 86, 16, 5]], u), w);
  const col = collar(Y, u, w, { c: [122.5, 45], rx: 29.5, ry: 9.4, tilt: 0, h: 13, lob: 14.5, open: 86, n: 8, lift: 4 * ch });
  logArm({ owner: "rider.L", shoulder: Y([88, 90]), elbow: Y([78, 170]), wrist: A([[72, 250]])[0], k: 1, headH: 1.35 * st.k, headW: st.k, handLen: 0.45 * st.k, sleeveW: 0.3 * st.k, cuff: A([[72, 250]])[0], glove: A([[72, 250]])[0], creature: true, side: true });
  logHand({ owner: "rider.L", wrist: A([[72, 250]])[0], tip: A([[70, 291]])[0], pose: "rest", headH: 1.35 * st.k, big: true });
  return { back: back + arm + hand, front: panel + cl + cr + col, hands: "", svg: back + arm + hand + panel + cl + cr + col, at: { shoulderR: Y([172, 88]), shoulderL: Y([88, 90]), collar: Y([122.5, 45]), handFree: A([[72, 250]])[0], seat: X([128, 270]) } };
}

// 4. side view, seated; typed off key-I8 (77 px = 1 hh). x, y = where he sits on the saddle (key 268, 492). tail 0..1 = the coat tails fly back. at.head = his head on his knee, at.fist = the hand that holds it
function RIDEB(st) {
  const { X, u, w } = frameOf(st, 77, [268, 492], [275, 500], 298), tl = clamp(st.tail ?? 0), t = st.t, sway = Math.sin(TAU * 1.07 * 2 * t);
  const Y = ([x, y, c]) => { const v = clamp((y - 520) / 170); return X([x - v ** 1.2 * (tl * (58 + 8 * sway) + 2 * Math.sin(TAU * 0.3 * t)) * sm(352, 300, x), y - v * v * tl * (42 + 7 * Math.sin(TAU * 2.14 * t - 1)) * sm(352, 300, x), c]); };
  const boot = mix(mix(M.rcoatD, M.bridle, 0.4), M.laceD, 0.22), bootL = mix(boot, M.rcoatL, 0.4);
  const bt = shape([[350, 522], [386, 522], [381, 560], [374, 600], [369, 622], [380, 632], [394, 642], [392, 652], [366, 655], [336, 652], [337, 630], [343, 590]].map(X), boot, fill(path([[350, 522], [360, 522], [354, 590], [348, 640], [336, 654], [336, 630], [342, 590]].map(X)), M.rcoatD, 0.6) + fill(path([[374, 530], [380, 530], [374, 580], [366, 610], [366, 580]].map(X)), bootL, 0.8) + taper([[338, 632], [352, 634], [368, 623]].map(X), w * 0.7), w) + fill(path([[336, 650], [394, 650], [393, 656], [336, 657]].map(X)), E.ink);
  const skirt = [[250, 440], [240, 470], [231, 494], [230, 540], [236, 590], [244, 640], [256, 700, 1], [286, 690], [318, 664, 1], [334, 616], [347, 566], [352, 534, 1], [388, 536, 1], [390, 510], [382, 492], [362, 478], [340, 458], [322, 430]].map(Y);
  const sk = cloth(skirt, wedge(Y, [[262, 480], [300, 500], [330, 530], [342, 580], [320, 630], [300, 640], [310, 580], [290, 530], [264, 510]], 0.75) + wedge(Y, [[240, 520], [256, 560], [268, 640], [266, 690], [248, 640], [236, 580]], 0.85) + fill(path([[322, 456], [346, 472], [372, 488], [386, 506], [384, 516], [366, 500], [342, 484], [318, 470]].map(Y)), M.rcoatL, 0.75) + fill(path([[358, 498], [374, 494], [386, 512], [386, 534], [376, 534], [374, 512]].map(Y)), M.rcoatL, 0.5) + taper([[352, 536], [352, 514], [360, 498], [372, 492]].map(Y), w * 0.9, { a: 0.02, b: 0.6 }) + taper([[250, 480], [272, 496], [300, 500], [322, 494]].map(Y), w * 0.7) + wetOn(Y, [[334, 494, 32, 8], [280, 540, 44, 8], [256, 520, 40, 7], [300, 580, 44, 8], [270, 600, 44, 8]], u), w);
  const torso = [[254, 322], [276, 314], [300, 318], [313, 332], [318, 370], [324, 412], [336, 446], [330, 470], [300, 486], [262, 490], [240, 478], [246, 440], [244, 400], [240, 360]].map(Y);
  const to = cloth(torso, wedge(Y, [[262, 372], [284, 340], [288, 420], [296, 488], [256, 492], [262, 440]], 0.9) + fill(path([[302, 320], [313, 334], [319, 372], [325, 412], [338, 448], [328, 446], [316, 414], [310, 372], [306, 336]].map(Y)), M.rcoatL, 0.7) + fill(path([[246, 440], [254, 446], [252, 484], [240, 480]].map(Y)), M.rcoatL, 0.4) + taper([[284, 326], [292, 370], [298, 420], [304, 480]].map(Y), w * 0.7, { a: 0, b: 0.4 }) + wetOn(Y, [[256, 430, 30, 6], [312, 440, 22, 5]], u), w) + [[295.5, 341.5], [309, 340], [300, 368], [313.5, 367], [304, 394], [317.5, 393], [307.5, 420], [321, 419]].map((p) => btn(Y, u, w, p, 3.5)).join("");
  const cape = cloth([[256, 322], [248, 336], [242, 360], [234, 386], [252, 380], [270, 366], [282, 346], [286, 324]].map(Y), fill(path([[238, 378], [254, 372], [270, 356], [282, 334], [284, 346], [270, 368], [250, 382], [232, 388]].map(Y)), M.rcoatL, 0.6) + fill(path([[258, 324], [250, 338], [245, 358], [254, 344], [264, 326]].map(Y)), M.rcoatL, 0.7) + wetOn(Y, [[262, 338, 18, 5], [254, 352, 18, 5]], u), w);
  const col = collar(Y, u, w, { c: [277, 298], rx: 27.5, ry: 8.6, tilt: 3, h: 12, lob: 13.5, open: 62, n: 8 });
  const jog = 2.4 * tl * Math.sin(TAU * 2.14 * t - 0.8), H = Y([345, 444 + jog]), Fi = Y([337, 372 + jog * 0.7]), arm = dulArm({ from: Y([252, 346]), via: Y([240, 428]), to: Fi, k: st.k * 0.98, width: [0.185, 0.145], owner: "rider.R", fistRoll: 0 });
  logLeg({ owner: "rider.L", fig: "rider", creature: true, hip: Y([286, 486]), knee: Y([380, 500]), ankle: X([354, 632]), heel: X([338, 650]), toe: X([394, 648]), k: 1, headH: 1.35 * st.k, fwd: [st.flip ? -1 : 1, 0], planted: false, pelvis: Y([275, 490]) });
  return { back: bt, front: sk + to, over: cape + col, arm, hands: arm.over, svg: bt + sk + to + arm.under + cape + col, at: { shoulderR: Y([252, 346]), shoulderL: Y([310, 340]), collar: Y([277, 298]), handFree: null, knee: Y([376, 496]), seat: X([268, 492]), fist: Fi, head: { x: H[0], y: H[1], k: st.k, roll: (st.flip ? -1 : 1) * (4 + 2.5 * tl * Math.sin(TAU * 2.14 * t - 1.4)), yaw: (st.flip ? -1 : 1) * 14, fist: Fi } } };
}

// ==================== THE MOVES: seconds since the move began in, numbers out ====================
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, over = (u) => { u = clamp(u); return 1 - (1 - u) ** 3 * Math.cos(u * 5.2); }, keyed = (K, t) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const a = K[i], b = K[i + 1] ?? a, u = ease((t - a[0]) / (b[0] - a[0] || 1)); return a.slice(1).map((v, j) => lerp(v, b[j + 1], u)); };
export const throbAt = (t, beats, soft = 0.34) => { let v = 0; for (const b of beats ?? []) { const d = t - (b.t ?? b); if (d >= -0.05 && d < soft + 0.3) v = Math.max(v, d < 0.06 ? ease((d + 0.05) / 0.11) : (1 - ease((d - 0.06) / soft)) + 0.5 * Math.exp(-(((d - 0.24) / 0.05) ** 2))); } return clamp(v); };
export function bendIn(t, { dur = 0.6 } = {}) { const u = clamp(t / dur), e = 1 - (1 - u) ** 2.4; return { dx: 0.36 * (1 - e), dy: -0.03 * Math.sin(Math.PI * u), lean: 7 * (1 - e) - 1.2 * Math.sin(Math.PI * clamp((t - dur * 0.8) / 0.4)), open: 0 }; }
export function swingLook(t, { keys = [[0, 0, 180], [0.4, -1.5, 142], [0.6, -1.5, 142], [1.1, 1.6, -142], [1.3, 1.6, -142], [1.7, 0, 180], [2.0, 0, 180], [2.6, 0.5, -160]] } = {}) { const [dx] = keyed(keys, t), w = (q) => ((q % 360) + 360) % 360, e = keyed(keys.map(([a, b, c]) => [a, w(c)]), t + 0.1)[0]; return { dx, yaw: e > 180 ? e - 360 : e, dy: 0.12 * Math.abs(dx) / 1.6 }; }
export function pullOut(t, { dur = 0.45, up = false } = {}) { const a = 0.1, u = t < 0 ? 0 : t < a ? -0.05 * Math.sin(Math.PI * t / a) : ((t - a) / (dur - a)) ** 2.2, q = Math.min(1, u); return { u: q, wind: up ? 0 : 0.9 * ease((t - a) / 0.16), roll: up ? 5 * ease(t / dur) : -10 * ease((t - a) / 0.2), hairLate: up ? ease(t / dur) : 0 }; }
export function lampWalk(t, { dur = 2.3 } = {}) { const u = clamp(t / dur), e = ease(u), p = t * TAU * 0.95; return { u: e, dy: 0.055 * Math.sin(p) + 0.025 * Math.sin(p * 0.5 + 1), dx: 0.05 * Math.sin(p * 0.5), yaw: 16 * Math.sin(t * 1.9), near: ease((u - 0.72) / 0.28) }; }
export function sinkUnder(t, { dur = 0.9 } = {}) { const u = clamp(t / dur), e = 1 - (1 - u) ** 2.6, q = Math.max(0, t - dur * 0.72); return { dy: -2.6 * (1 - e) + 0.055 * Math.sin(q * 7.5) * Math.exp(-q * 3.2) * (q > 0 ? 1 : 0), roll: 7 * Math.sin(t * 5.4) * Math.exp(-t * 1.25), yaw: 0 }; }
export function chestFill(t, { dur = 0.9, call = 1.05, hold = 0.5 } = {}) { const f = t < dur ? ease(t / dur) ** 0.8 * (1 + 0.03 * Math.sin(t * 22) * ease((t - 0.5) / 0.3)) : 1, out = ease((t - call - 0.05) / 0.55), o = t < call ? 0 : over((t - call) / 0.16) * (1 - ease((t - call - hold) / 0.25)); return { chest: clamp(f * (1 - 0.8 * out)), lift: ease((t - 0.25) / 0.7), open: clamp(o), pitch: -13 * clamp(o), shake: t >= call && t < call + hold + 0.1 ? Math.sin(t * TAU * 11) * (1 - ease((t - call) / (hold + 0.1))) : 0, glow: 1 + 0.45 * clamp(o) }; }
export function feelWall(t, { step = 0.42, stride = 0.42 } = {}) { const n = Math.floor(t / step), u = t / step - n, g = ease((u - 0.34) / 0.5), lift = Math.sin(Math.PI * clamp((u - 0.3) / 0.58)); return { dx: stride * (n + g), dy: -0.09 * lift, press: [clamp(1 - lift * 1.4), clamp(1 - Math.sin(Math.PI * clamp((u - 0.42) / 0.55)) * 1.2)], ang: 4 * lift - 3 * Math.sin(n * 2.4) }; }
export function listen(t, { dur = 2.4, beats, t0 = 0 } = {}) { const u = ease(t / dur); return { dartGain: 1 - 0.92 * u, roll: 1.4 * Math.sin(t * 1.3), dy: 0.012 * Math.sin(t * TAU / 3.1), throb: throbAt(t + t0, beats), glow: 1 }; }
export function eyesLock(t, { at = 0, seed = 1, gain = 0.1, look = [0, 0] } = {}) { const u = clamp((t - at) / (2 / 30)), a = dartEyes(Math.min(t, at) + 20, seed, gain); return { eyes: { L: mid(a.L, look, u), R: mid(a.R, look, u) }, wide: ease((t - at) / 0.1), locked: t >= at }; }
export function lunge(t, { go = 0.3, stop = 0.45 } = {}) { const hit = Math.max(0, t - stop); return { u: t < 0 ? 0 : t < 0.07 ? -0.03 * Math.sin(Math.PI * t / 0.07) : t < stop ? Math.min(1, ((t - 0.07) / (stop - 0.07)) ** 1.35) : 1 - 0.035 * Math.sin(hit * 19) * Math.exp(-hit * 7), wind: ease((t - 0.05) / 0.12) * (1 - ease(hit / 0.16)), open: 0.5 * ease((t - 0.1) / 0.2) * (1 - ease((hit - 0.2) / 0.4)), shake: hit > 0 ? Math.sin(hit * TAU * 9) * Math.exp(-hit * 8) : 0 }; }
export function grinClose(t, { dur = 1.3 } = {}) { const u = clamp(t / dur), g = 1 - ease(u); return { grin: g, pitch: 15 * ease((u - 0.35) / 0.65), dy: 0.05 * ease((u - 0.4) / 0.6), dartGain: 1 - 0.85 * ease(u * 1.3), glow: 1 - 0.35 * ease(u), eyesDown: ease((u - 0.3) / 0.6) }; }

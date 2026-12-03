// Erlking folklore video: THE HORSE (a black farm riding horse, withers 160 u), code-drawn SVG, prefix EH. Spec: storyboards/series/legend/erlking/DESIGN-PEOPLE.md
// sections 0 (light states), 6 (the horse, gaits, gallop keys), 8 (frame 0) and 10 (v4: G the horse moves, 10.3 the seat), DESIGN-SETS.md "Gallop parallax".
// Own rig (3D skeleton in cm, orthographic view, every form a hull of ellipse rings): the same horse in side, 3/4 front, front, 3/4 back; hooves plant, mane and tail follow
// through (the transform of 0.03-0.14 s ago), real anatomy (shoulder, elbow, carpus, hock, stifle, fetlock, hoof). Deterministic: hash seeds + t only, no Math.random, no clock.
//
// USAGE   import * as EH from "./legend-erlking-horse.mjs";   EH.resetIds();                       (once per svg)
//   const h = EH.horse({ x: 540, y: 1500, k: 3, view: "side", gait: "gallop", light: "lantern" }, t);
//   h.svg = the whole horse (no riders)  h.layers = { under, tail, back, mid, front }  composite: under, tail, back, mid (saddle), RIDERS, front (lantern, reins, steam, fog)
//   h.seat { x, y, rot }  px of the SEAT SURFACE on the saddle (= EP rider origin; at.y), rot = deg the back is tilted on screen (EP at.rot), h.horn, h.hook (lantern ring), h.bit.L / .R,
//   h.poll, h.nose, h.withers, h.croup, h.tail, h.belly [x,y]..., h.feet [{ name, at, planted, y }], h.m = measurements (u), h.hint = { lean } (what the father does: DESIGN-PEOPLE 10.2 G)
//   h.reins(handPx, { slack }) -> svg path bit -> hand (draw in front of the father; rein end = the hand's grip point you pass)   h.lantern(x, y) none: the lantern is drawn in layers.front
//   EH.measure(st, t) = the numbers without drawing.  EH.KEYS (gallop keys K0..K3 as phase)  EH.COL  EH.GAITS  EH.travel(st, t) = ground scroll in u (a surface moves with it)
// PLACEMENT  x, y = the GROUND point under the girth G (default 540, 1500) | k = px per u (3.0, frame 0) | view "side"(yaw 90) "3qf"(55, faces screen-right and toward the camera)
//   "front"(0) "3qb"(135) "back"(180) "sideL"(270) | yaw = any deg (overrides view; 0 front, 90 = faces screen-right showing its RIGHT side) | pitch 9 (camera, deg: far hooves sit higher)
//   The king is always on the horse's RIGHT = the near side in side view. Origin of the local units: G on the ground, x forward, y up, z to the horse's LEFT.
// LOOK   light "lantern" | "moon" | "dark" | "farm" (DESIGN-PEOPLE section 0 horse row; rim on the moon side upper-left, lantern / lamp rim on the lantern side) | key [kx, ky] (screen vector to the moon, [-0.5, -0.85])
//   lamp [lx, ly] (toward the lantern, [0.8, 0.25]) | black 1 (flat silhouette #0b0918, no ink, shade or rim: the gallop-key strip) | wet 0..1 (dark wet feathers, steam) | tack 1|0 (bridle, brass, saddle, blanket)
//   saddle 1|0 | lantern 0|1|"out" (iron hook; the prop of legend-erlking-sets, swing from the gait: +-12 deg at 2.5 Hz gallop) | steam 0..1 | fog 0..1 (tongues round the cannons, shot 26+)
//   shadow 1|0 (60 x 18 px contact shadow under every planted hoof at k 3) | water px (clip the horse below this screen y: 34, 36) | seed 0 (strand lights)
// MOTION  gait: "stand" | "heave" (51: head low, flanks, one hind on its toe) | "walk" (1.0 s a stride, 160 u, head nods 4 u x2, ears forward) | "canter" (0.5 s, 250 u) |
//   "gallop" (0.4 s, 350 u: the 4 keys of section 6) | "rear" (19: squat 0.1, up 0.25, hold 0.7 with 2 pawing strokes, down 0.3 = 1.35 s) | "slide" (28, 1.5 s) | "plunge" (34, 1.4 s; st.drop u 60) |
//   "scramble" (36, 1.4 s, 12-16 streams off the belly for 1 s) | "stumble" (48, 1.0 s, fog tongues on both hind cannons) . t = seconds from the start of the move (gallop / canter / walk:
//   t / stride + st.ph0). ph 0..1 (a fixed gallop / canter / walk phase, no time). breath 0..1, head (deg added to the head pitch), headYaw (deg, + = to its left), ears (deg back, null = gait)
// EH.KEYS = { K0: 0, K1: 0.25, K2: 0.5, K3: 0.75 } : gathered ball | hinds land | stretched line | fores push off.
// SIZES  withers 160, back (seat line) 156, body chest to buttock 165, head 62 poll to muzzle, neck 78, legs 88 to the belly, hoof 14 long, nose-to-tail 300 at K2.
// CONTACTS  every hoof calls logFoot (owner "horse.<HR|HL|FR|FL>", sole centre, on "eh.g.<leg>": a ground line that scrolls with travel(), so a planted hoof does not slide); the saddle is a
//   logProp on the surface "eh.back" (restOn style), the lantern a logProp hanging from the hook (free: "hanging on its hook"). The hook and the seat are computed from the same skeleton as the body.
import { hash, INK, mix } from "./legend.mjs";
import { logFoot, logSurface, logProp } from "./contacts.mjs";
import { saddle as saddleProp, lantern as lanternProp } from "./legend-erlking-sets.mjs";

const D2R = Math.PI / 180, TAU = Math.PI * 2;
const f = (v) => Math.round(v * 100) / 100, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); }, bump = (s, a, b, c, d) => sm((s - a) / (b - a)) * (1 - sm((s - c) / (d - c)));   // 0 -> 1 (a..b), held to c, 0 at d
let UID = 0;
export function resetIds() { UID = 0; }
export const SEAT_U = 156, KEYS = { K0: 0, K1: 0.25, K2: 0.5, K3: 0.75 };

// ------------------------------------------------------------------ colours: DESIGN-PEOPLE section 0 horse row + section 6
const LIGHTS = {
  lantern: { sheen: "#6a4032", rims: [["key", "#9fd0ff", 1], ["lamp", "#f0a050", 1]] },
  moon: { sheen: "#4a5aa8", rims: [["key", "#b9cdf0", 1]] },
  dark: { sheen: "#3a4a9a", rims: [["key", "#bfe9ff", 1.2]] },
  farm: { sheen: "#6a4636", rims: [["lamp", "#ffc070", 1]] },
};
export const COL = { base: "#1c1a33", shade: "#100e20", mane: "#0f0d1c", strand: "#3a3f7a", iris: "#2a1d24", white: "#f3ede6", nostril: "#7a2a3a", hoof: "#2b2740", shoe: "#b9cdf0", bridle: "#6a3a22", brass: "#d9a441", black: "#0b0918", fog: ["#e9eef5", "#c5d2ea", "#9db0d8"], steam: "#dfe9f7", mouth: "#3a1a28" };
export const GAITS = ["stand", "heave", "walk", "canter", "gallop", "rear", "slide", "plunge", "scramble", "stumble"];

// ------------------------------------------------------------------ small maths
function herm(keys, p, o = {}) {   // keys [[p, v...]] ascending; o.cyc (period 1) | o.t0 / o.t1 end tangents per value
  let K = keys; if (o.cyc) { p = ((p % 1) + 1) % 1; K = [...keys.map((k) => [k[0] - 1, ...k.slice(1)]), ...keys, ...keys.map((k) => [k[0] + 1, ...k.slice(1)])]; }
  if (p <= K[0][0]) return K[0].slice(1); if (p >= K[K.length - 1][0]) return K[K.length - 1].slice(1);
  let i = 0; while (K[i + 1][0] < p) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = (p - a[0]) / h, u2 = u * u, u3 = u2 * u, n = a.length - 1, out = [];
  const m = (j, c) => (j === 0 ? (o.t0?.[c] ?? 0) : j === K.length - 1 ? (o.t1?.[c] ?? 0) : (K[j + 1][c + 1] - K[j - 1][c + 1]) / (K[j + 1][0] - K[j - 1][0]));
  for (let c = 0; c < n; c++) out.push((2 * u3 - 3 * u2 + 1) * a[c + 1] + (u3 - 2 * u2 + u) * h * m(i, c) + (-2 * u3 + 3 * u2) * b[c + 1] + (u3 - u2) * h * m(i + 1, c));
  return out;
}
const rot2 = (x, y, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [x * c - y * s, x * s + y * c]; };
const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function ik2(A, B, l1, l2, sign) {   // the middle joint of a two-bone chain A -> B; sign +1 = bends to the left of A->B (forward for a leg that goes down), -1 = the other way
  const dx = B[0] - A[0], dy = B[1] - A[1], D = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + 2, l1 + l2 - 0.5), a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), L = Math.hypot(dx, dy) || 1;
  return [A[0] + dx / L * a + (-dy / L) * h * sign, A[1] + dy / L * a + (dx / L) * h * sign];
}
function hull2(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  if (p.length < 3) return p; const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

// ------------------------------------------------------------------ the skeleton constants (u)
const HIP0 = [-80, 122], SHO0 = [46, 106], PIVOT = [-20, 120], HZ = 19, FZ = 16;
const LEG = { hind: { l1: 40, l2: 46, can: 36, sign: 1 }, fore: { l1: 40, l2: 42, can: 32, sign: -1 } };
const LEGS = { HR: { hind: 1, z: -HZ }, HL: { hind: 1, z: HZ }, FR: { hind: 0, z: -FZ }, FL: { hind: 0, z: FZ } };
const BARREL = [[52, 112, 28, 16], [40, 120, 36, 19], [18, 121, 39, 21], [-18, 117.4, 36, 22], [-55, 121, 32, 21], [-85, 122, 31, 21], [-104, 119, 23, 17]];   // x, y, ry, rz
const backTop = (x) => { const r = BARREL; for (let i = 0; i < r.length - 1; i++) if (x <= r[i][0] && x >= r[i + 1][0]) { const u = (x - r[i + 1][0]) / (r[i][0] - r[i + 1][0]); return lerp(r[i + 1][1] + r[i + 1][2], r[i][1] + r[i][2], u); } return r[0][1] + r[0][2]; };
const SEAT_X = -14, NECK_BASE = [44, 126], NECK_LEN = 78, NECK_R = [[26, 15], [22, 13], [18, 11.5], [14, 10], [11.5, 9]];
const HEAD = [[0, 12, 9.5, 0], [10, 15, 10, -1], [24, 14, 8.5, -1.5], [38, 9.5, 7, -0.5], [50, 8, 6.4, 0], [61, 7.4, 7.2, 0]];   // t along the face, ry, rz, offset along up

// ------------------------------------------------------------------ gait plans: a hoof is planted in the GROUND frame (x = xl - S * (p - land)), so with the camera on the horse it moves back at the stride speed
function plan(P) {   // P = { land, off, xl, S, stance: [cA land, cA off], psi, sw: [[p, x, y, cA, psi]...] } -> fn(ph) -> { x, y, cA, psi, planted }
  return (ph) => {
    const d = P.off - P.land, u = (((ph - P.land) % 1) + 1) % 1;
    if (u < d) return { x: P.xl - P.S * u, y: 0, cA: lerp(P.stance[0], P.stance[1], u / d), psi: P.psi ?? 36, planted: 1 };
    const [x, y, cA, psi] = herm(P.sw, P.off + (u - d), { t0: [-P.S, 0, 0, 0], t1: [-P.S, 0, 0, 0] });
    return { x, y: Math.max(0, y), cA, psi, planted: 0 };
  };
}
const GAL = (c = 1) => {   // the section 6 keys, scaled c = stride / 350 (canter 0.714): x about G; planted travel S = 350 c per phase
  const S = 350 * c, X = (v) => v * c, Y = (v) => v * Math.sqrt(c), sw = (arr) => arr.map(([p, x, y, cA, psi]) => [p, X(x), Y(y), cA, psi]);
  const mk = (land, off, xl, stance, swing, hind) => plan({ land, off, xl: X(xl), S, stance, psi: 36, sw: sw(swing) });
  return {
    HR: mk(0.22, 0.52, 15.5, [40, -20], [[0.52, -89.5, 0, -20, 35], [0.62, -82, 26, 15, 45], [0.75, -30, 30, 55, 55], [0.88, -12, 20, 55, 50], [1.0, -10, 14, 50, 45], [1.12, 6, 5, 45, 40], [1.22, 15.5, 0, 40, 36]]),
    HL: mk(0.24, 0.56, 23.5, [40, -20], [[0.56, -88.5, 0, -20, 35], [0.64, -80, 24, 15, 45], [0.75, -30, 26, 55, 55], [1.0, -10, 14, 50, 45], [1.14, 14, 4, 45, 40], [1.24, 23.5, 0, 40, 36]]),
    FR: mk(0.44, 0.62, 76, [-5, -40], [[0.62, 13, 0, -40, 45], [0.75, 18, 24, -120, 60], [0.88, 16, 30, -140, 70], [1.0, 12, 22, -130, 65], [1.12, 44, 24, -70, 55], [1.25, 70, 12, -10, 40], [1.44, 76, 0, -5, 36]]),
    FL: mk(0.46, 0.65, 89, [-5, -40], [[0.65, 22.5, 0, -40, 45], [0.75, 22, 22, -110, 60], [0.88, 18, 28, -140, 70], [1.0, 12, 22, -130, 65], [1.12, 45, 22, -70, 55], [1.25, 70, 10, -15, 40], [1.46, 89, 0, -5, 36]]),
  };
};
const GAL_BODY = (c) => ({   // dy u, pitch deg, arch, neck a0 / a1 (deg above level), head pitch (below level), per key K0 K1 K2 K3 (periodic)
  dy: [[0, 6 * c], [0.25, -1 * c], [0.5, -8 * c], [0.75, -2 * c]], pitch: [[0, 0], [0.25, 4 * c], [0.5, -1 * c], [0.75, -4 * c]], arch: [[0, 1], [0.25, 0.3], [0.5, -0.4], [0.75, 0.2]],
  neck: [[0, 48, 78, 70], [0.25, 40, 65, 60], [0.5, -6, -28, 45], [0.75, 28, 50, 45]],
});
const WALK_X = { HR: -84, HL: -80, FR: 29, FL: 33 }, WALK_PH = { HL: 0, FL: 0.25, HR: 0.5, FR: 0.75 };
function walkPlan(name, S = 160, duty = 0.62) {
  const hind = LEGS[name].hind, land = WALK_PH[name], x0 = WALK_X[name], half = S * duty / 2, xl = x0 + half, xo = x0 - half, d = xl - xo, sw = 1 - duty, lift = hind ? 12 : 17, fl = hind ? 42 : -75;
  return plan({ land, off: land + duty, xl, S, stance: hind ? [28, -14] : [-4, -22], sw: [[land + duty, xo, 0, hind ? -14 : -22, 40], [land + duty + sw * 0.3, xo + d * 0.25, lift, fl, 50], [land + duty + sw * 0.65, xo + d * 0.75, lift * 0.8, fl * 0.7, 46], [land + 1, xl, 0, hind ? 28 : -4, 36]] });
}

// every gait returns the same state: dy, pitch about pivot, arch, breath, neck [a0 a1], hp (head pitch), ears (deg back), jaw, yaw (head), eyeW (white showing 0..1), nost (flare 0..1), wind (mane / tail streaming 0..1),
// legs { HR HL FR FL: { x, y, cA, psi, planted, slip, tau } } (sole centre in the ground frame), plus extras (fog, hint, tail, streams)
const STAND = { HR: [-84, 0], HL: [-80, 0], FR: [29, 0], FL: [33, 0] };
function standLegs(ov = {}) { const o = {}; for (const k of Object.keys(STAND)) o[k] = { x: STAND[k][0], y: 0, cA: 0, psi: 36, planted: 1, ...(ov[k] ?? {}) }; return o; }
const tr1 = (keys, s) => { if (s <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (s <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm((s - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))); return keys[keys.length - 1][1]; };
const stepLeg = (s, a, b, x0, x1, lift) => { const u = cl((s - a) / (b - a)); return { x: lerp(x0, x1, sm(u)), y: lift * Math.sin(Math.PI * u), planted: u <= 0 || u >= 1 ? 1 : 0, cA: 0 }; };

function gaitState(st, t) {
  const g = st.gait ?? "stand", base = { dy: 0, pitch: 0, pivot: PIVOT, arch: 0, breath: 0, neck: [40, 62], hp: 55, ears: -8, jaw: 0, yaw: 0, eyeW: 0, nost: 0, wind: 0, speed: 0, T: 1, hint: {}, fog: null, streams: 0 };
  const ph0 = st.ph0 ?? 0, brs = (per = 1.5) => 0.5 + 0.5 * Math.sin(TAU * t / per);
  if (g === "gallop" || g === "canter") {
    const c = g === "gallop" ? 1 : 0.714, T = g === "gallop" ? 0.4 : 0.5, ph = st.ph ?? (t / T + ph0), L = GAL(c), B = GAL_BODY(c), legs = {};
    for (const k of Object.keys(L)) legs[k] = L[k](ph);
    const nk = herm(B.neck, ph, { cyc: 1 });
    return { ...base, dy: herm(B.dy, ph, { cyc: 1 })[0], pitch: herm(B.pitch, ph, { cyc: 1 })[0], arch: herm(B.arch, ph, { cyc: 1 })[0] * c, neck: [nk[0], nk[1]], hp: nk[2], ears: g === "gallop" ? 55 : 35, nost: 1, wind: g === "gallop" ? 1 : 0.57, speed: 350 * c / T, T, legs, ph,
      tailUp: 0.4, jaw: 0.1, eyeW: 0.15, hint: { lean: 18 } };
  }
  if (g === "walk") {
    const ph = st.ph ?? (t / 1.0 + ph0), legs = {}; for (const k of Object.keys(WALK_X)) legs[k] = walkPlan(k)(ph);
    const nod = Math.sin(TAU * 2 * ph) ;
    return { ...base, dy: 1.2 * Math.cos(TAU * 2 * ph), pitch: 0.8 * Math.sin(TAU * ph), hp: 55 + 3 * nod, neck: [38, 60 + nod * 1.5], ears: -10, speed: 160, T: 1, legs, ph, hint: { lean: 6 } };
  }
  if (g === "stand" || g === "heave") {
    const h = g === "heave", br = Math.sin(TAU * t / 0.9);
    const legs = standLegs(h ? { HL: { x: -62, y: 3, cA: 22, psi: 62, tau: 38, planted: 1, toe: 1 } } : {});
    return { ...base, breath: h ? 0.055 * br : 0.012 * Math.sin(TAU * t / 3.5), hp: h ? 72 : 55, neck: h ? [14, 22] : [40, 62], ears: h ? 20 : -10, nost: h ? 0.6 : 0, legs, pitch: h ? -2 : 0, dy: h ? -1.5 : 0, steam: h ? 1 : 0, hint: {} };
  }
  if (g === "rear") {   // 19: squat 0.1, up 0.25, held 0.7, down 0.3 (1.35 s)
    const up = tr1([[0, 0], [0.1, 0], [0.35, 1]], t) * (1 - sm((t - 1.05) / 0.3)), sq = bump(t, 0, 0.1, 0.1, 0.35) * 0.9 * (1 - up), rw = up;
    const paw = (a) => bump(t, a, a + 0.12, a + 0.2, a + 0.32), pr = paw(0.5), pl = paw(0.82);
    const pf = (z, p) => ({ x: 52 + 6 * p, y: 128 + 14 * p + 6 * Math.sin(p * Math.PI) - (1 - rw) * 128, cA: -100 - 20 * p, psi: 55, planted: 0 });
    const legs = standLegs({ HR: { x: -92, cA: lerp(0, 20, rw) }, HL: { x: -62, cA: lerp(0, 20, rw) } });
    legs.FR = { ...legs.FR, ...(rw > 0.05 ? mixLeg(legs.FR, pf(1, pr), rw) : {}) }; legs.FL = { ...legs.FL, ...(rw > 0.05 ? mixLeg(legs.FL, pf(-1, pl), rw) : {}) };
    return { ...base, dy: -23 * rw - 8 * sq, pitch: 50 * rw - 4 * sq, pivot: rw > 0 ? [-80, 122] : PIVOT, arch: -0.3 * rw, neck: [lerp(40, 38, rw), lerp(62, 118, rw)], hp: lerp(55, 20, rw), ears: lerp(-10, 85, rw), jaw: 0.95 * rw, yaw: 38 * rw, eyeW: rw, nost: rw, wind: 0.3 * rw, maneUp: rw, legs, hint: { lean: 14 * rw, lurch: rw }, breath: 0.02, riseU: rw };
  }
  if (g === "slide") {   // 28: hinds slip 35 forward 0.3-0.65, croup drops 25, head up 20, hinds bite 0.65, croup up 15, two steps 1.0-1.5
    const sl = sm((t - 0.3) / 0.35), bite = sm((t - 0.65) / 0.35), pit = 9.5 * sl * (1 - 0.6 * bite), recover = sm((t - 1.0) / 0.5);
    const hx = 35 * sl, legs = standLegs({ HR: { x: -84 + hx, cA: 45 * sl * (1 - recover), psi: 36 + 10 * sl, planted: t > 0.65 ? 1 : (sl > 0.01 && sl < 0.999 ? 0 : 1), slip: sl > 0.01 && sl < 0.999 ? 1 : 0 }, HL: { x: -80 + hx * 0.92, cA: 45 * sl * (1 - recover), psi: 36 + 10 * sl, planted: t > 0.65 ? 1 : (sl > 0.01 && sl < 0.999 ? 0 : 1), slip: sl > 0.01 && sl < 0.999 ? 1 : 0 }, FR: { x: 36, cA: 8 * sl }, FL: { x: 40, cA: 8 * sl } });
    if (t > 1.0) {   // two steps: one hind, one fore (0.2-0.3 s each), hinds come back under the body
      const a = stepLeg(t, 1.0, 1.28, -84 + hx, -70, 14), b = stepLeg(t, 1.2, 1.5, 36, 58, 16), c2 = stepLeg(t, 1.3, 1.5, -80 + hx * 0.92, -66, 12);
      legs.HR = { ...legs.HR, ...a, slip: 0, cA: legs.HR.cA * (1 - a.planted * 0) }; legs.FR = { ...legs.FR, ...b, cA: -60 * Math.sin(Math.PI * cl((t - 1.2) / 0.3)) + 8 * sl }; legs.HL = { ...legs.HL, ...c2, slip: 0 };
    }
    return { ...base, dy: -2 * sl + 2 * bite * sl, pitch: pit * (1 - 0.0 * recover) * (1 - 0.8 * recover), pivot: [38, 108], neck: [lerp(40, 58, sl), lerp(62, 86, sl)], hp: lerp(55, 38, sl), ears: lerp(-10, 40, sl), nost: sl, eyeW: 0.4 * sl, jaw: 0.3 * sl, legs, hint: { lean: -15 * sl * (1 - recover) }, wind: 0.1, speed: 0 };
  }
  if (g === "plunge") {   // 34: heels in 0, off the edge 0.25, K0 ball 5 frames, fores in to the knee 0.42, hinds in 0.55, 3 bounds of 10 frames, legs below knee / hock hidden by the water
    const drop = st.drop ?? 60, K0 = GAL(1), legs = {}, balls = bump(t, 0.2, 0.25, 0.42, 0.5);
    const bd = (t - 0.55) / (1 / 3), bph = ((bd % 1) + 1) % 1, bound = t > 0.55 ? Math.abs(Math.sin(Math.PI * bph)) : 0;
    const fall = sm((t - 0.3) / 0.25), dy = (t < 0.25 ? -6 * bump(t, 0, 0.12, 0.2, 0.25) : 14 * balls) - drop * fall + 10 * bound;
    for (const k of Object.keys(K0)) { const g0 = K0[k](0), gp = K0[k](0.75 + 0.25 * bph), stand = { x: STAND[k][0], y: 0, cA: 0, psi: 36, planted: 1 }; legs[k] = mixLeg(mixLeg(stand, g0, balls), t > 0.55 ? { ...gp, y: gp.y - drop } : g0, t > 0.55 ? 1 : 0); legs[k].y = (t < 0.25 ? 0 : legs[k].y) - (t > 0.3 ? drop * fall * (balls < 0.5 ? 1 : 0) : 0); legs[k].planted = 0; }
    return { ...base, dy, pitch: -3 * bump(t, 0, 0.1, 0.2, 0.25) + (t > 0.42 ? 12 * sm((t - 0.42) / 0.12) : 0), arch: balls, neck: [lerp(40, 20, sm((t - 0.4) / 0.3)), lerp(62, 10, sm((t - 0.4) / 0.3))], hp: lerp(55, 40, sm((t - 0.4) / 0.3)), ears: 40, nost: 1, eyeW: 0.3, jaw: 0.2, legs, hint: { lean: 12 }, drop, waterU: -drop + 45 };
  }
  if (g === "scramble") {   // 36: fores on the bank, hinds in the water, pitched up 25; digging strokes 0.25 s each slipping 8; 0.6 hinds up, one slips 12; level 0.9; streams 1 s
    const lvl = sm((t - 0.6) / 0.3), pit = 25 * (1 - lvl), up = sm((t - 0.6) / 0.3);
    const stroke = (a) => cl((t - a) / 0.25), s1 = stroke(0.05), s2 = stroke(0.3);
    const dig = (s) => ({ x: -8 * s, lift: s > 0 && s < 1 ? 5 * Math.sin(Math.PI * s) : 0 });
    const fr = dig(s1), fl = dig(s2), slip = 12 * sm((t - 0.7) / 0.15);
    const legs = { FR: { x: 58 + fr.x, y: fr.lift, cA: -30, psi: 38, planted: 1, slip: s1 > 0 && s1 < 1 ? 1 : 0 }, FL: { x: 64 + fl.x, y: fl.lift, cA: -30, psi: 38, planted: 1, slip: s2 > 0 && s2 < 1 ? 1 : 0 },
      HR: { x: lerp(-86, -64, up) - slip, y: lerp(-48, 0, up) + (up > 0 && up < 1 ? 8 * Math.sin(Math.PI * up) : 0), cA: lerp(10, 35, up), psi: 38, planted: up >= 1 ? 1 : 0 }, HL: { x: lerp(-84, -52, up), y: lerp(-52, 0, up) + (up > 0 && up < 1 ? 7 * Math.sin(Math.PI * up) : 0), cA: lerp(10, 35, up), psi: 38, planted: up >= 1 ? 1 : 0 } };
    return { ...base, dy: lerp(-4, -2, up), pitch: pit, pivot: [46, 108], neck: [lerp(52, 38, lvl), lerp(78, 62, lvl)], hp: lerp(40, 55, lvl), ears: 50, nost: 1, eyeW: 0.3, jaw: 0.3, legs, streams: t > 0.2 && t < 1.2 ? 1 : 0, hint: { lean: 22 * (1 - lvl) }, wind: 0 };
  }
  if (g === "stumble") {   // 48: gallop; fog tongues 0-0.3 on both hind cannons; at K2 (0.3) the hinds drag 3 frames to G-95, croup 10 down, nose 20 down; 0.45 threads snap; back on 0.4 s by 1.0
    const ph = ((t / 0.4 + 0.75) % 1 + 1) % 1, dragU = bump(t, 0.28, 0.32, 0.4, 0.45), L = GAL(1), B = GAL_BODY(1), legs = {};
    for (const k of Object.keys(L)) legs[k] = L[k](t / 0.4 + 0.75);
    for (const k of ["HR", "HL"]) { const e = t > 0.3 ? bump(t, 0.3, 0.32, 0.42, 0.52) : 0; if (e > 0) legs[k] = { ...legs[k], x: lerp(legs[k].x, -95, e), y: lerp(legs[k].y, 0, e), cA: lerp(legs[k].cA, -35, e), planted: 0, slip: e > 0.2 ? 1 : 0 }; }
    const nk = herm(B.neck, t / 0.4 + 0.75, { cyc: 1 }), nose = bump(t, 0.2, 0.3, 0.42, 0.7);
    return { ...base, dy: herm(B.dy, t / 0.4 + 0.75, { cyc: 1 })[0] - 10 * nose, pitch: herm(B.pitch, t / 0.4 + 0.75, { cyc: 1 })[0] - 4 * nose, arch: herm(B.arch, t / 0.4 + 0.75, { cyc: 1 })[0], neck: [nk[0] - 10 * nose, nk[1] - 14 * nose], hp: nk[2] + 20 * nose, ears: 55, nost: 1, wind: 1, speed: 875, T: 0.4, legs, tailUp: 0.4, eyeW: 0.3 + 0.4 * nose, jaw: 0.2,
      fog: { close: sm(t / 0.3), thread: t > 0.3 ? cl((t - 0.3) / 0.15) : 0, snap: t > 0.45 ? cl((t - 0.45) / 0.3) : 0 }, hint: { lean: 18 } };
  }
  return { ...base, legs: standLegs() };
}
function mixLeg(a, b, u) { return { ...b, x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), cA: lerp(a.cA ?? 0, b.cA ?? 0, u), psi: lerp(a.psi ?? 36, b.psi ?? 36, u), planted: u > 0.5 ? b.planted : a.planted }; }
export const travel = (st, t) => { const G = gaitState(st, t); return ["gallop", "canter", "walk"].includes(st.gait) ? G.speed * (st.ph != null ? 0 : t) : 0; };

// ------------------------------------------------------------------ build the 3D forms
const VIEWS = { side: 90, "3qf": 55, front: 0, "3qb": 135, back: 180, sideL: 270 };
function viewOf(st) { const a = (st.yaw ?? VIEWS[st.view ?? "side"] ?? 90) * D2R, p = (st.pitch ?? 9) * D2R; return { sa: Math.sin(a), ca: Math.cos(a), sp: Math.sin(p), cp: Math.cos(p), X0: st.x ?? 540, Y0: st.y ?? 1500, k: st.k ?? 3 }; }
const proj = (V, p) => [V.X0 + V.k * (p[0] * V.sa + p[2] * V.ca), V.Y0 - V.k * p[1] * V.cp + V.k * (p[0] * V.ca - p[2] * V.sa) * V.sp];
const depthOf = (V, p) => p[0] * V.ca - p[2] * V.sa;
const ring = (c, u, w, a, b, n = 16) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU, cs = Math.cos(q) * a, sn = Math.sin(q) * b; return [c[0] + u[0] * cs + w[0] * sn, c[1] + u[1] * cs + w[1] * sn, c[2] + u[2] * cs + w[2] * sn]; });
const Z3 = [0, 0, 1];

function build(st, t) {
  const G = gaitState(st, t), V = viewOf(st), Gp = (tt) => gaitState(st, tt);
  const tfFor = (g) => { const a = g.pitch * D2R, c = Math.cos(a), s = Math.sin(a), pv = g.pivot; return (p) => { const dx = p[0] - pv[0], dy = p[1] - pv[1]; return [pv[0] + dx * c - dy * s, pv[1] + dx * s + dy * c + g.dy, p[2]]; }; };
  const tf = tfFor(G), tv = (v) => { const a = G.pitch * D2R, c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
  const units = [], O = {};   // O = named 3D points
  const ringsOf = (pts, radii, frameFn) => pts.map((p, i) => { const fr = frameFn(i); return { c: p, u: fr.u, w: fr.w, a: radii[i][0], b: radii[i][1] }; });
  const unit = (id, rings, o = {}) => units.push({ id, rings, ...o });
  // ---- barrel
  const br = 1 + G.breath, A = G.arch;
  const barRings = BARREL.map(([x, y, ry, rz], i) => { const yy = y + (i >= 3 ? A * (i === 3 ? 3 : i === 4 ? 6 : i === 5 ? 3 : 0) : 0) + (i === 0 ? -A * 2 : 0); return { c: tf([x, yy, 0]), u: tv([0, 1, 0]), w: Z3, a: ry * (i >= 2 && i <= 4 ? br : 1), b: rz * (i >= 2 && i <= 4 ? br : 1) }; });
  { const cap = (x, y, ry, rz) => ({ c: tf([x, y, 0]), u: tv([0, 1, 0]), w: Z3, a: ry, b: rz }); barRings.unshift(cap(61, 107, 9, 7), cap(57, 109, 19, 12)); barRings.push(cap(-111, 117, 16, 12), cap(-115, 114, 7, 6)); }
  unit("barrel", barRings, { sd: 9, depthBias: 1, sheen: 1 });
  O.seatBack = tf([SEAT_X, backTop(SEAT_X) + A * 1.5, 0]); O.withers = tf([22, backTop(22), 0]); O.croup = tf([-88, backTop(-88) + A * 3, 0]); O.tailRoot = tf([-104, 138 + A * 2, 0]);
  const upN = tv([0, 1, 0]);
  O.seat = [O.seatBack[0] + upN[0] * 2, O.seatBack[1] + upN[1] * 2, 0];
  // ---- neck, head
  const nA0 = G.neck[0], nA1 = G.neck[1], np = [NECK_BASE.slice()], na = [];
  for (let i = 0; i < 4; i++) { const ang = lerp(nA0, nA1, (i + 0.5) / 4) * D2R, l = NECK_LEN / 4; np.push([np[i][0] + Math.cos(ang) * l, np[i][1] + Math.sin(ang) * l]); na.push(ang); }
  const tang = (i) => { const a = i === 0 ? na[0] : i === 4 ? na[3] : (na[i - 1] + na[i]) / 2; return a; };
  const yawN = G.yaw * D2R;
  const neckC = np.map((p, i) => { const lat = Math.sin(yawN) * 5 * (i / 4) ** 2; return tf([p[0], p[1] + (i === 2 ? 2 : 0), lat]); });
  const neckR = ringsOf(neckC, NECK_R, (i) => { const a = tang(i), u2 = tv([-Math.sin(a), Math.cos(a), 0]); return { u: u2, w: Z3 }; });
  neckR[0].a *= 1; unit("neck", neckR, { sd: 6, depthBias: 2, sheen: 1 });
  const poll3 = neckC[4], hang = G.hp * D2R, hd = [Math.cos(hang), -Math.sin(hang)], hu = [Math.sin(hang), Math.cos(hang)];
  const hrot = (v) => { const c = Math.cos(yawN), s = Math.sin(yawN); return [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c]; };   // head yaw about the poll: x toward +z (its left)
  const headC = (tt, off = 0, lat = 0) => { const rel = hrot([hd[0] * tt + hu[0] * off, hd[1] * tt + hu[1] * off, lat]), r3 = tv([rel[0], rel[1], 0]); return [poll3[0] + r3[0], poll3[1] + r3[1], poll3[2] + rel[2]]; };
  const hU = hrot([hu[0], hu[1], 0]), hUv = tv([hU[0], hU[1], 0]); hUv[2] = hU[2]; const hW = (() => { const w = hrot([0, 0, 1]); return [w[0], w[1], w[2]]; })();
  const jaw = G.jaw, upper = HEAD.map(([tt, ry, rz, off]) => ({ c: headC(tt, off), u: hUv, w: hW, a: ry * (tt > 30 ? 1 - jaw * 0.05 : 1), b: rz }));
  unit("head", upper, { sd: 4, depthBias: 3 });
  O.poll = poll3; O.nose = headC(61, 0); O.hdU = hUv; O.hW = hW;
  if (jaw > 0.05) {   // the lower jaw swings down about the cheek: a dark mouth wedge between
    const jr = [[22, -8], [40, -9.5], [56, -8]].map(([tt, off]) => { const open = jaw * 16 * (tt - 14) / 46; return { c: headC(tt, off, 0).map((v, i) => i === 1 ? v - open * Math.cos(hang - 0) : i === 0 ? v + open * 0.15 : v), u: hUv, w: hW, a: 5.2, b: 5 }; });
    O.jawR = jr;
  }
  // ears: base on the poll, tip along the head normal turned back
  const earA = (st.ears ?? G.ears) * D2R, ea = (90 - G.hp) * D2R + earA;
  O.ears = [-1, 1].map((s) => { const b = headC(2, 8, s * 5.5), dirv = hrot([Math.cos(ea), Math.sin(ea), 0]), d3 = tv([dirv[0], dirv[1], 0]); d3[2] = dirv[2] + s * 0.18; const tip = [b[0] + d3[0] * 15, b[1] + d3[1] * 15, b[2] + d3[2] * 15]; return { b, tip, s }; });
  for (const e of O.ears) unit("ear", [{ c: e.b, u: hUv, w: hW, a: 3.4, b: 2.2 }, { c: [e.b[0] + (e.tip[0] - e.b[0]) * 0.55, e.b[1] + (e.tip[1] - e.b[1]) * 0.55, e.b[2] + (e.tip[2] - e.b[2]) * 0.55], u: hUv, w: hW, a: 3, b: 1.7 }, { c: e.tip, u: hUv, w: hW, a: 0.8, b: 0.6 }], { sd: 0, depthBias: 3.2 });
  // ---- legs
  O.legs = {}; O.hooves = {};
  for (const [name, L] of Object.entries(LEGS)) {
    const lg = G.legs[name], g = L.hind ? LEG.hind : LEG.fore, root0 = L.hind ? HIP0 : SHO0, root = tf([root0[0], root0[1], 0]), z = L.z;
    const tau = lg.tau ?? 0, sole = [lg.x, lg.y], cor = (() => { const r = rot2(-4.5, 8.5, tau + (lg.y > 1 ? -(18 + (lg.psi - 36) * 0.0) : 0)); return [sole[0] + r[0], sole[1] + r[1]]; })();
    const psi = lg.psi * D2R, fet = [cor[0] - Math.sin(psi) * 15, cor[1] + Math.cos(psi) * 15];
    let joint = null, cA = lg.cA;
    for (const dc of [0, 5, -5, 10, -10, 15, -15, 20, -20, 30, -30, 40, -40, 55, -55, 70, -70, 90, -90]) {
      const c2 = (lg.cA + dc) * D2R, kn = [fet[0] - Math.sin(c2) * g.can, fet[1] + Math.cos(c2) * g.can], D = dist2([root[0], root[1]], kn);
      if (D <= g.l1 + g.l2 - 1 && D >= Math.abs(g.l1 - g.l2) + 5) { joint = kn; cA = lg.cA + dc; break; }
    }
    if (!joint) { const c2 = lg.cA * D2R; joint = [fet[0] - Math.sin(c2) * g.can, fet[1] + Math.cos(c2) * g.can]; O.unreach = (O.unreach ?? []).concat(name); }
    const mid = ik2([root[0], root[1]], joint, g.l1, g.l2, g.sign);
    const P3 = (p) => [p[0], p[1], z], seg = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l, 0]; };
    const dUp = seg(root, mid), dLo = seg(mid, joint);
    const rr = (c, u, a, b = a) => ({ c: P3(c), u, w: Z3, a, b });
    const upper = L.hind
      ? [rr([root[0] - 3, root[1] - 2], dUp, 21, 17), rr(mid, dUp, 14, 11.5), rr([(mid[0] + joint[0]) / 2, (mid[1] + joint[1]) / 2], dLo, 10.5, 8.5), rr(joint, dLo, 7.4, 6.4), rr([joint[0] - 3.5, joint[1] + 1.5], dLo, 4.2, 4)]
      : [rr(root, dUp, 13, 11), rr(mid, dUp, 9.5, 8.5), rr([(mid[0] + joint[0]) / 2, (mid[1] + joint[1]) / 2], dLo, 7.4, 6.8), rr(joint, dLo, 6.6, 6.4), rr([joint[0] + 2, joint[1]], dLo, 5, 4.6)];
    const dCan = seg(joint, fet), tuft = [fet[0] - 4.5, fet[1] - 7.5];
    const lower = [rr(joint, dCan, L.hind ? 5.2 : 5.4), rr([(joint[0] + fet[0]) / 2, (joint[1] + fet[1]) / 2], dCan, 4.3), rr(fet, dCan, 5.8), rr(cor, seg(fet, cor), 5, 4.8)];
    const feather = [rr(fet, dCan, 5.2, 4.4), rr([tuft[0], tuft[1] + 1], dCan, 2.6, 2.6), rr([fet[0] - 1.6, fet[1] - 3.5], dCan, 4, 3.2)];
    const ta = (tau + (lg.y > 1 ? -18 : 0)) * D2R, soleU = [Math.cos(ta), Math.sin(ta), 0], hoofR = [rr(cor, seg(fet, cor), 5.4, 5.1), { c: [sole[0], sole[1] + 0.4, z], u: soleU, w: Z3, a: 7.5, b: 5.7 }];
    const base = L.hind ? 1.8 : 1.6;
    O.legs[name] = { root, mid, joint, fet, cor, sole: [sole[0], sole[1], z], z, cA, tuft };
    unit("leg-" + name, upper, { sd: 4.5, depthBias: 0, leg: name, z }); unit("low-" + name, lower, { sd: 3, leg: name, z, lowerOf: name }); unit("fth-" + name, feather, { sd: 0, leg: name, z, feather: 1 }); unit("hoof-" + name, hoofR, { sd: 0, leg: name, z, hoof: 1, hoofOf: name });
    O.hooves[name] = { at: [sole[0], sole[1], z], planted: lg.planted && lg.y < 0.8 ? 1 : 0, y: lg.y, slip: lg.slip ?? 0 };
  }
  // ---- lantern hook + bit + belly points
  O.hook = (() => { const p = tf([SEAT_X + 30, backTop(SEAT_X + 30) + 4, -25]); return p; })();
  O.bit = [-1, 1].map((s) => headC(52, -6.4, s * 6.4)); O.bitMid = headC(52, -6.4, 0);
  O.belly = Array.from({ length: 6 }, (_, i) => tf([30 - i * 22, 118 - 38 - (i === 5 ? -4 : 0), 0]));
  // ---- mane + tail + forelock: a point is placed in the torso frame of a moment ago (follow-through 0.03-0.14 s), so they trail the body
  const neckGeo = (g) => { const p = [NECK_BASE.slice()], a = []; for (let i = 0; i < 4; i++) { const an = lerp(g.neck[0], g.neck[1], (i + 0.5) / 4) * D2R; p.push([p[i][0] + Math.cos(an) * NECK_LEN / 4, p[i][1] + Math.sin(an) * NECK_LEN / 4]); a.push(an); } return { p, a }; };
  const crestLocal = (g, u) => { const { p, a } = neckGeo(g), x = u * 4, i = Math.min(3, Math.floor(x)), fr = x - i, c = [lerp(p[i][0], p[i + 1][0], fr), lerp(p[i][1], p[i + 1][1], fr)], an = a[i], r = lerp(NECK_R[0][0], NECK_R[4][0], u) * 0.86 + 2; return [c[0] - Math.sin(an) * r, c[1] + Math.cos(an) * r, 0]; };
  const lagG = (lag) => (lag > 0 ? Gp(t - lag) : G), lagPt = (local, lag) => tfFor(lagG(lag))(local);
  const wnd = G.wind, up = G.maneUp ?? 0;
  O.mane = Array.from({ length: 13 }, (_, i) => {
    const u = 0.04 + 0.94 * i / 12, seed = (st.seed ?? 0) * 7 + i, len = 21 + 9 * hash(seed + 3) - (i === 0 ? 5 : 0), lag = 0.03 + 0.09 * (1 - u) + 0.02 * hash(seed + 5);
    const gl = lagG(lag), cr = crestLocal(gl, u), lay = [-len * (0.15 + 0.85 * wnd + 0.45 * up), len * (-0.78 + 0.95 * wnd + 1.4 * up), len * 0.5 * (1 - 0.7 * wnd)];
    return { root: tf(crestLocal(G, u)), tip: tfFor(gl)([cr[0] + lay[0], cr[1] + lay[1], cr[2] + lay[2]]), len };
  });
  O.fore = { b: headC(7, 10.5, 0), tip: (() => { const b = headC(7, 10.5, 0), g2 = tfFor(lagG(0.08)); const l = g2([0, 0, 0]), n = tf([0, 0, 0]); return [b[0] + 5 + (l[0] - n[0]), b[1] - 11 + (l[1] - n[1]) * 0.6 - 2 * wnd, b[2] + 1]; })() };
  { const n = 8, ll = 80 / (n - 1) * (1 - 0.3 * wnd), tail = []; let x = -104, y = 138 + G.arch * 2;
    for (let j = 0; j < n; j++) {
      if (j > 0) { const an = lerp(270 - 3 * j, 160 + 5 * j + (G.tailUp ?? 0) * 10, wnd) * D2R; x += Math.cos(an) * ll; y += Math.sin(an) * ll; }
      const lag = 0.012 + 0.016 * j, sway = wnd ? 0 : Math.sin(TAU * (t * 0.45 + j * 0.06)) * 1.6 * j / n * 2;
      tail.push(lagPt([x, y, sway], lag));
    }
    O.tail = tail; }
  O.G = G; O.V = V; O.tf = tf; O.tv = tv;
  return { units, O, G, V };
}

// ------------------------------------------------------------------ draw
function densify(R, n = 3) {   // Catmull-Rom through the ring centres and radii: smooth outlines instead of straight hull edges
  if (R.length < 4) return R; const out = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  for (let i = 0; i < R.length - 1; i++) { const A = R[Math.max(0, i - 1)], B = R[i], C = R[i + 1], D = R[Math.min(R.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n; out.push({ c: [0, 1, 2].map((q) => cr(A.c[q], B.c[q], C.c[q], D.c[q], t)), u: [0, 1, 2].map((q) => lerp(B.u[q], C.u[q], t)), w: B.w, a: cr(A.a, B.a, C.a, D.a, t), b: cr(A.b, B.b, C.b, D.b, t) }); } }
  out.push(R[R.length - 1]); return out;
}
function polysOf(u, V) {
  const P = (u.id === "ear" ? u.rings : densify(u.rings)).map((r) => ring(r.c, r.u, r.w, r.a, r.b).map((p) => proj(V, p))), out = [];
  for (let i = 0; i < P.length - 1; i++) out.push(hull2(P[i].concat(P[i + 1])));
  if (P.length === 1) out.push(hull2(P[0]));
  return out;
}
const dOf = (polys) => polys.map((p) => "M" + p.map((q) => `${f(q[0])},${f(q[1])}`).join("L") + "Z").join("");
function bbox(polys, pad) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of polys) for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } return [a - pad, b - pad, c - a + pad * 2, d - b + pad * 2]; }
function shaded(d, bb, o) {   // ink, base fill (shade colour), the lit shape on top (shift toward the light), rim strips (mask: the shape minus itself shifted away)
  const { base, shade, ink, sdPx, key, rims, k, black } = o;
  if (black) return `<path d="${d}" fill="${COL.black}" stroke="${COL.black}" stroke-width="${f(k * 0.4)}" stroke-linejoin="round"/>`;
  const id = UID++, bx = `x="${f(bb[0])}" y="${f(bb[1])}" width="${f(bb[2])}" height="${f(bb[3])}"`;
  let s = `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f(k * 1.0)}" stroke-linejoin="round"/>`;
  if (sdPx > 0) s += `<clipPath id="eh${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${shade}"/><g clip-path="url(#eh${id})"><path d="${d}" fill="${base}" transform="translate(${f(key[0] * sdPx)},${f(key[1] * sdPx)})"/></g>`;
  else s += `<path d="${d}" fill="${base}"/>`;
  for (const [dir, col, w] of rims) { const m = `ehm${id}${col.slice(1)}${dir}`, sx = -dir[0] * k * w, sy = -dir[1] * k * w; s += `<mask id="${m}" maskUnits="userSpaceOnUse" ${bx}><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${f(sx)},${f(sy)})"/></mask><path d="${d}" fill="${col}" mask="url(#${m})"/>`; }
  return s;
}
const norm2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const ribbon = (pts, w0, w1, wm = 1) => {   // a tapered ribbon along screen points (w in px, root w0 to tip w1, belly wm)
  const L = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], n = norm2([-(b[1] - a[1]), b[0] - a[0]]), u = i / (pts.length - 1), w = lerp(w0, w1, u) * (1 + (wm - 1) * Math.sin(Math.PI * u)); return [[p[0] + n[0] * w / 2, p[1] + n[1] * w / 2], [p[0] - n[0] * w / 2, p[1] - n[1] * w / 2]]; });
  return "M" + L.map((l) => `${f(l[0][0])},${f(l[0][1])}`).join("L") + "L" + L.slice().reverse().map((l) => `${f(l[1][0])},${f(l[1][1])}`).join("L") + "Z";
};
const smoothP = (pts) => { if (pts.length < 3) return pts; const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let j = 0; j < 3; j++) { const u = j / 3, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * ((2 * b[q]) + (-a[q] + c[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (-a[q] + 3 * b[q] - 3 * c[q] + d[q]) * u3))); } } out.push(pts[pts.length - 1]); return out; };

export function horse(st = {}, t = 0) {
  const { units, O, G, V } = build(st, t), k = V.k, black = !!st.black, light = st.light ?? "lantern", LC = LIGHTS[light] ?? LIGHTS.lantern;
  const key = norm2(st.key ?? [-0.5, -0.85]), lamp = norm2(st.lamp ?? [0.8, 0.25]);
  const rims = black ? [] : LC.rims.map(([w, col, wd]) => [w === "key" ? key : lamp, col, wd]);
  const items = [], under = [], front = [], tailS = [], dark = [];
  const D = (p) => depthOf(V, p), center = (u) => u.rings.reduce((a, r) => a + D(r.c), 0) / u.rings.length, latD = (u) => (u.z != null ? -u.z * V.sa : 0);
  let sheenClipD = "";
  const wet = st.wet ?? 0, baseC = wet > 0 ? mix(COL.base, "#0e0c1f", wet * 0.5) : COL.base;
  for (const u of units) {
    if (u.id === "ear") { /* drawn with the head */ }
    const polys = polysOf(u, V), d = dOf(polys), bb = bbox(polys, 4 * k), sd = (u.sd ?? 0) * k;
    const lat = latD(u), farT = u.leg ? cl(-lat / 22) : 0;
    let base = u.hoof ? COL.hoof : baseC, shade = COL.shade;
    if (u.leg && !u.hoof) base = mix(baseC, COL.shade, farT * 0.85);
    if (u.hoof) base = mix(COL.hoof, COL.shade, farT * 0.7);
    if (u.feather && wet > 0) base = mix(base, "#0a0817", 0.3);
    const rimsU = farT > 0.5 ? [] : rims;
    const svg = shaded(d, bb, { base, shade, sdPx: u.hoof ? 0 : sd, key, rims: u.hoof ? rimsU.slice(0, 1) : rimsU, k, black });
    let extra = "";
    if (u.hoof && !black) { const L = O.legs[u.hoofOf], sole = proj(V, L.sole); extra = `<path d="M${f(sole[0] - 6.4 * k)},${f(sole[1] + 0.5 * k)} L${f(sole[0] + 7 * k)},${f(sole[1] + 0.5 * k)}" stroke="${COL.shoe}" stroke-width="${f(k * 0.7)}" stroke-linecap="round" opacity="${farT > 0.5 ? 0.35 : 0.9}"/>`; }
    let dep = u.leg ? center(u) : u.id === "barrel" ? 0 : center(u) * 0.01, order = u.leg ? (u.hoof ? 0.3 : u.feather ? 0.2 : u.lowerOf ? 0.1 : 0) : 0;
    if (u.id === "neck") { dep = center(u) * 0.2 + 0.5; order = 0; } if (u.id === "head") { dep = center(u) * 0.2 + 0.9; order = 0; } if (u.id === "ear") { dep = center(u) * 0.2 + 1.0; order = 0.1; }
    if (u.leg) dep = center(u) + (u.lowerOf || u.hoof ? 0.01 : 0);
    items.push({ dep, order, svg: svg + extra, id: u.id });
    if (u.sheen) sheenClipD += d;
  }
  // far side: legs with depth below the body sort first automatically (centre depth < 0); the body at 0
  // ---- sheen (one ribbon: neck crest, withers, back, croup)
  let sheen = "";
  if (!black) {
    const sp = [...units.find((u) => u.id === "neck").rings.map((r) => [r.c[0] + r.u[0] * (r.a - 4.5), r.c[1] + r.u[1] * (r.a - 4.5), r.c[2] - V.sa * 5 * 0]).reverse(), ...units.find((u) => u.id === "barrel").rings.slice(3, 8).map((r) => [r.c[0], r.c[1] + r.u[1] * (r.a - 9), r.c[2]])].map((p) => proj(V, [p[0], p[1], p[2] + (V.sa >= 0 ? -1 : 1) * 4]));
    const id = UID++; sheen = `<clipPath id="ehs${id}"><path d="${sheenClipD}"/></clipPath><path d="${ribbon(smoothP(sp), 1.2 * k, 1.2 * k, 3.2)}" fill="${LC.sheen}" clip-path="url(#ehs${id})" opacity="0.92"/>`;
    items.push({ dep: 0.6, order: 0.05, svg: sheen, id: "sheen" });
  }
  // ---- head details
  { const hd = [];
    const headRing = (tt) => { const R = units.find((u) => u.id === "head").rings; const j = HEAD.findIndex((h) => h[0] >= tt); const a = R[Math.max(0, j - 1)], b = R[j], u = (tt - HEAD[Math.max(0, j - 1)][0]) / ((HEAD[j][0] - HEAD[Math.max(0, j - 1)][0]) || 1); return { c: [0, 1, 2].map((q) => lerp(a.c[q], b.c[q], u)), a: lerp(a.a, b.a, u), b: lerp(a.b, b.b, u) }; };
    const onHead = (tt, off, side) => { const r = headRing(tt); return [r.c[0] + O.hdU[0] * r.a * off + O.hW[0] * r.b * side, r.c[1] + O.hdU[1] * r.a * off + O.hW[1] * r.b * side, r.c[2] + O.hdU[2] * r.a * off + O.hW[2] * r.b * side]; };
    const vis = (side) => (side < 0 ? V.sa : -V.sa) > -0.34;
    for (const side of [-1, 1]) {
      if (!vis(side) || black) continue;
      const e = proj(V, onHead(21, 0.5, side * 0.97)), cosv = Math.max(0.35, Math.abs(V.sa) * 0.8 + 0.3), open = 1, ew = 3.4 * k, eh = (G.eyeW > 0.5 ? 3.0 : 2.3) * k;
      const irisR = G.eyeW > 0.5 ? 1.0 : 1.5;
      hd.push(`<g transform="translate(${f(e[0])},${f(e[1])}) rotate(${f(-8 + (V.sa > 0 ? 0 : 16) * 0)})"><ellipse rx="${f(ew * cosv)}" ry="${f(eh * 0.62)}" fill="${G.eyeW > 0.5 ? COL.white : "#0e0c1e"}" stroke="${INK}" stroke-width="${f(k * 0.4)}"/><ellipse rx="${f(ew * cosv * (G.eyeW > 0.5 ? 0.42 : 0.62))}" ry="${f(eh * 0.5)}" fill="${COL.iris}" cx="${f(G.eyeW > 0.5 ? -ew * cosv * 0.2 : 0)}"/><circle cx="${f(-ew * cosv * 0.15)}" cy="${f(-eh * 0.22)}" r="${f(k * 0.55)}" fill="#fff" opacity="0.8"/></g>`);
      const nst = proj(V, onHead(58, 0.35, side * 0.95)), nr = (1.5 + 1.8 * G.nost) * k;
      hd.push(`<ellipse cx="${f(nst[0])}" cy="${f(nst[1])}" rx="${f(nr * 0.7)}" ry="${f(nr)}" fill="${COL.nostril}" stroke="${INK}" stroke-width="${f(k * 0.35)}" transform="rotate(${f(30)} ${f(nst[0])} ${f(nst[1])})"/>`);
      const m = [[60, -0.1], [52, -0.5], [44, -0.78], [36, -0.8]].map(([tt, off]) => proj(V, onHead(tt, off, side * 0.98)));
      hd.push(`<path d="M${m.map((q) => `${f(q[0])},${f(q[1])}`).join("L")}" fill="none" stroke="${INK}" stroke-width="${f(k * 0.55)}" stroke-linecap="round"/>`);
    }
    if (O.jawR && !black) { const dr = O.jawR.map((r) => proj(V, r.c)), up = [onHead(58, -0.5, 0), onHead(50, -0.8, 0), onHead(30, -0.8, 0)].map((p) => proj(V, p)); hd.push(`<path d="M${up.map((q) => `${f(q[0])},${f(q[1])}`).join("L")}L${dr.slice().reverse().map((q) => `${f(q[0])},${f(q[1])}`).join("L")}Z" fill="${COL.mouth}" stroke="${INK}" stroke-width="${f(k * 0.4)}"/><path d="M${dr.map((q) => `${f(q[0])},${f(q[1])}`).join("L")}" fill="none" stroke="${INK}" stroke-width="${f(k * 5.5)}" stroke-linecap="round"/><path d="M${dr.map((q) => `${f(q[0])},${f(q[1])}`).join("L")}" fill="none" stroke="${COL.base}" stroke-width="${f(k * 4.2)}" stroke-linecap="round"/>`); }
    // bridle: noseband, cheek strap, browband, bit rings
    if (st.tack !== 0 && !black) {
      const nb = ring(headRing(46).c, O.hdU, O.hW, headRing(46).a * 1.12, headRing(46).b * 1.12, 16).map((p) => proj(V, p)), idx = nb.map((p, i) => [p, depthOf(V, ring(headRing(46).c, O.hdU, O.hW, 1, 1, 16)[i]) - depthOf(V, headRing(46).c)]), fr = idx.filter((x) => x[1] >= -2).map((x) => x[0]);
      hd.push(`<path d="${hull2(nb).length ? "" : ""}M${fr.map((q) => `${f(q[0])},${f(q[1])}`).join("L")}" fill="none" stroke="${COL.bridle}" stroke-width="${f(k * 1.1)}" stroke-linecap="round"/>`);
      for (const side of [-1, 1]) if (vis(side)) {
        const a = proj(V, onHead(3, 0.9, side * 0.98)), b = proj(V, onHead(20, -0.2, side * 0.99)), c = proj(V, onHead(46, 0.3, side * 1.02));
        hd.push(`<path d="M${f(a[0])},${f(a[1])} Q${f(b[0] + k)},${f(b[1])} ${f(c[0])},${f(c[1])}" fill="none" stroke="${COL.bridle}" stroke-width="${f(k * 1.0)}" stroke-linecap="round"/>`);
        const bt = proj(V, O.bit[side < 0 ? 0 : 1]); hd.push(`<circle cx="${f(bt[0])}" cy="${f(bt[1])}" r="${f(k * 2.1)}" fill="none" stroke="${COL.brass}" stroke-width="${f(k * 0.9)}"/>`);
      }
      const br0 = proj(V, onHead(4, 0.9, -0.9)), br1 = proj(V, onHead(4, 0.9, 0.9)); hd.push(`<path d="M${f(br0[0])},${f(br0[1])} L${f(br1[0])},${f(br1[1])}" stroke="${COL.bridle}" stroke-width="${f(k * 1.0)}" stroke-linecap="round"/>`);
    }
    items.push({ dep: center(units.find((u) => u.id === "head")) * 0.2 + 0.95, order: 0.05, svg: hd.join(""), id: "headfx" });
  }
  // ---- mane (follows the neck 0.04-0.14 s late), forelock
  { const mane = O.mane.map((m) => ({ r: proj(V, m.root), t: proj(V, m.tip), len: m.len })), strands = [];
    const sa = V.sa >= -0.05;   // right side toward the camera: the mane lies on the far side and shows above the crest
    let s = "";
    for (let i = 0; i < mane.length; i++) { const m = mane[i], mid = [lerp(m.r[0], m.t[0], 0.55) + (hash(i * 3.3 + (st.seed ?? 0)) - 0.5) * 2 * k, lerp(m.r[1], m.t[1], 0.5) - 2 * k]; const w = (black ? 5.5 : 6.5) * k, pts = smoothP([m.r, mid, m.t]); s += `<path d="${ribbon(pts, w, 0.7 * k, 1.25)}" fill="${black ? COL.black : COL.mane}" ${black ? "" : `stroke="${INK}" stroke-width="${f(k * 0.35)}" stroke-linejoin="round"`}/>`; }
    if (!black) for (let i = 1; i < mane.length - 1; i += 2.5) { const m = mane[Math.round(i)], mid = [lerp(m.r[0], m.t[0], 0.55), lerp(m.r[1], m.t[1], 0.5) - 2 * k]; s += `<path d="M${f(m.r[0])},${f(m.r[1])} Q${f(mid[0])},${f(mid[1])} ${f(lerp(m.r[0], m.t[0], 0.9))},${f(lerp(m.r[1], m.t[1], 0.9))}" stroke="${COL.strand}" stroke-width="${f(k * 0.4)}" fill="none" stroke-linecap="round" opacity="0.9"/>`; }
    const fb = proj(V, O.fore.b), ft = proj(V, O.fore.tip);
    const fl = `<path d="${ribbon(smoothP([fb, [lerp(fb[0], ft[0], 0.5) + k, lerp(fb[1], ft[1], 0.5)], ft]), 5 * k, 0.8 * k, 1.1)}" fill="${black ? COL.black : COL.mane}"/>`;
    items.push({ dep: (sa ? -0.5 : 1.5) + 0.0, order: 0, svg: s, id: "mane" }); items.push({ dep: 1.2, order: 0.2, svg: fl, id: "forelock" });
  }
  // ---- tail (its own layer: behind the body; the king's frame 0 puts mist in front)
  { const p = O.tail.map((q) => proj(V, q)), pts = smoothP(p); let s = `<path d="${ribbon(pts, 9 * k, 3 * k, 1.5)}" fill="${black ? COL.black : COL.mane}" ${black ? "" : `stroke="${INK}" stroke-width="${f(k * 0.4)}" stroke-linejoin="round"`}/>`;
    if (!black) { for (let j = 0; j < 4; j++) { const off = (j - 1.5) * 1.7 * k, q = pts.map((a, i) => [a[0], a[1] + off * Math.sin(Math.PI * i / pts.length)]); s += `<path d="M${q.slice(0, Math.ceil(q.length * 0.9)).map((a) => `${f(a[0])},${f(a[1])}`).join("L")}" fill="none" stroke="${COL.strand}" stroke-width="${f(k * 0.35)}" stroke-linecap="round" opacity="0.85"/>`; } }
    tailS.push(s); }
  // ---- saddle, blanket, lantern, shadows, steam, fog, streams
  const seatPx = proj(V, O.seat), backPx = proj(V, O.seatBack), tiltDeg = (() => { const a = proj(V, O.tf([SEAT_X - 20, backTop(SEAT_X - 20), 0])), b = proj(V, O.tf([SEAT_X + 20, backTop(SEAT_X + 20), 0])); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI * Math.sign(V.sa || 1) * (V.sa >= 0 ? 1 : -1); })();
  const fx = Math.max(0.16, Math.abs(V.sa)), mid = [];
  if (st.saddle !== 0 && st.tack !== 0) {
    const sd = saddleProp(0, 0, k, {});
    mid.push(`<g transform="translate(${f(backPx[0])},${f(backPx[1])}) rotate(${f(V.sa >= 0 ? tiltDeg : -tiltDeg)}) scale(${f(V.sa >= 0 ? fx : -fx)},1)">${black ? "" : sd}</g>`);
    logProp({ id: "eh.saddle", at: [backPx[0], backPx[1] - 12 * k], base: backPx, on: "eh.back", state: "on the back" });
  }
  const sA = (V.sa >= 0 ? 1 : -1), a0 = proj(V, O.tf([SEAT_X - 40, backTop(SEAT_X - 40) + (G.arch ?? 0) * 3, 0])), a1 = proj(V, O.tf([SEAT_X + 40, backTop(SEAT_X + 40), 0]));
  logSurface({ id: "eh.back", a: sA > 0 ? a0 : a1, b: sA > 0 ? a1 : a0 });
  const hookPx = proj(V, O.hook);
  let swing = st.swing;
  if (swing == null) swing = ["gallop", "stumble"].includes(st.gait) ? 12 * Math.sin(TAU * 2.5 * t) : st.gait === "canter" ? 8 * Math.sin(TAU * 2 * t) : st.gait === "walk" ? 3 * Math.sin(TAU * t * 1.2) : 0.5 * Math.sin(TAU * t);
  if (st.lantern) {
    const out = st.lantern === "out", ln = lanternProp(hookPx[0], hookPx[1], k * 0.9, { swing, flame: out ? "out" : "on" });
    front.push(`<path d="M${f(hookPx[0] - 3 * k)},${f(hookPx[1] - 5 * k)} Q${f(hookPx[0] - 2 * k)},${f(hookPx[1] - 9 * k)} ${f(hookPx[0])},${f(hookPx[1] - 1.5 * k)}" fill="none" stroke="#3a2a30" stroke-width="${f(k * 1.3)}" stroke-linecap="round"/>` + ln);
    logProp({ id: "eh.lantern", at: [hookPx[0], hookPx[1] + 17 * k], base: hookPx, grip: hookPx, free: "hanging on its iron hook" });
  }
  // contact shadows + feet logs
  const feet = [];
  for (const [name, h] of Object.entries(O.hooves)) {
    const p = proj(V, h.at), tr0 = travel(st, t), a = proj(V, [-4000 - tr0, 0, h.at[2]]), b = proj(V, [4000 - tr0, 0, h.at[2]]);
    logSurface({ id: `eh.g.${name}`, a, b }); logFoot({ owner: `horse.${name}`, at: p, planted: !!h.planted, on: `eh.g.${name}` });
    feet.push({ name, at: p, planted: !!h.planted, y: h.y, slip: h.slip });
    if (st.shadow !== 0 && h.planted && !black) under.push(`<ellipse cx="${f(p[0])}" cy="${f(p[1] + 0.6 * k)}" rx="${f(10 * k)}" ry="${f(3 * k)}" fill="#0b0818" opacity="0.5"/>`);
  }
  if ((st.steam ?? G.steam ?? 0) > 0 || st.gait === "walk" || st.gait === "stand" || st.gait === "heave") { const sv = st.steam ?? (G.steam ? 1 : st.gait === "walk" ? 0.7 : 0.4), nz = proj(V, O.nose), per = st.gait === "heave" ? 0.9 : 1.6; for (let j = 0; j < 3; j++) { const age = (((t / per) + j / 3) % 1), x = nz[0] + (V.sa >= 0 ? 1 : -1) * (6 + age * 34) * k * 0.7, y = nz[1] - age * 18 * k, r = (3 + 7 * age) * k; if (sv > 0) front.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${COL.steam}" opacity="${f(0.55 * sv * (1 - age))}"/>`); } }
  const fogOpt = st.fog ?? 0;
  if (fogOpt > 0 || G.fog) { for (const name of ["HR", "HL", "FR", "FL"]) { const L = O.legs[name]; if (G.fog && !LEGS[name].hind) continue; const c = proj(V, [(L.joint[0] + L.fet[0]) / 2, (L.joint[1] + L.fet[1]) / 2, L.z]); front.push(fogLobes(c, 6.5 * k * (G.fog ? 0.6 + 0.6 * G.fog.close : fogOpt), name.length + (st.seed ?? 0) + (name === "HR" ? 1 : 0), k, G.fog)); if (G.fog) { const th = G.fog; if (th.thread > 0) { const len = lerp(8, 60, th.thread) * k * (1 - th.snap), far = [c[0] - (V.sa >= 0 ? 1 : -1) * len, c[1] + len * 0.25]; front.push(`<path d="M${f(c[0])},${f(c[1])} Q${f(c[0] - len * 0.5)},${f(c[1] + len * 0.08)} ${f(far[0])},${f(far[1])}" stroke="${COL.fog[1]}" fill="none" stroke-width="${f(k * (1.4 - th.snap))}" stroke-linecap="round" opacity="${f(0.9 * (1 - th.snap))}"/>`); } } } }
  if (G.streams) for (let i = 0; i < 14; i++) { const bp = proj(V, O.belly[i % 6]), ph2 = ((t * 1.7 + hash(i * 3.1)) % 1), x = bp[0] + (hash(i) - 0.5) * 30 * k * 0.5, y = bp[1] + ph2 * 36 * k; front.push(`<path d="M${f(x)},${f(y)} l${f(0.4 * k)},${f(9 * k * (0.5 + hash(i + 4)))}" stroke="#cfe6ff" stroke-width="${f(k * 0.9)}" stroke-linecap="round" opacity="${f(0.85 * (1 - ph2))}"/>`); }
  // ---- exposures
  const wp = (p) => { const q = proj(V, p); return { x: f(q[0]), y: f(q[1]) }; };
  const seatS = { x: f(seatPx[0]), y: f(seatPx[1]), rot: f(V.sa >= 0 ? tiltDeg : -tiltDeg) };
  const hornPx = (() => { const hl = [25, -29], a = seatS.rot * D2R, kk = k * fx * (V.sa >= 0 ? 1 : -1); return { x: f(backPx[0] + (hl[0] * Math.cos(a) - hl[1] * Math.sin(a) * (V.sa >= 0 ? 1 : -1)) * kk), y: f(backPx[1] + (hl[0] * Math.sin(a) + hl[1] * Math.cos(a)) * k) }; })();
  items.sort((a, b) => a.dep - b.dep || a.order - b.order);
  const back = items.map((i) => i.svg).join(""), tailLayer = tailS.join(""), underL = under.join(""), midL = mid.join(""), frontL = front.join("");
  const wClip = st.water != null ? `<clipPath id="ehw${UID}"><rect x="-4000" y="-4000" width="9000" height="${f(st.water + 4000)}"/></clipPath>` : "";
  const wrap = (s) => (st.water != null ? `<g clip-path="url(#ehw${UID})">${s}</g>` : s);
  const layers = { under: underL, tail: wClip + wrap(tailLayer), back: wrap(back), mid: wrap(midL), front: frontL };
  const reinsFn = (hand, o = {}) => { const slack = o.slack ?? 1, bi = proj(V, O.bitMid), sag = (10 + 6 * Math.sin(TAU * 1.3 * t)) * k * slack * (G.speed > 300 ? 0.45 : 1), c = [(bi[0] + hand[0]) / 2, (bi[1] + hand[1]) / 2 + sag]; logProp({ id: "eh.reins", at: c, base: hand, grip: [hand[0], hand[1]], heldBy: o.by ?? "father.L" }); return `<path d="M${f(bi[0])},${f(bi[1])} Q${f(c[0])},${f(c[1])} ${f(hand[0])},${f(hand[1])}" fill="none" stroke="${INK}" stroke-width="${f(k * 1.5)}" stroke-linecap="round"/><path d="M${f(bi[0])},${f(bi[1])} Q${f(c[0])},${f(c[1])} ${f(hand[0])},${f(hand[1])}" fill="none" stroke="${black ? COL.black : COL.bridle}" stroke-width="${f(k * 0.9)}" stroke-linecap="round"/>`; };
  const m = { stride: G.speed ? 350 : 0, dy: f(G.dy), pitch: f(G.pitch), seatU: f(O.seat[1]), nose: wp(O.nose), unreach: O.unreach ?? [], hoof: Object.fromEntries(Object.entries(O.hooves).map(([n, h]) => [n, { x: f(h.at[0]), y: f(h.y), planted: h.planted }])), noseU: f(O.nose[0]), tailU: f(O.tail[O.tail.length - 1][0]), waterU: G.waterU, hockDeg: Object.fromEntries(["HR", "HL"].map((n) => { const L = O.legs[n], a = [L.root[0] - L.mid[0], L.root[1] - L.mid[1]], b = [L.joint[0] - L.mid[0], L.joint[1] - L.mid[1]]; return [n, f(Math.acos((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))) / D2R)]; })) };
  return { svg: layers.under + layers.tail + layers.back + layers.mid + layers.front, layers, seat: seatS, horn: hornPx, hook: wp(O.hook), bit: { L: wp(O.bit[1]), R: wp(O.bit[0]) }, poll: wp(O.poll), nose: wp(O.nose), withers: wp(O.withers), croup: wp(O.croup), tail: wp(O.tail[0]), tailTip: wp(O.tail[O.tail.length - 1]), belly: O.belly.map(wp), feet, m, hint: G.hint ?? {}, reins: reinsFn, state: G };
}
export const measure = (st, t = 0) => { const h = horse({ ...st, black: 1 }, t); return h.m; };

function fogLobes(c, r, seed, k, fo) {   // four lobes round a cannon (fog tongues), 3 flat tones
  let s = ""; for (let j = 0; j < 4; j++) { const a = (j / 4) * TAU + hash(seed + j) * 1.2, cx = c[0] + Math.cos(a) * r * 0.55, cy = c[1] + Math.sin(a) * r * 0.55 * 0.8, rr = r * (0.55 + 0.2 * hash(seed + 9 + j)); s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rr)}" ry="${f(rr * 0.8)}" fill="${COL.fog[j % 3]}" opacity="${f(0.85)}"/>`; }
  return s + `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(r * 0.7)}" ry="${f(r * 0.6)}" fill="${COL.fog[1]}" opacity="0.9"/>`;
}

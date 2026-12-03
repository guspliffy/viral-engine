// Krampus legend: THE KRAMPUS (the real creature), code-drawn SVG, prefix KB. Spec: storyboards/series/legend/krampus/DESIGN-PEOPLE.md sections 0 + 6 (+ section 10 note 1).
// Target = Sol's sheets (krampus-sol-turnaround / -frame0 / -face-crouch). Producer rules kept: simple hands (palm + thumb + 3 short lobes, one hooked claw each),
// pinpoint eyes, tongue and fur locks hang straight, never glitchy. Deterministic: hash seeds + t only. Local units = cm, floor point = (0,0), up = -y on screen.
// Every arm / leg goes through limbs.mjs logArm, every head through logHead (armcheck / headcheck see them). Own file: nothing else is edited.
//
// USAGE   import * as KB from "./legend-krampus-beast.mjs";  KB.resetIds();         (once per svg)
//   const r = KB.krampus({ x: 540, y: 1700, k: 4, pose: "stoop", view: "3q" }, t);  r.svg = the figure   r.m = measurements in cm (see measure())
//   KB.measure(st, t) = the numbers without drawing.   KB.head(st, t) = the head alone (face sheets), same keys.   KB.POSES  KB.VIEWS
//   KB.chainLinks(pts, k, o) / KB.dripDrop(...) are not exported: the chain is drawn by krampus() (chain: 0 hides it).
// PLACEMENT  x, y = floor point px | k = px per cm (4) | view "front"(yaw 0) | "3q"(40, its RIGHT side near, faces screen-right) | "side"(90) | "back"(180)
//   | "3qL"(-40, left side near, faces screen-left) | "sideL"(-90) | yaw = any degrees (overrides view). +yaw turns it to screen-right, 0 faces us.
//   light "hall" (amber rim from lower right, default) | "moon" (moon rim #6fc6ea) | "snow" (moon from upper right + amber from the house side, left) | "none" (#40265a rim only)
//   key = [kx, ky] screen unit vector the rim comes from (overrides the light's default), e.g. [-0.9, 0.3] = from the left.
//   detail 1|0 (auto: 0 under 500 px tall: only silhouette, rim, eyes, tongue, ribs, chain, basket).
// STANCE (one body, `rear` fits the height, never the body):  pose = preset from POSES, any key you pass overrides it.
//   rear 0..1 (0 stalk slope 62 hump | 0.2 run | 0.5 hall stoop | 0.8 lane walk | 1 tallest) | stalk 0|1 (diagonal pairs when gait runs) | climb 0..1 | crouch 0..1
//   stairs { rise, run, rail } cm for climb (default k 3.5: rise 14.3, run 7.7, rail 34.9 above the landing; origin = landing edge, it faces +x, so view "sideL" to climb to screen-left)
//   gait null | phase 0..1 (walk 0.7 s a 60 cm step: hocks flex, arms hang; stalk/run: diagonal pairs) | stride cm (60 walk, 44 stalk) | lift { hl, hr, al, ar } cm | slide { hl, hr, al, ar } cm
// HEAD   headYaw -180..180 (+ = turns to ITS left; the neck swings the head out past the near shoulder) | headPitch deg added to 35 (70 when it faces us) | headTilt deg
//   headLevel 0..1 (eyes keep a straight line while the body bobs) | look -1..1 (eye dot slides in the pit) | eyeGlow 0..2 (1) | ear 0..1 (ears swing forward)
//   MOUTH jaw 0..1 (gape 12 at the tip) | speak 0..1 (only the front 6.5 of the lips move) + speakShape "open"|"o"|"wide"|"m" | smile 0..1 (rear corners draw back 4, lips part 1.2 along 26)
//   | snarl 0..1 | tongue 0..1.2 (30 long, hangs world-down, pendulum 0.9 s, <= 25 deg: swing 0..1 amplitude, default 0.3) | drip null | seconds into the drop cycle (auto from t) | nostril 0..1 (flare 1 -> 1.8)
//   breath 0..1 | steam 0..1 (1) | puffAge seconds (a puff of that age at the nostril for stills; default from t)
// PROPS collar 1|0 | collarOpen 0..1 (clasp plates part 14) | chain 1|0 | chainLen 320 | chainTo [x, z, y?] cm: the chain runs from the throat ring across the floor to that point (end ring there) |
//   chainVia (ring) => [[x,y,z]...] the chain path after the throat ring (cm, local; frame 0 lays it down the treads) | chainPts explicit full path | chainRing 0 hides the end ring | hl / hr = [x,y,z] wrist targets (cm, local) for a raised hand (shot 30); basket 1|0 | ice 1|0 (1)
// RIGS  hands: 14 x 13 palm, thumb, 3 lobes 7, hooked claw 11 each (handPose "hang" | "plant" | "rail" | "reach", per arm via handL / handR)
// Sizes: spec section 6 as written. Colours: spec "Colours". Origin: the floor point under the pelvis (climb: the landing edge). Hands never hold a prop in this lib (no in-hand proof needed).
import { hash, INK } from "./legend.mjs";
import { logArm, logHead } from "./limbs.mjs";

const D = Math.PI / 180, TAU = Math.PI * 2;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const F = (v) => Math.round(v * 100) / 100;
const pt = (p) => `${F(p[0])},${F(p[1])}`;
const dpoly = (pts, close = true) => "M" + pts.map(pt).join("L") + (close ? "Z" : "");
const hh = (i) => hash(i * 1.0);
const jit = (seed, a) => (hh(seed) * 2 - 1) * a;
const sm = (u) => u * u * (3 - 2 * u);
const v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: (a) => Math.hypot(a[0], a[1], a[2]) };
const nrm3 = (a) => { const l = v3.len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const n2 = (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const mixc = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };

export const COL = {
  fur: "#2b1838", furS: "#1f1029", lock: "#40265a", skin: "#9a8fc2", skinS: "#6f649c", crack: "#463a6c", ribGap: "#35204a", knob: "#b9b0da", earIn: "#a88cb8", nose: "#3a2a4a",
  gums: "#b0203a", mouth: "#5a0f22", teeth: "#f4e8c4", tongue: "#d6263a", tongueS: "#9c1630", stripe: "#f06a6a", eye: "#ffd83a", horn: "#4a3558", hornS: "#2a1a36", hornHi: "#6e5a86",
  hoof: "#1c1026", collar: "#a85c38", collarS: "#7c4658", starL: "#7a3a1e", starS: "#e5822c", clasp: "#c06e30", chain: "#d47a2c", chainS: "#9a4c22", chainHi: "#f0a44e", rust: "#6e3018",
  basket: "#9a7486", basketS: "#6a4a60", gap: "#3a2440", strap: "#7a4634", ice: "#eef6ff", iceS: "#a8c8f0", bell: "#e0872c", bellS: "#a3541f", mitten: "#d8263c", mittenS: "#a01830",
  cuff: "#f7e9b6", cuffS: "#e0c98a", steam: "#a39cd8", moon: "#6fc6ea", lamp: "#f2a030",
};
const C = COL;
let UID = 0;
export function resetIds() { UID = 0; }

// ---------------------------------------------------------------- stances (spec section 6 table), sagittal numbers in cm
// mk: hip = pelvis height, th = trunk angle (deg up, trunk 80 long), crown = skull top h, nd = nape ahead of the shoulder, rim = basket rim over the hump,
// hock = hock height over its floor, hz = hip half spread, fz = foot half spread, wx/wy/wz = wrist ahead of the shoulder / height / half spread, pole = elbow pole (x, y, out)
function mk(o) {
  const px = o.px ?? 0, th = o.th * D, sx = px + 80 * Math.cos(th);
  return { px, hip: o.hip, th: o.th, crown: o.crown, nd: o.nd, rim: o.rim, hock: o.hock, hz: o.hz, sz: o.sz ?? 28, pole: o.pole, kp: o.kp ?? [1, 0.2, 0.35],
    fL: o.fL ?? [px + o.hfx, 0, o.fz], fR: o.fR ?? [px + o.hfx, 0, -o.fz], hL: o.hL ?? [sx + o.wx, o.wy, o.wz], hR: o.hR ?? [sx + o.wx - (o.stag ?? 10), o.wy, -o.wz], pitch: o.pitch ?? 0 };
}
const POLE_UP = [-0.5, 1, 0.6], POLE_HANG = [-0.7, 0.1, 0.9];
const ANCH = [
  [0, mk({ hip: 38, th: 7.2, crown: 42, nd: 24, rim: 20, hock: 18, hfx: 24, hz: 14, fz: 15, wx: 56, wy: 8, wz: 24, pole: POLE_UP })],
  [0.2, mk({ hip: 70, th: 7.9, crown: 75, nd: 24, rim: 14, hock: 30, hfx: 12, hz: 14, fz: 15, wx: 50, wy: 24, wz: 24, pole: POLE_UP })],
  [0.5, mk({ hip: 103, th: 51.3, crown: 158, nd: 25, rim: 9, hock: 38, hfx: 16.4, hz: 14, fz: 21.5, wx: 14, wy: 40, wz: 28, pole: POLE_HANG })],
  [0.8, mk({ hip: 120, th: 80, crown: 190, nd: 24, rim: 12, hock: 38, hfx: 8, hz: 14, fz: 21.5, wx: 12, wy: 40, wz: 28, pole: POLE_HANG })],
  [1, mk({ hip: 124, th: 86, crown: 198, nd: 24, rim: 12, hock: 40, hfx: 8, hz: 14, fz: 21.5, wx: 12, wy: 40, wz: 28, pole: POLE_HANG })],
];
function mixK(a, b, u) {
  if (typeof a === "number") return lerp(a, b, u);
  if (Array.isArray(a)) return a.map((v, i) => mixK(v, b[i], u));
  const o = {}; for (const k of Object.keys(a)) o[k] = mixK(a[k], b[k], u); return o;
}
function rearKey(r) {
  r = cl(r); for (let i = 0; i < ANCH.length - 1; i++) if (r <= ANCH[i + 1][0]) return mixK(ANCH[i][1], ANCH[i + 1][1], (r - ANCH[i][0]) / (ANCH[i + 1][0] - ANCH[i][0]));
  return ANCH[ANCH.length - 1][1];
}
function climbKey(s) {
  const { rise, run, rail } = s;
  return mk({ px: -46, hip: 5, th: 55, crown: 62, nd: 24, rim: 18, hock: 22, hz: 14, fz: 16, pole: [-0.3, 0.4, 0.9], fL: [-3 * run + 3, -3 * rise, 16], fR: [-5 * run + 3, -5 * rise, -16],
    hL: [-2 * run, rail - 2 * rise + 5, 26], hR: [-4 * run, rail - 4 * rise + 5, 18] });
}
const CROUCH = mk({ px: 0, hip: 45, th: 77, crown: 118, nd: 22, rim: 28, hock: 28, hz: 47, fz: 75, hfx: 22, pole: [0, 0.7, 1], kp: [0.3, 0.8, 1], wx: 34, wy: 38, wz: 27.5 });

export const POSES = {
  stalk: { rear: 0, stalk: 1 }, run: { rear: 0.2 }, stoop: { rear: 0.5 }, lane: { rear: 0.8 }, tall: { rear: 1 }, climb: { climb: 1 }, crouch: { crouch: 1 },
};
export const VIEWS = { front: 0, "3q": 40, side: 90, back: 180, "3qL": -40, sideL: -90, "3qB": 140, "3qBL": -140 };

// two-bone IK in 3D: elbow of A -> T with segment lengths a, b, bending toward `pole`
function ik2(A, T, a, b, pole) {
  const d = v3.sub(T, A), L = v3.len(d) || 1e-6, Lc = cl(L, Math.abs(a - b) + 0.5, (a + b) * 0.998), dir = v3.mul(d, 1 / L);
  const x = (a * a - b * b + Lc * Lc) / (2 * Lc), h = Math.sqrt(Math.max(0, a * a - x * x));
  let p = v3.sub(pole, v3.mul(dir, v3.dot(pole, dir))); if (v3.len(p) < 1e-6) p = [0, 0, 1]; p = nrm3(p);
  return { E: v3.add(v3.add(A, v3.mul(dir, x)), v3.mul(p, h)), T: v3.add(A, v3.mul(dir, Lc)), reach: L > (a + b) };
}

// ---------------------------------------------------------------- head model (head-local: x forward to the nose, y up, z its left; nape at the origin)
const SK = [[0, 7.5, 7.5, 7.5], [8, 9.5, 9, 8.6], [16, 10, 9, 9], [22, 8.2, 6.4, 7.4], [29, 6, 4.8, 6.4], [35, 4.4, 3.6, 5.9], [40, 3.2, 2.6, 5.5]];   // bone: 40 long, 19 brow to jaw, 18 wide at the brow, 11 at the nose
const FR = [[-3, 9, 9, 9], [5, 12, 12.5, 11], [12, 12.5, 12, 12], [19, 10.8, 9.8, 10.5], [23, 9.8, 3.2, 8.8], [27, 7.8, 1.2, 7.6]];                                                              // cranium + cheek fur
const MZ = [[15, 9.6, 8.6, 8.8], [22, 8.2, 6.4, 7.4], [29, 6, 4.8, 6.4], [35, 4.4, 3.6, 5.9], [40, 3.2, 2.6, 5.5]];
const ringH = (r, n = 22, fy = (y, x) => y) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); return [r[0], fy(c >= 0 ? r[1] * c : r[2] * c, r[0]), r[3] * s]; });
const lipY = (x) => -0.4 - (40 - x) * 0.115;
function hornPts(side, n = 18) {
  const L = 85, ds = L / n; let p = [11, 8.5, side * 3]; const o = [p];
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, th = (3 + 100 * Math.pow(u, 1.7)) * D, ph = (4 + 22 * Math.pow(u, 3)) * D; p = [p[0] - Math.sin(th) * Math.cos(ph) * ds, p[1] + Math.cos(th) * Math.cos(ph) * ds, p[2] + side * Math.sin(ph) * ds]; o.push(p); }
  return o;
}
const HORN = { 1: hornPts(1), "-1": hornPts(-1) };

// ---------------------------------------------------------------- solve the pose: every joint in body space (X forward, Y up, Z its left), floor y = stairs / 0
function solve(st, t) {
  const stairs = { rise: 14.3, run: 7.7, rail: 34.9, ...(st.stairs || {}) };
  let K = rearKey(st.rear ?? 0.5);
  if (st.climb) K = mixK(K, climbKey(stairs), cl(st.climb));
  if (st.crouch) K = mixK(K, CROUCH, cl(st.crouch));
  if (st.hl) K = { ...K, hL: st.hl }; if (st.hr) K = { ...K, hR: st.hr };
  const g = st.gait, walk = (st.rear ?? 0.5) >= 0.6, stride = st.stride ?? (walk ? 60 : 44), lift = st.lift || {}, slide = st.slide || {};
  const gaitFoot = (ph) => { const p = ((ph % 1) + 1) % 1, sw = 0.4; if (p < 1 - sw) return { dx: stride / 2 * (1 - 2 * p / (1 - sw)), up: 0 }; const s = (p - (1 - sw)) / sw; return { dx: -stride / 2 + stride * sm(s), up: (walk ? 11 : 9) * Math.sin(Math.PI * s) }; };
  const off = { hl: { dx: 0, up: 0 }, hr: { dx: 0, up: 0 }, al: { dx: 0, up: 0 }, ar: { dx: 0, up: 0 } };
  if (g != null) {
    off.hl = gaitFoot(g); off.hr = gaitFoot(g + 0.5);
    if (!walk) { off.ar = gaitFoot(g); off.al = gaitFoot(g + 0.5); }   // diagonal pairs: left hind with right hand
  }
  for (const k of Object.keys(off)) { off[k].up += lift[k] || 0; off[k].dx += slide[k] || 0; }
  const bob = g != null ? 1.6 * Math.sin(g * TAU * 2) * (walk ? 1 : 1.4) : 0;
  const th = K.th * D, P = [K.px, K.hip + bob, 0], S = [K.px + 80 * Math.cos(th), K.hip + bob + 80 * Math.sin(th), 0];
  const Nn = [-Math.sin(th), Math.cos(th), 0];
  const mkLeg = (side, fl, o) => {
    const hip = [K.px, K.hip + bob - 6, side * K.hz], fx = fl[0] + o.dx, fy0 = fl[1], fet = [fx, fy0 + 9 + o.up, fl[2]];
    const hy = fy0 + K.hock + 0.7 * o.up, dy = hy - fet[1], dx = Math.sqrt(Math.max(0, 34 * 34 - dy * dy)), hock = [fx - dx, hy, fl[2]];
    const kn = ik2(hip, hock, 42, 48, [K.kp[0], K.kp[1], side * K.kp[2]]);
    return { side, hip, knee: kn.E, hock: kn.T, fet, floor: [fx, fy0 + o.up, fl[2]], lift: o.up };
  };
  const legs = [mkLeg(1, K.fL, off.hl), mkLeg(-1, K.fR, off.hr)];
  const mkArm = (side, h, o) => {
    const sh = [S[0], S[1] - 2, side * K.sz], T = [h[0] + o.dx, h[1] + o.up, h[2]], r = ik2(sh, T, 54, 50, [K.pole[0], K.pole[1], side * K.pole[2]]);
    return { side, sh, el: r.E, wr: r.T, reach: r.reach };
  };
  const arms = [mkArm(1, K.hL, off.al), mkArm(-1, K.hR, off.ar)];
  // head: nape = neck base + path; the neck swings the head out past the near shoulder when it turns
  const hy = st.headYaw ?? 0, u = Math.abs(hy) / 180, sg = hy < 0 ? -1 : 1, NB = [S[0] + 6, S[1] + 2, 0];
  const v0 = [K.nd - 6, -4, 0];
  const pitchBase = 35 + (st.headPitch ?? 0) + K.pitch;
  const tilt = (st.headTilt ?? 0) * D;
  const viewYaw = st.yawV ?? 90, pitchDeg = pitchBase + 35 * Math.pow(Math.max(0, Math.cos(viewYaw * D)), 2) * (st.autoPitch ?? 1), pitch = pitchDeg * D;
  const rotH = (q, yawH = hy * D, pit = pitch) => { let [x, y, z] = q; const cr = Math.cos(tilt), sr = Math.sin(tilt); [y, z] = [y * cr - z * sr, y * sr + z * cr]; const cp = Math.cos(pit), sp = Math.sin(pit); [x, y] = [x * cp + y * sp, -x * sp + y * cp]; const cy = Math.cos(yawH), sy = Math.sin(yawH); [x, z] = [x * cy - z * sy, x * sy + z * cy]; return [x, y, z]; };
  // crown solve (neutral yaw): the nape drops or lifts so the skull top is at `crown`
  let top = -1e9; for (const r of SK.slice(0, 4)) for (const q of ringH(r, 16)) top = Math.max(top, rotH(q, 0)[1]);
  const napeY = K.crown - top - (st.headLevel ? bob * st.headLevel : 0) + (st.headLift ?? 0);
  const v = [v0[0] * Math.cos(Math.PI * u) - 6 * Math.sin(Math.PI * u), 0, sg * 52 * Math.pow(Math.sin(Math.PI * u / 2), 1.2)];
  const nape = [NB[0] + v[0], napeY, v[2]];
  if (st.headTop !== undefined) nape[1] = st.headTop;
  return { K, P, S, th, Nn, legs, arms, NB, nape, rotH, pitchDeg, bob, stairs, hy };
}

// ---------------------------------------------------------------- 2D drawing helpers (screen cm)
function hull2(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const cen2 = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
function edgeSamples(poly, spacing, seed) {
  const c = cen2(poly), out = []; let carry = 0, idx = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue;
    let nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; if (nx * ((a[0] + b[0]) / 2 - c[0]) + ny * ((a[1] + b[1]) / 2 - c[1]) < 0) { nx = -nx; ny = -ny; }
    let s = carry; while (s < L) { const sp = spacing * (0.8 + 0.4 * hh(seed + idx * 3.7)); out.push({ p: [a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L], n: [nx, ny], i: idx++ }); s += sp; }
    carry = s - L;
  }
  return out;
}
// a curved tapering blade: root centre b, unit dir, length, root width, bend (cm sideways)
function bladeD(b, dir, len, w, bend) {
  const pr = [-dir[1], dir[0]], r1 = [b[0] + pr[0] * w / 2, b[1] + pr[1] * w / 2], r2 = [b[0] - pr[0] * w / 2, b[1] - pr[1] * w / 2];
  const tip = [b[0] + dir[0] * len + pr[0] * bend, b[1] + dir[1] * len + pr[1] * bend];
  const c1 = [b[0] + dir[0] * len * 0.55 + pr[0] * (w * 0.5 + bend * 0.45), b[1] + dir[1] * len * 0.55 + pr[1] * (w * 0.5 + bend * 0.45)], c2 = [b[0] + dir[0] * len * 0.55 + pr[0] * (-w * 0.5 + bend * 0.45), b[1] + dir[1] * len * 0.55 + pr[1] * (-w * 0.5 + bend * 0.45)];
  return { d: `M${pt(r1)}Q${pt(c1)} ${pt(tip)}Q${pt(c2)} ${pt(r2)}Z`, tip, b, dir };
}
// a tube along screen points with widths: ink pass + fill pass + shade on the side away from the key + rim segments on the key side
function tubeSvg(pts, ws, fill, shade, lw, R, o = {}) {
  const L = [], Rr = [];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = n2([b[0] - a[0], b[1] - a[1]]), nx = -d[1], ny = d[0]; L.push([p[0] + nx * ws[i] / 2, p[1] + ny * ws[i] / 2]); Rr.push([p[0] - nx * ws[i] / 2, p[1] - ny * ws[i] / 2]); });
  const body = dpoly(L.concat(Rr.slice().reverse())), caps = pts.map((p, i) => `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${F(ws[i] / 2)}"`);
  let s = `<g stroke-linejoin="round"><path d="${body}" fill="${INK}" stroke="${INK}" stroke-width="${F(2 * lw)}"/>${caps.map((c) => c + ` fill="${INK}" stroke="${INK}" stroke-width="${F(2 * lw)}"/>`).join("")}`;
  s += `<path d="${body}" fill="${fill}"/>${caps.map((c) => c + ` fill="${fill}"/>`).join("")}`;
  if (shade) { const kx = R.key[0], ky = R.key[1], sideL = (n2([pts[pts.length - 1][0] - pts[0][0], pts[pts.length - 1][1] - pts[0][1]]).reverse(), 0); const d0 = n2([pts[pts.length - 1][0] - pts[0][0], pts[pts.length - 1][1] - pts[0][1]]), leftN = [-d0[1], d0[0]], useL = leftN[0] * kx + leftN[1] * ky < 0;   // shade the side away from the key
    const E = useL ? L : Rr, M = pts.map((p, i) => [lerp(p[0], E[i][0], 0.1), lerp(p[1], E[i][1], 0.1)]); s += `<path d="${dpoly(E.concat(M.slice().reverse()))}" fill="${shade}" opacity="0.8"/>`; }
  if (R.rims.length && !o.noRim) for (const E of [L, Rr]) for (let i = 0; i < E.length - 1; i++) { const d = [E[i + 1][0] - E[i][0], E[i + 1][1] - E[i][1]], l = Math.hypot(d[0], d[1]) || 1, nx = E === L ? -d[1] / l : d[1] / l, ny = E === L ? d[0] / l : -d[0] / l, rc = R.rim(nx, ny); if (rc) s += `<path d="M${pt(E[i])}L${pt(E[i + 1])}" stroke="${rc}" stroke-width="${F(R.rw)}" stroke-linecap="round" fill="none"/>`; }
  return s + "</g>";
}

// the simple hand: palm 14 x 13, thumb, 3 lobes 7 long, each with ONE hooked claw 11. Drawn at the wrist `w`, fingers along screen angle `ang` (rad).
function handSvg(w, ang, o, R, lw) {
  const { curl = 0.2, hookTo, tag = 0 } = o, ca = Math.cos(ang), sa = Math.sin(ang);
  const pref = hookTo ?? [R.fwd * 0.6, 1], hs = (-sa * pref[0] + ca * pref[1]) >= 0 ? 1 : -1;
  const X = (x, y) => [w[0] + x * ca - y * sa, w[1] + x * sa + y * ca];
  const ink = [], fill = [], claws = [];
  const palm = [[-3, -2.5], [0, -6.5], [8, -6.8], [14, -6.2], [14.8, 0], [14, 6.2], [8, 6.8], [0, 6.5], [-3, 2.5]].map(([x, y]) => X(x, y));
  ink.push(dpoly(palm)); fill.push(dpoly(palm));
  // thumb on the hs side
  const th = [[4, 5.5 * hs], [9, 9.5 * hs], [12, 12.5 * hs], [14.5, 12.8 * hs], [14.5, 10 * hs], [12, 5.8 * hs]].map(([x, y]) => X(x, y)); ink.push(dpoly(th)); fill.push(dpoly(th));
  claws.push({ x: 14, y: 12.2 * hs, a: 70 * hs * D * 0 + (hs > 0 ? 1.0 : -1.0) * 1.05 + (hs > 0 ? 0 : 0), len: 9, base: 0 });
  // three lobes 7 long, curling toward the hook side by `curl`
  [-4.2, 0, 4.2].forEach((yy, i) => {
    const cu = curl * (0.8 + 0.2 * i) * 0.9 * hs, x0 = 14, y0 = yy, L = 7;
    const pts = [[x0, y0], [x0 + L * Math.cos(cu * 0.5) * 0.5, y0 + L * Math.sin(cu * 0.5) * 0.5], [x0 + L * Math.cos(cu * 0.7), y0 + L * Math.sin(cu * 0.7)]];
    const wd = 4.2, poly2 = []; for (let j = 0; j < pts.length; j++) { poly2.push(X(pts[j][0], pts[j][1] - wd / 2)); } for (let j = pts.length - 1; j >= 0; j--) poly2.push(X(pts[j][0], pts[j][1] + wd / 2));
    const cap = X(pts[2][0] + 0.4, pts[2][1]); ink.push(dpoly(poly2)); fill.push(dpoly(poly2)); ink.push(`CIRC${pt(cap)}`); fill.push(`CIRC${pt(cap)}`);
    claws.push({ x: pts[2][0], y: pts[2][1], a: cu * 0.7 + (hs > 0 ? 0.0 : 0.0), len: 11, base: 1, hs });
  });
  let s = `<g stroke-linejoin="round">`;
  const prim = (d, col, wd) => d.startsWith("CIRC") ? `<circle cx="${d.slice(4).split(",")[0]}" cy="${d.slice(4).split(",")[1]}" r="2.1" fill="${col}"${wd ? ` stroke="${col}" stroke-width="${wd}"` : ""}/>` : `<path d="${d}" fill="${col}"${wd ? ` stroke="${col}" stroke-width="${wd}"` : ""}/>`;
  s += ink.map((d) => prim(d, INK, F(2 * lw))).join("") + fill.map((d) => prim(d, C.skin, 0)).join("");
  // shade strip under the palm
  s += `<path d="${dpoly([X(0, hs * 5.8), X(14, hs * 5.4), X(14, hs * 6.2), X(0, hs * 6.5)])}" fill="${C.skinS}"/>`;
  // claws: a hooked taper (arc turning toward the hook side)
  for (const c of claws) {
    const hookSide = c.hs ?? hs, pts = [], N = 7; let ang0 = c.base ? c.a : c.a, px = c.x, py = c.y, a = ang0; const ds = c.len / N;
    for (let j = 0; j <= N; j++) { pts.push([px, py]); a += hookSide * (0.02 + 0.5 * Math.pow(j / N, 2.2)); px += Math.cos(a) * ds; py += Math.sin(a) * ds; }
    const Lp = [], Rp = []; pts.forEach((p, j) => { const q = pts[Math.min(N, j + 1)], pq = pts[Math.max(0, j - 1)], dd = n2([q[0] - pq[0], q[1] - pq[1]]), wd = 2.4 * (1 - j / (N + 0.6)); Lp.push(X(p[0] - dd[1] * wd / 2, p[1] + dd[0] * wd / 2)); Rp.push(X(p[0] + dd[1] * wd / 2, p[1] - dd[0] * wd / 2)); });
    const d = dpoly(Lp.concat(Rp.reverse())); s += `<path d="${d}" fill="${C.hoof}" stroke="${INK}" stroke-width="${F(lw)}"/>`;
    if (R.rim && R.rims.length) { const m = Lp[Math.floor(N * 0.6)], tp = Lp[N], rc = R.rim(tp[0] - m[0], tp[1] - m[1]); if (rc) s += `<path d="M${pt(m)}L${pt(tp)}" stroke="${rc}" stroke-width="${F(R.rw * 0.8)}" fill="none"/>`; }
  }
  return s + "</g>";
}

// chain: links along a screen polyline, 11 x 7 of 2 thick, flat oval / edge-on bar in turn; end ring 16 across
function chainSvg(pts, lw, detail, endRing = true) {
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = cum[cum.length - 1]; let s = "", j = 1; const sp = 8.2;
  const at = (d) => { while (j < pts.length - 1 && cum[j] < d) j++; const a = pts[j - 1], b = pts[j], u = (d - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1]); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0]) / D]; };
  for (let i = 0, d = 4; d <= tot - (endRing ? 8 : 0); i++, d += sp) {
    const [x, y, a] = at(d); j = Math.max(1, j - 1);
    s += `<g transform="translate(${F(x)},${F(y)}) rotate(${F(a)})">`;
    if (i % 2 === 0) { s += `<ellipse rx="5.5" ry="3.5" fill="none" stroke="${INK}" stroke-width="${F(2 + 2 * lw)}"/><ellipse rx="5.5" ry="3.5" fill="none" stroke="${C.chain}" stroke-width="2"/>`; if (detail) s += `<path d="M-3.6,-2.4 Q0,-3.9 3.6,-2.4" fill="none" stroke="${C.chainHi}" stroke-width="0.8" stroke-linecap="round"/><path d="M-4,2.2 Q0,3.9 4,2.2" fill="none" stroke="${C.chainS}" stroke-width="0.9"/>`; }
    else s += `<rect x="-5.5" y="-1.2" width="11" height="2.4" rx="1.2" fill="${C.chain}" stroke="${INK}" stroke-width="${F(lw)}"/>` + (detail ? `<path d="M-4,-0.5 L4,-0.5" stroke="${C.chainHi}" stroke-width="0.5"/>` : "");
    if (detail) for (let q = 0; q < 1 + (hh(i * 5 + 1) > 0.5 ? 1 : 0); q++) s += `<circle cx="${F(jit(i * 7 + q, 3.5))}" cy="${F(jit(i * 3 + q + 5, 1.6))}" r="0.45" fill="${C.rust}"/>`;
    s += `</g>`;
  }
  if (endRing) { const e = pts[pts.length - 1]; s += `<circle cx="${F(e[0])}" cy="${F(e[1])}" r="7" fill="none" stroke="${INK}" stroke-width="${F(2.6 + 2 * lw)}"/><circle cx="${F(e[0])}" cy="${F(e[1])}" r="7" fill="none" stroke="${C.chain}" stroke-width="2.6"/>` + (detail ? `<path d="M${F(e[0] - 5)},${F(e[1] - 4)} A7,7 0 0 1 ${F(e[0] + 4)},${F(e[1] - 5)}" fill="none" stroke="${C.chainHi}" stroke-width="0.9"/>` : ""); }
  return s;
}

// ---------------------------------------------------------------- the creature
function build(st0, t, headOnly) {
  const pose = POSES[st0.pose] || {}, vw = st0.yaw ?? VIEWS[st0.view ?? "3q"] ?? 40;
  const st = { ...pose, ...st0, yawV: vw };
  const k = st.k ?? 4, X0 = st.x ?? 540, Y0 = st.y ?? 1700, Js = solve(st, t), { K, P, S, th, Nn, legs, arms, NB, nape, rotH } = Js;
  const sy = Math.sin(vw * D), cy = Math.cos(vw * D);
  const pr = (p) => [p[0] * sy + p[2] * cy, -p[1], p[0] * cy - p[2] * sy];   // screen cm + depth
  const dep = (p) => p[0] * cy - p[2] * sy;
  const hpt = (q) => v3.add(nape, rotH(q));                                    // head-local -> body
  const hs = (q) => pr(hpt(q)), hd = (q) => dep(hpt(q));
  const lw = Math.max(0.3, 2.1 / k), detail = st.detail ?? (headOnly ? 1 : ((K.crown + 60) * k >= 500 ? 1 : 0));
  // light
  const light = st.light ?? "hall"; let rims;
  if (light === "moon") rims = [{ c: C.moon, k: st.key || [0.6, -0.8] }];
  else if (light === "snow") rims = [{ c: C.moon, k: st.key || [0.5, -0.8] }, { c: C.lamp, k: st.key2 || [-0.95, 0.3] }];
  else if (light === "none") rims = [{ c: C.lock, k: st.key || [0.6, 0.8] }];
  else rims = [{ c: C.lamp, k: st.key || [0.6, 0.8] }];
  rims = rims.map((r) => ({ c: r.c, k: n2(r.k) }));
  const R = { rims, rw: cl((light === "moon" || light === "snow" ? 3.4 : 4) / k, 0.45, light === "moon" || light === "snow" ? 1.3 : 1.5), key: rims[0].k, fwd: Math.sign(sy) || 1, rim: (nx, ny) => { const nn = n2([nx, ny]); for (const r of rims) if (nn[0] * r.k[0] + nn[1] * r.k[1] > 0.55) return r.c; return null; } };
  const hd0 = Math.hypot(0, 0);
  const out = [], T = t;
  const giveLog = (arr) => arr;
  // ---------- the head (drawn into a string; also used alone)
  const headSvg = () => {
    let s = "";
    const jawA = cl(st.jaw ?? 0), spk = cl(st.speak ?? 0), smi = cl(st.smile ?? 0), snr = cl(st.snarl ?? 0), shape = st.speakShape ?? "open";
    const gapAt = (x) => {
      let g = jawA * 12 * cl((x - 14) / 26);
      g = Math.max(g, smi * 1.2 * cl((x - 12) / 6));
      const spW = shape === "m" ? 0.12 : shape === "o" ? 1.5 : shape === "wide" ? 1.1 : 1.7;
      g = Math.max(g, spk * spW * cl((x - 33.5) / 2.5));
      return g;
    };
    const liftAt = (x) => snr * 1.6 * cl((x - 18) / 10);
    const xBack = 14 - 4 * smi;                                       // smile: the rear corners draw BACK 4 toward the ears
    const lipX = Array.from({ length: 14 }, (_, i) => lerp(xBack, 40, i / 13));
    const hwAt = (x, y) => { let a = SK[0], b = SK[1]; for (let i = 0; i < SK.length - 1; i++) if (x <= SK[i + 1][0]) { a = SK[i]; b = SK[i + 1]; break; } const u = cl((x - a[0]) / (b[0] - a[0] || 1)), hw = lerp(a[3], b[3], u), ru = lerp(a[1], b[1], u), rd = lerp(a[2], b[2], u), r = y >= 0 ? ru : rd; return hw * Math.sqrt(Math.max(0, 1 - (y / r) * (y / r))); };
    const side = (sg) => lipX.map((x) => { const yU = lipY(x) + liftAt(x), yL = lipY(x) - gapAt(x); return { x, U: [x, yU, sg * hwAt(x, yU)], Lw: [x, yL, sg * hwAt(x, yL)] }; });
    const lipsL = side(1), lipsR = side(-1);
    const upperPts = [], lowerPts = [];
    for (const r of MZ) { for (const q of ringH(r, 24)) { const yl = lipY(q[0]) + liftAt(q[0]); upperPts.push(hs([q[0], Math.max(q[1], yl), q[2]])); const yl2 = lipY(q[0]) - gapAt(q[0]); lowerPts.push(hs([q[0], Math.min(q[1] - gapAt(q[0]), yl2), q[2]])); } }
    const nearL = hd([20, 0, 8]) > hd([20, 0, -8]);
    // fur hull (cranium + cheek)
    const furPts = []; for (const r of FR) for (const q of ringH(r, 22)) furPts.push(hs(q));
    const furH = hull2(furPts), upH = hull2(upperPts), loH = hull2(lowerPts);
    const hornParts = {}, earParts = {};
    // horns + ears: far ones first
    const hornSvg = (sg) => {
      const hr = HORN[sg][0], hroot = hpt(hr), pts = HORN[sg].map((q) => pr(v3.add(hroot, rotH(v3.sub(q, hr), Js.hy * D, 0)))), ws = pts.map((_, i) => 9 * Math.pow(1 - i / (pts.length - 1), 0.9) + 1.4);
      let g = tubeSvg(pts, ws, C.horn, C.hornS, lw, R);
      // ridge rings on the front edge: 15
      const fdir = [R.fwd, -0.6]; let rr = "";
      for (let i = 0; i < 15; i++) { const u = 0.06 + 0.88 * i / 14, f = u * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(f)), q = lerp(0, 1, f - j), p = [lerp(pts[j][0], pts[j + 1][0], q), lerp(pts[j][1], pts[j + 1][1], q)], d = n2([pts[j + 1][0] - pts[j][0], pts[j + 1][1] - pts[j][1]]); let nx = -d[1], ny = d[0]; if (nx * fdir[0] + ny * fdir[1] < 0) { nx = -nx; ny = -ny; } const w = (ws[j] + ws[j + 1]) / 2;
        rr += `<path d="M${pt([p[0] + nx * w * 0.5, p[1] + ny * w * 0.5])}L${pt([p[0] - nx * w * 0.35, p[1] - ny * w * 0.35])}" stroke="${C.hornHi}" stroke-width="0.8" stroke-linecap="round" fill="none"/>`;
        if ((st.ice ?? 1) && i % 3 === 1) rr += `<circle cx="${F(p[0] + nx * w * 0.5)}" cy="${F(p[1] + ny * w * 0.5)}" r="${F(0.9)}" fill="${C.ice}"/>`; }
      return g + (detail ? rr : "");
    };
    const earSvg = (sg) => {
      const ef = cl(st.ear ?? 0), dl = nrm3([lerp(-0.25, 0.9, ef), lerp(0.08, 0.2, ef), sg * lerp(1, 0.5, ef)]), B = [9, 6.8, sg * 6.5], w = [0, 1, 0];
      const q = (a, b) => hs(v3.add(v3.add(B, v3.mul(dl, a)), v3.mul(w, b)));
      const outer = [q(0, 4.2), q(8, 4.6), q(15, 2.4), q(22, 0), q(14, -2.6), q(7, -3.9), q(0, -3.4)], inner = [q(1.5, 2.6), q(8, 2.8), q(15, 1.2), q(18.5, 0), q(13, -1.2), q(7, -2.2), q(1.5, -2)];
      return `<path d="${dpoly(outer)}" fill="${C.skin}" stroke="${INK}" stroke-width="${F(lw)}" stroke-linejoin="round"/><path d="${dpoly(inner)}" fill="${C.earIn}"/>` + (R.rims.length ? "" : "");
    };
    const order = [1, -1].sort((a, b) => hd([9, 7, a * 6.5]) - hd([9, 7, b * 6.5]));   // far first
    for (const sg of order) if (hd([11, 8.5, sg * 3]) <= hd([11, 8.5, -sg * 3])) s += hornSvg(sg) + earSvg(sg);
    // muzzle (skin) vs cranium fur: farther one first
    const muzFirst = hd([28, 0, 0]) <= hd([8, 0, 0]) + 0.6;
    const muzzle = () => {
      let m = "";
      m += `<path d="${dpoly(loH)}" fill="${C.skin}" stroke="${INK}" stroke-width="${F(lw)}" stroke-linejoin="round"/>`;
      // cavity: the gap between the lip curves, both sides
      const maxGap = Math.max(...lipX.map((x) => gapAt(x) + liftAt(x)));
      if (maxGap > 0.12) {
        const cav = hull2([].concat(...[lipsL, lipsR].map((ls) => ls.map((l) => hs(l.U)).concat(ls.map((l) => hs(l.Lw))))));
        m += `<path d="${dpoly(cav)}" fill="${C.mouth}"/>`;
        // gums line and teeth: upper 16 / lower 14 per side, uneven (hash)
        const tooth = (sg, up, i, N) => { const u = (i + 0.5) / N, x = lerp(xBack + 2, 39, u), yU = lipY(x) + liftAt(x), yL = lipY(x) - gapAt(x), gap = yU - yL; if (gap < 0.25) return ""; const len = (2 + hh(i * 7 + (up ? 1 : 50) + sg * 3) * 1) * (up ? 1 : 0.85), by = up ? yU : yL, base = [x, by, sg * hwAt(x, by)], tip = up ? [x + 0.25, by - Math.min(len, gap * 0.95 + (snr > 0 ? 1.6 : 0.2)), base[2]] : [x + 0.2, by + Math.min(len, gap * 0.95), base[2]], a = hs(v3.add(base, [-0.42, 0, 0])), b = hs(v3.add(base, [0.42, 0, 0])), c = hs(tip); return `<path d="${dpoly([a, c, b])}" fill="${C.teeth}"/>`; };
        for (const sg of [nearL ? -1 : 1, nearL ? 1 : -1]) { for (let i = 0; i < 16; i++) m += tooth(sg, true, i, 16); for (let i = 0; i < 14; i++) m += tooth(sg, false, i, 14); }
      }
      return m;
    };
    const tongueSvg = () => {
      const tl = 30 * (st.tongue ?? 1); if (tl < 1) return "";
      const root = hs([37.5, lipY(37.5) - 0.2 - gapAt(37.5) * 0.5, 0]), amp = (st.tongueSwing ?? 0.3) * 25 * D, ang = amp * Math.sin(TAU * T / 0.9), dir = [Math.sin(ang), Math.cos(ang)], pn = [-dir[1], dir[0]];
      const tip = [root[0] + dir[0] * tl, root[1] + dir[1] * tl], p = (u, w) => [root[0] + dir[0] * tl * u + pn[0] * w, root[1] + dir[1] * tl * u + pn[1] * w];
      const body = [p(0, 2.25), p(0.35, 2.15), p(0.75, 1.1), tip, p(0.75, -1.1), p(0.35, -2.15), p(0, -2.25)];
      let g = `<path d="${dpoly(body)}" fill="${C.tongue}" stroke="${INK}" stroke-width="${F(lw)}" stroke-linejoin="round"/>`;
      g += `<path d="${dpoly([p(0, -0.3), p(0.7, -0.15), p(0.7, -1.1), p(0, -2.1)].map((q) => q))}" fill="${C.tongueS}" opacity="0.8"/><path d="M${pt(p(0.04, 0.2))}L${pt(p(0.86, 0.04))}" stroke="${C.stripe}" stroke-width="0.9" stroke-linecap="round"/>`;
      // the drip: grows to 1.4 in 1.6 s, then falls
      const dripT = st.drip === undefined ? ((T + 0.9) % 2.6) : st.drip;
      if (dripT !== null && dripT >= 0) { const grow = cl(dripT / 1.6), r = 1.4 * Math.pow(grow, 0.6), fall = Math.max(0, dripT - 1.6), dy = 150 * fall * fall; g += `<ellipse cx="${F(tip[0] + dir[0] * dy)}" cy="${F(tip[1] + 1.2 * grow + dir[1] * dy + (dy > 0 ? r * 0.8 : 0))}" rx="${F(r * 0.8)}" ry="${F(r * 1.15)}" fill="${C.tongue}" stroke="${INK}" stroke-width="${F(lw * 0.7)}"/>`; }
      return g;
    };
    const furHead = () => {
      let f = "";
      const sam = edgeSamples(furH, 4.6, 700), back = n2(R.fwd > 0 ? [-1, 0.4] : [1, 0.4]);
      const bl = sam.map((q) => { const dn = q.n[1] > 0.1 ? 1 : 0.3; const dir = n2([q.n[0] * 0.5 + back[0] * 0.35, q.n[1] * 0.5 + dn * 0.7]), len = lerp(5, 11, hh(710 + q.i * 3.1)) * (q.n[1] > 0 ? 1.1 : 0.8); return bladeD([q.p[0] - q.n[0] * 1.5, q.p[1] - q.n[1] * 1.5], dir, len, 3.4, jit(q.i, 1.6)); });
      f += `<g stroke-linejoin="round">` + bl.map((b) => `<path d="${b.d}" fill="${INK}" stroke="${INK}" stroke-width="${F(2 * lw)}"/>`).join("") + `<path d="${dpoly(furH)}" fill="${INK}" stroke="${INK}" stroke-width="${F(2 * lw)}"/>` + bl.map((b, i) => `<path d="${b.d}" fill="${i % 3 ? C.fur : C.furS}"/>`).join("") + `<path d="${dpoly(furH)}" fill="${C.fur}"/></g>`;
      if (detail) for (let i = 0; i < 6; i++) { const a = hs([3 + i * 2.4, 11.2, jit(i, 6)]); f += `<path d="M${pt(a)}q${F(2 * R.fwd)},3 ${F(1 * R.fwd)},7" stroke="${C.lock}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`; }
      // rim on the tips (every 2nd)
      if (R.rims.length) bl.forEach((b, i) => { if (i % 2) return; const rc = R.rim(b.dir[0], b.dir[1]); if (rc) { const m = [lerp(b.b[0], b.tip[0], 0.62), lerp(b.b[1], b.tip[1], 0.62)]; f += `<path d="M${pt(m)}L${pt(b.tip)}" stroke="${rc}" stroke-width="${F(R.rw * 0.9)}" stroke-linecap="round" fill="none"/>`; } });
      // forelock: 5-6 blades to eye level
      const fl = []; for (let i = 0; i < 6; i++) { const z = (i - 2.5) * 2.4, root = hs([18.5, 9.2, z]), tipB = hs([21.6, 4.6, z * 1.1]), d = n2([tipB[0] - root[0], tipB[1] - root[1]]), L = Math.hypot(tipB[0] - root[0], tipB[1] - root[1]) + 1.5; fl.push(bladeD(root, d, L, 3.4, jit(60 + i, 1.2))); }
      f += fl.map((b) => `<path d="${b.d}" fill="${C.fur}" stroke="${INK}" stroke-width="${F(lw)}" stroke-linejoin="round"/>`).join("");
      return f;
    };
    const faceDetail = () => {
      let f = "";
      // nose pad: the last 4 of the muzzle
      const padPts = []; for (const r of [[36.5, 4.1, 3.4, 5.8], [40, 3.2, 2.6, 5.5]]) for (const q of ringH(r, 16)) padPts.push(hs([q[0], Math.max(q[1], lipY(q[0]) + liftAt(q[0]) + 0.1), q[2]]));
      f += `<path d="${dpoly(hull2(padPts))}" fill="${C.nose}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" stroke-linejoin="round"/>`;
      const nf = 1 + 0.8 * cl(st.nostril ?? (0.5 + 0.5 * Math.sin(TAU * T / 2.6)));
      for (const sg of [1, -1]) {
        const nv = hd([38.5, 1.2, sg * 4.2]) - hd([38.5, 1.2, 0]); if (nv > -0.2 || hd([40, 1.5, sg * 2.2]) > hd([40, 1.5, 0]) - 0.2) {
          const c = [38.6, 1.4, sg * 4.2], a = hs(v3.add(c, [-1.5 * nf, 0, 0])), b = hs(v3.add(c, [1.5 * nf, 0.1, 0])); f += `<path d="M${pt(a)}L${pt(b)}" stroke="${INK}" stroke-width="${F(Math.max(0.5, 1 * nf * 0.55))}" stroke-linecap="round"/>`; }
        // lip curves
        const ls = sg > 0 ? lipsL : lipsR; if (nearL === (sg > 0) || Math.abs(sy) < 0.5) f += `<path d="${"M" + ls.map((l) => pt(hs(l.U))).join("L")}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" fill="none" stroke-linecap="round"/>`;
      }
      // cracks: 5 lines on the muzzle sides + top
      if (detail) for (let i = 0; i < 5; i++) { const sg = i % 2 ? 1 : -1, x0 = 17 + i * 3.4, pts = [0, 1, 2, 3].map((j) => hs([x0 + j * 1.6, 3.6 - j * 1.2 + jit(i * 9 + j, 1), sg * (hwAt(x0, 2) * 0.92)])); f += `<path d="M${pts.map(pt).join("L")}" stroke="${C.crack}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`; }
      return f;
    };
    const eyes = () => {
      let e = ""; const glow = st.eyeGlow ?? 1, look = st.look ?? 0;
      for (const sg of [1, -1]) {
        const E = [21.6, 5.4, sg * 4], nW = rotH(nrm3([0.42, 0.9, sg * 0.18])), vis = nW[0] * cy - nW[2] * sy; if (vis < 0.08) continue;
        const t1 = [0, 0, 1], t2 = nrm3([0.9, -0.42, 0]), pit = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU; return hs(v3.add(E, v3.add(v3.mul(t1, 2.5 * Math.cos(a)), v3.mul(t2, 1.5 * Math.sin(a))))); });
        e += `<path d="${dpoly(pit)}" fill="#0b0612"/>`;
        const dc = hs(v3.add(E, v3.add(v3.mul(t1, look * 0.7), v3.mul(nW, 0.2)))), r = Math.max(0.6, 3 / k) * Math.min(1, 0.55 + vis);
        e += `<circle cx="${F(dc[0])}" cy="${F(dc[1])}" r="${F(r * 1.9)}" fill="${C.eye}" opacity="${F(0.28 * glow)}"/><circle cx="${F(dc[0])}" cy="${F(dc[1])}" r="${F(r * glow ** 0.3)}" fill="${C.eye}"/><circle cx="${F(dc[0] + look * 0.1)}" cy="${F(dc[1])}" r="${F(Math.max(0.15, r * 0.25))}" fill="#0b0612"/>`;
      }
      return e;
    };
    const locks = () => {
      let l = ""; const tw = cl((Math.abs(Js.hy) - 70) / 110), folds = Math.round(tw * 4), base = pr(NB), bundle = [];
      for (let i = 0; i < 9; i++) { const root = hs([3 + i * 1.6, -8.6 + jit(i, 0.8), jit(i * 3 + 1, 5)]), len = 15 + hh(i * 11 + 4) * 15, tipx = root[0] + (base[0] - root[0]) * 0.8 * tw + jit(i + 20, 0.5); const b = bladeD(root, n2([tipx - root[0], len]), Math.hypot(tipx - root[0], len), 2.4, 0); bundle.push(b); }
      l += `<g stroke-linejoin="round">` + bundle.map((b) => `<path d="${b.d}" fill="${C.fur}" stroke="${INK}" stroke-width="${F(lw)}"/>`).join("") + `</g>`;
      if (folds) for (let f = 1; f <= folds; f++) { const a = bundle[0].b, bq = bundle[bundle.length - 1].b, u = f / (folds + 1); l += `<path d="M${pt([a[0], a[1] + 4 + 6 * u])}q${F((bq[0] - a[0]) / 2)},${F(3 * (f % 2 ? 1 : -1))} ${F(bq[0] - a[0])},${F(2 * u)}" stroke="${C.lock}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`; }
      return l;
    };
    // order: cranium + muzzle (far first), mouth parts, eyes, near horn / ear
    const locksBehind = hd([8, -9, 0]) - hd([8, 0, 0]) < -0.5;
    if (locksBehind) s += locks();
    if (muzFirst) s += muzzle() + `<path d="${dpoly(upH)}" fill="${C.skin}" stroke="${INK}" stroke-width="${F(lw)}" stroke-linejoin="round"/>`;
    s += furHead();
    if (!muzFirst) s += muzzle() + `<path d="${dpoly(upH)}" fill="${C.skin}" stroke="${INK}" stroke-width="${F(lw)}" stroke-linejoin="round"/>`;
    s += faceDetail() + eyes();
    for (const sg of order) if (hd([11, 8.5, sg * 3]) > hd([11, 8.5, -sg * 3])) s += hornSvg(sg) + earSvg(sg);
    if (!locksBehind) s += locks();
    s += tongueSvg();
    // steam from the nostril: puffs of 3-5 round lobes, gone in 1.4 s
    const steamK = st.steam ?? 1;
    if (steamK > 0) {
      const nostr = hs([40, 1.2, 0]), fwdS = n2([hs([41, 1.2, 0])[0] - nostr[0], hs([41, 1.2, 0])[1] - nostr[1]]);
      const ages = st.puffAge !== undefined ? [st.puffAge] : [((T + 0.4) % 2.6)];
      for (const age of ages) if (age >= 0 && age < 1.4) { const u = age / 1.4, nl = 3 + Math.floor(hh(3.3) * 3); for (let i = 0; i < nl; i++) { const c = [nostr[0] + fwdS[0] * (3 + 16 * u) * (0.6 + 0.2 * i) * 0.8 + jit(i + 40, 2) * (0.5 + u), nostr[1] + fwdS[1] * 2 * u - 12 * u * (0.5 + 0.15 * i) + jit(i + 50, 1.5)], r = (1.8 + 2.2 * u) * (0.8 + 0.2 * hh(i + 77)); s += `<circle cx="${F(c[0])}" cy="${F(c[1])}" r="${F(r)}" fill="${C.steam}" opacity="${F(0.6 * (1 - u * u) * steamK)}"/>`; } }
    }
    return s;
  };
  // ---------- headOnly: draw just the head at the origin
  if (headOnly) {
    const o = hs([20, 0, 0]);
    const svg = `<g transform="translate(${F(X0 - o[0] * k)},${F(Y0 - o[1] * k)}) scale(${F(k)})">${headSvg()}</g>`;
    if (Array.isArray(globalThis.__HEADLOG)) { const h0 = hs([0, 0, 0]); logHead({ owner: "krampus", head: h0, rot: 0, headH: 19, headW: 18, jaw: h0, neckTop: h0, neckBase: h0, k, view: Math.abs(sy) > 0.7 ? "side" : "front", hidden: true }); }
    return { svg, m: {} };
  }
  // ================= body
  const trunk = () => {
    const hw_ = Math.max(30, K.hz + 15), st_ = [[-0.2, 14, 20, hw_ * 0.85], [0, 16, 28, hw_], [0.3, 14, 22, 28], [0.62, 16, 32, 36], [0.95, 16, 38, 42], [1.12, 17, 26, 30]];
    const cc = (u) => u <= 1 ? [lerp(P[0], S[0], u), lerp(P[1], S[1], u), 0] : v3.add(S, v3.mul(v3.sub(nape, S), (u - 1) / 0.2 * 0.5));
    const ring = (r, n = 18) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s2 = Math.sin(a), rr = c >= 0 ? r[1] : r[2]; return v3.add(v3.add(cc(r[0]), v3.mul(Nn, rr * c)), [0, 0, r[3] * s2]); });
    return { cc, ring, rings: st_ };
  };
  const TR = trunk();
  const trunkPts3 = [].concat(...TR.rings.map((r) => TR.ring(r)));
  const trunkH = hull2(trunkPts3.map(pr));
  // fur mass: 3 tiers of blades on the hull boundary
  const mass = () => {
    const c = cen2(trunkH), down = [0, 1], backS = n2([pr([-1, 0, 0])[0], 0.3]);
    const extent = Math.max(...trunkH.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
    const tiers = [{ sp: 7.5, ins: 6, len: [22, 34], w: [5, 7], col: C.furS, seed: 100 }, { sp: 7, ins: 4, len: [14, 26], w: [4, 6], col: C.fur, seed: 200 }, { sp: 6.2, ins: 2, len: [10, 20], w: [3.4, 5], col: C.fur, seed: 300 }];
    const all = [];
    tiers.forEach((tr, ti) => { for (const q of edgeSamples(trunkH, tr.sp, tr.seed)) {
      const lowerE = q.n[1] > 0.15, upperE = q.n[1] < -0.35, skirtW = cl(((q.p[0] - c[0]) * backS[0] + (q.p[1] - c[1]) * 0.0) / 40 * (backS[0] > 0 ? 1 : 1), 0, 1);
      let dir, len = lerp(tr.len[0], tr.len[1], hh(tr.seed + q.i * 3.1));
      if (upperE) { dir = n2([q.n[0] * 0.6 + backS[0] * 0.45, q.n[1] * 0.6 + 0.15]); len *= 0.45; if (ti === 0) continue; }
      else dir = n2([q.n[0] * 0.55 + backS[0] * 0.2, q.n[1] * 0.35 + 0.9 * (lowerE ? 1 : 0.7)]);
      if (lowerE) len *= 1 + 0.35 * skirtW;
      const b = bladeD([q.p[0] - q.n[0] * tr.ins, q.p[1] - q.n[1] * tr.ins], dir, len, lerp(tr.w[0], tr.w[1], hh(tr.seed + q.i * 5.3)), jit(tr.seed + q.i, len * 0.12)); b.col = tr.col; b.ti = ti; b.i = q.i; all.push(b);
    } });
    let s = `<g stroke-linejoin="round">` + all.map((b) => `<path d="${b.d}" fill="${INK}" stroke="${INK}" stroke-width="${F(2 * lw)}"/>`).join("") + `<path d="${dpoly(trunkH)}" fill="${INK}" stroke="${INK}" stroke-width="${F(2 * lw)}"/>`;
    s += all.filter((b) => b.ti === 0).map((b) => `<path d="${b.d}" fill="${b.col}"/>`).join("") + all.filter((b) => b.ti === 1).map((b) => `<path d="${b.d}" fill="${b.col}" stroke="${C.lock}" stroke-width="${F(lw * 0.45)}"/>`).join("");
    s += `<path d="${dpoly(trunkH)}" fill="${C.furS}"/>`;
    return { s: s + `</g>`, all };
  };
  // hanging locks: rows across the hull that fall straight down (mane fringe, mid, hem); row 0 is drawn over the rib window
  const rowsSvg = (which) => {
    let s = ""; const ys = trunkH.map((p) => p[1]), top = Math.min(...ys), bot = Math.max(...ys), c0 = cen2(trunkH);
    const rowsDef = [{ f: 0.2, len: [16, 28], sp: 6.4, ink: 1 }, { f: 0.5, len: [16, 26], sp: 6.8, ink: 0 }, { f: 0.72, len: [14, 24], sp: 7.2, ink: 0 }];
    rowsDef.forEach((rw, ri) => {
      if ((which === "top") !== (ri === 0)) return;
      const y = lerp(top, bot, rw.f), xs = []; for (let i = 0; i < trunkH.length; i++) { const a = trunkH[i], b = trunkH[(i + 1) % trunkH.length]; if ((a[1] - y) * (b[1] - y) < 0) xs.push(lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]))); }
      if (xs.length < 2) return; const xa = Math.min(...xs) + 3, xb = Math.max(...xs) - 3; let x = xa + hh(ri * 7) * 3, i = 0;
      const bl = []; for (; x < xb; x += rw.sp * (0.8 + 0.4 * hh(ri * 31 + i)), i++) { const len = lerp(rw.len[0], rw.len[1], hh(ri * 41 + i * 2.3)); bl.push(bladeD([x, y + jit(ri * 53 + i, 2)], n2([jit(ri * 59 + i, 0.18) , 1]), len, 5 + hh(i + ri) * 2, jit(ri * 61 + i, len * 0.12))); }
      s += bl.map((b) => `<path d="${b.d}" fill="${ri === 2 ? C.furS : C.fur}" stroke="${INK}" stroke-width="${F(lw * 0.9)}" stroke-linejoin="round"/>`).join("");
      if (detail) s += bl.map((b, j) => j % 2 ? "" : `<path d="M${pt(b.b)}L${pt(b.tip)}" stroke="${C.lock}" stroke-width="${F(Math.max(0.45, lw * 0.6))}" fill="none" stroke-linecap="round"/>`).join("");
      if (R.rims.length && ri < 2) bl.forEach((b, j) => { if (j % 2) return; const rc = R.rim(0.3 * R.key[0] + 0.7 * R.key[0], R.key[1]); });
    });
    return s;
  };
  const M = mass();
  // rim light along the hull + on every 2nd blade tip
  let rimS = "";
  if (R.rims.length) {
    for (let i = 0; i < trunkH.length; i++) { const a = trunkH[i], b = trunkH[(i + 1) % trunkH.length], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, cc2 = cen2(trunkH); let nx = d[1] / l, ny = -d[0] / l; if (nx * ((a[0] + b[0]) / 2 - cc2[0]) + ny * ((a[1] + b[1]) / 2 - cc2[1]) < 0) { nx = -nx; ny = -ny; } const rc = R.rim(nx, ny); if (rc) rimS += `<path d="M${pt(a)}L${pt(b)}" stroke="${rc}" stroke-width="${F(R.rw)}" stroke-linecap="round" fill="none"/>`; }
    M.all.forEach((b) => { if (b.ti === 0 || b.i % 2) return; const rc = R.rim(b.dir[0], b.dir[1]); if (rc) { const m = [lerp(b.b[0], b.tip[0], 0.66), lerp(b.b[1], b.tip[1], 0.66)]; rimS += `<path d="M${pt(m)}L${pt(b.tip)}" stroke="${rc}" stroke-width="${F(R.rw * 0.55)}" stroke-linecap="round" fill="none"/>`; } });
  }
  // lock strokes (detail)
  let lockS = "";
  if (detail) { const c = cen2(trunkH); for (let i = 0; i < 46; i++) { const p = [c[0] + jit(i * 3 + 400, 38), c[1] + jit(i * 5 + 401, 40)]; lockS += `<path d="M${pt(p)}q${F(jit(i + 410, 2))},${F(4 + hh(i + 420) * 4)} ${F(jit(i + 430, 3))},${F(9 + hh(i + 440) * 6)}" stroke="${C.lock}" stroke-width="${F(Math.max(0.5, lw * 0.7))}" fill="none" stroke-linecap="round" opacity="0.8"/>`; } }
  // rib windows (both flanks, the near one shows) + chest ribs (front)
  const flankPt = (u, ph, sg) => { const a = ph * D, r = TR.rings, cc = TR.cc(u); let rr = [0, 0, 0, 0]; for (let i = 0; i < r.length - 1; i++) if (u <= r[i + 1][0]) { const q = cl((u - r[i][0]) / (r[i + 1][0] - r[i][0])); rr = [0, lerp(r[i][1], r[i + 1][1], q), lerp(r[i][2], r[i + 1][2], q), lerp(r[i][3], r[i + 1][3], q)]; break; } const c = Math.cos(a), s2 = Math.sin(a); return v3.add(v3.add(cc, v3.mul(Nn, (c >= 0 ? rr[1] : rr[2]) * c * 0.98)), [0, 0, sg * rr[3] * Math.abs(s2) * 0.97]); };
  const ribs = () => {
    let s = "";
    for (const sg of [1, -1]) {
      const vis = -sg * sy; if (vis < 0.18) continue;
      const u0 = 0.28, u1 = 0.7, ph0 = 66, ph1 = 124, N = 6, pw = (u, p) => pr(flankPt(u, p, sg));
      const win = []; for (let i = 0; i <= N; i++) win.push(pw(u0, lerp(ph0, ph1, i / N))); for (let i = N; i >= 0; i--) win.push(pw(u1, lerp(ph0, ph1, i / N)));
      s += `<g opacity="${F(cl((vis - 0.1) / 0.3))}"><path d="${dpoly(hull2(win))}" fill="${C.ribGap}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" stroke-linejoin="round"/>`;
      for (let b = 0; b < 7; b++) { const uc = lerp(u0 + 0.03, u1 - 0.03, b / 6), sl = 0.07; const pts1 = [], pts2 = []; for (let i = 0; i <= 5; i++) { const ph = lerp(ph0 + 4, ph1 - 4, i / 5), uu = uc + sl * (i / 5 - 0.5) * -1, w = lerp(1.9, 1.1, i / 5) / 80; pts1.push(pw(uu - w, ph)); pts2.push(pw(uu + w, ph)); }
        s += `<path d="${dpoly(pts1.concat(pts2.reverse()))}" fill="${C.skin}" stroke="${INK}" stroke-width="${F(lw * 0.45)}" stroke-linejoin="round"/>`; }
      s += `</g>`;
    }
    // front chest ribs: 4 strokes per side
    const fr = Math.max(0, cy) ** 2 * (1 - Math.abs(sy) * 0.6);
    if (fr > 0.25) for (const sg of [1, -1]) for (let i = 0; i < 4; i++) { const u = 0.78 + i * 0.045; const a = pr(flankPt(u, 160, sg)), b = pr(flankPt(u, 105, sg)); s += `<path d="M${pt(a)}Q${pt([(a[0] + b[0]) / 2 - sg * 1.5, (a[1] + b[1]) / 2 + 2])} ${pt(b)}" stroke="${C.skin}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="${F(fr)}"/>`; }
    return s;
  };
  // spine knobs (7 pale knobs along the back line, neck base to basket)
  const knobs = () => { if (!detail || Math.abs(sy) < 0.35) return ""; let s = ""; for (let i = 0; i < 7; i++) { const u = lerp(0.98, 0.52, i / 6), p = pr(v3.add(TR.cc(u), v3.mul(Nn, 15))); s += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="1.25" fill="${C.knob}" stroke="${INK}" stroke-width="${F(lw * 0.6)}"/>`; } return s; };
  // ---------- basket (+ straps, bells, mitten)
  const basket = () => {
    if (st.basket === 0) return { s: "", front: false, bells: "" };
    const beta = 0.4 * K.th * D, A = [-Math.sin(beta), Math.cos(beta), 0], e1 = [Math.cos(beta), Math.sin(beta), 0], hump = S[1] + 14, rimY = hump + K.rim;
    const foot = [lerp(P[0], S[0], 0.55), rimY - 55 * Math.cos(beta), 0].map((v, i) => i === 0 ? v + 55 * Math.sin(beta) * 0.5 : v);
    const rx = (v) => lerp(14, 20, v), rz = (v) => lerp(19, 26, v);
    const surf = (ph, v) => v3.add(v3.add(v3.add(foot, v3.mul(A, 55 * v)), v3.mul(e1, rx(v) * Math.cos(ph))), [0, 0, rz(v) * Math.sin(ph)]);
    const nCol = 28, nBand = 6; let back = "", frontS = "";
    const facing = (ph) => { const nn = v3.add(v3.mul(e1, Math.cos(ph) / rx(0.5)), [0, 0, Math.sin(ph) / rz(0.5)]); return nn[0] * cy - nn[2] * sy; };
    for (let i = 0; i < nCol; i++) {
      const p0 = i / nCol * TAU, p1 = (i + 1) / nCol * TAU, fc = facing((p0 + p1) / 2);
      for (let j = 0; j < nBand; j++) {
        const q = [pr(surf(p0, j / nBand)), pr(surf(p1, j / nBand)), pr(surf(p1, (j + 1) / nBand)), pr(surf(p0, (j + 1) / nBand))], col = (i + j) % 2 ? C.basket : mixc(C.basket, C.basketS, 0.45);
        if (fc >= 0) frontS += `<path d="${dpoly(q)}" fill="${col}" stroke="${C.gap}" stroke-width="${F(0.55)}" stroke-linejoin="round"/>`;
        else if (detail || j > 3) back += `<path d="${dpoly(q)}" fill="${C.gap}" stroke="${C.gap}" stroke-width="0.4"/>`;
      }
    }
    const silh = hull2([].concat(...[0, 1].map((v) => Array.from({ length: 28 }, (_, i) => pr(surf(i / 28 * TAU, v))))));
    let s = `<path d="${dpoly(silh)}" fill="${INK}" stroke="${INK}" stroke-width="${F(2 * lw)}" stroke-linejoin="round"/>`;
    const rimPts = Array.from({ length: 28 }, (_, i) => pr(surf(i / 28 * TAU, 1)));
    s += `<path d="${dpoly(rimPts)}" fill="${C.gap}"/>` + back + frontS;
    // rim hoop + ice lumps (10) + 3 icicles + loose withies
    const rimFront = []; for (let i = 0; i < 28; i++) if (facing(i / 28 * TAU) >= -0.2) rimFront.push(i);
    s += `<path d="${dpoly(rimPts)}" fill="none" stroke="${INK}" stroke-width="${F(2.6 + 2 * lw)}" stroke-linejoin="round"/><path d="${dpoly(rimPts)}" fill="none" stroke="${C.basketS}" stroke-width="2.6" stroke-linejoin="round"/>`;
    if (st.withies !== 0) for (let i = 0; i < 4; i++) { const a0 = (0.12 + i * 0.19) * TAU * 0.5 + 0.3, a1 = a0 + Math.PI * (0.8 + 0.2 * hh(i + 9)), c = v3.add(v3.mul(v3.add(surf(a0, 1), surf(a1, 1)), 0.5), v3.mul(A, 13 + 6 * hh(i + 2))), pts = Array.from({ length: 9 }, (_, j) => { const u = j / 8, q = [lerp(surf(a0, 1)[0], surf(a1, 1)[0], u), lerp(surf(a0, 1)[1], surf(a1, 1)[1], u), lerp(surf(a0, 1)[2], surf(a1, 1)[2], u)], b = Math.sin(Math.PI * u); return pr(v3.add(q, v3.mul(v3.sub(c, v3.mul(v3.add(surf(a0, 1), surf(a1, 1)), 0.5)), b))); });
      s += `<path d="M${pts.map(pt).join("L")}" fill="none" stroke="${INK}" stroke-width="${F(1.2 + 2 * lw)}" stroke-linecap="round"/><path d="M${pts.map(pt).join("L")}" fill="none" stroke="${C.basket}" stroke-width="1.2" stroke-linecap="round"/>`; }
    if ((st.ice ?? 1)) {
      for (let i = 0; i < 10; i++) { const ph = (i + 0.3 * hh(i)) / 10 * TAU, p = pr(surf(ph, 1)), r = 2.1 + hh(i + 31) * 0.4;
        s += `<ellipse cx="${F(p[0])}" cy="${F(p[1] - 0.6)}" rx="${F(r * 1.15)}" ry="${F(r * 0.85)}" fill="${C.ice}" stroke="${INK}" stroke-width="${F(lw * 0.7)}"/><path d="M${F(p[0] - r)},${F(p[1] - 0.2)}Q${F(p[0])},${F(p[1] + r * 0.6)} ${F(p[0] + r)},${F(p[1] - 0.2)}" fill="${C.iceS}" opacity="0.75"/>`; }
      [0.2, 0.5, 0.8].forEach((u, i) => { const ph = (u + 0.04 * i) * TAU, p = pr(surf(ph, 1)); if (facing(ph) >= -0.1) s += `<path d="${dpoly([[p[0] - 0.9, p[1]], [p[0] + 0.9, p[1]], [p[0] + 0.1, p[1] + 5 + 3 * hh(i + 3)]])}" fill="${C.ice}" stroke="${INK}" stroke-width="${F(lw * 0.6)}"/>`; });
    }
    // rim light on the basket silhouette
    if (R.rims.length) for (let i = 0; i < silh.length; i++) { const a = silh[i], b = silh[(i + 1) % silh.length], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, cc2 = cen2(silh); let nx = d[1] / l, ny = -d[0] / l; if (nx * ((a[0] + b[0]) / 2 - cc2[0]) + ny * ((a[1] + b[1]) / 2 - cc2[1]) < 0) { nx = -nx; ny = -ny; } const rc = R.rim(nx, ny); if (rc) s += `<path d="M${pt(a)}L${pt(b)}" stroke="${rc}" stroke-width="${F(R.rw)}" stroke-linecap="round" fill="none"/>`; }
    // straps: front lower corner across the flank to the chest, one per side
    let straps = "";
    for (const sg of [1, -1]) { const vis = -sg * sy; if (vis < 0.25) continue; const a = pr(v3.add(surf(Math.PI * 0 + (sg > 0 ? 0.35 : -0.35), 0.08), [0, 0, 0])), b = pr(flankPt(0.86, 50 * 1, sg)), m = pr(flankPt(0.62, 78, sg)); straps += `<path d="M${pt(a)}Q${pt(m)} ${pt(b)}" fill="none" stroke="${INK}" stroke-width="${F(4 + 2 * lw)}" stroke-linecap="round"/><path d="M${pt(a)}Q${pt(m)} ${pt(b)}" fill="none" stroke="${C.strap}" stroke-width="4" stroke-linecap="round"/>`; }
    // bells + mitten at the rear lower corner: back face (bells centre-left, mitten right) blending to the near side in profile
    const wS = Math.abs(sy), nearSg = -Math.sign(sy || 1) * 1;
    const rear = v3.sub(foot, v3.mul(e1, rx(0)));
    let bm = "";
    const bellAt = (i) => { const bk = v3.add(rear, [-1.5, 0, [16, 6, -4][i]]), sd = v3.add(v3.add(foot, v3.mul(e1, -rx(0) + 5 + 8.2 * i)), [0, 0, nearSg * (rz(0) + 1.2)]); return v3.add(v3.mul(bk, 1 - wS), v3.mul(sd, wS)); };
    for (let i = 0; i < 3; i++) { const p0 = pr(bellAt(i)), p = [p0[0], p0[1] + 4 + 0 * i + (1 - wS) * 0]; bm += `<path d="M${pt(p0)}L${pt([p[0], p[1] - 0.5])}" stroke="${C.strap}" stroke-width="1" stroke-linecap="round"/><circle cx="${F(p[0])}" cy="${F(p[1] + 3.2)}" r="4" fill="${C.bell}" stroke="${INK}" stroke-width="${F(lw * 0.9)}"/><path d="M${F(p[0] - 3)},${F(p[1] + 5.4)}A4,4 0 0 0 ${F(p[0] + 3)},${F(p[1] + 5.4)}" fill="${C.bellS}" opacity="0.7"/><path d="M${F(p[0] - 2.4)},${F(p[1] + 3.4)}L${F(p[0] + 2.4)},${F(p[1] + 3.4)}M${F(p[0])},${F(p[1] + 3.4)}L${F(p[0])},${F(p[1] + 6.6)}" stroke="${INK}" stroke-width="0.5" fill="none"/>`; }
    { const bk = v3.add(rear, [-1.5, 5, -13]), sd = v3.add(v3.add(foot, v3.mul(e1, -rx(0) + 12)), [0, 9, nearSg * (rz(0) + 1.4)]), p = pr(v3.add(v3.mul(bk, 1 - wS), v3.mul(sd, wS))), cx = p[0], cy2 = p[1];
      bm += `<path d="M${F(cx)},${F(cy2 - 10)}q${F(1.5)},${F(4)} 0,${F(9)}" stroke="${C.cuff}" stroke-width="1.1" fill="none"/>` +
        `<path d="M${F(cx - 4.2)},${F(cy2)}Q${F(cx - 5.4)},${F(cy2 + 8)} ${F(cx - 4.2)},${F(cy2 + 12.5)}Q${F(cx)},${F(cy2 + 15)} ${F(cx + 4.2)},${F(cy2 + 12.5)}Q${F(cx + 5.4)},${F(cy2 + 8)} ${F(cx + 4.2)},${F(cy2)}Z" fill="${C.mitten}" stroke="${INK}" stroke-width="${F(lw * 0.9)}" stroke-linejoin="round"/>` +
        `<path d="M${F(cx + 4.2)},${F(cy2 + 3)}Q${F(cx + 8.6)},${F(cy2 + 5)} ${F(cx + 7.6)},${F(cy2 + 9)}Q${F(cx + 5.6)},${F(cy2 + 10)} ${F(cx + 4.6)},${F(cy2 + 6.4)}" fill="${C.mitten}" stroke="${INK}" stroke-width="${F(lw * 0.8)}"/>` +
        `<path d="M${F(cx - 5)},${F(cy2 - 3.4)}q1.2,-1.8 2.4,0 q1.2,-1.8 2.4,0 q1.2,-1.8 2.4,0 q1.2,-1.8 2.4,0 v3.4 h-9.6z" fill="${C.cuff}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" stroke-linejoin="round"/><path d="M${F(cx - 4.4)},${F(cy2 + 0.4)}h8.8" stroke="${C.cuffS}" stroke-width="0.8"/>`; }
    const behind = (dep(foot) - dep(S)) > 8 * Math.abs(cy) + 6 && cy < -0.3;
    return { s: `<g stroke-linejoin="round">${s}</g>` + straps + bm, after: behind };
  };
  const BK = basket();
  // ---------- collar + clasp + throat ring + chain
  const collarPt = [NB[0] + (nape[0] - NB[0]) * 0.1, NB[1] + (nape[1] - NB[1]) * 0.2 - 1, 0];
  const throatRing = () => {
    if (st.collar === 0) return { s: "", ringAt: null };
    const axis = nrm3(v3.sub(nape, NB)), ctr = v3.add(NB, v3.mul(v3.sub(nape, NB), 0.5)), Zh = [0, 0, 1], e2 = nrm3(v3.sub([0, 1, 0], v3.mul(axis, axis[1])));
    let u1 = nrm3([axis[1] * 0 + 0, 0, 0].every((v) => v === 0) ? [1, 0, 0] : [1, 0, 0]); const e3 = nrm3(v3.sub(u1, v3.mul(axis, v3.dot(u1, axis))));
    const rp = (ph, v, rr) => v3.add(v3.add(v3.add(ctr, v3.mul(axis, (v - 0.5) * 8)), v3.mul(e3, Math.cos(ph) * 10 * rr)), v3.mul(Zh, Math.sin(ph) * 11.5 * rr));
    let s = ""; const nQ = 20;
    const fwdd = (ph) => { const n_ = v3.add(v3.mul(e3, Math.cos(ph)), v3.mul(Zh, Math.sin(ph))); return n_[0] * cy - n_[2] * sy; };
    const quads = []; for (let i = 0; i < nQ; i++) { const a0 = i / nQ * TAU, a1 = (i + 1) / nQ * TAU, fcn = fwdd((a0 + a1) / 2); quads.push({ i, a0, a1, fcn }); }
    const col = (q) => q.fcn > 0 ? C.collar : C.collarS;
    quads.sort((a, b) => a.fcn - b.fcn).forEach((q) => { const poly = [pr(rp(q.a0, 0, 1)), pr(rp(q.a1, 0, 1)), pr(rp(q.a1, 1, 1)), pr(rp(q.a0, 1, 1))]; s += `<path d="${dpoly(poly)}" fill="${q.fcn > 0 ? mixc(C.collar, C.collarS, 0.25 + 0.5 * (1 - q.fcn)) : mixc(C.collarS, "#1a1020", 0.3)}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" stroke-linejoin="round"/>`;
      // rust stars: 5-6 per side, spaced round the band
      if (q.fcn > 0.15 && detail && (q.i % 3 === 1)) { const p = pr(rp((q.a0 + q.a1) / 2, 0.5, 1)), r = (1.6 + hh(q.i * 5) * 1.0) * Math.min(1, 0.5 + q.fcn); s += `<path d="M${F(p[0] - r)},${F(p[1] - r)}L${F(p[0] + r)},${F(p[1] + r)}M${F(p[0] + r)},${F(p[1] - r)}L${F(p[0] - r)},${F(p[1] + r)}M${F(p[0])},${F(p[1] - r * 1.1)}L${F(p[0])},${F(p[1] + r * 1.1)}" stroke="${q.i % 2 ? C.starL : C.starS}" stroke-width="1.1" stroke-linecap="round"/>`; } });
    // clasp at the throat front (phi = 0 is +X forward of the neck axis): two plates 6 x 7, 2 rivets each, hinge barrel; under it the throat ring 13 across, 2 thick
    const fcl = fwdd(0), fr = rp(0, 0.5, 1), pc = pr(fr), sp = st.collarOpen ? cl(st.collarOpen) * 7 : 0;
    const tdir = n2([pr(rp(0.2, 0.5, 1))[0] - pr(rp(-0.2, 0.5, 1))[0], pr(rp(0.2, 0.5, 1))[1] - pr(rp(-0.2, 0.5, 1))[1]]), nW = Math.max(0.35, Math.abs(fcl) ** 0.5), ang = Math.atan2(tdir[1], tdir[0]) / D;
    s += `<g transform="translate(${F(pc[0])},${F(pc[1])}) rotate(${F(ang)})">`;
    for (const sg of [-1, 1]) s += `<g transform="translate(${F(sg * (3.4 + sp) * nW)},0)"><rect x="${F(-3 * nW)}" y="-3.5" width="${F(6 * nW)}" height="7" rx="0.8" fill="${C.clasp}" stroke="${INK}" stroke-width="${F(lw * 0.9)}"/><circle cx="0" cy="-1.6" r="0.55" fill="${INK}"/><circle cx="0" cy="1.7" r="0.55" fill="${INK}"/></g>`;
    s += `<rect x="${F(-1.1 * nW)}" y="-4" width="${F(2.2 * nW)}" height="8" rx="1" fill="${C.collarS}" stroke="${INK}" stroke-width="${F(lw * 0.8)}"/>`;
    s += `<ellipse cx="0" cy="${F(10)}" rx="6.5" ry="6.5" fill="none" stroke="${INK}" stroke-width="${F(2.2 + 2 * lw)}"/><ellipse cx="0" cy="10" rx="6.5" ry="6.5" fill="none" stroke="${C.chain}" stroke-width="2.2"/><path d="M-4.4,6.6A6.5,6.5 0 0 1 3.6,5.2" fill="none" stroke="${C.chainHi}" stroke-width="0.8"/>`;
    s += `</g>`;
    const ringBottom = [pc[0] + (Math.sin(ang * D) * -10) * 0, pc[1] + 16.5];
    return { s, ringAt: [pc[0], pc[1] + 16.2], world: v3.add(fr, [0, -16.5, 0]) };
  };
  const TRG = throatRing();
  // ---------- chain path
  const chainS = () => {
    if (st.chain === 0 || !TRG.world) return "";
    let pts3;
    if (st.chainVia) pts3 = [TRG.world, ...st.chainVia(TRG.world)];
    else if (st.chainPts) pts3 = st.chainPts.map((p) => p.slice());
    else {
      const ring = TRG.world, len = st.chainLen ?? 320, floorY = Math.min(...legs.map((l) => l.floor[1]));
      pts3 = [ring]; const dropY = Math.max(1.5, ring[1] - floorY - 1.5);
      const dropLen = Math.max(0, ring[1] - (floorY + 2));
      pts3.push([ring[0], ring[1] - dropLen * 0.5, ring[2]]); pts3.push([ring[0], floorY + 2, ring[2]]);
      const rem = Math.max(20, len - dropLen);
      if (st.chainTo) { const to = st.chainTo, N = 12; for (let i = 1; i <= N; i++) { const u = i / N; pts3.push([lerp(ring[0], to[0], u), floorY + 2 + (to[2] ?? 0) * Math.pow(u, 3) + 1.2 * Math.sin(u * 9) * (1 - u), lerp(ring[2], to[1], u) + jit(i + 600, 2.5)]); } }
      else { const N = 14; for (let i = 1; i <= N; i++) { const u = i / N, dd = rem * u; pts3.push([ring[0] - dd, floorY + 2 + 0.8 * Math.sin(u * 7), ring[2] + 5 * Math.sin(u * 6) * u]); } }
    }
    const pts = pts3.map(pr);
    // resample smooth path for even spacing
    return chainSvg(pts, lw, detail, st.chainRing !== 0);
  };
  // ---------- limbs
  const legSvgs = legs.map((L) => {
    const tw = (p) => pr(p), pts = [L.hip, L.knee, L.hock, L.fet].map(tw);
    const far = dep(L.fet) - 0, hocks = pr(L.hock);
    const draw = (full) => {
      let s = "";
      s += tubeSvg([pts[1], pts[2]], [6.4, 5.4], C.skin, C.skinS, lw, R) + tubeSvg([pts[2], pts[3]], [4.8, 4.2], C.skin, C.skinS, lw, R);
      // hock tuft behind the hock: 3 blades; fetlock cuff 8 high
      const back = [-R.fwd, 0.35]; let tuft = ""; for (let i = 0; i < 3; i++) { const d = n2([back[0] + jit(i + 800, 0.25), 0.7 + i * 0.25]), b = bladeD([hocks[0] - R.fwd * 1.2, hocks[1] - 3 + i * 2.4], d, 9 + hh(i + 810) * 6, 3.2, jit(i + 820, 1.2)); tuft += `<path d="${b.d}" fill="${C.fur}" stroke="${INK}" stroke-width="${F(lw)}" stroke-linejoin="round"/>`; }
      const f0 = pts[3], hd2 = n2([pts[3][0] - pts[2][0], pts[3][1] - pts[2][1]]), cuffTop = [f0[0] - hd2[0] * 6, f0[1] - hd2[1] * 6];
      s += tuft + tubeSvg([cuffTop, [f0[0] + hd2[0] * 1.5, f0[1] + hd2[1] * 1.5]], [9, 9.4], C.fur, null, lw, R, { noRim: true });
      for (let i = 0; i < 5; i++) { const q = [lerp(cuffTop[0], f0[0], 0.9) - 3.6 + i * 1.8, f0[1] + 1.6]; const b = bladeD(q, [jit(i + 830, 0.15), 1], 3.6 + hh(i + 840) * 2, 2.2, 0); s += `<path d="${b.d}" fill="${C.fur}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" stroke-linejoin="round"/>`; }
      // hoof: two toes 12 long, 9 tall, cleft 1.2 (fixed forward along the floor), seen from the view angle
      const hf = L.floor, toeZ = [1, -1];
      const toes = toeZ.map((sg) => { const z0 = sg * 2.2, P_ = [[-4.5, 9], [-5, 2], [-3, 0], [7, 0], [6.2, 3], [3.2, 9]], pts3 = P_.flatMap(([x, y]) => [[hf[0] + x, hf[1] + y, hf[2] + z0 - 1.9], [hf[0] + x, hf[1] + y, hf[2] + z0 + 1.9]]); return { d: dpoly(hull2(pts3.map(pr))), z: hf[2] + z0 }; });
      toes.sort((a, b) => dep([0, 0, a.z]) - dep([0, 0, b.z])).forEach((q) => { s += `<path d="${q.d}" fill="${C.hoof}" stroke="${INK}" stroke-width="${F(lw * 0.9)}" stroke-linejoin="round"/>`; });
      if (R.rims.length) { const rc = R.rim(R.key[0], R.key[1]); }
      return s;
    };
    const thigh = () => tubeSvg([pts[0], pts[1]], [10, 8], C.skin, C.skinS, lw, R, { noRim: true });
    return { L, depth: dep(L.floor) + 0.0, draw, thigh };
  });
  const armSvgs = arms.map((A_) => {
    const pts = [A_.sh, A_.el, A_.wr].map(pr), fdir = n2([pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]]);
    const hp = (A_.side > 0 ? st.handL : st.handR) ?? st.handPose ?? (K.th < 20 ? "plant" : (st.climb || 0) > 0.5 ? "rail" : "hang");
    const ang = hp === "plant" ? Math.atan2(0.18, R.fwd >= 0 ? 1 : -1) : Math.atan2(fdir[1], fdir[0]);
    const curl = { hang: 0.35, plant: 0.12, rail: 0.95, reach: 0.0, lever: 0.8 }[hp] ?? 0.3;
    const draw = () => {
      let s = tubeSvg(pts, [7, 6, 5], C.skin, C.skinS, lw, R);
      s += handSvg(pts[2], ang, { curl, hookTo: [R.fwd * 0.6, 1] }, R, lw);
      // armpit tuft over the shoulder joint
      let tuft = ""; for (let i = 0; i < 4; i++) { const b = bladeD([pts[0][0] + (i - 1.5) * 2.2, pts[0][1] - 1], n2([jit(i + 850, 0.3), 1]), 8 + hh(i + 860) * 6, 3.6, jit(i + 870, 1)); tuft += `<path d="${b.d}" fill="${C.fur}" stroke="${INK}" stroke-width="${F(lw)}" stroke-linejoin="round"/>`; }
      return s + tuft;
    };
    if (Array.isArray(globalThis.__ARMLOG)) { const e = logArm({ owner: "krampus." + (A_.side > 0 ? "L" : "R"), shoulder: pts[0], elbow: pts[1], wrist: pts[2], k, headH: 19, headW: 18, handLen: 32, sleeveW: 7, cuff: pts[2], glove: pts[2], midX: pr(S)[0], side: Math.abs(sy) > 0.7, holding: hp === "rail" || hp === "lever", fore: 1 }); A_.entry = e; }
    return { A_, depth: dep(A_.sh) + (A_.side > 0 ? 0 : 0), draw, under: (-A_.side * sy) < 0 };
  });
  // ---------- assemble back to front
  let svg = "";
  const legsSorted = legSvgs.slice().sort((a, b) => dep([0, 0, a.L.side * 20]) - dep([0, 0, b.L.side * 20]));
  const armsSorted = armSvgs.slice().sort((a, b) => dep([0, 0, a.A_.side * 20]) - dep([0, 0, b.A_.side * 20]));
  const farLeg = legsSorted[0], nearLeg = legsSorted[1], farArm = armsSorted[0], nearArm = armsSorted[1];
  svg += farArm.draw(); if (farArm.A_.entry) farArm.A_.entry.under = true;
  svg += farLeg.thigh() + nearLeg.thigh() + farLeg.draw(true);
  if (BK.s && !BK.after) svg += BK.s;
  svg += M.s + rowsSvg("low") + lockS + ribs() + rowsSvg("top") + knobs() + rimS;
  if (BK.s && BK.after) svg += BK.s;
  svg += chainS() + TRG.s;
  svg += headSvg();
  svg += nearLeg.draw(false) + nearArm.draw();
  // head log + steam wisps off the mane
  if (Array.isArray(globalThis.__HEADLOG)) { const h0 = pr(nape), nb = pr(NB); const up = pr(rotH([0, 1, 0]).map((v, i) => v + [0, 0, 0][i])), upd = [up[0], up[1]], rotUp = Math.atan2(upd[0], -upd[1]) / D; logHead({ owner: "krampus", head: h0, rot: rotUp, headH: 19, headW: 18, jaw: h0, neckTop: h0, neckBase: nb, k, view: Math.abs(sy) > 0.75 ? "side" : cy < -0.5 && Math.abs(Js.hy) < 90 ? "back" : "front", hidden: true }); }
  // measurements
  const m = measureFrom(Js, st);
  return { svg: `<g transform="translate(${F(X0)},${F(Y0)}) scale(${F(k)})">${svg}</g>`, m, screen: { nape: [X0 + pr(nape)[0] * k, Y0 + pr(nape)[1] * k], eyeL: (() => { const p = hs([21.6, 5.4, 4]); return [X0 + p[0] * k, Y0 + p[1] * k]; })(), eyeR: (() => { const p = hs([21.6, 5.4, -4]); return [X0 + p[0] * k, Y0 + p[1] * k]; })(), nose: (() => { const p = hs([40, 0, 0]); return [X0 + p[0] * k, Y0 + p[1] * k]; })() } };
}
function measureFrom(Js, st) {
  const { K, P, S, nape, rotH, legs, arms } = Js, o = {};
  o.hump = S[1] + 14; o.hip = K.hip; o.crown = K.crown;
  const nose = v3.add(nape, rotH([40, 0, 0])); o.nose = nose[1]; o.noseX = nose[0];
  let hornTop = -1e9; for (const sg of [1, -1]) { const hr = HORN[sg][0], hroot = v3.add(nape, rotH(hr)); for (const p of HORN[sg]) hornTop = Math.max(hornTop, v3.add(hroot, rotH(v3.sub(p, hr), Js.hy * D, 0))[1]); } o.hornTop = hornTop;
  const hb = Math.sin(K.th * D) , beta = 0.4 * K.th * D; o.basketRim = o.hump + K.rim;
  o.knee = Math.max(...legs.map((l) => l.knee[1])); o.hock = Math.max(...legs.map((l) => l.hock[1] - l.floor[1]));
  o.elbow = Math.min(...arms.map((a) => a.el[1]));
  o.claw = Math.min(...arms.map((a) => { const d = nrm3(v3.sub(a.wr, a.el)); return a.wr[1] + d[1] * 32; }));
  o.reachClamped = arms.some((a) => a.reach);
  o.noseToRump = nose[0] - (P[0] - 20);
  return Object.fromEntries(Object.entries(o).map(([k2, v]) => [k2, typeof v === "number" ? Math.round(v * 10) / 10 : v]));
}
export function krampus(st = {}, t = 0) { return build(st, t, false); }
export function head(st = {}, t = 0) { return build(st, t, true); }
export function measure(st = {}, t = 0) { const pose = POSES[st.pose] || {}, s = { ...pose, ...st, yawV: 90 }; return measureFrom(solve(s, t), s); }

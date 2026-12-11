// The Jersey Devil (legend/jersey-devil DESIGN.md sections 1, 2, 4, 5; Fable, 11 Dec 2026): a lean dark winged thing, 9.6 hh upright, with a long
// horse-skull head under hide, two banded goat horns, ember eyes, bat wings, goat legs on cloven hooves, a forked tail and short arms with THREE
// claws + a thumb. One coded creature: a skeleton with fixed bone lengths drawn from any yaw, in its own skin. Self-contained svg strings,
// deterministic (hashes; no Math.random, no clock). Slice builders use ONLY this header. Proof boards + sheets: cast/jersey-devil-proof.mjs.
//
//   import * as J from ".../folklore/cast/jersey-devil.mjs";
//   const s = J.rearScream(t, { at, face: [x, y] });             // every move: (t = seconds from the move's own start, options) -> state s
//   const D = J.draw(s, at);                                      // at = { x, y, k, yaw?, s?, walk? } -> { back, mid, front, svg, layers, pts, ... }
//   svg += set + D.back + D.mid + people + D.front;               // or D.svg for all three; set parts / people may go between any two
//
// UNITS  hh = one head height of the stock cast, k = px per hh. JD = his sizes: poll 9.6 upright (horns to 10.0: 1.0 long, curled back over the poll,
//   pts.hornTop = their highest point); INDOORS he never stands upright
//   (ceiling 8.8): J.stand / J.idle = hunched, poll 7.5; rearScream = poll 8.4, the horns under the beams (8.8); crouch = horns under 3.9 (hearth opening
//   4.3 x 3.9: stage the crouch at a front-3/4 yaw, +-35..50, in profile he is 5.4 hh long). Trunk 2.4, neck 1.6, head 1.9 x 0.75, thigh 1.2 /
//   shin 1.9 / cannon 1.7, arm 0.9 + 0.9 + hand 0.75, wing 6.4 each, tail 4.5 (fork prongs 0.45, tips 0.36 apart). FOLDED WINGS = a dark cloak while he stands
//   (hip above 3.8; it tightens to slivers as the hip sinks to 2.0: crouch, lap): 3.3 wide from the front or back, 1.5 behind his back in profile, the hem = 3 hanging
//   points a wing at 2.6 above the floor (stand) / 3.7 (upright); the near wing lies OVER his back and haunch in a side view (layer `front`).
//   PHONE SIZES: eye 0.2 hh wide = 26 px at k 130; scream teeth 0.065 hh = 8.5 px at k 130: a face that acts needs k >= 130. Hooves in the door gap k >= 180.
// ORIGIN at = { x, y } = the FLOOR POINT UNDER HIS HIPS at the move's start, k, and optionally
//   yaw (deg: 0 = faces the lens, +90 = faces screen right, -90 = left, 180 = back to the lens; 3/4 = +-35..55; a move's own yaw is s.yaw, at.yaw overrides),
//   s (uniform scale; moves fill s.s), walk: false. s.walk = hh travelled along his facing since the move began: draw adds it on screen
//   (x += walk * k * sin(yaw)); on a plan set move `at` yourself and pass at.walk = false. Moves that solve their own place return s.at: draw uses
//   it when you pass no x / y (curlInLap, eyeOpen, windowPress, burst with o.bundle). J.atFor(s, at, "muzzle", [x, y]) -> the at that puts a named
//   point on a screen point; J.pointAt(s, at, name) -> that point's px; J.toFig(at, yaw, [x, y]) -> figure coords of a screen point.
// LAYERS (three-way split) side view: back = far wing + tail, mid = the whole body, front = near wing. Front view (|sin yaw| < 0.35): back = both
//   wings + tail, mid = body, front = "". Back view: back = tail, mid = body, front = both wings. D.layers = { farWing, tail, farLeg, farArm, trunk,
//   nearLeg, mane, neck, head, ears, nearArm, nearWing, all: { back, mid, front } } for any other split.
// draw(s, at, o) OPTIONS  silent (false: true = draw without logging, for shadows / second copies), owner ("devil": the log name), id ("jd": clip-id
//   prefix; give each copy in a frame its own), hide ([]: layer names left out; moves set s.hide themselves), keepOut ([{ x, y, r }] px discs the
//   near wing is clipped out of: a face it must not cover), clip ([x, y, w, h] px or a path d: everything clipped to it, e.g. the hearth opening),
//   st ({}: overrides s.st, see STATE).
//   -> pts (px): hip, chest, shoulder, atlas, poll, brow, eye, eyeL, eyeR, headC, muzzle, nose, mouth, chin, jawRest (the underside that lies on a
//   lap), hornTips, earTips, hoofL / hoofR, fetL/R, hockL/R, stifleL/R, handL / handR { wrist, elbow, tip, tips, thumb, short, dir }, wingL / wingR
//   { root, elbow, wrist, tips (bone ends), hemPts (the membrane's points), hem (lowest y) }, hornTop, withers, neckLow, fork, forkTips, tailBase; plus k, yaw, near ("L" | "R"), view ("side" | "front" | "back"), origin.
// STATE s = { t, pose, st, yaw, s, walk, stretch, at?, hide?, dur }. Change the face or light of any move with { ...s, st: { ...s.st, eye: "soft" } }:
//   eye    "glare" (rest: heavy flat lid, outer corner up) | "soft" | "wet" | "half" | "shut" | { lid 0..1, tilt, c, dim, wet, look } | [a, b, u] blend
//   mouth  "shut" | "scream" (jaw 40 deg, 14 teeth, dark throat) | "cry" (jaw 14) | { jaw, teeth, corner } | [a, b, u]
//   ears   "rest" | "back" | "fwd" | "down" (hangs behind the cheek, clear of the eye) | "low" | [a, b, u]; earL / earR override one ear
//   rim    "fire" (#f2a93b, to shot 21) | "cold" (#9fb0e6, from shot 22) | { col, side: 1 | -1 } | none: a 0.03 line at 85 % ONLY on the edges that face `side`
//          (skull top + brow, top of the neck, withers + back, upper rear of the near haunch, a 0.4 tick at the hock, the near wing's arm bones; side views).
//          flecks: true = ember flecks in the mane
//   sil    true | colour = flat silhouette; silEyes: true keeps the eyes; silMix 0..1 fades a silhouette over the lit figure
//   drop 0..1 (ONE tear, 0.09 x 0.14, from the inner eye corner 0.5 down the muzzle + its track: stage it at k >= 200), press 0..1 (nose flat on glass),
//   emberHem 0..1 (the trailing wing hems glow), eyeScale (1), breathT (s per breath,
//   default 2.5), still: true (no every-frame life: only for a freeze), lag (mane lag, set by the moves).
//   Every frame he LIVES by himself from s.t: breath, one ear flick, a wing-finger twitch, a fork twitch, the tail wave, the eye-centre flicker.
// POSE (only to build a pose no move gives; J.POSES = upright, stand, rear, crouch, curled, lap; J.mixPose(a, b, u); J.blend(sA, sB, u) crossfades
//   two states; J.aim(pose, [X, Y]) bends trunk + neck until the muzzle is ON a figure point): hip [X, Y] hh, lean, arch, neck, curl, pitch (deg),
//   headYaw, roll, jaw, horn (42: deg behind the skull line the horns start; lower = taller, only where nothing is above him), fold (true = legs may fold past
//   the standing limits), hoofL / hoofR { at: [X, Y], ang, plant }, armL / armR { o: [out, along,
//   fwd] | hh: [X, Y, Z] | wrist: [x, y] px | tip: [x, y] px (the claw tip ON that point), hand: "tuck" | "spread" | "tick", dir, holds, reach,
//   touch: { id (a head's owner, or "self" = over his own head on screen: the hand on the pane), at }, pale 0..1 (a hand pressed on glass) }, wing / wingL / wingR { fan 0 folded .. 1 spread (overshoot to 1.08), lift, beat, flex: [4], size,
//   turn, tilt, cloak 0..1 (default from the hip height), vee 0..1 (the open V of the wall shadow), trail 0..1 (swept down along the body: the flue), dh / dr (deg
//   added to the upper arm / forearm when spread) }, wingLead / wingRear (the same, for the wing on the side he faces / the other, wings broadside), tail { lift,
//   curl, side, wave, to: [x, y] px (the fork goes there) }. Arms are FLAT (both bones full length on screen); legs solve from hip + hoof.
//
// MOVES  each J.move(t, { ...targets }) -> s; common options: yaw (or dir: 1 = faces screen right, -1 = left), rim, flecks, t0 (s added to s.t so the
//   life hashes run on across moves: pass the shot's start). s.dur = the move's length in s; past it the move HOLDS its end (still alive).
//   stand(t, { upright: false, fan: 0, headYaw: 0, eye, mouth, ears, pose })   a hold; upright: true = 9.6 (outdoors only)
//   idle(t, { headYaw })              stand with a slow weight shift and head drift
//   crouch(t, { top: 3.9, headYaw })  folded in the hearth, horn tips at `top` hh
//   scream(t, { upright, fan: 1 })    a held scream: jaw 40, ears back, claws spread, head shake
//   riseShadow(t, { swing: 50 })      shots 1 (72 f): ONLY for J.shadow: neck + head rise out of the bundle's shadow (two tall horns, head 15 deg off profile),
//                                     the head swings down to Mother
//   wingsOpenShadow(t, { swing })     shot 2 (40 f): goes on from riseShadow's end, both wings snap open as a V (fan 0 -> 1.06 -> 1 in 18 f; span 8 hh, the head
//                                     0.21 of it, in bare wall between the wings), the near arm reaches 1.6 hh toward Mother from f 6, claws spread
//   burst(t, { at, bundle: [x, y], face: [x, y], s0: 0.3, s1: 0.8, yaw })   shot 4 (60 f): out of the bundle. at = where his hooves land (also pass
//                                     it to draw: use s.at), bundle = the bundle's middle px (he grows from there, scale 0.22 -> s1 by f 20), face =
//                                     her face px: the thrust (f 24-27) stops the muzzle 0.6 hh short of it. Draw J.blanket("burst", ramp(t*30, 2, 14)).
//   wheel(t, { yaw: -90 * dir (start), turn: 150, dist: 6, from: s, at, flue: [x, y] })   shot 5 (54 f): turns `turn` deg in 3 steps, runs `dist` hh
//                                     (s.walk), crouches f 26-32, leaps f 32 (stretch 8 %; wings never past fan 0.35: 0.35 -> 0.1 over f 32-38 and swept down
//                                     along the body, tips below the hooves by f 40, ember on the trailing hems); flue = the throat px the hems + fork leave through at f 52.
//                                     from = burst's last state (the scale blends 0.8 -> 1 in 12 f). s.wEnd = dist.
//   chimneyUp(t, { at, flue, yaw })   the same leap alone (28 f) from the hearth floor point `at`. Clip him to the opening with draw's `clip`.
//   dropIn(t, { yaw, top })           shot 23 (30 f): lands in the hearth f 2-6 as a silhouette (silMix), cold rim from f 20. s.ash 0..1 = ash strength; draw
//                                     J.ashCloud(t, { at: [x, y] = the hearth floor under him, k }) over him (7 lobes, 1.5 -> 4 -> 5 hh wide, gone by f 26).
//   stepOut(t, { yaw, top })          shot 24 (60 f): ducks out, two hoof steps over the kerb, rises to poll 7.5. s.walk ends at 2.56 hh.
//   rearScream(t, { at, face: [x, y], gap: 0.5, top: 8.4, yaw })   shot 25 (72 f): rears to `top`, wings open, f 22-25 the head comes DOWN on `face`
//                                     (her forehead px; the muzzle stops `gap` hh short) screaming; holds with a head shake.
//   cry(t, { same options })          shot 26 (60 f), from rearScream's hold: the jaw closes shaking, eyes "wet", ears down, wings 1 -> 0.6, ONE drop.
//   curlInLap(t, { lap: [x, y], k, yaw, floorY, from: { s, at }, dist: 1.6, foot: [x, y], wingFar: 0.5, wingNear: 0.32 })   shot 28 (66 f): two
//                                     steps, folds down, the underside of his jaw rests ON `lap` from f 48 (pts.jawRest), the fork stops 0.4 hh short
//                                     of `foot`. Returns s.at: call J.draw(s, { k }) with no x / y. from = cry's last { s, at } so he starts there.
//   eyeOpen(t, { same options, dur: 2.6, girl: [x, y] })   shot 29, on curlInLap's end: eye half -> shut -> opens 70 % at f 27, looks at the girl.
//   windowPress(t, { at: { x, y, k } = the glass point under his nose, yaw: 22 * dir, taps: [s, ..], claw: [x, y], soften: s, blinkAt: s, glareAt: s })
//                                     shots 12-14. The near hand lies `spread` flat on the pane from f 0 (palm 0.5 beside + 0.3 below the nose, wrist from
//                                     below; claw = where its middle claw tip rests: default 0.30 beside, 0.25 above the nose); a tap = that claw lifts 0.12
//                                     and lands at each taps time. At yaw 22 his eyes are 0.95 above the nose, 0.04 and 0.48 to the side he comes from: keep
//                                     mullions 0.3 away from them. Returns s.at, s.fog (svg: the breath, draw it OVER him, under the mullions), s.claw (px).
// PIECES (not states)
//   J.shadow(t, s, o) -> { svg, centre, scale, head, poll, wingTips }    his WALL SHADOW, shots 1-2 (base blob = the bundle's outline, 2.7 x 1.2): see the function
//   J.floorShadow(s, at, { fall: [0.45, 0.26], opacity: 0.45 }) -> { svg }   his flat shadow on the floor (the set clips it to its light bands)
//   J.blanket(state, u, { at, k, rot, flip, t, id }) -> { svg, grips, hole, box }   "bundle" (a soft bean, no end hole) | "burst" | "floor" | "lap" | "head" (a
//                                     hood: draw it over L.head and leave L.mane out while u > 0.5; hole = null in a 3/4 view): see the function
//   J.hoofKick(t, { at, k, rot, kick: 100 }) -> { svg, back, front, grips, hoof, out, dur }   shot 3: the bundle bulges twice (f 6-10, f 12-16), one hoof kicks out twice
//   J.ashCloud(t, { at: [x, y], k }) -> svg   the ash of dropIn (t = dropIn's t)
//   J.doorLean(t, { at: { x, y, k }, gap: 0.25, kickAt: s }) -> { back, shadows, svg, bow, jump, hooves, dur }   shots 19-20: hooves under the door
//   J.flueScramble(t, { at, k, flareAt: s }) -> { svg, fork, ember, dur }   shot 11: only the tail in the flue
//   J.smokeWisps(t, { at, k, n: 5 }) -> svg       J.handSvg / J.HANDS / J.life / J.solveLeg / J.ramp: internals, exported for the proof
// CHECKS he logs through the stock limb logs (limbs.mjs) unless silent: arms + hands as `devil.L` / `devil.R` (creature: true), legs with kind
//   "goatLeg" (knee = stifle, ankle = hock; legcheck reads only the stifle), the head as kind "hangHead": rot = the skull's own axis (atlas ->
//   muzzle), so facecheck / handcheck see the real skull; headcheck's HEAD_TILT therefore always fires on him (a horse head hangs ACROSS its
//   neck): write it as "intended: horse skull hangs from the atlas". The fall, the leap and the burst growth pop by design (ARM/LEG/NECK_POP).
import { logArm, logLeg, logHand, logHead } from "../../limbs.mjs";

export const JD = { H: 9.6, horn: 10.0, indoor: 8.4, shoulder: 7.2, hip: 4.9, trunk: 2.38, thigh: 1.2, shin: 1.9, cannon: 1.7, fet: 0.5, neck: 1.6, head: 1.9, headD: 0.75,
  ua: 0.9, fa: 0.9, hand: 0.75, sw: 0.5, hipZ: 0.28, tail: 4.5, wing: { hum: 1.6, rad: 2.2, f: [2.6, 3.2, 3.0, 2.4], hook: 0.25 }, eyeW: 0.2, eyeH: 0.09, tooth: 0.065 };
export const COL = { hide: "#3a2f45", shade: "#2a2133", dark: "#1a1422", mane: "#4a3b52", fleck: "#ff9a4a", horn: "#8a7a6a", band: "#5e5248", eye: "#ffb04a", eyeC: "#fff0c0",
  hoof: "#121018", shine: "#b9b4c8", mem: "#4b3a52", memS: "#33263b", tooth: "#d9d0c0", mouth: "#2a1424", wet: "#dfe9f5", fire: "#f2a93b", cold: "#9fb0e6", shadow: "#1a1422" };

// ---------- small maths ----------
const D2R = Math.PI / 180, PI2 = Math.PI * 2;
const n = (v) => +v.toFixed(1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const ss = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const ramp = (t, a, b) => ss((t - a) / (b - a));          // 0 before a, 1 after b (seconds or frames, smooth)
const F = (f) => f / 30;                                          // frames (30 fps) -> seconds
const hash = (i, salt = 0) => { const x = Math.sin(i * 127.1 + salt * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, s) => a.map((v) => v * s);
const dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const mixc = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
const pt = (p) => n(p[0]) + "," + n(p[1]);
// keys [[t, a, b, ...], ...] -> f(t) -> [a, b, ...] (Catmull-Rom through the keys, clamped at the ends)
function spline(keys) {
  const m = keys.length, w = keys[0].length;
  return (t) => {
    if (t <= keys[0][0]) return keys[0].slice(1);
    if (t >= keys[m - 1][0]) return keys[m - 1].slice(1);
    let i = 0; while (keys[i + 1][0] < t) i++;
    const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(m - 1, i + 2)], h = k2[0] - k1[0], u = (t - k1[0]) / h, out = [];
    for (let j = 1; j < w; j++) {
      const m1 = (k2[j] - k0[j]) / ((k2[0] - k0[0]) || 1) * h, m2 = (k3[j] - k1[j]) / ((k3[0] - k1[0]) || 1) * h, u2 = u * u, u3 = u2 * u;
      out.push((2 * u3 - 3 * u2 + 1) * k1[j] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * k2[j] + (u3 - u2) * m2);
    }
    return out;
  };
}
function hull(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  lo.pop(); up.pop(); return lo.concat(up);
}
const poly = (H) => H.length < 3 ? "" : "M" + H.map(pt).join("L") + "Z";
// a section = { c: [x, y] screen centre, pts: [[x, y], ...] screen samples }; a skin = the union of the hulls of neighbouring sections (one path, nonzero fill)
const disc = (c, r, m = 10) => { const pts = []; for (let i = 0; i < m; i++) { const a = i / m * PI2; pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); } return { c, pts, r }; };
function skin(secs, o = {}) {
  const g = o.grow ?? 0, sc = o.scale ?? 1, sh = o.shift ?? [0, 0], px = o.px ?? [0, 0];
  const mod = secs.map((S) => {
    const r = S.r ?? S.pts.reduce((a, p) => a + Math.hypot(p[0] - S.c[0], p[1] - S.c[1]), 0) / S.pts.length;
    return S.pts.map((p) => { const dx = p[0] - S.c[0], dy = p[1] - S.c[1], l = Math.hypot(dx, dy) || 1; return [S.c[0] + dx * sc + dx / l * g + sh[0] * r + px[0], S.c[1] + dy * sc + dy / l * g + sh[1] * r + px[1]]; });
  });
  if (mod.length === 1) return poly(hull(mod[0]));
  let d = ""; for (let i = 0; i + 1 < mod.length; i++) d += poly(hull(mod[i].concat(mod[i + 1])));
  return d;
}
const path = (d, fill, extra = "") => d ? `<path d="${d}" fill="${fill}"${extra}/>` : "";
const line = (d, col, w, extra = "") => d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>` : "";

// ---------- the skeleton (figure space: X forward, Y up, Z his left; view-free) ----------
// [s along the trunk, half depth (side view), half width (front view), chest offset]: chest 1.15 deep at the shoulder, belly tuck 0.6; shoulders 1.3 wide, waist 0.7, hips 1.0
const TRUNK = spline([[-0.13, 0.2, 0.26, 0], [-0.05, 0.38, 0.44, 0], [0.05, 0.45, 0.5, 0], [0.3, 0.3, 0.35, -0.03], [0.55, 0.42, 0.5, 0.05], [0.8, 0.575, 0.65, 0.15], [1.0, 0.56, 0.65, 0.12], [1.12, 0.45, 0.5, 0.04], [1.22, 0.39, 0.34, 0]]);
const NECK = spline([[0, 0.47, 0.35, 0.08], [0.3, 0.36, 0.27, 0.03], [0.65, 0.28, 0.21, 0], [1, 0.24, 0.19, 0]]);
const SKULL = spline([[-0.2, 0.1, 0.07, 0.08], [-0.12, 0.1, 0.19, 0.18], [0.02, 0.08, 0.27, 0.24], [0.25, 0.07, 0.33, 0.27], [0.5, 0.05, 0.31, 0.25], [0.85, 0, 0.225, 0.2], [1.2, -0.012, 0.185, 0.165], [1.48, -0.005, 0.195, 0.17], [1.62, -0.012, 0.172, 0.16], [1.7, -0.02, 0.08, 0.09]]);
const JAW = spline([[0.12, -0.15, 0.2, 0.2], [0.42, -0.22, 0.2, 0.19], [0.8, -0.2, 0.115, 0.14], [1.2, -0.185, 0.075, 0.11], [1.5, -0.185, 0.07, 0.1], [1.6, -0.18, 0.045, 0.075]]);
const HORN0 = 42;   // deg behind the skull's dorsal line the horn starts at
const JAWPIV = [0.45, -0.15], MOUTH0 = 0.8, MUZ = 1.7;      // jaw hinge, mouth corner (0.9 from the tip), muzzle tip, all on the head axis (x from the atlas)
// leg: bends from the fold value u: 0 straight, 0.7 = rest (stifle 50, hock 45), 1 = the standing limit (stifle 70 forward, hock 95 back), 2 = folded under (stifle 150, hock 160: the crouch / the lap only)
const legBend = (u) => u <= 0.7 ? [50 * u / 0.7, 45 * u / 0.7] : u <= 1 ? [50 + 20 * (u - 0.7) / 0.3, 45 + 50 * (u - 0.7) / 0.3] : [70 + 80 * (u - 1), 95 + 65 * (u - 1)];
function legChain(u) {   // local: x forward, y DOWN, thigh straight down
  const [s, h] = legBend(u), a1 = -s * D2R, a2 = (-s + h) * D2R;
  const st = [0, JD.thigh], hk = [st[0] + Math.sin(a1) * JD.shin, st[1] + Math.cos(a1) * JD.shin], ft = [hk[0] + Math.sin(a2) * JD.cannon, hk[1] + Math.cos(a2) * JD.cannon];
  return { st, hk, ft, s, h };
}
// hip + fetlock [X, Y] -> stifle, hock (fixed bone lengths; the stifle always bends forward, the hock back; fold: true opens the folded range)
export function solveLeg(hip, fet, fold = false) {
  const V = [fet[0] - hip[0], -(fet[1] - hip[1])], d = Math.hypot(...V), uMax = fold ? 2 : 1;
  let lo = 0.04, hi = uMax; const dist = (u) => Math.hypot(...legChain(u).ft);
  let u, short = false;
  if (d >= dist(lo)) { u = lo; short = d > dist(lo) + 0.02; } else if (d <= dist(hi)) { u = hi; short = d < dist(hi) - 0.02; }
  else { for (let i = 0; i < 22; i++) { u = (lo + hi) / 2; if (dist(u) > d) lo = u; else hi = u; } }
  const C = legChain(u), rot = Math.atan2(V[0], V[1]) - Math.atan2(C.ft[0], C.ft[1]), c = Math.cos(rot), s = Math.sin(rot);
  const W = (p) => [hip[0] + p[0] * c + p[1] * s, hip[1] - (-p[0] * s + p[1] * c)];
  return { hip, st: W(C.st), hk: W(C.hk), ft: W(C.ft), stifle: C.s, hock: C.h, u, short };
}
function rig(p = {}) {
  const hip = p.hip ?? [0, JD.hip], lean = p.lean ?? 15, arch = p.arch ?? 0, L = JD.trunk;
  const thA = (s) => (lean + arch * (clamp(s, 0, 1) - 0.5)) * D2R;
  const tr = (s) => {
    let x = hip[0], y = hip[1]; const N = Math.max(1, Math.ceil(Math.abs(s) / 0.05)), h = s / N;
    for (let i = 0; i < N; i++) { const a = thA((i + 0.5) * h); x += Math.sin(a) * h * L; y += Math.cos(a) * h * L; }
    const a = thA(s); return { p: [x, y], a: [Math.sin(a), Math.cos(a)], nd: [-Math.cos(a), Math.sin(a)] };
  };
  // neck: 1.6 long, from the withers; angle from vertical (forward +) runs from `neck` at the base to `neck + curl` at the atlas
  const nb = tr(1.17), a0 = p.neck ?? 8, cu = p.curl ?? 42, NN = 10, neck = [];
  let q = [nb.p[0] + nb.nd[0] * 0.04, nb.p[1] + nb.nd[1] * 0.04];
  for (let i = 0; i <= NN; i++) {
    const u = i / NN, a = (a0 + cu * Math.pow(u, 1.3)) * D2R;
    neck.push({ p: q, a: [Math.sin(a), Math.cos(a)], nd: [-Math.cos(a), Math.sin(a)], u });
    const am = (a0 + cu * Math.pow((i + 0.5) / NN, 1.3)) * D2R; q = [q[0] + Math.sin(am) * JD.neck / NN, q[1] + Math.cos(am) * JD.neck / NN];
  }
  const atlas = [neck[NN].p[0] + (p.headShake ?? 0), neck[NN].p[1]];
  // head frame: ax = poll -> muzzle, dv = dorsal, lt = his left
  const pi = (p.pitch ?? 55) * D2R, ro = (p.roll ?? 0) * D2R, hy = (p.headYaw ?? 0) * D2R;
  const rY = (v) => [v[0] * Math.cos(hy) - v[2] * Math.sin(hy), v[1], v[0] * Math.sin(hy) + v[2] * Math.cos(hy)];
  const ax0 = [Math.cos(pi), -Math.sin(pi), 0], dv0 = [Math.sin(pi), Math.cos(pi), 0], lt0 = [0, 0, 1];
  const ax = rY(ax0), dv = rY(add(mul(dv0, Math.cos(ro)), mul(lt0, Math.sin(ro)))), lt = rY(add(mul(dv0, -Math.sin(ro)), mul(lt0, Math.cos(ro))));
  const A3 = [atlas[0], atlas[1], 0], hl = (x, y, z = 0) => [A3[0] + ax[0] * x + dv[0] * y + lt[0] * z, A3[1] + ax[1] * x + dv[1] * y + lt[1] * z, A3[2] + ax[2] * x + dv[2] * y + lt[2] * z];
  // legs
  const legs = {};
  for (const S of ["L", "R"]) {
    const sp = p["hoof" + S] ?? {}, g = sp.at ?? [S === "L" ? -0.08 : 0.3, 0], ang = (sp.ang ?? 0) * D2R;
    const fet = [g[0] + (-0.13 * Math.cos(ang) + 0.5 * Math.sin(ang)), g[1] + (0.13 * Math.sin(ang) + 0.5 * Math.cos(ang))];
    const hj = add(tr(0).p, mul(tr(0).nd, -0.04)), sol = solveLeg(hj, fet, !!(sp.fold ?? p.fold));
    // out of reach: the hoof follows the leg, never the other way round
    const off = sub(sol.ft, fet);
    legs[S] = { ...sol, g: add(g, off), ang: sp.ang ?? 0, planted: sp.plant ?? ((sp.at ? g[1] : 0) < 0.03 && !sol.short), z: (S === "L" ? 1 : -1) * JD.hipZ };
  }
  return { hip, tr, neck, atlas, hl, ax, dv, lt, legs, lean, arch };
}

// ---------- hands: palm + THREE claws (0.50 / 0.56 / 0.50, each one smooth curve) + a thumb (0.30); no knuckles, no nails ----------
export const HANDS = {
  tuck: { fan: 6, curl: [48, 52, 50], thumb: 28, thumbCurl: 30, len: [1, 1, 1] },      // rest: the hand hangs at the chest, claws curled
  spread: { fan: 30, curl: [10, 8, 12], thumb: 62, thumbCurl: 12, len: [1, 1, 1] },    // scream / reach: claws fanned 30 deg
  tick: { fan: 10, curl: [4, 58, 60], thumb: 22, thumbCurl: 35, len: [1, 0.9, 0.86] }, // one claw out straight (taps the glass), the others curled away
};
const handPose = (h) => typeof h === "string" ? HANDS[h] ?? HANDS.tuck : Array.isArray(h) ? blendHand(handPose(h[0]), handPose(h[1]), h[2]) : h ?? HANDS.tuck;
const blendHand = (a, b, u) => ({ fan: lerp(a.fan, b.fan, u), curl: a.curl.map((v, i) => lerp(v, b.curl[i], u)), thumb: lerp(a.thumb, b.thumb, u), thumbCurl: lerp(a.thumbCurl, b.thumbCurl, u), len: a.len.map((v, i) => lerp(v, b.len[i], u)) });
function clawD(b, ang, L, w0, curl, c) {   // one smooth tapered curve: base b, start angle, length, base half-width, total bend (rad, to the c side)
  const N = 7, Lp = [], Rp = []; let q = b;
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = ang + c * curl * u, w = w0 * Math.pow(1 - u, 0.85), nx = -Math.sin(a), ny = Math.cos(a);
    Lp.push([q[0] + nx * w, q[1] + ny * w]); Rp.unshift([q[0] - nx * w, q[1] - ny * w]);
    if (i < N) { const am = ang + c * curl * (u + 0.5 / N); q = [q[0] + Math.cos(am) * L / N, q[1] + Math.sin(am) * L / N]; }
  }
  return { d: "M" + Lp.concat(Rp.slice(1)).map(pt).join("L") + "Z", tip: q };
}
// w = wrist px, dir = rad on screen the hand points, k px per hh, c = +-1 the side the claws curl to. -> { svg, tip, tips, thumb, grip }
export function handSvg(w, dir, k, pose, c = 1, col = COL.hide, edge = COL.dark, sc = 1) {
  const P = handPose(pose), e1 = [Math.cos(dir), Math.sin(dir)], e2 = [-Math.sin(dir) * c, Math.cos(dir) * c], K = k * sc;
  const at = (a, b) => [w[0] + (e1[0] * a + e2[0] * b) * K, w[1] + (e1[1] * a + e2[1] * b) * K];
  const palm = [disc(at(0.03, 0), 0.062 * K), disc(at(0.17, 0), 0.1 * K, 12)], lens = [0.5, 0.56, 0.5];
  let claws = "", tips = [];
  for (let i = 0; i < 3; i++) {
    const C = clawD(at(0.2, (i - 1) * 0.07), dir + c * ((i - 1) * P.fan * D2R + 0.04), lens[i] * P.len[i] * K, 0.04 * K, P.curl[i] * D2R, c);
    claws += C.d; tips.push(C.tip);
  }
  const T = clawD(at(0.06, -0.05), dir - c * P.thumb * D2R, 0.3 * K, 0.036 * K, P.thumbCurl * D2R, c);
  const svg = (edge ? line(skin(palm) + claws + T.d, edge, 0.035 * K) : "") + path(T.d, col) + path(claws, col) + path(skin(palm), col);
  return { svg, tip: tips[1], tips, thumb: T.tip, grip: at(0.3, 0.12), palm: at(0.17, 0) };
}

// ---------- hoof: cloven (split 0.05 wide, 0.24 deep), 0.46 wide x 0.38 high, a shine stroke on the toe ----------
function hoofSvg(g, f, ang, k, col, shine, far) {   // g = sole centre px, f = facing on screen (-1 .. 1), ang = deg toe down
  const af = Math.abs(f), sg = f >= 0 ? 1 : -1, a = lerp(0.2, 0.2, af), b = lerp(0.2, 0.26, af), h = 0.38, r = ang * D2R * sg, c = Math.cos(r), s = Math.sin(r);
  const at = (x, y) => [g[0] + (x * sg * c + y * s * 1) * k, g[1] + (x * sg * s - y * c) * k];
  const xc = 0.085 * af, body = "M" + [at(-a, 0), at(b, 0), at(b - 0.03 - 0.1 * af, h), at(-a + 0.05, h * 0.92)].map(pt).join("L") + "Z";
  const cleft = "M" + [at(xc - 0.025, 0), at(xc + 0.025, 0), at(xc - 0.02 * af, 0.24)].map(pt).join("L") + "Z";
  let o = path(body, col) + path(cleft, far ? COL.shade : COL.dark === col ? COL.shade : "#2c2838");
  if (shine) o += line("M" + pt(at(b - 0.06, 0.07)) + "L" + pt(at(b - 0.06 - 0.08 * af, 0.28)), shine, 0.03 * k, ' opacity="0.8"');
  return { svg: o, heel: at(-a, 0), toe: at(b, 0), top: at(-0.02, h) };
}

// the tail fork: two bare prongs 0.45 long, tips 0.36 apart (e = the fork root px, ea = the tail's end direction, tw = twitch rad)
function forkD(e, ea, k, tw = 0) {
  return [-1, 1].map((sg) => { const a = ea + sg * 23.6 * D2R + tw * (sg > 0 ? 1 : 0.4), a2 = ea + sg * 9 * D2R + tw * (sg > 0 ? 1 : 0.4), m = [e[0] + Math.cos(a) * 0.2 * k, e[1] + Math.sin(a) * 0.2 * k], tip = [m[0] + Math.cos(a2) * 0.26 * k, m[1] + Math.sin(a2) * 0.26 * k]; return { tip, d: skin([disc(e, 0.034 * k, 6), disc(m, 0.03 * k, 6)]) + skin([disc(m, 0.03 * k, 6), disc(mix2(m, tip, 0.5), 0.02 * k, 6), disc(tip, 0.006 * k, 5)]) }; });
}
// ---------- every-frame life (DESIGN 1): breath 75 f, an ear flick every 40-90 f, tail wave 50 f, a wing finger every 60-110 f, eye centre on a 5 f hash ----------
function beat(t, lo, hi, salt) {   // irregular events: gaps of lo..hi frames; -> { i, age (s since event i began) }
  let t0 = 0, i = 0; for (; i < 400; i++) { const gap = F(lo + (hi - lo) * hash(i, salt)); if (t0 + gap > t) break; t0 += gap; }
  return { i, age: t - t0 };
}
export function life(t = 0, o = {}) {
  const bp = o.breathT ?? 2.5, breath = 0.5 - 0.5 * Math.cos(PI2 * t / bp);
  const e = beat(t, 40, 90, 1), ear = e.i > 0 && e.age < F(6) ? { side: hash(e.i, 2) < 0.5 ? "L" : "R", a: 12 * Math.sin(Math.PI * e.age / F(6)) } : null;
  const w = beat(t, 60, 110, 3), finger = w.i > 0 && w.age < F(8) ? { i: Math.floor(hash(w.i, 4) * 4), side: hash(w.i, 5) < 0.5 ? "L" : "R", a: 4 * Math.sin(Math.PI * w.age / F(8)) } : null;
  const f = beat(t, 55, 95, 6), fork = f.i > 0 && f.age < F(8) ? 15 * Math.sin(Math.PI * f.age / F(8)) : 0;
  return { breath, ear, finger, fork, tail: PI2 * t / F(50), eye: 1 + 0.08 * (2 * hash(Math.floor(t * 6), 7) - 1) };
}

// ---------- face states ----------
export const EYES = {
  glare: { lid: 1, tilt: 12, c: 0.05, dim: 0, wet: 0 },   // rest: flat heavy upper lid, outer corner up 12 deg
  soft: { lid: 0.75, tilt: 0, c: 0.04, dim: 0, wet: 0 },  // lid 25 % down, corner level
  wet: { lid: 0.75, tilt: 0, c: 0.04, dim: 0.2, wet: 1 }, // soft + a pale lower-lid arc
  half: { lid: 0.45, tilt: 4, c: 0.04, dim: 0.1, wet: 0 },
  shut: { lid: 0, tilt: 2, c: 0, dim: 0, wet: 0 },
};
const eyeOf = (e) => typeof e === "string" ? EYES[e === "sil" ? "glare" : e] ?? EYES.glare : Array.isArray(e) ? (() => { const a = eyeOf(e[0]), b = eyeOf(e[1]), o = {}; for (const key of ["lid", "tilt", "c", "dim", "wet"]) o[key] = lerp(a[key], b[key], e[2]); o.look = lerp(a.look ?? 0, b.look ?? 0, e[2]); return o; })() : { ...EYES.glare, ...(e ?? {}) };
export const MOUTHS = { shut: { jaw: 0, teeth: 0, corner: 0 }, scream: { jaw: 40, teeth: 1, corner: 0 }, cry: { jaw: 14, teeth: 0, corner: 1 } };
const mouthOf = (m) => typeof m === "string" ? MOUTHS[m] ?? MOUTHS.shut : Array.isArray(m) ? (() => { const a = mouthOf(m[0]), b = mouthOf(m[1]), o = {}; for (const key of ["jaw", "teeth", "corner"]) o[key] = lerp(a[key], b[key], m[2]); return o; })() : { ...MOUTHS.shut, ...(m ?? {}) };
export const EARS = { rest: [-0.45, 0.4, 0.8], back: [-0.96, 0.02, 0.26], fwd: [0.25, 0.72, 0.62], down: [-0.15, -1, 0.5, 0], low: [0.3, 0.2, 0.93] };
const earOf = (e) => typeof e === "string" ? EARS[e] ?? EARS.rest : Array.isArray(e) && typeof e[0] !== "number" ? (() => { const a = earOf(e[0]), b = earOf(e[1]); return [0, 1, 2, 3].map((i) => lerp(a[i] ?? 0, b[i] ?? 0, e[2])); })() : e ?? EARS.rest;

// ---------- wings: by fan keys only (fold 0 .. spread 1, overshoot to 1.08) ----------
// WFOLD = folded tight (low poses: crouch, lap, in the bundle); WCLOAK = folded while he stands (W.cloak 0..1, from the hip height): a dark cloak from above the
// shoulders, 2.0 wide in its own plane, the hem (3 hanging points per wing) hangs past the finger tips by `drape` hh. WVEE (W.vee) = the wall shadow's open V,
// WTRAIL (W.trail) = swept down along the body for the flue. Bone lengths are the same in every key.
const WFOLD = { hum: -70, rad: 95, f: [-72, -82, -92, -102], phi: 30, flank: [0.1, -2.0] }, WCLOAK = { hum: -62, rad: 97, f: [-54, -70, -84, -98], phi: 45, flank: [0.02, -2.6] }, DRAPE = [0, 1.1, 1.2, 1.2];
const WSPREAD = { hum: 40, rad: 18, f: [12, -14, -44, -80], phi: 8, flank: [0.15, -2.1] }, WVEE = { hum: 4, rad: 76, f: [80, 60, 38, 10], phi: 8, flank: [1.35, -0.25] }, WTRAIL = { hum: -80, rad: -78, f: [-74, -80, -86, -94], phi: 30, flank: [0.05, -2.2] };
const mixKeys = (a, b, u) => u <= 0 ? a : u >= 1 ? b : { hum: lerp(a.hum, b.hum, u), rad: lerp(a.rad, b.rad, u), f: a.f.map((v, i) => lerp(v, b.f[i], u)), phi: lerp(a.phi, b.phi, u), flank: mix2(a.flank, b.flank, u) };
function wingPts(W) {   // wing plane: p out from the root, q up
  const u = W.fan ?? 0, z = W.size ?? 1, L = { hum: JD.wing.hum * z, rad: JD.wing.rad * z, f: JD.wing.f.map((v) => v * z) }, lift = W.lift ?? 0, bt = W.beat ?? 0, ck = clamp(W.cloak ?? 0, 0, 1), tr = clamp(W.trail ?? 0, 0, 1);
  const K0 = mixKeys(WFOLD, WCLOAK, ck), K1 = mixKeys(WSPREAD, WVEE, clamp(W.vee ?? 0, 0, 1)), K = mixKeys({ hum: lerp(K0.hum, K1.hum, u), rad: lerp(K0.rad, K1.rad, u), f: K0.f.map((v, i) => lerp(v, K1.f[i], u)), phi: lerp(K0.phi, K1.phi, ss(u)), flank: mix2(K0.flank, K1.flank, u) }, WTRAIL, tr);
  const ah = (K.hum + (W.dh ?? 0) * u + lift - 35 * bt) * D2R, ar = (K.rad + (W.dr ?? 0) * u + lift * 0.6 - 25 * bt) * D2R, dr = ck * (1 - ramp(u, 0.05, 0.45)) * (1 - tr);
  const el = [Math.cos(ah) * L.hum, Math.sin(ah) * L.hum], wr = [el[0] + Math.cos(ar) * L.rad, el[1] + Math.sin(ar) * L.rad], hem = [];
  const tips = L.f.map((l, i) => { const a = (K.f[i] + (W.flex?.[i] ?? 0) - 30 * bt * (0.4 + 0.2 * i) + lift * 0.3 * u) * D2R, e = DRAPE[i] * dr * Math.min(z, 1.4); hem.push([wr[0] + Math.cos(a) * (l + e), wr[1] + Math.sin(a) * (l + e)]); return [wr[0] + Math.cos(a) * l, wr[1] + Math.sin(a) * l]; });
  return { el, wr, tips, hem, drape: dr, flank: mul(K.flank, Math.min(z, 1.4)), phi: W.sweep ?? K.phi };
}

// ---------- draw ----------
const SGN = { L: 1, R: -1 };
const rimOf = (r) => !r ? null : typeof r === "string" ? { col: COL[r] ?? r, side: r === "cold" ? -1 : 1 } : { side: 1, ...r, col: COL[r.col] ?? r.col ?? COL.fire };
export function draw(s = {}, at0 = {}, o = {}) {
  const at = { x: 0, y: 0, k: 100, ...(s.at ?? {}), ...at0 }, pose = s.pose ?? {}, st = { ...(s.st ?? {}), ...(o.st ?? {}) }, owner = o.owner ?? "devil";
  const yawD = ((((at.yaw ?? s.yaw ?? 90) + 180) % 360) + 360) % 360 - 180, yaw = yawD * D2R, sy = Math.sin(yaw), cy = Math.cos(yaw);
  const k = at.k * (at.s ?? s.s ?? 1), ox = at.x + (at.walk === false ? 0 : (s.walk ?? 0) * at.k * sy), oy = at.y;
  const ky = k * (1 + (s.stretch ?? 0)), P2 = (v) => [ox + k * (v[0] * sy + v[2] * cy), oy - ky * v[1]], S2 = (p, z = 0) => P2([p[0], p[1], z]), cam = [cy, 0, -sy];
  const R = rig(pose), Lf = st.still ? { breath: 0, ear: null, finger: null, fork: 0, tail: 0, eye: 1 } : life(s.t ?? 0, st);
  const sil = st.sil ? (st.sil === true ? COL.dark : st.sil) : null, rim = sil ? null : rimOf(st.rim);
  const nearS = Math.abs(sy) < 0.05 ? "L" : sy > 0 ? "R" : "L", farS = nearS === "L" ? "R" : "L";
  const view = cy < -0.35 ? "back" : Math.abs(sy) < 0.35 ? "front" : "side", detail = !sil && k >= 28;
  const ring = (C, U, V, m = 12) => { const pts = []; for (let i = 0; i < m; i++) { const a = i / m * PI2, c = Math.cos(a), sn = Math.sin(a); pts.push(P2([C[0] + U[0] * c + V[0] * sn, C[1] + U[1] * c + V[1] * sn, C[2] + U[2] * c + V[2] * sn])); } return { c: P2(C), pts }; };
  const ringS = (c, u, rz, z = 0) => ring([c[0], c[1], z], [u[0], u[1], 0], [0, 0, rz]);
  const ls = rim?.side ?? 1, rimW = 0.03 * k, hiW = 0.035 * k, edgeW = Math.max(1, 0.022 * k);
  // the rim: a line along an outline P (px), drawn only where that edge faces the light (rim.side, from above); inner = a px point (or one per sample) inside the part
  const rimLine = (P, inner) => {
    if (!rim || P.length < 2) return ""; let d = "", on = false;
    for (let i = 0; i + 1 < P.length; i++) {
      const a = P[i], b = P[i + 1], m = mix2(a, b, 0.5), q = Array.isArray(inner[0]) ? inner[i] : inner, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      if ((m[0] - q[0]) * nx + (m[1] - q[1]) * ny < 0) { nx = -nx; ny = -ny; }
      const lit = nx * ls * 0.6 - ny * 0.8 > 0.12; if (lit) d += (on ? "" : "M" + pt(a)) + "L" + pt(b); on = lit;
    }
    return line(d, rim.col, rimW, ' opacity="0.85"');
  };
  // one body part from its sections: [dark edge] + [rim] + base + [under shade]
  function part(secs, col, e = {}) {
    if (sil) return path(skin(secs), sil);
    const base = e.far ? mixc(COL[col], COL.dark, 0.42) : COL[col];
    let out = e.edge ? path(skin(secs, { grow: edgeW }), COL.dark) : "";
    if (!e.far && !e.noRim && k >= 30) out += path(skin(secs), mixc(base, "#7d6a8c", 0.5)) + path(skin(secs, { grow: -hiW * 0.6, px: [-ls * hiW * 0.6, hiW * 0.35] }), base);
    else out += path(skin(secs), base);
    if (e.shade && !e.far) out += path(skin(secs, { scale: 0.7, shift: [-ls * 0.14, 0.26] }), mixc(COL[col], COL.shade, e.shade));
    return out;
  }
  const pts = {}, Lr = {};

  // ---- trunk
  const br = 1 + 0.025 * Lf.breath, trunkSecs = [], surf = (sv, phi) => { const [ry, rz, off] = TRUNK(sv), T = R.tr(sv), c = Math.cos(phi), sn = Math.sin(phi); return { p: [T.p[0] - T.nd[0] * (off + ry * c), T.p[1] - T.nd[1] * (off + ry * c), rz * sn], nrm: unit([-T.nd[0] * c / ry, -T.nd[1] * c / ry, sn / rz]) }; };
  for (let i = 0; i <= 18; i++) { const sv = -0.13 + i * (1.35 / 18), [ry, rz, off] = TRUNK(sv), T = R.tr(sv), b = lerp(1, br, ramp(sv, 0.4, 0.8)); trunkSecs.push(ringS([T.p[0] - T.nd[0] * off * b, T.p[1] - T.nd[1] * off * b], mul(T.nd, ry * b), rz * b)); }
  Lr.trunk = part(trunkSecs, "hide", { shade: 0.75 });
  if (detail && k >= 60 && view !== "back") {   // chest + belly chevrons: 6 rows, 0.12 wide
    let d = "";
    for (let r = 0; r < 6; r++) for (const a0 of [-54, -18, 18, 54]) {
      const sv = 0.96 - r * 0.108, phi = (a0 + (r % 2 ? 18 : 0)) * D2R, [, rz] = TRUNK(sv), dl = 0.06 / rz, c = surf(sv - 0.02, phi);
      if (dot(c.nrm, cam) < 0.25) continue;
      d += "M" + pt(P2(surf(sv + 0.022, phi - dl).p)) + "L" + pt(P2(c.p)) + "L" + pt(P2(surf(sv + 0.022, phi + dl).p));
    }
    Lr.trunk += line(d, COL.shade, 0.024 * k, ' opacity="0.9"');
  }
  if (rim && view === "side") {   // withers and back
    const P = [], C = []; for (let i = 0; i <= 12; i++) { const sv = 0.02 + i * (1.16 / 12), [ry, , off] = TRUNK(sv), T = R.tr(sv); P.push(S2([T.p[0] + T.nd[0] * (ry - off), T.p[1] + T.nd[1] * (ry - off)])); C.push(S2([T.p[0] - T.nd[0] * off, T.p[1] - T.nd[1] * off])); }
    Lr.trunk += rimLine(P, C);
  }
  pts.hip = S2(R.hip); pts.chest = S2(R.tr(0.8).p); pts.shoulder = S2(R.tr(1).p);

  // ---- legs (goat: stifle forward, hock back)
  function leg(S) {
    const G = R.legs[S], z = G.z, far = S !== nearS && view !== "front", ps = (p) => P2([p[0], p[1], z]);
    const td = unit(sub(G.st, G.hip)), tn = [-td[1], td[0]];
    // haunch 0.95 wide at the hip -> 0.42 at the stifle, the rump rounded 0.3 behind the hip joint (rb = the rear side of the thigh)
    const rb = tn[0] <= 0 ? 1 : -1, secs = [[-0.2, 0.3, 0.22, 0.1], [0, 0.475, 0.27, 0.06], [0.3, 0.44, 0.26, 0.02], [0.65, 0.31, 0.21, 0], [1, 0.21, 0.16, 0]].map(([u, ry, rz, bk]) => ringS(add(add(G.hip, mul(sub(G.st, G.hip), u)), mul(tn, rb * bk)), mul(tn, ry), rz, z));
    const sd = unit(sub(G.hk, G.st)), knob = add(G.hk, mul(sd, 0.1)), sn0 = [-sd[1], sd[0]], sb = sn0[0] <= 0 ? 1 : -1, shinAt = (u, bk) => add(add(G.st, mul(sub(G.hk, G.st), u)), mul(sn0, sb * bk));
    const hf = hoofSvg(ps(G.g), view === "back" ? -sy : sy, G.ang, k, sil ?? COL.hoof, detail ? COL.shine : null, far);
    // shin 0.40 wide in its top third (the bulge on the BACK edge) -> 0.18 at the hock, hock knob 0.24, cannon 0.15
    const chain = [[disc(ps(G.st), 0.2 * k), disc(ps(shinAt(0.2, 0.05)), 0.2 * k), disc(ps(shinAt(0.38, 0.04)), 0.17 * k), disc(ps(shinAt(0.7, 0)), 0.105 * k), disc(ps(G.hk), 0.09 * k)], [disc(ps(G.hk), 0.12 * k), disc(ps(knob), 0.085 * k)], [disc(ps(G.hk), 0.085 * k), disc(ps(G.ft), 0.075 * k)], [disc(ps(G.ft), 0.085 * k), disc(hf.top, 0.085 * k)]];
    const d = (gr) => skin(secs, gr) + chain.map((c) => skin(c, gr)).join("");
    let out;
    if (sil) out = path(d(), sil);
    else {
      const base = far ? mixc(COL.hide, COL.dark, 0.42) : COL.hide;
      out = (far ? "" : path(d({ grow: edgeW }), COL.dark)) + path(d(), base);
      if (detail && k >= 30) {   // a fur tick behind the hock; the fetlock tuft: 3 spikes, 0.28 wide, #2a2133
        const bk = view === "back" ? 1 : -1, bx = bk * sy, tick = (p, a) => { const q = ps(p); return "M" + pt([q[0] + bx * 0.05 * k, q[1] - 0.06 * k]) + "L" + pt([q[0] + bx * (0.05 + 0.1 * a) * k, q[1] + 0.1 * k]) + "L" + pt([q[0] + bx * 0.02 * k, q[1] + 0.07 * k]) + "Z"; };
        const q = ps(G.ft); let tuft = "";
        for (const [x0, x1, tx, ty] of [[-0.02, 0.07, 0.2, 0.1], [-0.05, 0.05, 0.14, 0.2], [-0.08, 0.02, 0.05, 0.26]]) tuft += "M" + pt([q[0] + bx * 0.06 * k + x0 * k, q[1] - 0.05 * k]) + "L" + pt([q[0] + bx * tx * k, q[1] + ty * k]) + "L" + pt([q[0] + bx * 0.02 * k + x1 * k, q[1] + 0.04 * k]) + "Z";
        out += path(tick(knob, 1), base) + path(tuft, far ? mixc(COL.shade, COL.dark, 0.4) : COL.shade);
      }
      if (rim && !far && view === "side") {   // the cold / fire rim: the upper rear edge of the haunch + a 0.4 tick at the hock, only when that edge faces the light
        const hA = [0, 0.15, 0.3, 0.45].map((u) => add(add(G.hip, mul(sub(G.st, G.hip), u)), mul(tn, rb * (lerp(0.475, 0.37, u / 0.45) + 0.04)))), tA = [0.62, 0.8, 1].map((u) => add(shinAt(u, 0), mul(sn0, sb * lerp(0.13, 0.1, (u - 0.62) / 0.38))));
        out += rimLine(hA.map(ps), ps(G.hip)) + rimLine(tA.map(ps), ps(mix2(G.st, G.hk, 0.8)));
      }
    }
    out += hf.svg;
    if (!o.silent) logLeg({ owner: `${owner}.${S}`, fig: owner, kind: "goatLeg", hip: ps(G.hip), knee: ps(G.st), ankle: ps(G.hk), fetlock: ps(G.ft), heel: G.u > 1.3 && G.hk[1] < 0.6 ? ps([G.hk[0], G.g[1]]) : hf.heel, toe: hf.toe, k: 1, headH: k, fwd: [+sy.toFixed(3), 0],
      fore: Math.abs(sy) < 0.97 ? +Math.max(0.2, Math.abs(sy)).toFixed(3) : 1, planted: G.planted, pelvis: S2(R.hip), creature: true, stifle: +G.stifle.toFixed(1), hock: +G.hock.toFixed(1), folded: G.u > 1 });
    pts["hoof" + S] = ps(G.g); pts["fet" + S] = ps(G.ft); pts["hock" + S] = ps(G.hk); pts["stifle" + S] = ps(G.st);
    return out;
  }

  // ---- arms: shoulder -> elbow -> wrist. FLAT (the stock limb rule): both bones keep their full 0.9 hh on screen in every view, the elbow bends back and
  // down (out and down in a front / back view), never above the shoulder while the wrist is below it. Hand = palm + 3 claws + thumb.
  function arm(S) {
    const sg = SGN[S], T = R.tr(0.97), sock = [T.p[0] - T.nd[0] * 0.1, T.p[1] - T.nd[1] * 0.1, sg * JD.sw], sp = pose["arm" + S] ?? {}, far = S !== nearS && view !== "front";
    const hp = handPose(sp.hand ?? "tuck"), name = typeof sp.hand === "string" ? sp.hand : sp.name ?? (Array.isArray(sp.hand) ? (sp.hand[2] < 0.5 ? sp.hand[0] : sp.hand[1]) : "tuck");
    const s2 = P2(sock), midX = S2(R.tr(0.9).p)[0], handSc = far ? 0.92 : 1, LU = JD.ua * k, maxD = 2 * LU * 0.96, minD = 0.35 * k;
    const gd = view === "side" ? [-Math.sign(sy) * 0.8, 0.6] : [Math.sign(s2[0] - midX || sg) * 0.8, 0.6];
    const ik = (w) => {
      let dx = w[0] - s2[0], dy = w[1] - s2[1], d = Math.hypot(dx, dy); const short = d > maxD + 0.02 * k;
      if (d < 1e-6) { dx = 0; dy = 1; d = 1; } const dc = clamp(d, minD, maxD); w = [s2[0] + dx / d * dc, s2[1] + dy / d * dc]; dx = w[0] - s2[0]; dy = w[1] - s2[1];
      const h = Math.sqrt(Math.max(0, LU * LU - dc * dc / 4)), nx = -dy / dc, ny = dx / dc; let sn = nx * gd[0] + ny * gd[1] >= 0 ? 1 : -1;
      let el = [s2[0] + dx / 2 + nx * h * sn, s2[1] + dy / 2 + ny * h * sn];
      if (el[1] < s2[1] - 0.08 * k && w[1] > s2[1]) { sn = -sn; el = [s2[0] + dx / 2 + nx * h * sn, s2[1] + dy / 2 + ny * h * sn]; }
      return { w, el, short };
    };
    const curlSide = (dir) => { const gx = view === "front" ? Math.sign(midX - s2[0]) * 0.6 : -Math.sign(sy) * (view === "back" ? -0.6 : 0.6); return sp.curl ?? (-Math.sin(dir) * gx + Math.cos(dir) >= 0 ? 1 : -1); };
    let Kk, dirT = null;
    if (sp.tip) {   // the claw tip ON a screen point: the wrist sits one hand behind it, the hand along the forearm (solved in a few rounds)
      let d0 = sp.dir != null ? sp.dir * D2R : Math.atan2(sp.tip[1] - s2[1], sp.tip[0] - s2[0]);
      for (let i = 0; i < 8; i++) { const H0 = handSvg([0, 0], d0, k, hp, curlSide(d0), "#000", null, handSc), tp = name === "tick" ? H0.tips[0] : H0.tip; Kk = ik([sp.tip[0] - tp[0], sp.tip[1] - tp[1]]); if (sp.dir != null || i === 7) break; const fa = Math.atan2(Kk.w[1] - Kk.el[1], Kk.w[0] - Kk.el[0]); d0 += 0.6 * Math.atan2(Math.sin(fa - d0), Math.cos(fa - d0)); }
      dirT = d0;
    } else if (sp.wrist || sp.hh) Kk = ik(sp.wrist ?? P2(sp.hh));
    else {   // the pose's own offset from the shoulder; facing or leaving the lens a hanging arm hangs long (elbow near the body, never akimbo)
      const q = sp.o ?? [0.04, -0.5, 0.52], w0 = P2([sock[0] - T.nd[0] * q[2] + T.a[0] * q[1], sock[1] - T.nd[1] * q[2] + T.a[1] * q[1], sock[2] + sg * q[0]]);
      const hang = ramp(1 - Math.abs(sy), 0.35, 0.75) * ramp((w0[1] - s2[1]) / k, 0, 0.3), dm = 1.72 * LU, dx = w0[0] - s2[0];
      if (hang > 0 && Math.hypot(dx, w0[1] - s2[1]) < dm) w0[1] = lerp(w0[1], s2[1] + Math.sqrt(Math.max(dm * dm - dx * dx, 0)), hang);
      Kk = ik(w0);
    }
    const el2 = Kk.el, w2 = Kk.w, short = Kk.short, fdA = Math.atan2(w2[1] - el2[1], w2[0] - el2[0]), fd = [Math.cos(fdA), Math.sin(fdA)];
    // the hand points along the forearm; `tuck` lets it hang (never more than 42 deg off the forearm)
    let dir = dirT ?? (sp.dir != null ? sp.dir * D2R : name === "tuck" ? Math.atan2(fd[1] * 0.5 + 0.8, fd[0] * 0.5) : fdA), dd = Math.atan2(Math.sin(dir - fdA), Math.cos(dir - fdA));
    if (dirT == null) dir = fdA + clamp(dd, -42 * D2R, 42 * D2R);
    const c = curlSide(dir), base = sil ?? (far ? mixc(COL.hide, COL.dark, 0.42) : COL.hide), H = handSvg(w2, dir, k, hp, c, sp.pale && !sil ? mixc(base, "#9a8aa8", sp.pale) : base, sil ? null : COL.dark, handSc);
    const secs = [disc(s2, 0.1 * k), disc(el2, 0.075 * k), disc(w2, 0.055 * k)], cap = skin([disc(s2, 0.17 * k, 12), disc(mix2(s2, el2, 0.3), 0.1 * k)]), capCol = sil ?? (view === "side" ? mixc(COL.hide, COL.shade, 0.75) : COL.hide);
    let out = sil ? path(skin(secs), sil) : (far ? "" : path(skin(secs, { grow: edgeW }), COL.dark)) + path(skin(secs), base);
    out += H.svg + (far ? "" : path(cap, capCol));   // the shoulder end lies under the chest
    if (!o.silent) {
      logArm({ owner: `${owner}.${S}`, shoulder: s2, elbow: el2, wrist: w2, k: 1, headH: k, headW: 0.62 * k, handLen: JD.hand * k * handSc, sleeveW: 0.18 * k, cuff: w2, glove: w2, midX, side: view === "side", creature: true, fore: 1, holding: !!sp.holds });
      logHand({ owner: `${owner}.${S}`, wrist: w2, tip: name === "tick" ? H.tips[0] : H.tip, grip: H.grip, pose: name, headH: k, big: true, holds: sp.holds, reach: sp.reach, touch: sp.touch?.id === "self" ? { ...sp.touch, id: owner } : sp.touch });   // "self" = meant to lie over his own head on screen
    }
    pts["hand" + S] = { wrist: w2, elbow: el2, tip: name === "tick" ? H.tips[0] : H.tip, tips: H.tips, thumb: H.thumb, short, dir: dir / D2R };
    return out;
  }

  // ---- wings (fan keys; the wing plane turns broadside to the lens as it spreads: wing.turn 0 = true to the body .. 1)
  function wing(S) {
    const sg = SGN[S], lead = Math.abs(sy) > 0.05 && Math.sign(sg * (cy >= -1e-9 ? 1 : -1)) === Math.sign(sy), W = { ...(pose.wing ?? {}), ...(pose[lead ? "wingLead" : "wingRear"] ?? {}), ...(pose["wing" + S] ?? {}) }, far = S !== nearS;
    if (Lf.finger && Lf.finger.side === S) { W.flex = [...(W.flex ?? [0, 0, 0, 0])]; W.flex[Lf.finger.i] = (W.flex[Lf.finger.i] ?? 0) + Lf.finger.a; }
    W.lift = (W.lift ?? 0) + 1.1 * Lf.breath; W.cloak ??= ramp(R.hip[1], 2.0, 3.8);
    const G = wingPts(W), u = ss(W.fan ?? 0), bs = cy >= -1e-9 ? 0 : yawD >= 0 ? 180 : -180, turn = W.turn ?? 0.8 * u;
    const psi = (bs + (yawD - bs) * (1 - turn)) * D2R, phi = G.phi * D2R, fx = -Math.sin(phi) * Math.sin(psi) + sg * Math.cos(phi) * Math.cos(psi);
    const T = R.tr(0.9), r2 = P2([T.p[0] + T.nd[0] * 0.3, T.p[1] + T.nd[1] * 0.3, sg * 0.22]), tau = (W.tilt ?? (R.lean - 15) * (1 - 0.7 * u) * (1 - 0.6 * G.drape)) * D2R * sy, ct = Math.cos(tau), sn = Math.sin(tau);
    const w2 = (p) => { const dx = k * fx * p[0], dy = -k * p[1]; return [r2[0] + dx * ct - dy * sn, r2[1] + dx * sn + dy * ct]; };
    const floorY = oy - 0.04 * k, el = w2(G.el), wr = w2(G.wr), tips = G.tips.map(w2), hemP = G.hem.map((p, i) => { const q = w2(p); return G.drape > 0 && q[1] > floorY && tips[i][1] < floorY ? mix2(tips[i], q, (floorY - tips[i][1]) / (q[1] - tips[i][1])) : q; }), fl = w2(G.flank), col = sil ?? (far ? COL.memS : COL.mem);
    // the hem: ONE concave arc per panel (0.35 deep at most) between the finger points, the points sharp
    const edge = (a, b) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.25 * k) return "L" + pt(b);
      let nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; const m0 = mix2(a, b, 0.5); if ((wr[0] - m0[0]) * nx + (wr[1] - m0[1]) * ny < 0) { nx = -nx; ny = -ny; }
      const dp = Math.min(0.35 * k, L * 0.28); return "Q" + pt([m0[0] + nx * dp * 2, m0[1] + ny * dp * 2]) + " " + pt(b);
    };
    let mem = "M" + pt(wr) + "L" + pt(hemP[0]) + edge(hemP[0], hemP[1]) + "ZM" + pt(wr) + "L" + pt(hemP[1]) + edge(hemP[1], hemP[2]) + "ZM" + pt(wr) + "L" + pt(hemP[2]) + edge(hemP[2], hemP[3]) + "Z";
    mem += "M" + pt(r2) + "L" + pt(el) + "L" + pt(wr) + "L" + pt(hemP[3]) + edge(hemP[3], fl) + "ZM" + pt(r2) + "Q" + pt(mix2(mix2(r2, wr, 0.5), el, 0.55)) + " " + pt(wr) + "L" + pt(el) + "Z";
    let out = path(mem, col), bones = "";
    const bone = (a, b, ra, rb, bow = 0) => { const m = mix2(a, b, 0.5), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return skin([disc(a, ra * k, 8), disc([m[0] - (b[1] - a[1]) / L * bow * k, m[1] + (b[0] - a[0]) / L * bow * k], (ra + rb) / 2 * k, 8), disc(b, rb * k, 6)]); };
    tips.forEach((tp, i) => { bones += bone(wr, tp, 0.032, 0.02, 0.05 * u * Math.sign(fx || 1) * (i < 2 ? -1 : 1)); });   // finger lines 0.06
    let ribs = ""; if (G.drape > 0.05) tips.forEach((tp, i) => { if (i) ribs += "M" + pt(tp) + "L" + pt(hemP[i]); });
    bones += bone(r2, el, 0.055, 0.045) + bone(el, wr, 0.045, 0.04) + skin([disc(wr, 0.052 * k, 8)]);
    const ra = Math.atan2(wr[1] - el[1], wr[0] - el[0]), hook = clawD(wr, ra - Math.sign(fx || 1) * 1.1, JD.wing.hook * k, 0.034 * k, 0.9, Math.sign(fx || 1));
    if (sil) out += path(bones, sil) + path(hook.d, sil);
    else {
      out += line(ribs, far ? COL.dark : COL.shade, 0.035 * k);
      if (detail && k >= 40) {   // 3 branch veins a panel
        let v = ""; const hems = [[hemP[0], hemP[1]], [hemP[1], hemP[2]], [hemP[2], hemP[3]], [hemP[3], fl]];
        hems.forEach(([a, b], i) => { for (let j = 0; j < 3; j++) { const f0 = 0.34 + 0.2 * j, p0 = mix2(wr, a, f0), p1 = mix2(p0, mix2(a, b, 0.3 + 0.22 * j), 0.62), c = mix2(p0, mix2(wr, b, f0 + 0.1), 0.35); v += "M" + pt(p0) + "Q" + pt(c) + " " + pt(p1); } });
        out += line(v, far ? COL.dark : COL.shade, 0.02 * k, ` opacity="${n(0.35 + 0.5 * u)}"`);
      }
      const bc = far ? COL.dark : COL.shade;
      out += path(bones, bc) + path(hook.d, bc) + (rim ? (far ? "" : line("M" + pt(r2) + "L" + pt(el) + "L" + pt(wr), rim.col, rimW, ' opacity="0.85"')) : far ? "" : line("M" + pt(el) + "L" + pt(wr) + "L" + pt(tips[0]), mixc(COL.mane, "#8a7a9a", 0.4), 0.014 * k, ' opacity="0.7"'));
    }
    if (st.emberHem > 0.02 && !sil) out += line("M" + pt(hemP[2]) + edge(hemP[2], hemP[3]) + edge(hemP[3], fl), COL.fleck, 0.1 * k * st.emberHem, ` opacity="${n(0.9 * st.emberHem)}"`);
    if (o.keepOut?.length && !far) { const id = (o.id ?? "jd") + "ko" + S; out = `<clipPath id="${id}"><path clip-rule="evenodd" d="M-9999,-9999H19999V19999H-9999Z${o.keepOut.map((c) => poly(disc([c.x ?? c[0], c.y ?? c[1]], c.r ?? 0.6 * at.k, 16).pts)).join("")}"/></clipPath><g clip-path="url(#${id})">${out}</g>`; }
    pts["wing" + S] = { root: r2, elbow: el, wrist: wr, tips, hemPts: hemP, hem: hemP.reduce((a, p) => Math.max(a, p[1]), -1e9) };
    return out;
  }

  // ---- tail: 4.5 long, 0.16 -> 0.06 wide, forked (two bare prongs 0.45 long, tips 0.36 apart)
  function tail() {
    const T = R.tr(-0.1), b = add(T.p, mul(T.nd, 0.2)), tl = pose.tail ?? {}, N = 18, wv = tl.wave ?? 1; let P = [S2(b)];
    if (tl.to) {   // the fork root ON a screen point: one smooth curve of the tail's length (short when the point is out of reach)
      const p0 = P[0], Lk = JD.tail * k * 0.97; let p3 = tl.to; const ch = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]); if (ch > Lk) p3 = mix2(p0, p3, Lk / ch);
      const cl = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) || 1, nx = -(p3[1] - p0[1]) / cl * (tl.bow ?? 1), ny = (p3[0] - p0[0]) / cl * (tl.bow ?? 1);
      const curve = (bg) => { const c1 = [p0[0] + (p3[0] - p0[0]) * 0.3 + nx * bg, p0[1] + (p3[1] - p0[1]) * 0.3 + ny * bg + bg * 0.3], c2 = [p0[0] + (p3[0] - p0[0]) * 0.75 + nx * bg, p0[1] + (p3[1] - p0[1]) * 0.75 + ny * bg + bg * 0.3], out = []; for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u; out.push([v * v * v * p0[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * p3[1]]); } return out; };
      const lenOf = (Q) => Q.reduce((a, p, i) => i ? a + Math.hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]) : 0, 0);
      let lo = 0, hi = 4 * k; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (lenOf(curve(m)) < Lk) lo = m; else hi = m; }
      P = curve(lo).map((q) => [q[0], Math.min(q[1], oy - 0.05 * k)]);
    } else {
      let q = [b[0], b[1], 0];
      for (let i = 1; i <= N; i++) { const u = (i - 0.5) / N, th = (75 - (tl.lift ?? 0) - 135 * (tl.curl ?? 1) * ss((u - 0.3) / 0.7) + 6 * wv * Math.sin(Lf.tail - u * 5) * u) * D2R; q = [q[0] - Math.cos(th) * JD.tail / N, Math.max(q[1] - Math.sin(th) * JD.tail / N, 0.06), (tl.side ?? 0) * Math.sin(u * Math.PI / 2)]; P.push(P2(q)); }
    }
    const secs = P.map((p, i) => disc(p, lerp(0.08, 0.03, i / N) * k, 8)), e = P[N], e0 = P[N - 2], ea = Math.atan2(e[1] - e0[1], e[0] - e0[0]), tw = (Lf.fork + (tl.twitch ?? 0)) * D2R;
    const pr = forkD(e, ea, k, tw);
    const d = (g) => skin(secs, g) + pr[0].d + pr[1].d, base = sil ?? COL.hide;
    pts.fork = e; pts.forkTips = [pr[0].tip, pr[1].tip]; pts.tailBase = P[0];
    return (sil ? "" : line(d(), COL.dark, edgeW * 1.6)) + path(d(), base);
  }

  // ---- neck + mane
  const neckSecs = R.neck.map((N) => { const [ry, rz, off] = NECK(N.u); return ringS([N.p[0] - N.nd[0] * off, N.p[1] - N.nd[1] * off], mul(N.nd, ry), rz); });
  Lr.neck = part(neckSecs, "hide", { shade: 0.6, edge: view !== "back" });
  { const N0 = R.neck[0], [ry0, , off0] = NECK(0); pts.withers = S2([N0.p[0] + N0.nd[0] * (ry0 - off0), N0.p[1] + N0.nd[1] * (ry0 - off0)]); pts.neckLow = S2([N0.p[0] - N0.nd[0] * (ry0 + off0), N0.p[1] - N0.nd[1] * (ry0 + off0)]); }
  if (rim && view === "side") Lr.neck += rimLine(R.neck.map((N) => { const [ry, , off] = NECK(N.u); return S2([N.p[0] + N.nd[0] * (ry - off), N.p[1] + N.nd[1] * (ry - off)]); }), R.neck.map((N) => { const [, , off] = NECK(N.u); return S2([N.p[0] - N.nd[0] * off, N.p[1] - N.nd[1] * off]); }));
  {
    const lag = st.lag ?? [0, 0]; let m = "", fl = "";
    for (let i = 10; i >= 0; i--) {
      const alt = i % 2 ? 1 : -1, w = (0.22 + 0.12 * hash(i, 11)) * 1.5, ln = w * 1.9;
      let b3, d3;
      if (i === 0) { b3 = R.hl(-0.14, 0.2, 0); d3 = unit(add(mul(R.ax, -0.8), mul(R.dv, 0.45))); }
      else { const N = R.neck[Math.round((1 - (i - 1) / 9) * 10)], [ry, rz] = NECK(N.u); b3 = [N.p[0] + N.nd[0] * ry * 0.8, N.p[1] + N.nd[1] * ry * 0.8, alt * rz * 0.75]; d3 = unit([N.nd[0] * 0.75 - N.a[0] * 0.65, N.nd[1] * 0.75 - N.a[1] * 0.65, alt * 0.5]); }
      const b = P2(b3), t0 = P2(add(b3, mul(d3, ln))), tp = [t0[0] + lag[0] * k * (0.35 + 0.06 * i), t0[1] + lag[1] * k * (0.35 + 0.06 * i) + 0.02 * k * Lf.breath];
      const L = Math.hypot(tp[0] - b[0], tp[1] - b[1]) || 1, px = -(tp[1] - b[1]) / L * w * k, py = (tp[0] - b[0]) / L * w * k, q = (f, sd) => [b[0] + (tp[0] - b[0]) * f + px * sd, b[1] + (tp[1] - b[1]) * f + py * sd];
      m += path("M" + pt(q(0, -0.5)) + "Q" + pt(q(0.5, -0.8)) + " " + pt(tp) + "Q" + pt(q(0.55, 0.6)) + " " + pt(q(0, 0.5)) + "Z", sil ?? (i % 2 ? COL.mane : mixc(COL.mane, COL.shade, 0.45)));
      if (st.flecks && !sil && i % 2 === 1 && k >= 40) { const c = q(0.55, -0.05), r = 0.035 * k * (0.8 + 0.4 * hash(Math.floor((s.t ?? 0) * 7) + i, 12)); fl += path("M" + pt([c[0], c[1] - r * 1.5]) + "L" + pt([c[0] + r, c[1]]) + "L" + pt([c[0], c[1] + r * 1.5]) + "L" + pt([c[0] - r, c[1]]) + "Z", COL.fleck); }
    }
    Lr.mane = m + fl;
  }

  // ---- head: skull + jaw (lofts), mouth, teeth, eyes, nostril, horns, ears
  const M = mouthOf(st.mouth), jawA = (M.jaw + (pose.jaw ?? 0)) * D2R, E = eyeOf(st.eye), earV = earOf(st.ears);
  const hl = R.hl, jl = (x, y) => { const dx = x - JAWPIV[0], dy = y - JAWPIV[1], c = Math.cos(jawA), sn = Math.sin(jawA); return [JAWPIV[0] + dx * c + dy * sn, JAWPIV[1] - dx * sn + dy * c]; };
  const jUp = add(mul(R.ax, Math.sin(jawA)), mul(R.dv, Math.cos(jawA)));
  const skullSecs = [], jawSecs = [];
  const prs = st.press ?? 0, px = (x) => x > 1.4 ? 1.4 + (x - 1.4) * (1 - 0.27 * prs) : x;   // press 1 = the nose 0.08 flat on a pane
  for (let i = 0; i <= 14; i++) { const x = -0.2 + i * (1.9 / 14), [yc, ry, rz] = SKULL(x), w = 1 + 0.16 * prs * ramp(x, 1.35, 1.6); skullSecs.push(ring(hl(px(x), yc), mul(R.dv, ry * w), mul(R.lt, rz * w))); }
  for (let i = 0; i <= 9; i++) { const x = 0.12 + i * (1.48 / 9), [yc, ry, rz] = JAW(x), q = jl(x, yc); jawSecs.push(ring(hl(q[0], q[1]), mul(jUp, ry), mul(R.lt, rz))); }
  const sideVis = (sg) => dot(mul(R.lt, sg), cam);
  function eye(sg) {
    const A = hl(0.42, 0.165, sg * 0.235), vis = dot(unit(add(mul(R.dv, 0.42), mul(R.lt, sg * 0.9))), cam);
    if (vis < -0.3 || (sil && !st.silEyes)) return "";
    const c = P2(A), tl = E.tilt * D2R, e3 = unit(add(add(mul(R.ax, -Math.cos(tl)), mul(R.dv, Math.sin(tl))), mul(R.lt, sg * 0.75))), q = P2(add(A, e3)), pl = Math.hypot(q[0] - c[0], q[1] - c[1]) / k;
    const uu = [(q[0] - c[0]) / (pl * k || 1), (q[1] - c[1]) / (pl * k || 1)], dq = P2(add(A, R.dv)); let vv = [-uu[1], uu[0]]; if ((dq[0] - c[0]) * vv[0] + (dq[1] - c[1]) * vv[1] < 0) vv = [-vv[0], -vv[1]];
    const Lh = JD.eyeW * k * (vis > 0.35 ? 1 : clamp(pl * 1.2, 0.5, 1)) * (st.eyeScale ?? 1), hu = lerp(-0.12, 0.06, E.lid) * k, hlo = 0.12 * k;
    const at2 = (a, b) => [c[0] + uu[0] * a + vv[0] * b, c[1] + uu[1] * a + vv[1] * b], I = at2(-Lh / 2, 0), O = at2(Lh / 2, 0), lower = "Q" + pt(at2(0.04 * Lh, -hlo)) + " " + pt(I);
    if (E.lid < 0.08) return line("M" + pt(O) + "Q" + pt(at2(0.04 * Lh, -hlo * 0.55)) + " " + pt(I), COL.dark, 0.022 * k);
    const d = "M" + pt(I) + "Q" + pt(at2(-0.05 * Lh, hu)) + " " + pt(O) + lower + "Z", ember = mixc(COL.eye, COL.hide, E.dim * 0.5);
    let out = (sil || k < 45 ? "" : line(d, COL.eye, 0.075 * k, ' opacity="0.22"')) + line(d, COL.dark, 0.03 * k) + path(d, ember);
    const open = (hu + hlo) / 2, cr = Math.min(E.c / 2 * k * Lf.eye * (1 - E.dim), open * 0.42);
    if (cr > 0.4) { const cc = at2((E.look ?? 0) * k * (sg * cy >= 0 ? 1 : 1), (hu - hlo) / 4); out += `<circle cx="${n(cc[0])}" cy="${n(cc[1])}" r="${cr.toFixed(2)}" fill="${COL.eyeC}"/>`; }
    if (E.wet > 0.05) out += line("M" + pt(at2(Lh * 0.42, -hlo * 0.16)) + "Q" + pt(at2(0.04 * Lh, -hlo * 1.2)) + " " + pt(at2(-Lh * 0.42, -hlo * 0.16)), COL.wet, 0.05 * k, ` opacity="${n(E.wet * 0.9)}"`);
    if (sg === SGN[nearS] || !pts.eye) pts.eye = c; pts["eye" + (sg > 0 ? "L" : "R")] = c;
    return out;
  }
  function horn(sg) {
    // 1.0 along the curl (10 steps), from HORN0 deg behind the skull's dorsal line round another 105 deg (a 105 deg arc back over the poll), splayed 25 deg outward;
    // seen from the side the far horn sits 0.12 forward so two read
    const NH = 10, fwd = sg === -SGN[nearS] ? 0.12 * ramp(Math.abs(dot(R.lt, cam)), 0.45, 0.85) : 0, sp = 25 * D2R; let q = hl(0.0 + fwd, 0.3, sg * 0.13); const C = [P2(q)];
    for (let i = 0; i < NH; i++) { const th = ((pose.horn ?? HORN0) + 105 * (i + 0.5) / NH) * D2R, d = add(mul(add(mul(R.dv, Math.cos(th)), mul(R.ax, -Math.sin(th))), Math.cos(sp)), mul(R.lt, sg * Math.sin(sp))); q = add(q, mul(d, 1.0 / NH)); C.push(P2(q)); }
    const rad = (u) => lerp(0.1, 0.025, Math.pow(u, 0.8)) * k, secs = C.map((p, i) => disc(p, rad(i / NH), 8)); let out = sil ? path(skin(secs), sil) : path(skin(secs, { grow: edgeW * 0.8 }), COL.dark) + path(skin(secs), COL.horn), b = "";
    for (let j = 1; j <= 5; j++) { const g = j * NH / 5.6, i = Math.floor(g), p = mix2(C[i], C[i + 1], g - i), a = Math.atan2(C[i + 1][1] - C[i][1], C[i + 1][0] - C[i][0]) + Math.PI / 2, r = rad(g / NH); b += "M" + pt([p[0] - Math.cos(a) * r, p[1] - Math.sin(a) * r]) + "L" + pt([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]); }
    if (sil) { if (st.silEyes) out += line("M" + C.map(pt).join("L"), COL.horn, 0.03 * k, ' opacity="0.8"'); } else if (k >= 30) out += line(b, COL.band, 0.035 * k);
    (pts.hornTips ??= []).push(C[NH]); { const top = C.reduce((a, p) => p[1] < a[1] ? p : a, C[0]); if (!pts.hornTop || top[1] < pts.hornTop[1]) pts.hornTop = top; } return out;
  }
  function ear(sg, S) {
    let v = st["ear" + S] ? earOf(st["ear" + S]) : earV; const fk = Lf.ear && Lf.ear.side === S ? Lf.ear.a * D2R : 0;
    const d3 = unit(add(add(add(mul(R.ax, v[0] - fk * 0.6), mul(R.dv, v[1] + fk)), mul(R.lt, sg * v[2])), [0, -(v[3] ?? 0), 0])), b3 = hl(0.1, 0.17, sg * 0.21), b = P2(b3), t0 = P2(add(b3, mul(d3, 0.7)));
    let L = Math.hypot(t0[0] - b[0], t0[1] - b[1]); const tp = L < 0.3 * k ? [b[0] + (L > 1 ? (t0[0] - b[0]) / L : sg * cy) * 0.3 * k, b[1] + (L > 1 ? (t0[1] - b[1]) / L : -0.5) * 0.3 * k] : t0; L = Math.max(L, 0.3 * k);
    const px = -(tp[1] - b[1]) / L * 0.115 * k, py = (tp[0] - b[0]) / L * 0.115 * k, q = (f, sd) => [b[0] + (tp[0] - b[0]) * f + px * sd, b[1] + (tp[1] - b[1]) * f + py * sd];
    const d = "M" + pt(q(0, -0.6)) + "Q" + pt(q(0.4, -1.5)) + " " + pt(tp) + "Q" + pt(q(0.45, 1.5)) + " " + pt(q(0, 0.6)) + "Z";
    (pts.earTips ??= []).push(tp);
    return sil ? path(d, sil) : line(d, COL.dark, edgeW * 1.4) + path(d, COL.hide) + path("M" + pt(q(0.12, -0.2)) + "Q" + pt(q(0.45, -0.7)) + " " + pt(q(0.82, 0)) + "Q" + pt(q(0.45, 0.6)) + " " + pt(q(0.12, 0.2)) + "Z", COL.shade);
  }
  {
    const nS = SGN[nearS], fS = -nS; let h = "";
    h += ear(fS, farS) + horn(fS);
    if (jawA > 0.05) {   // open mouth: the dark inside, then ONE upper row of 14 teeth
      const q = []; for (let i = 0; i <= 6; i++) { const x = lerp(MOUTH0 - 0.22, 1.58, i / 6), [yc, ry, rz] = SKULL(x), [jc, jr] = JAW(Math.min(x, 1.6)), lo = jl(x, jc + jr * 0.6), z = rz * 0.8; q.push({ pts: [P2(hl(x, yc - ry * 0.8, z)), P2(hl(x, yc - ry * 0.8, -z)), P2(hl(lo[0], lo[1], z)), P2(hl(lo[0], lo[1], -z))], c: [0, 0], r: 1 }); }
      h += path(skin(q), sil ?? COL.mouth);
    }
    const jawSvg = part(jawSecs, "hide", { edge: true, shade: 0.5, noRim: true });
    let teeth = "";
    if (jawA > 0.05 && M.teeth > 0.3 && !sil) for (const sg of [fS, nS]) {
      if (sideVis(sg) < -0.25) continue;
      for (let i = 0; i < 14; i++) { const x0 = lerp(MOUTH0 + 0.02, 1.62, i / 14), x1 = lerp(MOUTH0 + 0.02, 1.62, (i + 1) / 14), xm = (x0 + x1) / 2, e = (x) => { const [yc, ry, rz] = SKULL(x); return [yc - ry * 0.93, rz * 0.82]; }, a = e(x0), b = e(x1), m = e(xm), hgt = JD.tooth * (i > 10 ? 1.25 : 1) * M.teeth;
        teeth += "M" + pt(P2(hl(x0, a[0], sg * a[1]))) + "L" + pt(P2(hl(xm, m[0] - hgt, sg * m[1]))) + "L" + pt(P2(hl(x1, b[0], sg * b[1]))) + "Z"; }
    }
    h += jawSvg + path(teeth, COL.tooth) + part(skullSecs, "hide", { edge: true, shade: 0.55 });
    if (rim && Math.abs(dot(R.dv, cam)) < 0.6) { const P = [], C = []; for (let i = 0; i <= 10; i++) { const x = -0.16 + i * 0.1, [yc, ry] = SKULL(x); P.push(P2(hl(px(x), yc + ry))); C.push(P2(hl(px(x), yc))); } h += rimLine(P, C); }   // skull top + brow
    if (detail) for (const sg of [fS, nS]) {
      const sv = sideVis(sg); if (sv < 0.05 && !(view !== "side" && sv > -0.35)) continue;
      // mouth line (lipless, 0.9 from the tip) and the nostril comma (flares 30 % on the breath / wide in a scream)
      const zz = (x) => SKULL(x)[2] * 0.86 * sg;
      const fl = 1 + 0.3 * Lf.breath + (M.teeth > 0.5 ? 0.5 : 0), nz = (a, b) => P2(hl(1.57 + a * fl, 0.03 + b * fl, zz(1.5) * 0.92));
      h += line("M" + pt(nz(-0.035, 0.045)) + "Q" + pt(nz(0.05, 0.04)) + " " + pt(nz(0.035, -0.02)) + "Q" + pt(nz(0, -0.05)) + " " + pt(nz(-0.02, -0.01)), COL.dark, 0.028 * k);
    }
    h += eye(fS) + eye(nS);
    if (st.drop != null && !sil) {   // ONE tear: from the inner eye corner 0.5 down the muzzle, 0.09 wide x 0.14 high, leaving a track
      const u = clamp(st.drop, 0, 1), tp = (v) => P2(hl(0.56 + 0.5 * v, 0.13 - 0.13 * v, SGN[nearS] * SKULL(0.56 + 0.5 * v)[2] * 0.92)), p = tp(u), w = 0.045 * k, hh2 = 0.14 * k; let tr = "M" + pt(tp(0)); for (let i = 1; i <= 6; i++) tr += "L" + pt(tp(u * i / 6));
      if (u > 0.04) h += line(tr, COL.cold, 0.025 * k, ' opacity="0.6"');
      h += `<path d="M${n(p[0])},${n(p[1] - hh2 * 0.62)}C${n(p[0] + w * 0.35)},${n(p[1] - hh2 * 0.2)} ${n(p[0] + w)},${n(p[1])} ${n(p[0] + w)},${n(p[1] + hh2 * 0.08)}A${n(w)},${n(w)} 0 0 1 ${n(p[0] - w)},${n(p[1] + hh2 * 0.08)}C${n(p[0] - w)},${n(p[1])} ${n(p[0] - w * 0.35)},${n(p[1] - hh2 * 0.2)} ${n(p[0])},${n(p[1] - hh2 * 0.62)}Z" fill="${COL.wet}" stroke="${COL.cold}" stroke-width="${n(0.02 * k)}"/>`;
    }
    const eN = ear(nS, nearS); h += horn(nS) + eN;
    Lr.head = h; Lr.ears = ear(fS, farS) + eN; pts.earTips = pts.earTips.slice(0, 2); pts.hornTips = pts.hornTips.slice(0, 2);
  }
  pts.muzzle = P2(hl(px(MUZ), -0.03)); pts.nose = P2(hl(px(1.66), 0.04)); pts.jawRest = P2(hl(0.9, -0.38)); pts.poll = P2(hl(-0.12, 0.3)); pts.atlas = S2(R.atlas); pts.chin = P2(hl(...jl(1.55, -0.24))); pts.brow = P2(hl(0.6, 0.3)); pts.headC = P2(hl(0.75, -0.05));
  pts.mouth = P2(hl(1.3, -0.25)); { const a0 = P2(hl(0, 0)), ax1 = P2(hl(1, 0)), dv1 = P2(hl(0, 1)); pts.headX = [ax1[0] - a0[0], ax1[1] - a0[1]]; pts.headY = [dv1[0] - a0[0], dv1[1] - a0[1]]; pts.head0 = a0; } pts.headDir = (() => { const a = P2(hl(0, 0)), b = P2(hl(1, 0)); return Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R; })();

  Lr.farLeg = leg(farS); Lr.nearLeg = leg(nearS); Lr.farArm = arm(farS); Lr.nearArm = arm(nearS); Lr.tail = tail(); Lr.farWing = wing(farS); Lr.nearWing = wing(nearS);
  const hide = new Set(o.hide ?? s.hide ?? []), g = (name) => hide.has(name) ? "" : Lr[name];
  let back, mid, front; const J = (a) => a.map(g).join("");
  if (view === "back") { back = ""; mid = J(["farArm", "nearArm", "head", "neck", "farLeg", "trunk", "nearLeg", "mane", "tail"]); front = J(["farWing", "nearWing"]); }
  else if (view === "front") { back = J(["farWing", "nearWing", "tail"]); mid = J(["trunk", "farLeg", "nearLeg", "mane", "neck", "farArm", "nearArm", "head"]); front = ""; }
  else { back = J(["farWing", "tail"]); mid = J(["farLeg", "farArm", "trunk", "nearLeg", "mane", "neck", "head", "nearArm"]); front = g("nearWing"); }
  if (!o.silent && !hide.has("head")) {
    const a = P2(hl(0, 0)), b = P2(hl(1, 0));
    logHead({ owner, kind: "hangHead", head: pts.headC, rot: +(Math.atan2(b[0] - a[0], -(b[1] - a[1])) / D2R).toFixed(1), headH: JD.head * k, headW: JD.headD * k, jaw: pts.atlas, neckTop: pts.atlas, neckBase: S2(R.neck[0].p), k: 1, view: view === "back" ? "back" : view === "front" ? "front" : "side", hidden: true });
  }
  let cl = "", ca = "";
  if (o.clip) { const id = (o.id ?? "jd") + "clip", c = o.clip; cl = `<clipPath id="${id}">${typeof c === "string" ? `<path d="${c}"/>` : `<rect x="${n(c[0])}" y="${n(c[1])}" width="${n(c[2])}" height="${n(c[3])}"/>`}</clipPath>`; ca = ` clip-path="url(#${id})"`; }
  const wrap = (x, first) => x ? `${first ? cl : ""}<g class="jersey-devil"${ca}>${x}</g>` : "";
  if (st.silMix > 0.02 && !sil) { const Sx = draw(s, at0, { ...o, silent: true, clip: null, st: { ...(o.st ?? {}), sil: st.silCol ?? COL.dark, silEyes: true, silMix: 0 } }), op = ` opacity="${n(clamp(st.silMix, 0, 1))}"`; const ov = (a, b) => a || b ? a + `<g${op}>${b}</g>` : ""; back = ov(back, Sx.layers.all.back); mid = ov(mid, Sx.layers.all.mid); front = ov(front, Sx.layers.all.front); }
  Lr.all = { back, mid, front };
  return { back: wrap(back, true), mid: wrap(mid, !back), front: wrap(front, !back && !mid), svg: wrap(back + mid + front, true), layers: Lr, pts, k, yaw: yawD, near: nearS, view, origin: [ox, oy] };
}
// where a named point (D.pts key: "muzzle", "poll", "hoofL", "fork", "eye", ...) lands for state s at `at`, without logging; and the `at` that puts it ON a screen point
export const pointAt = (s, at, name = "muzzle") => { const p = draw(s, at, { silent: true }).pts[name]; return p?.tip ?? p; };
export const atFor = (s, at, name, target) => { const p = pointAt(s, at, name); return { ...at, x: (at.x ?? 0) + target[0] - p[0], y: (at.y ?? 0) + target[1] - p[1] }; };

// ---------- poses + blending ----------
const TUCK = { o: [0.04, -0.5, 0.52], hand: "tuck" }, CLAW = { o: [0.3, 0.12, 0.92], hand: "spread" }, CLAWLOW = { o: [0.5, -0.55, 0.7], hand: "spread" };
const DEF = { hip: [0, 4.9], lean: 15, arch: 0, neck: 8, curl: 42, pitch: 55, headYaw: 0, roll: 0, jaw: 0, headShake: 0, horn: HORN0 };
export const POSES = {
  upright: { hip: [0, 4.9], lean: 8, arch: 0, neck: -12, curl: 30, pitch: 50, hoofL: { at: [-0.12, 0] }, hoofR: { at: [0.34, 0] } },                                   // poll 9.6 (never indoors)
  stand: { hip: [0, 4.1], lean: 38, arch: 14, neck: 38, curl: 32, pitch: 56, hoofL: { at: [-0.12, 0] }, hoofR: { at: [0.34, 0] } },                                     // hunched, poll 7.5
  rear: { hip: [-0.3, 4.6], lean: 30, arch: -8, neck: 38, curl: 30, pitch: 30, hoofL: { at: [-0.12, 0] }, hoofR: { at: [0.34, 0] } },                                   // poll 8.4, horn tips on the beams
  crouch: { fold: true, hip: [0, 1.22], lean: 60, arch: 34, neck: 77, curl: -22, pitch: 26, hoofL: { at: [1.2, 0] }, hoofR: { at: [1.5, 0] }, wing: { fan: 0.08, lift: 16 }, tail: { lift: 30, curl: 0.8 } },   // horn tips 3.9
  curled: { fold: true, hip: [-1.1, 1.35], lean: 76, arch: 50, neck: 100, curl: 55, pitch: 125, hoofL: { at: [-0.1, 0] }, hoofR: { at: [0.3, 0] } },                   // in the bundle
  lap: { fold: true, hip: [0, 1.2], lean: 62, arch: 26, neck: 97, curl: 8, pitch: 14, hoofL: { at: [1.15, 0] }, hoofR: { at: [1.45, 0] }, tail: { lift: 40, curl: 0.9 } },   // head on a lap 1.6 hh up
};
const mixV = (a, b, u) => a == null ? b : b == null ? a : Array.isArray(a) ? a.map((v, i) => lerp(v, b[i] ?? v, u)) : typeof a === "number" && typeof b === "number" ? lerp(a, b, u) : u < 0.5 ? a : b;
const mixObj = (a = {}, b = {}, u) => { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = a[key] == null || b[key] == null ? (key === "fan" || key === "lift" || key === "beat" || key === "side" || key === "vee" || key === "trail" || key === "dh" || key === "dr" ? mixV(a[key] ?? 0, b[key] ?? 0, u) : key === "size" ? mixV(a[key] ?? 1, b[key] ?? 1, u) : u < 0.5 ? a[key] : b[key]) : mixV(a[key], b[key], u); return o; };
const mixArm = (a = TUCK, b = TUCK, u) => (a.o || !Object.keys(a).some((x) => x === "tip" || x === "wrist" || x === "hh")) && (b.o || !Object.keys(b).some((x) => x === "tip" || x === "wrist" || x === "hh")) ? { ...(u < 0.5 ? a : b), o: mixV(a.o ?? TUCK.o, b.o ?? TUCK.o, u), hand: [a.hand ?? "tuck", b.hand ?? "tuck", u], name: u < 0.5 ? (typeof a.hand === "string" ? a.hand : a.name) : (typeof b.hand === "string" ? b.hand : b.name) } : u < 0.5 ? a : b;
export function mixPose(a, b, u) {
  const o = {}, hoofD = { L: [-0.08, 0], R: [0.3, 0] };
  for (const key of new Set([...Object.keys(DEF), ...Object.keys(a), ...Object.keys(b)])) {
    if (key.startsWith("hoof")) o[key] = { at: mixV(a[key]?.at ?? hoofD[key[4]], b[key]?.at ?? hoofD[key[4]], u), ang: lerp(a[key]?.ang ?? 0, b[key]?.ang ?? 0, u), plant: u < 0.5 ? a[key]?.plant : b[key]?.plant };
    else if (key.startsWith("arm")) o[key] = mixArm(a[key], b[key], u);
    else if (key.startsWith("wing") || key === "tail") o[key] = mixObj(a[key], b[key], u);
    else if (key === "fold") o.fold = !!(a.fold || b.fold);
    else o[key] = mixV(a[key] ?? DEF[key], b[key] ?? DEF[key], u);
  }
  return o;
}
// crossfade two states (pose numbers, faces, hands, yaw, scale): J.blend(a, b, u)
export function blend(A, B, u) {
  u = clamp(u, 0, 1); if (u <= 0) return A; if (u >= 1) return B;
  const f = (key, d) => [A.st?.[key] ?? d, B.st?.[key] ?? d, u];
  return { ...B, pose: mixPose(A.pose ?? {}, B.pose ?? {}, u), st: { ...(u < 0.5 ? A.st : B.st), eye: f("eye", "glare"), mouth: f("mouth", "shut"), ears: f("ears", "rest") }, yaw: lerp(A.yaw ?? 90, B.yaw ?? 90, u), s: lerp(A.s ?? 1, B.s ?? 1, u), walk: lerp(A.walk ?? 0, B.walk ?? 0, u), stretch: lerp(A.stretch ?? 0, B.stretch ?? 0, u) };
}
// keys [[frame, value | [values], ease?], ...] -> value at frame f ("out" = fast start, "in" = slow start, "lin"; default smooth)
function kf(f, keys) {
  const m = keys.length; if (f <= keys[0][0]) return keys[0][1]; if (f >= keys[m - 1][0]) return keys[m - 1][1];
  let i = 0; while (keys[i + 1][0] < f) i++;
  const e = keys[i + 1][2], r = (f - keys[i][0]) / (keys[i + 1][0] - keys[i][0]), u = e === "lin" ? r : e === "out" ? 1 - (1 - r) * (1 - r) : e === "in" ? r * r : ss(r), a = keys[i][1], b = keys[i + 1][1];
  return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u);
}
const kfP = (f, keys) => {   // pose keys [[frame, pose, ease?], ...]
  const m = keys.length; if (f <= keys[0][0]) return keys[0][1]; if (f >= keys[m - 1][0]) return keys[m - 1][1];
  let i = 0; while (keys[i + 1][0] < f) i++;
  const e = keys[i + 1][2], r = (f - keys[i][0]) / (keys[i + 1][0] - keys[i][0]), u = e === "lin" ? r : e === "out" ? 1 - (1 - r) * (1 - r) : e === "in" ? r * r : ss(r);
  return mixPose(keys[i][1], keys[i + 1][1], u);
};
// a hoof on its steps: x0 = world X at the start, steps [[f0, f1, x1, lift 0.35], ...] -> { at: [x - walk, y], ang }
const stepAt = (f, x0, steps, walk = 0) => {
  let x = x0, y = 0, ang = 0;
  for (const [f0, f1, x1, h = 0.35] of steps) { if (f >= f1) { x = x1; continue; } if (f > f0) { const u = (f - f0) / (f1 - f0); x = lerp(x, x1, ss(u)); y = h * Math.sin(Math.PI * u); ang = 28 * Math.sin(Math.PI * u); } break; }
  return { at: [x - walk, y], ang };
};
// figure point (sagittal [X, Y]) of a screen point for a figure at `at` facing yaw (needs |sin yaw| >= 0.3)
export const toFig = (at, yaw, q, sc = 1, walk = 0) => { const sy = Math.sin(yaw * D2R), k = at.k * sc; return [(q[0] - at.x) / (k * (Math.abs(sy) < 0.3 ? 0.3 * Math.sign(sy || 1) : sy)) - walk / sc, (at.y - q[1]) / k]; };
// bend trunk + neck (lean += q / 2, neck += q) until the head point hp (head axis coords, default the muzzle tip) is ON the figure point T; the head pitch follows
export function aim(pose, T, hp = [MUZ, -0.03]) {
  const P0 = { ...DEF, ...pose }, HL = Math.hypot(...hp), off = Math.atan2(hp[1], hp[0]);
  const at = (q) => rig({ ...P0, lean: clamp(P0.lean + q / 2, -8, 82), neck: clamp(P0.neck + q, -45, 118) }).atlas, d = (q) => Math.hypot(T[0] - at(q)[0], T[1] - at(q)[1]) - HL;
  let q = 0, best = Math.abs(d(0)), found = false;
  for (let i = 1; i <= 30 && !found; i++) for (const sg of [1, -1]) { const a = sg * (i - 1) * 4, b = sg * i * 4; if (d(a) * d(b) <= 0) { let lo = a, hi = b; for (let j = 0; j < 20; j++) { const m = (lo + hi) / 2; if (d(lo) * d(m) <= 0) hi = m; else lo = m; } q = (lo + hi) / 2; found = true; break; } if (Math.abs(d(b)) < best) { best = Math.abs(d(b)); q = b; } }
  const A = at(q);
  return { ...pose, lean: clamp(P0.lean + q / 2, -8, 82), neck: clamp(P0.neck + q, -45, 118), pitch: (Math.atan2(-(T[1] - A[1]), T[0] - A[0]) + off) / D2R, short: !found };
}
const mk = (t, o, pose, st, x = {}) => ({ t: (o.t0 ?? 0) + t, pose, st: { eye: "glare", mouth: "shut", ears: "rest", ...(o.rim ? { rim: o.rim } : {}), ...(o.flecks ? { flecks: true } : {}), ...st }, yaw: o.yaw ?? 90 * (o.dir ?? 1), s: 1, walk: 0, ...(o.at ? { at: o.at } : {}), ...x });
// every exported move: mane lag (each tuft 2 f late) from where the atlas was 2 f ago
const mv = (fn) => (t, o = {}) => {
  const a = fn(t, o), b = fn(t - F(2), o), ya = Math.sin((a.yaw ?? 90) * D2R), pa = rig(a.pose).atlas, pb = rig(b.pose).atlas;
  a.st.lag = [clamp(((pb[0] * (b.s ?? 1) + (b.walk ?? 0)) - (pa[0] * (a.s ?? 1) + (a.walk ?? 0))) * ya, -0.5, 0.5), clamp(-(pb[1] * (b.s ?? 1) - pa[1] * (a.s ?? 1)), -0.5, 0.5)];
  return a;
};
const shake = (f, amp = 0.03) => amp * (Math.floor(f / 2) % 2 ? 1 : -1);

// ---------- MOVES ----------
export const stand = mv((t, o) => mk(t, o, { ...(o.upright ? POSES.upright : POSES.stand), armL: TUCK, armR: TUCK, wing: { fan: o.fan ?? 0 }, headYaw: o.headYaw ?? 0, ...(o.pose ?? {}) }, { eye: o.eye ?? "glare", mouth: o.mouth ?? "shut", ears: o.ears ?? "rest" }, { dur: 2 }));
export const idle = mv((t, o) => { const P = POSES.stand; return mk(t, o, { ...P, hip: [P.hip[0] + 0.05 * Math.sin(PI2 * t / 4.2), P.hip[1]], neck: P.neck + 2 * Math.sin(PI2 * t / 3.7), headYaw: (o.headYaw ?? 0) + 7 * Math.sin(PI2 * t / 5.3 + 1), armL: TUCK, armR: TUCK, wing: { fan: 0 } }, {}, { dur: 4 }); });
export const crouch = mv((t, o) => { const P = POSES.crouch; return mk(t, o, { ...P, hip: [P.hip[0], P.hip[1] + (o.top != null ? clamp(o.top - 3.9, -0.4, 0.6) : 0)], headYaw: o.headYaw ?? 0, armL: TUCK, armR: TUCK }, { eye: o.eye ?? "glare" }, { dur: 2 }); });
export const scream = mv((t, o) => { const f = t * 30, P = o.upright ? POSES.upright : POSES.rear; return mk(t, o, { ...P, pitch: 24, headShake: shake(f), armL: CLAW, armR: CLAW, wing: { fan: o.fan ?? 1 } }, { mouth: "scream", ears: "back", breathT: 1 }, { dur: 2 }); });

// shots 1-2 (for J.shadow): the neck + head leave the bundle's shadow, then the head swings 50 deg down to Mother; wingsOpenShadow goes on from its end
const SH0 = { hip: [-0.6, -1.7], lean: 12, arch: 0, neck: -2, curl: 30, pitch: 34, headYaw: 15, horn: 6, armL: TUCK, armR: TUCK, wing: { fan: 0, turn: 1, cloak: 0 } };   // head 15 deg off pure profile: two horns on the wall
const riseP = (f, o) => { const sw = (o.swing ?? 50) * ramp(f, 12, 40), up = 1 - kf(f, [[0, 1], [12, 0, "out"]]); return { ...SH0, hip: [SH0.hip[0], SH0.hip[1] - 2.9 * (1 - up)], neck: SH0.neck + 0.4 * sw, curl: SH0.curl + 0.1 * sw, pitch: SH0.pitch + 0.5 * sw }; };
const SHHIDE = ["trunk", "farLeg", "nearLeg", "farArm", "nearArm", "tail"];
export const riseShadow = mv((t, o) => { const f = t * 30; return mk(t, o, riseP(f, o), { ears: ["back", "rest", Math.sin(Math.PI * clamp((f - 30) / 6, 0, 1))] }, { dur: F(72), hide: [...SHHIDE, "farWing", "nearWing"] }); });
// the wings open as a V (wrists above the poll, the neck + head in bare wall between them), the neck straightens 22 deg, the wing on the side he faces opens flatter (the head stays in bare wall), the near arm reaches 1.6 hh toward Mother from f 6
const SHREACH = { o: [0, 0, 1.6], hand: "spread" };
export const wingsOpenShadow = mv((t, o) => { const f = t * 30, fan = kf(f, [[0, 0], [10, 1.06, "out"], [18, 1]]), R0 = riseP(72, o), up = ramp(f, 0, 10), arm = mixArm(TUCK, SHREACH, ramp(f, 6, 14));
  return mk(t, o, { ...R0, neck: R0.neck - 22 * up, pitch: R0.pitch - 9 * up, armL: arm, armR: arm, wing: { fan, turn: 1, cloak: 0, vee: 1, size: 0.93, lift: 8 * Math.sin(Math.PI * clamp(f / 14, 0, 1)) }, wingLead: { dh: -14, dr: -21 } }, { ears: "back" }, { dur: F(40), hide: SHHIDE.filter((x) => x !== "nearArm") }); });

// shot 4 (60 f): out of the bundle. at = where his hooves land on the quilt; face: [x, y] px = her face (the muzzle stops 0.6 hh short of it)
const burstCore = (t, o) => {
  const f = t * 30, s0 = o.s0 ?? 0.3, s1 = o.s1 ?? 0.8, sc = kf(f, [[0, 0.22], [5, s0], [6, s0], [20, s1]]), yaw = o.yaw ?? 90 * (o.dir ?? 1);
  const up = { hip: [-0.1, 4.45], lean: 14, arch: -4, neck: 2, curl: 34, pitch: 40, hoofL: { at: [-0.1, 0] }, hoofR: { at: [0.3, 0] } }, backP = { ...up, hip: [-0.3, 4.5], lean: 6, neck: -14, curl: 16, pitch: 4 };
  let thr = { ...up, hip: [0.1, 4.3], lean: 36, arch: 14, neck: 46, curl: 18, pitch: 40 };
  if (o.face && o.at) { const T = toFig(o.at, yaw, o.face, s1), A0 = rig({ ...DEF, ...thr }).atlas, dl = Math.hypot(T[0] - A0[0], T[1] - A0[1]) || 1; thr = aim(thr, [T[0] - (T[0] - A0[0]) / dl * 0.6 / s1, T[1] - (T[1] - A0[1]) / dl * 0.6 / s1]); }
  const P = kfP(f, [[6, POSES.curled], [20, up], [24, backP], [27, thr, "in"]]), fan = kf(f, [[2, 0], [12, 1.06, "out"], [16, 1]]);
  const pose = { ...P, fold: f < 24, headShake: f > 27 ? shake(f) / s1 : 0, armL: f < 23 ? mixArm(TUCK, CLAW, ramp(f, 10, 22)) : mixArm(CLAW, CLAWLOW, ramp(f, 23, 28)), armR: f < 23 ? mixArm(TUCK, CLAW, ramp(f, 12, 23)) : mixArm(CLAW, CLAWLOW, ramp(f, 23, 28)), wing: { fan, lift: kf(f, [[2, 0], [8, 34, "out"], [14, 12], [22, 4]]), size: s1 / sc }, tail: { lift: 30 * ramp(f, 6, 20), curl: 1 } };
  const S = mk(t, o, pose, { mouth: ["shut", "scream", ramp(f, 19, 25)], ears: ["rest", "back", ramp(f, 14, 20)], breathT: 1 }, { s: sc, dur: F(60), yaw });
  if (o.bundle && o.at) { const e = ramp(f, 4, 18), hp = pose.hip, k = o.at.k * sc, sy = Math.sin(yaw * D2R); S.at = { ...o.at, x: lerp(o.bundle[0] - hp[0] * k * sy, o.at.x, e), y: lerp(o.bundle[1] + hp[1] * k, o.at.y, e) }; }   // f 0-4 he is IN the bundle: the hip pivot starts there
  return S;
};
export const burst = mv(burstCore);

// shot 5 (54 f): wheel = turn 150 deg in 3 yaw steps of 4 f (tail whips the other way), 3 hoof steps of 5 f over `dist` hh, f 26-32 crouch with the wings folded,
// f 32-44 leap (stretch 8 %, one down beat), the fork is through the flue at f 52. chimneyUp = the same from f 26 with at = the hearth floor point he leaps from.
const wheelCore = (f, t, o, leapOnly) => {
  const yaw0 = o.yaw ?? -90 * (o.dir ?? 1), turn = o.turn ?? 150, dist = o.dist ?? 6, yaw = leapOnly ? yaw0 : yaw0 + turn * (ramp(f, 0, 4) + ramp(f, 4, 8) + ramp(f, 8, 12)) / 3;
  const walk = leapOnly ? 0 : dist * kf(f, [[11, 0], [26, 1, "lin"]]), wEnd = leapOnly ? 0 : dist, S = POSES.stand, fly = o.flue != null && o.at ? (o.at.y - o.flue[1]) / o.at.k : o.flueH ?? 6;
  const run = { ...S, hip: [0.1, 4.2], lean: 42, neck: 40, curl: 26, pitch: 50 }, cr = { ...S, fold: true, hip: [0.2, 2.9], lean: 54, arch: 24, neck: 50, curl: 10, pitch: 30 }, hy = f <= 32 ? 0 : (fly + 4.8 - 2.9) * Math.pow((f - 32) / 20, 1.5);
  const up = { ...S, fold: true, hip: [0.3, 2.9 + hy], lean: 6, arch: -6, neck: -4, curl: 14, pitch: 18 };
  const P = kfP(f, [[0, S], [11, run], [26, run], [32, cr], [37, up, "out"]]);
  // hooves: a hop on each yaw step, three strides, then both leave the floor at f 34 and trail
  let hL = stepAt(f, -0.12, [[0, 4, -0.12, 0.2], [8, 12, -0.12, 0.2], [16, 21, dist * 0.72 - 0.12, 0.45], [26, 30, dist - 0.2, 0.3]], walk), hR = stepAt(f, 0.34, [[4, 8, 0.34, 0.2], [11, 16, dist * 0.4 + 0.34, 0.45], [21, 26, dist + 0.34, 0.45]], walk);
  if (leapOnly) { hL = { at: [-0.2, 0], ang: 0 }; hR = { at: [0.34, 0], ang: 0 }; }
  if (f > 34) { const u = ramp(f, 34, 38), hp = P.hip; hL = { at: [lerp(hL.at[0], hp[0] - 0.5, u), lerp(0, hp[1] - 4.3, u)], ang: 55 * u, plant: false }; hR = { at: [lerp(hR.at[0], hp[0] - 0.15, u), lerp(0, hp[1] - 4.55, u)], ang: 60 * u, plant: false }; }
  // wings: never past fan 0.35 (the opening is 4.3 wide, the throat 1.6): the one beat = fan 0.35 -> 0.1 over f 32-38 while they sweep down along the body (trail), tips below the hooves by f 40
  const fan = kf(f, [[0, 0], [8, 0.35], [26, 0.2], [32, 0.35, "out"], [38, 0.1]]), trail = ramp(f, 32, 40);
  const pose = { ...P, hip: [P.hip[0], f <= 32 ? P.hip[1] + (f > 11 && f < 26 ? 0.12 * Math.abs(Math.sin(Math.PI * (f - 11) / 5)) : 0) : 2.9 + hy], hoofL: hL, hoofR: hR, armL: TUCK, armR: TUCK, wing: { fan, trail },
    tail: { side: leapOnly ? 0 : -Math.sign(turn) * 1.4 * Math.sin(Math.PI * clamp(f / 14, 0, 1)), lift: kf(f, [[0, 0], [12, 25], [32, 10], [38, -14]]), curl: kf(f, [[0, 1], [32, 0.8], [40, 0.04]]), wave: f > 34 ? 0.5 : 1 } };
  return mk(t, o, pose, { ears: ["rest", "back", ramp(f, 0, 6)], emberHem: ramp(f, 34, 38) * (1 - ramp(f, 46, 52)), breathT: 1 }, { yaw, walk, dur: F(leapOnly ? 28 : 54), s: o.from?.s != null ? lerp(o.from.s, 1, ramp(f, 0, 12)) : 1, stretch: 0.08 * ramp(f, 32, 38), wEnd });
};
export const wheel = mv((t, o) => { const s = wheelCore(t * 30, t, o, false); return o.from ? blend({ ...o.from, walk: 0, yaw: s.yaw }, s, ramp(t * 30, 0, 6)) : s; });
export const chimneyUp = mv((t, o) => wheelCore(26 + t * 30, t, o, true));

// shots 23-24. dropIn (30 f): at = the hearth floor point; he lands f 2-6 (hock squash 10 %), `sil` to f 20, then the cold rim. s.ash 0..1 = how strong the ash cloud is
// (draw J.ashCloud(t, { at, k }) over him).
export const dropIn = mv((t, o) => {
  const f = t * 30, C = crouch(0, o).pose, fall = kf(f, [[0, 6.5], [4, 0, "in"]]), sq = 0.13 * kf(f, [[4, 0], [6, 1, "out"], [12, 0]]);
  const pose = { ...C, hip: [C.hip[0], C.hip[1] + fall - sq], neck: C.neck + 30 * sq / 0.13 * 0.3, hoofL: { at: [C.hoofL.at[0], fall], ang: 30 * ramp(fall, 0, 1), plant: fall < 0.02 }, hoofR: { at: [C.hoofR.at[0], fall], ang: 30 * ramp(fall, 0, 1), plant: fall < 0.02 },
    wing: { fan: kf(f, [[0, 0.5], [5, 0.45], [12, 0.08]]), lift: kf(f, [[0, 40], [6, 30], [14, 16]]) }, tail: { lift: kf(f, [[0, 70], [8, 40], [16, 30]]), curl: 0.8 } };
  return mk(t, o, pose, { silMix: 1 - ramp(f, 20, 24), rim: o.rim ?? "cold" }, { dur: F(30), ash: kf(f, [[0, 0], [1, 1], [20, 1], [26, 0]]) });
});
// stepOut (60 f, DESIGN f 30-90): head ducks out, hooves over the kerb (f 42-52, f 56-66), rises to poll 7.5 by f 80. Travels 2.56 hh (s.walk).
export const stepOut = mv((t, o) => {
  const f = 30 + t * 30, C = crouch(0, o).pose, S = POSES.stand, W = 2.56, walk = W * kf(f, [[40, 0], [68, 1]]);
  const duck = { ...C, hip: [0.35, C.hip[1]], neck: C.neck + 14, curl: -30, pitch: 12 }, mid = { ...S, fold: true, hip: [0.1, 2.7], lean: 50, arch: 26, neck: 56, curl: 4, pitch: 34 };
  const P = kfP(f, [[30, C], [42, duck], [57, mid], [80, S]]);
  const pose = { ...P, fold: f < 76, hoofR: stepAt(f, C.hoofR.at[0], [[42, 52, W + 0.34, 0.55]], walk), hoofL: stepAt(f, C.hoofL.at[0], [[56, 66, W - 0.12, 0.55]], walk), armL: TUCK, armR: TUCK, wing: { fan: 0.08 * (1 - ramp(f, 50, 70)), lift: 16 * (1 - ramp(f, 50, 70)) }, tail: { lift: 30 * (1 - ramp(f, 56, 80)), curl: 0.9 } };
  return mk(t, o, pose, { rim: o.rim ?? "cold" }, { walk, dur: F(60) });
});
// shot 25 (72 f): f 4-10 back 0.3, f 10-18 up to poll 8.4 (o.top; horn tips on the beams) with the wings 0 -> 1 (fingers 3 f late), f 18-22 head back,
// f 22-25 the head comes DOWN: face: [x, y] px = her forehead, the muzzle stops 0.5 hh short of it. Hold with a head shake.
const rearDown = (o, yaw) => {
  let dn = { ...POSES.stand, hip: [0.05, 4.5], lean: 42, arch: 22, neck: 62, curl: 16, pitch: 58 };
  if (o.face && o.at) { const T = toFig(o.at, yaw, o.face), A0 = rig({ ...DEF, ...dn }).atlas, dl = Math.hypot(T[0] - A0[0], T[1] - A0[1]) || 1, gap = o.gap ?? 0.5; dn = aim(dn, [T[0] - (T[0] - A0[0]) / dl * gap, T[1] - (T[1] - A0[1]) / dl * gap]); }
  return dn;
};
const rearCore = (t, o) => {
  const f = t * 30, yaw = o.yaw ?? 90 * (o.dir ?? 1), S = POSES.stand, R0 = POSES.rear, top = clamp((o.top ?? 8.4) - 8.4, -0.6, 1.2);
  const bk = { ...S, hip: [-0.3, 4.25], lean: 38 }, upP = { ...R0, hip: [R0.hip[0], R0.hip[1] + top * 0.1], lean: R0.lean - top * 9, neck: R0.neck - top * 9 }, hb = { ...upP, lean: upP.lean - 6, neck: upP.neck - 16, curl: 14, pitch: -6 }, dn = rearDown(o, yaw);
  const P = kfP(f, [[4, S], [10, bk], [18, upP], [22, hb], [25, dn, "in"]]), lateF = -34 * (ramp(f, 10, 15) - ramp(f, 13, 21));
  const pose = { ...P, headShake: f > 25 ? shake(f) : 0, armL: f < 21 ? mixArm(TUCK, CLAW, ramp(f, 12, 20)) : mixArm(CLAW, CLAWLOW, ramp(f, 21, 26)), armR: f < 21 ? mixArm(TUCK, CLAW, ramp(f, 13, 21)) : mixArm(CLAW, CLAWLOW, ramp(f, 21, 26)), wing: { fan: kf(f, [[10, 0], [18, 1.05, "out"], [23, 1]]), lift: kf(f, [[10, 0], [16, 22], [25, 8]]), flex: [lateF, lateF, lateF, lateF] }, tail: { lift: 20 * ramp(f, 10, 18), curl: 1 } };
  return mk(t, o, pose, { mouth: ["shut", "scream", ramp(f, 18, 23)], ears: ["rest", "back", ramp(f, 14, 19)], breathT: 1, rim: o.rim ?? "cold", flecks: true }, { dur: F(72), yaw });
};
export const rearScream = mv(rearCore);
// shot 26 (60 f), from rearScream's hold (same options): the jaw closes 40 -> 22 shaking, `cry` mouth, the head sinks 0.3, ears out and down, eyes `wet`,
// wings 1 -> 0.6, ONE drop runs 0.5 down the muzzle f 30-50.
const cryCore = (t, o) => {
  const f = t * 30, B = rearCore(F(72), o), P = B.pose, u = ramp(f, 6, 20);
  const pose = { ...P, headShake: 0, lean: P.lean + 3 * u, neck: P.neck + 7 * u, pitch: P.pitch + 4 * u, roll: f < 8 ? 3 * (Math.floor(f / 2) % 2 ? 1 : -1) * (1 - f / 8) : 0, jaw: 0.25 * (Math.floor(f / 4) % 2) * u,
    armL: mixArm(CLAWLOW, TUCK, ramp(f, 10, 30)), armR: mixArm(CLAWLOW, TUCK, ramp(f, 12, 32)), wing: { fan: lerp(1, 0.6, ramp(f, 6, 40)), lift: 8 * (1 - ramp(f, 6, 40)) }, tail: { lift: 20 - 30 * u, curl: 1 } };
  return mk(t, o, pose, { mouth: f < 6 ? ["scream", { jaw: 22, teeth: 0.6, corner: 0.3 }, f / 6] : [{ jaw: 22, teeth: 0.6, corner: 0.3 }, "cry", u], ears: ["back", "down", u], eye: ["glare", "wet", u], drop: f >= 30 ? Math.min(1, (f - 30) / 20) : null, rim: o.rim ?? "cold", flecks: true }, { dur: F(60), yaw: B.yaw });
};
export const cry = mv(cryCore);
// shot 28 (66 f): lap: [x, y] px = Mother's lap point (the underside of his jaw rests ON it from f 48), k, yaw; floorY (px, the floor under him: default 1.6 hh
// under the lap); from: { s, at } = the state he comes from (cry's end) so the walk starts where he stood; dist (hh, default 1.6) when no `from`; foot: [x, y] px =
// the girl's foot (the fork stops 0.4 hh short of it). Two steps (f 8-36), hip down to 1.2 with the hocks folded under, head down f 40-52, wings f 46-66.
const lapEnd = (o) => {
  const k = o.k ?? o.at?.k ?? 100, yaw = o.yaw ?? 90 * (o.dir ?? 1), lap = o.lap ?? [0, 0], hL = o.floorY != null ? (o.floorY - lap[1]) / k : 1.6;
  let P = { ...POSES.lap }, lo = 60, hi = 128; const hOf = (nk) => { const R = rig({ ...DEF, ...P, neck: nk }), q = R.hl(0.9, -0.38); return q[1]; };
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (hOf(m) > hL) lo = m; else hi = m; }
  P = { ...P, neck: (lo + hi) / 2 };
  const R = rig({ ...DEF, ...P }), q = R.hl(0.9, -0.38), sy = Math.sin(yaw * D2R);
  return { P, at: { x: lap[0] - q[0] * k * sy, y: lap[1] + q[1] * k, k, yaw }, yaw };
};
const lapCore = (t, o) => {
  const f = t * 30, E = lapEnd(o), sy = Math.sin(E.yaw * D2R), A = o.from ? o.from.s.pose : { ...POSES.stand, armL: TUCK, armR: TUCK };
  const Wd = o.from ? (E.at.x - (o.from.at.x + (o.from.s.walk ?? 0) * o.from.at.k * Math.sin((o.from.at.yaw ?? o.from.s.yaw ?? E.yaw) * D2R))) / (E.at.k * sy) : o.dist ?? 1.6, walk = -Wd * (1 - kf(f, [[8, 0], [36, 1]]));
  const low = { ...POSES.stand, fold: true, hip: [0, 2.6], lean: 50, arch: 22, neck: 58, curl: 10, pitch: 40 }, P = kfP(f, [[2, A], [24, low], [40, { ...E.P, neck: 70, curl: 0, pitch: 30 }], [50, E.P]]);
  const girl = o.foot ? [o.foot[0] + 0.4 * E.at.k * Math.sign(E.at.x - o.foot[0] || 1), o.foot[1] - 0.05 * E.at.k] : null;
  const pose = { ...P, fold: true, hoofR: stepAt(f, 0.34 - Wd, [[8, 22, E.P.hoofR.at[0], 0.4]], walk), hoofL: stepAt(f, -0.12 - Wd, [[22, 36, E.P.hoofL.at[0], 0.4]], walk), armL: TUCK, armR: TUCK,
    wing: { fan: 0 }, ["wing" + (sy > 0 ? "L" : "R")]: { fan: (o.wingFar ?? 0.5) * ramp(f, 46, 66), lift: 10 * ramp(f, 46, 66) }, ["wing" + (sy > 0 ? "R" : "L")]: { fan: (o.wingNear ?? 0.32) * ramp(f, 46, 66), lift: -6 * ramp(f, 46, 66) },
    tail: girl && f > 36 ? { to: girl } : { lift: 40 * ramp(f, 20, 44), curl: 0.9 } };
  return mk(t, o, pose, { mouth: "shut", eye: ["wet", "half", ramp(f, 44, 60)], ears: ["down", "low", ramp(f, 40, 52)], rim: o.rim ?? "cold", flecks: true }, { dur: F(66), yaw: E.yaw, walk, at: E.at });
};
export const curlInLap = mv(lapCore);
// shot 29 (o.dur s, default 2.6): on curlInLap's end (same options, the lap may rock: pass it per frame). `half` -> `shut` by f 15; at f 27 the eye opens to 70 % in 5 f,
// the centre goes 0.06 toward the girl over 8 f (+30 %), back to the glare slant over the last 20 f; the near ear turns to her at f 40; jaw 6 deg in the last 12 f.
export const eyeOpen = mv((t, o) => {
  const f = t * 30, B = lapCore(F(66), o), N = Math.round((o.dur ?? 2.6) * 30), sy = Math.sin(B.yaw * D2R), toGirl = o.girl ? Math.sign(o.girl[0] - (o.lap?.[0] ?? 0)) * Math.sign(sy || 1) : 1;
  const lid = f < 27 ? lerp(0.45, 0, ramp(f, 0, 15)) : lerp(0, 0.7, ramp(f, 27, 32)) + 0.2 * ramp(f, N - 20, N), eyeS = { lid, tilt: lerp(2, 12, ramp(f, N - 20, N)), c: 0.05 * (1 + 0.3 * ramp(f, 32, 40)), dim: 0, wet: 0, look: -0.06 * toGirl * ramp(f, 32, 40) };
  const near = sy > 0 ? "R" : "L";
  return { ...B, t: (o.t0 ?? 0) + t, dur: N / 30, pose: { ...B.pose, jaw: 6 * ramp(f, N - 12, N) }, st: { ...B.st, eye: eyeS, ["ear" + near]: ["low", "fwd", ramp(f, 40, 46)] } };
});
// shots 12-14: at = { x, y, k } = the point on the glass his nose is pressed on (k >= 130 for the face to act), yaw (default 35 * dir: a 3/4 head).
// taps: [s, ...] `tick` claw taps on the glass at claw: [x, y] px (shot 12: f 30 and f 38); soften: s = `glare` -> `soft` over 30 f from there (shot 13), ears forward and
// 20 deg down; blinkAt: s (one 6 f blink); glareAt: s (back to `glare` in 2 f: shot 14). s.fog = svg of the breath on the glass (draw it over him).
export const windowPress = mv((t, o) => {
  const f = t * 30, at = o.at ?? { x: 0, y: 0, k: 130 }, yaw = o.yaw ?? 22 * (o.dir ?? 1), P = { ...POSES.stand, hip: [0, 4.9], lean: 20, neck: 22, curl: 30, pitch: 48, headYaw: o.headYaw ?? 0 };
  const taps = o.taps ?? [], lift = taps.reduce((a, tt) => Math.max(a, f - tt * 30 >= 0 ? 0 : kf(f - tt * 30, [[-5, 0], [-2, 1], [0, 0, "in"]])), 0), sf = o.soften != null ? ramp(f, o.soften * 30, o.soften * 30 + 30) * (o.glareAt != null ? 1 - ramp(f, o.glareAt * 30, o.glareAt * 30 + 2) : 1) : 0;
  const bl = o.blinkAt != null ? Math.sin(Math.PI * clamp((f - o.blinkAt * 30) / 6, 0, 1)) : 0, s0 = mk(t, o, P, {}, { yaw });
  const st = { press: 1, eye: [["glare", "soft", sf], "shut", bl], ears: ["rest", [0.3, 0.42, 0.86], sf], breathT: o.soften != null ? 2 : 1.5, rim: o.rim, flecks: true }, nose0 = pointAt({ ...s0, st }, { x: 0, y: 0, k: at.k, yaw }, "nose");
  const A = { x: at.x - nose0[0], y: at.y - nose0[1], k: at.k, yaw }, near = Math.sin(yaw * D2R) > 0 ? "R" : "L", sgn = Math.sign(Math.sin(yaw * D2R) || 1);
  // the near hand lies `spread` flat on the pane from f 0: the palm 0.5 beside (away from where he faces) and 0.3 below the nose tip, the wrist coming up from below;
  // a tap = the middle claw lifts 0.12 (curls short) and lands again
  const hd = -90 + 14 * sgn, H0 = handSvg([0, 0], hd * D2R, at.k, "spread", sgn, "#000", null), claw = o.claw ?? [at.x - sgn * 0.5 * at.k + H0.tip[0] - H0.palm[0], at.y + 0.3 * at.k + H0.tip[1] - H0.palm[1]];
  const hand = { ...HANDS.spread, curl: [10, 8 + 48 * lift, 12], len: [1, 1 - 0.2 * lift, 1] };
  const pose = { ...P, ["arm" + near]: { wrist: [claw[0] - H0.tip[0], claw[1] - H0.tip[1]], dir: hd, curl: sgn, pale: 0.45, hand, name: "spread", touch: { id: "self", at: claw } }, ["arm" + (near === "R" ? "L" : "R")]: TUCK };
  const pf = o.soften != null ? 60 : 45, pu = 0.5 - 0.5 * Math.cos(PI2 * f / pf), fr = 0.175 * at.k * (0.82 + 0.18 * pu);
  return { ...s0, pose, st, at: A, dur: 2, claw, fog: `<ellipse cx="${n(at.x)}" cy="${n(at.y + 0.1 * at.k)}" rx="${n(fr * 1.1)}" ry="${n(fr * 0.9)}" fill="#cfe0f5" opacity="${(0.35 * (0.55 + 0.45 * pu)).toFixed(2)}"/>` };
});

// ---------- his WALL SHADOW (shots 1-2, shared piece 5) + the floor shadow ----------
// J.shadow(t, s, o): the same rig flat #1a1422 at 80 %, hard edge, NO eyes, sheared 8 deg away from the fire, size +-1.5 % on a 7 f hash, with the bundle's own
//   shadow blob (the bundle's outline, 2.7 x 1.2 hh) under it. s = J.riseShadow(t) / J.wingsOpenShadow(t) (or any state). Two ways to place it:
//   plan:   o = { cam (cam.project([x, y, h]) -> { x, y }), light: [x, y, h] (FIRE_AT, cm), bundle: [x, y, h] (cm), wall: { y: 400 } | { x: .. }, hh: 25.5, dir: 1 | -1 }
//           the bundle is projected from the light onto the wall plane; the rig's size = 0.22 x the throw (clamped 0.6 .. 1.1; o.scale overrides)
//   screen: o = { at: { x, y, k } (the blob's centre on the wall, px per wall hh), dir, scale 0.85 }
//   -> { svg, centre, scale, head: [x, y] (the shadow's muzzle), poll, wingTips }   dir 1 = the head faces screen right along the wall.
export function shadow(t, s, o = {}) {
  const HH = o.hh ?? 25.5, f = t * 30, jit = 1 + 0.015 * (2 * hash(Math.floor(f / 7), 21) - 1), dir = o.dir ?? 1; let c, ex, ey, scale, away = o.away ?? -dir;
  if (o.cam && o.light && o.wall) {
    const L = o.light, B = o.bundle ?? [L[0], L[1] + 100, L[2]], tau = o.wall.y != null ? (o.wall.y - L[1]) / ((B[1] - L[1]) || 1) : (o.wall.x - L[0]) / ((B[0] - L[0]) || 1), Wp = L.map((v, i) => v + (B[i] - v) * tau), ax = o.wall.y != null ? [1, 0, 0] : [0, 1, 0];
    const pr = (p) => { const q = o.cam.project(p); return [q.x ?? q[0], q.y ?? q[1]]; };
    c = pr(Wp); ex = sub(pr(add(Wp, mul(ax, HH))), c); ey = sub(pr(add(Wp, [0, 0, HH])), c); scale = o.scale ?? clamp(0.22 * tau, 0.6, 1.1);
    if (o.away == null) away = Math.sign(dot(sub(Wp, L), ax) * (ex[0] || 1)) || 1;
  } else { const a = o.at ?? { x: 0, y: 0, k: 100 }; c = [a.x, a.y]; ex = [a.k, 0]; ey = [0, -a.k]; scale = o.scale ?? 0.85; }
  const sc = scale * jit / 100, sh = Math.tan(8 * D2R) * away, yaw = 90 * dir * Math.sign(ex[0] || 1);
  const D = draw(s, { x: 0, y: 0, k: 100, yaw, walk: false }, { silent: true, hide: s.hide, st: { sil: COL.shadow, silEyes: false } });
  const m = [ex[0] * sc, ex[1] * sc, (-sh * ex[0] - ey[0]) * sc, (-sh * ex[1] - ey[1]) * sc, c[0], c[1]], X = (p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
  const blob = o.blob === false ? "" : path(smoothP(bundleO().map((q) => [-q[0] * 159 / scale, (-(q[1] - 0.36) * 159 - 20) / scale])), COL.shadow), id = (o.id ?? "jd") + "shw";
  // nothing of him shows under the blob's lower edge (he is IN the bundle): clipped there
  return { svg: `<clipPath id="${id}"><rect x="-4000" y="-4000" width="8000" height="${n(4000 - 12 / scale)}"/></clipPath><g class="jd-shadow" transform="matrix(${m.map((v) => +v.toFixed(4)).join(" ")})" opacity="${o.opacity ?? 0.8}">${blob}${D.layers.all.back}<g clip-path="url(#${id})">${D.layers.all.mid}</g>${D.layers.all.front}</g>`, centre: c, scale, head: X(D.pts.muzzle), poll: X(D.pts.poll), wingTips: [...D.pts.wingL.tips, ...D.pts.wingR.tips].map(X) };
}
// his shadow flat on the floor (for the slat bands: the set clips it to its light bands). o = { fall: [x, y] (hh of shadow per hh of height: default [0.45, 0.26]
// = to screen right and toward the lens), opacity 0.45, col } -> { svg }
export function floorShadow(s, at, o = {}) {
  const fl = o.fall ?? [0.45, 0.26], D = draw(s, at, { silent: true, hide: o.hide ?? s.hide, st: { sil: o.col ?? COL.shadow } }), [ox, oy] = D.origin;
  return { svg: `<g class="jd-floor-shadow" transform="matrix(1 0 ${n(-fl[0] * 10) / 10} ${n(-fl[1] * 10) / 10} ${n(fl[0] * oy)} ${n(oy + fl[1] * oy)})" opacity="${o.opacity ?? 0.45}">${D.layers.all.back}${D.layers.all.mid}${D.layers.all.front}</g>` };
}

const smoothP = (P) => { let d = "M" + pt(mix2(P[P.length - 1], P[0], 0.5)); for (let i = 0; i < P.length; i++) d += "Q" + pt(P[i]) + " " + pt(mix2(P[i], P[(i + 1) % P.length], 0.5)); return d + "Z"; };
// the bundle's outline (hh, NS samples, the two grips at y 0 under it): a soft bean 1.7 x 0.75, the top edge sags 0.10 between the grips, the belly hangs 0.08 below
// them, both ends round; bg = [top, under] bulges 0..1 (0.17 high, 0.4 wide)
const NS = 40;
function bundleO(bg = [0, 0], sag = 0, th = 0.35, hl2 = 0.85) {
  const P = [];
  for (let i = 0; i < NS; i++) {
    const a = -i / NS * PI2, c = Math.cos(a), sn = Math.sin(a), x = hl2 * Math.sign(c) * Math.pow(Math.abs(c), 0.62), bump = (x0, w) => Math.exp(-(((x - x0) / w) ** 2));
    let y = th * Math.sign(sn) * Math.pow(Math.abs(sn), 0.72); y += sn > 0 ? -0.1 * bump(0, 0.42) + 0.17 * bg[0] * bump(-0.25, 0.19) : -0.09 * bump(0, 0.4) - 0.17 * bg[1] * bump(0.3, 0.19);
    P.push([x, y + th + 0.01 - sag * (x / hl2) ** 2]);
  }
  return P;
}
const edgeY = (O, x, top) => { let best = 0, bd = 1e9; O.forEach((q, i) => { if ((i > NS / 2) !== top && i !== 0 && i !== NS / 2) return; const d = Math.abs(q[0] - x); if (d < bd) { bd = d; best = q[1]; } }); return best; };
// ---------- the knitted BLANKET (shared piece 4) ----------
// J.blanket(state, u, o) -> { svg, grips: [[x, y], [x, y]] (0.9 hh apart: holdBoth / holdProp), hole: [x, y] | null, box: [x0, y0, x1, y1] }
//   o = { at: [x, y] px, k, rot (deg, + clockwise), flip (1 | -1), t (s: flutter + sway), id (clip prefix when two blankets share a frame) }
//   "bundle" at = the midpoint between her two mittens UNDER it (a soft bean 1.7 x 0.75, 3 wrap edges, the loose corner + fringe at the lower right, NO end hole);
//            u = unused; o.bulge: [top 0..1, under 0..1]
//   "burst"  at = the same midpoint: u 0 = the bundle .. 1 = open, hanging from the two grips (3.0 square; ONE hole 0.4 with 5 yarn loops; never in two)
//   "floor"  at = its middle on the floor: empty, flat, the hole up; grips = its two ends
//   "lap"    at = the midpoint between two mittens: the empty blanket rolled and limp (Mother's rockBundle); u = sway phase (0..1 = one 60 f swing)
//   "head"   o.D = J.draw(...) result: a hood from 0.3 behind his eye over the poll (two horn bumps, ears out) and along the neck to the withers, the hole (0.3,
//            his hide showing) at the withers end; u 0 = on his withers .. 1 = on
// Colours: cream #e9dcc0 / #c9b993, diamonds #6d7f9c. Garter ridges 0.08 apart, a diamond band 0.2 wide with 9 diamonds, fringe 14 x 0.1.
export const KNIT = { cream: "#e9dcc0", creamS: "#c9b993", diamond: "#6d7f9c", dark: "#2a2133" };
export function blanket(state = "bundle", u = 1, o = {}) {
  const at = Array.isArray(o.at) ? o.at : o.at ? [o.at.x, o.at.y] : [0, 0], k = o.k ?? o.at?.k ?? 100, fl = o.flip ?? 1, t = o.t ?? 0, id = (o.id ?? "jdb") + state;
  let rot = (o.rot ?? 0) * D2R, BL_ID = 0; const cr = () => Math.cos(rot), sr = () => Math.sin(rot);
  let T = (x, y) => [at[0] + (x * fl * cr() + y * sr()) * k, at[1] + (x * fl * sr() - y * cr()) * k];
  const closed = (P) => "M" + P.map(pt).join("L") + "Z", smooth = smoothP;
  const diamonds = (a, b, nD, w) => { let d = ""; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, hw = w * k / 2, hl2 = Math.min(L / nD * 0.36, hw * 1.2); for (let i = 0; i < nD; i++) { const c = mix2(a, b, (i + 0.5) / nD); d += "M" + pt([c[0] - ux * hl2, c[1] - uy * hl2]) + "L" + pt([c[0] - uy * hw * 0.8, c[1] + ux * hw * 0.8]) + "L" + pt([c[0] + ux * hl2, c[1] + uy * hl2]) + "L" + pt([c[0] + uy * hw * 0.8, c[1] - ux * hw * 0.8]) + "Z"; } return d; };
  const band = (a, b, w = 0.2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * w * k / 2, ny = (b[0] - a[0]) / L * w * k / 2; return line("M" + pt([a[0] + nx, a[1] + ny]) + "L" + pt([b[0] + nx, b[1] + ny]) + "M" + pt([a[0] - nx, a[1] - ny]) + "L" + pt([b[0] - nx, b[1] - ny]), KNIT.creamS, 0.022 * k) + path(diamonds(a, b, 9, w * 0.8), KNIT.diamond); };
  const fringe = (a, b, dx, dy, nF = 14) => { let d = ""; for (let i = 0; i < nF; i++) { const p = mix2(a, b, (i + 0.5) / nF), w = 0.02 * Math.sin(i * 2.1 + t * 3); d += "M" + pt(p) + "L" + pt([p[0] + (dx + w) * k, p[1] + dy * k]); } return line(d, KNIT.cream, 0.026 * k); };
  const holeSvg = (c, rx, ry, fill = KNIT.dark) => { let d = ""; for (let i = 0; i < 5; i++) { const a = i / 5 * PI2 + 0.5, p = [c[0] + Math.cos(a) * rx * 1.02, c[1] + Math.sin(a) * ry * 1.02], q = [c[0] + Math.cos(a + 0.75) * rx * 1.05, c[1] + Math.sin(a + 0.75) * ry * 1.05], m = [c[0] + Math.cos(a + 0.37) * rx * (0.45 + 0.2 * hash(i, 31)), c[1] + Math.sin(a + 0.37) * ry * (0.45 + 0.2 * hash(i, 31))]; d += "M" + pt(p) + "Q" + pt(m) + " " + pt(q); } return `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"/>` + line(d, KNIT.cream, 0.03 * k) ; };
  const ridges = (shape, x0, x1, y0, y1, vertical, step = 0.08) => { let d = ""; if (vertical) for (let x = x0 + step / 2; x < x1; x += step) d += "M" + pt(T(x, y0)) + "L" + pt(T(x, y1)); else for (let y = y0 + step / 2; y < y1; y += step) d += "M" + pt(T(x0, y)) + "L" + pt(T(x1, y)); const cid = id + (BL_ID++); return k < 35 ? "" : `<clipPath id="${cid}"><path d="${shape}"/></clipPath>` + line(d, KNIT.creamS, 0.014 * k, ` opacity="0.55" clip-path="url(#${cid})"`); };
  const boxOf = (P) => [Math.min(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[0])), Math.max(...P.map((p) => p[1]))];
  // outlines as NS samples so the bundle can open into the hanging cloth
  const drapeO = () => { const P = [], w = (x) => 0.05 * Math.sin(x * 5 + t * 5), key = [[0.45, 0], [0.62, -0.25], [0.95, -1.0], [1.28, -1.92], [0.75, -2.03], [0.2, -1.95], [-0.35, -2.05], [-0.9, -1.96], [-1.3, -1.9], [-0.98, -1.0], [-0.64, -0.25], [-0.45, 0], [-0.2, -0.13], [0, -0.17], [0.2, -0.13]];
    for (let i = 0; i < NS; i++) { const g = i / NS * key.length, a = key[Math.floor(g) % key.length], b = key[(Math.floor(g) + 1) % key.length], q = mix2(a, b, g % 1); P.push([q[0] + (q[1] < -0.3 ? w(q[1]) : 0), q[1]]); } return P; };
  let svg = "", grips = [T(-0.45, 0), T(0.45, 0)], hole = null, P;
  if (state === "bundle" || state === "lap" || (state === "burst" && u <= 0)) {
    // a soft bean: no end hole. 3 wraps = 3 S-curve flap edges, the outer flap's corner hangs loose at the lower right with the fringe on it; ridges + band bend with the surface
    const lap = state === "lap"; if (lap) rot += 4 * D2R * Math.sin(PI2 * u);
    const th = lap ? 0.27 : 0.35, hl2 = lap ? 0.78 : 0.85, dy = lap ? -0.09 : 0, O = bundleO(o.bulge ?? [0, 0], lap ? 0.14 : 0, th, hl2), top = (x) => edgeY(O, x, true) + dy, bot = (x) => edgeY(O, x, false) + dy, mid = (x) => (top(x) + bot(x)) / 2;
    P = O.map((q) => T(q[0], q[1] + dy)); const shape = smooth(P), cid = id + (BL_ID++), clipA = ` clip-path="url(#${cid})"`;
    svg = line(shape, KNIT.creamS, 0.03 * k) + path(shape, KNIT.cream) + `<clipPath id="${cid}"><path d="${shape}"/></clipPath>` + path(smooth(O.map((q) => T(q[0] * 0.97, Math.min(q[1] + dy, mid(q[0]) - 0.1)))), KNIT.creamS, ' opacity="0.45"');
    if (k >= 35) { let rd = ""; for (let x = -hl2 + 0.04; x < hl2; x += 0.08) { const y0 = bot(x) - 0.05, y1 = top(x) + 0.05; rd += "M" + pt(T(x, y0)) + "Q" + pt(T(x + 0.16 * (y1 - y0) * (x / hl2), (y0 + y1) / 2)) + " " + pt(T(x, y1)); } svg += line(rd, KNIT.creamS, 0.014 * k, ` opacity="0.55"${clipA}`); }
    { const x0 = -0.62, x1 = lap ? 0.56 : 0.6, by = (x) => mid(x) + 0.05; let e1 = "", e2 = "", dm = "";   // the 9-diamond band follows the sag
      for (let i = 0; i <= 9; i++) { const x = lerp(x0, x1, i / 9); e1 += (i ? "L" : "M") + pt(T(x, by(x) + 0.1)); e2 += (i ? "L" : "M") + pt(T(x, by(x) - 0.1)); if (i < 9) { const xb = lerp(x0, x1, (i + 1) / 9); dm += diamonds(T(x, by(x)), T(xb, by(xb)), 1, 0.16); } }
      svg += line(e1 + e2, KNIT.creamS, 0.022 * k) + path(dm, KNIT.diamond); }
    let wr = ""; for (const x of lap ? [-0.3, 0.25] : [-0.42, 0.04, 0.46]) wr += "M" + pt(T(x + 0.1, top(x + 0.1) + 0.03)) + "C" + pt(T(x + 0.2, mid(x) + 0.12)) + " " + pt(T(x - 0.2, mid(x) - 0.1)) + " " + pt(T(x - 0.08, bot(x - 0.08) - 0.03));
    svg += line(wr, KNIT.creamS, 0.03 * k, clipA);
    { const z = lap ? 0.7 : 1, A = [0.55 * (lap ? 0.9 : 1), bot(0.5) + 0.06], B = [hl2 + 0.02, bot(0.5) + 0.06 + 0.2 * z], C = [hl2 - 0.05, bot(0.5) + 0.06 - 0.26 * z], sway = 0.02 * Math.sin(t * 3), Cs = [C[0] + sway, C[1]];   // the loose corner: a 0.35 triangle
      const tri = "M" + pt(T(...A)) + "Q" + pt(T(mix2(A, Cs, 0.5)[0] - 0.03, mix2(A, Cs, 0.5)[1] - 0.03)) + " " + pt(T(...Cs)) + "L" + pt(T(...B)) + "Z"; let fr = "";
      const L = Math.hypot(B[0] - Cs[0], B[1] - Cs[1]) || 1, nx = (B[1] - Cs[1]) / L, ny = -(B[0] - Cs[0]) / L, nF = lap ? 8 : 14;
      for (let i = 0; i < nF; i++) { const q = mix2(Cs, B, (i + 0.5) / nF), w = 0.015 * Math.sin(i * 2.1 + t * 3); fr += "M" + pt(T(q[0], q[1])) + "L" + pt(T(q[0] + nx * 0.1 + w, q[1] + ny * 0.1 - 0.03)); }
      svg += line(fr, KNIT.cream, 0.026 * k) + line(tri, KNIT.creamS, 0.03 * k) + path(tri, KNIT.cream) + line("M" + pt(T(...A)) + "L" + pt(T(...B)), KNIT.creamS, 0.03 * k); }
    if (lap) { hole = T(0.05, mid(0.05) + 0.02); svg += holeSvg(hole, 0.2 * k, 0.1 * k); }
  } else if (state === "burst") {
    const e = ss(u), flap = Math.sin(Math.PI * clamp(u, 0, 1)) * 0.3, A = bundleO(), B = drapeO(); P = A.map((a, i) => { const b = B[i], q = mix2(a, b, e), r = Math.hypot(q[0], q[1] + 0.6) || 1; return T(q[0] * (1 + flap * 0.5), q[1] + flap * (q[1] + 0.6) / r * 0.6); });
    const shape = e > 0.9 ? closed(P) : smooth(P), op = ` opacity="${n(ramp(u, 0.55, 0.95))}"`;
    svg = line(shape, KNIT.creamS, 0.03 * k) + path(shape, KNIT.cream);
    if (u > 0.5) {
      let folds = ""; for (const [x0, x1] of [[-0.42, -0.95], [-0.2, -0.3], [0.2, 0.34], [0.42, 1.0]]) folds += "M" + pt(T(x0, -0.1)) + "Q" + pt(T(x0 * 1.1, -0.9)) + " " + pt(T(x1, -1.6));
      hole = T(0.05, -0.95);
      svg += `<g${op}>` + ridges(shape, -1.4, 1.4, -2.1, 0, false) + line(folds, KNIT.creamS, 0.035 * k, ' opacity="0.8"') + band(T(-1.12, -1.72), T(1.12, -1.72)) + fringe(T(-1.24, -1.97), T(1.24, -1.97), 0, 0.1) + holeSvg(hole, 0.2 * k, 0.22 * k) + "</g>";
    }
  } else if (state === "floor") {
    const key = [[-1.15, 0.02], [-0.9, 0.24], [-0.45, 0.3], [-0.05, 0.2], [0.35, 0.33], [0.8, 0.27], [1.15, 0.1], [1.05, -0.12], [0.5, -0.2], [0, -0.24], [-0.6, -0.2], [-1.05, -0.14]]; P = key.map((q) => T(q[0], q[1])); const shape = smooth(P);
    hole = T(-0.2, 0.06);
    svg = line(shape, KNIT.creamS, 0.03 * k) + path(shape, KNIT.cream) + path(smooth([[-1.0, -0.1], [-0.4, -0.02], [0.3, -0.08], [1.0, -0.04], [0.5, -0.19], [0, -0.23], [-0.6, -0.19]].map((q) => T(q[0], q[1]))), KNIT.creamS, ' opacity="0.5"') + ridges(shape, -1.2, 1.2, -0.3, 0.4, true)
      + line("M" + pt(T(-0.75, 0.2)) + "Q" + pt(T(-0.5, 0.02)) + " " + pt(T(-0.8, -0.12)) + "M" + pt(T(0.3, 0.3)) + "Q" + pt(T(0.5, 0.1)) + " " + pt(T(0.28, -0.14)), KNIT.creamS, 0.03 * k) + band(T(0.35, 0.02), T(1.05, 0.02), 0.16).replace(/Z(?=M)/g, "Z") + fringe(T(1.08, -0.1), T(1.16, 0.1), 0.1, 0.02, 8) + holeSvg(hole, 0.2 * k, 0.08 * k);
    grips = [T(-1.0, 0.12), T(-0.1, 0.22)];
  } else if (state === "head" && o.D) {
    // a HOOD: the top follows the skull with two horn bumps, the front edge runs from above the brow, 0.3 behind the eye, down behind the cheek to under the jaw and
    // carries the diamond band (6 diamonds); the cloth falls along the neck to the withers (1.2 x the neck wide), hem slanted 37 deg with the fringe; a hole 0.3 near the
    // withers end shows his hide through 5 loops; ears out
    const D = o.D, hk = D.k, A = D.pts.head0, hx = D.pts.headX, hy0 = D.pts.headY, lx = Math.hypot(...hx) || 1, ux = [hx[0] / lx, hx[1] / lx], fx = Math.max(0.55, lx / hk); let vx = [ux[1], -ux[0]]; if (hy0[0] * vx[0] + hy0[1] * vx[1] < 0) vx = [-vx[0], -vx[1]];
    const sl = 1 - ss(u), off = [(-ux[0] * 0.75 * fx - vx[0] * 0.35) * sl * hk, (-ux[1] * 0.75 * fx - vx[1] * 0.35) * sl * hk], Hh = (x, y) => [A[0] + (ux[0] * x * fx + vx[0] * y) * hk + off[0], A[1] + (ux[1] * x * fx + vx[1] * y) * hk + off[1]];
    // in a 3/4 view the neck is short on screen: the cloth then lies on over the withers (never shorter than 1.3 hh), and the hole is left out when it would sit near his eye
    const Wt = D.pts.withers, Wl = D.pts.neckLow, At = D.pts.atlas, Cb0 = mix2(Wt, Wl, 0.5), hb = Math.hypot(Wt[0] - Wl[0], Wt[1] - Wl[1]) / 2, nn = [(Wt[0] - Wl[0]) / (2 * hb), (Wt[1] - Wl[1]) / (2 * hb)], Ln0 = Math.hypot(Cb0[0] - At[0], Cb0[1] - At[1]) || 1, Ln = Math.max(Ln0, 1.3 * hk), Cb = mix2(At, Cb0, Ln / Ln0);
    const Nk = (tt, sd) => { const c = mix2(At, Cb, tt), hw = lerp(0.3 * hk, hb, clamp(tt, 0, 1)) * 1.2; return [c[0] + nn[0] * hw * sd + off[0], c[1] + nn[1] * hw * sd + off[1]]; };   // sd 1 = the top edge, -1 = the underside
    const tb = 1 - 2.4 * hb * Math.tan(37 * D2R) / Ln, Ptb = Nk(1, 1), Pbb = Nk(tb, -1.12);
    const key = [Hh(0.17, 0.45), Hh(0.1, 0.74), Hh(-0.06, 0.72), Hh(-0.2, 0.96), Hh(-0.35, 0.74), Hh(-0.5, 0.96), Hh(-0.66, 0.72), Nk(0.5, 1.08), Nk(0.78, 1.04), Ptb, Ptb, Nk((1 + tb) / 2, -0.05), Pbb, Pbb, Nk(tb * 0.62, -1), Nk(tb * 0.3, -1), Hh(-0.02, -0.52), Hh(0.26, -0.52), Hh(0.22, -0.2), Hh(0.1, 0.12)]; P = key; const shape = smooth(P);
    svg = line(shape, KNIT.creamS, 0.03 * hk) + path(shape, KNIT.cream) + path(smooth([Nk(0.25, -0.25), Nk(0.9, -0.15), Nk(tb + 0.04, -1), Nk(0.3, -0.95)]), KNIT.creamS, ' opacity="0.45"');
    const nu = [(Cb[0] - At[0]) / Ln, (Cb[1] - At[1]) / Ln], cid = id + (BL_ID++); let rd = ""; for (let sq = -1.7; sq < 1.7; sq += 0.08) rd += "M" + pt([At[0] - nu[0] * 1.2 * hk + nn[0] * sq * hk + off[0], At[1] - nu[1] * 1.2 * hk + nn[1] * sq * hk + off[1]]) + "L" + pt([Cb[0] + nu[0] * 0.5 * hk + nn[0] * sq * hk + off[0], Cb[1] + nu[1] * 0.5 * hk + nn[1] * sq * hk + off[1]]);
    svg += (hk < 35 ? "" : `<clipPath id="${cid}"><path d="${shape}"/></clipPath>` + line(rd, KNIT.creamS, 0.014 * hk, ` opacity="0.55" clip-path="url(#${cid})"`));
    const pp = Hh(-0.32, 0.5); let folds = ""; for (const [e, c] of [[Nk(0.96, 0.6), Nk(0.6, 0.85)], [Nk(0.9, -0.1), Nk(0.55, 0.3)], [Nk(tb + 0.03, -0.8), Nk(0.4, -0.3)]]) folds += "M" + pt(pp) + "Q" + pt(c) + " " + pt(e);   // 3 folds fanning from the poll
    svg += line(folds, KNIT.creamS, 0.03 * hk, ' opacity="0.85"');
    const b0 = Hh(0.06, 0.6), b1 = Hh(-0.02, 0.1), b2 = Hh(0.1, -0.42), kk = k;
    svg += line("M" + pt(Hh(-0.06, 0.62)) + "Q" + pt(Hh(-0.2, 0.1)) + " " + pt(Hh(-0.02, -0.46)), KNIT.creamS, 0.022 * hk) + path(diamonds(b0, b1, 3, 0.15 * hk / kk) + diamonds(b1, b2, 3, 0.15 * hk / kk), KNIT.diamond);
    { let d = ""; for (let i = 0; i < 14; i++) { const q = mix2(Ptb, Pbb, (i + 0.5) / 14); d += "M" + pt(q) + "L" + pt([q[0] + (nu[0] * 0.09 - nn[0] * 0.04) * hk, q[1] + (nu[1] * 0.09 - nn[1] * 0.04) * hk]); } svg += line(d, KNIT.cream, 0.026 * hk); }
    hole = Nk(0.76, 0.3); const eyeD = D.pts.eye ? Math.hypot(hole[0] - D.pts.eye[0], hole[1] - D.pts.eye[1]) / hk : 9;
    if (eyeD >= 1.5) svg += holeSvg(hole, 0.15 * hk, 0.15 * hk, COL.hide); else hole = null;
    svg += u > 0.7 ? D.layers.ears : "";
    grips = [Pbb, Nk(tb * 0.62, -1)];
  }
  return { svg: `<g class="jd-blanket">${svg}</g>`, grips, hole, box: P ? boxOf(P) : null };
}
// shot 3 (30 f): the bundle in her hands kicks. o = { at: [x, y] px = the midpoint between her mittens (0.9 apart, both under it), k, rot (deg), kick: deg on screen the
// hoof comes out (default 100: down) }. Bulges 0.15 at f 6 and f 12; the hoof (0.2 wide) comes out 0.45 in 3 f at f 18, twice. -> { svg, grips, hoof: [x, y], out (hh), dur }
export function hoofKick(t, o = {}) {
  const f = t * 30, at = Array.isArray(o.at) ? o.at : o.at ? [o.at.x, o.at.y] : [0, 0], k = o.k ?? o.at?.k ?? 100, pulse = (f0, w = 4) => Math.sin(Math.PI * clamp((f - f0) / w, 0, 1));
  const out = 0.45 * Math.max(kf(f, [[18, 0], [21, 1, "out"], [24, 0.15]]) * (f < 24 ? 1 : 0), f >= 24 ? kf(f, [[24, 0.15], [27, 1, "out"], [31, 0]]) : 0), ka = (o.kick ?? 100) * D2R, B = blanket("bundle", 1, { ...o, at, k, bulge: [pulse(6), pulse(12) + 0.6 * out / 0.45] });
  const r0 = (o.rot ?? 0) * D2R, e0 = [at[0] + (0.05 * Math.cos(r0) - 0.1 * Math.sin(r0)) * k, at[1] + (0.05 * Math.sin(r0) - 0.1 * Math.cos(r0) * -1) * k - 0.1 * k], tip = [e0[0] + Math.cos(ka) * (out - 0.05) * k, e0[1] + Math.sin(ka) * (out - 0.05) * k];
  let leg = "";
  if (out > 0.03) { const h = 0.52, sx = Math.cos(ka), syv = Math.sin(ka), rt = ka / D2R - 90; const hf = hoofSvg([0, 0], 0.55, 0, k * h, COL.hoof, COL.shine, false); leg = path(skin([disc(e0, 0.06 * k, 8), disc([tip[0] - sx * 0.17 * k, tip[1] - syv * 0.17 * k], 0.045 * k, 8)]), COL.hide) + `<g transform="translate(${n(tip[0])} ${n(tip[1])}) rotate(${n(rt)})">${hf.svg}</g>`; }
  return { svg: leg + B.svg, back: leg, front: B.svg, grips: B.grips, hoof: tip, out, dur: 1 };
}
// shots 19-20: his hooves under the door, seen from the floor (JD-GAP). o = { at: { x, y, k } = the floor point under the door's bottom edge, midway between the
// hooves (k >= 180: each hoof 70 px+), gap 0.25 (hh of hoof the gap shows; the strip is clipped unless clip: false), kickAt: s (shot 20) }.
// Hooves enter the light at f 6 and f 16, 0.55 apart; their shadows run 0.8 hh into the room. -> { back (behind the door), shadows (on the room floor), bow (hh the door
// bows: 0.06 over f 24-44), jump (hh: 0.08 for 2 f on the kick), hooves: [[x, y], [x, y]], dur }
export function doorLean(t, o = {}) {
  const f = t * 30, at = o.at ?? { x: 0, y: 0, k: 180 }, k = at.k, gap = o.gap ?? 0.25, kt = o.kickAt != null ? f - o.kickAt * 30 : -99, id = (o.id ?? "jd") + "gap";
  let back = "", sh = ""; const hooves = [];
  [[-0.275, 6], [0.275, 16]].forEach(([x, f0], i) => {
    const dn = kf(f, [[f0 - 3, 1], [f0, 0, "in"]]), kick = i === 1 && kt > -4 ? kf(kt, [[-4, 0], [-1, 0.22], [0, 0, "in"], [2, 0]]) : 0, lift = (0.5 * dn + kick) * k, g = [at.x + x * k, at.y - lift];
    if (f < f0 - 3) { hooves.push(null); return; }
    const hf = hoofSvg(g, 0.05, 0, k, COL.hoof, COL.shine, false); hooves.push(g);
    back += path(skin([disc([g[0], g[1] - 0.75 * k], 0.085 * k), disc(hf.top, 0.085 * k)]), mixc(COL.hide, COL.dark, 0.3)) + hf.svg;
    const on = 1 - dn, w = 0.19 * k, L = (o.shadowLen ?? 0.8) * k * on * (1 - 0.6 * kick / 0.22), sk = (o.skew ?? 0.12) * (i ? 1 : -1) * k;
    if (on > 0.05) sh += path("M" + pt([at.x + x * k - w, at.y]) + "L" + pt([at.x + x * k + w, at.y]) + "L" + pt([at.x + x * k + w * 1.5 + sk, at.y + L]) + "L" + pt([at.x + x * k - w * 1.5 + sk, at.y + L]) + "Z", COL.hoof, ` opacity="${n(0.55 * on)}"`);
  });
  if (o.clip !== false) back = `<clipPath id="${id}"><rect x="${n(at.x - 3 * k)}" y="${n(at.y - gap * k)}" width="${n(6 * k)}" height="${n(gap * k + 2)}"/></clipPath><g clip-path="url(#${id})">${back}</g>`;
  return { back, shadows: sh, svg: back + sh, bow: 0.06 * ramp(f, 24, 44), jump: kt >= 0 && kt < 2 ? 0.08 : 0, hooves, dur: F(60) };
}
// shot 11: no body, only the tail in the flue. o = { at: [x, y] px = the middle of the flue throat's lower edge, k, flareAt: s (default f 34) }. The fork drops in f 14-20,
// hangs 0.5 hh below the throat, is yanked up in 3 f at the flare with one ember on it. Clipped to below the throat. -> { svg, fork: [x, y], ember: bool, dur }
export function flueScramble(t, o = {}) {
  const f = t * 30, at = Array.isArray(o.at) ? o.at : [o.at?.x ?? 0, o.at?.y ?? 0], k = o.k ?? o.at?.k ?? 100, fl = (o.flareAt ?? F(34)) * 30, id = (o.id ?? "jd") + "flue";
  const drop = f < fl ? kf(f, [[14, -0.5], [20, 0.5, "out"]]) : kf(f, [[fl, 0.5], [fl + 3, -0.9, "in"]]), sw = 0.12 * Math.sin(PI2 * f / 22) * (f < fl ? 1 : 0.3), N = 10, P = [];
  for (let i = 0; i <= N; i++) { const u = i / N; P.push([at[0] + (sw * u * u + 0.08 * Math.sin(u * 4 + f / 7) * u) * k, at[1] + (drop - 0.22 - 1.6 * (1 - u)) * k]); }
  const e = P[N], ea = Math.atan2(e[1] - P[N - 1][1], e[0] - P[N - 1][0]), pr = forkD(e, ea, k);
  const d = skin(P.map((p, i) => disc(p, lerp(0.055, 0.03, i / N) * k, 8))) + pr[0].d + pr[1].d, ember = f >= fl - 1;
  const body = line(d, COL.dark, 0.03 * k) + path(d, COL.hide) + line("M" + P.map((q) => pt([q[0] + 0.03 * k, q[1]])).join("L"), COL.fire, 0.014 * k, ' opacity="0.55"') + (ember ? `<circle cx="${n(pr[1].tip[0])}" cy="${n(pr[1].tip[1])}" r="${n(0.05 * k)}" fill="${COL.fleck}"/><circle cx="${n(pr[1].tip[0])}" cy="${n(pr[1].tip[1])}" r="${n(0.022 * k)}" fill="${COL.eyeC}"/>` : "");
  return { svg: `<clipPath id="${id}"><rect x="${n(at[0] - 3 * k)}" y="${n(at[1])}" width="${n(6 * k)}" height="${n(4 * k)}"/></clipPath><g clip-path="url(#${id})">${body}</g>`, fork: e, ember, dur: F(44) };
}
// the ash cloud of dropIn (shot 23): o = { at: [x, y] px = the hearth floor under him, k }. 7 lobes (r 0.5-1.1) on hash offsets: it GROWS 1.5 -> 4 hh wide over f 0-6,
// spreads along the kerb to 5 hh by f 20, 70 % -> 0 over f 20-26, with 8 flecks thrown out. Draw it over him, clipped to nothing (it rolls out over the kerb).
export function ashCloud(t, o = {}) {
  const f = t * 30, at = Array.isArray(o.at) ? o.at : [o.at?.x ?? 0, o.at?.y ?? 0], k = o.k ?? o.at?.k ?? 100, Wd = kf(f, [[0, 1.5], [6, 4, "out"], [20, 5]]), g = kf(f, [[0, 0.5], [6, 1, "out"], [20, 1.08]]), op = 0.7 * kf(f, [[0, 1], [20, 1], [26, 0]]);
  if (f < 0 || op < 0.01) return ""; let lobes = "", inner = "", fl = "";
  for (let i = 0; i < 7; i++) {
    const r = (0.5 + 0.6 * hash(i, 52)) * g, rx = r * k, ry = r * k * (1 - 0.22 * ramp(f, 6, 20)), cx = at[0] + ((i / 6 - 0.5) * Math.max(0, Wd - 1.3 * g) + (hash(i, 51) - 0.5) * 0.3 * g) * k, cy = at[1] - ry * (0.5 + 0.5 * hash(i, 53)) - 0.04 * k * Math.sin(f / 5 + i);
    lobes += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}"/>`; inner += `<ellipse cx="${n(cx + 0.1 * rx)}" cy="${n(cy + 0.3 * ry)}" rx="${n(rx * 0.68)}" ry="${n(ry * 0.55)}"/>`;
  }
  for (let i = 0; i < 8; i++) { const a = (-155 + 130 * (i + hash(i, 54)) / 8) * D2R, d = (0.8 + 1.9 * hash(i, 55)) * (1 - Math.pow(1 - clamp(f / 16, 0, 1), 2)), x = at[0] + Math.cos(a) * d * 1.2 * k, y = at[1] - 0.5 * k + Math.sin(a) * d * k + 0.5 * k * (f / 26) ** 2, s = (0.05 + 0.04 * hash(i, 56)) * k; fl += `M${n(x)},${n(y - s)}L${n(x + s)},${n(y)}L${n(x)},${n(y + s)}L${n(x - s)},${n(y)}Z`; }
  return `<g class="jd-ash" opacity="${op.toFixed(2)}"><g fill="#cfc8dc">${lobes}</g><g fill="#a9a1bb" opacity="0.6">${inner}</g><path d="${fl}" fill="#8d8794"/></g>`;
}
// 5 smoke wisps (#cfc8dc) leaving a point (the wing hems over the embers, shot 5): o = { at: [x, y], k, n: 5 }
export function smokeWisps(t, o = {}) {
  const at = o.at ?? [0, 0], k = o.k ?? 100; let d = "";
  for (let i = 0; i < (o.n ?? 5); i++) { const u = clamp(t * 1.6 - i * 0.07, 0, 1), x = at[0] + (hash(i, 41) - 0.5) * 2.4 * k, y = at[1] - u * (1.2 + hash(i, 42)) * k, w = 0.22 * k * (0.5 + u); if (u <= 0 || u >= 1) continue; d += `<path d="M${pt([x, y + 0.5 * k])}Q${pt([x + w, y + 0.25 * k])} ${pt([x, y])}Q${pt([x - w, y - 0.25 * k])} ${pt([x + w * 0.4, y - 0.5 * k])}" fill="none" stroke="#cfc8dc" stroke-width="${n(0.07 * k * (1 - u * 0.5))}" stroke-linecap="round" opacity="${(0.5 * (1 - u)).toFixed(2)}"/>`; }
  return d;
}

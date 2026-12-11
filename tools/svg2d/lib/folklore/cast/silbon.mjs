// El Silbón, the Whistler (legend/silbon DESIGN.md sections 1 + 3, Fable 11 Dec 2026): a 12 hh giant, too thin, in a frayed llanero straw
// hat whose face lives in the brim's shadow (two glints, pursed lips), a sack of bones on the far shoulder, long hands with THREE fingers
// and a thumb. One coded creature on the stock limb rules (fixed bone lengths, flat arms, knees forward, elbow guard), its own skin.
// Self-contained svg strings, deterministic (hashes; no Math.random, no clock).
//
//   import * as S from ".../folklore/cast/silbon.mjs";          import { resetIds } from ".../folklore/stock/stock.mjs";
//   resetIds();                                                  // once per frame (clip ids)
//   const s = S.eaveBend(t, { ropeAt: [x, y] });                 // every move: (t seconds from the move's start, options) -> s
//   const D = S.draw(s, { x, y, k });                            // -> { back, front, svg (= back + front), layers, head, glints, mouth,
//   svg += set + D.back + hammock + D.front;                     //      hands: { near, far: { wrist, tip, tips: [index, middle, ring], thumb, pinch, dir } }, brim, sackNeck, box }
//
// UNITS: hh = one head height of the stock cast; k = px per hh. He is H 12.0 (2.4 x the stock child), hat top 12.5, brim radius 1.35,
//   shoulders 10.2, hips 5.9, knees 3.0, upper arm 3.1 + forearm 3.1 + hand 1.5 (fingertips hang at 2.5), foot 1.2. SILBON holds them.
// ORIGIN (body moves): at = { x, y } = the floor point under the pelvis at rest, k, yaw (deg: 0 front, +90 faces screen right, -90 left,
//   180 back; moves set it from o.dir / o.yaw, at.yaw overrides). s.x (farWalk) = hh he has walked; draw adds it.
// ORIGIN (gap moves gapArm, untie, layBone, sweep, hover, holdOver, setGently, gapBend, gapRest): at = { x, y, k } = the GAP ANCHOR = the
//   point on the wall top under his face (y = the wall top line, 6.2 hh over the room floor). PASS IT IN THE MOVE'S OPTIONS as o.at
//   (the moves need k): const s = S.layBone(t, i, { at, from, to }); const D = S.draw(s);  (draw takes s.at). Only what the gap shows
//   is drawn: head + hat (glints 0.5 hh over the wall top, chin behind the wall top, crown under the thatch), a dark chest behind the
//   wall, and the near arm. The arm passes the wall top 0.8-1.6 hh to the o.dir side of the anchor (keep that stretch of the gap free);
//   near the wall the forearm hangs from an elbow up in the dark of the gap, on a far reach the elbow comes over and bends toward his
//   body. Out of reach (wrist more than 5.9 hh from the wall top) the hand stops short: D.hands.near.short. Layers: draw the set's
//   outside, D.back, the wall + thatch, props, D.front.
// LAYERS: D.back = brim underside, sack, far arm, far leg, trunk + shirt, near leg, tatters, neck, head, brim shadow, glints + lips,
//   crown + brim, loose straws (front and 3/4 views: the far arm with its fist on the sack's neck comes after the trunk; back views:
//   the sack after the trunk); D.front = the near arm + hand (put a hammock, a rope or the girl between them). Gap moves: D.back = all
//   that is BEHIND the wall (draw the wall + thatch over it), D.front = what hangs over the wall top into the room (forearm + hand, in
//   gapBend also chest, head and hat). D.layers = { hatBack, sack, farArm, farLeg, trunk, nearLeg, tatters, head, hat, nearArm } for
//   any other split. o.over = { y } (body moves): D.front also gets a copy of head + hat + chest clipped ABOVE that screen line.
// TARGETS: a reach move takes screen points in px (use the set's anchors). A hand spec (pose.hands.near / .far) is one of
//   { tip: [x, y] } middle fingertip there | { pinch: [x, y] } thumb + index meet there (dir = the line wrist -> pinch) | { wrist: [x, y] } | { hh: [x, y, z] } wrist in
//   figure space | { hang: true, swing: deg } | { grip: true } (the sack neck) | { mix: [specA, specB, u] }; each with
//   dir (deg on screen the hand points: 0 right, 90 down; default along the forearm, never more than 70 from it), off: [dx, dy] hh on
//   screen, fingers (a finger pose name or S.fingerPose() object), elbow: { x: -1 | 1 } | { y: -1 | 1 } (the screen side the elbow keeps),
//   thumb / curl: -1 | 1 (flip the thumb side / the side the fingers curl to), reach / holds: "<prop id>" (for the checks).
//   The arm never straightens past 0.95 of its length (hang: 0.985); out of reach the hand stops short and D.hands.<side>.short = true.
//
// draw(s, at, o) options: st (overrides of s.st), over, silent (true = no limb logs), elev (deg, camera height: 4 = default eye level;
//   -25 = from low behind, shot 4: the brim's underside shows and the head sits in front of it), id (prefix when two of him share a frame).
// st keys (every move fills them; override with o.st or { ...s, st: { ...s.st, face: "stare" } }):
//   face      "shadow" (rest: flat shadow, two glints, closed mouth line) | "whistle" (lip ring 0.20 x 0.24, hole 0.07, 4 pucker ticks,
//             deeper cheeks) | "stare" (brim lifts 10 deg, glints 0.15, chin + hollow cheeks leave the shadow, mouth shut) | "count"
//             (half glints looking down, lips pursed) | "gapFace" (head one dark shape: only brim edge, glints, lips) | [a, b, u] blend
//   note      0..1: the whistle ring pulses to 0.17 once per note (S.notePulse(t, [t0, ...]))      blink  0..1 glints to lines (S.blinkAt(t, t0): 4 f)
//   brimTilt  deg added to the hat's 14 deg forward tilt (+17 = the front edge 0.4 hh lower; face "stare" takes 10 off by itself)
//   sack      true (on the far shoulder, far hand grips its neck) | false        rattle  s since a rattle began (swings 10 deg, bumps shift, 12 f)
//   sackSwing deg (farWalk fills it)      lag  [x, y] hh on screen: loose straws, strands, tatters, belt end trail by it (moves fill it: head 3 f ago)
//   sil       colour: everything one flat colour (far silhouette "#1a1730")      rim  { col: "#f2a93b" candle | "#cfe0f5" moon, side: -1 left | 1 right }
//   near      "L" | "R": which arm counts as near in a FRONT view (default L; the sack sits on the other shoulder)
//
// MOVES (o.dir 1 = he faces screen right, -1 left; o.yaw overrides the view; all return { pose, st, yaw, dur (s), ... }):
//   S.stand(t, { yaw 35 * dir, face "shadow", sack true, fingers "hang", nod 0, rattleAt: [s, ...] })   upright idle: breath 4 s, straw sway,
//        sack rattle. Views proven: 0, +-35, +-90, 180 (back), and elev -25 from low behind (yaw 150).
//   S.eaveBend(t, { ropeAt: [x, y], ropeDir 75 (deg the rope runs down), lower 0..1 (S3: brim 0.4 lower), face "whistle", note })
//        profile, bent under the eave: hips 98, waist 30, knees 35, neck up; head centre 4.6 hh, hat top 5.9, sack top 6.6: all under 7.0.
//        Near fingertips `creep` on the rope and slide 0.25 hh down it in f 0-12 (ropeAt 5.0-5.8 hh from his shoulder reads best: a long
//        arm, elbow low). Far fist holds the sack on his back. Place him so the head is 1.2 hh behind hers: S.headAt(s, at) -> [x, y] px
//        of his head centre without drawing; S.atForHead(s, k, [x, y], yaw) -> the `at` that puts the head there.
//   S.rise(t, { ropeAt })   36 f from eaveBend to upright: knees 8 f, hips 28 f, waist next, head last and nodded 35 down (brim hides the
//        face). After it: S.stand(t, { face: "stare" }); S.blend(a, b, u) crossfades any two results (pose, hands, face).
//   S.swipe(t, { target: [x, y] })   f 0-8 the near hand shoots to the target (fingertips), f 8-11 closes on air, holds, f 20-36 back to hang.
//   S.crackFingers(t, { at: [x, y] crack edge at the middle finger, k, dir 1 (fingers come in toward screen right), curl 1 (down, toward the
//        bar; -1 up), slap: s or null }) -> { svg, tips, shake (px, door), wisps (svg) }: 3 fingertips through the door crack 5 f apart,
//        stacked 0.28 hh, each slides in 0.9 hh in 10 f, then curls. With slap: 2 f splayed 40 deg, out in 4 f, 3 pale wisps 10 f,
//        shake 0.05 hh. Draw svg BEHIND the door leaf's edge (it is clipped at the crack line by itself). S.recoil(t, o) = the same from the slap on.
//   S.farWalk(t, { dir, sil "#1a1730" })   far silhouette: 40 f a step, stride 2.4 hh (s.x), head bob 0.1, sack swings 6 deg 5 f late.
//        300 px tall = k 24 (brim 65 px).
//   Gap moves (at = gap anchor; o.dir = the side of the anchor his arm comes over: 1 = screen right of his face):
//   S.gapRest(t, { hand: [x, y] | null, fingers "hang", face "gapFace", blinkAt: [s, ...] })   face in the gap, arm hanging to `hand` (tip) or hidden.
//   S.gapArm(t, { at, floor: [x, y] where the sack lands, target: [x, y] fingertips at the end })   f 0-9 the sack falls from the gap (s.sack
//        + s.dust: svg, squash 10 % f 9-13), f 14 / 20 / 26 three fingertips land on the wall top 1.5 hh beside the anchor, f 32-60 the
//        arm unfolds down to target. dur 2 s. (Every gap move below takes at too.)
//   S.untie(t, { from: [x, y], bowAt: [x, y], pull: [dx, dy] hh (default [-0.3 * dir, -0.52]) })   13 f to the bow end, pinch, pulls 0.6 hh
//        in 8 f (f 15-23); s.pulled = [dx, dy] px of the bow end (pass it to S.sack({ bow })).
//   S.layBone(t, i, { from: [x, y] pinch point behind the sack's front lip, to: [x, y] the bone's centre in the row, kind "long", rot 90 })
//        20 f: pinch f 3-6, lift 0.8 hh f 5-9, swing f 8-15, set f 15-18, release; s.bone = { svg ("" until lifted: the sack's own bone
//        ends show before), at, held, lifted, done }, bounce 0.03 hh 2 f, dust (s.dust). Head nods 3 deg on each set (face "count").
//        Chain bones with prev: S.layBone(t, i, { ..., prev: S.layBone(1, i - 1, { ...its options }).release }) (the hand flies back in f 0-5).
//        From s.bone.done on the builder's own row draws that bone. i = the bone's number (the nod side).
//   S.sweep(t, { from: [x, y], to: [x, y], flameAt: [x, y] })   the hand travels from -> to at 2 hh/s; s.flame = { lean (deg, 40 for 4 f as
//        the forearm passes), out (true after), wisp (svg), dist (hh, forearm to flame at the pass: keep 0.3) }.
//   S.hover(t, { over: [x, y] | (t) => [x, y] the top of her back / head, gapUp 0.45 })   open hand, fingers `hover`, tips gapUp hh over the point.
//   S.holdOver(t, { plateAt: [x, y] plate centre, kind "long" })   pinch, the bone's lower end 0.5 hh over the plate centre; NOTHING moves.
//   S.setGently(t, { plateAt, side 1, kind })   0.7 hh sideways in 60 f, down 0.5 in 24 f, no bounce, no dust; fingers open one by one 4 f
//        apart, hand lifts 0.3. dur 3.4 s. s.bone as in layBone.
//   S.gapBend(t, { shoulderAt: [x, y] her shoulder })   45 f: f 0-10 the brim, tilted 60 deg, slides in under the thatch; f 10-24 head and
//        chest fold over the wall top (head centre 0.9 over -> 0.8 under the wall top), two glints; f 16-40 the near arm comes over,
//        fingers open from grip to spread 35 one by one 5 f apart, tips 0.35 hh from her shoulder; f 40-45 the lip ring forms.
//        s.thatch = hh the thatch lifts (0.3).
// PAINTERS: S.bone(kind, x, y, rot deg, k) -> svg (centre at x, y; rot 0 = lying along +x, 90 = upright on screen); S.boneKinds = lengths
//   in hh { long 1.3, mid 0.9, short 0.5, rib 0.8, knuckle 0.25 }; no skull. S.sack({ x, y (floor point under it), k, squash 0, open 0..1,
//   bow: null | [dx, dy] px (the pulled bow end; open it after), t }) -> { svg, back, front (the front lip: draw a pinched bone between),
//   lip: [x, y] (pinch `from` point), bowEnd: [x, y] }. S.dust(x, y, k, f, seed) -> svg (12 f). S.fingerPose(name, t) / S.mixPose(a, b, u).
//   S.hand({ wrist: [x, y], dir, k, fingers, thumb, curl }) -> { svg, tips, pinch, tip } (the hand alone: sheets and inserts; logs with cover).
// FINGER POSES: hang (spread 8) | creep (bend wave 0 -> 50 -> 0, 4 f apart, 16 f loop) | pinch (thumb + index, others fanned 25) |
//   grip (curled 80) | hover (spread 35, tips down, each flexing 6 deg on a 20 f loop, 5 f apart). 3 fingers + thumb, 2 smooth segments
//   each, no knuckles / nails / claws; joints bend to the palm only; fingers never cross.
// DRAWING CHOICES (Fable, designer): sleeves torn 0.3 down the forearm (DESIGN said mid forearm: the long bare forearm is the scare);
//   glints sit at head centre height so the brim edge clears them; the fist (grip) is drawn flat (palm + folded stubs); a pinch turns
//   the hand 47 deg so thumb + index meet under the wrist; no drawn whistle marks, no skull, 3 fingers + thumb everywhere.
// PHONE SIZES: face acting: k 150+ (glint 16 px, lip ring 30 px); acting fingers 110 px+ (k 110+); a subject bone 90 px+.
// CHECKS: logs logHead, logArm, logHand (big: true), logLeg (creature: true) per draw; owner "silbon" (o.owner).
import { INK } from "../../legend.mjs";
import { logArm, logLeg, logHand, logHead } from "../../limbs.mjs";
import { project, add, mul, sub, len, unit, D2R } from "../../kit/skeleton.mjs";
import { tubeOutline } from "../../folklimbs.mjs";
import { smoothD, pathD, uid, inkW, lineW, mix, shape, tube, line } from "../stock/draw.mjs";

export const SILBON = { H: 12, headC: 11.42, chin: 10.85, neck: 10.35, shoulder: 10.2, waist: 7.9, hip: 5.9, knee: 3.0, ankle: 0.3, sw: 0.62, hw: 0.36, ua: 3.1, fa: 3.1, hand: 1.5, armW: 0.2, legW: 0.26, neckW: 0.18, foot: 1.2, brim: 1.35, hatTop: 12.5 };
export const COL = {
  skin: "#a7a0b6", skinS: "#7c7592", skinD: "#4d4766", shadow: "#241f3d", glint: "#f4f1d0", halo: "#cfe0a8", lips: "#8d84a3", hole: "#130f22",
  straw: "#d8b565", strawS: "#b08c45", strawD: "#7c5e2f", under: "#5a4630", cord: "#3a2a2a", loose: "#e8cf8a",
  shirt: "#b8b2a2", shirtS: "#8e8878", shirtD: "#5e5a5c", patch: "#9a8f76", stitch: "#4a4452", trou: "#3d3760", trouS: "#2b2647", rope: "#b08c45",
  sack: "#9c7a48", sackS: "#765a30", sackD: "#4f3b20", weave: "#c2a268", sackCord: "#d8b565", bone: "#efe6d0", boneS: "#cfc3a1", boneL: "#6b6157", far: "#1a1730", wisp: "#cfc6d8",
};
const P = SILBON, C = COL, FPS = 30, SLEEVE = 0.3;   // SLEEVE: where the torn sleeve ends along the forearm
const n = (v) => Math.round(v * 10) / 10;
const lerp = (a, b, u) => a + (b - a) * u, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const dirA = (a) => [0, Math.cos(a * D2R), Math.sin(a * D2R)];
const rot2 = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
const u2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const angD = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R;
const turn = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
const P2 = (p) => [+p[0].toFixed(2), +p[1].toFixed(2)];
const tubeD = (axis, widths) => smoothD(tubeOutline(axis, widths), true, 0.2);
const fill = (d, col, o = "") => `<path d="${d}" fill="${col}"${o}/>`;
const stroke = (d, col, w, o = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${o}/>`;
const circ = (c, r, col, o = "") => `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r)}" fill="${col}"${o}/>`;
const ell = (c, rx, ry, col, rot = 0, o = "") => `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(Math.abs(rx))}" ry="${n(Math.abs(ry))}" fill="${col}"${rot ? ` transform="rotate(${n(rot)} ${n(c[0])} ${n(c[1])})"` : ""}${o}/>`;

// ---------------------------------------------------------------------------------------------------------------- finger poses
// a pose = { name, s (spread deg of index / ring from the middle), b: [[b1, b2] x 3] (index, middle, ring: bends toward the palm),
//   fan: [deg x 3] (lifted away from the palm, seen edge-on), th: [spread, bend], pin 0..1 (thumb tip meets the index tip), edge 0 flat .. 1 edge-on }
export const FINGERS = ["hang", "creep", "pinch", "grip", "hover"];
export function fingerPose(name = "hang", t = 0) {
  if (name && typeof name === "object") return name;
  const f = t * FPS;
  if (name === "creep") { const w = (i) => { const u = (((f - 4 * i) % 16) + 16) % 16 / 16; return Math.sin(Math.PI * clamp(u / 0.75)) ** 2; }; return { name, s: 10, b: [0, 1, 2].map((i) => [50 * w(i), 8 + 34 * w(i)]), fan: [0, 0, 0], th: [34, 10 + 20 * w(3)], pin: 0, edge: 0.85 }; }
  if (name === "pinch") return { name, s: 25, b: [[35, 100], [6, 10], [4, 8]], fan: [0, 14, 34], th: [30, 30], pin: 1, edge: 1 };
  if (name === "grip") return { name, s: 5, b: [[88, 85], [88, 85], [88, 85]], fan: [0, 0, 0], th: [12, 55], pin: 0, edge: 0.12 };
  if (name === "hover") { const w = (i) => 6 * Math.sin(2 * Math.PI * (f - 5 * i) / 20); return { name, s: 35, b: [0, 1, 2].map((i) => [14 + w(i), 16 + w(i)]), fan: [0, 0, 0], th: [52, 12 + w(3)], pin: 0, edge: 0.2 }; }
  return { name: "hang", s: 8, b: [[8, 12], [6, 10], [10, 14]], fan: [0, 0, 0], th: [36, 12], pin: 0, edge: 0.25 };
}
// blend two poses; u = one number or [index, middle, ring, thumb] (fingers open one by one)
export function mixPose(a, b, u) {
  const A = fingerPose(a), B = fingerPose(b), U = Array.isArray(u) ? u : [u, u, u, u], m = (U[0] + U[1] + U[2]) / 3;
  return { name: m < 0.5 ? A.name : B.name, s: lerp(A.s, B.s, m), b: [0, 1, 2].map((i) => [lerp(A.b[i][0], B.b[i][0], U[i]), lerp(A.b[i][1], B.b[i][1], U[i])]), fan: [0, 1, 2].map((i) => lerp(A.fan[i], B.fan[i], U[i])),
    th: [lerp(A.th[0], B.th[0], U[3]), lerp(A.th[1], B.th[1], U[3])], pin: lerp(A.pin, B.pin, U[3]), aim: lerp(A.aim ?? A.pin, B.aim ?? B.pin, (m * 3 + U[3]) / 4), edge: lerp(A.edge, B.edge, m) };
}
// the hand in its own frame (hh): wrist at 0,0, +u along the hand, +v = the thumb side when ts = 1
function handGeom(fp, ts = 1, cs = ts) {
  const ed = fp.edge, pw = 0.34 * (1 - 0.42 * ed), R = (a) => [Math.cos(a), Math.sin(a)], Ls = [0.9, 1.0, 0.9];
  const build = (extra) => [0, 1, 2].map((i) => {
    const j = 1 - i, base = [0.5, ts * j * 0.105 * (1 - 0.5 * ed)], b1 = fp.b[i][0] + (i === 0 ? extra : 0), b2 = fp.b[i][1] + (i === 0 ? 0.6 * extra : 0);
    const a1 = (ts * j * fp.s * (1 - ed) + cs * b1 * ed - cs * fp.fan[i]) * D2R, a2 = a1 + cs * b2 * ed * D2R;
    const l1 = 0.55 * Ls[i] * Math.max(0.16, Math.cos(b1 * (1 - ed) * D2R)), l2 = 0.45 * Ls[i] * Math.max(0.14, Math.cos((b1 + b2) * (1 - ed) * D2R));
    const mid = [base[0] + l1 * R(a1)[0], base[1] + l1 * R(a1)[1]], tip = [mid[0] + l2 * R(a2)[0], mid[1] + l2 * R(a2)[1]];
    return { pts: [base, mid, tip], tip };
  });
  const tb = [lerp(0.2, 0.42, fp.pin), ts * pw * lerp(0.36, 0.6, fp.pin)], t1 = ts * fp.th[0] * D2R, t2 = t1 - ts * fp.th[1] * D2R;
  let fingers = build(0), tm = [tb[0] + 0.33 * R(t1)[0], tb[1] + 0.33 * R(t1)[1]], tt = [tm[0] + 0.27 * R(t2)[0], tm[1] + 0.27 * R(t2)[1]];
  if (fp.pin > 0) {
    let x = 0; while (x < 60 && Math.hypot(fingers[0].tip[0] - tb[0], fingers[0].tip[1] - tb[1]) > 0.585) { x += 4; fingers = build(x * fp.pin); }
    const T = fingers[0].tip, d = [T[0] - tb[0], T[1] - tb[1]], D = clamp(Math.hypot(d[0], d[1]), 0.08, 0.598), ux = d[0] / (Math.hypot(d[0], d[1]) || 1), uy = d[1] / (Math.hypot(d[0], d[1]) || 1);
    const a = (0.33 * 0.33 - 0.27 * 0.27 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, 0.33 * 0.33 - a * a)), sd = ts * (ux >= 0 ? 1 : -1);
    const im = [tb[0] + ux * a - uy * h * sd, tb[1] + uy * a + ux * h * sd], it = [tb[0] + ux * D, tb[1] + uy * D];
    tm = lerp2(tm, im, fp.pin); tt = lerp2(tt, it, fp.pin);
  }
  const palm = [[-0.04, -0.075], [0.22, -pw * 0.4], [0.5, -pw / 2], [0.6, -pw * 0.32], [0.63, 0], [0.6, pw * 0.32], [0.5, pw / 2], [0.22, pw * 0.4], [-0.04, 0.075]];
  const curled = (fp.b[0][0] + fp.b[1][0] + fp.b[2][0]) / 3 * ed > 40;
  return { palm, fingers, thumb: { pts: [tb, tm, tt], tip: tt }, tip: fingers[1].tip, pinch: fp.pin > 0.5 ? lerp2(fingers[0].tip, tt, 0.5) : fingers[0].tip, curled, grip: [0.45, 0] };
}
// the hand on screen: wrist W px, a = deg the hand points, k. -> { svg, tips, thumb, pinch, tip, grip }
function handSvg(W, a, k, fp, ts, cs) {
  const G = handGeom(fp, ts, cs), ca = Math.cos(a * D2R), sa = Math.sin(a * D2R), M = (p) => [W[0] + (p[0] * ca - p[1] * sa) * k, W[1] + (p[0] * sa + p[1] * ca) * k];
  const fw = [0.095 * k, 0.074 * k, 0.05 * k], parts = [];
  const fd = G.fingers.map((f) => tubeD(f.pts.map(M), fw)), td = tubeD(G.thumb.pts.map(M), [0.1 * k, 0.076 * k, 0.052 * k]), pd = smoothD(G.palm.map(M), true, 0.4);
  const order = G.curled ? [pd, fd[2], fd[1], fd[0], td] : [fd[2], fd[1], fd[0], pd, td], lw = Math.max(0.8, 0.012 * k);
  let s = "";
  for (const d of order) s += stroke(d, INK, 2 * inkW(k));
  for (const d of order) s += d === pd ? fill(d, C.skin) : `<path d="${d}" fill="${C.skin}" stroke="${C.skinS}" stroke-width="${n(lw)}"/>`;
  if (!G.curled) s += fill(pd, C.skin);
  return { svg: s, tips: G.fingers.map((f) => M(f.tip)), thumb: M(G.thumb.tip), pinch: M(G.pinch), tip: M(G.tip), grip: M(G.grip), local: G };
}
// the hand alone (sheets, inserts). Logs a hand with cover (no arm in the picture on purpose).
export function hand(o = {}) {
  const k = o.k ?? 150, fp = fingerPose(o.fingers ?? "hang", o.t ?? 0), H = handSvg(o.wrist ?? [0, 0], o.dir ?? 90, k, fp, o.thumb ?? 1, (o.thumb ?? 1) * (o.curl ?? 1));
  if (!o.silent) logHand({ owner: (o.owner ?? "silbon") + ".hand", wrist: P2(o.wrist ?? [0, 0]), tip: P2(H.tip), grip: P2(H.pinch), pose: fp.name, headH: k, big: true, cover: o.cover ?? "an insert of the hand alone" });
  return H;
}

// ---------------------------------------------------------------------------------------------------------------- bones, sack, dust
export const boneKinds = { long: 1.3, mid: 0.9, short: 0.5, rib: 0.8, knuckle: 0.25 };
export function bone(kind = "long", x = 0, y = 0, rot = 0, k = 100) {
  const L = (boneKinds[kind] ?? 0.9) * k, lw = Math.max(1, 0.016 * k), g = (s) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})">${s}</g>`;
  if (kind === "rib") {
    const w = 0.07 * k, d = `M${n(-L / 2)},${n(0.1 * k)} Q${n(-0.05 * L)},${n(-0.3 * k)} ${n(L / 2)},${n(0.06 * k)}`, e = [-L / 2, 0.1 * k];
    return g(stroke(d, C.boneL, w + 2 * lw) + circ([e[0] - 0.01 * k, e[1] - 0.04 * k], 0.05 * k + lw, C.boneL) + circ([e[0] + 0.01 * k, e[1] + 0.045 * k], 0.045 * k + lw, C.boneL)
      + stroke(d, C.bone, w) + circ([e[0] - 0.01 * k, e[1] - 0.04 * k], 0.05 * k, C.bone) + circ([e[0] + 0.01 * k, e[1] + 0.045 * k], 0.045 * k, C.bone) + stroke(`M${n(-L / 2 + 0.1 * k)},${n(0.05 * k)} Q${n(-0.03 * L)},${n(-0.25 * k)} ${n(L / 2 - 0.08 * k)},${n(0.07 * k)}`, C.boneS, w * 0.3));
  }
  const w = (kind === "knuckle" ? 0.05 : kind === "short" ? 0.045 : 0.05) * k, r = w * 1.5, a = Math.max(0, L / 2 - r);
  const knobs = [[-a, -r * 0.72], [-a, r * 0.72], [a, -r * 0.72], [a, r * 0.72]];
  const rect = (g2, c2) => `<rect x="${n(-a)}" y="${n(-w - g2)}" width="${n(2 * a)}" height="${n(2 * (w + g2))}" fill="${c2}"/>`;
  return g(rect(lw, C.boneL) + knobs.map((c) => circ(c, r + lw, C.boneL)).join("") + rect(0, C.bone) + knobs.map((c) => circ(c, r, C.bone)).join("")
    + `<rect x="${n(-a * 0.9)}" y="${n(w * 0.25)}" width="${n(1.8 * a)}" height="${n(w * 0.75)}" fill="${C.boneS}"/>`);
}
// the offset of a bone's +end from its centre (px)
export const boneEnd = (kind, rot, k) => rot2([(boneKinds[kind] ?? 0.9) * k / 2, 0], rot * D2R);
export function dust(x, y, k, f, seed = 1, col = "#b9a58a") {
  if (f < 0 || f > 12) return "";
  const u = f / 12; let s = "";
  for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1, r = (0.08 + 0.1 * hash(i, seed)) * k * (0.5 + u); s += ell([x + sd * (0.15 + 0.35 * u + 0.1 * i) * k, y - (0.05 + 0.22 * u * hash(i + 3, seed)) * k], r * 1.3, r, col, 0, ` opacity="${n(0.42 * (1 - u))}"`); }
  return s;
}
// the sack's body in a frame: N = neck point px, ang = deg its axis runs (neck -> bottom), k. o: squash, rattle (s), flip, bow, open, detail
function sackBody(N, ang, k, o = {}) {
  const sq = o.squash ?? 0, ax = [Math.cos(ang * D2R), Math.sin(ang * D2R)], pe = [-ax[1], ax[0]], fl = o.flip ? -1 : 1, open = o.open ?? 0;
  const pt = (a, b) => [N[0] + (ax[0] * a * (1 - sq) + pe[0] * b * fl * (1 + 0.6 * sq)) * k, N[1] + (ax[1] * a * (1 - sq) + pe[1] * b * fl * (1 + 0.6 * sq)) * k];
  const rt = o.rattle != null && o.rattle >= 0 && o.rattle < 0.4 ? Math.sin(o.rattle * FPS / 12 * Math.PI * 3) * (1 - o.rattle / 0.4) : 0;
  const bumps = [[0.85, 1], [1.5, -1], [2.05, 1], [1.2, -1], [1.75, 1]].map(([a, sd], i) => [a + 0.04 * rt * (i % 2 ? 1 : -1), sd]);
  const half = (a) => { const pr = [[-0.1, 0.2 + 0.25 * open], [0.08, 0.13 + 0.3 * open], [0.22, 0.12 + 0.3 * open], [0.4, 0.32 + 0.12 * open], [0.7, 0.58], [1.2, 0.74], [1.75, 0.75], [2.15, 0.6], [2.38, 0.3], [2.44, 0]]; for (let i = 0; i < pr.length - 1; i++) if (a <= pr[i + 1][0]) return lerp(pr[i][1], pr[i + 1][1], (a - pr[i][0]) / (pr[i + 1][0] - pr[i][0])); return 0; };
  const side = (sd) => { const out = []; for (let i = 0; i <= 26; i++) { const a = -0.1 + 2.54 * i / 26; let b = half(a); for (const [ba, bs] of bumps) if (bs === sd) b += 0.075 * Math.exp(-(((a - ba) / 0.13) ** 2)); out.push(pt(a, sd * b)); } return out; };
  const pts = side(1).concat(side(-1).reverse()), d = smoothD(pts, true, 0.3), id = uid("sk"), lw = lineW(k);
  let s = shape(d, pts, C.sack, C.sackS, k, { band: 0.3 }), w = "";
  if (k >= 26) {
    for (let c0 = -1; c0 <= 3.4; c0 += 0.12) { w += stroke(pathD([pt(c0 - 0.85, -0.85), pt(c0 + 0.85, 0.85)], false), C.weave, lw * 0.8) + stroke(pathD([pt(c0 + 0.85, -0.85), pt(c0 - 0.85, 0.85)], false), C.sackD, lw * 0.6); }
    const q = [pt(1.3, -0.32), pt(1.72, -0.36), pt(1.76, 0.04), pt(1.34, 0.08)];
    w += `<path d="${pathD(q)}" fill="${C.patch}" stroke="${C.stitch}" stroke-width="${n(lw)}"/>`;
    for (let i = 0; i < 6; i++) { const e0 = lerp2(q[i % 4], q[(i + 1) % 4], 0.3 + 0.4 * hash(i, 5)), m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], o2 = u2([e0[0] - m[0], e0[1] - m[1]]); w += stroke(pathD([[e0[0] - o2[0] * 0.05 * k, e0[1] - o2[1] * 0.05 * k], [e0[0] + o2[0] * 0.05 * k, e0[1] + o2[1] * 0.05 * k]], false), C.stitch, lw * 1.2); }
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" opacity="0.62">${w}</g>`;
  }
  // the tie + slip bow (bow: null = tied; [dx, dy] px = the end pulled out; open > 0.5: the cord lies loose)
  const tA = pt(0.22, -0.15), tB = pt(0.22, 0.15), bowAt = pt(0.24, 0.16), bowEnd0 = [bowAt[0] + 0.1 * k * fl, bowAt[1] + 0.3 * k];
  const bowEnd = o.bow ? [bowEnd0[0] + o.bow[0], bowEnd0[1] + o.bow[1]] : bowEnd0;
  let cord = "";
  if (open < 0.5) {
    cord += stroke(pathD([tA, tB], false), INK, 0.09 * k) + stroke(pathD([tA, tB], false), C.sackCord, 0.055 * k);
    const pulled = o.bow ? Math.hypot(o.bow[0], o.bow[1]) / (0.6 * k) : 0;
    if (pulled < 0.9) for (const sd of [-1, 1]) cord += ell([bowAt[0] + sd * 0.1 * k * (1 - pulled), bowAt[1] - 0.03 * k], 0.1 * k * (1 - pulled), 0.05 * k, "none", sd * 28, ` stroke="${C.sackCord}" stroke-width="${n(0.035 * k)}"`);
    cord += stroke(`M${n(bowAt[0])},${n(bowAt[1])} Q${n(bowAt[0] + 0.12 * k * fl)},${n(bowAt[1] + 0.1 * k)} ${n(bowEnd[0])},${n(bowEnd[1])}`, C.sackCord, 0.035 * k) + stroke(`M${n(bowAt[0])},${n(bowAt[1])} l${n(-0.08 * k * fl)},${n(0.22 * k)}`, C.sackCord, 0.035 * k);
  } else cord += stroke(`M${n(pt(0.5, 0.5)[0])},${n(pt(0.5, 0.5)[1])} q${n(0.3 * k)},${n(0.5 * k)} ${n(0.1 * k)},${n(1.0 * k)} t${n(0.25 * k)},${n(0.8 * k)}`, C.sackCord, 0.04 * k);
  return { svg: s + cord, pts, pt, bowEnd, d };
}
// the sack as a prop on the floor: neck up, slumped. open 0..1 = the mouth, with bone ends; front = the lip nearest us.
export function sack(o = {}) {
  const k = o.k ?? 100, x = o.x ?? 0, y = o.y ?? 0, sq = 0.3 + (o.squash ?? 0), open = o.open ?? 0, N = [x, y - 2.44 * (1 - sq) * k];
  const B = sackBody(N, 90, k, { squash: sq, open, bow: o.bow, rattle: o.rattle }), lip = [x, N[1] + 0.02 * k];
  let back = "", front = "";
  if (open > 0.05) {
    const rx = (0.2 + 0.26 * open) * (1 + 0.6 * sq) * k, ry = 0.16 * open * k, c = [x, N[1] - 0.02 * k];
    back += ell(c, rx + inkW(k), ry + inkW(k), INK) + ell(c, rx, ry, C.sackD);
    [[-0.5, -18, "mid"], [0.05, 8, "long"], [0.5, 24, "short"]].forEach(([u, r, kind]) => { back += bone(kind, c[0] + u * rx * 0.9, c[1] - 0.12 * k * open, -90 + r, k * 0.8); });
    const id = uid("sl");
    front += `<clipPath id="${id}"><rect x="${n(c[0] - rx - 9)}" y="${n(c[1])}" width="${n(2 * rx + 18)}" height="${n(ry + 0.5 * k)}"/></clipPath><g clip-path="url(#${id})">${ell(c, rx + inkW(k), ry + inkW(k), INK)}${ell(c, rx, ry, C.sack)}${ell([c[0], c[1] - 0.05 * k], rx * 0.92, ry * 0.8, C.sackD)}</g>`;
  }
  return { back: B.svg + back, front, svg: B.svg + back + front, lip, bowEnd: B.bowEnd, top: N };
}

// ---------------------------------------------------------------------------------------------------------------- skeleton (hh, figure space)
function ik(A, T, L1, L2, pole) {
  let d = sub(T, A), D = len(d); if (D < 1e-6) { d = [0, -1, 0]; D = 1e-6; }
  const u = mul(d, 1 / D), max = 0.9995 * (L1 + L2), short = D > max; D = clamp(D, Math.abs(L1 - L2) + 1e-3, max);
  const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  let pv = sub(pole, A); pv = sub(pv, mul(u, pv[0] * u[0] + pv[1] * u[1] + pv[2] * u[2])); pv = unit(pv);
  return { joint: add(add(A, mul(u, a)), mul(pv, h)), end: add(A, mul(u, D)), short };
}
// pose: knee (flex deg) + back (pelvis hh behind the ankles) give the pelvis height (or root: [x, y, z]); hip (deg the lower trunk pitches
// forward), waist (added at the waist joint, 0..40), neck (added at the neck base; - = up), nod (deg the head tips forward, absolute:
// 0 = face upright), headYaw, tilt (head roll), breath (-1..1), feet: { L, R: { z (ankle fwd), x, lift, pitch (heel up), planted } }
export function skeleton(pose = {}) {
  const th = P.hip - P.knee, sh = P.knee - P.ankle, kn = pose.knee ?? 3, back = pose.back ?? 0;
  const D = Math.sqrt(th * th + sh * sh + 2 * th * sh * Math.cos(kn * D2R));
  const root = pose.root ?? [0, P.ankle + Math.sqrt(Math.max(0.01, D * D - back * back)), back];
  const a1 = pose.hip ?? 0, a2 = a1 + clamp(pose.waist ?? 0, 0, 40), a3 = a2 + (pose.neck ?? 0), a4 = pose.nod ?? 0;
  const waist = add(root, mul(dirA(a1), P.waist - P.hip)), chest = add(add(waist, mul(dirA(a2), P.shoulder - P.waist)), [0, 0.03 * (pose.breath ?? 0), 0]);
  const neck = add(chest, mul(dirA(a2), P.neck - P.shoulder)), chin = add(neck, mul(dirA(a3), P.chin - P.neck)), head = add(chin, mul(dirA(a4), P.headC - P.chin));
  const J = { root, waist, chest, neck, chin, head, a1, a2, a3, a4 };
  for (const [S, sd] of [["L", 1], ["R", -1]]) {
    J["shoulder" + S] = add(chest, [sd * P.sw, 0, 0]); J["hip" + S] = add(root, [sd * P.hw, 0, 0]);
    const f = pose.feet?.[S] ?? {}, p = (f.pitch ?? 0) * D2R, cp = Math.cos(p), sp = Math.sin(p), planted = f.planted ?? !((f.lift ?? 0) > 0.01);
    const ball = [sd * (f.x ?? 0.34), f.lift ?? 0, (f.z ?? 0) + 0.56], ank = add(ball, [0, 0.3 * cp + 0.56 * sp, -(0.56 * cp - 0.3 * sp)]);
    const r = ik(J["hip" + S], ank, th, sh, add(J["hip" + S], [sd * 0.1, -1, 3]));
    const dA = sub(r.end, ank);
    J["knee" + S] = r.joint; J["ankle" + S] = r.end; J["heel" + S] = add(add(ball, [0, 0.86 * sp, -0.86 * cp]), dA); J["ball" + S] = add(ball, dA); J["toe" + S] = add(add(ball, [0, planted ? 0 : -0.34 * sp, 0.34 * (planted ? 1 : cp)]), dA); J["planted" + S] = planted;
  }
  return J;
}
const viewOf = (s, at) => at?.yaw ?? s.yaw ?? s.pose?.yaw ?? 35;
// where his head centre lands on screen for a move result (no draw)
export function headAt(s, at) { const J = skeleton(s.pose), p = project(J.head, { x: at.x + (s.x ?? 0) * at.k, y: at.y, k: at.k }, viewOf(s, at)); return [p[0], p[1]]; }
// the `at` that puts his head centre on a screen point
export function atForHead(s, k, pt, yaw) { const h = headAt(s, { x: 0, y: 0, k, yaw }); return { x: pt[0] - h[0], y: pt[1] - h[1], k, ...(yaw != null ? { yaw } : {}) }; }

// ---------------------------------------------------------------------------------------------------------------- face states
const FACE = {
  shadow: { sh: 1, gl: 0.11, half: 0, ring: 0, purse: 0, cheek: 1, brim: 0, gap: 0 },
  whistle: { sh: 1, gl: 0.11, half: 0, ring: 1, purse: 0, cheek: 1.3, brim: 0, gap: 0 },
  stare: { sh: 0, gl: 0.15, half: 0, ring: 0, purse: 0, cheek: 1, brim: -10, gap: 0 },
  count: { sh: 1, gl: 0.11, half: 1, ring: 0, purse: 1, cheek: 1.1, brim: 0, gap: 0 },
  gapFace: { sh: 1, gl: 0.11, half: 0, ring: 0, purse: 0.8, cheek: 0, brim: 0, gap: 1 },
};
export const FACES = Object.keys(FACE);
function faceOf(f) {
  if (Array.isArray(f)) { const A = faceOf(f[0]), B = faceOf(f[1]), o = {}; for (const key of Object.keys(A)) o[key] = lerp(A[key], B[key], f[2]); return o; }
  return typeof f === "object" && f ? { ...FACE.shadow, ...f } : FACE[f] ?? FACE.shadow;
}
export const notePulse = (t, notes = [], len2 = 0.3) => { let v = 0; for (const t0 of notes) { const u = (t - t0) / len2; if (u >= 0 && u <= 1) v = Math.max(v, Math.sin(Math.PI * u)); } return v; };
export const blinkAt = (t, t0) => { const f = (t - t0) * FPS; return f < 0 || f > 4 ? 0 : Math.sin(Math.PI * f / 4); };

// the head: Cc = centre px, up = unit screen vector of the head's axis, Yh = its yaw. -> { svg, strands, glints, mouth, pts }
function headParts(Cc, up, k, Yh, F, st, lag) {
  const c = Math.cos(Yh * D2R), s = Math.sin(Yh * D2R), rt = [-up[1], up[0]], pt = (x, y) => [Cc[0] + (rt[0] * x + up[0] * y) * k, Cc[1] + (rt[1] * x + up[1] * y) * k];
  const ws = 1 - 0.08 * Math.abs(s), lo = 0.1 * s, hi = -0.05 * s;
  const half = [[0, 0.575, hi], [0.2, 0.53, hi], [0.29, 0.36, hi], [0.31, 0.12, 0], [0.285, -0.1, lo * 0.5], [0.215, -0.34, lo], [0.15, -0.5, lo], [0.07, -0.57, lo]];
  const pts = half.map(([x, y, d]) => pt(x * ws + d, y)).concat(half.slice().reverse().map(([x, y, d]) => pt(-x * ws + d, y))), d = smoothD(pts, true, 0.4), id = uid("sh");
  const gap = F.gap > 0.5, lw = lineW(k);
  let sv = gap ? fill(d, "#1c1832") : stroke(d, INK, 2 * inkW(k)) + fill(d, C.skin);
  const face = c > -0.25, ye = lerp(-0.14, -0.8, F.sh);
  let inner = "";
  if (!gap) {
    if (face && F.sh < 0.98) {   // the lit lower face: cheek wedges, nose, shade side
      for (const sd of [-1, 1]) { if (Math.abs(s) > 0.75 && sd === Math.sign(s)) continue; inner += fill(pathD([pt(sd * 0.3 * ws + lo * 0.4, -0.02), pt(sd * 0.13 + lo, -0.3 - 0.05 * F.cheek), pt(sd * 0.25 * ws + lo, -0.34)]), C.skinD, ` opacity="${n(0.75)}"`); }
      inner += stroke(pathD([pt(s * 0.26, 0.02), pt(s * 0.3 + 0.012, -0.2)], false), C.skinD, lw * 1.5);
    }
    inner += fill(smoothD([pt(-0.5, 0.7), pt(0.5, 0.7), pt(0.5, ye + 0.1), pt(0.22, ye + 0.02), pt(0, ye - 0.03), pt(-0.22, ye + 0.02), pt(-0.5, ye + 0.1)], true, 0.3), C.shadow, ` opacity="0.95"`);
    if (face && F.sh > 0.5 && k >= 40) {   // in the shadow the hollows only just read
      for (const sd of [-1, 1]) { if (Math.abs(s) > 0.75 && sd === Math.sign(s)) continue; inner += fill(pathD([pt(sd * 0.3 * ws + lo * 0.4, -0.04), pt(sd * 0.14 + lo, -0.3 - 0.06 * F.cheek), pt(sd * 0.25 * ws + lo, -0.36)]), C.hole, ` opacity="${n(0.45 * Math.min(1.4, F.cheek))}"`); }
      inner += stroke(pathD([pt(s * 0.26, 0.0), pt(s * 0.3 + 0.012, -0.2)], false), C.skinD, lw * 1.2, ` opacity="0.6"`);
    }
    sv += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
  }
  // glints + lips
  const glints = [], mouth = pt(s * 0.23, -0.36); let ft = "";
  if (face) {
    const r = F.gl / 2 * k, bl = clamp(st.blink ?? 0);
    for (const sd of [-1, 1]) {
      const far = sd === Math.sign(s) && Math.abs(s) > 0.1; if (far && Math.abs(s) > 0.8) continue;
      const g = pt(s * 0.2 + sd * 0.13 * c, 0), rr = r * (far ? 0.92 : 1), ry = rr * (1 - 0.88 * bl), ang = Math.atan2(rt[1], rt[0]) / D2R; glints.push(g);
      ft += ell(g, rr * (F.gl > 0.13 ? 1.7 : 2.2), Math.max(ry, rr * 0.3) * (F.gl > 0.13 ? 1.7 : 2.2), C.halo, ang, ` opacity="0.3"`);
      if (F.half > 0.5 && bl < 0.5) ft += `<path d="M${n(-rr)},0 A${n(rr)},${n(rr)} 0 0 0 ${n(rr)},0 Z" fill="${C.glint}" transform="translate(${n(g[0])} ${n(g[1])}) rotate(${n(ang)})"/>`;
      else ft += ell(g, rr, ry, C.glint, ang);
    }
    const mw = 0.45 + 0.55 * Math.abs(c), ang = Math.atan2(rt[1], rt[0]) / D2R;
    if (F.ring > 0.05) {
      const sc = (0.45 + 0.55 * F.ring) * (1 - 0.15 * clamp(st.note ?? 0)), rx = 0.1 * k * sc * mw, ry = 0.12 * k * sc;
      ft += ell(mouth, rx + lw, ry + lw, C.hole, ang) + ell(mouth, rx, ry, C.lips, ang) + ell(mouth, 0.035 * k * sc * mw * 1.15, 0.035 * k * sc * 1.15, C.hole, ang);
      for (let i = 0; i < 4; i++) { const a = (45 + 90 * i) * D2R, o1 = pt(s * 0.23 + Math.cos(a) * 0.125 * sc * mw, -0.36 + Math.sin(a) * 0.145 * sc), o2 = pt(s * 0.23 + Math.cos(a) * 0.175 * sc * mw, -0.36 + Math.sin(a) * 0.2 * sc); ft += stroke(pathD([o1, o2], false), C.lips, lw * 1.3, ` opacity="${n(F.ring)}"`); }
    } else if (F.purse > 0.3) {
      ft += ell(mouth, 0.065 * k * mw + lw * 0.6, 0.05 * k + lw * 0.6, C.hole, ang) + ell(mouth, 0.065 * k * mw, 0.05 * k, C.lips, ang) + stroke(pathD([pt(s * 0.23 - 0.03 * mw, -0.36), pt(s * 0.23 + 0.03 * mw, -0.36)], false), C.hole, lw);
      for (const sd of [-1, 1]) ft += stroke(pathD([pt(s * 0.23 + sd * 0.085 * mw, -0.345), pt(s * 0.23 + sd * 0.12 * mw, -0.33)], false), C.lips, lw);
    } else ft += stroke(pathD([pt(s * 0.23 - 0.06 * mw, -0.36), pt(s * 0.23 + 0.06 * mw, -0.36)], false), F.sh > 0.5 ? C.lips : C.skinD, lw * 1.7);
  }
  // 6 lank strands to the jaw (more across the back of the head from behind)
  let hair = "";
  const xs = c < -0.3 ? [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, -0.26, 0.26] : [-0.31, -0.27, -0.22, 0.22, 0.27, 0.31];
  if (!gap) xs.forEach((x0, i) => { const x = x0 * (0.45 + 0.55 * Math.abs(c)) - s * (0.1 + 0.1 * (i % 3)) * (x0 * s > 0 ? 0.4 : 1), a = pt(x, 0.44), e = pt(x * 1.06, -0.36 - 0.24 * hash(i, 3)), b = [e[0] + lag[0] * k * 0.5, e[1] + lag[1] * k * 0.3], m = lerp2(a, b, 0.55); hair += stroke(`M${n(a[0])},${n(a[1])} Q${n(m[0] - lag[0] * k * 0.2 + (i % 2 ? 1 : -1) * 0.02 * k)},${n(m[1])} ${n(b[0])},${n(b[1])}`, C.shadow, (0.05 - 0.012 * (i % 2)) * k); });
  return { svg: sv, feat: ft, hair, glints, mouth, pts, chin: pt(lo, -0.575) };
}

// the hat: Hc = brim centre px, elev = deg we look down on the brim (< 0: from below), rot = deg its axis leans on screen
const BITES = [[1.15, 0.3, 0.2], [3.7, 0.22, 0.17], [5.75, 0.27, 0.15]];
function hatParts(Hc, k, Yh, elev, rot, lag, det) {
  const rx = P.brim * k, sg = elev >= 0 ? 1 : -1, ratio = Math.max(0.15, Math.abs(Math.sin(elev * D2R))), ry = rx * ratio * sg, yh = Yh * D2R, cr = Math.cos(rot * D2R), sr = Math.sin(rot * D2R);
  const at = (phi, r, dy = 0) => { const X = rx * r * Math.sin(phi + yh), Yv = ry * r * Math.cos(phi + yh) + dy; return [Hc[0] + X * cr - Yv * sr, Hc[1] + X * sr + Yv * cr]; };
  const edgeR = (i, N) => { const phi = i / N * 2 * Math.PI; let r = 1 + 0.035 * (hash(i, N) - 0.5); for (const [b, dd, w] of BITES) { const dl = Math.abs(((phi - b + Math.PI * 3) % (2 * Math.PI)) - Math.PI); if (dl < w) r -= (dd / P.brim) * (1 - (dl / w) ** 2); } return r; };
  const N = 96, top = [], und = [];
  for (let i = 0; i < N; i++) { const phi = i / N * 2 * Math.PI, r = edgeR(i, N); top.push(at(phi, r)); und.push(at(phi, r * 0.985, 0.1 * k)); }
  const dTop = smoothD(top, true, 0.25), below = sg < 0, id = uid("hb"), lw = lineW(k);
  const under = sg > 0 ? stroke(smoothD(und, true, 0.25), INK, 2 * inkW(k)) + fill(smoothD(und, true, 0.25), C.under) : "";
  let brim = shape(dTop, top, below ? C.under : C.straw, below ? "#3f3122" : C.strawS, k, { band: 0.24 }), inner = "";
  if (det >= 2) {
    const ring = (r) => { const q = []; for (let i = 0; i < 48; i++) q.push(at(i / 48 * 2 * Math.PI, r)); return smoothD(q, true, 0.5); };
    if (!below) inner += fill(ring(0.4), C.strawS, ` opacity="0.55"`);
    for (const r of [0.4, 0.53, 0.66, 0.79, 0.92]) inner += stroke(ring(r), below ? "#3f3122" : C.strawS, lw * 1.1);
    for (let j = 0; j < 56; j++) { const phi = j / 56 * 2 * Math.PI + (hash(j, 9) - 0.5) * 0.05, r0 = [0.4, 0.53, 0.66, 0.79][j % 4] + 0.01; inner += stroke(pathD([at(phi, r0), at(phi + 0.02, r0 + 0.115)], false), below ? "#3f3122" : C.strawD, lw * 0.8, ` opacity="0.8"`); }
    brim += `<clipPath id="${id}"><path d="${dTop}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
  }
  // the torn flap: 0.5 wide, droops 0.25
  const fl = [4.96, 5.08, 5.2, 5.32].map((p) => at(p, 0.99)), dr = (p, dy) => { const q = at(p, 1.0); return [q[0] + lag[0] * k * 0.6, q[1] + (dy + lag[1] * 0.4) * k]; };
  const flap = [...fl, dr(5.28, 0.2), dr(5.18, 0.3), dr(5.12, 0.17), dr(5.04, 0.27), dr(4.98, 0.12)];
  let fs = `<path d="${pathD(flap)}" fill="${below ? C.under : C.strawS}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.8)}" stroke-linejoin="round"/>`;
  if (det >= 2) fs += stroke(pathD([fl[1], dr(5.18, 0.26)], false), C.strawD, lw) + stroke(pathD([fl[2], dr(5.08, 0.2)], false), C.strawD, lw);
  // crown: 0.75 wide, 0.5 high, dented, cord band
  let crown = "";
  if (elev > -8) {
    const a = 0.375 * k, b = a * ratio, h = 0.5 * k * Math.cos(elev * D2R), cp = (x, y) => [Hc[0] + x * cr - y * sr, Hc[1] + x * sr + y * cr];
    const cpts = [cp(-a, 0), cp(-a * 0.72, b * 0.72), cp(0, b), cp(a * 0.72, b * 0.72), cp(a, 0), cp(a * 0.9, -h * 0.6), cp(a * 0.78, -h), cp(a * 0.32, -h - 0.05 * k), cp(0, -h + 0.06 * k), cp(-a * 0.32, -h - 0.05 * k), cp(-a * 0.78, -h), cp(-a * 0.9, -h * 0.6)];
    crown = shape(smoothD(cpts, true, 0.35), cpts, C.straw, C.strawS, k, { band: 0.3 });
    if (det >= 2) for (const u of [-0.55, -0.2, 0.15, 0.5]) crown += stroke(pathD([cp(a * u, b * 0.6 - 0.12 * k), cp(a * u * 0.85, -h * 0.85)], false), C.strawS, lw * 0.9);
    const band = smoothD([cp(-a * 0.97, -0.05 * k), cp(-a * 0.7, b * 0.72 - 0.05 * k), cp(0, b - 0.05 * k), cp(a * 0.7, b * 0.72 - 0.05 * k), cp(a * 0.97, -0.05 * k)], false, 0.5);
    crown += stroke(band, C.cord, 0.085 * k);
  }
  // 22 loose straws 0.08-0.30: they trail the head by the lag
  let straws = "";
  if (det >= 1) for (let j = 0; j < 22; j++) {
    const i = Math.floor(hash(j, 21) * N), phi = i / N * 2 * Math.PI, p0 = at(phi, edgeR(i, N) * 0.98), L = (0.08 + 0.22 * hash(j, 22)) * k, d0 = u2([p0[0] - Hc[0], (p0[1] - Hc[1]) * 2.2]);
    const p1 = [p0[0] + d0[0] * L * 0.85 + lag[0] * k * (L / (0.3 * k)) * 0.8, p0[1] + d0[1] * L * 0.4 + 0.4 * L + lag[1] * k * (L / (0.3 * k)) * 0.5];
    straws += stroke(pathD([p0, p1], false), C.loose, Math.max(1, lw * 1.3));
  }
  return { under, brim: brim + fs, crown, straws, below, rx, ry, at };
}

// ---------------------------------------------------------------------------------------------------------------- arms
function arm2(S, W, k, pref, max = 0.95) {
  const L = P.ua * k, dx = W[0] - S[0], dy = W[1] - S[1], D0 = Math.hypot(dx, dy) || 1e-6, D = clamp(D0, 0.05 * k, max * 2 * L), ux = dx / D0, uy = dy / D0;
  const a = D / 2, h = Math.sqrt(Math.max(0, L * L - a * a)), E = (sd) => [S[0] + ux * a - uy * h * sd, S[1] + uy * a + ux * h * sd];
  let sd;
  if (typeof pref === "number") sd = pref;
  else if (pref?.x) sd = (E(1)[0] - E(-1)[0]) * pref.x >= 0 ? 1 : -1;
  else if (pref?.y) sd = (E(1)[1] - E(-1)[1]) * pref.y >= 0 ? 1 : -1;
  else if (pref?.to) sd = Math.hypot(E(1)[0] - pref.to[0], E(1)[1] - pref.to[1]) <= Math.hypot(E(-1)[0] - pref.to[0], E(-1)[1] - pref.to[1]) ? 1 : -1;
  else sd = E(1)[1] >= E(-1)[1] ? 1 : -1;
  const wr = [S[0] + ux * D, S[1] + uy * D];
  if (!pref?.to && wr[1] > S[1] && E(sd)[1] < S[1] - 0.1 * k) sd = -sd;   // the elbow never rises over the shoulder while the hand is below it
  return { el: E(sd), wr, short: D0 > D + 0.5 };
}
// a hand spec -> { W (wrist px), dir (deg), fp, el, wr, short }
function solveArm(ctx, S, spec0) {
  const { k, sn, cs, J, pr } = ctx, sd = S === "L" ? 1 : -1, Sh = ctx.sh[S], ox = Math.sign(sd * cs) || 1, prof = Math.abs(sn) > 0.3;
  const spec = spec0 ?? (ctx.st.sack !== false && S === ctx.farS ? { grip: true } : { hang: true });
  if (spec.mix) {
    const A = solveArm(ctx, S, spec.mix[0]), B = solveArm(ctx, S, spec.mix[1]), u = spec.mix[2], W = lerp2(A.wr, B.wr, u), dir = A.dir + turn(A.dir, B.dir) * u, fp = mixPose(A.fp, B.fp, u);
    const r = arm2(Sh, W, k, spec.elbow ?? A.pref, lerp(A.max, B.max, u)); return finish(ctx, S, { ...r, dir, fp, pref: A.pref, max: 0.95, spec: { ...spec.mix[u < 0.5 ? 0 : 1], ...spec } });
  }
  const pref = spec.elbow ?? (spec.grip ? { to: (() => { const e = pr(add(add(J.chest, mul(dirA(J.a2), -3.05)), [sd * (P.sw + 0.25), 0, 0])); return [e[0], e[1]]; })() } : prof ? { x: -Math.sign(sn) } : { x: ox }), off = spec.off ? [spec.off[0] * k, spec.off[1] * k] : [0, 0];
  let fp = fingerPose(spec.fingers ?? (spec.grip ? "grip" : spec.pinch ? "pinch" : "hang"), ctx.t), max = spec.max ?? 0.95, W, dir = spec.dir ?? null;
  if (spec.grip) {   // the fist on the sack's neck: at the collar when he stands, on his back when he bends; the elbow lies down along the trunk
    const a2 = J.a2, w = ease((a2 - 40) / 40), fN = [0, -Math.sin(a2 * D2R), Math.cos(a2 * D2R)], g = pr(add(add(J.chest, [sd * (P.sw - 0.44), 0, 0]), mul(fN, -0.3)));
    const ix = Math.abs(cs) > 0.25 || !sn ? -ox : -Math.sign(sn);   // toward the neck; in profile toward the back, where the sack hangs
    W = lerp2([Sh[0] + ix * 0.42 * k, Sh[1] + 0.02 * k], [g[0], g[1]], w); dir = dir ?? angD(W, ctx.sackNeck);
  }
  else if (spec.wrist) W = spec.wrist;
  else if (spec.hh) { const g = pr(spec.hh); W = [g[0], g[1]]; }
  else if (spec.tip || spec.pinch) {
    const T = spec.tip ?? spec.pinch, ts = thumbSide(ctx, S, spec, dir ?? 90), G = handGeom(spec.anchor ? fingerPose(spec.anchor) : fp, ts, ts * (spec.curl ?? 1)), loc = spec.tip ? G.tip : G.pinch;
    const Tt = [T[0] + off[0], T[1] + off[1]], back = (a) => { const v = rot2(loc, a * D2R); return [Tt[0] - v[0] * k, Tt[1] - v[1] * k]; };
    if (dir != null && spec.pinch) dir -= Math.atan2(loc[1], loc[0]) / D2R;   // a pinch's dir = the line wrist -> pinch point
    if (dir != null) W = back(dir);
    else { let a = angD(Sh, Tt); for (let i = 0; i < 5; i++) { W = back(a); const r = arm2(Sh, W, k, pref, max); a = angD(r.el, r.wr); } dir = a; }
    off[0] = off[1] = 0;
  } else { const th = ((prof ? 3 * Math.sign(sn) : 3 * ox) + (spec.swing ?? 0)) * D2R, R = 0.985 * (P.ua + P.fa) * k; W = [Sh[0] + Math.sin(th) * R, Sh[1] + Math.cos(th) * R]; max = 0.99; dir = dir ?? 90 - (spec.swing ?? 0) * 1.2 - (prof ? 4 * Math.sign(sn) : 2 * ox); }
  W = [W[0] + off[0], W[1] + off[1]];
  return finish(ctx, S, { ...arm2(Sh, W, k, pref, max), dir, fp, pref, max, spec });
}
function thumbSide(ctx, S, spec, a) {
  const sd = S === "L" ? 1 : -1, ox = Math.sign(sd * ctx.cs) || 1, tv = Math.abs(ctx.sn) > 0.3 ? [Math.sign(ctx.sn), 0] : [-ox, 0], va = [-Math.sin(a * D2R), Math.cos(a * D2R)];
  return (Math.sign(va[0] * tv[0] + va[1] * tv[1]) || 1) * (spec.thumb ?? 1);
}
function finish(ctx, S, r) {
  const fa = angD(r.el, r.wr); let dir = r.dir ?? fa; const d = turn(fa, dir); if (Math.abs(d) > 70) dir = fa + 70 * Math.sign(d);
  const ts = thumbSide(ctx, S, r.spec, dir);
  return { ...r, dir, ts, cs2: ts * (r.spec.curl ?? 1), sh: ctx.sh[S] };
}
// one arm: skin tube, torn sleeve to mid forearm, hand. -> { svg, hand }
function armSvg(ctx, S, A, o = {}) {
  const { k } = ctx, lw = lineW(k), sl = lerp2(A.el, A.wr, SLEEVE), H = handSvg(A.wr, A.dir, k, A.fp, A.ts, A.cs2);
  const rootS = [A.sh[0], A.sh[1] + 0.1 * k];
  let s = tube([rootS, A.el, A.wr], [0.2 * k, 0.17 * k, 0.125 * k], C.skin, C.skinS, k);
  const hs = H.svg + circ(A.wr, 0.055 * k, C.skin);
  // sleeve + its torn end (3 tatters along the forearm, pulled down by their weight)
  const fd = u2([A.wr[0] - A.el[0], A.wr[1] - A.el[1]]), pe = [-fd[1], fd[0]]; let tat = "";
  for (let i = 0; i < 3; i++) { const b = [sl[0] + pe[0] * (i - 1) * 0.1 * k, sl[1] + pe[1] * (i - 1) * 0.1 * k], L = (0.16 + 0.2 * hash(i, S === "L" ? 4 : 8)) * k, tp = [b[0] + fd[0] * L * 0.7 + ctx.lag[0] * k * 0.3, b[1] + fd[1] * L * 0.7 + 0.5 * L]; tat += `<path d="${pathD([[b[0] - pe[0] * 0.07 * k, b[1] - pe[1] * 0.07 * k], tp, [b[0] + pe[0] * 0.07 * k, b[1] + pe[1] * 0.07 * k]])}" fill="${i % 2 ? C.shirtS : C.shirt}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.7)}" stroke-linejoin="round"/>`; }
  const sleeve = tat + tube([rootS, A.el, sl], [0.36 * k, 0.3 * k, 0.31 * k], C.shirt, C.shirtS, k) + (k >= 40 ? stroke(pathD([lerp2(A.sh, A.el, 0.75), lerp2(A.el, sl, 0.2)], false), C.shirtD, lw, ` opacity="0.6"`) : "");
  return { svg: s + hs + sleeve, upper: null, hand: H, handSvg: hs };
}
function logArmHand(ctx, S, A, H, extra = {}) {
  if (ctx.silent) return null;
  const o = `${ctx.owner}.${S}`, name = A.spec.name ?? A.fp.name;
  const ea = logArm({ owner: o, shoulder: P2(A.sh), elbow: P2(A.el), wrist: P2(A.wr), k: 1, headH: ctx.k, headW: 0.62 * ctx.k, handLen: P.hand * ctx.k, sleeveW: 0.37 * ctx.k, cuff: P2(A.wr), glove: P2(A.wr), midX: ctx.midX, side: Math.abs(ctx.sn) >= 0.45, creature: true, holding: name === "grip" || name === "pinch" || !!A.spec.holds, ...extra });
  logHand({ owner: o, wrist: P2(A.wr), tip: P2(H.tip), grip: P2(name === "pinch" ? H.pinch : H.grip), pose: name, headH: ctx.k, big: true, holds: A.spec.holds, reach: A.spec.reach, touch: A.spec.touch });
  return ea;
}

// ---------------------------------------------------------------------------------------------------------------- draw
const silOf = (svg, col) => svg.replace(/(fill|stroke)="#[0-9a-fA-F]{3,8}"/g, `$1="${col}"`).replace(/ opacity="[0-9.]+"/g, "");
export function draw(s = {}, at0, o = {}) {
  if (s.gap) return drawGap(s, at0 ?? s.at, o);
  const pose = s.pose ?? {}, st = { sack: true, ...(s.st ?? {}), ...(o.st ?? {}) }, at1 = at0 ?? s.at ?? { x: 540, y: 1600, k: 100 }, k = at1.k, Y = viewOf(s, at1);
  const at = { x: at1.x + (s.x ?? 0) * k, y: at1.y, k }, cs = Math.cos(Y * D2R), sn = Math.sin(Y * D2R), J = skeleton(pose), pr = (p) => project(p, at, Y), q = (p) => { const v = pr(p); return [v[0], v[1]]; };
  const nearS = sn > 0.02 ? "R" : sn < -0.02 ? "L" : st.near ?? "L", farS = nearS === "L" ? "R" : "L", lag = st.lag ?? [0, 0], lw = lineW(k), det = k >= 34 ? 2 : k >= 14 ? 1 : 0;
  const F = faceOf(st.face ?? "shadow"), owner = o.owner ?? "silbon", elevCam = o.elev ?? 4;
  const neckS = q(J.neck), chestS = q(J.chest), waistS = q(J.waist), rootS = q(J.root), chinS = q(J.chin), headS = q(J.head);
  const ctx = { k, sn, cs, J, pr, st, t: s.t ?? 0, lag, owner, silent: !!o.silent, sh: { L: q(J.shoulderL), R: q(J.shoulderR) }, farS, nearS, midX: neckS[0] };
  // sack on the far shoulder, down the back
  const fsd = farS === "L" ? 1 : -1, a2 = J.a2, backN = [0, Math.sin(a2 * D2R), -Math.cos(a2 * D2R)];
  const frontness = cs > 0 ? clamp((cs - 0.88) / 0.12) : 0, neck3 = add(add(add(J.chest, mul(dirA(a2), 0.12)), [fsd * 0.34, 0, 0]), mul(backN, 0.16)), sackC = add(add(add(J.chest, mul(dirA(a2), -1.2)), mul(backN, 1.0 - 0.5 * frontness)), [fsd * (0.3 + 0.75 * frontness), 0, 0]);
  const sackNeck = q(neck3); ctx.sackNeck = sackNeck;
  const rtl = st.rattle != null && st.rattle >= 0 && st.rattle < 0.4 ? 10 * Math.sin(st.rattle * FPS / 12 * 2 * Math.PI) * (1 - st.rattle / 0.4) : 0;
  const sackSvg = st.sack !== false ? sackBody(sackNeck, angD(sackNeck, q(sackC)) + rtl + (st.sackSwing ?? 0), k, { rattle: st.rattle, flip: cs * fsd < 0 }).svg : "";
  // arms
  const hands = pose.hands ?? {}, specOf = (S) => hands[S] ?? hands[S === nearS ? "near" : "far"], A = { L: solveArm(ctx, "L", specOf("L")), R: solveArm(ctx, "R", specOf("R")) };
  const armL = armSvg(ctx, "L", A.L), armR = armSvg(ctx, "R", A.R), arms = { L: armL, R: armR };
  const eL = logArmHand(ctx, "L", A.L, armL.hand), eR = logArmHand(ctx, "R", A.R, armR.hand);
  const farBehind = !(cs > 0.2 && Math.abs(sn) < 0.75) || (specOf(farS) && !specOf(farS).grip && Math.abs(sn) > 0.3);   // the fist on the sack's neck crosses the chest in front and 3/4 views { const e = farS === "L" ? eL : eR; if (e && farBehind) e.under = true; }
  // legs: skin, trousers to the rag hem at 1.9 hh, bare foot with 3 toe lobes
  const leg = (S, near) => {
    const hp = q(J["hip" + S]), kn = q(J["knee" + S]), an = q(J["ankle" + S]), heel = q(J["heel" + S]), toe = q(J["toe" + S]), ball = q(J["ball" + S]);
    const v = [toe[0] - heel[0], toe[1] - heel[1]], L = Math.hypot(v[0], v[1]);
    let ft = "";
    if (L > 0.45 * k) {   // seen from the side
      const u = [v[0] / L, v[1] / L], w = [u[1], -u[0]]; if (w[1] > 0) { w[0] = -w[0]; w[1] = -w[1]; }
      const fp = (a, b) => [heel[0] + u[0] * a + w[0] * b * k, heel[1] + u[1] * a + w[1] * b * k];
      const pts = [fp(0, 0), fp(-0.06 * k, 0.1), fp(-0.03 * k, 0.24), [an[0] - u[0] * 0.09 * k, an[1] - u[1] * 0.09 * k], [an[0] + u[0] * 0.1 * k, an[1] + u[1] * 0.1 * k], fp(0.52 * L, 0.2), fp(0.8 * L, 0.15), fp(L - 0.03 * k, 0.14), fp(L + 0.03 * k, 0.07), fp(L, 0), fp(0.5 * L, -0.01)];
      ft = shape(smoothD(pts, true, 0.35), pts, C.skin, null, k) + (k >= 30 ? stroke(pathD([fp(0.86 * L, 0.15), fp(0.87 * L, 0.05)], false), C.skinS, lw) + stroke(pathD([fp(0.93 * L, 0.14), fp(0.94 * L, 0.04)], false), C.skinS, lw) : "");
    } else {   // from the front (3 toe lobes) or the back (heel)
      const c = [(heel[0] + toe[0]) / 2, Math.max(heel[1], toe[1], ball[1])], fr = cs > 0, pts = [[c[0] - 0.13 * k, an[1]], [c[0] - 0.22 * k, c[1] - 0.1 * k], [c[0] - 0.24 * k, c[1]], [c[0] + 0.24 * k, c[1]], [c[0] + 0.22 * k, c[1] - 0.1 * k], [c[0] + 0.13 * k, an[1]]];
      let lobes = ""; if (fr) for (const i of [-1, 0, 1]) lobes += ell([c[0] + i * 0.15 * k, c[1] + 0.01 * k], 0.085 * k + inkW(k), 0.075 * k + inkW(k), INK);
      ft = lobes + shape(smoothD(pts, true, 0.3), pts, C.skin, null, k); if (fr) for (const i of [-1, 0, 1]) ft += ell([c[0] + i * 0.15 * k, c[1] + 0.01 * k], 0.085 * k, 0.075 * k, C.skin);
    }
    const hem = lerp2(kn, an, 0.41), top = near ? lerp2(hp, kn, 0.19) : hp, sd2 = u2([an[0] - kn[0], an[1] - kn[1]]), pe = [-sd2[1], sd2[0]]; let rag = "";
    for (let i = 0; i < 4; i++) { const b = [hem[0] + pe[0] * (i - 1.5) * 0.085 * k, hem[1] + pe[1] * (i - 1.5) * 0.085 * k], Lr = (0.14 + 0.22 * hash(i, S === "L" ? 11 : 12)) * k; rag += `<path d="${pathD([[b[0] - pe[0] * 0.055 * k, b[1] - pe[1] * 0.055 * k], [b[0] + sd2[0] * Lr * 0.6 + lag[0] * k * 0.2, b[1] + sd2[1] * Lr * 0.6 + 0.4 * Lr], [b[0] + pe[0] * 0.055 * k, b[1] + pe[1] * 0.055 * k]])}" fill="${i % 2 ? C.trouS : C.trou}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.7)}" stroke-linejoin="round"/>`; }
    const svg0 = null, svg = tube([top, kn, an], [0.3 * k, 0.24 * k, 0.16 * k], C.skin, C.skinS, k) + ft + rag + tube([top, kn, hem], [0.45 * k, 0.38 * k, 0.37 * k], C.trou, C.trouS, k);
    if (!ctx.silent) {
      const fore = Math.min(Math.hypot(kn[0] - hp[0], kn[1] - hp[1]) / ((P.hip - P.knee) * k), Math.hypot(an[0] - kn[0], an[1] - kn[1]) / ((P.knee - P.ankle) * k));
      logLeg({ owner: `${owner}.${S}`, fig: owner, hip: P2(hp), knee: P2(kn), ankle: P2(an), heel: P2(heel), toe: P2(toe), k: 1, headH: k, fwd: [+sn.toFixed(3), 0], fore: fore < 0.97 ? +fore.toFixed(3) : 1, planted: J["planted" + S], pelvis: P2(rootS), creature: true });
    }
    return svg;
  };
  const farLeg = leg(farS, false), nearLeg = leg(nearS, true);
  // trunk + shirt (two pieces under one rag: the waist joint never shows)
  const wAt = (lat, dep) => 2 * (lat * Math.abs(cs) + dep * Math.abs(sn)) * k, d1 = dirA(J.a1), hem3 = add(J.root, mul(unit([0, -d1[1] * 0.6 - 0.4, -d1[2] * 0.6]), 0.38)), hemS = q(hem3);
  const axis = [q(add(J.neck, mul(dirA(a2), -0.02))), chestS, waistS, rootS, hemS], widths = [wAt(0.34, 0.2), wAt(0.68, 0.3), wAt(0.5, 0.27), wAt(0.52, 0.29), wAt(0.56, 0.31)];
  const shirtPts = tubeOutline(axis, widths), shirtD = smoothD(shirtPts, true, 0.2), sid = uid("st");
  const segs = [[axis[0], axis[1], 0, 0.06], [axis[1], axis[2], 0.06, 0.55], [axis[2], axis[3], 0.55, 1], [axis[3], axis[4], 1, 1.18]];
  const TP = (u, v) => { const g = segs.find((x) => u <= x[3]) ?? segs[3], w = (u - g[2]) / (g[3] - g[2]), i = segs.indexOf(g), c = lerp2(g[0], g[1], w), hw2 = lerp(widths[i], widths[i + 1], w) / 2, d = u2([g[1][0] - g[0][0], g[1][1] - g[0][1]]); return [c[0] - d[1] * v * hw2 * -1, c[1] + d[0] * v * hw2 * -1]; };
  const vs = sn * 0.6; let tin = "";
  for (const [a, b, c2] of [[[0.42, -1.1], [0.6, -0.25], [0.7, -1.1]], [[0.55, 1.1], [0.68, 0.35], [0.84, 1.1]], [[0.1, -1.1], [0.2, -0.45], [0.3, -1.1]], [[0.92, -0.7], [1.02, 0.15], [1.1, -0.8]]]) tin += fill(pathD([TP(a[0], a[1] + vs), TP(b[0], b[1] + vs), TP(c2[0], c2[1] + vs)]), C.shirtS);
  if (cs > 0.25) {   // open V with 3 rib lines
    const vl = TP(0, -0.5 + vs), vr = TP(0, 0.5 + vs), vb = TP(0.3, vs * 0.8);
    tin += fill(pathD([vl, vr, vb]), C.skinS) + stroke(pathD([vl, vb, vr], false), C.shirtD, lw * 1.4);
    if (det >= 2) for (const u of [0.07, 0.13, 0.19]) { const wv = 0.42 * (1 - u / 0.3); tin += stroke(pathD([TP(u, -wv + vs), TP(u, wv + vs)], false), C.skinD, lw * 1.5); }
  }
  const patch = (u0, v0, su, sv2, seed) => { const qd = [TP(u0, v0 + vs), TP(u0 + 0.01, v0 + sv2 + vs), TP(u0 + su, v0 + sv2 * 0.95 + vs), TP(u0 + su * 0.96, v0 + 0.03 + vs)]; let p = `<path d="${pathD(qd)}" fill="${C.patch}" stroke="${C.stitch}" stroke-width="${n(lw * 0.8)}"/>`; if (det >= 2) for (let i = 0; i < 6; i++) { const e0 = lerp2(qd[i % 4], qd[(i + 1) % 4], 0.25 + 0.5 * hash(i, seed)), m = [(qd[0][0] + qd[2][0]) / 2, (qd[0][1] + qd[2][1]) / 2], o2 = u2([e0[0] - m[0], e0[1] - m[1]]); p += stroke(pathD([[e0[0] - o2[0] * 0.05 * k, e0[1] - o2[1] * 0.05 * k], [e0[0] + o2[0] * 0.05 * k, e0[1] + o2[1] * 0.05 * k]], false), C.stitch, lw * 1.2); } return p; };
  if (det >= 1) tin += cs > -0.25 ? patch(0.28, -0.72, 0.13, 0.5, 31) + patch(0.72, 0.1, 0.12, 0.55, 32) : patch(0.4, -0.3, 0.14, 0.6, 33) + patch(0.8, 0.2, 0.1, 0.45, 34);
  let trunk = shape(shirtD, shirtPts, C.shirt, C.shirtS, k, { band: 0.26 }) + `<clipPath id="${sid}"><path d="${shirtD}"/></clipPath><g clip-path="url(#${sid})">${tin}</g>`;
  const bl = TP(0.9, -1.04), br = TP(0.9, 1.04), kn2 = TP(0.9, 0.3 + vs * 0.8), be = [kn2[0] + 0.08 * k + lag[0] * k * 0.5, kn2[1] + 0.6 * k];
  trunk += stroke(pathD([bl, br], false), INK, 0.13 * k) + stroke(pathD([bl, br], false), C.rope, 0.08 * k) + stroke(`M${n(kn2[0])},${n(kn2[1])} Q${n(kn2[0] + 0.1 * k)},${n(kn2[1] + 0.3 * k)} ${n(be[0])},${n(be[1])}`, INK, 0.11 * k) + stroke(`M${n(kn2[0])},${n(kn2[1])} Q${n(kn2[0] + 0.1 * k)},${n(kn2[1] + 0.3 * k)} ${n(be[0])},${n(be[1])}`, C.rope, 0.065 * k) + circ(kn2, 0.075 * k, C.rope, ` stroke="${INK}" stroke-width="${n(lw)}"`);
  // 9 tatters on the hem, to 4.8 hh
  const hd = u2([axis[4][0] - axis[3][0], axis[4][1] - axis[3][1]]), hp2 = [-hd[1], hd[0]], hwid = widths[4]; let tatters = "";
  for (let i = 0; i < 9; i++) { const b = [hemS[0] + hp2[0] * ((i + 0.5) / 9 - 0.5) * hwid, hemS[1] + hp2[1] * ((i + 0.5) / 9 - 0.5) * hwid], L = (0.25 + 0.5 * hash(i, 17)) * k, bw = hwid / 18 * 1.3, g = u2([hd[0] * 0.45 + lag[0] * 0.6, hd[1] * 0.45 + 0.55]); tatters += `<path d="${pathD([[b[0] - hp2[0] * bw - hd[0] * 0.2 * k, b[1] - hp2[1] * bw - hd[1] * 0.2 * k], [b[0] - hp2[0] * bw, b[1] - hp2[1] * bw], [b[0] + g[0] * L, b[1] + g[1] * L], [b[0] + hp2[0] * bw, b[1] + hp2[1] * bw], [b[0] + hp2[0] * bw - hd[0] * 0.2 * k, b[1] + hp2[1] * bw - hd[1] * 0.2 * k]])}" fill="${i % 3 === 1 ? C.shirtS : C.shirt}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.75)}" stroke-linejoin="round"/>`; }
  // neck, head, hat
  const neckSvg = tube([neckS, lerp2(chinS, headS, 0.25)], [0.2 * k, 0.17 * k], mix(C.skinS, C.shadow, 0.55 * F.sh), null, k);
  const tiltS = (pose.tilt ?? 0), upv = rot2(u2([headS[0] - chinS[0], headS[1] - chinS[1]]), tiltS * D2R), Yh = Y + (pose.headYaw ?? 0);
  const Hd = headParts(headS, upv, k, Yh, F, st, lag);
  const leanDeg = Math.atan2(upv[0], -upv[1]) / D2R, tiltF = 14 + (st.brimTilt ?? 0) + F.brim, elev0 = elevCam + (tiltF + (pose.nod ?? 0)) * Math.cos(Yh * D2R), elev = elevCam >= 0 ? Math.max(9, elev0) : elev0;
  const Hc = [headS[0] + upv[0] * 0.55 * k, headS[1] + upv[1] * 0.55 * k], Ht = hatParts(Hc, k, Yh, elev, leanDeg + tiltF * Math.sin(Yh * D2R), lag, det);
  if (!ctx.silent) logHead({ owner, head: P2(headS), rot: leanDeg, headH: 1.15 * k, headW: 0.62 * k, jaw: P2(Hd.chin), neckTop: P2(chinS), neckBase: P2(neckS), k: 1, view: cs < -0.3 ? "back" : Math.abs(sn) > 0.7 ? "side" : "front" });
  const headSvg = Ht.below ? Ht.crown + Ht.brim + neckSvg + Hd.svg + Hd.hair + Hd.feat : neckSvg + Hd.svg + Hd.hair + Hd.feat, hatSvg = Ht.below ? Ht.straws : Ht.brim + Ht.crown + Ht.straws;
  // layer order (DESIGN 1): from behind the sack and the far arm come to the front of the trunk
  const backV = cs < -0.2, L = { hatBack: Ht.under, sack: sackSvg, farArm: arms[farS].svg, farLeg, trunk, nearLeg, tatters, head: headSvg, hat: hatSvg, nearArm: arms[nearS].svg };
  let back = L.hatBack + (backV ? "" : L.sack) + (farBehind ? L.farArm : "") + L.farLeg + L.trunk + L.nearLeg + L.tatters + (backV ? L.sack : "") + (farBehind ? "" : L.farArm) + L.head + L.hat, front = L.nearArm;
  if (o.over) { const id = uid("ov"); front = `<clipPath id="${id}"><rect x="-4000" y="-4000" width="9000" height="${n(o.over.y + 4000)}"/></clipPath><g clip-path="url(#${id})">${L.trunk + L.head + L.hat}</g>` + front; }
  if (st.sil) { back = silOf(back, st.sil); front = silOf(front, st.sil); }
  else if (st.rim) { const dx = (st.rim.side ?? 1) * 0.035 * k, r = (x) => `<g transform="translate(${n(dx)} ${n(-0.012 * k)})">${silOf(x, st.rim.col)}</g>`; back = r(back) + back; front = r(front) + front; }
  const hOut = (S) => ({ wrist: A[S].wr, elbow: A[S].el, shoulder: A[S].sh, tip: arms[S].hand.tip, tips: arms[S].hand.tips, thumb: arms[S].hand.thumb, pinch: arms[S].hand.pinch, dir: A[S].dir, short: A[S].short });
  return { back, front, svg: back + front, layers: L, head: headS, glints: Hd.glints, mouth: Hd.mouth, chin: Hd.chin, hands: { near: hOut(nearS), far: hOut(farS), L: hOut("L"), R: hOut("R") }, brim: { c: Hc, rx: Ht.rx, ry: Ht.ry }, sackNeck, J, at,
    box: [Hc[0] - Ht.rx, Hc[1] - 0.6 * k, Hc[0] + Ht.rx, at.y] };
}

// ---------------------------------------------------------------------------------------------------------------- body moves
const BEND = { knee: 35, back: -0.6, hip: 98, waist: 30, neck: -70, nod: 0 }, UP = { knee: 3, back: 0, hip: 0, waist: 0, neck: 0, nod: 0 };
const NUM = ["knee", "back", "hip", "waist", "neck", "nod", "headYaw", "tilt", "breath"];
const mixNum = (A, B, u) => { const o = {}; for (const key of NUM) if (A[key] != null || B[key] != null) o[key] = lerp(A[key] ?? 0, B[key] ?? 0, u); return o; };
// straw lag: the head's screen position 3 f ago against now (hh), capped 0.35
function withLag(fn) {
  return (t, o = {}) => {
    const s = fn(t, o), s0 = fn(t - 0.1, o), Y = (s.yaw ?? 35) * D2R, a = skeleton(s.pose).head, b = skeleton(s0.pose).head;
    let lx = (b[0] - a[0]) * Math.cos(Y) + (b[2] - a[2]) * Math.sin(Y) + ((s0.x ?? 0) - (s.x ?? 0)), ly = -(b[1] - a[1]); const m = Math.hypot(lx, ly);
    if (m > 0.35) { lx *= 0.35 / m; ly *= 0.35 / m; }
    const idle = [0.03 * Math.sin(t * 1.3), 0.012 * Math.sin(t * 2.1)];
    return { ...s, t, st: { ...s.st, lag: o.still ? [0, 0] : [lx + idle[0], ly + idle[1]] } };
  };
}
const rattleOf = (t, at = []) => { let r = null; for (const t0 of at) if (t >= t0 && t - t0 < 0.4) r = t - t0; return r; };
export const stand = withLag((t, o = {}) => {
  const dir = o.dir ?? 1;
  return { pose: { ...UP, nod: o.nod ?? 0, breath: Math.sin(2 * Math.PI * t / 4), hands: { near: o.hand ?? { hang: true, fingers: o.fingers ?? "hang", swing: 1.2 * Math.sin(2 * Math.PI * t / 4) }, far: o.sack === false ? { hang: true } : { grip: true } } },
    yaw: o.yaw ?? 35 * dir, st: { face: o.face ?? "shadow", sack: o.sack ?? true, rattle: rattleOf(t, o.rattleAt), note: o.note, blink: o.blink }, dur: Infinity };
});
const ropeSpec = (t, o, dir) => {
  const f = t * FPS, a = (o.ropeDir ?? 75) * D2R, sl = 0.25 * ease(f / 12);
  const flat = { ...fingerPose("creep", 0), b: [[14, 16], [14, 16], [14, 16]] };   // the wrist rides this still pose: the fingers tap, the hand does not bob
  return o.ropeAt ? { tip: o.ropeAt, anchor: flat, off: [Math.cos(a) * sl * dir, Math.sin(a) * sl], fingers: fingerPose("creep", t), elbow: { y: 1 }, reach: "rope", name: "creep" } : { hh: [0, 3.6 - sl, 7.4], fingers: fingerPose("creep", t), elbow: { y: 1 }, name: "creep" };
};
export const eaveBend = withLag((t, o = {}) => {
  const dir = o.dir ?? 1;
  return { pose: { ...BEND, breath: Math.sin(2 * Math.PI * t / 5), hands: { near: ropeSpec(t, o, dir), far: { grip: true } } }, yaw: o.yaw ?? 90 * dir, st: { face: o.face ?? "whistle", note: o.note, brimTilt: 17 * (o.lower ?? 0), sack: true }, dur: Infinity };
});
export const rise = withLag((t, o = {}) => {
  const dir = o.dir ?? 1, f = clamp(t * FPS, 0, 36), uk = ease(f / 8), uh = ease(f / 28), uw = ease((f - 12) / 20), un = ease((f - 24) / 12);
  const pose = { knee: lerp(BEND.knee, UP.knee, uk), back: lerp(BEND.back, 0, uh), hip: lerp(BEND.hip, 0, uh), waist: lerp(BEND.waist, 0, uw), neck: lerp(BEND.neck, 0, un), nod: 35 * un };
  return { pose: { ...pose, hands: { near: { mix: [ropeSpec(0.4, o, dir), { hang: true }, ease((f - 2) / 22)], name: "hang" }, far: { grip: true } } }, yaw: o.yaw ?? 90 * dir, st: { face: o.face ?? "shadow", sack: true, rattle: rattleOf(t, o.rattleAt) }, dur: 36 / FPS };
});
export const swipe = withLag((t, o = {}) => {
  const dir = o.dir ?? 1, f = t * FPS, out = ease(f / 8) * (1 - ease((f - 20) / 16)), cl = ease((f - 8) / 3) * (1 - ease((f - 22) / 8));
  const tgt = o.target ? { tip: o.target } : { hh: [0, 6.2, 4.6] };
  return { pose: { ...UP, hip: 14 * out, waist: 10 * out, nod: 8 * out, hands: { near: { mix: [{ hang: true }, { ...tgt, fingers: mixPose("hover", "grip", cl), elbow: { y: 1 } }, out], name: "swipe", elbow: { y: 1 } }, far: { grip: true } } },
    yaw: o.yaw ?? 35 * dir, st: { face: o.face ?? "stare", sack: true, rattle: rattleOf(t, o.rattleAt) }, dur: 36 / FPS, closed: cl };
});
export const farWalk = withLag((t, o = {}) => {
  const dir = o.dir ?? 1, f = t * FPS, T = 80, v = 2.4 / 40, half = v * 44 / 2;
  const foot = (ph) => { const p = (((f / T + ph) % 1) + 1) % 1; if (p < 0.55) { const u = p / 0.55; return { z: lerp(half, -half, u) - 0.26, pitch: 22 * ease((u - 0.75) / 0.25), planted: true }; } const u = (p - 0.55) / 0.45; return { z: lerp(-half, half, ease(u)) - 0.26, lift: 0.42 * Math.sin(Math.PI * u), pitch: 22 * (1 - ease(u / 0.5)), planted: false }; };
  const bob = 0.05 * Math.cos(4 * Math.PI * f / T);
  return { pose: { root: [0, 5.66 + bob, 0], hip: 5, waist: 4, nod: 6, feet: { L: foot(0), R: foot(0.5) }, hands: { near: { hang: true, swing: 5 * Math.sin(2 * Math.PI * f / T) }, far: { grip: true } } },
    yaw: o.yaw ?? 90 * dir, x: dir * v * f, st: { face: "shadow", sack: true, sackSwing: 6 * Math.sin(2 * Math.PI * (f - 5) / 40), sil: o.sil === undefined ? C.far : o.sil }, dur: Infinity };
});
// crossfade two move results (pose numbers, hands, face); u 0 = a, 1 = b
export function blend(a, b, u) {
  if (u <= 0) return a; if (u >= 1) return b;
  const hs = {}; for (const key of ["near", "far"]) hs[key] = { mix: [a.pose.hands?.[key] ?? null, b.pose.hands?.[key] ?? null, u].map((x, i) => (i < 2 && !x ? (key === "far" && (a.st?.sack ?? true) ? { grip: true } : { hang: true }) : x)) };
  return { ...b, pose: { ...b.pose, ...mixNum(a.pose, b.pose, u), hands: hs }, yaw: lerp(a.yaw ?? 35, b.yaw ?? 35, u), x: lerp(a.x ?? 0, b.x ?? 0, u),
    st: { ...b.st, face: [a.st?.face ?? "shadow", b.st?.face ?? "shadow", u], brimTilt: lerp(a.st?.brimTilt ?? 0, b.st?.brimTilt ?? 0, u), lag: lerp2(a.st?.lag ?? [0, 0], b.st?.lag ?? [0, 0], u) } };
}

// ---------------------------------------------------------------------------------------------------------------- the door crack
export function crackFingers(t, o = {}) {
  const k = o.k ?? 150, dir = o.dir ?? 1, X = o.at ?? [540, 960], f = t * FPS, cu = o.curl ?? 1, slap = o.slap == null ? null : (t - o.slap) * FPS, Ls = [0.9, 1.0, 0.9];
  let svg = "", wisps = ""; const tips = [];
  for (let j = 0; j < 3; j++) {
    const y = X[1] + (j - 1) * 0.28 * k, fi = slap != null && slap >= 0 ? 99 : f - 5 * j;
    let inn = 0.9 * ease(fi / 10), curl = ease((fi - 12) / 8), sp = 0;
    if (slap != null && slap >= 0) { sp = 40 * (j - 1) * (slap < 2 ? ease(slap / 1.2) : 1); curl = 1 - ease(slap / 1.5); inn = 0.9 * (1 - ease((slap - 2) / 4)); }
    if (inn <= 0.01) { tips.push(null); continue; }
    const a0 = (dir > 0 ? 0 : 180) + sp * dir, a1 = a0 + cu * dir * 30 * curl, a2 = a1 + cu * dir * 52 * curl, L = Ls[j] * k, tipX = X[0] + dir * inn * k;
    // the chain is laid back from the tip, so the fingertip is what crosses the crack first
    const v2 = rot2([0.45 * L, 0], a2 * D2R), v1 = rot2([0.55 * L, 0], a1 * D2R), base0 = [X[0] + dir * (inn * k - L) , y];
    const mid = [base0[0] + v1[0] * (1) , base0[1] + v1[1]], tip = [mid[0] + v2[0], mid[1] + v2[1]], sh0 = tipX - Math.max(tip[0] * dir, mid[0] * dir) * dir, base = [base0[0] + (curl > 0 ? sh0 * 0 : 0), y];
    const d = tubeD([[base[0] - dir * 0.5 * k, y], base, mid, tip], [0.1 * k, 0.095 * k, 0.074 * k, 0.05 * k]);
    svg += stroke(d, INK, 2 * inkW(k)) + `<path d="${d}" fill="${C.skin}" stroke="${C.skinS}" stroke-width="${n(Math.max(0.8, 0.012 * k))}"/>`;
    tips.push(tip);
    if (slap != null && slap >= 0 && slap <= 10) { const u = slap / 10, wx = X[0] + dir * (0.35 + 0.2 * j) * k, wy = y - (0.1 + 0.7 * u) * k; wisps += stroke(`M${n(wx)},${n(wy + 0.3 * k)} q${n(0.12 * k * (j - 1 || 1))},${n(-0.15 * k)} 0,${n(-0.3 * k)} t0,${n(-0.25 * k)}`, C.wisp, 0.04 * k, ` opacity="${n(0.4 * (1 - u))}"`); }
  }
  const id = uid("ck"), cx = dir > 0 ? X[0] : X[0] - 6000;
  svg = `<clipPath id="${id}"><rect x="${n(cx)}" y="${n(X[1] - 3 * k)}" width="6000" height="${n(6 * k)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
  const live = tips.filter(Boolean), tipM = tips[1] ?? live[0];
  if (!o.silent && tipM) logHand({ owner: (o.owner ?? "silbon") + ".crack", wrist: P2([X[0] - dir * 0.2 * k, X[1]]), tip: P2(tipM), grip: P2(tipM), pose: slap != null && slap >= 0 ? "recoil" : "crack", headH: k, big: true, cover: "the door leaf: only the fingers come through the crack" });
  const shake = slap != null && slap >= 0 && slap < 8 ? 0.05 * k * Math.sin(slap * 2.4) * (1 - slap / 8) : 0;
  return { svg, tips, wisps, shake, gone: slap != null && slap >= 6 };
}
export const recoil = (t, o = {}) => crackFingers((o.slap ?? 1.2) + t, { ...o, slap: o.slap ?? 1.2 });

// ---------------------------------------------------------------------------------------------------------------- the gap rig
// The arm from the roof gap: W wrist px, G the point of the wall top it passes over, body = the screen side his body is on (-1 left).
// Near the wall the forearm hangs through G from an elbow up in the dark of the gap, the upper arm going on up into the dark under
// the thatch (the set's thatch hides it); as he reaches on, the elbow comes over and the upper arm runs through G; at full reach the
// shoulder lies on G. The elbow bends toward the body (never up over the shoulder) and keeps that side; the arm never straightens past 0.95 of its length.
function gapArmSolve(W0, G, k, body) {
  const L = P.ua * k, aOf = (v) => Math.atan2(v[1], v[0]) / D2R, vOf = (a) => [Math.cos(a * D2R), Math.sin(a * D2R)];
  let W = W0, Gp = [G[0], Math.min(G[1], W[1] - 0.8 * k)], WG = Math.hypot(Gp[0] - W[0], Gp[1] - W[1]) / k, short = false;
  if (WG > 0.95 * 2 * P.ua) { const u = u2([W[0] - Gp[0], W[1] - Gp[1]]); W = [Gp[0] + u[0] * 0.95 * 2 * L, Gp[1] + u[1] * 0.95 * 2 * L]; WG = 0.95 * 2 * P.ua; short = true; }
  const d = u2([Gp[0] - W[0], Gp[1] - W[1]]), ad = aOf(d), ik = Math.acos(clamp(WG / (2 * P.ua), 0, 0.95)) / D2R;
  const beta = WG <= 3.1 ? 0 : WG <= 4.4 ? 37 * ease((WG - 3.1) / 1.3) : WG <= 4.9 ? lerp(37, Math.acos(4.9 / 6.2) / D2R, (WG - 4.4) / 0.5) : ik;
  const ev = vOf(ad + body * beta), E = [W[0] + ev[0] * L, W[1] + ev[1] * L], aUp = ad - body * 6;
  let aS = aUp;
  if (WG > 3.1) { const aG = aOf([Gp[0] - E[0], Gp[1] - E[1]]); aS = aUp + turn(aUp, aG) * ease((WG - 3.1) / 1.3); }
  const sv = vOf(aS), far = WG >= 4.9;
  return { el: E, wr: W, sh: far ? Gp : [E[0] + sv[0] * L, E[1] + sv[1] * L], over: WG > 3.1, short };
}
function drawGap(s, at, o = {}) {
  const k = at.k, st = { ...(s.st ?? {}), ...(o.st ?? {}) }, g = s.gap, dir = g.dir ?? 1, A0 = [at.x, at.y], lag = st.lag ?? [0, 0], F = faceOf(st.face ?? "gapFace"), owner = o.owner ?? "silbon", det = k >= 34 ? 2 : 1;
  const Yh = g.headYaw ?? 22 * dir, headS = [A0[0] + (g.head?.[0] ?? 0) * k, A0[1] - (g.head?.[1] ?? 0.5) * k], upv = rot2([0, -1], (g.tilt ?? 0) * D2R);
  const Hd = headParts(headS, upv, k, Yh, F, st, lag), tiltF = 14 + (st.brimTilt ?? 0) + F.brim, elev = 4 + tiltF * Math.cos(Yh * D2R);
  const Hc = [headS[0] + upv[0] * 0.55 * k, headS[1] + upv[1] * 0.55 * k], Ht = hatParts(Hc, k, Yh, elev, (g.tilt ?? 0) + tiltF * Math.sin(Yh * D2R), lag, det);
  // the chest: a dark rag mass behind the wall; in gapBend it folds over the wall top (fold 0..1)
  const fold = g.fold ?? 0, cc = [A0[0] + (g.chest?.[0] ?? 0) * k, A0[1] - (g.chest?.[1] ?? -0.35) * k], dk = (c) => mix(c, C.shadow, 0.45 * (1 - clamp(fold * 2.5)));
  const cp = [[-1.0, 0.15], [-0.86, -0.3], [-0.4, -0.46], [0.4, -0.46], [0.86, -0.3], [1.0, 0.15], [0.9, 0.75], [0.3, 0.9], [-0.3, 0.9], [-0.9, 0.75]].map(([x, y]) => [cc[0] + x * k, cc[1] + y * k]);
  let chest = shape(smoothD(cp, true, 0.35), cp, dk(C.shirt), dk(C.shirtS), k, { band: 0.26 });
  if (fold > 0.3) { const v0 = [cc[0] + 0.1 * dir * k, cc[1] - 0.44 * k]; chest += fill(pathD([[v0[0] - 0.3 * k, v0[1]], [v0[0] + 0.3 * k, v0[1]], [v0[0], v0[1] + 0.5 * k]]), C.skinS) + [0.1, 0.2, 0.3].map((u) => stroke(pathD([[v0[0] - 0.3 * k * (1 - u / 0.5), v0[1] + u * k], [v0[0] + 0.3 * k * (1 - u / 0.5), v0[1] + u * k]], false), C.skinD, lineW(k) * 1.5)).join("") + `<path d="${pathD([[cc[0] - 0.75 * k, cc[1] + 0.1 * k], [cc[0] - 0.4 * k, cc[1] + 0.06 * k], [cc[0] - 0.42 * k, cc[1] + 0.42 * k], [cc[0] - 0.72 * k, cc[1] + 0.4 * k]])}" fill="${C.patch}" stroke="${C.stitch}" stroke-width="${n(lineW(k))}"/>`; }
  if (fold > 0.3) for (let i = 0; i < 7; i++) { const bx = cc[0] + (i - 3) * 0.26 * k, by = cc[1] + 0.82 * k, L = (0.2 + 0.4 * hash(i, 17)) * k; chest = `<path d="${pathD([[bx - 0.14 * k, by - 0.1 * k], [bx + lag[0] * k * 0.4, by + L], [bx + 0.14 * k, by - 0.1 * k]])}" fill="${i % 3 === 1 ? C.shirtS : C.shirt}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.75)}" stroke-linejoin="round"/>` + chest; }
  const neckSvg = tube([[cc[0], cc[1] - 0.35 * k], lerp2(Hd.chin, headS, 0.3)], [0.2 * k, 0.17 * k], mix(C.skinS, C.shadow, 0.6), null, k);
  const headSvg = Ht.under + (fold > 0.3 ? "" : neckSvg) + Hd.svg + Hd.hair + Hd.feat + Ht.brim + Ht.crown + Ht.straws;
  if (!o.silent) logHead({ owner, head: P2(headS), rot: g.tilt ?? 0, headH: 1.15 * k, headW: 0.62 * k, jaw: P2(Hd.chin), neckTop: P2(Hd.chin), neckBase: P2([cc[0], cc[1] - 0.35 * k]), k: 1, view: "front", hidden: true });
  // the near arm over the wall top
  let armBack = "", armFront = "", hOut = null;
  if (g.hand) {
    const sp = g.hand, fp = fingerPose(sp.fingers ?? (sp.pinch ? "pinch" : "hang"), s.t ?? 0), ts = (sp.thumb ?? 1) * -dir, cs2 = ts * (sp.curl ?? 1), G0 = handGeom(fp, ts, cs2), loc = sp.pinch ? G0.pinch : sp.wrist ? [0, 0] : G0.tip, T = sp.pinch ?? sp.tip ?? sp.wrist;
    const hd = (sp.dir ?? 90) - (sp.pinch ? Math.atan2(loc[1], loc[0]) / D2R * (fp.aim ?? fp.pin) : 0), v = rot2(loc, hd * D2R);
    const W = [T[0] - v[0] * k, T[1] - v[1] * k], pr2 = g.passRange ?? [0.8, 1.6], Gp = [A0[0] + dir * (g.pass ?? clamp((W[0] - A0[0]) * dir / k - 0.25, pr2[0], pr2[1])) * k, A0[1]], R = gapArmSolve(W, Gp, k, sp.body ?? -dir), fa = angD(R.el, R.wr), dd = turn(fa, hd), dirH = Math.abs(dd) > 70 ? fa + 70 * Math.sign(dd) : hd;
    const H = handSvg(R.wr, dirH, k, fp, ts, cs2), sl = lerp2(R.el, R.wr, SLEEVE), id = uid("ga");
    const hs = H.svg + circ(R.wr, 0.055 * k, C.skin), upper = tube([R.sh, R.el], [0.37 * k, 0.31 * k], C.shirt, C.shirtS, k);
    const fore = tube([R.el, R.wr], [0.17 * k, 0.125 * k], C.skin, C.skinS, k) + hs + tube([R.el, sl], [0.31 * k, 0.31 * k], C.shirt, C.shirtS, k)
      + [0, 1, 2].map((i) => { const fd = u2([R.wr[0] - R.el[0], R.wr[1] - R.el[1]]), pe = [-fd[1], fd[0]], b = [sl[0] + pe[0] * (i - 1) * 0.1 * k, sl[1] + pe[1] * (i - 1) * 0.1 * k], L = (0.18 + 0.2 * hash(i, 4)) * k; return `<path d="${pathD([[b[0] - pe[0] * 0.07 * k, b[1] - pe[1] * 0.07 * k], [b[0] + fd[0] * L * 0.7, b[1] + fd[1] * L * 0.7 + 0.5 * L], [b[0] + pe[0] * 0.07 * k, b[1] + pe[1] * 0.07 * k]])}" fill="${i % 2 ? C.shirtS : C.shirt}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.7)}" stroke-linejoin="round"/>`; }).join("");
    // what is below the wall top line hangs in front of the wall; the rest shows in the gap, behind it
    const clipF = `<clipPath id="${id}"><rect x="-4000" y="${n(A0[1] - 0.04 * k)}" width="9000" height="9000"/></clipPath>`;
    armBack = upper + fore;
    if (!sp.hidden) armFront = (R.over ? `<clipPath id="${id}u"><rect x="-4000" y="${n(A0[1] - 0.24 * k)}" width="9000" height="9000"/></clipPath><g clip-path="url(#${id}u)">${upper}</g>` : "") + `${clipF}<g clip-path="url(#${id})">${fore}</g>` + hs;
    if (!o.silent && !sp.hidden) {
      const name = sp.name ?? fp.name;
      logArm({ owner: owner + ".N", shoulder: P2(R.sh), elbow: P2(R.el), wrist: P2(R.wr), k: 1, headH: k, headW: 0.62 * k, handLen: P.hand * k, sleeveW: 0.37 * k, cuff: P2(R.wr), glove: P2(R.wr), side: true, creature: true, holding: name === "pinch" });
      logHand({ owner: owner + ".N", wrist: P2(R.wr), tip: P2(H.tip), grip: P2(name === "pinch" ? H.pinch : H.grip), pose: name, headH: k, big: true, holds: sp.holds, reach: sp.reach });
    }
    hOut = { wrist: R.wr, elbow: R.el, shoulder: R.sh, tip: H.tip, tips: H.tips, thumb: H.thumb, pinch: H.pinch, dir: dirH, short: R.short };
  }
  let back = chest + armBack + headSvg, front = armFront;
  if (fold > 0.3) { back = armBack; front = chest + headSvg + armFront; }
  if (st.rim && !st.sil) { const dx = (st.rim.side ?? 1) * 0.035 * k, r = (x) => `<g transform="translate(${n(dx)} ${n(-0.012 * k)})">${silOf(x, st.rim.col)}</g>`; front = r(front) + front; }
  return { back, front, svg: back + front, layers: { chest, head: headSvg, armBack, armFront }, head: headS, glints: Hd.glints, mouth: Hd.mouth, chin: Hd.chin, hands: { near: hOut }, brim: { c: Hc, rx: Ht.rx, ry: Ht.ry }, at };
}
const gapBase = (t, o, hand, extra = {}) => ({ at: o.at, gap: { dir: o.dir ?? 1, head: [0, 0.5], chest: [0, -0.35], hand, ...extra }, t, st: { face: o.face ?? "gapFace", blink: Math.max(0, ...(o.blinkAt ?? []).map((t0) => blinkAt(t, t0))), lag: [0.02 * Math.sin(t * 1.3), 0], ...(o.st ?? {}) } });
const restTip = (o, k) => o.hand ?? null;
export function gapRest(t, o = {}) { return { ...gapBase(t, o, o.hand ? { tip: o.hand, fingers: fingerPose(o.fingers ?? "hang", t), dir: 90 } : null), dur: Infinity }; }
export function gapArm(t, o = {}) {
  const f = t * FPS, dir = o.dir ?? 1, at = o.at ?? { x: 540, y: 600, k: 100 }, k = at.k, top = [at.x + dir * 0.95 * k, at.y];
  const fo = [0, 1, 2].map((i) => ease((f - 14 - 6 * i) / 5)), down = ease((f - 32) / 28), tgt = o.target ?? [top[0] + dir * 0.3 * k, at.y + 4.6 * k];
  const hook = [top[0] + dir * 0.55 * k, at.y + 0.1 * k], tip = lerp2(hook, tgt, down), fp = mixPose(mixPose("grip", { ...fingerPose("hang"), name: "hook", b: [[38, 46], [38, 46], [38, 46]], edge: 0.9 }, [...fo, fo[0]]), fingerPose("hover", t), down);
  const s = gapBase(t, o, f < 14 ? null : { tip, dir: 90, fingers: fp, name: "gapArm" });
  // the sack: free fall from the gap f 0-9, squash 10 % f 9-13, dust
  if (o.floor) { const u = clamp(f / 9), y = lerp(at.y - 0.3 * k, o.floor[1], u * u), sq = f >= 9 && f < 13 ? 0.1 * Math.sin(Math.PI * (f - 9) / 4) : 0; s.sack = sack({ x: o.floor[0], y, k, squash: sq }).svg; s.dust = dust(o.floor[0], o.floor[1], k * 1.6, f - 9, 3); s.landed = f >= 9; }
  return { ...s, dur: 2 };
}
export function untie(t, o = {}) {
  const f = t * FPS, dir = o.dir ?? 1, k = (o.at ?? { k: 100 }).k, pull = o.pull ?? [-0.3 * dir, -0.52], bow = o.bowAt ?? [0, 0], from = o.from ?? [bow[0], bow[1] - 1.2 * k];
  const go = ease(f / 13), pu = ease((f - 15) / 8), pin = ease((f - 10) / 4), pulled = [pull[0] * k * pu, pull[1] * k * pu];
  const pt = lerp2(from, bow, go), fp = mixPose("hover", "pinch", pin);
  return { ...gapBase(t, o, { pinch: [pt[0] + pulled[0], pt[1] + pulled[1]], dir: 90, fingers: fp, name: "pinch", reach: "sack bow" }), pulled, dur: 23 / FPS };
}
// a bone hanging from a pinch point (held at its upper end), or laid: -> svg + centre
const hangBone = (kind, P0, k, rot = 90) => { const e = boneEnd(kind, rot, k), c = [P0[0] + e[0] * 0.86, P0[1] + e[1] * 0.86]; return { svg: bone(kind, c[0], c[1], rot, k), c }; };
export function layBone(t, i = 0, o = {}) {
  const f = clamp(t * FPS, 0, 20), k = (o.at ?? { k: 100 }).k, kind = o.kind ?? "long", rot = o.rot ?? 90, from = o.from ?? [0, 0], to = o.to ?? [k, 0], e = boneEnd(kind, rot, k), toP = [to[0] - e[0] * 0.86, to[1] - e[1] * 0.86];
  const come = o.prev ? ease(f / 5) : 1, pin = ease((f - 3) / 3), lift = ease((f - 5) / 4), sw = ease((f - 8) / 7), set = ease((f - 15) / 3), rel = ease((f - 18) / 2);
  const up = 0.8 * k * lift * (1 - set), Pc = [lerp(from[0], toP[0], sw), lerp(from[1], toP[1], sw) - up - 0.35 * k * Math.sin(Math.PI * sw) * (1 - set)], P0 = o.prev ? lerp2(o.prev, Pc, come) : Pc;
  const swing = 9 * Math.sin(Math.PI * sw) * Math.sign(toP[0] - from[0] || 1), bounce = f >= 18 && f < 20 ? -0.03 * k * Math.sin(Math.PI * (f - 18) / 2) : 0;
  const hb = hangBone(kind, [Pc[0], Pc[1] + bounce], k, rot - swing * (1 - set)), fp = mixPose(mixPose("hover", "pinch", pin), "hover", rel), hold = pin > 0.9 && rel < 0.5;
  const s = gapBase(t, { face: "count", ...o }, { pinch: [P0[0], P0[1] - 0.25 * k * rel], dir: 90, fingers: fp, name: "pinch", holds: hold ? "bone" : undefined });
  s.gap.tilt = 3 * Math.sin(Math.PI * clamp((f - 14) / 6)) * (i % 2 ? -1 : 1); s.gap.head = [0, 0.5 - 0.04 * Math.sin(Math.PI * clamp((f - 14) / 6))];
  return { ...s, bone: { svg: lift > 0.02 ? hb.svg : "", at: hb.c, held: hold, lifted: lift > 0.02, done: f >= 20, kind, rot }, dust: dust(to[0], to[1] + e[1], k, f - 18, i + 1), release: [toP[0], toP[1] - 0.25 * k], dur: 20 / FPS };
}
export function sweep(t, o = {}) {
  const k = (o.at ?? { k: 100 }).k, from = o.from ?? [0, 0], to = o.to ?? [3 * k, 0], D = Math.hypot(to[0] - from[0], to[1] - from[1]), dur = Math.max(0.2, D / (2 * k)), u = clamp(t / dur), tip = lerp2(from, to, u);
  const s = gapBase(t, o, { tip, dir: o.handDir ?? 90, fingers: fingerPose("hover", t), name: "sweep" }), fl = o.flameAt;
  if (fl) {   // the pass = when the hand's line comes nearest the flame
    const w = [to[0] - from[0], to[1] - from[1]], up = clamp(((fl[0] - from[0]) * w[0] + (fl[1] - from[1]) * w[1]) / (D * D || 1)), tp = up * dur, fp = (t - tp) * FPS, sd = Math.sign(w[0] || 1);
    s.flame = { lean: fp >= -2 && fp < 4 ? 40 * sd * Math.sin(Math.PI * clamp((fp + 2) / 6)) : 0, out: fp >= 4, wisp: fp >= 4 && fp < 22 ? stroke(`M${n(fl[0])},${n(fl[1])} q${n(0.1 * k)},${n(-0.2 * k - (fp - 4) * 0.02 * k)} 0,${n(-0.4 * k - (fp - 4) * 0.03 * k)}`, C.wisp, 0.04 * k, ` opacity="${n(0.4 * (1 - (fp - 4) / 18))}"`) : "", tPass: tp };
  }
  return { ...s, dur };
}
export function hover(t, o = {}) {
  const k = (o.at ?? { k: 100 }).k, p = typeof o.over === "function" ? o.over(t) : o.over ?? [0, 0], up = (o.gapUp ?? 0.45) + 0.03 * (1 + Math.sin(2 * Math.PI * t / 2));
  return { ...gapBase(t, o, { tip: [p[0] + 0.05 * k * Math.sin(2 * Math.PI * t / 2.6), p[1] - up * k], dir: 90, fingers: fingerPose("hover", t), name: "hover" }), dur: Infinity };
}
const overPlate = (o, k, kind) => [o.plateAt[0], o.plateAt[1] - (0.5 + boneKinds[kind] * 0.93) * k];
export function holdOver(t, o = {}) {
  const k = (o.at ?? { k: 100 }).k, kind = o.kind ?? "long", P0 = overPlate({ plateAt: [0, 0], ...o }, k, kind), hb = hangBone(kind, P0, k);
  const s = gapBase(0, { ...o, blinkAt: [] }, { pinch: P0, dir: 90, fingers: "pinch", name: "pinch", holds: "bone" }); s.st.lag = [0, 0];
  return { ...s, bone: { svg: hb.svg, at: hb.c, held: true, done: false, kind, rot: 90 }, dur: 2 };
}
export function setGently(t, o = {}) {
  const f = t * FPS, k = (o.at ?? { k: 100 }).k, kind = o.kind ?? "long", P0 = overPlate({ plateAt: [0, 0], ...o }, k, kind), sd = o.side ?? 1;
  const sx = 0.7 * k * sd * ease(f / 60), dn = 0.5 * k * ease((f - 60) / 24), op = [0, 1, 2, 3].map((i) => ease((f - 86 - 4 * i) / 4)), lift = 0.3 * k * ease((f - 96) / 8);
  const Pb = [P0[0] + sx, P0[1] + dn], hb = hangBone(kind, Pb, k), s = gapBase(0, { ...o, blinkAt: [] }, { pinch: [Pb[0], Pb[1] - lift], dir: 90, fingers: mixPose("pinch", "hover", [op[1], op[2], op[3], op[0]]), name: "pinch", holds: f < 88 ? "bone" : undefined }); s.st.lag = [0, 0];
  return { ...s, bone: { svg: hb.svg, at: hb.c, held: f < 88, done: f >= 104, kind, rot: 90 }, dur: 104 / FPS };
}
export function gapBend(t, o = {}) {
  const f = clamp(t * FPS, 0, 45), dir = o.dir ?? 1, at = o.at ?? { x: 540, y: 600, k: 100 }, k = at.k, sl = ease(f / 10), fd = ease((f - 10) / 14), arm = ease((f - 16) / 24), ring = ease((f - 40) / 5);
  const head = [0.25 * dir * fd, lerp(lerp(2.0, 0.9, sl), -0.8, fd)], chest = [-0.1 * dir, lerp(lerp(0.6, 0.1, sl), -0.25, fd)];
  const sh = o.shoulderAt ?? [at.x + dir * 2.2 * k, at.y + 3.4 * k], away = u2([at.x + dir * 0.9 * k - sh[0], at.y - sh[1]]), tgt = [sh[0] + away[0] * 0.35 * k, sh[1] + away[1] * 0.35 * k], start = [at.x + dir * 1.05 * k, at.y + 0.15 * k];
  const op = [0, 1, 2, 3].map((i) => ease((f - 20 - 5 * i) / 5)), hand = f < 16 ? null : { tip: lerp2(start, tgt, arm), dir: lerp(90, angD(start, tgt), 0.5 * arm), fingers: mixPose("grip", fingerPose("hover", t), [op[0], op[1], op[2], op[3]]), name: "gapBend", reach: o.reach };
  return { at: o.at, gap: { dir, head, chest, hand, fold: Math.max(fd, f >= 10 ? 0.31 : 0), pass: 1.15, tilt: 6 * dir * fd }, t, st: { face: ["gapFace", "whistle", ring], note: o.note, brimTilt: lerp(46, 4, fd), lag: [0, -0.2 * (1 - sl) - 0.15 * Math.sin(Math.PI * fd)] }, thatch: 0.3 * Math.sin(Math.PI * clamp(f / 24)), dur: 45 / FPS };
}

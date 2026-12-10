// Rawhead and Bloody Bones: the small props (T-B3, 10 Dec 2026). Blue jug, Tom's candle stub, Granny's brass candle, the bone heap.
// Every prop is drawn in LOCAL CENTIMETRES (+y down, origin = the base centre), laid on screen with translate(x y) rotate(rot) scale(k).
// Colours = LK.M keys (B4's legend-rawhead-look.mjs LK when it exists with these keys, else a local makeLook with the same table, DESIGN-SETS-2 s.3).
// LK.mood(threat) FIRST in the frame (the board does it); the props read LK.M at call time.
//
// USAGE   import { jug, candleStub, candleBrass, bones, GRIPS, stubFall, flameLean } from "./legend-rawhead-props.mjs";
//   each call: fn(st) -> svg string (a <g>), no wrapper svg. Common st keys (all optional):
//     id "jug"   unique id stem (clipPath ids; use a different one for a second copy in one frame)
//     k 12       px per cm (jug 24 cm tall = 288 px at 12; hero >= 220 px means k >= 9.2)
//     t 0        seconds (flame flicker only)
//     PLACE (first match wins):
//       hand + by   heldProp: hand = { wrist: {x,y}, ang, scale, pose } (limbs.mjs) or { grip: [x,y], ang }; by = "tom.R" | "gran.R";
//                   the prop's grip point (GRIPS) sits in the hand's grip point; turn false (upright whatever the wrist does)
//       on          restOn: on = a contacts.mjs surface(); x (screen x) or s (px along it); the prop's base sits ON the line
//       x, y, rot   free (screen px of the prop origin, degrees); free: "<why>" logs it as a falling / thrown prop
//     flip true   mirror left-right (the handle / ring on the other side)
//   jug(st)  st.state "whole" (default; on the white mat if st.mat !== false) | "fall" (u 0..1 of the drop: tumbles 1.5 turns, from/to = screen points
//            of the origin, parabola; heldBy none, free "falling") | "burst" (u 0..1 = the 0.25 s: 7 pieces + 9 chips fly from st.at = [x,y]
//            (screen origin of the jug) and land on the floor surface st.on; u 1 = settled) | "pieces" (same landing at u 1; where "floor" |
//            "hand" with piece 0..6 + hand) | "bare" (the mat alone with the pale dust-free ring O14). pitch .2 = how far the mat tilts to us.
//     jug size: O17 belly, 24 tall, spout left, loop handle right (x + 8..14), cobalt jug / jugT + one cream band of 5-petal flowers.
//   candleStub(st)  Tom's tallow stub (7 x 3.5 cm) on a tin saucer O9.2 with a ring handle on the LEFT. state "lit" (default; lit 0..1) |
//            "lean" (lean -1..1 = +-30 deg flame, or leanDeg) | "smoke" (lit 0, smoke 0..1 = age of the curl) | "falling" (st.fall + t: see stubFall).
//   candleBrass(st) Granny's brass stick, 31 cm to the wick, flame +22 above the hand. state "lit" | "lean" | "hiss" (u 0..1 of the 1.35 s: the flame is
//            out at u .11, then the smoke curl; lit 1 -> 0 in 0.15 s).
//   bones(st)  heap 100 x 30 cm (st.w, st.h): ~60 pale bones (no skulls), 12 vertebra beads, one small buckled shoe, two knuckle dents, cobwebs
//            (st.webs true) to the stair underside, + the 7 blue jug pieces on top (st.pieces 0..7, default 7). st.roll 0..1 = 3 bones displaced 5 cm (shot 2 settle).
//   LAST.stub / LAST.brass = { at: [x,y] screen origin, flame: [x,y] screen wick, lit } of the last call (the light pool reads it); flameLean(vx) -> deg.
//   GRIPS (below) = the grip point of every held thing, local cm: { p: [x, y], pose: "hold" | "pinch", note }.
//   stubFall(f, t) -> { x, y, rot, lit, smoke, phase } the falling stub's path: tread 4, tread 2, floor; out at 54.5 s.
// The jug pieces are cut from the jug's own drawing (clip), so they are the same jug; chips are 9 flat shards.
import { makeLook, BASE_SRC, INK, smoothPath, patches, paint, wob, lightBlobs } from "./folklore/look.mjs";
import { mix, clamp, hash, lerp } from "./legend.mjs";
import { heldProp, restOn, surface, along, logProp } from "./contacts.mjs";

// ---------------------------------------------------------------- the look: B4's LK when it has the keys, else the same table here
const SRC = {
  ...BASE_SRC,
  bone: ["#E6D6B4", "#D2BE98", "#A8A08C"], boneT: ["#B8A27E", "#9E8A6A", "#6E6660"], crack: ["#2A1E1A", "#1E1618", "#150F14"],
  dresser: ["#7E5A3A", "#65472E", "#33282A"], plateW: ["#F0E6D2", "#DCCDB2", "#9C98A0"], plateB: ["#3E5E9A", "#34508A", "#263656"],
  jug: ["#2E5CB0", "#27509E", "#1C3468"], jugT: ["#5C86D0", "#4A72BE", "#2E4A84"], jugBand: ["#F2E6C8", "#E2D2B0", "#A8A2A0"],
  iron: ["#3A3330", "#2C2624", "#18161A"], stair: ["#A27A4E", "#85633E", "#46362E"], beam: ["#6A4A30", "#4F3826", "#2A2024"],
  flame: ["e", "#FFC870"], flameCore: ["e", "#FFF2C8"], ember: ["e", "#E0602A"],
};
const local = makeLook({ name: "rawhead-props", src: SRC, state: { EVE: -0.4, CANDLE: -0.25, NIGHT: 0.35, DARK: 0.85 }, grade: { cold: "#2A3048", coldAmt: 0.28, warm: "#FFB060", warmAmt: 0.18 }, vig: 0.18 });
export let LK = local;
try { const B = (await import("./legend-rawhead-look.mjs")).LK; if (B && B.M && B.M.jug && B.M.bone && B.M.jugBand && B.M.crack) LK = B; } catch { /* B4 not landed: local palette */ }

const f2 = (v) => Math.round(v * 100) / 100;
const rad = (d) => d * Math.PI / 180;
const rot = (p, deg) => { const a = rad(deg); return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const jit = (seed, a = 1) => (hash(seed) * 2 - 1) * a;
export const LAST = { stub: null, brass: null };
// a stroke line with the swelling second dashed stroke (look.mjs ink() rounds widths to 0.1: this one keeps 0.01, for cm units)
function inkc(d, w, seed = 1, kd = 0.05, col = INK) {
  const da = Array.from({ length: 6 }, (_, i) => f2((7 + hash(seed * 7 + i) * 30) * kd)).join(" ");
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f2(w)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${f2(w * 1.9)}" stroke-dasharray="${da}" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>`;
}
const lwOf = (k, px = 6.5) => clamp((px / k - 0.08) / 0.7) * 0.7 + 0.08;   // outline width in cm: ~6.5 px on screen, never under 0.08 cm
function C() {
  const M = LK.M, th = LK.threat(), tone = (h) => (th > 0 ? mix(h, "#15162D", th * 0.4) : mix(h, "#D05824", -th * 0.18));
  return {
    M, jug: M.jug, jugT: M.jugT, jugB: M.jugBand, jugD: mix(M.jug, INK, 0.4), bone: M.bone, boneT: M.boneT, deep: mix(M.bone, M.crack, 0.55), crack: M.crack,
    mat: M.plateW, matD: mix(M.plateW, M.dresser, 0.16), tin: mix(M.plateW, M.iron, 0.4), tinS: mix(M.plateW, M.iron, 0.7), tallow: tone("#E8C890"), tallowS: tone("#C89A5A"),
    brass: tone("#D2A23E"), brassS: tone("#8E6A24"), brassH: mix(tone("#D2A23E"), "#FFF0B0", 0.5), leather: mix(M.crack, "#7A5232", 0.45), smoke: mix("#D8D0C8", M.crack, 0.35 + th * 0.2),
  };
}

// ---------------------------------------------------------------- grips (local cm, origin = the prop's base centre; jug pieces: origin = the piece centroid)
export const GRIPS = {
  jug: { handle: { p: [10.6, -14.2], pose: "hold", note: "the loop handle, mid-curve; the other hand: belly" }, belly: { p: [-8.2, -10.5], pose: "hold", note: "two-hand hold on the belly, left flank" }, neck: { p: [0, -20.6], pose: "pinch", note: "under the lip" } },
  stub: { ring: { p: [-6.3, -2.2], pose: "pinch", note: "Tom: thumb and finger through the saucer's ring handle" }, saucer: { p: [3.0, -1.0], pose: "hold", note: "from below on the saucer rim" } },
  brass: { shaft: { p: [0, -9], pose: "hold", note: "Granny: the brass shaft at 9 cm; flame is 22 cm above the hand" }, stem: { p: [0, -16], pose: "hold", note: "high carry, under the drip pan" } },
  bones: { knuckleL: { p: [-10, -27], pose: "grip", note: "Rawhead's knuckle dent (plan x 320 = heap x -10)" }, knuckleR: { p: [4, -27.5], pose: "grip", note: "second knuckle dent" }, glint: { p: [-2, -26], pose: "hold", note: "top of the heap" } },
};
// the 7 jug pieces carry their centroid as the grip (heldProp grip [0, 0] in piece units): GRIPS.piece[i] is that point in JUG units
// (filled below after the pieces exist)

// ---------------------------------------------------------------- placement shared by all props
function place(st, id, o) {
  const k = st.k ?? 12, fx = st.flip ? -1 : 1, grip = o.grip ? [o.grip[0] * fx, o.grip[1]] : [0, 0], base = o.base ? [(o.base[0] ?? 0) * fx, o.base[1] ?? 0] : [0, 0];
  let T;
  if (st.hand) T = heldProp({ id, hand: st.hand, by: st.by, grip, k, turn: st.turn ?? false, rot0: st.rot ?? 0, state: st.state });
  else if (st.on) T = restOn({ id, on: st.on, x: st.x, s: st.s, base, k, grip: o.grip ? grip : undefined, state: st.state });
  else { T = { x: st.x ?? 0, y: st.y ?? 0, rot: st.rot ?? 0 }; if (st.free) logProp({ id, at: [T.x, T.y], free: st.free, state: st.state }); }
  return { T, k, fx, tf: `translate(${f2(T.x)} ${f2(T.y)}) rotate(${f2(T.rot)}) scale(${f2(fx * k)} ${f2(k)})` };
}
const sPt = (T, k, fx, p) => { const q = rot([p[0] * fx * k, p[1] * k], T.rot); return [T.x + q[0], T.y + q[1]]; };

// ---------------------------------------------------------------- the flame (shared). centre-bottom at (wx, wy) local cm, height H cm
export const flameLean = (vx) => clamp(Math.abs(vx * 0.02 * 180 / Math.PI) / 30) * 30 * Math.sign(vx || 1) * -1;   // -(hand velocity px/s) x 0.02 rad, clamped 30 deg
function flame(c, wx, wy, lit, leanDeg, t, H, lw, back = 0, halo = true) {
  if (lit <= 0.02) return "";
  const M = c.M, fl = (0.9 + 0.1 * Math.sin(t * 13) + 0.06 * Math.sin(t * 29)) * lit, a = rad(clamp((leanDeg + 30) / 60) * 60 - 30), sw = Math.sin(t * 6) * 0.12;
  const hh = H * fl, tx = Math.sin(a) * hh * 1.05 + sw, ty = wy - Math.cos(a) * hh, w = 0.95 * Math.min(1, 0.5 + fl * 0.5);
  let s = `<g transform="rotate(${f2(-back)} ${wx} ${wy})">`;
  if (halo) s += lightBlobs(wx + tx * 0.45, wy - hh * 0.5, [H * 0.9, H * 1.5], M.flame, [0.2, 0.1], 7, 1);
  s += `<path d="M${wx - w},${wy} Q${f2(wx - w * 1.25 + tx * 0.25)},${f2(wy - hh * 0.55)} ${f2(wx + tx)},${f2(ty)} Q${f2(wx + w * 1.25 + tx * 0.25)},${f2(wy - hh * 0.5)} ${wx + w},${wy} Z" fill="${M.flame}" stroke="${INK}" stroke-width="${f2(lw * 0.45)}" stroke-linejoin="round"/>`;
  s += `<path d="M${wx - w * 0.5},${wy} Q${f2(wx - w * 0.55 + tx * 0.12)},${f2(wy - hh * 0.4)} ${f2(wx + tx * 0.55)},${f2(wy - hh * 0.62)} Q${f2(wx + w * 0.55 + tx * 0.12)},${f2(wy - hh * 0.35)} ${wx + w * 0.5},${wy} Z" fill="${M.flameCore}"/>`;
  return s + `</g>`;
}
function smokeCurl(c, wx, wy, age, k, rise = 15) {
  if (age <= 0.01 || age >= 1) return "";
  const a = clamp(age), o = 0.75 * Math.sin(Math.PI * Math.pow(a, 0.6)), h = rise * (0.35 + a * 0.65), w = Math.max(0.2, 2.2 / k * 1.4);
  let d = `M${wx},${wy}`; const N = 6;
  for (let i = 1; i <= N; i++) { const u = i / N; d += ` Q${f2(wx + Math.sin(u * 9 + a * 3) * (1.2 + u * 2.2) * (1 - 0.3 * u))},${f2(wy - h * (u - 0.5 / N))} ${f2(wx + Math.sin(u * 9 + a * 3 + 0.8) * (0.8 + u * 2.6))},${f2(wy - h * u)}`; }
  return `<path d="${d}" fill="none" stroke="${c.smoke}" stroke-width="${f2(w * 1.8)}" stroke-linecap="round" opacity="${f2(o * 0.5)}"/><path d="${d}" fill="none" stroke="${mix(c.smoke, "#ffffff", 0.35)}" stroke-width="${f2(w)}" stroke-linecap="round" opacity="${f2(o)}"/>`;
}

// ================================================================ THE BLUE JUG
const JUG_BODY = [[-5.3, 0], [-6.8, -1.6], [-8, -4.5], [-8.5, -8.5], [-8, -12.5], [-6.4, -16], [-4.4, -18.6], [-3.9, -20.5], [-4.8, -22.4], [-8.4, -24], [-4, -24.4], [0, -24.2], [3.6, -24.4], [5.2, -23.5], [4.6, -22], [4, -20.5], [4.4, -18.6], [6.4, -16], [8, -12.5], [8.5, -8.5], [8, -4.5], [6.8, -1.6], [5.3, 0], [0, 0.4]];
const HANDLE = "M7.2,-19.4 C12.2,-20.8 14.6,-15.4 12,-11.4 C10.9,-9.7 9.5,-8.5 8,-7.4";
// the jug as one drawing at the origin; `id` makes its clipPath unique (each piece draws it again inside its own clip)
function jugDraw(c, id, k, seed = 5) {
  const lw = lwOf(k), kd = 0.05, M = c.M;
  let s;
  s = `<path d="${HANDLE}" fill="none" stroke="${INK}" stroke-width="${f2(2.15 + lw * 2)}" stroke-linecap="round"/><path d="${HANDLE}" fill="none" stroke="${c.jug}" stroke-width="2.15" stroke-linecap="round"/><path d="${HANDLE}" fill="none" stroke="${c.jugD}" stroke-width="0.7" stroke-linecap="round" transform="translate(0.45 0.35)" opacity="0.7"/><path d="M8.6,-19.9 C12.6,-20.4 13.9,-16.5 12.1,-12.8" fill="none" stroke="${c.jugT}" stroke-width="0.5" stroke-linecap="round" opacity="0.85"/>`;
  // the band: cream, wavy edges; 3 visible 5-petal flowers (x = 8.5 sin a, squeezed by cos a) and two leaf sprigs between
  let band = `<path d="M-10,-13.8 Q-5,-14.4 0,-13.7 T10,-13.9 L10,-8.7 Q5,-8.1 0,-8.8 T-10,-8.6 Z" fill="${c.jugB}"/><path d="M5.4,-14 L10,-14 L10,-8.5 L5.4,-8.5 Z" fill="${c.matD}" opacity="0.5"/>`;
  band += `<path d="M-10,-13.8 Q-5,-14.4 0,-13.7 T10,-13.9 M-10,-8.6 Q-5,-8.1 0,-8.8 T10,-8.7" fill="none" stroke="${c.jugD}" stroke-width="0.28"/>`;
  [-62, -2, 58].forEach((deg, i) => {
    const cx = 8.5 * Math.sin(rad(deg)), sq = Math.cos(rad(deg));
    for (let p = 0; p < 5; p++) { const an = rad(p * 72 - 90 + i * 14); band += `<ellipse cx="${f2(cx + Math.cos(an) * 1.05 * sq)}" cy="${f2(-11.2 + Math.sin(an) * 1.05)}" rx="${f2(0.82 * sq)}" ry="0.82" fill="${i === 1 ? c.jug : c.jugD}" stroke="${c.jugD}" stroke-width="0.14"/>`; }
    band += `<ellipse cx="${f2(cx)}" cy="-11.2" rx="${f2(0.5 * sq)}" ry="0.5" fill="${mix(c.jugB, M.flame, 0.55)}"/>`;
  });
  [-33, 29].forEach((deg, i) => { const cx = 8.5 * Math.sin(rad(deg)), sq = Math.cos(rad(deg)); band += `<path d="M${f2(cx)},-9.5 q${f2(-1.2 * sq)},-1 ${f2(-0.5 * sq)},-2.4 M${f2(cx)},-9.5 q${f2(1.2 * sq)},-1.1 ${f2(0.5 * sq)},-2.5 M${f2(cx)},-9.4 l0,-3.3" fill="none" stroke="${mix(c.jugD, M.herb ?? c.jugD, 0.2)}" stroke-width="0.32" stroke-linecap="round"/>`; });
  const neck = `<path d="M-5.6,-19.5 Q0,-18.8 5.6,-19.5" fill="none" stroke="${c.jugB}" stroke-width="0.55"/><path d="M-5.9,-17.3 Q0,-16.6 5.9,-17.3" fill="none" stroke="${c.jugB}" stroke-width="0.28" opacity="0.9"/><path d="M-4.6,-23.8 Q0,-23.4 4.8,-23.8" fill="none" stroke="${c.jugB}" stroke-width="0.4"/>`;
  const foot = `<path d="M-6.2,0.6 L-6.2,-1 Q0,-0.4 6.2,-1 L6.2,0.6 Z" fill="${mix(c.jugB, c.boneT, 0.3)}"/>`;
  const hi = `<path d="M-6.1,-15 Q-7.6,-10.5 -7.1,-5.2" fill="none" stroke="${c.jugT}" stroke-width="0.85" stroke-linecap="round" opacity="0.85"/><path d="M-3.6,-18.4 Q-3.2,-19.4 -3.1,-20.4" fill="none" stroke="${c.jugT}" stroke-width="0.5" stroke-linecap="round" opacity="0.7"/>`;
  const lip = `<ellipse cx="-0.2" cy="-24.2" rx="3.7" ry="0.7" fill="${c.crack}"/>`;
  s += paint(JUG_BODY, { id, fill: c.jug, shade: c.jugD, side: -1, off: 1.5, cols: [c.jugT, c.jugD, c.jug], np: 4, pa: 0.22, seed, ink: lw, kd, extra: band + neck + foot + hi });
  return s + lip;
}
// the 7 pieces: cut polygons in jug coordinates (jagged), each with its centroid; chips are separate flat shards
const rawPieces = [
  [[-9, 1.2], [9, 1.2], [9, -3.2], [4.6, -2.5], [1, -3.9], [-3, -2.6], [-6.5, -3.6], [-9, -2.8]],                                     // 0 foot ring
  [[-9.4, -2.8], [-6.5, -3.6], [-3, -2.6], [-1.6, -6.5], [-3.2, -10.8], [-5.4, -14.8], [-9.4, -14.4]],                                // 1 belly left
  [[-3, -2.6], [1, -3.9], [4.6, -2.5], [5.6, -7.2], [4.2, -12], [0.8, -14.9], [-2, -11.6], [-1.6, -6.5]],                              // 2 belly front (the flowers)
  [[4.6, -2.5], [9, -3.2], [14.8, -4.2], [14.8, -21.5], [8.2, -21.6], [7.4, -14.6], [4.2, -12], [5.6, -7.2]],                          // 3 belly right + handle
  [[-9.4, -14.4], [-5.4, -14.8], [-1.6, -15.6], [0.8, -14.9], [1.2, -21.4], [-3.4, -20.6], [-9.4, -21.6]],                             // 4 shoulder left
  [[0.8, -14.9], [4.2, -12], [7.4, -14.6], [8.2, -21.6], [4.8, -21.2], [1.2, -21.4]],                                                  // 5 shoulder right
  [[-9.4, -21.6], [-3.4, -20.6], [1.2, -21.4], [4.8, -21.2], [8.2, -21.6], [8.2, -25.4], [-9.4, -25.4]],                               // 6 neck + spout + lip
];
export const PIECES = rawPieces.map((pts, i) => { const poly = wob(pts, 11 + i, 0.28, 1.6).map((p) => [p.x, p.y]); const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length, cy = poly.reduce((a, p) => a + p[1], 0) / poly.length; return { poly, c: [f2(cx), f2(cy)] }; });
GRIPS.piece = PIECES.map((p) => ({ p: p.c, pose: "hold", note: "centroid of the piece in jug units (heldProp grip [0,0] in piece units)" }));
const CHIPS = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ s: 0.55 + hash(40 + i) * 0.7, col: ["jug", "jugT", "jugB", "jug", "jugD", "jugT", "jugB", "jug", "jugD"][i], pts: [[-0.6, -0.4], [0.8 + hash(50 + i) * 0.3, -0.1], [0.1, 0.65 + hash(60 + i) * 0.3]], at: [-5 + hash(70 + i) * 10, -4 - hash(80 + i) * 14] }));
// rest poses on the floor: dx cm from the burst point along the floor, r deg (the piece lies on its broken edge)
const REST = [{ dx: -34, r: 192 }, { dx: -17, r: 64 }, { dx: 3, r: -28 }, { dx: 27, r: 118 }, { dx: 42, r: -151 }, { dx: -48, r: 16 }, { dx: 15, r: 246 }];
const CHIPREST = [-44, -28, -10, 8, 18, 33, 47, 55, -56].map((dx, i) => ({ dx, r: 30 + i * 47 }));
const lowest = (pts, r) => pts.map((p) => rot(p, r)).reduce((a, b) => (b[1] > a[1] ? b : a));
function pieceSvg(c, id, i, k) {
  const P = PIECES[i], d = "M" + P.poly.map((p) => `${f2(p[0])},${f2(p[1])}`).join("L") + "Z", lw = lwOf(k);
  return `<clipPath id="${id}c"><path d="${d}"/></clipPath><g clip-path="url(#${id}c)">${jugDraw(c, id + "b", k, 5)}<path d="${d}" fill="none" stroke="${c.jugB}" stroke-width="${f2(lw * 3.2)}" opacity="0.9"/></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${f2(lw * 0.9)}" stroke-linejoin="round"/>`;
}
const chipSvg = (c, ch, k) => `<path d="M${ch.pts.map((p) => `${f2(p[0] * ch.s)},${f2(p[1] * ch.s)}`).join("L")}Z" fill="${c[ch.col]}" stroke="${INK}" stroke-width="${f2(lwOf(k) * 0.6)}" stroke-linejoin="round"/>`;
// the mat: the white crocheted mat the jug stands on, drawn flat (ellipse), the dust-free ring where the jug stood
function matSvg(c, k, pitch, bare) {
  const R = 11.5, ry = R * pitch, lw = lwOf(k) * 0.7;
  let s = `<ellipse cx="0" cy="0.15" rx="${R + 0.6}" ry="${f2(ry + 0.25)}" fill="${c.matD}" opacity="0.5"/>`;
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; s += `<circle cx="${f2(Math.cos(a) * R)}" cy="${f2(Math.sin(a) * ry)}" r="${f2(1.0 + jit(i, 0.12))}" fill="${c.mat}" stroke="${INK}" stroke-width="${f2(lw * 0.5)}" opacity="0.98"/>`; }
  s += `<ellipse cx="0" cy="0" rx="${R}" ry="${f2(ry)}" fill="${c.mat}" stroke="${INK}" stroke-width="${f2(lw)}"/>`;
  for (let i = 0; i < 4; i++) s += `<ellipse cx="0" cy="0" rx="${f2(R * (0.35 + i * 0.17))}" ry="${f2(ry * (0.35 + i * 0.17))}" fill="none" stroke="${c.matD}" stroke-width="0.3" stroke-dasharray="0.7 0.5" opacity="0.7"/>`;
  s += `<ellipse cx="0.8" cy="${f2(ry * 0.2)}" rx="${f2(R * 0.9)}" ry="${f2(ry * 0.8)}" fill="${c.matD}" opacity="0.18"/>`;
  s += `<ellipse cx="0" cy="0" rx="7" ry="${f2(7 * pitch)}" fill="${mix(c.mat, "#ffffff", bare ? 0.45 : 0.2)}" opacity="${bare ? 0.95 : 0.0}"/>`;
  if (bare) s += `<ellipse cx="0" cy="0" rx="7" ry="${f2(7 * pitch)}" fill="none" stroke="${c.matD}" stroke-width="0.25" opacity="0.6"/>`;
  return s;
}

export function jug(st = {}) {
  const c = C(), k = st.k ?? 12, id = st.id ?? "jug", state = st.state ?? "whole", u = clamp(st.u ?? 0), pitch = st.pitch ?? 0.2;
  if (state === "whole" || state === "bare") {
    const g = place({ ...st, state }, id, { grip: GRIPS.jug.handle.p, base: [0, 0] });
    return `<g transform="${g.tf}">${state === "bare" ? matSvg(c, k, pitch, true) : (st.mat !== false ? matSvg(c, k, pitch, false) : "") + `<g transform="translate(0 -0.2)">${jugDraw(c, id)}</g>`}</g>`;
  }
  if (state === "fall") {
    const fr = st.from ?? [st.x ?? 0, st.y ?? 0], to = st.to ?? [fr[0], fr[1] + 200], e = u * u;
    const x = lerp(fr[0], to[0], u), y = lerp(fr[1], to[1], e), r = (st.rot0 ?? 0) + 540 * u;
    const g = place({ ...st, state, hand: null, on: null, x, y, rot: r, free: "falling" }, id, { grip: GRIPS.jug.handle.p });
    return `<g transform="${g.tf}">${jugDraw(c, id)}</g>`;
  }
  // burst / pieces: pieces + chips from the burst point to the floor (st.on), by u
  const floor = st.on ?? surface("floor", [(st.at?.[0] ?? 0) - 900, st.at?.[1] ?? st.y ?? 0], [(st.at?.[0] ?? 0) + 900, st.at?.[1] ?? st.y ?? 0]);
  const at = st.at ?? [st.x ?? 0, st.y ?? 0], ux = state === "pieces" && st.u == null ? 1 : u, e = ease(ux), mk = (i, n2) => hash(i * 3.3 + n2);
  let s = "";
  if (st.where === "hand") {   // one piece in a hand (heldProp, grip = the piece's centroid, turns with the wrist)
    const i = st.piece ?? 2, g = place({ ...st, state, id: undefined }, `${id}.p${i}`, { grip: [0, 0] });
    return `<g transform="${g.tf}"><g transform="translate(${-PIECES[i].c[0]} ${-PIECES[i].c[1]})">${pieceSvg(c, `${id}p${i}`, i, k)}</g></g>`;
  }
  PIECES.forEach((P, i) => {
    const R = REST[i], r = R.r, lo = lowest(P.poly.map((p) => [p[0] - P.c[0], p[1] - P.c[1]]), r);
    const x0 = at[0] + P.c[0] * k, y0 = at[1] + P.c[1] * k, xr = at[0] + R.dx * k;
    let X, Y, rr = r * e;
    if (ux >= 1) { const g = restOn({ id: `${id}.p${i}`, on: floor, x: xr, base: lo, k, state: "piece" }); X = g.x; Y = g.y; rr = r; }
    else {
      const rest = restOn({ id: "__tmp", on: floor, x: xr, base: lo, k }); X = lerp(x0, rest.x, e); Y = lerp(y0, rest.y, e * e) - Math.sin(Math.PI * ux) * k * (7 + 9 * mk(i, 1));
      logProp({ id: `${id}.p${i}`, at: [X, Y], free: "thrown", state: "burst" });
    }
    s += `<g transform="translate(${f2(X)} ${f2(Y)}) scale(${f2(k)}) rotate(${f2(rr)}) translate(${-P.c[0]} ${-P.c[1]})">${pieceSvg(c, `${id}p${i}`, i, k)}</g>`;
  });
  CHIPS.forEach((ch, i) => {
    const R = CHIPREST[i], x0 = at[0] + ch.at[0] * k, y0 = at[1] + ch.at[1] * k, lo = lowest(ch.pts.map((p) => [p[0] * ch.s, p[1] * ch.s]), R.r), xr = at[0] + R.dx * k;
    let X, Y, rr = R.r * e;
    if (ux >= 1) { const g = restOn({ id: `${id}.c${i}`, on: floor, x: xr, base: lo, k, state: "chip" }); X = g.x; Y = g.y; rr = R.r; }
    else { const rest = restOn({ id: "__tmp", on: floor, x: xr, base: lo, k }); X = lerp(x0, rest.x, e); Y = lerp(y0, rest.y, e * e) - Math.sin(Math.PI * ux) * k * (12 + 14 * mk(i, 2)); logProp({ id: `${id}.c${i}`, at: [X, Y], free: "thrown", state: "burst" }); }
    s += `<g transform="translate(${f2(X)} ${f2(Y)}) scale(${f2(k)}) rotate(${f2(rr)})">${chipSvg(c, ch, k)}</g>`;
  });
  return s;
}

// ================================================================ CANDLES
const STUB_HULL = [[-7.6, -2.2], [-6.3, -0.8], [4.6, 0], [4.6, -1.6], [1.8, -1.8], [1.8, -8.2], [-1.8, -8.2], [-4.6, -1.6]];
function stubDraw(c, id, k, lit, lean, t, smokeAge, back) {
  const lw = lwOf(k, 5), M = c.M, kd = 0.05;
  let s = `<path d="M-4.6,-1.7 Q-4.3,0.1 -2.4,0.1 L2.4,0.1 Q4.3,0.1 4.6,-1.7 Q0,-2.3 -4.6,-1.7 Z" fill="${c.tinS}" stroke="${INK}" stroke-width="${f2(lw)}" stroke-linejoin="round"/>`;
  s = `<ellipse cx="-6.3" cy="-2.2" rx="1.35" ry="1.5" fill="none" stroke="${INK}" stroke-width="${f2(0.62 + lw * 2)}"/><ellipse cx="-6.3" cy="-2.2" rx="1.35" ry="1.5" fill="none" stroke="${c.tin}" stroke-width="0.62"/>` + s;
  s += `<path d="M-4.2,-1.55 Q0,-2.2 4.2,-1.55 Q0,-0.8 -4.2,-1.55 Z" fill="${c.tin}"/><path d="M-3.6,-0.5 L3.6,-0.5" stroke="${c.tinS}" stroke-width="0.35" opacity="0.8"/><path d="M-3.8,-1.1 Q-1,-1.7 1.8,-1.3" stroke="#ffffff" stroke-width="0.35" fill="none" opacity="0.55" stroke-linecap="round"/>`;
  s += `<ellipse cx="0" cy="-1.7" rx="2.7" ry="0.5" fill="${c.tallowS}" stroke="${INK}" stroke-width="${f2(lw * 0.5)}"/>`;
  const wax = [[-1.75, -1.7], [-1.8, -6.4], [-1.2, -8.2], [-0.2, -7.7], [0.6, -8.4], [1.4, -7.9], [1.85, -6.2], [1.75, -1.7]];
  s += paint(wax, { id: id + "w", fill: c.tallow, shade: c.tallowS, side: -1, off: 0.55, cols: [c.tallowS, c.bone], np: 2, pa: 0.3, seed: 3, ink: lw * 0.85, kd, ten: 0.25 });
  s += `<path d="M1.7,-7.2 Q2.25,-6 1.9,-4.4 Q1.4,-4.1 1.35,-5.4 Z" fill="${c.tallow}" stroke="${INK}" stroke-width="${f2(lw * 0.4)}"/><path d="M-1.2,-8.1 Q-0.2,-7.3 0.9,-8.2" fill="none" stroke="${c.tallowS}" stroke-width="0.3"/>`;
  s += `<path d="M0,-8.3 L0.1,-9" stroke="${INK}" stroke-width="0.32" stroke-linecap="round"/>`;
  if (lit > 0.02) s += flame(c, 0, -8.5, lit, lean, t, 3.0, lw, back);
  else if (smokeAge > 0 && smokeAge < 1) { s += `<circle cx="0.1" cy="-9" r="0.38" fill="${M.ember}" opacity="${f2(clamp(1.5 - smokeAge * 4))}"/>` + smokeCurl(c, 0.1, -9, smokeAge, k, 17); }
  return s;
}
export function candleStub(st = {}) {
  const c = C(), id = st.id ?? "stub", state = st.state ?? "lit", t = st.t ?? 0;
  let lit = st.lit ?? 1, lean = st.leanDeg ?? (st.lean ?? 0) * 30, smoke = st.smoke ?? 0, back = 0, P = st;
  if (state === "smoke") lit = 0;
  if (state === "falling") { const F = stubFall(st.fall, t, st.k ?? 12); P = { ...st, hand: null, on: null, x: F.x, y: F.y, rot: F.rot, free: "falling" }; lit = F.lit; smoke = F.smoke; back = F.rot; lean = 0; }
  const g = place({ ...P, state }, id, { grip: GRIPS.stub.ring.p, base: [0, 0] });
  const w = sPt(g.T, g.k, g.fx, [0, -8.5]);
  LAST.stub = { at: [g.T.x, g.T.y], flame: w, lit: lit > 0.02 ? lit : 0 };
  return `<g transform="${g.tf}">${stubDraw(c, id, g.k, lit, lean, t, smoke, back)}</g>`;
}
// the falling stub (shot 20, 53.9 -> 54.5 s): leaves the hand at f.from (screen px of the origin), hits tread 4, tread 2, the floor, rolls to rest on its side; out at tOut.
//   f { from: [x, y], surfaces: [tread4, tread2, floor] (contacts.mjs surfaces), xs: [x4, x2, xf] (screen x of each hit), t0 53.9, ts [54.04, 54.2, 54.34] (hit times),
//       tRest 54.48, tOut 54.5, hop [9, 7, 1.6] (cm, bounce height after each hit), roll 7 (cm along the floor after the last hit), turns 1.25, end 90 (deg lying) }
const yAt = (sf, x) => { const a = along(sf, 0), b = along(sf, 1e5); return a.y + (b.y - a.y) * (x - a.x) / ((b.x - a.x) || 1); };
export function stubFall(f, t, k = 12) {
  const T0 = f.t0 ?? 53.9, ts = f.ts ?? [54.04, 54.2, 54.34], TR = f.tRest ?? 54.48, TO = f.tOut ?? 54.5, hop = f.hop ?? [9, 7, 1.6], end = (f.end ?? 90) + 360 * (f.turns ?? 1.25);
  const Pt = [f.from, ...f.surfaces.map((sf, i) => [f.xs[i], yAt(sf, f.xs[i])])]; Pt.push([Pt[3][0] + (f.roll ?? 7) * k, Pt[3][1]]);
  const T = [T0, ...ts, TR], s = clamp((t - T0) / (TR - T0)), r = end * (1 - Math.pow(1 - s, 1.5));
  let x, y;
  if (t <= T0) { x = Pt[0][0]; y = Pt[0][1]; }
  else if (t >= TR) { x = Pt[4][0]; y = Pt[4][1]; }
  else { let i = 0; while (i < 3 && t > T[i + 1]) i++; const q = (t - T[i]) / (T[i + 1] - T[i]); x = lerp(Pt[i][0], Pt[i + 1][0], q); y = i === 0 ? lerp(Pt[0][1], Pt[1][1], q * q) : lerp(Pt[i][1], Pt[i + 1][1], q) - 4 * hop[i - 1] * k * q * (1 - q); }
  const lo = lowest(STUB_HULL, r);   // the lowest point of the tumbling prop is the one that touches: the origin sits (-lo) from it
  const b = rot([0, 0], r), L = [lo[0] * k, lo[1] * k]; void b;
  const lit = t < T0 ? 1 : t >= TO ? 0 : 0.6 * clamp((TO - t) / 0.2) + 0.0;
  return { x: x - L[0] * (t <= T0 ? 0 : 1), y: y - L[1] * (t <= T0 ? 0 : 1), rot: t <= T0 ? 0 : r, lit: t <= T0 ? 1 : Math.min(lit, 0.6), smoke: t > TO ? clamp((t - TO) / 1.2) : 0, phase: t <= T0 ? "held" : t >= TR ? "rest" : "fall" };
}

const BRASS_FOOT = [[-4.6, 0], [-4.7, -1.2], [-3.4, -2.2], [-1.5, -3.4], [-1.1, -5], [1.1, -5], [1.5, -3.4], [3.4, -2.2], [4.7, -1.2], [4.6, 0], [0, 0.35]];
export function candleBrass(st = {}) {
  const c = C(), id = st.id ?? "brass", k = st.k ?? 12, t = st.t ?? 0, state = st.state ?? "lit", u = clamp(st.u ?? 0), lw = lwOf(k, 5.5), kd = 0.05;
  let lit = st.lit ?? 1, lean = st.leanDeg ?? (st.lean ?? 0) * 30, smoke = st.smoke ?? 0;
  if (state === "hiss") { lit = clamp(1 - u / 0.11); smoke = u > 0.08 ? (u - 0.08) / 0.92 : 0; lean = lean || 8 * (1 - clamp(u / 0.11)); }
  const g = place({ ...st, state }, id, { grip: GRIPS.brass.shaft.p, base: [0, 0] });
  const part = (pts, tag, o = {}) => paint(pts, { id: `${id}${tag}`, fill: c.brass, shade: c.brassS, side: -1, off: 0.7, cols: [c.brassH, c.brassS], np: 2, pa: 0.28, seed: 4, ink: lw, kd, ten: 0.3, ...o });
  let s = part(BRASS_FOOT, "f");
  s += part([[-0.95, -4.8], [-0.9, -12], [0.9, -12], [0.95, -4.8]], "s", { ten: 0.1 });
  s += part([[-1.9, -13.4], [-0.8, -14.9], [0.8, -14.9], [1.9, -13.4], [0.8, -11.9], [-0.8, -11.9]], "k", { ten: 0.6 });
  s += part([[-0.9, -14.6], [-0.8, -20], [0.8, -20], [0.9, -14.6]], "t", { ten: 0.1 });
  s += part([[-3.5, -21.7], [-3, -20.6], [-1.4, -20.1], [1.4, -20.1], [3, -20.6], [3.5, -21.7], [0, -22.3]], "p", { ten: 0.2 });
  s += part([[-1.5, -22], [-1.4, -23.9], [1.4, -23.9], [1.5, -22]], "c", { ten: 0.1 });
  s += `<path d="M-0.5,-5 L-0.55,-11.8 M-0.4,-14.5 L-0.45,-19.8" stroke="${c.brassH}" stroke-width="0.32" stroke-linecap="round" opacity="0.85"/>`;
  const wax = [[-1.1, -23.4], [-1.15, -29.6], [-0.5, -30.2], [0.2, -29.8], [0.9, -30.3], [1.15, -29.5], [1.1, -23.4]];
  s += paint(wax, { id: id + "w", fill: c.tallow, shade: c.tallowS, side: -1, off: 0.4, cols: [c.tallowS, c.bone], np: 2, pa: 0.28, seed: 6, ink: lw * 0.8, kd, ten: 0.2 });
  s += `<path d="M0,-30.1 L0.05,-30.8" stroke="${INK}" stroke-width="0.3" stroke-linecap="round"/>`;
  if (lit > 0.02) s += flame(c, 0, -30.9, lit, lean, t, 3.4, lw);
  else if (smoke > 0 && smoke < 1) {
    s += `<circle cx="0.05" cy="-31" r="0.4" fill="${c.M.ember}" opacity="${f2(clamp(1.5 - smoke * 5))}"/>`;
    if (state === "hiss" && u < 0.2) for (let i = 0; i < 4; i++) s += `<path d="M0.1,-31 l${f2(jit(i + 3, 1.6))},${f2(-1 - hash(i + 9) * 1.4)}" stroke="${c.M.flameCore}" stroke-width="0.25" stroke-linecap="round" opacity="${f2(0.8 - u * 3)}"/>`;
    s += smokeCurl(c, 0.05, -31, smoke, k, 24);
  }
  const w = sPt(g.T, g.k, g.fx, [0, -31]);
  LAST.brass = { at: [g.T.x, g.T.y], flame: w, lit: lit > 0.02 ? lit : 0 };
  return `<g transform="${g.tf}">${s}</g>`;
}

// ================================================================ THE BONE HEAP (+ the jug pieces on top, + cobwebs)
const ROLLERS = [7, 21, 33];
export function bones(st = {}) {
  const c = C(), id = st.id ?? "bones", k = st.k ?? 8, W = st.w ?? 100, Hh = st.h ?? 30, lw = lwOf(k, 4), roll = clamp(st.roll ?? 0), nP = st.pieces ?? 7, M = c.M;
  const prof = (x) => { const q = Math.abs(x) / (W / 2); return q >= 1 ? 0 : Hh * Math.pow(1 - q * q, 0.8) * (1 + 0.05 * Math.sin(x * 0.5)); };
  const g = place({ ...st, state: st.state ?? "heap" }, id, { grip: GRIPS.bones.knuckleL.p, base: [0, 0] });
  // 1) the heap's dark body (the gaps between bones read as shadow, never pure black)
  const top = []; for (let i = 0; i <= 28; i++) { const x = -W / 2 + W * i / 28; top.push([x, -prof(x) * 0.93 + 0.4 * jit(i, 1)]); }
  let s = `<path d="M${top.map((p) => `${f2(p[0])},${f2(p[1])}`).join("L")} L${W / 2},1.2 L${-W / 2},1.2 Z" fill="${mix(c.crack, c.deep, 0.25)}" stroke="${INK}" stroke-width="${f2(lw)}" stroke-linejoin="round"/>`;
  // 2) ~60 bones, deepest first
  const items = [];
  for (let i = 0; i < 62; i++) {
    const x = (hash(i * 2.1 + 5) - 0.5) * W * 0.92, d = hash(i * 3.7 + 1), top0 = prof(x), y = -top0 * (0.22 + 0.74 * d) + 0.5, sl = (prof(x + 1.5) - prof(x - 1.5)) / 3, an0 = -Math.atan(sl) * 180 / Math.PI;
    const kind = i < 20 ? "long" : i < 34 ? "rib" : i < 46 ? "vert" : i < 56 ? "fing" : "long";
    items.push({ i, kind, x, y, d, an: an0 + jit(i + 77, 55), len: kind === "long" ? 7 + hash(i + 3) * 11 : kind === "rib" ? 9 + hash(i + 5) * 7 : kind === "fing" ? 2 + hash(i + 8) * 1.4 : 1.2 });
  }
  items.sort((a, b) => a.d - b.d);
  const drawBone = (b) => {
    const dk = (1 - b.d) * 0.55, col = mix(c.bone, c.deep, dk), colS = mix(c.boneT, c.deep, dk), dx = ROLLERS.includes(b.i) ? 5 * roll * (b.i % 2 ? 1 : -1) : 0, ra = ROLLERS.includes(b.i) ? 40 * roll : 0;
    let o = `<g transform="translate(${f2(b.x + dx)} ${f2(b.y)}) rotate(${f2(b.an + ra)})">`;
    if (b.kind === "long") { const h = b.len / 2, w = 0.95, L = (cx) => `<circle cx="${cx}" cy="-0.5" r="0.85"/><circle cx="${cx}" cy="0.5" r="0.85"/>`;
      o += `<g fill="${INK}" stroke="${INK}" stroke-width="${f2(lw * 1.1)}" stroke-linecap="round"><path d="M${-h},0 L${h},0" stroke-width="${f2(w + lw * 1.6)}"/>${L(-h)}${L(h)}</g><g fill="${col}"><path d="M${-h},0 L${h},0" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>${L(-h)}${L(h)}</g><path d="M${-h * 0.8},0.3 L${h * 0.8},0.3" stroke="${colS}" stroke-width="0.28" opacity="0.8"/>`; }
    else if (b.kind === "rib") { const h = b.len / 2, d = `M${-h},0 Q0,${f2(-b.len * 0.5)} ${h},${f2(b.len * 0.18)}`; o += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f2(0.8 + lw * 1.5)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="0.8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${colS}" stroke-width="0.22" transform="translate(0.2 0.35)" opacity="0.8"/>`; }
    else if (b.kind === "vert") o += `<circle r="${f2(0.95)}" fill="${col}" stroke="${INK}" stroke-width="${f2(lw)}"/><ellipse cx="0.1" cy="0.1" rx="0.32" ry="0.26" fill="${colS}"/>`;
    else o += `<path d="M${-b.len / 2},0 L${b.len / 2},0" stroke="${INK}" stroke-width="${f2(0.5 + lw * 1.3)}" stroke-linecap="round"/><path d="M${-b.len / 2},0 L${b.len / 2},0" stroke="${col}" stroke-width="0.5" stroke-linecap="round"/>`;
    return o + `</g>`;
  };
  items.forEach((b) => { s += drawBone(b); });
  // 3) the one small buckled shoe, half buried at the left, and the two knuckle dents
  const sx = -24, sy = -prof(sx) * 0.55;
  s += `<g transform="translate(${sx} ${f2(sy)}) rotate(-14)"><path d="M-6,0.6 L6.4,0.8 Q7.2,-0.6 6,-1.6 L2.6,-2 Q1.8,-4.2 -0.6,-4.6 Q-3.4,-4.8 -5.4,-3.6 Q-6.6,-2 -6,0.6 Z" fill="${c.leather}" stroke="${INK}" stroke-width="${f2(lw)}" stroke-linejoin="round"/><path d="M-6,0.6 L6.4,0.8" stroke="${c.crack}" stroke-width="0.7"/><path d="M-1.4,-4.5 L-1.2,-1.7" stroke="${c.brass}" stroke-width="0.85" stroke-linecap="round"/><rect x="-2.1" y="-3.4" width="1.8" height="1.5" rx="0.2" fill="none" stroke="${c.brass}" stroke-width="0.32"/><path d="M-4.6,-2.8 Q-3,-4 -1.5,-3.8" stroke="${mix(c.leather, "#fff", 0.25)}" stroke-width="0.4" fill="none" stroke-linecap="round" opacity="0.7"/></g>`;
  [GRIPS.bones.knuckleL.p, GRIPS.bones.knuckleR.p].forEach((p, i) => { s += `<ellipse cx="${p[0]}" cy="${f2(-prof(p[0]) + 0.6)}" rx="2.6" ry="0.7" fill="${c.deep}" opacity="0.8"/>`; void i; });
  let out = `<g transform="${g.tf}">${s}</g>`;
  // 4) the jug pieces on top of the heap (screen space: each rests on a short tangent surface of the heap's top)
  const P0 = [g.T.x, g.T.y], pk = g.k, slots = [-26, -13, -4, 7, 15, 25, 33], pr = [200, 70, -28, 120, -150, 16, 246];
  for (let i = 0; i < Math.min(7, nP); i++) {
    const x = slots[i], sf = surface(`${id}.top${i}`, [P0[0] + (x - 4) * pk, P0[1] - prof(x - 4) * pk * 0.97], [P0[0] + (x + 4) * pk, P0[1] - prof(x + 4) * pk * 0.97]), P = PIECES[i], r = pr[i];
    const lo = lowest(P.poly.map((p) => [p[0] - P.c[0], p[1] - P.c[1]]), r), gg = restOn({ id: `${id}.p${i}`, on: sf, x: P0[0] + x * pk, base: [lo[0], lo[1] + 0.5], k: pk, state: "piece" });
    out += `<g transform="translate(${f2(gg.x)} ${f2(gg.y)}) scale(${f2(pk)}) rotate(${r}) translate(${-P.c[0]} ${-P.c[1]})">${pieceSvg(c, `${id}p${i}`, i, pk)}</g>`;
  }
  // 5) cobwebs: two corner webs and strands up to the stair underside (drawn over everything, faint)
  if (st.webs !== false) {
    const wc = mix(c.bone, M.wash ?? c.bone, 0.2), w = Math.max(0.12, 2.4 / pk); let web = "";
    const corner = (ax, ay, dir, sz, sd) => { const rays = [-10, 20, 50, 80].map((a, j) => { const an = rad((dir > 0 ? a : 180 - a) + jit(sd + j, 8)); return [ax + Math.cos(an) * sz * (0.8 + 0.4 * hash(sd + j)), ay - Math.sin(an) * sz * (0.8 + 0.4 * hash(sd + j + 9))]; });
      rays.forEach((p) => { web += `M${ax},${ay} L${f2(p[0])},${f2(p[1])} `; });
      for (let r = 1; r <= 3; r++) { const q = r / 3.4; let d = "", px0 = 0, py0 = 0; rays.forEach((p, j) => { const x = ax + (p[0] - ax) * q, y = ay + (p[1] - ay) * q + (j ? 0.7 * q : 0); d += j ? ` Q${f2((x + px0) / 2)},${f2((y + py0) / 2 + 1.2 * q)} ${f2(x)},${f2(y)}` : `M${f2(x)},${f2(y)}`; px0 = x; py0 = y; }); web += d + " "; } };
    corner(-W / 2 + 6, -prof(-W / 2 + 6) - 2, 1, 22, 31); corner(W / 2 - 8, -prof(W / 2 - 8) - 2, -1, 20, 47);
    for (let i = 0; i < 5; i++) { const x = -34 + i * 17 + jit(i + 90, 3), y = -prof(x), ex = x + jit(i + 95, 8), ey = -52 - 14 * hash(i + 99); web += `M${f2(x)},${f2(y)} Q${f2((x + ex) / 2 + 3)},${f2((y + ey) / 2)} ${f2(ex)},${f2(ey)} `; }
    out += `<g transform="${g.tf}"><path d="${web}" fill="none" stroke="${wc}" stroke-width="${f2(w)}" stroke-linecap="round" opacity="0.5"/></g>`;
  }
  return out;
}

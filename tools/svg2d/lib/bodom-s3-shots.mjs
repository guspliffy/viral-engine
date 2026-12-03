// Lake Bodom HK restyle, B9: the story-shot cameras of 4, 5, 9, 10, 13-17, 19, 20, 22, 26 + the camera FIXES for 23, 24, 27, and shotFrame(id, t, o) = the whole frame body of each
// shot under its light state (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-SETS-HK.md section 7 + 8 B9, SHOT-SPEC-P1/P2 for the acting).
// Nothing in the B1-B8 libs is edited: this module composes shore (B2) + tent (B3) + props (B4) + rooms (B7). NO LETTERING. Deterministic: seeds + t only.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
//   shotFrame(id, t, o) -> the frame body SVG of story shot id at local second t (spec seconds; o.s = real length / spec length, key times scale with it). Put S.DEPTH_DEFS in the page <defs>.
//       ids 4 5 9 10 13 14 15 16 17 19 20 22 26 (this file) and 23 24 27 (rooms libs, with the FIXED cameras below). o { s [1], sway [1; 17 = 2] }.
//   CAMS[id] = { dur, keys } (24: keysA room, keysB shore, cut): the spec's rows typed in; 23 24 27 are the director's fixes (CAMS_FIXED lists what changed). DUR[id] = spec seconds.
//   camFor(id, t, s, o) -> the camera K at second t. 24 switches at the cut (0.9 s) from keysA to keysB.
//   Set per shot (light state, what is drawn):
//     4  S1 interior DAWN: bulge at the strikes 0.3 / 1.2 s, slit from 2.35 s, 2 placeholder arm shadows, the unlit lantern swings to 14 deg and dies down 1.65-2.35 s.
//     5  S2 MORNING: tent FLAT, bike B key empty, bike A empty, placeholder bare feet on the flat tent at the flap end.
//     9  S2 GOLD: tent STANDING, bike B, Seppo placeholder with the key (pinch 0-0.5 s, into the pocket 0.5-1.1 s), the other three small at the tent.
//     10 S2 NIGHT: tent LAMPLIT (4 placeholder sitting shadows) until the lamp goes out at 1.8 s (3 frames), then dark; bikes dark beside it.
//     13 S2 DAWN: two placeholder rubber boots stepping out of the pines (the K2 kit replaces them).
//     14 S2 DAWN: bike B key IN until 0.6 s, pulled out 0.6-1.2 s by a placeholder gloved hand (in top right 0-0.5, out 1.5-2.0 s).
//     15 S1 interior DAWN: Nils's head placeholder on the pillow, the K1 shadow walking right to left over 1.4 s.
//     16 S1 interior DAWN: the K1 shadow stops and bends (pose stand -> bent at 0.8 s), tilt down to Anja's head, eyes open at 1.5 s.
//     17 S2 DAWN: tent SHAKE amp 1.3 from 0.1 s, 9 dark bird cards rise from both reed beds at 0.4 / 0.45 s, handheld x2 (o.sway default 2).
//     19 S2 DAWN: tent COLLAPSED (u 1), shoe MARKS at (1.32, 0.28), mist, no shoe anywhere.
//     20 S2 MORNING: tent FLAT (off frame), the carpenter placeholder walking toward the lens on the shore path, stops dead at x -2.2 at 1.6 s.
//     22 S2 MORNING: tent FLAT, 2 police cars (x 7-12, z -4), P1 + P2, 14 onlookers in three rows, trampled mud with chevron prints at (3, -3.6).
//     26 S2 MORNING: bikes A + B both key EMPTY, tent FLAT beyond, no people, no key.
//   PEOPLE = the ONE place the people lib is swapped in: PEOPLE.stand / head / feet / boots / glove / bird (K, Ls, pos, o) -> { z, svg } | null. Today grey placeholder cards at true scale
//       (rooms.person for the standing figure; the others built here). Replace the bodies, keep the signatures.
//   OVERRIDES for 23 / 24 / 27 live in CAMS_FIXED below (the rooms lib is untouched): 23 turned so the hospital window is in frame (f3 1000 -> 1050); 24 flash calls flashPines with skipPine [0];
//       27 pushed in until the kiosk man's head + shoulders read ~250 px.
// ASSUMPTIONS typed where staging was not in the spec are marked ASSUMPTION in the code (positions of placeholders, bulge 2 spot, walking speed of the carpenter).
import { n, lerp, clamp, mix, ink, shape, poly, pp, ell } from "./oldcel.mjs";
import { toCam, proj, P3, pth, vnorm, vsub, vadd, card } from "./oldcel3d.mjs";
import * as S from "./crime-bodom-sets3.mjs";
import * as T from "./bodom-s3-tent.mjs";
import * as P from "./bodom-s3-props.mjs";
import * as R from "./bodom-s3-rooms.mjs";
import { shoreInto, shoreGrade, groundY } from "./bodom-s3-shore.mjs";
import { dim, ink3 } from "./crime-hk-rooms.mjs";

const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos;
const sstep = (a, b, u) => { u = clamp((u - a) / (b - a)); return u * u * (3 - 2 * u); };
const unit = (a, b) => vnorm(vsub(b, a));

// ================================================================ cameras (spec section 7, typed; key times in spec seconds)
const k = (at, C, T, f3) => ({ at, C, T, f3 });
// a 2 cm push along the view: same T, C moved 0.02 m toward it
const pushed = (key, at, m = 0.02) => { const d = unit(key.C, key.T); return { ...key, at, C: vadd(key.C, d, m) }; };
const k16 = k(1.3, [-0.25, 0.42, -0.55], [-0.85, 0.18, -0.84], 1000);
// 23: the director's fix: the camera turned so the window (x -1.7, z -1.7..-0.6, y 0.9..2.5: the light source) is in frame with the head. Azimuth measured from -z toward -x.
const aim = (C, az, f3, dy = -0.1, d = 1.6) => { const a = az * PI / 180; return { C, T: [C[0] - sin(a) * d, C[1] + dy, C[2] - cos(a) * d], f3 }; };
// Fable check 2 fix 8: the face ~330 px at about (380, 900): measured with proj on the head point (hp + 0.12 m up); the window drops out of the corner.
const a23a = aim([0.75, 1.30, 0.35], 29, 1450, -0.28), a23b = aim([0.68, 1.28, 0.2], 28.5, 1500, -0.29);
// 27: pushed in: the kiosk man (flat placeholder at (0.05, 0, 0.45), 1.75 m) head + shoulders ~250 px at the end (measured, see the sheet scene's `measure`).
export const CAMS = {
  4: { dur: 3.2, keys: [k(0, [0.85, 0.75, -0.8], [-0.4, 0.85, 1.0], 900), k(3.2, [0.3, 0.72, -0.6], [-0.6, 0.9, 1.0], 950)] },
  5: { dur: 2.4, keys: [k(0, [3.2, 1.38, -0.5], [3.34, 1.0, 0.2], 1500), k(1.0, [3.3, 1.4, -0.3], [3.3, 1.0, 0.25], 1350), k(2.4, [2.1, 1.0, 1.1], [1.0, 0.12, 0.2], 1100)] },
  9: { dur: 3.0, keys: [k(0, [3.3, 1.1, 2.2], [2.5, 1.0, -0.6], 1250), k(3.0, [2.6, 1.3, 2.0], [2.0, 1.6, -4.0], 1100)] },
  10: { dur: 3.0, keys: [k(0, [-3.6, 1.5, -8.6], [0, 0.75, 0], 1500), k(3.0, [-2.8, 1.4, -7.2], [0, 0.7, 0], 1500)] },
  13: { dur: 2.5, keys: [k(0, [-1.3, 0.22, -4.6], [-1.6, 0.18, -6.2], 1400), k(2.5, [-1.15, 0.30, -3.9], [-1.55, 0.22, -5.6], 1400)] },
  14: { dur: 2.4, keys: [k(0, [3.25, 1.45, -0.6], [3.34, 1.0, 0.2], 1400), k(2.4, [3.2, 1.36, -0.48], [3.34, 1.0, 0.2], 1500)] },
  15: { dur: 1.6, keys: [k(0, [0.05, 0.48, -0.60], [-0.85, 0.40, 0.55], 1300), k(1.6, [0.15, 0.50, -0.50], [-0.85, 0.40, 0.55], 1300)] },
  16: { dur: 2.2, keys: [k(0, [0.1, 0.50, -0.70], [-0.6, 1.0, 0.9], 1000), k16, pushed(k16, 2.2)] },
  17: { dur: 2.2, sway: 2, keys: [k(0, [2.2, 1.2, -8.8], [0, 0.75, 0.3], 1600), k(2.2, [1.6, 1.3, -7.8], [0, 0.75, 0.3], 1600)] },
  19: { dur: 3.0, keys: [k(0, [2.15, 0.55, 0.90], [1.32, 0, 0.27], 1100), k(3.0, [1.85, 0.36, 0.68], [1.32, 0, 0.27], 1250)] },
  20: { dur: 2.6, keys: [k(0, [-1.6, 1.55, -2.6], [-6, 1.4, -2.9], 1400), k(2.6, [-0.4, 1.5, -2.5], [-4, 1.4, -2.9], 1500)] },
  22: { dur: 4.2, keys: [k(0, [6.2, 2.3, -7.2], [0.5, 0.5, -0.5], 1000), k(2.0, [5.4, 2.4, -6.2], [2.2, 0.3, -2.6], 1000), k(4.2, [3.8, 1.1, -4.5], [3.0, 0, -3.6], 1100)] },
  26: { dur: 2.8, keys: [k(0, [3.4, 1.38, -0.5], [3.34, 1.0, 0.2], 1500), k(2.8, [3.05, 1.38, -0.45], [3.34, 1.0, 0.2], 1500)] },
  // ---- the director's fixes (CAMS_FIXED): same shot, new keys
  23: { dur: 2.6, keys: [{ at: 0, ...a23a }, { at: 2.6, ...a23b }] },
  24: { dur: 2.8, cut: 0.9, skipPine: [0, 1], fig: [8.5, -1.1], keysA: R.CAMS[24].keysA, keysB: [{ at: 0.9, C: [6.4, 1.3, -0.5], T: [8.4, 1.25, -1.6], f3: 1200 }, { at: 2.8, C: [6.9, 1.28, -0.75], T: [8.4, 1.25, -1.6], f3: 1200 }] },   // B8 fix: pines 0 + 1 out so K5 stands clear; pushed in ~25%
  27: { dur: 2.8, keys: [k(0, [-1.4, 1.55, 4.6], [0.05, 1.45, 0.9], 1300), k(2.8, [-0.5, 1.57, 2.6], [0.05, 1.43, 0.9], 1650)] },   // B8 fix: pushed in again (end 2.6 m, f3 1650): keeper shoulders ~ 400 px wide, head + shoulders ~ 330 px tall at 2.1 s
};
export const CAMS_FIXED = { 23: "turned: window in frame (az 41 -> 46 deg off -z toward the window wall, f3 1000 -> 1050)", 24: "flash: skipPine [0] + K5 moved to (8.5, -1.1) so pine 1 (9.4, -1.9) is not behind its head", 27: "pushed in 7.4 -> 5.2 / 5.9 -> 2.9 m, f3 1300 -> 1600" };
export const DUR = { 4: 3.2, 5: 2.4, 9: 3.0, 10: 3.0, 13: 2.5, 14: 2.4, 15: 1.6, 16: 2.2, 17: 2.2, 19: 3.0, 20: 2.6, 22: 4.2, 26: 2.8, 23: 2.6, 24: 2.8, 27: 2.8 };
export const IDS = [4, 5, 9, 10, 13, 14, 15, 16, 17, 19, 20, 22, 23, 24, 26, 27];
export function camFor(id, t, s = 1, o = {}) {
  const c = CAMS[id], keys = id === 24 ? (t < c.cut * s ? c.keysA : c.keysB) : c.keys;
  return S.camKeys(keys, s, t, { sway: o.sway ?? c.sway ?? 1 });
}

// ================================================================ PEOPLE: the one place the people lib is swapped in (grey placeholder cards at true scale)
const GREY = "#8a8a92", litK = (Ls, p) => clamp(0.35 + S.lum(Ls, p, null) * 0.9, 0.3, 1);
function mk(K, Ls, pos, mpp, build, o = {}) {
  const c = card(K, pos, mpp, build, o.card || {}); if (!c) return null;
  return { z: c.z, svg: o.flat ? c.svg : dim(c.svg, litK(Ls, [pos[0], pos[1] + 0.4, pos[2]])) };
}
const P_ = (pts, col, sd) => poly(pts, col, { seed: sd, w: 5, over: 2 }), E_ = (x, y, rx, ry, col, sd) => shape(ell(x, y, rx, ry, 14), col, { seed: sd, w: 5 });
export const PEOPLE = {
  stand: (K, Ls, pos, o = {}) => R.person(K, Ls, pos, o),                                     // full figure, o.h [1.75]
  head: (K, Ls, pos, o = {}) => {                                                              // head + shoulders lying / looking at the lens (0.46 m wide), o.eyes 0..1 (open amount, 0 closed)
    const eyes = o.eyes ?? 0, col = o.col || GREY;
    return mk(K, Ls, pos, 0.001, () => P_(pp(-230, 0, -200, -70, -60, -105, 60, -105, 200, -70, 230, 0), col, 3) + E_(0, -190, 105, 135, col, 4)
      + [-42, 42].map((x, i) => (eyes > 0.05 ? E_(x, -205, 24, 22 * eyes, "#f4f0e8", 20 + i) + E_(x, -205, 10, 10 * eyes, "#2a2a32", 22 + i) : `<path d="M${x - 24},-205 q24,12 48,0" stroke="#2a2a32" stroke-width="6" fill="none" stroke-linecap="round"/>`)).join(""), o);
  },
  feet: (K, Ls, pos, o = {}) => mk(K, Ls, pos, 0.001, () => [-70, 70].map((x, i) => E_(x, -70, 52, 105, "#c4b8b0", 30 + i)).join("") + [-70, 70].map((x, i) => E_(x + (i ? 4 : -4), -165, 18, 18, "#c4b8b0", 34 + i)).join(""), o),   // bare feet, soles to the lens, 0.28 m pair + toes
  boots: (K, Ls, pos, o = {}) => mk(K, Ls, pos, 0.001, () => P_(pp(-62, 0, 62, 0, 56, -300, -56, -300), o.col || "#4a4a54", 40) + E_(0, -12, 76, 34, o.col || "#4a4a54", 41), o),   // one rubber boot to the knee-ish (0.30 m)
  glove: (K, Ls, pos, o = {}) => mk(K, Ls, pos, 0.001, () => P_(pp(-48, -520, 48, -520, 56, -60, -56, -60), "#4a4a54", 50) + E_(0, -40, 66, 78, "#5a5a64", 51), o),   // gloved hand + sleeve going up
  bird: (K, Ls, pos, o = {}) => { const w = sin(TAU * 6 * (o.t || 0) + (o.ph || 0)); return mk(K, Ls, pos, 0.001, () => `<path d="M-420,${n(-90 * w)}Q-200,${n(-200 * w - 40)} 0,-30Q200,${n(-200 * w - 40)} 420,${n(-90 * w)}Q200,${n(-60 * w + 30)} 0,40Q-200,${n(-60 * w + 30)} -420,${n(-90 * w)}Z" fill="#1c1c24"/>`, { flat: true, card: {} }); },
};

// ================================================================ the outdoor composer: shore (B2) + tent + bikes + extras, one bin
function hullTent(K, name) {
  const v = []; for (const x of [-1.1, 1.1]) for (const [y, z] of [[1.45, 0], [0.35, 1.15], [0.35, -1.15], [0, 1.15], [0, -1.15]]) v.push([x, y, z]);
  return S.castHull(K, name, v, { ground: S.LIGHT[name].mat.grass.lit });
}
function outdoor(K, t, o) {
  const name = o.light, B = S.bin(K), lamp = o.lamp ?? 0, Ls = S.lights(name, { lamp });
  let under = shoreInto(K, t, { light: name, lamp, ...(o.shore || {}) }, B);
  if (o.tent) {
    const r = T.tent(K, t, { light: name, ...o.tent }); B.add([0, 0.7, 0], r.svg, 0);
    if (S.LIGHT[name].sun && name !== "NIGHT" && (o.tent.state === "STANDING" || o.tent.state === "LAMPLIT" || o.tent.shake)) under += hullTent(K, name);
  }
  for (const b of o.bikes || []) { const r = P.bike(K, name, b.which, { t, lamp, ...b }); under += r.shadow || ""; B.put(r.z, r.svg); }
  for (const e of o.extra || []) { const r = typeof e === "function" ? e(K, Ls, B, t) : e; if (r) { if (r.svg) B.put(r.z ?? 0, r.svg); if (r.under) under += r.under; } }
  return under + B.out() + shoreGrade(K, { light: name, lamp });
}
const gp = (x, z, y = 0) => [x, groundY(x, z) + y, z];

// ================================================================ the shots
const bump = (t, t0, rise = 0.12, fall = 0.25) => (t < t0 ? 0 : t < t0 + rise ? (t - t0) / rise : Math.max(0, 1 - (t - t0 - rise) / fall));
// arm outline (a forearm + fist pushing into the wall), a placeholder of the K1 arm shadow: fig(pose, t) -> [[u, v]] metres. ASSUMPTION until killerOutline(pose) lands.
const ARM = () => [[-0.05, 0.0], [-0.04, 0.55], [-0.11, 0.62], [-0.12, 0.8], [-0.02, 0.86], [0.1, 0.8], [0.09, 0.62], [0.05, 0.55], [0.06, 0.0]];

function interior(K, t, o) { S.resetIds(); T.resetTentIds(); return T.tentInterior(K, t, { light: "DAWN", ...o }); }

function shot4(K, t) {
  const active = t < 1.65 ? sstep(0.05, 0.25, t) : 1 - sstep(1.65, 2.35, t);   // arm shadows on the wall 0.05-1.65 s, withdraw 1.65-2.35 s
  const swing = 14 * (t < 1.65 ? 1 : 1 - sstep(1.65, 2.35, t)) * sin(TAU * 1.1 * t);   // the unlit lantern swings up to 14 deg, dies down with the arms
  const b1 = bump(t, 0.3), b2 = bump(t, 1.2), bulgeP = Math.max(b1, b2), bx = b2 > b1 ? [-0.62, 0.78] : [-0.4, 0.55];   // ASSUMPTION: strike 1 at (-0.4, 0.55), strike 2 at the slit spot (-0.62, 0.78)
  const x1 = lerp(-0.2, -0.85, sstep(0.2, 0.6, t)), x2 = lerp(-0.9, -0.35, sstep(0.6, 1.1, t));   // ASSUMPTION: two arm shadows cross at 0.2 / 0.6 / 1.1 s (the x spots are mine)
  return interior(K, t, { lantern: { on: false, swing }, bulge: bulgeP > 0.01 ? { p: bulgeP, x: bx[0], z: bx[1] } : null, slit: t >= 2.35 ? t - 2.35 + 0.25 : null, slitAt: [-0.62, 0.78],
    shadow: active > 0.02 ? { fig: ARM, pose: "arm", at: [x1, 1.55], col: "#2c3466" } : null, figs: active > 0.02 ? [{ at: [x2, 1, 1.0], svg: () => armSvg(K, x2, active) }] : [] });
}
function armSvg(K, x, a) { const r = T.shadowOnCanvas(K, ARM, "arm", 0, { at: [x, 1.55], light: "DAWN", col: "#2c3466" }); return a < 0.98 ? `<g opacity="${n(a * 100) / 100}">${r.svg}</g>` : r.svg; }

function shot5(K, t) {
  const feet = (K2, Ls) => PEOPLE.feet(K2, Ls, [0.98, 0.1, 0.25], { flat: true });   // ASSUMPTION: Nils's bare feet on the flat tent at the flap end, the pair centred on the end key's target (1.0, 0.12, 0.2)
  return outdoor(K, t, { light: "MORNING", tent: { state: "FLAT" }, bikes: [{ which: "B", key: "empty" }, { which: "A", key: "empty" }], extra: [feet] });
}
function shot9(K, t) {
  const sp = gp(2.85, 0.5), pocket = [sp[0] - 0.12, sp[1] + 0.85, sp[2] + 0.06], held = [sp[0] + 0.26, sp[1] + 1.25, sp[2] + 0.3];   // ASSUMPTION: Seppo foreground at (2.85, 0.5) between the bikes (medium), key held up at his right hand then into the right pocket
  const u = sstep(0.5, 1.1, t), kp = [lerp(held[0], pocket[0], u), lerp(held[1], pocket[1], u), lerp(held[2], pocket[2], u)];
  const far = [[1.5, 0.45], [1.5, -0.35], [1.3, -1.35]];   // ASSUMPTION: Maila + Anja at the flap, Nils at the front pole (far, backs to the camera)
  const ex = [(K2, Ls) => PEOPLE.stand(K2, Ls, sp, { h: 1.75 }), ...far.map(([x, z]) => (K2, Ls) => PEOPLE.stand(K2, Ls, gp(x, z), { h: 1.72 })), (K2) => (t < 1.1 ? { z: toCam(K2, kp)[2] - 0.05, svg: P.bikeKey(K2, "GOLD", kp, { yaw: 90, pitch: -10 }).svg } : null)];
  return outdoor(K, t, { light: "GOLD", tent: { state: "STANDING" }, bikes: [{ which: "B", key: "empty" }, { which: "A", key: "empty" }], extra: ex });
}
function shot10(K, t) {
  const on = t < 1.8 ? 1 : 1 - sstep(1.8, 1.9, t), lit = on > 0.5;   // lamp out over 3 frames (0.1 s): lit canvas to the dark one
  return outdoor(K, t, { light: "NIGHT", lamp: lit ? 1 : 0, tent: { state: lit ? "LAMPLIT" : "STANDING" }, bikes: [{ which: "B", key: "in" }, { which: "A", key: "in" }] });
}
function shot13(K, t) {
  const step = (t0, x0, z0) => { const u = clamp((t - t0) / 1.15); return [x0 - 0.18 * sstep(0, 1, u), z0 + 0.5 * sstep(0, 1, u)]; };   // ASSUMPTION: two boots walking out of the pines toward the camera + left; stand-in for the K2 kit walk
  const a = step(0.1, -1.35, -6.05), b = step(1.25, -1.6, -5.75), ex = [[a, 0.1], [b, 1.25]].map(([[x, z], t0]) => (K2, Ls) => PEOPLE.boots(K2, Ls, gp(x, z), { col: "#3a3a44" }));
  return outdoor(K, t, { light: "DAWN", bikes: [], extra: ex });
}
function shot14(K, t) {
  const pts = P.bikePoints("B"), out = t >= 0.6, u = clamp((t - 0.6) / 0.6), up = out ? P.keyPull(pts, u) : pts.keyBow;
  const away = sstep(1.5, 2.0, t), come = 1 - sstep(0, 0.5, t), off = [0.28 * Math.max(come, away), 0.34 * Math.max(come, away), 0];   // the hand enters top right 0-0.5, leaves the same way 1.5-2.0
  const hold = out ? vadd(up, [0, 0, 0], 0) : pts.keyBow, hand = vadd(hold, off);
  const ex = [(K2, Ls) => (out ? { z: toCam(K2, up)[2] - 0.02, svg: P.bikeKey(K2, "DAWN", vadd(up, off), { yaw: 90, pitch: -20 }).svg } : null), (K2, Ls) => PEOPLE.glove(K2, Ls, vadd(hand, [0, 0.03, 0.02]), {})];
  return outdoor(K, t, { light: "DAWN", bikes: [{ which: "B", key: out ? "out" : "in" }], extra: ex });
}
function shot15(K, t) {
  const x = lerp(0.9, -1.0, clamp(t / 1.4));   // ASSUMPTION: the K1 shadow walks the whole ridge from +x to -x (right to left on this camera) in 1.4 s
  S.resetIds(); T.resetTentIds();
  const head = (K2, Ls) => PEOPLE.head(K2, Ls, [-0.93, 0.07, 0.28], { eyes: 0 });   // Nils on his lane (z 0.28), head on the pillow
  return T.tentInterior(K, t, { light: "DAWN", lantern: { on: false }, shadow: { pose: "walk", at: [x, 1.55] }, figs: [{ at: [-0.93, 0.1, 0.28], svg: () => { const r = head(K, S.lights("DAWN")); return r ? r.svg : ""; } }] });
}
function shot16(K, t) {
  const pose = t < 0.8 ? "stand" : "bent";   // ASSUMPTION: the arm rises 0.8-1.9: only the 2 poses exist (stand -> bent), the people lib's killerOutline(pose, t) eases it
  S.resetIds(); T.resetTentIds();
  const open = sstep(1.0, 1.5, t);
  return T.tentInterior(K, t, { light: "DAWN", lantern: { on: false }, shadow: { pose, at: [-0.6, 1.55] }, figs: [{ at: [-0.93, 0.1, -0.84], svg: () => { const r = PEOPLE.head(K, S.lights("DAWN"), [-0.93, 0.07, -0.84], { eyes: open }); return r ? r.svg : ""; } }] });
}
function shot17(K, t) {
  const birds = (K2, Ls) => { let svg = "", zz = 0; for (let i = 0; i < 9; i++) { const left = i < 5, t0 = left ? 0.4 : 0.45, bx = left ? -6 : 7.5, dt = Math.max(0, t - t0), j = (i * 37 % 11) / 11 - 0.5;
      if (t < t0) continue; const p = [(left ? -5.6 : 7.5) + (left ? -1 : 1) * 0.4 * dt + 3 * j, 0.4 + 3.5 * dt + 1.2 * dt * dt, 5 + j * 2], r = PEOPLE.bird(K2, Ls, p, { t, ph: i }); if (r) { svg += r.svg; zz = Math.max(zz, r.z); } }
    return { z: 30, svg }; };
  return outdoor(K, t, { light: "DAWN", tent: { state: "STANDING", amp: t >= 0.1 ? 1.3 : 0 }, bikes: [{ which: "B", key: "in" }, { which: "A", key: "in" }], extra: [birds] });
}
function shot19(K, t) {
  const marks = (K2) => { const r = P.shoePair(K2, "DAWN", "MARKS", { x: 1.32, z: 0.28, t }); return { z: toCam(K2, [1.32, 0, 0.28])[2], svg: r.svg, under: r.shadow }; };
  return outdoor(K, t, { light: "DAWN", tent: { u: 1 }, bikes: [], extra: [marks] });
}
function shot20(K, t) {
  const sp = 0.9, x = t < 1.6 ? -2.2 - sp * (1.6 - t) : -2.2;   // ASSUMPTION: 0.9 m/s toward the lens (x increasing), the stop dead at x -2.2 at 1.6 s
  return outdoor(K, t, { light: "MORNING", bikes: [], extra: [(K2, Ls) => PEOPLE.stand(K2, Ls, gp(x, -2.8), { h: 1.75 })] });
}
function shot22(K, t) {
  const rows = [[-5.0, 0.0, 5], [-3.7, 0.3, 5], [-2.4, 0.6, 4]], people = [];   // ASSUMPTION: 14 onlookers in three depth rows round the flat tent, drifting +x at walking pace
  rows.forEach(([z, off, cnt], r) => { for (let i = 0; i < cnt; i++) { const h = 1.55 + 0.35 * ((r * 7 + i * 5) % 6) / 5, x = 1.8 + off + i * 1.1 + 0.25 * t * (r % 2 ? -1 : 1); people.push([x, z + 0.3 * ((i * 3) % 4) / 3, h]); } });
  const ex = [...people.filter(([x, z]) => Math.hypot(x - 3, z + 3.6) > 1.5).map(([x, z, h]) => (K2, Ls) => PEOPLE.stand(K2, Ls, gp(x, z), { h })), (K2, Ls) => PEOPLE.stand(K2, Ls, gp(3.1, -6.0), { h: 1.82 }), (K2, Ls) => PEOPLE.stand(K2, Ls, gp(4.0, -5.2), { h: 1.78 })];   // + P1, P2 foreground left
  const cars = (K2, Ls) => { let svg = ""; for (const [x, i] of [[8.0, 0], [11.0, 1]]) { const sd = 700 + i * 20, y0 = groundY(x, -4);
      svg += S.boxL(K2, Ls, [x - 2.0, y0 + 0.25, -4 - 0.9], [x + 2.0, y0 + 0.85, -4 + 0.9], "#1e2028", sd, { w: 3 }) + S.boxL(K2, Ls, [x - 1.0, y0 + 0.85, -4 - 0.8], [x + 0.9, y0 + 1.3, -4 + 0.8], "#f2f0ea", sd + 1, { w: 3 }) + S.boxL(K2, Ls, [x - 0.1, y0 + 1.3, -4 - 0.25], [x + 0.2, y0 + 1.38, -4 + 0.25], "#3a4a7a", sd + 2, { w: 2 }); }
    return { z: toCam(K2, [9.5, 0.6, -4])[2], svg }; };
  const mud = (K2, Ls) => { const poly3 = [[1.0, 0.004, -5.0], [5.2, 0.004, -5.0], [5.2, 0.004, -2.6], [1.0, 0.004, -2.6]], q = P3(K2, poly3); let svg = q ? `<path d="${pth(q)}Z" fill="#6a4a30"/>` : "";   // trampled mud + overlapping chevron sole prints
    for (let i = 0; i < 46; i++) { const x = 1.2 + 3.9 * ((i * 53 % 47) / 47), z = -4.9 + 2.2 * ((i * 29 % 31) / 31), a = (i * 71 % 13) / 13 * PI, c = Math.cos(a), s = Math.sin(a), pl = (u, v) => [x + c * u - s * v, 0.006, z + s * u + c * v], chev = P3(K2, [pl(-0.05, -0.12), pl(0, -0.04), pl(0.05, -0.12), pl(0.05, -0.08), pl(0, 0.0), pl(-0.05, -0.08)]); if (chev) svg += `<path d="${pth(chev)}Z" fill="#3a2818" opacity="0.8"/>`; }
    return { z: 1e3, svg: "", under: svg }; };
  return outdoor(K, t, { light: "MORNING", tent: { state: "FLAT" }, bikes: [], extra: [mud, cars, ...ex] });
}
function shot26(K, t) { return outdoor(K, t, { light: "MORNING", tent: { state: "FLAT" }, bikes: [{ which: "B", key: "empty" }, { which: "A", key: "empty" }] }); }

export function shotFrame(id, t, o = {}) {
  const s = o.s ?? 1, K = camFor(id, t, s, o); S.resetIds(); T.resetTentIds();
  const tt = s === 1 ? t : t / s;   // acting is typed in spec seconds
  switch (id) {
    case 4: return shot4(K, tt); case 5: return shot5(K, tt); case 9: return shot9(K, tt); case 10: return shot10(K, tt); case 13: return shot13(K, tt); case 14: return shot14(K, tt);
    case 15: return shot15(K, tt); case 16: return shot16(K, tt); case 17: return shot17(K, tt); case 19: return shot19(K, tt); case 20: return shot20(K, tt); case 22: return shot22(K, tt); case 26: return shot26(K, tt);
    case 23: return R.hospital(K, t, o);
    case 24: return t < CAMS[24].cut * s ? R.hospital(K, t, o) : R.flashPines(K, t, { red0: 1.1 * s, skipPine: CAMS[24].skipPine, fig: CAMS[24].fig, ...o });
    case 27: return R.kiosk(K, t, { u: clamp((t - 2.2 * s) / 0.4), ...o });
  }
  throw new Error("shotFrame " + id);
}
void mix; void ink; void ink3; void proj; void lerp;

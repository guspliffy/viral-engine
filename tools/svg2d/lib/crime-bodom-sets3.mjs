// Lake Bodom true-crime short, Hinterkaifeck restyle: SOLID LIT 3D SETS, kit part B1 (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-SETS-HK.md).
// Flat hand-inked cel people (cards) stand in pinhole-3D volumes, cel-toned in 5 flat bands by their lights (crime-hk-rooms light/tone/litPlane),
// hard-edged light pools, hard cast shadows, stepped haze, mist depth planes, mirrored water, lens passers. NO LETTERING. Deterministic: seeds + t only.
// This file is B1 only: the kit. The sets (tent, shore, tentInterior, forestTrack, fiveFloor, hospital, kiosk, darkLake, lab, doorway, court), the
// props (propView, blade, lantern, shadowOnCanvas, binoMask) are added by B2..B8 into THIS file under the export names of the old crime-bodom-sets.mjs
// (frozen; copy from it, never edit or import it).
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
// Every set is  fn(K, t, o) -> SVG  for K = mkCam(C, T, f3)  (metres, y up; looking +z puts +x on screen RIGHT). Put DEPTH_DEFS (oldcel.mjs) in the page <defs>
// (the blur filters dof2/dof4/dof8/dof14 the passers and far shore use). Call resetIds() once per frame.
// CAMERA   K = camKeys(keys, s, t, o)   keys [{at, C, T, f3 [1500], ease "soft"|"push"|"smooth" [soft]}] (the ease belongs to the segment that STARTS at that key).
//          s = shot scale: every key time is multiplied by s (real shot length / spec length; 1 = spec seconds). C lerps, the view direction SLERPS the keys' unit
//          (T - C), the distance |T - C| and f3 lerp (a big turn never flips). Hand sway on every shot: C += (0.012 sin 1.3t, 0.008 sin(1.7t+1), 0) * o.sway [1]
//          (17 = 2). soft = 0.85 smoothstep + 0.15 u (never stops; past the last key the camera drifts on at the end speed), push = 0.7 u + 0.3 smoothstep.
// LIGHT    LIGHT.<GOLD|NIGHT|DAWN|MORNING|HOSPITAL|DUSK|LAB|STAIR|COURT> (NIGHT_BLUE = alias of NIGHT). One record per state:
//            hot, dark (tone colours; warm plum or cold indigo, never shade() violet), amb [0.04], amt (nightGrade strength), haze (colour | null indoors), sky {top, hor,
//            rose, band}, sun {dir (the way the light travels), k, disc, r, halo}, lamps [{id, pos, R, k, hot, dark, gr, glow}], water {col, glit, rip, sheen, mirror},
//            mat (the outdoor ladder: grass, path, pine, bark, birch, canvas, reeds each {lit, shade}), mist {col, low, mid, far}, shadow {col, op}, mean [lo, hi] %.
//          Ls = lights(name, o)  -> the HK light array for tone/faceL/boxL/litPlane/mesh3 (o.lamp [1] scales every lamp, 0 = out; o.door [false] the COURT door light).
//          Ls[0] carries hot/dark/amb (kit rule: band() reads only Ls[0]): the lamp when one burns, else the sun / sky light. The sun is a far light at -dir * 2000, R 1e5.
//          grade(K, name, o) -> nightGrade(gradeLights(K, Ls) + o.holes [{x, y, r, k}] (screen px, e.g. the DAWN hot spot), LIGHT.<name>.amt).
// SKY      sky(K, name, t) 8 flat bands zenith -> horizon + rose line / apricot / dusk band + the sun disc (GOLD with 3 hard halo rings). skyAt(K, name, y) = its colour at screen y.
// HAZE     hazeAmt(d) = 0 (< 12 m) | 0.15 (< 30) | 0.30 (< 70) | 0.45; hazeCol(name, col, d) mixes toward LIGHT.<name>.haze; SKY_HAZE 0.55. hazeGround(K, name, o) = the
//          stepped overlay on a ground/water plane (flat quads at 12 / 30 / 70 m).
// MIST     mist(K, name, t, planes, B) planes [{z, y0, y1, x0 [-40], x1 [40], kind "low"|"mid"|"far", speed [0.06 m/s], seed}] -> B.put(depth, svg) (drawn in the bin, far to near).
//          Each plane = a hand-cut band, edge layer + core layer (0.30 / 0.55 flat opacities of the state's mist), top edge wobbles 0.15 Hz, drifts +x. MORNING: kind "far" only.
// WATER    water(K, name, t, o) o {x0 -60, x1 60, z0 4, z1 110, y -0.25, toWater 0.25, refl [world point of the light] (default: the sun), mirror (svg of the geometry built with
//          mirrorY(p) = [x, -0.5 - y, z]), farBlur [false]} -> the sky mirrored (flat strips), mirror strips 35 % cut 6-9 px offset +-2 px, sheen under the light, glitter dashes, ripple dashes (+x 0.05 m/s).
// SHADOW   castHull(K, name, verts, o) hard flat cast shadow of a volume on y = o.y [0]: o.from = lamp point (default: the state's sun dir, o.dir), clip 25 m, fill from
//          LIGHT.<name>.shadow or mix(ground, dark, 0.45). o.ground = the ground colour under it.
// SOLIDS   cylinder(K, Ls, base, r, h, col, seed, o) lit round post (facets + 2 inked silhouettes + cap); boxL / faceL / litPlane / mesh3 / ink3 re-exported from the HK kit.
// PASSERS  passer(K, name, t, o) o {kind "pole"|"rope"|"reeds"|"trunk"|"handlebar"|"frame", t0, dur [0.55, max 0.6], dir [+1 left to right], d [0.6 m from the lens], zone "low" (y 640-1920) | "top" (y 0-200)}
//          a lens-near object crossing the whole frame in dur seconds, dof8, clipped OUT of the caption band y 200-640. Director places it never over a face or hero prop.
//          farBlur(svg) = dof2 (far shore past 60 m while the subject is < 5 m away); dof(svg, b) = dof b.
// BIN      bin(K) -> { add(point, svg, bias), put(depthKey, svg), out() } drawn far to near; everything after the sky goes in it.
// Moves (all functions of t): mist drift, mist top wobble 0.15 Hz, ripples +x 0.05 m/s, glitter pulses <= 0.8 Hz (small dashes: flash safe).
import { PAL, n, ns, lerp, clamp, mix, rng, pp, ell, ink, shape, poly, glint, DEPTH_DEFS } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross } from "./oldcel3d.mjs";
import { light, lum, band, tone, TH, gradeLights, ink3, faceL, boxL, litPlane, mesh3, beam3, ROOMD } from "./crime-hk-rooms.mjs";
import { nightGrade, HK } from "./crime-hk.mjs";
export { mkCam, toCam, proj, DEPTH_DEFS, light, lum, band, tone, TH, gradeLights, ink3, faceL, boxL, litPlane, mesh3, beam3, nightGrade, HK };
const PI = Math.PI, sin = Math.sin, cos = Math.cos, TAU = 2 * PI, V = (x, y, z) => vnorm([x, y, z]);

let WID = 0; const uid = (p) => `b3${p}${WID++}`; export const resetIds = () => { WID = 0; };

// ================================================================ easings + camera
export const soft = (u) => { u = clamp(u); return 0.85 * u * u * (3 - 2 * u) + 0.15 * u; };
export const push = (u) => { u = clamp(u); return 0.7 * u + 0.3 * u * u * (3 - 2 * u); };
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const EASE = { soft, push, smooth }, EASE_END = { soft: 0.15, push: 0.7, smooth: 0 };
const easeX = (name, u) => { const f = EASE[name] || soft; return u <= 0 ? 0 : u <= 1 ? f(u) : 1 + (u - 1) * (EASE_END[name] ?? 0.15); };   // past the last key: drift on at the end speed
function slerp(a, b, u) {
  const d = clamp(vdot(a, b), -1, 1), th = Math.acos(d);
  if (th < 1e-4) return vnorm(a.map((v, i) => v + (b[i] - v) * u));
  if (PI - th < 1e-3) { let p = vcross(a, [0, 1, 0]); if (Math.hypot(...p) < 1e-3) p = vcross(a, [1, 0, 0]); p = vnorm(p); return a.map((v, i) => v * cos(u * PI) + p[i] * sin(u * PI)); }
  const sa = sin((1 - u) * th) / sin(th), sb = sin(u * th) / sin(th); return a.map((v, i) => v * sa + b[i] * sb);
}
export function camKeys(keys, s, t, o = {}) {
  const k = keys.map((q) => ({ ease: "soft", f3: 1500, ...q, at: q.at * (s ?? 1) })), sw = o.sway ?? 1;
  let i = 0; while (i < k.length - 2 && t >= k[i + 1].at) i++;
  const a = k[i], b = k.length > 1 ? k[i + 1] : a;
  const u = b === a ? 0 : (t - a.at) / (b.at - a.at), e = easeX(a.ease, u);
  const da = vnorm(vsub(a.T, a.C)), db = vnorm(vsub(b.T, b.C)), dist = lerp(Math.hypot(...vsub(a.T, a.C)), Math.hypot(...vsub(b.T, b.C)), e);
  const C = a.C.map((v, j) => lerp(v, b.C[j], e)), dir = b === a ? da : slerp(da, db, e), f3 = lerp(a.f3, b.f3, e);
  C[0] += sw * 0.012 * sin(1.3 * t); C[1] += sw * 0.008 * sin(1.7 * t + 1);
  return mkCam(C, vadd(C, dir, dist), f3);
}

// ================================================================ light states
// lamp data: pos in the set's metres. sun.dir = the way the light travels (DESIGN-SETS-HK section 2). amt = nightGrade strength.
const LAD = (lit, shade) => ({ lit, shade });
const mkState = (name, o) => ({ name, amb: 0.04, lamps: [], sun: null, sky: null, haze: null, water: null, mist: null, shadow: null, mat: null, sunFirst: false, ...o });
export const LIGHT = {
  GOLD: mkState("GOLD", { warm: true, hot: "#ffd890", dark: "#4a3040", amt: 0, haze: "#f0c890", mean: [45, 60], sunFirst: true,
    sun: { dir: V(0.55, -0.14, -0.82), k: 1, disc: "#fff0c0", r: 62, halo: true },
    sky: { top: "#8fb0d8", hor: "#f4c27a", rose: "#e8a08a" },
    water: { col: "#d9a060", glit: "#fff2c0", rip: "#9a6a48", sheen: "#fff2c0" }, mist: { col: "#f8d8a8", low: 0.30, mid: 0.30 }, shadow: { col: "#5a4060", op: 0.45 },
    mat: { grass: LAD("#a0a848", "#4e6040"), path: LAD("#b08a5a", "#6a5040"), pine: LAD("#4e6a3a", "#2c3e34"), bark: LAD("#7a6050", "#d8783e"), birch: LAD("#f6ead2", "#a89cb0"), canvas: LAD("#f4e2b4", "#b49c84"), reeds: LAD("#e0b870", "#8aa040") } }),
  NIGHT: mkState("NIGHT", { warm: true, hot: "#ffcf7a", dark: "#2a2438", amt: 0.55, haze: "#3a4a70", mean: [22, 32],
    lamps: [{ id: "lantern", pos: [0, 1.25, 0], R: 1.4, k: 1.2, hot: "#ffcf7a", dark: "#2a2438", gr: 520 }],
    sun: { dir: V(0, -0.15, -1), k: 0.35, hot: "#a8b8e8", dark: "#2a2438", sky: true },
    sky: { top: "#1b2440", hor: "#6a7cb0", rose: "#c88a8a" },
    water: { col: "#2b3a58", glit: "#6a80b8", rip: "#1e2a44", sheen: "#6a80b8", mirror: "#6a80b8" }, mist: { col: "#6a7aa8", low: 0.40, mid: 0.40 },
    mat: { grass: LAD("#2a3a48", "#1c2838"), path: LAD("#3a3a50", "#3a3a50"), pine: LAD("#16202e", "#16202e"), bark: LAD("#2a3048", "#2a3048"), birch: LAD("#8a94b8", "#4a5480"), canvas: LAD("#f8c470", "#4a5888"), reeds: LAD("#4a5070", "#4a5070") } }),
  DAWN: mkState("DAWN", { warm: false, hot: "#f6ecd8", dark: "#2a3050", amt: 0.30, haze: "#b8c8dc", mean: [28, 40], sunFirst: true,
    sun: { dir: V(-0.45, -0.09, -0.89), k: 1, disc: "#f4f2ea", r: 48, halo: false },
    sky: { top: "#6a80b8", hor: "#c8d4e4", band: { col: "#f0b890", h: 0.04, sunSide: true } },
    water: { col: "#5a70a0", glit: "#b8d0e8", rip: "#3e5080", sheen: "#b8d0e8" }, mist: { col: "#d0dcec", low: 0.55, mid: 0.35 }, shadow: { col: "#2a3050", op: 0.40 },
    mat: { grass: LAD("#3e6058", "#2a4048"), path: LAD("#6a6470", "#4a4658"), pine: LAD("#26384a", "#1b2838"), bark: LAD("#4e4a58", "#9a6a58"), birch: LAD("#dfe4ee", "#8c98b8"), canvas: LAD("#ece8e0", "#8e9ec0"), reeds: LAD("#a89a90", "#4e7060"), dew: "#e8f4ff" } }),
  MORNING: mkState("MORNING", { warm: false, hot: "#fff8e8", dark: "#5a6070", amt: 0.05, haze: "#d8e0e8", mean: [50, 65], sunFirst: true,
    sun: { dir: V(-0.35, -0.64, 0.68), k: 0.7, disc: "#fffaf0", r: 0, halo: false },
    sky: { top: "#a8c0dc", hor: "#dfe8f0" },
    water: { col: "#7890b0", glit: "#e8eef4", rip: "#5a7090", sheen: "#e8eef4" }, mist: { col: "#eef2f4", low: 0, mid: 0.30, farOnly: true }, shadow: { col: "#6a7090", op: 0.30 },
    mat: { grass: LAD("#7a9a50", "#4e6a48"), path: LAD("#9a7e5e", "#6e5a48"), pine: LAD("#3a5440", "#2a3e34"), bark: LAD("#6a5a50", "#c0683a"), birch: LAD("#f4f2ec", "#b0b4c4"), canvas: LAD("#ece2c8", "#b0a890"), reeds: LAD("#c8a870", "#6aa040") } }),
  HOSPITAL: mkState("HOSPITAL", { warm: false, hot: "#f4fbff", dark: "#6a7a88", amt: 0.08, mean: [50, 62], pane: "#e4ecf0",
    lamps: [{ id: "window", pos: [-1.9, 1.8, -1.1], R: 3.2, k: 1.1, hot: "#f4fbff", dark: "#6a7a88" }] }),
  DUSK: mkState("DUSK", { warm: true, hot: "#ffc468", dark: "#2a2040", amt: 0.50, haze: "#3a4070", mean: [24, 35],
    lamps: [{ id: "bulb", pos: [0, 1.95, 0.2], R: 1.6, k: 1.3, hot: "#ffc468", dark: "#2a2040", gr: 600 }],
    sun: { dir: V(0, -0.12, 1), k: 0.35, hot: "#e89050", dark: "#2a2040", sky: true },
    sky: { top: "#2a3470", hor: "#e89050", reach: 0.3, band: { col: "#e89050", h: 0.06 } } }),
  LAB: mkState("LAB", { warm: true, hot: "#fff0c8", dark: "#3a3848", amt: 0.12, mean: [40, 55],
    lamps: [{ id: "head", pos: [-0.15, 1.45, 0.12], R: 0.9, k: 1.4, hot: "#fff0c8", dark: "#3a3848" }, { id: "tubes", pos: [0, 2.8, 1.2], R: 4, k: 0.4, hot: "#dce8f4", dark: "#3a3848", glow: 0 }] }),
  STAIR: mkState("STAIR", { warm: true, hot: "#ffc878", dark: "#3a3040", amt: 0.15, mean: [40, 55],
    lamps: [{ id: "pendant", pos: [0.25, 2.1, -1.6], R: 1.8, k: 1.0, hot: "#ffc878", dark: "#3a3040" }, { id: "window", pos: [-1.4, 1.8, 1.3], R: 2.6, k: 0.8, hot: "#eef6ff", dark: "#3a3040" }] }),
  COURT: mkState("COURT", { warm: false, hot: "#fff8ec", dark: "#5a5a6a", amt: 0.05, mean: [50, 62],
    lamps: [{ id: "windows", pos: [-4.6, 2.4, 0], R: 6, k: 0.9, hot: "#fff8ec", dark: "#5a5a6a" }, { id: "door", pos: [2.65, 1.2, 6.4], R: 3, k: 1.2, hot: "#fff8ec", dark: "#5a5a6a", door: true }] }),
};
LIGHT.NIGHT_BLUE = LIGHT.NIGHT;
for (const S of Object.values(LIGHT)) S.glow = S.lamps[0]?.hot || S.hot;   // old field: the colour of a lamp's glow
export const STATES = ["GOLD", "NIGHT", "DAWN", "MORNING", "HOSPITAL", "DUSK", "LAB", "STAIR", "COURT"];
// the old name SUN: SUN.dir = the way the light travels at DAWN; SUN.<STATE> = the same for every state that has a sun / sky band
export const SUN = { dir: LIGHT.DAWN.sun.dir };
for (const nm of ["GOLD", "NIGHT", "DAWN", "MORNING", "DUSK"]) SUN[nm] = LIGHT[nm].sun.dir;
SUN.NIGHT_BLUE = SUN.NIGHT;

// the HK light array for a state. Ls[0] = the lamp when one burns (o.lamp 0 = out), else the sun / sky light.
export function lights(name, o = {}) {
  const S = LIGHT[name], on = o.lamp ?? 1, Ls = [];
  for (const L of S.lamps) { if (L.door && !o.door) continue; const k = L.k * on; if (k <= 0.001) continue; Ls.push(light(L.pos, { R: L.R, k, amb: S.amb, hot: L.hot, dark: L.dark || S.dark, gr: L.gr, ...(L.glow === 0 ? { glow: 0 } : {}) })); }
  if (S.sun) { const sl = light(vadd([0, 0, 0], S.sun.dir, -2000), { R: 1e5, k: S.sun.k, amb: S.amb, hot: S.sun.hot || S.hot, dark: S.sun.dark || S.dark, glow: 0 }); if (S.sunFirst) Ls.unshift(sl); else Ls.push(sl); }
  return Ls;
}
export function grade(K, name, o = {}) {
  const S = LIGHT[name], amt = o.amt ?? S.amt; if (amt <= 0) return "";
  return nightGrade(gradeLights(K, o.Ls || lights(name, o)).concat(o.holes || []), amt);
}

// ================================================================ depth bin (copied from crime-hk-rooms: everything after the sky goes in it)
export function bin(K) {
  const it = [];
  return { add(p, svg, bias = 0) { if (svg) it.push([toCam(K, p)[2] + bias, svg]); }, put(key, svg) { if (svg) it.push([key, svg]); }, out() { return it.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); } };
}

// ================================================================ haze in steps
export const hazeAmt = (d) => (d < 12 ? 0 : d < 30 ? 0.15 : d < 70 ? 0.30 : 0.45);
export const SKY_HAZE = 0.55;
export const hazeCol = (name, col, d) => { const h = LIGHT[name].haze; return h ? mix(col, h, hazeAmt(d)) : col; };
// flat stepped overlay on a ground or water plane y, x0..x1, from the camera's z (looking +z): quads at 12 / 30 / 70 m
export function hazeGround(K, name, o = {}) {
  const S = LIGHT[name]; if (!S.haze) return "";
  const { x0 = -60, x1 = 60, y = 0, zEnd = 110 } = o, zc = K.C[2], bounds = [[12, 30, 0.15], [30, 70, 0.15], [70, zEnd - zc, 0.15]];   // each step adds its share: 15, 30, 45 % cumulative
  let s = ""; for (const [a, b, op] of bounds) { if (b <= a) continue; const q = P3(K, [[x0, y, zc + a], [x1, y, zc + a], [x1, y, zc + b], [x0, y, zc + b]]); if (q) s += `<path d="${pth(q)}Z" fill="${S.haze}" opacity="${op}"/>`; }
  return s;
}

// ================================================================ sky
const horizonY = (K) => { const f = [K.f[0], 0, K.f[2]], m = Math.hypot(f[0], f[2]); if (m < 0.2) return K.f[1] > 0 ? 1e4 : -1e4; const q = toCam(K, [K.C[0] + f[0] / m * 800, K.C[1], K.C[2] + f[2] / m * 800]); return q[2] < 0.25 ? 960 : scrK(K, q)[1]; };
const SPAN = 1100, NB = 8;
export const sunPoint = (K, name) => { const S = LIGHT[name]; if (!S.sun) return null; return proj(K, vadd(K.C, S.sun.dir, -1000)); };
export function skyAt(K, name, y) {
  const S = LIGHT[name], sk = S.sky; if (!sk) return S.dark;
  const hy = clamp(horizonY(K), -300, 3200), u = clamp((y - (hy - SPAN)) / SPAN), reach = sk.reach ?? 1;
  if (sk.band && !sk.band.sunSide && u > 1 - sk.band.h) return sk.band.col;
  const i = Math.min(NB - 1, Math.floor(u * NB)); return mix(sk.top, sk.hor, (i + 0.5) / NB * reach);
}
export function sky(K, name, t = 0) {
  const S = LIGHT[name], sk = S.sky; if (!sk) return "";
  const hy = clamp(horizonY(K), -300, 3200), y0 = hy - SPAN, reach = sk.reach ?? 1; let s = "";
  for (let i = 0; i < NB; i++) { const ya = i === 0 ? Math.min(-20, y0) : y0 + SPAN * i / NB, yb = y0 + SPAN * (i + 1) / NB + 1; s += `<rect x="-10" y="${n(ya)}" width="1100" height="${n(yb - ya)}" fill="${mix(sk.top, sk.hor, (i + 0.5) / NB * reach)}"/>`; }
  s += `<rect x="-10" y="${n(hy - 1)}" width="1100" height="3" fill="${sk.hor}"/>`;
  const sp = sunPoint(K, name);
  if (sk.rose) s += `<rect x="-10" y="${n(hy - SPAN * 0.015)}" width="1100" height="${n(SPAN * 0.015 + 1)}" fill="${sk.rose}"/>`;
  if (sk.band) { const bh = SPAN * sk.band.h; if (sk.band.sunSide) { if (sp) s += `<path d="${pth(pp(sp[0] - 520, hy, sp[0] - 440, hy - bh, sp[0] + 440, hy - bh, sp[0] + 520, hy))}Z" fill="${sk.band.col}"/>`; } else s += `<rect x="-10" y="${n(hy - bh)}" width="1100" height="${n(bh + 1)}" fill="${sk.band.col}"/>`; }
  const sn = S.sun;
  if (sn && sn.r && sp && sp[1] < hy + 20 && sp[0] > -400 && sp[0] < 1480) {
    if (sn.halo) for (const [k, m] of [[5, 0.12], [3.2, 0.2], [1.9, 0.32]]) s += `<circle cx="${n(sp[0])}" cy="${n(sp[1])}" r="${n(sn.r * k)}" fill="${mix(skyAt(K, name, sp[1]), sn.disc, m)}"/>`;
    s += `<circle cx="${n(sp[0])}" cy="${n(sp[1])}" r="${n(sn.r)}" fill="${sn.disc}"/>`;
  }
  return s;
}

// ================================================================ cast shadows (hard, flat)
const hull2 = (pts) => {   // convex hull of [x, z] points (monotone chain)
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
// shadow of a volume (its vertices) on the plane y = o.y: along o.dir (the way the sun travels; default the state's), or from the lamp point o.from. Clip 25 m.
export function castHull(K, name, verts, o = {}) {
  const S = LIGHT[name], y = o.y ?? 0, dir = o.dir || S.sun?.dir, pts = [];
  for (const v of verts) {
    let h;
    if (o.from) { const L = o.from, dy = L[1] - v[1]; if (dy < 0.02) continue; const s = (L[1] - y) / dy; h = [L[0] + (v[0] - L[0]) * s, L[2] + (v[2] - L[2]) * s]; }
    else { if (!dir || dir[1] > -0.01) continue; const s = (v[1] - y) / -dir[1]; h = [v[0] + dir[0] * s, v[2] + dir[2] * s]; }
    const dx = h[0] - v[0], dz = h[1] - v[2], m = Math.hypot(dx, dz); if (m > 25) { h = [v[0] + dx / m * 25, v[2] + dz / m * 25]; }
    pts.push(h);
  }
  if (pts.length < 3) return "";
  const H = hull2(pts), q = P3(K, H.map(([x, z]) => [x, y + 0.004, z])); if (!q) return "";
  const sh = S.shadow, col = o.col || (sh ? sh.col : mix(o.ground || "#6a6a70", S.dark, 0.45)), op = o.op ?? (sh ? sh.op : 1);
  return `<path d="${pth(q)}Z" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}

// ================================================================ solids
// a lit round post: facets filled flat (no inked seams), the two silhouette edges inked, an inked cap. base = bottom centre.
export function cylinder(K, Ls, base, r, h, col, seed, o = {}) {
  const N = o.facets ?? 16, ring = (y) => Array.from({ length: N }, (_, i) => [base[0] + cos(i / N * TAU) * r, base[1] + y, base[2] + sin(i / N * TAU) * r]);
  const b = ring(0), t = ring(h), vis = []; let s = "";
  const fac = [];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, am = (i + 0.5) / N * TAU, nr = [cos(am), 0, sin(am)], P = [b[i], b[j], t[j], t[i]], c = cen(P);
    vis[i] = vdot(nr, vsub(K.C, c)) > 0; if (!vis[i]) continue;
    const q = P3(K, P); if (!q) continue; const col2 = tone(Ls, col, P, nr);
    fac.push([toCam(K, c)[2], `<path d="${pth(q)}Z" fill="${col2}" stroke="${col2}" stroke-width="1.3" stroke-linejoin="round"/>`]);
  }
  s += fac.sort((a, c) => c[0] - a[0]).map((x) => x[1]).join("");
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (vis[i] !== vis[j]) s += ink3(K, [b[j], t[j]], { w: 3, seed: seed + i }); }
  const topP = t, nrT = [0, 1, 0]; if (K.C[1] > base[1] + h) { s += faceL(K, Ls, topP, nrT, col, seed + 40, { w: 2.6 }); }
  else { s += ink3(K, t.concat([t[0]]), { w: 2.6, seed: seed + 41 }); }
  if (o.baseInk !== false) s += ink3(K, b.filter((_, i) => vis[i] || vis[(i + N - 1) % N]), { w: 2.6, seed: seed + 42 });
  return s;
}

// ================================================================ mist depth planes
export function mistPlane(K, name, t, p) {
  const S = LIGHT[name], M = S.mist; if (!M) return null;
  const kind = p.kind || "mid"; if (M.farOnly && kind !== "far") return null;
  const op = kind === "low" ? M.low : M.mid; if (op <= 0) return null;
  const { z, y0, y1, x0 = -40, x1 = 40, speed = 0.06, seed = 1 } = p, h = y1 - y0, dr = speed * t, xs = [];
  for (let x = x0; x <= x1 + 0.01; x += 1.5) xs.push(x);
  const topAt = (x, f) => { const w = 0.5 * sin((x - dr) * 0.9 + seed * 1.7) + 0.35 * sin((x - dr) * 2.3 + seed * 3.1) + 0.2 * h2(Math.round((x - dr) / 1.5), seed, 4), wob = 0.05 * h * sin(TAU * 0.15 * t + x * 0.4 + seed); return y0 + h * f * (0.78 + 0.22 * w) + wob; };
  const mk = (f) => xs.map((x) => [x, topAt(x, f), z]).concat([[x1, y0, z], [x0, y0, z]]);
  const qe = P3(K, mk(1)); if (!qe) return null;
  const e = op * 0.30 / 0.55, core = (op - e) / (1 - e), qc = P3(K, mk(0.62));
  const key = toCam(K, [K.C[0], (y0 + y1) / 2, z])[2]; if (key < 0.3) return null;
  return { z: key, svg: `<path d="${pth(qe)}Z" fill="${M.col}" opacity="${ns(e)}"/>` + (qc ? `<path d="${pth(qc)}Z" fill="${M.col}" opacity="${ns(core)}"/>` : "") };
}
export function mist(K, name, t, planes, B) { for (const p of planes) { const m = mistPlane(K, name, t, p); if (m) B.put(m.z, m.svg); } }

// ================================================================ water
export const mirrorY = (p) => [p[0], -0.5 - p[1], p[2]];
export const dof = (svg, b = 8) => (svg ? `<g filter="url(#dof${b})">${svg}</g>` : "");
export const farBlur = (svg) => dof(svg, 2);
export function water(K, name, t, o = {}) {
  const S = LIGHT[name], W = S.water; if (!W) return "";
  const { x0 = -60, x1 = 60, z0 = 4, z1 = 110, y = -0.25, toWater = 0.25 } = o;
  const Pq = P3(K, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]); if (!Pq) return "";
  const hy = clamp(horizonY(K), -300, 3200), ys = Pq.map((q) => q[1]), top = Math.max(-20, Math.min(...ys)), bot = Math.min(1960, Math.max(...ys)), cid = uid("wc");
  let s = `<clipPath id="${cid}"><path d="${pth(Pq)}Z"/></clipPath><g clip-path="url(#${cid})">`;
  for (let ya = top; ya < bot; ya += 36) { const ym = ya + 18, yy = hy - (ym - hy) * 0.35; s += `<rect x="-10" y="${n(ya)}" width="1100" height="37" fill="${mix(skyAt(K, name, yy), W.col, toWater)}"/>`; }
  const refl = o.refl ? proj(K, o.refl) : sunPoint(K, name);
  if (W.mirror) s += `<rect x="-10" y="${n(hy)}" width="1100" height="70" fill="${W.mirror}" opacity="0.35"/>`;
  // mirrored geometry: 35 % in strips 6-9 px, alternate strips offset +-2 px (two copies, even / odd strips)
  if (o.mirror) {
    const ev = [], od = []; let ya = top, i = 0;
    while (ya < bot) { const hh = 6 + 3 * h2(i, 31, 5); (i % 2 ? od : ev).push(`<rect x="-10" y="${n(ya)}" width="1100" height="${n(hh)}"/>`); ya += hh; i++; }
    const ce = uid("we"), co = uid("wo");
    s += `<clipPath id="${ce}">${ev.join("")}</clipPath><clipPath id="${co}">${od.join("")}</clipPath>`
      + `<g clip-path="url(#${ce})"><g transform="translate(2 0)" opacity="0.35">${o.mirror}</g></g><g clip-path="url(#${co})"><g transform="translate(-2 0)" opacity="0.35">${o.mirror}</g></g>`;
  }
  if (refl) {   // sheen: a hard trapezoid under the light, glitter dashes on its line
    const rx = refl[0], by = bot;
    s += `<path d="${pth(pp(rx - 10, hy, rx + 10, hy, rx + 150, by, rx - 150, by))}Z" fill="${W.sheen}" opacity="0.22"/>`;
    let gd = "";
    for (let i = 0; i < 70; i++) {
      const u = h2(i, 41, 2) ** 1.6, yy = hy + 8 + u * (by - hy - 8), sp = 8 + u * 140, x = rx + (h2(i, 42, 2) - 0.5) * sp * 2, w = 5 + u * 46 * (0.5 + h2(i, 43, 2));
      if (((t * 0.8 + h2(i, 44, 2)) % 1) < 0.62) gd += `M${n(x - w / 2)},${n(yy)}h${n(w)}v${n(2 + u * 3)}h${n(-w)}Z`;
    }
    s += `<path d="${gd}" fill="${W.glit}" opacity="0.9"/>`;
  }
  let rp = "";   // ripple dashes: world points on the water, drifting +x 0.05 m/s
  for (let i = 0; i < 90; i++) {
    const wx = x0 + (((h2(i, 51, 3) * (x1 - x0) + 0.05 * t) % (x1 - x0)) + (x1 - x0)) % (x1 - x0), wz = z0 + (z1 - z0) * h2(i, 52, 3) ** 2, q = proj(K, [wx, y, wz]); if (!q) continue;
    const d = toCam(K, [wx, y, wz])[2], w = clamp(0.7 * K.f3 / d, 3, 70); rp += `M${n(q[0] - w / 2)},${n(q[1])}h${n(w)}v${n(clamp(w * 0.07, 1.5, 4))}h${n(-w)}Z`;
  }
  s += `<path d="${rp}" fill="${W.rip}" opacity="0.55"/></g>`;
  return s;
}

// ================================================================ foreground passers (HK: things sliding past the lens)
export function passer(K, name, t, o = {}) {
  const { kind = "pole", t0 = 0, dur = 0.55, dir = 1, d = 0.6, zone = "low", seed = 7 } = o, S = LIGHT[name], du = Math.min(dur, 0.6), u = (t - t0) / du;
  if (u <= 0 || u >= 1) return "";
  const Ls = o.Ls || lights(name, o), f = K.f3, px = (m) => m * f / d, y0 = zone === "top" ? -40 : 640, y1 = zone === "top" ? 200 : 1960;
  const cx = dir > 0 ? lerp(-300, 1380, u) : lerp(1380, -300, u);
  const tl = S.sun ? vadd([0, 0, 0], S.sun.dir, -1) : Ls[0] ? vnorm(vsub(Ls[0].pos, K.C)) : [0, 1, 0], side = Math.sign(vdot(K.r, tl)) || 1;   // +1: the light comes from screen right
  const cols = (c) => [band(c, 0.2, Ls), band(c, 0.5, Ls), band(c, 0.9, Ls)];
  const stripes = (cxx, w, c, sd) => { const [dk, md, ht] = cols(c), xL = cxx - w / 2; let x = xL, out = "", seq = side > 0 ? [[dk, 0.4], [md, 0.37], [ht, 0.23]] : [[ht, 0.23], [md, 0.37], [dk, 0.4]]; for (const [cc, k] of seq) { out += `<rect x="${n(x)}" y="${y0 - 10}" width="${n(w * k + 0.6)}" height="${y1 - y0 + 20}" fill="${cc}"/>`; x += w * k; } return out + poly(pp(xL, y0 - 10, xL + w, y0 - 10, xL + w, y1 + 10, xL, y1 + 10), "none", { seed: sd, w: 5, over: 2 }); };
  const rd = rng(seed * 31 + 7); let g = "";
  if (kind === "pole") g = stripes(cx, px(0.07), "#c89a5a", seed);
  else if (kind === "frame") { const w = px(0.1); g = stripes(cx, w, HK.plank, seed) + `<rect x="${n(cx + side * -w * 0.62)}" y="${y0 - 10}" width="${n(w * 0.24)}" height="${y1 - y0 + 20}" fill="${band(HK.timberD, 0.2, Ls)}"/>`; }
  else if (kind === "trunk") { const w = px(0.2), bk = S.mat ? S.mat.bark.lit : "#6a5a50"; g = stripes(cx, w, bk, seed); for (let i = 0; i < 16; i++) { const bx = cx - w / 2 + w * (0.06 + 0.88 * rd()), by = y0 + (y1 - y0) * rd(), l = 70 + 160 * rd(); g += ink([[bx, by], [bx + 6 * (rd() - 0.5), by + l]], { w: 5, col: band(bk, 0.2, Ls), taper: 0.5, seed: seed + i }); } }
  else if (kind === "rope") { const w = Math.max(5, px(0.012)); g = `<path d="${pth(pp(cx - px(0.5), y0 + 30, cx + px(0.5), y0 + 760))}" fill="none" stroke="${HK.timberD}" stroke-width="${n(w + 6)}" stroke-linecap="round"/><path d="${pth(pp(cx - px(0.5), y0 + 30, cx + px(0.5), y0 + 760))}" fill="none" stroke="#c9b88c" stroke-width="${n(w)}" stroke-linecap="round"/>`; }
  else if (kind === "reeds") { const dry = S.mat ? S.mat.reeds.lit : "#a89a70", sk = mix(dry, S.dark, 0.35); for (let i = 0; i < 7; i++) { const ox = (rd() - 0.5) * px(0.5), top = y0 + 40 + rd() * 420, bx = cx + ox, tx = bx + ox * 0.5 + 30 * (rd() - 0.5), wd = px(0.007); g += `<path d="M${n(bx)},${y1 + 20}Q${n(bx + (tx - bx) * 0.2)},${n((top + y1) / 2)} ${n(tx)},${n(top)}" fill="none" stroke="${sk}" stroke-width="${n(wd + 7)}" stroke-linecap="round"/><path d="M${n(bx)},${y1 + 20}Q${n(bx + (tx - bx) * 0.2)},${n((top + y1) / 2)} ${n(tx)},${n(top)}" fill="none" stroke="${dry}" stroke-width="${n(wd)}" stroke-linecap="round"/>` + shape(ell(tx, top - 60, 24, 95, 10), band(dry, 0.5, Ls), { seed: seed + i, jit: 3, w: 4 }); } }
  else if (kind === "handlebar") { const yb = (y0 + y1) / 2 + 280, w = px(0.55), hh = px(0.024); g = poly(pp(cx - w / 2, yb - hh / 2, cx + w / 2, yb - hh / 2, cx + w / 2, yb + hh / 2, cx - w / 2, yb + hh / 2), band("#d8dee6", 0.5, Ls), { seed, w: 5, over: 2 }) + [-1, 1].map((sg, i) => poly(pp(cx + sg * w / 2 - sg * px(0.12), yb - hh * 0.9, cx + sg * w / 2 + sg * px(0.02), yb - hh * 0.9, cx + sg * w / 2 + sg * px(0.02), yb + hh * 0.9, cx + sg * w / 2 - sg * px(0.12), yb + hh * 0.9), "#26262a", { seed: seed + i, w: 5, over: 2 })).join(""); }
  const cid = uid("pc");
  return `<clipPath id="${cid}"><rect x="0" y="${y0}" width="1080" height="${y1 - y0}"/></clipPath><g clip-path="url(#${cid})">${dof(g, 8)}</g>`;
}

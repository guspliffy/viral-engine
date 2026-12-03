// Banco Rio heist 2: BOARD PART B (shots 24-41, builder B, 3 Dec 2026). Types SHOT-SPEC.md (storyboards/series/crime/heist-rio/) in exactly;
// staging, camera, acting and timing are the director's. Part A (shots 1-23) lives in heist-rio-a.mjs; the board heist-rio.mjs calls both.
//   import { IDS, SPAN, drawShot } from "./heist-rio-b.mjs";
//   IDS   the shot ids of this part, in order: "24","25","26","27","28","29","30","31","32A","32B","33","34","35","36","37","38","39","40","41"
//   SPAN  { id: [start, end] } board seconds (SHOT-SPEC timeline)
//   drawShot(id, t, lt) -> the shot's full-frame SVG BODY (1080 x 1920, no <svg> wrapper; the board wraps it with DEPTH_DEFS from oldcel.mjs
//           in <defs>). t = board time, lt = time since the shot start. It calls S.resetIds() and HR.setTime(t) itself (once per call), so the
//           board must draw ONE shot per frame (a cross-fade that draws two shots in one frame must reset ids itself).
// Deterministic: no Math.random, no clock; every number comes from the spec.
import * as S from "../lib/crime-heist-rio-sets.mjs";
import * as HR from "../lib/crime-heist-rio-people.mjs";

export const IDS = ["24", "25", "26", "27", "28", "29", "30", "31", "32A", "32B", "33", "34", "35", "36", "37", "38", "39", "40", "41"];
export const SPAN = {
  "24": [60.57, 63.86], "25": [63.86, 67.55], "26": [67.55, 70.88], "27": [70.88, 73.60], "28": [73.60, 75.20], "29": [75.20, 80.52], "30": [80.52, 82.82],
  "31": [82.82, 85.07], "32A": [85.07, 86.06], "32B": [86.06, 87.02], "33": [87.02, 89.01], "34": [89.01, 92.98], "35": [92.98, 96.36], "36": [96.36, 99.20],
  "37": [99.20, 103.67], "38": [103.67, 106.98], "39": [106.98, 109.85], "40": [109.85, 112.82], "41": [112.82, 116.30],
};

// ------------------------------------------------------------------ helpers
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const ezr = (t, a, b) => ez(ramp(t, a, b));
const eo = (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u); };   // ease out
const v3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const cam = (C, T, f3 = 1500) => S.mkCam(C, T, f3);
const n1 = (v) => Math.round(v * 100) / 100;
// keyframes [[t, v], ...] with a smooth step between neighbours (numbers)
const kf = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 0; i < pts.length - 1; i++) { const [t0, v0] = pts[i], [t1, v1] = pts[i + 1]; if (t <= t1) return lerp(v0, v1, ez((t - t0) / (t1 - t0))); } return pts[pts.length - 1][1]; };
const cone = (from, to, o = {}) => ({ from, to, ...o });
const wrapZoom = (svg, z, cx, cy) => `<g transform="translate(${cx} ${cy}) scale(${n1(z * 1000) / 1000}) translate(${-cx} ${-cy})">${svg}</g>`;
const shift = (svg, dx, dy) => `<g transform="translate(${n1(dx)} ${n1(dy)})">${svg}</g>`;
// a figure at a world point of camera K: scale k = f3 x 0.0021 / depth; svg = the people-lib drawing (card px, feet at 0) lit for `st`
function place(K, p, k, svg, st, t, o = {}) {
  const q = S.proj(K, p); if (!q) return "";
  return `<g transform="translate(${n1(q[0])} ${n1(q[1])}) scale(${n1(k * 1000) / 1000})">${st ? HR.lit(svg, st, t, k, o.rim ?? 3) : svg}</g>`;
}
const kAt = (K, p) => K.f3 * HR.MPP / S.toCam(K, p)[2];
// a cast figure entry for S.<set>(K, t, { figs }): p = world point of its origin
function fig(K, who, p, o, st, t, x = {}) {
  const k = kAt(K, p) * (x.kMul ?? 1), svg = x.svg ? x.svg(k) : HR.cast(who, { ...o, k });
  const g = place(K, p, k, svg, st, t, x); if (!g) return null;
  return { at: p, svg: g, bias: x.bias ?? 0, clip: x.clip, car: x.car, boat: x.boat };
}
const figs = (...a) => a.filter(Boolean);
const wrapSvg = (body) => body;   // the board adds <svg>

// ================================================================== SHOT 24 (60.57-63.86) scope, empty office pane, EVENING -> DUSK
function s24(t, lt) {
  const view = [-40 * ezr(lt, 62.83 - 60.57, 62.83 - 60.57 + 0.6), 0];
  const sc = S.scope(lt, { mode: "EVENING", dusk: ez(lt / 3.0), view });
  return wrapZoom(sc, lerp(1.0, 1.06, lt / 3.29), 540, 980);
}

// ================================================================== SHOT 25 (63.86-67.55) the Teller under the blazer, whispering
function s25(t, lt) {
  const e = lt / 3.69;
  const K = cam([-3.30, lerp(0.32, 0.31, e), lerp(8.10, 8.02, e)], [-3.40, 0.15, 7.40], lerp(1200, 1260, e));
  let s = S.hall(K, t, { mode: "DUSK", blazerDown: true });
  // her head (frame px): world point of the head on the floor, 0.6 m from the lens
  const hp = [-3.40, 0.18, 7.45], q = S.proj(K, hp), k = kAt(K, hp);
  // whisper 64.70-65.80 and 66.45-67.25 (4 mouth shapes), listen 65.90-66.30 (eyes to the gap), blinks 64.40, 66.30
  const wh1 = t >= 64.70 && t < 65.80, wh2 = t >= 66.45 && t < 67.25, ls = t >= 65.90 && t < 66.45, ph = t < 66.45 ? t - 64.70 : t - 66.45;
  const syl = (wh1 || wh2) ? [0.15, 0.85, 0.4, 1.0][Math.floor(ph / 0.14) % 4] * (0.6 + 0.4 * Math.abs(Math.sin(ph * 23))) : 0.1;
  const blink = (t > 64.40 && t < 64.55) || (t > 66.30 && t < 66.42) ? 1 : undefined;
  const look = ls ? [0.7, 0.1] : [0.6, 0.1];
  const e_ = { mouth: ls ? "line" : "whisper", brow: ls ? 0.3 : 0.5, look, syl, ...(blink ? { blink } : {}), strand: 1 };
  const G = HR.figGeo("teller", 752);
  const breath = 2 * Math.sin(2 * Math.PI * t / 2.0);
  const body = HR.cast("teller", { pose: "whisper", k, e: e_, id: "teller.25" });
  s += `<g transform="translate(${n1(q[0])} ${n1(q[1] - G.hc * k + breath)}) scale(${n1(k * 1000) / 1000})">${HR.lit(body, "night", t, k)}</g>`;
  // the blazer tent: a dark arch round the frame top (one draped shape, lapel on one side), its edge breathes 2 px
  const br2 = 2 * Math.sin(2 * Math.PI * t / 2.0 + 0.6);
  s += `<path d="M-40,-40 L1120,-40 L1120,${n1(820 + br2)} Q1050,${n1(760 + br2)} 960,${n1(700 + br2)} Q540,${n1(520 + br2)} 120,${n1(700 + br2)} Q40,${n1(760 + br2)} -40,${n1(830 + br2)}Z" fill="#4f4a52" stroke="#1c1a28" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M-40,${n1(830 + br2)} Q40,${n1(760 + br2)} 120,${n1(700 + br2)} Q540,${n1(520 + br2)} 960,${n1(700 + br2)} Q1050,${n1(760 + br2)} 1120,${n1(820 + br2)}" fill="none" stroke="#2c2832" stroke-width="22" opacity="0.55"/>`;
  s += `<path d="M300,${n1(618 + br2)} L420,${n1(560 + br2)} L470,${n1(600 + br2)} L380,${n1(668 + br2)}Z" fill="#605a64" stroke="#1c1a28" stroke-width="5" stroke-linejoin="round"/><circle cx="640" cy="${n1(580 + br2)}" r="16" fill="#6e6676" stroke="#1c1a28" stroke-width="4"/><circle cx="720" cy="${n1(604 + br2)}" r="16" fill="#6e6676" stroke="#1c1a28" stroke-width="4"/>`;
  // the key = the phone screen: a cold pool at the phone
  const ph_ = [q[0] + 70 * k, q[1] - G.chin * 0 + (-G.hc * k) - (G.hc * 0)];
  s += S.pool(q[0] + 150, q[1] + 40, 300 / 2, 260 / 2, "#bfe0ff", 0.45, "screen");
  return s;
}

// ================================================================== SHOT 26 (67.55-70.88) special forces through the windows
function s26(t, lt) {
  const e = ez(lt / 3.33), K0 = cam([lerp(0.60, 0.80, e), 0.60, lerp(5.50, 5.30, e)], [0, 1.5, 0], lerp(750, 800, e));
  const B = 69.43, sh = t - B;
  // shake 6 px at 8 Hz 69.43-69.80
  const shk = sh >= 0 && sh < 0.37 ? 6 * Math.sin(2 * Math.PI * 8 * sh) * (1 - sh / 0.37) : 0;
  const cones = [];
  if (t < B) { const u = ramp(t, 67.55, B); cones.push(cone([-1.5 + 3.0 * u, 1.3, -1.6], [-0.6 + 1.4 * u, 1.0, 2.8], { r: 0.5, k: 0.8 })); cones.push(cone([2.2 - 3.0 * u, 1.3, -1.6], [1.4 - 2.0 * u, 1.0, 2.6], { r: 0.5, k: 0.8 })); }
  else cones.push(cone([-2, 1.5, 2.2], [-1, 1.2, 0.2]), cone([2, 1.5, 2.4], [0.8, 1.3, 0.1]));
  const f = [];
  const hostage = (who, hx, hz, yaw, tag) => { const cv = t >= 69.53, kM = cv ? lerp(1, 0.9, ezr(t, 69.53, 69.8)) : 1; const g = lyingFig(K0, who, [hx, 0, hz], yaw, { arms: cv ? "head" : "flat", noBreath: false }, "night", t, kM); if (g) f.push(g); };
  hostage("h1", -0.60, 3.60, -25); hostage("h4", -1.30, 4.45, 30); hostage("h5", -0.70, 2.25, 15); hostage("h3", -0.10, 2.10, -10);
  // dark shapes behind the panes 67.55-69.40, pressing to the glass on "special forces" 68.53
  if (t < B) for (let i = 0; i < 3; i++) { const x = [-0.9, 0.6, 1.8][i], z = -0.5 + (t > 68.53 ? 0.35 * ezr(t, 68.53, 69.0) : 0), p = [x, 0, z]; const g = fig(K0, "sf", p, { q: 0.2 }, null, t, { svg: (k) => HR.silhouette(HR.cast("sf", { k, q: 0.2, nogrip: true }), "#10131f") }); if (g) f.push(g); }
  // SF1-3 land 69.56 / 69.73 / 69.90 in a crouch, advance 70.0-70.88; each carries a rifle with a mounted flashlight (the cone starts at its lens)
  const cones2 = [];
  [[-0.90, 1.00, -1.00, 3.20, 69.56, 70, 25, 1], [0.60, 1.10, 0.50, 3.40, 69.73, 95, 35, -1], [1.80, 1.00, 1.70, 3.10, 69.90, 110, 15, -1]].forEach(([x0, z0, x1, z1, tl, knee, lean, dir], i) => {
    if (t < B) return;
    const air = t < tl, u = air ? ramp(t, B, tl) : 0, adv = ezr(t, 70.0, 70.88);
    const p = air ? [x0, lerp(0.7, 0, u * u), lerp(-0.3, z0, ez(u))] : [lerp(x0, x1, adv), 0, lerp(z0, z1, adv)];
    const H = HR.castH("sf"), Gs = HR.figGeo("sf", H), k = kAt(K0, p), q = S.proj(K0, p); if (!q) return;
    const grip = [dir * 0.16 * H, Gs.shY + 0.30 * H], fore = [dir * 0.36 * H, Gs.shY + 0.26 * H], rs = 0.55, ang = (dir > 0 ? 8 : -8);
    const rifle = `<g transform="translate(${n1(grip[0])} ${n1(grip[1])}) rotate(${ang}) scale(${dir * rs} ${rs})">${S.rifleD()}</g>`;
    const svg = HR.cast("sf", { side: dir, crouch: { knee, lean }, k, near: { to: grip, pose: "grip" }, far: { to: fore, pose: "grip" }, prop: rifle, id: "sf" + i + ".26" });
    const g = place(K0, p, k, svg, "night", t); if (g) f.push({ at: p, svg: g, bias: 0 });
    // the lens of the mounted flashlight: the rifle muzzle end in card px -> frame px -> world (at the figure's depth)
    const mz = [grip[0] + dir * 640 * rs * Math.cos(ang * Math.PI / 180), grip[1] + dir * 640 * rs * Math.sin(ang * Math.PI / 180)], lf = [q[0] + mz[0] * k, q[1] + mz[1] * k];
    cones2.push(cone(unproj(K0, lf[0], lf[1], S.toCam(K0, p)[2]), [p[0] - dir * 1.3, 0.15, p[2] - 1.6], { r: 0.45, k: air ? 0 : 0.9 }));
  });
  // the robbers' toy pistol on the marble where 27 finds it
  { const p = [0.40, 0, 3.40], k = kAt(K0, p), g = place(K0, p, k, HR.deskPistol(0, 0, "talker", 1, 0), "night", t); if (g && t > B) f.push({ at: p, svg: g, bias: -0.05 }); }
  let s = S.hall(K0, t, { mode: "DUSK", shards: sh, cars: 10, spill: true, cones: cones.concat(cones2), figs: f });
  return shk ? shift(s, shk, 0) : s;
}

// a hostage lying along a yaw (deg from +x in the x-z plane): HR.prone drawn from the side, stretched to the screen extent of its body
function lyingFig(K, who, hp, yaw, o, st, t, kM = 1) {
  const kk = kAt(K, hp) * kM, q = S.proj(K, hp); if (!q) return null;
  const tail = [hp[0] + 1.6 * Math.cos(yaw * Math.PI / 180), 0, hp[2] + 1.6 * Math.sin(yaw * Math.PI / 180)], qt = S.proj(K, tail);
  const dx = qt ? qt[0] - q[0] : 1, dir = dx >= 0 ? 1 : -1, H = HR.castH(who);
  const sx = clamp(Math.abs(dx) / (0.9 * H * kk), 0.35, 1.15);
  const svg = HR.prone(who, { dir, arms: o.arms || "flat", noBreath: !!o.noBreath, id: who + ".lie", e: o.e });
  const g = `<g transform="translate(${n1(q[0])} ${n1(q[1])}) scale(${n1(kk * sx * 1000) / 1000} ${n1(kk * 1000) / 1000})">${HR.lit(svg, st, t, kk)}</g>`;
  return { at: hp, svg: g, bias: 0 };
}

// world point behind pixel (x, y) of camera K at depth d
const unproj = (K, x, y, d) => { const a = (x - 540) * d / K.f3, b = (960 - y) * d / K.f3; return [0, 1, 2].map((i) => K.C[i] + K.f[i] * d + K.r[i] * a + K.u[i] * b); };

// ================================================================== SHOT 27 (70.88-73.60) P1 picks up a robber's pistol: toy
function s27(t, lt) {
  const tl = ezr(t, 72.80, 73.20), e = lt / 2.72;
  const K = cam([0.50, lerp(0.90, 0.95, e), lerp(4.00, 4.05, e)], v3([0.40, 0, 3.40], [0.40, 0.55, 3.30], tl), lerp(1100, 1180, e));
  const sway = 0.08 * Math.sin(2 * Math.PI * 0.7 * lt);
  const f = [];
  // P1's face enters from the top on the tilt (72.88-73.30): its world point is the one under pixel (560, 860) of the END camera
  const Ke = cam([0.50, 0.95, 4.05], [0.40, 0.55, 3.30], 1180), hp = unproj(Ke, 310, 860, 1.0);
  const up = ezr(t, 72.88, 73.30);
  const Gp = HR.figGeo("p1", HR.castH("p1")), k = kAt(K, hp), q = S.proj(K, hp);
  const face = { mouth: "line", brow: 0.55, lid: 0.1, look: [0.2, 0.95], pitch: 8 };
  let sFace = "";
  if (q && t >= 72.88) { const yy = q[1] - Gp.hc * k, svg = HR.cast("p1", { q: 0.3, k, e: face, still: false, id: "p1.27" }); sFace = `<g transform="translate(${n1(q[0])} ${n1(yy)}) scale(${n1(k * 1000) / 1000})">${HR.lit(svg, "night", t, k)}</g>`; }
  // the pistol on the marble until the hand lifts it at 71.32
  const pp = [0.40, 0, 3.40], kp = kAt(K, pp);
  let sPist = "";
  if (t < 71.32) sPist = place(K, pp, kp * 1.0, `<g transform="rotate(-8)">${HR.deskPistol(0, 0, "talker", 1, 1)}</g>`, "night", t);
  // P1's bare right hand from the top edge (frame px): reach 70.88-71.32, lift 71.32-71.60 (over-travel 20 px), turn 71.60-72.00, aim at the floor 72.00, squeeze 72.22 / 72.60, pinch + bend 72.88-73.30
  const c0 = S.proj(K, pp) || [540, 960];
  // FIX-D1 9: the arm enters from the BOTTOM edge (root below the frame), forearm + hand only, <= 200 px wide; the hand's path is the old one mirrored below the pistol, so the face (top, eyes y >= 780) stays clear
  const wx = kf(t, [[70.88, c0[0] + 30], [71.32, c0[0]], [71.60, c0[0] - 10], [72.00, c0[0] + 20], [72.88, c0[0] + 10], [73.30, c0[0] - 20]]);
  const over = t >= 71.32 && t < 71.80 ? 20 * Math.sin(Math.PI * ramp(t, 71.32, 71.80)) : 0;
  const wy = kf(t, [[70.88, c0[1] + 300], [71.32, c0[1] + 20], [71.60, c0[1] + 300], [72.00, c0[1] + 260], [72.88, c0[1] + 240], [73.30, c0[1] + 260]]) + over;
  const sq = (t >= 72.22 && t < 72.40) || (t >= 72.60 && t < 72.78);
  const pose = t < 71.32 ? "open" : (sq ? "squeeze" : "gun");
  const wob = t >= 72.22 && t < 72.40 ? 6 * Math.sin(Math.PI * ramp(t, 72.22, 72.40)) : t >= 72.60 && t < 72.78 ? 6 * Math.sin(Math.PI * ramp(t, 72.60, 72.78)) : 0;
  const flex = 8 * ezr(t, 72.88, 73.30);
  const arm = HR.edgeArm({ who: "p1", root: [wx + 120, 2100], wrist: [wx, wy], elbow: [wx + 90, wy + 380], pose, toy: 1, wob, flex, k: 4.0, id: "p1.27" });
  // the flashlight under his arm sways its cone
  const cones = [cone([0.90, 1.0, 4.2], [0.40 + sway, 0.0, 3.0], { r: 0.6 })];
  const sset = S.hall(K, t, { mode: "NIGHT", lift: 0, gamt: 0.68, cars: 10, spill: true, cones, figs: [] });
  return sset + sPist + sFace + HR.lit(arm, "night", t, 1);
}

// ================================================================== SHOT 28 (73.60-75.20) the vault, 140 boxes open, the beam finds the note
function s28(t, lt) {
  const e = ez(lt / 1.6), K = cam([1.40, 1.60, 0.90], [0.20, 1.20, 5.00], lerp(1300, 1700, e));
  const u = ezr(t, 73.70, 74.90), f = [];
  const nt = [1.65, 1.60, 4.98], tA = v3([0.2, 0.7, 4.95], nt, u);
  const cones = [cone([2.2, 1.5, 1.6], [0.3, 1.5, 4.95], { r: 0.8, k: t > 74.6 ? lerp(1, 0.5, ezr(t, 74.6, 74.9)) : 1 }), cone([0.6, 1.6, 1.8], tA, { r: lerp(0.8, 0.35, u) })];
  // SF back view at the frame sides, in the doorway
  [[2.05, 1.55], [0.72, 1.45]].forEach(([x, z], i) => { const p = [x, 0, z], g = fig(K, "sf", p, { back: true, e: { turn: i ? -0.3 : 0.3 } }, "night", t); if (g) f.push(g); });
  return S.vault(K, t, { mode: "NIGHT", open: 140, noteSwing: 0, mess: true, cones, figs: f, pops: [{ w: "back", i: 2, j: 3, at: 73.45 }] });
}

// ================================================================== SHOT 29 (75.20-80.52) the note close: the hot spot reads the poem
function s29(t, lt) {
  // line y (frame px) 782 / 1005 / 1228; x 250 -> 870; line 1 75.20-76.59, 2 76.78-78.45, 3 78.73-79.91
  const X0 = 250, X1 = 870, Y = [782, 1005, 1228];
  const a = (t0, t1, y) => [lerp(X0, X1, ez(ramp(t, t0, t1))), y];
  let sp;
  if (t < 76.59) sp = a(75.20, 76.59, Y[0]);
  else if (t < 76.78) { const u = ezr(t, 76.59, 76.78); sp = [lerp(X1, X0, u), lerp(Y[0], Y[1], u)]; }
  else if (t < 78.45) sp = a(76.78, 78.45, Y[1]);
  else if (t < 78.73) { const u = ezr(t, 78.45, 78.73); sp = [lerp(X1, X0, u), lerp(Y[1], Y[2], u)]; }
  else sp = a(78.73, 79.91, Y[2]);
  const note = S.noteClose(lt, { spot: sp });
  // an SF gloved hand holds the flashlight at the bottom-left edge, aimed at the spot
  const wr = [150 + 0.04 * (sp[0] - 540), 1790 + 0.03 * (sp[1] - 1000)], ang = Math.atan2(sp[1] - wr[1], sp[0] - wr[0]) * 180 / Math.PI;
  const fl = HR.flashlight({ at: wr, ang, k: 3.0, on: true });
  const arm = HR.edgeArm({ who: "sf", root: "left", wrist: [wr[0] + 20, wr[1] + 10], elbow: [-60, 1820], pose: "grip", k: 3.0, id: "sf.29" });
  const hand = fl.svg + HR.lit(arm, "night", t, 1);
  const z = lerp(1.0, 1.10, lt / 5.32), dy = 30 * ezr(t, 78.73, 79.30), dr = 0.0;
  const draught = 2 * Math.sin(Math.PI * ramp(t, 77.4, 77.9));
  return wrapZoom(shift(shift(note, 0, -draught) + hand, 0, dy), z, 540, 900);
}


// ================================================================== SHOT 30 (80.52-82.82) P1 opens the cupboard, finds the hole
function s30(t, lt) {
  const e = lt / 2.30, K = cam([lerp(1.00, 1.10, e), lerp(1.55, 1.50, e), lerp(2.40, 2.20, e)], [2.70, 0.30, 0.85], lerp(1100, 1250, e));
  const cup = lerp(0.3, 1, ezr(t, 80.60, 81.10));
  // half a step back 81.15-81.40, leans in 81.70
  const px = lerp(1.75, 1.60, ezr(t, 81.15, 81.40)) + 0.12 * ezr(t, 81.70, 82.00), pz = 1.60 - 0.05 * ezr(t, 81.70, 82.00);
  const H = HR.castH("p1"), G = HR.figGeo("p1", H), p = [px, 0, pz], k = kAt(K, p), q = S.proj(K, p);
  const ang = lerp(-35, -60, ezr(t, 81.70, 82.00));   // the flashlight's beam angle in the card (deg from +x), pointing toward the hole once he leans in
  const hand = [-0.2 * H, G.hc + 0.04 * H];   // right `grip` beside the cap (card px; back view: his right hand is screen-left)
  const fl = HR.flashlight({ at: hand, ang: 70, k: 1, on: true });
  const dpull = ezr(t, 80.60, 81.10);
  const arms = [{ to: hand, elbow: [-0.16 * H, G.shY + 0.2 * H], pose: "grip" }, { to: [lerp(0.30, 0.40, dpull) * H, -0.62 * H], elbow: [0.2 * H, G.shY + 0.2 * H], pose: t < 81.2 ? "grip" : "open" }];
  const body = HR.cast("p1", { back: true, k, e: { turn: 0.4, brow: t > 81.4 ? 0.7 : 0.1, lid: 0.0 }, arms, held: fl.svg, id: "p1.30" });
  // the lens in the world (under frame px) for the cone: lens card px -> frame px -> a world point at the figure's depth
  const lensF = [q[0] + fl.lens[0] * k, q[1] + fl.lens[1] * k], d0 = S.toCam(K, [px, 1.2, pz])[2], from = unproj(K, lensF[0], lensF[1], d0);
  const sweep = ezr(t, 81.80, 82.50), to = v3([2.2, 0.5, 0.9], [2.72, 0.02, 0.85], sweep);
  const fg = { at: p, svg: place(K, p, k, body, "night", t), bias: 0 };
  return S.vault(K, t, { mode: "NIGHT", cupboard: cup, rim: true, cones: [cone(from, to, { r: 0.4 })], figs: [fg] });
}

// ================================================================== SHOT 31 (82.82-85.07) the tunnel: a bomb
function s31(t, lt) {
  const e = lt / 2.25, K = cam([0.10, lerp(0.75, 0.72, e), lerp(1.20, 1.40, e)], [0, 0.30, 6.00], lerp(800, 880, e));
  const crawl = ezr(t, 82.82, 84.20), back = (t >= 84.70 ? 0.28 * (ezr(t, 84.70, 84.88) + ezr(t, 84.90, 85.07)) / 2 : 0);
  const adv = 0.35 * crawl - back;
  const who = [["p1", 0.15, 2.20], ["p2", -0.20, 2.90], ["p4", 0.05, 3.50]];
  const fgs = [], cones = [];
  const hand = ezr(t, 84.55, 84.75);
  who.forEach(([w, x, z0], i) => {
    const z = z0 + adv, p = [x, 0, z], H = HR.castH(w), G = HR.figGeo(w, H, "chair", 0.30 * H), k = kAt(K, p), q = S.proj(K, p);
    const sh = 0.02 * Math.sin(2 * Math.PI * (lt * 1.1 + i * 0.3)) * (t < 84.32 ? 1 : 0.2);
    const arms = i === 0 ? ["down", { to: [lerp(0.2, 0.12, hand) * H, lerp(G.waist - 0.02 * H, G.shY - 0.1 * H, hand)], elbow: [lerp(0.15, 0.2, hand) * H, G.shY + 0.2 * H], pose: hand > 0.2 ? "palm" : "grip" }] : ["down", "down"];
    const body = HR.cast(w, { back: true, pose: "chair", seat: 0.30 * H, k, e: { turn: 0.3 }, arms, id: w + ".31" });
    const g = place(K, p, k, body, "night", t); if (g) fgs.push({ at: p, svg: g, bias: 0 });
    // each carries a flashlight: the cone from its chest toward the box (sweeping until 83.66, then on the box)
    const aim = ezr(t, 82.82, 83.66), tgt = v3([0.5 * (i - 1) + 0.4 * Math.sin(lt * 2.1 + i), 0.1, 3.4], [0, 0.2, 4.5], aim);
    cones.push(cone([x, 0.55, z + 0.15], tgt, { r: 0.3, k: 0.8 }));
  });
  return S.tunnel(K, t, { mode: "NIGHT", cones, figs: fgs });
}

// ================================================================== SHOT 32A (85.07-86.06) the bomb officer lowers himself into the hole
function s32A(t, lt) {
  // FIX-D1 10: the camera sits INSIDE the hole (below the floor) and looks up at him
  const e = lt / 0.99, K = cam(v3([2.90, -0.20, 0.55], [2.86, -0.18, 0.60], e), [1.95, 1.175, 1.45], lerp(550, 570, e));
  const low = ezr(t, 85.55, 86.00), Hb = HR.castH("bomb"), p = [1.95, -0.27 * Hb * HR.MPP, 1.45], k = kAt(K, p);
  const se = HR.sitEdge("bomb", { lower: low, k, id: "bomb.32A" });
  const bre = (t > 85.30 && t < 85.60) ? 1 : t > 85.80 ? 1 : 0;
  const fg = { at: p, svg: place(K, p, k, se.svg, "night", t), bias: 0 };
  return S.vault(K, t, { mode: "NIGHT", cupboard: 1, fill: 0.5, cones: [cone([-1.0, 1.5, 4.2], [2.6, 0.9, 0.9], { r: 1.0, k: 0.9 })], figs: [fg] });
}

// ================================================================== SHOT 32B (86.06-87.02) the box is empty
function s32B(t, lt) {
  // FIX 2 (32B): a new camera on the officer's hands (director's allowance): 1.3 m from the box, at his chest height, looking down at it; the box
  // 0.40 m wide = ~310 px; both mittens hold its side faces at the frame scale there (k = px per m x MPP), entering from the bottom edge.
  const e = lt / 0.96, K = cam([lerp(0.12, 0.10, e), lerp(0.80, 0.78, e), lerp(5.50, 5.44, e)], [0, 0.15, 4.50], lerp(1030, 1070, e));
  const flap = ezr(t, 86.46, 86.70);
  const lift = ezr(t, 86.06, 86.36), turn = ezr(t, 86.36, 86.46), km = kAt(K, [0, 0.15, 4.5]);
  const mit = (sd) => { const w = S.proj(K, [sd * 0.215, 0.13, 4.42]), side = w[0] < 540 ? -1 : 1;   // the side on SCREEN (looking -z puts +x left): each arm comes up its own side
    return HR.edgeArm({ who: "bomb", root: [w[0] + side * 300, 2150], wrist: [w[0], w[1] - 30 * lift + 8 * turn * side], elbow: [w[0] + side * 230, w[1] + 520], pose: "grip", k: km, id: "bomb.32B." + sd }); };
  const s = S.tunnel(K, t, { mode: "NIGHT", bomb: "empty", flap, cones: [cone([0.3, 0.55, 7.4], [0, 0.2, 4.5], { r: 0.45 })] });
  return s + HR.lit(mit(-1) + mit(1), "night", t, 1);
}

// ================================================================== SHOT 33 (87.02-89.01) flashback: the robbers slide down their tunnel
function s33(t, lt) {
  // FIX 2 (33): the camera at the bottom of the slope, 0.3 m over the planks, tilted up 9 deg so the tunnel recedes into the middle of the frame: the lib
  // crawl is a front view (boots nearest, the bag on the chest, the head lifted), so each robber slides down toward the lens feet first and leaves
  // under the frame bottom. Each body is drawn in front of the pine frames within 1.4 m of its boots (bias -1.4): from this low eye the cross beam
  // (0.72 m) passes over him, never across his body. Timing as the spec: each passes in 0.5 s from t0 (the old window was 0.275 s, 23 m/s).
  const e = lt / 1.99, K = cam([0.12, 0.30, lerp(9.00, 8.80, e)], [0, 1.75, 0], lerp(760, 800, e));
  const seq = [["sil2", 87.10], ["planner", 87.55], ["talker", 88.00], ["sil1", 88.45]], fgs = [];
  let sw = 0.3;
  seq.forEach(([w, t0], i) => {
    const uu = ramp(t, t0, t0 + 0.5); if (t < t0 || uu >= 1) { if (uu >= 1) sw = Math.max(sw, 0.3 + 0.7 * Math.exp(-(t - (t0 + 0.5)) / 0.7)); return; }
    sw = Math.max(sw, 1);
    const near = ez(ramp(t, t0, t0 + 0.40)), out = ramp(t, t0 + 0.40, t0 + 0.5);   // 5.5 -> 0.9 m (head ~230 px), then down past the lens
    const depth = lerp(5.5, 0.9, near), z = K.C[2] - depth, p = [0.0 + 0.04 * (i - 1.5), -0.9 * out * out, z], k = kAt(K, [p[0], 0, z]);
    const svg = HR.crawl(w, { phase: ez(uu), k, id: w + ".33" });
    const g = place(K, p, k, svg, "flashback", t); if (g) fgs.push({ at: [p[0], 0, z], svg: g, bias: -1.4 });
  });
  return S.tunnel(K, t, { mode: "FLASHBACK", bulbs: true, swing: sw, figs: fgs });
}

// ================================================================== SHOT 34 (89.01-92.98) flashback: the storm drain, the boats, the motor starts
function s34(t, lt) {
  const f1 = ezr(t, 90.40, 91.40), drift = ez(ramp(t, 91.40, 92.98));
  // FIX 2 (34): the push ends OUTSIDE boat 1 (the spec end C (-1.60, 1.30, -0.20) stood inside the boat between the Planner and the Wig: the Wig's head
  // filled the frame): C (-3.00, 1.70, -2.20), 2.6 / 3.5 / 3.8 m from the Planner / Wig / Talker, all three in frame, T y 1.52 keeps their eyes at y >= 780.
  const K = cam(v3(v3([-4.00, 1.90, -0.60], [-3.80, 1.85, -0.55], ramp(t, 89.01, 90.40)), [-3.00, 1.70, -2.20], f1), v3([1.00, 1.00, 0.60], [-1.15, 1.52, 0.30], f1), lerp(lerp(700, 1400, f1), 1450, drift));
  const move = t >= 92.25 ? 0.2 * (t - 92.25) : 0, dip = t >= 89.40 ? -0.03 * Math.sin(Math.PI * clamp((t - 89.40) / 0.5)) : 0;
  const b1 = [-0.7 + move, 0.75, 0.3], b2 = [2.5 + move, 0.75 + dip, 0.1], fl = 0.85, fgs = [];
  const seat = (who, x, z, o, boat, st = "flashback", kM = 1) => { const p = [x, fl, z], k = kAt(K, p) * kM, g = place(K, p, k, o.svg ? o.svg(k) : HR.boat(who, { ...o, k }), st, t); if (g) fgs.push({ at: p, svg: g, boat }); };
  // Planner: kneeling in the stern, profile; one long pull on the cord 91.43-91.78 (on "two rubber"), motor catches 91.80, sits 92.10, hand on the tiller 92.30
  const cord = t < 91.43 ? 0 : t < 91.78 ? ezr(t, 91.43, 91.78) : 1 - ezr(t, 91.78, 92.10);
  const pl = t < 92.10 ? { cord } : { tiller: true };
  seat("planner", b1[0] - 1.25, b1[2], pl, 1);   // kneeling in the stern, beside the outboard
  seat("wig", b1[0] + 0.15, b1[2], { q: 0.3 }, 1);
  seat("talker", b1[0] + 0.75, b1[2], { q: 0.3 }, 1);
  // boat 2: SIL2 seated, SIL1 steps off the plank ramp into the boat at 89.40
  seat("sil2", b2[0] + 0.6, b2[2], { q: 0.3 }, 2);
  const w1 = ezr(t, 89.01, 89.40);
  if (t < 89.40) { const p = [lerp(0.5, b2[0] - 0.4, w1), lerp(1.05, fl + dip, w1), lerp(0.85, b2[2], w1)], k = kAt(K, p), svg = HR.silhouette(HR.cast("sil1", { k, walk: (lt * 1.1) % 1, stride: 60, id: "sil1.34" })), g = place(K, p, k, svg, "flashback", t); if (g) fgs.push({ at: p, svg: g, bias: 0 }); }
  else seat("sil1", b2[0] - 0.4, b2[2], { q: 0.3 }, 2);
  return S.drain(K, t, { boat1: b1, boat2: b2, exhaust: t >= 91.80, figs: fgs });
}

// ================================================================== SHOT 35 (92.98-96.36) the boats glide under a street grate, police light stripes the faces
function s35(t, lt) {
  const tr = 1.2 * lt, e = lt / 3.38;
  const K = cam([4.00 + tr, 1.95, 0.20], [1.60 + tr, 1.50, 0.20], lerp(2100, 2200, e));   // FIX 2 (35): T y 1.10 -> 1.50 (the view tilts up 9 deg): the picture moves down ~250 px, the Talker's eyes y 660 -> >= 780, all three faces in frame
  // FIX-D1 11: seats lowered 0.25 m so the heads sit at tube height + 0.6 m (was 0.9 m over the tube, all three exactly behind each other at camera height), and the row staggered +-0.28 m across the boat so the Wig and the Planner show beside / above the Talker
  const slide = clamp((t - 94.68) / 0.9), fgs = [], bx1 = 1.80 + tr, fl = 0.60;
  // ducks: Wig 94.55, Planner 94.65, Talker 94.75 (last and least 0.6), each over 0.2 s; the Talker lifts first 95.70, the others 95.95
  const du = (t0, t1, a = 1) => a * ezr(t, t0, t0 + 0.2) * (1 - ezr(t, t1, t1 + 0.25));
  const seat = (who, x, o, st, dz = 0) => { const p = [x, fl, 0.20 + dz], k = kAt(K, p), g = place(K, p, k, HR.boat(who, { ...o, k }), st, t); if (g) fgs.push({ at: p, svg: g, bias: -0.6 }); };
  seat("talker", bx1 + 0.45, { q: -0.2, duck: du(94.75, 95.70, 0.6) }, "flashback");
  seat("wig", bx1 - 0.45, { q: -0.2, duck: du(94.55, 95.95), wigHand: t > 94.5 && t < 95.9 }, "flashback", -0.28);
  seat("planner", bx1 - 1.25, { q: -0.2, duck: du(94.65, 95.95), tiller: true }, "flashback", 0.25);
  return S.drain(K, t, { grate: true, grateAt: 0.8 + tr, shaftsAt: [3.0 + tr, 0.8 + tr], slide, boat2: [-2.0 + tr, 0.75, 0.05], boat1: [bx1, 0.75, 0.20], rimBoat2: true, figs: fgs });
}

// ================================================================== SHOT 36 (96.36-99.20) flashback: the manhole, the robbers climb out into the van
function s36(t, lt) {
  const e = lt / 2.84, K = cam(v3([-2.20, 0.90, -2.60], [-2.00, 0.85, -2.20], e), [0.50, 0.50, 0.80], lerp(1500, 1580, e));
  const fgs = [], rimC = { c: [0.4 * ramp(t, 96.36, 97.96) * 0 + 0.4 * Math.max(0, ramp(t, 96.36 + 0.64, 97.96)), 0, 0], r: 0.33 };
  // SIL2: head + shoulders rise 97.60-98.10, climbs out 98.22-98.50, turns 98.35, takes a bag 98.40-98.70, walks to the van door, gone 98.80
  const yS = kf(t, [[97.60, -1.50], [98.10, -0.95], [98.22, -0.90], [98.50, 0]]);
  const aside = 0.55 * ezr(t, 98.22, 98.50), xS = t < 98.70 ? aside : lerp(0.55, 1.15, ez((t - 98.70) / 0.35)), zS = t < 98.70 ? 0 : lerp(0, -0.95, ez((t - 98.70) / 0.35));
  const dog = ezr(t, 96.90, 97.30), door = 1 - ramp(t, 98.80, 99.15);
  const mk = (who, p, o, clip, st) => { const k = kAt(K, p), g = place(K, p, k, o.svg ? o.svg(k) : HR.cast(who, { ...o, k }), st, t); return g ? { at: p, svg: g, clip, rim: rimC, bias: 0 } : null; };
  if (t >= 97.60 && t < 98.95) {
    const bag = t >= 98.70 ? S.duffelSvg({ state: "full" }) : "";
    const hold = bag ? `<g transform="translate(0 ${-0.42 * 740}) scale(0.5)">${bag}</g>` : "";
    const g = mk("sil2", [xS, yS, zS], { svg: (k) => HR.silhouette(HR.cast("sil2", { k, q: t > 98.35 ? 0.6 : 0, e: { turn: t > 98.35 ? 0.5 : 0 }, held: hold, id: "sil2.36" })) }, yS < -0.02 ? "rim" : undefined, "flashback"); if (g) fgs.push(g);
  }
  // the Planner's cap rises behind him 98.40-98.70 (clipped at the rim), then follows to the van
  if (t >= 98.40 && t < 98.95) {
    const yP = kf(t, [[98.40, -1.62], [98.70, -1.20], [98.78, -0.4], [98.95, 0]]), xP = t < 98.80 ? 0 : lerp(0, 1.0, ez((t - 98.80) / 0.2)), zP = t < 98.80 ? 0 : lerp(0, -0.95, ez((t - 98.80) / 0.2));
    const g = mk("planner", [xP, yP, zP], { svg: (k) => HR.silhouette(HR.cast("planner", { k, q: 0.3, id: "pl.36" })) }, yP < -0.02 ? "rim" : undefined, "flashback"); if (g) fgs.push(g);
  }
  if (t >= 98.40 && t < 98.70) { const u = ez((t - 98.40) / 0.30), bp = [lerp(0, aside - 0.15, u), lerp(-0.3, 0.7, u), 0], bk = kAt(K, bp), bq = S.proj(K, bp); if (bq) fgs.push({ at: bp, svg: `<g transform="translate(${n1(bq[0])} ${n1(bq[1])}) scale(${n1(bk * 0.5 * 1000) / 1000})">${HR.silhouette(S.duffelSvg({ state: "full" }), "#1b1e2c")}</g>`, clip: bp[1] < 0 ? "rim" : undefined, rim: rimC, bias: 0.05 }); }
  return S.manhole(K, t, { lid: ramp(t, 96.36, 97.96), dogHead: dog, door, figs: fgs });
}

// ================================================================== SHOT 37 (99.20-103.67) the wife finds a photo and a ticket in the jacket
function s37(t, lt) {
  const f1 = ezr(t, 101.44, 102.24), dr = ramp(t, 102.24, 103.67) * 0.05;
  const K = cam(v3([0.40, 1.35, 0.00], [0.10, 1.40, 0.50], f1), v3([-0.70, 0.95, 1.90], [-0.40, 1.45, 1.40], f1), lerp(lerp(1600, 1680, ramp(t, 99.2, 101.44)), 1800, f1) + 40 * dr);
  const wp = [-0.40, 0, 1.40], k = kAt(K, wp), q = S.proj(K, wp), H = HR.castH("wife"), G = HR.figGeo("wife", H);
  // the jacket pocket in the world -> the card px of her figure
  const pk = S.proj(K, [-0.75, 0.85, 1.80]) || [q[0] - 150, q[1] - 700], pc = [(pk[0] - q[0]) / k, (pk[1] - q[1]) / k];
  const chest = [-0.07 * H, G.shY + 0.20 * H], up = [-0.04 * H, G.shY + 0.17 * H];
  const into = ezr(t, 99.20, 100.40), out = ezr(t, 100.40, 100.90), close = ezr(t, 102.83, 103.43);
  const hand = t < 100.40 ? [lerp(-0.1 * H, pc[0], into), lerp(G.waist, pc[1], into)] : [lerp(pc[0], chest[0], out), lerp(pc[1], chest[1], out)];
  const hh = t < 100.90 ? hand : [lerp(chest[0], up[0], ezr(t, 100.90, 100.97)), lerp(chest[1], up[1], ezr(t, 100.90, 100.97))];
  const faceT = t < 100.40 ? "finds" : t < 102.83 ? "finds" : "hard";
  const look = t < 100.40 ? [-0.5, 0.6] : t < 101.2 ? [-0.3, 0.7] : t < 101.5 ? [-0.6, 0.6] : t < 101.9 ? [0.3, 0.7] : t < 102.3 ? [-0.6, 0.6] : t < 102.83 ? [0.2, 0.3] : t < 103.43 ? [0.1, 0.0] : [0.1, 0];
  const arms = [{ to: hh, elbow: [-0.17 * H, G.waist - 0.04 * H], pose: t < 102.83 ? "palm" : "grip" }, "down"];
  const body = HR.cast("wife", { q: 0.5, k, arms, e: { ...HR.FACES.wife[faceT === "hard" ? 1 : 0][1], look, ...(t > 103.0 ? { lid: 0.35 } : {}) }, id: "wife.37" });
  const fg = { at: wp, svg: place(K, wp, k, body, "kitchen", t), bias: 0 };
  let s = S.kitchen(K, t, { lift: 0, gamt: 0.64, figs: [fg] });
  // the photo + ticket in her hand (frame px), from 100.40; buckle in 2 creases as the hand closes
  if (t >= 100.40) { const hf = [q[0] + hh[0] * k, q[1] + hh[1] * k]; s += `<g transform="translate(${n1(hf[0] - 225 + 60)} ${n1(hf[1] - 367 + 60)})">` + S.photoTicket({ crumple: close, place: { x: 225, y: 367, rot: -8 + 14 * close, scale: 1 - 0.15 * close } }) + `</g>`; }
  return s;
}

// ================================================================== SHOT 38 (103.67-106.98) the wife calls the police
function s38(t, lt) {
  const e = lt / 3.31, K = cam([lerp(-0.20, -0.25, e), 1.50, lerp(0.75, 0.70, e)], [-1.45, 1.45, 1.20], lerp(1400, 1480, e));
  const wp = [-0.95, 0, 1.00], k = kAt(K, wp), q = S.proj(K, wp), H = HR.castH("wife"), G = HR.figGeo("wife", H);
  const lift = ezr(t, 103.70, 104.00), toEar = ezr(t, 104.80, 105.10);
  const wall = [0.20 * H, G.shY + 0.10 * H], keys = [-0.20 * H, G.shY - 0.04 * H], ear = [0.10 * H, G.chin + 0.02 * H], hold = [0.14 * H, G.shY + 0.22 * H], fist = [-0.10 * H, G.shY + 0.30 * H];
  const lh = t < 104.80 ? [lerp(wall[0], hold[0], lift), lerp(wall[1], hold[1], lift)] : [lerp(hold[0], ear[0], toEar), lerp(hold[1], ear[1], toEar)];
  const press = (() => { for (let i = 0; i < 7; i++) { const a = 104.00 + i * 0.114; if (t >= a && t < a + 0.11) return Math.sin(Math.PI * (t - a) / 0.11); } return 0; })();
  const dl = ezr(t, 104.00, 104.10), undl = ezr(t, 104.80, 105.00);
  const rh = t < 104.80 ? [lerp(fist[0], keys[0], dl) + 6 * press, lerp(fist[1], keys[1], dl) + 14 * press] : [lerp(keys[0], fist[0], undl), lerp(keys[1], fist[1], undl)];
  const mouths = [0, 0.7, 0.2, 1.0];
  const speak = t >= 105.64 && t < 106.68, ms = speak ? Math.floor((t - 105.64) / 0.26) % 4 : 0;
  const blink = t > 105.40 && t < 105.52 ? 1 : 0;
  const fe = { ...HR.FACES.wife[1][1], look: t < 104.80 ? [-0.5, 0.6] : [0.1, 0], ...(speak ? { mouth: "hard", mw: 0.2, mh: 0.05 + 0.1 * mouths[ms], oral: 1 } : {}), ...(t < 105.40 ? { blink: 0, lid: 0.35 } : blink ? { blink: 1 } : {}) };
  const arms = [{ to: rh, elbow: [-0.17 * H, G.waist - 0.04 * H], pose: t < 104.80 ? "pin" : "grip", press }, { to: lh, elbow: [0.17 * H, G.waist - 0.04 * H], pose: "phone", handset: { col: "#e8e0cc", cord: true } }];
  const body = HR.cast("wife", { q: -0.5, k, arms, e: fe, id: "wife.38" });
  const fg = { at: wp, svg: place(K, wp, k, body, "kitchen", t), bias: 0 };
  let r = S.kitchen(K, t, { lift: 0, gamt: 0.64, cord: t >= 103.70 ? 1 : 0, figs: [fg] });
  if (t >= 104.80) { const hf = [q[0] + rh[0] * k, q[1] + rh[1] * k]; r += `<g transform="translate(${n1(hf[0] - 225)} ${n1(hf[1] - 367 - 40)})">` + S.photoTicket({ crumple: 1, place: { x: 225, y: 367, rot: 12, scale: 0.55 } }) + `</g>`; }
  return r;
}

// ================================================================== SHOT 39 (106.98-109.85) the arrest, the bag splits, the money
function s39(t, lt) {
  const f2 = ezr(t, 108.11, 109.85), f1c = v3([-1.40, 1.30, -1.60], [-1.40, 1.30, -1.60], 0);
  const K = cam(f1c, v3([0.20, 1.10, 0.40], [0.30, 0.10, 0.40], f2), lerp(2100, 1500, eo(ramp(t, 108.11, 109.85))));
  const fgs = [];
  const walk = ez(ramp(t, 106.98, 107.40));
  const hx = lerp(0.10, 0.12, walk), hz = lerp(0.20, 0.30, walk);
  // FIX-D1 12: P3's blank chest panel of the vest (#8fb8e0, a 250 x 90 px bright box) takes the vest's own colour: no bright patch on the chest
  const mk = (who, p, o, st = "noon") => { const k = kAt(K, p), sv = HR.cast(who, { ...o, k }), g = place(K, p, k, who === "p3" ? sv.replace(/#8fb8e0/g, "#1d2850") : sv, st, t); if (g) fgs.push({ at: p, svg: g, bias: 0 }); };
  const still = t >= 108.60;
  const Hh = HR.castH("husband"), Gh = HR.figGeo("husband", Hh);
  const bagFall = ezr(t, 107.70, 108.10);
  const strap = t < 107.70 ? S.duffelSvg({ state: "full" }) : "";
  const hp = [hx, 0, hz], hk = kAt(K, hp);
  const tw = ezr(t, 107.40, 107.70) * (1 - ezr(t, 108.40, 108.60));
  const hold = t < 107.70 ? `<g transform="translate(${-0.05 * Hh} ${Gh.shY + 0.1 * Hh}) scale(0.476)">${strap}</g>` : "";
  const hs = HR.cast("husband", { back: true, k: hk, walk: still ? undefined : (lt * 1.8) % 1, stride: 70, e: { turn: 0.4 * tw, pitch: still ? 14 : 0 }, held: hold, id: "husband.39" });
  { const g = place(K, hp, hk, hs, "noon", t); if (g) fgs.push({ at: hp, svg: g, bias: 0 }); }
  const g1 = ezr(t, 107.08, 107.38), g2 = ezr(t, 107.08, 107.38);
  mk("p3", [lerp(-1.0, -0.40, g1), 0, lerp(-0.4, 0.0, g1)], { q: 0.4, walk: t < 107.38 ? (lt * 0.9) % 1 : undefined, stride: 40 });
  mk("p4", [lerp(1.2, 0.60, g2), 0, lerp(1.4, 0.70, g2)], { q: -0.4, walk: t < 107.38 ? (lt * 0.9 + 0.4) % 1 : undefined, stride: 40 });
  if (t >= 107.70 && t < 108.10) { const u = (t - 107.70) / 0.40, bp = [lerp(hx - 0.1, 0.40, u), lerp(1.3, 0, u * u), lerp(hz, 0.60, u)], bk = kAt(K, bp), bq = S.proj(K, bp); if (bq) fgs.push({ at: bp, svg: `<g transform="translate(${n1(bq[0])} ${n1(bq[1])}) rotate(${n1(-70 * u)}) scale(${n1(bk * 0.476 * 1000) / 1000})">${HR.lit(S.duffelSvg({ state: "full" }), "noon", t, bk)}</g>`, bias: 0 }); }
  // FIX-D1 12: S.arrest draws its 90 pavement dapple patches (#6a7aa0 0.3 / #fff2c8 0.5) AFTER the figures, so they lay a white glare over the officers' legs: those patches (and only those) are dropped from the set's output
  return S.arrest(K, t, { bundles: Math.max(0, t - 108.10), pigeons: t - 108.15, figs: fgs }).replace(/<path d="[^"]*" fill="#(?:6a7aa0|fff2c8)" opacity="0\.(?:3|5)"\/>/g, "");
}

// ================================================================== SHOT 40 (109.85-112.82) the poem in an evidence bag
function s40(t, lt) {
  const u = ez((0.74 * lt) / 2.2), z = lerp(1.0, 1.12, u), rot = 5 * u;
  const ev = S.evidence(0.74 * lt, {});
  // the bag's top-right corner (bag units 240, 6) in frame px: translate(540,1040) scale(z) rotate(rot) [ (x-125) 3.6, (y-175) 3.6 ]
  const a = rot * Math.PI / 180, bx = (240 - 125) * 3.6 * z, by = (6 - 175) * 3.6 * z, cx = 540 + bx * Math.cos(a) - by * Math.sin(a), cy = 1040 + bx * Math.sin(a) + by * Math.cos(a);
  const rel = ezr(t, 111.09, 111.60), grab = t < 111.09 ? 0 : rel, out = [140 * grab, -260 * grab];
  const wr = [cx + 30 + out[0], cy - 30 + out[1]];
  const hand = t < 111.60 ? HR.edgeArm({ who: "p2", root: "right", wrist: wr, elbow: [wr[0] + 170, wr[1] - 20], pose: t < 111.09 ? "pinch" : "open", k: 4.2, id: "p2.40" }) : "";
  return ev + HR.lit(hand, "night", t, 1);
}

// ================================================================== SHOT 41 (112.82-116.30) the last grate
function s41(t, lt) { return wrapZoom(S.lastGrate(lt, {}), lerp(1.0, 1.06, lt / 3.48), 540, 1000); }

// ------------------------------------------------------------------ shot table
const SHOT = { "24": s24, "25": s25, "26": s26, "27": s27, "28": s28, "29": s29, "30": s30, "31": s31, "32A": s32A, "32B": s32B, "33": s33, "34": s34, "35": s35, "36": s36, "37": s37, "38": s38, "39": s39, "40": s40, "41": s41 };
export function drawShot(id, t, lt) {
  S.resetIds(); HR.setTime(t);
  if (!SHOT[id]) throw new Error("heist-rio-b: shot " + id + " not written");
  return SHOT[id](t, lt);
}

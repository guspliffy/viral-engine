// Iron Mike Malloy board, PART 3b slice 1: S51b, S52, S53, S54 (99.55-105.95 s at 1x). Builder p3b-1, 4 Dec 2026.
// Spec: SHOT-SPEC-P3.md S51b-S54 + notes. Contract: BOARD-CONTRACT.md. One owner: this file. No lib edits.
// Local helpers (lib gaps): wallShadows (the four back-wall shadows, projected onto the z 0.03 wall plane, as a barSet actor), pxShadows (S53, screen px),
// figAct (a kit figure as a barSet actor, dark-backed for the foreground four), slump (local copy of slumpPose for the stool at 0.76 m),
// shoes (S54 shoes + trouser cuffs + their shadows), gasLampAt (set A draws no gas lamp: propGasLamp card at the spec pixel), stairSteps (lit steps 4-9 in the doorway),
// crutchLean (crutch leaned on the bar).
// Captions: SHOT-SPEC-P3 has no CAP lines; y 330 (above the 640 face line), phrases from section 0. Mike is lifted 0.27 m on the stool (kit seat pose rests the pelvis 0.55 m up).
import { barSet, mkCam } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor, CAM_INFO } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { dolly } from "../../../../tools/svg2d/lib/crime-malloy-out.mjs";
import { drawFigure, stand, sitToStand, layer } from "../../../../tools/svg2d/lib/kit.mjs";
import { joints } from "../../../../tools/svg2d/lib/kit/body.mjs";
import { proj, P3 } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, undertakerCh, fruitCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const mix = (a, b, q) => a + (b - a) * q;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 330;
const MC = mikeCh("C", { crutch: false }), TONY = tonyCh(), RED = redCh(), UT = undertakerCh(), FRUIT = fruitCh();
const HM = { mike: 0.47, tony: 1.72 / 3.2, red: 1.85 / 4.1, undertaker: 2.0 / 4.45, fruit: 1.62 / 3.0 };   // metres per head height (hh), from malloy-p3a.mjs
const LIFT = 0.27, GLASS = { w: 130, h: 170, fill: "#E9B676" };
// LIB GAP: mkCam's right vector is mirrored (world +x lands on the screen LEFT when looking toward the back wall); the spec's pixels
// (Mike right, stair left) assume +x right, so every camera here is flipped through flipX (K.r negated; yawFor reads K.r, so figures stay correct).
const flipX = (K) => ({ ...K, r: K.r.map((v) => -v) });
// world floor point at screen x sx and depth d along the view axis
const placeAt = (K, sx, d) => { const lat = (sx - 540) * d / K.f3, p = [0, 1, 2].map((i) => K.C[i] + K.f[i] * d + K.r[i] * lat); return [p[0], 0, p[2]]; };
// aim a camera so the world point P lands on screen (sx, sy): the spec pixels win over the table cameras (T is moved, C and f3 stay)
function aimAt(C, T0, f3, P, sx, sy) {
  let T = T0.slice();
  for (let it = 0; it < 30; it++) { const K = flipX(mkCam(C, T, f3)), q = proj(K, P); if (!q) break; const dist = Math.hypot(T[0] - C[0], T[1] - C[1], T[2] - C[2]), ex = q[0] - sx, ey = q[1] - sy;
    T = T.map((v, i) => v + K.r[i] * ex * dist / f3 - K.u[i] * ey * dist / f3); }
  return flipX(mkCam(C, T, f3));
}
const MIKEHEAD = [2.2, 1.39, 2.15];
const yawFor = (K, fx, fz) => Math.atan2(fx * K.r[0] + fz * K.r[2], -(fx * K.f[0] + fz * K.f[2])) * 180 / Math.PI;

// ---------------------------------------------------------------- Mike on the stool (barSet actor)
const seated = () => sitToStand(5, { seat: 1.55, dir: "down", t0: 0, dur: 1 }, "mike");
function handsAt(pose, L, R_) { pose.hands = { ...pose.hands, ...(L ? { L: { ...pose.hands.L, ...L } } : {}), ...(R_ ? { R: { ...pose.hands.R, ...R_ } } : {}) }; return pose; }
// S54 slump: copy of slumpPose (scenes/malloy-mike-sheet.mjs) with the bar top at (1.07 - LIFT) m in Mike's own hh; both forearms on the bar, glass in the LEFT mitten
function slump(e, bubble, exprS) {
  const base = seated(), BARY = (1.07 - LIFT) / HM.mike + 0.08;
  const p = layer(base, { pitch: 55, bend: 20, head: { nod: -70 * e, tilt: 25 * e, yaw: 0 } }, e);
  const mixH = (a, b, q) => ({ at: a.at.map((v, i) => v + (b.at[i] - v) * q), elbow: a.elbow ? a.elbow.map((v, i) => v + (b.elbow[i] - v) * q) : b.elbow });
  const hl = { at: [0.3, BARY, 1.15], elbow: [0.5, BARY + 0.1, 0.35] }, hr = { at: [-0.26, BARY, 0.95], elbow: [-0.5, BARY + 0.1, 0.3] };
  p.hands = { L: { ...base.hands.L, ...mixH(base.hands.L, hl, e), pose: "grip", glass: GLASS }, R: { ...base.hands.R, ...mixH(base.hands.R, hr, e), pose: "relax" } };
  p.expr = { s: exprS, bar: true, bubble };
  return p;
}
function mikeAct(K, x, pose, yawDeg, id) {
  return { at: [2.2, LIFT, 2.15], sort: [2.2, 0.6, 2.15], bias: -0.05, draw: (ctx) => {
    const at = { x: ctx.S[0], y: ctx.S[1], k: ctx.k * HM.mike, yaw: yawDeg, owner: "mikeC" + id };
    const j = joints(MC, pose, at).Jp.head; if (x.faceR) x.K.face(j[0], j[1], x.faceR * at.k);
    return drawFigure(MC, pose, at);
  } };
}
// a kit figure as an actor; dark = the foreground four (dark backs)
function figAct(ch, prop, pose, at3, yawDeg, id, dark = 0, extra = {}) {
  return { at: at3, ...extra, draw: (ctx) => {
    const at = { x: ctx.S[0], y: ctx.S[1], k: ctx.k * HM[prop], yaw: yawDeg, owner: id };
    let s = ctx.shadow(0.3, 0.2, 0.4) + drawFigure(ch, pose, at);
    if (extra.onHead) extra.onHead(joints(ch, pose, at).Jp.head, at.k);
    return dark ? `<g style="filter:brightness(${dark}) saturate(0.6)">${s}</g>` : s;
  } };
}

// ---------------------------------------------------------------- the four shadows (silhouettes in unit height: x +-, y 0..1)
function sil(kind) {
  const body = [[-0.09, 0], [0.09, 0], [0.11, 0.45], [0.16, 0.76], [0.14, 0.82], [0.05, 0.84], [0.05, 0.87], [-0.05, 0.87], [-0.05, 0.84], [-0.14, 0.82], [-0.16, 0.76], [-0.11, 0.45]];
  const ell = (cx, cy, rx, ry) => Array.from({ length: 14 }, (_, i) => [cx + rx * Math.cos(i / 14 * 2 * Math.PI), cy + ry * Math.sin(i / 14 * 2 * Math.PI)]);
  const polys = [body, ell(0, 0.91, 0.06, 0.06)];
  if (kind === "tall") polys.push([[-0.095, 0.945], [0.095, 0.945], [0.06, 0.95], [0.058, 1.0], [-0.058, 1.0], [-0.06, 0.95]]);
  if (kind === "bowler") polys.push(ell(0, 0.955, 0.075, 0.04), [[-0.1, 0.945], [0.1, 0.945], [0.1, 0.958], [-0.1, 0.958]]);
  if (kind === "derby") polys.push([[-0.09, 0.95], [0.09, 0.95], [0.065, 1.0], [-0.065, 1.0]], [[-0.11, 0.945], [0.11, 0.945], [0.11, 0.956], [-0.11, 0.956]]);
  if (kind === "cap") polys.push(ell(0, 0.95, 0.065, 0.04), [[0.0, 0.945], [0.12, 0.945], [0.12, 0.955], [0.0, 0.958]]);
  return polys;
}
const SIL = [{ k: "bowler", H: 1.70 }, { k: "derby", H: 1.85 }, { k: "tall", H: 1.92 }, { k: "cap", H: 1.66 }];   // Tony, Red, Undertaker, Fruit Man
const path = (pts) => "M" + pts.map((p) => p.map(n).join(",")).join("L") + "Z";
// S52: world wall plane z 0.03; (xc, sx, sy, mul) per shadow; every point goes through proj(K, ...)
function wallShadows(K, items, op = 0.86) {
  let d = "";
  for (const it of items) { if (it.a <= 0.01) continue; const sh = SIL[it.i]; let g = "";
    for (const pl of sil(sh.k)) { const pts = pl.map(([px, py]) => proj(K, [it.xc + px * sh.H * it.sx, py * sh.H * it.sy + it.y0, 0.03])); if (pts.some((p) => !p)) continue; g += path(pts); }
    d += `<path d="${g}" fill="#2e1c14" fill-opacity="${n(op * it.a)}" fill-rule="nonzero"/>`; }
  return d;
}
// S53: the same silhouettes in screen px; base at y0, height H, lean px at the head (skew toward the centre)
function pxShadows(items, op = 0.9) {
  let d = "";
  for (const it of items) { const sh = SIL[it.i]; let g = "";
    for (const pl of sil(sh.k)) { g += path(pl.map(([px, py]) => [it.x + px * it.H + it.lean * py * py, it.y0 - py * it.H])); }
    d += `<path d="${g}" fill="#241610" fill-opacity="${op}" stroke="#241610" stroke-width="3" stroke-linejoin="round"/>`; }
  return d;
}

// ================================================================ S51b 99.55-100.68 Murphy looks up the stair (A9b, L)
const gasLampAt = (x, y, sc, fl) => {
  const gl = `<defs><radialGradient id="glw51"><stop offset="0" stop-color="#FFE7A0" stop-opacity="${n(0.75 * fl)}"/><stop offset="0.4" stop-color="#D9A94A" stop-opacity="${n(0.4 * fl)}"/><stop offset="1" stop-color="#D9A94A" stop-opacity="0"/></radialGradient></defs>`;
  return gl + `<circle cx="${n(x - 20)}" cy="${n(y - 10)}" r="${n(210 * (0.85 + 0.15 * fl))}" fill="url(#glw51)" style="mix-blend-mode:screen"/><g transform="translate(${n(x)} ${n(y)}) scale(${n(sc)})">${R.propGasLamp({ lean: 11, lit: 1, flick: fl })}</g>`;
};
function stairSteps(K, glow) {   // lit steps 4-9 climbing away from the doorway on the left wall (clip = the opening)
  const open = P3(K, [[-3.385, 0, 2.6], [-3.385, 0, 3.4], [-3.385, 2.1, 3.4], [-3.385, 2.1, 2.6]]); if (!open) return "";
  let s = `<clipPath id="st51"><path d="${path(open)}"/></clipPath><g clip-path="url(#st51)"><path d="${path(open)}" fill="#1a0f0b"/>`;
  for (let i = 0; i < 6; i++) { const x0 = -3.4 - 0.3 * i, x1 = x0 - 0.3, y = 0.15 + 0.22 * i, y1 = y + 0.22;
    const tread = P3(K, [[x0, y, 2.62], [x0, y, 3.38], [x1, y, 3.38], [x1, y, 2.62]]), riser = P3(K, [[x1, y, 2.62], [x1, y, 3.38], [x1, y1, 3.38], [x1, y1, 2.62]]);
    if (tread) s += `<path d="${path(tread)}" fill="#E0A458" fill-opacity="${n(0.8 * glow * (0.6 + i * 0.07))}" stroke="#2A1B16" stroke-width="3"/>`;
    if (riser) s += `<path d="${path(riser)}" fill="#4A2E1C" fill-opacity="0.9" stroke="#2A1B16" stroke-width="3"/>`; }
  return s + "</g>";
}
const S51b = {
  id: "51b", at: 99.55, end: 100.68,
  fn: (u, x) => {
    const K = flipX(dolly(camFor("A9b"), 0.06 * E(u / 1.13), CAM_INFO.A9b.T));
    const fl = u < 0.65 ? 1 : u < 0.8 ? mix(1, 0.8, (u - 0.65) / 0.15) : u < 0.95 ? mix(0.8, 1, (u - 0.8) / 0.15) : 1;
    const look = u < 0.15 ? [0.2, -0.1] : [mix(0.2, -0.8, ramp(u, 0.15, 0.45)), mix(-0.1, -0.8, ramp(u, 0.15, 0.45))];
    const brow = ramp(u, 0.15, 0.45), mouth = ramp(u, 0.85, 1.0);
    const pose = { ...stand(u + 1, { contra: 1 }, "red"), expr: { s: "cold", a: 0.2 + 0.6 * brow, look } };
    const step = E(u / 1.13) * 0.06;   // the one step toward the stair
    const red = { at: [-1.4 - step, 0, 4.6], draw: (ctx) => { const at = { x: ctx.S[0], y: ctx.S[1], k: ctx.k * HM.red, yaw: yawFor(K, -1, -0.05), owner: "red51b" }; const hd = joints(RED, pose, at).Jp.head; x.K.face(hd[0], hd[1], 0.75 * at.k); return ctx.shadow(0.3, 0.2, 0.4) + drawFigure(RED, pose, at); } };
    const cx = 300, cy = 600;
    return barSet(K, u, { light: "L", exposure: 1.9, actors: [red] }) + stairSteps(K, fl) + gasLampAt(cx, cy, 0.62, fl)
      + `<rect width="1080" height="1920" fill="#2A1204" opacity="${n(0.16 * (1 - ramp(u, 0.5, 0.9)))}"/>`;
  },
};

// ================================================================ S52 100.68-102.34 the four close in (A7, T [2.2,1.7,0.0], L)
const S52 = {
  id: "52", at: 100.68, end: 102.34, cap: cap(CY, "That night sent four of them to the|electric chair."),
  fn: (u, x) => {
    const K = dolly(aimAt([0.2, 1.45, 4.4], [2.2, 1.7, 0.0], 950, MIKEHEAD, 760, 1020), 0.08 * E(u / 1.66), [2.2, 1.7, 0.0]);   // spec: A7 with T [2.2, 1.7, 0.0], re-aimed so his head lands at (760, 1020)
    const lift = ramp(u, 0.12, 0.92), step = ramp(u, 0.27, 0.47), lh = mix(0.8, 1.9, lift);
    const pos = [[40, 1.75], [290, 1.7], [540, 1.7], [1030, 1.8]].map(([sx, d]) => { const p = placeAt(K, sx, d - 0.12 * step); return [p[0], p[2]]; });   // Tony, Red, Undertaker, Fruit Man (left to right)
    const fid = ["tony", "red", "undertaker", "fruit"], chs = [TONY, RED, UT, FRUIT];
    const men = chs.map((ch, i) => figAct(ch, fid[i], stand(u + i, { contra: i % 2 }, fid[i]), [pos[i][0], 0, pos[i][1]], yawFor(K, 0.12, -1), "m52" + i, 0.3));
    // shadows climb the back wall; the fourth joins on "four" (u 0.81)
    const sc = 1.0 + 0.5 * lift, items = [0, 1, 2, 3].map((xc, i) => ({ i, xc: 0.05 + xc * 0.7 + 0.1 * step, sx: 1.0 + 0.15 * lift, sy: sc, y0: 0, a: i < 3 ? ramp(u, 0.1 + i * 0.05, 0.4 + i * 0.05) : ramp(u, 0.74, 0.9) }));
    const gq = proj(K, [1.2, 1.6, 0.03]) || [540, 600], gw = ramp(u, 0.1, 0.9);
    const glow = `<defs><radialGradient id="gw52"><stop offset="0" stop-color="#F2B45A" stop-opacity="${n(0.5 * gw)}"/><stop offset="1" stop-color="#F2B45A" stop-opacity="0"/></radialGradient></defs><ellipse cx="${n(gq[0])}" cy="${n(gq[1])}" rx="760" ry="620" fill="url(#gw52)" style="mix-blend-mode:screen"/>`;
    const shadow = { at: [1.4, 1.2, 0.5], sort: [1.4, 1.2, 0.5], draw: () => glow + wallShadows(K, items, 0.93) };
    const mike = mikeAct(K, x, { ...handsAt(seated(), { pose: "grip", glass: GLASS }, null), expr: "tired" }, yawFor(K, 0.0, -1), "52");
    mike.draw0 = mike.draw;
    return barSet(K, u, { light: "L", exposure: 2.0, lantern: [pos[2][0] + 0.38, lh, pos[2][1] - 0.2], actors: [shadow, mike, ...men] });
  },
};

// ================================================================ S53 102.34-103.97 his shadow swallowed, he toasts nobody (A7c, L)
const S53 = {
  id: "53", at: 102.34, end: 103.97,
  fn: (u, x) => {
    const K = dolly(aimAt([1.2, 1.5, 3.4], [2.1, 1.5, 0.0], 1000, MIKEHEAD, 700, 1050), 0.08 * E(u / 1.63), [2.1, 1.5, 0.0]);   // A7c re-aimed so his head lands at (700, 1050)
    const close = ramp(u, 0.06, 0.56), raise = ramp(u, 0.86, 1.1) * (1 - ramp(u, 1.3, 1.6) * 0), sip = ramp(u, 1.36, 1.5);
    const gl = { at: [0.46, mix(1.28, 2.15, raise) - 0.25 * sip, mix(-0.2, 0.62, raise)], elbow: [0.7, mix(1.0, 1.55, raise), mix(-0.3, 0.1, raise)] };
    const pose = { ...handsAt(seated(), { ...gl, pose: "grip", glass: GLASS }, null), expr: raise > 0.5 ? { s: "proud", a: 0.6 } : "tired" };
    const mike = mikeAct(K, x, pose, yawFor(K, 0.12, -1), "53");
    const yb = (proj(K, [2.1, 0, 0.03]) || [0, 1000])[1];
    const H = 900, base = Math.min(yb, 1100);
    // his own small shadow on the back-bar wall (560, 760), then the four close over it from the frame edges
    const own = { i: 1, x: 560, y0: 905, H: 330, lean: 0 };
    const fin = [[225, 14], [420, 10], [660, -10], [855, -14]], o = (1 - close) * 380, dirn = [-1, -1, 1, 1];
    const who = [0, 1, 2, 3];
    const fours = fin.map(([fx, lean], i) => ({ i: who[i], x: fx + dirn[i] * o, y0: base + 120, H, lean }));
    const shadow = { at: [1.4, 1.2, 0.5], sort: [1.4, 1.2, 0.5], draw: () => pxShadows([own], 0.72) + pxShadows(fours, 0.9)
      + `<defs><linearGradient id="arch53" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0f0b" stop-opacity="0.8"/><stop offset="1" stop-color="#1a0f0b" stop-opacity="0"/></linearGradient></defs><rect x="200" y="0" width="680" height="${n(760)}" fill="url(#arch53)" opacity="${n(0.7 * close)}"/>` };
    return barSet(K, u, { light: "L", exposure: 2.0, actors: [shadow, mike] });
  },
};

// ================================================================ S54 103.97-105.95 he passes out, four pairs of shoes (A11h, L)
function crutchLean(K, dx) {
  const a = proj(K, [1.78, 0.0, 1.78]), b = proj(K, [1.84, 1.02, 1.5]); if (!a || !b) return "";
  const nrm = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(...nrm) || 1, w = 9;
  return `<g transform="translate(${n(dx)} 0)"><path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="#2A1B16" stroke-width="${w + 6}" stroke-linecap="round"/><path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="#B8894A" stroke-width="${w}" stroke-linecap="round"/>`
    + `<path d="M${n(b[0] - nrm[0] / l * 26)},${n(b[1] - nrm[1] / l * 26)} L${n(b[0] + nrm[0] / l * 26)},${n(b[1] + nrm[1] / l * 26)}" stroke="#2A1B16" stroke-width="16" stroke-linecap="round"/></g>`;
}
function shoesAt(K, u) {
  // four pairs, left, bottom, right, bottom-right of the stool (2.2, 2.15); each steps in over 0.12 s, 0.1 s apart from u 1.58
  const goal = [[1.35, 2.0], [2.15, 3.05], [3.05, 2.35], [2.85, 3.1]], from = [[0.2, 2.0], [2.15, 5.4], [5.2, 2.35], [5.2, 3.9]];
  let s = "";
  goal.forEach(([gx, gz], i) => {
    const q = E((u - (1.58 + 0.1 * i)) / 0.14); if (q <= 0) return;
    const px = mix(from[i][0], gx, q), pz = mix(from[i][1], gz, q), lift = Math.sin(q * Math.PI) * 0.06;
    const fx = 0.16 * (i % 2 ? 1 : -1);
    for (const sd of [-1, 1]) {
      const fp = [px + sd * 0.11, 0, pz], sh = [fp[0] + (2.2 - fp[0]) * 0.55, 0.004, fp[2] + (2.15 - fp[2]) * 0.55];
      const f0 = proj(K, [fp[0], lift, fp[2] - 0.12]), f1 = proj(K, [fp[0], lift, fp[2] + 0.17]), c0 = proj(K, [fp[0], lift + 0.5, fp[2] + 0.0]), s0 = proj(K, [sh[0], 0.004, sh[2]]), s1 = proj(K, fp);
      if (!f0 || !f1 || !c0) continue;
      const wd = Math.abs(f1[1] - f0[1]) * 0.38 + 14;
      if (s0 && s1) s += `<path d="M${n(s1[0])},${n(s1[1])} L${n(s0[0] - 12)},${n(s0[1])} L${n(s0[0] + 12)},${n(s0[1])}Z" fill="#241610" opacity="0.45"/>`;
      s += `<path d="M${n(f1[0] - wd * 0.42)},${n(f1[1] - 6)} L${n(c0[0] - wd * 0.4)},${n(c0[1])} L${n(c0[0] + wd * 0.4)},${n(c0[1])} L${n(f1[0] + wd * 0.42)},${n(f1[1] - 6)}Z" fill="#3A3A4A" stroke="#2A1B16" stroke-width="6" stroke-linejoin="round"/>`;
      s += `<ellipse cx="${n((f0[0] + f1[0]) / 2)}" cy="${n((f0[1] + f1[1]) / 2)}" rx="${n(wd * 0.55)}" ry="${n(Math.abs(f1[1] - f0[1]) * 0.55 + 6)}" fill="#1E1614" stroke="#2A1B16" stroke-width="6"/>`;
      void fx;
    }
  });
  return s;
}
const S54 = {
  id: "54", at: 103.97, end: 105.95, cap: cap(CY, "Mike passed out at the bar.|They carried him to Murphy's room."),
  fn: (u, x) => {
    const K = flipX(dolly(camFor("A11h"), 0.10 * E(u / 1.98), CAM_INFO.A11h.T));
    const e = ramp(u, 0.13, 0.53), bub = u < 0.93 ? 0 : u < 1.28 ? 1.2 * E((u - 0.93) / 0.35) : 0;
    const pose = slump(e, bub, u < 0.4 ? "tired" : "sleep");
    x.faceR = 0.75;
    const mike = mikeAct(K, x, pose, yawFor(K, 0, -1) + 0, "54");
    const slide = u > 1.62 && u < 1.9 ? 2 * E((u - 1.62) / 0.12) : u >= 1.9 ? 2 : 0;
    return barSet(K, u, { light: "L", exposure: 2.0, actors: [mike] }) + crutchLean(K, slide) + shoesAt(K, u);
  },
};

export const shots = [S51b, S52, S53, S54];

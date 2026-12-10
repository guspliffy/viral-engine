// Rawhead slice P1-B: shots 3 and 4 (board 5.64-15.32 s). Spec: rawhead/design/SHOT-SPEC-P1.md shots 3, 4 (director, 10 Dec 2026).
// FIX-1 (10 Dec 2026): shot 3 = low floor tracking cameras along the door bottom (lookCam/cam3), arm clip = two boxes (low-camera safe), noBars() cuts near-plane set lines; shot 4b = Tom small on the stairs + candle stub, door large, crack swing 0.10->0.16, red glint on "told one".
//   shot 3 (L03, 5.64-11.78): 3a floorHeel (heel + the door gap) -> 3b macro on the gap -> 3c heel close; fingers slide out under the door
//          toward the heel and stop 80 cm out on "lie". Shot 4 (L04, 11.78-15.32): 4a the foot snatches up + the hand slides back,
//          4b slitPeek: the bones heap through the crack, the swinging candle pool lands on the 7 blue jug pieces on "told one".
// TIMES: spec beats are on the spec's shot starts (3: 5.47, 4: 11.58); timing.json starts are 5.64 / 11.78, so every beat that is not tied
//   to a word moves by +0.17 (shot 3) / +0.20 (shot 4); word beats use x.word (the P1 rule of the shared brief).
// THE ARM: legend-rawhead-arm.mjs beat "under" (reach 17 so each of its three creeps is the spec's 5 cm), drawn through a camera whose
//   project / poly / depth map the arm's own plan (its fixed dir (-0.45, 0.89)) onto the spec's line (west along y ~ 92) and slide it along
//   that line: the slide 21 -> 80 cm (9.30-"lie") and the shot-4 withdrawal are plan translations; the lib's own scratch lines are cut out
//   of its svg and redrawn fixed on the floor (3 per pull, 5 cm). Lib time = a warp of board time: its three pulls sit on the words.
// Tom: the stock child (people lib) seen from the shin down: a mask fades him out above mid-shin (spec NOT: no body above mid-shin).
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RA from "../../../../tools/svg2d/lib/legend-rawhead-arm.mjs";
import { LK, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { candleStub } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { tom, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { resetIds as resetStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const FR = 1 / 30, D2R = Math.PI / 180;

// ---------------------------------------------------------------- world numbers (SPEC WHERE)
const HEEL = [148, 62, 25], FWD = [-1, 0], HH = 26;       // Tom's heel on tread1, facing west (down the flight)
const EXIT = 258, LANE_Y = 83, SD = [-1, 0.11];            // the hand leaves under the door at x 258 and runs west along y ~ 92
const SDn = (() => { const m = Math.hypot(...SD); return [SD[0] / m, SD[1] / m]; })();
const LU = (() => { const m = Math.hypot(-0.45, 0.89); return [-0.45 / m, 0.89 / m]; })();
const PHI = Math.atan2(SDn[1], SDn[0]) - Math.atan2(LU[1], LU[0]);
const CP = Math.cos(PHI), SP = Math.sin(PHI);
const TIP0 = 4;                                            // lib tip (reach 17: 2, 7, 12, 17) + 4 = the spec's d (6, 11, 16, 21)

// ---------------------------------------------------------------- tip distance d(t) (SPEC, shot 3 + 4)
// pulls on the words "cupboard", "stairs", "on" (0.20 s each), the even slide 9.30 -> "lie", the withdrawal 31 cm/s from 11.95
function dOf(t, x) {
  const s0 = x.word("L03", "cupboard"), s1 = x.word("L03", "stairs"), s2 = x.word("L03", "on"), lie = x.word("L03", "lie");
  const a0 = x.t0 + 0.23, s = [s0, s1, s2];
  let d = lerp(-3, 6, sm(seg(t, a0, a0 + 8 * FR)));
  s.forEach((q) => { d += 5 * sm(seg(t, q, q + 0.2)); });
  d += 59 * seg(t, 9.30, lie);
  const w0 = 11.95; if (t > w0) d -= Math.min(31 * (t - w0), 85);
  return d;
}
// board time -> the lib's own beat time (pulls on the words; nail slide from a0; after the third pull a held 3.4; retraction after 3.7)
function tauOf(t, x) {
  const c0 = 0.8, cyc = 26 * FR, p = (i) => c0 + i * cyc + 16 * FR;
  const a0 = x.t0 + 0.23, q = [x.word("L03", "cupboard"), x.word("L03", "stairs"), x.word("L03", "on")];
  const K = [[a0 - 0.5, 0.0], [a0, 0.2], [q[0], p(0)], [q[0] + 0.2, p(0) + 6 * FR], [q[1], p(1)], [q[1] + 0.2, p(1) + 6 * FR], [q[2], p(2)], [q[2] + 0.2, p(2) + 6 * FR], [q[2] + 0.5, 3.4]];
  if (t >= K[K.length - 1][0]) return t < 11.95 ? 3.4 : 3.4 + clamp((t - 11.95) / 0.8) * 0.9;
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]));
  return 3.4;
}
// the lib's own tip reach r(tau) (copy of underPose, reach 17): the offset that makes the tip = d
function rLib(tau) {
  const step = (17 - 2) / 3, c0 = 0.8, cyc = 26 * FR; let r = lerp(-5, 2, sm(seg(tau, 0.2, 0.2 + 8 * FR)));
  for (let i = 0; i < 3; i++) { const tc = tau - c0 - i * cyc; if (tc <= 0) break; const reach = seg(tc, 0, 16 * FR); r = 2 + step * (i + reach * 0.9 + 0.1 * sm(reach)); }
  if (tau > 3.7) r -= 16 * seg(tau, 3.7, 4.5);
  return r;
}
// a camera whose points go through: lib plan -> rotate about the exit by PHI -> slide `off` cm along the lane
function mapCam(c, off) {
  const M = (p) => { const dx = p[0] - EXIT, dy = p[1] - LANE_Y; return [EXIT + CP * dx - SP * dy + SDn[0] * off, LANE_Y + SP * dx + CP * dy + SDn[1] * off, p[2]]; };
  const o = Object.create(c);
  o.project = (p) => c.project(M(p)); o.depth = (p) => c.depth(M(p)); o.poly = (P, zn) => c.poly(P.map(M), zn);
  return o;
}
const lanePt = (d, lat = 0, h = 0) => [EXIT + SDn[0] * d - SDn[1] * lat, LANE_Y + SDn[1] * d + SDn[0] * lat, h];
// the three pale scratch lines of each pull, fixed on the floor (3 x 5 cm, #c9b99a 30 %)
function scratches(c, t, x) {
  const q = [x.word("L03", "cupboard"), x.word("L03", "stairs"), x.word("L03", "on")], d0 = [2, 7, 12].map((v) => v + TIP0 - 1.5);
  let s = "";
  q.forEach((q0, i) => { if (t < q0 + 0.05) return; const u = sm(seg(t, q0, q0 + 0.2));
    [-2.6, 0, 2.6].forEach((lat, j) => { const a = c.project(lanePt(d0[i] + 0.3 * j, lat)), b = c.project(lanePt(d0[i] + 0.3 * j + 5 * u, lat));
      s += `<path d="M${a.x.toFixed(1)},${a.y.toFixed(1)}L${b.x.toFixed(1)},${b.y.toFixed(1)}" stroke="#c9b99a" stroke-width="${Math.max(2.5, 0.35 * a.s).toFixed(1)}" stroke-linecap="round" opacity="0.5" fill="none"/>`; }); });
  return s;
}
function theArm(c, t, x) {
  const tau = tauOf(t, x), off = dOf(t, x) - rLib(tau);
  const cc = mapCam(c, off);
  RA.resetIds();
  const a = RA.arm(LK, cc, tau, "under", { exit: EXIT, reach: 17, mask: false });
  const re = /<path d="M[^"]*" stroke="[^"]*" stroke-width="[^"]*" stroke-linecap="round" opacity="0\.55" fill="none"\/>/g;
  // clip (FIX-1, low cameras): the union of two boxes' six faces: the floor slab in front of the door (x 60-300, y 83-camera, z 0-10)
  // and the gap window under the leaf (x 250-298, y 70-83, z 0-4); c.poly clips each face at the near plane
  const box = (x0, x1, y0, y1, z0, z1) => [[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]];
  const faces = [...box(60, 300, LANE_Y, Math.max(LANE_Y + 6, c.C[1] - 2), 0, 10), ...box(250, 298, 70, LANE_Y, 0, 4)];
  const cl = faces.map((f) => c.poly(f, 2)).filter((q) => q && q.length > 2);
  const id = "p1bclip", body = a.back.replace(re, "");
  return `<clipPath id="${id}">${cl.map((q) => `<path d="M${q.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L")}Z"/>`).join("")}</clipPath>` + scratches(c, t, x) + `<g clip-path="url(#${id})">${body}</g>`;
}

// ---------------------------------------------------------------- Tom's foot (stock child, rest pose, west-facing), fading out above mid-shin
const TOM = tom(), AT = actor(TOM, { dir: 1 });
function facingYaw(c) {   // stock yaw of a figure facing FWD in this camera (negative = faces screen left)
  const f = [Math.cos(c.yawDeg * D2R), Math.sin(c.yawDeg * D2R)], rt = [-f[1], f[0]];
  const ang = Math.acos(clamp(-(FWD[0] * f[0] + FWD[1] * f[1]), -1, 1)) / D2R, side = FWD[0] * rt[0] + FWD[1] * rt[1];
  return side < 0 ? -ang : ang;
}
function tomFoot(c, t, o = {}) {
  const A = [HEEL[0] + FWD[0] * 0.25 * HH, HEEL[1] + FWD[1] * 0.25 * HH, HEEL[2]], p = c.project(A), k = HH * p.s;
  const breath = 0.5 * Math.sin(2 * Math.PI * 0.3 * t) * p.s, lift = o.lift ?? 0;
  const top = c.project([HEEL[0], HEEL[1], HEEL[2] + 22]), mid = c.project([HEEL[0], HEEL[1], HEEL[2] + 12]);
  resetStock();
  const pose = o.pose ?? AT.rest(0).pose;
  const fig = drawPerson(TOM, pose, { x: p.x, y: p.y + breath - lift, k, yaw: o.yaw ?? facingYaw(c) });
  const gid = "p1btg", mid2 = mid.y - lift, top2 = top.y - lift;
  return `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${top2.toFixed(1)}" x2="0" y2="${mid2.toFixed(1)}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${gid}m" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="6000"><rect x="-2000" y="-2000" width="5000" height="6000" fill="url(#${gid})"/></mask></defs><g mask="url(#${gid}m)">${fig}</g>`;
}

// ---------------------------------------------------------------- frame
function lights(c, t, flames) {
  const lv = (n) => Math.max(0.05, LT.level(n, t));
  return pools(LK, c, t, flames.map((f) => ({ ...f, k: (f.want / lv(f.light)) })));
}
const camOf = (view, p, over) => { const c = RS.cam(view, p, over); c.yawDeg = (over?.yaw ?? RS.VIEWS[view].yaw); return c; };
const FIRE = { light: "fire", plan: [455, 210, 45], want: 0.3 };

// ---- FIX-1: low floor tracking cameras along the door bottom (the arm is the picture; nails >= 200 px)
function dSm(t, x) { let s = 0; for (let i = -2; i <= 2; i++) s += dOf(t + 0.2 * i, x); return s / 5; }
function lookCam(C, T, F) {
  const dx = T[0] - C[0], dy = T[1] - C[1], dz = T[2] - C[2];
  const yaw = Math.atan2(dy, dx) / D2R, pitch = -Math.atan2(dz, Math.hypot(dx, dy)) / D2R;
  return camOf("floorHeel", 0, { C, yaw, pitch, F, push: [F, F] });
}
const tipPt = (d, h = 2) => lanePt(d, 0, h);
function cam3(t, x, sub) {
  const d = Math.max(dSm(t, x), -3), p = tipPt(d), q = sub === "a" ? seg(t, x.t0, x.t0 + 2.03) : sub === "b" ? seg(t, x.t0 + 2.03, x.t0 + 4.43) : seg(t, x.t0 + 4.43, x.t1);
  if (sub === "a") { const T = tipPt(Math.max(d, 0) * 0.5, 2); return lookCam([T[0] + 6, T[1] + 30, 4], T, lerp(1250, 1320, q)); }
  if (sub === "b") { const T = tipPt(d + 2, 2); return lookCam([T[0] + 16, T[1] + 22, 3], T, lerp(1400, 1480, q)); }
  const T = [(p[0] + HEEL[0]) / 2, (p[1] + HEEL[1]) / 2, 8]; return lookCam([p[0] + 34, p[1] + 30, 5], T, lerp(1300, 1380, q));
}
function shot3(t, x) {
  const a = x.t0, c1 = a + 2.03, c2 = c1 + 2.4;      // 3a 5.64-7.67, 3b 7.67-10.07, 3c 10.07-11.78
  const sub = t < c1 ? "a" : t < c2 ? "b" : "c";
  return frame(cam3(t, x, sub), t, x, { crack: 0.6, hasTom: sub === "c" });
}
// FIX-1: lib set lines that pass the near plane come out as 70-500 px round-capped bars (the "dark diagonal slab"): cut them from the svg
const noBars = (svg) => svg.replace(/<path d="[^"]*" stroke="[^"]*" stroke-width="(\d+(?:\.\d+)?)" stroke-linecap="round" fill="none" opacity="[\d.]+"\/>/g, (m, w) => (+w > 60 ? "" : m));
function frame(c, t, x, o) {
  RS.resetIds(); LK.mood(0.6); resetStock();
  const r = RS.room(LK, c, t, { crack: o.crack ?? 0.6, lip: 0 });
  const arm = theArm(c, t, x);
  const flames = [{ light: "candleTom", plan: [140, 55, 112], want: 0.6, r: 85, core: 28 }, { ...FIRE, r: 110, core: 30 }];
  const tomSvg = o.hasTom ? tomFoot(c, t, o.tom || {}) : "";
  return LK.defs() + noBars(r.back) + noBars(r.inside) + arm + noBars(r.leaf) + tomSvg + lights(c, t, flames) + LK.grade() + LK.vignette() + LK.grain(Math.floor(t * 30));
}

function shot4(t, x) {
  const a = x.t0, c1 = a + 1.04;                     // 4a 11.78-12.82 (3c camera continued), 4b 12.82-15.32 (2.5 s)
  if (t < c1) {
    const p = tipPt(80), T = [(p[0] + HEEL[0]) / 2, (p[1] + HEEL[1]) / 2, 8], c = lookCam([p[0] + 34, p[1] + 30, 5], T, lerp(1380, 1420, seg(t, a, c1)));
    const lift = sm(seg(t, a + 0.07, a + 0.27)) * 700;
    const jolt = t >= a + 0.07 && t < a + 0.17 ? (t < a + 0.13 ? 4 : -4) : 0;
    const f = frame(c, t, x, { crack: 0.6, hasTom: true, tom: { lift } });
    return jolt ? `<g transform="translate(0,${jolt})">${f}</g>` : f;
  }
  return slitPeek(t, x, c1);
}
// FIX-1 shot 4b: Tom small on the stairs with his candle stub, the cupboard door large; the crack breathes (swing 0.10 -> 0.16), a thin red glint in it on "told one"
function slitPeek(t, x, c1) {
  const p = seg(t, c1, x.t1), c = lookCam([300 + 6 * p, 215, 55], [240, 70, 55], lerp(1000, 1060, p));
  RS.resetIds(); LK.mood(0.6); resetStock();
  const swing = 0.10 + 0.06 * sm(p) + 0.008 * Math.sin(2 * Math.PI * (t - c1) / 1.3);
  const crack = 0.6, r = RS.room(LK, c, t, { crack, swing, lip: 0 }), sm2 = RS.slitMask(c, crack, swing);
  const told = x.word("L04", "told"), one = x.word("L04", "one") ?? told + 0.45;
  const g = sm(seg(t, told, told + 0.2)) * (0.8 + 0.2 * Math.sin(2 * Math.PI * (t - told) / 0.5));
  const glint = g > 0.01 ? sm2.wrap(`<path d="${sm2.d}" fill="#d0222c" opacity="${(0.85 * g).toFixed(2)}"/><path d="${sm2.d}" fill="#ff8a70" opacity="${(0.25 * g * sm(seg(t, one - 0.1, one + 0.2))).toFixed(2)}"/>`) : "";
  // Tom (stock child, rest pose) on tread 3, the candle stub on tread 4
  const g3 = RS.GEO.tread(3), g4 = RS.GEO.tread(4), P3 = c.project([(g3.x0 + g3.x1) / 2, 40, g3.top]), P4 = c.project([(g4.x0 + g4.x1) / 2 + 4, 60, g4.top]);
  const breath = 0.4 * Math.sin(2 * Math.PI * 0.3 * t) * P3.s;
  const tomSvg = drawPerson(TOM, AT.rest(0).pose, { x: P3.x, y: P3.y + breath, k: HH * P3.s, yaw: facingYaw(c) });
  const sf = RS.surfaces(c), lean = 4 * Math.sin(2 * Math.PI * t * 1.7) + 3 * Math.sin(2 * Math.PI * t * 0.9);
  const candle = candleStub({ id: "s4stub", k: P4.s, t, state: "lean", leanDeg: lean, lit: 1, on: sf.tread4, x: P4.x });
  const flames = [{ light: "candleTom", plan: [(g4.x0 + g4.x1) / 2 + 4, 60, g4.top + 8], want: 0.8, r: 80, core: 30 }, { ...FIRE, r: 110, core: 30 }];
  return LK.defs() + noBars(r.back) + noBars(r.inside) + glint + tomSvg + candle + noBars(r.leaf) + noBars(r.front) + lights(c, t, flames) + LK.grade() + LK.vignette() + LK.grain(Math.floor(t * 30));
}

export const shots = [{ shot: 3, draw: shot3 }, { shot: 4, draw: shot4 }];

// The Lusca, slice p1a: shots 1 (SPLIT: the hook, frame 0 with the crowd) and 2 (LINE: his fingers, the pale fingertips, the fish, the snatch, they close on nothing).
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as SEA from "../../../../tools/svg2d/lib/legend-lusca-sea.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene, persons, leapFish } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { limbsOf } from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import { mitten, smoothD, INK, inkW } from "../../../../tools/svg2d/lib/folklore/stock/draw.mjs";
import { leanOver, stiffSit } from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const P = persons(), Ab = actor(P.boy, { dir: 1 }), Apl = actor(P.papa, { dir: -1 });
let CUR = null;   // the ctx of the frame being drawn
const toHH = (at, p, d = 1) => [d * (p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
function hands(A, st, pts, u, pose = "hold") {
  const at = st.at;
  for (const [S, p] of Object.entries(pts)) st = reachTo(A, { ...st, Y: st.Y ?? st.yaw }, S, (tt) => toHH(at, typeof p === "function" ? p(tt) : p), { t: u, t0: -100, t1: 1e9, ramp: 0.3, step: false, lean: 0, pose, reach: 0.97 });
  return { ...st, at };
}
const f1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180, TAU = 2 * Math.PI;

// ---------------------------------------------------------------- the boy's open hand (the stock mitten has no fingers): thumb + four fingers on the stock wrist
// openHand([x, y] wrist, dir deg (90 = fingers hang down), L px (wrist -> middle fingertip), k, o { side (+1: the thumb on the right when the fingers hang down), t (ripple), spread 1, curl 0..1 }) -> { svg, tips }
const SKIN = P.boy.def?.colors ?? {};
function openHand(w, dir, L, k, o = {}) {
  const c = Math.cos(dir * D2R), s = Math.sin(dir * D2R), sd = o.side ?? 1, sp = o.spread ?? 1, cu = o.curl ?? 0, tt = o.t ?? 0;
  const q = (u, v) => [w[0] + L * (c * u + s * v * sd), w[1] + L * (s * u - c * v * sd)];   // u along the hand, v toward the thumb
  // four fingers: [base u, base v, length, angle toward the thumb, width], each trails and bends a little on its own
  const F = [[0.5, 0.165, 0.4, 9, 0.118], [0.525, 0.055, 0.46, 2, 0.122], [0.515, -0.055, 0.42, -5, 0.117], [0.48, -0.155, 0.32, -13, 0.102]];
  const limb = (bu, bv, len, a0, wd, bend) => { const A = [], B = [], n = 6; let u = bu, v = bv, a = a0; const pts = [[u, v, a]]; for (let i = 1; i <= n; i++) { a = a0 + bend * i / n; u += len / n * Math.cos(a * D2R); v += len / n * Math.sin(a * D2R); pts.push([u, v, a]); }
    pts.forEach(([x, y, r], i) => { const h = wd / 2 * [1, 1.02, 1.0, 1.04, 0.98, 0.9, 0.6][i], ex = i === n ? 0 : 0; A.push(q(x - Math.sin(r * D2R) * h + ex, y + Math.cos(r * D2R) * h)); B.push(q(x + Math.sin(r * D2R) * h, y - Math.cos(r * D2R) * h)); });
    const e = pts[n], tip = q(e[0] + 0.03 * Math.cos(e[2] * D2R), e[1] + 0.03 * Math.sin(e[2] * D2R)); return { pts: [...A, tip, ...B.reverse()], tip, nail: [q(pts[5][0] + 0.004, pts[5][1]), e[2]], mid: q(pts[3][0], pts[3][1]), ang: e[2], kn: pts[2] }; };
  const fs = F.map(([u, v, l, a, wd], i) => limb(u, v, l * (1 - 0.42 * cu), a * sp + 2.2 * Math.sin(TAU * 0.55 * tt - 0.7 * i), wd, -3 * (i - 1.2) * (1 - cu) + 5 * Math.sin(TAU * 0.55 * tt - 0.9 - 0.7 * i)));
  const th = limb(0.17, 0.13, 0.4 * (1 - 0.2 * cu), 40 * sp + 3 * Math.sin(TAU * 0.55 * tt + 1), 0.135, -22);
  const palm = [q(-0.03, -0.125), q(0.12, -0.15), q(0.3, -0.2), q(0.47, -0.215), q(0.555, -0.155), q(0.565, 0), q(0.56, 0.13), q(0.5, 0.228), q(0.36, 0.225), q(0.2, 0.2), q(0.08, 0.145), q(-0.03, 0.125)];
  const iw = 2 * inkW(k) * 0.8, dP = smoothD(palm, true, 0.35), all = [th, ...fs].map((f) => smoothD(f.pts, true, 0.35)), skin = o.skin, shade = o.shade;
  let svg = `<g stroke="${INK}" stroke-width="${f1(iw)}" stroke-linejoin="round">` + [...all, dP].map((d) => `<path d="${d}" fill="${INK}"/>`).join("") + "</g>" + [...all, dP].map((d) => `<path d="${d}" fill="${skin}"/>`).join("");
  // one soft shade down the little-finger side, the knuckle ticks, the lines between the fingers, the nails
  svg += `<path d="${smoothD([q(-0.03, -0.125), q(0.12, -0.15), q(0.3, -0.2), q(0.47, -0.215), q(0.54, -0.17), q(0.42, -0.12), q(0.2, -0.07), q(-0.03, -0.05)], true, 0.3)}" fill="${shade}" opacity=".7"/>`;
  const lw = f1(Math.max(1.4, 0.02 * k)), seg = (a, b, w2 = lw, col = INK) => `<path d="M${f1(a[0])},${f1(a[1])} L${f1(b[0])},${f1(b[1])}" stroke="${col}" stroke-width="${w2}" stroke-linecap="round" fill="none"/>`;
  for (const v of [0.11, 0.0, -0.105]) svg += seg(q(0.5, v * 0.96), q(0.57, v));
  for (const f of fs) { const a = q(f.kn[0], f.kn[1] - 0.03), b = q(f.kn[0], f.kn[1] + 0.03); svg += seg(a, b, lw, shade); }
  for (const f of [...fs, th]) svg += `<ellipse cx="${f1(f.nail[0][0])}" cy="${f1(f.nail[0][1])}" rx="${f1(0.036 * L)}" ry="${f1(0.028 * L)}" transform="rotate(${f1(dir - f.nail[1] * sd)} ${f1(f.nail[0][0])} ${f1(f.nail[0][1])})" fill="${o.nail}"/>`;
  return { svg, tips: fs.map((f) => f.tip), thumb: th.tip };
}
// the stock mitten of one hand taken out of the finished frame (exactly its own paths: the outline, the fill, the shade, the crease)
function noMitten(svg, I, S) {
  const k = I.at.k, lm = limbsOf(I.person, I.pose, I.at)["arm" + S];
  return { lm, k, svg };
}
export const shots = [];

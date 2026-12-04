// Iron Mike Malloy board, PART 1a slice 3: S08, S09, S10 (14.56-19.84 s at 1x). Builder p1a-3, 4 Dec 2026. Spec: SHOT-SPEC-P1.md S08-S10.
// Contract: BOARD-CONTRACT.md. Libs imported directly. One owner: this file.
// Local helpers (lib gaps, no lib edits): figAt (a kit figure placed by its HEAD pixel + head size, used as a barSet actor so
// the bar still hides the legs), slump (copy of slumpPose from scenes/malloy-mike-sheet.mjs), coin/box overlays on the bar top.
// Captions: the spec blocks carry no CAP line: default y 420, splits from BOARD-FINDINGS (L06 and L07).
import { barSet, mkCam } from "../../../../tools/svg2d/lib/crime-malloy-bar.mjs";
import { camFor, CAM_INFO } from "../../../../tools/svg2d/lib/crime-malloy-barcams.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-malloy-room.mjs";
import { drawFigure, joints, stand, sitToStand, layer, reach } from "../../../../tools/svg2d/lib/kit.mjs";
import { mikeCh } from "../../../../tools/svg2d/lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, undertakerCh, fruitCh } from "../../../../tools/svg2d/lib/crime-malloy-cast.mjs";

const E = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const ramp = (u, a, b) => E((u - a) / (b - a));
const ease = (v) => { v = Math.min(1, Math.max(0, v)); return 1 - (1 - v) * (1 - v); };   // ease-out
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const n = (v) => Math.round(v * 100) / 100;
const cap = (y, ph) => ({ x: 540, y, width: 940, ph });
const CY = 420;
const MIKE = mikeCh("A"), TONY = tonyCh(), RED = redCh(), UT = undertakerCh(), FRUIT = fruitCh();
const HM = { mike: 0.47, tony: 1.72 / 3.2, red: 1.85 / 4.1, undertaker: 2.0 / 4.45, fruit: 1.62 / 3.0 };   // metres per head height

// a camera's screen axes (right, forward) in the xz plane, for a yaw that faces a world direction
const axes = (C, T) => { const f = [T[0] - C[0], T[2] - C[2]], l = Math.hypot(f[0], f[1]); return { fw: [f[0] / l, f[1] / l], rt: [f[1] / l, -f[0] / l] }; };
const yawFor = (ax, face) => Math.atan2(face[0] * ax.rt[0] + face[1] * ax.rt[1], -(face[0] * ax.fw[0] + face[1] * ax.fw[1])) * 180 / Math.PI;

// a kit figure placed by the pixel of its head joint: head centre at (hx, hy), k px per head height
function figAt(ch, pose, hx, hy, k, yaw, owner) {
  const j = joints(ch, pose, { x: 0, y: 0, k, yaw }).Jp.head;
  return drawFigure(ch, pose, { x: hx - j[0], y: hy - j[1], k, yaw, owner });
}
// Mike asleep on the bar (copy of slumpPose u 1, seat 1.55 hh)
function slump(u) {
  const base = sitToStand(1 + 3, { seat: 1.55, dir: "down", t0: 0, dur: 1 }, "mike"), e = E(u);
  const p = layer(base, { pitch: 55, bend: 20, head: { nod: -70 * e, tilt: 25 * e, yaw: 0 } }, e);
  p.expr = { s: "sleep", bar: true, bubble: 0.5 + 0.4 * Math.sin(u * 5) };
  return p;
}
const seated = (ch, prop, u, seatM = 0.46) => sitToStand(1 + u, { seat: seatM / HM[prop], dir: "down", t0: 0, dur: 1 }, prop);
const placeProp = (svg, x, y, w, id, rot = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(w / R.PROP_INFO[id].w)})">${svg}</g>`;
const placeSlate = (x, yb, w) => `<g transform="translate(${n(x)} ${n(yb)}) scale(${n(w / R.PROP_INFO.propTabSlate.w)})">${R.propTabSlate({})}</g>`;
// set plate widened: the set's last element is a 1080 px vignette rect and its first a 1080 px ground rect; a camera pan slid their right edge into frame (a hard seam, B6)
const wide = (svg) => svg.replace(/<rect width="1080" height="1920" fill="(#120d0b|url\(#vg[^)]*\))"\/>/g, (_, f) => `<rect x="-700" y="-700" width="2480" height="3320" fill="${f}"/>`);
const camZ = (z, px, py) => ({ z, cx: px - (px - 540) / z, cy: py - (py - 960) / z });   // push about a screen point

export const shots = [];

// ================================================================ S08 14.56-16.56 the bar is broke
{
  const K = mkCam([1.5, 1.6, 2.6], [1.0, 1.4, 1.4], 1100), TONYAT = [0.9, 0, 0.8];   // local: A7 retargeted to the box AND moved in so Tony reads ~300 px (spec px win)
  const HEAD = [430, 820], KT = 300, BOX = [600, 1180];
  shots.push({
    id: "08", at: 14.56, end: 16.56, cap: cap(CY, "Tony Marino's Bronx speakeasy|was going broke."),
    cam: (u) => camZ(1 + 0.10 * E(u / 2.0), BOX[0], BOX[1]),
    fn: (u, x) => {
      const down = u < 1.24 ? 1 : 0, tip = ramp(u, 0.29, 0.55), sig = ramp(u, 1.44, 1.74);
      // Tony: looks into the box (down), then follows the last coin to the right/down (15.80 = u 1.24)
      let pose = stand(u, { contra: 1 }, "tony");
      pose = { ...pose, head: { yaw: u < 1.24 ? 10 : 25 * ramp(u, 1.24, 1.5), tilt: 0, nod: 14 * ramp(u, 0.14, 0.4) }, expr: u < 1.24 ? "grim" : "glare" };
      // both mittens tip the box: grips at the box ends
      const gl = [BOX[0] - 165, BOX[1] - 30 - 20 * tip], gr = [BOX[0] + 165, BOX[1] - 30 - 20 * tip];
      const at0 = { x: 0, y: 0, k: KT, yaw: 0 };
      const j0 = joints(TONY, pose, at0).Jp.head, at = { x: HEAD[0] - j0[0], y: HEAD[1] - j0[1], k: KT, yaw: 0, owner: "tonyS08" };
      pose = layer(pose, { hands: {} }, 0);
      let pl = reach(u, { hand: "L", grip: { px: gl, at }, t0: 0.1, dur: 0.5, pose: "hold", base: pose }, "tony");
      pl = reach(u, { hand: "R", grip: { px: gr, at }, t0: 0.1, dur: 0.5, pose: "hold", base: pl }, "tony");
      pl.expr = pose.expr;
      const s = barSet(K, u, {
        light: "N", exposure: 1.5, actors: [{ at: TONYAT, draw: () => drawFigure(TONY, pl, at) }],
      });
      x.K.face(HEAD[0], HEAD[1], 150);
      // moustache droop is inside the face; the box and the coins ride on top of the hands
      const lift = 6 * tip;
      const boxSvg = `<g transform="translate(${BOX[0]} ${n(BOX[1] + 40 - lift)}) rotate(${n(-5 * tip)}) scale(0.97)"><g transform="translate(-195 0)">${R.propCashBox({ coins: [] })}</g></g>`;
      let co = "";
      // three coins slide out from BEHIND the box mouth (drawn under the box: no pop, B6) (u 0.54-0.9) and rest on the bar top; the last rolls off the near edge at 1.24-1.74
      const rest = [[BOX[0] + 215, BOX[1] + 44], [BOX[0] + 262, BOX[1] + 40], [BOX[0] + 238, BOX[1] + 62]];
      rest.forEach(([cx, cy], i) => {
        const a = 0.54 + i * 0.12, sl = ramp(u, a, a + 0.3);
        let px = BOX[0] + 20 + (cx - BOX[0] - 20) * sl, py = BOX[1] + 10 + (cy - BOX[1] - 10) * sl, rot = 0, vis = 1;
        if (i === 2 && u > 1.24) { const r = ramp(u, 1.24, 1.74); px = cx + 330 * r; py = cy + 40 * r + 210 * r * r * (r > 0.8 ? 1 : 0.2); rot = 540 * r; vis = 1 - ramp(u, 1.62, 1.74); }
        if (vis > 0.02 && u > 0.5) co += `<g opacity="${n(vis)}">${placeProp(R.propCoin({}), px, py, 62, "propCoin", rot)}</g>`;
      });
      const o = co + boxSvg;
      return s + o;
    },
  });
}

// ================================================================ S09 16.56-17.96 Tony blames the old drunk
{
  const K = camFor("A8"), I = CAM_INFO.A8, ax = axes(I.C, I.T), MIKEAT = [2.2, 0, 2.15];
  const KT = 290, TH = [270, 880], MH = [820, 980];   // B6: Tony was 380 px at y 980 (counter across face and torso): smaller and higher, behind the counter
  shots.push({
    id: "09", at: 16.56, end: 17.96,
    cam: (u) => camZ(1 + 0.08 * E(u / 1.4), TH[0] + 40, TH[1] - 30),
    fn: (u, x) => {
      const turnE = ramp(u, 0.24, 0.64), jaw = ramp(u, 0.84, 1.1), nod = 22 * (1 - turnE) + 4 * (1 - jaw);
      let tp = { ...stand(u, { contra: 1 }, "tony"), head: { yaw: -42 * (1 - turnE), tilt: 0, nod }, expr: jaw > 0.5 ? "glare" : "grim" };
      const mp = { ...slump(1), };
      const mk = 74;
      const s = barSet(K, u, {
        light: "N", exposure: 1.5, hide: ["tab"],
        actors: [
          { at: [0.4, 0, 0.8], draw: () => figAt(TONY, tp, TH[0], TH[1], KT, 90, "tonyS09") },
          { at: MIKEAT, bias: -0.05, draw: () => figAt(MIKE, mp, MH[0], MH[1], mk, 75, "mikeS09") },
        ],
      });
      x.K.face(TH[0], TH[1], 145);
      return s + placeSlate(820, 848, 230);
    },
  });
}

// ================================================================ S10 17.96-19.84 four predators turn to Mike
{
  const C = [-2.0, 1.25, 6.4], T = [1.9, 1.2, 2.1], K = mkCam(C, T, 1000), ax = axes(C, T);
  const CEN = [-0.3, 4.5], MK = [2.2, 2.15];
  const men = [   // from the table side, L -> R: head pixel, head px (k), chair, turn start (u = 1x - 17.96), expressions before / after the turn
    { id: "tony", ch: TONY, prop: "tony", hx: 250, hy: 1040, k: 260, chair: [-0.3, 0, 5.2], t0: 1.20, expr: ["scheme", "glare"] },
    { id: "red", ch: RED, prop: "red", hx: 455, hy: 1060, k: 215, chair: [-0.85, 0, 5.0], t0: 0.90, expr: ["grin", "cold"] },
    { id: "ut", ch: UT, prop: "undertaker", hx: 665, hy: 940, k: 205, chair: [-0.3, 0, 3.8], t0: 0.60, expr: ["mourn", "lit"] },
    { id: "fruit", ch: FRUIT, prop: "fruit", hx: 890, hy: 1070, k: 215, chair: [0.25, 0, 5.0], t0: 0.30, expr: ["calm", "calm"] },
  ];
  const wrap = (a) => ((a + 540) % 360) - 180;
  for (const m of men) { m.yaw = yawFor(ax, [CEN[0] - m.chair[0], CEN[1] - m.chair[2]]); m.turn = wrap(yawFor(ax, [MK[0] - m.chair[0], MK[1] - m.chair[2]]) - m.yaw); }
  const MH = [835, 800], mk = 100;   // Mike on the end stool, clear of the Undertaker's hat (B6: was 760,820 at 74 px, hidden)
  const PAN = 40;   // lateral track (spec 120; clamped so Tony stays in frame, B6)
  shots.push({
    id: "10", at: 17.96, end: 19.84, cap: cap(CY, "So they eyed the old drunk|on the end stool."),
    cam: (u) => { const z = 1 + 0.06 * E(u / 1.88), P = [760, 980]; return { z, cx: P[0] - (P[0] - 540) / z + PAN * E(u / 1.88), cy: P[1] - (P[1] - 960) / z }; },
    fn: (u, x) => {
      const wob = u > 1.54 ? 4 * Math.sin(Math.min(1, (u - 1.54) / 0.3) * Math.PI) : 0;
      const mp = { ...slump(1) };
      const actors = men.map((m) => {
        const e = ease((u - m.t0) / 0.35), eyes = ease((u - m.t0 + 0.1) / 0.35);
        const hd = cl(m.turn * e, -80, 80), tw = m.turn * e - hd, ey = cl(m.turn * eyes, -80, 80) - hd;   // the eyes lead the head by 0.1 s (head yaw carries both here)
        const pose = { ...(m.id === "fruit" ? stand(3, { contra: 0 }, "fruit") : seated(m.ch, m.prop, 3)), twist: tw, head: { yaw: hd + 0.3 * (ey > 0 ? Math.min(ey, 10) : Math.max(ey, -10)), tilt: 0, nod: 0 }, expr: eyes > 0.5 ? m.expr[1] : m.expr[0] };
        return { at: m.chair, bias: -0.2, draw: () => figAt(m.ch, pose, m.hx, m.hy, m.k, m.yaw, "s10" + m.id) };
      });
      actors.push({ at: [2.2, 0, 2.15], bias: -0.05, draw: () => `<g transform="rotate(${n(-wob)} ${MH[0]} ${MH[1] + 120})">${figAt(MIKE, mp, MH[0], MH[1], mk, 70, "mikeS10")}</g>` });
      const s = wide(barSet(K, u, { light: "N", exposure: 1.5, actors }));
      for (const m of men) x.K.face(m.hx, m.hy, m.k * 0.6);
      return s;
    },
  });
}

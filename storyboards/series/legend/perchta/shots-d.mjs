// Shots 18-22 (64.46-92.16 s): board builder D. Contract: /tmp/claude-0/perchta/BOARD-CONTRACT.md. Spec: SHOT-SPEC.md shots 18-22.
//   18 Leni's rescue (a out of bed, b window, c bowl hugged, d bowl up)   19 Perchta eats and taps (a weigh, b eat, c tap, d leave)
//   20 the morning (S4 kitchen)   21 the straw reveal   22 the prints to camera (S5 house)
import { L, S, P, PH, lerp, clamp, n, hash, INK, E, ramp, seg, pulse, breath, blinkAt, cam, camFace, pushK, fin, out, W, H } from "./pe-kit.mjs";

const f1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;
// set point -> screen through a set camera {x,y,z}; k is px per cm in the set
const sp = (c, x, y, k = 0) => S.camPt(c, { x, y, k });
// a window of a given length: 0 before a, 1 after b (linear) / eased
const lerpA = (a, b, u) => a + (b - a) * u;
const dark = (a) => `<rect width="${W}" height="${H}" fill="#0a0812" opacity="${f1(clamp(a) * 100) / 100}"/>`;
const clipOut = (id, poly) => `<clipPath id="${id}"><path fill-rule="evenodd" clip-rule="evenodd" d="M-3000,-3000 H5000 V5000 H-3000 Z M${poly.map((p) => p.join(",")).join(" L")} Z"/></clipPath>`;

// the bedroom for shots 18-19 (window open from 65.7: the cold wash fades in with st.window)
// the bedroom door stays OPEN from 7.0 s (Sol round 2 NEW 5): the same angle as shots 5/6, with its light wedge on the floor
const DOOR_OPEN = { door: 1, latch: 1 };
// the walk to the window (Sol round 2 R1-1): three alternating steps R, L, R, 65.22-65.74; the first is still in the air at the cut 65.36. Foot x in 18b set px (feet start side by side at 539)
const STEP = { r1: [65.22, 65.44], l2: [65.42, 65.60], r3: [65.58, 65.74] }, F0 = 539;
function room(c, t, st = {}) { return S.bedroom(c, t, { light: "moonBedWindowOpen", ...DOOR_OPEN, ...st }); }

// ---- raw Leni poses (FIX 1/3, Sol round 1). The family rig (legend-perchta.mjs, builder A's file) only has fixed presets; its pose lookup is spec.poses[st.pose],
//   and pose "constructor" returns Object(st) = st itself, so a whole pose object (view, hip, legs, arms, head, face, props ...) can be passed in st and animated key by key.
//   ASKED of the rig owner: a real hook (st.pv merged over the preset) so this workaround can go. With the preset's own numbers the output is identical (checked).
const RAW = "constructor";
const mixO = (a, b, u) => {
  if (typeof a === "number" && typeof b === "number") return a + (b - a) * u;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => mixO(v, b[i], u));
  if (a && b && typeof a === "object" && typeof b === "object") { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = k in a && k in b ? mixO(a[k], b[k], u) : k in b ? b[k] : a[k]; return o; }
  return u < 0.5 ? a : b;
};
// key poses [[t, obj], ...]: eased between neighbours, held before the first and after the last
const track = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return mixO(ks[i - 1][1], ks[i][1], seg(t, ks[i - 1][0], ks[i][0])); return ks[ks.length - 1][1]; };
// a foot that stays where it is, then moves to its next plant: events [{t0,t1,to,lift}] from x0 (set px along screen x); returns { X, h } (px, cm)
function footAt(x0, evs, t) { let X = x0, h = 0; for (const e of evs) { if (t >= e.t1) { X = e.to; continue; } if (t > e.t0) { const u = seg(t, e.t0, e.t1); X = lerpA(X, e.to, u); h = (e.lift ?? 9) * Math.sin(Math.PI * clamp((t - e.t0) / (e.t1 - e.t0))); } break; } return { X, h }; }
const DEG = Math.PI / 180;
const HEM_SIT = 36;

// ================================================================================================================ SHOT 18
// 18a 64.46-65.36 out of bed | 18b 65.36-66.56 at the window | 18c 66.56-67.16 bowl hugged, lifted | 18d 67.16-70.36 bowl up, facing Perchta
// One continuous move across the cuts (Sol FIX 1 + 3): 64.5-65.0 quilt shoved off, legs swing out, feet plant | 65.0-65.6 stand, two alternating steps (the second lands in 18b) |
// 65.6-65.9 hands open the sash (it swings in) | 65.9-66.3 hands reach through and lift the bowl off the sill | 66.3-66.6 turn | 66.6-67.1 bowl up between Perchta and Sepp.
export function shot18(x) {
  const t = x.t;
  if (t < 65.36) return s18a(x);
  if (t < 66.56) return s18b(x);
  if (t < 67.16) return s18c(x);
  return s18d(x);
}

function s18a(x) {
  const t = x.t, u = x.u;
  const c = { x: 540, y: 1690, z: 1.6 + 0.04 * ramp(u, 0, 0.9) };
  const b = room(c, t, { light: "moonBed", window: 0, qpush: seg(t, 64.5, 64.95) });
  const K = 5.55, FY = 2175, X0 = 505, sn = Math.sin(40 * DEG), cs = Math.cos(40 * DEG);
  const zP = 31, xL = 6.4, xR = -6.4;
  const xLp = X0 + (xL * cs + zP * sn) * K, xRp = X0 + (xR * cs + (zP + 3) * sn) * K;   // where the feet land on the floor (65.0)
  // Sol round 2 R1-1: the first step of the walk (right foot) starts here and is still in the air at the cut (65.36); 18b carries on with the same foot
  const fl = footAt(xLp, [], t), fr = footAt(xRp, [{ t0: STEP.r1[0], t1: STEP.r1[1], to: xRp + 143, lift: 9 }], t);
  const arms = track(t, [
    [64.46, { R: { wr: [-12, 54, 10], hand: "H4", ang: 90, thumb: 1, pole: [-0.5, -0.8, 0.2] }, L: { wr: [8, 58, 26], hand: "H1", ang: 90, pole: [0.5, -0.8, -0.2] } }],
    [64.9, { R: { wr: [-12, 54, 12], hand: "H4", ang: 90, thumb: 1, pole: [-0.5, -0.8, 0.2] }, L: { wr: [8, 50, 44], hand: "H1", ang: 90, pole: [0.5, -0.8, -0.2] } }],
    [65.15, { R: { wr: [-24, 82, 26], hand: "H8", pole: [-0.3, 0.6, 0.8] }, L: { wr: [22, 84, 26], hand: "H8", pole: [1, 0.3, -0.2] } }],
    [65.36, { R: { wr: [-24, 60, 8], hand: "H1", pole: [-0.3, 0.6, 0.8] }, L: { wr: [18, 66, 22], hand: "H1", pole: [1, 0.3, -0.2] } }],
  ]);
  const base = { view: 40, hands: "mitten", expr: "L-idea", breathe: 0.45, light: "moon", blink: blinkAt(u, [0.55]), breatheT: 1.4 };
  // ONE figure from the first frame (Sol round 2 NEW 3: no seated drawing that crossfades into the standing one): the same long gown all the time, hanging from her hips
  // over the bed edge while she sits (hem 30 cm above the floor), its hem settling to the ankles (14) as she stands; the same body, the same sleeves
  const sw = seg(t, 64.5, 64.8), dn = seg(t, 64.8, 65.0), m = (a2, b2, c2) => lerpA(lerpA(a2, b2, sw), c2, dn);
  const rise = seg(t, 65.04, 65.26);
  const rootX = lerpA(X0, (fl.X + fr.X) / 2 - 18, rise), rootY = FY + 24 * seg(t, 65.0, 65.36);
  let legs;
  if (t < 65.0) legs = { L: { ank: [xL, m(34, 22, 3), m(16, 30, zP)], toe: [xL, m(29, 17, 1.2), m(24, 38, zP + 8)], pole: [0, 0.2, 1] },
                         R: { ank: [xR, m(36, 20, 3), m(18, 33, zP + 3)], toe: [xR, m(31, 15, 1.2), m(26, 41, zP + 11)], pole: [0, 0.2, 1] } };
  else { const zOf = (Xf, xr) => (Xf - rootX) / (K * sn) - xr * cs / sn, zl = zOf(fl.X, xL), zr = zOf(fr.X, xR);
    legs = { L: { ank: [xL, 3 + fl.h, zl], toe: [xL, 1.2 + fl.h * 0.4, zl + 8], pole: [0, 0.2, 1] }, R: { ank: [xR, 3 + fr.h, zr], toe: [xR, 1.2 + fr.h * 0.4, zr + 8], pole: [0, 0.2, 1] } }; }
  const p = sp(c, rootX, rootY, K);
  const lh = P.leni({ x: p.x, y: p.y, k: p.k, pose: RAW, ...base, hip: [0, lerpA(52, 66, rise), lerpA(-3, 10, rise)],
    lean: track(t, [[64.46, 6], [64.95, 4], [65.04, 4], [65.24, 17], [65.36, 12]]), hemH: lerpA(HEM_SIT, 14, rise), seat: rise < 0.999, socks: true, face: { open: 1.2 },
    head: { turn: lerpA(20, 0, seg(t, 64.9, 65.3)) }, legs, arms }, t);
  return out(fin(b.svg + lh.svg, 0.34), [{ x: lh.anchors.head[0], y: lh.anchors.head[1], r: 120 }]);
}

// 18b (3/4 from behind, she faces screen-right and away): sill centre (871,1165) in set px, Leni's root (800..830, 1493), k 3.6.
const SILL = { x: 871, y: 1165 };
const V18 = 125;   // she faces the window from the left: 3/4 from behind, toward screen-right
const viewAt = (t) => (t < 66.3 ? V18 : t < 66.56 ? lerpA(V18, 62, seg(t, 66.3, 66.56)) : lerpA(62, 68, seg(t, 66.56, 67.16)));
// a hand key at time T: wrist at screen offset Xs (cm from the root, screen x), height h, lateral xl (+ her left); z is solved for the view at T so the key lands where asked
const hk = (T, Xs, h, xl, pole) => { const v = viewAt(T) * DEG; return { wr: [xl, h, (Xs - xl * Math.cos(v)) / Math.sin(v)], pole }; };
function s18b(x) {
  const t = x.t, u = x.u;
  const c = { x: lerpA(770, 850, E(seg(t, 65.36, 65.95))), y: 1240, z: 2.0 + 0.08 * ramp(u, 0, 1.2) };   // R1-1: she starts 90 cm from the window, the camera follows her in
  const K = 3.6, RY = 1493, RXe = 795;
  const sash = seg(t, 65.76, 65.96), gripped = t >= 66.05;
  const b = room(c, t, { window: sash, puff: ramp(t, 65.78, 65.96) * (1 - ramp(t, 66.3, 66.56)), sillBowl: gripped ? 0 : 1 });
  const fL = footAt(F0, [{ t0: STEP.l2[0], t1: STEP.l2[1], to: F0 + 240, lift: 9 }], t), fR = footAt(F0, [{ t0: STEP.r1[0], t1: STEP.r1[1], to: F0 + 120, lift: 9 }, { t0: STEP.r3[0], t1: STEP.r3[1], to: F0 + 260, lift: 9 }], t);
  const rootX = (fL.X + fR.X) / 2 + 6, view = viewAt(t), vr = view * DEG, sn = Math.sin(vr), cs = Math.cos(vr);   // the body moves only with the feet; ends on RXe (795)
  const zOf = (Xf, xr) => (Xf - rootX) / (K * Math.sin(V18 * DEG)) - xr * Math.cos(V18 * DEG) / Math.sin(V18 * DEG);
  const legsW = { L: { ank: [6, 3 + fL.h, zOf(fL.X, 6)], toe: [6, 1.2 + fL.h * 0.4, zOf(fL.X, 6) + 8], pole: [0, 0.2, 1] }, R: { ank: [-6, 3 + fR.h, zOf(fR.X, -6)], toe: [-6, 1.2 + fR.h * 0.4, zOf(fR.X, -6) + 8], pole: [0, 0.2, 1] } };
  const legsT = { L: { ank: [5.8, 9, 2], toe: [5.8, 1.2, 8], pole: [0, 0.2, 1] }, R: { ank: [-6.5, 3, 6], toe: [-6.5, 1.2, 14], pole: [0, 0.2, 1] } };
  const legs = t < 66.3 ? legsW : mixO(legsW, legsT, seg(t, 66.3, 66.56));
  // the sash leaf is hinged on the left: its mullion (leaf centre) swings from the window centre in to 14 cm left of it; both hands hold the mullion at two heights
  const edgeX = (sh) => SILL.x + (-22 + 22 * Math.cos(1.2 * sh)) * 3.6;
  const relX = (px) => (px - RXe) / K, relH = (py) => (RY - py) / K;
  const eh1 = relH(SILL.y - 40 * 3.6), eh2 = relH(SILL.y - 22 * 3.6);
  const bowlBaseH = relH(SILL.y - 1), wrH = bowlBaseH - 4;            // wrists 4 cm under the bowl's base (thumbs on the rim)
  const sideScr = 10.5 * Math.abs(Math.cos(V18 * DEG));
  const bowlX = relX(SILL.x);
  const chX = 17 * Math.sin(V18 * DEG);                                // the chest hold: bowl centre 17 cm forward of the body line
  const polesR = [-0.5, -0.4, -0.2], polesL = [0.5, -0.4, -0.2];
  const hg = [[-9, 50, 4], [9, 50, 4]];
  const L = track(t, [
    [65.36, { wr: [9, 50, 4], pole: polesL }], [65.58, { wr: [9, 50, 4], pole: polesL }],
    [65.76, hk(65.76, relX(edgeX(0)) - 3, eh2, 9, polesL)], [65.96, hk(65.96, relX(edgeX(1)) - 3, eh2, 9, polesL)],
    [66.05, hk(66.05, bowlX - sideScr, wrH, 10.5, polesL)], [66.3, hk(66.3, chX - sideScr, 92, 10.5, polesL)], [66.56, { wr: [10.5, 92, 17], pole: [0.6, -0.9, -0.2] }],
  ]);
  const R = track(t, [
    [65.36, { wr: [-9, 50, 4], pole: polesR }], [65.58, { wr: [-9, 50, 4], pole: polesR }],
    [65.76, hk(65.76, relX(edgeX(0)) + 3, eh1, -9, polesR)], [65.96, hk(65.96, relX(edgeX(1)) + 3, eh1, -9, polesR)],
    [66.05, hk(66.05, bowlX + sideScr, wrH, -10.5, polesR)], [66.3, hk(66.3, chX + sideScr, 92, -10.5, polesR)], [66.56, { wr: [-10.5, 92, 17], pole: [-0.6, -0.9, -0.2] }],
  ]);
  const arms = { L: { ...L, hand: t < 65.58 ? "H1" : t < 66.0 ? "H8" : "H5", thumb: -1, ang: t < 66.0 ? undefined : 0, holds: t >= 66.0 }, R: { ...R, hand: t < 65.58 ? "H1" : t < 66.0 ? "H8" : "H5", thumb: 1, ang: t < 66.0 ? undefined : 0, holds: t >= 66.0 } };
  const lean = track(t, [[65.36, 12], [65.64, 8], [65.96, 16], [66.05, 26], [66.3, 6], [66.56, 4]]);
  // the bowl rides on her hands from the grasp: base = wrist height + 4 cm, centre between the hands
  const props = gripped ? (ctx) => { const a = ctx.arms; const w1 = a.L.pts[3], w2 = a.R.pts[3]; return [{ type: "bowl", at: [(w1[0] + w2[0]) / 2, (w1[1] + w2[1]) / 2 - 4], st: { state: "full", snow: lerpA(1, 0, lift18(t)), tilt: 0.1 * seg(t, 66.3, 66.56) }, rot: 10 * seg(t, 66.3, 66.56) }]; } : undefined;
  const face = { open: 1.2, look: lerpA(0.9, 0.4, seg(t, 66.3, 66.56)), mouth: { type: "rest", w: 1.1 } };
  const raw = { pose: RAW, view, hip: [0, 66, 0], lean, hemH: 14, socks: true, hands: "mitten", expr: t < 66.3 ? "L-idea" : "L-freeze", face, breathe: 0.5, head: { turn: 28 * seg(t, 66.3, 66.56), nod: 0 }, legs, arms, props,
    hemBlow: 3 * seg(t, 66.3, 66.56), braidSwing: 22 * seg(t, 66.3, 66.56), braidFixed: view > 120, light: "moon" };
  const p = sp(c, rootX, RY, K);
  const lh = P.leni({ x: p.x, y: p.y, k: p.k, ...raw }, t);
  return out(fin(b.svg + lh.svg, 0.34), [{ x: lh.anchors.head[0], y: lh.anchors.head[1], r: 110 }]);
}
const lift18 = (t) => seg(t, 66.05, 66.3);

// 18c: the turn finished, bowl hugged (66.56), then lifted between Perchta and Sepp (66.6-67.1) into the 18d hold (bowl-up preset, say "here")
function s18c(x) {
  const t = x.t;
  const c = { x: 850, y: 1330, z: 2.0 + 0.08 * ramp(x.u, 0, 3) };
  const b = room(c, t, { window: 1 });
  const K = 3.6, p = sp(c, 824, 1493, K);
  const g = seg(t, 66.6, 67.1);
  const arms = { L: { wr: [lerpA(10.5, 10, g), lerpA(92, 148, g), lerpA(17, 40, g)], hand: "H5", thumb: -1, ang: 0, holds: true, pole: [lerpA(0.6, 0.8, g), lerpA(-0.9, -0.3, g), -0.2] },
                 R: { wr: [lerpA(-10.5, -10, g), lerpA(92, 148, g), lerpA(17, 40, g)], hand: "H5", thumb: 1, ang: 0, holds: true, pole: [lerpA(-0.6, -0.8, g), lerpA(-0.9, -0.3, g), -0.2] } };
  const legs = { L: { ank: [lerpA(5.8, 12.5, seg(t, 66.56, 66.75)), lerpA(9, 3, seg(t, 66.56, 66.7)), lerpA(2, 5, seg(t, 66.56, 66.75))], toe: [lerpA(5.8, 12.5, seg(t, 66.56, 66.75)), lerpA(1.2, 1.2, 0), lerpA(8, 13, seg(t, 66.56, 66.75))], pole: [0, 0.3, 1] },
                 R: { ank: [lerpA(-6.5, -12.5, seg(t, 66.8, 67.1)), 3 + 6 * Math.sin(Math.PI * seg(t, 66.8, 67.1)), lerpA(6, -9, seg(t, 66.8, 67.1))], toe: [lerpA(-6.5, -12.5, seg(t, 66.8, 67.1)), 1.2 + 2 * Math.sin(Math.PI * seg(t, 66.8, 67.1)), lerpA(14, -1, seg(t, 66.8, 67.1))], pole: [0, 0.3, 1] } };
  const here = seg(t, 66.7, 67.1);
  const raw = { pose: RAW, view: viewAt(t), hip: [0, lerpA(68, 65.5, g), lerpA(0, -2, g)], lean: lerpA(4, 3, g), hands: "mitten", expr: here > 0.5 ? "L-plead" : "L-freeze", shrug: 3 * g, hemBlow: 3 * (1 - g), armsUp: g, braidSwing: 22 * (1 - g),
    head: { turn: 28 * (1 - g), nod: 20 * here, dy: 0.5 * g }, face: { open: 1.2, look: lerpA(0.4, 0, g), shutR: here, mouth: { type: "rest", w: 1.1 } }, legs, arms, light: "moon", socks: true, hemH: 14,
    props: (ctx) => { const a = ctx.arms, w1 = a.L.pts[3], w2 = a.R.pts[3]; return [{ type: "bowl", at: [(w1[0] + w2[0]) / 2, (w1[1] + w2[1]) / 2 - 4], st: { state: "full", tilt: 0.1 * (1 - g) }, rot: 10 * (1 - g) }]; } };
  const lh = P.leni({ x: p.x, y: p.y, k: p.k, ...raw }, t);
  return out(fin(b.svg + lh.svg, 0.34), [{ x: lh.anchors.head[0], y: lh.anchors.head[1], r: 110 }]);
}

function s18d(x) {
  const t = x.t, u = x.u;
  const c = { x: 830, y: 1330, z: 2.5 + 0.1 * ramp(t, 67.16, 70.36) };
  const b = room(c, t, { window: 1 });
  const say = t < 68.8 ? "here" : "please";
  const sink = 6 * pulse(t, 69.1, 69.7);
  const lh = P.leni({ x: 270, y: 2082 + 6 * pulse(t, 69.2, 69.7), k: 9.17, pose: "bowl-up", say, sink, light: "moon", blink: say === "please" ? blinkAt(u, [3.6]) : undefined }, t);
  const wide = seg(t, 67.2, 67.5) * (1 - seg(t, 68.0, 68.3));
  const pe = PH.perchta({ x: 1114, y: 2427, k: 10, flip: -1, pose: "bowl-arrives", light: "moon", eyeOpen: 0.95 + 0.15 * wide, sniff: pulse(t, 68.4, 69.2) * 0.9 + 0.2, headNod: -10 + 6 * seg(t, 67.8, 68.4) }, t);
  return out(fin(b.svg + lh.svg + pe.svg, 0.34), [{ x: 291, y: 890, r: 130 }, { x: 820, y: 760, r: 150 }]);
}

// ================================================================================================================ SHOT 19
// 19a 70.36-73.16 the handover + her two looks | 19b 73.16-75.96 she eats | 19c 75.96-77.16 the tap | 19d 77.16-78.76 she leaves
// Sol round 1: FIX 4 (both hands on one real bowl, full until she tips it), FIX 16 (look down at the bowl, then Sepp's pillow, then eat on "ate"),
// FIX 7 + 8 (feet on the floor, robe behind the rail, the free hand's one touch), FIX 6 (alternating foot plants, door after both feet).
export function shot19(x) {
  const t = x.t;
  if (t < 73.16) return s19a(x);
  if (t < 75.96) return s19b(x);
  if (t < 77.16) return s19c(x);
  return s19d(x);
}
const C35 = Math.cos(35 * DEG), S35 = Math.sin(35 * DEG);
// Perchta hand target (her cm from her floor point) for a screen point, view "3q" (yaw 35), flip -1 (faces screen-left) or 1
function pHand(root, flip, px, py, lat, yaw = 35) { const xcm = (px - root.x) / (root.k * flip); return { lat, f: (xcm - lat * Math.cos(yaw * DEG)) / Math.sin(yaw * DEG), h: (root.y - py) / root.k }; }
// the real bowl (sets lib), base at (x,y), optionally turned about its centre; state full | half | clean
const bowlAt = (x, y, k, o = {}) => { const cx = x, cy = y - 6 * k, r = o.rot ? ` transform="rotate(${r2(o.rot)} ${r2(cx)} ${r2(cy)})"` : ""; return `<g${r}>${S.bowl(x, y, k, { state: o.state || "full" })}</g>`; };
// Leni's two stances in 19a: the bowl held up (18d "please") and the wait (hands pinched)
const LUP = { view: 68, hip: [0, 65.5, -2], lean: 3, hands: "mitten", expr: "L-plead", shrug: 3, tremble: 0.8, head: { nod: -15, dy: 0.5 }, face: { lookY: -0.9, open: 1.3, mouth: { type: "tremble", w: 1.1, h: 0.8 } }, armsUp: 1,
  legs: { L: { ank: [12.5, 3, 5], toe: [12.5, 1.4, 13], pole: [0, 0.3, 1] }, R: { ank: [-12.5, 3, -9], toe: [-12.5, 1.4, -1], pole: [0, 0.3, 1] } },
  arms: { L: { wr: [10, 148, 40], hand: "H5", thumb: -1, ang: 0, holds: true, pole: [0.8, -0.3, -0.3] }, R: { wr: [-10, 148, 40], hand: "H5", thumb: 1, ang: 0, holds: true, pole: [-0.8, -0.3, -0.3] } } };
const LOPEN = { ...LUP, tremble: 0.8, arms: { L: { wr: [11, 138, 34], hand: "H8", thumb: -1, ang: 0, holds: false, pole: [0.8, -0.3, -0.3] }, R: { wr: [-11, 138, 34], hand: "H8", thumb: 1, ang: 0, holds: false, pole: [-0.8, -0.3, -0.3] } } };
const LWAIT = { view: 28, hip: [0, 70, 0], hands: "mitten", expr: "L-plead", tremble: 0.3, head: { nod: 8, dy: 0 }, face: { open: 1.1, lookY: 0, mouth: { type: "tremble", w: 1.0, h: 0.8 } }, armsUp: 0, shrug: 0, lean: 0,
  legs: { L: { ank: [5.8, 3, 0], toe: [5.8, 1.4, 8.5], pole: [0, 0.1, 1] }, R: { ank: [-5.8, 3, 0], toe: [-5.8, 1.4, 8.5], pole: [0, 0.1, 1] } },
  arms: { L: { wr: [8, 66, 12], hand: "H6", ang: 8, thumb: -1, holds: false, pole: [0.5, -0.4, -1] }, R: { wr: [-8, 66, 12], hand: "H6", ang: -8, thumb: 1, holds: false, pole: [-0.5, -0.4, -1] } } };

function s19a(x) {
  const t = x.t, u = x.u;
  const c = { x: 800, y: 1360, z: 1.7 + 0.05 * ramp(u, 0, 2.8) };
  const b = room(c, t, { window: 1 });
  const lp = sp(c, 520, 1545, 3.6), pp = sp(c, 790, 1545, 3.6);
  // Leni: bowl held up (till 70.78), hands open and let go (70.78-71.0), then the pinched wait
  const lraw = track(t, [[70.36, LUP], [70.78, LUP], [71.0, LOPEN], [71.6, LWAIT]]);
  const leniSvg = (tt) => P.leni({ x: lp.x, y: lp.y, k: lp.k, pose: RAW, light: "moon", ...track(tt, [[70.36, LUP], [70.78, LUP], [71.0, LOPEN], [71.6, LWAIT]]), blink: blinkAt(u, [1.6]) }, tt);
  const lh = leniSvg(t);
  // the bowl: held where Leni's wrists meet (base 4 cm above them) until 70.78, then Perchta draws it down to her waist (70.78-71.3) and holds it there
  const wh = (r) => [(r.anchors.wrL[0] + r.anchors.wrR[0]) / 2, (r.anchors.wrL[1] + r.anchors.wrR[1]) / 2 - 4 * lp.k];
  const B0 = t <= 70.78 ? wh(lh) : wh(leniSvg(70.78));
  const Bw = [pp.x - 24 * pp.k, pp.y - 84 * pp.k];
  const dn = seg(t, 70.78, 71.3);
  let B = [lerpA(B0[0], Bw[0], dn), lerpA(B0[1], Bw[1], dn)];
  // Perchta's hands rise to the rim (70.36-70.5), then both hands sit on the sides of the bowl (70.5-70.85 with Leni's below) and follow it down.
  // From 71.3 the hands are fixed in her own body coordinates (the bowl is carried), so it turns with her when she turns to Sepp (72.6-73.1)
  const rise = 1 - seg(t, 70.36, 70.5), rimY = B[1] - 5 * lp.k + 22 * pp.k * rise;
  const F0 = 24 / S35;
  let hL = pHand(pp, -1, B[0] - 11 * pp.k, rimY, 10), hR = pHand(pp, -1, B[0] + 11 * pp.k, rimY, -10);
  const yaw = track(t, [[72.6, 35], [73.1, -30]]);
  if (t >= 71.3) { hL = { lat: 10, f: F0, h: 89 }; hR = { lat: -10, f: F0, h: 89 }; B = [pp.x - pp.k * F0 * Math.sin(yaw * DEG), pp.y - 84 * pp.k]; }
  const headNod = track(t, [[70.36, 4], [71.0, 6], [71.4, 22], [72.65, 22], [73.05, 4]]), lookY = track(t, [[70.36, 0.4], [71.0, 0.3], [71.4, -1], [72.65, -1], [73.05, 0.1]]);
  const pe = PH.perchta({ x: pp.x, y: pp.y, k: pp.k, flip: -1, yaw, pose: "weigh", light: "moon", knife: "belt", handPoseL: "H5", handPoseR: "H5", handL: hL, handR: hR,
    bend: track(t, [[70.36, 0.32], [70.9, 0.34], [71.35, 0.55]]), headTurn: 0, headNod, lookY, look: 0, mouth: "rest", mouthShift: 0 }, t);
  return out(fin(b.svg + lh.svg + pe.svg + bowlAt(B[0], B[1], pp.k, { state: "full" }), 0.34), [{ x: lh.anchors.head[0], y: lh.anchors.head[1], r: 90 }, { x: pp.x, y: pp.y - 540, r: 110 }]);
}

// 19b: close on her face + the bowl, side view facing screen-right (toward Sepp), ONE camera and one view all through (Sol round 2 NEW 1: no front-on snap).
// Held up to Sepp's pillow until "ate" (L17 75.03), the bowl rises and tips (75.2-75.45, slurps 75.15/75.45), is held, then levels (75.5-75.65) and is LOWERED, empty (clean),
// to the floor in front of her (75.52-75.82), set down (hands open 75.82) and it stays there (19d shows it on the floor). Her right hand leaves the bowl at 75.62, drops to the belt
// (out of the picture, below the frame) and takes the knife (75.74); it is at (f 34, h 90) at the cut 75.96 = the same hand, same height as 19c. The tongue licks her lip at 75.68-75.84.
function s19b(x) {
  const t = x.t;
  const c = { x: 760, y: 1330, z: 3 };
  const b = room(c, t, { window: 1 });
  const k = 14, X0 = 540 - 14 * 64, Y0 = 1000 + 14 * 157;
  const ate = x.WD("L17", "ate") - 0.12;        // she starts to raise the bowl just before "ate"
  const rz = seg(t, ate, ate + 0.3), tip = seg(t, ate + 0.3, ate + 0.55), tipBack = seg(t, 75.5, 75.65);
  const down = seg(t, 75.52, 75.82), lick = pulse(t, 75.68, 75.84);
  const base = { x: X0, y: Y0, k, light: "moon", handPoseL: "H5", handPoseR: "H5", hoodShade: 0.25 };
  const knifeOut = t >= 75.74;
  const spec = { hf: 1, df: lerpA(9, lerpA(10, 13.5, tip), rz), dh: lerpA(-14, lerpA(-2.5, 4.5, tip), rz) };
  const tilt = -50 * tip * (1 - tipBack);
  const state = t >= 75.5 ? "clean" : tip > 0.3 ? "half" : "full";
  const st = { ...base, pose: "eat", view: "side", bend: lerpA(0.6, 0.66, E(down)), eyeOpen: 0.8, lookY: lerpA(0.15, 0, rz) - 0.5 * down, mouth: "rest", smile: 0, eyesShut: rz > 0.6 && down < 0.3 ? "crescent" : null, face: rz > 0.6 ? "P-bliss" : "P-search",
    headNod: lerpA(3, lerpA(26, 14, tip), rz) + 12 * down, cheek: lerpA(0.2, 0.2 + 0.8 * pulse(t, 75.3, 75.5) * 1.6, tip), tongue: lick, knife: knifeOut ? "low" : "belt" };
  const r0 = PH.perchta({ ...st, bowl: spec }, t), K = r0.K, mr = K.mouthRig, { fw, up } = K.hf;
  const cf0 = mr[1] + fw[0] * spec.df + up[0] * spec.dh, ch0 = mr[2] + fw[1] * spec.df + up[1] * spec.dh;
  // the bowl in rig cm: head-carried until 75.52, then eased down to the floor spot (set px (780,1540) in this camera = screen (600,1590))
  const FLOOR = { f: (590 - X0) / k, h: (Y0 - (1500 - 6 * k)) / k }, ed = E(down);
  const cf = lerpA(cf0, FLOOR.f, ed), ch = lerpA(ch0, FLOOR.h, ed);
  // hands: both on the bowl until 75.62 (R) / 75.82 (L); R drops to the belt hilt (74-76, f 8, h 84), then the knife comes up to (f 34, h 90); L opens at the set-down and rises
  const rOff = seg(t, 75.62, 75.74), rUp = seg(t, 75.78, 75.96);
  const hR0 = { lat: -11, f: cf, h: ch }, hilt = { lat: -17, f: 8, h: 84 }, kn = { lat: -12, f: 34, h: 90 };
  const mixH = (a, b2, u2) => ({ lat: lerpA(a.lat, b2.lat, u2), f: lerpA(a.f, b2.f, u2), h: lerpA(a.h, b2.h, u2) });
  const handR = t < 75.62 ? hR0 : t < 75.78 ? mixH(hR0, hilt, E(rOff)) : mixH(hilt, kn, E(rUp));
  const lOff = seg(t, 75.84, 75.96), handL = { lat: 11, f: lerpA(cf, 26, E(lOff)), h: lerpA(ch, 96, E(lOff)) };
  const pe = PH.perchta({ ...st, bowl: null, handL, handR, handPoseL: t < 75.82 ? "H5" : "H8", handPoseR: t < 75.74 ? "H5" : "H2" }, t);
  const bowl = bowlAt(X0 + k * cf, Y0 - k * ch + 6 * k, k, { state, rot: tilt });   // centre of the rig's bowl = (cf, ch); S.bowl wants the base
  return out(fin(b.svg + pe.svg + bowl, 0.34), [{ x: 540, y: 1000, r: 200 }]);
}

// 19c: she stands on the floor beside Sepp's bed (robe behind the near rail), leans over the mattress; the free (left) hand lifts from the quilt, touches his shirt ONCE (76.46-76.66), lifts off
function s19c(x) {
  const t = x.t;
  const c = { x: 1010, y: 1250, z: 2.6 };
  const b = room(c, t, { window: 1 });
  const s = b.screen;
  const sp2 = P.sepp({ x: s.seppPillow.x, y: s.seppPillow.y, k: s.seppPillow.k, pose: "the-tap", light: "moon" }, t);
  const root = { x: -220, y: 1785, k: 10.4 };
  const hold = track(t, [[75.96, [640, 960]], [76.3, [640, 960]], [76.46, [600, 775]], [76.66, [600, 775]], [76.88, [660, 640]]]);   // free hand, screen px: on the quilt, to the shirt, touch, up
  const pe = PH.perchta({ x: root.x, y: root.y, k: root.k, yaw: 66, pose: "tap", light: "moon", handL: pHand(root, 1, hold[0], hold[1], 12, 66), handPoseL: "H1" }, t);
  const rail = S.bedroom(c, 0, { window: 1 }).slots.seppRail.poly.map(([qx, qy]) => { const q = S.camPt(c, { x: qx, y: qy }); return [q.x, q.y]; });
  const per = `${clipOut("cl19c", rail)}<g clip-path="url(#cl19c)">${pe.svg}</g>`;
  // Sol round 2 R1-8: her free (far) hand is hidden behind its own sleeve cuff in this 3/4 view, so the hand is drawn over everything with the family rig's hand shape (same table as hers,
  // her moonlit skin): flat palm (H1), fingers down-right, ON the shirt over the belly for the one tap (76.46-76.66), the quilt before, lifting off after
  const lift = seg(t, 76.66, 76.88), press = seg(t, 76.3, 76.46), ang = lerpA(lerpA(168, 150, press), 175, lift);
  const hnd = P.hand("H1", { w: 12 * 10.4, ang, side: -1, skin: { f: "#b9b3da", s: "#8d86bd" }, at: [hold[0] + 6, hold[1] + 10] });
  return out(fin(b.svg + (sp2.pillow || "") + sp2.svg + (sp2.over || "") + per + hnd, 0.34), [{ x: sp2.anchors.head[0], y: sp2.anchors.head[1], r: 110 }]);
}

// 19d: back view, the step-slap gait, straight through the open doorway (Sol round 2 R1-6). The door is open from the start (as in 18); she walks on (2.7 cycles by the end), the body carried exactly 50 cm
// per cycle (the rig's own drift) so it moves only with the feet; the floor point crosses the threshold (the wall base, set y 1478) at about 77.75 s and she keeps walking on behind the wall / the closing door. From the moment she is
// behind the door plane she is masked by the door frame / wall (visible only through the opening) and by the slab; the door starts to close only at 78.2, long after her back foot is past.
function s19d(x) {
  const t = x.t;
  const c = { x: 650, y: 1290, z: 1.35 };
  const tc = 0.62, g = Math.min(2.7, Math.max(0, (t - 77.2) / tc)), yaw = 200;
  const door = 1 - seg(t, 78.2, 78.5);
  const b = room(c, t, { window: 1, door, latch: 1 - seg(t, 78.46, 78.52) });
  const kk = 3.6, dxCyc = 50 * Math.sin(yaw * DEG) * kk, dyCyc = 50 * Math.abs(Math.cos(yaw * DEG)) * 1.57;   // set px per gait cycle (screen x, screen y)
  const x0 = 700, y0 = 1500, rx = x0 + dxCyc * g, ry = y0 - dyCyc * g;
  const p = sp(c, rx, ry, kk);
  const D = { x: 432, y: 880, w: 295, h: 549 }, a = clamp(door) * 1.15, x2 = D.x + D.w * Math.cos(a), dh = 38 * Math.sin(a);
  const slab = [[D.x, D.y], [x2, D.y - dh], [x2, D.y + D.h + dh], [D.x, D.y + D.h]].map(([qx, qy]) => { const q = sp(c, qx, qy); return [q.x, q.y]; });
  const pe = PH.perchta({ x: p.x, y: p.y, k: p.k, yaw, pose: "leave", light: "moon", gait: g }, t);
  const bp = sp(c, 780, 1540, 3.6);
  const bowl = S.bowl(bp.x, bp.y, bp.k, { state: "clean" });
  const behind = ry < 1478;
  const o0 = sp(c, D.x, D.y), o1 = sp(c, D.x + D.w, D.y + D.h + 50);
  const per = behind ? `<clipPath id="op19"><rect x="${r2(o0.x)}" y="${r2(o0.y)}" width="${r2(o1.x - o0.x)}" height="1600"/></clipPath>${clipOut("cl19", slab)}<g clip-path="url(#op19)"><g clip-path="url(#cl19)">${pe.svg}</g></g>` : pe.svg;
  return out(fin(b.svg + bowl + per, 0.34), []);
}

// ================================================================================================================ SHOT 20 / 21 (S4 kitchen, sunMorning)
// the kitchen camera is solved from where Sepp's head must land on screen (spec px) at a given zoom
function kitchenScene(t, z, headTo, o = {}) {
  const kit = (c) => S.kitchen(c, t, { light: "sunMorning", tableBowl: null, sillBowl: null, ...(o.kit || {}) });
  const SX = o.sx ?? 740, SY = o.sy ?? 1470, KK = o.k ?? 4.1;
  // pass 1: where is his head at cam (SX, 1100, z)?
  const c0 = { x: SX, y: 1100, z }, q0 = sp(c0, SX, SY, KK);
  P.resetIds(); const r0 = o.sepp ? o.sepp(q0) : P.sepp({ x: q0.x, y: q0.y, k: q0.k, pose: o.pose || "morning", light: "warm" }, t);
  const c = { x: SX + (r0.anchors.head[0] - headTo[0]) / z, y: 1100 + (r0.anchors.head[1] - headTo[1]) / z, z };
  P.resetIds();
  return { c, k: kit(c), SX, SY };
}
// Sol round 2 R1-17 + NEW 6: Sepp at the table in ONE rig pose for shots 20 and 21 (same hold across the cut): seated on the bench, floor y 1772 at 5.09 px/cm (the table plane: tabletop h 75 = set y 1390),
// both palms flat on the SIDES of the bowl (wrists 12.5 cm left and right of its centre, 8 behind it, h 79), the bowl standing ON the tabletop (base h 75) zb cm in front of him (31, pushed to 41 in shot 21)
const KT = 5.09, SYT = 1772;
const seatLegsT = { L: { ank: [5.8, 16, 26], toe: [5.8, 11.2, 39.2], pole: [0, 0.2, 1] }, R: { ank: [-5.8, 16, 26], toe: [-5.8, 11.2, 39.2], pole: [0, 0.2, 1] } };
const bowlArm = (sg, zb) => ({ wr: [sg * 12.5, 79, zb - 8], hand: "H4", ang: 90, thumb: sg, pole: [sg * 0.5, -0.8, -0.3] });
const seppTable = (q, view, zb, extra, t) => P.sepp({ x: q.x, y: q.y, k: q.k, pose: RAW, view, hip: [0, 43, -3], seat: true, lean: 10, hands: "mitten", expr: "S-empty", straw: 1, breathe: 0.2, legs: seatLegsT, arms: { L: bowlArm(1, zb), R: bowlArm(-1, zb) }, light: "warm", ...extra }, t);
const bowlPos = (q, view, zb) => ({ x: q.x + q.k * zb * Math.sin(view * DEG), y: q.y - 75 * q.k });
export function shot20(x) {
  const t = x.t, u = x.u, z = 4.3 + 0.13 * ramp(u, 0, x.dur);
  const yawn = pulse(t, 79.0, 79.8), V20 = 26, ZB = 31;
  const ex = (q) => ({ head: { turn: 20 }, mouth: yawn > 0.05 ? "wide" : "rest", talk: 0, eyeOpen: 1 - 0.8 * yawn, blink: blinkAt(u, [1.9]) });
  const { c, k, SX, SY } = kitchenScene(t, z, [400, 560], { k: KT, sy: SYT, sepp: (q) => seppTable(q, V20, ZB, ex(q), t) });
  const q = sp(c, SX, SY, KT), ql = sp(c, SX - 100, SY, KT);
  const se = seppTable(q, V20, ZB, ex(q), t);
  const lh = P.leni({ x: ql.x, y: ql.y, k: ql.k, pose: "seated-supper", light: "warm", lean: lerpA(7, -2, seg(t, 79.4, 79.9)), breatheT: 1.5 }, t);
  const tb = bowlPos(q, V20, ZB);
  const bowl = S.bowl(tb.x, tb.y, q.k, { state: "full" });
  // Mama's arm comes in from the right and sets the spoon beside the bowl (79.4)
  const arm = seg(t, 79.0, 79.4) - seg(t, 79.6, 80.0);
  const ax = 1180 - 330 * arm, ay = tb.y - 150 - 20 * arm;
  const mamaArm = `<g><path d="M1140,${f1(ay - 150)} L${f1(ax + 30)},${f1(ay - 30)} L${f1(ax - 10)},${f1(ay + 36)} L1140,${f1(ay + 10)} Z" fill="#8a4a62" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="${f1(ax - 30)}" cy="${f1(ay + 8)}" rx="44" ry="32" fill="#e9b89a" stroke="${INK}" stroke-width="4"/><ellipse cx="${f1(ax - 112)}" cy="${f1(ay + 24)}" rx="52" ry="18" fill="#cbb08a" stroke="${INK}" stroke-width="4" transform="rotate(-12 ${f1(ax - 112)} ${f1(ay + 24)})"/></g>`;
  return out(fin(k.svg + lh.svg + bowl + se.svg + (arm > 0.02 ? mamaArm : ""), 0.28), [{ x: 400, y: 560, r: 200 }]);
}
export function shot21(x) {
  const t = x.t, u = x.u;
  if (t < 82.66) {
    // Sol round 2 (R1-17, NEW 6): the whole table in frame; Sepp in the SAME rig pose as shot 20 (seppTable): both palms on the back of the bowl, the bowl STANDING ON the tabletop (base h 75,
    // the table visible under it); from "not" (L19) he pushes it away ALONG the table (zb 31 -> 41, same height, it never lifts). His mouth follows the word times of "I'm not hungry."
    const z = 3.77 + 0.1 * ramp(u, 0, 1.5), SXs = 740, SYs = SYT;
    const c = { x: SXs + 250 / z, y: 1263 + 440 / z, z };
    const k = S.kitchen(c, t, { light: "sunMorning", tableBowl: null, sillBowl: null });
    const q = sp(c, SXs, SYs, KT), V21 = 40;
    const n0 = x.WD("L19", "not"), push = seg(t, n0, n0 + 0.5);
    const zb = 31 + 10 * push;
    const wd = (id, i) => { const w = x.LINE[id].words[i]; return [x.LINE[id].at + w[1], x.LINE[id].at + w[2], i === 2 ? 2 : 1]; };
    let talk = 0; for (let i = 0; i < 3; i++) { const [a0, b0, ns] = wd("L19", i); if (t >= a0 && t < b0) talk = 0.65 * Math.abs(Math.sin(Math.PI * ns * (t - a0) / (b0 - a0))); }
    const se = seppTable(q, V21, zb, { breathe: 0.2, talk, mouth: talk > 0.12 ? "wide" : "rest", blink: blinkAt(t, [82.2]) }, t);
    const bp = bowlPos(q, V21, zb);
    return out(fin(k.svg + S.bowl(bp.x, bp.y, q.k, { state: "full" }) + se.svg, 0.28), [{ x: 290, y: 520, r: 240 }]);
  }
  // the insert: a flat close-up of the suit front at 30 px/cm (36 cm across), no rig; sunMorning light from screen-left
  const ph = t - 82.66, zz = 1 + 0.1 * clamp(ph / 1.7), bob = 6 * Math.sin(t / 1.6 * Math.PI * 2);
  const SU = "#e2453c", SS = "#b52d33", BT = "#fff0d2", BS = "#efc993", GI = "#7d1d36";
  let g = `<rect x="-300" y="-400" width="1680" height="2700" fill="${SU}"/>`;
  g += `<rect x="-300" y="-400" width="480" height="2700" fill="#f0603f" opacity="0.5"/>`;
  g += `<rect x="780" y="-400" width="600" height="2700" fill="${SS}" opacity="0.5"/><rect x="930" y="-400" width="450" height="2700" fill="${SS}" opacity="0.5"/><rect x="-300" y="-400" width="150" height="2700" fill="${SS}" opacity="0.35"/>`;
  for (const fy of [150, 520, 880, 1230, 1580, 1900]) g += `<path d="M-300,${fy} Q300,${fy + 60} 540,${fy + 24} T1380,${fy - 36}" fill="none" stroke="${SS}" stroke-width="12" opacity="0.5" stroke-linecap="round"/><path d="M-300,${fy + 16} Q300,${fy + 76} 540,${fy + 40} T1380,${fy - 20}" fill="none" stroke="#f26a4a" stroke-width="6" opacity="0.4"/>`;
  g += `<rect x="470" y="-400" width="140" height="2700" fill="#cf3b38" stroke="${INK}" stroke-width="5"/><path d="M470,-400 V2300 M610,-400 V2300" stroke="${SS}" stroke-width="6"/>`;
  g += `<ellipse cx="540" cy="1050" rx="12" ry="100" fill="${GI}" stroke="${INK}" stroke-width="4"/>`;
  const stalk = (ang, shown) => `<g transform="translate(540,1050) rotate(${ang})"><rect x="-13" y="${-shown}" width="26" height="${shown}" rx="3" fill="#ffd23f" stroke="${INK}" stroke-width="7"/><path d="M6,${-shown + 10} V-6" stroke="#c9983a" stroke-width="7"/><path d="M-6,${-shown} l-10,-30 M8,${-shown} l16,-26" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/></g>`;
  // Sol round 2 NEW 9: ONE stalk; at 82.66 only its tip shows at the placket, then it slides out in one eased 0.5 s move (no second prong)
  g += stalk(30, 40 + 260 * E(seg(t, 82.66, 83.16)));
  for (const by of [700, 1400]) g += `<circle cx="540" cy="${by}" r="54" fill="${BT}" stroke="${INK}" stroke-width="6"/><circle cx="540" cy="${by + 5}" r="49" fill="none" stroke="${BS}" stroke-width="8" opacity="0.8"/><circle cx="522" cy="${by - 12}" r="7.5" fill="${GI}"/><circle cx="558" cy="${by - 12}" r="7.5" fill="${GI}"/><ellipse cx="540" cy="${by + 14}" rx="26" ry="11" fill="${INK}" opacity="0.12"/>`;
  return out(fin(`<g transform="translate(0,${f1(bob)})">${cam(zz, 540, 1050, g)}</g>`, 0.18), []);
}

// ================================================================================================================ SHOT 22 (S5 house)
export function shot22(x) {
  const t = x.t, u = x.u;
  const push = ramp(t, 84.4, 89.4), cz = lerp(1, 1.12, E(push)), c = { x: 540, y: lerp(960, 1090, E(push)), z: cz };
  const h = S.houseOut(c, t, { prints: 0 });
  // all 8 prints redrawn here: the lib's pressed-in stamp (no ink, inner shade, dark crescent, white lit rim) but deeper shade and less squash so they read as feet
  const ff = (430 / 48.8) * 130, Hh = (1560 - 1110) / (430 / 48.8);
  let trail = "";
  for (let i = 0; i < 8; i++) { const dd = 130 + 35 * (7 - i), kk = ff / dd, goose = i % 2 === 1, X = -(dd - 130) * 0.2 + (goose ? -18 : 18), qx = 540 + X * kk, qy = 1110 + Hh * kk;
    const o = { web: 1.15, ang: 180, tone: "night", light: 310, shade: "#8aa0d8", crescent: "#1f2f78", rim: "#ffffff" };
    trail += `<g transform="translate(${n(qx)},${n(qy)}) scale(1,1) translate(${n(-qx)},${n(-qy)})">` + (goose ? S.goosePrint(qx, qy, kk, o) : S.shoePrint(qx, qy, kk, o)) + `</g>`; }
  const trailSvg = S.frame(c, trail);
  const out1 = seg(t, 85.6, 86.0);
  const winDark = S.frame(c, `<g opacity="${out1}"><rect x="288" y="1058" width="168" height="150" fill="#2a3470"/><path d="M372,1058 V1208 M288,1133 H456" stroke="#e8eeff" stroke-width="5"/></g>`);
  // Sol round 2 NEW 12: the empty bowl stays visible on the sill after the window light goes out: its body dark blue against the sill, a moonlit rim highlight (top rim arc + left shoulder)
  const bowlMoon = S.frame(c, `<g opacity="${out1}"><filter id="bwd22" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.30 0.10 0.05 0 0.02  0.12 0.28 0.10 0 0.03  0.05 0.10 0.55 0 0.10  0 0 0 1 0"/></filter><g filter="url(#bwd22)">${S.bowl(370, 1200, 2.3, { state: "clean" })}</g>`
    + `<g transform="translate(370,1200) scale(2.3)" fill="none" stroke-linecap="round"><path d="M-12,-8.06 A12,2.9 0 0 1 12,-8.06" stroke="#dce8ff" stroke-width="1.1" opacity="0.95"/><path d="M-12,-8.06 C-12.4,-3.6 -8.2,0 -6,0" stroke="#b8cdf5" stroke-width="0.9" opacity="0.8"/><path d="M-12,-8.06 A12,2.9 0 0 0 4,-5.3" stroke="#9fb6ea" stroke-width="0.7" opacity="0.6"/></g></g>`);
  // snow falls slowly
  let snow = "";
  for (let i = 0; i < 70; i++) { const sx = (hash(i * 3 + 1) * 1200 + 20 * Math.sin(t * 0.7 + i)) % 1080, sy = ((hash(i * 5 + 2) * 2000 + t * (28 + 14 * hash(i))) % 2000) - 40, r = 1.6 + 2.2 * hash(i + 9); snow += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(r)}" fill="#f4f8ff" opacity="0.8"/>`; }
  // the new print: d 95 on the trail, the next goose step, pressed in at 89.6 over 0.3 s
  const f = (430 / 48.8) * 130, Hc = (1560 - 1110) / (430 / 48.8), d = 88, k2 = f / d, px = 540 + (-(d - 130) * 0.2 - 18) * k2, py = 1110 + Hc * k2, fy = 0.85;
  const form = seg(t, 89.6, 89.9);
  let print = "";
  if (t >= 89.6) print = S.frame(c, `<g opacity="${f1(form * 100) / 100}" transform="translate(${f1(px)},${f1(py)}) scale(${f1(lerp(1.06, 1, form) * 1000) / 1000}) translate(${-f1(px)},${-f1(py)})"><g transform="translate(${f1(px)},${f1(py)}) scale(1,1) translate(${-f1(px)},${-f1(py)})">${S.goosePrint(px, py, k2, { ang: 180, tone: "night", light: 310, web: 1.15, shade: "#8aa0d8", crescent: "#1f2f78" })}</g></g>`);
  const fl = t >= 89.55 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f1(0.05 * pulse(t, 89.6, 89.75) * 100) / 100}"/>` : "";
  const end = t > 92.14 ? dark(1) : "";
  return out(fin(h.svg + trailSvg + winDark + bowlMoon + snow + print + fl, 0.3) + end);
}

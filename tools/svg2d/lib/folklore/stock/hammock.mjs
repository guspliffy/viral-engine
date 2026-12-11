// Folklore stock: the llanos hammock (chinchorro) and two poses that sit and lie IN it (K3, 11 Dec 2026, El Silbon; DESIGN.md section 3 "Hammock contact").
//
//   import { hammock, hammockSit, hammockLie, drawHammock, hammockSwing } from "./hammock.mjs";
//   const H = hammock(a, b, load, o)             // a, b = the two rope anchors [x, y] px (any order); load 0..1 (0 empty, 1 loaded, eased by the caller)
//   const s = hammockSit(A, H, t, o)             // or hammockLie(A, H, t, o); A = actor(person, { dir }); t in s (breath, blink)
//   svg += drawHammock(person, H, s)             // back + person + front (+ redrawn shins / hand) in the right order
//
// hammock(a, b, load, o):  o = { k: 88 (px per hh of the sitter), floor: 1580 (floor y px), seat: 1.9 (hh above the floor of the PELVIS (hip joint) when loaded; the
//   cloth at the dent bottom is 0.14 under it), seatX: mid (x px where the pelvis sits), sway: 0 (deg, signed: the whole swing, cloth + sitter, as one), colour: "#b0605a" (cloth base:
//   DESIGN-SETS hamGirl / hamGran), cream "#efe0b8", gold "#d9a441" (stripes, diamonds, tassels), ropeLen: 0.55 (hh from each anchor to the cloth ring),
//   bandH: 0.6 (hh, the near wall's height), fringe: 0.3 (hh),
//   legs: 0 (+1 / -1: the sitter's thighs lie on the near rim toward screen right / left and press it down 0.42 hh over 1.6 hh: pass hammockSit's sgn) }.  The sag is solved so that the loaded cloth at seatX is exactly `seat` hh above the floor;
//   an empty cloth sags 15 % less (rises ~0.1 hh); the dent is 0.25 deep, 1.4 wide, x load.  Near rim = seat + 0.35 over the hips (0.06 elsewhere), far rim
//   behind the back = seat + 0.6.  Returns { back, front, S(x) (cloth surface y px), R(x) (near rim y px), F(x) (far rim y px), slope(x) (deg, + rises to the
//   right), sh(x, y) (swing: the x px a point moves), k, floor, seatX, seat }.  `back` = far wall + far rope; `front` = near band, diamonds, fringe, near rope.
//   Everything is drawn from numbers: no random, no clock.
//
// hammockSit(A, H, t, o) -> { pose, at, kind: "sit", clip } for drawStock(person, pose, at).  The pelvis is ON the curve at x = o.x (default seatX):
//   hips 0.14 hh over the dent bottom (root y = seat); sideways (yaw 90 x dir, o.yaw for a 3/4 turn), thighs fall o.thigh deg toward the knees, shins hang.
//   o = { yaw, x, dangle: true (feet off the floor: soleY 0.5 hh, the girl) | false (feet flat on the floor, foot lock: the adult at knee height),
//         soleY: 0.5, footZ: 0.75 (hh ahead of the pelvis: the ball of the flat foot, so the pelvis stays over the feet), legSwing: 4 (deg, the shins swing,
//         period 60 f), lean: 3 (deg), expr: "calm", swingPhase: 0 (s) }.  Near hand on the rim 0.35 hh ahead of
//   the pelvis (mitten lies on the edge, fingers behind the rim), far hand in the lap.  pose.cloth.sit = 1 (skirt over the edge).
// hammockLie(A, H, t, o) -> { pose, at, kind: "lie", cover }: head + shoulders + the near arm on the curve, the body a bump under `cover` (35 deg incline,
//   o.incline).  o = { head: "right" | "left" (side of the head), x, incline: 35, expr, cover: "#7a3a62" (blanket), gold }.  Pelvis on the curve.
// drawHammock(person, H, s) -> svg.  Sit: shins + feet are drawn again over the near band (clipped, logs untouched); lie: the near hand is drawn again over
//   the cover.  hammockSwing(t, o) -> deg: o = { amp: 3, T: 2 (s, 60 f), t0: 0 (start), die: 0 (s: 0 = steady; else the amplitude dies to 0 over `die` s) }.
// Proof: stock/proof/hammock.mjs (sheet sit 3/4 + side, lie, getting off).
import { torso, solve, add, sub, mul, len, unit, Ry, mv, clamp, smooth, D2R, project, footFrame } from "../../kit/skeleton.mjs";
import { stand } from "../../kit/moves.mjs";
import { INK, n, smoothD, pathD, mix, shadeOf, uid, inkW } from "./draw.mjs";
import { drawStock } from "./stock.mjs";
import { drawLayered } from "./layers.mjs";

const bump = (d, half) => (Math.abs(d) >= half ? 0 : Math.cos((Math.PI * d) / (2 * half)) ** 2);   // 1 at d = 0, 0 from |d| = half
// the dent profile: (1 - u^2)^1.5, u = d / half width: no corner at the edge, and a bottom radius 0.65 half width^2 / depth ... = 0.6+ hh for 0.25 deep x 1.4 wide
const dentOf = (d, half) => (Math.abs(d) >= half ? 0 : (1 - (d / half) ** 2) ** 1.5);
const ease = smooth, lerp = (a, b, u) => a + (b - a) * u;
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
const quiet = (fn) => { const keep = LOGS.map((l) => globalThis[l]); LOGS.forEach((l) => { globalThis[l] = []; }); try { return fn(); } finally { LOGS.forEach((l, i) => { globalThis[l] = keep[i]; }); } };

// swing of cloth + sitter, degrees: steady 3 deg period 2 s (60 f); `die` s: the amplitude eases to 0 from t0 (the empty swing: amp 6, die 1.5 = 45 f)
export function hammockSwing(t, o = {}) {
  const amp = o.amp ?? 3, T = o.T ?? 2, t0 = o.t0 ?? 0, die = o.die ?? 0, u = die > 0 ? 1 - ease((t - t0) / die) : 1;
  return amp * u * Math.sin((2 * Math.PI * (t - t0)) / T);
}

export function hammock(a, b, load = 1, o = {}) {
  const k = o.k ?? 88, floor = o.floor ?? 1580, seat = o.seat ?? 1.9, deg = o.sway ?? 0, [A, B] = a[0] <= b[0] ? [a, b] : [b, a];
  const seatX = o.seatX ?? (A[0] + B[0]) / 2, base = o.colour ?? "#b0605a", cream = o.cream ?? "#efe0b8", gold = o.gold ?? "#d9a441", baseS = shadeOf(base);
  const L = clamp(load), W = B[0] - A[0], chord = (x) => A[1] + ((B[1] - A[1]) * (x - A[0])) / W, uOf = (x) => (x - A[0]) / W, bandH = (o.bandH ?? 0.6) * k, fr = (o.fringe ?? 0.3) * k;
  const dentD = 0.25 * k, dentW = 1.4 * k, us = uOf(seatX), low = o.low, sagFull = low != null ? floor - low * k - chord((A[0] + B[0]) / 2) : (floor - (seat - 0.14) * k - chord(seatX) - dentD) / (4 * us * (1 - us));
  if (!(sagFull > 0)) throw new Error(`hammock: anchors too low for seat ${seat} hh (sag ${sagFull.toFixed(1)} px): raise the anchors or lower the seat`);
  const sag = sagFull * (0.85 + 0.15 * L);
  const S = (x) => chord(x) + sag * 4 * uOf(x) * (1 - uOf(x)) + dentD * L * dentOf(x - seatX, dentW / 2);
  // near rim: 0.06 over the cloth, +0.29 over the hips (o.rim = [h, centre x px, half width hh] replaces that bump: the lie, a long wall 0.42 over the hips and knees); legs +1 / -1: the thighs lie on the rim on that side and press it down (0.22 hh over 3.2 hh, soft)
  const rimB = o.rim ? (x) => o.rim[0] * bump(x - o.rim[1], o.rim[2] * k) : (x) => 0.29 * bump(x - seatX, 0.9 * k);
  const legs = o.legs ?? 0, R = (x) => S(x) - (0.06 + L * rimB(x)) * k + 0.22 * k * L * Math.abs(legs) * bump(x - (seatX + legs * 0.95 * k), 1.6 * k);
  const F = (x) => R(x) - (0.1 + 0.15 * L * bump(x - seatX, 0.9 * k)) * k;
  const slope = (x) => (Math.atan2(S(x + 2) - S(x - 2), 4) * -180) / Math.PI;
  const tg = Math.tan(deg * D2R), sh = (x, y) => tg * (y - chord(x)), T = (p) => [p[0] + sh(p[0], p[1]), p[1]];
  const rope = (o.ropeLen ?? 0.55) * k, x0 = A[0] + rope * 1.1, x1 = B[0] - rope * 1.1, N = 56, xs = Array.from({ length: N + 1 }, (_, i) => lerp(x0, x1, i / N));
  const taper = (x) => ease(Math.min(x - x0, x1 - x) / (1.3 * k));
  const ring = (x, an) => T([x, R(x)]);                                     // where the cloth gathers into its rope
  const ra = ring(x0), rb = ring(x1), aa = T(A), bb = T(B), lw = Math.max(2, 0.06 * k);
  const line = (p, q, w, c, extra = "") => `<path d="M${n(p[0])},${n(p[1])} L${n(q[0])},${n(q[1])}" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" fill="none"${extra}/>`;
  const ropeSvg = (p, q) => line(p, q, lw * 1.7, INK) + line(p, q, lw * 0.95, "#c9a56a");
  const ringSvg = (p) => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(0.1 * k)}" fill="#c9a56a" stroke="${INK}" stroke-width="${n(0.04 * k)}"/>`;
  // ---- back: the far wall (the inside of the far side, seen above the near rim) and the far rope strand
  const farTop = xs.map((x) => T([x, lerp(R(x), F(x), taper(x))])), farBot = xs.map((x) => T([x, R(x) + 0.2 * k * taper(x)]));
  const farPath = pathD([...farTop, ...farBot.reverse()]), farRim = smoothD(farTop, false, 0.4);
  const back = `<path d="${farPath}" fill="${mix(baseS, "#1a1040", 0.25)}" stroke="${INK}" stroke-width="${n(inkW(k))}" stroke-linejoin="round"/>` +
    `<path d="${farRim}" fill="none" stroke="${cream}" stroke-width="${n(0.05 * k)}" stroke-linecap="round" opacity="0.8"/>` +
    ropeSvg(T([A[0] + rope * 0.1, A[1] - 0.12 * k]), [ra[0], ra[1] - 0.12 * k]) + ropeSvg(T([B[0] - rope * 0.1, B[1] - 0.12 * k]), [rb[0], rb[1] - 0.12 * k]);
  // ---- front: the near band: top = the near rim R, bottom = R + bandH; stripes, a woven diamond strip, fringe, near rope strand
  const deepC = o.deepAt ?? seatX, bandHx = (x) => bandH + (o.deep ?? 0.3) * k * L * bump(x - deepC, 1.8 * k);   // the cloth hangs 0.3 hh deeper under the sitter: 0.9 hh deep (0.35 over the seat, belly 0.55 under it)
  const bandAt = (x, f) => T([x, R(x) + bandHx(x) * f * taper(x)]);
  const strip = (f0, f1, fill, w = 0) => `<path d="${pathD([...xs.map((x) => bandAt(x, f0)), ...xs.map((x) => bandAt(x, f1)).reverse()])}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round"` : ""}/>`;
  let front = strip(0, 1, base, inkW(k));
  front += strip(0, 0.16, cream) + strip(0.22, 0.34, gold) + strip(0.86, 1, cream) + strip(0.78, 0.84, gold);
  const dW = 0.38 * k;   // diamonds in the woven strip 0.36..0.76
  for (let x = x0 + dW * 0.5; x < x1 - dW * 0.3; x += dW) {
    const tp = taper(x); if (tp < 0.6) continue;
    const c = bandAt(x, 0.56), hh = bandHx(x) * 0.2 * tp, hw = dW * 0.46;
    front += `<path d="${pathD([[c[0], c[1] - hh], [c[0] + hw, c[1]], [c[0], c[1] + hh], [c[0] - hw, c[1]]])}" fill="${gold}" stroke="${baseS}" stroke-width="${n(0.015 * k)}"/>` +
      `<path d="${pathD([[c[0], c[1] - hh * 0.45], [c[0] + hw * 0.45, c[1]], [c[0], c[1] + hh * 0.45], [c[0] - hw * 0.45, c[1]]])}" fill="${base}"/>`;
  }
  // fringe: tassels along the bottom edge, 0.2 hh apart, lengths cycle 0.8..1.0 of `fringe`
  let tass = "";
  for (let x = x0 + 0.25 * k, i = 0; x < x1 - 0.2 * k; x += 0.2 * k, i++) {
    const p = bandAt(x, 1), l = fr * (0.8 + 0.2 * ((i * 5) % 3) / 2) * taper(x), q = [p[0] + tg * l * 0.3, p[1] + l];
    tass += line(p, q, 0.085 * k, INK) + line(p, q, 0.045 * k, cream);
  }
  front = tass + front + ringSvg(ra) + ringSvg(rb) + ropeSvg(T([A[0] + rope * 0.1, A[1]]), ra) + ropeSvg(T([B[0] - rope * 0.1, B[1]]), rb);
  const seatOut = low != null ? (floor - S(seatX)) / k + 0.14 * L : seat;
  return { back, front, S, R, F, slope, sh, k, floor, seatX, seat: seatOut, A, B, load: L, sway: deg, colour: base, gold };
}

// ---- helpers shared by the poses
const nearOf = (Y) => (Math.sin(Y * D2R) >= 0 ? "R" : "L");                       // the side of the body nearer to the camera
const sdOf = (S) => (S === "L" ? 1 : -1);
const screenX = (p, at, Y) => at.x + (p[0] * Math.cos(Y * D2R) + p[2] * Math.sin(Y * D2R)) * at.k;
// a foot hanging: ankle target -> ball (pitch deg, heel up about the ball)
const ballFor = (ankle, pitch, P) => { const F = P.foot, c = Math.cos(pitch * D2R), s = Math.sin(pitch * D2R), a = -0.47 * F, b = P.ankle; return [ankle[0], ankle[1] - (-a * s + b * c), ankle[2] - (a * c + b * s)]; };
const frameOf = (A, H, o, yawDefault) => {
  const P = A.P, k = H.k, Y = o.yaw ?? yawDefault, xp0 = o.x ?? H.seatX, yS = H.S(xp0), xp = xp0 + H.sh(xp0, yS);
  return { P, k, Y, xp, xp0, yS, seatH: (H.floor - yS) / k };
};

export function hammockSit(A, H, t, o = {}) {
  const f = frameOf(A, H, o, 90 * A.dir), { P, k, Y, xp, xp0, seatH } = f, sgn = Math.sin(Y * D2R) >= 0 ? 1 : -1, dangle = o.dangle ?? true;
  const p = stand(t, { contra: A.dir, blinks: [1.1, 3.6] }, P);
  p.side = 0; p.roll = 0; p.pitch = (o.lean ?? 3) - 0.5 * H.slope(xp0) * sgn; p.bend = 0; p.legPole = undefined; p.expr = o.expr ?? "calm";
  const ry = seatH + 0.14;
  p.root = [0, ry, 0];
  const phi = (8 + (o.legSwing ?? 4) * Math.sin((2 * Math.PI * ((o.swingPhase ?? 0) + t - 0.25)) / 2)) * D2R;
  p.feet = {};
  if (dangle) {
    const soleY = o.soleY ?? 0.5, sinT = clamp((ry - P.shin * Math.cos(phi) - soleY - P.ankle) / P.thigh, -0.05, 0.14), th = Math.asin(sinT);
    for (const S of ["L", "R"]) {
      const sd = sdOf(S), kz = P.thigh * Math.cos(th), ky = ry - P.thigh * Math.sin(th), an = [sd * P.hw, ky - P.shin * Math.cos(phi), kz - P.shin * Math.sin(phi)];
      p.feet[S] = { ball: ballFor(an, 22, P), pitch: 22, planted: false, yaw: 0 };
    }
  } else {   // feet flat on the floor, ahead of the knees (the adult at knee height): the thigh is level, the shin plumb
    for (const S of ["L", "R"]) { p.feet[S] = { ball: [sdOf(S) * P.hw, 0, o.footZ ?? 0.75], pitch: 0, planted: true, yaw: 0 }; }
  }
  p.cloth = { run: 0, kneel: 0, sit: dangle ? 1 : 0 }; p.sway = 0;
  // arms: the near hand lies on the rim 0.35 hh ahead of the pelvis (wrist 0.06 over it), the far hand in the lap
  const J = solve(p, P).J, T = torso(p, P), nS = nearOf(Y), fS = nS === "L" ? "R" : "L", at0 = { x: xp, y: H.floor, k, yaw: Y };
  const xh = xp0 + sgn * 0.4 * k, rimH = (H.floor - H.R(xh)) / k, sd = sdOf(nS), sh = nS === "L" ? T.sL : T.sR;
  p.hands = { ...p.hands, [nS]: { at: [sd * 0.55, rimH + 0.08, 0.4], elbow: add(sh, [sd * 0.4, -0.6, -0.5]), pose: "open" } };
  const th = add(mul(add(J["hip" + fS], J["knee" + fS]), 0.5), [sdOf(fS) * 0.05, 0.2, 0.05]), shF = fS === "L" ? T.sL : T.sR;
  p.hands[fS] = { at: th, elbow: add(shF, [sdOf(fS) * 0.4, -0.6, -0.8]), pose: "open" };
  return { pose: p, at: at0, kind: "sit", dangle, sgn, near: nS, rimX: xh, state: { pose: p, Y, x: 0 } };
}

// the pelvis x (px) for a lie whose HEAD is 25 % of the span from the head-side anchor: head-to-hip along the 35 deg torso, horizontal; build hammock(a, b, 1, { seatX: lieX(...), low: 2, rim: lieRim(...) })
export function lieX(A, a, b, k, o = {}) {
  const [L0, R0] = a[0] <= b[0] ? [a, b] : [b, a], right = (o.head ?? "right") !== "left", P = A.P, hx = right ? R0[0] - 0.25 * (R0[0] - L0[0]) : L0[0] + 0.25 * (R0[0] - L0[0]);
  return hx + (right ? -1 : 1) * (P.head - P.hip) * Math.cos((o.incline ?? 35) * D2R) * k;
}
// the near wall of a lie (hammock option `rim`): 0.42 hh over the hips and knees, 0.06 at the head end; and where the belly hangs deepest (option deepAt)
export const lieRim = (px, k, head = "right") => ({ rim: [0.42, px + (head === "left" ? 1 : -1) * 1.2 * k, 2.4], deepAt: px + (head === "left" ? 1 : -1) * 1.2 * k });

export function hammockLie(A, H, t, o = {}) {
  const f = frameOf(A, H, o, o.head === "left" ? 90 : -90), { P, k, Y, xp, xp0, seatH } = f, hr = o.head === "left" ? -1 : 1;   // the head on the side hr (+1 right)
  const s0 = {}, inc = o.incline ?? 35, p = stand(t, { contra: A.dir, blinks: [1.1, 3.6] }, P);
  // facing away from the head (forward = toward the feet): yaw -90 puts forward on screen left; the torso leans back 90 - incline deg
  p.side = 0; p.roll = 0; p.pitch = -(90 - inc); p.bend = 0; p.expr = o.expr ?? "calm"; p.twist = 0;
  p.root = [0, seatH + 0.2, 0];
  const body = Math.sin(Y * D2R) >= 0 ? 1 : -1;   // forward = screen right when body = 1; the feet side is the forward side
  p.feet = {}; p.legPole = [0, 1, 0.3];
  // the legs lie ON the cloth: the feet go to the point of the curve 0.95 of the leg away from the pelvis, on the feet side (forward), 0.2 hh over the surface
  const Ll = 0.95 * (P.thigh + P.shin) * k; let xa = xp0, xb = xp0 + body * (P.thigh + P.shin) * k;
  for (let i = 0; i < 30; i++) { const m = (xa + xb) / 2, d = Math.hypot(m - xp0, H.S(m) - H.S(xp0)); if (d < Ll) xa = m; else xb = m; }
  const xf = (xa + xb) / 2, zf = (xf - xp0) / k / Math.sin(Y * D2R), yf = (H.floor - H.S(xf)) / k + 0.22;
  for (const S of ["L", "R"]) { const sd = sdOf(S), an = [sd * P.hw * 0.9, yf, zf]; p.feet[S] = { ball: ballFor(an, 40, P), pitch: 40, planted: false, yaw: 0 }; }
  s0.xf = xf;
  p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0;
  const T = torso(p, P), nS = nearOf(Y), fS = nS === "L" ? "R" : "L", sd = sdOf(nS), sh = nS === "L" ? T.sL : T.sR;
  // the near arm hangs over the near edge: the wrist 0.5 hh under the rim, a hand-width ahead of the shoulder, the elbow out toward the viewer
  const shS = project(sh, { x: xp, y: H.floor, k, yaw: Y }, Y), xw = shS[0] + body * 0.3 * k, yw = H.R(xw) + 0.5 * k, X = sd * 0.55;
  const wr = [X, (H.floor - yw) / k, ((xw - xp) / k - X * Math.cos(Y * D2R)) / Math.sin(Y * D2R)];
  p.hands = { ...p.hands, [nS]: { at: wr, elbow: [sd * 0.85, (sh[1] + wr[1]) / 2 + 0.05, (sh[2] + wr[2]) / 2], pose: "open" } };
  const shF = fS === "L" ? T.sL : T.sR;
  p.hands[fS] = { at: add(T.waist, mv(T.Ru, [sdOf(fS) * 0.35, 0.1, 0.5])), elbow: add(shF, mv(T.Ru, [sdOf(fS) * 0.5, -0.7, -0.3])), pose: "open" };
  p.head = { ...p.head, yaw: o.headYaw ?? -40 * body, nod: o.nod ?? 10, tilt: o.tilt ?? 0 };
  const at = { x: xp, y: H.floor, k, yaw: Y };
  void hr;
  return { pose: p, at, kind: "lie", near: nS, xf: s0.xf, xp0, cover: o.cover ?? "#7a3a62", gold: o.gold ?? H.gold, state: { pose: p, Y, x: 0 } };
}

// the blanket bump over the lower body: from just under the waist over the hips, knees, shins to the toes, outline 0.42 hh either side of the joint line
function coverSvg(person, s, H) {
  const T2 = (p) => [p[0] + H.sh(p[0], p[1]), p[1]];
  const { pose, at } = s, k = at.k, P = person.fig.P, Y = at.yaw, J = solve(pose, P).J, T = torso(pose, P);
  const scr = (q) => project(q, at, Y), toe = (S) => J["toe" + S], mid = (a, b) => mul(add(a, b), 0.5);
  const path = [add(T.waist, mv(T.Ru, [0, 0.2, 0])), mid(J.hipL, J.hipR), mid(J.kneeL, J.kneeR), mid(J.ankleL, J.ankleR), add(mid(toe("L"), toe("R")), [0, 0.15, 0.1])].map((q) => scr(q));
  const top = [], bot = [];
  path.forEach((q, i) => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], d = unit([b[0] - a[0], b[1] - a[1], 0]);
    let nx = -d[1], ny = d[0]; if (ny > 0) { nx = -nx; ny = -ny; }
    const w = (i === 0 ? 0.3 : i === path.length - 1 ? 0.3 : 0.5) * k;   // the body a 0.5 bump in the cloth
    top.push([q[0] + nx * w, q[1] + ny * w]); bot.push([q[0] - nx * w * 0.9, q[1] - ny * w * 0.9]);
  });
  const rimPts = [path[0], path[path.length - 1]].map((q) => q), xA = path[0][0], xB = path[path.length - 1][0], pts2 = Array.from({ length: 9 }, (_, i) => { const x = lerp(xB, xA, i / 8); return T2([x, H.R(x) + 0.1 * k]); });
  void bot; void rimPts;
  const outline = [...top, ...pts2], dd = smoothD(outline, true, 0.4), col = s.cover, colS = shadeOf(col), id = uid("cv");
  let g = `<path d="${dd}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/><path d="${dd}" fill="${col}"/><clipPath id="${id}"><path d="${dd}"/></clipPath>`;
  g += `<g clip-path="url(#${id})">`;
  const a = path[1], b = path[3], steps = 7;   // a row of diamonds along the bump
  for (let i = 0; i < steps; i++) {
    const u = 0.1 + (0.8 * i) / (steps - 1), cx = lerp(a[0], b[0], u), cy = lerp(a[1], b[1], u) - 0.12 * k, r = 0.14 * k;
    g += `<path d="${pathD([[cx, cy - r], [cx + r * 0.8, cy], [cx, cy + r], [cx - r * 0.8, cy]])}" fill="${s.gold}" opacity="0.9"/>`;
  }
  g += `<path d="${pathD([path[1], path[2], path[3], [path[3][0] + 2, path[3][1] + 0.9 * k], [path[1][0], path[1][1] + 0.9 * k]])}" fill="${colS}" opacity="0.35"/></g>`;
  return g;
}

export function drawHammock(person, H, s) {
  const { pose, at } = s, k = at.k;
  const ds = person.layers?.length ? drawLayered : drawStock;
  let svg = H.back + ds(person, pose, at);
  if (s.kind === "sit") {
    // the near band hides the hips and the start of the thighs; what hangs past the knees (shins, feet, skirt hem) is IN FRONT of it: the figure is
    // drawn again over the band, clipped to the region past the knees (dangling feet) or, for a robe or skirt that falls to the floor (feet flat), to
    // everything under the hip joint; the logs stay as the first draw made them
    const R = person.fig.solve(pose, at), id = uid("sc");
    let cl;
    if (s.dangle) {
      const sgn = s.sgn, kn = ["L", "R"].map((S) => R.P["knee" + S]), kx = sgn > 0 ? Math.min(...kn.map((q) => q[0])) : Math.max(...kn.map((q) => q[0])), ky = Math.min(...kn.map((q) => q[1])), x0 = kx - sgn * 0.1 * k, x1 = x0 + sgn * 6 * k;
      cl = `<rect x="${n(Math.min(x0, x1))}" y="${n(ky - 0.05 * k)}" width="${n(Math.abs(x1 - x0))}" height="${n(8 * k)}"/>`;
    } else cl = `<rect x="-4000" y="${n(Math.min(R.P.hipL[1], R.P.hipR[1]) + 0.02 * k)}" width="8000" height="8000"/>`;
    svg += H.front + `<clipPath id="${id}">${cl}</clipPath><g clip-path="url(#${id})">${quiet(() => ds(person, pose, at))}</g>`;
  } else {
    const R = person.fig.solve(pose, at), w = R.P["wrist" + s.near], id = uid("sc");
    svg += coverSvg(person, s, H) + H.front;
    svg += `<clipPath id="${id}"><circle cx="${n(w[0])}" cy="${n(w[1])}" r="${n(0.7 * k)}"/></clipPath><g clip-path="url(#${id})">${quiet(() => ds(person, pose, at))}</g>`;
  }
  return svg;
}

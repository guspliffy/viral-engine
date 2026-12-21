// Jorōgumo (Japan, 1970s): THE PROPS LIB (builder P3, 11 Dec 2026): the little red sandal (shared, every state), the woodcutter's axe, the long bamboo pole.
// The sandal is the story's planted object: it floats off (2), a pale hand takes it under (12), she holds it by its strap (16), it sits on the genkan step (18-19), the thread drags it out
// through the door gap (22), and a WET one is on the false girl's foot (34, 39). Look: loving hand-made detail, ink outline #15111c, flat colours, NO gradient, NO glow, NO lettering.
// ============================== USAGE ==============================
//   import * as JP from "./legend-joro-props.mjs";
//   JP.prop(kind, x, y, k, st = {}, t = 0) -> svg string (one <g>, no <svg> wrapper).  kind "sandal" | "axe" | "pole".  x, y = screen px of the prop's ORIGIN (per kind below),
//     k = px per cm (a girl's head ~ 18 cm: k 5 ~ the stock child at k 88; the sandal reads red at k >= 2.5), t = seconds (bob, swing, rings, drop, drag, slide).
//     Every shape is drawn in cm and laid with translate(x y) ... scale(k); lines are px wide (never thinner than 1.4 px).  st.dir = +1 | -1 (the toe / the head points right | left, default 1).
//     st.rot (deg clockwise) turns the whole prop about its origin.  Deterministic: seeded hashes only, t is the only clock; clip ids come from a hash of the call, so NO resetIds is needed.
//   JP.LAST = what the last prop() call computed, in SCREEN px: { kind, state, centre: [x, y], rings: [{ x, y, rx, ry, a }], drop: { x, y, r, phase, x0, y0, g, tForm, tFall, land }, tip, entry, contacts, grips, plop, lowest }.
//   JP.points(kind, x, y, k, st, t) -> the same object without the svg.  JP.gripPoint(kind, st, which) -> { p: [x, y] cm from the origin, pose: "pinch" | "grip" | "hold" | "open" } (for gripTarget / reachTo).
//   JP.SIZE = { sandal: { len, w }, axe, pole } cm;  JP.KINDS;  JP.holdSpec(kind, k, st) -> the object stock/hold.mjs holdProp wants ({ id, grip, k, turn, rot0, draw });  JP.ROT0 per kind.
//   JP.footPoints(person, pose, at, side) -> { heel, ball, toe, ankle, k } in screen px (+ z in hh), the stock foot's own points: give the result as st.foot for the sandal's onFoot state.
//   JP.look = { mood(th), resetIds(), threat() }: the prop colours follow mood(th) 0..1 a little (props keep their colour: they are the story).  Call JP.look.mood(th) before the frame's props.
//
// ---------------------------------------------------------------- SANDAL  (a small girl's zori: sole 24 x 9 x 2 cm, cream insole, RED sole-edge band, red cloth thong strap (hanao) in a V)
//   Origin = the sole's BASE CENTRE (the point under its middle, on the surface it stands on), except "strap" (origin = the GRIP point, the pinch at the top of the strap) and "float" (origin = the
//   sole centre ON the waterline).  Colours: sole edge #c4262e, strap #b8222c, insole cream #efe2c4; wet: darker red #7d1520, darker cream, a glint line.  Reads red side-on at 70 px (k 2.9).
//   st.state (default "step"):
//   "step"   on a floor.  st.yaw 0 (deg, the sole's plan angle: 0 = side view, toe to st.dir; 90 = toe toward the camera), st.pitch 0.35 (how much floor you see: 0 edge-on, 1 plan view), st.tilt 0 (deg, toe up).
//            Grip (for a hand picking it up): the strap arch  JP.gripPoint("sandal", st) -> [3, -5.5] "pinch".
//   "float"  tilted, half sunk, bobbing: st.water = screen y of the waterline (default y), st.tilt 12 (deg, toe up), st.sink 0..1 (0 = floating, 1 = gone under: 0.6 s pulls it down and tips it toe-up
//            35 deg; at 1 it is drawn only as the tinted shape under the water and is fully under by 1), st.path = (t) -> [x, y] (screen px: the drift path; else x, y), st.rings 1 (0..1 amount of
//            the rings round the hull; 0 = none; a ring is drawn at the sandal's edge, 3 rings 0.4 s apart, r 7-17 cm, pitch-flattened), st.pitch 0.3, st.yaw 15 (it turns slowly: +-10 deg).
//            Returns LAST.rings (centre, rx, ry, alpha) so the falls builder can pour the same rings into the water.  Below the waterline the sandal is a faint teal-tinted copy (opacity 0.45).
//   "strap"  hangs from a held strap: x, y = the grip point (where the fingertips pinch); the sole hangs 11 cm below, toe up, tilted st.toeTilt 28 deg toward st.dir, the 3 strap lines (2 arms + the post)
//            meet at the grip in a 1.6 cm knot.  st.hand = (t) -> [x, y] screen px of the grip over time: the sandal is a PENDULUM (L 11 cm, damped 2.2 /s, period 0.67 s) driven by the hand's
//            acceleration, so it lags the hand by about 6 f; st.sim0 0 (the s the pendulum starts at rest), st.alpha0 0 (deg), st.sway 3 (deg of idle swing when there is no st.hand, 0.67 s period).
//            Grip: JP.gripPoint("sandal", { state: "strap" }) -> [0, 0] "pinch" (the hand holds the origin: holdSpec turn false).  LAST.centre = the sole centre.
//   "drag"   pulled by its strap over a floor: st.pull = (t) -> [x, y] screen px of the thread's end (a point on the floor line, at the toe post); st.rope 6 (cm between the post and the pull point),
//            st.sim0 0 (s), st.floor = the floor y px (default y), st.yaw0 (deg, default 0 / 180 by dir), st.pitch 0.3, st.start = [x, y] of the base centre at sim0 (default x, y).  The toe leads, the heel
//            trails, the sole turns to the pull; the toe lifts 8 deg when the strap is taut.  st.sill = { x: px of the sill edge, h: 12 cm drop outside, dir: 1 | -1 (the way it travels) }: the sole
//            slides over the edge, tips (centre past the edge) toe-down up to 30 deg, the heel clears and it drops flat onto the lower floor h cm lower.  LAST.post = the strap post (screen px) = where the thread ties.
//   "onFoot" on a stock foot: st.foot = JP.footPoints(...) ({ heel, ball, toe, k }); the sole 1.12 x the foot, edge-on to the floor (st.pitch 0), the sole band is drawn IN FRONT of the foot's lowest 2 cm
//            (the foot stays where the stock draws it), the strap = a V over the foot from the sole sides to the post between toes 1-2.  Draw the child first, then the sandal.  Works at yaw 0 / 35 / 90 / 180 and kneeling (st.foot comes from the foot's heel/ball/toe incl. its tilt; a sole turned away shows its underside: dark plate, tread ticks, no strap).
//   wet 0..1 (any state, default 0): darker red + cream, a glint line along the rim and the strap.  st.drop = seconds since the drop formed (undefined: no drop): ONE drop forms at the lowest
//            point of the sole (0 .. 0.45 s: grows 0.2 -> 0.9 cm (min 2.4 px), stretches), hangs, then falls (g 700 cm/s2) and is gone at st.dropLand (screen y px, default 140 cm below) = LAST.drop { x, y, r, phase
//            "form" | "fall" | "gone", x0, y0 (where it forms), g (px/s2), tForm 0.45, tFall (s since formed it lands), land: [x, y] }.  The board lands it on a wrist by setting st.dropLand to the wrist y.
//   st.wetDry: ignore.  Return values (LAST): centre, lowest (the lowest sole point = where the drop forms), post, arch (the strap's top), rings, drop.
//
// ---------------------------------------------------------------- AXE  (a woodcutter's axe: ash handle 71 cm x 3.2 thick with a slight S and a butt knob, its tip 2 cm past the head; grey iron head #6f7a86 / #4a535e, poll 3 cm behind the handle, blade 14 cm long flaring 6 -> 11 cm, bright edge band #e8eef2 1 cm, outline #15111c 3 px)
//   Upright drawing (state "held", default): ORIGIN = the handle's BUTT end, the handle runs up (-y) 70 cm, the head sits at the top, the edge points to +x (st.dir -1 mirrors it).
//   "held"   grip = the lower third of the handle  JP.gripPoint("axe", st) -> [0, -22] "hold" (the hand closes round the handle there).  The hold spec turns the axe with the hand (turn true, ROT0 180).
//            For a run: carried in the near hand, head up and forward; for the blow: A.strike + holdProp (the same spec).
//   "strike" = the same shape as "held", for A.strike + holdProp (turn true): grip [0, -10] (the hand near the BUTT), ROT0 0 (the handle follows the fingers: head up when the hand is raised, head DOWN when the arm hangs, edge to the front
//            at the blow), so after the blow the axe hangs head-down in the hand (proof: axe-hold.mjs "strike").  Use "held" (grip [0, -22], ROT0 180) for the carry in a run: head up, edge forward.
//   "lying" | "palms" | "sliding": the axe LIES with the handle along x, the head at +x (st.dir -1: the head to -x), the blade face to the camera and the cutting edge toward the viewer (st.edge "down" |
//            "up", default "down"), seen from a little above (st.pitch 0.62, 1 = flat on the camera).  ORIGIN for all three = the SUPPORT point under the handle, 32 cm from the butt
//            (the surface it rests on); the handle is 3 cm thick, so its centre line is 1.5 cm above the origin; the head end is at +38 cm, the butt at -32 cm.
//     "lying"  on a floor, a rock or across knees (st.rot turns it a few degrees, st.tilt 0 deg rocks it).  st.yaw 0 (deg, the plan angle: 0 = the handle across the screen, 90 = pointing at the camera; across a man's
//              knees turn it to -(his body yaw)).
//     "palms"  flat on two open palms: LAST.contacts = [[x, y], [x, y]] screen px, the two points the palms' tops touch (14 cm either side of the origin, ON the handle's underside); JP.gripPoint("axe",
//              { state: "palms" }, "A" | "B") -> [-14, 0] | [14, 0] "open".  Give them to reachTo (pose "open") so the hand's own grip lands there.
//     "sliding" off a rock edge, then sinking: st.rock = { x, y } screen px of the rock's edge corner (the axe starts at x, y ON the rock top, sliding toward st.dir: speed from rest, 40 cm/s2), st.water = the
//            waterline y px (default 90 cm under the corner), st.t0 0 (s the slide starts); t - t0: slide -> tips over the corner (CoM 1 cm past) -> pivots to 55 deg -> falls (g 980 cm/s2) turning ->
//            enters the water (LAST.plop = [x, y] screen px where the head first meets the waterline; ring this) -> sinks slowly (starts at the entry speed, decays to 18 cm/s, rolls, tints teal and
//            fades to 25 % by 60 cm under).  LAST.plop null before; LAST.tPlop = s since t0 of the plop (read it with t0 = 0 once: JP.points(...) at t big).
//   Sizes (X7 fix, 11 Dec): handle 71 cm, 3.2 thick; head 6 cm tall at the eye, 11 cm at the edge, 14 cm out from the handle + poll 3 cm behind it; butt knob 4.8 cm wide. Grips and contacts unchanged.
//
// ---------------------------------------------------------------- POLE  (a 300 cm bamboo pole, olive-yellow, nodes every 35 cm, 3.6 cm thick at the butt, 2.2 at the tip)
//   Origin = the BUTT end; the pole runs along +x at st.ang deg (clockwise from +x; 0 = to the right, 90 = straight down, -90 = straight up; default 0).  st.dir -1 mirrors (runs to -x).
//   Two-handed: JP.gripPoint("pole", st, "A" | "B") -> [55, 0] | [125, 0] cm "grip" (A near the butt, B 70 cm up); LAST.grips = both in screen px, LAST.tip = the tip (screen px).
//   Water: st.water = the screen y of the waterline: the part of the pole under it is the faint teal copy (opacity 0.5), a dark meniscus ellipse hugs it where it enters; LAST.entry = the point
//   where the axis crosses the waterline (null if the pole is clear), LAST.tipIn true when the tip is under; LAST.rings = [{ x, y, rx, ry, a }] round the entry (the falls builder pours the water).
//   st.sweep: none (the board turns st.ang).
//
// Deterministic: no Math.random, no wall clock.
const INK = "#15111c", TAU = Math.PI * 2, D2R = Math.PI / 180;
const num = (v) => +(+v).toFixed(2);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, u) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
const hashS = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };

let TH = 0;
export const look = { mood(th = 0) { TH = clamp(th, 0, 1); return TH; }, resetIds() {}, threat: () => TH };
const tc = (c) => mix(c, "#171530", 0.28 * TH);          // props keep their own colour but sink a little in threat frames

export const KINDS = ["sandal", "axe", "pole"];
export const SIZE = { sandal: { len: 10, w: 26, hero: 12 }, axe: { len: 78, w: 30, hero: 5 }, pole: { len: 300, w: 4, hero: 2.6 } };
export const ROT0 = { sandal: 0, axe: 180, pole: 180 };   // axe "strike": 0 (see holdSpec)
export let LAST = {};

// ---------------------------------------------------------------- 2D helpers
const rot2 = (v, deg) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
const path = (pts, close) => "M" + pts.map((p) => `${num(p[0])} ${num(p[1])}`).join("L") + (close ? "Z" : "");
const polyArea = (q) => { let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], r = q[(i + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1]; } return a / 2; };
const lw = (ks, m = 1) => Math.max(1.4, Math.min(3.4, ks * 0.3)) * m;
const bez = (a, b, c, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]; });
const teardrop = (x, y, r) => `M${num(x)} ${num(y - 2.1 * r)}C${num(x + 0.15 * r)} ${num(y - 1.2 * r)} ${num(x + r)} ${num(y - 0.7 * r)} ${num(x + r)} ${num(y + 0.2 * r)}A${num(r)} ${num(r)} 0 0 1 ${num(x - r)} ${num(y + 0.2 * r)}C${num(x - r)} ${num(y - 0.7 * r)} ${num(x - 0.15 * r)} ${num(y - 1.2 * r)} ${num(x)} ${num(y - 2.1 * r)}Z`;

// ================================================================ SANDAL
const T = 2.0;                                           // sole thickness (cm)
const HALF = [[0, 0], [0.02, 1.5], [0.06, 2.5], [0.15, 3.1], [0.3, 3.3], [0.5, 3.6], [0.7, 4.2], [0.85, 4.5], [0.94, 4.0], [0.985, 2.7], [1, 0]];   // s (0 heel .. 1 toe) -> half width (cm) of a 9 cm wide sole
const half = (s) => { s = clamp(s); for (let i = 1; i < HALF.length; i++) if (s <= HALF[i][0]) { const a = HALF[i - 1], b = HALF[i]; return lerp(a[1], b[1], ease((s - a[0]) / (b[0] - a[0]))); } return 0; };
const OUT = (() => { const o = []; for (let i = 0; i <= 28; i++) { const s = i / 28; o.push([-12 + 24 * s, half(s)]); } for (let i = 27; i >= 1; i--) { const s = i / 28; o.push([-12 + 24 * s, -half(s)]); } return o; })();
const hw = (u) => half((u + 12) / 24);
const U_POST = 7.5, U_SIDE = -1.0;                       // strap post (toe end) and the two side anchors (cm along the sole)
const COL = { red: "#c4262e", redD: "#8f1a24", strap: "#b8222c", strapL: "#d8505a", cream: "#efe2c4", creamD: "#cdb98f", wetRed: "#7d1520", wetRedD: "#560e17", wetCream: "#a99a7e", glint: "#f4ece4", water: "#d6e6ee", waterD: "#6f8fa6", teal: "#2f5a5a" };

// a frame: F.P(u, v, h) -> screen [x, y] with u along the sole, v across it, h up (cm); F.ks = px per cm (reference)
function frame(o, k, yaw, pitch, flip = 1, roll = 0) {
  const c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R), ce = Math.sqrt(Math.max(0, 1 - pitch * pitch));
  let U = [k * c, k * s * pitch], V = [-k * s, k * c * pitch], H = [0, -k * ce];
  U[0] *= flip; V[0] *= flip; H[0] *= flip;
  const F = mk(o, U, V, H, k, roll); F.mirror = flip; return F;
}
function mk(o, U, V, H, ks, roll = 0) {
  if (roll) { U = rot2(U, roll); V = rot2(V, roll); H = rot2(H, roll); }
  return { o, U, V, H, ks, P: (u, v, h = 0) => [o[0] + u * U[0] + v * V[0] + h * H[0], o[1] + u * U[1] + v * V[1] + h * H[1]] };
}

function sandalParts(F, o) {
  const w = clamp(o.wet ?? 0), red = mix(COL.red, COL.wetRed, w), redD = mix(COL.redD, COL.wetRedD, w), cream = mix(COL.cream, COL.wetCream, w), creamD = mix(COL.creamD, mix(COL.wetCream, "#6b5e48", 0.4), w);
  const strap = mix(COL.strap, COL.wetRed, w * 0.9), L1 = lw(F.ks), proj = (h) => OUT.map(([u, v]) => F.P(u, v, h));
  let s = "";
  const base = proj(0), top = proj(T);
  s += `<path d="${path(base, true)}" fill="${tc(redD)}" stroke="${INK}" stroke-width="${num(L1 * 1.25)}" stroke-linejoin="round"/>`;
  // the wall: one quad per outline edge (works edge-on too), red, with a darker strip along the bottom
  const quads = (h0, h1, col) => { let q = ""; for (let i = 0; i < OUT.length; i++) { const j = (i + 1) % OUT.length, a0 = F.P(OUT[i][0], OUT[i][1], h0), b0 = F.P(OUT[j][0], OUT[j][1], h0), b1 = F.P(OUT[j][0], OUT[j][1], h1), a1 = F.P(OUT[i][0], OUT[i][1], h1); q += `<path d="M${num(a0[0])} ${num(a0[1])}L${num(b0[0])} ${num(b0[1])}L${num(b1[0])} ${num(b1[1])}L${num(a1[0])} ${num(a1[1])}Z"/>`; } return `<g fill="${col}" stroke="${col}" stroke-width="0.6" stroke-linejoin="round">${q}</g>`; };
  s += quads(0, T, tc(red)) + quads(0, T * 0.4, tc(mix(redD, red, 0.35)));
  const det = (F.U[0] * F.V[1] - F.U[1] * F.V[0]) * (F.mirror ?? 1);
  if (det < -1e-3 * F.ks * F.ks) {   // the sole's underside faces the camera (a foot turned away, a kneeling rear foot): the bottom plate in the dark sole colour, tread ticks, no strap on this side
    s += `<path d="${path(base, true)}" fill="${tc(mix(redD, "#2a1418", 0.3 + 0.3 * w))}" stroke="${INK}" stroke-width="${num(L1 * 1.0)}" stroke-linejoin="round"/>`;
    if (F.ks >= 3) for (const u of [-8, -4, 0, 4, 8]) { const a = F.P(u, -hw(u) * 0.8, 0), b = F.P(u, hw(u) * 0.8, 0); s += `<path d="M${num(a[0])} ${num(a[1])}L${num(b[0])} ${num(b[1])}" stroke="${tc(redD)}" stroke-width="${num(L1 * 0.6)}" opacity="0.7" fill="none" stroke-linecap="round"/>`; }
    let lo2 = base[0]; for (const p of base) if (p[1] > lo2[1]) lo2 = p;
    return { svg: s, lowest: lo2, post: F.P(o.uPost ?? U_POST, 0, T), arch: F.P(3, 0, T + 3), centre: F.P(0, 0, T / 2), under: true };
  }
  // the two vertical silhouette lines at the screen extremes of the outline
  let imin = 0, imax = 0; base.forEach((p, i) => { if (p[0] < base[imin][0]) imin = i; if (p[0] > base[imax][0]) imax = i; });
  for (const i of [imin, imax]) s += `<path d="M${num(base[i][0])} ${num(base[i][1])}L${num(top[i][0])} ${num(top[i][1])}" stroke="${INK}" stroke-width="${num(L1 * 0.9)}" fill="none" stroke-linecap="round"/>`;
  s += `<path d="${path(top, true)}" fill="${tc(red)}" stroke="${INK}" stroke-width="${num(L1 * 0.8)}" stroke-linejoin="round"/>`;
  const ins = OUT.map(([u, v]) => F.P(u * 0.91, v * 0.78, T)), flat = Math.abs(polyArea(ins)) < 2;
  if (!flat) {
    s += `<path d="${path(ins, true)}" fill="${tc(cream)}" stroke="${tc(creamD)}" stroke-width="${num(L1 * 0.5)}" stroke-linejoin="round"/>`;
    if (F.ks >= 4) for (const u of [-7, -2.5, 2, 6.5]) { const a = F.P(u, -hw(u * 0.91) * 0.7, T), b = F.P(u, hw(u * 0.91) * 0.7, T); s += `<path d="M${num(a[0])} ${num(a[1])}L${num(b[0])} ${num(b[1])}" stroke="${tc(creamD)}" stroke-width="${num(L1 * 0.45)}" opacity="0.7" fill="none" stroke-linecap="round"/>`; }
    if (F.ks >= 4) { const a = F.P(-10.4, 0, T), b = F.P(-9.6, 0.6, T); s += `<path d="M${num(a[0])} ${num(a[1])}Q${num(b[0])} ${num(b[1])} ${num(F.P(-8.8, 0, T)[0])} ${num(F.P(-8.8, 0, T)[1])}" stroke="${tc(creamD)}" stroke-width="${num(L1 * 0.5)}" fill="none" stroke-linecap="round"/>`; }   // the heel dent
  }
  // the strap: two arms from the side anchors up to the post, an arch (o.arch cm) over the sole; or taut lines to o.grip
  const arch = o.arch ?? 3.6, uPost = o.uPost ?? U_POST, uSide = o.uSide ?? U_SIDE, sw = Math.max(1.6, F.ks * 1.05);
  const Pp = F.P(uPost, 0, T), arms = [];
  for (const sgn of [1, -1]) {
    const S0 = F.P(uSide, sgn * hw(uSide) * 0.94, T);
    let pts;
    if (o.grip) {
      const G = o.grip, mid = [(S0[0] + G[0]) / 2 + (sgn * F.ks * 0.5), (S0[1] + G[1]) / 2];
      pts = bez(S0, mid, G, 10);
    } else {
      const Q = F.P((uPost + uSide) / 2, sgn * hw(uSide) * 0.45, T + arch * 1.5);
      pts = bez(S0, Q, Pp, 12);
    }
    arms.push({ pts, y: pts.reduce((a, p) => a + p[1], 0) / pts.length });
  }
  if (o.grip) { const G = o.grip, mid = [(Pp[0] + G[0]) / 2 - F.ks * 0.4, (Pp[1] + G[1]) / 2]; arms.push({ pts: bez(Pp, mid, G, 10), y: 1e9 }); }
  arms.sort((a, b) => a.y - b.y);
  const strapCol = tc(strap);
  for (const a of arms) s += `<path d="${path(a.pts)}" fill="none" stroke="${INK}" stroke-width="${num(sw + L1 * 1.7)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const a of arms) s += `<path d="${path(a.pts)}" fill="none" stroke="${strapCol}" stroke-width="${num(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const a of arms) if (F.ks >= 3) s += `<path d="${path(a.pts.slice(1, -1))}" fill="none" stroke="${tc(mix(COL.strapL, COL.wetRed, w * 0.8))}" stroke-width="${num(Math.max(0.8, sw * 0.28))}" stroke-linecap="round" opacity="0.8" transform="translate(0 ${num(-sw * 0.18)})"/>`;
  const post = o.grip ?? Pp;
  s += `<circle cx="${num(post[0])}" cy="${num(post[1])}" r="${num(Math.max(1.6, F.ks * 0.8))}" fill="${strapCol}" stroke="${INK}" stroke-width="${num(L1 * 0.9)}"/>`;
  // wet: a glint along the near rim (toe half) and along the strap
  if (w > 0.05) {
    const g = [];
    for (let i = 0; i <= 8; i++) { const u = 1 + i * 1.1; g.push(F.P(u, hw(u) * 0.9, T)); }
    const g2 = [];
    for (let i = 0; i <= 8; i++) { const u = 1 + i * 1.1; g2.push(F.P(u, -hw(u) * 0.9, T)); }
    const near = g[4][1] > g2[4][1] ? g : g2;
    s += `<path d="${path(near)}" fill="none" stroke="${COL.glint}" stroke-width="${num(L1 * 0.7)}" stroke-linecap="round" opacity="${num(0.45 + 0.4 * w)}"/>`;
    const a0 = arms.at(-1) ?? arms[0], mid = a0.pts.slice(2, Math.max(4, a0.pts.length - 3));
    s += `<path d="${path(mid)}" fill="none" stroke="${COL.glint}" stroke-width="${num(L1 * 0.55)}" stroke-linecap="round" opacity="${num(0.4 + 0.4 * w)}" transform="translate(0 ${num(-sw * 0.25)})"/>`;
  }
  // lowest sole point (the drip point)
  let lo = base[0]; for (const p of base) if (p[1] > lo[1]) lo = p;
  return { svg: s, lowest: lo, post: Pp, arch: F.P((uPost + uSide) / 2, 0, T + arch * 0.75), centre: F.P(0, 0, T / 2) };
}

// the drop: forms at (x0, y0) over tForm s, hangs, falls
function dropState(st, lowest, k) {
  if (st.drop == null) return null;
  const u = st.drop, tForm = 0.45, g = 700 * k, x0 = lowest[0], y0 = lowest[1] + 0.2 * k, land = st.dropLand ?? (y0 + 140 * k);
  if (u < 0) return null;
  if (u < tForm) { const f = ease(u / tForm), r = (0.15 + 0.5 * f) * k; return { x: x0, y: y0 + r * 1.2 + f * 0.4 * k, r, phase: "form", x0, y0, g, tForm, tFall: tForm + Math.sqrt(Math.max(0, 2 * (land - y0) / g)), land: [x0, land] }; }
  const d = u - tForm, y = y0 + 0.9 * k * 1.6 + 0.5 * g * d * d, tFall = tForm + Math.sqrt(Math.max(0, 2 * (land - y0 - 1.04 * k) / g));
  return { x: x0, y: Math.min(y, land), r: Math.max(2.4, 0.8 * k), phase: y >= land ? "gone" : "fall", x0, y0, g, tForm, tFall, land: [x0, land] };
}
function dropSvg(d, k) {
  if (!d || d.phase === "gone") return "";
  const r = Math.max(1.6, d.r), s = d.phase === "fall" ? 1.0 : 0.9;
  return `<path d="${teardrop(d.x, d.y, r * s)}" fill="${COL.water}" stroke="${COL.waterD}" stroke-width="${num(Math.max(1, k * 0.2))}" stroke-linejoin="round"/><circle cx="${num(d.x - r * 0.3)}" cy="${num(d.y + r * 0.1)}" r="${num(Math.max(0.6, r * 0.22))}" fill="#fff" opacity="0.85"/>`;
}

// ---- pendulum (state strap): angle from vertical in deg (+ toward +x), driven by the hand's acceleration
function pendulum(st, k, t) {
  const t0 = st.sim0 ?? 0, L = 11, g = 980, c = 2.2, dt = 1 / 240;
  if (typeof st.hand !== "function") return (st.alpha0 ?? 0) + (st.sway ?? 3) * Math.sin((TAU * (t - t0)) / 0.67) * Math.exp(-0.2 * Math.max(0, t - t0)) + (st.ang ?? 0);
  const h = 1 / 60, X = (q) => st.hand(q), acc = (q) => { const a = X(q - h), b = X(q), d = X(q + h); return [(a[0] - 2 * b[0] + d[0]) / (h * h) / k, (a[1] - 2 * b[1] + d[1]) / (h * h) / k]; };
  let a = (st.alpha0 ?? 0) * D2R, w = 0;
  for (let q = t0; q < t - 1e-9; q += dt) { const [ax, ay] = acc(q), al = -((g - ay) / L) * Math.sin(a) - c * w - (ax / L) * Math.cos(a); w += al * dt; a += w * dt; if (Math.abs(a) > 1.4) { a = Math.sign(a) * 1.4; w = 0; } }
  return a / D2R + (st.ang ?? 0);
}

// ---- drag sim (state drag): the sandal's base centre and plan angle, from the pull point
function dragSim(x, y, k, st, t) {
  const t0 = st.sim0 ?? 0, dt = 1 / 120, rope = (st.rope ?? 6) * k, p = st.pitch ?? 0.3, dir = st.dir ?? 1, start = st.start ?? [x, y];
  let th = (st.yaw0 ?? (dir < 0 ? 180 : 0)) * D2R, C = [start[0], start[1]], taut = 0;
  const postOf = (c, a) => [c[0] + U_POST * k * Math.cos(a), c[1] + U_POST * k * Math.sin(a) * p];
  for (let q = t0; q < t - 1e-9; q += dt) {
    const Q = st.pull(q + dt), P = postOf(C, th), dx = Q[0] - P[0], dy = Q[1] - P[1], d = Math.hypot(dx, dy / Math.max(0.15, p));
    taut = d > rope ? 1 : Math.max(0, taut - dt * 6);
    if (d > rope) {
      const f = (d - rope) / d, P2 = [P[0] + dx * f, P[1] + dy * f], hx = P2[0] - C[0], hy = (P2[1] - C[1]) / Math.max(0.15, p), tgt = Math.atan2(hy, hx);
      let da = tgt - th; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
      th += da * 0.35;   // the sole swings round toward the pull
      C = [P2[0] - U_POST * k * Math.cos(th), P2[1] - U_POST * k * Math.sin(th) * p];
    }
  }
  return { C, th: th / D2R, taut };
}

// ---- sill tipping: c = cm the sole centre is past the edge -> { rot (deg, toe down +), dy (cm down), pivot: true while it turns about the corner }
function tipSill(c, hDrop) {
  const hf = 12;
  if (c <= 0) return { rot: 0, dy: 0, pivot: false };
  const b = hf + c, phiT = Math.min(Math.asin(clamp(hDrop / b, 0, 1)), 24 * D2R) / D2R;
  if (c < hf) return { rot: phiT * ease(c / 3), dy: 0, pivot: true };
  const u = ease((c - hf) / 6);
  return { rot: phiT * (1 - u), dy: hDrop * u, pivot: u < 1 };
}

// ---- the foot -> a sole frame
export function footPoints(person, pose, at, side = "L") {
  const names = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"], keep = names.map((a) => (Array.isArray(globalThis[a]) ? globalThis[a].length : -1));
  const def = person.def, k = at.k ?? 100, at2 = { ...at, k, on: undefined }, pose1 = def.pose ? def.pose(pose, at2) : pose;   // exactly what drawStock solves
  const R = person.fig.solve(pose1, at2);
  names.forEach((a, i) => { if (keep[i] >= 0 && Array.isArray(globalThis[a])) globalThis[a].length = keep[i]; });
  const f = (n) => { const p = R.P[n + side]; return [p[0], p[1], p[2] ?? 0]; };
  return { heel: f("heel"), ball: f("ball"), toe: f("toe"), ankle: f("ankle"), k };
}
function footFrame(foot, st) {
  const k = foot.k, h = foot.heel, b = foot.ball, t = foot.toe, p = st.pitch ?? 0, ce = Math.sqrt(1 - p * p);
  const dx = t[0] - h[0], dz = (t[2] - h[2]) * k, rise = h[1] - t[1], gl = Math.hypot(dx, dz) || 1e-6, L3 = Math.hypot(gl, rise);
  const ud = [dx / gl, dz / gl], psi = Math.asin(clamp(rise / (L3 || 1), -0.97, 0.97)), cp = Math.cos(psi), sp = Math.sin(psi);
  const u3 = [ud[0] * cp, sp, ud[1] * cp], v3 = [-ud[1], 0, ud[0]], h3 = [-sp * ud[0], cp, -sp * ud[1]];
  const Ls = 1.12 * L3, ks = Ls / 24, kv = (0.44 * L3) / 9, scr = (v, s) => [v[0] * s, (-v[1] * ce + v[2] * p) * s];
  const c = [h[0] + ud[0] * cp * (0.49 * L3), h[1] - sp * (0.49 * L3) + ud[1] * cp * 0.49 * L3 * p];
  const F = mk(c, scr(u3, ks), scr(v3, kv), scr(h3, ks), ks);
  const bf = Math.hypot(b[0] - h[0], (b[2] - h[2]) * k) / gl, fp = bf + 0.5 * (1 - bf);
  F.uPost = -12 + 21.43 * (0.07 + clamp(fp, 0.6, 0.95));
  F.base = [h[0], h[1]];
  return F;
}

function sandal(x, y, k, st, t) {
  const state = st.state ?? "step", dir = st.dir ?? 1, wet = st.wet ?? 0, o = { wet };
  let F, svg = "", rings = [], extra = {};
  const Lw = lw(k);
  if (state === "step" || state === "drag") {
    let pos = [x, y], yaw = st.yaw ?? 0, roll = (st.tilt ?? 0) * dir, p = st.pitch ?? (state === "drag" ? 0.3 : 0.35), flip = dir;
    let pivot = null, dy = 0;
    if (state === "drag") {
      const s = dragSim(x, y, k, st, t); pos = s.C; yaw = s.th; flip = 1; roll = -8 * s.taut;
      if (st.floor != null) pos = [pos[0], pos[1] + (st.floor - y) * 0];
      if (st.sill) {
        const sd = st.sill.dir ?? 1, c = ((pos[0] - st.sill.x) * sd) / k, tp = tipSill(c, st.sill.h ?? 12);
        dy = tp.dy * k; roll += tp.rot * (Math.cos(yaw * D2R) >= 0 ? 1 : -1); pivot = tp.pivot && tp.rot !== 0 ? [st.sill.x, st.floor ?? y] : null;
      }
    }
    F = frame(pos, k, yaw, p, flip, 0);
    if (roll) { const U = rot2(F.U, roll), V = rot2(F.V, roll), H = rot2(F.H, roll); let o2 = pos; if (pivot) { const d = [pos[0] - pivot[0], pos[1] - pivot[1]], r = rot2(d, roll); o2 = [pivot[0] + r[0], pivot[1] + r[1]]; } F = mk([o2[0], o2[1] + dy], U, V, H, k); }
    else if (dy) F = mk([pos[0], pos[1] + dy], F.U, F.V, F.H, k);
    const q = sandalParts(F, o); svg = q.svg; extra = q;
  } else if (state === "float") {
    const sink = clamp(st.sink ?? 0), p = st.pitch ?? 0.3, pa = st.path ? st.path(t) : [x, y], wy = st.water ?? y;
    const bob = 0.7 * Math.sin(TAU * 0.8 * t) * (1 - sink), tilt = ((st.tilt ?? 12) + 6 * Math.sin(TAU * (0.55 * t + 0.2)) * (1 - sink) + 35 * ease(sink)), yaw = (st.yaw ?? 15) + 10 * Math.sin(TAU * 0.17 * t);
    const down = -0.9 + bob + sink * (T + 3.6 + 4);   // cm below the waterline of the sole's base centre (the sole floats half sunk)
    const base = [pa[0], wy + Math.max(-2, down) * k + (pa[1] - y) * 0];
    const wl = st.path ? pa[1] : wy;
    const cx = pa[0], org = [cx, (st.path ? wl : wy) + down * k];
    F = frame(org, k, yaw, p, dir, tilt * dir);
    const q = sandalParts(F, o), id = "jc" + hashS(`${x}|${y}|${num(t)}|${state}`), wl2 = st.path ? pa[1] : wy, big = 4000;
    const rings0 = clamp(st.rings ?? 1);
    if (rings0 > 0) {
      for (let i = 0; i < 3; i++) {
        const ph = (((TAU * 0) + t / 1.2 + i / 3) % 1 + 1) % 1, r = (7 + 10 * ph) * k, a = (1 - ph) * 0.7 * rings0 * (1 - 0.5 * sink);
        rings.push({ x: cx, y: wl2, rx: r, ry: r * p, a });
        svg += `<ellipse cx="${num(cx)}" cy="${num(wl2)}" rx="${num(r)}" ry="${num(r * p)}" fill="none" stroke="#dfeff2" stroke-width="${num(Math.max(1.5, 0.45 * k))}" opacity="${num(a)}"/>`;
      }
    }
    const under = sink >= 1 ? 0 : 1;
    svg += `<defs><clipPath id="${id}a"><rect x="${num(cx - big)}" y="${num(wl2 - big)}" width="${2 * big}" height="${big}"/></clipPath><clipPath id="${id}b"><rect x="${num(cx - big)}" y="${num(wl2)}" width="${2 * big}" height="${big}"/></clipPath></defs>`;
    if (under) svg += `<g clip-path="url(#${id}a)">${q.svg}</g>`;
    svg += `<g clip-path="url(#${id}b)" opacity="${num(0.45 * (1 - 0.7 * ease(sink - 0.5)))}"><g style="filter:none">${q.svg}</g><rect x="${num(cx - 200)}" y="${num(wl2)}" width="400" height="400" fill="${COL.teal}" opacity="0.0"/></g>`;
    extra = q; extra.waterY = wl2;
  } else if (state === "strap") {
    const a = pendulum(st, k, t), bt = (st.toeTilt ?? 28), gam = a + dir * bt, d = 11 * k, G = [x, y];
    const C = [G[0] + d * Math.sin(a * D2R), G[1] + d * Math.cos(a * D2R)], yaw = Math.atan2(-Math.cos(gam * D2R), Math.sin(gam * D2R)) / D2R;
    F = frame(C, k, yaw, 0.96, 1, 0);
    const q = sandalParts(F, { ...o, grip: G });
    // the sole hangs with its centre at C: re-aim: F origin is the base centre, shift so the sole centre (h = T / 2) is at C
    const shift = [C[0] - q.centre[0], C[1] - q.centre[1]];
    const F2 = mk([C[0] + shift[0] - 0, C[1] + shift[1]], F.U, F.V, F.H, k), q2 = sandalParts(F2, { ...o, grip: G });
    svg = q2.svg; extra = q2; extra.alpha = a;
  } else if (state === "onFoot") {
    const foot = st.foot; if (!foot) throw new Error("sandal onFoot: give st.foot = footPoints(...)");
    F = footFrame(foot, st);
    const q = sandalParts(F, { ...o, arch: 1.6, uPost: F.uPost ?? U_POST, uSide: -1.5 }); svg = q.svg; extra = q;
  } else throw new Error(`sandal: no state "${state}"`);
  const d = dropState(st, extra.lowest, k);
  if (d) svg += dropSvg(d, k);
  LAST = { kind: "sandal", state, centre: extra.centre, lowest: extra.lowest, post: extra.post, arch: extra.arch, rings, drop: d, alpha: extra.alpha };
  return svg;
}

// ================================================================ AXE
const AXE_COL = { wood: "#8a6a45", woodL: "#a98a62", woodD: "#5e4630", iron: "#6f7a86", ironD: "#4a535e", edge: "#e8eef2", knob: "#6f5438" };
// the upright axe in local cm: butt at (0, 0), handle up to y -71 (3.2 cm thick, a slight S, a knob at the butt), head at the top (poll 3 cm behind the handle, blade 14 cm long flaring 6 -> 11 cm), edge to +x
const axeS = (y) => 0.5 * Math.sin((-y / 71) * Math.PI * 2);   // the handle's S-curve: the centre line's x at height y (|x| <= 0.5 cm)
function axeShape(dark, tint = 0) {
  const c = (v) => tc(mix(v, "#1d3a40", tint)), ink = tint ? mix(INK, "#0e2024", tint) : INK;
  const hw = (y) => 1.6 - 0.12 * Math.min(1, (-y) / 71) + 0.95 * Math.exp(-(((y + 1.6) / 1.7) ** 2)) - 0.25 * Math.exp(-(((y + 5.2) / 1.2) ** 2));
  const ys = []; for (let y = -1.2; y >= -71; y -= (y > -12 ? 1.6 : 3.6)) ys.push(y); ys.push(-71);
  const hdl = [[-2.4, 0.3], [0, 1.1], [2.4, 0.3], ...ys.map((y) => [axeS(y) + hw(y), y]), ...ys.slice().reverse().map((y) => [axeS(y) - hw(y), y])];
  const head = [[-4.6, -69.2], [-1.6, -69.5], [1.6, -69], [8, -70], [14, -71], [15.9, -68], [16.4, -65.5], [15.9, -63], [14, -60], [8, -61.4], [1.6, -63], [-1.6, -62.7], [-4.6, -63.2], [-5, -66.2]];
  const band = [[14, -71], [15.9, -68], [16.4, -65.5], [15.9, -63], [14, -60], [13, -60.3], [14.8, -63], [15.4, -65.5], [14.8, -68], [13, -70.7]];
  let s = `<path d="${path(hdl, true)}" fill="${c(dark ? AXE_COL.woodD : AXE_COL.wood)}" stroke="${ink}" stroke-width="LW" stroke-linejoin="round"/>`;
  if (!dark) {
    s += `<path d="M${num(axeS(-8) - 1.0)} -8L${num(axeS(-36) - 1.0)} -36" stroke="${c(AXE_COL.woodL)}" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.95"/>`;   // the worn, pale grip
    s += `<path d="M${num(axeS(-6) + 0.5)} -6L${num(axeS(-30) + 0.4)} -30M${num(axeS(-40) + 0.4)} -40L${num(axeS(-64) + 0.4)} -64" stroke="${c(AXE_COL.woodD)}" stroke-width="0.3" fill="none" stroke-linecap="round" opacity="0.8"/>`;
    s += `<path d="M-1.6 -14c0.5 0.6 1.3 0.4 1.9 0" stroke="${c(AXE_COL.woodD)}" stroke-width="0.3" fill="none" opacity="0.8"/>`;
  }
  s += `<path d="${path(head, true)}" fill="${c(dark ? AXE_COL.ironD : AXE_COL.iron)}" stroke="none"/>`;
  if (!dark) {
    s += `<path d="M-5 -66.2L-4.6 -63.2L-1.6 -62.7L1.6 -63L8 -61.4L14 -60L13 -60.3L8 -62.6L1.6 -64.4L-4.4 -64.4Z" fill="${c(AXE_COL.ironD)}" stroke="none" opacity="0.9"/>`;   // the shade side: poll and lower cheek
    s += `<path d="${path(band, true)}" fill="${AXE_COL.edge}" stroke="none"/>`;   // the bright edge band, 1 cm
    s += `<path d="M2 -66.4L11.4 -66.4" stroke="${c(AXE_COL.ironD)}" stroke-width="0.35" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  }
  s += `<path d="${path(head, true)}" fill="none" stroke="${ink}" stroke-width="LW" stroke-linejoin="round"/>`;
  return s;
}
const axeInk = (s, k) => s.replaceAll("LW", String(num(Math.max(1.6, Math.min(3, k * 0.3)) / k)));   // outline 3 px (1.6 at tiny k)

function axeSim(x, y, k, st, t) {
  // everything in cm from the rock corner (0, 0), y down; the axe origin starts at (x0, 0) on the rock top, sliding toward dir
  const dir = st.dir ?? 1, rock = st.rock ?? { x: x + 30 * k * dir, y }, x0 = (x - rock.x) / k * dir, ySurface = (y - rock.y) / k, wy = ((st.water ?? rock.y + 90 * k) - rock.y) / k;
  const a = 40, g = 980, tt = Math.max(0, t - (st.t0 ?? 0)), CoM = 18;   // CoM at 18 cm toward the head from the origin
  const dist = Math.max(0, -(x0 + CoM) + 1);   // cm the CoM still has to go to be 1 cm past the corner (x0 is negative on the rock)
  const tE = Math.sqrt((2 * dist) / a), vE = a * tE, S = { phase: "slide", pos: [x0, ySurface], rot: 0, plop: null, depth: 0, tPlop: null };
  if (tt <= tE) { S.pos = [x0 + 0.5 * a * tt * tt, ySurface]; return S; }
  const bx = -1;   // the pivot is the corner; the body point at the corner is at body-x = 17 cm
  const al = 4, phiMax = 55 * D2R, Tp = Math.sqrt((2 * phiMax) / al), u = tt - tE, corner = [0, ySurface];
  const pose = (phi) => { const rel = [x0 + 0.5 * a * tE * tE - corner[0], 0], r = rot2(rel, phi / D2R); return { pos: [corner[0] + r[0], corner[1] + r[1]], rot: phi / D2R }; };
  if (u <= Tp) { const ph = 0.5 * al * u * u, p = pose(ph); S.phase = "tip"; S.pos = p.pos; S.rot = p.rot; return S; }
  const p0 = pose(phiMax), w0 = al * Tp, vx = vE * 0.7, uf = u - Tp;
  let pos = [p0.pos[0] + vx * uf, p0.pos[1] + 0.5 * g * uf * uf], rotD = p0.rot + (w0 / D2R) * uf * 0.8 - 0, vy = g * uf, hit = null;
  // find the plop: the head tip (axe-local 38 cm toward the head, 8 cm toward the edge side) crosses the waterline
  const tipY = (pp, rr) => { const v = rot2([38, 8], rr); return pp[1] + v[1]; };
  let tw = null;
  for (let q = 0; q < 3; q += 1 / 240) { const f = q, pp = [p0.pos[0] + vx * f, p0.pos[1] + 0.5 * g * f * f], rr = p0.rot + (w0 / D2R) * f * 0.8; if (tipY(pp, rr) >= wy) { tw = f; hit = [pp[0] + rot2([38, 8], rr)[0], wy]; break; } }
  S.phase = "fall";
  if (tw != null && uf >= tw) {
    const pp = [p0.pos[0] + vx * tw, p0.pos[1] + 0.5 * g * tw * tw], rr = p0.rot + (w0 / D2R) * tw * 0.8, v0 = g * tw, ds = uf - tw;
    const decay = 3, vS = 18, yDrop = ((v0 - vS) / decay) * (1 - Math.exp(-decay * ds)) + vS * ds;
    pos = [pp[0] + vx * 0.25 * (1 - Math.exp(-decay * ds)) / decay * 3, pp[1] + yDrop]; rotD = rr + 40 * (1 - Math.exp(-2 * ds)) + 6 * Math.sin(TAU * 0.6 * ds);
    S.phase = "sink"; S.depth = Math.max(0, pos[1] - wy);
  }
  S.pos = pos; S.rot = rotD; S.plop = hit; S.tPlop = tw != null ? tE + Tp + tw : null; S.corner = corner;
  return S;
}

function axe(x, y, k, st, t) {
  const state = st.state ?? "held", dir = st.dir ?? 1, L = lw(k) / k;
  if (state === "held" || state === "strike") {
    const s = axeInk(axeShape(false), k);
    LAST = { kind: "axe", state, grips: [[x + 0, y - 22 * k]] };
    return `<g transform="translate(${num(x)} ${num(y)}) rotate(${num(st.rot ?? 0)}) scale(${num(k * dir)} ${num(k)})">${s}</g>`;
  }
  const p = st.pitch ?? 0.62, edgeS = (st.edge ?? "down") === "up" ? -1 : 1, ps = (st.yaw ?? 0) * D2R, lying = (dark, tint) => `<g transform="translate(0 -1.5) matrix(${num(Math.cos(ps))} ${num(p * Math.sin(ps))} ${num(-Math.sin(ps) * edgeS)} ${num(p * Math.cos(ps) * edgeS)} 0 0) rotate(90) translate(0 32)">${axeShape(dark, tint)}</g>`;
  if (state === "lying" || state === "palms") {
    const rot = (st.rot ?? 0) + (st.tilt ?? 0), s = axeInk(lying(true, 0), k) + axeInk(lying(false, 0), k);
    const cy = Math.cos(ps), sy = Math.sin(ps) * p, A = rot2([-14 * dir * k * cy, -14 * dir * k * sy], rot), B = rot2([14 * dir * k * cy, 14 * dir * k * sy], rot);
    LAST = { kind: "axe", state, contacts: [[x + A[0], y + A[1]], [x + B[0], y + B[1]]], centre: [x, y - 1.5 * k] };
    // the thickness: a darker copy 2.2 cm lower
    const dk = axeInk(lying(true, 0), k);
    return `<g transform="translate(${num(x)} ${num(y)}) rotate(${num(rot)}) scale(${num(k * dir)} ${num(k)})"><g transform="translate(0 1.6)">${dk}</g>${axeInk(lying(false, 0), k)}</g>`;
  }
  if (state === "sliding") {
    const S = axeSim(x, y, k, st, t), rock = st.rock ?? { x: x + 30 * k * dir, y }, wy = (st.water ?? rock.y + 90 * k), tint = clamp(S.depth / 60) * 0.75;
    const px = rock.x + dir * S.pos[0] * k, py = rock.y + S.pos[1] * k, rot = S.rot * dir, op = S.phase === "sink" ? 1 - 0.75 * clamp(S.depth / 60) : 1, id = "jc" + hashS(`ax${x}|${y}|${num(t)}`);
    const inner = `<g transform="translate(${num(px)} ${num(py)}) rotate(${num(rot)}) scale(${num(k * dir)} ${num(k)})"><g transform="translate(0 1.6)">${axeInk(lying(true, tint), k)}</g>${axeInk(lying(false, tint), k)}</g>`;
    LAST = { kind: "axe", state, centre: [px, py], plop: S.plop ? [rock.x + dir * S.plop[0] * k, wy] : null, tPlop: S.tPlop, phase: S.phase };
    if (S.phase !== "sink") return inner;
    const big = 4000;   // tinted copy under the waterline, clear copy above
    return `<defs><clipPath id="${id}a"><rect x="${num(px - big)}" y="${num(wy - big)}" width="${2 * big}" height="${big}"/></clipPath><clipPath id="${id}b"><rect x="${num(px - big)}" y="${num(wy)}" width="${2 * big}" height="${big}"/></clipPath></defs><g clip-path="url(#${id}a)">${inner}</g><g clip-path="url(#${id}b)" opacity="${num(Math.max(0.25, op) * 0.85)}">${inner}</g>`;
  }
  throw new Error(`axe: no state "${state}"`);
}

// ================================================================ POLE
function pole(x, y, k, st, t) {
  const L = 300, dir = st.dir ?? 1, ang = st.ang ?? 0, ks = k, w0 = 1.8, w1 = 1.1, lwp = lw(ks) / k;
  const R = (v) => { const r = rot2([v[0] * dir, v[1]], dir < 0 ? -ang : ang); return [x + r[0] * k, y + r[1] * k]; };
  const tip = R([L, 0]), grips = [R([55, 0]), R([125, 0])], wy = st.water;
  const body = [], n = 24;
  for (let i = 0; i <= n; i++) { const u = (i / n) * L; body.push([u, -(w0 + (w1 - w0) * (u / L))]); }
  for (let i = n; i >= 0; i--) { const u = (i / n) * L; body.push([u, w0 + (w1 - w0) * (u / L)]); }
  const wid = (u) => w0 + (w1 - w0) * (u / L);
  const draw = (tint) => {
    const c = (v) => tc(mix(v, "#1d3a40", tint)), ink = tint ? mix(INK, "#0e2024", tint) : INK;
    let s = `<path d="${path(body, true)}" fill="${c("#b3a85c")}" stroke="${ink}" stroke-width="${num(lwp)}" stroke-linejoin="round"/>`;
    s += `<path d="${path(Array.from({ length: 13 }, (_, i) => [i * 25, wid(i * 25) * 0.15 + 0.5 * wid(i * 25) * 0.4]).map((p) => [p[0], p[1]]), false)}" fill="none" stroke="${c("#8e8745")}" stroke-width="${num(wid(0) * 0.7)}" opacity="0.9" transform="translate(0 ${num(wid(0) * 0.25)})" stroke-linecap="round"/>`;
    s += `<path d="${path(Array.from({ length: 13 }, (_, i) => [i * 25 + 2, -wid(i * 25) * 0.55]), false)}" fill="none" stroke="${c("#d8cf8a")}" stroke-width="${num(Math.max(0.25, wid(0) * 0.25))}" stroke-linecap="round" opacity="0.9"/>`;
    for (let i = 1; i * 35 < L; i++) {
      const u = i * 35, wd = wid(u) + 0.22;
      s += `<path d="M${u - 0.8} ${-wd}Q${u - 1.2} 0 ${u - 0.8} ${wd}L${u + 0.8} ${wd}Q${u + 1.2} 0 ${u + 0.8} ${-wd}Z" fill="${c("#6d6a35")}" stroke="${ink}" stroke-width="${num(lwp * 0.7)}" stroke-linejoin="round"/>`;
      if (i % 2) s += `<path d="M${u} ${-wd}l0.5 -1.1l0.7 0.2" fill="none" stroke="${ink}" stroke-width="${num(lwp * 0.8)}" stroke-linecap="round" stroke-linejoin="round"/>`;   // a leaf-scar stub
    }
    s += `<ellipse cx="${L}" cy="0" rx="0.35" ry="${num(w1)}" fill="${c("#6d6a35")}" stroke="${ink}" stroke-width="${num(lwp * 0.7)}"/>`;
    return s;
  };
  const wrap = (inner) => `<g transform="translate(${num(x)} ${num(y)}) rotate(${num(dir < 0 ? 180 - ang * 1 : ang)}) scale(${num(k)} ${num(dir < 0 ? -k : k)})">${inner}</g>`;
  let entry = null, tipIn = false, rings = [];
  let svg;
  if (wy != null) {
    const dy = tip[1] - y, ey = wy - y;
    if (Math.abs(dy) > 1e-6 && ey / dy > 0 && ey / dy < 1 && (tip[1] > wy) !== (y > wy)) { const f = ey / dy; entry = [x + (tip[0] - x) * f, wy]; }
    tipIn = tip[1] > wy;
    const id = "jc" + hashS(`pl${x}|${y}|${num(ang)}`), big = 5000;
    svg = `<defs><clipPath id="${id}a"><rect x="${num(x - big)}" y="${num(wy - big)}" width="${2 * big}" height="${big}"/></clipPath><clipPath id="${id}b"><rect x="${num(x - big)}" y="${num(wy)}" width="${2 * big}" height="${big}"/></clipPath></defs>`;
    svg += `<g clip-path="url(#${id}a)">${wrap(draw(0))}</g><g clip-path="url(#${id}b)" opacity="0.5">${wrap(draw(0.7))}</g>`;
    if (entry) {
      const r = Math.max(3 * k, 2), pit = 0.3;
      svg += `<ellipse cx="${num(entry[0])}" cy="${num(entry[1])}" rx="${num(2.4 * k)}" ry="${num(0.6 * k)}" fill="none" stroke="#1d3a40" stroke-width="${num(Math.max(1.4, 0.5 * k))}" opacity="0.6"/>`;
      for (let i = 0; i < 3; i++) { const ph = (((t / 1.3 + i / 3) % 1) + 1) % 1, rr = (4 + 10 * ph) * k, a = (1 - ph) * 0.6; rings.push({ x: entry[0], y: entry[1], rx: rr, ry: rr * 0.28, a }); svg += `<ellipse cx="${num(entry[0])}" cy="${num(entry[1])}" rx="${num(rr)}" ry="${num(rr * 0.28)}" fill="none" stroke="#dfeff2" stroke-width="${num(Math.max(1.4, 0.4 * k))}" opacity="${num(a)}"/>`; }
    }
  } else svg = wrap(draw(0));
  LAST = { kind: "pole", state: "pole", tip, grips, entry, tipIn, rings };
  return svg;
}

// ================================================================ API
export function prop(kind, x, y, k, st = {}, t = 0) {
  if (kind === "sandal") return sandal(x, y, k, st, t);
  if (kind === "axe") return axe(x, y, k, st, t);
  if (kind === "pole") return pole(x, y, k, st, t);
  throw new Error(`legend-joro-props: no kind "${kind}" (have: ${KINDS.join(", ")})`);
}
export function points(kind, x, y, k, st = {}, t = 0) { prop(kind, x, y, k, st, t); return LAST; }
export function gripPoint(kind, st = {}, which) {
  if (kind === "sandal") return st.state === "strap" ? { p: [0, 0], pose: "pinch" } : { p: [3, -5.5], pose: "pinch" };
  if (kind === "axe") {
    if (st.state === "palms") return { p: [which === "B" ? 14 : -14, 0], pose: "open" };
    if (st.state === "lying" || st.state === "sliding") return { p: [0, -1.5], pose: "hold" };
    if (st.state === "strike") return { p: [0, -10], pose: "hold" };
    return { p: [0, -22], pose: "hold" };
  }
  if (kind === "pole") return { p: [which === "B" ? 125 : 55, 0], pose: "grip" };
  throw new Error(`gripPoint: no kind "${kind}"`);
}
export function holdSpec(kind, k, st = {}, which) {
  const g = gripPoint(kind, st, which).p;
  return { id: `joro-${kind}`, grip: [g[0], g[1]], k, turn: st.turn ?? true, rot0: st.rot0 ?? (kind === "axe" && st.state === "strike" ? 0 : ROT0[kind]) ?? 0, draw: (x, y, rot) => prop(kind, x, y, k, { ...st, rot: st.state === "strap" ? 0 : rot }, st.t ?? 0) };
}

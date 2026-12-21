// The Doppelgaenger: THE GIRL'S BODIES (Klara and her double: one drawing, `double` only changes the skin), and palm on palm (K2, 21 Dec 2026). Truth: key-I1, I4, I6b, I7b, the sheet.
// ============================== USAGE ==============================
//   import { girlBody, girlCol, GIRL_COL, palmMeet, palmOnGlass, fistOnPane, POSES } from "./folklore/cast/dg-girl.mjs";      pure functions; per frame LD.resetIds(); LD.mood(..) first
//   const b = girlBody(pose, st), h = girlHead({ ...b.at.headAt, expr, look, talk, blink, t, seed, colours });      ORDER: h.back  b.back  b.front  h.front  b.hands   (hover has no head)
//   b = { back, front, hands, handsUnder (always ""), at, parts: { nearArm, farArm, nearHand, farHand } }
//   at = { headAt: { x, y, k, yaw, roll, bodyYaw, double } (spread it into girlHead), neck, chest, waist, lap, shoulderL, shoulderR (screen left / right), handL, handR (grip points, screen left / right), hands: { near, far } (all points of dg-hands: wrist tip index
//        thumb ring pinky grip palm outline), hem: [points left .. right], miss: { near, far } (px between the wished and the reached hand: keep 0) }
//   colours   ONE map for head and body: LD.person(girlCol(double), "in" | "out" | 0..1)
// st (all poses): x, y (floor point between the feet; BUST poses: base of the neck, 0.65 hh under the head centre), k (px per hh; she is 4.6 hh tall), t, seed, flip (true = mirrored, faces screen left), double 0 | 1, colours,
//      lean deg (+ = forward in profile, clockwise from the front / behind), sway (hh/33: hem lag, -6 .. 6, from your own clock), breath 0..1 (1), sh 0..1 (shoulders up), turn -1..1 (front / back poses: 3/4 toward screen right), lt 1 | -1 (light from
//      screen left / right BEFORE flip), headYaw (instead of the pose's), full: true (busts: draw hem band too), near / far: arm overrides
//   ARMS: near = the arm nearer to us in profile; the screen LEFT arm from the front; the screen RIGHT arm from behind (all before flip). far = the other one.
//      near / far: { grip: [x, y] (screen; the hand's grip point lands exactly there) | at: [x, y] (wrist), pose, to + u (blend), openFinger, ang (deg as if not flipped; left out = the hand follows the forearm), by, bend 1 | -1 (elbow side), elbow: [x, y],
//                    layer "front" | "back" | "split" (arm behind the body, hand in front), hide, holds }.  In profile the far arm is hidden unless you pass far: {} or a target.
// POSES
//   PROFILE  paneStand (1, 4; at the glass, the near palm touches a pane 0.80 hh in front of x: for an exact flat palm pass near: { grip: [paneX, y], ang: -90 }) · paneSit (1, 4; y = the SAME origin as for standing, so both faces meet: seat 2.28 hh and soles 0.7 hh
//                above y; stir 0..1 = one round of the spoon, spoon: false; both forearms are in `hands`, whole: draw the table between b.front / h.front and b.hands, the bowl too) ·
//            palmProfile (bust; 3, 22-24; p: [x, y] the contact point, up 0..1 = the palm comes up on an arc and lands: linear time, about 26 f; p sits 1.0 hh in front of x and 0.26 hh above y) · run (8; phase in STEPS: +1 per step, 0.4 s each, move x 0.95 hh per step)
//   FRONT    stand (12, 25; turn 0.7) · bustFront (12, 14, 16, 19) , both with wipe 0..1 (linear, ~36 f: hand to the cheek, across, down) and ownPalm 0..1 (~24 f: lifts her own palm before her chest) · tug (6; near = pinches a sleeve: near: { grip }, pull 0..1 =
//            one tug, far points: far: { grip }) · plead (10; far points down at the basket: far: { grip }, near hand on the chest) · handUp (21, 22; near = the hand Mama holds: near: { grip }, up 0..1 = the free palm rises, ~30 f) · cold (20; arms round herself, shiver
//            0..1) · peek (9; near hand holds a fold of cloth: near: { grip }; draw Mama's skirt over her) · glassFront (6; bust, both palms on the glass) · mirrorBeat (28; the same, beat 0..1, 1 = on the glass: beat = fistOnPane(..).hit) ·
//            hugged (27, 28; bust to the waist without a skirt; near hand on Mama's back: near: { at })
//   BEHIND   back (9, 15, 20) · turnBack (17; u 0..1: head yaw 180 -> 140) · knockBack (5; hit 0..1, p: [x, y] = where the fist meets the pane, it never goes past it; p2 not needed: far: { grip } = the flat hand) · hideIn (13; face in a skirt on screen right, fists on
//            cloth: near / far: { grip }) · hover (17; hem and boots close, y = the SNOW, soles 0.10 hh above it; lift overrides; at.soleL / soleR; no shadow)
// CONTACT
//   palmMeet({ p: [x, y], k, t, press 0..1, left: st, right: st }) -> { left, right (svg of a whole girl with her head), svg, p, tips: { left, right }, outline: { left, right } (hand silhouettes for frost / prints), drift (px, 0 when both are up),
//        parts: { left | right: { b, h, noHand, hand } } }.   left / right = { double, colours, up 0..1 (1), lean, gap hh (1.0 = neck to p), head: { expr, look, talk ... } }. Draw noHand + noHand + frost + hand + hand if something lies behind the hands.
//   palmOnGlass(p, { k, view "front" (spread on the pane, as on the sheet) | "side", flip, double, colours, u 0..1 (it comes and lands), from: [x, y] (where the forearm comes from), tilt }) -> { svg, arm, hand, at, outline, miss }
//   fistOnPane(t s since the first blow, blows 3) -> { hit 0..1, n, on, shake -1..1 }: 9 f a blow: 5 back, 2 strike, 2 on the pane
// The double: colours and headAt.double only. Her clues (no shadow, no snow, no print) are the scene's: nothing here draws a shadow. Limb logs: owner "klara.R" ..., "dg.leg0".
// ===================================================================
import * as LD from "../../legend-dg-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { girlHead, girlCol as faceCol } from "./dg-heads.mjs";
import { hand, limb, wristFor, path, sample, tubePts, ink, taperLine, form, f1, D, mixc, ease, ss, mid, lineW } from "./dg-hands.mjs";
const { clamp, lerp, INK } = LD, TAU = Math.PI * 2;
const CLOTH = { dress: "#b23a34", dressS: "#7f2428", dressL: "#cf5a42", collar: "#f1ddac", collarS: "#cfae7c", stitch: "#f0d49a", stocking: "#3b6b52", stockingS: "#244a3c", boot: "#7a4c30", bootS: "#4e2f22", bootL: "#94623e", spoon: "#c98a4a", spoonS: "#8e5a30" };
export const girlCol = (double = 0) => ({ ...faceCol(double), ...CLOTH }), GIRL_COL = girlCol(0);   // ONE map for head and body

// ---------- the rig: DU (design units, 100 = 1 hh, y up is minus) -> warps -> screen
function rig(st, org, warps = []) {
  const k = st.k, f = st.flip ? -1 : 1, s = k / 100, w = st.w ?? lineW(k);
  const W = (p) => { let q = [p[0], p[1]]; for (const g of warps) q = g(q); return q; }, o2 = org;
  const T = (p) => { const q = W(p); return [st.x + (q[0] - o2[0]) * s * f, st.y + (q[1] - o2[1]) * s, ...(p[2] ? [1] : [])]; }, P = (L) => L.map(T);
  const rot = (p) => { const a = W(p), b = W([p[0], p[1] - 4]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; };
  const line = (L, ww = 0.7, o = {}) => taperLine(P(L), w * ww, o), shade = (L, col, op = 1) => `<path d="${path(P(L))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  return { k, f, s, w, T, P, rot, line, shade, lt: st.lt ?? 1, st };
}
const leanW = (px, py, h, deg) => { const a0 = deg * D; return ([x, y]) => { const u = ss(0, 1, (py - y) / h), a = a0 * u; if (!a) return [x, y]; const dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; }; };
const chestW = (cx, cy, r, st) => { const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.4 + (st.seed ?? 1) * 1.7) * 1.1, sh = (st.sh ?? 0) * 7; return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)); return [x + (x - cx) * v * b * 0.012, y - (b + sh) * v]; }; };
const swayW = (y0, h, st, amp = 0.8) => { const t = st.t ?? 0, sd = st.seed ?? 1, a = (st.sway ?? 0) + amp * Math.sin(TAU * t / 4.1 + sd); return ([x, y]) => { const u = clamp((y - y0) / h); return [x + a * u * u * 3 + 0.7 * amp * u * Math.sin(TAU * t / 3 + x * 0.05 + sd), y]; }; };
const turnW = (t) => ([x, y]) => [x + 11 * t * Math.max(0, 1 - (x / 74) ** 2), y];
const cDress = (c) => ({ f: c.dress, s: c.dressS, l: c.dressL }), cSkin = (c, st) => ({ f: c.skin, s: c.skinS });

// ---------- the stitched band: dots, line, pine twigs and hearts, line, dots. q(v 0..1 along, d DU up from the edge) -> screen point; wd(v) = squeeze at the turning edges
const HEART = [[0, 0, 1], [-0.42, 0.42], [-0.5, 0.74], [-0.27, 0.98], [0, 0.76, 1], [0.27, 0.98], [0.5, 0.74], [0.42, 0.42]];
const TWIG = [[[0, 0], [0, 1.02]], [[0, 0.12], [-0.42, 0.36]], [[0, 0.12], [0.42, 0.36]], [[0, 0.38], [-0.37, 0.62]], [[0, 0.38], [0.37, 0.62]], [[0, 0.64], [-0.28, 0.87]], [[0, 0.64], [0.28, 0.87]]];
function stitch(q, col, k, o) {
  const { L, d0, d1, items, size, sw = 2.2, dot = 3.4, gap = 7, open = false } = o, s = k / 100, row = (d) => path(Array.from({ length: 9 }, (_, i) => q(lerp(-0.02, 1.02, i / 8), d)), false), st = (w, x = "") => `fill="none" stroke="${col}" stroke-width="${f1(w * s)}" stroke-linecap="round"${x}`;
  let hearts = "", twigs = ""; const P2 = (p) => `${f1(p[0])} ${f1(p[1])}`;
  for (const [kind, v] of items) { const wq = size / L * (o.squeeze ? o.squeeze(v) : 1), m = (p) => q(v + p[0] * wq, d0 + (d1 - d0) * (0.14 + 0.72 * p[1])); if (kind === "h") hearts += path(HEART.map((p) => [...m(p), ...(p[2] ? [1] : [])])); else for (const [a, b] of TWIG) twigs += `M${P2(m(a))}L${P2(m(b))}`; }
  const dash = ` stroke-dasharray="0.1 ${f1(gap * s)}"`;
  return `<path d="${row(d0)}${open ? "" : row(d1)}" ${st(sw)}/><path d="${row(d0 - dot * 1.55)}${open ? "" : row(d1 + dot * 1.55)}" ${st(dot, dash)}/><path d="${twigs}" ${st(sw * 0.92)}/><path d="${hearts}" fill="${col}"/>`;
}
const alt = (n, first = "t") => Array.from({ length: n }, (_, i) => [(i % 2 === 0) === (first === "t") ? "t" : "h", (i + 0.5) / n]);
// hem band on a skirt: hem = points left -> right (DU), wc = the point the cloth hangs from
function hemBand(R, hem, wc, c, o = {}) {
  const C = sample(hem, 6), L = C.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - C[i - 1][0], p[1] - C[i - 1][1]) : 0), 0), n = o.n ?? 7;
  const q = (v, d) => { const x = clamp(v, -0.05, 1.05) * (C.length - 1), i = clamp(Math.floor(x), 0, C.length - 2), u = x - i, p = [lerp(C[i][0], C[i + 1][0], u), lerp(C[i][1], C[i + 1][1], u)], e = [wc[0] + (p[0] - wc[0]) * 0.45 - p[0], wc[1] - p[1]], l = Math.hypot(e[0], e[1]) || 1; return R.T([p[0] + e[0] / l * d, p[1] + e[1] / l * d]); };
  return stitch(q, c.stitch, R.k, { L, d0: 11, d1: 45, items: alt(n, o.first), size: Math.min(24, L / n * 1.02), squeeze: (v) => Math.sqrt(1 - 0.62 * (2 * v - 1) ** 2), sw: 2, dot: 3.2, gap: 6.6, ...o });
}
const cuffBand = (c, k) => (a) => stitch((v, d) => a.at((36 - d) / 100, (v * 2 - 1) * 0.98), c.stitch, k, { L: 27, d0: 9, d1: 27, items: [["t", 0.17], ["h", 0.5], ["t", 0.83]], size: 7.6, sw: 1.5, dot: 2.4, gap: 5 });

// ---------- arms. d (the pose's own, DU) = { S, W | G (wrist or grip point), pose, ang, bend, l, elbow, side, layer }; o (the scene's, screen px) = { pose, to, u, openFinger, at (wrist) | grip, by, ang, bend, elbow, hide, layer }
function armOf(R, c, st, d, o = {}, tag = "R") {
  if (!d || o.hide || d.hide) return null;
  const k = R.k, f = R.f, m = { ...d, ...o }, S = R.T(d.S), own = o.at || o.grip, sk = cSkin(c, st), grip = o.grip ?? (o.at ? null : d.G ? R.T(d.G) : null), to = o.at ?? R.T(d.W ?? d.G);
  const r = limb({ from: S, to, bend: (m.bend ?? 1) * f, k, size: "child", l: m.l, w: R.w, lt: R.lt, skin: sk, elbow: own && !o.elbow ? undefined : o.elbow ?? (d.elbow ? R.T(d.elbow) : undefined), owner: `${st.double ? "dg" : "klara"}.${tag}`, fore: Math.min(1, m.l ? (m.l[0] + m.l[1]) / 1.36 : 1) * (o.elbow || d.elbow ? 0.98 : 1),
    sleeve: { ...cDress(c), up: m.up ?? [0.1, 0.168, 0.185, 0.178], fore: m.fw ?? [0.178, 0.178, 0.16, 0.138], cuff: cuffBand(c, k), patch: m.patch },
    hand: { pose: m.pose ?? "relax", to: m.to, u: m.u, openFinger: m.openFinger, openTo: m.openTo, grip, by: m.by, side: (m.side ?? 1) * f, ang: m.ang === undefined || (own && o.ang === undefined && !d.fix) ? undefined : m.ang * f, fix: m.fix, bendMax: m.bendMax, holds: m.holds, touch: m.touch } });
  return { ...r,  layer: m.layer ?? "front", hand: r.under + (m.held ? m.held(r.at) : "") + r.over };
}
const spoonAt = (R, c, o = {}) => (at) => { const g = at.grip, a = (o.ang ?? 24) * D * R.f, s = R.s, q = (u, v) => [g[0] + (Math.sin(a) * u + Math.cos(a) * v) * s, g[1] + (Math.cos(a) * u - Math.sin(a) * v) * s];
  return form([q(-37, -5), q(-42, 0), q(-37, 5.5), q(-18, 3.6), q(14, 3.6), q(36, 6), q(46, 5), q(46, -5), q(36, -6), q(14, -3.6), q(-18, -3.6)], { f: c.spoon, s: c.spoonS }, "", { k: R.k * 0.4, w: R.w * 0.9, lt: R.lt }); };

// ---------- legs: a stocking and a boot. a = the ankle (DU, 30 above the sole), knee = where the leg comes out of the skirt; view side | front | back; pitch deg (+ = toe down)
const BOOT = {
  side: [[-11, -8], [0, -6], [11, -8], [11.5, 6], [16, 13], [27, 18], [33, 24], [32, 30], [10, 30.5], [-11, 30], [-14, 25], [-12.5, 8]],
  front: [[-11.5, -8], [0, -5.5], [11.5, -8], [12, 6], [16, 16], [18, 25], [14, 30.5], [0, 31.5], [-13, 30], [-14.5, 22], [-12.5, 8]],
  back: [[-11.5, -8], [0, -5.5], [11.5, -8], [12, 8], [13.5, 22], [13, 29], [0, 31], [-13, 29], [-13.5, 22], [-12, 8]] };
function leg(R, c, st, knee, a, view, o = {}) {
  const p = (o.pitch ?? 0) * D, cs = Math.cos(p), sn = Math.sin(p), sd = o.out ?? 1, B = ([x, y, z]) => [a[0] + (x * sd * (o.sx ?? 1)) * cs - y * sn, a[1] + (x * sd * (o.sx ?? 1)) * sn + y * cs, z], bt = BOOT[view].map(B);
  const C = Array.from({ length: 6 }, (_, i) => mid(knee, [a[0], a[1] - 2], i / 5)), stk = tubePts(R.P(C), (u) => lerp(12.5, 9.5, u) * R.s, { tip: false });
  const far = o.far ? 0.35 : 0, tone = (h) => far ? mixc(h, INK, far * 0.5) : h;
  let s = form(stk, { f: tone(c.stocking), s: tone(c.stockingS) }, "", { k: R.k, w: R.w, lt: R.lt }) + form(R.P(bt), { f: tone(c.boot), s: tone(c.bootS), l: tone(c.bootL) }, "", { k: R.k, w: R.w, lt: R.lt });
  const L = (P0, w2, op = 1) => R.line(P0.map(B), w2, { col: c.bootS, op });
  s += view === "side" ? L([[-12, 24], [10, 25.5], [32, 25]], 0.8) + L([[1, 0], [10, 3], [12, 8]], 0.5) + L([[-1, 6], [9, 9], [15, 14]], 0.5) : view === "front" ? L([[-13, 24], [0, 26.5], [16, 25]], 0.8) + L([[-7, 2], [2, 5], [9, 2]], 0.5) + L([[-7, 9], [2, 12], [10, 9]], 0.5) : L([[-13, 23], [0, 25.5], [13, 23]], 0.9) + L([[0, -4], [0.6, 8], [0, 22]], 0.55) + L([[-10, -1], [0, 1.5], [10, -1]], 0.6);
  const sc = (q) => { const z = R.T(q); return [z[0], z[1]]; };
  const hip = o.hip ?? [clamp(knee[0] * 0.5, -10, 10), -212], dx = a[0] - hip[0], dy = a[1] - hip[1], dd = Math.hypot(dx, dy), hl = Math.sqrt(Math.max(0, 91.5 ** 2 - (dd / 2) ** 2)), kn = view === "side" ? [hip[0] + dx / 2 + dy / dd * hl, hip[1] + dy / 2 - dx / dd * hl] : mid(hip, a);
  logLeg({ owner: `${st.double ? "dg" : "klara"}.leg${o.id ?? 0}`, fig: st.double ? "dg" : "klara", hip: sc(hip), knee: sc(kn), fore: o.hip ? 0.9 : 1, ankle: sc(a), heel: sc(B([-11, 30])), toe: sc(B([view === "side" ? 32 : 4, 30])), k: 1, headH: R.k * 0.9, fwd: view === "side" ? [R.f, 0] : [0, 0], planted: o.planted ?? !st.double, pelvis: sc([0, -200]) });
  return s;
}

// =====================================================================================================================================
// THE THREE DRAWINGS of the dress (DU, origin between the feet, standing 460 high: crown -460, chin -360)
// =====================================================================================================================================
const HEMF = [[-73, -76], [-58, -68], [-34, -62.5], [0, -60.5], [34, -62.5], [58, -68], [73, -76]];
function frontParts(R, c, st, o = {}) {
  const sk = cSkin(c, st), back = o.back, wc = [0, -262], hem = o.hem ?? HEMF, d = c.dressS;
  const skirt = form(R.P([[-35, -256], [-41, -226], [-51, -176], [-63, -122], ...hem, [63, -122], [51, -176], [41, -226], [35, -256], [0, -250]]), cDress(c),
    R.shade([[-46, -210], [-36, -200], [-44, -140], [-46, -64], [-80, -64], [-70, -120]], d, 0.35) + R.shade([[-14, -246], [-20, -170], [-30, -62], [-12, -60], [-9, -150]], d, 0.5) + R.shade([[16, -246], [23, -170], [36, -62], [20, -60], [13, -160]], d, 0.45) + R.shade([[33, -248], [45, -170], [62, -64], [82, -64], [60, -150]], d, 0.55) +
    [[[-27, -249], [-37, -180], [-48, -70]], [[-9, -247], [-12, -170], [-15, -62]], [[9, -247], [13, -170], [18, -62]], [[27, -249], [38, -180], [50, -70]]].map((L) => R.line(L, 0.55, { col: mixc(d, INK, 0.55), b: 0.5 })).join("") + [[-19, -247, -24, -218], [0, -246, 0, -214], [19, -247, 25, -216], [-32, -250, -37, -226], [33, -250, 38, -224]].map(([a, b, e, g]) => R.line([[a, b], [(a + e) / 2 - 0.5, (b + g) / 2], [e, g]], 0.45, { col: mixc(d, INK, 0.45), b: 0.7 })).join("") + (o.band === false ? "" : hemBand(R, hem, wc, c, { n: 7, first: back ? "h" : "t" })), { k: R.k, w: R.w, lt: R.lt });
  const bod = [[-18, -352], [-32, -345], [-42, -335], [-46, -318], [-42, -290], [-37, -266], [-36, -252], [-18, -248], [0, -247], [18, -248], [36, -252], [37, -266], [42, -290], [46, -318], [42, -335], [32, -345], [18, -352]];
  const seamL = R.line([[-38, -251], [-18, -247.5], [0, -246.5], [18, -247.5], [38, -251]], 0.62, { a: 0.04, b: 0.04 });
  const bodice = form(R.P(bod), cDress(c), R.shade([[34, -330], [24, -300], [26, -270], [20, -246], [44, -246], [54, -300]], d, 0.4) + R.shade([[-28, -262], [-6, -258], [12, -262], [40, -258], [40, -246], [-40, -246]], d, 0.35) + (back ? R.line([[0, -330], [0.6, -290], [0, -250]], 0.4, { col: mixc(d, INK, 0.4) }) : R.line([[0, -334], [0.5, -300], [0, -250]], 0.42, { col: mixc(d, INK, 0.4) })), { k: R.k, w: R.w, lt: R.lt, ink: false }) + ink(path(R.P(bod.slice(0, 7)), false), R.w) + ink(path(R.P(bod.slice(10)), false), R.w) + seamL;
  const neck = form(R.P([[-14, -386], [-13.5, -362], [-17, -350], [0, -336], [17, -350], [13.5, -362], [14, -386]]), { f: sk.f, s: sk.s }, back ? R.shade([[-20, -390], [20, -390], [16, -362], [0, -356], [-16, -362]], sk.s, 0.8) : R.shade([[-20, -390], [20, -390], [16, -356], [2, -348], [-15, -357]], sk.s, 0.95), { k: R.k, w: R.w, q: 0.02 });
  const lobe = (m) => form(R.P(back ? [[0, -350, 1], [m * 14, -355], [m * 23, -351], [m * 25, -340], [m * 17, -331], [m * 5, -329], [0, -334, 1]] : [[m * 0.5, -342, 1], [m * 7, -347], [m * 16, -355], [m * 23, -349], [m * 25, -339], [m * 18, -330.5], [m * 8, -329], [m * 1.5, -334]]), { f: c.collar, s: c.collarS }, "", { k: R.k * 0.7, w: R.w * 0.9, lt: R.lt });
  return { skirt, bodice, neck, collar: lobe(-1) + lobe(1), hem };
}
const legsFB = (R, c, st, back, o = {}) => [-1, 1].map((m) => leg(R, c, st, [m * 16, -92], [m * 16 + (o.dx ?? 0), -30], back ? "back" : "front", { out: back ? 1 : m * 1, id: m > 0 ? 1 : 0, ...o })).join("");
// profile, facing right, standing or running. hem = left (back) -> right (front)
const HEMP = [[-64, -78], [-48, -69], [-24, -63], [2, -62], [26, -65], [43, -72]];
function sideParts(R, c, st, o = {}) {
  const sk = cSkin(c, st), hem = o.hem ?? HEMP, d = c.dressS, bk = o.backLine ?? [[-39, -232], [-47, -180], [-57, -122]], fr = o.frontLine ?? [[39, -118], [31, -170], [24, -226]];
  const pl = (u) => [mid(hem[0], hem[hem.length - 1], u)[0], hem[Math.min(hem.length - 1, Math.round(u * (hem.length - 1)))][1]], wx = (u) => lerp(-32, 23, u), fold = (u, b) => [[wx(u), -246], [lerp(wx(u), pl(u)[0], 0.42) + b, -170], [pl(u)[0], pl(u)[1]]];
  const wedge = (u, w, op) => { const F = fold(u, 0); return R.shade([[F[0][0], -246], [F[1][0] - w * 0.4, F[1][1]], [F[2][0] - w, F[2][1] + 4], [F[2][0] + w * 0.4, F[2][1] + 4], [F[1][0] + w * 0.35, F[1][1]]], d, op); };
  const skirt = form(R.P([[-35, -258], ...bk, ...hem, ...fr, [20, -258], [0, -250]]), cDress(c), R.shade([[-40, -240], [-26, -230], [-32, -150], [hem[1][0] + 6, hem[1][1] + 6], [hem[0][0] - 12, hem[0][1] + 6], [-60, -140]], d, 0.55) + wedge(0.42, 14, 0.5) + wedge(0.74, 12, 0.45) +
    [0.28, 0.5, 0.68, 0.86].map((u) => R.line(fold(u, 1), 0.55, { col: mixc(d, INK, 0.55), b: 0.5 })).join("") + [-22, -8, 5, 16].map((x) => R.line([[x, -248], [x - 1.5, -236], [x - 1, -222]], 0.45, { col: mixc(d, INK, 0.45), b: 0.7 })).join("") + (o.band === false ? "" : hemBand(R, hem, [-6, -262], c, { n: 5, first: "h" })), { k: R.k, w: R.w, lt: R.lt });
  const bod = [[-22, -338], [-34, -326], [-42, -306], [-43, -280], [-37, -251], [-20, -248], [2, -247], [21, -251], [24, -272], [23, -296], [17, -314], [9, -327], [-4, -334]];
  const bodice = form(R.P(bod), cDress(c), R.shade([[-46, -262], [-10, -258], [14, -264], [30, -262], [30, -246], [-46, -246]], d, 0.4) + R.shade([[-30, -320], [-52, -310], [-52, -250], [-36, -250], [-37, -290]], d, 0.35), { k: R.k, w: R.w, lt: R.lt, ink: false }) + ink(path(R.P([...bod.slice(0, 5)]), false), R.w) + ink(path(R.P(bod.slice(7)), false), R.w) + R.line([[-37, -251], [-20, -247.5], [2, -246.5], [21, -250]], 0.62, { a: 0.04, b: 0.04 });
  const neck = form(R.P([[-10, -372], [-11, -350], [-17, -334], [-6, -318], [9, -324], [10, -340], [16, -356], [14, -372]]), { f: sk.f, s: sk.s }, R.shade([[-16, -376], [22, -376], [18, -352], [8, -338], [-2, -346], [-14, -352]], sk.s, 0.95), { k: R.k, w: R.w, q: 0.02 });
  const col = { f: c.collar, s: c.collarS }, collar = form(R.P([[-20, -343], [-29, -335], [-29, -326], [-17, -320], [-2, -319], [-2, -327], [-10, -334]]), col, "", { k: R.k * 0.7, w: R.w * 0.9, lt: R.lt }) + form(R.P([[-5, -329], [3, -333], [11, -333], [16, -323], [13, -313], [6, -311, 1], [3.5, -317, 1], [-2, -312], [-8, -319]]), col, "", { k: R.k * 0.7, w: R.w * 0.9, lt: R.lt });
  return { skirt, bodice, neck, collar, hem };
}
// sitting in profile (key-I1 right): the origin is the same as for standing, so both faces meet; the seat is at y -228, the soles at -70
function sitParts(R, c, st) {
  const s0 = sideParts(R, c, st, { band: false }), d = c.dressS, hem = [[-2, -112], [14, -105], [34, -102], [54, -105], [70, -112]];
  const skirt = form(R.P([[-34, -258], [-46, -246], [-52, -228], [-36, -214], [-12, -206], [0, -176], [-2, -140], ...hem, [76, -150], [80, -196], [76, -228], [58, -246], [25, -256], [0, -250]]), cDress(c), R.shade([[-40, -236], [10, -226], [52, -226], [66, -206], [40, -212], [6, -204], [-52, -210]], d, 0.6) + R.shade([[2, -200], [26, -204], [18, -150], [20, -96], [-10, -96]], d, 0.45) +
    [[[20, -252], [44, -240], [58, -222], [60, -160], [56, -106]], [[-6, -250], [20, -236], [38, -214], [40, -160], [36, -104]]].map((L) => R.line(L, 0.55, { col: mixc(d, INK, 0.55), b: 0.5 })).join("") + hemBand(R, hem, [36, -230], c, { n: 4, first: "h" }), { k: R.k, w: R.w, lt: R.lt });
  return { ...s0, skirt, hem };
}
const NECK = { front: [0, -345], side: [-6, -328] }, HEAD = { front: [0, -410], side: [6, -386] };
const bow = (px, py, h, deg, st) => [chestW(px, py - 75, 48, st), leanW(px, py, h, deg)];

// ---------- every pose: (st, c) -> { R, parts, near, far, yaw, head, legs, bust }
const T0 = (st) => st.t ?? 0;
const P = {
  // ---- profile
  paneStand(st, c) { const R = rig(st, [0, 0], [...bow(-6, -212, 130, 4 + (st.lean ?? 0), st), swayW(-250, 185, st)]), p = sideParts(R, c, st);
    return { R, p, yaw: 90, kind: "side", legs: sideLegs(R, c, st), near: { S: [-12, -318], G: [62, -324], elbow: [8, -238], l: [0.68, 0.76], pose: "palmSide", ang: -66, fix: true, bend: 1 }, far: st.far && { S: [12, -300], W: [60, -260], bend: 1, l: [0.68, 0.74], layer: "back" } }; },
  paneSit(st, c) { const R = rig(st, [0, 0], bow(-6, -232, 110, 4 + (st.lean ?? 0), st)), p = sitParts(R, c, st), a = (st.stir ?? 0) * TAU, e = [Math.cos(a) * 3.2 * (st.stir ? 1 : 0), Math.sin(a) * 1.4 * (st.stir ? 1 : 0)];
    return { R, p, yaw: 90, kind: "side", legs: leg(R, c, st, [24, -120], [22, -100], "side", { id: 0, far: true, planted: true, hip: [-20, -234] }) + leg(R, c, st, [48, -120], [46, -100], "side", { id: 1, planted: true, hip: [-16, -234] }),
      near: { S: [-14, -318], W: [12, -247], elbow: [-52, -248], l: [0.72, 0.6], pose: "rest", ang: -10, bend: 1, patch: 1.3 }, far: { S: [14, -296], G: [44 + e[0], -306 + e[1]], elbow: [58 + e[0] * 0.4, -240], l: [0.7, 0.6], pose: "hold", ang: -58, side: -1, fix: true, bend: 1, layer: "split", patch: "fore", holds: "spoon", held: st.spoon === false ? null : spoonAt(R, c, { ang: 16 + e[0] }) } }; },
  palmProfile(st, c) { const R = rig(st, NECK.side, [...bow(-6, -212, 130, 3 + (st.lean ?? 0), st), swayW(-250, 185, st, 0.4)]), p = sideParts(R, c, st, { band: !!st.full }), u = clamp(st.up ?? 1), e = ease(u), G = st.p ?? R.T([98, -354]);
    // the palm comes up on an arc and lands fingers first, the heel of the hand last
    const g0 = R.T([52, -240]), arc = Math.sin(Math.PI * e) * 0.1 * R.k, g = [lerp(g0[0], G[0], e) - arc * R.f, lerp(g0[1], G[1], ease(clamp(u * 1.08)))], hw = R.w * 0.5 * R.f;
    return { R, p, yaw: 90, kind: "side", legs: st.full ? sideLegs(R, c, st) : "", bust: true, near: { S: [-10, -318], G: [98, -354], elbow: undefined, l: [0.78, 0.86], bend: 1, pose: u >= 1 ? "palmSide" : "relax", to: "palmSide", u: clamp((e - 0.1) / 0.75), ang: lerp(-30, -90, ss(0, 0.94, u)), fix: true }, forceNear: { grip: [g[0] - (e > 0.9 ? hw : hw * e), g[1]] }, far: st.far && { S: [12, -300], W: [50, -250], bend: 1, l: [0.68, 0.74], layer: "back" } }; },
  run(st, c) { const ph = st.phase ?? 0, a = ph * Math.PI, b = Math.abs(Math.sin(a)), t = T0(st), fl = (i) => 5 * Math.sin(a * 2 - i * 0.9), hem = [[-104, -128], [-84, -108], [-54, -92], [-20, -84], [14, -84], [44, -96]].map(([x, y], i) => [x + fl(i) * 0.6, y + fl(i) * (1.3 - i * 0.18)]);
    const R = rig(st, [0, 0], [([x, y]) => [x, y - 9 * b], ...bow(0, -205, 130, 15 + (st.lean ?? 0), st)]), p = sideParts(R, c, st, { hem, backLine: [[-42, -232], [-66, -190], [-90, -152]], frontLine: [[46, -140], [40, -185], [30, -228]] });
    const L = (o, id) => { const q = a + o, x = 46 * Math.cos(q) - 6, up = Math.max(0, Math.sin(q)), back = x < 0; return leg(R, c, st, [x * 0.45 + up * 16, -112 - up * 4], [x - (up > 0 && back ? 14 * up : 0), -30 - up * 40], "side", { id, far: id === 0, pitch: back ? 28 + 34 * up : -16 * (1 - up), planted: false }); };
    const sw = 4 * Math.sin(a * 2);
    return { R, p, yaw: 90, kind: "side", legs: L(0, 0) + L(Math.PI, 1), near: { S: [-10, -318], W: [104, -318 + sw], l: [0.72, 0.66], pose: "open", bend: 1 }, far: { S: [16, -300], W: [112, -346 - sw], l: [0.72, 0.66], pose: "open", bend: 1, layer: "back" } }; },
  // ---- front and 3/4 front (turn 0..1 to screen right)
  glassFront(st, c) { const R = fr(st, true), b = 1 - clamp(st.beat ?? 1), H = (m) => ({ S: [m * 29, -328], G: [m * (64 - 9 * b), -356 + 15 * b], elbow: [m * 63, -262 + 6 * b], l: [0.66, 0.66], pose: "palmGlass", ang: m < 0 ? -93 : 93, side: m < 0 ? 1 : -1, fix: true, bend: m, layer: "front" });
    return { R, p: frontParts(R, c, st, { band: !!st.full }), yaw: 0, kind: "front", bust: true, near: H(-1), far: H(1) }; },
  mirrorBeat(st, c) { return P.glassFront(st, c); },
  bustFront(st, c) { const R = fr(st, true), H = acts(st); return { R, p: frontParts(R, c, st, { band: !!st.full }), yaw: 35 * (st.turn ?? 0), kind: "front", bust: true, near: H(-1), far: H(1) }; },
  stand(st, c) { const s2 = { turn: 0.7, ...st }, R = fr(s2), H = acts(s2); return { R, p: frontParts(R, c, st), yaw: 35 * s2.turn, kind: "front", legs: legsFB(R, c, st, false), near: H(-1), far: H(1) }; },
  tug(st, c) { const s2 = { turn: 0.75, ...st }, u = clamp(st.pull ?? 0), R = fr({ ...s2, lean: (st.lean ?? 0) - 4 - 3 * u });
    return { R, p: frontParts(R, c, st), yaw: 35, kind: "front", legs: legsFB(R, c, st, false), near: { S: [-29, -328], G: [-86, -324 + 15 * u], l: [0.62, 0.6], pose: "pinch", side: -1, bend: -1, holds: "sleeve" }, far: { S: [29, -328], G: [152, -346], l: [0.74, 0.65], pose: "point", bend: 1, layer: "front" } }; },
  plead(st, c) { const s2 = { turn: 0.6, ...st }, R = fr(s2), b = 3 * Math.sin(T0(st) * 5); return { R, p: frontParts(R, c, st), yaw: 30, kind: "front", legs: legsFB(R, c, st, false), near: { S: [-29, -328], W: [-6, -286], elbow: [-54, -262], l: [0.62, 0.6], pose: "rest", bend: 1, ang: -20 }, far: { S: [29, -328], G: [142, -196 + b], l: [0.76, 0.63], pose: "point", bend: 1 } }; },
  handUp(st, c) { const s2 = { turn: 0.6, ...st }, R = fr(s2), u = clamp(st.up ?? 0), e = ease(u);
    return { R, p: frontParts(R, c, st), yaw: 38, kind: "front", legs: legsFB(R, c, st, false), near: { S: [-29, -328], G: [-84, -376], l: [0.7, 0.58], pose: "inHand", ang: 64, side: -1, bend: -1, bendMax: 40 }, far: { S: [29, -328], W: ((a) => [lerp(52, 60, e) + 64 * Math.cos(a), lerp(-257, -254, e) + 64 * Math.sin(a)])(lerp(90, -52, e) * D), elbow: [lerp(52, 60, e), lerp(-257, -254, e)], l: [0.76, 0.64], pose: "relax", to: "palmSide", u: clamp((e - 0.15) / 0.7), ang: u > 0 ? lerp(84, -86, e) : undefined, fix: u > 0, bend: -1 } }; },
  cold(st, c) { const sh = Math.sin(T0(st) * 38) * 0.35 * (st.shiver ?? 1), R = fr({ ...st, x: st.x + sh * R1(st) * 1.2, sh: (st.sh ?? 0) + 0.7 });
    return { R, p: frontParts(R, c, st), yaw: 0, kind: "front", legs: legsFB(R, c, st, false), far: { S: [29, -326], W: [-14, -274], elbow: [47, -252], l: [0.66, 0.62], pose: "closeOn", ang: 192, side: -1, bend: 1, layer: "front" }, near: { S: [-29, -326], W: [16, -287], elbow: [-47, -254], l: [0.66, 0.62], pose: "closeOn", ang: -14, bend: -1 } }; },
  peek(st, c) { const R = fr({ turn: -0.4, ...st, lean: 9 + (st.lean ?? 0) }); return { R, p: frontParts(R, c, st), yaw: -12, kind: "front", legs: legsFB(R, c, st, false), near: { S: [-29, -328], G: [-72, -300], l: [0.66, 0.58], pose: "fist", bend: -1, holds: "cloth" }, far: { S: [29, -328], W: [50, -194], l: [0.75, 0.63], pose: "relax", bend: -1 } }; },
  hugged(st, c) { const R = fr({ ...st, lean: (st.lean ?? 0) - 4 }, true); return { R, p: { ...frontParts(R, c, st, { band: false }), skirt: "" }, yaw: 20, kind: "front", bust: true, near: { S: [-29, -328], W: [-72, -286], l: [0.5, 0.46], pose: "closeOn", ang: 150, side: -1, bend: 1, layer: "front" }, far: st.far && { S: [29, -328], W: [60, -260], bend: -1 } }; },
  // ---- from behind
  back(st, c) { const R = fr({ ...st, turn: -(st.turn ?? 0) }), H = hang(st, true); return { R, p: frontParts(R, c, st, { back: true }), yaw: 180, kind: "back", legs: legsFB(R, c, st, true), near: H(1), far: H(-1) }; },
  turnBack(st, c) { const u = clamp(st.u ?? 1), q = P.back({ ...st, turn: 0.35 * u + (st.turn ?? 0), lean: (st.lean ?? 0) }, c); return { ...q, yaw: lerp(180, 140, u) }; },
  knockBack(st, c) { const h = clamp(st.hit ?? 0), s2 = { ...st, turn: -(st.turn ?? 0.35), lean: (st.lean ?? 0) + 1.2 * h }, R = fr(s2), pull = 1 - h, g = st.p ?? R.T([76, -392]), off = [9 * R.s * pull * R.f, 44 * R.s * pull];
    return { R, p: frontParts(R, c, st, { back: true }), yaw: 164, kind: "back", legs: legsFB(R, c, st, true), near: { S: [29, -328], G: [76, -392], l: [0.7, 0.6], pose: "fist", ang: -90 - 10 * pull, side: 1, fix: true, bend: 1, layer: "back" }, forceNear: { grip: [g[0] + off[0], g[1] + off[1]], bend: 1 }, far: { S: [-29, -328], G: st.p2 ? null : [-74, -384], l: [0.7, 0.6], pose: "palmGlass", ang: 88, side: -1, fix: true, bend: -1, layer: "back" } }; },
  hideIn(st, c) { const R = fr({ ...st, turn: -0.6, lean: 7 + (st.lean ?? 0) }), sb = 1.6 * Math.max(0, Math.sin(T0(st) * 7)) * (st.sob ?? 1); return { R, p: frontParts(R, c, st, { back: true }), yaw: 118, kind: "back", legs: legsFB(R, c, st, true), near: { S: [27, -326], G: [100, -336 - sb], l: [0.66, 0.6], pose: "fist", bend: 1, holds: "cloth" }, far: { S: [22, -322], G: [104, -372], l: [0.66, 0.6], pose: "fist", bend: 1, layer: "back", holds: "cloth" } }; },
};
const R1 = (st) => st.k / 100;
const fr = (st, bust) => rig(st, bust ? NECK.front : [0, 0], [turnW(st.turn ?? 0), ...bow(0, -215, 130, st.lean ?? 0, st), swayW(-250, 185, st)]);
const hang = (st, back) => (m) => { const b = 1.2 * Math.sin(TAU * T0(st) / 3.7 + m); return { S: [m * 29, -328], W: [m * (53 + (st.sway ?? 0) * 0.4 * m) + b, -193], l: [0.75, 0.63], pose: "relax", side: m < 0 ? 1 : -1, bend: m < 0 ? 1 : -1 }; };
// a hand on its way from the side up to a target: the forearm swings round the elbow, inward (m = -1 screen left arm, 1 screen right)
const raise = (st, m, u, o) => { const h = hang(st)(m); if (u <= 0) return h; const e = ease(u), E0 = [m * 57, -257], E1 = o.E, W1 = o.W, a0 = Math.atan2(h.W[1] - E0[1], h.W[0] - E0[0]); let a1 = Math.atan2(W1[1] - E1[1], W1[0] - E1[0]); if (m > 0 && a1 < 0) a1 += TAU;
  const E = mid(E0, E1, e), a = lerp(a0, a1, e), l = lerp(Math.hypot(h.W[0] - E0[0], h.W[1] - E0[1]), Math.hypot(W1[0] - E1[0], W1[1] - E1[1]), e), ah = m < 0 ? 90 : -90;
  return { ...h, elbow: E, W: [E[0] + Math.cos(a) * l + (o.dx ?? 0) * e, E[1] + Math.sin(a) * l + (o.dy ?? 0) * e], to: o.pose, u: clamp((e - 0.1) / 0.7), ang: lerp(ah, o.ang, e), fix: true }; };
// wipe 0..1 (about 1.2 s linear): up to the cheek, across it, down again; ownPalm 0..1: she lifts her palm before her chest and looks at it
const acts = (st) => (m) => { const w = clamp(st.wipe ?? 0), p = clamp(st.ownPalm ?? 0);
  if (m < 0 && w > 0 && w < 1) { const s = ss(0.36, 0.68, w); return raise(st, m, Math.min(w / 0.34, (1 - w) / 0.3, 1), { E: [-68, -276], W: [-52, -368], ang: -32 - 14 * s, pose: "wipe", dx: -11 * s, dy: 5 * Math.sin(Math.PI * s) }); }
  if (m > 0 && p > 0) return raise(st, m, p, { E: [58, -254], W: [36, -302], ang: 62, pose: "open" });
  return hang(st)(m); };
function sideLegs(R, c, st) { return leg(R, c, st, [14, -92], [16, -30], "side", { id: 0, far: true }) + leg(R, c, st, [-10, -92], [-8, -30], "side", { id: 1 }); }

export const POSES = [...Object.keys(P), "hover"];
export function girlBody(pose, st0) {
  const st = { t: 0, seed: 1, ...st0 }; if (!(st.k > 0)) throw new Error("dg-girl: st.k (px per hh) is missing"); const c = { ...girlCol(st.double), ...(st.colours ?? {}) };
  if (pose === "hover") return hover(st, c);
  if (!P[pose]) throw new Error(`dg-girl: no pose "${pose}" (have ${POSES.join(", ")})`);
  const q = P[pose](st, c), { R, p } = q, side = q.kind === "side", N = armOf(R, c, st, q.near, { ...(q.forceNear ?? {}), ...(q.forceNear ? { ang: q.near.ang } : {}), ...(st.near ?? {}) }, "R"), F = armOf(R, c, st, q.far, st.far ?? {}, "L");
  const L = (a, l) => a && a.layer === l; let back = "", front = "", hands = "";
  back += [F, N].map((a) => L(a, "back") ? a.arm + a.hand : L(a, "split") ? a.arm : "").join("") + (q.legs ?? "");
  front += p.skirt + p.neck + p.bodice + [F, N].map((a) => a && a.layer === "front" ? a.arm : "").join("") + p.collar; hands += [F, N].map((a) => a && (a.layer === "front" || a.layer === "split") ? a.hand : "").join("");
  const nk = side ? NECK.side : NECK.front, hd = side ? HEAD.side : HEAD.front, H = R.T(hd), roll = R.rot(side ? [2, -340] : [0, -345]) * R.f, yaw = (st.headYaw ?? q.yaw) * R.f, sh = side ? [[-34, -312], [16, -312]] : [[-42, -334], [42, -334]], sL = R.T(sh[0]), sR = R.T(sh[1]), nh = N?.at, fh = F?.at, sw = (a, b) => (a && b ? (a.grip[0] <= b.grip[0] ? [a, b] : [b, a]) : [a ?? b, b ?? a]), [hL, hR] = sw(nh, fh);
  return { back, front, hands, handsUnder: "", at: { headAt: { x: H[0], y: H[1], k: st.k, yaw, roll, bodyYaw: (st.bodyYaw ?? q.yaw) * R.f, double: st.double ? 1 : 0 }, neck: R.T(nk), handL: hL?.grip, handR: hR?.grip, hands: { near: nh, far: fh }, shoulderL: sL[0] <= sR[0] ? sL : sR, shoulderR: sL[0] <= sR[0] ? sR : sL, chest: R.T([0, -290]), waist: R.T([0, -250]), lap: R.T(pose === "paneSit" ? [45, -250] : [0, -225]), hem: R.P(p.hem), miss: { near: N?.miss ?? 0, far: F?.miss ?? 0 } }, parts: { nearArm: N?.arm ?? "", farArm: F?.arm ?? "", nearHand: N?.hand ?? "", farHand: F?.hand ?? "" } };
}
// 17: the hem and the boots from behind, close. st.y = the snow under her; the soles hang 0.10 hh above it (st.lift), no shadow
function hover(st, c) {
  const l = (st.lift ?? 0.1) * 100 * (st.double === 0 ? 0 : 1), t = st.t, dr = 0.8 * Math.sin(TAU * t / 3.8), R = rig(st, [0, 0], [([x, y]) => [x + dr * 0.6, y - l - dr], swayW(-230, 165, st, 0.9)]), p = frontParts(R, c, st, { back: true });
  return { back: legsFB(R, c, { ...st, double: 1 }, true, { pitch: 0 }), front: p.skirt, hands: "", handsUnder: "", at: { hem: R.P(p.hem), soleL: R.T([-16, 0]), soleR: R.T([16, 0]), waist: R.T([0, -250]) }, parts: {} };
}

// ---------- the knocking clock: t = seconds since the first blow; 3 blows of 9 f: 5 f back, 2 f strike, 2 f on the pane. -> { hit 0..1, n, on (touches now), shake -1..1 }
export function fistOnPane(t, blows = 3, p = null) {
  const f = t * 30, i = Math.floor(f / 9), u = f - i * 9; if (f < 0) return { hit: 0, n: 0, on: false, shake: 0, p }; if (i >= blows) { const v = clamp((f - blows * 9) / 8); return { hit: 1 - ease(v), n: blows, on: v <= 0, shake: 0, p }; }
  const hit = u < 5 ? (i ? 1 - ease(u / 3) : 0) : u < 7 ? ((u - 5) / 2) ** 2 : 1; return { hit: clamp(hit), n: i + (u >= 7 ? 1 : 0), on: u >= 7, shake: u >= 7 ? (u < 8 ? 1 : -0.5) : 0, p };
}

// ---------- contact helpers
// two girls, palm on palm: both palm faces lie on ONE point p whatever the bodies do (the elbows give)
export function palmMeet(o) {
  const k = o.k, p = o.p, one = (side, s0 = {}) => { const fl = side > 0, kk = s0.k ?? k, st = { t: o.t ?? 0, seed: fl ? 2 : 1, ...s0, k: kk, flip: fl, p }, gap = s0.gap ?? 1.0, pr = clamp(o.press ?? 1); st.x = s0.x ?? p[0] - (fl ? -1 : 1) * gap * kk; st.y = s0.y ?? p[1] + 0.26 * kk; st.lean = (s0.lean ?? 0) + 1.6 * pr;
    const b = girlBody("palmProfile", st), a = b.at.headAt, h = girlHead({ t: st.t, seed: st.seed, expr: "calm", colours: st.colours, ...a, ...(s0.head ?? {}) });
    return { b, h, svg: (h?.back ?? "") + b.back + b.front + (h?.front ?? "") + b.hands, noHand: (h?.back ?? "") + b.back + b.front + (h?.front ?? ""), hand: b.hands }; };
  const L = one(-1, o.left), R2 = one(1, o.right), hl = L.b.at.hands.near, hr = R2.b.at.hands.near;
  return { left: L.svg, right: R2.svg, p, tips: { left: hl.tip, right: hr.tip }, outline: { left: hl.outline, right: hr.outline }, drift: Math.hypot(hl.grip[0] - hr.grip[0], hl.grip[1] - hr.grip[1]) - lineW(k), parts: { left: L, right: R2 }, svg: L.svg + R2.svg };
}
// one hand on a pane. view "front" = spread, seen through / on the glass (the sheet); "side" = flat, the pane edge on. from = where the forearm comes from (screen)
export function palmOnGlass(p, o = {}) {
  const c = { ...girlCol(o.double), ...(o.colours ?? {}) }, k = o.k, f = o.flip ? -1 : 1, u = clamp(o.u ?? 1), side = o.view === "side", pose = side ? "palmSide" : "palmGlass", sk = cSkin(c, o), tilt = o.tilt ?? (side ? 0 : 12), ang = (-90 + tilt - (1 - u) * 26) * f, e = ease(u), g = [p[0] - f * (1 - e) * 0.5 * k, p[1] + (1 - e) * 0.5 * k], from = o.from ?? [p[0] - f * (side ? 0.86 : 0.7) * k, p[1] + (side ? 0.12 : 0.98) * k];
  const r = limb({ from, to: g, k, l: o.l ?? (side ? [0.66, 0.84] : [0.6, 0.86]), bend: (o.bend ?? 1) * f, skin: sk, w: o.w, lt: o.lt, owner: o.owner ?? (o.double ? "dg.R" : "klara.R"), sleeve: { ...cDress(c), up: [0.17, 0.185, 0.18], fore: [0.18, 0.18, 0.165, 0.142], cuff: cuffBand(c, k) }, hand: { pose, side: f, ang, fix: true, grip: g } });
  return { svg: r.arm + r.hand, arm: r.arm, hand: r.hand, at: r.at, outline: r.at.outline, miss: r.miss };
}

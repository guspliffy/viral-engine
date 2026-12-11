// El Silbon (Venezuela, Llanos legend): THE TWO ROOM HAMMOCKS + their sitters, ONE helper for every slice (lib-root R1, 11 Dec 2026, FIX-PASS "Wave A2").
// Why: each slice built its own stock hammock() with its own k / seat / seatX; a seat near one end of a 270 cm span made the solver over-sag (an empty U under the hips) and the sitters floated.
// Here: anchors = the world hooks (SW.PLAN.HAMMOCKS) projected through the view; k = HH x the projected scale at the seat point; a sit sits at MID-span by default (the solver's sag stays a sling);
// stock hammock / hammockSit / hammockLie / drawHammock are used unchanged.
// ============================== USAGE ==============================
//   import * as HM from "./legend-silbon-hammock.mjs";            // LK.mood(th) FIRST (the cloth colours are read at call time)
//   const G = HM.roomHammock(view, "girl", t, { pose: "sit" });   // view = a name or a view object of legend-silbon-world.mjs (SW.view / SW.viewAt / SW.shotView)
//   svg += R.back + R.mid + N.svg + G.svg + R.front + R.light;    // draw the far sitter first (gran, plan y -390) then the girl (y -360)
// roomHammock(view, who, t, o) -> { svg, face: { x, y, r } | null, pelvis: [x, y], hands: { L, R, near }, H (the stock hammock), s (the stock sit / lie: pose, at, near ...), k, floor, x (plan x used), soga }
//   who  "girl" | "gran".   t seconds (breath, blinks, swing).
//   o.pose "sit" (default) | "lie" | "empty".
//   o.x    plan x (cm) of the PELVIS.  Default MID-span: gran -152.5, girl 192.5 (SIT_X).  Any other x still hangs a sling: the cloth runs from the nearer hook past the sitter to 1.5 x that
//          distance on the far side (the sitter at 0.4 of the cloth) and a straight soga runs from its far end to the far hook (H.soga, drawn behind).  sitXFor(view, who) = the x nearest mid-span that keeps the sitter's head and
//          pelvis in that view (pass it as o.x; take it ONCE per shot from the shot's widest framing so a push never moves her).
//   o.yaw  body yaw (default side-on: gran 90 = faces east, girl -90 = faces west; o.dir -1 / 1 flips).  o.expr (stock expr), o.head { nod, yaw, tilt } merged into pose.head, o.lean (deg).
//   o.hand "rim" (default: near hand on the rim) | "lap" (near hand in the lap too) | a reach target: [x, y, h] plan cm (e.g. SW.ANCHORS.handMeet) or { x, y } screen px;
//          o.handT0 / o.handT1 / o.handRamp = when the reach holds (default: always, ramp 0.4 s; stock reachTo pose "hold").
//   o.swing { amp, T, t0, die } (stock hammockSwing; default amp sit 3, lie 1.2, empty 1.5) or false (no swing).
//   o.person (a preset; default girl-llano hat "back" / abuela-shawl, owners "girl" / "gran"), o.colour (cloth; default LK.M.hamGirl / hamGran), o.porch true (the girl's porch chinchorro,
//          SW.PLAN.PORCH.chinchorro; automatic for a view named "P-...").
//   o.inc (lie: torso incline deg; default solved 30..62 so the head rests ON the cloth at PLAN.HAMMOCKS[who].head), o.headSide "left" | "right" (lie; default from the screen).
//   Sit: girl dangles (feet 0.5 hh off the floor), gran feet flat on the floor (foot lock), seat 1.9 / 1.5 hh; the pelvis is IN the dent, the near band runs in front of the lap.
//   Lie: the full span, head at PLAN.HAMMOCKS[who].head (girl: max(head, hookW + 25)), low = PLAN low, blanket bump (stock hammockLie).
//   Empty: the cloth alone (15 % less sag), centred at o.x.
// Exports also: SIT_X { gran, girl } (plan x, mid-span), SEAT { gran 1.5, girl 1.9 } (hh), hooksOf(who, o) -> { W, E, inner, outer } plan points, sitXFor(view, who, o) -> plan x.
// Units: plan cm (x east, y south, h up), screen px; HH 25.5 cm.  Deterministic: no random, no clock.
import * as SW from "./legend-silbon-world.mjs";
import * as LK from "./legend-silbon-look.mjs";
import { preset } from "./folklore/stock/presets.mjs";
import { actor } from "./folklore/stock/actions.mjs";
import { hammock, hammockSit, hammockLie, drawHammock, hammockSwing, lieRim } from "./folklore/stock/hammock.mjs";
import { reachTo } from "./folklore/stock/hold.mjs";
import { faceBoxes } from "./folklore/light.mjs";
import { solve, torso, add, mul, D2R } from "./kit/skeleton.mjs";
import { INK } from "./folklore/stock/draw.mjs";

export const HH = 25.5;
export const SEAT = { gran: 1.5, girl: 1.9 };
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
const lerp = (a, b, u) => a + (b - a) * u;
const f1 = (v) => Math.round(v * 10) / 10;
const viewOf = (v) => (typeof v === "string" ? SW.view(v) : v);
const PEOPLE = {};
const personOf = (who) => (PEOPLE[who] ??= who === "girl" ? preset("girl-llano", { owner: "girl", hat: "back" }) : preset("abuela-shawl", { owner: "gran" }));

// the two hooks of a hammock (plan cm), W = west end, E = east end; inner = the end near the middle of the room (gran E, girl W)
export function hooksOf(who, o = {}) {
  if (o.porch) { const [W, E] = SW.PLAN.PORCH.chinchorro.hooks; return { W, E, inner: W, outer: E }; }
  const P = SW.PLAN.HAMMOCKS[who];
  return { W: P.hookW, E: P.hookE, inner: who === "gran" ? P.hookE : P.hookW, outer: who === "gran" ? P.hookW : P.hookE };
}
const midOf = (who, o = {}) => { const h = hooksOf(who, o); return (h.W[0] + h.E[0]) / 2; };
export const SIT_X = { gran: midOf("gran"), girl: midOf("girl") };

// the solver's two anchors for a sling centred on plan x: the nearer hook (real) and a point at the same distance on the far side (the far hook itself at mid-span);
// off mid-span the far anchor sits 6 cm x (1 - half / halfSpan) lower than the hooks and a straight soga runs from it to the far hook
// (the far side of the cloth reaches 1.5 x the near distance: the sitter at 0.4 of the cloth, a sling a little deeper than the seat, never a narrow V; the cloth never passes the far hook)
function slingOf(who, x, o) {
  const h = hooksOf(who, o), span = h.E[0] - h.W[0], dW = x - h.W[0], dE = h.E[0] - x, nearW = dW <= dE, near = clamp(Math.min(dW, dE), 20, span / 2), farD = Math.min(Math.max(dW, dE), 1.5 * near);
  const A = nearW ? h.W : h.E, far = nearW ? h.E : h.W, len = near + farD, u = len / span, sgn = nearW ? 1 : -1;
  if (len >= span - 0.5) return { a: h.W, b: h.E, soga: null, half: len / 2 };
  const B = [A[0] + sgn * len, lerp(A[1], far[1], u), lerp(A[2], far[2], u) - 6 * (1 - u)];
  return { a: nearW ? A : B, b: nearW ? B : A, soga: [B, far], half: len / 2 };
}
const ropeLine = (p, q, k) => { const lw = Math.max(2, 0.06 * k), L = (w, c) => `<path d="M${f1(p.x)},${f1(p.y)} L${f1(q.x)},${f1(q.y)}" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" fill="none"/>`; return L(lw * 1.7, INK) + L(lw * 0.95, "#c9a56a"); };

// the face circle(s) logged while fn draws: the logs are kept (the checks see the sitter); when no check is running a temporary log is used and dropped
function withFace(fn, owner) {
  const had = Array.isArray(globalThis.__HEADLOG), n0 = had ? globalThis.__HEADLOG.length : 0;
  if (!had) globalThis.__HEADLOG = [];
  try {
    const svg = fn(), mine = globalThis.__HEADLOG.slice(n0), keep = globalThis.__HEADLOG;
    globalThis.__HEADLOG = mine; const f = faceBoxes().find((b) => b.owner === owner) ?? null; globalThis.__HEADLOG = keep;
    return { svg, face: f ? { x: f1(f.x), y: f1(f.y), r: f1(Math.max(f.rx, f.ry)) } : null };
  } finally { if (!had) globalThis.__HEADLOG = undefined; }
}

function project(cam, P) { const q = cam.project(P); return { x: q.x, y: q.y, s: q.s }; }

export function roomHammock(view, who, t = 0, o = {}) {
  const v = viewOf(view), cam = SW.camera(v), porch = o.porch ?? /^P-/.test(v.name ?? ""), oo = { porch };
  const person = o.person ?? personOf(who), owner = String(person.owner ?? who), dir = o.dir ?? (who === "gran" ? 1 : -1), A = actor(person, { dir });
  const hk = hooksOf(who, oo), y0 = hk.W[1], pose = o.pose ?? "sit", colour = o.colour ?? (who === "girl" ? LK.M.hamGirl : LK.M.hamGran);
  const swing = o.swing === false ? 0 : hammockSwing(t, { amp: pose === "lie" ? 1.2 : pose === "empty" ? 1.5 : 3, ...(o.swing || {}) });
  const yAt = (x) => lerp(hk.W[1], hk.E[1], clamp((x - hk.W[0]) / (hk.E[0] - hk.W[0])));
  if (pose === "lie") return lieOf(cam, who, t, o, { A, person, owner, hk, colour, swing, yAt });
  const x = o.x ?? (hk.W[0] + hk.E[0]) / 2, seat = SEAT[who], dangle = who === "girl", y = yAt(x) ?? y0;
  const sl = slingOf(who, x, oo), a = cam.project(sl.a), b = cam.project(sl.b), fl = project(cam, [x, y, 0]), ps = project(cam, [x, y, seat * HH]), k = HH * ps.s;
  const sgn = Math.sin((o.yaw ?? 90 * dir) * D2R) >= 0 ? 1 : -1;
  const H = hammock([a.x, a.y], [b.x, b.y], pose === "empty" ? 0 : 1, { k, floor: fl.y, seat, seatX: ps.x, sway: swing, colour, legs: dangle ? sgn : 0 });
  let soga = "";
  if (sl.soga) { const p = cam.project(sl.soga[0]), q = cam.project(sl.soga[1]); soga = ropeLine({ x: p.x + H.sh(p.x, p.y), y: p.y }, q, k); H.back = soga + H.back; }
  H.soga = sl.soga;
  if (pose === "empty") return { svg: H.back + H.front, face: null, pelvis: null, hands: null, H, s: null, k, floor: fl.y, x, soga: sl.soga };
  let s = hammockSit(A, H, t, { dangle, yaw: o.yaw, lean: o.lean, expr: o.expr, swingPhase: o.swingPhase ?? (who === "gran" ? 0.7 : 0) });
  let p = { ...s.pose };
  if (o.expr) p.expr = o.expr;
  if (o.head) p.head = { ...p.head, ...o.head };
  if (o.hand === "lap") {   // the near hand joins the far one in the lap (the stock far-hand rule, mirrored)
    const P = A.P, J = solve(p, P).J, T = torso(p, P), nS = s.near, sd = nS === "L" ? 1 : -1, sh = nS === "L" ? T.sL : T.sR;
    p.hands = { ...p.hands, [nS]: { at: add(mul(add(J["hip" + nS], J["knee" + nS]), 0.5), [sd * 0.05, 0.22, 0.12]), elbow: add(sh, [sd * 0.4, -0.6, -0.8]), pose: "open" } };
  } else if (o.hand && o.hand !== "rim") {   // a reach: [x, y, h] plan cm or { x, y } screen px
    const tp = Array.isArray(o.hand) ? cam.project(o.hand) : o.hand, at = s.at;
    const tg = () => [(tp.x - at.x) / k, (H.floor - tp.y) / k];
    p = reachTo(A, { ...s.state, pose: p }, s.near, tg, { t, t0: o.handT0 ?? -100, t1: o.handT1, ramp: o.handRamp ?? 0.4, step: false, lean: 0, pose: "hold" }).pose ?? p;
  }
  s = { ...s, pose: p };
  const { svg, face } = withFace(() => drawHammock(person, H, s), owner);
  const R = person.fig.solve(p, s.at), pel = [f1((R.P.hipL[0] + R.P.hipR[0]) / 2), f1((R.P.hipL[1] + R.P.hipR[1]) / 2)];
  return { svg, face, pelvis: pel, hands: { L: R.P.wristL, R: R.P.wristR, near: s.near }, H, s, k, floor: fl.y, x, soga: sl.soga };
}

// the lie: full span (the real hooks), cloth low = PLAN low; the head at PLAN.HAMMOCKS[who].head; the incline is solved so the head rests on the cloth there
function lieOf(cam, who, t, o, c) {
  const { A, person, owner, hk, colour, swing, yAt } = c, HP = SW.PLAN.HAMMOCKS[who];
  const hx0 = who === "girl" ? Math.max(HP.head[0], hk.W[0] + 25) : Math.min(HP.head[0], hk.E[0] - 20), hy = yAt(hx0);
  const a = cam.project(hk.W), b = cam.project(hk.E), hq = project(cam, [hx0, hy, 0]), mq = project(cam, [(hk.W[0] + hk.E[0]) / 2, hy, 0]);
  const side = o.headSide ?? (hq.x >= mq.x ? "right" : "left"), sd = side === "right" ? 1 : -1, low = HP.low / HH, P = A.P, d = P.head - P.hip;
  // k and the floor at the pelvis: first guess 2.2 hh from the head, then once more at the solved pelvis
  let k = HH * hq.s, floor = hq.y, best = null;
  const build = (px, kk, fy) => hammock([a.x, a.y], [b.x, b.y], 1, { k: kk, floor: fy, low, seatX: px, sway: 0, colour, ...lieRim(px, kk, side), bandH: 0.8, deep: 0.15 });
  for (let pass = 0; pass < 2; pass++) {
    best = null;
    for (let inc = 30; inc <= 62; inc += 1) {
      const px = hq.x - sd * d * Math.cos(inc * D2R) * k, H = build(px, k, floor), rootY = H.S(px) - 0.2 * k, headY = rootY - d * Math.sin(inc * D2R) * k, want = H.S(hq.x) - 0.45 * k;
      const err = Math.abs(headY - want); if (!best || err < best.err) best = { inc, px, err };
    }
    const xs = hx0 - sd * d * Math.cos(best.inc * D2R) * HH, q = project(cam, [xs, yAt(xs), 0]); k = HH * q.s; floor = q.y;
  }
  const inc = o.inc ?? best.inc, px = hq.x - sd * d * Math.cos(inc * D2R) * k;
  const H = hammock([a.x, a.y], [b.x, b.y], 1, { k, floor, low, seatX: px, sway: swing, colour, ...lieRim(px, k, side), bandH: 0.8, deep: 0.15 });
  H.soga = null;
  let s = hammockLie(A, H, t, { head: side, incline: inc, expr: o.expr, nod: o.head?.nod, headYaw: o.head?.yaw, tilt: o.head?.tilt });
  if (o.expr) s = { ...s, pose: { ...s.pose, expr: o.expr } };
  const { svg, face } = withFace(() => drawHammock(person, H, s), owner);
  const R = person.fig.solve(s.pose, s.at), pel = [f1((R.P.hipL[0] + R.P.hipR[0]) / 2), f1((R.P.hipL[1] + R.P.hipR[1]) / 2)];
  return { svg, face, pelvis: pel, hands: { L: R.P.wristL, R: R.P.wristR, near: s.near }, H, s, k, floor, x: hx0, inc, soga: null };
}

// the plan x nearest mid-span (toward the inner hook) at which the sitter's head and pelvis are inside the view (margin px); deterministic, 5 cm steps; mid-span when it already fits
export function sitXFor(view, who, o = {}) {
  const v = viewOf(view), cam = SW.camera(v), hk = hooksOf(who, o), mid = (hk.W[0] + hk.E[0]) / 2, step = hk.inner[0] > mid ? 5 : -5, m = o.margin ?? 90, seat = SEAT[who] * HH;
  const inF = (x) => { const y = lerp(hk.W[1], hk.E[1], (x - hk.W[0]) / (hk.E[0] - hk.W[0])), p = cam.project([x, y, seat]), f = cam.project([x, y, seat + (who === "gran" ? 78 : 62)]);
    return cam.depth([x, y, seat]) > 40 && [p, f].every((q) => q.x > m && q.x < 1080 - m && q.y > m && q.y < 1920 - m); };
  for (let x = mid; step > 0 ? x <= hk.inner[0] - 25 : x >= hk.inner[0] + 25; x += step) if (inF(x)) return x;
  return null;
}

// Lusca slice p1b: shots 3, 4, 5, 6 (SHOT-SPEC-P1.md 102-140, director's notes C1-slice-notes.md line p1b). Built on proof/scene-boat.mjs (3B, 4, 5A) + the boat scene composer.
//   3  3.70-6.60  A F-BOYSIDE / B F-SWELL: the boy leans on the gunwale, bubbles, the sea swells; Papa behind left, back to us, hauls the net
//   4  6.60-7.60  F-PAPANET: Papa freezes (note: 60 px left, left hand on his own knee, boy beside him, face clear)
//   5  7.60-9.50  A F-TILT / B F-SLIDE: the water drops, anchor line taut, the boy slides (one hand on the rail), Papa's arm comes in
//   6  9.50-11.10 F-CHOP: the rope snaps tight, Papa's fist with the knife chops the anchor line three times
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import { scene, persons } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { anchorLine, knife } from "../../../../tools/svg2d/lib/legend-lusca-boat.mjs";
import { rope as ropeSvg, wristLoop } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { limbsOf } from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { leanOver, stiffSit, fists } from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
import { boatPoint, breath, HH } from "../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import { unproject } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
const { clamp, lerp, M, E, mix, hash, INK } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const P = persons(), Ab = actor(P.boy, { dir: 1 }), Ap = actor(P.papa, { dir: 1 }), Apl = actor(P.papa, { dir: -1 });
let CUR = null;   // ctx of the frame being drawn (the people read their k, seats and edges from it)
const toHH = (at, p, d = 1) => [d * (p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
function hands(A, st, pts, u, pose = "open", lean = 0, t0 = -100) {   // hands of a seated figure to px points (functions of u allowed)
  const at = st.at;
  for (const [S, p] of Object.entries(pts)) { if (!p) continue; st = reachTo(A, { ...st, Y: st.Y ?? st.yaw }, S, (tt) => toHH(at, typeof p === "function" ? p(tt) : p), { t: u, t0, t1: 1e9, ramp: 0.3, step: false, lean, pose, reach: 0.97 }); }
  return { ...st, at };
}
// arm(): the hand's GRIP on a px point with a chosen elbow (px) and depths (hh toward the camera): el = where the elbow bends toward, ez its depth, z the hand's. Solved on the drawn limb, so grip = target on every frame.
function arm(A, st, S, g, o = {}) {
  const at = st.at, Y = at.yaw, k = at.k, loc = (q, z) => unproject(q, at, Y, z), pose = { ...st.pose, hands: { ...st.pose.hands } }, r = { ...st, pose };
  const el = o.el ?? [g[0], g[1] + k], h0 = 0.4 * A.P.hand * k / (Math.hypot(g[0] - el[0], g[1] - el[1]) || 1); let w = [g[0] - (g[0] - el[0]) * h0, g[1] - (g[1] - el[1]) * h0];
  for (let i = 0; i < 12; i++) {
    pose.hands[S] = { at: loc(w, o.z ?? 0.3), elbow: loc(el, o.ez ?? -1), pose: o.pose ?? "open" };
    const a = limbsOf(A.person, pose, at)["arm" + S], d = [a.wrist[0] - a.elbow[0], a.wrist[1] - a.elbow[1]], l = Math.hypot(...d) || 1, h = (o.pose === "hold" ? 0.37 : 0.44) * A.P.hand * k, e = [g[0] - a.wrist[0] - d[0] / l * h, g[1] - a.wrist[1] - d[1] / l * h];
    if (Math.hypot(...e) < 0.3) break; w = [w[0] + 0.7 * e[0], w[1] + 0.7 * e[1]];
  }
  return r;
}
const shOf = (A, st, S) => limbsOf(A.person, st.pose, st.at)["arm" + S].shoulder;
const fistOf = (c, who, S) => (c.info[who] ? fists(P[who], { pose: c.info[who].pose, at: c.info[who].at }, [S]) : "");   // the closed fist of the pose as DRAWN (after live())
// openHand(): a spread hand (4 fingers + thumb apart) over the stock's closed "hold" hand of the pose as drawn; the stock's open hand is a mitten that reads as a stick against wood.
function openHand(c, who, S, turn = 0, sc = 1) {
  const I = c.info[who]; if (!I) return "";
  const p = P[who], a = limbsOf(p, I.pose, I.at)["arm" + S], k = I.at.k, H = p.fig.P.hand * k * sc, an = Math.atan2(a.wrist[1] - a.elbow[1], a.wrist[0] - a.elbow[0]) + turn, ca = Math.cos(an), sa = Math.sin(an), th = S === "L" ? -1 : 1;
  const q = (x, y) => { y *= th; return `${(a.wrist[0] + (ca * x - sa * y) * H).toFixed(1)},${(a.wrist[1] + (sa * x + ca * y) * H).toFixed(1)}`; };
  const palm = `M${q(-0.08, -0.17)}C${q(0.15, -0.36)} ${q(0.45, -0.38)} ${q(0.64, -0.3)}L${q(0.66, 0.26)}C${q(0.45, 0.36)} ${q(0.15, 0.32)} ${q(-0.08, 0.17)}Z`;
  const f = [[0.56, -0.25, 1.02, -0.5], [0.6, -0.09, 1.2, -0.17], [0.6, 0.07, 1.22, 0.14], [0.56, 0.2, 1.08, 0.42]].map((v) => `M${q(v[0], v[1])}L${q(v[2], v[3])}`).join(""), tb = `M${q(0.22, 0.2)}Q${q(0.42, 0.5)} ${q(0.66, 0.66)}`, wf = 0.155 * H, wt = 0.18 * H, lw = Math.max(1.5, 0.02 * k), sk = p.colours.skin, cap = 'fill="none" stroke-linecap="round"';
  return `<path d="${palm}" fill="${INK}" stroke="${INK}" stroke-width="${(2 * lw).toFixed(1)}" stroke-linejoin="round"/><path d="${f}" ${cap} stroke="${INK}" stroke-width="${(wf + 2 * lw).toFixed(1)}"/><path d="${tb}" ${cap} stroke="${INK}" stroke-width="${(wt + 2 * lw).toFixed(1)}"/><path d="${palm}" fill="${sk}"/><path d="${f}" ${cap} stroke="${sk}" stroke-width="${wf.toFixed(1)}"/><path d="${tb}" ${cap} stroke="${sk}" stroke-width="${wt.toFixed(1)}"/><path d="M${q(0.2, 0.1)}Q${q(0.38, 0.02)} ${q(0.5, -0.16)}" ${cap} stroke="${p.colours.skinS ?? INK}" stroke-width="${lw.toFixed(1)}"/>`;
}
const expr = (st, e) => { st.pose.expr = { ...(typeof st.pose.expr === "object" ? st.pose.expr : { state: st.pose.expr }), ...(typeof e === "string" ? { state: e } : e) }; return st; };
const L = (person, f, seed, amount = 0.4, o = {}) => live(person, f, { seed, amount, ...o });

// ============================================================ shot 3
// A: the boy chin over the gunwale, right hand on its edge, looks down, says "Papa..." (L02) without turning; his eyes follow a bubble up. B: head left to Papa 5.10-5.40, "the sea is breathing", free hand rises + sinks with the water.
const boy3 = L(P.boy, (u) => { const c = CUR, k = c.bp([95, 0, 10]).k, e = c.gun(95), t = c.t, lvl = c.x.fr === "B" ? c.x.breath.level / 15 : 0;
  const look = t < 4.3 ? -0.7 : t < 4.6 ? -0.7 + 1.2 * sm((t - 4.3) / 0.3) : t < 4.9 ? 0.5 : -0.5;   // eyes down, follow a bubble up (4.3-4.6), burst (4.6), back
  const st = leanOver(Ab, u, { k, yaw: 35, edge: [e.x, e.y], hand: () => [e.x + 0.2 * k, e.y - 0.02 * k - 0.3 * k * lvl], snatch: -3, sitUp: false, expr: "wonder", look: () => look, blinks: [1.15, 2.1] });
  const yaw = -55 * sm((t - 5.10) / 0.45);   // head left to Papa, 5.10-5.55
  st.pose.head = { ...st.pose.head, yaw: (st.pose.head?.yaw ?? 0) + yaw };
  expr(st, { state: "talk", talk: c.x.talk("L02", t) }); if (t < 3.75) st.pose.expr = { ...st.pose.expr, state: "wonder", talk: 0 };
  return { ...st, seat: "bow", outside: null }; }, 7, 0.3);
// Papa: back to us, bent over the net, pulls 1.2 s apart, then (5.6 on) slower
const papaNet = L(P.papa, (u) => {
  const c = CUR, a0 = c.bp([45, 0, -4]), a = { ...a0, x: a0.x - (c.x.fr === "A" ? 150 : 0) }, n = c.bp([21, 0, 36]), t = c.t, ph = t < 5.6 ? t / 1.2 : 5.6 / 1.2 + (t - 5.6) / 2.4, pull = 15 * (1 - Math.cos(2 * Math.PI * ph));
  const st = stiffSit(Apl, u, { k: a.k, yaw: 160, seat: [a.x, a.y], floor: c.floor(45), shake: 0, expr: "calm", look: -0.3 }); st.pose.pitch = 20;
  if (c.x.fr === "A") {   // 150 px left of the old seat: both fists in the net before him, elbows out at his sides
    const k = a.k, sL = shOf(Apl, st, "L"), sR = shOf(Apl, st, "R"), s2 = arm(Apl, st, "L", [a.x - 0.42 * k + pull, n.y + 0.1 * k], { el: [sL[0] - 1.2 * k, sL[1] + 1.0 * k], ez: 0, z: 0, pose: "hold" });
    return { ...arm(Apl, s2, "R", [a.x + 0.42 * k + pull, n.y + 0.2 * k], { el: [sR[0] + 1.2 * k, sR[1] + 1.0 * k], ez: 0, z: 0, pose: "hold" }), seat: "mid" };
  }
  return { ...hands(Apl, st, { L: [n.x - 0.3 * a.k + pull, n.y], R: [Math.max(n.x + 0.2 * a.k, a.x + 0.05 * a.k) + pull, n.y + 0.2 * a.k] }, u), seat: "mid" };
}, 3, 0.3, { listen: [{ at: 3.75, to: 4.2, toward: 90 }, { at: 5.15, to: 6.5, toward: 90 }] });
// bubbles only IN the water: they rise in front of the hull, grow, and at the hull's waterline each one bursts into 3 small drops. One hero bubble (bursts 4.6) for the boy's eyes.
function bubbles3(c) {
  const { t, x } = c, n = Math.round(26 * clamp(x.breath.bubbles)); let skin = "", rim = "", hi = "", drop = "";
  const one = (bx, u, r1, deep, sd) => {
    const y1 = c.wl(bx) + 10;
    if (u < 0.86) { const v = u / 0.86, r = r1 * (0.45 + 0.55 * v), X = bx + 9 * Math.sin(t * 4 + sd), Y = y1 + r + deep * Math.pow(1 - v, 1.15), f = (q) => q.toFixed(1), d = `M${f(X - r)},${f(Y)}a${f(r)},${f(r * 0.94)} 0 1 0 ${f(2 * r)},0a${f(r)},${f(r * 0.94)} 0 1 0 ${f(-2 * r)},0z`; skin += d; rim += d; hi += `M${f(X - r * 0.55)},${f(Y - r * 0.25)}q${f(r * 0.12)},${f(-r * 0.42)} ${f(r * 0.55)},${f(-r * 0.42)}`; }
    else { const v = (u - 0.86) / 0.14; for (let i = 0; i < 3; i++) { const a = (i - 1) * 1.1 + 0.4 * (hash(sd + i) - 0.5), rr = Math.max(2.5, r1 * 0.2) * (1 - 0.5 * v); drop += `M${(bx + a * (r1 + 34 * v) - rr).toFixed(1)},${(y1 - (r1 * 0.6 + 46) * 4 * v * (1 - v) * (0.75 + 0.35 * hash(sd + 7 * i))).toFixed(1)}a${rr.toFixed(1)},${(rr * 1.25).toFixed(1)} 0 1 0 ${(2 * rr).toFixed(1)},0a${rr.toFixed(1)},${(rr * 1.25).toFixed(1)} 0 1 0 ${(-2 * rr).toFixed(1)},0z`; } }
  };
  for (let i = 0; i < n; i++) { const sd = 410 + i * 9.7, q = t * (0.42 + 0.25 * hash(sd)) + hash(sd + 1), u = q - Math.floor(q), k = Math.floor(q) * 3.7 + sd; one(30 + 1020 * hash(k), u, 9 + 30 * Math.pow(hash(k + 1), 2), 150 + 380 * hash(k + 2), k); }
  if (t > 3.7 && t < 4.72) one(c.gun(95).x + 70, 0.86 * (t - 3.7) / 0.9, 40, 420, 5);
  return `<path d="${skin}" fill="${M.bubble}" opacity=".3"/><path d="${rim}" fill="none" stroke="${M.bubble}" stroke-width="3" opacity=".85"/><path d="${hi}" fill="none" stroke="${M.foam}" stroke-width="4" stroke-linecap="round"/><path d="${drop}" fill="${M.foam}"/>`;
}
function shot3(t, x) { const u = t - x.t0; return scene(x, t, { bubbles: false, lusca: (c) => { c.S.mid += bubbles3(c); return {}; }, net: { at: [21, 0], up: 16 }, bucket: { at: [137, -24], up: 22, fish: 3 }, boy: (c) => { CUR = c; return boy3(u); }, papa: (c) => { CUR = c; return papaNet(u); } }); }

// ============================================================ shot 4
// F-PAPANET: Papa k 224 facing us (yaw 30). Near (right) fist on a lifted edge of the net at his knee, far (left) hand hanging at his other knee: no arm before the boy, no anchor line in the picture.
// Pull 6.60-6.85, then everything stops mid-pull; head up 6.87-7.00, eyes to the water 7.00 (3 f later), then the head turns after them in 8 f (7.03-7.30).
const PULL4 = (t) => 62 * clamp((t - 6.6) / 0.25);   // px the fist and the mesh have come up: stops dead, never goes back
const fist4 = (c) => { const a = c.bp([45, 0, -4]); return [a.x - 60 - 0.58 * a.k, a.y - 0.48 * a.k - PULL4(c.t)]; };
const papa4 = L(P.papa, (u) => { const c = CUR, a = c.bp([45, 0, -4]), t = c.t, ax = a.x - 60, k = a.k, up = sm((t - 6.87) / 0.13), eyes = sm((t - 7.0) / 0.07), turn = sm((t - 7.03) / 0.27);
  let st = stiffSit(Ap, u, { k, yaw: 30, seat: [ax, a.y], floor: c.floor(45), shake: 0, expr: t < 7.0 ? "calm" : "fear", look: lerp(-0.3, -0.9, eyes) }); st.pose.pitch = lerp(14, 6, up);
  st.pose.head = { ...st.pose.head, yaw: -52 * turn, nod: lerp(14, -3, up) }; if (t >= 7.0) st.pose.expr = { ...st.pose.expr, amount: 0.8 * eyes };
  const f = fist4(c);
  const sR = shOf(Ap, st, "R"), sL = shOf(Ap, st, "L");
  st = arm(Ap, st, "R", f, { el: [sR[0] - 0.9 * k, sR[1] + 0.75 * k], ez: -0.5, z: 0.7, pose: "hold" });
  st = arm(Ap, st, "L", [ax + 0.5 * k, a.y + 0.32 * k], { el: [sL[0] + 1.2 * k, sL[1] + 1.1 * k], ez: 0.1, z: 0.35 });
  return { ...st, seat: "mid" }; }, 3, 0.12);
// the net he hauls: a sheet of diamond mesh from his fist down over the boards and out to the heap on the starboard side; the lifted edge follows the fist and stops with it
function haul4(c) {
  const f = fist4(c), up = PULL4(c.t), NU = 16, NV = 7, bez = (a, b, d, e, u) => [0, 1].map((m) => (1 - u) ** 3 * a[m] + 3 * u * (1 - u) ** 2 * b[m] + 3 * u * u * (1 - u) * d[m] + u ** 3 * e[m]);
  const top = (u) => bez(f, [f[0] + 90, f[1] + 330], [700, 1760 - 0.3 * up], [1130, 1600], u), bot = (u) => bez([f[0] - 210, 1800 - 0.5 * up], [f[0], 1985], [760, 2010], [1130, 1930], u);
  const G = Array.from({ length: NU + 1 }, (_, i) => Array.from({ length: NV + 1 }, (_, j) => { const u = i / NU, v = j / NV, a = top(u), b = bot(u), w = 13 * Math.sin(i * 0.9 + j * 1.3) * Math.sin(Math.PI * v); return [lerp(a[0], b[0], v) + w, lerp(a[1], b[1], v) + 0.5 * w + 26 * Math.sin(Math.PI * v) * Math.sin(u * 7)]; }));
  const D = (A) => "M" + A.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L"); let d = "";
  for (const fam of [1, -1]) for (let s = -NV; s <= NU; s++) { const A = []; for (let i = 0; i <= NU; i++) { const j = fam > 0 ? i - s : NV - (i - s); if (j >= 0 && j <= NV) A.push(G[i][j]); } if (A.length > 1) d += D(A); }
  const per = [...G.map((q) => q[0]), ...G.map((q) => q[NV]).reverse()], edge = D(G.map((q) => q[0])) + D(G[0]);
  let s = `<path d="${D(per)}Z" fill="${mix(M.net, INK, 0.7)}" opacity=".3"/><path d="${d}" fill="none" stroke="${mix(M.net, INK, 0.62)}" stroke-width="8" stroke-linejoin="round" opacity=".75"/><path d="${d}" fill="none" stroke="${mix(M.net, E.glint, 0.12)}" stroke-width="3.6" stroke-linejoin="round"/><path d="${edge}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="${edge}" fill="none" stroke="${mix(M.net, E.glint, 0.12)}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const i of [4, 7, 10, 13]) { const q = G[i][0]; s += `<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="25" ry="18" fill="${M.cork}" stroke="${INK}" stroke-width="4" transform="rotate(${((hash(i) - 0.5) * 30).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)})"/>`; }
  return s;
}
const boy4 = L(P.boy, (u) => { const c = CUR, a = c.bp([95, 38, -4]); return { ...stiffSit(Ab, u, { k: a.k, yaw: 35, seat: [a.x, a.y], floor: c.floor(95, 38), shake: 0, hands: "lap", expr: "wonder", look: 0.2 }), seat: "bow" }; }, 7, 0.15);
function shot4(t, x) { const u = t - x.t0; return scene(x, t, { bubbles: false, net: { at: [21, 0], up: 0 }, lusca: (c) => ({ front: haul4(c) + fistOf(c, "papa", "R") }), boy: (c) => { CUR = c; return boy4(u); }, papa: (c) => { CUR = c; return papa4(u); } }); }

// ============================================================ shot 5
// The hull drops and tilts; the bodies go 4 f late (LAG): seat points and trunk lean read the pose of 4 frames ago. The boy slides first (7.85), Papa grabs the rail (right hand, 7.87-8.00) and with his left the rope (7.75-7.95).
const LAG = 4 / 30, keyed5 = (x, prop, t) => { const a = x.TIM.sets.boat.keys.filter((q) => q[1][prop] != null); let i = 0; while (i + 1 < a.length && a[i + 1][0] <= t) i++; const n = a[i + 1]; return !n || n[1].cut ? a[i][1][prop] : lerp(a[i][1][prop], n[1][prop], sm((t - a[i][0]) / (n[0] - a[i][0]))); };
function lagged(c) {   // the board's pose() 4 f ago
  const x = c.x, t = c.t - LAG, TP = 2 * Math.PI, bob = keyed5(x, "bob", t), pose = { x: x.pose.x, y: x.pose.y, yaw: 0, h: keyed5(x, "h", t) + breath(t).level, pitch: keyed5(x, "pitch", t) + 1.1 * Math.sin(TP * t / 3.4) * bob, roll: keyed5(x, "roll", t) + 1.6 * Math.sin(TP * t / 2.9 + 1) * bob };
  return { tilt: pose.pitch, bp: (p) => { const q = c.cam.project(boatPoint(p, pose)), n = c.bp(p), w = 0.6; return { x: lerp(n.x, q.x, w), y: lerp(n.y, q.y, w), k: n.k }; } };   // the seat point: 60 % of the lag (all of it left them hanging over the hull)
}
const papa5 = L(P.papa, (u) => { const c = CUR, t = c.t, B = c.x.fr === "B", G = lagged(c), a = G.bp([45, 0, -4]), k = a.k;
  let st = stiffSit(Ap, u, { k, yaw: 40, seat: B ? [-150, 1310] : [a.x, a.y], floor: c.floor(45), shake: 0, expr: t < 8.6 ? "scream" : "fear", look: 0.4 }); st.pose.pitch = B ? -14 : 0.6 * G.tilt - 12 * sm((t - 7.8) / 0.2);
  if (t >= 8.6) expr(st, { state: "fear" }); else expr(st, { state: "talk", talk: c.x.talk("L03", t) });
  const sR = shOf(Ap, st, "R"), sL = shOf(Ap, st, "L"), mixP = (p, q, w) => [lerp(p[0], q[0], w), lerp(p[1], q[1], w)];
  if (B) { const f = [80 + 80 * sm((t - 9.2) / 0.3), 1050]; st = arm(Ap, st, "R", [sR[0] - 0.4 * k, sR[1] + 1.6 * k], { ez: -1 }); st = arm(Ap, st, "L", f, { el: [f[0] - 1.1 * k, f[1] - 0.9 * k], ez: -0.4, z: 0.3, pose: "hold" }); return { ...st, seat: "mid" }; }
  const g0 = c.gun(18), g1 = c.gun(66), low = [g1.x, g1.y - 0.02 * k], rope = [sL[0] + (0.75 + 0.75 * sm((t - 8.0) / 0.6)) * k, sL[1] + 0.35 * k], w = sm((t - 7.75) / 0.2);
  st = arm(Ap, st, "R", mixP([g0.x + 0.3 * k, g0.y + 0.9 * k], [g0.x, g0.y - 0.02 * k], sm((t - 7.87) / 0.13)), { el: [sR[0] - 0.9 * k, sR[1] + 0.5 * k], ez: -0.6, z: 0.6, pose: "hold" });
  st = arm(Ap, st, "L", mixP(low, rope, w), { el: [sL[0] - 0.8 * k, sL[1] + 0.9 * k], ez: -0.6, z: 0.5, pose: "hold" });
  return { ...st, seat: "mid" }; }, 3, 0.1);
const boy5 = L(P.boy, (u) => { const c = CUR, t = c.t, B = c.x.fr === "B", G = B ? c : lagged(c), X = t < 8.7 ? 95 + 35 * sm((t - 7.85) / 0.8) : 130 + 20 * sm((t - 8.7) / 0.5), a = G.bp([X, 10, B ? 6 + 14 * sm((t - 8.7) / 0.4) : -2 + 9 * sm((t - 7.85) / 0.3)]), k = a.k;
  let st = stiffSit(Ab, u, { k, yaw: 35, seat: [a.x, a.y], floor: c.floor(X, 10), shake: 0, hands: "lap", expr: "fear", look: t > 9 ? -0.7 : -0.5 }); st.pose.pitch = B ? 8 : 0.6 * G.tilt - 24 * sm((t - 7.85) / 0.2);
  const sR = shOf(Ab, st, "R"), sL = shOf(Ab, st, "L"), out = B ? 1 : sm((t - 7.7) / 0.22), hR = [sR[0] - lerp(0.15, 0.95, out) * k, sR[1] + lerp(0.55, B ? 0.02 : 0.12, out) * k], hL = [sL[0] + lerp(0.2, 0.92, out) * k, sL[1] + lerp(0.6, -0.8, out) * k];
  st = arm(Ab, st, "R", hR, { el: [sR[0] - 0.4 * k, sR[1] + 1.0 * k], ez: -0.8, z: 0.4, pose: "hold" });   // the rope arm: pulled toward Papa, below the chin
  st = arm(Ab, st, "L", hL, { el: [sL[0] + 0.8 * k, sL[1] + 0.05 * k], ez: 1.4, z: 0.9, pose: t < 7.74 ? "open" : "hold" });   // the free arm: up at 45 deg, elbow bent, forearm foreshortened, open hand against the water
  return { ...st, seat: "bow" }; }, 7, 0.1);
const anchorTaut = (c, x, t) => { const sh = t >= 7.75 ? 4 * Math.sin(60 * t) : 0; return `<g transform="translate(${sh.toFixed(1)} ${(0.5 * sh).toFixed(1)})">${anchorLine(c.cam, x.pose, t, { mode: t >= 7.75 ? "taut" : "slack" })}</g>`; };
function shot5(t, x) { const u = t - x.t0;
  return scene(x, t, { lean: 0, shake: t < 8.15 ? 8 * clamp((t - 7.75) / 0.05) : 8 * (1 - sm((t - 8.15) / 0.2)), net: { at: [21, 0], up: 0 }, bucket: { at: [137, -24], tip: 20, slide: 6, up: 0, fish: 3 }, rope: { mode: "between", over: false, sag: 40 * (1 - sm((t - 7.75) / 0.15)) }, lusca: (c) => ({ over: (t >= 7.9 ? fistOf(c, "papa", "L") : "") + (t >= 7.74 ? openHand(c, "boy", "L", 0, 1.12) : ""), front: anchorTaut(c, x, t) + (x.fr === "A" && t >= 7.95 ? fistOf(c, "papa", "R") : "") }), boy: (c) => { CUR = c; return boy5(u); }, papa: (c) => { CUR = c; return papa5(u); } }); }

// ============================================================ shot 6
// F-CHOP, a hand insert (px from the spec): the anchor line cleat (772, 1198) -> (1010, 1900) 34 px thick, shaking 5 px; Papa's right fist with the knife from the top right (rest (800, 840)); his left fist with the wrist loop from the top left (330, 800);
// the rope between his loop and the boy's right hand (215, 1330) rising from behind the near gunwale. The people are the stock at k 330 drawn here (scene() gets no people), clipped to the arms: nothing else of them is in the picture.
// 9.55 the rope snaps tight (both fists jerk 26 px toward each other's pull, then a 2 px tremble); chops 9.95, 10.40, 10.85 (fist up 170 px in 6 f, down in 3 f); chop 3 parts the line; the boy's fingers close on the rope at 10.2.
const KROT = 66, K6 = 430, CUT = [9.95, 10.40, 10.85], ANCH = [[772, 1198], [1010, 1900]], strikeFist = [890, 1037];
const jerk = (t) => (t < 9.55 ? 0 : 26 * Math.exp(-(t - 9.55) / 0.12) * Math.cos(26 * (t - 9.55)));   // snaps toward the pull, rings out
const trem = (t, ph) => (t < 9.7 ? 0 : 1.4 * Math.sin(38 * t + ph));
const RAISE = 110, chopY = (t) => { let y = 0; for (const c of CUT) { const d = t - c; y += d < -0.2 ? 0 : d < 0 ? -RAISE * sm((d + 0.2) / 0.2) : d < 0.1 ? -RAISE + (RAISE + 210) * sm(d / 0.1) : d < 0.4 ? 210 * (1 - sm((d - 0.1) / 0.3)) * 1 : 0; } return y; };   // 0 at rest: up 170 in 6 f, down 210 to the rope in 3 f, back
const papa6 = L(P.papa, (u) => { const c = CUR, t = c.t, rs = Apl.rest(u), j = jerk(t), cy = chopY(t);   // standing: the legs hang below the frame's middle, far from both fists (only the arms are drawn)
  let st = { ...rs, at: { x: 560, y: 2330, k: K6, yaw: 160 }, Y: 160 }; st.pose = { ...st.pose, pitch: (st.pose.pitch ?? 0) + 12 };
  const down = cy > 0 ? sm(cy / 210) : 0, rf = [800 + (strikeFist[0] - 800) * down - 20 * Math.max(0, -cy / RAISE), 840 + 210 * down + Math.min(0, cy)];
  st = arm(Apl, st, "L", [330 - 0.25 * j + trem(t, 0), 800 + j], { el: [-60, 300], ez: 0, z: 0, pose: "hold" });
  st = arm(Apl, st, "R", rf, { el: [470, 320], ez: 0, z: 0, pose: "hold" });
  return { ...st, seat: "mid" }; }, 3, 0.4);
const armClip = (person, st, side, tip, hw) => { const a = limbsOf(person, st.pose, st.at)["arm" + side], d = [tip[0] - a.wrist[0], tip[1] - a.wrist[1]], l = Math.hypot(...d) || 1, e = [tip[0] + d[0] / l * 0.05 * st.at.k, tip[1] + d[1] / l * 0.05 * st.at.k], pts = [a.shoulder, a.elbow, a.wrist, e], Pl = [], Pr = [];
  pts.forEach((q, i) => { const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(3, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], m = Math.hypot(dx, dy) || 1, w = hw * st.at.k * [1, 1, 0.78, 0.8][i]; Pl.push([q[0] - dy / m * w, q[1] + dx / m * w]); Pr.push([q[0] + dy / m * w, q[1] - dx / m * w]); });
  return Pl.concat(Pr.reverse()).map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" "); };
function shot6(t, x) {
  const u = t - x.t0;
  return scene(x, t, { rope: false, boy: null, papa: null, boat: { lantern: false, pole: false }, lusca: (c) => {
    CUR = c;
    const sP = papa6(u), pose = { ...sP.pose, wet: 0 }, at = sP.at, pp = { person: P.papa, pose, at }, pid = LU.uid("p6"), j = jerk(t);
    const kn = holdProp(P.papa, pose, at, "R", { ...knife(16), rot0: KROT }), aL = limbsOf(P.papa, pose, at).armL, dL = [aL.wrist[0] - aL.elbow[0], aL.wrist[1] - aL.elbow[1]], lL = Math.hypot(...dL), grL = [0, 1].map((m) => aL.wrist[m] + dL[m] / lL * 0.37 * Apl.P.hand * K6);
    const clipP = (sd, tip, hw) => { const cid = LU.uid("k6"); return `<clipPath id="${cid}"><polygon points="${armClip(P.papa, pp, sd, tip, hw)}"/></clipPath><g clip-path="url(#${cid})"><use href="#${pid}"/></g>`; };
    const arms = `<defs><g id="${pid}">${drawLayered(P.papa, pose, at)}</g></defs>`, fist = (S) => fists(P.papa, { pose, at }, [S]);
    const wl = wristLoop(P.papa, pose, at, "L", {}), loop = wl.front.slice(0, wl.front.indexOf("/>", wl.front.indexOf("<ellipse")) + 2);   // the two turns and the knot, without the hanging tail: no loose end
    // their rope: knot -> through his fist -> straight out of the frame at the lower left (the boy hangs on it); slack for 2 frames, then tight
    const out = [-70 + trem(t, 1), 1560 - 0.4 * j], line = ropeSvg([wl.start, grL], "taut", t, { k: K6 }) + (t < 9.55 ? ropeSvg([grL, out], "slack", t, { k: K6, sag: 70 }) : ropeSvg([grL, out], "taut", t, { k: K6 }));
    // the anchor line: taut, shaking 5 px, notch after chop 1, half through after chop 2, parts at chop 3 (lower end whips down in 4 f, the short end springs up)
    const sh = 5 * Math.sin(47 * t), hit = [790, 1255], cut = CUT[2] + 0.1, w = 34 / 0.075;
    let anch;
    if (t < cut) {
      anch = `<g transform="translate(${(0.6 * sh).toFixed(1)} ${(0.4 * sh).toFixed(1)})">${ropeSvg(ANCH, "taut", t, { k: w, w: 34 })}</g>`;
      const n1 = t >= CUT[0] + 0.1 ? 1 : 0, n2 = t >= CUT[1] + 0.1 ? 1 : 0;
      if (n1) anch += `<path d="M${hit[0] - 26},${hit[1] - 6}l30,12" stroke="#1a0f16" stroke-width="${n2 ? 12 : 6}" stroke-linecap="round"/>`;
      if (n2) anch += `<path d="M${hit[0] - 22},${hit[1] - 12}l26,5M${hit[0] - 20},${hit[1] + 2}l24,6" stroke="${LU.E.ropeD}" stroke-width="3" stroke-linecap="round"/>`;
    } else {
      const d = Math.min(1, (t - cut) / (4 / 30)), r = t - cut;
      const lower = [[hit[0] + 8, hit[1] + 10], [hit[0] + 70 + 200 * d, hit[1] + 300 + 900 * d], [1010 + 260 * d, 1900 + 1500 * d]];
      const up = 90 * Math.exp(-r / 0.25) * Math.sin(18 * r + 1), stub = [[ANCH[0][0], ANCH[0][1]], [ANCH[0][0] + 0.45 * (hit[0] - ANCH[0][0]) + up * 0.4, ANCH[0][1] + 0.45 * (hit[1] - ANCH[0][1]) - 60 * Math.exp(-r / 0.3)], [hit[0] - 6 + up, hit[1] - 20 - 90 * Math.exp(-r / 0.3)]];
      anch = (d < 1 ? ropeSvg(lower, "cutEnd", t, { k: w, w: 34, seed: 9 }) : "") + ropeSvg(stub, "cutEnd", t, { k: w, w: 34, seed: 5 });
    }
    return { mid: "", front: anch + arms + wl.back + clipP("L", grL, 0.2) + loop + line + fist("L") + clipP("R", [kn.x, kn.y], 0.2) + kn.svg + fist("R") };
  } });
}
export const shots = [{ shot: 3, draw: shot3 }, { shot: 4, draw: shot4 }, { shot: 5, draw: shot5 }, { shot: 6, draw: shot6 }];

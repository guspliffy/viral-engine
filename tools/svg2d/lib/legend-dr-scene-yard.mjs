// The Deacon of Dark River: SCENES of the churchyard and the farmhouse step (composer SB, 22 Dec 2026): shots 11, 12, 13A-C, 14, 15A-B, 16B, 18B, 21A-C, 22, 24.
// ============================== USAGE ==============================
//   import { draw } from "./legend-dr-scene-yard.mjs";   draw(shot, t, x) -> inner svg (set + people + props + light), x = the board's kit { framing, talk(id, t), cues, ... }.
//   The board has called DR.resetIds() and DR.mood(x.mood). Everything is a pure function of t. One function per view; the times typed in it are SHOT-SPEC's.
//   Proof: node storyboards/series/legend/dark-river/proof/scene-yard.mjs sheet | key | strip
// ===================================================================
import * as DR from "./legend-dr-look.mjs";
import * as DP from "./legend-dr-plan.mjs";
import * as PR from "./legend-dr-props.mjs";
import * as DH from "./folklore/cast/dr-hands.mjs";
import { yard, footprint } from "./legend-dr-yard.mjs";
import { gudrunBody } from "./folklore/cast/dr-gudrun.mjs";
import { sisterBody } from "./folklore/cast/dr-sister.mjs";
import { gudrunHead, sisterHead, blinkAt } from "./folklore/cast/dr-heads.mjs";
import { redCoat } from "./folklore/cast/dr-coat.mjs";
import { deaconHead, deaconBody, fist, handSnow, holeHand } from "./folklore/cast/deacon.mjs";
import { faxi, STAND } from "./folklore/cast/faxi.mjs";
import { runWater, drips, puddle } from "./folklore/cast/dr-water.mjs";
const { M, E, hash, lerp, clamp, n } = DR, { VIEWS: V, key, ease, push } = DP, TAU = Math.PI * 2, F = 1 / 30;
const U = (t, a, b) => clamp((t - a) / (b - a));                                          // linear 0..1
const go = (t, a, b, o = 0.06) => { const u = U(t, a, b); return ease(u) + o * Math.sin(Math.PI * clamp((u - 0.55) / 0.45)); };   // ease in-out + one small overshoot
const hit = (t, a, up = 0.12, down = 0.5) => (t < a ? 0 : t < a + up ? ease((t - a) / up) : 1 - ease((t - a - up) / down));       // a tug: fast up, slow back
const yank = (t, a, b, c) => ease(U(t, a, a + 0.12)) * (1 - ease(U(t, b, c)));                                              // a pull that holds: up in 4 frames, stays to b, slack again at c
const cam = (z, p, s, dx = 0, dy = 0) => `<g transform="${push(z, p, dx, dy)}">${s}</g>`;
const mv = (f, t, K) => f.map((_, i) => key(t, K.map(([a, v]) => [a, v[i]])));
const blob = (x, y, w, h, sd, N = 12) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, r = 1 + (hash(sd + i * 3.1) - 0.5) * 0.3; return [x + Math.cos(a) * w * r, y + Math.sin(a) * h * r]; });
// contact shadow: two hand-cut flat pools, the far one longer (away from the moon: dir +1 = to the right)
const pool = (x, y, w, h, sd = 1, dir = 1, a = 1) => `<g opacity="${n(a)}"><path d="${DH.path(blob(x + dir * w * 0.3, y + h * 0.15, w * 0.78, h, sd))}" fill="${M.snowD}" opacity=".45"/><path d="${DH.path(blob(x, y, w * 0.52, h * 0.62, sd + 7))}" fill="${M.snowD}" opacity=".85"/></g>`;
// clods of snow thrown up: age s, from (x, y), dir = -1 to the left
const kick = (x, y, age0, m, sd, o = {}) => { if (age0 < 0 || age0 > 0.9) return ""; let s = ""; for (let i = 0; i < m; i++) { const age = age0 + 0.05 - 0.17 * hash(sd + i * 11); if (age < 0) continue; const vx = (hash(sd + i * 3) - 0.5 + (o.dir ?? 0) * 0.6) * (o.v ?? 620), vy = -(260 + 420 * hash(sd + i * 5)) * (o.up ?? 1), r = (o.r ?? 13) * (0.5 + hash(sd + i * 7)) * (1 - age * 0.6), px = x + vx * age + (hash(sd + i) - 0.5) * (o.w ?? 120), py = y + vy * age + 1300 * age * age;
  s += `<path d="${DH.path(blob(px, py, r * 1.3, r, sd + i, 7))}" fill="${o.earth && i % 3 === 0 ? M.earthL : i % 2 ? M.snowL : M.snow}" stroke="${E.ink}" stroke-width="2.6"/>`; } return `<g opacity="${n(clamp((0.9 - age0) * 4))}">${s}</g>`; };
// breath of the living: starts beside the mouth, thin, never over the face (dir = where it drifts)
const breathe = (m, k, t, dir = 1) => `<g opacity=".5">${PR.breath(m[0] + dir * k * 0.42, m[1] + k * 0.05, k * 0.36, t, dir)}</g>`;
// ---- people: body state sf(t), head state hf(t); the head's past follows both, so the plaits lag
function person(who, pose, sf, hf, t) {
  const g = who === "g", s = sf(t), o = hf(t), seed = g ? 3 : 5, b = (g ? gudrunBody : sisterBody)(pose, { t, seed, ...s }), h0 = b.at.headAt;
  const sg = (o.yaw ?? h0.yaw) < 0 ? -1 : 1, past = (q) => { const p = sf(q), r = hf(q); return { x: h0.x + p.x - s.x, y: h0.y + p.y - s.y, roll: (h0.roll ?? 0) + (r.dRoll ?? 0) + ((p.lean ?? 0) - (s.lean ?? 0)), yaw: sg * Math.max(1, sg * (r.yaw ?? h0.yaw)) }; };
  const { dRoll = 0, ...ho } = o, h = (g ? gudrunHead : sisterHead)({ expr: g ? "listen" : "stare", wind: 0, blink: blinkAt(t, seed), ...h0, bodyYaw: undefined, t, seed, past, ...ho, roll: (h0.roll ?? 0) + dRoll });
  return { b, h, svg: h.back + b.back + b.front + h.front + b.hands };
}
const him = (pose, s, h) => { const b = deaconBody(pose, s), H = deaconHead({ seed: 7, t: s.t, bodyYaw: h.yaw, ...(b.at.headAt ?? { x: s.x, y: s.y, k: s.k }), ...h }); return { b, h: H, back: H.back + b.back, front: b.front + H.front + b.hands }; };

// ================= 11 PORCH: the groom shows her the bed for two =================
function s11(t, x) {
  const a = V.PORCH.at, Y = yard("PORCH", t, {}), land = go(t, 30.38, 30.72, 0), up = 30 * (1 - land), dip = 12 * hit(t, 30.68, 0.1, 0.35);
  const hold = [mv([0, 0], t, [[30.4, [662, 838]], [30.8, [668, 868]], [31.5, [672, 858]], [32.8, [664, 852]]])][0], lean = key(t, [[30.5, 0], [31.55, 1], [31.95, 7], [32.8, 8]]);
  const show = mv([0, 0], t, [[30.5, [340, 1000]], [30.75, [345, 1000]], [31.15, [520, 1000]], [31.35, [505, 1012]], [32.8, [512, 1016]]]);
  const d = him("lift", { ...a.d, y: a.d.y + key(t, [[30.5, -8], [31.15, 10], [32.8, 14]]), t, lean: key(t, [[30.5, 0], [31.2, 12], [32.8, 14]]), take: hold, show }, { yaw: key(t, [[30.5, 40], [32.8, 34]]), roll: key(t, [[30.5, 4], [31.3, 8], [32.8, 10]]), pitch: 8, expr: "tender", look: mv([0, 0], t, [[31.0, [0.8, 0.2]], [31.15, [-0.1, 0.7]], [31.7, [-0.1, 0.7]], [31.85, [0.8, 0.15]]]), talk: x.talk("L11", t) });
  const g = person("g", "lifted", (q) => ({ x: a.g.x + key(q, [[31.6, 0], [32.0, 14], [32.8, 18]]), y: a.g.y - up + dip, k: a.g.k, lean, hem: 4.55, sway: 1.2 * Math.sin((q - 30.5) * 5) * Math.exp(-(q - 30.5) * 1.6), sh: key(q, [[31.6, 0.1], [32, 0.6]]), armR: { grip: [hold[0] + 8, hold[1] - 2] } }),
    (q) => ({ yaw: key(q, [[31.6, -34], [31.95, -28], [32.8, -30]]), pitch: key(q, [[31.6, -4], [31.95, 22]]), look: mv([0, 0], q, [[31.42, [-0.8, -0.2]], [31.6, [-0.85, 1]]]), expr: { from: "listen", to: "fear", u: U(q, 31.68, 32.05) }, blink: q > 31.3 && q < 31.7 ? 0 : blinkAt(q, 3) }), t);
  const fx = 262, fy = 842, fk = 46, horse = faxi("standing", { x: fx, y: fy - STAND.ground * fk, k: fk, t, rein: null });
  return cam(1 + 0.035 * ease(x.u), [540, 1180], Y.back + pool(fx + 40, fy, 120, 12, 4) + horse.svg + pool(a.d.x - 40, a.d.feet, 150, 26, 2) + pool(a.g.x - 20, a.g.feet, 130 - up, 24, 3, 1, 1 - up / 60) + d.back + d.front + g.svg + kick(a.g.x - 20, a.g.feet, t - 30.68, 12, 40, { up: 0.5, r: 9 }) + breathe(g.h.at.mouth, a.g.k, t - 30.3, 1) + Y.front + Y.over);
}

// ================= 12 PULL: the red band between them, the rope =================
function s12(t, x) {
  const a = V.PULL.at, TG = (q) => Math.max(yank(q, 32.95, 33.22, 33.5), yank(q, 33.86, 34.04, 34.26), yank(q, 34.46, 36, 37)), tug = TG(t), slack = 1 - ease(U(tug, 0, 0.7)),   // three yanks: 33.0, 33.9, 34.5; between them the cloth hangs in a fold
     grab = go(t, 34.6, 34.8), hold = U(t, 34.55, 34.66), tear = 0.5 * key(t, [[33.0, 0], [33.25, 0.25], [33.9, 0.3], [34.15, 0.6], [34.55, 0.65], [35.2, 1]]);
  const Y = yard("PULL", t, { swing: 0.12 * Math.sin(t * 3) * (1 - hold) - 0.25 * grab - key(t, [[33.3, 0], [33.58, 1.9], [33.86, 1.7], [34.02, -0.5], [34.24, 1.7], [34.46, 1.6], [34.6, 0]]), ropeGrab: 0.85 * grab, gripY: 806 }), r = Y.at.ropeAt, gx = (q) => a.g.x - 30 * TG(q - 0.04) + key(q, [[33.3, 0], [33.6, 2], [33.9, 0], [34.22, 8], [34.46, 6], [34.64, 72], [35.3, 68]]);
  const f = [a.fists.x + 22 - 56 * tug, a.fists.y + 14 - 10 * tug], lp = 0.1 + 0.95 * tug;
  const d = him("pull", { ...a.d, x: a.d.x + 32 - 24 * tug, t, fists: f, lean: lp }, { yaw: 68, roll: -4 - 5 * tug, expr: tug > 0.4 ? "happy" : "tender", look: [0.7, 0.05], talk: 0 });
  // her free hand: reaches, misses, reaches, misses, has it
  const wa = key(t, [[32.8, -62], [33.1, -70], [33.32, -70], [33.6, -52], [33.88, -50], [34.03, -72], [34.2, -52], [34.46, -48], [34.55, -60], [34.64, -86]]) * Math.PI / 180, wr = mv([0, 0], t, [[32.8, [900, 1030]], [32.96, [900, 1030]], [33.1, [876, 1086]], [33.32, [878, 1080]], [33.6, [900, 956]], [33.88, [906, 950]], [34.03, [872, 1080]], [34.2, [908, 944]], [34.46, [914, 936]], [34.55, [892, 990]], [34.64, [r.x - 4, r.y + 62]], [35.3, [r.x - 4, r.y + 62]]]);   // wrist and hand angle typed, so the hand never dives behind the plait
  const g = person("g", "pull", (q) => ({ x: gx(q), y: a.g.y + 10 * tug, k: a.g.k, lean: key(q, [[32.8, 4], [32.96, 4], [33.12, -3], [33.6, 4], [33.88, 4], [34.03, -4], [34.2, 5], [34.46, 6], [34.55, 1], [34.66, 10]]), tear, fists: f, sway: Math.sin(q * 3.3) * 0.6, armR: { hide: true }, armL: { wrist: wr, ang: wa * 180 / Math.PI, bendMax: 100, pose: "reach", to: "hold", u: hold, bend: 1, l: [0.6, 0.56] } }),
    (q) => ({ yaw: key(q, [[32.8, -52], [33.12, -48], [33.4, 60], [33.88, 40], [34.05, 62]]), look: mv([0, 0], q, [[32.8, [-0.9, 0.3]], [33.1, [-0.9, 0.3]], [33.26, [0.9, -0.4]]]), blink: (q > 33.4 && q < 33.98) || q > 34.15 ? 0 : blinkAt(q, 3), dRoll: 0, expr: q > 34.66 ? { from: "strain", to: "startle", u: 0.35 * U(q, 34.66, 34.9) } : "strain" }), t);
  const c = redCoat("band", { a: f, b: g.b.at.coatB, k: a.g.k, tear, pull: tug, slack, t });
  return cam(1 + 0.045 * ease(x.u), [380, 1000], Y.back + d.back + c.back + g.svg.replace(g.b.hands, "") + c.front + g.b.hands + d.front + runWater([[[f[0] - 90, f[1] + 90], [f[0] - 100, f[1] + 230]], [[a.d.x + 40, a.d.y + 160], [a.d.x + 56, a.d.y + 420]]], { t, k: a.d.k }) + breathe(g.h.at.mouth, a.g.k, t * 1.7, 1) + Y.front + Y.over);
}

// ================= 13A BELL =================
const BP = 1.25, bellT = (t) => t - 35.45 + BP * 0.25 + BP * 2, shake = (t, T) => T.reduce((s, q) => (t < q || t > q + 0.4 ? s : s + 5 * Math.exp(-(t - q) * 9) * Math.sin((t - q) * 75)), 0);
function s13a(t, x) {
  const tt = bellT(t), sw = Math.sin(tt / BP * TAU) * key(t, [[35.3, 0.8], [35.45, 1]]), Y = yard("BELL", tt, { swing: sw }), c = Y.at.clapper, y = key(t, [[35.3, 1660], [35.5, 1780], [35.62, 1786], [36.08, 1500], [36.4, 1590]]), len = 1990 - c.y, q = clamp((y - c.y) / len), rx = c.x + Math.sin(-sw * 12 * Math.PI / 180) * len * q ** 1.6 * 0.55, k = 330;
  const L = DH.limb([rx + 150, y + 620], [rx, y], { k, sleeve: "wool", skin: "g", pose: "hold", by: "grip", bend: 1, side: 1, turn: -14, owner: "gudrun.L", edge: "bottom", fore: 0.7 });
  const dy = shake(t, [35.45, 36.075]);
  return cam(1.03 + 0.03 * ease(U(t, 35.3, 36.4)), [560, 900], Y.back + L.svg + Y.front + Y.over, dy * 0.4, dy);
}

// ================= 13B DRAG: two strokes of the bell tear him down =================
const LH = [[0, 0.74, 2.1], [0.2, 0.82, 2.19], [0.4, 1.01, 2.59], [0.6, 1.29, 3.29], [0.8, 1.62, 4.06], [1, 1.75, 4.44]];   // fallBack's own left hand (hh): where the hand that let go of the rope lands
function s13b(t, x) {
  const a = V.DRAG.at, P = (q) => { const m = 1 - (1 - U(q, 36.25, 37.25)) ** 2.4, w = ease(U(q, 37.5, 38.25)); return [lerp(lerp(560, 390, m), 325, w), lerp(lerp(905, 1010, m), 1440, w)]; };
  const p1 = 1 - (1 - U(t, 36.3, 37.25)) ** 2.4, p2 = ease(U(t, 37.5, 38.25)), Y = yard("DRAG", bellT(t), { swing: Math.sin(bellT(t) / BP * TAU) }), [hx, hy] = P(t), k = a.d.k, lag = P(t - 4 * F), torn = t >= 36.6, tear = key(t, [[36.36, 0.55], [36.58, 1]]);
  const u = U(t, 36.56, 37.36), gx = (q) => 770 + 6 * Math.sin((q - 36.4) * 20) * (q < 36.56 ? 1 : 0), f = [lag[0] + 1.02 * k, lag[1] + 0.6 * k - 34 * p2];
  const d = him("dragged", { x: hx, y: hy, k, t, u: 0.25 + 0.6 * p1, fists: f }, { yaw: key(t, [[36.4, 70], [38.2, 62]]), roll: key(t, [[36.4, 2], [36.7, 14], [37.4, 8], [37.7, 18]]), expr: "puzzled", look: [0.9, -0.15 - 0.3 * p2] });
  const lh = [key(u, LH.map((q) => [q[0], q[1]])), key(u, LH.map((q) => [q[0], q[2]]))], fly = ease(U(t, 36.5, 36.95)), gy = a.g.y + 30, gk = 146, hand = [gx(t) + gk * lerp(1.15, lh[0], fly), gy + gk * lerp(0.1, lh[1], fly)];
  const g = person("g", "fallBack", (q) => ({ x: gx(q), y: gy, k: gk, u, armL: { wrist: hand, pose: "reach", to: "flat", u: fly }, ...(torn ? {} : { armR: { wrist: [f[0] + 40, f[1] - 14] } }) }), (q) => ({ yaw: -62, look: [-0.9, 0.35 * ease(U(q, 37, 38))], dRoll: -6 * U(q, 37.5, 37.8), expr: { from: "strain", to: "fear", u: U(q, 36.5, 36.75) }, blink: 0 }), t);
  // the coat: a taut band until the seam goes (36.6), then it flies after his fists
  // its hem drops on the snow (36.9), drags after him and is still coming when he is already in the pit
  const H = [key(t, [[36.58, 760], [36.9, 802], [37.12, 786], [37.5, 748], [38.0, 700], [38.3, 646]]), key(t, [[36.58, 1190], [36.7, 1270], [36.92, 1400], [37.0, 1380], [37.1, 1402], [37.6, 1406], [38.3, 1416]])], air = 1 - ease(U(t, 36.7, 36.95));
  const c = torn ? redCoat("trail", { a: f, h: H, over: [Math.max(f[0] + 60, 600), 1398], k, t, air }) : redCoat("band", { a: f, b: g.b.at.shR ?? [gx(t) - 40, gy + 150], k, tear, pull: 1, t });
  const cid = DR.uid("gc"), gr = a.grave, clip = `<clipPath id="${cid}"><path d="M-300,-100H1400V${gr.y + 40}H${gr.x + gr.w / 2 + 60}L${gr.x + gr.w / 2 - 40},${gr.y + gr.h / 2 + 44}H-300Z"/></clipPath>`;   // he is IN the pit once he is over it
  const sh = shake(t, [36.42, 37.52]), feet = gy + gk * 4.86;
  const man = `${clip}<g clip-path="url(#${cid})">${c.back}${c.front}${d.back}${d.front}${runWater([[[hx - 60, hy + 130], [hx - 130, hy + 260]], [[hx + 60, hy + 150], [hx + 50, hy + 260]]], { t, k, ground: hy + 420 })}</g>`;
  return cam(1.02 + 0.04 * ease(U(t, 36.4, 38.3)), [430, 1200], Y.back + pool(gx(t) + 70 * u, feet, lerp(110, 230, u), 24, 5) + (torn ? man + g.svg : `${d.back}${g.svg}${c.back}${c.front}${d.front}`) + kick(H[0], 1410, t - 36.92, 9, 61, { r: 9, up: 0.45, w: 150 }) + kick(hx - 230, Math.min(hy + 380, 1500), t - 36.44, 16, 11, { dir: 1, r: 15, w: 260 }) + kick(hx + 60, 1400, t - 37.62, 22, 31, { dir: 0.4, r: 17, earth: 1, w: 340 }) + kick(gx(t) + 120, feet - 20, t - 37.2, 14, 21, { r: 13, up: 0.7, w: 260 }) + Y.front + Y.over, sh * 0.5, sh);
}

// ================= 13C FIST: the white fist locked in the red cloth goes under =================
const ROAD = DH.even(DH.sample([[470, 2560], [474, 2100], [480, 1640], [500, 1330], [540, 1130], [610, 940], [706, 770], [812, 610], [930, 430], [1040, 200]], 10), 200), RL = ROAD.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - ROAD[i][0], p[1] - ROAD[i][1]), 0);
const roadAt = (s) => { const q = clamp(s / RL, 0, 0.9999) * 200, i = Math.floor(q), a = ROAD[i], b = ROAD[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p: [lerp(a[0], b[0], q - i), lerp(a[1], b[1], q - i)], m: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }; };
function s13c(t, x) {
  // two slow pulls, then under. sink = px along the road (up the snow, over the lip, down the wall); the cloth slides after the fist, its hem last
  const sink = key(t, [[38.0, -20], [38.42, 46], [38.66, 60], [39.02, 250], [39.16, 262], [39.62, 720], [39.9, 860]]), u = key(t, [[38.3, 0.02], [38.75, 0.1], [39.18, 0.4], [39.62, 1]]), Y = yard("FIST", t, { u });
  const S0 = 1310, g0 = roadAt(S0 - sink), k = 860, wr = [g0.p[0] - 16, g0.p[1] + 200], ln = 640, trem = 2.2 * Math.sin(t * 46) * U(t, 38.6, 38.9);
  const A = (s, v) => { const r = roadAt(S0 - sink + s * ln * (1 - 0.2 * v * s)), w = lerp(80, 185, ease(s ** 0.8)) * (1 + 0.05 * Math.sin(t * 5 - s * 6)), fl = 9 * Math.sin(t * 4.2 - s * 5) * s; return [r.p[0] + r.m[0] * (v * w + fl), r.p[1] + r.m[1] * (v * w + fl)]; };
  const col = (v, a = 0, b = 1, m = 12) => Array.from({ length: m + 1 }, (_, i) => A(lerp(a, b, i / m), v)), row = (s, m = 10) => Array.from({ length: m + 1 }, (_, i) => A(s, lerp(-1, 1, i / m))), deep = DH.mixc(M.coatD, E.ink, 0.55), w = 9;
  const fold = (v0, v1, s0, wd, c, o) => `<path d="${DH.path(DH.tubePts(DH.sample(Array.from({ length: 6 }, (_, i) => A(lerp(s0, 0.86, i / 5), lerp(v0, v1, i / 5))), 5), (q) => 4 + wd * q))}" fill="${c}" opacity="${o}"/>`;
  const cloth = DH.form([...col(-1), ...row(1).slice(1, -1), ...col(1).reverse()], M.coat, { k: 300, w, shade: M.coatD, sh: [0.02, -0.07], inside: fold(-0.3, -0.62, 0.02, 26, M.coatD, 0.85) + fold(0.35, 0.5, 0.05, 24, M.coatD, 0.85) + fold(0, -0.1, 0.12, 15, M.coatL, 0.75) + fold(-0.7, -0.9, 0.1, 8, M.coatL, 0.7) + DH.line(col(-0.36, 0.02, 0.8), w * 0.7, { col: deep }) + DH.line(col(0.3, 0.02, 0.86), w * 0.7, { col: deep }) + DH.line(col(0.68, 0.1, 0.7), w * 0.6, { col: deep }) + `<path d="${DH.path([...row(0.72), ...row(0.9).reverse()])}" fill="${M.coatD}" opacity=".5"/>` + DH.zig(row(0.81), 8, 15, 12, M.coatPat) + DH.dots(row(0.71), 11, 13, M.coatPat) }) + DH.fur(row(1.01), 44, { k: 300, seed: 23, n: 15, flecks: 14, w });
  // a gathered knot of cloth stands out of the fist on the thumb side and under the little finger
  const G = [wr[0] + trem, wr[1] - 200], knot = DH.uni([[[G[0] - 128, G[1] + 26], [G[0] - 150, G[1] - 42], [G[0] - 92, G[1] - 104], [G[0] - 10, G[1] - 126], [G[0] + 84, G[1] - 110], [G[0] + 138, G[1] - 40], [G[0] + 118, G[1] + 40], [G[0], G[1] + 64]], [[G[0] - 100, G[1] + 10], [G[0] - 176, G[1] + 70], [G[0] - 196, G[1] + 190], [G[0] - 128, G[1] + 228], [G[0] - 74, G[1] + 120], [G[0] - 40, G[1] + 40]]], M.coat, { k: 300, w, shade: M.coatD, sh: [-0.03, -0.09], inside: DH.line([[G[0] - 100, G[1] - 60], [G[0] - 40, G[1] - 40], [G[0], G[1]]], w * 0.7, { col: deep }) + DH.line([[G[0] + 80, G[1] - 84], [G[0] + 40, G[1] - 40], [G[0] + 10, G[1]]], w * 0.7, { col: deep }) + DH.line([[G[0] - 170, G[1] + 180], [G[0] - 130, G[1] + 100], [G[0] - 70, G[1] + 30]], w * 0.7, { col: deep }) });
  const arm = DH.arm([wr[0] - 120, wr[1] + 1300], [wr[0] + trem, wr[1] + 46], { k: k * 0.8, elbow: [wr[0] - 50, wr[1] + 620], sleeve: "black", skin: "d", bend: 1, owner: "deacon.R", edge: "bottom", holding: true, fore: 0.6 }), fs = fist({ x: wr[0] + trem, y: wr[1], k, t, ang: -88 });
  return cam(1.0, [540, 1100], Y.back + (fs.back ?? "") + cloth + knot + fs.front + arm.svg + drips([[wr[0] - 80, wr[1] + 80], [wr[0] + 90, wr[1] + 70]], { t, k: 260 }) + Y.front + kick(600, 1150, t - 39.58, 14, 91, { r: 13, up: 0.6, w: 460 }) + Y.over);
}

// ================= 14, 15A MOUND =================
function s14(t, x) {
  const a = V.MOUND.at, b15 = t >= 41.6, lift = key(t, [[40.6, 0], [40.82, 0.3], [41.0, 0.26], [41.45, 0.72], [42.4, 0.8], [43.2, 0.95]]), run = (q) => a.s.x - 34 + Math.max(0, 42.12 - q) * 2.6 * 1.34 * a.s.k + 14 * hit(q, 42.12, 0.16, 0.4) * -1;
  const lp = { x: 0, y: 0 }, pant = Math.sin(TAU * t / 1.25);
  const g = person("g", "ground", (q) => ({ x: a.g.x, y: a.g.y + 7 * Math.sin(TAU * q / 1.25 + 0.6), k: a.g.k, pant: key(q, [[39.9, 1.5], [43, 0.6]]), lean: 1.5 * Math.sin(q * 1.9) + key(q, [[41.62, 0], [42, 2]]) }),
    (q) => ({ yaw: key(q, [[39.9, 24], [40.5, 8], [41.72, 6], [42.05, 42], [42.75, 40], [43.05, 12]]), pitch: key(q, [[39.9, 8], [40.6, -6], [41.6, 0]]), look: mv([0, 0], q, [[39.9, [0.5, -0.2]], [40.6, [0.1, -0.5]], [41.64, [0.1, -0.3]], [41.76, [0.95, 0]], [42.62, [0.8, 0]], [42.76, [-0.95, 0.25]]]), expr: q < 41.62 ? { from: "breathless", to: "laugh", u: 0.62 * ease(U(q, 40.15, 40.75)) } : { from: "breathless", to: "listen", u: U(q, 41.7, 42) } }), t);
  let s = "", lampSt = { level: 0 }, lamp = "";
  if (b15) { const z = person("s", "runLamp", (q) => ({ x: run(q), y: a.s.y, k: a.s.k, flip: true, phase: 3 + Math.min(0, (q - 42.12) * 2.6), stop: U(q, 42.05, 42.52), boots: 1, sway: Math.sin(q * 9) * Math.exp(-Math.max(0, q - 42.1) * 3), wind: 0.7 * (1 - U(q, 42.1, 42.6)) }), (q) => ({ yaw: key(q, [[42.1, -50], [42.35, -58]]), look: mv([0, 0], q, [[41.95, [-0.4, 0.2]], [42.08, [-1, 0.15]]]), expr: { from: "call", to: "stare", u: U(q, 42.0, 42.3) }, talk: x.talk("L14", q) }), t), L = z.b.at.lamp;
    const lm = PR.lamp(L.x, L.y, 86, { t, swing: 0.8 * Math.sin((t - 42.1) * 9) * Math.exp(-Math.max(0, t - 42.05) * 2.4) }); lampSt = { x: L.x, y: L.y + 330, level: 0.9 }; s = pool(run(t) + 10, a.s.y + 4.55 * a.s.k, 150, 26, 8) + z.h.back + z.b.back + lm + z.b.front + z.h.front + z.b.hands; }
  const Y = yard("MOUND", t, { lift, hand: 0, lamp: lampSt }), z = b15 ? 1.07 : 1 + 0.07 * ease(U(t, 39.9, 41.6)), m = g.h.at.mouth;
  return cam(z, b15 ? [250, 1090] : [250, 1090], Y.back + kick(a.mound.x + 40, a.mound.y - 50, t - 40.62, 12, 51, { r: 9, up: 0.6, w: 260 }) + kick(a.mound.x - 40, a.mound.y - 50, t - 41.15, 12, 57, { r: 10, up: 0.6, w: 260, earth: 1 }) + pool(a.g.x, a.g.y + 3.2 * a.g.k, 420, 40, 6) + g.svg + breathe(m, a.g.k * 1.25, t * 2.4, 1) + breathe(m, a.g.k, t * 2.4 + 1.6, -1) + s + Y.front + Y.over);
}

// ================= 15B TWO: her face breaks; between their heads the white hand =================
function s15b(t, x) {
  const a = V.TWO.at, up = key(t, [[43.6, 0.04], [44.0, 0.3], [44.5, 0.6], [44.8, 0.62], [45.45, 0.76]]), h = a.hand, Lg = 0.8;
  const g = person("g", "kneelSide", (q) => ({ ...a.g, x: a.g.x - 26, armR: { bend: 1, l: [0.66, 0.62] }, armL: { bend: -1, l: [0.66, 0.62] }, lean: key(q, [[44.6, 0], [45.3, -3]]), sh: key(q, [[44.65, 0.1], [45.1, 0.7], [45.5, 0.4]]) }), (q) => ({ yaw: key(q, [[43.2, 30], [44.7, 30], [45.2, 16]]), pitch: key(q, [[44.75, 0], [45.3, 14]]), look: mv([0, 0], q, [[43.2, [0.8, 0.1]], [44.72, [0.8, 0.15]], [45.0, [0.1, 0.8]]]), expr: { from: "listen", to: "broken", u: ease(U(q, 44.68, 45.2)) }, blink: q > 44.6 ? hit(q, 44.86, 0.08, 0.16) : blinkAt(q, 3) }), t);
  const s = person("s", "standLamp", (q) => ({ ...a.s, x: a.s.x + 54, flip: true, boots: 1, lean: 1.5 * Math.sin(q * 1.3) }), (q) => ({ yaw: -34, look: [-0.85, -0.25], dRoll: key(q, [[43.4, 0], [44.4, -4], [45.3, -6]]), pitch: key(q, [[44.6, 0], [45.2, 8]]), expr: "sad", talk: x.talk("L14", q) }), t), L = s.b.at.lamp;
  const Y = yard("TWO", t, { lift: 0.75 + 0.25 * U(t, 43.2, 43.7), hand: U(t, 43.35, 43.9), lamp: { x: L.x, y: L.y + 160, level: Lg } }), hx = h.x + 22, hy = h.y + 92;
  const hand = `<path d="${DH.path(blob(hx + 4, hy - 8, 104, 50, 9))}" fill="${M.earthD}" stroke="${E.ink}" stroke-width="4"/>` + handSnow({ x: hx, y: hy, k: 236, u: up, t }) + kick(hx, hy - 10, t - 43.62, 9, 71, { r: 7, up: 0.45, w: 60, v: 260 }) + kick(hx + 20, hy, t - 45.3, 8, 77, { r: 6, up: 0.3, w: 80, v: 240 });
  return cam(1 + 0.035 * ease(U(t, 43.2, 45.6)), [560, 1010], Y.back + hand + pool(a.g.x, a.g.y + 1450, 420, 50, 3) + g.svg + s.h.back + s.b.back + s.b.front + s.h.front + PR.lamp(L.x, L.y, 150, { t, level: 1 }) + s.b.hands + "" + Y.front + Y.over);
}

// ================= 16B STAND, 18B MUTE: through the gap in the door =================
function s16b(t, x) {
  const a = V.STAND.at.d, Y = yard("STAND", t, {}), tilt = key(t, [[47.2, 9], [48.88, 10], [49.35, 21], [49.6, 20.5]]), d = him("stand", { ...a, t }, { yaw: key(t, [[48.8, -6], [49.2, 0]]), roll: tilt, state: "buried", expr: "still", look: mv([0, 0], t, [[48.7, [-0.3, 0.1]], [48.82, [0, 0]]]) });
  return cam(1.0, [540, 960], Y.back + pool(a.x, a.y + 6.4 * a.k, 190, 26, 4) + d.back + d.front + runWater([[[a.x - 70, a.y + 230], [a.x - 84, a.y + 520], [a.x - 90, a.y + 760]], [[a.x + 60, a.y + 200], [a.x + 74, a.y + 640]]], { t, k: a.k, ground: a.y + 6.3 * a.k }) + Y.front + Y.over);
}
function s18b(t, x) {
  const a = V.MUTE.at.d, Y = yard("MUTE", t, {}), T = x.cues?.muteTry ?? [55, 55.7, 56.3], w = [0.5, 0.75, 1], mute = T.reduce((m, q, i) => Math.max(m, w[i] * (t < q ? 0 : t < q + 0.14 ? ease((t - q) / 0.14) : 1 - ease((t - q - (0.3 + 0.05 * i)) / 0.2))), 0);
  const near = 0.02 * mute, k = a.k * (1 + near), d = him("mute", { ...a, k, y: a.y + 10 * mute, t }, { x: a.x, y: a.y + 10 * mute, k, yaw: 4 * Math.sin(t * 1.1), roll: key(t, [[54.9, 9], [55.5, 6], [56.2, 11], [56.8, 14]]), pitch: -4 * mute, state: "buried", expr: "mute", mute, look: [0, 0.05] });
  return cam(1.0 + 0.03 * ease(U(t, 54.9, 56.8)), [540, 1000], Y.back + d.back + d.front + Y.front + Y.over);
}

// ================= 21A: nobody, only her coat =================
function s21a(t, x) {
  const a = V.STEP.at, Y = yard("STEP", t, { side: "in", wind: key(t, [[69.6, -0.9], [70.6, -0.12]]) }), br = hit(t, 70.35, 0.5, 0.8), op = ease(U(t, 69.5, 69.95)), c = redCoat("lying", { x: a.coat.x, y: a.coat.y + 32 - 4, w: a.coat.w, t, sink: 0.11 * (1 - br) });
  // the plank door swings away to the right edge in the first 10 frames
  const dx = lerp(640, 1000, op), door = op < 1 ? DH.form([[dx, lerp(-60, 60, op), 1], [1160, -80, 1], [1160, 1990, 1], [dx, lerp(1900, 1700, op), 1]], M.wood, { k: 300, w: 9, shade: M.woodD, inside: [0.25, 0.5, 0.75].map((v) => DH.line([[lerp(dx, 1160, v), -60], [lerp(dx, 1160, v) + 3, 900], [lerp(dx, 1160, v), 1980]], 7, {})).join("") }) : "";
  return cam(1 + 0.06 * ease(U(t, 70.6, 71.8)), [a.coat.x, a.coat.y], Y.back + pool(a.coat.x + 10, a.coat.y + 116, 400, 24, 5) + c.back + c.front + runWater([[[a.coat.x - 200, a.coat.y + 100], [a.coat.x - 210, a.coat.y + 190]], [[a.coat.x + 180, a.coat.y + 104], [a.coat.x + 184, a.coat.y + 200]]], { t, k: 210, ground: a.step.y + 74 }) + Y.front + door + Y.over);
}

// ================= 21B: she lifts it and holds it to her face =================
function s21b(t, x) {
  const a = V.STEP.at, Y = yard("STEP", t, { side: "out" }), sink = ease(U(t, 71.88, 72.24)), up = go(t, 72.22, 73.05), cw = 620, base = 1640, flat = 0.27, top = base - 1.56 * cw / 3.4 * lerp(0.95, flat, sink);   // the coat lies on the step IN FRONT of her skirt
  const by = (q) => key(q, [[71.8, 30], [72.2, 96], [72.9, 0]]), gy = a.g.y + by(t), la = [lerp(424, 492, clamp(up * 2)), lerp(top + 26, gy + 146, up)], ra = [lerp(694, 628, clamp(up * 2)), lerp(top + 24, gy + 144, up)];
  const g = person("g", "crouchLift", (q) => ({ x: a.g.x, y: a.g.y + by(q), k: a.g.k, lean: 0, armR: { grip: la, l: [lerp(0.92, 0.6, up), lerp(0.84, 0.56, up)] }, armL: { grip: ra, l: [lerp(0.92, 0.6, up), lerp(0.84, 0.56, up)] } }), (q) => ({ yaw: key(q, [[71.8, 9], [72.9, 4]]), pitch: key(q, [[71.8, 20], [72.3, 22], [72.9, 13]]), dRoll: key(q, [[72.6, 0], [73.1, 9]]), look: [0, 0.9], expr: { from: "torn", to: "closedSad", u: U(q, 72.75, 73.0) }, blink: q > 72.8 ? 0 : blinkAt(q, 3) }), t);
  const lie = 1 - ease(U(t, 72.2, 72.5)), grow = ease(U(t, 72.18, 72.55)), low = lie > 0.02 ? redCoat("lying", { x: a.coat.x + 16, y: base - 0.78 * cw / 3.4, w: cw * lerp(0.4, 1, lie), t, sink: 0.05 + 0.95 * sink }) : null, c = grow > 0 ? redCoat("lift", { a: la, b: ra, k: a.g.k, u: 0.62 * U(t, 72.3, 73.0), t, sway: 2 * Math.sin((t - 72.9) * 6) * Math.exp(-Math.max(0, t - 72.9) * 3) }) : null;
  const hem = la[1] + 520, wv = U(t, 71.95, 72.9), wet = t > 71.95 ? puddle({ x: a.coat.x, y: base + 14, w: 760 * ease(wv), h: 60 * ease(wv), u: wv, t, k: 200 }) + runWater([[[300, base - 30], [286, base + 64]], [[470, base - 10], [474, base + 76]], [[700, base - 10], [712, base + 74]], [[812, base - 30], [826, base + 60]]], { t, k: 210, w: 1.5 * (1 - 0.5 * U(t, 72.6, 73.4)) }) : "";
  return cam(1 + 0.04 * ease(U(t, 71.8, 73.4)), [560, 1000], Y.back + pool(a.g.x, base + 40, 420, 28, 5) + g.h.back + g.b.back + g.b.front + g.h.front + wet + (low ? low.back + low.front : "") + (c ? `<g transform="translate(0,${n(la[1] * (1 - lerp(0.12, 1, grow)))}) scale(1,${n(lerp(0.12, 1, grow))})">${c.back}${c.front}</g>` : "") + g.b.hands + (up > 0.5 ? drips([[la[0] - 60, hem - 40], [530, hem], [ra[0] + 40, hem - 30]], { t, k: 200, ground: base + 30 }) : "") + Y.front + Y.over);
}

// ================= 21C, 24 WEAR =================
function s21c(t, x) {
  const a = V.WEAR.at, Y = yard("WEAR", t, { grave: 0 }), u = lerp(0.1, 1, U(t, 73.35, 74.6)), g = person("g", "slipOn", (q) => ({ ...a.g, u, lean: key(q, [[73.4, 3], [73.9, -3], [74.6, 0]]), sh: key(q, [[74.3, 0], [74.65, 0.8], [75, 0.4]]) }), (q) => ({ yaw: key(q, [[73.4, -5], [74, -7], [74.6, -13]]), dRoll: key(q, [[74.2, 0], [74.8, -9]]), pitch: key(q, [[73.4, 6], [74.7, 10]]), look: [0.6, 0.6], expr: { from: "torn", to: "closedSad", u: U(q, 73.8, 74.1) }, blink: 0 }), t);
  return cam(1 + 0.045 * ease(U(t, 73.4, 75)), [480, 1080], Y.back + g.svg + runWater([[[430, 1500], [420, 1700]], [[720, 1500], [736, 1690]]], { t, k: 220 }) + Y.front + Y.over);
}
function s24(t, x) {
  const a = V.WEAR.at, Y = yard("WEAR", t, { grave: 1 }), out = key(t, [[84.75, 0], [85.7, 1.04], [85.95, 1]]), finger = U(t, 83.85, 84.75), arm = go(t, 84.8, 85.5);
  const rest = [a.g.x + 0.78 * a.g.k, a.g.y + 2.68 * a.g.k], hi = [a.g.x + 1.0 * a.g.k, a.g.y + 0.93 * a.g.k], tip = [lerp(rest[0], hi[0], arm) + 40 * Math.sin(Math.PI * clamp(arm)), lerp(rest[1], hi[1], arm)];
  // she comes to a stop outside, the arm still out after the sister as in 23B, then it sinks (84.12); the sister, tiny, runs to the church and behind it (84.6)
  const st = 1 - ease(U(t, 83.82, 84.12)), GX = (q) => a.g.x + key(q, [[83.6, -96], [83.92, 8], [84.12, 0]]), far = [GX(t) + 1.2 * a.g.k, a.g.y + 0.88 * a.g.k], q0 = U(t, 83.6, 84.62), kq = lerp(19, 15, q0), id = DR.uid("ch");
  if (st > 0) { tip[0] = lerp(rest[0], far[0], st) + 30 * Math.sin(Math.PI * st); tip[1] = lerp(rest[1], far[1], st); }
  const run = q0 < 1 ? sisterBody("runAway", { x: lerp(772, 908, q0), y: lerp(910, 880, q0) - 4.5 * kq, k: kq, t, phase: 0.3 + (t - 83.6) * 3.4, wind: -0.3, boots: 1 }) : null, rh = run ? sisterHead({ ...run.at.headAt, yaw: 120, expr: "stare", t, seed: 5 }) : null;
  const small = run ? `<clipPath id="${id}"><rect x="600" y="600" width="282" height="500"/></clipPath><g clip-path="url(#${id})">${rh.back}${run.back}${run.front}${rh.front}${run.hands}</g>` : "";
  const g = person("g", "front", (q) => ({ ...a.g, x: GX(q), y: a.g.y + key(q, [[83.6, -12], [83.76, 8], [83.94, -3], [84.1, 0]]), sway: -1.4 * Math.exp(-Math.max(0, q - 83.6) * 4) * Math.cos((q - 83.6) * 9), tight: 0.7 + 0.1 * Math.sin(q * 3), lean: key(q, [[83.6, 5], [83.86, -1.5], [84.06, 0], [84.3, 2], [84.9, 5], [85.4, 4]]), sh: key(q, [[83.95, 0.2], [84.15, 0.9], [84.9, 0.5]]), armL: { wrist: tip, pose: "rest", to: "reach", u: Math.max(clamp(arm), st), l: [lerp(0.92, 0.45, st), lerp(0.84, 0.41, st)], bend: lerp(-1, 1, ease(U(t, 84.8, 85.36))) } }),
    (q) => ({ yaw: key(q, [[83.66, 46], [83.95, 42], [84.2, -26], [84.68, -24], [84.95, 44]]), pitch: key(q, [[84.05, 0], [84.25, 18], [84.68, 17], [84.95, -10]]), look: mv([0, 0], q, [[83.92, [0.95, -0.15]], [84.03, [-0.9, 0.9]], [84.56, [-0.9, 0.9]], [84.68, [0.95, -0.6]]]), expr: q < 84.6 ? { from: "fear", to: "horror", u: 0.8 * U(q, 84.02, 84.2) } : { from: "horror", to: "understand", u: U(q, 84.6, 84.85) }, talk: x.talk("L26", q), blink: 0 }), t), at = g.b.at;
  const hand = holeHand({ hole: at.hole, rim: at.rim, rimAng: at.rimAng, k: a.g.k * 1.05, finger, out, waist: [a.g.x - 10, a.g.y + 1.9 * a.g.k], t });
  return cam(1.15 + 0.045 * ease(x.u), [470, 1050], Y.back + small + g.svg + hand + drips([[at.hole.x - 30, at.hole.y + 60]], { t, k: 240 }) + breathe(g.h.at.mouth, a.g.k, t * 1.6, 1) + Y.front + Y.over);
}

// ================= 22 PRINTS: three steps away, turn, back, and they stop at the coat =================
// an open loop: up on the left (from the step), round, down on the right; the last two feet stand side by side, toes under the hem. [x, y, deg (0 = toes up), left foot]
const TRAIL = [[372, 1560, 6, 1], [452, 1385, 8, 0], [376, 1190, 4, 1], [470, 1010, 14, 0], [452, 830, 40, 1], [610, 760, 96, 0], [742, 850, 150, 1], [690, 1010, 176, 0], [800, 1150, 184, 1], [708, 1335, 180, 0], [812, 1350, 180, 1]];
function s22(t, x) {
  const a = V.PRINTS.at, N = TRAIL.length - 1, w = key(t, [[74.6, 0.2], [75.0, 1.2], [76.3, 5.4], [77.6, N]]), i = Math.min(N - 1, Math.floor(w)), p = [0, 1].map((j) => lerp(TRAIL[i][j], TRAIL[i + 1][j], w - i) + (j ? 40 * U(t, 77, 77.6) : 0));
  const L = [lerp(170, 372, U(p[0], 400, 780)), p[1] - 40 + 60 * U(t, 77, 77.6)], Y = yard("PRINTS", t, { prints: 0, lamp: 0 }), close = go(t, 78.34, 78.7, 0.12), hem = redCoat("hem", { x: a.hem.x + 6, y: a.hem.y + 6 - 12 * close, w: a.hem.w * lerp(1.04, 0.84, close), t });
  // her arm holds the lamp out from the left edge; the pool of light runs ahead of the lamp to the print she looks at
  const S = [L[0] - 420, L[1] + 330], arm = DH.limb(S, L, { k: 330, sleeve: "gown", skin: "s", pose: "hold", by: "grip", bend: 1, side: 1, owner: "sister.R", edge: "left", holding: true }), z = 1 + 0.24 * ease(U(t, 76.7, 77.8));
  const night = `<rect x="-200" y="-200" width="1500" height="2400" fill="#5a62a8" style="mix-blend-mode:multiply" opacity=".72"/>`, feet = TRAIL.map(([X, Q, A, l], j) => { return footprint(X, Q, A, !!l, 1.06, j * 7 + 1, 1); }).join("");
  return cam(z, [800, 1500], Y.back + night + PR.lampLight(p[0], p[1], 560, 1, t) + PR.lampLight(p[0], p[1], 330, 1, t) + feet + `<path d="${DH.path([[528, 1570], [500, 1640], [470, 1760], [452, 2020], [980, 2020], [960, 1560]])}" fill="${M.snowD}"/>` + hem.front + arm.under + PR.lamp(L[0], L[1], 150, { t, swing: 0.35 * Math.sin(t * 4) * (1 - U(t, 77.3, 78)) }) + arm.svg + Y.front + Y.over);
}

export function draw(shot, t, x) {
  const f = x.framing;
  switch (shot) {
    case 11: return s11(t, x); case 12: return s12(t, x);
    case 13: return f === "A" ? s13a(t, x) : f === "B" ? s13b(t, x) : s13c(t, x);
    case 14: return s14(t, x); case 15: return f === "A" ? s14(t, x) : s15b(t, x);
    case 16: return s16b(t, x); case 18: return s18b(t, x);
    case 21: return f === "A" ? s21a(t, x) : f === "B" ? s21b(t, x) : s21c(t, x);
    case 22: return s22(t, x); case 24: return s24(t, x);
  }
  throw new Error(`scene-yard: shot ${shot} is not mine`);
}

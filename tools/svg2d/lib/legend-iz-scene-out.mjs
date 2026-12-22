// Izanami: SCENE OUT (shots 20-23, 25, 28-34): the hunt, the grapes, the daylight, the rock, the valley, his room. SC (Opus 5.6), 22 Dec 2026.
//   export SHOTS, draw(shot, t, x) -> svg for storyboards/series/legend/izanami/board.mjs. One function per view; the motion is typed from SHOT-SPEC as keyed states on x.cues / x.word / x.t0.
//   Pure functions of board time. All numbers are screen px of legend-iz-plan.mjs (tuned here where two people have to meet).
import * as IZ from "./legend-iz-look.mjs";
import * as IP from "./legend-iz-plan.mjs";
import * as IL from "./legend-iz-light.mjs";
import * as IU from "./legend-iz-under.mjs";
import * as IM from "./legend-iz-mouth.mjs";
import * as IV from "./legend-iz-valley.mjs";
import * as IH from "./legend-iz-home.mjs";
import * as HA from "./folklore/cast/iz-hands.mjs";
import * as HE from "./folklore/cast/iz-held.mjs";
import { him } from "./folklore/cast/iz-him.mjs";
import { hag } from "./folklore/cast/iz-hag.mjs";
import { crowd } from "./folklore/cast/iz-hag-crowd.mjs";
import { izanami } from "./folklore/cast/iz-izanami.mjs";
import { snake, eight, snakePath } from "./folklore/cast/iz-snake.mjs";
const { E, M, lerp, clamp, hash } = IZ, r1 = (v) => Math.round(v * 10) / 10, D = Math.PI / 180;
export const SHOTS = [20, 21, 22, 23, 25, 28, 29, 30, 31, 32, 33, 34];

// ---------------------------------------------------------------- time
const ss = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const out = (a, b, t) => 1 - (1 - lin(a, b, t)) ** 3;                                   // hits hard, settles
const back = (a, b, t, s = 1.4) => { const u = lin(a, b, t) - 1; return 1 + (s + 1) * u ** 3 + s * u ** 2; };   // one small overshoot
const puls = (a, b, t) => Math.sin(Math.PI * lin(a, b, t));
const mixv = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
const kf = (t, K, e = ss) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixv(K[i - 1][1], K[i][1], (K[i][2] ?? e)(K[i - 1][0], K[i][0], t)); return K[K.length - 1][1]; };
const wob = (t, f, s = 0) => Math.sin(t * f + s) * 0.62 + Math.sin(t * f * 1.73 + s * 2.1) * 0.38;
// ---------------------------------------------------------------- marks
const camG = (c, s) => `<g transform="${IP.cam(c)}">${s}</g>`;
const soft = (x, y, rx, ry, col, a, mode = "screen") => { if (a <= 0.01) return ""; const id = IZ.uid("so"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r1(a * 10) / 10}"/><stop offset=".45" stop-color="${col}" stop-opacity="${Math.round(a * 42) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="url(#${id})" style="mix-blend-mode:${mode}"/>`; };
const op = (a, s) => (a <= 0.01 || !s ? "" : a >= 0.995 ? s : `<g opacity="${Math.round(a * 100) / 100}">${s}</g>`);
const clipTo = (d, s, rects = "") => { const id = IZ.uid("sc"); return `<clipPath id="${id}"><path d="${d}"/>${rects}</clipPath><g clip-path="url(#${id})">${s}</g>`; };
const petal = (x, y, s, rot, a = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(s)})" opacity="${a}"><path d="M0,-11C8,-9 11,0 8,8C5,12 2,9 0,7C-2,9 -5,12 -8,8C-11,0 -8,-9 0,-11Z" fill="${M.blossom}" stroke="${IZ.mix(M.blossomD, E.ink, 0.5)}" stroke-width="2"/><path d="M0,5V-6" stroke="${M.blossomD}" stroke-width="1.8" stroke-linecap="round"/></g>`;
const dropAt = (x, y, s) => `<path d="M${r1(x)},${r1(y - s * 1.5)}C${r1(x + s * 0.3)},${r1(y - s * 0.6)} ${r1(x + s * 0.75)},${r1(y - s * 0.1)} ${r1(x + s * 0.7)},${r1(y + s * 0.3)}C${r1(x + s * 0.6)},${r1(y + s)} ${r1(x - s * 0.6)},${r1(y + s)} ${r1(x - s * 0.7)},${r1(y + s * 0.3)}C${r1(x - s * 0.75)},${r1(y - s * 0.1)} ${r1(x - s * 0.3)},${r1(y - s * 0.6)} ${r1(x)},${r1(y - s * 1.5)}Z" fill="${E.tear}" stroke="${E.ink}" stroke-width="${r1(Math.max(2, s * 0.22))}"/>`;
// two pinpoint eyes in the dark, far off: k = px per hh of the head they belong to
function pinEyes(x, y, k, a = 1, o = {}) {
  if (a <= 0.02) return ""; const open = clamp(a * 1.4), sq = o.sq ?? 1; let s = "";
  for (const q of [-1, 1]) { const ex = x + q * 0.13 * k, ey = y + (q > 0 ? -0.015 : 0.01) * k, r = 0.034 * k; s += soft(ex, ey, r * 4.6, r * 3.6, E.hagGlow, 0.62 * a) + `<path d="M${r1(ex - q * r * 1.9)},${r1(ey + r * 0.7 * sq)}Q${r1(ex - q * r * 0.7)},${r1(ey - r * 1.2 * open * sq)} ${r1(ex + q * r * 1.9)},${r1(ey - r * 1.1 * open * sq)}Q${r1(ex + q * r * 0.8)},${r1(ey + r * 1.2 * open * sq)} ${r1(ex - q * r * 1.9)},${r1(ey + r * 0.7 * sq)}Z" fill="${E.hagEye}"/><circle cx="${r1(ex + (o.lx ?? -0.3) * r)}" cy="${r1(ey)}" r="${r1(r * 0.3)}" fill="${E.ink}"/>`; }
  return op(clamp(a * 1.6), s);
}
// a breath in the cold dark: three soft puffs that travel from a to b and thin out
function breathMist(a, b, u, s, col, al = 0.5) { if (u <= 0 || u >= 1) return ""; let r = ""; for (let i = 0; i < 4; i++) { const v = clamp(u * 1.35 - i * 0.11); if (v <= 0) continue; const e = 1 - (1 - v) ** 2, x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e) - 26 * Math.sin(v * 3 + i); r += soft(x, y, s * (0.5 + 1.0 * v), s * (0.32 + 0.6 * v), col, al * (1 - v) * Math.min(1, v * 5)); } return r; }
const DAY = { kind: "day" }, BLUE = { kind: "blue" }, flameL = (from, a = 1) => ({ kind: "flame", from, a });

// ================================================================ 20 HUNT: he runs at us, they pour behind him
function HUNT(t, x) {
  const c = x.cues, dead = lin(c.flameDies, c.flameDies + 0.24, t), run = t - x.t0, ph = t * 30 / 18, cs = Math.cos(ph * 2 * Math.PI), w = ss(x.t0, x.t1, t), U = IU.under("HUNT", t, {});
  const K = lerp(275, 420, w * 0.6 + 0.4 * lin(x.t0, x.t1, t)), hx = 540 + 24 * Math.sin(ph * 2 * Math.PI) + 26 * wob(t, 1.7), hy = lerp(900, 985, w);
  const L = dead < 1 ? flameL([hx - 60, hy + 200], 1 - dead) : BLUE;
  const h = him("runFront", { headAt: [hx, hy], k: K, t, armR: { ang: lerp(90, -72, ss(0, 1, (1 - cs) / 2)) }, armL: { ang: lerp(-90, 72, ss(0, 1, (1 + cs) / 2)) }, light: L, eyes: "blind", vine: true, comb: { teeth: 8 }, flip: false, head: { yaw: 6 + kf(t, [[54.3, 0], [54.62, 34], [54.95, 34], [55.2, 0]]), pitch: -2 + 7 * Math.sin(ph * 4 * Math.PI), roll: 7 * Math.sin(ph * 2 * Math.PI), expr: { from: "scared", to: { name: "recoil", op: 1.0 + 0.22 * Math.sin(ph * 4 * Math.PI), sm: -0.04, bi: 0.07, by: 0.02, fur: 0.7, lid: 1.36, pp: 1.05 }, u: ss(53.75, 54.1, t) }, blink: 0, sway: 15 * Math.sin(ph * 4 * Math.PI - 1.2) } });
  const p = crowd("pour", { t: t * 1.12, light: BLUE, vanish: [540, 760], speed: 1.12, count: 8, seed: 3, u0: 0.06 });
  // the stub burns out in his fist, then it falls
  const g = h.at.gripR, fl = lin(53.98, 54.5, t), T0 = [g[0] + 30 * fl, g[1] - 10 + 900 * fl * fl]; let stub = "";
  if (fl < 1) { const to = HE.tooth({ x: T0[0], y: T0[1], size: 74, len: 0.42, glow: 1 - 0.8 * dead, ang: 260 * fl }); stub = to.svg + (dead < 1 ? HE.toothFlame({ x: to.at.tip[0], y: to.at.tip[1], size: 72, t, dying: dead, breath: 0.7 }).svg : ""); }
  const smoke = breathMist([g[0], g[1] - 40], [g[0] + 60, g[1] - 240], lin(53.8, 54.6, t), 60, M.rockLit, 0.5);
  const P = IL.pool({ x: g[0], y: g[1], r: 620, t, a: 1 - dead, dying: 0.6 }), B = IL.blue({ faces: [[hx, hy, K * 0.72]], t, a: dead });
  return camG({ z: lerp(1, 1.05, w), at: [540, 900], d: [10 * Math.sin(ph * 2 * Math.PI + 0.5), 16 * Math.abs(Math.sin(ph * 2 * Math.PI)) - 8], roll: 1.1 * Math.sin(ph * 2 * Math.PI) },
    U.back + B.back + P.floor + U.mid + p.back + p.front + h.back + h.front + stub + h.hands + smoke + U.front + B.screen + P.dark + P.screen);
}

// ================================================================ 21 SLOPE: up to the crack of daylight; a hand in his hair; the vine rips off
function SLOPE(t, x) {
  const c = x.cues, T0 = x.t0, U = IU.under("SLOPE", t, {}), slip = ss(56.52, 56.78, t), hands = slip, caught = back(c.hairGrab, c.hairGrab + 0.26, t, 1.1) * (1 - ss(c.vineTear, c.vineTear + 0.16, t)), torn = t >= c.vineTear, fr = lin(c.hairGrab, c.vineTear, t);
  const pos = kf(t, [[T0, [385, 1965, 226]], [56.5, [455, 1835, 204], lin], [56.78, [462, 1822, 200]], [c.hairGrab, [512, 1716, 184], lin], [c.hairGrab + 0.2, [498, 1748, 186], out], [c.vineTear, [506, 1738, 185]], [x.t1, [556, 1655, 174], out]]);
  const rt = t < c.hairGrab ? t * 1.1 : c.hairGrab * 1.1 + Math.min(t - c.hairGrab, c.vineTear - c.hairGrab) * 0.32 + Math.max(0, t - c.vineTear) * 1.1, cs = Math.cos(rt * 30 / 18 * 2 * Math.PI), fa = (v) => lerp(lerp(-90, 74, ss(0, 1, v)), 78, hands), strug = 11 * wob(t, 10.5) * lin(c.hairGrab + 0.1, c.hairGrab + 0.3, t) * (torn ? 0 : 1);
  // on his legs until he slips; then on all fours: the body lies along the steps, hands flat on the higher ones, knees and toes on the lower ones, hand after hand up toward the light
  const onAll = t >= 56.6, cp = (t - 56.6) * 2 * Math.PI * 2.1, go = (t < c.hairGrab ? 1 : torn ? 1 : 0.12), hg = clamp(caught, 0, 1.1), ap = (q) => { const v = Math.sin(cp + q), l = Math.max(0, Math.cos(cp + q)); return [0.30 * v * go, -0.34 * l * go]; };
  const cr0 = kf(t, [[56.6, [500, 1640, 196]], [56.76, [560, 1640, 194], out], [c.hairGrab, [640, 1530, 180], lin], [c.hairGrab + 0.16, [606, 1568, 182], out], [c.vineTear, [612, 1560, 181]], [x.t1, [700, 1450, 170], out]]), ck = cr0[2], tilt = kf(t, [[56.6, -58], [56.78, -28, out], [c.hairGrab, -32], [c.hairGrab + 0.16, -37, out], [c.vineTear, -35], [c.vineTear + 0.16, -30, out]]);
  const cx = cr0[0] + strug, cy = cr0[1] - 7 * Math.abs(Math.sin(cp)) * go, rot = (p) => { const X = p[0] - cx, Y = p[1] - cy, A = tilt * D; return [cx + X * Math.cos(A) - Y * Math.sin(A), cy + X * Math.sin(A) + Y * Math.cos(A)]; };
  let h; if (!onAll) h = him("runUp", { x: pos[0] + strug, y: pos[1], k: pos[2], t: rt, armR: { hand: "fist", toPose: "push", u: hands, ang: fa(Math.max(0, cs)) }, armL: { hand: "fist", toPose: "push", u: hands, ang: -fa(Math.max(0, -cs)) }, light: BLUE, eyes: "blind", vine: true, comb: { teeth: 8 }, hands, caught: 0, head: { blink: 0 } });
  else {
    const [r, l] = [ap(0), ap(Math.PI)], q = him("fall", { x: cx, y: cy, k: ck, t, u: kf(t, [[56.6, 0.2], [56.76, 0.42, out], [57.0, 0.38]]) - 0.05 * hg, lean: -7 * hg, light: BLUE, eyes: "blind", vine: !torn, comb: { teeth: 8 }, flip: false, armR: { to: [cx + (1.22 + r[0] + 0.05 * hg) * ck, cy + (-0.06 + r[1] - 0.12 * hg) * ck], hand: "brace", ang: -tilt * 0.8 }, armL: { to: [cx + (1.62 + l[0]) * ck, cy + (-0.10 + l[1]) * ck], hand: "brace", ang: -tilt * 0.8 },
      head: { yaw: 78, pitch: -4 - 10 * hg, roll: 14 - 62 * hg + 3 * wob(t, 17) * hg, dx: -0.16 * hg, blink: 0, sway: 10 * Math.sin(cp) * go - 16 * hg, expr: { from: "scared", to: "recoil", u: clamp(hg) } } });
    const gr = (X, Y, rx) => { const p = rot([cx + X * ck, cy + Y * ck]); return soft(p[0], p[1], rx * ck, 0.13 * ck, E.ink, 0.6, "normal"); };      // hands and knees press on the stone
    h = { back: gr(1.50 + r[0], 0.10, 0.5) + gr(1.86 + l[0], 0.06, 0.5) + gr(-0.7, 0.0, 0.62) + gr(-1.6, -0.1, 0.4) + `<g transform="rotate(${r1(tilt)} ${r1(cx)} ${r1(cy)})">` + q.back, front: q.front, hands: q.hands + "</g>", at: { crown: rot(q.at.crown), head: { x: rot([q.at.head.x, q.at.head.y])[0], y: rot([q.at.head.x, q.at.head.y])[1] } } };
  }
  const hk = onAll ? ck : pos[2], cr = h.at.crown, tgt = [1080 - (cr[0] - 0.12 * hk), cr[1] + 0.12 * hk], mir = (s) => `<g transform="matrix(-1 0 0 1 1080 0)">${s}</g>`;      // she is drawn mirrored: from OUR LEFT, behind him, so that she pulls him back
  // SHE: comes up out of the dark behind him at our left (her numbers are mirrored: x = 1080 - screen x), one arm goes up the steps
  const inU = out(56.72, 57.22, t), hx = lerp(1420, 868, inU) + 8 * wob(t, 5), hy = lerp(1720, 1500, inU) - 14 * fr, k = 350;
  const reach = ss(56.85, c.hairGrab, t), pull = torn ? out(c.vineTear, x.t1, t) : 0, hand0 = [hx - 330, hy + 30];
  const to = torn ? mixv(tgt, [690, 1240], pull) : [lerp(hand0[0], tgt[0], reach), lerp(hand0[1], tgt[1], reach) - 120 * Math.sin(Math.PI * reach)];
  const g = inU <= 0 ? null : hag("GRAB", { x: hx, y: hy, k, t, light: BLUE, head: { yaw: -58, pitch: -14 - 6 * reach, roll: 2, expr: { from: "hungry", to: "grin", u: ss(57.35, 57.7, t) }, jaw: 0.5 - 0.15 * ss(57.35, 57.7, t), look: [-0.9, -0.9] }, armR: { to, hand: "grab", close: ss(c.hairGrab - 0.06, c.hairGrab + 0.08, t), size: 0.74 } });
  const vine = torn ? HE.vine({ from: [to[0] - 100, to[1] - 14 + 20 * pull], to: [to[0] + 96, to[1] - 30], k: 260, sag: 0.1 + 0.12 * pull, t, grapes: 0, n: 8 }).svg : "";
  // another one misses his heel
  const mU = puls(55.98, 56.6, t), ft = h.at.footL ?? [pos[0], pos[1]], miss = mU > 0 ? hag("REACH", { root: [-120, 2010], k: 300, t, light: BLUE, armR: { to: [lerp(-60, ft[0] - 70, mU), lerp(1960, ft[1] - 40, mU)], hand: "grab", close: ss(56.25, 56.4, t), bend: -1 } }) : null, mS = miss ? miss.back + miss.front + miss.hands : "";
  const B = IL.blue({ faces: [[h.at.head.x, h.at.head.y, hk * 0.8], ...(g ? [[1080 - hx, hy, k * 0.6]] : [])], t }), jolt = puls(c.hairGrab, c.hairGrab + 0.3, t);
  return camG({ z: kf(t, [[T0, 1], [c.hairGrab, 1.05, lin], [c.hairGrab + 0.22, 1.1, out], [x.t1, 1.12]]), at: [560, 1000], d: [6 * Math.sin(t * 11) * (t < c.hairGrab ? 1 : 0.2), 8 * Math.abs(Math.sin(t * 10.4)) * (t < c.hairGrab ? 1 : 0) + 14 * jolt] },
    U.back + B.back + U.mid + (g ? mir(g.back) : "") + h.back + h.front + h.hands + mS + (g ? mir(g.front + vine + g.hands) : "") + U.front + B.screen);
}

// ================================================================ 22 GRAPES: she has only the vine; it swells; she bites; they all fall on her
function GRAPES(t, x) {
  const c = x.cues, U = IU.under("GRAPES", t, {}), g0 = lin(c.swell[0], c.swell[1] + 0.12, t), up = ss(59.55, c.bite - 0.02, t), bit = lin(c.bite, 60.75, t), pile = lin(c.pile, 61.05, t), hx = 560, hy = 820 + 26 * ss(c.pile, 60.8, t), k = 560;
  const fist = kf(t, [[x.t0, [610, 1330]], [58.62, [600, 1250]], [59.0, [604, 1262]], [59.55, [612, 1236]], [c.bite - 0.02, [690, 985]], [60.32, [700, 965]], [61.1, [694, 1000]]]), turn = 9 * Math.sin((t - 58.9) * 4.2) * ss(58.9, 59.1, t) * (1 - up);
  const open = kf(t, [[x.t0, 0.32], [59.6, 0.42], [c.bite - 0.08, 1.0], [c.bite + 0.06, 0.34, out]]), chew = t > c.bite + 0.06;
  const G = hag("EAT", { x: hx, y: hy, k, t, light: BLUE, head: { yaw: -10 + 5 * up, pitch: lerp(15, -8, up) + (chew ? 5 * Math.sin(t * 15) : 0), roll: kf(t, [[x.t0, -4], [58.7, -9], [59.4, 5], [c.bite, 4]]), expr: chew ? "chew" : { from: "stare", to: "hungry", u: up }, jaw: chew ? 0.36 + 0.14 * Math.sin(t * 15) : open, look: [0.3, lerp(0.95, 0.4, up)], wet: 0.5 + 0.5 * g0 }, armR: { to: fist, hand: "fist", close: 1, ang: lerp(200, 236, up) + turn, elbow: [lerp(930, 1010, up), lerp(1640, 1400, up)] } });
  const f = G.at.gripR ?? fist, vk = lerp(330, 400, up) * (1 + 0.05 * Math.sin(Math.PI * g0)), sh = g0 > 0 && g0 < 1 ? 5 * Math.sin(t * 70) : 0;
  const vine = HE.vine({ from: [f[0] - 0.46 * vk + sh, f[1] + 16 - turn * 2], to: [f[0] + 0.44 * vk + sh, f[1] - 8 + turn * 2], k: vk, sag: 0.05, t, grapes: 0, n: 9 }).svg;
  const cl = [[0, 0, 1, 14, 0], [-0.3, 0.02, 0.76, 9, 0.16], [0.28, 0, 0.72, 9, 0.24]].map(([dx, dy, s, n, d], i) => HE.grapes({ x: f[0] + dx * vk + sh, y: f[1] + dy * vk + 8, k: vk * s * 1.06, grow: clamp(g0 * 1.35 - d), n, bitten: clamp(bit * 1.1 - i * 0.18), ang: turn + (i ? (i === 1 ? 7 : -7) : 0), t: t + i }).svg);
  let juice = ""; const m = G.at.mouth; for (let i = 0; i < 11; i++) { const u = lin(c.bite + 0.01 * i, c.bite + 0.42 + 0.03 * i, t); if (u <= 0 || u >= 1) continue; const a = (-0.5 + hash(i * 3.7) * 1.3) * Math.PI, v = 210 + 260 * hash(i * 5.1), xx = m[0] + 20 + Math.cos(a) * v * u, yy = m[1] + 30 + Math.sin(a) * v * u + 520 * u * u, r = 8 + 13 * hash(i * 9.3); juice += `<ellipse cx="${r1(xx)}" cy="${r1(yy)}" rx="${r1(r * 0.8)}" ry="${r1(r * 1.15)}" fill="${M.grape}" stroke="${E.ink}" stroke-width="4"/>`; }
  if (chew) for (let i = 0; i < 3; i++) { const l = 130 * ss(c.bite + 0.05 + i * 0.09, 60.9, t) * (0.6 + 0.5 * hash(i + 2)); juice += `<path d="M${r1(m[0] - 46 + i * 40)},${r1(m[1] + 26)}q${i - 1},${r1(l * 0.5)} ${r1((i - 1) * 6)},${r1(l)}" stroke="${M.grape}" stroke-width="${11 - i * 2}" fill="none" stroke-linecap="round" opacity=".92"/>`; }
  const P = pile > 0 ? crowd("pile", { t, u: pile, x: f[0] - 60, y: f[1] + 240, light: BLUE, seed: 2 }) : { back: "", front: "" };
  // blue lightning over the backs, from behind
  let sn = ""; const su = (d) => lin(60.42 + d, 61.0 + d, t); if (t > 60.4) for (const [i, pth] of [[0, [[1150, 420], [1010, 470], [890, 440], [760, 520], [620, 480], [450, 560]]], [1, [[-60, 1010], [70, 960], [170, 1060], [300, 1010], [420, 1110], [560, 1080]]], [2, [[1150, 1240], [1030, 1190], [930, 1290], [800, 1240], [700, 1330]]]]) { const s = snake({ path: pth, len: 760, out: su(i * 0.07), w: 50, t, seed: 3 + i * 2 }); sn += s.back + s.front; }
  const B = IL.blue({ faces: [[hx, hy, k * 0.62]], t });
  return camG({ z: kf(t, [[x.t0, 1.0], [59.5, 1.05, lin], [c.bite, 1.1], [x.t1, 1.03, out]]), at: [570, 980], d: [pile > 0 ? 4 * wob(t, 40) * (1 - pile) : 0, pile > 0 ? 7 * wob(t, 47, 2) * (1 - pile) : 0] },
    U.back + B.back + U.mid + P.back + G.back + G.front + cl[1] + cl[2] + vine + cl[0] + G.hands + juice + P.front + sn + soft(560, 900, 760, 700, E.snake, 0.22 * ss(60.5, 61, t)) + U.front + B.screen);
}

// ================================================================ the mouth by day: one builder for 23, 25, 28, 29
function dayView(view, t, o, L, cam) {
  const P = IM.mouth(view, t, o), S = L(P), tr = IM.tremble(t), c = { ...cam, d: [(cam.d?.[0] ?? 0) + tr[0], (cam.d?.[1] ?? 0) + tr[1]] };
  return camG(c, P.back + P.gap.svg + (S.gap ? clipTo(P.gap.clip, S.gap) : "") + P.gap.shade + P.rock + (S.under ?? "") + (S.him ?? "") + (S.hand ? clipTo(P.gap.clip, S.hand, `<rect x="${r1(P.at("gapR")[0] - 40)}" y="-80" width="1300" height="2100"/>`) : "") + (S.over ?? "") + P.front + P.light);
}
// 23 OUT: he falls into the light; the lightnings stop at its edge
function OUT(t, x) {
  const c = x.cues, u = kf(t, [[x.t0, 0.04], [x.t0 + 0.52, 0.62, lin], [c.strike + 0.12, 0.62], [c.strike + 0.55, 1]]), q = lin(x.t0, x.t0 + 0.42, t), sl = out(x.t0 + 0.38, x.t0 + 0.85, t);
  const px = lerp(372, 520, q) + 34 * sl, py = lerp(1212, 1500, q ** 1.4) - 70 * Math.sin(Math.PI * q) * (1 - q), k = lerp(112, 196, q ** 1.15), white = 0.92 * (1 - lin(x.t0 + 0.02, x.t0 + 0.12, t)), br = Math.sin((t - 61.5) * 7.4) * ss(61.7, 61.9, t);
  return dayView("OUT", t, { birds: 0, closed: 0, avoid: [[800, 1300, 140]] }, (P) => {
    const h = him("fall", { x: px, y: py + 2.2 * br, k, u, t, flip: false, light: DAY, eyes: "see", vine: false, comb: { teeth: 8 }, lean: 1.2 * br, head: { yaw: 78, expr: u < 0.5 ? "scared" : { from: "run", to: "down", u: ss(61.9, 61.98, t) * (1 - ss(62.05, 62.2, t)) }, blink: kf(t, [[61.5, 0], [61.6, 1], [61.95, 1], [62.08, 0]]), sway: 16 * (1 - sl) } });
    // five of them shoot along the ground out of the black and rear up at the line where the day begins, heads apart like a drawn bow
    const sink = ss(62.85, 63.2, t), look = [h.at.head.x, h.at.head.y - 60], order = [2, 0, 4, 1, 3], S = { back: "", front: "" };
    order.forEach((i, n) => { const v = i / 4, d = n * 0.03, go = out(c.strike + d, c.strike + 0.2 + d, t), up = back(c.strike + 0.18 + d, c.strike + 0.52 + d, t, 1.1) * (1 - 0.16 * sink), bx = lerp(170, 590, v) + 10 * wob(t, 3, i), by = 1252 + 12 * Math.sin(v * 3.1), H = [250, 380, 300, 400, 235][i], s1 = v < 0.5 ? -1 : 1, rx = lerp(290, 470, v), hx2 = lerp(120, 640, v) + 34, up0 = (f, l) => [lerp(bx + (f - 0.4) * 34, lerp(bx, hx2, f) + l * 30 * s1, up), lerp(by + f * 26, by - H * f, up)];
      const q = snake({ path: [[lerp(rx, bx - 84 * s1, up), lerp(1090, 1218, up)], [lerp(lerp(rx, bx, 0.6), bx - 40 * s1, up), lerp(1190, 1246, up)], [bx, by], up0(0.28, 0.9), up0(0.58, -0.5), up0(0.84, 0.5), [lerp(bx + 40, hx2 + 46, up), lerp(by + 34, by - H * 1.0, up)]], out: go, w: 35 + 8 * hash(i), t, seed: 3 + i * 1.7, look, amp: 0.34 }); S.back += q.back + q.front; });
    let bird = ""; for (let i = 0; i < 4; i++) { const b = t - x.cues.birds - i * 0.06; if (b < 0) continue; const X = 560 + i * 46 + b * (330 + 40 * i), Y = 210 + 30 * hash(i) - b * 150 + 60 * b * b, f = Math.sin(t * 24 + i * 2) * 17, s = 1.15; bird += `<path d="M${r1(X - 28 * s)},${r1(Y - f)}Q${r1(X - 12)},${r1(Y - 11 - f * 0.3)} ${r1(X)},${r1(Y)}Q${r1(X + 12)},${r1(Y - 11 - f * 0.3)} ${r1(X + 28 * s)},${r1(Y - f)}" fill="none" stroke="${E.ink}" stroke-width="8" stroke-linecap="round"/>`; }
    // grass and petals he throws up when he lands
    let puff = ""; for (let i = 0; i < 9; i++) { const v = lin(x.t0 + 0.36, x.t0 + 0.95 + 0.05 * i, t); if (v <= 0 || v >= 1) continue; const a = -Math.PI * (0.15 + 0.7 * hash(i * 3)), d = 150 + 190 * hash(i * 7); puff += petal(800 + Math.cos(a) * d * v, 1480 + Math.sin(a) * d * 1.3 * v + 260 * v * v, 1.5, 300 * v + i * 40); }
    return { under: soft(380, 1200, 420, 260, E.snake, 0.4 * ss(c.strike, c.strike + 0.2, t) * (1 - 0.4 * sink)) + S.back + S.front, him: t < x.t0 + 0.4 ? clipTo(P.gap.clip, h.back + h.front + h.hands, `<rect x="-80" y="${r1(lerp(1196, 1080, ss(0.6, 1, q)))}" width="1240" height="900"/><rect x="${r1(P.at("gapR")[0] - 30)}" y="${r1(lerp(1196, 900, ss(0.3, 0.9, q)))}" width="700" height="1100"/>`) : h.back + h.front + h.hands, over: puff + bird };
  }, { z: kf(t, [[x.t0, 1.14], [61.75, 1.05, out], [x.t1, 1.12]]), at: [520, 1330], d: [0, kf(t, [[x.t0, 0], [61.5, 14, out], [61.75, 0]])] }) + (white > 0.01 ? `<rect x="-20" y="-20" width="1120" height="1960" fill="${M.dayWhite}" opacity="${white.toFixed(2)}"/>` : "");
}
// 25 ROCK: he throws himself at it and kicks the wedge out
function ROCK(t, x) {
  const c = x.cues, hit = c.kick, u = kf(t, [[66.03, 0.05], [hit - 0.10, 0.38], [hit + 0.05, 0.62, lin], [hit + 0.17, 0.62], [hit + 0.55, 1]]), k = 206, lean = kf(t, [[x.t0, -9], [x.t0 + 0.42, 2], [hit, 0], [66.95, -4], [67.7, -9]]);
  return dayView("ROCK", t, { kick: lin(hit, hit + 0.42, t), birds: 1 }, (P) => {
    // first palms and shoulder on the stone, one heave that is not enough, then he sees the wedge and kicks
    const sw = 66.06, heave = kf(t, [[x.t0, 0.35], [x.t0 + 0.16, 0.2], [x.t0 + 0.34, 1, out], [sw, 0.8]]), px = kf(t, [[x.t0, 1090], [x.t0 + 0.15, 992, out], [x.t0 + 0.34, 972], [sw, 978]]), st = ss(sw - 0.02, sw + 0.16, t);
    const h = t < sw ? him("push", { x: px, y: 1668, k, t, u: clamp(heave), flip: true, light: DAY, eyes: "see", vine: false, comb: { teeth: 8 }, armL: { to: [Math.max(746, px - 236), 1172 + 6 * heave], hand: "palm", ang: 20, side: -1 }, armR: { to: [Math.max(726, px - 256), 1020 + 8 * heave], hand: "palm", ang: 40, side: -1 }, head: { yaw: -74, pitch: 10 + 8 * heave, roll: -12 - 5 * heave, expr: "push", look: [-0.6, 0.3], sway: 10 * puls(x.t0 + 0.1, x.t0 + 0.4, t) } })
      : him("kick", { x: lerp(985, 948, st) - 26 * ss(66.9, 67.7, t), y: 1668, k, t, u, flip: true, lean: lean + 13 * (1 - st), light: DAY, eyes: "see", vine: false, comb: { teeth: 8 }, head: { yaw: -80, expr: t < 66.75 ? "push" : { from: "push", to: "longing", u: ss(66.75, 67.2, t) }, pitch: 8 * (1 - ss(66.8, 67.1, t)), sway: 10 * puls(hit, hit + 0.4, t), look: [-0.8, t < 66.7 ? 0.8 : -0.1], blink: puls(67.0, 67.22, t) } });
    let grit = ""; for (let i = 0; i < 12; i++) { const v = lin(hit, hit + 0.35 + 0.35 * hash(i), t); if (v <= 0 || v >= 1) continue; const a = -Math.PI * (0.35 + 0.65 * hash(i * 3)), d = 90 + 210 * hash(i * 5); grit += `<circle cx="${r1(690 + Math.cos(a) * d * v)}" cy="${r1(1490 + Math.sin(a) * d * v + 240 * v * v)}" r="${r1(5 + 8 * hash(i * 9))}" fill="${M.rockLit}" stroke="${E.ink}" stroke-width="3"/>`; }
    return { under: t < sw ? onRock(h) : "", him: h.back + h.front + h.hands, over: grit };
  }, { z: kf(t, [[x.t0, 1.02], [hit, 1.05], [hit + 0.12, 1.11, out], [x.t1, 1.06]]), at: [640, 1180], d: [0, 12 * puls(hit, hit + 0.16, t)] });
}
// 28A PUSH.A: his face over her open hand
function PUSHA(t, x) {
  const c = x.cues, w3 = x.word("L20", "leave"), turn = ss(c.lookDown - 0.1, c.lookDown + 0.14, t), lift = ss(w3 - 0.2, w3 + 0.3, t), tb = 0.8 + 0.2 * Math.sin(t * 9), tearU = lin(73.42, 73.78, t), wet = ss(73.78, 73.84, t), curl = ss(73.8, 74.08, t);
  const face = { yaw: lerp(-44, -34, turn), pitch: lerp(25, 31, turn), roll: kf(t, [[x.t0, -3], [73.2, -6], [74.1, -1]]), expr: { from: "down", to: "shame", u: ss(72.7, 73.25, t) }, look: kf(t, [[x.t0, [-0.75, 1]], [c.lookDown - 0.12, [-0.75, 1]], [c.lookDown + 0.04, [0.25, 1]]]), tears: kf(t, [[x.t0, 0.45], [73.42, 0.95, lin]]), blink: Math.max(puls(73.12, 73.32, t), 0.55 * ss(73.98, 74.1, t)), dx: 0.004 * wob(t, 31), dy: 0.01 * ss(72.7, 73.2, t) + 0.004 * wob(t, 26, 1) };
  return dayView("PUSH.A", t, { avoid: [[640, 800, 330], [430, 1400, 250], [130, 780, 200]] }, () => {
    const h = him("lookDown", { x: 668, y: 800, k: 590, t, light: DAY, eyes: "see", vine: false, comb: { teeth: 8 }, breath: 1.6, head: face });
    const wr = [262, 1452 - 42 * lift + 5 * Math.sin(t * 2.1)], z = izanami("reachOut", { x: 66, y: 790, k: 590, t, out: 1, light: DAY, armR: { to: wr, hand: "offer", to2: "cradle", u: 0.35 * curl, ang: -7 - 6 * lift + 1.2 * Math.sin(t * 2.6) }, head: { yaw: 26, expr: { from: "ask", to: "hurt", u: ss(72.9, 73.5, t) }, look: [0.8, -0.1], talk: x.talk("L20", t), blink: puls(74.0, 74.16, t), pitch: -3 } });
    // his tear falls into her palm, as one fell into the grey palm in the dark
    const chin = h.at.chin, palm = z.at.gripR ?? [wr[0] + 190, wr[1] - 20], tx = lerp(chin[0] - 30, palm[0] + 60, 0.75), y0 = chin[1] + 8, drop = tearU > 0 && tearU < 1 ? dropAt(tx, lerp(y0, palm[1] - 6, tearU * tearU), 15) : "";
    let spl = ""; if (wet > 0) for (const q of [-1, 0, 1]) { const v = lin(73.78, 74.0, t); if (v < 1) spl += dropAt(tx + q * 44 * v, palm[1] - 10 - 46 * Math.sin(Math.PI * v) * (1.1 - 0.4 * Math.abs(q)), 6); }
    const shine = wet > 0 ? `<ellipse cx="${r1(tx)}" cy="${r1(palm[1] + 4)}" rx="26" ry="8" fill="${E.tear}" opacity="${r1(0.9 * (1 - 0.6 * curl))}"/>` : "";
    return { gap: z.back + z.front, him: h.back + h.front + h.hands, hand: z.hands, over: shine + drop + spl };
  }, { z: lerp(1.0, 1.07, ss(x.f0, x.f1, t)) , at: [480, 1080] });
}
// the shade of his hands and shoulder on the stone: he leans ON it
const onRock = (h) => [h.at.gripR, h.at.gripL].map((p) => soft(p[0] - 14, p[1] + 26, 118, 96, E.ink, 0.62, "normal")).join("") + soft(h.at.shoulder[0] - 60, h.at.shoulder[1] + 150, 210, 330, E.ink, 0.5, "normal");
// 28B PUSH.B: he puts his shoulder to the rock; her hand draws back in, the fingers last
function PUSHB(t, x) {
  const c = x.cues, eff = kf(t, [[x.f0, 0], [c.shoulder, 0.12], [c.shoulder + 0.36, 0.86], [75.05, 0.7], [75.35, 0.95], [75.9, 1]]), o = 1 - (0.1 * ss(74.62, 74.9, t) + 0.9 * kf(t, [[c.handBack[0], 0], [75.2, 0.3], [75.45, 0.36], [c.handBack[1], 1]])), droop = ss(74.55, 75.25, t);
  return dayView("PUSH.B", t, { avoid: [[800, 960, 170], [480, 1090, 150]] }, (P) => {
    const h = him("push", { x: 962 - 14 * eff, y: 1872, k: 246, t, u: clamp(eff + 0.05 * wob(t, 23) * eff), flip: true, light: DAY, eyes: "see", vine: false, comb: { teeth: 8 }, armL: { to: [664 - 8 * eff, 1268 + 6 * eff], hand: "palm", ang: 20, side: -1 }, armR: { to: [640 - 8 * eff, 1086 + 10 * eff], hand: "palm", ang: 40, side: -1 }, head: { yaw: -72, pitch: 14 + 10 * (1 - eff), roll: -14 - 4 * eff, expr: { from: "shame", to: "push", u: ss(c.shoulder - 0.05, c.shoulder + 0.3, t) }, tears: 0.95, look: [0, 1] } });
    const z = izanami("reachOut", { x: 332 - 20 * (1 - o), y: 806, k: 262, t, out: clamp(o), light: DAY, armR: { to: [430, 1128 + 16 * droop], hand: "offer", to2: "relax", u: 0.85 * droop, ang: lerp(-6, 14, droop) }, head: { yaw: 24, expr: { from: "hurt", to: "left", u: ss(74.6, 75.4, t) }, look: [0.7, lerp(0, 0.5, ss(74.8, 75.2, t))], blink: puls(75.0, 75.2, t), pitch: 6 * droop } });
    return { gap: z.back + z.front, under: onRock(h), him: h.back + h.front + h.hands, hand: z.hands };
  }, { z: lerp(1.0, 1.06, ss(x.f0, x.f1, t)), at: [470, 1080] });
}
// 29A SHUT.A: the last slit, one lovely eye in it
function SHUTA(t, x) {
  const c = x.cues, glow = ss(77.55, 78.02, t), z = kf(t, [[x.f0, 1.3], [77.6, 1.62, lin], [c.shut, 1.7]]);
  return dayView("SHUT.A", t, { avoid: [[420, 880, 340]] }, (P) => {
    const [gx] = P.at("gapR"), eye = lerp(402, 362, ss(76.1, 77.6, t)), k = 740, b = izanami("bust", { x: eye - 0.156 * k, y: 851, k, t, light: DAY, head: { yaw: 6, broken: 0, expr: { from: "left", to: "cold", u: ss(75.95, 76.35, t) }, look: [0.35, 0], talk: x.talk("L21", t), blink: puls(76.0, 76.2, t), wet: 0.7, pitch: 2 } });
    const dark = soft(eye, 1340, 420, 420, E.ink, 0.72, "normal");
    return { gap: b.back + b.front + dark + (glow > 0 ? op(glow, `<rect x="200" y="-80" width="500" height="2100" fill="${E.snake}"/>`) : "") };
  }, { z, at: [410, 900], d: [lerp(70, 130, ss(x.f0, 77.8, t)), 40] });
}
// 29B SHUT.B: "Every day." the blue light runs through every crack, round his hands, to us
function SHUTB(t, x) {
  const c = x.cues, run = lin(c.blueRun[0], c.blueRun[1], t), eff = kf(t, [[x.f0, 1], [78.4, 0.9], [78.95, 0.25], [79.8, 0.12]]), dusk = 0.32 * ss(78.2, 79.4, t); IZ.mood("day", "valley", dusk);
  const beat = 0.85 + 0.15 * Math.sin(t * 9);
  return dayView("SHUT.B", t, { cracks: run, glow: beat, avoid: [[740, 960, 160]] }, () => {
    const h = him("push", { x: 884, y: 1770, k: 240, t, u: eff, flip: true, light: DAY, eyes: "see", vine: false, comb: { teeth: 8 }, armL: { to: [590, 1184 + 16 * (1 - eff)], hand: "palm", ang: 20, side: -1 }, armR: { to: [566, 1004 + 26 * (1 - eff)], hand: "palm", ang: 40, side: -1 }, head: { yaw: -72, pitch: lerp(18, -2, ss(78.45, 78.9, t)), roll: lerp(-18, -5, ss(78.45, 78.9, t)), expr: { from: "push", to: "dread", u: ss(78.4, 78.75, t) }, look: [-0.6, kf(t, [[78.9, 0], [79.2, 0.9], [79.6, 0.9]])], tears: 1, blink: puls(79.32, 79.5, t) } }), g = h.at.gripR, q = h.at.gripL;
    const L = ss(78.15, 78.5, t) * beat; return { under: onRock(h), him: h.back + h.front + h.hands, over: soft(g[0], g[1], 170, 170, E.snake, 0.55 * L) + soft(q[0], q[1] + 10, 150, 150, E.snake, 0.45 * L) + soft(h.at.head.x - 70, h.at.head.y + 20, 130, 170, E.snake, 0.34 * L) + soft(600, 1760, 640, 200, E.snake, 0.3 * ss(79.0, 79.7, t)) };
  }, { z: lerp(1.08, 1.0, ss(x.f0, x.f1, t)), at: [600, 1050], d: [0, 0] });
}

// ================================================================ valley
function VALLEY(t, x) {
  const c = x.cues, P = IV.valley("VALLEY", t, { dark: { at: lin(c.wave1[0], c.wave1[1], t) }, cracks: 0.55 }), turn = ss(x.t0, x.t0 + 0.36, t), reach = ss(80.25, 80.75, t) * (1 - ss(81.15, 81.55, t)), sag = ss(81.1, 81.6, t), hx = 330, hy = 1090 + 16 * sag, k = 236;
  const h = him("stand", { headAt: [hx, hy], k, t, light: BLUE, eyes: "see", vine: false, comb: { teeth: 8 }, lean: kf(t, [[x.t0, -4], [80.2, 0.5], [80.7, 3], [81.6, 1]]), head: { yaw: lerp(122, 166, turn), sway: -12 * puls(x.t0, x.t0 + 0.6, t), pitch: 10 * sag, blink: 0 }, armR: { to: [hx + lerp(0.62, 1.5, reach) * k, hy + lerp(2.45, 0.86, reach) * k], hand: "hang", toPose: "reach", u: reach, ang: lerp(86, -14, reach), side: 1, z: "back" }, armL: { to: [hx - 0.62 * k, hy + 2.45 * k], hand: "hang", bend: 1, z: "back", side: -1 } });
  return camG({ z: lerp(1, 1.07, ss(x.t0, x.t1, t)), at: [540, 980], d: [lerp(18, 0, turn), 0] }, P.back + h.back + h.front + h.hands + P.front);
}
function SHOUT(t, x) {
  const f = x.word("L22", "fifteen"), b = x.word("L22", "born."), tk = x.talk("L22", t), P = IM.mouth("SHOUT.A", t, { cracks: 1, glow: 0.42 + 0.08 * Math.sin(t * 5), avoid: [[520, 900, 330]] }), go = ss(81.86, 82.02, t), big = Math.max(puls(f - 0.05, f + 0.6, t), 0.8 * ss(b - 0.1, b, t));
  const h = him("shout", { x: 540 - 34 * go - 14 * big, y: 910 - 12 * big, k: 560, t, light: BLUE, eyes: "see", vine: false, comb: { teeth: 8 }, lean: -4 * big, breath: 2, head: { yaw: -30 - 6 * go, pitch: lerp(12, -5, go) - 6 * big, roll: -5 * big + 1.4 * wob(t, 17), expr: { from: "shame", to: { name: "scream", op: 0.28 + 1.2 * tk, lid: 0.62, brim: 1 }, u: go }, talk: 0, tears: 1, look: [-0.7, 0], blink: 0, sway: 10 * big } });
  let tears = ""; for (let i = 0; i < 3; i++) { const u = lin(f + 0.05 + i * 0.32, f + 0.6 + i * 0.32, t); if (u > 0 && u < 1) tears += dropAt(h.at.chin[0] - 60 + i * 50 - 90 * u, h.at.chin[1] - 30 + 420 * u * u, 13); }
  return camG({ z: kf(t, [[x.f0, 1.0], [82.0, 1.03], [x.f1, 1.09, lin]]), at: [500, 900], d: [3 * wob(t, 43) * tk, 3 * wob(t, 51, 1) * tk] }, P.back + P.gap.svg + P.gap.shade + P.rock + soft(500, 950, 560, 700, E.snake, 0.2) + h.back + h.front + h.hands + tears + P.front + P.light);
}
function BORN(t, x) {
  const c = x.cues, P = IV.valley("SHOUT.B", t, { dark: { at: 1 }, born: lin(c.newLights[0], c.newLights[1], t) });
  return camG({ z: lerp(1.1, 1.0, ss(x.f0, x.f1, t)), at: [560, 1300], d: [0, lerp(-26, 0, ss(x.f0, x.f1, t))] }, P.back + P.front);
}
function HILL(t, x) {
  // the whole hill lit, and the whole hill dark; the lit one shows through a soft round pool of light that shrinks to the house and stops at its door
  const c = x.cues, a = lin(c.roll[0], c.roll[1], t), A = IV.valley("HILL", t, { born: 1, roll: { at: 0 } }), B = IV.valley("HILL", t, { born: 1, roll: { at: 1 } }), id = IZ.uid("pl"), rr = lerp(1500, 430, a ** 0.72) * (1 + 0.012 * Math.sin(t * 5)), edge = lerp(0.72, 0.64, a);
  const P = { back: B.back + B.front + `<radialGradient id="${id}g"><stop offset="0" stop-color="#fff"/><stop offset="${edge.toFixed(3)}" stop-color="#fff"/><stop offset="${((1 + edge) / 2).toFixed(3)}" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-80" y="-80" width="1240" height="2080"><ellipse cx="640" cy="${r1(lerp(1010, 960, a))}" rx="${r1(rr)}" ry="${r1(rr * lerp(0.9, 0.72, a))}" fill="url(#${id}g)"/></mask><g mask="url(#${id})">${A.back}${A.front}</g>`, front: "" };
  return camG({ z: kf(t, [[x.t0, 1.0], [c.houseStop, 1.12], [x.t1, 1.15, out]]), at: [640, 860] }, P.back + P.front);
}

// ================================================================ home
function TEETHA(t, x) {
  const gl = ss(x.f0 - 0.25, 88.75, t), P = IH.home("TEETH.A", t, { glide: gl, door: 1 }), [dx, dy] = P.at("dark"), ey = ss(87.75, 88.15, t), bl = puls(88.42, 88.58, t);
  const off = (1 - gl) * 2300, hx = 1246 + off, k = 400; let he = "";
  if (hx < 1800) { const h = him("kneelHome", { x: hx, y: 500, k, t, flip: true, light: BLUE, eyes: "blind", vine: false, comb: null, age: 1, head: { yaw: -48, expr: "old" }, armR: null, armL: null }); he = h.back + h.front + h.hands; }
  return camG({ z: lerp(1.0, 1.05, gl), at: [560, 1150] }, P.back + pinEyes(dx - 14, dy + 30 + 3 * Math.sin(t * 1.4), 150, ey * (1 - bl)) + he + P.front + P.light);
}
// 33B: his older hands break the last tooth off
function TEETHB(t, x) {
  const c = x.cues, P = IH.home("TEETH.B", t, {}), bend = ss(89.05, c.snap2, t), off = out(c.snap2, c.snap2 + 0.32, t), done = t >= c.snap2, jolt = puls(c.snap2, c.snap2 + 0.2, t), S = 560, cx = 470 - 10 * jolt, cy = 1130 + 8 * Math.sin(t * 2) + 6 * jolt, tremb = 2.2 * wob(t, 27) * bend * (done ? 0.3 : 1);
  const co = HE.comb({ x: cx, y: cy, size: S, ang: 180 - 5 + 2 * bend - 3 * jolt, teeth: 0 }), rt = co.at.last, sz = 300, ang0 = 2 + tremb, a = done ? 26 + 10 * off : ang0 + 22 * bend, bx = rt[0] + (done ? 62 * off : 0) - 60 * ss(89.95, 90.62, t), rise = ss(89.95, 90.62, t), by = rt[1] + 14 - (done ? 150 * off : 0) - 190 * rise;
  const to = HE.tooth({ x: bx, y: by, size: sz, ang: a, burnt: 0 }), tip = [lerp(bx, to.at.tip[0], 0.7), lerp(by, to.at.tip[1], 0.7)], app = ss(x.f0 - 0.3, 89.08, t), g = [lerp(tip[0] + 190, tip[0], app), lerp(tip[1] - 60, tip[1], app)];
  const L = HA.limb("pinch", { from: [-160, 1980], grip: [cx - 196, cy + 6], bend: 1, k: 620, size: "man", sleeve: "tunic", cord: false, light: BLUE, ang: -30, owner: "him.L", edge: true, holding: true }), R = HA.limb("pinch", { from: [1240, 1960], grip: g, bend: -1, side: -1, k: 620, size: "man", sleeve: "tunic", cord: true, light: BLUE, ang: 24 + 8 * bend + 14 * off, owner: "him.R", edge: true, holding: true });
  let chips = ""; for (let i = 0; i < 6; i++) { const v = lin(c.snap2, c.snap2 + 0.5, t); if (v <= 0 || v >= 1) continue; const an = -Math.PI * (0.15 + 0.7 * hash(i * 3)), d = 130 + 150 * hash(i * 5); chips += `<path d="M0,-7L6,2L-4,6Z" transform="translate(${r1(rt[0] + Math.cos(an) * d * v)} ${r1(rt[1] + Math.sin(an) * d * v + 260 * v * v)}) rotate(${r1(400 * v + i * 50)})" fill="${M.char}" stroke="${M.combD}" stroke-width="2"/>`; }
  return camG({ z: lerp(1.0, 1.07, ss(x.f0, x.f1, t)), at: [600, 1050], d: [0, 7 * jolt] }, P.back + soft(560, 1080, 620, 620, M.rockLit, 0.3) + L.under + co.svg + L.over + L.sleeve + R.under + to.svg + R.over + R.sleeve + chips + P.front + P.light);
}
// 33C: "For her." he breathes on it; something behind him breathes too
function TEETHC(t, x) {
  const c = x.cues, [b0, b1] = c.breath2, br = Math.max(puls(b0, b0 + 0.34, t), puls(b0 + 0.42, b1, t)), glow = kf(t, [[b0, 0], [b0 + 0.3, 0.42], [b0 + 0.45, 0.32], [b1, 0.74], [b1 + 0.16, 0.6], [c.flame2, 0.95]]), lit = lin(c.flame2, c.flame2 + 0.12, t), cold = puls(c.breathBehind, c.breathBehind + 0.62, t), hx = 424, hy = 960, k = 520, tp = [648, 1290];
  const P = IH.home("TEETH.C", t, { flame: lit > 0 ? { x: tp[0], y: tp[1] - 90 } : null }), to = HE.tooth({ x: tp[0], y: tp[1], size: 150, len: 1, glow }), L = lit > 0 ? flameL([tp[0], tp[1] - 150], lit) : BLUE;
  const h = him("breathe", { x: hx, y: hy + 4 * br, k, t, light: L, eyes: lit > 0.3 ? "see" : "blind", vine: false, comb: { teeth: 0 }, age: 1, lean: 1.5 * br, head: { yaw: 40 + 3 * br, pitch: 12 + 4 * br, roll: 3, expr: { from: { name: "old", brim: 0.9, lid: 0.56, bi: 0.05, sm: 0.022 }, to: { name: "blow", lid: 0.62, bi: 0.03 }, u: clamp(br * 1.3) }, look: lit > 0.3 ? [0.6, 0.7] : [0, 0], blink: Math.max(puls(90.62, 90.78, t), puls(c.breathBehind + 0.1, c.breathBehind + 0.32, t)), sway: -13 * cold + 1.2 * Math.sin(t * 1.6) }, armR: { grip: [tp[0], tp[1] - 26], hand: "pinch" } });
  // the dark behind his shoulder: the eyes are there, come closer, go out, and are there again until the flame burns
  const e1 = [872, 700], near = ss(90.75, 91.2, t), ea = kf(t, [[90.6, 0.7], [91.16, 1], [91.26, 0], [91.62, 0], [91.76, 1], [92.1, 1], [92.2, 0]]), pos = t < 91.4 ? mixv(e1, [820, 770], near) : [772, 834], ek = t < 91.4 ? lerp(190, 280, near) : 360;
  const mist = breathMist([pos[0] - 20, 960], [hx + 150, 880], lin(c.breathBehind, c.breathBehind + 0.62, t), 150, E.tear, 0.4), own = breathMist([hx + 170, hy + 170], [tp[0] + 40, tp[1] - 170], lin(b0, b0 + 0.55, t), 60, E.halo, 0.3) + breathMist([hx + 170, hy + 170], [tp[0] + 40, tp[1] - 170], lin(b0 + 0.42, b1 + 0.2, t), 66, E.halo, 0.36);
  const fl = lit > 0 ? HE.toothFlame({ x: to.at.tip[0], y: to.at.tip[1] + 6, size: 150 * back(c.flame2, c.flame2 + 0.2, t), t }).svg : "", pool = IL.pool({ x: tp[0], y: tp[1] - 150, r: 760, t, a: lit });
  return camG({ z: lerp(1.0, 1.07, ss(x.f0, x.f1, t)), at: [600, 1000] }, P.back + pool.floor + pinEyes(pos[0], pos[1], ek, ea, { lx: -0.5 }) + soft(hx + 30, hy, 330, 380, M.rockLit, 0.3 * (1 - lit)) + h.back + h.front + to.svg + fl + soft(to.at.tip[0], to.at.tip[1], 240, 240, E.flameEdge, 0.42 * glow) + h.hands + own + mist + P.front + op(0.5, pool.dark) + pool.screen + P.light);
}
// 34 OFFER: one small flame; eyes shut; his hand goes out past it into the dark
function OFFER(t, x) {
  const c = x.cues, [h0, h1] = c.holdOut, shut = ss(c.eyesShut, c.eyesShut + 0.2, t), sm = ss(c.eyesShut + 0.1, c.eyesShut + 0.55, t), go = ss(h0, h1, t), wait = ss(h1, h1 + 0.2, t), fx = 716, fy = 1548, B0 = 0.55 * puls(93.85, 94.5, t), out1 = ss(h0 + 0.35, h1 + 0.05, t);
  const P = IH.home("OFFER", t, { flame: { x: fx, y: fy - 80 } }), to = HE.tooth({ x: fx, y: fy, size: 132, len: lerp(0.95, 0.8, ss(x.t0, x.t1, t)), glow: 1 }), fl = HE.toothFlame({ x: to.at.tip[0], y: to.at.tip[1] + 4, size: 140, t, breath: -B0 }), L = flameL([fx, fy - 130]), pool = IL.pool({ x: fx, y: fy - 90, r: 700, t });
  const to0 = [560, 1500], to1 = [772, 1226], hand = [lerp(to0[0], to1[0], go) + 5 * Math.sin(t * 1.9) * wait, lerp(to0[1], to1[1], go) - 90 * Math.sin(Math.PI * go) * 0.6 + 5 * Math.sin(t * 2.3 + 1) * wait];
  const h = him("kneelHome", { x: 306 + 14 * go, y: 890 - 6 * go, k: 370, t, light: L, eyes: "see", vine: false, comb: { teeth: 0 }, age: 1, lean: 3 * go, head: { yaw: 46, pitch: lerp(15, -2, shut), roll: 3 * sm, expr: { from: { name: "old", lid: 0.7, brim: 0.7 }, to: { name: "smileShut", brim: 0.8, sm: 0.044 }, u: shut * 0.55 + sm * 0.45 }, look: [0.5, 0.9], blink: shut < 1 ? shut : 0, sway: 4 * B0 + 1.2 * Math.sin(t * 1.5), tears: 0.4 * ss(93.2, 93.9, t) }, armR: { to: hand, hand: "pinch", toPose: "offer", u: out1, ang: lerp(38, -7, go) + 1.5 * Math.sin(t * 2.1) } });
  return camG({ z: lerp(1.0, 1.07, ss(x.t0, x.t1, t)), at: [560, 1120] }, P.back + pool.floor + h.back + h.front + h.hands + to.svg + fl.svg + P.front + pool.dark + pool.screen + P.light);
}

export function draw(shot, t, x) {
  switch (shot) {
    case 20: return HUNT(t, x); case 21: return SLOPE(t, x); case 22: return GRAPES(t, x); case 23: return OUT(t, x); case 25: return ROCK(t, x);
    case 28: return x.framing === "B" ? PUSHB(t, x) : PUSHA(t, x); case 29: return x.framing === "B" ? SHUTB(t, x) : SHUTA(t, x);
    case 30: return VALLEY(t, x); case 31: return x.framing === "B" ? BORN(t, x) : SHOUT(t, x); case 32: return HILL(t, x);
    case 33: return x.framing === "B" ? TEETHB(t, x) : x.framing === "C" ? TEETHC(t, x) : TEETHA(t, x); case 34: return OFFER(t, x);
  }
  throw new Error(`scene-out: no shot ${shot}`);
}

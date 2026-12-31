// Say "black" (Karakoncolos): THE FILM, shots 15-29 (the white-out, home, the fire, frame 0 again). SB (Opus 5.6), 24 Dec 2026. Motion typed from CLIP/SHOT-SPEC.md.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, weather, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   One function per framing, all pure: run15 near16 hide17 over18 tears19 house20 prints20 gap21 door21 fireside22 wall (23, 25) near24 rise26 window27 fire28 fire29.
//   28 and 29 = frontFrame({ fire: true }) of legend-kk-scene-a.mjs: the same camera and places as frame 0.
//   tk(t, [[time, value | [..]], ...]) eased track    seg(t, a, b) eased 0..1    ex(t, [[time, expr, dur], ...]) expression changes    breath(mouth, k, t, o) cloud    clumps(...) snow that falls from an edge
// ===================================================================
import * as KK from "./legend-kk-look.mjs";
import * as KP from "./legend-kk-plan.mjs";
import * as PP from "./legend-kk-people.mjs";
import { storm, flakes } from "./legend-kk-storm.mjs";
import { home, print } from "./legend-kk-home.mjs";
import { room } from "./legend-kk-room.mjs";
import { kara } from "./folklore/cast/kara.mjs";
import { shawlCloth } from "./folklore/cast/kk-shawl.mjs";
import { frontFrame } from "./legend-kk-scene-a.mjs";
import { curve } from "./folklore/cast/kk-heads.mjs";
import { palmHand, sleeve } from "./folklore/cast/kk-bust.mjs";
const { M, E, INK, clamp, lerp, mix, hash, uid } = KK, V = KP.VIEWS, f1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180, TAU = Math.PI * 2;

// ---------------------------------------------------------------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
const lin = (t, a, b) => clamp((t - a) / (b - a)), outq = (u) => 1 - (1 - clamp(u)) ** 2.4;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const P = (view, w = "gul") => { const [x, y, k] = V[view].people[w]; return { x, y, k }; };
const ab = (A, B) => (s, t, x) => (x.framing === "B" ? B : A)(t - x.f0, t, { ...x, d: x.f1 - x.f0 });   // two framings: s and d count inside each
const push = (z, at, body, dx = 0, dy = 0) => `<g transform="${KP.push(z, at, dx, dy)}">${body}</g>`;

// ---------------------------------------------------------------- small things
const blob = (x, y, rx, ry, sd, n = 9) => curve(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = 0.86 + 0.28 * hash(sd * 7.3 + i * 3.1); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }));
// breath in the cold: one soft cloud a breath, 4 flat lumps that grow, drift and thin out. at = the mouth, k = px a head
export function breath(at, k, t, { per = 2.4, life = 1.7, dir = [0.25, -0.2], a = 0.5, size = 1, ph = 0, t0 = -99, t1 = 99 } = {}) {
  let s = ""; const n0 = Math.floor((t - ph) / per); for (let n = n0; n > n0 - 2; n--) { const b = n * per + ph, g = t - b; if (b < t0 || b > t1 || g < 0 || g > life) continue; const u = g / life, o = a * Math.min(1, u / 0.12) * (1 - u) ** 1.3, q = outq(u), R = size * k * (0.05 + 0.17 * q); if (o < 0.02) continue; let d = "";
    for (let i = 0; i < 4; i++) { const h = (j) => hash(n * 5.3 + i * 2.7 + j), w = i / 3 - 0.35; d += blob(at[0] + dir[0] * k * (0.12 + q * (0.75 + 0.5 * w)) + (h(1) - 0.5) * R * 0.9, at[1] + dir[1] * k * (0.05 + q * (0.8 + 0.4 * w)) + (h(2) - 0.5) * R * 0.8, R * (0.62 + 0.5 * h(3)), R * (0.5 + 0.35 * h(4)), n + i); }
    s += `<g opacity="${f1(o * 10) / 10}"><path d="${d}" fill="${E.breath}"/></g>`; } return s; }
// lumps of snow that fall from an edge. list = [[born (s), x, y, size]], floor(x) = where one lands and bursts
function clumps(t, list, { g = 1500, floor = () => 1e4, c = M.snowL } = {}) { let a = "", b = ""; list.forEach(([t0, x, y, r], i) => { const q = t - t0; if (q < 0) return; const F = floor(x), T = Math.sqrt(Math.max(0, 2 * (F - y) / g)); if (q < T) { const yy = y + 0.5 * g * q * q, xx = x + 20 * q * (hash(i * 3) - 0.6), z = r * (0.6 + 0.4 * Math.min(1, q * 8)); a += blob(xx, yy, z, z * (1 + 0.6 * q), i, 7); b += blob(xx - z * 0.25, yy + z * 0.3, z * 0.6, z * 0.5, i + 50, 6); } else if (q < T + 0.3) { const v = (q - T) / 0.3; for (let j = 0; j < 4; j++) { const an = -Math.PI * (0.15 + 0.7 * hash(i * 5 + j)), d = r * (0.6 + 3 * v); a += blob(x + Math.cos(an) * d, F + Math.sin(an) * d * 0.7 + 60 * v * v, r * 0.34 * (1 - v), r * 0.3 * (1 - v), i + j, 6); } } }); return a ? `<path d="${a}" fill="${c}"/><path d="${b}" fill="${M.snowS}" opacity=".6"/>` : ""; }
// warm light on a face: gradient only
const warmth = (x, y, rx, ry, a, c = E.lantern) => { if (a < 0.02) return ""; const id = uid("w"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="1"/><stop offset=".55" stop-color="${c}" stop-opacity=".45"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})" opacity="${f1(a * 100) / 100}" style="mix-blend-mode:soft-light"/>`; };
const COLD = { frost: 0.8, snowIn: 0.8, snow: 0.7, wind: -0.6 };
const face = (q, m = 1.25) => [{ x: q.x, y: q.y, rx: q.k * 0.42 * m, ry: q.k * 0.55 * m }];

// =====================================================================================================================================
// THE WHITE-OUT
// =====================================================================================================================================
// her two arms for 15: from the shoulders of a bust without arms, whole sleeves. hold = how firmly the far hand holds the scarf at her chest, touch 0..1 = the near hand comes up to her own lips
function arms15(at, k, t, { touch, pump, hold = 1 }) {
  const A = (p, x, y) => [p[0] + x * k, p[1] + y * k], S = 0.45 * k, dir = (w, a, d) => [w[0] + Math.cos(a * D2R) * d, w[1] + Math.sin(a * D2R) * d], one = (from, elbow, w, ang, side, curl, seed, holding) => { const sv = sleeve({ from, elbow, to: dir(w, ang, 0.03 * k), k, light: 1, w: [0.215, 0.2, 0.17, 0.135], seed, snow: 0.7, owner: "gul", midX: (at.shoulderL[0] + at.shoulderR[0]) / 2, holding }), h = palmHand({ x: w[0], y: w[1], ang, side, S, curl, light: 1, owner: "gul", pose: holding ? "grip" : "palm" }); return sv.svg + h.svg; };
  const N = [(at.shoulderL[0] + at.shoulderR[0]) / 2, (at.shoulderL[1] + at.shoulderR[1]) / 2], g = A(N, 0.13, 0.33 + 0.012 * Math.sin(t * 5)), aR = 214, wR = dir(g, aR, -0.5 * S), R = one(A(at.shoulderR, 0.0, 0.18), A(at.shoulderR, 0.17, 0.95 + 0.05 * pump), wR, aR, -1, lerp(0.7, 0.95, hold), 6, true);
  const m = at.mouth, aL = lerp(38, -58, ease(touch)), rest = A(at.shoulderL, 0.42 + 0.12 * pump, 1.62 - 0.1 * pump), lip = dir([m[0] - 0.01 * k, m[1] + 0.035 * k], -58, -0.86 * S), w = [lerp(rest[0], lip[0], ease(touch)) - 0.1 * k * Math.sin(Math.PI * touch), lerp(rest[1], lip[1], ease(touch))], L = one(A(at.shoulderL, -0.03, 0.2), A(at.shoulderL, lerp(-0.12, -0.05, touch), 0.98 - 0.04 * pump), w, aL, 1, 0.42, 4, false);
  return R + L;
}
function run15(s, t, x) {
  const run = outq(s / 0.72), stop = seg(s, 0.42, 0.95), jolt = Math.sin(Math.PI * lin(s, 0.55, 1.0)) * (1 - lin(s, 0.55, 1.0)), k = 415, v0 = x.at("L18") - x.t0, h0 = (x.word("L18", "help") ?? x.t0 + 1.4) - x.t0, touch = lin(s, h0 - 0.1, h0 + 0.42), step = (0.05 + run * 1.45) * (1 - 0.25 * stop), bob = Math.abs(Math.sin(step * TAU * 0.5 * 2)) * (1 - stop);
  const px = (q) => lerp(-230, 455, outq(q / 0.72)), gx = px(s), gy = lerp(1105, 1050, stop) - 20 * bob + 16 * jolt, blow = Math.sin(t * 2.3), lean = lerp(13, 6, stop) - 9 * jolt + 1.2 * blow;
  const g = PP.bust({ ...COLD, x: gx + 0.12 * k * (1 - stop), y: gy, k, t, arms: "none", bodyAt: [gx - 0.02 * k, gy + 0.64 * k], bodyYaw: lerp(38, 24, seg(s, 0.6, 1.1)), lean, yaw: tk(s, [[0, 44], [0.6, 40], [v0 + 0.5, 28], [1.9, 24]]), roll: tk(s, [[0, 5], [0.6, 6], [0.95, -4], [1.4, 1], [2.4, 3]]), pitch: tk(s, [[0, 6], [0.7, -4], [2.6, -3]]), look: tk(s, [[0, [0.7, -0.1]], [v0 + 0.3, [0.8, -0.15]], [1.0, [-0.5, -0.1]], [1.3, [-0.5, 0]], [1.7, [0.75, -0.1]]]), wind: -0.6 - 0.12 * blow, past: (q) => ({ x: px(q - x.t0), y: gy, roll: 0 }),
    expr: ex(s, [[0, "afraid"], [0.45, "lipsShut", 0.15], [v0 + 0.55, "lipsShut"]]), blink: s > 1.2 && s < 1.36 ? 1 : 0 });
  const arms = arms15(g.at, k, t, { touch, pump: Math.sin(step * TAU) * (1 - stop), hold: 1 });
  const R = storm("WHITE", { t, skip: face({ x: gx, y: gy, k }, 1.15) }), br = breath(g.at.mouth ?? [gx + 60, gy + 90], k, s, { per: 0.95, life: 1.0, ph: 0.62, dir: [0.12, 0.1], a: 0.4, size: 0.6 });
  return push(1.02 + 0.05 * ease(s / x.d), [500, 900], R.back + g.svg + arms + br + R.front, lerp(50, 0, seg(s, 0, 1)));
}
// hope: the eyes stay wide and shine, the brows go up in the middle, the mouth just opens (it was a half shut, sly joy)
const HOPE = { name: "listening", open: 1.24, low: 0.02, bi: 0.034, bo: 0.008, ba: 0.034, ms: 0.66, mw: 0.98, mo: 0.03, te: 0.7, bl: 0.9, cheek: 0.12, iris: 1.1, tear: 0.3 }, HOPE1 = { ...HOPE, open: 1.3, mo: 0.075, ms: 0.82, mw: 1.04, bi: 0.04, cheek: 0.25 };
function near16(s, t, x) {
  const li = seg(s, 0.05, 0.55), see = seg(s, 0.2, 0.55), L = [835 + 14 * Math.sin(t * 2.4), 640], k = 520, g0 = { x: 470, y: 1075, k };
  const joy = ex(s, [[0, "lipsShut"], [0.18, "listening", 0.3], [0.8, HOPE, 0.5], [x.d - 0.42, HOPE1, 0.34]]), up = seg(s, x.d - 0.5, x.d - 0.05);
  const g = PP.bust({ ...COLD, ...g0, y: g0.y - 14 * up, t, yaw: tk(s, [[0, 8], [0.15, 8], [0.7, 27], [2.2, 30]]), bodyYaw: 14, pitch: tk(s, [[0, 2], [0.6, -5], [2.2, -9]]), roll: tk(s, [[0, 2], [0.7, -3], [2.2, 2]]), look: tk(s, [[0, [0, 0]], [0.14, [0, 0]], [0.3, [0.8, -0.55]], [2.2, [0.7, -0.5]]]), expr: joy, wind: -0.5 - 0.1 * Math.sin(t * 2.1), light: 1, past: (q) => ({ x: g0.x, y: g0.y, roll: 0 }) });
  const R = storm("WHITE", { t, light: { at: L, a: li, swing: 12 * Math.sin(t * 2.4), r: lerp(150, 215, ease(s / x.d)) }, skip: face(g0, 1.2) }), e = g.at.eyeR ?? [600, 1050];
  return push(1 + 0.06 * ease(s / x.d), [620, 980], R.back + g.svg + warmth(e[0] + 40, e[1] + 90, 300, 330, 0.85 * see) + breath(g.at.mouth, k, s, { per: 1.05, ph: 0.5, life: 1.0, dir: [0.15, -0.1], a: 0.34, size: 0.6, t1: x.d - 0.5 }) + R.front);
}
function hide17(s, t, x) {
  const c0 = x.word("L20", "voice.") - x.t0, h0 = x.word("L20", "hid,") - x.t0 - 0.12, cover = lin(s, c0, c0 + 0.25), dr = lin(s, h0, h0 + 0.42), drop = 330 * dr ** 1.7 + 16 * Math.sin(Math.PI * lin(s, h0 + 0.4, h0 + 0.65)), k = 470, g0 = { x: 520, y: 1000, k }, L = [885, 560];
  const g = PP.coverMouth({ ...COLD, ...g0, t, cover, drop, yaw: tk(s, [[0, 24], [0.45, 22], [0.75, 6], [h0 + 0.5, 0], [2.9, 0], [3.3, 14]]), pitch: tk(s, [[0, -6], [0.8, 2], [h0 + 0.4, -3]]), roll: tk(s, [[0, 2], [c0 + 0.2, -3], [h0 + 0.3, 4], [2.6, 0]]), look: tk(s, [[0, [0.7, -0.4]], [c0, [0.7, -0.4]], [c0 + 0.12, [0, 0]], [h0 - 0.1, [0.1, 0.1]], [h0 + 0.7, [0, 0]], [h0 + 0.95, [-0.8, -0.2]], [2.95, [-0.8, -0.2]], [3.12, [0.85, -0.35]]]), expr: ex(s, [[0, HOPE1], [c0 - 0.28, "frozen", 0.2], [c0 + 0.02, "lipsShut", 0.12]]), tremble: 0.3 + 0.7 * seg(s, h0, h0 + 0.8), blink: s < h0 + 0.5 ? 0 : undefined });
  const bump = lin(s, h0 + 0.36, h0 + 0.4) , caps = [0, 1, 2, 3, 4, 5, 6].map((i) => [h0 + 0.36 + 0.16 * hash(i), 300 + i * 78 + 60 * hash(i + 9), 868, 6 + 15 * hash(i + 4) ** 2]);
  const R = storm("WHITE", { t, pile: true, light: { at: L, a: 0.8 * (1 - 0.5 * ease(s / x.d)), swing: 12 * Math.sin(t * 2.4), r: 120 }, skip: face({ ...g0, y: g0.y + drop }, 1.15) }); void bump;
  return push(1 + 0.08 * ease(s / x.d), [520, 1250], R.back + clumps(s, caps.slice(0, 3), { floor: () => 2100 }) + g.svg + clumps(s, caps.slice(3), { floor: () => 1130 + 0 * drop }) + R.front);
}
function over18(s, t, x) {
  const come = seg(s, -0.12, 1.0), bend = seg(s, 0.25, 1.15), v0 = x.at("L21") - x.t0, scr = lin(s, v0 + 0.1, x.d - 0.25), g0 = P("OVER"), hx = (u) => lerp(290, 800, ease(u)), sx = lerp(470, 0, come), sy = lerp(-170, 0, bend), hand = hx(scr);
  const S = PP.stormShape({ t, x: 585 + sx + 24 * scr, y: 605 + sy + 8 * Math.sin(s * 2), scrape: scr, x0: 270 + sx * 0.9, x1: 790, handY: 1075 - 190 * (1 - seg(s, 0.55, 1.05)), lantern: 0.9, swing: 8 * Math.sin(t * 2.4) });
  const g = PP.coverMouth({ ...COLD, ...g0, t, wind: -0.22, frost: 0.8, snowIn: lerp(0.8, 1, scr), pitch: tk(s, [[0, 0], [1.0, -9]]), yaw: tk(s, [[0, 12], [0.9, 6], [1.6, -8], [x.d, 10]]), roll: tk(s, [[0, 3], [1, 0]]), look: tk(s, [[0, [0.6, -0.4]], [0.3, [0.7, -0.8]], [1.2, [-0.25, -1]], [x.d, [0.5, -1]]]), expr: ex(s, [[0, "lipsShut"], [0.5, { name: "lipsShut", open: 1.42, bi: 0.056 }, 0.4]]), blink: 0, idle: 0.25, tremble: 0.8 });
  const fall = Array.from({ length: 40 }, (_, i) => { const u = (i + 0.5) / 40, tb = lerp(v0 + 0.15, x.d - 0.3, u), xx = hx(clamp((tb - v0 - 0.1) / (x.d - 0.35 - v0))); return [tb, xx + 120 * (hash(i * 1.7) - 0.4), 1000 + 24 * hash(i + 5), 4 + 15 * hash(i * 2.3 + 3) ** 2]; }), cr = (X) => { const d = (X - g0.x) / (0.5 * g0.k); return Math.abs(d) < 1 ? g0.y - 0.56 * g0.k * Math.sqrt(1 - d * d * 0.7) : 1720; };
  // its shadow slides down over the wood and over her, and stays
  const sh = lerp(620, 0, seg(s, 0.15, 1.05)), sd = curve([[1300, 900 - sh * 0.1], [860, 930], [470, 965], [215, 1090], [110, 1330], [90, 1620], [130, 2100], [1300, 2100]].map(([a, b]) => [a + sh, b + sh * 0.35]), [0, 6, 7]);
  const R = storm("OVER", { t, skip: face(g0) });
  return push(1 + 0.05 * ease(s / x.d), [480, 1180], R.back + S.back + S.front + R.mid + g.back + g.front + g.hands + `<path d="${sd}" fill="${mix(M.snowD, INK, 0.45)}" opacity=".38" style="mix-blend-mode:multiply"/>` + clumps(s, fall, { floor: cr }) + S.hand + R.front);
}
function tears19(s, t, x) {
  const go = ease(s / 1.9), g0 = P("TEARS"), L = V.TEARS.light, close = seg(s, x.d - 0.5, x.d - 0.22);
  const g = PP.coverMouth({ ...COLD, ...g0, y: g0.y + 10, t, frost: 0.9, snowIn: 0.9, wind: -0.4, yaw: tk(s, [[0, 3], [2, 7]]), pitch: tk(s, [[0, -2], [x.d, 5]]), roll: tk(s, [[0, 0], [x.d, 3]]), look: tk(s, [[0, [0.65, -0.4]], [1.4, [0.8, -0.3]], [2.0, [0.2, 0.3]]]), expr: { from: { name: "lipsShut", open: 1.12, bi: 0.06 }, to: { name: "lipsShut", open: 0.9, bi: 0.062 }, u: seg(s, 0.8, 1.8) }, blink: close, tear: 0.3 + 0.7 * seg(s, 0.35, 1.2), frozenTear: s > 1.15, tremble: 0.7 });
  const R = storm("TEARS", { t, power: 0.9, light: { at: [L[0] - 10 + 90 * go, L[1] - 20 + 40 * go], r: lerp(170, 46, go), a: 1 - seg(s, 1.45, 1.95), swing: 12 * Math.sin(t * 2.4) }, skip: face(g0, 1.2) });
  return push(1 + 0.05 * ease(s / x.d), [500, 1050], R.back + g.svg + R.front);
}

// =====================================================================================================================================
// HOME
// =====================================================================================================================================
function house20(s, t, x) {
  const u = s / x.d, k = lerp(212, 150, u), hx = lerp(300, 610, ease(0.15 + 0.85 * u)), hy = 565 + 3.5 * k, R = home("HOUSE", { t }), g = PP.runAway({ x: hx, y: hy, k, t, step: 0.1 + s * 1.62, yaw: 158, headYaw: 162, snowIn: 0.8, frost: 0.6, snow: 0.7 });
  return push(1 + 0.04 * u, [650, 1000], R.back + g.svg + R.front + R.light + flakes(t, { power: 0.3, wind: 0.2, layer: "front" }));
}
function prints20(s, t, x) {
  const up = V.PRINTS.prints.slice().reverse(), st = 0.95 + 4.4 * lin(s, 0, x.d), R = home("PRINTS", { t, fill: 0.5 }), slide = 100 * ease(s / x.d); let mine = "";
  up.forEach(([a, b], i) => { if (st > i + 0.02) mine += print({ x: a, y: b, k: 138, ang: 180 + (a > 540 ? 5 : -5), fill: 0, side: a > 540 ? 1 : -1, warm: 0.5, sd: 40 + i }); });
  return push(1.04, [540, 1100], R.back + mine + PP.bigBoots({ at: up, step: st, k: 162 }).svg + R.front + R.light + flakes(t, { power: 0.25, wind: 0.15, layer: "front" }), 0, slide - 40);
}
// the two door boards of GAP, each moved on its own. l, r = px outwards
function leaves(front, l, r) { const a = uid("la"), b = uid("lb"), g = uid("lg"); const c = uid("lc"); return `<defs><g id="${g}">${front}</g></defs><clipPath id="${a}"><rect x="-200" y="-200" width="740" height="2020"/></clipPath><clipPath id="${b}"><rect x="540" y="-200" width="740" height="2020"/></clipPath><clipPath id="${c}"><path d="M-200 1800L40 1762L220 1776L400 1822H560L720 1768L900 1752L1240 1790V2100H-200Z"/></clipPath><g transform="translate(${f1(-l)} 0)"><g clip-path="url(#${a})"><use href="#${g}"/></g></g><g transform="translate(${f1(r)} 0)"><g clip-path="url(#${b})"><use href="#${g}"/></g></g><g clip-path="url(#${c})"><use href="#${g}"/></g>`; }
function gap21(s, t, x) {
  const R = room("GAP", { t, fire: 1 + 0.12 * Math.sin(Math.PI * lin(s, 0.25, 0.6)) }), c = kara({ pose: "shawled", view: "GAP", t }), h = seg(s, 0.3, 0.62), opn = 46 * seg(s, 0.7, x.d + 0.1), w = [lerp(20, 178, h) - opn, lerp(1960, 1330, h)];
  const sv = sleeve({ from: [-330, 2300], elbow: [lerp(-190, -60, h) - opn, lerp(2250, 1760, h)], to: [w[0] - 4, w[1] + 10], k: 470, light: 1, w: [0.27, 0.25, 0.2, 0.15], seed: 4, snow: 0.7, owner: "gul", midX: -300, holding: true }), hd = palmHand({ x: w[0], y: w[1], ang: -72, side: 1, S: 215, curl: 0, light: 1, owner: "gul", pose: "palm" });
  return push(1 + 0.06 * ease(s / x.d), [540, 950], R.back + c.svg + R.light + leaves(R.front, opn, 0) + (h > 0 ? sv.svg + sv.hole + hd.svg : ""));
}
function door21(s, t, x) {
  const o = outq(s / 0.38), out = lin(s, x.d - 0.36, x.d), e = out * out, v = x.talk("L22", t), pant = Math.sin(t * 9.5) * (1 - out), q = { x: lerp(560, 535, o) - 980 * e, y: 1035 + 60 * (1 - o) + 7 * pant + 200 * e, k: lerp(430, 575, o) + 200 * e + 14 * s };
  const night = uid("ng"), sky = `<linearGradient id="${night}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.sky}"/><stop offset="1" stop-color="${M.sky2}"/></linearGradient><rect x="-160" y="-160" width="1400" height="2240" fill="url(#${night})"/><path d="${curve([[-200, 1190], [140, 1150], [430, 1185], [760, 1140], [1280, 1180], [1280, 2100], [-200, 2100]], [0, 4, 5, 6])}" fill="${M.snowS}"/><path d="${curve([[-200, 1300], [240, 1260], [620, 1310], [1280, 1250], [1280, 2100], [-200, 2100]], [0, 3, 4, 5])}" fill="${M.snow}"/>`;
  const melt = seg(s, 0.2, 2.2), g = PP.bust({ ...q, t, yaw: tk(s, [[0, 6], [0.5, -4], [1.3, -9], [2.0, -16], [2.4, -30]]), bodyYaw: -6, roll: tk(s, [[0, 5], [0.5, -4], [1.15, 4], [1.9, -3], [2.4, -10]]) + pant * 0.7, pitch: tk(s, [[0, -5], [0.4, -8], [0.9, 2], [1.5, -5], [2.4, 4]]), look: tk(s, [[0, [0, 0]], [0.9, [-0.3, 0.1]], [2.4, [-0.7, 0.15]]]), expr: ex(s, [[0, "relief"], [0.08, "joy", 0.25], [1.0, "relief", 0.25], [1.55, "joy", 0.35]]), talk: v, tear: 0.35 + 0.65 * seg(s, 0.5, 1.5), frozenTear: false, frost: lerp(0.8, 0.25, melt), snowIn: lerp(0.8, 0.35, melt), snow: lerp(0.7, 0.35, melt), wet: 0.5 * melt, wind: 0.25 * (1 - o) + 0.35 * e, light: -1, rim: undefined, past: (T) => ({ x: q.x, y: q.y, roll: 0, T }) });
  const R = room("GAP", { t });
  return push(1.02, [540, 960], sky + flakes(t, { power: 0.3, wind: 0.1, layer: "front" }) + leaves(R.front, lerp(-20, 225, o), lerp(-20, 215, o)) + `<path d="${curve([[-160, 1700], [300, 1640], [780, 1650], [1240, 1700], [1240, 2100], [-160, 2100]], [0, 3, 4, 5])}" fill="${M.floorD}"/>` + g.svg + breath(g.at.mouth, q.k, s, { per: 0.85, ph: 0.25, life: 0.9, dir: [-0.3, -0.12], size: 0.7, a: 0.28, t1: 1.6 }) + warmth(300, 1350, 760, 800, 0.55, E.glow));
}
function fireside22(s, t, x) {
  const R = room("FIRESIDE", { t }), p1 = x.word("L23", 0) - 0.06 - x.t0, p2 = x.word("L23", 1) + 0.02 - x.t0, pat = lin(s, p1 - 0.3, p1) + lin(s, p1, p2), c = kara({ pose: "shawled", view: "FIRESIDE", t, pat, armOut: 1 - seg(s, p2 + 0.03, p2 + 0.24) }), G = P("FIRESIDE"), u = lin(s, 0.74, 1.62), near = seg(s, 2.5, 3.2), gx = G.x + 45 - 55 * near + 150 * (1 - seg(s, 0.7, 1.25)), gy = G.y + 10 * Math.sin(Math.PI * near), k = G.k, rub = seg(s, 1.6, 1.86) * (1 - seg(s, 2.3, 2.6)), eye = [gx - 0.33 * k, gy + 0.03 * k], lap = [gx - 0.75 * k, gy + 1.3 * k], lean = [gx - 0.95 * k, gy + 1.05 * k];
  const rest = mixV(lap, lean, seg(s, 2.6, 3.2)), at = mixV(rest, [eye[0] + 9 * Math.sin(s * 16) * rub, eye[1] + 5 * Math.cos(s * 16) * rub], rub), melt = seg(s, 0, 3.5);
  const g = PP.dropDown({ x: gx, y: gy, k, u, t, at, frost: lerp(0.3, 0.1, melt), snowIn: lerp(0.5, 0.3, melt), snow: 0.4, wet: 0.5, headYaw: tk(s, [[0, -50], [1.7, -42], [2.4, -48], [3.2, -56]]), pitch: tk(s, [[0, 0], [1.5, 8], [2.4, 2], [3.3, -6]]), roll: tk(s, [[0, 0], [1.7, -6], [2.5, 0], [3.3, -7]]), blink: rub > 0.4 ? 1 : undefined });
  return push(1 + 0.05 * ease(s / x.d), [560, 1050], R.back + c.back + c.front + g.svg + R.front + R.light);
}
function wall23(s, t, x) {
  const R = room("WALL", { t, swing: 10 * Math.sin(t * 2.2) }), G = P("WALL"), y1 = lin(s, 0.8, 2.0), y2 = seg(s, 1.4, 2.35) * (1 - seg(s, 2.75, 3.45)), st = s < 1.8 ? seg(s, 0, 1.8) : 1 - seg(s, 1.8, 3.6), [sx, sy, sk] = [762, 818, 152], c = kara({ pose: "shawled", view: "WALL", stroke: st, t });
  const g = PP.leanBack({ ...G, t, yawn: y1, wet: 0.6, snow: 0.3, snowIn: 0.3 * (1 - seg(s, 0, 3)), frost: 0, blink: y1 > 0 && y1 < 1 ? 0 : undefined, idle: 0.6 }), k = R.at.k;
  return push(1 + 0.09 * ease(s / x.d), [900, 760], R.back + warmth(900, 700, 430, 560, 0.75, E.flameL) + kara({ pose: "shadow", yawn: y2, t, a: 0.78, x: 1030, y: 590, k: 238 }).svg + PP.shadowOf("leanBack", { x: sx, y: sy, k: sk * (0.99 + 0.015 * k), t, yawn: y1, yaw: -82, a: 0.78 }) + c.back + g.svg + c.front + R.light, -112);
}

// the false mother's sleeve in 24: the arm of WALL, as much bigger as Gul is
const nearArm = (t, at, ang) => kara({ pose: "shawled", view: "WALL", x: 559, y: 100, k: 814, t, dark: 0.45, hand: { at, ang, k: 560, from: [1420, 1240], len: 400 } }).hands;
function near24(s, t, x) {
  const R = room("NEAR", { t }), G = P("NEAR"), q = seg(s, 0.15, 2.0), say = x.talk("L25", t), sink = seg(s, 0, 3.2), nod = Math.sin(s * 1.6) * 0.8;
  const at = [tk(s, [[0, 610], [0.15, 610], [1.1, 830], [2.1, 1050], [3.4, 1120]]), tk(s, [[0, 765], [0.15, 765], [1.1, 800], [2.1, 1000], [3.4, 1150]])], ang = tk(s, [[0, 193], [0.15, 193], [1.1, 178], [2.1, 142], [3.4, 128]]); void q;
  const g = PP.bust({ ...G, y: G.y + 14 * sink, x: G.x - 14, t, scarf: "off", yaw: -9, bodyYaw: -3, roll: 9 + 4 * sink + nod, pitch: -3 + 5 * sink, expr: { from: { name: "asleep", ms: 0.62 }, to: { name: "asleep", ms: 0.8, cheek: 0.4 }, u: seg(s, 0.4, 1.5) }, talk: 0.42 * say, blink: 0, wet: 0.6, snowIn: 0, frost: 0, light: -1, combAt: s < 2.4 ? [at[0] - 150, at[1] + 20] : undefined, combPull: 0.18 * Math.sin(Math.PI * lin(s, 0.1, 2.2)) });
  return push(1 + 0.06 * ease(s / x.d), [520, 1080], R.back + g.svg + nearArm(t, at, ang) + warmth(330, 1250, 520, 620, 0.5, E.glow) + R.light);
}
function wall25(s, t, x) {
  const R = room("WALL", { t }), G = P("WALL"), c = kara({ pose: "shawled", view: "WALL", stroke: 0.3, t, breath: 0, headUp: 1.4 }), w0 = 0.42, no = x.at("L26") - x.t0, z = 1.7 + 0.08 * ease(s / x.d);   // so near that its covered head is out of the picture
  const expr = s < w0 + 0.42 ? { from: { name: "asleep", ms: 0.6 }, to: "waking", u: seg(s, w0, w0 + 0.3) } : { from: "waking", to: { name: "frozen", open: 1.24 }, u: seg(s, no + 0.15, no + 0.5) };
  const g = PP.leanBack({ ...G, t, expr, yawn: 0, roll: 4, pitch: -4, wet: 0.6, snow: 0.2, idle: 0.15, blink: 0, look: tk(s, [[0, [0, 0]], [no + 0.2, [0, 0]], [no + 0.42, [0.95, -0.2]]]) });
  return `<g transform="translate(${f1(530 - 440 * z)} ${f1(1150 - 1270 * z)}) scale(${f1(z * 1000) / 1000})">${R.back}${warmth(900, 700, 430, 560, 0.5, E.flameL)}${c.back}${g.svg}${c.front}${R.light}</g>`;
}
function rise26(s, t, x) {
  const R = room("RISE", { t }), hid = x.word("L27", "hidden") - x.t0, u = 0.45 + 0.27 * lin(s, 0.05, 1.1) + 0.28 * lin(s, 0.35, 1.9), G = P("RISE"), C = kara({ pose: "shawled", mode: "rise", u, x: 400 + 170 * (1 - ease(u)), y: 712, t, ray: R.at.k, holeLight: E.holeFire });
  const g = PP.bust({ ...G, t, scarf: "off", expr: ex(s, [[0, { name: "frozen", open: 1.24 }], [1.3, "terror", 0.7]]), look: tk(s, [[0, [0.9, -0.25]], [0.5, [0.9, -0.3]], [1.2, [0.35, -1]], [2.6, [0.1, -1]]]), pitch: tk(s, [[0, 0], [1.4, -7]]), blink: 0, idle: 0.25, wet: 0.6, tear: 0.25 * seg(s, 1.6, 3), light: -1 });
  const sp = seg(s, 0.9, 1.3), B = tk(s, [[0.9, [735, 1560]], [1.5, [640, 1470]], [2.2, [505, 1385]]]), k = R.at.k, id = uid("ry"), h = C.at.hole, a = sp * (0.8 + 0.2 * k), beam = h && sp > 0.02 ? `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(h.x)}" y1="${f1(h.y)}" x2="${f1(B[0])}" y2="${f1(B[1])}"><stop offset="0" stop-color="${E.flameL}" stop-opacity="${f1(5 * a) / 10}"/><stop offset="1" stop-color="${E.flameL}" stop-opacity=".12"/></linearGradient><path d="M${f1(h.x - h.r * 0.7)} ${f1(h.y)}L${f1(h.x + h.r * 0.7)} ${f1(h.y)}L${f1(B[0] + 50)} ${f1(B[1])}L${f1(B[0] - 50)} ${f1(B[1])}Z" fill="url(#${id})" style="mix-blend-mode:screen"/>` : "";
  const br = 5 * Math.sin(t * 1.5), cloth = shawlCloth({ d: curve([[700, 2100], [735, 1860], [800, 1640 + br], [905, 1455 + br], [1040, 1335 + br], [1260, 1250 + br], [1260, 2100]], [0, 5, 6]), k: 126, at: [980, 1700], folds: [[[1010, 1370], [900, 1640], [860, 2100]], [[1130, 1310], [1060, 1640], [1040, 2100]]], flow: 0.7, dark: 0.35, wet: 0.5, edge: [[700, 2100], [735, 1860], [800, 1640 + br], [905, 1455 + br], [1040, 1335 + br], [1260, 1250 + br]], fringe: 0, lt: -1, t, seed: 6 });
  const spot = `<path d="${blob(B[0], B[1], 58, 44, 3, 11)}" fill="${E.flameL}" opacity="${f1(6 * a) / 10}" style="mix-blend-mode:soft-light"/><path d="${blob(B[0], B[1], 50, 37, 3, 11)}" fill="${E.flameL}" opacity="${f1(3.5 * a) / 10}" style="mix-blend-mode:screen"/>`, ch = seg(s, hid - 0.2, hid + 0.35);
  return push(1.22 + 0.05 * ease(s / x.d), [560, 1250], R.back + warmth(800, 1070, 330, 270, 0.75 * ch, E.flameL) + warmth(800, 1070, 260, 200, 0.35 * ch, E.flameCore) + C.back + cloth + g.svg + beam + spot + R.light);
}
function window27(s, t, x) {
  const L = V.WINDOW.light, sw = 14 * Math.sin(t * 2.6), call = x.at("L28") - x.t0, at = [L[0] + 22 * Math.sin(t * 1.3), L[1] - 6 * Math.sin(t * 2.6)], R = room("WINDOW", { t, light: 1, lightAt: at, swing: sw, snowOut: 0.9 }), G = P("WINDOW"), fog = 0.35 + 0.3 * Math.sin(s * 2.2 + 0.4);
  const g = PP.bust({ ...G, x: G.x - 25, y: G.y - 40, t, scarf: "off", yaw: tk(s, [[0, -14], [0.5, -36]]), bodyYaw: -10, roll: tk(s, [[0, 3], [0.6, -4], [2.3, -7]]), pitch: tk(s, [[0, 0], [0.6, -8]]), look: tk(s, [[0, [-0.4, -0.2]], [0.25, [-0.9, -0.55]]]), expr: ex(s, [[0, { name: "frozen", open: 1.2 }], [call + 0.35, "pleading", 0.5], [1.75, { name: "pleading", mo: 0.07, open: 1.14 }, 0.5]]), tear: 0.25 + 0.75 * seg(s, 0.9, 1.9), blink: 0, wet: 0.6, light: -1 });
  const glass = warmth(at[0], at[1], 230, 230, 0.75 + 0.2 * Math.sin(t * 5), E.lantern), mist = `<g opacity="${f1(3 * fog) / 10}"><path d="${blob(800, 1080, 120, 90, 2) + blob(720, 1120, 100, 62, 5) + blob(850, 1010, 80, 70, 8)}" fill="${E.breath}" clip-path="url(#kkwf)"/></g>`;
  return push(1 + 0.12 * ease(s / x.d), [500, 860], R.back + `<clipPath id="kkwf"><rect x="640" y="960" width="236" height="215"/></clipPath>` + mist + glass + g.svg + R.light);
}
const hd28 = (q) => ({ x: 470, y: 540, roll: -31 - 3 * seg(q, 0.3, 1.8) + 3 * seg(q, 2.0, 2.6) });
function fire28(s, t, x) {
  const real = x.word("L29", "real") - x.t0;
  return frontFrame({ t, fire: true, z: 1 + 0.05 * ease(s / x.d), at: [560, 900], set: { swing: 12 * Math.sin(t * 2.4) }, kara: { slide: tk(s, [[0, 0.45], [0.3, 0.45], [1.8, 1]]), lift: 0.86 + 0.14 * seg(s, 0.4, 3.4), open: tk(s, [[0, 0.3], [real - 0.1, 0.42], [real + 0.75, 1]]), look: [0.12, 0.72], roll: hd28(s).roll, past: (q) => hd28(q - x.t0), swing: 9 * Math.exp(-1.2 * Math.max(0, s - 0.3)) * Math.sin(s * 6) },
    gul: { expr: ex(s, [[0, "frozen"], [real + 0.1, { name: "terror", mo: 0.05 }, 1.2]]), look: tk(s, [[0, [0, 0]], [2.3, [0, 0]], [3.3, [0.45, -1]]]), pitch: -4 * seg(s, 2.4, 3.6), tear: 0.2 + 0.8 * seg(s, 0.7, 2.0), wet: 0.8, idle: 0.3, blink: 0 } });
}
function fire29(s, t, x) {
  const u = clamp(s / x.d);
  return frontFrame({ t, fire: true, z: 1.05 + 0.05 * u * u, at: [560, 900], set: { swing: 12 * Math.sin(t * 2.4) }, kara: { slide: 1, lift: 1 - 0.88 * u ** 2.1, sink: 0, open: 1, look: [0, tk(s, [[0, 0.72], [0.16, 0]])], roll: hd28(9).roll - 2 * ease(u), past: () => ({ x: 470, y: 540, roll: -31 }), swing: 14 * u * Math.sin(s * 14) },
    gul: { expr: ex(s, [[0, { name: "terror", mo: 0.05 }], [0.12, { name: "terror", mo: 0.2, open: 1.36 }, 0.3]]), talk: 0.35 * x.talk("L30", t), look: tk(s, [[0, [0.45, -1]], [0.2, [0.1, -0.2]], [0.35, [0, 0]]]), pitch: lerp(-4, -9, ease(u)), dy: -10 * ease(u), tear: 1, wet: 0.8, idle: 0.2, blink: 0 } });
}

const SHOTS = { 15: run15, 16: near16, 17: hide17, 18: over18, 19: tears19, 20: ab(house20, prints20), 21: ab(gap21, door21), 22: fireside22, 23: wall23, 24: near24, 25: wall25, 26: rise26, 27: window27, 28: fire28, 29: fire29 };
export const HAS = Object.keys(SHOTS).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOTS[shot](x.s, t, x); }

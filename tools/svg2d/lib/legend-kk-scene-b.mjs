// Say "black" (Karakoncolos): THE FILM, shots 15-29 (the white-out, home, the fire, frame 0 again). SB (Opus 5.6), 24 Dec 2026. Motion typed from CLIP/SHOT-SPEC.md.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, weather, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   One function per framing, all pure: run15 near16 hide17 over18 tears19 house20 prints20 gap21 door21 fireside22 wall (23, 25) near24 rise26 window27 fireFrame (28, 29).
//   fireFrame(st) -> svg.  st = { t, z, at [x, y], gul: { bust options }, kara: { kara over options }, set: { room options } }      SAME places as frontFrame of legend-kk-scene-a.mjs (both from KP.VIEWS.FRONT / FIRE).
//   tk(t, [[time, value | [..]], ...]) eased track    seg(t, a, b) eased 0..1    ex(t, [[time, expr, dur], ...]) expression changes    breath(mouth, k, t, o) cloud    clumps(...) snow that falls from an edge
// ===================================================================
import * as KK from "./legend-kk-look.mjs";
import * as KP from "./legend-kk-plan.mjs";
import * as PP from "./legend-kk-people.mjs";
import { storm, flakes, farLight } from "./legend-kk-storm.mjs";
import { home, print } from "./legend-kk-home.mjs";
import { room } from "./legend-kk-room.mjs";
import { kara } from "./folklore/cast/kara.mjs";
import { shawlCloth } from "./folklore/cast/kk-shawl.mjs";
import { curve } from "./folklore/cast/kk-heads.mjs";
const { M, E, INK, clamp, lerp, mix, hash, uid } = KK, V = KP.VIEWS, f1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180;

// ---------------------------------------------------------------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
const lin = (t, a, b) => clamp((t - a) / (b - a)), outq = (u) => 1 - (1 - clamp(u)) ** 2.4;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const P = (view, w = "gul") => { const [x, y, k] = V[view].people[w]; return { x, y, k }; };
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
function run15(s, t, x) {
  const run = outq(s / 0.72), stop = seg(s, 0.42, 0.95), jolt = Math.sin(Math.PI * lin(s, 0.55, 1.0)) * (1 - lin(s, 0.55, 1.0)), k = 415, gx = lerp(-420, 445, run), gy = lerp(1115, 1045, stop);
  const v0 = x.at("L18") - x.t0, touch = seg(s, 1.35, 1.95), hear = seg(s, v0 + 0.15, v0 + 0.45), hx = gx + 0.17 * k, hy = gy + 0.36 * k;
  const g = PP.person("gul", { ...COLD, x: gx, y: gy, k, t, legs: false, pose: "run", step: 0.05 + run * 1.45, to: "stand", toU: stop, yaw: lerp(58, 30, seg(s, 0.6, 1.1)), headYaw: tk(s, [[0, 52], [0.6, 48], [v0 + 0.5, 30], [1.9, 26]]), roll: tk(s, [[0, 4], [0.6, 7], [0.95, -3], [1.4, 2], [2.4, 4]]), bow: 9 * (1 - stop) - 9 * jolt, pitch: tk(s, [[0, 3], [0.7, -5], [2.6, -2]]), look: tk(s, [[0, [0.7, -0.1]], [v0 + 0.3, [0.8, -0.15]], [1.0, [-0.5, -0.1]], [1.3, [-0.5, 0]], [1.7, [0.75, -0.1]]]), wind: -0.6 - 0.12 * Math.sin(t * 2.3),
    expr: ex(s, [[0, "afraid"], [0.45, "lipsShut", 0.15], [v0 + 0.55, "lipsShut"]]), hands: { L: { at: [lerp(gx - 0.75 * k, gx - 0.86 * k, stop), gy + lerp(1.35, 1.75, stop) * k + 40 * jolt], z: 0.5, pose: "relax", swing: 38 }, R: { at: [lerp(gx + 0.95 * k, hx, touch) + 0.25 * k * Math.sin(Math.PI * touch), lerp(gy + 1.6 * k - 60 * jolt, hy, touch)], z: lerp(0.5, 0.95, touch), pose: "relax", palm: touch > 0.5 ? undefined : undefined, swing: 34, aim: [lerp(0.4, -0.5, touch), lerp(0.7, -0.75, touch), 0.1] } } });
  void hear; const R = storm("WHITE", { t, skip: face({ x: gx, y: gy, k }, 1.15) }), br = breath(g.at.mouth ?? [gx + 60, gy + 90], k, s, { per: 0.95, life: 1.0, ph: 0.62, dir: [0.12, 0.1], a: 0.4, size: 0.6 });
  return push(1.02 + 0.05 * ease(s / x.d), [500, 900], R.back + g.svg + br + R.front, lerp(50, 0, seg(s, 0, 1)));
}
function near16(s, t, x) {
  const li = seg(s, 0.05, 0.55), see = seg(s, 0.2, 0.55), L = [835 + 14 * Math.sin(t * 2.4), 640], k = 520, g0 = { x: 470, y: 1075, k };
  const joy = ex(s, [[0, "lipsShut"], [0.18, "listening", 0.3], [0.85, "joy", 0.45], [x.d - 0.42, { name: "joy", mo: 0.17, open: 0.95 }, 0.34]]), up = seg(s, x.d - 0.5, x.d - 0.05);
  const g = PP.bust({ ...COLD, ...g0, y: g0.y - 14 * up, t, yaw: tk(s, [[0, 8], [0.15, 8], [0.7, 27], [2.2, 30]]), bodyYaw: 14, pitch: tk(s, [[0, 2], [0.6, -5], [2.2, -9]]), roll: tk(s, [[0, 2], [0.7, -3], [2.2, 2]]), look: tk(s, [[0, [0, 0]], [0.14, [0, 0]], [0.3, [0.8, -0.55]], [2.2, [0.7, -0.5]]]), expr: joy, wind: -0.5 - 0.1 * Math.sin(t * 2.1), light: 1, past: (q) => ({ x: g0.x, y: g0.y, roll: 0 }) });
  const R = storm("WHITE", { t, light: { at: L, a: li, swing: 12 * Math.sin(t * 2.4), r: lerp(150, 215, ease(s / x.d)) }, skip: face(g0, 1.2) }), e = g.at.eyeR ?? [600, 1050];
  return push(1 + 0.06 * ease(s / x.d), [620, 980], R.back + g.svg + warmth(e[0] + 40, e[1] + 90, 300, 330, 0.85 * see) + breath(g.at.mouth, k, s, { per: 1.05, ph: 0.5, life: 1.0, dir: [0.15, -0.1], a: 0.34, size: 0.6, t1: x.d - 0.5 }) + R.front);
}
function hide17(s, t, x) {
  const c0 = x.word("L20", "voice.") - x.t0, h0 = x.word("L20", "hid,") - x.t0 - 0.12, cover = lin(s, c0, c0 + 0.25), dr = lin(s, h0, h0 + 0.42), drop = 330 * dr ** 1.7 + 16 * Math.sin(Math.PI * lin(s, h0 + 0.4, h0 + 0.65)), k = 470, g0 = { x: 520, y: 1000, k }, L = [885, 560];
  const g = PP.coverMouth({ ...COLD, ...g0, t, cover, drop, yaw: tk(s, [[0, 24], [0.45, 22], [0.75, 6], [h0 + 0.5, 0], [2.9, 0], [3.3, 14]]), pitch: tk(s, [[0, -6], [0.8, 2], [h0 + 0.4, -3]]), roll: tk(s, [[0, 2], [c0 + 0.2, -3], [h0 + 0.3, 4], [2.6, 0]]), look: tk(s, [[0, [0.7, -0.4]], [c0, [0.7, -0.4]], [c0 + 0.12, [0, 0]], [h0 - 0.1, [0.1, 0.1]], [h0 + 0.7, [0, 0]], [h0 + 0.95, [-0.8, -0.2]], [2.95, [-0.8, -0.2]], [3.12, [0.85, -0.35]]]), expr: ex(s, [[0, { name: "joy", mo: 0.17, open: 0.95 }], [c0 - 0.28, "frozen", 0.2], [c0 + 0.02, "lipsShut", 0.12]]), tremble: 0.3 + 0.7 * seg(s, h0, h0 + 0.8), blink: s < h0 + 0.5 ? 0 : undefined });
  const bump = lin(s, h0 + 0.36, h0 + 0.4) , caps = [0, 1, 2, 3, 4, 5, 6].map((i) => [h0 + 0.36 + 0.16 * hash(i), 300 + i * 78 + 60 * hash(i + 9), 868, 6 + 15 * hash(i + 4) ** 2]);
  const R = storm("WHITE", { t, pile: true, light: { at: L, a: 0.8 * (1 - 0.5 * ease(s / x.d)), swing: 12 * Math.sin(t * 2.4), r: 120 }, skip: face({ ...g0, y: g0.y + drop }, 1.15) }); void bump;
  return push(1 + 0.08 * ease(s / x.d), [520, 1250], R.back + clumps(s, caps.slice(0, 3), { floor: () => 2100 }) + g.svg + clumps(s, caps.slice(3), { floor: () => 1130 + 0 * drop }) + R.front);
}
function over18(s, t, x) {
  const come = seg(s, -0.25, 1.0), bend = seg(s, 0.25, 1.15), v0 = x.at("L21") - x.t0, scr = lin(s, v0 + 0.1, x.d - 0.25), g0 = P("OVER"), hx = (u) => lerp(290, 800, ease(u)), sx = lerp(330, 0, come), sy = lerp(-170, 0, bend), hand = hx(scr);
  const S = PP.stormShape({ t, x: V.OVER.people.shape[0] + sx + 45 * scr, y: V.OVER.people.shape[1] - 25 + sy + 10 * Math.sin(s * 2), scrape: scr, x0: 290 + sx * 0.9, x1: 800, handY: 1000 - 120 * (1 - seg(s, 0.55, 1.05)), lantern: 0.8, swing: 9 * Math.sin(t * 2.4), wind: -0.62 - 0.12 * Math.sin(t * 3.1), lanternAt: [1.16, 0.52] });
  const g = PP.coverMouth({ ...COLD, ...g0, t, wind: -0.22, frost: 0.8, snowIn: lerp(0.8, 1, scr), pitch: tk(s, [[0, 0], [1.0, -9]]), yaw: tk(s, [[0, 12], [0.9, 6], [1.6, -8], [x.d, 10]]), roll: tk(s, [[0, 3], [1, 0]]), look: tk(s, [[0, [0.6, -0.4]], [0.3, [0.7, -0.8]], [1.2, [-0.25, -1]], [x.d, [0.5, -1]]]), expr: ex(s, [[0, "lipsShut"], [0.5, { name: "lipsShut", open: 1.42, bi: 0.056 }, 0.4]]), blink: 0, idle: 0.25, tremble: 0.8 });
  const fall = Array.from({ length: 40 }, (_, i) => { const u = (i + 0.5) / 40, tb = lerp(v0 + 0.15, x.d - 0.3, u), xx = hx(clamp((tb - v0 - 0.1) / (x.d - 0.35 - v0))); return [tb, xx + 50 * (hash(i) - 0.3), 1008, 7 + 13 * hash(i + 3) ** 2]; }), cr = (X) => { const d = (X - g0.x) / (0.5 * g0.k); return Math.abs(d) < 1 ? g0.y - 0.56 * g0.k * Math.sqrt(1 - d * d * 0.7) : 1720; };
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

const SHOTS = { 15: run15, 16: near16, 17: hide17, 18: over18, 19: tears19 };
export const HAS = Object.keys(SHOTS).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOTS[shot](x.s, t, x); }

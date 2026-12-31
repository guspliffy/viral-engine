// After you (Betobeto-san): THE STORM (28-36, open snow outside the village) and THE FALLING SNOW of every outdoor view. F (Opus), 23 Dec 2026. Truth: key-I7.
// ============================== USAGE ==============================
//   import * as ST from "./legend-bt-storm.mjs";   BT.resetIds(); BT.mood("storm") first. Screen px, pure in (t, numbers). t = board seconds.
//   storm(view, t, { home 0..1 (CHASE: warm light from in front of him falls on the snow), open 0..1 (ROAR: 0 = white-out, 1 = open; default 1), torn: true (ROAR: the white-out is torn snow with the night between: flakes, clods, streaks; it opens from claw: [x, y] first), cedar (s since a dark cedar showed up; it stays 0.3 s and goes), calm 0..1 (31b, 34b: the bands almost stand; one number per shot; they stop dead = pass a t that stands),
//                    lamp { x, y, r, a, gy (ground y) } (WHIRL: the lantern's pool while it still burns), prints: svg (on the ground, under figures), power = 1 })
//      -> { back (sky, far bands, drifts, ground, prints), mid (a band behind the figures' upper body, in front of the far drifts), front (bands and torn edges over the figures' feet and the picture's rims, never over heads), light (screen blend), at: { window (HIGH), post, vanish } }
//      order: back, mid, figures, front, fall(.., "front"), light, BT.grade() ..      views: WHIRL BEHIND ASIDE HIGH FREE NEXT STAMP CHASE SHAKE ROAR
//   fall(t, view, layer "back" | "front", { shot (number or "31b": its wind and strength come from the table WIND), skip: [{ x, y, rx, ry }] (faces: default = the heads of BP.VIEWS[view]), lamps: [{ x, y, r, col, k }], ground: [y0, y1] (it also blows along the ground there), wind, power (override), stops, seed, box }) -> svg
//      falling snow for EVERY outdoor view: "back" between set and people, "front" over them. Without shot = the first shot of that view.
//   windAt(shot) -> number (also for scarves, hair, icicles, smoke): 0.2 street, 0 at 6, 0.1 at 15 and 38, 0.9 from 28.   gust(s) -> 0..1.. for shot 3: s = seconds in the shot; fall(.., { shot: 3, gustT0 }) already blows.
import * as BT from "./legend-bt-look.mjs";
import * as BP from "./legend-bt-plan.mjs";
import { snow } from "./folklore/elements/weather.mjs";
import { D, TAU, f1, ss, F, S, poly, cv, shape } from "./legend-bt-props.mjs";
import { glow } from "./folklore/elements/core.mjs";
import { tube } from "./folklore/cast/kun-hands.mjs";
const { M, E, hash, lerp, clamp, mix } = BT;
//                shot: [wind, power]
export const WIND = { 1: [0.2, 0.62], 2: [0.2, 0.5], 3: [0.2, 0.6], 4: [0.2, 0.5], 5: [0.18, 0.5], 6: [0, 0.4], 7: [0.12, 0.45], 9: [0.2, 0.5], 10: [0.2, 0.45], 11: [0.18, 0.4], 13: [0.25, 0.45], 14: [0.25, 0.45], 15: [0.1, 0.18], 16: [0.15, 0.42], 17: [0.2, 0.45], 18: [0.35, 0.55], 19: [0.2, 0.55], 20: [0.12, 0.4], 21: [0.2, 0.45], 22: [0.15, 0.4], 23: [0.2, 0.45], 24: [0.2, 0.45], 25: [0.2, 0.45], 26: [0.25, 0.5], 27: [0.45, 0.65], 28: [0.9, 1], 29: [0.7, 0.8], 30: [0.8, 0.85], 31: [0.7, 0.8], "31b": [0.03, 0.4], "31c": [0.4, 0.6], 32: [0.85, 0.9], 33: [0.9, 0.95], 34: [0.25, 0.5], 35: [0.4, 0.6], 36: [1, 1], 38: [0.1, 0.42], 39: [0.12, 0.42], 40: [0.12, 0.4] };
const FIRST = { HOOK: 1, FEET: 2, EARF: 4, STEP: 5, MASKS: 7, ROAD: 6, RISE: 9, LONG: 10, CORNER: 11, KNOWS: 13, AFTER: 13, ABOVE: 14, BACK: 14, ROW: 15, FENCE: 16, FRONTH: 17, GRAB: 18, BREAK: 19, MANF: 20, HOOKL: 21, HANDS: 22, OPEN: 23, SNOWF: 24, SHOUT: 26, THROUGH: 27, WHIRL: 28, BEHIND: 29, ASIDE: 30, HIGH: 31, FREE: "31b", NEXT: "31c", STAMP: 32, CHASE: 33, SHAKE: 35, ROAR: 36, CUT: 38, GOES: 39, LAST: 40, WINDOW: 11, STICK: 7, PALM: 9 };
const rowOf = (shot) => WIND[shot] ?? WIND[parseInt(shot)] ?? [0.2, 0.5];
export const windAt = (shot) => rowOf(shot)[0];
export const gust = (s) => ss(0, 0.1, s) * (1 - ss(0.3, 0.7, s));
export function fall(t, view, layer = "back", o = {}) {
  const shot = o.shot ?? FIRST[view] ?? 1, [w, p] = rowOf(shot), H = Object.values(BP.VIEWS[view]?.heads ?? {}), g0 = o.gustT0;
  const wind = o.wind ?? (g0 != null ? [[g0, w], [g0 + 0.1, 1], [g0 + 0.32, 0.8], [g0 + 0.75, w]] : w);
  return snow(t, { layer, wind, power: o.power ?? p, seed: o.seed ?? 3 + (parseInt(shot) || 0), stops: o.stops, box: o.box, ground: o.ground, skip: o.skip ?? H.map((h) => ({ x: h.x, y: h.y, rx: h.k * 0.42, ry: h.k * 0.5 })), scene: { dark: M.night, light: M.snowL, lamps: o.lamps ?? [] } });
}
// ================================================================ THE OPEN SNOW
// per view: hor = the far edge of the plain, g = where the near ground begins, c = the eye the bands turn round, rx = how wide, n = far / mid / front bands, post, cedar x, dark 0..1 (sky behind pale ice), still = how far the ground is out of the picture
const SET = {
  WHIRL: { hor: 1150, g: 1420, c: [500, 1010], rx: 560, n: [6, 3, 3], post: [905, 1400, 1], cedar: 170, dark: 0.35 },
  BEHIND: { hor: 1090, g: 1470, c: [560, 930], rx: 640, n: [6, 3, 2], cedar: 930, dark: 0.75 },
  ASIDE: { hor: 1210, g: 1500, c: [430, 980], rx: 620, n: [6, 3, 3], post: [930, 1475, 1.15], cedar: 860, dark: 0.45 },
  FREE: { hor: 1420, g: 1700, c: [540, 940], rx: 700, n: [4, 1, 0], dark: 0.85, calm: 0.75 },
  NEXT: { hor: 1080, g: 1290, c: [420, 860], rx: 640, n: [5, 2, 1], dark: 0.4, calm: 0.35 },
  STAMP: { hor: 960, g: 1330, c: [420, 900], rx: 640, n: [6, 2, 2], post: [960, 1120, 0.7], cedar: 640, dark: 0.6 },
  CHASE: { hor: 900, g: 1380, c: [540, 760], rx: 600, n: [6, 3, 3], cedar: 150, dark: 0.7 },
  SHAKE: { hor: 1380, g: 1660, c: [540, 900], rx: 700, n: [5, 2, 1], dark: 0.85, calm: 0.4 },
  ROAR: { hor: 1330, g: 1600, c: [500, 820], rx: 640, n: [8, 3, 3], cedar: 960, dark: 1 },
};
const nz = (x, s) => { const i = Math.floor(x), v = x - i, u = v * v * (3 - 2 * v); return lerp(hash(i * 1.37 + s), hash((i + 1) * 1.37 + s), u) * 2 - 1; };
// one band of blown snow: a sheaf of torn strands on an arc round the eye; it is born thin, swells, travels, thins out
function band(t, i, q) {
  const T = 1.5 + 1.1 * hash(i * 3.1 + q.sd), c = t * q.sp / T + hash(i * 5.7 + q.sd), j = Math.floor(c), u = c - j, id = i * 7.3 + j * 3.9 + q.sd, k = Math.sin(Math.PI * u) ** 0.7; if (k < 0.04) return null;
  const R = lerp(q.R[0], q.R[1], (i + hash(id)) / q.n), a0 = (q.arc[0] + (q.arc[1] - q.arc[0]) * hash(id + 1)) * D + (u - 0.5) * 1.15, span = (0.7 + 0.75 * hash(id + 2)) * (0.6 + 0.4 * k), W0 = q.w * (0.45 + 0.8 * hash(id + 3)) * k, fl = q.flat ?? 0.62, tl = (hash(id + 4) - 0.5) * 0.22 - 0.1, ct = Math.cos(tl), st = Math.sin(tl);
  const at = (a, r) => { const X = Math.cos(a) * r * q.rx, Y = Math.sin(a) * r * q.rx * fl; return [q.c[0] + X * ct - Y * st, q.c[1] + X * st + Y * ct]; };
  const strand = (s0, s1, dr, w, sd) => { const P = Array.from({ length: 8 }, (_, e) => { const s = lerp(s0, s1, e / 7), wv = 0.018 * Math.sin(s * 9 + sd + t * 1.7); return at(a0 + span * s, R + dr * (1 - 0.35 * s) + wv); }); return tube(P, (s) => 0.6 + w * Math.sin(Math.PI * clamp(s * 0.96 + 0.02)) ** 0.8 * (0.75 + 0.35 * Math.sin(s * 11 + sd))); };
  const w = W0 / q.rx, B = strand(0, 1, 0, W0 * 0.62, id) + strand(0.16, 1.26, w * 0.62, W0 * 0.3, id + 1) + strand(-0.26, 0.7, -w * 0.6, W0 * 0.26, id + 2), L = strand(0.06, 0.8, -w * 0.2, W0 * 0.27, id + 3) + strand(0.44, 1.14, w * 0.42, W0 * 0.13, id + 4), H = strand(-0.4, 0.5, w * 1.0, Math.max(1.2, W0 * 0.045), id + 5) + strand(0.3, 1.45, -w * 0.95, Math.max(1.2, W0 * 0.05), id + 6);
  return { B, L, H, sh: strand(0.02, 1.08, w * 0.42, W0 * 0.6, id + 7) };
}
function bands(t, q, cB, cL, cS, a = 1) { let B = "", L = "", H = "", Z = ""; for (let i = 0; i < q.n; i++) { const b = band(t, i, q); if (b) { B += b.B; L += b.L; H += b.H; Z += b.sh; } } return F(Z, cS, 0.6 * a) + F(B, cB, 0.72 * a) + F(L, cL, 0.85 * a) + F(H, cL, 0.7 * a); }
// a ridge of drifted snow: base, the wind-cut lit crest, hollows in the lee
function ridge(y, am, sd, z, [b, l, d], o = {}) {
  const N = 13, top = Array.from({ length: N }, (_, i) => { const x = -80 + i * 103; return [x, y + am * (0.62 * Math.sin(x / (250 * z + 90) + sd * 2.1) + 0.5 * nz(x / (150 * z + 70), sd)) + (o.tilt ?? 0) * (x - 540)]; }), low = [...top].reverse();
  let s = F(cv([...top, [1200, 1990], [-120, 1990]]), b); const lit = low.map(([x, q], i) => [x, q + z * (6 + 46 * Math.max(0, nz(i * 0.9, sd + 5) + 0.35))]); s += F(cv([...top, ...lit]), l);
  let h = "", hl = ""; for (let i = 0; i < (o.h ?? 4); i++) { const e = 1 + Math.floor(hash(sd * 3 + i * 4.7) * (N - 4)), [x, q] = top[e], [x2, q2] = top[e + 2], dy = z * (52 + 80 * hash(sd + i)), w = z * (13 + 18 * hash(i + sd * 2)); h += cv([[x, q + dy], [x + 60, q + dy - w * 0.4], [(x + x2) / 2 + 40, (q + q2) / 2 + dy - w * 0.5], [x2 + 90, q2 + dy + w * 0.3], [x2, q2 + dy + w], [x + 80, q + dy + w * 0.9]]); hl += cv([[x + 30, q + dy + w * 1.1], [(x + x2) / 2 + 20, (q + q2) / 2 + dy + w * 1.3], [x2 + 60, q2 + dy + w * 0.8], [(x + x2) / 2 + 20, (q + q2) / 2 + dy + w * 1.75]]); }
  return s + F(h, d, 0.8) + F(hl, l, 0.85);
}
// the wind's hand on the near ground: scoops with a lit edge and a blue belly, near big, far small
function scoops(y0, y1, n, sd, [l, d, dd]) {
  let A = "", B = "", C = ""; for (let i = 0; i < n; i++) { const v = ((i + 0.6 * hash(sd + i)) / n) ** 1.25, y = lerp(y0, y1, v), z = 0.28 + 0.95 * v, x = -60 + 1200 * ((i * 0.618 + hash(sd * 2 + i) * 0.3) % 1), w = z * (110 + 150 * hash(i * 3 + sd)), h = z * (12 + 18 * hash(i * 5 + sd)), t = -h * 0.5; A += cv([[x - w, y], [x - w * 0.5, y - h * 0.8], [x + w * 0.1, y - h + t * 0.4], [x + w * 0.7, y - h * 0.5 + t], [x + w * 1.1, y + t], [x + w * 0.5, y + h * 0.35], [x - w * 0.3, y + h * 0.5]]); B += cv([[x - w * 0.72, y - h * 0.05], [x - w * 0.2, y - h * 0.45], [x + w * 0.4, y - h * 0.4 + t * 0.6], [x + w * 0.95, y + t * 0.9], [x + w * 0.4, y + h * 0.18], [x - w * 0.25, y + h * 0.3]]); C += cv([[x - w * 0.3, y - h * 0.16], [x + w * 0.2, y - h * 0.32 + t * 0.4], [x + w * 0.72, y - h * 0.12 + t * 0.8], [x + w * 0.2, y + h * 0.02]]); }
  return F(A, l, 0.95) + F(B, d) + F(C, dd, 0.75);
}
// snow that runs over the ground: long flat threads, thick and thin, faster the nearer
function runs(t, y0, y1, n, sp, sd, col, a) { let d = ""; for (let i = 0; i < n; i++) { const v = (i + 0.5) / n, y = lerp(y0, y1, v ** 1.2) + 10 * Math.sin(t * 1.3 + i), z = 0.3 + 1.0 * v, L = z * (210 + 330 * hash(i * 3.7 + sd)), W = 1080 + 2 * L, x = -L + (((hash(i * 7.1 + sd) * W + t * sp * z * (520 + 340 * hash(i + sd))) % W) + W) % W, w = z * (3 + 9 * hash(i * 5.3 + sd)); d += tube(Array.from({ length: 6 }, (_, e) => { const s = e / 5; return [x + (s - 0.5) * L, y + z * 9 * Math.sin(s * 6 + i * 2 + t * 3)]; }), (s) => 0.4 + w * Math.sin(Math.PI * clamp(s * 0.95 + 0.03)) ** 0.8 * (0.4 + 0.6 * s)); } return F(d, col, a); }
function post([x, y, k]) {      // two posts of a drowned fence, one rail, snow on their windward side
  const q = (P) => P.map(([a, b]) => [x + a * 100 * k, y + b * 100 * k]), lw = 6 * k; const one = (dx, h, ln) => shape(q([[dx - 0.3, 0.6], [dx - 0.27 + ln * 0.4, -h * 0.4], [dx - 0.26 + ln, -h], [dx - 0.02 + ln, -h - 0.09], [dx + 0.24 + ln, -h + 0.02], [dx + 0.27 + ln * 0.4, -h * 0.4], [dx + 0.32, 0.6]]), M.fence, F(cv(q([[dx + 0.06, 0.6], [dx + 0.08 + ln * 0.5, -h * 0.5], [dx + 0.05 + ln, -h - 0.1], [dx + 0.5 + ln, -h], [dx + 0.5, 0.6]])), M.fenceD) + S(cv(q([[dx - 0.12, 0.2], [dx - 0.1 + ln * 0.4, -h * 0.45], [dx - 0.13 + ln * 0.8, -h * 0.8]]), false), M.fenceD, lw * 0.6), lw), cap = (dx, h, ln) => shape(q([[dx - 0.4 + ln, -h + 0.12], [dx - 0.36 + ln, -h - 0.2], [dx - 0.06 + ln, -h - 0.36], [dx + 0.26 + ln, -h - 0.22], [dx + 0.36 + ln, -h + 0.06], [dx + 0.1 + ln, -h + 0.0], [dx - 0.12 + ln, -h + 0.14]]), M.snowL, F(cv(q([[dx - 0.1 + ln, -h + 0.2], [dx + 0.05 + ln, -h - 0.12], [dx + 0.5 + ln, -h - 0.3], [dx + 0.5 + ln, -h + 0.2]])), M.snowD), lw * 0.8);
  const rail = shape(q([[-2.5, -0.7], [-1.2, -1.02], [0.2, -1.3], [1.6, -1.56], [1.62, -1.36], [0.2, -1.08], [-1.2, -0.8], [-2.5, -0.46]]), M.fence, F(cv(q([[-2.5, -0.56], [-1.2, -0.88], [0.2, -1.16], [1.7, -1.42], [1.7, -1.2], [-2.5, -0.3]])), M.fenceD), lw), rs = shape(q([[-2.4, -0.7], [-1.6, -0.98], [-1.0, -1.08], [-0.42, -1.2], [-0.5, -1.02], [-1.0, -0.98], [-1.6, -0.82]]), M.snowL, "", lw * 0.7);
  return rail + rs + one(0, 1.85, 0.18) + cap(0, 1.85, 0.18) + one(-2.35, 1.25, -0.2) + cap(-2.35, 1.25, -0.2) + F(cv(q([[-3.2, 0.7], [-2.7, 0.14], [-2.2, -0.02], [-1.6, 0.2], [-0.7, 0.24], [-0.1, 0.0], [0.5, 0.22], [1.2, 0.7]])), M.snow) + F(cv(q([[-2.8, 0.24], [-2.3, 0.0], [-1.7, 0.2], [-0.8, 0.27], [-0.15, 0.02], [0.4, 0.2], [-0.1, 0.13], [-0.8, 0.4], [-1.7, 0.33], [-2.3, 0.12]])), M.snowL);
}
function cedar(x, y, s) {       // a dark cedar that stands there for a blink
  const a = ss(0, 0.05, s) * (1 - ss(0.2, 0.3, s)); if (a < 0.02) return ""; const L = [], R = [], sn = []; for (let i = 0; i < 9; i++) { const v = i / 9, w = 24 + 150 * v ** 0.85, Y = y - 900 + 880 * v; L.push([x - w * 0.42, Y + 20], [x - w * (0.9 + 0.3 * hash(i)), Y + 92 + 26 * hash(i * 3)]); R.push([x + w * 0.4, Y + 30], [x + w * (0.9 + 0.3 * hash(i + 9)), Y + 98 + 24 * hash(i * 5)]); sn.push(cv([[x - w * 0.5, Y + 34], [x - w * 1.0, Y + 86], [x - w * 0.5, Y + 70], [x - w * 0.1, Y + 60]])); }
  return `<g opacity="${f1(a * 0.9)}">` + F("M" + [[x, y - 960], ...R, [x + 40, y + 30], [x - 40, y + 30], ...L.reverse()].map((p) => p.map(f1).join(" ")).join("L") + "Z", M.pineD) + F(sn.join(""), M.snowD, 0.8) + "</g>";
}
// big masses of flying snow that hang into the picture at its rims: three torn tones
function rims(t, sp, sd, k) {
  const m = (cx, cy, r, s0, f) => cv(Array.from({ length: 13 }, (_, i) => { const a = i / 13 * TAU, q = r * f * (0.8 + 0.2 * nz(i * 1.3 + t * 0.9 * sp, s0) + 0.14 * Math.sin(a * 3 - t * 2.2 * sp + s0)); return [cx + Math.cos(a) * q * 1.5 + 18 * Math.sin(t * 1.1 * sp + s0), cy + Math.sin(a) * q * 0.62]; })); let A = "", B = "", C = "";
  for (const [x, y, r, s] of [[-70, 1880, 330, 1], [1130, 1900, 360, 2], [520, 2010, 330, 4]]) { A += m(x, y, r * k, s + sd, 1.12); B += m(x, y + 22, r * k, s + sd, 0.94); C += m(x, y + 52, r * k, s + sd, 0.72); }
  return F(A, M.snow, 0.55) + F(B, M.snowL, 0.8) + F(C, mix(M.snowL, "#ffffff", 0.55), 0.9);
}
const skyDark = (d) => [mix(M.night, M.ink, 0.12 + 0.3 * d), mix(M.night, M.ink, 0.04 + 0.12 * d), mix(M.night, M.night2, 0.5), M.night2];
export function storm(view, t, o = {}) {
  if (view === "HIGH") return high(t, o); const V = SET[view]; if (!V) throw new Error(`storm: no view "${view}" (have ${Object.keys(SET).join(", ")}, HIGH)`);
  const { hor, g, c, rx, n } = V, clm = clamp(o.calm ?? V.calm ?? 0), sp = 1 - 0.88 * clm, pw = clamp(o.power ?? 1) * (1 - 0.45 * clm), cW = mix(M.snowL, "#ffffff", 0.6), K = skyDark(V.dark), hm = clamp(o.home ?? 0), nn = n.map((q) => Math.round(q * pw + 0.2)), lp = o.lamp;
  // sky: dark above, three torn cloud edges down to the bright foot of the storm
  let back = F("M-90 -90H1170V2010H-90Z", K[0]); for (const [i, f] of [0.3, 0.58, 0.82].entries()) { const y = hor * f, am = 90 - i * 18; back += F(cv([...Array.from({ length: 10 }, (_, e) => { const x = -120 + e * 147; return [x, y + am * Math.sin(x / 260 + i * 2.2) + am * 0.8 * nz(x / 190 + t * 0.35 * sp * (i + 1), i * 7 + 2)]; }), [1200, 2000], [-120, 2000]]), K[i + 1]); }
  back += bands(t, { n: nn[0], c, rx, R: [0.72, 1.5], arc: [150, 400], w: 118, sp, sd: 3 }, M.night2, mix(M.snow, M.violet, 0.4), K[0], 0.9);
  if (o.cedar != null && V.cedar) back += cedar(V.cedar, hor + 60, o.cedar);
  // the plain: far ridge, middle drifts, near ground
  const far = [mix(M.snowD, M.night2, 0.35), mix(M.snow, M.snowD, 0.35), mix(M.snowD, M.night, 0.25)], mid = [mix(M.snow, M.snowD, 0.62), M.snow, M.snowD], ner = [mix(M.snow, M.snowD, 0.22), M.snowL, mix(M.snowD, M.snow, 0.3)], h1 = lerp(hor, g, 0.42);
  back += ridge(hor, 36, 2.3, 0.5, far, { h: 5 }) + runs(t, hor + 6, h1, 7, sp, 4, M.snowL, 0.55) + ridge(h1, 44, 5.1, 0.85, mid, { h: 5 }) + (V.post ? post(V.post) : "") + ridge(g, 56, 8.7, 1.25, ner, { h: 3 }) + scoops(g + 70, 1900, 13, 6, [cW, mix(M.snow, M.snowD, 0.45), M.snowD]);
  if (lp && (lp.a ?? 1) > 0.02) { const a = lp.a ?? 1, w = (m, sd) => cv(Array.from({ length: 14 }, (_, i) => { const e = i / 14 * TAU, r = lp.r * m * (0.9 + 0.16 * nz(i * 1.4, sd)); return [lp.x + Math.cos(e) * r, (lp.gy ?? lp.y + 60) + Math.sin(e) * r * 0.32]; })); back += F(w(1, 1), M.snowW, 0.55 * a) + F(w(0.66, 5), M.snowW, 0.8 * a) + F(w(0.36, 9), M.snowWL, 0.95 * a); }
  if (hm > 0.01) { const tongue = (m, sd, lift) => cv([[-140, 1990], ...Array.from({ length: 11 }, (_, i) => { const x = -120 + i * 132; return [x, 1960 - lift * hm * (0.7 + 0.22 * nz(i * 0.5, sd)) - 110 * hm * m * Math.cos((x - 540) / 400)]; }), [1220, 1990]]); back += F(tongue(1.2, 2, 560), mix(M.snowW, M.snowL, 0.5), 0.5 * hm) + F(tongue(1, 6, 360), M.snowW, 0.75 * hm) + F(tongue(0.8, 11, 190), M.snowWL, 0.9 * hm); }
  back += runs(t, h1 + 10, 1900, 12, sp, 9, cW, 0.8) + (o.prints ?? "");
  const mq = { n: nn[1], c: [c[0], c[1] + 40], rx, R: [0.8, 1.35], arc: [-15, 195], w: 112, sp: sp * 1.15, sd: 21 }, midS = nn[1] ? bands(t, mq, mix(M.snowD, M.snow, 0.4), M.snowL, M.night2, 0.85) : "";
  let front = nn[2] ? bands(t, { n: nn[2], c: [c[0], g - 60], rx: rx * 1.15, R: [0.85, 1.35], arc: [20, 110], w: 120, flat: 0.42, sp: sp * 1.4, sd: 40 }, M.snow, cW, M.snowD, 0.9) : ""; front += runs(t, 1640, 1915, 5, sp * 1.7, 30, "#ffffff", 0.85) + rims(t, sp, 3, 0.62 + 0.38 * pw - 0.3 * clm);
  if (view === "ROAR" && (o.open ?? 1) < 1) front += o.torn ? tornSnow(t, clamp(o.open ?? 1), c, o.claw) : whiteout(t, clamp(o.open ?? 1), c);
  const light = (hm > 0.01 ? glow(540, 2060, 1150, M.lit, 0.55 * hm, 0.8) : "") + (lp && (lp.a ?? 1) > 0.02 ? glow(lp.x, lp.y, lp.r * 1.5, M.lit, 0.45 * (lp.a ?? 1)) : "");
  return { back, mid: midS, front, light, at: { window: null, post: V.post ? V.post.slice(0, 2) : null, vanish: [c[0], hor] } };
}
// ROAR, torn: a wall of driven snow, never a flat white: dark night, torn rags in three blues and whites, hundreds of flakes, clods and ice splinters, all driven up and to the left out of the claw. open 0..1: every rag flies off on its own, those round the claw first
function tornSnow(t, op, [cx, cy], cl = [cx - 330, cy + 480]) {
  if (op > 0.985) return ""; const N1 = mix(M.night, M.ink, 0.25), cW = mix(M.snowL, "#ffffff", 0.6), T3 = [mix(M.snowDD, M.night2, 0.35), M.snowD, M.snow, M.snowL, cW], d = ["", "", "", "", ""], s0 = 0.12 + op;
  const n1 = (v) => Math.round(v), rag = (x, y, a, L, W, sd) => { const c = Math.cos(a), s = Math.sin(a), n = 8, U = [], V = []; for (let i = 0; i <= n; i++) { const u = i / n, b = -0.13 * Math.sin(u * PI2) * L, w = W * (Math.sin(PI2 * u ** 0.7) * 0.5 + 0.02) * (0.7 + 0.6 * hash(sd + i * 3.3)), jag = i % 2 ? 1 : 0.62, X = (u - 0.5) * L; U.push([x + X * c - (b - w * jag) * s, y + X * s + (b - w * jag) * c]); V.push([x + X * c - (b + w * (1.5 - jag)) * s, y + X * s + (b + w * (1.5 - jag)) * c]); } return "M" + [...U, ...V.reverse()].map((p) => `${n1(p[0])} ${n1(p[1])}`).join("L") + "Z"; };
  // the rags: long streaming tongues in a jittered grid, bent along the wind that whirls round the eye and turns fast; the night stays open between them
  const ex = lerp(cl[0], cx, 0.5), ey = lerp(cl[1], cy, 0.5), tw = 0.9 * op;
  for (let j = 0, i = 0; j < 14; j++) for (let q = 0; q < 8; q++, i++) { const h = (m) => hash(i * 2.31 + m * 7.7); if (h(9) < 0.14) continue; const bx = -260 + (q + 0.1 + 0.8 * h(1)) * 200, by = -240 + (j + 0.1 + 0.8 * h(2)) * 176, r0 = Math.hypot(bx - ex, by - ey), a0 = Math.atan2(by - ey, bx - ex), dc = Math.hypot(bx - cl[0], (by - cl[1]) * 0.8), go = clamp((op - 0.05 - Math.min(dc * 0.0005, r0 * 0.00055) - 0.12 * h(3)) / 0.32); if (go >= 1) continue;
    const th = a0 + tw * (0.7 + 0.5 * h(5)) * 420 / (r0 + 260), r = r0 + go * go * 800 + op * 130 * h(4), a = th + 1.18 + 0.35 * (h(4) - 0.5), x = ex + Math.cos(th) * r, y = ey + Math.sin(th) * r, near = clamp(r0 / 420, 0.45, 1);
    d[Math.min(4, Math.floor(h(6) * 5))] += rag(x, y, a, (420 + 420 * h(7)) * near * (1 - 0.3 * go), (46 + 86 * h(8) ** 1.6) * near * (1 - 0.8 * go), i * 1.7); }
  // what is torn loose: clods, splinters of ice, flakes (they stay a little longer than the rags)
  let fk = "", cd = "", cs = "", ic = "", icl = ""; const left = clamp((1 - op) * 3);
  for (let i = 0; i < 330; i++) { const h = (m) => hash(i * 1.37 + m * 5.1), x0 = -60 + 1200 * h(1), y0 = -60 + 2040 * h(2), vx = x0 - cl[0] * 0.6 - cx * 0.4, vy = y0 - cl[1] * 0.6 - cy * 0.4, vl = Math.hypot(vx, vy) || 1, f = (0.4 + h(3)) * (op * 620 + s0 * 120), a = Math.atan2(vy, vx) + 0.75, x = x0 + Math.cos(a) * f, y = y0 + Math.sin(a) * f, z = (i < 46 ? 13 + 22 * h(4) : 3.5 + 7 * h(4)) * left; if (z < 1.2 || x < -60 || x > 1140 || y < -60 || y > 1980) continue;
    if (i < 46 && i % 2) { const L = z * 4.6, c = Math.cos(a), s = Math.sin(a), w = z * 0.42, P = (u, v) => `${n1(x + u * c - v * s)} ${n1(y + u * s + v * c)}`; ic += `M${P(-L / 2, 0)}L${P(-L * 0.1, w)}L${P(L / 2, w * 0.1)}L${P(L * 0.05, -w)}Z`; icl += `M${P(-L / 2, 0)}L${P(L / 2, w * 0.1)}L${P(L * 0.05, -w)}Z`; }
    else if (i < 46) { const c = Array.from({ length: 7 }, (_, k) => { const b = k / 7 * TAU, r = z * (0.75 + 0.5 * h(k + 9)); return [x + Math.cos(b) * r * 1.2, y + Math.sin(b) * r]; }); cd += "M" + c.map((p) => `${n1(p[0])} ${n1(p[1])}`).join("L") + "Z"; cs += "M" + c.map((p) => `${n1(lerp(x, p[0], 0.62) + z * 0.2)} ${n1(lerp(y, p[1], 0.55) + z * 0.36)}`).join("L") + "Z"; }
    else { const c = Math.cos(a) * z * (1.4 + 2 * h(6)), s = Math.sin(a) * z * (1.4 + 2 * h(6)); fk += `M${n1(x - c)} ${n1(y - s)}l${n1(c - s * 0.35)} ${n1(s + c * 0.35)}l${n1(c + s * 0.35)} ${n1(s - c * 0.35)}l${n1(-c + s * 0.35)} ${n1(-s - c * 0.35)}Z`; } }
  // the night behind it hides her; it tears open round the claw first, then up to the faces
  const hr = Math.max(0, op - 0.07) * 2700, hole = hr > 8 ? "M" + Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU + op * 1.4, r = hr * (i % 2 ? 0.72 : 1.12) * (0.85 + 0.3 * hash(i * 3.9)); return `${n1(cl[0] + 40 + Math.cos(a) * r)} ${n1(cl[1] - 40 + Math.sin(a) * r)}`; }).join("L") + "Z" : "";
  return (op < 0.48 ? `<path d="M-90 -90H1170V2010H-90Z${hole}" fill="${N1}" fill-rule="evenodd" opacity="${f1(clamp((0.5 - op) / 0.3))}"/>` : "") + d.map((p, i) => (p ? F(p, T3[i]) : "")).join("") + F(ic, M.iceD ?? M.snowDD) + F(icl, M.iceLL ?? cW) + S(cd, M.ink, 3) + F(cd, cW) + F(cs, M.snowD) + F(fk, "#ffffff");
}
const PI2 = Math.PI;
// ROAR: nothing but white, in three tones that turn; it opens from the eye outward like a wheel of flying snow: long curved tongues that draw back
function whiteout(t, op, [cx, cy]) {
  const e = op * op * (3 - 2 * op); if (e > 0.985) return ""; const cW = mix(M.snowL, "#ffffff", 0.7), R0 = 1750 * e, R1 = 2100, R = "M-90 -90H1170V2010H-90Z", turn = t * 1.0;
  const wheel = (n, m, sd, fat) => { let d = ""; for (let i = 0; i < n; i++) { const h = hash(i * 3.7 + sd), a0 = (i + 0.5 * h) / n * TAU + turn * (0.85 + 0.1 * (sd % 3)), r0 = R0 * m * (0.52 + 0.42 * hash(i * 5.3 + sd)) + 6, P = Array.from({ length: 8 }, (_, k) => { const s = (k / 7) ** 1.4, r = lerp(r0, R1, s), a = a0 - 1.25 * Math.log(r / (r0 + 90) + 0.3); return [cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r]; }); d += tube(P, (s) => { const r = lerp(r0, R1, s ** 1.4); return 2 + r * fat * TAU / n * clamp(s * 2.6) ** 0.8; }, { tip: false }); } return d; };
  const cover = (m) => { const r = R0 * m + 30, N = 20; return R + (e > 0.004 ? cv(Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return [cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r]; })) : ""); }, ring = (m, col) => `<path d="${cover(m)}" fill="${col}" fill-rule="evenodd"/>`;
  return `<g opacity="${f1(clamp((1 - e) * 5))}">` + F(wheel(11, 0.9, 2, 0.3), mix(M.snowD, M.snow, 0.4), 0.8) + ring(1.12, M.snow) + F(wheel(13, 1, 7, 0.36), M.snowL) + ring(1.5, M.snowL) + F(wheel(12, 1.25, 12, 0.2), mix(M.snow, M.snowL, 0.45)) + F(wheel(10, 1.12, 19, 0.24), cW) + F(wheel(9, 1.3, 25, 0.1), "#ffffff") + "</g>";
}
// HIGH: from up here the storm is a sea of turning snow; the village lies behind it, one warm window; Taro stands in the calm eye below
function high(t, o = {}) {
  const V = BP.VIEWS.HIGH, w = V.window, T = V.heads.taro, sp = 1 - 0.88 * clamp(o.calm ?? 0), cW = mix(M.snowL, "#ffffff", 0.6), K = skyDark(0.7), hy = 430;
  let s = F("M-90 -90H1170V2010H-90Z", K[0]) + F(cv([[-120, 210], [160, 170], [420, 235], [700, 160], [960, 220], [1200, 150], [1200, 900], [-120, 900]]), K[1]) + F(cv([[-120, 345], [140, 320], [420, 365], [760, 300], [1200, 350], [1200, 900], [-120, 900]]), K[2]);
  const hill = (P, c0, c1) => F(cv([...P, [1200, 900], [-120, 900]]), c0) + F(cv([...P, ...[...P].reverse().map(([x, y], i) => [x, y + 10 + 18 * hash(i * 3 + 1)])]), c1); s += hill([[-120, 420], [60, 350], [220, 300], [380, 372], [560, 398], [760, 340], [930, 296], [1080, 356], [1200, 330]], M.hill, M.snowD) + hill([[-120, 500], [120, 470], [360, 486], [620, 458], [860, 470], [1200, 440]], mix(M.snowD, M.night2, 0.4), M.snow);
  // the roofs: small, close together, heavy snow; one window is lit
  const hut = (x, y, k, lit) => { const q = (P) => P.map(([a, b]) => [x + a * k, y + b * k]), lw = 3.6; let r = shape(poly(q([[-0.8, 0], [-0.78, -0.62], [0.78, -0.64], [0.8, 0.02]])), M.house, F(cv(q([[0.1, 0.1], [0.14, -0.7], [0.9, -0.7], [0.9, 0.1]])), M.houseD) + (lit ? "" : F(cv(q([[-0.42, -0.1], [-0.42, -0.42], [-0.06, -0.42], [-0.06, -0.1]])), M.paperN, 0.6)), lw); r += shape(q([[-1.3, -0.3], [-1.24, -0.46], [-0.72, -0.9], [-0.22, -1.32], [0.02, -1.42], [0.24, -1.33], [0.74, -0.92], [1.26, -0.48], [1.32, -0.3], [0.62, -0.46], [0, -0.44], [-0.6, -0.46]]), M.snowL, F(cv(q([[0.1, -1.6], [0.36, -1.2], [0.5, -0.8], [0.44, -0.4], [1.4, -0.3], [1.0, -1.2]])), M.snowD) + F(cv(q([[-1.2, -0.36], [-0.6, -0.68], [0, -0.64], [0.6, -0.68], [1.2, -0.36], [0.6, -0.4], [-0.6, -0.4]])), M.snow), lw); return r; };
  s += hut(560, 512, 40) + hut(638, 536, 52) + hut(986, 520, 50) + hut(1062, 560, 62); const hw = w.w, hx = w.x, hyy = w.y; s += (() => { const q = (P) => P.map(([a, b]) => [hx + a * hw, hyy + b * hw]), lw = 4.5; return shape(poly(q([[-1.24, 0.95], [-1.2, -0.62], [1.18, -0.64], [1.22, 0.96]])), M.house, F(cv(q([[0.62, 0.9], [0.66, -0.8], [1.3, -0.8], [1.3, 0.9]])), M.houseD) + S(["-0.86", "-0.62", "0.72", "0.92"].map((a) => poly(q([[+a, -0.6], [+a + 0.02, 0.8]]), false)).join(""), M.houseD, 3), lw) + shape(poly(q([[-0.5, 0.36], [-0.49, -0.36], [0.5, -0.38], [0.49, 0.36]])), M.lit, F(cv(q([[-0.36, 0.3], [-0.3, -0.24], [0.2, -0.3], [0.32, 0.26]])), M.litL), lw) + S(poly(q([[0, -0.38], [0, 0.36]]), false) + poly(q([[-0.5, 0.0], [0.5, -0.01]]), false), M.frameD, 3) + shape(q([[-1.62, -0.3], [-1.6, -0.5], [-0.9, -1.24], [-0.24, -1.92], [0.02, -2.02], [0.28, -1.92], [0.94, -1.26], [1.62, -0.52], [1.66, -0.32], [0.95, -0.5], [0, -0.46], [-0.95, -0.5]]), M.snowL, F(cv(q([[0.2, -2.2], [0.44, -1.6], [0.62, -1.0], [0.6, -0.4], [2, -0.3], [1.3, -1.4]])), M.snowD) + F(cv(q([[-1.6, -0.36], [-0.9, -0.76], [0, -0.7], [0.9, -0.76], [1.6, -0.36], [0.9, -0.46], [-0.9, -0.46]])), M.snow) + F(cv(q([[-0.5, -0.44], [0, -0.6], [0.5, -0.46], [0, -0.5]])), M.snowW, 0.9), lw); })();
  s += F(cv([[hx - 190, 668], [hx - 60, 628], [hx + 90, 628], [hx + 210, 672], [hx + 60, 712], [hx - 90, 708]]), M.snowW, 0.6) + F(cv([[hx - 90, 660], [hx, 634], [hx + 90, 640], [hx + 110, 672], [hx, 690]]), M.snowWL, 0.8);
  // the plain falls away toward us; the sea of snow between
  s += ridge(690, 22, 3.4, 0.5, [mix(M.snow, M.snowD, 0.6), M.snow, M.snowD], { h: 4 }) + ridge(1010, 34, 6.2, 0.8, [mix(M.snow, M.snowD, 0.4), M.snowL, mix(M.snowD, M.snow, 0.2)], { h: 5 }) + ridge(1540, 40, 9.4, 1.1, [mix(M.snow, M.snowD, 0.15), cW, M.snowD], { h: 3 }) + scoops(1120, 1890, 12, 8, [cW, mix(M.snow, M.snowD, 0.4), M.snowD]);
  const eye = [T.x, T.y + 150]; s += F(cv(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, r = 190 * (0.92 + 0.12 * nz(i * 1.3, 4)); return [eye[0] + Math.cos(a) * r * 1.25, eye[1] + Math.sin(a) * r * 0.4]; })), M.snowD, 0.55) + (o.prints ?? "");
  s += bands(t, { n: 7, c: [600, 900], rx: 640, R: [0.35, 1.25], arc: [0, 360], w: 150, flat: 0.26, sp, sd: 14 }, M.snow, cW, M.snowD, 0.95) + bands(t, { n: 6, c: eye, rx: 470, R: [0.75, 1.5], arc: [140, 400], w: 110, flat: 0.36, sp: sp * 1.1, sd: 33 }, M.snowL, "#ffffff", M.snowD, 0.95);
  const front = bands(t, { n: 4, c: eye, rx: 560, R: [0.8, 1.45], arc: [30, 150], w: 130, flat: 0.42, sp: sp * 1.3, sd: 51 }, M.snowL, "#ffffff", M.snowD, 0.95) + rims(t, sp, 7, 0.8);
  return { back: s, mid: "", front, light: glow(hx, hyy, 210, M.lit, 0.6, 0.8), at: { window: [hx, hyy], post: null, vanish: [600, hy] } };
}

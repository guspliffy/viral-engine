// After you (Betobeto-san): THE STORM (28-36, open snow outside the village) and THE FALLING SNOW of every outdoor view. F (Opus), 23 Dec 2026. Truth: key-I7.
// ============================== USAGE ==============================
//   import * as ST from "./legend-bt-storm.mjs";   BT.resetIds(); BT.mood("storm") first. Screen px, pure in (t, numbers). t = board seconds.
//   storm(view, t, { home 0..1 (CHASE: warm light from in front of him falls on the snow), open 0..1 (ROAR: 0 = white-out, 1 = open; default 1), cedar (s since a dark cedar showed up; it stays 0.3 s and goes), calm 0..1 (31b, 34b: the bands almost stand),
//                    lamp { x, y, r, a } (WHIRL: the lantern's pool while it still burns), prints: svg (on the ground, under figures), power = 1 })
//      -> { back (sky, far bands, drifts, ground, prints), mid (a band behind the figures' upper body, in front of the far drifts), front (bands and torn edges over the figures' feet and the picture's rims, never over heads), light (screen blend), at: { window (HIGH), post, vanish } }
//      order: back, mid, figures, front, fall(.., "front"), light, BT.grade() ..      views: WHIRL BEHIND ASIDE HIGH FREE NEXT STAMP CHASE SHAKE ROAR
//   fall(t, view, layer "back" | "front", { shot (number or "31b": its wind and strength come from the table WIND), skip: [{ x, y, rx, ry }] (faces: default = the heads of BP.VIEWS[view]), lamps: [{ x, y, r, col, k }], wind, power (override), stops, seed, box }) -> svg
//      falling snow for EVERY outdoor view: "back" between set and people, "front" over them. Without shot = the first shot of that view.
//   windAt(shot) -> number (also for scarves, hair, icicles, smoke): 0.2 street, 0 at 6, 0.1 at 15 and 38, 0.9 from 28.   gust(s) -> 0..1.. for shot 3: s = seconds in the shot; fall(.., { shot: 3, gustT0 }) already blows.
import * as BT from "./legend-bt-look.mjs";
import * as BP from "./legend-bt-plan.mjs";
import { snow } from "./folklore/elements/weather.mjs";
import { D, TAU, f1, ss, F, S, clipTo, poly, cv, G } from "./legend-bt-props.mjs";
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
  return snow(t, { layer, wind, power: o.power ?? p, seed: o.seed ?? 3 + (parseInt(shot) || 0), stops: o.stops, box: o.box, skip: o.skip ?? H.map((h) => ({ x: h.x, y: h.y, rx: h.k * 0.42, ry: h.k * 0.5 })), scene: { dark: M.night, light: M.snowL, lamps: o.lamps ?? [] } });
}
// ================================================================ THE OPEN SNOW
export function storm(view, t, o = {}) {
  const V = BP.VIEWS[view], gy = V.ground ?? 1480, back = F("M0 0H1080V1920H0Z", M.night2) + F(cv([[-60, gy - 330], [300, gy - 380], [700, gy - 320], [1140, gy - 390], [1140, 1980], [-60, 1980]]), M.snowD) + F(cv([[-60, gy - 120], [400, gy - 170], [800, gy - 110], [1140, gy - 150], [1140, 1980], [-60, 1980]]), M.snow) + (o.prints ?? "");
  return { back, mid: "", front: "", light: "", at: { window: V.window ? [V.window.x, V.window.y] : null } };
}

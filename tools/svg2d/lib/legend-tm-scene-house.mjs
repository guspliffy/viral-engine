// The wife who never eats: THE FULL PICTURES INSIDE THE HOUSE and their movement. Shots 1-8, 10-18, 22-24, 36-38. SH (Opus 5.6), 22 Dec 2026. Outdoors = legend-tm-scene-out.mjs.
// ============================== USAGE ==============================
//   import * as SH from "./legend-tm-scene-house.mjs";     SH.draw(shot, t, x) -> the picture body (the board adds defs, grade, vignette, grain, captions).   x = the board's kit { cues, talk(id, t), beat(t), framing, mood, moodB, moodU }.
//   SH.stateOf(shot, t, x) -> { fn, st }: fn = name of the framing in SH.FR, st = its plain numbers (keyed in SH.STATE). To polish a shot change its numbers in STATE; FR only puts the parts together.
//   FRAMINGS   beam (1, 7) · nose (2A, 5, 6) · top (2B, 3) · post (4) · hatch (8) · doorway10 (10A) · board (10B) · hearth (11A, 14, 18A) · foot (11B) · neck (12, 15) · bust (13A, 16, 17) · arm (13B) · fanDoor (18B) · empty (22) · beamAlone (23A) · down (23B, 24) · hug (23C) · coin (36, 37) · last (38)
//   All coordinates are screen px of the view WITHOUT its push; cam(...) moves room, people, props and light together as one picture (only 18A re-projects the room, because it is wider than the view).
//   Tools exported: keys (eased numbers), kp (eased point lists for strands: every entry the same number of points), exprAt (expression changes), drip (a falling drop), roomWith (a view with a few pieces of furniture moved).
// Pure functions of board time. No random, no clock. A strand built from a function of t trails by itself (tip 8 f after the root).
import * as TM from "./legend-tm-look.mjs";
import * as TP from "./legend-tm-plan.mjs";
import * as TR from "./legend-tm-room.mjs";
import * as TX from "./legend-tm-props.mjs";
import * as TI from "./legend-tm-iris.mjs";
import * as TO from "./legend-tm-outside.mjs";
import * as W from "./folklore/cast/two-mouths.mjs";
import { man, manRoot } from "./folklore/cast/tm-man.mjs";
const { M, E, lerp, clamp, hash, mix } = TM, TAU = Math.PI * 2, r1 = (v) => Math.round(v * 10) / 10, D = Math.PI / 180;

// ---------------------------------------------------------------- time tools
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ss = (a, b, t) => ease((t - a) / (b - a)), lin = (a, b, t) => clamp((t - a) / (b - a));
const seg = (t, L) => { if (t <= L[0][0]) return [L[0][1], L[0][1], 0]; for (let i = 1; i < L.length; i++) if (t <= L[i][0]) return [L[i - 1][1], L[i][1], ease((t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))]; const e = L[L.length - 1][1]; return [e, e, 0]; };
export const keys = (t, L) => { const [a, b, u] = seg(t, L); return lerp(a, b, u); };
export const kp = (t, L) => { const [a, b, u] = seg(t, L); return a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]); };
export const settle = (t, a, b, amt = 0.07) => { const u = (t - a) / (b - a); return u <= 0 ? 0 : u < 1 ? ease(u) * (1 + amt * ss(0.6, 1, u)) : 1 + amt * Math.exp(-(u - 1) * 3.2) * Math.cos((u - 1) * 3); };
const jolt = (t, t0, d = 0.35) => (t < t0 ? 0 : Math.exp(-(t - t0) / (d * 0.35)) * Math.cos((t - t0) * 42));
// exprAt(t, [["dread"], ["shock", 0.3, 0.12], ["crossEyed", 1.0, 0.2]]) -> { expr } or { mix }: [name, start, length]
export const exprAt = (t, L) => { let e = { expr: L[0][0] }, last = L[0][0]; for (const [n, a, d = 0.18] of L.slice(1)) { if (t < a) break; e = t < a + d ? { mix: { from: last, to: n, u: (t - a) / d } } : { expr: n }; last = n; } return e; };

// ---------------------------------------------------------------- picture tools
const cam = (s, z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => (z === 1 && !dx && !dy ? s : `<g transform="translate(${r1(px + dx)} ${r1(py + dy)}) scale(${Math.round(z * 1e4) / 1e4}) translate(${r1(-px)} ${r1(-py)})">${s}</g>`);
const G = (s, tr) => `<g transform="${tr}">${s}</g>`;
const blob = (x, y, rx, ry, seed = 1, N = 12) => TX.crv(Array.from({ length: N }, (_, i) => { const q = i / N * TAU, w = 1 + 0.14 * (hash(seed + i * 2.3) - 0.5); return [x + Math.cos(q) * rx * w, y + Math.sin(q) * ry * w]; }), true);
const contact = (x, y, rx, ry, op = 0.42, seed = 1) => [[1.16, 0.45], [0.88, 1]].map(([z, a]) => `<path d="${blob(x, y, rx * z, ry * z, seed)}" fill="${M.vig}" opacity="${r1(op * a * 100) / 100}"/>`).join("");
const clipBox = ([x0, y0, x1, y1], s) => { const id = TM.uid("w"); return `<clipPath id="${id}"><path d="M${x0},${y0}H${x1}V${y1}H${x0}Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const clipD = (d, s) => { const id = TM.uid("w"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
// one drop of sweat: x, y = its middle, r = half width, tall = stretch, ang
export const drip = (x, y, r, tall = 1.45, ang = 0) => { const h = r * tall, d = TX.crv([[0, -h * 1.35], [r * 0.42, -h * 0.5], [r, h * 0.28], [r * 0.62, h * 0.92], [0, h], [-r * 0.62, h * 0.92], [-r, h * 0.28], [-r * 0.42, -h * 0.5]], true); return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)})"><path d="${d}" fill="${M.sweat}" stroke="${E.ink}" stroke-width="${r1(Math.max(3, r * 0.22))}" stroke-linejoin="round"/><path d="${TX.crv([[-r * 0.45, h * 0.1], [-r * 0.4, h * 0.5], [-r * 0.1, h * 0.7]])}" fill="none" stroke="${E.white}" stroke-width="${r1(r * 0.26)}" stroke-linecap="round"/></g>`; };
export const roomWith = (view, set, t, o = {}) => { const v = TP.VIEWS[view], old = v.set; v.set = { ...old, ...set }; try { return TR.room(view, t, o); } finally { v.set = old; } };
// tipOn(f): the tip is exactly where f says at t (taps, touches); without it the tip trails 8 f behind
const tipOn = (f) => (tt) => Object.assign(f(tt), { hold: true });
const st = (p, t, k, o = {}) => W.strand(p, t, { k, ...o });
const all = (w) => w.back + (w.mid ?? "") + w.front + w.hands;
// the strand's end curls once over what it holds: a short piece in front of it
const curl = (p, k, t, w = 0.2, seed = 12) => W.strand(W.along(Object.assign([[p[0] - 0.24 * k, p[1] - 0.02 * k], [p[0] - 0.02 * k, p[1] + 0.1 * k], [p[0] + 0.24 * k, p[1] - 0.06 * k]], { hold: true })), t, { k, w, tip: w * 0.5, seed, closed: true, amp: 0.1 });
// knife: 1 = the edge is in the board, exactly on the beat; it stays 3 f, lifts, falls
export const chop = (t) => { const q = ((t / 0.5) % 1 + 1) % 1; return q < 0.16 ? 1 : q < 0.6 ? 1 - ease((q - 0.16) / 0.44) : q < 0.72 ? 0 : Math.pow((q - 0.72) / 0.28, 2); };
const rimHim = (light = 1) => ({ light, rim: E.rim });
const beatPh = (t) => { const q = t / 0.5 + 1e-6; return q - Math.floor(q); };

export const FR = {}, STATE = {};
// ================================================================ BEAM: he on the beam, she and her crown mouth under him (1, 7)
const HERX = 432, HERY = 1778, HERK = 250;
FR.beam = (s) => {
  const { t } = s, R = TR.room("BEAM", t, s.room), k = HERK, w = W.wife("kneel", { x: HERX, y: HERY, k, t, mouth: { w: 325, ...s.mouth }, head: s.herHead, lean: s.herLean ?? 0 }), H = man("beamLie", { x: 606, y: 457, k: 285, t, ...rimHim(-1), ...s.him }), at = w.at, S = s.strands?.({ R, w, H, k }) ?? {};
  let p = R.back + R.mid + contact(HERX + 10, HERY + 4, 330, 34, 0.5, 3) + (S.behind ?? "") + w.back + (S.mid ?? "") + w.mid + w.front + w.hands + (S.over ?? "");
  p += H.back + R.beam + H.front + R.box + H.hands + R.fish + (S.top ?? "") + (s.extra?.({ R, w, H }) ?? "") + R.front + R.light;
  return cam(p, s.z, s.at, s.dx, s.dy);
};
STATE[1] = (t, x) => {
  const out = ss(0.1, 0.34, t), ballP = (tt) => { const b = [[0, [392, 852]], [0.1, [470, 905]], [0.2, [474, 900]], [0.42, [372, 838]], [2.3, [378, 846]], [2.5, [420, 865]]], [a, c, u] = seg(tt, b), sw = ss(0.4, 0.8, tt); return [lerp(a[0], c[0], u) + sw * 9 * Math.sin(tt * 2.4), lerp(a[1], c[1], u) + sw * 11 * Math.sin(tt * 3.1 + 1)]; };
  const mouth = t < 0.1 ? { open: 1 - 0.95 * ease(t / 0.1) } : t < 2.3 ? { chew: beatPh(t), chewAmp: 0.62 } : { open: 0.03 + 0.7 * ss(2.3, 2.5, t) };
  return { fn: "beam", st: { t, z: lerp(1, 1.045, ss(0.4, 2.5, t)), at: [560, 985], mouth: { ...mouth, tilt: 3 * Math.sin(TAU * t) }, herHead: { expr: "calm", smile: 0 }, herLean: 0.8 * Math.sin(TAU * t),
    him: { noseDrop: 0, sweat: 2, head: { yaw: 0, pitch: 25, ...exprAt(t, [["dread"], ["shock", 0.3, 0.13], ["crossEyed", 1.0, 0.2]]), look: [0, keys(t, [[0, 0.75], [1.0, 0.7], [1.2, 1]])], blink: 0, dy: 0.012 * jolt(t, 0.3, 0.3) } }, room: { barrel: 0.9 },
    strands: ({ w, k }) => {
      const q = w.at.roots, ball = ballP(t), bf = (tt) => { const b = ballP(tt); return Object.assign([[q[0][0] + 10, q[0][1]], [372, 1088], [272, 1030], [250, 925], [300, 838], [b[0] - 12, b[1] - 10]], { hold: true }); };
      const sc = (tt) => W.scoop({ root: [q[2][0] - 20, q[2][1] - 30], at: [905, 1385], k: 230, u: 0.5 - 0.4 * Math.cos(TAU * (tt - 0.15)) }), bx = 218 + 8 * Math.sin(t * 2), by = 1352 + 5 * Math.sin(t * 2.6);
      const bowlS = Object.assign([[540, 1190], [410, 1262], [255, 1240], [128, 1268], [92, 1350], [140, 1404], [bx - 8, by + 6]], { hold: true }), fr = Object.assign([[540, 1100], [690, 1010], [800, 930], [828, 830], [762, 775], [700, 815]], {});
      const bite = t < 0.1 ? 0 : 0.42;
      return { behind: st((tt) => [[q[1][0] - 30, q[1][1] + 30], [700, 1010 + 12 * Math.sin(tt * 2.1)], [796, 930 + 14 * Math.sin(tt * 2.1)], [820 + 10 * Math.sin(tt * 1.7), 826], [764, 768 + 12 * Math.sin(tt * 2)], [704, 806 + 16 * Math.sin(tt * 2.3)]], t, 230, { seed: 4, w: 0.36 }) + st(sc, t, 230, { seed: 9, w: 0.36 }) + st(bowlS, t, 230, { seed: 12, w: 0.3 }) + TX.bowl({ x: bx, y: by, k: 10.2, tilt: 0.28, turn: 40 * Math.sin(t * 1.4) }).svg + curl([bx, by - 8], 230, t, 0.17) + st(bf, t, 230, { seed: 1, w: 0.34 }),
        over: TX.riceBall({ x: ball[0], y: ball[1], k: 13.2, bite, ang: -20 + 6 * Math.sin(t * 2.2) }).svg + curl([ball[0] - 24, ball[1] + 22], 170, t, 0.2, 5) };
    },
    extra: ({ w, H }) => { const g = keys(t, [[0, 0.45], [1.2, 0.55], [2.4, 1]]), tr = ss(1.2, 1.6, t) * Math.sin(t * 41) * 2.2, rr = lerp(9, 21, g), n0 = H.at.nose; let s = drip(n0.x + tr, n0.y + rr * 1.5, rr, 1.45 + 0.15 * g, tr); const m = w.at.crownMouth.bite; for (let b = 0; b < 5; b++) for (let i = 0; i < 3; i++) { const q = t - b * 0.5 - 0.05 - i * 0.045; if (q < 0 || q > 0.75) continue; const vx = -70 - 130 * hash(b * 7 + i), vy = -260 - 120 * hash(b * 3 + i); s += G(TX.grains({ x: 0, y: 0, k: 15, n: 2, w: 1.4, seed: b * 5 + i }).svg ?? TX.grains({ x: 0, y: 0, k: 15, n: 2, w: 1.4, seed: b * 5 + i }), `translate(${r1(m[0] - 60 + vx * q)} ${r1(m[1] + vy * q + 1500 * q * q)}) rotate(${r1(q * 500)})`); } return s; } } };
};
STATE[7] = (t) => {
  const turn = 14.2, sink = 0.87 * ss(14.62, 15.05, t), scr = (t - 13) * 1.6;
  return { fn: "beam", st: { t, z: lerp(1, 1.035, ss(13, 15.5, t)), at: [640, 1000], room: { barrel: 0, tip: 1, scrape: t < 14 ? scr % 1 : 0.6 }, mouth: { open: keys(t, [[13, 0.12], [14.2, 0.1], [15.1, 0.72]]), tilt: -9 * ss(14.2, 14.9, t), smile: 0.5 * ss(14.4, 15, t) }, herHead: { expr: "calm" },
    him: { sink, sweat: 2, head: { yaw: 0, pitch: 25, ...exprAt(t, [["relief"], ["dread", 13.5, 0.25], ["panic", 14.5, 0.12]]), look: [keys(t, [[13.2, 0], [13.45, 0.75], [14.3, 0.7], [14.48, 0]]), 0.85], blink: t < 13.2 ? undefined : 0 } },
    strands: ({ R, w }) => {
      const q = w.at.roots, c = R.at("barrelRim"), tip = (tt) => [c.x + 62 * Math.cos(TAU * (tt - 13) * 1.6), c.y + 40 + 26 * Math.sin(TAU * (tt - 13) * 1.6)];
      const end = [[430, 716], [548, 762], [702, 752], [846, 702]], sway = (i, tt) => 9 * Math.sin(tt * 2.6 + i * 1.7);
      const A = (tt) => { const p = tip(Math.min(tt, 14)); return kp(tt, [[14.0, [[640, 1180], [760, 1075], [872, 1090], [c.x - 10, c.y - 90], p]], [14.45, [[640, 1180], [770, 1060], [880, 990], [930, 960], [965, 1010]]], [15.2, [[640, 1180], [800, 1090], [930, 960], [930, 810], [end[3][0] + sway(3, tt), end[3][1]]]]]); };
      const B = (tt) => kp(tt, [[14.25, [[630, 1080], [720, 1010], [800, 930], [800, 830], [740 + sway(2, tt), 800]]], [15.05, [[630, 1080], [710, 1000], [790, 930], [770, 830], [end[2][0] + sway(2, tt), end[2][1]]]]]);
      const C1 = (tt) => kp(tt, [[14.2, [[540, 1120], [370, 1090], [262, 1010], [238, 900], [300 + sway(0, tt), 830]]], [14.95, [[540, 1120], [370, 1080], [268, 980], [300, 820], [end[0][0] + sway(0, tt), end[0][1]]]]]);
      const D1 = (tt) => kp(tt, [[14.35, [[540, 1180], [400, 1255], [250, 1240], [140, 1290], [120 + sway(1, tt), 1380]]], [14.75, [[540, 1170], [380, 1180], [200, 1100], [140, 960], [200, 860]]], [15.3, [[540, 1150], [330, 1110], [170, 960], [330, 850], [end[1][0] - 20 + sway(1, tt), end[1][1] - 10]]]]);
      return { behind: st(B, t, 230, { seed: 4, w: 0.36 }) + st(C1, t, 230, { seed: 1, w: 0.36 }) + st(D1, t, 230, { seed: 12, w: 0.33 }), mid: st(A, t, 230, { seed: 9, w: 0.36 }) };
    } } };
};
// ================================================================ NOSE: his face over the beam (2A, 5, 6)
const NX = 572, NY = 1166, NK = 560;
FR.nose = (s) => {
  const { t } = s, R = TR.room("NOSE", t, { ...s.room, ...(s.fish ? { fishSkip: 1 } : {}) }), f = R.at("fish"), F = s.fish ? TX.fish({ x: f.x + 44 + (s.fish.dx ?? 0), y: f.y + (s.fish.dy ?? 0), k: f.k * 1.0, ang: s.fish.ang ?? 0 }) : null, hand = s.fishHand != null ? { far: { E: [0.82, 0.12], a: lerp(178, 254, s.fishHand), wr: lerp(-8, 6, s.fishHand) + 58 * Math.sin(Math.PI * clamp(s.fishHand)), fore: 0.42 - 0.1 * Math.sin(Math.PI * clamp(s.fishHand)), hand: s.fishHand > 0.3 ? "flat" : "relax", cover: 1.42 } } : {};
  const H = man("beamLie", { x: NX, y: NY, k: NK, t, sink: 0.3, ...rimHim(-1), ...s.him, ...hand }), S = s.strands?.({ R, F, H }) ?? {};
  let p = R.back + R.mid + H.back + R.beam + H.front + R.box + H.hands + G(R.fish, "translate(44 0)") + (F && !s.fish.gone ? (S.back ?? "") + F.svg + (S.front ?? "") : "") + (S.over ?? "") + (s.extra?.({ R, H }) ?? "") + R.front + R.light;
  return cam(p, s.z, s.at);
};
STATE["2A"] = (t) => {
  const g = t - 2.8;
  return { fn: "nose", st: { t, z: lerp(1, 1.03, lin(2.5, 3.1, t)), at: [600, 1000], him: { sweat: 3, noseDrop: g < 0 ? 1 : 0, head: { yaw: 0, pitch: 25, ...exprAt(t, [["crossEyed"], ["shock", 2.84, 0.1]]), look: [0, g < 0 ? 0.9 : 1], blink: 0, dy: 0.01 * jolt(t, 2.82, 0.3) } },
    extra: ({ H }) => (g < 0 ? "" : drip(H.at.nose.x, H.at.nose.y + 60 + 5200 * g * g + 240 * g, 24, 1.45 + 2 * Math.min(0.3, g)) ) } };
};
const N5 = [-130, 1470];
STATE[5] = (t) => {
  const sw = (tt) => ss(9.2, 9.6, tt) * Math.sin((tt - 9.2) * 2.7);
  const f = (tt) => kp(tt, [[7.8, [N5, [-110, 1360], [-100, 1270], [-85, 1200], [-60, 1130]]], [8.18, [N5, [-70, 1180], [50, 930], [165, 800], [262, 818]]], [8.3, [N5, [-70, 1180], [50, 930], [165, 800], [256, 900]]], [8.52, [N5, [-70, 1170], [40, 900], [170, 770], [300, 800]]], [9.3, [N5, [-50, 1140], [90, 850], [310, 800], [500, 1006]]]]).map((p, i) => [p[0] + (i > 2 ? 14 * sw(tt) * (i - 2) : 0), p[1] + (i > 3 ? 18 * sw(tt + 0.4) : 0)]);
  const tip = f(t)[4];
  return { fn: "nose", st: { t, fishHand: 0, z: lerp(1, 1.03, ss(7.8, 9.3, t)), at: [500, 1000], him: { sweat: 3, head: { yaw: keys(t, [[7.9, 0], [8.2, -7], [9.3, -3]]), pitch: 22, ...exprAt(t, [["dread"], ["held", 8.45, 0.22]]), look: [clamp((tip[0] - 600) / 330, -1, 1), clamp((tip[1] - 850) / 300, -0.4, 0.9)], blink: 0, dx: -0.0 + 0.03 * ss(8.9, 9.25, t) } },
    strands: () => ({ over: contact(250, 1158, 190, 14, 0.2, 4) + st(tipOn(f), t, 300, { w: 0.42, tip: 0.13, seed: 7 }) }) } };
};
STATE[6] = (t, x) => {
  const c = x.cues, pull = c.fishPull, g = t - pull, push = settle(t, 10.05, 10.6, 0.06) * (1 - ss(11.0, 11.4, t)), ang = 15 * settle(t, 10.12, 10.62, 0.08) + (t > 10.8 ? 3 * jolt(t, 10.8, 0.5) : 0), dy = g > 0 ? 260 * g + 5200 * g * g : -0 + 16 * ss(11.2, 11.4, t), gone = dy > 1500, back = ss(12.4, 12.75, t);
  const f = (tt) => { const s6 = Math.sin((tt - 9.2) * 2.7) * (1 - ss(10.0, 10.3, tt)); return kp(tt, [[10.12, [N5, [-50, 1140], [90, 850], [310 + 14 * s6, 800], [500 + 28 * s6, 1006]]], [10.62, [N5, [30, 1400], [340, 1390], [660, 1310], [748, 1090]]], [10.8, [N5, [30, 1400], [340, 1390], [670, 1290], [800, 985]]]]); };
  return { fn: "nose", st: { t, z: 1, at: [600, 1000], fish: { ang: gone ? 0 : ang + (g > 0 ? 40 * g : 0), dy: g > 0 ? dy : 0, gone }, fishHand: gone ? 0 : push,
    him: { sweat: 2, sink: lerp(0.3, 0.17, back), head: { yaw: keys(t, [[10, -3], [10.35, 12], [11.45, 12], [11.8, 0]]), pitch: lerp(22, 26, back), roll: -4 * back, ...exprAt(t, [["held"], ["relief", 12.4, 0.25]]), look: [keys(t, [[10.0, -0.4], [10.14, 0.7], [11.4, 0.75], [11.6, 0], [12.4, 0]]), keys(t, [[10, 0.6], [10.2, 0.1], [11.4, 0.3], [11.6, 1], [12.4, 0.4]])], blink: t < 11.9 ? 0 : undefined } },
    strands: ({ F }) => {
      if (gone) return {};
      if (t < 10.85) return { over: st(tipOn(f), t, 300, { w: 0.42, tip: 0.13, seed: 7 }) };
      const m = F.at.mid, u = lin(10.85, 11.34, t), root = [N5[0] + (g > 0 ? 0.25 * dy : 0), N5[1] + (g > 0 ? dy * 1.1 : 60 * ss(11.15, 11.4, t))], wr = W.wrap({ root, box: { x: m.x, y: m.y, w: 380, h: 128, rot: -90 + ang }, k: 300, t, u, w: 0.34, turns: 1.5, pitch: 118, via: [root[0] + 640, root[1] - 40], ...(g > 0 ? {} : { from: f(10.85) }), seed: 7 });
      return { back: wr.back, front: wr.front };
    } } };
};
// ================================================================ TOP: straight down on her (2B, 3)
FR.top = (s) => {
  const { t } = s, R = TR.room("TOP", t, {}), w = W.wife("top", { x: 540, y: 1050, k: 330, t: s.tw ?? t, mouth: { w: 640, ...s.mouth }, head: s.head }), a = s.amp ?? 1, tt = s.tw ?? t, ball = [858 + 6 * Math.sin(tt * 2) * a, 742 + s.lift];
  const S = (p, seed, o = {}) => st(p, tt, 300, { seed, amp: a, w: 0.4, ...o });
  const strands = S([[760, 960], [900, 940], [985, 850], [960, 740], [870, 735]].map((q, i) => (i > 2 ? [q[0], q[1] + s.lift] : q)), 3), left = S([[330, 930], [170, 900], [70, 780], [110, 640], [230, 610 + s.lift]], 6), low = S([[330, 1170], [170, 1230], [70, 1360], [110, 1490], [220, 1500 + s.lift]], 11, { w: 0.34 }), up = S([[600, 800], [660, 660], [610, 540], [500, 520 + s.lift * 0.5]], 14, { w: 0.34 });
  let p = R.back + R.mid + contact(560, 1370, 420, 330, 0.45, 9) + left + low + up + strands + all(w) + TX.riceBall({ x: ball[0], y: ball[1], k: 15, bite: 0.3 }).svg + curl([ball[0] + 14, ball[1] + 12], 200, tt, 0.2, 5) + (s.extra?.({ w }) ?? "") + R.front + R.light;
  return cam(p, s.z, s.at);
};
STATE["2B"] = (t, x) => {
  const L = x.cues.dropLand, u = lin(3.1, L, t), q = t - L, r = 21 / lerp(0.13, 1, Math.pow(u, 0.7)), ty = 1078;
  return { fn: "top", st: { t, tw: t < L ? t : L + 0.25 * (1 - Math.exp(-(t - L) * 6)), z: lerp(1, 1.03, ss(3.1, 5.5, t)), at: [540, 1100], lift: keys(t, [[3.1, 40], [L, -10]]), mouth: { open: t < L ? 0.35 + 0.65 * ss(3.08, 3.27, t) : 1 - 0.34 * Math.exp(-q * 5) * ss(0, 0.05, q) - 0.1 * ss(0.2, 0.7, q) + 0.05 * jolt(t, L, 0.4) }, head: { expr: "calm" },
    extra: () => { let s = ""; if (q < 0) return drip(lerp(600, 540, u), lerp(560, ty, Math.pow(u, 1.2)), r, 1.25); if (q < 0.5) { for (let i = 0; i < 3; i++) { const a = (-90 + (i - 1) * 62) * D, z = q / 0.42; if (z < 1) s += drip(540 + Math.cos(a) * 120 * z, ty + Math.sin(a) * 105 * z + 120 * z * z, 13 * (1 - 0.6 * z), 1.3, (i - 1) * 50 * z); } } const w = 1 - 0.25 * ss(0, 0.6, q); return s + `<path d="${blob(540, ty + 6, 34 * w, 15 * w, 4)}" fill="${M.sweat}" stroke="${E.ink}" stroke-width="3"/><path d="${TX.crv([[522, ty + 2], [534, ty - 2], [548, ty]])}" fill="none" stroke="${E.white}" stroke-width="5" stroke-linecap="round"/>`; } } };
};
STATE[3] = (t, x) => {
  const [a, b] = x.cues.lick[0], lk = lin(a, b, t), sm = jolt(t, 4.42, 0.25);
  return { fn: "top", st: { t, tw: 3.55 + 0.3 * (t - 4), amp: 0.5, z: lerp(1.03, 1.085, ss(4, 5.5, t)), at: [540, 1100], lift: -10 + 26 * ss(4.45, 4.9, t), mouth: { open: t < b ? lerp(0.86, 0.3, ss(4, 4.12, t)) : lerp(0.3, 0.06, ss(b, b + 0.08, t)), lick: lk > 0 && lk < 1 ? lk : undefined, talk: x.talk("L02", t), smile: 0.35 * ss(5.2, 5.4, t) + 0.1 * sm }, head: { expr: "calm", smile: 0 } } };
};
// ================================================================ POST: a strand feels its way up (4)
FR.post = (s) => {
  const { t } = s, R = TR.room("POST", t, { box: false, over: { cy: TP.VIEWS.POST.cy + 130 } }), w = W.wife("far", { x: 286, y: 1990, k: 240, t, hair: "veil", mouth: { w: 236, ...s.mouth } }), H = man("beamLie", { x: 758, y: 694, k: 200, t, ...rimHim(-1), ...s.him });
  const box = TX.box({ x: 938, y: 702, k: 8.6, tilt: 0.1, turn: 26 }).svg, S = s.strands({ R, w });
  let p = R.back + R.mid + H.back + R.beam + H.front + box + H.hands + S.back + R.post + contact(286, 1960, 290, 26, 0.4, 2) + w.back + S.front + w.mid + w.front + w.hands + R.fish + R.front + R.light;
  return cam(p, s.z, s.at);
};
STATE[4] = (t) => {
  const pull = settle(t, 7.0, 7.3, 0.03), R0 = [330, 1330];
  const f = (tt) => kp(tt, [[5.5, [R0, [430, 1300], [452, 1230], [410, 1160], [340, 1150]]], [5.8, [R0, [300, 1180], [250, 1060], [320, 960], [400, 985]]], [5.9, [R0, [300, 1180], [250, 1060], [330, 955], [452, 1000]]], [6.12, [R0, [290, 1170], [235, 1030], [300, 900], [384, 890]]], [6.32, [R0, [290, 1170], [235, 1020], [310, 890], [400, 920]]], [6.4, [R0, [290, 1170], [235, 1020], [320, 880], [452, 935]]], [6.62, [R0, [290, 1170], [235, 1030], [310, 910], [414, 975]]]]);
  const kk = 250, wu = lin(6.62, 7.72, t);
  return { fn: "post", st: { t, z: lerp(1.0, 1.045, ss(5.5, 7.8, t)), at: [540, 1000], mouth: { open: keys(t, [[5.5, 0.2], [6.2, 0.55], [7.8, 0.85]]), tilt: 6 * Math.sin((t - 5.5) * 1.8) }, him: { sink: lerp(0.0, 0.8, pull), sweat: 0, head: { yaw: keys(t, [[5.6, 0], [5.95, -14], [7, -10]]), pitch: 25, ...exprAt(t, [["dread"], ["shock", 5.95, 0.12], ["held", 6.95, 0.15]]), look: [-0.75, 0.9], blink: 0 } },
    strands: () => {
      if (t < 6.62) return { back: "", front: st(tipOn(f), t, kk, { w: 0.42, tip: 0.13, seed: 3 }) };
      const wr = W.wrap({ root: R0, box: { x: 540, y: 960, w: 420, h: 206, rot: -90 }, k: kk, t, u: wu, w: 0.36, turns: 1.5, pitch: 190, via: [235, 1120], from: f(6.62), seed: 3 }); return { back: wr.back, front: wr.front };
    } } };
};
// ================================================================ HATCH: he slides out backwards, the box stays (8)
FR.hatch = (s) => {
  const { t } = s, R = TR.room("HATCH", t, {}), h = R.at("hole"), H = man("wriggle", { t, hole: [h.x, h.y - 10], ...s.him, rim: E.moonRim, light: 1 }), S = s.strands({ R, H }), box = G(R.box, `translate(${r1(s.boxDx)} ${r1(s.boxDx * -0.3)})`), hr = R.S.hole.r * h.k * 1.02;
  // once his shoulders are in the hole he is outside: the wall cuts him off and the beam is in front of him
  const p = s.outside ? R.back + R.mid + clipD(blob(h.x, h.y, hr, hr, 3, 20), H.back + H.front + H.hands) + R.beam + box + S + R.front + R.light : R.back + R.mid + H.back + R.beam + H.front + box + S + H.hands + R.front + R.light;
  return cam(p, s.z, s.at);
};
STATE[8] = (t, x) => {
  const p1 = x.cues.pull1, tug = settle(t, p1 - 0.04, p1 + 0.12, 0.1) * (1 - ss(16.36, 16.46, t)), wig = Math.sin(TAU * (t - 15.5) * 2.2) * (1 - ss(15.95, 16.1, t)), reach = ss(15.62, 15.95, t) * (1 - ss(16.42, 16.52, t));
  const go = ss(16.44, 16.74, t), down = Math.pow(lin(16.73, 16.97, t), 1.35), shove = 7 * Math.sin(TAU * t * 5) * ss(16.46, 16.5, t) * (1 - down), k = lerp(300, 152, go), X = 578 + 12 * tug + lerp(0, 232, go), Y = 1004 - 5 * tug + lerp(0, -92, go) + 5 * wig + shove + 330 * down;
  const lie = (tt) => kp(tt, [[15.5, [[-120, 1560], [-90, 1360], [-60, 1200], [-20, 1080], [30, 1010]]], [15.78, [[-120, 1560], [-60, 1260], [40, 1040], [160, 960], [290, 1000]]], [15.95, [[-120, 1560], [-60, 1300], [60, 1108], [206, 1050], [306, 1196]]]]);
  return { fn: "hatch", st: { t, outside: go > 0.985, z: lerp(1, 1.04, ss(15.5, 17, t)), at: [420, 1100], boxDx: 6 * tug, him: { x: X, y: Y, k, squirm: clamp(0.5 + 0.5 * wig), sweat: 1, handL: [lerp(lerp(440, X - 0.62 * k, go), 392 + 6 * tug, reach), lerp(lerp(1210, Y + 0.62 * k, go), 1150, reach)], handR: go > 0 ? [lerp(653, X + 0.5 * k, go), lerp(1204, Y + 0.62 * k, go)] : undefined, near: { hand: reach > 0.6 ? "fist" : "relax" }, head: { yaw: -14, pitch: 6, roll: -6 + 4 * tug, ...exprAt(t, [["dread"], ["torn", 16.1, 0.14], ["wantCry", 16.38, 0.16]]), look: [-0.85, 0.75], blink: 0 } },
    strands: () => st(tipOn(lie), t, 260, { w: 0.42, tip: 0.13, seed: 5, amp: 0.5 }) } };
};
// ================================================================ 10A: the door slides open by itself, she kneels in the light
FR.doorway10 = (s) => {
  const { t } = s, z = 190 / 235, over = { F: TP.VIEWS.HEARTH.F * z, cx: 470 + (TP.VIEWS.HEARTH.cx - 650) * z, cy: 1010 + (TP.VIEWS.HEARTH.cy - 865) * z };
  TM.mood("cosy"); const R = roomWith("HEARTH", { box: null }, t, { over, door: 0.3, knife: null, pot: false }), w = W.wife("doorway", { x: 470, y: 1527, k: 190, t, hair: "tied", ...s.her });
  let inside = R.back + R.mid + contact(470, 1530, 230, 24, 0.45, 5) + all(w) + R.front + R.light;
  TM.mood("moon"); const O = TO.outside("DOOR10", t, { door: { his: s.door } }), b = O.at("opening").box, H = man("overShoulder", { t, ...s.him, rim: s.door > 0.1 ? E.rim : E.moonRim, light: -1 });
  const p = O.back + (s.door > 0.005 ? clipBox([b[0] - 6, b[1] - 6, b[2] + 6, b[3] + 6], inside) : "") + O.mid + (s.door > 0.02 ? `<path d="M${r1(lerp(b[2], b[0], s.door))},${b[3]}L${b[2]},${b[3]}L1080,1990L${r1(lerp(b[2], b[0] - 160, s.door))},1990Z" fill="${E.halo}" opacity="${r1(16 * s.door) / 100}" style="mix-blend-mode:screen"/>` : "") + O.light + all(H) + O.front;
  TM.mood("cosy"); return cam(p, s.z, s.at);
};
STATE["10A"] = (t, x) => {
  const [a, b] = x.cues.doorOpen, u = settle(t, a, b, 0.02);
  return { fn: "doorway10", st: { t, door: clamp(u), z: lerp(1, 1.05, ss(19.4, 21.3, t)), at: [470, 1050], him: { x: 866, y: 950, k: 335, dark: 0.52, lean: -2 * ss(19.35, 19.6, t), head: { yaw: 150 - 8 * ss(19.3, 19.6, t), dy: 0.02 * jolt(t, 19.35, 0.4) } },
    her: { head: { expr: "sweet", smile: 0, yaw: 9, roll: 7 * settle(t, 20.35, 20.75), look: [0.4, 0], talk: x.talk("L06", t) }, bow: 0 } } };
};
// ================================================================ 10B: one bowl, the board as long as a man, the tub behind her
FR.board = (s) => {
  const { t } = s, k = 212, R = roomWith("HEARTH", { box: null, pot: null, pit: null, board: null, fish: null, cask: null, shelf: null, post: { x: 97, y: 5, r: 6 }, door: { x0: 30, x1: 91, h: 146 }, tub: { x: 170, y: 26, r: 66 }, mat: { x0: 78, x1: 262, y0: 140, y1: 236 } }, t, { fire: 1, door: 0.4 }), y0 = 1452;
  const w = W.wife("doorway", { x: 548, y: y0, k, t, hair: "tied", ...s.her }), B = TX.board({ x: 548, y: 1668, k: 6.7, tilt: 0.34, len: 146, w: 25 }), top = 1668 - 7 * 6.7, u = s.knife, gp = [872, top - 34 - 96 * (1 - u)];
  const root = [640, 1190], str = Object.assign([root, [770, 1090], [900, 1110], [985, 1230], [960, 1380 + (gp[1] - 1590) * 0.6], [gp[0] + 8, gp[1] - 4]], { hold: true });
  const tr = TX.tray({ x: 548, y: 1532, k: 9.2, tilt: 0.34 }), bo = TX.bowl({ x: tr.at.top.x, y: tr.at.top.y, k: 9.4, tilt: 0.34 }), stm = TX.steam({ x: bo.at.rim.x, y: bo.at.rim.y - 30, k: 9, t, a: 0.35 });
  let p = R.back + R.mid + st(str, t, 215, { w: 0.34, seed: 9, amp: 0.6 }) + contact(548, y0 + 4, 290, 30, 0.5, 5) + all(w) + contact(548, 1540, 190, 16, 0.4, 6) + tr.svg + bo.svg + (stm.svg ?? stm) + contact(548, 1682, 520, 30, 0.45, 7) + B.svg + TX.knife({ x: gp[0], y: gp[1], k: 7.6, ang: 22 * (1 - u), flip: true }).svg + curl([gp[0] + 12, gp[1]], 190, t, 0.18, 9) + R.front + R.light;
  return cam(p, s.z, s.at);
};
STATE["10B"] = (t, x) => ({ fn: "board", st: { t, knife: t < x.cues.knife[0] - 0.14 ? 0 : chop(t), z: lerp(1, 1.035, ss(21.3, 22.7, t)), at: [548, 1300], her: { bow: 0.55 * ss(21.72, 21.98, t) * (1 - ss(22.12, 22.42, t)), head: { expr: "sweet", smile: 0, look: [0, 0.1], talk: x.talk("L07", t) } } } });
// ================================================================ HEARTH: the dinner two-shot (11A, 14, 18A)
FR.hearth = (s) => {
  const { t } = s, R = TR.room("HEARTH", t, { ...s.room }), hx = s.hx ?? 89, wx = s.wx ?? 723, kn = s.room?.knife != null ? R.at("knife") : null;
  const H = man(s.pose ?? "hearth", { x: hx, y: 1469, k: 245, t, ...rimHim(1), ...s.him }), w = W.wife("hearth", { x: wx, y: 1489, k: 235, t, hair: "tied", ...s.her, ...(s.wipe ? { handL: [H.at.brow.x + s.wipe[0], H.at.brow.y + s.wipe[1]] } : {}) }), S = s.strands?.({ R, w, H }) ?? {};
  const bowl = s.bowl === false ? "" : TX.bowl({ x: H.at.far[0], y: H.at.far[1] + 4, k: 10.4, tilt: 0.24 }), cs = s.sticks === false ? "" : TX.chopsticks({ x: H.at.near[0], y: H.at.near[1], k: 10.1, ang: s.stickAng ?? -14, open: 0.25, grain: true });
  let p = R.back + R.mid + contact(hx + 20, 1474, 210, 26, 0.45, 4) + contact(wx, 1493, 260, 28, 0.45, 5);
  if (kn) { const g = [kn.x + 6, kn.y]; p += st(Object.assign([[w.at.roots[2][0] - 10, w.at.roots[2][1]], [900, 960], [1010, 1020], [1062, 1160], [g[0] + 26, g[1] - 90], g], { hold: true }), t, 220, { w: 0.34, seed: 9, amp: 0.6 }); }
  p += (S.behind ?? "") + H.back + w.back + H.front + (bowl.svg ?? "") + H.hands + (cs.svg ?? "") + (S.mid ?? "") + w.mid + w.front + w.hands + (S.over ?? "") + R.front + (kn ? curl([kn.x + 10, kn.y + 2], 180, t, 0.18, 9) : "") + R.light;
  return cam(p, s.z, s.at);
};
STATE["11A"] = (t, x) => {
  const up = settle(t, 22.85, 23.3, 0.05), tw = 0.012 * Math.sin(t * 19);
  return { fn: "hearth", st: { t, z: lerp(1.0, 1.045, ss(22.7, 25, t)), at: [150, 1000], room: { knife: chop(t), door: 0.5 }, stickAng: -24 + 3 * Math.sin(t * 5),
    him: { sweat: 1, near: { to: [lerp(296, 300, up) + 245 * tw, lerp(1090, 1006, up)], hand: "pinch" }, head: { yaw: 40, roll: 2 + 3 * settle(t, 23.5, 23.8), expr: "crampSmile", look: [keys(t, [[22.8, 0.2], [22.95, 0.85]]), -0.05], talk: x.talk("L08", t) } }, her: { head: { expr: "sweet", smile: 0, roll: -4 * settle(t, 23.8, 24.3), look: [-0.7, 0] } } } };
};
STATE[14] = (t, x) => {
  const [a, b] = x.cues.wipe, r = settle(t, a - 0.42, a, 0.04), bk = ss(b, b + 0.4, t), on = r * (1 - bk), rub = 20 * Math.sin((t - a) * TAU * 1.25) * ss(a, a + 0.15, t) * (1 - ss(b - 0.1, b, t));
  const shut = ss(a - 0.05, a + 0.1, t);
  return { fn: "hearth", st: { t, z: lerp(1.05, 1.1, ss(31.4, 33.6, t)), at: [60, 930], room: { door: 0.5 }, hx: 128 - 5 * on, wx: 712, wipe: [lerp(300, 34, r) + 120 * bk + 0.7 * rub, lerp(330, -92, r) + 190 * bk + 0.2 * rub],
    him: { sweat: 3 * (1 - 0.8 * ss(a + 0.2, b - 0.2, t)), near: { to: [318, 1080], hand: "pinch" }, head: { yaw: 40, roll: 1 + rub * 0.09, ...exprAt(t, [["crampSmile"], ["eyesShut", a - 0.06, 0.14], ["crampSmile", b + 0.1, 0.15]]), look: [0.9, -0.15], blink: shut && t < b ? 0 : undefined } },
    her: { lean: 7 * on, wet: ss(a + 0.35, b, t), mouth: { open: 0.4 * ss(a + 0.15, a + 0.5, t), smile: 0.4 }, head: { expr: "tender", smile: 0, look: [-0.7, -0.1], talk: x.talk("L11", t) } } } };
};
// 18A re-projects the room: wider than HEARTH
FR.wide = (s) => {
  const { t } = s, z = s.z, at = s.at, over0 = TP.push("HEARTH", z, at), over = { ...over0, cy: over0.cy + s.dy }, R = TR.room("HEARTH", t, { ...s.room, over }), Q = (x, y) => [at[0] + (x - at[0]) * z, at[1] + (y - at[1]) * z + s.dy];
  const [wx, wy] = Q(723, 1489), w = W.wife("hearth", { x: wx, y: wy, k: 235 * z, t, hair: "tied", ...s.her }), hk = 176, H = man("bowBack", { x: s.x0 + manRoot("bowBack", s.him.phase) * hk, y: s.y0, k: hk, t, ...rimHim(1), ...s.him }), b = TX.bowl({ x: (H.at.near[0] + H.at.far[0]) / 2 + 4, y: (H.at.near[1] + H.at.far[1]) / 2 + 4, k: 7.4, tilt: 0.22 });
  return R.back + R.mid + contact(H.at.foot[0] - 10, s.y0 + 2, 120, 15, 0.42, 4) + contact(wx, wy + 3, 220, 24, 0.45, 5) + H.back + H.front + b.svg + H.hands + all(w) + R.front + R.light;
};
STATE["18A"] = (t, x) => {
  const bow = keys(t, [[39.1, 0.18], [39.42, 0.15], [39.72, 1], [40.0, 0.62], [41.2, 0.72]]), ph = Math.max(0, t - 40.0) * 1.25 * ss(39.95, 40.3, t);
  return { fn: "wide", st: { t, z: lerp(0.86, 0.83, ss(39.1, 41.2, t)), at: [600, 1340], room: { door: 0.0, knife: undefined }, dy: 120, x0: 355, y0: 1482, him: { bow, phase: ph, sweat: 2, head: { yaw: 40, ...exprAt(t, [["crampSmile"]]), look: [0.8, 0.35], talk: x.talk("L14", t) } }, her: { head: { expr: "tooWide", smile: 1, look: [-0.9, -0.35], roll: -3 }, mouth: { open: 0.12 + 0.08 * Math.sin(t * 2), smile: 0.6 } } } };
};
// ================================================================ 11B: his bare foot, a strand on the floor
FR.foot = (s) => {
  const { t } = s, R = roomWith("HEARTH", { pot: null, board: null, box: null, pit: { x0: 128, x1: 190, y0: 250, y1: 306 } }, t, { over: TP.push("HEARTH", 1.35, [245, 1230]), fire: 1 }), H = man("hearth", { x: 334, y: 1602, k: 322, t, toe: s.toe, ...rimHim(1), ...s.him }), w = W.wife("hearth", { x: 1280, y: 1612, k: 296, t, hair: "tied", ...s.her }), b = TX.bowl({ x: H.at.far[0], y: H.at.far[1] + 5, k: 13.6, tilt: 0.24 }), cs = TX.chopsticks({ x: H.at.near[0], y: H.at.near[1], k: 13.2, ang: -14, open: 0.25, grain: true });
  let p = R.back + R.mid + contact(1200, 1616, 320, 30, 0.45, 5) + contact(340, 1610, 290, 30, 0.5, 4) + H.back + H.front + b.svg + H.hands + cs.svg + s.strandSh + st(s.strand, s.ts, 250, { w: 0.44, tip: 0.11, seed: 8, amp: 0.5 }) + all(w) + R.front + R.light;
  return cam(p, s.z, s.at);
};
STATE["11B"] = (t, x) => {
  const R0 = [1260, 1560], f = (tt) => kp(tt, [[25.0, [R0, [1080, 1640], [960, 1662], [830, 1640], [740, 1654]]], [25.2, [R0, [1080, 1640], [955, 1664], [820, 1640], [720, 1654]]], [25.86, [R0, [1010, 1652], [760, 1672], [500, 1650], [268, 1662]]], [26.36, [R0, [1010, 1652], [760, 1672], [500, 1650], [268, 1662]]], [26.6, [R0, [990, 1652], [710, 1674], [420, 1656], [138, 1630]]]]);
  const freeze = t < 25.9 ? t : t < 26.33 ? 25.9 : 25.9 + (t - 26.33), lk = [[25.0, [0.8, 0]], [25.12, [0.1, 1]], [25.84, [0.1, 1]], [25.94, [0.9, -0.05]], [26.24, [0.9, -0.05]], [26.34, [0.1, 1]], [26.72, [0.1, 1]], [26.8, [-0.8, 1]]], dn = keys(t, [[25.02, 0], [25.24, 1], [25.86, 1], [26.02, 0], [26.26, 0], [26.44, 1]]), [la, lb, lu] = seg(t, lk), tp = f(t);
  return { fn: "foot", st: { t, ts: freeze, strand: tipOn(f), strandSh: contact((tp[1][0] + tp[4][0]) / 2, 1684, Math.abs(tp[1][0] - tp[4][0]) / 2 + 20, 11, 0.3, 8), z: lerp(1, 1.035, ss(25, 27, t)), at: [860, 1500], toe: settle(t, 26.6, 26.7, 0.2),
    him: { sweat: 2, head: { yaw: lerp(42, 30, dn), pitch: 16 * dn, roll: 5 * dn, ...exprAt(t, [["crampSmile"], ["held", 26.64, 0.1]]), look: [lerp(la[0], lb[0], lu), lerp(la[1], lb[1], lu)], blink: 0 } }, her: { head: { expr: "sweet", smile: 0, look: [-0.8, 0], talk: x.talk("L09", t) } } } };
};
// ================================================================ NECK: behind her head (12, 15)
FR.neck = (s) => {
  const { t } = s, R = TR.room("NECK", t, { fire: 0.95 }), H = man("hearth", { x: 903, y: 1392, k: 130, flip: true, t, ...rimHim(-1), ...s.him }), b = TX.bowl({ x: H.at.far[0], y: H.at.far[1] + 3, k: 5.6, tilt: 0.2 }), w = W.wife("behind", { x: 540, y: 1202, k: 470, t, ...s.her });
  let p = R.back + contact(880, 1396, 110, 12, 0.4, 4) + H.back + H.front + b.svg + H.hands + (s.wind ?? "") + w.back; p = R.back + R.mid + contact(880, 1396, 110, 12, 0.4, 4) + H.back + H.front + b.svg + H.hands + (s.wind ?? "") + R.front + R.light + (s.wisps?.(w) ?? "") + all(w);
  return cam(p, s.z, s.at);
};
STATE[12] = (t, x) => {
  const B = x.cues.burp, q = t - B, puff = q < 0 ? 0 : Math.sin(Math.PI * clamp(q / 0.33)), bl = (a) => { const d = (t - a) * 30; return d < 0 || d > 6 ? 0 : d < 2.5 ? d / 2.5 : 1 - (d - 2.5) / 3.5; };
  const wind = q > 0.03 && q < 0.5 ? [0, 1, 2].map((i) => { const u = clamp((q - 0.03 - i * 0.03) / 0.36), x0 = lerp(640, 800, u), y0 = 940 + i * 46 + 40 * u; return TX.line(TX.crv([[x0 - 90, y0 - 6], [x0 - 40, y0 + 6], [x0 + 20, y0 - 4], [x0 + 46, y0 + 6]]), M.smoke, 9, 0.75 * Math.sin(Math.PI * u)); }).join("") : "";
  return { fn: "neck", st: { t, z: 1.0 + 0.004 * jolt(t, B, 0.3), at: [540, 1000], wind, him: { sweat: 1, lean: -5 * Math.sin(Math.PI * clamp((q - 0.08) / 0.5)), head: { yaw: -30, expr: "neutral", ...exprAt(t, [["crampSmile"], ["held", B + 0.08, 0.1]]), look: [-0.7, -0.35], blink: bl(27.82) + bl(28.08) } },
    her: { mouth: { open: 0, puff }, head: { roll: 0, dy: -0.01 * puff } }, wisps: (w) => { const c = w.at.crownMouth.centre; return [-3, -2, -1, 0, 1, 2, 3].map((i) => { const h = (0.1 + 0.34 * puff * (0.7 + 0.5 * hash(i + 9)) + 0.02 * Math.sin(t * 3 + i)) * 470, x0 = c[0] + i * 44, sp = i * (16 + 18 * puff); return st([[x0, c[1] + 40], [x0 + sp * 0.2, c[1] - h * 0.35], [x0 + sp * 0.7 + 8 * Math.sin(t * 9 + i * 2) * puff, c[1] - h * 0.72], [x0 + sp * 1.5, c[1] - h]], t, 300, { w: 0.085, tip: 0.012, seed: 30 + i, amp: 0.5, dim: true }); }).join(""); } } };
};
STATE[15] = (t, x) => {
  const [a, b] = x.cues.lick[1], lk = lin(a, b, t), c = [540, 832];
  const d = [keys(t, [[33.6, 0.34], [33.95, 0.05], [34.1, 0.0], [34.2, 0.02], [34.42, 0.13], [35.2, 0.12]]), keys(t, [[33.6, 0.42], [33.95, 0.03], [34.1, 0.0], [34.2, 0.02], [34.42, 0.05], [35.2, 0.06]])];
  return { fn: "neck", st: { t, z: lerp(1.2, 1.26, ss(33.6, 35.2, t)), at: [540, 850], him: { sweat: 1, head: { yaw: -30, expr: "crampSmile", look: [-0.2, 0.9] } }, her: { sleeve: { d }, wet: 1, mouth: { open: keys(t, [[34.05, 0], [34.28, 0.34], [b, 0.3], [b + 0.12, 0.04]]), lick: lk > 0 && lk < 1 ? lk : undefined, wet: 0.7 * ss(a, b, t), smile: 0.35 * ss(b + 0.1, b + 0.3, t) } } } };
};
// ================================================================ BUST: her face (13A, 16, 17)
FR.bust = (s) => {
  const { t } = s, R = TR.room("FACE", t, { fire: 1 }), w = W.wife("bust", { x: 540, y: 1000 + 0.4077 * s.k, k: s.k, t: s.tw ?? t, ...s.her }), n = w.at.neck, k = s.k;
  const shp = (z) => TX.crv([[-0.52, 1.5], [-0.5, 0.62], [-0.42, 0.36], [-0.2, 0.2], [-0.24, 0.0], [-0.4, -0.2], [-0.42, -0.56], [-0.26, -0.86], [0, -0.96], [0.26, -0.86], [0.42, -0.56], [0.4, -0.2], [0.24, 0.0], [0.2, 0.2], [0.42, 0.34], [0.66, 0.56], [0.74, 1.5]].map(([u, v]) => [n[0] + (0.3 + u * z) * k, n[1] + (-0.02 + v * z) * k]), true), sh = [1.13, 1.08, 1.03].map((z) => `<path d="${shp(z)}" fill="${M.vig}" opacity=".075"/>`).join("");
  const one = s.wisp ? st([[n[0] + 0.3 * k, n[1] - 0.8 * k], [n[0] + 0.52 * k, n[1] - 0.62 * k], [n[0] + (0.56 + 0.03 * Math.sin(t * 2.4)) * k, n[1] - 0.3 * k], [n[0] + (0.5 + 0.06 * Math.sin(t * 2.4 - 0.7)) * k, n[1] + 0.02 * k]], t, k, { w: 0.05, tip: 0.01, seed: 3, dim: true }) : "";
  return cam(R.back + R.mid + sh + one + all(w) + R.front + R.light, s.z, s.at);
};
STATE["13A"] = (t, x) => ({ fn: "bust", st: { t, k: 455, z: lerp(1, 1.04, ss(28.4, 29.9, t)), at: [540, 1000], her: { hair: "tied", head: { yaw: -16, pitch: 3 * settle(t, 28.95, 29.2), roll: -5 * settle(t, 28.5, 28.85), expr: "sweet", smile: 0, look: [-0.45, 0.05], talk: x.talk("L10", t) } } } });
STATE[16] = (t, x) => ({ fn: "bust", st: { t, tw: 35.3, wisp: true, k: 560, z: 1, at: [540, 1000], her: { breath: 0, hair: "tied", head: { yaw: 0, expr: "sweet", smile: 0, look: [0, 0], blink: 0, talk: 0 }, mouth: t < 35.62 ? null : { open: 0.42 * settle(t, 35.62, 35.84) * (1 - 0.45 * ss(36.62, 36.85, t)), talk: x.talk("L12", t), w: 420 } } } });
STATE[17] = (t, x) => { const s = ss(37.0, 37.8, t); return { fn: "bust", st: { t, wisp: true, k: 560, z: lerp(1, 1.06, ss(36.9, 39.1, t)), at: [540, 1000], her: { hair: "tied", head: { yaw: 0, roll: 3.5 * settle(t, 37.1, 37.6), ...(s <= 0 ? { expr: "sweet" } : s >= 1 ? { expr: "tooWide" } : { mix: { from: "sweet", to: "tooWide", u: lin(37.0, 37.8, t) } }), smile: s, look: [0, 0], blink: 0, talk: x.talk("L13", t) }, mouth: { open: 0.23 * (1 - ss(37.0, 37.3, t)) + 0.1, w: 420, smile: 0.6 * s } } } }; };
// ================================================================ 13B: his thin arm
FR.arm = (s) => {
  const { t } = s, R = TR.room("FACE", t, { fire: 1 }), H = man("armClose", { x: 300, y: 985, k: 400, t, ...rimHim(1), ...s.him }), S = s.strands((u) => { const p = H.at.fore.near(u); return Array.isArray(p) ? p : [p.x, p.y]; }, H), b = TX.bowl({ x: H.at.far[0] + 10, y: H.at.far[1] - 6, k: 17, tilt: 0.24 });
  return cam(R.back + R.mid + H.back + H.front + b.svg + S.back + H.hands + S.front + R.front + R.light, s.z, s.at);
};
STATE["13B"] = (t) => {
  const pv = (tt) => Math.max(...[30.2, 30.8].map((a) => ss(a - 0.13, a, tt) * (1 - ss(a + 0.12, a + 0.3, tt)))), pr = pv(t), up = settle(t, 29.9, 30.12, 0.05), to = [lerp(796, 822, up) + 3 * Math.sin(t * 2), lerp(1330, 1214, up) + 12 * pr + 4 * Math.sin(t * 2.3)];
  return { fn: "arm", st: { t, z: lerp(1, 1.04, ss(29.9, 31.4, t)), at: [500, 1100], him: { push: 1, press: pr, sweat: 2, near: { to, hand: "relax", wr: 10 }, far: { to: [590, 1610], hand: "cup" }, head: { yaw: 40, pitch: 14, roll: 9, expr: "crampSmile", look: [0.7, 0.95], blink: 0 } },
    strands: (f, H) => { const w0 = f(0.9), e = f(0.6), at = f(0.6), ang = Math.atan2(w0[1] - e[1], w0[0] - e[0]) / D, wr = W.wrap({ root: [1190, 1000], box: { x: w0[0], y: w0[1], w: 110, h: 74, rot: ang }, k: 300, t, u: 1, w: 0.2, turns: 1.4, pitch: 52, via: [w0[0] + 190, w0[1] - 110], seed: 6 });
      const g = (tt) => { const v = pv(tt), y = at[1] - 34 + (v * 34) - lerp(110, 0, v); return Object.assign([[1190, 560], [1040, 590], [at[0] + 270, 720], [at[0] + 110, y - 210], [at[0], y]], { hold: true }); };
      return { back: wr.back, front: wr.front + st(g, t, 330, { w: 0.34, tip: 0.14, seed: 2, amp: 0.4 }) }; } } };
};
// ================================================================ 18B: past his shoulder, all her hair rises; a strand opens the door
FR.fanDoor = (s) => {
  const { t } = s, R = roomWith("HEARTH", { pot: null, board: null, box: null, cask: null }, t, { door: s.door, fire: 0.8 }), d = R.at("door"), k = 222, w = W.wife("doorway", { x: 560, y: 1476, k, t, hair: "open", ...s.her }), H = man("overShoulder", { t, ...s.him, dark: 0.5, rim: E.rim, light: -1 });
  const fan = W.fan({ root: [560, 960], k, t, u: s.fan, n: 9, r: 2.05, w: 0.4 }), root = [470, 1010], e = [d.x, 960];
  let p = R.back + R.mid + contact(560, 1480, 300, 30, 0.5, 5) + fan + st(W.slide({ root, at: e, k: 200, side: -1 }), t, 215, { w: 0.34, tip: 0.13, seed: 6, amp: 0.6, len: s.reach }) + all(w) + R.front + R.light + all(H);
  return cam(p, s.z, s.at);
};
STATE["18B"] = (t, x) => { const [a, b] = x.cues.doorSlide, [f0, f1] = x.cues.fan; return { fn: "fanDoor", st: { t, door: 0.98 * ss(a, b, t), reach: lerp(0.5, 1, ss(41.2, 41.58, t)), fan: ss(f0, f1, t), z: lerp(1, 1.05, ss(41.2, 42.6, t)), at: [480, 1000], him: { x: 905, y: 1240, k: 400, lean: 0, head: { yaw: 152 + 14 * ss(41.75, 42.0, t), dy: 0.015 * jolt(t, 41.62, 0.4) } }, her: { fan: 0, mouth: null, head: { yaw: 8, roll: 6 * settle(t, 41.45, 41.8), expr: "tooWide", smile: 1, look: [0.5, 0], talk: x.talk("L15", t), blink: 0 } } } }; };
// ================================================================ EMPTY: the tub is gone (22)
FR.empty = (s) => {
  const { t } = s, R = TR.room("EMPTY", t, { tub: false }), H = man("tiptoe", { x: s.x, y: 1236, k: 118, flip: true, t, near: { hand: "fist" }, rim: E.moonRim, light: 1, ...s.him }), g = H.at.handL, sp = TI.sprig({ x: g[0], y: g[1], k: 150, ang: -16, t });
  return cam(R.back + R.mid + contact(s.x, 1240, 70, 9, 0.45, 3) + H.back + H.front + sp.svg + H.hands + R.front + R.light, s.z, s.at);
};
STATE[22] = (t) => { const ph = keys(t, [[52.42, 0], [53.08, 0.6], [53.18, 0.6], [53.98, 1.25]]); return { fn: "empty", st: { t, x: 1200 - manRoot("tiptoe", ph) * 118, z: lerp(1, 1.045, ss(52.4, 54.6, t)), at: [560, 940], him: { phase: ph, sweat: 0, head: { yaw: -46, ...exprAt(t, [["dread"], ["shock", 53.95, 0.15]]), look: [-0.9, keys(t, [[53.4, 0.3], [53.6, -0.2]])] } } } }; };
// ================================================================ 23A: alone on the beam with the box
const OY = 250;
FR.beamAlone = (s) => {
  const { t } = s, R = roomWith("BEAM", { barrel: null, pot: null, box: { x: 200.4 } }, t, { tub: false, box: false, door: 0.9, over: { cy: TP.VIEWS.BEAM.cy + OY } }), H = man("beamLie", { x: 402, y: 457 + OY, k: 285, t, ...rimHim(-1), ...s.him }), sp = s.sprig(H, R), g = TI.sprig({ k: 235, t, ...sp }).svg;
  // the box: lit by the open blue door, the one bright thing on the beam
  TM.mood("cosy"); const bx = TX.box({ x: 768, y: 471 + OY, k: 13.4, tilt: 0.2, turn: 26 }), glow = [1.5, 1.15, 0.85].map((z) => `<path d="${blob(768, 385 + OY, 210 * z, 150 * z, 7)}" fill="${M.paper}" opacity=".09" style="mix-blend-mode:screen"/>`).join(""); s.back();
  const rim = TX.line(TX.crv([[bx.at.lid.x - 118, bx.at.lid.y + 6], [bx.at.lid.x - 20, bx.at.lid.y - 8], [bx.at.lid.x + 88, bx.at.lid.y - 2]]), E.moonRim, 5, 0.0);
  return cam(R.back + R.mid + glow + H.back + R.beam + H.front + contact(768, 474 + OY, 130, 12, 0.5, 3) + bx.svg + rim + g + H.hands + R.fish + R.front + R.light, s.z, s.at);
};
STATE["23A"] = (t, x) => {
  const L = x.cues.irisSlip, lay = ss(55.3, 55.6, t), q = t - L, to = [lerp(588, 578, lay), lerp(352, 440, lay) + OY], reach = ss(55.7, 56.05, t), look = keys(t, [[54.66, 0.2], [54.78, 1], [55.05, 1], [55.17, 0.6], [55.6, 0.6], [55.74, 1]]);
  return { fn: "beamAlone", st: { t, back: () => TM.mood(x.mood, x.moodB, x.moodU), z: lerp(1.4, 1.47, ss(54.6, 56.2, t)), at: [548, 420], him: { sweat: 1, handR: [lerp(to[0], 650, reach), lerp(to[1], 415 + OY, reach)], far: { hand: t < 55.6 ? "fist" : "open" }, head: { yaw: lerp(8, 24, ss(54.7, 54.9, t)), pitch: 18, roll: 3, ...exprAt(t, [["dread"], ["shock", 54.76, 0.12], ["greedy", 55.68, 0.25]]), look: [look, keys(t, [[54.7, 0.2], [55.05, 0.1], [55.17, -0.1], [55.35, 0.0], [55.6, 0.6], [55.74, 0.1]])] } },
    sprig: () => (t < 55.6 ? { x: to[0], y: to[1], ang: lerp(4, 82, lay) } : { x: lerp(578, 560, ss(55.6, L, t)), y: 446 + OY + (q > 0 ? 3400 * q * q + 60 * q : 0), ang: 82 + 26 * ss(55.62, L, t) + (q > 0 ? 260 * q : 0) }) } };
};
// ================================================================ DOWN: the tub right under him (23B, 24)
FR.down = (s) => {
  const { t } = s, R = TR.room("BEAM", t, { tub: "under", tubLayer: true, box: false }), T = R.tub, i = s.inTub?.({ R }) ?? "", back = cam(R.back + R.mid + T.back + i + T.front + R.beam + (s.over?.({ R }) ?? "") + R.front + R.light, s.z, s.at); return back + (s.top ?? "");
};
const tubHair = (t, a = 1) => { let s = ""; for (let i = 0; i < 7; i++) { const q = i / 7 * TAU + 0.18 * Math.sin(t * 1.7 + i), r = 150 + 40 * hash(i); s += st([[540 + Math.cos(q) * 40, 1118 + Math.sin(q) * 34], [540 + Math.cos(q + 0.7) * r * 0.6, 1118 + Math.sin(q + 0.7) * r * 0.5], [540 + Math.cos(q + 1.3) * r, 1118 + Math.sin(q + 1.3) * r * 0.86], [540 + Math.cos(q + 1.9) * r * 0.9, 1118 + Math.sin(q + 1.9) * r * 0.78]], t, 150, { w: 0.42, seed: 60 + i, dim: true, len: a }); } return s; };
STATE["23B"] = (t, x) => {
  const L = x.cues.irisLand, u = lin(56.16, L, t), z = 1 / lerp(0.2, 1, Math.pow(u, 0.85)), q = t - L, b = q > 0 ? Math.abs(Math.sin(q * 11)) * Math.exp(-q * 7) * 26 : 0, sp = TI.sprig({ x: lerp(700, 566, u), y: lerp(120, 1180, Math.pow(u, 1.15)) - b, k: 165 * z, ang: 60 + 250 * u + (q > 0 ? 10 * Math.exp(-q * 6) * Math.sin(q * 20) : 0), t, still: true }).svg;
  return { fn: "down", st: { t, z: lerp(1, 1.06, ss(56.2, 57.3, t)), at: [540, 1110], inTub: () => (u >= 0.92 ? contact(560, 1186, 80, 16, 0.4, 3) + sp : ""), over: () => (u < 0.92 ? sp : "") } };
};
STATE[24] = (t, x) => {
  const g = x.cues.grab, B = x.cues.tubBoom, f = Math.pow(lin(g + 0.12, B, t), 1.7), k = 300 / lerp(1, 3.5, Math.pow(f, 0.6)), X = 540 + 10 * Math.sin(t * 5), Y = lerp(640, 1118, Math.pow(f, 0.75)), rot = lerp(34, 112, f), shut = Math.pow(lin(B - 0.16, B + 0.28, t), 1.4);   // the hair shoots in from all sides; the cut to the road comes before it closes (no black picture, 2 Jan 2027)
  const hair = (a) => [[-1, 0.3], [1, 0.2], [-0.4, 0.9], [0.5, 1]].map(([sx, w], i) => { const u = ss(58.6 + i * 0.03, g + 0.08 + i * 0.03, t); return st((tt) => [[540 + sx * 60, 1122], [540 + sx * lerp(210, 90, f), lerp(1000, 1130, f)], [X + sx * 1.0 * k, Y + (0.75 + 0.2 * w) * k], [X + sx * 0.66 * k, Y + 0.28 * k + i * 6], [X - sx * 0.2 * k, Y + (0.34 + 0.07 * i) * k], [X - sx * 0.66 * k, Y + (0.2 + 0.05 * i) * k]], t, lerp(300, 110, f), { w: 0.34, seed: 70 + i, len: u, amp: 0.6 }); }).join("");
  const fig = () => { const H = man("fall", { x: X, y: Y, k, rot, t, head: { ...exprAt(t, [["panic"]]), blink: 0 } }), b = H.at.box, bx = Array.isArray(b) ? b : [b.x, b.y]; return H.back + H.front + TX.box({ x: bx[0], y: bx[1] + 0.18 * k, k: k * 0.55 / 17, tilt: 0.75, turn: 10, ang: rot }).svg + H.hands + hair(); };
  const R0 = lerp(1500, 0, shut), ring = shut > 0 ? `<path fill-rule="evenodd" d="M-10,-10H1090V1930H-10Z${shut < 1 ? blob(540, 1110, Math.max(1, R0), Math.max(1, R0 * 0.95), 3, 18) : ""}" fill="${M.hairS}"/>` + (shut < 1 ? Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU + 0.3; return st([[540 + Math.cos(a) * (R0 + 1100), 1110 + Math.sin(a) * (R0 + 1100)], [540 + Math.cos(a + 0.2) * (R0 + 200), 1110 + Math.sin(a + 0.2) * (R0 + 200)], [540 + Math.cos(a + 0.5) * R0, 1110 + Math.sin(a + 0.5) * R0], [540 + Math.cos(a + 0.9) * R0 * 0.8, 1110 + Math.sin(a + 0.9) * R0 * 0.8]], t, 300, { w: 0.6, seed: 80 + i }); }).join("") : "") : "";
  return { fn: "down", st: { t, z: lerp(1, 1.5, ss(g, B + 0.2, t)), at: [540, 1110], inTub: () => tubHair(t) + (f > 0.8 ? fig() : ""), over: () => (f <= 0.8 ? fig() : ""), top: ring } };
};
// ================================================================ 23C: he hugs the box; the wood behind him is hair
FR.hug = (s) => {
  const { t } = s, R = TR.room("NOSE", t, { wallHair: true, box: false }), wh = R.wallHair, top = 1128, k = 292;
  let th = `<rect x="-20" y="-20" width="1120" height="1200" fill="${M.hairS}"/>`; for (let i = 0; i < 15; i++) { const x0 = -60 + i * 86, sw = 26 * Math.sin(t * 1.9 + i * 0.9) * s.move; th += st([[x0 - 120, -80], [x0 - 60 + sw, 240], [x0 + 20 - sw, 560], [x0 + 60 + sw * 1.3, 880], [x0 + 40 - sw, 1220]], t, 300, { w: 0.42 + 0.16 * hash(i), tip: 0.34, seed: 20 + i, amp: 0.6 + s.move, dim: i % 3 === 1 }); }
  let bm = `<rect x="-20" y="${top - 30}" width="1120" height="480" fill="${M.hairS}"/>`; for (let i = 1; i < 15; i += 2) { const x0 = -60 + i * 86, sw = 26 * Math.sin(t * 1.9 + i * 0.9) * s.move; th += W.brush([[x0 - 96 + sw * 0.5, 60], [x0 - 34 + sw, 240], [x0 + 6, 400], [x0 + 44 - sw, 560]], [1, 12, 10, 1], E.moonRim, 0.38) + W.brush([[x0 + 66 - sw * 0.5, 690], [x0 + 84 + sw, 840], [x0 + 74 + sw, 960]], [1, 9, 1], E.moonRim, 0.26); }
  for (let i = 0; i < 6; i++) { const y = top + 26 + i * 68, sw = 15 * Math.sin(t * 2.1 + i * 1.3) * s.move; bm += st([[-120, y + 20], [160, y - 14 + sw], [460, y + 16 - sw], [760, y - 12 + sw], [1200, y + 14]], t, 280, { w: 0.36, tip: 0.36, seed: 40 + i, amp: 0.5 + s.move }) + (i % 2 ? "" : W.brush([[60 + i * 40, y - 24 + sw * 0.6], [250 + i * 40, y - 32 + sw], [430 + i * 40, y - 14 - sw * 0.5]], [1, 11, 1], E.moonRim, 0.34)); }
  const H = man("hugBox", { x: 420, y: top + 12, k, t, ...rimHim(-1), ...s.him }), b = TX.box({ x: 420 + 0.98 * k + s.shake, y: top + 12 - 0.58 * k + Math.abs(s.shake) * 0.4, k: k / 24.2 * 1.6, tilt: 0.24, turn: 24, ang: s.shake * 0.5 });
  const lower = R.mid + `<rect x="0" y="${top + 380}" width="1080" height="500" fill="${E.ink}" opacity=".35"/>`;
  return cam(lower + th + G(clipBox([-20, top + 340, 1100, 1960], R.back + R.mid + `<rect width="1080" height="1920" fill="${M.hairS}" opacity=".72"/>`), "translate(0 0)") + bm + TX.line(TX.crv([[-30, top - 4], [300, top - 12], [700, top - 2], [1110, top - 10]]), E.ink, 12) + contact(430, top + 14, 260, 22, 0.55, 4) + H.back + H.front + b.svg + H.hands + s.extra(b) + R.light, s.z, s.at);
};
STATE["23C"] = (t, x) => {
  const r = x.cues.rattle, on = ss(r[0] - 0.03, r[0] + 0.03, t) * (1 - ss(r[1] - 0.1, r[1], t));
  return { fn: "hug", st: { t, move: lerp(0.35, 1.3, ss(57.3, 58.3, t)), shake: 6 * on * Math.sin((t - r[0]) * 46), z: lerp(1.17, 1.24, ss(57.3, 58.6, t)), at: [560, 760], him: { u: settle(t, 57.35, 57.72, 0.06), head: { yaw: 40, roll: 9 + 3 * Math.sin(t * 5) * ss(57.7, 57.9, t), ...exprAt(t, [["greedy"], ["relief", 57.55, 0.25]]) } }, extra: (b) => (on > 0.1 ? [0, 1, 2].map((i) => TX.line(TX.crv([[b.at.slot.x - 60 + i * 60, b.at.slot.y - 46], [b.at.slot.x - 68 + i * 68, b.at.slot.y - 78]]), M.coin, 8, on)).join("") : "") } };
};
// ================================================================ COIN: he counts (36, 37)
FR.coin = (s) => {
  const { t } = s, R = TR.room("COIN", t, { fire: 0.85 }), H = man("coin", { x: 373, y: 1484, k: 330, t, ...rimHim(1), ...s.him }), kc = 330 / 24.2 * 1.35, lap = H.at.lap, c = H.at.far, S = s.strands?.({ H, c }) ?? {};
  const hp = TX.heap({ x: lap[0] + 74, y: lap[1] - 4, k: kc, n: 17, w: 17 }), co = TX.coin({ x: c[0] + 10, y: c[1] - 20, k: kc * 1.15, tilt: 0.9, ang: s.coinAng ?? 0 }), fl = s.flying ? TX.coin({ k: kc * 1.1, tilt: 0.5, ...s.flying({ H, c, lap }) }).svg : "";
  return cam(R.back + R.mid + contact(390, 1490, 290, 32, 0.5, 4) + H.back + H.front + (S.behind ?? "") + hp.svg + (s.hold === false ? "" : co.svg) + fl + H.hands + (S.over ?? "") + R.front + R.light, s.z, s.at);
};
STATE[36] = (t, x) => {
  const stop = x.cues.handStop, up = [741, 1006], T0 = [90.25, 90.75, 91.25], q = T0.filter((a) => t >= a).length, a = T0[q - 1] ?? 0, d = t - a, dip = t < stop && q ? Math.pow(Math.sin(Math.PI * clamp(d / 0.48)), 2) : 0, last = keys(t, [[91.45, 0], [stop, 0.3]]);
  return { fn: "coin", st: { t, z: lerp(1, 1.05, ss(90.2, 92.2, t)), at: [560, 960], coinAng: 14 * Math.sin(t * 3) * (1 - ss(91.55, stop, t)), hold: !(dip > 0.6 && d > 0.2 && d < 0.3),
    him: { far: { to: [up[0] - 70 * dip - 22 * last, up[1] + 125 * dip + 50 * last], hand: "pinch", ang: -48 + 30 * dip }, breath: t > stop ? 0 : undefined, head: { yaw: 40, roll: 8, pitch: 4 + 3 * dip, ...exprAt(t, [["greedy"], ["held", 91.72, 0.3]]), look: t < stop + 0.05 ? [0.3 - 0.1 * dip, 0.65] : [keys(t, [[stop + 0.05, 0.3], [stop + 0.14, 0.95], [92.02, 0.95], [92.1, -0.9]]), keys(t, [[stop + 0.05, 0.65], [stop + 0.14, -0.1]])], blink: t > 91.4 ? 0 : undefined } } } };
};
STATE[37] = (t, x) => {
  const L = x.cues.dropLast, come = ss(92.2, 92.75, t), run = lin(92.5, 93.12, t), g = t - 93.12, hx = 700;
  return { fn: "coin", st: { t, z: lerp(1.36, 1.43, ss(92.2, 93.8, t)), at: [640, 900], coinAng: 4, him: { far: { to: [716, 1060], hand: "pinch", ang: -48 }, breath: 0.35, sweat: 1, head: { yaw: 40, roll: 8, pitch: 5, ...exprAt(t, [["held"], ["dread", 93.36, 0.2]]), look: [keys(t, [[92.3, -0.2], [92.45, 0.75], [93.25, 0.75], [93.36, 0.55]]), keys(t, [[92.45, 0.1], [92.7, 0.0], [93.1, 0.7], [93.36, 0.95]])], blink: 0 } },
    strands: ({ c }) => { const f = (tt) => [[hx + 40, -60], [hx + 26 + 10 * Math.sin(tt * 1.7), 240], [hx + 44 + 14 * Math.sin(tt * 1.7 - 0.6), 520], [hx + 22 + 16 * Math.sin(tt * 1.7 - 1.2), lerp(560, 770, come)], [hx + 34 + 14 * Math.sin(tt * 1.7 - 1.7), lerp(620, 940, come)]], p = f(t), tip = p[4], cx = c[0] + 10, cy = c[1] - 26; let d = "";
      if (run > 0 && g < 0) { const P = W.sample(p, 10), i = clamp(0.35 + 0.65 * run * run) * (P.length - 1), a = P[Math.floor(i)], b = P[Math.min(P.length - 1, Math.floor(i) + 1)], fr = i % 1; d = drip(lerp(a[0], b[0], fr) + 6, lerp(a[1], b[1], fr), 13 + 5 * run); }
      else if (g >= 0 && t < L) { const u = g / (L - 0 - 93.12); d = drip(lerp(tip[0], cx, u), lerp(tip[1] + 14, cy, u * u), 18, 1.6); }
      else if (t >= L) { const q = t - L; d = `<path d="${blob(cx, cy, 20, 9, 3)}" fill="${M.sweat}" stroke="${E.ink}" stroke-width="3"/>`; if (q < 0.3) for (const s of [-1, 0, 1]) d += drip(cx + s * 190 * q, cy - 230 * q + 900 * q * q - (s ? 0 : 20 * q), 8 * (1 - q * 2), 1.2); }
      return { over: st(f, t, 300, { w: 0.24, tip: 0.05, seed: 5, amp: 0.6 }) + d }; } } };
};
// ================================================================ LAST: frame 0 with the roles swapped (38)
FR.last = (s) => {
  const { t } = s, oy = 62, R = TR.room("BEAM", t, { over: { cy: TP.VIEWS.BEAM.cy + oy }, last: true, leafOnFloor: true, tub: false, door: 0.55 }), H = man("kneelUp", { x: 276, y: 1802 + oy, k: 270, t, ...rimHim(1), ...s.him }), w = W.wife("beam", { x: 604, y: 496 + oy, k: 265, t, ...s.her }), lap = H.at.lap, c = H.at.far, kc = 270 / 24.2 * 1.35;
  const S = (p, seed, wd = 0.36) => st((tt) => p.map((q, i) => [q[0] + 13 * i * Math.sin(tt * 1.9 + seed - i * 0.5) * 0.5, q[1] + oy]), t, 235, { seed, w: wd, tip: 0.09 });
  const cageB = S([[470, 520], [330, 760], [180, 1000], [150, 1260], [96, 1450]], 3) + S([[700, 520], [742, 800], [664, 1060], [706, 1300], [650, 1490]], 7), cageF = S([[560, 560], [560, 760], [596, 960], [560, 1130]], 9, 0.26);
  const p = R.back + R.mid + contact(300, 1808 + oy, 250, 28, 0.5, 4) + w.back + cageB + H.back + H.front + TX.heap({ x: lap[0] + 60, y: lap[1] - 4, k: kc, n: 16, w: 16 }).svg + TX.coin({ x: c[0] + 8, y: c[1] - 16, k: kc * 1.15, tilt: 0.9 }).svg + H.hands + R.beam + (w.mid ?? "") + w.front + w.hands + R.fish + R.front + R.light;
  return cam(p, s.z, s.at);
};
STATE[38] = (t, x) => {
  const [a, b] = x.cues.lick[3], lk = lin(a, b, t), up = settle(t, 93.98, 94.45, 0.05);
  return { fn: "last", st: { t, z: lerp(1.0, 1.035, ss(93.8, 96, t)) + 0.05 * lin(95.98, 96.6, t) ** 1.5, at: [500, lerp(700, 420, ss(95.9, 96.4, t))], him: { sweat: 1, head: { yaw: 38, roll: lerp(2, -28, up), pitch: lerp(6, -14, up), ...exprAt(t, [["held"], ["dread", 94.1, 0.3]]), look: [lerp(0.5, 0.3, up), lerp(0.6, -0.95, ss(93.86, 94.02, t))], blink: 0 } },
    her: { mouth: { w: 285, open: keys(t, [[93.8, 0.16], [95.18, 0.16], [95.32, 0.4], [b, 0.4], [b + 0.12, 0.12], [95.98, 0.12], [96.34, 1]]), lick: lk > 0 && lk < 1 ? lk : undefined, smile: 0.4 }, head: { expr: "tender", smile: 0, look: [-0.55, 0.9], roll: 3 * Math.sin(t * 1.4), ...(t < 94.55 || t > 95.2 ? { blink: 0 } : {}), talk: x.talk("L28", t) } } } };
};
const keyOf = (shot, x) => (STATE[shot] ? shot : `${shot}${x.framing}`);
export const SHOTS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 22, 23, 24, 36, 37, 38];
export const stateOf = (shot, t, x) => STATE[keyOf(shot, x)](t, x);
export const draw = (shot, t, x) => { const s = stateOf(shot, t, x); return FR[s.fn](s.st); };

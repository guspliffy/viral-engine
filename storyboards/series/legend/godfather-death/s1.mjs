// Godfather Death: THE FILM, part A: shots 1-15 (composer SA, 23 Dec 2026). Placings from proof/combo.mjs, motion from SHOT-SPEC.md, times from the board's kit x.
// USAGE: export shots = [{ shot, draw: (t, x) => svg }]  (t = board time; the board adds grade, vignette, grain, captions).
//   cradle7(t, { finger 0..1, close 0..1, bend 0..1 (1 = the plan's held bend), dawn, look [lx, ly], want, talk, jaw, baby { ... }, z (camera, default 1) }) -> the whole frame body of shot 7 AND 31 (same framing, same bend).
//   time tools: eio mv back keys kick bump sway cam
// Pure functions of their numbers: no random, no clock, nothing kept.
import * as GD from "../../../../tools/svg2d/lib/legend-gd-look.mjs";
import * as GP from "../../../../tools/svg2d/lib/legend-gd-plan.mjs";
import * as GR from "../../../../tools/svg2d/lib/legend-gd-room.mjs";
import * as WX from "../../../../tools/svg2d/lib/legend-gd-wax.mjs";
import * as DH from "../../../../tools/svg2d/lib/folklore/cast/gd-death-head.mjs";
import * as HN from "../../../../tools/svg2d/lib/folklore/cast/gd-hands.mjs";
import { death, wallArms } from "../../../../tools/svg2d/lib/folklore/cast/gd-death-body.mjs";
import { jakob, anna, boy, baby, topAt } from "../../../../tools/svg2d/lib/folklore/cast/gd-people.mjs";
import { feetUp } from "../../../../tools/svg2d/lib/folklore/cast/gd-hands.mjs";
const V = GP.VIEWS, { M, E, lerp, clamp } = GD, PI = Math.PI, xy = (p) => (Array.isArray(p) ? p : [p.x, p.y]);

// ---------------------------------------------------------------- time tools (seconds)
export const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const mv = (s, at, dur) => eio((s - at) / dur);
export const back = (s, at, dur, over = 0.06) => { const u = clamp((s - at) / dur); return u < 0.72 ? eio(u / 0.72) * (1 + over) : 1 + over * (1 - eio((u - 0.72) / 0.28)); };
export const keys = (s, K) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) { const [a, va] = K[i - 1], [b, vb, e] = K[i], u0 = (s - a) / (b - a), u = e === "lin" ? u0 : e === "in" ? u0 * u0 : e === "out" ? 1 - (1 - u0) ** 2 : eio(u0); return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], u)) : lerp(va, vb, u); } return K.at(-1)[1]; };
export const kick = (s, at, a, dur = 0.3, hz = 9) => (s < at || s > at + dur ? 0 : a * (1 - (s - at) / dur) ** 2 * Math.cos((s - at) * 2 * PI * hz));
export const bump = (s, at, dur) => { const u = (s - at) / dur; return u <= 0 || u >= 1 ? 0 : Math.sin(PI * u) ** 1.3; };
export const sway = (t, a, sd = 0, hz = 0.22) => a * (0.65 * Math.sin(2 * PI * hz * t + sd) + 0.35 * Math.sin(2 * PI * hz * 2.3 * t + sd * 2.1));
export const cam = (svg, z = 1, at = [540, 960], dx = 0, dy = 0) => `<g transform="${GP.push(z, at, dx, dy)}">${svg}</g>`;
const vel = (f, s, d = 0.05) => (f(s) - f(s - d)) / d;   // speed of a move, for what trails behind it

// ---------------------------------------------------------------- picture helpers (from combo)
const bf = (p) => p.back + p.front, all = (p) => p.back + p.front + (p.hands ?? "");
const scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : "");
const fume = (D) => (D.smoke ?? "") + scr(D.light);
const wrap = (T, s) => (T ? `<g transform="${T}">${s}</g>` : s);
const quiltFrost = (R, u, t, o = {}) => (u > 0 ? wrap(R.at.quilt.T, WX.frostOn(R.at.quilt.d, { from: R.at.quilt.from, to: R.at.quilt.to, u, size: 110, t, seed: 3, ...o })) : "");
const puff = (h, t, k, dir, t0 = 0, a = 1) => { const [x, y] = xy(h.mouth); return t < t0 || t > t0 + 1.8 ? "" : WX.breath({ x, y, t, t0, dir, k, seed: 2, a }); };

// ================================================================= 1 DOORLOW: he stoops in, his hand hangs over her feet, the frost jumps
function s1(t, x) {
  GD.mood("lamp"); const s = x.s, a = V.DOORLOW.at, R = GR.room("DOORLOW", t, { lamp: 1 });
  const stoop = (q) => keys(q, [[-0.25, 0], [0.6, 1]]), rch = (q) => keys(q, [[-0.2, 0.1], [0.5, 1.03], [0.75, 1]]);
  const b = stoop(s), jump = clamp((s - 0.7) / 0.42), frost = keys(s, [[0.86, 0], [1.02, 0.45, "out"], [1.12, 0.5], [1.3, 0.85, "out"], [1.55, 1, "out"]]);
  const D = death("door", { ...a.d, x: a.d.x - 22 + 26 * (1 - b), y: a.d.y - 8 - 74 * (1 - b), pitch: lerp(2, 12, b), roll: lerp(-7, -14 + sway(t, 1, 1, 0.15), b), t, seed: 1, reach: rch(s), dx: lerp(20, -52, b), dy: lerp(-60, 62, b), want: lerp(0.3, 0.85, mv(s, 0.62, 0.3)), sway: clamp(-0.35 * vel(stoop, s - 0.15), -1, 1), flow: mv(s, 0, 1.6) });
  const A = anna("pillowLow", { ...a.a, t, blink: bump(s, 1.86, 0.24), expr: "still", look: [lerp(-0.1, 0.25, mv(s, 0.12, 0.2)), lerp(-0.45, -0.95, mv(s, 0.12, 0.2))] });
  const F = feetUp({ x: a.feet.x, y: a.feet.y, w: a.feet.w, whose: "anna", frost: frost * 0.45, t });
  const svg = R.back + bf(D) + R.doorFront + R.mid + (frost ? WX.crystals([[330, 1090], [470, 1070], [600, 1062], [730, 1070], [870, 1090]], { u: frost, h: 60, t, seed: 4 }) : "") + F.svg + bf(A) + R.front + quiltFrost(R, frost * 0.6, t) + A.hands + F.needles
    + D.hands + (jump > 0 ? WX.frostJump({ a: D.at.tipR ?? [640, 990], b: [R.at.toes.x, R.at.toes.y], u: jump, t }) : "") + fume(D) + puff(A.at.head, t, a.a.k, -72, -0.5) + puff(A.at.head, t, a.a.k, -72, 1.25) + R.over;
  return cam(svg, 1 + 0.055 * eio(x.u), [600, 1010], kick(s, 0.92, 5, 0.25), 0);
}

// ================================================================= 2 HEADJ: he pulls with his whole weight
function s2(t, x) {
  GD.mood("lamp"); const s = x.s, a = V.HEADJ.at, R = GR.room("HEADJ", t, {});
  const pull = keys(s, [[0.3, 0], [0.62, 0.55, "out"], [0.74, 0.5], [1.1, 1.0, "out"], [1.34, 0.96]]), swing = keys(s, [[0.5, 0], [0.66, 0.28, "out"], [0.8, 0.3], [1.14, 0.95, "out"], [1.34, 1]]);
  const dx = -64 * swing, T = `translate(${dx.toFixed(2)} ${(kick(s, 0.52, 5) + kick(s, 0.84, 7)).toFixed(2)}) rotate(${(-3.4 * swing).toFixed(3)} 540 1500)`;
  const dn = mv(s, 0.2, 0.18);
  const J = jakob("pullHead", { ...a.j, t, pull, board: [dx, 14 * swing], expr: s < 0.3 ? { from: "fright", to: "strain", u: mv(s, 0.14, 0.18) } : "strain", look: [lerp(0, -0.05, dn), lerp(-0.35, 0.75, dn) - 0.5 * mv(s, 0.7, 0.2)], pitch: a.j.pitch + lerp(-8, 4, dn), talk: x.talk("L02", t) });
  const A = anna("pillowFront", { ...a.a, t, expr: "afraid", look: [0.05, -0.85], roll: 3.5 * keys(s, [[0.6, 0], [0.8, 0.6], [0.95, 0.3], [1.22, 1], [1.34, 0.8]]) });
  return cam(R.back + bf(J) + wrap(T, R.mid) + J.hands + wrap(T, bf(A) + A.hands + R.front) + R.over, 1.02 + 0.04 * eio(x.u), [540, 900], kick(s, 0.52, 4) + kick(s, 0.84, 6), 0);
}

// ================================================================= 3 TOP: feet to him ... three heavy pulls ... head to him
const TURN = [[1.4, 0], [1.6, 46, "out"], [1.74, 50], [1.97, 108, "out"], [2.1, 112], [2.4, 183.5, "out"], [2.53, 178.8], [2.64, 180]];
function s3(t, x) {
  GD.mood("lamp"); const s = x.s, a = V.TOP.at, dg = (q) => keys(q, TURN), deg = dg(s), w = Math.sin(clamp(deg, 0, 180) * PI / 180), spd = clamp(vel(dg, s - 0.06) / 300);
  const R = GR.room("TOP", t, { deg, scrape: clamp(deg / 180) }), can = mv(s, x.word("L03", "can't.") - x.t0 - 0.05, 0.45);
  const D = death("top", { ...a.d, t, seed: 1, arm: keys(s, [[0, 0.88], [0.55, 1], [1.45, 1], [2.1, 0.5], [2.6, 0.5]]) - 0.22 * can, turn: 16 * keys(s, [[1.6, 0], [2.5, 1], [3.3, 0.2]]) });
  const A = anna("top", { x: R.at.a0.x, y: R.at.a0.y, k: a.k, t, expr: s < 2.75 ? "afraid" : { from: "afraid", to: "breath", u: mv(s, 2.75, 0.4) }, roll: -9 * spd });
  const side = mv(deg, 112, 68), p = topAt(deg), strain = s < 1.25 ? lerp(0.15, 0.5, mv(s, 0.9, 0.35)) : lerp(0.55 + 0.45 * spd, 0.1, mv(s, 2.55, 0.4));
  const J = jakob("top", { t, strain, expr: "strain", deg: lerp(deg, 90, side), ...(side > 0 ? { x: lerp(p.x, 822, side), y: lerp(p.y, 860, side) } : {}) });
  const frost = keys(s, [[0.1, 0.16], [0.4, 0.3, "out"], [0.9, 0.31], [1.2, 0.38, "out"]]);
  const svg = R.back + R.mid + wrap(R.at.bedT, bf(A)) + R.front + quiltFrost(R, frost, t, { size: 60 }) + wrap(R.at.bedT, A.hands) + all(J) + D.back + D.front + D.hands + fume(D) + R.over;
  const sh = kick(s, 1.42, 7) + kick(s, 1.78, 7) + kick(s, 2.14, 7) + kick(s, 2.42, 10);
  return cam(svg, 1 + 0.035 * eio(x.u) - (0.075 + 0.035 * eio(x.u)) * w ** 0.8, [540, 960], sh * 0.6, -28 * w + sh * 0.4);
}

// ================================================================= 4 UNDER: colour comes back; he lifts his face into the lens
function s4(t, x) {
  GD.mood("lamp"); const s = x.s, a = V.UNDER.at, R = GR.room("UNDER", t, {}), lf = (q) => keys(q, [[0.5, 0], [1.22, 1]]), lift = lf(s);
  const D = death("over", { ...a.d, t, seed: 1, lift, curl: mv(s, 0.3, 0.7), talk: x.talk("L04", t), want: lerp(0.15, 0.85, mv(s, 0.85, 0.5)), sway: clamp(0.3 * vel(lf, s - 0.15), -1, 1) });
  const A = anna("pillowFront", { ...a.a, t, expr: { from: "breath", to: "calm", u: mv(s, 1.0, 0.3) }, look: [0, lerp(0.3, 0, mv(s, 1, 0.3))], rosy: mv(s, 0.1, 0.75) * 0.85, pitch: a.a.pitch - 5 * bump(s, 0.15, 0.9) });
  return cam(R.back + bf(D) + R.doorFront + R.mid + bf(A) + A.hands + R.front + D.hands + fume(D) + R.over, 1 + 0.06 * mv(s, 0.2, 2.2), [540, 800]);
}

// ================================================================= 5 A DFACE: the flames slide to the cradle.  B: a tiny fist
function s5(t, x) {
  GD.mood("lamp"); const s = x.fs;
  if (x.framing === "A") { const R = GR.room("DFACE", t, {}), side = mv(s, 0.36, 0.34), turn = mv(s, 0.5, 0.43), h = DH.deathHead({ ...V.DFACE.at.d, x: 500, y: 1330, k: 2200, yaw: V.DFACE.at.d.yaw + 5 * turn, t, seed: 1, want: 0.25 + 0.75 * mv(s, 0.42, 0.35), look: [1.0 * side, 0.1 * side], jaw: 0.1, rim: "gold" });
    return cam(R.back + h.smoke + h.back + h.front + scr(h.light) + R.over, 1 + 0.04 * s, [500, 900]); }
  const R = GR.room("CRADLECLOSE", t, { rock: 1.2 * Math.sin(s * 4) }), up = back(s, -0.12, 0.42, 0.1), open = keys(s, [[0, 0.2], [0.26, 1], [0.46, 0.05], [0.66, 0.9], [0.8, 0.5]]);
  const fx = V.CRADLECLOSE.at.fist, B = baby("fistRim", { ...fx, x: fx.x - 84 + sway(t, 9, 0, 1.1), y: fx.y + sway(t, 7, 2, 1.3), k: 480, t, u: up, open }), H = baby("cradle", { ...R.at.b, yaw: -25, t, fist: [R.at.b.x - 60, R.at.b.y + 330], expr: { from: "calm", to: "delight", u: 0.6 * mv(s, 0.2, 0.4) } });
  return cam(R.back + bf(H) + all(B) + R.mid + R.front + R.over, 1.06 + 0.05 * s, [620, 1050]);
}

// ================================================================= 6 BESIDE: what Anna sees: nobody, but the frost moves
function s6(t, x) {
  GD.mood("lamp"); const s = x.s, a = V.BESIDE.at, R = GR.room("BESIDE", t, {});
  // his eyes: the top of the door (Death's face), down with the cold to the sill, across to the right (the cradle); the head follows a little
  const jl = keys(s, [[0, [0.7, -0.8]], [0.7, [0.72, -0.75]], [1.05, [0.75, -0.2]], [1.5, [0.7, 0.55]], [1.95, [0.75, 0.6]], [2.35, [1, 0.45]], [3.4, [1, 0.4]]]);
  const J = jakob("bedsideStare", { ...a.j, t, u: 0, expr: "fright", look: jl, yaw: a.j.yaw - 3 + 14 * mv(s, 2.1, 0.7), pitch: a.j.pitch - 5 + 15 * mv(s, 0.95, 0.7), sweat: 1 });
  const tw = keys(s, [[0.55, 0], [1.0, 1], [2.0, 1], [2.45, 0]]), el = keys(s, [[0.42, 0], [0.6, 1], [1.86, 1], [2.05, 0]]);
  const A = anna("pillowFront", { ...a.a, t, expr: "wary", rosy: 0.3, yaw: lerp(a.a.yaw, 26, tw), pitch: lerp(a.a.pitch, -14, tw), look: [lerp(-0.7, 0.75, el), lerp(-0.55, -0.5, el)] });
  const frost = keys(s, [[0, 0.34], [0.5, 0.38], [0.7, 0.52, "out"], [1.4, 0.55], [1.62, 0.7, "out"], [2.3, 0.73], [2.52, 0.9, "out"], [3.4, 0.95]]);
  return cam(R.back + R.doorFront + mistDoor(t, s) + R.mid + bf(A) + A.hands + bf(J) + R.front + quiltFrost(R, frost, t) + mistBed(t, s) + J.hands + puff(J.at.head, t, a.j.k, -20, x.t0 + 0.5) + puff(J.at.head, t, a.j.k, -20, x.t0 + 2.3) + R.over, 1 + 0.045 * eio(x.u), [560, 1200]);
}

// the cold comes in: a thin low curtain, flat tones like his breath. A bank = a rolling top edge between x0 and x1, h high, that thins out below
function bank(t, x0, x1, y, h, a, { v = 60, sd = 0, slope = 0 } = {}) {
  if (a < 0.02) return ""; const n = 13, id = [0, 1].map((q) => { const T = [], U = []; for (let i = 0; i <= n; i++) { const u = i / n, X = lerp(x0, x1, u), e = Math.sin(PI * u) ** 0.6, w = (X + v * t) / 62 + sd + q * 2.1, H = h * (q ? 0.5 : 1) * e; T.push([X, y + slope * u - H * (0.62 + 0.24 * Math.sin(w) + 0.14 * Math.sin(w * 1.9 + 1))]); U.push([X, y + slope * u + H * (0.3 + 0.16 * Math.sin(w * 0.8 + 2))]); } const P = [...T, ...U.reverse()], m = (p, r) => `${((p[0] + r[0]) / 2).toFixed(1)} ${((p[1] + r[1]) / 2).toFixed(1)}`; return `M${m(P.at(-1), P[0])}` + P.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m(p, P[(i + 1) % P.length])}`).join("") + "Z"; });
  return `<path d="${id[0]}" fill="${E.frost}" opacity="${(0.3 * a).toFixed(2)}"/><path d="${id[1]}" fill="${E.frostL}" opacity="${(0.3 * a).toFixed(2)}"/>`;
}
const mistDoor = (t, s) => { const b = V.BESIDE.at.door, id = GD.uid("mi"); return `<clipPath id="${id}"><path d="M${b.x - b.w / 2} 380H${b.x + b.w / 2}V1240H${b.x - b.w / 2}Z"/></clipPath><g clip-path="url(#${id})">${bank(t, 330, 1150, lerp(1150, 1090, mv(s, 0, 1.4)), 130, mv(s, 0.1, 0.8), { v: -46 })}${bank(t, 380, 1200, 1130, 110, mv(s, 0.4, 0.8), { v: -70, sd: 3 })}</g>`; };   // over the sill, behind the bed
const mistBed = (t, s) => { const u = mv(s, 0.7, 2.6); return bank(t, 250, 1330, lerp(1960, 1640, u), 120, mv(s, 0.7, 0.6), { v: -55, sd: 1, slope: -60 }) + bank(t, 40, 1250, lerp(2010, 1765, u), 100, mv(s, 1.0, 0.7), { v: -80, sd: 4, slope: 20 }); };   // up the quilt with the frost

// ================================================================= 7 and 31 CRADLE: one framing, one bend
export function cradle7(t, { finger = 1, close = 1, bend = 1, dawn = false, look = [0.6, 0.6], want = 0.15, talk = 0, jaw, turn = 0, baby: bo = {}, z = 1, jstump = dawn } = {}) {
  GD.mood(dawn ? "dawn" : "past"); const a = V.CRADLE.at, R = GR.room("CRADLE", t, { past: dawn ? 0 : 1, rock: sway(t, 0.7, 1, 0.3) * (1 - close) });
  const D = death("cradle", { ...a.d, x: a.d.x - 14 * (1 - bend), y: a.d.y - 46 * (1 - bend), pitch: lerp(a.d.pitch - 8, a.d.pitch, bend), roll: lerp(a.d.roll - 5, a.d.roll, bend), yaw: a.d.yaw - 24 * turn, t, seed: 1, finger, close, want, look, talk, ...(jaw === undefined ? {} : { jaw }), jstump, rim: dawn ? "cold" : "gold" });
  const f = xy(a.fist), free = 1 - eio(finger * 1.3), fist = [f[0] + (18 + sway(t, 14, 0, 0.7)) * free, f[1] + (26 + sway(t, 12, 2, 0.9)) * free];
  const B = baby("cradle", { ...a.b, t, grab: close, fist, expr: "calm", lookAt: D.at.tipR && finger > 0.3 ? f : [a.d.x + 60, a.d.y + 60], ...bo });
  return cam(R.back + bf(D) + bf(B) + D.hands + B.hands + R.mid + (dawn ? "" : deadHand(t)) + R.front + fume(D) + R.over, z, [640, 1040]);
}
function s7(t, x) {
  const s = x.s, w = (n) => x.word("L06", n) - x.t0, so = w(8), came = w(11);
  return cradle7(t, { bend: keys(s, [[0, 0], [so + 0.1, 0.55], [came + 0.25, 1]]), finger: keys(s, [[so - 0.05, 0], [came + 0.12, 1]]), close: mv(s, came + 0.28, 0.65), want: 0.15 + 0.12 * mv(s, 0.3, 1.2), look: [0.6, 0.6], z: 1 + 0.05 * eio(x.u) });
}
function deadHand(t) { const a = V.CRADLE.at.deadhand, x = a.x + 34, y = a.y - 10, h = HN.hand("jakob", "rest", { x, y, k: 250, ang: 92, side: 1, white: 1, t: 0, owner: null });
  return h.svg + `<path d="M${x - 130} ${y - 92}C${x - 70} ${y - 118} ${x + 20} ${y - 116} ${x + 38} ${y - 78}C${x + 44} ${y - 50} ${x + 40} ${y - 20} ${x + 38} ${y + 6}Q${x} ${y + 16} ${x - 36} ${y + 6}C${x - 40} ${y - 26} ${x - 70} ${y - 34} ${x - 130} ${y - 30}Z" fill="${M.linen}" stroke="${E.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M${x - 34} ${y - 14}Q${x} ${y - 4} ${x + 38} ${y - 14}" fill="none" stroke="${E.ink}" stroke-width="4"/>`; }

// ================================================================= 8 EAR, past: the hand on the boy's shoulder.  9A: match cut, the hand on Jakob's hair
const earCam = (s) => 1 + 0.012 * s;   // one push runs on over the match cut 8 | 9A
function s8(t, x) {
  GD.mood("past"); const s = x.s, a = V.EAR.at, R = GR.room("EAR", t, { past: 1 }), land = back(s, 0, 0.42, 0.08), b = mv(s, 0, 0.75);
  const D = death("ear", { ...a.d8, x: a.d8.x + 34 * (1 - b), y: a.d8.y - 50 * (1 - b), roll: a.d8.roll - 5 * (1 - b), t, seed: 1, hand: "shoulder", dy: -90 * (1 - land), frost: 0.4, talk: x.talk("L07", t), want: 0.3 });
  const nod = bump(s, 1.38, 0.4), B = boy("bag", { ...a.boy, t, weigh: clamp(land), nod, expr: { from: "brave", to: "swallow", u: bump(s, 1.18, 0.5) }, look: keys(s, [[0, [0, 0]], [0.5, [0, 0]], [0.62, [0.75, 0]], [1.2, [0.75, 0]], [1.32, [0, 0]]]) });
  return cam(R.back + bf(D) + all(B) + D.hands + fume(D) + R.over, earCam(s), [560, 900]);
}
function s9(t, x) {
  GD.mood("lamp"); const s = x.fs;
  if (x.framing === "B") return s9B(t, s, x);
  const a = V.EAR.at, R = GR.room("EAR", t, {}), pull = clamp((s - 0.36) / 1.36), qp = eio(pull), st = clamp((qp - 0.12) / 0.62), pay = x.word("L08", 6) - x.t0;
  const D = death("ear", { ...a.d, t, seed: 1, hand: "hair", stroke: pull, dx: sway(t, 3, 1, 0.15), dy: 0, frost: 0.3, rim: "cold", talk: x.talk("L08", t), want: 0.3 + 0.4 * mv(s, pay - 0.1, 0.4), y: a.d.y + 14 * mv(s, 2.0, 0.8) });
  const J = jakob("bust", { ...a.j, t, expr: "rigid", streak: st, sh: 0.4 + 0.3 * mv(s, 0.4, 0.5), look: keys(s, [[0, [0, 0]], [pay + 0.15, [0, 0]], [pay + 0.4, [-0.9, 0.85]]]), roll: -3 * bump(s, 0.5, 1.5), pitch: 3 * bump(s, 0.36, 0.9) - 4 * bump(s, 0.8, 1.2) + 5 * mv(s, pay + 0.2, 0.5) });
  return cam(R.back + bf(D) + all(J) + D.hands + fume(D) + R.over, earCam(s + 1.8), [560, 900]);
}
function s9B(t, s, x) {
  const a = V.DOORGO.at, R = GR.room("DOORGO", t, {}), D = death("goOut", { ...a.d, t, seed: 1, u: keys(s, [[-0.2, 0], [1.25, 1]]) }), J = jakob("backBust", { ...a.j, t, streak: 1, drop: back(s, 0.62, 0.5, 0.08) }), b = a.door, id = GD.uid("go");
  return cam(R.back + `<clipPath id="${id}"><path d="M${b.x - b.w / 2} ${b.y - b.h / 2}h${b.w}V1420h${-b.w}Z"/></clipPath><g clip-path="url(#${id})">${bf(D)}${D.hands}${fume(D)}</g>` + R.doorFront + all(J) + R.over, 1 + 0.03 * s, [690, 800]);
}

// ================================================================= 10 A FOOT: the bed bangs against the wall.  B KNOCK: his fingers find no gap
function s10(t, x) {
  GD.mood("cold"); const s = x.fs;
  if (x.framing === "B") return s10B(t, s);
  const hit = x.word("L09", 5) - x.t0 + 0.05, a = V.FOOT.at, gap = keys(s, [[0.08, 1], [0.42, 0.72, "out"], [0.55, 0.7], [0.95, 0.4, "out"], [1.08, 0.38], [hit, 0, "in"]]), bang = clamp((s - hit) / 0.9), R = GR.room("FOOT", t, { lamp: 0.45, gap, bang }), dx = R.at.dx ?? 0;
  const u = keys(s, [[0, 0.5], [0.4, 0.8], [0.6, 0.55], [0.95, 0.9], [1.1, 0.65], [hit, 1]]), J = jakob("shove", { ...a.j, x: a.j.x + dx * 0.9, t, u, bang, streak: 1, expr: "strain", board: [317 + dx, 1030] });
  const A = anna("propped", { ...a.a, x: a.a.x + dx, t, jolt: Math.max(bump(s, 0.1, 0.3) * 0.4, bump(s, 0.6, 0.3) * 0.4, s > hit ? 1 - mv(s, hit + 0.05, 0.4) : 0), grab: 1, expr: { from: "wary", to: "afraid", u: mv(s, hit, 0.1) } });
  return cam(R.back + R.mid + bf(J) + bf(A) + R.front + quiltFrost(R, 0.3, t, { size: 60 }) + A.hands + J.hands + R.over, 1.06 + 0.03 * eio(x.fs / 2), [540, 1300], 12 + kick(s, hit, 16, 0.4, 10), kick(s, hit + 0.03, 7, 0.35, 12));
}
function s10B(t, s) {
  const a = V.KNOCK.at, R = GR.room("KNOCK", t, { lamp: 0.45 }), knock = clamp((s - 0.641) / 1.05);
  const lift = [0.9, 1.25, 1.6].reduce((q, at) => q + (s < at ? mv(s, at - 0.3, 0.2) * (1 - clamp((s - at + 0.07) / 0.07) ** 2) : 0) * (s > at - 0.35 ? 1 : 0), 0);   // he raises the hand before every knock
  const D = death("behindBed", { x: a.coat.x, y: a.coat.y, k: 520, t, seed: 1, creep: mv(s, -0.1, 0.6), feel: mv(s, 0.24, 0.44) * (1 - mv(s, 1.75, 0.3)), knock, dy: -46 * lift, leave: mv(s, 2.05, 0.95) });
  // he holds his mouth shut, eyes wide on the feeling lobes; every knock goes through him; the coat is gone (2.45): eyes shut, hand down, a long breath out, a small laugh
  const flinch = [0.9, 1.25, 1.6].reduce((q, at) => Math.max(q, s < at ? 0 : mv(s, at, 0.07) * (1 - mv(s, at + 0.09, 0.22))), 0), rel = mv(s, 2.34, 0.48), shut = mv(s, 2.4, 0.14), lau = mv(s, 2.62, 0.18), tipX = 0.1 * Math.sin(s * 2.2);
  const J = jakob("crouch", { ...a.j, t, streak: 1, relief: rel, flinch, yaw: 40, sweat: 0.8 * (1 - rel), pitch: -10 * (1 - rel), expr: { from: { from: "fright", to: "relief", u: shut }, to: "laughSilent", u: 0.75 * lau }, look: [lerp(0.55 + tipX, 0, shut), lerp(-0.85, 0, shut)], blink: [0.9, 1.25, 1.6].reduce((q, at) => Math.max(q, bump(s, at - 0.01, 0.2)), 0), breath: 1.8 - 0.8 * rel, sh: 0.5 * lau * Math.sin(s * 38) });
  const k = [0.9, 1.25, 1.6].reduce((q, at) => q + kick(s, at, 4, 0.16, 12), 0);
  return cam(R.back + bf(D) + R.mid + R.front + D.hands + fume(D) + all(J) + puff(J.at.head, t, a.j.k, -25, t - s + 2.42) + R.over, 1 + 0.05 * eio(s / 2.9), [560, 1050], 0, k);
}

// ================================================================= 11 / 12 / 13A WALL: a drop; he pours out of the wall; the bed is ripped away and the arms tear
function wall(t, { d1 = 1, d2 = 1, u = 0, out = 0, want = 0, jaw = 0.2, frost = 0.3, size = 110, stretch = 0, snap = 0, bed = 0, jak = null, jin = 1, reachR = 1, reachL = 1, z = 1, at = [560, 900], dx = 0, dy = 0, lamp = 0.4, look = [0, 0], face = [0, 0] } = {}) {
  GD.mood("cold"); const a = V.WALL.at, R = GR.room("WALL", t, { lamp, bed }), W = u > 0 ? wallArms({ t, u, stretch, snap, frost: 0.8 * clamp(u * 2 - 1), drop: [0, 150 * bed] }) : { back: "", front: "" };
  const F = out > 0 ? DH.wallFace({ ...a.d, x: a.d.x + face[0], y: a.d.y + face[1], side: 0, out, want, jaw, look, rim: "cold", t, seed: 1 }) : { back: "", front: "", smoke: "", light: "" }, g = R.at.z ?? 1;
  const drops = WX.drop({ x: a.crack.x, y0: a.crack.y, y1: a.crack.y + 200, u: d1, w: 26, seed: 1 }) + WX.drop({ x: a.crack2.x, y0: a.crack2.y, y1: a.crack2.y + 200, u: d2, w: 22, seed: 2 });
  const rail = (px, py) => [540 + (px - 540) * g, 760 + (py - 760) * g + 150 * bed], J = jak === null ? null : jakob("rip", { ...a.j, x: a.j.x - 40 * bed - 520 * (1 - jin), y: a.j.y + 60 * bed, t, u: jak, rail: [rail(336, 1172), rail(452, 1146)], reachR, reachL, streak: 1, expr: "strain" });
  return cam(R.back + W.back + drops + F.smoke + F.back + F.front + R.mid + R.front + quiltFrost(R, frost, t, { size }) + W.front + scr(F.light) + (J ? all(J) : "") + R.over, z, at, dx, dy);
}
const wz = (s) => 1 + 0.012 * s;   // s since shot 11 began: one slow push through 11, 12, 13A
const s11 = (t, x) => wall(t, { d1: clamp((x.s - 0.85) / 1.15), d2: clamp((x.s - 1.75) / 1.3), z: wz(x.s) });
const FR12 = [[1.38, 0.3], [1.5, 0.48, "out"], [1.62, 0.5], [1.78, 0.62, "out"], [2.2, 0.64]];
function s12(t, x) { const s = x.s;
  return wall(t, { d2: clamp((s + 0.85) / 1.3), u: keys(s, [[0, 0.001], [1.3, 1, "lin"]]), out: keys(s, [[0.05, 0.02], [0.55, 0.45], [1.15, 0.85], [2.2, 0.9]]), want: keys(s, [[0.55, 0], [0.8, 0.8], [1.35, 0.8], [1.5, 1]]), jaw: keys(s, [[1.1, 0.1], [1.6, 0.45]]), look: [0, 0.6 * mv(s, 1, 0.3)], frost: keys(s, FR12), size: 110 + 20 * mv(s, 1.38, 0.2),
    jak: s > 1.72 ? 0 : null, jin: keys(s, [[1.72, 0], [2.02, 1, "out"]]), reachR: clamp((s - 1.72) / 0.19), reachL: clamp((s - 1.8) / 0.22), lamp: 0.4 - 0.05 * mv(s, 0, 0.5), z: wz(2.6 + s), dx: kick(s, 1.4, 11, 0.5, 9), dy: kick(s, 1.43, 7, 0.5, 11) }); }
function s13(t, x) { const s = x.fs;
  if (x.framing === "B") return s13B(t, s);
  const bed = keys(s, [[0.06, 0], [0.34, 0.42, "out"], [0.46, 0.45], [0.85, 0.8, "out"]]);
  return wall(t, { u: 1, out: keys(s, [[0, 0.9], [0.5, 1], [1.3, 1], [1.7, 0.8]]), want: 1, jaw: keys(s, [[0, 0.45], [0.8, 0.8], [1.35, 1], [1.7, 0.7]]), look: [0, 0.6], frost: 0.64, size: 130, bed, stretch: keys(s, [[0.1, 0], [0.85, 0.75], [1.3, 1, "lin"]]), snap: clamp((s - 1.3) / 0.42),
    jak: keys(s, [[0, 0], [0.3, 0.5, "out"], [0.44, 0.45], [0.85, 1, "out"]]), lamp: 0.35, z: wz(4.8 + s), dx: kick(s, 0.1, 9) + kick(s, 0.48, 9) + kick(s, 1.3, 12), dy: kick(s, 1.3, 9, 0.35, 11) }); }
// ================================================================= 13B / 15B FLOOR
function s13B(t, s) { GD.mood("cold"); const R = GR.room("FLOOR", t, { lamp: 0.4 }); return cam(R.back + R.mid + WX.waxHands({ fall: clamp((s + 0.05) / 0.75), melt: 0, t }) + R.front + R.over, 1 + 0.03 * s, [540, 1150], 0, kick(s, 0.22, 8, 0.25, 10) + kick(s, 0.33, 6, 0.2, 12)); }
const CRAWL = [[560, 1190], [625, 1150], [690, 1080], [735, 995], [775, 905], [805, 825]];   // straight for the cradle
function s15B(t, s) { GD.mood("cold"); const R = GR.room("FLOOR", t, { lamp: 0.5 }), melt = clamp(s / 1.05); return cam(R.back + R.mid + (melt < 1 ? WX.waxHands({ fall: 1, melt, t }) : WX.puddle({ path: CRAWL, u: keys(s, [[1.05, 0], [1.4, 0.24], [1.55, 0.28], [1.85, 0.55], [2.0, 0.6], [2.4, 0.95]]), t })) + R.front + R.over, 1 + 0.05 * eio(s / 2.4), [760, 800]); }

// ================================================================= 14 EARWALL: there is no safe wall
function s14(t, x) {
  GD.mood("cold"); const s = x.s, a = V.EARWALL.at, R = GR.room("EARWALL", t, { lamp: 0.35 }), you = x.word("L11", 4) - x.t0, out = keys(s, [[0, 0.06], [0.62, 1], [you + 0.05, 1], [2.5, 0.84]]);
  const F = DH.wallFace({ ...a.d, x: a.d.x - 95, y: a.d.y + 40, side: 0, out, want: 0.35 * mv(s, 0.3, 0.3), talk: x.talk("L11", t), jaw: 0.1, rim: "cold", t, seed: 1 });
  const lx = keys(s, [[0, [-0.85, 0.5]], [0.42, [-0.85, 0.5]], [0.54, [0.9, 0]], [1.3, [0.95, 0.05]], [1.42, [0.6, 0.3]], [1.6, [0.95, 0]]]);
  const J = jakob("bust", { ...a.j, t, streak: 1, breath: lerp(2.6, 1.3, mv(s, 0.45, 0.2)), chest: 1, expr: { from: "breathless", to: "dread", u: mv(s, 0.42, 0.16) }, look: lx, roll: -3.5 * mv(s, 0.5, 0.4), sh: 0.5 * mv(s, 0.45, 0.25), sweat: 0.7, talk: 0 });
  return cam(R.back + F.smoke + F.back + F.front + all(J) + scr(F.light) + R.over, 1 + 0.05 * eio(x.u), [600, 900]);
}

// ================================================================= 15 A BEDSIDE: "Is he here now?"
function s15(t, x) {
  if (x.framing === "B") return s15B(t, x.fs);
  GD.mood("cold"); const s = x.s, a = V.BEDSIDE.at, R = GR.room("BEDSIDE", t, { lamp: 0.5 }), tug = 0.35 + 0.35 * back(s, 0.42, 0.3, 0.2), up = mv(s, 0.34, 0.16), hd = mv(s, 0.42, 0.3);
  const J = jakob("edge", { ...a.j, t, streak: 1, expr: "noAnswer", tug, look: keys(s, [[0, [0.6, 0.1]], [0.95, [0.6, 0.1]], [1.15, [0.1, 0.9]]]), pitch: (a.j.pitch ?? 0) + 9 * mv(s, 1.1, 0.4), yaw: a.j.yaw - 8 * mv(s, 1.1, 0.4) });
  const A = anna("sit", { ...a.a, t, blink: bump(s, 0.3, 0.22), expr: { from: "wary", to: "afraid", u: up * 0.6 }, tug, sleeve: J.at.sleeve, sleeveDir: J.at.sleeveDir, look: [lerp(-0.3, -0.7, up), lerp(0.95, -0.35, up)], pitch: lerp(10, -3, hd), talk: x.talk("L12", t) });
  return cam(R.back + R.mid + bf(A) + R.front + quiltFrost(R, 0.7, t) + all(J) + A.hands + R.over, 1 + 0.04 * eio(s / 1.6), [480, 900]);
}

export const shots = [[1, s1], [2, s2], [3, s3], [4, s4], [5, s5], [6, s6], [7, s7], [8, s8], [9, s9], [10, s10], [11, s11], [12, s12], [13, s13], [14, s14], [15, s15]].map(([shot, draw]) => ({ shot, draw }));

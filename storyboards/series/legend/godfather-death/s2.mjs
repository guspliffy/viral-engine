// Godfather Death, shots 16-31 (composer SB, 23 Dec 2026). USAGE: only board.mjs imports this; look at it with
//   node tools/svg2d/film.mjs storyboards/series/legend/godfather-death/board.mjs out/gd/sb/f --from 45.84 --to 106.96 [--at 47,48 --w 380]
// One draw per shot: keys (times in seconds of the shot x.s / the framing x.fs, or words x.word) -> the numbers of the frame functions below (copied from proof/combo.mjs, then changed).
import * as GD from "../../../../tools/svg2d/lib/legend-gd-look.mjs";
import * as GP from "../../../../tools/svg2d/lib/legend-gd-plan.mjs";
import * as GR from "../../../../tools/svg2d/lib/legend-gd-room.mjs";
import * as WX from "../../../../tools/svg2d/lib/legend-gd-wax.mjs";
import * as CV from "../../../../tools/svg2d/lib/legend-gd-cave.mjs";
import * as DH from "../../../../tools/svg2d/lib/folklore/cast/gd-death-head.mjs";
import { death, deathHand } from "../../../../tools/svg2d/lib/folklore/cast/gd-death-body.mjs";
import { jakob, anna, baby } from "../../../../tools/svg2d/lib/folklore/cast/gd-people.mjs";
import { feetUp } from "../../../../tools/svg2d/lib/folklore/cast/gd-hands.mjs";
import { cradle7 } from "./s1.mjs";
const V = GP.VIEWS, { M } = GD, { lerp, clamp } = GD, xy = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
const bf = (p) => p.back + p.front, all = (p) => p.back + p.front + (p.hands ?? "");
const scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : ""), fume = (D) => (D.smoke ?? "") + scr(D.light), wrap = (T, s) => (T ? `<g transform="${T}">${s}</g>` : s);
const fade = (o, s) => (o <= 0.01 || !s ? "" : o >= 0.99 ? s : `<g opacity="${o.toFixed(2)}">${s}</g>`);
const cam = (z, p, dx, dy, s) => `<g transform="${GP.push(z, p, dx, dy)}">${s}</g>`;
// the camera by what it looks at: the world point w stands at the screen point p
const see = (z, w, p, s) => cam(z, [0, 0], p[0] - w[0] * z, p[1] - w[1] * z, s), mid = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const bump = (t, a, d) => { const u = (t - a) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u); };
const quiltFrost = (R, u, t, o = {}) => (u > 0 ? wrap(R.at.quilt.T, WX.frostOn(R.at.quilt.d, { from: R.at.quilt.from, to: R.at.quilt.to, u, size: 110, t, seed: 3, ...o })) : "");
const puff = (h, t, k, dir, t0 = 0, a = 1) => { const [x, y] = xy(h.mouth); return t < t0 || t > t0 + 1.75 ? "" : WX.breath({ x, y, t, t0, dir, k, seed: 2, a }); };
// ---------- time: S smooth 0..1 between a and b; O the same with one small overshoot (5 %) that settles; K keys [[t, v], ...] eased between
const S = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const O = (t, a, b, k = 0.05) => { const u = (t - a) / (b - a); return u <= 0 ? 0 : u < 1 ? (1 + k) * u * u * (3 - 2 * u) : 1 + k * Math.exp(-5 * (u - 1)) * Math.cos(6 * (u - 1)); };
const K = (t, L) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) return lerp(L[i - 1][1], L[i][1], S(t, L[i - 1][0], L[i][0])); return L[L.length - 1][1]; };
const mixE = (from, to, u) => (u <= 0 ? from : u >= 1 ? to : { from, to, u });

// ================================================================ 16 the cradle without him | with him: one rocking, one camera
function f16(t, { who, tilt = 0 }) { GD.mood("cold"); const a = V.CRADLE.at, rock = Math.sin(t * 3), R = GR.room("CRADLE", t, { lamp: 0.45, rock: 3.5 * rock }), b = R.at.b;
  const B = baby("cradle", { ...a.b, ...b, k: a.b.k, t, laugh: 0.8 + 0.2 * Math.sin(t * 5), wave: 1, expr: "laugh", lookAt: [400, 860] });
  const D = who ? death("sit", { ...a.sit, t, seed: 1, rock, dx: -10, dy: 40, roll: a.sit.roll + 9 * tilt, yaw: a.sit.yaw - 8 * tilt, want: 0.25, look: [0.6, 0.5] }) : null;
  return R.back + (D ? bf(D) : "") + all(B) + R.mid + R.front + (D ? D.hands + fume(D) : "") + R.over; }
const s16 = (t, x) => cam(1.05 + 0.08 * S(x.s, -0.6, 4.6), [470, 1180], 0, 0, f16(t, { who: x.framing === "B" ? 1 : 0, tilt: S(x.fs, 0.5, 1.7) }));

// ================================================================ 17 the baby wants the one nobody sees
function s17(t, x) { GD.mood("cold"); const s = x.s, a = V.BEDSIDE.at, god = x.word("L13", "godfather") - x.t0, R = GR.room("BEDSIDE", t, { lamp: 0.5 });
  const reach = O(s, 0.75, 1.55, 0.08), wave = 0.05 * Math.sin(t * 7) * S(s, 1.5, 1.8), away = S(s, god + 0.02, god + 0.35), back = S(s, 3.75, 4.15);   // Jakob: eyes to the empty place, head after them, then back at her
  const eyes = S(s, god - 0.08, god + 0.12) * (1 - S(s, 3.62, 3.8)), hd = away * (1 - back);
  const C = baby("held", { ...a.b, t, reach: Math.min(1, reach) + wave, air: [a.air.x + 14 * Math.sin(t * 5), a.air.y - 18 - 22 * Math.max(0, Math.sin(t * 7))], expr: mixE("calm", "delight", S(s, 0.6, 1)) });
  const A = anna("sit", { ...a.a, t, expr: "pressed", baby: true, seat: C.at.seat, back: C.at.back, talk: x.talk("L13", t), yaw: a.a.yaw - 5 * S(s, 0, 0.5) + 6 * S(s, 1.6, 2.2), pitch: (a.a.pitch ?? 0) + 5 * S(s, 1.7, 2.1) - 4 * S(s, 2.5, 3), look: [-0.35, -0.25 + 0.5 * S(s, 1.65, 1.8) * (1 - S(s, 2.35, 2.5))] });
  const J = jakob("edge", { ...a.j, t, streak: 1, expr: mixE("tired", "noAnswer", S(s, god + 0.1, god + 0.6)), yaw: a.j.yaw + 16 * hd, pitch: 9 * hd + 3 * back, look: [0.35 + 0.6 * eyes, -0.1 + 0.15 * eyes] });
  const q = S(s, 1.8, 4.3); return see(1.02 + 0.02 * S(s, -0.4, 2.4) + 0.05 * q, mid([540, 1000], [622, 1010], q), [540, 1000], R.back + R.mid + bf(A) + R.front + quiltFrost(R, 1, t) + bf(C) + A.hands + (C.hands ?? "") + all(J) + R.over); }

// ================================================================ 18 he lies down head to foot
function s18(t, x) { GD.mood("hope"); const s = x.s, a = V.SIDEBED.at, u = K(s, [[-0.1, 0.02], [0.5, 0.2], [2.15, 1]]), R = GR.room("SIDEBED", t, { mound: S(s, 1.45, 2.55) });
  const J = jakob("lieDown", { ...a.j0, t, u, to: a.j1, wear: "night", streak: 1, expr: mixE("tired", "relief", S(s, 1.8, 2.3)) });
  const A = anna("propped", { ...a.a, t, expr: mixE("puzzled", "smile", 0.6 * S(s, 2.4, 3)), pitch: (a.a.pitch ?? 0) + 5 * S(s, 0.7, 1.9), look: [0.4, -0.35 + 0.5 * S(s, 0.6, 1.7)] });
  return cam(1.1 + 0.06 * S(s, 0, 3.6), [560, 1180], 0, -148 + 12 * S(s, 0.4, 2.4), R.back + bf(J) + R.mid + bf(A) + R.front + quiltFrost(R, 0.5, t, { size: 70 }) + J.hands + A.hands + R.over); }

// ================================================================ 19 the playing card
function s19(t, x) { GD.mood("hope"); const s = x.s, w = x.word("L15", "Nowhere") - x.t0, q = O(s, w - 0.1, w + 1.35, 0.03), a = V.TOPCARD.at, R = GR.room("TOPCARD", t, { turn: 8 * q });
  const J = jakob("topCard", { ...a.j, k: a.k, t, streak: 1, expr: mixE("hope", "laughSilent", 0.42 * S(s, w + 0.2, w + 0.9)), look: [0.25 * (1 - S(s, 0.5, 0.7)), 0] }), A = anna("top", { ...a.a, k: a.k, t, rot: 180, expr: mixE("puzzled", "smile", S(s, 0.5, 1.3)) });
  return cam(1.08 + 0.03 * S(s, 0, 1.5) + 0.18 * q, [540, 1045], 0, 10 + 40 * q, R.back + R.mid + wrap(R.at.bedT, bf(J) + bf(A)) + R.front + quiltFrost(R, 0.4, t, { size: 60 }) + wrap(R.at.bedT, J.hands + A.hands) + R.over); }

// ================================================================ 20 nose to nose: fast, then nothing, then he doesn't understand
function s20(t, x) { GD.mood("hope"); const s = x.s, a = V.NOSE.at, R = GR.room("NOSE", t, {});
  const out = s < 0.5 ? K(s, [[0, 0.1], [0.48, 0.28]]) : s < 1.95 ? lerp(0.28, 1, Math.min(1, 1 - Math.pow(1 - clamp((s - 0.5) / 0.3), 3))) : 1 - S(s, 1.95, 2.72);
  const tilt = S(s, 1.62, 2.02) * (1 - S(s, 2.3, 2.8)), hit = s > 0.72 ? Math.exp(-(s - 0.72) * 9) * Math.sin((s - 0.72) * 60) : 0, scare = S(s, 0.52, 0.66), glad = S(s, 2.35, 2.75), lau = S(s, 2.55, 2.8);
  const J = jakob("noseLie", { ...a.j, x: a.j.x - 16 * O(s, 0.6, 0.78, 0.25) + 10 * glad, t, wear: "night", streak: 1, laugh: lau * (0.75 + 0.25 * Math.sin(t * 16)), expr: glad > 0 ? mixE("fright", "laughSilent", glad) : mixE("hope", "fright", scare), look: [0.5, 0], sweat: scare * 0.6, ...(s > 0.45 && s < 2.5 ? { blink: 0 } : {}) });
  const F = out < 0.02 ? null : DH.wallFace({ ...a.d, x: a.d.x - 74, y: a.d.y + 95, yaw: a.d.yaw + 16 * tilt, roll: a.d.roll + 17 * tilt, side: 1, wallX: a.wall.x, out, want: K(s, [[0.5, 0.3], [0.75, 1], [1.7, 1], [2.1, 0.1]]), jaw: K(s, [[0.5, 0.2], [0.8, 0.75], [1.7, 0.75], [2.2, 0.15]]), t, seed: 1 });
  const q = S(s, 2.2, 3.3); return see(1.02 + 0.05 * S(s, 0.4, 0.85) + 0.15 * q, mid([560, 1060], [360, 1080], q), [mid([560, 1060], [430, 1050], q)[0] + 5 * hit, mid([560, 1060], [430, 1050], q)[1] + 3 * hit], R.back + R.mid + bf(J) + R.front + J.hands + (F ? F.smoke + F.back + F.front + scr(F.light) : "") + R.over); }

// ================================================================ 21, 22A, 22C: camera at the door over the pillow. One function, one state: nothing jumps at the cuts
function feet(t, { dark = 1, door = 1, lamp = 0.25, fall = 0, shade = 1, dead = 0, close = 0, toe = 1, feetFrost = 0, frost = 0, qfrost = 0.7, rosy = 0, expr = "still", tears = 0, puffAt = null, jump = 0, look, talk = 0, shake = 0, yaw = 0, pitch = 0, want = 0.35, curl = 0, blink, arm1 = 1 }) {
  GD.mood("hope", "blue", dark); const a = V.FEET.at, R = GR.room("FEET", t, { door, lamp }), ax = (1 - dead) * 420;   // dead 0..1: he comes into the doorway from the right, as slow as the wax
  const D = dead > 0 ? death("stand", { ...a.d, x: a.d.x + ax, t, seed: 1, close, want, dx: -62 * S(close, 0.1, 0.6), dy: -34 * bump(close, 0.02, 1.0) + 42 * S(close, 0.6, 1), flow: dead, sway: 0.5 * Math.sin(Math.PI * dead), rim: dark > 0.5 ? "cold" : "gold" }) : null;
  const A = anna("pillowFront", { ...a.a, yaw: a.a.yaw + yaw, pitch: (a.a.pitch ?? 0) + pitch, t, expr, frost, rosy, tears, talk, shake, blink, ...(look ? { look } : {}) });
  const F = feetUp({ x: a.feet.x, y: a.feet.y, w: a.feet.w, whose: "jakob", u: toe, frost: feetFrost, curl, t }), h = A.at.head;
  let him = "", arm = "";
  if (D) { const b = a.door, x0 = b.x - b.w / 2, y0 = b.y - b.h / 2, x1 = b.x + b.w / 2, box = (id, e) => `<clipPath id="${id}"><path d="M${x0} ${y0}H${e.toFixed(1)}V1420H${x0}Z"/></clipPath>`, i1 = GD.uid("dr"), i2 = GD.uid("dh");
    him = dead < 1 ? `${box(i1, x1)}<g clip-path="url(#${i1})">${bf(D)}${fume(D)}</g>` : bf(D);
    // his arm: behind the post while he comes in, then it reaches out round it
    arm = arm1 >= 1 ? D.hands : `${box(i2, x1 + 420 * S(arm1, 0, 0.75))}<g clip-path="url(#${i2})">${wrap(`translate(${(-120 * (1 - arm1)).toFixed(1)} ${(50 * (1 - arm1)).toFixed(1)})`, D.hands)}</g>`;
    if (dead >= 1) arm += fume(D); }
  return R.back + him + R.doorFront + R.mid + bf(A) + F.svg + A.hands + R.front + quiltFrost(R, qfrost, t) + F.needles + arm + (fall && shade > 0.01 ? fade(shade, death("shadow", { ...a.d, t, fall }).front) : "")
    + (jump > 0 && jump < 1 ? WX.frostJump({ a: [560, 1290], b: xy(h.chin), u: jump, size: 80, t }) : "") + (puffAt !== null ? puff(h, t, a.a.k, -60, puffAt) : "") + R.over; }
function s21(t, x) { const s = x.s, your = x.word("L16", "Your") - x.t0, go = K(s, [[your - 0.3, 0], [your + 0.42, 1]]), dark = S(s, 0.35, 2.5), hear = S(s, 0.3, 0.55), down = S(s, your - 0.32, your - 0.12), z = lerp(2.1 + 0.07 * S(s, 0, 1.1), 1.04, go);
  const inner = feet(t, { dark, door: K(s, [[0.12, 0], [0.24, 0.05], [0.42, 0.05], [0.7, 0.28], [1.25, 1]]), lamp: 1 - 0.75 * S(s, 0.7, 2.6), fall: S(s, 1.6, 2.3), shade: 1 - S(s, 2.5, 2.98), dead: S(s, 1.9, 2.8), arm1: S(s, 2.72, 3.4),
    expr: hear < 1 ? mixE("smile", "hearsIt", hear) : mixE("hearsIt", "afraid", S(s, your, your + 0.4)), talk: x.talk("L16", t), look: down > 0 ? [lerp(0.55, 0.95, down), lerp(-0.85, 0.3, down)] : [0.55 * hear, -0.85 * hear], yaw: 5 * S(s, 0.42, 0.75) + 13 * S(s, your - 0.2, your + 0.15), pitch: -7 * S(s, 0.42, 0.75) + 7 * down, blink: bump(s, 0.05, 0.16) });
  // tight on her face (his feet are just outside the picture); then it draws back and slides right to them
  return see(z, mid([371, 1000], [540, 960], go), [540, 960], inner); }
function s22A(t, x) { const s = x.s, w = x.word("L17", 0) - x.t0, jump = clamp((s - 0.42) / 0.45);
  const inner = feet(t, { dead: 1, arm1: S(s, -0.28, 0.4), toe: 1 - S(s, 0.22, 0.46), curl: S(s, 0.1, 0.24), jump, frost: K(s, [[0.5, 0], [0.64, 0.35], [0.74, 0.38], [0.9, 0.72], [1.0, 0.74], [1.2, 0.95]]), puffAt: x.t0 + 0.62, want: 0.35 + 0.5 * S(s, 0.45, 0.8),
    expr: s < 1.45 ? mixE("afraid", "still", S(s, 0.42, 0.55)) : mixE("still", "no", S(s, 1.45, 1.7)), look: [lerp(0.95, 0, S(s, 0.42, 0.55)), 0.3 - 0.3 * S(s, 0.42, 0.55)], yaw: 18 * (1 - S(s, 0.42, 0.7)) - 8 * S(s, 1.4, 1.7), talk: x.talk("L17", t), shake: clamp((s - w) / 1.1), tears: 0.7 * S(s, 1.3, 2.5), blink: 0.9 * bump(s, 1.3, 0.24) });
  return cam(lerp(1.04, 1.16, S(s, 0.35, 2.7)), [lerp(540, 470, S(s, 0.35, 2.7)), lerp(960, 1040, S(s, 0.35, 2.7))], 0, 0, inner); }
function s22B(t, x) { GD.mood("blue"); const s = x.fs, a = V.JEND.at, R = GR.room("JEND", t, { lamp: 0.22 }), u = S(s, 0.45, 1.2);
  const J = jakob("bust", { ...a.j, y: a.j.y - 8 * Math.sin(Math.PI * S(s, 0.3, 1.2)), roll: a.j.roll - 3 * u, t, wear: "night", lie: true, streak: 1, expr: { from: "sees", to: "decide", u }, tears: 0.15 + 0.35 * S(s, 0.1, 1.3), fill: 0.8, look: [-0.1, 0.05], lit: { side: "left", col: GD.E.rimCold } });
  return cam(1.05 + 0.07 * S(s, -0.3, 1.6), [540, 960], 0, 0, R.back + R.mid + bf(J) + R.front + J.hands + R.over); }
function s22C(t, x) { const s = x.fs, toe = S(s, 0.12, 0.85), back = S(s, 0.5, 1.35), hand = K(s, [[0.8, 0], [1.42, 0.55], [1.68, 0.57], [2.12, 1]]);
  const inner = feet(t, { dead: 1, toe, close: hand, frost: 0.95 * (1 - back), rosy: 0.7 * S(s, 0.9, 1.7), qfrost: 0.7 - 0.2 * S(s, 0.7, 1.6), feetFrost: 0.3 * S(s, 1.95, 2.4), lamp: 0.25 * (1 - S(s, 1.85, 2.15)), want: 0.85 - 0.75 * S(s, 1.5, 2.2), curl: 0.5 * S(s, 1.3, 1.6) * (1 - S(s, 1.7, 1.9)),
    expr: mixE("no", "afraid", S(s, 0.3, 0.7)), look: [lerp(0, 0.95, S(s, 0.2, 0.36)), 0.25 * S(s, 0.2, 0.36)], yaw: lerp(-8, 14, S(s, 0.26, 0.6)), tears: 0.7 - 0.2 * back, puffAt: x.f0 + 1.0, blink: bump(s, 0.18, 0.2) });
  const q = S(s, 0.9, 2.4); return see(lerp(1.1, 1.05, S(s, 0, 0.9)) + 0.16 * q, mid([540, 990], [650, 940], q), mid([540, 990], [560, 930], q), inner); }
const s22 = (t, x) => (x.framing === "A" ? s22A : x.framing === "B" ? s22B : s22C)(t, x);

// ================================================================ 23 out of black: he unfolds
function s23(t, x) { GD.mood("cave"); const s = x.s, a = V.CAVEWIDE.at, C = CV.cave("CAVEWIDE", t, { rise: K(s, [[-0.1, 0.25], [0.6, 1]]), out: clamp((s - 2.55) / 1.2) }), un = K(s, [[-0.1, 0.02], [1.45, 1]]);
  const D = death("cave", { ...a.d, t, seed: 1, unfold: un, bow: 0.65 * S(s, 1.7, 2.9), want: 0.3 + 0.4 * S(s, 1.5, 2) }), J = jakob("tiny", { ...a.j, t, wear: "night", frost: 1, streak: 1, nod: -S(s, 0.2, 1.3) * 0.8, headTurn: 0.7 * S(s, 1.5, 2.1) - 1.2 * S(s, 2.6, 2.95) });
  // out with him as he unfolds, his crown below the caption; after "a life" a small push (1.10) between the little man and Death's face, both whole
  const near = S(s, 2.6, 3.8), z = lerp(1.42, 1, S(s, 0, 1.6)) + 0.02 * S(s, 1.6, 2.7) + 0.08 * near, w0 = mid([330, 1330], [400, 1300], S(s, 0, 2));
  return see(z, mid(w0, [445, 960], near), mid([w0[0], w0[1] + 32 * S(s, 0.6, 1.6)], [470, 1000], near), C.back + bf(D) + D.hands + fume(D) + C.mid + all(J) + C.front + C.over); }

// ================================================================ 24, 26B, 27: the ledge. STUMP, TALL, LITTLE. One drawing for all
function pointAt(p, { t, ang = 128, k = 460, side = 1 }) { const c = Math.cos(ang * Math.PI / 180), s = Math.sin(ang * Math.PI / 180), arm = [[-c * 1.2 * k + s * 0.12 * k, -s * 1.2 * k - c * 0.12 * k], [-c * 3.2 * k, -s * 3.2 * k]], o = { ang, k, side, t }, h0 = deathHand("point", { ...o, x: 0, y: 0 }), q = xy(h0.at.tip), X = p[0] - q[0], Y = p[1] - q[1], h = deathHand("point", { ...o, x: X, y: Y, arm: arm.map(([x, y]) => [x + X, y + Y]) }); return h.back + h.front; }
function ledge(t, { finger = null, stump = {}, tall = {}, little = {}, shield = null, puts = null, over = "" }) { GD.mood("cave"); const a = V.LEDGE.at;
  const G = { x: a.tall.x, y: 1050, k: 340 }, J = puts ? jakob("puts", { ...G, t, wear: "night", little: [a.little.x, a.little.y - 190], ...puts }) : null, g = J ? xy(J.at.candle ?? G) : null;
  const C = CV.cave("LEDGE", t, { split: true, stump: { power: 0.55, ...stump }, tall: J ? { x: g[0], y: a.tall.y + g[1] - G.y } : tall, little });
  const h = shield ? deathHand("shield", { x: a.shield.x + 175 + shield.dx, y: a.shield.y - 70 + shield.dy, ang: 132 + (shield.da ?? 0), k: 520, side: 1, t }) : { back: "", front: "" };
  return C.back + C.mid + (C.parts.ring ?? "") + C.parts.stump + (finger ? pointAt(finger, { t }) : "") + (J ? bf(J) : "") + (C.parts.tall ?? "") + h.back + C.parts.little + h.front + (J ? J.hands : "") + C.front + C.over + over; }
function s24(t, x) { const s = x.fs, a = V.LEDGE.at, f1 = xy(a.finger), f2 = xy(a.finger2);
  if (x.framing === "B") { GD.mood("cave"); const J0 = V.JCAVE.at.j, yo = x.word("L20", "yours.") - x.f0, u = S(s, yo + 0.02, yo + 0.22), ey = S(s, yo + 0.26, yo + 0.4), C = CV.cave("JCAVE", t, {});
    const J = jakob("bust", { ...J0, t, wear: "night", expr: { from: "happyTears", to: "freeze", u }, frost: 1, streak: 1, tears: 0.3 + 0.4 * S(s, 0, 1.4), look: [-0.7 * ey, 0.55 * ey], yaw: J0.yaw - 9 * S(s, yo + 0.32, yo + 0.6), pitch: (J0.pitch ?? 0) - 3 + 3 * S(s, 0, 0.6) + 4 * ey });
    return cam(1.02 + 0.07 * S(s, -0.3, 2), [540, 980], 0, 0, C.back + C.mid + all(J) + C.front + C.over); }
  if (x.framing === "A") { const tw = x.word("L20", "tall") - x.f0, u = O(s, 0.45, tw + 0.12, 0.025), p = [lerp(f1[0] + 560, f1[0], u), lerp(f1[1] - 620, f1[1], u) + 5 * Math.sin(t * 1.3)];
    return cam(1 + 0.05 * S(s, -0.3, 2.6), [560, 1000], 0, 0, ledge(t, { finger: p, tall: { lean: 0.28 * S(s, 0.9, tw + 0.1) }, stump: {}, little: {} })); }
  const he = x.word("L20", "hers.") - x.f0, at = 0.72 + 0.28 * S(s, -0.25, 0.32), dip = K(s, [[he - 0.12, 0], [he + 0.12, 1], [he + 0.55, 0.75]]), p = [lerp(f1[0], f2[0], at), lerp(f1[1], f2[1], at) + 40 * dip];
  const q = S(s, -0.2, 1.7); return see(1.08 + 0.22 * q, mid([540, 1100], [400, 1200], q), mid([540, 1100], [470, 1175], q), ledge(t, { finger: p, stump: { power: 0.55 - 0.2 * dip, lean: -0.3 * dip } })); }

// ================================================================ 25 he takes it: the frost melts off him
function s25(t, x) { GD.mood("cave"); const s = x.s, a = V.CAVETWO.at, C = CV.cave("CAVETWO", t, {}), bk = x.word("L21", "back.") - x.t0, take = clamp((s - (bk - 0.05)) / 0.85), melt = 1 - S(s, bk + 0.55, bk + 1.55), turn = clamp((s - 2.75) / 0.95), hold = S(s, bk + 0.5, bk + 0.75), let0 = 1.633, id = GD.uid("th");   // 85.5: his lobes open, the hand draws back, empty
  const D = death("offer", { ...a.d, t, seed: 1, lift: S(s, -0.1, 0.5), open: S(s, let0, let0 + 0.3), talk: x.talk("L21", t), dx: 222 * S(s, let0 + 0.06, let0 + 0.44) + 40 * S(s, 2.1, 3.6), dy: 10 * S(s, let0 + 0.06, let0 + 0.42), roll: a.d.roll + 4 * S(s, 1.5, 2.6), want: 0.25 + 0.2 * S(s, 1.4, 1.9) });
  const J = jakob("takes", { ...a.j, t, wear: "night", take, turn, frost: melt, melt: true, streak: melt, wet: 0.6 * (1 - melt), expr: s < 1.9 ? mixE("freeze", "wonder", S(s, 0.2, 0.7)) : mixE("wonder", "tender", S(s, 1.9, 2.4)), look: [0.3, 0.1 + 0.4 * S(s, 1.55, 1.75)], ...(s > 1.4 && s < 3 ? { blink: bump(s, 2.6, 0.18) } : {}) });
  const g0 = xy(D.at.grip ?? a.candle), g1 = xy(J.at.candle ?? a.candle), g = [lerp(g0[0], g1[0], hold), lerp(g0[1] - 177, g1[1], hold)], step = K(s, [[3.2, 0], [4.3, 1]]);
  const Kd = WX.candle3({ which: "tall", x: g[0], y: g[1] + 250, w: 72, h: 420, t, lean: 0.35 * step }), mv = `translate(${(-240 * step).toFixed(1)} ${(-14 * Math.sin(Math.PI * step)).toFixed(1)})`;
  return cam(1.02 + 0.05 * S(s, 0, 4.2), [500, 1080], 0, 0, C.back + bf(D) + C.mid + wrap(mv, J.back + J.front) + `<g id="${id}">${D.hands}</g>` + wrap(mv, Kd.svg) + (s < let0 + 0.3 ? `<clipPath id="${id}c"><path d="${D.thumb.d}"/></clipPath><g clip-path="url(#${id}c)"><use href="#${id}"/></g>` : "") + wrap(mv, J.hands) + fume(D) + C.front + C.over + wrap(mv, Kd.glow)); }

// ================================================================ 26 "And the little one?"
function s26(t, x) { const s = x.fs, a = V.LEDGE.at;
  if (x.framing === "A") { GD.mood("cave"); const J0 = V.JCAVE.at.j, C = CV.cave("JCAVE", t, {}), eye = S(s, 0.05, 0.2), hd = O(s, 0.12, 0.5, 0.05);
    const J = jakob("bust", { ...J0, t, wear: "night", over: true, talk: x.talk("L22", t), expr: mixE("tender", "dread", 0.55 * S(s, 0.35, 0.9)), yaw: J0.yaw + 6 - 52 * (1 - hd), pitch: 10 * hd, frost: 0, streak: 0, wet: 0.5, look: [0.5 * eye, 0.45 * eye] });
    return cam(1.02 + 0.05 * S(s, -0.2, 1.4), [540, 980], 0, 0, C.back + C.mid + all(J) + C.front + C.over); }
  const co = x.word("L23", "comes") - x.f0, near = S(s, 0, 1.2), lean = 0.12 + 0.1 * Math.sin(t * 4.1) * (1 - S(s, co - 0.2, co + 0.2)) + 0.62 * S(s, co - 0.1, co + 0.7);
  const q = S(s, -0.3, 3.93); return see(lerp(1.08, 1.42, q), mid([540, 960], [760, 1250], q), mid([540, 960], [560, 1080], q), ledge(t, { tall: null, little: { lean }, shield: { dx: 26 * (1 - near) - 10 * S(s, co, co + 0.9), dy: -14 * (1 - near) + 5 * Math.sin(t * 0.9), da: 4 * (1 - near) } })); }

// ================================================================ 27 he gives it back
function s27(t, x) { const s = x.s, gone = S(s, 0, 0.62), u = K(s, [[-0.12, 0.05], [0.95, 1]]), rest = clamp((s - 0.98) / 0.78), away = clamp((s - 1.95) / 0.55);
  const q = S(s, -0.05, 0.85), e = S(s, 1.35, 2.75);   // starts where 26B stands, draws back as the tall candle comes home, ends on the stump
  return see(lerp(1.42, 1.05, q) + 0.14 * e, mid(mid([760, 1250], [540, 960], q), [400, 1150], e), mid(mid([560, 1080], [540, 960], q), [440, 1110], e), ledge(t, { puts: { u, rest, away, frost: S(s, 1.5, 1.92) }, stump: { out: clamp((s - 1.6) / 0.95) }, little: { lean: 0.74 * (1 - S(s, 0.1, 0.7)) }, shield: gone < 1 ? { dx: -10 + 520 * gone, dy: 5 * Math.sin(t * 0.9) - 60 * gone } : null })); }

// ================================================================ 28 a new stump on his coat
const s28 = (t, x) => { GD.mood("cave"); return cam(1.02 + 0.4 * S(x.s, 0.2, 2.4) + 0.02 * S(x.s, 1.6, 3), [550, 1060], 0, -40 * S(x.s, 0.3, 2.4), DH.coatClose({ t, smoke: clamp(0.12 + x.s / 1.25), reveal: clamp((x.s - 0.7) / 1.15) })); };

// ================================================================ 29 she wakes, the foot is cold
function s29(t, x) { GD.mood("dawn"); const s = x.s, a = V.FEET.at, w = x.voEnd("L24") - x.t0, R = GR.room("FEET", t, { door: 0.5 + 0.03 * Math.sin(t * 1.1), lamp: 0 }), F = feetUp({ x: a.feet.x, y: a.feet.y, w: a.feet.w, whose: "jakob", white: 1, frost: 0.3, t });
  // "Jakob?" is over at w: +.25 the smile stands still, her thumb feels the cold; +.55 the eyes open, to the foot; then the smile falls off: by 100.5 she knows
  const lid = S(s, w + 0.52, w + 0.66), fall = S(s, w + 0.6, w + 0.86), hd = O(s, w + 0.6, w + 0.95, 0.05);
  const A = anna("pillowFront", { ...a.a, t, out: 1, close: 1, rub: K(s, [[0.2, 0.3], [0.55, 0.7], [0.9, 0.4], [w + 0.05, 0.75], [w + 0.28, 0.75], [w + 0.48, 0.2], [w + 0.56, 0.25]]), hold: xy(a.hold), rosy: 1 - 0.6 * S(s, w + 0.55, w + 1.1), talk: x.talk("L24", t), expr: mixE(mixE("wake", { name: "fades", ms: 1, mo: 0, bi: 0.02 }, lid), "knows", fall), yaw: a.a.yaw - 4 + 9 * S(s, 0.35, 0.8) + 9 * hd, pitch: (a.a.pitch ?? 0) + 4 * (1 - S(s, 0.1, 0.7)) - 2 * hd, look: [0.95 * lid, 0.12 * lid], blink: 0 });
  return cam(1.03 + 0.09 * S(s, 0, 2.6), [580, 1080], 0, 0, R.back + R.doorFront + R.mid + bf(A) + F.svg + F.needles + A.hands + R.front + R.over); }

// ================================================================ 30 turn round!
function s30(t, x) { GD.mood("dawn"); const s = x.s, a = V.FEETWIDE.at, no = x.word("L25", "no") - x.t0, amp = S(s, 0.4, 1.3), R = GR.room("FEETWIDE", t, { cold: S(s, 0.45, 1.6), rock: 5 * amp * Math.sin((s - 0.4) * 4.4) }), turn = S(s, no + 0.16, no + 1.1), eye = S(s, no, no + 0.14);   // eyes first, then the head to the cradle
  const F = feetUp({ x: a.feet.x, y: a.feet.y, w: a.feet.w, whose: "jakob", white: 1, frost: 0.3, t }), A = anna("pillowFront", { ...a.a, yaw: a.a.yaw + 14 + 28 * turn, t, rosy: 0.4, out: 1, close: 1, hold: [a.feet.x - 55, a.feet.y + 50], expr: "knows", look: [0.95, 0.12 - 0.42 * eye], blink: bump(s, 0.62, 0.17) }), B = baby("cradle", { ...V.CRADLE.at.b, ...R.at.b, t, wave: S(s, 0.9, 1.4), expr: mixE("calm", "delight", S(s, 1, 1.5)) });
  return cam(1.02 + 0.15 * S(s, 0.2, 2.7), [640, 1040], 0, 0, R.back + bf(B) + (B.hands ?? "") + R.doorFront + R.mid + bf(A) + F.svg + F.needles + A.hands + R.front + R.over); }

// ================================================================ 31 = picture 7, in the morning
function s31(t, x) { const s = x.s, eye = S(s, 2.15, 2.6), hd = S(s, 2.3, 3.1);   // the flames slide first, his head follows, late and slow; then nothing moves but smoke
  return cradle7(t, { dawn: true, finger: K(s, [[-0.25, 0.05], [0.55, 1]]), close: S(s, 0.5, 1.0), want: 0.15 + 0.7 * eye, look: [lerp(0.6, -0.25, eye), lerp(0.6, 0, eye)], turn: hd, talk: x.talk("L26", t), z: 1 + 0.11 * S(s, 0, 3.9) }); }

export const shots = [{ shot: 16, draw: s16 }, { shot: 17, draw: s17 }, { shot: 18, draw: s18 }, { shot: 19, draw: s19 }, { shot: 20, draw: s20 }, { shot: 21, draw: s21 }, { shot: 22, draw: s22 }, { shot: 23, draw: s23 }, { shot: 24, draw: s24 }, { shot: 25, draw: s25 }, { shot: 26, draw: s26 }, { shot: 27, draw: s27 }, { shot: 28, draw: s28 }, { shot: 29, draw: s29 }, { shot: 30, draw: s30 }, { shot: 31, draw: s31 }];

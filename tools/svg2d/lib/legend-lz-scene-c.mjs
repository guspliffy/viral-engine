// La Lechuza, new version: THE SCENES OF PART C (composer SC, 22 Dec 2026): 13-19c, 21b, 22b, 23 (THE LAST PICTURE). Truth: SHOT-SPEC.md, key-I6, key-I8.
// ============================== USAGE ==============================
//   import * as C from ".../legend-lz-scene-c.mjs";     C.draw(shot, t, x) -> frame body of that shot at board time t (x = the board's kit).   The board calls LZ.resetIds() + LZ.mood() before.
//   One function per framing, each takes a plain state object and returns the whole frame body (without grade, vignette, grain):
//     leftw({ t, tips, luz, face, z })          13      rightw({ t, arms, bump, luz, grandma, z })          14a 15a
//     feath({ t, rise, part, luz, foot: { y, toes, rot, hand }, z })     14b 15b    wall({ t, luz, baby, owlSt, face, grandma, shadow, sheetEdge, doorLight, z })     16 18b
//     close({ t, luz, baby, doorLight, z })     17     far({ t, grandma, z })     18a     breath({ t, chest, face, st, z })     19a
//     wallTop({ t, st, face, gone, window, z })     19c     across({ t, lit, chest, shadow })     21b     neigh({ t, face, chest, latch, crack, hand, push })     22b 23
//     15c = SB's front(st), 19b = SB's knot(st) (legend-lz-scene-b.mjs)
//   luz = { pose, st: (q) => ({...}), head: (q) => ({...}) } with q = seconds of the shot (functions: her plait trails by itself).     face = fields of owlHead.
// Pure functions of their numbers: no state, no random, no clock.
import * as LZ from "./legend-lz-look.mjs";
import * as LP from "./legend-lz-plan.mjs";
import * as YD from "./legend-lz-yard.mjs";
import * as LN from "./legend-lz-lane.mjs";
import * as PR from "./legend-lz-props.mjs";
import { front, knot } from "./legend-lz-scene-b.mjs";
import { luzAt } from "./folklore/cast/lz-luz.mjs";
import { nico, blinkAt as nicoBlink } from "./folklore/cast/lz-nico.mjs";
import { gma, blinkAt as gmaBlink } from "./folklore/cast/lz-gma.mjs";
import { limb, skinOf } from "./folklore/cast/lz-hands.mjs";
import { owl, owlHead } from "./folklore/cast/owl2.mjs";
import { kit } from "./folklore/cast/owl2-feathers.mjs";
import { featherWall, babyBreath } from "./folklore/cast/owl2-wings.mjs";
import { strayFeathers } from "./folklore/cast/owl2-flight.mjs";
const { E, M, clamp, lerp, mix } = LZ, V = LP.VIEWS;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const out = (u) => 1 - (1 - clamp(u)) ** 3, inn = (u) => clamp(u) ** 2.4;
// keys: K(t, [[t0, v0], [t1, v1], ...]) eased between
export const K = (t, k, f = ease) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], f((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };
const hit = (t, a, amp, d = 0.3) => (t < a || t > a + d ? 0 : amp * Math.sin((t - a) * 62) * (1 - (t - a) / d));   // a short shake
const g = (tr, s) => `<g transform="${tr}">${s}</g>`;
const RIM = { moonL: { side: -1, col: E.moonRim, a: 0.75 }, moonR: { side: 1, col: E.moonRim, a: 0.75 } };
const girl = (o, t) => luzAt(o.pose, t, o.st, o.head ?? (() => ({})));

// ---------------------------------------------------------------- framings
export function leftw({ t, tips = 0, luz, face = {}, z = 1, gust = 0 }) {
  const Y = YD.yard("LEFTW", t, { gust }), W = featherWall("LEFTW", { t, tips }), h = owlHead({ ...V.LEFTW.heads.owl, t, rim: RIM.moonL, ...face }), L = girl({ pose: "lean", ...luz }, t);
  return g(LP.cam(z, [600, 900]), Y.back + W.back + h.back + h.front + L.svg + W.front + Y.front + Y.light);
}
// torn feathers at the edge of the hole that lie over her sleeves (15a)
const lap = (t) => { const F = kit({ k: 370, t, seed: 21, rim: RIM.moonR, wind: 0 }); return [[392, 1345, 82, 235, 44], [352, 1330, 98, 215, 40], [452, 1075, 74, 225, 44], [396, 1062, 88, 262, 46]].map(([x, y, ang, len, w], i) => F.feather(i % 2 ? "covert" : "plain", { x, y, ang, len, w, seed: 40 + i, tone: i % 2 ? 0.2 : -0.3 })).join("") + F.defs(); };
export function rightw({ t, arms = 0, luz, bump = {}, grandma = null, z = 1, dx = 0, gust = 0, inside = false }) {      // inside: her arms go out in the dark of the hole (a mask along its middle)
  const Y = YD.yard("RIGHTW", t, { gust }), W = featherWall("RIGHTW", { t, arms, bump }), L = girl(luz, t), id = LZ.uid("hole"), G = grandma ? gma("tiny", { ...V.RIGHTW.heads.gma, t, view: "away", knots: 12, rim: RIM.moonR, ...grandma.st }, { blink: gmaBlink(t, 3), ...grandma.head }) : null;
  return g(LP.cam(z, [480, 1050], [dx, 0]), Y.back + (G ? G.svg : "") + W.back + (inside ? `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="392" x2="428" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1400" height="2200"><rect x="-100" y="-100" width="1400" height="2200" fill="url(#${id}g)"/></mask><g mask="url(#${id})">${L.svg}</g>${lap(t)}` : L.svg) + W.front + Y.front + Y.light);
}
export function feath({ t, rise = 0, part = 0, luz = null, foot = null, z = 1, dy = 0 }) {
  const Y = YD.yard("FEATH", t), W = featherWall("FEATH", { t, rise, part }); let mid = "", top = ""; const swell = LP.cam(1 + 0.022 * rise, [380, 1000], [0, -8 * rise]);      // the whole patch swells with the breath
  if (foot && part > 0.45) {
    const F = nico("foot", { x: V.FEATH.foot.x + (foot.dx ?? 0), y: foot.y, h: 430, toes: foot.toes, rot: foot.rot ?? 0, t }); mid = F.svg;
    if (foot.hand > 0) { const a = F.at.ankle, to = [lerp(1240, a[0] + 26, out(foot.hand)), lerp(a[1] + 330, a[1] - 56, out(foot.hand))], A = limb({ from: [1420, a[1] + 700], to, pose: "open", poseTo: "wheel", u: ease(foot.hand * 1.6 - 0.5), aim: 196, side: -1, bend: 1, k: 590, sleeve: "gown", size: "child", skin: skinOf("skin"), owner: "luz.R", holds: "foot" }); top = A.arm + A.hand.svg; }
  }
  if (luz) top += girl(luz, t).svg;
  return g(LP.cam(z, [540, 980], [0, dy]), Y.back + g(swell, W.back) + mid + g(swell, W.front) + top + Y.front + Y.light);
}
export function wall({ t, luz, baby, owlSt = null, face = {}, grandma = null, shadow = "", sheetEdge, doorLight = 0, z = 1, px = [700, 1100], d = [0, 0], gust = 0 }) {
  const Y = YD.yard("WALL", t, { shadow, doorLight, gust, ...(sheetEdge ? { sheetEdge } : {}) }), L = girl({ pose: "sit", ...luz }, t), b = V.WALL.heads.nico;
  const N = nico("held", { x: b.x, y: b.y + (baby.dy ?? 0), k: b.k, t, ...baby.st }, { blink: nicoBlink(t, 2), ...baby.head }), G = grandma ? gma("tiny", { ...V.WALL.heads.gma, t, view: "front", knots: 12, rim: RIM.moonL, ...grandma.st }, grandma.head ?? {}) : null, O = owlSt ? owl("corner", { ...V.WALL.heads.owl, t, ...owlSt }, face) : null;
  return g(LP.cam(z, px, d), Y.back + (G ? G.svg : "") + (O ? O.back : "") + Y.mid + (O ? O.body : "") + L.back + L.front + (O ? O.head : "") + N.svg + L.hands + Y.front + Y.light);
}
export function close({ t, luz, baby = {}, doorLight = 0.62, z = 1, d = [0, 0] }) {
  const Y = YD.yard("LCLOSE", t, { doorLight }), L = girl({ pose: "cheek", ...luz }, t), N = nico("hairBig", { x: 318, y: 1368, k: V.LCLOSE.heads.nico.k, t, ...baby });
  return g(LP.cam(z, [500, 900], d), Y.back + L.back + L.front + N.svg + L.hands + Y.mid + Y.front + Y.light);
}
export function far({ t, grandma, z = 1, doorLight }) {
  const Y = YD.yard("FAR", t, doorLight === undefined ? {} : { doorLight }), p = V.FAR.heads.gma, G = gma("tiny", { ...p, t, view: "front", knots: 12, rim: { side: -1, col: E.rim, a: 0.8 }, ...grandma.st }, { blink: gmaBlink(t, 4), ...grandma.head });
  return g(LP.cam(z, [p.x, p.y + 120]), Y.back + YD.castShadow({ x: p.x, y: p.y + 5.7 * p.k, rx: p.k * 0.8 }, "FAR") + G.svg + Y.mid + Y.front + Y.light);
}
export function breath({ t, chest = 0, face = {}, st = {}, z = 1, d = [0, 0] }) {
  const Y = YD.yard("BREATH", t), O = owl("bust", { ...V.BREATH.heads.owl, t, chest, ...st }, face);
  return g(LP.cam(z, [540, 760], d), Y.back + O.svg + Y.front + Y.light);
}
export function wallTop({ t, st = {}, face = {}, gone = false, window = 0, z = 1, strays = "", gust = 0 }) {
  const Y = YD.yard("WALLTOP", t, { window, gust }), O = gone ? "" : owl("wallTop", { t, rim: RIM.moonL, ...st }, face).svg;
  return g(LP.cam(z, [590, 1040]), Y.back + O + Y.front + Y.light + strays);
}
// the buttress: a flat piece of the dark wall first; the window's light and the breath bring the feathers out of it
export function across({ t, lit = 0, chest = 0, shadow = "", tall = {}, z = 1 }) {
  const N = LN.lane("ACROSS", t, { lit, shadow }), b = N.at("buttress"), k = 218, st = { x: b.x, y: b.y - 3.36 * k - 16 * chest, k, t, chest, lift: chest, wind: 0, ...tall }, face = { yaw: -165, pitch: 18, roll: -7, bristle: 0.4 * chest, ...(tall.head ?? {}) };
  const flat = owl("tall", { ...st, flat: mix(M.owallD, E.ink, 0.22) }, face).svg, O = owl("tall", { ...st, rim: { side: 1, col: E.moonRim, a: 0.55 }, rim2: lit > 0.02 ? { side: -1, col: E.rim, a: 0.8 * lit } : null }, face).svg;
  return g(LP.cam(z, [600, 930]), N.back + flat + `<g opacity="${LZ.n(0.24 + 0.38 * lit + 0.25 * chest)}" style="filter:brightness(${LZ.n(lerp(0.5, 0.8, lit))})">${O}</g>` + N.front + N.light);
}
// NEIGH: 22b and 23 are one take, one slow push on her head (push 0..1 = z 1 .. 1.15)
export function neigh({ t, face = {}, st = {}, chest = 0, latch = 0, crack = 0, hand = 0, rock = 0, push = 0 }) {
  const probe = LN.lane("NEIGH", t, {}), lit = probe.at("lit"), shadow = PR.neighbourShadow({ x0: lit.x0, x1: lit.x1, y0: lit.y0, y1: lit.y1, u: hand, latch: [lit.x0 + (lit.x1 - lit.x0) * 0.42, lit.y0 + (lit.y1 - lit.y0) * 0.1], rock, t }).svg;
  const p = V.NEIGH.heads.owl, N = LN.lane("NEIGH", t, { shadow, latch, crack }), O = owl("back", { ...p, t, chest, rim: RIM.moonR, rim2: { side: -1, col: E.rim, a: 0.9 }, ...st }, face);
  return g(LP.cam(lerp(1, 1.15, push), [p.x, p.y]), N.back + O.svg + N.front + N.light);
}

// ---------------------------------------------------------------- the shots
const S = {};
S["13"] = (s, x) => {
  const u = (q) => K(q, [[0, 0], [0.42, 1.06], [0.56, 1], [2.95, 1], [3.3, 0.45]]);
  return leftw({ t: s, z: lerp(1, 1.05, x.u), tips: 0.66 * clamp((s - 1.0) / 2.0), face: { pitch: 10, look: [-0.7, 0.9], smile: 0.95 * ease((s - 1.3) / 1.7) },
    luz: { st: (q) => ({ ...V.LEFTW.heads.luz, u: u(q), rim: RIM.moonL, breath: 0.3 }), head: (q) => ({ expr: q > 2.6 ? { from: "listen", to: "dread", u: ease((q - 2.6) / 0.3) } : { from: "wide", to: "listen", u: ease((q - 0.3) / 0.25) }, look: [K(q, [[0.3, 0.9], [0.5, 0.2], [1.3, 0.2], [1.45, -0.5], [2.3, -0.5], [2.45, 0.6]]), K(q, [[0.4, 0], [0.6, -0.25], [2.3, -0.2], [2.45, 0.2]])] }) } });
};
S["14a"] = (s, x) => rightw({ t: s, z: lerp(1, 1.04, x.u), bump: { breath: 0 }, dx: hit(s, 0.27, 6),
  luz: { pose: "lean", st: (q) => ({ ...V.RIGHTW.heads.luz, x: V.RIGHTW.heads.luz.x + 420 * (1 - out(q / 0.3)), flip: true, u: K(q, [[0.05, 0], [0.32, 1.05], [0.46, 1]]), rim: RIM.moonR, breath: q < 0.9 ? 1 : 0 }),
    head: (q) => ({ expr: q >= 0.95 ? { from: "listen", to: "dread", u: ease((q - 0.95) / 0.25) } : { from: "wide", to: "listen", u: ease((q - 0.25) / 0.2) }, look: [K(q, [[0.3, -0.8], [0.5, -0.3], [0.95, -0.3], [1.1, 0.35]]), K(q, [[0.3, 0], [0.95, -0.1], [1.1, -0.35]])] }) } });
S["14b"] = (s, x) => {
  const G = x.cues.gasp - x.t0, rs = (q) => K(q, [[G, 0], [G + 0.17, 1], [G + 0.45, 0.1], [G + 0.75, 0.8], [G + 1.05, 0.15]]), r = rs(s);
  return feath({ t: s, rise: 3.2 * r, z: lerp(1, 1.05, ease(x.u)),
    luz: { pose: "lean", st: (q) => ({ x: 1030 + 5 * rs(q), y: 900, k: 780, flip: true, u: 1, breath: q > G + 0.35 ? 1 : 0, rim: RIM.moonR }),
      head: (q) => ({ roll: -15, yaw: -22, expr: { from: "dread", to: "hope", u: ease((q - G - 0.12) / 0.3) }, look: [K(q, [[0.1, -0.2], [0.5, -0.75], [G + 0.1, -0.75], [G + 0.2, -0.95]]), K(q, [[0.1, -0.2], [0.5, 0.15], [G + 0.1, 0.15], [G + 0.2, 0.3]])], tear: K(q, [[G + 0.2, 0], [G + 0.95, 0.65]]), blink: 0 }) } });
};
S["15a"] = (s, x) => {
  const u = (q) => K(q, [[0.05, 0], [0.33, 0.8], [0.6, 0.8], [0.85, 1]]) + 0.03 * Math.sin(q * 19) * clamp((q - 0.85) * 5);
  return rightw({ t: s, inside: s > 0.2, arms: out((s - 0.1) / 0.2), bump: { breath: babyBreath(s) }, z: lerp(1.02, 1.07, x.u), dx: hit(s, 0.33, 5) + hit(s, 0.85, 4),
    luz: { pose: "armsIn", st: (q) => ({ ...V.RIGHTW.heads.luz, y: lerp(930, 850, u(q)), u: u(q), armL: [lerp(450, -260, u(q)), lerp(1200, 1215, u(q))], armR: [lerp(480, -240, u(q)), lerp(1290, 1262, u(q))], rim: RIM.moonR }), head: (q) => ({ expr: "brave", blink: ease((q - 0.1) / 0.12) }) },
    grandma: { st: { x: 978, y: 582, k: 92 }, head: { expr: "away", yaw: lerp(20, 78, ease((s - 0.25) / 0.35)) } } });
};
S["15b"] = (s, x) => feath({ t: s, part: clamp((s - 0.05) / 0.22), rise: 0.3 * babyBreath(s), z: lerp(1, 1.04, x.u), dy: hit(s, 0.42, 4),
  foot: { y: K(s, [[0.16, 1000], [0.38, 1225], [0.48, 1180]]), toes: K(s, [[0.38, 0], [0.56, 1.0], [0.72, 0.55], [0.84, 0.9], [1.1, 0.6]]), rot: 5 * Math.sin((s - 0.4) * 9) * clamp((s - 0.4) * 4) * clamp(1.3 - s), hand: (s - 0.44) / 0.24 } });
S["15c"] = (s, x) => {
  const p = V.FRONT.heads.luz, u = (q) => clamp((q + 0.04) / 0.42), k = 165, X = 610, Yh = 1330;
  return front({ t: s, cam: { z: lerp(1.33, 1.37, x.u), at: [1060, 1640] }, ground: [330, 1790], gma: null,
    owl: { bumpL: { size: 0 }, openL: 1, openR: inn((s - 0.7) / 0.25), head: { smile: 0, pitch: 14, look: [K(s, [[0.78, -0.2], [0.86, 0.9], [1.2, 0.9], [1.27, 0]]), 0.9] } },
    luz: { pose: "out", blanket: false, k, dx: X - p.x, dy: Yh - p.y, st: (q) => ({ u: u(q), rim: RIM.moonR }), head: (q) => ({ expr: q < 0.45 ? "brave" : { from: "brave", to: "dread", u: ease((q - 0.45) / 0.25) }, look: [0.5 * ease((q - 0.85) / 0.1), -0.9 * ease((q - 0.5) / 0.1)] }),
      hold: (L) => nico("held", { x: L.at.headAt.x - 0.5 * k, y: L.at.headAt.y + 0.33 * k, k: 0.69 * k, t: s, sockOn: 0, cry: 1, rim: RIM.moonL }, { expr: "cry", talk: x.nicoCry * (0.6 + 0.4 * Math.sin(s * 11)) }).svg } });
};
S["16"] = (s, x) => {
  const y0 = V.WALL.heads.luz.y, sh = ease((s - 1.5) / 2.1), sink = (q) => -150 * (1 - out((q + 0.12) / 0.7)), lamp = { side: -1, col: E.rim, a: 0.8 };
  const shadow = s < 1.45 ? "" : owl("shadow", { x: 600, y: lerp(1330, 560, sh), k: lerp(300, 330, sh), t: 0, col: mix(M.owallD, E.ink, 0.32), col2: mix(M.owallD, E.ink, 0.05), a: lerp(0.35, 0.9, ease((s - 1.5) / 0.9)) }, { bristle: 1 }).svg;
  return wall({ t: s, sheetEdge: 340, doorLight: 1, shadow, z: lerp(0.98, 1.04, ease(x.u)), px: [640, 1000],
    luz: { st: (q) => ({ ...V.WALL.heads.luz, y: y0 + sink(q), arms: q < 0.95 ? { from: "hug", to: "up", u: ease((q - 0.45) / 0.35) } : q < 1.95 ? { from: "up", to: "sock", u: ease((q - 1.0) / 0.5) } : { from: "sock", to: "hug", u: ease((q - 1.98) / 0.45) }, rim: lamp }),
      head: (q) => ({ expr: q < 1.9 ? { from: "relief", to: "tender", u: ease((q - 0.3) / 0.4) } : { from: "tender", to: "blessed", u: ease((q - 2.1) / 0.35) }, pitch: K(q, [[0.5, 0], [0.85, 12], [1.95, 12], [2.4, 3]]), roll: K(q, [[2.05, 5], [2.55, -9]]), ...(q < 1.95 ? { look: [-0.5, 0.8] } : {}) }) },
    baby: { dy: sink(s), st: { sockOn: K(s, [[0.95, 0], [1.9, 1]]), rim: lamp }, head: { expr: { from: "sleepy", to: "smile", u: ease((s - 1.2) / 0.5) }, look: [K(s, [[1.9, 0.1], [2.05, 0.6]]), K(s, [[1.9, 0.8], [2.05, -0.2]])] } } });
};
S["17"] = (s, x) => {
  const T0 = x.t0, a = x.LINE.L13.at - T0, sw = (x.word("L13", 4) ?? 73.5) - T0, ve = x.LINE.L13.voEnd - T0, b = x.LINE.L14.at - T0, e = x.LINE.L14.voEnd - T0;
  return close({ t: s, z: lerp(1, 1.045, x.u), doorLight: 0.75 * (1 - 0.9 * ease((s - e + 0.05) / 0.6)),
    luz: { st: (q) => ({ ...V.LCLOSE.heads.luz, breath: 1, drop: K(q, [[ve, 0], [b - 0.12, -0.02], [e, 0.02]]), rim: { side: -1, col: E.rim, a: 0.7 * (1 - ease((q - e) / 0.5)) } }),
      head: (q) => ({ expr: { from: "tender", to: "blessed", u: ease((q - a - 0.25) / 0.6) }, blink: 1, talk: x.talk("L14", q + T0), roll: K(q, [[0.1, -13], [a + 0.5, -15], [sw, -15], [sw + 0.45, -19], [b, -18], [e, -16.5]]), pitch: K(q, [[0.2, 6], [sw + 0.4, 9], [b - 0.1, 4], [b + 0.5, 7]]), tear: K(q, [[ve - 0.2, 0], [e, 1]], (v) => v) }) } });
};
S["18a"] = (s, x) => {
  const T0 = x.t0, w = (x.word("L15", 1) ?? 77.45) - T0;
  return far({ t: s, z: lerp(1.02, 1.12, ease(x.u)), grandma: { st: { breath: 1, lean: K(s, [[w - 0.1, 0], [w + 0.4, 1.6]]) }, head: { expr: "horror", talk: x.talk("L15", s + T0), roll: K(s, [[w, 0], [w + 0.25, -3], [w + 0.6, 3], [w + 1, 0]]) } } });
};
S["18b"] = (s, x) => {
  const j = clamp((s - 0.6) / 0.1);
  return wall({ t: s, z: lerp(1.02, 1.045, x.u), px: [760, 1000], owlSt: { reach: 0.12 + 0.1 * (j < 1 ? inn(j) : 1), drop: 0.04 + 0.03 * (j < 1 ? inn(j) : 1), swing: (q) => (q < 0.62 ? 0 : 16 * Math.exp(-(q - 0.62) * 2.2) * Math.cos((q - 0.62) * 9)) }, face: { smile: 0, look: [0.75, 0.85] },
    grandma: { head: { expr: "horror" } },
    luz: { st: (q) => ({ ...V.WALL.heads.luz, arms: "hug", breath: 0, rim: RIM.moonL }), head: (q) => ({ expr: { from: "blessed", to: "knows", u: ease((q - 0.02) / 0.16) }, roll: -9, pitch: 3, blink: 0, look: [K(q, [[0.1, 0], [0.35, -0.55], [0.62, -0.55], [0.7, -0.9]]), K(q, [[0.1, 0.25], [0.35, 0], [0.7, -0.15]])] }) },
    baby: { st: { sockOn: 1, rim: RIM.moonL, breath: 0.5 }, head: { blink: 0, expr: { from: "smile", to: "quiet", u: ease((s - 0.05) / 0.3) }, yaw: lerp(20, -8, ease((s - 0.1) / 0.3)), pitch: lerp(0, -14, ease((s - 0.1) / 0.3)), look: [lerp(0.4, -0.4, ease(s / 0.15)), lerp(-0.2, -0.9, ease(s / 0.15))] } } });
};
S["19a"] = (s, x) => {
  const B = x.cues.breathIn - x.t0;
  return breath({ t: s, chest: x.chest, z: lerp(1, 1.06, ease(x.u)), st: { lift: 0.95 * ease((s - B - 0.12) / 0.75) }, face: { talk: 0.5 * (1 - ease(s / 0.14)), smile: 0, breath: ease((s - B - 0.3) / 0.8), bristle: ease((s - B - 0.42) / 0.8) } });
};
S["19b"] = (s, x) => knot({ t: s, cam: { z: lerp(1.36, 1.44, x.u), at: [540, 1330], d: [0, -170] }, gma: { pose: "unravel", st: () => ({ u: K(s, [[0.06, 0], [0.56, 0.45], [1.3, 1]], (v) => v) }), head: () => ({ expr: "empty", pitch: 14, look: [0, 1] }) } });
S["19c"] = (s, x) => {
  const G = 1.2, f = (s - G) * 30, y0 = 905, up = clamp((f - 2) / 5);
  return wallTop({ t: s, z: lerp(1.0, 1.05, x.u), window: ease((s - 0.55) / 0.15), gust: f < 2 ? 0 : Math.exp(-(f - 2) / 12), gone: f >= 7,
    st: { drop: -0.26 + 0.1 * clamp(f / 2), reach: -0.12, y: y0 + (f > 0 ? 40 * clamp(f / 1.6) : 0) - 1500 * up ** 2.1, open: clamp((f - 0.6) / 2.2), down: clamp((f - 3.2) / 2.2), wind: f > 0 ? 0 : 1 },
    face: { yaw: K(s, [[0.3, 152], [0.56, 90]]), pitch: 6, roll: K(s, [[0.3, 0], [0.56, 12]]) },
    strays: f < 3 ? "" : strayFeathers(s, { at: G + 0.1, n: 6, from: [590, 1050], power: 900, size: 100, fall: 210, seed: 7, life: 2 }) });
};
S["21b"] = (s, x) => {
  const w = x.cues.windowLit - x.t0, L = LN.lane("ACROSS", s, {}).at("lit");
  return across({ t: s, lit: K(s, [[w, 0], [w + 0.12, 0.75], [w + 0.2, 0.6], [w + 0.35, 1]]), chest: x.chest, z: lerp(1, 1.05, x.u), shadow: PR.neighbourShadow({ x0: L.x0, x1: L.x1, y0: L.y0, y1: L.y1, u: 0, latch: [L.x1, L.y0], rock: 3 * Math.sin(s * 3), t: s }).svg });
};
S["22b"] = (s, x) => neigh({ t: s, chest: x.chest, push: 0.35 * x.u, hand: ease((s - 0.9) / 1.9) * 0.85, rock: 2.5 * Math.sin(s * 2.6), face: { yaw: 210, tip: 4, smile: 0.6, cry: 0.5 * x.herCry, bristle: 0.55 + 0.35 * x.chest } });
S["23"] = (s, x) => {
  const a = x.cues.turnHead - x.t0, lb = x.cues.lastBreath - x.t0, la = x.cues.latch - x.t0, u = ease((s - a) / 1.0), br = s < lb ? 0 : x.chest;
  return neigh({ t: s, chest: x.chest, push: lerp(0.35, 1, ease((s - 0.1) / (la - 0.3))), hand: lerp(0.85, 1, ease((s - la + 0.5) / 0.5)), rock: 0, latch: ease((s - la) / 0.16), crack: ease((s - la - 0.05) / 0.3),
    face: { yaw: lerp(210, 10, u), tip: 4, smile: ease((s - a - 0.2) / 0.5), bristle: 0.55 + 0.35 * x.chest, breath: 0.3 * br } });
};
export const draw = (shot, t, x) => S[shot](t - x.t0, x);

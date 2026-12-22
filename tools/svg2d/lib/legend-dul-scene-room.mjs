// The Dullahan: THE PICTURES of shots 13-19, 20B, 21, 22, 24-33 and their movement (composer SB, Opus 5.6, 22 Dec 2026).
// ============================== USAGE ==============================
//   export function draw(shot, t, x) -> the frame's svg body WITHOUT grade, vignette, grain, captions (CLIP/board.mjs adds them and has called DU.resetIds() + DU.mood()). shot = 13..33 or "20B"; x = the board kit (talk, word, cues).
//   One function per framing takes a plain STATE and gives the whole picture: under() 13-19 | hearth() 20B, 21, 22, 32, 33 | room() 24, 25A, 27, 28, 29 | wall() 25B, 26 | sill() 30 | ride() 31. SHOTS[shot](t, x) types the motion into it.
//   STOP(cues, t) = the one table of what stands still (rain, fire, clock). All pure functions of board time.
import * as DU from "./legend-dul-look.mjs";
import * as DP from "./legend-dul-plan.mjs";
import * as DC from "./legend-dul-cottage.mjs";
import * as DY from "./legend-dul-yard.mjs";
import * as ST from "./folklore/stillness.mjs";
import * as DR from "./folklore/cast/dullahan.mjs";
import * as HO from "./folklore/cast/dullahan-horse.mjs";
import * as B from "./folklore/cast/dul-bodies.mjs";
import { kateHead, tomHead, granHead, blinkAt } from "./folklore/cast/dul-heads.mjs";
const { M, E, clamp, lerp, mix, hash } = DU, { glow, fill, line, clip, r1, r2 } = DY, D = Math.PI / 180, TAU = Math.PI * 2;

// ================================================================ time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const io = (t, a, b) => ease((t - a) / (b - a));                                                        // 0..1 eased
const li = (t, a, b) => clamp((t - a) / (b - a));                                                      // 0..1 linear (the bodies ease it)
const back = (t, a, b, amt = 0.1) => { const u = clamp((t - a) / (b - a)); return ease(u / 0.78) + amt * Math.sin(Math.PI * clamp((u - 0.55) / 0.45)) * (u < 1 ? 1 : 0); };   // one small overshoot
const mid = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
// keys [[t, value | [values]], ...], eased between; before the first and after the last it holds
function key(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? mid(a, b, u) : lerp(a, b, u); } return K[K.length - 1][1]; }
const wig = (t, s = 1, a = 1) => a * (0.6 * Math.sin(t * 1.7 + s) + 0.4 * Math.sin(t * 2.9 + s * 2.3));      // small life, never a loop you see
// what stands still: rain 0.95-75.6 and from 84.95, fire 45.85-78.05, clock 55.15-78.35
export function STOP(c, t) {
  const R = [[c.rainStop, c.release], [c.rainStop2, Infinity]], F = [[c.fireStop, c.fireGo]], K = [[c.clockStop, c.clockGo]];
  return { rainT: ST.stillState(t, R), fireT: ST.stillState(t, F), clockT: ST.stillState(t, K), tA: ST.still(c.rainStop + 1, R), clockA: ST.still(c.clockStop + 1, K), rainStops: R };
}
const minutes = (t) => (t < 40 ? 5 : t < 53 ? 4 : t < 79 ? 2 : 0);
// the room with everything that is stopped already in it
function room0(view, t, x, o = {}) {
  const S = STOP(x.cues, t);
  return DC.cottage(view, t, { rainT: S.rainT, fireT: S.fireT, clock: { min: minutes(t), swingT: S.clockT, tA: S.clockA }, coatOnPeg: t < 49, ...o, rain: { tA: S.tA, ...(o.rain ?? {}) } });
}
// a camera that puts the view's point P (px of the plain view) at Q, z times nearer
const shiftCam = (view, z, P, Q = P) => { const v = DP.VIEWS[view]; return { F: v.F * z, cx: Q[0] + (v.cx - P[0]) * z, cy: Q[1] + (v.cy - P[1]) * z }; };
// the slow push: ONE transform for room and people
const push = (svg, u, z0, z1, [px, py] = [540, 1050], o = {}) => { const e = ease(u), z = lerp(z0, z1, e), dx = lerp(0, o.dx ?? 0, e) + (o.sx ?? 0), dy = lerp(0, o.dy ?? 0, e) + (o.sy ?? 0); return `<g transform="translate(${r2(px + dx)},${r2(py + dy)}) rotate(${r2(o.rot ?? 0)}) scale(${z.toFixed(4)}) translate(${-px},${-py})">${svg}</g>`; };
// the room steps back behind the people: a night-blue veil, deepest around (x, y), so that his light reads green, not white
const veil = (a, x = 700, y = 1000) => { const id = DU.uid("v"), c = mix(M.night, DU.INK, 0.35); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r1(x)}" cy="${r1(y)}" r="1150"><stop offset="0" stop-color="${c}" stop-opacity="${r2(a)}"/><stop offset=".55" stop-color="${c}" stop-opacity="${r2(a * 0.75)}"/><stop offset="1" stop-color="${c}" stop-opacity="${r2(a * 0.55)}"/></radialGradient><rect x="-40" y="-40" width="1160" height="2000" fill="url(#${id})"/>`; };
const green = () => mix(E.glow, M.doorLit, 0.55);
// a soft shadow under somebody
const shadow = (x, y, rx, ry, a = 0.4, seed = 1) => { let d = ""; const n = 30; for (let i = 0; i <= n; i++) { const g = i / n * TAU, w = 1 + 0.05 * Math.sin(g * 3 + seed); d += `${i ? "L" : "M"}${r1(x + Math.cos(g) * rx * w)},${r1(y + Math.sin(g) * ry * w)}`; } return fill(d + "Z", DU.INK, a * 0.55) + glow(x, y, rx * 1.25, DU.INK, a, { ry: ry * 1.5, blend: "multiply" }); };

// ================================================================ his head on the long arm
// fistAt(t) = where his fist is; the head hangs from it and lags. o: k, L (rope, hh), from [x, y], sag, width, head {...dulHead}, off [dx, dy, roll] added to the hang; lay { x, y, roll, u } = laid down there
function lamp(t, o) {
  const k = o.k, F = (q) => o.fistAt(q), f = F(t), L = (o.L ?? 1.44) * k, G = (q) => { const p = F(q), g = DR.hang(p, q, { past: F, k, L, idle: o.idle ?? 1, seed: o.seed ?? 1 }), w = o.off ? o.off(q) : [0, 0, 0], y = o.lay ? o.lay(q) : null; const h = { x: g.x + w[0], y: g.y + w[1], roll: g.roll + w[2] }; return y && y.u > 0 ? { x: lerp(h.x, y.x, y.u), y: lerp(h.y, y.y, y.u), roll: lerp(h.roll, y.roll, y.u) } : h; }, g = G(t);
  const arm = DR.dulArm({ from: o.from, to: f, k: o.armK ?? k, sag: o.sag ?? 0.14, bend: o.bend, width: o.width ?? 1, edge: true, wrinkles: 1 });
  const h = DR.dulHead({ ...g, k, t, seed: 1, fist: f, past: G, ...(o.head ?? {}) });
  const hal = green(), gl = o.head?.glow ?? 1; return { ...g, f, arm, h, k, svg: arm.under + glow(g.x, g.y + 0.08 * k, 1.6 * k, hal, 0.72 * gl, { mid: 0.5 }) + h.back + h.front + arm.over, light: { x: g.x, y: g.y, r: k * (o.reach ?? 1.3), a: (o.head?.glow ?? 1) * (1 + 0.5 * (o.head?.throb ?? 0)) } };
}
const cold = (from, a = 1, more = {}) => ({ from, a, cold: 1, col: E.coldRim, ...more }), warm = (from, a = 0.6, more = {}) => ({ from, a, cold: 0, col: E.rim, ...more });
const face = (t, seed) => ({ blink: blinkAt(t, seed) });

// ================================================================ UNDER THE TABLE (13-19)
// S: z, P, Q the camera; kids { x, y, k, ...underPair }; head = a lamp() or null; clothU, clothPull; ember 0..1; mid / over = extra svg behind the kids / over all
function under(t, x, S) {
  const head = S.head ? lamp(t, S.head) : null, lights = [...(head ? [{ ...head.light, a: head.light.a * (S.headA ?? 1) }] : []), ...(S.lights ?? [])];
  const C = room0("UNDER", t, x, { over: shiftCam("UNDER", S.z ?? 1, S.P ?? [540, 1000], S.Q), headLight: lights, clothU: S.clothU ?? 0, clothPull: S.clothPull ?? 1, fire: S.fire ?? 1, embers: S.embers ?? 0 });
  const p = S.kids ? B.underPair({ t, ...S.kids }) : null;
  const floorGlow = head && (S.floorY ?? 0) ? [[0, 0, 210, 44], [-190, 96, 130, 30], [120, 130, 150, 26]].map(([dx, dy, rx, ry], i) => { let d = ""; for (let q = 0; q < 6; q++) { const g = q / 6 * TAU + 0.3 * i, w = 0.85 + 0.3 * hash(i * 7 + q); d += `${q ? "L" : "M"}${r1(head.x + dx + Math.cos(g) * rx * w)},${r1(S.floorY + dy + Math.sin(g) * ry * w)}`; } return fill(d + "Z", green(), 0.62 * clamp(1.5 - Math.abs(S.floorY - head.y - 0.8 * head.k) / (1.4 * head.k)) * (S.headA ?? 1)); }).join("") : "";
  const sh = p ? shadow(S.kids.x + 0.72 * S.kids.k, S.kids.y - 0.02 * S.kids.k, 1.25 * S.kids.k, 0.2 * S.kids.k, 0.55) : "";
  return C.back + C.mid + veil(S.veil ?? 0.5, head?.x, head?.y) + (S.behind ?? "") + floorGlow + sh + (head && S.headBehind ? head.svg : "") + (p ? p.svg : "") + (S.who ?? "") + (head && !S.headBehind ? head.svg : "") + (S.over ?? "") + C.front + C.light + (S.top ?? "");
}
// the cloth's long corner beside them (13): gingham with folds, fringe, a swinging hem. y1 = its hem, sw = swing px
function drape(x0, x1, y1, sw, t) {
  const n = 9, w = x1 - x0, X = (u, v) => x0 + u * w + sw * v * v * (0.7 + 0.5 * Math.sin(u * 5)) + 7 * Math.sin(u * 19 + 1) * v, hem = (u) => y1 + 13 * Math.sin(u * 11 + 1) - 0.25 * Math.abs(sw) * u, Y = (u, v) => lerp(-30, hem(u), v), P = (u, v) => `${r1(X(u, v))},${r1(Y(u, v))}`; let d = "M" + P(0, 0); for (let i = 1; i <= n; i++) d += "L" + P(0, i / n); for (let i = 1; i <= 18; i++) d += "L" + P(i / 18, 1); for (let i = n; i >= 0; i--) d += "L" + P(1, i / n); d += "Z";
  let a = "", b = "", fo = "", fr = ""; const cell = 62, nu = Math.round(w / cell), nv = Math.round((y1 + 30) / cell);
  for (let i = 0; i < nu; i += 2) { a += "M" + P(i / nu, 0); for (let q = 1; q <= n; q++) a += "L" + P(i / nu, q / n); for (let q = n; q >= 0; q--) a += "L" + P((i + 1) / nu, q / n); a += "Z"; }
  for (let i = 0; i < nv; i += 2) { b += "M" + P(0, i / nv); for (let q = 1; q <= n; q++) b += "L" + P(q / n, i / nv); for (let q = n; q >= 0; q--) b += "L" + P(q / n, (i + 1) / nv); b += "Z"; }
  for (const u of [0.1, 0.34, 0.6, 0.84]) fo += `M${P(u, 0.12)}Q${P(u + 0.03, 0.6)} ${P(u - 0.03, 1)}L${P(u + 0.07, 1)}Q${P(u + 0.08, 0.6)} ${P(u, 0.12)}Z`;
  for (let i = 0; i <= 30; i++) { const u = i / 30; fr += `M${P(u, 0.998)}l${r1(sw * 0.12 + 2 * Math.sin(i * 3))},${r1(34 + 5 * Math.sin(i * 7))}`; }
  return line(fr, DU.INK, 14) + line(fr, mix(M.fringe, M.clothD, 0.15), 8) + fill(d, M.clothL) + clip(d, fill(a, M.cloth, 0.62) + fill(b, M.cloth, 0.62) + fill(d, M.clothD, 0.16) + fill(fo, mix(M.clothD, DU.INK, 0.3), 0.42)) + `<path d="${d}" fill="none" stroke="${DU.INK}" stroke-width="8" stroke-linejoin="round"/>`;
}

// ================================================================ THE HEARTH (20B, 21, 22, 32, 33)
function hearth(t, x, S) {
  const C = room0("HEARTH", t, x, { over: { ...shiftCam("HEARTH", S.z ?? 1, S.P ?? [540, 1000], S.Q), ...(S.C ? { C: S.C } : {}) }, headLight: S.lights ?? [], ...(S.o ?? {}) });
  const pic = (q) => (typeof q === "function" ? q(C) : q ?? "");
  return C.back + pic(S.behind) + C.mid + pic(S.who) + C.front + C.light + pic(S.top);
}
// ================================================================ THE ROOM (24, 25A, 27, 28, 29): S.gran(head) svg pieces, S.head lamp, S.front
function room(t, x, S) {
  const head = lamp(t, S.head), C = room0("ROOM", t, x, { over: shiftCam("ROOM", S.z ?? 1, S.P ?? [540, 1000], S.Q), headLight: [head.light], upper: 1, lower: 0, ...(S.o ?? {}) });
  return C.out + C.outFront + C.back + C.mid + veil(0.3, head.x, head.y) + (S.who ? S.who(head, C) : "") + C.front + C.light + (S.top ? S.top(head, C) : "");
}
// one spark that hangs in the dead fire's air (20B): four points, a warm heart, only its glint turns
const hangSpark = (x, y, r, t) => { const w = r * (0.42 + 0.05 * Math.sin(t * 1.3)), q = (a, b) => `M${r1(x)},${r1(y - a)}Q${r1(x + b * 0.4)},${r1(y - a * 0.3)} ${r1(x + b)},${r1(y)}Q${r1(x + b * 0.4)},${r1(y + a * 0.3)} ${r1(x)},${r1(y + a)}Q${r1(x - b * 0.4)},${r1(y + a * 0.3)} ${r1(x - b)},${r1(y)}Q${r1(x - b * 0.4)},${r1(y - a * 0.3)} ${r1(x)},${r1(y - a)}Z`; return glow(x, y, r * 3.6, E.flame, 0.6) + `<path d="${q(r * 1.25, w * 1.7)}" fill="${M.fire}" stroke="${DU.INK}" stroke-width="${r1(r * 0.2)}" stroke-linejoin="round"/>` + fill(q(r * 0.8, w * 0.9), E.flameCore); };
// one person in layers, so that an arm can go between them
const lay = (p) => ({ body: p.h.back + p.b.back + p.b.front + p.h.front, hands: p.b.hands, p });
// his throbbing light on her coat and her chin
const throbGlow = (h, v, k) => glow(h.x, h.y + 0.1 * k, k * (1.5 + 0.35 * v), green(), 0.15 + 0.38 * v, { mid: 0.45 });

const old62 = (c) => { const o = []; for (let t = c.heartOld[0]; t < c.eyesStop - 0.62; t += 60 / 62) o.push(t); return o; };
const young150 = (c) => { const o = []; for (let t = c.heartKate[0]; t < c.eyesStop - 0.25; t += 0.4) o.push(t); return o; };

export const SHOTS = {
  // ---------------- 13: they crouch in, the cloth comes down, his light finds Tom's foot
  13(t, x) {
    const s = t - x.t0, u = x.u, k = 405, inn = 1 - back(t, x.t0 - 0.35, x.t0 + 0.28, 0.05), dn = back(t, 29.4, 29.75, 0.07), sw = 60 * Math.exp(-3.2 * Math.max(0, t - 29.68)) * Math.sin(10.5 * (t - 29.68)) * (t > 29.68 ? 1 : 0), hem = lerp(700, 1452, dn);
    const lx = key(t, [[x.t0, 1060], [29.9, 960], [30.25, 1030], [30.62, 850], [30.9, 840]]), found = io(t, 30.35, 30.65), kx = 186 - 120 * inn, ky = 1744 + 26 * inn;
    const grab = t < 29.86 ? [lerp(590, 600, dn), lerp(860, 1330, dn)] : mid([600, 1330], [kx + 1.36 * k, ky - 1.42 * k], io(t, 29.86, 30.15));
    const curl = found * (0.6 + 0.4 * Math.sin(s * 15)) + 0.15 * Math.sin(s * 5);
    const pool = glow(lx, 1700, 400, E.glow, 0.95, { ry: 128, mid: 0.5 }) + glow(lx, 1690, 210, E.glowCore, 0.5 + 0.25 * found, { ry: 62, mid: 0.5 });
    const kyaw = key(t, [[29.72, 50], [30.0, -24], [30.9, -30]]), svg = under(t, x, {
      z: 1.18, P: [540, 1500], Q: [540, 1600], clothPull: 1, clothU: 0.3 * (1 - io(t, 29.9, 30.6)), lights: [{ x: lx, y: 1580, r: 330, a: 0.9 }], behind: pool,
      kids: { x: kx, y: ky, k, foot: 1, curl, light: cold(1, 0.35 + 0.3 * found), kate: { lean: 6 * (1 - dn) + 2 * dn, near: { grip: grab, pose: "fist", to: "chest", u: t < 29.86 ? 0 : io(t, 29.86, 30.15), layer: "top" } },
        kh: { expr: { from: "fear", to: "holdBreath", u: io(t, 29.9, 30.2) }, yaw: kyaw, look: key(t, [[29.6, [0.7, 0.3]], [29.8, [-0.8, 0.1]], [30.9, [-0.9, 0.2]]]), ...face(t, 1) }, th: { expr: "scared", look: key(t, [[x.t0, [0.4, 0.2]], [30.5, [0.5, 0.3]], [30.7, [0.7, 0.9]]]), pitch: 8 * found, ...face(t, 6) } },
      over: "" });
    const top = drape(676, 1150, hem, sw + 5 * Math.sin(t * 2), t);
    return push(svg.replace("<!--drape-->", "") + top, u, 1, 1.05, [700, 1650]);
  },
  // ---------------- 14: key-I4. the rope first, then the grin, chin a finger over the stone
  14(t, x) {
    const u = x.u, k = 340, kH = 415, m = (q) => DR.sinkUnder(q - x.cues.sink[0]), foot = 1 - back(t, 31.62, 31.95, 0), rec = io(t, 31.05, 31.4), svg = under(t, x, {
      z: 1.0, floorY: 1690, kids: { x: 250, y: 1700, k: 340, foot, curl: 0.5 + 0.5 * Math.sin(t * 13), light: cold(1, io(t, 31, 31.5)), kate: { lean: -3 * rec + wig(t, 1, 0.5) }, tom: { lean: -4 * rec + wig(t, 5, 0.6) },
        kh: { expr: { from: "holdBreath", to: "shock", u: io(t, 31.02, 31.16) }, look: key(t, [[30.95, [0.4, -0.6]], [31.15, [0.7, -0.7]], [31.6, [0.9, 0.1]]]), turn: -10 * rec, ...face(t, 3) }, th: { expr: "scared", look: key(t, [[30.95, [0.4, 0.9]], [31.12, [0.7, -0.8]], [31.6, [0.95, 0.1]], [31.7, [0.7, 0.9]], [31.95, [0.95, 0]]]), turn: -8 * rec, ...face(t, 7) } },
      head: { k: kH, L: 1.36, from: [1180, -60], sag: 0.1, armK: 330, fistAt: (q) => [800 + 14 * Math.sin((q - 30.9) * 1.6), 742 + m(q).dy * kH * 1.02], off: (q) => [0, 0, 0.7 * m(q).roll], head: { yaw: key(t, [[31.6, 4], [32, -26], [32.9, -30]]), open: 0.5 * x.talk("L10", t), pitch: 4 } } });
    return push(svg, u, 1, 1.045, [700, 1180]);
  },
  // ---------------- 15: Tom can't lie
  15(t, x) {
    const u = x.u, k = 430, go = io(t, 34.62, 34.72), sob = 0.5 + 0.5 * Math.sin(t * 8), svg = under(t, x, {
      z: 1.3, P: [560, 1060], Q: [500, 1010], kids: { x: 0, y: 1932, k, light: cold(1, 1), kate: { lean: -2 }, tom: { lean: -3 + wig(t, 5, 0.8), breath: 2.4, sh: 0.35 * sob * io(t, 33, 33.3) },
        kh: { expr: "fear", look: key(t, [[33.9, [0.8, 0.1]], [34.1, [0.5, 0.6]], [34.7, [0.9, 0]]]), ...face(t, 2) }, th: { expr: { from: "scared", to: "tearful", u: io(t, 32.95, 33.2) }, talk: x.talk("L11", t), look: key(t, [[33.7, [0.9, 0]], [33.82, [0.3, 0.8]], [33.95, [0.9, -0.05]]]), pitch: key(t, [[33.7, -4], [33.85, 6], [34, -5]]), drop: li(t, 33.4, 34.7), blink: Math.max(blinkAt(t, 9), t > 33.78 && t < 33.96 ? Math.sin(Math.PI * (t - 33.78) / 0.18) : 0) } },
      head: { k: 520, L: 1.3, from: [1240, 60], sag: 0.12, armK: 420, fistAt: (q) => [862 + 10 * Math.sin(q * 1.5), 520 + 6 * Math.sin(q * 2.1)], off: (q) => [-26 * io(q, 33, 33.5) + 40 * io(q, 34.62, 34.9), 0, -5 * io(q, 33, 33.5) + 7 * io(q, 34.6, 34.9)], head: { yaw: lerp(-36, -8, go), pitch: 5, eyes: t < 34.62 ? { L: [-0.62 + 0.1 * Math.sin(t * 23), 0.1 + 0.08 * Math.sin(t * 17)], R: [-0.55 + 0.12 * Math.sin(t * 19 + 1), 0.05 + 0.1 * Math.sin(t * 29)] } : undefined } } });
    return push(svg, u, 1, 1.06, [560, 1060]);
  },
  // ---------------- 16: nose to nose with Kate
  16(t, x) {
    const u = x.u, k = 460, c = x.cues, wait = io(t, 36.6, 36.85), look = key(t, [[35.3, [-0.7, 0.75]], [35.5, [-0.7, 0.75]], [35.58, [-0.8, -0.1]], [35.78, [-0.8, -0.1]], [35.86, [-0.55, 0.45]], [36.6, [-0.6, 0.4]]]), jit = (s) => [0.1 * Math.sin(t * 27 + s), 0.09 * Math.sin(t * 21 + s * 2)], ey = t < 35.25 ? undefined : { L: [look[0] + jit(1)[0] + 0.12 * wait * Math.sin(t * 9), look[1] + jit(1)[1]], R: [look[0] + 0.1 + jit(4)[0], look[1] - 0.1 + jit(4)[1] + 0.1 * wait * Math.sin(t * 7)] };
    const svg = under(t, x, {
      z: 1.35, P: [560, 960], Q: [560, 980], who: "", kids: { x: 236, y: 2082, k, light: cold(1, 1), kate: { lean: -4 * io(t, 34.95, 35.25) + wig(t, 1, 0.5), breath: 0.5 }, tom: { lean: -4, x: 236 + 0.62 * k, y: 2082 + 0.36 * k },
        kh: { expr: "holdBreath", look: [0.9, key(t, [[35.2, -0.1], [35.5, 0.12], [36.6, 0]])], turn: 12, ...face(t, 13) }, th: { expr: "scared", look: [0.5, -0.9], turn: 10, tip: 4, ...face(t, 4) } },
      head: { k: 520, L: 1.3, from: [1260, -40], sag: 0.12, armK: 420, fistAt: (q) => [key(q, [[34.9, 930], [35.3, 826], [35.45, 838], [37.4, 826]]), 300 + 7 * Math.sin(q * 2)], off: () => [0, 0, 2], head: { yaw: key(t, [[34.9, -4], [35.18, -46], [35.4, -42]]), open: 0.5 * x.talk("L12", t), pitch: 4, eyes: ey, wide: 0 } } });
    return push(svg, u, 1.2, 1.27, [470, 900]);
  },
  // ---------------- 17: she lies
  17(t, x) {
    const u = x.u, k = 840, nt = x.word("L13", 2) ?? 39.45, flick = t > nt && t < nt + 0.13 ? 1 : 0, look = flick ? [-0.8, 0.55] : key(t, [[37.46, [0.9, 0]], [37.58, [0.5, 0.95]], [37.86, [0.5, 0.95]], [37.96, [0.95, -0.06]]]), chin = io(t, 37.98, 38.25), lean = -2 - 2 * chin;
    const K = B.person("kate", "under", { x: 400, y: 2960, k, t, seed: 1, lean, breath: 1.3, chest: 0.6 * io(t, 38, 38.28) * (1 - io(t, 39.9, 40.1)), light: cold(1, 1), near: { grip: [400 + 0.6 * k, 2960 - 0.86 * k], pose: "rest", ang: 24 } }, { expr: { from: "holdBreath", to: "lie", u: io(t, 37.95, 38.2) }, look, turn: key(t, [[37.44, 0], [37.62, -14], [37.86, -14], [38.04, 2]]), pitch: key(t, [[37.44, 0], [37.62, 9], [37.86, 9], [38.2, -7]]), talk: x.talk("L13", t), ...face(t, 14), bodyYaw: 42 });
    const svg = under(t, x, { z: 1.6, P: [430, 900], Q: [560, 960], lights: [{ x: 1130, y: 1050, r: 520, a: 1 + 0.12 * wig(t, 3) }], who: glow(1140, 1020, 620, E.glow, 0.4, { ry: 900 }) + K.svg, top: `<rect width="1080" height="1920" fill="url(#du17)"/><linearGradient id="du17" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${DU.INK}" stop-opacity=".5"/><stop offset=".42" stop-color="${DU.INK}" stop-opacity="0"/></linearGradient>` });
    return push(svg, u, 1.14, 1.23, [250, 960]);
  },
  // ---------------- 18: it studies her, shrugs a brow, and is pulled away
  18(t, x) {
    const u = x.u, k = 330, g0 = x.cues.gone[0], p = DR.pullOut(t - g0 + 0.1, { dur: 0.37, up: true }), dark = io(t, g0 + 0.1, g0 + 0.45), out = io(t, 40.95, 41.35), tip = back(t, 40.02, 40.3, 0.12), svg = under(t, x, {
      z: 1.0, floorY: 1660, P: [540, 1000], Q: [540, 960], veil: lerp(0.5, 0.2, dark), embers: dark * 0.7, fire: 1, headA: 1 - p.u, clothU: 0.95 * io(t, g0 + 0.04, g0 + 0.18) * Math.exp(-2.2 * Math.max(0, t - g0 - 0.2)),
      kids: { x: 200, y: 1660, k, light: dark > 0.5 ? warm(-1, 0.6 * (dark - 0.4)) : cold(1, 1 - 1.6 * dark), kate: { lean: -3 + 4 * out, breath: 1 + out, sh: 0.3 * (1 - out), sway: 3 * dark * (1 - out) }, tom: { lean: -4 + 5 * out, sh: 0.4 * (1 - out) },
        kh: { expr: { from: "holdBreath", to: "uneasy", u: out }, look: key(t, [[40.5, [0.95, 0]], [40.66, [0.9, -0.8]], [41.2, [0.6, -0.4]], [41.4, [0.3, 0.6]]]), turn: -4, hair: { wind: 0.8 * dark * (1 - out), windDir: 1 }, blink: Math.max(blinkAt(t, 3), t > 41 && t < 41.3 ? Math.sin(Math.PI * (t - 41) / 0.3) : 0) }, th: { expr: "scared", look: key(t, [[40.5, [0.95, -0.1]], [40.68, [0.8, -0.9]], [41.3, [0.2, 0.7]]]), pitch: 8 * out, ...face(t, 6) } },
      head: { k: 430, L: 1.36 + 0.24 * p.hairLate, from: [1220, -120 - 900 * p.u], sag: 0.1, armK: 340, fistAt: (q) => { const w = DR.pullOut(q - g0 + 0.1, { dur: 0.37, up: true }); return [806 + 250 * w.u, 590 - 1500 * w.u]; }, off: () => [0, 0, 15 * tip + p.roll], idle: 0.6, head: { yaw: -34, brow: tip, pitch: 3, eyes: t < g0 ? { L: [-0.6 + 0.12 * Math.sin(t * 24), 0.15 + 0.1 * Math.sin(t * 15)], R: [-0.5 + 0.1 * Math.sin(t * 20), 0.1 * Math.sin(t * 31)] } : undefined } },
      top: `<rect width="1080" height="1920" fill="${DU.INK}" opacity="${r2(0.42 * dark)}"/>` });
    return push(svg, u, 1, 1.03, [540, 1100]);
  },
  // ---------------- 19: "You lied."
  19(t, x) {
    const u = x.u, k = 700, ap = io(t, 41.65, 42.15), tx = 470 + 78 * ap, ty = 2330, look = key(t, [[41.7, [-0.9, -0.2]], [42.55, [-0.9, -0.2]], [42.65, [0.6, -0.4]], [43.1, [0.6, -0.4]], [43.2, [-0.9, -0.15]]]);
    const L = warm(-1, 0.75 + 0.12 * wig(t * 2.4, 2)), T = B.person("tom", "under", { x: tx, y: ty, k, t, seed: 3, lean: 5 * ap, light: L, near: { hide: true } }, { expr: { from: "scared", to: "shocked", u: io(t, 41.62, 41.8) }, look, yaw: key(t, [[41.6, -22], [41.85, -30], [42.55, -30], [42.75, -21], [43.1, -21], [43.25, -34]]), talk: x.talk("L14", t), pitch: key(t, [[42, -4], [43.55, -4], [43.75, 3], [44.05, 0]]), ...face(t, 21), light: { ...L, a: 0.9 } });
    const K = B.person("kate", "under", { x: -40, y: 2290, k: 560, t, seed: 1, lean: 5 * io(t, 42, 42.6), light: warm(-1, 0.1), near: { hide: true } }, { expr: { from: "uneasy", to: "guilt", u: io(t, 42.05, 42.5) }, look: key(t, [[41.95, [0.8, 0.1]], [42.1, [0.4, 0.9]]]), pitch: 15 * io(t, 42.05, 42.55), turn: 4, ...face(t, 23) });
    const svg = under(t, x, { z: 1.45, P: [430, 1060], Q: [420, 1000], veil: 0.22, embers: 0.45, who: T.svg + K.svg + `<g opacity=".0"></g>`, top: `<linearGradient id="du19" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${DU.INK}" stop-opacity=".5"/><stop offset=".3" stop-color="${DU.INK}" stop-opacity=".1"/><stop offset=".45" stop-color="${DU.INK}" stop-opacity="0"/><stop offset=".85" stop-color="${DU.INK}" stop-opacity=".2"/></linearGradient><rect width="1080" height="1920" fill="url(#du19)"/>` });
    return push(svg, u, 1, 1.06, [600, 1020]);
  },
  // ---------------- 20B: flames like orange glass, sparks hang in the air
  "20B"(t, x) {
    const u = li(t, 46.1, 49.1), k = 300, ph = 1.6 * li(t, 46.0, 47.0), svg = hearth(t, x, { z: 1.5, P: [290, 1190], Q: [470, 1060], o: { skip: ["chair"], cup: false },
      who: (C) => { const sp = { x: 205, y: 1290 }, up = io(t, 47.25, 47.8), L = warm(-1, 0.85), kx = 1060, kp = B.person("kate", "crawl", { x: kx + 100, y: 1870, k: k * 1.08, t, seed: 1, flip: true, phase: ph, light: L }, { expr: { from: "fear", to: "listening", u: io(t, 46.6, 47.1) }, pitch: -16, look: key(t, [[46.5, [-0.8, -0.3]], [47, [-0.6, -0.9]], [48.1, [-0.6, -0.9]], [48.3, [-0.9, -0.2]]]), ...face(t, 5) });
        const tp = B.person("tom", "crawl", { x: 760, y: 1800, k: k * 1.04, t: t + 0.4, seed: 3, flip: true, phase: ph, light: L, lean: -8 * up, near: up > 0 ? { grip: mid([500, 1770], [sp.x + 62, sp.y + 26], up), pose: "rest", to: "pointUp", u: up, bendMax: 80, layer: "top" } : undefined }, { expr: { from: "scared", to: "realises", u: up }, pitch: -20, look: key(t, [[46.5, [-0.7, -0.3]], [47.0, [-0.7, -0.9]], [47.2, [-0.9, 0.1]]]), ...face(t, 8) });
        return shadow(720, 1800, 250, 34, 0.5) + shadow(1010, 1870, 260, 34, 0.5) + tp.svg + kp.svg + hangSpark(sp.x, sp.y, 27, t) + hangSpark(470, 930, 13, t + 1) + hangSpark(120, 960, 15, t + 2); } });
    return push(svg, u, 1, 1.05, [520, 1100]);
  },
  // ---------------- 21: calm. She buttons the Sunday coat; behind her the hand feels along the wall
  21(t, x) {
    const u = x.u, k = 330, b = 3 + li(t, 49.3, 49.66) + li(t, 50.0, 50.36) + li(t, 50.72, 51.0), f = (q) => DR.feelWall(q - 49.05, { step: 0.44, stride: 0.2 }), m = f(t), rock = t > 50.12 ? Math.exp(-3 * (t - 50.12)) * Math.sin((t - 50.12) * 17) : 0;
    const G = B.person("gran", "button", { x: 385, y: 1165, bust: true, k: 410, t, seed: 2, buttoned: b, smooth: li(t, 51.0, 51.25), up: 1, light: warm(-1, 0.9) }, { expr: { name: "resolve", open: 0.5, low: 0.06 }, turn: key(t, [[49.1, -8], [50.4, -8], [50.8, 4], [51.3, 2]]), pitch: key(t, [[49.2, 20], [50.9, 20], [51.15, -3]]), look: key(t, [[49.2, [0.1, 1]], [50.95, [0.1, 1]], [51.1, [0.1, -0.1]]]), ...face(t, 6) });
    const arm = (C) => { const pl = C.at("plate"), wx = pl.x + 176 - (m.dx - f(50.14).dx) * 330, wy = pl.y + 26 + m.dy * 260, a = DR.dulArm({ from: [1260, wy + 60], to: [wx, wy], k: 300, sag: 0.1, hand: "feel", press: m.press, handAng: m.ang, edge: true, owner: "rider.L" }); return a.under + a.over; };
    const svg = hearth(t, x, { z: 1.12, P: [540, 1000], Q: [560, 910], o: { skip: ["chair"], plateRock: rock }, behind: arm, who: G.svg });
    return push(svg, u, 1, 1.05, [480, 960]);
  },
  // ---------------- 22: two braids side by side
  22(t, x) {
    const u = x.u, k = 345, L = warm(-1, 0.55), p = B.clingPair({ x: 300, y: 2580, k, t, bend: 0.55 + 0.45 * li(t, 51.3, 51.75), chin: li(t, 51.5, 51.95), light: L, kate: { breath: 1.6 }, kh: { expr: "pleading", hair: { swap: true }, look: [0.6, -0.75], drop: li(t, 52.2, 53.8), light: warm(-1, 0.8), ...face(t, 12) }, gh: { expr: { from: "warm", to: "tender", u: io(t, 51.5, 51.9) }, talk: x.talk("L17", t), look: [-0.55, 0.6], tip: 2 * Math.sin((t - 51.6) * 2.2) * io(t, 51.6, 52), light: warm(1, 0.35), ...face(t, 16) } });
    const svg = hearth(t, x, { z: 1.22, P: [330, 1000], Q: [330, 1130], o: { skip: ["chair"] }, who: p.svg });
    return push(svg, u, 1, 1.06, [520, 1080]);
  },
  // ---------------- 24: "Here I am."
  24(t, x) {
    const u = x.u, k = 350, wind = 0.35 + 0.15 * Math.sin(t * 2), up = back(t, 56.35, 56.7, 0.1);
    const svg = room(t, x, { z: 1.05, P: [471, 831], Q: [360, 900], head: { k: 400, L: 1.25, from: [1230, 700], sag: 0.22, armK: 330, fistAt: (q) => [key(q, [[56.3, 850], [56.9, 800], [58.6, 786]]), 520 + 10 * Math.sin(q * 1.9)], head: { yaw: -40, wind: -0.15, pitch: 2, eyes: undefined } },
      who: (h) => { const G = B.person("gran", "stand", { x: 330, y: 1240, bust: true, k, t, seed: 2, lean: 1.5 - 2.5 * up, chest: 0.5 * up, light: cold(1, 0.95) }, { expr: { from: "resolve", to: "proud", u: io(t, 56.5, 56.75) }, yaw: 42, pitch: lerp(4, -4, up), look: [0.85, 0], talk: x.talk("L19", t), hair: { wind, windDir: -1 }, ...face(t, 25) }); return G.svg + h.svg; } });
    return push(svg, u, 1, 1.05, [560, 1000]);
  },
  25(t, x) { return t < 61.1 ? SHOTS["25A"](t, x) : SHOTS["25B"](t, x); },
  "25A"(t, x) { const u = li(t, 58.6, 61.1); return push(onChest(t, x, { k: 385, gx: 400, gy: 1130, z: 1.25, u: back(t, 58.62, 59.0, 0.04), dart: lerp(0.8, 0.06, io(t, 59.1, 60.9)), throb: DR.throbAt(t, old62(x.cues)), kate: false }), u, 1, 1.06, [560, 1200]); },
  // ---------------- 25B: Kate understands
  "25B"(t, x) {
    const u = li(t, 61.1, 62.5), k = 560, up = li(t, 61.55, 62.15), v = 0.35 * DR.throbAt(t, old62(x.cues)), svg = wall(t, x, { z: 1.25, P: [540, 900], Q: [600, 1000], light: cold(1, 0.5 + v), th: v, pic: () => { const F = (n) => B.person("kate", "front", { x: 520, y: 1300, k, t, seed: 1, chest: 0.4 * io(t, 61.9, 62.2), light: cold(1, 0.5 + v), ...n }, { expr: { from: "uneasy", to: "understands", u: io(t, 61.2, 61.6) }, look: key(t, [[61.35, [0.8, 0]], [61.6, [0.8, 0]], [61.75, [0.2, 0.85]], [62.1, [0.2, 0.85]], [62.25, [0.85, 0]]]), yaw: key(t, [[61.5, 24], [61.8, 12], [62.2, 20]]), pitch: key(t, [[61.55, 0], [61.8, 9], [62.15, 9], [62.3, 0]]), ...face(t, 31) }); return F({ near: { grip: mid([520 - 0.5 * k, 1300 + 1.55 * k], [520 + 0.02 * k, 1300 + 0.62 * k], ease(up)), pose: "relax", to: "chest", u: up, ang: lerp(92, -16, ease(up)), bend: 1 } }).svg; } });
    return push(svg, u, 1, 1.05, [560, 980]);
  },
  // ---------------- 26: her own heart shakes the light
  26(t, x) {
    const u = x.u, k = 560, beats = young150(x.cues), g = lerp(0.5, 1, u), v = g * DR.throbAt(t, beats, 0.24), no = io(t, 63.95, 64.1) * Math.sin((t - 63.95) * 11) * (1 - io(t, 64.75, 65.05));
    const svg = wall(t, x, { base: 0.78, z: 1.05, P: [540, 900], Q: [600, 960], light: cold(1, 0.35 + 0.65 * v), th: 1.25 * v, pic: () => wallShadow(540, 915, k, v) + B.person("kate", "wall", { x: 540, y: 3420 + 10 * u, k, t, seed: 1, press: 0.4 + 0.6 * io(t, 63.7, 64) + 0.35 * v, sh: 0.5 * io(t, 63.6, 63.9), breath: 2.2, light: cold(1, 0.1 + 0.9 * v) }, { expr: { from: "understands", to: "terror", u: io(t, 62.6, 63.2) }, yaw: 14 + 18 * no, look: key(t, [[62.7, [0.6, 0.9]], [63.1, [0.6, 0.9]], [63.25, [0.95, 0]], [64.0, [0.95, 0]], [64.1, [0.3, 0.9]], [64.5, [0.3, 0.9]], [64.6, [0.95, 0]]]), pitch: 5 * Math.abs(no), ...face(t, 36) }).svg + glow(545, 1420, 380 + 90 * v, green(), 0.8 * v, { mid: 0.45 }) });
    return push(svg, u, 1, 1.09, [540, 1050], { sx: 2.4 * v * Math.sin(t * 70) });
  },
  // ---------------- 27: key-I7. the eyes stop
  27(t, x) {
    const p = io(t, 66.2, 67.2), e = DR.eyesLock(t, { at: x.cues.eyesStop, gain: 0.5, look: [-0.12, 0.05] });
    return push(onChest(t, x, { k: 362, gx: 500, gy: 1020, z: 1.1, u: 1, eyes: e.eyes, wide: e.wide, throb: DR.throbAt(t, old62(x.cues)), kate: true, still: t >= x.cues.eyesStop }), p, 1, 1.09, [620, 1230]);
  },
  // ---------------- 28: the arm shoots at Kate; Grandma grabs the wrist
  28(t, x) {
    const c = x.cues, k = 330, gx = 930, gy = 900, T0 = c.lunge - 0.07, m = DR.lunge(t - T0, { stop: 0.45 }), hit = Math.max(0, t - c.grip), sh = 8 * Math.sin(hit * TAU * 9) * Math.exp(-hit * 7) * (hit > 0 ? 1 : 0), kH = 400, F = (q) => { const v = DR.lunge(q - T0, { stop: 0.45 }).u; return [lerp(gx + 0.62 * k, 500, v), lerp(gy + 0.35 * k, 960, clamp(v)) - 30 * Math.sin(Math.PI * clamp(v))]; }, rec = io(t, 67.36, 67.6);
    const svg = room(t, x, { z: 1.06, P: [471, 831], Q: [700, 750], head: { k: kH, L: 1.22, from: [1250, 1230], sag: -0.05, armK: 330, fistAt: F, lay: (q) => ({ x: gx + 0.32 * k, y: gy + 1.05 * k, roll: 50, u: 1 - io(q, 67.25, 67.36) }), head: { yaw: key(t, [[67.24, 6], [67.34, -36], [67.7, -42]]), wind: -m.wind, open: Math.max(m.open, 0.25 * io(t, 67.8, 68.1)), pitch: 2, eyes: { L: [-0.7, 0], R: [-0.6, 0] }, wide: 0.7 } },
      who: (h) => { const g = li(t, 67.5, 67.75), at = [Math.max(h.f[0] + 0.5 * k, 0), h.f[1] + 0.12 * k], d0 = 12 * D, w = 0.15 * k, eg = ease(g), nearG = mid([gx + 5 * Math.sin(t * 2.1), gy + 1.98 * k], [at[0] + Math.cos(d0) * w, at[1] + Math.sin(d0) * w], eg), farG = mid([gx + 0.68 * k, gy + 2.05 * k], [at[0] - Math.cos(d0) * w, at[1] - Math.sin(d0) * w], eg), G = B.person("gran", "gripWrist", { x: gx, y: gy, bust: true, k, t, seed: 2, lean: -7 * io(t, 67.5, 67.8) + 1.5 * Math.sin(hit * 20) * Math.exp(-hit * 6), light: cold(-1, 0.45), at, u: g, gap: 0.3, dir: 12, near: { grip: nearG, light: false, bend: -1, layer: g > 0.45 ? "top" : "front" }, far: { grip: farG, light: false, bend: -1, layer: g > 0.45 ? "top" : "front" } }, { expr: { from: "resolve", to: "order", u: io(t, 67.42, 67.7) }, yaw: key(t, [[67.38, 6], [67.6, -44]]), pitch: 6, look: key(t, [[67.3, [0, 0.3]], [67.42, [-0.9, 0.2]]]), hair: { swing: -18 * Math.exp(-hit * 3) * Math.sin(hit * 9) }, ...face(t, 42) });
        const K = B.person("kate", "bust", { x: 142, y: 1710, k: 480, t, seed: 1, lean: -9 * rec, sh: 0.6 * rec, light: cold(1, 0.4 + 0.6 * rec) }, { expr: { from: "understands", to: "terror", u: io(t, 67.33, 67.45) }, yaw: 58, look: [0.95, -0.1], tip: -6 * rec, hair: { wind: 0.8 * m.wind, windDir: -1 }, ...face(t, 43) });
        const l = lay(G); return l.body + h.svg + l.hands + K.svg; } });
    return push(svg, x.u, 1, 1.03, [560, 1000], { sx: sh, sy: sh * 0.6 });
  },
  29(t, x) { return t < 71 ? SHOTS["29A"](t, x) : SHOTS["29B"](t, x); },
  "29A"(t, x) { const u = li(t, 68.8, 71); return push(faceOff(t, x, { k: 390, gx: 850, gy: 955, z: 1.2, fist: [262, 930], hk: 440, grip: 0.27 }), u, 1, 1.05, [540, 1050]); },
  "29B"(t, x) { const u = li(t, 71, 73.2), m = DR.grinClose(t - x.cues.grinShut[0]); return push(faceOff(t, x, { k: 455, gx: 938, gy: 1000, z: 1.4, fist: [252, 915], hk: 485, grip: 0.31, m }), u, 1, 1.07, [480, 1080]); },
  // ---------------- 30: the doorstep
  30(t, x) {
    const u = x.u, S = STOP(x.cues, t), k = 300, C = room0("SILL", t, x, { upper: 1, lower: 1, over: shiftCam("SILL", 1.1, [540, 960], [540, 1000]), fire: 0.7, moon: io(t, 73, 74.6), rain: { n: 78, tunnel: [{ x: 400, y: 620, r: 260 }, { x: 640, y: 740, r: 150 }, { x: 360, y: 1100, r: 330 }, { x: 360, y: 1600, r: 330 }] } }), step = li(t, 74.7, 75.3);
    const yaw = key(t, [[73.58, 178], [73.98, 58], [74.5, 58], [74.82, 178]]), G = B.person("gran", "sill", { x: 350, y: 2330 - 60 * ease(step), k: k * (1 - 0.06 * ease(step)), t, seed: 2, step, light: { from: 1, col: E.moonRim, a: 0.7, cold: 0.5 } }, { expr: "farewell", yaw, bodyYaw: 180, look: key(t, [[73.6, [0.9, 0]], [73.95, [0.2, 0.2]], [74.5, [0.2, 0.2]], [74.6, [0.9, 0]]]), hair: { wind: 0.25, windDir: 1 }, ...face(t, 51) });
    const hk = 165, R = HO.rideOff({ view: "stand", x: 800, y: 900, k: hk, t, flip: true, head: { yaw: 8 } }), gy = C.at([269, -190, -17]).y;
    const svg = C.out + shadow(690, 860 + HO.GROUND * hk, 420, 40, 0.5) + R.svg + shadow(440, 1800, 150, 24, 0.5) + G.svg + C.outFront + C.back + C.mid + C.front + C.light; void S; void gy;
    return push(svg, u, 1, 1.05, [540, 1000]);
  },
  // ---------------- 31: key-I8, the ride away
  31(t, x) { return ride(t, x); },
  // ---------------- 32: everything warm again
  32(t, x) {
    const u = x.u, k = 285, h = li(t, 78.0, 79.3), svg = hearth(t, x, { C: [251, 176, 95], z: 1.02, P: [540, 1000], Q: [472, 940], o: { cup: true },
      who: (C) => { const p = B.hugPair({ x: 250, y: 2200, k: 310, t, u: h, light: warm(-1, 0.8), kh: { expr: { from: "shock", to: "relief", u: io(t, 78.4, 79) }, ...face(t, 61) }, th: { expr: { from: "scared", to: "relief", u: io(t, 78.7, 79.2) }, ...face(t, 63) } }); const st = C.at("seat"); return DC.cup({ x: st.x + 46, y: st.y + 30, s: st.s * 1.05, flip: 1 }) + p.svg; } });
    return push(svg, u, 1, 1.05, [520, 1150]);
  },
  // ---------------- 33: "But now he knows your face."
  33(t, x) {
    const u = x.u, k = 420, hs = x.cues.hoovesStop, lu = li(t, 80.12, 80.4), svg = hearth(t, x, { z: 1.4, P: [420, 1050], Q: [420, 1100], o: { cup: true, skip: ["chair"] },
      who: () => B.hugPair({ x: 380, y: 2230, k, t, u: 1, lookUp: lu, light: warm(-1, 0.8), kh: { expr: { from: "relief", to: { from: "smileFades", to: "listening", u: io(t, 81.55, 81.9) }, u: io(t, 80.9, 81.4) }, look: key(t, [[80.3, [0.5, 0.8]], [81.5, [0.5, 0.8]], [81.62, [0.1, 0.2]], [hs, [0.1, 0.2]], [hs + 0.07, [0.98, -0.1]]]), pitch: key(t, [[80.4, 10], [81.4, 10], [81.75, -2]]), turn: key(t, [[hs, 0], [hs + 0.2, 12]]), ...face(t, 71) }, th: { expr: { from: "relief", to: "realises", u: io(t, 80.12, 80.4) }, talk: x.talk("L23", t), look: [-0.4, -0.9], ...face(t, 74) } }).svg });
    return push(svg, u, 1, 1.07, [520, 1050]);
  },
};
// the head lies on Grandma's chest, ear down (25A, 27). S: k, gx, gy (base of her neck), z, u 0..1 laid, dart, eyes, wide, throb, kate, still
function onChest(t, x, S) {
  const k = S.k, kh = k * 1.06, hx = S.gx + 0.36 * k, hy = S.gy + 1.02 * k, br = 0.018 * k * Math.sin(TAU * t / 3.4 + 3.4), F1 = [hx + 0.88 * kh, hy - 0.94 * kh], F = (q) => mid([hx + 0.95 * k, hy - 1.95 * k], F1, back(q, 58.62, 59.0, 0.03)).map((v, i) => v + (i ? br : 0) + (i ? 3 : 4) * Math.sin(q * 1.3 + i));
  return room(t, x, { z: S.z, P: [471, 831], Q: [S.gx, S.gy - 0.62 * k], head: { k: kh, L: 1.42, from: [1250, S.gy - 0.5 * k], sag: 0.2, armK: k, fistAt: F, lay: () => ({ x: hx, y: hy + br, roll: 52, u: S.u }), head: { rest: S.u > 0.9, yaw: 6, dartGain: S.dart ?? 0.5, eyes: S.eyes, wide: S.wide ?? 0, throb: S.throb, glow: 1, wind: 0 } },
    who: (h) => {
      const L = cold(1, 0.5 + 0.4 * S.throb), hov = [S.gx + 0.0 * k + 5 * Math.sin(t * 2.1), S.gy + 1.98 * k + 6 * Math.sin(t * 1.6)], G = B.person("gran", "stand", { x: S.gx, y: S.gy, bust: true, k, t, seed: 2, lean: -2, light: L, ...(S.kate ? {} : { near: { grip: hov, pose: "palm", ang: -34, bend: 1, layer: "top" } }) }, { expr: S.kate ? "firm" : { name: "firm", low: 0.2 }, yaw: S.kate ? 4 : 16, pitch: S.kate ? 2 : 9, look: S.kate ? (S.still ? [-0.5, 0.3] : [0.4, 0.6]) : key(t, [[59.3, [0.6, 0.9]], [60.1, [0.6, 0.9]], [60.25, [-0.5, 0.1]], [61, [-0.5, 0.1]]]), hair: { wind: 0.14 + 0.08 * Math.sin(t * 1.4), windDir: -1, swing: 3 * Math.sin(t * 1.6) }, light: cold(1, 0.6 + 0.4 * S.throb), ...face(t, 27) }), l = lay(G);
      const K = S.kate ? B.person("kate", "backBust", { x: 92, y: 1440, k: 480, t, seed: 1, breath: S.still ? 0.35 : 1, light: cold(1, 0.7) }, { yaw: 158, bodyYaw: 180, ...face(t, 29) }) : null;
      return l.body + throbGlow(h, S.throb, k) + h.svg + l.hands + (K ? K.svg : ""); } });
}
// face to face (29): S.k, gx, gy her neck, fist, hk, m = grinClose()
function faceOff(t, x, S) {
  const k = S.k, m = S.m ?? { grin: 1, pitch: 0, dy: 0, dartGain: 0.8, glow: 1, eyesDown: 0 }, tr = 5 * Math.sin(t * 31) * (1 - 0.8 * io(t, 69.4, 71.6)), turn = 1 - back(t, 68.8, 69.15, 0.08), F = (q) => [S.fist[0] + 70 * (1 - io(q, 68.7, 69.15)) + 5 * Math.sin(q * 1.4), S.fist[1] + 8 * Math.sin(q * 1.1) + (q === t ? 0 : 0)];
  const ed = m.eyesDown ?? 0, da = DR.dartEyes(t, 1, m.dartGain), ey = { L: mid(da.L, [0.35, -0.05], 0.6 + 0.3 * ed), R: mid(da.R, [0.3, -0.05], 0.6 + 0.3 * ed) };
  if (ed > 0) { ey.L[1] = lerp(ey.L[1], 0.75, ed); ey.R[1] = lerp(ey.R[1], 0.75, ed); }
  return room(t, x, { z: S.z, P: [471, 831], Q: [S.gx, S.gy - 0.7 * k], head: { k: S.hk, L: 1.14, from: [1260, S.gy + 1.15 * k], sag: -0.06, armK: k, fistAt: F, off: () => [tr * 0.4, (m.dy ?? 0) * S.hk, 2], idle: 0.6, head: { yaw: lerp(34, -30, clamp(turn)), grin: m.grin, pitch: lerp(-6, 12, (m.pitch ?? 0) / 15), eyes: ey, glow: m.glow } },
    who: (h) => { const S1 = [1260, S.gy + 1.15 * k], v = S.grip, Ln = Math.hypot(S1[0] - h.f[0], S1[1] - h.f[1]), sg = 0.055 * Ln * 4 * v * (1 - v), at = [lerp(h.f[0], S1[0], v) - sg * (S1[1] - h.f[1]) / Ln, lerp(h.f[1], S1[1], v) + sg * (S1[0] - h.f[0]) / Ln], G = B.person("gran", "gripWrist", { x: S.gx, y: S.gy, bust: true, k, t, seed: 2, lean: -4 + wig(t, 2, 0.5), light: cold(-1, 0.45 * (m.glow ?? 1)), at, u: 1, gap: 0.34, dir: 32, near: { light: false, bend: -1 }, far: { light: false, bend: -1 } }, { expr: { from: "order", to: "firm", u: io(t, 72.6, 73) }, yaw: -46, pitch: 8, look: [-0.85, 0.35], talk: x.talk("L22", t), tip: -2, light: cold(-1, 0.95 * (m.glow ?? 1)), hair: { swing: 2 * Math.sin(t * 1.7) }, ...face(t, 45) }), l = lay(G); return l.body + h.svg + l.hands; } });
}
// her shadow on the wall, thrown by his light from the right; it jumps with the beat (x, y = her head)
const wallShadow = (x, y, k, v) => { const o = (0.24 + 0.1 * v) * k, X = (a) => r1(x - o + a * k), Y = (b) => r1(y + 0.05 * k + b * k); return fill(`M${X(-0.08)},${Y(-0.62)}C${X(0.4)},${Y(-0.64)} ${X(0.5)},${Y(-0.1)} ${X(0.34)},${Y(0.32)}C${X(0.3)},${Y(0.52)} ${X(0.36)},${Y(0.62)} ${X(0.7)},${Y(0.8)}L${X(0.9)},${Y(3.4)}L${X(-1.02)},${Y(3.4)}C${X(-1.04)},${Y(1.7)} ${X(-1.0)},${Y(0.94)} ${X(-0.44)},${Y(0.66)}C${X(-0.34)},${Y(0.56)} ${X(-0.36)},${Y(0.4)} ${X(-0.46)},${Y(0.2)}C${X(-0.62)},${Y(-0.2)} ${X(-0.5)},${Y(-0.62)} ${X(-0.08)},${Y(-0.62)}Z`, mix(M.wallD, DU.INK, 0.35), 0.26 + 0.34 * v); };
// Kate against the plain south wall (25B, 26)
function wall(t, x, S) {
  const C = room0("KWALL", t, x, { over: shiftCam("KWALL", S.z, S.P, S.Q), coatOnPeg: false, headLight: [{ x: 1240, y: 1000, r: 620, a: 0.55 + 0.6 * S.th }] });
  return C.back + C.mid + veil((S.base ?? 0.3) - (S.base ? 0.55 : 0.16) * Math.min(1, S.th), 300, 1000) + glow(1160, 1050, 1000, green(), 0.3 + 0.4 * S.th, { ry: 1200 }) + S.pic(C) + C.front + C.light + (S.base ? `<rect x="-60" y="-60" width="1200" height="2040" fill="#3a3468" opacity="${r2(0.55 * (1 - Math.min(1, S.th)))}" style="mix-blend-mode:multiply"/>` : "") + glow(1160, 1050, 900, green(), (S.base ? 0 : 0.12) + 0.34 * S.th, { ry: 1100 });
}
// the yard: he rides away, every bead they touch bursts, the tunnel stays, the rain comes back. World px = screen px at the camera's start; the camera runs with them, then lets them go
const RIDE = { k: 113, rate: 0.7, x0: 410 };
function ride(t, x) {
  const c = x.cues, { k, rate, x0 } = RIDE, t0 = x.t0 + 0.04, goOf = (q) => (q - t0) * rate, X = (q) => x0 + HO.runX(goOf(q)) * k, go = goOf(t);
  const pan = (q) => { const w = Math.min(X(q), X(77.05)); return Math.max(0, w - lerp(x0, 470, io(q, 75.6, 76.4))) + 260 * io(q, 77.0, 77.9); }, px = pan(t), s0 = DP.camera("YARD").project([0, -200, 0]).s, over = { C: [DP.VIEWS.YARD.C[0] - px / s0, -867, 24] };
  const Y = DY.yard("YARD", t, { n: 0, over, wallTo: -1900, rainT: { t: 0, frozen: 1, tBoard: t }, lamps: [{ x: X(t) - px + 50, y: 1000, r: 300, col: E.glow }] }), g = Y.at("ground").y, y = g - HO.GROUND * k + 14, sx = X(t) - px;
  const gran = (q) => B.person("gran", "ride", { ...q, t, seed: 2, blow: 0.2 + 0.8 * io(go, 0.2, 0.9), light: { from: 1, col: E.moonRim, a: 0.7, cold: 0.5 } }, { expr: "proud", ...face(t, 81) }).svg;
  const r = HO.rideOff({ x: sx, y, k, t, go, gran }), vis = sx < 1080 + 4 * k, R = Y.mirror(vis ? shadow(sx + 60, g + 2, 3.4 * k, 20, 0.5) + r.svg : "");
  // the beads: tiles of one frame's width along the ride; two rows of discs (the horse, the two riders) break them as they pass
  const discs = (a, b) => { const L = []; for (let i = Math.floor(a / 130); i <= Math.ceil(b / 130); i++) { const w = i * 130; for (const [ahead, dy, rr] of [[2.7 * k, -0.2 * k, 2.55 * k], [0.5 * k, -1.7 * k, 2.35 * k], [2.2 * k, 2.4 * k, 2.1 * k]]) L.push({ x: w, y: y + dy, r: rr, ahead }); } return L; };
  const when = (w) => { let a = t0, b = t0 + 4; if (X(b) < w) return Infinity; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (X(m) < w) a = m; else b = m; } return b; };
  const rest = ST.still(c.release - 0.1, STOP(c, t).rainStops), i0 = Math.floor(px / 1080), layers = { far: "", mid: "", near: "" }, open = [-3, -2, -1, 0, 1, 2, 3, 4].flatMap((i) => [{ x: x0 + i * k * 1.1, y: y + 0.6 * k, r: 2.9 * k }, { x: x0 + i * k * 0.55, y: y - 1.6 * k, r: 2.2 * k }]);
  for (const i of [i0, i0 + 1]) { const D0 = discs(i * 1080 - 330, (i + 1) * 1080 + 330).map((d) => ({ x: d.x, y: d.y, r: d.r, t0: Math.max(c.release, when(d.x - d.ahead)) })).filter((d) => d.t0 < t);
    const o = { t: rest, frozen: 1, tBoard: t, tA: STOP(c, t).tA, box: [i * 1080, -10, (i + 1) * 1080, 1920], n: 230, near: 21, seed: 9 + i * 4, cols: DY.dropCols(), tunnel: i < 2 ? open : [], burst: D0, release: { x: x0 + 700, y: y, t0: 76.15, v: 1350 }, lamps: vis ? [{ x: X(t) + 50, y: y + 0.2 * k, r: 2.7 * k, col: E.glow }] : [] };
    for (const l in layers) layers[l] += ST.rain({ ...o, layer: l }); }
  const wr = (q) => `<g transform="translate(${r1(-px)},0)">${q}</g>`;
  // every hoof throws water: a crown of drops and a ring on the stones (it also covers the hoof's small slip)
  let sp = "", ring = ""; for (const q of HO.hoofStrikes(0, Math.max(0, go))) { const e = (go - q.t) / rate, wx = X(t0 + q.t / rate) + q.x * k - px; if (e > 0.42 || wx < -200 || wx > 1280) continue; const v = e / 0.42, rr = 26 + 130 * v; ring += `M${r1(wx - rr)},${r1(g + 10)}q${r1(rr)},${r1(-rr * 0.3)} ${r1(2 * rr)},0q${r1(-rr)},${r1(rr * 0.3)} ${r1(-2 * rr)},0Z`; for (let i = 0; i < 9; i++) { const an = -Math.PI * (0.1 + 0.8 * (i + 0.5) / 9), sd = hash(q.t * 31 + i * 7), V = 330 + 330 * sd, dx = Math.cos(an) * V * e * 1.15, dy = Math.sin(an) * V * e + 1150 * e * e, z = (8 + 8 * sd) * (1 - 0.7 * v); if (dy < 14) sp += `M${r1(wx + dx)},${r1(g + 6 + dy - z * 1.7)}q${r1(z)},${r1(z * 1.3)} 0,${r1(z * 2.4)}q${r1(-z)},${r1(-z * 1.1)} 0,${r1(-z * 2.4)}Z`; } }
  return Y.back + wr(layers.far) + Y.reflect(R) + line(ring, M.waterL, 4, 0.75) + R.svg + fill(sp, M.drop) + wr(layers.mid + layers.near) + Y.front + Y.light;
}

export function draw(shot, t, x) { const f = SHOTS[shot]; if (!f) throw new Error(`scene-room: no shot ${shot} (have ${Object.keys(SHOTS).join(", ")})`); return f(t, x); }
export const _parts = { kateHead, tomHead, granHead, hash, D };

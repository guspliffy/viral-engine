// La Lechuza, new version: THE SCENES, part B: shots 8, 9a, 9b, 10a-d, 11, 12a-c (SB, 22 Dec 2026) + the framings FRONT and KNOT that part C also uses (15c, 19b).
// ============================== USAGE ==============================
//   import * as B from "./legend-lz-scene-b.mjs";      B.draw(shot, t, x) -> the frame body (x = the kit of CLIP/board.mjs, which has already done LZ.resetIds + LZ.mood and adds grade, vignette, grain, captions)
//   FRAMINGS: front(st) knot(st) roof(st) claw(st) fly(view, st) kneel(st): st = plain numbers, everything has a default -> the whole frame body, camera included.
//   shared by all:  t (board time: the life in everything), cam: { z 1, at [x, y], d [dx, dy], rot } (LP.cam round set + people), yard: { any option of YD.yard: gust, wind, door ... }, shake: px (knock(), see below)
//   PEOPLE     { pose, dx, dy (px off the place in LP), k, st: {...}, head: {...} }: st / head = objects, or FUNCTIONS of the board time q (Luz: hair, plait and hem then trail her by themselves; ALWAYS use functions when she moves)
//   front(st)  FRONT, key-I4:  11, 12a, 12c, 15c
//      owl     { any field of owlCoat's st: fall settle bumpL bumpR openL openR k ..., dx, dy, head: { any field of owlHead } } | null          default bumps: LEFT breathes babyBreath(t), RIGHT never
//      gma     { pose "rope", st, head } | null      her cord with twelve knots is in her fists (st: pull 0..1, shake 0..1)
//      luz     { pose "backSmall", st, head, hold: (L) => svg between her front and her hands (15c: Nico, L = her at-points) , blanket: { ... PR.blanket trail } | false } | null      default: from behind, the empty blanket trails from her hand at screen left. 15c: blanket: false (it lies on the ground: ground: [x, y])
//      ground  [x, y] | null      the blanket lies there          mid(Y) svg after her, before the people          over(Y) svg after the people
//   knot(st)   KNOT, Grandma waist up:  9a (pull, tie), 12b (rope), 19b (unravel)
//      gma     { pose "rope", st: { view: "front", ... }, head }      19b: knot({ t, cam: { z: 1.7, at: [540, 1330] }, gma: { pose: "unravel", st: { u }, head: { expr: "empty" } } })
//      extra(Y, G) svg over her
//   TIME TOOLS (exported): eio mv(t, at, dur) keys(t, [[t, v], ...]) back(...) (one overshoot) knock(t, at, px, dur) -> [dx, dy] (a hit: hard, gone in 0.25 s) fr = 1 / 30
//   Pure functions of the numbers: no state, no random, no clock.
// ===================================================================
import * as LZ from "./legend-lz-look.mjs";
import * as LP from "./legend-lz-plan.mjs";
import * as YD from "./legend-lz-yard.mjs";
import * as PR from "./legend-lz-props.mjs";
import { owlCoat, babyBreath } from "./folklore/cast/owl2-wings.mjs";
import { flight, flap, clawEdge, strayFeathers } from "./folklore/cast/owl2-flight.mjs";
import { luzAt } from "./folklore/cast/lz-luz.mjs";
import { gma, blinkAt } from "./folklore/cast/lz-gma.mjs";
import { path } from "./folklore/cast/kun-hands.mjs";
const { M, E, lerp, clamp, hash, mix } = LZ, V = LP.VIEWS, PI = Math.PI;

// ---------------------------------------------------------------- time tools (seconds)
export const fr = 1 / 30;
export const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const mv = (t, at, dur) => eio((t - at) / dur);
export const lin = (t, at, dur) => clamp((t - at) / dur);
export const back = (t, at, dur, over = 0.07) => { const u = clamp((t - at) / dur), v = eio(u / 0.7); return u <= 0 ? 0 : u >= 1 ? 1 : u < 0.7 ? v * (1 + over) : 1 + over * (1 - eio((u - 0.7) / 0.3)); };
export const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, va] = K[i - 1], [b, vb, e] = K[i], u = (e === "lin" ? (q) => q : eio)((t - a) / (b - a)); return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], u)) : lerp(va, vb, u); } return K.at(-1)[1]; };
export const knock = (t, at, px = 4, dur = 0.25) => { const u = (t - at) / dur; if (u < 0 || u >= 1) return [0, 0]; const a = px * (1 - u) ** 2; return [a * Math.sin(u * 23 + 1), a * Math.cos(u * 19)]; };
const drift = (t, a, sd = 0, hz = 0.21) => a * (0.65 * Math.sin(6.283 * hz * t + sd) + 0.35 * Math.sin(6.283 * hz * 2.3 * t + sd * 2.1));
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];

// ---------------------------------------------------------------- shared
const cam = (st, svg) => { const c = st.cam ?? {}, s = st.shake ?? [0, 0], d = add2(c.d ?? [0, 0], s); return `<g transform="${LP.cam(c.z ?? 1, c.at ?? [540, 960], d, c.rot ?? 0)}">${svg}</g>`; };
const fn = (o) => (typeof o === "function" ? o : () => o ?? {});
const MOON = { side: 1, a: 0.85 };
const rimFor = (view) => ({ ...MOON, side: ["SHEETS", "KNOT", "LEFTW", "WALL", "WALLTOP", "SOCK"].includes(view) ? -1 : 1, col: E.moonRim });
export function luzIn(view, o, t) {      // o = { pose, dx, dy, k, st, head }
  const h = V[view].heads.luz, s = fn(o.st), hd = fn(o.head), rim = o.rim ?? rimFor(view);
  return luzAt(o.pose, t, (q) => { const a = s(q); return { x: h.x + (o.dx ?? 0), y: h.y + (o.dy ?? 0), k: o.k ?? h.k, rim, ...a }; }, (q) => hd(q));
}
export function gmaIn(view, o, t) {
  const h = V[view].heads.gma, s = fn(o.st)(t), hd = fn(o.head)(t);
  return gma(o.pose ?? "rope", { x: h.x + (o.dx ?? 0), y: h.y + (o.dy ?? 0), k: o.k ?? h.k, t, rim: o.rim ?? rimFor(view), ...s }, { blink: blinkAt(t, 8), past: o.head && typeof o.head === "function" ? (q) => { const p = o.head(q); return { x: h.x, y: h.y, roll: p.roll ?? 0, yaw: p.yaw ?? 0 }; } : undefined, ...hd });
}
// a ring of dust that runs out from a landing: u 0..1
export function dustRing(x, y, u, w = 420, a = 0.7) {
  if (u <= 0 || u >= 1) return ""; const r = w * (0.35 + 0.65 * (1 - (1 - u) ** 2.4)); let s = "";
  for (let i = 0; i < 16; i++) { const an = i / 16 * 2 * PI + hash(i) * 0.3, c = Math.cos(an), q = Math.sin(an), z = (34 + 46 * hash(i * 3.1)) * (0.5 + u) * (0.8 + 0.4 * q), px = x + c * r, py = y + q * r * 0.17 - z * 0.7 * u - (1 - Math.abs(c)) * 6; s += `<path d="${path(YD.oval(px, py, z * 1.35, z * 0.62, i * 7.3, 8, 0.2))}"/>`; }
  return `<g fill="${mix(M.groundL, M.sheet, 0.35)}" opacity="${(a * (1 - u) ** 1.3).toFixed(2)}">${s}</g>`;
}

// ---------------------------------------------------------------- FRONT (key-I4)
export function front(st = {}) {
  const t = st.t ?? 0, Y = YD.yard("FRONT", t, { gust: 0, ...st.yard }), O = st.owl === null ? null : { ...st.owl }, h = V.FRONT.heads;
  let s = Y.back;
  if (O) {
    const { head, dx = 0, dy = 0, ...r } = O, f = r.fall ?? 1;
    const o = owlCoat({ ...h.owl, t, rim: { side: 1, col: E.moonRim, a: 0.9 }, ...r, x: h.owl.x + dx, y: h.owl.y + dy, bumpL: { breath: babyBreath(t), ...r.bumpL }, bumpR: { breath: 0, ...r.bumpR } }, { smile: 0, ...head });
    s += YD.castShadow({ x: 570, y: V.FRONT.owlFeet + 6, rx: lerp(150, 330, f), ry: 46, len: 260 }, "FRONT", { a: 0.6 * f }) + o.back + o.front;
  }
  if (st.mid) s += st.mid(Y);
  if (st.ground) s += PR.blanket({ mode: "ground", x: st.ground[0], y: st.ground[1], w: st.groundW ?? 230, t }).svg;
  if (st.gma !== null) { const G = { pose: "rope", ...st.gma }, x = h.gma.x + (G.dx ?? 0); const g = gmaIn("FRONT", G, t); s += YD.castShadow({ x: x + 20, y: h.gma.y + (G.dy ?? 0) + 5.5 * h.gma.k, rx: 120, len: 150 }, "FRONT") + g.svg; }
  if (st.luz !== null) {
    const L0 = { pose: "backSmall", ...st.luz }, L = luzIn("FRONT", L0, t), k = L0.k ?? h.luz.k, bl = L0.blanket === false ? "" : PR.blanket({ mode: "trail", x: L.at.handL[0], y: L.at.handL[1], w: 0.95 * k, h: 2.75 * k, dir: 0.25, t, ...L0.blanket }).svg;
    s += YD.castShadow({ x: h.luz.x + (L0.dx ?? 0), y: h.luz.y + (L0.dy ?? 0) + 5.0 * k, rx: 0.75 * k, len: 1.2 * k }, "FRONT") + L.back + L.front + (L0.hold ? L0.hold(L) : "") + bl + L.hands;
  }
  if (st.over) s += st.over(Y);
  return cam(st, s + Y.front + Y.light);
}
// ---------------------------------------------------------------- KNOT (Grandma waist up)
export function knot(st = {}) {
  const t = st.t ?? 0, Y = YD.yard("KNOT", t, { gust: 0, ...st.yard }), g0 = { pose: "rope", ...st.gma }, base = fn(g0.st), g = gmaIn("KNOT", { ...g0, st: (q) => ({ legs: false, ...(g0.pose === "rope" ? { view: "front" } : {}), ...base(q) }) }, t);
  return cam(st, Y.back + Y.mid + g.back + g.front + (st.between ? st.between(g) : "") + g.hands + (st.extra ? st.extra(Y, g) : "") + Y.front + Y.light);
}
// ================================================================= the shots
export function draw(shot, t, x) { return SHOT[shot](t, x); }
const SHOT = {};

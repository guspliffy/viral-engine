// La Lechuza, new version: THE SCENES, part B: shots 8, 9a, 9b, 10a-d, 11, 12a-c (SB, 22 Dec 2026) + the framings FRONT and KNOT that part C also uses (15c, 19b).
// ============================== USAGE ==============================
//   import * as B from "./legend-lz-scene-b.mjs";      B.draw(shot, t, x) -> the frame body (x = the kit of CLIP/board.mjs, which has already done LZ.resetIds + LZ.mood and adds grade, vignette, grain, captions)
//   FRAMINGS: front(st) knot(st) roof(st) claw(st) fly(view, st) kneel(st): st = plain numbers, everything has a default -> the whole frame body, camera included.
//   shared by all:  t (board time: the life in everything), cam: { z 1, at [x, y], d [dx, dy], rot } (LP.cam round set + people), yard: { any option of YD.yard: gust, wind, door ... }, shake: px (knock(), see below)
//   PEOPLE     { pose, dx, dy (px off the place in LP), k, st: {...}, head: {...} }: st / head = objects, or FUNCTIONS of the board time q (Luz: hair, plait and hem then trail her by themselves; ALWAYS use functions when she moves)
//   front(st)  FRONT, key-I4:  11, 12a, 12c, 15c
//      owl     { any field of owlCoat's st: fall settle bumpL bumpR openL openR k ..., dx, dy, head: { any field of owlHead } } | null          default bumps: LEFT breathes babyBreath(t), RIGHT never
//      STAND   { owl, luz, gma } = the places of 11, 12a, 12c (key-I4: she narrow and high, hem y 1220, long legs; people small and low): spread them into owl / luz / gma. Without them: the old places of LP (15c)
//      gma     { pose "rope", st, head } | null      her cord with twelve knots is in her fists (st: pull 0..1, shake 0..1)
//      luz     { pose "backSmall", st, head, hold: (L) => svg between her front and her hands (15c: Nico, L = her at-points) , blanket: { ... PR.blanket trail } | false } | null      default: from behind, the empty blanket trails from her hand at screen left. 15c: blanket: false (it lies on the ground: ground: [x, y])
//      ground  [x, y] | null      the blanket lies there          mid(Y) svg after her, before the people          over(Y) svg after the people
//   knot(st)   KNOT, Grandma waist up:  9a (pull, tie), 12b (rope), 19b (unravel)          wing: px = La Lechuza's shut wing stands that far into the frame at the right (12b)
//      gma     { pose "rope", st: { view: "front", ... }, head }      19b: knot({ t, cam: { z: 1.7, at: [540, 1330] }, gma: { pose: "unravel", st: { u }, head: { expr: "empty" } } })
//      extra(Y, G) svg over her
//   TIME TOOLS (exported): eio mv(t, at, dur) keys(t, [[t, v], ...]) back(...) (one overshoot) knock(t, at, px, dur) -> [dx, dy] (a hit: hard, gone in 0.25 s) fr = 1 / 30
//   Pure functions of the numbers: no state, no random, no clock.
// ===================================================================
import * as LZ from "./legend-lz-look.mjs";
import * as LP from "./legend-lz-plan.mjs";
import * as YD from "./legend-lz-yard.mjs";
import * as PR from "./legend-lz-props.mjs";
import { owlCoat, coat, babyBreath } from "./folklore/cast/owl2-wings.mjs";
import { flight, flap, clawEdge, strayFeathers } from "./folklore/cast/owl2-flight.mjs";
import { luzAt } from "./folklore/cast/lz-luz.mjs";
import { gma, blinkAt } from "./folklore/cast/lz-gma.mjs";
import { path, sample } from "./folklore/cast/kun-hands.mjs";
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
// 11, 12a, 12c: as the key: she is tall and narrow (hem about y 1200, legs free below it), the people small and low, nothing before either lump. 15c brings its own places.
export const STAND = { owl: { k: 312, dy: -88, legs: 1.45 }, luz: { k: 86, dy: 94 }, gma: { k: 84, dx: -88, dy: 104 } };
export function front(st = {}) {
  const t = st.t ?? 0, Y = YD.yard("FRONT", t, { gust: 0, ...st.yard }), O = st.owl === null ? null : { ...st.owl }, h = V.FRONT.heads;
  let s = Y.back;
  if (O) {
    const { head, dx = 0, dy = 0, ...r } = O, f = r.fall ?? 1;
    const o = owlCoat({ ...h.owl, t, rim: { side: 1, col: E.moonRim, a: 0.9 }, ...r, x: h.owl.x + dx, y: h.owl.y + dy, bumpL: { breath: babyBreath(t), ...r.bumpL }, bumpR: { breath: 0, ...r.bumpR } }, { smile: 0, ...head });
    s += YD.castShadow({ x: 570, y: r.legs ? h.owl.y + dy + (1.08 + 1.525 * r.legs) * (r.k ?? h.owl.k) + 34 : V.FRONT.owlFeet + 6, rx: lerp(150, 330, f), ry: 46, len: 260 }, "FRONT", { a: 0.6 * f }) + o.back + o.front;
  }
  if (st.mid) s += st.mid(Y);
  if (st.ground) s += PR.blanket({ mode: "ground", x: st.ground[0], y: st.ground[1], w: st.groundW ?? 230, t }).svg;
  if (st.gma !== null) { const G = { pose: "rope", ...st.gma }, x = h.gma.x + (G.dx ?? 0); const g = gmaIn("FRONT", G, t); s += YD.castShadow({ x: x + 20, y: h.gma.y + (G.dy ?? 0) + 5.5 * (G.k ?? h.gma.k), rx: 0.94 * (G.k ?? h.gma.k), len: 1.17 * (G.k ?? h.gma.k) }, "FRONT") + g.svg; }
  if (st.luz !== null) {
    const L0 = { pose: "backSmall", ...st.luz }, L = luzIn("FRONT", L0, t), k = L0.k ?? h.luz.k, bl = L0.blanket === false ? "" : PR.blanket({ mode: "trail", x: L.at.handL[0], y: L.at.handL[1], w: 0.95 * k, h: 2.75 * k, dir: 0.25, t, ...L0.blanket }).svg;
    s += YD.castShadow({ x: h.luz.x + (L0.dx ?? 0), y: h.luz.y + (L0.dy ?? 0) + 5.0 * k, rx: 0.75 * k, len: 1.2 * k }, "FRONT") + L.back + L.front + (L0.hold ? L0.hold(L) : "") + bl + L.hands;
  }
  if (st.over) s += st.over(Y);
  return cam(st, s + Y.front + Y.light);
}
// ---------------------------------------------------------------- KNOT (Grandma waist up)
export function knot(st = {}) {
  const t = st.t ?? 0, Y = YD.yard("KNOT", t, { gust: 0, ...st.yard }), g0 = { pose: "rope", ...st.gma }, base = fn(g0.st), g = gmaIn("KNOT", { ...g0, st: (q) => ({ ...(g0.pose === "rope" ? { view: "front" } : {}), ...base(q) }) }, t);
  const wg = st.wing ? coat({ x: 1080 - st.wing + 552, y: 900, k: 640, t, bumpL: { breath: babyBreath(t) } }).front : "";
  return cam(st, Y.back + Y.mid + wg + g.back + g.front + (st.between ? st.between(g) : "") + g.hands + (st.extra ? st.extra(Y, g) : "") + Y.front + Y.light);
}

// ---------------------------------------------------------------- CLAW (9b)
export function claw(st = {}) {      // pull 0..1 (claw), brk 0..1 (plaster, coping)
  const t = st.t ?? 0, Y = YD.yard("CLAW", t, { gust: 0, ...st.yard, claw: st.brk ?? 0 }), g = Y.at("grip"), c = clawEdge({ x: g.x, y: g.y, t, pull: st.pull ?? 0, k: 880, ...st.claw });
  return cam(st, Y.back + (st.behind ?? "") + c.back + c.front + Y.front + (st.over ?? "") + Y.light);
}
// ---------------------------------------------------------------- CATCH (10d): Luz on her knees with the blanket
export function kneel(st = {}) {      // luz { st, head } functions; cloth(L) -> svg between front and hands; shadow 0..1 = her shadow falls over the yard
  const t = st.t ?? 0, Y = YD.yard("CATCH", t, { gust: 0, ...st.yard }), L = luzIn("CATCH", { pose: "kneel", ...st.luz }, t), k = V.CATCH.heads.luz.k;
  return cam(st, Y.back + YD.castShadow({ x: L.at.lap[0], y: L.at.lap[1] + 0.95 * k, rx: 0.95 * k, ry: 0.13 * k, len: 0.7 * k }, "CATCH") + (st.under ?? "") + L.back + L.front + (st.cloth ? st.cloth(L) : "") + L.hands + (st.over ? st.over(L) : "") + Y.front + Y.light);
}
// the blanket between her two hands: u 0 = the full round bundle on her arms .. 1 = hangs open from both fists, its dark inside to us: nothing
function emptyCloth(L, k, u, t, sink = 0) {
  const A = L.at.arms, [a, b] = [L.at.handL, L.at.handR], v = eio(u), w = 0.98 * k, G = [[-0.44, -0.02], [-0.4, -0.2], [-0.24, -0.32], [-0.02, -0.35], [0.2, -0.31], [0.4, -0.16], [0.46, 0.04], [0.42, 0.22], [0.24, 0.35], [0, 0.38], [-0.24, 0.35], [-0.4, 0.2]].map(([x, y]) => [A[0] + x * w, A[1] + y * w]);
  const X = (q) => lerp(a[0], b[0], q), top = (q) => lerp(a[1], b[1], q) + k * (0.03 + (0.2 + 0.1 * sink) * Math.sin(PI * clamp(q))), h = k * (0.84 + 0.05 * sink), wv = (i) => 0.02 * k * Math.sin(t * 2.3 + i);
  const H2 = [[X(-0.1), a[1] + h * 0.52], [X(-0.03), a[1] - 0.05 * k], [X(0.2), top(0.24)], [X(0.5), top(0.5)], [X(0.8), top(0.76)], [X(1.03), b[1] - 0.05 * k], [X(1.1), b[1] + h * 0.5], [X(1.04) + wv(1), b[1] + h * 0.93], [X(0.78) + wv(2), b[1] + h * 1.05], [X(0.5) + wv(3), a[1] + h * 0.97], [X(0.2) + wv(4), a[1] + h * 1.06], [X(-0.05) + wv(5), a[1] + h * 0.92]];
  const P = G.map((q, i) => [lerp(q[0], H2[i][0], v), lerp(q[1], H2[i][1], v)]), c = [lerp(A[0], X(0.5), v), lerp(A[1], a[1] + 0.55 * h, v)], inn = P.map(([x, y]) => [c[0] + (x - c[0]) * 0.86, c[1] + (y - c[1]) * 0.86]), lo = [7, 8, 9, 10, 11].map((i) => [lerp(c[0], P[i][0], 0.93), lerp(c[1], P[i][1], 0.93)]);
  const st = sample(lo, 6).filter((_, i) => i % 2).map(([x, y]) => `M${YD.r1(x - 6)} ${YD.r1(y - 6)}l12 12m0 -12l-12 12`).join(""), on = ([x, y]) => [A[0] + x * w, A[1] + y * w];
  let ins = YD.F(path(inn), mix(M.blankD, M.gownD, 0.4), 0.95 * v) + YD.F(path([[X(0.24), top(0.24) + 6], [X(0.5), top(0.5)], [X(0.76), top(0.76) + 6], [X(0.7), a[1] + h * 0.6], [X(0.5), a[1] + h * 0.74], [X(0.3), a[1] + h * 0.6]]), mix(M.blankD, E.ink, 0.42), 0.6 * v);
  for (const [q0, q1, w0] of [[0.02, 0.16, 16], [0.06, 0.4, 13], [0.94, 0.62, 13], [0.98, 0.86, 16], [0.5, 0.52, 9]]) ins += YD.taper([[X(q0), top(q0) + 10], [X(lerp(q0, q1, 0.6)), a[1] + h * 0.45], [X(q1), a[1] + h * 0.92]], w0, mix(M.blankD, E.ink, 0.3), 0.75 * v);
  ins += YD.F(path([[0.34, -0.3], [0.5, 0], [0.4, 0.4], [-0.1, 0.42], [0.2, 0.2], [0.28, -0.04]].map(on)), M.blankD, 1 - v) + YD.taper([[-0.3, -0.24], [-0.02, -0.1], [0.08, 0.14], [-0.04, 0.34]].map(on), 12, E.ink, 0.85 * clamp(1 - 2.5 * v)) + YD.taper([[0.36, -0.18], [0.16, -0.04], [0.06, 0.12]].map(on), 9, E.ink, 0.7 * clamp(1 - 2.5 * v));
  return YD.form(P, M.blank, ins + `<path d="${st}" stroke="${E.stitch}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="${(0.2 + 0.7 * v).toFixed(2)}"/>`, 8);
}
// ---------------------------------------------------------------- ROOF (8)
export function roof(st = {}) {
  const t = st.t ?? 0, Y = YD.yard("ROOF", t, { gust: 0, ...st.yard }), { head, ...o0 } = st.owl ?? {}, o = owlCoat({ ...V.ROOF.heads.owl, pose: "roof", edgeY: V.ROOF.edge.y, t, wind: 0.8, ...o0, bumpL: { breath: babyBreath(t), ...o0.bumpL } }, { cry: 1, ...head }), L = luzIn("ROOF", { pose: "backUp", ...st.luz }, t);
  return cam(st, Y.back + o.back + o.front + (st.mid ?? "") + L.back + L.front + L.hands + Y.front + Y.light);
}
// ---------------------------------------------------------------- FLY1 FLY2 FLY3 (10a-c)
export function fly(view, st = {}) {      // between(o) = between her back and front; after(o) = over her
  const t = st.t ?? 0, Y = YD.yard(view, t, { gust: 0, ...st.yard }), h = V[view].heads.owl, { head, dx = 0, dy = 0, ...r } = st.owl ?? {}, o = flight(view, { ...h, t, ...r, x: h.x + dx, y: h.y + dy }, head);
  return cam(st, Y.back + o.back + (st.between ? st.between(o) : "") + o.front + (st.after ? st.after(o) : "") + Y.front + Y.light);
}
// 10c: the falling bundle, wrapped as if a child were in it; s = half its length, a loose corner flies above it
function bundle(x, y, s, rot, t) {
  const c = Math.cos(rot * PI / 180), q = Math.sin(rot * PI / 180), T = (P) => P.map(([a, b]) => [x + (a * c - b * q) * s, y + (a * q + b * c) * s]), w = 0.12 * Math.sin(t * 17), w2 = 0.1 * Math.sin(t * 17 - 1.2), dk = mix(M.blankD, E.ink, 0.35), lw = Math.max(4, s * 0.045);
  const corner = YD.form(T([[0.3, 0.1], [0.42, -0.35], [0.6 + w2 * 0.5, -0.85], [0.92 + w, -1.35], [1.14 + w, -1.05], [1.02 + w2, -0.62], [0.72, -0.12], [0.44, 0.3]]), M.blankD, YD.F(path(T([[0.34, 0.1], [0.5, -0.4], [0.74 + w2, -0.95], [0.86 + w2, -0.8], [0.7, -0.3], [0.44, 0.2]])), M.blank, 0.8), lw);
  const O = [[0, -1], [0.3, -0.92], [0.5, -0.62], [0.5, -0.2], [0.45, 0.3], [0.3, 0.76], [0.06, 1], [-0.2, 0.86], [-0.42, 0.4], [-0.53, -0.1], [-0.52, -0.6], [-0.32, -0.92]];
  const ins = YD.F(path(T([[0.5, -0.9], [0.24, -0.1], [0.2, 0.4], [-0.1, 0.8], [0, 1.1], [0.7, 0.8], [0.7, -0.5]])), M.blankD, 0.95) + YD.F(path(T([[-0.06, -0.88], [0.22, -0.78], [0.34, -0.46], [0.1, -0.06], [-0.2, -0.2], [-0.38, -0.55], [-0.28, -0.82]])), dk) + YD.F(path(T([[0.02, -0.72], [0.17, -0.6], [0.19, -0.42], [0.02, -0.3], [-0.18, -0.4], [-0.2, -0.62]])), E.ink, 0.35)
    + [[[0.34, -0.42], [0.05, -0.08], [-0.34, 0.1], [-0.52, 0.12]], [[-0.36, -0.3], [0, 0.06], [0.28, 0.4], [0.36, 0.6]], [[-0.44, 0.3], [-0.1, 0.42], [0.1, 0.7]]].map((L, i) => YD.taper(T(L), lw * (1.1 - i * 0.15), E.ink, 0.85)).join("");
  return corner + YD.form(T(O), M.blank, ins, lw * 1.3);
}
// ================================================================= the shots
export function draw(shot, t, x) { return SHOT[shot](t, x); }
const SHOT = {
  // she cries out of one coat with two voices; dead still, until Luz has shouted: then the face is on her in 3 frames
  "8": (t, x) => { const q = t - x.t0, D = x.t1 - x.t0, sn = back(t, x.cues.wind - 0.02, 0.17, 0.05);
    return roof({ t, cam: { z: 1.04 + 0.03 * q / D, at: [560, 700], d: [0, lerp(-46, 34, eio(q / D * 0.86 + 0.07))] }, yard: { wind: 0.8, gust: 0.35 + 0.25 * Math.sin(q * 2.2) + 0.3 * mv(t, x.cues.wind, 0.4) },
      owl: { bumpL: { stir: lin(t, x.t0 + 0.45, 0.95) }, head: { cry: 1, yaw: lerp(-10, -26, sn), pitch: lerp(0, 16, sn), tip: 9 * sn, look: [lerp(0, -0.5, sn), lerp(0, 0.8, sn)] } },
      luz: { st: (p) => ({ sway: 0.9 + 0.7 * Math.sin(p * 5.1), leanAdd: 3 * mv(p, x.t0 + 0.1, 0.3) - 5 * back(p, x.cues.wind + 0.12, 0.3) }), head: (p) => ({ expr: "shout", talk: x.talk("L07", p), yaw: 165 - 7 * mv(p, x.t0, 0.5) + drift(p, 2), pitch: -18 - 3 * x.talk("L07", p) }) } }); },
  // the cord comes off, loops, and at firstKnot both fists draw it tight
  "9a": (t, x) => { const q = t - x.t0, hit = x.cues.firstKnot, tie0 = x.t0 + 0.72, h = lin(t, hit, 0.6), jolt = Math.exp(-Math.max(0, t - hit) * 7) * (t >= hit ? 1 : 0), wind = mv(t, hit - 0.42, 0.3) * (1 - mv(t, hit, 0.1));
    const u = keys(t, [[tie0 + 0.12, 0], [tie0 + 0.85, 0.46], [hit - 0.3, 0.52], [hit + 0.02, 0.97, "lin"], [hit + 0.12, 1]]), pull = t < tie0;
    const pose = pull ? "pull" : "tie", talk = x.talk("L08", t), up = 1 - 0.9 * jolt;
    return knot({ t, shake: knock(t, hit, 6, 0.3), cam: { z: keys(t, [[x.t0, 1.0], [hit - 0.1, 1.05], [hit + 0.08, 1.1], [x.t1, 1.125]]), at: [540, 1180] }, yard: { gust: 0.18 + 0.5 * mv(t, hit, 0.2) * (1 - 0.6 * mv(t, hit + 0.3, 0.6)) },
      gma: { pose, st: () => ({ u: pull ? lin(t, x.t0 + 0.02, 0.56) : u, enter: lin(t, tie0, 0.22), lean: keys(t, [[x.t0, 2], [x.t0 + 0.3, -3.5], [x.t0 + 0.65, -1], [hit - 0.3, 3], [hit + 0.05, -5], [hit + 0.4, -2.5]]), twist: pull ? 0.15 + 0.35 * mv(t, x.t0, 0.5) : lerp(0.5, 0, mv(t, tie0, 0.3)), shake: Math.max(jolt, 0.25 * mv(t, hit + 0.1, 0.3)), swing: Math.sin((q - 0.2) * 7) * 0.8 * Math.exp(-q * 1.2) + 1.0 * jolt - 0.5 * wind }),
        head: (p) => ({ expr: { from: "grim", to: "strain", u: Math.max(wind, 0.75 * mv(p, hit - 0.1, 0.1) * (1 - 0.7 * mv(p, hit + 0.35, 0.4))) }, talk, yaw: 20 + drift(p, 2), pitch: keys(p, [[x.t0, -9], [hit - 0.25, -8], [hit + 0.05, -2], [hit + 0.4, -10]]), roll: drift(p, 1.2, 2), look: [0.45, -0.95 * up], blink: p > hit - 0.5 && p < hit + 0.4 ? 0 : undefined ?? blinkAt(p, 8) }) } }); },
  // nothing pulls, and the claw goes: three grooves, a slab breaks
  "9b": (t, x) => { const at = x.t0 + 0.15, off = at + 0.36, hold = lin(t, at + 0.12, 0.24), p = keys(t, [[at, 0], [at + 0.12, 0.42], [off, 0.54, "lin"], [off + 0.2, 1, "lin"]]) + (hold > 0 && t < off ? 0.012 * Math.sin(t * 95) : 0), g = V.CLAW.edge.y;
    return claw({ t, pull: p, brk: keys(t, [[at, 0], [at + 0.12, 0.34], [off, 0.46, "lin"], [off + 0.34, 1, "lin"]]), shake: add2(knock(t, at + 0.03, 9, 0.3), knock(t, off + 0.05, 9, 0.3)), cam: { z: 1.03 + 0.04 * back(t, at, 0.3, 0.2) + 0.03 * mv(t, off, 0.5), at: [560, 1100], d: [0, 14 * mv(t, at, 0.2)] }, yard: { gust: 0.25 + 0.6 * mv(t, at, 0.15) * (1 - mv(t, at + 0.4, 0.5)) },
      over: strayFeathers(t, { at: at + 0.03, n: 5, from: [520, g - 330], power: 1500, size: 150, seed: 41, wind: 0.5, fall: 420 }) + strayFeathers(t, { at: off + 0.06, n: 8, from: [600, g - 60], power: 2100, size: 180, seed: 23, wind: 0.4, fall: 520 }) }); },
  // "Four": one slow heavy beat over the moon, then the rope that isn't there
  "10a": (t, x) => { const j = x.cues.knots[0][0] + 0.12, h = lin(t, j, 0.4), hit = t >= j ? Math.exp(-(t - j) * 3.2) : 0, D = x.t1 - x.t0, q = t - x.t0;
    return fly("FLY1", { t, shake: knock(t, j, 7, 0.3), cam: { z: 1.02 + 0.09 * eio(q / D), at: [540, 800] }, yard: { gust: 0.2 + 0.4 * hit },
      owl: { drop: 170, ...flap(q + 0.25, 0.55), dx: lerp(46, -34, q / D), dy: lerp(-26, 10, eio(q / D)), jerk: h, lean: lerp(0.25, -0.2, q / D), wind: 0.9, head: { smile: 0.8 * (1 - mv(t, j, 0.1)), cry: 0.85 * mv(t, j, 0.09) * (1 - 0.75 * mv(t, j + 0.42, 0.3)), look: [0, 0.9 * mv(t, j + 0.05, 0.1)], pitch: 14 * mv(t, j + 0.3, 0.14) } } }); },
  // "seven": low, straight at us, through the line
  "10b": (t, x) => { const j = x.cues.knots[1][0] + 0.12, D = x.t1 - x.t0, q = t - x.t0, tr = j + 0.06, hit = t >= j ? Math.exp(-(t - j) * 3) : 0, g = (q / D) ** 1.5, throwH = keys(t, [[j + 0.04, -4], [j + 0.17, 34], [j + 0.36, 24], [x.t1, 27]]);   // furious, the tall black mouth from the first frame; the rope throws her head aside
    return fly("FLY2", { t, shake: add2(knock(t, j, 8, 0.3), knock(t, tr + 0.12, 10, 0.35)), cam: { z: 1.02 + 0.05 * g, at: [560, 900] }, yard: { gust: 0.3 + 0.7 * mv(t, j, 0.2), sheetTear: lin(t, tr, 0.5) },
      owl: { ...flap(q + 0.1, 1.05), k: V.FLY2.heads.owl.k * lerp(0.74, 1.16, g), dy: lerp(-120, 20, g), jerk: lin(t, j, 0.4), sheet: lin(t, tr + 0.14, 0.17), wind: 1, head: { smile: 0, bristle: 0.35 + 0.65 * mv(t, j, 0.08), cry: lerp(0.62, 1, mv(t, j, 0.09)) - 0.12 * mv(t, j + 0.5, 0.3), roll: throwH, yaw: -throwH * 0.75, pitch: lerp(6, -10, mv(t, j + 0.04, 0.1)), look: [0.5 * mv(t, j + 0.05, 0.08), 0.5] } } }); },
  // "eleven": the wings tear open, a white bundle falls to us, Luz throws herself under it
  "10c": (t, x) => { const j = x.cues.knots[2][0] + 0.12, b0 = x.cues.bundle - 0.1, q = t - x.t0, hit = t >= j ? Math.exp(-(t - j) * 2.6) : 0, u = clamp((t - b0) / (x.t1 - b0)), f = u ** 1.7, run0 = b0 - 0.1, k0 = V.FLY3.heads.luz.k;
    const bun = (o) => { if (t < b0) return ""; const p = o.at.spill, X = lerp(p[0] + 40, 640, u), Yy = lerp(p[1], 1235, f); return bundle(X, Yy, lerp(66, 168, f), -64 + 96 * eio(u) + 12 * Math.sin(u * 11), t); }, LX = (p) => keys(p, [[run0, 420], [x.t1 - 0.4, 240], [x.t1, 210]]), LY = (p) => keys(p, [[run0, 560], [run0 + 0.35, 200], [x.t1 - 0.4, 60], [x.t1, -10]]);
    return fly("FLY3", { t, shake: add2(knock(t, j, 8, 0.3), knock(t, b0 - 0.1, 7, 0.3)), cam: { z: 1.0 + 0.05 * q / (x.t1 - x.t0), at: [540, 700] }, yard: { gust: 0.35 + 0.5 * hit },
      owl: { ...flap(q, t < j ? 2.2 : 2.2), k: V.FLY3.heads.owl.k * 1.1, dy: lerp(-20, 0, mv(t, x.t0, 0.3)), jerk: lin(t, j, 0.4), spill: lin(t, b0 - 0.14, 0.27), wind: 1, head: { cry: keys(t, [[x.t0, 0.35], [j, 0.4], [j + 0.08, 1], [b0 + 0.3, 0.9], [x.t1, 0.55]]), look: [-0.2, 0.9] } },
      between: (o) => (u < 0.14 ? bun(o) : ""), after: (o) => { const c = u >= 0.14 ? bun(o) : ""; if (t < run0) return c; const L = luzIn("FLY3", { pose: "runCatch", st: (p) => ({ x: V.FLY3.heads.luz.x + LX(p), y: V.FLY3.heads.luz.y + LY(p), k: k0 * 1.12, phase: (p - run0) * 3.4, u: mv(p, x.t1 - 0.42, 0.36) }), head: () => ({ expr: "shout" }) }, t); return L.back + L.front + L.hands + c; } }); },
  // she has it. She has nothing
  "10d": (t, x) => { const a = x.t0, k = V.CATCH.heads.luz.k, open = (p) => mv(p, a + 0.92, 0.5), sad = (p) => mv(p, a + 1.38, 0.22), sink = (p) => mv(p, a + 1.45, 0.75), sh = lin(t, a + 1.8, 0.4), C = V.CATCH.heads.luz;
    const st = (p) => { const s = 1 - (1 - lin(p, a, 0.35)) ** 2.2, o = open(p), sk = sink(p), X = C.x + lerp(680, 0, s), L = [X + lerp(0.18, -0.58, o) * k, C.y + lerp(1.62, 1.18 + 0.1 * sk, o) * k], R = [X + lerp(-0.16, 0.58, o) * k, C.y + lerp(1.36, 1.16 + 0.12 * sk, o) * k];
      return { x: X, slide: s, arms: { from: "bundle", to: "blanket", u: o }, ...(o > 0 ? { armL: { px: L, aim: lerp(4, 34, o), el: [lerp(-0.72, -0.86, o), lerp(1.58, 1.66, o)] }, armR: { px: R, aim: lerp(184, 146, o), el: [lerp(0.72, 0.86, o), lerp(1.55, 1.66, o)] } } : {}), leanAdd: -2 * mv(p, a + 0.5, 0.25) + 2 * sk + 2 * open(p), breath: 1 + 0.8 * mv(p, a + 0.35, 0.2) * (1 - o), drop: 0.05 * sk }; };
    return kneel({ t, shake: knock(t, a + 0.27, 5, 0.25), cam: { z: 1.0 + 0.06 * eio((t - a) / 2.2), at: [540, 860] }, yard: { gust: 0.3 * (1 - mv(t, a + 0.3, 0.5)) + 0.7 * mv(t, a + 1.75, 0.45) },
      luz: { st, head: (p) => ({ expr: sad(p) > 0 ? { from: "hope", to: "empty", u: sad(p) } : { from: "brave", to: "hope", u: mv(p, a + 0.3, 0.25) }, pitch: keys(p, [[a, 4], [a + 0.35, 14], [a + 1.4, 16], [a + 1.85, 9], [a + 2.2, 2]]), yaw: keys(p, [[a, -14], [a + 0.4, 3], [a + 1.4, -2]]) + drift(p, 1.5), roll: keys(p, [[a + 0.4, 0], [a + 0.75, 5], [a + 1.35, 3], [a + 1.7, -3]]), look: keys(p, [[a, [0, 0.8]], [a + 1.72, [0, 0.8]], [a + 1.84, [0.1, -0.7]]]), blink: Math.max(p > a + 1.2 ? 0 : 0, Math.exp(-(((p - a - 0.72) / 0.05) ** 2)), Math.exp(-(((p - a - 1.66) / 0.045) ** 2))) }) },
      under: dustRing(560, 1690, lin(t, a + 0.12, 0.8), 520, 0.8),
      cloth: (L) => emptyCloth(L, k, open(t), t, sink(t)),
      over: () => (sh > 0 ? herShadow(sh) : "") }); },
  // twelve: she comes down like a coat that falls. Nobody breathes
  "11": (t, x) => { const a = x.t0, land = a + 7 * fr, C = x.cues, F0 = x.LINE.L10.voEnd, turn = back(t, F0 - 0.06, 0.16, 0.06);
    return front({ t, cam: { z: lerp(1.0, 1.035, eio((t - a) / (x.t1 - a))), at: [570, 1250] }, yard: { gust: 0.9 * mv(t, a, 0.15) * (1 - mv(t, land + 0.15, 0.9)) + 0.05 },
      owl: { ...STAND.owl, fall: lin(t, a, 7 * fr), settle: lin(t, land, 10 * fr), bumpL: { stir: lin(t, C.stare + 0.05, 0.95) }, bumpR: { stir: lin(t, C.stare + 0.4, 0.85) }, head: headF11(t, x, turn) },
      mid: () => dustRing(570, 1540, lin(t, land - 0.02, 0.9), 560, 0.85),
      gma: { ...STAND.gma, st: () => ({ pull: keys(t, [[a, 0.5], [land, 1], [land + 0.5, 0.75], [C.stare, 0.6]]), shake: 0.5 * Math.exp(-Math.max(0, t - land) * 1.6) + 0.12, swing: -0.8 * Math.exp(-Math.max(0, t - land) * 2) * Math.cos((t - land) * 9) }), head: (p) => ({ expr: "strain", talk: x.talk("L10", p), pitch: -12 - 3 * x.talk("L10", p) }) },
      luz: { ...STAND.luz, st: (p) => ({ leanAdd: 6 * back(p, land + 0.02, 0.35, 0.1) * (1 - mv(p, land + 0.6, 0.8)), sway: 1.2 * Math.exp(-Math.max(0, p - land) * 1.5) }), head: (p) => ({ yaw: 180 - 14 * mv(p, F0 - 1.0, 0.2) * (1 - mv(p, F0 + 0.02, 0.2)) + drift(p, 2), pitch: -9 }), blanket: { dir: 0.25 + 0.9 * Math.exp(-Math.max(0, t - land) * 2.2) } },
      over: () => strayFeathers(t, { at: land - 0.05, n: 5, box: [1000, -120, 1070, 420], size: 110, fall: 190, seed: 31, wind: 0.04 }) }); },
  // the choice: his (screen left), yours (screen right)
  "12a": (t, x) => { const C = x.cues, sn = back(t, x.word("L11", 4) - 0.14, 0.15, 0.06), swell = (at) => 0.2 * back(t, at - 0.02, 0.3, 0.25) * (1 - 0.55 * mv(t, at + 0.45, 0.5)), sm = mv(t, C.yours - 0.06, 0.22), step = mv(t, C.his + 0.35, 0.55), talk = x.talk("L11", t);
    return front({ t, cam: { z: lerp(1.035, 1.075, eio((t - x.t0) / (x.t1 - x.t0))), at: [570, 1250] }, yard: { gust: 0.05 },
      owl: { ...STAND.owl, bumpL: { size: 1 + swell(C.his), stir: lin(t, C.his - 0.05, 0.9) }, bumpR: { size: 1 + swell(C.yours), stir: lin(t, C.yours - 0.05, 0.9) }, head: { ...HEAD_AT.gma, smile: lerp(0.12, 1, sm), talk: 0.7 * talk, yaw: lerp(HEAD_AT.gma.yaw, 0, sn), pitch: lerp(HEAD_AT.gma.pitch, 15, sn), look: [lerp(HEAD_AT.gma.look[0], 0, sn), 0.9], tip: lerp(HEAD_AT.gma.tip, 0, sn) + 10 * back(t, C.yours - 0.02, 0.15, 0.1) } },
      gma: { ...STAND.gma, st: () => ({ pull: 0.6 + 0.2 * mv(t, C.yours, 0.2), shake: 0.12 + 0.2 * mv(t, C.yours, 0.2) }), head: (p) => ({ expr: { from: "strain", to: "afraid", u: mv(p, C.yours, 0.3) }, pitch: -12, yaw: 78 }) },
      luz: { ...STAND.luz, st: (p) => ({ step: mv(p, C.his + 0.35, 0.55) }), head: (p) => ({ yaw: keys(p, [[x.t0, 180], [C.his - 0.05, 180], [C.his + 0.22, 205], [C.yours - 0.03, 200], [C.yours + 0.2, 153]]) + drift(p, 1.5), pitch: -7 }), blanket: { dir: 0.25 + 0.5 * step * (1 - step) * 4 } } }); },
  // the cord hums toward her; Grandma is afraid for the first time
  "12b": (t, x) => { const both = x.word("L12", 8), tug = back(t, both - 1.05, 0.22, 0.2), slip = mv(t, both, 0.13), hum = 0.55 + 0.35 * mv(t, both - 1.05, 0.1), q = t - x.t0;
    return knot({ t, shake: knock(t, both, 5, 0.25), cam: { z: 1.02 + 0.06 * eio(q / (x.t1 - x.t0)), at: [600, 1000] }, yard: { gust: 0.25 + 0.2 * tug }, wing: 250,
      gma: { st: () => ({ x: V.KNOT.heads.gma.x - 90 + 74 * tug + 26 * slip, to: [1240, 1130 + 5 * Math.sin(t * 60)], shake: hum + 0.35 * Math.exp(-Math.max(0, t - both) * 6) * (t > both ? 1 : 0), slip, lean: -5 + 4.5 * tug + 4 * slip + drift(t, 0.6, 1, 0.5), twist: 0.3 + 0.3 * tug, swing: -0.8 * Math.exp(-Math.max(0, t - both + 1.05) * 3) * tug }),
        head: (p) => ({ expr: "afraid", talk: x.talk("L12", p), yaw: keys(p, [[x.t0, 40], [x.t0 + 1.0, 36], [x.t0 + 1.25, 8], [both - 0.9, 6], [both - 0.7, 34], [both, 30], [both + 0.16, 14]]) + drift(p, 1.5), pitch: keys(p, [[x.t0, -5], [both, -3], [both + 0.16, 13]]), roll: drift(p, 1.5, 3), look: keys(p, [[x.t0, [0.9, -0.3]], [x.t0 + 0.95, [0.9, -0.3]], [x.t0 + 1.07, [0, 0.1]], [both - 1.05, [0, 0.1]], [both - 0.95, [0.9, -0.2]], [both, [0.9, -0.2]], [both + 0.08, [0.1, 1]]]), blink: p > both - 1.1 ? 0 : blinkAt(p, 8) }) } }); },
  // which wing? Both alike. One of them breathes
  "12c": (t, x) => front({ t, cam: { z: 1.45 + 0.03 * (t - x.t0) / 1.3, at: [637, 870] }, yard: { gust: 0 }, owl: { ...STAND.owl, bumpL: { size: 1.06 }, bumpR: { size: 1.06 }, head: { yaw: 0, pitch: 15, look: [0, 0.9], smile: 1, tip: 10 } }, gma: null, luz: { ...STAND.luz, st: () => ({ step: 1 }), head: (p) => ({ pitch: -4, yaw: 180 + keys(p, [[x.t0 + 0.2, -16], [x.t0 + 0.55, 16], [x.t0 + 0.95, 16], [x.t0 + 1.2, -10]]) }) } }),
};
// 11's last head = 12a's first
const HEAD_AT = { gma: { yaw: -30, pitch: 13, look: [-0.75, 0.75], tip: 0, smile: 0.12 } };
const headF11 = (t, x, u) => ({ yaw: -30 * u, pitch: lerp(4, 13, u), look: [-0.75 * u, lerp(0.35, 0.75, u)], smile: lerp(0, 0.12, u) });
// her shadow slides over the yard from above: the next picture is her
function herShadow(u) { const y = lerp(-900, 60, eio(u)), w = lerp(1.25, 1, u), P = [[540, 1010], [470, 900], [300, 760], [120, 730], [-140, 900], [-220, 560], [-160, 100], [540, -300], [1240, 100], [1300, 560], [1220, 900], [960, 730], [780, 760], [610, 900]].map(([a, b]) => [540 + (a - 540) * w, b + y]); return `<path d="${path(P)}" fill="${mix(M.night, E.ink, 0.35)}" opacity="${(0.5 * u).toFixed(2)}" style="mix-blend-mode:multiply"/>`; }

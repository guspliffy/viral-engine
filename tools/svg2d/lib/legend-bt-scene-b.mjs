// After you (Betobeto-san): THE SCENES, part B: shots 12a, 12b, 17-27, the house (SB, 23 Dec 2026). Sets = legend-bt-house / room, people = base/people/betobeto, ice = CAST/bt-thing, bt-mice, times = the kit x of CLIP/board.mjs.
// ============================== USAGE ==============================
//   import * as B from "./legend-bt-scene-b.mjs";      B.draw(shot, t, x) -> the frame body (the board has done resetIds + BT.mood and adds grade, vignette, grain)
//   B.belt(st) -> the whole frame of the belt insert (12b, 25b; SC: 34a RING, 35a FIST).   st = { t,
//       walk 0 (steps), breath 0..1 (hem lifts), frozen 0..1 (ice on the hem), sway px, wind .1,
//       bell: { swing deg, ring 0..1, ice 0..1, crack 0..1, halves 0..1, wet 0..1, dx, dy } (place and size from BP; the cord follows the hem by itself),
//       hand: null | { mode: "lump" | "fist" | "open", u, shake, give, ... } (options of MI.bellHand; the bell goes along with it), jerk 0..1 (hand and bell are torn to and fro), dx, dy (the hand alone) },
//       snow: view name | null (falling snow over it, ST.fall of that view) + shot, over: svg on top, cam: { z, at, d, rot } }
//   FRAMINGS, each (st) -> the whole frame body, st = plain numbers with good defaults (t always; cam { z, at, d, rot } everywhere; fields = the comment above each function):
//     win(12a) front(17) grab(18) brk(19a, 19b) manf(20) hookl(21) hands(22) open(23, 25a) snowf(24) shout(26) through(27)
//   time tools: eio mv keys kick bump
// Pure functions of their numbers: no state, no random, no clock.
// ===================================================================
import * as BT from "./legend-bt-look.mjs";
import * as BP from "./legend-bt-plan.mjs";
import * as SM from "./legend-bt-storm.mjs";
import * as PR from "./legend-bt-props.mjs";
import * as HS from "./legend-bt-house.mjs";
import * as RM from "./legend-bt-room.mjs";
import * as FP from "./legend-bt-prints.mjs";
import * as TH from "./folklore/cast/bt-thing.mjs";
import * as MI from "./folklore/cast/bt-mice.mjs";
import { coat, growth } from "./folklore/cast/bt-mice-parts.mjs";
import * as I from "./folklore/cast/bt-ice.mjs";
import { person3 } from "./folklore/base/people/betobeto.mjs";
const { M, E, lerp, clamp } = BT, V = BP.VIEWS, PI = Math.PI;

// ---------------------------------------------------------------- time tools (seconds)
export const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const mv = (t, at, dur) => eio((t - at) / dur);
export const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, va] = K[i - 1], [b, vb, e] = K[i], u0 = (t - a) / (b - a), u = e === "lin" ? u0 : e === "in" ? u0 * u0 : e === "out" ? 1 - (1 - u0) ** 2 : eio(u0); return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], u)) : lerp(va, vb, u); } return K.at(-1)[1]; };
export const kick = (t, at, a, dur = 0.3, hz = 13) => (t < at || t > at + dur ? 0 : a * (1 - (t - at) / dur) ** 2 * Math.cos((t - at) * 2 * PI * hz));   // a hit that shakes out
export const bump = (s, at, dur) => { const u = (s - at) / dur; return u <= 0 || u >= 1 ? 0 : Math.sin(PI * u) ** 1.3; };
const camera = (c, svg) => (c ? `<g transform="${BP.cam(c.z ?? 1, c.at ?? [540, 960], c.d ?? [0, 0], c.rot ?? 0)}">${svg}</g>` : svg);

// ================================================================= BELT (12b, 25b, 34a, 35a)
export function belt(st = {}) {
  const t = st.t ?? 0, b = V.BELLB.bell, B = PR.insertBelt({ t, walk: st.walk ?? 0, breath: st.breath ?? 0, frozen: st.frozen ?? 0, sway: st.sway ?? 0, wind: st.wind ?? 0.1 }), q = st.bell ?? {};
  const j = st.hand?.jerk ?? 0, js = [Math.sin(t * 25) * 26 * j, Math.sin(t * 25 + 1) * 12 * j], h = st.hand ? MI.bellHand(st.hand.mode, { ...b, t, ...st.hand, x: b.x + js[0] + (st.hand.dx ?? 0), y: b.y + js[1] + (st.hand.dy ?? 0) }) : null, mvd = (h?.move ?? [0, 0]).map((q2, i) => q2 + js[i]), { dx = 0, dy = 0, ...bo } = q;
  const bell = PR.bell({ x: b.x + mvd[0] + dx, y: b.y + mvd[1] + dy, r: b.r, t, from: B.at.cord, ...bo });
  const mid = h ? h.under + bell.under + h.over + bell.over : bell.svg;
  const snow = st.snow ? SM.fall(t, st.snow, "front", { shot: st.shot, skip: [] }) : "";
  return camera(st.cam, B.back + mid + B.front + snow + (st.over ?? ""));
}

const sub = (o, k) => ({ ...(o ?? {}), ...k });
const all = (f) => f.back + f.front + f.claws;
// outside at the house: set, who stands inside the door, snow behind, everybody, snow in front, light
const outside = (view, st, set, mid, inside = "") => { const S = HS.house(view, st.t, set), w = { shot: st.shot }; return camera(st.cam, S.back + inside + S.mid + SM.fall(st.t, view, "back", w) + (typeof mid === "function" ? mid(S) : mid) + S.front + SM.fall(st.t, view, "front", w) + (st.over ?? "") + S.light); };
// what may stand in front of the lens: a white burst that thins out, a 0..1
const whiteout = (a) => (a > 0.004 ? `<rect x="-100" y="-100" width="1280" height="2120" fill="${M.snowL}" opacity="${a.toFixed(3)}"/>` : "");

// ================================================================= WIN (12a)   taro { T, expr, headYaw, .. , at = seconds of his move }, horse { x, y (hop px), rot }, wiped, light { x, y, k, a }, thump
export function win(st) {
  const h = st.horse ?? {}, hx = h.x ?? 392, s0 = V.WINDOW.window.y1 + 12, hy = s0 - (h.y ?? 0), H = PR.horse({ x: hx, y: hy, h: 178, rot: h.rot ?? 0, flip: h.flip ?? 1 });
  const l = st.light ?? { x: 720, y: 830, k: 40 }, far = TH.thing("far", { t: st.t, side: -1, a: 1, ...l });
  const R = RM.room("WINDOW", st.t, { wiped: st.wiped ?? 0, thump: st.thump ?? 0, out: all(far), fire: st.fire ?? 0.7 });
  const m = person3("taro", "tiptoe", st.taro.at, "WINDOW", { indoors: true, grips: { R: [700, 850], L: H.at.back }, ...st.taro });
  const g = V.WINDOW.glass, fz = 1 - (st.wiped ?? 0), blob = (q, a) => `<ellipse cx="${clamp(l.x, g.x0 + q, g.x1 - q)}" cy="${clamp(l.y, g.y0 + q, g.y1 - q)}" rx="${q}" ry="${q * 0.94}" fill="${M.lit}" opacity="${(a * fz).toFixed(3)}"/>`, soft = fz > 0.02 ? blob(l.k * 0.95, 0.16) + blob(l.k * 0.55, 0.3) + blob(l.k * 0.24, 0.6) : "";   // through the frost only a soft warm spot
  return camera(st.cam, R.back + R.mid + soft + H.svg + m.svg + R.front + R.light);
}
// ================================================================= FRONT (17)   swing (lantern deg), hits, shadow { mode "wait" | "run", up 0..1 (arms), hop px, x, at }, mio { move, at, ...person3 }, ice 0..1 on her back
export function front(st) {
  const q = st.shadow; let sh = "";
  if (q) { const o = { x: q.x ?? 812, y: undefined, k: 142, ground: 1452 - (q.hop ?? 0), H: 1400, expr: "joy", indoors: true, blink: 0 };
    sh = q.mode === "run" ? person3("taro", "run", q.at, "FRONTH", { ...o, yaw: -84, step: 0.2, lean: 6 }).svg
      : person3("taro", "search", 0, "FRONTH", { ...o, yaw: q.yaw ?? 0, T: { wait: 99 }, reachU: q.up ?? 0, grips: { L: [o.x + 96, 900 - (q.hop ?? 0)], R: [o.x - 96, 892 - (q.hop ?? 0)] } }).svg; }
  sh = sh.replace(/#[0-9a-f]{6}\b/gi, M.woodD);   // one dark shape behind the paper
  const T = TH.thing("walkAway", { view: "FRONTH", t: st.t, lit: 0.7, hits: st.hits ?? [], ...(st.thing ?? {}) }), ln = PR.lantern({ x: 0, y: 0, r: 44, t: st.t, hook: T.at.lamp, swing: st.swing ?? 0 }), { move = "stand", at = 0, ...mo } = st.mio ?? {};
  const m = person3("mio", move, at, "FRONTH", { rim: { side: 1, col: E.rim, a: 0.8 }, ...mo }), K = m.at.back, k = mo.k ?? V.FRONTH.heads.mio.k;
  const ice = st.ice ? growth(K, st.ice, { k, seed: 5, size: 0.12, op: 0.62, from: [(K[0][0] + K[1][0]) / 2, (K[0][1] + K[1][1]) / 2], to: [(K[2][0] + K[3][0]) / 2, (K[2][1] + K[3][1]) / 2] }) : "";
  return outside("FRONTH", st, { shadow: sh, doorShadow: sh, lamp: { ...ln.light, a: 1 } }, T.back + T.front + ln.back + ln.front + T.claws + m.svg + ice);
}
// ================================================================= GRAB (18)   drain 0..1, iceL / iceR 0..1 (along each arm, from the mitten), mio { at, T, expr, talk, .. }, thing {}, bell 0..1 (ice on it)
export function grab(st) {
  const T = TH.thing("cape", { t: st.t, drain: st.drain ?? 0, grips: [[560, 1130], [540, 1230]], ...(st.thing ?? {}) }), { at = 1, ...mo } = st.mio ?? {};
  const m = person3("mio", "throwGrab", at, "GRAB", { grips: { L: [560, 1130], R: [540, 1230] }, ...mo }), k = V.GRAB.heads.mio.k;
  const arm = (S, u) => { if (!(u > 0.003)) return ""; const [, el, wr, g] = m.at.arms[S], tip = [g[0] + (g[0] - wr[0]) * 0.55, g[1] + (g[1] - wr[1]) * 0.55]; return growth(null, u, { k, along: S === "L" ? [tip, g, wr, [(wr[0] * 2 + el[0]) / 3, (wr[1] * 2 + el[1]) / 3]] : [tip, g, wr, [wr[0] * 0.72 + el[0] * 0.28, wr[1] * 0.72 + el[1] * 0.28], [wr[0] * 0.42 + el[0] * 0.58, wr[1] * 0.42 + el[1] * 0.58 + 0.06 * k]], w: (s) => k * (0.13 + 0.05 * Math.min(1, s * 2) - 0.03 * s), seed: S === "L" ? 7 : 12 }); };
  const f = m.at.shoulders, sho = growth([[f.R[0] - 0.2 * k, f.R[1] - 0.12 * k], [f.R[0] + 0.12 * k, f.R[1] - 0.18 * k], [f.R[0] + 0.16 * k, f.R[1] + 0.25 * k], [f.R[0] - 0.22 * k, f.R[1] + 0.3 * k]], st.iceS ?? 0.25, { k, seed: 4, from: [f.R[0] - 0.2 * k, f.R[1]], to: [f.R[0] + 0.2 * k, f.R[1]] });
  return outside("GRAB", st, {}, T.back + m.svg + (st.shoulderIce === false ? "" : sho) + arm("L", st.iceL ?? 0) + arm("R", st.iceR ?? 0) + T.front + T.claws);
}
// ================================================================= BRK (19a, 19b)   thing { u, crack, fall } | null, heap 0..1 | null, man { at, T, expr, .. } | null, lamp { x, y, lie, ang, roll }, lampUnder (its whirling snow covers it), white 0..1, puffs [{...PR.puff}]
export function brk(st) {
  const T = st.thing ? TH.thing("break", { t: st.t, u: 1, crack: 0, fall: 0, ...st.thing }) : null, { at = 0, ...mo } = st.man ?? {};
  const m = st.man ? person3("man", "lift", at, "BREAK", { y: 800, ground: 1620, rim: { side: 1, col: E.rim, a: 0.9 }, ...mo }) : null, L = st.lamp ? PR.lantern({ r: 62, t: st.t, ...st.lamp }) : null;
  const lp = L ? L.back + L.front : "", heap = st.heap ? TH.heap({ x: 540, y: 1600, w: 860, t: st.t, u: st.heap, lit: 0.5, lamp: L ? [L.light.x, L.light.y] : undefined }) : "", pf = (st.puffs ?? []).map((q) => PR.puff({ x: m.at.mouth[0] + (q.dx ?? 0), y: m.at.mouth[1] + (q.dy ?? 0), ...q })).join("");
  return outside("BREAK", { ...st, over: (st.over ?? "") + whiteout(st.white ?? 0) }, { lamp: L ? { x: L.light.x, y: L.light.y, a: 1 } : undefined }, heap + (T ? T.back : "") + (m ? m.svg : "") + pf + (st.lampUnder ? lp : "") + (T ? T.front + T.claws : "") + (st.lampUnder ? "" : lp));
}
// ================================================================= MANF (20)   man { at, T, expr, look, talk, tears, .. }, puffs
export function manf(st) {
  const { at = 0, ...mo } = st.man ?? {}, m = person3("man", "bow", at, "MANF", { rim: { side: 1, col: E.rim, a: 0.9 }, tears: 1, ...mo }), pf = (st.puffs ?? []).map((q) => PR.puff({ x: m.at.mouth[0] + (q.dx ?? 0), y: m.at.mouth[1] + (q.dy ?? 10), ...q })).join("");
  return outside("MANF", st, {}, m.svg + pf);
}
// ================================================================= HOOKL (21)   swing deg, man { at, x, y, k, .. }, prints n
export function hookl(st) {
  const h = V.HOOKL.hook, ln = PR.lantern({ ...V.HOOKL.lantern, t: st.t, hook: [h.x, h.y], swing: st.swing ?? 0 }), { at = 0, move = "run", ...mo } = st.man ?? {};
  const m = person3("man", move, at, "HOOKL", { yaw: 180, rim: { side: -1, col: E.rim, a: 0.8 }, ...mo });
  return outside("HOOKL", st, { lamp: { x: ln.light.x, y: ln.light.y, a: 1 }, prints: st.prints ?? "" }, m.svg + ln.back + ln.front + (st.near ?? ""));
}
// ================================================================= HANDS (22)   up px (they are that far below), turn, crumble, flake { x, y }, scarf { x, y, blow }
export function hands(st) {
  const d = st.dy ?? 0, sp = st.spread ?? 0, S0 = V.HANDS.hands, H = HS.house("HANDS", st.t, {}).at("hook"), ln = PR.lantern({ x: H.x, y: H.y + 175, r: 82, t: st.t, hook: [H.x, H.y], swing: st.swing ?? 0 }), f = st.flake;
  const fl = f ? `<g transform="translate(${f.x} ${f.y}) rotate(${f.a ?? 0})"><path d="M0 -17L6 -6L17 -8L9 2L14 13L2 9L-5 18L-7 6L-18 3L-8 -4L-10 -14Z" fill="${M.snowL}" stroke="${E.ink}" stroke-width="3" stroke-linejoin="round"/></g>` : "", s = st.scarf;
  const sc = s ? MI.scarfCloth([[s.x - 420, s.y + 210], [s.x - 270, s.y + 90 + 20 * Math.sin(st.t * 4)], [s.x - 130, s.y + 40 + 34 * Math.sin(st.t * 4 - 0.9)], [s.x, s.y + 40 * Math.sin(st.t * 4 - 1.8)]], { k: 480, fringe: true, seed: 3, frost: 0.4, swing: 14 * Math.sin(st.t * 4 - 2.4) }) : "";
  return outside("HANDS", st, { lamp: { x: ln.light.x, y: ln.light.y, a: 1 } }, ln.back + ln.front + fl + MI.frostHands({ L: [S0.L[0] - sp, S0.L[1] + d], R: [S0.R[0] + sp, S0.R[1] + d * 1.12], h: 560, turn: st.turn ?? 0, crumble: st.crumble ?? 0, t: st.t }) + sc);
}
// ================================================================= OPEN (23, 25a)   open 0..1, taro { move, at, .. }, mio { yaw, dx, dy, roll, .. }, puffs
export function open(st) {
  const { move = "search", at = 0, ...to } = st.taro ?? {}, h = V.OPEN.heads.mio, q = st.mio ?? {}, o = st.open ?? 1;
  const m = person3("taro", move, at, "OPEN", { indoors: true, ...to }), H = HS.house("OPEN", st.t, {}).at("hook"), ln = PR.lantern({ x: H.x, y: H.y + 230, r: 108, t: st.t, hook: [H.x, H.y], swing: st.swing ?? 0 });
  const g = MI.mice("shoulder", { ...h, t: st.t, warm: 0.15 + 0.65 * o, from: [700, 900], ...q, x: h.x + (q.dx ?? 0), y: h.y + (q.dy ?? 0) }), pf = (st.puffs ?? []).map((p) => PR.puff({ x: m.at.mouth[0] + (p.dx ?? 0), y: m.at.mouth[1] + (p.dy ?? 0), ...p })).join("");
  return outside("OPEN", st, { open: o, shake: st.shake ?? 0, lamp: { x: ln.light.x, y: ln.light.y, a: 1 } }, ln.back + ln.front + all(g), m.svg + pf);
}
// ================================================================= SNOWF (24)   face { expr, look, talk, yaw, pitch, roll, .. }, dx, dy: her head; her iced shoulders and jacket under the scarf
export function bust(o) {   // o = { x, y (head centre), k, yaw, t, warm, from }: jacket, frost and snow of a close front view, under scarf and head
  const { x, k } = o, y = o.y, br = 0.008 * Math.sin((o.t ?? 0) * 1.7), P = [[-0.24, 0.6], [-0.4, 0.68 - br], [-0.62, 0.78 - br], [-0.78, 0.95 - br], [-0.86, 1.3], [-0.9, 1.75], [0.9, 1.75], [0.86, 1.3], [0.78, 0.95 - br], [0.62, 0.78 - br], [0.4, 0.68 - br], [0.24, 0.6]].map(([a, b]) => [x + a * k, y + b * k]), at = [x, y + 0.6 * k];
  const cap = (s) => I.snowCap([[0.36, 0.67], [0.5, 0.715], [0.64, 0.8], [0.76, 0.93]].map(([a, b]) => [x + s * a * k, y + (b - br) * k]).sort((p, q) => p[0] - q[0]), { k, h: 0.07 * k, over: 0.03 * k, seed: 6 + s });
  return coat(P, { k, at, seed: 4 }) + growth(P, 0.9, { k: k * 0.9, seed: 9, from: [x, y + 1.7 * k], to: at, size: 0.17, op: 0.7 }) + cap(-1) + cap(1);
}
export function snowf(st) {
  const h = V.SNOWF.heads.mio, x = h.x + (st.dx ?? 0), y = h.y + (st.dy ?? 0), k = h.k, f = MI.snowFace({ x, y, k, yaw: h.yaw, t: st.t, warm: 0.45, from: [1200, 700], ...(st.face ?? {}) }), s = MI.scarf({ x, y: y + 0.62 * k, k, yaw: 2, t: st.t, frost: 0.7, snow: 0.6, wind: 0.12 });
  return outside("SNOWF", st, {}, s.back + bust({ x, y, k, t: st.t }) + f.back + s.front + f.front);
}
// ================================================================= SHOUT (26)   taro { at, T, .. }, puffs
export function shout(st) {
  const { at = 0, ...to } = st.taro ?? {}, m = person3("taro", "shout", at, "SHOUT", { indoors: true, rim: { side: 1, col: E.rim, a: 0.7 }, ...to }), H = HS.house("SHOUT", st.t, {}).at("hook"), ln = PR.lantern({ x: H.x, y: H.y + 190, r: 88, t: st.t, hook: [H.x, H.y], swing: st.swing ?? 0 });
  const pf = (st.puffs ?? []).map((p) => PR.puff({ x: m.at.mouth[0] + (p.dx ?? 0), y: m.at.mouth[1] + (p.dy ?? 0), ...p })).join("");
  return outside("SHOUT", st, { lamp: { x: ln.light.x, y: ln.light.y, a: 1 } }, ln.back + ln.front + m.svg + pf);
}
// ================================================================= THROUGH (27)   taro { move, at, x, k, ground, over (in front of her), took 0..1, .. } | null, mio { yaw, bodyYaw, burst, through, .. }
export function through(st) {
  const h = V.THROUGH.heads.mio, H = V.THROUGH.hook, r0 = 74, { move = "run", at = 0, over = false, hung = null, ...to } = st.taro ?? {}; let m = null, lant = null;
  const L = (g, r, s) => (lant = PR.lantern({ x: g[0], y: g[1] + 1.9 * r, r, t: st.t, stick: null, hook: [g[0], g[1] + 0.2 * r], swing: s }));
  if (st.taro) m = person3("taro", move, at, "THROUGH", { ...to, ...(hung ? {} : { lantern: true, held: { R: (g) => { const l = L(g, r0 * (to.k ?? 172) / 172, st.swing ?? 0); return l.back + l.front; } } }) });
  if (hung) { const a0 = [H.x, H.y], g1 = person3("taro", "run", 0, "THROUGH", { ...to, grips: undefined, T: undefined, yaw: 20, lantern: true }).at.mitts.R, w = [0, 1].map((i) => lerp(a0[i], g1[i], hung.u)); L([w[0], w[1] - 26 * Math.sin(PI * Math.min(1, hung.u * 2.6))], r0, st.swing ?? 0); }
  if (hung === null && !st.taro) L([H.x, -400], r0, st.swing ?? 0);
  const g = MI.mice("thruBack", { ...h, t: st.t, ...(st.mio ?? {}) }), lamp = lant ? { x: lant.light.x, y: lant.light.y, a: lant.light.y > 0 && lant.light.y < 1900 ? 1 : 0 } : undefined, T = (m ? m.svg : "") + (hung ? lant.back + lant.front : "");
  return outside("THROUGH", st, { lamp, prints: st.prints ?? "", carpet: st.carpet ?? 1 }, over ? all(g) + T : T + all(g));
}

// ================================================================= THE SHOTS
const push = (x, z0, z1, at, d = [0, 0]) => { const u = x.u * 0.7 + 0.3 * eio(x.u); return { z: lerp(z0, z1, u), at, d: [d[0] * u, d[1] * u] }; };
const add = (c, dx, dy) => ({ ...c, d: [(c.d?.[0] ?? 0) + dx, (c.d?.[1] ?? 0) + dy] });
const blend = (from, to, u) => (u <= 0 ? from : u >= 1 ? to : { from, to, u });
const SHOT = {
  "12a": (t, x) => {
    const a = x.t0, W = (n) => x.word("L12", n), hop = (c, d = 0.2, h = 46) => (t > c - d && t < c ? h * 4 * ((t - c + d) / d) * (1 - (t - c + d) / d) : 0), TK = [0.55, 0.8, 1.05, 2.35, 2.6].map((d) => a + d), wipe = [a + 1.72, a + 2.28], up = [a + 2.5, a + 2.87];
    const hy = TK.reduce((s, c) => s + hop(c), 0) + 40 * bump(t, up[0], 0.36) + 40 * bump(t, up[1], 0.36), ST = [0, 1, 2, 3, 4].map((i) => a + 0.35 + 0.62 * i), n = ST.reduce((s, c) => s + mv(t, c - 0.3, 0.42), 0), lift = ST.reduce((s, c) => s + bump(t, c - 0.34, 0.4), 0);
    const glad = mv(t, a + 2.42, 0.28);
    return win({ t, light: { x: 800 - 17 * n, y: 836 - 4 * n - 8 * lift, k: 28 + 10 * n }, wiped: mv(t, wipe[0], 0.5), thump: Math.max(0, ...[up[0] + 0.36, up[1] + 0.36].map((c) => bump(t, c - 0.02, 0.22))),
      horse: { y: hy, rot: -9 * Math.sin(Math.min(1, hy / 46) * PI / 2) }, taro: { at: t - a, T: { hops: up.map((c) => c - a), wipe: wipe.map((c) => c - a) }, expr: blend("wait", "joy", glad), headYaw: keys(t, [[a, 16], [a + 0.25, 58], [a + 1.15, 58], [a + 1.6, 6], [a + 2.42, 0], [a + 2.75, 80], [x.t1, 74]]) },
      cam: push(x, 1, 1.07, [640, 860], [-10, 0]) });
  },
  "12b": (t, x) => {
    const s = t - x.t0, L = x.cues.bells, sw = (q) => L.reduce((a, c, i) => a + PR.swingOut(q - c, i ? 15 : 24), 0), pre = -9 * bump(t, L[0] - 0.36, 0.42);
    return belt({ t, breath: 0.5 - 0.5 * Math.cos(s / 0.5 * 2 * PI), sway: 9 * Math.sin(s * 5), wind: 0.25, bell: { swing: pre + sw(t), ring: Math.max(...L.map((c) => PR.ringOut(t - c))) }, snow: "KNOWS", shot: "13a", cam: { z: 1.02 + 0.05 * x.u, at: [540, 900], d: [0, -6 * x.u] } });
  },
  "17": (t, x) => {
    const J = x.cues.shadowJump + 0.05, R0 = J + 0.37, s = t - R0, hop = t > J && t < J + 0.36 ? 4 * ((t - J) / 0.36) * (1 - (t - J) / 0.36) : 0, go = x.t0 + 1.9, w = t - (x.t1 - 0.42), run = mv(t, go, 0.6);
    const sh = s < 0 ? { hop: 62 * hop - 10 * bump(t, J - 0.16, 0.17), up: mv(t, J - 0.12, 0.2), yaw: 14 * Math.sin((t - x.t0) * 1.7), x: 812 + 6 * Math.sin((t - x.t0) * 1.3) } : { mode: "run", at: s, x: 806 - 90 * s - 620 * s * s };
    const mio = t < go ? { move: "stand", at: t - x.t0 + 2 } : { move: "walk", at: w, step: 0.24, still: 1 - run };
    return front({ t, hits: [x.cues.lightHangs - 0.02], swing: PR.swingOut(t - x.cues.lightHangs + 0.12, 13, 0.7), shadow: sh, ice: 0.75,
      mio: { ...mio, x: 150 + 150 * run * mv(t, go, 1.1), y: 1210 - 34 * mv(t, go, 1.1), k: 180, wind: 0.2, snow: 0.6, headYaw: keys(t, [[x.t0, 0], [J + 0.1, 0], [J + 0.4, 26]]), headPitch: 0 },
      cam: add(push(x, 1, 1.06, [640, 1010]), 0, kick(t, x.cues.lightHangs - 0.02, 7, 0.3)) });
  },
  "18": (t, x) => {
    const g = x.cues.grab, i0 = x.cues.iceOver, at = t - g + 0.25, u = clamp((t - i0) / 1.15), v = x.LINE.L18.voEnd, big = mv(t, i0 + 0.05, 0.9);
    return grab({ t, drain: 0.05 * mv(t, g, 0.3) + 0.9 * mv(t, i0 - 0.3, 1.5), iceL: u * (1.9 - 0.9 * u), iceR: (() => { const q = clamp((t - i0 - 0.12) / 1.2); return q * (1.8 - 0.8 * q); })(), iceS: 0.25 + 0.45 * mv(t, i0 + 0.8, 0.9), thing: { hits: [g] },
      mio: { at, T: { hit: 0.25, look: i0 + 0.12 - g + 0.25 }, expr: t < v ? "shout" : blend("shout", "shock", mv(t, v, 0.25)), talk: x.talk("L18", t), snow: 0.6, wind: 0.25, headPitch: -9 * mv(t, i0 + 0.1, 0.4), rim: { side: 1, col: E.rim, a: 0.7 } },
      cam: { z: 1.02 + 0.04 * x.u + 0.13 * big, at: [330, 1120], d: [kick(t, g, 14, 0.3) + 6 * big, kick(t, g, 6, 0.3)] }, over: t > g ? I.burst(clamp(t - g), { x: 580, y: 1180, r: 260, n: 16, k: 260, seed: 5, dir: 200, cone: 230 }) : "" });
  },
  "19a": (t, x) => {
    const T0 = x.cues.turn, C = x.cues.crack, F0 = x.cues.fall, u = clamp((t - T0) / 0.4), l = clamp((t - T0 - 0.12) / 0.42), cr = clamp((t - C) / 0.34), white = 0.9 * clamp((t - x.t1 + 0.16) / 0.16) ** 2;
    return brk({ t, thing: { u: eio(u), crack: cr * (2 - cr), fall: clamp((t - F0) / 1.15), hits: [T0 + 0.4] }, lamp: lampFall(l), lampUnder: eio(u) > 0.17 && eio(u) < 0.62, white,
      cam: { z: lerp(1.0, 1.07, eio(u)) + 0.05 * clamp((t - T0 - 0.4) / 2) + 0.03 * mv(t, C, 0.12), at: [500, 760], d: [kick(t, T0 + 0.38, 9, 0.35) + kick(t, C, 6, 0.25) + kick(t, F0 + 0.35, 6, 0.3), kick(t, T0 + 0.38, 12, 0.35) + kick(t, F0 + 0.35, 10, 0.3)] } });
  },
  "19b": (t, x) => {
    const s = t - x.t0, f = clamp((t - x.cues.fall) / 1.15), B = x.cues.breathMan, z = mv(t, x.t0 + 0.35, 1.3);
    return brk({ t, thing: f < 1 ? { crack: 1, fall: f } : null, heap: f < 1 ? 0 : 1, lamp: lampFall(1), white: 0.9 * (1 - clamp(s / 0.4)) ** 1.6,
      man: { at: s + 0.6, T: { hands: 0, head: B - 0.42 - x.t0 + 0.6 }, expr: blend("numb", "ashamed", mv(t, B, 0.5)), look: [0, 1 - 1.1 * mv(t, B - 0.5, 0.25)], blink: bump(t, x.t0 + 0.62, 0.16) + bump(t, B - 0.3, 0.14) },
      puffs: [{ u: clamp((t - B) / 1.15), size: 190, dir: 4, dx: 52, dy: 16, seed: 3 }, { u: clamp((t - B - 0.12) / 1.2), size: 120, dir: 14, dx: 50, dy: 30, seed: 8 }].filter((p) => p.u > 0 && p.u < 1), cam: { z: 1 + 0.62 * z, at: [560, 880], d: [0, 60 * z] } });
  },
  "20": (t, x) => {
    const a = x.t0, W = (n) => x.word("L20", n), n2 = W(2), n8 = W(8), n10 = W("long") ?? W(12), e1 = mv(t, n2 - 0.1, 0.35), e2 = mv(t, n8 - 0.1, 0.45), BR = [W(1) + 0.4, n8 - 0.35, x.LINE.L20.voEnd - 0.05];
    return manf({ t, man: { at: t - a, T: { down: 0.12, up: 0.62 }, expr: e2 > 0 ? blend("ashamed", "far", e2) : blend("forgive", "ashamed", e1), talk: x.talk("L20", t), look: keys(t, [[a, [0, 0.1]], [n2, [0, 0.2]], [n2 + 0.3, [-0.25, 0.9]], [n8 - 0.15, [-0.2, 0.85]], [n8 + 0.1, [0.75, -0.35]], [n10, [0.5, -0.4]], [n10 + 0.35, [0.95, -0.25]], [x.t1, [0.95, -0.25]]]),
      headYaw: keys(t, [[a, 0], [n2, -4], [n8 - 0.05, -7], [n8 + 0.5, 12], [n10 + 0.2, 10], [n10 + 0.75, 20], [x.t1, 19]]), headPitch: keys(t, [[a, 0], [n2 + 0.2, 11], [n8, 11], [n8 + 0.55, -7], [x.t1, -5]]), headRoll: keys(t, [[a, 0], [n2 + 0.4, -3], [n8 + 0.6, 3], [x.t1, 4]]), wind: 0.15 },
      puffs: BR.map((c, i) => ({ u: clamp((t - c) / 1.1), size: 250, dir: 14 - 5 * i, dx: 190, dy: 70, op: 0.8, seed: 4 + i })).filter((p) => p.u > 0 && p.u < 1), cam: push(x, 1, 1.07, [540, 900], [0, -8]) });
  },
  "21": (t, x) => {
    const R0 = x.t0 + 0.42, s = t - R0, q = clamp((t - x.t0) / 2.15), k = 188 / (1 + 3.1 * q ** 1.15), vp = V.HOOKL.vanish, gy = 880 + 6 * k, u = 1 - q;   // the street's own perspective: eye height 880 a little under his hat
    const wob = 26 * Math.sin(s * 3.1) * u;
    return hookl({ t, swing: 19 * Math.exp(-0.75 * (t - x.t0)) * Math.cos((t - x.t0) * 2 * PI * 0.72), man: { at: s, step: 0.29, stumble: 1, k, x: vp.x + 0.16 * k + wob, y: undefined, ground: gy, lean: 6 }, cam: push(x, 1, 1.05, [430, 880], [-8, 0]) });
  },
  "22": (t, x) => {
    const a = x.cues.hands, up = keys(t, [[a - 0.02, 760], [a + 0.5, -16, "out"], [a + 0.72, 0], [x.t1, -10]]), fu = clamp((t - a - 0.55) / 0.95), blow = mv(t, a + 0.9, 0.7);
    return hands({ t, dy: up, spread: 20, turn: mv(t, a + 0.95, 0.85), crumble: clamp((t - a - 1.2) / 0.88), flake: { x: 335 + 16 * Math.sin(fu * 7), y: 560 + 900 * fu, a: 160 * fu }, scarf: { x: lerp(-60, 430, blow), y: 1700 - 30 * blow }, swing: PR.swingOut(t - x.t0 + 0.6, 9, 0.7), cam: push(x, 1, 1.06, [540, 900]) });
  },
  "23": (t, x) => {
    const D = x.cues.doorOpen, o = clamp((t - D) / 0.46), op = o < 1 ? 1 - (1 - o) ** 2.4 : 1, S0 = D + 0.95, thr = x.word("L22", "through"), g = mv(t, S0 - 0.1, 0.3), l = mv(t, thr - 0.25, 0.6);
    return open({ t, open: op, shake: Math.abs(kick(t, D + 0.44, 8, 0.25)), swing: PR.swingOut(t - x.t0 + 1.2, 12, 0.7) + 3 * Math.sin(t * 1.1), taro: { at: t - D + 0.4, T: { wait: S0 - D + 0.4 }, expr: l > 0 ? blend("look", "lost", l) : blend("joy", "look", g), look: keys(t, [[S0 - 0.12, [0, 0]], [S0 + 0.05, [-0.9, 0.05]], [S0 + 0.65, [-0.8, 0.1]], [S0 + 0.85, [0.9, 0]], [S0 + 1.45, [0.8, 0.1]], [S0 + 1.62, [-0.45, -0.1]], [x.t1, [-0.45, -0.05]]]), headPitch: -3 * (1 - g), rim: { side: 1, col: E.rim, a: 0.7 } },
      mio: { yaw: keys(t, [[x.t0, 168], [D + 0.6, 160], [S0 + 1.6, 160], [x.t1, 150]]), dx: 26 * mv(t, S0 + 1.3, 1.1), dy: 6 * Math.sin(t * 1.5), roll: 5 * mv(t, S0 + 1.4, 0.8), sway: 0.3 * Math.sin(t * 1.1) },
      puffs: [D + 0.75, S0 + 1.85].map((c, i) => ({ u: clamp((t - c) / 1.2), size: 130, dir: 8, dx: 92, dy: 26, op: 0.85, seed: 5 + i })).filter((p) => p.u > 0 && p.u < 1), cam: push(x, 1, 1.07, [620, 960], [-12, 0]) });
  },
  "24": (t, x) => {
    const a = x.t0, W = (n) => x.word("L23", n), hear = W(0) + 0.42, it = W(1), e = x.LINE.L23.voEnd;
    const u = keys(t, [[a, 0], [hear, 0], [hear + 0.14, 0.75], [it - 0.12, 0.45], [it + 0.1, 0.1], [e - 0.16, 0.1], [e - 0.02, 1], [x.t1, 1]]);
    return snowf({ t, dy: -5 * mv(t, a, 0.4), face: { expr: { from: "plead", to: "shock", u: clamp(u, 0.001, 0.999) }, talk: x.talk("L23", t), tears: 0.4 + 0.6 * mv(t, it, 0.7), look: keys(t, [[a, [0.15, -0.1]], [hear, [0.15, -0.1]], [hear + 0.12, [0.1, 0.55]], [it - 0.15, [0.1, 0.5]], [it, [0.15, -0.15]], [e - 0.1, [0.15, -0.1]], [e, [0, 0.35]], [x.t1, [0, 0.35]]]),
      yaw: 6 + keys(t, [[a, -3], [it, -3], [it + 0.4, 4], [x.t1, 3]]), pitch: keys(t, [[a, 6], [a + 0.35, -3], [hear + 0.25, 3], [it, 2], [it + 0.35, -5], [e, -4], [e + 0.2, 3]]), roll: keys(t, [[a, -2], [it, -2], [it + 0.45, 4], [x.t1, 3]]), blink: bump(t, it - 0.3, 0.16), sway: 0.25 * Math.sin(t * 2.2) }, cam: push(x, 1, 1.07, [540, 960]) });
  },
  "25a": (t, x) => {
    const a = x.t0, go = a - 0.06, b = mv(t, go, 0.55);
    return open({ t, open: 1, swing: 3 * Math.sin(t * 1.1), taro: { move: "stumble", at: t - go + 0.1, T: { go: 0.1 }, x: 690 + 62 * b, grips: { L: [932, 1192] }, expr: "scared", look: [-0.6 + 0.12 * Math.sin(t * 9), -0.05], headYaw: keys(t, [[go, 0], [go + 0.3, 16], [x.t1, 9]]), rim: { side: 1, col: E.rim, a: 0.7 } },
      mio: { yaw: keys(t, [[a, 150], [a + 0.75, 146], [x.t1, 164]]), dx: 26 + 26 * mv(t, a, 0.6) - 40 * mv(t, a + 0.9, 0.7), dy: 6 * Math.sin(t * 1.5) + 16 * mv(t, a + 0.9, 0.7), pitch: 16 * mv(t, a + 0.95, 0.6), roll: 5 - 5 * mv(t, a + 0.9, 0.6) },
      puffs: [0.35, 1.0].map((c, i) => ({ u: clamp((t - a - c) / 0.75), size: 96, dir: -28, dx: 104, dy: -14, op: 0.85, seed: 11 + i })).filter((p) => p.u > 0 && p.u < 1), cam: push(x, 1.03, 1.08, [660, 960], [-12, 0]) });
  },
  "25b": (t, x) => {
    const c = x.cues.lump, a = x.t0, u = t < x.t1 - 0.42 ? mv(t, a + 0.02, c - a - 0.08) : 1 - 0.75 * mv(t, x.t1 - 0.42, 0.42), sh = keys(t, [[a, 0], [c - 0.06, 0], [c, 1], [x.t1 - 0.46, 0.9], [x.t1 - 0.36, 0]]);
    return belt({ t, frozen: 1, wind: 0.1, hand: { mode: "fist", u: 0.96 * u, jerk: sh, dy: 60 * mv(t, x.t1 - 0.36, 0.36) }, bell: { ice: 1 }, snow: "SNOWF", shot: "25a", cam: { z: 1.03 + 0.05 * x.u, at: [540, 1000], d: [kick(t, c, 5, 0.3), kick(t, c, 4, 0.3)] } });
  },
  "26": (t, x) => {
    const a = x.t0, v0 = x.LINE.L25.at, v1 = x.LINE.L25.voEnd, u = mv(t, v0 - 0.12, 0.16), e = mv(t, v1 + 0.02, 0.28);
    return shout({ t, swing: 3 * Math.sin(t * 1.1), taro: { at: t - v0 + 0.5, T: { on: 0.35 }, expr: e > 0 ? blend("shout", "lost", e) : blend("scared", "shout", u), talk: x.talk("L25", t), tears: 0.35 + 0.65 * mv(t, a + 0.2, 1), headPitch: 5 * e, look: [-0.05, 0.1], ...(t > v0 - 0.1 ? { blink: 0.9 * bump(t, v1 + 0.22, 0.15) } : {}) },
      puffs: [[v0 + 0.06, 150, 0.75], [v1 - 0.12, 260, 1.9]].map(([c, size, d], i) => ({ u: clamp((t - c) / d), size, dir: [12, -8][i], dx: [118, 128][i], dy: [30, 24][i], op: 0.88, seed: 21 + i })).filter((p) => p.u > 0 && p.u < 1), cam: { ...push(x, 1, 1.05, [540, 1000]), z: 1 + 0.05 * x.u + 0.05 * mv(t, v0 - 0.05, 0.25), d: [kick(t, v0, 3, 0.3), kick(t, v0, 5, 0.3)] } });
  },
  "27": (t, x) => {
    const a = x.t0, G = x.cues.through, R0 = a + 0.62, step = 0.28, s = t - R0, tu = mv(t, G + 0.46, 0.76), tb = mv(t, G + 0.62, 0.8), burst = clamp((t - G + 0.06) / 0.62);
    // his way: from under the hook, in front of the wall to the middle of the door, at her, through her, out at the bottom right. d = depth 0 (wall) .. 1 (her) .. 2 (lens)
    const X = keys(t, [[a, 900], [R0, 900], [G - 0.3, 838], [G + 0.02, 590, "in"], [G + 0.16, 560, "lin"], [G + 0.95, 1010]]), K = keys(t, [[a, 172], [R0, 172], [G - 0.08, 262, "in"], [G + 0.12, 300, "lin"], [G + 0.95, 640, "in"]]), gy = keys(t, [[a, 1640], [R0, 1640], [G - 0.08, 1800, "in"], [G + 0.12, 1880, "lin"], [G + 0.95, 2900, "in"]]);
    const take = a + 0.32, off = mv(t, take, 0.3), early = t < R0, ly = 880 - 26 * Math.sin(PI * Math.min(1, off * 2.6)) + 420 * off;
    const taro = t > G + 0.96 ? null : early ? { move: "tiptoe", at: t - a, T: { hops: [take - 0.22 - a], wipe: [take - 0.1 - a, 9] }, x: 900, k: 172, ground: 1640, yaw: keys(t, [[a, 158], [take, 158], [R0, 22]]), grips: { L: [990 - 60 * off, ly], R: [942 - 60 * off, ly] }, hung: { u: off }, expr: "run" } : { move: "run", at: s, step, x: X, k: K, ground: gy, yaw: keys(t, [[R0, 20], [R0 + 0.35, -26], [G - 0.1, -20], [G + 0.2, 12], [G + 0.6, 24]]), expr: "run", over: t > G + 0.1 };
    return through({ t, swing: early ? 14 * Math.sin((t - a) * 9) * off : 13 * Math.sin(s / step * PI + 0.6), taro, mio: { burst, through: [510, 1150], yaw: lerp(180, 20, tu), bodyYaw: lerp(180, 20, tb), dy: 0, y: 930 + 14 * bump(t, G + 0.6, 0.4) + 14 * bump(t, G + 0.98, 0.4), roll: 4 * bump(t, G + 0.7, 0.9), expr: "plead", look: [0.6, 0.3], sway: 0.5 * bump(t, G + 0.7, 1), wind: 0.25 },
      cam: add(push(x, 1, 1.06, [540, 960]), kick(t, G, 7, 0.3), kick(t, G, 8, 0.3)) });
  },
};
// the lantern leaves its claw while it turns round, sails to the right and lies in the snow, burning
const lampFall = (l) => { const e = l * (2 - l); return { x: lerp(690, 872, e), y: lerp(1150, 1560, l * l) - 30 * Math.sin(PI * l), lie: mv(l, 0.35, 0.65), ang: lerp(20, 72, e), roll: 40 * e }; };
export const shotIds = Object.keys(SHOT);
export const draw = (shot, t, x) => SHOT[shot](t, x);
export const ready = shotIds;

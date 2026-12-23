// The doll in the hut: THE FILM, shots 1-18 (the merry evening, she comes back, the fire, the relief) + the TABLE and HEARTH pictures the whole film shares. SA (Opus 5.6), 23 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   For SB:  import { tableFrame, hearthFrame, tk, seg, go, ex, ease, looseBits } from "./legend-tu-scene-a.mjs";      PP.resetIds() is yours, once per frame.
//   tableFrame(st) -> svg.  ONE camera for 1, 11, 16, 20, 32. Without options it IS frame 0 (both men laugh, his spoon in her mouth). st = {
//     t, room 0..4 (how empty, TH stage), set: { ...more TH.hut("TABLE") options }, things: "default" | false | (R) => svg, shake 0..1 (a knock),
//     z, at: [x, y], dx, dy     push of the whole picture about a point
//     master: { ... } | null, second: { ... } | null     merged over the frame-0 call of PP.person (hands: L / R merged one by one; hands: null = both off); dolls: true = both as straw dolls (sack faces, cloth mittens, straw cuffs, no idle); dollFace: { ...sackFace options }
//     doll: { ... } | null      merged over the frame-0 call of doll() (body, neck, L, R merged one by one); dollOver: true = she is drawn over the table edge too
//     mid: { ... } | null       a PERSON in her seat (16: the boy): PP.person options + who (default "boy")
//     fore: { ... } | null      the boy in front of us, back to us, low (11): PP.person options
//     spoon: { x, y (grip), ang, len, load, bitten } | null | undefined (= in the master's near hand, tip in her mouth)     spoonOver: false = under the hands
//     behind: (q) => svg   after the set;  over: (q) => svg   on top of everything but the light;  q = { R, D (doll's at), m, s, b, f (their at) } }
//   hearthFrame(st) -> svg.  st = { t, fire 0..1, set: {}, between: (R) => svg (she stands here: after the back flames), front: (R) => svg (people at the front edge), z, at, dx, dy }
//   tk(t, [[time, value | [..]], ...]) eased track;  seg(t, a, b) eased 0..1;  go(t, a, b, over) with one small settle;  ex(t, [[time, expr], ...], dur) expression changes;  looseBits(...) seeded flying straw.
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as TU from "./legend-tu-look.mjs";
import * as TP from "./legend-tu-plan.mjs";
import * as TH from "./legend-tu-hut.mjs";
import * as TY from "./legend-tu-yard.mjs";
import * as TR from "./legend-tu-props.mjs";
import * as PP from "./legend-tu-people.mjs";
import { doll, sackHead, mitt, strawTube, sackFace, looseStraw, lumpAt } from "./folklore/cast/tuntschi.mjs";
const { M, E, INK, clamp, lerp, mix, uid } = TU, V = TP.VIEWS, D2R = Math.PI / 180, f1 = (v) => Math.round(v * 10) / 10;
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 4.1) * 43758.5453; return s - Math.floor(s); };

// ---------------------------------------------------------------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const hz = (t, f, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
const pulse = (t, a, d) => (t < a || t > a + d ? 0 : 1 - (t - a) / d);          // 1 at a, 0 at a + d
const push = (s, body) => { const z = s.z ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${TP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };
const hands = (a, b) => (b === null ? {} : { ...a, ...(b ?? {}), ...(a?.L || b?.L ? { L: b?.L === null ? undefined : { ...(a?.L ?? {}), ...(b?.L ?? {}) } } : {}), ...(a?.R || b?.R ? { R: b?.R === null ? undefined : { ...(a?.R ?? {}), ...(b?.R ?? {}) } } : {}) });
const clean = (h) => Object.fromEntries(Object.entries(h).filter(([, v]) => v));
const who = (w, base, o) => PP.person(w, { ...base, ...o, hands: clean(hands(base.hands, o.hands)) });

// ---------------------------------------------------------------- flying straw: seeded stalks thrown from a point. a = age in seconds, each stalk lands or leaves the frame
export function looseBits({ x, y, n = 40, a = 0, seed = 1, v = 900, g = 900, up = 0.4, dir = 0, spread = Math.PI, len = [40, 120], w = 7, drag = 1.6 } = {}) {
  if (a <= 0) return ""; let s = "";
  for (let i = 0; i < n; i++) { const an = dir + (rnd(i, seed) - 0.5) * 2 * spread, sp = v * (0.35 + 0.9 * rnd(i, seed + 1)), k = (1 - Math.exp(-drag * a)) / drag, px = x + Math.cos(an) * sp * k, py = y + (Math.sin(an) - up) * sp * k + 0.5 * g * a * a * (0.4 + 0.6 * rnd(i, seed + 2)); if (px < -160 || px > 1240 || py > 2050 || py < -160) continue;
    const near = rnd(i, seed + 5) > 0.8 ? 1.9 : 1, L = lerp(len[0], len[1], rnd(i, seed + 3)) * near; s += TR.strawBit(px, py, L, (rnd(i, seed + 4) * 360 + a * 500 * (rnd(i, seed + 6) - 0.5)), w * near, [M.straw, M.strawL, M.strawS][i % 3]); }
  return s;
}

// =====================================================================================================================================
// TABLE: one camera for 1, 11, 16, 20, 32
// =====================================================================================================================================
const P = (view, w) => { const [x, y, k] = V[view].people[w]; return { x, y, k }; };
export function tableFrame(st = {}) {
  const t = st.t ?? 0, v = V.TABLE, light = { from: v.lamp, col: E.lampPool, a: 0.18, ...st.light };
  const R = TH.hut("TABLE", { t, stage: st.room ?? 0, shake: st.shake ?? 0, ...(st.things === undefined || st.things === "default" ? {} : { things: false }), ...st.set });
  // she
  let D = null; const d0 = st.doll;
  if (d0 !== null && !st.mid) { const o = d0 ?? {}; D = doll({ stage: 1, x: 540, y: 650, k: 300, t, open: 0, light: { side: 1 }, ...o, body: { x: 540, y: 1000, h: 760, w: 178, ...o.body }, neck: { w: 60, ...o.neck }, L: o.L === null ? undefined : { at: [392, 1486], ang: 96, via: [[352, 1300]], ...o.L }, R: o.R === null ? undefined : { at: [690, 1486], ang: 84, via: [[728, 1300]], ...o.R } }); }
  // the spoon: grip in his hand, tip in her mouth
  const mouth = D ? D.at.mouth : [540, 730], sp = st.spoon === undefined ? { x: mouth[0] - 150, y: mouth[1] + 78, ang: -27, len: 250 } : st.spoon;
  const dollMan = (w) => (st.dolls ? { doll: true, strawCuffs: true, idle: 0, shake: 0, headArt: (a) => sackFace(a, { who: w, eyes: "paint", light: { side: 1 }, ...st.dollFace, ...st[w]?.face }) } : {});
  const m = st.master === null ? null : who("master", { ...P("TABLE", "master"), t, yaw: 20, headYaw: 32, pitch: -7, roll: 3, lean: 5, expr: "laugh", shake: 0.7, table: v.tableBack, light, ...dollMan("master"), hands: { L: { at: sp ? [sp.x, sp.y] : [390, 850], z: 1.05, pose: "grip", aim: [1, -0.22, 0.1], swing: 40 }, R: { at: [470, 1130], z: 0.1, over: false, aim: [1, 0.35, 0] } } }, st.master ?? {});
  const s = st.second === null ? null : who("second", { ...P("TABLE", "second"), t, yaw: -16, headYaw: -34, pitch: -4, roll: -5, lean: -6, expr: "laugh", shake: 0.7, table: v.tableBack, light, ...dollMan("second"), hands: { L: { at: [735, 1130], z: 0.95, pose: "relax", aim: [0.25, 1, 0.1], swing: 55 } } }, st.second ?? {});
  const b = st.mid ? who(st.mid.who ?? "boy", { ...P("TABLE", "mid"), t, table: v.tableBack, light }, st.mid) : null, fo = st.fore ? who("boy", { x: 540, y: 1560, k: 330, t, yaw: 180, legs: false, light }, st.fore) : null;
  const q = { R, D: D?.at, doll: D, m: m?.at, s: s?.at, b: b?.at, f: fo?.at, spoon: sp }, spoon = sp ? TR.spoon({ t, ...sp }).svg : "", things = typeof st.things === "function" ? st.things(R) : R.things;
  const body = R.back + (st.behind?.(q) ?? "") + (m ? m.back + m.front : "") + (s ? s.back + s.front : "") + (b ? b.back + b.front : "") + (D ? D.back + D.body + D.arms + D.neck + D.head : "") + R.table + things + (D ? D.hands : "") + (b ? b.hands : "") + (st.spoonOver === false ? spoon : "") + (s ? s.hands : "") + (st.spoonOver === false ? "" : spoon) + (m ? m.hands : "") + (fo ? fo.back + fo.front + fo.hands : "") + (st.over?.(q) ?? "") + R.front + R.light;
  return push(st, body);
}
export function hearthFrame(st = {}) {
  const R = TH.hut("HEARTH", { t: st.t ?? 0, ...(st.fire === undefined ? {} : { fire: st.fire }), ...st.set });
  return push(st, R.back + (st.between?.(R) ?? "") + R.table + R.things + R.front + (st.front?.(R) ?? "") + R.light);
}

// ---------------------------------------------------------------- the shots
const SHOT = {};
SHOT[1] = (t, x) => tableFrame({ t });
export const HAS = Object.keys(SHOT).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }

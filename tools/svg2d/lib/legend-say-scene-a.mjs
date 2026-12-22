// La Sayona: THE SCENES, part A: shots 1-18 (SA, 22 Dec 2026) + the framing helpers both composers use. People = CAST/sayona, say-him, say-girl; car = legend-say-car.
// ============================== USAGE ==============================
//   import * as A from "./legend-say-scene-a.mjs";      A.draw(shot, t, x) -> the frame body (x = the kit of CLIP/board.mjs; it has already done SY.resetIds + SY.mood and adds grade, vignette, grain)
//   FRAMINGS: front(st) back(st) rear(st) side(st) over(st) fog(st) phone(st) ash(st): st = plain numbers, all with defaults -> the whole frame body (outside, car, glass, people, front, light, rims, camera).
//   shared by all:  t (board time), x (the kit: teeth and bars are read from it; or give teeth / bars), amp (road shake, 1; 0 = the car stands), drive (1 | 0 | [[t, v], ...]), headlights, charm,
//      cam: { z 1, at [x, y], d [dx, dy], rot }  (SP.cam round everything), car: { any option of SC.car }, prev: (q) => the state at an earlier time q (hair, veil, curls lag after it; ALWAYS give it when somebody moves),
//      extra(R) -> svg over the people under the light, over(R) -> svg after the light (moth spots, dawn wash; not shaken)
//   front(st)   her: { yaw 30, pitch, roll, expr "calm", look, talk, blink, lean -1..1, dx, dy (px off SP's place), k, armL, armR (sayBody), flip, true, jaw, tremble, teeth, hair, veil } | null = her seat is empty
//               him: { yaw -25, pitch, roll, expr "calm", look, talk, lean, shrug, dx, dy, armL, armR (himBody; default = both hands on the wheel; onWheel(deg) = a point of the rim, 0 top, clockwise), pose "front" | "hold", sweat, tear } | null
//               girl: { pose "between" (any girl pose), dx, dy, k, st: { ... girl()'s st }, head: { ... } } | null      heap: { u, dx, dy, bunch 0..1 } = only the blanket hump behind them (shot 5)
//               glass: { yaw, look, talk, jaw, teeth, dx, dy, k, bright } | null = the side window is empty      steam fog doorOpen herSeat = car options
//               mid(R) -> svg between the girl and the two adults      teethOver = true: the caller draws things in her mouth: mouth(h) -> svg after her head
//               order: outside, car, glass, girl, bench top, her, him, (her hands), dash + wheel, his hands, light
//   HER REAL MOUTH: before shot 18 the woman never shows a long tooth (only the glass does); from 18 on she shows the counter. st.real overrides.   HOME = where everybody sits (dx, dy count from there)
//   Everything is a pure function of the numbers: no state, no random, no clock.
// ===================================================================
import * as SY from "./legend-say-look.mjs";
import * as SP from "./legend-say-plan.mjs";
import * as SX from "./legend-say-props.mjs";
import * as SR from "./legend-say-road.mjs";
import * as SC from "./legend-say-car.mjs";
import { sayHead, sayBody, toothTremble } from "./folklore/cast/sayona.mjs";
import { sayGlass } from "./folklore/cast/sayona-glass.mjs";
import { himHead, himBody, blinkAt } from "./folklore/cast/say-him.mjs";
import { limb, hand, handAt } from "./folklore/cast/say-hands.mjs";
import { girl, blanket } from "./folklore/cast/say-girl.mjs";
import { dollFace } from "./folklore/cast/say-doll.mjs";
import { wifeHead, wifeBody } from "./folklore/cast/say-wife.mjs";
const { M, E, lerp, clamp, hash, mix } = SY, D = Math.PI / 180;

// ---------------------------------------------------------------- time tools (all in seconds)
export const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const eo = (u) => 1 - (1 - clamp(u)) ** 3;
export const mv = (t, at, dur) => eio((t - at) / dur);                                    // 0..1, soft in and out
export const back = (t, at, dur, over = 0.06) => { const u = clamp((t - at) / dur), v = eio(u / 0.72); return u <= 0 ? 0 : u >= 1 ? 1 : u < 0.72 ? v * (1 + over) : 1 + over * (1 - eio((u - 0.72) / 0.28)); };   // with one small overshoot that settles
export const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, va] = K[i - 1], [b, vb, e] = K[i], u = (e === "lin" ? (q) => q : eio)((t - a) / (b - a)); return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], u)) : lerp(va, vb, u); } return K.at(-1)[1]; };   // [[t, v | [..]], ...] eased between
export const drift = (t, a, sd = 0, hz = 0.23) => a * (0.65 * Math.sin(6.283 * hz * t + sd) + 0.35 * Math.sin(6.283 * hz * 2.3 * t + sd * 2.1));   // idle life of a head: a slow uneven wander
// ---------------------------------------------------------------- shared by all framings
// where the people sit, measured against the keys with the finished drawings (over SP.VIEWS where it differs)
export const HOME = {
  FRONT: { her: { x: 322, y: 885, k: 362, yaw: 30 }, him: { x: 896, y: 852, k: 350, yaw: -25 }, girl: { x: 598, y: 925, k: 262, yaw: 10 }, skull: { x: 106, y: 572, k: 282 } },
  BACK: { him: { x: 86, y: 832, k: 476, yaw: 82 } },
};
const memo = (f) => { if (!f) return null; const m = new Map(); return (q) => { const k = Math.round(q * 1e4); if (!m.has(k)) m.set(k, f(q)); return m.get(k); }; };
export const setup = (view, st) => {
  const t = st.t ?? 0, bars = st.bars ?? st.x?.bars ?? 5, teeth = st.teeth ?? st.x?.teeth ?? 0, S = SP.shake(t, st.amp ?? 1);
  const tremble = st.tremble ?? (st.x?.cues?.teeth ? toothTremble(st.x.cues.teeth.map(([at, dir]) => ({ at, dir })), t) : 0);
  const R = SC.car(view, t, { shake: S, bars, drive: st.drive ?? 1, ...(st.headlights !== undefined ? { headlights: st.headlights } : {}), ...(st.charm !== undefined ? { charm: st.charm } : {}), ...(st.car ?? {}) });
  const c = Math.cos(S.r * D), n = Math.sin(S.r * D), P = ([x, y]) => [540 + S.x + (x - 540) * c - (y - 960) * n, 960 + S.y + (x - 540) * n + (y - 960) * c];
  const real = st.real ?? (st.x ? parseInt(st.x.shot, 10) >= 18 : true);
  return { view, V: { ...SP.VIEWS[view], heads: { ...SP.VIEWS[view].heads, ...(HOME[view] ?? {}) } }, real, t, bars, teeth, tremble, S, P, R, prev: memo(st.prev) };
};
export const camera = (st, svg) => { const q = st.cam; return q ? `<g transform="${SP.cam(q.z ?? 1, q.at ?? [540, 960], q.d ?? [0, 0], q.rot ?? 0)}">${svg}</g>` : svg; };
const rimOf = (X, who) => { const r = SC.rimFrom(X.view, who, { bars: X.bars }); return { side: r.side, col: r.col, a: r.a }; };
// the head's way for whatever hangs on it
const pastOf = (X, who, o, home, leanK) => (X.prev ? (q) => { const p = X.prev(q)?.[who] ?? o; return { x: home.x + (p.dx ?? 0) + (p.lean ?? 0) * leanK, y: home.y + (p.dy ?? 0), roll: (p.roll ?? 0) + (p.lean ?? 0) * 7, yaw: p.yaw ?? home.yaw }; } : undefined);
export function herAt(X, pose, o, home = X.V.heads.her) {
  const k = o.k ?? home.k, t = X.t, { yaw = home.yaw, dx = 0, dy = 0, armL, armR, lean = 0, flip, twist, body = {}, hair, veil, teeth = X.real ? X.teeth : 0, tremble = X.real ? X.tremble : 0, ...hd } = o;
  const b = sayBody(pose, { x: home.x + dx, y: home.y + dy, k, t, lean, flip, twist, armL, armR, ...body }), ha = b.at.headAt;
  const h = sayHead({ t, blink: blinkAt(t, 5), expr: "calm", ...hd, x: ha.x, y: ha.y, k, yaw, roll: (hd.roll ?? 0) + ha.roll, teeth, tremble, hair: { ...ha.hair, ...hair }, veil: { ...ha.veil, ...veil }, past: pastOf(X, "her", o, home, 0.6 * k), rim: hd.rim === undefined ? rimOf(X, "her") : hd.rim });
  return { b, h, back: h.back + b.back, front: b.front + h.front, hands: b.hands };
}
export function himAt(X, pose, o, home = X.V.heads.him) {
  const k = o.k ?? home.k, t = X.t, { yaw = home.yaw, dx = 0, dy = 0, armL, armR, lean = 0, shrug, breath, headAt, body = {}, ...hd } = o;
  const b = himBody(pose, { x: home.x + dx, y: home.y + dy, k, t, lean, shrug, ...(breath !== undefined ? { breath } : {}), headAt, ...(armL !== undefined ? { armL } : {}), ...(armR !== undefined ? { armR } : {}), ...body }), ha = b.at.headAt;
  const h = himHead({ t, blink: blinkAt(t, 2), expr: "calm", ...hd, x: ha.x, y: ha.y, k, yaw, roll: (hd.roll ?? 0) + ha.roll, neckBase: b.at.neck, rim: hd.rim === undefined ? rimOf(X, "him") : hd.rim });
  return { b, h, back: h.back + b.back, front: b.front + h.front, hands: b.hands };
}
export function girlAt(X, o, home = X.V.heads.girl) {
  const { pose = "between", dx = 0, dy = 0, k = home.k, x = home.x, y = home.y } = o, hd = o.head ?? {}, rim = hd.rim === undefined ? rimOf(X, "girl") : hd.rim;
  const past = X.prev ? (q) => { const p = X.prev(q)?.girl ?? o, h = p.head ?? {}; return { x: x + (p.dx ?? 0) + (p.st?.lean ?? 0) * 0.02 * k, y: y + (p.dy ?? 0), roll: (h.roll ?? 0) + (p.st?.lean ?? 0), yaw: h.yaw ?? home.yaw ?? 0 }; } : undefined;
  return girl(pose, { t: X.t, ...(o.st ?? {}), x: x + dx, y: y + dy, k }, { yaw: home.yaw, blink: blinkAt(X.t, 9), ...hd, past, rim });
}
// her reflection in one of the car's glasses; the head's place carries the car's shake as the glass does
export function reflect(X, kind, outline, home, o = {}) {
  const [hx, hy] = X.P([home.x + (o.dx ?? 0), home.y + (o.dy ?? 0)]);
  return sayGlass(kind, { outline, t: X.t, teeth: o.teeth ?? X.teeth, tremble: X.tremble, jaw: o.jaw ?? 0, look: o.look ?? [0, 0], expr: o.expr ?? "calm", shh: o.shh, wiped: o.wiped, after: o.after, fog: o.fog, show: o.show, clear: o.clear, tint: o.tint, sheen: o.sheen, bg: o.bg, body: o.body,
    head: { x: hx, y: hy, k: o.k ?? home.k, yaw: o.yaw ?? 0, roll: o.roll ?? 0, pitch: o.pitch ?? 0, talk: o.talk ?? 0, blink: o.blink ?? 0, ...(o.head ?? {}) } }).svg;
}
// a point of the FRONT wheel's rim, 0 = top, clockwise (still numbers: people are wrapped by the car's shake)
export const onWheel = (deg, V = SP.VIEWS.FRONT, fx = 0.98, fy = 0.9) => [V.wheel.x + Math.cos((deg - 90) * D) * V.wheel.r * fx, V.wheel.y + Math.sin((deg - 90) * D) * V.wheel.r * fy];

// ================================================================= FRONT
export function front(st = {}) {
  const X = setup("FRONT", { ...st, car: { ...(st.doorOpen !== undefined ? { doorOpen: st.doorOpen } : {}), ...(st.herSeat !== undefined ? { herSeat: st.herSeat } : {}), ...(st.steam ? { steam: st.steam } : {}), ...(st.fog ? { fog: st.fog } : {}), ...(st.car ?? {}) } }), { R, V } = X;
  const her = st.her === null ? null : herAt(X, "front", { expr: "calm", look: [0.6, 0], ...(st.her ?? {}) });
  const him = st.him === null ? null : (() => { const o = st.him ?? {}, pose = o.pose ?? "front"; return himAt(X, pose, { ...(pose === "front" ? { armL: { to: onWheel(-62), swing: 0.4, min: 0.4, split: 0.6 }, armR: { to: onWheel(40) } } : {}), ...o, pose: undefined }); })();
  const g = st.girl ? girlAt(X, st.girl) : null;
  const glass = st.glass && R.glass.side ? reflect(X, "sideWindow", R.glass.side, V.heads.skull, { clear: true, tint: 0, sheen: 0, ...st.glass }) : "";
  let s = R.out + R.back + glass + R.glassTop;
  if (st.heap) s += R.wrap(heap(X, st.heap));
  if (g) s += R.wrap(g.back + g.front) + (st.girl.under ? R.wrap(g.hands) : "");
  s += R.mid + (g && !st.girl.under && !st.girl.top ? R.wrap(g.hands) : "") + (st.mid ? st.mid(R, X) : "");
  s += R.wrap((her ? her.back + her.front + (st.mouth ? st.mouth(her.h, X) : "") : "") + (him ? him.back + him.front : "") + (her ? her.hands : "") + (g && st.girl.top ? g.hands : ""));
  s += R.front + (him ? R.wrap(him.hands) : "") + (st.extra ? st.extra(R, { her, him, g, X }) : "") + R.light + (st.over ? st.over(R, X) : "");
  return camera(st, s);
}
function heap(X, o) {
  const h = X.V.heads.girl, b = blanket({ mode: "heap", x: h.x + (o.dx ?? 0), y: h.y + 150 + (o.dy ?? 0), k: h.k, t: X.t, u: o.u ?? 0 }); return b.svg;
}

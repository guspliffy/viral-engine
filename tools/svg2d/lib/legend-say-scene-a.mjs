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
//   HOLDS onWheel(deg); BACKRIM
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
import { limb } from "./folklore/cast/say-hands.mjs";
import { girl, girlHead, blanket } from "./folklore/cast/say-girl.mjs";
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
export function girlAt(X, o, home = X.V.heads.girl ?? { x: 540, y: 1150, k: 330, yaw: 0 }) {
  const { pose = "between", dx = 0, dy = 0, k = home.k, x = home.x, y = home.y } = o, hd = o.head ?? {}, rim = hd.rim === undefined ? rimOf(X, "girl") : hd.rim;
  const past = X.prev ? (q) => { const p = X.prev(q)?.girl ?? o, h = p.head ?? {}; return { x: x + (p.dx ?? 0) + (p.st?.lean ?? 0) * 0.02 * k, y: y + (p.dy ?? 0), roll: (h.roll ?? 0) + (p.st?.lean ?? 0), yaw: h.yaw ?? home.yaw ?? 0 }; } : undefined;
  return girl(pose, { t: X.t, ...(o.st ?? {}), x: x + dx, y: y + dy, k }, { ...(pose === "climb" ? {} : { yaw: home.yaw }), blink: blinkAt(X.t, 9), ...hd, past, rim });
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
  const him = st.him === null ? null : (() => { const o = st.him ?? {}, pose = o.pose ?? "front"; return himAt(X, pose, { ...(pose === "front" ? { armL: { to: onWheel(-36), aim: -52, elbow: [640, 1455], handScale: 0.85 }, armR: { to: onWheel(40), aim: 228, elbow: [1090, 1500], handScale: 0.85 } } : {}), ...o, pose: undefined }); })();
  const g = st.girl ? girlAt(X, st.girl) : null;
  const glass = st.glass && R.glass.side ? reflect(X, "sideWindow", R.glass.side, V.heads.skull, { clear: true, tint: 0, sheen: 0, ...st.glass }) : "";
  let s = R.out + R.back + glass + R.glassTop;
  if (st.heap) s += R.wrap(heap(X, st.heap));
  if (g) s += R.wrap(g.back + g.front) + (st.girl.under ? R.wrap(g.hands) : "");
  s += R.mid + (g && !st.girl.under && !st.girl.top ? R.wrap(g.hands) : "") + (st.mid ? st.mid(R, X) : "");
  s += R.wrap((her ? her.back + her.front + (st.mouth ? st.mouth(her.h, X) : "") : "") + (him ? him.back + him.front : "") + (her ? her.hands : "") + (g && st.girl.top ? g.hands : "") + (g && st.girl.point ? pointer(X, g, st.girl) : ""));
  s += R.front + (him ? R.wrap(him.hands) : "") + (st.extra ? st.extra(R, { her, him, g, X }) : "") + R.light + (st.over ? st.over(R, X) : "");
  return camera(st, s);
}
// her arm over the grown-ups' shoulders, one finger at the woman: point: { to: the fingertip, u 0..1 }
function pointer(X, g, o) { const p = o.point, f = g.at.shoulderL, L = limb({ from: [f[0] + 14, f[1] + 6], to: p.to, pose: "fist", poseTo: "point", u: p.u, aim: lerp(236, 214, p.u), elbow: [f[0] + 62, f[1] + 172], side: -1, k: o.k ?? 262, sleeve: "pyjama", size: "child", owner: "girl.L", min: 0.5 }); return L.arm + L.hand.svg; }
// the blanket hump behind them; bunch 0..1 = one bunch of dark curls with its yellow tie comes out over its edge (her head lies under the wool, tipped over)
function heap(X, o) {
  const h = X.V.heads.girl, x = h.x + (o.dx ?? 0), y = h.y + 170 + (o.dy ?? 0), b = blanket({ mode: "heap", x, y, k: h.k, t: X.t, u: o.u ?? 0 }), v = o.bunch ?? 0;
  const hd = v > 0 ? girlHead({ x: x + 84, y: y + lerp(150, -26, v), k: h.k, yaw: 12, roll: -84, t: X.t, blink: 1, expr: "hush", rim: null, past: (q) => ({ x: 0, y: X.prev?.(q)?.heap ? lerp(150, 34, X.prev(q).heap.bunch ?? 0) : 0, roll: 0 }) }) : null;
  return (hd ? hd.back + hd.front : "") + b.svg;
}

// ================================================================= BACK: from the back seat between the two heads
// him, her as in front(); mirror: { yaw, roll, look, talk, jaw, expr, k, dx, dy, teeth } | null = empty; mirrorTilt 0..1; climb: { u, dx, dy, k, st, head } = the girl comes up between the seats
export const BACKRIM = [432, 1118];   // his near hand on the wheel in BACK
export function backSeat(st = {}) {
  const X = setup("BACK", { ...st, car: { mirrorTilt: st.mirrorTilt ?? 0, ...(st.car ?? {}) } }), { R, V } = X;
  const sl = R.at("mirror").slide, m = st.mirror, refl = m && (st.mirrorTilt ?? 0) < 0.97 ? reflect(X, "mirror", R.glass.mirror, V.skull, { expr: "charmed", ...m, dy: (m.dy ?? 0) + sl, head: { veil: { spread: 1.1, wings: 0.5 }, ...(m.head ?? {}) } }) : "";
  const him = st.him === null ? null : himAt(X, "drive", { expr: "charm", look: [0.8, 0], armR: { to: BACKRIM, elbow: [398, 1500], handScale: 0.8, aim: -84 }, ...(st.him ?? {}) });
  const her = st.her === null ? null : herAt(X, "sideL", { flip: true, expr: "charmed", look: [-1, 0.1], ...(st.her ?? {}) });
  const g = st.climb ? girlAt(X, { pose: "climb", x: 528, y: 856, k: 360, ...st.climb, st: { view: "back", ...(st.climb.st ?? {}) } }) : null;
  let s = R.out + R.back + refl + R.glassTop + R.mid + R.wrap((her ? her.back + her.front : "") + (him ? him.back + him.front : ""));
  s += R.wrap((him ? him.hands : "") + (g ? g.back + g.front : "")) + R.front + R.wrap((her ? her.hands : "") + (g ? g.hands : "")) + (st.extra ? st.extra(R, { him, her, g, X }) : "") + R.light + (st.over ? st.over(R, X) : "");
  return camera(st, s);
}
// ================================================================= REAR: the back seat, the girl
// girl: { pose "lie" | "sit", dx, dy, k, st, head }
export function rear(st = {}) {
  const X = setup("REAR", st), { R } = X, g = girlAt(X, { pose: "lie", ...(st.girl ?? {}) });
  return camera(st, R.out + R.back + R.glassTop + R.mid + R.wrap(g.back + g.front + g.hands) + R.front + (st.extra ? st.extra(R, { g, X }) : "") + R.light + (st.over ? st.over(R, X) : ""));
}
// ================================================================= SIDE: her window as black glass
// glass: the skull { yaw, look, talk, jaw, shh, dx, dy, k, ... }; her: { yaw, dx, dy } = the woman herself at the right edge, from behind
export function side(st = {}) {
  const X = setup("SIDE", st), { R, V } = X, h0 = V.heads.her;
  const refl = reflect(X, "sideWindow", R.glass.side, V.heads.skull ?? V.skull, { clear: true, tint: 0, sheen: 0, ...(st.glass ?? {}) });
  const o = st.her ?? {}, q = sayHead({ t: X.t, x: h0.x + (o.dx ?? 0), y: h0.y + (o.dy ?? 0), k: o.k ?? h0.k, yaw: o.yaw ?? h0.yaw, roll: o.roll ?? 0, teeth: 0, veil: { len: 2.1, ...(o.veil ?? {}) }, rim: { side: -1, col: E.moonRim, a: 0.8 } });
  return camera(st, R.out + R.back + refl + R.glassTop + R.mid + R.wrap(st.her === null ? "" : q.back + q.front) + R.front + R.light + (st.over ? st.over(R, X) : ""));
}
// ================================================================= FOG: the windscreen mists over, she is in it, his sleeve wipes her away
// fog 0..1, show 0..1 (how clearly she is drawn), jaw, wipes: [{ path, w, u }], after 0..1, him: { ..., armR }
export const FOGWIPE = [{ path: [[660, 1230], [650, 900], [800, 740], [990, 720], [1200, 760]], w: 480 }, { path: [[1200, 1080], [960, 1090], [790, 1110], [680, 1160], [640, 1290]], w: 470 }];
export function fogView(st = {}) {
  const X = setup("FOG", { ...st, car: { fog: 0, ...(st.car ?? {}) } }), { R, V } = X;
  const gl = [[-80, 176], [90, 150], [300, 118], [540, 106], [780, 118], [990, 150], [1160, 176], [1160, 1488], [540, 1494], [-80, 1488]].map(X.P);
  const refl = (st.fog ?? 1) > 0.01 ? reflect(X, "fog", gl, V.heads.skull ?? V.skull, { fog: st.fog ?? 1, show: st.show ?? 0.92, wiped: (st.wipes ?? []).map((w) => ({ ...w, path: w.path.map(X.P) })), after: st.after ?? 0, ...(st.glass ?? {}) }) : "";
  const him = himAt(X, "drive", { expr: "calm", ...(st.him ?? {}) });
  return camera(st, R.out + R.back + refl + R.glassTop + R.mid + R.wrap(him.back + him.front) + R.front + R.wrap(him.hands) + R.light + (st.over ? st.over(R, X) : ""));
}
// ================================================================= OVER: her face for real
export function over(st = {}) {
  const dash = SY.uid("dash");   // she ends at the dash line: wheel, dial and dash stay in the picture
  const X = setup("OVER", { ...st, car: { mirrorTilt: st.mirrorTilt ?? 1, ...(st.car ?? {}) } }), { R, V } = X, bench = V.bench.y;
  const her = st.her === null ? null : herAt(X, "over", { expr: "hungry", look: [-0.5, 0.5], hair: { side: -1 }, ...(st.her ?? {}), body: { benchY: bench, ...(st.her?.body ?? {}) } });
  const him = st.him === null ? null : himAt(X, "cower", { yaw: 72, pitch: -14, expr: "fear", look: [0.6, -0.8], armR: { to: [470, 1262], pose: "wheel", aim: -72, elbow: [430, 1610], handScale: 0.8 }, ...(st.him ?? {}) });
  const g = st.girl ? girlAt(X, { pose: "count", ...st.girl }) : null;
  let s = R.out + R.back + (st.mirror ? reflect(X, "mirror", R.glass.mirror, { x: V.mirror.x, y: V.mirror.y, k: V.mirror.h * 0.9 }, st.mirror) : "") + R.glassTop + R.mid;
  s += R.wrap(`<clipPath id="${dash}"><path d="M-200,-200H1300V1236Q540,1262 -200,1236Z"/></clipPath><g clip-path="url(#${dash})">` + (her ? her.h.back + her.b.back + her.b.front + her.h.front : "") + "</g>" + (him ? him.back + him.front : "") + (g ? g.back + g.front : "")) + R.front + R.wrap((him ? him.hands : "") + (g ? g.hands : "")) + (st.extra ? st.extra(R, { her, him, g, X }) : "") + R.light + (st.over ? st.over(R, X) : "");
  return camera(st, s);
}
// ================================================================= PHONE: the dash, the photo
export function photo(t = 0) {   // screen-local px, (0, 0) = middle of the display (378 x 744): mother and girl cheek to cheek, laughing, morning light
  const k = 250, w = { x: -66, y: -112, k, yaw: 16, roll: 9, expr: "laugh", look: [0.2, 0], blink: 0, t: 1, rim: null }, b = wifeBody("photo", { x: w.x, y: w.y, k, t: 1 }), h = wifeHead({ ...w, x: b.at.headAt.x, y: b.at.headAt.y, roll: w.roll + b.at.headAt.roll });
  const g = girl("sit", { x: 118, y: 84, k: 222, t: 1, blanket: false, doll: false, roll: -13, arms: "free" }, { yaw: -14, expr: "relief", look: [0, 0], blink: 0, t: 1 });
  const bg = SX.F("M-260,-460H260V460H-260Z", mix(M.piping, E.amberL, 0.4)) + SX.F(SX.oval(150, -290, 190, 150, 4), mix(E.amberL, E.white, 0.4), 0.8) + SX.F("M-260,-110Q-90,-190 60,-130T260,-150V460H-260Z", M.leaf, 0.75) + SX.F("M-260,60Q-60,-20 260,40V460H-260Z", M.leafD, 0.6);
  return bg + h.back + b.back + b.front + h.front + b.hands + g.back + g.front + g.hands;
}
// phone: { lit, buzz, dx, dy, call }; hands: (R, at, X) -> svg over the shelf
export function phoneView(st = {}) {
  const X = setup("PHONE", st), { R, V } = X, q = st.phone ?? {}, p = V.phone, ph = SX.phone({ x: p.x + (q.dx ?? 0), y: p.y + (q.dy ?? 0), w: p.w, h: p.h, ang: p.tilt, lit: q.lit ?? 1, call: q.call ?? 0, buzz: q.buzz ?? 0, photo: (q.lit ?? 1) > 0 ? photo() : "", t: X.t });
  const cold = (q.lit ?? 1) > 0 ? SX.soft(540, 940, 900, 1000, E.screen, 0.1 * (q.lit ?? 1), 8) : "";
  const night = `<rect x="-200" y="-200" width="1500" height="2400" fill="${M.night}" opacity="${(0.72 - 0.2 * (q.lit ?? 1)).toFixed(2)}" style="mix-blend-mode:multiply"/>`;
  return camera(st, R.out + R.back + R.glassTop + night + cold + R.mid + R.wrap(ph.svg) + R.front + R.wrap(st.hands ? st.hands(R, ph.at, X) : "") + R.light + `<g style="mix-blend-mode:screen">${ph.light}</g>` + (st.over ? st.over(R, X) : ""));
}
// ================================================================= ASH: the ring
export function ash(st = {}) {   // ring: { x, y, ang, tilt, glint } = in his fingers | null; ringIn 0..1; lid; hand: { x, y (the pinch point), aim, u } | null
  const X = setup("ASH", { ...st, car: { lid: st.lid ?? 1, ringIn: st.ringIn ?? 0, ringW: st.ringW ?? 176, ...(st.car ?? {}) } }), { R } = X; let s = "";
  if (st.hand) { const h = st.hand, L = limb({ from: h.from ?? [h.x + 330, h.y - 1150], to: [h.x, h.y], pose: "pinch", poseTo: h.poseTo, u: h.u, aim: h.aim ?? 104, side: h.side ?? 1, bend: -1, k: h.k ?? 760, sleeve: "shirt", size: "man", owner: "him.L", by: undefined }); s = L.arm + (L.hand.under ?? "") + (st.ring ? SX.ring({ w: st.ringW ?? 176, ...st.ring }).svg : "") + (L.hand.over ?? L.hand.svg); }
  return camera(st, R.out + R.back + R.mid + R.front + R.wrap(s) + (st.extra ? st.extra(R, X) : "") + R.light);
}

// ================================================================= THE SHOTS
// every state is a function of the board time q, so hair and veil can ask for an earlier one
const wd = (x, id, w, d) => x.word(id, w) ?? d, F = 1 / 30;
const run = (fn, S, t, x) => fn({ ...S(t), t, x, prev: S });
export const SHOTS = {
  1: (t, x) => { const a = x.t0, w = wd(x, "L03", "teeth", a + 1.53); return run(backSeat, (q) => { const turn = back(q, w, 0.2, 0.08), cl = q < w + 0.16 ? 0 : keys(q, [[w + 0.16, 0], [w + 0.26, 0.055], [w + 0.33, 0], [w + 0.37, 0.018], [w + 0.41, 0]]); return {
    cam: { z: 1 + 0.05 * mv(q, a + 0.3, 1.9), at: [540, 430] },
    him: { yaw: 82, expr: "charm", look: [0.8, 0.05], lean: 0.3 * mv(q, a + 0.25, 1.2), roll: drift(q, 0.8, 1) - 1.5 * mv(q, a + 0.9, 0.6), pitch: drift(q, 1, 3) },
    her: { yaw: -82, expr: { from: "charmed", to: "amused", u: 0.5 * mv(q, a + 0.8, 0.6) }, look: [-1, 0.1], blink: 0, roll: -4 * mv(q, a + 0.4, 0.8) + drift(q, 0.7, 5), dx: -6 * mv(q, a + 0.4, 0.9) },
    mirror: { yaw: lerp(-15, 0, back(q, w + 0.1, 0.28)) + drift(q, 0.8, 2), roll: lerp(-3, 2, back(q, w + 0.1, 0.28)), look: [lerp(-0.85, 0, turn), lerp(0.35, 0.1, turn)], jaw: cl, k: 335, dy: 3 } }; }, t, x); },
  "1b": (t, x) => { const a = x.t0, w = wd(x, "L01", "married?", a + 0.86); return run(front, (q) => ({
    cam: { z: 1.68 + 0.07 * mv(q, a, 1.6), at: [505, 885], d: [-62, 150] }, drive: 1,
    her: { dx: 185, yaw: lerp(27, 36, mv(q, a + 0.2, 0.4)), expr: { from: "calm", to: "sweet", u: mv(q, a, 0.35) }, blink: 0, talk: x.talk("L01", q), look: [lerp(0.35, 0.9, mv(q, a + 0.08, 0.14)), lerp(0.1, -0.25, mv(q, a + 0.08, 0.14))], roll: 2 - 9 * back(q, w - 0.05, 0.45) + drift(q, 0.6, 1), lean: 0.15 * mv(q, a + 0.2, 0.8), pitch: -3 * mv(q, w - 0.05, 0.4), blink: Math.max(0, 1 - Math.abs(q - a - 0.14) / 0.08), veil: { far: 0 } },
    him: { dx: 128, yaw: -35, expr: "charm", look: [-0.8, 0] } }), t, x); },
  2: (t, x) => { const a = x.t0, go = x.cues.ring + 0.35, u = clamp((t - go) / 0.44), dn = mv(t, a - 0.12, 0.3), up = mv(t, go + 0.16, 0.42), p = [528 + 60 * up + 26 * (1 - dn), 725 - 150 * (1 - dn) - 760 * up + 3 * Math.sin(t * 9)];
    return ash({ t, x, cam: { z: 1.3 + 0.05 * mv(t, a, 1.1), at: [528, 1000], d: [8, 60] }, ringIn: t < go ? 0 : u, ringW: 176,
      hand: up < 1 ? { x: p[0], y: p[1], poseTo: "open", u: 0.62 * mv(t, go - 0.05, 0.16), aim: 104 - 8 * up } : null, ring: t < go ? { x: p[0], y: p[1], ang: -60, tilt: 0.85, glint: 0.3 + 0.7 * mv(t, a + 0.1, 0.2) } : null }); },
  3: (t, x) => { const land = x.cues.teeth[0][0] + 0.3, sh = t > land ? 2.2 * Math.exp(-(t - land) * 9) * Math.sin((t - land) * 70) : 0;
    return run(backSeat, (q) => ({ cam: { z: 3.1, at: [545, 384], d: [-5 + 1.2 * sh, 500 + 3 * sh] }, mirror: { k: 330, dy: -96, dx: 2, expr: "calm", look: [0, 0.35 + 0.3 * mv(q, land, 0.3)], yaw: drift(q, 0.6, 2), roll: drift(q, 0.4, 1) } }), t, x); },
  4: (t, x) => { const a = x.t0, w = wd(x, "L04", "hide.", a + 2.6); const near = wd(x, "L04", "He", a + 1.8) - 0.06; return run(rear, (q) => ({ cam: t < near ? { z: 1 + 0.05 * mv(q, a, 1.8), at: [500, 900] } : { z: 1.85 + 0.08 * (q - near), at: [545, 940], d: [0, 60] },
    girl: { pose: "lie", dy: 20, st: { peek: Math.max(0, back(q, a + 0.12, 0.5, 0.05)) - 0.72 * mv(q, w - 0.02, 0.34) }, head: { expr: { from: "hush", to: "wide", u: mv(q, a + 0.25, 0.4) }, look: keys(q, [[a, [0.1, 0.1]], [a + 0.4, [0.1, -0.2]], [a + 0.55, [0.06, -0.75]], [w - 0.1, [0.06, -0.75]], [w + 0.08, [-0.4, -0.5]]]), blink: Math.max(0, 1 - Math.abs(q - a - 1.72) / 0.09) } } }), t, x); },
  5: (t, x) => { const a = x.t0; return run(front, (q) => ({ cam: { z: 1.36 + 0.03 * mv(q, a, 1.1), at: [566, 890], d: [-26, 60] },
    her: { dx: 20, yaw: lerp(20, 44, mv(q, a + 0.1, 0.3)), lean: 0.4 * back(q, a + 0.05, 0.5), roll: 5 * mv(q, a + 0.1, 0.5) + drift(q, 0.6, 1), expr: "sweet", look: [lerp(0.4, 1, mv(q, a, 0.12)), -0.1], talk: x.talk("L05", q), blink: 0 },
    him: { dx: 62, blink: 0, yaw: lerp(-32, -20, mv(q, a + 0.62, 0.2)), expr: { from: "charm", to: "startled", u: mv(q, a + 0.55, 0.16) }, look: [lerp(-0.8, -0.65, mv(q, a + 0.5, 0.1)), lerp(0.05, -0.95, mv(q, a + 0.5, 0.1))], lean: -0.05 + 0.1 * mv(q, a + 0.6, 0.3), roll: drift(q, 0.8, 2) },
    heap: { dx: 10, dy: -78, u: mv(q, a + 0.15, 0.4) * (0.75 + 0.25 * Math.sin(q * 9)), bunch: back(q, a + 0.22, 0.34, 0.14) } }), t, x); },
  6: (t, x) => { const a = x.t0, g = a + 0.03, h1 = a + 0.25, h2 = h1 + 0.4, w = wd(x, "L06", 0, a + 0.54), end = x.cues.lie2; return run(backSeat, (q) => { const go = mv(q, a - 0.06, 0.3), tilt = eio((q - h1) / 0.4), ret = mv(q, h2 + 0.12, 0.42), e = eio(tilt), edge = [444, 556 - 58 * e], p0 = [lerp(BACKRIM[0], edge[0], go) + 46 * Math.sin(Math.PI * go), lerp(BACKRIM[1], edge[1], go)], lau = mv(q, w, 0.2) * (1 - mv(q, w + 1.25, 0.4)); return {
    cam: { z: 1.05 + 0.03 * mv(q, a, 2.4), at: [540, 560] }, mirrorTilt: tilt,
    mirror: { look: [0, 0.1], k: 300, dy: -8, expr: "charmed", roll: 2, talk: 0 },
    him: { yaw: keys(q, [[a, 78], [a + 0.12, 58], [h2 + 0.02, 58], [h2 + 0.24, 82]]), look: keys(q, [[a, [0.2, -0.9]], [h2 - 0.04, [0.2, -0.9]], [h2 + 0.08, [0.9, 0]]]), expr: { from: "startled", to: "charm", u: mv(q, h1 + 0.1, 0.35) }, talk: x.talk("L06", q), lean: 0.22 * go * (1 - ret) + 0.12 * ret, roll: -4 * lau * (0.6 + 0.4 * Math.sin((q - w) * 15)) + drift(q, 0.6, 1), pitch: -5 * lau, shrug: 0.25 * lau * (0.5 + 0.5 * Math.sin((q - w) * 30)),
      armL: go > 0.02 && ret < 0.98 ? { to: [lerp(150, 392, Math.min(go, 1 - ret)), lerp(1262, 1118, Math.min(go, 1 - ret))] } : undefined,
      armR: { to: [lerp(p0[0], BACKRIM[0], ret) + 40 * Math.sin(Math.PI * ret), lerp(p0[1], BACKRIM[1], ret)], pose: "wheel", poseTo: "grip", u: Math.min(go, 1 - ret), aim: lerp(-84, -58, Math.min(go, 1 - ret)), elbow: [lerp(398, 640, Math.min(go, 1 - ret)), lerp(1500, 1000, Math.min(go, 1 - ret))], handScale: lerp(0.8, 0.95, Math.min(go, 1 - ret)) } },
    her: { yaw: -82 + 6 * mv(q, w + 0.3, 0.4), expr: { from: "sweet", to: "amused", u: mv(q, w + 0.35, 0.5) }, look: [-1, lerp(-0.35, 0.05, mv(q, h2, 0.3))], roll: -2 + 3 * back(q, end - 0.15, 0.4) + drift(q, 0.6, 5), pitch: 3 * mv(q, w + 0.6, 0.5) } }; }, t, x); },
  7: (t, x) => { const a = x.t0; return run(rear, (q) => ({ cam: { z: 1.42, at: [490, 910], d: [40, 40] }, girl: { pose: "lie", dy: 20, st: { peek: 0.3, breath: 0.4 }, head: { expr: "knows", look: keys(q, [[a + 0.12, [0.05, -0.75]], [a + 0.5, [0.05, -0.75]], [a + 0.66, [0.15, 0.75]]]), blink: Math.max(0, 1 - Math.abs(q - a - 0.55) / 0.1) } } }), t, x); },
  8: (t, x) => { const a = x.t0, w = wd(x, "L07", "eats", a + 1.63); return run(side, (q) => ({ cam: { z: 1.02 + 0.05 * mv(q, a, 2.8), at: [440, 860] },
    glass: { k: 480, dy: -50, dx: -30, yaw: lerp(-78, 0, back(q, a + 0.2, 0.7, 0.06)), look: [lerp(-0.9, 0, mv(q, a + 0.1, 0.3)), 0.05], expr: { from: "calm", to: "charmed", u: mv(q, a + 1, 0.5) }, shh: clamp((q - w + 0.3) / 0.58), roll: 3 * mv(q, w + 0.2, 0.5) } , her: { yaw: -150, roll: drift(q, 0.5, 4) } }), t, x); },
  9: (t, x) => roadShot(t, x),
  10: (t, x) => { const a = x.t0, cut = a + 1.05; if (t >= cut) return run(backSeat, (q) => ({ cam: { z: 3.0 + 0.12 * mv(q, cut, 1.1), at: [138, 1100], d: [392, -90] }, him: { yaw: 82, expr: "calm", look: [0.9, 0.1], lean: 0.05 + 0.05 * mv(q, cut, 1), pitch: drift(q, 1, 2) } }), t, x);
    return run(rear, (q) => ({ cam: { z: 1.46 + 0.03 * mv(q, a, 1), at: [545, 1110], d: [0, -60] }, girl: { pose: "sit", st: { doll: true, dollRot: -6 * mv(q, a, 0.6) }, head: { expr: { from: "uneasy", to: "knows", u: mv(q, a + 0.8, 0.15) }, yaw: 8, pitch: lerp(13, 1, mv(q, a + 0.92, 0.14)), look: keys(q, [[a, [0.1, 0.95]], [a + 0.84, [0.1, 0.95]], [a + 0.93, [0.1, -0.5]]]), blink: Math.max(0, 1 - Math.abs(q - a - 0.4) / 0.08) } } }), t, x); },
  11: (t, x) => phoneShot(t, x, 0),
  12: (t, x) => { const a = x.t0, c = a + 0.6; if (t < c) return phoneShot(t, x, 1); const v = x.LINE.L10, end = v.voEnd; return run(front, (q) => ({ cam: { z: 1.2 + 0.04 * mv(q, c, 2.3), at: [610, 900], d: [-40, 50] },
    her: { yaw: lerp(18, 40, mv(q, c + 0.3, 0.3)), pitch: lerp(8, 0, mv(q, c + 0.3, 0.3)), look: keys(q, [[c, [0.35, 0.9]], [c + 0.2, [0.35, 0.9]], [c + 0.32, [1, -0.05]]]), expr: { from: "listening", to: "amused", u: mv(q, end + 0.1, 0.4) }, blink: q < c + 0.9 ? 0 : blinkAt(q, 5), talk: x.talk("L09", q), lean: 0.25 * back(q, c + 0.25, 0.5), roll: 4 * back(q, end + 0.05, 0.4) + drift(q, 0.6, 1) },
    him: { yaw: keys(q, [[c, 8], [v.at - 0.16, 8], [v.at, -6], [end, -6], [end + 0.3, 4]]), pitch: 4 - 4 * mv(q, v.at - 0.2, 0.2), look: keys(q, [[c, [-0.2, 0.8]], [v.at - 0.32, [-0.2, 0.8]], [v.at - 0.22, [-0.9, 0.1]], [v.at + 0.1, [-0.9, 0.1]], [v.at + 0.22, [0.1, 0.15]], [end + 0.45, [0.1, 0.15]], [end + 0.55, [-0.8, 0.1]], [end + 0.85, [-0.8, 0.1]], [end + 0.95, [0.1, 0.15]]]), expr: { from: "startled", to: "lie", u: mv(q, v.at - 0.18, 0.2) }, talk: x.talk("L10", q), shrug: 0.3 * mv(q, c, 0.3) * (1 - mv(q, v.at, 0.3)) + 0.35 * back(q, v.at, 0.25) * (1 - mv(q, end, 0.4)), roll: drift(q, 0.8, 2), sweat: 0.4 * mv(q, end, 0.6) },
    girl: { pose: "sit", dy: 14, st: { arms: { from: "hug", to: "mouth", u: mv(q, c - 0.15, 0.25) }, breath: 0.4 }, head: { expr: "hush", yaw: lerp(4, 22, mv(q, v.at, 0.25)), look: [lerp(0.2, 0.85, mv(q, v.at - 0.08, 0.12)), 0.1], roll: drift(q, 1, 3) } } }), t, x); },
  13: (t, x) => { const a = x.t0, s1 = a + 1.0, s2 = a + 1.38; return run(fogView, (q) => { const f = mv(q, a - 0.05, 0.5), u1 = mv(q, s1, 0.34), u2 = mv(q, s2, 0.36), rs = mv(q, a + 0.72, 0.28), dn = mv(q, s2 + 0.38, 0.3), P1 = FOGWIPE[0].path, P2 = FOGWIPE[1].path, on = (P, u) => { const v = clamp(u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(v)); return [lerp(P[i][0], P[i + 1][0], v - i), lerp(P[i][1], P[i + 1][1], v - i)]; }, rest = [470, 1960], pw = q < s2 ? on(P1, u1) : on(P2, u2), reach = ([X, Y]) => [Math.max(800, Math.min(X, 1010)), Math.max(Y, 800)], w = reach(pw), h = q < s1 ? [lerp(rest[0], w[0], rs), lerp(rest[1], w[1], rs)] : [lerp(w[0], rest[0], dn), lerp(w[1], rest[1], dn)]; return {
    cam: { z: 1 + 0.04 * mv(q, a, 2), at: [600, 900] }, fog: f, show: 0.92 * mv(q, a + 0.18, 0.5) * (1 - mv(q, s2 + 0.16, 0.22)), wipes: q > s1 ? [{ ...FOGWIPE[0], u: u1 }, ...(q > s2 ? [{ ...FOGWIPE[1], u: u2 }] : [])] : [], after: mv(q, s2 + 0.3, 0.6),
    glass: { jaw: 0.35 * mv(q, a + 0.42, 0.55), yaw: lerp(-10, -22, mv(q, a + 0.5, 0.4)), look: [-0.7, 0.35], k: 470, dx: 30, dy: -10 },
    him: { dx: 30 * mv(q, s1 - 0.3, 0.3), yaw: 138 + drift(q, 1.5, 1), roll: 2 * rs, lean: 0.55 * rs * (1 - 0.6 * dn), armR: { to: h, pose: "fist", elbow: [lerp(520, h[0], 0.5) + 130, lerp(1500, h[1], 0.15) + 130], handScale: 0.85 } } }; }, t, x); },
  14: (t, x) => { const a = x.t0, sm = x.cues.smile, w = wd(x, "L11", "teeth", a + 1.2); return run(front, (q) => { const up = back(q, a + 0.02, 0.35, 0.08), pt = mv(q, a + 0.42, 0.24); return { cam: { z: 1 + 0.12 * mv(q, a + 0.2, 2.4), at: [560, 900], d: [0, 20 * mv(q, a, 1)] },
    girl: { pose: "sit", dy: 150 - 235 * up, dx: -4, k: 262 + 26 * up, top: true, st: { off: clamp((q - a - 0.02) / 0.42), arms: { from: "free", to: "shout", u: mv(q, a + 0.2, 0.25) }, lean: 5 * up, ...(pt > 0 ? { armL: null } : {}) }, point: pt > 0 ? { to: [lerp(590, 460, pt), lerp(1190, 1040, pt)], u: pt } : null, head: { expr: { from: "wide", to: "shout", u: mv(q, a, 0.16) }, yaw: keys(q, [[a, 0], [a + 0.3, 30], [w - 0.12, 30], [w + 0.06, 6], [w + 0.7, 6], [w + 0.95, 34]]), look: keys(q, [[a, [0.6, 0]], [w - 0.2, [0.9, -0.1]], [w - 0.1, [-0.8, -0.1]], [w + 0.6, [-0.8, -0.1]], [w + 0.7, [0.9, -0.1]]]), talk: x.talk("L11", q), roll: -3 + 4 * Math.sin((q - a) * 6) * (1 - mv(q, a + 1.6, 0.5)) } },
    him: { yaw: keys(q, [[a + 0.06, 4], [a + 0.3, -8], [a + 0.9, -8], [a + 1.22, -40]]), look: keys(q, [[a, [0, 0.1]], [a + 0.06, [-0.8, 0.2]], [a + 0.8, [-0.6, 0.3]], [a + 0.92, [-1, 0]]]), expr: keys(q, [[a + 1.5, 0], [a + 2.1, 1]]) > 0 ? { from: "startled", to: "charm", u: mv(q, sm - 0.1, 0.6) * 0.75 } : { from: "calm", to: "startled", u: mv(q, a, 0.12) }, shrug: 0.7 * mv(q, a, 0.14) * (1 - mv(q, sm, 0.5)), roll: 2 * mv(q, a + 0.95, 0.4) + drift(q, 0.7, 2) },
    her: { yaw: lerp(12, 36, mv(q, a + 1.0, 0.45)), look: [lerp(0.2, 1, mv(q, a + 0.85, 0.15)), -0.05], expr: { from: "calm", to: "sweet", u: mv(q, sm - 0.35, 0.5) }, roll: 5 * back(q, sm - 0.2, 0.5) + drift(q, 0.5, 1) },
    glass: { yaw: lerp(-24, 16, mv(q, a + 0.35, 0.4)), look: [lerp(-0.3, 0.85, mv(q, a + 0.2, 0.15)), 0.15], expr: "charmed" } }; }, t, x); },
  15: (t, x) => { const a = x.t0; return run(side, (q) => ({ cam: { z: 1.15 + 0.1 * mv(q, a, 2.7), at: [450, 880], d: [30, 60] }, glass: { k: 480, dy: -30, dx: -30, yaw: lerp(-46, 6, back(q, a + 0.02, 0.34, 0.07)) + drift(q, 1, 3), look: [0, 0.12], jaw: 0.075 * x.talk("L12", q) + 0.02 * mv(q, x.LINE.L12.voEnd + 0.1, 0.3), talk: x.talk("L12", q), roll: 5 * mv(q, wd(x, "L12", 2, a + 1.7), 0.4) - 2, pitch: 3 * x.talk("L12", q) }, her: { yaw: -150, dx: 26 } }), t, x); },
  16: (t, x) => { const a = x.t0, v = x.LINE.L13, m = v.voEnd, w2 = wd(x, "L13", 1, a + 1.1); return run(front, (q) => ({ cam: { z: 1 + 0.05 * mv(q, a, 3.4), at: [540, 860], d: [0, 24] },
    her: { yaw: 30 + 6 * mv(q, a + 0.4, 0.8), expr: { from: "amused", to: "charmed", u: mv(q, m + 0.15, 0.4) }, look: [0.95, 0], roll: 3 * mv(q, w2, 0.7) + drift(q, 0.6, 1), lean: 0.18 * mv(q, w2, 1.1) },
    him: { yaw: keys(q, [[a, -8], [a + 0.3, 16], [w2 - 0.2, 16], [w2, 4], [m, 6], [m + 0.3, 16]]), roll: -7 + drift(q, 1.2, 2) + 3 * mv(q, w2, 0.3), expr: { from: "sweat", to: "lie", u: 0.35 * mv(q, w2 - 0.1, 0.3) * (1 - mv(q, m - 0.1, 0.4)) }, sweat: 0.45 + 0.55 * mv(q, a, 2), look: keys(q, [[a, [-0.85, 0.1]], [w2 - 0.3, [-0.85, 0.1]], [w2 - 0.2, [0.7, 0.35]], [w2 + 0.4, [0.7, 0.35]], [w2 + 0.5, [-0.9, 0.05]], [m + 0.35, [-0.9, 0.05]], [m + 0.45, [-0.3, 0.8]]]), talk: x.talk("L13", q), shrug: 0.35 + 0.3 * back(q, w2, 0.3), blink: Math.max(0, 1 - Math.abs(q - w2 + 0.2) / 0.08, 1 - Math.abs(q - m - 0.4) / 0.1) },
    girl: { st: { breath: 1 - 0.7 * mv(q, w2, 0.3) }, head: { yaw: 25 - 10 * mv(q, m + 0.2, 0.4), roll: -8 + 10 * mv(q, m + 0.2, 0.5), pitch: 7 * mv(q, m + 0.2, 0.5), expr: { from: "uneasy", to: "tearful", u: mv(q, m + 0.2, 0.35) }, tear: 0.12 * mv(q, m + 0.4, 0.5), look: keys(q, [[a, [0.85, -0.2]], [m + 0.18, [0.85, -0.2]], [m + 0.4, [0.2, 0.6]]]), blink: Math.max(0, 1 - Math.abs(q - m - 0.24) / 0.1) } },
    glass: { yaw: 8 + drift(q, 1, 4), look: [lerp(0.9, 0.2, mv(q, m, 0.3)), 0.25], expr: { from: "calm", to: "charmed", u: mv(q, m, 0.3) } } }), t, x); },
  17: (t, x) => { const a = x.t0, c = a + 1.0, hit = x.cues.tear + 1.4; if (t < c) return run(front, (q) => ({ cam: { z: 2.3 + 0.06 * mv(q, a, 1), at: [594, 930], d: [-50, 70] }, her: { yaw: 36, look: [0.95, 0], expr: "charmed", lean: 0.18 }, him: { yaw: 12, roll: -5, expr: "sweat", look: [-0.6, 0.5] },
      girl: { head: { yaw: 15, roll: 2 - 5 * mv(q, a + 0.62, 0.3), pitch: 7 - 7 * mv(q, a + 0.62, 0.3), expr: { from: "tearful", to: "brave", u: 0.8 * mv(q, a + 0.66, 0.24) }, tear: clamp(0.15 + (q - a) * 0.95), look: keys(q, [[a, [0.2, 0.6]], [a + 0.5, [0.2, 0.6]], [a + 0.6, [-0.1, -0.85]]]), blink: 0 } } }), t, x);
    return run(backSeat, (q) => { const u = mv(q, c - 0.06, hit - c + 0.06), pull = mv(q, hit + 0.06, 0.4), e = eio(1 - pull), gy = 560 - 58 * e; return { cam: { z: 1.02 + 0.05 * mv(q, c, 1.4), at: [540, 470] }, mirrorTilt: 1 - pull,
      mirror: { k: 268, dy: -36, look: [lerp(0.2, -0.5, mv(q, hit + 0.5, 0.2)), 0.25], yaw: lerp(14, -8, mv(q, hit + 0.3, 0.4)), expr: "charmed", roll: 3 },
      climb: { dy: 14 * pull, st: { u: Math.min(1, u), armR: [650, gy], lean: 3 * u, seatY: 1400 } },
      him: { yaw: keys(q, [[c, 74], [hit - 0.1, 74], [hit + 0.12, 58]]), look: keys(q, [[c, [0.8, 0.2]], [hit - 0.12, [0.8, 0.2]], [hit, [0.6, -0.9]]]), blink: 0, expr: { from: "lie", to: "startled", u: mv(q, hit - 0.05, 0.2) }, shrug: 0.4 * mv(q, hit, 0.2), pitch: -5 * mv(q, hit, 0.25) },
      her: { yaw: -78, expr: { from: "amused", to: "cold", u: mv(q, hit + 0.1, 0.3) }, look: [-0.7, lerp(0.1, -0.7, mv(q, hit + 0.05, 0.12))], roll: 3 * mv(q, hit, 0.4) } }; }, t, x); },
  18: (t, x) => { const a = x.t0, hit = x.cues.hit, c = hit - 0.07; if (t < c) return run(backSeat, (q) => ({ cam: { z: 1.5 + 0.06 * mv(q, a, 0.7), at: [430, 420], d: [60, 200] },
      mirror: { k: 268, dy: -36, look: [lerp(-0.4, -0.9, mv(q, a, 0.2)), 0.3], yaw: -8 - 6 * mv(q, a + 0.2, 0.4), roll: 3, expr: "charmed" }, climb: { dy: 14, st: { u: 1 - 0.3 * mv(q, a + 0.3, 0.45), armR: [650, 560 + 70 * mv(q, a + 0.25, 0.4)], lean: 3, seatY: 1400 } },
      him: { yaw: keys(q, [[a, 58], [a + 0.52, 58], [c, 80]]), pitch: -6 + 4 * mv(q, a + 0.5, 0.25), look: keys(q, [[a, [0.6, -0.9]], [a + 0.42, [0.6, -0.9]], [a + 0.52, [1, 0]]]), blink: 0, expr: { from: "startled", to: "fear", u: mv(q, a + 0.1, 0.4) }, shrug: 0.5 }, her: { yaw: -82, expr: { from: "cold", to: "hungry", u: mv(q, a + 0.3, 0.3) }, look: [-1, 0], teeth: 0, tremble: 0, amber: 0 } }), t, x);
    return run(over, (q) => { const p = eo((q - hit) / (4 * F)), le = back(q, hit - 0.04, 0.36, 0.07); return { cam: { z: 1 + 0.1 * p + 0.035 * mv(q, hit + 0.13, 1.2), at: [430, 960], rot: -0.6 * p },
      her: { dx: 26 * (1 - le), dy: -14 * (1 - le), lean: 0.1 * le, yaw: lerp(-16, -20, le) + drift(q, 0.8, 1), roll: lerp(-1, -8, le) + drift(q, 0.6, 3), pitch: 4 * le, expr: "hungry", look: [-0.55, 0.45], amber: 1, blink: 0, veil: { wings: 0.25 + 0.2 * le } },
      him: { yaw: 86 - 2 * p, pitch: -10 - 6 * p, dx: -14 * back(q, hit - 0.02, 0.24, 0.12), dy: 10 * p, expr: "fear", look: [0.7, -0.75], talk: 0.55 * mv(q, hit - 0.1, 0.15), shrug: 0.4 * p + 0.06 * Math.sin(q * 34) * p, blink: 0 } }; }, t, x); },
};
// ---- the phone: 11 (it rings, her hand almost reaches it) and the first 0.6 s of 12 (his thumb puts the picture out)
function phoneShot(t, x, k) {
  const a = k ? x.t0 - 1.84 : x.t0, q = t - x.t0, V = SP.VIEWS.PHONE, on = (s, d) => mv(q, s, 0.05) * (1 - mv(q, s + d, 0.07)), buzz = k ? 0 : Math.max(on(0.1, 0.42), on(0.86, 0.42));
  const lit = k ? 1 - mv(q, 0.36, 0.12) : mv(q, 0.03, 0.09), dx = 6 * buzz * Math.sin(t * 150) * 0.5;
  return phoneView({ t, x, cam: { z: k ? 1.24 : 1.17 + 0.05 * mv(t, a, 1.8), at: [540, 960], d: [0, 40] }, phone: { lit, buzz, dx, call: k ? 1 : mv(q, 0.05, 0.15) }, hands: () => {
    if (!k) { const u = mv(q, 0.32, 0.6), bk = mv(q, 1.14, 0.36), v = u * (1 - 1.15 * bk) + 0.03 * Math.sin(q * 11) * u * (1 - bk), to = [lerp(1200, 905, v), lerp(1700, 1140, v)]; if (u <= 0) return ""; const L = limb({ from: [1230, 2130], to, pose: "relax", poseTo: "open", u: u * (1 - bk), aim: lerp(-110, -128, u), side: -1, bend: 1, k: 620, sleeve: "pyjama", size: "child", owner: "girl.R" }); return L.arm + L.hand.svg; }
    const s = mv(q, 0.1, 0.34), out = mv(q, 0.46, 0.2), to = [lerp(430, 640, s) - 260 * out, lerp(760, 1010, s) + 420 * out + 160 * (1 - mv(q, -0.1, 0.18))]; const L = limb({ from: [120, 2250], to, pose: "touch", aim: -58, side: 1, bend: -1, k: 900, sleeve: "shirt", size: "man", owner: "him.R" }); return L.arm + L.hand.svg; } });
}
// ---- 9: outside, low behind the car
function roadShot(t, x) {
  const a = x.t0, S = SP.shake(t), push = 0.4 * mv(t, a, x.t1 - a), R = SR.road("ROAD", t, { drive: 1, wind: 0.8, push, shake: S, lights: 1 }), r = R.at("rear"), f = R.at("dressFrom"), k = r.k * 1.0;
  const g = sayGlass("rearWindow", { outline: R.glass.rear, t, teeth: x.teeth, look: [0, 0.1], tint: 0.03, sheen: 0.12, expr: "charmed", head: { x: r.x, y: r.y, k, yaw: lerp(26, 0, back(t, a + 0.5, 0.6)), roll: 3 * mv(t, a + 1.6, 0.6) } });
  const tr = sayBody("train", { x: f.x, y: f.y, k: 165 * (1 + 0.3 * push), t, dir: f.dir ?? 1, len: 5.2, T: 1.1, amp: 1.9, veil: false });
  return `<g transform="${SP.cam(1.12, [470, 1200], [-190, 150])}">${R.back + g.svg + R.glassTop + R.front}<g transform="rotate(-16 ${f.x} ${f.y})">${tr.front}</g>${R.light}</g>`;
}
export function draw(shot, t, x) { const f = SHOTS[shot]; if (!f) throw new Error(`scene a: no shot ${shot} (have ${Object.keys(SHOTS).join(", ")})`); return f(t, x); }

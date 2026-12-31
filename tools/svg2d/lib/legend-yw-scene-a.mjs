// The empty seat: THE FILM, shots 1-17 (the impossible picture, the kitchen, the sow, who is in there) + the CUT, BENCH and RING pictures the whole film shares. SA (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   For SB:  import { cutFrame, benchFrame, ringFrame, eyePatch, ray, tk, ex, seg, go, ease, pulse, push, drops } from "./legend-yw-scene-a.mjs";      The mood is set by the board; YW.resetIds() too; PP.resetIds() is yours, once per frame.
//   EVERY FRAME takes a push: z, at: [x, y], dx, dy. Every `over` / `extra` may be svg or (q) => svg.
//   cutFrame(st) -> svg.   ONE camera for 1 and 32. Without options it IS frame 0 of the film. st = {
//     t, dead 1 | 0 (0: SEATS.day, warm), turn 0..1, crank (true = five jerks, YC.turnAll), bell 0..1, set: { ...CH.church("CUT") options, door 1 },
//     who: { baker: { ...sitter options }, .. }, all: { ...for everybody },  row: { ...only the plain people }
//     cold 0..1 (gold only): everybody on the benches goes that far to the colours of the night;  tPeople: their own clock (32: it runs down)
//     axel: svg (drawn between Grandma and the teacher),   elin: { ...merged over the stooping frame-0 call; `plain: true` = replace it } | svg | null,   over: (q) => svg on top of everything, q = { R, elin (her { svg, at }) } }
//   benchFrame(st) -> svg.   ONE camera for 3B 13 15 18 21 23 29A 30A 31. st = {
//     t, dead 1 | 0, turn, crank, u 0 full bench .. 1 the gap is there (default 0 dead, 1 alive), us: { teacher: .4 } own u per person, set: { ...CH.church("BENCH") options but mask },
//     who: { grandma: { ... } }, all: {} the four, row: {} the plain rows,   lookAt: [x, y] everybody's eyes go to this point (the cloud of 21)
//     mask: { m 0..1, shift: [x, y], zoom } | null      the KEYHOLE. It stands still while the push (z) moves the church behind it
//     behind: svg between the plain rows and the last bench (the wisp of 21)
//     axel: { front, hands } | svg,   on: svg lies on the plank (mitten),   over: (q) => svg before the post, light: (q) => svg on top (cloud), q = { R, S: { baker: sitter, .. } } }
//   ringFrame(st) -> svg.   14, 25, 28B. st = { t, bell, ang 0..25 the ring turns, crack 0..1, set: {}, hand: "grip" | "slip" | null, frost 0..1, wet, u (slipOut), handO: { ...PP.gripRing / slipOut options }, mid: (q) => svg goes into the gap (behind the jamb), over: (q) => svg, q = { R, ring } }
//   eyePatch(at, k, a)   the small green light on her face where the beam of the keyhole ends (at = person().at); never a ray at her eye
//   HER RIGHT HAND (the bitten, wet, later bare one) is hands.L wherever she looks to screen right (DOOR, CUT, SNOUT) or at us: hands.L goes on the ring, hands.R to her mouth.
//   tk(t, [[time, value | [..]], ...]) eased track;  seg(t, a, b) eased 0..1;  go(t, a, b, over) with one small settle;  ex(t, [[time, expr, dur?], ...], dur) expression changes;  pulse(t, a, d) 1 -> 0
//   drops([x0, y0, x1, y1], t, n, seed) frost crumbs that fall once from a place (t = seconds since)
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as YW from "./legend-yw-look.mjs";
import * as YP from "./legend-yw-plan.mjs";
import * as CH from "./legend-yw-church.mjs";
import * as YC from "./legend-yw-cong.mjs";
import * as WO from "./legend-yw-wood.mjs";
import * as HO from "./legend-yw-home.mjs";
import * as PP from "./legend-yw-people.mjs";
import { gloson, sawFin, snowBurst, wave } from "./folklore/cast/gloson.mjs";
const { M, E, INK, clamp, lerp, mix, hash, uid } = YW, V = YP.VIEWS, WHO = ["baker", "teacher", "grandma", "ringer"], P3 = ([x, y, k]) => ({ x, y, k }), f1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const lin = (t, a, b) => clamp((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
export const pulse = (t, a, d) => (t < a || t > a + d ? 0 : 1 - (t - a) / d);
export const push = (s, body) => { const z = s.z ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${YP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };
const call = (f, q) => (typeof f === "function" ? f(q) : f ?? "");
const jolt = (t, a, d, px, f = 11) => { const p = pulse(t, a, d); return p ? [px * p * p * Math.sin((t - a) * f * 6.283), px * 0.7 * p * p * Math.cos((t - a) * f * 5.1)] : [0, 0]; };

// ---------------------------------------------------------------- small shared things
export function eyePatch(at, k, a = 1) {
  const p = at.eyeR ?? at.eyeL, q = [[-0.13, 0.02], [-0.04, -0.12], [0.08, -0.13], [0.17, -0.03], [0.15, 0.1], [0.04, 0.17], [-0.09, 0.13]].map(([x, y]) => `${f1(p[0] + x * k)} ${f1(p[1] + y * k)}`);
  return a > 0.01 ? `<path d="M${q.join("L")}Z" fill="${E.green}" stroke="${E.green}" stroke-width="${f1(0.05 * k)}" stroke-linejoin="round" opacity="${f1(a * 20) / 100}" style="mix-blend-mode:screen"/>` : "";
}
export function drops([x0, y0, x1, y1], t, n = 14, seed = 1, c = E.breath, fall = 1400) {
  if (t <= 0 || t > 1.6) return ""; let d = "", a = 1 - clamp((t - 1.1) / 0.5);
  for (let i = 0; i < n; i++) { const w = t - hash(seed + i * 3) * 0.35; if (w <= 0) continue; const x = lerp(x0, x1, hash(seed + i * 7)) + (hash(i * 5 + seed) - 0.5) * 60 * w, y = lerp(y0, y1, hash(seed + i * 11)) + fall * 0.5 * w * w, r = 2 + 5 * hash(i * 13 + seed) ** 2; d += `M${f1(x - r)} ${f1(y)}l${f1(r)} ${f1(-r * 1.2)}l${f1(r)} ${f1(r)}l${f1(-r * 0.8)} ${f1(r)}Z`; }
  return d ? `<path d="${d}" fill="${c}" opacity="${f1(a * 10) / 10}"/>` : "";
}

// ================================================================ the three shared pictures
const ELIN_CUT = () => ({ ...P3(V.CUT.people.elin), x: 238, yaw: 84, headYaw: 90, pose: "stoop", lean: 14, ground: 1470, expr: "scared", light: { from: V.CUT.keyhole, col: E.greenL, a: 0.35 } });
export function cutFrame(st = {}) {
  const t = st.t ?? 0, dead = st.dead ?? 1, turn = st.turn ?? 0, L = YP.SEATS[dead ? "night" : "day"], R = CH.church("CUT", { t, bell: st.bell ?? 0, ...(st.set ?? {}) }), base = { view: "CUT", dead, turn, crank: st.crank, t: st.tPeople ?? t, ...(st.all ?? {}) }, q = [];
  if (st.cold) YW.mood("gold", "night", st.cold);
  for (const w of WHO) { const [x, y, k] = YP.seat("CUT", L[w], w); q.push([L[w], YC.sitter(w, { x, y, k, ...base, seatY: CH.CUT.seat(0, L[w])[1], floorY: CH.CUT.floor(0, L[w])[1], ...(st.who?.[w] ?? {}) }).svg]); }
  if (st.axel) q.push([YP.SEATS.day.gap, call(st.axel, R)]);
  for (const i of [1, 2, 3]) YC.rowSeats("CUT", i).forEach((s, u) => s.x - 0.62 * s.k < 1060 && q.push([u, YC.sitter(s.who, { ...s, ...base, ...(st.row ?? {}), floorY: CH.CUT.floor(i, u)[1] }).svg]));
  if (st.cold) YW.mood("gold", "gold", 0);
  let e = null; if (st.elin !== null) e = typeof st.elin === "string" ? { svg: st.elin, at: {} } : PP.person("elin", st.elin?.plain ? st.elin : { ...ELIN_CUT(), ...(st.elin ?? {}) });
  const beam = dead && e?.at?.crown ? eyePatch(e.at, 158, 0.8 * (st.set?.beam ?? 1)) : "";
  return push(st, R.back + q.sort((a, b) => a[0] - b[0]).map((s) => s[1]).join("") + R.mid + (e?.svg ?? "") + beam + R.front + R.light + call(st.over, { R, elin: e }));
}
export function benchFrame(st = {}) {
  const t = st.t ?? 0, dead = st.dead ?? 1, turn = st.turn ?? 0, u = st.u ?? (dead ? 0 : 1), R = CH.church("BENCH", { t, bell: st.bell ?? 0, ...(st.set ?? {}), mask: 0 }), base = { view: "BENCH", dead, turn, crank: st.crank, t, ...(st.all ?? {}) }, S = {};
  for (const w of WHO) { const [x, y, k] = YP.seat("BENCH", YP.slide(w, st.us?.[w] ?? u), w), o = { x, y, k, ...base, seatY: V.BENCH.seatY, ...(st.who?.[w] ?? {}) }; if (st.lookAt && !o.look) o.look = YC.lookTo([x, y], st.lookAt); S[w] = YC.sitter(w, o); }
  const q = { R, S }, all = (f) => WHO.map((w) => S[w][f]).join(""), ax = st.axel ?? null, rows = { dead, turn, crank: st.crank, t, ...(st.lookAt ? { lookAt: st.lookAt } : {}), ...(st.row ?? {}) };
  const pic = R.back + [3, 2, 1].map((i) => YC.row("BENCH", i, rows).svg).join("") + call(st.behind, q) + all("back") + R.mid + call(st.on, q) + all("front") + (typeof ax === "string" ? ax : ax?.front ?? ax?.svg ?? "") + all("hands") + (ax?.hands ?? "") + call(st.over, q) + R.front + R.light + call(st.light, q);
  return push(st, pic) + (st.mask ? CH.keymask(st.mask.m ?? 1, st.mask.shift ?? 0, st.mask.zoom ?? 1) : "");
}
export function ringFrame(st = {}) {
  const t = st.t ?? 0, R = CH.church("RING", { t, bell: st.bell ?? 0, ringAng: st.ang ?? 0, crack: st.crack ?? 0, ...(st.set ?? {}) }), ring = R.at.ring, q = { R, ring }, o = { ring, t, frost: st.frost ?? 0, wet: st.wet, ...(st.handO ?? {}) };
  const h = st.hand === "grip" ? PP.gripRing(o).svg : st.hand === "slip" ? PP.slipOut({ ...o, u: st.u ?? 1 }).svg : "";
  return push(st, R.back + R.mid + h + call(st.mid, q) + R.front + call(st.over, q) + R.light);
}

// ================================================================ the shots: s = seconds in the shot; words, strokes and cuts come from the kit
const S = {};
const W = (x, id, n) => (x.word(id, n) ?? x.t0) - x.t0;               // a word's start in the shot's own seconds
const VE = (x, id) => (x.voEnd(id) ?? x.t1) - x.t0;
const loc = (x, t) => ({ a: t - (x.f0 ?? x.t0), d: (x.f1 ?? x.t1) - (x.f0 ?? x.t0) });   // seconds since the framing began, its length
const cam = (z, [fx, fy], [cx, cy] = [540, 900]) => ({ z, at: [0, 0], dx: cx - z * fx, dy: cy - z * fy });   // the point f of the set stands at c
const all = (R, a = "", b = "") => R.back + a + (R.mid ?? "") + b + (R.front ?? "") + (R.light ?? "");
const CRANK = 0.55;                                                     // all heads right round

// ---------------------------------------------------------------- 1: the impossible picture. Frame 0 = the thumbnail
S[1] = (s, x) => {
  const b = x.bells[0] - x.t0, stare = b + CRANK;
  return cutFrame({ t: s, bell: x.bell, turn: lin(s, b, stare), crank: true, z: lerp(1, 1.06, s / x.d), at: [700, 1010],
    elin: { t: s, blink: 0, expr: ex(s, [[0, "scared"], [stare - 0.1, "wideEyes", 0.18]]), shrug: 0.7 * go(s, stare - 0.05, stare + 0.2) } });
};
// ---------------------------------------------------------------- 2: her eye, and an ear that listens
S[2] = (s, x) => {
  const R = CH.church("INHOLE", { t: s }), [hx, hy] = V.INHOLE.hole, e = W(x, "L02", "but"), u = seg(s, e, e + 0.75), stop = e + 0.72;
  const look = tk(s, [[0, [-0.55, 0]], [0.28, [-0.55, 0.05]], [0.38, [0.6, 0]], [0.72, [0.6, 0.05]], [0.82, [-0.35, 0.25]], [e - 0.15, [-0.35, 0.25]], [e + 0.1, [0.75, 0]], [stop + 0.05, [0.75, 0]]]), blink = Math.max(0, 1 - Math.abs(s - 0.98) / 0.09);
  const fear = lerp(0.35, 1, seg(s, e, stop)), eye = PP.keyEye({ x: hx, y: hy + 10, look, open: lerp(1, 1.18, seg(s, e, stop)), blink, fear, tear: 0.12, t: s });
  const ear = u > 0 ? YC.greyEar({ x: 818, y: 940, k: 1000, u, t: 0 }) : null, z = lerp(1.04, 1.13, seg(s, 0, x.d));
  return push(x.framing === "B" ? { z: 1.42 * z, at: [610, 930] } : { z, at: [470, 930] }, R.back + eye + R.mid + (R.front ?? "") + (ear?.svg ?? "") + drops([600, 560, 960, 760], s - stop, 16, 5) + drops([330, 700, 560, 790], s - stop - 0.06, 7, 9) + R.light);
};
// ---------------------------------------------------------------- 3: not one sound / a hand that looks for room
const DOOR_E = (o) => ({ ...P3(V.DOOR.people.elin), ...o });
S[3] = (s, x, t) => {
  const { a, d } = loc(x, t);
  if (x.framing === "A") {
    const R = CH.church("DOOR", { t: s }), u = lerp(0.55, 1, go(a, 0, 0.26, 0.05)), p = PP.mittensOnMouth(DOOR_E({ t: s, blink: 0, expr: ex(a, [[0, "scared"], [0.1, "holdBreath", 0.2]]), shake: 0.35 * seg(a, 0.3, 0.6), shrug: 0.5 * seg(a, 0.05, 0.3), hands: { L: { pose: "mouth", u }, R: { pose: "mouth", u } } }));
    return push({ z: lerp(1.03, 1.09, a / d), at: [470, 930] }, all(R, "", p.svg + eyePatch(p.at, 400, 0.9)));
  }
  const at = tk(a, [[0, [655, 1255]], [0.12, [650, 1275]], [0.5, [572, 1420]], [0.62, [566, 1428]], [0.98, [470, 1432]], [1.08, [470, 1432]], [1.5, [588, 1430]], [1.58, [588, 1430]]]);
  const p = ease(a / (0.8 * d));   // a push down to the hand and the wood, the faces stay above it
  return benchFrame({ t: s, turn: 1, ...cam(lerp(1.4, 1.62, p), [lerp(545, 525, p), 1400], [540, lerp(1330, 1268, p)]), light: () => drops([at[0] - 90, 1448, at[0] + 60, 1452], a - 0.52, 12, 6, M.frostL, 700) + drops([410, 1448, 520, 1452], a - 1.0, 10, 11, M.frostL, 700), who: { grandma: { hand: { at, pose: "flat", side: -1, size: 0.6, bright: 1, aim: tk(a, [[0, 120], [0.5, 150], [1.08, 172], [1.5, 142]]) } } } });
};
// ---------------------------------------------------------------- 4: he puts her mitten on
S[4] = (s, x) => {   // m = how far the mitten is on her hand (0 only its rim .. 1 on); his hands hold it by the cuff
  const R = HO.home("BED", { t: s }), m = tk(s, [[0.05, 0.12], [0.36, 0.6], [0.52, 0.55], [0.86, 1.04], [1.0, 1]]), tug = 10 * (pulse2(s, 0.1, 0.4) + pulse2(s, 0.52, 0.45)), c = Math.max(W(x, "L04", "brother") + 1.2, 2.2), co = seg(s, c, c + 0.1) * (1 - seg(s, c + 0.55, c + 0.85)), hack = co * Math.abs(Math.sin((s - c) * Math.PI * 4.2)), let0 = seg(s, 1.05, 1.32), pat = pulse2(s, 1.4, 0.3) + pulse2(s, 1.74, 0.3), beat = pulse2(s, 1.6, 0.16) + pulse2(s, 1.94, 0.16);
  const hx = 520 + tug, hy = 1186 + 6 * beat, mx = hx - 112 * (1 - m), cuff = mx + 44;
  const a = PP.person("axel", { ...P3(V.BED.people.axel), t: s, x: 330 + 10 * hack, y: 930 + 16 * co + 14 * hack, yaw: 38, headYaw: 46 - 14 * co, pitch: 12 + 16 * co, roll: 4 * hack, wet: 1, blink: s < 1 ? 0 : undefined, look: [0.6, 0.7], expr: ex(s, [[0, "sick"], [c - 0.05, "cough", 0.1], [c + 0.6, "sick", 0.25]]), legs: false, hands: { L: { at: [cuff - 6 - 34 * let0, hy + 72 + 6 * let0], pose: "hold", z: 0.95, aim: [1, -0.05] }, R: { at: [cuff + 2 - 30 * let0, hy - 64 - 8 * let0 + (8 * beat) - 64 * pat], pose: "rest", z: 0.8, aim: [1, 0.12] } } });
  const e = PP.person("elin", { ...P3(V.BED.people.elin), t: s, yaw: -38, headYaw: -52, wear: "open", pose: "sit", expr: "worried", pitch: 10 + 4 * co, look: [-0.5, 0.5 - 0.6 * co], bareR: true, hands: { L: { at: [hx, hy], pose: "relax", z: 0.85, aim: [-1, 0.02] }, R: { lap: true } } });
  const mit = PP.mitten({ x: mx - 6, y: hy + 2, k: 158, state: "worn", ang: 178, side: -1, t: s }).svg, id = uid("m"), mitC = m < 0.99 ? `<clipPath id="${id}"><rect x="${f1(lerp(440, 370, m))}" y="900" width="500" height="600"/></clipPath><g clip-path="url(#${id})">${mit}</g>` : mit;
  return push(x.framing === "B" ? cam(lerp(1.72, 1.8, s / x.d), [430, 1030], [540, 1000]) : cam(lerp(1.16, 1.24, s / x.d), [588, 1080], [540, 1080]), R.back + HO.inBed(a.front) + R.mid + e.svg + mitC + a.hands + (R.front ?? "") + R.light);
};
// a soft up and down: 0 at a, 1 in the middle, 0 at a + d
function pulse2(t, a, d) { const u = (t - a) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2; }
// ---------------------------------------------------------------- 5: the finger, and she falls asleep
S[5] = (s, x, t) => {
  const R = HO.home("STOVE", { t: s, cap: false }), [gx, gy, k] = V.STOVE.people.grandma, n = W(x, "L05", "not"), end = VE(x, "L05"), z1 = seg(s, end + 0.12, end + 0.55), lips = [gx - 40, gy + 0.27 * k + 4], up = seg(s, n - 0.55, n - 0.05) * (1 - seg(s, end + 0.12, end + 0.62)), hl = 0.46 * k, aim = lerp(18, -74, up), q = aim * Math.PI / 180, lap = [528, 1582], m = [lerp(lap[0] + 1.04 * hl * Math.cos(q) - 0.2 * hl * Math.sin(q), lips[0], up) + 150 * Math.sin(Math.PI * up), lerp(lap[1] + 1.04 * hl * Math.sin(q) - 0.2 * hl * Math.cos(q), lips[1], up)];
  const g = YC.granny({ x: gx, y: gy, k, t: s, pose: "sit", yaw: -12, headYaw: lerp(-20, -14, z1), pitch: 14 * z1 - 3 * seg(s, n - 0.3, n) * (1 - z1), roll: -7 * z1, sink: 22 * z1, expr: ex(s, [[0, "whisper"], [end + 0.05, "asleep", 0.4]]), talk: x.talk("L05", t), blink: s > end ? 0 : undefined, hands: { L: { pose: "hush", at: m, aim, point: seg(up, 0.15, 0.7) } } });
  const w = end + 0.34, hd = tk(s, [[0, 118], [w, 118], [w + 0.17, 212]]), sh = seg(s, w, w + 0.12) * (1 - seg(s, x.d - 0.34, x.d - 0.05));
  const e = PP.person("elin", { ...P3(V.STOVE.people.elin), t: s, yaw: lerp(145, 160, seg(s, w, w + 0.25)), headYaw: hd, wear: "open", legs: false, expr: "worried", shrug: 0.9 * sh, hold: sh });
  return push(x.framing === "B" ? { z: 1.42 + 0.05 * s / x.d, at: [640, 930] } : { z: lerp(1.0, 1.05, s / x.d), at: [640, 900] }, R.back + g.front + R.mid + g.hands + e.svg + (R.front ?? "") + R.light);
};

// ---------------------------------------------------------------- 6 + 7A: the white path. She comes towards us, something swims behind her
const HZ = V.PATH.horizon, onPath = (k) => { const q = k / 215; return { x: 600 + (q - 1) * 6, y: HZ + (V.PATH.people.elin[1] - HZ) * q, k }; };
export function pathFrame(st = {}) {   // st: t, k (how near she is), step, saw 0..1, way: "by" | "cross", fin: { up, bulge } | null, fall, elin: {}, wind, breathU, z, at, dx, dy
  const t = st.t ?? 0, R = WO.wood("PATH", { t, way: st.way, saw: st.saw ?? 0, fall: st.fall ?? 0, sink: st.sink ?? 0, stir: st.stir ?? 0, wind: st.wind ?? 0 }), f = st.fin ? sawFin({ t, trail: 0, ...WO.sawAt(st.saw, st.way), ...st.fin }) : null, q = onPath(st.k ?? 215), e = PP.person("elin", { ...q, t, yaw: -8, pose: "walk", step: st.step ?? 0.12, expr: "worried", ...(st.elin ?? {}) });
  return push(st, R.back + (st.fall ? "" : "") + (f ? f.svg + f.front : "") + e.svg + (st.breathU != null ? PP.breath({ x: e.at.mouth[0], y: e.at.mouth[1] + 6, dir: -1, u: st.breathU, k: q.k, seed: st.seed ?? 1 }) : "") + (R.front ?? "") + (R.light ?? ""));
}
S[6] = (s, x) => {
  const cyc = 1.15, step = (s / cyc + 0.05) % 1, bu = ((s + 0.35) % cyc) / 0.95, run = lerp(0.2, 1, lin(s, 0.45, x.d) ** 1.25), up = go(s, 0.8, 1.2, 0.08), bul = go(s, 0.45, 0.85, 0.1);
  return pathFrame({ t: s, k: lerp(190, 235, s / x.d), step, breathU: bu < 1 ? bu : null, seed: Math.floor((s + 0.35) / cyc) + 2, elin: { look: [0.1, 0], headYaw: -4 }, ...cam(1.05, [462, 960], [540, 960]),
    way: "by", saw: s > 0.45 ? run : 0, fin: s > 0.45 ? { up, bulge: bul } : null });
};
S[7] = (s, x, t) => {
  const { a, d } = loc(x, t);
  if (x.framing === "A") {
    const F0 = WO.sawFirAt("cross"), u = lerp(0.02, 1, lin(a, -0.12, 0.95)), at0 = -0.12 + 1.07 * (F0 - 0.02) / 0.98, fall = lin(a, at0, at0 + 1.12), stop = 0.42, hit = jolt(a, at0 + 0.68 * 1.12, 0.3, 7);
    return pathFrame({ t: 5 + s, k: 238 + 6 * seg(a, 0, stop), step: 0.5 + 0.25 * ease(Math.min(a, stop) / stop), way: "cross", saw: u, fall, ...(() => { const c = cam(1.16, [430, 1000], [540, 1000]); return { ...c, dx: c.dx + hit[0], dy: c.dy + hit[1] }; })(),
      fin: u < 1 ? { up: 1 - seg(u, 0.9, 1), bulge: 1 } : null,
      elin: { blink: 0, expr: ex(a, [[0, "worried"], [0.5, "wideEyes", 0.2]]), look: tk(a, [[0, [0.1, 0]], [0.5, [0.1, 0]], [0.62, [-0.9, 0]], [1.1, [-0.9, 0]], [1.2, [0.9, 0]]]), shrug: 0.7 * go(a, 0.42, 0.62), hold: seg(a, 0.5, 0.7), headYaw: -8 } });
  }
  const r = lin(a, 0.04, 0.76), sink = seg(a, 0.78, 1.04), R = WO.wood("CIRCLE", { t: 6 + s, ring: r, sink }), q = R.at.ringAt(r), dn = seg(a, 0.7, 0.86), fin = a > 0.04 && dn < 1 ? sawFin({ x: q.x, y: q.y, k: 92, dir: q.dir, tip: 1, trail: 0, t: s, up: seg(a, 0.0, 0.1) * (1 - dn), bulge: 1 - seg(a, 0.76, 0.88) }) : null, far = q.y < 1265;
  const e = PP.person("elin", { ...P3(V.CIRCLE.people.elin), t: s, blink: 0, expr: "wideEyes", look: r < 1 ? [clamp((q.x - 540) / 260, -1, 1), clamp((q.y - 1200) / 200, -0.6, 1)] : [0, 0.7], headYaw: clamp((q.x - 540) / 395, -1, 1) * 34 * (1 - sink), shrug: 0.7, hold: 1 });
  return push({ z: lerp(1.0, 1.04, a / d), at: [540, 1180] }, R.back + (fin && far ? fin.svg + fin.front : "") + e.svg + (fin && !far ? fin.svg + fin.front : "") + (R.front ?? "") + (R.light ?? ""));
};

// ---------------------------------------------------------------- 8, 11A: out of the snow, and back into it
export function burstFrame(st = {}) {   // st: t, heal 1 shut .. 0 open, sow: { rise, open, embers, tilt, .. } | null, throw 0..1, ember 0..1, elin: {}, z, at, dx, dy
  const t = st.t ?? 0, em = st.ember ?? 1, R = WO.wood("BURST", { t, heal: st.heal ?? 0, ember: em, stir: st.stir ?? 0, wind: st.wind ?? 0 }), [x, y, k] = V.BURST.sow, G = st.sow ? gloson("BURST", { x, y, k, t, light: em, ...st.sow }) : { back: "", front: "", light: "" }, b = st.throw > 0 && st.throw < 1 ? snowBurst({ x: 700, y: V.BURST.snow, u: st.throw }) : { back: "", front: "" };
  const e = PP.person("elin", { ...P3(V.BURST.people.elin), t, blink: 0, yaw: 122, headYaw: 72, expr: "scared", pitch: -14, bow: -8, ...(st.elin ?? {}), hands: { L: { at: [50 + (st.ex ?? 0), 1390], pose: "flat", z: -0.15, aim: [-0.75, 0.1], palm: "down" }, R: { at: [395 + (st.ex ?? 0), 1300], pose: "flat", z: -0.1, aim: [0.45, -0.9] }, ...(st.elin?.hands ?? {}) }, light: { from: [900, 900], col: E.ember, a: 0.45 * em } });
  return push(st, R.back + G.light + b.back + G.back + G.front + (R.front ?? "") + b.front + (R.light ?? "") + e.svg);
}
S[8] = (s, x) => {
  const rise = 0.66 * (1 - (1 - lin(s, 0.18, 0.62)) ** 3) + 0.34 * seg(s, 0.7, 1.3), em = lin(s, 0.85, 1.6), j = jolt(s, 0.12, 0.6, 14), step = go(s, 0.22, 0.55, 0.08), land = jolt(s, 1.24, 0.35, 8), ex0 = lerp(26, 0, step);
  return burstFrame({ t: s, heal: 1 - lin(s, 0.1, 0.32), throw: lin(s, 0.1, 1.45), ember: seg(s, 0.9, 1.5), ex: ex0, z: lerp(1.0, 1.05, seg(s, 0.9, x.d)), at: [560, 1000], dx: j[0] + land[0], dy: j[1] + land[1],
    sow: s > 0.16 ? { rise, open: tk(s, [[0, 0.1], [0.6, 0.15], [1.15, 0.62], [1.7, 0.48], [2.5, 0.42]]), embers: (i, u) => (i === 0 ? lin(s, 0.62, 0.72) : wave(em, 1)(i, u)), shake: 0.8 * pulse(s, 1.24, 0.6), tilt: tk(s, [[1.3, 0], [1.75, -3.5], [2.05, -3.5], [2.4, -7]]), steam: seg(s, 1.2, 1.5) } : null,
    elin: { x: V.BURST.people.elin[0] + ex0, expr: ex(s, [[0, "worried"], [0.12, "scared", 0.14]]), bow: lerp(0, -8, step), pitch: lerp(4, -14, step), shrug: 0.5 * step, headYaw: lerp(88, 72, step), wind: [-0.7 * pulse(s, 0.15, 0.7), -0.2 * pulse(s, 0.15, 0.7)],
      hands: { L: { at: tk(s, [[0.08, [165, 1600]], [0.44, [50, 1390]]]), pose: "flat", z: -0.15, aim: tk(s, [[0.08, [0.05, 1]], [0.44, [-0.75, 0.1]]]), palm: "down" }, R: { at: tk(s, [[0.08, [338, 1635]], [0.44, [395, 1300]]]), pose: "flat", z: -0.1, aim: tk(s, [[0.08, [0.1, 1]], [0.28, [0.9, 0.1]], [0.44, [0.45, -0.9]]]) } } } });
};
// ---------------------------------------------------------------- 9, 10A: one hand of clear air
const SOW9 = [570, 950, 900];
export function snoutFrame(st = {}) {   // st: t, sow: {}, bite 0..1 (biteFace u), elin: {}, wind, stir, z, at, dx, dy, over
  const t = st.t ?? 0, R = WO.wood("SNOUT", { t, ember: 1, wind: st.wind ?? 0, stir: st.stir ?? 0 }), [x, y, k] = SOW9, G = gloson("SNOUT", { x, y, k, t, open: 0.12, ear: 1, tilt: -9, steam: 0, ...(st.sow ?? {}) }), e = PP.biteFace({ ...P3(V.SNOUT.people.elin), t, blink: 0, u: st.bite ?? 1, rim: E.ember, rimLit: true, ...(st.elin ?? {}) });
  return push(st, R.back + (R.light ?? "") + G.light + G.back + G.front + e.svg + (R.front ?? "") + call(st.over, { G, e }));
}
S[9] = (s, x) => {
  const kill = W(x, "L08", "kills") + 0.1, fill = [0.4, Math.min(1.35, kill - 0.2)], b = lerp(0, 1, go(s, kill - 0.12, kill + 0.3, 0.02)), tilt = tk(s, [[0, 0], [0.35, 0], [0.55, -4], [1.0, -4], [1.2, -9]]), full = seg(s, ...fill);
  return snoutFrame({ t: s, z: lerp(1.0, 1.06, seg(s, 0, x.d)), at: [470, 1000], bite: b,
    sow: { tilt, ear: tk(s, [[0, 0], [0.45, 0], [0.7, 0.6], [1.05, 0.6], [1.25, 1]]), open: tk(s, [[0, 0.2], [0.5, 0.12]]), steam: 1 - seg(s, 0.1, 0.5), look: [-0.8, 0.25] },
    elin: { hold: seg(s, 0.2, 0.6), shake: 0.35 * full, tear: tk(s, [[0.6, 0], [kill, 0.25], [x.d, 0.8]]), bow: lerp(-6, -3, b), ...(s < kill ? { expr: { from: "scared", to: "screamComing", u: full } } : { expr: { from: "screamComing", to: "bite", u: seg(s, kill + 0.1, kill + 0.3) } }) } });
};
// what flies out of a roar: wet drops and torn breath, from the mouth to screen left
function spray(a, [x0, y0], n = 70) {
  if (a <= 0) return ""; let d = "", c = ""; const foul = mix(M.hideS, E.ember, 0.3);
  for (let i = 0; i < n; i++) { const born = hash(i * 3 + 1) * 0.75, u = (a - born) / (0.3 + 0.2 * hash(i * 5)); if (u <= 0 || u >= 1) continue; const an = Math.PI + (hash(i * 7) - 0.5) * 0.95 - 0.05, r = 60 + 980 * u ** 0.8, x = x0 + Math.cos(an) * r, y = y0 + Math.sin(an) * r + 130 * u * u, l = 26 + 90 * (1 - u) * hash(i * 9 + 2), w = 4 + 10 * hash(i * 11) ** 1.6; const cs = Math.cos(an), sn = Math.sin(an); d += `M${f1(x)} ${f1(y - w)}L${f1(x + cs * l)} ${f1(y + sn * l)}L${f1(x)} ${f1(y + w)}A${f1(w)} ${f1(w)} 0 0 0 ${f1(x)} ${f1(y - w)}Z`; }
  for (let i = 0; i < 9; i++) { const born = hash(i * 13 + 4) * 0.5, u = (a - born) / 0.55; if (u <= 0 || u >= 1) continue; const an = Math.PI + (hash(i * 17) - 0.5) * 0.7, r = 90 + 760 * u, x = x0 + Math.cos(an) * r, y = y0 + Math.sin(an) * r, w = (40 + 90 * u) * (0.7 + 0.6 * hash(i)), al = Math.sin(Math.PI * u) * 0.2; const q = Array.from({ length: 8 }, (_, j) => { const b = j / 8 * 6.283, m = 0.75 + 0.5 * hash(i * 5 + j); return `${f1(x + Math.cos(b) * w * 1.6 * m)} ${f1(y + Math.sin(b) * w * 0.55 * m)}`; }); c += `<path d="M${q.join("L")}Z" fill="${foul}" stroke="${foul}" stroke-width="${f1(w * 0.3)}" stroke-linejoin="round" opacity="${f1(al * 100) / 100}"/>`; }
  return c + (d ? `<path d="${d}" fill="${E.tear}" stroke="${INK}" stroke-width="2" opacity=".9"/>` : "");
}
const bitten = (o) => ({ expr: "bite", ...o });
S[10] = (s, x, t) => {
  const { a, d } = loc(x, t);
  if (x.framing === "A") {
    const roar = Math.min(seg(a, 0, 0.15), 1), gust = seg(a, 0.08, 0.24), j = [10 * gust * Math.sin(a * 71) * (1 - 0.5 * a / d), 8 * gust * Math.cos(a * 59) * (1 - 0.5 * a / d)], fl = 0.08 * Math.sin(a * 41);
    return snoutFrame({ t: 3 + s, z: lerp(1.03, 1.0, seg(a, 0, 0.2)), at: [470, 1000], dx: j[0] - 95 * seg(a, 0, 0.2), dy: j[1], wind: -gust, stir: lin(a, 0.1, 1.5), sow: { open: lerp(0.12, 1, roar) + 0.04 * gust * Math.sin(a * 37), tilt: lerp(-9, 0, roar), ear: lerp(1, 0.2, roar), shake: gust, steam: 0, look: [-0.8, 0.25] },
      elin: { ...bitten(), tear: 0.85, wind: [-0.95 * gust + fl * gust, -0.18 * gust + fl * gust], bow: lerp(-3, -11, go(a, 0.08, 0.32)), shake: 0.6 * gust, hold: 1 }, over: ({ G }) => spray(a - 0.08, G.at.mouth ?? G.at.snout) });
  }
  const calm = seg(a, 0.25, 0.95), w = 1 - calm, R = WO.wood("EYES", { t: 4 + s, stir: lin(a, -0.9, 0.75), wind: -w }), fl = 0.1 * Math.sin(a * 33) * w;
  const e = PP.person("elin", { ...P3(V.EYES.people.elin), t: s, blink: 0, tear: 0.85, expr: { name: "bite", open: 1.4 }, wind: [-0.95 * w + fl, -0.15 * w + fl], shake: 0.5 * w + 0.12, hands: { L: { pose: "mouth" } } }), nose = e.at.nose, br = (b, sd, side) => { const u = (a - b) / 0.62; return u > 0 && u < 1 ? PP.breath({ x: nose[0] + side * 62, y: nose[1] + 14, dir: [side * 0.95, 0.12], u: u * 0.85, k: 250, a: 0.8, seed: sd }) : ""; };
  return push({ z: lerp(1.0, 1.05, a / d), at: [540, 900] }, R.back + e.svg + br(0.42, 4, 1) + br(0.92, 8, 1) + (R.front ?? "") + (R.light ?? ""));
};
S[11] = (s, x, t) => {
  const { a, d } = loc(x, t);
  if (x.framing === "A") {
    const em = lin(a, 0.02, 0.72), down = seg(a, 0.42, 1.02), rise = 1 - down;
    return burstFrame({ t: 6 + s, heal: seg(a, 0.72, 1.08), ember: 1 - seg(a, 0.1, 0.7), sow: rise > 0.012 ? { rise, open: 0.1 * (1 - down), tilt: -4, embers: wave(em, -1), steam: 0 } : null, elin: { expr: "bite", tear: 0.85, bow: -8, hands: { L: { pose: "mouth" }, R: null } } });
  }
  const b = x.bells[0] - (x.f0 ?? x.t0), out = go(a, 0.02, 0.42, 0.05), up = seg(a, b + 0.03, b + 0.16), R = WO.wood("EYES", { t: 9 + s, stir: 1 });
  const e = PP.person("elin", { ...P3(V.EYES.people.elin), y: 870, t: s, blink: 0, tear: 0.85, tearFrost: 0.6, expr: ex(a, [[0, "scared"], [0.12, "worried", 0.25], [b, "wideEyes", 0.15]]), look: [lerp(0.35, 0.1, up), lerp(0.9, -0.9, up)], pitch: lerp(lerp(4, 13, out), -4, up), wetR: 1, frostR: lerp(0.05, 1, seg(a, 0.2, d)), hands: { L: { at: [lerp(560, 640, out), lerp(1190, 1385, out)], pose: "flat", palm: "away", z: 0.9, aim: [0.12, -1] } } });
  return push({ z: lerp(1.0, 1.03, a / d), at: [560, 1100] }, R.back + e.svg + (R.front ?? "") + (R.light ?? ""));
};

// ---------------------------------------------------------------- 12: every window green, and no footprints
S[12] = (s, x) => {
  const b0 = x.bells[0] - x.t0, sw = clamp(WO.bellSwing(s - b0) + (s < b0 ? 1 : Math.max(0, 1 - (s - b0) / 0.2)) * WO.bellSwing(s + 0.35), -1, 1), R = WO.wood("FAR", { t: s, bell: sw, lit: 1 }), go1 = seg(s, -0.6, 1.75), stop = seg(s, 1.55, 1.85), q = [lerp(120, 262, go1), lerp(1320, 1220, go1), lerp(178, 154, go1)];
  const e = PP.person("elin", { x: q[0], y: q[1], k: q[2], t: s, yaw: lerp(150, 164, stop), headYaw: lerp(140, 148, stop), pitch: -4 * stop, pose: stop < 1 ? "walk" : "stand", step: (3.25 - 1.45 * (1 - go1)) % 1, frostR: 1, wetR: 1, light: { from: [640, 900], col: E.greenL, a: 0.3 } });
  return push({ z: lerp(1.08, 1.15, s / x.d), at: [560, 1010] }, R.back + e.svg + (R.front ?? "") + (R.light ?? ""));
};
// ---------------------------------------------------------------- 13, 15: through the keyhole
S[13] = (s, x) => {
  const bk = W(x, "L10", "backs,"), sm = W(x, "L10", "small."), open = go(s, 0.04, 0.42, 0.03), z = tk(s, [[bk - 0.1, 1.62], [bk + 0.75, 1.2], [sm - 0.35, 1.2], [sm + 0.35, 1.72]]), f = tk(s, [[bk - 0.1, [905, 985]], [bk + 0.75, [455, 940]], [sm - 0.35, [470, 940]], [sm + 0.35, [900, 985]]]), br = [3 * Math.sin(s * 2.1), 5 * Math.sin(s * 2.7)];
  return benchFrame({ t: s, turn: 0, bell: x.bell, ...cam(z, f, [540, 860]), mask: { m: 1, zoom: lerp(0.1, 1, open) * lerp(1.1, 1.16, s / x.d), shift: [br[0] + tk(s, [[bk - 0.1, 26], [bk + 0.75, -26], [sm - 0.35, -26], [sm + 0.35, 18]]), br[1]] } });
};
S[15] = (s, x) => {
  const b = x.bells[0] - x.t0, u = lin(s, b, b + CRANK), p = seg(s, b + CRANK + 0.1, x.d + 0.4), j = jolt(s, b, 0.25, 5);
  return benchFrame({ t: s, turn: u, crank: true, bell: x.bell, who: { ringer: { turn: 0 } }, ...cam(lerp(1.06, 1.17, p), [lerp(545, 560, p), 930], [540, 890]), mask: { m: 1, zoom: lerp(1.1, 1.2, p), shift: j }, over: () => (s > b ? drops([180, 640, 900, 860], s - b - 0.1, 22, 3, M.frostL) : "") });
};
// ---------------------------------------------------------------- 14: iron and wet wool
S[14] = (s, x) => {
  const b = x.bells[0] - x.t0, inn = go(s, -0.12, 0.26, 0.05), fr = lerp(0, 1, seg(s, 0.38, x.d + 0.15)), tr = jolt(s, b, 0.8, 5, 13), hit = jolt(s, 0.2, 0.25, 8, 9);
  const R = (q) => PP.gripRing({ ring: q.ring, t: s, frost: fr, wet: 1 }).svg;
  return ringFrame({ t: s, bell: x.bell, z: lerp(1.06, 1.16, s / x.d), at: [500, 1130], dx: hit[0], dy: hit[1], mid: (q) => `<g transform="translate(${f1(-330 * (1 - inn) + tr[0])} ${f1(540 * (1 - inn) + tr[1])})">${R(q)}</g>`, over: () => drops([380, 700, 700, 800], s - b, 10, 4) });
};
// ---------------------------------------------------------------- 16, 17: the faces she knows
function deadFace(who, a, d, o = {}) {
  const R = CH.church("FACE", { t: o.t ?? a }), [x, y, k] = V.FACE.people.who, p = YC.sitter(who, { x, y, k, view: "FACE", dead: 1, turn: 1, t: 0, ...(o.sit ?? {}) }), fl = 0.5 + 0.5 * Math.sin((o.t ?? a) * 7.3 + 1) * Math.sin((o.t ?? a) * 3.1);
  const id = uid("fs"), sh = `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset=".45" stop-color="${INK}" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity="1"/></linearGradient><rect x="-150" y="-150" width="1380" height="2220" fill="url(#${id})" opacity="${f1((0.1 + 0.16 * fl) * 100) / 100}"/>`;
  return push({ z: lerp(1.0, 1.035, a / d), at: [540, 900] }, all(R, p.svg + sh + drops([o.dx ?? 420, 1130, (o.dx ?? 420) + 90, 1160], a - 0.35, 4, 7 + (o.seed ?? 0), M.frostL, 900)));
}
S[16] = (s, x, t) => { const { a, d } = loc(x, t); return deadFace(x.framing === "B" ? "teacher" : "baker", a, d, { t: s, seed: x.framing === "B" ? 5 : 0 }); };
S[17] = (s, x, t) => {
  const { a, d } = loc(x, t); if (x.framing === "A") return deadFace("grandma", a, d, { t: s, seed: 9 });
  const R = CH.church("DOOR", { t: s }), p = PP.person("elin", DOOR_E({ yaw: 80, headYaw: 86, t: 0, idle: 0, hold: 1, blink: 0, tear: tk(a, [[0, 0.3], [0.2, 0.35], [0.95, 1]]), tearFrost: seg(a, 0.85, 1.3), expr: ex(a, [[0, "scared"], [0.1, "pleading", 0.5]]), wetR: 1, frostR: 0.8, hands: { L: { at: [R.at.ring[0] - 20, R.at.ringBottom[1]], pose: "fist", z: 0.35, aim: [0.8, -0.5] } } }));
  return push({ z: lerp(1.12, 1.24, a / d), at: [500, 930] }, all(R, "", p.svg + eyePatch(p.at, 400, 0.9)));
};
void mix;
export const HAS = Object.keys(S).map(Number);
export function draw(n, t, x) { PP.resetIds(); return S[n](x.s, x, t); }

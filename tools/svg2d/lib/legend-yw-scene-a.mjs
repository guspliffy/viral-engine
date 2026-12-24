// The empty seat: THE FILM, shots 1-17 (the impossible picture, the kitchen, the sow, who is in there) + the CUT, BENCH and RING pictures the whole film shares. SA (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   For SB:  import { cutFrame, benchFrame, ringFrame, eyePatch, ray, tk, ex, seg, go, ease, pulse, push, drops } from "./legend-yw-scene-a.mjs";      The mood is set by the board; YW.resetIds() too; PP.resetIds() is yours, once per frame.
//   EVERY FRAME takes a push: z, at: [x, y], dx, dy. Every `over` / `extra` may be svg or (q) => svg.
//   cutFrame(st) -> svg.   ONE camera for 1 and 32. Without options it IS frame 0 of the film. st = {
//     t, dead 1 | 0 (0: SEATS.day, warm), turn 0..1, crank (true = five jerks, YC.turnAll), bell 0..1, set: { ...CH.church("CUT") options, door 1 },
//     who: { baker: { ...sitter options }, .. }, all: { ...for everybody },  row: { ...only the plain people }
//     axel: svg (drawn between Grandma and the teacher),   elin: { ...merged over the stooping frame-0 call; `plain: true` = replace it } | svg | null,   over: (q) => svg on top of everything, q = { R, elin (her { svg, at }) } }
//   benchFrame(st) -> svg.   ONE camera for 3B 13 15 18 21 23 29A 30A 31. st = {
//     t, dead 1 | 0, turn, crank, u 0 full bench .. 1 the gap is there (default 0 dead, 1 alive), us: { teacher: .4 } own u per person, set: { ...CH.church("BENCH") options but mask },
//     who: { grandma: { ... } }, all: {} the four, row: {} the plain rows,   lookAt: [x, y] everybody's eyes go to this point (the cloud of 21)
//     mask: { m 0..1, shift: [x, y], zoom } | null      the KEYHOLE. It stands still while the push (z) moves the church behind it
//     axel: { front, hands } | svg,   on: svg lies on the plank (mitten),   over: (q) => svg before the post, light: (q) => svg on top (cloud), q = { R, S: { baker: sitter, .. } } }
//   ringFrame(st) -> svg.   14, 25, 28B. st = { t, bell, ang 0..25 the ring turns, crack 0..1, set: {}, hand: "grip" | "slip" | null, frost 0..1, wet, u (slipOut), handO: { ...PP.gripRing / slipOut options }, mid: (q) => svg goes into the gap (behind the jamb), over: (q) => svg, q = { R, ring } }
//   eyePatch(at, k, a)   the small green light on her face where the beam of the keyhole ends (at = person().at); never a ray at her eye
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
  return a > 0.01 ? `<path d="M${q.join("L")}Z" fill="${E.green}" stroke="${E.green}" stroke-width="${f1(0.05 * k)}" stroke-linejoin="round" opacity="${f1(a * 30) / 100}" style="mix-blend-mode:soft-light"/>` : "";
}
export function drops([x0, y0, x1, y1], t, n = 14, seed = 1, c = E.breath, fall = 1400) {
  if (t <= 0 || t > 1.6) return ""; let d = "", a = 1 - clamp((t - 1.1) / 0.5);
  for (let i = 0; i < n; i++) { const w = t - hash(seed + i * 3) * 0.35; if (w <= 0) continue; const x = lerp(x0, x1, hash(seed + i * 7)) + (hash(i * 5 + seed) - 0.5) * 60 * w, y = lerp(y0, y1, hash(seed + i * 11)) + fall * 0.5 * w * w, r = 2 + 5 * hash(i * 13 + seed) ** 2; d += `M${f1(x - r)} ${f1(y)}l${f1(r)} ${f1(-r * 1.2)}l${f1(r)} ${f1(r)}l${f1(-r * 0.8)} ${f1(r)}Z`; }
  return d ? `<path d="${d}" fill="${c}" opacity="${f1(a * 10) / 10}"/>` : "";
}

// ================================================================ the three shared pictures
const ELIN_CUT = () => ({ ...P3(V.CUT.people.elin), x: 238, yaw: 84, headYaw: 90, pose: "stoop", lean: 14, ground: 1470, expr: "scared", light: { from: V.CUT.keyhole, col: E.greenL, a: 0.35 } });
export function cutFrame(st = {}) {
  const t = st.t ?? 0, dead = st.dead ?? 1, turn = st.turn ?? 0, L = YP.SEATS[dead ? "night" : "day"], R = CH.church("CUT", { t, bell: st.bell ?? 0, ...(st.set ?? {}) }), base = { view: "CUT", dead, turn, crank: st.crank, t, ...(st.all ?? {}) }, q = [];
  for (const w of WHO) { const [x, y, k] = YP.seat("CUT", L[w], w); q.push([L[w], YC.sitter(w, { x, y, k, ...base, seatY: CH.CUT.seat(0, L[w])[1], floorY: CH.CUT.floor(0, L[w])[1], ...(st.who?.[w] ?? {}) }).svg]); }
  if (st.axel) q.push([YP.SEATS.day.gap, call(st.axel, R)]);
  for (const i of [1, 2, 3]) YC.rowSeats("CUT", i).forEach((s, u) => s.x - 0.62 * s.k < 1060 && q.push([u, YC.sitter(s.who, { ...s, ...base, ...(st.row ?? {}), floorY: CH.CUT.floor(i, u)[1] }).svg]));
  let e = null; if (st.elin !== null) e = typeof st.elin === "string" ? { svg: st.elin, at: {} } : PP.person("elin", st.elin?.plain ? st.elin : { ...ELIN_CUT(), ...(st.elin ?? {}) });
  const beam = dead && e?.at?.crown ? eyePatch(e.at, 158, 0.8 * (st.set?.beam ?? 1)) : "";
  return push(st, R.back + q.sort((a, b) => a[0] - b[0]).map((s) => s[1]).join("") + R.mid + (e?.svg ?? "") + beam + R.front + R.light + call(st.over, { R, elin: e }));
}
export function benchFrame(st = {}) {
  const t = st.t ?? 0, dead = st.dead ?? 1, turn = st.turn ?? 0, u = st.u ?? (dead ? 0 : 1), R = CH.church("BENCH", { t, bell: st.bell ?? 0, ...(st.set ?? {}), mask: 0 }), base = { view: "BENCH", dead, turn, crank: st.crank, t, ...(st.all ?? {}) }, S = {};
  for (const w of WHO) { const [x, y, k] = YP.seat("BENCH", YP.slide(w, st.us?.[w] ?? u), w), o = { x, y, k, ...base, seatY: V.BENCH.seatY, ...(st.who?.[w] ?? {}) }; if (st.lookAt && !o.look) o.look = YC.lookTo([x, y], st.lookAt); S[w] = YC.sitter(w, o); }
  const q = { R, S }, all = (f) => WHO.map((w) => S[w][f]).join(""), ax = st.axel ?? null, rows = { dead, turn, crank: st.crank, t, ...(st.lookAt ? { lookAt: st.lookAt } : {}), ...(st.row ?? {}) };
  const pic = R.back + [3, 2, 1].map((i) => YC.row("BENCH", i, rows).svg).join("") + all("back") + R.mid + call(st.on, q) + all("front") + (typeof ax === "string" ? ax : ax?.front ?? ax?.svg ?? "") + all("hands") + (ax?.hands ?? "") + call(st.over, q) + R.front + R.light + call(st.light, q);
  return push(st, pic) + (st.mask ? CH.keymask(st.mask.m ?? 1, st.mask.shift ?? 0, st.mask.zoom ?? 1) : "");
}
export function ringFrame(st = {}) {
  const t = st.t ?? 0, R = CH.church("RING", { t, bell: st.bell ?? 0, ringAng: st.ang ?? 0, crack: st.crack ?? 0, ...(st.set ?? {}) }), ring = R.at.ring, q = { R, ring }, o = { ring, t, frost: st.frost ?? 0, wet: st.wet, ...(st.handO ?? {}) };
  const h = st.hand === "grip" ? PP.gripRing(o).svg : st.hand === "slip" ? PP.slipOut({ ...o, u: st.u ?? 1 }).svg : "";
  return push(st, R.back + R.mid + h + call(st.mid, q) + R.front + call(st.over, q) + R.light);
}

// ================================================================ the shots
const S = {};
export const HAS = [];
export function draw(n, t, x) { PP.resetIds(); return S[n](x.s, x, t); }

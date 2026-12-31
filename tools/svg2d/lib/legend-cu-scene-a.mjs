// The footprints (Curupira): THE FILM, shots 1-5, 7, 9-16 (the warning, the gift, how easy it got, the night in the forest, the shot, the toes). SA (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   hits(shot, x) -> [{ t (board time), name }]: footfalls, heel, embers, landing hand, thumps, frogs that stop ... worked out from the SAME numbers as the picture (K[shot] below).
//   One function per framing takes a plain state: roots() 1 11 12A | printLow() 2 | treeDay() 3 4A | leavesHole() 4B | clear() 5 7 | giant() 9 | above() 10 | big() 12B | face() 12C | fall() 13 | eyes() 14 | search() 15A | near() 15B | toes() 16.
//   For SB (exported): ease seg tk ex go w8 (word times in shot seconds) shade puffs wisp fallPath.      PP.resetIds() is called here once per frame.
// All motion hangs on the words and beats of the kit, never on typed board times. Pure functions of their numbers: no random, no clock.
// ===================================================================
import * as CU from "./legend-cu-look.mjs";
import * as CP from "./legend-cu-plan.mjs";
import * as F from "./legend-cu-forest.mjs";
import * as CO from "./legend-cu-props.mjs";
import * as PP from "./legend-cu-people.mjs";
import { trail, print, smokeOf } from "./legend-cu-prints.mjs";
import { hunterHead } from "./folklore/cast/cu-heads.mjs";
import { it, footDown, giveArm, inward } from "./folklore/cast/curupira.mjs";
import { faceFull, inLeaves, hairOnly } from "./folklore/cast/curupira-head.mjs";
import { sparks } from "./folklore/cast/curupira-fire.mjs";
const { M, E, INK, clamp, lerp, mix, hash } = CU, V = CP.VIEWS, D2R = Math.PI / 180, r1 = (v) => Math.round(v * 10) / 10;
const LAMP = "#ffe0a0";

// ---------------------------------------------------------------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const lin = (t, a, b) => clamp((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K, f = ease) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const hz = (t, f, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
export const w8 = (x) => ({ w: (id, n) => x.word(id, n) - x.t0, ve: (id) => x.voEnd(id) - x.t0, at: (id) => x.at(id) - x.t0 });
const beat = (x, name) => x.beats.filter((b) => b[0] === name).map((b) => b[1] - x.t0);
const push = (z, at, body, dx = 0, dy = 0) => (z === 1 && !dx && !dy ? body : `<g transform="${CP.push(z, at, dx, dy)}">${body}</g>`);

// ---------------------------------------------------------------- small things
export const shade = (x, y, rx, ry = rx * 0.2, a = 0.42) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${INK}" opacity="${r1(a * 10) / 10}"/>`;
const dark = (a, col = E.hole) => (a > 0.004 ? `<rect x="-200" y="-200" width="1480" height="2320" fill="${col}" opacity="${a.toFixed(3)}"/>` : "");
// gun smoke: flat round shapes that grow, rise and thin out. age in seconds
export function puffs(x, y, age, r = 60, seed = 1, dir = [0.5, -0.6]) {
  if (age <= 0 || age > 1.6) return ""; const a = 0.6 * (1 - age / 1.6) ** 1.3, g = 1 - Math.exp(-age * 4); let s = "";
  for (let i = 0; i < 6; i++) { const q = hash(seed + i * 3.1), p = hash(seed + i * 7.7), R = r * (0.35 + 0.8 * g) * (0.55 + 0.6 * q), X = x + dir[0] * r * 2.4 * g * (0.4 + i * 0.22) + (p - 0.5) * r * 1.6 * g, Y = y + dir[1] * r * 2 * g * (0.3 + 0.8 * p) - 34 * age; s += `<ellipse cx="${r1(X)}" cy="${r1(Y)}" rx="${r1(R)}" ry="${r1(R * 0.86)}"/>`; }
  return `<g fill="${E.smoke}" opacity="${a.toFixed(2)}">${s}</g>`;
}
// a thread of breath or smoke along a way of points, thick in the middle, waving
export function wisp(P, w, a, t = 0, seed = 0) {
  if (a < 0.02) return ""; const L = [], R = [], N = 14, at = (u) => { const q = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), v = q - i, p = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - p[k]) * v + (2 * p[k] - 5 * b[k] + 4 * c[k] - d[k]) * v * v + (3 * b[k] - p[k] - 3 * c[k] + d[k]) * v ** 3)); };
  for (let i = 0; i <= N; i++) { const u = i / N, [x, y] = at(u), h = w * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.8 * (0.35 + 0.65 * u) * (1 - 0.35 * u), o = Math.sin(u * 7 - t * 2.4 + seed) * w * 0.8 * u; L.push([x, y - h / 2 + o]); R.unshift([x, y + h / 2 + o]); }
  return `<path d="${F.C([...L, ...R])}" fill="${E.smoke}" opacity="${a.toFixed(2)}"/>`;
}
// breath in cold air: a few flat round shapes that leave the mouth, grow and are gone. u 0..1
const breathPuff = (x, y, dx, dy, u, r = 40, a = 0.4) => { if (u <= 0 || u >= 1) return ""; const e = 1 - (1 - u) ** 2; let s = ""; for (let i = 0; i < 4; i++) { const q = 0.35 + 0.22 * i, R = r * (0.35 + 0.9 * e) * (1 - 0.14 * i); s += `<ellipse cx="${r1(x + dx * e * q * 1.4)}" cy="${r1(y + dy * e * q * 1.4 + (i % 2 ? 8 : -8) * e)}" rx="${r1(R * 1.25)}" ry="${r1(R * 0.8)}"/>`; } return `<g fill="${E.smoke}" opacity="${(a * Math.sin(Math.PI * u) ** 0.8).toFixed(2)}">${s}</g>`; };
const spark = (x, y, r, a = 1) => (a < 0.02 ? "" : `<g opacity="${a.toFixed(2)}"><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 2)}" fill="${E.ember}" opacity=".3"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${E.emberL}"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.5)}" fill="${E.emberCore}"/></g>`);
const feather = (x, y, l, ang) => { const c = Math.cos(ang), s = Math.sin(ang), q = (u, v) => `${r1(x + (u * c - v * s) * l)} ${r1(y + (u * s + v * c) * l)}`; return `<path d="M${q(-0.5, 0)}Q${q(-0.1, -0.26)} ${q(0.5, -0.02)}Q${q(0, 0.2)} ${q(-0.5, 0)}Z" fill="${M.birdL}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${q(-0.6, 0.02)}L${q(0.34, -0.02)}" stroke="${M.birdD}" stroke-width="2.4" fill="none"/>`; };
export const fallPath = (u) => u * u;                                                           // what falls gets faster
const gunMid = (cx, cy, ang, len, o = {}) => { const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R); return { ...CO.gun({ x: cx - c * 0.195 * len, y: cy + s * 0.195 * len, ang, len, ...o }), on: (u) => [cx + c * u * len, cy - s * u * len] }; };   // on(u): u from the middle, in lengths
const man = (o) => { const p = PP.person("hunter", o); if (typeof process !== "undefined" && process.env.SA_MISS) for (const [k, v] of Object.entries(p.miss ?? {})) if (v > 12) console.error("MISS", o.pose, k, Math.round(v)); return p; };
const HM = { x: 0, y: 0, k: 1 }, hd = (v, w) => { const [x, y, k] = V[v].people[w]; return { ...HM, x, y, k }; };
// the pale light of his lantern in the air, over the picture
const halo = (p, r, a = 0.5) => (p ? F.puff(p[0], p[1], r, r, E.lamp, a, "screen") : "");

// ================================================================ ROOTS: 1, 11, 12A
// its walk to the place behind him: from the left past his knee to under its feet. Heels lead, so every toe points LEFT, away from him.
const ROW = [[-3.2, -0.2], [-1.2, -0.24], [0.2, -0.2], [0.95, 0.12], [1.35, 0.76]];
const RELIEF = { name: "relief", open: 0.1, low: 0.12, bi: 0.06, bo: -0.002, ba: 0.022, mo: 0.06, mr: 0.5, mw: 0.86, ms: 0.4, ly: 0.35 };   // big enough for a phone: brows up, eyes half shut on the prints, mouth open, breathing out
const breathe = (t) => 0.5 + 0.5 * Math.sin(t * 2.2);
function roots(s) {
  const t = s.t, dk = s.duck ?? 0, cam = CP.cam(CP.CAMS.ROOTS), m = man({ ...hd("ROOTS", "hunter"), pose: "kneel", hat: 0.7, gun: "back", belt: true, t, lantern: { lit: 1 - 0.9 * dk, ...(s.lantern ?? {}) }, light: { from: [200, 1200], col: LAMP, a: 0.62 }, rim: s.fire > 0.05 ? mix(M.skin, E.flameO, clamp(s.fire * 1.1)) : null, ...s.man });
  const g = s.it ? it("stoop", { t, ...s.it }) : null, dx = s.itX ?? 0, T = trail("it", ROW, { cam, t, step: 0.78, off: 0.17, from: 1.2, wide: 1.45, len: 0.88, ...(s.prints ?? {}) });
  const face = g ? [g.at.face[0] + dx, g.at.face[1]] : [900, 700];
  const R = F.forest("ROOTS", { t, wind: s.wind, lamp: { at: m.at.flame, r: s.lampR ?? 760, a: (s.lamp ?? 1) * (1 - dk) }, lampY: 1560, ...(s.fire > 0.01 ? { fire: { at: s.fireAt ?? [face[0] + 40, face[1] - 40], a: s.fire }, fireY: 1500 } : {}) });
  const body = R.back + R.ground + (g ? `<g transform="translate(${r1(dx)} 0)" opacity="${s.itA ?? 1}">${g.light}</g>` : "") + T.svg + shade(m.at.chest[0] + 70, m.at.ground - 6, 300, 40, 0.45)
    + (g ? `<g transform="translate(${r1(dx)} 0)">${g.svg}</g>` : "") + (s.behind?.(g, m, dx) ?? "") + m.svg + T.smoke + (s.over?.(g, m, dx) ?? "") + halo(m.at.flame, 330, 0.46 * (s.lamp ?? 1) * (1 - dk)) + R.front + R.light + (dk > 0.01 ? dark(0.95 * dk) + T.svg + T.smoke + spark(m.at.flame[0], m.at.flame[1] + 14, 5, 0.8) : "");   // duck: his flame sinks to a point, only the prints are left
  return push(s.z ?? 1, s.at ?? [540, 860], body, s.dx, s.dy);
}
const K1 = (x) => ({ ember: 0.4, land: 1.15, look: 1.6 });
function s1(t, x) {
  const s = x.s, k = K1(x), u = x.u;
  const over = (g, m) => { const e = [m.at.crown[0] + 130, m.at.crown[1] - 90], a = lin(s, k.ember - 0.15, k.land), q = fallPath(a), px = e[0] + 24 * Math.sin(a * 5), py = lerp(e[1], m.at.ground + 6, q), H = s - k.land;
    const mo = g.at.mouth, ear = m.at.ear ?? [m.at.crown[0] + 60, m.at.crown[1] + 120], br = 0.55 + 0.45 * hz(s, 0.55, -1);
    void br; return [0, 1].map((i) => smokeOf(ear[0] + 96 - i * 44, ear[1] - 34 + i * 26, 210 - i * 50, -t * 1.2, 2 + i, 0.55 + 0.35 * hz(s, 0.55, -1 - i))).join("")
      + (s > k.ember - 0.15 && H < 0 ? spark(px, py, 9) : "") + (H >= 0 ? spark(px, m.at.ground + 6, 7 * Math.exp(-H * 2.2), Math.exp(-H * 1.5)) + (H < 1.6 ? smokeOf(px, m.at.ground + 4, 60 + 90 * ease(H), t, 5, 0.9 * Math.sin(Math.PI * clamp(H / 1.6))) : "") : "") + sparks({ from: [860, 1520], to: [g.at.crown[0] + 60, g.at.crown[1] + 40], t, n: 4, spread: 150, r: 5, seed: 3 }); };
  return roots({ t, fire: 1, lampR: 900, z: 1.03 + 0.05 * ease(u), at: [620, 880], dy: 36, prints: { upto: 4.5 }, it: { bend: 0.8 + 0.2 * ease(lin(s, 0, x.d - 0.3)), open: 0.15 + 0.85 * seg(s, 0.5, 2.3), head: { lit: { from: [250, 1400], a: 0.35 } } },
    man: { expr: RELIEF, bow: 3.2 * seg(s, 0.3, 1.05), headYaw: -42, pitch: tk(s, [[0, 13], [0.3, 11], [1.05, 18]]), look: tk(s, [[0, [-0.3, 1]], [k.look, [-0.3, 1]], [k.look + 0.12, [0.85, 0.5]]]), blink: Math.max(0, 1 - Math.abs(s - 1.05) / 0.09), tilt: 0 }, over });
}

// ================================================================ PRINTLOW: 2
const K2 = (x) => { const q = w8(x), on = q.w("L02", 5), b = q.w("L02", 6); return { heel: 0.5, sole: on + 0.12, lift: b, gone: Math.min(q.ve("L02") + 0.02, x.d - 0.42) }; };
function printLow(s) {
  const t = s.t, f = footDown({ t, u: s.u, wide: 1.6 }), R = F.forest("PRINTLOW", { t, fire: { at: [820, 260], r: 900, a: s.fire }, lamp: { at: [60, 900], r: 1000, a: 1 }, lampY: 1330 });
  const m = man({ x: -640, y: 300, k: 400, pose: "kneel", t, belt: true, lantern: { lit: 1 }, light: { from: [-900, 900], col: LAMP, a: 0.4 }, rim: mix(M.skin, E.flameO, 0.8 * s.fire), idle: 0.35 });
  return push(s.z, [560, 1180], R.back + R.ground + f.light + f.svg + f.smoke + shade(-50, 1506, 230, 34, 0.5) + m.svg + (s.over?.(f) ?? "") + R.front + R.light, s.dx, s.dy);
}
function s2(t, x) {
  const s = x.s, k = K2(x), u = tk(s, [[0, 0.02], [k.heel, 0.25], [k.sole - 0.62, 0.29], [k.sole, 0.45], [k.lift, 0.52], [k.lift + 0.2, 0.7], [k.gone, 1]], (v) => v * v * (3 - 2 * v) * 0.6 + v * 0.4);
  const over = (f) => { const p = f.at.print?.at?.mid ?? [560, 1180]; let o = ""; for (let i = 0; i < 9; i++) { const a = lin(s, k.lift + 0.05 + i * 0.05, k.lift + 0.42 + i * 0.05); if (a <= 0 || a >= 1) continue; const an = Math.PI * (0.06 + 0.88 * hash(i * 3.3)), D = 330 + 160 * hash(i), v = 1 - a * a; o += `<ellipse cx="${r1(p[0] + Math.cos(an) * D * v)}" cy="${r1(p[1] - Math.sin(an) * D * 0.8 * v + 30 * a)}" rx="${r1(13 - 4 * a)}" ry="${r1(11 - 4 * a)}" fill="${M.mudD}" stroke="${INK}" stroke-width="3.5"/>`; } return o; };   // the mud flies back INTO the print
  return printLow({ t, u, fire: 1, z: 1.16 + 0.03 * ease(x.u), dx: lerp(14, -26, ease(x.u)), dy: 150, over });
}

// ================================================================ TREEDAY: 3, 4A
const KD = V.TREEDAY.people.hunter[2], GL = 3.3 * KD;
function treeDay(s) {
  const t = s.t, R = F.forest("TREEDAY", { t, wind: s.wind ?? 0.35, hatch: s.hatch ?? 1 }), h = R.at.hatch;
  const m = man({ ...hd("TREEDAY", "hunter"), t, light: { from: [900, 300], col: "#fff4c0", a: 0.12 }, ...s.man }), a = s.arm ? giveArm({ t, ...s.arm }) : null, G = s.gun?.(a);
  const eyes = s.points > 0.01 ? [[-34, 0], [36, 8]].map(([dx, dy]) => `<ellipse cx="${h[0] + dx}" cy="${h[1] + dy}" rx="9" ry="${r1(10 * s.points)}" fill="${E.ember}" opacity=".45"/><ellipse cx="${h[0] + dx}" cy="${h[1] + dy}" rx="5" ry="${r1(6 * s.points)}" fill="${E.point}"/>`).join("") : "";
  return push(s.z ?? 1, s.at ?? [540, 960], R.back + R.ground + shade(m.at.chest[0] + 10, V.TREEDAY.ground + 30, 250, 44, 0.35) + (a ? a.back : "") + (s.let ? a.front : s.gunFree ? "" : (G?.svg ?? "") + (a?.front ?? "")) + R.front + eyes + m.back + m.front + (s.gunFree ? (G?.svg ?? "") + (s.let ? "" : a?.front ?? "") : "") + m.hands + R.light, s.dx, s.dy);
}
const K3 = (x) => { const q = w8(x); return { gun: q.w("L03", 5), take: q.w("L03", 7) + 0.1, down: 1.7, let: q.w("L03", 8) }; };
function s3(t, x) {
  const s = x.s, k = K3(x), low = seg(s, k.let + 0.1, x.d + 0.15), reach = seg(s, k.take - 0.5, k.take), u = s < k.let ? lin(s, 0.3, k.down) : 1 - 0.9 * seg(s, k.let + 0.05, x.d + 0.1);
  const P = [mixV([690, 900], [560, 1180], low), lerp(50, 62, low)], len = GL, on = gunMid(P[0][0], P[0][1], P[1], len, {}).on, rest = [[230, 1500], [500, 1480]];
  const hang = (S, to) => ({ at: mixV(rest[S], to, reach), z: 0.85, pose: reach > 0.55 ? "grip" : "relax", aim: reach > 0.55 ? [0.25, -1, 0] : [0, 1, 0.1], palm: "away" });
  const own = s >= k.take, gun = (a) => { if (own) return null; const g = a.at.grip; return gunMid(g[0], g[1] - 200 * (1 - ease(u)) ** 4, lerp(24, 50, seg(s, 0.3, k.down)), len); };
  return treeDay({ t, arm: { u, hand: [690, 900], x0: 755, y0: 350, bar: lerp(24, 50, seg(s, 0.3, k.down)), d: 40 }, gun, let: s >= k.let + 0.05, gunFree: own || reach > 0.5, points: seg(s, 2.2, 2.4), z: 1 + 0.05 * ease(x.u), at: [560, 820],
    man: { yaw: 40, basket: true, ...(own ? { gun: "hand", gunHand: "L", gunAng: P[1] } : {}), blink: Math.max(0, 1 - Math.abs(s - 0.75) / 0.09), pitch: tk(s, [[0, -9], [1.2, -15], [k.let, -15], [x.d, -6]]), expr: ex(s, [[0, "tired"], [k.gun - 0.25, "amazed", 0.3]]), look: tk(s, [[0, [0.6, -0.8]], [k.down, [0.6, -0.6]], [k.let, [0.6, -0.5]]]), hands: { L: { ...hang(0, on(-0.195)), ...(own ? { aim: [0.75, -0.6, 0.1], palm: "us" } : {}) }, R: hang(1, on(0.05)) } } });
}
function s4a(t, x) {
  const s = x.s, q = w8(x), hand = go(s, 0, 0.4);
  const m = { yaw: 34, gun: "hand", gunHand: "L", gunAng: 74, expr: "promise", blink: Math.max(0, 1 - Math.abs(s - 1.25) / 0.09), talk: x.talk("L04", t), pitch: -8 + 2.5 * hz(s, 0.5) + 5 * seg(s, q.w("L04", 5), q.ve("L04")), look: [0.6, -0.75], bow: 1.5 * seg(s, q.w("L04", 5), q.ve("L04")), hands: { R: { at: mixV([412, 1284], [385, 1262], hand), z: 0.62, aim: [-0.8, -0.35, 0], palm: "away", pose: "relax", swing: 30 } } };
  return treeDay({ t, z: 1.45 + 0.05 * ease(lin(t, x.f0, x.f1)), at: [120, 1060], points: 1, man: m });
}
// 4B: up in the leaves. It doesn't move. The leaves sway against the wind.
function s4b(t, x) {
  const f = t - x.f0, R = F.forest("LEAVES", { t: -t * 1.15, wind: 0.55 }), [hx, hy] = V.LEAVES.people.it;
  return push(1 + 0.045 * ease(f / (x.f1 - x.f0)), [hx, hy], R.back + inLeaves({ x: hx, y: hy, k: V.LEAVES.people.it[2], open: lerp(0.35, 1, seg(f, 0, 0.4)), throat: 0.3 + 0.7 * x.talk("L05", t), t, look: [-0.1, 0.4] }) + R.front + R.light);
}

// ================================================================ CLEAR: 5, 7
const FALLT = 0.34, birdAt = [[735, 1588], [585, 1634], [880, 1626], [655, 1668], [815, 1684]];
function clear(s) {
  const t = s.t, R = F.forest("CLEAR", { t, late: s.late ?? 0 }), m = man({ ...hd("CLEAR", "hunter"), x: 395, t, light: { from: [900, 200], col: "#fff4c0", a: 0.12 }, ...s.man }), g = m.at.ground, mz = m.at.muzzle;
  return push((s.z ?? 1) * 1.05, s.at ?? [540, 1050], R.back + R.ground + shade((m.at.footL[0] + m.at.footR[0]) / 2 + 14, g - 4, 170, 30, 0.42) + (s.behind ?? "") + m.svg + (s.shots ?? []).map((a, i) => (mz ? puffs(mz[0], mz[1], a - 0.07, 58, 3 + i * 5, s.smoke ?? [0.7, -0.5]) : "")).join("") + (s.front ?? "") + R.front + R.light, s.dx, s.dy);
}
// a bird that comes straight down and lies. a = seconds since it came into the picture
const falling = (a, [x, y], i = 0, k = 185) => { if (a < 0) return ""; const u = clamp(a / FALLT), b = Math.max(0, a - FALLT), hop = 14 * Math.exp(-b * 9) * Math.abs(Math.sin(b * 16)); return (u > 0.5 ? shade(x, y + 40, 90 * u, 14 * u, 0.35) : "") + CO.bird({ x: x + (1 - u) * 20, y: lerp(-160, y, fallPath(u)) - (b > 0 ? hop : 0), k, ang: lerp(70 + i * 9, [6, -8, 12, 170, -5][i % 5], ease(u ** 3)), fall: 1 - ease(b / 0.14), side: i % 2 ? -1 : 1, tone: i % 3 }).svg
  + (b > 0 && b < 0.5 ? [-1, 1].map((q) => `<ellipse cx="${r1(x + q * (60 + 130 * b))}" cy="${r1(y + 34)}" rx="${r1(20 + 40 * b)}" ry="${r1(9 + 10 * b)}" fill="${M.mudL}" opacity="${(0.55 * (1 - b / 0.5)).toFixed(2)}"/>`).join("") : ""); };
const lies = ([x, y], i) => falling(9, [x, y], i);
const drift = (a, x, y, i) => { if (a < 0) return ""; const u = clamp(a / 1.7), sw = Math.sin(a * 4.2 + i * 2); return feather(x + (i ? 70 : -60) + 46 * sw * (1 - u * 0.5), lerp(y - 330 - i * 90, y + 30 + i * 14, u), 56, 0.5 * sw + 0.2 + i); };
const K5 = (x) => { const b = beat(x, "bang")[0] ?? 0.57; return { bang: b, bird: b + 0.28, land: b + 0.28 + FALLT }; };
function s5(t, x) {
  const s = x.s, k = K5(x), a = s - k.bang, L = s - k.land;
  return clear({ t, z: 1 + 0.035 * ease(x.u), at: [540, 1100], shots: [a], behind: falling(s - k.bird, birdAt[0]), front: drift(L, 720, 1560, 0) + drift(L - 0.12, 720, 1540, 1), dy: a > 0 && a < 0.1 ? 7 : 0,
    man: { pose: "shootAway", phase: a < 0 ? 0 : clamp(a / 0.9), flash: x.hit("bang", 0.12), headYaw: tk(s, [[0, -46], [k.land, -46], [k.land + 0.22, 38]]), pitch: tk(s, [[0, -2], [k.land, -2], [k.land + 0.22, 20], [k.land + 0.62, 18], [k.land + 0.9, -4]]), look: tk(s, [[0, [-0.7, 0]], [k.land - 0.05, [-0.7, 0]], [k.land + 0.15, [0.5, 0.9]]]),
      expr: ex(s, [[0, "calm"], [k.land + 0.08, "amazed", 0.16], [k.land + 0.62, "laugh", 0.26]]), shake: seg(s, k.land + 0.75, k.land + 1), bow: 4 * seg(s, k.land, k.land + 0.25) } });
}
const K7 = (x) => { const b = beat(x, "bang"); return { bang: b, land: b.map((v) => v + 0.12 + FALLT) }; };
const HEAP = { x: 735, y: 1640, w: 460, seed: 4 };
function s7(t, x) {
  const s = x.s, k = K7(x), f0 = x.f0 - x.t0, f = s - f0, B = k.bang, fl = x.hit("bang", 0.12), jolt = B.some((b) => s >= b && s < b + 0.07) ? 7 : 0, A = B.map((b) => s - b);
  if (x.framing === "A") return clear({ t, late: 0.3, shots: [A[0]], dy: jolt, behind: falling(s - k.land[0] + FALLT, birdAt[0]), man: { pose: "shootAway", belt: true, phase: A[0] < 0 ? 0 : clamp(A[0] / 0.9), flash: fl, headYaw: tk(s, [[0.45, -40], [0.75, 34]]), pitch: tk(s, [[0.5, 0], [0.75, 17], [0.92, 11], [1.08, 19], [1.25, 14]]), look: [0.4, 0.8], expr: ex(s, [[0, "calm"], [0.7, "relief", 0.2]]) } });
  if (x.framing === "B") { const n = A[2] >= 0 ? A[2] : A[1]; return clear({ t, late: 0.65, shots: [A[1], A[2]], dy: jolt, behind: [0, 1, 2].map((i) => lies(birdAt[i], i)).join("") + falling(s - k.land[1] + FALLT, birdAt[3], 3) + falling(s - k.land[2] + FALLT, birdAt[4], 4), man: { pose: "shootAway", belt: true, phase: n < 0 ? 0 : clamp(n / 0.9), flash: fl, headYaw: -24, pitch: 2, expr: "laugh", shake: 0.45 } }); }
  const n = [A[5], A[4], A[3]].find((v) => v >= 0) ?? -1, H = CO.heap({ ...HEAP, h: 300 }), e = B[5] ?? 0, yn = seg(s, e + 0.3, e + 0.62), top = [[720, 1372], [810, 1408], [655, 1420]];
  return clear({ t, late: 1, z: 1 + 0.03 * ease(f / (x.d - f0)), shots: [A[3], A[4], A[5]], smoke: [-0.6, -0.6], dy: jolt, front: H.svg + [3, 4, 5].map((i, j) => falling(s - k.land[i] + FALLT, top[j], j, 200)).join(""),
    man: { pose: "shootShoulder", belt: true, phase: n < 0 ? 0 : clamp(n / 0.9), flash: fl, headYaw: 16, pitch: 20 - 24 * yn, roll: 5 * yn, look: [0.15, 1 - 0.8 * yn], expr: "easy", talk: yn * 0.9 * (1 - seg(s, x.d - 0.12, x.d + 0.1)), blink: yn > 0.6 ? 0.9 : 0 } });
}

// ================================================================ GIANT: 9
const HHM = 0.5;                                                                                  // his head in metres on this mud (k 130 where the plan has him)
const K9 = (x) => { const q = w8(x), wh = beat(x, "whistle")[0] ?? x.d - 1.3, frogs = [q.w("L11", 4), q.ve("L11") + 0.2, q.w("L11", 5)], stop = Math.min(q.ve("L11") + 0.3, wh - 0.5), steps = Math.round((0.2 + 0.67 * (stop - 0.15)) * 2) / 2; return { frogs, sees: [...frogs].sort((a, b) => a - b), whistle: wh, stop, steps, rate: (steps - 0.2) / (stop - 0.15) }; };   // steps = where his walk ends: both feet on the ground
const SEEN9 = [[768, 772, 118], [306, 772, 175], [372, 790, 250]];                              // deep between the trunks: where it stands when a frog stops, a little nearer every time [x, y, h]
function s9(t, x) {
  const s = x.s, k = K9(x), sw = s < k.stop - 0.3 ? s : k.stop - 0.15 - 0.15 * (1 - lin(s, k.stop - 0.3, k.stop)) ** 2, st = 0.2 + k.rate * sw, late = Math.max(0, s - k.stop + 0.1), calm = seg(s, k.stop - 0.2, k.stop + 0.1), wh = s >= k.whistle;
  CU.mood(x.mood); const cam = F.forest("GIANT", { t: 0, frogs: false }).at.cam, Y = 2.75 - 0.8 * sw, g = cam.project([0.05, Y, 0]), kk = HHM * g.s;
  const fz = k.frogs, still = (i) => seg(s, fz[i], fz[i] + 0.15), snapUp = go(s, k.whistle + 0.03, k.whistle + 0.16, 0.18);
  const o = { pose: "walk", step: st, yaw: 14, stride: 0.8, k: kk, x: g.x, y: 0, gun: "back", belt: true, t };
  const probe = man({ ...o, y: 900, step: 0.25 }), y = g.y - (probe.at.ground - 900), e = k.stop + 0.12, L = k.whistle - e;
  const m = man({ ...o, y, idle: 0.6 * (1 - calm), headYaw: tk(s, [[0, 14], [0.7, 30], [1.5, -14], [k.whistle, -14], [k.whistle + 0.16, 4]]), pitch: lerp(3, -15, snapUp), lantern: { hand: "R", lit: 1, tilt: 7 * Math.sin(sw * k.rate * 6.283) * (1 - calm) + 9 * Math.exp(-late * 5) * Math.sin(late * 9) * calm }, light: { from: [g.x + 200, 1200], col: LAMP, a: 0.4 }, blink: 0,
    look: tk(s, [[0, [0.3, 0.2]], [1.5, [-0.6, 0]], [e, [-0.6, 0]], [e + 0.12, [0.85, 0.05]], [e + 0.5 * L, [0.85, 0.05]], [e + 0.5 * L + 0.14, [-0.9, 0.05]], [k.whistle, [-0.9, 0.05]], [k.whistle + 0.12, [0.1, -0.9]]]), expr: ex(s, [[0, "listen"], [k.whistle + 0.03, "afraid", 0.12]]) });
  // behind him something burns between the trees, nearer whenever a frog stops. It is never seen walking, and at the whistle it is gone
  const n = wh ? -1 : k.sees.filter((v) => s >= v + 0.12).length - 1, P = SEEN9[n], since = n < 0 ? 0 : s - k.sees[n] - 0.12, a9 = Math.min(1, 0.35 + since * 8);
  const seen = P ? `<g opacity="${a9.toFixed(2)}">${F.puff(P[0], P[1] + P[2] * 0.25, P[2] * 0.7, P[2] * 1.1, E.emberD, 0.5)}<g opacity=".62">${hairOnly({ x: P[0], y: P[1] + P[2] * 0.1, h: P[2] * 1.9, t, near: 0.12, yaw: 10 })}</g>${[-1, 1].map((q) => `<circle cx="${r1(P[0] + q * P[2] * 0.095)}" cy="${r1(P[1] + q * P[2] * 0.012)}" r="${r1(2.6 + P[2] * 0.012)}" fill="${E.point}"/>`).join("")}${sparks({ from: [P[0], P[1] + P[2]], to: [P[0], P[1] - P[2] * 0.7], t, n: 5, spread: P[2] * 0.6, r: 2 + P[2] * 0.012, seed: 4 + n })}</g>` : "";
  const smoke = lin(s, 0.5, x.d - 0.2), R = F.forest("GIANT", { t, smoke, lamp: { at: m.at.flame, r: 720, a: 1 }, lampY: g.y + 10, ...(P ? { fire: { at: [P[0], P[1]], r: 260 + 60 * n, a: 0.55 * a9 }, fireY: 1130 } : {}),
    frogs: [{ sing: 1 - still(0), still: still(0), look: 0.2 * still(0) }, { sing: 1 - still(1), still: still(1), look: -0.9 * seg(s, fz[1] - 0.05, fz[1] + 0.2) }, { sing: 1 - still(2), still: still(2), look: -0.4 * still(2) }] });
  return push(1.06 + 0.04 * ease(x.u), [540, 1000], R.back + seen + R.ground + shade(m.at.chest[0] + 6, g.y + 2, kk * 1.25, kk * 0.2, 0.5) + m.svg + halo(m.at.flame, kk * 2.1, 0.5) + R.front + R.light);
}

// ================================================================ ABOVE: 10
const K10 = (x) => { const q = w8(x); return { left: q.w("L12", 3), so: q.w("L12", 4), straight: q.w("L12", 8), it: q.w("L12", 10), end: x.d }; };
const R10 = (x, s) => { const k = K10(x), a = Math.max(0, s - k.so), T = k.end - k.so, v = 2130 / (T - 0.35); return a < 0.7 ? v * a * a / 1.4 : v * (a - 0.35); };   // he runs: px from where he stood
function s10(t, x) {
  const s = x.s, k = K10(x), run = R10(x, s), wx = 330 + run, camX = clamp(tk(s, [[0, 0], [k.so, 0]]) + Math.max(0, wx + 330 * seg(s, k.so, k.so + 0.9) + 190 * seg(s, k.straight - 0.45, k.straight + 0.3) - 700), 0, 1520), P = ease(lin(s, k.straight + 0.2, k.it + 0.3)) * 0.35 + lin(s, k.straight + 0.2, k.it + 0.3) * 0.65;
  const turn = seg(s, k.so - 0.12, k.so + 0.22), look = seg(s, k.left - 0.5, k.left + 0.1), dir = lerp(lerp(150, 182, look), 360, turn), sx = wx - camX, R0 = [2120 - camX, 985];
  const g = R0[0] < 1500 ? it("top", { x: 0, y: 0, dir: 1, k: 0.95, t, phase: P * 1.999 }) : null, m = PP.topMan({ x: sx, y: 985, k: 112, dir, step: run / (112 * 3.3) + 0.06 * look, t, lamp: 1 }), lit = [sx + 40 * Math.cos(dir * D2R), 985];
  const R = F.forest("ABOVE", { t, camX, lamp: { at: lit, r: 460, a: 1 }, ...(g ? { fire: { at: [R0[0] + 60 * P, R0[1] - 60 * P], r: 640, a: 1 } } : {}) });
  const T = trail("it", [[-1, 0], [9.05, 0]], { cam: R.at.cam, t }), jog = run > 0 ? 5 * hz(run / 310, 2) : 0;
  return push(1.1, [540, 975], R.back + R.ground + T.svg + T.smoke + (g ? `<g transform="translate(${r1(R0[0] + 46 * P)} ${r1(R0[1] - 90 * P)}) rotate(${r1(lerp(-18, -42, seg(s, k.straight - 0.1, k.straight + 0.4)))})">${g.svg}</g>` : "") + m.svg + halo(lit, 300, 0.4) + R.front + R.light, 0, jog);
}

// ================================================================ 11, 12A
const K11 = (x) => { const q = w8(x), duck = q.ve("L13") - 0.05; return { ones: q.w("L13", 1), lead: q.w("L13", 2), him: q.w("L13", 5), safe: q.w("L13", 8), duck, there: Math.min(duck + 4 / 30, x.d - 0.3), wide: x.d - 0.3 }; };
const IT11 = { itX: 0, it: { bend: 0.75, open: 0.4, head: { lit: { from: [250, 1400], a: 0.35 } } } };                                            // as in frame 0. Nobody saw it walk
function s11(t, x) {
  const s = x.s, k = K11(x), here = s >= k.there, duck = here ? 0.5 * Math.exp(-(s - k.there) * 22) : lin(s, k.duck - 0.034, k.duck + 0.034), n = seg(s, 0, 0.4), sink = seg(s, k.ones + 0.35, k.lead + 0.35) * 0.45 + 0.55 * seg(s, k.safe - 0.35, k.safe + 0.2), low = go(s, k.ones - 0.12, k.ones + 0.42, 0.1);
  const fresh = s - k.ones - 0.3, flare = fresh < 0 ? 0 : Math.min(1, fresh * 9) * Math.exp(-fresh * 0.75), glow = (d, i) => lerp(i === 3 ? 0.5 + 0.5 * flare : 0.62, 1, here ? 1 : seg(s, k.him, k.safe) * 0.6);   // one of them burns up as if it were just made
  const fire = here ? 1 : 0.3 * seg(s, k.him, k.duck), after = Math.max(0, s - k.ones);
  const over = (g, m) => { const o = flare > 0.05 && !here ? sparks({ from: [690, 1560], to: [720, 1240], t, n: 7, spread: 120, r: 5.5 * Math.min(1, flare * 1.4), seed: 5 }) : ""; return o + (g ? sparks({ from: [860, 1520], to: [g.at.crown[0] + 60, g.at.crown[1] + 40], t, n: 5, spread: 170, r: 5, seed: 3 }) : ""); };
  return roots({ t, duck, fire: fire + 0.001, ...(here ? { ...IT11, lampR: 900 } : { fireAt: [900, 760] }), z: 1.03 * (1 + 0.08 * ease(x.u)), at: [560, 960], dy: 36, prints: { seed: 9, upto: 4.5, glow }, over,
    man: { bow: lerp(9, -3, n) + 6.5 * sink, lean: lerp(4, 0, n), pitch: tk(s, [[0, 0], [0.35, 7], [k.ones, 10], [k.ones + 0.4, 17], [k.lead + 0.2, 17], [k.him, 9], [k.safe - 0.2, 14], [k.safe + 0.25, 19]]), headYaw: tk(s, [[0, -34], [0.35, -44], [k.lead, -44], [k.lead + 0.4, -66], [k.him, -66], [k.safe, -42]]),
      lantern: { lit: 1 - 0.92 * duck, tilt: 15 * Math.exp(-s * 1.6) * Math.sin(s * 6 + 1.2) + 13 * Math.exp(-after * 1.5) * Math.sin(after * 5.4) * (after > 0 ? 1 : 0) }, hands: { L: { at: mixV([196, 1186], [226, 1250], low), z: 0.5, aim: [-0.75, 0.5, 0.2], palm: "down", pose: "grip", swing: 20, over: false } },
      look: tk(s, [[0, [-0.5, 0.2]], [k.ones - 0.1, [-0.4, 0.5]], [k.ones + 0.1, [-0.3, 1]], [k.lead + 0.1, [-0.3, 1]], [k.lead + 0.5, [-0.95, 0.45]], [k.safe - 0.2, [-0.3, 1]], [k.wide, [-0.3, 1]], [k.wide + 0.1, [0.9, 0.1]]]), expr: ex(s, [[0, "listen"], [k.lead, "calm", 0.3], [k.him + 0.3, RELIEF, 0.4], [k.wide, "horror", 0.1]]), blink: Math.max(0, 1 - Math.abs(s - k.safe - 0.12) / 0.1) } });
}
function s12a(t, x) {
  const f = t - x.f0, L = x.f1 - x.f0, u = seg(f, 0.02, 0.26);
  return roots({ t, fire: 0.95, fireAt: [900, 720], ...IT11, lampR: 900, z: 1.112 + 0.03 * ease(f / L), at: [560, 960], dy: 36, prints: { seed: 9, upto: 4.5 },
    man: { yaw: lerp(-48, -34, u), headYaw: lerp(-48, 42, u), pitch: lerp(12, -14, u), roll: 6 * Math.sin(Math.PI * u), bow: 3 - 8 * u, look: [0.9, lerp(0.2, -0.7, u)], blink: Math.sin(Math.PI * clamp(f / 0.16)) * 0.9, expr: ex(f, [[-1, "dread"], [0.1, "terror", 0.14]]), lantern: { lit: 1, tilt: -16 * u * Math.exp(-f * 2) }, hands: { L: { at: mixV([226, 1250], [206, 1196], u), z: 0.5, aim: [-0.75, 0.5, 0.2], palm: "down", pose: "grip", swing: 20, over: false } } } });
}
// ================================================================ 12B BIG, 12C FACE
function s12b(t, x) {
  const f = t - x.f0, L = x.f1 - x.f0, u = f / L, land = f - L * K12.land, j = land > 0 && land < 0.2 ? 10 * (1 - land / 0.2) * Math.cos(land * 40) : 0, g = it("big", { u, t, head: { jaw: 0.85, lod: 2 } }), R = F.forest("BIG", { t, fire: { at: [540, 760], r: 1000, a: 1 } });
  const m = man({ x: 540, y: 1660, k: 170, pose: "back", yaw: 178, t, gun: "back", belt: true, bow: -4, rim: E.flameO, light: { from: [100, 1500], col: LAMP, a: 0.2 } }), hush = `<g>${m.svg}</g>`;
  return push(1 + 0.05 * ease(u), [540, 800], R.back + R.ground + g.light + g.svg + sparks({ from: [540, 1540], to: [540, 560], t, n: 12, spread: 330, r: 7, seed: 2 }) + R.front + R.light + hush, 0, j);
}
const K12 = { land: 0.62 };
function s12c(t, x) {
  const f = t - x.f0, L = x.f1 - x.f0, z = f < 0.15 ? lerp(0.9, 1.06, ease(f / 0.15)) : lerp(1.06, 1.14, ease((f - 0.15) / (L - 0.15))), R = F.forest("FACE", { t, fire: { at: [540, 900], r: 900, a: 1 } });
  return push(1.08, [540, 900], R.back + R.ground) + push(z, [540, 900], faceFull({ t, u: ease(f / 0.5), jaw: lerp(0.7, 1, seg(f, 0, 0.28)), look: [0, 0.15], lit: { from: [540, 1900], a: 0.4 }, lod: 3 }), f < 0.25 ? 6 * Math.sin(f * 60) : 0) + R.front + sparks({ from: [540, 1980], to: [540, 420], t, n: 16, spread: 520, r: 9, seed: 6 }) + R.light;
}

// ================================================================ FALL: 13
const K13 = (x) => ({ fall: 0.45, lampLand: 0.62, bang: beat(x, "bang")[0] ?? x.d - 1.2 });
function s13(t, x) {
  const s = x.s, k = K13(x), B = x.framing === "B" || s >= k.bang + 0.062, a = Math.max(0, s - k.bang), u = lerp(0.2, 1, lin(s, 0, k.fall) ** 1.25), hit = Math.max(0, s - k.fall), jolt = hit > 0 ? 15 * Math.exp(-hit * 9) * Math.cos(hit * 38) : 0, near = lerp(0.3, 1, lin(s, 0.25, k.bang)), flash = s >= k.bang - 0.002 && s < k.bang + 0.062;
  const lu = lin(s, 0.06, k.lampLand), roll = seg(s, k.lampLand, 1.25), LX = lerp(700, 560, lu) + 90 * roll, LY = lerp(1230, 1670, lu * lu) - 240 * Math.sin(Math.PI * lu) * (1 - lu), tilt = lerp(-20, 82, lu) + 16 * Math.sin(roll * 3.1), lit = lerp(1, 0.32, seg(s, 0.3, 1.5)) * (B ? 0.75 * (1 + 0.12 * hz(t, 3.1)) : 1);
  const lamp = CO.lantern({ x: LX, y: LY, k: 175, lit, t, tilt }), fl = lamp.at.flame, fire = B ? 0 : lerp(0.35, 1, near) * seg(s, 0.1, 0.5), hx = lerp(860, 760, near), hy = lerp(690, 700, near), come = seg(s, 0.22, 0.5);
  const R = F.forest("FALL", { t, lamp: { at: fl, r: 480, a: 0.8 * lit }, lampY: 1640, ...(fire ? { fire: { at: [hx, hy], r: 820, a: fire }, fireY: 1500 } : {}) });
  const m = man({ ...hd("FALL", "hunter"), pose: "fallBack", phase: u, belt: true, t, hat: B || flash ? false : undefined, expr: ex(s, [[0, "terror"], [k.bang + 0.5, "dread", 0.4]]), look: [0.8, -0.5], flash: flash ? 1 : 0, idle: 1, bow: a > 0 ? 3 * Math.exp(-a * 5) : 1.2 * hz(s, 1.3) * seg(s, 0.6, 1) - 7 * Math.exp(-hit * 7) * Math.sin(hit * 16) * (hit > 0 ? 1 : 0), light: { from: [900, 1600], col: LAMP, a: 0.25 }, rim: fire ? E.flameO : null, shake: B ? 0 : 0.12 });
  const hush = B ? 0.72 : 0.22 * seg(s, 0.1, 0.8), hair = B || come <= 0 ? "" : `<g opacity="${come.toFixed(2)}">${hairOnly({ x: hx, y: hy, h: 500, t, near, yaw: -28, look: [-0.6, 0.6] })}</g>`;
  const mist = B ? [0, 1].map((i) => breathPuff(m.at.mouth[0] + 22, m.at.mouth[1] - 8, 130, -120, (a - 0.14 - i * 0.6) / 0.62, 44, 0.34)).join("") : "";
  const thread = B ? smokeOf(hx, hy + 260, 420 + 160 * ease(a), t, 4, 0.95 * (1 - 0.5 * clamp(a / 1.4))) : "", js = flash ? 10 : 0;
  let mudUp = ""; if (hit > 0 && hit < 0.75) for (let i = 0; i < 15; i++) { const v = 0.5 + 0.5 * hash(i * 3.7), an = Math.PI * (0.1 + 0.8 * hash(i * 1.9)), px = 400 + 190 * (hash(i * 5.3) - 0.5) * 2 + Math.cos(an) * 520 * v * hit, py = 1580 - Math.sin(an) * 900 * v * hit + 1500 * hit * hit, r = 8 + 12 * hash(i * 2.3); if (py < 1600) mudUp += `<ellipse cx="${r1(px)}" cy="${r1(py)}" rx="${r1(r)}" ry="${r1(r * 1.25)}" fill="${M.mudL}" stroke="${INK}" stroke-width="3.5"/>`; }   // he lands: mud flies
  if (flash) return push(1.03, [540, 960], `<rect x="-200" y="-200" width="1480" height="2320" fill="${E.flash}"/>` + `<g style="mix-blend-mode:multiply" opacity=".28">${R.back}</g>` + m.svg, js, -js);
  return push(1 + 0.05 * ease(lin(s, 0, k.bang)), [500, 1000], R.back + R.ground + dark(hush) + hair + (fire ? sparks({ from: [hx, 1540], to: [hx, hy - 120], t, n: 10, spread: 260, r: 6, seed: 8 }) : "") + thread + shade(430, 1586, 420, 40, 0.5) + m.svg + mudUp + (B ? dark(0.34) : "") + lamp.svg + halo(fl, 330 * lit + 60, 0.55) + mist + R.light, 0, jolt);
}

// ================================================================ EYES: 14
const K14 = (x) => { const q = w8(x); return { papa: q.w("L15", 0), wait: q.w("L15", 1) }; };
function s14(t, x) {
  const s = x.s, k = K14(x), [hx, hy, kk] = V.EYES.people.hunter, R = F.forest("EYES", { t, lamp: { at: [540, 1500], r: 900, a: 0.5 } }), wide = seg(s, k.wait, k.wait + 0.22), br = 5 * hz(s, 0.42) * (1 - 0.8 * seg(s, k.papa, k.papa + 0.1));
  const look = tk(s, [[0, [-0.25, 0.25]], [0.35, [-0.25, 0.25]], [0.5, [0.3, 0.1]], [k.papa, [0.3, 0.1]], [k.papa + 0.08, [0, 0]]]), h = man({ pose: "stand", legs: false, belt: false, idle: 0.3, bow: 3, x: hx, y: hy + br - 6 * wide, k: kk * (1 + 0.035 * ease(x.u)), yaw: 6, headYaw: 6, pitch: 3 - 3 * wide, hat: false, t, expr: ex(s, [[0, "relief"], [k.papa, "listen", 0.12], [k.wait, "horror", 0.2]]), look, blink: s < k.papa ? Math.max(0, 1 - Math.abs(s - 0.42) / 0.1) : 0, tear: 0.32 * seg(s, k.wait + 0.5, x.d - 0.3), light: { from: [900, 1500], col: LAMP, a: 0.2 } });
  const id = CU.uid("e"), fk = 1 + 0.03 * hz(t, 2.3) + 0.02 * hz(t, 3.7), cx = 540, cy = hy + 60;
  const veil = `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r1(620 * fk)}" gradientTransform="translate(${cx} ${cy}) scale(.9 1.34) translate(${-cx} ${-cy})"><stop offset="0" stop-color="${E.lamp}" stop-opacity=".12"/><stop offset=".34" stop-color="${E.hole}" stop-opacity=".14"/><stop offset=".5" stop-color="${E.hole}" stop-opacity=".56"/><stop offset=".72" stop-color="${E.hole}" stop-opacity=".84"/><stop offset=".9" stop-color="${E.hole}" stop-opacity=".98"/><stop offset="1" stop-color="${E.hole}"/></radialGradient></defs><rect x="-200" y="-200" width="1480" height="2320" fill="url(#${id})"/>`;
  return R.back + R.ground + h.svg + veil + F.puff(540, 1700, 520, 330, E.lamp, 0.26 * fk, "screen") + CO.lantern({ x: 540, y: 1520, k: 250, lit: 0.8 * fk, t }).svg + halo([540, 1750], 260, 0.34 * fk) + R.light;
}

// ================================================================ SEARCH 15A, near 15B
const K15 = (x) => { const q = w8(x); return { left: q.w("L16", 0), right: q.w("L16", 1), nobody: q.at("L17"), missed: q.w("L17", 9) }; };
function s15a(t, x) {
  const s = x.s, k = K15(x), L = x.f1 - x.f0, sweep = tk(s, [[0, -0.3], [k.left + 0.06, -1], [k.right - 0.14, -0.9], [k.right + 0.24, 0.5], [k.nobody - 0.05, 0.4], [k.nobody + 0.62, -1], [Math.max(k.nobody + 0.9, L), 0.2]]), crawl = seg(s, k.nobody + 0.1, k.nobody + 0.85), rock = Math.sin(Math.PI * crawl);
  const [hx, hy, kk] = V.SEARCH.people.hunter, lampAt = [hx - 208 + 172 * sweep - 40 * crawl, 1236 - 74 * sweep * sweep + 26 * Math.max(0, sweep)], zoom = 1.12 + 0.05 * ease(s / L);   // the lantern swings in a wide low bow over the mud
  const m = man({ x: hx + 34 * sweep - 52 * crawl, y: hy + 12 * crawl - 8 * rock, k: kk, pose: "allFours", step: 0.5 * crawl, t, hat: false, yaw: -52, bow: -16 + 3 * rock, lean: 3 * sweep, gun: "back", belt: true, headYaw: -22 + 62 * sweep, pitch: 10, look: [sweep, 0.6], expr: "search", talk: x.talk("L16", t), lantern: { lit: 1, tilt: 7 * Math.cos(s * 5.5) }, hands: { L: { at: lampAt, z: 1.1, pose: "grip", aim: [-0.4, 0.4, 0.6], palm: "down", pole: [0.2, 1, -0.2] } }, light: { from: [200, 1200], col: LAMP, a: 0.42 } });
  const R = F.forest("SEARCH", { t, lamp: { at: m.at.flame, r: 900, a: 1 }, lampY: 1500 });
  return push(zoom, [560, 1130], R.back + R.ground + shade(hx + 130, m.at.ground - 4, 330, 44, 0.5) + m.svg + halo(m.at.flame, 380, 0.5) + R.front + R.light);
}
function s15b(t, x) {
  const f = t - x.f0, L = x.f1 - x.f0, sl = seg(f, 0, 0.9), lampAt = [lerp(1050, 820, sl), lerp(1500, 1180, sl)], R = F.forest("PRINTLOW", { near: true, t, lamp: { at: lampAt, r: 1050, a: 1 } });
  const p = print("it", { cam: R.at.cam, pos: [0, 0], toes: 128, foot: "R", glow: 1, t, deep: true }), b = p.at.ball, h = p.at.heel, bl = [lerp(b[0], h[0], 0.22), lerp(b[1], h[1], 0.22)];
  let em = ""; for (let i = 0; i < 12; i++) { const q = (f * 0.55 + hash(i * 2.7)) % 1, an = hash(i * 5.1) * 6.283, c = [lerp(p.at.toe[0], h[0], hash(i * 9.3)), lerp(p.at.toe[1], h[1], hash(i * 9.3))], D = 120 + 210 * (1 - ease(q)); em += spark(c[0] + Math.cos(an) * D, c[1] + Math.sin(an) * D, 6 + 3 * hash(i), Math.sin(Math.PI * q)); }   // embers crawl back INTO the edge
  const hot = K15(x).missed - (x.f0 - x.t0) - 0.06, hu = seg(f, 0.75, 1.45), back = go(f, hot, hot + 0.2, 0.14), shy = 4 * hz(f, 5) * hu * (1 - back), hand = [lerp(1130, bl[0] + 112, hu) + 270 * back + shy, lerp(1560, bl[1] + 74, hu) + 235 * back], m = man({ x: hand[0] + 575, y: hand[1] + 40, k: 330, pose: "stand", yaw: -40, t, hat: false, legs: false, bow: 22, hands: { L: { at: hand, z: 1.6, pose: "flat", aim: [-0.75, -0.65, 0], palm: "away", swing: 40 } }, light: { from: [700, 1100], col: LAMP, a: 0.45 } });
  return push(1.02 + 0.05 * ease(f / L), [bl[0], bl[1]], R.back + R.ground + p.svg + CO.bullet({ x: bl[0], y: bl[1], k: 120, ang: 128, glow: 1, t }).svg + em + p.smoke + shade(hand[0] - 20, hand[1] + 46, 100 * hu, 40 * hu, 0.35) + m.svg + R.front + R.light);
}

// ================================================================ TOES: 16
const K16 = (x) => { const q = w8(x); return { toes: q.w("L18", 2), came: q.w("L18", 6), end: x.d }; };
function s16(t, x) {
  const s = x.s, k = K16(x), cam = CP.cam(CP.CAMS.TOES), [hx, hy, kk] = V.TOES.people.hunter, along = seg(s, k.toes, k.came - 0.1), up = seg(s, k.came, x.d - 0.05);
  const p = print("it", { cam, pos: [-0.15, 0], toes: 122, foot: "R", glow: 1, t, deep: true }), bl = [lerp(p.at.ball[0], p.at.heel[0], 0.25), lerp(p.at.ball[1], p.at.heel[1], 0.25)];
  const m = man({ x: hx, y: hy - 26 * up, k: kk, pose: "allFours", yaw: -8, headYaw: lerp(-14, -34, Math.max(0.35 * along, up)), pitch: lerp(20, -8, up), roll: -4 * up, hat: false, t, gun: "back", belt: true, step: 0, expr: ex(s, [[0, "search"], [k.toes, "listen", 0.3], [k.came, "dread", 0.35]]), look: tk(s, [[0, [-0.15, 1]], [k.toes, [-0.15, 1]], [k.came - 0.1, [-0.75, 0.55]], [x.d - 0.15, [-0.85, -0.7]]]), blink: Math.max(0, 1 - Math.abs(s - 0.5) / 0.09), light: { from: [900, 1500], col: LAMP, a: 0.3 }, rim: E.flameO,
    hands: { R: { at: [806, 1640], z: 1.35, pose: "flat", aim: [-0.15, 0.5, 0.8], palm: "down", swing: 12, over: false } } });
  const lan = CO.lantern({ x: 990, y: 1424, k: 232, lit: 1, t });   // it stands on the mud beside his planted hand
  const R = F.forest("TOES", { t, lamp: { at: [950, 1520], r: 760, a: 0.9 }, fire: { at: [430, 1300], r: 560, a: 0.4 } });
  return push(1 + 0.07 * ease(x.u), [hx - 40, hy], R.back + R.ground + shade(hx, 1240, 420, 70, 0.5) + m.svg + p.svg + CO.bullet({ x: bl[0], y: bl[1], k: 74, ang: 122, glow: 1, t }).svg + p.smoke + shade(990, 1736, 124, 24, 0.5) + lan.svg + halo(lan.at.flame, 300, 0.45) + R.front + R.light);
}

// ================================================================ the film
// the opening never holds one picture longer than 2.5 s: 2A = close on the heel that stamps down, 2B = the whole foot, its toes behind; 3B = close on the hands that take the gun
const near = (g, z, [cx, cy], [tx, ty]) => `<g transform="translate(${r1(tx)} ${r1(ty)}) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${g}</g>`;
const s2cut = (t, x) => (x.framing === "A" ? near(s2(t, x), 2.05 + 0.1 * ease(x.s / 1.8), [250, 1250], [470, 1130]) : s2(t, x));
const s3cut = (t, x) => (x.framing === "B" ? near(s3(t, x), 1.85 + 0.08 * ease(lin(t, x.f0, x.f1)), [560, 960], [540, 1010]) : s3(t, x));
const SHOTS = { 1: s1, 2: s2cut, 3: s3cut, 4: (t, x) => (x.framing === "B" ? s4b : s4a)(t, x), 5: s5, 7: s7, 9: s9, 10: s10, 11: s11, 12: (t, x) => ({ A: s12a, B: s12b, C: s12c })[x.framing ?? "C"](t, x), 13: s13, 14: s14, 15: (t, x) => (x.framing === "B" ? s15b : s15a)(t, x), 16: s16 };
export const HAS = Object.keys(SHOTS).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOTS[shot]?.(t, x) ?? ""; }
// footfalls of a walk / run whose step runs from a to b (1 = two footfalls, one at every half); at(step) -> seconds
const falls = (a, b, at, name) => { const L = []; for (let i = Math.ceil(a * 2 - 1e-9); i <= b * 2; i++) L.push([at(i / 2), name]); return L; };
const HITS = {
  1: (x) => { const k = K1(x); return [[k.ember, "ember-off"], [k.land, "ember-land"], [1.0, "breath-out"], [2.3, "claw-open"]]; },
  2: (x) => { const k = K2(x); return [[k.heel, "heel"], [k.sole, "sole"], [k.lift, "foot-lift"], [k.lift + 0.45, "mud-in"], [k.gone, "print"]]; },
  3: (x) => { const k = K3(x); return [[0.3, "leaves"], [k.down, "arm-stop"], [k.take, "grab"], [k.let + 0.05, "claw-open"], [2.3, "eyes"]]; },
  4: (x) => { const f = T4(x); return [[0.3, "hand-heart"], [f, "leaves"], [f + 0.4, "mouth-open"]]; },
  5: (x) => { const k = K5(x); return [[k.bang, "bang"], [k.bird, "bird-fall"], [k.land, "thump"], [k.land + 0.75, "laugh"]]; },
  7: (x) => { const k = K7(x); return [...k.bang.map((b) => [b, "bang"]), ...k.land.map((b) => [b, "thump"]), [(k.bang[5] ?? 3) + 0.35, "yawn"]]; },
  9: (x) => { const k = K9(x); return [...k.frogs.map((f, i) => [f, "frog-stop-" + "LMR"[i]]), ...k.sees.map((f, i) => [f + 0.12, "glow-" + (i + 1)]), ...falls(0.2, k.steps, (p) => (p >= k.steps - 1e-6 ? k.stop - 0.08 : (p - 0.2) / k.rate), "step"), [k.stop, "still"], [k.whistle, "whistle"], [k.whistle + 0.16, "head-up"]]; },
  10: (x) => { const k = K10(x), L = [[k.so, "turn"]]; for (let s = k.so, n = 0; s < x.d; s += 1 / 120) { const q = Math.floor(R10(x, s) / (112 * 1.65)); if (q > n) { n = q; L.push([s, "run"]); } } return [...L, [k.straight + 0.2, "it-step"], [(k.straight + k.it) / 2 + 0.25, "it-heel"], [k.it + 0.3, "it-gone"]]; },
  11: (x) => { const k = K11(x); return [[0, "stop"], [0.35, "kneel"], [k.ones, "lantern-swing"], [k.ones + 0.3, "print-flare"], [k.safe, "breath-out"], [k.duck, "duck"], [k.there, "there"], [k.wide, "eyes-wide"]]; },
  12: (x) => { const [b, c] = F12(x); return [[0.02, "whip"], [b, "reveal"], [b + (c - b) * K12.land, "hand-land"], [c, "face"], [c + 0.28, "jaw"]]; },
  13: (x) => { const k = K13(x); return [[0.05, "lantern-off"], [k.fall, "body-land"], [k.lampLand, "lantern-land"], [0.95, "lantern-roll"], [k.bang, "bang"], [k.bang + 0.14, "breath"], [k.bang + 0.74, "breath"]]; },
  14: (x) => { const k = K14(x); return [[k.papa + 0.06, "eyes-stop"], [k.wait, "eyes-wide"]]; },
  15: (x) => { const k = K15(x), f = F15(x); return [[k.left, "turn"], [k.right - 0.05, "turn"], [k.nobody + 0.45, "crawl"], [k.nobody + 0.82, "crawl"], [f, "print"], [f + 0.3, "bullet"], [f + 1.45, "hand-stop"], [k.missed - 0.06, "hand-back"]]; },
  16: (x) => { const k = K16(x); return [[k.toes, "eyes-move"], [k.came, "head-up"]]; },
};
// where the framings of a shot change, in shot seconds, from any moment of it: the last framing starts at x.cuts (board) or is worked out from the words
const cut = (x, i, z) => (x.framings ? x.framings[i][1] - x.t0 : z);
const T4 = (x) => cut(x, 1, w8(x).at("L05") - 0.395), F12 = (x) => [cut(x, 1, 0.4666), cut(x, 2, 1.2666)], F15 = (x) => cut(x, 1, w8(x).w("L17", 7) - 0.135);
export function hits(shot, x) { return (HITS[shot]?.(x) ?? []).filter((h) => h[0] >= -1e-9 && h[0] < x.d).map(([s, name]) => ({ t: x.t0 + s, name })).sort((a, b) => a.t - b.t); }

// Say "black" (the Karakoncolos): THE FILM, shots 1-14 + the FRONT picture the first and the last scene share. SA (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, weather, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   For SB:  import { frontFrame, breath, tk, seg, ease, ex, soft3 } from "./legend-kk-scene-a.mjs";      KK.resetIds() is the board's, PP.resetIds() yours, once per frame.
//   frontFrame(st) -> svg.  ONE camera for 1 8 9 10 (lane) and 28 29 (room). Without options it is frame 0 of the film. st = {
//     t, fire: true = the room FIRE + the shawled creature (slide 0..1 in kara), else the lane + "over"
//     set: { ...options of lane() / room() }      z, at [x, y], dx, dy      push of the whole picture about a point (default [540, 900])
//     kara: { lift, open, look, listen, past, slide, ... }      merged into kara(); x y = KP FRONT unless given      kshift [dx, dy]: only its head and body move, the comb stays
//     comb: [dx, dy]      the comb hand alone is moved (pulled through her hair)      gul: { expr, look, talk, tear, ... }      merged into PP.bust() (dx, dy = moved from her place)
//     breath: 0..1 (how much she breathes) | null, bper s, bph s      flakes 0..1 (0 = none: the lane's own few flakes)
//     after: (q) => svg   right after the set | between: after the creature's body, before her | over: on top of all but the weather;   q = { R, C (creature), G (her) } }
//   breath({ at [x, y], k (px of her head), t, per 2.4, ph 0, dir [x, y], a .5, big 1 }) -> svg      one soft cloud every `per` seconds from the mouth.   puff(..., age) one single cloud
//   tk(t, [[time, value | [..]], ...]) eased track;  seg(t, a, b) eased 0..1;  ex(t, [[time, expr, dur], ...]) expression changes;  soft3(x, id, t) = the voice, softened: throat
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as KK from "./legend-kk-look.mjs";
import * as KP from "./legend-kk-plan.mjs";
import * as PP from "./legend-kk-people.mjs";
import * as KT from "./legend-kk-props.mjs";
import { lane, roofSnow } from "./legend-kk-lane.mjs";
import { flakes } from "./legend-kk-storm.mjs";
import { room } from "./legend-kk-room.mjs";
import { comb } from "./folklore/cast/kara-comb.mjs";
import { kara, copy, combNear, karaHead, lookThrough } from "./folklore/cast/kara.mjs";
const { M, E, INK, clamp, lerp, mix, hash } = KK, V = KP.VIEWS, f1 = (v) => Math.round(v * 10) / 10, f2 = (v) => Math.round(v * 100) / 100, pt = (p) => `${f1(p[0])} ${f1(p[1])}`;

// ---------------------------------------------------------------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
export const soft3 = (x, id, t) => (x.talk(id, t - 0.07) + 2 * x.talk(id, t) + x.talk(id, t + 0.07)) / 4;
const G = (v, w = "gul") => { const [x, y, k] = V[v].people[w]; return { x, y, k }; };
const wrap = (z, at, dx, dy, body) => (z === 1 && !dx && !dy ? body : `<g transform="${KP.push(z, at, dx, dy)}">${body}</g>`);
const shift = (dx, dy, s) => (dx || dy ? `<g transform="translate(${f1(dx)} ${f1(dy)})">${s}</g>` : s);

// ---------------------------------------------------------------- her breath in the cold: three flat, torn shapes that open and thin out
export function puff({ at, k, age = 0, life = 1.7, dir = [-0.8, 0.12], a = 0.5, big = 1, sd = 1 }) {
  const u = age / life; if (u <= 0 || u >= 1) return ""; const g = 1 - (1 - u) ** 2.2, r = k * big * (0.035 + 0.2 * g), cx = at[0] + dir[0] * k * big * (0.05 + 0.42 * g), cy = at[1] + (dir[1] * g - 0.1 * u * u) * k * big, o = a * Math.min(1, u * 7) * (1 - u) ** 1.15;
  const blob = (dx, dy, rx, ry, q) => { const P = []; for (let i = 0; i < 11; i++) { const b = i / 11 * Math.PI * 2, w = 1 + 0.2 * Math.sin(3 * b + q * 1.7 + age * 1.1) + 0.12 * Math.sin(5 * b + q * 2.9 - age * 0.8); P.push([cx + dx * r + Math.cos(b) * rx * r * w, cy + dy * r + Math.sin(b) * ry * r * w]); } let d = ""; for (let i = 0; i < 11; i++) { const p = P[i], n = P[(i + 1) % 11], m = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]; d += i ? `Q${pt(p)} ${pt(m)}` : `M${pt(m)}`; } const p = P[0], n = P[1]; return `${d}Q${pt(p)} ${pt([(p[0] + n[0]) / 2, (p[1] + n[1]) / 2])}Z`; }, s = Math.sign(dir[0]) || 1, P = (d, q) => `<path d="${d}" fill="${E.breath}" opacity="${f2(o * q)}"/>`;
  return P(blob(0, 0, 1.5, 0.86, sd), 0.42) + P(blob(s * 0.25, -0.1, 1.05, 0.62, sd + 3), 0.5) + P(blob(s * 0.75, -0.36, 0.55, 0.42, sd + 5), 0.42) + P(blob(-s * 0.5, 0.08, 0.6, 0.34, sd + 8), 0.5);
}
export function breath({ t, per = 2.4, ph = 0, life = 1.7, ...o }) { let s = ""; const n = Math.floor((t - ph) / per); for (const i of [n - 1, n]) s += puff({ ...o, life, age: t - ph - i * per, sd: 1 + ((i % 7) + 7) % 7 }); return s; }

// =====================================================================================================================================
// FRONT and FIRE: one camera for 1 8 9 10 28 29
// =====================================================================================================================================
export function frontFrame(st = {}) {
  const t = st.t ?? 0, [hx, hy] = V.FRONT.kara, kx = st.kshift ?? [0, 0], cm = st.comb ?? [0, 0], g0 = G("FRONT"), g = st.gul ?? {};
  const R = st.fire ? room("FIRE", { t, ...st.set }) : lane("FRONT", { t, ...(st.flakes ? { snowfall: 0 } : {}), ...st.set }), wind = st.wind ?? 0.2;
  const C = kara({ pose: st.fire ? "shawled" : "over", ...(st.fire ? { mode: "over" } : {}), t, lift: 0.08, open: 0.3, ...st.kara, x: (st.kara?.x ?? hx) + kx[0], y: (st.kara?.y ?? hy) + kx[1] });
  const B = PP.bust({ t, expr: "afraid", look: [0.75, -0.45], ...(st.fire ? { scarf: "off", rim: E.fireRim } : { frost: 0.2, snow: 0.35, snowIn: 0.35 }), ...g, x: g0.x + (g.dx ?? 0), y: g0.y + (g.dy ?? 0), k: g.k ?? g0.k }), q = { R, C, G: B };
  const br = st.breath === null || st.fire ? "" : breath({ at: B.at.mouth, k: g0.k, t, per: st.bper ?? 2.4, ph: st.bph ?? -0.5, a: 0.62 * (st.breath ?? 1), dir: st.bdir });
  return wrap(st.z ?? 1, st.at ?? [540, 900], st.dx ?? 0, st.dy ?? 0, R.back + (st.after?.(q) ?? "") + (st.flakes ? flakes(t, { power: st.flakes, wind, layer: "back" }) : "") + C.back + (st.between?.(q) ?? "") + B.svg + shift(cm[0] - kx[0], cm[1] - kx[1], C.front) + br + (st.over?.(q) ?? "") + R.front + (R.light ?? "") + (st.flakes ? flakes(t, { power: st.flakes, wind, layer: "front", skip: [{ x: g0.x, y: g0.y, rx: 250, ry: 330 }] }) : ""));
}
// the time of the dead stop in 9: everything of the night stands .35 s, then it goes on (9 and 10 are one picture)
const STOP = 0.35, held = (x, t) => { const s0 = x.word("L11", 0) + 0.16; return t < s0 ? t : Math.max(s0, t - STOP); };

const SHOT = {};
SHOT[1] = (t, x) => {
  const s = x.s, B = x.framing === "B", kp = (q) => ({ x: 470, y: 540 + 20 * seg(q, 0.05, 1.3), roll: -31 - 2 * seg(q, 0.1, 1.4) }), a = kp(s), pull = B ? seg(t, x.f0 - 0.1, x.f1 + 0.1) : 0;
  const tip = [650 - 34 * pull, 1010 + 36 * pull], base = { t, kshift: [0, a.y - 540], kara: { roll: a.roll, open: 0.42, lift: 0.08 * (1 - seg(s, 0.06, 0.4)), look: [0.1, 0.72], past: (q) => { const p = kp(q); return { x: p.x, y: p.y, roll: p.roll }; } }, gul: { expr: "afraid", look: [0.8, -0.35 - 0.25 * seg(s, 0.2, 0.5)], combAt: tip, combPull: 0.35 * seg(s, 0.1, 0.45) + 0.5 * pull, roll: 2 * pull, tear: 0.12, blink: 0 }, breath: 1 };
  if (!B) return frontFrame({ ...base, z: 1 + 0.05 * seg(s, -0.6, 2.2), at: [560, 900] });
  // near: the iron goes through her hair, two hairs jump up behind it
  const jump = (a0, x0, y0, l, bend) => { const u = lin(t, a0, a0 + 0.22), w = Math.exp(-3 * Math.max(0, t - a0 - 0.1)) * Math.sin((t - a0) * 38) * 9; if (u <= 0) return ""; const h = l * ease(u); return `<path d="M${pt([x0, y0])}C${pt([x0 - bend * 0.2, y0 - h * 0.5])} ${pt([x0 + bend * 0.4 + w * 0.5, y0 - h])} ${pt([x0 + bend + w, y0 - h * 0.86])}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${pt([x0, y0])}C${pt([x0 - bend * 0.2, y0 - h * 0.5])} ${pt([x0 + bend * 0.4 + w * 0.5, y0 - h])} ${pt([x0 + bend + w, y0 - h * 0.86])}" fill="none" stroke="${M.hairL}" stroke-width="2.2" stroke-linecap="round"/>`; };
  return frontFrame({ ...base, z: 1.85 + 0.06 * lin(t, x.f0, x.f1), at: [600, 960], dy: -275, comb: [-34 * pull, 40 * pull], over: () => jump(x.f0 + 0.5, 560, 962, 62, 34) + jump(x.f0 + 0.8, 520, 972, 50, -30) });
};
SHOT[8] = (t, x) => {
  const s = x.s, w = x.word("L10", 3) - x.t0, f = clamp((s - w) / (x.d - w)) ** 2.2, kp = (q) => ({ x: 470, y: 540, roll: -31 + 3 * seg(q, 0.2, 1.0) - 3 * seg(q, w, x.d) });
  return frontFrame({ t, z: 1 + 0.1 * seg(s, 0, x.d + 0.6), set: { dark: 1 }, kara: { roll: kp(s).roll, lift: 1 - 0.7 * f, open: tk(s, [[0, 0.2], [0.3, 0.2], [1.0, 1]]), look: [0.12, 0.7], past: (q) => kp(q - x.t0) },
    gul: { frost: 0.4, expr: ex(s, [[0, "afraid"], [w - 0.05, "terror", 0.35]]), look: tk(s, [[0, [0.45, -0.3]], [0.25, [0.45, -0.3]], [0.6, [0.6, -1]]]), pitch: -9 * seg(s, 0.3, 0.9) - 5 * seg(s, w, w + 0.4), dy: 10 * f, blink: 0 }, bper: 1.6, breath: 1 });
};
SHOT[9] = (t, x) => {
  const s = x.s, st0 = x.word("L11", 0) + 0.16, hit = st0 - x.t0, th = held(x, t), a = t - st0, sh = a >= 0 && a < 0.1 ? [7, -5, 3][Math.floor(a * 30)] ?? 0 : 0, m = x.word("L11", 2), end = x.voEnd("L11");
  const R0 = (i, a0) => { const u = (s - a0) / 1.25; return u <= 0 || u >= 1 ? null : u; };
  return frontFrame({ t: th, z: 1.079 + 0.02 * seg(s, 0, hit) + 0.012 * seg(s, 0.6, 2.8), dx: sh, dy: -sh * 0.6, set: { dark: 1 }, comb: [sh * 0.8, sh], kara: { roll: -31, lift: s < hit ? lerp(0.3, 0.07, (s / hit) ** 1.25) : 0.07, sink: 0, open: 1, listen: 1, look: [0.12, 0.72 + 0.1 * seg(s, 0.6, 0.8)], swing: a > STOP ? 7 * Math.exp(-1.6 * (a - STOP)) * Math.sin((a - STOP) * 7) : 0 },
    gul: { frost: 0.4, expr: ex(t, [[x.t0 - 1, "terror"], [x.t0 - 0.02, "scream", 0.1], [m - 0.3, "afraid", 0.3]]), talk: Math.max(x.talk("L11", t) * (t < m ? 1 : 0.6)), look: tk(s, [[0, [0.6, -1]], [0.8, [0.2, -0.6]], [1.2, [0.3, -0.9]]]), pitch: tk(s, [[0, -14], [0.12, -20], [0.62, -20], [1.0, -9]]), roll: s < 0.7 ? Math.sin(s * 70) * 0.7 * (1 - lin(s, 0.3, 0.7)) : 0, dy: 10 - 16 * seg(s, 0, 0.12) + 14 * seg(s, 0.6, 1.0), tear: 0.3 * seg(s, 1, 2), blink: s > 2.3 && s < 2.45 ? 1 : 0 }, breath: s < hit + STOP ? 0 : seg(s, 0.6, 0.9), bper: 1.1, bph: st0,
    after: ({ R }) => R.at.drips.map(([p, q], i) => { const u = R0(i, [1.1, 1.35, 1.25][i]); return u === null ? "" : roofSnow({ a: [Math.max(-60, p[0]), p[1]], b: [Math.min(1140, q[0]), q[1]], u, h: [150, 50, 130][i], k: [30, 14, 32][i], sd: i * 7 + 2 }); }).join("") });
};
SHOT[10] = (t, x) => (x.framing === "B" ? near10(t, x) : front10(t, x));
const front10 = (t, x) => {
  const s = x.s, lift = 0.07 + 0.93 * seg(s, 0.2, 2.2), rel = seg(s, 0.5, 1.3);
  return frontFrame({ t: t - STOP, z: 1.111 - 0.05 * seg(s, 0, 2.9), set: { dark: 1 }, flakes: 0.001 + 0.15 * seg(s, 0.6, 2.2), kara: { roll: -31 + 5 * seg(s, 0.5, 2.4), lift, sink: 0, open: 1 - seg(s, 0.6, 2.0), hairIn: seg(s, 0.2, 0.7), look: [0.12, 0.82 - 0.15 * seg(s, 1, 2)], past: (q) => ({ x: 470, y: 540, roll: -31 + 5 * seg(q + STOP - x.t0, 0.5, 2.4) }) },
    gul: { frost: 0.4, expr: ex(s, [[0, "afraid"], [0.5, "relief", 0.6]]), look: tk(s, [[0, [0.3, -0.9]], [0.5, [0.3, -0.9]], [0.9, [0, 0.35]]]), pitch: tk(s, [[0, -9], [0.4, -9], [1.3, 6]]), dy: 8 + 16 * rel, tear: 0.3, blink: 0.45 * rel * (1 - seg(s, 1.7, 2.1)) },
    breath: null, over: ({ G: b }) => puff({ at: b.at.mouth, k: 540, age: s - 0.55, life: 2.3, a: 0.85, big: 1.5, sd: 4 }) });
};
// a flake of the first snow: six torn arms
const flake = (x, y, r, a) => { let d = ""; for (let i = 0; i < 6; i++) { const b = a + i * Math.PI / 3, c = Math.cos(b), q = Math.sin(b); d += `M${pt([x, y])}L${pt([x + c * r, y + q * r])}`; for (const e of [-1, 1]) { const g = b + e * 0.7; d += `M${pt([x + c * r * 0.58, y + q * r * 0.58])}l${pt([Math.cos(g) * r * 0.34, Math.sin(g) * r * 0.34])}`; } } return `<path d="${d}" stroke="${M.snowD}" stroke-width="${f1(r * 0.3)}" stroke-linecap="round" fill="none" opacity=".55"/><path d="${d}" stroke="${M.snowL}" stroke-width="${f1(r * 0.17)}" stroke-linecap="round" fill="none"/>`; };
// 10B: a flake lands in her lashes; behind her shoulder its face comes back in, big
const near10 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, land = 0.38, k = 700, kp = (z) => { const u = 0.35 * seg(z, 0, 0.5) + 0.65 * seg(z, 0.2, 0.95); return { x: 1420 - 520 * u, y: 700 - 30 * u, roll: 20 - 16 * u }; }, a = kp(q);
  const R = lane("EYES", { t, dark: 1, snowfall: 0 }), H = karaHead({ ...a, k: 540, yaw: -20, pitch: 6, open: 0.05, look: [-0.75, 0.55], t, dark: 0.35, past: (z) => kp(z - x.f0) });
  const lid = Math.max(q > land && q < land + 0.24 ? Math.sin((q - land) / 0.24 * Math.PI) : 0, 0.25 * seg(q, 0, 0.2) * (1 - seg(q, 0.7, 0.9))), b = PP.bust({ x: 390, y: 1130, k, t, frost: 0.4, snowIn: 0.35, snow: 0.35, yaw: -6, expr: ex(q, [[0, "relief"], [land + 0.3, "listening", 0.3]]), look: tk(q, [[0, [0, 0.4]], [land + 0.2, [0, 0.2]], [0.95, [0.85, 0.05]]]), blink: lid, tear: 0.3 });
  const e = b.at.eyeL, to = [e[0] - 0.02 * k, e[1] - 0.055 * k], fu = lin(q, -0.5, land), p = [lerp(to[0] - 120, to[0], fu) + 26 * Math.sin(fu * 5) * (1 - fu), lerp(to[1] - 620, to[1], fu)], mel = 1 - 0.25 * seg(q, 0.7, d);
  return wrap(1 + 0.04 * lin(q, 0, d), [560, 1050], 0, 0, R.back + flakes(t, { power: 0.16, wind: 0.2, layer: "back" }) + H.svg + b.svg + breath({ at: b.at.mouth, k, t, per: 2.4, ph: x.f0 + 0.45, a: 0.55 }) + flake(p[0], p[1], 24 * mel, 0.4 + fu * 1.6) + R.front + flakes(t, { power: 0.16, wind: 0.2, layer: "front", skip: [{ x: 390, y: 1130, rx: 290, ry: 390 }] }));
};

// =====================================================================================================================================
// FACES: two heads near (2, 5A, 7A).  st = { t, dark, side 1 | -1 (where it is), z, at, dx, dy, kara: {..}, gul: {..}, breath 0..1, bper, bph }
// =====================================================================================================================================
export function facesFrame(st) {
  const t = st.t, s = st.side ?? 1, [hx, hy, hk] = V.FACES.kara, g0 = G("FACES"), mx = (v) => (s > 0 ? v : 1080 - v), g = st.gul ?? {}, R = lane("FACES", { t, dark: st.dark ?? 0, ...st.set });
  const C = kara({ pose: "faces", t, side: s, ...st.kara, x: mx(hx) + (st.kara?.dx ?? 0), y: hy + (st.kara?.dy ?? 0), k: st.kara?.k ?? hk });
  const B = PP.bust({ t, expr: "stiff", frost: 0.2, snow: 0.35, snowIn: 0.35, yaw: 14 * s, blink: 0, ...g, x: mx(g0.x) + (g.dx ?? 0), y: g0.y + (g.dy ?? 0), k: g0.k });
  return wrap(st.z ?? 1, st.at ?? [540, 900], st.dx ?? 0, st.dy ?? 0, R.back + C.back + B.svg + C.front + (st.breath ? breath({ at: B.at.mouth, k: g0.k, t, per: st.bper ?? 2.4, ph: st.bph ?? 0, dir: [-0.8 * s, 0.12], a: 0.6 * st.breath }) : "") + R.front);
}
SHOT[2] = (t, x) => {
  const s = x.s, kp = (q) => ({ x: 690, y: 770 - 10 * seg(q, 0, 0.7), roll: 6 + 5 * seg(q, 0.45, 1.0), yaw: -22 - 4 * seg(q, 0.45, 1.0) }), a = kp(s);
  return facesFrame({ t, z: 1.13 + 0.09 * seg(s, 0, x.d + 0.4), at: [760, 860], kara: { dy: a.y - 760, roll: a.roll, yaw: a.yaw, through: seg(s, 0.05, 0.6), throat: soft3(x, "L02", t), open: 0.1, look: tk(s, [[0, [0, 0.2]], [0.62, [0, 0.2]], [0.8, [-0.8, 0.6]]]), past: (q) => kp(q - x.t0) },
    gul: { expr: "stiff", look: tk(s, [[0, [0.2, 0.1]], [0.12, [0.2, 0.1]], [0.3, [0.9, -0.55]]]), frost: 0.2, blink: s > 0.02 && s < 0.18 ? Math.sin((s - 0.02) / 0.16 * Math.PI) : 0, dy: 3 * Math.sin(s * 34) * 0.3 }, breath: 0 });
};
// 5A: it has gone round her; whatever she does with her head it does too, later and wider
SHOT[5] = (t, x) => (x.framing === "B" ? point5(t, x) : faces5(t, x));
const faces5 = (t, x) => {
  const s = x.s, g = (q) => 15 * seg(q, 0.3, 0.7) + 0.8 * Math.sin(q * 2), kr = (q) => ({ x: 390, y: 760, roll: -6 + 1.3 * g(q - 0.5) + 9 * 0, yaw: 22 }), a = kr(s);
  return facesFrame({ t, side: -1, z: 1 + 0.03 * seg(s, 0, 1.8), kara: { roll: a.roll + 6, yaw: 20, throat: soft3(x, "L05", t), open: 0.1, listen: seg(s, 1.25, 1.35), look: tk(s, [[0, [0.5, 0.6]], [0.6, [0.85, 0.6]]]), past: (q) => { const p = kr(q - x.t0); return { ...p, roll: p.roll + 6 }; } },
    gul: { roll: g(s), yaw: -10, frost: 0.3, expr: ex(s, [[0, "stiff"], [0.35, "afraid", 0.4]]), look: tk(s, [[0, [-0.8, -0.5]], [0.3, [-0.8, -0.5]], [0.5, [0.1, 0.1]], [1.0, [0.1, 0.1]], [1.15, [-0.85, -0.5]]]), dx: 26 * seg(s, 0.3, 0.7) }, breath: 1, bph: x.t0 + 0.75 });
};
SHOT[7] = (t, x) => (x.framing === "B" ? eyes7(t, x) : faces7(t, x));
const faces7 = (t, x) => {
  const s = x.s, kp = (q) => { const u = seg(q, -0.3, 0.75); return { x: 690 - 62 * u, y: 760 + 70 * u, roll: 6 + 5 * u, yaw: -24 }; }, a = kp(s);
  return facesFrame({ t, dark: 1, z: 1.02 + 0.03 * lin(s, 0, 1.1), at: [560, 950], kara: { dx: a.x - 690, dy: a.y - 760, roll: a.roll, yaw: a.yaw, throat: soft3(x, "L08", t), open: 0.05, look: [-0.7, 0.75], past: (q) => kp(q - x.t0) },
    gul: { dx: -12, expr: "stiff", frost: 0.4, look: [0.9, -0.4], roll: -4 * seg(s, 0.1, 0.8), yaw: 10 }, breath: 1, bph: x.t0 - 0.2 });
};

// 5B: her arm shoots up at the dark gate; its arm does the same, later, wider; the comb goes on up
const point5 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, on = x.word("L06", 0) - x.f0, g = (z) => ({ point: seg(z - x.f0, on - 0.05, on + 0.3) + 0.04 * Math.sin(clamp((z - x.f0 - on - 0.3) / 0.3) * Math.PI), roll: 5 * seg(z - x.f0, on, on + 0.4) }), a = g(t), R = lane("POINT", { t });
  const C = kara(copy({ pose: "beside", t, x: 330, y: 640, combUp: seg(q, d - 0.75, d), look: tk(q, [[0, [-0.6, 0.5]], [0.75, [-0.6, 0.5]], [1.05, [0.7, 0.2]], [1.7, [0.7, 0.2]], [1.95, [-0.6, 0.6]]]), open: 0.1, yaw: 24 * seg(q, 0.8, 1.2) - 22 * seg(q, 1.65, 2.0), past: (z) => ({ x: 330, y: 640, roll: 1.3 * g(z - 0.5).roll, yaw: -10 }) }, g));
  const B = PP.pointFar({ x: 385, y: 1110, k: 215, t, u: Math.min(1, a.point), roll: a.roll, frost: 0.3, snow: 0.35, snowIn: 0.35, blink: 0, expr: ex(q, [[0, "stiff"], [on - 0.05, "shout", 0.12], [x.voEnd("L06") - x.f0 + 0.1, "afraid", 0.3]]), talk: x.talk("L06", t), look: tk(q, [[0, [0.8, 0]], [1.25, [0.8, 0]], [1.5, [0.75, -0.75]]]) });
  return wrap(1 + 0.05 * seg(q, 0, d + 0.4), [600, 900], 0, 0, R.back + C.back + B.svg + C.front + breath({ at: B.at.mouth, k: 230, t, per: 1.5, ph: x.f0 + 0.9, dir: [0.8, 0.1], a: 0.6 }) + R.front);
};

// =====================================================================================================================================
// EYES: very near on her (3, 7B, 11B)
// =====================================================================================================================================
function eyesFrame(st) {
  const t = st.t, g0 = G("EYES"), g = st.gul ?? {}, R = lane("EYES", { t, dark: st.dark ?? 0, ...(st.flakes ? { snowfall: 0 } : {}) }), k = g.k ?? g0.k, B = PP.bust({ t, blink: 0, frost: 0.2, snow: 0.35, snowIn: 0.35, ...g, x: g0.x + (g.dx ?? 0), y: g0.y + (g.dy ?? 0), k }), q = { R, G: B };
  return wrap(st.z ?? 1, st.at ?? [540, 1050], st.dx ?? 0, st.dy ?? 0, R.back + (st.flakes ? flakes(t, { power: st.flakes, wind: st.wind ?? 0.25, layer: "back" }) : "") + (st.behind?.(q) ?? "") + B.svg + (st.breath ? breath({ at: B.at.mouth, k, t, per: st.bper ?? 2.4, ph: st.bph ?? 0, a: 0.55 * st.breath }) : "") + (st.over?.(q) ?? "") + R.front + (st.flakes ? flakes(t, { power: st.flakes, wind: st.wind ?? 0.25, layer: "front", skip: [{ x: g0.x, y: g0.y, rx: 330, ry: 420 }] }) : ""));
}
// 3: the iron over her crown, very big, lying across the top of the picture; it lifts, her hair falls back
const comb3 = (t, s, up, b) => { const y = 560 - 250 * up, c = comb({ x: 1010, y: y - 60, ang: 186 - 4 * up, k: 1500, side: -1, sink: 0.7 * (1 - lin(up, 0, 0.5)), frost: 0.4, t }); return c.svg; };
SHOT[3] = (t, x) => {
  const s = x.s, w = x.word("L03", 2) + 0.3 - x.t0, up = seg(s, w, w + 0.75), lock = 1 - seg(s, w + 0.02, w + 0.3), cx = 600 + 24 * up, cy = 700 - 190 * up;
  return eyesFrame({ t, z: 1 + 0.04 * lin(s, 0, x.d), gul: { dy: 40, expr: ex(s, [[0, "stiff"], [w + 0.1, "afraid", 0.4]]), talk: x.talk("L03", t), look: tk(s, [[0, [-0.85, 0]], [0.12, [-0.85, 0]], [0.2, [0.8, 0.1]], [0.32, [0.8, 0.1]], [0.45, [-0.2, 0.3]], [w, [-0.1, 0.25]], [w + 0.35, [0.5, 0.35]]]), combAt: [cx + 40, cy + 60], combPull: 0.7 * lock, frost: 0.2, tear: 0.2 }, breath: 1, bper: 1.5, bph: x.word("L03", 0) + 0.2, over: ({ G: b }) => comb3(t, s, up, b) });
};const eyes7 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, on = x.word("L09", 0) - x.f0, e = d - 0.95;
  return eyesFrame({ t, dark: 1, z: 1.12 + 0.12 * seg(q, 0.5, d + 0.2), at: [540, 1180], gul: { dy: 20, frost: 0.4, expr: ex(q, [[0, "stiff"], [on - 0.1, "blurt", 0.1], [e, "frozen", 0.3]]), talk: x.talk("L09", t), look: tk(q, [[0, [0.7, -0.4]], [0.05, [0.7, -0.4]], [0.2, [0, 0]], [e, [0, 0]], [e + 0.5, [0.05, -0.1]]]), pitch: tk(q, [[0, 0], [on - 0.05, -3], [on + 0.12, 3], [on + 0.5, 0]]), tear: 0.35 * seg(q, e, d) }, breath: q < e ? 1 : 0, bph: x.f0 + 0.35, over: ({ G: b }) => (q >= e ? puff({ at: b.at.mouth, k: 760, age: q - 0.35, sd: 2, a: 0.5 }) : "") });
};

export const HAS = [1, 2, 3, 5, 7, 8, 9, 10];
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }

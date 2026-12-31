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
import { kara, copy, comb, combNear, combArm, karaHead, lookThrough } from "./folklore/cast/kara.mjs";
import { bell } from "./folklore/cast/kara-body.mjs";
import { tube, curve as PC } from "./folklore/cast/kara-ink.mjs";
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

// the light the snow throws up into the night air behind the heads: strongest at the horizon y, gone at the top
const airLight = (y, a) => { const id = KK.uid("al"); return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y}" x2="0" y2="-60"><stop offset="0" stop-color="${M.snow}" stop-opacity="${f2(a)}"/><stop offset=".55" stop-color="${M.snowS}" stop-opacity="${f2(a * 0.75)}"/><stop offset="1" stop-color="${M.snowS}" stop-opacity="${f2(a * 0.3)}"/></linearGradient><rect x="-160" y="-160" width="1400" height="2240" fill="url(#${id})"/>`; };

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
  const C = kara({ pose: st.fire ? "shawled" : "over", ...(st.fire ? { mode: "over" } : {}), t, lift: 0.08, open: 0.3, armBend: -1, ...st.kara, x: (st.kara?.x ?? hx) + kx[0], y: (st.kara?.y ?? hy) + kx[1] });
  const B = PP.bust({ t, expr: "afraid", look: [0.75, -0.45], ...(st.fire ? { scarf: "off", rim: E.fireRim } : { frost: 0.2, snow: 0.35, snowIn: 0.35 }), ...g, x: g0.x + (g.dx ?? 0), y: g0.y + (g.dy ?? 0), k: g.k ?? g0.k }), q = { R, C, G: B };
  const br = st.breath === null || st.fire ? "" : breath({ at: B.at.mouth, k: g0.k, t, per: st.bper ?? 2.4, ph: st.bph ?? -0.5, a: 0.62 * (st.breath ?? 1), dir: st.bdir });
  return wrap(st.z ?? 1, st.at ?? [540, 900], st.dx ?? 0, st.dy ?? 0, R.back + (st.after?.(q) ?? "") + (st.flakes ? flakes(t, { power: st.flakes, wind, layer: "back" }) : "") + C.back + (st.between?.(q) ?? "") + B.svg + shift(cm[0] - kx[0], cm[1] - kx[1], C.front) + br + (st.over?.(q) ?? "") + R.front + (R.light ?? "") + (st.flakes ? flakes(t, { power: st.flakes, wind, layer: "front", skip: [{ x: g0.x, y: g0.y, rx: 250, ry: 330 }] }) : ""));
}
// the time of the dead stop in 9: everything of the night stands .35 s, then it goes on (9 and 10 are one picture)
const STOP = 0.35, held = (x, t) => { const s0 = x.word("L11", 0) + 0.16; return t < s0 ? t : Math.max(s0, t - STOP); };

// her locks lie over the teeth: soft round folds of hair that the iron has lifted, each runs from its arch down with the hair and ends thin; lock 0 = they lie flat again. tips = comb.at.tips
const arcs = (tips, b, k, lock, t, ids = [0, 7, 1, 6, 3, 5]) => {
  const [cx, cy] = b.at.crown, lw = Math.max(3.5, k * 0.009), top = (x) => { const q = clamp((x - cx) / (0.52 * k), -0.96, 0.96); return cy + 0.52 * k * (1 - Math.sqrt(1 - q * q)); }, o = f2(clamp(lock * 5)); if (o <= 0) return ""; let out = "";
  ids.forEach((id, i) => { const p = tips[id]; if (!p || Math.abs(p[0] - cx) > 0.36 * k) return; const h = hash(id * 3.7 + 1), h2 = hash(id * 5.1), s = clamp((p[0] - cx) / (0.45 * k), -1, 1), W = (0.036 + 0.014 * h) * k, x = p[0], yt = top(x) + lerp(0.05, -0.035 - 0.035 * h2, lock) * k + 0.003 * k * Math.sin(t * 1.9 + i * 2), yb = top(x) + (0.15 + 0.05 * h) * k, fl = s * 0.13 * (1 - 0.75 * s * s) * k, at = (u, v) => { const w = W * (u < 0.3 ? Math.sqrt(1 - (1 - u / 0.3) ** 2) : 1 - ((u - 0.3) / 0.7) ** 1.7), y = lerp(yt, yb, u); return [x + fl * u * u + v * w + s * 0.03 * k * Math.sin(u * 3), y + Math.abs(v) * 0.01 * k]; };
    const U = [0.03, 0.12, 0.3, 0.55, 0.8, 0.95], d = PC([[x, yt], ...U.map((u) => at(u, 1)), at(1, 0), ...U.slice().reverse().map((u) => at(u, -1))], [7]), ln = (v, w, u0 = 0.14, u1 = 0.86) => tube([0, 0.33, 0.66, 1].map((q) => at(lerp(u0, u1, q), v * (1 - 0.3 * q))), [0.0006, w, w * 0.8, 0.0006].map((q) => q * k)), id0 = KK.uid("lk");
    out += `<path d="${d}" fill="${i % 2 ? mix(M.hair, M.hairS, 0.2) : M.hair}" /><path d="${PC([...U.slice(0, 4).reverse().map((u) => at(u, -1)), [x, yt], ...U.slice(0, 4).map((u) => at(u, 1))], [], false)}" fill="none" stroke="${INK}" stroke-width="${f1(lw * 0.9)}" stroke-linecap="round"/><path d="${ln(0.62, 0.014)}${ln(0.15, 0.007, 0.25, 0.95)}" fill="${M.hairS}"/><path d="${ln(-0.5, 0.012, 0.1, 0.6)}${ln(-0.18, 0.006, 0.05, 0.7)}" fill="${M.hairL}" opacity=".85"/>`; });
  return `<g opacity="${o}" stroke-linejoin="round">${out}</g>`;
};
const SHOT = {};
SHOT[1] = (t, x) => {
  const s = x.s, B = x.framing === "B", kp = (q) => ({ x: 470, y: 540 + 20 * seg(q, 0.05, 1.3), roll: -31 - 2 * seg(q, 0.1, 1.4) }), a = kp(s), pull = B ? seg(t, x.f0 - 0.1, x.f1 + 0.1) : 0;
  const tip = [650 - 34 * pull, 1010 + 36 * pull], base = { t, kshift: [0, a.y - 540], kara: { roll: a.roll, open: 0.42, lift: 0.08 * (1 - seg(s, 0.06, 0.4)), look: [0.1, 0.72], past: (q) => { const p = kp(q); return { x: p.x, y: p.y, roll: p.roll }; } }, gul: { expr: "afraid", look: [0.8, -0.35 - 0.25 * seg(s, 0.2, 0.5)], combAt: tip, combPull: 0.35 * seg(s, 0.1, 0.45) + 0.5 * pull, roll: 2 * pull, tear: 0.12, blink: 0 }, breath: 1 };
  if (!B) return frontFrame({ ...base, z: 1 + 0.05 * seg(s, -0.6, 2.2), at: [560, 900] });
  // near: the iron goes through her hair, two hairs jump up behind it
  const jump = (a0, x0, y0, l, bend) => { const u = lin(t, a0, a0 + 0.22), w = Math.exp(-3 * Math.max(0, t - a0 - 0.1)) * Math.sin((t - a0) * 38) * 9; if (u <= 0) return ""; const h = l * ease(u); return `<path d="M${pt([x0, y0])}C${pt([x0 - bend * 0.2, y0 - h * 0.5])} ${pt([x0 + bend * 0.4 + w * 0.5, y0 - h])} ${pt([x0 + bend + w, y0 - h * 0.86])}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${pt([x0, y0])}C${pt([x0 - bend * 0.2, y0 - h * 0.5])} ${pt([x0 + bend * 0.4 + w * 0.5, y0 - h])} ${pt([x0 + bend + w, y0 - h * 0.86])}" fill="none" stroke="${M.hairL}" stroke-width="2.2" stroke-linecap="round"/>`; };
  return frontFrame({ ...base, z: 1.85 + 0.06 * lin(t, x.f0, x.f1), at: [600, 960], dy: -275, comb: [-34 * pull, 40 * pull], kara: { ...base.kara, sink: 0 }, over: ({ C, G: b }) => arcs(C.at.tips.map(([p, q]) => [p - 34 * pull, q + 40 * pull - (a.y - 540)]), b, 540, 1, t) + jump(x.f0 + 0.5, 560, 962, 62, 34) + jump(x.f0 + 0.8, 520, 972, 50, -30) });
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
    gul: { frost: 0.4, expr: ex(s, [[0, "afraid"], [0.45, { name: "pleading", shut: 1, open: 0.6, bi: 0.05, bo: -0.004, ba: 0.004, kn: 0, mo: 0.085, mr: 0.35, ms: 0, mw: 0.86, te: 0.2, press: 0, bl: 0.7, tr: 0 }, 0.22], [1.75, { name: "smile", open: 0.94, low: 0.05, bi: 0.05, bo: -0.012, ms: 0.42, mw: 0.9, mo: 0.02, lau: 0, tr: 0.5, cheek: 0.2, te: 0 }, 0.5]]), look: tk(s, [[0, [0.3, -0.9]], [0.5, [0.3, -0.9]], [0.9, [0, 0.1]]]), pitch: tk(s, [[0, -9], [0.4, -9], [1.3, 6]]), dy: 8 + 16 * rel, tear: 0.3, blink: 0 },
    breath: null, over: ({ G: b }) => puff({ at: b.at.mouth, k: 540, age: s - 0.55, life: 2.3, a: 0.85, big: 1.5, sd: 4 }) });
};
// a flake of the first snow: six torn arms
const flake = (x, y, r, a) => { let d = ""; for (let i = 0; i < 6; i++) { const b = a + i * Math.PI / 3, c = Math.cos(b), q = Math.sin(b); d += `M${pt([x, y])}L${pt([x + c * r, y + q * r])}`; for (const e of [-1, 1]) { const g = b + e * 0.7; d += `M${pt([x + c * r * 0.58, y + q * r * 0.58])}l${pt([Math.cos(g) * r * 0.34, Math.sin(g) * r * 0.34])}`; } } return `<path d="${d}" stroke="${M.snowD}" stroke-width="${f1(r * 0.3)}" stroke-linecap="round" fill="none" opacity=".55"/><path d="${d}" stroke="${M.snowL}" stroke-width="${f1(r * 0.17)}" stroke-linecap="round" fill="none"/>`; };
// 10B: a flake lands in her lashes; behind her shoulder its face comes back in, big
const near10 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, land = 0.38, k = 700, kp = (z) => { const u = 0.35 * seg(z, 0, 0.5) + 0.65 * seg(z, 0.2, 0.95); return { x: 1420 - 520 * u, y: 700 - 30 * u, roll: 20 - 16 * u }; }, a = kp(q);
  const R = lane("EYES", { t, dark: 1, snowfall: 0 }), H = karaHead({ ...a, k: 540, yaw: -20, pitch: 6, open: 0.05, look: [-0.75, 0.55], t, dark: 0.35, past: (z) => kp(z - x.f0) });
  const lid = Math.max(q > land && q < land + 0.24 ? Math.sin((q - land) / 0.24 * Math.PI) : 0, 0.25 * seg(q, 0, 0.2) * (1 - seg(q, 0.7, 0.9))), b = PP.bust({ x: 390, y: 1130, k, t, frost: 0.4, snowIn: 0.35, snow: 0.35, yaw: -6, expr: ex(q, [[0, "relief"], [land + 0.3, "listening", 0.3]]), look: tk(q, [[0, [0, 0.4]], [land + 0.2, [0, 0.2]], [0.95, [0.85, 0.05]]]), blink: lid, tear: 0.3 });
  const e = b.at.eyeL, to = [e[0] - 0.02 * k, e[1] - 0.074 * k], fu = lin(q, -0.5, land), p = [lerp(to[0] - 120, to[0], fu) + 26 * Math.sin(fu * 5) * (1 - fu), lerp(to[1] - 620, to[1], fu)], mel = 1 - 0.25 * seg(q, 0.7, d);
  return wrap(1 + 0.04 * lin(q, 0, d), [560, 1050], 0, 0, R.back + airLight(1300, 0.28) + flakes(t, { power: 0.16, wind: 0.2, layer: "back" }) + H.svg + b.svg + breath({ at: b.at.mouth, k, t, per: 2.4, ph: x.f0 + 0.45, a: 0.55 }) + flake(p[0], p[1], 24 * mel, 0.4 + fu * 1.6) + R.front + flakes(t, { power: 0.16, wind: 0.2, layer: "front", skip: [{ x: 390, y: 1130, rx: 290, ry: 390 }] }));
};

// =====================================================================================================================================
// FACES: two heads near (2, 5A, 7A).  st = { t, dark, side 1 | -1 (where it is), z, at, dx, dy, kara: {..}, gul: {..}, breath 0..1, bper, bph }
// =====================================================================================================================================
export function facesFrame(st) {
  const t = st.t, s = st.side ?? 1, [hx, hy, hk] = V.FACES.kara, g0 = G("FACES"), mx = (v) => (s > 0 ? v : 1080 - v), g = st.gul ?? {}, R = lane("FACES", { t, dark: st.dark ?? 0, ...st.set });
  const C = kara({ pose: "faces", t, side: s, ...st.kara, x: mx(hx) + (st.kara?.dx ?? 0), y: hy + (st.kara?.dy ?? 0), k: st.kara?.k ?? hk });
  const B = PP.bust({ t, expr: "stiff", frost: 0.2, snow: 0.35, snowIn: 0.35, yaw: 14 * s, blink: 0, ...g, x: mx(g0.x) + (g.dx ?? 0), y: g0.y + (g.dy ?? 0), k: g0.k });
  return wrap(st.z ?? 1, st.at ?? [540, 900], st.dx ?? 0, st.dy ?? 0, R.back + airLight(1300, 0.22) + C.back + B.svg + C.front + (st.breath ? breath({ at: B.at.mouth, k: g0.k, t, per: st.bper ?? 2.4, ph: st.bph ?? 0, dir: [-0.8 * s, 0.12], a: 0.6 * st.breath }) : "") + R.front);
}
SHOT[2] = (t, x) => {
  const s = x.s, kp = (q) => ({ x: 690, y: 770 - 10 * seg(q, 0, 0.7), roll: 6 + 5 * seg(q, 0.45, 1.0), yaw: -22 - 4 * seg(q, 0.45, 1.0) }), a = kp(s);
  return facesFrame({ t, z: 1.13 + 0.09 * seg(s, 0, x.d + 0.4), at: [760, 860], kara: { dy: a.y - 760, roll: a.roll, yaw: a.yaw, through: seg(s, 0.05, 0.6), slim: true, throat: soft3(x, "L02", t), open: 0.1, look: tk(s, [[0, [0, 0.2]], [0.62, [0, 0.2]], [0.8, [-0.8, 0.6]]]), past: (q) => kp(q - x.t0) },
    gul: { expr: "stiff", look: tk(s, [[0, [0.2, 0.1]], [0.12, [0.2, 0.1]], [0.3, [0.9, -0.55]]]), frost: 0.2, blink: s > 0.02 && s < 0.18 ? Math.sin((s - 0.02) / 0.16 * Math.PI) : 0, dy: 3 * Math.sin(s * 34) * 0.3 }, breath: 0 });
};
// 5A: it has gone round her; whatever she does with her head it does too, later and wider
SHOT[5] = (t, x) => (x.framing === "B" ? point5(t, x) : faces5(t, x));
const faces5 = (t, x) => {
  const s = x.s, g = (q) => 15 * seg(q, 0.3, 0.7) + 0.8 * Math.sin(q * 2), kr = (q) => ({ x: 390, y: 760, roll: -6 + 1.3 * g(q - 0.5) + 9 * 0, yaw: 22 }), a = kr(s);
  return facesFrame({ t, side: -1, z: 1 + 0.03 * seg(s, 0, 1.8), kara: { roll: a.roll + 6, yaw: 20, slim: true, throat: soft3(x, "L05", t), open: 0.1, listen: seg(s, 1.25, 1.35), look: tk(s, [[0, [0.5, 0.6]], [0.6, [0.85, 0.6]]]), past: (q) => { const p = kr(q - x.t0); return { ...p, roll: p.roll + 6 }; } },
    gul: { roll: g(s), yaw: -10, frost: 0.3, expr: ex(s, [[0, "stiff"], [0.35, "afraid", 0.4]]), look: tk(s, [[0, [-0.8, -0.5]], [0.3, [-0.8, -0.5]], [0.5, [0.1, 0.1]], [1.0, [0.1, 0.1]], [1.15, [-0.85, -0.5]]]), dx: 26 * seg(s, 0.3, 0.7) }, breath: 1, bph: x.t0 + 0.75 });
};
SHOT[7] = (t, x) => (x.framing === "B" ? eyes7(t, x) : faces7(t, x));
const faces7 = (t, x) => {
  const s = x.s, kp = (q) => { const u = seg(q, -0.3, 0.75); return { x: 690 - 62 * u, y: 760 + 70 * u, roll: 6 + 5 * u, yaw: -24 }; }, a = kp(s);
  return facesFrame({ t, dark: 1, z: 1.02 + 0.03 * lin(s, 0, 1.1), at: [560, 950], kara: { dx: a.x - 690, dy: a.y - 760, roll: a.roll, yaw: a.yaw, slim: true, throat: soft3(x, "L08", t), open: 0.05, look: [-0.7, 0.75], past: (q) => kp(q - x.t0) },
    gul: { dx: -12, expr: "stiff", frost: 0.4, look: [0.9, -0.4], roll: -4 * seg(s, 0.1, 0.8), yaw: 10 }, breath: 1, bph: x.t0 - 0.2 });
};

// 5B: her arm shoots up at the dark gate; its arm does the same, later, wider; the comb goes on up
const point5 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, on = x.word("L06", 0) - x.f0, g = (z) => ({ point: seg(z - x.f0, on - 0.05, on + 0.3) + 0.04 * Math.sin(clamp((z - x.f0 - on - 0.3) / 0.3) * Math.PI), roll: 5 * seg(z - x.f0, on, on + 0.4) }), a = g(t), R = lane("POINT", { t });
  const C = kara(copy({ pose: "beside", t, x: 395, y: 640, arm: "far", combUp: 0.88 * seg(q, d - 0.75, d), look: tk(q, [[0, [-0.6, 0.5]], [0.75, [-0.6, 0.5]], [1.05, [0.7, 0.2]], [1.7, [0.7, 0.2]], [1.95, [-0.6, 0.6]]]), open: 0.1, yaw: 24 * seg(q, 0.8, 1.2) - 22 * seg(q, 1.65, 2.0), past: (z) => ({ x: 395, y: 640, roll: 1.3 * g(z - 0.5).roll, yaw: -10 }) }, g));
  const B = PP.pointFar({ x: 385, y: 1110, k: 215, t, u: Math.min(1, a.point), roll: a.roll, frost: 0.3, snow: 0.35, snowIn: 0.35, blink: 0, expr: ex(q, [[0, "stiff"], [on - 0.05, "shout", 0.12], [x.voEnd("L06") - x.f0 + 0.1, "afraid", 0.3]]), talk: x.talk("L06", t), look: tk(q, [[0, [0.8, 0]], [1.25, [0.8, 0]], [1.5, [0.75, -0.75]]]) });
  return wrap(1 + 0.05 * seg(q, 0, d + 0.4), [600, 900], 0, 0, R.back + C.back + B.svg + C.front + breath({ at: B.at.mouth, k: 230, t, per: 1.5, ph: x.f0 + 0.9, dir: [0.8, 0.1], a: 0.6 }) + R.front);
};

// =====================================================================================================================================
// EYES: very near on her (3, 7B, 11B)
// =====================================================================================================================================
function eyesFrame(st) {
  const t = st.t, g0 = G("EYES"), g = st.gul ?? {}, R = lane("EYES", { t, dark: st.dark ?? 0, ...(st.flakes ? { snowfall: 0 } : {}) }), k = g.k ?? g0.k, B = PP.bust({ t, blink: 0, frost: 0.2, snow: 0.35, snowIn: 0.35, ...g, x: g0.x + (g.dx ?? 0), y: g0.y + (g.dy ?? 0), k }), q = { R, G: B };
  return wrap(st.z ?? 1, st.at ?? [540, 1050], st.dx ?? 0, st.dy ?? 0, R.back + airLight(1300, st.air ?? 0.3) + (st.flakes ? flakes(t, { power: st.flakes, wind: st.wind ?? 0.25, layer: "back" }) : "") + (st.behind?.(q) ?? "") + B.svg + (st.breath ? breath({ at: B.at.mouth, k, t, per: st.bper ?? 2.4, ph: st.bph ?? 0, a: 0.55 * st.breath }) : "") + (st.over?.(q) ?? "") + R.front + (st.flakes ? flakes(t, { power: st.flakes, wind: st.wind ?? 0.25, layer: "front", skip: [{ x: g0.x, y: g0.y, rx: 330, ry: 420 }] }) : ""));
}
// 3: the iron over her crown, very big, lying across the top of the picture; it lifts, her hair falls back
const comb3 = (t, s, up, b) => { const y = 515 - 215 * up, c = comb({ x: 985, y: y + 10, ang: 186 - 4 * up, k: 1180, side: -1, sink: 0, frost: 0.4, t }); return c.svg + arcs(c.at.tips, b, 760, 1 - seg(up, 0, 0.55), t); };
SHOT[3] = (t, x) => {
  const s = x.s, w = x.word("L03", 2) + 0.3 - x.t0, up = seg(s, w, w + 0.75), lock = 1 - seg(s, w + 0.02, w + 0.3), cx = 600 + 24 * up, cy = 700 - 190 * up;
  return eyesFrame({ t, air: 0.4, z: 1 + 0.04 * lin(s, 0, x.d), gul: { dy: 40, expr: ex(s, [[0, "stiff"], [w + 0.1, "afraid", 0.4]]), talk: x.talk("L03", t), look: tk(s, [[0, [-0.85, 0]], [0.12, [-0.85, 0]], [0.2, [0.8, 0.1]], [0.32, [0.8, 0.1]], [0.45, [-0.2, 0.3]], [w, [-0.1, 0.25]], [w + 0.35, [0.5, 0.35]]]), combAt: [cx + 40, cy + 60], combPull: 0.7 * lock, frost: 0.2, tear: 0.2 }, breath: 1, bper: 1.5, bph: x.word("L03", 0) + 0.2, over: ({ G: b }) => comb3(t, s, up, b) });
};const eyes7 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, on = x.word("L09", 0) - x.f0, e = d - 0.95;
  return eyesFrame({ t, dark: 1, z: 1.12 + 0.12 * seg(q, 0.5, d + 0.2), at: [540, 1180], gul: { dy: -50, frost: 0.4, expr: ex(q, [[0, "stiff"], [on - 0.1, "blurt", 0.1], [e, "frozen", 0.3]]), talk: x.talk("L09", t), look: tk(q, [[0, [0.7, -0.4]], [0.05, [0.7, -0.4]], [0.2, [0, 0]], [e, [0, 0]], [e + 0.5, [0.05, -0.1]]]), pitch: tk(q, [[0, 0], [on - 0.05, -3], [on + 0.12, 3], [on + 0.5, 0]]), tear: 0.35 * seg(q, e, d) }, breath: q < e ? 1 : 0, bph: x.f0 + 0.35, over: ({ G: b }) => (q >= e ? puff({ at: b.at.mouth, k: 760, age: q - 0.35, sd: 2, a: 0.5 }) : "") });
};

// =====================================================================================================================================
// COMB: the iron right in front of us (4, 6)
// =====================================================================================================================================
const inMood = (x, m, fn) => { KK.mood(m); const s = fn(); KK.mood(x.mood, x.moodB, x.moodU); return s; };
const dim = (a, c = M.sky) => `<rect x="-160" y="-160" width="1400" height="2240" fill="${c}" opacity="${f2(a)}"/>`;
const nightWall = (t, a = 0.45) => lane("EYES", { t, dark: 1, snowfall: 0 }).back + dim(a);
SHOT[4] = (t, x) => ({ A: gap4, B: face4, C: strand4 })[x.framing](t, x);
// A: her one eye exactly where the tooth is missing
const gap4 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, gx = 555 - 30 * lin(q, 0, d), P4 = 262, z = Math.sin(clamp((q - 0.72) / 0.2) * Math.PI), R = lane("EYES", { t }), b = PP.bust({ x: 540 + 214, y: 880, k: 1240, t, idle: 0.3, yaw: -8, blink: z, frost: 0.3, snowIn: 0.35, snow: 0.35, expr: { name: "terror", mo: 0.05 }, look: tk(q, [[0, [-0.6, 0]], [0.3, [-0.6, 0]], [0.45, [0.25, -0.1]], [1.05, [0.25, -0.1]], [1.2, [-0.2, 0.2]]]), tear: 0.25 });
  const c = combNear({ x: gx, y: 900, t, frost: 0.7, bar: 40, pitch: P4 }), sh = `<path d="M-200 -200H1300V2200H-200Z${c.gapD}" fill-rule="evenodd" fill="${M.sky}" opacity=".5"/>`;   // the shadow of the iron lies on her: only the gap is free
  return wrap(1 + 0.04 * lin(q, 0, d), [540, 900], 0, 0, R.back + b.svg + breath({ at: b.at.mouth, k: 700, t, per: 0.9, life: 0.95, ph: x.f0 - 0.3, a: 0.5 }) + sh + c.svg);
};
// B: its face, very near and quite still; only the throat goes once, a thread of ice in the mouth trembles
const face4 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, th = Math.sin(clamp((q - 0.45) / 0.5) * Math.PI) ** 1.2, H = kara({ pose: "faces", x: 520, y: 800, k: 650, yaw: 8, pitch: 5, roll: -5, open: 0.35, throat: th, listen: 1, dark: 0.6, look: [-0.15, 0.75], t, light: { from: -1, col: M.snowL, a: 0.25 } }), a = H.at.F ? [H.at.lip[0] - 60, H.at.lip[1] + 40] : H.at.mouth, w = 5 * Math.sin(t * 41) * (0.3 + th), l = 210;
  const thread = `<path d="M${pt([a[0] - 9, a[1]])}Q${pt([a[0] - 4 + w * 0.4, a[1] + l * 0.6])} ${pt([a[0] + w, a[1] + l])}Q${pt([a[0] + 7 + w * 0.4, a[1] + l * 0.6])} ${pt([a[0] + 9, a[1]])}Z" fill="${E.breath}" opacity=".8" stroke="${INK}" stroke-width="3"/>`;
  return wrap(1 + 0.08 * seg(q, -0.3, d + 0.3), [540, 800], 0, 0, nightWall(t) + H.svg + thread);
};
// C: one long lock of her hair between the iron; the frost runs down it, on "bone" it breaks
const strand4 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, tb = x.word("L04", 15) + 0.04 - x.f0, fr = lerp(-160, 2060, seg(q, x.word("L04", "combs") - x.f0 - 0.15, tb - 0.04) ** 1.15), a = q - tb, brk = a > 0, yb = 985, sway = brk ? 26 * Math.exp(-3 * a) * Math.sin(a * 17) : 0, trem = !brk && fr > yb ? 2.5 * Math.sin(q * 110) : 0;
  const cx = (y) => 540 + 20 * Math.sin(y / 330 + 0.6) + 5 * Math.sin(t * 1.5 + y / 500) + trem, w = (y) => 66 + 9 * Math.sin(y / 210 + 1) + 5 * Math.sin(y / 77), ys = Array.from({ length: 24 }, (_, i) => -80 + i * 92), side = (g, m = 1, o = 0) => ys.map((y) => [cx(y) + g * w(y) * m + o, y]);
  const curve = (P, on) => { let c = `${on ? "L" : "M"}${pt(P[0])}`; for (let i = 1; i < P.length - 1; i++) c += `Q${pt(P[i])} ${pt([(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2])}`; return c + `L${pt(P[P.length - 1])}`; }, body = curve(side(-1)) + curve(side(1).reverse(), true) + "Z";
  const hairs = (cols, n, sd, ww) => Array.from({ length: n }, (_, i) => { const g = -0.86 + 1.72 * (i + 0.5) / n, P = ys.map((y, j) => [cx(y) + w(y) * (g + 0.12 * Math.sin(y / 260 + i * 1.7 + sd)), y]); return `<path d="${curve(P)}" fill="none" stroke="${cols[i % cols.length]}" stroke-width="${f1(ww * (0.6 + 0.8 * hash(i + sd)))}" stroke-linecap="round"/>`; }).join("");
  const loose = [[-1, 1.22, 3], [1, 1.3, 5], [1, 1.12, 9]].map(([g, m, o]) => `<path d="${curve(ys.map((y) => [cx(y) + g * w(y) * m + 14 * Math.sin(y / 190 + o + t), y]))}" fill="none" stroke="${M.hairS}" stroke-width="5"/>`).join("");
  const idc = KK.uid("fz"), jag = Array.from({ length: 13 }, (_, i) => [440 + i * 17, fr + 34 * (hash(i * 3.3) - 0.3) * (i % 2 ? 1 : -1)]), ice = (() => { const h1 = mix(M.hair, M.iceL, 0.6), h2 = mix(M.hairS, M.ice, 0.3); let sp = ""; for (let i = 0; i < 14; i++) { const y = 60 + i * 136 + 60 * hash(i), gr = clamp((fr - y) / 260); if (gr <= 0) continue; const g = hash(i * 1.7) > 0.5 ? 1 : -1, l = (9 + 14 * hash(i * 2.1)) * gr, up = -0.5 + hash(i * 5.7), p = [cx(y) + g * w(y) * 0.95, y]; sp += `M${pt([p[0], p[1] - 5 * gr])}L${pt([p[0] + g * l, p[1] + up * l])}L${pt([p[0], p[1] + 5 * gr])}Z`; }
    // frost flowers on the lock: fine feathers that grow up along the hair
    let fn = ""; for (let i = 0; i < 26; i++) { const y0 = 40 + i * 78 + 30 * hash(i * 4.4), gr = clamp((fr - y0) / 200); if (gr <= 0) continue; const g = (i % 2 ? 1 : -1), a0 = g * (0.15 + 0.35 * hash(i * 6.1)), L0 = (80 + 70 * hash(i * 2.9)) * gr, X = (u) => cx(y0 - L0 * u) + w(y0) * (g * 0.62 - g * 0.9 * u * (0.4 + 0.6 * hash(i))) + a0 * 10 * u, Y = (u) => y0 - L0 * u; fn += `M${pt([X(0), Y(0)])}L${pt([X(0.5), Y(0.5)])}L${pt([X(1), Y(1)])}`; for (let j = 1; j < 7; j++) { const u = j / 7, b = 24 * (1 - u * 0.75) * gr; for (const e of [-1, 1]) fn += `M${pt([X(u), Y(u)])}l${f1(e * b * 0.75)} ${f1(-b * 0.8)}`; } }
    return `<path d="${sp}" fill="${M.iceL}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><clipPath id="${idc}"><path d="M300 -200H800V${f1(fr)}L${jag.reverse().map(pt).join("L")}L300 ${f1(fr)}Z"/></clipPath><g clip-path="url(#${idc})"><path d="${body}" fill="${h1}" stroke="${INK}" stroke-width="8"/>${hairs([M.iceL, h2, M.ice, mix(M.hairS, M.ice, 0.12), E.glint], 11, 4, 7)}<path d="${curve(side(-1, 0.86))}" fill="none" stroke="${E.glint}" stroke-width="7" opacity=".85"/><path d="${fn}" fill="none" stroke="${mix(M.hairS, M.ice, 0.35)}" stroke-width="6" stroke-linecap="round" opacity=".55"/><path d="${fn}" fill="none" stroke="${E.glint}" stroke-width="3.2" stroke-linecap="round"/></g>`; })();
  const whole = loose + `<path d="${body}" fill="${M.hair}" stroke="${INK}" stroke-width="9"/>` + hairs([M.hairS, M.hairL, M.hairS, M.hair, M.hairL], 10, 1, 8) + ice;
  let lock = whole;
  if (brk) { const z = Array.from({ length: 11 }, (_, i) => [420 + i * 24, yb + (i % 2 ? 46 : -40) * (0.6 + 0.6 * hash(i * 7.1))]), i1 = KK.uid("bu"), i2 = KK.uid("bl"), i3 = KK.uid("wh"), fall = 90 * a + 1750 * a * a;
    lock = `<defs><g id="${i3}">${whole}</g></defs><clipPath id="${i1}"><path d="M200 -300H900V${yb}L${z.slice().reverse().map(pt).join("L")}L200 ${yb}Z"/></clipPath><clipPath id="${i2}"><path d="M200 2300H900V${yb}L${z.slice().reverse().map(pt).join("L")}L200 ${yb}Z"/></clipPath>` + (fall < 1150 ? `<g transform="translate(${f1(18 * a)} ${f1(fall)}) rotate(${f1(-9 * a)} 540 ${yb})"><g clip-path="url(#${i2})"><use href="#${i3}"/></g></g>` : "") + `<g transform="translate(0 ${f1(-16 * Math.exp(-5 * a))}) rotate(${f1(sway * 0.12)} 540 -400)"><g clip-path="url(#${i1})"><use href="#${i3}"/></g></g>`;
    let ch = ""; for (let i = 0; i < 26; i++) { const an = hash(i * 1.9) * Math.PI * 2, v = 260 + 720 * hash(i * 4.3), px = 540 + (hash(i) - 0.5) * 110 + Math.cos(an) * v * a * 0.8, py = yb + Math.sin(an) * v * a - 160 * a + 1100 * a * a, r = (9 + 22 * hash(i * 8.8)), rt = an + a * 9 * (hash(i * 3) - 0.5); ch += [0, 2.3, 3.9].map((b, j) => (j ? "L" : "M") + pt([px + Math.cos(rt + b) * r, py + Math.sin(rt + b) * r * 0.8])).join("") + "Z"; } if (a < 0.9) lock += `<path d="${ch}" fill="${M.iceL}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" opacity="${f2(clamp((0.9 - a) * 5))}"/>`; }
  const jolt = brk && a < 0.1 ? [7, -6, 3][Math.floor(a * 30)] ?? 0 : 0;
  return wrap(1.02 + 0.04 * lin(q, 0, d), [540, 985], jolt, jolt * 0.7, nightWall(t, 0.2) + lock + combNear({ x: 540 + trem, y: 960, t, pitch: 236, frost: 0.5 + 0.5 * clamp(fr / 1900), bar: 20 }).svg);
};
// 6A: it comes down the lane, slowly, heavy; a step every .62 s. Snow smoke round its feet
const walk6 = (t, q, d) => {
  const u = lin(q, 0, d), k = lerp(90, 150, u ** 1.2), st = q / 0.62 + 0.3, at = (z) => { const v = clamp(z / d), kk = lerp(90, 150, v ** 1.2), a = z / 0.62 + 0.3; return { x: lerp(640, 500, v) + 0.16 * kk * Math.sin(Math.PI * a), y: lerp(735, 640, v ** 1.2) + 0.13 * kk * Math.abs(Math.cos(Math.PI * a)), roll: 5 * Math.sin(Math.PI * a) }; }, a = at(q), fy = a.y + 5.9 * k;
  const C = kara({ pose: "beside", comb: false, t, ...a, k, step: st, yaw: 0, pitch: 10, look: [0, 0.5], open: 0.5, dark: 0.1, swing: 15 * Math.sin(Math.PI * st - 0.9), past: (z) => at(q + z - t), light: { from: -1, col: M.snowL, a: 0.35 } });
  let sm0 = ""; for (let i = 0; i < 9; i++) { const v = i / 8, w = k * (0.55 + 0.4 * hash(i * 3.3)), px = a.x + lerp(-1.3, 2.0, v) * k, py = fy + (0.14 * Math.sin(i * 2.3) + 0.1 * Math.sin(t * 1.4 + i)) * k; sm0 += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(w)}" ry="${f1(w * 0.3)}" fill="${i % 3 ? M.snow : M.snowL}" opacity="${i % 3 ? 0.5 : 0.34}"/>`; }
  const id = KK.uid("hz"), back = `<radialGradient id="${id}"><stop offset="0" stop-color="${M.snow}" stop-opacity=".5"/><stop offset="1" stop-color="${M.snow}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(a.x)}" cy="${f1(a.y + 1.5 * k)}" rx="${f1(3.6 * k)}" ry="${f1(4.6 * k)}" fill="url(#${id})"/>`;
  return back + C.svg + sm0;
};
// 6: through the sliding iron: the lane goes dark; this morning; the last two windows
SHOT[6] = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, iron = (gx) => { const c = inMood(x, "snow", () => combNear({ x: gx, y: 960, t, frost: 0.6, bar: 128, pitch: 178, tip: 1660, ang: -3 })); return c.svg; };
  if (x.framing === "A") return wrap(1.02 + 0.04 * lin(q, 0, d), [540, 1000], 0, 0, (() => { const R = lane("LANE6", { t, dark: 0.03 + 0.55 * lin(q, 0.5, d) }); return R.back + walk6(t, q, d) + R.front; })() + iron(720 - 170 * lin(q, 0, d)));
  if (x.framing === "C") return wrap(1.06 + 0.02 * lin(q, 0, d), [540, 1000], 0, 0, (() => { const R = lane("LANE6", { t, dark: lerp(0.6, 1, lin(q, 0.08, 0.6)) }); return R.back + R.front; })() + (q < 0.5 ? iron(300 - 900 * lin(q, 0, 0.5) ** 1.3) : ""));
  const [mx, my, mk] = V.DAY.people.mother, w = (n) => x.word("L07", n) - x.f0, u = tk(q, [[0, 0.03], [0.25, 0.03], [w("from") + 0.05, 0.55]]) + 0.45 * seg(q, w("it."), w("Her") + 0.12), look = seg(q, w("Her"), w("Her") + 0.3), c = V.DAY.chest;
  const P = PP.chestPush({ x: mx, y: my, k: mk, t, u, chest: [c[0], c[1] - 160], lidAt: (op) => KT.lidEdge({ x: c[0], y: c[1], k: c[2], open: op }, [0.2, 0.52]), lidPose: "rest", expr: ex(q, [[0, "calm"], [w("Her"), "afraid", 0.3]]), headYaw: lerp(40, -38, look), pitch: lerp(14, 0, look), look: look > 0.02 ? [lerp(0.5, -0.7, look), lerp(0.7, -0.1, look)] : [0.5, 0.7], apart: 1 }), drop = seg(u, 0.5, 0.6), cid = KK.uid("cb"), cb = drop < 1 ? `<clipPath id="${cid}"><rect width="1080" height="${c[1]}"/></clipPath><g clip-path="url(#${cid})">${comb({ x: P.comb[0], y: P.comb[1] - 6 + 290 * drop, ang: 90, k: 270, side: -1, frost: 0 }).svg}</g>` : "", R = room("DAY", { t, dayIn: 1, chestOpen: P.lid });
  const ex6 = q / 1.2, ir = ex6 < 1 ? `<g>${iron(100 - 640 * ease(ex6 * 0.9 + 0.1 * ex6))}</g>` : "";
  return wrap(1.26 + 0.1 * seg(q, 0.3, d), [560, 1120], 0, 0, R.back + P.back + P.front + cb + (u < 0.66 ? P.hands + R.front : R.front + P.hands) + (R.light ?? "")) + ir;
};

// =====================================================================================================================================
// 11: its eye in the hole of its hand; and now it has her voice
// =====================================================================================================================================
SHOT[11] = (t, x) => (x.framing === "B" ? hers11(t, x) : through11(t, x));
const through11 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, H = lookThrough({ x: 540, y: 800, k: 640, yaw: 0, pitch: 2, open: 0.62, slim: true, throat: soft3(x, "L13", t), listen: 1, dark: 0.15, look: tk(q, [[0, [0, 0.1]], [0.35, [0, 0.1]], [0.6, [-0.35, 0.55]]]), t, light: { from: 1, col: E.iceRim, a: 0.2 }, hand: { side: "R", k: 800, ang: 250, thumb: 1, from: [1190, 1760], bend: 1, len: [420, 420] } });
  const sw = 9 * Math.sin(t * 2.1) * Math.exp(-0.5 * q), C = combArm({ x: 215, y: 1500, ang: 262, hand: 262 + 36, side: 1, k: 360, from: [-60, 2130], len: [400, 330], bend: -1, hairIn: 1, t, owner: "kara.L" });
  return wrap(1 + 0.07 * seg(q, 0, d + 0.3), [708, 800], 0, 0, nightWall(t, 0.55) + flakes(t, { power: 0.2, wind: 0.3, layer: "back" }) + H.back + H.face + C.svg + H.front + bell(905, 1500, 210, sw, { ice: 0.7 }) + bell(1010, 1530, 190, sw * 0.8 + 4, { ice: 0.6 }) + flakes(t, { power: 0.25, wind: 0.3, layer: "front", skip: [{ x: 540, y: 800, rx: 330, ry: 230 }] }));
};
const hers11 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0;
  return eyesFrame({ t, dark: 1, flakes: 0.22 + 0.2 * lin(q, 0, d), wind: 0.35 + 0.2 * lin(q, 0, d), z: 1.14 + 0.1 * seg(q, 0, d), at: [540, 1180], gul: { dy: -50, yaw: tk(q, [[0, 0], [0.25, 0], [0.7, 20]]), bodyYaw: 0, roll: 3 * seg(q, 0.3, 0.9), frost: 0.4, expr: ex(q, [[0, "lipsShut"], [0.75, { name: "frozen", mo: 0, press: 0.8 }, 0.4]]), look: tk(q, [[0, [0, 0]], [0.15, [0.1, 0]], [0.35, [0.9, 0]]]), tear: tk(q, [[0, 0.3], [0.8, 0.3], [d, 0.7]]), wind: 0.12 + 0.2 * lin(q, 0, d), blink: q > 0.12 && q < 0.26 ? Math.sin((q - 0.12) / 0.14 * Math.PI) : 0 } });
};

// =====================================================================================================================================
// 12: she runs; it goes from roof to roof
// =====================================================================================================================================
// her arms when she runs: the elbows go back, not out
const pump12 = (o) => { const c = Math.cos(2 * Math.PI * o.step), k = o.k, h = (g) => { const f = (g * c + 1) / 2; return { at: [o.x + g * lerp(0.62, 0.2, f) * k, o.y + (lerp(1.95, 1.12, f) + 1.1 * f * (1 - f)) * k], z: lerp(-0.35, 0.72, f), pose: "fist", aim: [-g * lerp(0.05, 0.45, f), lerp(0.8, -0.85, f), lerp(0.2, 0.5, f)], pole: [g * 0.16, 0.35, -1], over: false }; }; return { L: h(-1), R: h(1) }; };
const runs = (o) => PP.runToUs({ ...o, hands: pump12(o) });
SHOT[12] = (t, x) => ({ A: run12, B: cross12, C: eave12 })[x.framing](t, x);
const lift12 = (R, F, st, body) => R.back + flakes(st.t, { power: st.p, wind: st.w, layer: "back" }) + body + R.front + flakes(st.t, { power: st.p, wind: st.w, layer: "front", skip: st.skip });
const run12 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, u = lin(q, 0, d), k = lerp(150, 190, u), gx = 540 - 10 * u, ph = 0.1 + q * 1.65, gy = lerp(985, 950, u) - 0.1 * k * Math.abs(Math.sin(2 * Math.PI * ph)), R = lane("RUN", { t, snowfall: 0 }), C = kara({ pose: "leap", t, k: 165, u: lin(q, 0.1, d - 0.05), T: 1.5, height: 30, slim: true, look: [0.2, 1] });
  const g = runs({ x: gx, y: gy, k, t, step: ph, bow: 13, lean: 3 * Math.sin(2 * Math.PI * ph), frost: 0.4, snowIn: 0.45, snow: 0.45, blink: 0, expr: "terror", talk: 0, look: tk(q, [[0, [0, 0]], [0.6, [0, 0]], [0.8, [-0.5, -0.9]]]), pitch: -4 });
  // the snow she kicks up: each boot throws a small cloud when it lands and leaves
  let pf = ""; for (let i = 0; i < 6; i++) { const n = i - 1, a = q - (n / 2 + 0.15) / 1.65, v = a / 0.42; if (v <= 0 || v >= 1) continue; const g = i % 2 ? 1 : -1, fx = gx + g * 0.2 * k, fy = gy + 4.2 * k; for (let j = 0; j < 9; j++) { const an = -Math.PI * (0.08 + 0.84 * hash(j * 2.7 + i)), sp = (0.35 + 0.65 * hash(j * 5.1 + i)) * k; pf += `<circle cx="${f1(fx + Math.cos(an) * sp * v)}" cy="${f1(fy + Math.sin(an) * sp * 0.8 * v + 0.75 * k * v * v)}" r="${f1((0.05 + 0.07 * hash(j * 3.9 + i)) * k * (1 - 0.6 * v))}"/>`; } pf += `<ellipse cx="${f1(fx)}" cy="${f1(fy)}" rx="${f1((0.25 + 0.45 * v) * k)}" ry="${f1((0.08 + 0.1 * v) * k)}" opacity="${f2(0.6 * (1 - v))}"/>`; }
  return wrap(1.03 + 0.03 * u, [540, 900], 0, 40, lift12(R, null, { t, p: 0.35, w: 0.45, skip: [{ x: gx, y: gy, rx: 130, ry: 170 }] }, C.svg + g.svg + `<g fill="${M.snowL}">${pf}</g>` + breath({ at: g.at.mouth, k, t, per: 0.7, life: 0.8, ph: x.f0, a: 0.6 })));
};
const cross12 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, u = lin(q, 0, d), k = lerp(400, 430, u), gx = 560, gy = 1150 - 20 * Math.abs(Math.sin(2 * Math.PI * (0.45 + q * 1.65))), R = lane("RUN", { t, snowfall: 0 }), C = kara({ pose: "leap", t, k: 300, from: [1500, 960], to: [-300, 1000], u: lerp(0.14, 0.86, u), T: 2.1, height: 120, slim: true, look: [0.1, 1] });
  const hy = tk(q, [[0, 8], [0.25, 8], [0.6, 34], [1.0, 20], [1.4, -28]]), g = runs({ x: gx, y: gy, k, t, legs: false, step: 0.45 + q * 1.65, lean: 6 * Math.sin(2 * Math.PI * (0.45 + q * 1.65)), bow: 9, headYaw: hy, yaw: 0, frost: 0.4, snowIn: 0.5, snow: 0.5, blink: 0, expr: "terror", pitch: -12 * seg(q, 0.2, 0.6), look: tk(q, [[0, [0.3, -0.2]], [0.3, [0.8, -0.9]], [0.75, [0, -1]], [1.3, [-0.8, -0.8]]]) });
  return wrap(1.02, [540, 1000], 0, 0, wrap(1.45, [540, 1000], 0, -60, R.back) + flakes(t, { power: 0.5, wind: 0.55, layer: "back" }) + C.svg + g.svg + breath({ at: g.at.mouth, k, t, per: 0.7, life: 0.8, ph: x.f0 + 0.2, a: 0.6 }) + flakes(t, { power: 0.5, wind: 0.55, layer: "front", skip: [{ x: gx, y: gy, rx: 230, ry: 290 }] }));
};
const eave12 = (t, x) => {
  const q = t - x.f0, d = x.f1 - x.f0, go = d - 0.62, R = lane("RUN", { t, snowfall: 0 }), [rx, ry] = V.RUN.roofs[2], land = 0.42, on = q < go, k = 190;
  const o = on ? { from: [1430, 520], to: [rx, ry], u: lerp(0.45, 1, lin(q, 0, land)), T: 1.0 } : { from: [rx, ry], to: [330, 560], u: lerp(0, 0.46, lin(q, go, d)), T: 1.0 }, bend = seg(q, 0.45, 1.0) * (1 - seg(q, go - 0.12, go + 0.1));
  const C = kara({ pose: "leap", t, k, height: 150, open: 0.3 + 0.3 * bend, ...o, look: [-0.25, 0.8], yaw: -30 + 18 * bend, pitch: 12 + 12 * bend, slim: true, throat: 0.5 + 0.5 * Math.sin(t * 9), swing: q > land ? 16 * Math.exp(-2.4 * (q - land)) * Math.sin((q - land) * 9) : 0, dark: 0.4 });
  const E0 = R.at.drips?.[2], sn = (a0, sd, h = 260) => { const u = (q - a0) / 1.2; if (u <= 0 || u >= 1) return ""; const a = [Math.max(720, (E0?.[0]?.[0] ?? 760)), E0?.[0]?.[1] ?? 800], b = [Math.min(1180, E0?.[1]?.[0] ?? 1180), E0?.[1]?.[1] ?? 800]; return roofSnow({ a, b, u, h, k: 34, sd, veil: 0.2 }); };
  return wrap(2.05 + 0.08 * lin(q, 0, d), [850, 700], -240, 300, lift12(R, null, { t, p: 0.6, w: 0.6 }, C.svg + sn(land, 3) + sn(go + 0.05, 9)));
};

// =====================================================================================================================================
// CORNER: 13 14
// =====================================================================================================================================
// 13, 14A: a small bent old woman from the side, her back half to us: a woollen shawl over head and hump, no opening, no face. s 0 worn .. 1 it has slid off and lies in the snow
const WORN = [[742, 1268], [722, 1200], [738, 1120], [772, 1064], [826, 1024], [884, 1010], [942, 1026], [996, 1078], [1030, 1180], [1046, 1330], [1052, 1480], [1050, 1594], [972, 1608], [908, 1588], [868, 1500], [828, 1405], [786, 1325]], HEAP = [[664, 1650], [622, 1636], [636, 1610], [676, 1588], [716, 1572], [756, 1580], [800, 1560], [846, 1572], [890, 1586], [930, 1606], [962, 1626], [976, 1648], [920, 1664], [860, 1656], [806, 1668], [752, 1658], [706, 1666]];
const oldCloth = (t, s = 0) => {
  const bx = [640, 1052], by = [1010, 1608], hx = [622, 976], hy = [1560, 1668], rel = (v, a) => (v - a[0]) / (a[1] - a[0]), sw = Math.sin(t * 1.5) * 3 * (1 - s), late = (v) => { const u = clamp(s * 1.25 - 0.25 * v); return u * u * (1.6 - 0.6 * u); }, slip = (y) => 34 * Math.sin(Math.PI * late(y));
  const mv = ([x, y], h) => { const v = rel(y, by), u = late(v), q = h ?? [lerp(hx[0] + 10, hx[1] - 10, rel(x, bx)), lerp(hy[0] + 14, hy[1] - 6, v)]; return [lerp(x, q[0], ease(u)) - slip(v) + sw * v, lerp(y, q[1], u)]; }, L = (l) => l.map((p) => mv(p));
  const c = mix(M.sleeve, M.snowS, 0.34), cd = mix(M.sleeveS, M.sleeve, 0.35), cl = mix(M.sleeve, M.snow, 0.52), lw = 7, S = WORN.map((p, i) => mv(p, HEAP[i])), d = PC(S, [0, 11, 13]), id = KK.uid("oc"), st = (P, w, col, a = 1) => `<path d="${tube(L(P), P.map((_, i) => (i === 0 || i === P.length - 1 ? 0.5 : w)))}" fill="${col}" opacity="${a}"/>`;
  // fringe along the free edge and the hem: twisted wool
  let fr = "", fi = ""; const edge = [S[11], S[12], S[13], S[14], S[15], S[16], S[0]], N = 46; for (let i = 0; i <= N; i++) { const z = i / N * 6, j = Math.min(5, Math.floor(z)), f = z - j, x = lerp(edge[j][0], edge[j + 1][0], f), y = lerp(edge[j][1], edge[j + 1][1], f) - 3, l = (30 + 12 * hash(i * 3.1)) * (1 - 0.6 * s), a = 0.18 * Math.sin(i * 1.7) + 0.05 * Math.sin(t * 2 + i) - 0.12; const q = tube([[x, y], [x + a * l * 0.5, y + l * 0.55], [x + a * l, y + l]], [8, 9, 5]); fr += q; }
  fi = `<path d="${fr}" fill="${mix(c, cl, 0.45)}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/>`;
  let wool = ""; for (let i = 0; i < 90; i++) { const x = lerp(635, 1045, hash(i * 2.3)), y = lerp(1060, 1590, hash(i * 4.9)), q = mv([x, y]), g = i % 2 ? 1 : -1; wool += `M${pt(q)}l${f1(7)} ${f1(g * 6)}`; }
  const inside = st([[800, 1048], [790, 1150], [816, 1300], [880, 1470], [920, 1590]], 22, cd, 0.95) + st([[864, 1016], [872, 1160], [906, 1330], [960, 1600]], 17, cd, 0.9) + st([[940, 1030], [958, 1200], [988, 1400], [1004, 1596]], 20, cd, 0.85) + st([[1030, 1150], [1022, 1400], [1040, 1590]], 50, cd, 0.75) + st([[768, 1090], [752, 1190], [790, 1310]], 34, cd, 0.6)
    + st([[784, 1066], [830, 1036], [884, 1024], [940, 1040], [984, 1082]], 13, cl, 0.9) + st([[834, 1090], [840, 1230], [880, 1390], [934, 1540]], 7, cl, 0.75) + st([[912, 1090], [924, 1260], [962, 1430], [984, 1570]], 7, cl, 0.7)
    + `<path d="${wool}" stroke="${cl}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".32"/>` + [26, 40].map((o) => { const E2 = edge.map(([x, y], i) => [x + (i < 2 ? 0 : o * 0.75), y - o * (i < 3 ? 1 : 0.55)]); return `<path d="${PC(E2, [], false)}" fill="none" stroke="${o === 26 ? M.sleeveS : cl}" stroke-width="${o === 26 ? 9 : 4}" opacity=".8"/>`; }).join("");
  const snow = s < 0.5 ? `<path d="${PC(L([[806, 1040], [846, 1014], [890, 1000], [940, 1018], [976, 1052], [930, 1040], [890, 1030], [850, 1038]]), [0, 4])}${PC(L([[664, 1116], [696, 1082], [740, 1070], [778, 1094], [744, 1092], [704, 1100]]), [0, 3])}" fill="${M.snowL}"/>` : "";
  // the head: bowed low before the hump, tied up in the same wool, turned from us; two ends of the knot in the nape
  const hd = PC(L([[644, 1204], [650, 1138], [690, 1090], [742, 1080], [788, 1108], [806, 1160], [794, 1218], [756, 1268], [708, 1290], [662, 1266]])), hid = KK.uid("oh"), knot = PC(L([[790, 1178], [836, 1196], [872, 1244], [838, 1236], [832, 1272], [806, 1230], [784, 1214]]), [2, 4]), hc = mix(c, M.sleeveS, 0.22);
  const head = `<path d="${knot}" fill="${hc}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><clipPath id="${hid}"><path d="${hd}"/></clipPath><path d="${hd}" fill="${hc}"/><g clip-path="url(#${hid})">${st([[798, 1130], [770, 1230], [700, 1296]], 40, cd, 0.85)}${st([[690, 1096], [720, 1150], [788, 1192]], 10, cd, 0.9)}${st([[652, 1160], [706, 1192], [786, 1200]], 10, cd, 0.9)}${st([[660, 1244], [716, 1232], [788, 1206]], 9, cd, 0.9)}${st([[654, 1180], [662, 1136], [700, 1104], [748, 1096]], 10, cl, 0.85)}${st([[664, 1216], [712, 1214], [764, 1204]], 5, cl, 0.6)}<path d="${hd}" fill="none" stroke="${E.iceRim}" stroke-width="13" opacity=".35"/></g><path d="${hd}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
  const body = fi + `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${id})">${inside}<path d="${d}" fill="none" stroke="${E.iceRim}" stroke-width="15" opacity=".35"/></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>` + head + snow;
  // the dark dress under it and the long sleeve
  const D = PC(L([[748, 1290], [712, 1390], [696, 1500], [682, 1606], [790, 1618], [940, 1610], [920, 1300]]), [3, 5]), ds = mix(M.sleeveS, M.sleeve, 0.3), dress = `<path d="${D}" fill="${ds}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>` + st([[736, 1430], [722, 1510], [716, 1604]], 9, mix(M.sleeve, M.snowS, 0.25), 0.8) + st([[790, 1440], [786, 1520], [796, 1606]], 13, INK, 0.5);
  const sl = mix(M.sleeve, M.snowS, 0.12), Sv = PC(L([[880, 1240], [800, 1272], [722, 1300], [710, 1348], [722, 1400], [800, 1432], [900, 1470]]), [2, 4]), sid = KK.uid("os"), sleeve = `<clipPath id="${sid}"><path d="${Sv}"/></clipPath><path d="${Sv}" fill="${sl}"/><g clip-path="url(#${sid})">${st([[712, 1398], [790, 1404], [880, 1430]], 44, M.sleeveS, 0.9)}${st([[738, 1320], [790, 1310], [850, 1300]], 7, mix(M.sleeve, M.snow, 0.4), 0.8)}${st([[744, 1366], [790, 1352], [836, 1356]], 8, M.sleeveS, 0.9)}<path d="${PC(L([[744, 1296], [734, 1348], [744, 1402]]), [], false)}" fill="none" stroke="${M.sleeveS}" stroke-width="6"/></g><path d="${Sv}" fill="none" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>`;
  return { under: s < 1 ? dress : "", front: sleeve + body };
};
const OFFER = [650, 1345], MK = 112, mitts = (t, dx = 0, dy = 0) => ([a, b]) => KT.mittensPair({ x: a + dx, y: b + dy, k: MK, swing: 7 * Math.sin(t * 2.3) });
SHOT[13] = (t, x) => {
  const s = x.s, d = x.d, w = (n) => x.word("L16", n) - x.t0, sm1 = seg(s, w(0), w(0) + 0.7), go = seg(s, w(2), d - 0.15), rch = seg(s, w(3), d - 0.1), R = lane("CORNER", { t, snowfall: 0 }), C = kara({ pose: "fold", u: 0, t, hole: false, offer: OFFER, held: mitts(t) }), O = oldCloth(t), g0 = G("CORNER"), k = g0.k, gx = g0.x + lerp(-28, 40, go), gy = g0.y - 20 * Math.abs(Math.sin(Math.PI * 2 * go));
  // her two bare hands, apart, palms up; the near one reaches out, the other one stays open beside her
  const hR = [lerp(gx + 1.02 * k, 500, rch), lerp(gy + 1.36 * k, 1392, rch) + 4 * Math.sin(t * 2)], hL = [gx - 0.5 * k, gy + lerp(1.72, 1.86, go) * k + 4 * Math.sin(t * 2 + 1)], g = PP.person("gul", { x: gx, y: gy, k, t, yaw: 34, headYaw: 38, pose: "stand", to: "walk", toU: Math.sin(Math.PI * go), step: 0.05 + 0.5 * go, stride: 0.95, lean: 4 * go, expr: ex(s, [[0, "listening"], [w(0) + 0.1, "smile", 0.5], [w(4), "joy", 0.5]]), look: [lerp(0.1, 0.75, sm1), lerp(0.85, 0.12, sm1)], pitch: lerp(14, 0, sm1), blink: s > 0.35 && s < 0.5 ? 1 : 0, frost: 0.4, snowIn: 0.5, snow: 0.5, hands: { R: { at: hR, z: 0.5, pose: "flat", aim: [1, lerp(-0.12, -0.05, rch), 0.45], palm: "up", swing: 14 }, L: { at: hL, z: 0.45, pose: "flat", aim: [-0.75, 0.35, 0.5], palm: "up", swing: 30, over: false } } });
  return wrap(1.05 + 0.06 * seg(s, 0, d + 0.4), [540, 1240], 0, 0, R.back + flakes(t, { power: 0.5, wind: 0.4, layer: "back" }) + O.under + g.svg + C.hands + O.front + breath({ at: g.at.mouth, k: 260, t, per: 1.7, ph: x.t0 + 0.2, dir: [0.8, 0.1], a: 0.6 }) + R.front + flakes(t, { power: 0.5, wind: 0.4, layer: "front", skip: [{ x: 250, y: 1130, rx: 170, ry: 210 }, { x: 650, y: 1380, rx: 140, ry: 130 }] }));
};
SHOT[14] = (t, x) => {
  // the snow behind the hand, seen through the hole
  const through = ({ hole: h, holePath: hp }) => { const id = KK.uid("ho"), T = (d) => (typeof hp === "string" && hp ? hp : d), c = `M${pt([h.x - h.r, h.y])}a${f1(h.r)} ${f1(h.r)} 0 1 0 ${f1(2 * h.r)} 0a${f1(h.r)} ${f1(h.r)} 0 1 0 ${f1(-2 * h.r)} 0Z`; let fl = ""; for (let i = 0; i < 7; i++) { const u = (t * 1.5 + hash(i * 3.1)) % 1; fl += `<circle cx="${f1(h.x + (hash(i * 7.7) - 0.5) * 1.9 * h.r)}" cy="${f1(h.y + (u - 0.5) * 2.6 * h.r)}" r="${f1(1.6 + 1.8 * hash(i))}" fill="${M.snowL}"/>`; } return `<clipPath id="${id}"><path d="${T(c)}"/></clipPath><g clip-path="url(#${id})"><rect x="${f1(h.x - 40)}" y="${f1(h.y - 40)}" width="80" height="80" fill="${M.snowS}"/><path d="M${pt([h.x - 40, h.y + 3])}L${pt([h.x + 40, h.y - 3])}V${f1(h.y + 40)}H${f1(h.x - 40)}Z" fill="${M.snow}"/>${fl}<path d="${T(c)}" fill="none" stroke="${INK}" stroke-width="5"/></g>`; };
  const q = t - x.f0, d = x.f1 - x.f0, A = x.framing === "A", R = lane("CORNER", { t, snowfall: 0 }), a = (l) => flakes(t, { power: 0.75, wind: 0.5, layer: l, skip: A ? [{ x: OFFER[0], y: 1343, rx: 90, ry: 90 }] : [] });
  if (A) { const w = seg(q, 0, 0.17), C = kara({ pose: "fold", u: 0, t, offer: OFFER, reveal: w, held: mitts(t, 47 * (1 - w), -78 * (1 - w)) }), h = C.at.hole; return wrap(2.7 + 0.25 * lin(q, 0, d), [h.x, h.y], 540 - h.x, 930 - h.y, ((O) => R.back + O.under + C.hands + through(C.at) + O.front + R.front + a("front"))(oldCloth(t))); }
  const u0 = 0.12, u = tk(q, [[u0, 0], [0.68, 0.4], [1.0, 0.47], [1.68, 1]]), gone = clamp((q - 1.75) / 0.5) ** 1.5, dr = clamp((q - u0 - 0.1) / 0.45), at0 = [OFFER[0] + 6, 1304], fl = [590, 1530], let_ = q > u0 + 0.1;
  const C = kara({ pose: "fold", u, gone, t, offer: OFFER, reveal: 1, open: 0.05 + 0.3 * u, look: tk(q, [[0, [-0.7, 0.6]], [0.6, [-0.8, 0.9]]]), held: let_ ? () => "" : mitts(t) }), m = let_ ? [lerp(at0[0], fl[0], dr), lerp(at0[1] , fl[1], dr * dr)] : null;
  const cl = lin(q, 0.1, 0.62), O = oldCloth(t, cl), st = seg(q, 0.35, 0.75) * 0.5 + seg(q, 0.85, 1.25) * 0.5, up = seg(q, 0.3, 1.5), g = PP.person("gul", { x: 290 - 95 * st, y: 1130 + 14 * Math.sin(st * Math.PI * 2) ** 2, k: 260, t, pose: "walk", step: 0.3 - 0.5 * st, stride: 0.7, yaw: 38, headYaw: 40 - 8 * up, pitch: -24 * up, lean: -5 * Math.sin(Math.PI * clamp(q / 1.6)), expr: ex(q, [[0, "smile"], [0.12, "terror", 0.3]]), look: [0.6, lerp(0.3, -1, up)], blink: 0, frost: 0.4, snowIn: 0.55, snow: 0.55, wind: -0.15 });
  const sn = (a0, sd) => { const v = (q - a0) / 1.2; return v <= 0 || v >= 1 ? "" : roofSnow({ a: [600, V.CORNER.eave + 10], b: [1160, V.CORNER.eave - 10], u: v, h: 330, k: 46, sd, veil: 0.2 }); };
  return wrap(1.03 - 0.02 * lin(q, 0, d), [540, 1240], 0, 0, R.back + a("back") + C.back + (m ? `<g transform="translate(0 ${f1(m[1] * 0.42 * dr)}) scale(1 ${f2(1 - 0.42 * dr)})">${KT.mittensPair({ x: m[0], y: m[1], k: MK, swing: 62 * dr, spread: 0.42 + 0.2 * dr })}</g>` : "") + g.svg + C.front + (cl < 1 ? O.under : "") + O.front + breath({ at: g.at.mouth, k: 260, t, per: 0.9, life: 1, ph: x.f0 + 0.5, dir: [0.8, 0.1], a: 0.6 }) + sn(1.25, 4) + sn(1.8, 8) + R.front + a("front"));
};

export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }

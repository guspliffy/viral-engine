// Jiangshi: THE LOVING FATHER, THE HUG AND THE CHANGE, shots 11-22. SB (Opus 5.6), 22 Dec 2026. Contract: CLIP/briefs/S0-scenes.md.
// ============================== USAGE ==============================
//   import * as SB from "./legend-js-scene-dad.mjs";      the board does JS.resetIds() + JS.mood() first
//   SB.draw(shot, t, x) -> svg body (set, people, breath, light; the board adds mood, grade, vignette, grain, captions).   HAS = the shots that stand.   x = the board's kit (kitAt).
//   SB.cloudsOf(shot, t, x) -> owners with a visible cloud in this frame ("girl", "mom"; never "dad").     SB.airOf(shot, t, x) -> the smallest clear air (px) between Dad's chin and her crown, null where it doesn't apply.
//   SB.near(st)         camera NEAR (12, 13, 15): st = { t, z, at, dx, dy, dad: svg | {..}, girl, over, room, mom: { t0 } }     SB.candle(st)   camera CANDLE (16-18)
//   SB.sparrow(pose, st, head) -> { svg, b, h }    one whole girl.   head.hist = (t) => ({ lean, droll, dyaw }): the braid lags behind it.   head.mid = svg between body and hands.
//   SB.lit(svg, { dir: 1 | -1 (the light is on screen right | left), amt, rim, sh, col })    the light pass over one person.     SB.tk / ex / go / seg   eased tracks.
// Pure functions of t. No random, no clock. Never an absolute board time: x.s, x.d, x.u, x.word().
// ===================================================================
import * as JS from "./legend-js-look.mjs";
import * as JP from "./legend-js-plan.mjs";
import * as JH from "./legend-js-hall.mjs";
import * as JX from "./legend-js-props.mjs";
import * as B from "./folklore/cast/js-breath.mjs";
import * as BD from "./folklore/cast/js-bodies.mjs";
import { girlHead, momHead, blinkAt } from "./folklore/cast/js-heads.mjs";
import * as SC from "./legend-js-scene-hunger.mjs";
import { dad, change, jerk } from "./folklore/cast/js-dad.mjs";
const { M, E, clamp, lerp } = JS, r1 = (v) => Math.round(v * 10) / 10;

// ---------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const slow = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);
const bump = (s, a, len = 0.34) => { const u = (s - a) / len; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * Math.pow(u, 0.6)); };
const W = (x, id, n) => x.word(id, n) - x.t0;                                   // a word, in seconds of the shot
const chat = (t) => clamp(0.42 + 0.34 * slow(t, 4.1) + 0.24 * slow(t, 2.7, 1.3));   // her own rhythm when she talks and talks

// ---------- light on people: a violet shadow side away from the lamp, one 4 px rim just inside the ink on the lamp's side. Crisp, never a veil.
export function lit(svg, o = {}) {
  if (!svg) return ""; const id = JS.uid("l"), dir = o.dir ?? -1, amt = o.amt ?? 1, w = o.w ?? 4, sh = (o.sh ?? 26) * dir;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-160" y="-160" width="1400" height="2240" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.35)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.42)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="#2a1240" flood-opacity="${r1(0.46 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.35)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? E.rim}" flood-opacity="${o.rim ?? 0.9}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const shell = (s, body) => { const z = s.z ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${JP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };

// ---------- people
export function sparrow(pose, st, ho = {}) {
  const b = BD.girlBody(pose, { seed: 1, light: -1, ...st }), at = b.at.headAt, { droll = 0, dyaw = 0, mid = "", hist, ...o } = ho, now = hist?.(st.t), F = st.flip ? -1 : 1, roll0 = o.roll ?? at.roll;
  const past = hist && ((q) => { const v = hist(q); return { x: at.x + ((v.lean ?? 0) - (now.lean ?? 0)) * 0.0384 * st.k * F, y: at.y, roll: roll0 + (v.droll ?? 0), yaw: (o.yaw ?? at.yaw) + (v.dyaw ?? dyaw) }; });
  const h = girlHead({ ...(past ? { past } : {}), t: st.t ?? 0, seed: 1, light: -1, ...at, ...o, yaw: (o.yaw ?? at.yaw) + (now?.dyaw ?? dyaw), roll: roll0 + (now?.droll ?? 0) + droll });
  return { b, h, body: h.back + b.back + b.front + h.front, hands: b.handsUnder + mid + b.hands, svg: h.back + b.back + b.front + h.front + b.handsUnder + mid + b.hands };
}
const V = (n, w = "dad") => { const [x, y, k] = JP.VIEWS[n].people[w]; return { head: [x, y], k }; };
let AIR = new Set(), GAP = null;                                                 // filled while a frame is drawn, read by cloudsOf / airOf
const off = (m, dir, d) => [m[0] + Math.cos(dir * Math.PI / 180) * d, m[1] + Math.sin(dir * Math.PI / 180) * d];   // a face that looks at us: the cloud starts beside the lips
const breath = (who, o) => { if (B.puffs(o).length) AIR.add(who); return B.breathing(o); };
const puff = (who, o) => { if (o.u > 0 && o.u < 1) AIR.add(who); return B.cloud(o); };
// Mom asleep in the bed, small: { back (before R.mid = her quilt), air }
function momBed([x, y, k], t, o = {}) {
  const per = 3.2, phase = o.phase ?? 0, e = B.exhale(t, { period: per, phase }), b = BD.momBody(o.turn !== undefined ? "turnOver" : "lie", { head: [x, y], k, flip: true, t, seed: 3, light: -1, breath: 1 - e, ...(o.turn !== undefined ? { u: o.turn } : {}) });
  const h = momHead({ ...b.at.headAt, expr: "asleep", t, seed: 3, light: -1 }), m = h.at.mouth;
  return { back: h.back + b.back + b.front + h.front + b.handsUnder + b.hands, air: o.air === false ? "" : breath("mom", { t, x: m[0], y: m[1], dir: -70, size: k * 1.75, period: per, phase, seed: 7 }), lung: 1 - e };
}

// =====================================================================================================================================
// NEAR: 12, 13, 15
// =====================================================================================================================================
export function near(st) {
  const mo = momBed([...JH.hall("NEAR", 0).at("pillow"), 78], st.t, st.mom), R = JH.hall("NEAR", st.t, { candle: 1, breath: mo.lung, ...st.room });
  return shell({ at: [540, 1000], ...st }, R.back + mo.back + R.mid + mo.air + lit(st.girl, { dir: -1, sh: 20 }) + (st.under ?? "") + lit(st.dad, { dir: -1, sh: 30, amt: 0.8 }) + (st.hands ? lit(st.hands, { dir: -1, sh: 14, amt: 0.7 }) : "") + R.front + (st.over ?? "") + R.light);
}
const S = {}, A = {};
S[12] = (t, x) => {
  const s = x.s, no = W(x, "L11", 8), G = V("NEAR", "girl"), D = V("NEAR"), up = go(s, 0.75, 1.15, 0.04);
  const hist = (q) => { const v = q - x.t0; return { lean: tk(v, [[0, -3], [0.14, -4], [0.34, 5], [0.9, 0], [1.6, 2], [x.d, 0]]) + 0.7 * slow(v, 1.9) * seg(v, 0.5, 0.8) * (1 - seg(v, 2.0, 2.6)), droll: tk(v, [[0, -4], [0.14, -7], [0.34, 5], [1.0, -3], [2.2, 2], [x.d, 0]]) }; };
  const g = sparrow("side", { ...G, t, lean: hist(t).lean, sh: 0.9 * (1 - seg(s, 0.12, 0.4)), breath: 1 - B.exhale(t, { period: 1.7, phase: x.t0 + 1.55 }), near: { pose: "rest" } }, { hist,
    expr: ex(s, [[0, "curious"], [0.14, "joyCry", 0.2], [2.3, "love", 0.4], [no + 0.75, { name: "love", ms: 0.35, bi: 0.06, open: 1.08, bl: 0.5 }, 0.45]]), hold: 1 - seg(s, 0.12, 0.2), look: tk(s, [[0, [0.6, -0.35]], [no - 0.1, [0.6, -0.35]], [no + 0.12, [0.8, 0.12]], [x.d, [0.8, 0.12]]]),
    tears: tk(s, [[0.5, 0], [2.6, 0.62], [x.d, 0.68]]), blink: s > 0.6 && s < no ? blinkAt(t, 1) : 0, talk: 0.5 * bump(s, 0.14, 0.3) + 0.25 * seg(s, 0.7, 0.9) * (1 - seg(s, 1.7, 1.9)) * clamp(0.5 + slow(s, 3.6)) });
  const say = seg(s, 2.55, 2.65) * (1 - seg(s, 3.85, 3.95)) * clamp(0.35 + 0.4 * slow(s, 3.7) + 0.25 * slow(s, 2.3, 1)), lau = seg(s, 0.7, 0.9) * (1 - seg(s, 1.9, 2.3));
  const sh = [G.head[0] + 0.12 * G.k, G.head[1] + 1.1 * G.k], n0 = [660, 1700];
  const d = dad("awakeBust", { ...D, t, seed: 5, light: -1, yaw: tk(s, [[0, -58], [0.5, -54], [2.4, -60]]), pitch: tk(s, [[0, 6], [0.4, 1], [0.95, 9], [1.9, 7], [2.5, 5], [x.d, 7]]) + 2.2 * lau * slow(s, 2.6), roll: tk(s, [[0, 0], [0.4, 3], [1.0, -5], [2.2, -2], [x.d, -4]]),
    expr: ex(s, [[0, "know"], [0.36, { name: "soft", open: 0.35, low: 0.4 }, 0.12], [0.66, "laugh", 0.25], [2.1, "love", 0.4]]), look: tk(s, [[0, [-0.6, 0.35]], [x.d, [-0.55, 0.45]]]), blink: Math.max(bump(s, 0.34, 0.36), s > 1 ? blinkAt(t, 5) : 0), talk: say + 0.12 * lau * clamp(slow(s, 2.6)), near: { grip: mixV(n0, sh, up), pose: "flat", ang: lerp(120, 178, up) } });
  const m = (q) => g.h.at.mouth[q], burst = puff("girl", { x: 372, y: 1062, dir: -48, u: (s - 0.14) / 1.5, size: 400, seed: 4 });   // it stays between the two and thins out: never round his head, or it reads as his
  const air = breath("girl", { t, x: m(0), y: m(1), dir: -20, size: 235, period: 1.7, phase: x.t0 + 1.55, from: x.t0 + 1.5, to: x.t1 - 0.2, seed: 9 });
  return near({ t, z: lerp(1.03, 1.1, ease(x.u)), at: [520, 1000], mom: { phase: x.t0 + 0.5 }, dad: d.back + d.front, girl: g.svg, under: burst, hands: d.handsUnder + d.hands, over: air });
};
S[13] = (t, x) => {
  const s = x.s, tell = W(x, "L12", 5), G = V("NEAR", "girl"), D = V("NEAR"), up = go(s, 0, 0.36, 0.03), wipe = seg(s, 0.42, 0.78), low = seg(s, 1.35, 1.75);
  const hist = (q) => { const v = q - x.t0; return { lean: tk(v, [[0, 0], [0.4, 2], [tell, 1], [tell + 0.3, -3]]), droll: tk(v, [[0, 0], [0.5, 7], [1.3, 5], [tell, 2], [tell + 0.25, -3]]) }; };
  const g = sparrow("side", { ...G, t, lean: hist(t).lean, sh: 0.5 * seg(s, tell, tell + 0.3), breath: 1 - B.exhale(t, { period: 1.9, phase: x.t0 + 0.1 }) }, { hist,
    expr: ex(s, [[0, { name: "love", ms: 0.35, bi: 0.06, open: 1.08, bl: 0.5 }], [0.3, "bliss", 0.25], [0.95, "love", 0.3], [1.35, "worry", 0.4], [tell, "wide", 0.22]]), look: tk(s, [[0, [0.7, 0]], [1, [0.65, -0.35]]]), tears: lerp(0.68, 0.55, wipe) * (1 - wipe), blink: s > 1 && s < tell ? blinkAt(t, 1) : 0 });
  const eye = g.h.at.eyeR, a = [G.head[0] + 0.12 * G.k, G.head[1] + 1.1 * G.k], c = [eye[0] - 8 - 34 * wipe, eye[1] + 40 - 6 * wipe], c2 = [c[0] - 4, c[1] + 22];
  const d = dad("awakeBust", { ...D, t, seed: 5, light: -1, head: [D.head[0] - 26 * seg(s, tell - 0.35, tell + 0.25), D.head[1] + 8 * seg(s, tell - 0.35, tell + 0.25)], lean: -2 * seg(s, tell - 0.35, tell + 0.25), yaw: -60, pitch: tk(s, [[0, 7], [0.5, 10], [1.0, 5], [tell, 9]]), roll: tk(s, [[0, -4], [0.6, -7], [1.2, -1], [tell, -4]]),
    expr: ex(s, [[0, "love"], [0.55, "soft", 0.3], [1.0, "serious", 0.45], [1.7, "pleading", 0.35]]), look: tk(s, [[0, [-0.6, 0.4]], [0.95, [-0.6, 0.4]], [1.1, [-0.2, 0.75]], [1.45, [-0.2, 0.75]], [1.6, [-0.6, 0.35]]]), talk: x.talk("L12", t), blink: Math.max(bump(s, 1.02, 0.2), blinkAt(t, 5)), near: { grip: mixV(a, mixV(c, c2, low), up), pose: up < 0.5 ? "flat" : "thumb", side: up < 0.5 ? undefined : -1, size: 0.86, ang: lerp(178, 262, up), touch: { id: "girl", at: c } } });
  const m = g.h.at.mouth, air = breath("girl", { t, x: m[0], y: m[1], dir: -28, size: 200, period: 1.9, phase: x.t0 + 0.1, to: x.t0 + 1.2, seed: 12 });
  return near({ t, z: lerp(1.2, 1.3, ease(x.u)), at: [500, 1080], mom: { phase: x.t0 - 1.1 }, dad: d.back + d.front, girl: g.svg, hands: d.handsUnder + d.hands, over: air });
};
S[14] = (t, x) => {
  const s = x.s, v = W(x, "L13", 0), shake = clamp((s - v - 0.1) / 0.95);
  return SC.mouth({ t, adult: "dad", u: go(s, -0.06, 0.15, 0.05), z: lerp(1.5, 1.56, ease(x.u)), at: [450, 1150], dx: 20, dy: -150, room: { candle: 1 },
    girlHead: { expr: ex(s, [[0, "wide"], [0.12, "begging", 0.15], [v + 0.5, "no", 0.35]]), talk: x.talk("L13", t), shake: shake > 0 && shake < 1 ? shake : 0, look: [0.7, -0.6], tears: tk(s, [[0.2, 0.1], [x.d, 0.9]]), blink: s > 0.9 ? blinkAt(t, 1) : 0 }, girlSt: { sh: 0.4 },
    dad: { seed: 5, light: -1, expr: ex(s, [[0, "pleading"], [0.1, { name: "afraid", open: 1.3 }, 0.1], [0.55, "soft", 0.45], [1.1, "sad", 0.5]]), look: [-0.65, 0.4], blink: Math.max(bump(s, 0.62, 0.24), s > 1 ? blinkAt(t, 5) : 0), pitch: tk(s, [[0, 5], [0.14, 1], [0.7, 8], [x.d, 10]]), roll: tk(s, [[0, 0], [0.16, 3], [0.8, -3], [x.d, -5]]) },
    air: (at) => breath("girl", { t, x: at.girlMouth[0] + 22, y: at.girlMouth[1] + 10, dir: 20, size: 130, period: 9, phase: x.t0 + 1.05, seed: 14, words: [[x.at("L13") + 0.02, x.at("L13") + 0.4]] }) });
};
S[15] = (t, x) => {
  const s = x.s, pa = W(x, "L14", 3), hu = W(x, "L14", 7), G = V("NEAR", "girl"), D = V("NEAR"), up = go(s, 0.1, 0.62, 0.04), rel = seg(s, 0, 0.35);
  const hist = (q) => { const v = q - x.t0; return { lean: tk(v, [[0, 2], [pa, 0], [pa + 0.5, -4], [x.d, -3]]), droll: tk(v, [[0, 0], [pa, 3], [pa + 0.5, -4], [hu + 0.3, -2], [x.d, -6]]) }; };
  const hold = [mixV([600, 1230], [476, 1500], rel)[0], mixV([600, 1230], [476, 1500], rel)[1] + 3 * slow(s, 0.35)];
  const g = sparrow("side", { ...G, t, lean: hist(t).lean, sh: 0.35 * seg(s, pa, pa + 0.4), breath: 1 - B.exhale(t, { period: 2.0, phase: x.t0 + 0.3 }), near: { pose: "flat", grip: [hold[0] - 8, hold[1] - 6], ang: 8, bend: 1 } }, { hist,
    expr: ex(s, [[0, "worry"], [pa, "wide", 0.25], [hu + 0.35, "no", 0.4]]), look: tk(s, [[0, [0.7, -0.35]], [pa - 0.1, [0.7, -0.35]], [pa + 0.08, [0.8, 0.35]], [1.3, [0.8, 0.35]], [1.45, [0.7, -0.3]]]), tears: tk(s, [[hu, 0], [x.d, 0.6]]), blink: blinkAt(t, 1) });
  const pin = mixV(mixV([700, 1420], [548, 1110], up), [632, 1285], seg(s, hu - 0.22, hu + 0.3)), yd = tk(s, [[0, -60], [hu - 0.06, -60], [hu + 0.16, -40]]);
  const PP = JX.paper({ state: "held", x: pin[0], y: pin[1], k: 0.74 * D.k, ang: 4 + 3 * slow(s, 0.6) - 9 * bump(s, 0.45, 0.7), t, yaw: 0, draught: 0.15, first: 1 });
  const d = dad("awakeBust", { ...D, t, seed: 5, light: -1, yaw: yd, pitch: tk(s, [[0, 9], [0.5, 6], [hu - 0.05, 5], [hu + 0.2, 10], [x.d, 9]]), roll: tk(s, [[0, -4], [hu, -2], [hu + 0.3, 5], [x.d, 3]]),
    expr: ex(s, [[0, "soft"], [0.15, "pleading", 0.3], [hu - 0.05, "afraid", 0.2]]), look: tk(s, [[0, [-0.6, 0.35]], [hu - 0.18, [-0.6, 0.35]], [hu - 0.08, [-0.85, 0.6]], [x.d, [-0.85, 0.6]]]), talk: x.talk("L14", t), blink: s < hu - 0.2 ? blinkAt(t, 5) : 0,
    near: { grip: pin, pose: "pinch", ang: lerp(170, 196, up), holds: "paper" }, far: { grip: hold, pose: "clasp", ang: 176, touch: { id: "girl", at: hold } } });
  const m = g.h.at.mouth, air = breath("girl", { t, x: m[0], y: m[1], dir: -30, size: 190, period: 2.0, phase: x.t0 + 0.3, seed: 15 });
  return near({ t, z: lerp(1.02, 1.07, ease(x.u)), at: [500, 1080], mom: { phase: x.t0 + hu - 0.1 }, dad: d.back + d.front, girl: g.svg, hands: d.handsUnder + PP.svg + d.hands, over: air });
};

// =====================================================================================================================================
// DADFACE: 11, 19
// =====================================================================================================================================
const face = (st) => { const R = JH.hall("DADFACE", st.t, st.room); return shell({ at: [540, 960], ...st }, R.back + R.mid + lit(st.dad, { dir: -1, sh: 40, amt: 0.85 }) + (st.girl ? lit(st.girl, { dir: -1, sh: 26 }) : "") + (st.over ?? "") + R.front + R.light); };
S[11] = (t, x) => {
  const s = x.s, w = W(x, "L10", 0), op = tk(s, [[0.3, 0], [0.42, 0.45], [0.5, 0.3], [0.72, 1]]), D = V("DADFACE");
  const d = dad("awakeBust", { ...D, t, seed: 5, light: -1, awake: seg(s, 0.05, 0.75), frost: lerp(1, 0.35, seg(s, 0.1, 0.9)), dark: 0.55 * (1 - seg(s, 0.05, 0.7)), under: 0.35 * (1 - seg(s, 0.05, 0.7)), nostril: lerp(0.5, 0, seg(s, 0, 0.5)), blink: s < 0.72 ? 1 - op : bump(s, 1.62, 0.2),
    yaw: tk(s, [[0, -22], [0.5, -22], [0.75, -34]]), pitch: tk(s, [[0, 10], [0.35, 9], [0.7, 1], [w + 0.4, 5], [x.d, 6]]), roll: tk(s, [[0, 5], [0.45, 3], [w, -4], [x.d, -7]]),
    expr: ex(s, [[0, "calm"], [0.32, "waking", 0.2], [0.6, "know", 0.24], [w + 0.45, "love", 0.4]]), look: tk(s, [[0.4, [0.1, 0]], [0.54, [0.1, 0]], [0.66, [-0.55, 0.42]]]), talk: 0.8 * x.talk("L10", t), near: { hide: true } });
  const L = [d.at.eyeL, d.at.eyeR], fl = L.map((p, i) => JX.frostFlakes({ x: p[0], y: p[1] + 14, k: 0.5 * D.k, u: clamp((s - 0.2 - 0.12 * i) / 0.9), n: 3, seed: 3 + i })).join("");
  return face({ t, z: lerp(1.0, 1.06, ease(x.u)), at: [560, 960], room: { candle: 1 }, dad: d.back + d.front, over: fl });
};
S[19] = (t, x) => {
  const s = x.s, kn = W(x, "L18", 1), an = W(x, "L18", 5), sp = W(x, "L18", 6), pull = go(s, sp - 0.05, sp + 0.6, 0), D = V("DADFACE");
  const hist = (q) => { const v = q - x.t0; return { lean: tk(v, [[0, 0], [sp, 0], [sp + 0.55, 6]]), droll: tk(v, [[0, -3], [an, 1], [sp, 0], [sp + 0.6, 9]]) }; };
  const g = sparrow("backView", { view: "34", head: [mixV([190, 1520], [300, 1430], pull)[0], mixV([190, 1520], [300, 1430], pull)[1]], k: 430, t, lean: hist(t).lean, breath: 1 - B.exhale(t, { period: 2.2, phase: x.t0 + 0.5 }) }, { hist, yaw: 128, pitch: -10, braid: { side: "back" } });
  const d = dad("awakeBust", { ...D, t, seed: 5, light: -1, head: [D.head[0] + 40 - 70 * pull, D.head[1] - 30 + 40 * pull], yaw: tk(s, [[0, -32], [sp, -30], [sp + 0.55, -38]]), pitch: tk(s, [[0, 8], [kn - 0.1, 7], [kn + 0.1, 14], [kn + 0.4, 8], [an, 9], [sp, 9], [sp + 0.6, 20]]), roll: tk(s, [[0, -3], [kn + 0.4, -5], [an, -7], [sp + 0.6, -14]]),
    expr: ex(s, [[0, "sad"], [kn - 0.1, "soft", 0.3], [an - 0.3, "love", 0.5]]), look: [-0.5, 0.62], talk: 0.85 * x.talk("L18", t), blink: Math.max(bump(s, kn + 0.05, 0.24), blinkAt(t, 5)), near: { hide: true } });
  const cr = g.h.at.crown, air = breath("girl", { t, x: g.h.at.headAt?.x ?? cr[0] + 120, y: cr[1] + 210, dir: -70, size: 210, period: 2.2, phase: x.t0 + 0.5, seed: 21 });
  return face({ t, z: lerp(1.0, 1.07, ease(x.u)), at: [540, 980], room: { candle: 0.24 }, dad: d.back + d.front, girl: g.svg, over: air });
};

// =====================================================================================================================================
// CANDLE: 16, 17, 18. One fixed camera. he on the bench, she on his knee.   st = { t, room, dad: options over the pose, girl: { st, head }, mom, held (paper + her hand, over the candle), over }
// =====================================================================================================================================
export function candle(st) {
  const t = st.t, mo = momBed(JP.VIEWS.CANDLE.people.mom, t, st.mom), R = JH.hall("CANDLE", t, { breath: mo.lung, ...st.room });
  const d = dad("sit", { ...V("CANDLE"), t, seed: 5, light: -1, ...st.dad }), g = sparrow("lap", { ...V("CANDLE", "girl"), t, ...st.girl.st }, st.girl.head);
  const L = { dir: -1, sh: 20, amt: 0.85, ...st.lit }, held = st.held ? st.held({ d, g, R }) : null;
  return shell({ at: [540, 960], ...st }, R.back + mo.back + R.mid + mo.air + lit(d.back, L) + lit(g.body, L) + lit(d.front + d.handsUnder + d.hands + (held ? "" : g.hands), { ...L, sh: 14 }) + R.front + (held ? held + lit(g.hands, { ...L, sh: 10 }) : "") + (st.over ? st.over({ d, g, R }) : "") + R.light);
}
S[16] = (t, x) => {
  const s = x.s, home = W(x, "L15", 5), D = V("CANDLE"), G = V("CANDLE", "girl"), grab = seg(s, 0.04, 0.2), lit0 = home - 0.3, b = clamp((s - lit0) / (x.d - lit0 - 0.1));
  const fl = JH.hall("CANDLE", t).at("flame"), kp = 0.74 * D.k, P0 = [592, 1236], P2 = [fl[0] + 82, fl[1] - 1.04 * kp];   // low round her, then up to the flame
  const pin = tk(s, [[0.24, P0], [0.52, [400, 1300]], [0.62, [385, 1290]], [0.95, [245, 1150]], [lit0 - 0.04, P2]]), ang = tk(s, [[0, 4], [0.24, 4], [0.45, -16], [0.7, 6], [1.0, 14], [lit0, -8], [x.d, -10]]);
  const hist = (q) => { const v = q - x.t0; return { droll: tk(v, [[0, 2], [0.3, -5], [0.8, 2], [home, -4], [x.d, 3]]), dyaw: tk(v, [[0, 0], [0.75, 0], [1.1, -74], [2.45, -74], [2.72, -20]]) }; };
  const PP = JX.paper({ state: b > 0 ? "burn" : "held", u: b, x: pin[0], y: pin[1], k: kp, ang, t, side: -1, first: 1 });
  const fire = b > 0 && b < 1 ? Math.sin(Math.PI * Math.pow(b, 0.6)) : 0;
  return candle({ t, z: lerp(1.14, 1.2, ease(x.u)), at: [360, 1090], mom: { phase: x.t0 - 0.8 }, room: { candle: 1, paperFire: fire, fireAt: PP.at.fire }, lit: { rim: 0.9, w: 4 + 3 * fire },
    dad: { yaw: tk(s, [[0, -38], [home, -40], [x.d, -44]]), pitch: tk(s, [[0, 8], [0.5, 3], [home, 9]]), roll: tk(s, [[0, -3], [0.5, 2], [home, 0], [x.d, -4]]), expr: ex(s, [[0, "afraid"], [0.4, "pleading", 0.3], [home - 0.1, "sad", 0.5]]), look: tk(s, [[0, [-0.6, 0.5]], [0.7, [-0.6, 0.5]], [0.9, [-0.85, 0.75]]]), blink: blinkAt(t, 5),
      far: { grip: mixV(P0, [500, 1360], seg(s, 0.3, 0.52)), pose: s < 0.34 ? "pinch" : "palmUp", ang: 186 } },
    girl: { st: { lean: 0, near: { grip: s < 0.24 ? mixV([470, 1390], P0, grab) : pin, pose: "pinch", ang: tk(s, [[0, -20], [0.24, -8], [0.55, 40], [0.95, 190], [lit0, 215]]), bend: 1, top: true, holds: "paper" }, far: { wrist: [600, 1330], pose: "flat", ang: 10 } },
      head: { hist, yaw: 38, pitch: tk(s, [[0, 0], [0.8, 0], [1.1, 10], [2.5, 8], [2.7, 0]]), expr: ex(s, [[0, "no"], [0.35, "stubborn", 0.3], [home + 0.2, "happy", 0.45]]), look: tk(s, [[0, [0.4, 0.4]], [0.35, [0.5, -0.5]], [0.75, [0.5, -0.5]], [0.9, [-0.7, 0.6]], [2.4, [-0.6, 0.5]], [2.55, [0.6, -0.4]]]), talk: x.talk("L15", t), tears: 0.4, blink: blinkAt(t, 1) } },
    held: () => PP.svg,
    over: ({ g }) => (b > 0 ? JX.ash({ x: PP.at.fire[0], y: PP.at.fire[1], k: G.k, t: s - lit0, n: 14, seed: 2 }) : "") + breath("girl", { t, x: g.h.at.mouth[0], y: g.h.at.mouth[1], dir: s < 0.9 ? -20 : -160, size: 180, period: 9, phase: x.t0 + 2.0, words: [[x.at("L15"), x.at("L15") + 0.3], [x.word("L15", 1), x.word("L15", 1) + 0.3]], seed: 31 }) });
};
S[17] = (t, x) => {
  // five steps of the night: each holds a pose, 4-6 f between them; her mouth never stops but once
  const s = x.s, T5 = [0, 0.72, 1.36, 1.98, 2.6, 3.32], G = V("CANDLE", "girl"), D = V("CANDLE"), P = (K, d = 0.17) => tk(s, K.flatMap(([a, v], i) => (i ? [[a, K[i - 1][1]], [a + d, v]] : [[a, v]])));
  const q = P([[0, 0], [T5[1], 1], [T5[2], 2], [T5[3], 3], [T5[4], 4], [T5[5], 5]], 0.2), fr = seg(s, 2.6, 2.75) * (1 - seg(s, 3.2, 3.36)), rest = seg(s, 3.36, 3.46) * (1 - seg(s, 3.98, 4.06)), again = seg(s, 4.0, 4.12);
  const [gx, gy] = G.head, k = G.k, fly = s < 0.9 ? slow(s, 3.2) : 0;
  // near = her hand on the left of the picture, far = the one toward him.  0 the bird (both hands flap) 1 this big 2 up on tiptoe 3 a tall story 4 frozen 5 hands down, then on
  const nw = P([[0, [gx - 190, gy + 120]], [T5[1], [gx - 250, gy + 230]], [T5[2], [gx - 150, gy - 60]], [T5[3], [gx - 215, gy + 160]], [T5[4], [gx - 60, gy + 380]], [4.02, [gx - 200, gy + 170]]]), fw = P([[0, [gx + 120, gy + 190]], [T5[1], [gx + 170, gy + 300]], [T5[2], [gx + 90, gy + 300]], [T5[3], [gx + 130, gy + 170]], [T5[4], [gx + 70, gy + 370]], [4.02, [gx + 130, gy + 260]]]);
  const na = P([[0, -130], [T5[1], -100], [T5[2], -80], [T5[3], -120], [T5[4], 60], [4.02, -120]]), fa = P([[0, -50], [T5[1], -75], [T5[2], 20], [T5[3], -60], [T5[4], 120], [4.02, -50]]), wob = (1 - fr) * (1 - rest) * 7;
  const hist = (z) => { const v = z - x.t0; return { droll: tk(v, [[0, -6], [0.7, 5], [0.9, 7], [1.36, 6], [1.55, -8], [1.98, -6], [2.15, 6], [2.6, 5], [2.75, 0], [3.3, 0], [3.5, 5], [4.0, 5], [4.2, -5]]), dyaw: tk(v, [[0, -8], [0.7, 2], [0.95, -22], [1.36, -20], [1.55, 0], [1.98, 0], [2.6, -6], [2.72, 26], [3.2, 26], [3.45, -6]]) }; };
  const grey = 0.34 * seg(s, 3.36, 3.98);
  return candle({ t, mom: { phase: x.t0 - 0.2, turn: seg(s, 2.55, 3.0) }, room: { candle: P([[0, 1], [T5[1], 0.85], [T5[2], 0.7], [T5[3], 0.56], [T5[4], 0.46], [T5[5], 0.34]]), night: P([[0, 0], [T5[1], 0.25], [T5[2], 0.5], [T5[3], 0.75], [T5[4], 0.9], [T5[5], 1]]) },
    dad: { yaw: tk(s, [[0, -36], [0.75, -40], [1.4, -30], [2.0, -38], [2.6, -36], [2.72, -12], [3.2, -12], [3.4, -36]]), pitch: tk(s, [[0, 8], [0.72, 6], [0.9, 12], [1.36, 10], [1.5, 3], [1.98, 3], [2.15, 10], [2.6, 10], [2.72, 4], [3.3, 4], [3.5, 11]]) + (q > 0.9 && q < 1.3 ? 0 : 3 * bump(s, 2.2, 0.3)), roll: P([[0, -5], [T5[1], -9], [T5[2], 3], [T5[3], -7], [T5[4], 0], [T5[5], -5]]),
      expr: ex(s, [[0, "listen"], [T5[1], "laugh", 0.18], [T5[2], "love", 0.18], [T5[3], "laugh", 0.18], [T5[4], "hush", 0.12], [T5[5], "love", 0.3]]), look: tk(s, [[0, [-0.6, 0.3]], [2.55, [-0.6, 0.35]], [2.64, [0.95, 0.35]], [3.2, [0.95, 0.35]], [3.32, [-0.55, 0.5]]]), blink: fr > 0.5 ? 0 : blinkAt(t, 5),
      near: { grey }, far: { grip: mixV([500, 1360], [628, 893], fr), pose: fr > 0.3 ? "point" : "palmUp", ang: lerp(186, 282, fr), side: 1, over: fr > 0.55, size: lerp(1, 0.85, fr), ...(fr > 0.9 ? { touch: { id: "dad", at: [628, 893] } } : {}) } },
    girl: { st: { lean: P([[0, 0], [T5[1], -4], [T5[2], 3], [T5[3], 0], [T5[4], 0]]), near: { wrist: [nw[0], nw[1] + wob * slow(s, 2.2) - 26 * fly], pose: "palmUp", to2: "flat", u: P([[0, 1], [T5[1], 1], [T5[2], 0], [T5[3], 0], [T5[4], 1]]), ang: na + 14 * fly }, far: { wrist: [fw[0], fw[1] + wob * slow(s, 2.2, 0.9) - 26 * fly], pose: "flat", ang: fa - 14 * fly } },
      head: { hist, yaw: 28, pitch: tk(s, [[0, -4], [1.36, 0], [1.55, -14], [1.98, -12], [2.15, 0], [3.4, 0], [3.6, 16], [3.98, 16], [4.1, -2]]), expr: ex(s, [[0, "happy"], [T5[4], "wide", 0.12], [T5[5], "relief", 0.15], [3.62, "worry", 0.14], [4.0, "happy", 0.16]]), talk: (1 - fr) * (1 - rest) * chat(s), hold: 0.4 * fr,
        look: tk(s, [[0, [0.2, -0.5]], [0.75, [-0.5, 0.2]], [1.4, [0.3, -0.7]], [2.0, [0.5, -0.4]], [2.6, [0.5, -0.4]], [2.68, [0.95, 0.2]], [3.2, [0.95, 0.2]], [3.5, [0.4, 0.2]], [3.62, [0.35, 0.95]], [3.95, [0.35, 0.95]], [4.08, [0.6, -0.5]]]), blink: fr > 0.5 || (s > 3.5 && s < 4.1) ? 0 : blinkAt(t, 1) } },
    over: ({ g }) => breath("girl", { t, x: off(g.h.at.mouth, -20, 34)[0], y: off(g.h.at.mouth, -20, 34)[1], dir: -20, size: 200, period: 9, phase: x.t0 + 3.38, seed: 41, words: [[0, 0.3], [0.8, 1.1], [1.55, 1.85], [2.15, 2.45], [4.05, 4.35]].map((w) => w.map((v) => v + x.t0)) }) });
};
S[18] = (t, x) => {
  const s = x.s, me = W(x, "L17", 5), go_ = W(x, "L17", 7), G = V("CANDLE", "girl"), [gx, gy] = G.head;
  const hist = (q) => { const v = q - x.t0; return { droll: tk(v, [[0, 3], [me - 0.2, 4], [me + 0.2, -3], [go_, -4], [go_ + 0.5, 5], [x.d, 7]]), dyaw: tk(v, [[0, -18], [me - 0.25, -18], [me + 0.05, 6]]), lean: tk(v, [[0, -2], [me, 0], [x.d, 2]]) }; };
  const h1 = [gx - 34, gy + 330], h2 = [gx + 74, gy + 336], sob = seg(s, go_ + 0.35, go_ + 0.6);
  return candle({ t, z: lerp(1.35, 1.44, ease(x.u)), at: [430, 985], dx: -62, mom: { phase: x.t0 + 0.9, turn: 1, air: false }, room: { candle: 0.26, night: 1 },
    dad: { yaw: -40, pitch: tk(s, [[0, 11], [me, 9], [go_ + 0.5, 13]]), roll: tk(s, [[0, -5], [me, -7], [x.d, -10]]), expr: ex(s, [[0, "soft"], [me, "listen", 0.4], [go_ + 0.2, { name: "sad", curve: 0.25 }, 0.5]]), look: [-0.55, 0.55], blink: blinkAt(t, 5), near: { grey: 0.34 }, far: { hide: true } },
    girl: { st: { lean: hist(t).lean, sh: 0.25 + 0.35 * sob, breath: 1 + 0.6 * sob * slow(s, 2.4), near: { wrist: h1, pose: "rest", ang: 38, touch: { id: "girl" } }, far: { wrist: h2, pose: "rest", ang: 142, touch: { id: "girl" } } },
      head: { hist, yaw: 32, pitch: tk(s, [[0, 20], [me - 0.2, 18], [me + 0.1, -4], [x.d, -8]]) - 2 * sob * slow(s, 2.4), expr: ex(s, [[0, "ashamed"], [me - 0.1, "begging", 0.3], [go_ - 0.05, "breaks", 0.35]]), look: tk(s, [[0, [-0.1, 0.9]], [me - 0.25, [-0.1, 0.9]], [me - 0.1, [0.6, -0.6]], [x.d, [0.6, -0.65]]]), tears: tk(s, [[0.3, 0.1], [me, 0.3], [go_ + 0.1, 0.4], [x.d, 1]]), talk: x.talk("L17", t), blink: s < me ? blinkAt(t, 1) : bump(s, go_ + 0.5, 0.25) } },
    over: ({ g }) => breath("girl", { t, x: g.h.at.mouth[0], y: g.h.at.mouth[1], dir: s < me ? 35 : -35, size: 190, period: 2.4, phase: x.t1 - 0.62, seed: 51, words: [[0.4, 0.7], [0.95, 1.3], [me, me + 0.3], [go_, go_ + 0.4]].map((w) => w.map((v) => v + x.t0)) }) });
};

// =====================================================================================================================================
// HUG 20, HAND 21, SHOULDER 22
// =====================================================================================================================================
S[20] = (t, x) => {
  const s = x.s, R = JH.hall("HUG", t, { candle: 0.24, night: 1 }), D = V("HUG"), G = V("HUG", "girl"), in_ = go(s, 0, 0.45, 0), cl = lerp(0.7, 1, in_), rk = 2 * slow(s, 0.3, -0.7), sq = bump(s, 0.3, 0.6);
  const d = dad("hug", { ...D, t, seed: 5, light: -1, close: cl, expr: { name: "love", low: 0.5 }, blink: seg(s, 0.15, 0.45), neckTo: [D.head[0] - 34 * in_, D.head[1] + 34 * in_], pitch: lerp(10, 20, in_), roll: lerp(-6, -15, in_), near: { grey: 0.34 } });
  const g = sparrow("side", { ...G, head: [G.head[0] + lerp(-8, 14, in_) + 5 * sq, G.head[1] + 4], t, breath: 1 - B.exhale(t, { period: 2.3, phase: x.t0 + 0.5 }), near: { pose: "flat", grip: [lerp(700, 800, in_), 1540], ang: 0, bend: 1 }, far: { hide: true } }, { yaw: 34, pitch: 2, roll: lerp(8, 17, in_), expr: "bliss", tears: 0.75 });
  const m = off(g.h.at.mouth, 170, 20), air = breath("girl", { t, x: m[0], y: m[1], dir: 190, size: 190, period: 2.3, phase: x.t0 + 0.5, seed: 61 });
  return shell({ z: lerp(1.26, 1.32, ease(x.u)), at: [560, 1130] }, R.back + R.mid + `<g transform="rotate(${r1(rk * 10) / 10} 600 1900)">${lit(d.back, { dir: -1, sh: 30, amt: 0.8 })}${lit(g.svg, { dir: -1, sh: 16, amt: 0.8 })}${lit(d.front + d.handsUnder + d.hands, { dir: -1, sh: 14, amt: 0.8 })}${air}</g>` + R.front + R.light);
};
S[21] = (t, x) => {
  const s = x.s, R = JH.hall("HAND", t, { candle: 0.22, night: 1 }), G = V("HAND", "girl"), gr = lerp(0.34, 1, clamp((s - 0.25) / 0.75)), st = clamp((s - 0.8) / 0.5), dig = clamp((s - 1.3) / 0.16), dg = 1 - (1 - dig) ** 2;
  const g = sparrow("backView", { ...G, view: "back", t, breath: 1 - B.exhale(t, { period: 2.6, phase: x.t0 + 0.2 }), lean: 0.6 * slow(s, 0.3) }, { braid: { side: "back" }, roll: 5 });
  const h = dad("handOnBack", { head: [520 - 6 * dg, 1230 + 4 * dg], k: 560, grey: gr, points: st, stiff: st, t, seed: 5, light: -1 });
  // the points dig in: the jacket is drawn together toward them
  const fold = dg <= 0 ? "" : [[[318, 1112], [262, 1086], [196, 1092]], [[312, 1168], [250, 1186], [178, 1240]], [[330, 1070], [300, 1010], [262, 968]], [[424, 1392], [392, 1452], [338, 1500]], [[446, 1398], [452, 1470], [430, 1540]]].map((P, i) => { const Q = P.map((p, j) => mixV(P[0], p, j ? dg : 0)), d = `M${Q[0].map(r1).join(" ")}Q${Q[1].map(r1).join(" ")} ${Q[2].map(r1).join(" ")}`; return `<path d="${d}" fill="none" stroke="${M.jacD}" stroke-width="${17 - 2 * (i % 2)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${E.ink}" stroke-width="5.5" stroke-linecap="round"/>`; }).join("");
  const D = dad("shoulder", { head: [760, -190], k: 630, t, seed: 5, light: -1, expr: "love", blink: 1, near: { hide: true }, far: { hide: true } });
  return shell({ z: lerp(1.0, 1.08, ease(x.u)), at: [500, 1200] }, R.back + R.mid + lit(D.back + D.front, { dir: -1, sh: 40 }) + lit(g.svg + fold, { dir: -1, sh: 34 }) + lit(h.hands, { dir: -1, sh: 16, amt: 0.7 }) + R.front + R.light);
};
S[22] = (t, x) => {
  const s = x.s, R = JH.hall("SHOULDER", t, { candle: 0.2, night: 1, blue: seg(s, 0.4, 0.9) }), D = V("SHOULDER"), G = V("SHOULDER", "girl"), c = change(clamp(s / 2.0));
  const d = dad("shoulder", { ...D, t, seed: 5, light: 1, ...c });
  const g = sparrow("backView", { ...G, head: [G.head[0] - 85, G.head[1] + 85], view: "shoulder", light: 1, t, breath: 1 - B.exhale(t, { period: 2.4, phase: x.t0 + 0.1 }) }, { light: 1, roll: 4, braid: { side: "back" } });
  GAP = g.h.at.crown[1] - d.at.chin[1];
  const air = breath("girl", { t, x: g.h.at.crown[0] + 40, y: g.h.at.crown[1] + 190, dir: -100, size: 180, period: 2.4, phase: x.t0 + 0.1, seed: 71 });
  return shell({ z: lerp(1.2, 1.25, ease(s / 1.6)) + 0.09 * jerk(s, [[0, 0], [1.7, 1]]), at: [585, 1010], dx: -20 }, R.back + R.mid + lit(d.back + d.front + d.handsUnder + d.hands, { dir: 1, sh: 30, amt: 0.7, rim: 0.5 }) + air + lit(g.svg, { dir: 1, sh: 24, rim: 0.7 }) + R.front + R.light);
};

export const HAS = Object.keys(S).map(Number);
export function draw(shot, t, x) { AIR = new Set(); GAP = null; return S[shot](t, x); }
export function cloudsOf(shot, t, x) { draw(shot, t, x); return [...AIR]; }
export function airOf(shot, t, x) { draw(shot, t, x); return GAP; }

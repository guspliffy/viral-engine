// The rake or the broom (Pesta): SHOTS 13-24 (with 18b), the middle of the film. Composer SB, 24 Dec 2026. Spec: storyboards/series/legend/pesta/SHOT-SPEC.md part B.
// ============================== USAGE ==============================
//   import * as B from "./legend-pe-scene-b.mjs";      the board has set PE.resetIds() and PE.mood(x.mood) before
//   B.draw("22", t, x)   -> the whole picture of the shot at board second t (x = kit of storyboards/series/legend/pesta/board.mjs)
//   B.hits(x)            -> { name: board second } of everything that makes a sound, from the same constants the pictures use (TT below)
//   B.VIEW.<name>(st)    one framing from a plain STATE (all numbers have good defaults; st.t = seconds, moves the idle life; st.cam = [zoom, [px, py], [dx, dy]]):
//      above eye shadow away dawn fire lastSmoke birch rock moon sweep still twigs
// Moves are typed in draw(): seconds since the cut (s), or relative to the cues and words of timing.json.
import * as PE from "./legend-pe-look.mjs";
import * as PL from "./legend-pe-plan.mjs";
import * as HO from "./legend-pe-house.mjs";
import * as WI from "./legend-pe-winter.mjs";
import { above as aboveAll, ABOVE } from "./legend-pe-above.mjs";
import * as HER from "./folklore/cast/pesta.mjs";
import * as BO from "./folklore/cast/pesta-body.mjs";
import * as TL from "./folklore/cast/pesta-tools.mjs";
import * as PG from "./folklore/cast/pe-girl.mjs";
import { grouse as grouse0, flutter as flutter0, still as lie0 } from "./folklore/cast/pe-grouse.mjs";
import { embers } from "./folklore/finish.mjs";

const { M, E, clamp, lerp, hash, mix } = PE, V = PL.VIEWS, R1 = (v) => Math.round(v * 10) / 10;
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const lin = (t, a, b) => clamp((t - a) / (b - a));
const bell = (t, a, b) => { const u = clamp((t - a) / (b - a)); return Math.sin(Math.PI * u) ** 2; };                        // 0 -> 1 -> 0
const over = (t, a, b, k = 0.12) => { const u = clamp((t - a) / (b - a)), e = u * u * (3 - 2 * u), v = Math.max(0, t - b); return e + (u >= 1 ? k * Math.exp(-v * 9) * Math.sin(v * 16) : 0); };   // one small overshoot
const keys = (t, L) => { let v = L[0][1]; for (let i = 1; i < L.length; i++) v = lerp(v, L[i][1], ease(t, L[i][2] ?? L[i - 1][0], L[i][0])); return v; };   // [[t, value, start?], ...]
const mv = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const shot = (st, s) => { const [z = 1, p = [540, 960], d = [0, 0]] = st.cam ?? []; return `<g transform="${PL.cam(z, p, d)}">${s}</g>`; };
const push = (u, a, p, z0 = 1) => [z0 + a * u, p];
const foot = (x, y, w, a = 0.42) => `<path d="${PE.smoothPath([[x - w, y], [x - w * 0.3, y - w * 0.2], [x + w * 0.7, y - w * 0.14], [x + w * 1.2, y + w * 0.06], [x + w * 0.4, y + w * 0.26], [x - w * 0.6, y + w * 0.2]], true, 0.8)}" fill="${E.vig}" opacity="${a}"/>`;
// one loose white feather: x, y its middle, l its length, rot deg
function feather(x, y, l, rot, a = 1) {
  if (a < 0.02) return ""; const p = (q) => q.map(([u, v]) => [u * l, v * l]), d = PE.smoothPath(p([[-0.5, 0.02], [-0.3, -0.13], [0.08, -0.19], [0.42, -0.1], [0.52, 0.03], [0.32, 0.12], [-0.02, 0.15], [-0.32, 0.1]]), true, 0.85), sh = PE.smoothPath(p([[-0.44, 0.03], [0, 0], [0.48, 0.03], [0.32, 0.12], [-0.02, 0.15], [-0.32, 0.1]]), true, 0.8), w = Math.max(3, l * 0.035);
  return `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(rot)})" opacity="${a}"><path d="${d}" fill="${M.feather}" stroke="${E.ink}" stroke-width="${R1(w * 1.5)}" stroke-linejoin="round"/><path d="${sh}" fill="${M.featherD}"/><path d="M${R1(-0.66 * l)} ${R1(0.05 * l)}Q0 ${R1(-0.03 * l)} ${R1(0.44 * l)} ${R1(0.02 * l)}M${R1(-0.1 * l)} ${R1(-0.17 * l)}l${R1(0.1 * l)} ${R1(0.13 * l)}M${R1(0.12 * l)} ${R1(0.13 * l)}l${R1(0.08 * l)} ${R1(-0.09 * l)}" fill="none" stroke="${E.ink}" stroke-width="${R1(w * 0.8)}" stroke-linecap="round"/></g>`;
}

const lean = (f) => (o) => { const r = f(o); return { ...r, svg: rel(r.svg) }; }, grouse = lean(grouse0), flutter = lean(flutter0), lie = lean(lie0);

// ================================================================ THE FRAMINGS
export const VIEW = {
  above: ({ t = 0, u = 0.8, cam, ...o }) => shot({ cam }, aboveAll({ t, u, ...o }).svg),
  eye({ t = 0, down = 1, roll = 0, light = 0, girl = {}, her = {}, cam }) {
    const R = HO.room("EYE", { t, fire: 0.35 + light }), g = PG.girl("cheekFloor", { t, view: "EYE", light: -1, ...girl }), h = HER.her("eye", { t, k: 1500, x: 520, y: 470, down, roll }, her);
    return shot({ cam }, R.out + R.back + R.glow + R.mid + h.back + h.front + g.all + R.front + R.light);
  },
  // rake [x, y] = the middle of its beam on the wall
  shadow({ t = 0, flat = 0, fire = 0.35, rake = V.SHADOW.rakeShadow.from, tilt = 330, girl = {}, cam }) {
    const R = HO.room("SHADOW", { t, flat, fire }), [x, y] = rake, r = TL.rake({ foot: [x, y + 440], top: [x + tilt, y - 520] }, { view: "shadow", down: true, w: V.SHADOW.rakeShadow.w, a: 0.96, col: E.vig }), r2 = TL.rake({ foot: [x + 9, y + 432], top: [x + tilt + 9, y - 528] }, { view: "shadow", down: true, w: V.SHADOW.rakeShadow.w * 1.02, a: 0.6, col: M.wallL }), id = PE.uid("sw"), g = PG.girl("cheekFloor", { t, view: "SHADOW", light: 1, ...girl });
    return shot({ cam }, R.back + `<clipPath id="${id}"><rect x="-60" y="-60" width="1200" height="1060"/></clipPath><g clip-path="url(#${id})"><g transform="${R.at.flick}">${r2.svg}${r.svg}</g></g>` + R.glow + R.mid + g.all + R.front + R.light);
  },
  away({ t = 0, u = 0.4, close = 0, ash = 1, head = {}, cam }) {
    const S = WI.place("AWAY", { t, ash }), h = BO.body("walk3", { t, u, close, cycles: 2 }, head);
    return shot({ cam }, S.back + h.floor + h.svg + S.mid + rel(S.front) + S.glow + S.light);
  },
  dawn({ t = 0, u = 1, wait = 0, talk = 0, smoke = 1, girl = {}, cam }) {
    const R = HO.room("DAWN", { t, smoke }), g = PG.girl("bedSide", { t, u, wait, talk, light: 1, ...girl });
    return shot({ cam }, R.out + R.back + R.glow + R.mid + g.all + R.front + R.light);
  },
  // broom: null = still in her hands (u < .35)
  fire({ t = 0, u = 0.3, fire = 0.7, broom = null, sparks = 0, steam = 0, girl = {}, cam }) {
    const R = HO.room("FIRE", { t, fire }), g = PG.girl("throwFire", { t, u, ...girl }), b = TL.broom(broom ?? g.at.broom, { t, rim: fire > 0.12 ? -1 : 1, rimCol: fire > 0.12 ? M.rimW : M.rimC });
    return shot({ cam }, R.out + R.back + R.glow + (broom ? (u < 0.56 ? g.back + R.mid + g.hands : g.all + R.mid) + b.svg : g.back + R.mid + b.svg + g.hands) + R.front + sparksOut(sparks) + steamUp(t, steam) + R.light);
  },
  lastSmoke({ t = 0, last = 0, cam }) { const S = WI.place("VALLEY", { t, variant: "dead", last }); return shot({ cam }, S.back + S.mid + rel(S.front) + S.glow + S.light); },
  birch({ t = 0, u = 0.4, stop = 0, turn = 0, girl = {}, cam }) {
    const S = WI.place("BIRCH", { t, path: u + 0.02 }), g = PG.girl("trudge", { t, u, stop, headTurn: turn, ...girl }), b = TL.broom(g.at.broom, { t, sway: 2 * Math.sin(t * 5) * (1 - stop) }), q = g.at.snow;
    return shot({ cam }, S.back + foot(q.x + 30, q.y - 4, q.w * 0.9, 0.2) + g.back + b.svg + g.front + S.mid + rel(S.front) + S.glow + S.light);
  },
  // up = how far each bird is out of its heap (0..1), acts = act per bird, fly = seconds of the flight { at, dur, from }
  rock({ t = 0, u = 0, heaps = [0, 0, 0, 0, 0], acts = [], fly = { at: 1.2, dur: 0.5, from: [768, 1590] }, girl = {}, cam }) {
    const q = V.ROCK, S = WI.place("ROCK", { t, fire: 0.3, heaps }), g = PG.girl("sitBirds", { t, u, ...girl }), b = TL.broom(q.broom, { t }), top = g.at.top;
    const birds = q.birds.map(([x, y, k], i) => (heaps[i] > 0.85 ? "" : grouse({ x, y, k, yaw: YAW[i], act: "sit", t, seed: i + 1, ...(acts[i] ?? {}) }).svg)).join("");
    const f = flutter({ from: fly.from, to: [top[0], top[1] + 4], k: q.onHead[2], at: fly.at, dur: fly.dur, t, seed: 9, arc: 26 });
    const sitter = grouse({ x: q.onBroom[0], y: q.onBroom[1], k: q.onBroom[2], yaw: -40, act: t > fly.at + 0.7 ? "cluck" : "look", at: fly.at + 0.75, n: 2, perch: true, t, seed: 8 }).svg;
    return shot({ cam }, S.back + b.svg + g.back + g.front + g.hands + birds + S.mid + sitter + f.svg + rel(S.front) + S.glow + S.light);
  },
  moon({ t = 0, cluck = 0, bird = {}, girl = {}, fall = null, cam }) {
    const q = V.MOON.bird, S = WI.place("MOON", { t }), g = PG.girl("profileCluck", { t, cluck, light: 1, ...girl }), b = TL.broom({ end: [70, 2060], tips: [150, 700] }, { t, rim: 1 });
    const br = grouse({ x: q.x, y: q.y, k: q.k, yaw: -58, act: "look", perch: true, light: -1, t, seed: 4, ...bird });
    return shot({ cam }, S.back + b.svg + g.back + g.front + g.hands + br.svg + (fall ? feather(...fall) : "") + S.mid + rel(S.front) + S.glow + S.light);
  },
  sweep({ t = 0, turn = -1, go = 0, wall = 1, fan = null, lift = 9, spread = 0, girl = {}, dy = 0, cam }) {
    const S = WI.place("SWEEP", { t, wall, fan }), g = PG.girl("sweepOut", { t, turn, sweep: go, ...girl }), b = TL.broom(g.at.broom, { t, spread });
    const birds = V.SWEEP.birds.map(([x, y, k], i) => grouse0({ x, y, k, yaw: YAW[i], act: t > lift - 0.05 ? "liftHead" : i === 1 || i === 4 ? "look" : i === 5 && t > 0.7 ? "cluck" : "sit", at: t > lift - 0.05 ? lift + 0.02 * i : 0.8, t, seed: i + 1 }).svg).map((q) => rel(q, fan == null ? 10 : 1)).join("");   // whole pixels while the snow flies over them
    void dy; return shot({ cam }, rel(S.back + g.back + S.mid + b.svg + g.hands) + birds + rel(S.front) + S.glow + S.light);
  },
  still({ t = 0, settle = 1, u = 1, cluck = 0, wind = 0.5, blow = null, girl = {}, cam }) {
    const S = WI.place("STILL", { t, settle }), g = PG.girl("stepWait", { t, u, cluck, ...girl }), b = TL.broom(g.at.broom, { t, dust: 0.6 });
    const bird = V.STILL.birds.map(([x, y, k], i) => [y, lie({ x, y, k, flip: i % 2 ? -1 : 1, pose: KIND[i], wind, dust: 0.7, t, seed: i + 1, roll: [3, -2, 0, 4, 0, -3, 2][i] }).svg]), birds = (f) => bird.filter((q) => f(q[0])).map((q) => q[1]).join("");
    return shot({ cam }, S.back + S.mid + birds((y) => y < 1500) + foot(545, 1390, 130, 0.3) + g.back + b.svg + g.hands + birds((y) => y >= 1500) + (blow ? feather(...blow) : "") + rel(S.front) + S.glow + S.light);
  },
  twigs({ t = 0, fall = 1, girl = {}, cam }) {
    const g = PG.girl("eyesTwigs", { t, ...girl }), S = WI.place("TWIGS", { t, fall, eyes: [g.at.eyeL, g.at.eyeR] });
    return shot({ cam }, S.back + S.under + g.all + rel(S.front) + S.glow + S.light);
  },
};
const YAW = [30, -40, 60, -20, 45, -65, 10], KIND = ["side", "breast", "side", "breast", "wing", "side", "breast"];

// the same path data written relative and short (a bird 50 KB -> about half); M C L Q Z only, everything else is left alone
const rel = (svg, z = 10) => svg.replace(/ d="([^"]*)"/g, (m, d) => {
  if (/[^MCLQZ\d\s,.\-e]/.test(d)) return m; let px = 0, py = 0, sx = 0, sy = 0, o = ""; const T = d.match(/[MCLQZ]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [], f = (v) => (v / z).toString().replace(/^(-?)0\./, "$1."); let i = 0, c = "", last = "";
  const num = (a) => { let q = ""; for (const v of a) { const w = f(v); q += (q && w[0] !== "-" ? " " : "") + w; } return q; };
  while (i < T.length) { if (/[A-Z]/.test(T[i])) { c = T[i++]; if (c === "Z") { o += "z"; last = "z"; px = sx; py = sy; continue; } } const n = c === "C" ? 6 : c === "Q" ? 4 : 2, A = []; for (let q = 0; q < n; q++) A.push(Math.round(+T[i++] * z)); if (c === "M") { o += "M" + num(A); sx = A[0]; sy = A[1]; last = "M"; } else { const B = num(A.map((v, q) => v - (q % 2 ? py : px))), l = c.toLowerCase(); o += last === l ? (B[0] === "-" ? "" : " ") + B : l + B; last = l; } px = A[n - 2]; py = A[n - 1]; if (c === "M") c = "L"; }
  return ` d="${o}"`;
});
// sparks that jump when the broom lands (v = seconds since) and grey steam while the fire dies (k 0..1)
function sparksOut(v) {
  if (!(v > 0 && v < 0.9)) return ""; let d = "", e = ""; for (let i = 0; i < 34; i++) { const a = -Math.PI * (0.08 + 0.84 * hash(i * 2.3)), sp = 420 + 900 * hash(i * 3.7), L = 0.35 + 0.5 * hash(i * 5.3); if (v > L) continue; const X = (q) => [540 + 230 * (hash(i + 3) - 0.5) + Math.cos(a) * sp * q, 1270 + Math.sin(a) * sp * q + 900 * q * q], p = X(v), o = X(Math.max(0, v - 0.045)), z = (3.5 + 5 * hash(i + 9)) * (1 - 0.7 * v / L), n = [-(p[1] - o[1]), p[0] - o[0]], m = Math.hypot(...n) || 1; const s = `M${R1(o[0])} ${R1(o[1])}L${R1(p[0] + n[0] / m * z)} ${R1(p[1] + n[1] / m * z)}L${R1(p[0] - n[0] / m * z)} ${R1(p[1] - n[1] / m * z)}Z`; if (i % 3) d += s; else e += s; }
  return `<path d="${d}" fill="${E.flame}"/><path d="${e}" fill="${E.flameL}"/>`;
}
function steamUp(t, k) {
  if (k < 0.02) return ""; let s = ""; for (let i = 0; i < 6; i++) { const q = ((t * 0.55 + hash(i * 3.1)) % 1), x = 330 + 84 * i + 30 * Math.sin(t * 1.6 + i * 2), y = 1300 - 560 * q, w = 34 + 78 * q, P = [[-0.5, 0.5], [-0.8, 0], [-0.35, -0.55], [0.2, -0.9], [0.75, -0.35], [0.5, 0.2], [0.2, 0.75]].map(([a, b], j) => [x + a * w * (1 + 0.2 * Math.sin(t * 2 + j + i)), y + b * w * 1.7]); s += `<path d="${PE.smoothPath(P, true, 0.9)}" fill="${M.smoke}" opacity="${R1(10 * 0.34 * k * Math.sin(Math.PI * q)) / 10}"/>`; }
  return s;
}

// ================================================================ THE MOVES. Seconds since the cut unless a cue or a word is named
const T13 = { u0: 0.06, u1: 1.46 };                                            // the pull: from the tips at the top to the tips below her feet
const uOf13 = (s, L) => { const e = 0.18, v = clamp(s / L), w = v < e ? v * v / (2 * e) : v - e / 2; return lerp(T13.u0, T13.u1, w / (1 - e / 2)); };   // soft start, then an even scrape to the cut
const TT = { land18: 0.32, let18: 0.13, fly20: 1.2, flyDur: 0.5, shake20: [0, 0.18, 0.36, 0.54, 0.72], tock16: [0.12, 0.62], swing: 0.35, step23: [0.12, 0.62] };
const at = (x, id, n) => x.word(id, n) - x.t0;                               // a word, in seconds of its shot
const cluckAt = (s, list) => Math.max(0, ...list.map((c) => [0, 0.2].map((d) => bell(s, c + d, c + d + 0.15)).reduce((a, b) => Math.max(a, b), 0)));   // her call: two short beaks
const calls21 = (x) => ({ girl: [0.08, at(x, "L18", 4) - 0.1], bird: [at(x, "L18", 1) + 0.12, at(x, "L18", 6) - 0.02] });

const DRAW = {
  13(s, x) { const L = x.t1 - x.t0, u = uOf13(s, L); return VIEW.above({ t: s, u, cam: push(s / L, 0.04, ABOVE.face) }); },
  14(s, x) {
    const L = x.t1 - x.t0, c = x.cues.creak - x.t0, gone = ease(s, c + 0.15, c + 0.55);
    return VIEW.eye({ t: s, down: s / 0.85, roll: (s - c) / 0.5, light: 0.03 * Math.sin(s * 9), girl: { blink: bell(s, c + 0.42, c + 0.6), look: [lerp(0.45, 0.62, gone), lerp(-0.85, -0.6, gone)], breath: gone }, cam: push(ease(s, 0, 1) * 0.6 + 0.4 * s / L, 0.045, [470, 900]) });
  },
  15(s, x) {
    const q = V.SHADOW.rakeShadow, n = at(x, "L12", 3), a = keys(s, [[0, 0.06], [1.12, 1], [L15(x) - 0.1, 0.1, 1.24]]), lift = bell(s, 1.0, 1.36), p = mv(q.from, q.to, a);   // pulled over them, a hand up, pulled back over them
    return VIEW.shadow({ t: s, flat: ease(s, n - 0.05, n + 0.55), fire: lerp(0.36, 0.2, ease(s, 0.4, 2.4)), rake: [p[0], p[1] - 74 - 40 * lift + 84 * ease(s, n, n + 0.5)], tilt: lerp(330, 250, a), girl: { tear: ease(s, 0.5, 2.5), look: [-0.7, -0.15 - 0.1 * ease(s, 1.2, 1.5)], blink: bell(s, 2.02, 2.24) }, cam: push(s / L15(x), 0.045, [430, 1250]) });
  },
  16(s, x) { const L = x.t1 - x.t0; return VIEW.away({ t: s, u: lerp(0.04, 1, s / L), close: bell(s, 0.45, 1.2) + bell(s, 1.4, 2.15), cam: [lerp(1.04, 1.08, s / L), [600, 1200], [lerp(16, -26, s / L), 0]] }); },
  17(s, x) { const L = x.t1 - x.t0; return VIEW.dawn({ t: s, u: ease(s, 0.08, 0.95), wait: ease(s, 1.42, 2.0), talk: x.talk("L14", x.t0 + s), girl: { blink: bell(s, 1.36, 1.6) }, cam: push(s / L, 0.04, [430, 1000]) }); },
  18(s, x) {
    const out = x.cues.out18 - x.t0, L = x.t1 - x.t0, fl = lin(s, TT.let18, TT.land18), hand = { end: [176, 1118], tips: [1030, 948] }, B = V.FIRE.broom; void L;
    const die = ease(s, 0.42, out), hop = 14 * bell(s, TT.land18, TT.land18 + 0.16), fire = s < TT.land18 ? 0.62 : (0.62 + 0.3 * bell(s, TT.land18 - 0.1, TT.land18 + 0.4)) * (1 - die);
    PE.mood("hearth", "cold", ease(s, 0.45, out + 0.2));
    const f2 = fl * fl, br = s <= TT.let18 ? null : { end: [lerp(hand.end[0], B.end[0], f2), lerp(hand.end[1], B.end[1], f2) - hop], tips: [lerp(hand.tips[0], B.tips[0], f2), lerp(hand.tips[1], B.tips[1], f2) - hop * 1.6] };
    return VIEW.fire({ t: s, u: s <= TT.let18 ? 0.3 : 0.36 + 0.64 * ease(s, TT.let18, 1.3), fire, broom: br, sparks: s - TT.land18, steam: bell(s, 0.7, 2.6), girl: { look: [0, 0.8], blink: bell(s, 1.5, 1.72), broom: s <= TT.let18 ? hand : undefined }, cam: push(s / L, 0.045, [540, 1050]) });
  },
  "18b"(s, x) { const u = s / (x.t1 - x.t0); return VIEW.lastSmoke({ t: s, last: ease(s, 0.08, 1.1), cam: [lerp(1.5, 1.56, u), [900, 1240], [-90, -60]] }); },
  19(s, x) {
    const stop = at(x, "L16", 10), st = ease(s, stop - 0.3, stop + 0.05), L = x.t1 - x.t0;
    return VIEW.birch({ t: s, u: 0.16 + 0.26 * Math.min(s, stop - 0.12) / stop, stop: st, turn: 62 * over(s, stop, stop + 0.2, 0.1), cam: [lerp(1.13, 1.17, s / L), [560, 1000], [0, lerp(150, -120, ease(s, 0.1, 1.9))]] });
  },
  20(s, x) {
    const L = x.t1 - x.t0, on = TT.fly20 + TT.flyDur, up = TT.shake20;
    return VIEW.rock({ t: s, u: over(s, on - 0.1, on + 0.35, 0.06), heaps: up.map((a) => 1 - ease(s, a, a + 0.22)), acts: up.map((a, i) => (s < a + 1 ? { act: "shake", at: a + 0.05 } : i === 1 ? { act: "look" } : i === 2 ? { act: "cluck", at: 2.0 } : {})), fly: { at: TT.fly20, dur: TT.flyDur, from: [768, 1590] },
      girl: { look: s < on - 0.15 ? [lerp(-0.5, 0.7, ease(s, 0.5, 0.75)), lerp(0.7, 0.75, ease(s, 0.5, 0.75))] : undefined, talk: s > on + 0.3 ? 0.35 + 0.35 * Math.sin(s * 19) : 0 }, cam: push(s / L, 0.045, [500, 900]) });
  },
  21(s, x) {
    const c = calls21(x), L = x.t1 - x.t0, me = cluckAt(s, c.girl), b1 = s < c.bird[1] - 0.3 ? c.bird[0] : c.bird[1], v = s - 0.7, near = c.girl.concat(c.bird).some((q) => s > q - 0.1 && s < q + 0.7);
    return VIEW.moon({ t: s, cluck: me, bird: s > b1 - 0.02 && s < b1 + 0.75 ? { act: "cluck", at: b1, n: 2 } : {}, girl: { jerk: near ? 0.6 : 1, head: { pitch: (V.MOON.heads.girl.pitch ?? 0) + 9 * me } }, fall: v > 0 ? [360 + 130 * Math.sin(v * 2.6) + 60 * v, 640 + 560 * v, 74, 40 * Math.cos(v * 2.6) + 14] : null, cam: push(s / L, 0.05, [600, 900]) });
  },
  22(s, x) {
    const stop = x.cues.stop22 - x.t0, sw = x.cues.sweep22 - x.t0, br = x.cues.breath - x.t0, go = lin(s, sw, sw + TT.swing), fl = s < sw + 0.14 ? null : lin(s, sw + 0.14, sw + 1.44), kick = s > sw ? Math.exp(-(s - sw) * 7) : 0;
    return VIEW.sweep({ t: s, turn: (s - stop + TL.TURN) / TL.TURN, go, wall: 1 - ease(s, sw + 0.13, sw + 0.34), fan: fl, lift: sw - 0.2, spread: go > 0 && go < 1 ? 0.7 : 0, girl: { breath: 1 + bell(s, br, br + 0.6), blink: bell(s, 0.7, 0.9), ...(s < stop - TL.TURN ? { look: [0.2, 0.9] } : {}) },
      cam: [1 + 0.05 * ease(s, 0, sw) + 0.02 * kick, [560, 950], [7 * kick * Math.sin(s * 70), 5 * kick * Math.cos(s * 61)]] });
  },
  23(s, x) {
    const L = x.t1 - x.t0, c1 = x.cues.cluck1 - x.t0, c2 = x.cues.cluck2 - x.t0, me = Math.max(cluckAt(s, [c1]), 0.6 * cluckAt(s, [c2])), v = s - 1.5, sad = ease(s, c2 + 0.42, c2 + 0.85);
    const roll = keys(s, [[c1 + 0.35, 0], [c1 + 0.45, 13, c1 + 0.35], [c2 - 0.12, 13], [c2, -4, c2 - 0.1], [c2 + 0.5, -4], [c2 + 0.62, 6]]), H = V.STILL.heads.girl;
    return VIEW.still({ t: s, settle: 0.15 + 0.85 * ease(s, 0, 2.2), u: ease(s, ...TT.step23), cluck: me, wind: 0.45 + 0.3 * Math.sin(s * 1.3), blow: v > 0 ? [690 + 190 * v + 46 * Math.sin(v * 5), 1470 - 400 * v - 46 * Math.sin(v * 3.4), 92, -30 + 150 * v] : null,
      girl: { expr: { from: { name: "wait", ms: 0.8 }, to: "stiff", u: sad }, jerk: s > c1 && s < c1 + 1 ? 0.15 : 0.6, look: [keys(s, [[c1 + 0.4, 0], [c1 + 0.5, -0.6, c1 + 0.4], [c2 - 0.1, 0.6, c2 - 0.2], [c2 + 0.5, 0.6], [c2 + 0.7, 0]]), 0.8], head: { roll: (H.roll ?? 0) + roll, pitch: H.pitch + 6 * sad }, blink: bell(s, c2 + 0.3, c2 + 0.46) }, cam: push(s / L, 0.05, [540, 800]) });
  },
  24(s, x) {
    const L = x.t1 - x.t0, w = at(x, "L20", 5), a = keys(s, [[0.95, 0], [1.05, 1, 0.95]]), k = V.TWIGS.heads.girl;
    return VIEW.twigs({ t: s, girl: { look: [lerp(-0.75, 0.1 + 0.05 * Math.sin(s * 5), a), lerp(0.75, 0.25, a)], jerk: 0.25 * (1 - a), tear: ease(s, w - 0.1, w + 1.1), blink: Math.max(bell(s, 0.86, 1.04), 0.85 * bell(s, w + 0.42, w + 0.66)), head: { x: k.x, y: k.y + 6 * Math.sin(s * 1.4) } }, cam: push(ease(s, 0, L) * 0.4 + 0.6 * s / L, 0.09, [540, 830]) });
  },
};
const L15 = (x) => x.t1 - x.t0;
export function draw(shot, t, x) { return DRAW[shot](t - x.t0, x); }

export function hits(x) {
  const T = x.T, c = x.cues, sh = (n) => ({ ...x, t0: T[n] }), L13 = T["14"] - T["13"], when13 = (y) => { for (let s = 0; s < L13; s += 1 / 60) if (440 + 836 * uOf13(s, L13) > y) return T["13"] + s; return T["14"]; }, q = calls21(sh("21"));
  const r = { tooth1: when13(ABOVE.face[1] - 80), tooth2: when13(ABOVE.face[1] + 150), creak: c.creak, scrape15a: T["15"] + 0.05, scrape15b: T["15"] + 1.24, stroke17: T["17"] + 0.08, throw18: T["18"] + TT.land18, out18: c.out18, thread: T["18b"] + 0.08, tock19: c.tock19, shake20: T["20"] + TT.shake20[0] + 0.1, flutter20: T["20"] + TT.fly20, land20: T["20"] + TT.fly20 + TT.flyDur,
    call21: T["21"] + q.girl[0], answer21: T["21"] + q.bird[0], call21b: T["21"] + q.girl[1], answer21b: T["21"] + q.bird[1], stop22: c.stop22, breath: c.breath, sweep22: c.sweep22, step23: T["23"] + TT.step23[1], cluck1: c.cluck1, cluck2: c.cluck2 };
  const tocks = BO.body("walk3", { t: 0, u: 0.5, cycles: 2 }).at?.tocks ?? [], L16 = T["17"] - T["16"]; ["a", "b"].forEach((k, i) => { const u = tocks[i]; if (u != null) r[`tock16${k}`] = T["16"] + (u - 0.04) / 0.96 * L16; });
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v * 1000) / 1000]));
}

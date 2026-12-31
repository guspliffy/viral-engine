// Lock it twice (Lobizón redo), SCENE B: the house and the yard, shots 5, 6a, 6b, 6b2, 13a-17b (SB, 25 Dec 2026). Numbers and layer order: CLIP/proof/frames.mjs.
// ============================== USAGE ==============================
//   import * as B from "./legend-l2-scene-b.mjs";   B.draw("13a", t, x) -> svg of the whole frame body (x = the kit of CLIP/board.mjs; the board did resetIds + mood); B.shotIds
//   one function per framing, plain STATE in, whole frame out (camera c = [z, [px, py], [dx, dy]] included): glideV twinbV twinhV foreV holdV looksV runV overV gripV yardV
//   6a + 6b share one camera (the match cut), so do 17a + 17b (one take, one clock)
// ===================================================================
import * as LB from "./legend-lb-look.mjs";
import * as L2 from "./legend-l2-plan.mjs";
import { house } from "./legend-lb-house.mjs";
import { out } from "./legend-l2-out.mjs";
import { inn } from "./legend-l2-in.mjs";
import { room2 } from "./legend-l2-room.mjs";
import * as AD from "./folklore/cast/l2-adults.mjs";
import * as TW from "./folklore/cast/l2-twin.mjs";
import { wolf2, unfoldU } from "./folklore/cast/l2-wolf.mjs"; import * as K from "./folklore/cast/lb-wolf-ink.mjs";

const { M, E, lerp, clamp, hash } = LB, { who, pair } = AD;
const moonL = { side: -1, col: E.moonRim, a: 0.7 }, lampL = { side: -1, col: E.rim, a: 0.7 }, lampR = { side: 1, col: E.rim, a: 0.7 };
const pt = (p) => (Array.isArray(p) ? p : [p.x, p.y]), twin = (view, t, o = {}) => TW.who("twin", null, t, view, o);
// ---------------------------------------------------------------- time
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sp = (t, a, b) => clamp((t - a) / (b - a)), ss = (t, a, b) => sm(sp(t, a, b));
const key = (t, L) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const u = ss(t, L[i - 1][0], L[i][0]), a = L[i - 1][1], b = L[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return L.at(-1)[1]; };      // [[t, v], ...]
const face = (t, L, d = 0.28) => { let i = 0; while (i + 1 < L.length && t >= L[i + 1][0]) i++; return i ? { from: L[i - 1][1], to: L[i][1], u: ss(t, L[i][0], L[i][0] + (L[i][2] ?? d)) } : L[0][1]; };      // [[t, name], ...]
const over = (t, a, d, amp = 0.07) => { const q = t - a - d; return q < 0 ? ss(t, a, a + d) : 1 + amp * Math.sin(Math.min(q, 1) * 14) * Math.exp(-q * 8); };      // 0 -> 1, one small overshoot
const wob = (t, a, hz, damp) => (t < a ? 0 : Math.sin((t - a) * hz * 6.283) * Math.exp(-(t - a) * damp));
const shake = (t, a, px, d = 0.24) => (t < a || t > a + d ? [0, 0] : [px * 0.6 * Math.sin((t - a) * 92) * (1 - (t - a) / d), px * Math.cos((t - a) * 77) * (1 - (t - a) / d)]);
const cam = ([z = 1, p = [540, 960], d = [0, 0]], svg) => `<g transform="${L2.cam(z, p, d)}">${svg}</g>`;

// ================================================================ 5: five empty beds
export const glideV = ({ t, c = [], bed = 1, sway = 0 }) => { const S = room2("GLIDE", t, { x: L2.bedPan(bed), sway }); return cam(c, S.back + S.mid + S.front + S.light); };
// ================================================================ 6a, 6b, 6b2: one face twice
export const twinbV = ({ t, c = [], up = 1, gold = 0.8, ...o }) => { const S = inn("TWINB", t, { gold }); return cam(c, S.back + S.mid + twin("TWINB", t, { up, rim: lampL, ...o }).svg + S.front + S.light); };
export const twinhV = ({ t, c = [], pull = 0, kiss = 0, boy = {}, mama = {} }) => {
  const y = who("mama", null, t, "TWINH", { rim: lampR, pull, kiss, ...mama }), S = room2("TWINH", t, { blanket: y.at.blanket }), n = twin("TWINH", t, { rim: lampL, smile: 0, ...boy });
  return cam(c, S.back + n.svg + S.mid + y.back + y.hands + S.front + S.light);
};
// ================================================================ 13a: the good boy, with her
export const foreV = ({ t, c = [], boy = {}, mama = {} }) => { const S = room2("FORE", t), n = twin("FORE", t, { rim: lampR, stripe: false, ...boy }), m = who("mama", null, t, "FORE", { rim: lampR, wrist: pt(n.at.wrist), ...mama }); return cam(c, S.back + m.back + n.back + S.mid + n.arm + m.front + S.front + S.light); };
// ================================================================ 13b, 14b: his hand in hers. u = how far it is the wolf's; near = her hands closer round it (14b); slip px = her upper hand has gone up to his cuff
// the thumb of her upper hand, laid over his wrist: tip [x, y], root hidden under her hand (drawn before it)
const herThumb = ([x, y]) => { const C = K.sample([[600, 960], [505, 972], [lerp(x, 505, 0.42), y - 34], [x, y]], 5), w = (v) => lerp(41, 30, v), off = (d) => C.map((p, i) => K.pol(p, K.angOf(C[Math.max(0, i - 1)], C[Math.min(C.length - 1, i + 1)]) - 90, d * w(i / (C.length - 1)))); return K.fill(K.tube(C.map(([a, b]) => [a - 4, b + 13]), w), M.mskinS, 0.45) + K.solid([{ d: K.path(K.tube(C, w)), f: M.mskin, in: K.fill([...off(-0.3), ...off(-1.9).reverse()], M.mskinS, 0.7) + K.line(off(0.42).slice(6, -2), 9, M.mskinL, { a: 0.3, b: 0.3, op: 0.9 }) }], { w: 8 }); };
export const holdV = ({ t, c = [], u = 0, close = 0, cuff = 1, near = false, slip = [0, 0], tremble = 0, hands = {}, thumb = null, k = near ? 540 : 420 }) => {
  const H = L2.VIEWS.HOLD.hands, base = near ? { x: 445, y: 1080, k: 305 } : { x: H.x, y: H.y, k: H.k }, S = room2("HOLD", t), h = AD.mamaHands({ ...base, t, ...hands }), h2 = slip[0] || slip[1] ? AD.mamaHands({ ...base, x: base.x + slip[0], y: base.y + slip[1], t, ...hands }) : h, w = wolf2("hand", { t, u, close, cuff, tremble, k, around: h.at.her });
  return cam(c, S.back + h.under + w.back + S.mid + (thumb ? herThumb(thumb) : "") + h2.over + w.front + w.claws + S.front + S.light);
};
// ================================================================ 14a: she looks up; behind her the blanket rises
export const looksV = ({ t, c = [], rise = 0, mama = {} }) => { const S = room2("LOOKS", t), w = wolf2("under", { t, rise, x: 330, y: 1540, w: 700, h: 960, dark: 0.3 }); return cam(c, S.back + w.back + w.front + who("mama", null, t, "LOOKS", { rim: lampR, ...mama }).svg + S.mid + S.front + S.light); };
// ================================================================ 15: the threshold
export const runV = ({ t, c = [], u = 0, grab = 0, wolf = {}, bruno = {}, mama = {} }) => { const p = pair("RUN", t, { grab, bruno: { rim: lampR, ...bruno }, mama: { rim: lampR, ...mama } }), w = wolf2("unfold", { t, u, clawLite: 1, hold: pt(p.at.mama.held), ...wolf }), S = house("RUN", t, { inside: w.back + w.front }); return cam(c, S.back + S.mid + p.mama + w.claws + S.front + p.bruno + S.light); };
// ================================================================ 16a: its face beside hers
export const overV = ({ t, c = [], w: w0 = {}, mama = {} }) => { const m = who("mama", null, t, "OVER", { rim: lampR, ...mama }), w = wolf2("over", { t, slide: 1, dark: 0.1, sleeve: pt(m.at.sleeve), ...w0 }), S = house("OVER", t, { inside: w.back + w.front }); return cam(c, S.back + S.mid + w.edge + m.svg + w.claws + S.front + S.light); };
// ================================================================ 16b: one opens, the second opens
export const gripV = ({ t, c = [], open = [0, 0], pull = 1, tear = 0, swing = 0, shakeL = 0, squeeze = 0 }) => { const S = room2("GRIP", t, { shake: shakeL }), a = AD.sleeveArm({ pull, tear, t, rim: lampR }), w = wolf2("grip", { t, open, squeeze, band: tear > 0.34 ? 1 : 0, swing }); return cam(c, S.back + S.mid + w.back + a.under + w.front + a.over + S.front + S.light); };
// ================================================================ 17a, 17b: one take
export const yardV = ({ t, c = [], split = 0, wolf = {}, u = 0, stumble = 0, back = 0, down = 90, dark = 0 }) => {
  const S = out("YARD", t, { split }), w = wolf2("yard", { t, u: 1, ...wolf }), p = pair("YARD", t, { u, stumble, back, rim: { ...moonL, a: lerp(0.7, 0.2, dark) }, mama: { dx: -60 }, bruno: { dx: 70 } });
  return cam(c, S.back + w.back + S.mid + w.shadow + w.front + `<g transform="translate(0 ${Math.round(down * 10) / 10})">${p.svg}</g>` + w.claws + (dark > 0 ? `<path d="${LB.smoothPath([[1200, 1010], [980, 1060 - 40 * dark], [720, 1010], [430, 1080 - 50 * dark], [240, 1190], [150, 1420], [210, 1650], [120, 1990], [1200, 1990]], true, 0.6)}" fill="${M.night2}" opacity="${Math.round(38 * dark) / 100}" style="mix-blend-mode:multiply"/>` : "") + S.front + S.light);      // its shadow falls over the two
};

// ---------------------------------------------------------------- the moves
const cam6 = (t, x) => { const a = x.T["6a"], u = sp(t, a, x.T["6b2"]); return [1 + 0.075 * u, [540, 900]]; };
const yard = (t, x) => {
  const C = x.cues, a = x.T["17a"], z = x.T["18"], [c1, c2] = C.crackFrame, D = C.strideDown, run = sp(t, a, z);
  // one lunge: the foot is down on strideDown, body and head are there 0.15 s later; then it HOLDS, and we go slowly at its face
  const step = t < C.stride ? 0 : t < D ? 0.45 * sp(t, C.stride, D) ** 0.8 : lerp(0.45, 1, sp(t, D, D + 0.14)), g = ss(t, D - 0.3, D + 0.15), hd = sp(t, D + 0.1, z);
  const split = 0.24 * over(t, c1 - 0.03, 0.1, 0.1) + 0.31 * ss(t, c2 - 0.03, c2 + 0.12) + 0.45 * sp(t, c2 + 0.12, c2 + 0.85), s1 = shake(t, c1, 5), s2 = shake(t, c2, 7), s3 = shake(t, D, 13, 0.34), z0 = 1 + 0.07 * sm(run), Z = lerp(z0, 1.66 + 0.2 * hd, g), P = [600, 700], S0 = [590 + (P[0] - 590) * z0, 1000 + (P[1] - 1000) * z0], S1 = [540, 800 + 16 * hd];      // P = its face, S = where that stands on the screen
  return yardV({ t, split, u: run, down: lerp(90, 210, sm(run)) - 40 * g, stumble: sp(t, c2 + 0.1, c2 + 0.85), back: sp(t, C.stride - 0.25, C.stride + 0.5), dark: ss(t, C.stride + 0.3, D + 0.3),
    wolf: { u: lerp(0.8, 1, ss(t, a, c1)), push: key(t, [[a, 0.35], [c1 - 0.05, 0.5], [c1 + 0.06, 0.72], [c2 - 0.08, 0.66], [c2 + 0.08, 1]]), step, ...(t > C.stride ? { body: sp(t, D - 0.36, D + 0.15) } : {}), ...(t > D ? { jaw: lerp(0.42, 0.78, ss(t, D, z)), roll: 5 * ss(t, D, z) } : {}) }, c: [Z, P, [lerp(S0[0], S1[0], g) - P[0] + s1[0] + s2[0] + s3[0], lerp(S0[1], S1[1], g) - P[1] + s1[1] + s2[1] + s3[1]]] });
};
const SH = {
  // a stop like a breath at every bed, never a full stop; after the fifth the glide runs out
  5(t, x) {
    const L = x.cues.beds; let i = 0; while (i < L.length - 1 && t >= L[i + 1]) i++;
    const step = L[1] - L[0], q = i < L.length - 1 ? (t - L[i]) / (L[i + 1] - L[i]) : (t - L.at(-1)) / step, bed = i + 1 + q - 0.86 * Math.sin(q * 6.2832) / 6.2832;
    return glideV({ t, bed, sway: 0.5 + 0.5 * Math.sin(q * 6.2832 - 1.2), c: [1.03 + 0.035 * sm(x.u), [540, 0], [0, 42]] });      // 42 px lower: the hats stay clear of the second caption line
  },
  "6a": (t, x) => twinbV({ t, up: clamp(ss(t, x.cues.wristUp - 0.3, x.cues.wristUp + 0.34)), c: cam6(t, x), blink: 0 }),
  "6b"(t, x) {
    const b = x.cues.blanket, us = x.word("L07", "born") ?? b + 0.8;
    return twinhV({ t, pull: sp(t, b, b + 1.05), kiss: 0, boy: { smile: 0.45 * ss(t, us + 0.25, us + 1.1), gaze: 1 - ss(t, us - 0.2, us + 0.15), blink: x.t0 + 0.2 > t ? 0 : undefined }, c: cam6(t, x) });
  },
  "6b2"(t, x) {
    const k = x.cues.kiss, safe = x.word("L07", "safe.");
    return twinhV({ t, pull: 1, kiss: key(t, [[x.t0 - 0.42, 0], [k + 0.36, 1], [safe + 0.32, 1], [x.t1 + 0.1, 0.72]]), boy: { smile: lerp(0.45, 1, ss(t, k + 0.15, safe + 0.1)), gaze: 0, pitch: 2 * ss(t, k + 0.1, k + 0.35) }, c: [1.3 + 0.12 * x.u, [560, 930], [-20, 60]] });
  },
  "13a"(t, x) {
    const h = x.word("L15", "My"), hu = x.word("L15", "hurt.");
    return foreV({ t, boy: { talk: x.talk("L15", t), look: key(t, [[h - 0.35, [0.75, -0.45]], [h - 0.12, [0.85, 0.7]]]), expr: face(t, [[x.t0, "plain"], [h - 0.1, "sad", 0.4]]), pitch: key(t, [[h - 0.3, -25], [h + 0.1, -13]]), roll: 1.5 * wob(t, hu, 2.4, 5) },
      mama: { look: key(t, [[h - 0.2, [-0.75, 0.5]], [h + 0.12, [-0.35, 0.95]]]), pitch: key(t, [[h - 0.1, 18], [h + 0.4, 25]]) }, c: [1.22 + 0.17 * sm(x.u), [500, 1160]] });
  },
  "13b"(t, x) {
    const s = x.cues.sleeve, a = s + 0.42, on = ss(t, a, a + 0.2), st = ss(t, a + 0.24, a + 0.62), aw = ss(t, a + 0.64, a + 0.82);      // the cuff is up; her thumb goes over the pale stripe once, from edge to edge; then nothing moves any more
    return holdV({ t, thumb: t > a ? [lerp(520, 338, on) + 66 * aw, lerp(985, 1040, on) + 70 * st - 24 * aw] : null, cuff: ss(t, s - 0.06, s + 0.18), slip: key(t, [[x.t0 - 0.15, [-120, 10]], [s - 0.06, [-175, 6]], [s + 0.18, [-315, 0]], [s + 0.2, [-315, -2]], [s + 0.52, [-8, -32]], [s + 0.62, [0, -26]]]), tremble: 0.5 * ss(t, s + 0.55, s + 0.65), c: [1.6 + 0.32 * sm(x.u), [335, 1080], [lerp(90, 130, x.u), -90]] });
  },
  "14a"(t, x) {
    const n = x.word("L16", 0), up = ss(t, n - 0.2, n);
    return looksV({ t, rise: lerp(0.12, 1, sp(t, x.t0, x.t1)), mama: { talk: x.talk("L16", t), look: [lerp(-0.55, -0.5, up), lerp(0.95, 0.1, up)], pitch: key(t, [[n - 0.12, 15], [n + 0.22, 2]]), yaw: key(t, [[n - 0.1, -12], [n + 0.25, -20]]), tears: ss(t, n + 0.2, x.t1 + 0.3) * 0.5 }, c: [1.09 + 0.08 * sm(x.u), [560, 1000], [70, 0]] });
  },
  "14b"(t, x) {
    const g = x.cues.grow, c = x.cues.close, d = (c - g) / 3, u = key(t, [[x.t0 - 0.1, 0], [g, 0.12], [g + 0.8 * d, 0.42], [g + 1.05 * d, 0.45], [g + 1.8 * d, 0.7], [g + 2.05 * d, 0.73], [g + 2.95 * d, 1]]), cl = sp(t, c, c + 0.85);
    return holdV({ t, near: true, u, close: cl, tremble: 0.7 * (1 - ss(t, c - 0.1, c + 0.1)), hands: { tight: Math.max(0.35 * ss(t, g, g + 0.5), ss(t, c, c + 0.6)), flinch: 0.7 * ss(t, g + 0.25, g + 0.4) * (1 - ss(t, g + 0.6, g + 1.1)), tremble: 0.8 * ss(t, g + 0.4, g + 0.8) }, c: [1.12 + 0.2 * sm(x.u), [560, 1050], [lerp(-70, -90, x.u), -50]] });
  },
  15(t, x) {
    const J = x.cues.unfold, u = unfoldU(t, J), g = x.cues.grabArm, tug = ss(t, g + 0.3, g + 0.6), s = shake(t, g + 0.1, 5), h = J.at(-1) + 0.5;
    return runV({ t, u, ...(t > J[5] + 0.55 ? { wolf: { jaw: 0.3 + 0.5 * ss(t, J[5] + 0.55, x.t1), roll: 9 * ss(t, J[5] + 0.55, x.t1) } } : {}), grab: sp(t, g - 0.08, g + 0.26), bruno: { run: sp(t, x.t0 - 0.25, g - 0.02), dx: tug * (-7 + 7 * Math.sin((t - g) * 7.5)), lean: -3 * tug }, mama: { expr: face(t, [[x.t0, "plead"], [h - 0.3, "run", 0.3]]) },
      c: [(1.24 + 0.2 * sm(x.u)) * lerp(1, 1.62, ss(t, J[3], J[5] + 0.45)) + 0.14 * sp(t, J[5] + 0.3, x.t1), [606, 840], [lerp(20, -36, x.u) + s[0], lerp(60, 70, x.u) + s[1]]] });
  },
  "16a"(t, x) {
    const L = x.LINE.L17, w = x.word("L17", 0);
    return overV({ t, w: { slide: sp(t, x.t0 - 0.38, x.t0 + 0.14), jaw: 0.16 + 0.1 * ss(t, L.voEnd, x.t1), sway: 3 * Math.sin(t * 1.7), squeeze: ss(t, L.voEnd - 0.1, x.t1) }, mama: { eyes: sp(t, x.t0 + 0.08, w + 0.1), talk: x.talk("L17", t), tears: lerp(0.5, 1, x.u) }, c: [1.01 + 0.08 * sm(x.u), [700, 950]] });
  },
  "16b"(t, x) {
    const [a, b] = x.cues.clawOpen, T0 = x.cues.tear, tear = sp(t, T0 - 0.12, T0 + 0.62), off = T0 - 0.12 + 0.34 * 0.74, y = shake(t, T0, 8);
    return gripV({ t, open: [over(t, a, 0.36, 0.05), over(t, b, 0.36, 0.05)], tear, squeeze: 0.5 * ss(t, b + 0.3, T0 - 0.1), pull: key(t, [[x.t0 - 0.1, 0.25], [a, 0.5], [b + 0.3, 0.7], [T0 - 0.12, 1]]) + 0.05 * Math.sin(t * 9) * (1 - ss(t, T0 - 0.1, T0)), swing: 34 * Math.cos((t - off) * 7.2) * Math.exp(-Math.max(0, t - off) * 1.5), shakeL: 0.6 * Math.sin(t * 5), c: [1.08 + 0.22 * sm(x.u), [690, 1050], [lerp(0, -70, sm(x.u)) + y[0], y[1]]] });
  },
  "17a": yard, "17b": yard,
};
export const shotIds = ["5", "6a", "6b", "6b2", "13a", "13b", "14a", "14b", "15", "16a", "16b", "17a", "17b"];
export const draw = (shot, t, x) => SH[shot](t, x);

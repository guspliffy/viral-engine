// Count the brothers (Lobizón), SCENE B: the barn inside, shots 13a-14b, 15a, 15c, 16-20b (SB, 24 Dec 2026). Views + numbers: legend-lb-plan.mjs, layer order: CLIP/proof/frames.mjs.
// ============================== USAGE ==============================
//   import * as B from "./legend-lb-scene-b.mjs";   B.draw("13a", t, x) -> svg of the whole frame body (x = the kit of CLIP/board.mjs; the board did resetIds + mood)
//   one function per framing, each takes a plain STATE with defaults: inshut neck straw palmsF lampF moonF slit peek
//   15c + 16 are ONE take (one camera, one clock), so are 17 + 18; 19 is pushed in on Nico
// ===================================================================
import * as LB from "./legend-lb-look.mjs";
import * as BP from "./legend-lb-plan.mjs";
import { barn } from "./legend-lb-barn.mjs";
import * as PR from "./legend-lb-props.mjs";
import * as AN from "./legend-lb-animals.mjs";
import * as BO from "./folklore/cast/lb-boys.mjs";
import { wolf } from "./folklore/cast/lb-wolf.mjs";

const { M, E, lerp, clamp, hash } = LB, V = BP.VIEWS;
const lampL = { side: -1, col: E.rim, a: 0.7 }, lampR = { side: 1, col: E.rim, a: 0.7 }, moonR = { side: 1, col: E.moonRim, a: 0.7 }, moonL = { side: -1, col: E.moonRim, a: 0.7 };
// ---------------------------------------------------------------- time
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sp = (t, a, b) => clamp((t - a) / (b - a)), ss = (t, a, b) => sm(sp(t, a, b));
// keyed value: [[t, v], ...] smooth from key to key; v = number or list
const key = (t, L) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const u = ss(t, L[i - 1][0], L[i][0]), a = L[i - 1][1], b = L[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return L.at(-1)[1]; };
// keyed face: [[t, name], ...] = the face is `name` from t on, the way there takes d s; the eased u is inside the head
const face = (t, L, d = 0.28) => { let i = 0; while (i + 1 < L.length && t >= L[i + 1][0]) i++; if (!i) return L[0][1]; return { from: L[i - 1][1], to: L[i][1], u: sp(t, L[i][0], L[i][0] + (L[i][2] ?? d)) }; };
// 0 -> 1 with one small overshoot
const over = (t, a, d, amp = 0.09) => { const u = ss(t, a, a + d), q = t - a - d; return q < 0 ? u : 1 + amp * Math.sin(Math.min(q, 1) * 14) * Math.exp(-q * 8); };
const hit = (t, a, rise = 0.05, fall = 0.35) => (t < a - rise ? 0 : t < a ? sm((t - a + rise) / rise) : Math.exp(-(t - a) / fall * 2.2));
const wob = (t, a, hz, damp) => (t < a ? 0 : Math.sin((t - a) * hz * 6.283) * Math.exp(-(t - a) * damp));
const shake = (t, a, px, d = 0.22) => (t < a || t > a + d ? [0, 0] : [px * Math.sin((t - a) * 92) * (1 - (t - a) / d), px * 0.7 * Math.cos((t - a) * 77) * (1 - (t - a) / d)]);
const flick = (t) => 0.42 * Math.sin(t * 7.3) + 0.24 * Math.sin(t * 13.7 + 1) + 0.3 * (hash(Math.floor(t * 6)) - 0.5);
const L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const cam = (c, svg) => `<g transform="${BP.cam(...c)}">${svg}</g>`;
const lan = (o) => { const l = PR.lantern(o); return { light: l.light, svg: l.back + l.front, at: l.at }; };

// ================================================================ 13a
function inshut(s) {
  const S = barn("INSHUT", s.t, { gap: s.gap, lamp: 1 + 0.05 * flick(s.t) }), k = S.at("lock"), ed = S.at("edge"), L = lan({ ...V.INSHUT.lantern, burn: 1, flicker: flick(s.t) });
  const l = PR.lock({ x: k.x + 6, y: k.y + 14, r: 50, ang: s.lockAng ?? 0, key: s.key, jump: s.jump });
  const b = BO.who("bruno", null, s.t, "INSHUT", { pull: s.pull, key: s.key, rim: lampL, grips: { L: [lerp(ed.x + 52, k.x + 46, s.toLock), lerp(ed.y - 96, k.y + 24, s.toLock)], R: L2([ed.x + 74, ed.y - 180], [V.INSHUT.heads.bruno.x + 0.7 * 205, 720 + 2.3 * 205], s.drop) }, hands: { R: { aim: key(s.drop, [[0, [-0.92, -0.15, 0]], [0.5, [-0.5, 0.75, 0.2]], [1, [0, 1, 0]]]) } }, ...s.B }), n = BO.who("nico", null, s.t, "INSHUT", { rise: s.rise, out: s.out, rim: lampL, ...s.N });
  return cam(s.cam, S.back + S.mid + L.light + l.svg + b.svg + n.svg + L.svg + S.front + S.light);
}
// ================================================================ 13b
function neck(s) {
  const S = barn("NECK", s.t, { lamp: 1 + 0.04 * flick(s.t) });
  return cam(s.cam, S.back + S.mid + BO.who("bruno", null, s.t, "NECK", { hang: s.hang, pat: s.pat, rim: lampL, ...s.B }).svg + S.front + S.light);
}
// ================================================================ 14a, 17, 18, 19
function straw(s) {
  const t = s.t, f = flick(t), S = barn("STRAW", t, { lamp: 1 + 0.05 * f }), L = lan({ ...V.STRAW.lantern, burn: 1, pool: 0.8 + 0.06 * f, flicker: f });
  const D = AN.donkey({ view: "STRAW", t, ...s.D }), N = BO.who("nico", null, t, "STRAW", { rim: lampR, ...s.N }), U = BO.who("bruno", null, t, "STRAW", { rim: lampL, ...s.B });
  return cam(s.cam, S.back + S.mid + L.light + D.back + (s.brunoOver ? N.svg + D.front + U.svg : U.svg + N.svg + D.front) + S.front + L.svg + (s.fx ? s.fx(D, N) : "") + S.light);
}
// the snort: stalks and a little dust fly from the nostrils
function puff(u, [x, y]) {
  if (u <= 0 || u > 0.75) return ""; let s = "";
  for (let i = 0; i < 11; i++) { const h = (a) => hash(i * 7 + a), vx = 260 + 460 * h(1), vy = -330 + 420 * h(2), q = 1 - Math.exp(-u * 4), X = x + 20 + vx * q * 0.55, Y = y + vy * q * 0.5 + 620 * u * u, a = h(3) * 6.3 + u * (h(4) - 0.5) * 16, l = 16 + 20 * h(5), p = [X - Math.cos(a) * l, Y - Math.sin(a) * l, X + Math.cos(a) * l, Y + Math.sin(a) * l].map((v) => Math.round(v)), d = `M${p[0]} ${p[1]}L${p[2]} ${p[3]}`, o = (1 - sm((u - 0.5) / 0.25)).toFixed(2); s += `<path d="${d}" stroke="${M.ink}" stroke-width="10" opacity="${o}"/><path d="${d}" stroke="${i % 3 ? M.strawL : M.straw}" stroke-width="5" opacity="${o}"/>`; }
  return `<g stroke-linecap="round">${s}</g>`;
}
// ================================================================ 14b
function palmsF(s) {
  const f = flick(s.t), S = barn("PALMS", s.t, { lamp: 1 + 0.05 * f }), L = lan({ ...V.PALMS.lantern, burn: 1, flicker: f });
  return cam(s.cam, S.back + S.mid + L.light + L.svg + BO.palms({ in: s.in, shut: s.shut, t: s.t, x: s.x ?? 560, y: s.y ?? 1080 }).svg + S.front + S.light);
}
// ================================================================ 15a
function lampF(s) {
  const S = barn("LAMPL", s.t, { lamp: s.lamp }), L = lan({ ...V.LAMPL.lantern, burn: s.burn, flicker: s.flicker }), m = AN.mothPath(s.t, { x: 540, y: 1000, r: s.r });
  return cam(s.cam, S.back + S.mid + L.light + L.svg + AN.moth({ ...m, k: 118, t: s.t }) + S.front + S.light);
}
// ================================================================ 15c, 16
function moonF(s) {
  const S = barn("MOONF", s.t, { moon: s.moon, lamp: 1 + 0.05 * flick(s.t) }), n = BO.who("nico", null, s.t, "MOONF", { rim: moonL, ...s.N }), h = n.at.hand;
  return cam(s.cam, S.back + S.mid + AN.earShadow({ ears: s.ears, tiltL: s.tiltL, tiltR: s.tiltR, sway: s.sway, x: V.MOONF.shadow.x + 48, a: 0.74 }) + n.svg + BO.moonHand({ letGo: s.letGo, t: s.t }, { x: h.x + (s.tremble ?? 0), y: h.y }).svg + S.front + S.light);
}
// ================================================================ 20a
function slit(s) {
  const S = barn("SLIT", s.t, { lamp: 0.45 + 0.03 * flick(s.t) });
  return cam(s.cam, S.back + S.mid + S.light + BO.who("bruno", null, s.tp, "SLIT", { rim: moonR, ...s.B }).svg + BO.who("nico", null, s.tp, "SLIT", { rim: moonR, ...s.N }).svg + S.front + barn("SLIT", s.t, { lamp: 0.45, stripes: 0.3 }).light)   /* full beams BEHIND the boys, a breath of them on the boys: in full they made the beret look like glass */;
}
// ================================================================ 20b: the boards are near (they open faster), the house is far
function peek(s) {
  const w = s.u > 0 ? wolf("passBack", { t: s.t, u: s.u, win: [385, 985, 715, 1190] }) : { back: "", front: "" }, S = barn("PEEK", s.t, { lit: s.lit, behindBars: w.back + w.front });
  return cam(s.cam, S.back + S.mid) + cam(s.camF, S.front + S.light);
}

// ================================================================ THE SHOTS
const SHOT = {
  "13a": (t, x) => {
    const C = x.cues, t0 = x.t0, slam = C.klackA - 0.45, rise = slam - 0.38, sk = shake(t, slam, 4), u = ss(t, t0 - 0.12, slam);
    const pull = sp(t, t0 - 0.12, slam) ** 1.5, k1 = over(t, C.klackA - 0.07, 0.08, 0.1), k2 = ss(t, C.klackB - 0.09, C.klackB);
    return inshut({ t, gap: 1 - sm(pull), pull: sm(pull), drop: ss(t, slam + 0.04, slam + 0.44), toLock: ss(t, slam + 0.05, C.klackA - 0.1), key: 0.5 * k1 + 0.5 * k2, jump: Math.max(hit(t, C.klackA, 0.03, 0.14), hit(t, C.klackB, 0.03, 0.14)) * 0.8, lockAng: 5 * wob(t, slam, 4, 9),
      rise: over(t, rise, 0.36, 0.05), out: over(t, rise + 0.12, 0.34, 0.07) * (1 - 0.25 * ss(t, C.klackA, C.klackB)),
      B: { talk: x.talk("L13", t), expr: face(t, [[0, "effort"], [slam - 0.12, "sure"]], 0.3), look: key(t, [[t0, [-0.6, 0.45]], [slam, [-0.6, 0.45]], [slam + 0.1, [-0.9, 0.6]], [C.klackB, [-0.9, 0.75]]]), pitch: key(t, [[slam, 0], [slam + 0.3, 9]]), lag: [0.12 * (1 - u) * u * 4, 0], dx: sk[0] + 150 * (1 - sm(pull)) },
      N: { ...(t > slam ? { blink: 0 } : {}), yaw: key(t, [[t0, 42], [rise, 55]]), look: key(t, [[t0, [0.9, -0.1]], [rise + 0.1, [0.9, -0.5]]]), lag: [-0.1 * hit(t, rise + 0.15, 0.15, 0.4), 0.12 * hit(t, rise + 0.15, 0.15, 0.4)] },
      cam: [lerp(1.13, 1.2, x.u), [440, 1330], [sk[0], sk[1]]] });
  },
  "13b": (t, x) => {
    const t0 = x.t0, pat = t0 + 0.99, h = lerp(0.42, 1, sp(t, t0 - 0.05, t0 + 0.6)), hang = h > 0.998 ? 1 : h, H = V.NECK.heads.bruno, k = H.k, P = (a, d) => [H.x + a * k, H.y + d * k];
    // from the collar the hands part: one hangs down, the other goes to the key (the lib's own way starts lower, so the grips are led here)
    const d0 = t0 + 0.6, dn = ss(t, d0, d0 + 0.4), up = ss(t, d0, pat - 0.04), pr = 0.05 * hit(t, pat, 0.06, 0.16) + 0.035 * hit(t, pat + 0.22, 0.05, 0.14), z = lerp(0.4, 0.62, up) - pr;
    const o = hang < 1 ? {} : { grips: { L: key(t, [[d0, P(0.4, 0.86)], [d0 + 0.2, P(0.36, 1.16)], [pat, P(0.04, 1.32 + 0.0)]]).map((v, i) => v + (i ? -26 * Math.sin(Math.PI * sp(t, pat, pat + 0.22)) * 0.5 : 0)), R: key(t, [[d0, P(-0.4, 0.86)], [d0 + 0.5, P(-0.9, 2.3)]]) },
      hands: { L: { z, pose: "button", to: "cover", u: up, swing: lerp(48, 40, up), aim: key(t, [[d0, [-0.35, -0.9, 0.15]], [pat - 0.05, [-0.88, -0.34, 0.1]]]) }, R: { z: lerp(0.4, 0.05, dn), pose: "button", to: "relax", u: dn, swing: lerp(48, 28, dn), aim: key(t, [[d0, [0.35, -0.9, 0.15]], [d0 + 0.2, [-0.5, -0.1, 0.5]], [d0 + 0.44, [0, 1, 0.1]]]) } } };
    return neck({ t, hang, pat: hang < 1 ? 0 : 1, B: { ...o, talk: x.talk("L13", t), expr: face(t, [[0, "sure"], [t0 + 0.3, "warm"]], 0.5), look: key(t, [[t0, [-0.2, 0.5]], [t0 + 0.42, [-0.2, 0.5]], [t0 + 0.55, [-0.75, 0.35]]]), yaw: key(t, [[t0 + 0.4, -6], [t0 + 0.8, -20]]), roll: key(t, [[t0 + 0.6, 0], [t0 + 1.1, -4]]) }, cam: [lerp(1.0, 1.05, x.u), [540, 1100]] });
  },
  "14a": (t, x) => {
    const ch = x.word("L14", "change,"), you = x.word("L14", "you"), run = x.word("L14", "run."), end = x.LINE.L14.voEnd;
    return straw({ t, cam: [lerp(1.07, 1.14, x.u), [500, 1230]],
      N: { talk: x.talk("L14", t), expr: face(t, [[0, "guilty"], [you - 0.3, "mean"]], 0.35), look: key(t, [[x.t0, [0.75, 0.95]], [you - 0.36, [0.7, 0.9]], [you - 0.24, [0.95, -0.35]]]), yaw: key(t, [[you - 0.26, 26], [you + 0.08, 47], [run, 47], [run + 0.2, 50]]), pitch: key(t, [[x.t0, 15], [you - 0.26, 14], [you + 0.08, -5], [run, -5], [run + 0.14, 1], [run + 0.4, -4]]), roll: key(t, [[x.t0, 2], [you, -3]]), lean: key(t, [[you - 0.2, 0], [you + 0.4, 5]]), lag: [0.05 * hit(t, you, 0.2, 0.5), 0] },
      B: { expr: face(t, [[0, "warm"], [ch + 0.12, "calm"], [run + 0.05, "unwilling"]], 0.4), look: key(t, [[ch, [-0.75, 0.4]], [ch + 0.12, [-0.5, 0.75]], [you + 0.05, [-0.5, 0.75]], [you + 0.2, [-0.85, 0.35]]]), yaw: key(t, [[ch, -30], [ch + 0.4, -36], [end, -36], [end + 0.35, -30]]), pitch: key(t, [[x.t0, 4], [ch + 0.1, 4], [ch + 0.45, 9], [end, 9], [end + 0.3, 14]]), roll: key(t, [[x.t0, -3], [ch, -3], [ch + 0.5, 2]]) },
      D: { over: 0, blink: hit(t, you + 0.5, 0.06, 0.16), earL: 14 * hit(t, x.t0 + 0.7, 0.08, 0.3), earR: -14 * hit(t, run, 0.08, 0.35), look: [0.3, 0.3] } });
  },
  "14b": (t, x) => {
    const C = x.cues, run = x.word("L15", "run."), come = ss(t, x.t0 - 0.1, x.t0 + 0.36);
    const beat = 0.05 * hit(t, run + 0.32, 0.06, 0.14);
    return palmsF({ t, x: 560 + 170 * (1 - come), y: 1080 + 70 * (1 - come) + 7 * hit(t, C.handIn, 0.04, 0.2), in: sp(t, C.handIn - 0.44, C.handIn), shut: clamp(ss(t, run - 0.08, run + 0.2) - beat), cam: [lerp(1.17, 1.27, x.u), [540, 1200]] });
  },
  "15a": (t, x) => {
    const j = x.t0 + 0.717, h = hit(t, j, 0.06, 0.24), g = hit(t, j + 0.2, 0.1, 0.4), burn = clamp(0.32 + 0.68 * h - 0.17 * g + 0.03 * flick(t), 0.12, 1);
    return lampF({ t, burn, lamp: 0.5 + 0.42 * h - 0.15 * g + 0.05 * flick(t), flicker: flick(t) + 0.7 * wob(t, j, 7, 7), r: 250 + 90 * h, cam: [lerp(1.0, 1.06, x.u), [540, 1150]] });
  },
  moon: (t, x) => {   // 15c + 16, one take
    const C = x.cues, a = x.T["15c"], b = x.T["17"], U = sp(t, a, b), fear = ss(t, C.ears + 0.3, C.letGo);
    const nod = ss(t, a - 0.25, a + 0.42), set = wob(t, a + 0.42, 1.6, 6);
    return moonF({ t, moon: over(t, C.moonOn - 0.12, 0.85, 0) || 0.0001, ears: 0.27 * ss(t, C.ears - 0.15, C.ears) + 0.33 * over(t, C.ears - 0.03, 0.6, 0.14), tiltL: -27 * hit(t, C.earsMove + 0.06, 0.08, 0.32) + 6 * wob(t, C.earsMove + 0.1, 5, 7), tiltR: 27 * hit(t, C.earsMove + 0.26, 0.08, 0.32) - 6 * wob(t, C.earsMove + 0.3, 5, 7) + 4 * hit(t, C.ears + 0.75, 0.1, 0.3), sway: 0.012 * Math.sin(t * 2.1) + 0.03 * ss(t, C.ears - 0.1, C.ears + 0.6),
      N: { dy: -26 * (1 - nod) + 5 * set, dx: -10 * (1 - nod), pitch: lerp(4, 12, nod) + 2 * set, roll: lerp(4, 11, nod) + 1.5 * set, breath: 1.7 }, tremble: 3 * fear * Math.sin(t * 47), letGo: sp(t, C.letGo - 0.02, C.letGo + 0.4),
      cam: [lerp(1.02, 1.1, U), [560, 1060], [0, lerp(0, 18, sm(U))]] });
  },
  gag: (t, x) => {   // 17 + 18, one take
    const C = x.cues, a = x.T["17"], b = x.T["19"], z = C.wake, sn = hit(t, C.snort, 0.05, 0.3), phew = C.snort + 0.26, up = z + 0.22, all = x.word("L17", "That's"), la = ss(t, z - 0.16, z + 0.14);
    const jolt = t < z ? 0 : Math.sin((t - z) * 21) * ss(t, z, z + 0.08) * (1 - ss(t, z + 0.45, z + 0.75)), aw = ss(t, up, up + 0.4), drop = over(t, phew, 0.4, 0.16);
    return straw({ t, brunoOver: t >= z - 0.48, cam: [lerp(1.05, 1.13, sp(t, a, b)), [40, 1250], shake(t, C.snort, 3, 0.16)],
      N: { asleep: 1 - aw, jolt: jolt * 0.9 + 0.35 * sn, expr: face(t, [[0, "snore"], [up, "sleepy"], [all + 0.1, "ask"]], 0.42), talk: t < z ? 0.35 * Math.max(0, Math.sin((t - a) * 7)) : 0, blink: t < up + 0.3 ? 0 : Math.max(hit(t, up + 0.62, 0.07, 0.14), hit(t, up + 0.95, 0.06, 0.12), hit(t, all + 0.5, 0.05, 0.12)), lash: [1.0 * sn + 0.12 * aw, -0.75 * sn - 0.4 * hit(t, z + 0.1, 0.1, 1.2) - 0.16 * aw], straw: lerp(0.4, 0.9, aw), look: key(t, [[up + 0.3, [0.3, 0.4]], [up + 0.75, [0.3, 0.3]], [up + 0.9, [0.95, -0.3]]]), yaw: key(t, [[up, 30], [up + 0.85, 32], [up + 1.15, 46]]), pitch: key(t, [[up + 0.5, 3], [up + 1.15, -5]]) },
      B: { wall: 1 - ss(t, phew, phew + 0.36), laugh: la, dy: 12 * drop * (1 - la), dx: 9 * sn, breath: t < phew ? 0.2 : 1.4, expr: face(t, [[0, "fear"], [phew, "relief", 0.34], [z - 0.16, "laughTears", 0.3]]), look: key(t, [[C.snort - 0.1, [-0.9, 0.15]], [C.snort + 0.08, [-1, -0.1]], [phew + 0.3, [-0.7, 0.3]]]), pitch: key(t, [[phew, 0], [phew + 0.3, -9], [z - 0.05, 2]]), shakeHim: ss(t, z - 0.48, z + 0.02) * (1 - ss(t, z + 0.62, z + 0.95)), wipe: ss(t, all - 0.3, all + 0.2) * (1 - ss(t, all + 0.66, all + 1.12)), talk: x.talk("L17", t) },
      D: { over: lerp(0.5, 1, ss(t, a - 0.05, a + 0.24)) * (1 - ss(t, z + 0.02, z + 0.5)), snort: sn, blink: Math.max(hit(t, C.snort + 0.12, 0.06, 0.2), hit(t, all, 0.05, 0.15)), earL: 26 * hit(t, a + 0.14, 0.07, 0.24) + 18 * hit(t, a + 0.86, 0.07, 0.3) - 8 * hit(t, z + 0.1, 0.1, 0.8), earR: 26 * hit(t, a + 0.3, 0.07, 0.24) - 8 * hit(t, z + 0.1, 0.1, 0.8) + 16 * hit(t, all + 0.4, 0.07, 0.3), look: [0.6, 0.2] },
      fx: (D) => { const p = D.at.nostril ?? D.at.muzzle; return PR.dust(t - C.snort, { x: p[0] + 40, y: p[1] + 20, w: 90, h: 34, dir: 1, dur: 0.36, count: 4, seed: 4, col: M.strawL }) + puff(t - C.snort, p); } });
  },
  "19": (t, x) => {
    const C = x.cues, t0 = x.t0, L = C.laugh, w = x.word("L18", "wolf?"), la = ss(t, L - 0.05, L + 0.22), ear = over(t, L + 0.1, 0.12, 0.25);
    return straw({ t, brunoOver: true, cam: [lerp(1.24, 1.33, x.u), [440, 1100], [30, 60]],
      N: { talk: x.talk("L18", t), laugh: la, expr: la > 0 ? { from: "understand", to: "laughOut", u: sp(t, L - 0.05, L + 0.22) } : face(t, [[0, "ask"], [t0 + 0.25, "understand"]], w - t0 - 0.1), look: key(t, [[t0, [0.5, 0.7]], [t0 + 0.3, [0.5, 0.7]], [t0 + 0.42, [0.95, -0.4]]]), yaw: key(t, [[t0, 34], [t0 + 0.34, 34], [t0 + 0.7, 46], [L, 46], [L + 0.25, 30]]), pitch: key(t, [[t0, 8], [t0 + 0.34, 8], [t0 + 0.7, -5], [L, -5], [L + 0.25, -10]]), straw: 0.9, lash: [0.1, -0.12 - 0.2 * hit(t, L + 0.2, 0.15, 0.6)], breath: 1 + la },
      B: { laugh: lerp(0.12, 1, ss(t, L + 0.05, L + 0.32)), expr: face(t, [[0, "laughTears"], [t0 + 0.04, "warm"], [L + 0.08, "laughTears"]], 0.26), rub: ss(t, L + 0.18, L + 0.42), look: [-0.85, 0.35], yaw: key(t, [[t0, -32], [t0 + 0.4, -38]]) },
      D: { over: 0, earL: -22 * ear, earR: -22 * ear, blink: hit(t, L + 0.1, 0.05, 0.16), look: [0.7, 0.4], chewing: 1 - ear } });
  },
  "20a": (t, x) => {
    const C = x.cues, S = C.stop, Y = C.cry, die = S + 0.36, tp = t < S ? t : S + Math.max(0, t - die), br = Y + 0.5, fz = ss(t, die, die + 0.3), sk = shake(t, br, 3, 0.3), laugh0 = t < S ? 0.55 + 0.4 * Math.sin(t * 23) : lerp(0.55 + 0.4 * Math.sin(S * 23), 0, ss(t, die, die + 0.4));
    return slit({ t, tp, cam: [lerp(1.02, 1.1, x.u) + 0.015 * ss(t, br, br + 0.4), [560, 1010], [sk[0] - 14 * ss(t, Y + 0.15, Y + 0.9), sk[1]]],
      B: { breath: fz * 0.6, blink: t < die ? 0 : Math.max(hit(t, die + 0.42, 0.06, 0.14)), talk: laugh0 * 0.4, expr: face(t, [[0, "laughTears"], [die, "freeze", 0.45], [die + 0.5, "puzzled", 0.4], [Y + 0.08, "dread", 0.3]]), look: key(t, [[S, [-0.7, 0.3]], [die, [-0.7, 0.3]], [die + 0.2, [0, 0]], [Y + 0.04, [0.05, 0]], [Y + 0.13, [1, 0]]]), yaw: key(t, [[S, -20], [die + 0.08, -20], [die + 0.46, 4], [Y + 0.16, 6], [Y + 0.46, 50], [br + 0.3, 54]]), pitch: key(t, [[S, -8], [die, -8], [die + 0.4, 0], [br, 0], [br + 0.12, -3], [br + 0.5, 2]]), roll: key(t, [[S, 4], [die, 4], [die + 0.4, 0]]), dx: -7 * hit(t, br, 0.08, 0.5) },
      N: { breath: fz * 0.6, blink: t < die ? 0 : hit(t, die + 0.7, 0.06, 0.14), talk: laugh0 * 0.5, expr: face(t, [[0, "laughOut"], [die + 0.05, "freeze", 0.45], [die + 0.55, "listen", 0.4], [Y + 0.12, "wide", 0.3]]), look: key(t, [[S, [0.6, -0.3]], [die, [0.6, -0.3]], [die + 0.22, [0.1, 0]], [Y + 0.1, [0.1, 0]], [Y + 0.2, [0.95, -0.1]]]), yaw: key(t, [[S, 34], [die + 0.1, 34], [die + 0.5, 18], [Y + 0.24, 18], [Y + 0.6, 42]]), pitch: key(t, [[S, -15], [die, -15], [die + 0.45, 0]]), roll: key(t, [[S, -6], [die, -6], [die + 0.45, 1]]), grip: ss(t, Y + 0.24, Y + 0.5), grips: { L: key(t, [[Y + 0.2, [488, 1880]], [Y + 0.52, [530, 1418]], [br + 0.05, [530, 1418]], [br + 0.15, [518, 1428]]]) }, hands: { L: { aim: key(t, [[Y + 0.22, [0.2, 0.9, 0.2]], [Y + 0.36, [0.8, 0.1, 0.4]], [Y + 0.52, [0.55, -0.75, 0.2]]]) } }, dx: 16 * ss(t, Y + 0.3, Y + 0.7), dy: -8 * hit(t, br, 0.06, 0.4) } });
  },
  "20b": (t, x) => {
    const a = x.cues.back, u = t < a - 0.09 ? 0 : 0.6 * sp(t, a - 0.09, x.t1 + 0.06), z = sm(x.u) * 0.5 + x.u * 0.5;
    const st = 0.012 * Math.sin(u * Math.PI * 7);
    return peek({ t, u: clamp(u + st, 0, 0.62), lit: 1 + 0.06 * flick(t), cam: [lerp(1.18, 1.62, z), [552, 1100], [0, lerp(0, -40, z)]], camF: [lerp(1.0, 1.42, z), [545, 1060]] });
  },
};
SHOT["15c"] = SHOT["16"] = SHOT.moon; SHOT["17"] = SHOT["18"] = SHOT.gag; delete SHOT.moon; delete SHOT.gag;
export const shotIds = ["13a", "13b", "14a", "14b", "15a", "15c", "16", "17", "18", "19", "20a", "20b"];
export const draw = (shot, t, x) => SHOT[shot](t, x);

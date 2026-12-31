// The coin game: SHOTS 44-48, MAMA AT THE DOOR (creative director, 25 Dec 2026).
// ============================== USAGE ==============================
//   HAS, draw(shot, t, x) -> svg inside the picture (board.mjs; x = kitAt()). Every time hangs on x.cue, x.word, x.voEnd, x.f0, x.f1, x.t0, x.t1.
//   44 A MIOWIDE pushed in, B MIO's camera | 45 A MIONEAR, B macro (legend-ko-door-wax.mjs) | 46 A YUI, B from above: the two marks and her two fingers, C YUI near | 47 MIO's camera of frame 0: the shadow hangs where the skull hung | 48 A the same camera, it breaks through, B macro.
//   The doors: legend-ko-door-paper.mjs. The shadow, mother -> thing: legend-ko-door-shadow.mjs. The hole, the neck, the scraps: legend-ko-door-burst.mjs.
//   shape47(t, x) = every slider of the shadow in 47 and in the first frames of 48.
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as PP from "./legend-ko-people.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import { path as pathOf } from "./folklore/cast/ko-finger.mjs";
import { openHand } from "./legend-ko-scene-b.mjs";
import { logArm, logHand } from "./limbs.mjs";
import { doors, spill, paint } from "./legend-ko-door-paper.mjs";
import { shadow } from "./legend-ko-door-shadow.mjs";
import { HOLE, C0, edge, beast, scraps } from "./legend-ko-door-burst.mjs";
import { wax45, wax48 } from "./legend-ko-door-wax.mjs";
export const HAS = [44, 45, 46, 47, 48];
const { M, E, INK, clamp, lerp, mix } = KL, S = KP.SPOT, P = PP.person;
const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, lin = (a, b, v) => clamp((v - a) / (b - a)), out = (a, b, v) => 1 - (1 - clamp((v - a) / (b - a))) ** 3, l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], hit = (v, d = 9, w = 38) => (v <= 0 ? 0 : Math.exp(-d * v) * Math.sin(w * v)), r1 = (v) => Math.round(v * 10) / 10;
const G = (s, tr) => `<g transform="${tr}">${s}</g>`, on = (view, uv, a) => KC.coinPt(view, uv, a), who = (view, w) => { const [x, y, k] = KP.VIEWS[view].people[w]; return { x, y, k }; }, mixE = (from, to, u) => (u <= 0 ? from : u >= 1 ? to : { from, to, u });
const glow = (x, y, rx, ry, col, a) => { if (a < 0.01) return ""; const id = KL.uid("dg"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r1(a * 100) / 100}"/><stop offset=".55" stop-color="${col}" stop-opacity="${r1(a * 45) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const WAYS = [KC.way(S.no, S.yes), KC.way(S.yes, KC.RAM)];
const PAPER = (view, t) => KC.paper(view, { t, claw: 1, scratch: WAYS }).svg;
const arm = (view, w, uv, a, ang, from, o = {}) => KH.armTo({ who: w, tip: on(view, uv, a), ang, k: 170, ky: 150, from, light: [-0.7, 0.5], h0: 0.4, ...o }).svg;
const LAID = [-0.35, -0.2], HANGS = [-0.86, 0.1];      // Mio's fingertip on the coin: before 45 B | after it, only the very tip on the rim

// one picture with the lit doors: room.back, light on the walls, doors + shadow, people, table, coin, hands
function lit(view, x, t, o) {
  const R = KR.room(view, { t, candle: x.candle, lift: 0.5, ...(o.room ?? {}) }), sick = o.sick ?? 0, lamp = o.lamp ?? 1, pt = paint(view, { sick }), D = doors(view, { t, lamp, sick, shake: o.shake ?? 0, hole: o.hole, inside: o.inside, wash: o.wash, shadow: o.shape ? shadow(view, { t, paint: pt, ...o.shape }) : null });
  return G(R.back + spill(view, lamp * (o.spill ?? 1), sick) + D.svg + (o.behind ?? "") + o.mio.back + o.mio.front + R.table + PAPER(view, t) + KC.coin(view, x.coin, { wax: x.wax, cool: x.cool, ang: 70, t }).svg + (o.arms ?? "") + o.mio.hands + R.front + R.light + (o.over ?? ""), o.z);
}
// the lamp catches when it is switched on: up, a dip, on
const lampOn = (t, a) => (t < a ? 0 : t < a + 0.034 ? 0.75 : t < a + 0.07 ? 0.35 : lerp(0.8, 1, lin(a + 0.07, a + 0.25, t)));

// ---------------------------------------------------------------- 44: three knocks, the lamp, "Girls? I'm home."
const knocks = (t, x) => x.cue.knock44.reduce((m, k) => m + hit(t - k, 17, 95), 0);
function door44(t, x) {
  const q = x.cue, A = x.framing === "A", k0 = q.knock44[0], L = q.light44, sp = x.talk("L33", t), flat = ss(x.word("L33", "let") - 0.12, x.word("L33", "go") + 0.1, t), k3 = q.knock44[2];
  // the third knock is seen: the fist comes to the paper; then the hand opens and stays there
  const fist = lerp(1, 0.4, ss(k3 + 0.12, k3 + 0.42, t)) * (1 - flat), beat = Math.max(0, 1 - Math.abs(t - k3) / 0.07), shape = { fist, lay: flat, soft: 1 - 0.55 * beat - 0.75 * flat * (1 - 0) - 0.15 * (1 - fist), nod: 5 + 3 * sp + 5 * ss(L + 0.4, L + 0.9, t) + 4 * flat, jaw: 0.7 * sp, sway: 0.012 * Math.sin((t - L) * 1.7) - 0.02 * flat, bob: 0.006 * sp };
  const lamp = lampOn(t, L), kn = knocks(t, x);
  if (A) {
    const m0 = who("MIOWIDE", "mio"), jump = [0, 1, 2].reduce((m, i) => m + (t > q.knock44[i] ? Math.exp(-(t - q.knock44[i]) * 11) * [1, 0.5, 0.4][i] : 0), 0), see = ss(L + 0.1, L + 0.42, t), home = ss(x.word("L33", "home.") - 0.1, x.voEnd("L33") - 1.4, t);
    const e = t < k0 + 0.02 ? "small" : t < L + 0.12 ? "shock" : mixE("shock", "hope", see), m = P("mio", { ...m0, y: m0.y - 13 * Math.min(1.2, jump), t, yaw: 12 * see, headYaw: 52 * see - 14 * ss(k0, k0 + 0.08, t) * (1 - see), roll: 3 * see, pitch: -6 * see, expr: t > x.word("L33", "home.") ? mixE("hope", "relief", home) : e, look: l2([0, 0], [0.8, -0.55], see), blink: 0, fringe: clamp(jump), hands: { L: { at: on("MIOWIDE", x.coin, LAID) } } });
    return lit("MIOWIDE", x, t, { lamp, shape: lamp > 0 ? shape : null, shake: 5 * kn, mio: m, arms: arm("MIOWIDE", "yui", x.coin, [0.45, 0.3], -128, [820, 2020], { k: 108, ky: 96 }), z: KP.push(lerp(1.5, 1.6, ss(x.f0, x.f1, t)), [560, 1483], 2.5 * kn, 0) });
  }
  const u = lin(x.f0, x.f1, t), m = P("mio", { ...who("MIO", "mio"), y: 1090, t, yaw: 14, headYaw: 47 + 5 * flat, roll: 4, pitch: -7, expr: mixE("hope", "relief", ss(x.f0 + 0.1, x.f0 + 0.6, t)), look: [0.85, -0.6], blink: 0.9 * Math.max(0, 1 - Math.abs(t - x.f0 - 0.62) / 0.08), tear: 1, hands: { L: { at: on("MIO", x.coin, LAID) } } });
  return lit("MIO", x, t, { lamp: 1, shape, mio: m, arms: arm("MIO", "yui", x.coin, [0.45, 0.25], -140, [900, 1960]), z: KP.push(lerp(1.09, 1.2, ss(0, 1, u)), [1060, 110]) });
}
// ---------------------------------------------------------------- 45 A: "Mama!"
function mama45(t, x) {
  const s = t - x.f0, up = out(0.0, 0.42, s), a = who("MIONEAR", "mio"), sp = x.talk("L34", t);
  const m = P("mio", { ...a, x: a.x + 14 * up, y: a.y + 40 - 74 * up, t, yaw: lerp(4, -22, up), headYaw: lerp(4, -56, out(0.0, 0.3, s)), roll: -5 * up, pitch: -7 * up, expr: mixE("relief", "laugh", ss(0.02, 0.2, s)), talk: sp, look: [-0.8, -0.5], blink: 0, tear: 1, hands: { L: { at: on("MIONEAR", x.coin, l2(LAID, [-0.62, 0.05], ss(0.15, 0.55, s))) } } });
  return lit("MIONEAR", x, t, { lamp: 1, shape: { lay: 1, soft: 0.1, nod: 14, jaw: 0, sway: -0.05 }, mio: m, arms: arm("MIONEAR", "yui", x.coin, [0.45, 0.25], -140, [1060, 1980], { k: 215, ky: 190 }), z: KP.push(lerp(1.04, 1.09, s / (x.f1 - x.f0)), [540, 960], 34, 0) });
}
// ---------------------------------------------------------------- 46: "We only asked two."
const pale = (u, f) => { const k = [["yskin", "dskin"], ["yskinS", "dskinS"], ["yskinL", "dskinL"], ["yblush", "dskinS"], ["ylip", "dlip"]], v = k.map(([a]) => M[a]); k.forEach(([a, b], i) => (M[a] = mix(v[i], M[b], u))); try { return f(); } finally { k.forEach(([a], i) => (M[a] = v[i])); } };
// the light of the paper doors on the wall behind her: panes and lattice, slanting
function panes(a, dim) {
  if (a < 0.01) return ""; const q = (u, v) => [150 + 720 * u + 26 * v, 520 + 560 * v - 40 * u], c = 5, r = 6; let d = ""; for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) { const e = 0.045, p = [q((i + e) / c, (j + e) / r), q((i + 1 - e) / c, (j + e) / r), q((i + 1 - e) / c, (j + 1 - e) / r), q((i + e) / c, (j + 1 - e) / r)]; d += "M" + p.map((z) => z.map(Math.round).join(" ")).join("L") + "Z"; }
  return `<path d="${d}" fill="${mix(E.flameL, E.pool, 0.35 + 0.4 * dim)}" opacity="${r1(a * 100) / 100}" style="mix-blend-mode:screen"/>`;
}
// A she stares at the coin: "Mio."   C her eyes go up to the door behind Mio
function yui46(t, x) {
  const C = x.framing === "C", b = x.cue.look46, v = "YUI", up = C ? ss(b, b + 0.24, t) : 0, u = lin(x.f0, x.f1, t), cold = C ? 1 : 0.35 * u, fl = who(v, "yui"), R = KR.room(v, { t, candle: x.candle, lift: 0.5 });
  const y = pale(C ? 0.3 : 0.1 * u, () => P("yui", { ...fl, y: fl.y - 8 * up, t, expr: C ? mixE("notBreathing", "scared", 0.8 * up) : mixE("calm", "notBreathing", ss(x.t0 - 0.05, x.t0 + 0.3, t)), lookAbs: true, look: l2([-0.14, 1], [0.1, -0.85], up), pitch: C ? lerp(9, -6, up) : 10, talk: C ? 0 : x.talk("L35", t), tremble: 0.15 + 0.5 * up, blink: 0, hands: { L: { at: on(v, x.coin, [-0.4, -0.2]) }, R: C ? { at: [772, 1420], pose: "rest", aim: [-1, 0.2], el: [1062, 1392] } : { at: [716 + 2 * Math.sin(t * 47), 1270], pose: "fist", side: 1, aim: [-0.75, -0.6], el: [905, 1392] } } }));
  const z = C ? KP.push(1.52 + 0.08 * u, [592, 930], 0, 40) : KP.push(1.14 + 0.07 * u, [600, 930]);
  return G(R.back + glow(590, 800, 620, 620, E.pool, 0.2) + panes(0.4 - 0.16 * cold, cold) + y.back + y.front + R.table + PAPER(v, t) + KC.coin(v, x.coin, { wax: x.wax, cool: x.cool, ang: 70, t }).svg + arm(v, "mio", x.coin, [0.84, 0.35], -146, [980, 1960]) + y.hands + R.front + R.light + glow(560, 1020, 620, 620, mix(E.pool, E.moon, 0.8 * cold), 0.16), z);
}
// B from above, near: the two marks, big. Her free hand (from her side, orange) lays two fingers down, one to each mark; on "two" they press. The rest of the corner is empty: two answers are still owed
function count46(t, x) {
  const v = "TOP", q = x.cue.two46, tw = x.word("L35", 4), R = KR.room(v, { t, candle: 1 }), z = lerp(2.42, 2.62, ss(x.f0, x.f1, t)), a = KC.markPt(v, 0, 0.5), b = KC.markPt(v, 1, 0.5), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 62], come = out(q - 0.24, q, t), hit1 = Math.max(0, 1 - Math.abs(t - q - 0.02) / 0.07), two = ss(tw - 0.05, tw + 0.05, t) * (1 - 0.6 * ss(tw + 0.08, tw + 0.2, t));
  // the hand is solved from its fingertips: the first finger ends under mark 1, the second under mark 2
  const k = 250, ang = -84, m0 = KC.markPt(v, 0, 1), m1 = KC.markPt(v, 1, 1), F = [[-0.205, -10, 0.1], [-0.075, -3, 0.12], [0.07, 4.5, 0.45], [0.203, 13.5, 0.4]], mid = [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2 + 17], Q = ang * Math.PI / 180, tr = [0.6 * Math.sin(t * 57), 0.5 * Math.sin(t * 71 + 1)], L = [1.005 * k, 0.205 * k], w = [mid[0] - Math.cos(Q) * L[0] + Math.sin(Q) * L[1] - 60 * (1 - come) + tr[0], mid[1] - Math.sin(Q) * L[0] - Math.cos(Q) * L[1] + 210 * (1 - come) + tr[1] - 3 * two];
  const H = openHand({ who: "yui", w, ang, k: k * (1 + 0.05 * (1 - come)), side: 1, fan: 1, trail: -2 * hit1, thumb: 0.9, light: [-0.6, -0.5], fingers: F }), from = [w[0] - 150, w[1] + 560], S = KH.sleeve({ who: "yui", from, via: [w[0] - 46, w[1] + 250], to: [w[0] + 3, w[1] - 8], k: 262, h0: 0.36, light: [-0.6, -0.5] }), lift = 16 + 60 * (1 - come) - 7 * two;
  logArm({ owner: "yui.count", shoulder: from, elbow: [w[0] - 46, w[1] + 250], wrist: w, k: 1, headH: 300, sleeveW: 180, cuff: w, edge: true }); logHand({ owner: "yui.count", wrist: w, tip: H.at.tips[2], pose: "point", headH: 300, big: true, reach: "the two marks" });
  const sh = `<g transform="translate(${r1(lift * 0.8)} ${r1(lift * 0.9)})" fill="${INK}" opacity=".38">${H.all}<path d="${pathOf(S.at.R.outline(8, { cap: false }))}"/></g>`;
  return G(R.back + R.table + PAPER(v, t) + glow(c[0] - 20, c[1] - 10, 330, 300, E.pool, 0.34) + sh + H.svg + S.svg + R.front + R.light, `translate(${r1(540 - c[0] * z + 3 * hit1)} ${r1(900 - c[1] * z + 5 * hit1 + 3 * two)}) scale(${z.toFixed(4)})`);
}
// ---------------------------------------------------------------- 47: it melts. Mio smiles at us
export function shape47(t, x) {
  const [a, b] = x.cue.jaw47, u = (t - a) / (b - a), q = (i, j) => lin(i, j, u), sp = x.talk("L36", t), end = x.voEnd("L36"), T = out(x.cue.tilt47, x.cue.tilt47 + 0.17, t), wide = ss(end - 0.02, end + 0.42, t);
  return { t, lay: 1, soft: 0.1 * (1 - q(0, 0.3)), nod: 14, sway: -0.02 * (1 - q(0.2, 0.8)), tilt: 21 * T, chin: q(0, 0.46), claw: q(0.06, 0.6), ears: q(0.18, 0.62), size: q(0.26, 0.92), fur: q(0.3, 0.9), teeth: q(0.34, 0.72), eyes: q(0.5, 0.78), over: q(0.4, 0.95), bag: 1 - q(0.2, 0.46), rush: 0.3 * wide * lin(end, x.shot === 47 ? x.t1 : x.t0, t), jaw: clamp(0.1 * q(0.1, 0.4) + 0.5 * sp * q(0.15, 0.4) + 0.62 * wide) };
}
function mio47(t, x, o = {}) {
  const end = x.shot === 47 ? x.t1 : x.t0, back = out(x.cue.tilt47 - 0.2, x.cue.tilt47 + 0.42, t), doubt = ss(x.cue.jaw47[0] + 0.35, x.cue.jaw47[0] + 0.85, t), feel = ss(end - 0.42, end - 0.1, t);
  return P("mio", { ...who("MIO", "mio"), y: 1092, t, yaw: lerp(14, 0, back), headYaw: lerp(47, 0, back), roll: lerp(4, 3 * doubt, back), pitch: lerp(-7, 0, back), expr: doubt <= 0 ? mixE("relief", "small", 0.45 * ss(0.3, 1, back)) : mixE(mixE({ from: "relief", to: "small", u: 0.45 }, "ask", doubt), "hurt", 0.55 * feel), look: l2([0.85, -0.6], [0.0, 0.02 - 0.5 * feel], back), blink: 0, tear: 1, tremble: 0.4 * feel, hands: { L: { at: on("MIO", x.coin, HANGS) } }, ...o });
}
const Z47 = (t, x) => { const a = x.shot === 47 ? x.t0 : x.t0 - 2.4, u = clamp((t - a) / 2.46); return [lerp(1.0, 1.1, u ** 1.3), [540, 800]]; };
const ARM47 = (x) => arm("MIO", "yui", x.coin, [0.45, 0.25], -140, [900, 1960]);
function melt47(t, x) {
  const j = x.cue.jaw47, sick = ss(j[0] + 0.1, j[1] - 0.2, t), dip = Math.max(0, 1 - Math.abs(t - j[0] - 0.05) / 0.05) * 0.25 + Math.max(0, 1 - Math.abs(t - j[0] - 0.33) / 0.04) * 0.18, [z, p] = Z47(t, x);
  return lit("MIO", x, t, { lamp: 1 - dip, sick, shape: shape47(t, x), wash: 1 - 0.25 * sick, spill: 1 - 0.35 * sick, mio: mio47(t, x), arms: ARM47(x), z: KP.push(z, p) });
}
// ---------------------------------------------------------------- 48 A: through the paper
function burst48(t, x) {
  const b = x.cue.burst48, s = t - b, [z, p] = Z47(t, x);
  if (s < 0) { const r = ss(x.t0 - 0.034, b, t); return lit("MIO", x, t, { lamp: 1, sick: 1, shape: { ...shape47(t, x), jaw: lerp(0.72, 1, r), rush: lerp(0.3, 1, r) }, wash: 0.75, spill: 0.65, mio: mio47(t, x, { expr: "shock", look: [0, -0.9] }), arms: ARM47(x), z: KP.push(z + 0.02 * r, p) }); }
  const K = KR.wallAt("MIO"), c = K.X(...C0), lamp = s < 0.1 ? 1 : s < 0.135 ? 0.6 : s < 0.17 ? 0.85 : s < 0.2 ? 0.3 : 0, duck = out(0, 0.2, s), B = beast({ s, t, from: c, to: [672, 632] }), sh = [15 * hit(s + 0.01, 8, 88), 18 * hit(s + 0.012, 8, 71)];
  const m = P("mio", { ...who("MIO", "mio"), y: 1092 + 128 * duck, k: 356, t, yaw: 0, headYaw: 0, pitch: 13 * duck, roll: -4 * duck, raise: 0.17 + 0.1 * duck, expr: { name: "screamShut", mo: 0.19, mw: 1.15, ms: -0.55, te: 1 }, talk: 0.3, blink: 0, tear: 1, tremble: 1, fringe: 0.8 * Math.exp(-s * 5), hands: { L: { at: on("MIO", x.coin, HANGS) } } });
  const inside = `<rect width="1080" height="1920" fill="${mix(E.flameL, E.flameC, 0.6)}" opacity="${r1(lamp)}"/>` + glow(c[0], c[1], 420, 400, E.moon, 0.22 * (1 - lamp));      // the lamp stands in the hole for five frames, then only the night
  return lit("MIO", x, t, { lamp, sick: 1, shape: lamp > 0 ? { ...shape47(t, x), jaw: 1, rush: 1 } : null, hole: HOLE(s), inside, spill: 0.65, wash: 0.75, behind: edge("MIO", s) + glow(540, 640, 640, 620, E.moon, 0.2) + glow(c[0], c[1], 620, 560, E.flameL, 0.5 * lamp) + scraps({ s: s + 0.03, c, n: 20, seed: 2, r0: 150 }) + B.back, mio: m, arms: ARM47(x), room: { draught: 1, flat: 0.8 * Math.exp(-s * 4), dir: -1 }, z: KP.push(z + 0.05 * duck, p, ...sh), over: B.front + scraps({ s: s + 0.05, c: [560, 560], n: 13, seed: 4, r0: 380 }) });
}

const SHOT = { 44: door44, 45: (t, x) => (x.framing === "B" ? wax45 : mama45)(t, x), 46: (t, x) => (x.framing === "B" ? count46 : yui46)(t, x), 47: melt47, 48: (t, x) => (x.framing === "B" ? wax48 : burst48)(t, x) };
export function draw(n, t, x) { PP.resetIds(); return SHOT[n](t, x); }

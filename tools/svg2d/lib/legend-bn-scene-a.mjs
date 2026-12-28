// The bride without a ring finger: SHOTS 1-8, 22, 25, 26, 27 (the kitchen, the mirror, the first and the last picture). Composer SA (Opus 5.6), 27 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = the shots that stand, CAPY = moved captions. The board adds mood, grade, vignette, grain, captions.
//   x = the board's kit: s (seconds in the shot), framing f0 f1, word(id, n), voEnd(id), talk(id, t), mark(name, i), marks(name). No board time and no shot length is typed below.
//   keyF(q) = THE FIRST PICTURE for 1A, 22B and 27B: the same call, only who sits there and what the light does changes. nearF(q) = the hand on the cheek (1B, 22C). shhF(q) = 2A, 27A.
//   SHOT[n](t, x) moves them. All eased helpers at the top; the camera is cam(z, at, svg): one <g> round everything.
// ===================================================================
import * as BN from "./legend-bn-look.mjs";
import * as NP from "./legend-bn-plan.mjs";
import * as PP from "./legend-bn-people.mjs";
import * as BH from "./legend-bn-hands.mjs";
import * as BB from "./legend-bn-beast.mjs";
import * as KI from "./legend-bn-kitchen.mjs";
import * as BP from "./legend-bn-props.mjs";
import * as CH from "./legend-bn-church.mjs";
import * as PR from "./legend-br-props.mjs";
import { drawHand, rigHand, handSkin } from "./folklore/cast/bn-hands.mjs";
import { head as bnHead } from "./folklore/cast/bn-heads.mjs";
import * as BE from "./folklore/cast/br-beast-head.mjs";
const { M, E, INK, hash, mix } = BN, V = NP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a)), out3 = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const ex = (s, K, d = 0.25) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; return i === 0 ? K[0][1] : { from: K[i - 1][1], to: K[i][1], u: sm((s - K[i][0]) / (K[i][2] ?? d)) }; };   // [[from second, expression, (blend)], ..]
const hz = (s, f, p = 0) => Math.sin(s * f * 6.2832 + p), pulse = (s, a, len, up = 0.05) => (s < a ? 0 : clamp((s - a) / up) * Math.exp(-Math.max(0, s - a - up) / len * 3)), bump = (s, a, len) => (s <= a || s >= a + len ? 0 : Math.sin(Math.PI * (s - a) / len) ** 2);
const w = (x, id, n) => (x.word(id, n) ?? x.at(id) ?? x.t0) - x.t0, mk = (x, n, i = 0) => x.mark(n, i) - x.t0, f1 = (v) => (+v).toFixed(1);
const shake = (s, a, px, len = 0.25) => { const h = s < a ? 0 : Math.max(0, 1 - (s - a) / len) ** 1.5 * px; return [h * Math.sin(s * 95), h * 0.8 * Math.cos(s * 81)]; };
const steps = (t, L, len = 0.35) => L.reduce((q, m) => q + sm((t - m) / len), 0);

// ---------------------------------------------------------------- picture
const G = (s, tr) => `<g transform="${tr}">${s}</g>`, cam = (z, at, s, dx = 0, dy = 0) => G(s, NP.push(z, at, dx, dy));
const scrim = (a, c = E.black ?? INK) => (a < 0.004 ? "" : `<rect x="-200" y="-200" width="1500" height="2400" fill="${c}" opacity="${a.toFixed(3)}"/>`);
const glow = (x, y, r, a, c = E.pool) => PR.glow(x, y, r, r, c, a);
const flick = (t) => 0.94 + 0.05 * hz(t, 2.3) + 0.03 * hz(t, 5.1, 1);
const P = (who, view, o, key = who) => PP.person(who, { ...V[view].who[key], ...o });
const kit = (view, t, o = {}) => KI.kitchen(view, { t, flick: flick(t), ...o });
const vapour = (x, y, t, a, h = 300) => (a < 0.02 ? "" : [0, 1, 2].map((i) => PR.smokeThread({ x: x + (i - 1) * 16, y, h: h * (1 - 0.18 * i), t: t * 1.6 + i, seed: 3 + i * 4, a: a * (0.75 - 0.15 * i) })).join(""));
const thumbMove = (s) => 0.5 + 0.5 * hz(s, 0.55, -1.57);

// =====================================================================================================================================
// THE FIRST PICTURE. 1A, 22B, 27B
// =====================================================================================================================================
// HER HAND ON PIA'S HEAD: the thumb along the cheek under the eye, three fingers spread over the dark hair, the gap twice as wide as the others and filled with the darkest hair (A1). press 0..1 = the fingertips press in
const ONHAIR = (press = 0) => ({ c: [5, 4, 4, 5], p: [9 + 20 * press, 9 + 20 * press, 9, 10 + 20 * press], a: [26 - 7 * press, 3 - 2 * press, -9, -46 + 7 * press], th: [[.0, .6, .06], [.42, .74, .08]], grip: [.4, 0, .1] });
const N2 = (v) => Math.round(v * 10) / 10;
// the hair in the gap: one dark lock from the roots of the two fingers out over their tips, a few strands in it. h = the hand (F)
function gapHair(h, k, dark, strand, len = 1) {
  const A = h.F[1], B = h.F[3], m = (u, v) => { const a = A.at(Math.min(1, v)), b = B.at(Math.min(1, v)), q = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], c = h.T(.2, -.1), x = Math.max(0, v - 1) + 0; return [q[0] + (q[0] - c[0]) * x, q[1] + (q[1] - c[1]) * x]; };
  const E0 = m(0, 1.0), E1 = m(.5, 1.0 + .34 * len), E2 = m(1, 1.0), q = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], j = (...L) => L.map((p) => p.map(N2).join(" ")).join(" ");
  const c = `M${j(m(0, 0))}L${j(m(0, .9))}Q${j(E0, m(.2, 1.0 + .3 * len))}Q${j(m(.3, 1.0 + .16 * len), E1)}Q${j(m(.62, 1.0 + .16 * len), m(.8, 1.0 + .06 * len))}Q${j(E2, m(1, .9))}L${j(m(1, 0))}L${j(h.T(.1, -.1))}Z`; void q;
  return `<path d="${c}" fill="${dark}" stroke="${dark}" stroke-width="${N2(.05 * k)}" stroke-linejoin="round"/>` + [.2, .4, .62, .82].map((u, i) => { const a = m(u, .45), b = m(u + .02 * (i % 2 ? 1 : -1), .8), e = m(u, 1.04 + .12 * len); return `<path d="M${a.map(N2).join(" ")}Q${b.map(N2).join(" ")} ${e.map(N2).join(" ")}" fill="none" stroke="${strand}" stroke-width="${N2(.022 * k)}" stroke-linecap="round" opacity=".8"/>`; }).join("");
}
// the healed stump, rosy, with its own dark line, so it is seen at phone size
const stumpArt = (h, k) => { const f = h.F[2], a = f.at(0), b = f.at(1), g = Math.atan2(b[1] - a[1], b[0] - a[0]), r = .125 * k, p = [b[0] + Math.cos(g) * .07 * k, b[1] + Math.sin(g) * .07 * k], q = [a[0] + Math.cos(g) * .02 * k, a[1] + Math.sin(g) * .02 * k], cap = (w, c, d = 0) => `<path d="M${N2(lerp(q[0], p[0], d))} ${N2(lerp(q[1], p[1], d))}L${N2(p[0])} ${N2(p[1])}" stroke="${c}" stroke-width="${N2(w)}" stroke-linecap="round"/>`; return cap(2 * r + .075 * k, INK, .55) + cap(2 * r, mix(M.stump, M.stumpS, .15), .5) + `<path d="M${N2(p[0] - Math.sin(g) * r * .5)} ${N2(p[1] + Math.cos(g) * r * .5)}Q${N2(p[0] + Math.cos(g) * r * .8)} ${N2(p[1] + Math.sin(g) * r * .8)} ${N2(p[0] + Math.sin(g) * r * .5)} ${N2(p[1] - Math.cos(g) * r * .5)}" fill="none" stroke="${M.stumpS}" stroke-width="${N2(.035 * k)}" stroke-linecap="round"/>`; };
const K1 = { pia: { x: 238, y: 768, k: 372, yaw: 42, roll: -3 }, bride: { x: 655, y: 588, k: 486, yaw: -58, roll: 17 }, luca: { x: 452, y: 765, k: 122, yaw: 62, roll: -4 }, hand: [184, 902] };
function keyF(q) {
  const t = q.t, old = q.old ? 1 : 0, R = kit(old ? "KEY50" : "KEY", t, { flick: q.flick ?? flick(t), old }), who = old ? "grandson" : "luca", st = q.stroke ?? 0, e = sm(st);
  const L = PP.person(who, { ...K1.luca, t: q.tBack ?? t, pose: "sitTurned", expr: "laugh", legs: false, white: q.white, age: q.age, ...q.luca });
  const p = PP.person(old ? "oldPia" : "pia", { ...K1.pia, t, pose: "stiff", expr: old ? "silent" : "stiff", sick: old ? undefined : q.sick ?? 0.5, plaitZ: [0, -0.62], ...q.pia });
  let H = null; const palm = [K1.hand[0] + 8 * e, K1.hand[1] - 16 + 40 * e];
  const b = PP.person("bride", { ...K1.bride, t, pose: "strokeKey", bow: -12, expr: { name: "kind", open: 0.6 }, look: [-0.4, 0.5], idle: 0, blink: 0, hands: { L: { at: [514, 990], z: -0.1, pose: "rest", aim: [-0.9, 0.05, 0.1], palm: "down", view: "back", over: false, pole: [0.05, 1, 0], opts: { scale: 0.62 } }, R: { at: palm, z: 0.95, pose: "relax", aim: [-0.46, -0.89, 0.06], palm: "away", view: "back", pole: [0.35, 1, 0.35], opts: { pose: ONHAIR(q.press), scale: 1.12, more: { mid: (h) => { H = h; return ""; }, post: [, , (h) => stumpArt(h, h.k)], L: [1, 1, 1, 1, 0.9] } } } }, ...q.bride });
  const lock = H ? gapHair(H, H.k, old ? mix(M.greyS, INK, 0.72) : mix(M.plaitS, INK, 0.72), old ? mix(M.greyS, INK, 0.3) : mix(M.plaitS, INK, 0.25)) : "";
    return R.back + scrim(0.2, mix(M.limeD, INK, 0.75)) + L.front + R.mid + L.hands + BP.fruitBowl({ x: 425, y: 1082, w: 96, kind: "mixed" }) + R.light + p.front + p.hands + b.front + lock + b.hands + cuff(b, 140, 150, 22) + (q.over ? q.over({ L, p, b, R }) : "") + R.front + glow(430, 760, 760, 0.1);
}

// the cuff of her sleeve lies over the wrist of the stroking hand
const cuff = (b, k, len, d = 0) => { const a = b.at.wristR, e = b.at.elbowR, dir = Math.atan2(e[1] - a[1], e[0] - a[0]) / PR.D2R, l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1; return BH.sleeveArt({ who: "bride", from: [a[0] + (e[0] - a[0]) / l * d, a[1] + (e[1] - a[1]) / l * d], dir, k, elbow: [a[0] + (e[0] - a[0]) / l * (d + len), a[1] + (e[1] - a[1]) / l * (d + len)] }); };
// two hands in each other, small, with the sleeves of the two arms they belong to: him / her = person().at (their elbows)
const darker = (g, v) => (v < 0.004 ? g : g.replace(/(fill|stroke)="(#[0-9a-f]{6})"/g, (m, a, c) => `${a}="${mix(c, M.black, v)}"`));
function pairHands({ x, y, k, t, u = 1, age = 0, glove = false, by = "luca", himE, herE, shade = 0 }) {
  const z = k / 235, a = [x + (400 - 545) * z, y + 25 * z], b = [x + (650 - 545) * z, y - 25 * z], dir = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / PR.D2R, wa = [a[0] - 150 * z, a[1] + 8 * z], wb = [b[0] + 150 * z, b[1] + 26 * z], H = (glove ? BH.gloveHeld : BH.holdHands)({ x, y, k, t, u, age, by, sleeve: false });
  return { his: BH.sleeveArt({ who: by, from: wa, dir: dir(wa, himE), k: k * 1.06, elbow: himE }), hers: darker(BH.sleeveArt({ who: "bride", from: wb, dir: dir(wb, herE), k: k * 0.98, elbow: herE }), shade), svg: H.svg, wa, wb };
}
// THE HAND ON THE CHEEK. 1B, 22C
// her bare left hand, big, on dark hair (the same hand as in keyF). dir = where the arm leaves to; gold = the years run up into the fingers
function hairHand({ x, y, k, ang, dir, press = 0, stroke = 0, gold = 0, t, dark, strand }) {
  const e = sm(stroke), X = x + k * 0.1 * e, Y = y + k * (0.24 * e + 0.008 * Math.sin(t * 1.3)), h = drawHand({ x: X, y: Y, k, ang: ang - 5 * e, hand: "L", view: "back", gap: true, pose: ONHAIR(press), lenAll: 0.97, thick: 1.05, skin: handSkin("bride"), fdir: dir + 180, post: [, , (g) => stumpArt(g, k)] }), W = h.at.wrist, pol = (p, a, r) => [p[0] + Math.cos(a * PR.D2R) * r, p[1] + Math.sin(a * PR.D2R) * r];
  let g = ""; if (gold > 0.004) g = [4, 0, 1, 3].map((i, n) => BH.veinLight({ P: [pol(W, dir, 3.2 * k), pol(W, dir, 1.5 * k), pol(W, dir, 0.4 * k), h.T(-0.3, 0.04 * (i === 3 ? -2 : 1)), h.T(0.12, [0.2, 0.06, 0, -0.24, 0.26][i]), h.F[i].at(0.08), h.F[i].at(0.5), h.F[i].at(0.97)], u: clamp(gold * 1.12 - n * 0.035), k, t, seed: n + 1, forks: n === 2 ? 3 : 2, w: n === 2 ? 1.25 : 0.9 })).join("");
  return { svg: gapHair(h, k, dark ?? mix(M.plaitS, INK, 0.72), strand ?? mix(M.plaitS, INK, 0.25)) + h.svg + BH.sleeveArt({ who: "bride", from: pol(W, dir, 0.3 * k), dir, k }) + g, at: h.at };
}
function nearF(q) {
  const t = q.t, R = kit("HANDNEAR", t), p = P("pia", "HANDNEAR", { x: 372, y: 905, k: 610, yaw: 40, t, pose: "stiff", expr: "sideEye", sick: 0.5, ...q.pia }), b = P("bride", "HANDNEAR", { x: 868, y: 560, k: 690, yaw: -42, roll: 17, t, expr: "kind", look: [-0.85, 0.75], idle: 0, blink: 0, hands: { L: { free: true }, R: { free: true } }, ...q.bride });
  const h = hairHand({ x: 300, y: 1145, k: 235, ang: 243, dir: 58, t, press: q.press ?? 0, stroke: q.stroke ?? 0, gold: q.gold ?? 0 });
  return R.back + scrim(0.14, mix(M.limeD, INK, 0.7)) + (q.behind ?? "") + R.mid + b.front + p.front + p.hands + h.svg + (q.over ?? "") + R.front + R.light;
}

// SHE BENDS DOWN INTO THE PICTURE. 2A, 27A
function shhF(q) {
  const t = q.t, R = kit("SHH", t, { old: q.old ? 1 : 0 }), up = q.up ?? 1, b = P("bride", "SHH", { t, pose: "hush", expr: "hush", look: [-0.3, 0.6], idle: 0, blink: 0, ...q.bride, hands: { L: { free: true }, R: { free: true } } });
  const m = b.at.mouth, f = BH.hushFinger({ u: 1, t }).at.tip, hh = BH.hushFinger({ u: up, t });
  const c = P(q.old ? "oldPia" : "pia", "SHH", { t, pose: "behind", ...q.pia }, "piaBack"), d = 1 - (q.drop ?? 1);
  return R.back + R.mid + G(b.front + b.hands + G(hh.svg, `translate(${f1(m[0] - f[0])} ${f1(m[1] - f[1] - 8)})`), `translate(${f1(330 * d)} ${f1(-1150 * d)}) rotate(${f1(13 * d)} 560 870)`) + c.svg + R.front + R.light;
}

const SHOT = {};
// =====================================================================================================================================
// 1 KEY + HANDNEAR
// =====================================================================================================================================
SHOT[1] = (t, x) => {
  const s = x.s, cut = mk(x, "cutoff");
  if (x.framing === "A") {
    const u = s / (x.f1 - x.t0), hold = bump(s, cut, 0.4), tb = s < cut ? t : cut + x.t0 + 0.25 * (s - cut);
    return cam(lerp(1, 1.07, sm(u)), [300, 880], keyF({ t, tBack: tb, flick: flick(t) * (1 - 0.45 * hold), stroke: seg(s, 0.1, 2.1),
      luca: { more: 0, bow: 1.6 * hz(tb, 1.6), look: [0.6, -0.1] },
      pia: { look: tk(s, [[0.3, [0.75, -0.35]], [0.55, [-0.35, 0.75]]]), blink: 0, idle: 0.25 },
      bride: { expr: { name: "kind", open: 0.6 + 0.05 * hz(s, 0.2) } } }));
  }
  // the threat: her two eyes stand on Pia without a blink, the smile stays; on "seen it" three fingertips press into the hair, Pia's eyes go to the gap and stay there
  const q = t - x.f0, d = x.f1 - x.f0, a = w(x, "L01", "seen") - (x.f0 - x.t0), pr = seg(q, a - 0.06, a + 0.2);
  return cam(lerp(1.0, 1.09, sm(q / d)), [380, 1000], nearF({ t, stroke: 0.1 + 0.55 * seg(q, 0, a), press: pr * (1 - 0.2 * seg(q, a + 0.3, a + 0.7)),
    pia: { look: tk(q, [[0.1, [0.85, -0.55]], [a - 0.05, [0.85, -0.55]], [a + 0.12, [-0.75, 0.75]]]), expr: ex(q, [[0, "stiff"], [a, "afraid", 0.25]]), x: 372 - 5 * pr, idle: 0.3 * (1 - pr), blink: 0 },
    bride: { look: [-0.85, 0.72], roll: 17 + 2.5 * sm(q / d), expr: { from: { name: "waits", open: 1.0 }, to: { name: "waits", open: 1.12, low: 0.16, bi: -0.012, ms: 0.78 }, u: seg(q, a - 0.5, a + 0.3) } } }));
};

// =====================================================================================================================================
// 2 SHH + PIALIPS
// =====================================================================================================================================
const shhMove = (t, x, m, old) => { const s = x.s, k = s - m; return cam(lerp(1, 1.06, sm(s / 1.4)), [560, 1000], shhF({ t, old, drop: out3(s, -0.06, 0.35), up: seg(s, m - 0.05, m + 0.28), bride: { talk: x.talk(old ? "L29" : "L02", t), roll: tk(s, [[0.1, 11], [0.5, 6]]), look: tk(s, [[0, [-0.2, 0.8]], [0.5, [-0.45, 0.75]]]), past: undefined }, pia: { roll: 1.5 * bump(k, 0.1, 0.7) } }), 0, 0); };
// the shadow of the gloved hand on the wall behind Pia: it has claws, and one finger too few. u 0 out of the picture .. 1 over her head
function clawShadow(u, t) {
  if (u < 0.01) return ""; const w = Math.sin(t * 5.3) * 7 + Math.sin(t * 8.9) * 4, dx = 900 * (1 - u), n = N2;
  const finger = (b, j, e, wb) => { const nx = (p, q) => { const a = q[0] - p[0], c = q[1] - p[1], l = Math.hypot(a, c) || 1; return [-c / l, a / l]; }, A = nx(b, j), B = nx(j, e), P2 = (p, v, d) => `${n(p[0] + v[0] * d)} ${n(p[1] + v[1] * d)}`; return `M${P2(b, A, wb)}L${P2(j, A, wb * 0.86)}L${n(e[0])} ${n(e[1])}L${P2(j, B, -wb * 0.86)}L${P2(b, A, -wb)}Z`; };
  const c = 1 + 0.12 * u, d = finger([800, 470], [560 - 40 * u, 300 + w], [250 - 60 * u, 420 + 60 * u + w], 34 * c) + finger([790, 540], [500 - 40 * u, 450 - w], [190 - 50 * u, 640 + 50 * u], 34 * c) + finger([830, 700], [640, 760 + w], [470 - 30 * u, 960], 27 * c) + finger([880, 440], [800, 250 - w], [640 - 20 * u, 130 + w], 30 * c);
  return `<g transform="translate(${n(dx - 40)} ${n(150 + 120 * (1 - u))}) scale(1.08)" opacity=".74" fill="${mix(INK, M.scarfD ?? INK, 0.15)}" stroke="${INK}" stroke-width="26" stroke-linejoin="round"><path d="${d}M760 440C820 390 930 400 990 470L1400 700V980L960 800C880 790 800 730 770 640Z"/></g>`;
}
SHOT[2] = (t, x) => {
  if (x.framing === "A") return shhMove(t, x, mk(x, "shh2"), 0);
  // the glove that comes in is her LEFT one: its ring finger is empty, hangs flat and creased beside the others and swings
  const q = t - x.f0, d = x.f1 - x.f0, on = x.mark("lips2") - x.f0, W = (n) => x.word("L02", n) - x.f0, sec = W(3), lit = W(4), tap = bump(q, sec, 0.24) + bump(q, sec + 0.3, 0.24), dn = seg(q, lit - 0.04, lit + 0.14), gulp = bump(q, lit + 0.42, 0.42), inn = seg(q, on - 0.3, on + 0.06), trem = dn * (1 - seg(q, lit + 1.1, lit + 1.6));
  const R = kit("PIALIPS", t), p = P("pia", "PIALIPS", { t, pose: "near", x: 430 + 2.2 * trem * hz(t, 9), y: 868 + 7 * gulp, expr: ex(q, [[0, "afraid"], [lit, { name: "afraid", open: 1.05, low: 0.1, bi: 0.066 }, 0.2]]), sick: 0.5, blink: bump(q, 0.55, 0.16), look: tk(q, [[on, [0.8, 0.6]], [on + 0.25, [0.75, -0.75]], [lit - 0.04, [0.75, -0.75]], [lit + 0.14, [0.6, 0.98]]]), headYaw: 24 + 2.5 * hz(q, 1.7) * bump(q, on, 1.2), pitch: 6 * dn + 5 * gulp, idle: 0.5 * (1 - dn) });
  const m = p.at.mouth, k = 262, go = 1 - inn, ang = 196 - 8 * go, dir = 26, swing = (9 + 20 * pulse(q, on, 1.1, 0.02) + 12 * pulse(q, sec, 0.6) + 12 * pulse(q, sec + 0.3, 0.6)) * Math.sin(q * 7.4) + 16 * go, o = { k, ang, hand: "L", view: "back", gap: true, glove: true, swing, pose: { c: [0, 34, 40, 34], p: [3, 44, 40, 40], a: [3, 0, -6, -24], th: [[0, 0.5, 0.26], [0.3, 0.42, 0.42]], grip: [0.4, 0, 0.1] }, fdir: dir + 180 }, r0 = rigHand({ ...o, x: 0, y: 0 }).F[0].at(1), goal = [m[0] + 8 + 26 * tap + 760 * go, m[1] - 4 - 5 * tap + 300 * go], h = drawHand({ ...o, x: goal[0] - r0[0], y: goal[1] - r0[1] }), wr = h.at.wrist, cD = Math.cos(dir * PR.D2R), sD = Math.sin(dir * PR.D2R);
  return cam(lerp(1, 1.12, sm(q / d)), [560, 1130], R.back + clawShadow(out3(q, sec - 0.12, lit + 0.55), t) + R.mid + p.front + p.hands + h.svg + BH.sleeveArt({ who: "bride", from: [wr[0] + cD * 0.3 * k, wr[1] + sD * 0.3 * k], dir, k }) + R.front + R.light);
};

// =====================================================================================================================================
// 3 THE CRACK OF THE DOOR, THE MIRROR
// =====================================================================================================================================
const mid2 = (h) => [(h.F[4].at(1)[0] + h.F[0].at(1)[0]) / 2, (h.F[4].at(1)[1] + h.F[0].at(1)[1]) / 2];
// her left hand with ALL five fingers (this was before) and the ring that comes to it: near 0 far .. 1 touches the ring finger
function ringNear({ x: X, y: Y, k, t, near }) {
  const lh = { x: X, y: Y, k, ang: -97, hand: "L", view: "back", pose: "relax", to: "spread", u: 0.55, skin: handSkin("bride"), fdir: -82 }, L = drawHand(lh), f = L.F[2], sleeveL = BH.sleeveArt({ who: "bride", from: [L.at.wrist[0] + 2, L.at.wrist[1] + 0.28 * k], dir: 98, k });
  const tip = f.at(0.98), a = f.dir(0.9), far = 1 - near, c = [tip[0] + 1.5 * k * far, tip[1] - 0.12 * k + 0.12 * k * near - 0.5 * k * far], w0 = 0.42 * k;
  const H = PR.ringHalves({ x: c[0], y: c[1], w: w0, tilt: 62, spin: a + 90 }), hold = [c[0] + w0 * 0.62, c[1] - 0.02 * k], ro = { k: k * 0.98, ang: 196, hand: "R", view: "back", pose: "pinch", skin: handSkin("bride"), fdir: 200 }, r0 = rigHand({ ...ro, x: 0, y: 0 }), m = mid2(r0), Rh = drawHand({ ...ro, x: hold[0] - m[0], y: hold[1] - m[1] }), sleeveR = BH.sleeveArt({ who: "bride", from: [Rh.at.wrist[0] + 0.28 * k, Rh.at.wrist[1] + 0.09 * k], dir: 20, k });
  void t; return { svg: sleeveL + H.far + L.svg + sleeveR + Rh.under + H.near + Rh.over, touch: tip };
}
// half of her face is the thing (halfFace of the beast, with a jaw that drops and an eye that rolls): u the tear runs over, jaw 0..1, look of the dead eye, both in the glass
function deadHalf({ u, t, x, y, k, yaw, jaw, eye, look, expr, roll = 0 }) {
  const e = clamp(u), a = bnHead({ who: "bride", x, y, k, yaw, expr, t, look, blink: 0, idle: 0, roll }); if (e < 0.004) return a.back + a.front;
  const { curve, fillP, lineP, lens, clipIn, orient } = BE, gr = BE.grainDef(), C = BE.colsOf(1), b = BE.beastHead({ x: x + 0.02 * k, y: y + 0.05 * k, k: k * 1.08, roll, look: eye, open: lerp(0.34, 1.1, jaw), talk: 0.35 + 0.65 * jaw, t, C: { ...C, b: mix(C.b, C.l, 0.3) }, flowers: false }), N = 17, ed = lerp(0.62, 0.015, e);
  const Z = Array.from({ length: N + 1 }, (_, i) => { const v = i / N; return [x + k * (ed + 0.11 * (hash(i * 3.7) - 0.5) + (i % 2 ? 0.012 : -0.012) + 0.01 * Math.sin(t * 7 + i * 2) + 0.025 * Math.sin(v * 6)), y + k * lerp(-0.86, 1.08, v)]; }), cp = curve([...Z, [x + 1.7 * k, y + 1.3 * k], [x + 1.7 * k, y - 1.2 * k]], true, 0.3), In = Z.slice(4, 14), rag = In.concat([...In].reverse().map((q, i) => [q[0] - k * (0.012 + 0.03 * hash(i * 2.3)), q[1] + k * 0.01]));
  const s = 1.08 * k / 400, ex = x + 0.02 * k + (49 + eye[0] * 15) * s * 1.07, ey = y + 0.05 * k + (-51 + eye[1] * 15) * s, ball = `<circle cx="${N2(ex)}" cy="${N2(ey)}" r="${N2(0.05 * k)}" fill="${mix(C.needle, "#ffffff", 0.35)}" stroke="${INK}" stroke-width="${N2(0.008 * k)}"/><circle cx="${N2(ex + eye[0] * 0.01 * k)}" cy="${N2(ey + eye[1] * 0.01 * k)}" r="${N2(0.021 * k)}" fill="${INK}"/><circle cx="${N2(ex + 0.012 * k)}" cy="${N2(ey - 0.014 * k)}" r="${N2(0.008 * k)}" fill="#fff"/>`;
  return gr + a.back + a.front + clipIn(cp, b.back + b.front + ball) + `<g opacity="${N2(seg(e, 0.05, 0.3))}">` + fillP(curve(orient(rag), true, 0.3), M.skinS) + lineP(curve(In, false, 0.3), INK, k * 0.012) + "</g>";
}
// her mouth with the lips drawn back, u 0..1: { back = the dark and the gums, front = the teeth, they lie over the finger }
function bared(m, k, u) {
  if (u < 0.03) return { back: "", front: "" }; const a = 0.155 * k * (0.7 + 0.3 * u), h = 0.082 * k * u, [x, y] = [m[0], m[1] + 0.012 * k], lip = (g) => `M${N2(x - a - g)} ${N2(y - 0.012 * k)}C${N2(x - a * 0.5)} ${N2(y - h * 1.15 - g * 1.4)} ${N2(x + a * 0.5)} ${N2(y - h * 1.15 - g * 1.4)} ${N2(x + a + g)} ${N2(y - 0.012 * k)}C${N2(x + a * 0.55)} ${N2(y + h * 1.35 + g * 1.4)} ${N2(x - a * 0.55)} ${N2(y + h * 1.35 + g * 1.4)} ${N2(x - a - g)} ${N2(y - 0.012 * k)}Z`, id = BN.uid("br");
  const tooth = (i, up) => { const w = 2 * a / 8, X = x - a + i * w, l = h * (up ? 0.74 : 0.66), Y = up ? y - h * 1.0 - 6 : y + h * 1.12 + 6; return `<rect x="${N2(X + 1)}" y="${N2(up ? Y : Y - l - 6)}" width="${N2(w - 1)}" height="${N2(l + 6)}" rx="${N2(w * 0.3)}" fill="${up ? M.white ?? "#fff6e6" : mix(M.white ?? "#fff6e6", M.skinS, 0.14)}" stroke="${INK}" stroke-width="${N2(0.006 * k)}"/>`; };
  return { back: `<path d="${lip(0.022 * k)}" fill="${mix(M.scarf, M.skinS, 0.35)}" stroke="${INK}" stroke-width="${N2(0.012 * k)}"/><path d="${lip(0)}" fill="${M.maw ?? INK}"/>`, front: `<clipPath id="${id}"><path d="${lip(0)}"/></clipPath><g clip-path="url(#${id})">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => tooth(i, 0) + tooth(i, 1)).join("")}</g><path d="${lip(0)}" fill="none" stroke="${INK}" stroke-width="${N2(0.009 * k)}"/>` };
}
SHOT[3] = (t, x) => {
  const s = x.s, q = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "A") {
    // PIA's face big at the left edge, the warm light of the crack on it; behind the gap the bride at the mirror, the ring bright in her raised right hand, already on its way
    const R = KI.chamber("CRACK", { t, flick: flick(t), crack: lerp(0.94, 1, out3(s, 0, 0.4)) }), u = seg(s, -0.2, d + 0.05), rp = [lerp(806, 740, u), lerp(700, 850, u)];
    const b = P("bride", "CRACK", { t, x: 640, y: 790, k: 250, veil: true, idle: 0.2, headYaw: 158 - 18 * seg(s, 0.1, 0.7), hands: { L: { at: [lerp(640, 690, u), lerp(1060, 990, u)], z: -0.75, pose: "relax", aim: [0.5, -0.8, -0.2], over: false, view: "back", pole: [-0.6, 1, -0.3] }, R: { at: [rp[0] + 18, rp[1] + 62], z: -0.4, pose: "pinch", aim: [-0.35, -0.9, -0.1], over: false, view: "back", pole: [0.7, 1, 0], opts: { scale: 1.25 } } } });
    const px = 168 + 10 * sm(s / 0.5), p = PP.person("pia", { x: px, y: 1010, k: 640, yaw: 44, roll: 4, t, pose: "near", expr: "afraid", sick: 0.5, blink: 0, idle: 0.35, look: [0.95, lerp(-0.45, -0.2, u)], legs: false, hands: { L: { free: true }, R: { free: true } } }), k = 150, h = drawHand({ x: 322, y: 1480 + 2 * hz(t, 0.6), k, ang: -78, hand: "R", view: "back", child: true, pose: "onBar", skin: handSkin("pia"), fdir: -62 }), wr = h.at.wrist, dir = 118, lit = BN.uid("cs");
    const kid = p.front + p.hands + BH.sleeveArt({ who: "pia", from: [wr[0] + Math.cos(dir * PR.D2R) * 0.3 * k, wr[1] + Math.sin(dir * PR.D2R) * 0.3 * k], dir, k }) + h.svg, edge = [[210, 380], [285, 800], [235, 1120], [270, 1350], [250, 2100]].map((q) => q.join(" ")).join("L");
    void lit; return cam(lerp(1.04, 1.14, sm(q / d)), [640, 860], R.back + b.front + b.hands + PR.ring({ x: rp[0], y: rp[1] - 8, w: 128, tilt: 46, spin: -24 + 30 * u }) + glow(rp[0], rp[1] - 8, 240, 0.5, E.flame) + PR.star(rp[0] + 34, rp[1] - 46, 74 * (0.45 + 0.55 * bump(s, 0.12, 0.6)), E.flameL ?? "#fff", 0.95) + R.front + R.light + glow(660, 860, 640, 0.2) + kid + `<path d="M-300 -200H200L${edge}H-300Z" fill="${E.black ?? INK}" opacity=".62"/>` + glow(520, 960, 420, 0.22, E.flame));
  }
  // in the glass, all through B, C, D: the door behind her stands open a hand's breadth, a dark gap, in it ONE eye, a strip of cheek and hair
  const crackEye = (look, open = 1.1) => { const h = bnHead({ who: "pia", x: 768, y: 722, k: 330, yaw: 4, expr: { name: "afraid", open }, look, t, blink: 0, idle: 0.2, hairOut: false }), id = BN.uid("ce"); return `<clipPath id="${id}"><rect x="780" y="530" width="90" height="340"/></clipPath><g clip-path="url(#${id})">${h.back + h.front}</g><path d="M780 530H870V870H780Z" fill="${INK}" opacity=".2"/><path d="M780 530H870V652Q826 618 780 640ZM780 870H870V764Q820 806 780 792Z" fill="${INK}" opacity=".6"/><path d="M780 870H870V802Q820 838 780 826Z" fill="${INK}" opacity=".7"/>`; };
  const glass = (R, s) => KI.inGlass(s, R.at);
  if (x.framing === "B") {
    const c = x.mark("touch3") - x.f0, W = (n) => x.word("L03", n) - x.f0, see = W(6), real = W(9), u = 0.97 * out3(q, c, c + 0.17) + 0.03 * hz(t, 6) * seg(q, c + 0.2, c + 0.4), near = seg(q, c - 0.22, c), ln = seg(q, see - 0.05, real), jaw = 0.16 * u + 0.84 * out3(q, real, real + 0.3) * (0.96 + 0.04 * hz(q, 3.1)), rl = seg(q, real + 0.12, real + 0.42);
    const R = KI.chamber("MIRROR", { t, flick: flick(t) * (1 - 0.45 * pulse(q, c, 0.5)), eye: crackEye([-0.5, 0.1], 1 + 0.25 * u) }), h = ringNear({ x: 404, y: 1612, k: 162, t, near }), [sx, sy] = shake(q, c, 9), [s2, s3] = shake(q, real, 6), z = 455 + 50 * ln;
    const f = deadHalf({ u, t, x: 505 + 4 * hz(q, 0.4), y: 745 + 22 * ln, k: z, yaw: -8, roll: -3 * ln, jaw, eye: mixV([-0.8, 0.95], [0.05, 0.05], rl), look: tk(q, [[c + 0.3, [-0.35, 0.85]], [see - 0.05, [-0.2, 0.3]], [real + 0.1, [0, 0.05]]]), expr: ex(q, [[0, "calm"], [c + 0.05, { name: "waits", kn: 0.5, bi: -0.02, ms: 0.1 }, 0.15], [real, "waits", 0.3]]) });
    return cam(lerp(1, 1.1, sm(q / d)), [520, 860], R.back + glass(R, f) + R.front + h.svg + vapour(h.touch[0], h.touch[1] - 10, t, 0.9 * u, 300) + glow(h.touch[0], h.touch[1], 170, 0.8 * u, E.hot ?? E.flameO) + R.light, sx + s2, sy + s3);
  }
  if (x.framing === "C") {
    // the ring finger lies sideways between her teeth; one hard jerk; the hand comes down without it, the healed stump of the first picture
    const c = x.mark("bite3") - x.f0, R = KI.chamber("MIRROR", { t, flick: flick(t), eye: crackEye([-0.5, 0.15], 1.25) }), jk = pulse(q, c, 0.55, 0.045), bt = q >= c, mo = seg(q, -0.12, 0.12) * (1 - seg(q, c + 0.05, c + 0.2)), pull = out3(q, c, c + 0.5), k = 500, hk = 205;
    const b = P("bride", "MIRROR", { t, x: 520 + 34 * jk, y: 780 - 8 * jk, k, yaw: -8, roll: 19 * jk, headYaw: -8 + 24 * jk, pitch: tk(q, [[c - 0.08, 2], [c, -3], [c + 0.35, 2]]), look: tk(q, [[c - 0.1, [0, 0.05]], [c + 0.35, [0, 0.05]], [c + 0.5, [-0.35, 0.8]]]), idle: 0, blink: 0, expr: ex(q, [[0, { name: "waits", open: 1.04, kn: 0.55, bi: -0.022, cheek: 0.4 }], [c + 0.12, "sweet", 0.3]]) }), m = b.at.mouth, br = bared(m, k, mo);
    const trem = seg(q, 0.1, c) * (1 - bt) * Math.sin(q * 44) * 2.4, o = { k: hk, hand: "R", view: "back", gap: bt, skin: handSkin("bride") }, BITE = { c: [58, 62, 0, 60], p: [92, 94, 4, 92], a: [4, 1, 0, -6], th: [[0.02, 0.5, 0.2], [0.34, 0.56, 0.3]], grip: [0.4, 0, 0.2] }, OPEN = ONHAIR(0);
    const a0 = -14, r0 = rigHand({ ...o, gap: false, x: 0, y: 0, ang: a0, pose: BITE }).F[2].at(0.97), at0 = [m[0] + 0.075 * k - r0[0] + trem - 60 * (1 - seg(q, -0.1, 0.12)), m[1] + 0.012 * k - r0[1]], p1 = [455, 1262], ang = bt ? lerp(a0, -80, pull) : a0, dir = bt ? lerp(158, 104, pull) : 158, X = bt ? lerp(at0[0] - 34 * jk, p1[0], pull) : at0[0], Y = bt ? lerp(at0[1], p1[1], pull) : at0[1];
    const h = drawHand({ ...o, x: X, y: Y, ang, pose: BITE, ...(bt ? { to: OPEN, u: seg(q, c + 0.02, c + 0.36) } : {}), fdir: dir + 180, post: bt ? [, , (g) => stumpArt(g, hk)] : undefined }), wr = h.at.wrist, sl = BH.sleeveArt({ who: "bride", from: [wr[0] + Math.cos(dir * PR.D2R) * 0.3 * hk, wr[1] + Math.sin(dir * PR.D2R) * 0.3 * hk], dir, k: hk }), [sx, sy] = shake(q, c, 14);
    return cam(lerp(1.06, 1.16, sm(q / d)), [500, 940], R.back + glass(R, b.front + b.hands + br.back + (bt ? br.front + h.svg + sl : h.svg + sl + br.front)) + R.front + R.light, sx, sy);
  }
  const c = x.mark("stump3") - x.f0, e = x.mark("eye3") - x.f0, R = KI.chamber("MIRROR", { t, flick: flick(t), eye: crackEye(tk(q, [[e + 0.25, [-0.5, 0.2]], [e + 0.4, [-0.75, 0.05]]]), tk(q, [[e + 0.25, 1.1], [e + 0.4, 1.4]])) });
  const b = P("bride", "MIRROR", { t, x: 500, y: 760, k: 470, yaw: -4, idle: 0, blink: 0, expr: ex(q, [[0, "calm"], [e + 0.15, "sweet", 0.5]]), look: tk(q, [[c + 0.1, [0.1, 0.9]], [e, [0.1, 0.8]], [e + 0.14, [0.95, -0.15]]]), headYaw: tk(q, [[e + 0.05, -4], [e + 0.4, 12]]) });
  const hk = 250, dir = 98, h = drawHand({ x: 420, y: 1385 + 3 * hz(t, 0.3), k: hk, ang: -92 + 9 * hz(q, 0.45), hand: "L", view: "back", gap: true, pose: "relax", to: ONHAIR(0), u: seg(q, -0.2, 0.35), skin: handSkin("bride"), fdir: dir + 180, post: [, , (g) => stumpArt(g, hk)] }), wr = h.at.wrist;
  return cam(lerp(1, 1.07, sm(q / d)), [640, 900], R.back + glass(R, b.front + b.hands) + R.front + h.svg + BH.sleeveArt({ who: "bride", from: [wr[0] + Math.cos(dir * PR.D2R) * 0.3 * hk, wr[1] + Math.sin(dir * PR.D2R) * 0.3 * hk], dir, k: hk }) + R.light);
};

// =====================================================================================================================================
// 4 HAND IN HAND, HIS HAIR
// =====================================================================================================================================
SHOT[4] = (t, x) => {
  const s = x.s, q = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "A") { const c = mk(x, "hold4"), R = kit("HOLD", t), h = BH.holdHands({ u: 0.12 + 0.88 * seg(s, c - 0.3, c + 0.45), t }); const pu = seg(s, c + 0.12, c + 0.62), pa = 1 - seg(s, c + 0.72, c + 1.05), y0 = 6 * hz(t, 0.17), gold = pu < 0.01 || pa < 0.02 ? "" : `<g opacity="${pa.toFixed(2)}">` + BH.veinLight({ P: [[120, 1110], [260, 1090 + y0], [390, 1062], [520, 1030], [640, 1006], [760, 1000], [905, 1012]], u: pu, k: 215, t, forks: 3, seed: 4, w: 1.1 }) + glow(lerp(120, 905, pu), lerp(1110, 1005, sm(pu * 1.6)), 120, 0.55 * Math.sin(Math.PI * clamp(pu * 0.9 + 0.1)), E.year) + "</g>";
    return cam(lerp(1, 1.1, sm(q / d)), [600, 1030], R.back + h.svg + gold + R.front + R.light); }
  const L = x.marks("white4"), wh = steps(t, L, 0.4), R = kit("LUCA4", t), rub = 0, turn = 6 * hz(q, 0.45);
  const p = P("luca", "LUCA4", { t, pose: "laugh", hands: { L: { at: [628, 1492], z: 1.25, wrist: true, pole: [-0.8, 1, 0.4] }, R: { at: [1010, 1800], z: 0.2, pose: "relax", aim: [0.1, 0.98, 0.1], palm: "down" } }, expr: "laugh", white: wh, headYaw: 16 + turn, look: [0.75, 0.05 + 0.15 * hz(q, 0.6)], roll: 3 + 3 * hz(q, 0.7), talk: 0.35 + 0.3 * hz(q, 3.1), blink: bump(q, 0.75, 0.16) }), h = pairHands({ x: 815, y: 1475, k: 165, t, himE: p.at.elbowL, herE: [1330, 1560] }); h.svg += h.his + h.hers;
  let gl = ""; const a = p.at; for (const m of L) { const v = (t - m) / 0.55; if (v > 0 && v < 1.35) gl += `<g opacity="${(1 - sm((v - 0.9) / 0.4)).toFixed(2)}">` + BH.veinLight({ P: [[a.crown[0] + 150, a.crown[1] + 90], [a.crown[0] + 235, a.crown[1] + 330], [a.neckTop[0] + 170, a.neckTop[1] + 40], [a.neckTop[0] + 200, a.neckTop[1] + 200], [800, 1440]], u: clamp(v), k: 95, t, forks: 1, tip: false, seed: 3 }) + "</g>"; } void rub;
  return cam(lerp(1, 1.08, sm(q / d)), [520, 800], R.back + R.mid + p.front + R.front + p.hands + h.svg + gl + R.light);
};

// =====================================================================================================================================
// 5 THE FEAST, THE CLOTH, THE HAND IN PASSING
// =====================================================================================================================================
const BEAT = 0.36;
function clothF(q) {
  const t = q.t, dance = (o) => PP.person("bride", { t, glove: true, pose: "dance", u: q.turn, expr: "sweet", ...o });
  const g = [["guest1", { x: 95, y: 720, k: 130, yaw: 40, seed: 1 }], ["guest3", { x: 990, y: 705, k: 130, yaw: -40, seed: 4 }]].map(([n, o]) => PP.person(n, { t, pose: "clap", expr: "laugh", ...o }).svg).join(""), R = kit("CLOTH", t, { guests: g });
  let far = ""; if (q.far !== undefined) { const s = 0.8, b = dance({ x: q.far + 62, y: 700, k: 200, yaw: -36, roll: 5 }), a = PP.person("gran", { t, x: q.far - 62, y: 770, k: 188, yaw: 44, roll: -5, pose: "dance", u: q.turn, expr: "laugh" }); void s; far = a.front + b.front + a.hands + b.hands; }
  const p = P("pia", "CLOTH", { t, pose: "fold", expr: "relieved", sick: 0.3, ...q.pia }), n = q.fold === undefined ? "" : BP.napkin({ x: 430, y: 1400, w: 380, fold: q.fold, t }).svg, b = q.bride ? P("bride", "CLOTH", { t, pose: "passStroke", expr: "sweet", idle: 0.3, blink: 0, ...q.bride }) : null;
  return R.back + R.mid + far + (b ? b.front : "") + p.front + n + p.hands + (b ? b.hands + cuff(b, 76, 58, 14) : "") + (q.over ?? "") + R.front + R.light;
}
SHOT[5] = (t, x) => {
  const s = x.s, q = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "A") {
    const u = s / (4 * BEAT), ph = u * 2 * Math.PI, W = V.FEAST.who, g1 = PP.person("guest1", { t, x: 110, y: 700, k: 150, yaw: 40, pose: "clap", expr: "laugh" }), g2 = PP.person("guest2", { t, x: 250, y: 672, k: 140, yaw: 34, pose: "clap", expr: "laugh", seed: 2 }), fi = PP.person("fiddler", { t, ...W.fiddler, pose: "play", expr: "laugh" }), R = kit("FEAST", t, { guests: g2.svg + g1.svg + fi.svg });
    // they go round each other: a good half circle in the shot, both hands joined, one passes before the other, they change sides
    const TH = (v) => 0.12 + 3.45 * lerp(v, sm(v), 0.35), pos = (v) => { const th = TH(v), c = Math.cos(th), z = Math.sin(th), hop = 26 * Math.abs(Math.sin(v * d / BEAT * Math.PI)); return { c, z, b: { x: 528 + 196 * c, y: 690 + 42 * z - hop, k: 236 * (1 + 0.09 * z), roll: 7 * Math.sin(th * 1 + 0.6) }, a: { x: 528 - 196 * c, y: 752 - 42 * z - hop * 0.8, k: 226 * (1 - 0.09 * z), roll: -6 * Math.sin(th + 0.2) } }; };
    const v = q / d, p0 = pos(v), cx = 528;
    // the inner hands are joined high between them, the outer one swings out over the skirt; while one passes the other they let go and take the other hand
    const J = (g, w0, side) => { const n = sm((side * g + 0.62) / 1.24), up = [cx, 508 + 12 * Math.sin(ph * 2)], out = (e) => [w0.x + e * (1.12 + 0.1 * Math.abs(p0.z)) * w0.k, w0.y + (1.62 - 0.45 * Math.abs(p0.z)) * w0.k], arc = (u, e) => { const o = out(e), h = Math.sin(Math.PI * u); return [lerp(o[0], up[0] - e * 8, u) + e * 170 * h, lerp(o[1], up[1], u) - 30 * h]; }; return { L: { at: arc(n, -1), z: 0.5, pose: "relax", to: "hold", u: sm((n - 0.6) / 0.4), aim: mixV([-0.75, 0.55, 0.1], [-0.35, -0.9, 0.1], n), palm: "away", view: "back", pole: [-0.6, 1, 0] }, R: { at: arc(1 - n, 1), z: 0.5, pose: "relax", to: "hold", u: sm((0.4 - n) / 0.4), aim: mixV([0.35, -0.9, 0.1], [0.75, 0.55, 0.1], n), palm: "away", view: "back", pole: [0.6, 1, 0] } }; };
    const vx = -p0.z, mk2 = (who, key, side) => PP.person(who, { t, ...p0[key], yaw: -side * 40 * p0.c, pose: "dance", u: 0, step: 2.2 * v + (side > 0 ? 0 : 0.3), expr: who === "gran" ? "laugh" : "sweet", glove: who === "bride" ? true : undefined, fly: 0.3 + 0.45 * Math.abs(vx), lean: -6 * side * vx, look: [-side * p0.c * 0.8, 0.05], past: (tt) => { const r = pos(clamp((tt - x.f0) / d, -0.2, 1)); return { x: r[key].x, y: r[key].y, roll: r[key].roll }; }, hands: J(p0.c, p0[key], side) });
    const B = mk2("bride", "b", 1), Gm = mk2("gran", "a", -1), F = p0.z >= 0 ? [Gm, B] : [B, Gm];
    return cam(lerp(1.02, 1.12, sm(q / d)), [530, 900], R.back + R.mid + F[0].front + F[0].hands + F[1].front + F[1].hands + R.front + R.light, -24 * Math.sin(ph), 0);
  }
  if (x.framing === "B") { const c = x.mark("fold5") - x.f0, f = seg(q, c - 0.02, c + 0.55); return cam(lerp(1.02, 1.1, sm(q / d)), [400, 1300], clothF({ t, turn: s / (4 * BEAT), far: 800 - 40 * q, fold: 0.05 + 0.95 * f, pia: { u: f, expr: ex(q, [[0, "thinks"], [c + 0.15, "relieved", 0.35]]), look: tk(q, [[c + 0.3, [0.15, 0.95]], [c + 0.6, [0.25, 0.4]]]), pitch: tk(q, [[c, 8], [c + 0.6, 0]]) } })); }
  const c = x.mark("stroke5") - x.f0, a = seg(q, c - 0.25, c), go = seg(q, c + 0.85, c + 2.0), e = seg(q, c - 0.1, c + 0.9), X = lerp(lerp(1130, 830, a), 1500, go) - 50 * e, bx = X - 800, touch = [lerp(585, 512, e), lerp(905, 1010, e)], away = seg(q, c + 0.8, c + 1.35), own = seg(q, c + 1.45, c + 2.05);
  return cam(lerp(1, 1.1, sm(q / d)), [430, 900], clothF({ t, turn: s / (4 * BEAT), fold: undefined,
    pia: { u: 1, sick: lerp(0.3, 0.02, seg(q, c + 0.3, c + 1.9)), expr: ex(q, [[0, "relieved"], [c + 0.1, "stiff", 0.18], [c + 1.5, "asks", 0.5]]), look: tk(q, [[c - 0.05, [0.2, 0.2]], [c + 0.15, [0.95, 0.35]], [c + 1.0, [0.95, 0.0]], [c + 1.7, [0.9, -0.1]], [c + 2.1, [0.3, 0.2]]]), idle: lerp(1, 0.2, a), hands: ownCheek(own) },
    bride: go >= 1 ? null : { x: X, headYaw: -46 + 30 * go, roll: 8 - 8 * go, look: tk(q, [[c, [-0.7, 0.7]], [c + 1.0, [0.2, 0.1]]]), at: mixV(mixV([bx + 640, 870], touch, a), [bx + 640, 1010], away), pia: 0 } }));
};
// Pia, both hands low in front (the folded cloth is in the apron); u: her right hand goes up to the cheek herself
const ownCheek = (u) => { const { x, y, k } = V.CLOTH.who.pia, n = (a, b) => [x + a * k, y + b * k]; return { L: { at: n(-0.12, 1.42), z: 0.95, pose: "rest", aim: [0.7, 0.6, 0.3], palm: "down", view: "back" }, R: { at: mixV(n(0.28, 1.4), n(0.33, 0.33), u), z: lerp(1.05, 0.85, u), pose: "rest", to: "relax", u, aim: mixV([-0.7, 0.6, 0.3], [-0.45, -0.88, 0.1], u), palm: mixV([0, 1, 0], [-0.6, 0, -0.7], u), view: "back", pole: [0.9, 0.8, 0.2] } }; };

// =====================================================================================================================================
// 6 THE BREAD, 7 SHE NEVER SAID HAND
// =====================================================================================================================================
// strokes of the knife: every mark one whole stroke (the phase never runs back)
const strokes = (t, L) => { let c = 0; L.forEach((m, i) => { const n = Math.min(0.5, (L[i + 1] ?? 1e9) - m); c += sm((t - m) / n); }); return c; };
SHOT[6] = (t, x) => {
  const s = x.s, C = x.marks("cut6"), n = strokes(t, C), pl = mk(x, "pull6"), B = x.framing === "B", q = t - x.f0, d = x.f1 - x.f0, tug = bump(s, pl, 0.42) + bump(s, pl + 0.62, 0.42) + 0.8 * bump(s, w(x, "L06", "wrong") - 0.05, 0.5), Lk = V.BREAD.who.luca, Pp = V.BREAD.who.pia;
  const R = kit("BREAD", t, { cut: clamp(0.08 + n / C.length * 0.85) }), sayL = w(x, "L07", 0);
  const l = P("luca", "BREAD", { t, pose: "bread", cut: n, white: 3, expr: B ? ex(q, [[0, "busy"], [0.2, { name: "laugh", open: 0.7 }, 0.4]]) : "busy", talk: x.talk("L07", t), look: [0.05, 0.95], roll: 4 + 1.6 * tug, x: Lk.x - 7 * tug, pitch: 6, blink: bump(s, 1.3, 0.15) });
  const pp = [Pp.x + 10 * tug, Pp.y - 4 * tug], g = (a, b) => [pp[0] + a * Pp.k, pp[1] + b * Pp.k], p = P("pia", "BREAD", { t, pose: "pull", x: pp[0], y: pp[1], expr: ex(s, [[0, "asks"], [sayL - x.t0 * 0 + 0.5, "thinks", 0.3]]), sick: 0.1, look: [0.75, -0.75], talk: x.talk("L06", t), roll: -8 + 3 * tug, tug: 0, hands: { L: { at: [g(0.52, 0.62)[0] - 26 * tug, g(0.52, 0.62)[1] + 10 * tug], z: 0.95, pose: "fist", aim: [0.8, -0.55, 0.1], palm: "away", view: "back" }, R: { at: [g(0.76, 0.44)[0] - 26 * tug, g(0.76, 0.44)[1] + 10 * tug], z: 0.7, pose: "fist", aim: [0.8, -0.55, 0.05], palm: "away", view: "back" } } });
  const lid = BN.uid("lh"), cid = BN.uid("lc"), all = R.back + R.mid + l.front + `<g id="${lid}">${l.hands}</g>` + p.front + R.front + `<clipPath id="${cid}"><path d="M505 1130H1300V2000H505z"/></clipPath><g clip-path="url(#${cid})"><use href="#${lid}"/></g>` + p.hands + R.light;
  return B ? cam(lerp(1.3, 1.42, sm(q / d)), [720, 760], all, -90, 90) : cam(lerp(1.13, 1.2, sm(q / d)), [480, 600], all, 0, 70);
};
SHOT[7] = (t, x) => {
  const s = x.s, d = x.t1 - x.t0, kn = mk(x, "knife7"), say = w(x, "L08", 0), end = x.voEnd("L08") - x.t0, C = [-0.15, 0.2, 0.52, 0.82, 1.1].filter((m) => m < kn - 0.1), run = strokes(Math.min(s, kn), C.concat([kn - 0.06])), still = seg(s, kn, kn + 0.12), R = kit("PIANEAR", t);
  const l = P("luca", "PIANEAR", { t: s < kn ? t : x.t0 + kn, pose: "bread", cut: run, white: 3, expr: ex(s, [[0, "busy"], [kn, "caught", 0.3]]), look: tk(s, [[kn + 0.1, [-0.2, 0.95]], [kn + 0.55, [-0.85, 0.25]]]), idle: 1 - still, blink: 0, headYaw: tk(s, [[kn + 0.2, -24], [kn + 0.7, -34]]) });
  const p = P("pia", "PIANEAR", { t, pose: "near", sick: 0.1, talk: Math.max(x.talk("L08", t), 0.22 * bump(s, 0.18, 0.16) + 0.22 * bump(s, 0.38, 0.16)), expr: ex(s, [[0, { name: "thinks" }], [say, "asks", 0.2], [end, "stiff", 0.3]]), look: tk(s, [[0.1, [0.4, 0.3]], [say - 0.1, [0.1, -0.1]], [say + 0.05, [0, 0]], [end + 0.1, [0, 0]], [end + 0.35, [0.6, 0]]]), idle: lerp(1, 0.15, seg(s, end, end + 0.2)), blink: bump(s, 0.62, 0.15) });
  const u = seg(s, kn, d); return cam(lerp(1 + 0.04 * sm(s / Math.max(0.1, kn)), 1.62, u), mixV([500, 900], [985, 700], u), R.back + l.front + R.mid + l.hands + R.light + p.front + p.hands + R.front);
};

// =====================================================================================================================================
// 8 THE NIGHT
// =====================================================================================================================================
SHOT[8] = (t, x) => {
  const s = x.s, q = t - x.f0, d = x.f1 - x.f0, C = x.marks("clock8"), n = steps(t, C, 0.6);
  if (x.framing === "A") {
    const R = kit("NIGHT", t, { flick: 0 }), l = P("luca", "NIGHT", { t, pose: "asleepChair", expr: "asleep", age: 0.32 + 0.06 * n, roll: 16 + 1.4 * hz(t, 0.24), hands: { L: { at: [468, 1236 + 4 * hz(t, 0.24)], z: 1.15, wrist: true, pole: [-0.8, 1, 0.3] }, R: { at: [505, 1420], z: 0.95, pose: "rest", aim: [-0.4, 0.85, 0.3], palm: "down", view: "back", pole: [1, 0.6, 0] } } }), b = P("bride", "NIGHT", { t, pose: "sitHold", expr: "waits", idle: 0, blink: 0, look: [-0.75, 0.6], headYaw: -26, macro: true }), h = pairHands({ x: 592, y: 1218 + 4 * hz(t, 0.24), k: 100, t, age: 0.5, himE: l.at.elbowL, herE: b.at.elbowR }); h.svg += h.his + h.hers;
    return cam(lerp(1, 1.08, sm(q / d)), [580, 980], R.back + R.mid + l.front + b.front + l.hands + R.front + b.hands + h.svg + R.light);
  }
  const R = kit("BRIDENIGHT", t, { flick: 0 }), e = x.mark("look8") - x.f0, ag = x.word("L09", "again") - x.f0;
  const b = P("bride", "BRIDENIGHT", { t, idle: 0, blink: 0, expr: ex(q, [[0, "waits"], [e + 0.7, "sweet", 1.2]]), look: tk(q, [[e, [-0.8, 0.75]], [e + 0.14, [0, 0]]]), headYaw: tk(q, [[e + 0.15, -20], [e + 0.75, -3]]), pitch: tk(q, [[e + 0.15, 9], [e + 0.75, 0]]) }), sq = seg(q, ag, ag + 0.35), h = BH.holdHands({ x: 480, y: 1500, k: 185 * (1 + 0.02 * sq), t, u: 0.94 + 0.06 * sq, age: 0.5 });
  return cam(lerp(1, 1.12, sm(q / d)), [560, 860], R.back + R.mid + b.front + b.hands + R.front + h.svg + R.light);
};

// =====================================================================================================================================
// 22 HE TELLS HER. The first picture again, and what nobody saw
// =====================================================================================================================================
const along = (L) => L.filter((p) => p && Number.isFinite(p[0]) && Number.isFinite(p[1]));
SHOT[22] = (t, x) => {
  const s = x.s, q = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "A") {
    const R = CH.church("LUCA22", { t, smoke: 0.4 }), wipe = hz(q, 0.9), p = P("pia", "LUCA22", { t, pose: "sit", hands: { R: { at: [482, 1368], z: 1.0, pose: "relax", aim: [0.8, 0.12, 0.3], palm: "up", view: "palm", pole: [-0.3, 1, 0.3], opts: { scale: 1.12 } } }, expr: ex(q, [[0, "sad"], [w(x, "L24", "Pia"), "stiff", 0.4]]), sick: 1, look: tk(q, [[0.35, [0.5, 0.8]], [0.6, [0.75, -0.3]]]), idle: 0.6 }), l = P("luca", "LUCA22", { t, pose: "kneelTo", hands: { R: { at: [566 + 9 * wipe, 1362], z: 1.12, pose: "rest", aim: [-0.9, 0.12, 0.2], palm: "down", view: "back" }, L: { at: [492, 1440], z: 0.9, pose: "hold", aim: [-0.8, 0.1, 0.3], palm: "up", view: "palm" } }, age: 0.7, expr: "tender", look: tk(q, [[0.3, [-0.6, 0.85]], [0.6, [-0.75, 0.25]]]), talk: x.talk("L24", t), roll: 10 + 1.5 * hz(q, 0.5), blink: bump(q, 0.95, 0.18) });
    return cam(lerp(1, 1.09, sm(q / d)), [470, 900], R.back + R.mid + p.front + l.front + l.hands + p.hands + (p.at.handR ? `<ellipse cx="${f1(p.at.handR[0])}" cy="${f1(p.at.handR[1] - 6)}" rx="13" ry="9" fill="${E.cough ?? M.napR}" opacity="${(1 - 0.8 * seg(q, 0.5, 1.2)).toFixed(2)}"/>` : "") + R.front + R.light);
  }
  if (x.framing === "B") {
    const c = x.mark("gold22") - x.f0, u = clamp((q - c + 0.05) / (d - c + 0.05)) * 0.98 + 0.02;
    return cam(lerp(1, 1.07, sm(q / d)), [330, 860], keyF({ t, stroke: 0.4 + 0.3 * seg(q, 0, d), white: 1.4 + 1.6 * sm(q / d), luca: { look: [0.6, -0.1] }, pia: { look: [-0.35, 0.75], blink: 0, idle: 0.2 },
      over: ({ L, b }) => { const a = L.at, B = b.at; return q < c - 0.05 ? "" : BH.veinLight({ P: along([[a.crown[0] + 6, a.crown[1] + 12], a.ear, a.neckR, a.shoulderR, [a.chest[0] + 20, a.chest[1] + 40], a.handL, B.handL, [600, 1010], [690, 960], [B.shoulderR[0] - 30, B.shoulderR[1] + 40], [(B.shoulderR[0] + B.elbowR[0]) / 2, (B.shoulderR[1] + B.elbowR[1]) / 2 + 6], B.elbowR, B.wristR, B.handR]), u, k: 130, t, forks: 5, seed: 2, w: 1.5 }); } }));
  }
  const c = x.mark("cheek22") - x.f0, u = seg(q, -0.55, 0.55), fill = seg(q, c + 0.2, c + 1.7), last = seg(q, d - 1.1, d - 0.2);
  const far = PP.person("luca", { x: 78, y: 690, k: 158, yaw: 44, roll: -3, t, pose: "sitTurned", cup: false, expr: "laugh", white: 2 + last, age: 0.14 + 0.1 * last });
  return cam(lerp(1, 1.13, sm(q / d)), [450, 960], nearF({ t, stroke: 0.3 + 0.4 * seg(q, 0, d), gold: 0.12 + 0.88 * u, behind: far.svg, pia: { sick: lerp(1, 0.05, fill), tear: 0.62 * sm((q - c - 1.0) / 1.4), expr: ex(q, [[0, "sideEye"], [c + 0.9, "sad", 0.8]]), look: tk(q, [[c + 0.1, [-0.5, 0.95]], [c + 0.7, [-0.5, 0.95]], [c + 1.3, [0.6, 0.15]]]), blink: 0, idle: 0.3 }, over: glow(560, 960, 330, 0.34 * fill, E.year) }));
};

// =====================================================================================================================================
// 25 THE CLOTH, OLD PIA. 26 THE GRANDSON. 27 THE FIRST PICTURE, FIFTY YEARS LATER
// =====================================================================================================================================
SHOT[25] = (t, x) => {
  const s = x.s, q = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "A") { const c = mk(x, "spot25"), R = kit("CLOTH25", t, { napkin: false }), o = 1 - seg(s, c - 0.42, c + 0.5), hk = 235, dir = 70, cl = BP.hanky({ x: 505, y: 1010, w: 640, rot: -5 + 6 * o, bunch: o, over: 0.95 * (1 - seg(s, c - 0.3, c + 0.12)), spot: 1, sp: [-0.05, -0.07], spotR: 0.06, t });
    // her old hand lies on the gathered cloth, takes its corner and draws it open; the linen hangs over her fingers
    const cr = cl.at.corner, ho = { k: hk, ang: -118, hand: "R", view: "back", pose: "pinch", to: "relax", u: 0.7 * seg(s, c + 0.45, c + 0.9), old: 0.85, skin: handSkin("oldpia"), fdir: dir + 180 }, r0 = mid2(rigHand({ ...ho, x: 0, y: 0 })), rest = 16 * seg(s, c + 0.5, c + 1.0), h = drawHand({ ...ho, x: cr[0] - 18 - r0[0] + rest, y: cr[1] - 20 - r0[1] + rest }), wr = h.at.wrist;
    return cam(lerp(1, 1.16, sm(q / d)), [490, 970], R.back + cl.svg + h.svg + BH.sleeveArt({ who: "oldpia", from: [wr[0] + Math.cos(dir * PR.D2R) * 0.3 * hk, wr[1] + Math.sin(dir * PR.D2R) * 0.3 * hk], dir, k: hk }) + R.front + R.light + scrim(1 - seg(s, 0, 0.22), "#eef2f6")); }
  const co = x.marks("cough").map((m) => m - x.f0), c = co.length ? co[co.length - 1] : 1.6, R = kit("OLDPIA", t), hide = seg(q, 0.35, 0.95), hk = pulse(q, c, 0.22, 0.04);
  const p = P("oldPia", "OLDPIA", { t, pose: "table", u: Math.max(hide * (1 - seg(q, c - 0.34, c - 0.04)), 0.5 * seg(q, c + 0.08, c + 0.85)), expr: ex(q, [[0, "silent"], [c - 0.2, "coughs", 0.15], [c + 0.14, "startled", 0.1]]), look: tk(q, [[0.2, [0.1, 0.9]], [0.7, [-0.4, 0.2]], [c + 0.12, [0, 0.4]], [c + 0.24, [0.95, -0.15]]]), roll: 7 * hk, pitch: 7 * hk, headYaw: 14 + 18 * seg(q, c + 0.14, c + 0.3) });
  return cam(lerp(1.1, 1.18, sm(q / d)), [490, 700], R.back + R.mid + p.front + p.hands + R.front + R.light, 0, 70);
};
SHOT[26] = (t, x) => {
  const s = x.s, q = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "A") {
    const c = mk(x, "laugh26"), open = out3(s, c - 0.1, c + 0.22), R = kit("GRAND", t, { door: open }), ga = seg(s, c - 0.1, c + 0.7), ba = seg(s, c + 0.3, c + 1.35), hd = 0.8 * (1 - seg(s, 0.02, 0.28)), [sx, sy] = shake(s, c + 0.16, 8);
    // he stumbles in: head first, bent forward, one arm flung out, catches himself, comes upright laughing, and pulls her in after him by the hand
    const gb = V.GRAND.who.grandson, bb = V.GRAND.who.bride, T0 = s - c, fall = 1 - seg(T0, 0.34, 0.86), sway = Math.exp(-Math.max(0, T0 - 0.76) * 4) * Math.sin(Math.max(0, T0 - 0.76) * 11), tug = bump(T0, 0.8, 0.6), dx = 250 * (1 - out3(T0, -0.12, 0.55)) - 40 * bump(T0, 0.2, 0.8), bx = 330 * (1 - ba), hx = 590 + dx + 0.2 * bx - 34 * tug, hy = 1236 + 6 * hz(s, 1.1) + 26 * fall, kk = 104, z = kk / 235, sd = 0.84 * (1 - seg(s, c + 0.85, c + 1.45)), hop = 30 * Math.abs(Math.sin(clamp(T0 / 0.8) * Math.PI * 2)) * fall, down = seg(T0, 0.6, 1.0), gx = gb.x + dx, gy = gb.y + 150 * fall - hop - 8 * sway; void ga;
    const g = P("grandson", "GRAND", { t, pose: "arrive", x: gx, y: gy, bow: 44 * fall - 5 * sway, lean: -30 * fall + 5 * sway, expr: "laugh", talk: x.talk("L28", t), look: tk(s, [[1.0, [-0.2, 0.1]], [1.3, [0.7, 0]], [1.9, [-0.1, 0.1]]]), black: hd, roll: -4 - 17 * fall + 7 * sway + 2 * hz(s, 0.7), headYaw: tk(s, [[1.0, 10], [1.35, 34], [1.9, 14]]), hands: { L: { at: [hx - 320 * z, hy + 30 * z], z: 1.1, wrist: true, pole: [-0.8, 1, 0.3] }, R: { at: [gx + lerp(1.28, 0.66, down) * gb.k + 40 * Math.sin(Math.PI * down), gy + lerp(0.42, 2.35, down) * gb.k], z: 0.1, pose: "spread", to: "relax", u: down, aim: mixV([0.7, -0.7, 0.1], [0.05, 0.98, 0.1], down), palm: [-0.8, 0, -0.2], pole: [0.5, 1, 0], over: false } } });
    const b = P("bride", "GRAND", { t, pose: "arrive", x: bb.x + bx - 14 * tug, expr: ex(s, [[0, "waits"], [c + 1.4, "sweet", 0.5]]), glove: true, idle: 0, blink: 0, black: sd, look: tk(s, [[c + 1.1, [-0.4, 0.3]], [c + 1.3, [-0.1, 0.05]]]), hands: { R: { at: [hx + 280 * z, hy + 8 * z], z: 1.05, wrist: true, pole: [0.8, 1, 0.3] }, L: { at: [bb.x + bx - 0.45 * bb.k, bb.y + 2.4 * bb.k], z: 0.1, pose: "relax", aim: [-0.05, 0.98, 0.1], palm: [0.8, 0, -0.2], over: false } } });
    const h = pairHands({ x: hx, y: hy, k: kk, t, by: "grandson", glove: true, himE: g.at.elbowL, herE: b.at.elbowR, shade: sd }), on = true;
    return cam(lerp(1, 1.09, sm(q / d)), [600, 800], R.back + (on ? b.front : "") + g.front + R.mid + (on ? b.hands : "") + g.hands + darker(h.svg + h.his, hd) + h.hers + R.front + R.light, sx, sy);
  }
  const R = kit("GLOVE", t), h = BH.gloveHeld({ t }); return cam(lerp(1.02, 1.12, sm(q / d)), [590, 1050], R.back + h.svg + R.front + R.light);
};
SHOT[27] = (t, x) => {
  const s = x.s;
  if (x.framing === "A") return shhMove(t, x, mk(x, "shh27"), 1);
  const q = t - x.f0, d = x.f1 - x.f0, c = x.mark("stroke27") - x.f0, e = x.mark("eyes27") - x.f0;
  return cam(lerp(1, 1.07, sm(q / d)), [300, 880], keyF({ t, old: 1, stroke: seg(q, c - 0.1, c + 1.9), bride: { talk: x.talk("L29", t) }, luca: { bow: 1.6 * hz(t, 1.6), look: [0.6, -0.1] },
    pia: { look: tk(q, [[0.25, [0.75, -0.35]], [0.55, [-0.35, 0.75]], [e, [-0.35, 0.75]], [e + 0.35, [0.95, 0.1]]]), talk: 0.3 * bump(q, e + 0.7, 0.8), idle: 0.25, blink: bump(q, 1.2, 0.2) } }));
};

export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 22, 25, 26, 27];
export const CAPY = {};
export function draw(shot, t, x) { PP.resetIds?.(); return SHOT[shot](t, x); }

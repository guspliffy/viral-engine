// Manananggal: SHOTS 1-17 (composer SA, 22 Dec 2026). One function per framing, a plain STATE in, the whole frame body out; draw(shot, t, x) types the motion of SHOT-SPEC into states.
//   import * as A from "./legend-mnn-scene-a.mjs";      A.draw(shot, t, x) -> svg (x = the board's kit)      A.legsKey(st), A.nape(st) ... = the framings alone
// Layer order: yard back > cast shadows > what stands behind > the held > the holder > hands > yard front (legend-mnn-frame.mjs). Pure in (t, numbers).
import * as MN from "./legend-mnn-look.mjs";
import * as MP from "./legend-mnn-plan.mjs";
import * as YD from "./legend-mnn-yard.mjs";
import * as PR from "./legend-mnn-props.mjs";
import * as F from "./legend-mnn-frame.mjs";
import { tala, talaHead, talaBody, talaHand, wing, blanket, blinkAt } from "./folklore/cast/mnn-tala.mjs";
import { mateoHead, nanayHead } from "./folklore/cast/mnn-heads.mjs";
import { mateoBody, nanayBody } from "./folklore/cast/mnn-bodies.mjs";
import { hand, limb, path } from "./folklore/cast/mnn-hands.mjs";
import { legs, legsShadow } from "./folklore/cast/mnn-legs.mjs";
import { foot, toeAct, shinHem } from "./folklore/cast/mnn-feet.mjs";
import { petals } from "./folklore/cast/mnn-petals.mjs";
const { E } = MN, { kf, seg, pulse, jump, wave, push, blend, near, person, her, frame } = F, D = Math.PI / 180;
const RIM = (side = -1, a = .9) => ({ side, col: E.rim, a }), add = (p, d) => [p[0] + d[0], p[1] + d[1]];
const f1 = (v) => Math.round(v * 10) / 10;

// ================================================================ framings
// LEGS (1, 4a, 4c) = key-I1. her: y, hands, wings; him: head point, lean, hands; the far hand can take the skirt's edge
export function legsKey(st = {}) {
  const { t = 0, y: ty = 590, tx = 510, hunger = .75, pitch = 16, roll = 6, hl = [245, 1120], hr = [765, 1140], wl = [120, 80], wr = [950, 80], lean = 0, head = [505, 1180], ng = [590, 1762], fg = [655, 1668], expr = { name: "tender", open: .5, low: 0 }, look = [.4, 1], talk = 0, toes, hem = 0, lump = 0, lumpAt = .5, drool = .6, drop = 0, cam } = st;
  const lamp = PR.oilLamp({ x: 113, y: 1262, h: 240, t }), R = RIM();
  const L = legs({ kind: "tala", ring: [878, 905], foot: [800, 1700], k: 300, near: { x: 672, y: 1762, heel: 0, ...(toes ? { toes } : {}) }, sway: -.7 * hem, petals: { search: .35 }, t });
  const b = mateoBody("kneelFoot", { head, k: 300, t, lean, rim: R, near: { grip: ng, ...(st.near ?? {}) }, far: { grip: near(fg, L.at.hem ? [L.at.hem[0] - 95, L.at.hem[1] - 8] : [690, 1420], hem), behind: hem < .15, ...(st.far ?? {}) } });
  const h = mateoHead({ ...b.at.headAt, ...(st.hd ?? {}), expr, look, wet: true, t, light: -1, talk, blink: st.blink ?? blinkAt(t, 2), rim: R });
  const T = tala({ pose: "loom", x: tx, y: ty, k: 440, t, light: -1, lump, lumpAt, head: { yaw: 10, pitch, roll, expr: "hungry", hunger, drool, look: [-.1, .6], under: 1, blink: blinkAt(t, 7) }, arms: { L: { to: hl, ang: st.al ?? 62 }, R: { to: hr, ang: st.ar ?? 122 } }, wings: { state: "spread", L: { wrist: wl }, R: { wrist: wr } } });
  const m = T.at.head.chin ?? [tx, ty + 260], dr = drop > 0 && drop < 1 ? dropAt([m[0] + 4, m[1] - 6 + drop * drop * 190], 9) : "";
  return frame("LEGS", { t, cam, yard: { lampProp: false }, shadows: [{ x: 760, y: 1740, w: 300, len: 420, kind: "legs" }, { x: 330, y: 1740, w: 520, len: 300, kind: "kneel" }] },
    [T.back, T.front, lamp.svg, h.back, b.back, b.front, h.front, L.svg, b.hands, T.hands, dr]);
}
const dropAt = ([x, y], r) => `<path d="M${f1(x)} ${f1(y - r * 2.6)}C${f1(x + r * .5)} ${f1(y - r)} ${f1(x + r)} ${f1(y - r * .4)} ${f1(x + r)} ${f1(y + r * .2)}C${f1(x + r)} ${f1(y + r * 1.4)} ${f1(x - r)} ${f1(y + r * 1.4)} ${f1(x - r)} ${f1(y + r * .2)}C${f1(x - r)} ${f1(y - r * .4)} ${f1(x - r * .5)} ${f1(y - r)} ${f1(x)} ${f1(y - r * 2.6)}Z" fill="${E.tear}" stroke="${E.ink}" stroke-width="3"/>`;

// TFACE (2): her face over his nape; wind -1..1 = her breath in his hair (- = towards her, up)
export function nape(st = {}) {
  const { t = 0, x = 540, y = 760, k = 720, hunger = 0, yaw = 12, pitch = 12, roll = 0, expr = "tender", look = [-.2, .75], wind = 0, hy = 0, drool = 0, cam } = st;
  const T = tala({ pose: "loom", x, y, k, t, light: -1, head: { yaw, pitch, roll, expr, hunger, drool, look, under: .45, blink: st.blink ?? 0 }, arms: { L: { to: [-200, 1420] }, R: { to: [1280, 1420] } }, wings: { state: "spread", L: { wrist: [70, 60] }, R: { wrist: [1010, 60] } } });
  const h = mateoHead({ x: 470, y: 1720 + hy, k: 620, yaw: 160, pitch: 14, roll: -4, expr: "tender", t, light: -1, rim: RIM(), past: (q) => ({ x: 470 + 90 * wind, y: 1720 + hy + 230 * wind, roll: -4 }) });
  return frame("TFACE", { t, cam }, [T.back, T.front, h.back, strands(470, 1720 + hy, 620, wind, t), h.front]);
}
// loose hair on the back of his head: w -1 = drawn up to her mouth, 1 = blown down and away
function strands(x, y, k, w, t) {
  let s = ""; const N = 13;
  for (let i = 0; i < N; i++) {
    const a = (-90 + (i - (N - 1) / 2) * 11.5 + 5 * (MN.hash(i * 3.1) - .5)) * D, r = [.415 * k, .5 * k], b0 = [x + Math.cos(a) * r[0], y + Math.sin(a) * r[1] + 26], L = (.13 + .1 * MN.hash(i * 1.7)) * k * (1 + .45 * Math.max(0, -w)), to = Math.atan2(-1, (540 - b0[0]) / 420), rest = a + (i % 2 ? .75 : -.75), up = to, away = i < N / 2 ? Math.PI * .98 : .02;
    const q = Math.max(0, -w), p = Math.max(0, w), dA = (c, d) => Math.atan2(Math.sin(d - c), Math.cos(d - c)), dir = rest + dA(rest, up) * q * .9 + dA(rest, away) * p * .9 + .07 * Math.sin(t * 5 + i * 1.9) * (q + p), n = [-Math.sin(dir), Math.cos(dir)], c = (u, v) => [b0[0] + Math.cos(dir) * L * u + n[0] * v, b0[1] + Math.sin(dir) * L * u + n[1] * v], bow = (i % 2 ? 1 : -1) * .1 * L * (1 - .5 * q), h = .034 * k, P = [c(-.35, -h), c(.4, -h * .55 + bow), c(1, bow * .2), c(.42, h * .5 + bow), c(-.35, h)].map((v) => v.map(f1).join(" "));
    s += `<path d="M${P[0]}Q${P[1]} ${P[2]}Q${P[3]} ${P[4]}Z" fill="${i % 3 ? MN.M.hair : MN.M.hairS}" stroke="${E.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M${P[0]}Q${P[1]} ${P[2]}" fill="none" stroke="${MN.mix(E.rim, MN.M.hairS, .4)}" stroke-width="${f1(3 + 1.4 * (q + p))}" stroke-linecap="round" opacity="${f1(10 * (i < 9 ? .85 : .45)) / 10}"/>`;
  }
  return s;
}

// HIM (3): his face from the front; her two hands come down over his hair, her wing covers the sky
export function him(st = {}) {
  const { t = 0, x = 540, y = 880, pitch = 18, yaw = 8, roll = 0, expr = "crying", look = [.15, 1], tears = .5, sh = 0, lean = 0, twist = 0, hands = 0, wingU = 0, cam } = st;
  const b = mateoBody("bust", { head: [x, y], k: 560, view: "front", t, sh, lean, twist, light: 1, near: { grip: [470 + st.rub, 2180], pose: "holdFoot" }, far: { grip: [610 - st.rub, 2180], pose: "holdFoot" } }), h = mateoHead({ ...b.at.headAt, yaw, pitch, roll: b.at.headAt.roll + roll, expr, look, tears, wet: true, t, light: 1, blink: blinkAt(t, 5), rim: RIM(1) });
  const k = 560, Hn = (px, py, ang, side, seed) => talaHand("hang", { x: px, y: py, k, ang, side, t: t + seed, stub: foreStub([px, py], ang + side * 4, k, 760) });
  const L = Hn(330, near(-260, 215, hands), 84 + 3 * wave(t, 2.6), -1, 0), R = Hn(790, near(-420, 150, hands), 98 + 3 * wave(t, 3.1, .3), 1, 2);
  const W = wing({ root: [1250, 1250], wrist: [near(1900, 760, wingU), near(520, 120, wingU)], k: 760, side: -1, state: "spread", t, light: .35 }), W2 = wing({ root: [-170, 1250], wrist: [near(-900, 330, wingU), near(520, 90, wingU)], k: 760, side: 1, state: "spread", t: t + 1, light: .35, seed: 4 });
  return frame("HIM", { t, cam }, [W.svg, W2.svg, person(b, h), L.svg, R.svg]);
}
// a bare forearm of hers that runs from a wrist back out of the picture (for talaHand's stub)
function foreStub([x, y], ang, k, len) {
  const a = ang * D, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], W = [.066, .08, .098, .105], at = (i, s) => { const d = -len * i / 3, w = W[i] * k * s; return [x + u[0] * d + n[0] * w, y + u[1] * d + n[1] * w]; };
  const L = [3, 2, 1, 0].map((i) => at(i, 1)), R = [3, 2, 1, 0].map((i) => at(i, -1)), M = MN.M;
  return { L, R, shade: MN.taper ? `<path d="M${[...[3, 2, 1, 0].map((i) => at(i, .98)), ...[0, 1, 2, 3].map((i) => at(i, .25))].map((p) => p.map(f1).join(" ")).join("L")}Z" fill="${M.tskinS}" opacity=".85"/>` : "" };
}

// FOOT (4b, 8, 14b): her foot big on the ground
export function footBig(st = {}) {
  const { t = 0, x = 590, y = 1330, len = 640, toes, press = 0, heel = 0, ang = 0, finger = null, cam } = st;
  const o = { who: "tala", view: "top34", x, y, len, t, press, heel, ang, hem: 1.4, toes, light: -1, dirt: .5, swing: st.swing ?? 0 }, f0 = foot({ ...o, nolog: true, toes: { name: "curlRound", u: 1 }, free: true });
  let hd = null, f = foot({ ...o, free: !!finger });
  if (finger) { const g = add(f0.at.grip, finger.d ?? [0, 0]), a = f0.at.gripAng + 180 + (finger.a ?? 0); hd = hand("finger", { who: "mateo", ...wristOf("finger", g, a, 780, finger.side ?? 1), k: 780, ang: a, side: finger.side ?? 1, light: -1, stub: { len: 900, hw: (d) => (.083 + Math.min(.075, d / 780 * .07)) * 780 - 6 } }); }
  return frame("FOOT", { t, cam }, [f.shadow, st.under, hd ? hd.svg ?? hd.under + hd.over : "", f.back, f.front, st.top]);
}
function wristOf(pose, g, ang, k, side) { const h = hand(pose, { x: 0, y: 0, k, ang, side }), q = h.at.grip; return { x: g[0] - q[0], y: g[1] - q[1] }; }

// ================================================================ the shots
const S = {};
// 1: frame 0 IS the picture; then he rubs, she comes down to his neck
S[1] = (t, x) => {
  const u = t - x.t0, on = x.word("L01", "right"), d = seg(t, on, on + .5, "back"), rub = wave(u, 1.15, 0), p = kf(u, [[0, 0], [.3, 0], [2.9, 1]]);
  return legsKey({ t, cam: [1 + .05 * p, [520, 1080]], y: 590 + 46 * d, tx: 510 - 10 * d, pitch: 16 + 5 * d, roll: 6 - 5 * d, hunger: .75 + .1 * d, hl: [226 + 36 * d, 1112 + 46 * d], hr: [806 - 40 * d, 1116 + 48 * d], al: 62 - 6 * d, ar: 122 + 6 * d, wl: [120 + 60 * d, 80 + 26 * d], wr: [950 - 60 * d, 80 + 26 * d],
    ng: [590 + 15 * rub, 1762 - 5 * rub], fg: [655 - 13 * rub, 1668 + 6 * rub], lean: 1.2 * wave(u, 1.15, .1), lump: pulse(u, -.1, .15, .45), lumpAt: .4 + .3 * seg(u, 0, .4), drop: seg(t, on + .12, on + .62, "l"), drool: .6 });
};
// 2: love, then the grin from ear to ear, then the jaw
S[2] = (t, x) => {
  const u = t - x.t0, hunger = kf(u, [[.9, 0], [1.22, .36, "o"], [1.53, .37], [1.82, .6], [2.4, .64]]), wind = kf(u, [[0, 0], [.15, 0], [.75, -1], [1.25, -.8], [1.62, -.35], [1.95, 1, "o"], [2.4, .75]]), inh = kf(u, [[.1, 0], [.8, 1], [1.5, .8], [2.0, 0]]);
  return nape({ t, cam: [1.2 * push(u / 2.47, .06), [545, 840], [-4, -30]], hy: -95, expr: { name: "love", open: kf(u, [[0, .5], [.45, .6], [.95, .58]]), low: .12, ms: .8, wet: .6 }, look: [-.2, .9], y: 742 + 26 * kf(u, [[0, 0], [1, 1], [1.8, .7], [2.4, 1.1]]) - 6 * inh, hunger, pitch: 13 - 3 * inh, roll: -3 + 5 * seg(u, .1, 1), wind, drool: .5 * seg(u, 1.6, 2.2) });
};
// 3: he cries and tries to smile at the foot
S[3] = (t, x) => {
  const u = t - x.t0, r = wave(u, 1.05), sob = pulse(u, 1.05, .1, .35);
  return him({ t, cam: [1.12 * push(u / 2.23, .045), [540, 900], [0, 20]], expr: { from: "crying", to: { name: "tender", open: .6 }, u: .55 * kf(u, [[.5, 0], [1.1, 1], [1.6, .8], [2.0, .3]]) }, tears: (u / 1.7 + .15) % 1, sh: .25 + .5 * sob + .15 * r, twist: .7 * r, lean: 1.3 * r, rub: 26 * r, y: 890 + 10 * sob, roll: 1.5 * r, hands: kf(u, [[.25, 0], [1.35, 1], [1.7, .94], [2.2, 1.04]]), wingU: kf(u, [[.1, 0], [2.1, 1]]) });
};
// 4: her toes hold his finger
S[4] = (t, x) => {
  const a = x.cues.toes, c = x.t1 - .36, u = t - x.t0;
  if (t >= a && t < c) {
    const v = t - a, g = seg(v, .1, .3, "o"), sq = pulse(v, .42, .1, .2);
    return footBig({ t, cam: [1.5 * push(v / .72, .04), [330, 1350], [120, -120]], toes: { name: "curlRound", u: g * (1 - .1 * (1 - sq)) }, press: .4 * sq, finger: { d: [122 - 60 * (1 - seg(v, 0, .14, "o")) - 7 * sq, 74 - 30 * (1 - seg(v, 0, .14)) + 3 * sq] }, swing: 7 * pulse(v, .12, .08, .4) * Math.sin(v * 30) });
  }
  const you = x.word("L04", "you?"), hm = kf(t, [[you - .32, 0], [you, 1]]), back = t >= c ? jump(t, c - 1 / 30, 5) : 0, rb = (1 - hm) * wave(u, 1.2);
  return legsKey({ t, cam: t >= c ? [1.75, [500, 1200], [120 + 20 * back, -120]] : [1.6 * push(u / 2.4, .05), [585, 1330], [-10, -290]], y: 330, hl: [285, 880 + 12 * wave(t, 2.1)], hr: [770, 890 + 12 * wave(t, 2.5, .4)], al: 78, ar: 106, hunger: .6, drool: 0, talk: x.talk("L04", t), expr: t >= c ? "shock" : { from: "tender", to: "plead", u: seg(t, x.t0 + .5, x.t0 + 1.1) }, look: t >= c ? [.7, 1] : [.45, 1], blink: t >= c ? 0 : undefined,
    lean: -24 * back + 1.2 * rb, ng: t >= c ? [590 - 95 * back, 1762 - 70 * back] : [590 + 12 * rb, 1762 - 4 * rb], fg: t >= c ? [655 - 130 * back, 1668 - 60 * back] : [655 - 10 * rb, 1668 + 5 * rb], hem: t >= c ? 0 : hm, toes: t >= c ? { name: "curl", u: .8 } : undefined });
};


// a little flat dust off the ground: u 0..1
function dust(x, y, u, k = 1, seed = 1) {
  if (u <= 0 || u >= 1) return ""; let s = "";
  for (let i = 0; i < 5; i++) { const h = MN.hash(i * 2.3 + seed), a = (-150 + 120 * h) * D, r = (30 + 90 * seg(u, 0, 1, "o") * (.5 + h)) * k, w = (22 + 26 * MN.hash(i + seed)) * k * Math.sin(Math.PI * Math.min(1, u * 1.1 + .12)), X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * .5; if (w < 3) continue; s += `<path d="M${f1(X - w)} ${f1(Y)}C${f1(X - w)} ${f1(Y - w * .8)} ${f1(X - w * .2)} ${f1(Y - w * .95)} ${f1(X + w * .1)} ${f1(Y - w * .6)}C${f1(X + w * .7)} ${f1(Y - w * .8)} ${f1(X + w * 1.2)} ${f1(Y - w * .2)} ${f1(X + w)} ${f1(Y)}Z"/>`; }
  return `<g fill="${MN.M.groundL}" opacity="${f1(8 * (1 - u ** 2)) / 10}">${s}</g>`;
}
// LADDER (5): the legs left, he sits before them, she comes down the ladder and pulls him away by the shirt
export function ladder(st = {}) {
  const { t = 0, mx = 470, mu = 0, nx = 760, ny = 1600, nu = 0, hold = 0, feel = 0, dst = -1, talk = 0, look = [-.6, .7], mexpr = "shock", cam } = st, k = 205;
  const L = legs({ kind: "tala", ring: [170, 1035], foot: [185, 1590], k: 210, face: 1, state: feel > 0 ? "feel" : "stand", u: feel, t, petals: { search: .8 } });
  const m = mateoBody("drag", { x: mx, y: 1640, k, flip: true, u: mu, t, light: 1, lean: st.mlean ?? 0, rim: RIM(1) }), mh = mateoHead({ ...m.at.headAt, expr: mexpr, look, wet: true, t, light: 1, rim: RIM(1), roll: m.at.headAt.roll + (st.mroll ?? 0) });
  const n = nanayBody("ladder", { x: nx, y: ny, k, flip: true, u: nu, t, light: 1, sway: st.sway ?? 0, rim: RIM(1), near: { pose: "grip", grip: m.at.grab, mix: hold, bend: -1, top: true }, far: { pose: "grip", grip: st.fh, top: false }, ...(st.nst ?? {}) }), nh = nanayHead({ ...n.at.headAt, ...(st.nh ?? {}), expr: "shout", talk, look: [-.8, .7], t, light: 1, rim: RIM(1), blink: blinkAt(t, 9) });
  return frame("LADDER", { t, cam, shadows: [{ x: 185, y: 1600, w: 200, len: 260, kind: "legs" }, { x: mx, y: 1650, w: 420, len: 200, kind: "kneel" }, ...(ny > 1450 ? [{ x: nx, y: ny, w: 200, len: 320, kind: "person" }] : [])] },
    [L.svg, nh.back, n.back, n.front, nh.front, mh.back, m.back, m.front, mh.front, m.hands, n.hands, dust(mx - 400, 1668, dst, 1.7, 1), dust(mx - 300, 1690, dst - .15, 1.5, 5), dust(mx - 430, 1682, dst - .3, 1.4, 9)]);
}
// 5: mother pulls, foot searches
S[5] = (t, x) => {
  const u = t - x.t0, p = kf(u, [[.72, 0], [.86, .06], [1.2, .5], [1.38, .54], [1.75, 1, "o"]]), step = seg(u, 0, .32) * .45 + seg(u, .36, .7) * .55, hop = Math.sin(Math.PI * seg(u, 0, .32, "l")) + Math.sin(Math.PI * seg(u, .36, .7, "l"));
  return ladder({ t, cam: [push(u / 3.23, .05), [560, 1150]], mx: 520 + 235 * p, mu: .15 + .75 * p, mlean: 6 * jump(u, .78, 5) * (1 - p), mroll: -8 * pulse(u, .8, .08, .4), nx: near(880, 860, step) + 135 * p, ny: 1290 + 320 * step, fh: near([768, 700], [near(880, 860, step) + 135 * p - 300, 830 + 60 * wave(t, .9) * seg(u, 2, 2.3)], seg(u, .3, .8)), nu: kf(u, [[.45, .05], [.8, .75], [1.75, .95], [2.2, .7]]), sway: .5 * hop - .8 * (p > 0 && p < 1 ? 1 : 0), hold: seg(u, .42, .76), talk: x.talk("L05", t), feel: kf(u, [[1.2, 0], [1.7, .8], [2.05, .35], [2.35, 1], [2.7, .5], [3.1, .9]]), dst: seg(u, .85, 1.95, "l"),
    mexpr: blend("shock", "afraid", seg(u, 1.0, 1.4)), look: u > 1.9 ? [-.8, .9] : [-.6, .6] });
};

// BACKUP (6, 7): mother and son hold each other; she folds down out of the leaves over both heads
export function backup(st = {}) {
  const { t = 0, ty = -900, tx = 540, hunger = .3, lump = 0, lumpAt = .5, m = {}, n = {}, shake, cam, hands = [[190, 960], [880, 960]] } = st, ky = 390;
  const mb = mateoBody("bust", { head: [345, 1175], k: 360, t, light: 1, twist: .4, ...(m.b ?? {}), near: { hide: false }, far: { pose: "grip", grip: [640, 1640], mix: 1 } }), mh = mateoHead({ ...mb.at.headAt, yaw: 38, pitch: 10, expr: "afraid", look: [.7, .9], wet: true, t, light: 1, rim: RIM(1), blink: blinkAt(t, 3), ...(m.h ?? {}) });
  const nb = nanayBody("bust", { head: [735, 1215], k: 350, view: "front", t, light: 1, ...(n.b ?? {}), near: { pose: "grip", grip: [440, 1600], top: true }, far: {} }), nh = nanayHead({ ...nb.at.headAt, yaw: 28, pitch: 10, expr: "urgent", look: [.6, .9], t, light: 1, rim: RIM(1), blink: blinkAt(t, 8), ...(n.h ?? {}) });
  const T = ty > -760 ? tala({ pose: "fold", x: tx, y: ty, k: ky, t, light: 1, lump, lumpAt, head: { yaw: -8, pitch: 24, roll: st.troll ?? 0, expr: "hungry", hunger, drool: st.drool ?? 0, look: [-.2, .9], under: 1, hair: { len: .6 }, blink: blinkAt(t, 4) }, arms: { L: { to: [hands[0][0], ty + hands[0][1] - 520] }, R: { to: [hands[1][0], ty + hands[1][1] - 520] } }, wings: { state: "hang", len: .8 } }) : null;
  return frame("BACKUP", { t, cam, yard: { shake } }, [st.behind, T && [T.back, T.front], mh.back, mb.back, mb.front, mh.front, mb.hands, nh.back, nb.back, nb.front, nh.front, nb.hands, T && T.hands, st.top]);
}
// 6, insert (.9 s on "throat"): the grin at the top edge, the long neck, something small moves up and down under the skin
function throatBit(t, v) {
  const at = kf(v, [[0, .97], [.42, .36], [.5, .34], [.9, .9]]), g = seg(v, .1, .45);
  const T = tala({ pose: "float", x: 540, y: 262 - 26 * g, k: 1120, t, lump: Math.min(1, v * 9), lumpAt: at, head: { yaw: 0, pitch: -14 - 5 * g, expr: "hungry", hunger: .36, under: 1, look: [0, 1], hair: { front: .0, mass: .7 } }, arms: { L: { none: true }, R: { none: true } }, wings: false });
  return frame("TLEAF", { t, front: false, cam: [push(v / .9, .05), [540, 900]] }, [T.back, T.front]);
}
// 6: neither looks up
S[6] = (t, x) => {
  const u = t - x.t0, W = (w) => x.word("L06", w), d = kf(u, [[.45, 0], [1.55, 1.04], [1.95, 1]]), th = W("throat."), hs = W("husband"), sw = pulse(t, hs + .55, .1, .25), lk = kf(t, [[hs - .1, 0], [hs + .15, 1], [hs + 1.1, 1], [hs + 1.35, 0]]);
  if (t >= th - .1 && t < th + .82) return throatBit(t, t - th + .1);
  return backup({ t, cam: [1.05 * push(u / 3.8, .04), [540, 900]], ty: near(-420, 560, d) + 10 * wave(t, 3.4), tx: 540 + 8 * wave(t, 4.1), troll: 5 * wave(t, 3.7), hunger: near(.3, .72, seg(u, 1.5, 2.3)), drool: seg(u, 2.2, 3) * .6, lump: pulse(t, th - .12, .15, .9) > 0 ? Math.min(1, 3 * pulse(t, th - .12, .15, .9)) : 0, lumpAt: kf(t, [[th - .1, .85], [th + .35, .2], [th + .9, .9]]), shake: [{ x: 540, y: 120, a: pulse(u, .35, .1, 1.2), r: 620 }],
    hands: [[150 - 30 * (1 - d), 1010], [920 + 30 * (1 - d), 1010]],
    n: { h: { talk: x.talk("L06", t), yaw: near(28, -34, lk), look: near([.6, .9], [-.9, -.1], lk), roll: -3 * lk, expr: "urgent" }, b: { sh: .3 + .3 * wave(t, 1.4) } }, m: { h: { pitch: 10 + 6 * sw, expr: blend("shock", "afraid", seg(u, .5, 1)) }, b: { sh: .3 + .5 * sw } } });
};
// 7: where is the rest of her? a wing slips up out of the light, a leaf sails down between them
S[7] = (t, x) => {
  const u = t - x.t0, L = (k0, a, b, c) => kf(u, [[0, k0], [.12, k0], [.3, a, "o"], [.72, a], [.92, b, "o"], [1.4, b], [1.66, c, "o"]]), hm = x.cues.hem - x.t0, up = kf(u, [[0, 0], [.95, 1]]), lf = seg(u, .25, 1.95, "l"), end = seg(u, 1.66, 1.85);
  const w = up < 1 ? [wing({ root: [170, near(330, -700, up)], wrist: [150, near(80, -900, up)], k: 330, side: -1, hang: .55, spread: .45, t, light: .6 }).svg, wing({ root: [840, near(300, -640, up)], wrist: [890, near(60, -840, up)], k: 330, side: 1, hang: .55, spread: .45, t: t + 1, light: .6 }).svg] : "";
  const lx = 545 + 70 * Math.sin(lf * 8.5), ly = near(300, 1500, lf), leaf = lf > 0 && lf < 1 ? leafAt(lx, ly, 74, 30 * Math.cos(lf * 8.5) + 20) : "";
  return backup({ t, cam: [1.0 * push(u / 1.93, .03), [540, 960]], ty: -900, behind: w, top: leaf, shake: [{ x: 540, y: 200, a: 1 - .7 * seg(u, .2, 1.9), r: 700 }],
    n: { h: { talk: x.talk("L07", t), yaw: L(-20, -52, 46, 30), look: [L(-.6, -1, 1, .4), .1], pitch: 0, expr: "search" }, b: { twist: L(0, -.6, .6, .3), sh: .4 } }, m: { h: { yaw: L(30, -48, 52, 40), look: [L(0, -1, 1, .2), near(.2, -1, end)], pitch: near(2, -8, end), blink: pulse(u, .42, .06, .08), expr: blend("afraid", "shock", end) }, b: { twist: L(0, -.6, .6, .3), sh: .4 } } });
};
function leafAt(x, y, r, a) { const M = MN.M; return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})" stroke="${E.ink}" stroke-width="6" stroke-linejoin="round"><path d="M${-r} 0Q${-r * .3} ${-r * .55} ${r} ${-r * .05}Q${r * .1} ${r * .5} ${-r} 0Z" fill="${M.leafL}"/><path d="M${-r} 0Q0 ${r * .06} ${r} ${-r * .05}Q${r * .1} ${r * .5} ${-r} 0Z" fill="${M.leaf}" stroke-width="3"/></g>`; }

// 8: the lamp comes down to the scar like a small moon; then the other foot hides it
S[8] = (t, x) => {
  const u = t - x.t0, W = (w) => x.word("L08", w), d = kf(u, [[0, 0], [.72, 1, "back"]]), sway = 5 * Math.exp(-2.2 * Math.max(0, u - .5)) * Math.sin(u * 7), th = W("that"), fg = kf(t, [[th - .35, 0], [th + .12, 1, "o"], [th + .3, 1], [th + .55, 0]]), hide = kf(u, [[2.75, 0], [3.25, 1]]);
  const lp = [near(1210, 880, d), near(560, 900, d)], lamp = PR.oilLamp({ x: lp[0], y: lp[1], h: 520, t }), H = lamp.at.handle, hd = hand("grip", { who: "nanay", ...wristOf("grip", H, 152, 560, -1), k: 560, ang: 152, side: -1, light: -1, stub: { len: 700, hw: (q) => (.085 + Math.min(.07, q / 560 * .06)) * 560 - 6 } });
  const f0 = foot({ who: "tala", view: "top34", x: 470, y: 1370, len: 640, nolog: true }), sc = f0.at.scar, gl = Math.max(pulse(u, .52, .16, .4), .55 * pulse(u, 1.85, .14, .35)), pool = `<path d="M${f1(lp[0] - 620)} 1390C${f1(lp[0] - 640)} 1230 ${f1(lp[0] - 380)} 1120 ${f1(lp[0] - 90)} 1130C${f1(lp[0] + 210)} 1140 ${f1(lp[0] + 420)} 1240 ${f1(lp[0] + 400)} 1390C${f1(lp[0] + 380)} 1540 ${f1(lp[0] + 60)} 1590 ${f1(lp[0] - 180)} 1570C${f1(lp[0] - 420)} 1550 ${f1(lp[0] - 600)} 1520 ${f1(lp[0] - 620)} 1390Z" fill="${MN.M.groundL}" opacity="${f1(5 * d) / 10}"/>`;
  const F2 = hide > 0 ? foot({ who: "tala", foot: "R", view: "top34", x: near(1500, 560, hide), y: near(1330, 1392, hide) - 150 * Math.sin(Math.PI * hide), len: 630, t, hem: 1.4, heel: 16 * (1 - hide), light: -1, free: true, dirt: .5 }).svg : "";
  const g2 = [sc[0] + near(300, 86, fg), sc[1] + near(560, 96, fg)], fh = fg > .01 ? hand("finger", { who: "nanay", ...wristOf("finger", g2, 232, 560, 1), k: 560, ang: 232, side: 1, light: -1, stub: { len: 800, hw: (q) => (.085 + Math.min(.07, q / 560 * .06)) * 560 - 6 } }) : null;
  const glint = gl > .02 ? `<g transform="translate(${f1(sc[0])} ${f1(sc[1])}) rotate(${f1(12 + 10 * u)}) scale(${f1(gl * 10) / 10})" fill="${E.flameCore}"><path d="M0 -118Q9 -16 74 0Q9 13 0 104Q-10 13 -82 0Q-10 -16 0 -118Z"/></g>` : "";
  return footBig({ t, x: 470, y: 1370, len: 640, cam: [push(u / 3.63, .06), [470, 1250]], under: pool, toes: { name: "feel", u: .35 + .5 * fg, t: t * .7 }, swing: 3 * wave(t, 1.8), top: [glint, F2, `<g transform="rotate(${f1(sway)} ${f1(H[0])} ${f1(H[1])})">${lamp.svg}</g>`, hd.svg ?? hd.under + hd.over, fh ? fh.svg ?? fh.under + fh.over : ""] });
};

// NFACE (9): only the face moves
export function nface(st = {}) {
  const { t = 0, cam } = st, b = nanayBody("bust", { head: [540, 830], k: 640, flip: true, t, sh: st.sh ?? 0, light: 1, near: {}, far: {} }), h = nanayHead({ ...b.at.headAt, yaw: st.yaw ?? -12, pitch: st.pitch ?? 6, roll: st.roll ?? 0, expr: st.expr ?? "puzzled", look: st.look ?? [0, .6], tears: st.tears ?? 0, wet: st.wet ?? false, talk: st.talk ?? 0, blink: st.blink ?? 0, t, light: 1, rim: RIM(1) });
  return frame("NFACE", { t, cam }, person(b, h));
}
S[9] = (t, x) => {
  const u = t - x.t0, si = x.word("L09", "sister's"), k = kf(t, [[x.t0 + .1, 0], [si - .1, .35], [si + .45, 1]]);
  return nface({ t, expr: blend("puzzled", "broken", k), tears: kf(t, [[si - .1, 0], [si + .35, .2], [x.t1, .62]]), wet: t > si, look: [kf(u, [[0, .1], [.5, -.1], [1.2, 0]]), .75 - .1 * k], pitch: 8 - 3 * k, sh: .5 * k, blink: blinkAt(t, 12) * (t < si ? 1 : 0), talk: x.talk("L09", t), roll: -1.5 * k });
};

// FEET2 (10): the same foot, young and old
S[10] = (t, x) => {
  const u = t - x.t0, fy = x.word("L10", "40"), a = pulse(t, fy, .16, .5) , b = pulse(t, fy + .34, .16, .5), d = kf(u, [[.15, 0], [.72, 1]]), sit = seg(u, .72, .95), T = (c) => toeAct("rest", 0, t).map((v, i) => v - (i === 1 ? 1.05 * c : i === 0 || i === 2 ? .12 * c : 0));
  const o = { view: "top34", len: 510, light: -1, dirt: .5, hem: 1.4, t, free: false };
  const A = foot({ ...o, who: "tala", x: 330, y: 1250, toes: T(a), swing: 3 * wave(t, 1.7) }), B = foot({ ...o, who: "nanay", x: near(1290, 775, d), y: 1300, lift: 60 * Math.sin(Math.PI * d), heel: 16 * (1 - sit) * d, press: .4 * sit, toes: T(b), t: t + 1 });
  return frame("FEET2", { t, cam: [1.04 * push(u / 3.73, .06), [565, 1150], [44, 110]] }, [A.svg, B.svg]);
};


// his or her two hands round the bowl: x, y = the middle of the rim
const bowlIn = (x, y, w, tilt, fill, t) => PR.saltBowl({ x, y, w, tilt, fill, t });
// SALT (11a): the sack stands on the ladder's step right of her, her hand is in it, the bowl goes into his hands. The yard is 15 % nearer than the plan (the step under the sack)
export function salt(st = {}) {
  const { t = 0, bowl = [480, 1150], fill = .1, tilt = 0, inSack = false, cam, m = {}, n = {} } = st, Y = YD.yard("SALT", { t, sack: false }), Q = `<g transform="scale(1.15) translate(0 -160)">`, bw = bowlIn(bowl[0], bowl[1], 240, tilt, fill, t);
  const sack = PR.saltSack({ x: 880, y: 1240, w: 420, level: .95, dent: .5 });
  const mb = mateoBody("bust", { head: [225, 770], k: 350, t, light: 1, ...(m.b ?? {}), split: true, near: { pose: "palmUp", to2: "cup", u: st.mTake ?? 0, grip: near([318, 1300], [bowl[0] - 112, bowl[1] + 30], st.mTake ?? 0), holds: "bowl" }, far: { pose: "palmUp", to2: "cup", u: st.mTake ?? 0, grip: near([452, 1268], [bowl[0] - 26, bowl[1] + 80], st.mTake ?? 0), holds: "bowl" } }), mh = mateoHead({ ...mb.at.headAt, yaw: 40, expr: "torn", wet: true, t, light: 1, rim: RIM(1), blink: blinkAt(t, 21), ...(m.h ?? {}) });
  const C = { head: [640, 600], k: 350, flip: true, t, light: 1, ...(n.b ?? {}) }, nb = nanayBody("bust", { ...C, near: { hide: true }, far: { pose: "cup", grip: st.nFar, top: true, holds: "bowl" } }), na = nanayBody("bust", { ...C, far: { hide: true }, near: { pose: st.nPose ?? "scoop", grip: st.nGrip, top: true, bend: st.nBend ?? -1 } }), nh = nanayHead({ ...nb.at.headAt, yaw: -40, expr: "stern", t, light: 1, rim: RIM(1), blink: blinkAt(t, 16), ...(n.h ?? {}) });
  const s = [Q, Y.back, "</g>", sack.back, inSack ? na.hands : "", sack.front, nh.back, nb.back, nb.front, nh.front, mh.back, mb.back, mb.front, mh.front, mb.handsUnder, bw.svg, nb.hands, mb.hands, inSack ? "" : na.hands, st.top ?? "", Q, Y.front, "</g>"].join("");
  return `<g transform="${MP.cam(...cam)}">${s}</g>`;
}
// TLEAF (11b): her face between the leaves
export function tleaf(st = {}) {
  const { t = 0, cam } = st, T = tala({ pose: "loom", x: 540, y: st.y ?? 800, k: 600, t, light: -1, head: { yaw: st.yaw ?? -6, pitch: 12, roll: st.roll ?? 0, expr: st.expr ?? "happy", hunger: st.hunger ?? 0, look: st.look ?? [0, .4], blink: st.blink ?? 0, under: .5 }, arms: { L: { to: [-260, 1500] }, R: { to: [1340, 1500] } }, wings: false });
  return frame("TLEAF", { t, cam, yard: { shake: st.shake } }, [T.back, T.front]);
}
S[11] = (t, x) => {
  const u = t - x.t0, cut = x.cues.thirdCrow - .1;
  if (t >= cut) { const v = t - cut, k = kf(v, [[.35, 0], [1.05, 1]]); return tleaf({ t, cam: [1.03 * push(v / 1.8, .06), [540, 820]], expr: blend("happy", "listening", k), look: [kf(v, [[.2, 0], [.75, -.75]]), kf(v, [[0, .3], [.75, .95]])], yaw: -6 - 6 * k, roll: 3 - 4 * k, shake: [{ x: 200, y: 700, a: pulse(v, 0, .1, .9), r: 500 }], blink: pulse(v, .22, .07, .09) }); }
  const g = kf(u, [[.42, 0], [1.02, 1]]), cl = kf(u, [[1.05, 0], [1.35, 1]]), B = near([520, 1120], [455, 1175], g), inS = u < .27, out = kf(u, [[.08, 0], [.27, .45], [.46, 1]]);
  const gr = u < .52 ? (out < .45 ? near([868, 1000], [880, 850], out / .45) : near([880, 850], [B[0] + 40, B[1] - 60], (out - .45) / .55)) : near([B[0] + 40, B[1] - 60], [B[0] + 116, B[1] + 34], kf(u, [[.58, 0], [.85, 1]]));
  return salt({ t, cam: [push(u / 3.2, .05), [500, 900]], bowl: B, fill: kf(u, [[.42, .12], [.56, .95]]), inSack: inS, nPose: u < .66 ? "scoop" : "cup", nGrip: gr, nBend: 1, nFar: near([B[0] + 6, B[1] + 92], [B[0] - 14, B[1] + 124], cl), mTake: kf(u, [[.42, 0], [1.02, 1]]), top: u > .4 && u < .85 ? PR.grains({ from: [B[0] + 50, B[1] - 30], ground: 1560, u: (u - .4) / .45, n: 5, spread: 120, r: 8, seed: 4 }).svg : "",
    m: { h: { look: [kf(u, [[0, .9], [.5, .6], [1.5, .3], [1.7, .8], [2.3, .8], [2.55, .5]]), kf(u, [[0, .6], [1.5, .9], [1.7, -.2], [2.3, -.2], [2.55, 1]])], pitch: kf(u, [[0, 8], [1.5, 12], [1.75, 2], [2.3, 2], [2.6, 15]]), expr: "torn" } }, n: { b: { lean: 3 * g }, h: { talk: x.talk("L11", t), yaw: kf(u, [[.05, 12], [.4, -40]]), look: [kf(u, [[0, .7], [.3, -.8]]), kf(u, [[0, 1], [.5, .9], [.85, .15]])], pitch: kf(u, [[0, 16], [.5, 10], [.9, 2]]) } } });
};

// SLEEVE (12, 12b) and TURNED (15): she turns away in front, he behind her
S[12] = (t, x) => {
  const u = t - x.t0, fp = kf(u, [[.62, 0], [1.12, 1, "o"]]), fz = seg(u, 1.1, 1.22), tr = fz * Math.sin(t * 38) * 1.6;
  const L = legs({ kind: "tala", ring: [975, 1228], foot: [965, 1862], k: 250, t, petals: { search: .5 } });
  const B0 = [945, 1345 + 3 * wave(t, 2.2) + tr], bw = bowlIn(B0[0], B0[1], 220, 0, .95, t);
  const m = mateoBody("standBack", { head: [730, 770], k: 350, t, light: 1, breath: 1 - fz, sh: .2 + .8 * fz, rim: RIM(1), split: true, far: { pose: "cup", grip: [B0[0] + 30, B0[1] + 68], holds: "bowl" }, near: {} }), mh = mateoHead({ ...m.at.headAt, yaw: 92 - 8 * fz, pitch: 12 - 6 * fz, expr: blend("torn", "afraid", fz), look: [near(.6, -.9, fz), near(1, -.2, fz)], wet: true, t, light: 1, rim: RIM(1), talk: 0, blink: u < 1 ? blinkAt(t, 22) : 0 });
  const sl = m.at.sleeve, pull = 5 * wave(t, 1.3), GP = [612 + pull, 1395], n = nanayBody("turned", { head: [262, 910], k: 420, flip: true, t, light: 1, rim: RIM(1), near: { pose: "grip", grip: GP, bend: -1 } }), nh = nanayHead({ ...n.at.headAt, yaw: -52, pitch: 10, roll: -6 + 2 * wave(t, 2.8), expr: "shut", tears: seg(u, .9, 2.3) * .7, wet: true, talk: x.talk("L12", t), t, light: 1, rim: RIM(1) });
  const np = m.at.nape ?? [600, 900], cb = kf(u, [[1.22, 0], [2.6, 1]]), H = combHand([near(near(380, 566, fp), 548, cb), near(near(-120, 468, fp), 596, cb)], near(near(58, 74, fp), 88, cb), 440, t, near(.55, 0, fp) + .22 * Math.sin(cb * Math.PI));
  const hairUp = fz > 0 ? napeHair(np, fz, t) : "";
  return frame("SLEEVE", { t, cam: near([1.03, [640, 860], [26, 0]], [1.13, [640, 940], [34, 0]], kf(u, [[.3, 0], [2.4, 1]])), shadows: [{ x: 965, y: 1850, w: 230, len: 260, kind: "legs" }] }, [L.svg, mh.back, m.back, m.handsUnder, bw.svg, m.front, mh.front, m.hands, hairUp, tug(GP, 1 + .3 * wave(t, 1.3)), nh.back, n.back, n.front, nh.front, n.hands, H]);
};
// the cloth she holds him by: folds that run to her fist
function tug([x, y], a) { let s = ""; for (const [d, l, b] of [[-62, 150, 12], [-34, 210, 16], [-6, 190, 14], [24, 140, 12]]) { const c = Math.cos(d * D), q = Math.sin(d * D), n = [-q, c]; s += `M${f1(x + c * 24)} ${f1(y + q * 24)}Q${f1(x + c * l * .5 + n[0] * b * a)} ${f1(y + q * l * .5 + n[1] * b * a)} ${f1(x + c * l)} ${f1(y + q * l)}Q${f1(x + c * l * .5 - n[0] * 4)} ${f1(y + q * l * .5 - n[1] * 4)} ${f1(x + c * 24)} ${f1(y + q * 24)}Z`; } return `<path d="${s}" fill="${MN.mix(MN.M.shirtS, E.ink, .35)}"/>`; }
// her open hand from above on the back of his head: four long fingers and the thumb spread, the claws stand clear of his hair against the night. p = the wrist, cu 0..1 = the fingers draw together a little
function combHand(p, ang, k, t, cu) { return talaHand("flat", { x: p[0], y: p[1], k, ang, side: 1, t, to: "open", u: cu, stub: foreStub(p, ang - 12, k, 900) }).svg; }
// one long finger from above: the fingertip pose with a bare forearm; its first claw lands on p
function nailHand(p, ang, k, t, u) { const q = talaHand("fingertip", { x: 0, y: 0, k, ang, side: -1, t }), i = q.at.tips[1], w = [p[0] - i[0], p[1] - i[1]]; return talaHand("fingertip", { x: w[0], y: w[1], k, ang, side: -1, t, stub: foreStub(w, ang + 6, k, 900) }).svg; }
function napeHair([x, y], u, t) { let s = ""; for (let i = 0; i < 9; i++) { const X = x - 62 + i * 15, L = (22 + 12 * MN.hash(i)) * u; s += `M${f1(X)} ${f1(y - 34 + 3 * (i % 3))}l${f1(-L * .75)} ${f1(-L * .3 - 2 * Math.sin(t * 30 + i))}`; } return `<path d="${s}" fill="none" stroke="${MN.M.hair}" stroke-width="6" stroke-linecap="round"/>`; }

// lamplight on the ground, cut by hand
const warmPool = (x, y, r, a) => `<path d="M${x - r} ${y}C${x - r} ${y - r * .3} ${x - r * .5} ${y - r * .42} ${x + r * .1} ${y - r * .38}C${x + r * .7} ${y - r * .36} ${x + r * 1.1} ${y - r * .18} ${x + r * 1.06} ${y + r * .04}C${x + r} ${y + r * .3} ${x + r * .4} ${y + r * .36} ${x - r * .1} ${y + r * .33}C${x - r * .6} ${y + r * .32} ${x - r * .98} ${y + r * .24} ${x - r} ${y}Z" fill="${MN.M.groundL}" opacity="${a}"/>`;
// FOOTMOVE (13): the cold foot finds his and climbs on it
S[13] = (t, x) => {
  const u = t - x.t0, c = F.climbU(t, x.t0 - .12, x.cues.landed13, x.t1 + .02);
  return F.footmove({ t, u: c, still: "mateo", mover: "tala", light: -1, cam: [F.CLOSE13[0] * push(u / 2.67, .03), ...F.CLOSE13.slice(1)], climb: { stillHem: 3, moverHem: 3 }, back: warmPool(700, 1650, 560, .55) });
};

YD.SET.RIMCLEAR = { ...YD.SET.RIM, jar: null, pile: [] }; MP.VIEWS.RIMCLEAR = MP.VIEWS.RIM;   // 14: nothing stands behind the salt
// RIM (14a, 14c): the ring from slightly above, his hands with the bowl over it
export function rimShot(st = {}) {
  const { t = 0, bowl = [430, 660], tilt = 0, fill = .95, open = 0, clench = 0, shake = 0, cam, w = 380 } = st, z = w / 380, R0 = [545, 1190], j = shake * Math.sin(t * 41) * 3;
  const pt = petals({ x: R0[0], y: R0[1], w: 640, view: "above", open, clench, t, search: .35 * (1 - clench) }), sk = skirtBig(R0, 640, t);
  const B0 = [bowl[0] + j, bowl[1] + shake * 2 * Math.sin(t * 33)], bw = bowlIn(B0[0], B0[1], w, tilt, fill, t), a = tilt * D, on = (x, y) => { const dx = x * z, dy = y * z; return [B0[0] + dx * Math.cos(a) - dy * Math.sin(a), B0[1] + dx * Math.sin(a) + dy * Math.cos(a)]; }, k = 560 * z;
  const hh = (p, ang, side, len) => hand("cup", { who: "mateo", ...wristOf("cup", p, ang, k, side), k, ang, side, light: -1, stub: { len, hw: (d) => (.083 + Math.min(.075, d / k * .07)) * k - 6 } });
  const hl = hh(on(-150, 62), (28 + tilt * .22), 1, 900), hr = hh(on(-20, 150), (12 + tilt * .22), 1, 1000);
  return frame("RIMCLEAR", { t, cam }, [sk, pt.back, st.into, pt.front, st.behind, hl.under, hr.under, bw.svg, hl.over, hr.over, st.top]);
}
// the wrap skirt under the ring, seen big from a little above
function skirtBig([x, y], w, t) {
  const M = MN.M, h = 900, s = 7 * wave(t, 4.2), P = [[x - w * .5, y - 40], [x - w * .56, y + 180], [x - w * .6 + s, y + h], [x + w * .6 + s, y + h], [x + w * .57, y + 200], [x + w * .5, y - 40]].map((p) => p.map(f1).join(" ")), id = MN.uid("sk");
  const band = (yy, hh) => `<path d="M${f1(x - w)} ${f1(yy)}Q${f1(x)} ${f1(yy + 90)} ${f1(x + w)} ${f1(yy - 20)}V${f1(yy + hh)}Q${f1(x)} ${f1(yy + hh + 90)} ${f1(x - w)} ${f1(yy + hh)}Z" fill="${M.wrapB}"/>`;
  let dia = ""; for (let i = 0; i < 9; i++) { const X = x - w * .62 + i * w * .155, q = (X - x) / w, Y = y + 505 + 66 * (1 - q * q * 3) + s * .3; dia += `M${f1(X)} ${f1(Y - 46)}l36 46l-36 46l-36 -46Z`; }
  const fold = (a, b, c) => `<path d="M${f1(x + a)} ${f1(y - 20)}C${f1(x + a + 20)} ${f1(y + 200)} ${f1(x + b)} ${f1(y + 320)} ${f1(x + c)} ${f1(y + 760)}C${f1(x + b + 34)} ${f1(y + 420)} ${f1(x + a + 44)} ${f1(y + 240)} ${f1(x + a)} ${f1(y - 20)}Z" fill="${E.ink}" opacity=".75"/>`;
  return `<clipPath id="${id}"><path d="M${P[0]}C${P[1]} ${P[1]} ${P[2]}L${P[3]}C${P[4]} ${P[4]} ${P[5]}Z"/></clipPath><g clip-path="url(#${id})"><rect x="${x - w}" y="${y - 60}" width="${2 * w}" height="${h + 100}" fill="${M.wrap}"/>${band(y + 400, 12)}${band(y + 668, 12)}<path d="${dia}" fill="${M.wrapB}"/><path d="M${f1(x + w * .22)} ${y - 60}C${f1(x + w * .2)} ${y + 300} ${f1(x + w * .3)} ${y + 600} ${f1(x + w * .26)} ${y + h}H${f1(x + w)}V${y - 60}Z" fill="${M.wrapS}" opacity=".75"/><path d="M${f1(x - w * .7)} ${y - 60}H${f1(x + w)}V${y + 40}Q${f1(x)} ${y + 150} ${f1(x - w * .7)} ${y + 50}Z" fill="${M.wrapS}" opacity=".8"/>${fold(-190, -170, -230)}${fold(70, 60, 20)}${fold(210, 190, 200)}</g><path d="M${P[0]}C${P[1]} ${P[1]} ${P[2]}L${P[3]}C${P[4]} ${P[4]} ${P[5]}Z" fill="none" stroke="${E.ink}" stroke-width="11" stroke-linejoin="round"/>`;
}
// 14: it tips, three grains fall, the toes flinch; he can't: all the salt flies into the grass
S[14] = (t, x) => {
  const u = t - x.t0, a = 1.12, b = a + .42, pr = x.cues.pour - x.t0, P0 = Math.min(Math.max(b + .55, 2.05), 2.3);
  if (u >= a && u < b) { const v = u - a; return footBig({ t, x: 560, cam: [1.12, [560, 1300], [0, 60]], toes: { name: "flinch", u: .08 + .5 * seg(v, .02, .42, "l") }, heel: 0, swing: 12 * pulse(v, .03, .05, .4) * Math.sin(v * 45), top: PR.grains({ from: [700, 900], ground: 1395, u: .45 + v, n: 3, spread: 230, r: 11, seed: 3 }).svg }); }
  const tip = kf(u, [[0, 6], [.6, 27], [a, 29], [b, 27], [b + .35, 27], [P0, 4]]), sw = kf(u, [[P0 - .12, 0], [P0, -.12], [P0 + .3, 1, "o"], [P0 + .62, .9]]), press = kf(u, [[P0 + .62, 0], [P0 + .95, 1]]), fl = seg(u, P0 + .1, P0 + .95, "l"), tl = tip + 72 * seg(u, P0 + .02, P0 + .24) * (1 - seg(u, P0 + .5, P0 + .85));
  const wide = u >= b, bx = wide ? near(near([505, 655], [575, 590], sw), [400, 730], press) : [395, 640], gr = seg(u, .42, 1.02, "l");   // from b on nearer, the bowl big at the left, the ring low, dark ground free at the right
  const g3 = gr > 0 && u < a ? threeGrains(u - .42, [590, 730], 1130) : "", th = u - P0 - .1;
  return rimShot({ t, cam: !wide ? [1.0 * push(u / 1.1, .04), [540, 1000]] : [1.3 + .03 * seg(u, b, 3.3), [545, 1190], [-176, 370]], w: wide ? 500 : 380, bowl: bx, tilt: tl, fill: u < P0 + .05 ? .95 : Math.max(0, .95 * (1 - seg(u, P0 + .05, P0 + .3))), open: wide ? 0 : kf(u, [[.55, 0], [.84, .85], [.98, .7], [1.1, .1]]), clench: wide ? .5 * (1 - seg(u, b, b + .8)) : pulse(u, 1.0, .1, .5) * .8, shake: u > b && u < P0 ? 1.5 : u < a ? .5 * seg(u, .3, .9) : .2,
    into: "", behind: wide ? hops(th - .5, t) : "", top: [g3, fl > 0 && fl < 1 ? saltArc([662, 560], fl) : ""] });
};
// three big grains, one after the other, from the lip into the ring
function threeGrains(v, [x, y], y1) { let s = ""; for (let i = 0; i < 3; i++) { const q = (v - i * .13) / .3; if (q <= 0 || q >= 1) continue; const X = x + 12 * i - 8 + 20 * q, Y = y + (y1 - y) * q * q, r = 17, a = 200 * q + 40 * i; s += `<path transform="translate(${f1(X)} ${f1(Y)}) rotate(${f1(a)})" d="M${-r} ${-r * .8}L${r * .8} ${-r}L${r} ${r * .8}L${-r * .7} ${r}Z" fill="${MN.M.salt}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round"/>`; } return s; }
// the grass at the right edge that takes the salt
function tuft(x, y, k, hit, t) { let s = ""; for (let i = 0; i < 11; i++) { const q = (i - 5) / 5, L = (150 + 90 * MN.hash(i * 2.7)) * k, b = q * 130 * k + 16 * Math.sin(t * 1.4 + i) + 44 * hit * Math.sin(t * 34 + i), X = x + q * 105 * k, w = 13 * k; s += `<path d="M${f1(X - w)} ${y}Q${f1(X + b * .3 - w)} ${f1(y - L * .6)} ${f1(X + b)} ${f1(y - L)}Q${f1(X + b * .5 + w)} ${f1(y - L * .5)} ${f1(X + w)} ${y}Z" fill="${i % 3 ? MN.M.grass : MN.M.grassD}"/>`; } return `<g stroke="${E.ink}" stroke-width="6" stroke-linejoin="round">${s}</g>`; }
// all of the salt in one white arc out to the right, down into the grass
function saltArc([x, y], u) {
  const at = (q) => [x + 340 * q, y - 1330 * q + 1840 * q * q], hd = Math.min(1, u * 1.7), tl = Math.max(0, u * 1.75 - .95), N = 12, up = [], dn = []; if (tl >= hd) return "";
  for (let i = 0; i <= N; i++) { const q = near(tl, hd, i / N), [X, Y] = at(q), w = (54 + 66 * q) * Math.sin(Math.PI * (.04 + .92 * i / N)) ** .7 * (1 + .1 * Math.sin(i * 2.1)); up.push([X, Y - w]); dn.push([X, Y + w * .8]); }
  let g = ""; for (let i = 0; i < 110; i++) { const q = near(tl, Math.min(1.02, hd * 1.06), MN.hash(i * 1.9)), [X, Y] = at(q), r = 7 + 11 * MN.hash(i * 4.4), o = (MN.hash(i * 7.7) - .5) * (150 + 330 * q) * (1 - q ** 5); g += `M${f1(X)} ${f1(Y + o - r)}l${f1(r)} ${f1(r)}l${f1(-r)} ${f1(r)}l${f1(-r)} ${f1(-r)}Z`; }
  const d = path([...up, ...dn.reverse()]); return `<path d="${d}" fill="${MN.M.salt}" stroke="${MN.M.saltS}" stroke-width="7" stroke-linejoin="round"/><path d="${g}" fill="${MN.M.salt}" stroke="${E.ink}" stroke-width="2" stroke-linejoin="round"/>`;
}

// the salt on the ground right of the ring: a heap that spreads, single grains that hop twice and lie. v = seconds since the first grain lands
function hops(v, t) {
  if (v <= 0) return ""; const sp = seg(v, 0, .45, "o"), P = Array.from({ length: 16 }, (_, i) => { const q = i / 16 * 2 * Math.PI, r = 1 + .16 * Math.sin(i * 2.7); return [1003 + Math.cos(q) * 92 * sp * r, 1082 + Math.sin(q) * 21 * sp * r]; }); let g = "";
  for (let i = 0; i < 22; i++) {
    const a = v - .4 * MN.hash(i * 2.9); if (a <= 0) continue; const d = (MN.hash(i * 6.1) - .45) * 2, h1 = 70 + 70 * MN.hash(i * 3.7), T1 = .24, T2 = .15, up = a < T1 ? 4 * h1 * (a / T1) * (1 - a / T1) : a < T1 + T2 ? h1 * 1.2 * ((a - T1) / T2) * (1 - (a - T1) / T2) : 0, go = Math.min(1, a / (T1 + T2)), X = 1000 + d * 34 + d * 96 * go, Y = 1080 + 46 * (MN.hash(i * 8.3) - .4) * go - up, r = 8 + 7 * MN.hash(i * 4.4);
    g += `<path transform="translate(${f1(X)} ${f1(Y)}) rotate(${f1(400 * go * d + i * 30)})" d="M${f1(-r)} ${f1(-r * .7)}L${f1(r * .7)} ${f1(-r)}L${f1(r)} ${f1(r * .7)}L${f1(-r * .7)} ${f1(r)}Z"/>`;
  }
  return `<path d="${path(P)}" fill="${MN.M.salt}" stroke="${MN.M.saltS}" stroke-width="6"/><g fill="${MN.M.salt}" stroke="${E.ink}" stroke-width="3" stroke-linejoin="round">${g}</g>`;
}

// TURNED (15)
S[15] = (t, x) => {
  const u = t - x.t0, hide = kf(u, [[.12, 0], [.62, 1]]), done = x.LINE.L14.voEnd - .28, op = seg(t, done, done + .16), ly = kf(t, [[x.LINE.L14.at - .1, 0], [x.LINE.L14.at + .1, 1]]);
  const g = near([1010, 1340], [915, 1500], hide), bw = bowlIn(g[0] - 60, g[1] - 60, 210, -24 * hide, 0, t);
  const m = mateoBody("bust", { head: [790, 740], k: 350, flip: true, view: "front", t, light: 1, rim: RIM(1), sh: .3, twist: .5 * hide, near: { hide: true }, far: {} }), arm = limb({ who: "mateo", from: [m.at.shoulderR[0] - 10, m.at.shoulderR[1] + 6], pose: "cup", grip: g, k: 350, side: -1, bend: -1, light: 1, owner: "mateo.near", holds: "bowl", cover: "body" }), mh = mateoHead({ ...m.at.headAt, yaw: -26, pitch: 6 - 3 * ly, expr: blend("torn", "lie", seg(u, .2, .8)), look: [-.9, .35], wet: true, talk: x.talk("L14", t), t, light: 1, rim: RIM(1), blink: pulse(t, x.LINE.L14.voEnd - .1, .06, .1) });
  const n = nanayBody("turned", { head: [340, 890], k: 500, flip: true, t, light: 1, rim: RIM(1), sh: .2 }), nh = nanayHead({ ...n.at.headAt, yaw: -38, pitch: 8 - 6 * op, roll: -5 + 3 * op, expr: blend("shut", { name: "knows", open: 1 }, op), look: [near(0, .75, op), .3], wet: true, tears: 0, talk: x.talk("L13", t), t, light: 1, rim: RIM(1) });
  return frame("TURNED", { t, cam: [push(u / 1.73, .04), [380, 900]] }, [mh.back, arm.arm, arm.under, bw.svg, arm.over, m.back, m.front, mh.front, m.hands, nh.back, n.back, n.front, nh.front, n.hands]);
};

// SHADOW (16a) and her hand in the salt (16b)
S[16] = (t, x) => {
  const u = t - x.t0, a = 1.25;
  if (u < a) return frame("SHADOW", { t, cam: [1.14 * push(u / a, .06), [470, 1300], [40, -60]] }, [warmPool(470, 1130, 640, .75), legsShadow({ x: 455, y: 1420, k: 430, t: t * 1.5, wiggle: 1, lean: .1, long: .98, a: .92 })]);
  const v = u - a, d = kf(v, [[0, 0], [.32, 1, "o"], [.62, 1], [1.05, .1]]), cl = seg(v, .3, .55), k = 640, X = 540, Y = 1590, sack = PR.saltSack({ x: X, y: Y, w: 900, level: .95, dent: .25 + .5 * d }), M0 = sack.at.mouth, g = [M0[0] + 10, near(M0[1] - 330, M0[1] + 40, d)], ang = 98 - 10 * cl;
  const h = hand("scoop", { who: "nanay", ...wristOf("scoop", g, ang, k, 1), k, ang, side: 1, to: "fist", u: cl, light: 1, stub: { len: 1200, hw: (q) => (.085 + Math.min(.075, q / k * .06)) * k - 6 } }), run = v > .58 ? saltRuns([g[0], g[1] - 34], M0[1] + 34, v - .58, t) : "", run2 = "";
  return frame("SALT", { t, cam: [2.0, [760, 1150], [-220, 258]], yard: { sack: false } }, []) + `<g transform="${MP.cam(1.02 * push(v / 1.28, .05), [540, 1050])}">${sack.back}${h.svg ?? h.under + h.over}${run}${run2}${sack.front}</g>`;
};

// salt that runs out between the fingers of a fist: three thin threads and loose grains
function saltRuns([x, y0], y1, v, t) {
  let s = "", g = ""; const M = MN.M;
  [[-58, 8, 0], [-8, 12, .05], [44, 9, .11]].forEach(([dx, w, d], i) => { const h = Math.min(1, Math.max(0, (v - d) / .16)), yb = near(y0, y1 + 14 * i, h * h), X = (q) => x + dx * (1 - .25 * q) + 4 * Math.sin(q * 5 + t * 9 + i * 2), N = 6, L = [], R2 = []; if (h <= 0) return; for (let j = 0; j <= N; j++) { const q = j / N, Y = near(y0, yb, q), ww = w * (.55 + .75 * q) * (1 + .2 * Math.sin(j * 2.3 + t * 14 + i)); L.push(`${f1(X(q) - ww)} ${f1(Y)}`); R2.unshift(`${f1(X(q) + ww)} ${f1(Y)}`); } s += `M${L.join("L")}L${R2.join("L")}Z`;
    for (let j = 0; j < 9; j++) { const q = ((MN.hash(j + i * 11) + t * 2.6) % 1) * h, r = 3.5 + 4 * MN.hash(j * 3 + i); g += `M${f1(X(q) + (MN.hash(j * 5.1 + i) - .5) * (50 + 70 * q))} ${f1(near(y0, yb, q) - r)}l${f1(r)} ${f1(r)}l${f1(-r)} ${f1(r)}l${f1(-r)} ${f1(-r)}Z`; } });
  return `<path d="${s}" fill="${M.salt}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round"/><path d="${g}" fill="${M.salt}" stroke="${E.ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
}

// BLANKET (17): she sinks down in front of him, face to face; the wings close
S[17] = (t, x) => {
  const u = t - x.t0, W = (w) => x.word("L15", w), sk = kf(u, [[.3, 0], [1.12, 1.03], [1.35, 1]]), turn = kf(u, [[0, 0], [.32, 1]]), st = W("stayed."), cl = kf(t, [[st - .34, 0], [x.t1 - .05, 1]]), hr = kf(t, [[W("You") + .05, 0], [W("me,") + .1, 1], [W("and") - .1, 1], [W("and") + .4, 1]]), fh = kf(t, [[W("and") + .15, 0], [st + .45, 1]]), str = kf(t, [[W("me,"), 0], [W("me,") + .45, 1]]);
  const mx = 322 + 52 * fh, my = 850, tx = 728 - 44 * fh, ty = near(-380, 800, sk) + 6 * wave(t, 3.2) * (1 - fh);
  const m = mateoBody("side", { head: [mx, my], k: 390, t, light: 1, rim: RIM(1), lean: 3 * fh, near: { hide: false } }), mh = mateoHead({ ...m.at.headAt, yaw: near(20, 78, turn), pitch: 4 * fh, roll: 9 * fh, expr: blend({ from: "shock", to: "stunned", u: seg(u, .8, 1.5) }, "love", fh), look: [.9, near(-.8, 0, sk)], wet: true, t, light: 1, rim: RIM(1), blink: u > 1.2 ? blinkAt(t, 31) : 0 });
  const wo = kf(t, [[W("and") - .1, 0], [W("you"), 1]]), touch = near([mx + 62, my - 178], [mx - 62, my - 172], str), hangN = [tx - 70, ty + 900], hangF = [tx - 40, ty + 1090], via = [mx + 190, my - 330], T = tala({ pose: "side", x: tx, y: ty, k: 400, t, light: 1, head: { yaw: -70, pitch: 4 * fh, roll: -9 * fh, expr: blend("tender", "love", fh), hunger: 0, look: [-.9, .1], talk: x.talk("L15", t), hair: { len: .7 }, blink: u > 1.4 ? blinkAt(t, 33) : 0 }, arms: { near: { to: near(hangN, [mx + 14, my + 505 - 60 * fh], seg(u, .95, 1.6)), pose: "flat", size: .9 }, far: { to: hr < .5 ? near(hangF, via, hr * 2) : near(via, touch, hr * 2 - 1), pose: "wipe", size: .86, bend: 1 } }, wings: wo >= 1 ? false : { near: { wrist: [1010 + 620 * wo, ty - 520 - 160 * wo] }, far: { wrist: [880 + 640 * wo, ty - 560 - 160 * wo] } } });
  const bl = cl > 0 ? blanket(cl, { t, cx: 540, light: .4 }) : { back: "", front: "" };
  return frame("BLANKET", { t, cam: [push(u / 3.8, .07), [530, 830]], front: cl < .5 }, [bl.back, mh.back, m.back, m.front, T.back, T.front, mh.front, m.hands, T.hands, bl.front]);
};

export const SHOTS = Object.keys(S).map(Number);
export const draw = (shot, t, x) => S[shot](t, x);

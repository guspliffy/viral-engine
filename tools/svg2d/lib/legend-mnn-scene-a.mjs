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
import { hand, limb } from "./folklore/cast/mnn-hands.mjs";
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
  const T = tala({ pose: "loom", x, y, k, t, light: -1, head: { yaw, pitch, roll, expr, hunger, drool, look, under: .8, blink: st.blink ?? 0 }, arms: { L: { to: [-200, 1420] }, R: { to: [1280, 1420] } }, wings: { state: "spread", L: { wrist: [70, 60] }, R: { wrist: [1010, 60] } } });
  const h = mateoHead({ x: 470, y: 1720 + hy, k: 620, yaw: 160, pitch: 14, roll: -4, expr: "tender", t, light: -1, rim: RIM(), past: (q) => ({ x: 470 + 90 * wind, y: 1720 + hy + 230 * wind, roll: -4 }) });
  return frame("TFACE", { t, cam }, [T.back, T.front, h.back, strands(470, 1720 + hy, 620, wind, t), h.front]);
}
// loose hair on the back of his head: w -1 = drawn up to her mouth, 1 = blown down and away
function strands(x, y, k, w, t) {
  let s = ""; const N = 13;
  for (let i = 0; i < N; i++) {
    const a = (-90 + (i - (N - 1) / 2) * 11.5 + 5 * (MN.hash(i * 3.1) - .5)) * D, r = [.415 * k, .5 * k], b0 = [x + Math.cos(a) * r[0], y + Math.sin(a) * r[1] + 26], L = (.13 + .1 * MN.hash(i * 1.7)) * k * (1 + .45 * Math.max(0, -w)), to = Math.atan2(-1, (540 - b0[0]) / 420), rest = a + (i % 2 ? .75 : -.75), up = to, away = i < N / 2 ? Math.PI * .98 : .02;
    const q = Math.max(0, -w), p = Math.max(0, w), dA = (c, d) => Math.atan2(Math.sin(d - c), Math.cos(d - c)), dir = rest + dA(rest, up) * q * .9 + dA(rest, away) * p * .9 + .07 * Math.sin(t * 5 + i * 1.9) * (q + p), n = [-Math.sin(dir), Math.cos(dir)], c = (u, v) => [b0[0] + Math.cos(dir) * L * u + n[0] * v, b0[1] + Math.sin(dir) * L * u + n[1] * v], bow = (i % 2 ? 1 : -1) * .1 * L * (1 - .5 * q), h = .034 * k, P = [c(-.35, -h), c(.4, -h * .55 + bow), c(1, bow * .2), c(.42, h * .5 + bow), c(-.35, h)].map((v) => v.map(f1).join(" "));
    s += `<path d="M${P[0]}Q${P[1]} ${P[2]}Q${P[3]} ${P[4]}Z" fill="${i % 3 ? MN.M.hair : MN.M.hairS}" stroke="${E.ink}" stroke-width="6" stroke-linejoin="round"/>`;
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
  return nape({ t, cam: [1.02 * push(u / 2.47, .06), [540, 800]], y: 742 + 26 * kf(u, [[0, 0], [1, 1], [1.8, .7], [2.4, 1.1]]) - 6 * inh, hunger, pitch: 13 - 3 * inh, roll: -3 + 5 * seg(u, .1, 1), wind, blink: u < .14 ? .35 : 0, drool: .5 * seg(u, 1.6, 2.2) });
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
  return `<g fill="${MN.M.groundL}" stroke="${MN.M.groundD}" stroke-width="${f1(3.5 * k)}" stroke-linejoin="round" opacity="${f1(10 * (1 - u ** 3)) / 10}">${s}</g>`;
}
// LADDER (5): the legs left, he sits before them, she comes down the ladder and pulls him away by the shirt
export function ladder(st = {}) {
  const { t = 0, mx = 470, mu = 0, nx = 760, ny = 1600, nu = 0, hold = 0, feel = 0, dst = -1, talk = 0, look = [-.6, .7], mexpr = "shock", cam } = st, k = 205;
  const L = legs({ kind: "tala", ring: [170, 1035], foot: [185, 1590], k: 210, face: 1, state: feel > 0 ? "feel" : "stand", u: feel, t, petals: { search: .8 } });
  const m = mateoBody("drag", { x: mx, y: 1640, k, flip: true, u: mu, t, light: 1, lean: st.mlean ?? 0, rim: RIM(1) }), mh = mateoHead({ ...m.at.headAt, expr: mexpr, look, wet: true, t, light: 1, rim: RIM(1), roll: m.at.headAt.roll + (st.mroll ?? 0) });
  const n = nanayBody("ladder", { x: nx, y: ny, k, flip: true, u: nu, t, light: 1, sway: st.sway ?? 0, rim: RIM(1), near: { pose: "grip", grip: m.at.grab, mix: hold, bend: -1, top: true }, far: { pose: "grip", grip: st.fh, top: false }, ...(st.nst ?? {}) }), nh = nanayHead({ ...n.at.headAt, ...(st.nh ?? {}), expr: "shout", talk, look: [-.8, .7], t, light: 1, rim: RIM(1), blink: blinkAt(t, 9) });
  return frame("LADDER", { t, cam, shadows: [{ x: 185, y: 1600, w: 200, len: 260, kind: "legs" }, { x: mx, y: 1650, w: 420, len: 200, kind: "kneel" }, ...(ny > 1450 ? [{ x: nx, y: ny, w: 200, len: 320, kind: "person" }] : [])] },
    [L.svg, nh.back, n.back, n.front, nh.front, mh.back, m.back, m.front, mh.front, m.hands, n.hands, dust(mx - 210, 1650, dst, 2, 1), dust(mx - 40, 1665, dst - .15, 1.6, 5), dust(mx - 330, 1655, dst - .3, 1.5, 9)]);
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
  const at = kf(v, [[0, .95], [.36, .12], [.46, .1], [.86, .8]]), g = seg(v, .1, .45);
  const T = tala({ pose: "float", x: 540, y: 330 - 26 * g, k: 1120, t, lump: Math.min(1, v * 9), lumpAt: at, head: { yaw: 0, pitch: -14 - 5 * g, expr: "hungry", hunger: .36, under: 1, look: [0, 1], hair: { front: .0, mass: .7 } }, arms: { L: { none: true }, R: { none: true } }, wings: false });
  return frame("TLEAF", { t, cam: [push(v / .9, .05), [540, 900]] }, [T.back, T.front]);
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
  const f0 = foot({ who: "tala", view: "top34", x: 470, y: 1370, len: 640, nolog: true }), sc = f0.at.scar, gl = kf(u, [[.55, 0], [.75, 1], [1.15, .35], [1.5, .8], [2.6, .5]]) * (1 - hide), pool = `<path d="M${f1(lp[0] - 620)} 1390C${f1(lp[0] - 640)} 1230 ${f1(lp[0] - 380)} 1120 ${f1(lp[0] - 90)} 1130C${f1(lp[0] + 210)} 1140 ${f1(lp[0] + 420)} 1240 ${f1(lp[0] + 400)} 1390C${f1(lp[0] + 380)} 1540 ${f1(lp[0] + 60)} 1590 ${f1(lp[0] - 180)} 1570C${f1(lp[0] - 420)} 1550 ${f1(lp[0] - 600)} 1520 ${f1(lp[0] - 620)} 1390Z" fill="${MN.M.groundL}" opacity="${f1(5 * d) / 10}"/>`;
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
  const A = foot({ ...o, who: "tala", x: 330, y: 1250, toes: T(a), swing: 3 * wave(t, 1.7) }), B = foot({ ...o, who: "nanay", x: near(1290, 800, d), y: 1300, lift: 60 * Math.sin(Math.PI * d), heel: 16 * (1 - sit) * d, press: .4 * sit, toes: T(b), t: t + 1 });
  return frame("FEET2", { t, cam: [1.12 * push(u / 3.73, .07), [565, 1150], [0, 120]] }, [A.svg, B.svg]);
};

export const SHOTS = Object.keys(S).map(Number);
export const draw = (shot, t, x) => S[shot](t, x);

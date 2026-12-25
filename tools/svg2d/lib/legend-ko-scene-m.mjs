// The coin game: SHOTS 40-43 (v10, Mama at the door: the wax, "please go home", the way home, "It's gone."). Creative director (Opus 5.6), 25 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body. Every time hangs on x.cue, words and voEnd; no board time is typed.
//   40 WAXRAM: two waves of hot wax (wax40) over the coin and both fingers.   41 YUI: she begs, the skull listens (tilt41).   42 TOPWIDE, near: the coin goes home by itself (home42), the skull's shadow goes off the paper.
//   43 MIO = frame 0's camera (push1 of legend-ko-scene-a.mjs) without the thing: dark(u) lies where the skull hung in shot 1 and lifts with her look (turn43). One black hair sinks through the light behind her: it was here, it is not far.
//   Cameras (yuiF, topF, film ..) come from legend-ko-scene-c.mjs `kit`.
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as PP from "./legend-ko-people.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import * as KK from "./folklore/cast/kokkuri.mjs";
import { strokeIn } from "./folklore/cast/ko-finger.mjs";
import { candleTop } from "./legend-ko-props.mjs";
import { kit } from "./legend-ko-scene-c.mjs";
import { push1 } from "./legend-ko-scene-a.mjs";
const { M, E, INK, mix, clamp, lerp } = KL, S = KP.SPOT, { yuiF, topF, skullShadow, film, glow, veil, quake, tk, seg, snap, rush, bump, hit, w, ve, cue, on, cam, G, WAYS, CAN, RAMP } = kit, r1 = (v) => Math.round(v * 10) / 10;
const SHOT = {};

// 40: hot wax runs over the coin and both fingertips, twice; the fingers jerk, press harder, stay
SHOT[40] = (t, x) => {
  const V = "WAXRAM", s = x.s, a = cue(x, "wax40", 0), b = cue(x, "wax40", 1), end = x.d, uv = KC.RAM, C = KP.coin(V, uv), li = [-0.75, -0.55];
  const T1 = rush(s, a - 0.16, a + 0.3, 0.8), T2 = rush(s, b - 0.1, b + 0.3, 0.8), burn = (c, d) => Math.exp(-Math.max(0, s - c - d) * 5) * clamp((s - c - d) / 0.05), pm = burn(a, 0.24) + burn(b, 0.16), py = burn(a, 0.34) + burn(b, 0.24), hurt = seg(s, a + 0.2, a + 0.5);
  const jig = (k, h) => [(1.2 + 3.2 * h) * Math.sin(t * 61 + k) * 0.6 + (1 + 2 * h) * Math.sin(t * 97 + 2 * k) * 0.4, (1 + 2.4 * h) * Math.sin(t * 73 + 3 * k)], pt = (p, q) => KC.coinPt(V, uv, [p, q]), m0 = pt(0.2, -0.06), y0 = pt(-0.2, 0.42), jm = jig(1, 0.5 * hurt + pm), jy = jig(4, 0.5 * hurt + py);
  const X = KH.armTo({ who: "mio", tip: [m0[0] + jm[0], m0[1] + jm[1]], ang: 117 + 5 * pm + 0.4 * jm[0], k: 640 - 26 * pm, ky: 600, from: [1010 + 40 * pm, -420 - 40 * pm], light: li, bend: 0.75 * pm + 0.25 * hurt, press: 1, hot: 1, thumb: 0.5 + 0.4 * pm, back: 0.05, h1: 0.27, shadow: [22 + 8 * pm, 26 + 16 * pm, 0.36], log: { hand: { holds: "coin" } } });
  const Y = KH.armTo({ who: "yui", tip: [y0[0] + jy[0], y0[1] + jy[1]], ang: -76 - 4 * py + 0.3 * jy[0], k: 540 - 22 * py, ky: 530, from: [250, 2450], light: li, bend: 0.5 * py + 0.2 * hurt, press: 1, hot: 1, thumb: 0.5 + 0.4 * py, back: 0.05, shadow: [22, 26, 0.36], log: { hand: { holds: "coin" } } });
  const cnd = G(candleTop({ x: 0, y: 0, r: 430, left: 0.8, lean: 1, ang: -38, t }).svg, `translate(${C.x - 775} ${C.y - 40}) scale(1 .72)`), run = G(film(1, T1, T2, t), `translate(${C.x} ${C.y})`), j1 = quake(s, a, 5, 0.3), j2 = quake(s, b, 6, 0.3), R = KR.room("WAX", { t, candle: x.candle }), wx = clamp(T1 + 0.4 * T2);
  // fat drops that leap off the coin when a wave meets the fingers
  let fly = ""; for (const [c, k0] of [[a + 0.26, 0], [b + 0.2, 8]]) for (let i = 0; i < 5; i++) { const q = (s - c) / 0.34; if (q <= 0 || q >= 1) continue; const h = KL.hash(i + k0), A = (-160 + 150 * h) * Math.PI / 180, v = 170 + 240 * KL.hash(i * 3 + k0), o = i % 2 ? m0 : y0, P = (u) => [o[0] + Math.cos(A) * v * u, o[1] + Math.sin(A) * v * 0.8 * u + 260 * u * u], z = (7 + 11 * KL.hash(i * 5 + k0 + 2)) * (1 - 0.4 * q), c0 = P(q), c1 = P(q + 0.05), an = Math.atan2(c1[1] - c0[1], c1[0] - c0[0]) * 180 / Math.PI, at = `cx="${r1(c0[0])}" cy="${r1(c0[1])}" transform="rotate(${r1(an)} ${r1(c0[0])} ${r1(c0[1])})"`; if (q < 0.12) continue; fly += `<ellipse ${at} rx="${r1(z * 1.2)}" ry="${r1(z * 0.92)}" fill="${mix(M.wax, M.waxL, 0.6)}" stroke="${INK}" stroke-width="4"/><circle cx="${r1(c0[0] - z * 0.3)}" cy="${r1(c0[1] - z * 0.3)}" r="${r1(z * 0.26)}" fill="${E.glint}"/>`; }
  return cam(R.back + R.table + KC.paper(V, { t, claw: 1, scratch: [WAYS.yes, WAYS.ram] }).svg + cnd + glow(C.x + 60, C.y, 820, 720, E.pool, 0.3) + KC.coin(V, uv, { ang: 70, t }).svg + run + Y.sh + X.sh + X.svg + KH.tipWax((c, d) => X.at.T(c, d), 600, wx, 0, t, 1) + Y.svg + KH.tipWax((c, d) => Y.at.T(c, d), 560, wx, 0, t, 4) + fly + R.front + R.light + glow(C.x - 300, C.y - 60, 520, 460, E.flameL, 0.22 + 0.2 * hit(s, a, 0.5) + 0.2 * hit(s, b, 0.5)) + KC.steam(C.x - 40, C.y - 90, 420, 300 + 280 * T1, t, 1, 2) + KC.steam(C.x - 250, C.y - 40, 260, 360, t, T1, 6),
    1.02 + 0.1 * seg(s, 0, end) + 0.02 * (pm + py), [570, 1000], [j1[0] + j2[0], j1[1] + j2[1] - 58]);
};

// 41: "Kokkuri-san, please go home." She begs with her head bowed; beside her the skull stops breathing and listens
const BEG = { name: "beg", open: 0.86, low: 0.2, bi: 0.086, bo: -0.03, kn: 0.7, mo: 0.034, te: 0.45, ms: -0.66, mw: 0.86, tear: 1, tr: 0.7, lq: 0.9, iris: 1, bl: 0.9, band: 0.4 };
SHOT[41] = (t, x) => {
  const s = x.s, tl = cue(x, "tilt41"), k0 = w(x, "L31", 0), pl = w(x, "L31", 1), go = w(x, "L31", 2), hm = w(x, "L31", 3), e = ve(x, "L31"), end = x.d, T = seg(s, tl, tl + 0.42), sob = (c) => bump(s, c, c + 0.2), near = seg(s, 0, tl), still = seg(s, tl - 0.25, tl + 0.05);
  return yuiF({ t, coin: x.coin, candle: x.candle, wax: x.wax, cool: x.cool, claw: 1, scratch: [WAYS.yes, WAYS.ram], lift: 0.55, lc: M.paneL, warm: 0.24,
    yui: { x: 470, y: 900, yaw: -6, headYaw: tk(s, [[0, -14], [k0 + 0.4, -10], [pl, -8], [hm, -4], [e + 0.2, 6], [end, 9]]), roll: tk(s, [[0, -3], [tl, -7], [end, -9]]) + 2 * sob(k0 - 0.12), pitch: tk(s, [[0, 4], [k0, 2], [pl - 0.1, 3], [pl + 0.3, 13], [hm, 11], [e + 0.14, 4], [end, 2]]) - 4 * sob(k0 - 0.14), expr: { from: "clench", to: BEG, u: seg(s, 0, 0.22) }, look: tk(s, [[0, [-0.1, 0.85]], [e, [0, 0.8]], [e + 0.14, [0.95, 0.0]], [end, [0.95, -0.05]]]), lookAbs: true, blink: tk(s, [[0, 1], [0.1, 1], [0.22, 0.1], [pl, 0.1], [pl + 0.12, 1], [hm, 1], [hm + 0.2, 0]]), talk: 0.75 * x.talk("L31", t), tear: 1, sweat: 0.5, tremble: 0.6,
      hands: { R: { at: [600 + 3 * Math.sin(s * 9), 1262 - 10 * sob(k0 - 0.14) + 14 * seg(s, pl - 0.1, pl + 0.3)], pose: "fist", aim: [-1, -0.35], el: [842, 1345] } } },
    mio: null, finger: [[0.02, 0.5], -112, [800, 1980]],
    kk: { dx: -128 + 50 * (1 - near) + 22 * T, dy: 60 - 30 * (1 - near) + 52 * T, z: 1.14, tilt: -21 * T, look: tk(s, [[0, [-0.5, 0.7]], [tl, [-0.5, 0.7]], [tl + 0.3, [-0.95, 0.05]]]), jaw: lerp(0.24 + 0.05 * Math.sin(s * 5), 0.08, still), earR: tk(s, [[tl - 0.2, -0.5], [tl, 1]]), earL: tk(s, [[tl - 0.05, -0.6], [tl + 0.2, 1]]) },
    z: 1.16 + 0.08 * sm01(s / end), p: [560, 900], d: [0, 20] });
};
const sm01 = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// 42: the coin goes home by itself, softly; the shadow of the skull is drawn off the paper before it. Then only light
SHOT[42] = (t, x) => {
  const s = x.s, a = cue(x, "home42", 0), b = cue(x, "home42", 1), end = x.d, u = clamp((s - a) / (b - a)), g = sm01(u), v = "TOPWIDE", c = KP.coin(v, x.coin), fl = Math.sin(t * 17) * 0.6 + Math.sin(t * 29) * 0.4, off = rush(s, a + 0.06, b - 0.12, 1.35), look = seg(s, 0, a), warm = seg(s, b - 0.3, b + 0.25), rest = seg(s, b - 0.05, b + 0.3);
  const C = mixV([500, 935], [676, 890], sm01((s - a * 0.6) / (b - a * 0.6))), z = lerp(1.7, 1.52, sm01(s / b)) + 0.04 * seg(s, b, end);
  // the wax lets go softly: three threads from the dish's lip, thinner and thinner, they sink and part
  let th = ""; [[-26, 0.24, 1], [2, 0.36, -1], [24, 0.18, 1]].forEach(([n, q, sg]) => { const k = u / q, A = [RAMP.x - RAMP.rx * 0.98, RAMP.y + n], B = [c.x - c.rx * 0.8, c.y + n * 0.95], v = sm01((k - 1) * 2.4), two = (K, h) => strokeIn(K, h + 6, { col: INK, a: 0.25, b: 0.25, op: 0.6 }) + strokeIn(K, h, { col: M.waxL, a: 0.25, b: 0.25 }); if (u <= 0) return; th += k < 1 ? two([A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + sg * 9 * Math.sin(k * 3)], B], lerp(13, 3, k)) : two([A, [A[0] + lerp(46, 14, v), A[1] + 6 * v]], 6); });
  const drops = [[0.0, 0.565, 0.024], [0.035, 0.63, 0.014], ...[[0.17, 0.535, 0.012, 0.3], [0.29, 0.475, 0.009, 0.52]].map(([p, q, r, w0]) => [p, q, r * seg(u, w0, w0 + 0.12)]).filter((d) => d[2] > 0.001)];
  const ax = 38 * Math.PI / 180, sx = RAMP.x + 78 + 26 * look + 760 * off * Math.cos(ax), sy = RAMP.y + 52 + 14 * look + 760 * off * Math.sin(ax);
  return topF({ t, coin: x.coin, lag: x.lag, candle: x.candle, room: { lean: 0.42 * (1 - warm), leanAng: -28 }, pull: 0.5 * (1 - seg(s, 0, b * 0.8)), heads: 0, ang: 70 + 30 * g, wax: x.wax, fwax: 0.95, cool: x.cool, claw: 1, scratch: [WAYS.yes, WAYS.ram], drops, mid: th, lamp: glow(lerp(420, 640, g), 930, 820, 760, E.pool, 0.2 + 0.16 * warm),
    mio: { tremble: 2.2 * (1 - rest) }, yui: { tremble: 2.2 * (1 - rest) }, hand: skullShadow(sx, sy, 36 + 4 * look + 0.5 * fl, 0.6 + 0.006 * fl, { earA: 1 - 1.8 * seg(s, a, a + 0.3), earB: 0.8 - 1.7 * seg(s, a + 0.06, a + 0.4), burn: 0.45 * (1 - off) }),
    over: glow(CAN[0] + 40, CAN[1], 620, 620, E.flameL, 0.12 + 0.12 * warm) + glow(c.x, c.y - 10, 330, 330, E.flameL, 0.08 + 0.2 * warm), z, p: C, d: [540 - C[0], 960 - C[1]] });
};
const mixV = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

// 43: frame 0's picture, and nothing hangs in it. Dark lies where the skull hung; her look goes up into it and the light climbs after her: only old beams. Then she turns back to us
SHOT[43] = (t, x) => {
  const V = "MIO", s = x.s, a = cue(x, "turn43", 0), b = cue(x, "turn43", 1), i0 = w(x, "L32", 0), g0 = w(x, "L32", 1), e = ve(x, "L32"), end = x.d, [mx, my, mk] = KP.VIEWS.MIO.people.mio, up = tk(s, [[a - 0.05, 0], [b - 0.1, 1], [i0 - 0.06, 1], [g0 + 0.06, 0]]), eyes = seg(s, 0.0, 0.16), back = seg(s, i0 - 0.06, g0 + 0.06), climb = seg(s, a + 0.1, b + 0.05), smile = seg(s, g0 - 0.08, g0 + 0.3), draft = seg(s, end - 0.42, end - 0.1);
  const flick = 0.5 + 0.1 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23) - 0.25 * draft, R = KR.room(V, { t, candle: x.candle, lift: 0.5, draught: 1, flick, flat: 0.32 * draft, dir: 1 });
  const p = PP.person("mio", { x: mx, y: my - 8 * up, k: mk, t, yaw: -14 * up, headYaw: -66 * up, pitch: -12 * up + 2 * bump(s, g0, g0 + 0.4), roll: -7 * up + 3 * smile, lean: 3 * up, expr: { from: { from: "hurt", to: "ask", u: seg(s, 0.05, 0.3) }, to: "relief", u: smile }, look: tk(s, [[0, [0, 0.1]], [eyes > 0 ? 0.14 : 0.14, [-0.55, -0.9]], [b - 0.2, [-0.75, -0.85]], [b, [-0.3, -1]], [i0 - 0.1, [-0.6, -0.9]], [i0 + 0.14, [0, 0]], [end, [0, 0]]]), lookAbs: true, talk: x.talk("L32", t), blink: bump(s, i0 - 0.02, i0 + 0.16) > 0.45 ? 1 : 0, tear: 0.7, hairLift: { loose: false, x: 720, y: 1130, a: 0.35 * bump(s, i0, i0 + 0.5) + 0.8 * draft }, hands: { L: { at: on(V, x.coin, [-0.35, -0.2]) } } });
  const yui = KH.armTo({ who: "yui", tip: on(V, x.coin, [0.45, 0.25]), ang: -140, k: 170, ky: 150, from: [900, 1960], light: [-0.7, 0.5], h0: 0.4 }).svg;
  // the one black hair: it comes down out of the dark through the light, swings, and is behind her when she smiles
  const q = clamp((s - a * 0.5) / (end - a * 0.5)), hx = 640 + 120 * q + 58 * Math.sin(s * 3.1 + 0.4), hy = 330 + 640 * q ** 1.15, ha = Math.cos(s * 3.1 + 0.4) * 0.6 + 0.4, H = [-1, -0.4, 0.3, 1].map((k, i) => { const X = k * 74, Y = 26 * Math.cos(k * 2 + s * 2.4); return [hx + X * Math.cos(ha) - Y * Math.sin(ha), hy + X * Math.sin(ha) + Y * Math.cos(ha)]; });
  const hair = strokeIn(H.map(([X, Y]) => [X - 2.5, Y - 2]), 6, { col: E.rimWarm, a: 0.1, b: 0.1, op: 0.6 }) + strokeIn(H, 4.5, { col: INK, a: 0.1, b: 0.1 });
  // what it hung from a breath ago: torn threads of soot at the beam, still swinging
  const sw = (0.34 * Math.exp(-s * 0.9) + 0.05) * Math.sin(s * 4.4 + 0.5); let rags = ""; [[452, 262, 5, 0], [548, 345, 6, 0.5], [655, 235, 4.5, 1.1]].forEach(([X, L, wd, ph], i) => { const z = sw * (1 - 0.12 * i) + 0.06 * Math.sin(s * 5.1 + ph * 4) , K = [0, 0.33, 0.66, 1].map((k) => [X + Math.sin(z * k * 1.5 + 0.05 * Math.sin(k * 7 + i)) * L * k, -40 + L * k]); rags += strokeIn(K.map(([p0, p1]) => [p0 - 3, p1]), wd + 2.5, { col: E.rim, a: 0.02, b: 0.5, op: 0.3 }) + strokeIn(K, wd, { col: INK, a: 0.02, b: 0.6 }); });
  const dark = glow(545, lerp(430, 160, climb), 560, lerp(640, 330, climb), E.vig, lerp(0.95, 0.35, climb), "multiply"), beam = glow(lerp(400, 470, climb), lerp(1180, 640, climb), lerp(620, 860, climb), lerp(560, 900, climb), E.flame, 0.1 + 0.22 * climb - 0.08 * draft);
  return G(R.back + glow(540, 470, 560, 760, E.moon, 0.3) + beam + rags + dark + hair + p.back + p.front + R.table + KC.paper(V, { t, claw: 1, scratch: [WAYS.yes, WAYS.ram] }).svg + KC.coin(V, x.coin, { t, wax: x.wax, cool: x.cool }).svg + yui + p.hands + R.front + R.light + glow(540, 1240, 620, 560, E.pool, 0.16 + 0.12 * smile), push1(x));
};

export const HAS = Object.keys(SHOT).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }

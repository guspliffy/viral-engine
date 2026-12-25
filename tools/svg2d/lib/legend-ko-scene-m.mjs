// The coin game: SHOTS 40-43 (v10, Mama at the door: the wax, "please go home", the way home, "It's gone."). Creative director (Opus 5.6), 25 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body. Every time hangs on x.cue, words and voEnd; no board time is typed.
//   40 WAXRAM: two waves of hot wax (wax40) over the coin and both fingers.   41 YUI: only "Kokkuri-san,", it hears its name.   42 TOPWIDE, near: the coin goes home by itself (home42), on "go" the skull's shadow goes off the paper; a black fingertip stays on the coin (STAY).
//   43 MIO = frame 0's camera (push1 of legend-ko-scene-a.mjs) without the thing: dark(u) lies where the skull hung in shot 1 and lifts with her look (turn43). The black fingertip still lies there between the two hands.
//   Cameras (yuiF, topF, film ..) come from legend-ko-scene-c.mjs `kit`.
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as PP from "./legend-ko-people.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import * as KK from "./folklore/cast/kokkuri.mjs";
import { strokeIn, blackFinger, ribbon, path as pathOf } from "./folklore/cast/ko-finger.mjs";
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

// the long black fingertip that stayed on the coin's edge (42, 43). off = the way of its bones from the tip on, ends out of the picture. Quite still; only its wet light lives
const STAY = (T, off, w, t, o = {}) => { const pts = [...off].reverse().map(([p, q]) => [T[0] + p, T[1] + q]).concat([T]), sh = o.sh ?? [10, 13]; return `<path d="${pathOf(ribbon(pts.map(([p, q]) => [p + sh[0], q + sh[1]]), () => w * 0.46, { N: 24 }).outline(12))}" fill="${INK}" opacity=".42"/>` + blackFinger({ from: pts[0], to: T, pts, w, t, warm: o.warm ?? 0.7, rim: 1, seed: 5 }).svg; };

// 41: only "Kokkuri-san,": she lifts her wet eyes to it; it hears its name and stops breathing. Two moves, then both are still
const BEG = { name: "beg", open: 0.86, low: 0.2, bi: 0.086, bo: -0.03, kn: 0.7, mo: 0.034, te: 0.45, ms: -0.66, mw: 0.86, tear: 1, tr: 0.7, lq: 0.9, iris: 1, bl: 0.9, band: 0.4 };
SHOT[41] = (t, x) => {
  const s = x.s, k0 = w(x, "L31", 0), end = x.d, up = seg(s, k0 - 0.1, k0 + 0.16), hear = seg(s, k0 + 0.16, k0 + 0.42);
  return yuiF({ t, coin: x.coin, candle: x.candle, wax: x.wax, cool: x.cool, claw: 1, scratch: [WAYS.yes, WAYS.ram], lift: 0.55, lc: M.paneL, warm: 0.24,
    yui: { x: 470, y: 900, yaw: -6, headYaw: lerp(-12, 7, up), roll: lerp(-2, -7, up), pitch: lerp(12, -1, up), expr: BEG, look: mixV([-0.05, 0.8], [0.95, -0.12], up), lookAbs: true, blink: 0, talk: 0.75 * x.talk("L31", t), tear: 1, sweat: 0.5, tremble: 0.6,
      hands: { R: { at: [600 + 3 * Math.sin(s * 9), 1262], pose: "fist", aim: [-1, -0.35], el: [842, 1345] } } },
    mio: null, finger: [[0.02, 0.5], -112, [800, 1980]],
    kk: { dx: -120 + 14 * hear, dy: 52 + 26 * hear, z: 1.14, tilt: -11 * hear, look: mixV([-0.5, 0.7], [-0.95, 0.05], hear), jaw: lerp(0.24, 0.09, hear), earR: lerp(-0.5, 0.9, hear), earL: lerp(-0.3, 0.8, hear) },
    z: 1.2 + 0.04 * sm01(s / end), p: [560, 900], d: [0, 20] });
};
const sm01 = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// 42: "please go home." The coin glides home by itself (it glides already when the picture comes); on "go" the shadow of the skull is drawn off the paper. The light gets warm, and it shows what stayed: one long black fingertip on the coin's edge
SHOT[42] = (t, x) => {
  const s = x.s, a = cue(x, "home42", 0), b = cue(x, "home42", 1), go = w(x, "L31", 2), end = x.d, u = clamp((s - a) / (b - a)), g = sm01(u), v = "TOPWIDE", c = KP.coin(v, x.coin), fl = Math.sin(t * 17) * 0.6 + Math.sin(t * 29) * 0.4, off = rush(s, go - 0.06, b + 0.04, 1.35), warm = seg(s, b - 0.32, b + 0.16), rest = seg(s, b - 0.05, b + 0.2), hear = seg(s, 0.05, 0.24);
  const C = mixV([500, 935], [706, 905], sm01(s / (b + 0.1))), z = lerp(1.7, 1.55, sm01(s / b)) + 0.09 * seg(s, b - 0.1, end + 0.1);
  // the wax lets go softly: three threads from the dish's lip, thinner and thinner, they sink and part
  let th = ""; [[-26, 0.24, 1], [2, 0.36, -1], [24, 0.18, 1]].forEach(([n, q, sg]) => { const k = u / q, A = [RAMP.x - RAMP.rx * 0.98, RAMP.y + n], B = [c.x - c.rx * 0.8, c.y + n * 0.95], v = sm01((k - 1) * 2.4), two = (K, h) => strokeIn(K, h + 6, { col: INK, a: 0.25, b: 0.25, op: 0.6 }) + strokeIn(K, h, { col: M.waxL, a: 0.25, b: 0.25 }); if (u <= 0) return; th += k < 1 ? two([A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + sg * 9 * Math.sin(k * 3)], B], lerp(13, 3, k)) : two([A, [A[0] + lerp(46, 14, v), A[1] + 6 * v]], 6); });
  const drops = [[0.0, 0.565, 0.024], [0.035, 0.63, 0.014], ...[[0.17, 0.535, 0.012, 0.3], [0.29, 0.475, 0.009, 0.52]].map(([p, q, r, w0]) => [p, q, r * seg(u, w0, w0 + 0.12)]).filter((d) => d[2] > 0.001)];
  const ax = 38 * Math.PI / 180, sx = RAMP.x + 104 + 800 * off * Math.cos(ax), sy = RAMP.y + 66 + 800 * off * Math.sin(ax);
  // it lies to the right of Yui's hand, out of the dark at the lower right; the dark over it opens when the coin rests
  const T = on(v, x.coin, [0.7, 0.6]), stay = STAY(T, [[58, 34], [136, 78], [180, 188], [296, 300], [420, 560]], 41, t), hide = [[40, 30, 120], [120, 90, 170], [190, 200, 200]].map(([p, q, k]) => glow(T[0] + p, T[1] + q, k, k, E.vig, 0.97 * (1 - warm), "multiply")).join("") + glow(T[0] + 280, T[1] + 330, 230, 230, E.vig, 0.95, "multiply");
  return topF({ t, coin: x.coin, lag: x.lag, candle: x.candle, room: { lean: 0.42 * (1 - warm), leanAng: -28 }, pull: 0.5 * (1 - seg(s, 0, b * 0.8)), heads: 0, ang: 70 + 30 * g, wax: x.wax, fwax: 0.95, cool: x.cool, claw: 1, scratch: [WAYS.yes, WAYS.ram], drops, mid: th + stay + hide, lamp: glow(lerp(420, 640, g), 930, 820, 760, E.pool, 0.2 + 0.16 * warm),
    mio: { tremble: 2.2 * (1 - rest) }, yui: { tremble: 2.2 * (1 - rest) }, hand: skullShadow(sx, sy, 40 + 8 * hear + 0.5 * fl, 0.6 + 0.006 * fl, { earA: 1 - 1.8 * seg(s, go - 0.1, go + 0.2), earB: 0.8 - 1.7 * seg(s, go - 0.06, go + 0.24), burn: 0.45 * (1 - off) }),
    over: glow(CAN[0] + 40, CAN[1], 620, 620, E.flameL, 0.12 + 0.12 * warm) + glow(c.x, c.y - 10, 330, 330, E.flameL, 0.08 + 0.2 * warm), z, p: C, d: [540 - C[0], 960 - C[1]] });
};
const mixV = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

// 43: frame 0's picture, and nothing hangs in it. One quick turn: her look goes up into the dark, the light climbs after her: only old beams. Then to us: "It's gone." On the table between the two hands the black fingertip lies in the light
SHOT[43] = (t, x) => {
  const V = "MIO", s = x.s, a = cue(x, "turn43", 0), b = cue(x, "turn43", 1), i0 = w(x, "L32", 0), g0 = w(x, "L32", 1), end = x.d, [mx, my, mk] = KP.VIEWS.MIO.people.mio, up = tk(s, [[a - 0.02, 0], [a + 0.36, 1], [i0 - 0.14, 1], [i0 + 0.22, 0]]), climb = seg(s, a + 0.06, b - 0.06), smile = seg(s, g0 - 0.12, g0 + 0.2);
  const flick = 0.5 + 0.1 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23), R = KR.room(V, { t, candle: x.candle, lift: 0.5, draught: 1, flick, flat: 0, dir: 1 });
  const p = PP.person("mio", { x: mx, y: my - 8 * up, k: mk, t, yaw: -14 * up, headYaw: -66 * up, pitch: -12 * up, roll: -7 * up + 3 * smile, lean: 3 * up, expr: { from: "ask", to: "relief", u: smile }, look: tk(s, [[0, [-0.55, -0.9]], [a + 0.36, [-0.6, -0.95]], [i0 - 0.16, [-0.6, -0.95]], [i0 + 0.06, [0, 0]]]), lookAbs: true, talk: x.talk("L32", t), blink: 0, tear: 0.7, hands: { L: { at: on(V, x.coin, [-0.35, -0.2]) } } });
  const yui = KH.armTo({ who: "yui", tip: on(V, x.coin, [0.45, 0.25]), ang: -140, k: 170, ky: 150, from: [900, 1960], light: [-0.7, 0.5], h0: 0.4 }).svg;
  // what it hung from a breath ago: torn threads of soot at the beam, still swinging
  const sw = (0.34 * Math.exp(-s * 0.9) + 0.05) * Math.sin(s * 4.4 + 0.5); let rags = ""; [[452, 262, 5, 0], [548, 345, 6, 0.5], [655, 235, 4.5, 1.1]].forEach(([X, L, wd, ph], i) => { const z = sw * (1 - 0.12 * i) + 0.06 * Math.sin(s * 5.1 + ph * 4) , K = [0, 0.33, 0.66, 1].map((k) => [X + Math.sin(z * k * 1.5 + 0.05 * Math.sin(k * 7 + i)) * L * k, -40 + L * k]); rags += strokeIn(K.map(([p0, p1]) => [p0 - 3, p1]), wd + 2.5, { col: E.rim, a: 0.02, b: 0.5, op: 0.3 }) + strokeIn(K, wd, { col: INK, a: 0.02, b: 0.6 }); });
  const T = on(V, x.coin, [0.86, -0.12]), stay = STAY(T, [[62, -36], [166, -48], [290, 6], [404, 92], [640, 190]], 36, t, { sh: [5, 20] }), hide = glow(1010, 1650, 330, 220, E.vig, 0.8, "multiply");
  const dark = glow(545, lerp(430, 160, climb), 560, lerp(640, 330, climb), E.vig, lerp(0.95, 0.35, climb), "multiply"), beam = glow(lerp(400, 470, climb), lerp(1180, 640, climb), lerp(620, 860, climb), lerp(560, 900, climb), E.flame, 0.1 + 0.22 * climb);
  return G(R.back + glow(540, 470, 560, 760, E.moon, 0.3) + beam + rags + dark + p.back + p.front + R.table + KC.paper(V, { t, claw: 1, scratch: [WAYS.yes, WAYS.ram] }).svg + KC.coin(V, x.coin, { t, wax: x.wax, cool: x.cool }).svg + stay + hide + yui + p.hands + R.front + R.light + glow(540, 1240, 620, 560, E.pool, 0.16 + 0.12 * smile), push1(x));
};

export const HAS = Object.keys(SHOT).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }

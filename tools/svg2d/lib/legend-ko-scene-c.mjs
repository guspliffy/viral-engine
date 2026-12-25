// The coin game: SCENES 8-17 (the test, the pudding, the laugh, the snap, the wax, the whisper, the third question, "That's the lie!"). Composer SC (Opus 5.6), 25 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, creature, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   One function per camera (yuiF, pudF, sideF, topF, nearF, faceF) takes a plain STATE; SHOT[n](t, x) moves it. Every time hangs on x (word, voEnd, cue, f0, f1, t1): no board time, no shot length is typed.
//   10 and 11A are ONE camera without a cut: laugh10() gives the state of both, so the jaw is wide open when it snaps.
//   12B, 13, 14A are one camera too: the coin stays at the candle (KC.RAM) there, as in 12A and 15.
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as PP from "./legend-ko-people.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import * as KK from "./folklore/cast/kokkuri.mjs";
const { M, E, INK, hash, mix, clamp, lerp } = KL, S = KP.SPOT, V = KP.VIEWS;

// ---------------------------------------------------------------- movement
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (s, a, b) => sm((s - a) / (b - a));      // soft in and out
const snap = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3, rush = (s, a, b, p = 1.8) => clamp((s - a) / (b - a)) ** p;      // full speed at once | gathers speed, stops dead
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const hit = (s, a, len = 0.3) => (s < a ? 0 : Math.exp(-(s - a) / len * 4)), bump = (s, a, b) => Math.sin(Math.PI * clamp((s - a) / (b - a)));
const w = (x, id, n) => (x.word(id, n) ?? x.at(id)) - x.t0, ve = (x, id) => x.voEnd(id) - x.t0, cue = (x, k, i) => (i === undefined ? x.cue[k] : x.cue[k][i]) - x.t0, r1 = (v) => Math.round(v * 10) / 10;
const quake = (s, a, amp, len = 0.35) => [amp * hit(s, a, len) * Math.sin((s - a) * 95), amp * hit(s, a, len) * 0.7 * Math.sin((s - a) * 78 + 1.3)];
// ---------------------------------------------------------------- picture
const at = (view, who) => { const [x, y, k] = V[view].people[who]; return { x, y, k }; };
const G = (s, tr) => `<g transform="${tr}">${s}</g>`, cam = (s, z, p, d = [0, 0]) => G(s, KP.push(z, p, d[0], d[1]));
const on = (view, uv, a, o) => KC.coinPt(view, uv, a, o), P = PP.person;
// a pool of light with a soft rim (gradients only for light)
const glow = (x, y, rx, ry, col, a, mode = "screen") => { if (a < 0.01) return ""; const id = KL.uid("gc"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r1(a * 100) / 100}"/><stop offset=".45" stop-color="${col}" stop-opacity="${r1(a * 62) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="url(#${id})" style="mix-blend-mode:${mode}"/>`; };
const veil = (col, a, mode = "multiply") => (a < 0.01 ? "" : `<rect x="-300" y="-300" width="1700" height="2600" fill="${col}" opacity="${r1(a * 100) / 100}" style="mix-blend-mode:${mode}"/>`);
const poly = (L) => "M" + L.map((p) => r1(p[0]) + " " + r1(p[1])).join("L") + "Z";
// short hard strokes that fly out from a point: bone on bone, metal on metal (u 0..1, three or four frames)
const crack = (x, y, r0, r, u, n = 13, col = E.lightL, seed = 1) => { if (u <= 0 || u >= 1) return ""; let d = ""; for (let i = 0; i < n; i++) { const a = (i + 0.5 * hash(seed + i)) / n * 6.2832, l = r * (0.5 + 0.7 * hash(seed * 3 + i)), a0 = r0 + l * u * 0.7, a1 = r0 + l * (0.35 + 0.75 * u), q = 9 * (1 - u) + 2, c = Math.cos(a), s = Math.sin(a), m = a0 + (a1 - a0) * 0.3; d += poly([[x + c * a0, y + s * a0], [x + c * m - s * q, y + s * m + c * q], [x + c * a1, y + s * a1], [x + c * m + s * q, y + s * m - c * q]]); } return `<path d="${d}" fill="${col}" opacity="${r1((1 - u * u) * 10) / 10}"/>`; };
const other = (view, who, uv, a, ang, from, o = {}) => KH.armTo({ who, tip: on(view, uv, a), ang, k: 170, ky: 150, from, light: [-0.7, 0.5], h0: 0.4, ...o }).svg;
const smoothD = (P) => { let d = `M${r1(P[0][0])} ${r1(P[0][1])}`; const n = P.length; for (let i = 0; i < n; i++) { const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], e = P[(i + 2) % n]; d += `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)} ${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`; } return d + "Z"; };

const WAYS = { yes: KC.way(S.no, S.yes), ram: KC.way(S.yes, KC.RAM) };       // the scratches the coin has left so far
const SHOT = {};

// =====================================================================================================================================
// YUI over the table (8, 14B, 17).   st: t coin scratch claw wax cool candle hot | yui {..} | mio {..} (her back, left edge) | kk (cheek) | lift (light behind Yui) | z p d (camera)
// =====================================================================================================================================
function yuiF(st) {
  const { t, coin } = st, v = "YUI", R = KR.room(v, { t, candle: st.candle, ...(st.room ?? {}) }), y = P("yui", { ...at(v, "yui"), t, ...st.yui, hands: { L: { at: on(v, coin, st.tip ?? [-0.4, -0.2]) }, R: { at: [806, 1420], pose: "rest", aim: [-1, 0.2], el: [1062, 1392] }, ...(st.yui.hands ?? {}) } });
  const m = st.mio === null ? "" : P("mio", { x: 40, y: 1330, k: 400, t, yaw: 118, raise: 0.02, expr: "calm", noArms: true, ...(st.mio ?? {}) }).svg, c = st.kk ? KK.cheek({ t, ...st.kk }) : null;
  return cam(R.back + glow(st.lx ?? 600, 780, 560, 620, st.lc ?? M.wallL, st.lift ?? 0.5) + y.front + R.table + KC.paper(v, { t, scratch: st.scratch ?? WAYS.yes, claw: st.claw ?? 0 }).svg + KC.coin(v, coin, { wax: st.wax ?? 0, cool: st.cool ?? 1, t }).svg + other(v, "mio", coin, [0.4, 0.25], -140, [960, 1960]) + y.hands + R.front + R.light + glow(620, 1080, 560, 560, E.pool, st.warm ?? 0.12) + (c ? c.front : "") + m, st.z ?? 1, st.p ?? [590, 900], st.d);
}
// 8: past its cheek, only with the eyes at her sister
SHOT[8] = (t, x) => {
  const s = x.s, B = x.framing === "B", f = x.f0 - x.t0, one = w(x, "L07", 2), three = w(x, "L07", 3), lv = w(x, "L07", 9), ask = w(x, "L07", 10), some = w(x, "L07", 12), kn = w(x, "L07", 14), end = x.d;
  const nod = bump(s, one - 0.02, one + 0.3) * 5 + bump(s, ask, ask + 0.26) * 4 + bump(s, kn - 0.02, kn + 0.34) * 7;
  const look = tk(s, [[0.03, [0.9, -0.35]], [0.13, [-0.72, 0.45]], [lv - 0.12, [-0.72, 0.45]], [lv + 0.02, [0.95, -0.3]], [lv + 0.24, [0.95, -0.3]], [lv + 0.36, [-0.7, 0.42]], [end, [-0.62, 0.42]]]);
  const yaw = tk(s, [[0, 8], [0.2, -7], [lv - 0.1, -7], [lv + 0.1, 2], [lv + 0.24, 2], [lv + 0.42, -11], [end, -13]]);
  const lean = tk(s, [[0, 2], [0.3, 0], [ask - 0.15, 0], [ask + 0.3, -4], [end, -6]]), up = tk(s, [[one - 0.12, 0], [one + 0.1, 1], [three + 0.55, 1], [three + 0.8, 0]]);
  const kx = tk(s, [[0, 40], [0.5, 0], [lv + 0.2, -10], [end - 0.4, -34], [end, -60]]);
  return yuiF({ t, coin: x.coin, candle: x.candle, lift: 0.55, warm: 0.16,
    yui: { yaw: yaw * 0.5, headYaw: yaw, pitch: nod, lean, expr: { from: "caught", to: "pretend", u: seg(s, 0, 0.16) * (1 - 0.45 * bump(s, lv - 0.08, lv + 0.32)) }, look, lookAbs: true, talk: x.talk("L07", t), sweat: 0.6, blink: bump(s, ask - 0.16, ask - 0.02) > 0.4 ? 1 : 0, braid: { mode: "hang", drift: 0.05 * Math.exp(-s * 2.4) * Math.cos(s * 9) },
      hands: { R: { at: [lerp(806, 838, up), lerp(1420, 1290, up)], pose: "rest", to: "point", u: up, aim: [lerp(-1, -0.12, up), lerp(0.2, -1, up)], el: [1062, 1392] } } },
    mio: { roll: 2 * Math.sin(s * 2.2), y: 1330 - 6 * bump(s, one + 0.1, one + 0.5) - 8 * bump(s, kn, end) },
    kk: { dx: kx + (B ? -74 : 0), dy: -10 * seg(s, 0, 0.6), jaw: 0.1 + 0.05 * Math.sin(s * 2.1) + 0.22 * seg(s, some, end), earR: tk(s, [[lv - 0.05, 0], [lv + 0.05, -0.8], [lv + 0.2, -0.8], [lv + 0.4, 0.5]]), earL: tk(s, [[lv, 0], [lv + 0.08, -0.7], [lv + 0.3, 0.3]]), tilt: 3 * seg(s, lv, lv + 0.4) },
    z: B ? 1.25 + 0.05 * sm((s - f) / (end - f)) : 1 + 0.035 * (s / (x.f1 - x.t0)), p: [560, 880] });
};
SHOT[8].ok = 1;

// =====================================================================================================================================
// 9: Mio and the thing, the pudding.   One free camera in SIDENEAR: she stands on the left, the skull comes to the right, between them the candle.
// =====================================================================================================================================
function pudF(st) {
  const { t } = st, v = "SIDENEAR", z = 1.35, d = st.d, R = KR.room(v, { t, candle: st.candle }), [X, Y, K] = V.SIDENEAR.skull, a = { x: 170, y: 1235, k: 440 }, k = KK.hush({ t, ...st.kk, dx: st.kk.dx + 640 - X, dy: st.kk.dy + 800 - Y, z: 0.72 });
  const m = P("mio", { ...a, t, ...st.mio(a) });
  return G(R.back + glow(220, 1080, 420, 560, M.wallL, 0.55) + glow(640, 860, 420, 520, M.wallL, 0.4) + k.back + m.front + R.table + m.hands + R.front + R.light + k.front + glow(300, 1330, 520, 520, E.pool, 0.14), `translate(${r1(d[0])} ${r1(d[1])}) scale(${z * st.z})`);
}
SHOT[9] = (t, x) => {
  const s = x.s, did = w(x, "L08", 0), tl = cue(x, "tilt9"), end = x.d, wipe = tk(s, [[0, 0], [0.14, 1], [0.3, 0.6], [0.42, 1]]), down = seg(s, did + 0.5, did + 0.95), tq = tk(s, [[tl - 0.12, 0], [tl - 0.02, -3], [tl + 0.14, 25], [tl + 0.26, 22.5], [end - 0.32, 22.5], [end - 0.2, -4], [end, -8]]);
  return pudF({ t, candle: x.candle, d: [66 + 10 * sm(s / end), -560], z: 1 + 0.03 * (s / end),
    kk: { tilt: tq, dx: 14 * seg(s, tl, tl + 0.2), dy: 26 * seg(s, 0, 0.5) - 12 * seg(s, tl, tl + 0.16), jaw: 0.12 + 0.05 * Math.sin(s * 2.3) + 0.1 * seg(s, tl + 0.1, tl + 0.3), earL: tk(s, [[tl - 0.02, 0], [tl + 0.14, 0.9]]), earR: tk(s, [[tl + 0.12, 0], [tl + 0.2, -0.8], [tl + 0.36, -0.8], [tl + 0.5, 0.6]]), look: [-0.1, 0.75], spit: { len: 0.2 + 0.12 * sm(s / end), u: s * 0.5 } },
    mio: (a) => ({ yaw: 24, headYaw: tk(s, [[0, 14], [0.4, 26], [end, 30]]), roll: tk(s, [[0, -5], [0.3, 3], [did, 0], [tl, 4], [end, 6]]), pitch: tk(s, [[0, 8], [0.25, -4], [did, 0], [tl + 0.1, -5], [end, -6]]), expr: { from: "sniff", to: "ask", u: 0.45 * seg(s, did - 0.05, did + 0.15) }, look: tk(s, [[0.05, [0.2, 0.6]], [0.22, [0.85, -0.12]], [end, [0.9, -0.15]]]), lookAbs: true, talk: x.talk("L08", t), blink: bump(s, ve(x, "L08") + 0.04, ve(x, "L08") + 0.16) > 0.4 ? 1 : 0, tear: 0.6,
      hands: { R: { at: [a.x + (-0.16 - 0.14 * (1 - wipe) + 0.44 * down) * a.k, a.y + (0.27 + 0.62 * down) * a.k], pose: "fist", aim: [-1, -0.22 + 0.5 * down], el: [a.x + 0.72 * a.k, a.y + (0.62 + 0.3 * down) * a.k] } } }) });
};

// =====================================================================================================================================
// SIDE: both sisters, the skull between them (10, 11A)
// =====================================================================================================================================
function sideF(st) {
  const { t, coin } = st, v = "SIDE", R = KR.room(v, { t, candle: st.candle, ...(st.room ?? {}) }), k = KK.side({ t, hole: R.at.hole, ...st.kk });
  const m = P("mio", { ...at(v, "mio"), t, yaw: 46, ...st.mio, x: at(v, "mio").x + (st.mio.dx ?? 0), y: at(v, "mio").y + (st.mio.dy ?? 0), hands: { L: { at: on(v, coin, [-0.4, 0]) }, ...(st.mio.hands ?? {}) } }), y = P("yui", { ...at(v, "yui"), t, yaw: -42, ...st.yui, x: at(v, "yui").x + (st.yui.dx ?? 0), y: at(v, "yui").y + (st.yui.dy ?? 0), hands: { L: { at: on(v, coin, [0.45, 0]) }, ...(st.yui.hands ?? {}) } });
  return cam(R.back + (st.under ?? "") + k.back + m.front + y.front + R.table + KC.paper(v, { t, scratch: st.scratch }).svg + KC.coin(v, coin, { t }).svg + m.hands + y.hands + R.front + R.light + k.front + (st.over ? st.over(k, m, y) : ""), st.z, st.p, st.d);
}
const CS = [545, 930];                                                                                         // the point both shots push to: the jaw between the two faces
// the state of 10 at board time t; 11A goes on from it
function laugh10(t, x) {
  const q = x.cue, s = t - (x.shot === 10 ? x.t0 : x.T.S10), a = q.laugh10 - q.scrape10[0], T = t - q.scrape10[0], no = (x.word("L09", 0) ?? 0) - q.scrape10[0], la = seg(T, a, a + 0.22), lm = seg(T, a + 0.14, a + 0.34), big = seg(T, a + 0.4, q.snap11 - q.scrape10[0]), beat = t * 21, b = Math.sin(beat), b2 = Math.sin(beat - 0.9), prog = clamp(T / (q.snap11 - q.scrape10[0]));
  const see = seg(T, 0.12, 0.24), to = 26 * seg(T, a + 0.2, a + 0.7);
  return { s, T, la, lm, big, b, b2, z: 1.1 + 0.09 * sm(prog), jaw: 0.2,
    mio: { dx: to + 5 * b * lm, dy: -7 * b * lm, roll: tk(T, [[-0.3, 0], [0.1, 0], [0.24, 4], [a + 0.1, 4], [a + 0.5, 11]]) + 3 * b * lm, headYaw: tk(T, [[-0.25, 50], [0.05, 50], [0.2, 36], [a, 38], [a + 0.3, 40]]), pitch: tk(T, [[0.02, 0], [0.18, 12], [a, 12], [a + 0.25, -8]]) + 3 * b2 * lm, expr: { from: T < 0.05 ? "sniff" : { from: "sniff", to: "stopped", u: see }, to: "laugh", u: lm }, look: tk(T, [[-0.1, [0.9, -0.1]], [0.05, [0.9, -0.1]], [0.17, [0.5, 0.9]], [a - 0.06, [0.5, 0.9]], [a + 0.06, [0.9, -0.1]]]), lookAbs: true, tremble: 0.25 * lm, talk: lm > 0.5 ? 0.35 + 0.35 * b : 0 },
    yui: { dx: -to * 1.15 - 6 * b2 * la + 16 * bump(T, no - 0.02, no + 0.3), dy: -8 * b2 * la - 12 * bump(T, no - 0.04, no + 0.26), roll: tk(T, [[-0.25, 0], [no, 6], [no + 0.18, 0], [a, 0], [a + 0.4, -13]]) - 3.4 * b2 * la, headYaw: tk(T, [[-0.25, -42], [no + 0.06, -26], [0.24, -40], [a, -36], [a + 0.3, -40]]), pitch: tk(T, [[0.1, -4], [0.24, 13], [a - 0.05, 13], [a + 0.2, -9]]) - 3 * b * la, expr: { from: "caught", to: "laugh", u: la }, look: tk(T, [[no - 0.1, [-0.9, 0.1]], [no, [0.7, -0.4]], [0.1, [-0.2, 0]], [0.2, [-0.5, 0.95]], [a, [-0.5, 0.95]]]), lookAbs: true, talk: T < a ? x.talk("L09", t) : 0.35 + 0.35 * b2, tremble: 0.25 * la },
    kk: { laugh: seg(T, a + 0.3, a + 1.0) * (0.72 + 0.28 * big), beat, tilt: tk(T, [[-0.24, 10], [0, 0], [a, 0], [a + 0.25, -5]]), dy: 10 * seg(T, a, a + 0.8), earL: 0.5 * la, earR: 0.5 * la } };
}
SHOT[10] = (t, x) => {
  const L = laugh10(t, x), q = x.cue;
  return sideF({ t, coin: x.coin, candle: x.candle, scratch: [WAYS.yes, KC.way(S.gate, x.coin)], under: glow(545, 1080, 760, 560, M.wallL, 0.5) + glow(545, 1150, 700, 520, E.pool, 0.1 + 0.26 * L.la), mio: L.mio, yui: L.yui, kk: L.kk, z: L.z, p: CS, d: [0, 4 * hit(t, q.scrape10[1], 0.2) * Math.sin(t * 80)], over: () => glow(545, 1230, 620, 460, E.pool, 0.1 + 0.16 * L.la) });
};
// 11 A: SNAP
function snapF(t, x) {
  const q = x.cue, T = t - q.snap11, L = laugh10(Math.min(t, q.snap11), x), k = clamp(T / (2 / FPS) + 0.5), A = T >= 0, end = x.f1 - q.snap11, blow = A ? 1 - 0.45 * seg(T, 0.15, end) : 0, back = snap(T, 0, 0.1), pull = rush(T, end - 0.2, end + 0.06, 2) * 0.3;
  if (!A) return sideF({ t, coin: x.coin, candle: x.candle, scratch: [WAYS.yes, KC.way(S.gate, S.yes)], under: glow(545, 1080, 760, 560, M.wallL, 0.5) + glow(545, 1150, 700, 520, E.pool, 0.36), mio: L.mio, yui: L.yui, kk: L.kk, z: L.z, p: CS, over: () => glow(545, 1230, 620, 460, E.pool, 0.26) });
  const tr = Math.sin(t * 61) * 0.8, sh = quake(T, 0, 15, 0.42), eye = seg(T, end - 0.3, end - 0.18), look = (d) => [lerp(d * 0.85, d * 0.45, eye), lerp(-0.55, 0.95, eye)];
  return sideF({ t, coin: x.coin, candle: x.candle, room: { flat: 1 - 0.35 * seg(T, 0.2, end), dir: -1, draught: 1, flick: T < 0.05 ? 0.1 : T < 0.1 ? 0.5 : null }, scratch: [WAYS.yes, KC.way(S.gate, S.yes)],
    under: glow(545, 1000, 760, 620, M.paneL, 0.3 * seg(T, 0.03, 0.12)),
    mio: { dx: lerp(L.mio.dx, -34, back) + tr, dy: lerp(L.mio.dy, 18, back), roll: lerp(L.mio.roll, -13, back), headYaw: lerp(L.mio.headYaw, 34, back), pitch: lerp(L.mio.pitch, -10, back) + 12 * eye, expr: { from: "laugh", to: "shock", u: clamp(T / 0.05 + 0.4) }, look: look(1), lookAbs: true, tremble: 0.9, idle: 0, talk: 0, ...(pull > 0 ? { pose: "flat", u: pull, table: 1310 } : {}) },
    yui: { dx: lerp(L.yui.dx, 40, back) - tr, dy: lerp(L.yui.dy, 14, back), roll: lerp(L.yui.roll, 14, back), headYaw: lerp(L.yui.headYaw, -30, back), pitch: lerp(L.yui.pitch, -10, back) + 12 * eye, expr: { from: "laugh", to: "shock", u: clamp(T / 0.05 + 0.4) }, look: look(-1), lookAbs: true, tremble: 0.9, idle: 0, talk: 0, ...(pull > 0 ? { pose: "flat", u: pull, table: 1310 } : {}) },
    kk: { ...L.kk, laugh: L.kk.laugh, snap: k, blow, z: 1 + 0.16 * k, dy: 10 + 46 * k - 14 * seg(T, 0.12, end), dx: -14 * k, tilt: lerp(L.kk.tilt, -3, k), drops: clamp(T / 0.42), light: 1 },
    over: (kk) => { const p = kk.at.teeth; return crack(p[0], p[1], 90, 330, clamp((T + 0.034) / 0.17), 15) + glow(p[0], p[1] + 40, 420, 420, E.moonL, 0.42 * hit(T, 0, 0.16)); },
    z: L.z + 0.17 * snap(T, -0.034, 0.05) - 0.03 * seg(T, 0.1, end), p: CS, d: [sh[0], sh[1] + 10 * k] });
}
const FPS = 30;

// =====================================================================================================================================
// FROM ABOVE, wide (11B, 12A, 15): one geometry; 15 rides with the coin until it stands as TOP
// =====================================================================================================================================
const CAN = [V.TOPWIDE.candle[0], V.TOPWIDE.candle[1]], RAMP = KP.coin("TOPWIDE", KC.RAM);
function topF(st) {
  const { t, coin, lag } = st, v = "TOPWIDE", R = KR.room(v, { t, candle: st.candle, ...(st.room ?? {}) }), [mx, my, mk] = V[v].people.mioTop, [yx, yy, yk] = V[v].people.yuiTop, hd = st.heads, one = (who, X, Y, k, d) => (hd <= 0 ? { front: "", hands: "" } : P(who, { pose: "top", x: X + (st.hx ?? 0) * d, y: Y + d * 760 * (1 - hd), k, t, roll: st.roll ?? 0 })), m = one("mio", mx, my, mk, -1), y = one("yui", yx, yy, yk, 1);
  const A = KH.topArms(v, { coin, lag, pull: st.pull, wax: st.fwax ?? 0, cool: st.cool ?? 0, hot: st.hot, t, mio: st.mio, yui: st.yui });
  return cam(R.back + R.table + (st.lamp ?? "") + KC.paper(v, { t, scratch: st.scratch, claw: st.claw, crease: st.crease ?? 0, creaseAt: coin }).svg + (st.drops ? KC.waxOn(v, st.drops, { cool: st.cool ?? 0, t }) : "") + (st.under ?? "") + KC.coin(v, coin, { ang: st.ang ?? 0, wax: st.wax ?? 0, cool: st.cool ?? 0, t }).svg + (st.mid ?? "") + m.front + y.front + A.svg + m.hands + y.hands + (st.hand ?? "") + R.front + (st.run ?? "") + R.light + (st.over ?? ""), st.z ?? 1, st.p ?? [540, 960], st.d);
}
// its hand rakes through the paper: four fingers in the four gouges (u 0..1 down the sheet, lift 0..1 away)
function rake(t, u, lift, come) {
  const p = KP.at("TOPWIDE", 0.69 - 0.4 * u - 0.05 * Math.sin(u * 3.1), u), X = p[0] + 4 + 520 * lift + 260 * (1 - come), Y = p[1] - 6 - 620 * lift - 420 * (1 - come), k = 62, W = [0, -5.3 * k], hand = KK.hangHand({ wrist: W, w: 40, m: 1, open: 0.5 + 0.3 * u, sway: 0, rim: 1 });
  return `<g opacity=".4" transform="translate(${r1(X + 40 + 60 * lift)} ${r1(Y + 34 + 60 * lift)}) rotate(28)"><path d="${smoothD([[-60, -10], [-70, -200], [-44, -340], [-60, -900], [90, -900], [50, -340], [84, -180], [66, 0]])}" fill="${INK}"/></g>` + G(KK.arm({ pts: [[120, -1250], [-40, -900], [60, -620], W], hand, w: 40, fw: 170, t, rim: 1, furTo: 0.6, owner: "kokkuri.rake" }).svg, `translate(${r1(X)} ${r1(Y)}) rotate(28)`);
}
// hot wax comes over the dish's rim and over the coin: a tongue with a fat round front (u 0..1), a = where it starts, b = where it goes
function tongue(a, b, u, wd, seed = 1) {
  if (u <= 0.02) return ""; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * u, dx = (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), dy = (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]), Q = (l, q) => [a[0] + dx * l - dy * q, a[1] + dy * l + dx * q], f = wd * (0.62 + 0.38 * Math.min(1, u * 1.6)), j = (i) => 0.86 + 0.26 * hash(seed * 7 + i);
  const D = smoothD([Q(-6, -wd * 0.5), Q(L * 0.35, -wd * 0.42 * j(1)), Q(L * 0.72, -wd * 0.4 * j(2)), Q(L, -f * 0.62), Q(L + f * 0.62, -f * 0.1), Q(L + f * 0.2, f * 0.56), Q(L * 0.7, wd * 0.38 * j(3)), Q(L * 0.35, wd * 0.46 * j(4)), Q(-6, wd * 0.5)]);
  return `<path d="${D}" fill="${INK}" opacity=".35" transform="translate(9 12)"/><path d="${D}" fill="${M.wax}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${smoothD([Q(L * 0.1, wd * 0.16), Q(L * 0.6, wd * 0.14), Q(L + f * 0.3, f * 0.2), Q(L + f * 0.1, f * 0.4), Q(L * 0.6, wd * 0.3), Q(L * 0.1, wd * 0.34)])}" fill="${M.waxD}" opacity=".7"/><path d="${smoothD([Q(L * 0.08, -wd * 0.3), Q(L * 0.5, -wd * 0.27), Q(L + f * 0.2, -f * 0.32), Q(L + f * 0.3, -f * 0.16), Q(L * 0.5, -wd * 0.15), Q(L * 0.08, -wd * 0.2)])}" fill="${M.waxL}"/>`;
}
const RAMZ = [CAN[0] + 92, CAN[1] + 6];
// 11 B: the tear, the ram, the claws; then the wax finds the coin
function tearF(t, x) {
  const q = x.cue, s = x.s, f = x.f0 - x.t0, S0 = s - f, a = q.tear11[0] - x.f0, b = q.tear11[1] - x.f0, end = x.f1 - x.f0, u = clamp((S0 - a) / (b - a)), R = quake(S0, b, 9, 0.5), pull = seg(S0, 0, b + 0.02), lean = tk(S0, [[b - 0.01, 0], [b + 0.05, 1], [b + 0.2, 0.55], [b + 0.34, 0.95], [b + 0.5, 0.7], [b + 0.62, 0.86], [end, 0.8]]), word = w(x, "L11", 4) - f, run = tk(S0, [[b + 0.12, 0], [b + 0.5, 0.45], [word, 0.55], [word + 0.45, 0.85], [end - 0.35, 0.9], [end, 1.1]]);
  const ck = seg(S0, a + 0.1, a + 0.62), tr = 3 + 2 * seg(S0, b, end);
  return topF({ t, coin: x.coin, lag: x.lag, candle: x.candle, room: { flat: 1 - 0.75 * seg(S0, b, b + 0.4), dir: 1, lean, slop: snap(S0, b, b + 0.3) }, pull, heads: snap(S0, a + 0.02, b + 0.16), roll: 7 * hit(S0, b, 0.5) * Math.sin(S0 * 26) + 3 * Math.sin(S0 * 5), hx: 5 * Math.sin(S0 * 7), ang: 70 * u, wax: x.wax, scratch: [WAYS.yes, KC.way(S.gate, S.yes), KC.way(S.yes, x.coin)], claw: ck, crease: u * (1 - 0.6 * seg(S0, b, b + 0.5)),
    mio: { tremble: tr }, yui: { tremble: tr }, lamp: glow(560, 930, 760, 700, E.pool, 0.2),
    hand: S0 < a + 1.5 ? rake(t, ck, rush(S0, a + 0.72, a + 1.3, 1.7), seg(S0, 0, a + 0.12)) : "", run: tongue(RAMZ, [RAMP.x + 10, RAMP.y + 4], run, 58) + crack(RAMP.x - RAMP.rx, RAMP.y, 30, 260, clamp((S0 - b + 0.01) / 0.2), 13, E.flameL, 4),
    over: glow(CAN[0] + 60, CAN[1], 520, 520, E.flameL, 0.1 + 0.45 * hit(S0, b, 0.25)), z: tk(S0, [[0, 1.0], [b, 1.05], [end - 0.5, 1.13], [end, 1.22]]), p: [330, 940], d: [R[0] + 14 * (1 - snap(S0, 0, 0.12)), R[1]] });
}
SHOT[11] = (t, x) => (x.framing === "A" ? snapF(t, x) : tearF(t, x));

// =====================================================================================================================================
// MIO near, the ear (12B, 13, 14A)
// =====================================================================================================================================
function nearF(st) {
  const { t, coin } = st, v = "MIONEAR", R = KR.room(v, { t, candle: st.candle, ...(st.room ?? {}) }), k = st.kk ? KK.ear({ t, ...st.kk }) : { back: "", front: "" }, a = at(v, "mio");
  const m = P("mio", { ...a, t, ...st.mio, x: a.x + (st.mio.dx ?? 0), y: a.y + (st.mio.dy ?? 0), hands: { L: { at: on(v, coin, [0.35, -0.3]), tremble: 0.35 } } });
  return cam(R.back + glow(700, 860, 560, 640, M.paneL, st.lift ?? 0.4) + k.back + m.front + R.table + KC.paper(v, { t, claw: 1, scratch: [WAYS.yes, WAYS.ram] }).svg + KC.coin(v, coin, { ang: 70, wax: st.wax, cool: st.cool, t }).svg + m.hands + R.front + R.light + glow(560, 1240, 640, 620, E.pool, st.warm ?? 0.16) + k.front + (st.over ?? ""), st.z ?? 1, st.p ?? [600, 1040], st.d);
}
// 12 A: two waves over the coin and both fingers;   B: the scream with the mouth shut
function waxF(t, x) {
  const q = x.cue, s = x.s, a = q.wax12[0] - x.t0, b = q.wax12[1] - x.t0, end = x.f1 - x.t0, T1 = rush(s, a - 0.1, a + 0.2, 0.8), T2 = rush(s, b - 0.1, b + 0.22, 0.8), j = 4 + 7 * hit(s, a, 0.7) + 8 * hit(s, b, 0.8), c = RAMP, jolt = quake(s, a, 6, 0.3), jo2 = quake(s, b, 8, 0.35);
  const st = (u, v) => [c.x + u * c.rx, c.y + v * c.ry];
  return topF({ t, coin: KC.RAM, lag: KC.RAM, candle: x.candle, room: { lean: 0.8 - 1.0 * T1 * 0 + 0.06 * Math.sin(s * 9), slop: 1 }, pull: 1, heads: 0, ang: 70, wax: x.wax, fwax: clamp(0.2 + 0.4 * T1 + 0.4 * T2), hot: true, cool: 0, claw: 1, scratch: [WAYS.yes, WAYS.ram], mio: { tremble: j }, yui: { tremble: j * 0.9 },
    drops: [[KC.RAM[0] + 0.05, KC.RAM[1] + 0.2 + 0.03 * T1, 0.02 * T1], [KC.RAM[0] + 0.13, KC.RAM[1] + 0.13, 0.014 * T2], [KC.RAM[0] - 0.02, KC.RAM[1] - 0.24 - 0.02 * T2, 0.017 * T2]],
    run: tongue(RAMZ, [c.x - 8, c.y + 4], 1.05, 58) + tongue([RAMZ[0] + 4, RAMZ[1] - 26], st(0.5, -0.52), T1, 46, 3) + tongue([RAMZ[0] + 2, RAMZ[1] + 30], st(0.42, 0.62), T2, 52, 5), lamp: glow(c.x, c.y, 620, 620, E.pool, 0.32),
    over: glow(c.x - 20, c.y, 330, 330, E.flameL, 0.16 + 0.2 * hit(s, a, 0.5) + 0.2 * hit(s, b, 0.5)) + KC.steam(c.x + 20, c.y - 40, 170, 120 + 170 * T1, t, clamp(0.5 * T1 + 0.5), 2) + (T2 > 0 ? KC.steam(c.x - 30, c.y - 20, 150, 90 + 170 * T2, t, T2, 6) : ""),
    z: 1.9 + 0.22 * sm(s / end) + 0.05 * hit(s, b, 0.4), p: [c.x - 60, c.y], d: [250 + jolt[0] + jo2[0], 20 + jolt[1] + jo2[1]] });
}
function screamF(t, x) {
  const s = x.s, f = x.f0 - x.t0, S0 = s - f, end = x.f1 - x.f0, let_ = w(x, "L12", 8) - f, self = w(x, "L12", 10) - f, sh = seg(S0, end - 0.62, end - 0.02), st = 0.55 + 0.45 * Math.max(bump(S0, -0.3, 0.5), bump(S0, let_, let_ + 0.7)), jig = [2.6 * st * Math.sin(t * 58), 2.2 * st * Math.sin(t * 73 + 1)], open = seg(S0, end - 0.3, end - 0.12);
  return nearF({ t, coin: KC.RAM, candle: x.candle, wax: x.wax, cool: 0, lift: 0.45, warm: 0.2,
    mio: { dx: jig[0], dy: jig[1] + 12 * bump(S0, let_ - 0.05, let_ + 0.6), roll: tk(S0, [[0, -5], [0.35, 4], [let_, -3], [let_ + 0.25, 7], [end - 0.4, 3], [end, 0]]) + 0.8 * Math.sin(t * 51), pitch: tk(S0, [[0, 14], [0.3, 4], [let_, 12], [let_ + 0.3, 18], [end - 0.35, 6], [end, 2]]), expr: { from: "screamShut", to: "hurt", u: 0.75 * open }, tremble: 1, tear: 1, look: [-0.5 * open, 0.4], sweat: 1 },
    over: (sh > 0 ? `<path d="${smoothD([[-320, 420], [-40 + 470 * sh - 300, 380], [120 + 560 * sh - 380, 700], [240 + 560 * sh - 400, 1010], [170 + 560 * sh - 400, 1230], [-60 + 400 * sh - 300, 1300], [-420, 1400]])}" fill="${E.vig}" opacity="${r1(7.2 * sh) / 10}"/>` : "") + KC.steam(on("MIONEAR", KC.RAM, [0, 0])[0], on("MIONEAR", KC.RAM, [0, 0])[1] - 40, 190, 420, t, 0.9 * (1 - 0.5 * S0 / end), 3) + veil(E.vig, 0.18 * sh),
    z: 1.05 + 0.07 * sm(S0 / end), p: [640, 1080], d: [0, 0] });
}
SHOT[12] = (t, x) => (x.framing === "A" ? waxF(t, x) : screamF(t, x));
// 13: the muzzle on her ear; her lips begin to move with it
const murmur = (t) => clamp(0.18 + 0.3 * (0.5 + 0.5 * Math.sin(t * 37) * Math.sin(t * 11.3)) + 0.16 * Math.sin(t * 17));
SHOT[13] = (t, x) => {
  const s = x.s, e = cue(x, "ear13"), l = cue(x, "lips13"), end = x.d, touch = tk(s, [[0.02, -1.05], [e - 0.06, 0.93], [e + 0.06, 1]], (u) => sm(u) ** 0.9), fl = seg(s, e + 0.08, e + 0.25), lip = seg(s, l, l + 0.14), g = seg(s, e, e + 0.5), P = (s - e - 0.1) / 0.8;
  return nearF({ t, coin: KC.RAM, candle: x.candle, wax: x.wax, cool: x.cool, lift: 0.42,
    kk: { touch, flutter: fl, jaw: 0.14 + 0.1 * bump(s, e + 0.02, e + 0.3), breath: P > 0 ? P % 1 : 0, dx: -70 * (1 - seg(s, 0, e)), dy: -60 * (1 - seg(s, 0, e)), earL: 0.3 * fl * Math.sin(t * 5), earR: 0.4 * fl, look: [0.4, 0.8] },
    mio: { roll: tk(s, [[0, 0], [e - 0.05, 2], [e + 0.12, 7], [l + 0.4, 4], [end - 0.3, 1], [end, -4]]), pitch: tk(s, [[0, 2], [e, 0], [end - 0.4, 0], [end, 7]]), headYaw: tk(s, [[0, 0], [e, 3], [end, 1]]), expr: { from: { from: "hurt", to: "frozen", u: seg(s, 0, 0.2) }, to: "glaze", u: seg(s, e + 0.1, e + 0.75) }, look: tk(s, [[0.04, [-0.1, 0.1]], [0.16, [-0.9, 0]], [e, [-0.9, 0.05]], [e + 0.6, [0, -0.05]], [end - 0.4, [0, -0.05]], [end, [-0.1, 0.4]]]), lookAbs: true, talk: lip * murmur(t), blink: 0, tear: 1, tremble: 0.3 * (1 - g), hairLift: { x: 420, y: 1040, a: 0.35 + 0.65 * bump(P % 1, 0, 0.7) * (P > 0 ? 1 : 0) } },
    z: 1.12 + 0.12 * sm(s / end) - 0.05 * (1 - seg(s, 0, 0.3)), p: [560, 1060] });
};
// 14 A: small, eyes on the coin;   B: Yui stops breathing
SHOT[14] = (t, x) => {
  const s = x.s, nv = w(x, "L14", "never"), f = x.f0 - x.t0, S0 = s - f;
  if (x.framing === "A") {
    const end = x.f1 - x.t0, off = seg(s, 0.1, 0.5);
    return nearF({ t, coin: KC.RAM, candle: x.candle, wax: x.wax, cool: x.cool, lift: 0.42,
      kk: { touch: 1 - 1.15 * off, jaw: 0.14 + 0.05 * off, tilt: -11 * seg(s, 0.5, 0.72), dx: -34 * off, dy: -14 * off, earR: tk(s, [[0.4, 0.2], [0.62, 1]]), earL: tk(s, [[0.5, 0], [0.72, 0.8]]), look: [0.5, 0.95], spit: { len: 0.22 * off, u: s * 0.6 } },
      mio: { roll: tk(s, [[0, -4], [0.3, -2], [end, 3]]), pitch: tk(s, [[0, 7], [0.4, 13], [end, 9]]), expr: { from: "glaze", to: "small", u: seg(s, 0, 0.45) }, look: tk(s, [[0, [-0.1, 0.4]], [0.2, [-0.45, 1]], [end - 0.4, [-0.45, 1]], [end - 0.18, [0.05, 0.25]]]), lookAbs: true, talk: 0.62 * x.talk("L14", t), tear: 1, tremble: 0.2, hairLift: { x: 420, y: 1040, a: 0.35 * (1 - off) } },
      z: 1.24 + 0.07 * sm(s / end), p: [600, 1060] });
  }
  const end = x.f1 - x.f0, lid = bump(S0, 0.42, 0.56) * 0.5 + bump(S0, 0.62, 0.72) * 0.35;
  return yuiF({ t, coin: S.mid, candle: x.candle, wax: x.wax, cool: x.cool, claw: 1, lift: 0.5, lc: M.paneL, warm: 0.16, scratch: [WAYS.yes, WAYS.ram],
    yui: { headYaw: tk(S0, [[0, -6], [0.2, -3], [end, 0]]), yaw: -2, pitch: tk(S0, [[0, 5], [0.14, -3], [end - 0.35, -2], [end, 5]]), roll: tk(S0, [[0, 3], [0.2, 0]]), expr: { from: "pretend", to: "notBreathing", u: snap(S0, 0.02, 0.2) }, idle: 1 - seg(S0, 0, 0.1) || 0, blink: lid, look: tk(S0, [[0, [-0.6, 0.45]], [end - 0.34, [-0.6, 0.45]], [end - 0.16, [0.1, 0.95]]]), lookAbs: true, talk: 0 },
    mio: { talk: 0.6 * x.talk("L14", t) }, z: 1.35 + 0.07 * sm(S0 / end), p: [590, 860], d: [-40, 60] });
};

// 15: one long scrape; the camera goes with it until the word fills the picture
SHOT[15] = (t, x) => {
  const s = x.s, a = cue(x, "scrape15", 0), b = cue(x, "scrape15", 1), u = clamp((s - a) / (b - a)), e = sm((s - 0.0) / (b * 0.96)), c = KP.coin("TOPWIDE", x.coin), z = lerp(1.95, 1.62, e), C = mixV([CAN[0] + 150, CAN[1] + 0], [676, 905], e), d = [540 - C[0], 940 - C[1]], fr = [0.14, 0.24, 0.38, 0.5];
  let th = ""; fr.forEach((q, i) => { const yy = (i - 1.5) * 26, A = [RAMP.x - 34, RAMP.y + yy * 0.8], B = [c.x - c.rx * 0.86, c.y + yy], k = u / q, wd = lerp(17, 3, clamp(k)), sag = 10 * (i % 2 ? 1 : -1) * (1 - k); if (k < 1) th += `<path d="M${r1(A[0])} ${r1(A[1] - wd)}Q${r1((A[0] + B[0]) / 2)} ${r1((A[1] + B[1]) / 2 + sag - wd * 0.2)} ${r1(B[0])} ${r1(B[1] - wd * 0.8)}L${r1(B[0])} ${r1(B[1] + wd * 0.8)}Q${r1((A[0] + B[0]) / 2)} ${r1((A[1] + B[1]) / 2 + sag + wd * 0.2)} ${r1(A[0])} ${r1(A[1] + wd)}Z" fill="${M.wax}" stroke="${INK}" stroke-width="4"/>`; else { const v = clamp((k - 1) * 3), l = lerp(60, 26, sm(v)); th += tongue(A, [A[0] + l + 10, A[1] + 3], 1, 20, i + 2) + tongue([B[0] + 8, B[1]], [B[0] - lerp(46, 14, sm(v)), B[1] + 2], 1, 13, i + 6); } });
  const sh = quake(s, b, 4, 0.25), done = seg(s, b, x.d);
  return topF({ t, coin: x.coin, lag: x.lag, candle: x.candle, room: { lean: 0.8, slop: 1 }, pull: lerp(1, 0, seg(s, 0, b)), heads: 0, ang: 70 - 60 * u, wax: x.wax, fwax: 0.6, cool: x.cool, claw: 1, scratch: [WAYS.yes, WAYS.ram, KC.way(KC.RAM, x.coin)], crease: 0.8 * u * (1 - 0.5 * done), mio: { tremble: 3 }, yui: { tremble: 3 }, mid: th, lamp: glow(lerp(300, 700, e), 930, 760, 660, E.pool, 0.3),
    over: glow(c.x, c.y - 30, 420, 420, E.flameL, 0.13 + 0.12 * done), z: z + 0.03 * done, p: C, d: [d[0] + sh[0], d[1] + sh[1]] });
};

// =====================================================================================================================================
// 16: she knows it is true
// =====================================================================================================================================
SHOT[16] = (t, x) => {
  const s = x.s, bl = cue(x, "blink16"), end = x.d, v = "YUIFACE", R = KR.room(v, { t, candle: x.candle }), a = at(v, "yui"), shut = tk(s, [[bl, 0], [bl + 0.07, 1], [bl + 0.25, 1], [bl + 0.36, 0]]), br = Math.sin(t * 9.1) * Math.sin(t * 5.3), know = seg(s, bl + 0.12, bl + 0.4);
  const y = P("yui", { ...a, t, idle: 0.4, y: a.y + 5 * seg(s, 0, 0.25) + 10 * know, yaw: -3, headYaw: tk(s, [[0, -6], [0.18, 1], [bl, 2], [end, -4]]), pitch: tk(s, [[0, -5], [0.2, 7], [bl, 8], [bl + 0.25, 12], [end, 6]]), roll: tk(s, [[0, -2], [0.25, 0], [bl, 0], [end, 3]]), expr: { from: { from: "notBreathing", to: "oh", u: seg(s, 0.05, 0.3) }, to: { name: "oh", ms: -0.62, press: 0.45, kn: 0.55, bi: 0.082, lq: 0.9, ly: 0 }, u: 0.35 * seg(s, 0.45, 0.8) + 0.65 * know }, blink: shut, look: tk(s, [[0.02, [-0.3, 0.1]], [0.15, [-0.12, 0.92]], [0.55, [-0.12, 0.92]], [0.63, [0.1, 0.96]], [bl + 0.2, [0.1, 0.96]], [bl + 0.3, [-0.55, 0.3]]]), lookAbs: true, tear: 0.3 + 0.25 * know, tremble: 0.15, sweat: 0.4 });
  return cam(R.back + glow(620, 900, 640, 800, M.paneL, 0.42) + y.front + R.table + y.hands + R.front + R.light + glow(720 + 26 * br, 1330, 780, 760, E.pool, 0.24 + 0.09 * br) + glow(330, 700, 420, 560, E.vig, 0.2 - 0.1 * br, "multiply"), 1 + 0.06 * sm(s / end), [540, 930]);
};
// 17: too loud
SHOT[17] = (t, x) => {
  const s = x.s, l1 = w(x, "L15", 2), mio = w(x, "L15", 3), l2 = w(x, "L15", 6), ve_ = ve(x, "L15"), end = x.d, a = at("YUI", "yui"), into = tk(s, [[0, 0], [0.3, 1], [mio - 0.05, 0.9], [mio + 0.18, 1.35], [ve_, 1.3], [end, 0.95]]), shake = 9 * Math.sin((s - 0.1) * 15) * (seg(s, 0.1, 0.2) * (1 - seg(s, l1 + 0.1, l1 + 0.3)) + seg(s, mio + 0.35, mio + 0.5) * (1 - seg(s, l2 + 0.05, ve_))), up = tk(s, [[0.02, 0], [0.26, 1], [ve_ - 0.1, 1], [ve_ + 0.18, 0.1]]), guilt = seg(s, ve_ - 0.02, ve_ + 0.1);
  const look = tk(s, [[0, [0, 0.6]], [0.08, [-0.6, 0.35]], [l1 - 0.02, [-0.6, 0.35]], [l1 + 0.05, [0.75, 0.35]], [l1 + 0.17, [0.75, 0.35]], [mio, [-0.65, 0.4]], [ve_ - 0.04, [-0.6, 0.35]], [ve_ + 0.04, [0.95, 0.35]], [ve_ + 0.18, [0.95, 0.35]], [ve_ + 0.26, [-0.55, 0.4]]]);
  return yuiF({ t, coin: x.coin, candle: x.candle, wax: x.wax, cool: x.cool, claw: 1, lift: 0.5, lc: M.paneL, warm: 0.2, scratch: [WAYS.yes, WAYS.ram, WAYS.ram],
    yui: { ...a, k: a.k + 30 * into, y: a.y + 26 * into, x: a.x - 14 * into, yaw: -3, headYaw: -5 + shake, roll: tk(s, [[0, 0], [0.3, -3], [mio + 0.2, -5], [end, 2]]) + shake * 0.25, pitch: tk(s, [[0, 6], [0.2, -5], [ve_, -4], [end, 6]]) + 3 * x.talk("L15", t), lean: -3 * into, expr: { from: { from: "oh", to: "tooLoud", u: snap(s, 0, 0.14) }, to: "swallow", u: guilt }, look, lookAbs: true, talk: x.talk("L15", t), sweat: 1, tremble: 0.35, blink: bump(s, end - 0.1, end + 0.08) > 0.6 ? 1 : 0,
      hands: { R: { at: [lerp(806, 880, up) + 26 * up * Math.sin(s * 15 + 0.8) * (1 - guilt), lerp(1420, 1235, up)], pose: "rest", to: "palm", u: up, aim: [lerp(-1, 0.05, up), lerp(0.2, -1, up)], el: [1062, 1420] } } },
    mio: { x: 40 - 16 * seg(s, 0.1, 0.35), roll: -4 * seg(s, 0.05, 0.3) + 5 * seg(s, mio + 0.1, end) }, z: 1.0 + 0.07 * snap(s, 0, 0.3) + 0.04 * (s / end), p: [560, 960] });
};
delete SHOT[8].ok;

export const HAS = Object.keys(SHOT).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }

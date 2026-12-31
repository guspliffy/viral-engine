// The coin game: SCENES 8-17 (the test, the pudding, the laugh, the snap, the wax, the whisper, the third question, "That's the lie!"). Composer SC (Opus 5.6), 25 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, creature, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   10 = framings A and C (no B since v10b).
//   One function per camera (yuiF, pudF, sideF, topF, nearF, faceF) takes a plain STATE; SHOT[n](t, x) moves it. Every time hangs on x (word, voEnd, cue, f0, f1, t1): no board time, no shot length is typed.
//   10 and 11A are ONE camera without a cut: laugh10() gives the state of both, so the jaw is wide open when it snaps.
//   12B, 13, 14A are one camera too. v10 (Mama at the door): 40 pours the wax, 42 brings the coin to the gate, so 12 to 15 have the coin at the GATE (x.coin) under cooling wax; 12A is only the claw.
//   kit = the cameras and helpers for legend-ko-scene-m.mjs (shots 40-43).
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as PP from "./legend-ko-people.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import * as KK from "./folklore/cast/kokkuri.mjs";
import { blackFinger, blackHand, ribbon, strokeIn, path as pathOf } from "./folklore/cast/ko-finger.mjs";
import { candleTop } from "./legend-ko-props.mjs";
const { M, E, INK, hash, mix, clamp, lerp } = KL, S = KP.SPOT, V = KP.VIEWS;

// ---------------------------------------------------------------- movement
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (s, a, b) => sm((s - a) / (b - a));      // soft in and out
const snap = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3, rush = (s, a, b, p = 1.8) => clamp((s - a) / (b - a)) ** p;      // full speed at once | gathers speed, stops dead
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const hit = (s, a, len = 0.3) => (s < a ? 0 : Math.exp(-(s - a) / len * 4)), bump = (s, a, b) => Math.sin(Math.PI * clamp((s - a) / (b - a)));
const w = (x, id, n) => (x.word(id, n) ?? x.at(id)) - x.t0, wt = (x, id, word) => { const q = x.LINE[id].abs.find((p) => p[0].toLowerCase().replace(/\W/g, "") === word); return (q ? q[1] : x.at(id)) - x.t0; }, ve = (x, id) => x.voEnd(id) - x.t0, cue = (x, k, i) => (i === undefined ? x.cue[k] : x.cue[k][i]) - x.t0, r1 = (v) => Math.round(v * 10) / 10;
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
  const m = st.mio === null ? "" : P("mio", { x: 40, y: 1330, k: 400, t, yaw: 118, raise: 0.02, expr: "calm", noArms: true, ...(st.mio ?? {}) }).svg, c = st.kk ? skullAt(t, st.kk) : null;
  return cam(R.back + glow(st.lx ?? 600, 780, 560, 620, st.lc ?? M.wallL, st.lift ?? 0.5) + y.front + R.table + KC.paper(v, { t, scratch: st.scratch ?? WAYS.yes, claw: st.claw ?? 0 }).svg + KC.coin(v, coin, { wax: st.wax ?? 0, cool: st.cool ?? 1, t }).svg + other(v, "mio", coin, ...(st.finger ?? [st.loose ? KC.LOOSEY : [0.4, 0.25], -140, [960, 1960]])) + y.hands + R.front + R.light + glow(620, 1080, 560, 560, E.pool, st.warm ?? 0.12) + (c ? c.front : "") + m, st.z ?? 1, st.p ?? [590, 900], st.d);
}
// the thing beside her at the right edge: MIONEAR's skull mirrored (one whole eye, cheek, teeth), dark, turned to her. dx, dy, tilt, look x as seen on the screen
const skullAt = (t, k) => { const e = KK.ear({ t, ...k, dark: 0.22, dx: -(k.dx ?? 0) - 100, dy: (k.dy ?? 0) - 90, look: [-k.look[0], k.look[1]], tilt: -(k.tilt ?? 0), earL: k.earR, earR: k.earL }); return { front: G(e.back + e.front, "translate(1080 0) scale(-1 1)") }; };
// 8 T: the coin goes home to the gate by itself while she counts; the shadow of the thing slides over the paper after it.
// its shadow from above, in pen units: the tip of the muzzle is 0,0 and points to -x; two torn ears (earA, earB -1 laid back .. 1 pricked), teeth along the long muzzle; the light falls through both eye holes and the nose (evenodd)
function skullShadow(x, y, rot, k, { earA = 0, earB = 0, burn = 0.5 } = {}) {
  const turn = (px, py, deg, L) => L.map(([X, Y]) => { const c = Math.cos(deg * Math.PI / 180), q = Math.sin(deg * Math.PI / 180); return [px + (X - px) * c - (Y - py) * q, py + (X - px) * q + (Y - py) * c]; }), ln = (L) => L.map((q) => `L${r1(q[0])} ${r1(q[1])}`).join(""), flip = (L) => L.map(([X, Y]) => [X, -Y]);
  const muzzle = [[4, 22], [22, 42], [58, 48], [82, 46], [96, 82], [116, 50], [160, 50], [178, 72], [192, 54], [210, 78], [226, 60], [246, 88], [262, 72], [292, 92], [330, 128], [384, 152], [440, 150], [482, 128]], back = [[700, 96], [742, 150], [770, 108], [820, 172], [856, 118], [930, 190], [980, 130], [1400, 210]];
  const ear = (e, k0) => turn(560, 100, -16 * e, k0 ? [[470, 126], [496, 216], [560, 322], [574, 262], [610, 282], [626, 206], [632, 140], [640, 92]] : [[470, 126], [490, 226], [548, 330], [578, 286], [562, 250], [608, 262], [632, 180], [640, 92]]);
  const side = (e, k0) => [...muzzle, ...ear(e, k0), ...back], A = side(earA, 0), B = flip(side(earB, 1)), eye = (f) => smoothD([[318, 34], [352, 36], [396, 62], [412, 98], [380, 108], [336, 84]].map(([X, Y]) => [X, Y * f])), slit = (f) => smoothD([[30, 8], [58, 10], [74, 20], [46, 22]].map(([X, Y]) => [X, Y * f]));
  const d = "M0 0" + ln(A) + ln(B.reverse()) + "Z" + eye(1) + eye(-1) + slit(1) + slit(-1), T = `translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(k * 100) / 100})`;
  return `<g style="mix-blend-mode:multiply" transform="${T}"><path d="${d}" fill="${E.vig}" fill-rule="evenodd" stroke="${E.vig}" stroke-width="16" stroke-linejoin="round" opacity=".26"/><path d="${d}" fill="${E.vig}" fill-rule="evenodd" opacity=".62"/></g><path d="${eye(1)}${eye(-1)}" transform="${T}" fill="${E.flameL}" opacity="${r1(burn * 10) / 10}"/>`;
}
function homeF(t, x) {
  const v = "TOP", s = x.s, a = cue(x, "home8", 0), b = cue(x, "home8", 1), end = x.f1 - x.t0, R = KR.room(v, { t, candle: 1 }), c = KP.coin(v, x.coin), l = KP.coin(v, x.coinAt(t - 0.14)), u = clamp((s - a) / (b - a)), m = (q) => lerp(a, b, q), stop = bump(s, m(0.5), m(0.72)), bite = seg(s, b + 0.02, b + 0.2), fl = Math.sin(t * 17) * 0.6 + Math.sin(t * 29) * 0.4;
  const tr = 1 + 1.4 * stop, rot = lerp(66, 57, sm(u)) + 0.6 * fl + 5 * stop - 6 * bite, off = lerp(80, 60, bite) + 50 * (1 - seg(s, 0, 0.35)), A = KH.topArms(v, { coin: x.coin, lag: x.lag, t, mio: { tremble: tr }, yui: { tremble: tr } });
  const ears = tk(s, [[m(0.48), 0.2], [m(0.56), 1.3], [m(0.72), 1], [b, -0.6], [b + 0.08, -0.6], [b + 0.18, 1.2]]), earB = tk(s, [[m(0.55), 0], [m(0.66), 1.2], [b, 0.2], [b + 0.14, -0.9], [end, -0.9]]);
  return cam(R.back + R.table + KC.paper(v, { t, scratch: WAYS.yes }).svg + glow(c.x, c.y, 620, 620, E.pool, 0.16) + KC.coin(v, x.coin, { ang: 40 - 24 * u, t }).svg + A.svg + skullShadow(l.x + off * 1.0, l.y + off * 0.72, rot, 0.82 + 0.1 * bite + 0.008 * fl, { earA: ears, earB, burn: 0.4 + 0.35 * bite }) + R.front + R.light + glow(c.x - 60, c.y - 40, 300, 300, E.flameL, 0.12), 1.03 + 0.09 * sm(s / end), [540, 900]);
}
// 8 A: past its cheek, only with the eyes at her sister.   8 B: only her face and its eye: "Ask it something we know."
SHOT[8] = (t, x) => {
  if (x.framing === "T") return homeF(t, x);
  const s = x.s, B = x.framing === "B", f = x.f0 - x.t0, e = s - f, fa = wt(x, "L07", "has"), go = fa + 0.08, lv = wt(x, "L07", "go"), ask = wt(x, "L07", "ask"), some = wt(x, "L07", "something"), kn = wt(x, "L07", "know"), end = x.d;
  const nod = bump(s, go - 0.02, go + 0.3) * 4 + bump(s, ask, ask + 0.26) * 4 + bump(s, kn - 0.02, kn + 0.34) * 7;
  const look = tk(s, [[fa + 0.02, [0.9, -0.35]], [fa + 0.14, [-0.72, 0.45]], [lv - 0.12, [-0.72, 0.45]], [lv + 0.02, [0.95, -0.3]], [lv + 0.24, [0.95, -0.3]], [lv + 0.36, [-0.7, 0.42]], [some, [-0.62, 0.42]], [some + 0.08, [0.9, -0.05]], [some + 0.26, [0.9, -0.05]], [some + 0.36, [-0.5, 0.3]]]);
  const yaw = tk(s, [[fa, 8], [fa + 0.2, -7], [lv - 0.1, -7], [lv + 0.1, 2], [lv + 0.24, 2], [lv + 0.42, -11], [end, -13]]);
  const lean = tk(s, [[fa, 2], [fa + 0.3, 0], [ask - 0.15, 0], [ask + 0.3, -4], [end, -6]]), up = seg(s, go, go + 0.4), pat = bump(s, go - 0.06, go + 0.16) + 0.8 * bump(s, go + 0.3, go + 0.5) + bump(s, some - 0.1, some + 0.12);
  const kx = tk(s, [[fa, 90], [fa + 0.3, 0], [go + 0.45, -26], [end - 0.4, -34], [end, -48]]);
  return yuiF({ t, coin: x.coin, candle: x.candle, lift: 0.55, warm: 0.16,
    yui: { yaw: yaw * 0.5, headYaw: yaw, pitch: nod, lean, expr: { from: "caught", to: "pretend", u: seg(s, fa, fa + 0.16) * (1 - 0.45 * bump(s, lv - 0.08, lv + 0.32)) }, look, lookAbs: true, talk: x.talk("L07", t), sweat: 0.6, blink: bump(s, some + 0.27, some + 0.39) > 0.4 ? 1 : 0, braid: { mode: "hang", drift: 0.05 * Math.exp(-(s - fa) * 2.4) * Math.cos((s - fa) * 9) },
      hands: { R: { at: [780 - 30 * up, 1424 - 34 * pat], pose: "rest", aim: [-1, 0.2 - 0.3 * pat], el: [1062, 1392 - 16 * pat] } } },
    mio: B ? null : { roll: 2 * Math.sin(s * 2.2), y: 1330 - 6 * bump(s, go + 0.1, go + 0.5) },
    kk: { dx: kx + (B ? 26 - 40 * snap(e, 0, 0.2) : 0), dy: -10 * seg(s, fa, fa + 0.5) + (B ? 40 : 0), look: tk(s, [[fa, [-0.55, 0.95]], [go + 0.05, [-0.55, 0.95]], [go + 0.4, [-0.95, -0.1]], [end, [-0.95, 0]]]), jaw: 0.12 + 0.05 * Math.sin(s * 2.1) + 0.12 * seg(s, go, go + 0.5) + 0.14 * seg(s, some, end), earR: tk(s, [[lv - 0.05, 0], [lv + 0.05, -0.8], [lv + 0.2, -0.8], [lv + 0.4, 0.5]]), earL: tk(s, [[lv, 0], [lv + 0.08, -0.7], [lv + 0.3, 0.3]]), tilt: 3 * seg(s, lv, lv + 0.4) },
    z: B ? 1.88 + 0.1 * snap(e, 0, 0.16) + 0.08 * sm(e / (end - f)) : 1 + 0.035 * clamp(e / (x.f1 - x.f0)), p: B ? [600, 900] : [560, 880], d: B ? [-112, 112] : [0, 0] });
};

// =====================================================================================================================================
// 9: Mio and the thing, the pudding.   One free camera in SIDENEAR: she stands on the left, the skull comes to the right, between them the candle.
// =====================================================================================================================================
function pudF(st) {
  const { t } = st, v = "SIDENEAR", z = 1.35, d = st.d, R = KR.room(v, { t, candle: st.candle }), [X, Y, K] = V.SIDENEAR.skull, a = { x: 170, y: 1235, k: 440 }, k = KK.hush({ t, ...st.kk, dx: st.kk.dx + 640 - X, dy: st.kk.dy + 872 - Y, z: 0.72 });
  const m = P("mio", { ...a, t, ...st.mio(a) });
  return G(R.back + glow(220, 1080, 420, 560, M.wallL, 0.55) + glow(640, 860, 420, 520, M.wallL, 0.4) + k.back + m.front + R.table + m.hands + R.front + R.light + k.front + glow(300, 1330, 520, 520, E.pool, 0.14), `translate(${r1(d[0])} ${r1(d[1])}) scale(${z * st.z})`);
}
SHOT[9] = (t, x) => {
  const s = x.s, did = w(x, "L08", 0), tl = cue(x, "tilt9"), end = x.d, wipe = tk(s, [[0, 0], [0.14, 1], [0.3, 0.6], [0.42, 1]]), down = rush(s, did + 0.12, did + 0.5, 1.5), tq = tk(s, [[tl - 0.12, 0], [tl - 0.02, -3], [tl + 0.14, 25], [tl + 0.26, 22.5], [end - 0.32, 22.5], [end - 0.2, -4], [end, -8]]);
  return pudF({ t, candle: x.candle, d: [66 + 10 * sm(s / end), -560], z: 1 + 0.03 * (s / end),
    kk: { tilt: tq + 13 * (1 - snap(s, 0, 0.2)), dx: 14 * seg(s, tl, tl + 0.2) + 230 * (1 - snap(s, 0, 0.18)) - 10 * bump(s, 0.18, 0.4), dy: -150 * (1 - snap(s, 0, 0.16)) + 26 * seg(s, 0, 0.5) - 12 * seg(s, tl, tl + 0.16), jaw: 0.12 + 0.05 * Math.sin(s * 2.3) + 0.1 * seg(s, tl + 0.1, tl + 0.3), earL: tk(s, [[tl - 0.02, 0], [tl + 0.14, 0.9]]), earR: tk(s, [[tl + 0.12, 0], [tl + 0.2, -0.8], [tl + 0.36, -0.8], [tl + 0.5, 0.6]]), look: [-0.1, 0.75], spit: { len: 0.2 + 0.12 * sm(s / end), u: s * 0.5 } },
    mio: (a) => ({ yaw: 24, headYaw: tk(s, [[0, 14], [0.4, 26], [end, 30]]), roll: tk(s, [[0, -5], [0.3, 3], [did, 0], [tl, 4], [end, 6]]), pitch: tk(s, [[0, 8], [0.25, -4], [did, 0], [tl + 0.1, -5], [end, -6]]), expr: { from: "sniff", to: "ask", u: 0.45 * seg(s, did - 0.05, did + 0.15) }, look: tk(s, [[0.05, [0.2, 0.6]], [0.22, [0.85, -0.12]], [end, [0.9, -0.15]]]), lookAbs: true, talk: x.talk("L08", t), blink: bump(s, ve(x, "L08") + 0.04, ve(x, "L08") + 0.16) > 0.4 ? 1 : 0, tear: 0.6,
      hands: { R: { at: [a.x + (-0.16 - 0.14 * (1 - wipe) + 0.1 * down) * a.k, a.y + (0.27 + 1.25 * down) * a.k], pose: "fist", aim: [-1, -0.22 + 0.5 * down], el: [a.x + 0.72 * a.k, a.y + (0.62 + 0.75 * down) * a.k] } } }) });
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
  return { s, T, la, lm, big, b, b2, z: x.framing === "C" || x.shot === 11 ? 1.27 + 0.05 * sm(1 - (q.snap11 - t) / 0.9) : 1.02 + 0.07 * sm(prog * 1.4), jaw: 0.2,
    mio: { dx: to + 5 * b * lm, dy: -7 * b * lm, roll: tk(T, [[-0.3, 0], [0.1, 0], [0.24, 4], [a + 0.1, 4], [a + 0.5, 11]]) + 3 * b * lm, headYaw: tk(T, [[-0.25, 50], [0.05, 50], [0.2, 36], [a, 38], [a + 0.3, 40]]), pitch: tk(T, [[0.02, 0], [0.18, 12], [a, 12], [a + 0.25, -8]]) + 3 * b2 * lm, expr: { from: T < 0.05 ? "sniff" : { from: "sniff", to: "stopped", u: see }, to: "laugh", u: lm }, look: tk(T, [[-0.1, [0.9, -0.1]], [0.05, [0.9, -0.1]], [0.17, [0.5, 0.9]], [a - 0.06, [0.5, 0.9]], [a + 0.06, [0.9, -0.1]]]), lookAbs: true, tremble: 0.25 * lm, talk: lm > 0.5 ? 0.35 + 0.35 * b : 0 },
    yui: { dx: -to * 1.15 - 6 * b2 * la + 16 * bump(T, no - 0.02, no + 0.3), dy: -8 * b2 * la - 12 * bump(T, no - 0.04, no + 0.26), roll: tk(T, [[-0.25, 0], [no, 6], [no + 0.18, 0], [a, 0], [a + 0.4, -13]]) - 3.4 * b2 * la, headYaw: tk(T, [[-0.25, -42], [no + 0.06, -26], [0.24, -40], [a, -36], [a + 0.3, -40]]), pitch: tk(T, [[0.1, -4], [0.24, 13], [a - 0.05, 13], [a + 0.2, -9]]) - 3 * b * la, expr: { from: "caught", to: "laugh", u: la }, look: tk(T, [[no - 0.1, [-0.9, 0.1]], [no, [0.7, -0.4]], [0.1, [-0.2, 0]], [0.2, [-0.5, 0.95]], [a, [-0.5, 0.95]]]), lookAbs: true, talk: T < a ? x.talk("L09", t) : 0.35 + 0.35 * b2, tremble: 0.25 * la },
    kk: { laugh: seg(T, a + 0.3, a + 1.0) * (0.72 + 0.28 * big), beat, tilt: tk(T, [[-0.24, 10], [0, 0], [a, 0], [a + 0.25, -5]]), dy: 10 * seg(T, a, a + 0.8), earL: 0.5 * la, earR: 0.5 * la } };
}
// 10: A the answer and the laugh | C nearer, the jaw at its widest between them: they have not noticed
SHOT[10] = (t, x) => {
  const L = laugh10(t, x), q = x.cue;
  return sideF({ t, coin: x.coin, candle: x.candle, scratch: [WAYS.yes, KC.way(S.gate, x.coin)], under: glow(545, 1080, 760, 560, M.wallL, 0.5) + glow(545, 1150, 700, 520, E.pool, 0.1 + 0.26 * L.la), mio: L.mio, yui: L.yui, kk: L.kk, z: L.z, p: CS, d: [0, 4 * hit(t, q.scrape10[1], 0.2) * Math.sin(t * 80)], over: () => glow(545, 1230, 620, 460, E.pool, 0.1 + 0.16 * L.la) });
};
// 11 A: SNAP
function snapF(t, x) {
  const q = x.cue, T = t - q.snap11, L = laugh10(Math.min(t, q.snap11), x), k = clamp(T / (2 / FPS) + 0.5), A = T >= 0, end = x.f1 - q.snap11, blow = A ? 1 - 0.45 * seg(T, 0.15, end) : 0, back = snap(T, 0, 0.1), pull = rush(T, end - 0.2, end + 0.06, 2) * 0.8;
  if (!A) return sideF({ t, coin: x.coin, candle: x.candle, scratch: [WAYS.yes, KC.way(S.gate, S.yes)], under: glow(545, 1080, 760, 560, M.wallL, 0.5) + glow(545, 1150, 700, 520, E.pool, 0.36), mio: L.mio, yui: L.yui, kk: L.kk, z: L.z, p: CS, over: () => glow(545, 1230, 620, 460, E.pool, 0.26) });
  const tr = Math.sin(t * 61) * 0.8, sh = quake(T, 0, 15, 0.42), eye = seg(T, end - 0.3, end - 0.18), look = (d) => [lerp(d * 0.85, d * 0.45, eye), lerp(-0.55, 0.95, eye)];
  return sideF({ t, coin: x.coin, candle: x.candle, room: { flat: 1 - 0.35 * seg(T, 0.2, end), dir: -1, draught: 1, flick: T < 0.05 ? 0.1 : T < 0.1 ? 0.5 : null }, scratch: [WAYS.yes, KC.way(S.gate, S.yes)],
    under: glow(545, 1000, 760, 620, M.paneL, 0.3 * seg(T, 0.03, 0.12)),
    mio: { dx: lerp(L.mio.dx, -34, back) + tr + 90 * pull, dy: lerp(L.mio.dy, 18, back) + 70 * pull, roll: lerp(L.mio.roll, -13, back), headYaw: lerp(L.mio.headYaw, 34, back), pitch: lerp(L.mio.pitch, -10, back) + 12 * eye, expr: { from: "laugh", to: "shock", u: clamp(T / 0.05 + 0.4) }, look: look(1), lookAbs: true, tremble: 0.9, idle: 0, talk: 0, lean: 26 * pull },
    yui: { dx: lerp(L.yui.dx, 40, back) - tr - 90 * pull, dy: lerp(L.yui.dy, 14, back) + 70 * pull, roll: lerp(L.yui.roll, 14, back), headYaw: lerp(L.yui.headYaw, -30, back), pitch: lerp(L.yui.pitch, -10, back) + 12 * eye, expr: { from: "laugh", to: "shock", u: clamp(T / 0.05 + 0.4) }, look: look(-1), lookAbs: true, tremble: 0.9, idle: 0, talk: 0, lean: -26 * pull },
    kk: { ...L.kk, laugh: L.kk.laugh, snap: k, blow, z: 1 + 0.16 * k, dy: 10 + 46 * k - 14 * seg(T, 0.12, end), dx: -14 * k, tilt: lerp(L.kk.tilt, -3, k), drops: clamp(T / 0.42), light: 1 },
    over: (kk) => { const p = kk.at.teeth; return crack(p[0], p[1], 60, 210, clamp((T + 0.034) / 0.15), 15) + glow(p[0], p[1] + 40, 420, 420, E.moonL, 0.42 * hit(T, 0, 0.16)); },
    z: L.z + 0.1 * snap(T, -0.034, 0.05) - 0.03 * seg(T, 0.1, end), p: CS, d: [sh[0], sh[1] + 10 * k] });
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
// hot wax as a clear film (the same glaze as KC.coin's): P = points round the shape (or a ready path d), b = its thick bright edge in px, hi = [[x, y], ..] long wet lights
const waxFilm = (P, b, hi = [], a = 1) => { const d = typeof P === "string" ? P : smoothD(P), id = KL.uid("wf"), amb = mix(M.wax, M.coinL, 0.24), ivo = mix(M.wax, M.waxL, 0.7), dk = mix(M.waxD, M.coinD, 0.45), lc = mix(INK, M.coinD, 0.35);
  return `<g opacity="${r1(a * 10) / 10}"><path d="${d}" fill="${M.coinD}" opacity=".5" transform="translate(${r1(b * 0.45)} ${r1(b * 0.7)})"/><path d="${d}" fill="${amb}" opacity=".58"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" fill="none"><path d="${d}" stroke="${ivo}" stroke-width="${r1(b * 3.6)}" opacity=".4"/><path d="${d}" stroke="${ivo}" stroke-width="${r1(b * 1.7)}" opacity=".85"/><path d="${d}" stroke="${dk}" stroke-width="${r1(b * 0.5)}" opacity=".5" transform="translate(${r1(-b * 0.7)} ${r1(-b * 0.7)})"/></g><path d="${d}" fill="none" stroke="${lc}" stroke-width="${r1(Math.max(1.8, b * 0.42))}" opacity=".85"/>` + hi.map((L) => strokeIn(L, b * 0.95, { col: E.glint, a: 0.35, b: 0.4 })).join("") + "</g>"; };
// the ONE film of 11B / 12A, px round the coin's middle (coin rx 370, ry 237): out of the leaning candle, over the coin, tongues with round fronts to both fingertips and over the rim. u 0..1 it finds the coin, a and b 0..1 = the two waves. [first wave, second wave]
const FILM = [[[-505, -205]], [[-440, -168]], [[-350, -150], [-350, -164]], [[-250, -166], [-236, -196]], [[-150, -160], [-96, -214]], [[-60, -122], [50, -212]], [[6, -74], [168, -176]], [[70, -66], [258, -112]], [[136, -34], [296, -40]], [[142, 12], [262, 24]], [[96, 44], [192, 62]], [[40, 42], [160, 104]], [[8, 44], [166, 176]], [[2, 52], [172, 262]], [[-4, 60], [160, 316]], [[-12, 64], [132, 330]], [[-20, 60], [108, 310]], [[-24, 56], [104, 240]], [[-26, 60], [92, 180]], [[-20, 78], [48, 154]], [[-16, 118], [4, 158]], [[-50, 152], [-48, 176]], [[-104, 158], [-112, 176]], [[-148, 142], [-160, 172]], [[-176, 176], [-178, 208]], [[-184, 236], [-182, 276]], [[-206, 262], [-206, 308]], [[-232, 240], [-234, 284]], [[-238, 180], [-242, 212]], [[-258, 112], [-270, 128]], [[-322, 62], [-332, 78]], [[-392, 4], [-398, 14]], [[-470, -70]], [[-525, -120]]];
function film(u, a, b, t, w0 = 12) {
  if (u < 0.02) return ""; const S0 = [-452, -128], P = FILM.map(([A, B], i) => { const far = clamp((Math.hypot(A[0] - S0[0], A[1] - S0[1]) - 60) / 520), g1 = sm(a * 1.45 - 0.45 * far), v0 = [lerp(S0[0], A[0], lerp(far < 0.1 ? 1 : 0.1, far < 0.1 ? 1 : 0.52, u)), lerp(S0[1], A[1], lerp(far < 0.1 ? 1 : 0.1, far < 0.1 ? 1 : 0.52, u))], p = [lerp(v0[0], A[0], g1), lerp(v0[1], A[1], g1)], Bt = B ?? A, d2 = clamp(Math.hypot(Bt[0] - A[0], Bt[1] - A[1]) / 270), g2 = sm(b * 1.35 - 0.35 * d2); return [lerp(p[0], Bt[0], g2) + 1.8 * Math.sin(t * 5 + i * 2), lerp(p[1], Bt[1], g2) + 1.4 * Math.sin(t * 6 + i)]; });
  const q = (i, k = 0.1) => [lerp(P[i][0], -150, k), lerp(P[i][1], -10, k)], K = clamp(a * 1.6 - 0.4);
  return waxFilm(P, w0, [[q(1, 0.16), q(2, 0.2), q(3, 0.2), q(4, 0.2), q(5, 0.18)]].concat(K > 0.3 ? [[q(7, 0.13), q(8, 0.11), q(9, 0.13)], [q(28, 0.03), [P[27][0] + 14, P[27][1] - 10], [P[26][0] - 2, P[26][1] - 16]]] : []).concat(b > 0.5 ? [[[P[18][0] + 14, P[18][1]], [P[17][0] + 14, P[17][1]], [P[16][0] + 14, P[16][1] - 8]]] : []));
}
// 11 B: the tear, the ram, the claws; then the wax finds the coin
function tearF(t, x) {
  const q = x.cue, s = x.s, f = x.f0 - x.t0, S0 = s - f, a = q.tear11[0] - x.f0, b = q.tear11[1] - x.f0, end = x.f1 - x.f0, u = clamp((S0 - a) / (b - a)), R = quake(S0, b, 9, 0.5), pull = seg(S0, 0, b + 0.02), lean = tk(S0, [[b - 0.01, 0], [b + 0.05, 1], [b + 0.2, 0.55], [b + 0.34, 0.95], [b + 0.5, 0.7], [b + 0.62, 0.86], [end, 0.8]]), word = w(x, "L11", 4) - f, run = tk(S0, [[b + 0.12, 0], [b + 0.5, 0.45], [word, 0.55], [word + 0.45, 0.85], [end - 0.35, 0.9], [end, 1.1]]);
  const ck = seg(S0, a + 0.1, a + 0.62), tr = 3 + 2 * seg(S0, b, end);
  return topF({ t, coin: x.coin, lag: x.lag, candle: x.candle, room: { flat: 1 - 0.75 * seg(S0, b, b + 0.4), dir: 1, lean: 0.5 * lean, leanAng: -28, slop: 0 }, pull, heads: snap(S0, a + 0.02, b + 0.16), roll: 7 * hit(S0, b, 0.5) * Math.sin(S0 * 26) + 3 * Math.sin(S0 * 5), hx: 5 * Math.sin(S0 * 7), ang: 70 * u, wax: 0, scratch: [WAYS.yes, KC.way(S.gate, S.yes), KC.way(S.yes, x.coin)], claw: ck, crease: u * (1 - 0.6 * seg(S0, b, b + 0.5)),
    mio: { tremble: tr }, yui: { tremble: tr }, lamp: glow(560, 930, 760, 700, E.pool, 0.2),
    hand: S0 < a + 1.5 ? rake(t, ck, rush(S0, a + 0.72, a + 1.3, 1.7), seg(S0, 0, a + 0.12)) : "", run: G(film(clamp(run), 0, 0, t, 15), `translate(${r1(RAMP.x)} ${r1(RAMP.y)}) scale(${r1(RAMP.rx * 100 / 370) / 100} ${r1(RAMP.rx * 100 / 237) / 100})`) + crack(RAMP.x - RAMP.rx, RAMP.y, 30, 260, clamp((S0 - b + 0.01) / 0.2), 13, E.flameL, 4),
    over: glow(CAN[0] + 60, CAN[1], 520, 520, E.flameL, 0.1 + 0.45 * hit(S0, b, 0.25)), z: 1 + 0.05 * snap(S0, 0, b) + 0.05 * seg(S0, b, a + 1.1) + 0.55 * rush(S0, a + 1.0, end + 0.1, 2), p: [330, 940], d: [R[0] + 14 * (1 - snap(S0, 0, 0.12)), R[1]] });
}
SHOT[11] = (t, x) => (x.framing === "A" ? snapF(t, x) : tearF(t, x));

// =====================================================================================================================================
// MIO near, the ear (12B, 13, 14A)
// =====================================================================================================================================
function nearF(st) {
  const { t, coin } = st, v = "MIONEAR", R = KR.room(v, { t, candle: st.candle, ...(st.room ?? {}) }), k = st.kk ? KK.ear({ t, ...st.kk }) : { back: "", front: "" }, a = at(v, "mio");
  const m = P("mio", { ...a, t, ...st.mio, x: a.x + (st.mio.dx ?? 0), y: a.y + (st.mio.dy ?? 0), hands: { L: { at: on(v, coin, KC.LOOSE), tremble: 0.35 } } });
  return cam(R.back + glow(700, 860, 560, 640, M.paneL, st.lift ?? 0.4) + k.back + m.front + R.table + KC.paper(v, { t, claw: 1, scratch: [WAYS.yes, WAYS.ram] }).svg + KC.coin(v, coin, { ang: 70, wax: st.wax, cool: st.cool, t }).svg + other(v, "yui", coin, [0.5, 0.3], -148, [900, 2140], { k: 200, ky: 180 }) + m.hands + R.front + R.light + glow(560, 1240, 640, 620, E.pool, st.warm ?? 0.16) + k.front + (st.over ?? ""), st.z ?? 1, st.p ?? [600, 1040], st.d);
}
// 12 A: the coin lies on the red gate, the wax has set hard and dull round Mio's fingertip. A black claw hooks in under her finger and pulls, twice: the finger bends, the collar of wax breaks, the claw slips off. She is still on the coin, but her fingertip has come out of the collar and slid a small bit: it stands loose, near the rim (SLID). Only the viewer sees it; 25 finishes this way
KP.VIEWS.WAXGATE = { ...KP.VIEWS.WAXRAM, what: "WAXRAM over the red gate (v10)", paper: KP.VIEWS.WAXRAM.paper.map(([X, Y]) => [X - (S.gate[0] - KC.RAM[0]) * 4340, Y + (KC.RAM[1] - S.gate[1]) * 2184]) };
function waxF(t, x) {
  const V_ = "WAXGATE", s = x.s, end = x.f1 - x.t0, p1 = w(x, "L12", 2), p2 = w(x, "L12", 4), slip = Math.min(p2 + 0.5, end - 0.3), uv = x.coin, C = KP.coin(V_, uv);
  const come = snap(s, p1 - 0.42, p1 - 0.14), hold = seg(s, p1 - 0.2, p1 - 0.04), go = rush(s, slip, slip + 0.2, 1.5), back = s > slip ? s - slip : 0;
  const pull = s > slip ? 0 : tk(s, [[p1 - 0.04, 0], [p1 + 0.12, 0.8], [p1 + 0.2, 0.72], [p2 - 0.07, 0.28], [p2 + 0.12, 1], [slip, 1.12]]), F_ = pull * (Math.sin(t * 71) + 0.6 * Math.sin(t * 113 + 1)), ring = back ? Math.exp(-9 * back) * Math.sin(back * 52) : 0, e = Math.max(pull, back ? 1.1 * Math.exp(-back * 26) : 0), li = [-0.75, -0.55];
  const pt = (u, v) => KC.coinPt(V_, uv, [u, v]), A0 = [0.2, -0.06], SLID = [0.56, -0.46], sl = 0.62 * seg(s, p2 + 0.08, slip) ** 1.4 + 0.38 * seg(s, slip - 0.01, slip + 0.13), now = mixV(A0, SLID, sl), m0 = pt(...A0), m1 = pt(...now), late = seg(s, slip + 0.12, slip + 0.25), mt = [m1[0] + 10 * e * (1 - sl) + 1.6 * F_ + 2.4 * late * Math.sin(t * 63), m1[1] - 9 * e * (1 - sl) + 1.2 * F_ + 1.6 * late * Math.sin(t * 81)], y0 = pt(-0.2, 0.42), yt = [y0[0] + 2 * Math.sin(t * 57) * (0.6 + e), y0[1] + 1.5 * Math.sin(t * 73)];
  // Mio: the tip stays, everything behind it is dragged up and to the right
  const X = KH.armTo({ who: "mio", tip: mt, ang: 117 + 7 * e - 5 * ring + 0.5 * F_, k: 640 + 34 * e, ky: 600, from: [1010 + 60 * e + 90 * sl, -420], light: li, bend: 1.05 * e - 0.7 * ring - 0.18 * late, press: 1 - 0.6 * e, hot: 1, thumb: 0.5, back: 0.05, h1: 0.27, shadow: [22 + 14 * e, 26 + 34 * e, 0.36], log: { hand: { holds: "coin" } } });
  const Y = KH.armTo({ who: "yui", tip: yt, ang: -76, k: 540, ky: 530, from: [250, 2450], light: li, press: 1, hot: 1, thumb: 0.5, back: 0.05, shadow: [22, 26, 0.36], log: { hand: { holds: "coin" } } });
  // the claw: from the right over the paper, under her finger, its end comes up again on the far side
  const h = [X.at.T(0.76, 0)[0], X.at.T(0.76, 0)[1]], off = [900 * go + 620 * (1 - come), -250 * go + 60 * (1 - come)], cl = 1 - hold, H = (dx, dy, k = 1) => [h[0] + dx + off[0] * k, h[1] + dy + off[1] * k];
  const pts = [[1105 + 60 * e + off[0], 985 + off[1]], H(330, 92), H(150 + 50 * cl, 78 + 4 * cl), H(-18 + 104 * cl, 34 + 42 * cl), H(-112 + 86 * cl, -78 + 152 * cl)], wr = [1290 + 70 * e + 3 * F_ + off[0], 1060 - 10 * e + off[1]];
  const hand = blackHand({ wrist: wr, tips: [pts[4], [835 + 36 * e + off[0], 1250 + off[1]], [930 + 40 * e + off[0], 1385 + off[1]], [1085 + 40 * e + off[0], 1440 + off[1]]], pts: [pts], w: 116, palm: 200, bend: 0.2, t, warm: 0.55, rim: -1, seed: 5 }).svg, only = blackFinger({ from: pts[0], to: pts[4], pts, w: 116, t, warm: 0.55, rim: -1, seed: 5 }).svg;
  const L0 = X.at.T(0.4, 0.0), L1 = X.at.T(1.3, 0.0), nx = [L1[1] - L0[1], -(L1[0] - L0[0])], nl = Math.hypot(...nx), far = nx[0] > 0 ? -1 : 1, N = [nx[0] / nl * far * 900, nx[1] / nl * far * 900], N0 = [nx[0] / nl * far * 6, nx[1] / nl * far * 6], cid = KL.uid("hk"), above = go > 0 || hold < 0.3 ? "" : `<clipPath id="${cid}"><path d="${poly([[L0[0] + N0[0], L0[1] + N0[1]], [L1[0] + N0[0], L1[1] + N0[1]], [L1[0] + N[0], L1[1] + N[1]], [L0[0] + N[0], L0[1] + N[1]]])}"/></clipPath><g clip-path="url(#${cid})">${only}</g>`;
  const inHand = come > 0.01 && go < 1 ? hand : "", cs = come > 0.01 && go < 1 ? `<path d="${pathOf(ribbon(pts.map((p) => [p[0] + 26, p[1] + 52]), () => 52, { N: 24 }).outline(16))}" fill="${INK}" opacity=".42"/>` : "";
  // the wax has set round her fingertip: a hard dull collar, the back of it under the finger, its lip over the tip. Each pull of the claw cracks it a little more
  const C0 = [m0[0] + 9, m0[1] - 13], el = (d, k, q = 0) => [C0[0] + Math.cos(d * Math.PI / 180) * 98 * k * (1 + 0.045 * Math.sin(d * 0.07 + 1)), C0[1] + Math.sin(d * Math.PI / 180) * 70 * k * (1 + 0.04 * Math.sin(d * 0.06)) + q], arc = (d0, d1, k, q, n = 12) => Array.from({ length: n + 1 }, (_, i) => el(lerp(d0, d1, i / n), k, q)), wm = mix(M.wax, M.waxD, 0.1), wl = mix(M.wax, M.waxL, 0.6), wd = mix(M.waxD, M.coinD, 0.25), lc = mix(INK, M.coinD, 0.3);
  const chunk = `translate(${r1(30 * sl)} ${r1(20 * sl)}) rotate(${r1(13 * sl)} ${r1(C0[0] + 80)} ${r1(C0[1] + 20)})`, lip = smoothD([...arc(44, 214, 1, 0), ...arc(210, 47, 0.5, -3)]), lip2 = smoothD([...arc(-22, 40, 1, 0, 5), ...arc(37, -18, 0.5, -3, 5)]), mound = smoothD(arc(0, 340, 1, 0, 17)), open = 4 + 6 * e;
  const colB = `<path d="${mound}" fill="${INK}" opacity=".34" transform="translate(12 15)"/><path d="${mound}" fill="${wd}" stroke="${lc}" stroke-width="4.5"/><path d="${smoothD(arc(0, 340, 0.88, -3, 17))}" fill="${wm}"/>` + (sl > 0.02 ? `<path d="${smoothD(arc(0, 340, 0.53, -3, 17))}" fill="${mix(M.coinD, M.waxD, 0.3)}" stroke="${lc}" stroke-width="4"/><path d="${smoothD(arc(150, 330, 0.5, 3, 9).concat(arc(320, 160, 0.36, 5, 7)))}" fill="${INK}" opacity=".4"/>` : "");
  const c1 = snap(s, p1 + 0.02, p1 + 0.16), c2 = snap(s, p2 + 0.0, p2 + 0.16), CR = [[66, 0.62, c1, 1], [128, 0.8, c1, -1], [44, 1, c1, -1], [92, 1, c2, -1], [160, 0.95, c2, 1], [190, 0.6, c2, 1]].map(([d, l, u, g]) => { if (u < 0.05) return ""; const k = (v) => 0.5 + 0.52 * v * l * u, P = [el(d, k(0), -3), el(d + 7 * g, k(0.36), -2), el(d - 4 * g, k(0.66), 0), el(d + 5 * g, k(1), 0)]; return strokeIn(P.map(([p, q]) => [p + 4, q + 3]), 4.5, { col: M.waxL, a: 0.1, b: 0.8 }) + strokeIn(P, 5 + 2 * e, { col: mix(INK, M.coinD, 0.2), a: 0.05, b: 0.85 }); }).join("");
  const colF = `<g transform="${chunk}"><path d="${lip2}" fill="${wm}" stroke="${lc}" stroke-width="4.5" stroke-linejoin="round"/><path d="${smoothD([...arc(-14, 34, 0.92, -2, 5), ...arc(30, -8, 0.76, -3, 5)])}" fill="${wl}" opacity=".7"/></g><path d="${lip}" fill="${wm}" stroke="${lc}" stroke-width="4.5" stroke-linejoin="round"/><path d="${smoothD([...arc(50, 176, 0.99, -1), ...arc(168, 54, 0.84, 0)])}" fill="${wd}" opacity=".8"/><path d="${smoothD([...arc(112, 200, 0.8, -4, 8), ...arc(194, 118, 0.66, -4, 8)])}" fill="${wl}" opacity=".75"/>` + strokeIn(arc(50, 184, 0.5, -3), open, { col: mix(INK, M.coinD, 0.25), a: 0.15, b: 0.15, op: 0.85 }) + CR;
  // two crumbs jump off when it cracks
  const chip = [[p1 + 0.03, 128, -150, 120, 9], [p2 + 0.02, 92, -60, 190, 12], [p2 + 0.03, 160, -200, 140, 8]].map(([c, d, vx, vy, z], i) => { const q = s - c; if (q <= 0 || q > 0.5) return ""; const p = el(d, 1, 0), X0 = p[0] + vx * q * 1.8, Y0 = p[1] - vy * q * 2 + 900 * q * q, r = q * 700 + i * 50; return `<path transform="translate(${r1(X0)} ${r1(Y0)}) rotate(${r1(r)})" d="M${-z} ${-z * 0.5}L${z * 0.6} ${-z * 0.8}L${z} ${z * 0.4}L${-z * 0.4} ${z * 0.8}Z" fill="${wl}" stroke="${lc}" stroke-width="4" stroke-linejoin="round"/>`; }).join("");
  const jp = quake(s, slip, 11, 0.3), R = KR.room("WAX", { t, candle: x.candle });
  return cam(R.back + R.table + KC.paper(V_, { t, claw: 1, scratch: [WAYS.yes, WAYS.ram] }).svg + glow(C.x - 60, C.y, 900, 820, E.pool, 0.34) + G(KC.coin(V_, uv, { ang: 70, t, tilt: 1.2 * ring, wax: x.wax, cool: x.cool, groove: sl > 0.02 ? { from: [A0[0] + 0.1, A0[1] - 0.09], to: [now[0] - 0.04, now[1] + 0.03], w: 0.13 } : null }).svg, `translate(${r1(3 * e + 0.8 * F_)} ${r1(-2 * e)})`) + Y.sh + X.sh + colB + cs + inHand + X.svg + above + colF + chip + Y.svg + KH.tipWax((c, d) => Y.at.T(c, d), 560, 1, x.cool, t, 4) + R.light + glow(C.x - 380, C.y - 60, 560, 560, E.flameL, 0.16),
    1.02 + 0.08 * sm(s / end) + 0.03 * e, [600, 960], [jp[0] + 1.5 * F_, jp[1] + 46]);
}
function screamF(t, x) {
  const s = x.s, f = x.f0 - x.t0, S0 = s - f, end = x.f1 - x.f0, sis = w(x, "L12", 9) - f, can = w(x, "L12", 10) - f, sh = 0.78 * seg(S0, end - 0.66, end - 0.04), op = seg(S0, sis - 0.03, sis + 0.09), st = 1 - 0.8 * op, jig = [2.6 * st * Math.sin(t * 58), 2.2 * st * Math.sin(t * 73 + 1)], doubt = seg(S0, can - 0.05, can + 0.3);
  return nearF({ t, coin: x.coin, candle: x.candle, wax: x.wax, cool: x.cool, lift: 0.45, warm: 0.2,
    mio: { dx: jig[0], dy: jig[1] + 10 * bump(S0, 0, sis), roll: tk(S0, [[0, -6], [sis - 0.06, 3], [sis + 0.12, 0], [can + 0.35, -4], [end, -5]]) + 0.8 * st * Math.sin(t * 51), pitch: tk(S0, [[0, 14], [sis - 0.06, 17], [sis + 0.1, -2], [end, 2]]), expr: { from: "screamShut", to: { from: "shock", to: "hurt", u: 0.25 + 0.6 * doubt }, u: op }, look: [0, 0], lookAbs: true, blink: 0, tremble: 1 - 0.6 * op, tear: 1, sweat: 1 },
    over: (sh > 0 ? `<path d="${smoothD([[-320, 300], [-40 + 640 * sh, 330], [30 + 700 * sh, 600], [90 + 700 * sh, 860], [130 + 720 * sh, 1080], [40 + 640 * sh, 1190], [-100 + 560 * sh, 1240], [-420, 1400]])}" fill="${E.vig}" opacity="${r1(7.4 * clamp(sh * 2)) / 10}"/>` : "") + veil(E.vig, 0.14 * sh),
    z: 1.36 + 0.05 * sm(S0 / end) + 0.13 * seg(S0, sis - 0.04, sis + 0.3), p: [650, 1040], d: [-100, -30] });
}
SHOT[12] = (t, x) => (x.framing === "A" ? waxF(t, x) : screamF(t, x));
// 13: the muzzle on her ear; her lips begin to move with it
const murmur = (t) => clamp(0.26 + 0.34 * (0.5 + 0.5 * Math.sin(t * 37) * Math.sin(t * 11.3)) + 0.16 * Math.sin(t * 17));
SHOT[13] = (t, x) => {
  const s = x.s, e = cue(x, "ear13"), l = cue(x, "lips13"), end = x.d, touch = tk(s, [[0.02, -1.05], [e - 0.06, 0.93], [e + 0.06, 1]], (u) => sm(u) ** 0.9), fl = seg(s, e + 0.08, e + 0.25), lip = seg(s, l, l + 0.14), g = seg(s, e, e + 0.5), P = (s - e - 0.1) / 0.8, nr = seg(s, l + 0.15, end) ** 1.2;
  return nearF({ t, coin: x.coin, candle: x.candle, wax: x.wax, cool: x.cool, lift: 0.42,
    kk: { touch, flutter: fl, jaw: 0.14 + 0.1 * bump(s, e + 0.02, e + 0.3), dx: -70 * (1 - seg(s, 0, e)), dy: -60 * (1 - seg(s, 0, e)), earL: 0.3 * fl * Math.sin(t * 5), earR: 0.4 * fl, look: [0.4, 0.8] },
    mio: { roll: tk(s, [[0, 0], [e - 0.05, 2], [e + 0.12, 7], [l + 0.4, 4], [end - 0.3, 1], [end, -4]]), pitch: tk(s, [[0, 2], [e, 0], [end - 0.4, 0], [end, 7]]), headYaw: tk(s, [[0, 0], [e, 3], [end, 1]]), expr: { from: { from: "hurt", to: "frozen", u: seg(s, 0, 0.2) }, to: "glaze", u: seg(s, e + 0.1, e + 0.75) }, look: tk(s, [[0.04, [-0.1, 0.1]], [0.16, [-0.9, 0]], [e, [-0.9, 0.05]], [e + 0.6, [0, -0.05]], [end - 0.4, [0, -0.05]], [end, [-0.1, 0.4]]]), lookAbs: true, talk: lip * murmur(t), blink: 0, tear: 1, tremble: 0.3 * (1 - g), hairLift: { loose: false, x: 420, y: 1040, a: 0.4 + 0.75 * bump(P % 1, 0, 0.7) * (P > 0 ? 1 : 0) } },
    over: P > 0 ? KK.breathOf([432, 985], -72, P % 1, 250) + KK.breathOf([470, 1030], -38, (P + 0.45) % 1, 170) : "",
    z: 1.08 + 0.05 * seg(s, 0, e) + 0.05 * seg(s, e, l) + 0.18 * nr, p: [500, 1010], d: [30 * nr, -10 * nr] });      // ends on the first picture of 14: one ride to her lips
};
// 14 A: small, eyes on the coin;   B: Yui stops breathing
SHOT[14] = (t, x) => {
  const s = x.s, nv = w(x, "L14", "never"), f = x.f0 - x.t0, S0 = s - f;
  if (x.framing === "A") {
    const end = x.f1 - x.t0, off = seg(s, 0.1, 0.5);
    return nearF({ t, coin: x.coin, candle: x.candle, wax: x.wax, cool: x.cool, lift: 0.42,
      kk: { touch: 1 - 1.15 * off, jaw: 0.14 + 0.05 * off, tilt: -11 * seg(s, 0.5, 0.72), dx: -34 * off, dy: -14 * off, earR: tk(s, [[0.4, 0.2], [0.62, 1]]), earL: tk(s, [[0.5, 0], [0.72, 0.8]]), look: [0.5, 0.95], spit: { len: 0.22 * off, u: s * 0.6 } },
      mio: { roll: tk(s, [[0, -4], [0.3, -2], [end, 3]]), pitch: tk(s, [[0, 7], [0.4, 13], [end, 9]]), expr: { from: "glaze", to: "small", u: seg(s, 0, 0.45) }, look: tk(s, [[0, [-0.1, 0.4]], [0.2, [-0.45, 1]], [end - 0.4, [-0.45, 1]], [end - 0.18, [0.05, 0.25]]]), lookAbs: true, talk: 0.62 * x.talk("L14", t), tear: 1, tremble: 0.2, hairLift: { loose: false, x: 420, y: 1040, a: 0.35 * (1 - off) } },
      z: 1.36 + 0.08 * sm(s / end), p: [500, 1010], d: [30, -10] });
  }
  const end = x.f1 - x.f0, lid = bump(S0, 0.42, 0.56) * 0.5 + bump(S0, 0.62, 0.72) * 0.35;
  return yuiF({ t, loose: 1, coin: x.coin, candle: x.candle, wax: x.wax, cool: x.cool, claw: 1, lift: 0.5, lc: M.paneL, warm: 0.16, scratch: [WAYS.yes, WAYS.ram],
    yui: { headYaw: tk(S0, [[0, -6], [0.2, -3], [end, 0]]), yaw: -2, pitch: tk(S0, [[0, 5], [0.14, -3], [end - 0.35, -2], [end, 5]]), roll: tk(S0, [[0, 3], [0.2, 0]]), expr: { from: "pretend", to: "notBreathing", u: snap(S0, 0.02, 0.2) }, idle: 1 - seg(S0, 0, 0.1) || 0, blink: lid, look: tk(S0, [[0, [-0.6, 0.45]], [end - 0.34, [-0.6, 0.45]], [end - 0.16, [0.1, 0.95]]]), lookAbs: true, talk: 0 },
    mio: { talk: 0.6 * x.talk("L14", t) }, z: 1.35 + 0.07 * sm(S0 / end), p: [590, 860], d: [-40, 60] });
};

// 15: one long scrape from the gate to YES. The wax that glued it to the gate is drawn out into threads and snaps; the camera goes with the coin until the word fills the picture
const stuck = (s, K, v, col) => strokeIn(K, v + 7, { col: INK, a: 0.25, b: 0.25, op: 0.75 }) + strokeIn(K, v, { col, a: 0.25, b: 0.25 });      // one thread of wax with its ink line
SHOT[15] = (t, x) => {
  const s = x.s, a = cue(x, "scrape15", 0), b = cue(x, "scrape15", 1), u = clamp((s - a) / (b - a)), e = sm((s - 0.0) / (b * 0.96)), c = KP.coin("TOPWIDE", x.coin), g = KP.coin("TOPWIDE", S.gate), z = lerp(2.1, 1.5, e), C = mixV([g.x - 20, g.y + 50], [700, 905], e), d = [540 - C[0], 940 - C[1]], fr = [0.22, 0.46, 0.32];
  const Y0 = KP.coin("TOPWIDE", S.yes), L = Math.hypot(Y0.x - g.x, Y0.y - g.y), D = [(Y0.x - g.x) / L, (Y0.y - g.y) / L], N = [-D[1], D[0]], lin = mix(M.wax, M.waxL, 0.5), pl = (o, f, n) => [o[0] + D[0] * f + N[0] * n, o[1] + D[1] * f + N[1] * n];
  let th = ""; fr.forEach((q, i) => { const n = (i - 1) * 26, A = pl([g.x, g.y], g.rx * (0.5 - 0.1 * Math.abs(i - 1)), n), B = pl([c.x, c.y], -c.rx * (0.94 - 0.12 * Math.abs(i - 1)), n * 0.95), k = u / q, v = sm((k - 1) * 3.5), sag = 10 * (i % 2 ? 1 : -1) * Math.sin(k * 2); if ((B[0] - A[0]) * D[0] + (B[1] - A[1]) * D[1] < 16) return;
    th += k < 1 ? stuck(s, [A, [(A[0] + B[0]) / 2 + N[0] * sag, (A[1] + B[1]) / 2 + N[1] * sag], B], lerp(12, 3, k), lin) : stuck(s, [A, pl(A, lerp(40, 17 + 5 * i, v), sag * v)], 5, lin); });
  const ring = u < 0.01 ? "" : KC.waxOn("TOPWIDE", [[S.gate[0] - 0.004, S.gate[1] - 0.004, 0.046], [S.gate[0] - 0.066, S.gate[1] + 0.05, 0.012]], { cool: 1, t });
  const sh = quake(s, b, 4, 0.25), done = seg(s, b, x.d);
  return topF({ t, coin: x.coin, lag: x.lag, candle: x.candle, room: { lean: 0.4, leanAng: -28 }, pull: 0.55 * (1 - clamp(s / b)), heads: 0, ang: 70 - 60 * u, wax: x.wax, fwax: 0.6, cool: x.cool, claw: 1, scratch: [WAYS.yes, WAYS.ram, KC.way(S.gate, x.coin)], crease: 0.8 * u * (1 - 0.5 * done), mio: { tremble: 3, tip: KC.looseTop(x.coin) }, yui: { tremble: 3 }, under: ring, mid: th, hand: KC.strike("TOPWIDE", t, x.cue.mark[2], 2), lamp: glow(lerp(560, 700, e), 900, 760, 660, E.pool, 0.3),
    over: glow(c.x, c.y - 30, 420, 420, E.flameL, 0.13 + 0.12 * done), z: z + 0.03 * done, p: C, d: [d[0] + sh[0], d[1] + sh[1]] });
};

// =====================================================================================================================================
// 16: honest shock. She stares at the YES, her breath stops, nothing in her face moves; at look16 her eyes go to Mio, the head comes after: what does this do to her?
// =====================================================================================================================================
const STARE = { name: "shock", open: 1.3, low: -0.1, bi: 0.05, bo: 0.004, mo: 0.062, mr: 0.35, ms: -0.18, mw: 0.7, te: 0.2, iris: 0.76, tr: 0, bl: 0.2, band: 0.6 }, FORHER = { name: "beg", open: 1.16, low: 0.04, bi: 0.082, bo: -0.024, kn: 0.6, mo: 0.034, te: 0.2, ms: -0.42, mw: 0.78, tear: 0.3, tr: 0.35, lq: 0.6, iris: 0.98, band: 0.45 };
SHOT[16] = (t, x) => {
  const s = x.s, lk = cue(x, "look16"), end = x.d, v = "YUIFACE", R = KR.room(v, { t, candle: x.candle }), a = at(v, "yui"), br = Math.sin(t * 9.1) * Math.sin(t * 5.3), gasp = snap(s, 0.02, 0.2), her = seg(s, lk + 0.02, lk + 0.3), air = rush(s, end - 0.2, end, 1.4);
  const y = P("yui", { ...a, t, idle: 0, x: a.x - 16 * her, y: a.y - 12 * gasp + 14 * her, k: a.k * (1 + 0.012 * her), yaw: -3 - 3 * her, headYaw: tk(s, [[0, -4], [0.18, 0], [lk + 0.05, 0], [lk + 0.32, -13], [end, -14]]), pitch: tk(s, [[0, 6], [0.18, 3], [lk, 4], [lk + 0.3, 1], [end, -1]]), roll: tk(s, [[0, 2], [0.2, 0], [lk + 0.05, 0], [lk + 0.4, -4], [end, -5]]), expr: { from: { from: "notBreathing", to: STARE, u: gasp }, to: FORHER, u: seg(s, lk + 0.03, lk + 0.26) }, blink: 0, look: tk(s, [[0.0, [-0.12, 0.55]], [0.1, [-0.12, 0.95]], [lk - 0.02, [-0.12, 0.95]], [lk + 0.08, [-0.85, 0.3]], [end, [-0.85, 0.3]]]), lookAbs: true, talk: 0.3 * air, tear: 0.3 + 0.2 * her, tremble: 0.3 * her, sweat: 0.4 });
  return cam(R.back + glow(620, 900, 640, 800, M.paneL, 0.42) + y.front + R.table + y.hands + R.front + R.light + glow(720 + 26 * br, 1330, 780, 760, E.pool, 0.24 + 0.09 * br) + glow(330, 700, 420, 560, E.vig, 0.2 - 0.1 * br, "multiply"), 1 + 0.05 * sm(s / end) + 0.02 * her, [540, 930]);
};
// 17: she leans over to her sister and begs her to believe it. Not loud. Her eyes never leave Mio, her hand comes over the paper to her and stops short
const PLEA = { name: "beg", open: 1.14, low: 0.08, bi: 0.082, bo: -0.026, kn: 0.55, mo: 0.05, te: 0.7, ms: -0.5, mw: 0.92, tear: 0.6, tr: 0.45, lq: 0.8, iris: 1.02, bl: 0.6, band: 0.4 };
SHOT[17] = (t, x) => {
  const s = x.s, mio = w(x, "L15", 3), th2 = w(x, "L15", 4), l1 = w(x, "L15", 2), l2_ = w(x, "L15", 6), ve_ = ve(x, "L15"), end = x.d, a = at("YUI", "yui"), into = tk(s, [[0, 0.1], [0.5, 0.85], [mio - 0.08, 0.9], [mio + 0.3, 1.5], [end, 1.65]]), no = 4.5 * (Math.sin((s - l1) * 13) * bump(s, l1 - 0.1, l1 + 0.42) + Math.sin((s - th2) * 13) * bump(s, th2, l2_ + 0.2)), near = seg(s, mio - 0.1, mio + 0.35);
  const dart = 0.1 * Math.sign(Math.sin(s * 7.3 + 1)) * Math.min(1, 6 * Math.abs(Math.sin(s * 7.3 + 1)));      // from one of Mio's eyes to the other
  return yuiF({ t, loose: 1, coin: x.coin, candle: x.candle, wax: x.wax, cool: x.cool, claw: 1, lift: 0.5, lc: M.paneL, warm: 0.22, scratch: [WAYS.yes, WAYS.ram, KC.way(S.gate, S.yes)],
    yui: { ...a, k: a.k + 30 * into, y: a.y + 30 * into, x: a.x - 42 * into, yaw: -4, headYaw: -8 - 4 * near + no, roll: tk(s, [[0, -3], [0.5, -5], [mio - 0.05, -4], [mio + 0.3, -9], [end, -10]]), pitch: tk(s, [[0, 3], [0.4, -3], [mio, -2], [mio + 0.3, -6], [end, -4]]) + 2 * x.talk("L15", t), lean: -7 * into, expr: { from: FORHER, to: PLEA, u: seg(s, 0, 0.2) }, look: [-0.66 + dart, 0.4], lookAbs: true, talk: 0.8 * x.talk("L15", t), blink: 0, tear: 0.5 + 0.5 * seg(s, mio + 0.2, ve_), sweat: 0.4, tremble: 0.35,
      hands: { R: { at: [tk(s, [[0.05, 806], [0.6, 762], [mio - 0.05, 758], [mio + 0.42, 716], [end, 706]]), tk(s, [[0.05, 1420], [0.6, 1444], [mio - 0.05, 1446], [mio + 0.42, 1476], [end, 1482]])], pose: "spread", aim: [-1, 0.25], el: [1040, 1400], kh: 0.86 } } },
    mio: { x: 40 + 52 * into, y: 1330 - 40 * into, roll: tk(s, [[0, 0], [0.4, -3], [mio, -3], [mio + 0.4, 2], [end, 3]]) }, z: 1.05 + 0.12 * seg(s, 0, 0.6) + 0.05 * near + 0.03 * (s / end), p: [540, 930] });
};

export const kit = { yuiF, topF, skullShadow, film, waxFilm, glow, veil, quake, tk, seg, snap, rush, bump, hit, w, wt, ve, cue, on, cam, G, WAYS, CAN, RAMP };
export const HAS = Object.keys(SHOT).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }

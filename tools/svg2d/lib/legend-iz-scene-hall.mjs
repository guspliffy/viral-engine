// Izanami: SCENES OF THE HALL (shots 13-19) and the three quiet ones (24, 26, 27). Composer SB (Opus 5.6), 22 Dec 2026. SHOT-SPEC.md = what moves when; the numbers of DESIGN-CHECK.md = where people stand.
// The board calls draw(shot, t, x). One function per view; every number is a keyed state on x.cues / x.word / x.t0. Pure functions of t.
//   K(t, [[t0, v0], [t1, v1], ...]) keyed value (number or list), soft in and out.   ex(t, [[0, "a"], [t1, "b", dur], ...]) expression that changes at t1 over dur.
//   The one flame: its foot (fx, fy) gives the light to everybody; the pool burns down from shot 13 to 18 (dying(t)). In 16 and 17 it is HIS HAND that carries the light round her; in 18 the light steps back with his foot.
import * as IZ from "./legend-iz-look.mjs";
import * as IP from "./legend-iz-plan.mjs";
import * as IU from "./legend-iz-under.mjs";
import * as IL from "./legend-iz-light.mjs";
import * as IM from "./legend-iz-mouth.mjs";
import { him } from "./folklore/cast/iz-him.mjs";
import { izanami } from "./folklore/cast/iz-izanami.mjs";
import { crowd } from "./folklore/cast/iz-hag-crowd.mjs";
import * as HA from "./folklore/cast/iz-hands.mjs";
import * as HE from "./folklore/cast/iz-held.mjs";
const { M, E, lerp, clamp, uid, mix } = IZ;
export const SHOTS = [13, 14, 15, 16, 17, 18, 19, 24, 26, 27];

// ---------------------------------------------------------------- the tools
const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, F = 1 / 30;
const mixv = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
const K = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return mixv(k[i - 1][1], k[i][1], ss((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };
const over = (t, a, d) => ss((t - a) / d), pulse = (t, a, up, hold, dn) => over(t, a, up) * (1 - over(t, a + up + hold, dn));
const settle = (t, a, amp = 1, f = 1.6, d = 3.2) => (t < a ? 0 : amp * Math.sin((t - a) * Math.PI * 2 * f) * Math.exp(-(t - a) * d));      // one small overshoot after something lands
const ex = (t, k) => { let i = 0; while (i + 1 < k.length && t >= k[i + 1][0]) i++; if (!i) return k[0][1]; const u = clamp((t - k[i][0]) / (k[i][2] ?? .3)); return u >= 1 ? k[i][1] : { from: k[i - 1][1], to: k[i][1], u }; };
const wink = (t, a, d = .3) => pulse(t, a, d * .36, d * .1, d * .54);
const all = (f) => (f.back ?? "") + (f.front ?? "") + (f.hands ?? ""), g = (tf, s) => `<g transform="${tf}">${s}</g>`;
const dying = (t) => clamp((t - 34.4) / (51.3 - 34.4)) * .9;
const fl = (from) => ({ kind: "flame", from, a: 1 }), BLUE = { kind: "blue" }, DAY = { kind: "day" };
const place = (U, P, t, mid) => { const L = IL.pool({ ...P, t }); return U.back + L.floor + U.mid + mid + U.front + L.dark + L.screen; };
const torch = (x, y, size, t, o = {}) => { const a = HE.tooth({ x, y, size, len: o.len ?? .85, glow: 1, ang: o.ang ?? 0 }), b = HE.toothFlame({ x: a.at.tip[0], y: a.at.tip[1], size: o.flame ?? size, t, breath: o.breath ?? 0, dying: o.dying ?? 0 }); return { svg: a.svg + b.svg, light: b.at.light, tip: a.at.tip }; };
// his right hand alone, with the tooth: it comes into the picture from below
const hisHand = (from, grip, k, t, size, o = {}) => { const T = torch(grip[0], grip[1], size, t, o), a = HA.limb("pinch", { from, grip, k, size: "man", sleeve: "tunic", cord: true, light: fl(T.light), bend: o.bend ?? 1, side: o.side ?? 1, owner: "him.R", ...(o.arm ?? {}) }); return { svg: a.under + T.svg + a.over + a.sleeve, light: T.light, at: a.at }; };

// ---------------------------------------------------------------- 13 HALL
function hall(t, x) {
  const C = x.cues, n = C.nod, say = x.LINE.L10.at, U = IU.under("HALL", t, { nod: K(t, [[n, 0], [n + .42, 1], [n + .62, 1], [n + 1.3, .12]]), dust: K(t, [[n + .1, 0], [n + .45, 1.4], [n + 1.1, 1.1], [n + 2.3, .35]]) });
  const la = K(t, [[say - .12, 0], [say + .22, 1], [36.35, 1], [36.8, .45]]), rise = K(t, [[36.3, 0], [37.25, .5]]), P = { ...IP.poolAt("HALL"), x: 400, y: 1385, r: 760, dying: dying(t) };
  const z = izanami("kneelBack", { x: 600, y: 1560, k: 140, t, laugh: la, rise, light: fl([400, 1400]), lean: K(t, [[n, 0], [n + .4, -.03], [say, .02], [say + .3, -.05]]), head: { yaw: K(t, [[35.55, 180], [36.05, 214], [36.5, 214], [36.8, 196]]), pitch: K(t, [[n, 0], [n + .4, 10], [say + .1, 10], [say + .35, -8], [35.7, 2]]), expr: "joy" } });
  const T = torch(400, 1405, 62, t, { len: .92 }), h = him("stand", { headAt: [245 + K(t, [[34.4, 0], [36.9, 8]]), 1335 + K(t, [[say + .1, 0], [say + .45, 5], [say + .8, 0]])], k: 230, t, light: fl(T.light), eyes: "see", head: { yaw: K(t, [[34.4, 166], [35.1, 164], [35.5, 150]]), pitch: K(t, [[34.4, -10], [35.15, -10], [35.55, 5]]), roll: K(t, [[35.3, 0], [35.8, 5]]) }, armR: { grip: [400, 1405], hand: "pinch" } });
  return g(IP.cam({ z: lerp(1.0, 1.075, ss(x.u * .85 + .05)), at: [560, 1080] }), place(U, P, t, all(z) + h.back + h.front + T.svg + h.hands));
}

// ---------------------------------------------------------------- 14 HANDS
function handsA(t, x) {
  const m = x.cues.handsMeet, U = IU.under("HANDS.A", t, {}), hold = settle(t, m, 9), w = [600 + 30 * over(t, m + .08, .35) * 0, 1170 + hold], z0 = K(t, [[36.9, 0], [m - .2, 1]]);
  const T = torch(480, 1000, 80, t, { len: .88, dying: .25 * dying(t) }), L = fl(T.light), look = K(t, [[37.0, [.6, -.1]], [37.25, [.5, .7]], [m + .1, [.5, .75]], [m + .35, [.8, -.05]]]);
  const z = izanami("turnedAway", { x: 830, y: 640, k: 350, t, light: L, veil: K(t, [[36.8, .55], [37.3, 1]]), lean: K(t, [[36.9, .05], [37.6, -.01], [m + .3, -.03]]), armR: { to: [lerp(745, w[0], z0), lerp(1290, w[1], z0) - 40 * Math.sin(z0 * Math.PI)], hand: "relax" }, head: { expr: "smile", yaw: 140 + K(t, [[37.4, 0], [37.8, 7], [38.4, 2], [38.7, 6]]), roll: K(t, [[37.4, 0], [38.2, -4]]) } });
  const h = him("take", { x: 215 + K(t, [[36.9, -14], [m, 6]]), y: 730, k: 360, t, light: L, eyes: "see", head: { yaw: K(t, [[36.9, 42], [37.35, 50], [m + .15, 50], [m + .5, 44]]), pitch: K(t, [[37.1, -2], [37.45, 9], [m + .2, 9], [m + .5, -3]]), expr: ex(t, [[0, "longing"], [m + .05, "touched", .35]]), look, tears: .3 }, armR: { to: [lerp(170, 350, K(t, [[37.35, 0], [m, 1]])), lerp(1390, 1250, K(t, [[37.35, 0], [m, 1]])) + hold], hand: "open", ang: K(t, [[37.4, 18], [m, -12]]), z: "split" }, armL: { grip: [480, 1000], hand: "pinch" } });
  return g(IP.cam({ z: K(t, [[36.7, 1.01], [38.7, 1.085]]), at: [500, 1130] }), place(U, { ...IP.poolAt("HANDS"), x: 480, y: 960, r: 700, dying: dying(t) }, t, z.back + z.front + h.back + T.svg + h.front + z.hands + h.hands));
}
function handsB(t, x) {
  const near = K(t, [[39.05, 0], [39.3, .45], [39.55, .45], [39.85, 1]]), fk = pulse(t, 39.1, .1, .06, .3) + .6 * pulse(t, 39.62, .08, .04, .25), P = { x: 530, y: 1160, r: 520, dying: clamp(dying(t) * .6 + .5 * fk + .15 * near) }, U = IU.under("HANDS.B", t, { light: { x: 530, y: 1160, r: 420 } });
  const T = torch(492, 1085, 34, t, { len: .8, dying: .35 * fk }), L = fl(T.light), c = crowd("rim", { t, x: 530, y: 1130, r: 395, near, count: 9, scale: 1.12, light: L });
  const z = izanami("turnedAway", { whole: true, x: 650, y: 1440, k: 98, t, light: L, armR: { to: [570, 960], hand: "relax" }, head: { yaw: 140 } }), h = him("take", { x: 430, y: 915, k: 114, t, light: L, eyes: "see", head: { yaw: 50, expr: ex(t, [[0, "touched"], [39.2, "longing", .3]]), look: [.8, 0] }, armR: { to: [506, 985], hand: "open", ang: -12, z: "split" }, armL: { grip: [492, 1085], hand: "pinch" } });
  return g(IP.cam({ z: K(t, [[38.5, 1.24], [40.4, 1.17]]), at: [540, 1130], d: [0, 40] }), place(U, P, t, c.back + z.back + z.front + h.back + T.svg + h.front + z.hands + h.hands + c.front));
}

// ---------------------------------------------------------------- 15 LIPS
function lips(t, x) {
  const [a, b] = x.cues.flameUp, say = x.LINE.L12.at, u = K(t, [[a - .1, 0], [b - .08, 1]]), U = IU.under("LIPS", t, {}), gr = [lerp(690, 668, u), lerp(1480, 1178, u) + settle(t, b - .08, 8) + K(t, [[say + .1, 0], [say + .6, 34]])], br = K(t, [[b - .02, 0], [b + .12, .34], [b + .45, 0]]);
  const T = torch(gr[0], gr[1], 118, t, { len: .74, breath: br }), L = fl(T.light);
  const h = him("blow", { x: 415, y: 900, k: 600, t, light: L, eyes: "see", lean: K(t, [[a, 0], [b, 1.5], [say + .2, 0]]), head: { yaw: K(t, [[a, 32], [b, 38], [b + .1, 38], [b + .4, 43]]), pitch: K(t, [[a, 6], [b, 5], [b + .1, 5], [b + .45, -3]]), roll: K(t, [[b, 0], [say + .5, 4]]), expr: ex(t, [[0, "longing"], [a + .12, "blow", .36], [b - .06, "longing", .3]]), look: K(t, [[a - .05, [.35, .8]], [a + .2, [.55, .9]], [b - .16, [.55, .9]], [b - .04, [1, .05]], [42.0, [1, -.1]]]), talk: x.talk("L12", t), blink: wink(t, a + .02, .26) }, armR: { grip: gr, hand: "pinch" }, armL: null });
  const z = izanami("turnedAway", { x: 1120, y: 620, k: 480, t, light: L, veil: 1, armR: { to: [960, 1560], hand: "relax" }, lean: .02 * Math.sin(t * .9), head: { yaw: 150 } });
  return g(IP.cam({ z: K(t, [[40.2, 1.0], [42.5, 1.07]]), at: [500, 980] }), place(U, { x: T.light[0], y: T.light[1], r: 760, dying: dying(t) }, t, z.back + z.front + h.back + h.front + T.svg + h.hands));
}

// ---------------------------------------------------------------- 16 TURN
const turnHead = (t, x) => { const [a, b] = x.cues.shake, sh = t < a ? 0 : Math.sin((t - a) * Math.PI * 2 / .62) * Math.exp(-Math.max(0, t - a - .35) * 1.9) * over(t, a, .14); return { yaw: K(t, [[42.33, 40], [43.0, 24], [44.3, 20]]) - 8 * sh, roll: 1.6 * sh + K(t, [[42.4, 5], [43.1, 0], [44.2, 0], [44.7, -4]]), dx: -13 * sh, pitch: K(t, [[42.4, 9], [42.9, 1], [44.15, 1], [44.55, 9]]) }; };
function turn(t, x) {
  const [r0, r1] = x.cues.roundHer, U = IU.under("TURN", t, {}), q = K(t, [[r0 - .3, 0], [r1 - .35, 1]]), gr = [lerp(1260, 965, q), lerp(1600, 1520, q) + 5 * Math.sin(t * 2.1)];
  const T = hisHand([1330, 2060], gr, 430, t, 112, { len: .66, bend: -1, side: -1 }), H = turnHead(t, x), px = (s) => { const h = turnHead(s, x); return { x: 560 + h.dx, y: 860, roll: h.roll }; };
  const z = izanami("sleeve", { x: 560 + H.dx, y: 860, k: 620, t, sink: K(t, [[42.7, .2], [43.5, .3], [44.1, .32], [44.95, .74]]), light: fl(T.light), head: { yaw: H.yaw, roll: H.roll, pitch: H.pitch, expr: "plead", look: K(t, [[42.5, [-.3, .8]], [42.72, [-.2, .7]], [42.86, [.85, .1]], [44.05, [.85, .1]], [44.25, [.4, .9]], [44.75, [.4, .9]], [44.9, [.7, .2]]]), talk: x.talk("L13", t), blink: wink(t, 43.72, .3) + wink(t, 44.78, .26), tear: K(t, [[43.1, .06], [44.7, .86]]), past: px } });
  return g(IP.cam({ z: K(t, [[42.2, 1.0], [45.1, 1.075]]), at: [640, 900] }), place(U, { x: T.light[0], y: T.light[1], r: lerp(640, 820, q), dying: dying(t) * .8 }, t, all(z) + T.svg));
}

// ---------------------------------------------------------------- 17 SHELL
function shell(t, x) {
  const [a, b] = x.cues.shellIn, eye = x.cues.snakeEye, U = IU.under("SHELL", t, {}), q = K(t, [[a - .15, 0], [b, 1]]), gr = [lerp(520, 128, q), lerp(1800, 1590, q) + 5 * Math.sin(t * 2.3)];
  const T = hisHand([-190, 2060], gr, 430, t, 112, { len: .56 }), wake = over(t, eye, .34), out = K(t, [[46.68, 0], [47.32, 1]]), rev = ss((t - a - .04) / 1.1);
  const st = { x: 560, y: 880, k: 780, t, light: fl([lerp(760, 300, q), 1480]), head: { yaw: K(t, [[44.9, 13], [45.9, -3]]), pitch: K(t, [[45.0, 6], [45.6, 0]]), roll: K(t, [[45, 0], [47.3, -2.5]]), expr: ex(t, [[0, "plead"], [45.25, "hope", .85]]), look: K(t, [[45.0, [.3, .5]], [45.35, [.3, .5]], [45.75, [-.5, .3]], [46.85, [-.5, .3]]]), blink: 0 } };
  const z = izanami("bust", { ...st, head: { ...st.head, snake: { wake, out } } });
  let dk = "";
  if (rev < 1) { const d = izanami("bust", { ...st, head: { ...st.head, dark: "half" } }), id = uid("rv"), m = uid("rm"), R = lerp(260, 2100, rev), s0 = .72; dk = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="40" cy="1560" r="${Math.round(R)}"><stop offset="0" stop-color="#000"/><stop offset="${s0}" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="-80" y="-80" width="1240" height="2080"><rect x="-80" y="-80" width="1240" height="2080" fill="url(#${id})"/></mask><linearGradient id="${id}s"><stop offset="0" stop-color="${M.gapDark}"/><stop offset=".62" stop-color="${M.gapDark}" stop-opacity=".94"/><stop offset="1" stop-color="${M.gapDark}" stop-opacity="0"/></linearGradient><g mask="url(#${m})"><rect x="-80" y="-80" width="600" height="2080" fill="url(#${id}s)"/>${all(d)}</g>`; }
  return g(IP.cam({ z: K(t, [[44.9, 1.0], [47.5, 1.08]]), at: [470, 900] }), place(U, { x: T.light[0], y: T.light[1] - 60, r: 900, dying: dying(t) * .7 }, t, all(z) + dk + T.svg));
}

// ---------------------------------------------------------------- 18 STEP
function stepA(t, x) {
  const s = x.cues.step, U0 = K(t, [[s - .12, .0], [s + .42, 1]]), lg = K(t, [[s - .02, 0], [s + .62, 1]]), P = { x: lerp(640, 250, lg), y: lerp(1080, 1130, lg), r: lerp(820, 640, lg), dying: clamp(dying(t) * .8 + .1 * lg) }, U = IU.under("STEP.A", t, { light: { x: P.x, y: P.y, r: 520 } });
  const gid = uid("sd"), L = fl([P.x + 40, 700]), hem = izanami("tall", { x: 1375, y: 1115, k: 380, t, stand: 1, open: 0, snakes: 0, lift: 0, light: L, head: { blink: 0 } });
  const h = him("stepBack", { x: 470, y: 1330, k: 560, u: U0, t, light: L });
  return g(IP.cam({ z: K(t, [[47.2, 1.0], [48.7, 1.05]]), at: [420, 1200], d: [K(t, [[s, 0], [s + .7, 22]]), 0] }), place(U, P, t, hem.back + hem.front + all(h)) + `<linearGradient id="${gid}"><stop offset="0" stop-color="${M.rockDD}" stop-opacity="0"/><stop offset=".45" stop-color="${M.rockDD}" stop-opacity=".5"/><stop offset="1" stop-color="${M.rockDD}" stop-opacity=".85"/></linearGradient><rect x="560" y="-80" width="640" height="2080" fill="url(#${gid})" opacity="${lg.toFixed(3)}"/>`);
}
function stepB(t, x) {
  const C = x.cues, [u0, u1] = C.eyesUp, U = IU.under("STEP.B", t, {}), back = K(t, [[48.6, 0], [51.3, 1]]), L = fl([330, 1560]);
  const e = clamp((t - (C.smileOut - .12)) / .74), look = K(t, [[C.eyesDown - .02, [-.1, .05]], [C.eyesDown + .24, [-.3, 1]], [u0, [-.3, 1]], [u1 - .1, [-.04, -.04]]]);
  const z = izanami("bust", { x: 520, y: 900, k: 800, t, light: L, head: { yaw: K(t, [[48.6, -3], [49.0, -7], [u0 + .1, -7], [u1 + .1, 2]]), pitch: K(t, [[C.eyesDown + .1, 0], [C.eyesDown + .55, 10], [u0 + .12, 10], [u1 + .12, -1]]), roll: K(t, [[48.6, -2], [49.2, -4], [u1, -1], [51.3, 0]]), expr: e <= 0 ? "hope" : { from: "hope", to: { name: "fallen", cr: -.013, mw: .060, op: .002, bi: -.030, bo: .014, uo: .88, wet: 1 }, u: e }, look, blink: .2 * K(t, [[C.eyesDown, 0], [C.eyesDown + .4, 1], [u0, 1], [u1, 0]]), snake: { wake: K(t, [[49.0, 1], [50.4, 0]]), out: K(t, [[48.6, .55], [49.7, 0]]) } } });
  return g(IP.cam({ z: K(t, [[48.4, 1.0], [51.5, 1.1]]), at: [600, 900] }), place(U, { x: lerp(330, 230, back), y: lerp(1540, 1660, back), r: 980, dying: lerp(.5, .78, back) }, t, all(z) + (z.hole ? `<path d="${z.hole}" fill="${M.void ?? M.gapDark}" opacity="${(.62 * K(t, [[49.0, 0], [50.9, 1]])).toFixed(3)}"/>` : "")));
}

// ---------------------------------------------------------------- 19 TALL
function tall(t, x) {
  const [a, b] = x.cues.stand, [s0, s1] = x.cues.snakesRise, st = K(t, [[a - .25, .0], [b, 1]]), k = K(t, [[a, 178], [b, 188], [53.8, 197]]), sn = clamp((t - s0) / (s1 - s0 + .1)), U = IU.under("TALL", t, {});
  const cr = K(t, [[a + .3, 0], [b + .3, 1]]), hx = 225 - 10 * cr, T = torch(350 - 8 * cr, 1600 + 8 * cr, 74, t, { len: .5, dying: .15 + .1 * Math.sin(t * 9) }), L = fl([330, 1500]), look = (i) => { const d = [.0, .22, .1, .4, .3, .06, .5, .18][i]; return K(t, [[52.45 + d, [570 + (i < 4 ? -500 : 500), 300]], [52.75 + d, [230, 1500]]]); };
  const z = izanami("tall", { x: 570, y: 1800, k, t, stand: st, snakes: sn, lift: K(t, [[51.8, 0], [53.5, 1]]) * .8, look, light: L, head: { blink: 0, look: [-.4, .75], pitch: K(t, [[a, 10], [b, 3]]), expr: ex(t, [[0, "fallen"], [51.75, "cold", .7]]), talk: x.talk("L15", t) } });
  const h = him("stand", { headAt: [hx, 1610 + 10 * cr], k: 170, t, light: L, eyes: "see", lean: -3 * cr, head: { yaw: 160, pitch: K(t, [[a, -4], [b, -16]]), roll: -3 * cr }, armR: { grip: [350 - 8 * cr, 1600 + 8 * cr], hand: "pinch" } }), q = IL.pool({ x: 350, y: 1500, r: 700, t, dying: .1 });
  return g(IP.cam({ z: K(t, [[51.2, 1.05], [53.7, 1.0]]), at: [480, 1500] }), U.back + q.floor + U.mid + q.dark + all(z) + h.back + h.front + T.svg + h.hands + U.front + q.screen);
}

// ---------------------------------------------------------------- 24 DOWN
function down(t, x) {
  const st = x.cues.stepsHer, U = IU.under("DOWN", t, {}), ph = st.reduce((s, c) => s + over(t, c - .46, .5), 0), i = 2.75 - .5 * ph, DY = (n) => 600 + 1400 * .74 ** (n - .35), dip = st.reduce((s, c) => s + pulse(t, c - .10, .10, .02, .26), 0), y = DY(i) - 14 + 38 * dip, k = 172 * (y - 380) / 1100;
  const B = IL.blue({ faces: [[540, y - 5 * k, k * 1.5]], t }), dn = [.02, .16, 1.0, 1.25].map((d) => over(t, 63.3 + d, .34) - .06 * settle(t, 63.64 + d, 1, 2.4, 5));
  const c = crowd("bow", { t, down: dn, light: BLUE }), z = izanami("walk", { x: 540, y, k, t, phase: ph, snakes: 1 - clamp((t - 63.5) / 1.85), light: BLUE, head: { expr: "cold", blink: 0, look: [0, .15], pitch: 3 } });
  return g(IP.cam({ z: K(t, [[63.0, 1.0], [65.8, 1.07]]), at: [540, 1080] }), U.back + B.back + U.mid + c.back + all(z) + c.front + U.front + B.screen);
}

// ---------------------------------------------------------------- 26, 27 the gap
const gapped = (P, s) => { const id = uid("gx"); return `<clipPath id="${id}"><path d="${P.gap.clip}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
function petal(t, t0, from, fall = 430, s = 1) {      // the one petal between them
  const u = t - t0; if (u < 0) return ""; const px = from[0] + 52 * Math.sin(u * 2.7) - 14 * u, py = from[1] + fall * u + 22 * Math.sin(u * 5.4), an = 40 + 62 * Math.sin(u * 2.7 + .9);
  return `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${an.toFixed(1)}) scale(${(s * (.72 + .28 * Math.cos(u * 3.1))).toFixed(3)} ${s})"><path d="M0,30C-30,14 -30,-20 -9,-31Q0,-22 7,-32C29,-20 31,14 0,30Z" fill="${M.blossom}" stroke="${E.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M0,24C-16,8 -17,-10 -8,-20C-4,-4 0,8 0,24Z" fill="${M.blossomLit}"/><path d="M0,22Q3,2 0,-14" fill="none" stroke="${M.blossomD}" stroke-width="3" stroke-linecap="round"/></g>`;
}
function faceGap(t, x) {
  const comb = x.word("L18", 2) ?? 68.8, say = x.LINE.L18.at, P = IM.mouth("FACEGAP", t, { avoid: [[440, 800, 330], [880, 760, 260]] });
  const z = izanami("inGap", { x: 372 + K(t, [[67.7, -10], [69.4, 4]]), y: 800, k: 540, t, light: DAY, head: { yaw: K(t, [[67.7, 15], [68.5, 21]]), pitch: K(t, [[67.9, 3], [68.2, -3], [69.75, -3], [70.1, 1]]), roll: K(t, [[68.3, 0], [69.6, 4]]), expr: ex(t, [[0, "left"], [67.98, "tender", .55], [69.5, { name: "tender", cr: .018, ck: .75, wet: 1 }, .4]]), blink: wink(t, 69.78, .32), look: K(t, [[67.8, [.55, .15]], [67.94, [.75, -.45]], [69.35, [.75, -.45]], [69.5, [.6, .05]]]), wet: 1, talk: x.talk("L18", t) } });
  const h = him("lookDown", { x: 880, y: 760, k: 400, t, light: DAY, eyes: "see", vine: false, comb: { teeth: 8 }, head: { yaw: -46, pitch: K(t, [[67.7, 21], [68.4, 25], [comb + .3, 25], [comb + .75, 29]]), roll: K(t, [[comb, 0], [comb + .6, -3]]), expr: ex(t, [[0, "down"], [comb + .25, "shame", .5]]), look: [-.35, 1], tears: K(t, [[67.7, .3], [69.9, .7]]), blink: wink(t, comb + .1, .42) } });
  return g(IP.cam({ z: K(t, [[67.5, 1.02], [70.4, 1.09]]), at: [560, 760], d: IM.tremble(t) }), P.back + P.gap.svg + gapped(P, all(z)) + P.gap.shade + P.rock + all(h) + petal(t, 68.0, [628, 330], 470, 1.15) + P.front + P.light);
}
function openHand(t, x) {
  const [a, b] = x.cues.handOut, o = x.cues.palmOpen, out = K(t, [[a, 0], [b, 1]]), P = IM.mouth("OPENHAND", t, { avoid: [[300, 700, 260], [880, 600, 270], [560, 1170, 190]] }), op = over(t, o - .1, .32), id = uid("gy");
  const z = izanami("reachOut", { x: 225, y: 700, k: 440, t, out, light: DAY, armR: { to: [440, 1190 + settle(t, b, 5)], hand: "fist", to2: "offer", u: lerp(.42, 1, op) }, head: { yaw: K(t, [[70.2, 19], [70.8, 25]]), pitch: K(t, [[70.2, 2], [71.3, -2]]), roll: K(t, [[70.6, 0], [71.6, 4]]), expr: ex(t, [[0, "tender"], [70.62, "ask", .4]]), blink: wink(t, 71.12, .28), look: K(t, [[70.3, [.55, .5]], [70.72, [.6, 0]]]), talk: x.talk("L19", t) } });
  const h = him("lookDown", { x: 910, y: 600, k: 430, t, light: DAY, eyes: "see", vine: false, comb: { teeth: 8 }, head: { yaw: -48, pitch: K(t, [[70.9, 27], [71.5, 23]]), expr: ex(t, [[0, "shame"], [o + .06, { name: "shame", lid: .8, op: .2 }, .3]]), look: K(t, [[71.0, [-.35, 1]], [71.2, [-.75, .95]]]), tears: K(t, [[70.2, .6], [72.4, .95]]), blink: wink(t, 70.55, .32) } });
  return g(IP.cam({ z: K(t, [[70.0, 1.01], [72.7, 1.09]]), at: [600, 1000], d: IM.tremble(t) }), P.back + P.gap.svg + gapped(P, z.back + z.front) + P.gap.shade + P.rock + all(h) + `<clipPath id="${id}"><path d="${P.gap.clip}"/><rect x="${P.at("gapR")[0] - 40}" y="0" width="900" height="2000"/></clipPath><g clip-path="url(#${id})">${z.hands}</g>` + P.front + P.light);
}

export function draw(shot, t, x) {
  if (shot === 13) return hall(t, x);
  if (shot === 14) return x.framing === "B" ? handsB(t, x) : handsA(t, x);
  if (shot === 15) return lips(t, x);
  if (shot === 16) return turn(t, x);
  if (shot === 17) return shell(t, x);
  if (shot === 18) return x.framing === "B" ? stepB(t, x) : stepA(t, x);
  if (shot === 19) return tall(t, x);
  if (shot === 24) return down(t, x);
  if (shot === 26) return faceGap(t, x);
  if (shot === 27) return openHand(t, x);
  return "";
}

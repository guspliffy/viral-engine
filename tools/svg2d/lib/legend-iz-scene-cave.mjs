// Izanami: THE SCENES OF THE CAVE: shots 1-12, 35, 36. Composer SA (Opus 5.6), 22 Dec 2026. The board calls draw(shot, t, x): t = 1x board seconds, x = the kit of board.mjs.
// One function per view, it takes a plain state; the motion of a shot is typed with K(t, [t0, v0], [t1, v1], ...) (smooth between keys, vectors too), S(a, b, t) = one eased step.
// KISS is drawn by kiss() for shot 1 AND shot 36: the last frame of the film has the layout of frame 0. Times come from x.cues / x.word / x.t0 / x.f0.
import * as IZ from "./legend-iz-look.mjs";
import * as IP from "./legend-iz-plan.mjs";
import * as IU from "./legend-iz-under.mjs";
import * as IL from "./legend-iz-light.mjs";
import * as IH from "./legend-iz-home.mjs";
import { hag, hagHead, hagHand, hagArm } from "./folklore/cast/iz-hag.mjs";
import { crowd } from "./folklore/cast/iz-hag-crowd.mjs";
import { him } from "./folklore/cast/iz-him.mjs";
import * as HA from "./folklore/cast/iz-hands.mjs";
import * as HE from "./folklore/cast/iz-held.mjs";
const { M, E, clamp, lerp, hash, uid } = IZ, PI2 = Math.PI * 2;

export const SHOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 35, 36];

// ---------------------------------------------------------------- motion
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const S = (a, b, t) => sm((t - a) / (b - a));
const L = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
const K = (t, ...k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return L(k[i - 1][1], k[i][1], S(k[i - 1][0], k[i][0], t)); return k[k.length - 1][1]; };
const over = (a, b, t, o = .12) => { const u = clamp((t - a) / (b - a)); return u >= 1 ? 1 + o * Math.exp(-(t - b) * 9) * Math.sin((t - b) * 14) : sm(u); };     // arrives, goes a little too far, comes back
const wob = (t, f, s = 0) => .6 * Math.sin(t * f * PI2 + s) + .4 * Math.sin(t * f * 1.73 * PI2 + s * 2.1);
const blink = (t, ...at) => at.reduce((v, a) => { const f = (t - a) * 30; return f <= 0 || f >= 8 ? v : Math.max(v, f < 3 ? sm(f / 3) : 1 - sm((f - 3.6) / 4.4)); }, 0);
const steps = (t, at, d) => at.reduce((v, a) => v + S(a, a + d, t), 0);
const ex = (from, to, u) => ({ from, to, u });
const all = (f) => (f.back ?? "") + (f.front ?? "") + (f.hands ?? "");
const BL = { kind: "blue" }, FL = (from) => ({ kind: "flame", from, a: 1 });
const g = (cam, s) => `<g transform="${IP.cam(cam)}">${s}</g>`;
const blue = (U, faces, t, mid, cam) => { const B = IL.blue({ faces, t }); return g(cam, U.back + B.back + U.mid + mid + U.front + B.screen); };
const flame = (U, P, t, mid, cam) => { const q = IL.pool({ ...P, t }); return g(cam, U.back + q.floor + U.mid + mid + U.front + q.dark + q.screen); };
// a tear or a thread's drop: point up, belly down
const drop = (x, y, r, a = 1) => (a <= 0 ? "" : `<g opacity="${IZ.n(a)}"><path d="M${IZ.n(x)},${IZ.n(y - 1.7 * r)}C${IZ.n(x + .35 * r)},${IZ.n(y - .8 * r)} ${IZ.n(x + .95 * r)},${IZ.n(y - .3 * r)} ${IZ.n(x + .85 * r)},${IZ.n(y + .35 * r)}C${IZ.n(x + .7 * r)},${IZ.n(y + 1.05 * r)} ${IZ.n(x - .7 * r)},${IZ.n(y + 1.05 * r)} ${IZ.n(x - .85 * r)},${IZ.n(y + .35 * r)}C${IZ.n(x - .95 * r)},${IZ.n(y - .3 * r)} ${IZ.n(x - .35 * r)},${IZ.n(y - .8 * r)} ${IZ.n(x)},${IZ.n(y - 1.7 * r)}Z" fill="${E.tear}" stroke="${E.ink}" stroke-width="${IZ.n(Math.max(2.5, r * .22))}" stroke-linejoin="round"/><path d="M${IZ.n(x - .35 * r)},${IZ.n(y + .45 * r)}q${IZ.n(-.15 * r)},${IZ.n(-.45 * r)} ${IZ.n(.12 * r)},${IZ.n(-.8 * r)}" fill="none" stroke="${E.white}" stroke-width="${IZ.n(r * .24)}" stroke-linecap="round"/></g>`);
// her claws round his forearm: a hand on an arm that comes out of the dark. c 0..3 = lobes closed
const reach = (root, to, k, t, a = {}, light = BL) => hag("REACH", { root, k, t, light, owner: a.owner ?? "hag.far", armR: { to, ...a } });

// ================================================================ KISS: 1 and 36
const KH = [265, 1120, 440], KG = [610, 700, 640], LIPS = [474, 1326];
function kiss(t, s = {}) {
  const [x, y, k] = KH, [gx, gy, gk] = KG, home = !!s.home, lift = s.lift ?? 1, dn = [70 * (1 - lift), 430 * (1 - lift)], in_ = s.lean ?? 1, off = [800 * (1 - in_), -150 * (1 - in_)];
  const U = home ? IH.home("KISS", t, { door: .12 }) : IU.under("KISS", t, { near: s.near ?? 0 });
  const h = him("kiss", { x, y, k, t, light: BL, eyes: "blind", lean: s.hlean ?? 0, ...(home ? { vine: false, age: 1, comb: { teeth: 0 } } : { comb: { teeth: 9 } }),
    head: { yaw: 42, pitch: -14, roll: -13, look: [.45, 0], expr: "bliss", blink: 0, tears: .8, ...s.head },
    armR: { to: [440 + dn[0] * .6, 1600 + dn[1] * .9], hand: "kissHold", ang: -52 }, armL: { to: [573 + dn[0] * .7, 1437 + dn[1]], hand: "kissHold", ang: 76 } });
  const w = hag("KISS", { x: gx + off[0], y: gy + off[1], k: gk, t, light: BL, past: s.past, head: { roll: -26, pitch: 14, yaw: -34, expr: "held", ...s.ghead },
    armR: { to: [LIPS[0] + dn[0] + (s.hand?.[0] ?? 0), LIPS[1] + dn[1] + (s.hand?.[1] ?? 0)], hand: "given", ang: 203, size: .8, elbow: [985 + off[0] * .35, 1520 + off[1] * .3 + dn[1] * .5], ...s.arm } });
  const faces = [[x, y, k * .6], ...(in_ > .05 ? [[gx + off[0], gy + off[1], gk * .6]] : [])], mid = w.back + w.front + h.back + h.front + w.hands + h.hands + (s.extra?.(h.at, w.at) ?? "");
  const cam = s.cam ?? {};
  if (!home) return blue(U, faces, t, mid, cam);
  const B = IL.blue({ faces, t, a: .8 }); return g(cam, U.back + B.back + mid + U.front + U.light + B.screen);
}
function shot1(t, x) {
  const c = x.cues, press = K(t, [0, .35], [.28, 1], [.52, .25], [.95, 0]), more = S(.7, 1.5, t), ln = S(.75, 1.65, t), lag = S(.95, 1.85, t), st = S(c.nailLift, c.nailLift + .22, t) * (1 - .85 * S(c.nailStroke[1] + .04, c.nailStroke[1] + .34, t)), dn = K(t, [.55, .6], [c.nailStroke[1], 1.3]);
  return kiss(t, { cam: { z: lerp(1.0, 1.07, S(-.6, 2.5, t)), at: [430, 1180] }, near: .4 * S(0, 2.4, t),
    head: { dx: .012 * press + .05 * ln, dy: .028 * press + .012 * ln, pitch: -14 + 3 * press, roll: -13 + 7 * ln, look: [.45, 0], blink: blink(t, 1.62), talk: x.talk("L02", t),
      expr: ex({ name: "bliss", by: lerp(.03, .055, press) }, { name: "bliss", by: .06, bi: .075, lid: .86, low: .5, sm: .072, op: .42, wd: 1.18 }, more), tears: lerp(.62, .95, S(.3, 1.9, t)) },
    ghead: { expr: { name: "held", jaw: .35 + .05 * S(.9, 1.7, t) }, look: K(t, [0, [-.55, .7]], [1.12, [-.55, .7]], [1.28, [-.82, 1]], [2.2, [-.82, 1]]), roll: -26 - 2.5 * S(1.15, 1.9, t), dy: 10 * S(1.1, 2.0, t), dx: -8 * S(1.1, 2.0, t) },
    arm: { stroke: st, down: dn }, hand: [2 * wob(t, .7) + 26 * st, 5 * press + 3 * wob(t, .5, 1) + 40 * st] });
}
function shot36(t, x) {
  const c = x.cues, lift = over(c.lift[0] - .06, c.lift[1], t, .03), li = S(c.leanIn[0], c.leanIn[1], t), e = S(c.lift[0] + .1, c.lift[1] + .1, t), end = 98.17;
  return kiss(t, { home: true, lift, lean: li, cam: { z: K(t, [c.lift[0], 1.05], [end, 1]), at: [430, 1180] }, past: (q) => { const u = S(c.leanIn[0], c.leanIn[1], q); return { x: KG[0] + 800 * (1 - u), y: KG[1] - 150 * (1 - u) }; },
    head: { pitch: lerp(8, -14, e), roll: lerp(-2, -13, e), yaw: 42, look: [.45, 0], talk: x.talk("L26", t), blink: undefined, noBlink: true, expr: ex("smileShut", { name: "blissOld", sm: .05, op: .1 }, e), tears: .8 * e },
    ghead: { expr: { name: "held", jaw: lerp(.1, .35, S(c.leanIn[0] + .25, c.leanIn[1], t)) }, look: [-.55, .7], roll: lerp(-8, -26, li) } });
}

// ================================================================ 2 PALM
function shot2(t, x) {
  const c = x.cues, [a, b] = c.nailsClose, at = [a, a + .72, a + 1.42], cl = steps(t, at, .42) / 3, nuz = S(2.25, 3.0, t), w4 = x.word("L02", "hand") ?? 3.95, jaw = .3 + .16 * S(w4 - .08, w4 + .16, t) - .07 * S(w4 + .4, w4 + .8, t), U = IU.under("PALM", t, { near: .5 * x.u });
  const h = him("palm", { x: 470, y: 1030, k: 860, t, light: BL, eyes: "blind", comb: { teeth: 9 }, head: { yaw: 26, roll: 6 + 6 * nuz + .8 * wob(t, .3), pitch: -3, dx: .02 * nuz, dy: .012 * wob(t, .27, 1), look: [.35, 0], talk: x.talk("L02", t), expr: ex("sink", { name: "talkLove", low: .3, sm: .045, bi: .05, brim: 1 }, .55 + .45 * Math.sin(t)), tears: 1, blink: blink(t, 3.02, 4.42) } });
  const w = hag("LOOM", { x: 1050 - 26 * S(2.6, 4.7, t), y: 640 + 14 * S(2.6, 4.7, t), k: 740, t, light: BL, armR: null, head: { yaw: -48, roll: -20 - 4 * S(3, 4.6, t), pitch: 10, expr: { name: "held", jaw }, look: [-.9, .7] } });
  const r = reach([1480, 2080], [866 + 3 * wob(t, .6), 1458 - 8 * nuz], 860, t, { hand: "cup", close: cl, ang: -86, side: -1, size: .9, elbow: [1420, 2190] });      // round ear and jaw from outside: both his eyes stay free
  const e = h.at.eyeR ?? h.at.eyeL, f = clamp((t - 2.95) / .45), tx = lerp(e[0] + 26, 752, f * f), ty = lerp(e[1] + 70, 1330, f ** 1.7), sp = clamp((t - 3.4) / .34);
  const tear = t < 2.95 ? "" : f < 1 ? drop(tx, ty, lerp(15, 21, f)) : sp < 1 ? [-1, -.35, .4, 1].map((q, i) => drop(742 + q * 62 * sp, 1326 - 46 * Math.sin(Math.PI * Math.min(1, sp * 1.05)) * (1 - .3 * Math.abs(q)) + 26 * sp, 8 - 3 * sp, 1 - sp ** 3)).join("") : "";
  return blue(U, [[470, 1030, 516], [1050, 640, 440]], t, all(w) + h.back + h.front + all(r) + h.hands + tear, { z: lerp(1.0, 1.06, x.u), at: [600, 1150], roll: .5 * S(2.2, 4.8, t) });
}

// ================================================================ 3 WAVE
function shot3(t, x) {
  const c = x.cues, [a, b] = c.wave, u = clamp((t - a) / (b - a)), en = S(a - .12, a + .16, t) * (1 - S(b - .12, b + .14, t)), ph = Math.sin(PI2 * 3 * (.72 * u + .28 * u * u)), ph2 = Math.sin(PI2 * 3 * (.72 * u + .28 * u * u) - .7), lau = S(5.3, 6.35, t), shk = lau * (Math.sin(t * 57) * .6 + Math.sin(t * 41 + 1) * .4), rise = S(x.t0 - .05, a + .1, t), near = S(b - .05, x.t1, t);
  const wa = (187 + 7.5 * ph2 * en) * Math.PI / 180;      // she waves from the wrist, the wrist itself stays
  const U = IU.under("WAVE", t, { near: .6 * x.u }), hx = 700 - 26 * near, hy = 745 + 18 * near + 5 * shk;
  const w = hag("LOOM", { x: hx, y: hy, k: 900, t, light: BL, past: (q) => ({ x: 700 - 26 * S(b - .05, x.t1, q), y: 745 + 18 * S(b - .05, x.t1, q) }),
    head: { yaw: -34, roll: -14 - 4 * lau + 1.1 * shk, pitch: 4 + 3 * near, expr: { name: "held", jaw: .33 - .05 * lau * (1 - near) + .1 * near + .012 * shk, tremble: .3 + .7 * lau, wet: lerp(.25, 1, S(6.0, 6.25, t)) }, look: K(t, [x.t0, [-.75, .75]], [6.3, [-.75, .75]], [6.5, [-.6, .95]]) },
    armR: { to: [1142 - 10 * near + 14 * ph * en + 542 * Math.cos(wa), 1400 + 70 * (1 - rise) + 542 * Math.sin(wa)], hand: "wave", wave: .6 * en, spread: 1 + .14 * ph * en, ang: wa * 180 / Math.PI, elbow: [1400, 1730] } });
  const h = him("bust", { x: 140, y: 1330, k: 660, t, light: BL, eyes: "blind", comb: { teeth: 9 }, head: { yaw: 78, expr: { name: "sink", lid: 1.08, low: .16, bi: .075, by: .04, bo: -.01, sm: .05 }, noBlink: true, blink: 0, tears: 1, look: [.2, 0], dy: .006 * wob(t, .35) }, armR: null, armL: null });
  const th = S(6.08, 6.5, t), m = w.at.mouth ?? [560, 1040], sx = m[0] - 58, sy = m[1] + 150, ln = 210 * th * th, spit = th <= 0 ? "" : `<path d="M${IZ.n(sx)},${IZ.n(sy)}q${IZ.n(5 * Math.sin(t * 6))},${IZ.n(ln * .5)} 0,${IZ.n(ln)}" fill="none" stroke="${E.ink}" stroke-width="10" stroke-linecap="round"/><path d="M${IZ.n(sx)},${IZ.n(sy)}q${IZ.n(5 * Math.sin(t * 6))},${IZ.n(ln * .5)} 0,${IZ.n(ln)}" fill="none" stroke="${E.tear}" stroke-width="5" stroke-linecap="round"/>` + drop(sx, sy + ln + 10, 7 + 8 * th);
  return blue(U, [[hx, hy, 540], [150, 1330, 380]], t, w.back + w.front + spit + h.back + h.front + w.hands + h.hands, { z: lerp(1.0, 1.06, x.u), at: [420, 1240], d: [1.6 * shk * near, 0] });
}

// ================================================================ 4 SNIFF
function shot4A(t, x) {
  const [a, b] = x.cues.sniff, al = K(t, [a, 0], [a + .55, .24], [a + .75, .28], [a + 1.25, .66], [a + 1.4, .69], [b, 1]), bend = S(a + .7, b - .15, t), sn = Math.max(0, Math.sin(t * PI2 * 2.6)) * (1 - S(b - .1, b, t)), U = IU.under("SNIFF", t, { near: .5 * clamp((t - x.f0) / (x.f1 - x.f0)) });
  const X = 300, Y = 830, k = 500, h = him("neck", { x: X, y: Y, k, t, light: BL, eyes: "blind", comb: { teeth: 9 }, head: { yaw: 34, roll: -4 - 15 * bend, pitch: -8 * bend, dx: -.05 * bend, look: [.4, 0], expr: ex("sink", { name: "sniffed", lid: lerp(.8, .46, bend), bi: .055, by: .03, sm: .036, bl: 1 }, bend), blink: 0, tears: .9 }, armR: { to: [925, 1330], hand: "offer", ang: -4, z: "front" } });
  const from = [1140, 1060], to = [792, 1010], pos = (q) => { const l = K(q, [a, 0], [a + .55, .24], [a + .75, .28], [a + 1.25, .66], [a + 1.4, .69], [b, 1]); return { x: lerp(from[0], to[0], l), y: lerp(from[1], to[1], l) }; };
  const w = hag("SNIFF", { x: from[0], y: from[1], k: 600, t, light: BL, along: al, to, past: pos, armR: null, head: { yaw: lerp(-66, -56, al), roll: lerp(-30, -14, al), pitch: lerp(16, 2, al), expr: { name: "hungry", jaw: .13 + .05 * sn + .1 * S(b - .1, x.f1, t) }, breath: sn, dy: -7 * sn, look: [-.9, .2] } });
  // the little hairs on his arm rise where her breath goes by
  const E0 = h.at.elbowR, W0 = h.at.wristR; let hair = ""; if (E0 && W0) for (let i = 0; i < 9; i++) { const v = .5 + i * .05, p = L(E0, W0, v), up = S(.55 - i * .07, .75 - i * .07, al), nx = (W0[1] - E0[1]), ny = -(W0[0] - E0[0]), l = Math.hypot(nx, ny) || 1, q = 8 + 19 * up; hair += `M${IZ.n(p[0] + nx / l * 40)},${IZ.n(p[1] + ny / l * 40)}q${IZ.n(6 - 8 * up)},${IZ.n(-q * .5)} ${IZ.n(14 * (1 - up) - 3)},${IZ.n(-q)}`; }
  return blue(U, [[X, Y, 300], [lerp(from[0], to[0], al), lerp(from[1], to[1], al), 330]], t, h.back + h.front + `<path d="${hair}" fill="none" stroke="${E.ink}" stroke-width="3.4" stroke-linecap="round"/>` + h.hands + all(w), { z: K(t, [x.f0, 1.02], [x.f1, 1.1]), at: K(t, [x.f0, [760, 1200]], [x.f1, [480, 1020]]) });
}
function shot4B(t, x) {
  const u = clamp((t - x.f0) / (x.f1 - x.f0)), U = IU.under("SNIFF.wide", t, { near: .5 * u }), HX = 452, HY = 1236, k = 158, w = k / 440, o = (p) => [HX + (p[0] - KH[0]) * w, HY + (p[1] - KH[1]) * w], G = o(KG), GK = 640 * w * 1.04;
  const h = him("kiss", { x: HX, y: HY, k, t, light: BL, eyes: "blind", comb: { teeth: 9 }, head: { yaw: 42, pitch: -10, roll: -13 + 2 * wob(t, .3), look: [.45, 0], expr: "bliss", tears: .8 }, armR: { to: o([440, 1600]), hand: "kissHold", ang: -52 } });
  const q = hag("KISS", { x: G[0], y: G[1], k: GK, t, light: BL, lod: 1, squat: { floor: (1690 - G[1]) / GK }, head: { roll: -26 - 3 * S(9.3, 10.3, t), pitch: 14, yaw: -34, expr: "held" }, armR: { to: o(LIPS), hand: "given", ang: 203, size: .8, elbow: o([985, 1520]) } });
  // she squats: a knee through the strips, long feet, most of it in the dark
  const fl = 1690, sid = uid("sq"), shade = `<radialGradient id="${sid}"><stop offset="0" stop-color="${M.rockDD}" stop-opacity=".85"/><stop offset=".6" stop-color="${M.rockDD}" stop-opacity=".5"/><stop offset="1" stop-color="${M.rockDD}" stop-opacity="0"/></radialGradient><ellipse cx="${IZ.n(G[0] + 130)}" cy="${fl - 8}" rx="430" ry="70" fill="url(#${sid})"/>`;
  const c = crowd("sleepers", { t, light: BL, seed: 1, twitch: 3 });
  return blue(U, [[HX, HY, 110], [G[0], G[1], 150]], t, c.back + shade + q.back + q.front + h.back + h.front + q.hands + h.hands + c.front, { z: lerp(1.0, 1.1, sm(u) * .5 + u * .5), at: [540, 1290], d: [0, lerp(-26, 8, u)] });
}

// ================================================================ 5 RICE
function shot5(t, x) {
  const c = x.cues, laid = c.riceLaid, [fa, fb] = c.fold, rub = 1 - S(11.12, 11.34, t), swp = S(11.1, 11.44, t), rb = Math.sin((t - 10.7) * PI2 * 2.1) * rub, fold = steps(t, [fa + .05, fa + .55, fa + 1.05], .32), fw = S(laid - .02, laid + .22, t);
  const U = IU.under("RICE", t, { near: .4 * x.u }), sl = S(11.12, 11.5, t), CO = L([650, 1320], [846, 1440], sl), open = L([560 + 46 * rb, 1230 - 14 * rb], [330, 1420 - 12 * fw + 8 * Math.exp(-Math.abs(t - laid - .05) * 14)], swp), ball = K(t, [11.0, [1010, 1090]], [laid - .04, [478, 1322]], [laid + .06, [478, 1332]], [laid + .2, [478, 1326]], [13.7, [478, 1318]]), R = 112, push = Math.max(...[0, 1, 2].map((i) => { const q = (t - fa - .05 - i * .5) / .42; return q > 0 && q < 1 ? Math.sin(Math.PI * q) : 0; }));
  const h = him("sit", { x: 315, y: 770, k: 470, t, light: BL, eyes: "blind", comb: { teeth: 9 }, head: { yaw: 34, pitch: 6 - 3 * S(12, 12.5, t), roll: -5 - 4 * S(11.5, 12.2, t) + 1.2 * wob(t, .33), look: [.4, 0], talk: x.talk("L04", t) + x.talk("L05", t), expr: ex(ex("talkLove", "touched", .4).to && { name: "talkLove", bi: .055, sm: .02 }, "touched", S(11.45, 11.85, t)), tears: .9, blink: blink(t, 11.62, 13.2) },
    armL: { to: [CO[0] - 96, CO[1] + 52], hand: "cradle", z: "front", ang: -10 }, armR: { to: open, hand: swp < .5 ? "relax" : "open", toPose: swp < .5 ? undefined : "lift", u: swp < .5 ? 0 : clamp(fold / 3) * .9, ang: lerp(8, -6, swp), z: "split", held: t > laid - .06 ? HE.riceBall({ x: ball[0], y: ball[1], r: R, crawl: .3 * S(12.8, 13.7, t), t, seed: 5 }).svg : "" } });
  const w = hag("GIVE", { x: 825, y: 690, k: 580, t, light: BL, armL: null, head: { yaw: -35, roll: -16 - 6 * S(11.6, 12.6, t), pitch: 14, expr: { name: "held", jaw: .3 + .1 * S(12.0, 12.8, t), tremble: .5 + .5 * S(12, 13, t) }, look: K(t, [11.0, [-.7, .5]], [11.3, [-.5, 1]], [12.1, [-.5, 1]], [12.35, [-.8, .4]], [13.7, [-.8, .4]]) }, armR: { to: [CO[0] + 8 + 5 * rb, CO[1] - 22], hand: "given", ang: 188, size: .8, elbow: [1090, 1500] } });
  const gone = t < 10.95 ? "" : (() => { const p = K(t, [10.95, [1240, 980]], [laid - .04, [500, 1290]], [laid + .24, [720, 1130]], [fa - .12, [700, 1140]], [fa + .12, [590, 1330]], [fb, [566, 1290]], [13.7, [580, 1270]]); return all(reach([1290, 760], [p[0], p[1] + 12 * push], 580, t, { hand: "grab", next: "foldOver", u: S(laid, fa, t), press: fold, close: .35 * (1 - S(laid, laid + .2, t)), ang: K(t, [10.95, 176], [laid, 168], [fa, 182], [13.7, 180]), side: -1, size: .8, elbow: [1120, 1010], owner: "hag.rice" })); })();
  const held0 = t <= laid - .06 && t > 10.95 ? HE.riceBall({ x: ball[0], y: ball[1], r: R, crawl: 0, t, seed: 5 }).svg : "";
  return blue(U, [[315, 770, 280], [825, 690, 348]], t, w.back + w.front + h.back + h.front + w.hands + held0 + h.hands + gone, { z: lerp(1.0, 1.07, x.u), at: [540, 1240] });
}

// ================================================================ 6, 7 BITE
const riceAt = (t) => K(t, [13.7, [905, 1330]], [15.0, [800, 1220]], [15.8, [776, 1196]], [17.3, [752, 1176]]);
function bite(t, x, o) {
  const [bx, by] = o.rice, U = IU.under("BITE", t, { near: .3 });
  const h = him("lift", { x: 400, y: 860, k: 860, t: o.still ?? t, light: BL, eyes: "blind", comb: { teeth: 9 }, breath: o.breath ?? 1, head: { yaw: 42, pitch: 4, roll: -2, look: [.4, 0], tears: 1, blink: 0, ...o.head }, armR: { grip: [bx, by], hand: "lift", ang: -34 }, armL: null });
  const b = HE.riceBall({ x: bx, y: by, r: 158, crawl: 1, t, seed: 5 });
  return { s: blue(U, [[400, 860, 516]], t, h.back + h.front + b.svg + (o.extra?.(h.at, b.at) ?? "") + h.hands, o.cam), at: h.at };
}
function shot6A(t, x) {
  const u = clamp((t - x.f0) / (x.f1 - x.f0)), op = S(14.9, 15.85, t);
  return bite(t, x, { rice: riceAt(t), head: { expr: ex({ name: "touched", op: .06 }, { name: "open", op: .5 }, op), dx: .03 * op, dy: .012 * op, blink: blink(t, 14.55) }, cam: { z: lerp(1.06, 1.24, sm(u)), at: [760, 1230], d: [-60 * sm(u), -20 * sm(u)] } }).s;
}
function shot6B(t, x) {
  const op = K(t, [x.f0, .22], [16.35, .5], [16.6, .46], [17.3, 1]), go = K(t - .06, [x.f0, .22], [16.35, .5], [16.6, .46], [17.3, 1]), U = IU.under("BITE", t, { near: .6 });
  const w = hag("LOOM", { x: 800 - 26 * go, y: 850, k: 760, t, light: BL, armR: null, head: { yaw: -42, roll: -10 - 6 * go, pitch: 2, dy: -20 * go, expr: { name: "hungry", jaw: lerp(.12, .92, go), wet: 1, tremble: .3 }, look: [-.9, .4], strays: 1 } });
  const bx = lerp(575, 536, op), by = lerp(1300, 1268, op), h = him("lift", { x: 205, y: 1010, k: 640, t, light: BL, eyes: "blind", comb: { teeth: 9 }, head: { yaw: 56, pitch: 2, roll: -2 - 3 * op, dx: .03 * op, look: [.4, 0], blink: 0, tears: 1, expr: { name: "open", op: lerp(.12, 1.05, op) } }, armR: { grip: [bx, by], hand: "lift", ang: -30 }, armL: null });
  return blue(U, [[205, 1010, 384], [800, 850, 456]], t, w.back + w.front + h.back + h.front + HE.riceBall({ x: bx, y: by, r: 118, crawl: 1, t, seed: 5 }).svg + h.hands, { z: K(t, [x.f0, 1.0], [x.f1, 1.09]), at: [520, 1220] });
}
function shot7A(t, x) {
  const st = S(17.3, 17.36, t), hear = S(17.98, 18.3, t), f = clamp((t - 18.3) / .5);
  return bite(t, x, { rice: [752 + 6 * hear, 1176 + 5 * hear], breath: 0, still: 17.3, head: { expr: ex({ name: "open", op: .8 }, { name: "stop", op: lerp(.62, .4, hear), lid: lerp(1.02, 1.26, hear) }, st), dx: .03 - .012 * hear, dy: .012, blink: 0, look: [lerp(.4, -.25, hear), 0] }, cam: { z: K(t, [x.f0, 1.34], [x.f1, 1.42]), at: [690, 1130], d: [-70, -40] },
    extra: (a) => (f <= 0 || f >= 1 ? "" : HE.riceFall({ x: a.mouth[0] + 26, y: a.mouth[1] + 40, r: 120, u: f, n: 1, seed: 3 }).svg) }).s;
}
function shot7B(t, x) {
  const v = x.talk("L07", t), glow = .75 + .75 * v + .3 * S(19.4, 19.6, t), sl = S(19.1, 19.45, t), so = S(19.5, 20.3, t), U = IU.under("BITE.gap", t, { door: .13 + .02 * so, glow });
  const h = him("lift", { x: 640, y: 1010, k: 580, t, light: BL, eyes: "blind", comb: { teeth: 9 }, flip: false, head: { yaw: 15 - 9 * sl, roll: -1 - 5 * so, pitch: -2, look: [lerp(.3, -1, sl), 0], expr: ex("stop", { name: "listen", bi: .05, sm: .034, brim: 1, op: .16 }, S(19.3, 19.95, t)), blink: blink(t, 19.42), tears: .9 }, armR: { grip: [800, 1610], hand: "lift", ang: -30 }, armL: null });
  const door = U.at("gap"), id = uid("vb"), beam = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${IZ.n(door[0])}" cy="${IZ.n(door[1])}" r="520" gradientTransform="translate(${IZ.n(door[0] * .55)} 0) scale(.45 1)"><stop offset="0" stop-color="${M.gapGlow}" stop-opacity="${IZ.n(.55 + .4 * v)}"/><stop offset="1" stop-color="${M.gapGlow}" stop-opacity="0"/></radialGradient><rect x="-80" y="0" width="800" height="1900" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
  return blue(U, [[640, 1010, 348]], t, beam + h.back + h.front + HE.riceBall({ x: 800, y: 1610, r: 112, crawl: 1, t, seed: 5 }).svg + h.hands, { z: K(t, [x.f0, 1.0], [x.f1, 1.06]), at: [470, 960] });
}

// ================================================================ 8 SMILE
function shot8A(t, x) {
  const e = .55 * S(20.6, 20.72, t) + .45 * S(20.9, 21.15, t), jump = S(21.08, 21.17, t), f = Math.max(0, t - x.cues.riceFall), rx = 838 + 60 * f, ry = 1500 + 1500 * f * f * 1.6, U = IU.under("SMILE", t, {}), opn = S(21.28, 21.42, t);
  const h = him("lift", { x: 520, y: 950, k: 790, t: 20.4 + (t - 20.4) * .3, light: BL, eyes: "blind", comb: { teeth: 9 }, breath: .3, flip: false, head: { yaw: 8, roll: -3, pitch: 0, look: [lerp(-.55, 1, jump), 0], expr: ex("smile", "frozen", e), blink: 0, noBlink: true, tears: .55 + .4 * S(20.95, 21.7, t) }, armR: { grip: [838, 1500 + 14 * opn], hand: "lift", toPose: "open", u: opn, ang: -30 + 12 * opn }, armL: null });
  const ball = ry < 2150 ? HE.riceBall({ x: rx, y: ry, r: 128, crawl: 1, t, seed: 5 }).svg : "", gr = f > 0 ? HE.riceFall({ x: 838, y: 1520, r: 128, u: clamp(f / .7), n: 7, seed: 8 }).svg : "";
  return blue(U, [[520, 950, 474]], t, h.back + h.front + (f > 0 ? "" : ball) + h.hands + (f > 0 ? ball + gr : ""), { z: K(t, [x.f0, 1.0], [21.0, 1.04], [21.75, 1.12]), at: [520, 1000] });
}
function shot8B(t, x) {
  const c = x.cues, cl = steps(t, c.knuckles, .16), p1 = K(t, [c.pull, 0], [c.pull + .2, 1], [c.pull + .36, .2], [22.3, 0]), p2 = K(t, [22.95, 0], [23.1, 1], [23.3, .85]), pull = p1 + 1.35 * p2, jolt = c.knuckles.reduce((v, a) => v + (t > a + .1 ? Math.exp(-(t - a - .1) * 16) * Math.sin((t - a - .1) * 60) : 0), 0), U = IU.under("SMILE", t, {});
  const W = [500 - 26 * pull + 2 * Math.sin(t * 40) * p2, 1130 + 46 * pull + 7 * jolt], a = HA.limb("pull", { from: [-160, 1700], elbow: [330 - 10 * pull, 2060], to: W, bend: 1, k: 800, size: "man", sleeve: "tunic", cord: false, light: BL, ang: -80 - 6 * pull, side: 1, owner: "him.L", cuffAt: .25 });
  const w = hagHand("grip", { gripAt: [492 - 5 * pull, 1230 + 8 * pull + 9 * jolt], ang: 180 - 1.5 * pull, k: 960, side: -1, t, light: BL, close: cl, owner: "hag.R" }), arm = hagArm({ from: [1700, 560], to: w.at.wrist, k: 960, light: BL, elbow: [2250, 1330], wristW: .098, owner: "hag.R" });
  return blue(U, [[520, 1100, 420]], t, arm.svg + w.back + a.svg + w.front, { z: K(t, [x.f0, 1.14], [x.f1, 1.24]), at: [560, 1150], d: [0, 5 * jolt] });
}

// ================================================================ 9 SNAP
// two splinters that stand off the broken root of the tooth
const splint = (x, y) => [[-10, -34, -30, 62], [12, -30, 26, 50]].map(([dx, dy, a, l]) => `<path d="M-9,4L-3,${-l}L9,2Z" fill="${M.comb}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round" transform="translate(${IZ.n(x + dx)} ${IZ.n(y + dy)}) rotate(${a})"/>`).join("");
function shot9A(t, x) {
  const c = x.cues, sn = c.snap, up = S(23.36, c.comb, t), U = IU.under("SNAP.A", t, { near: .4 * clamp((t - 23.3) / 1.6) }), bendT = S(sn - .22, sn - .02, t), after = S(sn, sn + .1, t), fall = S(sn + .1, sn + .5, t);
  const st = (arm) => ({ x: 560, y: 960, k: 640, t, light: BL, eyes: "blind", comb: { teeth: t < sn ? 9 : 8, snap: t < sn ? .8 * bendT : 0 }, head: { yaw: 130, roll: -2 + 4 * bendT - 5 * after + 3 * fall, pitch: 4 * up, expr: "dread" }, armL: { to: [180, 2000], hand: "hang" }, ...(arm ? { armR: arm } : {}) });
  const p = him("feel", st()), G0 = p.at.comb?.end ?? [660, 800], feel = [14 * wob(t, 1.7), 10 * wob(t, 1.4, 2)], G = t < sn ? L([G0[0] + 170, G0[1] + 330], [G0[0] + feel[0] * (1 - bendT) + 5 * bendT * Math.sin(t * 70), G0[1] + feel[1] * (1 - bendT)], up) : [G0[0] + 150 * after - 6 * fall, G0[1] - 60 * after + 40 * fall];
  const h = him("feel", st({ grip: G, hand: "feel", z: "hands" })), tooth = t >= sn ? HE.tooth({ x: G[0] + 6, y: G[1] + 4, size: 224, ang: -6 - 12 * fall, len: 1, glow: 0 }).svg + splint(G[0] + 6, G[1] + 4) : "", chip = t > sn && t < sn + .4 ? [0, 1, 2, 3].map((i) => { const q = t - sn, vx = (hash(i + 3) - .3) * 420, vy = -260 - 200 * hash(i + 7); return `<path d="M0,-9L8,4L-6,7Z" fill="${M.comb}" stroke="${E.ink}" stroke-width="3" transform="translate(${IZ.n(G0[0] + vx * q)} ${IZ.n(G0[1] + vy * q + 1500 * q * q)}) rotate(${IZ.n(900 * q * (i - 1.5))})"/>`; }).join("") : "";
  // she is there on his other side and watches the hand
  const w = hag("LOOM", { x: 235, y: 560, k: 560, t, light: BL, flip: true, armR: null, head: { yaw: 36, roll: 12 + 9 * S(23.8, 24.2, t) - 5 * after, pitch: 6, expr: ex("listen", { name: "stare", jaw: .22 }, S(sn - .02, sn + .1, t)), look: [.8, .35] } });
  return blue(U, [[560, 960, 384], [235, 560, 300]], t, all(w) + h.back + h.front + h.hands + tooth + chip, { z: K(t, [23.3, 1.0], [sn, 1.07], [24.95, 1.09]), at: [660, 900] });
}
function shot9B(t, x) {
  const v = x.talk("L08", t), U = IU.under("SNAP.B", t, { door: .13, glow: .7 + .8 * v }), tr = S(25.0, 25.3, t), no = S(25.95, 26.1, t);
  const h = him("fist", { x: 560, y: 960, k: 740, t, light: BL, eyes: "blind", comb: { teeth: 8, side: "far" }, flip: false, head: { yaw: -20 + 4 * no, roll: 2 - 4 * no + .5 * Math.sin(t * 23) * no, pitch: 2, look: [-.75, 0], expr: ex(ex("dread", "torn", 0).from && "dread", { name: "torn", lid: 1.12 }, S(25.1, 25.6, t)), tears: .7 + .3 * no, blink: blink(t, 25.62) }, armR: null });
  const G = h.at.gripL ?? h.at.gripR ?? [560, 1430], to = HE.tooth({ x: G[0], y: G[1] - 118, size: 170, ang: -24, len: 1, glow: 0 });
  return blue(U, [[560, 960, 440]], t, h.back + h.front + to.svg + h.hands, { z: K(t, [24.95, 1.0], [26.8, 1.07]), at: [500, 1050], d: [0, -4 * tr] });
}
function shot9C(t, x) {
  const [a, b] = x.cues.hagJaw, j = K(t, [a, .3], [a + .5, .52], [a + .7, .54], [b, 1]), v = x.talk("L08", t), U = IU.under("SNAP.C", t, { glow: .7 + .8 * v }), dec = S(28.22, 28.36, t);
  const w = hag("GAPE", { x: 700, y: 760, k: 800, t, light: BL, armR: null, head: { yaw: -22, roll: -12 - 5 * j, pitch: 2, dx: -40 * j, dy: 10 - 30 * j, expr: { from: "held", to: "gape", u: j }, jaw: j, look: [-.7, .75], strays: 0, wet: 1 } });
  const h = him("fist", { x: 330, y: 1190, k: 440, t, light: BL, eyes: "blind", comb: { teeth: 8, side: "far" }, flip: false, head: { yaw: -20, roll: 3 + 2 * dec, pitch: 2 + 6 * dec, look: [-.7, 0], expr: ex({ name: "torn", lid: 1.1 }, { name: "decide", lid: 0, sh: -.1 }, dec), blink: 0, tears: 1 }, armR: null });
  const G = h.at.gripL ?? h.at.gripR, to = G ? HE.tooth({ x: G[0], y: G[1] - 70, size: 102, ang: -10 }).svg : "";
  return blue(U, [[330, 1190, 264], [700, 760, 480]], t, all(w) + h.back + h.front + to + h.hands, { z: K(t, [26.8, 1.0], [28.65, 1.08]), at: [480, 1160] });
}

// ================================================================ 10 GLOW
function shot10(t, x) {
  const [a, b] = x.cues.breath1, on = x.cues.flameOn, f = clamp((t - on) * 30 / 4), br = (s, d) => { const q = (t - s) / d; return q > 0 && q < 1 ? Math.sin(Math.PI * q) ** .8 : 0; }, B1 = br(a, .34), B2 = br(a + .42, .3), B3 = br(a + .8, .32), bl = Math.max(B1, B2, B3), glow = clamp(.3 * S(a, a + .2, t) + .14 * S(a + .4, a + .6, t) + .16 * S(a + .8, a + 1, t) + .34 * bl + .5 * f), fl = f > .5;
  const U = IU.under("GLOW", t, { light: f > 0 ? { x: 745, y: 1050, r: 640, a: f } : null }), li = fl ? FL([745, 1050]) : BL, T0 = [742, 1200], tr = 2 * Math.sin(t * 34) * (1 - f);
  const h = him("glow", { x: 370, y: 910, k: 780, t, light: li, eyes: fl ? "see" : "blind", comb: { teeth: 8 }, head: { yaw: 58, roll: 2 - 5 * f, pitch: 5 - 6 * f, dx: .02 * bl - .03 * f, look: fl ? [.75, .35] : [.4, 0], expr: ex({ name: "blow", puff: .35 + .65 * bl, op: .08 + .16 * bl }, { name: "wonder", lid: 1.3 }, f), blink: 0, noBlink: true, tears: 1 }, armR: { grip: [T0[0] + tr, T0[1]], hand: "pinch" }, armL: null });
  const to = HE.tooth({ x: T0[0] + tr, y: T0[1], size: 150, ang: 4, len: 1, glow, burnt: .3 * glow }), tip = to.at.tip, fire = f > 0 ? HE.toothFlame({ x: tip[0], y: tip[1], size: 60 + 110 * f, t }).svg : "", hid = uid("gl");
  const halo = `<radialGradient id="${hid}" gradientUnits="userSpaceOnUse" cx="${IZ.n(tip[0])}" cy="${IZ.n(tip[1] + 30)}" r="430"><stop offset="0" stop-color="${E.flame}" stop-opacity="${IZ.n(.75 * glow)}"/><stop offset=".35" stop-color="${E.flameEdge}" stop-opacity="${IZ.n(.34 * glow)}"/><stop offset="1" stop-color="${E.flameEdge}" stop-opacity="0"/></radialGradient><rect x="${IZ.n(tip[0] - 440)}" y="${IZ.n(tip[1] - 410)}" width="880" height="880" fill="url(#${hid})" style="mix-blend-mode:screen"/>`;
  const mo = h.at.mouth ?? [h.at.chin[0] + 20, h.at.chin[1] - 150], lx = mo[0] + 24, ly = mo[1] + 4, breath = bl > 0 ? [-.5, 0, .5].map((q, i) => `<path d="M${IZ.n(lx)},${IZ.n(ly + q * 8)}q${IZ.n(40 * bl)},${IZ.n(q * 18 - 4)} ${IZ.n((62 + 10 * i) * bl)},${IZ.n(q * 46 + 4)}" fill="none" stroke="${E.halo}" stroke-width="4.5" stroke-linecap="round" opacity="${IZ.n(.55 * bl)}"/>`).join("") : "";
  // her hand still sits on his left wrist, at the lower edge
  const gl = him ? HA.limb("pull", { from: [-330, 1130], elbow: [-190, 1610], to: [190, 1790], bend: -1, k: 620, size: "man", sleeve: "tunic", cord: false, light: li, ang: 62, side: 1, owner: "him.L", cuffAt: .3 }) : null, gh = hagHand("grip", { gripAt: [158, 1772], ang: 178, k: 600, side: -1, t, light: li, close: 3, owner: "hag.R" }), ga = hagArm({ from: [1320, 1500], to: gh.at.wrist, k: 600, light: li, elbow: [1250, 1900], owner: "hag.R" });
  const hold = gl.svg + ga.svg + gh.back + gh.front, mid = h.back + h.front + breath + to.svg + fire + h.hands + hold + halo, B = IL.blue({ faces: [[370, 910, 468]], t, a: 1 - f }), q = IL.pool({ x: tip[0], y: tip[1], r: 640, a: f, t });
  return g({ z: K(t, [x.t0, 1.0], [on, 1.08], [x.t1, 1.1]), at: [640, 1080] }, U.back + B.back + q.floor + U.mid + mid + U.front + q.dark + B.screen + q.screen);
}

// ================================================================ 11 SCREAM
function shot11A(t, x) {
  const sc = Math.max(x.cues.scream[0], x.t0 + .1) + .02, o = S(sc, sc + .1, t), back = K(t, [sc, 0], [sc + .16, 1], [sc + .5, .55], [31.4, .7]), hit = t < sc ? 0 : Math.exp(-(t - sc) * 7.5), sh = [6 * hit * Math.sin(t * 95), 6 * hit * Math.sin(t * 83 + 1)], shk = o * Math.sin(t * 61) * .7, rec = over(sc, sc + .24, t, .1), F0 = [488 - 46 * rec, 1560 + 10 * rec], q = 1 + .25 * hit * Math.sin(t * 30);
  const to = HE.tooth({ x: F0[0], y: F0[1], size: 130, len: .9, glow: 1 }), tip = to.at.tip, li = FL([tip[0], tip[1] - 30]), U = IU.under("SCREAM", t, { light: { x: tip[0], y: tip[1], r: 760 } });
  const w = hag("GAPE", { x: 600, y: 815, k: 880, t, light: li, past: (z) => { const r = K(z, [sc, 0], [sc + .16, 1], [sc + .5, .55], [31.4, .7]); return { x: 600 + 26 * r, y: 815 - 64 * r }; }, head: { yaw: -8 + 6 * back + 2 * shk, roll: -4 + 12 * back + 1.5 * shk, pitch: -10 * back, dx: 26 * back + 4 * shk, dy: -64 * back + 5 * shk, strays: 0, expr: ex({ name: "held", open: 1.3, tremble: 0, jaw: .4 }, "scream", o), look: [-.2, .9] }, armR: null });
  // the hand that held his wrist lets go and flies back into the dark
  const go = S(sc + .02, sc + .3, t), ha = go < 1 ? all(reach([1360, 1330], L([330, 1770], [1180, 1560], go), 820, t, { hand: "grip", close: 3 * (1 - S(sc, sc + .1, t)), ang: 182 - 20 * go, side: -1, size: .9, elbow: [1180, 1880] }, li)) : "";
  const h = him("bust", { x: 150 - 62 * rec, y: 1470, k: 520, t, light: li, eyes: "see", comb: { teeth: 8 }, lean: -5 * rec, head: { yaw: 88, roll: -4 - 9 * rec, look: [.6, -.5], expr: ex({ name: "awe", lid: 1.34, pp: .7 }, "recoil", S(sc - .06, sc + .06, t)), blink: 0, noBlink: true, tears: .9 }, armR: { grip: F0, hand: "pinch", z: "split" }, armL: null });
  return flame(U, { ...IP.poolAt("SCREAM"), x: tip[0], y: tip[1] }, t, all(w) + h.back + h.front + to.svg + HE.toothFlame({ x: tip[0], y: tip[1], size: 135 * q, t, breath: -.7 * hit }).svg + h.hands + ha, { z: K(t, [x.f0, 1.0], [sc, 1.0], [sc + .12, 1.06], [31.4, 1.1]), at: [560, 1000], d: sh });
}
function shot11B(t, x) {
  const e = x.cues.eyesOpen, op = [e[0], e[1], e[2], e[2] + .06, e[3], e[4], e[4] + .05, e[5], e[6]], big = S(e[6], e[6] + .1, t), tr = .5 + .5 * Math.sin(t * 17), F0 = [392 + 2 * Math.sin(t * 31), 1500], li = FL([F0[0], F0[1] - 90]), U = IU.under("SCREAM.wall", t, { light: { x: F0[0], y: 1420, r: 560 } });
  const c = crowd("eyes", { t, open: op, light: li, list: [[170, 650, 200], [400, 575, 165], [660, 600, 175], [915, 660, 205], [330, 900, 240], [590, 830, 215], [900, 930, 270], [560, 1120, 300], [800, 1300, 620]] }), h = him("stand", { headAt: [205 - 14 * big, 1450 + 6 * big], k: 320, t, light: li, eyes: "see", comb: { teeth: 8 }, head: { yaw: 158 + 6 * S(31.8, 32.2, t), roll: -4 * big }, armR: { grip: F0, hand: "pinch" }, armL: { to: [70, 2050], hand: "hang" } });
  const to = HE.tooth({ x: F0[0], y: F0[1], size: 84, len: .85, glow: 1 });
  return flame(U, { x: F0[0], y: 1420, r: 640 }, t, c.back + c.front + h.back + to.svg + HE.toothFlame({ x: to.at.tip[0], y: to.at.tip[1], size: 84 * (.92 + .1 * tr), t }).svg + h.front + h.hands, { z: K(t, [x.f0, 1.0], [x.f1, 1.08]), at: [560, 1000], d: [0, -5 * big] });
}

// ================================================================ 12 GAP
const sil = (q, f) => { const old = { ...M }; for (const c in M) if (typeof M[c] === "string" && /^#[0-9a-f]{6}$/i.test(M[c])) M[c] = IZ.mix(M[c], "#3a1a12", q); try { return f(); } finally { Object.assign(M, old); } };
function shot12(t, x) {
  const [a, b] = x.cues.squeeze, fe = x.cues.fingersEdge, u = clamp((t - a) / (fe - .12 - a)), mv = S(fe + .28, x.t1 + .25, t), U0 = { door: .36 + .16 * mv }, U = IU.under("GAP", t, { ...U0, glow: 1.15 + .25 * Math.sin(Math.PI * u), light: { x: lerp(560, 640, u), y: 1250, r: lerp(620, 470, u) } });
  const J = [0, .2, .4, .6, .8, 1].map((v) => U.at("jamb", v)), D = [0, .2, .4, .6, .8, 1].map((v) => U.at("edge", v)), gx = (D[3][0] + J[3][0]) / 2, id = uid("gp"), in_ = u > .4;
  // he goes on INTO the light: smaller, a dark warm shape against it, then behind the slab's edge; never see-through
  const far = S(.45, 1, u), k = lerp(lerp(236, 206, S(0, .5, u)), 158, far), h = u < 1 ? sil(.72 * S(.4, .8, u), () => him("squeeze", { x: lerp(gx + 40, gx + 6, S(0, .45, u)) - 290 * S(.62, 1, u) ** 1.3, y: lerp(lerp(1830, 1690, S(.08, .5, u)), 1652, far), k, t, light: FL([gx, 1000]), eyes: "see", comb: { teeth: 8 }, u: .5 * S(0, .45, u) + .5 * S(.6, 1, u) })) : null;
  const clip = `<clipPath id="${id}"><path d="M${D.map((p) => `${IZ.n(p[0])},${IZ.n(p[1])}`).join("L")}L${J.slice().reverse().map((p) => `${IZ.n(p[0])},${IZ.n(p[1])}`).join("L")}Z"/></clipPath>`, man = h ? (in_ ? clip + `<g clip-path="url(#${id})">${all(h)}</g>` : all(h)) : "";
  // five hands, one after the other, round the slab's edge
  const HN = [[0, .5, [-220, 1500], [250, 1720], 172, 1], [.2, .3, [-200, 500], [60, 1180], 8, 1], [.3, .66, [-160, 1980], [330, 1850], 0, 1], [.38, .14, [-120, 160], [120, 760], 0, 1], [.46, .82, [160, 2200], [420, 1990], 0, 1]];
  const claws = HN.map(([d, v, root, el], i) => { const q = S(fe + d - .16, fe + d + .02, t); if (q <= 0) return ""; const p = U.at("edge", v), pull = 5 * wob(t, 1.4, i) * mv, to = L([p[0] - 260, p[1] + 150], [p[0] + 4 + pull, p[1]], q), an = [-16, 12, -26, 24, -40][i]; return all(reach(root, to, 420 + 20 * (i % 3), t, { hand: "edge", ang: an + 22 * (1 - q), side: 1, size: .92, elbow: el, owner: `hag.edge${i}` }, FL([p[0] + 200, 1000]))); }).join("");
  return flame(U, { x: lerp(560, 660, u), y: 1230, r: lerp(700, 620, u) }, t, man + claws, { z: K(t, [x.t0, 1.0], [x.t1, 1.08]), at: [600, 1000], d: [2.5 * Math.sin(t * 60) * mv, 0] });
}

// ================================================================ 35 COMES
function shot35(t, x) {
  const c = x.cues, [a, b] = c.handComes, p = c.pinch, f = clamp((t - p - .03) * 30 / 3), li = f < .5 ? FL([660, 1480]) : BL, P = IH.home("COMES", t, { flame: { x: 660, y: 1480 } }), q = IL.pool({ ...IP.poolAt("COMES"), x: 660, y: 1480, t, a: 1 - f });
  const w = (z) => { const v = K(z, [a, 0], [a + .3, .36], [a + .42, .4], [a + .9, .96], [b, 1]); return [lerp(1230, 560, v), lerp(700, 1090, v) - 95 * Math.sin(Math.PI * v) * (1 - .4 * v)]; }, G = w(t), dn = S(a + .5, b, t), pr = S(b - .06, b + .08, t) * (1 - .5 * S(b + .1, b + .4, t)), st = S(b + .06, b + .2, t) - S(b + .24, b + .4, t);
  const o = HA.limb("offer", { from: [-260, 1180], to: [330, 1180 + 9 * pr + 3 * wob(t, .4)], bend: 1, k: 640, size: "man", sleeve: "tunic", cord: true, light: li, ang: -4 + 2.5 * pr, u: .55 * st, to2: "clasp", owner: "him.R" });
  const r = hag("REACH", { root: [1330, 620], k: 640, t, light: li, owner: "hag", armR: { to: [G[0], G[1] + 7 * pr], hand: "grab", next: "laid", u: S(a + .45, b - .02, t), ang: lerp(152, 172, dn), side: -1, elbow: [1120 + 60 * (1 - dn), 900 - 160 * (1 - dn)] } });
  const pc = S(p - .34, p - .03, t), pl = pc > 0 ? all(reach([1360, 1820], L([1190, 1700], [668, 1452], pc), 640, t, { hand: "pinch", close: S(p - .08, p, t), ang: 196, side: -1, size: .72, elbow: [1130, 1770], owner: "hag.L" }, li)) : "";
  const to = HE.tooth({ x: 660, y: 1560, size: 170, len: .4, glow: 1 - .7 * f }), tp = to.at.tip, dy = S(p - .03, p + .06, t), fire = dy < 1 ? HE.toothFlame({ x: tp[0], y: tp[1], size: 170 * (1 - .75 * dy), t, dying: dy, breath: -.35 * Math.sin(Math.PI * clamp((t - a) / 1)) }).svg : "", s = clamp((t - p) / .3), smoke = s > 0 && s < 1 ? `<path d="M${tp[0]},${tp[1] - 20}q${IZ.n(-18 + 20 * s)},${IZ.n(-40 * s - 20)} ${IZ.n(4 + 8 * s)},${IZ.n(-90 * s - 30)}t${IZ.n(-6)},${IZ.n(-90 * s)}" fill="none" stroke="${M.star}" stroke-width="7" stroke-linecap="round" opacity="${IZ.n(.6 * (1 - s))}"/>` : "";
  const B = f > 0 ? IL.blue({ faces: [[560, 1100, 380]], t, a: .8 * f }) : { back: "", screen: "" };
  return g({ z: K(t, [x.t0, 1.0], [x.t1, 1.07]), at: [560, 1220] }, P.back + B.back + q.floor + o.under + o.sleeve + all(r) + o.over + to.svg + fire + pl + smoke + P.front + q.dark + q.screen + B.screen + P.light);
}

// ================================================================
const BY = { 1: shot1, 2: shot2, 3: shot3, 4: { A: shot4A, B: shot4B }, 5: shot5, 6: { A: shot6A, B: shot6B }, 7: { A: shot7A, B: shot7B }, 8: { A: shot8A, B: shot8B }, 9: { A: shot9A, B: shot9B, C: shot9C }, 10: shot10, 11: { A: shot11A, B: shot11B }, 12: shot12, 35: shot35, 36: shot36 };
export function draw(shot, t, x) { const f = BY[shot]; return typeof f === "function" ? f(t, x) : f[x.framing](t, x); }

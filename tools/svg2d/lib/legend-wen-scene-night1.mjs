// The Wendigo: SCENES 1-7 and 9-15 (night 1 and 2): full pictures with their movement. SA (Opus 5.6), 22 Dec 2026. The board draws shot(n, t, x) straight into the film (it adds defs, grade, vignette, grain, captions).
// ============================== USAGE ==============================
//   import { SHOTS, shot } from "./legend-wen-scene-night1.mjs";     shot(n, t, x) -> svg body.   x = the board's kit { shot, t0, t1, u, framing, f0, f1, cues, talk(id, t), word(id, n) }
//   Shot 3 is WX.bowlShot({ t, u, growl }) of legend-wen-props.mjs, the same call as shot 32.
//   One function per framing. Movement = keyed tracks K(t, [[time, value], ...]) and settle(t, a, b) on board time; heads carry their own past, so hair and plaits lag. cam() = one solid push on room and people.
// ===================================================================
import * as WL from "./legend-wen-look.mjs";
import * as WP from "./legend-wen-plan.mjs";
import * as WR from "./legend-wen-room.mjs";
import * as WX from "./legend-wen-props.mjs";
import * as WO from "./legend-wen-outside.mjs";
import * as B from "./folklore/cast/wendigo.mjs";
import { dadHead, eyesInDark, blinkAt as dadBlink } from "./folklore/cast/wen-dad-head.mjs";
import { kid, bedBlanket, josieBody, broBody } from "./folklore/cast/wen-kids.mjs";
import { bowlDad } from "./legend-wen-scene-bowl.mjs";
import { blinkAt as kidBlink } from "./folklore/cast/wen-kids-heads.mjs";
const { M, E, clamp, lerp } = WL, TAU = Math.PI * 2;
export const SHOTS = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15];

// ---------- movement
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => clamp((t - a) / (b - a)), E3 = (t, a, b) => ease(seg(t, a, b));
const mixv = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
// keyed track with an eased way between the keys
const K = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return mixv(k[i - 1][1], k[i][1], E3(t, k[i - 1][0], k[i][0])); return k[k.length - 1][1]; };
// 0 -> 1 from a to b with one small overshoot that dies within .4 s
const settle = (t, a, b, os = 0.06) => E3(t, a, b) + os * Math.sin(Math.PI * E3(t, lerp(a, b, 0.72), b + 0.38));
const bump = (t, t0, d) => { const u = (t - t0) / d; return u <= 0 || u >= 1 ? 0 : u < 0.4 ? ease(u / 0.4) : 1 - ease((u - 0.5) / 0.5); };
const wav = (t, p, ph = 0) => Math.sin(TAU * t / p + ph);
// one solid push: z about p, drift d; room and people together
const cam = (svg, z, [px, py] = [540, 960], [dx, dy] = [0, 0]) => `<g transform="matrix(${z.toFixed(5)} 0 0 ${z.toFixed(5)} ${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)})">${svg}</g>`;
const push = (x, a = 1, b = 1.04) => lerp(a, b, ease(0.08 + 0.84 * seg(x.now, x.f0, x.f1)));

// ---------- people. hd(t) -> { dyaw, droll, pitch, look, expr, talk, blink ... }: a function, so the hair knows where the head was
const life = (t, s, a = 1) => ({ y: a * (1.5 * wav(t, 3.1, s) + 0.7 * wav(t, 1.9, s * 2)), r: a * (0.9 * wav(t, 3.7, s * 1.7) + 0.4 * wav(t, 2.3, s)), p: a * 1.1 * wav(t, 2.9, s * 0.6) });
function dad(pose, st, t, hd = () => ({}), alive = 1) {
  const b = B.dadBody(pose, { light: 1, ...st, t }), q = hd(t), H = b.at.headAt, L = (v) => life(v, 1.3, alive), R = (v) => H.roll + (hd(v).droll ?? 0) + L(v).r, { dyaw = 0, droll, pitch = H.pitch, blink = 0, dpitch = 0, ...rest } = q;
  const h = dadHead({ expr: "smile", seed: 1, light: st.light ?? 1, rim: st.rim, g: st.g ?? { crawl: 2, lie: 2 }[pose] ?? 1, ...H, ...rest, t, blink: Math.max(blink, dadBlink(t, 5) * (q.noBlink ? 0 : 1)), yaw: H.yaw + dyaw + L(t).y, roll: R(t), pitch: pitch + dpitch + L(t).p, past: (v) => ({ x: H.x, y: H.y, roll: R(v) }) }), w = b.headWrap ?? ((s) => s);
  return { b, h, body: b.back + b.front, head: h.back + h.front, main: w(h.back) + b.back + b.front + w(h.front), under: b.under ?? "", over: b.hands, overTable: b.overTable ?? "" };
}
const SEED = { josie: 1, brother: 4 };
function child(who, pose, st, t, hd = () => ({}), prop = "", alive = 1) {
  const s = SEED[who], q = hd(t), L = (v) => life(v, s * 2.1, alive), { dyaw = 0, droll = 0, blink = 0, dpitch = 0, noBlink, ...rest } = q, b0 = who === "josie" ? 0 : { windowKneel: -4, windowBust: -4 }[pose] ?? 0, pt = q.pitch ?? { windowBust: -4 }[pose] ?? b0;
  return kid(who, pose, { seed: s, light: 1, ...st, t }, { seed: s, ...rest, t, dyaw: dyaw + L(t).y, droll: droll + L(t).r, pitch: pt + dpitch + L(t).p, blink: Math.max(blink, noBlink ? 0 : kidBlink(t, s)), past: (v) => ({ x: st.k * 0.012 * (hd(v).dyaw ?? 0), y: 0, roll: (hd(v).droll ?? 0) + L(v).r }) }, prop);
}
// st whose x, y put the head on [hx, hy] at rest (breath stays free)
const dadOn = (pose, st, [hx, hy]) => { const h = B.dadBody(pose, { x: 0, y: 0, ...st, beamY: undefined, near: { hide: true }, far: { hide: true }, t: 0, breath: 0 }).at.headAt; return { ...st, x: hx - h.x, y: hy - h.y }; };
const kidOn = (who, pose, st, [hx, hy]) => { const h = (who === "josie" ? josieBody : broBody)(pose, { x: 0, y: 0, ...st, t: 0, breath: 0 }).at.headAt; return { ...st, x: hx - h.x, y: hy - h.y }; };
const xy = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
const spoon = (b, o = {}) => WX.spoon({ ...b.at.spoon, ...o }).svg;
const NIGHT = () => WL.mix(E.ink, M.iceL, 0.17), dim = (op, y = 1920) => `<rect x="-200" y="-100" width="1500" height="${y + 100}" fill="${NIGHT()}" opacity="${op}"/>`;
// violet shade on the room behind the people, with a hand-cut pool of candle light left open (key-I1, I3: dark logs, bright faces)
const veil = (op, P) => `<path fill-rule="evenodd" d="M-200-200H1300V2100H-200ZM${P.map((p) => p.join(" ")).join("L")}Z" fill="${WL.mix(E.ink, M.logD, 0.3)}" opacity="${op}"/>`;
const POOL1 = [[-60, 1420], [30, 980], [170, 700], [420, 560], [660, 600], [820, 820], [900, 1120], [1010, 1420]], POOL2 = [[-80, 1720], [-40, 1080], [120, 760], [380, 560], [700, 470], [980, 640], [1130, 980], [1160, 1720]];
const N1 = { n: 5, len: "long" }, N2 = { n: 5, len: "short" };

// ================= 1 TABLE: frame 0 =================
function s1(t, x) {
  const c = x.cues, sink = settle(t, 0.1, 0.62, 0.1) + 0.35 * settle(t, c.creak[1], c.creak[1] + 0.5, 0.1), R = WR.room("TABLE", t, { candles: { ...N1, hide: [3] }, oneCurtain: true }), b = R.at("bowl"), c5 = R.at([217, 247, 74]);
  const d = dad("kneelTable", { x: 650, y: 520, k: 380, beamY: 140, light: -1, sink, tableY: 1290 }, t, (v) => ({ expr: { name: "smile", ms: 1.3, mw: 1.12, low: 0.24 }, look: K(v, [[0, [-0.75, 0.55]], [1.45, [-0.75, 0.55]], [1.6, [-0.6, 0.75]]]), droll: -2.5 * settle(v, 0.15, 0.7), dpitch: 2 * settle(v, 0.2, 0.75), blink: bump(v, 1.05, 0.36), noBlink: true }));
  const j = child("josie", "sitTable", { x: 238, y: 1235, k: 250, near: { pose: "holdSpoon", grip: [318 + 1.5 * wav(t, 1.7), 1330 + 2 * wav(t, 1.3) + 3 * E3(t, 0.4, 0.8)] }, far: { hide: true } }, t, (v) => ({ expr: "uneasy", look: [0.7, -0.62], pitch: K(v, [[0, -10], [0.3, -10], [0.75, -15]]), droll: 2.5 * settle(v, 0.35, 0.85), talk: x.talk("L01", v), noBlink: true, blink: bump(v, 1.78, 0.27) }));
  return cam(R.back + veil(0.34, POOL1) + d.main + WO.dust(t - c.creak[0] + 0.28, { x0: 470, x1: 1060, y: 146 }) + WO.dust(t - c.creak[1] - 0.05, { x0: 620, x1: 1060, y: 146, seed: 5, n: 22 }) + R.mid + j.b.parts.under + j.svg + R.front + WX.bowl({ x: b.x, y: b.y, k: b.s, t, light: -1, shadow: true, growl: seg(t, c.growl[0], c.growl[0] + 1.2) }).svg + spoon(j.b) + j.b.hands + d.overTable + WX.candle({ x: c5.x, y: c5.y, k: c5.s, len: "long", t, seed: 9 }).svg + R.light, lerp(1, 1.04, E3(t, 0.2, 2.45)), [400, 960]);
}

// ================= 2 FACE =================
function s2(t, x) {
  const R = WR.room("FACE", t, { bare: true }), w = x.word("L02", "hungry."), dn = (v) => E3(v, w - 0.16, w - 0.02) - E3(v, w + 0.25, w + 0.42);
  const d = dad("kneelTable", dadOn("kneelTable", { k: 700, light: -1, near: { hide: true } }, [500, 1080]), t, (v) => ({ expr: { from: { name: "smile", ms: 1.1 }, to: { name: "pleased", mo: 0 }, u: 0.6 * E3(v, 2.5, 3.2) }, look: mixv([-0.55, 0.5], [-0.25, 1], dn(v)), droll: 2 * settle(v, 2.45, 3.0) - 3 * settle(v, 3.5, 4.1), dpitch: 4 * dn(v - 0.1), talk: x.talk("L02", v), blink: Math.max(bump(v, 2.9, 0.42), 0.35 * dn(v)), noBlink: true }));
  return cam(R.back + R.mid + d.main + R.front + R.light, push(x), [500, 1080]);
}

// ================= 3 BOWL (32 is the same camera: legend-wen-scene-bowl.mjs) =================
const s3 = (t, x) => bowlDad(t, x);

// ================= 4 FRAME =================
function s4A(t, x) {
  const cut = x.cues.cut1, R = WR.room("FRAME", t, { candles: N1, marks: { dad: 3, beam: true, josieToday: E3(t, cut - 0.05, cut + 0.2) } });
  const j = child("josie", "standPost", { x: 543, y: 2212, k: 239 }, t, (v) => ({ expr: { from: "uneasy", to: "smallSmile", u: E3(v, 6.6, 7.0) }, look: K(v, [[6.6, [-0.6, -0.4]], [6.85, [-0.1, -0.95]], [7.9, [-0.1, -0.95]], [8.1, [-0.8, -0.35]]]), pitch: K(v, [[6.55, -2], [6.95, -9]]), droll: -3 * settle(v, 8.1, 8.55) }), "", 0.5), c = xy(j.b.at.crown);
  const dn = settle(t, 6.45, 7.05, 0.05), sl = E3(t, cut - 0.12, cut + 0.06) - E3(t, cut + 0.16, cut + 0.42), aw = settle(t, 8.12, 8.6, 0.05), kn = [c[0] - 14 - 70 * (1 - dn) + 22 * sl - 78 * aw, c[1] - 6 - 120 * (1 - dn) - 74 * aw];
  const d = dad("measure", dadOn("measure", { k: 330, flip: true, light: 1, beamY: 330, near: { hide: true }, far: { pose: "hold", grip: kn, ang: 18 - 12 * (1 - dn), holds: "knife", touch: { id: "josie", at: kn } } }, [235, 900]), t, (v) => ({ expr: "loving", look: K(v, [[7.3, [0.8, 0]], [7.5, [0.9, -0.25]], [8.1, [0.9, -0.25]], [8.3, [0.75, 0.2]]]), droll: 4 * settle(v, 7.95, 8.5), dyaw: 3 * E3(v, 7.4, 7.7) }));
  return cam(R.back + R.mid + j.svg + d.main + WX.knife({ x: kn[0], y: kn[1], k: 9, light: 1 }).svg + d.over + R.front + R.light, push(x), [480, 900]);
}
function s4B(t, x) {
  const up = lerp(0.12, 1, 0.86 * E3(t, x.f0 - 0.1, x.f0 + 1.0) + 0.14 * E3(t, x.f0 + 0.6, x.f1 + 0.2)), R = WR.room("FRAME", t, { up, candles: N1, marks: { dad: 3, beam: true, josieToday: 1 } }), m = R.at("beamMark"), to = [m.x + 150, m.y + 30 + 3 * wav(t, 2.6)];
  const a = B.longArm({ from: [m.x - 40, m.y + 1560], to, k: 335, g: 1, reach: 1, bend: 1, l: [2, 2.35], bare: 1.3, light: 1, t, hand: { pose: "flat", ang: -100 + 1.5 * wav(t, 3) } });
  return R.back + R.mid + a.front + R.front + R.light;
}

// ================= 5, 14 RING =================
// who's arm, how much room, how far closed; z / at = the crop
function ring(t, x, o) {
  const R = WR.room("RING", t, { candles: o.candles }), k0 = { k: 300, flip: true, sleeve: o.sleeve ?? 0 }, q = child(o.who, "armOut", { ...kidOn(o.who, "armOut", k0, o.head), lean: o.lean ?? 0 }, t, o.kid), A = q.b.at.arm;
  const d = dad("lean", dadOn("lean", { k: o.k, g: o.g, flip: true, light: 1, lean: o.dlean ?? 0, near: { ring: true, grip: [A.x, A.y], r: A.r + o.gap, u: o.close, ang: 35, wristAng: 215 } }, o.face), t, o.dad);
  return cam(R.back + R.mid + d.main + d.under + q.svg + d.over + R.front + R.light, o.z, [A.x, A.y], o.to ? [o.to[0] - A.x, o.to[1] - A.y] : [0, 0]);
}
const s5 = (t, x) => {
  const a = x.framing === "A", nod = (v) => { let s = 0; for (let i = 0; i < 4; i++) s += bump(v, x.cues.hum[0] + i * 0.35, 0.34); return s; };
  return ring(t, x, { who: "josie", candles: N1, k: 420, g: 1, gap: lerp(46, 38, settle(t, 11.0, 11.6)), close: E3(t, 10.55, 11.25), head: [760, 980], face: [372, 800], z: a ? push(x, 1.5, 1.56) : push(x, 1.0, 1.04), to: a ? [560, 1395] : null, dlean: 1.2 * nod(t),
    kid: (v) => ({ expr: a ? { from: "uneasy", to: "smallSmile", u: 0.5 * E3(v, 11.4, 11.9) } : { from: "uneasy", to: "smallSmile", u: 0.5 + 0.5 * E3(v, 12.4, 12.9) }, look: a ? K(v, [[10.8, [-0.6, -0.4]], [11.0, [-0.6, 0.8]], [11.7, [-0.6, 0.8]], [11.9, [-0.65, -0.45]]]) : [-0.6, -0.5], dpitch: 5 * (E3(v, 10.95, 11.2) - E3(v, 11.7, 12.0)), droll: 1.4 * nod(v - 0.12) }),
    dad: (v) => ({ expr: a ? { from: "smile", to: "tooThin", u: E3(v, 10.9, 11.4) * 0.8 } : "humming", look: a ? [0.6, 0.75] : K(v, [[12.2, [0.6, 0.6]], [12.5, [0.75, 0.25]]]), talk: x.talk("L04", v), dpitch: 3.5 * nod(v), droll: 2 * nod(v) }) });
};
const s14 = (t, x) => (x.framing === "A" ? ring(t, x, { who: "josie", sleeve: 0.4, candles: N2, k: 480, g: 2, gap: 18, close: E3(t, 40.2, 40.95), head: [760, 980], face: [360, 780], z: push(x, 1.4, 1.46), to: [560, 1390],
    kid: (v) => ({ expr: "afraid", look: K(v, [[40.7, [-0.6, 0.7]], [41.2, [-0.6, 0.7]], [41.4, [-0.7, -0.5]]]), droll: 3 * settle(v, 40.7, 41.2) }), dad: (v) => ({ expr: "pleased", look: K(v, [[41.2, [0.6, 0.75]], [41.5, [0.75, 0.2]]]), talk: x.talk("L13", v), dpitch: 3 * E3(v, 40.6, 40.95) }) })
  : ring(t, x, { who: "brother", candles: N2, k: 480, g: 2, gap: 48, close: E3(t, 42.05, 42.7), head: [760, 1010], face: [372, 800], z: push(x, 1.0, 1.04), lean: 1.6 * settle(t, 42.5, 43.1),
    kid: (v) => ({ expr: "afraid", look: K(v, [[42.4, [-0.7, 0.7]], [43.0, [-0.7, 0.7]], [43.2, [-0.75, -0.45]]]), droll: 3 * settle(v, 42.5, 43.1) }), dad: (v) => ({ expr: { from: "pleased", to: "tooThin", u: E3(v, 42.4, 42.9) }, look: K(v, [[42.9, [0.6, 0.75]], [43.2, [0.7, 0.3]]]), talk: x.talk("L14", v), dpitch: 3 * E3(v, 42.3, 42.7) }) }));

// ================= 6 WINDOW =================
function s6A(t, x) {
  const hor = WR.horizon("WINDOW"), LK = WO.lake({ box: [250, 370, 1090, 1262], hor, front: false, lights: [1, 1], prints: null, t }), l = LK.at.lights.map(xy), R = WR.room("WINDOW", t, { candles: N1, out: LK.svg });
  const w1 = x.word("L05", "lights"), w2 = x.word("L05", "across"), g = K(t, [[x.f0, [l[0][0] - 40, l[0][1] + 400]], [w1 - 0.82, [l[0][0] - 36, l[0][1] + 392]], [w1 + 0.02, l[0]], [w2 + 0.12, l[0]], [w2 + 0.42, l[1]]]), tap = 9 * (bump(t, w1, 0.3) + bump(t, w2 + 0.4, 0.3));
  const q = child("brother", "windowKneel", { ...kidOn("brother", "windowKneel", { k: 384 }, [214, 1030]), lean: 2 * E3(t, w2, w2 + 0.4), near: { grip: [g[0] - 4 + tap * 0.4, g[1] + 12], l: [0.86, 0.86] } }, t, (v) => ({ expr: "puzzled", look: K(v, [[w1 - 0.5, [0.7, -0.1]], [w1 - 0.3, [0.8, -0.35]]]), talk: x.talk("L05", v), dyaw: -6 * E3(v, 14.2, 14.5), droll: 3 * settle(v, w2, w2 + 0.5) }));
  const m = xy(q.h.at.mouth), a = 0.2 + 0.22 * (0.5 + 0.5 * wav(t, 2.4)) + 0.2 * x.talk("L05", t), fog = `<ellipse cx="${(m[0] + 120).toFixed(1)}" cy="${(m[1] - 30).toFixed(1)}" rx="${(92 + 60 * a).toFixed(1)}" ry="${(74 + 46 * a).toFixed(1)}" fill="${M.iceL}" opacity="${(a * 0.7).toFixed(3)}"/><ellipse cx="${(m[0] + 112).toFixed(1)}" cy="${(m[1] - 26).toFixed(1)}" rx="${(56 + 40 * a).toFixed(1)}" ry="${(44 + 32 * a).toFixed(1)}" fill="${M.iceL}" opacity="${(a * 0.6).toFixed(3)}"/>`;
  return cam(R.back + R.mid + fog + q.svg + R.front + R.light, push(x), [570, 880]);
}
function s6B(t, x) {
  const h = x.cues.humStop, R = WR.room("WINWIDE", t, { candles: N1 });
  const d = dad("lookBack", dadOn("lookBack", { k: 300, light: 1 }, [690, 830]), t, (v) => ({ expr: { from: "humming", to: "smile", u: E3(v, h, h + 0.2) }, dyaw: -58 * (1 - settle(v, h + 0.12, h + 0.75, 0.04)), droll: -6 * (1 - settle(v, h + 0.12, h + 0.75)), look: K(v, [[h, [-0.7, 0.3]], [h + 0.18, [0.2, 0.15]], [h + 0.8, [-0.15, 0.25]]]), noBlink: v < 17.3 }));
  const q = child("brother", "windowBust", { ...kidOn("brother", "windowBust", { k: 430 }, [330, 1330]), light: 1 }, t, (v) => ({ expr: { from: "puzzled", to: "afraid", u: E3(v, 17.0, 17.25) }, dyaw: -14 + 10 * settle(v, 17.15, 17.55), look: K(v, [[16.95, [-0.45, 0.1]], [17.08, [0.95, -0.2]]]), talk: x.talk("L05", v), noBlink: v > 16.9 }), "", 0.7);
  return cam(R.back + d.main + R.mid + q.svg + R.front + R.light, push(x), [660, 860]);
}

// ================= 7 DOOR =================
const OPEN = [232, 420, 761, 1649];
function s7A(t, x) {
  const u = clamp(lerp(0.1, 0.99, seg(t, x.f0, x.f1 - 0.02)) + 0.012 * wav(t, 0.9)), gust = 0.55 + 0.45 * E3(t, x.f0, x.f0 + 0.5), R = WR.room("DOOR", t, { door: 1, candles: { ...N1, duck: 0.6 * gust, wind: 1 }, blown: 0.3 });
  const d = dad("doorOut", { rect: OPEN, k: 286, u, light: 1 }, t, (v) => ({ expr: "smile", look: K(v, [[18.4, [0.5, 0.2]], [18.8, [-0.4, 0.5]]]) }));
  return cam(R.back + d.main + d.over + WO.snowBlow(t, gust, { from: [497, 1100] }) + R.mid + R.front + R.light, push(x), [500, 1000]);
}
function s7B(t, x) {
  const dr = 0.6 - 0.06 * settle(t, 20.1, 20.5) - 0.54 * E3(t, 20.55, 21.2), R = WR.room("DOOR", t, { door: Math.max(0, dr), candles: { ...N1, duck: 0.6 * E3(dr, 0.02, 0.4), wind: clamp(dr * 2) }, blown: 0.3 }), e = R.at("doorEdge"), uu = E3(t, 19.75, 20.15) - E3(t, 21.02, 21.16), k = e.s * 37;
  const a = B.doorHand({ edge: [e.x, e.y], k, side: -1, u: 1, from: [e.x + 1.5 * k, e.y + 0.7 * k], light: 1, t }), id = WL.uid("dh"), dx = (1 - uu) * 0.9 * k;
  const hand = uu <= 0.001 ? "" : `<clipPath id="${id}"><rect x="${e.x.toFixed(1)}" y="${OPEN[1]}" width="${Math.max(0, OPEN[2] - e.x).toFixed(1)}" height="${OPEN[3] - OPEN[1]}"/></clipPath><clipPath id="${id}b"><rect x="-200" y="0" width="${(e.x + 200).toFixed(1)}" height="1920"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${dx.toFixed(1)} 0)">${a.under}</g></g><g clip-path="url(#${id}b)"><g transform="translate(${dx.toFixed(1)} 0)">${a.over}</g></g>`;
  return cam(R.back + hand + WO.snowBlow(t, 0.9 * E3(dr, 0.03, 0.45), { from: [lerp(740, 560, clamp(dr * 1.6)), 1100] }) + R.mid + R.front + R.light, push(x), [620, 960]);
}

// ================= 9 WINDOW from outside =================
function s9(t, x) {
  const a = x.framing === "A", c = x.cues.lightOut1, out = E3(t, c, c + 0.09) - 0.6 * bump(t, c + 0.09, 0.12), R = WR.room("WINOUT", t, { candles: N1, farLights: 2 - clamp(out) });
  const J = WP.headAt("WINOUT", "josie"), Q = WP.headAt("WINOUT", "brother");
  const j = child("josie", "windowBust", { ...kidOn("josie", "windowBust", { k: J.k }, [J.x, J.y]), light: 1 }, t, (v) => (a ? { expr: { from: "listening", to: "afraid", u: 0.6 * E3(v, c + 0.1, c + 0.3) }, look: K(v, [[24.2, [0.15, -0.2]], [24.4, [0.7, 0]], [25.2, [0.7, 0]], [25.38, [0.2, -0.3]]]), dyaw: K(v, [[24.3, 0], [24.6, 9], [25.2, 9], [25.5, 0]]), noBlink: v > 24.9 }
    : { expr: "serious", look: K(v, [[25.9, [0.2, -0.35]], [27.1, [0.2, -0.35]], [27.3, [0.7, 0.1]]]), dyaw: 9 * E3(v, 27.2, 27.55), droll: 3 * settle(v, 27.2, 27.7), talk: x.talk("L08", v) }));
  const q = child("brother", "windowBust", { ...kidOn("brother", "windowBust", { k: Q.k }, [Q.x, Q.y]), light: -1 }, t, (v) => ({ expr: a ? { from: "puzzled", to: "shock", u: 0.7 * E3(v, c + 0.06, c + 0.25) } : { from: "shock", to: "afraid", u: E3(v, 25.8, 26.2) }, look: K(v, [[23.9, [-0.3, -0.35]], [24.5, [-0.7, -0.1]], [25.1, [-0.7, -0.1]], [25.3, [-0.2, -0.4]], [26.3, [-0.2, -0.4]], [26.5, [-0.7, 0]]]), dyaw: K(v, [[24.5, 0], [24.8, -9], [25.15, -9], [25.45, 0], [26.4, 0], [26.7, -8]]), talk: a ? x.talk("L07", v) : 0 }));
  return cam(R.back + R.mid + j.svg + q.svg + R.front + R.light + WO.powder(t, 0.5, { n: 26 }), a ? push(x, 1, 1.04) : push(x, 1.34, 1.4), a ? [540, 900] : [J.x + 30, 880], a ? [0, 0] : [110, 60]);
}

// ================= 10 - 13 TABLE2 =================
const J2 = [690, 1129], Q2 = [250, 1200], N2T = { ...N2, hide: [0] };
// the left table candle stands right of the pot here (his hands need the place): still five
const c0 = (R, t, duck = 0) => { const p = R.at([201, 212, 74]); return WX.candle({ x: p.x, y: p.y, k: p.s, len: "short", duck, t, seed: 3 }).svg; };
function bowls(R, t, o = {}) { const a = R.at([148.5, 218, 74]), b = R.at([195, 217, 74]); return { bro: (dx = 0, dy = 0) => WX.bowl({ x: a.x + dx, y: a.y + dy, k: a.s * 0.95, t, rings: o.rings, light: 1, shadow: true }).svg, jos: () => WX.bowl({ x: b.x, y: b.y, k: b.s * 0.95, t, rings: o.rings, light: 1, shadow: true }).svg }; }
function s10A(t, x) {
  const p = x.cues.potDown, R = WR.room("TABLE2", t, { candles: { ...N2T, duck: 0.25 * bump(t, p, 0.5) }, farLights: 1 }), P0 = R.at("potTable"), dn = E3(t, x.f0 - 0.15, p), y = P0.y - 330 * (1 - dn) ** 1.0, sh = 3.5 * Math.exp(-6 * Math.max(0, t - p)) * (t > p ? wav(t - p, 0.13) : 0), rg = seg(t, p, p + 0.9);
  const off = E3(t, p + 0.24, p + 1.6), op = E3(t, p + 0.16, p + 0.4), back = settle(t, 28.05, 28.6, 0.12);
  const j = child("josie", "bustFront", { ...kidOn("josie", "bustFront", { k: 340, u: 0 }, J2), lean: 5 * back, far: { hide: true } }, t, (v) => ({ expr: { from: "uneasy", to: "shock", u: 0.55 * E3(v, 28.0, 28.3) - 0.25 * E3(v, 29.0, 29.4) }, look: K(v, [[28.0, [-0.2, -0.8]], [28.6, [-0.35, 0.75]], [29.2, [-0.35, 0.75]], [29.5, [-0.1, -0.85]]]), droll: 3 * settle(v, 28.1, 28.6), pitch: K(v, [[28.0, -8], [28.6, 4]]), noBlink: v < 29.4 }));
  const q = child("brother", "tableBust", { ...kidOn("brother", "tableBust", { k: 299, u: 0 }, Q2), lean: -6 * back }, t, (v) => ({ expr: "shock", look: K(v, [[28.0, [0.5, -0.8]], [28.6, [0.7, 0.5]], [29.3, [0.7, 0.5]], [29.6, [0.5, -0.8]]]), droll: -4 * settle(v, 28.05, 28.55) }));
  const P = WX.pot({ x: P0.x - 40, y: y + sh, k: P0.s, lid: 1, steam: 0.6, t, shadow: dn > 0.93, light: 1 }), g = [P.at.knob.x - 95 * E3(t, p + 0.28, p + 0.9), P.at.knob.y - 590 * off ** 1.15];
  const A = B.armPot({ grip: g, from: [430 - 85 * off, -260 - 560 * off], bend: 1, k: 520, u: 1 - op, light: 1, patch: true }), bw = bowls(R, t, { rings: [rg, seg(t, p + 0.12, p + 1.05), seg(t, p + 0.24, p + 1.2)] }), jig = t > p ? 4 * Math.exp(-7 * (t - p)) * wav(t - p, 0.11) : 0;
  return cam(R.back + veil(0.24, POOL2) + R.mid + j.svg + q.svg + R.front + c0(R, t) + bw.bro(0, -Math.abs(jig)) + P.svg + A.front + R.light, push(x), [540, 1250]);
}
// Dad behind them: the same drawing in 10B, 11 and 13
const DADLIE = { x: 558, y: 740, k: 480, light: 1 };
function s10B(t, x) {
  const [a, b] = x.cues.crawl, u = seg(t, a - 0.25, b - 0.15), z = push(x, 0.84, 0.87), ov = WP.push("TABLE2", 0.84, [540, 1100]), R = WR.room("TABLE2", t, { over: ov, candles: { ...N2T, duck: 0.2 }, farLights: 1 }), T = ([px, py]) => [540 + (px - 540) * 0.84, 1100 + (py - 1100) * 0.84];
  const [dx, dy] = T([DADLIE.x, DADLIE.y]), d = dad("crawl", { ...DADLIE, x: dx, y: dy, k: 480 * 0.84, u }, t, (v) => ({ expr: "smile", look: K(v, [[30.8, [-0.6, 0.4]], [31.2, [0, 0.8]]]), noBlink: v < 31.3 }));
  const j = child("josie", "bustFront", { ...kidOn("josie", "bustFront", { k: 340 * 0.84, u: 0 }, T(J2)), lean: 3 }, t, (v) => ({ expr: "afraid", look: K(v, [[30.0, [0.2, 0.4]], [30.25, [0.85, -0.3]]]), dyaw: 16 * settle(v, 30.3, 30.8), droll: 2 * settle(v, 30.3, 30.8) })), q = child("brother", "tableBust", { ...kidOn("brother", "tableBust", { k: 299 * 0.84, u: 0 }, T(Q2)), lean: -3 }, t, (v) => ({ expr: "afraid", look: K(v, [[30.05, [0.6, 0.4]], [30.3, [0.9, -0.5]]]), dyaw: 6 * settle(v, 30.35, 30.9) }));
  const p = R.at("potTable"), P = WX.pot({ x: p.x - 40, y: p.y, k: p.s, lid: 1, steam: 0.6, t, shadow: true, light: 1 });
  return cam(R.back + veil(0.24, POOL2) + d.main + d.over + R.mid + j.svg + q.svg + R.front + c0(R, t) + bowls(R, t).bro() + P.svg + R.light, z / 0.84, [540, 900]);
}
function s11(t, x) {
  const w = x.word("L10", 0), R = WR.room("TABLE2", t, { candles: N2T, farLights: 1 }), p = R.at("potTable"), pu = seg(t, w - 0.02, w + 0.45);
  const d = dad("lie", DADLIE, t, (v) => ({ expr: "waiting", look: K(v, [[32.2, [0.15, 0.6]], [32.4, [-0.5, 0.6]], [33.2, [-0.5, 0.6]], [33.45, [0.2, 0.6]]]), droll: 1.5 * wav(v, 4) }));
  const q = child("brother", "tableBust", { ...kidOn("brother", "tableBust", { k: 299, u: 0 }, Q2), u: pu, lean: 2 * settle(t, w, w + 0.5) }, t, (v) => ({ expr: "stubborn", look: K(v, [[31.75, [0.3, 0.8]], [w, [0.3, 0.8]], [w + 0.15, [0.8, -0.1]]]), dyaw: 8 * settle(v, w + 0.05, w + 0.45), talk: x.talk("L10", v) }));
  const j = child("josie", "bustFront", { ...kidOn("josie", "bustFront", { k: 340, u: 0.5 }, [700, 1129]), u: 0.5 + 0.05 * wav(t, 2.6) - 0.16 * E3(t, w + 0.1, w + 0.5), far: { hide: true } }, t, (v) => ({ expr: "hungry", look: K(v, [[w + 0.2, [-0.2, 0.8]], [w + 0.5, [-0.7, 0.4]], [33.1, [-0.7, 0.4]], [33.4, [-0.2, 0.8]]]), dyaw: -9 * (E3(v, w + 0.3, w + 0.65) - E3(v, 33.2, 33.6)), pitch: 5 }));
  const P = WX.pot({ x: p.x + 20, y: p.y + 70, k: p.s, in: "broth", t, shadow: true, light: 1 }), g = xy(q.b.at.bowlHand), bw = R.at([148.5, 218, 74]), bowl = WX.bowl({ x: g[0] - 34, y: g[1] + 58, k: bw.s * 0.95, t, rings: [seg(t, w + 0.1, w + 1), seg(t, w + 0.25, w + 1.2), 0], light: 1, shadow: true }).svg;
  return cam(R.back + veil(0.24, POOL2) + d.main + d.over + R.mid + j.back + j.b.front + j.h.front + q.back + q.b.front + q.h.front + R.front + c0(R, t) + spoon(j.b) + j.b.hands + bowl + q.b.hands + P.svg + WX.steam({ x: P.at.mouth.x - 92, y: P.at.mouth.y, k: p.s, t, h: 38, dir: 0, amount: 0.8 }).svg + R.light, push(x), [640, 1050]);
}
function s12(t, x) {
  const R = WR.room("FACE", t, { bare: true, candles: N2 }), st = dadOn("lie", { k: 860, light: 1 }, [560, 1010]);
  const d = dad("lie", st, t, (v) => ({ expr: "smile", look: K(v, [[34.1, [0.1, 0.35]], [34.3, [0, 0.95]]]), droll: -34 + 1.5 * settle(v, 34.3, 35), blink: bump(v, 35.6, 0.46), noBlink: true }), 0.6);
  const j = child("josie", "backSmall", { x: 800, y: 1880 + 4.32 * 420, k: 420 }, t, (v) => ({ droll: 4 * settle(v, 34.0, 34.4), dyaw: -30 }));
  return cam(R.back + d.main + d.over + R.mid + j.svg + R.front + R.light, push(x, 1, 1.05), [560, 1010]);
}
function s13(t, x) {
  const a = x.framing === "A", eat = x.cues.eat, ov = WP.push("TABLE2", 1.24, [690, 1129], [-60, 30]), R = WR.room("TABLE2", t, { over: ov, candles: N2T, farLights: 1 }), T = ([px, py]) => [630 + (px - 690) * 1.24, 1159 + (py - 1129) * 1.24], p = R.at("potTable");
  const [dx, dy] = T([DADLIE.x, DADLIE.y]), d = dad("lie", { ...DADLIE, x: dx, y: dy, k: 480 * 1.24 }, t, (v) => ({ expr: "waiting", look: [0.15, 0.75] }));
  const sh = a ? 5 : 5 * (1 - E3(t, eat - 0.4, eat - 0.1)), u = a ? 0.34 : lerp(0.34, 1, E3(t, 38.55, eat + 0.1)) - 0.75 * E3(t, eat + 0.5, eat + 1.4), st = { ...kidOn("josie", "bustFront", { k: 422, u: 0.34 }, T(J2)), u, sleeve: 0, far: { hide: true } };
  const hd = (v) => (a ? { expr: "hungry", look: K(v, [[36.6, [-0.2, 0.85]], [36.95, [-0.2, 0.85]], [37.08, [0.95, -0.55]], [37.6, [0.95, -0.55]], [37.75, [-0.95, 0.2]], [38.35, [-0.95, 0.2]], [38.5, [-0.2, 0.9]]]), dyaw: K(v, [[37.05, 0], [37.35, 15], [37.65, 15], [38.05, -17], [38.4, -17], [38.7, 0]]), droll: 2 * settle(v, 37.7, 38.1) }
    : { expr: { from: "hungry", to: { from: "chew", to: "tearful", u: 0.6 }, u: E3(v, eat + 0.1, eat + 0.4) }, look: [-0.2, 0.9], blink: E3(v, eat + 0.02, eat + 0.2), tear: clamp((v - eat - 0.35) / 1.6) * 0.75, dpitch: 5 * settle(v, eat - 0.15, eat + 0.25), droll: 3 * settle(v, eat + 0.2, eat + 0.8), open: undefined });
  const j = child("josie", "bustFront", st, t, hd), jx = [2 * wav(t, 0.17) * sh / 5, 1.6 * wav(t, 0.13, 1) * sh / 5];
  const rel = a ? 0 : E3(t, eat + 0.35, eat + 0.9), q0 = kidOn("brother", "tableBust", { k: 360, u: 1 }, [T(Q2)[0] + 62, T(Q2)[1] - 6]), g0 = [q0.x + 0.86 * 360, q0.y + 0.34 * 360], q = child("brother", "tableBust", { ...q0, u: 1, lean: -3 * rel, far: { grip: [g0[0] - 60 * rel, g0[1] + 210 * rel], to: "rest", u: rel } }, t, (v) => ({ expr: a ? "stubborn" : { from: "stubborn", to: "afraid", u: E3(v, eat, eat + 0.4) }, look: a ? K(v, [[37.7, [0.7, 0.3]], [37.9, [0.85, -0.1]]]) : K(v, [[eat + 0.5, [0.85, 0]], [eat + 0.75, [0.4, 0.9]]]), dyaw: a ? 6 * E3(v, 37.8, 38.1) : 0, dpitch: 10 * (a ? 0 : E3(v, eat + 0.6, eat + 1.0)) }));
  const P = WX.pot({ x: p.x - 90, y: p.y + 60, k: p.s, in: "broth", t, shadow: true, light: 1 });
  return cam(R.back + veil(0.24, POOL2) + d.main + d.over + R.mid + j.back + j.b.front + j.h.front + q.back + q.b.front + q.h.front + R.front + c0(R, t) + `<g transform="translate(${jx[0].toFixed(2)} ${jx[1].toFixed(2)})">${spoon(j.b)}${j.b.hands}</g>` + q.b.hands + P.svg + WX.steam({ x: P.at.mouth.x, y: P.at.mouth.y, k: p.s, t, h: 27, dir: 0.1, amount: 0.75 }).svg + R.light, push(x), T(J2));
}

// ================= 15 BED =================
function s15(t, x) {
  const a = x.framing === "A", bs = x.cues.breathStop, R = WR.room("BED", t, { candles: { ...N2, lit: [1, 1, 0.8, 0, 0] }, farLights: 1 }), JH = WP.headAt("BED", "josie"), QH = WP.headAt("BED", "brother"), near = 28;
  const j = child("josie", "blanket", kidOn("josie", "blanket", { k: JH.k }, [JH.x + near, JH.y]), t, (v) => ({ expr: a ? "afraid" : { from: "afraid", to: "tender", u: 0.7 * E3(v, 46.5, 47.0) }, look: a ? [0.9, 0.1] : K(v, [[47.2, [0.9, 0.1]], [47.45, [0.5, 0.75]]]), talk: Math.max(x.talk("L15", v), x.talk("L17", v)), droll: 2 * settle(v, 43.9, 44.4) }), "", 0.5);
  const q = child("brother", "blanket", kidOn("brother", "blanket", { k: QH.k }, [QH.x - near, QH.y]), t, (v) => ({ expr: a ? { from: "listening", to: "afraid", u: E3(v, 44.9, 45.2) } : "listening", look: a ? [-0.9, 0] : K(v, [[47.7, [-0.9, 0]], [48.0, [-0.6, -0.5]]]), talk: x.talk("L16", v), droll: -2 * settle(v, 45.1, 45.5) }), "", 0.5);
  const eyes = a ? "" : eyesInDark({ x: 560, y: 560, w: 660, look: K(t, [[bs - 0.12, [0.1, -0.1]], [bs + 0.2, [-0.45, 0.85]]]), blink: bump(t, 46.95, 0.45), t });
  // the window's moon on the blanket: two hard pale panes, a bar between them
  const pane = (x0, w) => `M${x0} 1262L${x0 + w} 1268L${x0 + w - 150} 1700L${x0 - 150} 1690Z`, moon = `<path d="${pane(420, 190)}${pane(634, 180)}" fill="${M.iceL}" opacity="${(0.2 + 0.02 * wav(t, 5)).toFixed(3)}"/><rect x="-200" y="860" width="1500" height="1300" fill="${M.win}" opacity=".1"/>`;
  return cam(R.back + dim(0.84, 884) + `<rect x="-200" y="-400" width="1500" height="402" fill="${NIGHT()}"/>` + eyes + R.mid + j.svg + q.svg + R.front + moon + R.light, a ? push(x, 1.4, 1.46) : push(x, 1.04, 1.08), a ? [540, 1100] : [540, 800], a ? [0, -30] : [0, 120]);
}

const DRAW = { 1: s1, 2: s2, 3: s3, "4A": s4A, "4B": s4B, 5: s5, "6A": s6A, "6B": s6B, "7A": s7A, "7B": s7B, 9: s9, "10A": s10A, "10B": s10B, 11: s11, 12: s12, 13: s13, 14: s14, 15: s15 };
export function shot(n, t, x) { const X = { ...x, now: t, f0: x.f0 ?? x.t0, f1: x.f1 ?? x.t1 }, f = DRAW[n] ?? DRAW[`${n}${x.framing ?? "A"}`]; if (!f) throw new Error(`legend-wen-scene-night1: no shot ${n}`); return f(t, X); }

// Come tomorrow (Nale Ba): THE LANE, shots 1, 2, 3, 5, 6, 7, 8, 9B, 13B, 14, 17. SA (Opus 5.6), 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as SA from "./legend-nb-scene-lane.mjs";      the board does NB.resetIds() + NB.mood() first and adds grade, vignette, grain, captions
//   SA.draw(shot, t, x) -> svg body.   SA.HAS = the shots that stand.   x = the board's kit (kitAt): x.s seconds in the shot, x.word(id, n), x.voEnd(id), x.talk(id, t), x.f0
//   Each shot = states typed from SHOT-SPEC (tk = eased keys [[s, value], ...], dragged = the witch's own way of moving) -> set (legend-nb-lane), witch, people, light.
//   cutCam(q) is THE CAMERA of 1 and 14, earCam(q) the one of 3, 5, 13B.
//   reachIn(S, tip, k, o) = her right arm alone, from any shoulder point S (off the picture) to an exact tip: used where the arm of a pose would lie across the words.
// Pure functions of x. No random, no clock.
// ===================================================================
import * as NB from "./legend-nb-look.mjs";
import * as NP from "./legend-nb-plan.mjs";
import * as LN from "./legend-nb-lane.mjs";
import { makeAsha, makeRavi, camAt } from "./folklore/base/people/nale-ba.mjs";
import { NB_MOVES as N } from "./folklore/base/moves-nale-ba.mjs";
import { scene, resetIds } from "./folklore/base/figure.mjs";
import { blinkAt } from "./folklore/cast/nb-heads.mjs";
import { witch, dragged } from "./folklore/cast/nale-ba-witch.mjs";
const { M, E, clamp, lerp, mix } = NB, r1 = (v) => Math.round(v * 10) / 10, V = NP.VIEWS, F8 = 8 / 30;

// ---------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K, f = ease) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.24) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u));
const jolt = (t, at, d = .5) => { const u = (t - at) / d; return u <= 0 || u >= 1 ? 0 : u < .2 ? ease(u / .2) : 1 - ease((u - .2) / .8); };   // 3 f there, slowly back
const trailOf = (f, s) => { const a = f(s - F8), b = f(s); return [a[0] - b[0], a[1] - b[1]]; };   // where her head was 8 frames ago

// ---------- the people (once)
const ASHA = makeAsha(), RAVI = makeRavi(), MV = { hold: N.holdMouth({ a: ASHA, b: RAVI }), ear: N.earOn({ a: RAVI, side: "R", knock: .86 }), brow: N.foreheadOn({ a: RAVI, beat: .5 }) };

// ---------- light on people: a hard-edged violet shadow side away from the lamp, one thin warm rim on its side
function lit(svg, o = {}) {
  if (!svg) return ""; const id = NB.uid("l"), dir = o.dir ?? 1, w = o.w ?? 4, sh = (o.sh ?? 16) * dir;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-160" y="-160" width="1400" height="2240" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.4)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="b"/><feFlood flood-color="#2a1a5c" flood-opacity="${o.amt ?? 0.42}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.4)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? mix(E.flame, E.flameCore, .45)}" flood-opacity="${o.rim ?? 0.8}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const paint = (people, c, o) => lit(scene(people, [], c).svg, { sh: 0.05 * c.k, ink: Math.max(3.5, 0.02 * c.k), w: Math.max(3, 0.012 * c.k), ...o });
// a camera that puts the world point p of a person at a screen point, k px per head
const pinCam = (st, p, [x, y], k, yaw) => { const c = camAt(st, [x, y, k], { yaw, lt: 1 }), q = c.px(p); return camAt(st, [2 * x - q[0], 2 * y - q[1], k], { yaw, lt: 1 }); };
const wrap = (s, body) => `<g transform="${NP.push(s.z ?? 1, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`;

// ---------- the witch
const mute = (f) => { const K = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG"], keep = K.map((k) => globalThis[k]); K.forEach((k) => { globalThis[k] = null; }); try { return f(); } finally { K.forEach((k, i) => { globalThis[k] = keep[i]; }); } };
const reachIn = (S, tip, k, o = {}) => { const w = witch("ear", { x: S[0] + .3 * k, y: S[1] - 2.6 * k, k, tip, t: o.t ?? 0, fing: { ang: o.ang ?? -28, len: o.len ?? 1, dust: o.dust, drops: o.drops } }); return w.handsUnder + w.hands; };
const body = (w) => w.back + w.front, hands = (w) => w.handsUnder + w.hands;
const words = (S, w, i, dx = 0, dy = 0) => { const p = S.foot(w, i); return [p[0] + dx, p[1] + dy]; };

// =====================================================================================================================================
// CUT: the house cut open (1, 14)
// =====================================================================================================================================
function cutCam(q) { const S = LN.lane("CUT", q.t, q.set); return wrap(q, S.back + q.witch(S) + S.mid + q.kids(S) + S.front + S.light); }
function s1(x) {
  const s = x.s, t = x.t, K = [[0, 0], [.4, 1, 1.6]], g = (l) => dragged(s, K, l), k = 1.08 * V.CUT.people.witch[2], hd = (u) => [270 + 26 * dragged(u, K, .2), 676 + 8 * dragged(u, K, .2)];
  return cutCam({ t, z: lerp(1, 1.045, s / x.d), at: [600, 1000], set: { marks: 0, dust: .5 * seg(s, .4, .8) },
    witch: (S) => { const i = 7 * g(0), a = Math.min(6, Math.floor(i)), p = words(S, "TOMORROW", a), q = words(S, "TOMORROW", a + 1), tip = mixV(p, q, i - a), [hx, hy] = hd(s);
      const w = witch("read", { bone: 1, x: hx, y: hy, k, t, tip: [tip[0], tip[1] + 3], yaw: lerp(22, 34, g(.12)), roll: lerp(13, 19, g(.15)), fall: [.95, .3], fing: { dust: .4 + .6 * seg(s, .4, .7), ang: -20 }, mouth: 1.1, points: { look: [lerp(-.1, .7, g(.05)), .55] }, trail: trailOf(hd, s), breath: Math.sin(t * 1.4) });
      return LN.shadowUnder(hx - 330, 1530, 300, .4) + body(w) + hands(w); },
    kids: () => { const f = MV.hold.at(s + .6), [A, B] = f.people, e = seg(s, .55, .8); B.face = { ...B.face, look: [lerp(-.72, -.95, e), lerp(-.6, -.1, e)] }; return paint(f.people, camAt(MV.hold.at(.6).people[0], V.CUT.people.asha, { yaw: MV.hold.view, lt: 1 })); } });
}
// 14: they say it together, forehead against forehead, the wall between them. She is as tall as in 1 and bends down to him: legs and back at the left, neck and head under both words.
const B14 = [[0, .42], [.85, .625], [1.26, 1.125], [1.85, 1.625], [2.37, 2.125], [3.6, 3]];
function s14(x) {
  const s = x.s, t = x.t, that = x.word("L14", 6) - x.t0, sm = seg(s, that, that + .3), mt = tk(s, B14, (u) => u);
  return cutCam({ t, z: lerp(1.22, 1.29, s / x.d), at: [760, 1090], dy: -170, set: { marks: 2 },
    witch: () => { const w = witch("bow", { x: 640, y: 1306 + 3 * Math.sin(s * 2), k: 262, t, roll: 14, kind: 1, talk: x.talk("L14", t - .07), smile: .35 + .65 * sm, hand: [322, 1604], breath: Math.sin(t * 1.4) }); const id = NB.uid("c"); return LN.shadowUnder(210, 1610, 330, .42) + `<clipPath id="${id}"><path d="M-200-200H757V2100H-200Z"/></clipPath><g clip-path="url(#${id})">${body(w)}</g>`; },
    kids: () => { const f = MV.brow.at(mt), st = f.people[0], ref = MV.brow.at(1), nd = 2 * Math.sin(s * 4.2); st.face = { ...st.face, expr: ex(s, [[0, "proud"], [that, "giggle", .3]]), talk: x.talk("L14", t), look: [-.3, .1 + .02 * nd], blink: blinkAt(t, 4) };
      return paint([st], pinCam(ref.people[0], ref.at.forehead, [820, 1240], 140, -78), { dir: 1 }); } });
}

// =====================================================================================================================================
// WORDS: the door from the front (2)
// =====================================================================================================================================
function s2(x) {
  const s = x.s, t = x.t, S = LN.lane("WORDS", t, { dust: .6 * seg(s, .2, .8) }), g = (l) => dragged(s, [[0, 0], [0, 1, .9]], l), tm = x.word("L02", 5) - x.t0, k = 372;
  const hd = (u) => { const q = dragged(u, [[0, 0], [0, 1, .95]], .2); return [240 + 34 * q, 440 + 126 * q]; }, [hx, hy] = hd(s), p = words(S, "TOMORROW", 6), q = words(S, "TOMORROW", 7), tip = mixV(p, q, g(0));
  const lk = tk(s, [[0, [-.3, .5]], [x.word("L02", 4) - x.t0, [.1, .55]], [tm, [.75, .5]], [tm + .4, [.6, .85]], [x.d, [.85, .9]]]);
  const w = mute(() => witch("lean2", { bone: .8, x: hx, y: hy, k, t, tip: [900, 1356], lean: 20, yaw: 20, pitch: 8, roll: -46 + 5 * seg(s, 1.0, 1.5), fall: [0, 0], hair: .3, suck: bump((s - tm) / .7), mouth: .95 + .25 * bump((s - tm) / .8), points: { look: lk, size: 1.15 }, trail: trailOf(hd, s), breath: Math.sin(t * 1.4) }));
  return wrap({ z: lerp(1.03, 1, seg(s, 0, 1.6)), at: [540, 1200] }, S.back + body(w) + S.mid + reachIn([-330, 1500], [tip[0], tip[1] + 4], 400, { t, ang: -24, len: 1.05, dust: 1 }) + S.front + S.light);
}

// =====================================================================================================================================
// EAR: her head at the crack (3, 5, 13B)
// =====================================================================================================================================
function earCam(q) { const S = LN.lane("EAR", q.t, { crack: 1, ...q.set }), [x, y, k] = V.EAR.people.witch, w = witch("ear", { t: q.t, k, ...q.st, x: x + (q.st.dx ?? 0), y: y + (q.st.dy ?? 0) }); return wrap(q, S.back + body(w) + S.mid + hands(w) + S.front + S.light); }
function s3(x) {
  const s = x.s, t = x.t, op = x.word("L03", 4) - x.t0, hd = (u) => [30 * dragged(u, [[0, 0], [op, 1, .7]], .06), 10 * dragged(u, [[0, 0], [op, 1, .7]], .06)], [dx, dy] = hd(s), g = dx / 30;
  return earCam({ t, z: lerp(1, 1.05, s / x.d), at: [560, 960], st: { dx, dy, kind: clamp(s / .467), suck: .8 * (1 - clamp(s / .3)), mouth: 1, talk: x.talk("L03", t), smile: .55 + .35 * seg(s, op, op + .6), roll: 12 + 7 * g, yaw: 38 + 6 * g, points: { look: [lerp(.1, .9, seg(s, 1.4, 2.4)), .1], size: 1 }, trail: trailOf(hd, s) } });
}
function s5(x) {
  const s = x.s, t = x.t, dead = 1.65, sn = seg(s, .15, .25), sl = seg(s, .75, 1.5), hd = (u) => [44 * seg(u, .15, .25), -14 * seg(u, .15, .25)], [dx, dy] = hd(s), up = dragged(s, [[0, 0], [dead - .62, 1, .62]]);
  return earCam({ t, z: 1.08, at: [560, 960], st: { dx, dy, kind: lerp(1, .45, sl), smile: lerp(.9, 0, sl), talk: 0, mouth: .7, roll: lerp(19, 1, sn), yaw: lerp(44, 50, sn), points: { look: [1, lerp(.1, -.1, sn)], size: lerp(1, 1.9, seg(s, .6, 1.4)) }, trail: trailOf(hd, s), breath: Math.sin(t * 1.1), ...(up > .001 ? { tip: [884, lerp(1960, 1290, up)], fing: { ang: -70 } } : {}) } });
}
function s13(x) {
  const s = x.s - (x.f0 - x.t0), t = x.t, i = x.word("L13", 8) - x.f0, h = x.word("L13", 13) - x.f0, rd = 1 - seg(s, i - .06, i + .08), K = [[0, 0], [1.72, .4, .7], [h, 1, .8]], hd = (u) => [34 * dragged(u, K), 16 * dragged(u, K)], [dx, dy] = hd(s), g = dx / 34;
  return earCam({ t, z: lerp(1.02, 1.09, s / 3.43), at: [600, 1000], st: { dx, dy, kind: 1, talk: Math.max(.85 * rd, s >= i ? x.talk("L13", t) : 0), round: rd, smile: .7 * (1 - rd), roll: 10 + 12 * g, yaw: 38 + 8 * g, points: { look: [.95, .05] }, trail: trailOf(hd, s) } });
}

// =====================================================================================================================================
// FRONT: the house front (6, 9B)
// =====================================================================================================================================
const overRidge = (svg, y = 478) => { const id = NB.uid("c"); return `<clipPath id="${id}"><path d="M-200 ${y}H1300V2200H-200Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
function s6(x) {
  const s = x.s, t = x.t, [wx, wy, k] = V.FRONT.people.witch, u = tk(s, [[1.88, 0], [2.42, .6], [3.4, 1]], (v) => v), mk = seg(s, 2.82, 3.06), S = LN.lane("FRONT", t, { marks: s > 2.82 ? 1 : 0, markU: mk, dust: .6 * jolt(s, .76, 1) + .6 * jolt(s, 1.54, 1) });
  const A = words(S, "COME", 0, 2, 4), B = words(S, "TOMORROW", 0, 2, 4), off = (p, a = 1) => [p[0] - 34 * a, p[1] + 30 * a], tip = tk(s, [[0, off(A, 1.6)], [.5, off(A, 1.4)], [.76, A], [.98, A], [1.2, off(B, 1.5)], [1.54, B], [1.82, B]]), j = jolt(s, .79, .6) + jolt(s, 1.57, .32);
  // her arm goes over the ridge, comes back once more and leaves the scratch
  const m = S.mark(0), h0 = [wx + 14, 960], t1 = s < 2.61 ? tk(s, [[2.4, h0], [2.61, [wx + 40, 440]]]) : tk(s, [[2.61, [m.x0 + 16, 440]], [2.81, [m.x0, m.y0]], [2.83, [m.x0, m.y0]], [3.06, [m.x1, m.y1]], [3.18, [m.x1, m.y1]], [3.6, [m.x1 + 16, 440]]]), S1 = [t1[0] + (s < 2.61 ? -70 : 110), t1[1] - 625];
  const w = u < 1 ? witch("fold", { bone: 1, x: wx - 10 - 9 * j - 52 * seg(u, .12, .46) + 150 * seg(u, .62, .95), y: wy, k, t, u, tip, hang: { tip: h0, S: [h0[0] - 70, h0[1] - 625], ang: 80 }, lean: -3 * j, fall: [.95, .35], ...(u ? {} : { roll: 15 - 10 * j, pitch: 12 - 8 * j }), points: { look: [.8 * (1 - seg(u, .1, .4)), .5] }, fing: { ang: lerp(-20, -32, seg(s, .98, 1.4)), dust: .7 } }) : null;
  const arm = u > .58 && s < 3.6 ? overRidge(reachIn(S1, t1, k, { t, ang: s < 2.61 ? 80 : 106, len: .94, dust: s > 2.8 ? .9 : 0 })) : "";
  return wrap({ z: lerp(1.12, 1.16, s / x.d) + .34 * seg(s, 2.7, 3.7), at: tk(s, [[2.6, [430, 900]], [3.7, [640, 980]]]), dx: 30 * (1 - seg(s, 2.6, 3.7)) }, S.back + (u < .2 ? LN.shadowUnder(wx - 190, 1430, 260, .3) : "") + (w ? body(w) + hands(w) : "") + arm + S.mid + S.front + S.light);
}
function s9(x) {
  const s = x.s - (x.f0 - x.t0), t = x.t, mu = clamp((s - .06) / .46), S = LN.lane("FRONT", t, { marks: s > .06 ? 2 : 1, markU: s > .06 ? mu : 1, dust: 0 }), m = S.mark(1), tip = s < .53 ? [lerp(m.x0, m.x1, mu), lerp(m.y0, m.y1, mu)] : [m.x1 + 10 * seg(s, .53, .84), m.y1 - 430 * clamp((s - .53) / .32) ** 1.5];
  return wrap({ z: lerp(2.2, 2.26, s / .84), at: [820, 1140], dx: -250, dy: -200 }, S.back + S.mid + S.front + S.light + reachIn([tip[0] + 150, tip[1] - 560], tip, 170, { t, ang: 112, len: .94, dust: .8 }));
}

// =====================================================================================================================================
// LANE: from door to door (7)
// =====================================================================================================================================
function s7(x) {
  const s = x.s, t = x.t, S = LN.lane("LANE", t, {}), D = (d, i) => S.foots("door" + d, "TOMORROW", i);
  // the thin white line her finger leaves: ln(d, u) runs under the words of door d and on over the wall
  const ln = (d, u) => { const a = D(d, 0), b = D(d, 7), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + l * (.1 + .015 * Math.sin(u * 9 + d))]; };
  const line = (d, u) => { if (u <= -.28) return ""; const n = 12, l = Math.abs(D(d, 7)[0] - D(d, 0)[0]) / 60; return `<path d="${NB.taper(Array.from({ length: n + 1 }, (_, i) => ln(d, lerp(-.3, u, i / n))), 1.8 * l, 1.4 * l)}" fill="${M.chalk}"/>`; };
  const u3 = tk(s, [[0, .2], [.8, 1.3]], (u) => u), u1 = tk(s, [[1.6, -.25], [2.4, .5], [2.75, .55], [3.2, 1.3]], (u) => u), ZK = [[-1, 11.6], [.8, 9.5], [1.7, 7.2], [2.9, 5.5], [4.35, 3.55], [5.3, 3.52]];
  const at = (q) => { const zz = tk(q, ZK, (u) => u), k = .5 * LN.laneScale(.6, zz), f = LN.lanePoint(tk(q, [[0, .06], [1.6, .02], [2.9, .04], [4.35, -.2]]), 0, zz); return [f[0], f[1] - 1.3 * k, k, zz]; }, [hx, hy, k, z] = at(s), T0 = D(0, 0), chest = [hx, hy + .5 * k];
  // THE FINGER leaves the last wall, is drawn in under her chin (there the arm changes sides) and comes out on our side
  const tip = s < .8 ? ln(3, u3) : s < 1.6 ? mixV(ln(3, 1.3), ln(1, -.25), seg(s, .8, 1.6)) : s < 3.2 ? ln(1, u1) : s < 3.65 ? mixV(ln(1, 1.3), chest, seg(s, 3.2, 3.65)) : mixV(chest, T0, dragged(s, [[0, 0], [3.65, 1, .85]])), st = seg(s, 4.72, 4.86), prev = at(s - F8);
  const w = witch("walk", { x: hx, y: hy, k, t, u: (11.6 - z) / .7, tip, fing: { ang: tk(s, [[0, -150], [3.2, -150], [3.65, -90], [4.3, -30]]) }, headTo: tk(s, [[0, -30], [1.1, -20], [3.2, -14], [3.8, 14], [4.7, 10], [4.86, 48]]), roll: lerp(6, 16, st), trail: [prev[0] - hx, (prev[1] - hy) * .5], points: { size: 1.4, look: [st, 0] } });
  const zc = tk(s, [[0, 1.85], [.9, 1.8], [2.4, 1.42], [4.4, 1.25], [5.24, 1.28]]), p = tk(s, [[0, [337, 337]], [.9, [320, 400]], [2.4, [330, 1050]], [4.4, [660, 2060]]]);
  return wrap({ z: zc, at: p }, S.back + line(5, 1.3) + line(4, 1.3) + line(3, u3) + line(1, u1) + LN.shadowUnder(hx, hy + 1.45 * k, 2.2 * k, .45) + body(w) + hands(w) + S.mid + S.front + S.light);
}

// =====================================================================================================================================
// SPLIT: mouth and ear (8)
// =====================================================================================================================================
function s8(x) {
  const s = x.s, t = x.t, S = LN.lane("SPLIT", t, {}), sw = x.word("L09", 5) - x.t0, f = MV.ear.at(s + .8), ref = MV.ear.at(.7), st = f.people[0], [wx, , k] = V.SPLIT.people.witch;
  st.face = { ...st.face, expr: ex(s, [[0, "listening"], [.1, "startled", .1], [.42, "hope", .35], [sw, "joy", .4]]), look: tk(s, [[0, [-.3, -.1]], [.1, [-.8, 0]], [.6, [-.5, -.3]], [sw, [-.75, .05]]]), blink: s < .4 ? 0 : blinkAt(t, 4) };
  const w = witch("side", { x: wx, y: 805, k, t, talk: x.talk("L09", t), smile: .5 + .4 * seg(s, 1.2, 1.7), points: { look: [seg(s, sw - .1, sw + .5), .1], size: lerp(1, 1.35, seg(s, sw, sw + .5)) }, breath: Math.sin(t * 1.4) }), c = pinCam(ref.people[0], ref.at.ear, [606, 1025], V.SPLIT.people.ravi[2], MV.ear.view);
  return wrap({ z: lerp(1, 1.05, s / x.d), at: [560, 990] }, S.back + body(w) + paint([st], c) + S.mid + S.front + S.light);
}

// =====================================================================================================================================
// DRAG: the test works (17)
// =====================================================================================================================================
// the ten scratches of the mix -> where on TOMORROW (letter 0..7) the tip is after each: five long jerks, five short tugs between them
const J17 = [[1.10, 0, .1], [1.25, .2], [1.39, 1.4], [1.55, 1.6], [1.68, 2.8], [1.84, 3.0], [1.96, 4.2], [2.13, 4.4], [2.27, 5.7], [2.43, 7]];
function s17(x) {
  const s = x.s, t = x.t, S = LN.lane("DRAG", t, { dust: seg(s, 1.2, 1.5) * (1 - seg(s, 3, 3.6)) }), k0 = V.DRAG.people.witch[2], sl = clamp((s - .36) / .5), on = clamp((s - 1.25) / .3), near = seg(s, .4, .88) * (1 - .55 * seg(s, 1.28, 1.6)), jk = J17.reduce((a, b) => a + jolt(s, b[0], .16), 0);
  // THE ARM: always from the lower left, wrist under the word's foot. It comes at +1.1, it is the last of her that goes
  const foot = (i) => { const a = Math.min(6, Math.floor(i)); return mixV(words(S, "TOMORROW", a, 0, 7), words(S, "TOMORROW", a + 1, 0, 7), i - a); }, off = [250, 2060], q = J17.reduce((v, [a, i, d = .075]) => lerp(v, i, ease((s - a) / d)), 0);
  const go = clamp((s - 2.62) / .4) ** 1.7, rip = clamp((s - 2.92) / .3), T0 = mixV(off, foot(q), s < 1.1 ? 0 : ease((s - 1.1) / .1)), tip = rip > 0 ? tk(rip, [[0, foot(7)], [.42, [600, 1290]], [1, [-330, 560]]], (u) => u) : T0, S1 = rip > 0 ? mixV([-250, 1060], [-900, 60], rip) : [-250, lerp(1500, 1060, seg(s, 2.62, 2.92))], ang = lerp(-62, -44, q / 7) + 84 * seg(rip, 0, .6);
  const w = s < 3.24 ? witch("drag", { bone: .45, x: 286 - 34 * near - 22 * on - 10 * jk, y: 838 - 6 * jk, k: k0 * 1.04 * lerp(1, 1.13, near), t, tip: s < 1.1 ? null : tip, S: S1, fing: { ang, dust: on * (1 - rip) }, u: on, up: go, kind: s < .36 ? 1 : 0, slip: s < .36 || sl >= 1 ? 0 : Math.max(.01, sl), talk: 0, smile: .3, mouth: lerp(.5, 1.3, seg(s, .45, .85)), suck: seg(s, .8, 1.2) * (.6 + .4 * Math.sin(s * 9)), fall: [1.0, .3], points: { size: lerp(1, 1.6, sl), look: [lerp(-.2, .9, on), .3] }, trail: [-14 * jk, 0] }) : null;
  const wide = seg(s, 2.95, 3.5), mk = clamp((s - 3.3) / .14), th = LN.marks([1108, 960, 28, 128], s > 3.3 ? 3 : 2, s > 3.3 ? mk : 1);
  return wrap({ z: s < 2.9 ? tk(s, [[0, 1.0], [.36, 1.0], [.9, 1.03], [2.6, 1.03]]) : lerp(1.03, .92, wide), at: tk(s, [[0, [900, 900]], [2.9, [900, 900]], [3.5, [380, 960]]]), dx: -56 * wide }, S.back + th + (w ? body(w) + S.mid + hands(w) : "") + S.front + S.light);
}

const DRAW = { 1: s1, 2: s2, 3: s3, 5: s5, 6: s6, 7: s7, 8: s8, "9B": s9, "13B": s13, 14: s14, 17: s17 };
export const HAS = Object.keys(DRAW).map((k) => (/^\d+$/.test(k) ? +k : k));
export function draw(shot, t, x) { resetIds(); const f = DRAW[`${shot}${x.framing ?? ""}`] ?? DRAW[shot]; return f ? f({ ...x, t }) : ""; }

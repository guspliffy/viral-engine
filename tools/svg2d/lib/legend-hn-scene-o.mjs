// Hanako-san, THE NEW OPENING (first 6.2 s, instead of pictures 1 to 3). Opus 5.6, 1 Jan 2027. Why: Instagram curve, 13 of 100 viewers left between second 1.0 and 2.5 (she hangs small in the room, the girls giggle, he poses);
// the curve flattens the moment Ken turns to stone. draw(view, t, x): view = the name in timing.json (shot 1, framings [name, from, to]); x = the kit of board.mjs.
import * as I from "./legend-hn-ink.mjs"; import * as HA from "./legend-hn-hanako.mjs"; import * as S from "./legend-hn-set.mjs"; import * as P from "./legend-hn-people.mjs"; import { mv, pulse, wristFor, inv, wob, keys, fly } from "./legend-hn-stage.mjs";
import { KEN, stoneKen } from "./legend-hn-scene-a.mjs";
const { lerp, clamp, ss, T, pl, fill, line, br, clip, soft, hash, op, stone } = I; const H = HA.hanako, per = P.person, ash = HA.ash, c = (h) => T(h, 2);
const shade = (x, y, rx, ry, a = .45) => `<ellipse cx="${Math.round(x)}" cy="${Math.round(y)}" rx="${Math.round(rx)}" ry="${Math.round(ry)}" fill="#04100f" opacity="${a}"/>`;
const put = (V, X, Z, o) => { const q = S.at(V, X, Z); return shade(q.x, q.y + .02 * q.k, .62 * q.k, .1 * q.k) + per({ ...q, ...o }).all; };
// the grey climbs: below the wavy line he is stone, above it alive. lv = y of the line
const climb = (live, dead, lv, t, w = 1, [x0, x1, y0] = [-500, 1900, -900]) => { const wv = Array.from({ length: 27 }, (_, i) => [-500 + i * 90, lv + w * (20 * Math.sin(i * 1.05 + t) + 10 * Math.sin(i * 2.5))]), up = pl([[-500, -2000], [1900, -2000], ...[...wv].reverse()]), dn = pl([...wv, [1900, 4500], [-500, 4500]]);
  return clip(up, live) + clip(dn, dead + (lv > y0 ? soft(line("M" + wv.filter((p) => p[0] > x0 && p[0] < x1).map((p) => p.map(Math.round).join(" ")).join("L"), 26 * w, "#f2eee0", .55), 7 * w) : "")); };
const chips = (x, y, w, s, n = 12) => Array.from({ length: n }, (_, i) => { const p = (s * 1.3 + hash(i * 3.3)) % 1, a = x - w + 2 * w * hash(i), b = y - 60 * hash(i * 5) + 330 * p * p; return fill(pl([[a, b], [a + 9 + 8 * hash(i * 2), b + 6], [a + 2, b + 13 + 6 * hash(i * 4)]]), "#b3b2a8", 1 - p); }).join("");
// the two girls: fear instead of giggles
const FEAR = (t, i) => ({ L: { d: [.2, .22], pose: "fist", fold: .13, ang: 168 }, R: { d: [-.2, .24], pose: "fist", fold: .13, ang: -168 }, lean: .01 * Math.sin(t * 21 + i), head: { expr: "fear", yaw: i ? -26 : 26, look: [i ? -.7 : .7, -.3], pitch: -4 } });

// ---- A1: he can't move. The stork pose is a trap now; the grey stands at his belt and climbs; her face, the wrong way up, beside his
function stuck(t, x, o = {}) {
  const s = x.fs, V = S.view({ z: .55, x: .35, y: 1.0, hy: 1120 }), q = { x: 680, y: 2130, k: 330 }, tug = Math.sin(s * 24) * .5 + Math.sin(s * 15) * .5, K = KEN(1, .55 * tug), hd = { expr: "scared", roll: 5 * tug, yaw: -16, pitch: -4, look: [-.75, -.55], talk: (o.id ? x.talk(o.id, t) : 0), tears: .15 };
  const live = per({ ...q, t, ...K, lean: .03 * tug, head: hd }).all, dead = stoneKen(q, { t, ...K, lean: .03 * tug, head: hd }).all, lv = lerp(1600, 1380, x.fu);
  const h = H({ x: 290, y: -985, k: 520, t, turn: 180, vw: .1, face: { yaw: -22, roll: keys(s, [[0, -6], [.5, 7], [1.2, -2]]), smile: 1.1, look: [-.8, .2], heat: .6 }, L: { d: [-.3, 1.0], pose: "open", bend: 1 }, R: { d: [.3, .9], pose: "open", under: 1 } });
  return mv(x, [560, 985, 1.05, -1.6], [585, 965, 1.16, 1.4], S.room(V, { t, d3: .5, h: 4, m: 50, bar: .1 }) + put(V, -.5, 4.3, { who: "mio", t, vw: .3, ...FEAR(t, 0) }) + put(V, 1.18, 4.2, { who: "aiko", t, vw: -.3, ...FEAR(t, 1) }) + S.motes(t, 14, [100, 300, 1000, 1700]) + h.all + climb(live, dead, lv, t, 1, [q.x - 130, q.x + 130, 0]) + chips(q.x, lv + 20, 150, s) + ash(t, [120, 420, 700, 900], 24, 520, { s: 1.5, seed: 2 })) + S.vign(.45);
}
// ---- her face fills the picture, head down, delighted. Kenny = his grey fist or his live cap at the lower edge
function her(t, x, o = {}) {
  const s = x.fs, V = S.view({ z: 2.2, x: .3, y: 1.3, hy: 1060 }), k = 900, tk = (o.id ? x.talk(o.id, t) : 0);
  const h = H({ x: 540, y: 960 - 3.02 * k, k, t, turn: 180, vw: .06, face: { yaw: lerp(-16, 10, x.fu), roll: keys(s, [[0, 9], [.45, -8], [1.0, 5], [1.5, -3]]), smile: 1.15, talk: tk, look: [-.35, .3], heat: .8 }, L: null, R: null });
  return mv(x, [540, 940, 1.0, 2], [530, 930, 1.13, -2], S.room(V, { t, h: 4, m: 50, bar: .1 }) + h.all + (o.over ?? "") + ash(t, [80, 300, 1000, 1300], 30, 620, { s: 2, seed: 9 })) + S.vign(.5);
}
// ---- A3: the grey climbs over his face, mid-shout
function face(t, x, o = {}) {
  const s = x.fs, k = 1080, g = ss(x.fu * 1.12), V = S.view({ z: 1.6, x: .5, y: 1.1, hy: 1000 }), tk = (o.id ? x.talk(o.id, t) : 0), hd = { expr: o.laugh ? { from: "tongue", to: "scared", u: ss(x.fu / .45) } : "scared", tongue: o.laugh ? 1 - ss(x.fu / .45) : 0, yaw: -8, pitch: -5, roll: -5 + 3 * Math.sin(s * 21) * (1 - g), look: [lerp(.8, -.5, ss(s / .35)), lerp(-.1, -.5, g)], talk: tk * (1 - g) + .7 * g, tears: o.laugh ? 0 : .6, wetEye: .5 };
  const B = { who: "ken", x: 560, y: 3330, k, t, L: null, R: null, legs: [null, null], H: [560, 2560], N: [560, 1590] }, live = per({ ...B, head: hd }).all; stone(1); const dead = per({ ...B, stone: 1, head: hd }).all; stone(0); const lv = lerp(1700, 360, g);
  return mv(x, [560, 1060, .92, 2], [560, 1020, 1.06, -1], S.room(V, { t, h: 4, m: 50, bar: .12 }) + climb(live, dead, lv, t, 2.2, [170, 950, 520]) + chips(560, lv + 20, 420, s, 16)) + S.vign(.5);
}
// ---- the one living eye, the fly (picture 3 B of the first version, as it was)
function eye(t, x, o = {}) {   // o.expr: his face as it froze
  const u = x.fu, k = 1750; stone(1); const lk = [keys(x.fs, [[0, -.2], [.25, .8], [.6, .8], [.8, -.9]]), .2], hd = per({ who: "ken", k, x: 0, y: 0, stone: 1, N: [0, 0], H: [0, 1700], L: null, R: null, legs: [null, null], bag: false, head: { expr: o.expr ?? "tongue", tongue: o.expr ? 0 : 1, talk: o.expr ? .7 : 0, yaw: 8, look: lk, wetEye: .3 + .5 * u, dx: 0, dy: 0 } }); stone(0); const er = hd.at.eyeR, fx = lerp(er[0] - 230, er[0] + 90, u), fy = lerp(er[1] - 190, er[1] - 16, ss(u)) + 6 * Math.sin(x.fs * 22);
  return mv(x, [er[0] - 30, er[1] + 10, .78, 4], [er[0] - 10, er[1], .98, 1], `<rect x="-4000" y="-4000" width="8000" height="8000" fill="${c("#3a5a50")}"/>` + hd.all + Array.from({ length: 26 }, (_, i) => { const p = [er[0] - 700 + 1300 * hash(i * 3.1), er[1] - 500 + 1200 * hash(i * 5.7)], r = 8 + 18 * hash(i); return Math.abs(p[0] - er[0]) < 230 && Math.abs(p[1] - er[1]) < 160 ? "" : br([p, [p[0] + r * 3, p[1] + r], [p[0] + r * 4, p[1] + r * 4]], 5, "#3b3d40", .7); }).join("") + fly(fx, fy, 3.9, t, 116)) + S.vign(.6);
}
// ---- the girls, close; her head sinks into the picture between them, from above
function girls(t, x, o = {}) {
  const s = x.fs, V = S.view({ z: 1.4, x: .35, y: 1.0, hy: 1010 }), dn = ss((s - .15) / .5), j = pulse(s, .45, .4), A = { L: { d: [.2, .22], pose: "fist", fold: .13, ang: 168 }, R: { d: [-.2, .24], pose: "fist", fold: .13, ang: -168 } };
  const h = H({ x: 540, y: lerp(-1780, -935, dn), k: 430, t, turn: 180, vw: .05, face: { yaw: lerp(20, -24, ss((s - .6) / .3)), roll: 8 * Math.sin(s * 3.2), smile: 1.15, look: [lerp(.7, -.7, ss((s - .6) / .3)), -.5], heat: .6 }, L: { d: [-.34, 1.0], pose: "open", bend: 1 }, R: { d: [.34, 1.0], pose: "open", bend: -1 } });
  return mv(x, [540, 1000, 1.02, -1], [540, 960, 1.12, 1], S.room(V, { t, h: 4, m: 50, bar: .12 }) + per({ who: "mio", x: 235 - 20 * j, y: 2120, k: 335, t, vw: .25, lean: -.05 * dn, ...A, head: { expr: "fear", yaw: lerp(30, 20, dn), look: [.7, lerp(.1, -.8, dn)], pitch: -5 * dn } }).all + per({ who: "aiko", x: 850 + 20 * j, y: 2120, k: 335, t, vw: -.25, lean: .05 * dn, ...A, head: { expr: "fear", yaw: lerp(20, -22, dn), look: [lerp(.7, -.7, dn), lerp(.1, -.8, dn)], pitch: -5 * dn } }).all + h.all + ash(t, [360, 200, 720, 700], 20, 420, { s: 1.3, seed: 4 })) + S.vign(.5);
}
// ---- B1: Mio shouts behind them; he laughs at the burnt face
function warn(t, x, o = {}) {
  const s = x.fs, V = S.view({ z: 1.0, x: .5, y: 1.0, hy: 1240 }), hx = 320, fy = 760 + 14 * Math.sin(s * 2.2), k = 520, y0 = fy - 3.08 * k, kw = [742 + 6 * Math.sin(s * 5), 1060 + 8 * Math.sin(s * 5)], ga = -38, hs = k / 262, W = wristFor(kw, ga, hs, 66), tk = (o.id ? x.talk(o.id, t) : 0), run = ss(s / .9);
  const h = H({ x: hx, y: y0, k, t, turn: 180, vw: .1, face: { yaw: -16, roll: keys(s, [[0, -5], [.6, 7], [1.2, -3]]), smile: 1.1, look: [-.7, .25], heat: .6 }, L: { at: inv(hx, y0, W), ang: ga + 180, pose: { f: [[8, .5], [3, .6], [-2, .66], [-7, .7]], th: [40, .6] }, bend: -1, long: 1.0, over: 1, fingersOver: 1, s: hs }, R: { d: [.3, .9], pose: "open", under: 1 } });
  const kn = per({ who: "ken", x: 890, y: 2210, k: 335, t, vw: -.25, L: { at: kw, pose: "open", ang: 176, bend: 1, over: 1, long: 1.0 }, R: { d: [.05, .7], pose: "fist", bend: -1 }, head: { expr: "up", yaw: -30, pitch: -10, roll: -7 + 3 * Math.sin(s * 9), look: [-.7, -.75] } });
  const m = per({ who: "mio", x: lerp(505, 520, run), y: lerp(1960, 2050, run), k: lerp(215, 262, run), t, vw: .2, lean: .1, L: { d: [-.5, -.2 + .05 * Math.sin(s * 16)], pose: "open", ang: 150, bend: 1 }, R: { d: [.62, .02 + .05 * Math.sin(s * 14)], pose: "open", ang: -110, bend: -1, over: 1 }, head: { expr: "shout", yaw: 18, look: [.6, -.1], talk: tk } });
  return mv(x, [540, 960, 1.0, -1.5], [560, 985, 1.12, 1.5], S.room(V, { t, d3: .3, h: 4, m: 50, bar: .1 }) + S.motes(t, 16, [100, 300, 1000, 1700]) + m.all + h.all + kn.all + h.parts.fL + ash(t, [120, 420, 700, 900], 26, 520, { s: 1.5, seed: 2 })) + S.vign(.45);
}
// ---- the pose, and the grey at once behind it. g0, g1 = when the grey starts and reaches the cap
function pose(t, x, o = {}) {
  const s = x.fs, V = S.view({ z: -.2, x: .3, y: .95, hy: 1040 }), u = ss((s - .02) / .22), w = wob(s - .26, 1, 15, 3), q = S.at(V, .42, 1.55), [a, b] = (x.cue.stone3 ?? x.cue.stone), g = clamp((t - a) / (b - a)), jump = pulse(s, .03, .26) * .3 * (o.hop ?? 1), K = KEN(u, w * (1 - g)), fr = o.fright ?? 0;
  const hd = { ...K.head, expr: { from: fr ? "scared" : "tongue", to: "tongue", u: ss(s / .4) }, talk: (o.id ? x.talk(o.id, t) : 0), look: [lerp(.7, -.7, ss((t - a) / .4)), 0] }, live = per({ ...q, t, ...K, up: jump, head: hd }).all, dead = g > 0 ? stoneKen(q, { t, ...K, up: jump, head: hd }).all : "", lv = lerp(q.y + 30, q.y - 3.75 * q.k, g);
  const h = H({ x: 250, y: -120, k: 225, t, turn: 180, vw: .15, legLen: 1.75, face: { yaw: -26, smile: 1.15, look: [-.8, .2], roll: 8 * Math.sin(t * 2.6) }, L: { d: [-.2, .8], pose: "open", bend: 1 }, R: { d: [.34, .8], pose: "open", bend: -1 } }), jolt = t > a ? Math.exp(-(t - a) * 4) : 0;
  return mv(x, [560, 1020, 1.2, -2], [585, 1000, 1.62, 1], S.room(V, { t, d3: .55, h: 4, m: 50, bar: .12 }) + put(V, -.3, 3.9, { who: "mio", t, vw: .3, ...FEAR(t, 0) }) + put(V, 1.0, 4.0, { who: "aiko", t, vw: -.3, ...FEAR(t, 1) }) + h.all + shade(q.x, q.y, 120, 20, .45 * (1 - jump)) + (g > 0 ? climb(live, dead, lv, t, .7, [q.x - 75, q.x + 75, q.y - 3.3 * q.k]) + (g < 1 ? chips(q.x, lv + 10, 80, s, 10) : "") : live) + S.motes(t, 14, [100, 300, 1000, 1700]), { k: 1 + 3 * jolt }) + S.vign(.45);
}
// ---- D1: the camera is the third door. He knocks at us; what he calls for hangs behind him
function knock(t, x, o = {}) {
  const s = x.fs, V = S.view({ z: .9, x: .3, y: 1.1, hy: 1060 }), hit = Math.max(...x.cue.knock.map((a) => pulse(t, a - .09, .18))), k = 400;
  const h = H({ x: 395, y: -985 + 10 * Math.sin(s * 2), k: 490, t, turn: 180, vw: .08, face: { yaw: lerp(-30, -14, x.fu), roll: keys(s, [[0, 4], [.7, -7], [1.5, 6]]), smile: lerp(.9, 1.2, x.fu), look: [-.7, .5], heat: .6 }, L: { d: [-.34, 1.0], pose: "open", bend: 1 }, R: { d: [.34, 1.02], pose: "open", bend: -1 } });
  const kn = per({ who: "ken", x: 690, y: 2510, k, t, vw: -.05, lean: -.02, L: { at: [455 - 10 * hit, 1560 + 24 * hit], pose: "fist", ang: 178, s: (k / 292) * (1.15 + .3 * hit), fold: .3, over: 1 }, R: { d: [.14, 1.0], pose: "rest" }, head: { expr: "up", yaw: -8, pitch: -3, roll: 4 + 2 * Math.sin(s * 5), talk: (o.id ? x.talk(o.id, t) : 0), look: [-.3, .1] } });
  const dr = (a, b, e) => `<rect x="${a}" y="-400" width="${b - a}" height="2800" fill="${c("#5a2018")}"/>` + [.3, .62].map((u) => br([[lerp(a, b, u), -300], [lerp(a, b, u) + 6, 900], [lerp(a, b, u), 2300]], 7, c("#3a120e"), .8)).join("") + line(`M${e} -400V2400`, 16);
  return mv(x, [540, 960, 1.03, .6], [540, 950, 1.12, -.6], S.room(V, { t, h: 4, m: 50, bar: .1 }) + put(V, -.35, 4.3, { who: "mio", t, vw: .3, ...FEAR(t, 0) }) + put(V, 1.3, 4.2, { who: "aiko", t, vw: -.3, ...FEAR(t, 1) }) + h.all + kn.all + ash(t, [160, 300, 720, 800], 22, 480, { s: 1.5, seed: 2 }) + dr(-500, 52, 52) + dr(1028, 1600, 1028)) + S.vign(.5);
}
// ---- D2, D3: face to face: he turns round, she is there
function turned(t, x, o = {}) {
  const s = x.fs, V = S.view({ z: 1.2, x: .2, y: 1.05, hy: 1080 }), u = ss(s / .22), k = 620, rec = ss((s - .1) / .3);
  const h = H({ x: 330, y: 830 - 3.06 * k, k, t, turn: 180, vw: -.2, face: { yaw: -48, roll: keys(s, [[0, 0], [.4, 8], [1.1, -5]]), smile: 1.15, talk: (o.id ? x.talk(o.id, t) : 0), look: [-.9, .1], heat: .75 }, L: null, R: null });
  const kn = per({ who: "ken", x: 900 + 30 * rec, y: 2460, k: 440, t, vw: lerp(.1, -.4, u), lean: .1 * rec, L: { d: [-.2, .2], pose: "open", fold: .2, ang: 165 }, R: { d: [.16, .7], pose: "fist" }, head: { expr: { from: "up", to: "scared", u: ss((s - .05) / .2) }, yaw: lerp(20, -44, u), look: [-.9, -.3], pitch: -6, tears: 0 } });
  return mv(x, [540, 1000, 1.0, 2], [525, 980, 1.14, -1.5], S.room(V, { t, h: 4, m: 50, bar: .12 }) + h.all + kn.all + ash(t, [80, 300, 620, 900], 26, 520, { s: 1.6, seed: 7 }), { k: 1 + 4 * pulse(s, .05, .3) }) + S.vign(.5);
}
const VIEW = { STUCK: stuck, HER: her, FACE: face, EYE: eye, GIRLS: girls, WARN: warn, TURNED: turned, KNOCK: knock, POSE: pose };
export const draw = (name, t, x, o) => VIEW[name](t, x, o); void op; void clamp;

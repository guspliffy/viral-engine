// The Waterman, pictures 1 to 11. Opus 5.6, 1 Jan 2027. 1 to 8 keep the cuts of openings/opening-1.mp4. draw(n, t, x): t = board seconds, x = the kit of board.mjs (s since the shot's start, fs since the framing's).
import { INK, R1, R2, mix, lerp, clamp, hash, ss, T, sp, pl, fill, line, clip, br, strand, shp, limb, soft, five, glow, shade, el, bow, drip } from "./legend-wm-ink.mjs";
import * as P from "./legend-wm-people.mjs"; import * as M from "./legend-wm-man.mjs"; import * as S from "./legend-wm-set.mjs"; import { mv, bg, wp, dark, tint, shake, at, knocks, across, sleeper, overTable, held, pulse, go, thru, blinkAt } from "./legend-wm-stage.mjs";
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const upright = (x, y, r, tea) => S.spill(x, y - .6 * r, r, 180, -.34, { col: "green", hand: 1 }) + (tea > 0 ? el(x, y - 1.17 * r, r * .86 * (.6 + .4 * tea), r * .26 * (.6 + .4 * tea), "#8dbb52") + el(x - r * .2, y - 1.22 * r, r * .3, r * .07, "#d6ef9c", .8) : "");
function s1(t, x) {
  const tk = Math.max(x.talk("L01", t), x.talk("L02", t)), st = Math.sin(t * 2.1), B = { x: 262, y: 420, k: 205, ang: -82 };
  const boy = sleeper(t, { ...B, roll: 46, yaw: -10, armL: { x: 150 + 8 * Math.sin(t), y: 735, pose: "rest" }, armR: { x: 372 + 8 * Math.sin(t * .9), y: 755, pose: "rest" } });
  const m = M.man({ x: 752, y: 925, k: 400, t, dir: -.25, lean: .12, head: { yaw: -30, pitch: -5, roll: -6, look: [-.75, -.9], smile: 1, open: .3 + .35 * tk }, armR: { x: 690 + 10 * st, y: 640, pose: "flat", ang: 148 + 5 * st, elbow: [1180, 860], hs: .85, wave: .4, behind: true }, armL: { x: 712, y: 1262, pose: "point", ang: 176, elbow: [420, 1500], hs: .62, dry: true }, armsOver: true });
  const a = P.anna({ x: 236, y: 1035, k: 268, t, dir: .18, lean: -.12, pose: false, head: { yaw: 24, pitch: -13, roll: -7, look: [.25, -1], expr: "upFear" } });
  const tb = across(t, 1560, 2050, { hy: 1180 });
  return mv(x, [540, 960, 1.03], [540, 940, 1.09], bg(S.room({ t, win: [470, 560, 590], weeds: 14 }), [540, 960, 1]) + dark(900, 1700, 700, .4) + glow(330, 430, 520, "#7fd0b6", .34) + boy + m.back + m.R.bare + m.body + m.head + m.armL + a.all + tb.svg + tb.cup(330, 1740, { white: true, hand: 1, glow: 0, r: .9 }) + tb.cup(690, 1790, { col: "red", hand: 1, glow: .7 }) + tb.cup(960, 1700, { col: "red", hand: 1, glow: .5 }) + tb.cup(60, 1830, { col: "yellow", hand: 1, glow: .5 }));
}
function s2(t, x) {
  const st = ss(x.s / .9), D0 = "M-300 -300H1380V2300H-300Z", w = S.pond(D0, [540, 960, 1250], t, { weeds: 7, bub: 10 }), B = { x: 500, y: 830, k: 600, ang: -70 };
  // his hair floats: long soft strands that wave behind the head, like weed
  const HC = five("hairTo"), fl = Array.from({ length: 22 }, (_, i) => { const a = (-176 + 168 * (i * 5 % 22) / 21) * Math.PI / 180, l = 230 + 190 * hash(i * 3 + 1), sd = a < -1.5 ? -1 : 1, P = [0, .2, .4, .6, .8, 1].map((u) => { const q = 130 + l * u, w2 = a + sd * .34 * u * u + .2 * u * Math.sin(t * 1.3 + i * .5 - 2.4 * u); return [515 + Math.cos(w2) * q, 850 + Math.sin(w2) * q]; }), w = 46 + 20 * hash(i * 5); return strand(P, w + 15, INK) + strand(P, w, HC[1 + i % 3]) + strand(P.map(([p, q]) => [p - 5, q - 5]), w * .24, HC[4]); }).join("");
  const boy = sleeper(t, { ...B, roll: 48, yaw: -8, head: { wild: 0 }, p: { armR: null, armL: null } }), H = M.warm([1180, 1980], { x: 1010 - 16 * st, y: 1500 + 46 * st, pose: "flat", ang: 158, raw: true, elbow: [1210, 1830], wave: .5, hs: 1.15 }, 430, { t, owner: "waterman.R", flip: true });
  const u = clamp((x.s - .25) / 1.1), b = u > 0 ? [0, 1, 2].map((i) => { const q = clamp(u * 1.25 - i * .12), r = (20 - 5 * i) * Math.min(1, q * 6); return r > 1 ? `<circle cx="${R1(600 + 250 * q + 22 * Math.sin(q * 7 + i) + 18 * i)}" cy="${R1(1062 - 620 * q)}" r="${R1(r)}" fill="#dff5ee" fill-opacity=".15" stroke="#eafff8" stroke-width="5"/>` + el(593 + 250 * q + 22 * Math.sin(q * 7 + i) + 18 * i, 1055 - 620 * q, r * .25, r * .2, "#ffffff") : ""; }).join("") : "";
  return mv(x, [500, 930, 1.0], [505, 915, 1.07], w + fl + boy + H.svg + b);
}
function s3(t, x) {
  const tk = x.talk("L03", t), j = knocks(t, x.cue.k3, .21), dn = thru(x.s, [0, [0, .1]], [.1, [0, 1]], [.55, [0, 1]], [.8, [.85, .1]], [1.6, [.85, .05]]), sh = j > 0 ? shake(t, 5) : [0, 0], k = 440;
  const a = P.anna({ x: 540 + sh[0], y: 690 + sh[1], k, t, dir: .0, pose: false, nk: .62, head: { yaw: 2 + 8 * go(x.s, .7, .4), pitch: 8 - 6 * go(x.s, .7, .4), look: dn, expr: { from: "hears", to: "sideFear", u: go(x.s, .5, .3) }, talk: tk, plaitLen: 1.25 } });
  const tb = across(t, 1370, 2050, { hy: 1000, h: 5 });
  return mv(x, [540, 990, 1.0], [540, 950, 1.07], bg(S.room({ t, win: [860, 500, 300] }), [540, 900, 1.15], { blur: 4 }) + dark(200, 900, 700, .4) + a.all + tb.svg + tb.cup(70, 1470, { col: "red", hand: -1, glow: .4 }) + tb.cup(1010, 1480, { col: "red", hand: 1, glow: .4 }) + glow(540, 1620, 700, "#ffb840", .35 + .5 * j) + S.cup(540, 1690, 232, { e: .3, col: "red", hand: 1, j, glow: .75, t }));
}
function s4(t, x) {
  const tk = x.talk("L04", t), u = go(x.s, -.12, .5), k = 380, mx = lerp(900, 690, u);
  const a = P.anna({ x: 268, y: 930, k, t, dir: -.05, lean: -.04, pose: false, head: { yaw: -4, pitch: 2, roll: -5, look: [lerp(.1, 1, go(x.s, .3, .25)), -.35], expr: "sideFear", plaitLen: 1.2 } });
  const px = 800, py = 1480, hx = 972, m = M.man({ x: mx, y: 760, k: 560, t, dir: -.1, nk: .6, lean: .22, head: { yaw: -26, roll: -7, pitch: 3, look: [-.55, .1], open: .5 + .45 * tk, smile: 1 }, armL: null, armR: null });
  const H = M.warm([1290, 1180], { x: hx + 18, y: py - 92, pose: "grip", ang: 100, raw: true, elbow: [1250, 1500], hs: 1.0, dry: true }, 400, { t, owner: "waterman.R" });
  const tb = across(t, 1660, 2100, { hy: 1280 });
  return mv(x, [540, 950, 1.02], [560, 930, 1.09], bg(S.room({ t, win: [300, 420, 360] }), [540, 900, 1.1], { blur: 4 }) + dark(850, 900, 800, .5) + m.back + m.body + m.head + a.all + tb.svg + upright(560, 1850, 118, clamp(x.s / 1.5)) + S.teapot(px, py, 1.7, -22 + 2 * Math.sin(t * 3), t, { pour: [560, 1716] }) + H.svg);
}
function s5(t, x) {
  const lk = thru(x.s, [0, [.35, .95]], [.18, [.35, .95]], [.42, [.75, -.75]], [1, [.75, -.75]]), C = [560, 800, 1.0], wn = [650, 680, 470];
  const boy = P.tomas({ x: 600 + 8 * Math.sin(t * .8), y: 480 + 10 * Math.sin(t * .6), k: 185, t, pose: "float", dir: .25 + .25 * Math.sin(t * .7), lean: .03 * Math.sin(t), legs: [[-.28, .1, .5], [.16, -.04, .5]], head: { expr: "sleepT", roll: -9, pitch: 10, yaw: 14 + 10 * Math.sin(t * .7), wild: 1 }, armL: { x: 430 + 8 * Math.sin(t), y: 800, pose: "rest", elbow: [460, 690] }, armR: { x: 770 + 8 * Math.sin(t + 1), y: 760, pose: "rest", elbow: [740, 700] } });
  const H = M.warm([1330, 1210], { x: 965, y: 800, pose: "spread", ang: 118 + 3 * Math.sin(t * 1.5), raw: true, elbow: [1250, 980], wave: .4, hs: 1.0 }, 360, { t, owner: "waterman.R", flip: true });
  const j = knocks(x.s, [.06], .2), a = P.anna({ x: 190, y: 1120, k: 300, t, dir: .5, lean: -.12, pose: false, head: { yaw: 50, pitch: lerp(12, -8, go(x.s, .2, .25)), look: lk, expr: "upFear", plaitSide: 1, plaitLen: 1.2 } }), tb = across(t, 1610, 2100, { hy: 1230 });
  return mv(x, [560, 900, 1.08], [550, 880, 1.02], bg(S.room({ t, win: wn, inside: glow(600, 640, 480, "#7fd0b6", .3) + boy.all }), [540, 960, 1]) + H.svg + dark(100, 1500, 500, .1) + a.all + tb.svg + tb.cup(640, 1790, { col: "red", glow: .7, j, hand: 1, r: 1.1 }) + tb.cup(930, 1720, { col: "red", glow: .4, hand: 1 }) + tb.cup(380, 1880, { white: true, glow: 0, hand: -1, r: .9 }));
}
// the card trick: four swaps, each cup on its own way
const SWAP = [[0, 2, 1], [1, 3, -1], [0, 1, 1]];
function s6(t, x) {
  if (x.framing === "A") {
    const ld = go(x.s, .12, .45), sl = go(x.s, .78, .5), tr = (1 - go(x.s, .5, .08)) * (.35 + .3 * Math.abs(Math.sin(t * 23))), cx = 500 - 130 * sl, cy = 1390, r = 280, tb = across(t, 900, 1830, { hy: 560, h: 6 });
    const H = M.warm([1250, 120], { x: lerp(820, 640, ld) - 130 * sl, y: lerp(560, 858, ld), pose: { from: "spread", to: "cup", u: ld }, ang: lerp(36, 20, ld), raw: true, elbow: [lerp(1100, 1040, ld) - 60 * sl, lerp(380, 560, ld)], hs: 1.34 }, 520, { t, owner: "waterman.R" });
    return mv(x, [540, 1010, 1.04], [520, 1030, 1.12], bg(S.room({ t, win: [780, 330, 330] }), [540, 800, 1.1], { blur: 5 }) + tb.svg + [[120, 1010, "red"], [420, 985, "red"], [760, 1005, "red"], [1010, 990, "violet"], [60, 1240, "red"], [960, 1250, "red"]].map(([a, b, c], i) => tb.cup(a, b, { col: c, hand: i % 2 ? 1 : -1, glow: .35 })).join("") + S.cup(cx, cy, r, { e: .3, col: "red", hand: 1, j: tr * .5, glow: .8 * (1 - .4 * ld), t }) + H.svg);
  }
  const E = S.eye({ f: 2200, h: 11.5, hy: -130 }), n = 4, d = .36, PX = [-3.75, -1.25, 1.25, 3.75], Z0 = 20, pos = [0, 1, 2, 3], XY = PX.map((p) => [p, Z0]); let act = null;
  for (let i = 0; i < SWAP.length; i++) { const [a, b, g] = SWAP[i], u = clamp((x.fs - .02 - i * d) / d); if (u <= 0) break; const ia = pos.indexOf(a), ib = pos.indexOf(b), v = ss(u); if (u >= 1) { pos[ia] = b; pos[ib] = a; XY[ia] = [PX[b], Z0]; XY[ib] = [PX[a], Z0]; } else { const q = Math.sin(Math.PI * v) * 2.1 * g; XY[ia] = [lerp(PX[a], PX[b], v), Z0 - q]; XY[ib] = [lerp(PX[b], PX[a], v), Z0 + q]; act = [ia, ib]; } if (u < 1) break; }
  const L = XY.map(([X, Z], i) => ({ X, Z, col: "red", i, hand: 1, o: { glow: .45 } })), W = (i) => E.p(XY[i][0], XY[i][1], 1.1), hs = act ?? [pos.indexOf(0), pos.indexOf(1)], pr = hs.map(W).sort((p, q) => p[0] - q[0]), wr = (g, p) => ({ x: p[0] + g * 34, y: p[1] - 262, ang: g * 9 });
  const a1 = wr(-1, pr[0]), a2 = wr(1, pr[1]), H1 = M.warm([a1.x * .5 - 20, -180], { ...a1, pose: "cup", elbow: [-200, 300], hs: .86 }, 470, { t, owner: "waterman.L", flip: true }), H2 = M.warm([a2.x * .5 + 560, -180], { ...a2, pose: "cup", elbow: [1300, 300], hs: .86 }, 470, { t, owner: "waterman.R" });
  const ot = [-2, -1, 0, 1, 2].flatMap((a) => [[27, 0], [35, 10], [46, 20], [62, 30]].map(([Z, o]) => ({ X: a * 2.7 * (Z / 27) ** .55 + .4 * (hash(a + Z) - .5), Z, i: 100 + a + o, col: hash(a * 3 + Z) > .74 ? "yellow" : "red", hand: 1 })));
  void n; return mv(x, [540, 860, 1.14], [540, 885, 1.2], S.table(E, { x0: -60, x1: 60, zn: 13, zf: 130, t, side: false, folds: 40 }) + S.rows(E, [...ot, ...L], { glow: .4 }) + H1.svg + H2.svg + S.cup(170, 1640, 190, { e: .34, col: "red", hand: -1, glow: .45, t }) + S.cup(925, 1665, 196, { e: .34, col: "red", hand: 1, glow: .45, t }));
}
export const ENDLESS = (t, o = {}) => { const E = S.eye({ f: 1150, h: 10.5, hy: 640, cx: o.cx ?? -3.5, sx: 560 }); return { E, svg: S.table(E, { x0: -8.4, x1: 8.4, zn: 13, zf: 118, t, drop: 12, folds: 10 }), L: S.hundred({ z0: 15.2, nz: 21, dz: 4.4 }) }; };
const farEyes = (x, y, s) => soft(el(x, y + 14 * s, 74 * s, 110 * s, "#030908", .9), 8) + glow(x, y, 120 * s, "#f3dc8a", .35) + [-1, 1].map((g) => el(x + g * 17 * s, y, 8.5 * s, 8.5 * s, "#f6e6a4") + el(x + g * 17 * s, y, 2 * s, 2 * s, "#0b0a08")).join("");
function s7(t, x) {
  const tk = x.talk("L06", t), up = go(x.s, 0, .32), sink = go(x.s, .65, .5), Q = ENDLESS(t, { cx: -2.6 }), run = (q) => { const a = x.cue.rattle7[0] + .05 + q.Z / 118 * .75; return .8 * knocks(t, [a, a + .2], .18); }, [fx, fy] = Q.E.p(0, 118, 3);
  const a = P.anna({ x: 250, y: lerp(1010, 830, up) + 26 * sink, k: 205, t, dir: .35, back: true, lean: .02, hip: -.05 * (1 - up), head: { yaw: 142, pitch: 4 * sink, talk: tk, plaitSide: -1, plaitLen: 1.35, expr: "sinks" } });
  return mv(x, [560, 960, 1.12], [540, 930, 1.02], bg(S.room({ t, win: [170, 420, 300] }), [540, 900, 1]) + soft(el(760, 560, 520, 330, "#020706", .92), 60) + farEyes(fx, fy - 50, 1.25) + Q.svg + S.rows(Q.E, Q.L, { j: run, glow: .45 }) + a.all);
}
export const HOST = (t, o = {}) => { const E = S.eye({ f: 1000, h: 8, hy: 740 }); return { E, yb: 740 + 8000 / 19, svg: S.table(E, { x0: -20, x1: 20, zn: 8.2, zf: 19, t, side: false, folds: 40 }), L: S.hundred({ nx: 9, nz: 4, dz: 2.6, z0: 9.9 }), ...o }; };
function s8(t, x) {
  const tk = x.talk("L07", t);
  if (x.framing === "B") { const lk = thru(x.fs, [0, [-.8, -.7]], [.35, [-.8, -.7]], [.75, [0, .1]], [3, [0, .1]]), u = go(x.fs, .7, 1.2), m = M.man({ x: 540, y: 850, k: 700, t, dir: 0, head: { look: lk, yaw: lerp(-10, 0, go(x.fs, .35, .5)), roll: -3, open: lerp(.35, .75, u) + .4 * tk, smile: 1, pitch: 3 } }); return mv(x, [540, 940, 1.0], [540, 890, 1.13], bg(S.room({ t, win: [540, 700, 520] }), [540, 820, 1.25], { blur: 3 }) + m.all); }
  const sp0 = go(x.s, .05, 1.1), Q = HOST(t), w = (g) => ({ x: 540 + g * lerp(190, 405, sp0), y: lerp(1215, 1160, sp0) + 6 * Math.sin(t * 1.3 + g), pose: { from: "flat", to: "spread", u: sp0 }, ang: -g * lerp(30, 10, sp0), elbow: [540 + g * 620, 1060], wave: .5, hs: 1.05 });
  const m = M.man({ x: 540, y: 640, k: 330, t, dir: 0, head: { look: [.25 * Math.sin(t * .8), .55], roll: 3 * Math.sin(t * .9), open: .3 + .45 * tk, pitch: 4 }, armL: w(-1), armR: w(1) }), bk = Q.L.filter((q) => q.Z > 12), fr = Q.L.filter((q) => q.Z <= 12);
  return mv(x, [540, 960, 1.0], [540, 920, 1.1], bg(S.room({ t, win: [540, 620, 470] }), [540, 960, 1]) + m.all + Q.svg + S.rows(Q.E, bk, { glow: .5 }) + overTable(m.L, Q.yb - 75) + overTable(m.R, Q.yb - 75) + S.rows(Q.E, fr, { glow: .5 }));
}
function s9(t, x) {
  if (x.framing === "A") { // along the table: she runs, he drifts behind her, always at the same distance
    const run = x.fs, sx = run * 360, bob = Math.abs(Math.sin(run * 8.2)), rc = [540 + sx * .55, 900, 1.15], lk = thru(run, [0, [.5, .9]], [.7, [.1, 1]], [1.2, [.7, .9]], [3, [.3, 1]]), ben = .5 + .5 * Math.sin(run * 3.1);
    const a = P.anna({ x: 690 + 26 * ben, y: 720 - 24 * bob + 60 * ben, k: 235, t, dir: .72, lean: -.16, hip: -.18, pose: "stand", sway: -.3 + .1 * Math.sin(run * 8), legs: [[-.5 + .5 * Math.sin(run * 8.2), .12, .8], [.3 - .5 * Math.sin(run * 8.2), .12, .8]], head: { yaw: 46, pitch: 14, look: lk, expr: "sinks", plaitSide: -1, bowSw: -.3, fly: -.05 }, armL: { x: 560 + 50 * Math.sin(run * 8.2), y: 1120, pose: "fist", elbow: [480, 1020] }, armR: { x: 880 + 20 * ben, y: 1120 + 30 * ben, pose: "flat", ang: -40, elbow: [800, 1100] } });
    const m = M.man({ x: 235 + 6 * Math.sin(t), y: 560 + 8 * Math.sin(t * .9), k: 250, t, dir: .4, lean: -.14, legs: true, trail: .5, head: { yaw: 42, look: [.8, .25], open: .35, pitch: 4 }, armL: { x: 150, y: 1170, pose: "rest" }, armR: { x: 372, y: 1170, pose: "rest" } });
    const E = S.eye({ f: 1000, h: 7.4, hy: 860, cx: sx / 100 + 2 }), L = S.hundred({ nx: 24, nz: 2, z0: 9.5, dz: 3.4, dx: 3.2 }).map((q) => ({ ...q, X: q.X + 14 }));
    return mv(x, [540, 960, 1.05], [555, 950, 1.08], bg(S.room({ t, win: [900, 560, 380] }), rc) + dark(150, 700, 600, .35) + m.all + a.all + S.table(E, { x0: -60, x1: 90, zn: 8, zf: 15, t, side: false, folds: 120 }) + S.rows(E, L, { glow: .4, j: (q) => .25 * Math.max(0, Math.sin(t * 9 + q.i * 2.1)) }), { k: 1.3 });
  }
  if (x.framing === "B") { // a hand always above a cup, she doesn't dare; he is the dark shape behind
    const q0 = .5 + .5 * Math.sin(x.fs * 4.6 - 1.3), lk = [lerp(-.85, .85, q0), .9], tb = across(t, 1290, 2050, { hy: 830, h: 6.5 });
    const a = P.anna({ x: 540 + 26 * (q0 - .5), y: 680, k: 340, t, dir: 0, pose: false, lean: .02, head: { yaw: lk[0] * 16, pitch: 13, look: lk, expr: "sinks", plaitLen: 1.15 }, armL: { x: 322, y: 1408 - 62 * q0, pose: "flat", ang: 12, elbow: [300, 1190] }, armR: { x: 768, y: 1346 + 62 * q0, pose: "flat", ang: -12, elbow: [790, 1190] } });
    const m = M.man({ x: 770 - 20 * x.fu, y: 430, k: 300, t, dir: -.3, head: { yaw: -18, look: [-.5, .5], open: .25, roll: -5 }, armL: null, armR: null });
    return mv(x, [540, 940, 1.02], [540, 930, 1.1], bg(S.room({ t, win: [260, 430, 330] }), [540, 880, 1.15], { blur: 4 }) + soft(m.all, 2) + tint("#04120f", .22) + a.all + tb.svg + [[130, 1400, "red"], [960, 1400, "red"]].map(([p, q, c], i) => tb.cup(p, q, { col: c, hand: i % 2 ? 1 : -1, glow: .45 })).join("") + clip("M-900 1276H2000V3200H-900Z", a.armL + a.armR) + [[330, 1610, "red"], [750, 1630, "yellow"], [60, 1650, "violet"], [1010, 1660, "red"]].map(([p, q, c], i) => tb.cup(p, q, { col: c, hand: i % 2 ? 1 : -1, glow: .5 })).join(""));
  }
  // C: she comes toward us, he is right behind her
  const u = x.fu, a = P.anna({ x: 430 + 8 * Math.sin(t * 7), y: 900 - 16 * Math.abs(Math.sin(t * 7)), k: lerp(330, 372, u), t, dir: -.16, head: { yaw: -16, pitch: 4, look: thru(x.fs, [0, [-.7, .5]], [.6, [-.5, .6]], [.9, [.2, .1]], [2, [.3, .0]]), expr: "sideFear" } });
  const m = M.man({ x: 715, y: lerp(600, 585, u), k: lerp(385, 436, u), t, dir: -.15, head: { yaw: -15, look: [-.65, .5], open: lerp(.3, .6, u), roll: -6 + 2 * Math.sin(t) }, armL: { x: 400, y: 1560, pose: "rest", ang: 0 }, armR: { x: 1010, y: 1420, pose: "cup" } });
  return mv(x, [540, 960, 1.02], [550, 930, 1.1], bg(S.room({ t, win: [260, 470, 360] }), [540, 900, 1.15], { blur: 3 }) + dark(760, 900, 800, .4) + m.all + a.all, { k: 1.3 });
}
const CUPBR = (t, x, cx, cy, r, paint, br0, o = {}) => S.cup(cx, cy, r, { white: true, paint, t, hand: o.hand ?? -1, glow: 0, puddle: false, tilt: o.tilt ?? 0 }) + br0;
function s10(t, x) {
  if (x.framing === "B") {
    const tk = x.talk("L09", t), tn = go(x.fs, 0, .3), a = P.anna({ x: 400, y: 860, k: 420, t, dir: -.25, head: { yaw: lerp(-20, 36, tn), pitch: 2, look: [lerp(-.3, .95, tn), .15], expr: "hears", talk: tk, plaitSide: 1 } });
    const m = M.man({ x: 860, y: 690, k: 190, t, dir: -.3, head: { yaw: -22, pitch: 12, look: [-.2, 1], open: .25 }, armL: { x: 790, y: 1065, pose: "cup", ang: -60, elbow: [690, 1060] }, armR: { x: 905, y: 1040, pose: "pinch", ang: 70, elbow: [1040, 1080] } }), tb = across(t, 1140, 1500, { hy: 800 });
    return mv(x, [560, 940, 1.02], [590, 930, 1.1], bg(S.room({ t, win: [700, 520, 360] }), [540, 900, 1.1], { blur: 3 }) + soft(m.back + m.body + m.head + tb.svg + S.cup(830, 1200, 62, { white: true, glow: 0 }) + m.armL + m.armR + S.brush(866, 1130, -40, .5, { col: "white" }), 2.2) + a.all);
  }
  const sit = go(x.s, 0, .45), dp = thru(x.s, [0, 0], [.45, 0], [.75, 1], [1.0, 1], [1.4, .25]), tn = 9 * Math.sin(t * 1.7), y0 = lerp(520, 600, sit), yb = 1300;
  const m = M.man({ x: 500, y: y0, k: 350, t, dir: .05, head: { yaw: 6, pitch: 12, look: [lerp(-.5, .7, dp), .95], open: .28, roll: 3 }, armL: { x: 322, y: 1352, pose: "cup", ang: -14, elbow: [-60, 1150], hs: .84, dry: true }, armR: { x: lerp(830, 905, dp), y: lerp(1290, 1375, dp), pose: "pinch", ang: 20, elbow: [1160, 1090], hs: .95 } }), tb = across(t, yb, 2000, { hy: 870, h: 7 }), b = held(m.R, -38, 1.05, 90);
  return mv(x, [540, 960, 1.02], [520, 990, 1.12], bg(S.room({ t, win: [540, 560, 440] }), [540, 900, 1.05]) + m.all + tb.svg + tb.cup(90, 1420, { col: "red", glow: .4, hand: -1 }) + tb.cup(1030, 1500, { col: "red", glow: .4, hand: 1 }) + S.pot(840, 1790, 84, "blue") + S.pot(660, 1740, 66, "red") + S.cup(360, 1690, 176, { white: true, glow: 0, hand: -1, tilt: tn * .5, puddle: false, e: .28 }) + overTable(m.L, yb) + overTable(m.R, yb) + b.svg + tb.cup(120, 1830, { col: "red", glow: .5, hand: -1 }));
}
function s11(t, x) {
  const tk = x.talk("L10", t), u = x.fu, ly = thru(x.s, [0, [-.55, .8]], [1.4, [-.55, .8]], [3, [-.55, .85]]), m = M.man({ x: 610, y: 760, k: 620, t, dir: -.12, nk: .62, head: { yaw: -20, pitch: 9, roll: -4, look: ly, open: .15 + .4 * tk + .15 * go(x.s, 1.2, .6), smile: 1 }, armL: null, armR: null });
  const H = M.warm([-300, 1120], { x: 262, y: 1318, pose: "cup", ang: -20, raw: true, elbow: [-60, 1120], hs: .9, dry: true }, 400, { t, owner: "waterman.L", flip: true }), K = M.warm([1330, 1900], { x: 850, y: 1430 + 8 * Math.sin(t * 2), pose: "pinch", ang: 74, raw: true, elbow: [1150, 1560], hs: 1.0, dry: true }, 430, { t, owner: "waterman.R" }), b = held(K, -52, 1.25, 110);
  return mv(x, [540, 960, 1.0], [520, 980, 1.08], bg(S.room({ t, win: [250, 420, 380] }), [540, 900, 1.15], { blur: 4 }) + m.all + across(t, 1560, 2100, { hy: 1180 }).svg + S.cup(300, 1730, 205, { white: true, glow: 0, hand: -1, puddle: false, e: .26 }) + H.svg + K.svg + b.svg);
}
const F = { 1: s1, 2: s2, 3: s3, 4: s4, 5: s5, 6: s6, 7: s7, 8: s8, 9: s9, 10: s10, 11: s11 };
export const draw = (n, t, x) => F[n](t, x);
void INK; void mix; void hash; void sp; void pl; void fill; void line; void clip; void br; void shp; void limb; void five; void shade; void bow; void drip; void wp; void at; void pulse; void blinkAt; void CUPBR; void R2;

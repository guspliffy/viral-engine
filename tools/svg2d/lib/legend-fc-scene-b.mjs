// The flying canoe, scenes B: camp, field, house (shots 4-8, 10-16, 28, 30, 32-34). SB (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as SB from "./legend-fc-scene-b.mjs";   SB.HAS = the shots drawn here;  SB.draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs head).
//   One function per framing: SHOTS[n](x). s = x.s seconds in the shot. Word times: at(x, id, n) = the n-th word's start in shot seconds.
//   Pure functions of x. The board does resetIds, mood, grade, vignette, grain, captions.
// ===================================================================
import * as FC from "./legend-fc-look.mjs";
import * as FP from "./legend-fc-plan.mjs";
import * as PP from "./legend-fc-people.mjs";
import * as FR from "./legend-fc-props.mjs";
import * as FL from "./legend-fc-land.mjs";
import * as FK from "./legend-fc-kitchen.mjs";
import * as CR from "./legend-fc-crew.mjs";
import * as CH from "./folklore/cast/chasse.mjs";
const { M, E, INK, mix, lerp, hash, clamp } = FC, { fill, line, oval, glow } = FR;

// ---------------------------------------------------------------- time
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const kf = (s, ...k) => { if (s <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (s <= k[i + 1][0]) { const u = sm((s - k[i][0]) / (k[i + 1][0] - k[i][0])), a = k[i][1], b = k[i + 1][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return k[k.length - 1][1]; };
const spring = (s, t0, d = 0.3, ov = 1.4) => { const u = clamp((s - t0) / d) - 1; return s <= t0 ? 0 : 1 + (ov + 1) * u * u * u + ov * u * u; };      // 0 -> 1 with overshoot
const bump = (s, t0, d) => (s <= t0 || s >= t0 + d ? 0 : Math.sin(Math.PI * (s - t0) / d));
const at = (x, id, n) => x.word(id, n) - x.t0;
const cam = (z, p, dx, dy, svg) => `<g transform="${FP.push(z, p, dx, dy)}">${svg}</g>`;
const expr = (s, ...k) => { let i = 0; while (i < k.length - 1 && s >= k[i + 1][0]) i++; if (!i) return k[0][1]; const u = sm((s - k[i][0]) / (k[i][2] ?? 0.22)); return u >= 1 ? k[i][1] : { from: k[i - 1][1], to: k[i][1], u }; };   // [[time, name, seconds], ...]
// ---------------------------------------------------------------- small things
const breath = (x, y, u, k = 90, dir = 1) => { if (u <= 0 || u >= 1) return ""; let s = ""; for (let i = 0; i < 6; i++) { const q = clamp(u * 1.25 - i * 0.05), r = k * (0.14 + 0.34 * q) * (0.7 + 0.5 * hash(i * 7)); s += oval(x + dir * k * (0.2 + 1.5 * q) + k * 0.4 * (hash(i * 3) - 0.5) * (0.4 + q), y - k * 0.5 * q + k * 0.36 * (hash(i * 5) - 0.5), r, r * 0.72); } return fill(s, M.snowL, 0.42 * Math.sin(Math.PI * Math.min(1, u + 0.12))); };
const snowPuff = (x, y, u, k = 100, n = 14, sd = 1) => { if (u <= 0 || u >= 1) return ""; let a = "", b = ""; for (let i = 0; i < n; i++) { const w = -Math.PI * (0.08 + 0.84 * hash(sd + i * 3)), v = k * (0.5 + 1.1 * hash(sd + i * 5)), px = x + Math.cos(w) * v * Math.sqrt(u), py = y + Math.sin(w) * v * 0.8 * Math.sqrt(u) + k * 0.9 * u * u, r = k * (0.03 + 0.09 * hash(sd + i * 7)) * (1 - 0.7 * u); (i % 3 ? (a += oval(px, py, r, r * 0.8)) : (b += oval(px, py, r * 1.5, r))); } const o = 1 - u * u; return fill(b, M.snow, Math.min(1, 2.4 * o)) + fill(a, M.snowL, Math.min(1, 2.4 * o)); };
const lantern = (x, y, k, t, o = {}) => FR.lantern({ x, y, k, t, swing: 3 * Math.sin(t * 2.1), ...o });

// ================================================================ camp
// 4: he breaks out of the snowed-in door, looks up, his arms drop
function s4(x) {
  const { s, t } = x, far = at(x, "L04", "far"), dig = kf(s, [0, 0.12], [0.2, 0.2], [0.42, 0.55], [0.9, 0.86], [1.3, 1]);
  const S = FL.camp("CABIN", { t, dig, lit: 1, snow: 0.2 }), step = kf(s, [0.3, 0], [1.25, 1]), drop = kf(s, [far, 0], [far + 0.42, 1]), sink = drop - 0.25 * bump(s, far + 0.4, 0.5);
  const push = kf(s, [0, 0.4], [0.2, 0.75], [0.36, 1.1], [0.62, 0.7], [0.85, 1.05], [1.15, 0.6]), hx = kf(s, [0.3, 105], [0.95, 175]), k = lerp(178, 205, step), X = 540, Y = lerp(1035, 1000, step) + 16 * sink;
  const hand = (e) => { const up = [X + e * hx, Y + k * lerp(1.6, 0.75, push)], down = [X + e * k * 0.82, Y + k * 2.9]; return { at: [lerp(up[0], down[0], drop), lerp(up[1], down[1], drop)], z: lerp(0.95, 0.25, drop), pose: drop < 0.4 ? "flat" : "relax", ...(drop < 0.4 ? { aim: [e * 0.15, -1, 0.2], palm: "away" } : {}) }; };
  const p = PP.person("louis", { x: X, y: Y, k, t, yaw: 4, headYaw: kf(s, [1.0, 0], [1.6, -10], [far + 0.6, 6]), pitch: kf(s, [0, 12], [0.9, 8], [1.45, -20], [far + 0.2, -18], [far + 0.75, 6]), look: kf(s, [0.8, [0, 0.4]], [1.15, [0.1, -1]], [far + 0.3, [0, -0.8]], [far + 0.6, [0, 0.1]]), legs: false, frost: 0.8, expr: expr(s, [0, "effort"], [1.2, "gasp", 0.3], [far, "sad", 0.4]), hands: { L: hand(-1), R: hand(1) } });
  const m = p.at.mouth, balls = [0, 1, 2, 3, 4, 5].map((i) => { const u = clamp((s - 0.2 - i * 0.07) / 0.75), e = i % 2 ? 1 : -1; return u <= 0 || u >= 1 ? "" : fill(oval(540 + e * (40 + 190 * u * hash(i)), 1130 + 60 * hash(i * 3) - 150 * Math.sin(Math.PI * u * 0.8) + 560 * u * u, 22 - 9 * hash(i * 5)), M.snowL); }).join("");
  const near = s >= far - 0.03;   // a closer look at his face from "far" on, so no picture stands over 2.5 s
  return cam(near ? kf(s, [far, 1.72], [3, 1.62]) : kf(s, [0, 1.3], [1.1, 1.22], [3, 1.12]), near ? [540, 930] : [540, 1120], 0, near ? 130 : kf(s, [0.9, 0], [2.2, 90]), S.back + (s < 0.5 ? FR.clip(FR.quad(372 - 320 * kf(s, [0.28, 0], [0.5, 1]), 200, 708 + 320 * kf(s, [0.28, 0], [0.5, 1]), 1900), p.svg) : p.svg) + S.front + snowPuff(540, 1120, (s - 0.16) / 0.75, 360, 34) + balls + breath(m[0], m[1], (s - 1.35) / 0.8, 110) + breath(m[0], m[1] + 10, (s - far - 0.35) / 0.9, 120, -1) + S.light);
}

// 5: the sleeping canoe on untouched snow
const SLEEP = { yaw: 66, pitch: 9, D: 34, nose: 0, eyes: 0, breath: 1.4 };
function s5(x) {
  const { s, t } = x, no1 = at(x, "L05", 5), no2 = at(x, "L05", 7), lx = kf(s, [0, 150], [1.5, 372], [4, 400]), ly = 1040 + 10 * Math.sin(s * 1.7), S = FL.camp("GLADE", { t, branch: false, snow: 0.2, lantern: { x: lx + 40, y: ly + 110, r: 640, a: 1, pool: 1240 } });
  const c = CH.canoe({ t, ...SLEEP, yaw: 58, D: 27, fit: { seat: "mid", x: 590, y: 1046, k: 66 } }), li = { from: [lx, ly], col: E.lantern, a: 0.35 }, B = (w, X, Y, k, o = {}) => PP.person(w, { x: X, y: Y, k, t, yaw: 180, headYaw: 180, legs: false, light: li, ...o });
  const hl = kf(s, [no1 - 0.05, 0], [no1 + 0.4, 1], [no2 + 0.1, 1], [no2 + 0.6, 0.35]), hr = kf(s, [no2 - 0.05, 0], [no2 + 0.4, 1]), hand = [lx, ly + 6];
  const P = [B("pierre", 100, 1450, 215, { yaw: 160, headYaw: 160 - 14 * hr, hands: { R: { at: hand, z: 0.2, pose: "grip" } } }), B("tom", 630, 1590, 190, { yaw: -178, headYaw: -178 + 58 * hl }), B("leon", 905, 1545, 232, { headYaw: 180 }), B("louis", 375, 1605, 212, { headYaw: 180 - 58 * hr })];
  const L = lantern(lx, ly + 22, 1, t), bow = c.at.bow, ex = (s - 2.35) / 1.1;
  const shade = fill(oval(560, 1232, 560, 44), M.snowD, 0.6) + fill(oval(560, 1226, 430, 24), INK, 0.4);
  const near = s >= no1 - 0.05;   // "No river.": closer on the breathing bark
  return cam(near ? kf(s, [no1, 1.5], [4, 1.62]) : kf(s, [0, 1], [no1, 1.05]), near ? [420, 1120] : [600, 1120], 0, 0, S.back + shade + c.back + c.front + fill(FR.C([[40, 1262], [200, 1216], [380, 1236], [560, 1222], [760, 1240], [930, 1226], [1100, 1262], [600, 1300]]), M.snow) + fill(FR.C([[60, 1262], [200, 1218], [380, 1238], [560, 1224], [600, 1246], [300, 1260]]), M.snowL, 0.7) + snowPuff(bow[0] - 20, 1240, ex, 150, 16) + breath(bow[0] - 30, 1190, ex, 170) + glow(lx, ly + 110, 520, E.lantern, 0.55) + `<g style="filter:brightness(.62)">${P[0].svg}</g>` + L.svg + `<g style="filter:brightness(.55)">${P.slice(1).map((p) => p.svg).join("")}</g>` + S.front + S.light);
}

// 6: the lantern goes along the bark
function s6(x) {
  const { s, t } = x, any = at(x, "L06", "anywhere"), lx = kf(s, [0, 480], [0.4, 520], [2.4, 800], [4.2, 770]), ly = kf(s, [0, 960], [2.4, 880], [4.2, 900]) + 8 * Math.sin(s * 2), fl = [lx, ly + 170];
  const EY = [[560, 700, 84], [650, 1180, 96], [890, 1130, 92], [830, 700, 100], [980, 900, 80], [900, 1400, 90], [640, 1480, 84]];
  const tw = (X, Y, i) => { const d = Math.hypot(X - fl[0], Y - fl[1]), q = clamp(1 - d / 300); return 0.02 + 0.32 * sm(q) * (0.7 + 0.3 * Math.sin(s * 17 + i * 2)); };
  const wall = CH.barkWall({ t, k: 260, dark: 0.45, more: EY.map(([X, Y, r], i) => ({ x: X, y: Y, r, open: tw(X, Y, i), look: [0, 0], seed: i + 2 })) });
  const tch = kf(s, [any - 0.55, 0], [any - 0.02, 1], [any + 0.28, 1], [any + 0.42, -0.1], [any + 0.8, 0.12]), hl = [lerp(330, 520, tch), lerp(1420, 1290, tch)];
  const p = PP.person("pierre", { x: 235 - 10 * bump(s, any + 0.28, 0.6), y: 800, k: 330, t, yaw: 48, headYaw: kf(s, [0, 62], [1.6, 52], [any, 66], [any + 0.35, 48]), pitch: 4 * Math.sin(s * 1.3), look: kf(s, [0, [0.9, 0.3]], [1.5, [0.9, 0.2]], [1.9, [0.4, 0]], [any - 0.3, [0.8, 0.8]], [any + 0.5, [0.9, 0.5]]), expr: expr(s, [0, "stern"], [any + 0.25, "afraid", 0.2]), talk: x.talk("L06", t), legs: false, light: { from: fl, col: E.lantern, a: 0.4 }, hands: { R: { at: [lx, ly], z: 0.75, pose: "grip" }, L: { at: hl, z: 1, pose: "flat", aim: [0.9, -0.5, 0.2], palm: "away" } } });
  const warm = glow(hl[0] + 40, hl[1] - 30, 190, E.smoulderL, 0.5 * bump(s, any - 0.1, 0.8));
  return cam(kf(s, [0, 1], [4.2, 1.05]), [600, 1000], 0, 0, wall + glow(fl[0], fl[1], 900, E.lantern, 1) + glow(fl[0], fl[1], 460, E.lamp, 1) + warm + p.front + p.hands + lantern(lx, ly + 34, 1.55, t, { swing: 5 * Math.sin(s * 2.2) }).svg + glow(fl[0], fl[1], 420, E.lantern, 0.35));
}

// 7 A: his own cross goes on the branch.  B: three heads turn to Leon
const LAMP7 = { x: 850, y: 1010, r: 620, a: 0.9 };
function s7(x) {
  const { s, t } = x;
  if (x.framing === "A") {
    const hang = at(x, "L07", "cross") + 0.1, S = FL.camp("GLADE", { t, snow: 0.2, lantern: LAMP7, bend: 14 * spring(s, hang, 0.4, 3) }), br = S.at.branch, X = 600, Y = 800, k = 290;
    const ov = kf(s, [0.1, 0], [0.62, 1]), go = kf(s, [0.62, 0], [hang - 0.03, 1]), bk = kf(s, [hang + 0.08, 0], [hang + 0.98, 1]), grip = [lerp(lerp(X - 60, X - 150, ov), br[0] + 34, go), lerp(lerp(1080, 620, ov), br[1] - 8, go)], hL = [lerp(grip[0], 330, bk), lerp(grip[1], 1120, bk) - 40 * Math.sin(Math.PI * go)];
    const up = kf(s, [hang + 0.45, 0], [hang + 0.8, 1]), wag = up * 10 * Math.sin(s * 9), done = s >= hang, sw = done ? 16 * Math.exp(-(s - hang) * 1.4) * Math.cos((s - hang) * 6.2) : -8 * go;
    const p = PP.person("pierre", { x: X, y: Y, k, t, yaw: kf(s, [0.5, -10], [hang, -32], [hang + 0.7, 4]), headYaw: kf(s, [0.4, -6], [hang - 0.1, -46], [hang + 0.3, -40], [hang + 0.7, 10]), pitch: kf(s, [0, 12], [0.5, -6], [hang + 0.4, -4], [hang + 0.8, 2]), look: kf(s, [hang + 0.2, [-0.7, -0.3]], [hang + 0.5, [0.2, 0.1]]), talk: x.talk("L07", t), expr: "stern", legs: false, light: { from: [850, 1100], col: E.lantern, a: 0.35 }, hands: { L: { at: hL, z: 0.8, pose: bk < 0.2 ? "hold" : "relax", aim: [lerp(lerp(0.5, -0.25, Math.max(ov, go)), -0.5, bk), lerp(lerp(-0.6, -1, Math.max(ov, go)), 0.7, bk), 0.25] }, R: { at: [lerp(X + 150, X + 240, up) + wag, lerp(1210, 870, up)], z: 0.95, pose: up > 0.3 ? "fist" : "relax", aim: [lerp(-0.75, 0.05, up), lerp(-0.1, -1, up), 0.3] } } });
    const cr = PP.crossPendant({ x: done ? br[0] + 8 : hL[0], y: done ? br[1] - 4 : hL[1] + 8, k: 640, t, len: 210, swing: sw, glow: 0.8 * bump(s, hang, 0.9) }).svg;
    const c = CH.canoe({ t, ...SLEEP, fit: { seat: "mid", x: 905, y: 1050, k: 30 } });
    return cam(kf(s, [0, 1.04], [2.7, 1.09]), [430, 760], 0, 0, S.back + c.back + c.front + (bk >= 0.62 ? cr : "") + glow(850, 1100, 420, E.lantern, 0.4) + p.front + p.hands + (bk >= 0.62 ? "" : cr) + S.front + S.light);
  }
  const u = t - x.f0, S = FL.camp("GLADE", { t, branch: false, snow: 0.2, lantern: { ...LAMP7, x: 560, y: 1200 } }), turn = (i) => kf(u, [0.22 + 0.12 * i, 0], [0.52 + 0.12 * i, 1]), eye = (i) => kf(u, [0.14 + 0.12 * i, 0], [0.26 + 0.12 * i, 1]), li = { from: [560, 1250], col: E.lantern, a: 0.3 };
  const me = spring(u, 0.85, 0.35, 1.2), N = (w, X, Y, k, i, dir, o) => PP.person(w, { x: X, y: Y, k, t, yaw: lerp(o.y0, dir * 26, turn(i)), headYaw: lerp(o.y0, dir * 62, turn(i)), look: [dir * eye(i), 0], legs: false, light: li, expr: expr(u, [0, "stern"], [0.4 + 0.12 * i, "suspicious"]), ...o.p });
  const P = [N("pierre", 925, 890, 215, 0, -1, { y0: -8, p: { talk: x.talk("L07", t) } }), N("tom", 385, 960, 210, 1, 1, { y0: 0, p: {} }), N("louis", 150, 840, 232, 2, 1, { y0: 6, p: {} })];
  const leon = PP.person("leon", { x: 650, y: 690 - 14 * me, k: 225, t, gag: 0, yaw: 0, headYaw: kf(u, [0.7, 0], [0.86, -28], [1.02, -28], [1.18, 24], [1.36, 0]), look: kf(u, [0.5, [0, 0]], [0.66, [-1, 0]], [0.95, [-1, 0]], [1.05, [1, 0]], [1.3, [0, 0]]), expr: expr(u, [0, "calm"], [0.72, "gasp", 0.18]), legs: false, light: li, hands: { L: { at: [lerp(500, 470, me), lerp(1330, 870, me)], z: 0.9, pose: "flat", aim: [-0.2, -1, 0.1], palm: "us" }, R: { at: [lerp(800, 830, me), lerp(1330, 870, me)], z: 0.9, pose: "flat", aim: [0.2, -1, 0.1], palm: "us" } } });
  return cam(kf(u, [0, 1], [1.6, 1.06]), [640, 800], 0, 0, S.back + leon.svg + P[0].svg + P[2].svg + P[1].svg + S.front + S.light);
}

// 8: the boot, the breath, the scarf
function s8(x) {
  const { s, t } = x, wd = at(x, "L08", "church"), S = FL.camp("GLADE", { t, branch: false, snow: 0.2, lantern: { x: 760, y: 1220, r: 640, a: 0.95 } });
  const pull = bump(s, 0.18, 0.42) + 1.15 * bump(s, 0.62, 0.42), inh = kf(s, [1.0, 0], [1.75, 1], [wd - 0.12, 1], [wd + 0.1, 0]), g = kf(s, [wd - 0.03, 0], [wd + 0.2, 1]), jerk = bump(s, wd + 0.2, 0.18) + bump(s, wd + 0.5, 0.18), k = 180, X = 590 + 22 * pull - 14 * jerk, Y = 725 - 26 * pull - 20 * inh, muf = g > 0.9 ? Math.max(0, Math.sin(s * 26)) * clamp((3.65 - s) / 0.2) : 0;
  const roar = kf(s, [wd - 0.2, 0], [wd - 0.05, 1], [wd + 0.12, 0.3]);
  const p = PP.person("leon", { x: X, y: Y, k, t, yaw: -6, headYaw: -6 + 5 * Math.sin(s * 24) * (muf ? 1 : 0), roll: -5 * pull + 4 * jerk, lean: -7 * pull, bow: 14 * pull - 8 * inh, pitch: 10 * pull - 22 * inh + 6 * jerk, gag: g, talk: Math.max(roar * 0.9, 0.7 * inh, muf * 0.7), look: g > 0.5 ? [-0.7, 0.2] : [0.2 * pull, 0.8 * pull - 0.6 * inh], expr: expr(s, [0, "effort"], [1.05, "shout", 0.5], [wd + 0.02, "terror", 0.1]), shake: muf * 0.6, light: { from: [760, 1300], col: E.lantern, a: 0.3 }, hands: { L: { at: [X - 205 - 40 * pull, Y + lerp(500, 400, inh) - 60 * g], z: 0.7, pose: "fist" }, R: { at: [X + 205 + 40 * pull, Y + lerp(500, 400, inh) - 90 * g], z: 0.7, pose: "fist" } } });
  const inX = kf(s, [wd - 0.42, -330], [wd - 0.02, 262], [wd + 0.8, 276]), m = p.at.mouth, kn = p.at.knot, tie = kf(s, [wd + 0.12, 0], [wd + 0.36, 1]), LY = 745;
  const lo = s < wd - 0.44 ? null : PP.person("louis", { x: inX, y: LY, k: 170, t, yaw: 62, headYaw: 74, look: [1, 0], expr: expr(s, [0, "effort"], [wd + 0.75, "relief", 0.3]), legs: false, light: { from: [760, 1300], col: E.lantern, a: 0.3 }, hands: { L: { at: [m[0] - 68 - 26 * jerk, m[1] + 40 + 18 * jerk], z: 1.05, pose: "hold", over: true }, R: { at: [lerp(m[0] - 20, kn[0] - 64, tie) + 26 * jerk, lerp(m[1] + 6, kn[1] + 8, tie) - 14 * jerk], z: 1.2, pose: "hold" } } });
  const fb = [540, 0];
  const mound = FR.form(FR.C([[fb[0] - 175, 1800], [fb[0] - 130, 1662], [fb[0] - 40, 1610], [fb[0] + 60, 1632], [fb[0] + 165, 1700], [fb[0] + 280, 1800]]), M.snow, 6, fill(FR.C([[fb[0] - 150, 1690], [fb[0] - 60, 1600], [fb[0] + 40, 1618], [fb[0] - 30, 1680]]), M.snowL) + fill(FR.C([[fb[0] - 60, 1820], [fb[0] + 40, 1700], [fb[0] + 240, 1710], [fb[0] + 320, 1820]]), M.snowS, 0.7));
  const br = s < 1.0 ? breath(m[0], m[1], (s - 0.35) / 0.6, 110) : "";
  return cam(kf(s, [0.9, 1], [1.8, 1.24], [3.8, 1.3]), [540, 640], 0, 0, S.back + p.svg + (lo ? lo.front : "") + mound + snowPuff(fb[0] + 20, 1630, (s - 0.2) / 0.6, 150) + snowPuff(fb[0] + 20, 1630, (s - 0.66) / 0.6, 170, 14, 5) + (lo ? lo.hands : "") + br + S.front + S.light);
}

// ================================================================ the house on New Year's Eve
const BPM = 116, home = { hat: false, mittens: false };
// 10: the three knocks at the dance
function s10(x) {
  const { s, t } = x, [k1, k2, k3] = x.knocks.map((k) => k - x.t0), only = at(x, "L09", "only"), S = FK.kitchen("WINDOW", { t, fire: 1, knock: 0 });
  const lift = kf(s, [k1 + 0.05, 0], [k1 + 0.22, 1]) * (1 - kf(s, [k3, 0], [k3 + 0.2, 1])), sp = kf(s, [k3 + 0.04, 0], [k3 + 0.4, 1]), run = kf(s, [only, 0], [only + 0.85, 1]), hop = Math.abs(Math.sin(run * Math.PI * 2)) * 20 * (run < 1 ? 1 : 0), an = bump(s, k3 + 0.02, 0.2);
  const X = lerp(395, 520, run) - 10 * an, Y = lerp(850, 815, run) - 12 * lift - hop - 14 * bump(s, k3 + 0.05, 0.4), k = lerp(300, 372, run);
  const a = PP.person("adele", { x: X, y: Y, k, t, yaw: lerp(-58, 14, kf(s, [k3 + 0.1, 0], [k3 + 0.5, 1])), headYaw: lerp(-66, 20, sp) + 6 * Math.sin(s * 3) * run, pitch: kf(s, [0, 9], [0.22, -4], [k3 + 0.3, 0]), look: kf(s, [0.02, [-0.8, 0.15]], [0.14, [-0.9, -0.3]], [k3 + 0.02, [-0.5, -0.1]], [k3 + 0.14, [0.9, 0]], [k3 + 0.6, [0.2, 0]]), sway: 0.5 + 1.2 * bump(s, k3 + 0.1, 0.8), roll: 5 * bump(s, k3 + 0.1, 0.5), expr: expr(s, [0, "sad"], [k1 + 0.08, "gasp", 0.2], [k3 + 0.06, "smile", 0.2], [only - 0.1, "laugh", 0.3]), legs: false,
    hands: { L: { at: kf(s, [k3, [X - 190, 1150]], [k3 + 0.45, [X - 105, 1235]], [only + 0.8, [X - 95, Y + 1.12 * k]]), z: 0.8, pose: "relax", aim: [0.6, -0.5, 0.2] }, R: { at: kf(s, [k3, [X + 60, 1400]], [k3 + 0.45, [X + 115, 1245]], [only + 0.8, [X + 80, Y + 1.16 * k]]), z: 0.85, pose: "relax", aim: [-0.6, -0.5, 0.2] } } });
  const d = PP.dancers(t, { x: 720, y: 905, k: 106, n: 1, fiddler: false, bpm: BPM }), [fx, fy, fk] = S.at.fiddler, f = PP.fiddler(t, { x: fx, y: fy, k: fk, bpm: BPM, stool: false });
  return cam(kf(s, [0, 1.04], [k3, 1.0], [4.2, 1.05]), [480, 900], 0, 0, S.back + S.table + f.svg + S.things + d.svg + a.svg + S.front + S.light);
}

// 11: the kiss, and what waits at the wood's edge
function s11(x) {
  const { s, t } = x, S = FK.kitchen("DOOR", { t, open: 1, blow: 0.6, gap: true }), near = kf(s, [0, 0.35], [0.55, 1]), sway = 5 * Math.sin(s * 1.6);
  const g = PP.group([{ who: "louis", x: lerp(480, 437, near) + sway, y: 780, k: 230, t, yaw: -62, headYaw: -80, pitch: 6, bow: 5, expr: "kiss", ...home, light: { from: [200, 700], col: E.lamp, a: 0.3 }, hands: { L: { at: [232 + sway, 1230], z: 0.2, pose: "relax", aim: [-1, 0, 0] } } }, { who: "adele", x: 226 + sway, y: 835, k: 230, t, yaw: 60, headYaw: 80, pitch: -10, expr: "kiss", light: { from: [200, 700], col: E.lamp, a: 0.3 }, hands: { R: { at: [lerp(410, 384, near) + sway, 1118], z: 0.5, pose: "flat", aim: [0.5, -0.8, 0], palm: "away" } } }]);
  const c = CH.canoe({ t, ...SLEEP, eyes: 0, breath: 1, yaw: -52, pitch: 5, D: 22, fit: { seat: "bow", x: 590, y: 930, k: 44 } });
  const spots = [[736, 1052, 17], [668, 1034, 10], [800, 1068, 9], [688, 1088, 10], [622, 1050, 8], [756, 1104, 8]];
  const eyes = spots.map(([ex, ey, r], i) => { const o = kf(s, [1.4 + 0.12 * i, 0], [1.62 + 0.12 * i, 1]); return o < 0.02 ? "" : CH.eyeAt(ex, ey, r * 1.5, o, [-1, 0.5], { seed: i + 3 }); }).join("");
  return cam(kf(s, [0.3, 1], [3.6, 1.5]), [790, 1010], 0, 0, S.outside + c.back + c.front + eyes + S.back + g.svg + S.front + S.light);
}

// 12 A: "How did you get here?" the scrap of bark.  B: it goes into the fire
function s12(x) {
  if (x.framing === "B") {
    const u = x.t - x.f0, t = x.t, S = FK.kitchen("STOVE", { t, flare: 0.9 * bump(u, 0.32, 0.75) }), f = clamp(u / 0.34), y = 300 + 760 * f * f, sq = kf(u, [0.34, 0], [0.46, 1], [0.95, 1]), sh = kf(u, [0.55, 1], [1.08, 0]), ch = kf(u, [0.4, 0], [1, 0.85]);
    const c = sh < 0.03 ? "" : CH.scrap({ x: 540 + 9 * sq * Math.sin(u * 70), y, k: 460 * lerp(0.35, 1, sh), ang: -50 + 130 * f + 30 * sq * u, open: 0.85 * bump(u, 0.38, 0.42), look: [0, -1], t, squeal: sq }).svg;
    let sp = ""; for (let i = 0; i < 26; i++) { const q = clamp((u - 0.34 - 0.5 * hash(i * 9)) / 0.6); if (q > 0 && q < 1) sp += oval(540 + (i % 2 ? 1 : -1) * (105 + 230 * hash(i * 3) * q), 1060 - 620 * q * (0.4 + hash(i * 5)), 8 * (1 - q) + 2); }
    return cam(kf(u, [0, 1], [1.27, 1.07]), [540, 1050], 0, 0, S.back + `<g style="filter:brightness(${(1 - 0.7 * ch).toFixed(3)})">${c}</g>` + S.front + fill(sp, E.smoulderL) + S.light);
  }
  const { s, t } = x, here = at(x, "L11", 4), dont = at(x, "L12", 0), S = FK.kitchen("ROOM", { t, fire: 1 }), b = s * BPM / 60, off = kf(s, [here - 0.25, 0], [here + 0.2, 1]), slow = 1 - off, sw = slow * Math.sin(b * Math.PI), pk = kf(s, [here - 0.3, 0], [here - 0.02, 1]), up = kf(s, [here + 0.02, 0], [here + 0.34, 1]), cold = kf(s, [dont - 0.05, 0], [dont + 0.3, 1]);
  const LX = 606 + 22 * sw, LY = 670 - 14 * Math.abs(sw), AX = 288 + 22 * sw, AY = 760 - 14 * Math.abs(Math.cos(b * Math.PI)) * slow, sl = [LX - 118, LY + 330], hold = [446, 1040], hs = [lerp(441, sl[0] - 8, pk), lerp(1085, sl[1], pk)], h = [lerp(hs[0], hold[0], up), lerp(hs[1], hold[1] - 90, up)];
  const g = PP.group([{ who: "louis", x: LX, y: LY, k: 262, t, pose: "dance", step: s * slow, yaw: -46, headYaw: lerp(-46, -14, cold), roll: 3 * sw, look: kf(s, [here + 0.1, [-0.8, 0.1]], [here + 0.35, [-0.8, 0.8]], [dont, [-0.8, 0.8]], [dont + 0.22, [0.9, 0.5]]), talk: x.talk("L12", t), expr: expr(s, [0, "laugh"], [here + 0.15, "smile", 0.25], [dont - 0.1, "afraid", 0.3]), ...home, legs: false, hands: { L: { at: [438, 1120], z: 0.3, pose: "hold" }, R: { at: [lerp(842, 831, off) + 14 * sw, lerp(1105, 1150, off)], z: 0.3, pose: "relax" } } }, { who: "adele", x: AX, y: AY, k: 262, t, pose: "dance", step: s * slow + 0.5, yaw: 48, headYaw: 44, roll: 3 * sw, look: kf(s, [here - 0.3, [0.8, -0.3]], [here - 0.1, [0.9, 0.6]], [here + 0.4, [0.7, -0.2]]), talk: x.talk("L11", t), expr: expr(s, [0, "laugh"], [0.12, "smile", 0.15], [here + 0.25, "suspicious", 0.3]), legs: false, hands: { R: { at: h, z: 0.75, pose: "hold", aim: [0.5, -0.8, 0.1] }, L: { at: [lerp(88, 120, off), lerp(1060, 1230, off)], z: 0.3, pose: "relax" } } }]);
  const sp = up > 0 ? [h[0] + 26, h[1] - 62] : pk > 0.97 ? [sl[0] + 18, sl[1] - 62] : [sl[0] + 18, sl[1] - 62], sc = CH.scrap({ x: sp[0], y: sp[1], k: lerp(110, 176, up), ang: -24 - 20 * up, open: 0, t }).svg;
  const d = PP.dancers(t, { x: 850, y: 830, k: 84, n: 1, fiddler: false, bpm: BPM });
  return cam(kf(s, [0, 1], [2.33, 1.08]), [450, 900], 0, 0, S.back + S.table + S.things + d.svg + g.svg + sc + S.front + S.light);
}

// 13: she hides her cross in his coat. One picture: her face over his shoulder, her hand and the cross at his pocket; the camera goes there
const ptr = (cx, y, w, h, k) => FR.C([[cx - w / 2, y], [cx, y + 5], [cx + w / 2, y - 4], [cx + w * 0.52, y + h * 0.8], [cx + w * 0.38, y + h], [cx - w * 0.38, y + h + 4], [cx - w * 0.52, y + h * 0.8]], true, k ?? 0.32);
function s13(x) {
  const { s, t } = x, S = FK.kitchen("ROOM", { t, fire: 1 }), coat = at(x, "L13", 7), safe = at(x, "L13", 11), PX = 712, PY = 1424, down = kf(s, [0.35, 0], [coat - 0.25, 1]), rel = kf(s, [coat - 0.05, 0], [coat + 0.12, 1]), fall = clamp((s - coat) / 0.4), pat = kf(s, [coat + 0.36, 0], [coat + 0.92, 1]), tap = bump(s, safe, 0.2) + 0.8 * bump(s, safe + 0.3, 0.2);
  const h = [lerp(lerp(590, 690, down), 690, pat), lerp(lerp(1052, PY - 272, down), PY + 44, pat) - 34 * tap - 18 * bump(s, coat + 0.3, 0.5)], sway = 4 * Math.sin(s * 1.5);
  const lo = PP.person("louis", { x: 640 + sway, y: 600, k: 330, t, yaw: 155, headYaw: 140, expr: "love", ...home, legs: false, hands: { L: { at: [505 + sway, 1100], z: -0.75, over: false }, R: { at: [620 + sway, 1062], z: -0.75, over: false } } });
  const ad = PP.person("adele", { x: 383 + sway, y: 719, k: 330, t, yaw: 28, headYaw: 35, pitch: kf(s, [0.3, 0], [1, 5], [2.2, 4], [2.9, -2]), look: kf(s, [0.3, [0.2, 0]], [0.6, [0.7, 0.45]], [coat + 0.5, [0.7, 0.45]], [safe, [0.1, -0.2]]), expr: expr(s, [0, "sad"], [safe + 0.05, "love", 0.5]), tear: 0.8, cross: false, legs: false, hands: { L: { at: h, z: 1.25, over: true, pose: pat > 0.5 ? "flat" : rel > 0.5 ? "relax" : "hold", aim: [lerp(0.7, 0.55, pat), lerp(0.7, 0.8, pat), 0.05] }, R: { at: [600 + sway, 1100], z: 0.2, over: false } } });
  const op = 1 - pat, bulge = kf(s, [coat + 0.2, 0], [coat + 0.4, 1]), W = 184, ph = 214, back = FR.form(FR.C([[PX - W / 2, PY - 2], [PX - W * 0.2, PY - 30 * op - 4], [PX + W * 0.25, PY - 32 * op - 4], [PX + W / 2, PY - 6], [PX + W * 0.3, PY + 26], [PX - W * 0.3, PY + 28]]), mix(M.coatLS, INK, 0.55), 6);
  const front = FR.form(ptr(PX, PY + 6 * op, W, ph), M.coatL, 7, fill(FR.C([[PX + W * 0.18, PY - 20], [PX + W * 0.7, PY - 20], [PX + W * 0.7, PY + ph + 30], [PX - W * 0.3, PY + ph + 30], [PX + W * 0.24, PY + ph * 0.7]]), M.coatLS, 0.7) + line(FR.O([[PX - W * 0.4, PY + 30], [PX - W * 0.41, PY + ph * 0.6]]), M.coatLL, 7, 0.8) + line(FR.O([[PX - W * 0.5, PY + 24], [PX, PY + 32], [PX + W * 0.5, PY + 22]]), M.coatLS, 5) + (bulge > 0 ? cloth(PX - 6, PY + 122, 0.92, bulge) : ""), 4);
  const cy = h[1] + 24, cr = fall >= 1 ? "" : PP.crossPendant({ x: h[0] + 22, y: lerp(cy, PY + 60, fall * fall), k: 800, t, len: lerp(105, 60, fall), swing: 7 * Math.sin(s * 5) * (1 - fall) * (1 - down * 0.7), glow: 0.9 * kf(s, [0.1, 0], [0.5, 1]) }).svg;
  const clipD = FR.quad(-200, -200, 1300, PY + 14);
  return cam(kf(s, [0.1, 1], [coat - 0.1, 1.34], [3.8, 1.4]), [690, 1230], 0, 0, S.back + S.table + S.things + ad.front + lo.svg + back + (s > coat - 0.4 ? FR.clip(clipD, cr) : cr) + front + ad.hands + S.light);
}
// a small cross that shows through the cloth
function cloth(x, y, k, a) { const d = FR.P([[x - 9 * k, y - 62 * k], [x + 9 * k, y - 62 * k], [x + 9 * k, y - 30 * k], [x + 36 * k, y - 30 * k], [x + 36 * k, y - 11 * k], [x + 9 * k, y - 11 * k], [x + 9 * k, y + 52 * k], [x - 9 * k, y + 52 * k], [x - 9 * k, y - 11 * k], [x - 36 * k, y - 11 * k], [x - 36 * k, y - 30 * k], [x - 9 * k, y - 30 * k]]); return `<g opacity="${a.toFixed(2)}"><g transform="translate(${6 * k} ${7 * k})">${line(d, M.coatLS, 11 * k)}${fill(d, M.coatLS)}</g>${line(d, M.coatLL, 9 * k)}${fill(d, mix(M.coatL, M.coatLL, 0.45))}</g>`; }

// ================================================================ field
function strip(a, b, w, sag) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag, d = FR.O([a, [mx, my], b]); return line(d, INK, w + 12) + line(d, M.scarf, w) + line(FR.O([[a[0], a[1] + w * 0.26], [mx, my + w * 0.26], [b[0], b[1] + w * 0.26]]), M.scarfS, w * 0.34); }
const bank = (YY) => fill(FR.C([[-140, YY], [120, YY - 26], [330, YY + 4], [560, YY - 20], [800, YY + 6], [1010, YY - 22], [1220, YY], [1220, 2100], [-140, 2100]], true, 0.3), M.snow) + fill(FR.C([[-140, YY + 6], [120, YY - 22], [330, YY + 8], [560, YY - 16], [640, YY + 14], [300, YY + 40], [-140, YY + 44]]), M.snowL, 0.8) + fill(FR.C([[500, YY + 190], [800, YY + 150], [1220, YY + 180], [1220, YY + 250], [760, YY + 230]]), M.snowS, 0.5);
// 14 A: the scarf, twice.  B: his hand brushes over the pocket
function s14(x) {
  const S = FL.field("EDGE", { t: x.t, snow: 0.2 }), t = x.t;
  if (x.framing === "A") {
    const { s } = x, j = bump(s, 0.35, 0.3) + bump(s, 0.95, 0.3), j2 = kf(s, [0.35, 0], [0.5, 1], [0.75, 0.3], [0.95, 0.3], [1.08, 1], [1.5, 0.6]), LX = 545 + 10 * Math.sin(s * 3.4), LY = 720 + 9 * j, gig = 0.5 + 0.5 * Math.sin(s * 15);
    const c = CH.canoe({ t, ...SLEEP, yaw: 72, pitch: 7, D: 40, fit: { seat: "mid", x: 560, y: 1395, k: 86 } }), watch = kf(s, [1.5, 0], [1.85, 1]);
    const le = PP.person("leon", { x: LX, y: LY, k: 238, t, gag: 1, yaw: 4 * Math.sin(s * 3.4), headYaw: 8 * Math.sin(s * 3.4 + 0.6), roll: 5 * Math.sin(s * 3.4) , expr: "drunk", shake: 0.9, talk: 0.4 * gig, legs: false, hands: { L: { at: [LX - 215, 1235], z: 0.3, pose: "relax" }, R: { at: [LX + 215, 1235], z: 0.3, pose: "relax" } } });
    const kn = le.at.knot, hT = [lerp(kn[0] - 170, kn[0] - 235, j2), 900 - 26 * j2], hP = [lerp(kn[0] + 110, kn[0] + 168, j2), 945 - 26 * j2];
    const to = PP.person("tom", { x: 262 - 12 * j, y: 850, k: 205, t, yaw: 36, headYaw: 52, look: [0.9, -0.3], roll: -4 * j, expr: expr(s, [0, "effort"], [1.5, "suspicious"]), legs: false, hands: { R: { at: hT, z: 0.9, pose: "hold" }, L: { at: [170, 1240], z: 0.4, pose: "relax" } } });
    const pi = PP.person("pierre", { x: 905 + 12 * j, y: 795, k: 212, t, yaw: -38, headYaw: -54, look: [-0.9, -0.1], roll: 4 * j, expr: "stern", legs: false, hands: { L: { at: hP, z: 0.9, pose: "hold" }, R: { at: [975, 1230], z: 0.4, pose: "relax" } } });
    const lo = PP.person("louis", { x: 92, y: 745, k: 200, t, hands: { R: { at: [190, 1330], z: 0.2, pose: "relax" }, L: { at: [-60, 1330], z: 0.2, pose: "relax" } }, yaw: lerp(10, 50, watch), headYaw: lerp(-6, 66, watch), look: [lerp(-0.4, 0.9, kf(s, [1.4, 0], [1.55, 1])), 0], expr: expr(s, [0, "sad"], [1.5, "suspicious"]), legs: false });
    return cam(kf(s, [0, 1], [2.5, 1.09]), [545, 800], 0, 0, S.back + lo.svg + le.svg + to.front + pi.front + strip([kn[0] - 24, kn[1] + 4], hT, 34, 16 * (1 - j2)) + strip([kn[0], kn[1]], hP, 34, 14 * (1 - j2)) + to.hands + pi.hands + c.back + c.front + bank(1592) + S.front + S.light);
  }
  const u = t - x.f0, step = kf(u, [0, 0], [1.9, 1]), br = kf(u, [0.25, 0], [0.62, 1], [1.02, 1], [1.4, 0]), stop = kf(u, [0.6, 0], [0.7, 1], [0.98, 1], [1.1, 0]);
  const c = CH.canoe({ t, ...SLEEP, yaw: 72, pitch: 6, D: 44, fit: { seat: "mid", x: 620, y: 1625, k: 150 } }), X = lerp(430, 500, step), Y = 645 - 24 * Math.sin(Math.PI * step), k = 285;
  const mk = (h) => PP.person("louis", { x: X, y: Y, k, t, yaw: 22, headYaw: lerp(40, 20, stop), pitch: 6 * stop, look: [lerp(0.8, -0.2, stop), lerp(0.1, 0.5, stop)], expr: "calm", legs: false, bow: 4, hands: h });
  const R = { at: [800, 1475], z: 0.9, pose: "grip" }, pk = mk({ R }).at.pocket, H = [lerp(X - 240, pk[0] - 6 + 30 * stop, br), lerp(1200, pk[1] - 30 + 26 * kf(u, [0.6, 0], [1.3, 1]), br)], p = mk({ R, L: { at: H, z: 0.75, pose: "flat", aim: [0.5, 0.8, 0], palm: "away" } });
  return cam(kf(u, [0, 1.02], [2, 1.12]), [430, 1150], 0, 0, S.back + p.front + cloth(pk[0] - 2, pk[1] + 44, 0.92, 1) + c.back + c.front + p.hands + S.front + S.light);
}

// 15: her light follows the prints; they stop
function s15(x) {
  const { s, t } = x, stop = at(x, "L15", 5), w = kf(s, [-0.4, 0], [stop - 0.25, 1]), X = lerp(120, 330, w), k = 205, Y = lerp(860, 800, w) - 9 * Math.abs(Math.sin(s * 5.2)) * (w < 1 ? 1 : 0), up = kf(s, [stop + 0.15, 0], [stop + 0.65, 1]), tr = kf(s, [stop - 0.1, 0], [stop + 0.3, 1]);
  const hx = X + 185, hy = 1130 - 40 * up, S = FL.field("TRACKS", { t, snow: 0.1, trickle: tr, trickleX: X + 10, steps: 0, lantern: { x: hx, y: hy + 110, r: 520, a: 0.75, pool: 1420 } });
  const p = PP.person("adele", { x: X, y: Y, k, t, pose: "walk", step: s * 0.85 * (w < 1 ? 1 : 0) + (w < 1 ? 0 : (stop - 0.25) * 0.85), yaw: 38, headYaw: kf(s, [0, 48], [stop, 52], [stop + 0.6, 22]), pitch: kf(s, [0, 17], [stop, 20], [stop + 0.15, 18], [stop + 0.6, -24]), look: kf(s, [stop, [0.6, 0.8]], [stop + 0.12, [0.3, 0]], [stop + 0.3, [0.1, -1]]), expr: expr(s, [0, "calm"], [stop - 0.4, "suspicious"], [stop + 0.25, "afraid", 0.3]), cross: false, light: { from: [hx, hy + 100], col: E.lantern, a: 0.35 }, hands: { R: { at: [hx, hy], z: 0.7, pose: "grip" } } });
  const lie = lying(p, 1, 0.8 * clamp((s - stop) / 1));
  return cam(kf(s, [0, 1.04], [3.7, 1.12]), [440, 1000], 0, 0, S.back + p.svg + lie + lantern(hx, hy + 20, 0.95, t).svg + glow(hx, hy + 130, 330, E.lantern, 0.45) + S.front + S.light);
}

// 16: every child here knows that canoe
function s16(x) {
  const { s, t } = x, cr = at(x, "L16", "cross."), u = s / x.d, AX = 520, AY = 1330, k = 96, hx = AX - 92, hy = 1490, S = FL.field("BELOW", { t, snow: 0.12, lantern: { x: hx, y: hy + 60, r: 260, a: 1 } }), up = kf(s, [cr - 0.12, 0], [cr + 0.35, 1]);
  const c = CR.crew({ t, canoe: { fit: { seat: "mid", x: lerp(1080 * 0.34, 1080 * 0.66, u), y: 790 - 26 * Math.sin(u * 3), k: 23 }, yaw: 80, pitch: -4, D: 50, nose: 5, eyes: 0, lids: false }, men: { all: {} }, paddle: s * 0.6 });
  const a = PP.person("adele", { x: AX, y: AY, k, t, yaw: 164, headYaw: kf(s, [0, 168], [cr, 160], [cr + 0.5, 128]), pitch: -16, cross: false, expr: "sad", hands: { L: { at: [hx, hy], z: 0.1, pose: "grip" }, R: { at: [lerp(AX + 62, AX + 30, up), lerp(1600, AY + 70, up)], z: lerp(0.1, 0.4, up), pose: "flat", aim: [-0.8, -0.4, 0] } } });
  return cam(kf(s, [0, 1], [3.4, 1.07]), [560, 900], 0, 0, S.back + `<g style="filter:brightness(.2)">${c.svg}</g>` + glow(hx, hy + 60, 200, E.lantern, 0.8) + lantern(hx, hy + 8, 0.44, t).svg + a.svg + S.front + S.light);
}

// ================================================================ a year later
const lying = (p, a, k = 1) => { const L = p.at.shoulderTopL, R = p.at.shoulderTopR, c = p.at.crown, q = (x, y, w, h) => FR.C([[x - w, y + h * 0.5], [x - w * 0.6, y - h * 0.5], [x - w * 0.1, y - h * 0.75], [x + w * 0.45, y - h * 0.55], [x + w, y + h * 0.5], [x + w * 0.3, y + h * 0.35], [x - w * 0.4, y + h * 0.6]]), d = q(L[0] - 8 * k, L[1] + 6 * k, 50 * k, 24 * k) + q(R[0] + 8 * k, R[1] + 6 * k, 50 * k, 24 * k); return fill(d, mix(M.snowL, "#ffffff", 0.45), a); };
const wound = (h, k, t) => { let s = ""; for (const [i, dy] of [[0, -0.05], [1, 0.02], [2, 0.09]]) s += FR.O([[h[0] - k * 0.17, h[1] + k * (dy + 0.03)], [h[0], h[1] + k * (dy + 0.055 + 0.01 * i)], [h[0] + k * 0.17, h[1] + k * dy]]); void t; return line(s, INK, k * 0.05) + line(s, M.silver, k * 0.028) + `<g stroke-dasharray="3 5">${line(s, M.silverL, k * 0.018)}</g>`; };
// 28: she has waited
function s28(x) {
  const { s, t } = x, pd = at(x, "L24", "paddles."), S = FL.field("YEAR", { t, snow: 0.25 }), e = kf(s, [pd, 0], [pd + 0.2, 1]), hd = kf(s, [pd + 0.16, 0], [pd + 0.75, 1]), X = 540, Y = 760, k = 292, h = [X + 118, Y + 395 - 26 * hd];
  const p = PP.person("adele", { x: X, y: Y, k, t, year: true, cross: false, yaw: 8, headYaw: lerp(10, 4, hd), pitch: lerp(10, -20, hd), look: [lerp(0.35, 0.1, e), lerp(0.95, -1, e)], expr: "stern", legs: false, frost: 0.6, light: { from: [h[0] + 60, h[1] - 200], col: E.moonRim, a: 0.3 }, hands: { R: { at: h, z: 0.95, pose: "fist", aim: [-0.1, -1, 0] }, L: { at: [X - 200, Y + 880], z: 0.2, pose: "fist" } } });
  const cr = PP.crossPendant({ x: h[0] + k * 0.12, y: h[1] + k * 0.1, k: 760, t, len: 120, swing: 4 * Math.sin(s * 1.9), glow: 0.45 + 0.4 * e }).svg;
  return cam(kf(s, [0, 1.0], [3.6, 1.13]), [570, 900], 0, 0, S.back + p.svg + lying(p, 1, 1.25) + glow(h[0] + 36, h[1] + 230, 260, E.moonRim, 0.35 + 0.25 * e) + cr + wound(h, k, t) + breath(p.at.mouth[0], p.at.mouth[1], (s - pd - 0.45) / 0.7, 110) + S.front + S.light);
}
// 30 A: "Give him back."  B: into the eye
function s30(x) {
  const t = x.t;
  if (x.framing === "A") {
    const { s } = x, S = FL.field("YEAR", { t, snow: 0.15 }), w0 = 0.6, wind = kf(s, [w0 - 0.12, 0], [w0 + 0.04, 1]), th = clamp((s - w0 - 0.06) / 0.2), th2 = 1 - (1 - th) * (1 - th), X = 540 - 26 * wind + 40 * th2, Y = 770 + 30 * wind - 60 * th2, k = lerp(300, 335, th2), fly = clamp((s - 0.84) / 0.16);
    const h = [lerp(lerp(X + 118, X + 300, wind), X + 120, th2), lerp(lerp(Y + 380, Y + 560, wind), Y - 250, th2) ];
    const p = PP.person("adele", { x: X, y: Y, k, t, year: true, cross: false, yaw: 4 + 16 * wind - 26 * th2, headYaw: 2, pitch: -22, look: [0, -0.8], talk: x.talk("L25", t), expr: expr(s, [0, "stern"], [w0, "effort", 0.12]), legs: false, lean: -5 * wind + 9 * th2, hands: { R: { at: h, z: lerp(0.8, 1.5, th2), pose: fly > 0 ? "flat" : "fist", aim: th2 > 0.3 ? [-0.1, -1, 0.3] : [0, -0.6, 0.4] }, L: { at: [X - 230 - 30 * th2, Y + 640], z: 0.3, pose: "fist" } } });
    const q = fly * fly, cr = PP.crossPendant({ x: lerp(h[0] + 14, 540, q), y: lerp(h[1] + 20, 420, q), k: lerp(760, 3400, q), t, len: lerp(110, 260, q), swing: -14 * wind + 60 * th2 - 50 * fly, glow: 0.8 }).svg;
    return cam(kf(s, [0, 1.02], [1, 1.1]), [540, 820], 0, 0, S.back + p.svg + lying(p, 1 - 0.9 * wind, 1.25) + snowPuff(X, Y + 280, (s - w0) / 0.4, 260, 16) + (fly > 0 ? "" : wound(h, k, t)) + cr + S.front + S.light);
  }
  const u = t - x.f0, HIT = 0.75, f = clamp(u / HIT), hit = u >= HIT, v = u - HIT, EX = 540, EY = 830, j = hit ? Math.exp(-v * 3.2) : 0, open = hit ? kf(v, [0, 1], [0.08, 1.12], [0.3, 0.32], [0.55, 0.5], [0.85, 0.14]) : kf(u, [0, 0.72], [0.35, 1], [0.7, 1.1]);
  const more = [[180, 420, 74], [900, 500, 88], [150, 1260, 92], [860, 1330, 110], [420, 1560, 80], [560, 330, 56], [980, 960, 60]].map(([X, Y, r], i) => ({ x: X, y: Y, r, seed: i + 5, open: hit ? Math.max(0.05, 1.1 - 1.3 * sm((v - 0.05 * i) / 0.4) + 0.25 * Math.sin(v * 22 + i)) : 0.9, look: hit ? [Math.sin(i * 3), Math.cos(i * 2)] : [(540 - X) / 500, clamp(1 - f * 1.2, -0.4, 1)] }));
  const wall = CH.barkWall({ t, k: 300, dark: 0.12, eye: { x: EX, y: EY, r: 330, open, look: [0, hit ? 0 : lerp(1, 0.1, f)], seed: 3 }, more, ...(hit ? { burn: { x: EX, y: EY + 10, r: 60 + 170 * sm(v / 0.7), u: Math.min(1, 0.4 + v) } } : {}) });
  let ck = ""; if (hit) for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + 0.4 * hash(i), L = 1150 * sm((v - 0.03 * (i % 4)) / 0.75) * (0.6 + 0.5 * hash(i * 3)), pts = []; for (let q = 0; q <= 7; q++) { const d = 250 + L * q / 7, z = (hash(i * 11 + q) - 0.5) * 110 * (q ? 1 : 0.2); pts.push([EX + Math.cos(a) * d - Math.sin(a) * z, EY + Math.sin(a) * d * 0.95 + Math.cos(a) * z]); } if (L > 30) { const T = (w) => FR.P([...pts.map(([X, Y], q) => [X - Math.sin(a) * w * (1 - q / 7), Y + Math.cos(a) * w * (1 - q / 7)]), ...pts.slice().reverse().map(([X, Y], q) => [X + Math.sin(a) * w * (q / 7), Y - Math.cos(a) * w * (q / 7)])]); ck += fill(T(26), M.fleshD) + fill(T(17), E.throat) + fill(T(6), E.smoulderL, clamp(1.2 - v)); } }
  const ep = 1 - (1 - f) * (1 - f), cx = lerp(610, EX, ep) , cy = lerp(2150, EY - 60, ep), sc = lerp(3400, 1150, ep), a = f * 520, cr = PP.crossPendant({ x: 0, y: -sc * 0.1, k: sc, t, len: sc * 0.12, swing: 0, glow: 1 }).svg;
  const cross = v > 0.35 ? "" : `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${(hit ? 520 : a).toFixed(1)})"${hit ? ` opacity="${(1 - v / 0.35).toFixed(2)}"` : ""}>${cr}</g>`;
  const flash = hit ? glow(EX, EY, 1300, E.glint, 1.1 * Math.exp(-v * 4.5)) + glow(EX, EY, 700, E.smoulderL, 0.7 * Math.exp(-v * 1.2)) : glow(cx, cy, 420, E.glint, 0.3);
  return cam(kf(u, [0, 1.02], [HIT, 1.08]) + 0.04 * j, [EX, EY], 14 * j * Math.sin(v * 71), 14 * j * Math.cos(v * 57), wall + ck + flash + cross);
}

// ================================================================ the grey morning
// one scene for 32, 33, 34: her at the table, the scrap on her shoulder (screen right)
function morning(o) {
  const { t } = o, S = FK.kitchen("TABLE", { t, cup: false, knock: o.knock ?? 0 }), sit = o.cup ?? 1;
  const p = PP.person("adele", { k: 330, t, year: true, cross: false, thin: 0.7, legs: false, table: S.at.table, ...o.p }), R = p.at.shoulderTopR, pk = p.at, sc = CH.scrap({ x: R[0] + (o.sx ?? 26), y: R[1] + (o.sy ?? 34), k: o.sk ?? 190, ang: o.sang ?? 58, open: o.open ?? 0, look: o.look ?? [0, -1], t: o.st ?? 0, squeal: 0, curl: false }).svg;
  const back = (q) => (q ? `<g transform="translate(116 0)">${q}</g>` : ""), cup = FR.cup({ x: 490 + (o.cx ?? 0), y: 1458 - 10 * (o.knock ?? 0), r: 64, steam: 0.25 * sit, t }).svg; void pk;
  return cam(o.z ?? 1, o.zp ?? [540, 900], o.dx ?? 0, o.dy ?? 0, back(S.back) + p.front + sc + back(S.table + S.things) + cup + p.hands + back(S.front + S.light));
}
function s32(x) {
  const { s, t } = x, bk = at(x, "L26", "bark.") + 0.2, c = kf(s, [0, 0], [bk + 0.15, 1]);
  return morning({ t, z: lerp(1, 1.12, c) + 0.03 * kf(s, [bk, 0], [3.3, 1]), zp: [760, 1080], p: { x: 490, y: 770 + 3 * Math.sin(t * 1.4), yaw: -4, headYaw: -10, pitch: 15, look: [-0.1, 0.9], expr: "sad", blink: bump(s, 1.9, 0.22), hands: { L: { at: [400, 1505], z: 0.95, pose: "hold", aim: [0.8, 0.1, 0.3] }, R: { at: [580, 1505], z: 0.95, pose: "hold", aim: [-0.8, 0.1, 0.3] } } } });
}
function s33(x) {
  const { s, t } = x, [k1, , k3] = x.knocks.map((k) => k - x.t0), th = at(x, "L27", 0), ju = spring(s, k3 + 0.1, 0.4, 1.1), e = kf(s, [k1 + 0.04, 0], [k1 + 0.16, 1]), h = kf(s, [k1 + 0.12, 0], [k1 + 0.45, 1]), dr = kf(s, [k3 + 0.05, 0], [k3 + 0.45, 1]), let_ = kf(s, [k3 + 0.02, 0], [k3 + 0.3, 1]);
  const X = 490 - 24 * ju, Y = 770 + 3 * Math.sin(t * 1.4) * (1 - clamp(ju)) - 128 * ju - 6 * bump(s, k1 + 0.1, 0.3), sob = ju > 0.9 ? 5 * Math.sin(s * 17) : 0;
  return morning({ t, knock: x.knock, z: kf(s, [k3, 1.15], [k3 + 0.45, 1.05]), zp: [760, 1080], p: { x: X, y: Y + sob, yaw: lerp(-4, -14, dr), headYaw: lerp(-10, -36, dr), pitch: lerp(15 * (1 - h), -3, dr), look: [lerp(-0.1 * (1 - e) - 0.4 * e, -0.95, dr), lerp(0.9, 0, e)], talk: x.talk("L27", t), tear: kf(s, [k3 + 0.2, 0], [th, 1]), shake: 0.5 * ju * (ju > 0.95 ? 1 : 0), expr: expr(s, [0, "sad"], [k1 + 0.1, "gasp", 0.25], [k3 + 0.08, "cryLaugh", 0.25]), hands: { L: { at: [lerp(400, 280, let_), lerp(1505, 1530, let_) - 80 * Math.sin(Math.PI * let_)], z: 0.95, pose: let_ < 0.2 ? "hold" : "relax", aim: [lerp(0.8, 0.5, let_), lerp(0.1, 0.6, let_), 0.3] }, R: { at: [lerp(580, 690, let_), lerp(1505, 1530, let_) - 80 * Math.sin(Math.PI * let_)], z: 0.95, pose: let_ < 0.2 ? "hold" : "relax", aim: [lerp(-0.8, -0.5, let_), lerp(0.1, 0.6, let_), 0.3] } } } });
}
function s34(x) {
  const t = x.t, H = { L: { at: [280, 1530], z: 0.95, pose: "relax", aim: [0.5, 0.6, 0.3] }, R: { at: [690, 1530], z: 0.95, pose: "relax", aim: [-0.5, 0.6, 0.3] } };
  if (x.framing === "A") {
    const u = t - x.f0, tr = kf(u, [0.18, 0], [0.3, 1], [0.42, 0.4], [0.5, 1]), op = kf(u, [0.2, 0], [0.3, 0.1], [0.4, 0.05], [0.62, 1.12], [0.72, 1]), lk = kf(u, [0.7, 0], [0.86, 1]), z = 2.25 + 0.08 * u;
    return morning({ t, z, zp: [0, 0], dx: 400 - 490 * 2.25, dy: 150 - 642 * 2.25 - 20 * u, sang: 58 - 26 * kf(u, [0.15, 0], [0.6, 1]) + 2.5 * tr * Math.sin(u * 60) * (u < 0.55 ? 1 : 0), sk: 190 + 26 * kf(u, [0.15, 0], [0.6, 1]), open: op, look: [-0.75 * lk + 0.1, -0.85 * lk], st: 0, p: { x: 466, y: 642, yaw: -14, headYaw: -36, look: [-0.95, 0], tear: 1, expr: "cryLaugh", idle: 0.3, hands: H } });
  }
  const u = t - x.f0, m = kf(u, [0.02, 0], [0.17, 1]), kn = x.knocks.map((k) => k - x.f0), ey = kf(u, [kn[0] + 0.02, 0], [kn[0] + 0.14, 1]), z = 1, hold = clamp(1 - u / 0.4);
  return morning({ t: x.f0 + 0.3 * (1 - hold), knock: x.knock * 0.6, z, sang: 32, sk: 226, open: 1, look: [lerp(-0.7, -0.15, kf(u, [0.6, 0], [0.75, 1])), lerp(-0.8, 0, kf(u, [0.6, 0], [0.75, 1]))], cx: 40, p: { x: 470, y: 650, k: 300, yaw: 2, headYaw: lerp(-20, 4, m), look: [lerp(0.1, -1, ey), 0], tear: 0.5 + 0.5 * kf(u, [kn[0] + 0.1, 0], [3.4, 1]), expr: "terror", idle: 0, mouthHand: "L", mouthU: m, hands: { R: { at: [690, 1520], z: 0.95, pose: "relax", aim: [-0.5, 0.6, 0.3] } } } });
}

const SHOTS = { 4: s4, 5: s5, 6: s6, 7: s7, 8: s8, 10: s10, 11: s11, 12: s12, 13: s13, 14: s14, 15: s15, 16: s16, 28: s28, 30: s30, 32: s32, 33: s33, 34: s34 };
export const HAS = Object.keys(SHOTS).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOTS[shot]({ ...x, t }); }

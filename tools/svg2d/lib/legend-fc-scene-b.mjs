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
const snowPuff = (x, y, u, k = 100, n = 14, sd = 1) => { if (u <= 0 || u >= 1) return ""; let a = "", b = ""; for (let i = 0; i < n; i++) { const w = -Math.PI * (0.08 + 0.84 * hash(sd + i * 3)), v = k * (0.5 + 1.1 * hash(sd + i * 5)), px = x + Math.cos(w) * v * Math.sqrt(u), py = y + Math.sin(w) * v * 0.8 * Math.sqrt(u) + k * 0.9 * u * u, r = k * (0.05 + 0.15 * hash(sd + i * 7)) * (1 - 0.45 * u); (i % 3 ? (a += oval(px, py, r, r * 0.8)) : (b += oval(px, py, r * 1.5, r))); } const o = 1 - u * u; return fill(b, M.snow, 0.8 * o) + fill(a, M.snowL, 0.95 * o); };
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
  return cam(kf(s, [0, 1.3], [1.1, 1.22], [3, 1.12]), [540, 1120], 0, kf(s, [0.9, 0], [2.2, 90]), S.back + p.front + (drop > 0.5 ? p.hands : "") + S.front + (drop > 0.5 ? "" : p.hands) + snowPuff(540, 1180, (s - 0.18) / 0.8, 330, 22) + balls + breath(m[0], m[1], (s - 1.35) / 0.8, 110) + breath(m[0], m[1] + 10, (s - far - 0.35) / 0.9, 120, -1) + S.light);
}

// 5: the sleeping canoe on untouched snow
const SLEEP = { yaw: 66, pitch: 9, D: 34, nose: 0, eyes: 0, breath: 1.4 };
function s5(x) {
  const { s, t } = x, no1 = at(x, "L05", 5), no2 = at(x, "L05", 7), lx = kf(s, [0, 60], [1.5, 335], [4, 372]), ly = 1000 + 10 * Math.sin(s * 1.7), S = FL.camp("GLADE", { t, branch: false, snow: 0.2, lantern: { x: lx + 40, y: ly + 110, r: 640, a: 1, pool: 1240 } });
  const c = CH.canoe({ t, ...SLEEP, fit: { seat: "mid", x: 560, y: 1010, k: 41 } }), li = { from: [lx, ly], col: E.lantern, a: 0.9 }, B = (w, X, Y, k, o = {}) => PP.person(w, { x: X, y: Y, k, t, yaw: 180, headYaw: 180, legs: false, light: li, ...o });
  const hl = kf(s, [no1 - 0.05, 0], [no1 + 0.4, 1], [no2 + 0.1, 1], [no2 + 0.6, 0.35]), hr = kf(s, [no2 - 0.05, 0], [no2 + 0.4, 1]), hand = [lx, ly + 6];
  const P = [B("pierre", 120, 1330, 235, { yaw: 160, headYaw: 160 - 14 * hr, hands: { R: { at: hand, z: 0.2, pose: "grip" } } }), B("tom", 610, 1470, 215, { yaw: -178, headYaw: -178 + 58 * hl }), B("leon", 890, 1415, 262, { headYaw: 180 }), B("louis", 370, 1500, 240, { headYaw: 180 - 58 * hr })];
  const L = lantern(lx, ly, 0.92, t), bow = c.at.bow, ex = (s - 2.35) / 1.1;
  const shade = fill(oval(560, 1262, 560, 46), M.snowD, 0.55) + fill(oval(560, 1262, 440, 26), INK, 0.35);
  return cam(kf(s, [0, 1], [4, 1.05]), [560, 1080], 0, 0, S.back + shade + c.back + c.front + snowPuff(bow[0] - 20, 1240, ex, 150, 16) + breath(bow[0] - 30, 1190, ex, 170) + glow(lx, ly + 110, 520, E.lantern, 0.55) + L.svg + P.map((p) => p.svg).join("") + S.front + S.light);
}

// 6: the lantern goes along the bark
function s6(x) {
  const { s, t } = x, any = at(x, "L06", "anywhere"), lx = kf(s, [0, 330], [0.5, 420], [2.4, 800], [4.2, 770]), ly = kf(s, [0, 900], [2.4, 850], [4.2, 880]) + 8 * Math.sin(s * 2), fl = [lx, ly + 170];
  const EY = [[470, 1020, 62], [640, 1210, 74], [820, 1120, 66], [560, 760, 52], [900, 820, 58], [720, 960, 90], [930, 1330, 64], [610, 1450, 60]];
  const tw = (X, Y, i) => { const d = Math.hypot(X - fl[0], Y - fl[1]), q = clamp(1 - d / 300); return 0.02 + 0.2 * sm(q) * (0.7 + 0.3 * Math.sin(s * 17 + i * 2)); };
  const wall = CH.barkWall({ t, k: 260, dark: 0.45, more: EY.map(([X, Y, r], i) => ({ x: X, y: Y, r, open: tw(X, Y, i), look: [0, 0], seed: i + 2 })) });
  const tch = kf(s, [any - 0.55, 0], [any - 0.02, 1], [any + 0.28, 1], [any + 0.42, -0.1], [any + 0.8, 0.12]), hl = [lerp(330, 520, tch), lerp(1420, 1290, tch)];
  const p = PP.person("pierre", { x: 235 - 10 * bump(s, any + 0.28, 0.6), y: 800, k: 330, t, yaw: 48, headYaw: kf(s, [0, 62], [1.6, 52], [any, 66], [any + 0.35, 48]), pitch: 4 * Math.sin(s * 1.3), look: kf(s, [0, [0.9, 0.3]], [1.5, [0.9, 0.2]], [1.9, [0.4, 0]], [any - 0.3, [0.8, 0.8]], [any + 0.5, [0.9, 0.5]]), expr: expr(s, [0, "stern"], [any + 0.25, "afraid", 0.2]), talk: x.talk("L06", t), legs: false, light: { from: fl, col: E.lantern, a: 1 }, hands: { R: { at: [lx, ly], z: 0.75, pose: "grip" }, L: { at: hl, z: 1, pose: "flat", aim: [0.9, -0.5, 0.2], palm: "away" } } });
  const warm = glow(hl[0] + 40, hl[1] - 30, 190, E.smoulderL, 0.5 * bump(s, any - 0.1, 0.8));
  return cam(kf(s, [0, 1], [4.2, 1.05]), [600, 1000], 0, 0, wall + glow(fl[0], fl[1], 680, E.lantern, 1) + glow(fl[0], fl[1], 330, E.lamp, 0.7) + warm + p.front + lantern(lx, ly, 1.45, t, { swing: 5 * Math.sin(s * 2.2) }).svg + p.hands + glow(fl[0], fl[1], 420, E.lantern, 0.35));
}

// 7 A: his own cross goes on the branch.  B: three heads turn to Leon
const LAMP7 = { x: 850, y: 1010, r: 620, a: 0.9 };
function s7(x) {
  const { s, t } = x;
  if (x.framing === "A") {
    const hang = at(x, "L07", "cross") + 0.1, S = FL.camp("GLADE", { t, snow: 0.2, lantern: LAMP7, bend: 14 * spring(s, hang, 0.4, 3) }), br = S.at.branch, X = 600, Y = 800, k = 290;
    const ov = kf(s, [0.1, 0], [0.62, 1]), go = kf(s, [0.62, 0], [hang - 0.03, 1]), bk = kf(s, [hang + 0.1, 0], [hang + 0.55, 1]), grip = [lerp(lerp(X - 60, X - 150, ov), br[0] + 34, go), lerp(lerp(1080, 620, ov), br[1] - 8, go)], hL = [lerp(grip[0], 330, bk), lerp(grip[1], 1120, bk) - 40 * Math.sin(Math.PI * go)];
    const up = kf(s, [hang + 0.45, 0], [hang + 0.8, 1]), wag = up * 10 * Math.sin(s * 9), done = s >= hang, sw = done ? 16 * Math.exp(-(s - hang) * 1.4) * Math.cos((s - hang) * 6.2) : -8 * go;
    const p = PP.person("pierre", { x: X, y: Y, k, t, yaw: kf(s, [0.5, -10], [hang, -32], [hang + 0.7, 4]), headYaw: kf(s, [0.4, -6], [hang - 0.1, -46], [hang + 0.3, -40], [hang + 0.7, 10]), pitch: kf(s, [0, 12], [0.5, -6], [hang + 0.4, -4], [hang + 0.8, 2]), look: kf(s, [hang + 0.2, [-0.7, -0.3]], [hang + 0.5, [0.2, 0.1]]), talk: x.talk("L07", t), expr: "stern", legs: false, light: { from: [850, 1100], col: E.lantern, a: 0.8 }, hands: { L: { at: hL, z: 0.8, pose: bk < 0.5 ? "hold" : "relax" }, R: { at: [lerp(X + 150, X + 235, up) + wag, lerp(1210, 960, up)], z: 0.95, pose: up > 0.3 ? "fist" : "relax", aim: up > 0.3 ? [0.05, -1, 0.1] : [-0.5, 0.6, 0.3] } } });
    const cr = PP.crossPendant({ x: done ? br[0] + 8 : hL[0], y: done ? br[1] - 4 : hL[1] + 8, k: 640, t, len: 210, swing: sw, glow: 0.8 * bump(s, hang, 0.9) }).svg;
    const c = CH.canoe({ t, ...SLEEP, fit: { seat: "mid", x: 760, y: 1050, k: 30 } });
    return cam(kf(s, [0, 1.04], [2.7, 1.09]), [430, 760], 0, 0, S.back + c.back + c.front + (done ? cr : "") + glow(850, 1100, 420, E.lantern, 0.4) + p.front + (done ? "" : cr) + p.hands + S.front + S.light);
  }
  const u = t - x.f0, S = FL.camp("GLADE", { t, branch: false, snow: 0.2, lantern: { ...LAMP7, x: 560, y: 1200 } }), turn = (i) => kf(u, [0.22 + 0.12 * i, 0], [0.52 + 0.12 * i, 1]), eye = (i) => kf(u, [0.14 + 0.12 * i, 0], [0.26 + 0.12 * i, 1]), li = { from: [560, 1250], col: E.lantern, a: 0.7 };
  const me = spring(u, 0.85, 0.35, 1.2), N = (w, X, Y, k, i, dir, o) => PP.person(w, { x: X, y: Y, k, t, yaw: lerp(o.y0, dir * 26, turn(i)), headYaw: lerp(o.y0, dir * 62, turn(i)), look: [dir * eye(i), 0], legs: false, light: li, expr: expr(u, [0, "stern"], [0.4 + 0.12 * i, "suspicious"]), ...o.p });
  const P = [N("pierre", 905, 790, 205, 0, -1, { y0: -8, p: { talk: x.talk("L07", t) } }), N("tom", 372, 805, 205, 1, 1, { y0: 0, p: {} }), N("louis", 165, 740, 225, 2, 1, { y0: 6, p: {} })];
  const leon = PP.person("leon", { x: 640, y: 720 - 14 * me, k: 262, t, gag: 0, yaw: 0, headYaw: kf(u, [0.7, 0], [0.86, -28], [1.02, -28], [1.18, 24], [1.36, 0]), look: kf(u, [0.5, [0, 0]], [0.66, [-1, 0]], [0.95, [-1, 0]], [1.05, [1, 0]], [1.3, [0, 0]]), expr: expr(u, [0, "calm"], [0.72, "gasp", 0.18]), legs: false, light: li, hands: { L: { at: [lerp(470, 440, me), lerp(1330, 1030, me)], z: 0.9, pose: "flat", aim: [-0.2, -1, 0.1], palm: "us" }, R: { at: [lerp(810, 850, me), lerp(1330, 1030, me)], z: 0.9, pose: "flat", aim: [0.2, -1, 0.1], palm: "us" } } });
  return cam(kf(u, [0, 1], [1.6, 1.06]), [640, 800], 0, 0, S.back + P[0].svg + P[2].svg + P[1].svg + leon.svg + S.front + S.light);
}

// 8: the boot, the breath, the scarf
function s8(x) {
  const { s, t } = x, wd = at(x, "L08", "church"), S = FL.camp("GLADE", { t, branch: false, snow: 0.2, lantern: { x: 760, y: 1220, r: 640, a: 0.95 } });
  const pull = bump(s, 0.18, 0.42) + 1.15 * bump(s, 0.62, 0.42), inh = kf(s, [1.0, 0], [1.75, 1], [wd - 0.12, 1], [wd + 0.1, 0]), g = kf(s, [wd - 0.03, 0], [wd + 0.2, 1]), jerk = bump(s, wd + 0.2, 0.18) + bump(s, wd + 0.5, 0.18), k = 208, X = 600 + 22 * pull - 14 * jerk, Y = 760 - 26 * pull - 20 * inh, muf = g > 0.9 ? Math.max(0, Math.sin(s * 26)) * clamp((3.65 - s) / 0.2) : 0;
  const roar = kf(s, [wd - 0.2, 0], [wd - 0.05, 1], [wd + 0.12, 0.3]);
  const p = PP.person("leon", { x: X, y: Y, k, t, yaw: -6, headYaw: -6 + 5 * Math.sin(s * 24) * (muf ? 1 : 0), roll: -5 * pull + 4 * jerk, lean: -7 * pull, bow: 14 * pull - 8 * inh, pitch: 10 * pull - 22 * inh + 6 * jerk, gag: g, talk: Math.max(roar * 0.9, 0.25 * inh, muf * 0.7), look: g > 0.5 ? [-0.7, 0.2] : [0.2 * pull, 0.8 * pull - 0.6 * inh], expr: expr(s, [0, "effort"], [1.05, "shout", 0.5], [wd + 0.02, "terror", 0.1]), shake: muf * 0.6, light: { from: [760, 1300], col: E.lantern, a: 0.8 }, hands: { L: { at: [X - 200 - 30 * pull, Y + lerp(420, 340, inh) - 60 * g], z: 0.7, pose: "fist" }, R: { at: [X + 200 + 20 * pull, Y + lerp(420, 340, inh) - 90 * g], z: 0.7, pose: "fist" } } });
  const inX = kf(s, [wd - 0.42, -330], [wd - 0.02, 235], [wd + 0.8, 250]), m = p.at.mouth, kn = p.at.knot, tie = kf(s, [wd + 0.12, 0], [wd + 0.36, 1]), LY = 770;
  const lo = s < wd - 0.44 ? null : PP.person("louis", { x: inX, y: LY, k: 196, t, yaw: 62, headYaw: 74, look: [1, 0], expr: expr(s, [0, "effort"], [wd + 0.75, "relief", 0.3]), legs: false, light: { from: [760, 1300], col: E.lantern, a: 0.6 }, hands: { L: { at: [m[0] - 78 - 26 * jerk, m[1] + 40 + 18 * jerk], z: 1.05, pose: "hold", over: true }, R: { at: [lerp(m[0] - 20, kn[0] - 64, tie) + 26 * jerk, lerp(m[1] + 6, kn[1] + 8, tie) - 14 * jerk], z: 1.2, pose: "hold" } } });
  const fy = Math.max(p.at.footL[1], p.at.footR[1]), fb = p.at.footL, hole = 1985;
  const mound = FR.form(FR.C([[fb[0] - 175, 1900], [fb[0] - 130, 1742], [fb[0] - 40, 1700], [fb[0] + 60, 1722], [fb[0] + 175, 1790], [fb[0] + 300, 1900]]), M.snow, 6, fill(FR.C([[fb[0] - 150, 1770], [fb[0] - 60, 1690], [fb[0] + 40, 1708], [fb[0] - 30, 1760]]), M.snowL) + fill(FR.C([[fb[0] - 60, 1920], [fb[0] + 40, 1790], [fb[0] + 240, 1800], [fb[0] + 320, 1920]]), M.snowS, 0.7)); void fy; void hole;
  const br = s < 1.0 ? breath(m[0], m[1], (s - 0.35) / 0.6, 110) : "";
  return cam(kf(s, [0, 1.02], [2, 1.12], [3.8, 1.16]), [560, 800], 0, 0, S.back + p.svg + (lo ? lo.front : "") + mound + snowPuff(fb[0] + 20, 1720, (s - 0.2) / 0.6, 150) + snowPuff(fb[0] + 20, 1720, (s - 0.66) / 0.6, 170, 14, 5) + (lo ? lo.hands : "") + br + S.front + S.light);
}

const SHOTS = { 4: s4, 5: s5, 6: s6, 7: s7, 8: s8 };
export const HAS = Object.keys(SHOTS).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOTS[shot]({ ...x, t }); }

// The bowl of rings: SHOTS 22-32 (she takes the bowl, the friar, the foot, the hands, the city, the windows, the bedroom, the knock, the door, the ring): the full pictures and their movement. Composer SC (Opus 5.6), 27 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = the shots that stand. The board adds mood, vignette, grain, captions.
//   x = the board's kit: s (seconds in the shot), d, framing, f0, f1 (board time), word(id, n), voEnd(id), talk(id, t), mark(name, i), marks(name). No board time and no shot length is typed below.
//   One function per framing: SH["25B"](t, x, q)   q = seconds since the framing began.
// ===================================================================
import * as BR from "./legend-br-look.mjs";
import * as BP from "./legend-br-plan.mjs";
import * as PP from "./legend-br-people.mjs";
import * as BB from "./legend-br-beast.mjs";
import * as HO from "./legend-br-house.mjs";
import * as PR from "./legend-br-props.mjs";
import * as HM from "./legend-br-home.mjs";
import * as OU from "./legend-br-out.mjs";
import { skinOf } from "./folklore/cast/br-heads.mjs";
const { M, E, INK, hash, mix } = BR, V = BP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a));                          // soft in and out
const snap = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;        // full speed at once, comes to rest
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };      // [[second, value], ..]
const ex = (s, K, d = 0.3) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; return i === 0 ? K[0][1] : { from: K[i - 1][1], to: K[i][1], u: sm((s - K[i][0]) / (K[i][2] ?? d)) }; };       // [[from second, face, (blend)], ..]
const shake = (s, a, len = 0.25) => { const h = s < 0 ? 0 : (1 - clamp(s / len)) ** 2; return [h * a * Math.sin(s * 95 + 1), h * a * 0.8 * Math.cos(s * 81)]; };
const G = (s, tr) => `<g transform="${tr}">${s}</g>`, cam = (z, at, s, d = [0, 0]) => G(s, BP.push(z, at, d[0], d[1])), f1 = (v) => (+v).toFixed(1);
const fade = (s, a) => (a <= 0.004 ? "" : a >= 0.996 ? s : `<g opacity="${a.toFixed(3)}">${s}</g>`);
const W = (v, w, o) => ({ ...V[v].who[w], ...o }), P = (who, o) => PP.person(who, o), smile = (e, d) => ({ name: e, ...d });
// eyes cast down: the lid comes with them
const DOWN = { name: "tired", open: 0.4, low: -0.12, ms: 0.04, tear: 0.3 };
const box = `x="-140" y="-140" width="1360" height="2200"`;

const SH = {};
// ---------------------------------------------------------------- 22 rain again, she looks back, takes the bowl
const outside = (t, o) => HO.house("OUTSIDE", { t, ...o });
const lean22 = (t, o = {}) => P("matteo", W("OUTSIDE", "matteo", { x: 850, y: 800, pose: "leanWall", age: 1, ring: true, expr: "asleep", t, ...o }));
const steam = (at, t, k = 1) => { let s = ""; for (let i = 0; i < 2; i++) { const u = (t * 0.42 + i * 0.5) % 1, x = at[0] - (30 + 90 * u) * k, y = at[1] + 6 - 46 * u * k, r = (10 + 34 * u) * k; s += PR.fill(PR.oval(x, y, r * 1.3, r) + PR.oval(x - r * 0.8, y + r * 0.25, r * 0.8, r * 0.6), M.skyL, 0.3 * Math.sin(Math.PI * u)); } return s; };
SH["22A"] = (t, x, q) => {
  const [bx, by, bw0] = V.OUTSIDE.bowl, B = PR.bowl({ x: bx, y: by, w: bw0, t }), b = x.mark("back22") - x.f0, H = outside(t, { bowl: false }), u = seg(q, b, b + 0.5), eye = seg(q, b - 0.15, b + 0.1), br = Math.sin(t * 4.4) * 5, m = lean22(t);
  const c = P("caterina", W("OUTSIDE", "caterina", { x: 430 + 12 * u, y: 690 + 34 * u + br, wet: 1, t, expr: ex(q, [[0, "tired"], [b - 0.05, DOWN, 0.4]]), yaw: 10, headYaw: lerp(46, 14, u), pitch: lerp(2, 25, u), roll: lerp(3, 9, u), bow: 9 * u, look: [lerp(0.6, 0.05, eye), lerp(0.1, 1.75, eye)], hands: { R: { at: [m.at.shoulderL[0] + 40, m.at.shoulderL[1] + 30 + br * 0.3], z: 0.7, pose: "rest", aim: [0.8, 0.5, 0.1], palm: "down", swing: 26 } } }));
  // a few near rings get a glint, one after the other, like small faces
  let gl = ""; const bw = B.at; [2, 5, 9, 14, 7].forEach((n, i) => { const g = bw?.ring?.(n); if (!g) return; const a = q - b - 0.25 - i * 0.2; if (a > 0 && a < 0.5) gl += PR.star(g.x - g.w * 0.2, g.y - g.w * 0.1, 46 * Math.sin(Math.PI * a / 0.5), E.glint, 0.95, 20 * a); });
  return cam(lerp(1.16, 1.21, sm(q / 2.7)), [540, 560], H.back + H.mid + m.front + steam(m.at.mouth, t) + m.hands + c.front + c.hands + H.front + PR.fill(PR.oval(bx + 20, by + 0.455 * bw0, 0.4 * bw0, 26), INK, 0.4) + B.svg + gl + H.light) + rain(t);
};
SH["22B"] = (t, x, q) => {
  const k0 = x.mark("kneel22") - x.f0, l0 = x.mark("lift22") - x.f0, o0 = x.mark("out22") - x.f0, u = q < l0 ? 0.4 * snap(q, k0 - 0.1, l0) : 0.4 + 0.6 * seg(q, l0, l0 + 0.55), dn = 1 - snap(q, -0.15, k0 + 0.18), H = outside(t, { bowl: false, mark: 1 }), m = lean22(t, { x: 935 }), li = seg(q, l0, l0 + 0.55);
  const c = P("caterina", W("OUTSIDE", "caterinaKneel", { y: V.OUTSIDE.who.caterinaKneel.y - 190 * dn, pose: "kneelTake", u, wet: 1, t, expr: ex(q, [[0, DOWN], [l0, "fierce", 0.3], [l0 + 0.6, { ...DOWN, ms: 0.2 }, 0.5]]), pitch: lerp(24, 20, li), look: [0.05, 1.7], roll: 8 - 5 * li })), [bx, by, bw] = V.OUTSIDE.bowl;
  const B = PR.bowl({ x: bx + c.at.bowl[0], y: by + c.at.bowl[1], w: bw, t, rattle: Math.max(0, 1 - Math.abs(q - l0 - 0.2) * 2.2), tilt: 2.4 * Math.sin((q - l0) * 13) * (1 - li) * (q > l0 ? 1 : 0) });
  const w = seg(q, o0, o0 + 1.1), wm = w <= 0 ? "" : BB.pale({ x: lerp(630, 650, w), y: lerp(560, 580, w), k: lerp(112, 132, w), yaw: -10, seed: 2, t, walk: 0.1 + 0.5 * w, smile: seg(q, o0 + 0.4, o0 + 0.8), dark: lerp(0.9, 0.12, w), rim: E.rim }).svg;
  return cam(lerp(1.08, 1.18, sm(q / 2.1)), [520, 1000], H.back + PR.clipTo(H.at.arch, wm) + H.mid + m.front + m.hands + c.front + B.svg + c.hands + H.front + H.light) + rain(t);
};
// thin rain between us and the wall: two sheets, the near one longer and faster
const rain = (t, a = 1) => { let f = "", n = ""; for (let i = 0; i < 64; i++) { const near = i % 3 === 0, v = near ? 2900 : 2100, l = near ? 88 : 52, H = 2300, y = ((hash(i * 3.7) * H + t * v * (0.92 + 0.16 * hash(i * 9.1))) % H) - 220, x = -120 + 1330 * hash(i * 5.3 + 1) - y * 0.1 + 100, d = `M${f1(x)} ${f1(y)}l${f1(-l * 0.1)} ${l}`; if (near) n += d; else f += d; } return `<path d="${f}" fill="none" stroke="${M.rain}" stroke-width="2" opacity="${f1(4 * a) / 10}"/><path d="${n}" fill="none" stroke="${mix(M.rain, E.wetL, 0.5)}" stroke-width="3" opacity="${f1(5 * a) / 10}"/>`; };
// ---------------------------------------------------------------- 23-25 the friar at the bare threshold
const EDGE = 1590, behindStep = (s) => PR.clipTo(`M-200-200H1300V${EDGE}Q540 ${EDGE + 14} -200 ${EDGE}z`, s);     // he kneels behind the raised slab
// the friar's ears from the front: skin over the hard black edge of the head file, a thin line stays
const friarEars = (o) => { const k = o.k, c = skinOf("friar"), e = [-1, 1].map((s) => { const d = `M${f1(s * 0.283 * k)} ${f1(-0.15 * k)}Q${f1(s * 0.405 * k)} ${f1(0.005 * k)} ${f1(s * 0.283 * k)} ${f1(0.165 * k)}`; return `<path d="${d}" fill="none" stroke="${c.f}" stroke-width="${f1(0.05 * k)}" stroke-linecap="round"/><path d="M${f1(s * 0.33 * k)} ${f1(-0.06 * k)}Q${f1(s * 0.352 * k)} ${f1(0.01 * k)} ${f1(s * 0.318 * k)} ${f1(0.1 * k)}" fill="none" stroke="${c.s}" stroke-width="${f1(0.014 * k)}" stroke-linecap="round"/>`; }).join(""); return `<g transform="translate(${f1(o.x)} ${f1(o.y)}) rotate(${f1(o.roll ?? 0)})">${e}</g>`; };
// the clean round place where the bowl stood, wet light along its rim
const mark = (x, y, w, a = 1) => fade(PR.fill(PR.oval(x, y, w * 0.56, w * 0.085), mix(M.slabD, INK, 0.3), 0.45) + PR.fill(PR.oval(x, y, w * 0.48, w * 0.066), mix(M.slabL, E.rim, 0.28)) + PR.fill(PR.oval(x + w * 0.02, y + w * 0.008, w * 0.44, w * 0.054), mix(M.slab, E.rim, 0.12)), a);
SH[23] = (t, x, q) => {
  const n = x.mark("no23") - x.t0, H = HO.house("NOFRIAR", { t }), u = lerp(0.35, 1, snap(q, 0, n + 0.1)), late = seg(q, n + 0.5, x.d), F = W("NOFRIAR", "friar", { y: 800 + 14 * late - 26 * (1 - u) }), f = P("friar", { ...F, pose: "kneelReach", u: u - 0.1 * late, expr: ex(q, [[0, "urgent"], [n - 0.05, "despair", 0.12]]), talk: x.talk("L17", t), pitch: -4 + 7 * late, look: [0, -0.1], shake: 0.6, t });
  // both hands come at us: far bigger than his own arms
  const s = lerp(0.9, 1.24, snap(q, 0, n + 0.12)) - 0.03 * late;
  return cam(lerp(1.0, 1.06, sm(q / x.d)), [540, 900], H.back + H.mid + mark(540, 1655, 500) + behindStep(f.front + friarEars(F)) + G(f.hands, `translate(${f1(540 * (1 - s))} ${f1(1610 * (1 - s))}) scale(${s.toFixed(4)})`) + H.front + H.light, shake(q - n, 8, 0.3)) + rain(t);
};
SH[24] = (t, x, q) => {
  const a = x.mark("foot24", 0) - x.t0, b = x.mark("foot24", 1) - x.t0, c = x.mark("step24") - x.t0, H = HO.house("FOOT", { t });
  const u = q < a ? 0 : q < b ? 0.2 * seg(q, a, b - 0.15) + 0.0 : q < c - 0.25 ? lerp(0.2, 0.5, (q - b) / (c - 0.25 - b)) : q < c ? lerp(0.5, 0.64, (q - c + 0.25) / 0.25) : lerp(0.64, 1, clamp((q - c) / 0.55));
  const come = seg(q, a - 0.25, a + 0.35), F = BB.paleFoot({ x: 610 + 60 * (1 - come), y: 1010 - 150 * (1 - come), w: 420, u, t, step: [-70, 330] }), curl = seg(q, c + 0.2, c + 0.4);
  // his hand has fallen on the stone on our side: only the arm of a big friar whose body is out of the frame
  const f = P("friar", { x: -330, y: 380, k: 760, yaw: 30, t, expr: "despair", hands: { R: { at: [175 - 8 * curl, 1450 + 6 * curl], z: 1.2, pose: "rest", to: "fist", u: 0.45 * curl, aim: [0.75, 0.6, 0.2], palm: "down", swing: 10 }, L: { free: true } } });
  const T = (p, a0, a1, b, sd) => BR.taper(p, a0, a1, b, sd), sleeve24 = PR.fill(T([[-60, 1010], [40, 1050], [96, 1160], [120, 1300]], 8, 34, 26, 2) + T([[-60, 1130], [10, 1180], [52, 1290]], 6, 26, 18, 3), mix(M.habitS, INK, 0.45), 0.85) + PR.fill(T([[-40, 985], [58, 1024], [116, 1130], [140, 1262]], 6, 12, 8, 4) + T([[-60, 1105], [22, 1152], [70, 1262]], 5, 10, 6, 5), M.habitL, 0.85) + PR.fill(T([[24, 893], [98, 922], [150, 1000], [172, 1096], [171, 1290]], 3, 9, 7, 6), mix(M.habitL, E.rim, 0.5));
  const thud = shake(q - c - 0.34, 5, 0.2);
  return cam(lerp(1.0, 1.06, sm(q / x.d)), [430, 1250], H.back + H.mid + fade(F.svg, seg(q, a - 0.25, a)) + f.hands + sleeve24 + H.front + H.light, thud) + rain(t, 0.8);
};
// two women behind him; the arm that takes his shoulder comes straight down from hers, no elbow sticks out. on [0..1, 0..1]
const women25 = (t, S, on, dk) => [[-1, 236, 572, 196, 2, 12], [1, 846, 580, 192, 6, -12]].map(([s, wx, wy, k, seed, yaw], i) => { const c = S([wx, wy]), z = S.z, h0 = [c[0] - s * 0.45 * k * z, c[1] + 2.0 * k * z], h1 = S([540 + s * 226, 1128]); return BB.pale({ x: c[0], y: c[1] + Math.sin(t * 1.1 + i) * 2, k: k * z, yaw, seed, t, smile: 1, dark: dk[i], hand: mixV(h0, h1, on[i]), which: s < 0 ? "R" : "L", armLen: 0.66, handW: 1.75, elbow: s < 0 ? 1 : -1, handAng: s < 0 ? lerp(84, 66, on[i]) : lerp(96, 114, on[i]), curl: lerp(0.12, 0.4, on[i]) }); });
SH["25A"] = (t, x, q) => {
  const h = x.marks("hands25").map((m) => m - x.f0), H = HO.house("NOFRIAR", { t }), S = Object.assign((p) => p, { z: 1 }), on = [0, 1].map((i) => sm(snap(q, h[i] - 0.4, h[i] + 0.04))), w = women25(t, S, on, [0, 1].map((i) => lerp(0.9, 0.25, seg(q, h[i] - 0.7, h[i])))), hit = seg(q, h[0], h[0] + 0.12);
  const F = W("NOFRIAR", "friar", { y: 828 + 10 * hit }), f = P("friar", { ...F, pose: "kneelStill", expr: ex(q, [[0, "despair"], [0.15, "resigned", 0.4], [h[0], "dread", 0.12], [h[0] + 0.35, "resigned", 0.5]]), look: [tk(q, [[0, 0], [h[0] + 0.05, 0], [h[0] + 0.2, -0.75], [h[0] + 0.6, -0.75], [h[0] + 0.9, 0]]), 0.1], talk: x.talk("L18", t), pitch: 5, t, hands: { L: { at: [330, 1560], z: 0.9, pose: "rest", aim: [0.35, 0.9, 0.3], palm: "down", swing: 30 }, R: { at: [750, 1560], z: 0.9, pose: "rest", aim: [-0.35, 0.9, 0.3], palm: "down", swing: 30 } } });
  return cam(lerp(1.0, 1.08, sm(q / (x.f1 - x.f0))), [540, 900], H.back + PR.clipTo(H.at.arch, behindStep(w[0].back + w[1].back)) + H.mid + mark(540, 1655, 500, 0.8) + behindStep(f.front + friarEars(F)) + behindStep(f.hands) + w.map((v, i) => (on[i] > 0.01 ? fade(v.front, clamp(on[i] * 8)) : "")).join("") + H.front + H.light) + rain(t);
};
SH["25B"] = (t, x, q) => {
  const F0 = V.HANDS.who.friar, m = [2, 3, 4].map((i) => x.mark("hands25", i) - x.f0), w0 = x.mark("white25", 0) - x.f0, w1 = x.mark("white25", 1) - x.f0, L = x.f1 - x.f0, H = HO.house("HANDS", { t }), z = F0.k / 420, S = Object.assign(([a, b]) => [F0.x + (a - 540) * z, F0.y + (b - 820) * z], { z });
  const wh = tk(q, [[w0, 0], [m[1], 0.3], [m[2] + 0.3, 0.6], [Math.min(w1, L) - 0.4, 1]]), sink = seg(q, m[0], L), F = { ...F0, y: F0.y + 16 * sink, roll: -4 * sink };
  const f = P("friar", { ...F, pose: "kneelStill", white: wh, expr: ex(q, [[0, "resigned"], [L - 0.95, "asleep", 0.5]]), look: [0, 0.15], talk: x.talk("L18", t), pitch: 6 + 6 * sink, t });
  // who walks past, behind him, out of the picture: nobody hurries
  let go = []; [[-1, 0.0, 3], [1, 0.55, 5], [-1, 1.1, 8], [1, 1.65, 1], [-1, 2.2, 9]].forEach(([s, a, seed]) => { const u = (q + 1.3 - a) / 2.6; if (u <= 0 || u >= 1) return; const e = u ** 1.5; go.push([e, BB.pale({ x: 540 + s * (30 + 640 * e), y: lerp(600, 560, e), k: lerp(110, 235, e), yaw: s * lerp(12, 62, e), seed, t, walk: u * 2.4 + a, dark: lerp(0.88, 0.3, seg(u, 0, 0.45)), smile: seg(u, 0.1, 0.4) }).svg]); }); go = go.sort((a, b) => a[0] - b[0]).map((v) => v[1]).join("");
  // two lie on his shoulders since A; then one on his arm, one on his head, one on the other arm: each has its own place
  const near = [[[214, 1486], [-330, 1720], -24, 1, 140, 1], [[676, 640], [1240, 480], 196, -1, 172, -1], [[872, 1548], [1400, 1790], 205, -1, 140, -1]].map(([p, fr, dir, flip, w, es], i) => { const a = snap(q, m[i] - 0.36, m[i] + 0.05); if (a <= 0) return ""; const o = mixV([fr[0] + (p[0] - fr[0]) * 0.1, fr[1] + (p[1] - fr[1]) * 0.1], p, a), h = BB.paleHand({ x: o[0], y: o[1] + 12 * sink, w, dir, from: [fr[0] + (o[0] - p[0]) * 0.6, fr[1]], curl: lerp(0.12, 0.42, sm((a - 0.7) / 0.3)), spread: 0.4, flip, elbowSide: es, t, owner: `hand25${i}` }); return h.svg + BB.yearLight({ path: h.at.vein, u: clamp((q - m[i] - 0.05) / 1.5), k: w * 0.7, t }); });
  const wo = women25(t, S, [1, 1], [0.25, 0.25]), st = wo.map((w, i) => { const u = clamp((q - w0 - 0.1 * i) / 1.6), a = w.at, sh = i ? a.shoulderL : a.shoulderR; return G(w.front + (u > 0 && u < 1 ? BB.yearLight({ path: [a.hand, a.wrist, mixV(a.wrist, a.elbow, 0.55), a.elbow, mixV(a.elbow, sh, 0.55), sh], u, k: 100, t }) : ""), `translate(0 ${f1(10 * sink)})`); }).join("");
  return cam(lerp(1.0, 1.07, sm(q / L)), [540, 880], H.back + PR.clipTo(H.at.arch, go + wo[0].back + wo[1].back) + H.mid + f.front + f.hands + friarEars(F) + st + near.join("") + H.front + H.light) + rain(t);
};
// ---------------------------------------------------------------- 26 bare feet down to the city
// Caterina leads the old man down the path, the bowl under her arm; behind them, from the door on, wet bare feet print themselves into the mud, nobody there. The nearest walker is already beside them.
SH["26A"] = (t, x, q) => {
  const L = x.f1 - x.f0, u = q / L, R = OU.out("ABOVE", { t, grow: 0.3 + 0.62 * u, prints: { n: 3, size: 1.5, sq: 0.7, lanes: [-0.62, -0.12, 0.3], ends: [0.99, 0.62, 0.4], lag: [0.0, 0.08, 0.03] } });
  const w = 0.04 * u, k = 112 * (1 + 0.9 * w), fl = 1452 + 1092 * w, st = q * 0.95, cx = 712 - 14 * u, mx = cx + 196, hand = [cx + 1.0 * k, fl - 2.75 * k];
  const m = P("matteo", { x: mx, y: 800, k: k * 0.97, floor: fl - 34, yaw: -16, pose: "walk", step: st + 0.32, stride: 0.55, bow: 15, lean: -4, pitch: 12, roll: -5, age: 1, ring: true, expr: "asleep", light: -1, t, hands: { L: { at: hand, z: 0.7, pose: "relax", aim: [-0.75, 0.6, 0.2], palm: "down" } } });
  const c = P("caterina", { x: cx, y: 760, k, floor: fl, yaw: -14, headYaw: -8, pose: "walk", drape: "under", step: st, stride: 0.8, bow: 4, pitch: 3, wet: 0.4, expr: "tired", light: -1, t, hands: { R: { at: hand, z: 0.62, pose: "fist", aim: [0.7, 0.7, 0], palm: [-0.4, 0.2, -1] }, L: { at: [cx - 0.72 * k, fl - 3.02 * k], z: 1.0, pose: "rest", aim: [0.35, 0.85, 0.3], palm: [0.9, -0.3, -0.2], pole: [-1, 0.4, -0.2] } } });
  const B = PR.bowl({ x: cx - 0.62 * k, y: fl - 3.72 * k + 3 * Math.sin(st * 12.6), w: 2.05 * k, tilt: -7, t, rattle: 0.2 });
  const sh = [[cx, fl, 1.5], [mx, fl - 34, 1.3]].map(([a, b, w2]) => PR.fill(PR.oval(a + 40, b + 4, w2 * k, 0.2 * k), INK, 0.45)).join("");
  return cam(lerp(1.0, 1.07, sm(u)), [560, 1250], R.back + sh + m.front + m.hands + c.front + B.svg + c.hands + R.front + R.light);
};
// a long loose line of twenty, two by two and alone, down the winding path to the gate
SH["26B"] = (t, x, q) => {
  const L = x.f1 - x.f0, R = OU.out("CITY", { t }), p = R.at.path, u = sm(q / L), N = 20, w = [];
  for (const c of ["gown", "gownS", "gownL", "pale"]) M[c] = mix(M[c], E.rim, c === "gownS" ? 0.2 : 0.42);   // pale in the moon, or the dark field swallows them
  for (let i = 0; i < N; i++) { const e = (i + 0.35 * hash(i * 3.3)) / (N - 1), v = Math.max(0.012, 0.02 + 0.56 * e ** 1.55 - 0.02 * q * (0.4 + e)), a = p(v), k = Math.max(9, a.k * (0.54 + 0.08 * hash(i * 7))), side = (i % 2 ? 1 : -1) * (0.12 + 0.2 * hash(i * 5.1)); w.push([a.y, BB.pale({ x: a.x + side * a.w, y: a.y - 6.9 * k, k, yaw: 180 + (hash(i) - 0.5) * 30, seed: [2, 1, 9, 6, 1, 8, 2, 6][i % 8], walk: q * 0.85 + hash(i * 3), far: true, slim: 1, t, rim: E.rim }).svg]); }
  BR.mood(x.mood, x.moodB, x.moodU);
  return cam(lerp(1.3, 1.07, u), [540, lerp(1500, 900, u)], R.back + w.sort((a, b) => a[0] - b[0]).map((v) => v[1]).join("") + R.front + R.light);
};
// three women from behind; the middle one looks round on "demons", the left one on "Succubi"
SH["26C"] = (t, x, q) => {
  const L = x.f1 - x.f0, d = x.word("L19", "demons") - x.f0, tn = x.mark("turn26") - x.f0, R = OU.out("GATE", { t }), go = q - 0.75 * Math.max(0, q - tn + 0.1), st = [seg(q, d, d + 1.1), seg(q, tn - 0.05, tn + 0.6), 0];
  const wm = [{ x: 540, y: 740, k: 196, seed: 2 }, { x: 262, y: 806, k: 172, seed: 9 }, { x: 812, y: 796, k: 176, seed: 5 }].map((w, i) => { const f = 1.1 - (i ? 0.052 : 0.035) * go; return { ...w, i, x: 540 + (w.x - 540) * f, y: 720 + (w.y - 720) * f, k: w.k * f }; });
  const z = tk(q, [[0, 1.02], [d + 0.8, 1.12], [tn, 1.18], [L, 1.42]]);
  return cam(z, [500, 720], R.back + wm.slice().sort((a, b) => a.k - b.k).map((w) => BB.pale({ x: w.x, y: w.y, k: w.k, yaw: 180 + [0, 14, -12][w.i], seed: w.seed, walk: go * 0.85 + w.i * 0.37, turn: st[w.i], t, smile: 1, slim: 1 }).svg).join("") + R.front + R.light);
};
// ---------------------------------------------------------------- 27 three windows
SH[27] = (t, x, q) => {
  const w = x.marks("win27").map((m) => m - x.t0), c = x.marks("clink").map((m) => m - x.t0), S = OU.STOPS, cm = q < w[1] - 0.05 ? S[0] : q < w[2] - 0.05 ? lerp(S[0], S[1], seg(q, w[1] - 0.05, w[1] + 0.33)) : lerp(S[1], S[2], seg(q, w[2] - 0.05, w[2] + 0.33));
  const win = c.map((ck, i) => { const a = i ? w[i] + 0.02 : -0.35; return { lit: 1 - clamp((q - ck) / 0.1), u: q >= ck ? 0.9 + 0.1 * clamp((q - ck) / 0.15) : lerp(0.12, 0.9, clamp((q - a) / (ck - a))), look: 0 }; });
  const R = OU.out("WINDOWS", { t, cam: cm, win, home: 1 }); let out = "", ins = "";
  R.at.win.forEach((o, i) => { const s = o.womanSpot, d = q - c[i], sd = s.x > o.sill[0] ? 1 : -1; if (o.sill[1] < -200 || o.sill[1] > 2600) return;
    const gone = clamp(d / 0.1); if (gone < 1) out += fade(BB.pale({ x: s.x, y: s.y, k: s.k, yaw: s.yaw, seed: [2, 5, 1][i], t, smile: 1, hand: [o.sill[0] + sd * o.sill[2] * 0.4, o.sill[1] - 250], which: sd > 0 ? "L" : "R", dark: 0.12, rim: E.rim }).svg, 1 - gone);
    if (d > 0.05) { const mn = o.manSpot, k = mn.k * 1.12; ins += PR.clipTo(o.clip, fade(BB.pale({ x: mn.x + sd * 0.62 * mn.k, y: mn.y - 0.36 * mn.k, k, yaw: -sd * 14, seed: [2, 5, 1][i], t, smile: seg(d, 0.08, 0.3), dark: 0.72, tilt: -sd * 9 }).svg, seg(d, 0.05, 0.2))); } });
  const e = seg(q, c[2] + 0.25, x.d + 0.2);
  return cam(1 + 0.1 * e, [760, 1250], R.back + ins + out + R.front + R.light);
};
// ---------------------------------------------------------------- hers, at one glance: the dark red shawl over the wrist. edge = its hem from one side to the other, out = the far corners
const shawl = (edge, out, t, o = {}) => {
  const n = o.n ?? 13, len = o.len ?? 86, w = o.w ?? 17, E1 = []; for (let i = 0; i < edge.length - 1; i++) for (let j = 0; j < 6; j++) E1.push(mixV(edge[i], edge[i + 1], j / 6)); E1.push(edge[edge.length - 1]); const at = (u) => { const f = clamp(u) * (E1.length - 1), i = Math.min(E1.length - 2, Math.floor(f)); return mixV(E1[i], E1[i + 1], f - i); }, sw = 0.05 * Math.sin(t * 1.4), dir = o.dir ?? [-0.1, 1];
  const body = `${BR.smoothPath(edge, false, 1)}${out.map((p) => `L${p[0]} ${p[1]}`).join("")}Z`, line2 = (d) => BR.smoothPath(edge.map(([a, b]) => [a - dir[0] * d, b - dir[1] * d]), false, 1); let fr = "";
  for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n), l = len * (0.85 + 0.3 * hash(i * 3.3)), g = dir[0] + sw + (hash(i * 7.7) - 0.5) * 0.2, d = BR.taper([[p[0], p[1] - 8], [p[0] + g * l * 0.6, p[1] + l * 0.5 * dir[1]], [p[0] + g * l * 0.9, p[1] + l * dir[1]]], w, w * 0.8, w * 0.12, i); fr += `<path d="${d}" fill="${i % 3 ? M.shawl : M.shawlL}" stroke="${INK}" stroke-width="7" stroke-linejoin="round" paint-order="stroke"/>`; }
  let sp = ""; for (let i = 0; i < 7; i++) { const p = at(0.1 + 0.13 * i), c = [p[0] - dir[0] * 95, p[1] - dir[1] * 95 + 0]; for (const a of [-0.5, 0, 0.5]) sp += BR.taper([c, [c[0] + Math.sin(a) * 14, c[1] - Math.cos(a) * 16], [c[0] + Math.sin(a) * 30, c[1] - Math.cos(a) * 32]], 3, 7, 2, i); }
  return fr + `<path d="${body}" fill="${M.shawl}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>` + PR.clipTo(body, `<path d="${line2(14)}" fill="none" stroke="${M.shawlS}" stroke-width="13"/><path d="${line2(36)}" fill="none" stroke="${M.shawlL}" stroke-width="6"/><path d="${line2(210)}" fill="none" stroke="${M.shawlS}" stroke-width="120" opacity=".75"/>` + PR.fill(sp, M.shawlS));
};
// ---------------------------------------------------------------- 28-30 the bedroom
const old = (v, t, o = {}) => P("matteo", W(v, "matteo", { pose: "bed", wear: "night", age: 1, ring: true, expr: "sleepTalk", t, ...o })), her = (v, w, t, o) => P("caterina", W(v, w, { wear: "home", undone: 1, t, ...o })), mumble = (q) => Math.max(0, Math.sin(q * 8.2)) * Math.max(0, Math.sin(q * 2.3 + 0.4)) * 0.4;
SH["28A"] = (t, x, q) => {
  const L = x.f1 - x.f0, R = HM.home("BEDROOM", { t }), o = old("BEDROOM", t, { talk: mumble(q + 0.3) }), c = her("BEDROOM", "caterina", t, { pose: "stool", expr: "tired", look: [0.8, 0.7], pitch: 7 });
  return cam(lerp(1.0, 1.05, sm(q / L)), [560, 1100], R.out + R.leaf + R.back + R.mid + o.front + R.front + c.front + o.hands + c.hands + R.light);
};
SH["28B"] = (t, x, q) => {
  const p = [0, 1, 2].map((i) => x.mark("thumb28", i) - x.f0), b = x.mark("pushRing") - x.f0, R = HM.home("THUMB", { t }), u = tk(q, [[p[0] - 0.1, 0.15], [p[0] + 0.22, 0.5], [p[1], 0.42], [p[1] + 0.22, 0.76], [p[2], 0.68], [p[2] + 0.24, 1]]), v = V.THUMB, [hx, hy, hk] = v.mhand, bk = 0.86 * clamp((q - b) / (x.f1 - x.f0 - b));
  // his skin: grey, thin, spotted (his hand lies flat, hers comes from the left below)
  M.oldskin = mix(M.oldskin, M.greyL, 0.34); M.oldskinS = mix(M.oldskinS, M.greyS, 0.4); const T = PP.thumbPush({ x: hx, y: hy, k: hk, chand: v.chand, u, back: bk }); BR.mood(x.mood, x.moodB, x.moodU);
  const g = 176 * Math.PI / 180, pt = (a, c) => [hx + (Math.cos(g) * a - Math.sin(g) * c) * hk, hy + (Math.sin(g) * a + Math.cos(g) * c) * hk], sc = mix(M.oldskinS, INK, 0.22), spots = [[-0.42, -0.06, 0.05], [-0.3, 0.2, 0.062], [-0.12, 0.33, 0.04], [0.08, 0.2, 0.05], [0.26, 0.34, 0.034], [0.95, -0.36, 0.03]].map(([a, c, r]) => { const o = pt(a, c); return PR.oval(o[0], o[1], r * hk, r * hk * 0.75); }).join(""), veins = [[[-0.58, 0.02], [-0.3, 0.1], [0.0, 0.08]], [[-0.55, 0.2], [-0.26, 0.28], [0.1, 0.3]]].map((l) => BR.taper(l.map((o) => pt(...o)), 3, 9, 4, 2)).join("");
  const inn = seg(bk, 0, 0.35), out = seg(bk, 0.85, 1), rg = T.at.ring, o = [rg[0] - 1.5 * hk * (1 - inn) - 0.25 * hk * out, rg[1] + 1.1 * hk * (1 - inn) + 0.2 * hk * out], at = (a, c) => [o[0] + (a + 0.2) * hk, o[1] + (c + 0.04) * hk];
  const hers = bk <= 0 ? "" : shawl([at(-2.05, 0.5), at(-1.62, 0.78), at(-1.3, 1.12), at(-1.12, 1.6)], [at(-1.7, 3.6), at(-3.4, 3.4), at(-3.4, 0.4)], t, { dir: [0.86, -0.1], n: 11, len: 88, w: 20 });
  return cam(lerp(1.1, 1.2, sm(q / (x.f1 - x.f0))), [480, 1040], `<rect x="-500" y="-300" width="1900" height="2600" fill="${M.quilt}"/>` + R.back + G(T.svg + PR.fill(spots, sc, 0.75) + PR.fill(veins, sc, 0.5), `translate(0 ${f1(hy * 0.13)}) scale(1 .87)`) + G(hers, `translate(0 ${f1(hy * 0.13)}) scale(1 .87)`) + R.light, [lerp(30, 180, seg(q, b - 0.4, b + 0.25)), 0]);
};
SH["28C"] = (t, x, q) => {
  const k = x.word("L21", 14) - x.f0, R = HM.home("CATNEAR", { t }), n = 0.75, h = seg(q, n - 0.35, n + 0.35), e = seg(q, n - 0.2, n + 0.1); void k;
  const c = her("CATNEAR", "caterina", t, { expr: ex(q, [[0, "tired"], [0.35, "plead", 0.5], [n - 0.2, DOWN, 0.5]]), look: [lerp(0.75, 0.75, e), lerp(0.35, 1.75, e)], pitch: lerp(3, 25, h), roll: lerp(0, 9, h), headYaw: lerp(24, 30, h), hands: { R: { at: [lerp(700, 640, h), lerp(1900, 1400, h)], z: 1.0, pose: "relax", aim: [-0.5, -0.75, 0.3], palm: "us", swing: 24 }, L: { at: [330, 1950], z: 0.6, pose: "rest" } } });
  return cam(lerp(1.0, 1.05, sm(q / (x.f1 - x.f0))), [520, 900], R.out + R.leaf + R.back + R.mid + c.front + c.hands + R.front + R.light);
};
SH[29] = (t, x, q) => {
  const K = x.marks("KNOCK").map((m) => m - x.t0), cv = x.mark("cover29") - x.t0, kn = Math.max(0, ...K.map((a, i) => (q < a ? 0 : (q - a < 0.05 ? (q - a) / 0.05 : Math.max(0, 1 - (q - a - 0.05) / 0.2)) * [0.62, 0.82, 1][i]))), last = K.filter((a) => q >= a).pop(), du = last === undefined ? 0 : clamp((q - last) / 0.9);
  const R = HM.home("KNOCK", { t, knock: kn, dustU: du, candle: 1 - 0.55 * kn }), u = seg(q, cv, cv + 0.52), st = seg(q, K[0], K[0] + 0.14), o = old("KNOCK", t, { expr: "asleep", x: 850 + 3 * u });
  // sitting: her hands in her lap, the forearm in one line with the hand; then both go over his
  const cy = 960 - 36 * st * (1 - u) + 6 * u, nr = (a, b) => [470 + a * 290, cy + b * 290], hs = { L: { at: mixV(nr(0.02, 2.42), nr(0.98, 1.44), u), aim: mixV([0.8, 0.5, 0.35], [0.92, -0.1, 0.3], u) }, R: { at: mixV(nr(0.42, 2.36), nr(1.18, 1.26), u), aim: mixV([-0.7, 0.55, 0.45], [0.86, 0.1, 0.3], u), pole: mixV([1, 0.4, -0.3], [0.2, 1, -0.2], u) } };
  const c = her("KNOCK", "caterina", t, { pose: "throwOver", u, y: cy, hands: hs, yaw: lerp(lerp(40, 22, st), 40, u), roll: lerp(lerp(8, -3, st), 20, u), expr: ex(q, [[0, "tired"], [K[0] + 0.03, "shock", 0.1], [cv, "dread", 0.2]]), look: [lerp(lerp(0.6, -0.5, st), 0.75, seg(q, cv - 0.15, cv)), lerp(0.5, 0.35, st)], shake: 0.5 });
  const sh = K.reduce((s, a, i) => { const v = shake(q - a, [6, 8, 11][i]); return [s[0] + v[0], s[1] + v[1]]; }, [0, 0]);
  return cam(lerp(1.02, 1.09, sm(q / x.d)), [560, 1000], R.out + R.leaf + R.back + R.mid + o.front + R.front + c.front + o.hands + c.hands + R.light, sh);
};
SH[30] = (t, x, q) => {
  const l = x.mark("lift30") - x.t0, n = x.at("L22") - x.t0, R = HM.home("CATNEAR", { t }), u = seg(q, l, l + 0.85), e = seg(q, n + 0.12, n + 0.3);
  const c = her("CATNEAR", "caterina", t, { expr: ex(q, [[0, "dread"], [n + 0.1, "listen", 0.4], [l + 0.25, "tempted", 0.7]]), pitch: lerp(20, -3, u), roll: lerp(9, -2, u), yaw: lerp(30, 12, u), y: V.CATNEAR.who.caterina.y + 60 * (1 - u), look: [lerp(0.4, lerp(0.7, 0.15, u), e), lerp(0.85, lerp(-0.1, -0.05, u), e)] });
  return cam(lerp(1.2, 1.32, sm(q / x.d)), [510, 850], R.out + R.leaf + R.back + R.mid + c.front + c.hands + R.front + R.light);
};
// ---------------------------------------------------------------- 31 Matteo at 24
// he is drawn in the room's colours (the candle and the ring light reach him), the night behind him stays cold; then the mood of the shot comes back
const inWarm = (x, fn) => { BR.mood("home", "moon", 0.12); M.blue = mix(M.blue, INK, 0.3); M.blueS = mix(M.blueS, INK, 0.35); M.blueL = mix(M.blueL, INK, 0.12); const r = fn(); BR.mood(x.mood, x.moodB, x.moodU); return r; };
// what he really is, flat on the lane wall: a hunched back behind him, a head with a long jaw at his ear, two arms with an elbow too many and long claws left AND right of him. u 0 .. 1: head and claws come down and spread
const trueShadow = (u, t, col) => {
  const D = [], w = 4 * Math.sin(t * 0.9), hx = 404 - 8 * u + w, hy = 590 + 16 * u;
  D.push(BR.smoothPath([[470, 530], [540, 505], [650, 535], [660, 620], [610, 1100], [480, 1100], [480, 700]], true, 0.8));
  D.push(PR.oval(hx, hy, 33, 42), BR.smoothPath([[hx - 27, hy + 8], [hx + 26, hy + 6], [hx + 16, hy + 70], [hx + 2, hy + 96], [hx - 14, hy + 68]], true, 0.7));
  for (let i = 0; i < 6; i++) D.push(BR.taper([[hx - 26 + i * 11, hy - 26], [hx - 36 + i * 14, hy + 50], [hx - 34 + i * 13 + w, hy + 105 + 34 * hash(i * 3)]], 12, 2, 0, i));
  for (const s of [-1, 1]) {
    const X = (a) => 540 + s * a, wr = [X(196 - 4 * u) + w * s, 716 + 40 * u], e2 = [X(209), 634 + 16 * u];
    D.push(BR.taper([[X(60), 610], [X(120), 540 - 10 * u], [X(188), 556]], 46, 26, 0, 3), BR.taper([[X(188), 552], [X(204), 596], e2], 27, 21, 0, 5), BR.taper([e2, [X(206), 680 + 28 * u], wr], 22, 18, 0, 7), PR.oval(X(188), 556, 17), PR.oval(e2[0], e2[1], 14), PR.oval(wr[0], wr[1] + 14, 21, 27));
    [[-0.75, 80], [-0.3, 128], [-0.02, 142], [0.25, 130], [0.5, 104]].forEach(([a, l], i) => { const g = s * a * (0.6 + 0.45 * u) + 0.03 * Math.sin(t * 1.3 + i) * s, kn = [wr[0] - Math.sin(g) * l * 0.5, wr[1] + 24 + Math.cos(g) * l * 0.5], h = g + s * (0.34 - 0.1 * u); D.push(BR.taper([[wr[0] - Math.sin(g) * 10, wr[1] + 14], kn, [kn[0] - Math.sin(h) * l * 0.6, kn[1] + Math.cos(h) * l * 0.6]], 21, 2, 0, i)); });
  }
  return `<g opacity=".88" fill="${col}">${D.map((d) => `<path d="${d}"/>`).join("")}</g>`;
};
SH[31] = (t, x, q) => {
  const o0 = x.mark("open31") - x.t0, h0 = x.mark("hand31") - x.t0, wd = x.word("L23", "wedding") - x.t0, op = seg(q, o0, o0 + 0.7), kn = Math.max(0, Math.sin(clamp((q - o0) / 0.12) * Math.PI)) * 0.15, stp = seg(q, o0 + 0.15, o0 + 0.95), sv = seg(q, wd, wd + 0.45) - 0.35 * seg(q, wd + 0.7, wd + 1.4);
  // the shadow of what he is: head low at the left of him, claws on both sides; on "wedding" it spreads, he does not
  const wall = trueShadow(sv, t, mix(M.sky, INK, 0.66)), R = HM.home("DOOR", { t, open: op, knock: kn, moon: op, wallShadow: wall });
  const u = seg(q, h0, h0 + 0.55), k = 124, yg = inWarm(x, () => P("young", { x: lerp(640, 544, stp), y: 532, k, yaw: -4, floor: 1268, pose: "doorway", u, expr: "warm", rim: E.rim, light: 1, talk: x.talk("L23", t), roll: 2 * Math.sin(stp * 3.1) + 3 * u, look: [-0.4, 0.2], t, hands: { L: { at: mixV([544 - 0.95 * k, 532 + 2.75 * k], [388, 950], u), z: lerp(0.15, 1.2, u), aim: mixV([-0.05, 0.98, 0.1], [-0.5, 0.8, 0.35], u), palm: mixV([0.9, 0, -0.25], [0.15, 0.45, 0.9], u) } } })), broad = (v) => G(v, `translate(${f1(544 * -0.13)} 0) scale(1.13 1)`);
  // the arm he holds out comes at us: it grows out of his shoulder
  const sh = yg.at.shoulderL, reach = lerp(1, 1.16, u), arm = broad(G(yg.hands, `translate(${f1(sh[0] * (1 - reach))} ${f1(sh[1] * (1 - reach))}) scale(${reach.toFixed(4)})`));
  const o = old("DOOR", t, { expr: "asleep" }), c = her("DOOR", "caterinaBack", t, { pose: "behindNear", y: V.DOOR.who.caterinaBack.y - 6 * seg(q, o0, o0 + 0.4) }), z = tk(q, [[0, 1], [o0 + 0.5, 1.03], [x.d + 0.3, 1.54]]);
  return cam(z, [500, 610], R.out + broad(yg.front) + R.leaf + R.back + (q < h0 ? PR.clipTo(R.at.gap, arm) : arm) + R.mid + o.front + c.front + c.hands + R.front + o.hands + R.light, [0, 0]);
};
// ---------------------------------------------------------------- 32 his feet, the old man, the ring
// long thin bare feet from the front: brown mud on the shins, black claws; the same skin and claws as the pale foot of 24
const demonFeet = (cx, floor, w, t) => [-1, 1].map((s) => {
  const X = (a) => cx + s * (0.5 * w + a * w * 0.42), Y = (b) => floor + b * w * 0.42, lw = Math.max(3, w * 0.021), sk = mix(M.skin, M.pale, 0.5), sh = mix(M.skinS, M.paleS, 0.55), P0 = (l, c = true) => BR.smoothPath(l.map(([a, b]) => [X(a), Y(b)]), c, 0.75), id = `df${s > 0 ? "R" : "L"}`;
  // toes first: five long ones, a joint in each, black from the last joint on; they close and open a little on the stone
  let toes = ""; [[-0.36, -0.10, 0.92, 0.155], [-0.15, 0.03, 0.98, 0.115], [0.04, 0.05, 0.9, 0.11], [0.21, 0.04, 0.78, 0.105], [0.37, 0.02, 0.6, 0.1]].reverse().forEach(([a, d, l, r], i) => {
    const n = 4 - i, dr = 0.05 * Math.sin(t * 2.2 + n * 0.9 + s), k0 = [a, -0.36], k1 = [a + d * 0.5, -0.36 + l * 0.42 - 0.05 - dr * 0.6], k2 = [a + d, -0.36 + l * 0.78 - dr], tip = [a + d * 1.25 - 0.02, -0.36 + l * 1.12 - dr], W = r * w * 0.42 * 2;
    const T = BR.taper([k0, k1, k2].map(([p, q]) => [X(p), Y(q)]), W, W * 0.8, W * 0.05, n), C = BR.taper([[k1[0] + (k2[0] - k1[0]) * 0.55, k1[1] + (k2[1] - k1[1]) * 0.55], k2, tip].map(([p, q]) => [X(p), Y(q)]), W * 0.9, 3, W * 0.12, n + 3);
    toes += `<path d="${T}" fill="${sk}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>` + PR.fill(BR.taper([[X(k0[0] + 0.05 * s), Y(k0[1])], [X(k1[0] + 0.05), Y(k1[1])], [X(k2[0] + 0.04), Y(k2[1])]], W * 0.35, W * 0.2, 0, n), sh, 0.8) + `<path d="${C}" fill="${M.tip}" stroke="${INK}" stroke-width="${lw * 0.7}" stroke-linejoin="round"/>` + PR.fill(BR.taper([[X(k2[0] - 0.03), Y(k2[1] - 0.04)], [X(tip[0] - 0.02), Y(tip[1] - 0.12)]], 5, 1, 0, n), E.rim, 0.75);
  });
  const leg = P0([[-0.52, -7.2], [-0.5, -5], [-0.6, -3.6], [-0.56, -2.7], [-0.38, -1.8], [-0.3, -1.2], [-0.4, -0.72], [-0.52, -0.3], [-0.3, -0.14], [0.1, -0.12], [0.44, -0.2], [0.5, -0.45], [0.33, -0.82], [0.3, -1.2], [0.4, -1.8], [0.62, -2.8], [0.6, -3.7], [0.5, -5], [0.54, -7.2]]);
  // mud: a splashed edge from the sole up, drops above it, thicker toward the ground
  let mud = P0([[-0.7, 0.1], [-0.66, -0.52], [-0.4, -0.66], [-0.3, -0.52], [-0.2, -0.78], [-0.06, -0.6], [0.04, -0.7], [0.16, -0.5], [0.3, -0.74], [0.5, -0.5], [0.8, -0.4], [0.7, 0.1]]), m2 = ""; for (let i = 0; i < 17; i++) { const b = -0.85 - 2.5 * hash(i * 5.3 + s) ** 1.5, a = -0.42 + 0.86 * hash(i * 3.7 + s), r = (0.035 + 0.075 * hash(i * 7.1 + s)) * (1.2 + b * 0.18) * w * 0.42, d = BR.smoothPath(Array.from({ length: 7 }, (_, j) => { const g = j / 7 * 6.283, q = r * (0.7 + 0.6 * hash(i * 11 + j * 3.1)); return [X(a) + Math.cos(g) * q, Y(b) + Math.sin(g) * q * 1.25]; }), true, 0.9) + (i % 3 ? "" : PR.oval(X(a) + r * 1.7, Y(b) - r * 1.3, r * 0.3)); if (i % 4) mud += d; else m2 += d; }
  const ink = `<path d="${leg}" fill="none" stroke="${INK}" stroke-width="${lw + 1}" stroke-linejoin="round"/>`;
  return `<path d="${leg}" fill="${sk}"/>` + PR.clipTo(leg, PR.fill(P0(s > 0 ? [[0.14, -7.3], [0.16, -3.7], [0.14, -2.4], [0.06, -1.3], [0.14, -0.7], [0.1, -0.1], [0.8, 0], [0.8, -7.3]] : [[-0.16, -7.3], [-0.18, -3.7], [-0.14, -2.4], [-0.02, -1.3], [-0.1, -0.7], [-0.1, -0.1], [-0.8, 0], [-0.8, -7.3]]), sh, 0.85) + `<path d="${mud}" fill="${mudC().b}"/><path d="${m2}" fill="${mudC().l}"/>` + PR.fill(BR.taper([[X(-0.26), Y(-0.6)], [X(-0.12), Y(-0.45)], [X(0.06), Y(-0.5)]], 8, 3, 6, 2), mudC().l)) + ink + toes + PR.fill(BR.taper([[X(-0.2), Y(-1.12)], [X(0), Y(-1.02)], [X(0.18), Y(-1.1)]], 3, 5, 3, 2), INK, 0.5) + (void id, "");
}).join("");
const mudC = () => ({ b: "#5b3d2c", l: "#80573c" });
SH["32A"] = (t, x, q) => {
  const L = x.f1 - x.f0, R = HM.home("FEET", { t, bowl: false }), fl = 1130, k = 620, cx = 545;
  const f = inWarm(x, () => { const y = P("young", { x: cx, y: fl - 6 * k, k, yaw: 0, floor: fl, t, expr: "warm" }); return demonFeet(cx, fl, 330, t) + PR.clipTo(`M-200-200H1300V${fl - 946}H-200Z`, y.front); });
  // his shadow falls into the room, over threshold and bowl: far too long toes
  const sc = mix(M.sky, INK, 0.72), g = 0.02 * Math.sin(t * 1.1); let sh = ""; for (const s of [-1, 1]) { const ax = cx + s * 175; sh += BR.taper([[ax, fl - 40], [ax + s * 40, fl + 200], [ax + s * 60, fl + 330]], 190, 230, 0, 3); [-2, -1, 0, 1, 2].forEach((n) => { const bx = ax + s * 60 + n * 42; sh += BR.taper([[bx, fl + 300], [bx + n * 26 + 500 * g, fl + 560], [bx + n * 40 + 800 * g, fl + 830]], 48, 3, 6, n + 4); }); }
  const B = PR.bowl({ x: V.FEET.bowl[0], y: 1505, w: 620, t });
  return cam(lerp(1.0, 1.08, sm(q / L)), [540, 1100], R.out + R.leaf + R.back + `<g opacity=".6"><path d="${sh}" fill="${sc}"/></g>` + PR.fill(PR.oval(cx, fl + 20, 420, 34), INK, 0.4) + f + PR.fill(PR.oval(V.FEET.bowl[0] + 30, 1505 + 280, 280, 40), INK, 0.5) + B.svg + R.light);
};
SH["32B"] = (t, x, q) => { const R = HM.home("SLEEP", { t, open: 1, moon: 1 }), o = P("matteo", W("SLEEP", "matteo", { pose: "bed", wear: "night", age: 1, legs: false, t, expr: "sleepTalk", talk: 0.75 * Math.max(0, Math.sin(q * 11)) ** 0.7 * (1 - seg(q, 0.62, 0.72)), hands: { L: { free: true }, R: { free: true } } })); return cam(lerp(1.02, 1.05, sm(q)), [560, 930], R.out + R.leaf + R.back + R.mid + o.front + R.front + R.light); };
SH["32C"] = (t, x, q) => {
  const a = x.mark("turn32", 0) - x.f0, b = x.mark("turn32", 1) - x.f0, L = x.f1 - x.f0, v = V.RINGOFF, R = HM.home("RINGOFF", { t, dim: 0.12, bowl: false }), u = q < a ? 0.1 + 0.12 * snap(q, -0.1, a) : q < b ? lerp(0.22, 0.86, tk(q, [[a, 0], [a + 0.75, 0.42], [a + 0.95, 0.42], [b - 0.25, 1]])) : lerp(0.86, 0.99, (q - b) / (L - b));
  // he waits: whole head in the door, smiling, in clear moonlight
  const k = 178, f = inWarm(x, () => P("young", { x: 640, y: 480, k, yaw: -4, floor: 1452, t, expr: "warm", rim: E.rim, light: -1, look: [-0.3, 0.5] })), broad = `translate(${f1(640 * -0.1)} 0) scale(1.1 1)`;
  const mx = 505, my = 425, moon = PR.clipTo(R.at.gap, PR.fill(PR.oval(mx, my, 330), M.skyL, 0.55) + PR.fill(PR.oval(mx, my, 215), mix(M.skyL, E.rim, 0.35), 0.55) + PR.fill(PR.oval(mx, my, 118), mix(M.skyL, E.rim, 0.75), 0.6) + `<path d="${PR.oval(mx, my, 74)}" fill="${E.moon}" stroke="${INK}" stroke-width="5"/>` + PR.fill(PR.oval(mx - 26, my + 14, 15, 11) + PR.oval(mx + 20, my - 24, 11) + PR.oval(mx + 14, my + 30, 13, 9), mix(E.moon, M.skyL, 0.3)));
  const lh = [v.lhand[0], v.lhand[1] + 90], T = PP.ringTurn({ x: lh[0], y: lh[1], k: v.lhand[2] * 0.96, rhand: [v.rhand[0], v.rhand[1] + 90, v.rhand[2] * 0.94], u, t }), slim = `translate(${lh[0]} ${lh[1]}) rotate(22) scale(1.07 .88) rotate(-22) translate(${-lh[0]} ${-lh[1]})`;
  const hers = G(T.svg, slim) + shawl([[905, 1212], [880, 1330], [905, 1455], [985, 1580], [1240, 1740]], [[1300, 1740], [1300, 960]], t, { dir: [-0.08, 1], n: 13, len: 104, w: 20 }) + shawl([[-150, 1590], [-20, 1640], [90, 1730], [170, 1860]], [[170, 2150], [-160, 2150]], t + 2, { dir: [0.5, -0.86], n: 8, len: 70, w: 17 });
  return cam(lerp(1.0, 1.1, sm(q / L)), [520, 900], R.out + moon + R.leaf + R.back + PR.clipTo(R.at.gap, inWarm(x, () => demonFeet(640, 1446, 92, t)) + PR.clipTo("M-200-200H1300V1190H-200Z", G(f.front, broad))) + PR.bowl({ x: 660, y: 1610, w: 480, t }).svg + R.light + hers);
};

export const HAS = [22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];
export function draw(shot, t, x) { PP.resetIds?.(); const f = SH[`${shot}${x.framing ?? ""}`] ?? SH[shot] ?? SH[`${shot}A`]; return f(t, x, t - (x.f0 ?? x.t0)); }

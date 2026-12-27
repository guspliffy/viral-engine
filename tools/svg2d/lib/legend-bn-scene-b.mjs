// The bride without a ring finger: SHOTS 9-17 (the run, the friar's chapel, the wedding, the wax finger, the ring on her thumb): full pictures and their movement. Composer SB (Opus 5.6), 27 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   x = the board's kit: s, d, framing f0 f1, voEnd(id), word(id, n), talk(id, t), mark(name, i), marks(name). No board time and no shot length is typed below: everything hangs on marks, words and the framing's own start.
//   One function per framing: F["12A"](q) with q = { t, s (since the shot), f (since the framing), u (0..1 of the framing), mk(name, i) (mark, seconds in the FRAMING), tk (talk) }.
// ===================================================================
import * as BN from "./legend-bn-look.mjs";
import * as NP from "./legend-bn-plan.mjs";
import * as PP from "./legend-bn-people.mjs";
import * as BH from "./legend-bn-hands.mjs";
import * as CH from "./legend-bn-church.mjs";
import * as OU from "./legend-bn-out.mjs";
import * as PR from "./legend-br-props.mjs";
import * as BP from "./legend-bn-props.mjs";
const { M, E, INK, hash, mix } = BN, V = NP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a)), lin = (s, a, b) => clamp((s - a) / (b - a)), out3 = (u) => 1 - (1 - clamp(u)) ** 3;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const ex = (s, K, d = 0.25) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; return i === 0 ? K[0][1] : { from: K[i - 1][1], to: K[i][1], u: sm((s - K[i][0]) / (K[i][2] ?? d)) }; };   // [[from second, expression, (blend)], ..]
const hz = (s, f, p = 0) => Math.sin(s * f * 6.2832 + p), pulse = (s, a, len, up = 0.05) => (s < a ? 0 : clamp((s - a) / up) * Math.exp(-Math.max(0, s - a - up) / len * 3));
const shake = (s, a, px, len = 0.25) => { const h = s < a ? 0 : Math.max(0, 1 - (s - a) / len) ** 1.5 * px; return [h * Math.sin(s * 95), h * 0.8 * Math.cos(s * 81)]; };
const r1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- picture
const aim = (z, from, to, s, dx = 0, dy = 0) => `<g transform="translate(${r1(to[0] - z * from[0] + dx)} ${r1(to[1] - z * from[1] + dy)}) scale(${z.toFixed(4)})">${s}</g>`;   // the point `from` of the set lies at `to` on the screen
const cam = (z, at, s, dx = 0, dy = 0) => `<g transform="${NP.push(z, at, dx, dy)}">${s}</g>`, G = (s, tr) => (s ? `<g transform="${tr}">${s}</g>` : "");
const scrim = (a, c = M.stoneD) => (a < 0.01 ? "" : `<rect x="-200" y="-200" width="1500" height="2400" fill="${c}" opacity="${a.toFixed(3)}"/>`);
const glow = (x, y, r, a, c = E.pool) => { if (a < 0.01) return ""; const id = BN.uid("sb"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a.toFixed(3)}"/><stop offset=".5" stop-color="${c}" stop-opacity="${(a * 0.38).toFixed(3)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const motes = (t, n = 12, seed = 1, a = 0.5) => { let s = ""; for (let i = 0; i < n; i++) { const u = (hash(seed + i * 3.1) + t * (0.02 + 0.03 * hash(i + seed))) % 1, f = Math.min(1, u * 5, (1 - u) * 5); s += `<circle cx="${r1(1080 * hash(seed + i * 7.7) + 18 * Math.sin(t * 0.7 + i))}" cy="${r1(lerp(1500, 250, u))}" r="${r1(1.8 + 2.4 * hash(i * 5 + seed))}" fill="${E.flameL}" opacity="${(a * f * (0.4 + 0.6 * hash(i * 9 + seed))).toFixed(2)}"/>`; } return s; };
const P = (who, view, o, name = who) => PP.person(who, { ...V[view].who[name], owner: name, ...o });
const lift = (a) => `<rect x="-200" y="-200" width="1500" height="2400" fill="${M.skyL}" opacity="${a}" style="mix-blend-mode:screen"/>`;   // night never under 18 %
const NOARMS = { L: { free: true }, R: { free: true } };
const F = {};

// =====================================================================================================================================
// 9 RUN, CHAPEL
// =====================================================================================================================================
F["9A"] = (q) => {
  const { t, s, u } = q, R = OU.road("RUN", { t }), z = lerp(0.8, 1.16, u), step = s * 2.35 + 0.1, back = tk(s, [[0.42, 0], [0.6, 1], [0.82, 1], [1.0, 0]]);   // she comes at us; one look back at the window (right)
  const p = P("pia", "RUN", { x: lerp(560, 470, u), y: lerp(815, 800, u), k: 300 * z, pose: "runAt", step, t, wet: 1, headYaw: lerp(6, 88, back), look: [lerp(0, 0.8, back), 0.1], expr: ex(s, [[0, "afraid"], [0.95, "brave", 0.25]]) });
  return cam(lerp(1, 1.04, u), [540, 850], R.back + p.svg + R.front + R.light + lift(0.05));
};
F["9B"] = (q) => {
  const { t, f, u, mk } = q, d = mk("door9"), door = lin(f, d, d + 1.1), R = OU.road("CHAPEL", { t, door }), D = R.at.door, lit = seg(f, d + 0.25, d + 1.1);
  const fr = PP.person("friar", { x: D.x, y: D.sill - 188, k: 33, pose: "doorway", owner: "friar", t: 0, idle: 0 });
  // two last steps, then she stands; the light runs down the path to her shoes
  const st = lin(f, 0, 0.55), go = 1 - (1 - st) ** 2, bob = Math.abs(Math.sin(st * Math.PI * 2)) * 10 * (1 - st);
  const X = lerp(500, 560, go), Y = lerp(1240, 1150, go) - bob, K = lerp(196, 176, go), pose = { x: X, y: Y, k: K, yaw: 170, roll: -2 + 3 * hz(f, 1.4) * (1 - st), t, pose: "behind", wet: 1, legs: true, owner: "piaBack" };
  const p = PP.person("pia", pose), sh = `<path d="M${r1(X - 0.5 * K)} ${r1(Y + 4.42 * K)}Q${r1(X - 0.2 * K)} ${r1(Y + 4.3 * K)} ${r1(X + 0.4 * K)} ${r1(Y + 4.42 * K)}L${r1(X + 0.1 * K)} ${r1(Y + 6 * K)}H${r1(X - 1.3 * K)}Z" fill="${INK}" opacity="${r1(0.55 * lit)}"/>`;
  return cam(lerp(1, 1.08, sm(u)), [640, 950], R.back + (door > 0.02 ? PR.clipTo(D.clip, PR.clipTo(PR.quad(D.x - 0.5 * D.w * sm(door), D.sill - 400, D.x + 0.5 * D.w * sm(door), D.sill + 20), fr.svg)) : "") + R.mid + sh + p.svg + glow(X + 60, Y + 3.6 * K, 460, 0.42 * lit) + glow(D.x, D.sill - 120, 520, 0.4 * lit) + R.front + R.light + lift(0.07));
};

// =====================================================================================================================================
// 10 BOWL10, FRIARNEAR
// =====================================================================================================================================
const shadowArt = (x, y, k) => { const p = (a, b) => `${r1(x + a * k)} ${r1(y + b * k)}`; return `<path d="M${p(-0.36, 0.3)}C${p(-0.5, -0.1)} ${p(-0.42, -0.62)} ${p(0, -0.64)}C${p(0.42, -0.62)} ${p(0.5, -0.1)} ${p(0.36, 0.3)}C${p(0.5, 0.52)} ${p(1.1, 0.62)} ${p(1.3, 1.1)}C${p(1.6, 2)} ${p(1.7, 3)} ${p(1.8, 5)}H${r1(x - 1.8 * k)}C${p(-1.7, 3)} ${p(-1.6, 2)} ${p(-1.3, 1.1)}C${p(-1.1, 0.62)} ${p(-0.5, 0.52)} ${p(-0.36, 0.3)}Z" fill="${mix(INK, M.stoneD, 0.25)}"/>`; };
F["10A"] = (q) => {
  const { t, s, u, mk, x } = q, rc = mk("reach10"), sh = mk("shadow10"), a = seg(s, 0.05, rc + 0.12), tick = s < rc + 0.1 ? 0 : Math.exp(-(s - rc - 0.1) * 5) * hz(s - rc - 0.1, 6), press = seg(s, rc, rc + 0.12), br = Math.max(0, hz(s, 1.7)) * (1 - 0.6 * u), e = seg(s, sh, sh + 0.32);
  const S = e > 0 ? shadowArt(lerp(1500, 760, e), 560, 560) : "", R = OU.chapel("BOWL10", { t, shadow: S, shadowA: 0.55 });
  const p = P("pia", "BOWL10", { y: 760 - 8 * br, x: 410, k: 400, pose: "reachBowl", t, wet: 1, hands: { R: { at: mixV([720, 1010], [668, 962 + 6 * press], a), z: 1.0, pose: "relax", to: "point", u: a, aim: [-0.25, 0.95, 0.15], palm: "down", view: "back", pole: [1, 0.35, 0.1], over: false }, L: { free: true } }, talk: x.talk("L11", t), expr: ex(s, [[0, "asks"], [sh + 0.05, "afraid", 0.2]]), look: tk(s, [[sh + 0.1, [0.35, 0.95]], [sh + 0.28, [0.75, -0.5]]]), headYaw: tk(s, [[sh + 0.12, 14], [sh + 0.34, 26]]), roll: 6 - 3 * e, shake: 0.25 });
  const rg = PR.ring({ x: 640, y: 1040 + 4 * press, w: 170, tilt: 52 + 14 * tick - 6 * press, spin: -8 + 12 * tick, glint: pulse(s, rc + 0.08, 0.5) });
  // drops from her wet hair
  const dr = PR.drops ? PR.drops({ pts: [[300, 950], [548, 930]], t, h: 260, k: 1, every: 0.9, seed: 4 }) : "";
  return cam(lerp(1.0, 1.07, sm(u)), [560, 1080], R.back + p.front + R.mid + rg + p.hands + (typeof dr === "string" ? dr : dr.svg ?? "") + glow(500, 1080, 420, 0.3 * (1 - 0.7 * e), E.year) + R.front + R.light);
};
F["10B"] = (q) => {
  const { t, f, u, x } = q, R = OU.chapel("FRIARNEAR", { t }), him = x.word("L12", 3) - x.f0, they = x.word("L12", 4) - x.f0, yes = x.word("L12", 7) - x.f0, st = tk(f, [[him - 0.25, 0], [him + 0.05, 0.35], [him + 0.45, 1], [him + 0.8, 0.55]]);
  const B = BP.ringBowl({ x: 660, y: 1500, w: 620, t, seed: 3, e: 0.16 }), hx = lerp(560, 650, st), hy = 1352 - 16 * Math.sin(Math.PI * st);
  const fr = P("friar", "FRIARNEAR", { x: 600, y: lerp(745, 775, seg(f, 0, 0.7)), k: 405, pose: "bendNear", t, talk: x.talk("L12", t), expr: ex(f, [[0, "friendly"], [yes, "satisfied", 0.35]]), look: tk(f, [[him - 0.45, [-0.7, 0.75]], [him - 0.2, [0.1, 1]], [they - 0.15, [0.1, 1]], [they + 0.05, [-0.75, 0.7]]]), roll: tk(f, [[0, 2], [0.6, 6], [they, 5], [yes + 0.25, 9]]),
    hands: { L: { at: [430, 1330], z: 1, pose: "rest", aim: [0.8, 0.35, 0.25], palm: [0, 0, -1], opts: { view: "back" } }, R: { at: [hx, hy], z: 0.8, pose: "relax", aim: [-0.86, 0.5, 0.1], palm: "down", pole: [1, 0.5, -0.1], view: "back" } } });
  const cd = PR.candle({ x: 975, y: 1215, h: 350, w: 74, t, holder: "" });
  const pb = P("pia", "FRIARNEAR", { x: 175, y: 1430 + 4 * hz(f, 0.8), k: 400, pose: "behind", wet: 0.6, t, roll: lerp(-2, -8, seg(f, 0, 0.6)) }, "piaBack"), rr = PR.ring({ x: 632 + 10 * st, y: 1398, w: 104, tilt: lerp(28, 58, st), spin: lerp(40, 2, st), glint: pulse(f, him + 0.45, 0.6) });
  return cam(lerp(1, 1.08, sm(u)), [600, 800], R.back + fr.front + R.mid + B.back + rr + fr.hands + BH.sleeveArt({ who: "friar", from: [hx + 104, hy - 44], dir: -14, k: 116, elbow: [970, 1250], end: [905, 1090] }) + cd.svg + B.front + pb.svg + glow(640, 1330, 420, 0.22, E.year) + cd.light + R.light);
};

// =====================================================================================================================================
// 11 FRIAR11, WAXHANDS, PIABACK
// =====================================================================================================================================
// his hands at work, as the pose rollWax has them; what he rolls is my own wax finger with a nail
const rollHands = (x, y, k, t) => { const v = t * 3.4, a = 0.035 * Math.sin(v), b = 0.03 * Math.cos(v), n = (dx, dy) => [x + dx * k, y + dy * k]; return { L: { at: n(-0.17 + a, 1.6 + b), z: 1.05, pose: "pinch", aim: [0.86, -0.3, 0.25], palm: [0, 0, -1], view: "back", held: (p, w) => BH.waxStick({ x: p[0] + 0.24 * w, y: p[1] - 0.2 * w, len: 1.45 * w, w: 0.36 * w, ang: -34 + 14 * Math.sin(t * 1.7), nail: 1, t }).svg }, R: { at: n(0.24 - a, 1.6 - b), z: 1.1, pose: "pinch", aim: [-0.86, -0.28, 0.25], palm: [0, 0, -1], view: "back" } }; };
F["11A"] = (q) => {
  const { t, s, u, mk } = q, a = mk("step11", 0), b = mk("step11", 1), w = seg(s, a - 0.12, a + 0.22) + seg(s, b - 0.12, b + 0.22), k = 330 * (1 + 0.075 * w), ph = Math.sin(Math.PI * lin(s, a - 0.12, a + 0.22)) - Math.sin(Math.PI * lin(s, b - 0.12, b + 0.22)), R = OU.chapel("FRIAR11", { t });
  const f = P("friar", "FRIAR11", { x: 540 + 16 * ph, y: 745 - 6 * Math.abs(ph), k, yaw: -4 + 5 * ph, roll: 2.5 * ph, t, pose: "rollWax", hands: rollHands(540 + 16 * ph, 745 - 6 * Math.abs(ph), k, t), expr: ex(s, [[0, "friendly"], [b, "satisfied", 0.3]]), look: tk(s, [[a + 0.3, [0, 0.55]], [a + 0.5, [0, 0.95]], [b + 0.05, [0, 0.95]], [b + 0.25, [0, 0.2]]]) });
  return cam(lerp(1, 1.05, u), [540, 900], R.back + f.svg + glow(540, 1290, 300, 0.24) + R.light);
};
F["11B"] = (q) => {
  const { t, f, u, mk } = q, g = seg(f, mk("shape11") - 0.05, mk("shape11") + 0.75), R = OU.chapel("WAXHANDS", { t });
  const h = BH.rollWax({ t: t * 1.7, shape: lin(f, 0.02, q.x.f1 - q.x.f0), wax: [548, lerp(985, 930, g), lerp(150, 132, g), lerp(430, 560, g)] });
  return cam(lerp(1.12, 1.22, sm(u)), [555, 1040], R.back + glow(560, 1000, 520, 0.3) + h.svg + R.light);
};
F["11C"] = (q) => {
  const { t, f, u, mk } = q, B = [0, 1, 2].map((i) => mk("back11", i)), w = B.reduce((n, b) => n + seg(f, b - 0.16, b + 0.2), 0), R = OU.chapel("PIABACK", { t }), z = lerp(1.12, 0.8, w / 3);
  const p = P("pia", "PIABACK", { x: 415 + 5 * hz(w, 0.5), y: 800 + 130 * z, k: 300 * z, pose: "backAway", step: w * 0.5, t, wet: 0.6, look: tk(f, [[0, [0.8, 0.1]], [B[2] + 0.35, [0.8, 0.1]], [B[2] + 0.5, [-0.9, 0]], [B[2] + 0.85, [-0.9, 0]], [B[2] + 1.0, [0.7, -0.1]]]), expr: ex(f, [[0, "asks"], [B[1], "afraid", 0.3]]), shake: 0.4 });
  const tn = tk(f, [[0, -4], [0.7, 14], [1.3, -8], [2.0, 6]]), hx = 712 + 4 * hz(f, 0.5), hy = 1135 + 4 * hz(f, 0.7);
  const fr = P("friar", "PIABACK", { pose: "shoulder", wax: false, t, x: 990, black: 0.66 }, "friarBack"), rk = 440, rp = (dx, dy) => [990 + dx * rk, 800 + dy * rk], off = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l * d, -(q[0] - p[0]) / l * d]; }, sh = fr.at.shoulderL, el = fr.at.elbowL, n0 = off(sh, el, -0.2 * rk), rimL = PR.fill(PR.brush([rp(0.02, -0.545), rp(-0.2, -0.5), rp(-0.36, -0.33), rp(-0.405, -0.1), rp(-0.41, 0.14)], 12), E.flame, 0.9) + PR.fill(PR.brush([rp(-0.24, 0.56), rp(-0.36, 0.6), [sh[0] + n0[0] * 0.95, sh[1] + n0[1] * 0.95], [lerp(sh[0], el[0], 0.55) + n0[0], lerp(sh[1], el[1], 0.55) + n0[1]], [el[0] + n0[0], el[1] + n0[1]]], 12), E.flame, 0.85), W = BH.waxStick({ x: hx - 14 + tn * 0.9, y: hy - 175, len: 262, w: 74, ang: -92 + tn, warm: 0.15, t, nail: 1, face: -0.3 });
  return cam(lerp(1.0, 1.06, sm(u)), [470, 880], R.back + p.svg + R.mid + R.light + glow(hx, hy - 180, 260, 0.42) + W.svg + fr.svg + rimL);
};

// =====================================================================================================================================
// 12 ALTAR, LUCA12
// =====================================================================================================================================
F["12A"] = (q) => {
  const { t, s, u, x, mk } = q, R = CH.church("ALTAR", { t }), a = mk("ask12"), give = seg(s, 0.1, 0.6);
  const fr = P("friar", "ALTAR", { pose: "book", t, y: 604, talk: x.talk("L14", t), expr: "friendly", look: tk(s, [[0.3, [0, 0.8]], [a - 0.05, [-0.5, 0.5]], [a + 0.35, [-0.8, 0.45]]]), roll: -3 * seg(s, a, a + 0.4) });
  const lay = seg(s, a - 0.28, a + 0.14), gh = BH.drawHand({ x: lerp(712, 556, lay), y: lerp(1190, 1212, lay) - 44 * Math.sin(Math.PI * lay), k: 88, ang: lerp(150, 168, lay), hand: "L", view: "back", pose: "rest", glove: true, gap: true, full: true, fdir: lerp(168, 176, lay) });   // her left glove is FULL: the wax finger is inside
  const lu = P("luca", "ALTAR", { pose: "groom", hands: { R: { at: mixV([455, 1330], [508, 1236], give), z: 0.95, pose: "relax", aim: mixV([0.25, 0.9, 0.2], [0.95, 0.05, 0.25], give), palm: "up", view: "palm", pole: [-0.2, 1, 0.1] } }, age: 0.7, t, expr: "proud", look: tk(s, [[a + 0.3, [0.85, 0]], [a + 0.5, [0.3, -0.35]]]) }), br = P("bride", "ALTAR", { pose: "altar", glove: true, hands: { L: { at: [655, 1392], z: 0.4, pose: "rest", aim: [0.3, 0.9, 0.2], palm: [0, 0, -1], view: "back" }, R: { at: [gh.at.wrist[0] - 14, gh.at.wrist[1]], z: 0.8, wrist: true } }, t, expr: "kind", look: tk(s, [[0.1, [-0.8, 0]], [0.45, [-0.5, 0.95]]]), pitch: 6 * seg(s, 0.15, 0.5) });
  const pb = P("pia", "ALTAR", { pose: "behind", candle: true, t, yaw: 158, headYaw: 150 }, "piaBack");
  return cam(lerp(1, 1.06, sm(u)), [530, 720], R.back + fr.svg + R.mid + lu.front + br.front + lu.hands + br.hands + gh.svg + CH.crowd({ view: "ALTAR", t }) + pb.svg + R.front + motes(t, 10, 3) + R.light);
};
F["12B"] = (q) => {
  const { t, f, u, x, mk } = q, y = mk("yes12"), R = CH.church("LUCA12", { t });
  const l = P("luca", "LUCA12", { x: 530, y: 905, k: 520, age: 0.7, t, talk: x.talk("L15", t), headYaw: tk(f, [[0, 8], [0.12, 8], [y, 24]]), look: tk(f, [[0, [-0.15, 0.25]], [0.14, [-0.15, 0.25]], [y - 0.02, [0.75, 0]], [y + 0.85, [0.75, 0]], [y + 1.0, [-0.1, 0.25]]]), expr: ex(f, [[0, "still"], [y - 0.1, "yes", 0.25]]), pitch: 3 * pulse(f, y, 0.5, 0.12), roll: 2 * seg(f, y, y + 0.6), blink: Math.max(0, 1 - Math.abs(f - y - 0.62) / 0.08) });
  return cam(lerp(1, 1.09, sm(u)), [540, 900], R.back + R.mid + l.svg + motes(t, 8, 5) + R.front + R.light);
};

// =====================================================================================================================================
// 13 COUNT, PIACOUNT, COUNT nearer
// =====================================================================================================================================
const countPic = (q, o) => { const R = CH.church("COUNT", { t: q.t }), b = P("bride", "COUNT", { x: 800, y: -150, k: 620, t: q.t, expr: "kind", hands: NOARMS }); return R.back + R.mid + b.svg + scrim(0.2, M.stoneD) + glow(540, 960, 620, 0.22) + BH.countHand({ t: q.t, ...o }).svg + R.front + R.light; };
F["13A"] = (q) => { const { s, u, mk } = q, th = mk("three"); return cam(lerp(1, 1.06, sm(u)), [540, 1000], countPic(q, { u: tk(s, [[0, 0.22], [0.08, 0.3], [0.44, 0.86], [0.6, 1]], (v) => v), away: lin(s, 0.36, 0.68), n: 3 * lin(s, th - 0.22, th + 0.32) })); };
F["13C"] = (q) => { const { f, u, mk } = q, five = mk("five"); return cam(lerp(1.22, 1.36, sm(u)), [530, 960], countPic(q, { u: 1, away: 1, amp: 2.2, n: tk(f, [[0, 0], [five + 0.62, 5], [five + 1.0, 5.9]], (v) => v) })); };
F["13B"] = (q) => {
  const { t, f, u, x, mk } = q, four = mk("four"), R = CH.church("PIACOUNT", { t }), up = seg(f, four + 0.32, four + 0.5);
  const p = P("pia", "PIACOUNT", { y: 815, pose: "count", macro: true, t, talk: x.talk("L16", t), hands: NOARMS, expr: ex(f, [[0, "counts"], [four + 0.35, "asks", 0.25]]), look: [lerp(0.45, 0.55, up), lerp(0.95, -0.75, up)], pitch: lerp(6, -5, up), headYaw: lerp(14, 20, up) });
  return cam(lerp(1, 1.06, sm(u)), [560, 1000], R.back + R.mid + p.svg + BH.piaCount({ n: 3 + seg(f, four - 0.12, four + 0.16), t, x: 690, y: 1390, k: 205 }).svg + R.front + R.light);
};

// =====================================================================================================================================
// 14 RINGON, BRIDE14
// =====================================================================================================================================
F["14A"] = (q) => {
  const { t, s, u, mk } = q, a = mk("slide14"), b = mk("SLID"), R = CH.church("RINGON", { t: 1.2, flick: 1 });   // the candles stand still
  const br = PP.person("bride", { x: 930, y: -60, k: 600, yaw: -30, t, expr: "kind", hands: NOARMS, owner: "bride" }), pia = PP.person("pia", { x: 235, y: 660, k: 330, yaw: 34, t, owner: "pia", expr: "counts", look: [0.55, 0.85], idle: 0.2, blink: 0, legs: true, hands: NOARMS });
  const ru = tk(s, [[0, 0.12], [a, 0.16], [b, 0.86], [b + 0.3, 1]], (v) => v);
  return cam(lerp(1, 1.09, sm(u)), [500, 1000], R.back + R.mid + br.svg + pia.svg + scrim(0.16, M.stoneD) + glow(480, 1010, 520, 0.24) + BH.ringOnWax({ u: ru, t, x: 640, y: 1080 }).svg + R.front + R.light);
};
F["14B"] = (q) => {
  const { t, f, u, mk } = q, sl = mk("smile14"), up = seg(f, sl - 0.18, sl + 0.1), R = CH.church("BRIDE14", { t });
  const b = P("bride", "BRIDE14", { y: 890 - 7 * seg(f, sl, sl + 0.5) + 7 * seg(f, sl + 0.5, sl + 1.3), t, look: [lerp(-0.2, 0, up), lerp(0.95, 0, up)], pitch: lerp(8, -2, up), headYaw: lerp(-14, -4, up), roll: lerp(3, -3, seg(f, sl, sl + 1.4)), blink: 0, expr: ex(f, [[0, { name: "waits", ms: 0.2, open: 0.56, low: 0.02 }], [sl, "sweet", 0.7]]), hands: NOARMS, veilLen: 1.02 + 0.02 * hz(f, 0.5) });
  return cam(lerp(1, 1.1, sm(u)), [540, 890], R.back + R.mid + glow(540, 760, 760, 0.18 + 0.22 * seg(f, sl, sl + 0.8)) + b.svg + motes(t, 16, 9, 0.7) + R.front + R.light + glow(300, 980, 620, 0.12 + 0.1 * seg(f, sl, sl + 0.8)));
};

// =====================================================================================================================================
// 15 BEND
// =====================================================================================================================================
const RING2 = (w, glint = 0) => { let r = null; const mk = (h) => { const f = h.F[2], p = f.at(0.3); return r ?? (r = PR.ringHalves({ x: p[0], y: p[1], w: h.k * w, tilt: 70, spin: f.dir(0.3) + 90, glint })); }; return { pre: { 2: (h) => mk(h).far }, post: { 2: (h) => mk(h).near } }; };
F["15"] = (q) => {
  const { t, s, u, x, mk } = q, b = seg(s, mk("bend15") - 0.06, mk("bend15") + 0.58), n = mk("near15"), hot = seg(s, n, n + 0.8), R = CH.church("BEND", { t });
  const C = R.at.candle, hk = 160, h = BH.drawHand({ x: 838, y: 1166 + 2 * hz(t, 0.4), k: hk, ang: 131, hand: "L", view: "back", pose: { c: [20, 16, 6, 16], p: [26, 22, 8, 18], a: [22, 11, -4, -28], th: [[-.1, .62, .1], [.14, .96, .16]], grip: [.4, 0, 0] }, gap: true, wax: true, waxTone: lerp(0.9, 1, hot), lt: -1, fdir: 146, ...RING2(0.34, pulse(s, 0.4, 0.5)) });
  const w = V.BEND.who, br = P("bride", "BEND", { x: lerp(812, w.bride.x - 20, b), y: lerp(664, w.bride.y, b), roll: lerp(2, 14, b), bow: lerp(-20, 0, b), pose: "bendWhisper", t, talk: x.talk("L18", t), expr: "kind", look: [-0.7, 0.55], hands: { R: { at: [1290, 1150], z: 0.6, pose: "relax", aim: [0.3, 0.9, 0.2], palm: "down" }, L: { free: true } } });
  const pia = P("pia", "BEND", { pose: "near", t, expr: ex(s, [[0, "stiff"], [n - 0.1, "sideEye", 0.2], [n + 0.55, "shock", 0.35]]), look: tk(s, [[0, [0.6, -0.6]], [n, [0.6, -0.6]], [n + 0.18, [0.95, 0.35]]]), headYaw: tk(s, [[n, 46], [n + 0.4, 56]]) });
  return cam(lerp(1, 1.12, sm(u)), [660, 1080], R.back + pia.svg + br.front + br.hands + R.mid + h.svg + BH.sleeveArt({ who: "bride", from: [h.at.wrist[0] + 0.24 * hk, h.at.wrist[1] - 0.16 * hk], dir: -34, k: hk }) + tongue(C[0], C[1] - 4, 0.35 + 0.75 * hot, t) + glow(C[0], C[1] - 60, 200 + 60 * hot, 0.12 + 0.14 * hot) + R.front + R.light);
};
// the flame that licks up at the finger. a = its height, 1 = 130 px
function tongue(x, y, a, t) { const h = 130 * a, w = 26 + 10 * a, f = 7 * hz(t, 3.1) + 4 * hz(t, 5.3, 1), d = (k, dy) => `M${r1(x + f * k)} ${r1(y - h * k + dy)}C${r1(x + w * 0.5 * k + f * 0.4)} ${r1(y - h * 0.55 * k)} ${r1(x + w * k)} ${r1(y - 18 * k)} ${r1(x)} ${r1(y + 10)}C${r1(x - w * k)} ${r1(y - 18 * k)} ${r1(x - w * 0.55 * k + f * 0.4)} ${r1(y - h * 0.5 * k)} ${r1(x + f * k)} ${r1(y - h * k + dy)}Z`; return `<path d="${d(1, 0)}" fill="${E.flame}" stroke="${INK}" stroke-width="3.5"/><path d="${d(0.62, 0)}" fill="${E.flameL}"/>`; }

// =====================================================================================================================================
// 16 SHOE, WAX, ROLL
// =====================================================================================================================================
// what lies on the church floor: petals of her wreath, old wax, the hem of her dress
const petal = (x, y, k, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-k} 0C${r1(-0.7 * k)} ${r1(-0.95 * k)} ${r1(0.4 * k)} ${r1(-1.0 * k)} ${r1(0.95 * k)} ${r1(-0.42 * k)}Q${r1(0.72 * k)} ${r1(-0.14 * k)} ${k} ${r1(0.2 * k)}C${r1(0.5 * k)} ${r1(0.72 * k)} ${r1(-0.6 * k)} ${r1(0.7 * k)} ${-k} 0Z" fill="${M.linenL ?? M.linen}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M${r1(-0.72 * k)} 0Q${r1(-0.1 * k)} ${r1(-0.3 * k)} ${r1(0.5 * k)} ${r1(-0.36 * k)}M${r1(-0.6 * k)} ${r1(0.08 * k)}Q0 ${r1(0.12 * k)} ${r1(0.5 * k)} ${r1(0.16 * k)}" stroke="${M.linenS}" stroke-width="3.5" fill="none"/></g>`;
const coin = (x, y, k) => BH.waxDrop({ x, y, k, u: 1 }).svg;
// the corner of a kneeler: a dark wooden foot board, a worn red cushion on it
const kneeler = () => `<path d="M560 1590L640 1478H1000V1700H560Z" fill="${INK}" opacity=".35" transform="translate(-26 14)"/><path d="M600 1500H1000V1700H600Z" fill="${M.wood}" stroke="${INK}" stroke-width="8"/><path d="M620 1548Q740 1536 1000 1550M640 1580Q760 1570 1000 1584" stroke="${M.woodD}" stroke-width="6" fill="none"/><path d="M612 1500Q590 1470 616 1442Q640 1412 720 1412H1000V1504H640Q622 1508 612 1500Z" fill="${M.curt ?? M.scarf}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M616 1488Q700 1470 1000 1478V1500H640Z" fill="${M.curtD}"/><path d="M650 1440Q700 1430 800 1432" stroke="${M.scarfL}" stroke-width="7" stroke-linecap="round" fill="none"/>`;
const skirtHem = (y, k) => { const p = (a, b) => `${r1(540 + a * k)} ${r1(y + b * k)}`; let folds = ""; for (const [a, b] of [[-3.4, -3.1], [-1.9, -2.2], [-0.5, -0.3], [0.9, 1.3], [2.3, 2.2], [3.6, 3.9]]) folds += `<path d="M${p(a * 0.8, -6)}Q${p(a * 0.95, -2)} ${p(b, -0.3)}" fill="none" stroke="${M.tealS}" stroke-width="22"/><path d="M${p(a * 0.8 + 0.3, -6)}Q${p(a * 0.95 + 0.3, -2)} ${p(b + 0.28, -0.5)}" fill="none" stroke="${M.tealL}" stroke-width="7" opacity=".7"/>`; return `<path d="M${p(-6, -7)}H${r1(540 + 6 * k)}V${r1(y - 0.4 * k)}Q${p(4.6, 0.3)} ${p(3.4, -0.1)}T${p(1.2, 0.05)}T${p(-1.2, 0)}T${p(-3.5, -0.05)}T${p(-6, -0.3)}Z" fill="${M.teal}" stroke="${INK}" stroke-width="9"/>${folds}`; };
F["16A"] = (q) => {
  const { t, s, u, mk } = q, R = CH.church("SHOE", { t }), [A, B] = V.SHOE.shoes, d = [mk("drip", 0), mk("drip", 1)], X = [V.SHOE.drop[0], 330], flinch = 7 * pulse(s, d[0] + 0.02, 0.25, 0.04) + 9 * pulse(s, d[1] + 0.02, 0.25, 0.04);
  const drop = (i) => { const v = s < d[i] ? 0.4 * clamp((s - d[i] + 0.3) / 0.3) : 0.4 + 0.6 * clamp((s - d[i]) / 0.5); return BH.waxDrop({ x: X[i] + (i ? -22 : 14), y: A[1] - (i ? 62 : 96) - flinch, k: i ? 50 : 58, u: v, h: 760 }).svg; };
  const leg = (x, y) => `<path d="M${x - 62} ${y - 420}L${x - 58} ${y - 60}H${x + 58}L${x + 66} ${y - 420}Z" fill="${M.linen}" stroke="${INK}" stroke-width="8"/><path d="M${x + 14} ${y - 420}L${x + 16} ${y - 62}H${x + 54}L${x + 62} ${y - 420}Z" fill="${M.linenS}"/>`;
  return aim(lerp(1.62, 1.78, sm(u)), [500, 1130], [540, 1200], R.back + R.mid + coin(262, 1420, 34) + coin(330, 1466, 20) + petal(420, 1370, 30, -20) + petal(520, 1490, 26, 35) + petal(250, 1305, 22, 70) + kneeler() + `<ellipse cx="560" cy="1236" rx="420" ry="52" fill="${INK}" opacity=".35"/>` + leg(A[0] + 70, A[1]) + leg(B[0] - 50, B[1]) + BP.woodenShoe({ x: B[0], y: B[1], w: B[2], flip: true }) + G(BP.woodenShoe({ x: A[0], y: A[1], w: A[2] }), `translate(0 ${r1(-flinch)})`) + skirtHem(905 + 3 * hz(t, 0.7), 150) + drop(0) + drop(1) + R.front + R.light);
};
F["16B"] = (q) => {
  const { t, s, f, u, x, mk } = q, sag = mk("sag16"), fall = mk("FALL"), d3 = mk("drip", 2), R = CH.church("WAX", { t });
  const bend = tk(f, [[0, 0.06], [sag - 0.1, 0.16], [sag + 0.4, 0.8], [fall - 0.2, 1]]), warm = seg(f, -0.4, sag + 0.2), fl = f < fall ? 0.2 * seg(f, fall - 0.35, fall) : 0.2 + 0.8 * lin(f, fall, fall + 0.42);
  const H = BH.waxHand({ x: 596, y: 985, k: 285, warm, bend, fall: fl, t: t + 0.62, dir: 60, elbow: [1010, 1600], end: [1420, 1060] });
  const fr = P("friar", "WAX", { x: 304, y: 640, k: 158, t, expr: "satisfied", look: [0.6, 0.3] }), lu = P("luca", "WAX", { x: 98, y: 684, k: 196, pose: "stand", age: 0.7, t, expr: "still", look: [0.8, 0.2], blink: seg(f, sag + 0.25, sag + 0.42) });
  const br = P("bride", "WAX", { x: 884, y: 545, k: 350, pose: "openHand", t, expr: { name: "kind", open: lerp(0.8, 0.6, seg(f, sag - 0.05, sag + 0.2)) }, pitch: 12 * seg(f, sag - 0.05, sag + 0.35), look: tk(f, [[sag - 0.1, [-0.8, 0.5]], [sag + 0.12, [-0.75, 1]]]), roll: 6 + 3 * seg(f, sag, sag + 0.5), hands: { R: { free: true }, L: { at: [770, 1500], z: 0.2, pose: "relax", aim: [-0.1, 0.96, 0.2], palm: "down", over: false } } });
  const pia = P("pia", "WAX", { x: 158, y: 1250, k: 340, pose: "holdCandle", t, talk: x.talk("L19", t), expr: ex(f, [[0, "afraid"], [x.word("L19", 0) - x.f0 - 0.05, "shock", 0.15]]), look: [0.75, -0.85], y0: 0 });
  return cam(lerp(1, 1.07, sm(u)), [560, 960], R.back + fr.svg + lu.svg + R.mid + br.svg + glow(520, 1240, 420, 0.3) + H.svg + pia.svg + R.front + R.light);
};
F["16C"] = (q) => {
  const { t, f, u, mk } = q, a = mk("roll16", 0), b = mk("roll16", 1), R = CH.church("ROLL", { t }), v = V.ROLL, [sx, sy, sw] = v.shoe, r = BH.ringRoll({ u: lin(f, a, b + 0.06), to: [410, 1296], w: 190 }), W = BH.waxOnFloor({ u: 0.6 + 0.4 * u });
  const hem = `<path d="M-160 -200H470Q440 420 400 900Q360 960 250 940T40 960T-160 940Z" fill="${M.teal}" stroke="${INK}" stroke-width="9"/><path d="M90 -200Q110 500 70 930M260 -200Q290 420 250 925" stroke="${M.tealS}" stroke-width="24" fill="none"/><path d="M130 -200Q150 500 112 920M302 -200Q330 420 292 905" stroke="${M.tealL}" stroke-width="7" fill="none" opacity=".7"/>`;
  const leg = `<path d="M150 880L156 1270H280L300 880Z" fill="${M.linen}" stroke="${INK}" stroke-width="8"/><path d="M232 880L236 1268H276L294 880Z" fill="${M.linenS}"/>`;
  return aim(lerp(1.55, 1.8, sm(u)), [lerp(740, 330, sm(lin(f, a + 0.05, b - 0.1))), lerp(960, 1240, sm(lin(f, a + 0.05, b - 0.1)))], [540, 1060], R.back + R.mid + coin(560, 1090, 30) + coin(628, 1050, 18) + petal(720, 1200, 28, -25) + petal(500, 960, 24, 40) + petal(560, 1480, 30, 15) + petal(250, 1500, 26, -40) + `<ellipse cx="${sx + 10}" cy="${sy + 8}" rx="210" ry="34" fill="${INK}" opacity=".4"/>` + leg + BP.woodenShoe({ x: sx, y: sy, w: sw, wax: [[-0.1, 0.8, 0.16]] }) + hem + W.svg + r.svg + R.front + R.light);
};

// =====================================================================================================================================
// 17 GRAB, THUMBON
// =====================================================================================================================================
// she throws herself on it: a side crouch of the stock (kneel, bent far over), one arm stretched to the floor; then the head comes up, the ring in her fist
const DIVE = { x: [[0, 330], [0.2, 640], [0.36, 650], [0.52, 560]], y: [[0, 640], [0.2, 1010], [0.27, 1000], [0.36, 1004], [0.52, 850]], roll: [[0, 14], [0.12, 34], [0.2, 40], [0.36, 36], [0.52, 2]] };
F["17A"] = (q) => {
  const { t, s, u, mk } = q, g = mk("grab17"), o = g - 0.1, w = s - o, R = CH.church("GRAB", { t }), D = (k, v = w) => tk(v, DIVE[k]), K0 = 370, X = D("x"), Y = D("y"), hit = 0.2, up = seg(w, 0.36, 0.52), dive = seg(w, 0, hit), RP = [880, 1548];
  const slap = mixV([610, 1130], [RP[0] - 6, RP[1] - 6], lerp(clamp(w / hit), sm(w / hit), 0.5)), fist = [X + 215 * 1, Y + 540], near = mixV(slap, fist, up), far = mixV(mixV([X + 330, Y + 470], [760, 1650], dive), [X + 60, Y + 620], up), cl = seg(w, hit + 0.02, hit + 0.12);
  const ringIn = (p, k) => (cl < 0.5 ? "" : PR.ring({ x: p[0] + 0.16 * k, y: p[1] - 0.36 * k, w: 112, tilt: 44, spin: -24, glint: pulse(w, 0.44, 0.25) }));
  const p = P("pia", "GRAB", { x: X, y: Y, k: K0, yaw: lerp(66, 46, up), roll: D("roll"), pose: "kneel", low: tk(w, [[0, -0.7], [hit, 0.8], [0.36, 0.8], [0.52, 0.55]]), bow: tk(w, [[0, 30], [hit, 82], [0.36, 80], [0.52, 34]]), past: (T) => { const v = w - (t - T); return { x: D("x", v), y: D("y", v), roll: D("roll", v) }; }, t,
    hands: { L: { at: near, z: 1.0, pose: "spread", aim: mixV([0.8, 0.55, 0.2], [0.5, -0.8, 0.2], up), palm: up > 0.5 ? [0, 0, -1] : "down", to: "fist", u: cl, view: "back", held: ringIn }, R: { at: far, z: 0.2, pose: "cover", aim: mixV([0.8, 0.5, 0], [0.9, 0.2, 0.1], up), palm: "down", view: "back", over: false } },
    expr: ex(w, [[0, "shock"], [0.1, "brave", 0.12]]), look: mixV([0.7, 0.8], [0.7, -0.8], seg(w, 0.33, 0.42)), pitch: lerp(8, -12, up) });
  const cd = lin(w, -0.05, 0.6), cn = `<g transform="translate(${r1(620 + 250 * out3(cd))} ${r1(lerp(1560, 1768, out3(cd * 2)))}) rotate(${r1(lerp(40, 97, out3(cd * 1.8)) + 9 * Math.sin(cd * 9) * (1 - cd))})">${BP.candleHand({ x: 0, y: 0, h: 250, w: 58, flick: 0, t }).svg}</g>`, [dx, dy] = shake(w, hit, 12, 0.3);
  const dust = w > hit && w < hit + 0.3 ? [[-1, 0.2], [-0.6, 0.6], [0.7, 0.55], [1.1, 0.15]].map(([a, b], i) => { const v = (w - hit) / 0.3; return `<path d="M${r1(RP[0] + a * (60 + 60 * v))} ${r1(RP[1] + 20 - b * 60 * v)}l${r1(a * 46 * (1 - v))} ${r1(-b * 46 * (1 - v))}" stroke="${M.linenL ?? M.linen}" stroke-width="${8 - i}" stroke-linecap="round"/>`; }).join("") : "";
  return cam(lerp(1.08, 1.16, sm(u)), [640, 1500], R.back + R.mid + `<ellipse cx="${r1(X - 60)}" cy="1735" rx="430" ry="52" fill="${INK}" opacity=".4"/>` + (cl < 0.5 ? PR.ring({ x: RP[0], y: RP[1], w: 118, tilt: 62, spin: 6 }) : "") + p.svg + cn + dust + R.front + R.light, dx, dy);
};
F["17B"] = (q) => {
  const { t, f, u, mk } = q, h = mk("HISS"), R = CH.church("THUMBON", { t }), pu = tk(f, [[0, 0.12], [h * 0.45, 0.42], [h * 0.62, 0.44], [h - 0.12, 0.62], [h, 1]], sm), burn = f < h ? 0 : 0.03 + 0.97 * lin(f, h, h + 1.25) ** 0.9, [dx, dy] = shake(f, h, 8);
  return cam(lerp(1.1, 1.2, sm(u)), [600, 1080], R.back + R.mid + scrim(0.18 + 0.2 * burn, M.stoneD) + glow(560, 1150, 560, 0.2 + 0.25 * burn, burn > 0 ? E.hot : E.pool) + BH.thumbOn({ u: pu, burn, t }).svg + R.front + R.light, dx, dy);
};

// ---------------------------------------------------------------- the board's door
export const HAS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
export const CAPY = {};
export function draw(shot, t, x) {
  PP.resetIds(); const fr = x.framing ?? "", f0 = x.f0 ?? x.t0, f1 = x.f1 ?? x.t1, fn = F[`${shot}${fr}`]; if (!fn) return "";
  return fn({ t, x, s: x.s, f: t - f0, u: clamp((t - f0) / (f1 - f0)), mk: (n, i = 0) => x.mark(n, i) - f0 });
}

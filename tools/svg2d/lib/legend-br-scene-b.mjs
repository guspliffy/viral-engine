// The bowl of rings: SHOTS 13-21 (the room, the bride, the fist, the ring, the tear, the monster, the drag): the full pictures and their movement. Composer SB (Opus 5.6), 27 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, beast, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   x = the board's kit: s (seconds in the shot), d (its length), framing f0 f1, word(id, n), voEnd(id), talk(id, t), mark(name, i), marks(name). No board time and no shot length is typed below.
//   One function per framing takes a plain STATE (roomF, facesF, kneelF, monsterF, dragF); SHOT[n](t, x) moves it. stk(t, x) = the clock of every stroke.
// ===================================================================
import * as BR from "./legend-br-look.mjs";
import * as BP from "./legend-br-plan.mjs";
import * as PP from "./legend-br-people.mjs";
import * as BB from "./legend-br-beast.mjs";
import * as HO from "./legend-br-house.mjs";
import * as PR from "./legend-br-props.mjs";
const { M, E, INK, hash, mix } = BR, V = BP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a)), snap = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const ex = (s, K, d = 0.25) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; return i === 0 ? K[0][1] : { from: K[i - 1][1], to: K[i][1], u: sm((s - K[i][0]) / (K[i][2] ?? d)) }; };      // [[from second, expression, (blend)], ..]
const hz = (s, f, p = 0) => Math.sin(s * f * 6.2832 + p), pulse = (s, a, len, up = 0.05) => (s < a ? 0 : clamp((s - a) / up) * Math.exp(-Math.max(0, s - a - up) / len * 3));
const w = (x, id, n) => (x.word(id, n) ?? x.at(id) ?? x.t0) - x.t0, mk = (x, n, i = 0) => x.mark(n, i) - x.t0, f1 = (v) => (+v).toFixed(1);
const all = (x, n) => { const L = []; for (let i = 0; Number.isFinite(x.mark(n, i)); i++) L.push(x.mark(n, i)); return L; };
const shake = (s, a, px, len = 0.25) => { const h = s < a ? 0 : Math.max(0, 1 - (s - a) / len) ** 1.5 * px; return [h * Math.sin(s * 95), h * 0.8 * Math.cos(s * 81)]; };
// THE STROKE: on the mark the hand lies on the brow (0), .55 s over the hair (1), then it lifts and goes back slowly. year = the gold that runs up her arm. n = how many strokes are done, soft
const STK = 0.6;
const stk = (t, x) => { const L = all(x, "stroke"); let i = -1; while (i + 1 < L.length && L[i + 1] <= t) i++; const a = L[i], b = L[i + 1] ?? 1e9, n = L.reduce((q, m) => q + sm((t - m) / STK), 0); if (a === undefined) return { u: 0, year: 0, a: 0, n }; const q = t - a, back = Math.min(0.75, b - a - STK); return { u: q < STK ? sm(q / STK) : 1 - sm((q - STK) / Math.max(0.12, back)), year: clamp(q / 0.7), a: clamp(q / 0.08) * (1 - sm((q - 0.75) / 0.4)), n, q }; };

// ---------------------------------------------------------------- picture
const G = (s, tr) => `<g transform="${tr}">${s}</g>`, cam = (z, at, s, dx = 0, dy = 0) => G(s, BP.push(z, at, dx, dy)), aim = (z, from, to, s, dx = 0, dy = 0) => G(s, `translate(${f1(to[0] - z * from[0] + dx)} ${f1(to[1] - z * from[1] + dy)}) scale(${z.toFixed(4)})`);
const scrim = (a, c = E.black) => (a < 0.01 ? "" : `<rect x="-200" y="-200" width="1500" height="2400" fill="${c}" opacity="${a.toFixed(3)}"/>`);
const warm = (x, y, r, a, c = E.pool) => { if (a < 0.01) return ""; const id = BR.uid("sb"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a.toFixed(3)}"/><stop offset=".5" stop-color="${c}" stop-opacity="${(a * 0.38).toFixed(3)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const motes = (t, n = 14, seed = 1, a = 0.5) => { let s = ""; for (let i = 0; i < n; i++) { const u = (hash(seed + i * 3.1) + t * (0.02 + 0.03 * hash(i + seed))) % 1, f = Math.min(1, u * 5, (1 - u) * 5); s += `<circle cx="${f1(1080 * hash(seed + i * 7.7) + 18 * Math.sin(t * 0.7 + i))}" cy="${f1(lerp(1500, 250, u))}" r="${f1(1.8 + 2.4 * hash(i * 5 + seed))}" fill="${E.flameL}" opacity="${(a * f * (0.4 + 0.6 * hash(i * 9 + seed))).toFixed(2)}"/>`; } return s; };
const flick = (t) => 1 + 0.06 * hz(t, 2.3) + 0.04 * hz(t, 5.1, 1);
const P = (who, o) => PP.person(who, o);
const SHOT = {};

// =====================================================================================================================================
// 13 ROOM: the curtain flies aside
// =====================================================================================================================================
// her arms (13-15): the stroking hand comes up from a soft low elbow beside his head, the other lies far out on his shoulder, elbow away. His hands: quiet in his lap; the right one on the screen goes to his heart with `fist`
// =====================================================================================================================================
const herArms = (m, s = 0, o = {}) => ({ L: { touch: "matteo", at: [m.x + lerp(0.06, 0.44, sm(s)) * m.k, m.y + lerp(-0.62, -0.46, s * s) * m.k], pole: [1, 0.72, 0.3], aim: [-0.92, lerp(-0.25, 0.05, sm(s)), 0.2], ...o.L }, R: { at: [m.x + 0.98 * m.k, m.y + 0.86 * m.k], z: 0.75, pose: "rest", aim: [-0.55, 0.75, 0.3], pole: [1, 0.45, -0.2], palm: "down", curl: 0.4, spread: 0.35, ...o.R } });
const inLap = (m, f = 0) => ({ L: { at: [m.x - 0.42 * m.k, m.y + 2.2 * m.k], z: 1.15, pose: "rest", aim: [0.62, 0.7, 0.35], palm: "down", pole: [-0.9, 0.5, 0] }, R: { at: [m.x + lerp(0.36, 0.38, f) * m.k, m.y + lerp(2.12, 1.18, f) * m.k], z: lerp(1.25, 1.1, f), pose: "rest", to: "fist", u: f, aim: mixV([-0.66, 0.66, 0.35], [-0.25, -0.85, 0.35], f), palm: mixV([0, -1, 0.1], [0, 0, 1], f), pole: [0.9, 0.5, 0] } });
function roomF(q) {
  const v = V.ROOM, t = q.t, H = HO.house("ROOM", { t, flick: flick(t), curtainEnd: q.open });
  const m0 = { ...v.who.matteo, roll: q.mroll ?? 0 }, b = P("bride", { ...v.who.bride, t, pose: "standBehind", on: m0, stroke: q.stroke ?? 0, idle: 0, blink: 0, hands: herArms(m0, q.stroke ?? 0), ...q.bride }), m = P("matteo", { ...m0, t, pose: "chair", age: 0.3, expr: "happy", hands: inLap(m0), ...q.matteo });
  const c = q.back === false ? "" : P("caterina", { ...v.who.caterinaBack, t, pose: "behindNear", wet: 1, ...q.cat }).svg;
  const lit = sm((q.open - 0.1) / 0.7), ch = PR.armchair({ x: v.chair[0], y: v.chair[1], w: v.chair[2], view: "front" }).front, two = H.front.startsWith(ch);      // H.front = chair arms + the flying curtain: people's hands lie between them
  return H.back + H.mid + b.front + m.front + (two ? ch : "") + m.hands + b.hands + `<g transform="translate(0 -20) scale(1 1.2)">${two ? H.front.slice(ch.length) : H.front}</g>` + H.light + warm(560, 760, 900, 0.16 * lit) + c;
}
// her own colours in the dark of the corridor: a cold veil over the whole picture that the warm light burns away
SHOT[13] = (t, x) => {
  const s = x.s, op = clamp((s - mk(x, "curtain")) / 0.7), asked = w(x, "L12", "asked");
  if (x.framing === "A") {
    const u = s / (x.f1 - x.t0), lit = seg(s, mk(x, "curtain") + 0.1, mk(x, "curtain") + 0.5);
    return cam(lerp(1, 1.05, sm(u)), [640, 760], roomF({ t, open: op, mroll: 2 * hz(s, 0.4), stroke: 0,
      matteo: { look: [0.35, -0.1], roll: 3 + 1.5 * hz(s, 0.45) },
      bride: { talk: x.talk("L12", t), expr: ex(s, [[0, "calm"], [asked - 0.1, "kind", 0.4]]), look: tk(s, [[asked - 0.2, [-0.6, 0.9]], [asked + 0.12, [0, 0.05]]]), pitch: tk(s, [[asked - 0.15, 12], [asked + 0.3, 0]]), headYaw: tk(s, [[asked - 0.1, -26], [asked + 0.35, -6]]) },
      cat: { x: 100 - 14 * seg(s, 0.15, 0.7), y: 830 - 10 * pulse(s, 0.25, 0.8, 0.15), rim: lit > 0.02 ? mix(M.cloakS, E.rimWarm, lit) : undefined, shake: 0.5 * pulse(s, 0.3, 1.5, 0.2) } })) + scrim(0.42 * (1 - lit), M.stoneD);
  }
  const u = (t - x.f0) / (x.f1 - x.f0), z = lerp(1.45, 1.58, sm(u)), sl = mk(x, "smile13");
  return aim(z, [730, 610], [600, lerp(765, 775, u)], roomF({ t, open: 1, back: false, stroke: 0, matteo: { look: [0.5, -0.5], roll: 3 + 2 * hz(s, 0.4), pitch: -4 },
    bride: { talk: x.talk("L12", t), yaw: -10, headYaw: lerp(-8, -2, sm(u)), roll: tk(s, [[1.5, 0], [3.4, 5]]), look: [0, 0.02], expr: ex(s, [[0, "kind"], [sl, { name: "kind", ms: 1.65, mw: 1.85, open: 1.05, low: -0.03 }, 0.75]]) } }));
};

// =====================================================================================================================================
// 14, 15 FACES: the same woman twice
// =====================================================================================================================================
function facesF(q) {
  const v = V.FACES, t = q.t, H = HO.house("FACES", { t, flick: flick(t) }), m0 = { ...v.who.matteo, ...q.at };
  const b = P("bride", { ...v.who.bride, t, pose: "standBehind", on: { x: m0.x, y: m0.y, k: m0.k }, idle: 0, blink: 0, hands: herArms(m0, q.bride.stroke ?? 0), ...q.bride }), m = P("matteo", { ...m0, t, pose: "chair", hands: inLap(m0, q.matteo.fist ?? 0), ...q.matteo });
  const c = P("caterina", { ...v.who.caterina, t, pose: "holdOut", wet: 1, ...q.cat, hands: { L: { held: (p, k) => PR.ring({ x: p[0] + 0.06 * k, y: p[1] - 0.1 * k, w: 0.32 * k, tilt: 58, glint: q.glint ?? 0 }) } } });
  return H.back + H.mid + b.front + m.front + H.front + m.hands + b.hands + warm(b.at.handL?.[0] ?? 600, b.at.handL?.[1] ?? 830, 230, 0.34 * (q.bride.yearA ?? 0), E.year) + c.front + c.hands + H.light;
}
SHOT[14] = (t, x) => {
  const s = x.s, k = stk(t, x), a = mk(x, "stroke"), n = clamp(k.n);
  return cam(lerp(1.0, 1.06, sm(s / x.d)), [520, 760], facesF({ t, at: { roll: -8 + 13 * seg(s, a + 0.05, a + 0.7), x: 520 + 14 * seg(s, a, a + 0.7) },
    bride: { stroke: k.u, year: k.year, yearA: k.a, expr: "kind", look: [-0.85, 0.05], roll: 6 + 1.5 * seg(s, a, a + 0.8) },
    matteo: { age: lerp(0.3, 0.42, n), white: lerp(0.15, 0.5, n), fist: 0, expr: ex(s, [[0, "happy"], [a, "bliss", 0.4]]), look: [0.4, -0.7], pitch: -10 },
    cat: { u: 0.5, expr: ex(s, [[0, "listen"], [a + 0.2, "dread", 0.4]]), look: tk(s, [[0, [0.9, -0.05]], [a + 0.15, [0.9, -0.05]], [a + 0.35, [0.7, 0.55]], [a + 1.05, [0.7, 0.6]], [a + 1.25, [0.9, -0.05]]]), roll: tk(s, [[a + 0.15, 0], [a + 0.5, 3], [a + 1.05, 3], [a + 1.4, -1]]), shake: 0.25 } }));
};
SHOT[15] = (t, x) => {
  const s = x.s, k = stk(t, x), of = mk(x, "offer15"), fi = mk(x, "fist15"), she = w(x, "L13", "She"), dont = w(x, "L13", 0), a = mk(x, "stroke", 1), n = clamp(k.n - 1);
  const o = seg(s, of, of + 0.45), f = seg(s, fi, fi + 0.4);
  return cam(lerp(1.12, 1.17, sm(s / x.d)), [530, 1060], facesF({ t, glint: pulse(s, of + 0.35, 0.8, 0.1), at: { roll: tk(s, [[0, 5], [of + 0.4, -5], [she, -7], [she + 0.4, 3], [a, 3], [a + 0.6, 7]]) },
    bride: { stroke: k.u, year: k.year, yearA: k.a, expr: "kind", look: tk(s, [[0, [-0.85, 0.05]], [she - 0.1, [-0.85, 0.05]], [she + 0.2, [-0.55, 0.85]]]), roll: 6 },
    matteo: { age: lerp(0.42, 0.55, n), white: lerp(0.5, 0.8, n), fist: f, talk: x.talk("L13", t), expr: ex(s, [[0, "bliss"], [of + 0.15, "tempted", 0.3], [fi, "refuse", 0.25], [she, "happy", 0.35]]), look: tk(s, [[of, [0.4, -0.7]], [of + 0.25, [-0.55, 0.95]], [dont, [-0.4, 0.9]], [she - 0.1, [-0.2, 0.6]], [she + 0.2, [0.55, -0.85]]]), pitch: tk(s, [[of, -8], [of + 0.4, 10], [she, 8], [she + 0.45, -14]]) },
    cat: { u: 0.5 + 0.5 * o, y: 690 + 8 * seg(s, she + 0.3, she + 1), expr: ex(s, [[0, "dread"], [of, "plead", 0.35], [she + 0.35, "tired", 0.4], [she + 1.2, "plead", 0.4]]), blink: seg(s, she + 0.32, she + 0.44) * (1 - seg(s, she + 0.95, she + 1.15)), look: tk(s, [[of, [0.8, 0.2]], [of + 0.2, [0.7, 0.75]], [she + 0.3, [0.75, 0.6]], [she + 1.1, [0.85, 0.4]]]), roll: tk(s, [[0, -1], [of + 0.3, 5], [she + 0.25, 5], [she + 0.6, -5]]), headYaw: tk(s, [[she + 0.25, 42], [she + 0.6, 30], [she + 1.2, 36]]) } }));
};

// =====================================================================================================================================
// 16 FIST: she fights his fist; every stroke makes it older
// =====================================================================================================================================
const ageF = (n) => tk(n, [[2, 0.55], [3, 0.66], [4, 0.77], [5, 0.88]], (u) => u);
const herStroke = (q, k, o = {}) => { const [hx, hy, hw] = q.hand, h = BB.paleHand({ x: hx, y: hy, w: hw, dir: q.dir, from: q.from, sleeve: "bride", curl: q.curl ?? 0.36, spread: 0.35, flip: -1, bend: 0.12, elbowSide: -1, ...o }); return h.svg + (k.a > 0.02 ? BB.yearLight({ path: h.at.vein, u: clamp(k.q / 0.95), k: hw, t: q.t, len: 0.7, forks: 3 }) : ""); };
SHOT[16] = (t, x) => {
  const s = x.s, k = stk(t, x), [a, b] = [x.mark("pry16", 0) - x.t0, x.mark("pry16", 1) - x.t0], H = HO.house("FIST", { t, flick: flick(t) }), v = V.FIST;
  if (x.framing === "A") {
    // three things only: his fist, her two hands. At each `pry16` one finger comes up in her grip, trembles there, and closes again
    const u = s / (x.f1 - x.t0), up = (q) => seg(s, q + 0.02, q + 0.26) * (1 - seg(s, q + 0.42, q + 0.62)), p1 = up(a), p2 = up(b), pr = Math.max(p1, p2), gl = k.a, fx = 610, fy = 985, fk = 330, age = ageF(k.n);
    const F = PP.fistPry({ x: fx, y: fy, k: fk, age, lift: [p1 * (0.92 + 0.08 * hz(s, 7)) + p2 * (0.6 + 0.06 * hz(s, 7)), 0, 0, 0], t, strain: 0.4 + pr, tone: lerp(0.12, 0.32, clamp(k.n - 2)) });
    const gold = (k.q ?? 9) < 0.75 ? BB.yearLight({ path: [[fx - 130, fy - 70], [fx + 60, fy - 60], [fx + 220, fy + 6], [fx + 330, fy + 14], [fx + 480, fy + 40], [fx + 640, fy + 60]], u: clamp(k.q / 0.7), k: 230, t, len: 0.6, forks: 2 }) : "";
    return cam(lerp(1.1, 1.2, sm(u)), [fx - 40, fy], H.back + H.mid + H.front + scrim(0.28, M.stoneD) + warm(fx, fy, 640, 0.14 + 0.26 * gl, E.year) + F.svg + gold + H.light);
  }
  const u = (t - x.f0) / (x.f1 - x.f0), sB = t - x.f0, m = v.who.matteo, lean = 6 * k.u, hx = lerp(500, 690, k.u), hy = lerp(735, 700, k.u) - 14 * Math.sin(Math.PI * k.u);
  const M1 = P("matteo", { ...m, x: m.x + lean, roll: -6 + 7 * k.u, t, pose: "chair", legs: false, age: ageF(k.n), white: lerp(0.8, 1, clamp(k.n - 4)), expr: { name: "bliss", mo: 0.02 }, look: [0.6, -0.8], pitch: -8, hands: { L: { at: [150, 2060], pose: "rest" }, R: { at: [930, 2060], pose: "rest" } } }), her = PP.chinHand({ x: 235 - 6 * hz(sB, 1.2), y: 1560 + 10 * hz(sB, 0.9), k: 215, u: 1 });
  return cam(lerp(1.12, 1.2, sm(u)), [540, 860], H.back + H.mid + M1.front + warm(hx, hy, 380, 0.36 * k.a, E.year) + herStroke({ t, hand: [hx, hy, 215], dir: lerp(188, 172, k.u), from: [1190, 420], curl: lerp(0.3, 0.42, k.u) }, k, { skin: 0.85 }) + her.svg + H.front + H.light);
};

// =====================================================================================================================================
// 17, 18A KNEEL: his old face in both hands
// =====================================================================================================================================
function kneelF(q) {
  const v = V.KNEEL, t = q.t, H = HO.house("KNEEL", { t, flick: flick(t) }), mw = { ...v.who.matteo }, cw = { ...v.who.caterina };
  const b = P("bride", { x: 975, y: -190, k: 400, yaw: -28, roll: 6, t, pose: "standBehind", on: { x: mw.x + 10, y: mw.y, k: mw.k }, stroke: 0.55, idle: 0, blink: 0, expr: "kind", look: [-0.7, 0.8], hands: { L: { touch: "matteo" }, R: { at: [1290, 760], pose: "relax", aim: [0.2, 0.9, 0.2], palm: "down" } } });
  const m = P("matteo", { ...mw, t, pose: "chair", headYaw: -44, age: 0.9, ring: false, hands: { L: { at: [600, 1720], z: 1.2, pose: "rest", aim: [0.6, 0.7, 0.35], palm: "down", pole: [-0.9, 0.5, 0] }, R: { at: [900, 1700], z: 1.2, pose: "rest", aim: [-0.66, 0.62, 0.35], palm: "down", pole: [0.9, 0.5, 0] } }, ...q.matteo }), hu = q.hands ?? 1, L0 = [500, 1290], R0 = [530, 1240], L1 = [812, 992], R1 = [660, 1086];
  const c = P("caterina", { ...cw, t, pose: "kneelHold", headYaw: 58, wet: 1, ...q.cat, hands: { L: { touch: "matteo", at: mixV(L0, L1, hu), pose: "chin", aim: [0.42, -0.9, 0.1] }, R: { touch: "matteo", at: mixV(R0, R1, hu), pose: "chin", aim: [0.6, -0.78, 0], over: false } } });
  return H.back + b.front + H.mid + m.front + b.hands + m.hands + H.front + c.svg + H.light;
}
SHOT[17] = (t, x) => {
  const s = x.s, kn = mk(x, "kneel17"), d = seg(s, kn, kn + 0.7), look = w(x, "L14", "look"), vo = x.voEnd("L14") - x.t0;
  return cam(lerp(1, 1.05, sm(s / x.d)), [600, 900], kneelF({ t, hands: seg(s, kn + 0.35, kn + 0.95),
    cat: { y: lerp(760, 960, d) + 10 * pulse(s, kn + 0.65, 0.5, 0.08), x: 330 - 20 * (1 - d), roll: tk(s, [[0, 6], [0.7, -4], [1.1, -8]]), talk: x.talk("L14", t), expr: ex(s, [[0, "tired"], [kn + 0.5, "plead", 0.4], [look - 0.1, "tender", 0.35]]), look: [0.8, tk(s, [[0, 0.7], [0.8, -0.25]])], shake: 0.3 * (1 - d) },
    matteo: { expr: ex(s, [[0, "bliss"], [look, "lost", 0.35]]), look: tk(s, [[look, [0.55, -0.95]], [look + 0.12, [0.1, -0.6]], [look + 0.26, [0.45, -0.9]], [vo + 0.02, [0.0, -0.55]], [vo + 0.2, [0.3, -0.8]]]), roll: 10 - 3 * seg(s, kn + 0.7, kn + 1.1), pitch: -8 } }));
};
SHOT[18] = (t, x) => {
  const s = x.s, v = V.RINGON;
  if (x.framing === "A") {
    const l = mk(x, "look18"), k = seg(s, l, l + 0.24);
    return cam(lerp(1.12, 1.2, sm(s / (x.f1 - x.t0))), [560, 880], kneelF({ t, hands: 1, cat: { roll: -8, expr: ex(s, [[0, "tender"], [l + 0.35, "plead", 0.35]]), look: [0.8, -0.2] },
      matteo: { roll: lerp(7, 3, k), pitch: tk(s, [[l, -8], [l + 0.4, 4]]), look: tk(s, [[0, [0.3, -0.8]], [l, [0.3, -0.8]], [l + 0.2, [-0.75, 0.2]]]), expr: ex(s, [[0, "lost"], [l + 0.18, "sees", 0.45]]) } }));
  }
  const q = t - x.f0, op = x.mark("open18") - x.f0, cl = x.mark("CLICK") - x.f0, H = HO.house("RINGON", { t, flick: flick(t) }), tr = 1 - sm((q - cl) / 0.1);
  const u = q < op + 0.32 ? 0.35 * sm((q - op) / 0.32) : q < cl ? 0.35 + 0.55 * tk(q, [[op + 0.32, 0], [cl - 0.26, 0.72], [cl - 0.12, 0.74], [cl, 1]]) : 0.9 + 0.1 * clamp((q - cl) / 0.42);
  const [hx, hy, hk] = v.mhand, jit = 3 * hz(q, 7) * tr * (0.4 + 0.6 * (1 - seg(q, op, op + 0.4))), R = PP.ringOn({ x: hx, y: hy + jit, k: hk, chand: v.chand, u, age: 0.95 });
  // the last thread of gold still runs away up his arm; at the click it stops dead and goes out
  const run = [[hx - 210, hy + 10], [hx - 60, hy + 20], [hx + 90, hy - 6], [hx + 240, hy - 22], [hx + 420, hy - 40], [1200, hy - 70]], st = Math.min(q, cl) / cl, out = 1 - sm((q - cl) / 0.16);
  const zc = [560, 1080], [dx, dy] = shake(q, cl, 5, 0.18);
  return cam(lerp(1.22, 1.32, sm(q / (x.f1 - x.f0))), zc, H.back + H.mid + H.front + warm(520, 1050, 640, 0.2) + R.svg + (out > 0.01 ? `<g opacity="${out.toFixed(2)}">${BB.yearLight({ path: run, u: 0.12 + 0.6 * st, k: 260, t: Math.min(t, x.mark("CLICK")), len: 0.5, forks: 3 })}</g>` : "") + warm(R.at.ring[0], R.at.ring[1], 260, 0.55 * pulse(q, cl, 0.5, 0.03), E.year) + H.light, dx, dy);
};

// =====================================================================================================================================
// 19 TEAR
// =====================================================================================================================================
SHOT[19] = (t, x) => {
  const s = x.s, sk = mk(x, "smoke19"), lk = mk(x, "lookUp19"), te = mk(x, "tear19"), sc = mk(x, "scream"), v = V.TEAR, H = HO.house("TEAR", { t, flick: flick(t) });
  const u = tk(s, [[0, 0], [lk, 0.05], [lk + 0.28, 0.26], [te, 0.3], [sc - 0.04, 0.63], [sc + 0.14, 0.84], [sc + 0.5, 1]], (q) => q), away = seg(s, sk + 0.28, sk + 0.75);
  const q = BB.tear({ u, t: s, smokeHand: clamp((s - sk) / 1.5), hand: [v.bhand[0] - 60 * away, v.bhand[1] - 90 * away + 6 * hz(s, 1.1) * away, v.bhand[2]], skin: 0.85 * (1 - seg(s, sk + 0.05, sk + 0.7)) }), [dx, dy] = shake(s, sc, 14, 0.55), low = seg(s, sk + 0.9, lk + 0.75);
  const sh = `<path d="M-160 2060V1652Q40 1548 ${f1(300)} ${f1(1590)}Q540 1640 600 2060z" fill="${M.ochre}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/><path d="M-160 1800Q120 1690 330 1700Q500 1716 590 2060H-160z" fill="${M.ochreS}" opacity=".8"/>` + [0, 1, 2, 3].map((i) => `<path d="M${40 + i * 120} ${1606 + 8 * i}Q${10 + i * 125} 1760 ${20 + i * 135} 2000" fill="none" stroke="${M.ochreP}" stroke-width="13" stroke-linecap="round"/>`).join("") + `<path d="M-60 1640Q90 1572 280 1604" fill="none" stroke="${M.ochreL}" stroke-width="9" stroke-linecap="round"/>`;
  void low; const z = s < sc ? lerp(1, 1.07, sm(s / sc)) : lerp(1.07, 1.16, snap(s, sc, sc + 0.8));
  return cam(z, [540, 960], H.back + H.mid + q.back + q.front + sh + q.hand + H.front + H.light, dx, dy);
};

// =====================================================================================================================================
// 20 MONSTER
// =====================================================================================================================================
// the light in her throat falls on his white hair
const LOglow = ([x, y], a) => warm(x - 30, y + 60, 250, 0.3 + 0.3 * a, M.throatL);
const ROOM20 = [0.9, [560, 1900]];      // room and people a little smaller than the plan: a hand's width of air between man and hands
function monsterF(q) {
  const v = V.MONSTER.who, t = q.t, g = (s) => cam(ROOM20[0], ROOM20[1], s), H = HO.house("MONSTER", { t }), b = BB.beast({ t, style: "loom", ...q.beast });
  // his LEFT hand with the ring lies in both of hers: her right one under it, her left one over the wrist
  const m = P("matteo", { ...v.matteo, t, pose: "chair", age: 1, ring: true, rim: E.rimWarm, split: true, ...q.matteo, hands: { R: { at: [446, 1524], z: 1.45, pose: "flat", aim: [-0.97, 0.22, 0.12], palm: [0, 0.75, 0.65], spread: 0.3 } } });
  const c = P("caterina", { ...v.caterina, t, pose: "kneelHold", hold: "hand", wet: 1, rim: E.rimWarm, split: true, ...q.cat, hands: { L: { at: [414, 1486], z: 1.2, pose: "relax", aim: [0.9, 0.42, 0.15], palm: [0.2, 0.7, 0.6], curl: 0.3 }, R: { at: [446, 1580], z: 1.05, pose: "relax", aim: [0.98, -0.1, 0.2], palm: "up", curl: 0.3 } } });
  const th = LOglow(b.at.jaw, q.beast?.talk ?? 0);
  return g(H.back) + scrim(0.2) + b.back + g(H.mid + m.front + H.front + m.by.L) + th + b.front + g(c.front + c.by.R + c.by.L + m.by.R + H.light);
}
SHOT[20] = (t, x) => {
  const s = x.s, r0 = mk(x, "rise20"), al = w(x, "L15", "always"), vo = x.voEnd("L15") - x.t0, tl = x.talk("L15", t);
  return cam(lerp(1, 1.06, sm(s / x.d)), [560, 720], monsterF({ t: s,
    beast: { rise: seg(s, r0 - 0.35, r0 + 1.15), near: seg(s, 0.55, 1.7), arms: seg(s, 0.2, 2.3), talk: tl, look: tk(s, [[0.8, [0, 0.5]], [1.3, [-0.2, 0.7]], [al - 0.2, [-0.2, 0.7]], [al + 0.1, [-0.75, 0.75]]]), roll: 9 - 3 * seg(s, 0.4, 1.4) + 9 * seg(s, al - 0.05, al + 0.65) + 1.2 * hz(s, 0.2) },
    matteo: { expr: ex(s, [[0, "lost"], [0.4, "dread", 0.5], [vo, "lost", 0.5]]), look: tk(s, [[0.3, [-0.4, 0.3]], [0.7, [0, -0.95]], [2.2, [0, -0.95]], [2.6, [-0.7, 0.35]]]), pitch: tk(s, [[0.3, 4], [1, -8], [2.2, -8], [2.8, 2]]), roll: tk(s, [[2.2, -10], [2.9, -5]]), shake: 0.4 },
    cat: { expr: ex(s, [[0, "shock"], [0.9, "dread", 0.5], [al, "fierce", 0.6]]), look: tk(s, [[0.2, [0.5, -0.9]], [0.9, [0.5, -0.9]], [1.2, [0.85, -0.45]]]), roll: tk(s, [[0.2, -18], [1.1, -10]]), shake: 0.3 } }));
};

// =====================================================================================================================================
// 21 DRAG
// =====================================================================================================================================
// the far head: dark hair, the long torn mouth, the bride's face hanging beside it, all of it dim
const far21 = (x, y, k, sw) => { const p = (a, b) => `${f1(x + a * k)} ${f1(y + b * k)}`, h = (q) => `M${p(0.02, -0.52)}Q${p(q * 0.42, -0.5)} ${p(q * 0.42, 0)}Q${p(q * 0.44, 0.7)} ${p(q * 0.5 + sw / k, 1.5)}L${p(q * 0.36 + sw / k, 1.1)}L${p(q * 0.3 + sw / k, 1.65)}Q${p(q * 0.3, 0.6)} ${p(q * 0.27, 0.05)}Q${p(q * 0.24, -0.3)} ${p(0.02, -0.52)}z`;
  return `<path d="${h(-1)}${h(1)}" fill="${mix(M.hairM, M.stoneD, 0.12)}"/><path d="M${p(-0.13, 0.24)}Q${p(-0.02, 0.14)} ${p(0.1, 0.26)}Q${p(0.13, 0.55)} ${p(-0.03, 0.86)}Q${p(-0.17, 0.6)} ${p(-0.13, 0.24)}z" fill="${M.maw}"/><path d="M${p(-0.03, 0.8)}L${p(-0.07, 0.55)}L${p(0.03, 0.56)}z" fill="${M.throat}"/><g transform="rotate(${f1(-9 + sw)} ${p(-0.62, 0.1)})"><path d="M${p(-0.62, -0.3)}Q${p(-0.38, -0.26)} ${p(-0.4, 0.06)}Q${p(-0.44, 0.36)} ${p(-0.62, 0.46)}Q${p(-0.82, 0.34)} ${p(-0.85, 0.04)}Q${p(-0.86, -0.26)} ${p(-0.62, -0.3)}z" fill="${mix(M.skin, M.stoneD, 0.42)}" stroke="${INK}" stroke-width="3.5"/><path d="M${p(-0.76, 0.0)}q8 -7 16 0M${p(-0.6, 0.0)}q8 -7 16 0M${p(-0.75, 0.2)}Q${p(-0.62, 0.34)} ${p(-0.49, 0.19)}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>`; };
SHOT[21] = (t, x) => {
  const s = x.s, u = s / x.d, D = x.marks("drag21").map((q) => q - x.t0), v = V.DRAG, H = HO.house("DRAG", { t, walk: clamp(0.08 + 0.86 * u) });
  const tug = D.reduce((q, a) => q + pulse(s, a, 0.55, 0.09), 0), tug2 = D.reduce((q, a) => q + pulse(s, a + 0.1, 0.55, 0.1), 0), step = D.reduce((q, a, i) => q + 0.5 * seg(s, a - 0.05, (D[i + 1] ?? a + 0.6) - 0.05), 0), z = lerp(0.98, 1.22, u ** 1.15);
  // she goes left and forward, her arm stretched back; he is torn after her across the picture by his LEFT wrist: one line from her shoulder to his, her fist in the middle of it
  const cy = 22 * tug + 13 * Math.abs(hz(step, 1)), my = 20 * tug2 + 12 * Math.abs(hz(step, 1, 0.8)), cx = 296 - 26 * tug, mx = 800 - 48 * tug2, fist = [648 - 34 * tug, 1120 + cy * 0.6];
  const C1 = P("caterina", { x: cx, y: 690 + cy, k: 240, yaw: 4, headYaw: tk(s, [[0, -8], [1.2, -8], [1.42, 34], [1.72, 34], [1.95, -8]]), t, pose: "dragIt", armLen: 0.7, step, wet: 1, expr: ex(s, [[0, "dread"], [D[0], "fierce", 0.25]]), look: tk(s, [[0, [-0.2, 0.3]], [0.35, [-0.1, 0.1]], [1.2, [-0.1, 0.1]], [1.4, [0.8, 0.3]], [1.75, [-0.1, 0.1]]]), roll: -7 - 5 * tug, lean: -5 - 5 * tug, bow: 20,
    hands: { L: { at: [cx - 190, 1080 + cy + 30 * hz(step, 1)], z: 0.95, pose: "fist", aim: [-0.62, 0.72, 0.3], palm: [0.6, 0.3, -0.5], pole: [-0.6, 0.2, -0.8] }, R: { at: fist, z: 0.7, pose: "fist", aim: [0.93, 0.3, 0.1], palm: "down", stretch: true, touch: "matteo" } } });
  const M1 = P("matteo", { split: true, x: mx, y: 860 + my, k: 215, yaw: -42, turn: 0, headYaw: -34, t, pose: "dragged", armLen: 1, step: step + 0.35, age: 1, ring: true, expr: ex(s, [[0, "lost"], [D[1], "pain", 0.3]]), look: tk(s, [[0, [0.3, -0.5]], [0.9, [-0.7, 0.2]]]), roll: -14 + 8 * tug2, lean: -12 - 7 * tug2, bow: 24,
    hands: { L: { at: [mx - 60, 1420 + my], z: 0.4, pose: "relax", aim: [-0.5, 0.8, 0.3], palm: "down" }, R: { at: [fist[0] - 14, fist[1] + 64], z: 0.7, pose: "relax", aim: [-0.45, 0.88, 0.1], palm: [0.6, 0.3, -0.7], stretch: true } } });
  // the pale hands: out of a niche to the fist, the ring burns, 2 frames back, smoke
  const snatchH = (a, from, to, o) => { const q = s - a, go = sm((q + 0.42) / 0.42), jk = q < 0 ? 0 : clamp(q / 0.067), p = q < 0 ? mixV(from, to, go) : mixV(to, from, jk * lerp(0.62, 1, sm((q - 0.1) / 0.6))); if (q < -0.42 || q > 0.95) return ""; return BB.paleHand({ x: p[0], y: p[1], w: o.w ?? 130, dir: o.dir, from: o.root, flip: o.flip ?? 1, elbowSide: o.es ?? 1, curl: q < 0 ? lerp(0.15, 0.35, go) : 0.8, spread: q < 0 ? 0.7 : 0.35, smoke: q < 0 ? 0 : clamp(0.06 + q / 0.95), t, sleeve: "gown", owner: "snatch" + a.toFixed(1) }).svg; };
  const F = fist, hands = [snatchH(D[1] + 0.1, [1010, 1010], [F[0] + 150, F[1] - 60], { root: [1250, 860], dir: 150, flip: -1 }), snatchH(D[2] + 0.05, [30, 1120], [F[0] - 150, F[1] + 70], { root: [-170, 1000], dir: 18, es: -1 }), snatchH(D[3] + 0.12, [1030, 1290], [F[0] + 160, F[1] + 40], { root: [1260, 1180], dir: 178, flip: -1 })].join("");
  // the niches run past us: out of each a hand shoots in from the edge, closes on nothing and is left behind
  const reach = [[-0.6, 0.75, [225, 310], [-190, 170], 24, [-420, 60]], [-0.3, 1.15, [868, 545], [1290, 400], 152, [1480, 420]], [0.3, 1.25, [235, 1560], [-190, 1670], -18, [-430, 1760]], [0.95, 1.95, [215, 270], [-230, 140], 22, [-430, 50]], [1.3, 2.35, [862, 500], [1280, 380], 148, [1490, 270]], [1.75, 3.2, [235, 1500], [-200, 1610], -16, [-440, 1700]], [1.95, 3.4, [850, 1590], [1290, 1690], 194, [1500, 1760]]].map(([a, e, to, out, dr, rt], i) => { if (s < a || s > e) return ""; const g = seg(s, a, a + 0.42) * (1 - seg(s, e - 0.34, e)), p = mixV(out, to, g), w0 = lerp(104, 150, clamp((s - a) / (e - a))); return BB.paleHand({ x: p[0], y: p[1] + 10 * hz(s, 1.3, i), w: w0, dir: dr, from: [rt[0] + (p[0] - to[0]) * 0.6, rt[1]], flip: rt[0] > 540 ? -1 : 1, curl: lerp(0.15, 0.62, seg(s, a + 0.3, a + 0.62)), spread: 0.7, sleeve: "gown", t, owner: "reach" + i }).svg; }).join("");
  // far behind in the black door she bends down to look after them
  const bd = seg(s, 0.2, 1.7), far = BB.beast({ style: "loom", t, x: 600 + 8 * hz(s, 0.3), y: lerp(560, 600, bd), k: lerp(150, 215, bd), rise: lerp(0.5, 1, bd), near: bd, arms: lerp(0.4, 1, bd), roll: 6 + 9 * bd, look: [-0.2, 0.7], talk: 0.4, haze: 0.9, light: 0.86, owner: "far" }), farS = far.back + far.front;
  const [dx, dy] = D.reduce(([a, b], q) => { const [c1, d1] = shake(s, q, 6, 0.2); return [a + c1, b + d1]; }, [0, 0]);
  return cam(1.04, [520, 760], H.back + farS + H.mid, dx * 0.5, dy * 0.5) + cam(z, [540, 960], M1.front + M1.by.L + C1.front + M1.by.R + C1.hands + hands, dx, dy) + reach + H.front + H.light;
};

export const HAS = Object.keys(SHOT).map(Number);
export function draw(shot, t, x) { PP.resetIds?.(); return SHOT[shot](t, x); }

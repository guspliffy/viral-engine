// Jiangshi: THE HUNGER, shots 23-37, and the shared camera MOUTH (14, 36, 37). SC (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as SC from "./legend-js-scene-hunger.mjs";      the board does JS.resetIds() + JS.mood() first
//   SC.draw(shot, t, x) -> svg body (set, people, breath, light).   HAS = the shots that stand.   x = the board's kit (kitAt).   SC.GAP = px of clear air her crown / his lowest point after a draw of 23, 24, 31.   SC.cloudsOf(shot, t, x) -> owners with a visible cloud ("girl" | "mom" | "dad").
//   SC.mouth(st)        THE CAMERA MOUTH: she kneels left, the adult right, her hand over the adult's mouth. st = {
//       t, adult: "mom" | "dad" (14), u 0..1 (her hand on the way to that mouth, 1 = on it), z (push, default 1; for 14: 1.25), at ([540, 1120], the push's middle), dx, dy,
//       girlHead: { expr, talk, look, blink, tears, shake, yaw, pitch, roll ... }, girlSt (js-bodies st: sh, breath, twist ...), rim (on the hair)
//       momHead: {...}, momSt: {...}, arm 0..1 (Mom's arm round her), stroke 0..1 (her thumb on the girl's cheek)          (adult "mom")
//       dad: { expr, look, blink, talk, head: [x, y], k, yaw, near: {...} (default: his hand lies on her back), far: {...}, ... any dad() st }  AWAKE, chest-up       (adult "dad")
//       behind: dad("post", view "behind") options, or false (default: empty at the post for "mom", false for "dad")
//       room: hall options { candle, dish, door, wind, night ... } (default: door shut; candle 1 for dad, 0 for mom),   air: (at) => svg of the breath, at = { girlMouth, adultMouth, hand },   over: svg above all people
//     }  -> svg
//   SC.lit(svg, { dir 1 | -1 (the lamp on screen right | left of this person), amt, rim 0..1, col, sh })   the light pass over one person: soft violet shadow side + one thin rim just inside the ink. ONE filter per person, at most 3 per frame.
//   SC.ease / seg / tk / ex   eased tracks: seg(t, a, b) 0..1 | tk(t, [[t0, v], [t1, v], ..]) numbers or arrays | ex(t, [[t0, "expr"], ..], dur) a blended expression.
// Pure functions of t. No random, no clock. Never an absolute board time.
// ===================================================================
import * as JS from "./legend-js-look.mjs";
import * as JP from "./legend-js-plan.mjs";
import * as JH from "./legend-js-hall.mjs";
import * as JX from "./legend-js-props.mjs";
import * as BR from "./folklore/cast/js-breath.mjs";
import * as HD from "./folklore/cast/js-heads.mjs";
import * as BD from "./folklore/cast/js-bodies.mjs";
import { dad, jerk } from "./folklore/cast/js-dad.mjs";
import * as SA from "./legend-js-scene-paper.mjs";   // POST, the camera of frame 0
const { M, E, clamp, lerp } = JS, r1 = (v) => Math.round(v * 10) / 10, blinkAt = HD.blinkAt;

// ---------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }

// ---------- light on people
export function lit(svg, o = {}) {
  if (!svg) return ""; const id = JS.uid("l"), dir = o.dir ?? 1, amt = o.amt ?? 1, w = o.w ?? 4, sh = (o.sh ?? 24) * dir;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-160" y="-160" width="1400" height="2240" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.35)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.42)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="#1c1450" flood-opacity="${r1(0.46 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.35)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? E.rim}" flood-opacity="${o.rim ?? 0.85}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const shell = (s, body) => { const z = s.z ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${JP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };
const V = (n, w = "dad") => { const [x, y, k] = JP.VIEWS[n].people[w]; return { head: [x, y], k }; };

// =====================================================================================================================================
// MOUTH: key-I7, the camera of 14, 36 and 37
// =====================================================================================================================================
export function mouth(st) {
  const t = st.t ?? 0, isDad = st.adult === "dad", R = JH.hall("MOUTH", t, { door: 0, candle: isDad ? 1 : 0, ...st.room });
  const beh = st.behind ?? (isDad ? false : {}), B = beh ? dad("post", { ...V("MOUTH"), view: "behind", t, ...beh }) : null;
  const com = { t, u: st.u ?? 1, girlHead: { blink: blinkAt(t, 2), ...st.girlHead }, girlSt: st.girlSt, rim: st.rim };
  let ppl, at;
  if (isDad) {
    const a = V("MOUTH", "adult"), D = dad("awakeBust", { ...a, state: "awake", t, expr: "sad", look: [-0.7, 0.4], blink: blinkAt(t, 5), near: { grip: [330, 1560], pose: "flat" }, far: { hide: true }, ...st.dad });
    const p = BD.pairMouth({ ...com, adultMouth: D.at.mouth }), g = p.parts.girl, h = p.parts.girlHand;
    ppl = lit(D.back + D.front, { dir: -1 }) + lit(g + h, { dir: -1 }) + D.handsUnder + D.hands; at = { girlMouth: p.at.girl.head.mouth, adultMouth: D.at.mouth, adult: D.at, hand: p.at.hand, girl: p.at.girl };
  } else {
    const p = BD.pairMouth({ ...com, momHead: { wax: 1, blink: blinkAt(t, 5), ...st.momHead }, momSt: st.momSt, arm: st.arm, stroke: st.stroke });
    ppl = lit(p.svg, { dir: -1 }); at = { girlMouth: p.at.girl.head.mouth, adultMouth: p.at.mom.head.mouth, adult: p.at.mom.head, hand: p.at.hand, girl: p.at.girl };
  }
  return shell({ at: [540, 1120], ...st }, R.back + (B ? B.back : "") + R.mid + (B ? B.front + B.handsUnder + B.hands : "") + R.shadowUnder(330, 1890, 420) + R.shadowUnder(700, 1890, 520) + ppl + R.front + (st.air?.(at) ?? "") + (st.over ?? "") + R.light);
}

// =====================================================================================================================================
// the pieces every shot uses
// =====================================================================================================================================
let LOG = [];   // who has a visible cloud in this frame (cloudsOf)
const breath = (who, o) => { if (BR.puffs(o).length) LOG.push(who); return BR.breathing(o); };   // the rhythm
const one1 = (who, o) => { if (o.u > 0 && o.u < 1) LOG.push(who); return BR.cloud(o); };             // a single cloud
const flow = (who, o, c) => { const L = BR.puffs(o); if (!L.length) return ""; LOG.push(who); const q = L.map((p) => BR.cloud({ x: o.x + 26 * Math.min(1, p.u * 3), y: o.y - 175 * Math.sin(Math.PI / 2 * Math.min(1, p.u * 1.6)), dir: o.dir + (p.dir ?? 0), u: p.u, size: p.size, seed: p.seed })).join(""); const id = JS.uid("w"); return `<clipPath id="${id}"><path d="M-300,-300H${r1(c.x)}V${r1(c.y - c.ry)}A${r1(c.rx)},${r1(c.ry)} 0 0 0 ${r1(c.x)},${r1(c.y + c.ry)}V2300H-300Z"/></clipPath><g clip-path="url(#${id})">${q}</g>`; };   // the rhythm, but the cloud climbs fast out of the gap between two near faces and passes BEHIND a face on its right (ellipse c): Mom's mouth must be seen to make none
const HEAD = { girl: HD.girlHead, mom: HD.momHead }, BODY = { girl: BD.girlBody, mom: BD.momBody };
// one whole person -> { svg, under, hands, at, h }
function who(name, pose, st, ho = {}) {
  const b = BODY[name](pose, { seed: name === "girl" ? 1 : 3, ...st }), { dyaw = 0, dpitch = 0, droll = 0, ...o } = ho, a = b.at.headAt, h = HEAD[name]({ t: st.t, seed: 1, light: st.light, blink: blinkAt(st.t ?? 0, name === "girl" ? 2 : 5), ...a, ...o, yaw: (o.yaw ?? a.yaw) + dyaw, pitch: (o.pitch ?? a.pitch) + dpitch, roll: (o.roll ?? a.roll) + droll });
  return { svg: h.back + b.back + b.front + h.front + b.handsUnder + b.hands, body: b, h: h.at, at: b.at };
}
const sniff = (s, L) => L.reduce((v, [a, d = 0.32]) => Math.max(v, s >= a && s < a + d ? Math.sin(Math.PI * clamp((s - a) / d)) ** 0.6 : 0), 0);   // nostrils and ribs: short pulls
const tremble = (t, a) => [a * Math.sin(t * 61), a * 0.7 * Math.sin(t * 47 + 1)];
const land = (s, T) => { let i = 0; while (i < T.length - 1 && s >= T[i + 1]) i++; const q = s - T[i]; return { i, q, dip: 0.09 * (1 - clamp(q * 30 / 3)) ** 2, dark: T.some((b, n) => n && s >= b - 0.1 && s < b) ? 1 : 0 }; };   // the lamp-jump: which place, how long there, he sinks in for 3 f, 3 dark frames before each landing

// =====================================================================================================================================
// 23, 24: OVER. The neck lifts his head up over her
// =====================================================================================================================================
function over(st) {
  const { t } = st, R = JH.hall("OVER", t, { door: 0, candle: 0.12 }), v = V("OVER"), g = V("OVER", "girl");
  const d = dad("over", { ...v, t, ...st.dad }), G = who("girl", "hold", { head: g.head, k: g.k, t, sh: 1, light: -1, ...st.girlSt }, st.girlHead), dy = st.dy ?? 0;
  const gs = lit(G.svg, { dir: -1 }), hs = G.h; GAP = hs.crown[1] + dy - d.at.chin[1];
  return shell({ at: [540, 1000], z: st.z }, R.back + d.back + (dy ? `<g transform="translate(0 ${r1(dy)})">${gs}</g>` : gs) + d.front + d.handsUnder + d.hands + (st.air?.({ mouth: [hs.mouth[0], hs.mouth[1] + dy], corner: hs.corner, d: d.at }) ?? "") + R.front + R.light);
}
// her last cloud, one and the same through 23 and 24: out of her mouth, through the gap between them, up past his face
const lastCloud = (q) => one1("girl", { x: tk(q, [[0.05, 522], [0.45, 545], [1.5, 415], [2.1, 310], [3.5, 250]]), y: tk(q, [[0.05, 1290], [0.45, 1250], [1.5, 1010], [2.6, 700], [3.5, 480]]), dir: -70, u: (q - 0.05) / 3.6, size: 300, seed: 4 });
const S = {};
S[23] = (t, x) => {
  const s = x.s, sn = sniff(s, [[0.8, 0.34], [1.18, 0.3]]), up = jerk(s, [[0, 0], [0.2, 1]], 4), [tx, ty] = tremble(s, s > 0.9 ? 1.5 : 0);
  return over({ t, z: 1 + 0.03 * x.u,
    dad: { neckTo: [lerp(735, 600, up), lerp(790, 612, up) + 10 * sn], yaw: lerp(-46, -20, up), pitch: lerp(6, 14, up), roll: lerp(-4, -12, up), open: jerk(s, [[0, 0], [0.3, 1]], 3), look: [-0.5, 0.9], cross: 0, nostril: sn, breath: sn, ribs: 0.4 + 0.6 * sn, jaw: 1.1 },
    girlSt: { head: [430 + tx, 1240 + ty], breath: 0.3 }, girlHead: { expr: ex(s, [[0, "bliss"], [0.88, "wide", 0.12]]), blink: s < 0.88 ? 1 : 0, look: [0.3, s > 0.95 ? -1 : 0], tears: 0.3 },
    air: (a) => lastCloud(s) });
};
S[24] = (t, x) => {
  const s = x.s, sl = clamp((s - 1.1) / 1.05), up = jerk(s, [[0, 0], [0.62, 0.5], [1.12, 1]], 4), sn = sniff(s, [[0.3], [0.8], [1.35], [1.9]]), [tx, ty] = tremble(s, 2);
  return over({ t, z: 1.03 + 0.03 * x.u, dy: ease(sl) * sl * 250,
    dad: { neckTo: [lerp(600, 640, up), lerp(612, 535, up)], yaw: lerp(-20, -34, up), pitch: lerp(14, -25, up), roll: -12, open: 1, look: [-0.6, lerp(0.8, -1, up)], cross: 0, nostril: sn, breath: sn, ribs: 0.4 + 0.6 * sn, jaw: 1.1 },
    girlSt: { head: [430 + tx, 1240 + ty], slide: sl }, girlHead: { expr: s > 1 ? { from: "terror", to: "brave", u: seg(s, 1, 1.3) } : "terror", hold: 1, strain: 0.3 + 0.4 * x.u, blink: 0, look: [lerp(0.3, -0.2, sl), lerp(-1, 0.4, sl)], tears: 0.35 },
    air: (a) => lastCloud(s + 1.5) });
};

// =====================================================================================================================================
// 25: BED. The back of his head; far right her cloud
// =====================================================================================================================================
S[25] = (t, x) => {
  const s = x.s, br = x.word("L20", 7) - x.t0, R = JH.hall("BED", t, { door: 0, candle: 0.1 }), v = V("BED"), m = V("BED", "mom"), sn = sniff(s, [[br + 0.35, 0.4]]);
  const o = { t: s, period: 1.5, phase: 0.75, seed: 7, size: 290 }, ex1 = BR.exhale(s, o), yaw = jerk(s, [[0, 180], [br, 92]], 4);
  const M1 = who("mom", "lie", { ...m, flip: true, t, breath: 1 - ex1 }, { expr: "asleep", blink: 1 });
  const d = dad("backTurn", { ...v, head: [225, 1000], t, light: -1, under: 0.4, yaw, roll: jerk(s, [[0, 0], [1.0, 7], [br - 0.03, 0]], 3), jaw: 1.1, look: [0.8, 0.2], nostril: sn, breath: sn });
  return shell({ z: 1 + 0.05 * ease(x.u), at: [820, 1080] }, R.back + lit(M1.svg, { dir: -1, w: 3 }) + R.mid + R.front + breath("mom", { ...o, x: M1.h.mouth[0], y: M1.h.mouth[1], dir: -110 }) + d.back + d.front + d.handsUnder + d.hands + R.light);
};

// =====================================================================================================================================
// 26, 29: JUMP. We only ever see him landed
// =====================================================================================================================================
const PLACE = [{ head: [212, 1062], k: 150, floor: 1246 }, { head: [292, 1120], k: 240, floor: 1420 }, { head: [650, 850], k: 325, floor: 1410 }];
function jump(st) {
  const { t } = st, R = JH.hall("JUMP", t, { door: 0, candle: 0.12, jump: st.dark ?? 0, breath: st.mb ?? 0 }), m = V("JUMP", "mom"), d = dad("land", { t, ...st.dad });
  const Mo = who("mom", "lie", { ...m, t, breath: st.mb ?? 0 }, { expr: "asleep", blink: 1, pale: st.pale ?? 0 }), dh = st.dad;
  return shell({ z: st.z, at: st.at ?? [600, 1150] }, R.back + R.shadowUnder(dh.head[0], dh.floor - 8, dh.k * 3.2) + d.back + d.front + d.handsUnder + d.hands + (st.dust != null ? [-1.3, 1.3].map((q, i) => JX.dust({ x: dh.head[0] + q * dh.k, y: dh.floor, k: dh.k, u: st.dust, seed: 3 + i })).join("") : "") + R.mid + lit(Mo.svg, { dir: 1, w: 3 }) + R.front + (st.air?.(Mo.h, d.at) ?? "") + R.light);
}
S[26] = (t, x) => {
  const s = x.s, l = land(s, [0, 0.65, 1.3]), p = PLACE[l.i], o = { t: s, period: 1.5, phase: -0.35, seed: 9, size: 300 }, e = BR.exhale(s, o);
  return jump({ t, z: 1 + 0.03 * x.u, dark: l.dark, dust: l.q / 0.5, mb: 1 - e,
    dad: { ...p, head: [p.head[0], p.head[1] + l.dip * p.k], yaw: [28, 26, -4][l.i], pitch: [6, 8, 22][l.i], roll: [-6, -8, -12][l.i], look: l.i < 2 ? [1, 0.4] : [0, 1], cross: 0, nostril: sniff(l.q, [[0.25, 0.3]]), jaw: 1, ribs: 0.6 },
    air: (h) => breath("mom", { ...o, x: h.mouth[0], y: h.mouth[1], dir: -95 }) });
};
S[29] = (t, x) => {
  const s = x.s, r = jerk(s, [[0, 0], [0.22, 0.36], [0.6, 0.7], [0.98, 1]], 4), tn = jerk(s, [[0, 0], [1.3, 1]], 3), tb = jerk(s, [[0, 0], [1.4, 1]], 3), p = PLACE[2];
  return jump({ t, z: 1.02 + 0.03 * x.u, pale: 1,
    dad: { ...p, head: [650 - 14 * tb, lerp(850, 655, r)], neckTo: [650, lerp(850, 640, jerk(s, [[0, 0], [0.16, 0.36], [0.54, 0.7], [0.92, 1]], 4))], k: 300, rise: 0.75 * r, yaw: lerp(16, -3, tn), pitch: lerp(24, 3, tn), roll: lerp(-13, -10, tn), look: s < 1.36 ? [0.1, 1] : [0, 0.1], cross: 0, jaw: 1 + 0.4 * jerk(s, [[0, 0], [1.7, 1]]), ribs: 0.5, nostril: sniff(s, [[1.6, 0.35]]) } });
};

// =====================================================================================================================================
// 27: DRINK. Her breath goes up into him
// =====================================================================================================================================
S[27] = (t, x) => {
  const s = x.s, R = JH.hall("DRINK", t, { door: 0, candle: 0.12, breath: 1 - seg(s, 0, 1.3) }), v = V("DRINK"), m = V("DRINK", "mom"), u = seg(s, 0, 0.5), end = clamp((s - 0.78) / 0.64), pull = seg(s, 0.05, 0.7), pale = seg(s, 0.5, 1.4);
  const thr = Math.min(clamp((s - 0.25) / 0.3), 1 - 0.55 * clamp((s - 1.35) / 0.35));
  const d = dad("drink", { ...v, head: [625, 555], t, throat: thr, ribs: 0.3 + 0.7 * pull, breath: pull, jaw: 1.25, nostril: 0.6 + 0.4 * pull, yaw: -12, pitch: 14, roll: -12, look: [-0.5, 1], cross: 0 });
  const Mo = who("mom", "lie", { ...m, t, breath: 1 - pull }, { expr: "asleep", blink: 1, pale });
  if (s < 1.42) LOG.push("mom");
  const a = Mo.h.mouth, b = d.at.throat ?? d.at.mouth;
  return shell({ z: 1 + 0.05 * ease(x.u), at: [520, 1000] }, R.back + d.back + d.front + R.mid + lit(Mo.svg, { dir: 1, amt: 0.8 }) + R.front + (s < 1.42 ? BR.ribbon({ from: a, to: b, via: [[a[0] + 10, lerp(a[1], b[1], 0.35)], [lerp(a[0], b[0], 0.55) - 50, lerp(a[1], b[1], 0.62)]], u, end, t, w: 96, glow: false, seed: 5 }) : "") + R.light);
};

// =====================================================================================================================================
// 28: SHOUT. She calls him to her
// =====================================================================================================================================
S[28] = (t, x) => {
  const s = x.s, w = (n) => x.word("L21", n) - x.t0, v = V("SHOUT", "girl"), R = JH.hall("SHOUT", t, { door: 0, candle: 0.2 }), tk1 = x.talk("L21", t), blow = seg(s, 1.5, 1.62) * (1 - seg(s, 2.2, 2.45));
  const [tx, ty] = tremble(s, s < 0.1 ? 4 : 1), kick = 0.1 * Math.max(0, 1 - Math.abs(s - w(0) - 0.12) / 0.2) + 0.07 * Math.max(0, 1 - Math.abs(s - w(1) - 0.1) / 0.25) + 0.13 * blow;
  const G = who("girl", "bust", { head: [v.head[0] + tx - 95 + kick * 160 - 60 * seg(s, 1.35, 1.7), v.head[1] + 20 + ty + kick * 120], k: v.k, t, sh: s < 0.1 ? 1 : lerp(0.9, 0.25, seg(s, 1.5, 1.8)) , lean: kick * 24, breath: 1 - blow, light: -1 },
    { expr: ex(s, [[0, "terror"], [0.06, "brave", 0.08], [2.25, "idea", 0.2]]), hold: 1 - seg(s, 0.05, 0.12) + seg(s, 1.36, 1.46) * (1 - seg(s, 1.5, 1.56)), talk: Math.max(tk1, blow * 0.75), blink: 0, yaw: 24, dpitch: -10 * kick, look: [0.8, -0.2], tears: 0.55, strain: 1 });
  const mw = [0, 1, 2].map((n) => [w(n), w(n) + 0.3]), m = G.h.mouth;
  return shell({ z: 1.0 + 0.05 * ease(x.u), at: [540, 1000] }, R.back + lit(G.svg, { dir: -1 }) + R.front + breath("girl", { t: s, x: m[0], y: m[1], dir: -12, size: 520, phase: 90, words: mw, seed: 3 }) + one1("girl", { x: m[0] - 30 * seg(s, 1.6, 2.4), y: m[1] + 120, dir: 4, u: (s - 1.56) / 2.1, size: 760, seed: 11 }) + one1("girl", { x: m[0], y: m[1], dir: -36, u: (s - 1.52) / 1.95, size: 1040, seed: 6 }) + R.light);
};

// =====================================================================================================================================
// 30: BACK. She walks backwards; her hand finds the post
// =====================================================================================================================================
const BPL = [{ head: [890, 1052], k: 140, floor: 1222 }, { head: [850, 1080], k: 215, floor: 1346 }, { head: [790, 1080], k: 340, floor: 1492, spread: 1.3 }];
S[30] = (t, x) => {
  const s = x.s, w = (n) => x.word("L22", n) - x.t0, only = w(4), arms = w(7), l = land(s, [0, 0.9, only]), p = BPL[l.i], R = JH.hall("BACK", t, { door: 0, candle: 0.1, jump: l.dark });
  const walk = tk(s, [[0, 0], [arms, 1]]), hit = seg(s, arms - 0.05, arms + 0.12), g = V("BACK", "girl"), ph = 2 * walk, rootX = 575, now = rootX - BD.walkRoot(ph, 0.56) * g.k, P = R.at("postR");
  const G = who("girl", "walkBack", { head: [rootX, g.head[1] + 40], k: g.k, t, phase: ph, feel: 1, sh: 1, light: 1, near: { pose: "feel", grip: [lerp(now - 235, P[0] - 62, seg(s, arms - 0.55, arms)), lerp(1370, 1310, seg(s, arms - 0.55, arms)) + (1 - hit) * 16 * Math.sin(s * 9)], mix: seg(s, 0.1, 0.5) } },
    { expr: ex(s, [[0, "terror"], [arms + 0.06, "idea", 0.2]]), hold: 1, strain: 0.4 + 0.4 * x.u, blink: s < arms ? undefined : 0, look: [1, 0.1], tears: 0.5 });
  const gasp = clamp((s - 0.2) / 0.42), d = dad("land", { t, ...p, head: [p.head[0], p.head[1] + l.dip * p.k], yaw: -24, pitch: 5, roll: -8, look: [-1, 0.2], cross: 0, jaw: l.i === 0 ? 0.7 + 0.7 * sniff(s, [[0.15, 0.6]]) : 1.1, throat: l.i === 0 ? gasp * 0.8 : 0.5, ribs: l.i === 0 ? 0.3 + 0.7 * gasp : 0.6, nostril: sniff(l.q, [[0.3, 0.3]]) });
  if (gasp < 1) LOG.push("girl");
  const big = { x: 600, y: 900, dir: -10, size: 560, seed: 6, u: 0.45 };
  return shell({ z: 1 + 0.04 * ease(x.u), at: [420, 1050] }, R.back + R.shadowUnder(p.head[0], p.floor - 6, p.k * 3.2) + d.back + d.front + d.handsUnder + d.hands + [-1.3, 1.3].map((q, i) => JX.dust({ x: p.head[0] + q * p.k, y: p.floor, k: p.k, u: l.i ? l.q / 0.5 : 1, seed: 3 + i })).join("") + R.mid + lit(G.svg, { dir: 1 }) + R.front + (gasp < 1 ? BR.gulp({ from: big, to: d.at.mouth, u: gasp }) : "") + R.light);
};

// =====================================================================================================================================
// 31: POST. Frame 0 again, without the paper
// =====================================================================================================================================
S[31] = (t, x) => {
  const s = x.s, hug = x.word("L23", 0) - x.t0, sn = sniff(s, [[0.3, 0.36], [1.55, 0.36]]), up = clamp((s - 0.1) / 1.1), r = SA.POST({ t, z: 1 + 0.03 * ease(x.u), c: [420, 900], hall: { door: 0, candle: 0.06, night: 0.7 },
    dad: { state: "empty", yaw: -26, roll: -12, look: [-0.5, 0.9], cross: s > 1.3 ? 1 : 0, jaw: 1.05, nostril: sn, sniff: sn, breath: sn, throat: 0.35 + 0.4 * clamp((s - 0.9) / 0.4), torn: 1 },
    girl: { sh: lerp(0.8, 0.1, seg(s, 0.15, 0.6)), breath: 0.4 }, girlHead: { expr: ex(s, [[0, "steady"], [0.2, "calm", 0.35]]), talk: x.talk("L23", t), look: [0.35, -1], tears: 0.35 + 0.25 * x.u, blink: s > hug - 0.22 && s < hug - 0.1 ? 1 : 0 },
    air: (d, g) => { LOG.push("girl"); const a = g.h.corner ?? g.h.mouth, b = d.at.mouth, side = g.h.crown[0] + 172; return BR.thread({ from: a, via: [[side - 10, a[1] - 90], [side + 6, g.h.crown[1] + 20], [lerp(side, b[0], 0.4), g.h.crown[1] - 70]], to: [b[0] + 6, b[1] + 22], u: up, end: clamp((s - 1.75) / 0.9), thin: lerp(1.35, 0.8, x.u), w: 20, t, seed: 5 }); } });
  GAP = r.gap; return r.svg;
};
export let GAP = 0;

// =====================================================================================================================================
// 32: SIDE. The hug, round the post
// =====================================================================================================================================
S[32] = (t, x) => {
  const s = x.s, v = { head: [772 - 96 * jerk(s, [[0, 0], [0.38, 1]], 3), 690], k: 300 }, g = { head: [545 + 110 * seg(s, 0.7, 1.3), 1225], k: 215 }, sh = jerk(s, [[0, 0], [0.35, 1]], 3), gr = jerk(s, [[0, 0], [0.42, 5]], 3), R = JH.hall("SIDE", t, { door: 0, candle: 0.12, grips: gr }), k = tremble(s, 9 * sh * clamp(1 - (s - 0.42) / 0.16));
  const u = clamp((s - 0.4) / 0.95), sn = sniff(s, [[1.15, 0.3], [1.55, 0.3]]);
  const d = dad("post", { ...v, view: "side", t, u: sh, jaw: 1.1, look: [-0.8, 0.6], yaw: -50, breath: sn, nostril: sn, neckTo: [v.head[0] - 60 * jerk(s, [[0, 0], [0.32, 1]], 3), v.head[1] + 14 * sh] });
  const G = who("girl", "drop", { ...g, t, u, light: 1 }, { expr: ex(s, [[0, "calm"], [0.4, "brave", 0.1]]), hold: s > 0.3 ? 1 : 0, blink: s > 0.42 && s < 0.7 ? 1 : 0, look: s < 0.4 ? [0.4, -1] : [0.6, -0.6] }), gs = lit(G.svg, { dir: 1 });
  const at = [R.at("grip1") ?? [380, 1040]][0];
  return shell({ z: 1 + 0.03 * ease(x.u), at: [470, 1050], dx: k[0], dy: k[1] }, R.back + R.shadowUnder(720, 1700, 420) + d.back + R.mid + (s < 0.5 ? gs : "") + d.front + d.handsUnder + d.hands + (s < 0.5 ? "" : `<g transform="translate(0 ${r1(420 * seg(u, 0.27, 0.42) * (1 - seg(u, 0.8, 0.9)))})">${gs}</g>`) + JX.splinters({ x: at[0], y: at[1], k: 260, u: (s - 0.4) / 0.45, dir: 190, n: 9, seed: 5 }) + JX.splinters({ x: 470, y: 1090, k: 240, u: (s - 0.42) / 0.45, dir: -40, n: 6, seed: 8 }) + R.front + R.light);
};

// =====================================================================================================================================
// 33: LOW. He holds the post as he held her
// =====================================================================================================================================
S[33] = (t, x) => {
  const s = x.s, v = V("LOW"), pull = jerk(s, [[0, 0], [1.4, 1]], 3), sn = sniff(s, [[0.9, 0.34], [1.24, 0.24], [1.75, 0.3]]), R = JH.hall("LOW", t, { door: 0, candle: 0.12, grips: 5 });
  const d = dad("post", { ...v, view: "low", t, neckTo: [540 + 34 * pull, 772 - 12 * pull], free: pull, blink: jerk(s, [[0, 0.72], [0.9, 0.45], [1.4, 0]], 4), jaw: 0.75, nostril: sn, breath: sn, look: s < 1.4 ? [-0.3, 0.5] : [-0.9, 0.7], roll: -16 + 3 * jerk(s, [[0, 0], [1.4, 1]]) });
  const a = d.at.near?.tip ?? d.at.handL;
  return shell({ z: 1.08 + 0.05 * ease(x.u), at: [500, 900] }, R.back + d.back + R.mid + d.front + d.handsUnder + d.hands + JX.splinters({ x: a[0], y: a[1], k: 330, u: (s - 1.42) / 0.42, dir: -150, n: 6, seed: 4 }) + R.front + R.light);
};

// =====================================================================================================================================
// 34, 35: ARMS. Relief, and behind it the same movement twice
// =====================================================================================================================================
function arms(st) {
  const { t } = st, R = JH.hall("ARMS", t, { door: 0, candle: 0, grips: 5 }), B = dad("post", { ...V("ARMS"), view: "behind", t, ...st.dad });
  const p = BD.pairArms({ t, u: st.u ?? 1, rock: st.rock ?? 0, girlHead: { tears: 0.7, ...st.girlHead }, momHead: st.momHead, girlSt: st.girlSt });
  return shell({ z: st.z, at: [520, 1100] }, R.back + B.back + R.mid + B.front + B.handsUnder + B.hands + R.shadowUnder(480, 1880, 700) + lit(p.svg, { dir: -1 }) + R.front + (st.air?.(p.at) ?? "") + (st.over?.(B.at) ?? "") + R.light);
}
S[34] = (t, x) => {
  const s = x.s, love = x.word("L24", 2) - x.t0, u = seg(s, -0.12, 0.42), out = seg(s, love + 0.1, love + 0.8), hd = jerk(s, [[0, 0], [love + 0.75, 1]], 3), fr = jerk(s, [[0, 1], [love + 1.15, 2]], 3);
  return arms({ t, u, z: 1 + 0.03 * ease(x.u), rock: 1.2 * Math.sin(s * 1.5),
    dad: { yaw: lerp(-22, -40, hd), pitch: lerp(4, -8, hd), look: [-0.8, lerp(0.7, -0.3, hd)], free: fr, nostril: sniff(s, [[love + 0.85, 0.35]]), jaw: 1 },
    girlHead: { expr: ex(s, [[0, "wide"], [0.3, "breaks", 0.3], [love, "relief", 0.35]]), blink: tk(s, [[0.7, 0], [1.0, 1]]), hold: (1 - seg(s, love + 0.02, love + 0.12)) * 0.8, talk: 0.55 * seg(s, love + 0.05, love + 0.15) * (1 - seg(s, love + 0.75, love + 1)) }, girlSt: { sh: 1 - 0.9 * out }, momHead: { pitch: 56 },
    air: (a) => one1("girl", { x: a.girl.head.mouth[0], y: a.girl.head.mouth[1], dir: 215, u: (s - love - 0.1) / 1.7, size: 470, seed: 8 }), over: (d) => JX.splinters({ x: d.handR[0], y: d.handR[1], k: 200, u: (s - love - 1.15) / 0.4, dir: -30, n: 5, seed: 4 }) });
};
S[35] = (t, x) => {
  const s = x.s, B = 0.5, sn = jerk(s, [[0, 0], [B, 1]], 3), op = seg(s, B + 0.42, B + 0.6);
  return arms({ t, u: 1, z: 1.03,
    dad: { yaw: lerp(-40, 72, sn), pitch: lerp(-8, 0, sn), roll: lerp(7, 3, sn), light: sn > 0.5 ? 1 : undefined, neckTo: [lerp(750, 715, sn), 640], look: [lerp(-0.8, 1, sn), 0], free: 2, jaw: 1 },
    girlHead: { expr: op > 0 ? { from: "relief", to: "worry", u: op } : "relief", blink: 1 - op, look: [lerp(0, 0.9, seg(s, B + 0.65, B + 0.8)), -0.4 * op] }, girlSt: { sh: 0.1 },
    momHead: { pitch: lerp(56, 0, sn), yaw: lerp(-20, 72, sn), roll: lerp(-6, 3, sn), expr: "empty", blink: 0, look: [0.8 * sn, 0] },
    air: (a) => breath("girl", { t: s, x: a.girl.head.mouth[0], y: a.girl.head.mouth[1], dir: 205, size: 230, period: 2.4, phase: -0.35, seed: 5, to: 0.2 }) });
};

// =====================================================================================================================================
// 36, 37: MOUTH = key-I7
// =====================================================================================================================================
const roundOf = (a) => ({ x: a.adult.crown[0] + 6, y: (a.adult.crown[1] + a.adult.chin[1]) / 2, rx: 128, ry: 150 });   // Mom's face
const BEHIND = { head: [800, 585], k: 250, hang: { W: [-1.68, 1.12], EL: [-1.28, 0.98] } };
S[36] = (t, x) => {
  const s = x.s, st = 1 - seg(s, 2.25, 2.6), v0 = x.word("L25", 0) - x.t0, v1 = x.voEnd("L25") - x.t0;   // while Mom speaks the girl holds her breath: the only words in the cold without a cloud
  return mouth({ t, adult: "mom", u: 0, z: 1.1 + 0.05 * ease(x.u), at: [470, 1180], stroke: st,
    momHead: { expr: ex(s, [[0, "soft"], [0.25, "tender", 0.3]]), talk: x.talk("L25", t), look: [-0.7, 0.4], nod: 0 }, girlHead: { expr: ex(s, [[0, "worry"], [1.25, "love", 0.3], [2.1, "begging", 0.3]]), look: [0.7, -0.6], tears: 0.55 + 0.3 * x.u, hold: 0.55 * seg(s, v0 - 0.05, v0 + 0.2) * (1 - seg(s, v1, v1 + 0.08)) },
    behind: { ...BEHIND, free: 2, yaw: -22, look: [-0.6, 0.8] },
    air: (a) => [[-0.75, 3], [v1 + 0.02, 6]].map(([b, seed]) => one1("girl", { x: a.girlMouth[0], y: a.girlMouth[1], dir: b < 0 ? -128 : -98, u: (s - b) / 1.2, size: b < 0 ? 190 : 165, seed })).join("") });
};
S[37] = (t, x) => {
  const s = x.s, w = (n) => x.word("L26", n) - x.t0, dn = w(1), u = tk(s, [[dn - 0.28, 0], [dn + 0.02, 1]]), sk = clamp((s - dn - 0.1) / 0.95), lo = jerk(s, [[0, 0.82], [2.6, 1]], 3);
  return mouth({ t, adult: "mom", u, z: 1 + 0.07 * (1 - ease(x.u)), at: [500, 1140],
    momHead: { expr: "soft", look: [-0.7, 0.4] }, girlHead: { expr: "begging", talk: x.talk("L26", t), shake: sk, look: [0.7, -0.6], tears: 0.7 + 0.3 * x.u },
    behind: { ...BEHIND, free: 2, loose: lo, yaw: jerk(s, [[0, -22], [2.55, -34]], 3), look: [-0.6, 0.8] },
    air: (a) => flow("girl", { t: s, x: a.girlMouth[0] + 14, y: a.girlMouth[1], dir: -128, size: 200, period: 1.5, phase: 1.08, words: [[w(0), w(0) + 0.3]], seed: 5 }, roundOf(a)) });
};

export const HAS = Object.keys(S).map(Number);
export function draw(shot, t, x) { LOG = []; return S[shot](t, x); }
export function cloudsOf(shot, t, x) { draw(shot, t, x); return [...new Set(LOG)]; }

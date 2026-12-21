// The Kuntilanak: THE PICTURES ON THE MAT, shots 1-7, 12-15, 18, 29-33 (views LAMP, NECK, FACE). SA (Opus 5.6), 21 Dec 2026.
// ============================== USAGE ==============================
//   import * as SM from "./legend-kun-scene-mat.mjs";
//   per frame: KU.resetIds(); KU.mood(...) first (the board does it; SM.moodOf(shot, t) says which); then
//   SM.draw(shot, t, x)          = SM.frame(SM.stateOf(shot, t, x), t) -> the whole picture body (room, shadow, people, light). x = the board's kit: only x.talk(id, t) is read (0..1).
//   SM.stateOf(shot, t, x)       -> a plain state object { fr, ... } you can bend before drawing: SM.frame({ ...s, push: 1.03 }, t)
//   FRAMINGS (state.fr) and their numbers. Every people option goes straight to kun-bodies / kun-heads:
//     lampTwo   { swap: false | true, z, k, x, y, mama, mh, girl, gh, mode, hold, shadow: { pose, u, spread, reach, x, h, dir, t, alpha } | null, room, warm }   shots 1, 12, 13 (swap: false) and 30, 33 (swap: true): ONE camera
//     overShoulder { girl / gh (big, in the middle), mama / mh (cropped at the right edge), hold, shadow (close) }                                               shot 3
//     faceMama  { mama: { pose, x, y, k, ... }, mh, girl: { x, y, k, ... }, gh, mode, hold, cam (KP over), smoke: { u }, order }                                 shots 4, 5, 6, 7A, 7B, 15, 18
//     faceLast  { mama, mh, gh, swing }   Mama over the child's crown, lantern stripes                                                                            shot 32
//     neck      { o: neckClose's options, warm 0..1 }                                                                                                              shots 2, 14, 29, 31
//   push = scale of the whole picture about at = [x, y] (one <g>, so nothing slides).
//   tk(t, [[time, value | [..]], ...]) = an eased track; go(t, a, b, over) = 0..1 with one small settle; ex(t, [[time, expr], ...], dur) = expression changes.
// Pure functions of t. No random, no clock.
// ===================================================================
import * as KU from "./legend-kun-look.mjs";
import * as KP from "./legend-kun-plan.mjs";
import * as KR from "./legend-kun-room.mjs";
import * as KX from "./legend-kun-props.mjs";
import { mamaBody, girlBody, neckHold, neckClose, duoSit, duoSwap } from "./folklore/cast/kun-bodies.mjs";
import { kunHead, girlHead, blinkAt } from "./folklore/cast/kun-heads.mjs";
import { kunShadow } from "./folklore/cast/kun-shadow.mjs";
const { M, E, clamp, lerp, hash, mix } = KU, r1 = (v) => Math.round(v * 10) / 10, D = Math.PI / 180;

// ---------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const slow = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);
const blinks = (t, seed, no = []) => (no.some(([a, b]) => t > a && t < b) ? 0 : blinkAt(t, seed));

// ---------- light on people: a soft violet shadow side away from the lamp, one 4 px rim just inside the ink on the lamp's side. Crisp, never a veil.
export function lit(svg, o = {}) {
  if (!svg) return ""; const id = KU.uid("l"), dir = o.dir ?? 1, amt = o.amt ?? 1, w = o.w ?? 4, sh = (o.sh ?? 34) * dir, moon = o.moon;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1200" height="2040" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.35)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.42)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="${moon ? "#0e0b2c" : "#2a1240"}" flood-opacity="${r1(0.5 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.35)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${moon ? E.moonRim : o.col ?? E.rim}" flood-opacity="${o.rim ?? 0.9}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const blot = (cx, cy, rx, ry, seed, col, op) => { const n = 14; let d = ""; for (let i = 0; i <= n; i++) { const a = (i % n) / n * 6.283, q = 1 + (hash(seed + (i % n) * 3.1) - 0.5) * 0.14; const p = [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; d += (i ? "L" : "M") + r1(p[0]) + "," + r1(p[1]); } return `<path d="${d}Z" fill="${col}" opacity="${op}"/>`; };
const shell = (s, body) => { const z = s.push ?? 1, [px, py] = s.at ?? [540, 960]; return z === 1 && !s.dx ? body : `<g transform="translate(${r1(px * (1 - z) + (s.dx ?? 0))} ${r1(py * (1 - z) + (s.dy ?? 0))}) scale(${Math.round(z * 1e4) / 1e4})">${body}</g>`; };
const wallShadow = (R, s, t) => { if (!s) return ""; const id = KU.uid("w"), { pose, ...o } = s; return `<clipPath id="${id}"><path d="${R.wallClip}"/></clipPath><g clip-path="url(#${id})">${kunShadow(pose, { t, ...o })}</g>`; };

// =====================================================================================================================================
// LAMP: the two of them on the mat, one camera for 1, 12, 13, 30, 33
// =====================================================================================================================================
export const LAMPCAM = KP.push("LAMP", 1.17, [560, 980]);   // key-I1, about 20 % tighter
export const SITS = { k: 351, x: 676, y: 1918 }, SWAPS = { k: 348, x: 742, y: 1942 };
export function lampTwo(s, t) {
  const R = KR.room("LAMP", t, { over: LAMPCAM, ...s.room }), P0 = s.swap ? SWAPS : SITS, k = s.k ?? P0.k, x = s.x ?? P0.x, y = s.y ?? P0.y;
  const q = (s.swap ? duoSwap : duoSit)({ x, y, k, t, mode: s.mode, hold: s.hold, girl: s.girl, mama: s.mama, gh: s.gh, mh: s.mh, pose: s.pose });
  const { b1, H1, b2, H2, N } = q, L = { dir: 1, ...s.lit }, fl = y + 6;
  const ground = blot(x + (s.swap ? 30 : 60), fl - 24, 1.25 * k, 0.17 * k, 3, "#1c0c24", 0.5) + blot(x - 1.35 * k, y - (s.swap ? 0.3 : 0.42) * k + 4, 0.85 * k, 0.1 * k, 8, "#1c0c24", 0.5);
  const back = lit(H2.back + b2.back + b2.front + H2.front, { ...L, amt: 1.15 }) + (b2.handsUnder ? b2.handsUnder : "");
  // the front one throws a soft edge of shade on the one behind
  const front = lit(H1.back + b1.back + b1.front + H1.front, L), nail = s.pose === "combing" && !s.hold?.show ? "" : N.svg, hands = b2.hands + b1.hands;
  const body = R.back + wallShadow(R, s.shadow, t) + R.floor + R.mid + ground + back + front + nail + hands + (s.over ? s.over(q) : "") + R.front + R.light;
  return { svg: shell(s, body), q, R };
}

// =====================================================================================================================================
// FACE
// =====================================================================================================================================
function couple(s, t) {   // Mama in front, the girl behind her on screen left, her hand on the neck
  const m0 = { pose: "bust", x: 640, y: 1150, k: 470, t, seed: 2, ...s.mama }, { pose: mp, ...ms } = m0, face = s.mh ?? {};
  let b1 = mamaBody(mp === "reachBack" ? "bust" : mp, ms), H1 = kunHead({ ...b1.at.headAt, bodyYaw: 30, expr: "warm", t, seed: 2, hair: { mode: "side", len: 2.05 }, ...face, x: b1.at.headAt.x + (face.dx ?? 0) * ms.k, y: b1.at.headAt.y + (face.dy ?? 0) * ms.k });
  const nape = s.nape ? s.nape(b1, H1) : [b1.at.nape[0], b1.at.nape[1]], N = neckHold(s.mode ?? "press", { nape, dy: 0, k: ms.k * (s.nailK ?? 0.9), t, bent: 1, grey: ms.skinGrey, ...s.hold });
  const g0 = { x: 250, y: 1010, k: 340, t, seed: 1, ...s.girl }, far = s.free ? s.girl?.far : { ...N.arm, l: [0.95, 0.9], ...s.arm }, b2 = girlBody("bust", { ...g0, ...(far ? { far } : {}) }), H2 = girlHead({ ...b2.at.headAt, expr: "puzzled", look: [0.8, 0.5], t, seed: 1, ...s.gh });
  if (mp === "reachBack") b1 = mamaBody("reachBack", { ...ms, nape: [N.at.head[0], N.at.head[1]], wrist: b2.at.handFar?.wrist ? [b2.at.handFar.wrist[0] + (s.gripDx ?? 0), b2.at.handFar.wrist[1] + (s.gripDy ?? 0)] : undefined });
  return { b1, H1, b2, H2, N };
}
export function faceMama(s, t) {
  const R = KR.room("FACE", t, { bare: false, over: s.cam ?? {}, ...s.room }), q = couple(s, t), { b1, H1, b2, H2, N } = q, L = { dir: 1, ...s.lit };
  const girl = lit(H2.back + b2.back + b2.front + H2.front, { ...L, sh: 26 }), mama = lit(H1.back + b1.back + b1.front + H1.front, { ...L, sh: 44, ink: Math.max(6, Math.round((s.mama?.k ?? 470) * 0.018)) });
  const smoke = s.smoke && s.smoke.u > 0 && s.smoke.u < 1 ? KX.curl({ x: N.at.head[0], y: N.at.head[1] - 10, k: (s.mama?.k ?? 470) / 25.5 * 1.7, t, u: s.smoke.u }).svg : "";
  const body = R.back + wallShadow(R, s.shadow, t) + R.floor + R.mid + girl + b2.handsUnder + mama + (s.noNail ? "" : N.svg) + (s.free && !s.handTop ? "" : b2.hands) + b1.hands + smoke + (s.over ? s.over(q) : "") + R.front + R.light;
  return { svg: shell(s, body), q, R };
}
// shot 3: the girl's face; Mama only the back of her head and a cheek at the right edge; the wall straight behind for the shadow
const CAM3 = KP.push("LAMP", 1.9, [470, 560]);
export function overShoulder(s, t) {
  const R = KR.room("LAMP", t, { over: CAM3, ...s.room }), q = couple(s, t), { b1, H1, b2, H2, N } = q;
  const body = R.back + wallShadow(R, s.shadow, t) + R.floor + R.mid + lit(H2.back + b2.back + b2.front + H2.front, { dir: 1, sh: 40, ink: 9 }) + b2.handsUnder + lit(H1.back + b1.back + b1.front + H1.front, { dir: 1, sh: 60, amt: 1.5, ink: 10, rim: 0 }) + N.svg + b2.hands + R.front + R.light;
  return { svg: shell(s, body), q, R };
}
// shot 32: Mama over the child's crown; Papa's light runs through the cane and over her
export function faceLast(s, t) {
  const R = KR.room("FACE", t, { bare: true, over: s.cam ?? {}, lamp: 1, lantern: s.lantern ?? 0, lanternSwing: s.swing, ...s.room }), m = { x: 560, y: 1190, k: 500, t, seed: 2, ...s.mama };
  const b1 = mamaBody("bust", { ...m }), H1 = kunHead({ ...b1.at.headAt, expr: "warm", t, seed: 2, hair: { mode: "back", len: 2.6 }, ...s.mh }), H2 = girlHead({ x: 800, y: 1790, k: 440, yaw: 20, roll: 14, expr: "sweetSmile", look: [-0.8, -0.6], t, seed: 1, hair: { mode: "loose" }, ...s.gh });
  const id = KU.uid("p"), P = `<g id="${id}">${H1.back + b1.back + b1.front + H1.front}</g>`, mk = KU.uid("p"), st = KR.stripeMask("FACE", t, { kind: "lantern", swing: s.swing, amt: (s.lantern ?? 0) * 1.1 });
  const stripes = (s.lantern ?? 0) > 0.02 ? `<mask id="${mk}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><use href="#${id}"/></mask><g mask="url(#${mk})" style="mix-blend-mode:soft-light">${st.svg}</g><g mask="url(#${mk})" style="mix-blend-mode:screen" opacity=".4">${st.svg}</g>` : "";
  const body = R.back + R.floor + R.mid + lit(P, { dir: 1, sh: 44, ink: 8 }) + stripes + b1.hands + lit(H2.back + H2.front, { dir: 1, sh: 40, ink: 8 }) + R.front + R.light;
  return { svg: shell(s, body), q: { b1, H1, H2 }, R };
}

// =====================================================================================================================================
// NECK
// =====================================================================================================================================
export function neck(s, t) {
  const N = neckClose({ t, ...s.o }); let body = N.svg;
  if (s.warm > 0) { const id = KU.uid("g"); body += `<linearGradient id="${id}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${E.flame}" stop-opacity="${r1(0.55 * s.warm * 100) / 100}"/><stop offset=".55" stop-color="${E.halo}" stop-opacity="${r1(0.2 * s.warm * 100) / 100}"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></linearGradient><rect width="1080" height="1920" fill="url(#${id})" style="mix-blend-mode:screen"/>`; }
  return { svg: shell(s, body), q: N };
}
const FR = { lampTwo, faceMama, overShoulder, faceLast, neck };
export const frame = (s, t) => { const f = FR[s.fr]; if (!f) throw new Error(`kun scene-mat: no framing "${s.fr}" (have ${Object.keys(FR).join(", ")})`); return f(s, t).svg; };
export const full = (s, t) => FR[s.fr](s, t);

// =====================================================================================================================================
// THE MOTION. All times are board seconds (timing.json).
// =====================================================================================================================================
export const SHOTS = [1, 2, 3, 4, 5, 6, 7, 12, 13, 14, 15, 18, 29, 30, 31, 32, 33];
export const moodOf = (n, t) => (n === 13 ? ["dread", "calm", Math.min(ease((t - 36.6) / 1.2), ease((39.8 - t) / 0.6))] : n === 29 ? ["moon", "moon", 0] : n === 30 ? ["calm", "calm", 0] : n === 32 ? ["lantern", "lantern", 0] : ["dread", "dread", 0]);
const WARM = { yaw: 12, roll: -11, hair: { mode: "side", len: 2.0 } }, GIRL1 = { yaw: 38, roll: -12 };
const tk0 = (x, id, t) => x?.talk?.(id, t) ?? 0;
// hair and plaits lag: where a head was a moment ago, from its own tracks (hh and degrees only)
const pastOf = (f, k) => (tt) => { const v = f(tt); return { x: (v.x ?? 0) * k, y: 0, roll: v.roll ?? 0 }; };
const rl = (f, t) => ({ roll: f(t).roll ?? 0 });
const WALLSH = { hang: 1.6, alpha: 0.88, x: 772, y: 1232, h: 1108, dir: -1, seed: 3 };   // Mama's shadow in 1, 12, 13: it stands up from behind her and bends over the child

const S = {
  1(t, x) {
    const lean = 3 * go(t, 0.05, 1.25, 0.05), slide = go(t, 0.3, 0.55, 0.04), roll = (tt) => ({ roll: -11 - 1.2 * seg(tt, 0.36, 0.95) + 0.8 * slow(tt, 0.21) }), groll = (tt) => ({ x: 0.06 * go(tt, 0.05, 1.25), roll: -12 + 2.4 * go(tt, 0.1, 1.35) });
    return { fr: "lampTwo", push: 1 + 0.05 * seg(t, 0.3, 2.4), at: [592, 1000], mode: "pinch", hold: { bent: 0, glint: 0.85 + 0.15 * slow(t, 0.8, 1.2) },
      mama: { lean: 0.5 * slow(t, 0.2), sh: 0.1 * seg(t, 0.4, 1.2) }, girl: { lean: 1 + lean },
      mh: { ...WARM, ...rl(roll, t), expr: "warm", look: [lerp(-0.55, -0.95, slide), 0.1], talk: tk0(x, "L01", t), blink: blinks(t, 2, [[0, 0.7]]), past: pastOf(roll, 351) },
      gh: { ...GIRL1, ...rl(groll, t), expr: ex(t, [[0, "wonder"], [1.5, "held", 0.4]]), look: [0.8, 0.42], blink: blinks(t, 5, [[0, 0.9]]), past: pastOf(groll, 309) },
      shadow: { ...WALLSH, pose: "fingers", u: seg(t, 0.3, 2.2), reach: [lerp(330, 306, seg(t, 0.3, 2.2)), lerp(596, 622, seg(t, 0.3, 2.2))] } };
  },
  2(t) {
    const p = (t - 3.0) / 1.35, g = seg(t, 3.25, 4.45);
    return { fr: "neck", push: 1 + 0.045 * seg(t, 2.4, 4.5), at: [640, 960], o: { ...(p <= 0 ? { mode: "pinch", u: (t - 2.36) / 0.44 } : { mode: "pull", u: clamp(p) }), grey: lerp(0.1, 1, g) * (t < 3.2 ? seg(t, 2.9, 3.3) : 1), lift: seg(t, 3.3, 4.2), tremble: tk(t, [[2.6, 0], [2.95, 0.5], [3.9, 0.7], [4.4, 0.2]]) } };
  },
  3(t, x) {
    const up = go(t, 5.68, 5.95), g = (tt) => ({ x: 0.03 * seg(tt, 5.7, 6.2), roll: -9 + 5 * go(tt, 5.78, 6.25) }), talk = tk0(x, "L03", t);
    return { fr: "overShoulder", push: 1 + 0.04 * seg(t, 4.5, 6.9), at: [420, 860], mode: "pinch", hold: { out: 0.95, bent: 1 }, nailK: 0.62,
      mama: { x: 905, y: 1290, k: 700, lean: 0.6 * slow(t, 0.2), skinGrey: 0.12 }, mh: { yaw: 82, roll: -6, bodyYaw: 60, expr: "warm", look: [1, 0], dx: 0.05, blink: 0 }, arm: { l: [0.86, 0.84] },
      girl: { x: 330, y: 1230, k: 540, lean: 1 + 1.5 * seg(t, 5.6, 6.3), sh: 0.15 * seg(t, 5.7, 6.2) },
      gh: { yaw: tk(t, [[4.5, 30], [5.76, 30], [6.15, 24]]), ...rl(g, t), expr: "puzzled", look: [lerp(0.85, 0.7, up), lerp(0.55, -0.5, up)], talk, blink: blinks(t, 9, [[5.5, 6.2]]), past: pastOf(g, 475) },
      shadow: { pose: "close", x: 905, y: 1420, h: 1500, dir: -1, u: seg(t, 5.0, 6.6), reach: [lerp(250, 232, seg(t, 5.0, 6.6)), lerp(560, 640, seg(t, 5.0, 6.6))], kid: { x: 210, y: 1010, k: 400 }, seed: 3 } };
  },
  4(t) {
    const bk = clamp(Math.floor((t - 7.5) * 30 + 1) / 4), m = (tt) => ({ roll: -5 + 3 * seg(tt, 7.6, 8.6) + 0.8 * slow(tt, 0.2) }), bl = t > 8.35 && t < 8.95 ? Math.sin(Math.PI * clamp((t - 8.35) / 0.6)) ** 0.7 : 0;
    return { fr: "faceMama", push: 1 + 0.06 * seg(t, 6.9, 9.4), at: [640, 860], mode: "pinch", hold: { out: 0.62, bent: 1, glint: 0.7 },
      mama: { x: 612, y: 1222, k: 590, lean: 0.8 * slow(t, 0.17), skinGrey: 0.12 }, mh: { yaw: 16, ...rl(m, t), expr: ex(t, [[6.9, "warm"], [8.0, "eager", 0.9]]), look: [tk(t, [[6.9, 0.1], [7.7, 0.1], [8.1, -0.1]]), 0.05], eyeBlack: { L: bk, R: 0 }, blink: bl, past: pastOf(m, 590) },
      girl: { x: 176, y: 1000, k: 330, lean: 2 + 0.6 * slow(t, 0.26, 1) }, gh: { yaw: 40, roll: -8 + 1.2 * slow(t, 0.19), pitch: 6, expr: ex(t, [[6.9, "uneasy"], [8.6, "held", 0.4]]), look: [0.85, 0.7], blink: blinks(t, 5) } };
  },
  5(t, x) {
    const pain = t >= 10.55 && t < 10.86, un = go(t, 9.5, 10.45, 0), sn = seg(t, 11.1, 11.35), shake = t > 10.85 && t < 11.1 ? Math.sin((t - 10.85) * 38) * 0.03 * (1 - (t - 10.85) / 0.25) : 0;
    const back = seg(t, 10.58, 10.84) * (1 - seg(t, 10.95, 11.2)), m = (tt) => ({ x: 0, roll: tk(tt, [[9.4, -3], [10.5, -5], [10.66, 3], [11.0, -2], [11.45, -9]]) });
    const kM = 420, off = [-0.34 * back + shake, -0.2 * back + Math.abs(shake)];
    return { fr: "faceMama", push: 1 + 0.035 * seg(t, 9.4, 12.2), at: [560, 900], mode: "pinch", hold: { out: 0.62, bent: 1, glint: 0.6 }, smoke: { u: (t - 10.55) / 1.0 },
      mama: { pose: "reachBack", x: 690, y: 1270, k: kM, u: un, snatch: sn, lean: tk(t, [[10.5, 0], [10.66, -3], [11.1, 0], [12.2, 0.5]]), skinGrey: 0.12 }, handOff: off, gripDx: -8, gripDy: -6,
      mh: { yaw: tk(t, [[9.4, 18], [11.1, 18], [11.5, 4]]), ...rl(m, t), expr: ex(t, [[9.4, "warm"], [10.55, "pain", 0.08], [10.84, "eager", 0.2]]), look: [tk(t, [[9.4, 0.2], [9.7, -0.2], [10.6, 0], [11.0, 0], [11.15, -0.95]]), 0.05], turn: 0.25, talk: tk0(x, "L05", t), blink: pain ? 0.5 : blinks(t, 2, [[10.4, 11.5]]), past: pastOf(m, kM) },
      girl: { x: 214, y: 1040, k: 330, lean: tk(t, [[9.4, 1], [10.55, 1], [10.72, -3], [11.15, -1.5], [11.35, 1.5]]) }, gh: { yaw: 38, roll: tk(t, [[9.4, -7], [10.6, -7], [10.8, -12], [11.5, -6]]), expr: ex(t, [[9.4, "uneasy"], [10.62, "fear", 0.13], [11.3, "held", 0.2]]), look: [0.8, 0.55], blink: blinks(t, 5, [[10.4, 11.7]]) } };
  },
  6(t, x) {
    const yaw = tk(t, [[12.34, 32], [12.72, -34]]), cry = seg(t, 12.8, 13.2), g = (tt) => ({ roll: tk(tt, [[12.34, -6], [12.72, 5], [13.6, 7]]) });
    return { fr: "faceMama", push: 1 + 0.035 * seg(t, 12.2, 14.6), at: [420, 860], mode: "pinch", hold: { out: 0.62, bent: 1, glint: 0.6 },
      mama: { x: 720, y: 1300, k: 470, lean: 0.6 * slow(t, 0.18), skinGrey: 0.12 }, mh: { yaw: 14, roll: -4 + 1.5 * seg(t, 13.8, 14.3), expr: "listening", look: [tk(t, [[13.88, 0.25], [14.12, -0.95]]), 0.02], turn: 0.25, tremble: cry, mouthShake: cry, blink: blinks(t, 2, [[13.6, 14.6]]) }, throat: cry,
      girl: { x: 268, y: 1050, k: 390, lean: 1, sh: 0.25 * seg(t, 12.7, 13.2), breath: 1 - seg(t, 12.6, 13) }, gh: { yaw, bodyYaw: 35, ...rl(g, t), expr: ex(t, [[12.2, "held"], [12.55, "wonder", 0.3], [13.9, "uneasy", 0.4]]), look: [tk(t, [[12.22, 0.7], [12.32, -0.9]]), -0.12], talk: tk0(x, "L06", t), blink: Math.max(blinks(t, 7), Math.sin(Math.PI * clamp((t - 12.42) / 0.22))), past: pastOf(g, 343) } };
  },
  7(t) {
    if (t < 16.4) {
      const u = go(t, 14.75, 15.9, 0.04), g = (tt) => ({ x: 0.5 * seg(tt, 14.75, 15.9), roll: tk(tt, [[14.7, -4], [15.3, 9], [15.9, 14]]) });
      return { fr: "faceMama", push: 1 + 0.03 * seg(t, 14.6, 16.4), at: [560, 960], free: true, noNail: false, hold: { out: 0.62, bent: 1, glint: 0.4 },
        mama: { x: 742, y: 1330, k: 480, skinGrey: 0.12 }, mh: { yaw: 15, roll: -3, expr: "listening", look: [lerp(0.1, -0.6, seg(t, 15.4, 15.8)), 0.1], turn: 0.25, tremble: 1, blink: 0 }, throat: 1,
        girl: { x: lerp(210, 330, u), y: lerp(1050, 1030, u), k: 410, lean: lerp(2, 17, u), near: { wrist: [lerp(420, 500, u), lerp(1330, 1300, u)], pose: "holdComb", hold: "comb", ang: 10, l: [0.8, 0.7] } },
        gh: { yaw: lerp(34, 46, u), ...rl(g, t), pitch: 6 * u, expr: ex(t, [[14.6, "uneasy"], [15.88, "fear", 0.14]]), look: [0.9, tk(t, [[14.7, 0.2], [15.4, 0.1], [15.86, 0.55]])], blink: blinks(t, 7, [[15.6, 16.4]]), past: pastOf(g, 360) } };
    }
    return { fr: "faceMama", push: 1, free: true, noNail: true, cam: { F: 3000 }, mama: { x: 575, y: 1420, k: 1240, skinGrey: 0.12 }, mh: { yaw: 10, roll: -4, expr: "listening", look: [-0.7, 0.2], turn: 0.25, tremble: 1, dy: -0.06 }, throat: 1.25,
      girl: { x: -150, y: 1500, k: 900, lean: 14 }, gh: { yaw: 52, roll: 12, expr: "fear", look: [0.9, 0.25], blink: blinks(t, 7, [[16.4, 17.0]]) } };
  },
  12(t) {
    const st1 = seg(t, 34.72, 35.18), up = seg(t, 35.19, 35.3), st2 = seg(t, 35.31, 35.74), v = t < 35.19 ? st1 : t < 35.3 ? 1 - up : st2, off = Math.sin(Math.PI * clamp((t - 35.17) / 0.15)), drop = seg(t, 35.95, 36.5), lu = (t - 35.36) / 0.72, land = lu < 1;
    const H = [lerp(452, 474, v) - 46 * off, lerp(760, 1010, v)];
    return { fr: "lampTwo", push: 1 + 0.03 * seg(t, 34.6, 36.6), at: [592, 1000], mode: land ? "land" : "press", hold: { u: clamp(lu), out: t < 35.8 ? 0.72 : lerp(0.72, 0.1, seg(t, 35.8, 36.0)), bent: 1, tremble: 0.5 * seg(t, 35.75, 35.9) },
      mama: { lean: -0.6 + 1.6 * drop, sh: 0.5 * (1 - drop), breath: 1 }, mh: { ...WARM, roll: -11 + 3 * drop, expr: ex(t, [[34.6, "blank"], [35.98, "warm", 0.5]]), look: [lerp(0.2, -0.2, drop), 0.15], turn: 0.25 * (t < 35.98 ? 1 : 0), blink: Math.max(blinks(t, 2), Math.sin(Math.PI * clamp((t - 36.02) / 0.5))) },
      girl: { lean: 3 + 1.5 * seg(t, 35.7, 35.95), near: { grip: H, pose: "holdComb", hold: "comb", ang: lerp(-26, 12, v), combAng: lerp(-34, 22, v), l: [0.86, 0.8], top: true } },
      gh: { ...GIRL1, roll: -10 + 2 * seg(t, 35.7, 35.95), expr: ex(t, [[34.6, "held"], [35.76, "strain", 0.14], [36.25, "held", 0.3]]), look: [0.85, tk(t, [[34.7, 0.1], [35.4, 0.45]])], blink: blinks(t, 5) },
      shadow: { ...WALLSH, t: Math.min(t, 35.92), pose: "fingers", u: 0.75 + 0.25 * seg(Math.min(t, 35.92), 34.6, 36.4), reach: [306, 622] } };
  },
  13(t, x) {
    const turn = go(t, 36.7, 37.22, 0.05), hd = seg(t, 37.55, 38.4), lean = seg(t, 38.35, 39.0), jump = seg(t, 39.24, 39.36), m = (tt) => ({ roll: tk(tt, [[36.7, -8], [37.25, 3], [38.5, 5]]) });
    const W0 = [745, 1600], W1 = [452, 975], W = [lerp(W0[0], W1[0], hd) + 40 * Math.sin(Math.PI * hd), lerp(W0[1], W1[1], hd)], flip = hd > 0.42;
    return { fr: "lampTwo", push: 1.03 + 0.02 * seg(t, 36.6, 39.8), at: [560, 980], mode: "press", hold: { out: tk(t, [[39.2, 0.1], [39.8, 0.3]]), bent: 1, tremble: 0.5 * jump }, room: { dip: 0 },
      mama: { lean: tk(t, [[36.6, 1], [37.4, -1.5]]), near: hd > 0 ? { wrist: W, pose: flip ? "relax" : "rest", to: flip ? "open" : "relax", u: flip ? (hd - 0.42) / 0.58 : hd / 0.42, side: flip ? -1 : 1, ang: flip ? lerp(70, 26, (hd - 0.42) / 0.58) : lerp(0, -70, hd / 0.42), bendMax: 60, l: [0.78, 0.84], top: true } : undefined },
      mh: { ...WARM, yaw: lerp(12, -17, turn), bodyYaw: 30, ...rl(m, t), expr: "tender", look: [tk(t, [[36.62, -0.2], [36.74, -0.9]]), 0.15], talk: tk0(x, "L12", t), blink: blinks(t, 4, [[36.6, 37.4]]), past: pastOf(m, 351) },
      girl: { lean: 3 - 1.5 * seg(t, 37.4, 38.1), sh: 0.4 * (1 - seg(t, 37.4, 38.2)) }, gh: { ...GIRL1, roll: -10 + 13 * lean - 6 * jump, expr: ex(t, [[36.6, "held"], [37.4, "tender", 0.6], [39.26, "fear", 0.14]]), look: [0.85, lerp(tk(t, [[37.0, 0.2], [37.4, -0.05]]), 0.5, jump)], blink: Math.max(blinks(t, 5, [[39, 39.8]]), 0.75 * Math.sin(Math.PI * clamp((t - 38.45) / 0.7))) },
      shadow: { ...WALLSH, pose: "sit", u: clamp((t - 36.7) / 1.0) } };
  },
  14(t) {
    const out = tk(t, [[39.8, 0.12], [39.95, 0.2], [40.4, 0.26], [40.66, 0.24], [40.8, 0.42], [41.3, 0.3], [42, 0.36]]);
    return { fr: "neck", push: 1.02 + 0.04 * seg(t, 39.8, 42), at: [640, 930], o: { mode: "slip", u: tk(t, [[40.62, 0], [40.86, 0.42], [41.25, 0.05], [42, 0.12]]), out, bent: 1, grey: tk(t, [[39.8, 0.3], [42, 0.75]]), tremble: tk(t, [[39.8, 0.6], [40.7, 1.1], [42, 1.3]]), push: 1 } };
  },
  15(t, x) {
    const B = t >= 43.9, up = go(t, 42.02, 42.5, 0.05), nl = seg(t, 42.2, 43.2), pt = go(t, 43.95, 44.35, 0.05), eyes = seg(t, 44.62, 44.76), kM = B ? 560 : 450, X0 = B ? 560 : 650, Y0 = B ? 1290 : 1230, m = (tt) => ({ roll: tk(tt, [[42.0, -4], [42.5, 2], [43.9, 2], [44.6, 2], [45.0, -7]]) });
    const shiv = 3 * Math.sin(t * 41) * nl, nearW = [X0 - 0.52 * kM + shiv, Y0 + lerp(1.3, 0.62, up) * kM], farW = [X0 + 0.62 * kM - shiv, Y0 + lerp(1.3, 0.52, up) * kM];
    const near = { wrist: nearW, pose: "rest", to: "openFear", u: up, ang: lerp(0, -52, up), l: [0.72, 0.7], nails: nl * 1.1, top: true, bendMax: 60 };
    const far = B ? { wrist: [X0 + lerp(0.62, 0.95, pt) * kM, Y0 + lerp(0.52, 0.42, pt) * kM], pose: "openFear", to: "point", u: pt, side: 1, ang: lerp(-96, -8, pt), l: [0.72, 0.72], nails: 1.1, bendMax: 60 } : { wrist: farW, pose: "openFear", side: -1, ang: lerp(20, 62, up), l: [0.72, 0.7], bend: -1, nails: nl * 1.1, bendMax: 60 };
    return { fr: "faceMama", push: 1 + 0.03 * seg(t, B ? 43.9 : 42, B ? 45.5 : 43.9), at: [560, 940], mode: "press", hold: { out: 0.3, bent: 1, tremble: 1 },
      mama: { x: X0, y: Y0, k: kM, near, far, skinGrey: lerp(0.15, 0.85, nl), nails: nl, sh: 0.4 * up, lean: 0.4 * slow(t, 0.3) },
      mh: { yaw: B ? tk(t, [[43.9, 34], [44.62, 34], [45.0, 8]]) : 18, ...rl(m, t), pitch: B ? 0 : 9 * up, expr: "frightened", turn: 0.6, grey: 0.24 + 0.05 * nl, look: B ? [lerp(0.9, -0.95, eyes), 0.05] : [tk(t, [[42.1, 0.1], [42.4, -0.35], [42.95, -0.35], [43.15, 0.5]]), 0.75], talk: tk0(x, "L14", t), blink: blinks(t, 2, [[42, 42.6], [44.3, 45.2]]), past: pastOf(m, kM), hair: { mode: "side", len: 2.6 } },
      girl: { x: B ? 150 : 205, y: B ? 1010 : 1010, k: B ? 350 : 330, lean: 3 + 0.5 * Math.sin(t * 9) * 0.3 }, gh: { yaw: 38, roll: -6, expr: B ? ex(t, [[43.9, "strain"], [44.9, "tearful", 0.3]]) : "strain", look: [0.8, 0.3], blink: blinks(t, 5) } };
  },
  18(t) {
    const op = seg(t, 52.26, 52.4), cry = seg(t, 52.43, 52.6), fl = go(t, 52.5, 52.68, 0.1), m = (tt) => ({ roll: tk(tt, [[52.1, -4], [52.4, -4], [52.75, 6], [53.7, 3]]) });
    return { fr: "faceMama", push: 1 + 0.04 * seg(t, 52.1, 53.7), at: [600, 900], mode: "press", hold: { out: 0.34, bent: 1, tremble: 1.2 },
      mama: { x: 640, y: 1250, k: 540, skinGrey: 0.7, sh: 0.5 * cry, lean: -2 * cry }, mh: { yaw: tk(t, [[52.1, 4], [52.6, 16]]), ...rl(m, t), pitch: -5 * cry, expr: { name: "frightened", open: lerp(1.0, 1.36, cry), mo: 0.02 + 0.055 * op + 0.05 * cry * (0.75 + 0.25 * Math.sin(t * 21)), mr: 0.75, mw: 0.6, ms: -0.2, my: 0.012 * cry }, turn: 0.6, grey: lerp(0.28, 0.44, seg(t, 52.3, 53.6)), look: [tk(t, [[52.1, -0.7], [52.5, -0.3], [52.62, 0.1]]), 0.1 + 0.3 * cry], tremble: cry, blink: 0, past: pastOf(m, 540), hair: { mode: "side", len: 2.6 } }, throat: cry,
      girl: { x: 196 - 26 * fl, y: 1040, k: 360, lean: 2 - 7 * fl, sh: 0.7 * fl }, gh: { yaw: 36, roll: -6 - 7 * fl, expr: ex(t, [[52.1, "uneasy"], [52.48, "fear", 0.13]]), look: [0.9, 0.1], blink: Math.sin(Math.PI * clamp((t - 52.48) / 0.2)) } };
  },
  29(t) {
    const u = t < 78.0 ? lerp(0, 0.45, clamp((t - 77.3) / 0.7)) : lerp(0.45, 1, clamp((t - 78.0) / 0.22)), heal = seg(t, 78.12, 78.55);
    return { fr: "neck", push: 1 + 0.04 * seg(t, 77.3, 78.8), at: [640, 990], warm: 0.9 * seg(t, 78.3, 78.8), o: { mode: "set", u, who: "kun", hairOver: 1, moon: heal < 0.5, heal, glint: 1 } };
  },
  30(t, x) {
    const K = [79.3, 80.3, 81.2]; let stroke = 0, lift = 0; for (const a of K) { const f = t - a + 0.12; if (f >= 0) { stroke = f < 0.5 ? ease(f / 0.5) : 1 - ease((f - 0.5) / 0.38); lift = f >= 0.5 && f < 0.88 ? Math.sin(Math.PI * (f - 0.5) / 0.38) : 0; if (f >= 0.88) stroke = 0; } }
    const rb = seg(t, 80.5, 81.05), rs = Math.sin((t - 81.0) * 9) * seg(t, 81.0, 81.15), m = (tt) => ({ roll: 13 + 1.5 * slow(tt, 0.25) }), k = SWAPS.k, X = SWAPS.x, Y = SWAPS.y, kg = 1.08 * k, np = [X - 0.15 * kg, Y - 1.88 * kg];
    return { fr: "lampTwo", swap: true, pose: "combing", push: 1.1 + 0.03 * seg(t, 78.8, 81.6), at: [560, 960], hold: {}, room: {},
      mama: { stroke, lift, lean: 6, near: { top: true } }, mh: { yaw: 36, ...rl(m, t), expr: "tender", look: [0.3, 0.75], talk: tk0(x, "L21", t), blink: blinks(t, 4), hair: { mode: "back", len: 2.5 }, past: pastOf(m, k) },
      girl: { k: kg, lean: -2 - 1.5 * stroke, near: rb > 0 ? { wrist: [lerp(X + 0.36 * kg, np[0] - 0.2 * kg, rb) - 90 * Math.sin(Math.PI * rb), lerp(Y - 0.7 * kg, np[1] + 0.02 * kg, rb) + 8 * rs], pose: "rest", to: "close", u: rb, ang: lerp(0, -34, rb), bend: 1, l: [0.68, 0.66], bendMax: 60, top: true } : undefined },
      gh: { yaw: 24, roll: 12 + 3 * stroke, expr: { name: "sweetSmile", open: 0.52, low: 0.22, ms: 0.7 }, look: [0.1, 0.45], blink: blinks(t, 6) },
      shadow: null };
  },
  31(t) { const u = t < 82.3 ? lerp(0, 0.62, ease((t - 81.66) / 0.62)) : lerp(0.62, 1, clamp((t - 82.3) / 0.5)); return { fr: "neck", push: 1 + 0.05 * seg(t, 81.6, 83.3), at: [640, 900], o: { mode: "comb", u, who: "girl", grey: seg(t, 82.35, 83.1), glint: seg(t, 82.2, 82.4) } }; },
  32(t) {
    const run = seg(t, 83.55, 84.0), sw = 0.5 + 0.5 * Math.sin((t - 83.5) * lerp(5.2, 7.5, seg(t, 83.6, 86))), dr = seg(t, 84.98, 85.12), bk = seg(t, 85.72, 85.86), hy = tk(t, [[85.06, 26], [85.36, -30], [85.8, -30], [86.12, 24]]), m = (tt) => ({ roll: tk(tt, [[83.3, 9], [84.2, 6], [85.06, 6], [85.4, -6], [85.8, -6], [86.15, 9]]) });
    return { fr: "faceLast", push: 1 + 0.045 * seg(t, 83.3, 86.2), at: [540, 860], lantern: 0.95 * run, swing: sw,
      mama: { lean: 4 - 4 * dr + 3 * bk, sh: 0.5 * seg(t, 84.15, 84.4), near: { hide: true }, far: { hide: true } },
      mh: { yaw: hy, bodyYaw: 30, pitch: tk(t, [[83.3, 12], [85.0, 10], [85.3, 0], [85.8, 0], [86.1, 11]]), ...rl(m, t), expr: ex(t, [[83.3, "tender"], [83.42, { name: "tender", open: 1.12, low: 0, bi: 0.03 }, 0.2], [83.8, { name: "blank", open: 1.16, bi: 0.036, ms: -0.1 }, 0.25], [84.2, "frightened", 0.3], [85.3, "shocked", 0.2]]), look: [tk(t, [[83.3, 0.35], [84.98, 0.35], [85.1, -0.95], [85.72, -0.95], [85.84, 0.5]]), tk(t, [[83.3, 0.8], [84.98, 0.8], [85.1, 0], [85.72, 0], [85.84, 0.85]])], blink: blinks(t, 3, [[83.3, 84.0], [84.9, 86.2]]), past: pastOf(m, 500) } };
  },
  33(t, x) {
    const slide = go(t, 87.62, 87.9, 0.05), g = (tt) => ({ roll: 13 + 1.5 * seg(tt, 87.7, 88.3) }), m = (tt) => ({ roll: 12 + 1.2 * slow(tt, 0.3) });
    return { fr: "lampTwo", swap: true, pose: "kneelBehind", push: 1 + 0.05 * seg(t, 86.5, 88.8), at: [592, 1000], mode: "pinch", hold: { out: 0.66, glint: 1 },
      mama: { lean: 9 + 1.5 * seg(t, 87.0, 87.6), sh: 0.3 }, mh: { yaw: 38, ...rl(m, t), expr: ex(t, [[86.2, "shocked"], [87.4, { name: "shocked", mo: 0.055, mw: 0.44, bi: 0.045, open: 1.2 }, 0.5]]), look: [tk(t, [[86.9, 0.45], [87.1, 0.55]]), 0.75], blink: blinks(t, 3, [[86.2, 87.2]]), hair: { mode: "back", len: 2.5 } },
      girl: { k: 1.08 * SWAPS.k, lean: 1 * slow(t, 0.2) }, gh: { yaw: 20, ...rl(g, t), expr: "sweetSmile", look: [lerp(-0.25, -0.92, slide), lerp(0, -0.25, slide)], talk: tk0(x, "L23", t), blink: blinks(t, 6, [[86.2, 86.8], [87.4, 88.4]]), past: pastOf(g, 330) },
      shadow: { pose: "small", x: 830, y: 1232, h: 770, alpha: 0.88, dir: -1, u: 1, reach: [lerp(640, 612, seg(t, 86.4, 88.7)), lerp(500, 512, seg(t, 86.4, 88.7))], spread: lerp(0.1, 1, seg(t, 86.4, 88.7)) } };
  },
};
export const stateOf = (n, t, x = {}) => { const f = S[n]; if (!f) throw new Error(`kun scene-mat: shot ${n} is not mine (have ${SHOTS.join(", ")})`); return f(t, x); };
export const draw = (n, t, x = {}) => frame(stateOf(n, t, x), t);

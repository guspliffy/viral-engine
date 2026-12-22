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
//     faceShelf { k, x, y, mama, mh, girl, gh, hold }   at the shelf: tin, cloth with the loops, Mama bent under it, the girl behind her                              shot 18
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
const blinks = (t, seed, no = []) => (no.some(([a, b]) => t > a && !(t < a + 0.27 && blinkAt(a, seed) > 0) && (t < b || (t < b + 0.27 && blinkAt(b, seed) > 0))) ? 0 : blinkAt(t, seed));   // a blink that starts inside a no-window is left out whole, one that runs into it is finished

// ---------- light on people: a soft violet shadow side away from the lamp, one 4 px rim just inside the ink on the lamp's side. Crisp, never a veil.
export function lit(svg, o = {}) {
  if (!svg) return ""; const id = KU.uid("l"), dir = o.dir ?? 1, amt = o.amt ?? 1, w = o.w ?? 4, sh = (o.sh ?? 34) * dir, moon = o.moon;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1200" height="2040" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.35)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.42)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="${moon ? "#0e0b2c" : "#2a1240"}" flood-opacity="${r1(0.5 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.35)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${moon ? E.moonRim : o.col ?? E.rim}" flood-opacity="${o.rim ?? 0.9}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const blot = (cx, cy, rx, ry, seed, col, op) => { const n = 14; let d = ""; for (let i = 0; i <= n; i++) { const a = (i % n) / n * 6.283, q = 1 + (hash(seed + (i % n) * 3.1) - 0.5) * 0.14; const p = [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; d += (i ? "L" : "M") + r1(p[0]) + "," + r1(p[1]); } return `<path d="${d}Z" fill="${col}" opacity="${op}"/>`; };
const star = (x, y, r) => `<path d="M${[[0, -2.2], [0.36, -0.36], [1.8, 0], [0.36, 0.36], [0, 2.2], [-0.36, 0.36], [-1.8, 0], [-0.36, -0.36]].map(([a, b]) => `${r1(x + a * r)},${r1(y + b * r)}`).join("L")}Z" fill="${E.glint}"/>`;   // the nail's one glint, over the fingers
const shell = (s, body) => { const z = s.push ?? 1, [px, py] = s.at ?? [540, 960]; return z === 1 && !s.dx ? body : `<g transform="translate(${r1(px * (1 - z) + (s.dx ?? 0))} ${r1(py * (1 - z) + (s.dy ?? 0))}) scale(${Math.round(z * 1e4) / 1e4})">${body}</g>`; };
// a forearm drawn once more, elbow to wrist, over the person it reaches across (the upper arm stays where it is)
const foreClip = (svg, A, Z, w) => { const an = Math.atan2(Z[1] - A[1], Z[0] - A[0]), id = KU.uid("f"), c = Math.cos(an), n = Math.sin(an), P = [[-0.25, 1], [-0.75, 0.75], [-1, 0], [-0.75, -0.75], [-0.25, -1]].map(([u, v]) => [A[0] + (c * u - n * v) * w, A[1] + (n * u + c * v) * w]).concat([[Z[0] + n * w, Z[1] - c * w], [Z[0] - n * w, Z[1] + c * w]]); return `<clipPath id="${id}"><path d="M${P.map((p) => p.map(r1).join(",")).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
// Mama's nape round the nail: her hair is held aside there, a clear patch of skin that runs into the neck; a hint of grey where the iron goes in
function bareNape(q, k, grey) {
  const [x, y] = q.N.at.entry, p = (a, b) => `${r1(x + a * k)},${r1(y + b * k)}`, id = KU.uid("n"), skin = mix(M.skin, M.ghost, grey), line = Math.max(3.5, 0.026 * k);
  const back = `C${p(-0.066, 0.085)} ${p(-0.078, 0.04)} ${p(-0.082, -0.012)}`, hairline = `Q${p(-0.062, -0.022)} ${p(-0.05, 0.002)}Q${p(-0.048, -0.036)} ${p(-0.03, -0.044)}Q${p(-0.016, -0.04)} ${p(-0.008, -0.022)}Q${p(-0.004, -0.066)} ${p(0.034, -0.088)}`, O = `M${p(-0.04, 0.122)}${back}${hairline}L${p(0.072, -0.03)}L${p(0.098, 0.022)}L${p(0.012, 0.13)}Z`;
  const g = (r, op, sd) => { let d = ""; for (let i = 0; i <= 13; i++) { const a = (i % 13) / 13 * 6.283, v = r * (1 + 0.3 * (hash((i % 13) * 3.7 + sd) - 0.5)) * (Math.sin(a) > 0 ? 1.25 : 0.9); d += (i ? "L" : "M") + p(Math.cos(a) * v, 0.012 + Math.sin(a) * v); } return `<path d="${d}Z" fill="${mix(skin, M.ghostS, 0.6)}" opacity="${op}" stroke="${mix(skin, M.ghostS, 0.6)}" stroke-width="${r1(0.008 * k)}" stroke-linejoin="round"/>`; };
  return `<clipPath id="${id}"><path d="${O}"/></clipPath><path d="${O}" fill="${skin}"/><g clip-path="url(#${id})"><path d="M${p(-0.04, 0.122)}${back}${hairline}L${p(0.036, -0.06)}Q${p(-0.02, -0.03)} ${p(-0.045, 0.03)}Q${p(-0.04, 0.08)} ${p(-0.02, 0.13)}Z" fill="${M.skinS}" opacity=".5"/>${g(0.058, 0.3, 1)}${g(0.04, 0.45, 5)}</g>` +
    `<path d="M${p(-0.04, 0.122)}${back}" fill="none" stroke="${E.ink}" stroke-width="${r1(line)}" stroke-linecap="round"/><path d="M${p(-0.082, -0.012)}${hairline}" fill="none" stroke="${M.hair}" stroke-width="${r1(line * 0.8)}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
const wallShadow = (R, s, t) => { if (!s) return ""; const id = KU.uid("w"), { pose, cut, ...o } = s, c2 = cut ? KU.uid("w") : ""; return `<clipPath id="${id}"><path d="${R.wallClip}"/></clipPath><g clip-path="url(#${id})">${cut ? `<clipPath id="${c2}"><rect x="-200" y="-200" width="1500" height="${cut + 200}"/></clipPath><g clip-path="url(#${c2})">` : ""}${kunShadow(pose, { t, ...o })}${cut ? "</g>" : ""}</g>`; };

// =====================================================================================================================================
// LAMP: the two of them on the mat, one camera for 1, 12, 13, 30, 33
// =====================================================================================================================================
export const LAMPCAM = KP.push("LAMP", 1.17, [560, 980]);   // key-I1, about 20 % tighter
export const SITS = { k: 351, x: 676, y: 1918 }, SWAPS = { k: 348, x: 742, y: 1942 };
export function lampTwo(s, t) {
  const R = KR.room("LAMP", t, { over: LAMPCAM, ...s.room }), P0 = s.swap ? SWAPS : SITS, k = s.k ?? P0.k, x = s.x ?? P0.x, y = s.y ?? P0.y;
  const q = (s.swap ? duoSwap : duoSit)({ x, y, k, t, mode: s.mode, hold: s.hold, girl: s.girl, mama: s.mama, gh: s.gh, mh: s.mh, pose: s.pose, ...(s.girlFar ? { girlFar: s.girlFar } : {}) });
  const { b1, H1, b2, H2, N } = q, L = { dir: 1, ...s.lit }, fl = y + 6;
  const ground = blot(x + (s.swap ? 30 : 60), fl - 24, 1.25 * k, 0.17 * k, 3, "#1c0c24", 0.5) + blot(x - 1.35 * k, y - (s.swap ? 0.3 : 0.42) * k + 4, 0.85 * k, 0.1 * k, 8, "#1c0c24", 0.5);
  const back = lit(H2.back + b2.back + b2.front + H2.front, { ...L, amt: 1.15 }) + (b2.handsUnder ? b2.handsUnder : "");
  // the front one throws a soft edge of shade on the one behind
  const front = lit(H1.back + b1.back + b1.front + (s.handUnder ? b1.hands : "") + H1.front, L), nail = s.pose === "combing" && !s.hold?.show ? "" : N.svg, hands = b2.hands + (s.handUnder ? "" : b1.hands);
  const body = R.back + wallShadow(R, s.shadow, t) + R.floor + R.mid + ground + back + front + nail + (s.foreNear ? foreClip(b2.parts.nearArm, b2.at.nearElbow, b2.at.handNear.wrist, 0.19 * k) : "") + hands + (s.over ? s.over(q) : "") + R.front + R.light;
  return { svg: shell(s, body), q, R };
}

// =====================================================================================================================================
// FACE
// =====================================================================================================================================
function couple(s, t) {   // Mama in front, the girl behind her on screen left, her hand on the neck
  const m0 = { pose: "bust", x: 640, y: 1150, k: 470, t, seed: 2, ...s.mama }, { pose: mp, ...ms } = m0, face = s.mh ?? {};
  const seat = s.seat ? { lap: true } : {}, knees = s.seat ? { knees: { split: true, ...s.knees } } : {};   // seat: both are whole people down to the mat (faceMama, overShoulder ask for it)
  let b1 = mamaBody(mp === "reachBack" ? "bust" : mp, { ...ms, ...seat }), H1 = kunHead({ ...b1.at.headAt, bodyYaw: 30, expr: "warm", t, seed: 2, hair: { mode: "side", len: 2.05 }, ...face, x: b1.at.headAt.x + (face.dx ?? 0) * ms.k, y: b1.at.headAt.y + (face.dy ?? 0) * ms.k });
  const nape = s.nape ? s.nape(b1, H1) : [b1.at.nape[0], b1.at.nape[1]], N = neckHold(s.mode ?? "press", { nape, dy: 0, k: ms.k * (s.nailK ?? 0.74), t, bent: 1, rimV: -1.05, grey: ms.skinGrey, ...s.hold });
  const g0 = { x: 250, y: 1010, k: 340, t, seed: 1, ...s.girl }, far = s.free ? s.girl?.far : { ...N.arm, l: [0.95, 0.9], ...(typeof s.arm === "function" ? s.arm(N.arm) : s.arm) }, b2 = girlBody("bust", { ...g0, ...knees, ...(far ? { far } : {}) }), H2 = girlHead({ ...b2.at.headAt, expr: "puzzled", look: [0.8, 0.5], t, seed: 1, ...s.gh });
  if (mp === "reachBack") b1 = mamaBody("reachBack", { ...ms, ...seat, nape: [N.at.head[0], N.at.head[1]], wrist: b2.at.handFar?.wrist ? [b2.at.handFar.wrist[0] + (s.gripDx ?? 0), b2.at.handFar.wrist[1] + (s.gripDy ?? 0)] : undefined });
  return { b1, H1, b2, H2, N };
}
export function faceMama(s, t) {
  const R = KR.room("FACE", t, { bare: false, over: s.cam ?? {}, ...s.room }), q = couple({ seat: true, ...s }, t), { b1, H1, b2, H2, N } = q, L = { dir: 1, ...s.lit };
  const g1 = { x: 250, y: 1010, k: 340, ...s.girl }, kn = s.knees?.at ?? [g1.x - 0.27 * g1.k, g1.y + 2.07 * g1.k], low = b2.parts.low ?? "", ground = low ? blot(kn[0] + 0.12 * g1.k, kn[1] - 0.03 * g1.k, 0.72 * g1.k, 0.1 * g1.k, 5, "#1c0c24", 0.5) : "";
  const girl = lit(H2.back + b2.back + (s.girlTop ? "" : low) + (s.farBehind ? b2.parts.farHand : "") + b2.front + H2.front, { ...L, sh: 26 }), mama = lit(H1.back + b1.back + b1.front + (s.throat ? throat(q, s.mama?.k ?? 470, s.throat, t) : "") + H1.front + (s.noNail ? "" : bareNape(q, s.mama?.k ?? 470, s.mama?.skinGrey ?? 0)), { ...L, sh: 44, ink: Math.max(6, Math.round((s.mama?.k ?? 470) * 0.018)) });
  const smoke = s.smoke && s.smoke.u > 0 && s.smoke.u < 1 ? KX.curl({ x: N.at.head[0], y: N.at.head[1] - 10, k: (s.mama?.k ?? 470) / 25.5 * 2.3, t, u: s.smoke.u }).svg : "";
  // a forearm that comes up in front of the hair: its upper arm stays under the locks
  let fore = ""; if (s.foreOver) { const { elbow: A, wrist: Z } = s.foreOver, w = 0.21 * s.mama.k, an = Math.atan2(Z[1] - A[1], Z[0] - A[0]), id = KU.uid("f"), P = [[-0.25, 1], [-0.75, 0.75], [-1, 0], [-0.75, -0.75], [-0.25, -1]].map(([u, v]) => [A[0] + Math.cos(an) * u * w - Math.sin(an) * v * w, A[1] + Math.sin(an) * u * w + Math.cos(an) * v * w]).concat([[Z[0] + Math.sin(an) * w, Z[1] - Math.cos(an) * w], [Z[0] - Math.sin(an) * w, Z[1] + Math.cos(an) * w]]); fore = `<clipPath id="${id}"><path d="M${P.map((p) => p.map(r1).join(",")).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${b1.parts.farArm}</g>`; }
  const body = R.back + wallShadow(R, s.shadow, t) + R.floor + R.mid + ground + (s.girlTop ? (low ? lit(low, { ...L, sh: 26 }) : "") : girl) + b2.handsUnder + mama + fore + (s.noNail ? "" : N.svg) + (s.girlTop ? girl : "") + (s.free && !s.handTop ? "" : (s.farBehind ? "" : b2.hands) + (s.handTop ? b2.parts.nearHand : "")) + b1.hands + smoke + (s.over ? s.over(q) : "") + R.front + R.light;
  return { svg: shell(s, body), q, R };
}
// the cry sits in her throat: skin that jumps 9 times a second, two small cords beside it
function throat(q, k, amp, t) {
  if (!(amp > 0.02)) return ""; const n = q.b1.at.neck, w = 0.022 * k * amp * Math.sin(t * 9 * 6.283), sw = 0.5 + 0.5 * Math.sin(t * 9 * 6.283 + 0.6), P = (a, b) => `${r1(n[0] + a * k)},${r1(n[1] + b * k + w)}`, cord = (x0, b) => `M${P(x0, -0.05)}C${P(x0 + b * (1 + sw), 0.02)} ${P(x0 + b * (1 + sw), 0.09)} ${P(x0 + 0.03, 0.17)}`;
  return `<g opacity="${r1(clamp(amp) * 10) / 10}"><path d="M${P(-0.03, 0.0)}C${P(0.05 + 0.02 * sw, -0.01)} ${P(0.06 + 0.02 * sw, 0.09)} ${P(0.02, 0.13)}C${P(-0.03, 0.1)} ${P(-0.05, 0.05)} ${P(-0.03, 0)}Z" fill="${M.skinS}" opacity=".55"/><path d="${cord(-0.075, -0.018)}${cord(0.075, 0.02)}" fill="none" stroke="${mix(M.skinS, E.ink, 0.45)}" stroke-width="${r1(0.011 * k)}" stroke-linecap="round"/></g>`;
}
// shot 3: the girl's face; Mama only the back of her head and a cheek at the right edge; the wall straight behind for the shadow
const CAM3 = KP.push("LAMP", 1.9, [470, 560]);
export function overShoulder(s, t) {
  const R = KR.room("LAMP", t, { over: CAM3, ...s.room }), q = couple({ seat: true, ...s }, t), { b1, H1, b2, H2, N } = q;
  const body = R.back + wallShadow(R, s.shadow, t) + R.floor + R.mid + lit(H2.back + b2.back + b2.parts.low + b2.front + H2.front, { dir: 1, sh: 40, ink: 9 }) + b2.handsUnder + lit(H1.back + b1.back + b1.front + H1.front + bareNape(q, s.mama?.k ?? 470, s.mama?.skinGrey ?? 0), { dir: 1, sh: 60, amt: 1.5, ink: 10, rim: 0 }) + N.svg + b2.hands + R.front + R.light;
  return { svg: shell(s, body), q, R };
}
// shot 18: at the shelf, right after the walk: Mama bent forward under it, her face to us, the girl on tiptoe close behind her; the open tin and the cloth with its three loops beside them
const CAMSH = { C: [350, 90, 166], yaw: -90, pitch: 0, F: 840, cx: 690, cy: 395 };
export function faceShelf(s, t) {
  const R = KR.room("LAMP", t, { over: { ...CAMSH, ...s.cam }, tin: "hand", ...s.room }), k = s.k ?? 430, x = s.x ?? 350, y = s.y ?? 2730, L = { dir: 1, ...s.lit };
  const b1 = mamaBody("bent", { x, y, k, t, seed: 2, phase: 0, skinGrey: 0.8, nails: 0.7, ...s.mama }), H1 = kunHead({ ...b1.at.headAt, bodyYaw: 40, expr: "frightened", t, seed: 2, hair: { mode: "side", len: 2.4 }, ...s.mh });
  const N = neckHold(s.mode ?? "press", { nape: H1.at.nape, k: k * 0.8, t, bent: 1, dy: 0.02, ...s.hold }), g = { x: x - 0.86 * k, y: y - 0.2 * k, k, ...s.girl };
  const b2 = girlBody("tiptoe", { t, seed: 1, phase: 0, far: { ...N.arm, l: [0.62, 0.62], elbow: [x + 0.13 * k, y - 3.0 * k] }, ...g }), H2 = girlHead({ ...b2.at.headAt, expr: "uneasy", t, seed: 1, ...s.gh });
  const T = R.at("tin"), tk = T.s, tin = KX.tin({ x: T.x, y: T.y + 5 * tk, k: tk * 1.1, tilt: 0.2, open: 1, lidTo: [-20.5, -0.6] }), e = R.at([KP.TIN[0] + 6, KP.SHELF.d, KP.SHELF.h]), cl = KX.cloth({ x: e.x, y: e.y + 6 * e.s, k: e.s, unfold: 1, ang: 0 });
  const girl = lit(H2.back + b2.back + b2.front + H2.front, { ...L, sh: 26 }), hold = lit(H1.back, { ...L, sh: 40, ink: 8 }) + lit(b2.handsUnder + b2.hands, { ...L, sh: 14 }), mama = lit(b1.back + b1.front + H1.front, { ...L, sh: 40, ink: 8 });
  const body = R.back + wallShadow(R, s.shadow, t) + R.floor + R.mid + tin.svg + cl.svg + girl + hold + mama + N.svg + b1.hands + R.front + R.light;
  return { svg: shell(s, body), q: { b1, H1, b2, H2, N }, R };
}
// shot 32: Mama over the child's crown; Papa's light runs through the cane and over her
export function faceLast(s, t) {
  const R = KR.room("FACE", t, { bare: true, over: s.cam ?? {}, lamp: 0.85, ...s.room }), m = { x: 520, y: 1120, k: 540, t, seed: 2, ...s.mama };
  const b1 = mamaBody("bust", { ...m }), H1 = kunHead({ ...b1.at.headAt, expr: "warm", t, seed: 2, hair: { mode: "back", len: 2.6 }, ...s.mh }), H2 = girlHead({ x: 800, y: 1790, k: 440, yaw: 20, roll: 14, expr: "sweetSmile", look: [-0.8, -0.6], t, seed: 1, hair: { mode: "loose" }, ...s.gh });
  const id = KU.uid("p"), P = `<g id="${id}">${H1.back + b1.back + b1.front + H1.front}</g>`, amt = s.lantern ?? 0;
  // Papa's lantern swings outside: its light comes through the gaps of the cane as soft bars that slide slowly together, never flash; on her they lie on blouse and hair, her face stays clear
  let onWall = "", stripes = "";
  if (amt > 0.02) {
    const bl = KU.uid("p"), wc = KU.uid("w"), mk = KU.uid("p"), fm = KU.uid("p"), fb = KU.uid("p"), c = s.swing ?? 0, F = b1.at.headAt;
    const bars = (x0, n, gap, w, sd, near) => Array.from({ length: n }, (_, i) => { const x = x0 + c * near + i * gap + 26 * (hash(sd + i) - 0.5), ww = w * (0.7 + 0.6 * hash(sd + i + 9)), ln = 46 + 20 * hash(sd + i + 5), e = Math.exp(-(((i - (n - 1) / 2) / (n * 0.36)) ** 2)); return `<path d="M${r1(x + ln)},-60L${r1(x + ln + ww)},-60L${r1(x + ww)},1990L${r1(x)},1990Z" opacity="${r1(e * 100) / 100}"/>`; }).join("");
    const flt = `<filter id="${bl}" filterUnits="userSpaceOnUse" x="-200" y="-120" width="1480" height="2180"><feGaussianBlur stdDeviation="11 4"/></filter>`;
    onWall = flt + `<clipPath id="${wc}"><path d="${R.wallClip}"/></clipPath><g clip-path="url(#${wc})" style="mix-blend-mode:screen" opacity="${r1(amt * 72) / 100}"><g filter="url(#${bl})" fill="#ff9f3a">${bars(470, 7, 92, 40, 3, 1)}</g></g>`;
    stripes = `<filter id="${fb}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="34"/></filter><mask id="${fm}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="#fff"/><ellipse cx="${r1(F.x + 14)}" cy="${r1(F.y + 40)}" rx="${r1(0.37 * F.k)}" ry="${r1(0.53 * F.k)}" fill="#000" filter="url(#${fb})"/></mask><mask id="${mk}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><use href="#${id}"/></mask>` +
      `<g mask="url(#${mk})" style="mix-blend-mode:screen" opacity="${r1(amt * 42) / 100}"><g mask="url(#${fm})"><g filter="url(#${bl})" fill="#ffb052">${bars(60, 6, 168, 58, 17, 1.3)}</g></g></g>`;
  }
  const body = R.back + onWall + R.floor + R.mid + lit(P, { dir: 1, sh: 44, ink: 8 }) + stripes + b1.hands + lit(H2.back + H2.front, { dir: 1, sh: 40, ink: 8 }) + R.front + R.light;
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
const FR = { lampTwo, faceMama, overShoulder, faceShelf, faceLast, neck };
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
const WALLSH = { cut: 1060, hang: 0.8, alpha: 0.88, x: 772, y: 1236, h: 1160, dir: -1, seed: 3 };   // Mama's shadow in 1, 12, 13: it stands up from behind her and bends over the child. cut: its foot ends behind the table top (no blue square between the table legs)

const FSH = { pose: "stand", x: 1150, y: 1430, h: 1290, dir: -1, hang: 1, alpha: 0.86, noHand: true, seed: 3 };   // the same standing shadow in the FACE view
const LAPCOMB = [262, 1392];   // where her comb hand rests on her lap in 13 (grip)
// Mama's hand lets go of the girl's wrist and comes down before her own body, elbow first, one move across the cut 5 -> 6: u 0 (round the wrist) .. 1 (her lap)
const letGo = (t) => seg(t, 11.82, 12.66);
const dropArm = (m, u) => { const S = [m.x - 0.456 * m.k, m.y + 0.412 * m.k], a = lerp(156.5, 102, ease(clamp(u * 1.15))) * D, b = lerp(-72.7, 58.6, u) * D, l1 = lerp(0.835, 0.752, u) * m.k, l2 = lerp(0.8, 0.65, u) * m.k, elbow = [S[0] + Math.cos(a) * l1, S[1] + Math.sin(a) * l1]; return { elbow, wrist: [elbow[0] + Math.cos(b) * l2, elbow[1] + Math.sin(b) * l2], pose: "gripWrist", to: "rest", u: clamp(u * 2), ang: lerp(-8, 10, u), bendMax: 68 }; };
const S = {
  1(t, x) {
    const lean = 3 * go(t, 0.05, 1.25, 0.05), slide = go(t, 0.3, 0.55, 0.04), roll = (tt) => ({ roll: -11 - 1.2 * seg(tt, 0.36, 0.95) + 0.8 * slow(tt, 0.21) }), groll = (tt) => ({ x: 0.06 * go(tt, 0.05, 1.25), roll: -12 + 2.4 * go(tt, 0.1, 1.35) });
    return { fr: "lampTwo", push: 1 + 0.05 * seg(t, 0.3, 2.4), at: [592, 1000], mode: "pinch", hold: { bent: 0, glint: 0.85 + 0.15 * slow(t, 0.8, 1.2) },
      mama: { lean: 0.5 * slow(t, 0.2), sh: 0.1 * seg(t, 0.4, 1.2) }, girl: { lean: 1 + lean },
      mh: { ...WARM, ...rl(roll, t), expr: "warm", look: [lerp(-0.55, -0.95, slide), 0.1], talk: tk0(x, "L01", t), blink: blinks(t, 2, [[0, 0.7], [1.7, 2.4]]), past: pastOf(roll, 351) },
      gh: { ...GIRL1, ...rl(groll, t), expr: ex(t, [[0, "wonder"], [1.5, "held", 0.4]]), look: [0.8, 0.42], blink: blinks(t, 5, [[0, 0.9]]), past: pastOf(groll, 309) },
      shadow: { ...WALLSH, pose: "fingers", u: seg(t, 0.3, 2.2), reach: [lerp(296, 258, seg(t, 0.3, 2.2)), lerp(652, 636, seg(t, 0.3, 2.2))] } };
  },
  2(t) {
    const p = (t - 3.0) / 1.35, g = seg(t, 3.25, 4.45);
    return { fr: "neck", push: 1 + 0.045 * seg(t, 2.4, 4.5), at: [640, 960], o: { ...(p <= 0 ? { mode: "pinch", u: (t - 2.36) / 0.44 } : { mode: "pull", u: clamp(p) }), grey: lerp(0.1, 1, g) * (t < 3.2 ? seg(t, 2.9, 3.3) : 1), lift: seg(t, 3.3, 4.2), tremble: tk(t, [[2.6, 0], [2.95, 0.5], [3.9, 0.7], [4.4, 0.2]]) } };
  },
  3(t, x) {
    const up = go(t, 5.68, 5.95), g = (tt) => ({ x: 0.03 * seg(tt, 5.7, 6.2), roll: -9 + 5 * go(tt, 5.78, 6.25) }), talk = tk0(x, "L03", t);
    return { fr: "overShoulder", push: 1 + 0.04 * seg(t, 4.5, 6.9), at: [420, 860], mode: "pinch", hold: { out: 0.95, bent: 1 }, nailK: 0.62,
      mama: { x: 1056, y: 1530, k: 700, lean: 0.6 * slow(t, 0.2), skinGrey: 0.12 }, mh: { yaw: 82, roll: -6, bodyYaw: 60, expr: "warm", look: [1, 0], dx: 0.05, blink: 0 }, arm: { ang: -26, l: [0.5, 0.38], elbow: [488, 1520] },
      girl: { x: 432, y: 1240, k: 540, lean: 1 + 1.5 * seg(t, 5.6, 6.3), sh: 0.15 * seg(t, 5.7, 6.2) },
      gh: { yaw: tk(t, [[4.5, 30], [5.76, 30], [6.15, 24]]), ...rl(g, t), expr: "puzzled", look: [lerp(0.85, 0.7, up), lerp(0.55, -0.5, up)], talk, blink: blinks(t, 9, [[5.5, 6.2]]), past: pastOf(g, 475) },
      shadow: { pose: "close", x: 960, y: 1420, h: 1560, dir: -1, alpha: 0.88, hang: 0.7, u: seg(t, 5.0, 6.6), reach: [lerp(196, 92, seg(t, 5.0, 6.6)), lerp(560, 742, seg(t, 5.0, 6.6))], kid: { x: 176, y: 975, k: 400, alpha: 0.62 }, seed: 3 } };
  },
  4(t) {
    const bk = seg(t, 7.2, 8.25), m = (tt) => ({ roll: -5 + 3 * seg(tt, 7.6, 8.6) + 0.8 * slow(tt, 0.2) }), bl = t > 8.35 && t < 8.95 ? Math.sin(Math.PI * clamp((t - 8.35) / 0.6)) ** 0.7 : 0;
    return { fr: "faceMama", push: 1 + 0.06 * seg(t, 6.9, 9.4), at: [640, 860], mode: "pinch", hold: { out: 0.5, bent: 1, glint: 0.7 },
      shadow: FSH, mama: { x: 632, y: 1128, k: 590, lean: 0.8 * slow(t, 0.17), skinGrey: 0.12 }, mh: { yaw: 16, ...rl(m, t), expr: ex(t, [[6.9, "warm"], [8.0, "eager", 0.9]]), look: [tk(t, [[6.9, 0.1], [7.7, 0.1], [8.1, -0.1]]), 0.05], eyeBlack: { L: bk, R: 0 }, blink: bl, past: pastOf(m, 590) },
      arm: { ang: -30, l: [0.5, 0.38] }, girl: { x: 176, y: 960, k: 340, lean: 2 + 0.6 * slow(t, 0.26, 1) }, gh: { yaw: 40, roll: -8 + 1.2 * slow(t, 0.19), pitch: 6, expr: ex(t, [[6.9, "uneasy"], [8.6, "held", 0.4]]), look: [0.85, 0.7], blink: blinks(t, 5) } };
  },
  5(t, x) {
    const rel = letGo(t), pain = t >= 10.55 && t < 10.86, un = go(t, 9.5, 10.45, 0), sn = seg(t, 11.1, 11.35), shake = t > 10.85 && t < 11.1 ? Math.sin((t - 10.85) * 38) * 0.03 * (1 - (t - 10.85) / 0.25) : 0;
    const back = seg(t, 10.58, 10.84) * (1 - seg(t, 10.95, 11.2)), m = (tt) => ({ x: 0, roll: tk(tt, [[9.4, -3], [10.5, -5], [10.66, 3], [11.0, -2], [11.45, -9]]) });
    const kM = 420;
    return { fr: "faceMama", push: 1 + 0.035 * seg(t, 9.4, 12.2), at: [560, 900], mode: "pinch", hold: { out: 0.5, bent: 1, glint: 0.6 }, smoke: { u: t < 10.55 ? 0 : 0.25 + (t - 10.55) / 1.5 },
      shadow: FSH, mama: { pose: "reachBack", x: 706, y: 1130, k: kM, u: un * (1 - 0.3 * back + shake), snatch: sn, ...(rel > 0 ? { near: dropArm({ x: 706, y: 1130, k: kM }, rel) } : {}), lean: tk(t, [[10.5, 0], [10.66, -3], [11.1, 0], [12.2, 0.5]]), skinGrey: 0.12 }, gripDx: -8, gripDy: -6,
      mh: { yaw: tk(t, [[9.4, 18], [11.1, 18], [11.5, 4]]), ...rl(m, t), expr: ex(t, [[9.4, "warm"], [10.55, "pain", 0.08], [10.84, "eager", 0.2]]), look: [tk(t, [[9.4, 0.2], [9.7, -0.2], [10.6, 0], [11.0, 0], [11.15, -0.95]]), 0.05], turn: 0.25, talk: tk0(x, "L05", t), blink: pain ? 0.1 : blinks(t, 2, [[10.4, 11.5]]), past: pastOf(m, kM) },
      arm: { ang: -16, l: [0.5, 0.38] }, girl: { x: 196, y: 930, k: 340, lean: tk(t, [[9.4, 1], [10.55, 1], [10.72, -3], [11.15, -1.5], [11.35, 1.5]]) }, gh: { yaw: 38, roll: tk(t, [[9.4, -7], [10.6, -7], [10.8, -12], [11.5, -6]]), expr: ex(t, [[9.4, "uneasy"], [10.62, "fear", 0.13], [11.3, "held", 0.2]]), look: [0.8, 0.55], blink: blinks(t, 5, [[10.4, 11.7]]) } };
  },
  6(t, x) {
    const yaw = tk(t, [[12.34, 32], [12.72, -34], [14.26, -34], [14.86, 34]]), cry = seg(t, 12.8, 13.2), off = seg(t, 13.98, 14.62), g = (tt) => ({ roll: tk(tt, [[12.34, -6], [12.72, 5], [13.6, 7], [14.26, 7], [14.86, -4]]) });   // the cry sends her eyes, then her head back to Mama; the hand leaves the nail; 7 goes on in the same turn
    return { fr: "faceMama", push: 1 + 0.035 * seg(t, 12.2, 14.6), at: [420, 860], mode: "pinch", hold: { out: 0.5, bent: 1, glint: 0.6 },
      arm: (a) => ({ ang: lerp(-16, 70, off), l: [0.5, 0.4], ...(off > 0 ? { grip: [lerp(a.grip[0], 384, off), lerp(a.grip[1], 1372, off) - 30 * Math.sin(Math.PI * off)], to: "relax", u: off } : {}) }),
      shadow: FSH, mama: { pose: "reachBack", u: 0, ...(t < 12.66 ? { near: dropArm({ x: 720, y: 1150, k: 480 }, letGo(t)) } : {}), x: 720, y: 1150, k: 480, lean: 0.6 * slow(t, 0.18), skinGrey: 0.12 }, mh: { yaw: 14, roll: -4 + 1.5 * seg(t, 13.8, 14.3), expr: { name: "listening", my: 0.004 * Math.sin(t * 9 * 6.283) * (t > 12.8 ? 1 : 0) }, look: [tk(t, [[12.24, -0.95], [12.44, 0.25], [13.88, 0.25], [14.12, -0.95]]), 0.02], turn: 0.25, tremble: cry, blink: blinks(t, 2, [[13.6, 14.6]]) }, throat: cry,
      girl: { x: 262, y: 980, k: 390, lean: 1, sh: 0.25 * seg(t, 12.7, 13.2), breath: 1 - seg(t, 12.6, 13) }, gh: { yaw, bodyYaw: 35, ...rl(g, t), expr: ex(t, [[12.2, "held"], [12.55, "wonder", 0.3], [13.9, "uneasy", 0.4]]), look: [tk(t, [[12.22, 0.7], [12.32, -0.9], [14.16, -0.9], [14.3, 0.7]]), -0.12], talk: tk0(x, "L06", t), blink: Math.max(blinks(t, 7, [[12.2, 13.4]]), Math.sin(Math.PI * clamp((t - 12.42) / 0.22))), past: pastOf(g, 343) } };
  },
  7(t) {
    if (t < 16.4) {
      const u = go(t, 14.75, 15.9, 0.04), cu = go(t, 14.62, 15.6, 0.04), dn = seg(t, 14.56, 14.95), g = (tt) => ({ x: 0.5 * seg(tt, 14.75, 15.9), roll: tk(tt, [[14.7, -4], [15.3, 9], [15.9, 14]]) });
      return { fr: "faceMama", push: 1 + 0.03 * seg(t, 14.6, 16.4), at: [560, 960], free: true, girlTop: true, noNail: false, hold: { out: 0.5, bent: 1, glint: 0.4 },
        shadow: FSH, mama: { x: 742, y: 1160, k: 490, skinGrey: 0.12 }, mh: { yaw: 15, roll: -3, expr: { name: "listening", my: 0.004 * Math.sin(t * 9 * 6.283) * (t > 12.8 ? 1 : 0) }, look: [lerp(0.1, -0.6, seg(t, 15.4, 15.8)), 0.1], turn: 0.25, tremble: 1, blink: 0 }, throat: 1,
        girl: { x: lerp(196, 330, u), y: lerp(1000, 950, u), k: 420, lean: lerp(2, 14, u), near: { wrist: [lerp(150, 470, cu) - 30 * Math.sin(Math.PI * cu), lerp(1408, 1300, cu)], pose: "holdComb", hold: "comb", ang: lerp(8, 0, cu), l: [0.7, lerp(0.56, 0.68, cu)], top: true }, far: { wrist: [lerp(330, 236, dn) + 90 * u, lerp(1300, 1170, dn)], elbow: [lerp(158, 250, dn) + 130 * u, lerp(1243, 1270, dn)], pose: "relax", ang: lerp(74, 100, dn), l: [0.5, 0.42] } }, handTop: true, farBehind: true, knees: { at: [128, 1800] },
        gh: { yaw: tk(t, [[14.26, -34], [14.86, 34], [15.9, 52]]), ...rl(g, t), pitch: 6 * u, expr: ex(t, [[14.6, "uneasy"], [15.88, "fear", 0.14]]), look: [0.9, tk(t, [[14.7, 0.2], [15.4, 0.1], [15.86, 0.55]])], blink: blinks(t, 7, [[15.6, 16.4]]), past: pastOf(g, 360) } };
    }
    return { fr: "faceMama", push: 1, seat: false, free: true, noNail: true, girlTop: true, cam: ((c) => ({ ...c, cx: c.cx - 110, cy: c.cy - 70 }))(KP.push("FACE", 1.5, [620, 900])), mama: { x: 574, y: 1052, k: 890, skinGrey: 0.12 }, mh: { yaw: 10, roll: -4, expr: { name: "listening", my: 0.004 * Math.sin(t * 9 * 6.283) * (t > 12.8 ? 1 : 0) }, look: [-0.7, 0.2], turn: 0.25, tremble: 1, dy: 0 }, throat: 2.5,
      girl: { x: -36, y: 1330, k: 662, lean: 6, near: { hide: true }, far: { hide: true } }, gh: { yaw: 52, roll: 6, expr: "fear", look: [0.95, -0.05], blink: blinks(t, 7, [[16.4, 17.0]]) } };
  },
  12(t) {
    const st1 = seg(t, 34.72, 35.18), up = seg(t, 35.19, 35.3), st2 = seg(t, 35.31, 35.74), v = t < 35.19 ? st1 : t < 35.3 ? 1 - up : st2, off = Math.sin(Math.PI * clamp((t - 35.17) / 0.15)), drop = seg(t, 35.95, 36.5), lu = (t - 35.36) / 0.72, land = lu < 1;
    const bk = seg(t, 36.04, 36.6), H = [lerp(lerp(612, 650, v) - 46 * off, LAPCOMB[0], bk), lerp(lerp(1140, 1335, v), LAPCOMB[1], bk) - 26 * Math.sin(Math.PI * bk)];   // after the push the comb leaves the hair and goes home to her lap, where 13 picks it up
    return { fr: "lampTwo", foreNear: true, push: 1 + 0.03 * seg(t, 34.6, 36.6), at: [592, 1000], mode: land ? "land" : "press", hold: { press: "thumbSide", arm: { ang: lerp(-10, -16, ease(lu / 0.6)), elbow: [404, 1238] }, u: clamp(lu), out: t < 35.8 ? 0.5 : lerp(0.5, 0.1, seg(t, 35.8, 36.0)), bent: 1, tremble: 0.5 * seg(t, 35.75, 35.9) },
      mama: { lean: -0.6 + 1.6 * drop, sh: 0.5 * (1 - drop), breath: 1 }, mh: { ...WARM, roll: -11 + 3 * drop, expr: ex(t, [[34.6, "blank"], [35.98, "warm", 0.5]]), look: [lerp(0.2, -0.2, drop), 0.15], turn: 0.25 * (t < 35.98 ? 1 : 0), blink: Math.max(blinks(t, 2), Math.sin(Math.PI * clamp((t - 36.02) / 0.5))) },
      girl: { lean: 1 + 1.5 * seg(t, 35.7, 35.95), near: { grip: H, pose: "holdComb", hold: "comb", ang: lerp(lerp(-26, 12, v), 8, bk), combAng: lerp(lerp(-34, 22, v), -78, bk), l: [lerp(0.86, 0.7, bk), lerp(0.8, 0.54, bk)], top: true } },
      gh: { ...GIRL1, roll: -10 + 2 * seg(t, 35.7, 35.95), expr: ex(t, [[34.6, "held"], [35.76, "strain", 0.14], [36.25, "held", 0.3]]), look: [0.85, tk(t, [[34.7, 0.1], [35.4, 0.45]])], blink: blinks(t, 5) },
      shadow: { ...WALLSH, t: Math.min(t, 35.92), pose: "fingers", u: 0.75 + 0.25 * seg(Math.min(t, 35.92), 34.6, 36.4), reach: [318, 636] } };
  },
  13(t, x) {
    const turn = go(t, 36.7, 37.22, 0.05), hd = seg(t, 37.14, 38.66), lean = seg(t, 38.35, 39.0), jump = seg(t, 39.24, 39.36), m = (tt) => ({ roll: tk(tt, [[36.7, -8], [37.25, 3], [38.5, 5]]) });
    // the forearm swings round a quiet elbow: up before her chest, then over to the child; the hand cups the jaw from below, nose and mouth free
    const off = seg(t, 37.3, 38.15) * (1 - seg(t, 39.3, 39.78)), EL = [lerp(540, 532, hd), lerp(1445, 1348, hd)], th = lerp(37.2, -116.5, hd), rr = lerp(272, 250, hd) * (1 - 0.2 * Math.sin(Math.PI * hd)), W = [EL[0] + Math.cos(th * D) * rr, EL[1] + Math.sin(th * D) * rr], flip = hd > 0.5, ha = lerp(0, -145, hd);
    return { fr: "lampTwo", push: 1.03 + 0.02 * seg(t, 36.6, 39.8), at: [560, 980], mode: "press", hold: { press: "thumbSide", arm: { ang: -16, elbow: [404, 1238] }, out: tk(t, [[39.2, 0.1], [39.8, 0.3]]), bent: 1, tremble: 0.5 * jump }, room: { dip: 0 },
      girlFar: (a) => (off <= 0 ? a : { ...a, grip: [lerp(a.grip[0], 342, off) - 90 * Math.sin(Math.PI * off), lerp(a.grip[1], 1518, off)], to: "rest", u: off, ang: lerp(a.ang, 54, off), bendMax: 60, elbow: [404, lerp(1238, 1258, off)] }),
      mama: { lean: tk(t, [[36.6, 1], [37.4, -1.5]]), near: hd > 0 ? { wrist: W, elbow: EL, pose: flip ? "relax" : "rest", to: flip ? "rest" : "relax", u: flip ? (hd - 0.5) / 0.5 : hd / 0.5, side: flip ? -1 : 1, ang: flip ? ha + 180 : ha, bendMax: 70, top: true } : undefined },
      mh: { ...WARM, yaw: lerp(12, -17, turn), bodyYaw: 30, ...rl(m, t), expr: "tender", look: [tk(t, [[36.62, -0.2], [36.74, -0.9]]), 0.15], talk: tk0(x, "L12", t), blink: blinks(t, 4, [[36.6, 37.4]]), past: pastOf(m, 351) },
      girl: { near: { combAng: -78 }, lean: 3 - 1.5 * seg(t, 37.4, 38.1), sh: 0.4 * (1 - seg(t, 37.4, 38.2)) }, gh: { ...GIRL1, roll: -10 + 13 * lean - 6 * jump, expr: ex(t, [[36.6, "held"], [37.4, "tender", 0.6], [39.26, "fear", 0.14]]), look: [0.85, lerp(tk(t, [[37.0, 0.2], [37.4, -0.05]]), 0.5, jump)], blink: Math.max(blinks(t, 5, [[37.4, 38.5], [39, 39.8]]), Math.sin(Math.PI * clamp((t - 38.42) / 0.76)) ** 0.45) },
      shadow: ((u) => ({ ...WALLSH, pose: "sit", u: clamp((t - 36.7) / 1.0), x: lerp(772, 650, u), h: lerp(1160, 1430, u), alpha: lerp(0.88, 0.5, u) }))(seg(t, 36.7, 37.7)) };
  },
  14(t) {
    const out = tk(t, [[39.8, 0.34], [39.98, 0.56], [40.4, 0.64], [40.66, 0.62], [40.8, 0.88], [41.3, 0.72], [41.56, 0.72], [41.68, 0.9], [42, 0.82]]);   // out far enough to show the kink of shot 2 above the skin; at 40.7 and 41.6 it slips and its head tips
    return { fr: "neck", push: 1.02 + 0.04 * seg(t, 39.8, 42), at: [640, 930], o: { mode: "slip", u: tk(t, [[40.62, 0], [40.86, 0.42], [41.25, 0.05], [41.56, 0.05], [41.72, 0.4], [42, 0.2]]), tip: tk(t, [[40.62, 0], [40.76, 1], [41.25, 0.15], [41.56, 0.15], [41.68, 1], [42, 0.5]]), out, bent: 1, grey: tk(t, [[39.8, 0.3], [42, 0.75]]), tremble: tk(t, [[39.8, 0.6], [40.7, 1.1], [42, 1.3]]), push: 1 } };
  },
  15(t, x) {
    const B = t >= 43.9, up = go(t, 42.02, 42.5, 0.05), nl = seg(t, 42.2, 43.2), pt = go(t, 43.95, 44.35, 0.05), eyes = seg(t, 44.62, 44.76), kM = B ? 390 : 450, X0 = B ? 408 : 610, Y0 = B ? 1080 : 1100, m = (tt) => ({ roll: tk(tt, [[42.0, -4], [42.5, 2], [43.9, 2], [44.6, 2], [45.0, -7]]) });
    const q = (a, b) => [X0 + a * kM, Y0 + b * kM], shv = [3 * Math.sin(t * 41) * nl, 2 * Math.sin(t * 37) * nl], mv = (a, b, v) => [lerp(a[0], b[0], v) + shv[0], lerp(a[1], b[1], v) + shv[1]];
    // one hand holds her own neck, the other shows her what she is turning into (15A), then points at the shelf with the whole arm (15B); its elbow stands outside the hair, so the sleeve comes out from under the locks
    const near = { wrist: mv(q(-0.36, 1.5), q(-0.36, 0.5), up), elbow: mv(q(-0.72, 1.28), q(-0.82, 1.06), up), pose: "rest", to: "close", u: up, ang: lerp(20, -40, up), nails: nl * 0.6, top: true, bendMax: 70 };
    const jab = 0.05 * Math.sin(Math.PI * clamp((t - 44.36) / 0.3)), far = B ? { wrist: mv(q(0.72, 0.62), q(1.17 + jab, 0.4 - jab * 0.4), pt), elbow: mv(q(0.95, 1.12), q(0.76, 0.73), pt), pose: pt > 0.4 ? "relax" : "openFear", to: pt > 0.4 ? "point" : "relax", u: pt > 0.4 ? clamp((pt - 0.4) / 0.6) : clamp(pt / 0.4), side: pt > 0.4 ? 1 : -1, ang: pt > 0.4 ? lerp(-90, -16, (pt - 0.4) / 0.6) : lerp(80, 90, pt / 0.4), nails: nl * 0.75, bendMax: 70 }
      : { wrist: mv(q(0.4, 1.5), q(0.72, 0.62), up), elbow: mv(q(0.6, 1.2), q(0.95, 1.12), up), pose: "openFear", to: "relax", u: 0, side: -1, ang: lerp(-20, 80, up), nails: nl * 1.1, bendMax: 70 };
    return { fr: "faceMama", push: 1 + 0.03 * seg(t, B ? 43.9 : 42, B ? 45.5 : 43.9), at: [560, 940], mode: "press", hold: { press: "thumbSide", out: 0.4, bent: 1, tremble: 1 }, arm: { ang: -14, l: [0.52, 0.42] },
      foreOver: far, shadow: FSH, mama: { x: X0, y: Y0, k: kM, near, far, skinGrey: lerp(0.15, 0.85, nl), nails: nl, sh: 0.4 * up, lean: 0.4 * slow(t, 0.3) },
      mh: { yaw: B ? tk(t, [[43.9, 34], [44.62, 34], [45.0, 8]]) : 18, ...rl(m, t), pitch: B ? 0 : 9 * up, expr: "frightened", turn: 0.6, grey: 0.75 * nl, look: B ? [lerp(0.9, -0.95, eyes), 0.05] : [tk(t, [[42.1, 0.1], [42.4, -0.35], [42.95, -0.35], [43.15, 0.5]]), 0.75], talk: tk0(x, "L14", t), blink: blinks(t, 2, [[42, 42.6], [44.3, 45.2]]), past: pastOf(m, kM), hair: { mode: "side", len: 2.6 } },
      girl: { x: B ? 92 : 200, y: 940, k: B ? 316 : 340, lean: 3 + 0.5 * Math.sin(t * 9) * 0.3 }, gh: { yaw: 38, roll: -6, expr: B ? ex(t, [[43.9, "strain"], [44.9, "tearful", 0.3]]) : "strain", look: [0.8, 0.3], blink: blinks(t, 5) } };
  },
  18(t) {
    // she wants to answer: one short breath in, and it is the baby that cries; she bites it back, the jaw locks. The girl has asked: lips shut, eyes on her mother
    const inn = seg(t, 52.2, 52.38) * (1 - seg(t, 52.5, 52.66)), jaw = seg(t, 52.5, 52.72), fl = go(t, 52.5, 52.68, 0.1), m = (tt) => ({ roll: tk(tt, [[52.1, -4], [52.4, -6], [52.75, 5], [53.7, 2]]) });
    return { fr: "faceShelf", push: 1 + 0.04 * seg(t, 52.1, 53.7), at: [680, 940], mode: "press", hold: { out: 0.34, grey: 0.85, tremble: 0.6 + 0.8 * jaw },
      mama: { sh: 0.55 * inn + 0.35 * jaw, lean: -9 - 1.5 * inn, far: { wrist: [985, 660], pose: "close", ang: -80, l: [0.85, 0.8] } },
      mh: { yaw: tk(t, [[52.1, 2], [52.7, 14]]), ...rl(m, t), pitch: -4 * inn + 3 * jaw, expr: { name: "frightened", open: 1.0 + 0.16 * inn + 0.3 * jaw, mo: 0.012 + 0.05 * inn - 0.012 * jaw, mr: 0.3 * (1 - jaw), mw: 0.62 + 0.2 * jaw, ms: -0.2 - 0.1 * jaw, press: jaw, my: 0.004 * jaw * Math.sin(t * 9 * 6.283) }, turn: 0.6, grey: lerp(0.75, 0.95, seg(t, 52.3, 53.6)), look: [tk(t, [[52.1, -0.8], [52.46, -0.8], [52.62, 0.05], [53.15, 0.05], [53.3, -0.75]]), 0.1 + 0.25 * jaw * (1 - seg(t, 53.15, 53.3))], tremble: jaw, blink: 0, past: pastOf(m, 430) },
      girl: { lean: -13 - 3 * fl, sh: 0.7 * fl }, gh: { yaw: 40, roll: -7 - 5 * fl, expr: ex(t, [[52.1, "uneasy"], [52.48, "held", 0.13]]), look: [0.9, -0.3], blink: Math.sin(Math.PI * clamp((t - 52.48) / 0.2)) } };
  },
  29(t) {
    const u = t < 77.72 ? lerp(0, 0.45, clamp((t - 77.3) / 0.42)) : t < 78.08 ? lerp(0.45, 0.72, clamp((t - 77.72) / 0.36)) : lerp(0.72, 1, clamp((t - 78.08) / 0.16)), heal = seg(t, 78.12, 78.55);
    return { fr: "neck", push: 1 + 0.04 * seg(t, 77.3, 78.8), at: [640, 990], warm: 0.9 * seg(t, 78.3, 78.8), o: { mode: "set", u, who: "kun", hairOver: 1, moon: heal < 0.5, heal, glint: 1 } };
  },
  30(t, x) {
    const K = [79.3, 80.3, 81.2]; let stroke = 0, lift = 0, amp = 1; K.forEach((a, i) => { const f = t - a + 0.12; if (f >= 0) { amp = [1, 0.8, 0.5][i]; stroke = f < 0.5 ? ease(f / 0.5) : 1 - ease((f - 0.5) / 0.38); lift = f >= 0.5 && f < 0.88 ? Math.sin(Math.PI * (f - 0.5) / 0.38) : 0; if (f >= 0.88) stroke = 0; } });
    stroke *= amp; const rb = seg(t, 80.5, 81.1), rs = Math.sin((t - 81.05) * 7.4) * seg(t, 81.05, 81.2), m = (tt) => ({ roll: 13 + 1.5 * slow(tt, 0.25) }), { k, x: X, y: Y } = SWAPS, kg = 1.08 * k, hx = X + 0.15 * kg, hy = Y - 2.2 * kg, np = [X - 0.15 * kg, Y - 1.88 * kg];
    const G = [hx - (0.66 + 0.14 * Math.sin(Math.PI * 0.5 * stroke)) * kg - 34 * lift, hy + lerp(-0.34, 0.15, stroke) * kg], CA = lerp(-22, -66, stroke);   // round the back of her head, behind the ear: the comb turns with the skull, never over the face
    return { fr: "lampTwo", swap: true, handUnder: rb > 0, pose: "combing", push: 1.1 + 0.03 * seg(t, 78.8, 81.6), at: [560, 960], hold: {}, room: {}, shadow: null,
      mama: { stroke, lift, lean: 6, near: { grip: G, pose: "holdComb", hold: "comb", ang: lerp(-18, -14, stroke), combAng: CA, top: true, l: [0.76, 0.72] }, far: { hide: true } },
      mh: { yaw: 36, ...rl(m, t), expr: "tender", look: [0.3, 0.75], talk: tk0(x, "L21", t), blink: blinks(t, 4), hair: { mode: "back", len: 2.5 }, past: pastOf(m, k) },
      girl: { k: kg, lean: -2 - 1.5 * stroke, near: rb > 0 ? { wrist: [lerp(X + 0.36 * kg, np[0] - 0.16 * kg, rb) - 130 * Math.sin(Math.PI * rb) + 6 * rs, lerp(Y - 0.7 * kg, np[1] + 0.12 * kg, rb) - 14 * rs], elbow: [lerp(X - 0.3 * kg, X - 0.6 * kg, rb), lerp(Y - 0.92 * kg, Y - 1.2 * kg, rb)], pose: "rest", to: "close", u: rb, ang: lerp(0, -38, rb), l: [0.68, 0.66], bendMax: 70, touch: { id: "girl", at: [0, 0] } } : undefined },
      gh: { yaw: 24, roll: 12 + 3 * stroke, hair: { mode: "loose", len: 1.5 }, expr: { name: "sweetSmile", open: 0.52, low: 0.22, ms: 0.7 }, look: [0.1, 0.45], blink: blinks(t, 6) } };
  },
  31(t) { const u = t < 82.3 ? lerp(0, 0.62, ease((t - 81.66) / 0.62)) : lerp(0.62, 1, clamp((t - 82.3) / 0.5)); return { fr: "neck", push: 1 + 0.05 * seg(t, 81.6, 83.3), at: [640, 900], o: { mode: "comb", u, c: t - 82.3, who: "girl", grey: seg(t, 82.35, 83.1), glint: seg(t, 82.2, 82.4) } }; },
  32(t) {
    // Papa shouts, not she: her lips stay shut from his steps to the end of his line; eyes to the window, then the head; the gasp comes when she looks down again
    const run = seg(t, 83.55, 84.35), sw = 74 * Math.sin((t - 83.55) * 2.3) - 26 * (t - 84.6), hy = tk(t, [[85.0, 26], [85.34, -30], [85.76, -30], [86.12, 24]]), m = (tt) => ({ roll: tk(tt, [[83.3, 9], [84.2, 6], [85.0, 6], [85.4, -6], [85.76, -6], [86.15, 9]]) });
    return { fr: "faceLast", push: 1 + 0.045 * seg(t, 83.3, 86.2), at: [540, 860], lantern: run * (0.9 + 0.1 * slow(t, 0.4)), swing: sw,
      mama: { lean: tk(t, [[84.9, 4], [85.35, 0], [85.75, 0], [86.15, 3]]), sh: 0.5 * seg(t, 84.15, 84.4) + 0.3 * seg(t, 85.8, 85.95), near: { wrist: [330, 2060], pose: "relax", ang: 70, l: [0.95, 0.85] }, far: { hide: true } },
      mh: { yaw: hy, bodyYaw: 30, pitch: tk(t, [[83.3, 12], [85.0, 10], [85.3, 0], [85.76, 0], [86.1, 11]]), ...rl(m, t), expr: ex(t, [[83.3, "tender"], [83.42, { name: "tender", open: 1.12, low: 0, bi: 0.03 }, 0.2], [83.8, { name: "blank", open: 1.16, bi: 0.036, ms: -0.1 }, 0.25], [84.2, { name: "frightened", open: 1.18, mo: 0, press: 0.7, ms: -0.22, mr: 0, mw: 0.74 }, 0.3], [84.95, { name: "frightened", open: 1.34, mo: 0, press: 1, ms: -0.3, mr: 0, mw: 0.78 }, 0.2], [85.8, "shocked", 0.14]]), look: [tk(t, [[83.3, 0.35], [84.9, 0.35], [85.02, -0.95], [85.72, -0.95], [85.84, 0.5]]), tk(t, [[83.3, 0.8], [84.9, 0.8], [85.02, 0], [85.72, 0], [85.84, 0.85]])], blink: blinks(t, 3, [[83.3, 84.0], [84.7, 86.2]]), past: pastOf(m, 500) } };
  },
  33(t, x) {
    const slide = go(t, 87.62, 87.9, 0.05), g = (tt) => ({ roll: 13 + 1.5 * seg(tt, 87.7, 88.3) }), rc = (tt) => seg(tt, 87.38, 87.52) * (1 - 0.7 * seg(tt, 87.62, 88.1)), br = seg(t, 88.0, 88.5), m = (tt) => ({ roll: 12 + 1.2 * slow(tt, 0.3) - 5 * rc(tt) });   // Mama: her jaw comes down from the gasp, at 'Mama' she starts back a hand's width, then one held breath
    return { fr: "lampTwo", swap: true, pose: "kneelBehind", push: 1 + 0.05 * seg(t, 86.5, 88.8), at: [592, 1000], mode: "pinch", hold: { out: 0.68, glint: 1, s: 1.55, rimV: -1.3, arm: { elbow: [446, 1262] } }, over: (q) => star(q.N.at.head[0] + 9, q.N.at.head[1] + 1, 8.5 + 1.5 * slow(t, 0.8, 1.2)),
      mama: { lean: 9 + 1.5 * seg(t, 86.6, 87.2) - 4 * rc(t), sh: 0.25 + 0.3 * rc(t) + 0.35 * br }, mh: { yaw: 38, ...rl(m, t), expr: ex(t, [[86.2, { name: "shocked", mo: 0.07 }], [86.45, { name: "shocked", mo: 0.02, mr: 0.35, mw: 0.62, ms: -0.3, bi: 0.05, bo: -0.004, open: 1.12 }, 0.45], [87.38, { name: "shocked", mo: 0.045, mr: 0.5, mw: 0.62, ms: -0.35, bi: 0.056, open: 1.3 }, 0.14], [87.66, { name: "shocked", mo: 0.016, mr: 0.2, mw: 0.66, ms: -0.35, bi: 0.056, bo: -0.01, open: 1.16 }, 0.5]]), look: [tk(t, [[86.2, 0.8], [87.4, 0.9]]), 0.42], blink: blinks(t, 3, [[86.2, 87.2]]), hair: { mode: "back", len: 2.5 } },
      girl: { k: 1.08 * SWAPS.k, lean: 1 * slow(t, 0.2) }, gh: { yaw: 20, ...rl(g, t), hair: { mode: "loose", len: 1.5 }, expr: ex(t, [[86.2, "sweetSmile"], [87.75, { name: "sweetSmile", ms: 0.82, mw: 1.42, low: 0, bl: 0.4 }, 0.9]]), look: [lerp(-0.25, -0.92, slide), lerp(0, -0.25, slide)], talk: tk0(x, "L23", t), blink: blinks(t, 6, [[86.2, 86.8], [87.4, 88.4]]), past: pastOf(g, 330) },
      shadow: { ...WALLSH, x: 806, h: 1120, pose: "fingers", u: seg(t, 86.4, 88.7), hang: 0.55, reach: [lerp(236, 206, seg(t, 86.4, 88.7)), lerp(628, 652, seg(t, 86.4, 88.7))] } };
  },
};
export const stateOf = (n, t, x = {}) => { const f = S[n]; if (!f) throw new Error(`kun scene-mat: shot ${n} is not mine (have ${SHOTS.join(", ")})`); return f(t, x); };
export const draw = (n, t, x = {}) => frame(stateOf(n, t, x), t);

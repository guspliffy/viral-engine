// The Deacon of Dark River: SCENES IN THE FARMHOUSE ROOM (composer SC, 22 Dec 2026): shots 16A, 17, 18A, 18C, 19, 20, 23.
// ============================== USAGE ==============================
//   import { draw } from "./legend-dr-scene-room.mjs";   draw(shot, t, x) -> inner svg of the frame (set, people, props, light). The board adds defs / grade / vignette / grain / captions and has already called
//   DR.resetIds() and DR.mood(x.mood). x = the board's kit (CLIP/board.mjs, kitAt). Pure function of t.
//   One function per picture: slam 16A · water 17A · split 17B + 18A (one take) · bolt 18C + 20 (20a -> 20b is one camera move, 65.15-65.9) · ears 19 · tight 23A · runOff 23B. Every state is a DP.key table in board seconds.
//   Where a body stands off the plan's number, the reason is beside it (search "PLAN").
import * as DR from "./legend-dr-look.mjs";
import * as DP from "./legend-dr-plan.mjs";
import * as RM from "./legend-dr-room.mjs";
import { gudrunBody } from "./folklore/cast/dr-gudrun.mjs";
import { gudrunHead, sisterHead, blinkAt } from "./folklore/cast/dr-heads.mjs";
import { sisterBody } from "./folklore/cast/dr-sister.mjs";
import { redCoat } from "./folklore/cast/dr-coat.mjs";
import { deaconHead, deaconBody } from "./folklore/cast/deacon.mjs";
import * as WA from "./folklore/cast/dr-water.mjs";
const { key, ease } = DP, { hash, clamp, lerp, mix, smoothPath, n: f } = DR, V = DP.VIEWS, TAU = Math.PI * 2;
const mixP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], add = (a, x, y) => [a[0] + x, a[1] + y], arr = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
// a damped swing after t0: 0 before, amp-high first swing, gone after ~0.7 s (settles, overshoots)
const kick = (t, t0, amp, hz = 2.2, d = 5) => (t <= t0 ? 0 : amp * Math.exp(-(t - t0) * d) * Math.sin((t - t0) * TAU * hz));
// one pull: up in a, holds, gone in b
const pulse = (t, t0, a, b) => (t <= t0 || t >= t0 + a + b ? 0 : t < t0 + a ? ease((t - t0) / a) : 1 - ease((t - t0 - a) / b));
// camera: world point w lies at screen point s at zoom z; never past the 60 px bleed. One <g> for set + people + props + light
const cam = (z, w, s, inner) => { const lim = (v, a, b) => Math.max(a, Math.min(b, v)), tx = lim(s[0] - z * w[0], 1080 - z * 1138, z * 58), ty = lim(s[1] - z * w[1], 1920 - z * 1978, z * 58); return `<g transform="translate(${f(tx)},${f(ty)}) scale(${z.toFixed(4)})">${inner}</g>`; };
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__PROPLOG", "__SURFLOG", "__FOOTLOG"];
const quiet = (fn) => { const keep = LOGS.map((k) => globalThis[k]); LOGS.forEach((k) => (globalThis[k] = undefined)); try { return fn(); } finally { LOGS.forEach((k, i) => (globalThis[k] = keep[i])); } };

// ---------------------------------------------------------------- people
// S(t) = plain state { x, y, lean, headRoll, headYaw, ... }. pin: the HEAD lands exactly on x, y (close shots; breath still moves it); else x, y as given (whole figures: the feet stay)
const follow = (S, t, h) => { const a = S(t); return (tt) => { const b = S(tt); return { x: h.x + b.x - a.x, y: h.y + b.y - a.y, roll: h.roll + (b.headRoll ?? 0) - (a.headRoll ?? 0) + 0.8 * ((b.lean ?? 0) - (a.lean ?? 0)), yaw: h.yaw + (b.headYaw ?? 0) - (a.headYaw ?? 0) }; }; };
function gudrun(pose, S, t, k, hd, pin = true, seed = 3) {
  const s = { ...S(t), k, t, seed }; if (pin) { const q = quiet(() => gudrunBody(pose, { ...s, breath: 0 })).at.headAt; const dx = s.x - q.x, dy = s.y - q.y; s.x += dx; s.y += dy; }
  const b = gudrunBody(pose, s), h0 = b.at.headAt, h = gudrunHead({ ...h0, t, seed, blink: blinkAt(t, seed), wind: 0, past: follow(S, t, h0), ...hd });
  return { b, h, svg: h.back + b.back + b.front + h.front + b.hands };
}
function sister(pose, S, t, k, hd, seed = 5) {
  const s = { ...S(t), k, t, seed }, b = sisterBody(pose, s), a = b.at.headAt, h0 = { ...a, yaw: s.headYaw ?? a.yaw };
  const h = sisterHead({ ...h0, t, seed, blink: blinkAt(t, seed), past: follow(S, t, h0), ...hd });
  return { b, h, svg: h.back + b.back + b.front + h.front + b.hands };
}
// ---------------------------------------------------------------- small things on the floor and in the air
// flat hand-cut contact shadow, thrown to the right by the lamp upper left. x, y = middle of the feet line, w = width of the hem
const pool = (x, y, w, dir = 1, a = 0.6) => { const P = (g, dy) => [[-0.54, 0], [-0.3, -0.07], [0.2, -0.09], [0.62, -0.1], [1.02, -0.02], [0.86, 0.07], [0.3, 0.1], [-0.3, 0.085]].map(([u, v]) => [x + u * w * g * dir, y + (v + dy) * w * 0.8]); return `<path d="${smoothPath(P(1, 0), true, 0.5)}" fill="${DR.M.floorD}" opacity="${a}"/><path d="${smoothPath(P(0.72, -0.01), true, 0.5)}" fill="${DR.INK}" opacity="${a * 0.6}"/>`; };
// her shadow on the planks behind her (head, neck, shoulders), hand-cut, moves with the head
const wallShade = (h, k, dx, dy, a = 0.3) => `<path d="${smoothPath([[-0.42, 0.1], [-0.4, -0.34], [0, -0.6], [0.4, -0.36], [0.44, 0.1], [0.34, 0.5], [0.42, 0.72], [0.74, 0.98], [0.8, 1.6], [0.78, 3.4], [-0.6, 3.4], [-0.6, 0.9], [-0.3, 0.6]].map(([u, v]) => [h.x + dx + u * k, h.y + dy + v * k]), true, 0.5)}" fill="${DR.INK}" opacity="${a}"/>`;
// dust shaken off the lintel at t0
function dust(t, t0, x0, x1, y, N = 34) { const u = t - t0; if (u <= 0 || u > 1.4) return ""; let s = ""; for (let i = 0; i < N; i++) { const d = hash(i * 3.1 + 2) * 0.22, v = u - d; if (v <= 0) continue; const a = clamp(1.15 - v / (0.6 + 0.5 * hash(i + 9))), r = 2.5 + 5 * hash(i * 7 + 1), X = lerp(x0, x1, hash(i * 1.7 + 4)) + Math.sin(v * 5 + i) * 8, Y = y + 60 * v + 330 * v * v * (0.5 + hash(i + 40)); if (a > 0) s += `<path d="M${f(X - r)},${f(Y)}L${f(X)},${f(Y - r * 1.2)}L${f(X + r * 0.9)},${f(Y + r * 0.3)}L${f(X - r * 0.2)},${f(Y + r)}Z" fill="${i % 3 ? DR.M.linenD : DR.M.linen}" opacity="${f(a * 0.85)}"/>`; } return s; }
const set = (view, t, st) => RM.room(view, t, st);

// ================================================================ 16A: both throw themselves against the door
// PLAN: k 200 / 176 with feet at 1700 makes Gudrun taller than the door; key-I6 proportions (hem 4.85 hh below the head) at k 195 stand in it. The sister on the hinge side: from x 360 her arm cannot reach the wood past Gudrun.
function slam(t, x) {
  const B = x.cues.bolt, st = { door: key(t, [[45.6, 0.42], [45.8, 0]]), bolt: key(t, [[B - 0.3, 0], [B - 0.04, 1]]), tremble: 0.9 * pulse(t, 45.78, 0.04, 0.3) + pulse(t, B - 0.05, 0.05, 0.3) + 0.55 * pulse(t, 46.62, 0.03, 0.24), lamp: 1 - 0.12 * pulse(t, 45.8, 0.06, 0.4), gapLight: key(t, [[46.5, 0.45], [47.1, 0.8]]) };
  const r = set("ROOM", t, st), knob = arr(r.at.knob), bar = [r.at.bolt.x, r.at.bolt.y];
  const G = (q) => ({ x: key(q, [[45.6, 440], [45.8, 512], [B - 0.3, 508], [B, 488], [B + 0.18, 488], [B + 0.62, 414]]), y: 748 + kick(q, 45.8, 9) + kick(q, B, 7), lean: key(q, [[45.6, 7], [45.82, 13], [B - 0.28, 11], [B, 5], [B + 0.2, 5], [B + 0.62, -2]]) + kick(q, 45.8, -2.2), headYaw: key(q, [[45.6, 88], [B - 0.3, 92], [B + 0.24, 92], [B + 0.5, 84]]), headRoll: key(q, [[45.6, 6], [B, 9], [B + 0.5, -3]]), hem: 4.88, sh: key(q, [[45.6, 0.7], [B + 0.3, 0.7], [B + 0.8, 0.2]]), sway: kick(q, 45.86, 1.4, 1.5, 3) - kick(q, B + 0.36, 1.6, 1.4, 3) });
  const g = G(t), off = ease((t - B - 0.16) / 0.42), push = 1 - ease((t - 45.82) / 0.2), rest = [[g.x + 60, g.y + 330], [g.x + 128, g.y + 262]];
  const onR = mixP([600, 1010], [knob[0] - 42, bar[1] + 2], 1 - push), onL = mixP([655, 930], add(knob, 4, 0), 1 - push), heave = 5 * Math.sin((t - B) * TAU * 1.5) * off;
  const P = gudrun("bolt", (q) => ({ ...G(q), armR: { grip: add(mixP(onR, rest[0], off), 0, -heave), pose: "flat", to: "hold", u: 1 - push }, armL: { grip: add(mixP(onL, rest[1], off), 0, -heave), pose: "flat", to: "hold", u: 1 - push } }), t, 195, { expr: { from: "strain", to: "fear", u: ease((t - B - 0.15) / 0.3) }, look: [key(t, [[B, 0.3], [B + 0.3, 0.9]]), -0.2] }, false);
  // the sister: shoulder in, then one flat bang, half a step back, eyes to the gap
  const bangAt = 46.62, bang = key(t, [[45.6, 0.3], [45.8, 0], [46.34, 0], [46.52, 1], [bangAt, 0]]);
  const Sx = (q) => ({ x: key(q, [[45.6, 972], [45.8, 910], [bangAt + 0.12, 912], [bangAt + 0.5, 942]]), y: 1032 + kick(q, 45.8, 8) + kick(q, bangAt, 6), flip: true, lean: key(q, [[45.6, 6], [45.8, 12], [46.4, 7], [bangAt, 11], [bangAt + 0.45, -1]]), headRoll: key(q, [[B, 3], [B + 0.6, 12]]), headYaw: key(q, [[46.7, -44], [47, -30]]), sh: 0.5, sway: -kick(q, 45.86, 1.2, 1.6, 3) + kick(q, bangAt + 0.2, 1, 1.5, 3) });
  const // feet stand still in the room: each foot comes in with one step at 45.6-45.85, and only the back foot steps back at 46.8 (her front foot stays, the palm stays flat on the wood)
    up2 = (a, b) => 0.1 * Math.sin(Math.PI * clamp((t - a) / (b - a))), feetAt = [key(t, [[45.64, 972], [45.84, 910], [46.8, 910], [47.02, 958]]), key(t, [[45.56, 972], [45.76, 910]])], feetUp = [up2(45.64, 45.84) + up2(46.8, 47.02), up2(45.56, 45.76)],
    S = sister("shoutDoor", (q) => ({ ...Sx(q), bang, palm: t > 46.5, feetAt, feetUp, target: [772, 1192] }), t, 154, { expr: { from: "strain", to: "scared", u: ease((t - 46.66) / 0.25) }, look: [key(t, [[46.62, -0.7], [46.74, -0.35]]), key(t, [[46.62, 0.1], [46.74, -1]])] });
  const z = key(t, [[45.6, 1.03], [47.2, 1.085]]), shake = [kick(t, 45.8, 7, 9, 7) + kick(t, B - 0.03, 4, 11, 9), kick(t, B - 0.03, 6, 9, 7)];
  return cam(z, [640, 980], [600 + shake[0], 985 + shake[1]], r.back + r.mid + pool(g.x + 6, 1704, 430) + pool(Sx(t).x + 6, 1722, 250) + P.svg + S.svg + dust(t, 45.8, 530, 1010, 384, 16) + dust(t, B - 0.02, 500, 1020, 384, 40) + r.front + r.over);
}

// ================================================================ 17A: the water comes in to the bare feet
// one bare foot seen from above, toes up the screen. x, y = the ball of the foot; s = px length; in = 1: big toe on the left; curl 0..1 draws the toes in
function foot(x, y, s, inn, curl, seed) {
  const M = DR.M, P = (u, v) => [x + u * s * inn, y + v * s], c = (cx, cy, rx, ry, rot) => { const p = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, u = Math.cos(a) * rx, v = Math.sin(a) * ry; p.push(P(cx + u * Math.cos(rot) - v * Math.sin(rot), cy + u * Math.sin(rot) + v * Math.cos(rot))); } return smoothPath(p, true, 0.5); };
  const d = curl * 0.055, toes = [[-0.125, -0.245, 0.074, 0.105, 0.04], [0.012, -0.262, 0.05, 0.082, 0.05], [0.102, -0.232, 0.046, 0.074, 0.14], [0.18, -0.186, 0.042, 0.066, 0.24], [0.245, -0.128, 0.038, 0.058, 0.36]].map(([a, b, rx, ry, r], i) => c(a, b + d * (1 - 0.1 * i), rx * (1 + 0.1 * curl), ry * (1 - 0.3 * curl), r));
  const sole = smoothPath([[-0.2, -0.14], [-0.06, -0.2], [0.12, -0.17], [0.27, -0.08], [0.3, 0.06], [0.25, 0.26], [0.2, 0.5], [0.21, 0.78], [-0.13, 0.78], [-0.12, 0.5], [-0.15, 0.3], [-0.21, 0.06]].map((p) => P(...p)), true, 0.5), all = [sole, ...toes], id = DR.uid("ft"), w = Math.max(6, s * 0.03);
  return all.map((q) => `<path d="${q}" fill="${DR.INK}" stroke="${DR.INK}" stroke-width="${f(w)}" stroke-linejoin="round"/>`).join("") + toes.map((q) => `<path d="${q}" fill="${M.skin}"/>`).join("") + `<path d="${sole}" fill="${M.skin}"/><clipPath id="${id}"><path d="${sole}"/></clipPath><g clip-path="url(#${id})"><path d="${smoothPath([[0.14, -0.2], [0.34, -0.12], [0.36, 0.8], [0.1, 0.8], [0.13, 0.5], [0.19, 0.2]].map((p) => P(...p)), true, 0.5)}" fill="${M.skinS}" opacity="0.85"/><path d="${smoothPath([[-0.16, -0.08], [-0.08, -0.13], [-0.07, 0.1], [-0.08, 0.36], [-0.12, 0.2]].map((p) => P(...p)), true, 0.5)}" fill="${M.skinL}" opacity="0.8"/></g>`
    + toes.map((q, i) => (i ? "" : `<path d="${smoothPath([[-0.155, -0.3 + d], [-0.12, -0.325 + d], [-0.115, -0.24 + d], [-0.15, -0.22 + d]].map((p) => P(...p)), true, 0.5)}" fill="${M.skinL}" opacity="0.8"/>`)).join("") + [0, 1, 2, 3].map((i) => { const a = [[-0.052, -0.2], [0.056, -0.21], [0.142, -0.175], [0.214, -0.125]][i]; return `<path d="M${P(a[0], a[1] - 0.03 + d).map(f)}L${P(a[0] - 0.004, a[1] + 0.03).map(f)}" stroke="${DR.INK}" stroke-width="${f(w * 0.5)}" stroke-linecap="round"/>`; }).join("");
}
// the water: ONE sheet that wells out along the whole door and sends tongues over the boards, the middle one to the toes. u 0..1 linear; it surges and waits twice
function sheet(u, t) {
  const M = DR.M, sg = (v) => { v = clamp(v); return clamp(v - 0.7 * Math.sin(TAU * 2 * v) / (TAU * 2)); }, g0 = sg(u * 1.25);
  // [x at the door, x at the end, length, width at the door, width at the nose, delay]
  const T = [[600, 498, 690, 330, 128, 0], [415, 372, 250, 210, 104, 0.2], [770, 838, 330, 240, 112, 0.12], [905, 958, 150, 170, 92, 0.34], [300, 262, 120, 150, 84, 0.42]];
  const tongue = ([x0, x1, L, w0, w1, late], i, ins) => { const g = sg((u - late) / (1 - late)); if (g < 0.01) return ""; const A = [], B = [], N = 8, len = L * g; for (let j = 0; j <= N; j++) { const v = j / N, s = v * g, cx = lerp(x0, x1, s ** 1.3) + 16 * Math.sin(s * 5.2 + i * 2) * s, w = Math.max(3, (lerp(w0, w1, 1 - (1 - v) ** 2.2) * (0.5 + 0.5 * g) * (v > 0.7 ? Math.sqrt(1 - ((v - 0.7) / 0.3) ** 2 * 0.72) : 1)) / 2 * (1 + 0.1 * Math.sin(j * 2.3 + i * 1.9 + t * 1.8)) - ins), y = 806 + v * (len + 14) - (j === N ? ins * 0.8 : 0); A.push([cx - w, y]); B.push([cx + w, y]); } const nose = [(A[N][0] + B[N][0]) / 2, 806 + len + 14 + (B[N][0] - A[N][0]) * 0.3 - ins * 0.6]; return smoothPath([...A, nose, ...B.reverse()], true, 0.5); };
  const base = (ins) => { const P = [[lerp(560, 210, g0) + ins, 806]]; for (let i = 0; i <= 9; i++) { const X = lerp(lerp(560, 236, g0) + ins, lerp(660, 990, g0) - ins, i / 9); P.push([X, 806 + g0 * (64 + 26 * Math.sin(i * 1.9 + 1) + 5 * Math.sin(t * 2 + i)) * Math.sin(Math.PI * (0.12 + 0.76 * i / 9)) - ins]); } P.push([lerp(660, 1016, g0) - ins, 806]); return smoothPath(P, true, 0.5); };
  const cg = DR.uid("gl"), all = (ins) => base(ins) + T.map((q, i) => tongue(q, i, ins)).join(""), gl = []; for (let i = 0; i < 12; i++) { const q = (hash(i * 3.7) + t * 0.22) % 1, k = i % 3 ? 0 : 2, S = T[k], y = 822 + q * S[2] * g0 * 0.86, X = lerp(S[0], S[1], q ** 1.3) + (hash(i + 20) - 0.5) * lerp(S[3], S[4], q) * 0.5, w = 12 + 22 * hash(i + 5); gl.push(`<path d="M${f(X - w)},${f(y)}Q${f(X)},${f(y - 9)} ${f(X + w)},${f(y)}Q${f(X)},${f(y - 2)} ${f(X - w)},${f(y)}Z" fill="${i % 4 ? M.runL : DR.E.halo}" opacity="${f(0.75 * Math.sin(Math.PI * q))}"/>`); }
  return `<path d="${all(-14)}" fill="${M.floorD}" opacity="0.55"/><path d="${all(-1)}" fill="${M.waterL}"/><path d="${all(5)}" fill="${M.deepD}"/><path d="${all(24)}" fill="${M.deep}" opacity="0.45"/><clipPath id="${cg}"><path d="${all(7)}"/></clipPath><g clip-path="url(#${cg})">${gl.join("")}</g>`;
}
function water(t, x) {
  const [w0, w1] = x.cues.water, M = DR.M, u = clamp((t - w0 + 0.1) / (w1 - w0 - 0.06)), r = set("WATER", t, { water: 0.15 + 0.3 * u, lamp: 0.9, gapLight: 0.6 + 0.2 * Math.sin(t * 3) });
  const fc = DR.uid("fl"), flow = sheet(u, t);
  // the front touches the toes at ~50.4: the toes curl first, then both feet slide back, heel first
  const curl = key(t, [[50.28, 0], [50.4, 1], [50.62, 0.75]]), back = key(t, [[50.36, 0], [50.6, 74]]) + kick(t, 50.58, 5, 3), b2 = key(t, [[50.42, 0], [50.68, 82]]), nerv = 3 * Math.sin(t * 5.2);
  const fy = 1520, L = [380, fy + back + nerv * 0.4], R = [606, fy + 22 + b2], hy = 1722 + 0.35 * back + 3 * Math.sin(t * 2.1);
  const sh = (p, d) => `<path d="${smoothPath([[-120, -120], [0, -168], [130, -120], [168, 40], [130, 420], [-110, 420], [-128, 60]].map(([a, b]) => [p[0] + a + d, p[1] + b + 12]), true, 0.5)}" fill="${M.floorD}" opacity="0.62"/>`;
  // the hem of her night gown (the sister is the barefoot one in key-I6): scalloped edge, folds, the zigzag of the key
  const E = []; for (let i = 0; i <= 10; i++) { const X = lerp(120, 890, i / 10); E.push([X, hy + 26 * Math.sin(i / 10 * Math.PI) * -1 + (i % 2 ? 12 : -10) + 5 * Math.sin(t * 2.4 + i)]); }
  const edge = smoothPath(E, false, 0.5), gown = `${edge} L980,2010 L40,2010Z`, zg = E.slice(0, -1).flatMap((p, i) => { const q = E[i + 1]; return [[p[0], p[1] + 70], [(p[0] * 3 + q[0]) / 4, p[1] + 46], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 70], [(p[0] + 3 * q[0]) / 4, q[1] + 46]]; });
  const id = DR.uid("gw"), hem = `<path d="${edge}" transform="translate(10,-16)" fill="none" stroke="${M.floorD}" stroke-width="46" opacity="0.5" stroke-linecap="round"/><path d="${gown}" fill="${M.gownS}" stroke="${DR.INK}" stroke-width="9" stroke-linejoin="round"/><clipPath id="${id}"><path d="${gown}"/></clipPath><g clip-path="url(#${id})">` + [1, 3, 5, 7, 9].map((i) => `<path d="M${f(E[i][0] - 16)},${f(E[i][1] - 4)} L${f(E[i][0] + 26)},${f(E[i][1] - 6)} L${f(E[i][0] + 40 + 6 * i)},2010 L${f(E[i][0] - 6 + 4 * i)},2010Z" fill="${M.gownD}" opacity="0.7"/>`).join("") + `<path d="${zg.map((p, i) => (i ? "L" : "M") + p.map(f)).join("")}" fill="none" stroke="${M.sock}" stroke-width="13" stroke-linejoin="round"/><path d="${zg.map((p, i) => (i ? "L" : "M") + f(p[0]) + "," + f(p[1] + 34)).join("")}" fill="none" stroke="${M.shawlPat}" stroke-width="9" stroke-linejoin="round"/></g>`;
  return cam(key(t, [[49.6, 1.02], [50.7, 1.08]]), [540, 1180], [540, 1170], r.back + sh(L, 26) + sh(R, 26) + `<clipPath id="${fc}"><rect x="-60" y="${r.at.floor}" width="1200" height="1200"/></clipPath><g clip-path="url(#${fc})">${flow}</g>` + foot(L[0], L[1], 420, -1, curl, 1) + foot(R[0], R[1], 420, 1, curl * 0.9, 2) + hem + r.over);
}

// ================================================================ 17B + 18A: the door between them (key-I6)
function split(t, x) {
  const A = V.SPLIT.at, wall = A.post.x - A.post.w / 2, out = A.post.x + A.post.w / 2, sh18 = x.shot === 18, garun = x.word("L16", 4), nm = x.word("L17", 2), rt = x.word("L17", 5);
  const r = set("SPLIT", t, { lamp: 1, gapLight: 0.5, wind: 0.3, tremble: sh18 ? 0.25 * (pulse(t, nm, 0.05, 0.3) + pulse(t, rt, 0.05, 0.3)) : 0 });
  // him, outside, moon-lit; forehead on the wood, tender; in 18A the head tilts like a dog that hears its name
  DR.mood("cold");
  const D = (q) => ({ x: A.d.x + 44 + key(q, [[53.62, 0], [54.1, 13]]) + 2 * Math.sin(q * TAU / 3.6), y: A.d.y + 3 * Math.sin(q * TAU / 3.6 + 1) + key(q, [[53.62, 0], [54.1, 8]]), headRoll: key(q, [[50.7, 3], [51.6, 0], [52.6, 3.5], [53.6, 2], [54.0, 17], [54.16, 14.5], [54.9, 15.5]]) });
  const d = D(t), db = deaconBody("door", { ...d, k: A.d.k, t }), dh = deaconHead({ ...db.at.headAt, x: d.x, y: d.y, k: A.d.k, yaw: A.d.yaw, roll: (db.at.headAt.roll ?? 0) + d.headRoll, state: "buried", expr: sh18 && t > 53.62 ? "listen" : "tender", look: sh18 && t > 53.56 ? [-0.7, 0.5] : [-0.8, 0.15], talk: x.talk("L16", t), t, seed: 2, past: follow(D, t, { x: d.x, y: d.y, roll: d.headRoll, yaw: A.d.yaw }) });
  const sway = Math.sin(t * TAU / 3.6 - 0.9) * 0.5 + kick(t, 53.98, 0.6, 1.4, 3), ca = arr(db.at.coatA ?? [900, 1220]), cb = arr(db.at.coatB ?? [700, 1220]), c = redCoat("overArm", { a: ca, b: cb, k: A.g.k, t, sway, seed: 2 });
  // water runs down over the red cloth and off its edge (key-I6)
  const run = [[0.16, 0.5, 1.75], [0.42, 0.12, 1.2], [0.64, 0.35, 1.5], [0.86, 0.2, 1.62]].map(([u, y0, y1], i) => { const X = lerp(cb[0], ca[0] + 60, u), Y = cb[1], K = A.g.k; return { pts: [[X, Y + y0 * K], [X + 5 * sway, Y + (y0 + y1) / 2 * K], [X + 14 * sway, Y + y1 * K]], w: 1.15, seed: i + 2, dur: 1.6 + 0.4 * hash(i) }; }), drip = WA.runWater(run, { t, k: A.d.k });
  const him = `<clipPath id="${DR.uid("hm")}"><rect x="${out - 2}" y="-60" width="700" height="2040"/></clipPath>`, hid = him.match(/id="([^"]+)"/)[1];
  const himSvg = him + `<g clip-path="url(#${hid})">` + dh.back + db.back + db.front + c.back + c.front + dh.front + db.hands + drip + `</g>`;
  DR.mood(x.mood);
  // her: forehead + hand on the same spot; at "Garun" the hand presses flat; in 18A the eyes open
  const pr = key(t, [[garun - 0.02, 0], [garun + 0.2, 1]]), G = (q) => ({ x: A.g.x + 5 + 1.5 * Math.sin(q * TAU / 3.9) + key(q, [[53.5, 0], [53.9, -12]]), y: A.g.y + key(q, [[50.7, -6], [garun, 0], [garun + 0.3, 7], [53.5, 7], [53.9, -4]]), headRoll: key(q, [[50.7, 17], [garun + 0.3, 22], [53.45, 22], [53.8, 7]]), sh: key(q, [[garun, 0.05], [garun + 0.25, 0.45], [52.8, 0.15]]), sway: 0.3 * Math.sin(q * 1.3) });
  const S = (q) => ({ x: A.s.x + 26 + key(q, [[53.2, 0], [53.42, 22], [54.0, 16], [54.5, 30], [54.9, 26]]), y: A.s.y - 40 + kick(q, nm, -7) + kick(q, rt, -8), lean: key(q, [[53.2, 0], [53.45, 5], [54.1, 3], [54.5, 7]]), headRoll: key(q, [[50.7, -10], [52, -13], [53.2, -13], [53.4, -5]]), headYaw: key(q, [[53.12, 42], [53.4, 60]]) });
  const tug = 0.55 * pulse(t, 51.2, 0.2, 0.5) + 0.55 * pulse(t, 52.3, 0.2, 0.45) + pulse(t, nm - 0.06, 0.12, 0.4) + pulse(t, rt - 0.06, 0.12, 0.4), fist = [S(t).x + 138 - 16 * tug, A.s.y + 262 + 4 * tug];
  const g = gudrun("doorLean", (q) => ({ ...G(q), wall, tug: fist, armR: { wrist: [wall + 28 - 74 * (1 - pr), A.g.y + 1.28 * A.g.k + 46 * (1 - pr)], ang: -88 + 10 * (1 - pr), pose: "rest", to: "flat", u: pr } }), t, A.g.k, { yaw: 88, expr: { from: "tearProfile", to: "listen", u: ease((t - 53.56) / 0.22) }, look: [0.9, key(t, [[53.6, 0.5], [53.8, 0]])], blink: t < 53.8 ? 0 : blinkAt(t, 3) });
  const s = sister("tugSkirt", (q) => ({ ...S(q), target: fist, tug: 0 }), t, A.s.k, { expr: { from: "sad", to: "shout", u: ease((t - 53.14) / 0.18) }, talk: x.talk("L17", t), look: [key(t, [[53.1, 0.6], [53.2, 1]]), key(t, [[53.1, -0.9], [53.2, -0.45]])] });
  // the forehead's and the palm's small shadow on the post edge
  const post = r.post + `<path d="${smoothPath([[wall - 2, 640], [wall + 16, 690], [wall + 18, 800], [wall + 10, 900], [wall + 20, 1010], [wall + 16, 1130], [wall - 2, 1190]], true, 0.4)}" fill="${DR.INK}" opacity="0.28"/>`;
  return cam(sh18 ? key(t, [[53.1, 1.045], [54.9, 1.085]]) : key(t, [[50.7, 1], [53.1, 1.045]]), [560, 860], [556, 862], r.backIn + r.backOut + himSvg + post + g.svg + s.svg + r.front + r.over);
}

// ================================================================ 18C + 20: at the bolt
function bolt(t, x) {
  const A = V.BOLT.at, k = A.g.k, ks = A.s.k, late = x.shot === 20, [l0, l1] = x.cues.boltLift, open = key(t, [[l0 + 0.16, 0], [l1 - 0.02, 1]]), KN = [57.66, 58.0], knock = late ? key(t, [[l0 + 0.02, 0], [l0 + 0.14, 1], [l1 - 0.06, 0.8], [l1 + 0.06, 0]]) : Math.max(...KN.map((q) => key(t, [[q - 0.1, 0], [q - 0.03, 1], [q, 0], [q + 0.05, 0.22], [q + 0.1, 0]]))), tre = late ? 0.7 * pulse(t, l1 - 0.1, 0.05, 0.4) : 0.95 * key(t, [[57.55, 0], [57.68, 1], [58.12, 0.9], [58.34, 0]]);
  const r = set("BOLT", t, { bolt: 1 - 1.55 * open, knock, tremble: tre,   // open: the bar slides on until its end is out of the first cleat, in the picture
    lamp: late ? key(t, [[63.1, 0.72], [69.6, 0.55]]) : key(t, [[57.5, 0.95], [58.2, 0.72]]), gapLight: late ? key(t, [[65, 0.55], [68.7, 0.6], [69.4, 1]]) : key(t, [[57.5, 0.5], [57.8, 1], [58.6, 0.7]]) });
  const bar = [r.at.knob.x + 48 - 128 * open, r.at.knob.y + 57];   // her fist holds the bar beside its wooden knob, LEFT of both cleats: the bar between them stays in the picture and in the light
  const lit = late ? 0.35 * key(t, [[l0 - 0.3, 0], [l0, 1]]) : key(t, [[57.42, 0], [57.58, 1], [58.3, 0.85], [58.6, 0.6]]), sx0 = r.at.bolt.x - 782, gleam = [[728, 753], [811, 898], [956, 984]].map(([a, b]) => { const y = 1326 - 18 * knock, p = sx0 > 20 ? 0 : 1; return p ? `<path d="M${f(a)},${f(y - 30)}H${f(b)}V${f(y - 14)}H${f(a)}Z" fill="${DR.M.linen}" opacity="${f(0.85 * lit)}"/><path d="M${f(a)},${f(y - 14)}H${f(b)}V${f(y + 24)}H${f(a)}Z" fill="${DR.M.linen}" opacity="${f(0.32 * lit)}"/>` : ""; }).join("");
  const AL = [0.76, 0.72], T = x.word, w = late ? { me: T("L21", 4), I: T("L21", 5), snow: T("L21", 11), sis: T("L20", 0), dead: T("L20", 5) } : {};
  const X = 540, SX = 216;   // PLAN: at x 640 her body and hanging arm cover the bar; 100 px to the left (the sister 44) frees hand, cleats and bar end
  const G = late
    ? (q) => ({ x: X + key(q, [[63.1, 0], [63.6, -14], [64.0, -2], [64.6, -18], [65.1, -4], [66.5, 0], [w.I, 4], [l0, 14], [l1, 74]]) , y: A.g.y + key(q, [[66.4, 0], [66.75, 16], [67.4, 14], [67.7, -4]]), lean: key(q, [[63.1, 0], [63.6, -3], [64, -1], [64.6, -3.5], [65.1, -1], [67.5, 0], [l0, 1.5], [l1, 5]]), headYaw: key(q, [[63.1, 30], [65.0, 26], [65.35, 10], [66.5, 8], [66.85, 3], [67.42, 3], [67.78, 36], [l1, 40]]), headRoll: key(q, [[63.1, 2], [65.3, -5], [66.6, -7], [66.9, -11], [67.4, -10], [67.8, 1], [l1, 4]]), sh: key(q, [[65.4, 0.2], [65.7, 0.55], [66.4, 0.1], [67.4, 0.5], [68, 0.15], [l0, 0.5], [l1, 0.1]]), sway: 0.2 })
    : (q) => ({ x: X + key(q, [[56.8, 0], [57.6, 4], [57.74, -20], [58.6, -16]]), y: A.g.y + kick(q, 57.62, -8), lean: key(q, [[56.8, 0.5], [57.6, 1], [57.78, -3], [58.6, -2]]), headYaw: key(q, [[56.8, 8], [57.52, 10], [57.8, 40]]), headRoll: key(q, [[56.8, -6], [57.55, -5], [57.8, 5]]), sh: key(q, [[57.55, 0.1], [57.72, 0.8], [58.6, 0.6]]), sway: 0.2 });
  // her left hand leans flat on the planks above the bolt (so the bolt stays clear), comes down and strokes the torn red sleeve once (66.75 - 67.42), goes back to the wood
  const g0 = quiet(() => gudrunBody("hold", { ...G(t), k, t, seed: 3, armR: { grip: bar, l: AL } })), aR = g0.at.handR, el = arr(aR.elbow), wr = arr(aR.wrist), gs = G(t);
  const strokeAt = mixP(el, wr, key(t, [[66.8, 0.16], [67.42, 0.62]])), up = late ? key(t, [[65.95, 0], [66.8, 1], [67.42, 1], [68.2, 0]]) : 0;
  const onWood = [940 + (late ? 0 : key(t, [[57.6, 0], [57.74, 5]])), 1020], q3 = (a, b, c) => a * 2 * (up - 0.5) * (up - 1) - b * 4 * up * (up - 1) + c * 2 * up * (up - 0.5), to = [q3(onWood[0], 915, strokeAt[0]), q3(onWood[1], 1235, strokeAt[1] - 0.1 * k)];
  // the elbow hangs under the arm on the wood and sticks out to the right on the sleeve: it changes sides through a straight arm, so nothing flips
  const shL = arr(g0.at.shL), ang = lerp(-78, 168, up), wrL = [to[0] - 0.3 * k * Math.cos(ang * Math.PI / 180), to[1] - 0.3 * k * Math.sin(ang * Math.PI / 180)], dL = Math.hypot(wrL[0] - shL[0], wrL[1] - shL[1]) || 1, out = key(up, [[0, 0.3], [1, -0.34]]) * k;
  const elbow = [lerp(shL[0], wrL[0], 0.46) - (wrL[1] - shL[1]) / dL * out, lerp(shL[1], wrL[1], 0.46) + (wrL[0] - shL[0]) / dL * out], half = Math.max(0.42, Math.hypot(dL / 2, out) / k), armL = { grip: to, pose: "flat", ang, elbow, bendMax: 80, bend: out >= 0 ? 1 : -1, l: [half * 1.2, half * 1.2] };
  const ge = late
    ? (t < 65.3 ? { from: "torn", to: "broken", u: ease((t - 64.9) / 0.4) } : t < 67.5 ? { from: "broken", to: { name: "broken", open: 0.56, low: 0.02 }, u: key(t, [[66.48, 0], [66.62, 1], [67.4, 1], [67.5, 0]]) } : { from: "broken", to: "torn", u: ease((t - 67.5) / 0.5) })
    : { from: "torn", to: "fear", u: ease((t - 57.6) / 0.2) };
  const gl = late ? [key(t, [[63.1, 0.7], [65.1, 0.6], [65.25, -0.5], [66.42, -0.4], [66.55, -0.5], [67.5, -0.45], [67.6, 0.9]]), key(t, [[63.1, 0.6], [65.1, 0.4], [65.25, 0.6], [66.42, 0.5], [66.55, 1], [67.5, 1], [67.6, 0.1], [l0 - 0.2, 0.15], [l0, 0.9], [l1 - 0.1, 0.8], [l1, 0.1]])] : [key(t, [[57.4, -0.5], [57.62, 0.8]]), key(t, [[57.4, 0.5], [57.62, 1]])];
  const P = gudrun("hold", (q) => ({ ...G(q), armR: { grip: bar, l: AL }, armL }), t, k, { expr: ge, look: gl, talk: late ? x.talk("L21", t) : 0, pitch: late ? key(t, [[66.5, 0], [66.85, 19], [67.42, 19], [67.7, 0], [l0, 0], [l0 + 0.15, 7], [l1 - 0.1, 5], [l1 + 0.1, 0]]) : key(t, [[57.55, 0], [57.8, 6]]), blink: late && t > 66.4 && t < 67.5 ? 0 : blinkAt(t, 3) });
  // the sister: both hands round that red arm, all her weight in it; at the lift they slide down the sleeve and off
  const a2 = P.b.at.handR, e2 = arr(a2.elbow), w2 = arr(a2.wrist), slip = late ? ease((t - l0 - 0.04) / 0.34) : 0, gone = late ? ease((t - l0 - 0.26) / 0.36) : 0, hold = mixP(e2, w2, 0.2 + 0.2 * slip), haul = late ? 0.45 + 0.5 * (pulse(t, w.sis, 0.18, 0.4) + pulse(t, w.dead, 0.16, 0.6)) + 0.35 * pulse(t, 67.7, 0.25, 0.5) + 0.5 * pulse(t, l0 - 0.15, 0.2, 0.35) : 0.3 + 0.35 * pulse(t, 57.62, 0.1, 0.8);
  const S = (q) => ({ x: SX + (late ? key(q, [[63.1, 0], [63.7, -26], [64.1, -8], [64.75, -30], [65.4, -10], [67.6, -4], [67.95, -22], [l0, -10], [l0 + 0.4, 0], [l1 + 0.1, -34]]) : key(q, [[56.8, 0], [57.6, 6], [57.76, -14]])), y: A.s.y + (late ? key(q, [[63.1, 0], [63.7, 22], [64.1, 6], [64.75, 26], [65.4, 8], [l0 + 0.4, 10], [l1, 26]]) : kick(q, 57.62, -9)), headYaw: late ? key(q, [[l0 - 0.1, 40], [l0 + 0.2, 52]]) : key(q, [[57.5, 38], [57.8, 56]]), headRoll: late ? key(q, [[63.1, -9], [65.4, -12], [l0, -10], [l0 + 0.3, 2]]) : key(q, [[57.5, -11], [57.8, 3]]), lean: late ? key(q, [[63.1, 0], [63.7, -4], [64.1, -1], [64.75, -5], [65.4, -1], [l0 + 0.4, 0], [l1, -5]]) : 0 });
  const free = [S(t).x + 0.86 * ks, S(t).y + 0.72 * ks];
  const s = sister("hangArm", (q) => ({ ...S(q), pull: clamp(haul * (1 - gone), 0.1, 1), target: mixP(add(hold, 10, -8), free, gone) }), t, ks, {
    expr: late ? (t < 65.3 ? { from: "scared", to: "shout", u: ease((t - 63.3) / 0.2) } : t < l0 ? { from: "shout", to: "sad", u: ease((t - 65.3) / 0.4) } : { from: "sad", to: "horrified", u: ease((t - l0 - 0.05) / 0.2) }) : { from: "scared", to: "horrified", u: ease((t - 57.64) / 0.2) },
    ...(!late && t > 57.4 ? { blink: 0 } : {}), talk: late ? x.talk("L20", t) : 0.6 * x.talk("L18", t), look: late ? [key(t, [[l0 - 0.1, 0.6], [l0, 1]]), key(t, [[l0 - 0.1, -0.85], [l0, 0.7]])] : [key(t, [[57.45, 0.6], [57.6, 1]]), key(t, [[57.45, -0.85], [57.6, 0.75]])] });
  // her left arm lies over everything she wears (plaits too), or the stroke is lost behind them
  const lArm = P.b.parts.handL + P.b.parts.armL, her = P.h.back + P.b.back + P.b.front.replace(lArm, "") + P.h.front + lArm + P.b.hands;
  const h = P.b.at.headAt, shade = wallShade(h, k, 74, 36, 0.24);
  const inner = r.back + shade + r.mid + gleam + her + s.svg + r.front + r.over;
  if (!late) { const jolt = 5 * Math.max(...KN.map((q) => (t < q ? 0 : Math.exp(-(t - q) * 22)))); return cam(key(t, [[56.8, 1.03], [57.45, 1.05], [57.8, 1.15], [58.6, 1.18]]), [600, 1010], [key(t, [[57.45, 556], [57.8, 516]]), key(t, [[57.45, 1010], [57.8, 980]]) + jolt], inner); }   // the camera goes to the bar when it starts to knock
  // 20a on the sister, then one move up to Gudrun, then slowly closer to her face; at the lift it gives way to hand and bolt
  const z = key(t, [[63.1, 1.13], [65.1, 1.17], [65.9, 1.14], [68.35, 1.24], [69.3, 1.1]]), wp = key(t, [[63.1, [226, 1130]], [65.12, [226, 1130]], [65.9, [570, 810]], [68.35, [590, 830]], [69.3, [640, 930]]]), sp = key(t, [[63.1, [322, 1080]], [65.12, [330, 1080]], [65.9, [520, 850]], [68.35, [500, 850]], [69.3, [500, 930]]]);
  return cam(z, wp, sp, inner);
}

// ================================================================ 19: both with an ear to the planks
// PLAN: x 640 / 420 leaves 200 px of air between the heads and the wood; "an ear to the planks" needs the temples ON the edge (x 260), so both come left, one face above the other
function ears(t, x) {
  const A = V.EARS.at, [s1, s2, s3] = x.cues.steps, kg = 372, ks = 336;
  const r = set("EARS", t, { bolt: 1, lamp: key(t, [[58.6, 1.05], [61.5, 0.72], [63.1, 0.55]]), gapLight: key(t, [[58.6, 0.85], [s1 - 0.1, 0.8], [s1 + 0.05, 0.25], [s1 + 0.4, 0.5], [s3, 0.7], [62, 0.95]]), tremble: 0.3 * pulse(t, s1, 0.04, 0.2) + 0.12 * pulse(t, s2, 0.04, 0.2) }), wall = r.at.planks.x1;
  const held = key(t, [[60.45, 1], [60.65, 0.08]]), hush = key(t, [[60.4, 0], [60.7, 1]]);
  const G = (q) => ({ x: wall + 0.43 * kg + kick(q, s1, -3), y: 838 + key(q, [[58.6, 10], [59, 0], [62.3, 0], [62.8, 14]]) + kick(q, s1, -6), lean: -9, headYaw: key(q, [[58.6, -14], [s1 + 0.12, -14], [s1 + 0.3, -20], [s3 + 0.1, -20], [s3 + 0.35, -27], [62.35, -27], [62.8, -16]]), headRoll: key(q, [[58.6, -6], [s3 + 0.1, -7], [s3 + 0.4, -10], [62.3, -10], [62.85, -5]]), sh: key(q, [[60.4, 0.15], [60.7, 0.7], [63.1, 0.55]]), sway: 0.15 });
  const S = (q) => ({ x: wall + 0.44 * ks + kick(q, s1, -3), y: 1300 + key(q, [[58.6, 8], [59, 0]]) + kick(q, s1 + 0.04, -6), lean: -3, headYaw: key(q, [[58.6, -10], [s2, -12], [s2 + 0.3, -20], [62.05, -20], [62.4, 26]]), headRoll: key(q, [[58.6, -9], [62.05, -11], [62.4, -13]]), sh: key(q, [[60.4, 0.1], [60.7, 0.6]]), flip: true });
  const jump = (q, d) => [key(q, [[s1 + d, 0.4], [s1 + d + 0.07, -0.22], [s2 + d, -0.2], [s2 + d + 0.07, -0.64], [s3 + d, -0.62], [s3 + d + 0.07, -1.05]]), key(q, [[s1 + d, 0.3], [s1 + d + 0.07, 0.12], [s2 + d, 0.12], [s2 + d + 0.07, -0.08], [s3 + d, -0.08], [s3 + d + 0.07, -0.34]])];
  const lg = t < 62.2 ? jump(t, 0.03) : [key(t, [[62.2, -1], [62.32, -0.65]]), key(t, [[62.2, -0.3], [62.32, 1]])], ls = t < 61.95 ? jump(t, 0.07) : [key(t, [[61.95, -1], [62.05, 0.55]]), key(t, [[61.95, -0.3], [62.05, -1]])];
  const wide = (a) => ({ from: "listen", to: a, u: 0.7 * ease((t - s1) / 0.1) - 0.35 * ease((t - s1 - 0.4) / 0.3) + 0.5 * hush });
  const g = gudrun("listen", (q) => ({ ...G(q), wall, breath: held, armR: { wrist: [wall - 92, 838 + 1.36 * kg], ang: -104 } }), t, kg, { expr: t < 62.2 ? wide("fear") : { from: "fear", to: "broken", u: 0.75 * ease((t - 62.25) / 0.4) }, look: lg, blink: t > 58.95 && t < 62.2 ? 0 : blinkAt(t, 3) });
  const s = sister("listenDoor", (q) => ({ ...S(q), breath: held, target: [wall - 74, 1300 + 1.0 * ks] }), t, ks, { expr: wide("scared"), look: ls, blink: t > 58.95 && t < 62 ? 0 : blinkAt(t, 5) });
  return cam(key(t, [[58.6, 1.04], [63.1, 1.125]]), [420, 1060], [key(t, [[58.6, 440], [63.1, 470]]), 1050], r.back + r.mid + g.svg + s.svg + r.front + r.over);
}

// ================================================================ 23: it won't come off / the bell
const nightDoor = { door: 1, bolt: 0, gapLight: 0.7, wind: 0.6 };
function tight(t, x) {
  const T0 = x.cues.tighten, bell = x.word("L25", 0), p1 = pulse(t, T0 - 0.05, 0.12, 0.4), p2 = pulse(t, T0 + 0.5, 0.12, 0.36), p3 = pulse(t, T0 + 0.95, 0.12, 0.34), p4 = pulse(t, 81.2, 0.2, 0.5), tug = Math.max(p1, p2, p3, 0.6 * p4), hold = 1 - ease((t - bell + 0.12) / 0.2);
  const r = set("ROOM", t, { ...nightDoor, lamp: key(t, [[78.93, 0.95], [T0, 0.9], [81.9, 0.85]]) });
  const tg = key(t, [[T0 - 0.02, 0.15], [T0 + 0.22, 0.5], [T0 + 0.6, 0.52], [T0 + 0.8, 0.74], [T0 + 1.05, 0.76], [T0 + 1.25, 0.95], [81.3, 0.95], [81.6, 1]]);
  const G = (q) => ({ x: 610 - 14 * hold * tug + kick(q, bell - 0.05, 12, 1.8), y: 745 + 6 * tug, headYaw: key(q, [[78.9, -10], [T0, -8], [80.5, -14], [80.75, -26], [81.3, -22], [81.6, -8]]), headRoll: key(q, [[78.9, 0], [T0 + 0.1, 5], [T0 + 0.6, -4], [T0 + 1, 5], [80.7, -4]]), sway: 0.6 * Math.sin(q * 5) * tug, hem: 4.7 });
  const g = gudrun("tug", (q) => ({ ...G(q), tight: tg, tug }), t, 195, { expr: t < bell + 0.1 ? { from: "fear", to: "strain", u: ease((t - T0 + 0.1) / 0.15) } : { from: "strain", to: "fear", u: ease((t - bell - 0.1) / 0.25) }, talk: x.talk("L24", t), look: [key(t, [[80.55, 0], [80.68, -0.9], [81.4, -0.8], [81.5, 0.7]]), key(t, [[T0, 0.8], [80.55, 0.7], [80.68, 0.6], [81.5, 0]])] }, false);
  // the sister hauls at the coat's side with both fists; at "The bell!" the fists open and the face lights up, one hand points out into the night
  const lit = ease((t - bell + 0.12) / 0.22), point = ease((t - x.word("L25", 2) + 0.08) / 0.16), go = 81.72, S = (q) => ({ x: 318 - 16 * tug * hold + key(q, [[bell - 0.1, 0], [bell + 0.25, -34], [81.5, -34], [go, -46], [81.96, 170]]), y: 1032 + 7 * tug * hold - 12 * ease((q - bell + 0.1) / 0.18) + kick(q, bell + 0.05, -8), lean: key(q, [[bell - 0.12, -4], [bell + 0.2, 1], [81.4, 0], [go, -5], [81.93, 7]]), headYaw: key(q, [[78.9, 40], [bell - 0.05, 40], [bell + 0.2, 34], [81.3, 34], [81.42, 62], [go, 86]]), headRoll: key(q, [[bell - 0.1, 5], [bell + 0.2, -9], [81.4, -6]]), sway: 0.3 * Math.sin(q * 4), boots: 1 });   // boots: she has just been outside (22)
  const s0 = S(t), ks = 154, grip = [G(t).x - 0.62 * 195, G(t).y + 1.95 * 195], tgt = mixP(grip, [s0.x + 0.6 * ks, s0.y + 1.15 * ks], lit), hp = mixP(tgt, [s0.x + 0.86 * ks, s0.y - 0.3 * ks], point), away = t >= go;
  // the fists open and come to her own chest; one hand points out into the night (never at the coat); then she whirls round and is off, behind Gudrun, to the door
  const s = away ? sister("runAway", (q) => ({ ...S(q), headYaw: 128, phase: 0.6 + (q - go) * 3.4 }), t, ks, {}) : sister("pullCoat", (q) => ({ ...S(q), pull: 0.15 + 0.8 * hold * Math.max(0.35, tug), target: tgt, ...(point > 0 ? { handL: hp, angL: lerp(-8, -38, point), point: point > 0.4 } : {}) }), t, ks, { expr: { from: "strain", to: "hope", u: lit }, talk: x.talk("L25", t), look: [key(t, [[bell - 0.12, 0.8], [bell, 0.5], [81.25, 0.5], [81.35, 1]]), key(t, [[bell - 0.12, 0.3], [bell, -0.9], [81.25, -0.7], [81.35, -0.2]])] });
  return cam(key(t, [[78.93, 1.05], [81.93, 1.12]]), [560, 960], [560, 975], r.back + r.mid + pool(G(t).x + 6, 1690, 440) + pool(s0.x + 4, 1722, 250) + (away ? s.svg + g.svg : g.svg + s.svg) + r.front + r.over);
}
function runOff(t, x) {
  const T0 = x.cues.runOff, r = set("ROOM", t, { ...nightDoor, lamp: 0.85 }), u = clamp((t - x.f0) / (x.f1 - x.f0)), v = 1 - (1 - u) ** 1.7;
  // she gets smaller as 1 / distance; soles on the snow, which rises to its edge at y 1452
  const dist = 1.42 + 2.2 * v, ks = 146 / dist, feet = 1452 + 196 / dist, sx = lerp(640, 742, 1 - 1 / dist) + 14 * Math.sin(u * 5), S = () => ({ x: sx, y: feet - 4.5 * ks, phase: 0.3 + (t - x.f0) * 2.7, sway: 0.2, wind: -0.3, boots: 1 });
  const id = DR.uid("dw"), s = sister("runAway", S, t, ks, { yaw: 140, past: undefined }), prints = []; for (let i = 0; i < 9; i++) { const di = 1.05 + i * 0.3; if (di > dist - 0.05) break; prints.push(`<path d="M${f(lerp(640, 742, 1 - 1 / di) + (i % 2 ? 14 : -14) / di - 9 / di)},${f(1452 + 196 / di)} q${f(9 / di)},${f(-9 / di)} ${f(20 / di)},0 q${f(-9 / di)},${f(8 / di)} ${f(-20 / di)},0Z" fill="${DR.M.snowD}" opacity="0.8"/>`); }
  const shade = `<path d="${smoothPath([[-0.7, 0], [0, -0.13], [1.3, -0.05], [1.5, 0.08], [0.2, 0.16]].map(([a, b]) => [sx + a * ks, feet + b * ks]), true, 0.5)}" fill="${DR.M.snowD}" opacity="0.7"/>`;
  // Gudrun alone, near us; the free hand goes after her and stays in the air
  const G = (q) => ({ x: 330 + key(q, [[T0, -14], [T0 + 0.5, 6], [83.6, 12]]), y: 800, lean: key(q, [[T0, 0], [T0 + 0.5, 5], [83.6, 6]]), headYaw: key(q, [[T0, 34], [T0 + 0.35, 58]]), headRoll: key(q, [[T0, 0], [T0 + 0.5, 4]]), sway: 0.3 * Math.sin(q * 2), hem: 4.8 });
  const reach = key(t, [[T0 - 0.55, 0], [T0 + 0.25, 1]]), over = kick(t, T0 + 0.6, 10, 1.6, 4), g = gudrun("front", (q) => ({ ...G(q), tight: 0.95, armL: { tip: [lerp(520, 806, reach) + over, lerp(1400, 872, reach) - 30 * Math.sin(Math.PI * reach) + 5 * Math.sin(t * 3.1)], pose: "rest", to: "reach", u: reach, l: [lerp(0.8, 0.66, reach), lerp(0.76, 0.62, reach)] } }), t, 232, { expr: { from: "strain", to: "fear", u: ease((t - T0) / 0.3) }, bodyYaw: 44, look: [0.95, 0.1], blink: t < 82.6 ? 0 : blinkAt(t, 3) }, false);
  return cam(key(t, [[x.f0, 1.06], [x.f1, 1.12]]), [600, 1050], [540, 1040], r.back + `<clipPath id="${id}"><rect x="540" y="380" width="302" height="1262"/></clipPath><g clip-path="url(#${id})">${prints.join("")}${shade}${s.svg}</g>` + r.mid + pool(G(t).x + 6, 1905, 520) + g.svg + r.front + r.over);
}

export function draw(shot, t, x) {
  if (shot === 16) return slam(t, x);
  if (shot === 17) return x.framing === "A" ? water(t, x) : split(t, x);
  if (shot === 18) return x.framing === "A" ? split(t, x) : bolt(t, x);
  if (shot === 19) return ears(t, x);
  if (shot === 20) return bolt(t, x);
  if (shot === 23) return x.framing === "A" ? tight(t, x) : runOff(t, x);
  return "";
}

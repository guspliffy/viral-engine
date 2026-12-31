// Manananggal: FEET close up. The film is told by them (D2, 22 Dec 2026). Truth: key-I1 (the foot in his hands), key-I8 (the foot on the foot), the Tala sheet (legs).
// ============================== USAGE ==============================
//   import { foot, climb, toeAct } from "./mnn-feet.mjs";       MN.resetIds() + MN.mood(..) first in every frame. Screen px.
//   foot({ who "tala" (cold grey-violet, veins, dark nails, silver anklet + moon scar on the LEFT foot) | "yellow" (34: Mateo's skin, a little too grey, yellow hem, anklet) | "mateo" | "nanay" (warm, older; the SAME foot as Tala's: broad, second toe longest),
//          view "side" (I8, on the ground) | "top34" (I1; 8, 10: we look down on the instep, all five toes) | "front" (toes at us),
//          x, y = the middle of the sole ON THE GROUND (front: under the toes), len (heel to toe tip, px), face -1 (toes to screen left, default) | 1 (toes right), foot "L" | "R" (default L),
//          heel deg (heel up, the ball and toes stay down; - = toes up, heel stays), ang deg (whole foot, clockwise, about its middle), lift px (off the ground; the contact shadow stays and shrinks), press 0..1 (weight on it),
//          shin: [x, y] where the leg goes in under its hem (default straight up 1.15 len), hem: true | false | 0..1.4 (length of cloth above the shin point, in len; default .9),
//          toes: name | { name, u, t } | [big, second, third, fourth, little] curl each: -1 up .. 0 .. 1 curled right under;  free: true (toes may go below the sole: in the air, over a finger, over another foot), spread -0.5..1,
//          wear: true | false (default: on for tala's L and yellow) , swing deg (its bells), dirt 0..1, scar: false, toeLen (default 1; the shadow uses 1.4), shadow: false, t, light -1 | 1 (side of the lamp) })
//     -> { svg (everything), shadow, back, front, at: { ankle, heel, toe (longest tip), ball, instep, sole: [x, y], grip: [x, y] (under the curled toes: the middle of his finger), gripAng (deg: the finger lies ACROSS the toes along this line, its tip out past the far toe or, turned by 180, past the near one), cuff: [x, y] middle of the hem, anklet, scar } }
//   toeAct(name, u, t) -> five curls:  rest | curl (u) | curlRound (u: they close round his finger one after the other and hold; shot 4: draw the HAND first with its finger across at.grip along at.gripAng, then the foot with free: true) |
//          flinch (u 0..1: up, clawed, slowly back) | feel (t: they grope one after the other) | wiggle (t) | spread (u)
//   climb(u, { still "mateo" | "nanay", mover "tala" | "yellow", t, light, shadow, stillShin: [x, y] + stillHem 0..1.3 (34: her shin goes up to the kneeling body, stillHem: false = no cloth of its own; moverHem 2.4 = the trousers run out of the picture) }) -> { svg, back (still foot), front (mover), at: { still, mover (at of both) }, beats: { stop .4, find .47, lift .55, lands .72, shiver .8, rub .88 } }
//          the ONE foot move of shots 13 and 34 in MP.FOOTMOVE's framing (ground 1330): u 0..1 over about 2.0-2.6 s; stays alive (breath, toes) with t after u = 1. Order: set ground, climb().svg, grass in front.
//          The still foot points RIGHT (its person is on the left, as in key-I8), the mover comes from the right with its toes to the left.
//   shinHem(kind "tala" | "yellow" | "mateo" | "nanay", { at: [x, y], ang, half px, len px, ... }) -> { back, front } the cloth end alone.   skinOf(who) -> { f, s, l }
//   Weight: a foot with shin + hem + anklet 20 KB (9 without anklet), climb 33-36 KB. Pure functions of (t, numbers).
import * as MN from "../../legend-mnn-look.mjs";
import * as MP from "../../legend-mnn-plan.mjs";
import { logLeg } from "../../limbs.mjs";
import { ink, line, shape, path, poly, f1, T2, ease, ss } from "./mnn-petals.mjs";
import { anklet } from "../../legend-mnn-props.mjs";
const { M, E, clamp, lerp, hash, mix } = MN, D = Math.PI / 180;
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

export function skinOf(who, P = M) {
  if (who === "tala") return { f: P.tskin, s: P.tskinS, l: P.tskinL, nail: mix(P.tskinS, P.vein, 0.55), toe: mix(P.tskin, P.tskinS, 0.3) };
  if (who === "yellow") return { f: mix(P.skin, P.tskin, 0.36), s: mix(P.skinS, P.tskinS, 0.4), l: mix(P.skinL, P.tskinL, 0.4), nail: mix(P.skinS, P.tskinS, 0.5), toe: mix(P.skin, P.tskinS, 0.36) };
  if (who === "nanay") return { f: mix(P.skin, P.skinS, 0.12), s: P.skinS, l: P.skinL, nail: mix(P.skinL, P.skin, 0.35), toe: mix(P.skin, P.skinS, 0.16) };
  return { f: P.skin, s: P.skinS, l: P.skinL, nail: mix(P.skinL, P.skin, 0.3), toe: P.skin };
}
// ---------- the typed foot (units = its length; toes LEFT, sole y 0). slots far -> near; edge = the body's front border under the toes
const V = {
  side: { up: [[0.17, -0.56], [0.075, -0.455], [-0.05, -0.355], [-0.19, -0.275], [-0.31, -0.225]], edge: [[-0.365, -0.175], [-0.335, -0.115], [-0.275, -0.07], [-0.2, -0.038], [-0.11, -0.012]], low: [[-0.01, -0.012], [0.1, -0.03], [0.21, -0.018], [0.33, 0.002], [0.44, -0.02], [0.495, -0.1], [0.5, -0.22], [0.47, -0.38], [0.455, -0.53]],
    root: [[-0.29, -0.165], [-0.262, -0.122], [-0.212, -0.088], [-0.145, -0.062], [-0.065, -0.047]], dir: [161, 154, 151, 151, 154], sc: 1, ball: [-0.2, -0.02], ank: [0.312, -0.56], hw: 0.148, lean: 0.03,
    shade: [[0.36, -0.7], [0.36, -0.52], [0.3, -0.36], [0.33, -0.2], [0.2, -0.085], [0.02, -0.07], [-0.14, -0.055], [-0.2, 0.06], [0.6, 0.1], [0.62, -0.7]], glow: [[0.12, -0.44], [0.0, -0.345], [-0.16, -0.255]], scar: [-0.0, -0.215], bone: [[0.325, -0.36], [0.36, -0.29], [0.33, -0.22]], vein: [[[0.13, -0.47], [0.07, -0.36], [-0.05, -0.28], [-0.14, -0.2]], [[0.05, -0.345], [0.06, -0.25], [0.01, -0.15]]] },
  top34: { up: [[0.055, -0.72], [-0.05, -0.61], [-0.19, -0.515], [-0.33, -0.44], [-0.4, -0.4]], edge: [[-0.43, -0.345], [-0.395, -0.27], [-0.32, -0.2], [-0.23, -0.15], [-0.125, -0.105]], low: [[-0.02, -0.085], [0.1, -0.13], [0.22, -0.185], [0.32, -0.225], [0.385, -0.3], [0.4, -0.42], [0.375, -0.53], [0.355, -0.65]],
    root: [[-0.355, -0.335], [-0.312, -0.275], [-0.25, -0.222], [-0.172, -0.175], [-0.085, -0.135]], dir: [156, 150, 146, 142, 138], sc: 1.12, ball: [-0.28, -0.16], ank: [0.205, -0.7], hw: 0.15, lean: 0.12,
    shade: [[0.27, -0.85], [0.27, -0.65], [0.29, -0.5], [0.22, -0.34], [0.1, -0.22], [-0.05, -0.16], [-0.16, -0.14], [-0.1, 0.0], [0.5, -0.1], [0.6, -0.85]], glow: [[0.03, -0.62], [-0.1, -0.52], [-0.26, -0.43]], scar: [-0.06, -0.36], bone: [[0.3, -0.56], [0.335, -0.49], [0.31, -0.42]], vein: [[[0.08, -0.62], [0.0, -0.5], [-0.12, -0.43], [-0.22, -0.34]], [[0.0, -0.5], [0.03, -0.38], [-0.03, -0.25]]] },
  front: { up: [[-0.13, -0.52], [-0.15, -0.4], [-0.19, -0.28], [-0.235, -0.18]], edge: [[-0.225, -0.115], [-0.12, -0.088], [0, -0.082], [0.12, -0.092], [0.215, -0.12]], low: [[0.235, -0.185], [0.2, -0.29], [0.16, -0.41], [0.135, -0.52]],
    root: [[-0.148, -0.15], [-0.045, -0.13], [0.043, -0.128], [0.122, -0.136], [0.188, -0.15]], dir: [96, 92, 89, 86, 80], sc: 0.66, ball: [0, -0.05], ank: [0, -0.52], hw: 0.134, lean: 0,
    shade: [[0.05, -0.7], [0.06, -0.5], [0.08, -0.3], [0.14, -0.18], [0.1, -0.08], [0.3, 0], [0.4, -0.7]], glow: [[-0.09, -0.46], [-0.11, -0.33], [-0.15, -0.22]], scar: [-0.05, -0.26], bone: [[-0.115, -0.47], [-0.15, -0.44], [-0.14, -0.39]], vein: [[[0.02, -0.46], [-0.02, -0.34], [0.03, -0.22]], [[-0.02, -0.34], [-0.09, -0.24]]] },
};
//            big, second, third, fourth, little: [length, radius]
const TOES = { broad: [[0.172, 0.06], [0.268, 0.05], [0.205, 0.047], [0.175, 0.044], [0.145, 0.043]], man: [[0.215, 0.066], [0.2, 0.048], [0.18, 0.046], [0.16, 0.044], [0.135, 0.043]] };
export function toeAct(name, u = 0, t = 0) {
  const A = [0, 1, 2, 3, 4], live = (i) => 0.035 * Math.sin(t * 1.3 + i * 1.9);
  if (name === "curl") return A.map((i) => 0.05 + 0.85 * ease(u * 1.25 - i * 0.05) + live(i));
  if (name === "curlRound") return A.map((i) => { const c = ss(0.08 + i * 0.09, 0.5 + i * 0.09, u); return lerp(-0.35 * ss(0, 0.12, u), 1.02 - i * 0.03, c) + 0.06 * Math.sin(u * 40) * (u > 0.9 ? 1 - u : 0) * 5 + live(i); });
  if (name === "flinch") return A.map((i) => { const a = ss(0, 0.13, u - i * 0.012), b = ss(0.4, 1, u); return (-0.75 * a + 1.25 * ss(0.16, 0.32, u)) * (1 - b) + 0.1 * Math.sin(u * 55 + i) * a * (1 - ss(0.2, 0.6, u)) + 0.08 * b; });
  if (name === "feel") return A.map((i) => { const w = Math.sin(t * 5.2 - i * 0.95); return w > 0 ? -0.55 * w : -0.62 * w; });
  if (name === "wiggle") return A.map((i) => 0.08 + 0.34 * Math.sin(t * 6.3 - i * 1.15));
  if (name === "spread") return A.map((i) => lerp(0.05, -0.28 + 0.06 * i, ease(u)));
  return A.map((i) => 0.06 + live(i));
}

// ---------- cloth ends
function wrapPattern(o, a, s) { const id = MN.uid("w"), r = (x, y, w) => `<circle cx="${x}" cy="${y}" r="${w}"/>`; return [id, `<pattern id="${id}" width="46" height="40" patternUnits="userSpaceOnUse" patternTransform="translate(${f1(o[0])} ${f1(o[1])}) rotate(${f1(a)}) scale(${Math.round(s * 1000) / 1000})"><g fill="${M.wrapB}" opacity=".34">${r(6, 8, 1.6)}${r(19, 17, 1.1)}${r(33, 6, 1.4)}${r(41, 27, 1.7)}${r(12, 31, 1.3)}${r(27, 34, 1)}</g><g stroke="${M.wrapS}" stroke-width="1.4" opacity=".55"><path d="M2 22h7M24 25h9M36 15h6M14 4h5"/></g></pattern>`]; }
export function checkPattern(o, a, s) { const id = MN.uid("k"); return [id, `<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="translate(${f1(o[0])} ${f1(o[1])}) rotate(${f1(a)}) scale(${Math.round(s * 1000) / 1000})"><rect x="0" width="22" height="60" fill="${M.skirtS}" opacity=".6"/><rect y="0" width="60" height="22" fill="${M.skirtS}" opacity=".6"/><path d="M11 0V60M0 11H60" stroke="${M.check}" stroke-width="3.4"/><path d="M41 0V60M0 41H60" stroke="${M.check}" stroke-width="1.5" opacity=".7"/><path d="M41 35l3 4 5 2-5 2-3 4-3-4-5-2 5-2z" fill="${M.check}"/></pattern>`]; }
export { wrapPattern };
// at = middle of the opening, ang = deg the leg leans (0 = straight up, + = its top to the right), half = half the leg there, len = how much cloth above
export function shinHem(kind, { at = [540, 700], ang = 0, half = 90, len = 400, sway = 0, light = -1, lw = 8 } = {}) {
  const T = T2(at[0], at[1], ang, half), L = len / half, sw = sway * 0.3, lt = light < 0 ? 1 : -1;
  if (kind === "tala" || kind === "nanay") {
    const w = 1.85, col = kind === "tala" ? [M.wrap, M.wrapS] : [M.skirt, M.skirtS];
    const back = shape(path([[-w + sw, 0.1], [-0.9, -0.34], [0.6, -0.4], [w * 1.02 + sw, -0.12], [w * 0.9 + sw, 0.34], [0, 0.42], [-w * 0.8 + sw, 0.4]].map(T)), mix(col[1], E.ink, 0.35), lw);
    const body = [[-w * 0.94, -L, 1], [w * 0.98, -L, 1], [w * 1.04, -L * 0.5], [w * 1.03 + sw, -0.14, 1], [w * 0.55 + sw, 0.12], [0.1 + sw, 0.1], [-0.9 + sw, 0.32], [-w + sw, 0.34, 1], [-w * 1.03, -L * 0.45]], d = path(body.map(T));
    let inner = "", def = "";
    if (kind === "tala") { const [id, p] = wrapPattern(at, ang, half / 100); def = p; const yb = (x, q) => q - 0.1 * (x + 0.4) ** 2 * 0.5 - x * 0.05;
      const ln = (q, wd) => `<path d="${path([[-2.2, yb(-2.2, q)], [-1, yb(-1, q)], [0, yb(0, q)], [1, yb(1, q)], [2.2, yb(2.2, q)]].map(T), false)}" fill="none" stroke="${M.wrapB}" stroke-width="${f1(wd * half)}"/>`;
      inner = `<path d="${d}" fill="url(#${id})"/>` + ln(-0.18, 0.07) + ln(-1.3, 0.07) + [-1.5, -0.75, 0, 0.75, 1.5].map((x) => { const y = yb(x, -0.74), r = 0.3; return `<path fill-rule="evenodd" d="${poly([[x - r, y], [x, y - r * 1.15], [x + r, y], [x, y + r * 1.15]].map(T))}${poly([[x - r * 0.4, y], [x, y - r * 0.45], [x + r * 0.4, y], [x, y + r * 0.45]].map(T))}" fill="${M.wrapB}"/>` + [-0.3, 0.3].map((q) => { const c = T([x + 0.375, y + q]); return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(half * 0.06)}" fill="${M.wrapB}"/>`; }).join(""); }).join("");
    } else { const [id, p] = checkPattern(at, ang + 4, half / 62); def = p; inner = `<path d="${d}" fill="url(#${id})"/>`; }
    const sh = [[lt * 0.7, -L], [lt * 0.95, -L * 0.5], [lt * 0.7 + sw, 0.5], [lt * 3, 0.5], [lt * 3, -L]];
    inner += `<path d="${path(sh.map(T))}" fill="${col[1]}" opacity=".62"/>` + line([[-0.7, -L], [-0.95, -L * 0.5], [-0.8 + sw, 0.1]].map(T), lw * 0.8) + line([[0.25, -L], [0.45, -L * 0.45], [0.25 + sw, -0.02]].map(T), lw * 0.7);
    return { back, front: def + shape(d, col[0], lw, inner) };
  }
  // the yellow trousers: a rolled cuff on a wide leg
  const w = 1.5, tr = path([[-w * 1.0, -L, 1], [w * 1.06, -L, 1], [w * 1.0, -L * 0.5], [w * 0.98, -0.5, 1], [-w * 0.98, -0.5, 1], [-w * 1.02, -L * 0.5]].map(T));
  const cf = path([[-w * 1.06, -0.9], [-w * 0.4, -0.8], [w * 0.4, -0.8], [w * 1.06, -0.92], [w * 1.13, -0.5], [w * 1.08, 0.04], [w * 0.4, 0.22], [-w * 0.4, 0.22], [-w * 1.08, 0.05], [-w * 1.14, -0.45]].map(T));
  const back = shape(path([[-w * 1.02, 0], [0, -0.3], [w * 1.02, 0], [w * 0.7, 0.2], [-w * 0.7, 0.2]].map(T)), mix(M.trouS, E.ink, 0.5), lw);
  const front = shape(tr, M.trou, lw, `<path d="${path([[lt * 0.35, -L], [lt * 0.7, -L * 0.6], [lt * 0.3, -0.4], [lt * 3, -0.4], [lt * 3, -L]].map(T))}" fill="${M.trouS}"/>` + line([[-0.6 * lt, -L], [-0.9 * lt, -L * 0.62], [-0.5 * lt, -L * 0.36]].map(T), half * 0.22, { col: M.trouS }) + line([[-1.1 * lt, -L * 0.8], [-1.2 * lt, -L * 0.55], [-1.12 * lt, -1.1]].map(T), half * 0.13, { col: M.trouL }) + line([[0.2 * lt, -1.0], [0.0, -1.5], [0.35 * lt, -2.1]].map(T), lw * 0.8))
    + shape(cf, M.trou, lw, `<path d="${path([[lt * 0.55, -1], [lt * 0.75, -0.4], [lt * 0.45, 0.4], [lt * 3, 0.4], [lt * 3, -1]].map(T))}" fill="${M.trouS}"/>` + `<path d="${path([[-2, 0.02], [0, 0.06], [2, 0.02], [2, 0.4], [-2, 0.4]].map(T))}" fill="${M.trouS}"/>` + line([[-1.35 * lt, -0.7], [-1.42 * lt, -0.4], [-1.32 * lt, -0.1]].map(T), half * 0.12, { col: M.trouL }));
  return { back, front };
}

// ---------- one foot
export function foot(o = {}) {
  const { who = "tala", view = "side", x = 540, y = 1330, len = 520, face = -1, foot: ft = "L", ang = 0, lift = 0, press = 0, t = 0, light = -1, dirt = 0, spread = 0, swing = 0, free = false, small = false } = o;
  const v = V[view], sk = o.skin ?? skinOf(who, o.pal ?? M), broad = who === "tala" || who === "nanay", INK = o.ink ?? E.ink, sil = o.sil, lw = o.lw ?? clamp(len * 0.0225, 3, 13), f = -face, hl = o.heel ?? 0;
  const G = T2(x, y - lift, ang, len, f), piv = hl >= 0 ? v.ball : [0.4, -0.01], ca = Math.cos(-hl * D), sa = Math.sin(-hl * D), pr = press * 0.045;
  const R0 = (p) => { const py = p[1] * (1 - pr), a = p[0] - piv[0], b = py - piv[1]; return [piv[0] + a * ca - b * sa, piv[1] + a * sa + b * ca]; }, B = (p) => { const q = G(R0(p)); return p[2] ? [...q.slice(0, 2), 1] : q; };
  // shin
  const A = B(v.ank), S = o.shin ?? [A[0] + f * v.lean * len, A[1] - 1.15 * len + (-v.ank[1]) * len * 0.4], dx = S[0] - A[0], dy = S[1] - A[1], sl = Math.hypot(dx, dy) || 1, ux = dx / sl, uy = dy / sl, nx = uy * f, ny = -ux * f;   // n points to the FRONT of the leg (toe side)
  const front = view === "front", W = (s) => len * (v.hw + (front ? 0.05 : 0.035) * ss(0, 0.9, s)), sp = (s, q) => [A[0] + dx * s + nx * q, A[1] + dy * s + ny * q], v0 = Math.min(0.3, 0.13 * len / sl), calf = (s) => len * (front ? 0.02 : 0.05) * Math.sin(Math.PI * clamp((s - 0.15) / 1.1));
  const fr = [1.02, 0.62, v0 * 1.6].map((s) => sp(s, W(s) - (front ? 0 : 0.006 * len))), bk = [v0 * 1.6, 0.58, 1.02].map((s) => sp(s, -W(s) - calf(s)));
  const bodyP = [...fr, ...v.up.map(B), ...v.edge.map(B), ...v.low.map(B), ...bk], d = path(bodyP.map((p, i) => i === 0 || i === bodyP.length - 1 ? [p[0], p[1], 1] : p));
  // toes
  const T0 = TOES[broad ? "broad" : "man"], bigFar = view === "front" ? true : (ft === "L") === (face < 0), sw = 0.5 + 0.5 * Math.sin(t * 1.1);
  const tn = typeof o.toes === "string" ? toeAct(o.toes, o.u ?? 1, t) : Array.isArray(o.toes) ? o.toes : o.toes ? toeAct(o.toes.name, o.toes.u ?? 1, o.toes.t ?? t) : toeAct("rest", 0, t);
  const flipFront = view === "front" && (ft === "R"), slots = [], tipAt = [];
  for (let i = 0; i < 5; i++) {
    const id = bigFar ? i : 4 - i, [L1, r0] = T0[id], L0 = L1 * (o.toeLen ?? 1), c = clamp(tn[id], -1.1, 1.15) + press * 0.03, root = v.root[i], pl = L0 * v.sc * (front ? 1 - 0.3 * Math.abs(c) : 1), fan = (spread * 9 + press * 3) * (i - 2) * -1;
    const base = v.dir[i] + fan * (view === "front" ? 1 : 0.8), a1 = (front ? base : base - (c > 0 ? c * 16 : c * 34) - Math.max(0, -hl) * 0) * D, a2 = front ? a1 : a1 - (c > 0 ? c * 92 : c * 26) * D;
    // the root moves with the foot, the toe itself stays flat on the ground when the heel is up
    const rr = R0(root), k = hl > 0 ? 1 : Math.cos(hl * D), J = [rr[0] + Math.cos(a1) * pl * 0.52 * k, rr[1] + Math.sin(a1) * pl * 0.52 + (hl < 0 ? hl * 0.0052 : 0)], Tq = [J[0] + Math.cos(a2) * pl * (c > 0 ? 0.48 - 0.06 * c : 0.48), J[1] + Math.sin(a2) * pl * 0.48];
    const floor = root[1] + Math.sin(v.dir[i] * D) * L0 * v.sc + 0.006; if (!free && Tq[1] > floor && hl >= 0) { const e = Tq[1] - floor; Tq[1] -= e; J[1] -= e * 0.85; } if (front && c < 0) { J[1] += c * 0.03; Tq[1] += c * 0.06; }
    slots.push({ i, id, c, P: [rr, J, Tq].map((p) => G(p)), r: [r0 * 0.92, r0 * 1.04, r0].map((q) => q * len * (view === "front" ? 1.06 : view === "top34" ? 1.06 : 1)) });
  }
  const toe = (q) => {
    const [a, b, c] = q.P, [ra, rb, rc] = q.r, dir = (p, s) => { const l = Math.hypot(s[0] - p[0], s[1] - p[1]) || 1; return [(s[0] - p[0]) / l, (s[1] - p[1]) / l]; }, d1 = dir(a, b), d2 = dir(b, c), dm = dir([0, 0], [d1[0] + d2[0], d1[1] + d2[1]]), off = (p, e, r, s) => [p[0] - e[1] * r * s, p[1] + e[0] * r * s], tip = (th, r = rc * 0.92) => [c[0] + (d2[0] * Math.cos(th) - d2[1] * Math.sin(th)) * r, c[1] + (d2[1] * Math.cos(th) + d2[0] * Math.sin(th)) * r];
    tipAt[q.id] = tip(0); const pts = [off(a, d1, ra, 1), off(b, dm, rb, 1), tip(1.25), tip(0.45), tip(-0.45), tip(-1.25), off(b, dm, rb, -1), off(a, d1, ra, -1)], dt = path(pts);
    if (sil) return `<path d="${dt}" fill="${sil}"/>`;
    const upS = (d2[0] < 0 ? 1 : -1), top = (s, h) => off(l2(b, c, s), d2, rc * h * upS, 1);   // top edge of the toe
    let inn = `<path d="${path([top(-1, -0.25), top(0, -0.35), top(0.8, -0.3), top(1.9, -0.2), top(1.9, -1.8), top(-1, -1.8)])}" fill="${sk.s}"/>`;
    if (!small) inn += q.c < 0.75 ? `<path d="${path([top(0.62, 0.42), top(1.0, 0.68), top(1.45, 0.34), top(1.25, 0.05), top(0.85, 0.08)])}" fill="${sk.nail}"/>` : "";
    return shape(dt, sk.toe, lw * 0.86, inn, { col: INK });
  };
  // order: the far toes first; in the front view from the little toe to the big one
  const order = front ? slots.slice().reverse() : slots, cid = MN.uid("f"), use = (x2) => `<use href="#${cid}a" ${x2}/>`;
  const ax = sp(v0 * 1.25, 0), aw = 2 * W(v0) * 1.16, tiltA = Math.atan2(ux, -uy) / D, wear = o.wear ?? ((who === "tala" && ft === "L") || who === "yellow"), an = wear && !sil ? anklet({ x: ax[0], y: ax[1], w: aw, flat: view === "top34" ? 0.34 : 0.24, ang: tiltA, t, swing: swing - tiltA, bells: small ? 5 : 7 }) : null;
  let s = "";
  if (sil) { s = `<path d="${d}" fill="${sil}"/>` + order.map(toe).join(""); }
  else {
    s = (an ? an.back : "") + `<clipPath id="${cid}"><path id="${cid}a" d="${d}"/></clipPath>` + use(`fill="${sk.f}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"`) + (lw > 5 ? use(`x="${f1(lw * 0.2)}" y="${f1(lw * 0.24)}" fill="none" stroke="${INK}" stroke-width="${f1(lw * 1.7)}"`) : "") + order.map(toe).join("") + use(`fill="${sk.f}"`);
    // cel shadow: heel, sole, the back of the shin (a mirrored lamp: the front stays the lit side)
    const back = [sp(1.1, -W(1) * 0.12), sp(0.6, -W(0.6) * 0.3), sp(v0 * 1.8, -W(0) * 0.3)], far = [sp(0.1, -len), sp(1.1, -len)];
    let inn = `<path d="${path([...back, ...v.shade.slice(1, -1).map(B), ...far])}" fill="${sk.s}"/>`;
    inn += line(v.glow.map(B), len * 0.045, { col: sk.l }) + line([sp(0.88, W(0.9) * 0.68), sp(0.6, W(0.6) * 0.72), sp(v0 * 2, W(0.2) * 0.62)], len * 0.045, { col: sk.l });
    inn += line(v.bone.map(B), lw * 0.55, { col: INK });
    // the shadow the toes' knuckles throw: short cuts between the toes, running up into the foot (key-I8)
    for (let i = 0; i < 4; i++) { const a = l2(v.edge[i], v.edge[i + 1], 0.55), r = l2(v.root[i], v.root[i + 1], 0.5), q = [a[0] + (r[0] - a[0]) * 1.1, a[1] + (r[1] - a[1]) * 1.1]; const p0 = l2(a, [a[0] + Math.cos((v.dir[i] + 180) * D) * 0.055, a[1] + Math.sin((v.dir[i] + 180) * D) * 0.055], 1); inn += line([B([a[0] + Math.cos(v.dir[i] * D) * 0.03, a[1] + Math.sin(v.dir[i] * D) * 0.03]), B(l2(a, p0, 0.45)), B(p0)], lw * 0.62, { col: INK, a: 0 }); }
    if (who === "tala") inn += v.vein.map((P) => line(P.map(B), lw * 0.8, { col: M.vein, op: 0.62 })).join("") + line([sp(0.25, W(0.2) * 0.1), sp(0.5, W(0.5) * 0.25), sp(0.72, 0), sp(0.95, W(1) * 0.2)], lw * 0.75, { col: M.vein, op: 0.55 }) + line([sp(0.5, W(0.5) * 0.25), sp(0.62, W(0.6) * 0.6), sp(0.8, W(0.8) * 0.75)], lw * 0.55, { col: M.vein, op: 0.55 });
    if (who === "nanay" && !small) inn += line([v.up[0], [v.up[0][0] + 0.07, v.up[0][1] + 0.05], [v.up[0][0] + 0.14, v.up[0][1] + 0.045]].map(B), lw * 0.6, { col: M.line }) + line([v.up[1], [v.up[1][0] + 0.06, v.up[1][1] + 0.05], [v.up[1][0] + 0.12, v.up[1][1] + 0.05]].map(B), lw * 0.5, { col: M.line });
    if (dirt > 0) for (let i = 0; i < 7; i++) { const p = l2(v.low[0], v.low[Math.min(5, v.low.length - 1)], hash(i * 3.7)), c = B([p[0] - 0.02, p[1] - 0.012 - 0.03 * hash(i * 2.2)]), r = len * (0.008 + 0.012 * hash(i * 5)); inn += `<path d="${path([[c[0] - r * 1.8, c[1]], [c[0], c[1] - r * 0.7], [c[0] + r * 1.6, c[1] - r * 0.1], [c[0], c[1] + r * 0.8]])}" fill="${M.groundD}" opacity="${f1(6 * dirt) / 10}"/>`; }
    if (who === "tala" && ft === "L" && o.scar !== false) { const [mx, my] = v.scar, r = 0.074, cr = []; for (let i = 0; i <= 5; i++) { const a = (62 + i * 47) * D; cr.push([mx + Math.cos(a) * r, my + Math.sin(a) * r, i === 0 || i === 5 ? 1 : 0]); } for (let i = 4; i >= 1; i--) { const a = (62 + i * 47) * D; cr.push([mx + 0.03 + Math.cos(a) * r * 0.74, my - 0.014 + Math.sin(a) * r * 0.74, 0]); } inn += shape(path(cr.map((p) => p[2] ? B(p) : B(p.slice(0, 2)))), E.scar, lw * 0.5, "", { col: mix(INK, sk.s, 0.3) }); }
    s += `<g clip-path="url(#${cid})">${inn}</g>` + (an ? an.front : "");
  }
  // contact shadow
  const near = clamp(1 - lift / (len * 0.35)), c0 = T2(x, y, 0, len, f), sh = o.shadow === false || sil ? "" : `<path d="${path((front ? [[-0.3, 0.02], [0, 0.05], [0.32, 0.02], [0.24, -0.09], [-0.24, -0.09]] : view === "top34" ? [[-0.56, -0.1], [-0.42, 0.02], [-0.14, 0.07], [0.2, -0.02], [0.6, -0.16], [0.5, -0.3], [-0.3, -0.26]] : [[-0.54, 0], [-0.3, 0.06], [0.1, 0.05], [0.5, 0.045], [0.72, 0], [0.5, -0.06], [-0.4, -0.09]]).map((p) => c0([p[0] * lerp(0.7, 1, near), p[1] * lerp(0.7, 1, near)])))}" fill="${M.groundDD}" opacity="${f1(100 * lerp(0.35, 0.85, near)) / 100}"/>`;
  const hem = o.hem === false || sil ? null : shinHem(who, { at: S, ang: tiltA, half: W(1) + calf(1) * 0.5, len: len * (typeof o.hem === "number" ? o.hem : 0.9), sway: o.sway ?? 0, light, lw });
  const heelP = B(v.low[v.low.length - 4] ?? v.low[1]), tl = tipAt[broad ? 1 : 0], mid = slots[2].P;
  if (!o.nolog) logLeg({ owner: `${who === "yellow" ? "mateo" : who}.${ft}`, hip: null, knee: null, ankle: A, heel: heelP, toe: tl, k: 1, headH: len / 1.04, fwd: front ? [0, 0] : [face, 0], planted: lift < 4, edge: true });
  return { shadow: sh, back: hem ? hem.back : "", front: s + (hem ? hem.front : ""), svg: sh + (hem ? hem.back : "") + s + (hem ? hem.front : ""), at: { ankle: A, heel: heelP, toe: tl, ball: B(v.ball), instep: B(v.up[2]), sole: [x, y - lift], grip: [lerp(mid[1][0], mid[2][0], 0.75), lerp(mid[1][1], mid[2][1], 0.75)], gripAng: Math.atan2(slots[0].P[2][1] - slots[4].P[2][1], slots[0].P[2][0] - slots[4].P[2][0]) / D, cuff: S, anklet: ax, scar: B(v.scar) } };
}

// ---------- THE foot move of 13 and 34
export function climb(u, st = {}) {
  const { still = "mateo", mover = "tala", t = u * 2.3, light = -1 } = st, Q = MP.FOOTMOVE, g = Q.ground; u = clamp(u);
  const bt = { stop: 0.4, find: 0.47, lift: 0.55, lands: 0.72, shiver: 0.8, rub: 0.88 }, L = Q.mover.len, ls = Q.still.len;
  // slide: two soft pushes, stops short of him, then the last bit to touch
  const p1 = ss(0, 0.2, u), p2 = ss(0.17, 0.4, u), touch = ss(0.4, 0.48, u), x0 = 1300, xs = 1010, xt = 962, gy = g + 34;
  const gx = lerp(lerp(x0, lerp(x0, xs, 0.56), p1), xs, p2) + (xt - xs) * touch;
  const up = ss(0.55, 0.725, u), arc = Math.sin(Math.PI * clamp((u - 0.55) / 0.175)) , settle = ss(0.71, 0.79, u), sit = settle * (1 - 0.35 * ss(0.79, 0.86, u));
  const shiv = Math.sin(u * 420) * ss(0.8, 0.82, u) * (1 - ss(0.84, 0.88, u)) * 3.2, rub = Math.sin(Math.PI * 2 * clamp((u - 0.88) / 0.12)) * 20 * (u > 0.88 ? 1 : 0), br = Math.sin(t * 1.7) * 1.4 * settle;
  const x = lerp(gx, Q.landed.x, up) + shiv + rub, y = lerp(gy, Q.landed.y - 6, up) - arc * 74 + sit * 14 + br, heel = lerp(lerp(26 - 5 * Math.sin(p1 * Math.PI) , 20, touch), 0, ss(0.6, 0.76, u)), ang = lerp(0, 9, up) - arc * 9 + rub * 0.08;
  // toes: trailing while it slides, feeling, stretching over him, then they close
  const rest = toeAct("rest", 0, t), feel = toeAct("feel", 0, u * 14), fe = ss(0.36, 0.42, u) * (1 - ss(0.55, 0.6, u)), reach = ss(0.55, 0.62, u) * (1 - ss(0.68, 0.76, u)), hold = ss(0.7, 0.8, u);
  const toes = rest.map((c, i) => lerp(c - 0.12 * p1 * (1 - fe), feel[i], fe) * (1 - hold) - 0.5 * reach + (0.52 + 0.07 * i + 0.1 * Math.sin(Math.PI * clamp((u - 0.88) / 0.12)) + 0.03 * Math.sin(t * 1.1 + i)) * hold);
  // the warm foot: a start when it is touched, toes spread, then it holds still and carries
  const tw = ss(0.46, 0.5, u) * (1 - ss(0.56, 0.66, u)), wt = ss(0.72, 0.8, u), sT = toeAct("rest", 0, t + 3).map((c, i) => c - (0.5 - 0.05 * i) * tw + (0.2 * Math.sin(Math.PI * clamp((u - 0.7) / 0.12)) + 0.06) * wt - 0.12 * ss(0.88, 0.95, u) * (1 - ss(0.96, 1, u)));
  const S0 = still === "nanay" ? [Q.still.x - 300, g - 560] : [Q.still.x - 205, g - 640], lean = tw * -5; if (st.stillShin) { S0[0] = st.stillShin[0]; S0[1] = st.stillShin[1]; }
  const a = foot({ who: still, view: "side", x: Q.still.x + lean * 0.4, y: g, len: ls, face: 1, foot: "R", toes: sT, spread: 0.7 * tw + 0.25 * wt, press: 0.2 + 0.8 * wt, shin: [S0[0] + lean, S0[1] + wt * 5], hem: st.stillHem ?? 1.3, t, light, dirt: 0.5 });
  const lx0 = x * 0.55 + Q.landed.x * 0.45 + 215, legX = lerp(Math.max(lx0, x + 170), lx0, ss(0.2, 0.36, u)), b = foot({ who: mover, view: "side", x, y, len: L, face: -1, foot: "L", heel, ang, toes, free: up > 0.02, spread: 0.35 * reach + 0.2 * hold, press: hold * 0.6, shin: [legX + shiv * 0.3, y - 640 + 0.35 * (g - y) + heel * 2.2], hem: st.moverHem ?? 1.3, sway: (1 - p2) * 0.4 * Math.sin(p1 * 3) + arc * 0.3, swing: Math.sin(u * 60) * (12 * (1 - p2) * (p1 > 0 ? 1 : 0) + 14 * arc) + shiv * 3 + rub * 0.5, t, light, dirt: 0.35, shadow: up < 0.5 });
  // the shadow the cold foot throws on the warm one
  const press = up > 0.5 ? `<path d="${path([[x - L * 0.46, y + 8], [x - L * 0.2, y + 34], [x + L * 0.12, y + 44], [x + L * 0.36, y + 62], [x + L * 0.42, y + 20], [x, y - 30], [x - L * 0.4, y - 40]])}" fill="${M.groundDD}" opacity="${f1(100 * 0.55 * ss(0.5, 1, up)) / 100}"/>` : "";
  const air = up >= 0.5 ? `<path d="${path([[x + L * 0.1, g + 6], [x + L * 0.35, g + 30], [x + L * 0.75, g + 14], [x + L * 0.6, g - 16], [x + L * 0.2, g - 14]])}" fill="${M.groundDD}" opacity=".5"/>` : "";
  return { svg: air + a.svg + press + b.svg, back: air + a.svg + press, front: b.svg, at: { still: a.at, mover: b.at }, beats: bt };
}

// Don't take the cross (Santa Compana): ALL HANDS AND CUFFS of brother and sister, four ages, grey <-> pink (A5, 23 Dec 2026). Truth: DESIGN.md; key-I1 (fist round the wood), I5 (old hands: only the spots and the calm). SIMPLE: one shape, a clear thumb, three short lobes.
// ============================== USAGE ==============================
//   import { boyHand, girlHand, handAt, cuff, WRIST, SIZE, crossK } from "./sc-hands.mjs";      SC.resetIds() and SC.mood() first
//   boyHand | girlHand (pose, { x, y (WRIST, screen px), k (px per hh of that person), ang (deg clockwise: 0 = the hand works toward screen RIGHT, -90 up, 90 down, 180 left),
//        side 1 | -1 (thumb side: ang 0, side 1 = thumb UP, -1 = DOWN; ang 180, side -1 = thumb UP),
//        to + u (on the way to another pose; ut: { T, A, B, C, palm } = an own u for single parts: fingers close one after the other),
//        grey 0..1 (0 pink, 1 ash; SC.skinOf), greyU 0..1 + greyTo (default 1 - round(grey)): THE FRONT of the other colour runs from the fingertips to the wrist (0 = not begun, 1 = the whole hand has it),
//        age 0 child | 1 grown | 2 broad, spotted | 3 thin, three wrinkles;   light 1 | -1 (from the right | left), rim (colour of a light edge; rimDir [x, y] where it comes from, default [-.5, -1]),
//        fdir (deg: where the FOREARM runs at the wrist, default = ang), stub: { len } | false (the bit of bare forearm under the cuff), step 0..1 (walkFingers only: a whole double step),
//        owner (gate log, default the person; null = no log), arm, holds, touch, reach, cover, big (see logHand) })
//      -> { under, over, svg, shadow, at: { wrist, palm, tip, thumb, grip, lobes: [A, B, C] } }
//      ORDER: under (what lies BEHIND the held thing) -> the thing -> over (in front of it). svg = both. grip = where the held thing crosses.
//   POSES  hold (THE fist round the wood, the wood crosses it at 90 deg: lobes in front, thumb out on the far side) · holdUs (the same, straight at us: the wrist lies behind the fist) · reach (open, toward a thing) · close (half shut)
//          open (palm up, waiting) · fist (chalk stands in it: draw the chalk FIRST, whole hand over it) · draw (chalk like a crayon between thumb and lobe) · scratch (the thumb works, lobes folded) · spoon · walkFingers (two lobes = legs) · flat · lift (round a wrist) · clasp (OVER another hand; to: "clasp2" strokes with the thumb) · rest (hangs, asleep)
//          reach -> close -> hold is one movement: { pose: "reach", to: "hold", u }.
//   handAt(who "boy" | "girl", pose, { grip: [x, y], by: "grip" | "tip" | "thumb" | "palm", ...the same })     the same hand, that point lands exactly there; at.wrist = where the arm has to go
//   cuff({ who, from, via, to (WRIST), k, age, wax 0..1 (size of the drop 1 = .13 k across), waxAt: [along 0..1 of the cuff, across -1..1 (-1 upper edge, 0 faces us)], land, scratched (see waxDrop), wet 0..1, grey: -, lower 1 | -1, owner, log })
//      a whole sleeve with its cuff; draw it AFTER the hand's stub.  -> { svg, at: { wax: [x, y], cuff: [x, y] (middle), end, dir, half (px) } }
//      cap true: a round shoulder, when the sleeve begins inside the picture
//      boy: linen, one button | brown wool | dark blue Sunday cloth | linen, patched.   girl: white blouse with a red cross-stitch border | the same stitches on brown wool | dark blue | patched linen
//   crossK(h) = the k of a hand that fits a cross h px high (fist = a quarter of the wood).   pen for the other files: path rel poly sample tube lineW f1 stroke form weave wavy
// Pure functions: no state, no random.
import * as SC from "../../legend-sc-look.mjs";
import { path, rel, poly, sample, tube, lineW, f1, stroke as stroke0 } from "./ug-hands.mjs";
import { logArm, logHand } from "../../limbs.mjs";
import { waxDrop } from "../../legend-sc-props.mjs";
export { path, rel, poly, sample, tube, lineW, f1 };
const { M, E, clamp, lerp, mix, hash } = SC, D = Math.PI / 180;
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const SIZE = { boy: 0.56, girl: 0.51 }, WRIST = { boy: 0.092, girl: 0.078 };       // hh: wrist to the longest tip; half width of the wrist
const AGE = { boy: [[1, 1], [1.04, 1.07], [1.06, 1.15], [1, 0.95]], girl: [[1, 1], [1.05, 1.02], [1.08, 1.1], [1.03, 0.94]] };      // [length, breadth]
export const crossK = (h) => 0.78 * h;

// ---------- the pen
export const stroke = (P, w, o = {}) => stroke0(P, w, { col: E.ink, ...o });      // a hand-made line that swells and thins; { col, a, b, op }
// a painted form: swelling ink round it, base tone f over the shadow tone s (the same shape moved = a hard cel shadow), marks inside its outline
export function form(d, f, s, w, { mv = [-6, -6], inside = "", open = null } = {}) {
  const id = SC.uid("f"); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + (open !== null ? `<path d="${open}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" stroke-linecap="round"/><use href="#${id}" fill="${s}"/>` : `<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 1.8)}" stroke-linejoin="round"><use href="#${id}"/><use href="#${id}" x="${f1(w * -0.14)}" y="${f1(w * 0.32)}"/></g><use href="#${id}" fill="${s}"/>`) + `<g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(mv[0])}" y="${f1(mv[1])}" fill="${f}"/>${inside}</g>`;
}
// woven cloth: one small pattern per cloth; -> { defs, fill }
export function weave(col, px, op = 0.35, ang = 0) {
  const id = SC.uid("w"), p = f1(px), h = f1(px / 2), q = f1(px * 0.16), l = f1(px * 0.62);
  return { defs: `<pattern id="${id}" width="${p}" height="${p}" patternUnits="userSpaceOnUse" patternTransform="rotate(${f1(ang)})"><path d="M${q} ${q}h${l}M${h} ${h}v${f1(px * 0.4)}M${f1(px * 0.66)} ${f1(px * 0.7)}h${f1(px * 0.26)}" stroke="${col}" stroke-width="${f1(Math.max(1, px * 0.09))}" stroke-linecap="round" opacity="${op}"/></pattern>`, fill: `url(#${id})` };
}
export const wavy = (a, b, N, amp, seed) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v = (hash(seed + i * 5.3) - 0.5) * 2 * amp * (i && i < N ? 1 : 0.3); return [lerp(a[0], b[0], u) - (b[1] - a[1]) / d * v, lerp(a[1], b[1], u) + (b[0] - a[0]) / d * v]; });

// ---------- the poses. Hand units: 1 = wrist to the longest tip, wrist at 0,0, working toward the right, thumb up. T thumb, A B C the lobes: [root, joint, tip]; w = half widths [root, tip].
// under = parts behind the held thing, top = parts drawn over the rest with their own ink, nick = how deep the cuts A|B, B|C run in
const PP = [[-0.08, -0.13], [0.14, -0.2], [0.34, -0.225], [0.5, -0.2], [0.57, 0], [0.52, 0.19], [0.34, 0.225], [0.14, 0.19], [-0.08, 0.13]];
const FP = [[-0.08, -0.13], [0.12, -0.23], [0.3, -0.27], [0.45, -0.22], [0.5, 0], [0.46, 0.2], [0.32, 0.255], [0.14, 0.215], [-0.08, 0.13]];
const HP = [[-0.08, -0.13], [0.1, -0.215], [0.27, -0.275], [0.45, -0.265], [0.55, 0], [0.47, 0.25], [0.3, 0.285], [0.13, 0.22], [-0.08, 0.13]];
const UP = [[-0.1, -0.12], [0.06, -0.27], [0.27, -0.315], [0.47, -0.26], [0.56, 0], [0.48, 0.27], [0.28, 0.33], [0.05, 0.27], [-0.09, 0.1]];
const PW = { T: [0.118, 0.088], A: [0.112, 0.092], B: [0.116, 0.096], C: [0.108, 0.086] }, P = {};
const add = (n, o) => { P[n] = { palm: PP, under: [], top: [], nick: [0.15, 0.15], grip: [0.45, 0], ...o, w: { ...PW, ...(o.w ?? {}) } }; };
add("hold", { palm: HP, T: [[0.12, -0.13], [0.42, -0.35], [0.76, -0.42]], A: [[0.28, -0.165], [0.52, -0.175], [0.68, -0.155]], B: [[0.28, 0.0], [0.53, 0.005], [0.71, 0.012]], C: [[0.26, 0.16], [0.48, 0.175], [0.64, 0.172]], grip: [0.47, 0], under: ["T"], nick: [0.3, 0.28], w: { T: [0.12, 0.1], A: [0.104, 0.094], B: [0.1, 0.094], C: [0.098, 0.088] } });
add("holdUs", { palm: UP, T: [[0.14, -0.13], [0.46, -0.37], [0.78, -0.47]], A: [[0.24, -0.2], [0.52, -0.205], [0.69, -0.18]], B: [[0.24, 0.0], [0.54, 0.0], [0.73, 0.012]], C: [[0.22, 0.2], [0.49, 0.215], [0.66, 0.205]], grip: [0.46, 0], under: ["T"], nick: [0.36, 0.34], w: { T: [0.13, 0.11], A: [0.118, 0.106], B: [0.122, 0.11], C: [0.116, 0.102] } });
add("reach", { T: [[0.14, -0.1], [0.37, -0.31], [0.62, -0.41]], A: [[0.31, -0.108], [0.66, -0.165], [0.89, -0.13]], B: [[0.4, 0.01], [0.7, 0], [0.92, 0.04]], C: [[0.31, 0.112], [0.62, 0.155], [0.8, 0.19]], grip: [0.62, -0.02], under: ["T"], nick: [0.1, 0.1] });
add("close", { palm: HP, T: [[0.13, -0.12], [0.41, -0.36], [0.76, -0.4]], A: [[0.3, -0.14], [0.6, -0.2], [0.82, -0.135]], B: [[0.34, 0.005], [0.62, 0], [0.84, 0.05]], C: [[0.29, 0.14], [0.56, 0.18], [0.74, 0.2]], grip: [0.54, 0], under: ["T"], nick: [0.18, 0.18] });
add("open", { palm: [[-0.08, -0.13], [0.12, -0.22], [0.32, -0.25], [0.5, -0.21], [0.57, 0], [0.52, 0.2], [0.34, 0.235], [0.14, 0.2], [-0.08, 0.13]], T: [[0.15, -0.09], [0.33, -0.3], [0.46, -0.47]], A: [[0.31, -0.108], [0.67, -0.2], [0.87, -0.27]], B: [[0.4, 0.01], [0.71, -0.02], [0.94, -0.045]], C: [[0.31, 0.112], [0.64, 0.155], [0.83, 0.16]], grip: [0.42, -0.02], nick: [0.06, 0.06], inner: true });
add("fist", { palm: FP, T: [[0.12, -0.14], [0.3, -0.2], [0.48, -0.13]], A: [[0.26, -0.135], [0.46, -0.145], [0.58, -0.125]], B: [[0.26, 0.01], [0.48, 0.01], [0.61, 0.015]], C: [[0.24, 0.135], [0.43, 0.15], [0.55, 0.155]], grip: [0.4, -0.02], top: ["T"], nick: [0.26, 0.24], w: { T: [0.115, 0.092], A: [0.1, 0.092], B: [0.1, 0.094], C: [0.096, 0.086] } });
add("draw", { palm: FP, T: [[0.13, -0.1], [0.38, -0.12], [0.67, -0.075]], A: [[0.26, -0.13], [0.55, -0.235], [0.77, -0.135]], B: [[0.27, 0.02], [0.52, 0.03], [0.66, 0.045]], C: [[0.24, 0.14], [0.45, 0.165], [0.56, 0.18]], grip: [0.76, -0.065], top: ["T"], nick: [0.1, 0.22], w: { T: [0.112, 0.082], A: [0.1, 0.084] } });
add("scratch", { palm: FP, T: [[0.12, -0.14], [0.42, -0.27], [0.82, -0.27]], A: [[0.26, -0.13], [0.48, -0.13], [0.6, -0.09]], B: [[0.26, 0.02], [0.47, 0.03], [0.59, 0.05]], C: [[0.24, 0.14], [0.41, 0.155], [0.51, 0.17]], grip: [0.9, -0.265], nick: [0.24, 0.24], w: { T: [0.116, 0.084] } });
add("spoon", { palm: FP, T: [[0.14, -0.1], [0.38, -0.17], [0.62, -0.14]], A: [[0.26, -0.13], [0.5, -0.17], [0.64, -0.06]], B: [[0.26, 0.02], [0.47, 0.03], [0.57, 0.07]], C: [[0.24, 0.14], [0.41, 0.155], [0.49, 0.18]], grip: [0.6, -0.12], top: ["T"], nick: [0.12, 0.2], w: { T: [0.112, 0.082], A: [0.1, 0.088] } });
add("walkFingers", { palm: [[-0.08, -0.13], [0.12, -0.23], [0.3, -0.255], [0.45, -0.21], [0.5, 0], [0.45, 0.2], [0.3, 0.25], [0.13, 0.21], [-0.08, 0.13]], T: [[0.13, -0.12], [0.34, -0.29], [0.5, -0.27]], A: [[0.36, -0.1], [0.69, -0.13], [1, -0.13]], B: [[0.36, 0.07], [0.69, 0.08], [1, 0.08]], C: [[0.28, 0.15], [0.47, 0.24], [0.54, 0.2]], grip: [1, 0], nick: [0.03, 0.12], w: { A: [0.108, 0.086], B: [0.108, 0.086], C: [0.1, 0.086] } });
add("flat", { T: [[0.15, -0.09], [0.35, -0.26], [0.53, -0.33]], A: [[0.31, -0.108], [0.67, -0.135], [0.87, -0.13]], B: [[0.4, 0.01], [0.7, 0], [0.91, 0]], C: [[0.31, 0.112], [0.62, 0.14], [0.79, 0.145]], grip: [0.5, 0] });
add("lift", { palm: HP, T: [[0.12, -0.12], [0.42, -0.33], [0.77, -0.35]], A: [[0.28, -0.165], [0.6, -0.175], [0.83, -0.14]], B: [[0.3, 0.0], [0.63, 0.005], [0.87, 0.03]], C: [[0.27, 0.16], [0.56, 0.175], [0.77, 0.185]], grip: [0.55, 0], under: ["T"], nick: [0.26, 0.24], w: { A: [0.104, 0.092], B: [0.106, 0.096] } });
add("rest", { T: [[0.14, -0.08], [0.34, -0.21], [0.55, -0.2]], A: [[0.31, -0.108], [0.66, -0.085], [0.86, 0.02]], B: [[0.4, 0.02], [0.66, 0.05], [0.83, 0.15]], C: [[0.31, 0.112], [0.58, 0.165], [0.7, 0.25]], grip: [0.6, 0.1] });
// clasp: a hand closes OVER another hand round the wood: the lobes go over her fingers, the thumb lies on top and can stroke (to: "clasp2")
const CL = { palm: HP, A: [[0.28, -0.165], [0.58, -0.185], [0.8, -0.14]], B: [[0.3, 0.0], [0.61, 0.0], [0.84, 0.03]], C: [[0.27, 0.16], [0.55, 0.175], [0.75, 0.19]], grip: [0.52, 0], top: ["T"], both: true, nick: [0.3, 0.28], w: { T: [0.12, 0.096], A: [0.106, 0.096], B: [0.108, 0.098], C: [0.104, 0.092] } };
add("clasp", { ...CL, T: [[0.13, -0.15], [0.35, -0.31], [0.62, -0.31]] });
add("clasp2", { ...CL, T: [[0.13, -0.15], [0.36, -0.25], [0.66, -0.17]] });
P.holdFront = P.holdUs; P.holdSide = P.hold;
export const POSES = P;
const FN = ["T", "A", "B", "C"], lp = (a, b, u) => a.map((p, i) => l2(p, b[i], u));
function poseOf(n, o) {
  const a = P[n]; if (!a) throw new Error(`sc-hands: no pose "${n}" (have ${Object.keys(P).join(", ")})`); let r = a;
  if (o.to) { const b = P[o.to]; if (!b) throw new Error(`sc-hands: no pose "${o.to}"`); const u = clamp(o.u ?? 0), q = (f) => clamp(o.ut?.[f] ?? u);
    if (u > 0 || o.ut) { r = { ...(u < 0.5 ? a : b), nick: l2(a.nick, b.nick, u), palm: lp(a.palm, b.palm, q("palm")), grip: l2(a.grip, b.grip, u), inner: ss(0.35, 0.9, (a.inner ? 1 - u : 0) + (b.inner ? u : 0)), w: {} }; for (const f of FN) { r[f] = lp(a[f], b[f], q(f)); r.w[f] = l2(a.w[f], b.w[f], q(f)); } } }
  if (n === "walkFingers") { const s = (o.step ?? 0) * 2 * Math.PI, leg = (f, ph) => { const q = [r[f][0][0], r[f][0][1] * 0.3], sw = Math.sin(s + ph), up = Math.max(0, Math.cos(s + ph)) * 0.16, an = -sw * 0.36; return [q, [q[0] + Math.cos(an * 0.55) * (0.34 - up * 0.3), q[1] + Math.sin(an * 0.55) * 0.34 - up * 0.45], [q[0] + Math.cos(an) * 0.64 - up, q[1] + Math.sin(an) * 0.64]]; }; r = { ...r, A: leg("A", 0), B: leg("B", Math.PI) }; }
  return r;
}
const place = (who, o) => { const g = AGE[who][o.age ?? 0], S = SIZE[who] * (o.k ?? 200) * g[0], side = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a), X = o.x ?? 0, Y = o.y ?? 0; return { S, side, br: g[1], T: (p) => { const x = p[0] * S, y = p[1] * S * side * g[1]; return [X + x * c - y * s, Y + x * s + y * c]; } }; };

function hand(who, name, o = {}) {
  const Q = poseOf(name, o), { S, side, br, T } = place(who, o), k = o.k ?? 200, w = o.w ?? lineW(k), slim = w * 0.45, lt = o.light ?? 1, X = o.x ?? 0, Y = o.y ?? 0, age = o.age ?? 0;
  const g0 = clamp(o.grey ?? 0), gT = o.greyTo ?? 1 - Math.round(g0), gu = clamp(o.greyU ?? 0), tone = (g) => { const s = SC.skinOf(g), a = [0, 0.03, 0.08, 0.05][age]; return { f: mix(s.f, s.s, a), s: mix(s.s, s.f, 0.12), l: s.l, d: mix(s.s, E.ink, 0.35), b: mix(s.f, s.blush, 0.5 * (1 - g)) }; };
  const fdir = (o.fdir ?? o.ang ?? 0) * D, fa = Math.cos(fdir), fb = Math.sin(fdir), wr0 = WRIST[who] * k * br, sl = o.stub === false ? 0 : (o.stub?.len ?? 0.16 * k), C = {}, HW = {}, d0 = {};
  for (const f of FN) { C[f] = sample(Q[f].map(T), 3); const [a, b] = Q.w[f].map((v) => v * S * (0.5 + br / 2)); HW[f] = (s) => Math.max(1, lerp(a, b, Math.pow(s, 1.25)) - slim); d0[f] = rel(tube(C[f], HW[f])); }
  { const z = Q.palm.map(T); d0.palm = rel(side < 0 ? z.reverse() : z); }      // every part runs the same way round: one union
  const q = (d) => [X + fa * d, Y + fb * d], stubT = (ext) => tube([q(-sl - ext), q(-sl * 0.5), q(0), T([0.11, 0])], (v) => (wr0 + [sl + ext, sl * 0.5, 0, 0][Math.round(v * 3)] * 0.05) * (v > 0.9 ? 0.97 : 1) - slim, { tip: false }), stubP = sl ? stubT(0) : null;
  const near = (f, p) => { let m = 1e9; const n = C[f].length - 1; for (let i = 0; i < n; i++) { const [ax, ay] = C[f][i], [bx, by] = C[f][i + 1], dx = bx - ax, dy = by - ay, u = clamp(((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1)); m = Math.min(m, Math.hypot(p[0] - ax - dx * u, p[1] - ay - dy * u) - HW[f]((i + u) / n)); } return m; };
  const seam = (a, b, len) => {       // the cut between two lobes: from the notch where they part into the palm, thinning out
    if (len <= 0.02) return ""; const m = C.A.length - 1, mid = (u) => { const i = Math.min(m - 1, Math.floor(u * m)), v = u * m - i, p = l2(C[a][i], C[a][i + 1], v), r = l2(C[b][i], C[b][i + 1], v); return l2(p, r, HW[a](u) / (HW[a](u) + HW[b](u))); };
    const e = mid(1), e0 = mid(0.8), at = (u) => u <= 1 ? mid(u) : [e[0] + (e[0] - e0[0]) * (u - 1) * 5, e[1] + (e[1] - e0[1]) * (u - 1) * 5], gap = (u) => Math.min(near(a, at(u)), near(b, at(u)));
    let u0 = 1.4; while (u0 > 0.3 && gap(u0) > w * 0.25) u0 -= 0.02;      // from outside in: small holes further in lie under the cut
    const tot = Math.hypot(e[0] - C[a][0][0], e[1] - C[a][0][1]) || 1, u1 = Math.max(0.02, Math.min(u0 - 0.1, 0.62) - len * S / tot);
    return stroke([at(u0 + 0.02), at(lerp(u0, u1, 0.35)), at(lerp(u0, u1, 0.7)), at(u1)], w * 1.05, { a: 0, b: 0.9 });
  };
  const flip = lt * side >= 0 ? 1 : -1;
  // the front of the other colour: a hand-cut edge across the hand, from beyond the tips to beyond the stub
  const front = (dd) => { const x = lerp(1.06, -0.12 - sl / S - 0.12, gu) + dd, R = (y) => 0.05 * Math.sin(y * 13 + 1.2) + 0.035 * Math.sin(y * 29 + 4), L = []; for (let i = 0; i <= 8; i++) { const y = -0.75 + i * 0.1875; L.push(T([x + R(y), y])); } return rel([[...T([1.6, -0.75]), 1], ...L, [...T([1.6, 0.75]), 1]]); };
  const marks = (sk) => {       // what lies on the back of the hand: age, light
    let s = ""; const inn = clamp(typeof Q.inner === "number" ? Q.inner : Q.inner ? 1 : 0); if (inn > 0.02) { s += `<g opacity="${inn.toFixed(2)}"><path d="${rel([[0.04, -0.12], [0.2, -0.2], [0.34, -0.13], [0.33, 0], [0.2, 0.06], [0.06, 0.02]].map(T))}" fill="${sk.b}"/><path d="${rel([[0.42, -0.13], [0.55, -0.1], [0.55, 0.12], [0.4, 0.16], [0.36, 0.02]].map(T))}" fill="${sk.b}"/>` + stroke([[0.24, -0.16], [0.35, -0.05], [0.33, 0.1]].map(T), w * 0.7, { col: sk.d, a: 0.3, b: 0.6 }) + "</g>"; }
    if (age >= 2) s += [[0.14, -0.1, 1], [0.27, -0.16, 0.7], [0.21, 0.02, 1.15], [0.36, -0.04, 0.75], [0.1, 0.09, 0.8], [0.31, 0.14, 0.9]].slice(0, age === 2 ? 6 : 4).map(([a, b, r], i) => { const c = T([a, b * flip]), R = 0.024 * S * r; return `<path d="${rel([0, 1, 2, 3, 4].map((j) => { const z = j * 1.2566 + i, v = R * (0.75 + 0.5 * hash(i * 7 + j * 3.1)); return [c[0] + Math.cos(z) * v * 1.3, c[1] + Math.sin(z) * v]; }))}" fill="${mix(sk.s, M.dfootD, 0.45)}" opacity=".75"/>`; }).join("");
    if (age === 3) s += [[[0.02, -0.05], [0.1, -0.075], [0.2, -0.06]], [[0.05, 0.03], [0.14, 0.015], [0.25, 0.035]], [[0.03, 0.1], [0.11, 0.105], [0.19, 0.125]]].map((L) => stroke(L.map(T), w * 0.6, { col: sk.d, a: 0.4, b: 0.6 })).join("");
    return s;
  };
  const layer = (L, top) => {
    let s = ""; const pal = L.includes("palm"), wr = pal && stubP;
    const paint = (sk, id, use, ext) => {
      const sh = 0.045 * S, rd = o.rimDir ?? [-0.5, -1], rw = o.rim ? w * 1.15 / Math.hypot(...rd) : 0, body = (dx, dy, c, sw) => `<g fill="${c}"${sw ? ` stroke="${c}" stroke-width="${f1(sw)}"` : ""} transform="translate(${f1(dx)} ${f1(dy)})">${use}${ext}</g>`;
      let z = (o.rim ? body(0, 0, o.rim) : "") + body(-rd[0] * rw, -rd[1] * rw, sk.s, o.rim ? 0 : w) + body(sh * lt * 0.7 - rd[0] * rw * 1.2, -sh * 1.2 - rd[1] * rw * 1.6, sk.f, w * (o.rim ? 0 : 0.7));
      if (pal) z += marks(sk);
      if (L.includes("A") && !o.rim) { const t = tube(C.A, (v) => HW.A(v) * 0.55, { tip: false }), g = flip > 0 ? t.slice(2, 6) : t.slice(8, 12).reverse(); z += stroke(g, w * 0.6, { col: sk.l, a: 0.5, b: 0.5 }); }
      if (pal && !o.rim) z += stroke([[0.02, -0.075], [0.13, -0.095], [0.23, -0.125]].map(([a, b]) => T([a, b * flip])), w * 0.65, { col: sk.l, a: 0.5, b: 0.5 });
      return z;
    };
    if (L.length) {
      const id = SC.uid("h"), ext = wr ? `<path d="${rel(stubT(0.12 * k))}"/>` : "", use = `<use href="#${id}"/>`;
      s += `<defs><path id="${id}" d="${L.map((f) => d0[f]).join("")}"/></defs>`;
      if (wr) s += `<path d="${rel(stubP.slice(0, 4), false) + rel(stubP.slice(4), false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 1.9)}"/>`;
      s += `<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 1.75)}" stroke-linejoin="round">${use}<use href="#${id}" x="${f1(w * -0.12 * lt)}" y="${f1(w * 0.3)}"/></g><clipPath id="${id}c">${use}${wr ? `<path d="${rel(stubP)}"/>` : ""}</clipPath><g clip-path="url(#${id}c)">`;
      if (gu <= 0 || gu >= 1) s += paint(tone(gu >= 1 ? gT : g0), id, use, ext);
      else s += paint(tone(g0), id, use, ext) + `<clipPath id="${id}m"><path d="${front(-0.09)}"/></clipPath><g clip-path="url(#${id}m)">${paint(tone(lerp(g0, gT, 0.45)), id, use, ext)}</g><clipPath id="${id}n"><path d="${front(0)}"/></clipPath><g clip-path="url(#${id}n)">${paint(tone(gT), id, use, ext)}</g>`;
      s += "</g>" + (L.includes("A") && L.includes("B") ? seam("A", "B", Q.nick[0]) : "") + (L.includes("B") && L.includes("C") ? seam("B", "C", Q.nick[1]) : "");
    }
    for (const f of top) {
      const cc = C[f].slice(1), iw = w * 0.9, tip = gu <= 0 ? g0 : clamp(lerp(1.06, -0.24, gu) - Q[f][2][0], -0.1, 0.1) > 0 ? g0 : gT, t0 = tone(gu >= 1 ? gT : tip), id = SC.uid("t");
      s += `<path d="${rel(tube(cc, (v) => HW[f](v) - 1.5 + (iw + 1.5) * clamp((v - 0.04) * 3)))}" fill="${E.ink}"/><clipPath id="${id}"><path d="${d0[f]}"/></clipPath><path d="${d0[f]}" fill="${t0.f}"/><g clip-path="url(#${id})">${stroke(tube(C[f], (v) => HW[f](v) * 0.8, { tip: false }).slice(flip > 0 ? 9 : 1, flip > 0 ? 13 : 6), w * 1.1, { col: t0.s, a: 0.5, b: 0.3 })}</g>`;
    }
    return s;
  };
  const ALL = ["palm", ...FN], base = (t) => ALL.filter((f) => Q.under.includes(f) === t && (!Q.top.includes(f) || Q.both));
  const under = layer(base(true), Q.top.filter((f) => Q.under.includes(f))), over = layer(base(false), Q.top.filter((f) => !Q.under.includes(f)));
  const sd = 0.05 * S, shadow = `<path d="${ALL.map((f) => d0[f]).join("")}" fill="${E.ink}" opacity=".32" transform="translate(${f1(-sd * 0.5 * lt)} ${f1(sd)})"/>`;
  const m = C.A.length - 1, at = { wrist: [X, Y], palm: T([0.34, 0]), tip: C.B[m], thumb: C.T[m], grip: T(Q.grip), lobes: [C.A[m], C.B[m], C.C[m]], T };
  if (o.owner !== null) logHand({ owner: o.owner ?? who, wrist: [X, Y], tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: o.big ?? true, cover: o.cover ?? "sleeve", arm: o.arm });
  return { svg: under + over, under, over, shadow, at };
}
export const boyHand = (pose, o) => hand("boy", pose, o), girlHand = (pose, o) => hand("girl", pose, o);
export function handAt(who, pose, o) {
  const Q = poseOf(pose, o), { T } = place(who, { ...o, x: 0, y: 0 }), g = T({ tip: Q.B[2], thumb: Q.T[2], palm: [0.34, 0] }[o.by] ?? Q.grip); return hand(who, pose, { ...o, x: o.grip[0] - g[0], y: o.grip[1] - g[1] });
}

// ---------- sleeves
export function clothOf(who, age = 0) {
  const blue = mix(M.blanketD, E.ink, 0.42), blueL = mix(M.blanketD, M.blanket, 0.25), lin = { f: M.linen, s: M.linenD, l: M.linenL, d: mix(M.linenD, E.ink, 0.45) };
  if (age === 1) return who === "boy" ? { f: M.vest, s: M.vestD, l: M.vestL, d: mix(M.vestD, E.ink, 0.45) } : { f: M.shawl, s: M.shawlD, l: M.shawlL, d: mix(M.shawlD, E.ink, 0.4) };
  if (age === 2) return { f: mix(blue, M.blanketD, 0.3), s: mix(blue, E.ink, 0.35), l: blueL, d: E.ink };
  if (age === 3) return { ...lin, f: mix(M.linen, M.linenD, 0.22), patch: who === "boy" ? [M.vest, M.vestD] : [M.shawl, M.shawlD] };
  return lin;
}
const near2 = (C, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
export function cuff(o) {
  const { k, who = "boy" } = o, age = o.age ?? 0, c = clothOf(who, age), wet = clamp(o.wet ?? 0), F = mix(c.f, c.s, 0.55 * wet), G = mix(c.s, c.d, 0.4 * wet), w = lineW(k), wh = WRIST[who] * k * AGE[who][age][1];
  const via = o.via ?? l2(o.from, o.to, 0.5), dv = [o.to[0] - via[0], o.to[1] - via[1]], dl = Math.hypot(...dv) || 1, X = [dv[0] / dl, dv[1] / dl], low = o.lower ?? (X[0] >= 0 ? 1 : -1), Yv = [-X[1] * low, X[0] * low];      // band frame: X toward the hand, Y toward the lower edge
  const bl = 0.24 * k, gap = 0.055 * k, B0 = [o.to[0] - X[0] * (gap + bl), o.to[1] - X[1] * (gap + bl)], hw = wh * 1.5, L = (a, b) => [B0[0] + X[0] * a * bl + Yv[0] * b * hw, B0[1] + X[1] * a * bl + Yv[1] * b * hw], bow = (b) => 0.16 * (1 - b * b);
  if (o.log !== false) logArm({ owner: o.owner ?? who, shoulder: o.from, elbow: o.elbow ?? null, wrist: o.to, headH: k * 0.9, edge: true });
  // the sleeve: wide, gathered into the band
  const Cn = sample([o.from, via, B0], 5), N = Cn.length - 1, len = Cn.reduce((s, p, i) => i ? s + Math.hypot(p[0] - Cn[i - 1][0], p[1] - Cn[i - 1][1]) : 0, 0), W0 = wh * (o.wide ?? 2.5), puff = age === 1 || age === 2 ? 1.5 : 1.95;
  const g = Cn.map((p, i) => { const d = near2(Cn, i), u = i / N, r = (1 - u) * len / k, h = r < 0.12 ? lerp(1.36 * wh, puff * wh, Math.sin(clamp(r / 0.12) * 1.5708)) : lerp(puff * wh, W0, clamp((r - 0.12) / 1.2)) + 0.035 * wh * Math.sin(i * 2.1 + 1); return (a) => [p[0] - d[1] * h * a * low, p[1] + d[0] * h * a * low]; });
  const up = g.map((q) => q(-1)), dn = g.map((q) => q(1)), body0 = [...up.map((p, i) => i === N || (i === 0 && !o.cap) ? [...p, 1] : p), ...dn.slice().reverse().map((p, i) => (i === N && !o.cap) || i === 0 ? [...p, 1] : p)], wv = weave(c.d, 0.028 * k, age === 0 ? 0.2 : 0.3, Math.atan2(X[1], X[0]) / D + (age ? 45 : 0));
  const g0 = near2(Cn, 0), cap = o.cap ? [-0.75, 0, 0.75].map((v) => { const a = Math.atan2(-g0[1], -g0[0]) + v * low, R = Math.hypot(up[0][0] - Cn[0][0], up[0][1] - Cn[0][1]); return [Cn[0][0] + Math.cos(a) * R, Cn[0][1] + Math.sin(a) * R]; }) : null;
  const body = rel([...body0, ...(cap ?? [])]);
  const gi = (r) => Math.max(0, Math.min(N, Math.round(N * (1 - r * k / len)))), P = (r, a) => g[gi(r)](a), fold = (pts, z, col = c.d) => stroke(pts, w * z, { col, a: 0.08, b: 0.75 });
  let ins = `<path d="${rel([...g.map((q, i) => q(0.38 + 0.14 * Math.sin(i * 1.7))), ...g.slice().reverse().map((q) => q(1.3))])}" fill="${G}"/>`;
  ins += [[0, -0.55], [0, -0.1], [0, 0.35], [0, 0.72]].map(([, a], i) => `<path d="${rel([[...g[N](a - 0.1), 1], [...g[N](a + 0.1), 1], P(0.14 + 0.05 * (i % 2), a + 0.02), P(0.3 + 0.07 * i, a * 1.05), P(0.13, a - 0.04)])}" fill="${mix(G, F, i > 1 ? 0 : 0.35)}"/>`).join("");
  ins += `<path d="${body}" fill="${wv.fill}"/>` + fold([g[N](-0.72), P(0.12, -0.7), P(0.26, -0.5)], 0.6) + fold([g[N](-0.28), P(0.14, -0.3), P(0.34, -0.16)], 0.7) + fold([g[N](0.2), P(0.12, 0.2), P(0.24, 0.32)], 0.6) + fold([g[N](0.6), P(0.16, 0.62), P(0.4, 0.5)], 0.7);
  if (len > 0.6 * k) ins += fold([P(0.62, 1), P(0.55, 0.45), P(0.42, 0.1)], 0.75) + fold([P(0.9, -1), P(0.8, -0.5), P(0.62, -0.3)], 0.7) + fold([P(1.1, 0.95), P(1.0, 0.4), P(0.84, 0.15)], 0.8);
  ins += stroke([P(0.2, -0.78), P(0.34, -0.8), P(0.56, -0.76)], w * (0.6 + wet * 0.5), { col: wet > 0.3 ? M.linenL : c.l, a: 0.3, b: 0.4 });
  if (c.patch && len > 0.5 * k) { const z = [P(0.36, -0.42), P(0.62, -0.5), P(0.64, 0.12), P(0.4, 0.2)], q = rel(z.map((p) => [...p, 1])); ins += `<path d="${q}" fill="${c.patch[0]}" stroke="${c.patch[1]}" stroke-width="${f1(w * 0.7)}"/>` + z.map((p, i) => { const b = z[(i + 1) % 4]; return [0.18, 0.5, 0.82].map((u) => { const m = l2(p, b, u), n = [(b[1] - p[1]), -(b[0] - p[0])], l = Math.hypot(...n) || 1, h = 0.022 * k; return stroke([[m[0] - n[0] / l * h, m[1] - n[1] / l * h], [m[0] + n[0] / l * h, m[1] + n[1] / l * h]], w * 0.55, { col: E.ink, a: 0, b: 0.2 }); }).join(""); }).join(""); }
  if (wet > 0.2) ins += [[0.3, 0.3], [0.5, -0.25], [0.2, 0.55]].map(([r, a], i) => stroke([P(r, a), P(r + 0.06, a + 0.12), P(r + 0.05, a + 0.3)], w * 0.7, { col: M.soupL, a: 0.4, b: 0.4, op: 0.8 * wet })).join("");
  const sid = SC.uid("s"), sp = wv.defs + `<path d="${cap ? rel([...up.slice().reverse(), ...cap.slice().reverse(), ...dn], false) : rel(up, false) + rel(dn, false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 1.9)}" stroke-linecap="round"/><clipPath id="${sid}"><path d="${body}"/></clipPath><path d="${body}" fill="${F}"/><g clip-path="url(#${sid})">${ins}</g>`;
  // the band
  const E1 = [-1, -0.5, 0, 0.5, 1], edge = (a, m = 1) => E1.map((b) => L(a + bow(b) * m, b)), bd = [...edge(-0.04, 0.7).map((p, i) => i === 0 || i === 4 ? [...p, 1] : p), ...edge(1).reverse().map((p, i) => i === 0 || i === 4 ? [...p, 1] : p)];
  let bi = `<path d="${rel([L(-0.2, 0.42), L(0.5, 0.5), L(1.3, 0.44), L(1.3, 1.4), L(-0.2, 1.4)])}" fill="${G}"/><path d="${rel(bd)}" fill="${wv.fill}"/>`;
  const dash = (a, col, z, n = 9) => { let s = ""; for (let i = 0; i < n; i++) { const b0 = -0.96 + (i + 0.18) * 1.92 / n, b1 = b0 + 1.1 / n; s += `M${L(a + bow(b0), b0).map(f1).join(" ")}L${L(a + bow(b1), b1).map(f1).join(" ")}`; } return `<path d="${s}" fill="none" stroke="${col}" stroke-width="${f1(w * z)}" stroke-linecap="round"/>`; };
  bi += dash(0.08, c.d, 0.38) + dash(0.9, c.d, 0.38) + stroke([L(0.2, -0.8), L(0.5, -0.83), L(0.8, -0.8)], w * 0.7, { col: c.l, a: 0.3, b: 0.4 });
  if (who === "girl") {      // the cross-stitch border: she wears it all her life
    const rd = age === 3 ? mix(M.red, M.linenD, 0.35) : age === 1 ? M.redL : M.red, n = 8; let s = "";
    for (let i = 0; i < n; i++) { const b = -0.88 + i * 1.76 / (n - 1), e = 0.055, eb = 0.075, c0 = 0.62 + bow(b); if (age === 3 && i === 5) continue; s += `M${L(c0 - e, b - eb).map(f1).join(" ")}L${L(c0 + e, b + eb).map(f1).join(" ")}M${L(c0 - e, b + eb).map(f1).join(" ")}L${L(c0 + e, b - eb).map(f1).join(" ")}`; }
    bi += `<path d="${s}" fill="none" stroke="${rd}" stroke-width="${f1(w * 0.72)}" stroke-linecap="round"/>` + [0.47, 0.77].map((a) => `<path d="${rel(edge(a), false)}" fill="none" stroke="${rd}" stroke-width="${f1(w * 0.5)}"/>`).join("");
  } else {      // his: the slit, one button
    bi += stroke([L(-0.05, 0.5), L(0.4, 0.55), L(1.2, 0.5)], w * 0.8, { a: 0, b: 0 }); const p = L(0.56, 0.32), r = 0.034 * k, bt = age === 1 ? M.hatD : age === 2 ? M.waxD : M.bone, R = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283, v = r * (0.94 + 0.12 * hash(i * 3.7)); return [p[0] + Math.cos(a) * v, p[1] + Math.sin(a) * v]; });
    bi += `<path d="${rel(R.map((z) => [z[0] - r * 0.12, z[1] + r * 0.24]))}" fill="${E.ink}" opacity=".5"/><path d="${rel(R)}" fill="${bt}" stroke="${E.ink}" stroke-width="${f1(w * 0.7)}"/>` + stroke([[p[0] - r * 0.6, p[1] - r * 0.25], [p[0] - r * 0.2, p[1] - r * 0.62], [p[0] + r * 0.3, p[1] - r * 0.6]], w * 0.4, { col: M.waxL }) + `<path d="M${f1(p[0] - r * 0.22)} ${f1(p[1] - r * 0.1)}l${f1(r * 0.44)} ${f1(r * 0.3)}M${f1(p[0] + r * 0.22)} ${f1(p[1] - r * 0.1)}l${f1(-r * 0.44)} ${f1(r * 0.3)}" stroke="${E.ink}" stroke-width="${f1(w * 0.45)}" stroke-linecap="round"/>`;
  }
  let s = sp + form(rel(bd), F, G, w, { mv: [0, 0], inside: bi }) + stroke(edge(1.0), w * 0.9, { a: 0.1, b: 0.1 });
  const [wa, wb] = o.waxAt ?? [0.42, who === "girl" ? -0.2 : -0.28], wp = L(wa + bow(wb), wb), wx = clamp(o.wax ?? 0);
  if (wx > 0.02 && Math.abs(wb) < 1.25) { const id = SC.uid("k"); s += `<clipPath id="${id}"><path d="${rel(edge(-0.9, 0.7).concat(edge(1.02).reverse()))}"/></clipPath><g clip-path="url(#${id})">${waxDrop({ x: wp[0], y: wp[1], r: 0.075 * k * wx, sq: Math.sqrt(Math.max(0.12, 1 - Math.min(1, wb * wb) * 0.85)), ang: Math.atan2(Yv[1], Yv[0]) / D - 90, land: o.land ?? 1, scratched: o.scratched ?? 0, light: o.light ?? 1 }).svg}</g>`; }
  return { svg: s, at: { wax: wp, cuff: L(0.5, 0), end: L(1.1, 0), dir: Math.atan2(X[1], X[0]) / D, half: hw, L } };
}

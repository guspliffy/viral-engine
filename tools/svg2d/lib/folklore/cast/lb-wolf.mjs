// Count the brothers: THE WOLF THAT WAS MATEO (24 Dec 2026, Opus 5.6). One entry for every picture of it.
// ============================== USAGE ==============================
//   import { wolf, ribbon, eyesOpen } from "./folklore/cast/lb-wolf.mjs";   LB.mood() first; screen px everywhere
//   wolf(pose, st) -> { back, front, claws (draw LAST, over the people), at: { ... } }.   st.t = seconds (breath, hair); every number below has a default from BP.VIEWS
//   "head"       { x, y, k (90..620), yaw -45..45, pitch, roll, jaw 0..1 (.25 hangs, 1 howls), half -1 | 1 | 0 (screen side of the face that lies black) }
//   "over"       24a, 25a: BP.VIEWS.OVER numbers. { slide 0..1 (comes in from the left), lean 0..1 (forehead goes to st.to = [x, y] px, her head), jaw, breath 0..1 }   claws = the hair that lies down on her shawl
//   "unfold"     23: { u 0..6 (joints opened: 1 right arm, 2 left arm, 3 hip, 4 hip, 5 the back goes up to the beams, 6 the head comes round), beams (y of the ceiling beams), bed: [x, y] (middle of the mattress), floor (y), howl 0..1, x, y, k (head at u = 6) }
//                u may be a plain number that jumps: use unfoldU(t, cues) = whole joints, each opening in 0.16 s with a tiny settle
//   "far"        6: { x, y, k (head up, BP.VIEWS.HILL), ground, lift 0..1 }
//   "passBack"   20b: { win: [x0, y0, x1, y1], u 0..1 (left -> right) }
//   "under"      22a, c: { x, y (middle of the bed edge), w, h, rise 0..1 }
//   "hand"       15b, 21: { x, y (wrist), k (length of the boy's hand), u 0..1, tight 0..1, tremble 0..1, close 0..1, around: [x, y] (her hand) }  -> back (behind her hands), front (over them), at { palm, wrist, knuckles, tips }
//   "clawsEdge"  24b: { x, y, k, open 0..1 }          "feetShadow"  26: { x, y (line under the door), w, u 0..1 (one step along) }
//   eyesOpen({ L: [x, y], R: [x, y] (px, the boy's eyes), rx (half width of an eye), ang, open 0..1, skin, lid })  -> svg: 28b, the lids go up from white eyes with a red point
//   ribbon(o): lb-wolf-hand.mjs header
import * as LB from "../../legend-lb-look.mjs"; import * as BP from "../../legend-lb-plan.mjs";
import { path, sample, tube, solid, fill, line, l2, lerp, clamp, ease, span, D } from "./lb-wolf-ink.mjs";
import { ribbon, hand } from "./lb-wolf-hand.mjs"; import { head, eyeBall } from "./lb-wolf-head.mjs";
export { ribbon, eyeBall };
const { M, E } = LB, V = BP.VIEWS;
export const unfoldU = (t, cues = []) => { let u = 0; cues.forEach((c, i) => { const s = clamp((t - c) / .16); u += i === cues.length ? 0 : t < c ? 0 : s < 1 ? ease(s) * 1.04 : 1 + .04 * Math.exp(-(t - c - .16) * 16) * Math.cos((t - c - .16) * 40); }); return Math.min(6, u); };
export function eyesOpen({ L, R, rx = 14, ang = 0, open = 0, skin = M.tskin, lid = M.tskinS } = {}) {
  return [L, R].filter(Boolean).map(([x, y]) => { const u = clamp(open), r = rx * lerp(1, 1.06, u), top = lerp(.35, -1.05, ease(u)); return `<g transform="rotate(${ang} ${x} ${y})">` + solid([{ d: path([[x - r, y + r * .2, 1], [x - r * .6, y + r * .72], [x, y + r * .9], [x + r * .6, y + r * .72], [x + r, y + r * .2, 1], [x + r * .6, y + r * Math.min(.7, top + .12)], [x, y + r * Math.min(.85, top)], [x - r * .6, y + r * Math.min(.7, top + .12)]]), f: E.wolfEye, in: `<circle cx="${x}" cy="${y}" r="${Math.max(1.5, r * .15)}" fill="${E.wolfRed}"/>` }], { w: Math.max(2, rx * .12) }) + "</g>"; }).join("");
}
const blob = (P, w = 6) => solid([{ d: path(P), f: M.hide }], { w });
const POSES = {
  head, hand,
  over: (o) => { const v = V.OVER.heads.wolf; return head({ ...v, ...o, x: (o.x ?? v.x) - (1 - ease(o.slide ?? 1)) * 700 }); },
  unfold: (o) => { const v = V.RUN.heads.wolf, { u = 6, beams = 500, floor = 1290, bed = [700, 1120], k = v.k } = o, r = ease(span(u, 4, 5)), top = lerp(bed[1] - 1.1 * k, beams, r), h = head({ ...v, ...o, jaw: Math.max(.25, o.howl ?? 0) }); return { ...h, back: blob([[470, top + 120], [640, top], [830, top + 90], [840, top + 330], [640, top + 300], [500, top + 260]]) }; },
  far: (o) => { const v = V.HILL.heads.wolf, { x = v.x, y = v.y, k = v.k, ground = 1500, lift = 1 } = o, h = head({ ...o, x, k, y: lerp(y + 2 * k, y, ease(lift)) }); return { ...h, back: blob([[x + .3 * k, y], [x + 1.6 * k, y - .9 * k], [x + 3 * k, y], [x + 3 * k, ground], [x + 2.6 * k, ground], [x + 2.4 * k, y + k], [x + .8 * k, y + k], [x + .7 * k, ground], [x + .3 * k, ground]]) }; },
  passBack: (o) => { const [x0, y0, x1, y1] = o.win ?? [385, 900, 715, 1190], W = x1 - x0, H = y1 - y0, X = x0 + lerp(-1.9, 1.1, o.u ?? 0) * W; return { front: blob([[X, y1 + 40], [X + .2 * W, y0 + .4 * H], [X + W, y0 + .1 * H], [X + 1.7 * W, y0 + .4 * H], [X + 1.9 * W, y1 + 40]]), at: {} }; },
  under: (o) => { const { x = 170, y = 1250, w = 460, h = 380, rise = 0 } = o; return { front: solid([{ d: path([[x - w / 2, y, 1], [x - w * .3, y - h * lerp(.2, .9, rise)], [x, y - h * lerp(.25, 1, rise)], [x + w * .35, y - h * lerp(.2, .7, rise)], [x + w / 2, y, 1]]), f: M.b6d }], { w: 6 }), at: {} }; },
  clawsEdge: (o) => { const { x = 960, y = 1180, k = 420 } = o; return { front: "", claws: [0, 1, 2].map((i) => blob(tube([[x + 140, y - 60 + i * 90], [x + 20, y - 60 + i * 90], [x - 40, y + i * 90]], (s) => .07 * k * (1 - .7 * s)))).join(""), at: {} }; },
  feetShadow: (o) => { const { x = 560, y = 1462, w = 150 } = o; return { front: [0, 1].map((i) => `<rect x="${x + i * w * 1.4 - w}" y="${y - 7}" width="${w}" height="14" fill="${E.ink}"/>`).join(""), at: {} }; },
};
export function wolf(pose, st = {}) { const f = POSES[pose]; if (!f) throw new Error(`wolf: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`); return { back: "", front: "", claws: "", ...f({ t: 0, ...st }) }; }

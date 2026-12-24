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
import { path, sample, tube, solid, fill, line, l2, lerp, clamp, ease, span, D, mix, hash, pol, angOf, lw } from "./lb-wolf-ink.mjs";
import { ribbon, hand } from "./lb-wolf-hand.mjs"; import { head, eyeBall, hairCol, strand } from "./lb-wolf-head.mjs"; import { pal, torso, limb, neck, strip, sling } from "./lb-wolf-body.mjs";
export { ribbon, eyeBall };
const { M, E } = LB, V = BP.VIEWS;
export const unfoldU = (t, cues = []) => { let u = 0; cues.slice(0, 6).forEach((c, i) => { const d = [.16, .16, .16, .16, .3, .5][i], q = (t - c) / d, a = i < 4 ? .04 : .02; u += t < c ? 0 : q < 1 ? ease(q) * (1 + a) : 1 + a * Math.exp(-(t - c - d) * 14) * Math.cos((t - c - d) * 34); }); return u; };
export function eyesOpen({ L, R, rx = 14, ang = 0, open = 0, skin = M.tskin, lid = M.tskinS } = {}) {
  return [L, R].filter(Boolean).map(([x, y]) => { const u = clamp(open), r = rx * lerp(1, 1.06, u), top = lerp(.35, -1.05, ease(u)); return `<g transform="rotate(${ang} ${x} ${y})">` + solid([{ d: path([[x - r, y + r * .2, 1], [x - r * .6, y + r * .72], [x, y + r * .9], [x + r * .6, y + r * .72], [x + r, y + r * .2, 1], [x + r * .6, y + r * Math.min(.7, top + .12)], [x, y + r * Math.min(.85, top)], [x - r * .6, y + r * Math.min(.7, top + .12)]]), f: E.wolfEye, in: `<circle cx="${x}" cy="${y}" r="${Math.max(1.5, r * .15)}" fill="${E.wolfRed}"/>` }], { w: Math.max(2, rx * .12) }) + "</g>"; }).join("");
}

const T01 = (t, s) => Math.sin(t * s);
// ---- 23: it unfolds. Everything in hh from the head's last place, y of the back from the beams
const UP = { sp: [[.12, .5], [.36, .3], [.68, .2], [1.02, .17], [1.36, .18], [1.68, .26], [1.93, .5], [2.06, .9]], be: [[.16, 1.2], [.38, 1.36], [.68, 1.44], [1, 1.42], [1.3, 1.3], [1.54, 1.12], [1.72, 1.1], [1.88, 1.22]] };
const DOWN = { sp: [[-.2, -.5], [.02, -.82], [.28, -.99], [.56, -1.02], [.84, -.94], [1.08, -.76], [1.26, -.47], [1.34, -.12]], be: [[-.2, -.08], [0, .02], [.28, .04], [.54, .04], [.8, .04], [1, .04], [1.16, .04], [1.28, .04]] };
function unfold(o) {
  const v = V.RUN.heads.wolf, { t = 0, u = 6, beams = 520, floor = 1235, bed = [610, 1010], k = v.k, x = v.x, y = v.y, howl = 0, dark = .4, warm = .9, rim = E.moonRim, sway = 0 } = o, j = [0, 1, 2, 3, 4, 5].map((i) => Math.max(0, Math.min(1.05, u - i))), r = j[4], c = j[5], br = .008 * T01(t, 1.8) * (r > .5 ? 1.6 : 1);
  const mixP = (a, b, i) => { const f = [bed[0] + a[0] * k, bed[1] + (a[1] - (i > 4 ? (j[2] * .28 + j[3] * .3) * [.6, 1, 1.05][i - 5] * (1 - Math.min(1, r)) : 0)) * k], g = [x + b[0] * k, beams + (b[1] + br) * k], m = l2(f, g, r); return [m[0] + .22 * k * Math.sin(Math.PI * clamp(r)) * (i / 7), m[1]]; };
  const bod = torso({ spine: DOWN.sp.map((p, i) => mixP(p, UP.sp[i], i)), belly: DOWN.be.map((p, i) => mixP(p, UP.be[i], i)), k, dark: lerp(.72, dark, clamp(r)), warm: warm * lerp(.25, 1, clamp(r)), rim }), T = bod.at, dk = (a) => lerp(.72, dark, clamp(a));
  const hy = bed[1] - .5 * k, hx = bed[0] - .62 * k, H = { x: lerp(hx, x, c), y: lerp(hy, y, c) - .06 * k * howl, k: k * lerp(.93, 1, c) };
  const lim = (p) => limb({ k, t, rim, warm, ...p });
  const hR = lim({ from: T(.86, .5), to: [x + .78 * k, floor - .52 * k], L: [1.25, 1.5], bend: 1, hind: true, far: true, owner: "wolf.legR", dark: dk(j[2]), fold: { a1: 205, a2: 18, u: j[2] }, paw: { ang: 100, size: .95, curl: .4 } });
  const hL = lim({ from: T(.9, .42), to: [x + 1.38 * k, floor - .46 * k], L: [1.25, 1.5], bend: 1, hind: true, owner: "wolf.legL", dark: dk(j[3]) + .12, fold: { a1: 200, a2: 12, u: j[3] }, paw: { ang: 84, size: 1, curl: .4 } });
  const aR = lim({ from: T(.1, .5), to: [x - .4 * k, floor - .72 * k], L: [1.15, 1.45], bend: 1, far: false, owner: "wolf.R", dark: dk(j[0]) + .08, fold: { a1: -22, a2: 168, u: j[0], dir: 0 }, paw: { ang: 96, size: .86, curl: .7, flip: 1 }, rx: -.5 });
  const aL = lim({ from: T(.2, .46), to: [x + 1.4 * k, floor - .74 * k], L: [1.2, 1.5], bend: -1, owner: "wolf.L", dark: dk(j[1]), ribbon: true, tight: 1, side: -1, sway, fold: { a1: -12, a2: 172, u: j[1] }, paw: { ang: 86, size: .9, curl: .8, flip: -1 } });
  const nr = T(.05, .4), h = head({ t, yaw: lerp(-38, v.yaw, c), pitch: lerp(26, 4, c) - 26 * howl, roll: lerp(-14, 0, c), jaw: Math.max(lerp(.12, .3, c), howl), black: 1 - ease(c), half: -1, rim, warm, neckBase: nr, sway, ...pick(o, ["yaw", "pitch", "roll", "jaw", "half", "black", "past", "breath"]), ...H });
  const d0 = dk(r) * .8, ws = (p, L, w, s) => strip(p, L, w, k, { seed: s, t, dark: d0, sway: sway * 2 }), rag = solid([ws(T(.33, .015), lerp(.3, .55, clamp(r)), .17, 3), ws(T(.55, .015), lerp(.22, .4, clamp(r)), .13, 5), ws(T(.12, .1), .5, .2, 8)], { w: 4 });
  const sl = solid([sling(T(.04, .85), l2(T(.2, .5), aL.elbow, .62), .12, .55, k, { seed: 4, t, dark: d0 }), ws(l2(T(.2, .5), aL.elbow, .66), .75, .2, 11)], { w: 4 }), slR = solid([ws(l2(T(.1, .5), aR.elbow, .5), .8, .22, 14), ws(l2(T(.1, .5), aR.elbow, .28), .55, .18, 17)], { w: 4 });
  const nk = neck(l2(T(.05, .4), T(.12, .45), .3), h.at.neckTop, k, { dark: dk(Math.min(r, .8)), t, bow: lerp(.18, .5, clamp(r)) * lerp(1, .5, c), rim, sway });
  return { back: hR.svg + hL.svg + aR.svg + slR + bod.svg + rag + aL.svg + sl + nk + h.back, front: h.front, at: { ...h.at, wristL: aL.wrist, wristR: aR.wrist, elbowL: aL.elbow, elbowR: aR.elbow, back: T(.4, 0), spine: T } };
}
const pick = (o, K) => Object.fromEntries(K.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
// ---- 6: black among the sheep, looks to the left and at us
const FAR = { sp: [[.3, .05], [.56, -.45], [.92, -.84], [1.34, -1], [1.8, -.94], [2.2, -.74], [2.52, -.46], [2.7, -.02]], be: [[.42, .55], [.7, .72], [1, .78], [1.35, .64], [1.75, .36], [2.1, .2], [2.36, .22], [2.6, .34]] };
function far(o) {
  const v = V.HILL.heads.wolf, { t = 0, x = v.x, y = v.y, k = v.k, ground = 1360, lift = 1, dark = .8, warm = 0, rim = E.moonRim } = o, L = ease(lift), g = (ground - y) / k, pt = (p, i) => [x + p[0] * k, y + (p[1] - .06 * L * (i < 3 ? 1 : 0) + .01 * T01(t, 1.6)) * k], b = torso({ spine: FAR.sp.map(pt), belly: FAR.be.map(pt), k, dark, warm, rim, knobs: 14 }), T = b.at;
  const lm = (a, bb, X, bend, hind, f, own) => limb({ k, t, rim: f ? null : rim, warm, dark: dark + (f ? .06 : 0), from: T(a, bb), to: [x + X * k, ground - (hind ? .42 : .6) * k], L: hind ? [1.45, 1.75] : [1.5, 1.8], bend, hind, owner: own, paw: { ang: 100, size: .8, curl: .5 } }).svg;
  const h = head({ x: x - .05 * k * (1 - L), y: y + lerp(1.75, 0, L) * k, k, yaw: v.yaw, pitch: lerp(35, 6, L), roll: lerp(-10, 0, L), jaw: .2, half: 0, t, black: .92, warm: 0, rim, neckBase: T(.05, .5), ...pick(o, ["yaw", "pitch", "roll", "jaw", "past"]) });
  const ws = (a, bb, l, w, s) => strip(T(a, bb), l, w, k, { seed: s, t, dark: .3 }), rag = solid([ws(.13, .12, .75, .24, 3), ws(.27, .02, .6, .22, 7), ws(.45, .02, .45, .18, 5), ws(.08, .7, .5, .22, 9)], { w: 3.5 });
  return { back: lm(.84, .5, 2.02, 1, true, true, "wolf.legR") + lm(.1, .5, 1.12, -1, false, true, "wolf.R") + lm(.92, .4, 2.56, 1, true, false, "wolf.legL") + b.svg + lm(.2, .5, .62, -1, false, false, "wolf.L") + rag + neck(T(.06, .45), h.at.neckTop, k, { dark, t, bow: lerp(-.25, .12, L), rim, wa: .28 }) + h.back, front: h.front, at: { ...h.at, back: T(.4, 0) } };
}
// ---- 20b: only a back, knob after knob after knob
function passBack(o) {
  const { win = [385, 900, 715, 1190], u = 0, t = 0, dark = .5, warm = .5, clip = true } = o, [x0, y0, x1, y1] = win, W = x1 - x0, H = y1 - y0, k = H * 1.12, len = 3.7 * W, X = x0 - .1 * W + u * (len + 1.2 * W), st = u * Math.PI * 7;       // X = the front end (the neck goes first, to the right)
  const top = [.62, .34, .2, .17, .2, .24, .2, .34], bot = [1.3, 1.5, 1.6, 1.55, 1.4, 1.2, 1.15, 1.3], q = (a, i, s) => [X - len * i / 7, y0 + (a + .035 * Math.sin(st - i * .8) * (s ? 1 : .4)) * H];
  const b = torso({ spine: top.map((a, i) => q(a, i, 1)), belly: bot.map((a, i) => q(a, i, 0)), k, dark, warm, rim: o.rim ?? E.rim, knobs: 19, flip: true, rx: .3 }), T = b.at, S = (a, bb, l, w, s) => strip(T(a, bb), l, w, k, { seed: s, t, dark: .3, sway: -.08 * k });
  const svg = b.svg + solid([S(.12, .08, .7, .24, 3), S(.3, .02, .6, .2, 7), S(.5, .02, .42, .2, 5), S(.68, .02, .3, .14, 12)], { w: 5 }), id = LB.uid("p");
  return { front: clip ? `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id})">${svg}</g>` : svg, at: { front: T(0, 0), end: T(1, 0) } };
}
// ---- 22: the blanket gets knobs
function under(o) {
  const { x = 150, y = 1500, w = 640, h = 620, rise = 0, t = 0, dark = .45 } = o, D_ = (c) => mix(c, E.ink, dark), n = 26, kn = [.24, .36, .47, .58, .69, .79], br = .012 * T01(t, 1.7);
  const up = (a) => { const base = .2 * Math.sin(Math.PI * clamp(a)) ** .7, hill = (.62 + br) * Math.sin(Math.PI * clamp(a * .94 + .03)) ** .85 * ease(span(rise, 0, .8)); let q = base + hill; kn.forEach((c, i) => { const r = ease(span(rise, i * .13, i * .13 + .3)); q += r * (.085 + .03 * hash(i + 2)) * Math.max(0, 1 - Math.abs(a - c) / .05) ** .8 * (1 + .5 * hill); }); return q; };
  const L = (f) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n; return [x + (a - .5) * w * (1 + .06 * f), y - up(a) * h * f, 0]; }), top = L(1), N = 60, fine = Array.from({ length: N + 1 }, (_, i) => { const a = i / N; return [x + (a - .5) * w * 1.06, y - up(a) * h]; });
  const band = (f0, f1_, c, op = 1) => { const G = (f) => Array.from({ length: 31 }, (_, i) => { const a = i / 30; return [x + (a - .5) * w * 1.1, y - up(a) * h * f + 10]; }); return fill([...G(f0), ...G(f1_).reverse()], c, op); }, c = LB.lerp(0, 1, 1);
  const ins = band(.1, .17, D_(M.stripe), .75) + band(.22, .25, D_(M.stripe), .6) + band(.4, .56, D_(M.b6d)) + band(.6, .64, D_(M.stripe), .7) + band(.7, .73, D_(M.stripe), .55) + band(.8, .9, D_(M.b6d), .8) + kn.map((a, i) => { const r = ease(span(rise, i * .13, i * .13 + .3)), px = x + (a - .5) * w * 1.06, py = y - up(a) * h; return r > .05 ? fill([[px + .008 * w, py - 6], [px + .055 * w, py + .1 * h], [px + .045 * w, py + .3 * h * r], [px + .02 * w, py + .5 * h * r], [px + .012 * w, py + .2 * h]], E.ink, .55 * r) + line([[px - .035 * w, py + .06 * h], [px - .008 * w, py + .012 * h], [px + .01 * w, py + .008 * h]], 7, mix(D_(M.b6), E.moonRim, .4), { op: r }) + line([[px - .01 * w, py + .06 * h], [px - .035 * w, py + .22 * h], [px - .075 * w, py + .42 * h * r]], 5, E.ink, { op: .8 * r }) : ""; }).join("");
  return { front: solid([{ d: path([[x - w * .53, y + 30, 1], ...fine.slice(1, -1), [x + w * .53, y + 30, 1]]), f: D_(M.b6), in: ins }], { w: 8, rim: o.rim ?? E.moonRim, rx: -.2, ry: -.5, rw: .2 }), at: { knobs: kn.map((a) => [x + (a - .5) * w * 1.06, y - up(a) * h]), top: Math.min(...fine.map((p) => p[1])) } };
}
// ---- 24, 25a: THE FACE OVER HER SHOULDER
function over(o) {
  const v = V.OVER.heads.wolf, { t = 0, k = v.k, slide = 1, lean = 0, dark = .28, warm = .75, rim = E.moonRim, breath = 0, sway = 0 } = o, s = clamp(slide), e = ease(s), ovs = .035 * Math.sin(Math.PI * span(s, .7, 1)), l = ease(lean);
  let x = (o.x ?? v.x) - (1 - e - ovs) * 1.35 * k, y = (o.y ?? v.y) + (1 - e) * .12 * k + .006 * k * T01(t, 1.7), roll = lerp(-7, 0, e) + 15 * l + .5 * T01(t, 1.1); const hO = { t, k, yaw: (o.yaw ?? v.yaw) + 10 * l - 14 * (1 - e), pitch: (o.pitch ?? v.pitch) + 3 * l, jaw: (o.jaw ?? .25) + .07 * Math.sin(Math.PI * breath) - .08 * l, half: o.half ?? -1, warm, rim, breath, sway: sway - 60 * Math.sin(Math.PI * s) * (s < 1 ? 1 : 0), hang: 1 };
  if (l > 0) { const f = head({ ...hO, x, y, roll, log: false }).at.forehead, to = o.to ?? [BP.VIEWS.OVER.heads.mama.x - 95, BP.VIEWS.OVER.heads.mama.y - 95]; x += (to[0] - f[0]) * l; y += (to[1] - f[1]) * l; }
  const S0 = [x - 1.02 * k - .1 * l * k, y - .62 * k], h = head({ ...hO, x, y, roll, past: o.past, neckBase: S0 }), nt = h.at.P(-.04, -.42, -.2);
  // the shoulder that follows it round the door post: a bony ball, torn shirt, arm going down out of sight
  const sh = [S0[0] - .1 * k, S0[1] + .42 * k], arm = limb({ from: sh, to: [sh[0] - .1 * k, sh[1] + 1.95 * k], L: [1.05, 1.3], bend: -1, k, dark: dark + .1, warm, rim, t, log: false, paw: { size: .8 } });
  const nk = neck([S0[0] - .25 * k, S0[1] + .1 * k], nt, k, { dark, bow: .2, wa: .34, wb: .23, t, rim, hair: 1.15, knobs: 6, sway });
  const rag = solid([sling([S0[0] + .02 * k, S0[1] - .02 * k], [sh[0] + .3 * k, sh[1] + .3 * k], .1, .5, k, { seed: 6, t, dark: .12 }), strip([S0[0] + .3 * k, S0[1] - .02 * k], .72, .17, k, { seed: 9, t, dark: .12 })], { w: lw(k) * .7 });
  // claws: the wet hair that lies down on her shawl (over the people)
  const HC = hairCol(), on = ease(span(s, .75, 1)), sy = o.shawlY ?? y + .72 * k; let d = "", shn = ""; if (on > .01) [[.255, .02, .95, .034, .1], [.27, -.05, 1.2, .026, .22], [.24, .1, .7, .02, .05], [.285, -.1, 1.36, .02, .34], [.262, .05, 1.05, .015, .28]].forEach(([a, b, L, w, r], i) => { const p = h.at.P(a, b, -.05), n = 9, C = [p]; let q = p; const ln = L * k * on;
    for (let g = 1; g <= n; g++) { const u = g / n, below = clamp((q[1] - (sy - .1 * k)) / (.2 * k)), an = lerp(90 - 10 * Math.sin(u * 4 + i), 22 + 13 * i % 30, ease(below)) + 1.5 * T01(t + i, 1.5); q = pol(q, an, ln / n); C.push(q); }
    const S2 = sample(C, 2); d += path(tube(S2, (u) => k * w / 2 * (1 - .93 * u ** 1.6), { tip: false })); if (i < 3) shn += line(C.slice(1, 8).map(([X, Y]) => [X - w * k * .16, Y]), lw(k) * .42, i % 2 ? HC.s : HC.l, { op: .8 }); });
  return { back: arm.svg + nk + rag + h.back, front: h.front, claws: d ? fill(d, HC.f) + shn : "", at: { ...h.at, x, y, roll } };
}
// ---- 24b, 26
function clawsEdge(o) {
  const { x = 960, y = 1180, k = 420, open = 0, t = 0, dark = .25, warm = .6 } = o, C = pal(dark), W = lw(k) * .9, F = [], N = [];
  [[-.62, .0, 1.0], [-.27, -.09, 1.12], [.06, .02, .95]].forEach(([dy, dx, L], i) => { const m = i === 1 ? ease(open) : 0, tr_ = .6 * T01(t + i, 1.3), A = [176 - 10 * i, 168 + 8 * m, 118 + 44 * m, 92 + 58 * m], l = [.42, .3 * L, .26 * L, .1], P = [[x + (.62 + dx) * k, y + dy * k]]; l.forEach((q, g) => P.push(pol(P.at(-1), A[g] + tr_, q * k)));
    const S = sample(P, 5), e = S.at(-1), a = angOf(S.at(-3), e), c = sample([pol(e, a + 180, .06 * k), e, pol(e, a - 6, .15 * k), pol(pol(e, a - 6, .15 * k), a + 20 + 10 * m, .16 * k)], 4);
    F.push({ d: path(tube(S, (u) => k * (u < .5 ? lerp(.105, .078, u / .5) : u < .68 ? .078 + .008 * Math.sin((u - .5) / .18 * Math.PI) : lerp(.078, .05, (u - .68) / .32)))), f: C.f, in: line(S.slice(2).map((p) => [p[0] + .02 * k, p[1] + .04 * k]), .06 * k, C.d, { a: .1, b: .1 }) + line(S.slice(3, 18).map((p) => [p[0] - .01 * k, p[1] - .052 * k]), W * .8, C.l) + line(S.slice(4, 15).map((p, g) => [p[0], p[1] + .006 * k * Math.sin(g)]), W * .4, C.dd) + [0, 1, 2].map((g) => { const p = S[9 + g], q = angOf(S[8 + g], S[10 + g]); return line([pol(p, q + 90, -.07 * k), pol(p, q + 20, .012 * k), pol(p, q + 90, .06 * k)], W * .35, C.dd); }).join("") + line(S.slice(6).map((p) => [p[0] + .012 * k, p[1] + .072 * k]), W * 1.1, C.w, { op: warm }) });
    N.push({ d: path(tube(c, (u) => k * .05 * (1 - u) ** .7 + .4, { tip: false })), f: C.claw, in: line(c.map((p) => [p[0] - .014 * k, p[1] - .004 * k]), W * .7, C.clawL, { a: .2, b: .5 }) }); });
  return { front: "", claws: solid(N, { w: W }) + F.slice().reverse().map((f) => solid([f], { w: W, rim: o.rim ?? E.moonRim, rx: -.2, ry: -.5, rw: .25 })).join(""), at: { tips: N.length } };
}
function feetShadow(o) {
  const { x = 550, y = 1462, w = 128, h = 13, u = 0, spill = 46 } = o, st = (i) => { const q = u * 2 - i; return ease(clamp(q - Math.floor(u) * 0, 0, 1)); }, a = [x - .85 * w + st(0) * 1.5 * w, x + .75 * w + st(1) * 1.5 * w];
  const foot = (c, s) => { const P = [[-.5, 0, 1], [-.46, .7], [-.4, 1, 1], [-.3, .72], [-.16, .78], [-.06, 1.12, 1], [.04, .76], [.2, .72], [.33, 1, 1], [.42, .66], [.5, 0, 1]]; return fill(P.map(([X, Y, z]) => [c + X * w * (1 + .12 * Y), y + h / 2 + Y * spill * s, z]), E.ink, .55) + fill([[c - .5 * w, y - h / 2 - 1, 1], [c + .47 * w, y - h / 2 - 1, 1], [c + .5 * w, y + h / 2 + 1, 1], [c - .53 * w, y + h / 2 + 1, 1]], "#050409"); };
  return { front: foot(a[0], 1) + foot(a[1], .92), at: { feet: a.map((c) => [c, y]) } };
}
const POSES = { head, hand, over, unfold, far, passBack, under, clawsEdge, feetShadow };
export function wolf(pose, st = {}) { const f = POSES[pose]; if (!f) throw new Error(`wolf: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`); return { back: "", front: "", claws: "", ...f({ t: 0, ...st }) }; }

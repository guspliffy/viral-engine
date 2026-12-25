// Lock it twice: THE PALE STRIPE (house boy + wolf) and THE BLACK MOURNING BAND (Mama's arm, then the claw). 25 Dec 2026, Opus 5.6. Import from "./l2-wolf.mjs"; LB.mood() first; screen px, deg clockwise.
// ============================== USAGE ==============================
//   Every function returns { svg, at }; used inside a string it IS its svg (`${stripe(o)}` and stripe(o).svg are the same).
//   stripe({ x, y (middle of the wrist), ang (deg from the elbow to the hand: 0 = the hand is at the right, 90 = it hangs down), w (WIDTH of the wrist there in px, from colour edge to colour edge), tone: "boy" | "wolf", turn 0..1 (between the two, over tone),
//            len (length along the arm, x w, default .5 = as wide as the old ribbon), show 0..1 (it comes out from under a cuff, elbow side last), bend (x w, how round the wrist looks, default .1) })     draw it right over the finished arm, under fingers that lie on it
//   bandOn({ x, y (middle of the arm), ang (deg along the arm, toward the hand), w (WIDTH of the arm / sleeve there, px), side 1 | -1 (the knot sits on the side turned +90 | -90 deg from ang, default 1; 0 = no knot: a rail), knot (-.5 .. .5, where across the arm it sits, default .22 x side), t, sway (deg), slide 0..1 (crumpled: pulled down the arm) })
//            the band tied round an arm: a bit wider than the sleeve, small knot, two short frayed ends.     at.knot
//   bandCloth({ x, y (the point it hangs from = the top of a claw, a finger), w (WIDTH of the cloth strip, px: .34 x the arm's width), ang (deg, direction of the claw it lies over, default 0), swing (deg, + = the ends blow to the right), t, len (x w, default 4), rim, lit 0..1 (warm folds: lantern light) })
//            the same band, torn open: lies over the claw, two ends of different length with loose threads.     at.ends [[x, y], [x, y]]
import * as LB from "../../legend-lb-look.mjs";
import { path, sample, tube, line, fill, solid, l2, lerp, clamp, ease, pol, angOf, hash, jit, D, mix } from "./lb-wolf-ink.mjs";
const { M, E } = LB, out = (svg, at = {}) => ({ svg, at, toString: () => svg });
export const bandCol = () => ({ f: mix(M.hair, M.sheen, .2), d: mix(E.ink, "#000000", .35), l: mix(M.sheen, E.moonRim, .22) });
export const stripeCol = (tone) => tone === "wolf" ? { f: mix(M.hideL, M.boneL, .62), s: mix(M.hide, M.boneD, .62), l: mix(M.boneL, E.white, .35), e: M.hideDD } : { f: mix(M.skinL, E.white, .5), s: mix(M.skin, M.skinL, .75), l: mix(M.skinL, E.white, .8), e: mix(M.skinS, E.ink, .12) };
export function stripe(o = {}) {
  const { x = 0, y = 0, ang = 0, w = 60, tone = "boy", len = .5, show = 1, bend = .1 } = o, turn = clamp(o.turn ?? (tone === "wolf" ? 1 : 0)); if (show <= .01) return out("", {});
  const cb = stripeCol("boy"), cw = stripeCol("wolf"), C = Object.fromEntries(Object.keys(cb).map((q) => [q, mix(cb[q], cw[q], turn)]));
  const c = Math.cos(ang * D), s = Math.sin(ang * D), h = len / 2, a0 = lerp(h, -h, show), W = clamp(w * .035, 1.6, 7);
  const P = (a, b, z) => [x + (c * a - s * b) * w, y + (s * a + c * b) * w, z], edge = (a, k = 1) => [-.5, -.26, 0, .26, .5].map((b, i) => P(a + bend * k * (1 - 4 * b * b) + .012 * Math.sin(i * 2.6 + a * 9), b, i % 4 ? 0 : 1)), A = edge(a0), B = edge(h), id = LB.uid("s"), d = path([...A, ...B.slice().reverse()]);
  // the shadow side runs along the lower third; one thin dark line at each edge: worn skin, not a thing that lies on top
  const low = c >= -.2 ? 1 : -1, sh = [P(a0 - .1, .14 * low), P(lerp(a0, h, .5), .19 * low), P(h + .2, .13 * low), P(h + .2, .8 * low), P(a0 - .1, .8 * low)];
  const skin = turn > .5 ? [-.3, -.12, .05].map((b, i) => line([P(lerp(a0, h, .15), b * low), P(lerp(a0, h, .5) + .06, (b + .03) * low), P(lerp(a0, h, .85) + .05, b * low)], W * .5, C.s, { a: .3, b: .3 })).join("") : "";
  return out(`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.f}"/><g clip-path="url(#${id})">${fill(sh, C.s)}${skin}${line([P(a0 + .1, -.3 * low), P(lerp(a0, h, .5) + .08, -.32 * low), P(h, -.29 * low)], W * 1.3, C.l, { a: .3, b: .3 })}</g>${line(B, W, C.e, { a: .1, b: .1 })}${show > .97 ? line(A, W * .85, C.e, { a: .1, b: .1 }) : ""}`, { mid: [x, y] });
}
// a strip of cloth along C (px), w wide, its end torn into threads
function rag(C, w, seed, { C: K, ink }) {
  const n = C.length - 1, wd = (u) => w * .5 * (1 + .1 * Math.sin(u * 5 + seed)), L = tube(C, wd, { tip: false }), a = angOf(C[n - 1], C[n]), e = C[n], q = (u, v) => pol(pol(e, a, u * w), a + 90, v * w);
  const fr = [[.02, -.5], [.34, -.44], [.08, -.34], [.52, -.22], [.12, -.1], [.3, .02], [.05, .12], [.62, .24], [.16, .32], [.38, .46], [0, .5]].map(([u, v], i) => [...q(u * (.75 + .5 * hash(seed + i)), v), 1]);
  const d = path([...L.slice(0, n + 1), ...fr, ...L.slice(n + 1)]), S = (off, i0 = 0, i1 = n) => C.slice(i0, i1 + 1).map((p, i) => pol(p, angOf(C[Math.max(0, i + i0 - 1)], C[Math.min(n, i + i0 + 1)]) + 90, off * w));
  return { part: { d, f: K.f, in: fill([...S(-.06), ...S(-.9).reverse()], K.d, .8) + line(S(.27), ink * 1.1, K.l, { a: .2, b: .4 }) + line(S(-.05, 1), ink * .7, K.l, { a: .3, b: .6, op: .6 }) }, threads: [-.36, .1, .4].map((v, i) => { const p = q(.1, v), g = w * (.55 + .5 * hash(seed * 3 + i)); return line([p, pol(p, a + jit(seed + i, 14), g * .5), pol(p, a + jit(seed + i + 5, 30), g)], ink * .6, K.f, { a: .01, b: .6 }); }).join("") };
}
export function bandCloth(o = {}) {
  const { x = 0, y = 0, w = 60, ang = 0, swing = 0, t = 0, len = 4, lit = 0 } = o, K0 = bandCol(), K = lit ? { f: mix(K0.f, M.hideW, .16 * lit), d: K0.d, l: mix(K0.l, E.rim, .6 * lit) } : K0, ink = clamp(w * .07, 2, 7), rim = o.rim === undefined ? E.moonRim : o.rim, c = Math.cos(ang * D), s = Math.sin(ang * D), up = [x + s * .16 * w, y - c * .16 * w];
  const leg = (sg, L, seed) => { let p = [x + c * sg * .34 * w + s * .1 * w, y + s * sg * .34 * w - c * .1 * w]; const C = [up, p], n = 8; for (let i = 0; i < n; i++) { const u = (i + 1) / n, a = 90 - (swing + 3 * Math.sin(1.9 * t - u * 2 + seed)) * lerp(.55, 1.25, u) - sg * 26 * (1 - u) ** 2 + 9 * Math.sin(u * 5.5 + seed); p = pol(p, a, L * w / n); C.push(p); } return sample(C, 2); };
  const A = leg(-1, len * .72, 2), B = leg(1, len, 5), a = rag(A, w * .92, 2, { C: K, ink }), b = rag(B, w, 5, { C: K, ink }), Q = (u, v, z) => [x + (c * u - s * v) * w, y + (s * u + c * v) * w, z];
  const fold = { d: path([Q(-.78, .5), Q(-.72, -.02), Q(-.4, -.3), Q(.1, -.35), Q(.62, -.24), Q(.86, .1), Q(.84, .55), Q(.4, .42), Q(-.1, .36), Q(-.45, .55)]), f: K.f, in: line([Q(-.6, .3), Q(-.35, -.1), Q(.1, -.2), Q(.5, -.1)], ink * 1.2, K.l) + line([Q(-.3, .42), Q(-.1, .1), Q(.3, .0), Q(.66, .3)], ink * .8, K.d) + line([Q(.0, .4), Q(.2, .2), Q(.45, .4)], ink * .7, K.l, { op: .6 }) };
  const O = { w: ink, rim: rim || undefined, rx: .35, ry: -.4, rw: .25 };
  return out(a.threads + solid([a.part], O) + b.threads + solid([b.part], O) + solid([fold], O), { ends: [A.at(-1), B.at(-1)], top: up });
}
export function bandOn(o = {}) {
  const { x = 0, y = 0, w = 60, ang = 0, side = 1, t = 0, sway = 0, slide = 0 } = o, K = bandCol(), sg = side || 1, ink = clamp(w * .03, 2, 7), c = Math.cos(ang * D), s = Math.sin(ang * D), h = lerp(.17, .14, slide), ov = .53, P = (a, b, z) => [x + (c * a - s * b) * w, y + (s * a + c * b) * w, z];
  const B = [P(-h, -ov, 1), P(-h + .06, -.2), P(-h + .075, .15), P(-h, ov, 1), P(0, ov + .025), P(h, ov, 1), P(h + .08, .16), P(h + .065, -.18), P(h, -ov, 1), P(0, -ov - .025)];
  const f = (a, b, d_, wd, col, op) => line([P(a, -.5), P(a + b, -.12), P(a + b, .2), P(a + d_, .5)], ink * wd, col, { a: .2, b: .3, op }), band = solid([{ d: path(B), f: K.f, in: fill([P(.03, -.7, 1), P(.12, 0), P(.02, .7, 1), P(.5, .7, 1), P(.5, -.7, 1)], K.d, .8) + f(-h * .55, .07, .0, 1.2, K.l) + f(-h * .1, .09, -.05, .8, K.l, .6) + (slide > .3 ? f(h * .3, .02, -.1, 1, K.l, .7) : "") }], { w: ink, rim: E.moonRim, rx: .2, ry: -.35, rw: .15 });
  if (!side) return out(band, { knot: P(0, 0) });
  const k0 = P(.02, o.knot ?? .22 * sg), g = (d) => ((d % 360) + 540) % 360 - 180, outA = angOf([0, 0], [-s * sg, c * sg]);
  const end = (i) => { let p = k0; const C = [p], L = w * (i ? .44 : .56), n = 5, a0 = outA + (i ? -34 : 30); for (let j = 0; j < n; j++) { const u = (j + 1) / n; p = pol(p, a0 + g(90 + (i ? 14 : -12) - a0) * ease(u * .95) + (sway + 5 * Math.sin(2 * t + i * 2 - u * 2)) * u, L / n); C.push(p); } return rag(sample(C, 2), w * .15, 3 + i * 4, { C: K, ink: ink * .8 }); };
  const e1 = end(1), e0 = end(0), O = { w: ink * .85, rim: E.moonRim, rx: .3, ry: -.35, rw: .15 }, N = (a, b, z) => [k0[0] + (c * a - s * b) * w, k0[1] + (s * a + c * b) * w, z];
  return out(band + e1.threads + solid([e1.part], O) + e0.threads + solid([e0.part], O) + solid([{ d: path([N(-.12, -.07), N(-.02, -.11), N(.1, -.085), N(.135, .02), N(.09, .1), N(-.03, .115), N(-.125, .06)]), f: K.f, in: line([N(-.07, -.04), N(0, -.06), N(.07, -.04)], ink, K.l) + line([N(-.04, .07), N(.0, .0), N(.02, -.08)], ink * .7, K.d) }], O), { knot: k0 });
}

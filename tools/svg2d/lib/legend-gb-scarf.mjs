// THE SCARF of Nobody touches her neck: Clara's mustard one and the bride's blue one, ONE drawing. Opus, 24 Dec 2026, from key-i1-v2.
// ============================== USAGE ==============================
//   import * as SC from "./legend-gb-scarf.mjs";       GB.resetIds() + GB.mood() first, once per frame
//   SC.bow({ x, y, k, col: "yellow" | "blue", tight 0..1, open 0..1, neck: .2, rot (deg), sway (px, the tails swing), pull: [l, r] 0..1 (a hand drags that tail end down: the scarf gives), wrap: true, earth 0..1, lights })
//        x, y = the KNOT, k = width of the bow in px (GP.VIEWS[..].bow). neck = half width of the neck in k (.2 for GP's coffin / front / neck views).
//        -> { svg = back + front, back (the cloth behind the neck: draw BEFORE the neck), front, at: { knot, endL, endR, loopL, loopR } }    endL / endR = the middle of the lower edge of a tail: a pulling hand sits there.
//        tight   0 = soft, just laid; 1 = pulled hard: small knot, long creases, loops stand up. Two pulls (shots 2, 15) = tight 0 -> .6 -> 1 with a little back between.
//        open    0 -> .36 the loop at SCREEN LEFT is drawn into the knot (its tail gets longer: at.endL moves down), .32 -> .68 the other one, .66 -> 1 the knot is gone, the two ends slide apart, the cloth runs round the neck to SCREEN RIGHT and falls (1 = out of the picture, returns "").
//   SC.band({ at: (s, v) => [x, y], s0, s1, k (px per head height), col, wide 1, bend 0..1 + side 1 | -1 + base [x, y] (px, foot of the neck): the neck hangs over to one side, lights })      the scarf round a tube seen FROM BEHIND: at(s, v) = the neck's own frame (s 0 base .. 1 head, v -1..1 across). clara-back does this for you.
//   SC.collar({ x, y, k, w, h, col })  the same band as a plain ring, no tube needed (x, y middle, w half width px, h height px): people seen from behind
//   SC.cloth({ mode: "lie" | "heap" | "hang" | "fall", x, y, k, col, u 0..1, t, earth 0..1, lights })   -> { svg, at: { mid, fist, endL, endR } }
//        "lie"   on a sheet, crumpled, earth in the folds (27; x, y = middle, k = width px)      "hang"  out of a fist (x, y = the fist, k = length px; sway by t) (28-30)
//        "heap"  the bow that slid off her, lying on the sheet: svg + over (knot and front roll: draw over or under a hand that grabs into it); u 0..1 gathers the cloth to the point into: [x, y] (in k from the middle) (27)
//        "fall"  u 0 = just let go, 1 = lying in folds; x, y = where it STARTS; it opens and turns in the air (you move y yourself) (23, 30)
// at(s, v), rims and the flowers work on every piece, so nothing is stuck on: the pattern bends with the cloth.
// ===================================================================
import * as GB from "./legend-gb-look.mjs";
import { M, INK, mix, lerp, clamp, uid, rnd, sm, D2R, add, lp, curve, poly, fill, line, clip, shape, ink, spl, taper, f1, wrap } from "./folklore/cast/clara-ink.mjs";
export const cols = (c) => (c === "blue" ? { b: M.blu, s: M.bluS, l: M.bluL, d: M.bluD, f: M.bluF } : { b: M.yel, s: M.yelS, l: M.yelL, d: M.yelD, f: M.yelF });
const LWb = (k) => Math.max(3.5, k * 0.0105);
// a piece of cloth between two edges (point lists of equal meaning): at(u 0..1 along, v 0..1 across)
const piece = (a, b, n = 11) => { const A = spl(a), B = spl(b), at = (u, v) => lp(A(u), B(u), v), us = Array.from({ length: n }, (_, i) => i / (n - 1)); return { at, d: curve([...us.map(A), ...us.map(B).reverse()], true, 0.15) }; };
// a flower with five petals, bent by the cloth
export function flower(at, u, v, r, rot = 0) {
  const c = at(u, v), e = 0.012, ux = at(u + e, v), vx = at(u, v + e), nu = Math.hypot(ux[0] - c[0], ux[1] - c[1]) || 1, nv = Math.hypot(vx[0] - c[0], vx[1] - c[1]) || 1, U = [(ux[0] - c[0]) / nu, (ux[1] - c[1]) / nu], V = [(vx[0] - c[0]) / nv, (vx[1] - c[1]) / nv];
  const q = (a, l) => add(add(c, U, Math.cos(a) * l * r), V, Math.sin(a) * l * r); let d = "";
  for (let i = 0; i < 5; i++) { const a = rot + i * 1.2566; d += `M${f1(q(a, .2)[0])} ${f1(q(a, .2)[1])}`; for (const [x, y] of [[-.55, 1], [.0, 1.12], [.55, 1], [0, .2]]) { const p = q(a + x * (y > .5 ? .72 : 0), y); d += `L${f1(p[0])} ${f1(p[1])}`; } d += "Z"; }
  return { d, c };
}
function pattern(at, list, C, r) { // [u, v, size, sprig?]
  let fl = "", dots = "", st = "", lv = "";
  for (const [u, v, s = 1, sp = 0] of list) {
    const F = flower(at, u, v, r * s, u * 9 + v * 5); fl += F.d; dots += `<circle cx="${f1(F.c[0])}" cy="${f1(F.c[1])}" r="${f1(r * s * .26)}" fill="${C.s}"/>`;
    if (sp) { const e = [0, 1, 2, 3, 4].map((i) => at(u + sp * (.07 + i * .05), v + .1 * Math.sin(i * .9))); st += curve(e); for (let i = 1; i < 5; i++) { const p = e[i], q = e[i - 1], l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, t = [(p[0] - q[0]) / l, (p[1] - q[1]) / l], g = i % 2 ? 1 : -1, z = add(add(p, t, r * .55), [-t[1] * g, t[0] * g], r * .62), m = add(add(p, t, r * .5), [-t[1] * g, t[0] * g], r * .1); lv += poly([p, m, z]); } }
  }
  return line(st, r * .16, C.f, .85) + fill(lv, C.f, .85) + line(fl, r * .22, C.f) + fill(fl, C.f) + dots;
}
const stain = (at, list, r) => list.map(([u, v, s], i) => { const c = at(u, v), p = Array.from({ length: 9 }, (_, j) => { const a = j * .698, q = r * s * (.6 + .7 * rnd(i, j)); return [c[0] + Math.cos(a) * q * 1.5, c[1] + Math.sin(a) * q * .8]; }); return fill(curve(p, true), M.earthy, .62) + [0, 1, 2, 3, 4].map((j) => { const z = [c[0] + (rnd(j, i) - .5) * r * 5, c[1] + (rnd(i, j + 9) - .5) * r * 3]; return `<circle cx="${f1(z[0])}" cy="${f1(z[1])}" r="${f1(r * (.1 + .16 * rnd(j, i + 4)))}" fill="${M.earthD}"/>`; }).join(""); }).join("");
const lightsOf = (L, k) => (L ?? []).map((l) => ({ d: [-l.from[0] * k * .012, -l.from[1] * k * .012], col: l.col, a: (l.a ?? .8) * .8 }));
const seam = (at, C, w, v0 = .055, u1 = 1) => { const q = (v) => curve(Array.from({ length: 9 }, (_, i) => at(i / 8 * u1, v))); return line(q(v0) + q(1 - v0), w, C.l, .8); };
const fold = (at, u0, v0, u1, v1, w, bow = .04) => { const n = 6, p = Array.from({ length: n + 1 }, (_, i) => { const q = i / n; return at(lerp(u0, u1, q), lerp(v0, v1, q) + bow * Math.sin(q * Math.PI)); }); return taper(p, [w, w * .7, w * .1]); };

export function bow(o = {}) {
  const { x = 540, y = 1240, k = 520, tight = .7, open = 0, neck = .2, sway = 0, pull = [0, 0], earth = 0 } = o, C = cols(o.col ?? "yellow"), ro = (o.rot ?? 0) * D2R, cr = Math.cos(ro), sr = Math.sin(ro), rims = lightsOf(o.lights, k);
  if (open >= .999) return { svg: "", back: "", front: "", at: { knot: [x, y], endL: [x, y + 2 * k], endR: [x, y + 2 * k], loopL: [x, y], loopR: [x, y] } };
  const oL = sm(0, .36, open), oR = sm(.32, .68, open), o3 = clamp((open - .64) / .36), part = sm(0, .5, o3), slide = sm(.32, .8, o3), away = clamp((o3 - .55) / .45) ** 2 * 2.3, drop = 0, T = clamp(tight);
  const S = (p) => { const a = p[0] * k, b = p[1] * k; return [x + a * cr - b * sr, y + a * sr + b * cr]; }, Q = (l) => l.map(S), lw = LWb(k);
  // the ring round the neck
  const nw = neck, sag = part * .06, top = -.27, slack = (1 - T) * .012;
  const ring = piece(Q([[-nw * 1.02, top - .02], [-nw * .6, top + .055 + slack], [0, top + .085 + slack], [nw * .6, top + .055 + slack], [nw * 1.02, top - .02]]), Q([[-nw * 1.13, top + .1], [-nw * .7, -.05 + sag], [0, .035 + sag], [nw * .7, -.05 + sag], [nw * 1.13, top + .1]]));
  let back = "", front = "", ringS = "";
  if (o.wrap !== false) {
    const bk = curve(Q([[-nw * 1.02, top - .01], [-nw * .5, top - .075], [nw * .5, top - .075], [nw * 1.02, top - .01], [nw * .5, top + .06], [-nw * .5, top + .06]]), true);
    back = shape(bk, { col: C.d, w: lw * .8, seed: 3 });
    const f = [[.02, .25, .5, .62], [.06, .62, .5, .86], [.98, .2, .52, .5], [.95, .6, .5, .78], [.15, .1, .42, .34]].map(([a, b, c, d], i) => fill(fold(ring.at, a, b, c, d, k * .011, .06), C.s, .95) + line(curve([ring.at(a, b), ring.at((a + c) / 2, (b + d) / 2 + .05), ring.at(c, d)]), lw * .4, C.d)).join("");
    const ra = 1 - sm(.0, .14, o3); if (ra > .01) ringS = `<g${ra < 1 ? ` opacity="${f1(ra * 10) / 10}"` : ""}>` + shape(ring.d, { col: C.b, w: lw, seed: 5, rims, inner: pattern(ring.at, [[.2, .5, .8], [.8, .45, .85], [.36, .15, .6], [.64, .18, .6]], C, k * .02) + f + line(curve(Array.from({ length: 7 }, (_, i) => ring.at(i / 6, .07))), k * .007, C.l, .9) }) + "</g>";
    if (o3 > .72) back = away > .25 ? "" : `<g transform="translate(${f1(nw * k * 2.2 * sm(.72, .9, o3))} 0)" opacity="${f1((1 - sm(.74, .88, o3)) * 10) / 10}">${back}</g>`;
  }
  // tails: side -1 = screen left
  const ends = {}, tail = (sd) => {
    const op = sd < 0 ? oL : oR, q = sd < 0 ? 1 - slide : 1 + .25 * slide, L = (.66 + .34 * op) * (1 + .12 * (pull[sd < 0 ? 0 : 1] ?? 0)), sw = sway / k, sp = sd * (.2 - .06 * op - .1 * part), gx = lerp(sd * .03, sd * nw * 1.12, part), gy = lerp(.02, .1, part), dy = sd > 0 ? away : 0, thin = sm(0, .34, q);
    if (q < .02 || dy > 2.2) { ends[sd < 0 ? "endL" : "endR"] = S([sd * nw, -.2 + dy]); return ""; }
    let c = [[gx, gy], [gx + sp * .42 + sw * .1, gy + L * .3], [gx + sp * .8 + sw * .45, gy + L * .66], [gx + sp * (1.04) + sw, gy + L]], w = [.035, .075, .1, .118].map((v) => v * (1 - .12 * op));
    if (o3 > 0) { const e = [sd * nw * 1.0, -.27]; c = [e, lp(e, c[0], .55), ...c].map((p) => [p[0] + (sd > 0 ? .1 * away : 0), lerp(-.24, p[1], q) + dy]); w = [.012, .046, .035 + .03 * part, ...w.slice(1)].map((v) => v * thin); }
    const N = c.length - 1, E1 = c.map((p, i) => [p[0] - w[i], p[1] + (i === N ? (sd < 0 ? .03 : -.035) : -.01 * sd * Math.min(i, 2))]), E2 = c.map((p, i) => [p[0] + w[i], p[1] + (i === N ? (sd < 0 ? -.035 : .03) : .01 * sd * Math.min(i, 2))]), R = piece(Q(E1), Q(E2), 11), at = R.at;
    ends[sd < 0 ? "endL" : "endR"] = at(1, .5);
    const shade = curve([at(0, sd < 0 ? 1 : 0), at(.35, sd < 0 ? .52 : .48), at(.7, sd < 0 ? .72 : .28), at(1.0, sd < 0 ? .8 : .2), at(1, sd < 0 ? 1.1 : -.1), at(.5, sd < 0 ? 1.1 : -.1)], true);
    let fr = ""; for (let i = 0; i <= 12; i++) { const a = at(1, i / 12), b = at(.96, i / 12), l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; fr += `M${f1(a[0])} ${f1(a[1])}L${f1(a[0] + (a[0] - b[0]) / l * k * thin * (.028 + .01 * rnd(i, sd)))} ${f1(a[1] + (a[1] - b[1]) / l * k * thin * (.028 + .01 * rnd(i, sd)))}`; }
    const crease = [[0, .3, .5, .42], [0, .6, .38, .62], [.02, .75, .62, .8], [.05, .2, .3, .14]].slice(0, 2 + Math.round(T * 2)).map(([a, b, c2, d]) => fill(fold(at, a, b, c2, d, k * .012, .03), C.s) + line(curve([at(a, b), at((a + c2) / 2, (b + d) / 2 + .03), at(c2, d)]), lw * .42, C.d)).join("");
    return line(fr, k * .013, INK) + line(fr, k * .006, C.b) + shape(R.d, { col: C.b, w: lw, seed: 11 + sd, rims, inner: fill(shade, C.s, .85) + pattern(at, [[.3, sd < 0 ? .36 : .62, .7], [.55, sd < 0 ? .34 : .66, 1.25, .8], [.83, sd < 0 ? .62 : .4, .85], [.92, sd < 0 ? .2 : .8, .7]], C, k * .031) + crease + seam(at, C, k * .006, .06) + line(curve([at(.955, .03), at(.955, .5), at(.955, .97)]), k * .006, C.l, .8) + (earth ? stain(at, [[.8, .3, 1], [.45, .7, .6]], k * .035 * earth) : "") });
  };
  const loop = (sd) => {
    const op = sd < 0 ? oL : oR; if (op > .985) return "";
    const z = 1 - op, up = .02 * T + (sd < 0 ? .012 : -.004), W = .5 * (z ** .8), H = (.2 + .012 * T) * (.35 + .65 * z), pin = .032 - .008 * T, hx = (p, q) => [sd * lerp(.03, W, p), q * H - up * p * 2];
    const topE = [[sd * .03, -pin], hx(.28, -.62), hx(.62, -1.0), hx(.9, -.98), hx(1.0, -.7), hx(1.0, 0)], botE = [[sd * .03, pin], hx(.3, .6), hx(.6, .9), hx(.86, 1.02), hx(.98, .72), hx(1.0, 0)], R = piece(Q(topE), Q(botE), 13), at = R.at;
    ends[sd < 0 ? "loopL" : "loopR"] = at(.8, .5);
    // the opening of the loop: the dark inside at the lower outer edge
    const mouth = curve(Q([hx(.97, .5), hx(.86, 1.05), hx(.6, .93), hx(.36, .72), hx(.55, .7), hx(.78, .66)]), true), belly = curve([at(0, .55), at(.3, .62), at(.6, .66), at(.86, .74), at(1, 1), at(.6, 1.15), at(0, 1.1)], true);
    const cr = [[0, .18, .52, .2], [0, .4, .68, .42], [0, .6, .5, .6], [0, .78, .4, .8], [0, .3, .34, .3], [.0, .5, .3, .5]].slice(0, 3 + Math.round(T * 3)).map(([a, b, c, d]) => { const c2 = c * (.62 + .4 * T); return fill(fold(at, a, b, c2, d, k * .015, sd * .02), C.s) + line(curve([at(a, b), at((a + c2) / 2, (b + d) / 2 + .03), at(c2, d)]), lw * .5, C.d); }).join("");
    const hi = [[.3, .12, .8, .1], [.42, .5, .86, .5]].map(([a, b, c, d]) => fill(fold(at, c, d, a, b, k * .008, -.03), C.l, .9)).join("");
    return shape(R.d, { col: C.b, w: lw, seed: 21 + sd, rims, inner: fill(belly, C.s, .75) + hi + pattern(at, [[.46, .42, 1.3, -.42], [.68, .24, .8], [.7, .62, .85], [.3, .26, .55], [.34, .74, .55]], C, k * .03 * (.5 + .5 * z)) + cr + seam(at, C, k * .006, .06, .93) + fill(mouth, C.d) + line(curve(Q([hx(.97, .5), hx(.78, .66), hx(.55, .7), hx(.36, .72)])), lw * .7) });
  };
  front += tail(1) + tail(-1) + ringS + loop(1) + loop(-1);
  // the knot
  const kz = 1 - sm(0, .34, o3), kr = (.078 - .016 * T) * (1 - .14 * (oL + oR) * .5) * kz;
  if (kr > .008) {
    const kn = Q([[-kr * .95, -kr * .85], [0, -kr * 1.08], [kr * .95, -kr * .85], [kr * 1.1, 0], [kr * .9, kr * .95], [0, kr * 1.16], [-kr * .9, kr * .95], [-kr * 1.1, 0]].map(([a, b]) => [a, b + drop])), g = (a, b) => S([a * kr, b * kr + drop]);
    front += shape(curve(kn, true, .19), { col: C.b, w: lw, seed: 31, rims, inner: fill(curve([g(.2, -1.2), g(.35, 0), g(.1, 1.3), g(1.4, 1.2), g(1.4, -1)], true), C.s) + [[-.55, .15], [-.1, .1], [.35, -.05], [.68, -.12]].map(([a, b]) => line(curve([g(a, -.95), g(a + b, 0), g(a * .9, 1)]), lw * .55, C.d)).join("") + fill(curve([g(-.8, -.6), g(-.45, -.75), g(-.5, .3), g(-.82, .3)], true), C.l, .9) });
  }
  return { svg: wrap(back + front), back: wrap(back), front: wrap(front), at: { knot: S([0, drop]), ...{ loopL: S([0, 0]), loopR: S([0, 0]) }, ...ends } };
}

export function band(o) {
  const { at, s0 = .1, s1 = .72, k } = o, C = cols(o.col ?? "yellow"), lw = Math.max(3.5, k * .019), rims = (o.lights ?? []).map((l) => ({ d: [-l.from[0] * k * .018, -l.from[1] * k * .018], col: l.col, a: (l.a ?? .8) * .85 }));
  // bend 0..1: from a ring round a straight neck to a cloth that lies round a bent one: high on the outer side of the bend (side 1 = screen right), low and gathered on the inner side
  const bd = clamp(o.bend ?? 0), sd = o.side ?? 1, b0 = o.base ?? at(0, 0), ed = (l) => spl(l.map(([a, b]) => [b0[0] + a * sd * k, b0[1] + b * k])), LO = ed([[.3, -.02], [.23, .13], [.02, .27], [-.25, .39], [-.47, .38]]), HI = ed([[.25, -.24], [.12, -.44], [-.08, -.52], [-.3, -.34], [-.47, -.02]]);
  const G = (u, v) => {
    const w = v * 2 - 1, bl = (o.wide ?? 1) * (1.17 + .16 * Math.sin(Math.PI * u) + .1 * (1 - u) + .025 * Math.sin(u * 11)) * (1 - .14 * (2 * u - 1) ** 4), p = at(lerp(s0, s1, u) - lerp(.17, .05, u) * (1 - w * w) - (w > 0 ? .03 : 0) * w, w * bl); if (bd < .01) return p;
    const c = 1 - (w * sd + 1) / 2; return lp(p, lp(LO(c), HI(c), u), bd);
  };
  const n = 9, pts = [...Array.from({ length: n }, (_, i) => G(i / (n - 1), 0)), ...[.2, .4, .6, .8].map((v) => G(1, v)), ...Array.from({ length: n }, (_, i) => G(1 - i / (n - 1), 1)), ...[.8, .6, .4, .2].map((v) => G(0, v))], d = curve(pts, true);
  const FB = [[.93, .82, .62], [.7, .55, .5], [.46, .3, .4], [.22, .1, .3], [.82, .7, .56]], F = [[.2, 0, .5, 1], [.44, 0, .3, .8], [.62, .02, .82, 1], [.84, 0, .72, .7], [.05, .1, .22, .95]].map(([a, b, c, e], i) => { const [u0, um, u1] = FB[i], p = Array.from({ length: 7 }, (_, j) => { const z = j / 6, A = [lerp(a, c, z) - .07 * Math.sin(Math.PI * z), lerp(b, e, z)], v = lerp(.99, i === 4 ? .5 : .06, z), uB = (1 - z) ** 2 * u0 + 2 * z * (1 - z) * um + z * z * u1, B = [uB, sd > 0 ? v : 1 - v]; return G(lerp(A[0], B[0], bd), lerp(A[1], B[1], bd)); }); return fill(taper(p, [k * .008, k * .034, k * .022, k * .003].map((v) => v * lerp(1, i === 4 ? .1 : .7, bd))), C.s) + line(curve(p), lw * .5, C.d, i === 4 ? 1 - bd : 1); }).join("");
  const PB = [[.32, .62], [.6, .72], [.8, .6], [.16, .84], [.44, .86], [.72, .9], [.9, .82], [.1, .55]];
  const shade = curve([G(0, .62), G(.5, .7), G(1, .74), G(1, 1.1), G(.5, 1.15), G(0, 1.1)], true);
  return wrap(shape(d, { col: C.b, w: lw, seed: 7, rims, inner: fill(shade, C.s, .8) + pattern(G, [[.2, .22, .9], [.34, .6, 1], [.62, .3, 1.05], [.75, .74, .85], [.9, .32, .7], [.1, .74, .75], [.52, .9, .7], [.86, .06, .6]].map(([u, v, z], i) => [lerp(u, PB[i][0], bd), lerp(v, sd > 0 ? PB[i][1] : 1 - PB[i][1], bd), z]), C, k * .052) + F + line(curve(Array.from({ length: 7 }, (_, i) => G(.93, i / 6))), k * .012, C.l, .9) + line(curve(Array.from({ length: 7 }, (_, i) => G(.06, i / 6))), k * .01, C.l, .8) }));
}
export const collar = ({ x, y, k, w, h, ...o }) => band({ k, s0: 0, s1: 1, at: (s, v) => [x + v * w / 1.2, y + h / 2 - s * h - h * .1 * v * v], ...o });

export function cloth(o = {}) {
  const { mode = "lie", x = 540, y = 1080, k = 620, u = 0, t = 0, earth = mode === "lie" ? 1 : .4 } = o, C = cols(o.col ?? "yellow"), lw = mode === "hang" ? Math.max(3.5, k * .012) : LWb(k), rims = lightsOf(o.lights, k), gr = o.into ?? [0, 0], gg = mode === "heap" ? u : 0, S = (p) => { const e = .5 * gg * Math.exp(-((p[0] - gr[0]) ** 2 + (p[1] - gr[1]) ** 2) / .1) + .08 * gg; return [x + lerp(p[0], gr[0], e) * k, y + lerp(p[1], gr[1], e) * k]; }, Q = (l) => l.map(S);
  const strip = (c, w, seed, o2 = {}) => { // a strip with folds along its length
    const sp = spl(Q(c)), n = 14, pts = Array.from({ length: n + 1 }, (_, i) => sp(i / n)), at = (a, v) => { const e = .01, p = sp(a), q = sp(Math.min(1, a + e)), r = sp(Math.max(0, a - e)), l = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, ww = lerp(...[0, 1].map((j) => { const z = clamp(a) * (w.length - 1), i = Math.min(w.length - 2, Math.floor(z)); return w[i + j]; }), (() => { const z = clamp(a) * (w.length - 1); return z - Math.min(w.length - 2, Math.floor(z)); })()) * k; return [p[0] - (q[1] - r[1]) / l * ww * (v * 2 - 1), p[1] + (q[0] - r[0]) / l * ww * (v * 2 - 1)]; };
    void pts; const us = Array.from({ length: 13 }, (_, i) => i / 12), wv = (a, sd) => 1 + .1 * Math.sin(a * 13 + seed + sd), d = curve([...us.map((a) => at(a, .5 - .5 * wv(a, 0))), ...us.map((a) => at(a, .5 + .5 * wv(a, 2))).reverse()], true, .15);
    let fr = ""; for (const e of o2.fringe ?? [1]) for (let i = 0; i <= 11; i++) { const a = at(e, i / 11), b = at(e ? .95 : .05, i / 11), l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, L = k * .03 * (.8 + .4 * rnd(i, seed)); fr += `M${f1(a[0])} ${f1(a[1])}l${f1((a[0] - b[0]) / l * L)} ${f1((a[1] - b[1]) / l * L)}`; }
    const F = [.22, .52, .8].map((v, i) => { const p = us.map((a) => at(a, v + .09 * Math.sin(a * 7 + seed + i * 2))); return fill(taper(p, [k * .004, k * .02, k * .009, k * .022, k * .004]), C.s, .92) + line(curve(p), lw * .45, C.d); }).join("");
    const fl = Array.from({ length: o2.fl ?? 8 }, (_, i) => [.08 + i * .86 / ((o2.fl ?? 8) - 1), .3 + .42 * ((i * 2 + seed) % 3) / 2, .75 + .4 * rnd(i, seed)]);
    return { at, d, svg: line(fr, k * .013, INK) + line(fr, k * .006, C.b) + shape(d, { col: C.b, w: lw, seed, rims, inner: fill(curve([...us.map((a) => at(a, .66 + .12 * Math.sin(a * 9 + seed))), ...us.map((a) => at(a, 1.2)).reverse()], true), C.s, .85) + pattern(at, fl, C, k * .027) + F + seam(at, C, k * .006, .06) + (earth ? stain(at, o2.st ?? [[.3, .4, 1], [.7, .6, .8]], k * .036 * earth) : "") }) };
  };
  if (mode === "hang") {
    const sw = .05 * Math.sin(t * 1.7) + (o.sway ?? 0) / k, a = strip([[-.01, -.02], [-.06 + sw * .2, .25], [-.075 + sw * .6, .6], [-.12 + sw, .94]], [.035, .07, .085, .1], 2, { fl: 6 }), b = strip([[.02, -.02], [.05 + sw * .3, .22], [.09 + sw * .7, .5], [.1 + sw * 1.2, .78]], [.035, .065, .085, .095], 5, { fl: 5, st: [[.8, .4, .8]] });
    const tuft = curve(Q([[-.045, 0], [-.06, -.07], [-.01, -.1], [.045, -.08], [.05, 0]]), true);
    return { svg: wrap(b.svg + a.svg + shape(tuft, { col: C.b, w: lw, seed: 9, rims, inner: fill(curve(Q([[.01, .02], [.02, -.12], [.1, -.1], [.1, .02]]), true), C.s) })), at: { fist: [x, y], mid: a.at(.5, .5), endL: a.at(1, .5), endR: b.at(1, .5) } };
  }
  if (mode === "heap") {   // the bow that slid off her: a loose knot, one loop still half open, one fallen flat, two ends. A lobe = a closed outline whose folds and flowers all run to its root
    const fan = (P, v) => { const q = clamp(v) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)); return lp(P[i], P[i + 1], q - i); }, lobe = (root, P, seed, o2 = {}) => { const at = (a, v) => { const e = fan(P, .06 + .88 * v), p = lp(root, e, a); return S([p[0] + .012 * Math.sin(a * 9 + v * 7 + seed), p[1] + .012 * Math.cos(a * 8 + v * 9 + seed)]); };
      const folds = (o2.folds ?? [.18, .38, .6, .82]).map((v, i) => { const e = .74 + .24 * rnd(i, seed), q = [.02, .3, .6, 1].map((a) => at(a * e, v + .05 * Math.sin(a * 5 + i * 2 + seed))); return fill(taper(q, [k * .022, k * .032, k * .02, k * .003]), C.s) + fill(taper(q.map((w) => [w[0] + k * .003, w[1] + k * .004]), [k * .012, k * .012, k * .007, k * .001]), C.d) + line(curve(q.map((w) => [w[0] - k * .012, w[1] - k * .015])), k * .008, C.l, .8); }).join("");
      return fill(curve(Q(P.map(([a, b]) => [a + .012, b + .034])), true), INK, .28) + shape(curve(Q(P), true), { col: C.b, w: lw, seed, rims, inner: (o2.shade ? fill(curve(Q(o2.shade), true), C.s, .95) : "") + pattern(at, o2.fl ?? [], C, k * .03) + folds + (o2.inner ?? "") + (earth && o2.st ? stain(at, o2.st, k * .034 * earth) : "") }); };
    const crease = (P, w = 1) => { const q = Q(P); return fill(taper(q, [k * .003, k * .024 * w, k * .018 * w, k * .003]), C.s) + fill(taper(q, [k * .002, k * .01 * w, k * .008 * w, k * .001]), C.d) + line(curve(q.map((e) => [e[0] - k * .01, e[1] - k * .016])), k * .008, C.l, .75); };
    const tL = strip([[-.04, .04], [-.2, .1], [-.34, .08], [-.5, .19]], [.07, .1, .105, .12], 4, { fl: 6, st: [[.55, .5, 1], [.8, .4, .8]] }), tR = strip([[.04, .06], [.2, .17], [.34, .2], [.5, .13]], [.07, .1, .1, .125], 7, { fl: 6, st: [[.5, .5, 1.1]] });
    const L = [[-.03, .02], [-.1, -.1], [-.19, -.14], [-.27, -.19], [-.33, -.15], [-.42, -.15], [-.46, -.06], [-.41, -.02], [-.39, .045], [-.27, .035], [-.17, .07], [-.06, .06]], R = [[-.01, -.04], [.04, -.17], [.1, -.265], [.2, -.305], [.3, -.285], [.385, -.31], [.435, -.22], [.405, -.15], [.43, -.07], [.33, -.03], [.22, .03], [.12, .03], [.04, .05]], hole = [[.065, -.13], [.12, -.225], [.21, -.262], [.3, -.245], [.38, -.265], [.385, -.225], [.3, -.18], [.2, -.165], [.13, -.1]];
    const lL = lobe([-.02, .0], L, 3, { shade: [[-.46, -.05], [-.3, -.02], [-.1, .0], [0, .1], [-.3, .12]], fl: [[.55, .3, 1], [.8, .5, 1.1], [.5, .72, .8], [.86, .16, .8], [.85, .8, .8]], st: [[.7, .62, 1.1], [.5, .3, .6]], folds: [.2, .44, .66, .86] });
    const inn = fill(curve(Q(hole), true), C.s) + fill(curve(Q([[.05, -.12], [.11, -.24], [.17, -.26], [.2, -.22], [.27, -.225], [.36, -.23], [.3, -.16], [.1, -.06]]), true), mix(C.d, INK, .4)) + crease([[.17, -.17], [.22, -.2], [.27, -.225], [.33, -.24]], .5) + line(curve(Q(hole), true), lw * .7, INK);
    const lR = lobe([.0, .0], R, 6, { shade: [[.44, -.2], [.4, -.1], [.26, .0], [.08, .01], [0, .08], [.3, .1], [.5, -.05]], fl: [[.88, .6, .9], [.6, .74, .9], [.86, .78, .9], [.55, .92, .7]], st: [[.72, .66, .9]], folds: [.56, .67, .78, .9], inner: inn });
    const roll = lobe([.0, -.02], [[-.09, -.02], [-.17, .0], [-.25, .04], [-.29, .11], [-.22, .13], [-.17, .185], [-.08, .15], [-.01, .17], [.06, .21], [.13, .165], [.21, .175], [.24, .1], [.16, .04], [.06, -.02]], 8, { shade: [[-.28, .12], [-.1, .11], [.05, .135], [.24, .1], [.2, .24], [-.24, .24]], fl: [[.78, .24, .9], [.72, .52, .9], [.8, .8, .8]], st: [[.85, .38, 1.1], [.6, .66, .7]], folds: [.16, .36, .58, .8] });
    const kn = lobe([.0, .0], [[-.085, -.045], [-.05, -.09], [.01, -.07], [.055, -.085], [.09, -.03], [.07, .02], [.078, .07], [.0, .085], [-.06, .062], [-.1, .01]], 5, { shade: [[-.1, .03], [.03, .03], [.07, -.06], [.12, .06], [0, .12]], folds: [], inner: crease([[-.07, -.03], [-.02, -.005], [.03, .0], [.075, -.02]], .7) + crease([[-.075, .03], [-.02, .045], [.03, .045], [.07, .03]], .6) });
    let cr = ""; for (let i = 0; i < 30; i++) { const p = S([(rnd(i, 3) - .5) * 1.12, .04 + .27 * rnd(i, 8)]); cr += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(k * (.003 + .006 * rnd(i, 5)))}" fill="${M.earthD}"/>`; }
    const sh = curve(Q([[-.55, .2], [-.4, .3], [-.1, .25], [.2, .3], [.54, .24], [.58, .1], [.46, -.08], [-.45, .0]]), true);
    return { svg: wrap((gg < 1 ? fill(sh, M.linenS, .9 * (1 - gg)) : "") + (earth && gg < .3 ? cr : "") + tL.svg + tR.svg + lL + lR), over: wrap(roll + kn), at: { mid: S([0, 0]), fist: S(gr), endL: tL.at(1, .5), endR: tR.at(1, .5) } };
  }
  const L1 = [[-.48, .1], [-.34, .0], [-.2, -.08], [-.04, -.04], [.1, .05], [.26, .03], [.47, -.09]], L2 = [[-.36, -.14], [-.2, .0], [-.02, .12], [.18, .1], [.38, .16]];
  if (mode === "fall") {
    const q = sm(.35, 1, u), A = [[-.3, .55], [-.27, .22], [-.13, -.08], [0, -.17], [.13, -.06], [.24, .2], [.33, .44]], r = Math.sin(u * 5 + .6) * .16 * (1 - q), pts = A.map((p, i) => { const f = [p[0] + r * p[1] + .03 * Math.sin(i * 1.7 + u * 9) * (1 - q), p[1] - r * p[0] + .03 * Math.cos(i * 2.1 + u * 8) * (1 - q)]; return lp(f, L1[i], q); });
    const s = strip(pts, [.085, .075, .07, .075, .07, .075, .09], 4, { fringe: [0, 1], fl: 9 }); return { svg: wrap(s.svg), at: { mid: s.at(.5, .5), fist: s.at(.5, .5), endL: s.at(0, .5), endR: s.at(1, .5) } };
  }
  const under = strip(L2, [.09, .075, .085, .07, .09], 3, { fringe: [0, 1], fl: 6, st: [[.4, .4, .9]] }), over = strip(L1, [.11, .09, .1, .075, .095, .09, .115], 4, { fringe: [0, 1], fl: 10, st: [[.22, .5, 1], [.52, .5, 1.1], [.82, .4, .8]] });
  const sh = curve(Q([[-.52, .16], [-.3, .24], [0, .22], [.3, .25], [.54, .14], [.3, .02], [-.3, .02]]), true); let cr = ""; for (let i = 0; i < 26; i++) { const p = S([(rnd(i, 3) - .5) * 1.1, .02 + .27 * rnd(i, 8)]); cr += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(k * (.003 + .006 * rnd(i, 5)))}" fill="${M.earthD}"/>`; }
  return { svg: wrap(fill(sh, M.linenS, .9) + under.svg + over.svg + (earth ? cr : "")), at: { mid: over.at(.5, .5), fist: over.at(.45, .5), endL: over.at(0, .5), endR: over.at(1, .5) } };
}
void uid; void GB; void ink; void clip;

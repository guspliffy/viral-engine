// THE WHITE LADY'S BODY (A1, 23 Dec 2026): arms of twisted root, her simple wooden hands, the bark under the curtain, the scrap of white dress. Usage: header of bd-lady.mjs (scenes import from there).
//   hand(w, ang, len, o) -> list of strands for tie()       w = wrist px, ang = screen degrees the fingers run (90 = down), len = wrist to fingertip px, o { side: -1 | 1 (which side the thumb is, seen along the fingers), bend (deg the fingers turn on their way), spread, g 0..1 grown, t, seed, tone, rim }
//   arm(pts, w0, w1, o) -> list of strands: a core with two roots wound round it and small rootlets
// ONE silhouette, a clear thumb, three long tapered root fingers that split into hairs. No knuckles, nails, joints.
import * as BD from "../../legend-bd-look.mjs";
import { strand, tie, lay, setCull, cr, poly, spl, feel, creepAt } from "./bd-lady-roots.mjs";
import { ladyHead } from "./bd-lady.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, clamp, lerp, hash, mix, uid } = BD, D = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
const off = (p, a, l) => [p[0] + Math.cos(a * D) * l, p[1] + Math.sin(a * D) * l];
export function hand(w, ang, len, o = {}) {
  const { side = 1, bend = 10, spread = 1, g = 1, t = 0, seed = 1, tone = "hand", rim, thumb = 1, lod = 1 } = o, L = [], st = { tone, ik: Math.max(1.8, len * .017), seed, L: [-.6, -.8] }, c = off(w, ang, len * .2), e = off(w, ang + bend * .2, len * .4);
  L.push(strand([...(o.from ? [[lerp(w[0], o.from[0], .4), lerp(w[1], o.from[1], .4)]] : [off(w, ang, -len * .14)]), w, c, e], { ...st, w0: len * .2, w1: len * .42, n: 9, knots: 0, cap: 1, seed, rim, grain: lod > 1 ? 2 : 0 }));
  [-1, 0, 1].forEach((i) => {
    const b = off(off(w, ang + bend * .2, len * (.35 - .03 * Math.abs(i))), ang + 90, i * len * .14 * -side), l = len * [.7, .78, .62][i + 1] * g, a = ang - i * 17 * spread * side - bend * .2, b1 = off(b, a, l * .32), b2 = off(b1, a + bend * .9 + i * 9 * spread * side, l * .34), p = [b, b1, b2, off(b2, a + bend * 2 + i * 14 * spread * side, l * .4)], q = feel(p, t, seed + i * 3, len * .012);
    L.push(strand(q, { ...st, w0: len * .165, w1: len * .016, pow: .9, n: lod > 0 ? 10 : 7, knots: 0, seed: seed + i + 5, rim: rim && i === (rim.at ?? 0) ? rim : null }));
    const C = spl(q), a2 = a + bend * 1.6 + i * 10 * spread * side; [[.7, -1, .24], [.84, 1, .17]].slice(0, lod > 0 ? 2 : 1).forEach(([s, sg, z], j) => { const h = C.at(C.L * s), m = off(h, a2 + sg * 26, len * z * .5); L.push(strand([h, m, off(m, a2 + bend * .6 + sg * 6, len * z * .6)], { ...st, w0: len * .035, w1: len * .008, g: creepAt(t, seed + i * 5 + j * 3, .5, 1, .25), n: 5, knots: 0, hi: false, ik: st.ik * .7, seed: seed + i * 7 + j })); });
  });
  if (thumb) { const b = off(off(w, ang, len * .1), ang - 90 * side, len * .09), a = ang - 58 * side, m = off(b, a, len * .24); L.push(strand(feel([b, m, off(m, a + 40 * side, len * .27)], t, seed + 31, len * .01), { ...st, w0: len * .19, w1: len * .03, pow: .9, n: 8, knots: 0, seed: seed + 30 })); }
  return L;
}
export function arm(pts, w0, w1, o = {}) {
  const { t = 0, seed = 1, tone = "bark", rim, lod = 1, n = o.lod > 1 ? 14 : 10, twigs = o.lod > 1 ? 4 : 3 } = o, C = spl(pts, 8), ik = Math.max(2, w0 * .045), L = [], N = 9, S = Array.from({ length: N }, (_, i) => C.at(C.L * i / (N - 1))), nr = S.map((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  L.push(strand(pts, { w0, w1, n, seed, knots: 4, ik, tone, rim, grain: lod > 1 ? 4 : lod > 0 ? 2 : 0, cap: 1 }));
  [0, 1, 2].slice(0, lod > 1 ? 3 : lod > 0 ? 2 : 1).forEach((j) => { const p = S.map((v, i) => { const s = i / (N - 1), a = Math.sin(s * 5.4 + j * 2.1 + seed) * lerp(w0, w1, s) * .42; return [v[0] + nr[i][0] * a, v[1] + nr[i][1] * a]; }); L.push(strand(p, { w0: w0 * [.36, .3, .24][j], w1: w1 * .3, n: lod > 1 ? 13 : 9, seed: seed + j * 5 + 1, knots: 3, ik: ik * .8, tone: j === 1 && tone === "bark" ? "barkD" : tone, grain: lod > 1 ? 1 : 0 })); });
  for (let i = 0; i < (lod > 0 ? twigs : 1); i++) { const s = .16 + .7 * hash(seed + i * 3.3), v = C.at(C.L * s), w = C.at(C.L * Math.min(1, s + .08)), a = Math.atan2(w[1] - v[1], w[0] - v[0]) / D, sg = i % 2 ? 1 : -1, l = w0 * (1.1 + .9 * hash(seed + i)); L.unshift(strand(feel([v, off(v, a + sg * 50, l * .5), off(off(v, a + sg * 50, l * .5), lerp(a + sg * 30, 90, .5), l * .6)], t, seed + i + 60, w0 * .06), { w0: w0 * .15, w1: w0 * .02, g: creepAt(t, seed + i * 2, .6, 1, .2), n: 6, seed: seed + i + 50, ik: ik * .7, tone, hi: false })); }
  return L;
}
const log = (S, sh, el, wr, tip, k) => { logArm({ owner: "lady." + S, shoulder: sh, elbow: el, wrist: wr, k: 1, headH: k, headW: k * .8, handLen: Math.hypot(tip[0] - wr[0], tip[1] - wr[1]), sleeveW: k * .2, creature: true }); logHand({ owner: "lady." + S, wrist: wr, tip, k: 1, headH: k, pose: "open", big: true }); };
// the scrap of her white dress: torn, wet, with the track of a tyre across it
export function scrap(x, y, w, o = {}) {
  const { rot = 0, t = 0, seed = 1 } = o, c = Math.cos(rot * D), s = Math.sin(rot * D), sw = Math.sin(t * .5 + seed) * .012, q = ([a, b]) => { const A = a + sw * (b + .5); return [x + (A * c - b * s) * w, y + (A * s + b * c) * w]; }, P = (l, ten = .25) => cr(l.map(q), true, ten), O = [[-.44, -.5], [-.2, -.6], [.02, -.52], [.2, -.62], [.42, -.46], [.38, -.2], [.5, -.02], [.42, .2], [.5, .44], [.3, .38], [.26, .66], [.12, .46], [.02, .78], [-.1, .5], [-.22, .7], [-.3, .4], [-.48, .5], [-.4, .16], [-.5, -.08], [-.4, -.26]], id = uid("s"), lw = Math.max(2, w * .022);
  let tr = ""; for (let i = 0; i < 11; i++) { const v = -.62 + i * .12; tr += P([[v, .34 - v * .5], [v + .1, .16 - v * .5], [v + .15, .18 - v * .5], [v + .05, .36 - v * .5]], .05) + P([[v + .02, .04 - v * .5], [v + .12, .13 - v * .5], [v + .17, .11 - v * .5], [v + .07, .02 - v * .5]], .05); }
  return `<clipPath id="${id}"><path d="${P(O)}"/></clipPath><path d="${P(O)}" fill="${mix(M.dressS, M.dress, .35)}"/><g clip-path="url(#${id})"><path d="${P([[.1, -.7], [.3, -.3], [.16, .1], [.3, .5], [.2, .9], [.7, .8], [.7, -.7]])}" fill="${mix(M.dressS, M.seatD, .35)}"/><path d="${P([[-.4, -.5], [-.26, -.5], [-.2, -.1], [-.3, .3], [-.42, .1]])}" fill="${M.dress}" opacity=".8"/><path d="${P([[-.1, -.6], [0, -.3], [-.08, .1], [-.02, .5], [-.14, .2], [-.14, -.2]])}" fill="${M.dressS}" opacity=".7"/><path d="${P([[-.6, .5], [.6, -.1], [.6, .06], [-.6, .72]])}" fill="${M.rust}" opacity=".22"/><path d="${tr}" fill="${M.rubber}" opacity=".82"/></g><path d="${P(O)}" fill="none" stroke="${E.ink}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>`;
}
// shoulders of bark and root under the curtain, and what hangs below them
function bark(x, y, k, o = {}) {
  const { t = 0, lod = 1, low = 1.4, cull } = o, L = [], vis = (P) => !cull || P.some(([a, b]) => a > cull.x0 - 40 && a < cull.x1 + 40 && b > cull.y0 - 40 && b < cull.y1 + 40), put = (P, s) => { if (vis(P)) L.push(strand(P, s)); }, q = (a, b) => [x + a * k, y + b * k];
  for (const S of [-1, 1]) {
    for (let i = 0; i < (lod > 1 ? 8 : 4); i++) { const a = .1 + i * (lod > 1 ? .095 : .2), h = (v) => hash(i * 3.1 + S * 7 + v), e = low + .5 * h(1); put([q(S * .07 * i, -.02 + .03 * i), q(S * (a + .1), .22 + .03 * i), q(S * (a + .2 + .06 * h(2)), .6), q(S * (a + .15 + .1 * h(3)), 1), q(S * (a + .06 + .18 * h(4)), e)], { thin: lod < 2, w0: k * (.12 + .07 * h(5)), w1: k * .012, pow: 1.3, n: lod > 1 ? 13 : 10, seed: i + S * 9 + 500, knots: 4, ik: k * .007, tone: i % 3 === 1 ? "barkD" : "cur", grain: lod > 1 ? 2 : lod, rim: i === (lod > 1 ? 7 : 3) ? { side: S, w: k * .01, a: .6 } : null }); }
    for (let i = 0; i < (lod > 1 ? 7 : 3); i++) { const h = (v) => hash(i * 5.3 + S * 3 + v), a = .06 + .1 * i; put(feel([q(S * a, .55 + .2 * h(1)), q(S * (a + .1 * h(2)), .9), q(S * (a - .06 + .1 * h(3)), 1.25), q(S * (a + .12 * h(4)), 1.5 + .4 * h(5))], t, i + 520, k * .012), { thin: 1, w0: k * (.03 + .03 * h(6)), w1: k * .005, g: creepAt(t, i + S + 520, .84, 1, .15), n: 10, seed: i + S * 5 + 520, knots: 3, ik: k * .006, tone: i % 2 ? "cur" : "barkD" }); }
  }
  const core = [[-.5, .1], [0, -.1], [.5, .1], [.62, .6], [.6, 1], [.5, 1.3], [.4, 1.1], [.28, 1.5], [.16, 1.2], [.04, 1.6], [-.1, 1.2], [-.24, 1.5], [-.36, 1.15], [-.52, 1.35], [-.6, .9], [-.62, .5]].map(([a, b]) => q(a, b > 1 ? 1 + (b - 1) * (low / 1.4) : b));
  return `<path d="${cr(core, true, .3)}" fill="${mix(M.curS, M.gap, .5)}"/>` + lay(L);
}
export function ladyBody(pose = "seat", st = {}) { const k = st.k ?? 400; setCull(st.cull, k < 130 ? 2 : k < 260 && !st.near ? 1 : 0); try { return bodyOf(pose, st); } finally { setCull(); } }
function bodyOf(pose, st) {
  const { x = 540, y = 480, k = 400, t = 0, cull } = st, near = st.near ?? 0, lod = Math.max(k < 260 ? 0 : k <= 620 ? 1 : 2, near > .66 ? 2 : near > .33 ? 1 : 0), headAt = { x, y, k, t }, edge = st.edge ?? y + k * .46, rest = st.rest ?? { x0: x - k * .45, x1: x + k * .45, y: y + k * .62 }, rimOf = (S, w = .012) => ({ side: S, w: k * w, a: .85 });
  const him = st.him ?? { x: x + k * .95, y: y + k * .1, k: k * .7 }, bk = bark(x, y, k, { t, lod, cull });
  if (pose === "behind") {
    // she stands right behind the seat: the hands come up over the edge from behind; the caller has drawn the headrest before `hands`
    const f = [], len = k * .34, at = { headAt }; [-1, 1].forEach((S) => { const c = st[S < 0 ? "handL" : "handR"] ?? [S < 0 ? rest.x0 + k * .16 : rest.x1 - k * .16, rest.y]; at[S < 0 ? "handL" : "handR"] = c; f.push(strand([[c[0] - S * k * .17, c[1] + k * .012], [c[0] - S * k * .08, c[1] - k * .06], [c[0] + S * k * .03, c[1] - k * .085], [c[0] + S * k * .13, c[1] - k * .05], [c[0] + S * k * .2, c[1] + k * .02]], { tone: "hand", w0: k * .08, w1: k * .09, n: 9, seed: S + 520, ik: k * .008, cap: 1, rim: rimOf(-1, .008) })); [-1, 0, 1].forEach((i) => { const b = [c[0] + i * k * .115 + S * k * .015, c[1] - k * .07 + (i ? k * .03 : 0)], l = len * [.86, 1, .8][i + 1]; const q = feel([b, [b[0] + i * k * .035, b[1] + l * .34], [b[0] + (i * .05 - S * .012) * k, b[1] + l * .72], [b[0] + (i * .036 - S * .05) * k, b[1] + l * 1.14]], t, i + S * 7 + 530, k * .004); f.push(strand(q, { tone: "hand", w0: k * .088, w1: k * .008, pow: .95, n: 10, seed: i + S * 5 + 540, knots: 1, ik: k * .008, grain: lod > 1 ? 1 : 0 })); const h = spl(q), m = h.at(h.L * .72); f.push(strand([m, [m[0] + S * k * .02, m[1] + k * .06], [m[0] + S * k * .012, m[1] + k * .14]], { w0: k * .018, w1: k * .004, g: creepAt(t, i + S * 3 + 9, .4, 1, .2), n: 5, seed: i + 550, ik: k * .005, hi: false })); }); log(S < 0 ? "L" : "R", [x + S * k * .4, y + k * .4], [x + S * k * .62, y + k * .8], c, [c[0], c[1] + len], k); });
    return { back: "", front: bk, hands: tie(f, { shadow: [k * .01, k * .025, .45] }), arm: "", at };
  }
  if (pose === "beside") {
    const hk = him.k, sg = him.x > x ? 1 : -1, sh = [him.x + sg * hk * .6, him.y + hk * .56], nr = [him.x - sg * hk * .6, him.y + hk * .72];
    // over his back to the far shoulder: the part behind him goes into `front`, what lies on him is `arm`
    const behind = tie(arm([[x + sg * k * .3, y + k * .42], [him.x - sg * hk * .3, him.y + hk * .42], [him.x + sg * hk * .5, him.y + hk * .46], [sh[0] + sg * hk * .12, sh[1] - hk * .03]], k * .15, k * .1, { t, seed: 560, lod, rim: rimOf(1, .008) }));
    const farW = [sh[0] + sg * hk * .1, sh[1] - hk * .06], far = arm([[sh[0] + sg * hk * .3, sh[1] + hk * .06], [sh[0] + sg * hk * .2, sh[1] - hk * .06], farW], k * .085, k * .08, { t, seed: 566, lod, twigs: 0, n: 7 }).concat(hand(farW, sg > 0 ? 122 : 58, k * .36, { side: sg, bend: -sg * -14, t, seed: 570, lod, rim: null }));
    const nw = [nr[0] - sg * hk * .06, nr[1] - hk * .02], near2 = arm([[x + sg * k * .34, y + k * .72], [lerp(x, nw[0], .72), y + k * .74], nw], k * .12, k * .08, { t, seed: 580, lod, twigs: 2, n: 9 }).concat(hand(nw, sg > 0 ? 12 : 168, k * .34, { side: -sg, bend: sg * 16, t, seed: 590, lod }));
    // her roots have already gone on into his shirt
    const into = [[sh, 104, .5], [[sh[0] - sg * hk * .1, sh[1] + hk * .1], 96, .62], [nr, 70, .48]].map(([p, a, l], i) => strand(feel([p, off(p, a, hk * l * .4), off(off(p, a, hk * l * .4), a - sg * 14, hk * l * .36), off(off(off(p, a, hk * l * .4), a - sg * 14, hk * l * .36), a + sg * 12, hk * l * .3)], t, i + 600, hk * .01), { w0: k * .022, w1: k * .004, g: creepAt(t, i + 4, .7, 1, .2), n: 9, seed: i + 600, ik: k * .005, tone: "mid" }));
    log("R", [x + sg * k * .3, y + k * .42], [him.x - sg * hk * .12, him.y + hk * .43], farW, off(farW, sg > 0 ? 122 : 58, k * .36), k);
    return { back: "", front: bk + behind, hands: "", arm: tie(into) + tie(near2, { shadow: [k * .008, k * .02, .4] }) + tie(far, { shadow: [k * .008, k * .02, .4] }), at: { headAt, handL: nw, handR: farW } };
  }
  const len = k * (st.handLen ?? .47), at = { headAt }, A = [], Hn = []; let sleeve = "";
  [-1, 1].forEach((S) => {
    const tip = st[S < 0 ? "handL" : "handR"] ?? [x + S * k * .8, edge], ang = 90 + S * 10, w = [tip[0] - Math.cos(ang * D) * len * .92 , tip[1] - len * .96], sh = [x + S * k * .46, y + k * .16], el = st.elbow ? [x + S * k * st.elbow[0], y + k * st.elbow[1]] : [w[0] + S * k * .3, Math.min(w[1] + k * .2, edge - k * .06)];
    A.push(...arm([[x + S * k * .3, y + k * .1], sh, lerp2(sh, el, .55, S * k * .03, -k * .05), el], k * .2, k * .13, { t, seed: S * 4 + 610, lod, rim: rimOf(S) }));
    Hn.push(...arm([el, lerp2(el, w, .5, 0, -k * .02), w], k * .14, k * .085, { t, seed: S * 4 + 630, lod, twigs: 2, n: 9 }), ...hand(w, ang, len, { side: -S, bend: S * -9, t, seed: S * 3 + 640, lod, from: lerp2(el, w, .6), rim: { ...rimOf(-1, .01), at: 9 } }));
    at[S < 0 ? "handL" : "handR"] = tip; log(S < 0 ? "L" : "R", sh, el, w, tip, k);
    if (S > 0) sleeve = scrap(sh[0] + k * .1, sh[1] + k * .12, k * .24, { rot: -28, t, seed: 3 });
  });
  return { back: "", front: bk + lay(A, { shadow: [k * .006, k * .014, .35] }) + sleeve + (st.dress === false || k < 130 ? "" : cull && y + k * .8 > cull.y1 ? "" : scrap(x - k * .16, y + k * 1.12, k * .36, { rot: 14, t }) + lay([[-.34, 0], [-.12, 1], [.06, 2]].map(([a, i]) => strand(feel([[x + k * (a + .1), y + k * .7], [x + k * a, y + k * .98], [x + k * (a + .09), y + k * 1.22], [x + k * (a - .02), y + k * 1.62]], t, i + 800, k * .012), { sharp: 1, w0: k * [.06, .035, .05][i], w1: k * .006, n: 11, seed: i + 800, knots: 4, ik: k * .007, tone: i ? "cur" : "barkD", grain: 1 })))), hands: tie(Hn, { shadow: [k * .01, k * .025, .45] }), arm: "", at };
}
const lerp2 = (a, b, u, dx = 0, dy = 0) => [lerp(a[0], b[0], u) + dx, lerp(a[1], b[1], u) + dy];
export function rootHand(kind = "creepIn", o = {}) {
  const { x = 0, y = 1050, k = 400, t = 0 } = o, u = clamp(o.u ?? 1), e = u * u * (3 - 2 * u);
  if (kind === "reveal") {
    // 25: only the headlight half and one hand come out of the black
    const h = ladyHead({ ...o, y: y + (1 - e) * k * .03, flip: true, light: o.light ?? 1, dark: -1, trunk: o.trunk ?? false }), id = uid("rv"), hp = o.hand ?? [x + k * .3, y + k * .95], len = k * .5, w = [hp[0] + k * .1, hp[1] - len * .95], q = ([a, b]) => [x + a * k, y + b * k], edge = [[-.1, -1.4], [-.02, -.7], [-.09, -.4], [.0, -.1], [-.06, .2], [.05, .45], [-.02, .8], [.04, 1.6]].map(q), el = [w[0] + k * .25, w[1] - k * .25], hl = arm([[x + k * 1.25, y + k * .85], [x + k * .97, y + k * .5], el, [lerp(el[0], w[0], .5) - k * .03, lerp(el[1], w[1], .5) - k * .02], w], k * .17, k * .1, { t, seed: 660, rim: { side: 1, w: k * .01, a: .8 } }).concat(hand(w, 100, len, { side: 1, bend: 10, t, seed: 670, from: el }));
    log("L", [x + k * .97, y + k * .5], el, w, hp, k);
    // the half that stays unseen is simply not there (A5's black behind); a few hanging roots cover the seam
    const seam = [[-.13, -1.5], [-.06, -.9], [-.02, -.45], [-.05, -.1], [.01, .3], [-.05, .7], [.02, 1.3]], vs = [0, 1, 2, 3, 4].map((j) => strand(feel(seam.map(([a, b], i) => q([a + (j - 2.4) * .05 + (hash(i + j * 7) - .5) * .07, b * (.8 + .1 * j)])), t, j + 690, k * .012), { w0: k * [.05, .09, .06, .04, .07][j], w1: k * .008, n: 14, seed: j + 690, knots: 5, ik: k * .007, tone: j % 2 ? "barkD" : "cur", grain: 1, rim: j > 2 ? { side: 1, w: k * .007, a: .45, col: E.yellow } : null }));
    return { svg: `<g opacity="${Math.round(clamp(u * 4) * 100) / 100}"><clipPath id="${id}"><path d="${cr([...edge, q([1.6, 1.6]), q([1.6, -1.4])], true, .3)}"/></clipPath><g clip-path="url(#${id})">${h.back}${h.front}</g>${lay(vs)}${tie(hl, { shadow: [k * .012, k * .03, .5] })}</g>`, light: h.light, at: { ...h.at, hand: hp } };
  }
  if (kind === "give") {
    // 28: a rope of roots, darker than any skin; ends as the young woman's own arm (her short sleeve lies over `from`)
    const a = o.from ?? [700, 900], b = o.to ?? [440, 1120], el = o.elbow ?? [lerp(a[0], b[0], .5) - k * .34, lerp(a[1], b[1], .46)], dir = Math.atan2(b[1] - el[1], b[0] - el[0]) / D, L = k * .8, sgn = b[0] < a[0] ? -1 : 1, w = off(b, dir, -L * .52), id = uid("gv");
    const fine = [0, 1, 2, 3, 4, 5].map((j) => { const C = spl([a, el, w, off(w, dir, L * .3)], 8), P = Array.from({ length: 11 }, (_, i) => { const s = i / 10, c = C.at(C.L * s), n = C.at(C.L * Math.min(1, s + .02)), m = C.at(C.L * Math.max(0, s - .02)), l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, v = Math.sin(s * 6.5 + j * 1.05) * lerp(k * .115, k * .075, s); return [c[0] - (n[1] - m[1]) / l * v, c[1] + (n[0] - m[0]) / l * v]; }); return strand(P, { w0: k * .085, w1: k * .056, n: 14, seed: j + 700, knots: 2, ik: k * .012, tone: ["hand", "pale", "bark", "hand", "barkD", "hand"][j], cap: 1 }); });
    // the fingers lie across his wrist and turn in round it
    const palm = hand(w, dir, L, { side: sgn, bend: sgn * lerp(-6, -34, e) * -1, spread: lerp(1.2, .55, e), t, seed: 720, tone: "hand", from: el }), core = strand([a, el, w], { w0: k * .22, w1: k * .15, n: 9, seed: 699, knots: 1, ik: k * .012, tone: "near", cap: 1 });
    // hair roots stand off the arm, so nobody takes it for skin
    const C0 = spl([a, el, w], 8), hairs = [.16, .3, .44, .58, .72, .86].map((v, j) => { const c = C0.at(C0.L * v), sd = j % 2 ? 1 : -1, l = k * (.2 + .16 * hash(j * 3 + 1)); return strand(feel([c, [c[0] + sd * l * .42, c[1] + l * .3], [c[0] + sd * l * .5, c[1] + l * .8], [c[0] + sd * l * .34, c[1] + l * 1.25]], t, j + 730, k * .02), { w0: k * .045, w1: k * .006, n: 7, seed: j + 730, knots: 1, ik: k * .009, tone: "bark", hi: false }); });
    log("give", a, el, w, off(w, dir, L), k);
    const arm_ = tie([...hairs, core, ...fine], {}), over = tie([palm[0]], {}) + tie(fine.slice(0, 4), {}) + tie(palm.slice(1), { shadow: [k * .008, k * .02, .3] }); return { svg: arm_ + over, arm: arm_, hand: over, at: { tip: off(w, dir, L), wrist: w, elbow: el } };
  }
  // 26: three root fingers feel in from the picture's edge, one after the other, the middle one first; then the heel of the hand
  const S = o.right ? -1 : 1, L = [], l = k * 1.05; let tip = [x, y]; [0, -1, 1].forEach((i, j) => { const v = clamp(u * 1.35 - j * .17), a = i * 13, b = [x - S * k * .22, y + i * k * .15], len = l * [1, .82, .86][j], p = [b, [b[0] + S * len * .36, b[1] + (i * .05 - .05) * k], [b[0] + S * len * .72, b[1] + (i * .12 - .02) * k], [b[0] + S * len * 1.06, b[1] + (i * .15 + .16) * k]]; const q = feel(p, t, j + 740, k * .02); if (v <= .02) return; const s = strand(q, { w0: k * .15, w1: k * .02, pow: 1, g: lerp(.17, 1, v * v * (3 - 2 * v)), n: 13, seed: j + 740, knots: 1, ik: k * .013, grain: 2, tone: "hand" }); L.push(s); if (!j) tip = s.tip; const C = spl(q); [[.6, -1], [.74, 1], [.86, -1]].forEach(([c, sg], m) => { const gg = clamp((v - c) / (1 - c) * 1.2); if (gg < .05) return; const h = C.at(C.L * c); L.push(strand([h, [h[0] + S * k * .07, h[1] + sg * k * .05], [h[0] + S * k * .16, h[1] + sg * k * .05 + k * .05]], { w0: k * .03, w1: k * .005, g: gg, n: 6, seed: m + j * 5 + 760, ik: k * .008, hi: false })); }); });
  const pv = clamp((e - .55) / .45); if (pv > 0) L.unshift(strand([[x - S * k * .4, y], [x - S * k * .1, y + k * .01], [x + S * k * .1 * pv, y], [x + S * k * .24 * pv, y + k * .01]], { tone: "hand", w0: k * .4, w1: k * .26, n: 6, seed: 780, knots: 0, ik: k * .013, cap: 1 }));
  if (L.length) log("in", [x - S * k * 1.4, y + k * .2], [x - S * k * .8, y + k * .1], [x - S * k * .2, y], tip, k);
  return { svg: tie(L, { shadow: [k * .015, k * .04, .4] }), at: { tip } };
}

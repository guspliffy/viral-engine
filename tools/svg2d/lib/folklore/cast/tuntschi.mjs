// THE TUNTSCHI, the doll in the hut: one creature that grows through four stages (1 the joke, 2 torn, 3 drowned, 4 burnt). Designed + coded by Opus (director), 23 Dec 2026, from tuntschi-monster-v3 / key-I1-v2 / key-I5-v2.
// ============================== USAGE ==============================
//   import { doll, sackHead, mitt, strawTube, sackFace, looseStraw, lumpAt } from "./folklore/cast/tuntschi.mjs";     TU.resetIds() + TU.mood() first, once per frame
//   const D = doll({ stage: 1..4, x, y, k (HEAD centre px, px per head height), yaw, pitch, roll, t, seed, ...head options, body: { x, y (where the neck enters the straw), h (length px), w (half width px), lean (px the hips go sideways), ties: [u], apron: true }, neck: { via: [[x, y], ...], w (half, px), lump: 0..1 | null, lumpK 1, open 0..1 (the cloth is torn, the fork handle shows) },
//                    L: { at: [x, y] (wrist px), ang (deg the mitt points, 90 = down), pose, via: [[x, y] ...] (elbow points), from: [x, y] (shoulder), hk (hand size px), flip }, R: {...} })
//     -> { svg, body, armL, armR, handL, handR, neck, head, plaits, back, at }    normal order: back, body, armL, armR, (table), head... = D.back + D.body + D.arms + D.neck + D.head + D.hands. Stage 4: neck (the pole) lies behind the head, before the body.
//   HEAD OPTIONS   look [x, y] (the PAINT slides over the cloth; stage 4: the pinpoints move in their holes)   open 0..1 (the painted smile rips; 0 = only paint)   talk 0..1 (adds to open)   tines 1 (length of the fork prongs; 1.7 = far out of the mouth, 27)   squash 0..1 (chewing)
//                  light { side: -1 | 1 (the lit side on the screen), rim: hex | null }   dark 0..1 (half of the face black; default stage 4 .8)   ember 0..1 (glow of eyes, slits, chest; breathes by itself)   plaits true | false   wind (px the plaits hang sideways)   crown 0 (stage 4: 1 = the pole comes out of the crown)
//   mitt({ x, y (wrist), ang, k (px from wrist to tip), pose: "flat" | "grip" | "fist" | "point" | "open", flip, stage, stitches })  -> { svg, at: { grip, tip, palm } }       simple cloth mittens, always
//   strawTube({ pts, w: [half widths px], k, pal, seed, ties, fringe, light, ember, t }) -> { svg, at(u, v) }       a sheaf of straw along a line: arms, legs, torso
//   sackFace(a, { who: "master" | "second", eyes: "paint" | "real", smile 0..1 (the red-cheeked smile painted OVER beard and moustache), wet 0..1 (real eyes: brimming tears, red rims), tear 0..1 (one runs down the cloth) }) -> { back, front, at }        the men as dolls (32, 33): goes into PP.person as headArt
//   looseStraw({ list: [[x, y, len, ang], ...] | n + box, t, seed, col }) -> svg      single stalks
// She never runs, never screams, never has claws. Hand first, then the head, then the body. Pure functions of their numbers.
// ===================================================================
import * as TU from "../../legend-tu-look.mjs";
import { masterHead, secondHead } from "./tu-heads.mjs";
import * as TR from "../../legend-tu-props.mjs";
const { M, E, INK, lerp, clamp, mix, uid } = TU;
const D2R = Math.PI / 180, f1 = (v) => Math.round(v * 10) / 10, P = (p) => `${f1(p[0])} ${f1(p[1])}`;
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export function curve(p, closed = false, ten = 1 / 6) {
  const N = p.length, g = (i) => (closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]); let d = "M" + P(p[0]);
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${P([b[0] + (c[0] - a[0]) * ten, b[1] + (c[1] - a[1]) * ten])} ${P([c[0] - (e[0] - b[0]) * ten, c[1] - (e[1] - b[1]) * ten])} ${P(c)}`; }
  return d + (closed ? "Z" : "");
}
const poly = (p) => "M" + p.map(P).join("L") + "Z";
const fill = (d, c, a = 1) => (d ? `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
const line = (d, w, c, a = 1) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
const inked = (d, c, w) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
const clip = (d, inner) => { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const LW = (k) => Math.max(3.5, k * 0.02);
// a line through knots, evenly sampled: position, normal
function spine(pts, N = 26) {
  const g = (i) => pts[clamp(i, 0, pts.length - 1)], R = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 12; j++) { const u = j / 12, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; R.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3))); }
  R.push(pts[pts.length - 1]); const S = [0]; for (let i = 1; i < R.length; i++) S.push(S[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]));
  const L = S[S.length - 1] || 1, C = []; let j = 0;
  for (let i = 0; i <= N; i++) { const s = L * i / N; while (j < S.length - 2 && S[j + 1] < s) j++; const u = (s - S[j]) / ((S[j + 1] - S[j]) || 1); C.push([lerp(R[j][0], R[j + 1][0], u), lerp(R[j][1], R[j + 1][1], u)]); }
  const T = C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const pos = (u) => { const q = u * N, i = clamp(Math.floor(q), 0, N - 1), v = q - i; const c = [lerp(C[i][0], C[i + 1][0], v), lerp(C[i][1], C[i + 1][1], v)], t = [lerp(T[i][0], T[i + 1][0], clamp(v)), lerp(T[i][1], T[i + 1][1], clamp(v))]; return { c, t }; };
  return { L, N, pos };
}
const widths = (w, u) => { const q = clamp(u) * (w.length - 1), i = Math.min(w.length - 2, Math.floor(q)), v = q - i, s = v * v * (3 - 2 * v); return lerp(w[i], w[i + 1], s); };

// ---------------------------------------------------------------- straw
export const strawPal = (stage) => (stage >= 4 ? { b: M.char, s: M.charS, d: M.charD, l: M.charL, tie: M.rope, tieD: M.ropeD } : stage === 3 ? { b: M.wetS, s: mix(M.wetS, M.wetD, .6), d: M.wetD, l: M.wetL, tie: M.twine, tieD: M.twineS } : { b: M.straw, s: M.strawS, d: M.strawD, l: M.strawL, tie: M.twine, tieD: M.twineS });
// the band of a rope across a tube at u: at = the tube's own frame
function ropeBand(at, u, k, pal, seed, o = {}) {
  const w = (o.w ?? 0.042) * k, bow = (o.bow ?? 0.035), pts = Array.from({ length: 7 }, (_, i) => { const v = -1.02 + 2.04 * i / 6; return at(u + bow * (1 - v * v) + (o.slant ?? 0) * v, v); }), d = curve(pts);
  let tw = ""; for (let i = 0; i < 9; i++) { const v = -0.92 + 1.84 * i / 8, a = at(u + bow * (1 - v * v) + (o.slant ?? 0) * v, v), b = at(u + bow * (1 - v * v) + (o.slant ?? 0) * v + 0.0001, v); void b; tw += `M${P([a[0] - w * .34, a[1] + w * .3])}L${P([a[0] + w * .3, a[1] - w * .34])}`; }
  let kn = "";
  if (o.knot !== false) { const v = o.knotV ?? (rnd(seed, 3) - 0.5) * 0.9, c = at(u + bow * (1 - v * v), v), q = (dx, dy) => [c[0] + dx * k, c[1] + dy * k]; const tail = (sx, l) => curve([c, q(sx * .05, .04), q(sx * (.05 + .03 * rnd(seed, sx)), l)]); kn = line(tail(-1, .15), w * .75, INK) + line(tail(1, .12), w * .75, INK) + line(tail(-1, .15), w * .4, pal.tie) + line(tail(1, .12), w * .4, pal.tie) + `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(w * .72)}" fill="${pal.tie}" stroke="${INK}" stroke-width="${f1(w * .22)}"/>`; }
  return line(d, w * 1.55, INK) + line(d, w, pal.tie) + line(tw, w * .16, pal.tieD) + kn;
}
export function strawTube(o) {
  const { pts, w, k, seed = 1, ties = [], fringe = 1, light = -1, ember = 0, t = 0 } = o, pal = o.pal ?? strawPal(1), S = spine(pts, o.N ?? 24), len = S.L / k;
  const pinch = (u) => { let q = 1; for (const a of ties) q *= 1 - 0.2 * Math.exp(-(((u - a) * len / 0.07) ** 2)); return q; }, W = (u) => widths(w, u) * pinch(u);
  const at = (u, v) => { const { c, t: T } = S.pos(u), h = W(clamp(u)) * v, e = u > 1 ? (u - 1) * S.L : u < 0 ? u * S.L : 0; void e; return [c[0] - T[1] * h, c[1] + T[0] * h]; };
  const du = (v) => v / len, sil = []; const N = 20; for (let i = 0; i <= N; i++) sil.push(at(i / N, -1)); for (let i = N; i >= 0; i--) sil.push(at(i / N, 1));
  const blade = (u0, v0, u1, v1, b) => { const a = at(u0, v0), z = at(u1, v1), dx = z[0] - a[0], dy = z[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * b, ny = dx / l * b; return `M${P([a[0] + nx, a[1] + ny])}L${P(z)}L${P([a[0] - nx, a[1] - ny])}Z`; };
  // stalks that stick out: along both sides, at the ends, thick beside every rope
  const out = [], nF = Math.round(len * 13 * fringe);
  for (const s of [-1, 1]) for (let i = 0; i < nF; i++) { const u = (i + rnd(seed + i, s)) / nF, h = rnd(seed + i * 1.7, s + 5), l = du(0.1 + 0.16 * h); out.push([u, s * (0.6 + .3 * h), Math.min(1.02, u + l), s * (1.04 + 0.05 * k / Math.max(20, W(u)) * (1 + 3 * h * h)), k * (0.012 + 0.012 * h)]); }
  if (o.endB !== false) for (let i = 0; i < Math.round(9 * fringe * Math.max(1, widths(w, 1) / (0.2 * k))); i++) { const n = Math.round(9 * fringe * Math.max(1, widths(w, 1) / (0.2 * k))), v = -0.95 + 1.9 * (i + rnd(seed + i, 9) * .8) / n, a = at(0.94, v), { t: T } = S.pos(1), c = at(1, v * 1.06), l = k * (0.05 + 0.13 * rnd(seed + i, 12)); void a; out.push({ raw: [at(0.95, v), [c[0] + T[0] * l - T[1] * v * l * .4, c[1] + T[1] * l + T[0] * v * l * .4], k * .02] }); }
  for (const a of ties) for (let i = 0; i < 12 * fringe; i++) { const s = i % 2 ? 1 : -1, h = rnd(seed + i * 3.1, a * 91), dir = rnd(seed + i, a * 17) > .4 ? 1 : -1; out.push([a, s * (0.5 + .45 * h), a + dir * du(0.1 + 0.1 * h), s * (1.12 + .34 * h), k * 0.014]); }
  const rawB = ({ raw: [a, z, b] }) => { const dx = z[0] - a[0], dy = z[1] - a[1], l = Math.hypot(dx, dy) || 1; return `M${P([a[0] - dy / l * b, a[1] + dx / l * b])}L${P(z)}L${P([a[0] + dy / l * b, a[1] - dx / l * b])}Z`; };
  if (o.round) for (let i = 0; i < 12; i++) { const v = -1.6 + 3.2 * (i + rnd(seed + i, 14) * .6) / 12, { c, t: T } = S.pos(0), l = k * (.05 + .07 * rnd(seed + i, 15)), h = widths(w, .06) * v * .62; out.push({ raw: [at(.06, v * .5), [c[0] - T[1] * h - T[0] * l, c[1] + T[0] * h - T[1] * l], k * .022] }); }
  const B = out.map((b) => (b.raw ? rawB(b) : blade(...b))), dS = curve(sil, true, 0.12), dB = B.join(""), lw = LW(k);
  let svg = `<path d="${dS}${dB}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 1.7)}" stroke-linejoin="round"/>` + fill(dS + dB, pal.b) + fill(B.filter((_, i) => i % 3 === 0).join(""), pal.l, .8) + fill(B.filter((_, i) => i % 4 === 1).join(""), pal.s);
  const sh = []; for (let i = 0; i <= 14; i++) sh.push(at(i / 14, -light * (0.28 + 0.12 * Math.sin(i * 1.9 + seed)))); for (let i = 14; i >= 0; i--) sh.push(at(i / 14, -light)); svg += fill(poly(sh), pal.s, .85);
  const dens = (o.dens ?? 1) * len * widths(w, .5) / (0.17 * k), nB = Math.round(Math.min(o.max ?? 330, 64 * dens)), g = { d: "", s: "", l: "" };
  for (let i = 0; i < nB; i++) { const u = rnd(seed + i, 21) * 0.97, v = -0.93 + 1.86 * rnd(seed + i, 22), l = du(0.12 + 0.26 * rnd(seed + i, 23)), q = v * light, h = rnd(seed + i, 24), key = h < (q > 0 ? .34 : .6) ? "d" : h < (q > 0 ? .5 : .85) ? "s" : "l"; g[key] += blade(u, v, Math.min(1.01, u + l), clamp(v + (rnd(seed + i, 25) - .5) * .5, -1, 1), k * (key === "l" ? 0.011 : 0.0125)); }
  svg += fill(g.s, pal.s) + fill(g.d, pal.d, .8) + fill(g.l, pal.l, .95);
  if (ember > 0.02) { let e = "", e2 = ""; const nE = Math.round(4 + 7 * len * (o.slits ?? 1)); for (let i = 0; i < nE; i++) { const u = .05 + .9 * rnd(seed + i, 41), v = -0.8 + 1.6 * rnd(seed + i, 42), l = du(.07 + .1 * rnd(seed + i, 43)), b = k * (.012 + .016 * rnd(seed + i, 44)); if (ties.some((a) => Math.abs(a - u) < du(.09))) continue; e += blade(u, v, u + l, v + .1, b) + blade(u, v, u - l * .7, v - .06, b); e2 += blade(u + l * .1, v, u + l * .55, v + .05, b * .45); } svg += line(e, k * .035, E.emberD, .3 * ember) + fill(e, E.ember, .35 + .65 * ember) + fill(e2, E.emberL, ember); }
  if (o.rim) { let r = ""; for (let i = 0; i < 7 * len; i++) { const u = rnd(seed + i, 61), s = -light * (o.rimSide ?? 1); r += blade(u, s * .98, u + du(.1 + .12 * rnd(seed + i, 62)), s * (1.02 + .1 * rnd(seed + i, 63)), k * .0085); } svg += fill(r, o.rim, .9); }
  for (const [i, a] of ties.entries()) { svg += ropeBand(at, a, k, pal, seed + i * 7, { w: o.ropeW ?? .036, knotV: o.knotV }); if (o.double) svg += ropeBand(at, a + du(.055), k, pal, seed + i * 7 + 3, { w: o.ropeW ?? .036, knot: false }); }
  return { svg, at, S, W, du };
}
export function looseStraw(o) {
  const L = o.list ?? Array.from({ length: o.n ?? 20 }, (_, i) => { const s = (o.seed ?? 1) + i, [x0, y0, x1, y1] = o.box; return [lerp(x0, x1, rnd(s, 1)), lerp(y0, y1, rnd(s, 2)), (o.len ?? 60) * (.5 + rnd(s, 3)), 360 * rnd(s, 4)]; }), w = o.w ?? 6; let a = "", b = "", c = "";
  L.forEach(([x, y, l, ang, bend = 0], i) => { const q = ang * D2R, cx = Math.cos(q), sy = Math.sin(q), h = l / 2, bd = (bend || (rnd(i, 8) - .5) * .5) * l * .4, d = `M${P([x - cx * h, y - sy * h])}Q${P([x - sy * bd, y + cx * bd])} ${P([x + cx * h, y + sy * h])}`; if (i % 3) a += d; else b += d; c += d; });
  const pal = o.pal ?? strawPal(o.stage ?? 1); return line(c, w * 1.9, INK, o.a ?? 1) + line(a, w, pal.b, o.a ?? 1) + line(b, w, pal.l, o.a ?? 1);
}

// ---------------------------------------------------------------- the mitten: wrist at 0,0, fingers toward +x, length 1
const MITT = {
  flat: { b: [[-.02, -.17], [.16, -.25], [.45, -.29], [.75, -.26], [.95, -.14], [1, .02], [.92, .17], [.7, .26], [.4, .27], [.14, .2], [-.02, .15]], t: [[.12, -.2], [.24, -.4], [.42, -.52], [.56, -.5], [.6, -.4], [.5, -.3], [.38, -.2]], grip: [.6, 0], tip: [.98, .02] },
  open: { b: [[-.02, -.16], [.14, -.24], [.42, -.3], [.74, -.3], [.98, -.18], [1.05, 0], [.96, .18], [.72, .28], [.4, .28], [.14, .2], [-.02, .15]], t: [[.1, -.18], [.14, -.44], [.24, -.66], [.38, -.7], [.46, -.58], [.42, -.4], [.36, -.22]], grip: [.55, 0], tip: [1.03, 0] },
  grip: { b: [[-.02, -.16], [.14, -.27], [.38, -.35], [.62, -.33], [.78, -.18], [.8, .04], [.7, .24], [.48, .33], [.22, .28], [-.02, .15]], t: [[.2, -.12], [.34, -.3], [.55, -.34], [.72, -.24], [.72, -.1], [.56, -.06], [.36, 0]], grip: [.5, -.05], tip: [.8, .02] },
  fist: { b: [[-.02, -.16], [.12, -.27], [.36, -.34], [.6, -.3], [.73, -.13], [.74, .08], [.62, .26], [.4, .32], [.16, .25], [-.02, .15]], t: [[.14, .02], [.26, -.1], [.44, -.12], [.58, -.04], [.54, .07], [.38, .1], [.24, .13]], grip: [.45, 0], tip: [.74, .02] },
  point: { b: [[-.02, -.16], [.12, -.26], [.36, -.33], [.56, -.31], [.66, -.27], [.95, -.25], [1.12, -.18], [1.14, -.08], [1.02, -.01], [.72, .02], [.7, .14], [.56, .28], [.34, .32], [.14, .24], [-.02, .15]], t: [[.16, .06], [.28, -.04], [.46, -.04], [.58, .05], [.52, .15], [.36, .17], [.24, .16]], grip: [.4, 0], tip: [1.13, -.12] },
};
const weave = (k, c, a) => { const id = uid("w"), s = f1(Math.max(5, k * .021)); return [`<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><path d="M0 ${f1(s / 2)}H${s}M${f1(s / 2)} 0V${s}" stroke="${c}" stroke-width="${f1(s * .2)}" opacity="${a}"/></pattern>`, `url(#${id})`]; };
export function mitt(o) {
  const { x, y, ang = 90, k = 120, pose = "flat", stage = 1 } = o, S = MITT[pose] ?? MITT.flat, f = o.flip ? -1 : 1, a = ang * D2R, q = (p) => [x + (p[0] * Math.cos(a) - p[1] * f * Math.sin(a)) * k, y + (p[0] * Math.sin(a) + p[1] * f * Math.cos(a)) * k];
  const col = stage >= 4 ? mix(M.mitt, M.mittS, .25) : stage === 3 ? mix(M.mitt, M.wetS, .5) : M.mitt, sh = stage === 3 ? mix(M.mittS, M.wetD, .5) : M.mittS, lt = stage === 3 ? mix(M.mittL, M.wetL, .5) : M.mittL, lw = LW(k * 1.7), lit = o.light ?? -1;
  const part = (p, id) => { const d = curve(p.map(q), true), [pd, pu] = weave(k * 2, sh, .55), c = p.map(q), cx = c.reduce((s, v) => s + v[0], 0) / c.length, cy = c.reduce((s, v) => s + v[1], 0) / c.length, ds = curve(c.map((v) => [cx + (v[0] - cx) * .92 + lit * k * .07, cy + (v[1] - cy) * .92 - k * .055]), true); void id; return pd + inked(d, sh, lw * 2) + clip(d, fill(ds, col) + `<path d="${d}" fill="${pu}"/>` + (stage >= 4 ? fill(curve([[.55, -.3], [.8, -.25], [1.1, -.1], [1.1, .3], [.75, .3], [.62, .05]].map(q), true), M.charS, .4) : "")); };
  let s = part(S.t) ; s = part(S.b) + (pose === "flat" || pose === "open" ? "" : ""); s = pose === "flat" || pose === "open" ? part(S.t) + part(S.b) : part(S.b) + part(S.t);
  s += line(curve([[.28, .08], [.42, .12], [.58, .1]].map(q)), lw * .5, M.seam, .8) + line([.32, .41, .5].map((u) => `M${P(q([u, .05]))}L${P(q([u + .015, .16]))}`).join(""), lw * .42, M.seam, .8) + line(curve([[.3, -.2], [.55, -.21], [.78, -.15]].map(q)), lw * .5, lt, .8);
  // frilled cuff behind the rope
  const fr = [], n = 9; for (let i = 0; i <= n; i++) fr.push([-.3 - .07 * (i % 2) - .03 * rnd(i, 3), -.3 + .6 * i / n]); const cuff = curve([[.02, -.19], ...fr, [.02, .19]].map(q), true, .1);
  s = inked(cuff, sh, lw * 2) + fill(curve([[.0, -.16], ...fr.slice(1, 7).map((p) => [p[0] + .05, p[1]]), [0, .05]].map(q), true, .1), col) + line([-.2, -.06, .08, .2].map((v) => `M${P(q([-.26, v * 1.3]))}L${P(q([-.02, v * .8]))}`).join(""), lw * .4, M.seam, .7) + s;
  const rb = curve([[.0, -.2], [.045, 0], [.0, .19]].map(q)); s += line(rb, k * .115, INK) + line(rb, k * .07, M.twine) + line([-.13, -.05, .04, .12].map((v) => `M${P(q([.0, v - .02]))}L${P(q([.06, v + .02]))}`).join(""), k * .014, M.twineS);
  return { svg: s, at: { grip: q(S.grip), tip: q(S.tip), palm: q([.45, 0]), cuff: q([-.15, 0]) } };
}

// ---------------------------------------------------------------- the head: a ball of sackcloth; everything on it lies on the ball, so it turns all the way round
const SHAPE = { 1: { rx: .485, ry: .5, jaw: .0 }, 2: { rx: .48, ry: .5, jaw: .02 }, 3: { rx: .43, ry: .55, jaw: .1 }, 4: { rx: .435, ry: .56, jaw: .13 } };
const PLAITLON = 74;
export function sackHead(o) {
  const { x, y, k, yaw = 0, pitch = 0, roll = 0, t = 0, seed = 1 } = o, stage = o.stage ?? 1, H = SHAPE[stage], look = o.look ?? [0, 0], open = clamp((o.open ?? 0) + (o.talk ?? 0) * .22), sq = o.squash ?? 0, rx = H.rx * (1 + .05 * sq) * k, ry = H.ry * (1 - .05 * sq) * k, drop = (.03 + .1 * open) * k * (stage >= 3 ? 1.15 : 1);
  const lit = o.light?.side ?? -1, rim = o.light?.rim ?? null, br = (o.ember ?? (stage >= 4 ? 1 : 0)) * (.8 + .2 * Math.sin(t * 2.3 + seed)) , lw = LW(k), R = roll * D2R, cR = Math.cos(R), sR = Math.sin(R), abs = (p) => [x + p[0] * cR - p[1] * sR, y + p[0] * sR + p[1] * cR];
  const cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R);
  const pr = (lon, lat) => { const a = lon * D2R, b = lat * D2R, X = Math.cos(b) * Math.sin(a), Y = Math.sin(b), Z = Math.cos(b) * Math.cos(a), x1 = X * cy + Z * sy, z1 = Z * cy - X * sy, y1 = Y * cp - z1 * sp, z2 = Y * sp + z1 * cp; let u = x1, v = y1; if (z2 < 0) { const l = Math.hypot(u, v) || 1; u /= l; v /= l; } const jaw = v < 0 ? 1 - H.jaw * v * v : 1; return [u * rx * jaw, -v * ry + (v < 0 ? v * v * drop : 0), z2]; };
  const raw = (lon, lat) => { const a = lon * D2R, b = lat * D2R, X = Math.cos(b) * Math.sin(a), Y = Math.sin(b), Z = Math.cos(b) * Math.cos(a), z1 = Z * cy - X * sy; return [(X * cy + Z * sy) * rx, -(Y * cp - z1 * sp) * ry, Y * sp + z1 * cp]; };
  // outline: a hand-sewn ball, never a circle
  const out = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, u = Math.sin(a), v = Math.cos(a), w = 1 + .018 * Math.sin(a * 3 + 1.2) + .012 * Math.sin(a * 5 + stage), jaw = v < 0 ? 1 - H.jaw * v * v : 1; return [u * rx * w * jaw, -v * ry * w + (v < 0 ? v * v * drop : 0)]; }), dO = curve(out, true);
  const wet = stage === 3, burnt = stage >= 4, C = wet ? { b: mix(M.sack, "#7d8a92", .5), s: mix(M.sackS, "#4a5866", .55), d: mix(M.sackD, "#2c3846", .5), l: mix(M.sackL, "#c4d4dc", .5) } : burnt ? { b: mix(M.sack, M.sackS, .1), s: mix(M.sackS, M.sackD, .3), d: mix(M.sackD, M.charD, .4), l: M.sackL } : { b: M.sack, s: M.sackS, d: M.sackD, l: M.sackL };
  const [wd, wu] = weave(k, C.d, .5), shift = f1(yaw * D2R * rx);
  let g = `<path d="${dO}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>` + fill(dO, C.s), I = `<g transform="translate(${f1(lit * .085 * k)} ${f1(-.05 * k)})">${fill(dO, C.b)}</g>`;
  I += fill(curve([[lit * .36, -.3], [lit * .2, -.42], [lit * .02, -.45], [lit * .16, -.34], [lit * .3, -.2]].map((p) => [p[0] * k, p[1] * k]), true), C.l, .55) + `<g transform="translate(${shift} 0)"><path d="M${f1(-3 * k)} ${f1(-k)}H${f1(3 * k)}V${f1(k)}H${f1(-3 * k)}Z" fill="${wu}"/></g>`;
  // gathers above the tie, creases
  let fo = ""; for (let i = 0; i < 15; i++) { const lo = -180 + 24 * i + 8 * rnd(i, 3), a = pr(lo, -88), b = pr(lo, -58 + 16 * rnd(i, 5)); if (b[2] > .02) fo += `M${P(a)}Q${P(pr(lo + 4, -72))} ${P(b)}`; } I += line(fo, lw * .55, C.d, .8);
  const seamD = (L) => { const V = L.filter((q) => pr(q[0], q[1])[2] > .04).map((q) => pr(q[0], q[1])); return V.length > 1 ? curve(V) : ""; }, stitch = (L, h, col, w) => { let s = ""; for (const [lo, la, tilt = 0] of L) { const c = pr(lo, la); if (c[2] < .1) continue; const a = pr(lo - h / Math.cos(la * D2R), la + tilt - 1), b = pr(lo + h / Math.cos(la * D2R), la - tilt + 1); s += `M${P(a)}L${P(b)}`; } return line(s, w, col); };
  const sB = Array.from({ length: 12 }, (_, i) => [180 + 3 * Math.sin(i), 84 - i * 14]), sF = Array.from({ length: 6 }, (_, i) => [24 + 4 * Math.sin(i * 1.3), 86 - i * 9]), sS = Array.from({ length: 6 }, (_, i) => [62 + 3 * Math.sin(i), 34 - i * 11]);
  I += line(seamD(sB), lw * .6, M.seam) + stitch(sB, 5, M.seam, lw * .62) + line(seamD(sF), lw * .55, M.seam) + stitch(sF, 4.5, M.seam, lw * .6) + line(seamD(sS), lw * .5, M.seam) + stitch(sS, 4, M.seam, lw * .55);
  const poly3 = (L) => { const p = L.map((q) => pr(q[0], q[1])), z = p.reduce((s, q) => s + q[2], 0) / p.length; return z < -.12 || !p.some((q) => q[2] > 0) ? null : p; }, disc = (lo, la, r, wob = 0, s = 1, m = 14, ry2 = 1) => poly3(Array.from({ length: m }, (_, i) => { const a = i / m * Math.PI * 2, q = r * (1 + wob * (rnd(i, s) - .5) * 2); return [lo + Math.cos(a) * q / Math.cos(la * D2R), la + Math.sin(a) * q * ry2]; }));
  if (stage === 2 || stage === 3) { const p = poly3([[-48, 34], [-28, 38], [-24, 20], [-46, 16]]); if (p) I += fill(poly(p), mix(C.b, C.d, .35)) + line(poly(p), lw * .45, M.seam) + stitch([[-48, 26, 0], [-25, 29, 0]], 3.5, M.seam, lw * .5); }
  // cheeks: round, red, painted
  for (const s of [-1, 1]) { const c = disc(s * 40, -11, 11.5, .05, s + 3, 16); if (!c) continue; I += fill(curve(c, true), wet ? mix(M.cheek, C.s, .5) : burnt ? mix(M.cheek, C.d, s > 0 ? .1 : .3) : M.cheek, burnt ? .85 : .95) + fill(curve(disc(s * 40 + 3 * lit, -9, 7, .15, s + 9, 10) ?? c, true), M.cheekS, .25); if (burnt) { const b = disc(s * 44, -16, 6, .4, 4 + s, 9); if (b) I += fill(curve(b, true), C.d, .5); } }
  // ---- mouth: paint, or the seam ripped open with the fork behind it
  const W = lerp(33, 58, Math.sqrt(open)), base = (l) => -13 - 17 * (1 - (l / W) ** 2), up = [], lo = [], nm = 13;
  for (let i = 0; i <= nm; i++) { const l = -W + 2 * W * i / nm, q = Math.max(0, Math.sin(Math.PI * i / nm)), rg = open > .03 ? (i % 2 ? 1 : -1) * 1.7 * Math.min(1, open * 4) * (.5 + rnd(i, 4)) * q : 0; up.push([l, base(l) + open * 17 * q ** .8 + rg]); lo.push([l, base(l) - open * 30 * q ** .7 - rg * .8]); }
  let mouth = "", over = ""; const mid = pr(0, -26), mz = mid[2];
  if (mz > -.35) {
    const U = up.map((q) => pr(...q)), Lw = lo.map((q) => pr(...q));
    if (open > .03) {
      const hole = poly([...U, ...Lw.slice().reverse()]), fray = burnt ? mix(C.d, M.charD, .4) : C.d;
      mouth += `<path d="${hole}" fill="${E.mouth}" stroke="${INK}" stroke-width="${f1(lw * 1.6)}" stroke-linejoin="round"/>`;
      if (burnt && br > .02) mouth += clip(hole, `<ellipse cx="${f1(mid[0])}" cy="${f1(mid[1] + .14 * k)}" rx="${f1(.24 * k)}" ry="${f1(.1 * k)}" fill="${E.emberD}" opacity="${f1(.5 * br)}"/><ellipse cx="${f1(mid[0])}" cy="${f1(mid[1] + .16 * k)}" rx="${f1(.14 * k)}" ry="${f1(.05 * k)}" fill="${E.ember}" opacity="${f1(.6 * br)}"/>`);
      const down = burnt, tl = o.tines ?? 1; let T = "", T2 = "";
      [-.62, -.21, .21, .62].forEach((v, i) => { const l = v * W, q = Math.max(0, Math.sin(Math.PI * (v + 1) / 2)), a = pr(l, base(l) + open * 17 * q ** .8 + 3), b = pr(l * (down ? .96 : 1.02), base(l) - open * 30 * q ** .7 - 4), len = b[1] - a[1], tw = .034 * k * (o.tineW ?? 1) * (.72 + .28 * Math.sqrt(open)), root = down ? [a[0], a[1]] : [b[0], b[1]], tip = down ? [b[0] + (tl > 1.05 ? v * .03 * k : 0), a[1] + len * (tl > 1.05 ? 1 : .93) + Math.max(0, tl - 1) * .34 * k] : [a[0], b[1] - len * lerp(.86, .97, open) * Math.min(1.15, tl)], bend = v * .03 * k, m = [(root[0] + tip[0]) / 2 + bend, (root[1] + tip[1]) / 2];
        const s1 = `M${P([root[0] - tw, root[1]])}Q${P([m[0] - tw * .95, m[1]])} ${P(tip)}Q${P([m[0] + tw * .95, m[1]])} ${P([root[0] + tw, root[1]])}Z`, hi = `M${P([root[0] + lit * tw * .35, root[1]])}Q${P([m[0] + lit * tw * .35, m[1]])} ${P([tip[0], lerp(tip[1], m[1], .25)])}`; const one = inked(s1, mix(E.tine, E.tineD, burnt ? .5 : .32), lw * 1.3) + fill(`M${P([root[0] - lit * tw, root[1]])}Q${P([m[0] - lit * tw * .95, m[1]])} ${P(tip)}Q${P([m[0], m[1]])} ${P([root[0], root[1]])}Z`, mix(E.tineD, INK, .25), .85) + line(hi, lw * .42, E.tineL, .9) + (burnt && br > 0 ? line(`M${P(lerp2(tip, m, .5))}L${P(tip)}`, lw * .5, E.ember, .45 * br) : ""); if (down && tl > 1.05) T2 += one; else T += one; void i; });
      mouth += clip(hole, T);
      // lips of torn cloth, threads across the gap
      let th = "", fr = ""; for (let i = 1; i < nm; i++) { const a = U[i], b = Lw[i], h = rnd(i, 31); fr += `M${P(a)}L${P([a[0] + (h - .5) * .03 * k, a[1] + (.02 + .045 * h) * k * Math.min(1, open * 3)])}M${P(b)}L${P([b[0] + (h - .5) * .04 * k, b[1] - (.015 + .03 * h) * k * Math.min(1, open * 3)])}`; if (h > .8 || i === 2) th += `M${P(a)}Q${P([(a[0] + b[0]) / 2 + (h - .8) * .12 * k, (a[1] + b[1]) / 2])} ${P(b)}`; }
      mouth += line(th, lw * .5, INK, .6) + line(th, lw * .26, C.b) + line(fr, lw * .8, INK) + line(fr, lw * .42, C.b) + T2;
      const pd = curve(Lw.slice(1, -1).map((p, i) => [p[0], p[1] + .018 * k + (i % 2) * .004 * k])), pw = lw * 1.1; if (!burnt) mouth += line(pd, pw, M.paint, .75); else mouth += line(curve(Lw.slice(6, -1).map((p) => [p[0], p[1] + .02 * k])), pw, M.paint, .8);
      for (const s of [0, nm]) { const c = U[s]; if (c[2] > .05) over += line(`M${P([c[0] - .02 * k, c[1] - .035 * k])}Q${P([c[0] + (s ? .025 : -.025) * k, c[1]])} ${P([c[0] + .01 * k, c[1] + .03 * k])}`, lw * 1.1, M.paint); }
      if (burnt) mouth += line(curve(U.slice(2, 9).map((p) => [p[0], p[1] - .012 * k])), lw * .5, E.ember, .55 * br);
    } else {
      const c = up.map((q, i) => pr(q[0], q[1] + (i % 3 - 1) * .5)).filter((q) => q[2] > .02); if (c.length > 2) mouth += line(curve(c), lw * 1.75, M.paint) + line(curve(c.map((p) => [p[0], p[1] - lw * .3])), lw * .35, C.d, .8);
      for (const s of [0, nm]) { const c0 = pr(...up[s]), sg = s ? 1 : -1; if (c0[2] > .08) mouth += line(`M${P([c0[0] - .028 * k, c0[1] - .03 * k])}Q${P([c0[0] + sg * .02 * k, c0[1] - .012 * k])} ${P([c0[0] + .02 * k * sg, c0[1] + .03 * k])}`, lw * 1.35, M.paint); }
      let st = ""; for (let i = 2; i < nm - 1; i += 2) { const a = pr(up[i][0], up[i][1] + 3.4), b = pr(up[i][0] + 1, up[i][1] - 3.4); if (a[2] > .1) st += `M${P(a)}L${P(b)}`; } mouth += line(st, lw * .5, M.seam, .9);
    }
  }
  // ---- eyes
  let eyes = ""; const eAt = {};
  if (o.eyes !== false) for (const s of [-1, 1]) {
    const L0 = s * 21, B0 = 13 + (s > 0 ? 2.5 : 0), c0 = pr(L0, B0); eAt[s < 0 ? "eyeL" : "eyeR"] = abs(c0); if (c0[2] < -.15) continue;
    if (!burnt) { const lo2 = L0 + look[0] * 13, la = B0 - look[1] * 11, mv = Math.hypot(...look), c = disc(lo2, la, wet ? 7.8 : 7.4, .06, s + 5, 14, 1.12); if (mv > .12) { const r = disc(L0, B0, 7, .1, s + 5, 12); if (r) eyes += fill(curve(r, true), M.paint, .16); const a = pr(L0, B0), b = pr(lo2, la); eyes += line(`M${P(a)}L${P(b)}`, .1 * k, M.paint, .13); }
      if (c) { eyes += fill(curve(c, true), M.paint); const h = pr(lo2 + lit * 2.6, la + 3); eyes += `<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="${f1(.012 * k)}" fill="${C.l}" opacity=".5"/>`; }
      if (wet) for (const q of [-3, 2.5]) { const a = pr(lo2 + q, la - 5), b = pr(lo2 + q * 1.2, la - 24 - 7 * rnd(q, s)); eyes += line(`M${P(a)}L${P(b)}`, lw * .8, M.paint, .6); }
      eAt[s < 0 ? "eyeL" : "eyeR"] = abs(pr(lo2, la));
    } else {
      const r = s > 0 ? 13.2 : 10.8, d = disc(L0 * 1.02, B0 - 1, r, .16, s * 3 + 11, 13, 1.06), d2 = disc(L0 * 1.02, B0 - 1, r * 1.17, .2, s * 3 + 11, 13, 1.06); if (!d) continue;
      eyes += fill(curve(d2, true), M.charD, .85) + fill(curve(d, true), E.mouth) + line(curve(d.slice(8)), lw * 1.1, E.emberD, .5 + .4 * br) + line(curve(d.slice(9)), lw * .45, E.ember, .25 + .7 * br);
      const e = pr(L0 * 1.02 + look[0] * 6.5, B0 - 1 - look[1] * 6.5), q = br * (o.eyesLit ?? 1); eyes += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(.05 * k)}" fill="${E.emberD}" opacity="${f1(.22 * q)}"/><circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(.0165 * k)}" fill="${E.ember}" opacity="${f1(q)}"/><circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(.0095 * k)}" fill="${E.emberCore}" opacity="${f1(q)}"/>`; eAt[s < 0 ? "eyeL" : "eyeR"] = abs(e);
    }
  }
  if (burnt) {   // a hole in the forehead, cracks, soot, half of the face black
    for (const s of [-1, 1]) {   // the cloth sags over the eyes: two heavy folds, low toward the middle; burnt tears run down from the holes
      const F = [[6, 15], [14, 21.5], [25, 25], [38, 22], [45, 14], [37, 28], [24, 34], [11, 30]].map((q) => pr(s * q[0], q[1] + (s > 0 ? 2 : 0))); if (F[2][2] < .05) continue; const lo = curve(F.slice(0, 5)); eyes += fill(curve(F, true, .13), C.s) + line(lo, lw * 2.1, INK) + line(curve([F[7], F[6], F[5]]), lw * .6, C.d) + line(curve(F.slice(1, 4).map((p) => [p[0], p[1] - .022 * k])), lw * .5, C.l, .6);
      let tr = ""; for (const [q, l] of [[-7, 13], [-1, 24], [6, 16]]) { const a = pr(s * 21 + q, 3), b = pr(s * 21 + q * 1.15, 3 - l), w = .013 * k; tr += `M${P([a[0] - w, a[1]])}L${P(b)}L${P([a[0] + w, a[1]])}Z`; } eyes += fill(tr, M.charD, .85);
    }
    for (const [lo, la, r, sd] of [[-34, 52, 9, 2], [52, 24, 10, 5], [58, -30, 12, 8], [-20, -52, 10, 11], [30, 62, 6, 14]]) { const b = disc(lo, la, r, .55, sd, 13), b2 = disc(lo, la, r * .55, .6, sd + 3, 10); if (b) I += fill(curve(b, true), mix(C.d, M.charD, .5), .55); if (b2) I += fill(curve(b2, true), M.charD, .8) + line(curve(b2.slice(0, 6)), lw * .4, E.emberD, .8 * br); }
    const h = disc(9, 47, 7.5, .35, 8, 9, .8); if (h) eyes += fill(curve(h, true), E.mouth) + line(curve(h, true), lw * .6, E.ember, .7 * br); const cr = [[9, 40], [6, 32], [12, 26], [20, 27]].map((q) => pr(...q)); eyes += line("M" + cr.map(P).join("L"), lw * .6, INK, .8);
    const dk = o.dark ?? .8, sd = o.darkSide ?? -lit * 1; void sd; if (dk > 0) { const s = o.darkSide ?? -1, z = [[2, 92], [-3, 62], [5, 40], [-6, 22], [2, 6], [-9, -8], [-2, -24], [-10, -44], [0, -88]].map((q) => { return [(q[0] * .012 + .3) * s * rx + (yaw * .0035) * rx, -q[1] / 90 * ry * 1.05]; }); I += ""; over += clip(dO, fill("M" + z.map(P).join("L") + `L${P([s * k, .9 * k])}L${P([s * k, -.9 * k])}Z`, mix(M.charD, "#0a0c1c", .4), dk * .8)); }
  }
  if (wet) { let dr = "", hi = ""; for (const v of [-.6, -.2, .2, .6]) { const a = pr(v * 50, 4), b = pr(v * 52, -52); if (a[2] > .1) { hi += `M${P(a)}L${P(b)}`; dr += `M${P([a[0] + .02 * k, a[1]])}L${P([b[0] + .02 * k, b[1]])}`; } } I += line(dr, lw * 1.6, C.d, .5) + line(hi, lw * 1.0, C.l, .8); }
  // half black lies under the eyes' glow: over goes first for stage 4
  g += clip(dO, I) + wd + (burnt ? clip(dO, "") + over + mouth + eyes : mouth + over + eyes);
  if (rim) { const s = o.light?.rimSide ?? -lit, a = out.filter((p) => p[0] * s > .12 * rx).sort((p, q) => p[1] - q[1]).map((p) => [p[0] - s * lw * .9, p[1]]); g += line(curve(a), lw * .95, rim, .95); }
  if (burnt || stage === 2) { let s = ""; for (let i = 0; i < 7; i++) { const a = out[(i * 3 + 5) % 22], q = [a[0] * 1.09 + (rnd(i, 7) - .5) * .06 * k, a[1] * 1.06 - .02 * k]; s += `M${P(a)}L${P(q)}`; } g += line(s, lw * .9, INK) + line(s, lw * .45, C.l, .8); }
  const at = { ...eAt, crown: abs([0, -ry]), chin: abs([0, ry + drop]), mouth: abs(mid), lipL: abs(pr(...lo[4])), lipR: abs(pr(...lo[nm - 4])), side: (s) => abs([s * rx, 0]), abs, pr: (a, b) => abs(pr(a, b)) };
  // ---- plaits: hang from the cloth, straight down whatever the head does, a little late
  const plaits = { front: "", back: "" };
  if (o.plaits !== false) for (const s of stage >= 4 ? [-1] : [-1, 1]) { const a = raw(s * PLAITLON, -30), A = abs([a[0] * .97, a[1]]), len = (stage >= 4 ? .78 : .66) * k, w = o.wind ?? 0, sw = .03 * k * Math.sin(t * 1.9 + s) + w; const g0 = o.hang ?? 1, pts = [A, [A[0] + s * .05 * k + sw * .3, A[1] + g0 * len * .33], [A[0] + s * .03 * k + sw * .7, A[1] + g0 * len * .7], [A[0] + sw, A[1] + g0 * len]]; plaits[a[2] > -.42 ? "front" : "back"] += plait(pts, k, stage, s, s * lit > 0); }
  return { svg: `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(roll)})">${g}</g>`, plaits, at, out: dO };
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function plait(pts, k, stage, s, lit) {
  const S = spine(pts, 16), n = 7, w = .068 * k, lw = LW(k) * .8; let g = ""; const wet = stage === 3, c = wet ? mix(M.plait, M.wetS, .45) : stage >= 4 ? mix(M.plait, M.char, .18) : M.plait, cs = wet ? mix(M.plaitS, M.wetD, .5) : M.plaitS, cl = wet ? M.wetL : M.plaitL;
  const q = (u, v) => { const { c: p, t: T } = S.pos(clamp(u)); return [p[0] - T[1] * v, p[1] + T[0] * v]; };
  const tuft = []; for (let i = 0; i < 6; i++) { const e = q(1, 0), { t: T } = S.pos(1), v = (i - 2.5) / 2.5; tuft.push(`M${P(q(.95, v * w * .5))}Q${P([e[0] + T[0] * .08 * k - T[1] * v * w * 1.2, e[1] + T[1] * .08 * k + T[0] * v * w * 1.2])} ${P([e[0] + T[0] * (.13 + .04 * rnd(i, s)) * k - T[1] * v * w * .9, e[1] + T[1] * (.13 + .04 * rnd(i, s)) * k + T[0] * v * w * .9])}`); } g += line(tuft.join(""), lw * 3, INK) + line(tuft.join(""), lw * 1.5, c);
  for (let i = 0; i < n; i++) for (const z of [-1, 1]) { const u = (i + (z > 0 ? .5 : 0)) / n * .96, W = w * (1 - .3 * u), L = 1.35 / n, p = [q(u, z * W * .15), q(u + L * .25, z * W * 1.12), q(u + L * .7, z * W * 1.0), q(u + L, -z * W * .1), q(u + L * .55, -z * W * .28)]; const d = curve(p, true); g += inked(d, (z > 0) === lit ? c : mix(c, cs, .55), lw * 1.2) + line(curve([q(u + L * .2, z * W * .55), q(u + L * .55, z * W * .6), q(u + L * .85, z * W * .12)]), lw * .6, (z > 0) === lit ? cl : cs, .9); }
  const b = q(.97, 0); if (stage <= 2) g += [-1, 1].map((z) => inked(curve([[b[0], b[1]], [b[0] + z * .055 * k, b[1] - .05 * k], [b[0] + z * .105 * k, b[1] - .03 * k], [b[0] + z * .1 * k, b[1] + .04 * k], [b[0] + z * .045 * k, b[1] + .025 * k]], true), M.bow, lw * 1.2)).join("") + `<circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${f1(.026 * k)}" fill="${M.plaitS}" stroke="${INK}" stroke-width="${f1(lw * .7)}"/>`; else { const c1 = [q(.93, -w * .7), q(.95, 0), q(.93, w * .7)]; g += line(curve(c1), lw * 3, INK) + line(curve(c1), lw * 1.7, M.twine); }
  return g;
}

// ---------------------------------------------------------------- neck: a cloth throat (1-3) with the lump, or the broken fork handle (4)
export const lumpAt = (N, u) => N.at(u, 0);
function frill(c, T, w, k, C, dir = 1, seed = 1) {   // a ruffled collar round the end of the throat, opening along T
  const nx = [-T[1], T[0]], n = 11, L = (.1 + .02) * k, A = [], B = []; for (let i = 0; i <= n; i++) { const v = -1 + 2 * i / n, r = (i % 2 ? 1.18 : .94) + .1 * rnd(i, seed); A.push([c[0] + nx[0] * v * w * 1.0, c[1] + nx[1] * v * w * 1.0]); B.push([c[0] + nx[0] * v * w * 1.75 + T[0] * dir * L * r * (1 - .25 * v * v), c[1] + nx[1] * v * w * 1.75 + T[1] * dir * L * r * (1 - .25 * v * v)]); }
  const d = curve([...A, ...B.slice().reverse()], true, .13), lw = LW(k); let f = "", s = ""; for (let i = 0; i <= n; i++) { f += `M${P(lerp2(A[i], B[i], .1))}L${P(lerp2(A[i], B[i], .8))}`; if (i % 2 && i < n) s += poly([lerp2(A[i], B[i], .15), lerp2(A[i], B[i], .97), lerp2(A[i + 1], B[i + 1], .97)]); }
  return inked(d, C.b, lw * 2) + clip(d, fill(s, C.s, .8)) + line(f, lw * .5, C.d, .7);
}
const tieBand = (c, T, w, k) => { const nx = [-T[1], T[0]], p = [-1.12, -.4, .4, 1.12].map((v) => [c[0] + nx[0] * v * w + T[0] * .03 * k * (1 - v * v), c[1] + nx[1] * v * w + T[1] * .03 * k * (1 - v * v)]), d = curve(p), h = p[2]; return line(d, .07 * k, INK) + line(d, .043 * k, M.twine) + line(d, .008 * k, M.twineS, .8) + line(`M${P(h)}Q${P([h[0] + .05 * k, h[1] + .05 * k])} ${P([h[0] + .035 * k, h[1] + .14 * k])}M${P(h)}Q${P([h[0] - .02 * k, h[1] + .06 * k])} ${P([h[0] - .045 * k, h[1] + .12 * k])}`, .034 * k, INK) + line(`M${P(h)}Q${P([h[0] + .05 * k, h[1] + .05 * k])} ${P([h[0] + .035 * k, h[1] + .14 * k])}M${P(h)}Q${P([h[0] - .02 * k, h[1] + .06 * k])} ${P([h[0] - .045 * k, h[1] + .12 * k])}`, .018 * k, M.twine); };
const wood = () => ({ b: mix("#8a5c3c", M.beam, .55), s: M.beamD, l: M.beamL });
function pole(a, b, w0, w1, k, o = {}) {
  const T = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...T) || 1, u = [T[0] / L, T[1] / L], nx = [-u[1], u[0]], q = (s, v) => [a[0] + T[0] * s + nx[0] * v * lerp(w0, w1, s), a[1] + T[1] * s + nx[1] * v * lerp(w0, w1, s)], W = wood(), lw = LW(k), e = o.splitB ? [q(1, -1), q(1.13, -.75), q(1.02, -.45), q(1.2, -.1), q(1.03, .2), q(1.15, .55), q(1.0, 1)] : [q(1, -1), q(1, 1)], s0 = o.splitA ? [q(0, 1), q(-.12, .7), q(-.02, .35), q(-.18, 0), q(-.03, -.3), q(-.1, -.7), q(0, -1)] : [q(0, 1), q(0, -1)], d = poly([...e, ...s0]);
  return inked(d, W.b, lw * 2) + clip(d, fill(poly([q(-.3, .15), q(1.3, .25), q(1.3, 1.1), q(-.3, 1.1)]), W.s, .75) + line([-.6, -.25, .05, .4, .7].map((v, i) => `M${P(q(-.1 + .1 * i, v))}Q${P(q(.5, v + .12 * (i % 2 ? 1 : -1)))} ${P(q(.9 + .05 * i, v))}`).join(""), lw * .5, W.s) + line(`M${P(q(0, -.72))}L${P(q(1.05, -.75))}`, lw * .7, o.rim ?? W.l, .9));
}
const wrap = (a, b, w, k, n = 3) => { const T = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...T) || 1, u = [T[0] / L, T[1] / L], nx = [-u[1], u[0]]; let g = ""; for (let i = 0; i < n; i++) { const c = [a[0] + u[0] * i * .055 * k, a[1] + u[1] * i * .055 * k], d = curve([-1.15, 0, 1.15].map((v) => [c[0] + nx[0] * v * w + u[0] * (.03 * (1 - v * v) + .012 * v) * k, c[1] + nx[1] * v * w + u[1] * (.03 * (1 - v * v) + .012 * v) * k])); g += line(d, .066 * k, INK) + line(d, .042 * k, M.rope) + line(d, .008 * k, M.ropeD, .9); } return g; };

function throat(from, to, o) {
  const { k, stage, C } = o, pts = [from, ...(o.via ?? []), to], S = spine(pts, 24), w = o.w ?? .2 * k, lu = o.lump, lk = o.lumpK ?? 1, len = S.L, lp = lu == null ? null : lerp(-.12, 1.08, lu);
  const W = (u) => w * (1 + .16 * Math.sin(Math.PI * u)) * (1 - .3 * Math.exp(-((u / .07) ** 2)) - .3 * Math.exp(-(((1 - u) / .07) ** 2))) + (lp == null ? 0 : lk * .15 * k * Math.exp(-(((u - lp) * len / (.17 * k)) ** 2))), at = (u, v) => { const { c, t: T } = S.pos(clamp(u)); return [c[0] - T[1] * v * W(clamp(u)), c[1] + T[0] * v * W(clamp(u))]; };
  const n = 22, A = [], B = []; for (let i = 0; i <= n; i++) { A.push(at(i / n, -1)); B.push(at(i / n, 1)); } const d = curve([...A, ...B.slice().reverse()], true, .12), lw = LW(k), [wd, wu] = weave(k, C.d, .5), lit = o.lit;
  let I = ""; const sh = []; for (let i = 0; i <= n; i++) sh.push(at(i / n, -lit * -1 * .3 * -1)); void sh; const E0 = [], E1 = []; for (let i = 0; i <= n; i++) { E0.push(at(i / n, lit * -.3)); E1.push(at(i / n, -lit * 1.1)); } I += fill(curve([...E0, ...E1.reverse()], true, .12), C.s, .9) + `<path d="${d}" fill="${wu}"/>`;
  let f = ""; for (const v of [-.75, -.4, 0, .35, .7]) f += `M${P(at(.02, v * .8))}Q${P(at(.14, v))} ${P(at(.24 + .08 * rnd(v * 9, 2), v * 1.02))}M${P(at(.98, v * .8))}Q${P(at(.86, v))} ${P(at(.74 - .08 * rnd(v * 9, 4), v * 1.02))}`; I += line(f, lw * .55, C.d, .8);
  if (lp != null && lp > .02 && lp < .98) { const c = at(lp, 0), r = Math.min(W(lp) * .8, (lk * .15 + .1) * k); const arc = (r2, a0, a1, w2, col, op) => { const p = []; for (let i = 0; i <= 8; i++) { const a = lerp(a0, a1, i / 8) * D2R; p.push([c[0] + Math.cos(a) * r2, c[1] + Math.sin(a) * r2 * .92]); } return line(curve(p), w2, col, op); }; I += `<ellipse cx="${f1(c[0] + lit * r * .22)}" cy="${f1(c[1] - r * .22)}" rx="${f1(r * .62)}" ry="${f1(r * .52)}" fill="${C.l}" opacity=".8"/>` + arc(r * .95, 15, 165, lw * 1.9, C.d, .85) + arc(r * 1.0, 200, 340, lw * .8, C.d, .55) + arc(r * .55, lit < 0 ? 195 : 285, lit < 0 ? 255 : 345, lw * 1.0, M.sackL, 1); }
  let g = wd + inked(d, C.b, lw * 2) + clip(d, I);
  if (o.open > .02) { const h = []; for (let i = 0; i <= 10; i++) h.push(at(.06 + .92 * i / 10, -.62 * o.open * Math.sin(Math.PI * i / 10) ** .5 + (i % 2 ? .06 : -.05))); for (let i = 10; i >= 0; i--) h.push(at(.06 + .92 * i / 10, .62 * o.open * Math.sin(Math.PI * i / 10) ** .5 + (i % 2 ? .07 : -.04))); const hd = poly(h), w0 = .085 * k; let pl = "", gr = "", hl = ""; const q = (u, v) => { const { c, t: T } = S.pos(clamp(u)); return [c[0] - T[1] * v * w0, c[1] + T[0] * v * w0]; }, wa = [], wb = []; for (let i = 0; i <= 10; i++) { wa.push(q(i / 10, -1)); wb.push(q(i / 10, 1)); gr += i ? `L${P(q(i / 10, .2))}` : `M${P(q(0, .2))}`; hl += i ? `L${P(q(i / 10, -.5))}` : `M${P(q(0, -.5))}`; } const W2 = wood(), pd = curve([...wa, ...wb.slice().reverse()], true, .1); pl = inked(pd, W2.b, lw * 1.6) + clip(pd, fill(curve([...wa.map((p, i) => lerp2(p, wb[i], .62)), ...wb.slice().reverse()], true, .1), W2.s, .8)) + line(gr, lw * .5, W2.s) + line(hl, lw * .7, W2.l) + (o.crack ? line(`M${P(q(.46, -1))}L${P(q(.5, -.2))}L${P(q(.47, .2))}L${P(q(.53, 1))}M${P(q(.5, -.2))}L${P(q(.6, -.35))}`, lw * (.6 + o.crack), INK) : ""); let fr = ""; h.forEach((p, i) => { const c = S.pos(clamp(.06 + .92 * (i <= 10 ? i : 21 - i) / 10)).c; fr += `M${P(p)}L${P(lerp2(p, c, .16 + .2 * rnd(i, 6)))}`; }); let st = ""; for (let i = 0; i < 16; i++) { const u = .7 + .3 * rnd(i, 51), v = -.6 + 1.2 * rnd(i, 52); st += `M${P(at(1, v))}L${P(at(u - .25, v * .8))}`; } g += `<path d="${hd}" fill="${E.mouth}" stroke="${INK}" stroke-width="${f1(lw * 1.4)}"/>` + clip(hd, line(st, lw * 1.4, strawPal(stage).s) + line(st, lw * .6, strawPal(stage).l) + pl) + line(fr, lw * .9, INK) + line(fr, lw * .5, C.l); }
  return { svg: g, at, S, end: S.pos(1), start: S.pos(0) };
}

// ---------------------------------------------------------------- what she has eaten: a gap in the straw, the things inside, stalks across it like a cage
function cage(tube, u, v, rw, rh, k, stage, o) {
  const c = tube.at(u, v), pal = strawPal(stage), n = 15, d = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = 1 + .28 * (rnd(i, o.seed ?? 3) - .5) * 2; return [c[0] + Math.cos(a) * rw * r, c[1] + Math.sin(a) * rh * r]; }), hd = poly(d), e = o.ember ?? 0, id = uid("e"), lw = LW(k);
  let g = fill(hd, E.mouth) + line(hd, lw, INK), I = "";
  if (e > .01) I += `<radialGradient id="${id}"><stop offset="0" stop-color="${E.emberL}" stop-opacity=".95"/><stop offset=".45" stop-color="${E.ember}" stop-opacity=".75"/><stop offset="1" stop-color="${E.emberD}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(c[0])}" cy="${f1(c[1] + rh * .25)}" rx="${f1(rw * 1.05)}" ry="${f1(rh * .9)}" fill="url(#${id})" opacity="${f1(.35 + .6 * e)}"/>`;
  I += (o.items ?? []).join("");
  let b = "", b2 = "", emb = ""; for (let i = 0; i < 22; i++) { const x = c[0] - rw * 1.2 + rw * 2.4 * (i + rnd(i, 71)) / 22, up = i % 2, L = rh * (.35 + .6 * rnd(i, 72)), y = up ? c[1] - rh * 1.25 : c[1] + rh * 1.25, w = k * .013, q = `M${f1(x - w)} ${f1(y)}L${f1(x + (rnd(i, 73) - .5) * rw * .35)} ${f1(y + (up ? 1 : -1) * L)}L${f1(x + w)} ${f1(y)}Z`; if (i % 3) b += q; else b2 += q; } if (e > 0) for (let i = 0; i < 12; i++) emb += `<circle cx="${f1(c[0] + (rnd(i, 81) - .5) * rw * 1.7)}" cy="${f1(c[1] + rh * (.3 + .6 * rnd(i, 82)))}" r="${f1(k * (.006 + .012 * rnd(i, 83)))}" fill="${i % 2 ? E.emberL : E.ember}" opacity="${f1(.4 + .6 * e)}"/>`;
  let bars = ""; for (const [a, z, s] of [[-.95, .75, -1], [-.75, .95, 1], [-.2, .1, 1]]) bars += `M${P([c[0] + a * rw, c[1] - s * rh * 1.05])}Q${P([c[0] + (a + z) / 2 * rw + .1 * rw, c[1]])} ${P([c[0] + z * rw, c[1] + s * rh * 1.05])}`;
  return g + clip(hd, I + emb) + fill(b, pal.b) + fill(b2, pal.s) + line(bars, k * .034, INK) + line(bars, k * .019, pal.b) + line(bars, k * .006, e > .1 ? E.ember : pal.l, .8);
}

// ---------------------------------------------------------------- the whole doll
export function doll(o) {
  const stage = o.stage ?? 1, { x, y, k, t = 0, seed = 1 } = o, pal = strawPal(stage), lit = o.light?.side ?? -1, rim = o.light?.rim ?? null, em = stage >= 4 ? (o.ember ?? 1) * (.78 + .22 * Math.sin(t * 2.3 + seed)) * (1 + .25 * (o.talk ?? 0)) : 0, H = sackHead({ ...o, stage, seed });
  const B = { h: 2.6 * k, w: (stage >= 4 ? .72 : stage === 3 ? .5 : .62) * k, lean: 0, x, y: y + (stage >= 4 ? -.1 : 1.02) * k, ...(o.body ?? {}) }, Nk = o.neck ?? {}, C = stage === 3 ? { b: mix(M.sack, "#7d8a92", .5), s: mix(M.sackS, "#4a5866", .55), d: mix(M.sackD, "#2c3846", .5), l: mix(M.sackL, "#c4d4dc", .5) } : { b: M.sack, s: M.sackS, d: M.sackD, l: M.sackL };
  const breath = 1 + .012 * Math.sin(t * 1.7 + seed), top = [B.x, B.y], end = [B.x + B.lean, B.y + B.h];
  // torso
  const prof = stage >= 4 ? [.3, .82, 1.02, 1.0, .9, .98, 1.02] : stage === 3 ? [.42, .9, 1, .95, 1.12, 1.05, .8] : [.4, .92, 1, .96, .98, 1.02, 1.04], T = strawTube({ pts: B.pts ?? [top, [B.x + B.lean * .25, B.y + B.h * .33], [B.x + B.lean * .65, B.y + B.h * .68], end], w: prof.map((v) => v * B.w * breath), k, pal, seed: seed + 100, ties: B.ties ?? (stage >= 4 ? [.045, .5] : stage >= 2 ? [.5] : [.56]), light: lit, ember: em * .9, rim, t, fringe: 1.15, dens: .72, max: B.max ?? 300, double: stage >= 4 });
  let body = T.svg; const at = { ...H.at, T };
  if (stage >= 2 && B.wrap !== false) { const tw = { tie: stage >= 4 ? M.rope : stage === 2 ? M.cheeseL : M.twine, tieD: stage >= 4 ? M.ropeD : M.cheeseD }; for (const [u, s] of stage >= 4 ? [[.15, .05], [.19, .06], [.23, .055]] : [[.14, .06], [.2, -.06], [.36, .07], [.42, -.05]]) body += ropeBand(T.at, u, k, tw, seed + u * 50, { slant: s, w: stage >= 4 ? .036 : .026, knot: u > .4 }); }
  if (stage === 1 || (stage === 2 && B.apron !== false) || B.apron) body += apron(T, k, stage, t, lit);
  if (stage >= 2 && B.cage !== false) {
    const c = T.at(stage >= 4 ? .34 : .29, stage >= 4 ? .06 : .18), r = (stage >= 4 ? .43 : .24) * k, s = r / 170, it = [];
    if (stage >= 4) { it.push(TR.pot({ x: c[0] - r * .22, y: c[1] - r * .5, r: r * .5, tilt: -14, t }).svg, TR.spoon({ x: c[0] + r * .52, y: c[1] - r * .1, ang: 62, len: r * .95 }).svg, TR.bootProp({ x: c[0] + r * .35, y: c[1] + r * .86, k: s * .85, ang: 24, burnt: 1 }).svg); if (o.bread !== false) it.push(TR.bread({ x: c[0] - r * .38, y: c[1] + r * .56, k: s * .78, bite: true, ang: -12 }).svg); }
    else { it.push(TR.spoon({ x: c[0] - r * .3, y: c[1] - r * .3, ang: 64, len: r * 1.5, bitten: true }).svg); if (o.bread !== false) it.push(TR.bread({ x: c[0] + r * .15, y: c[1] + r * .25, k: s * .95, bite: true, ang: 14 }).svg); if (stage === 3) it.push(TR.bell({ x: c[0] - r * .35, y: c[1] - r * .2, k: s * 1.0, swing: 5 * Math.sin(t * 2) }).svg); }
    body += cage(T, stage >= 4 ? .34 : .29, stage >= 4 ? .06 : .18, r, r * (stage >= 4 ? 1.08 : 1), k, stage, { items: it, ember: em, seed: 3 + stage }); at.cage = c;
    if (stage >= 4) { const b = T.at(.52, -.62); body += TR.bell({ x: b[0], y: b[1], k: k / 330, swing: 7 * Math.sin(t * 1.9) + (o.clank ?? 0) * 18 }).svg; }
  }
  if (stage === 3) { let w = "", dr = ""; for (let i = 0; i < 6; i++) { const a = T.at(.12 + .13 * i, -.7 + 1.4 * rnd(i, 5)), l = k * (.2 + .25 * rnd(i, 6)), g0 = o.hang ?? 1; w += `M${P(a)}Q${P([a[0] + .07 * k * (i % 2 ? 1 : -1), a[1] + g0 * l * .5])} ${P([a[0] + .02 * k + 6 * Math.sin(t * 1.5 + i), a[1] + g0 * l])}`; } void dr; body += line(w, .05 * k, INK) + line(w, .03 * k, M.weed) + line(w, .006 * k, mix(M.weed, "#ffffff", .3)); }
  // neck
  let neck = "", N = null;
  if (stage >= 4) { const cr = H.at.crown, j = Nk.joint ?? [lerp(cr[0], top[0], .28), Math.min(cr[1], top[1]) - .52 * k], tt = [top[0], top[1] + .1 * k]; neck = pole(lerp2(cr, j, -.12), j, .082 * k, .075 * k, k, { splitB: true, rim }) + pole(lerp2(tt, j, -.05), lerp2(tt, j, .94), .1 * k, .085 * k, k, { splitB: true, rim }) + wrap(lerp2(cr, j, .06), j, .1 * k, k, 3); at.joint = j; }
  else { const T0 = { c: H.at.chin }, col = [H.at.chin[0], H.at.chin[1]]; N = throat([col[0], col[1] - .05 * k], [top[0], top[1] + .02 * k], { k, stage, C, lit, w: Nk.w ?? .19 * k, via: Nk.via, lump: Nk.lump ?? null, lumpK: Nk.lumpK, open: Nk.open ?? 0, crack: Nk.crack }); void T0; const s = N.start, e = N.end; neck = frill(e.c, e.t, .2 * k, k, C, 1, 4) + N.svg + tieBand(lerp2(e.c, N.S.pos(.95).c, .6), e.t, .15 * k, k) + frill(N.S.pos(.05).c, s.t, .155 * k, k, C, 1, 9) + tieBand(N.S.pos(.035).c, s.t, .15 * k, k); at.neck = N; }
  // arms
  const arm = (S) => { const A = o[S]; if (!A) return ["", ""]; const s = S === "L" ? -1 : 1, from = A.from ?? T.at(stage >= 4 ? .1 : .085, -s * .84 * -1 * -1), sh = A.from ?? [top[0] + s * B.w * .8 * (stage >= 4 ? .95 : .82), top[1] + (stage >= 4 ? .3 : .26) * k]; void from; const w0 = (stage >= 4 ? .2 : stage === 3 ? .15 : .185) * k * (A.w ?? 1), hk = A.hk ?? (stage >= 4 ? .56 : .44) * k, a = (A.ang ?? 90) * D2R, wr = [A.at[0] - Math.cos(a) * hk * .12, A.at[1] - Math.sin(a) * hk * .12];
    const tb = strawTube({ pts: [sh, ...(A.via ?? []), wr], w: [w0 * .5, w0 * 1.02, w0 * .98, w0 * .86, w0 * .84, w0 * .78, w0 * .62], round: true, k, pal, seed: seed + (s < 0 ? 200 : 300), ties: A.ties ?? (stage >= 4 ? [.16, .5, .78] : stage === 3 ? [.3, .62] : [.6]), light: lit, ember: em * .8, rim: rim, t, endB: true, max: 170, double: stage >= 4 });
    let g = tb.svg; if (A.stitches) { let r = ""; for (let i = 0; i < A.stitches * 5; i++) { const u = (A.stitchU ?? .14) + i * tb.du(.085), h = tb.du(.05), a1 = tb.at(u - h * .5, -.5 + .1 * (i % 2)), b1 = tb.at(u + h, .5), a2 = tb.at(u + h, -.5), b2 = tb.at(u - h * .5, .5); r += `M${P(a1)}L${P(b1)}M${P(a2)}L${P(b2)}`; } g += line(r, .042 * k, INK) + line(r, .026 * k, M.red); }
    if (stage <= 1 && !A.stitches) { let r = ""; for (let i = 0; i < 4; i++) { const u = .05 + i * tb.du(.07), p = tb.at(u, -.35), q = tb.at(u + tb.du(.04), .25); r += `M${P(p)}L${P(q)}`; } g += line(r, .018 * k, M.seam); }
    const h = mitt({ x: A.at[0], y: A.at[1], ang: A.ang ?? 90, k: hk, pose: A.pose ?? "flat", flip: A.flip ?? s > 0, stage, light: lit }); at["hand" + S] = h.at; at["arm" + S] = tb; return [g, h.svg]; };
  const [aL, hL] = arm("L"), [aR, hR] = arm("R"), plaits = H.plaits.front, back = H.plaits.back;
  const svg = stage >= 4 ? back + neck + body + aL + aR + H.svg + plaits + hL + hR : back + body + aL + aR + neck + H.svg + plaits + hL + hR;
  return { svg, back, body, armL: aL, armR: aR, arms: aL + aR, handL: hL, handR: hR, hands: hL + hR, neck, head: H.svg + plaits, plaits, at };
}
function apron(T, k, stage, t, lit) {
  const c = M.apron, s = M.apronS, l = M.apronL, id = uid("a"), z = f1(.15 * k), lw = LW(k), torn = stage >= 2 ? 1 : 0;
  const L = [], R = []; for (const [u, v] of [[.13, .4], [.22, .44], [.34, .5], [.44, .74], [.56, .84], [.75, .92], [.98, .98]]) { L.push(T.at(u, -v)); R.push(T.at(u, v)); }
  const bib = curve([L[0], R[0], ...R.slice(1), ...(torn ? [T.at(.9, .5), T.at(1, .2), T.at(.86, -.1), T.at(.97, -.5)] : []), ...L.slice(1).reverse()], true, .1), st = [-1, 1].map((q) => curve([T.at(.14, q * .36), T.at(.07, q * .42), T.at(.01, q * .5)])).join("");
  let fo = "", sh = ""; for (const v of [-.6, -.25, .15, .5]) fo += `M${P(T.at(.57, v * .8))}Q${P(T.at(.75, v))} ${P(T.at(.97, v * 1.06))}`; sh = curve([T.at(.13, -lit * .12), T.at(.4, -lit * .3), T.at(.6, -lit * .35), T.at(1, -lit * .4), T.at(1, -lit * 1.1), T.at(.5, -lit * 1), T.at(.13, -lit * .6)], true);
  const bd = curve([-.86, -.4, 0, .4, .86].map((v) => T.at(.56 + .012 * (1 - v * v), v)));
  return `<pattern id="${id}" width="${z}" height="${z}" patternUnits="userSpaceOnUse" patternTransform="translate(${f1(T.at(.3, 0)[0])} ${f1(T.at(.3, 0)[1])})"><path d="M0 ${f1(z * .2)}H${z}M${f1(z * .2)} 0V${z}" stroke="${l}" stroke-width="${f1(z * .1)}" opacity=".75"/><path d="M0 ${f1(z * .62)}H${z}M${f1(z * .62)} 0V${z}" stroke="${s}" stroke-width="${f1(z * .22)}" opacity=".45"/></pattern>` + line(st, .12 * k, INK) + line(st, .085 * k, c) + line(st, .02 * k, l, .7) + inked(bib, c, lw * 2) + clip(bib, `<path d="${bib}" fill="url(#${id})"/>` + fill(sh, s, .6) + line(fo, lw * .9, mix(s, INK, .35), .8)) + line(bd, .1 * k, INK) + line(bd, .07 * k, mix(c, s, .35)) + line(bd, .012 * k, l, .8);
}

// ---------------------------------------------------------------- the men as dolls: a sack pulled over THEIR face; hat, beard, moustache stay theirs. o.parts = { back, front } svg drawn by the caller (hat, beard) in place
export function sackFace(a, o = {}) {
  const k = a.k, who = o.who ?? "master", real = o.eyes === "real", G = { x: a.x, y: a.y, k, yaw: a.yaw ?? 0, pitch: a.pitch ?? 0, roll: a.roll ?? 0, t: a.t, light: a.light ?? o.light?.side, rim: o.light?.rim };
  const p = (who === "second" ? secondHead : masterHead)({ ...G, parts: true, look: a.look, blink: a.blink, expr: o.expr ?? "terror", owner: who }), H = sackHead({ ...G, k: k * .98, y: a.y - .01 * k, stage: 1, plaits: false, eyes: !real, open: o.open ?? 0, look: o.paintLook ?? [0, 0], light: o.light, seed: o.seed ?? 2 });
  const holes = real ? realEyes(p, k, a, o, G) : "";
  const inner = H.svg + holes, smile = (o.smile ?? 0) > 0 ? paintedSmile(H, k, who, o) : "";
  return { back: "", front: p.hatB + (who === "second" ? p.hairB : "") + inner + (who === "second" ? p.hairF : "") + (o.beard === false ? "" : p.beard) + (who === "second" ? smile + p.must : p.must + smile) + p.hatF, at: { ...p.at, mouth: H.at.mouth, lipL: H.at.lipL, lipR: H.at.lipR } };
}

// the smile she painted on them: a crescent of sackcloth sewn over the beard, the same curved line she wears, two red cheeks on top of the whiskers
function paintedSmile(H, k, who, o) {
  const pr = H.at.pr, lw = LW(k), W = who === "second" ? 37 : 39, mid = who === "second" ? -44 : -37, end = who === "second" ? -15 : -15, L = Array.from({ length: 11 }, (_, i) => { const u = -1 + .2 * i; return pr(W * u, end + (mid - end) * (1 - u * u)); }), d = curve(L), wd = who === "second" ? .07 : .085;
  let s = who === "second" ? "" : line(d, wd * k + lw * 1.7, INK) + line(d, wd * k, M.sack), st = "", ch = "";
  for (let i = 1; i < 10; i++) { const a = L[i - 1], b = L[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (const q of [-1, 1]) st += `M${P([L[i][0] + n[0] * q * wd * .34 * k, L[i][1] + n[1] * q * wd * .34 * k])}L${P([L[i][0] + n[0] * q * wd * .78 * k, L[i][1] + n[1] * q * wd * .78 * k])}`; }
  for (const q of [-1, 1]) { const c = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; const v = who === "master" ? [-17, 11.5] : [-10, 12.5]; return pr(q * 43 + Math.cos(a) * v[1], v[0] + Math.sin(a) * v[1]); }); ch += line(curve(c, true), lw * .7, mix(M.cheekS, INK, .3)) + fill(curve(c, true), M.cheek); }
  const e0 = L[0], e1 = L[10], u = .035 * k; s += ch + line(st, lw * .55, M.seam) + line(d, lw * 1.9, INK) + line(`M${P([e0[0] - u * .6, e0[1] + u * .5])}Q${P([e0[0], e0[1] - u * .3])} ${P([e0[0] + u * .9, e0[1] - u * .7])}M${P([e1[0] + u * .6, e1[1] + u * .5])}Q${P([e1[0], e1[1] - u * .3])} ${P([e1[0] - u * .9, e1[1] - u * .7])}`, lw * 1.5, INK);
  return `<g opacity="${clamp(o.smile)}">${s}</g>`;
}
// what is left of him: living eyes in two holes torn into the cloth. Skin in the shadow of the hole, sore rims, small pupils, water that stands on the lower lid, a glint that trembles; one tear soaks into the sack
function realEyes(p, k, a, o, G) {
  const w = o.wet ?? .6, t = G.t ?? 0, lk = a.look ?? [0, 0], bl = clamp(a.blink ?? 0), lw = LW(k), skin = M.skin, sk2 = mix(M.skinS, "#7a2f2a", .35); let s = "";
  for (const [e, q] of [[p.at.eyeL, -1], [p.at.eyeR, 1]]) {
    const f = (x, y) => [e[0] + x * k, e[1] + y * k], g = (x, y) => f(q * x, y), tr = .0016 * Math.sin(t * 25 + q) * (o.wet == null ? 0 : 1), hole = Array.from({ length: 14 }, (_, i) => { const u = i / 14 * Math.PI * 2, r = 1 + .16 * (rnd(i, q + 5) - .5) * (i % 2 ? 1.6 : 1); return f(Math.cos(u) * .148 * r, Math.sin(u) * .118 * r); }), hd = curve(hole, true, .1);
    let I = fill(hd, mix(skin, INK, .3)) + fill(curve([g(-.16, -.14), g(.16, -.14), g(.16, .0), g(.09, -.05), g(0, -.075), g(-.09, -.045), g(-.16, .02)], true), mix(M.skinS, INK, .62)) + fill(curve([g(-.1, .05), g(0, .075), g(.1, .05), g(.07, .1), g(0, .112), g(-.07, .1)], true), sk2, .8);
    const up = [g(-.108, .012), g(-.078, -.062), g(-.01, -.09), g(.064, -.072), g(.112, .016)].map(([x, y], i) => [x, lerp(y, e[1] + (.03 + .02 * Math.sin(Math.PI * i / 4)) * k, bl)]), lo = [g(.112, .016), g(.062, .054), g(0, .066 + tr), g(-.062, .052), g(-.108, .012)], ball = curve([...up, ...lo.slice(1, -1)], true, .15);
    const ir = .038 * k, c = f(lk[0] * .054 + tr, -.002 + lk[1] * .028), wt = mix("#f3ead8", "#e9b9a6", .22); let B = fill(ball, wt) + fill(curve([up[0], up[1], up[2], up[3], up[4], ...[g(.07, -.02), g(0, -.036), g(-.07, -.016)]], true, .12), mix(wt, "#6d4a55", .55), .7);
    B += line([[-.1, .012, -.055, .006], [-.095, .02, -.06, .03], [.104, .016, .062, .004], [.1, .022, .066, .03], [-.09, 0, -.062, -.012]].map(([x, y, u, v]) => `M${P(g(x, y))}Q${P(g((x + u) / 2, y + .008))} ${P(g(u, v))}`).join(""), .005 * k, "#c2503f", .75);
    B += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(ir)}" fill="${INK}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(ir * .84)}" fill="#5f86a3"/><path d="M${P([c[0] - ir * .7, c[1] + ir * .1])}A${f1(ir * .72)} ${f1(ir * .72)} 0 0 0 ${P([c[0] + ir * .7, c[1] + ir * .1])}Z" fill="#9cc3d6"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(ir * .34)}" fill="${E.mouth}"/>`;
    B += fill(curve([lo[0], lo[1], lo[2], lo[3], lo[4], ...[g(-.06, .03), g(0, .04 + 2 * tr), g(.06, .03)]], true, .15), E.tear, .78 * w) + line(curve([g(-.07, .036), g(-.03, .046 + tr), g(.02, .047 + tr)]), .008 * k, E.glint, w);
    B += `<ellipse cx="${f1(c[0] - ir * .38)}" cy="${f1(c[1] - ir * .42)}" rx="${f1(ir * .34)}" ry="${f1(ir * .4)}" fill="${E.glint}"/><circle cx="${f1(c[0] + ir * .45)}" cy="${f1(c[1] + ir * .42 - tr * 2 * k)}" r="${f1(ir * .2)}" fill="${E.glint}" opacity=".95"/>`;
    I += `<path d="${ball}" fill="${INK}" stroke="${mix("#b4483c", INK, .15)}" stroke-width="${f1(.022 * k)}" stroke-linejoin="round"/>` + (bl > .95 ? "" : clip(ball, B)) + line(curve(up), .017 * k, INK) + line(curve(up.map(([x, y], i) => [x + (i - 2) * .004 * k * q, y - (.022 + (i === 0 ? .012 : 0)) * k])), .007 * k, mix(sk2, INK, .45), .9) + line(curve([g(-.13, -.055), g(-.07, -.1), g(.03, -.098)]), .012 * k, mix(M.skinS, INK, .7), .9) + line(curve([g(-.085, .085), g(-.01, .1), g(.07, .085)]), .006 * k, mix(sk2, INK, .5), .8);
    s += `<path d="${hd}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2.6)}" stroke-linejoin="round"/>` + clip(hd, I) + line(hole.map((c0, i) => (i % 2 ? `M${P(lerp2(c0, e, .06))}L${P(lerp2(c0, e, -.24))}` : "")).join(""), lw * 1.3, INK) + line(hole.map((c0, i) => (i % 2 ? `M${P(lerp2(c0, e, .06))}L${P(lerp2(c0, e, -.24))}` : "")).join(""), lw * .65, M.sackL);
  }
  const u = clamp(o.tear ?? 0); if (u > .02) { const e = p.at.eyeL, X = e[0] - .035 * k, y0 = e[1] + .07 * k, y1 = y0 + .2 * k * u; s += line(`M${P([X, y0 + .04 * k])}Q${P([X - .012 * k, (y0 + y1) / 2])} ${P([X - .006 * k, y1])}`, .046 * k, M.sackD, .55) + line(`M${P([X, y0 - .012 * k])}Q${P([X - .012 * k, (y0 + y1) / 2])} ${P([X - .006 * k, y1])}`, .013 * k, E.tear, .95) + `<ellipse cx="${f1(X - .006 * k)}" cy="${f1(y1)}" rx="${f1(.017 * k)}" ry="${f1(.024 * k)}" fill="${E.tear}" stroke="${INK}" stroke-width="${f1(.006 * k)}"/><circle cx="${f1(X - .011 * k)}" cy="${f1(y1 + .004 * k)}" r="${f1(.006 * k)}" fill="${E.glint}"/>`; }
  return s;
}

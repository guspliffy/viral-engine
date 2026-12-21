// Folklore stock: the FINE finish (21 Dec 2026, Jonny: more detail in characters, monsters and scenes, natural bodies). Opt-in:
//
//   const ana = preset("wife-pine", { owner: "ana", fine: true });                 // or p.fine = true on any makeStock person
//   p.fine = { light: { from: [-1, -0.5], col: "#ffb45e", a: 0.5 } };              // the frame's light: where it comes from (screen vector), its colour, how strong the lit edge is
//   p.cloth = { top: "weave", skirt: "floral" };                                   // cloth patterns: weave | stripe | plaid | dots | floral (they sit on the body and move with it)
//   fineArt({ light }, () => svg)                                                  // the same finish for a monster / prop drawn with draw.mjs shape(), poly(), tube()
//
// Without p.fine nothing here runs: every delivered video draws byte for byte as it did (proof/parity.mjs).
// What it changes (same slots, same poses, same logs, so every gate still reads the figure):
//   form      shade follows the outline as a crescent on the side away from the light, with a thin lit edge; no more straight vertical band
//   arms      a shoulder that grows out of the body, a rounded elbow, muscle taper, folds where the arm bends, a cuff; hands with a separate thumb and three finger lines
//   legs      thigh / calf taper, knee folds, hem stacking on trousers
//   clothes   sloped shoulders, a hem that waves, tapered folds that fall from the hips
//   face      calm eyes that look calm (the old lash + brow read as angry), lid, lashes, two lights in the iris, a nose with an underside, lips, soft cheeks, a real profile
//   hair      strands from the crown and a broken gloss band
// Detail follows size: k < 45 shapes only, k >= 70 folds and strands, k >= 110 lids, lips and finger lines.
import { INK, n, D2R, lerp, lerp2, clamp, mix, uid, smoothD, pathD, line, ellipse, quad, inkW, lineW, toScreen, headLocal, FINE, P2, sgn } from "./draw.mjs";

const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const DEF = { from: [-0.86, -0.5], col: "#fff1d6", a: 0.32 };
export function fineOf(v) {
  if (!v) return null;
  const l = { ...DEF, ...(v === true ? {} : v.light ?? {}) }, m = Math.hypot(l.from[0], l.from[1]) || 1;
  return { L: [l.from[0] / m, l.from[1] / m], col: l.col, a: l.a, cloth: null };
}
export function fineArt(o, draw) { const keep = FINE.on; FINE.on = fineOf(o ?? true); try { return draw(); } finally { FINE.on = keep; } }
const clip = (d, inner, rule = "") => { if (!inner) return ""; const id = uid("fc"); return `<clipPath id="${id}"><path d="${d}"${rule}/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const bbox = (pts) => { let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } return [a, b, c, d]; };
const light = (hex, u = 0.5) => mix(hex, FINE.on?.col ?? "#fff1d6", u);
const FAR = "M-99999,-99999 h199998 v199998 h-199998 Z ";

// ---------------------------------------------------------------- form: crescent shade + lit edge inside any closed path
export function form(d, pts, fill, shade, k, o = {}) {
  const G = FINE.on, [x0, x1, y0, y1] = bbox(pts), w = Math.min(x1 - x0, y1 - y0), band = o.band ?? 0.3;
  const m = Math.min(band * 0.62 * w, 0.24 * k), e = Math.min(0.08 * w, 0.028 * k);
  // the shade = what the same path, moved toward the light, no longer covers
  let s = `<path d="${FAR}${d}" fill="${shade}" fill-rule="evenodd" transform="translate(${n(G.L[0] * m)},${n(G.L[1] * m * 0.6)})"/>`;
  if (G.a > 0 && e >= 0.8 && o.lit !== false) s += `<path d="${FAR}${d}" fill="${light(fill, 0.5)}" fill-rule="evenodd" opacity="${n(Math.min(0.9, G.a * 1.5))}" transform="translate(${n(-G.L[0] * e)},${n(-G.L[1] * e)})"/>`;
  return s;
}
export function shapeFine(d, pts, fill, shade, k, o = {}) {
  let s = o.ink === false ? "" : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * (o.w ?? inkW(k)))}" stroke-linejoin="round"/>`;
  s += `<path d="${d}" fill="${fill}"/>`;
  if (shade && (o.band ?? 0.3) > 0 && pts) s += clip(d, form(d, pts, fill, shade, k, o));
  return s;
}

// ---------------------------------------------------------------- cloth
const PATTERN = {
  weave: (a, b) => `<path d="M0,3 H12 M0,9 H12" stroke="${a}" stroke-width="0.9"/><path d="M3,0 V12 M9,0 V12" stroke="${b}" stroke-width="0.9"/>`,
  stripe: (a) => `<rect x="0" width="2.4" height="12" fill="${a}"/>`,
  plaid: (a, b) => `<rect width="4" height="12" fill="${a}"/><rect width="12" height="4" fill="${a}"/><rect x="7.4" width="0.9" height="12" fill="${b}"/><rect y="7.4" width="12" height="0.9" fill="${b}"/>`,
  dots: (a) => `<circle cx="3" cy="3" r="1.5" fill="${a}"/><circle cx="9" cy="9" r="1.5" fill="${a}"/>`,
  floral: (a, b) => [[4, 4], [10, 10]].map(([x, y]) => [0, 72, 144, 216, 288].map((q) => `<circle cx="${n(x + 1.4 * Math.cos(q * D2R))}" cy="${n(y + 1.4 * Math.sin(q * D2R))}" r="1" fill="${a}"/>`).join("") + `<circle cx="${x}" cy="${y}" r="0.7" fill="${b}"/>`).join(""),
};
const PSIZE = { weave: 0.09, stripe: 0.16, plaid: 0.34, dots: 0.2, floral: 0.34 };
// the pattern sits on the body: origin at the neck / waist, turned with the trunk
function patternFill(kind, B, k, fill, shade) {
  const size = PSIZE[kind]; if (!size || size * k < 5) return null;
  const id = uid("fp"), ang = Math.atan2(B.nrm[1], B.nrm[0]) / D2R;
  return { id, def: `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="translate(${n(B.nk[0])},${n(B.nk[1])}) rotate(${n(ang)}) scale(${(size * k / 12 * Math.max(0.55, B.c)).toFixed(3)},${(size * k / 12).toFixed(3)})">${PATTERN[kind](mix(fill, shade, 0.75), light(fill, 0.55))}</pattern>` };
}
// a tapered fold: a thin leaf from a to b, bulging by `bow`
const leaf = (a, b, w, bow = 0) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m, mx = a[0] + dx * 0.55 + nx * bow, my = a[1] + dy * 0.55 + ny * bow;
  return `M${n(a[0])},${n(a[1])} Q${n(mx + nx * w * 0.6)},${n(my + ny * w * 0.6)} ${n(b[0] + nx * w * 0.5)},${n(b[1] + ny * w * 0.5)} L${n(b[0] - nx * w * 0.5)},${n(b[1] - ny * w * 0.5)} Q${n(mx - nx * w * 0.6)},${n(my - ny * w * 0.6)} ${n(a[0])},${n(a[1])} Z`;
};
const polyAt = (pts, u) => { const f = clamp(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)); return lerp2(pts[i], pts[i + 1], f - i); };
// folds fall from the hip line a..b to the hem's valleys, long and short in turn, straight while she stands, bowed by the swing (sw px)
export function foldsIn(hem, a, b, fill, shade, k, sw = 0, nf = Math.max(3, Math.round(3 + Math.abs(hem.at(-1)[0] - hem[0][0]) / k * 1.6))) {
  let dark = "", lit = "";
  for (let i = 0; i < nf; i++) {
    const u = (i + 0.5) / nf, e = polyAt(hem, u), top0 = lerp2(a, b, 0.12 + 0.76 * u), t = lerp2(e, top0, i % 2 ? 0.86 : 0.55 + 0.2 * hash(i, nf));
    dark += leaf(t, [e[0], e[1] + 0.02 * k], 0.075 * k * (0.8 + 0.5 * hash(i, 3)), -sw * 0.35 + (u - 0.5) * 0.16 * k) + " ";
    if (k >= 70) { const v = clamp(u + 0.42 / nf), e2 = polyAt(hem, v); lit += leaf(lerp2(e2, lerp2(a, b, 0.12 + 0.76 * v), 0.42 + 0.25 * hash(i, 8)), e2, 0.035 * k, -sw * 0.35) + " "; }
  }
  return `<path d="${dark}" fill="${shade}" opacity="0.72"/>` + (lit ? `<path d="${lit}" fill="${light(fill, 0.55)}" opacity="${n(FINE.on.a)}"/>` : "");
}
// the same folds for a robe drawn as one path of its own (elder robe, man's robe): pts = its skirtPts, d = the path they are clipped to
export function robeFolds(d, sk, fill, shade, k) { const T = sk.fine; return !T || k < 45 || Math.max(T.cloth.sit ?? 0, T.cloth.kneel ?? 0) > 0.8 ? "" : clip(d, foldsIn(sk.slice(3, 8), sk[0], sk[10], fill, shade, k, (T.cloth.swing ?? 0) * k)); }
// a skirt / dress / robe: skirtPts() tags its points; the outline gets a waving hem (and a neck slope when it starts at the shoulders), then folds
export function skirtFine(pts, fill, shade, k, o = {}) {
  const T = pts.fine, B = T.B, low = clamp(Math.max(T.cloth.sit ?? 0, T.cloth.kneel ?? 0)), hem = pts.slice(3, 8), wl = pts[0], wr = pts[10], hw = Math.abs(hem[4][0] - hem[0][0]) / k;
  const nf = Math.max(3, Math.round(3 + hw * 1.6)), amp = 0.028 * k * (1 - 0.7 * low), H2 = [];
  for (let i = 0; i <= nf * 4; i++) { const u = i / (nf * 4), p = polyAt(hem, u); H2.push([p[0], p[1] + (i % 4 === 2 ? -amp : i % 4 === 0 ? amp * 0.5 : 0) * (i && i < nf * 4 ? 1 : 0.3)]); }
  const out = [pts[0], pts[1], pts[2], ...H2, pts[8], pts[9], pts[10]];
  if (T.from < 0.3) {   // one piece from the shoulders: neck, sloped shoulders, armpit, a hint of a waist
    const at = (d, w) => [B.at(d, -B.wid(w, w * 0.72)), B.at(d, B.wid(w, w * 0.72))], t = T.wTop, rows = [[-0.05, 0.17], [0.05, 0.27], [0.15, t * 0.97], [0.3, t * 1.05], [0.62, t * 0.97]].map(([d, w]) => at(d, w));
    out.splice(0, 1, ...rows.map((r) => r[0])); out.splice(out.length - 1, 1, ...rows.map((r) => r[1]).reverse());
  }
  const d = smoothD(out, true, o.tension ?? 0.3);
  let s = o.ink === false ? "" : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * (o.w ?? inkW(k)))}" stroke-linejoin="round"/>`, inner = "";
  s += `<path d="${d}" fill="${fill}"/>`;
  const pt = T.from < 0.3 ? null : FINE.on.cloth?.skirt, pf = pt && patternFill(pt, B, k, fill, shade);
  if (pf) { s += pf.def; inner += `<path d="${d}" fill="url(#${pf.id})" opacity="0.8"/>`; }
  inner += form(d, out, fill, shade, k, { band: 0.34 });
  if (k >= 45 && low < 0.8) {
    const a = T.from < 0.3 ? B.at(1.15, -B.wid(T.wTop, 0.3)) : wl, b = T.from < 0.3 ? B.at(1.15, B.wid(T.wTop, 0.3)) : wr;
    inner += foldsIn(H2, a, b, fill, shade, k, (T.cloth.swing ?? 0) * k, nf);
    if (k >= 70) inner += line(H2.map((p) => [p[0], p[1] - 0.07 * k]), shade, Math.max(1, 0.011 * k), { smooth: true, op: 0.8 });   // the hem's seam
  }
  return s + clip(d, inner);
}
// tops: rows() tags its points; sloped shoulders come from slopeRows, creases from the armpits and a gather over the belt
export const slopeRows = (list) => {
  const mx = Math.max(...list.filter((r) => r[0] < 0.7).map((r) => r[1]));
  if (list[0][0] > 0.12 || mx < 0.3) return list;
  const top = [[-0.05, Math.min(0.17, mx * 0.36)], [0.03, mx * 0.46], [0.1, mx * 0.72], [0.17, mx * 0.88], [0.28, mx * 0.95]], D = (d) => { for (let i = 1; i < list.length; i++) if (d <= list[i][0]) return lerp(list[i - 1][2], list[i][2], clamp((d - list[i - 1][0]) / (list[i][0] - list[i - 1][0]))); return list.at(-1)[2]; };
  return [...top.map(([d, w]) => [d, w, Math.min(D(Math.max(0, d)), w)]), ...list.filter((r) => r[0] > 0.3).map((r) => (r[0] < 0.7 ? [r[0], r[1] * 0.92, r[2], r[3]] : r))];
};
export function topFine(pts, fill, shade, k, o = {}) {
  const { B, list } = pts.fine, d = smoothD(pts, true, o.tension ?? 0.3), end = list.at(-1)[0], pt = FINE.on.cloth?.top, pf = pt && patternFill(pt, B, k, fill, shade);
  let s = o.ink === false ? "" : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * (o.w ?? inkW(k)))}" stroke-linejoin="round"/>`, inner = "";
  s += `<path d="${d}" fill="${fill}"/>`;
  if (pf) { s += pf.def; inner += `<path d="${d}" fill="url(#${pf.id})" opacity="0.8"/>`; }
  inner += form(d, pts, fill, shade, k, { band: 0.32 });
  if (k >= 45 && end > 0.8) {
    const W = (q) => { for (let i = 1; i < list.length; i++) if (q <= list[i][0]) { const u = clamp((q - list[i - 1][0]) / (list[i][0] - list[i - 1][0])); return B.wid(lerp(list[i - 1][1], list[i][1], u), lerp(list[i - 1][2], list[i][2], u)); } return B.wid(list.at(-1)[1], list.at(-1)[2]); };
    let p = "";
    for (const sd of [-1, 1]) {
      p += leaf(B.at(0.78, sd * W(0.78) * 0.36), B.at(0.52, sd * W(0.52) * 0.95), 0.05 * k, sd * 0.04 * k) + " " + leaf(B.at(1.02, sd * W(1.02) * 0.5), B.at(0.66, sd * W(0.66) * 0.98), 0.045 * k, sd * 0.05 * k) + " ";
      if (end > 1.1) p += leaf(B.at(end - 0.42, sd * W(end - 0.42) * 0.42), B.at(end - 0.02, sd * W(end) * 0.5), 0.05 * k, sd * 0.03 * k) + " " + leaf(B.at(end - 0.28, sd * W(end - 0.28) * 0.08), B.at(end - 0.02, sd * W(end) * 0.16), 0.04 * k) + " ";
    }
    inner += `<path d="${p}" fill="${shade}" opacity="0.7"/>`;
  }
  return s + clip(d, inner);
}

// ---------------------------------------------------------------- limbs
// a limb a -> b -> c with a rounded joint: u 0..1 along the upper bone, 1..2 along the lower one; prof = [[u, width px], ...]
function limb(a, b, c, prof, u0 = 0, u1 = 2, round = 0.24) {
  const pt = (u) => {
    if (u <= 1 - round) return lerp2(a, b, u); if (u >= 1 + round) return lerp2(b, c, u - 1);
    const p = lerp2(a, b, 1 - round), q = lerp2(b, c, round), t = (u - 1 + round) / (2 * round); return lerp2(lerp2(p, b, t), lerp2(b, q, t), t);
  };
  const w = (u) => { for (let i = 1; i < prof.length; i++) if (u <= prof[i][0]) return lerp(prof[i - 1][1], prof[i][1], sm((u - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]))); return prof.at(-1)[1]; };
  const N = Math.max(8, Math.round((u1 - u0) * 11)), L = [], R = [], ax = [];
  for (let i = 0; i <= N; i++) {
    const u = lerp(u0, u1, i / N), p = pt(u), q0 = pt(Math.max(u0, u - 0.05)), q1 = pt(Math.min(u1, u + 0.05)), m = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, t = [(q1[0] - q0[0]) / m, (q1[1] - q0[1]) / m], h = w(u) / 2;
    ax.push({ u, p, t, h }); L.push([p[0] - t[1] * h, p[1] + t[0] * h]); R.push([p[0] + t[1] * h, p[1] - t[0] * h]);
  }
  return { L, R, ax, pt, w, closed: (cap0 = 0, cap1 = 0) => {
    const e = ax.at(-1), s = ax[0], tip = (z, k2, sg) => [z.p[0] + sg * z.t[0] * z.h * k2, z.p[1] + sg * z.t[1] * z.h * k2];
    const dome = (z, q, sg) => [-0.72, 0, 0.72].map((v) => [z.p[0] + sg * z.t[0] * z.h * q * Math.sqrt(1 - v * v) + z.t[1] * z.h * v * sg, z.p[1] + sg * z.t[1] * z.h * q * Math.sqrt(1 - v * v) - z.t[0] * z.h * v * sg]);   // L side first at the end, R side first at the start
    return [...L, ...(cap1 ? [tip(e, cap1, 1)] : []), ...R.slice().reverse(), ...(cap0 ? dome(s, cap0, -1) : [])];
  } };
}
const bendOf = (a, b, c) => { const p = Math.atan2(b[1] - a[1], b[0] - a[0]), q = Math.atan2(c[1] - b[1], c[0] - b[0]); return Math.atan2(Math.sin(q - p), Math.cos(q - p)) / D2R; };   // + = turns clockwise on screen
// folds at a bend: three leaves fan out of the inner side of the joint
function bendFolds(a, b, c, wpx, shade, k) {
  const be = bendOf(a, b, c), f = clamp((Math.abs(be) - 12) / 50); if (f <= 0 || k < 45) return "";
  const sd = Math.sign(be), ta = [(b[0] - a[0]), (b[1] - a[1])], tc = [(c[0] - b[0]), (c[1] - b[1])], ma = Math.hypot(...ta) || 1, mc = Math.hypot(...tc) || 1, bis = [ta[0] / ma - tc[0] / mc, ta[1] / ma - tc[1] / mc], mb = Math.hypot(...bis) || 1;
  const root = [b[0] - bis[0] / mb * wpx * 0.42, b[1] - bis[1] / mb * wpx * 0.42]; let p = "";
  for (const [v, l] of [[-0.75, 0.62], [0, 0.55], [0.75, 0.62]]) { const an = Math.atan2(bis[1], bis[0]) + v * sd, q = [root[0] + Math.cos(an) * wpx * l, root[1] + Math.sin(an) * wpx * l]; p += leaf(q, root, 0.16 * wpx * f) + " "; }
  return `<path d="${p}" fill="${shade}" opacity="${n(0.35 + 0.45 * f)}"/>`;
}

// the hand: a relaxed mitten with its own thumb and three finger lines (simple on purpose: Jonny 1 Dec), or a fist round a prop
export function handFine(m, el, wr, size, c, k, pose, thumb, dir) {
  const a = dir ?? Math.atan2(wr[1] - el[1], wr[0] - el[0]), co = Math.cos(a), si = Math.sin(a), Lh = size * 0.84, W = size * 0.36, loc = (u, v) => [wr[0] + co * u * Lh - si * v * W * thumb, wr[1] + si * u * Lh + co * v * W * thumb];
  const grip = pose === "grip" || pose === "hold" || pose === "pinch", point = pose === "point", hw = Math.max(1.5, 0.02 * k), P = (l) => l.map(([u, v]) => loc(u, v));
  const palm = grip ? P([[-0.06, -0.32], [0.16, -0.46], [0.42, -0.56], [0.68, -0.5], [0.8, -0.26], [0.8, 0.06], [0.74, 0.34], [0.5, 0.46], [0.2, 0.4], [-0.06, 0.32]])
    : point ? P([[-0.06, -0.32], [0.16, -0.44], [0.42, -0.5], [0.62, -0.42], [0.7, -0.2], [0.68, 0.02], [0.92, 0.06], [1.12, 0.14], [1.13, 0.27], [0.92, 0.32], [0.62, 0.38], [0.4, 0.44], [0.2, 0.4], [-0.06, 0.32]])
    : P([[-0.06, -0.31], [0.14, -0.43], [0.4, -0.52], [0.64, -0.5], [0.86, -0.36], [0.97, -0.16], [1.0, 0.05], [0.95, 0.22], [0.8, 0.34], [0.58, 0.42], [0.38, 0.44], [0.18, 0.4], [-0.06, 0.31]]);
  const th = grip ? P([[0.1, 0.3], [0.26, 0.56], [0.5, 0.62], [0.7, 0.42], [0.72, 0.22], [0.6, 0.16], [0.4, 0.3], [0.22, 0.14]]) : P([[0.08, 0.28], [0.2, 0.62], [0.42, 0.86], [0.58, 0.9], [0.64, 0.78], [0.54, 0.62], [0.44, 0.44], [0.3, 0.16]]);
  const pd = smoothD(palm, true, 0.42), td = smoothD(th, true, 0.42), st = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * hw)}" stroke-linejoin="round"/>`;
  const ink = st(pd) + st(td);
  let s = `<path d="${pd}" fill="${c.skin}"/>` + clip(pd, form(pd, palm, c.skin, c.skinS, k, { band: 0.36, lit: false }));
  if (k >= 50) {
    const lw = Math.max(0.9, 0.011 * k), F = grip ? [[[0.8, -0.3], [0.56, -0.26]], [[0.82, -0.08], [0.56, -0.04]], [[0.79, 0.14], [0.56, 0.18]]] : point ? [[[0.68, -0.26], [0.48, -0.24]], [[0.7, -0.08], [0.48, -0.04]]] : [[[0.9, -0.3], [0.58, -0.24]], [[0.99, -0.07], [0.6, -0.02]], [[0.97, 0.14], [0.62, 0.18]]];
    s += F.map((q) => line(P(q), mix(c.skinS, "#5a2a30", 0.35), lw)).join("");
  }
  s += (grip ? st(td) : "") + `<path d="${td}" fill="${c.skin}"/>`;
  if (!grip) s += line(P([[0.44, 0.46], [0.33, 0.3], [0.2, 0.24]]), c.skinS, Math.max(1, 0.014 * k), { smooth: true });
  return { ink, fill: s };
}

export function armFine(ctx, S, fit, far, h) {
  const { R, k, P, c } = ctx, sh0 = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), aw = P.armW * k, nk = P2(R.torso.neck), pv = P2(R.torso.pelvis), as = Math.abs(Math.sin((R.Y ?? 0) * D2R));
  const ul = Math.hypot(el[0] - sh0[0], el[1] - sh0[1]) || 1, u = [(el[0] - sh0[0]) / ul, (el[1] - sh0[1]) / ul], ax = [(pv[0] - nk[0]), (pv[1] - nk[1])], al = Math.hypot(...ax) || 1;
  const down = clamp((u[0] * ax[0] + u[1] * ax[1]) / al, -1, 1), raise = clamp((Math.acos(down) / D2R - 25) / 60);
  // the joint sits a little inside the body, so the shoulder is a slope and not a knob
  const sh = [sh0[0] + (nk[0] - sh0[0]) * 0.13 * (1 - as) + ax[0] / al * 0.09 * k, sh0[1] + ax[1] / al * 0.09 * k];
  const inner = ((nk[0] + pv[0]) / 2 - sh[0]) * -u[1] + ((nk[1] + pv[1]) / 2 - sh[1]) * u[0] >= 0 ? "L" : "R";   // which side of the limb faces the trunk (L = (-t.y, t.x))
  const sl = fit.sleeve, dim = (x, xs) => (far ? mix(x, xs, 0.45) : x), skin = c.skin, C2 = far ? { ...c, skin: dim(c.skin, c.skinS) } : c;
  const hand = handFine(h.m, el, wr, P.hand * k, C2, k, h.pose, h.thumb, h.dir);
  const bare = limb(sh, el, wr, [[0, aw * 1.0], [0.25, aw * 1.1], [0.95, aw * 0.8], [1.3, aw * 0.86], [2, aw * 0.56]], sl ? 0.3 : 0, 2.02);
  const paint = (lm, fill, shade, a0, a1, end, folds, parts) => {
    const pts = lm.closed(0.9, end), d = smoothD(pts, true, 0.4), N = lm.L.length, iA = Math.round(a0 * (N - 1)), iB = Math.round(a1 * (N - 1)), out = inner === "L" ? lm.R : lm.L, inn = inner === "L" ? lm.L : lm.R;
    const ink = [...out.slice(iA), ...(end ? [[lm.ax.at(-1).p[0] + lm.ax.at(-1).t[0] * lm.ax.at(-1).h * end, lm.ax.at(-1).p[1] + lm.ax.at(-1).t[1] * lm.ax.at(-1).h * end]] : []), ...inn.slice(iB).reverse()];
    const iw = n(2 * inkW(k));
    const res = [(far || !a0 && !a1 ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${iw}" stroke-linejoin="round"/>` : `<path d="${smoothD(ink, false, 0.4)}" fill="none" stroke="${INK}" stroke-width="${iw}" stroke-linejoin="round" stroke-linecap="round"/>`), `<path d="${d}" fill="${fill}"/>` + clip(d, form(d, pts, fill, shade, k, { band: 0.5 }) + folds)];
    return parts ? res : res.join("");
  };
  // where the ink starts: the outer line at the shoulder's top, the inner one at the armpit; over the body in profile both start lower
  const ua = lerp(lerp(0.02, 0.2, as), 0.02, raise), ub = lerp(lerp(0.3, 0.26, as), 0.1, raise);
  const bp = paint(bare, C2.skin, c.skinS, sl ? 0 : ua / 2, sl ? 0 : ub / 2, 0, sl ? "" : bendFolds(sh, el, wr, aw * 0.6, c.skinS, k * 0.6), true), skinArm = hand.ink + bp[0] + bp[1] + hand.fill;
  if (!sl) return skinArm;
  const to = 1 + (sl.to ?? 0.85), wide = to < 1.3 ? 1.5 : 1.12, fill = dim(c[sl.fill], c[sl.shade]), shade = c[sl.shade];
  const sv = limb(sh, el, wr, [[0, aw * 1.16], [0.22, aw * 1.4], [0.42, aw * 1.38], [0.8, aw * (to < 1.3 ? 1.4 : 1.2)], [1, aw * (to < 1.3 ? wide : 1.16)], [1.35, aw * 1.2], [Math.max(1.4, to), aw * wide]], 0, to);
  const e = sv.ax.at(-1), e1 = sv.ax.at(-2), cd = 0.07 * k, back = (q, dd) => [q[0] - e.t[0] * dd, q[1] - e.t[1] * dd];
  let folds = bendFolds(sh, el, wr, aw * 1.15, shade, k);
  if (k >= 45) {
    const uq = (v, w) => { const i = Math.min(sv.ax.length - 1, Math.max(0, Math.round((v / to) * (sv.ax.length - 1)))), z = sv.ax[i]; return [z.p[0] - z.t[1] * z.h * w, z.p[1] + z.t[0] * z.h * w]; }, si = inner === "L" ? 1 : -1;
    folds += `<path d="${leaf(uq(0.62, -0.1 * si), uq(0.22, 0.75 * si), 0.05 * k, 0.03 * k)} ${to > 1.5 ? leaf(uq(1.3, 0.2), uq(1.72, 0.75), 0.045 * k) + " " + leaf(uq(1.42, -0.5), uq(1.74, -0.55), 0.04 * k) : ""}" fill="${shade}" opacity="0.6"/>`;
    folds += line([back(sv.L.at(-1), cd), back([e.p[0] + e.t[0] * e.h * 0.2, e.p[1] + e.t[1] * e.h * 0.2], cd), back(sv.R.at(-1), cd)], shade, Math.max(1, 0.016 * k), { smooth: true });
  }
  const mouthOf = [sv.L.at(-1), [e.p[0] + e.t[0] * e.h * 0.28, e.p[1] + e.t[1] * e.h * 0.28], sv.R.at(-1)];   // the cuff's opening: a dark lens the wrist comes out of
  const lens = `<path d="${smoothD([mouthOf[0], [e.p[0] + e.t[0] * e.h * 0.32, e.p[1] + e.t[1] * e.h * 0.32], mouthOf[2], [e.p[0] - e.t[0] * e.h * 0.1, e.p[1] - e.t[1] * e.h * 0.1]], true, 0.5)}" fill="${mix(shade, "#1a1040", 0.45)}" stroke="${INK}" stroke-width="${n(inkW(k))}"/>`;
  return (to < 1.3 ? lens : "") + skinArm + paint(sv, fill, shade, ua / to, ub / to, 0.12, folds);
}

export function legFine(ctx, S, fit, far, bandOf) {
  const { R, k, P, c } = ctx, hp = P2(R.P["hip" + S]), kn = P2(R.P["knee" + S]), an = P2(R.P["ankle" + S]), lw = P.legW * k, tr = fit.legs === "trousers", dim = (x, xs) => (far ? mix(x, xs, 0.4) : x);
  const draw = (lm, fill, shade, cap, extra = "") => { const pts = lm.closed(0.4, cap), d = smoothD(pts, true, 0.4); return [`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>`, `<path d="${d}" fill="${fill}"/>` + clip(d, form(d, pts, fill, shade, k, { band: 0.5 }) + extra)]; };
  // the calf bulges to the back of the leg only a little: a symmetric taper reads clean from every yaw
  const bare = draw(limb(hp, kn, an, [[0, lw * 1.2], [0.9, lw * 0.78], [1.05, lw * 0.72], [1.35, lw * 0.8], [1.8, lw * 0.5], [2, lw * 0.46]], tr ? 1.4 : 0, 2.04), dim(c.skin, c.skinS), c.skinS, 0);
  const list = [bare];
  if (tr) {
    const f = c[fit.legFill ?? "bot"], fs = c[fit.legShade ?? "botS"], lm = limb(hp, kn, an, [[0, lw * 1.36], [0.5, lw * 1.12], [1, lw * 0.92], [1.4, lw * 0.9], [1.9, lw * (fit.boots ? 0.68 : 0.8)]], 0, 1.93);
    let fo = bendFolds(hp, kn, an, lw * 0.95, fs, k);
    if (k >= 45) { const q = (v, w) => { const z = lm.ax[Math.min(lm.ax.length - 1, Math.round(v / 1.93 * (lm.ax.length - 1)))]; return [z.p[0] - z.t[1] * z.h * w, z.p[1] + z.t[0] * z.h * w]; }; fo += `<path d="${leaf(q(0.5, 0.1), q(0.1, 0.8), 0.05 * k)} ${fit.boots ? "" : leaf(q(1.62, 0.5), q(1.8, -0.8), 0.045 * k) + " " + leaf(q(1.78, -0.3), q(1.86, 0.9), 0.04 * k)}" fill="${fs}" opacity="0.6"/>`; }
    list.push(draw(lm, dim(f, fs), fs, 0.15, fo));
  }
  if (fit.boots) {
    const bt = 2 - fit.boots, lm = limb(hp, kn, an, [[bt, lw * 0.86], [bt + 0.1, lw * 0.82], [1.8, lw * 0.66], [2, lw * 0.64]], bt, 2.02), z = lm.ax[0];
    list.push(draw(lm, c.shoe, c.shoeS, 0, line([[z.p[0] - z.t[1] * z.h + z.t[0] * 0.07 * k, z.p[1] + z.t[0] * z.h + z.t[1] * 0.07 * k], [z.p[0] + z.t[1] * z.h + z.t[0] * 0.07 * k, z.p[1] - z.t[0] * z.h + z.t[1] * 0.07 * k]], mix(c.shoe, "#ffffff", 0.18), Math.max(1.2, 0.018 * k))));
  }
  return list.map((q) => q[0]).join("") + list.map((q) => q[1]).join("");
}

// ---------------------------------------------------------------- head
// the profile line (local hh, + = forward): brow, nose, lips, chin; w = how much of the profile shows
const PROF = [[-0.4, 0], [-0.2, 0.012], [-0.1, 0.004], [-0.03, -0.012], [0.05, 0.03], [0.115, 0.082], [0.145, 0.088], [0.17, 0.05], [0.19, 0.012], [0.23, 0.012], [0.258, 0.03], [0.285, 0.014], [0.31, 0.026], [0.345, -0.002], [0.4, 0.012], [0.45, 0.018], [0.56, 0]];
export const profAt = (y) => { if (y <= PROF[0][0] || y >= PROF.at(-1)[0]) return 0; for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) return lerp(PROF[i - 1][1], PROF[i][1], sm((y - PROF[i - 1][0]) / (PROF[i][0] - PROF[i - 1][0]))); return 0; };

export function headFine(F, hd, hs, c) {
  const k = F.k; if (F.back) return "";
  const G = FINE.on, m = 0.13 * k;
  let s = `<path d="${FAR}${hd}" fill="${c.skinS}" fill-rule="evenodd" opacity="0.75" transform="translate(${n(G.L[0] * m)},${n(-0.05 * k)})"/>`;   // cheek and jaw turned from the light
  if (G.a > 0) s += `<path d="${FAR}${hd}" fill="${light(c.skin, 0.7)}" fill-rule="evenodd" opacity="${n(G.a * 1.5)}" transform="translate(${n(-G.L[0] * 0.03 * k)},${n(-G.L[1] * 0.03 * k)})"/>`;
  return clip(hd, s);
}
export function hairFine(F, cap, fill, shade, sheen, k) {
  const sc = toScreen(F, cap), d = smoothD(sc, true, 0.3), hl = sheen ?? mix(fill, "#ffffff", 0.22);
  if (k < 60) return shapeFine(d, sc, fill, shade, k, { band: 0.36 });
  const ys = cap.map((q) => q[1]), top = Math.min(...ys), crown = [-0.12 * F.s + (F.back ? 0 : 0.04 * F.f * F.cf), top + 0.05], N = 15;
  let inner = "", dk = "", gl = "";
  const [x0, x1, , y1] = bbox(cap);
  for (let i = 0; i < N; i++) {   // strands: from the crown over the skull, down to the cap's lower edge
    const u = (i + 0.5) / N * 2 - 1, wob = 0.05 * (hash(i, 5) - 0.5), ex = (x0 + x1) / 2 + u * (x1 - x0) * 0.54 + wob, ey = lerp(-0.12, y1, Math.abs(u) ** 0.8), cx = crown[0] + (ex - crown[0]) * 0.86, cy = crown[1] + (ey - crown[1]) * 0.22;
    const Q = (t) => F.p((1 - t) ** 2 * crown[0] + 2 * t * (1 - t) * cx + t * t * ex, (1 - t) ** 2 * crown[1] + 2 * t * (1 - t) * cy + t * t * ey);
    dk += leaf(Q(0.12), Q(0.75 + 0.25 * hash(i, 2)), 0.018 * k, 0) + " ";
    const g0 = 0.3 + 0.05 * hash(i, 9), g1 = g0 + 0.13 + 0.1 * hash(i, 4), a = Q(g0), b = Q(g1), mid = Q((g0 + g1) / 2);
    if (i % 5 !== 3) gl += `M${n(a[0])},${n(a[1])} Q${n(mid[0])},${n(mid[1])} ${n(b[0])},${n(b[1])} `;
  }
  inner += form(d, sc, fill, shade, k, { band: 0.36, lit: false }) + `<path d="${dk}" fill="${shade}"/>` + `<path d="${gl}" fill="none" stroke="${hl}" stroke-width="${n(Math.max(1.2, 0.028 * k))}" stroke-linecap="round" opacity="0.85"/>`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/><path d="${d}" fill="${fill}"/>` + clip(d, inner);
}

const cub = (p, t) => { const v = 1 - t; return [0, 1].map((i) => v ** 3 * p[0][i] + 3 * v * v * t * p[1][i] + 3 * v * t * t * p[2][i] + t ** 3 * p[3][i]); };
// one eye. c = screen centre, dir = outer corner side, W / H px, rot = head tilt (deg); o = { open, look, up, fear, squint, iris, child, lash, skinS, k, rx (0..1 narrowing) }
function eyeFine(c, W, H, dir, o) {
  const k = o.k, a = W / 2, T = o.rot * D2R, at = (x, y) => [c[0] + (x * dir) * Math.cos(T) - y * Math.sin(T), c[1] + (x * dir) * Math.sin(T) + y * Math.cos(T)], big = o.fear ? 1.22 : 1, op = clamp(o.open), sq = o.squint ?? 0;
  // lid curves in local px (x toward the outer corner, y down)
  const inn = [-a, 0.14 * H], out = [a, 0.02 * H], lo1 = [-0.45 * a, (0.6 - 0.25 * sq) * H * (o.fear ? 1.1 : 1)], lo2 = [0.5 * a, (0.58 - 0.3 * sq) * H * (o.fear ? 1.1 : 1)], hi1 = [-0.74 * a, -0.68 * H * big], hi2 = [0.4 * a, -0.84 * H * big];
  const shut1 = [-0.5 * a, 0.46 * H], shut2 = [0.5 * a, 0.44 * H], u1 = lerp2(shut1, hi1, op), u2 = lerp2(shut2, hi2, op), up = [inn, u1, u2, out], lw = [inn, lo1, lo2, out];
  const S = (cv, N = 10, t0 = 0, t1 = 1, dy = () => 0) => Array.from({ length: N + 1 }, (_, i) => { const t = lerp(t0, t1, i / N), p = cub(cv, t); return at(p[0], p[1] + dy(t)); });
  const th = (o.child ? 0.034 : o.lash ? 0.044 : 0.034) * k * (0.75 + 0.25 * W / (0.22 * k)), thick = (t) => -th * (0.3 + 0.7 * Math.sin(Math.PI * clamp(t * 0.72 + 0.12)));
  const tip = at(a + (o.lash ? 0.035 : 0.012) * k, (o.lash ? -0.018 : 0.012) * k), lashD = smoothD([...S(up), tip, ...S(up, 10, 0, 1, thick).reverse()], true, 0.45);
  const lashes = `<path d="${lashD}" fill="${INK}"/>`;
  if (op < 0.14) { let s = lashes; if (o.lash && k >= 90) for (const t of [0.62, 0.8]) { const p = cub(up, t); s += line([at(p[0], p[1]), at(p[0] + 0.03 * k, p[1] + 0.035 * k)], INK, Math.max(1.2, 0.014 * k)); } return s; }
  const d = pathD([...S(up), ...S(lw).reverse()]), r = (o.child ? 0.47 : 0.51) * H * (o.fear ? 0.76 : 1), rx = r * Math.min(1, 0.55 + 0.45 * o.rx), lx = (o.look ?? 0) * dir * (a - rx * 0.75), iy = (-0.06 - 0.2 * (o.up ?? 0)) * H, ic = at(lx, iy);
  const iris = o.iris ?? "#3a2418", gx = FINE.on.L[0] <= 0 ? -1 : 1;
  let s = `<path d="${d}" fill="#f6f0e8"/>`, i = "";
  i += ellipse(ic, rx, r, mix(iris, "#0b0710", 0.45)) + ellipse(ic, rx * 0.86, r * 0.86, iris) + ellipse([ic[0], ic[1] + r * 0.34], rx * 0.62, r * 0.42, mix(iris, "#ffc47a", 0.38)) + ellipse(ic, rx * 0.44, r * 0.44, "#0b0710");
  i += `<path d="${pathD([...S(up, 10, 0, 1, () => -0.5 * H), ...S(up, 10, 0, 1, () => 0.17 * H * op).reverse()])}" fill="#2a1a40" opacity="0.26"/>`;   // the lid's shadow on the ball
  i += ellipse([ic[0] + gx * rx * 0.34, ic[1] - r * 0.36], Math.max(1, rx * 0.25), Math.max(1, r * 0.25), "#fff");
  if (k >= 90) i += ellipse([ic[0] - gx * rx * 0.36, ic[1] + r * 0.38], Math.max(0.8, rx * 0.12), Math.max(0.8, r * 0.12), "#fff", { op: 0.75 });
  s += clip(d, i);
  if (k >= 70) s += line(S(lw, 8, 0.35, 1), mix(o.skinS, "#4a2030", 0.4), Math.max(1, 0.01 * k), { smooth: true });
  s += lashes;
  if (k >= 100 && !o.fear) s += line(S(up, 8, 0.16, 0.9, (t) => -th * 0.7 - (0.014 + 0.016 * Math.sin(Math.PI * t)) * k), mix(o.skinS, "#5a2a30", 0.25), Math.max(1, 0.011 * k), { smooth: true });
  return s;
}

// the whole face. Same contract as draw.mjs faceSvg: { svg, eyes, mouth, ey, my, nodY, fx }. gs = the children's story states (fakeSleep, slit, tremble, wide, shout, shut)
export function faceFine(F, sp, col, e, ctx) {
  const k = F.k, s = F.s, as = F.as, f = F.f, nodY = clamp(F.nod / 18, -1.4, 1.2) * 0.06 - e.up * 0.06, B = clamp((0.90 - as) / 0.30), cfT = 1 - as * (0.55 - 0.20 * B), child = ctx?.fineKind === "child", c = ctx?.c ?? {}, skinS = c.skinS ?? "#d7ab8a", skin = c.skin ?? "#eac0a0";
  const X = typeof ctx?.pose?.expr === "object" && ctx.pose.expr ? ctx.pose.expr : {}, gs = X.gs ?? (e.state === "shut" ? "shut" : null), warm = !!X.warm;
  const fear = e.fear || gs === "wide", scream = e.scream || gs === "shout", talk = scream || (fear && e.talk < 0.05) ? 0 : e.talk, smile = e.smile || warm;
  const fx = (x) => F.fcx + x * (x * f > 0 ? cfT : F.cf), ey = -0.06 + nodY, my = 0.3 + nodY + (scream ? 0.02 : 0), eyes = [], lash = ctx?.fineKind === "woman" || ctx?.fineKind === "tall" || child;
  let svg = "";
  const cheek = col.blush ?? "#f08a96", old = ctx?.fineKind === "elder";
  if (sp.blush !== false && k >= 45) for (const side of [-1, 1]) {   // soft cheeks
    if (side !== f && as > 0.6) continue;
    const p = F.p(F.fcx + side * 0.26 * F.cf, 0.13 + nodY), id = uid("fb"), rx = 0.125 * k * (side === f ? 1 : 1 - 0.5 * as);
    svg += `<radialGradient id="${id}"><stop offset="0" stop-color="${cheek}" stop-opacity="${sp.blush ? 0.55 : 0.26}"/><stop offset="0.55" stop-color="${cheek}" stop-opacity="${sp.blush ? 0.3 : 0.14}"/><stop offset="1" stop-color="${cheek}" stop-opacity="0"/></radialGradient>` + ellipse(p, rx, 0.085 * k, `url(#${id})`);
  }
  const shutEye = gs === "fakeSleep" || gs === "tremble" || gs === "shut" || (sp.calmLids && !fear && !e.stern && !e.tearful && !gs), EH = Math.max(sp.eye[1] * (child ? 0.8 : lash ? 1.0 : 0.92), 0.105), dark = mix(col.brow ?? "#2b2030", skin, 0.12);
  for (const side of [-1, 1]) {
    const near = side === f, w = sp.eye[0] * (child ? 0.98 : 1.0) * (1 - 0.15 * as - 0.45 * as * (near ? B : 1 - B));
    if (!near && Math.abs(F.yaw) > 65) continue;
    const c0 = F.p(fx(side * 0.18), ey), open = shutEye ? (sp.calmLids && !gs && smile ? 0 : 0) : gs === "slit" ? (near ? 0.34 * clamp(X.slit ?? 1) : 0) : sm((0.7 - e.blink) / 0.5) * (sp.open != null && !fear ? sp.open : 1);
    eyes.push({ side, c: c0, w });
    svg += eyeFine(c0, w * k, EH * k, side, { k, rot: F.tilt, open: open * (smile && !shutEye ? 0.86 : 1) * (e.stern ? 0.86 : 1) * (old && !fear ? 0.84 : 1), squint: smile ? 0.8 : old ? 0.3 : 0, look: e.look, up: e.up, fear, iris: sp.iris, child, lash, skinS, rx: w / sp.eye[0] });
    if (e.tearful && open > 0.2) { const g = (x) => [c0[0] + x * w * k, c0[1] + (0.4 - 0.5 * x * x) * EH * k]; svg += line([g(-0.34), g(-0.1), g(0.12), g(0.34)], "#e6f1fb", Math.max(1.4, 0.022 * k), { smooth: true, op: 0.95 }); }
    if (gs === "tremble" && X.tear != null && X.tear >= 0 && side === (X.tearSide ?? f)) { const u = sm((X.tear * 30 - 8) / 20), p = [c0[0] + side * 0.3 * w * k, c0[1] + (0.05 + 0.24 * u) * k]; svg += `<path d="M${n(p[0])},${n(p[1] - 0.05 * k)} q${n(0.03 * k)},${n(0.045 * k)} 0,${n(0.065 * k)} q${n(-0.03 * k)},${n(-0.02 * k)} 0,${n(-0.065 * k)} Z" fill="#dfeaf5"/>`; }
    // the brow: a tapered soft arch; its slant carries the mood
    const raise = (e.up ? 0.02 : 0) + (scream ? 0.035 : fear ? 0.03 : 0) + 0.014 * clamp(talk) + (smile ? 0.012 : 0) - (e.stern ? 0.03 : 0), by = ey - (child ? 0.235 : 0.215) - raise + (e.blink > 0.5 ? 0.012 : 0);
    const inD = fear || scream ? -0.045 : e.tearful || gs === "tremble" ? -0.055 : e.stern ? 0.05 : gs === "slit" || gs === "fakeSleep" ? -0.01 : -(sp.browIn ?? 0) - 0.004, outD = e.stern ? -0.02 : e.tearful || fear ? 0.045 : 0.034, xq = w / sp.eye[0];
    const bw = (sp.browW ?? 0.04) * (child ? 0.72 : 1) * k, xi = fx(side * 0.18) - side * 0.115 * xq, xo = fx(side * 0.18) + side * 0.135 * xq, xLim = F.rx * Math.sqrt(Math.max(0, 1 - (by / (1.05 * F.ry)) ** 2)) - 0.025, xo2 = side === f && as > 0.02 ? f * Math.min(f * xo, xLim) : xo;
    if (Math.abs(xo2 - xi) < 0.04 || (side === f && f * (xo2 - xi) < 0)) continue;
    const cv = [[xi, by + inD], [lerp(xi, xo2, 0.35), by + inD * 0.5 - 0.022], [lerp(xi, xo2, 0.68), by - 0.03 + outD * 0.35], [xo2, by + outD]], up = [], dn = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10, p = cub(cv, t), q = F.p(p[0], p[1]), h = bw * 0.5 * (t < 0.15 ? lerp(0.72, 1, t / 0.15) : lerp(1, 0.22, ((t - 0.15) / 0.85) ** 1.4)); up.push([q[0], q[1] - h]); dn.push([q[0], q[1] + h]); }
    svg += `<path d="${smoothD([...up, ...dn.reverse()], true, 0.4)}" fill="${dark}"/>`;
  }
  // nose
  if (k >= 45 && Math.abs(F.yaw) <= 66) {
    const nose = mix(col.nose ?? "#c48a74", skinS, 0.15), nx = fx(0) + s * 0.055, g = f * (0.2 + 0.8 * clamp(as * 1.6)), ns = child ? 0.74 : 1, q = (x, y) => F.p(nx + x * ns, 0.165 + (y - 0.165) * ns + nodY - (child ? 0.012 : 0));
    if (k >= 70) svg += `<path d="${smoothD([q(-0.042, 0.148), q(0.012 * g, 0.135), q(0.05 * 1, 0.145), q(0.042, 0.172), q(0.006, 0.186), q(-0.036, 0.172)], true, 0.5)}" fill="${skinS}"/>`;
    if (as > 0.12) { const h = clamp((as - 0.12) / 0.3); svg += line([q((0.012 + 0.012 * h) * f, 0.05), q((0.018 + 0.026 * h) * f, 0.1), q((0.04 + 0.02 * h) * f, 0.142), q((0.034 + 0.012 * h) * f, 0.166), q(0.0, 0.174)], nose, lineW(k) * 1.35, { smooth: true }); }
    else svg += line([q(-0.03, 0.166), q(0.002, 0.178), q(0.034, 0.166)], nose, lineW(k) * 1.35, { smooth: true });
    if (FINE.on.a > 0 && k >= 90) svg += ellipse(q(FINE.on.L[0] * 0.014, 0.115), 0.013 * k, 0.018 * k, light(skin, 0.8), { op: 0.8 });
  }
  // mouth: r(x, y) in hh from its centre; ph = the part that hides behind the turned face
  const ph = 1 - 0.38 * as, prof = clamp((Math.abs(F.yaw) - 62) / 14), mx = fx(0) + s * 0.035 - (prof ? f * 0.03 * prof : 0), mc = F.p(mx, my), M = (x, y) => F.p(mx + x * ph, my + y), lip = col.mouth ?? "#6a2a38", full = sp.mouthW > 0.026 || ctx?.id?.face === "lips" ? 1.35 : child ? 0.75 : 1, lw = Math.max(1.4, 0.02 * k);
  const D = (l, t = 0.45) => smoothD(l.map((p) => M(p[0], p[1])), true, t), lower = mix(lip, skin, 0.42);
  if (scream || (fear && talk <= 0.05) || talk > 0.05) {
    const o = scream ? 1 : fear ? 0.36 : clamp(talk), wx = scream ? 0.088 : fear ? 0.055 : 0.068 + 0.018 * Math.sin(Math.PI * o) - 0.012 * o, h1 = -0.012 - (scream ? 0.07 : 0.018 * o), h2 = scream ? 0.115 : 0.022 + 0.085 * o, cr = fear || scream ? 0.012 : -0.002;
    const lipO = D([[-wx - 0.012, cr], [-wx * 0.5, h1 - 0.014], [0, h1 - 0.008], [wx * 0.5, h1 - 0.014], [wx + 0.012, cr], [wx * 0.55, h2 + 0.018], [0, h2 + 0.026], [-wx * 0.55, h2 + 0.018]]), hole = D([[-wx, cr], [-wx * 0.5, h1], [0, h1 + 0.005], [wx * 0.5, h1], [wx, cr], [wx * 0.55, h2 * 0.92], [0, h2], [-wx * 0.55, h2 * 0.92]]);
    if (k >= 70) svg += `<path d="${lipO}" fill="${mix(lip, skin, 0.35)}"/>`;
    svg += `<path d="${hole}" fill="#4a1526"/>`;
    if (k >= 60 && (o > 0.42 || scream) && !(fear && !scream)) svg += clip(hole, `<path d="${D([[-wx, h1 - 0.03], [wx, h1 - 0.03], [wx * 0.9, h1 + 0.012 + 0.008 * o], [0, h1 + 0.02 + 0.008 * o], [-wx * 0.9, h1 + 0.012 + 0.008 * o]], 0.2)}" fill="#f7efe6"/>` + ellipse(M(0, h2 + 0.012), wx * 0.72 * ph * k, (h2 - h1) * 0.34 * k, "#b8505e"));
  } else if (e.whistle) { const r = 0.062 * (1 - 0.4 * as); svg += ellipse(mc, r * k, r * 1.05 * k, mix(lip, skin, 0.3)) + ellipse(mc, 0.45 * r * k, 0.5 * r * k, "#4a1526"); }
  else {
    const wx = (smile ? 0.1 : e.stern ? 0.074 : e.tearful ? 0.058 : gs === "wide" || gs === "tremble" ? 0.055 : child ? 0.066 : 0.08), cu = smile ? -0.034 : e.stern ? 0.014 : e.tearful ? 0.02 : gs ? 0.004 : -0.01, dp = smile ? 0.026 : 0.004;
    if (k >= 90) svg += `<path d="${D([[-wx * 0.8, cu * 0.6 + 0.004], [-wx * 0.3, -0.017 * full + dp * 0.5], [0, -0.009 * full + dp], [wx * 0.3, -0.017 * full + dp * 0.5], [wx * 0.8, cu * 0.6 + 0.004], [wx * 0.42, 0.034 * full + dp], [0, 0.04 * full + dp], [-wx * 0.42, 0.034 * full + dp]])}" fill="${lower}" opacity="0.62"/>`;
    svg += line([[-wx, cu], [-wx * 0.45, dp * 0.7 + 0.001], [0, dp + 0.005], [wx * 0.45, dp * 0.7 + 0.001], [wx, cu]].map((p) => M(p[0], p[1])), lip, lw, { smooth: true });
    if (k >= 90) svg += line([M(-0.028, 0.066 * (0.7 + 0.3 * full) + dp), M(0, 0.074 * (0.7 + 0.3 * full) + dp), M(0.028, 0.066 * (0.7 + 0.3 * full) + dp)], skinS, Math.max(1.2, 0.016 * k), { smooth: true });
    if (smile && k >= 90) for (const sd of [-1, 1]) svg += line([M(sd * (wx + 0.018), cu - 0.018), M(sd * (wx + 0.028), cu + 0.002), M(sd * (wx + 0.018), cu + 0.02)], skinS, Math.max(1.2, 0.015 * k), { smooth: true });
  }
  const hs = toScreen(F, headLocal(F)), hd = smoothD(hs, true, 0.35);
  return { svg: clip(hd, svg), eyes, mouth: mc, ey, my, nodY, fx };
}

// Folklore stock cast: shared drawing helpers (DESIGN.md section 1, Fable 9 Dec 2026). Units: k = px per head height (hh).
// Ink = legend.mjs INK; flat fill + one hard shade band (screen-right); inner lines in the SHADE tone of their fill, never ink.
import { INK } from "../../legend.mjs";
import { tubeOutline } from "../../folklimbs.mjs";
import { shapeFine, robeFolds, skirtFine, topFine, slopeRows, profAt } from "./fine.mjs";
export const FINE = { on: null };   // the fine finish (fine.mjs), set by drawStock / fineArt while a fine figure is drawn; null = everything draws as before
export { INK };
export const n = (v) => Math.round(v * 10) / 10;
export const D2R = Math.PI / 180;
export const lerp = (a, b, u) => a + (b - a) * u;
export const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const hexA = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, u) => { const A = hexA(a), B = hexA(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
export const shadeOf = (c) => mix(c, "#1a1040", 0.28);   // a new colour's shade: 28 % toward #1a1040
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "s") => `${p}${UID++}`;
export const pathD = (pts, closed = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join(" L") + (closed ? " Z" : "");
// a smooth closed path through points (Catmull-Rom as cubic Beziers)
export function smoothD(pts, closed = true, t = 0.5) {
  const N = pts.length; if (N < 3) return pathD(pts, closed);
  const g = (i) => pts[closed ? (i + N) % N : Math.max(0, Math.min(N - 1, i))];
  let d = `M${n(pts[0][0])},${n(pts[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), s = t / 3;
    d += ` C${n(p1[0] + (p2[0] - p0[0]) * s)},${n(p1[1] + (p2[1] - p0[1]) * s)} ${n(p2[0] - (p3[0] - p1[0]) * s)},${n(p2[1] - (p3[1] - p1[1]) * s)} ${n(p2[0])},${n(p2[1])}`;
  }
  return d + (closed ? " Z" : "");
}
// convex hull (monotone chain)
export function hull(pts) {
  const p = pts.map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const bbox = (pts) => { let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } return [a, b, c, d]; };
// ink width rules: outer contour 0.035 hh (min 2 px), inner lines 0.018
export const inkW = (k) => (FINE.on && k > 90 ? 3.15 + (k - 90) * 0.016 : Math.max(2, 0.035 * k));   // fine: close-ups get a finer line
export const lineW = (k) => Math.max(1, 0.018 * k);
// a filled shape: ink stroke first (twice the contour, half shows), then the fill, then the hard shade band on the screen-right `band` share
export function shape(d, pts, fill, shade, k, o = {}) {
  if (FINE.on) return shapeFine(d, pts, fill, shade, k, o);
  let s = o.ink === false ? "" : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * (o.w ?? inkW(k)))}" stroke-linejoin="round"/>`;
  s += `<path d="${d}" fill="${fill}"/>`;
  if (shade && (o.band ?? 0.3) > 0 && pts) {
    const [x0, x1, y0, y1] = bbox(pts), id = uid("c"), bx = x1 - (x1 - x0) * (o.band ?? 0.3);
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><rect x="${n(bx)}" y="${n(y0 - 2)}" width="${n(x1 - bx + 2)}" height="${n(y1 - y0 + 4)}" fill="${shade}" clip-path="url(#${id})"/>`;
  }
  return s;
}
export const poly = (pts, fill, shade, k, o = {}) => (FINE.on && pts.fine ? (pts.fine.kind === "skirt" ? skirtFine : topFine)(pts, fill, shade, k, o) : shape(o.smooth === false ? pathD(pts) : smoothD(pts, true, o.tension ?? 0.35), pts, fill, shade, k, o));
// a tube (limb, sleeve, trouser) along a screen axis with widths per axis point; shade = a narrower tube on the screen-right 40 %
export function tube(axis, widths, fill, shade, k, o = {}) {
  const out = tubeOutline(axis, widths), d = smoothD(out, true, 0.2);
  let s = o.ink === false ? "" : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>`;
  if (o.inkOnly) return s;
  s += `<path d="${d}" fill="${fill}"/>`;
  if (shade) s += tubeShade(axis, widths, shade);
  return s;
}
// ink of several tubes first, then their fills: no ink line across a join (DESIGN "No seams")
export function tubes(list, k) {
  let s = "";
  for (const t of list) s += `<path d="${smoothD(tubeOutline(t.axis, t.widths), true, 0.2)}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>`;
  for (const t of list) s += `<path d="${smoothD(tubeOutline(t.axis, t.widths), true, 0.2)}" fill="${t.fill}"/>` + (t.shade ? tubeShade(t.axis, t.widths, t.shade) : "") + (t.extra ?? "");
  return s;
}
export function tubeShade(axis, widths, shade) {
  const N = axis.length, ax = [];
  for (let i = 0; i < N; i++) {
    const a = axis[Math.max(0, i - 1)], b = axis[Math.min(N - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], m = Math.hypot(tx, ty) || 1;
    let nx = -ty / m, ny = tx / m; if (FINE.on) { if (nx * FINE.on.L[0] + ny * FINE.on.L[1] > 0) { nx = -nx; ny = -ny; } } else if (nx < 0 || (nx === 0 && ny < 0)) { nx = -nx; ny = -ny; }   // the normal toward screen right
    const w = widths[Math.min(i, widths.length - 1)];
    ax.push([axis[i][0] + nx * 0.3 * w, axis[i][1] + ny * 0.3 * w]);
  }
  return `<path d="${smoothD(tubeOutline(ax, widths.map((w) => w * 0.4)), true, 0.2)}" fill="${shade}"/>`;
}
export const line = (pts, col, w, o = {}) => `<path d="${o.smooth ? smoothD(pts, false, 0.4) : pathD(pts, false)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${o.op ? ` opacity="${o.op}"` : ""}/>`;
export const quad = (a, c, b, col, w, op) => `<path d="M${n(a[0])},${n(a[1])} Q${n(c[0])},${n(c[1])} ${n(b[0])},${n(b[1])}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round"${op ? ` opacity="${op}"` : ""}/>`;
export const ellipse = (c, rx, ry, fill, o = {}) => `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${o.op ? ` opacity="${o.op}"` : ""}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${n(o.sw)}"` : ""}/>`;
// the mitten (folklimbs shape): palm + joined fingers + thumb lobe along the forearm; pose "point" adds the index lobe (0.3 hand)
export function mitten(el, wr, size, pose = "open", thumbSide = 1, dirOverride = null) {
  const a = dirOverride ?? Math.atan2(wr[1] - el[1], wr[0] - el[0]), c = Math.cos(a), s = Math.sin(a), grip = pose === "grip" || pose === "hold" || pose === "point";
  const L = size * (grip ? 0.74 : 0.88), W = size * 0.36, loc = (u, v) => [wr[0] + c * u - s * v * thumbSide, wr[1] + s * u + c * v * thumbSide];
  const pts = [loc(-0.05 * L, -0.42 * W), loc(0.45 * L, -0.5 * W), loc(0.85 * L, -0.4 * W), loc(1.0 * L, -0.05 * W), loc(0.95 * L, 0.3 * W), loc(0.62 * L, 0.48 * W), loc(0.5 * L, 0.78 * W), loc(0.32 * L, 0.82 * W), loc(0.2 * L, 0.5 * W), loc(-0.05 * L, 0.42 * W)];
  const crease = [loc(0.22 * L, 0.36 * W), loc(0.42 * L, 0.3 * W)];
  let index = null, tip = loc(L, 0);
  if (pose === "point") { index = [loc(0.75 * L, -0.42 * W), loc(0.75 * L + 0.3 * size, -0.36 * W), loc(0.78 * L + 0.32 * size, -0.12 * W), loc(0.75 * L, -0.08 * W)]; tip = loc(0.78 * L + 0.32 * size, -0.25 * W); }
  return { pts, crease, index, tip, grip: loc(0.5 * L, 0) };
}
export function drawMitten(m, skin, skinS, k) {
  let s = "";
  if (m.index) s += shape(smoothD(m.index, true, 0.3), m.index, skin, null, k, { w: Math.max(1.5, 0.02 * k) });
  s += shape(smoothD(m.pts, true, 0.35), m.pts, skin, skinS, k, { w: Math.max(1.5, 0.02 * k), band: 0.35 });
  if (m.index) s += `<path d="${smoothD(m.index, true, 0.3)}" fill="${skin}"/>`;
  return s + line(m.crease, skinS, lineW(k));
}

// ================================================================ heads, faces, hair caps, bodies (builder 2a, 9 Dec 2026)
export const P2 = (p) => [p[0], p[1]];
export const sgn = (v) => (v < 0 ? -1 : 1);
// ink of several closed paths first, then their fills (+ shade band): one outline round a group, no ink seams inside it
export function group(list, k) {
  let s = "";
  for (const g of list) if (g.ink !== false) s += `<path d="${g.d}" fill="none" stroke="${INK}" stroke-width="${n(2 * (g.w ?? inkW(k)))}" stroke-linejoin="round"/>`;
  for (const g of list) s += shape(g.d, g.pts, g.fill, g.shade, k, { ink: false, band: g.band }) + (FINE.on && g.pts?.fine?.kind === "skirt" ? robeFolds(g.d, g.pts, g.fill, g.shade, k) : "");
  return s;
}
// the head frame: local head units (hh) round the head centre, x to screen right, y down; tilt turns them; nod moves the face block
export function headFrame(R, k, shape) {
  const h = R.head, yaw = ((((h.yaw ?? 0) % 360) + 540) % 360) - 180, s = Math.sin(yaw * D2R), cy = Math.cos(yaw * D2R), tl = (h.tilt ?? 0) * D2R;
  const p = (x, y) => [h.x + (x * Math.cos(tl) - y * Math.sin(tl)) * k, h.y + (x * Math.sin(tl) + y * Math.cos(tl)) * k];
  const rx = shape.w / 2, ry = 1 / (1.05 + shape.chin), f = Math.abs(s) < 0.02 ? 1 : sgn(s);
  return { x: h.x, y: h.y, k, yaw, s, cy, as: Math.abs(s), f, rx, ry, chin: shape.chin, jaw: shape.jaw ?? 0.45, nod: h.nod ?? 0, tilt: h.tilt ?? 0, p,
    back: Math.abs(yaw) > 120, fcx: 0.3 * s * shape.w, cf: 1 - 0.55 * Math.abs(s) };
}
// the head contour (local hh): upper egg 1.05 ry, lower half to the chin; jaw 0.45 (round) .. 0.55 (square); jaw point 0.38 s rx;
// profile: skull bulge 0.06 behind, nose breaks the contour by 0.06 past 60 deg
export function headLocal(F, o = {}) {
  const fineP = FINE.on && !F.back ? clamp((Math.abs(F.yaw) - 48) / 24) : 0, N = FINE.on ? 132 : 48, pts = [], e = Math.max(0.45, 1 - (F.jaw - 0.45) * 3), nose = clamp((Math.abs(F.yaw) - 55) / 15) * (Math.abs(F.yaw) <= 120 ? 1 : 0), sc = o.grow ?? 1;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 2 * Math.PI, c = Math.cos(a), sn = Math.sin(a);
    let x, y;
    if (sn < 0) { y = 1.05 * F.ry * sn - 0.15 * F.ry * (1 + sn) * 0; x = F.rx * c; if (c * F.s < 0) x += c * 0.06 * F.as * (-sn); }
    else { const u = sn; y = F.chin * F.ry * u; x = F.rx * sgn(c) * Math.pow(Math.abs(c), e) * (1 - 0.18 * u * u) + 0.38 * F.s * F.rx * u * u * 0.5; }
    if (FINE.on) { if (fineP && c * F.f > 0 && Math.abs(F.yaw) <= 120) x += F.f * profAt(y - clamp(F.nod / 18, -1.4, 1.2) * 0.06) * fineP; }
    else if (nose && c * F.f > 0) x += F.f * 0.06 * nose * Math.exp(-(((y - 0.12) / 0.05) ** 2));
    pts.push([x * sc, y * sc]);
  }
  return pts;
}
export const toScreen = (F, pts) => pts.map((q) => F.p(q[0], q[1]));
// the almond eye (DESIGN 1; F1 face spec v2, 11 Dec 2026): c = screen centre, W x H px box, dir +1 = outer corner at screen right;
// o: open, look, up, fear, iris, k, rw (the wide eye's width in px: both eyes take their iris height from it, default W), tw (fear: max height = the narrow eye's width, default W), fl (lash flick scale, default 1)
// Iris = ellipse ry = clamp(0.60 V0, 0.19 Wr, 0.30 Wr) resting on the lower lid; lookUp lifts the lid and slides the pupil up;
// 0.2 <= open < 0.6 is one fixed drawing (half eye with sclera #d8cbbf, or a peek line when the gap is < 3 px); fear = saucer (equal white all round).
export function eyeSvg(c, W, H, dir, o = {}) {
  const k = o.k, open = clamp(o.open ?? 1), a = W / 2, fear = !!o.fear, up = clamp(o.up ?? 0);
  const Wr = o.rw ?? W, H0 = H, lw = Math.max(1.5, 0.04 * k), half = open >= 0.2 && open < 0.6;   // F3 C1
  if (fear) H = Math.min(Math.max(H0, Math.min(1.35 * H0, 0.75 * Wr)), o.tw ?? W);   // F3 E2: never taller than wide (tw = the narrow eye's width)
  const inner = [c[0] - dir * a, c[1]], outer = [c[0] + dir * a, (half ? c[1] + 0.01 * k : c[1] - 0.03 * k) + (o.droop ?? 0) * k], bot = c[1] + 0.9 * H;
  const mid = (y) => (inner[1] + 2 * y + outer[1]) / 4, lid = (yL) => 2 * (yL - lw / 2) - (inner[1] + outer[1]) / 2;
  const yB = mid(bot), yB0 = c[1] + 0.45 * H0 - 0.0075 * k, V0 = Math.max(0.3 * H0, H0 - lw / 2);
  const ry0 = clamp(0.60 * V0, 0.19 * Wr, 0.30 * Wr), Vc = Math.min(V0, 1.70 * ry0);
  const ry = ry0 * (fear ? 0.8 : 1), rx = ry * W / Wr;
  const top = fear ? c[1] - 1.1 * H : lid(yB0 - Vc - 0.06 * Vc * up);
  if (open < 0.2) return `<path d="M${n(inner[0])},${n(inner[1])} Q${n(c[0])},${n(c[1] + 0.25 * H)} ${n(outer[0])},${n(outer[1])}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
  const vis = fear ? Math.max(0.3 * H, H - lw / 2) : Vc, g = 0.50 * vis;
  const ix = c[0] + (o.look ?? 0) * 0.30 * a, fl = half ? 0 : (o.fl ?? 1);   // F3 C4 + A4: no flick on a half lid or on the far eye at 3/4
  if (half && g < 3) {   // peek line: the closed arc plus one ink bump
    return `<path d="M${n(inner[0])},${n(inner[1])} Q${n(c[0])},${n(c[1] + 0.25 * H)} ${n(outer[0])},${n(outer[1])}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round"/>` +
      `<ellipse cx="${n(ix)}" cy="${n(c[1] + 0.125 * H + lw / 2)}" rx="${n(Math.max(1.5, 0.8 * rx))}" ry="${n(Math.max(1.5, 0.5 * lw))}" fill="${INK}"/>`;
  }
  const tq = half ? lid(yB - g) : lerp(bot - 0.2 * H, top, open), id = uid("e");
  const d = `M${n(inner[0])},${n(inner[1])} Q${n(c[0])},${n(tq)} ${n(outer[0])},${n(outer[1])} Q${n(c[0])},${n(bot)} ${n(inner[0])},${n(inner[1])} Z`;
  const lash = mid(tq) + lw / 2;   // the lash line's lower edge at the eye centre
  const iy = fear ? (mid(c[1] - 1.1 * H) + lw / 2 + yB) / 2 : yB0 - 0.92 * ry - 0.08 * Vc * up, py = iy - 0.18 * ry * up;
  const rc = Math.max(1, 0.25 * ry), cy = Math.max(iy - 0.35 * ry, lash + 1.3 * rc);
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${half ? "#d8cbbf" : "#f3ede6"}"/><g clip-path="url(#${id})"><ellipse cx="${n(ix)}" cy="${n(iy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${o.iris ?? "#3a2418"}"/>` +
    `<ellipse cx="${n(ix)}" cy="${n(py)}" rx="${n(0.45 * rx)}" ry="${n(0.45 * ry)}" fill="#0b0710"/>${half ? "" : `<ellipse cx="${n(ix + 0.35 * rx)}" cy="${n(cy)}" rx="${n(rc * rx / ry)}" ry="${n(rc)}" fill="#fff"/>`}</g>` +
    `<path d="M${n(inner[0])},${n(inner[1])} Q${n(c[0])},${n(tq)} ${n(outer[0])},${n(outer[1])} l${n(dir * 0.03 * k * fl)},${n(-0.02 * k * fl)}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// calm closed-ish eye: one lid arc (elder)
export const lidArc = (c, W, k, dir) => `<path d="M${n(c[0] - W / 2)},${n(c[1])} Q${n(c[0])},${n(c[1] - 0.05 * k)} ${n(c[0] + W / 2)},${n(c[1] - 0.01 * k * dir)}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.04 * k))}" stroke-linecap="round"/>`;
// the expression from a pose: kit pose.expr is a state name ("calm", "talk", "fear", "scream", "lookUp", "stern") or { state, look, up, talk }
export function exprOf(pose = {}) {
  const e = typeof pose.expr === "object" && pose.expr ? pose.expr : { state: pose.expr ?? "calm" };
  const state = e.state ?? "calm", scream = state === "scream", fear = scream || state === "fear";
  return { state, fear, scream, stern: state === "stern", talk: e.talk ?? pose.talk ?? (state === "talk" ? 0.5 : 0), look: e.look ?? pose.look ?? 0,
    up: e.up ?? (state === "lookUp" ? 1 : 0), blink: scream ? 0 : (e.blink ?? pose.blink ?? 0),
    cry: !!e.cry,   // opt-in (the Lusca, 22 Dec 2026; layers.mjs fisherFace: boy-fisher, papa-fisher): the mouth shouts the words, opening with `talk`, also with state "fear" (whose mouth else stands still)
    whistle: state === "whistle", tearful: state === "tearful", smile: state === "smile" };   // smile (Jersey Devil K2, 11 Dec 2026): any person, a soft closed smile (corners up 0.03, lower lid unchanged); a talk value > 0.05 takes the talking mouth   // El Silbon (11 Dec 2026): whistle = lip ring (talk 0 = ring 0.07, talk opens it), tearful = inner brows +0.05, lower-lid shine, small down mouth
}
// the eyes + brows of faceSvg, shared with the fine finish (fine.mjs faceFine): both looks have the SAME eyes (Jonny, 21 Dec 2026). own(side) -> { eye, brow, noFlick }: parts the
// kind draws itself (girlFace, scholarFace, plainEye ...), left out here so nothing has to be painted over
export function eyesSvg(F, sp, col, e, own = null) {
  const k = F.k, as = F.as, f = F.f, up = e.up, nodY = clamp(F.nod / 18, -1.4, 1.2) * 0.06 - up * 0.06, sq = 1;
  const B = clamp((0.90 - as) / 0.30), cfT = 1 - as * (0.55 - 0.20 * B), fx = (x) => F.fcx + x * (x * f > 0 ? cfT : F.cf) * sq, ey = -0.06 + nodY;
  let svg = "";
  const eyes = [];
  for (const side of [-1, 1]) {
    const near = side === f, w = sp.eye[0] * (1 - 0.15 * as - 0.45 * as * (side === f ? B : 1 - B));   // F3 A1
    if (!near && Math.abs(F.yaw) > 65) continue;
    const c = F.p(fx(side * 0.18), ey), dir = side;
    eyes.push({ side, c, w });
    const o = own?.(side);
    const calm = sp.calmLids && !e.fear && !e.stern && !e.tearful;
    if (!o?.eye) svg += calm ? (e.blink > 0.8 ? lidArc(c, w * k, k, dir) : lidArc(c, w * k, k, dir)) : eyeSvg(c, w * k, sp.eye[1] * k, dir, { k, open: (1 - e.blink) * (sp.open != null && !e.fear ? sp.open : 1), droop: e.fear ? 0 : (sp.droop ?? 0), look: e.look, up, fear: e.fear, iris: sp.iris, rw: sp.eye[0] * (1 - 0.15 * as) * k, tw: sp.eye[0] * (1 - 0.15 * as - 0.45 * as * B) * k, fl: o?.noFlick ? 0 : side === f ? 1 - B * clamp((as - 0.15) / 0.25) : 1 });
    if (e.tearful && !calm && !o?.eye) svg += `<path d="M${n(c[0] - 0.32 * w * k)},${n(c[1] + 0.22 * sp.eye[1] * k)} Q${n(c[0])},${n(c[1] + 0.46 * sp.eye[1] * k)} ${n(c[0] + 0.32 * w * k)},${n(c[1] + 0.22 * sp.eye[1] * k)}" fill="none" stroke="#dfe9f5" stroke-width="${n(Math.max(1.2, 0.022 * k))}" stroke-linecap="round" opacity="0.9"/>`;   // tearful: wet lower lid
    if (o?.brow) continue;
    // brow 0.23 above the eye centre (DESIGN 0.2 touched the eye top, round 4); look up lifts the whole face block (nodY), not the brow
    const by = ey - 0.23 + (e.blink > 0.5 ? 0.02 : 0), inUp = e.fear ? 0.05 : e.tearful ? 0.05 : (sp.browIn ?? 0);   // F3 D1: fear lift 0, inner end up 0.05
    let bx0 = fx(side * 0.18) - side * 0.1 * (w / sp.eye[0]), bx1 = fx(side * 0.18) + side * 0.1 * (w / sp.eye[0]);
    if (side === f && as >= 0.02) { const xLim = F.rx * Math.sqrt(Math.max(0, 1 - (by / (1.05 * F.ry)) ** 2)) - 0.02; bx1 = f * Math.min(f * bx1, xLim); if (Math.abs(bx1 - bx0) < 0.04) continue; }   // F3 D2: outer end stays inside the skull
    const b0 = F.p(bx0, by - inUp), b1 = F.p(bx1, by), bm = F.p((bx0 + bx1) / 2, by - 0.025 - inUp / 2);
    svg += `<path d="M${n(b0[0])},${n(b0[1])} Q${n(bm[0])},${n(bm[1])} ${n(b1[0])},${n(b1[1])}" fill="none" stroke="${col.brow}" stroke-width="${n(Math.max(1.5, (sp.browW ?? 0.04) * k))}" stroke-linecap="round"/>`;
  }
  return { svg, eyes };
}
// col = { brow, mouth, nose (default #c48a74), blush (default #f08a96 at 45 %; a given key draws at 40 %) } (Kishi DESIGN 3.1: dark skins)
// the face block (DESIGN 1 + 3.6): eyes, brows, nose, mouth, blush, ear; returns { svg, pts } (pts = feature points for extras)
export function faceSvg(F, sp, col, e) {
  const k = F.k, s = F.s, as = F.as, f = F.f, up = e.up, nodY = clamp(F.nod / 18, -1.4, 1.2) * 0.06 - up * 0.06, sq = 1;   // F3 B1: lookUp no longer squeezes x
  const B = clamp((0.90 - as) / 0.30), cfT = 1 - as * (0.55 - 0.20 * B);   // F3: B = 1 up to yaw 37, 0 from yaw 64; cfT = turned-side eye spread
  const fx = (x) => F.fcx + x * (x * f > 0 ? cfT : F.cf) * sq, ey = -0.06 + nodY, my = 0.3 + nodY + (e.scream ? 0.02 : 0);
  let { svg, eyes } = eyesSvg(F, sp, col, e);
  // nose: one hook toward the facing side (front view: toward the light's far side, screen right)
  if (k >= 70 && Math.abs(F.yaw) <= 60) {
    const nx = fx(0.02 * f) + s * 0.04, w = 0.035 * (1 + 0.8 * as);
    const a = F.p(nx, 0.06 + nodY), b = F.p(nx + f * w, 0.15 + nodY), c2 = F.p(nx - f * 0.01, 0.17 + nodY);
    svg += `<path d="M${n(a[0])},${n(a[1])} Q${n(b[0])},${n(b[1] - 0.03 * k)} ${n(b[0])},${n(b[1])} Q${n(b[0])},${n(c2[1])} ${n(c2[0])},${n(c2[1])}" fill="none" stroke="${col.nose ?? "#c48a74"}" stroke-width="${n(lineW(k) * 1.3)}" stroke-linecap="round"/>`;
  }
  // blush
  if (sp.blush && k >= 70) for (const side of [-1, 1]) { if (side !== f && as > 0.6) continue; const c = F.p(F.fcx + side * 0.25 * F.cf * sq, 0.14 + nodY); svg += ellipse(c, 0.08 * k * (side === f ? 1 : 1 - 0.5 * as), 0.045 * k, col.blush ?? "#f08a96", { op: sp.blushOp ?? (col.blush ? 0.4 : 0.45) }); }
  // mouth
  const mw = 0.08 * (1 - 0.35 * as), mc = F.p(fx(0) + s * (e.scream ? 0.015 : 0.03), my);
  if (e.scream) svg += ellipse(mc, 0.075 * k * (1 - 0.25 * as), 0.105 * k, "#5a1f30") + ellipse([mc[0], mc[1] + 0.055 * k], 0.04 * k * (1 - 0.25 * as), 0.026 * k, "#b8505e");
  else if (e.fear) svg += ellipse(mc, 0.045 * k * (1 - 0.25 * as), 0.055 * k, "#5a1f30");
  else if (e.whistle) { const r = (0.07 + 0.03 * clamp(e.talk)) * (1 - 0.45 * as); svg += ellipse(mc, r * k, r * 1.1 * k, "#b0505a", { stroke: INK, sw: Math.max(1.2, 0.02 * k) }) + ellipse(mc, 0.5 * r * k, 0.55 * r * k, "#5a1f30"); }   // lip ring + dark hole
  else if (e.tearful && e.talk <= 0.05) { const w2 = 0.05 * (1 - 0.35 * as) * k; svg += quad([mc[0] - w2, mc[1] + 0.012 * k], [mc[0], mc[1] - 0.03 * k], [mc[0] + w2, mc[1] + 0.012 * k], col.mouth ?? "#6a2a38", Math.max(1.5, (sp.mouthW ?? 0.022) * k)); }   // small down mouth
  else if (e.smile && e.talk <= 0.05) { const w2 = mw * 1.1 * k; svg += quad([mc[0] - w2, mc[1] - 0.03 * k], [mc[0], mc[1] + 0.07 * k], [mc[0] + w2, mc[1] - 0.03 * k], col.mouth ?? "#6a2a38", Math.max(1.5, (sp.mouthW ?? 0.022) * k)); }   // smile: corners up 0.03 over the line, a 0.05 dip
  else if (e.talk > 0.05) { const op = (0.05 + 0.09 * clamp(e.talk)) * k, a = [mc[0] - mw * k, mc[1]], b = [mc[0] + mw * k, mc[1]]; svg += `<path d="M${n(a[0])},${n(a[1])} Q${n(mc[0])},${n(mc[1] - 0.01 * k)} ${n(b[0])},${n(b[1])} Q${n(mc[0])},${n(mc[1] + 2 * op)} ${n(a[0])},${n(a[1])} Z" fill="#5a1f30"/>`; }
  else svg += quad([mc[0] - mw * k, mc[1] - 0.005 * k], [mc[0], mc[1] + 0.025 * k], [mc[0] + mw * k, mc[1] - 0.01 * k], col.mouth ?? "#6a2a38", Math.max(1.5, (sp.mouthW ?? 0.022) * k));
  return { svg, eyes, mouth: mc, ey, my, nodY, fx };
}
// the away-side ear (from |s| earFrom). 3/4 heads (|s| < 0.85, Fable 9 Dec #4): 0.14 x 0.2 hh centred ON the away-side contour (half hidden
// behind the head: clipped to the outside of the head path), skin fill, inner line 0.018 in the skin shade, the head contour redrawn over its
// root; the hair cap drawn later tucks the top. Profile (|s| >= 0.85): the old full ear inside the face.
export function earSvg(F, col, from = 0.3) {
  const k = F.k;
  if (F.back) {   // back view (Fable #7): both ears centred on the side contours, the nape (F.napeShade hh, set by the person's hair) in skin shade
    const hl = headLocal(F), hs = toScreen(F, hl), hd = smoothD(hs, true, 0.35), id = uid("r"), id2 = uid("r"), id3 = uid("r"), bot = F.chin * F.ry;
    let s = "";
    if (F.napeShade) { const a = F.p(-3, bot - F.napeShade), b = F.p(3, bot - F.napeShade), c = F.p(3, 3), d = F.p(-3, 3);
      s += `<clipPath id="${id3}"><path d="${hd}"/></clipPath><path d="${pathD([a, b, c, d])}" fill="${col.skinS}" clip-path="url(#${id3})"/>`; }
    for (const side of [-1, 1]) {
      let best = null;
      for (const q of hl) if (q[0] * side > 0 && (!best || Math.abs(q[1] - 0.04) < Math.abs(best[1] - 0.04))) best = q;
      const cx = best[0], cy = best[1], pts = [];
      for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * Math.PI; pts.push(F.p(cx + 0.07 * Math.cos(a), cy + 0.1 * Math.sin(a))); }
      const c0 = F.p(cx, cy), cid = uid("r"), ccid = uid("r");
      s += `<clipPath id="${cid}"><path clip-rule="evenodd" d="M-100000,-100000 h200000 v200000 h-200000 Z ${hd}"/></clipPath><g clip-path="url(#${cid})">` + shape(smoothD(pts, true, 0.35), pts, col.skin, null, k, { w: inkW(k) * 0.8 }) +
        line([F.p(cx + side * 0.03, cy - 0.04), F.p(cx + side * 0.045, cy + 0.01), F.p(cx + side * 0.03, cy + 0.06)], col.skinS, lineW(k)) + `</g><clipPath id="${ccid}"><circle cx="${n(c0[0])}" cy="${n(c0[1])}" r="${n(0.16 * k)}"/></clipPath><path d="${hd}" fill="none" stroke="${INK}" stroke-width="${n(inkW(k))}" stroke-linejoin="round" clip-path="url(#${ccid})"/>`;
    }
    return s;
  }
  if (F.as < from) return "";
  if (F.as >= 0.85) {
    const x = -F.f * F.rx * (1 - 0.72 * F.as), pts = [[-0.07, -0.08], [0, -0.11], [0.07, -0.06], [0.06, 0.06], [0, 0.1], [-0.05, 0.06]].map((q) => F.p(x + q[0], 0.04 + q[1]));
    return poly(pts, col.skin, null, k) + line([F.p(x + 0.03 * F.f, -0.03), F.p(x - 0.01 * F.f, 0.04), F.p(x + 0.02 * F.f, 0.07)], col.skinS, lineW(k) * 1.4);
  }
  const hl = headLocal(F), hs = toScreen(F, hl), hd = smoothD(hs, true, 0.35);
  let best = null;
  for (const q of hl) if (q[0] * -F.f > 0 && (!best || Math.abs(q[1] - 0.04) < Math.abs(best[1] - 0.04))) best = q;
  if (!best) return "";
  const cx = best[0], cy = best[1], N = 14, pts = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * 2 * Math.PI, ex = 0.07 * Math.cos(a), ey = 0.1 * Math.sin(a) * (Math.sin(a) < 0 ? 1.05 : 0.95); pts.push(F.p(cx + ex, cy + ey)); }
  const ed = smoothD(pts, true, 0.35), id = uid("r"), id2 = uid("r"), c0 = F.p(cx, cy), rad = 0.16 * k;
  const inner = [F.p(cx - F.f * 0.03, cy - 0.04), F.p(cx - F.f * 0.045, cy + 0.01), F.p(cx - F.f * 0.03, cy + 0.06)];
  return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-100000,-100000 h200000 v200000 h-200000 Z ${hd}"/></clipPath><g clip-path="url(#${id})">` + shape(ed, pts, col.skin, null, k, { w: inkW(k) * 0.8 }) +
    line(inner, col.skinS, lineW(k)) + `</g><clipPath id="${id2}"><circle cx="${n(c0[0])}" cy="${n(c0[1])}" r="${n(rad)}"/></clipPath><path d="${hd}" fill="none" stroke="${INK}" stroke-width="${n(inkW(k))}" stroke-linejoin="round" clip-path="url(#${id2})"/>`;
}
// a hair cap (local hh): outer shell = the head grown `vol`, down to `side` on the face side and to lerp(side, nape, |s|) away;
// the hairline runs temple - forehead (fringe) - temple with the face block. o.fringe = the forehead hairline y (number, default -0.25)
// OR a function (F, tA, tF, fr) -> forehead points (spikes; fr = o.fringeY ?? -0.25, always a number), o.part
export function capLocal(F, o) {
  const fn = typeof o.fringe === "function" ? o.fringe : null, fr = Number.isFinite(o.fringe) ? o.fringe : Number.isFinite(o.fringeY) ? o.fringeY : -0.25;
  const vol = o.vol ?? 1.06, side = o.side ?? 0, nape = o.nape ?? 0.3, sh = -0.06 * F.s, cl = (x) => clamp(x, -F.rx * 0.97, F.rx * 0.97);
  if (F.back) {
    const yb = o.backY ?? nape, out = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; out.push([F.rx * vol * Math.cos(a) * 1.0, 1.05 * F.ry * vol * Math.sin(a)]); }
    const L = [-F.rx * vol * 0.98, yb], Rr = [F.rx * vol * 0.98, yb];
    return [L, ...out.map((q) => [q[0], Math.min(q[1], yb)]), Rr, [F.rx * 0.5, yb + 0.03], [0, yb + 0.05], [-F.rx * 0.5, yb + 0.03]];
  }
  const yA = lerp(o.awaySide ?? side, nape, F.as), yF = side, f = F.f;
  // outer arc from the face side bottom over the crown to the away side bottom
  const arc = [], a0 = Math.asin(clamp(yF / (F.ry * vol))), a1 = Math.asin(clamp(yA / (F.ry * vol)));
  // face side angle (screen right if f = 1)
  const angF = f > 0 ? a0 : Math.PI - a0, angA = f > 0 ? Math.PI - a1 : a1;
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const u = i / N; let ang;
    if (f > 0) ang = angF - u * (angF - (angA - 2 * Math.PI)); else ang = angF + u * ((angA + 2 * Math.PI) - angF);
    const c = Math.cos(ang), sn = Math.sin(ang), y = sn < 0 ? 1.05 * F.ry * vol * sn : F.ry * vol * sn;
    arc.push([F.rx * vol * c + (sn < 0 ? sh * -sn : 0) + (sn < 0 && c * F.s < 0 ? c * 0.06 * F.as * -sn : 0), y]);
  }
  // hairline from the away side back to the face side
  const ty = o.temple ?? side - 0.06;   // o.temple: the temple points' y (default 0.06 above `side`)
  const tA = [cl(F.fcx - f * 0.33 * F.cf), ty], tF = [cl(F.fcx + f * 0.33 * F.cf), ty], mid = [cl(F.fcx), fr];
  const inner = [[arc[N][0] * 0.96, yA], [lerp(arc[N][0], tA[0], 0.5), lerp(yA, tA[1], 0.6)], tA];
  if (fn) inner.push(...fn(F, tA, tF, fr));
  else { inner.push([lerp(tA[0], mid[0], 0.55), lerp(tA[1], fr, 0.85)]); inner.push(mid); if (o.part) inner.push([mid[0] + f * 0.015, fr - 0.04], [mid[0] + f * 0.03, fr]); inner.push([lerp(tF[0], mid[0], 0.55), lerp(tF[1], fr, 0.85)]); }
  inner.push(tF, [arc[0][0] * 0.96, yF]);
  // look up lifts the hairline with the face block; keep every hairline point 0.04 inside the cap's outer shell so no fringe tip pokes above the crown (Fable #6)
  const shell = (x) => -1.05 * F.ry * vol * Math.sqrt(Math.max(0, 1 - (x / (F.rx * vol)) ** 2)) + 0.04;
  for (const q of inner) if (q[1] < shell(q[0])) q[1] = shell(q[0]);
  return arc.concat(inner);
}
// the cap drawn: a 0.06 skin-shade crescent under it (clipped to the head), then the hair with its shade on the screen-right share
export function capSvg(F, pts, fill, shade, headD, skinS) {
  const k = F.k, sc = toScreen(F, pts), d = smoothD(sc, true, 0.3), id = uid("h");
  let s = "";
  if (!F.back && skinS) s += `<clipPath id="${id}"><path d="${headD}"/></clipPath><path d="${d}" transform="translate(0,${n(0.06 * k)})" fill="${skinS}" clip-path="url(#${id})"/>`;
  return s + shape(d, sc, fill, shade, k, { band: 0.3 });
}
// a body outline from rows [[d (hh below the neck along neck -> pelvis), W (front half width), D (half depth)]], hem sag at the end
// tag a solved figure with what sitting low does to its clothes (stock.mjs, layers.mjs): bodyFrame and skirtPts read it
export const seatOf = (R, pose, at) => { const t = Math.max(pose.cloth?.tent ?? 0, pose.cloth?.lap ?? 0); if (t) R.tent = t; if (t || pose.cloth?.kneel) R.floorY = at.y; return R; };
export function bodyFrame(R, k, P) {
  const tent = R.tent ?? 0, floor = R.floorY ?? null;
  const T = R.torso, nk = P2(T.neck), pv = P2(T.pelvis), L = P.neck - P.hip, Y = (R.Y ?? 0) * D2R, c = Math.abs(Math.cos(Y)), s = Math.abs(Math.sin(Y));
  const ax = [(pv[0] - nk[0]) / L, (pv[1] - nk[1]) / L], al = Math.hypot(ax[0], ax[1]) || 1, nr = [-ax[1] / al, ax[0] / al], nrm = nr[0] < 0 ? [-nr[0], -nr[1]] : nr;
  const fw = R.fwd?.[0] ?? 0;
  const at = (d0, off = 0) => { const d = tent && d0 > L - 0.05 ? L - 0.05 + (d0 - L + 0.05) * (1 - 0.72 * tent) : d0; return [nk[0] + ax[0] * d + nrm[0] * off * k, nk[1] + ax[1] * d * (ax[1] > 0 ? 1 : 1) + nrm[1] * off * k]; };   // tent: sitting low, the hem of a tunic is pushed up by the lap
  const wid = (W, D) => Math.sqrt((W * c) ** 2 + (D * s) ** 2);
  const rows = (list, sag = 0.04) => {
    if (FINE.on) list = slopeRows(list);
    const Lp = [], Rp = [];
    for (const [d, W, D, sh = 0] of list) { const w = wid(W, D), cx = sh * fw; Lp.push(at(d, cx - w)); Rp.push(at(d, cx + w)); }
    const last = list[list.length - 1], mid = at(last[0] + sag, (last[3] ?? 0) * fw);
    const res = Rp.concat([lerp2(Rp[Rp.length - 1], mid, 0.6), mid, lerp2(Lp[Lp.length - 1], mid, 0.6)], Lp.reverse());
    if (FINE.on) res.fine = { kind: "top", B: frame, list };
    return res;
  };
  const frame = { at, wid, rows, L, c, s, fw, nrm, nk, pv, floor };
  return frame;
}
// a skirt / dress / robe, rebuilt each frame (DESIGN 3.4): waist, hips, outer knees + 0.12, hem points on the shins (hemU of the way
// knee -> ankle) or o.floor (hem o.floor hh above the floor under the ankles), sag 0.05, always >= 0.08 wider than the legs.
// o: { from (d of the waist), wTop, wHip, hemW (half), hemU | floor, sway (hh, + = screen right), cloth (pose.cloth; its swing = hem trail, hh) } -> screen points
export function skirtPts(R, k, B, P, o) {
  let res; const long = FINE.on && o.floor != null ? clamp(o.cloth?.sit ?? 0) : 0, tw = clamp(Math.max(o.cloth?.tent ?? 0, long));   // a floor-length robe keeps its length on a seat: it hangs over the knees
  res = skirtPts0(R, k, B, P, long ? { ...o, cloth: { ...o.cloth, sit: 0 } } : o);
  if (tw) { B.lap = { fill: o.fill, u: o.floor != null ? 0.86 : clamp(o.hemU ?? 0.5, 0.42, 0.86) }; const T = tentPts(R, k, B, P, o); res = res.map((q, i) => lerp2(q, T[i], tw)); }
  if (FINE.on) res.fine = { kind: "skirt", B, from: o.from, wTop: o.wTop, cloth: o.cloth ?? {} };
  return res;
}
// cloth.tent 0..1 (poses.mjs: squats and knees up on the floor): the cloth is stretched over the pelvis, both knees and the shins, never under the floor.
// The outline is the hull of those, read back as the same 11 points (waist, 2 side points, 5 hem points, 2 side points, waist)
function tentPts(R, k, B, P, o) {
  const Pp = R.P, lh = 0.5 * P.legW * k, wt = B.wid(o.wTop, o.wTop * 0.8), wL = B.at(o.from, -wt), wR = B.at(o.from, wt), fl = (B.floor ?? Infinity) - 0.03 * k, C = [];
  const disc = (q, r) => { for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * Math.PI; C.push([q[0] + r * Math.cos(a), Math.min(q[1] + r * Math.sin(a), fl)]); } };
  disc(B.at(B.L - 0.02, 0), B.wid(o.wHip ?? 0.5, 0.42) * k); C.push(wL, wR);
  for (const S of ["L", "R"]) { const kn = P2(Pp["knee" + S]), an = P2(Pp["ankle" + S]), u = o.floor != null ? 0.86 : clamp(o.hemU ?? 0.5, 0.42, 0.86); disc(P2(Pp["hip" + S]), lh * 1.2); disc(kn, lh * 0.95 + 0.05 * k); disc(lerp2(kn, an, u), lh * 0.9 + 0.07 * k); }
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const H = hull(C), m = H.length, near = (q) => H.reduce((b, h, i) => (Math.hypot(h[0] - q[0], h[1] - q[1]) < Math.hypot(H[b][0] - q[0], H[b][1] - q[1]) ? i : b), 0);
  // the hull runs top-left -> top-right -> bottom-right -> bottom-left in screen space (y down)
  const best = (f) => H.reduce((b, h, i) => (f(h) > f(H[b]) ? i : b), 0), iBR = best((h) => 0.55 * h[0] + h[1]), iBL = best((h) => -0.55 * h[0] + h[1]), seg = (i, j) => { const r = []; for (let q = i; ; q = (q + 1) % m) { r.push(H[q]); if (q === j) return r; } };
  const two = (pl) => {   // the two points that keep the most of a side's shape
    const a = pl[0], b = pl.at(-1), far = (p, q, L) => L.reduce((o2, h) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, d = Math.abs(cr(p, q, h)) / l; return d > o2.d ? { d, h } : o2; }, { d: -1, h: lerp2(p, q, 0.5) });
    if (pl.length < 3) return [lerp2(a, b, 0.33), lerp2(a, b, 0.66)];
    const f = far(a, b, pl.slice(1, -1)), i = pl.indexOf(f.h), l = far(a, f.h, pl.slice(1, i)), r = far(f.h, b, pl.slice(i + 1, -1));
    return l.d > r.d ? [l.h, f.h] : [f.h, r.d > 0 ? r.h : lerp2(f.h, b, 0.5)];
  };
  const along = (pl, u) => { const L = [0]; for (let i = 1; i < pl.length; i++) L.push(L[i - 1] + Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1])); const t = u * L.at(-1); let i = 1; while (i < pl.length - 1 && L[i] < t) i++; return lerp2(pl[i - 1], pl[i], clamp((t - L[i - 1]) / ((L[i] - L[i - 1]) || 1))); };
  const right = [wR, ...seg(near(wR), iBR)], left = [...seg(iBL, near(wL)), wL], bot = seg(iBR, iBL).reverse(), rs = two(right), ls = two(left).reverse();
  return [wL, ls[0], ls[1], ...[0, 0.27, 0.5, 0.73, 1].map((u) => along(bot, u)), rs[1], rs[0], wR];
}
// the knees under that cloth, drawn again over the belly (stock.mjs, pose.cloth.tent > 0.5 and not from behind): thigh ends, knees and shins down to the hem
export function lapSvg(R, k, B, P) {
  const L = B.lap; if (!L?.fill) return "";
  const Pp = R.P, lh = 0.5 * P.legW * k, fl = (B.floor ?? Infinity) - 0.03 * k, C = [], disc = (q, r) => { for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * Math.PI; C.push([q[0] + r * Math.cos(a), Math.min(q[1] + r * Math.sin(a), fl)]); } };
  for (const S of ["L", "R"]) { const hp = P2(Pp["hip" + S]), kn = P2(Pp["knee" + S]), an = P2(Pp["ankle" + S]); disc(lerp2(hp, kn, 0.55), lh); disc(kn, lh * 0.95 + 0.05 * k); disc(lerp2(kn, an, L.u), lh * 0.9 + 0.06 * k); }
  const h = hull(C), m = h.length, iL = h.reduce((b, q, i) => (q[0] < h[b][0] ? i : b), 0), up = [], ky = Math.min(Pp.kneeL[1], Pp.kneeR[1]); for (let i = 0; i < m; i++) { const q = h[(iL + i) % m]; up.push(q); if (q[0] >= Math.max(...h.map((z) => z[0])) - 0.01) break; }
  const top = up.filter((q) => q[1] < ky + 0.4 * k && (Math.abs(B.fw) < 0.3 || (q[0] - (Pp.hipL[0] + Pp.hipR[0]) / 2) * Math.sign(B.fw) > 0.25 * k));   // ink only over the knees; the cloth below runs into the skirt
  return shape(smoothD(h, true, 0.12), h, L.fill[0], L.fill[1], k, { band: 0.3, ink: false }) + line(top, INK, inkW(k), { smooth: true });
}
function skirtPts0(R, k, B, P, o) {
  const Pp = R.P, lh = 0.5 * P.legW * k, wt = B.wid(o.wTop, o.wTop * 0.8), hipHalf = Math.abs(Pp.hipL[0] - Pp.hipR[0]) / 2 / k;
  const wL = B.at(o.from, -wt), wR = B.at(o.from, wt), wh = Math.max(B.wid(o.wHip ?? o.wTop + 0.06, (o.wHip ?? o.wTop) * 0.85), hipHalf + 0.6 * P.legW);
  const hL = B.at(B.L + 0.15, -wh), hR = B.at(B.L + 0.15, wh);
  // o.cloth = pose.cloth { run, kneel, sit } weights 0..1 (actions.mjs): run lifts the hem to 30 % down the shin (never lowers it),
  // sit hangs it 0.3 below the knees, kneel pools it on the floor from the knees to the ankles + 0.15; 0 / missing = the plain hem
  const cw = o.cloth ?? {}, wRun = clamp(cw.run ?? 0), wSit = clamp(cw.sit ?? 0), wKn = clamp(cw.kneel ?? 0);
  const legs = ["L", "R"].map((S) => {
    const kn = P2(Pp["knee" + S]), an = P2(Pp["ankle" + S]);
    let hem = o.floor != null ? [an[0], an[1] + (P.ankle - o.floor) * k] : lerp2(kn, an, o.hemU ?? 0.5);
    if (wRun) hem = lerp2(hem, lerp2(kn, an, o.floor != null ? 0.3 : Math.min(o.hemU ?? 0.5, 0.3)), wRun);
    if (wSit) hem = lerp2(hem, [lerp(kn[0], an[0], 0.15), Math.min(hem[1], kn[1] + 0.3 * k)], wSit);
    return { kn, an, hem };
  });
  const [lo, hi] = legs[0].hem[0] <= legs[1].hem[0] ? legs : [legs[1], legs[0]];
  const cx = (lo.hem[0] + hi.hem[0]) / 2 + (o.sway ?? 0) * k, hw = B.wid(o.hemW, o.hemW * 0.8) * k;
  let xl = Math.min(lo.hem[0] - lh - 0.08 * k, cx - hw), xr = Math.max(hi.hem[0] + lh + 0.08 * k, cx + hw);
  let yl = lo.hem[1], yr = hi.hem[1];
  const ky = (lo.kn[1] + hi.kn[1]) / 2;
  if (wKn) {   // pool: hem on the floor (lowest toe / ball / knee), as wide as the knees and ankles + 0.15
    const fy = Math.max(...["L", "R"].flatMap((S) => [Pp["toe" + S]?.[1], Pp["ball" + S]?.[1], Pp["knee" + S][1] + lh]).filter(Number.isFinite)) - 0.02 * k;
    const xs = legs.flatMap((g) => [g.kn[0], g.an[0]]);
    xl = lerp(xl, Math.min(xl, Math.min(...xs) - lh - 0.15 * k), wKn); xr = lerp(xr, Math.max(xr, Math.max(...xs) + lh + 0.15 * k), wKn);
    yl = lerp(yl, fy, wKn); yr = lerp(yr, fy, wKn);
  }
  const sag = 1 - 0.8 * wKn;
  const kl = Math.min(Math.min(lo.kn[0], hi.kn[0]) - lh - 0.12 * k, lerp(hL[0], xl, 0.6)), kr = Math.max(Math.max(lo.kn[0], hi.kn[0]) + lh + 0.12 * k, lerp(hR[0], xr, 0.6));
  const kyy = Math.min(ky, lerp(hL[1], Math.min(yl, yr), 0.55));
  // cloth.swing (hh, + = screen right; life.mjs): the hem trails the hips and swings out, the knees keep their cloth on the leading side
  const sw = (cw.swing ?? 0) * k * (1 - 0.8 * wKn);
  if (sw) {
    const hx = (x, d, legX, dir) => (dir < 0 ? Math.min(x + sw * d, legX) : Math.max(x + sw * d, legX)), lx0 = lo.hem[0] - lh - 0.03 * k, lx1 = hi.hem[0] + lh + 0.03 * k;
    const X0 = hx(xl, 1, lx0, -1), X1 = hx(xr, 1, lx1, 1), K0 = hx(kl, 0.45, Math.min(lo.kn[0], hi.kn[0]) - lh - 0.04 * k, -1), K1 = hx(kr, 0.45, Math.max(lo.kn[0], hi.kn[0]) + lh + 0.04 * k, 1), up = 0.25 * Math.abs(sw);
    const yA = yl - (sw < 0 ? up : 0), yB = yr - (sw > 0 ? up : 0);   // the side it swings to lifts a little
    return [wL, hL, [K0, kyy], [X0, yA], [lerp(X0, X1, 0.3), lerp(yA, yB, 0.3) + 0.04 * k * sag], [(X0 + X1) / 2, (yA + yB) / 2 + 0.05 * k * sag], [lerp(X0, X1, 0.7), lerp(yA, yB, 0.7) + 0.04 * k * sag], [X1, yB], [K1, kyy], hR, wR];
  }
  return [wL, hL, [kl, kyy], [xl, yl], [lerp(xl, xr, 0.3), lerp(yl, yr, 0.3) + 0.04 * k * sag], [(xl + xr) / 2, (yl + yr) / 2 + 0.05 * k * sag], [lerp(xl, xr, 0.7), lerp(yl, yr, 0.7) + 0.04 * k * sag], [xr, yr], [kr, kyy], hR, wR];
}

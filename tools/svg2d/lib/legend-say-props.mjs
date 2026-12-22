// La Sayona: THE SMALL PROPS (ring, phone, radio dial, maracas, moths, steam, the things this family loves) + the drawing KIT the car and the road share. A4 (Opus 5.6), 22 Dec 2026. Colours only from legend-say-look.mjs (SY.mood() first).
// ============================== USAGE ==============================
//   import * as SX from "./legend-say-props.mjs";     every prop -> { svg, at, (light) }; x, y = screen px of its ORIGIN, ang = degrees clockwise, at = named screen points. light = a screen-blend svg for the light layer.
//   SX.draw("ring", {...}) = SX.ring({...}).
//   ring({ x, y, w, ang, tilt .42, glint 0..1 })   his gold wedding ring, ORIGIN = centre, w = outer width px (big from 160 up). tilt = how open we see it (.15 nearly edge-on, .42 lying, .95 facing us). glint = the star of light. You can see THROUGH it. at: top, bottom, left, right.
//        a held ring: draw the ring, then the finger / thumb over it.
//   phone({ x, y, w, h = 2.05 w, ang, lit 0..1, photo, call 0..1, buzz 0..1, t })   ORIGIN = centre. photo = svg string in SCREEN-LOCAL px: (0, 0) = middle of the display, it is at.screen.w x at.screen.h big, clipped and turned with the phone. call = the two round buttons (green, red; no letters).
//        buzz shivers it (pass t). at: screen { x, y, w, h }, top, bottom, left, right (where fingers hold), accept, refuse. light = the cold light it throws.
//   dial({ x, y, w, h = .25 w, bars 0..5, t, unit true })   THE COUNTER: five light bars side by side, ORIGIN = middle of the bar window, w x h = the window. bars is a float: 3.4 = three full, the 4th 40 % and flickering (pass t); they die from the RIGHT. unit false = the window alone.
//        at: bar0 .. bar4, knobL, knobR, box { x, y, w, h } (the whole radio). light = the amber it throws (weakens bar by bar), glow = the same spill for the dash under the people.
//   maracas({ x, y, len 90, s 1, swing deg, swing2 })   two tiny maracas on a string, ORIGIN = the knot under the mirror, len = string px, s 1 = an egg 88 px high. swing2 = the second one (lags). at: a, b (the eggs).
//   moths({ x, y, w, h, u 0..1, t, n 6, k 60 })   first-light moths that rise out of the box x +- w / 2 from y up by h; u = their whole flight (0 none yet, 1 all gone), k = wing span px.       moth({ x, y, k, ang, flap 0..1 }) one.
//   steam({ x, y, w, h, t, a 1 })   from the bonnet: loose wisps that climb and tear, ORIGIN = middle of the slit they come out of. Endless loop in t.
//   mothSpots(t, { a .5, n 9, seed })   light layer (25, 26): moonlight through her lace = moth-shaped spots that wander over everybody. dawnWash(u) light layer (28): rose from the left, grey-gold low.
//   cushion({ x, y, w, ang })  crocheted granny squares     drawing({ x, y, w, ang }) the child's drawing (sun, house, three people, no letters)     hairTie({ x, y, w }) yellow     horse({ x, y, w }) small carved horse, ORIGIN = under its feet     flower({ x, y, w }) araguaney blossom (yellow)
// KIT (car, road): r1 F L C I sp rrPts pathOf bar pipe mothD vinylDefs.   Deterministic: seeds and t only.
import * as SY from "./legend-say-look.mjs";
const { M, E, hash, mix, clamp, lerp } = SY;
// ================================================================= the kit
export const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, D = Math.PI / 180, jj = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const F = (d, f, a) => (d && !(a <= 0) ? `<path d="${d}" fill="${f}"${a != null && a < 1 ? ` opacity="${r2(a)}"` : ""}/>` : "");
export const L = (d, c, w, a, x = "") => (d && !(a <= 0) ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a != null && a < 1 ? ` opacity="${r2(a)}"` : ""}${x}/>` : "");
export const C = (d, inner, blend) => { if (!d || !inner) return ""; const id = SY.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}>${inner}</g>`; };
export const G = (tr, s) => (s ? `<g transform="${tr}">${s}</g>` : "");
// the ink of the keys: one dark line that swells (long soft dashes at 1.3 x over it)
export const I = (d, w = 7.5, seed = 1) => { if (!d) return ""; const id = SY.uid("i"), da = Array.from({ length: 4 }, (_, i) => r1(w * (14 + 34 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${SY.INK}" stroke-linejoin="round" stroke-linecap="round"><g stroke-width="${r1(w)}"><path id="${id}" d="${d}"/></g><use href="#${id}" stroke-width="${r1(w * 1.3)}" stroke-dasharray="${da}"/></g>`; };
// smooth curve through points, 1 decimal, relative (light)
export function sp(pts, closed = false, ten = 1) {
  const N = pts.length, P = (i) => (closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]); let px = r1(pts[0][0]), py = r1(pts[0][1]), d = `M${px},${py}`;
  const q = (x, y) => `${r1(x - px)},${r1(y - py)}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2), k = ten / 6; const ex = r1(c[0]), ey = r1(c[1]); d += `c${q(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k)} ${q(c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k)} ${q(ex, ey)}`; px = ex; py = ey; }
  return d + (closed ? "Z" : "");
}
export const pathOf = (pts, closed = true) => "M" + pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join("L") + (closed ? "Z" : "");
// a hand-cut rounded box as closed points: r corner, bulge = how far the long sides swell, taper = bottom wider by this share
export function rrPts(x, y, w, h, r, { bulge = 0, taper = 0, ang = 0, seed = 0 } = {}) {
  const out = [], hw = w / 2, hh = h / 2, c = Math.cos(ang * D), s = Math.sin(ang * D); r = Math.min(r, hw, hh);
  const add = (u, v) => { const uu = u * (1 + taper * (v / hh)) + (seed ? jj(seed + out.length, 1.2) : 0), vv = v; out.push([x + uu * c - vv * s, y + uu * s + vv * c]); };
  [[hw - r, -hh + r, -90], [hw - r, hh - r, 0], [-hw + r, hh - r, 90], [-hw + r, -hh + r, 180]].forEach(([cx, cy, a0], q) => { for (let i = 0; i <= 3; i++) { const a = (a0 + i * 30) * D; add(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    if (q === 0 || q === 2) { const m = q === 0 ? 1 : -1; for (const v of [0.45, 0, -0.45]) add(m * (hw + bulge * 0.35 * (1 - v * v * 4 * 0.6)), -m * v * (hh - r) * 1.2); } else { const m = q === 1 ? 1 : -1; for (const v of [0.5, 0, -0.5]) add(m * v * (hw - r) * 1.3, m * (hh + bulge * (1 - v * v * 2.4))); } });
  return out;
}
// chrome bar / cream piping along a path: ink under it, dark, body, one cel highlight that breaks
export const bar = (d, w, seed = 1, o = {}) => L(d, SY.INK, w + (o.ink ?? 11)) + L(d, o.dark ?? M.chromeD, w) + G(`translate(0 ${r1(-w * 0.12)})`, L(d, o.col ?? M.chrome, w * 0.7)) + G(`translate(0 ${r1(-w * 0.2)})`, L(d, o.lit ?? M.chromeL, w * 0.26, o.la ?? 0.95, ` stroke-dasharray="${[0, 1, 2, 3].map((i) => r1(w * (6 + 22 * hash(seed + i * 3)))).join(" ")}"`));
export const pipe = (d, w = 13, seed = 1, o = {}) => bar(d, w, seed, { col: M.piping, dark: mix(M.piping, M.vinylDD, 0.42), lit: mix(M.piping, E.white, 0.55), la: 0.8, ink: 10, ...o });
// worn vinyl: a pattern of tiny pores, once per frame (id kept by the caller)
export const vinylDefs = (id) => `<pattern id="${id}" width="46" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(7)">${L("M4,6l3,1M19,3l4,0M34,9l2,2M10,18l4,-1M27,21l3,1M41,24l3,0M3,31l3,1M17,33l3,-1M33,34l4,1", M.vinylDD, 1.7, 0.42)}${L("M8,11l2,0M30,14l3,1M22,28l2,0M40,5l2,0", M.vinylL, 1.5, 0.4)}</pattern>`;
// a moth seen from above, wing span 2 units, head up. fl 0..1 = wings folded towards us
const MOTH = [[[0.05, -0.2], [0.42, -0.52], [0.98, -0.42], [0.86, -0.06], [0.42, 0.08], [0.08, 0.05]], [[0.06, 0.03], [0.44, 0.1], [0.62, 0.34], [0.42, 0.56], [0.14, 0.34]]];
export function mothD(x, y, k, ang = 0, fl = 0, body = true) {
  const s = k / 2, c = Math.cos(ang * D) * s, n = Math.sin(ang * D) * s, w = 1 - 0.78 * fl, P = (u, v) => [x + u * c - v * n, y + u * n + v * c]; let d = "";
  for (const m of [1, -1]) for (const q of MOTH) d += sp(q.map(([u, v]) => P(m * u * w, v - Math.abs(u) * 0.25 * fl)), true, 0.8);
  return d + (body ? sp([[0, -0.32], [0.09, -0.16], [0.08, 0.2], [0, 0.46], [-0.08, 0.2], [-0.09, -0.16]].map((p) => P(...p)), true) : "");
}
const loc = (x, y, ang = 0) => { const c = Math.cos(ang * D), s = Math.sin(ang * D), P = (u, v) => [x + u * c - v * s, y + u * s + v * c]; return { P, at: (u, v) => { const p = P(u, v); return { x: r1(p[0]), y: r1(p[1]) }; }, tr: `translate(${r1(x)} ${r1(y)})${ang ? ` rotate(${r2(ang)})` : ""}` }; };
const oval = (cx, cy, rx, ry, seed = 1, n = 10) => sp(Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, q = 1 + jj(seed + i * 1.7, 0.035); return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; }), true);
export { oval };
// a pool of light without steps: a hand-cut oval filled with one radial gradient that dies to nothing (screen blend)
export function soft(x, y, rx, ry, col, a, seed = 3) { if (!(a > 0.004)) return ""; const id = SY.uid("g"), d = oval(x, y, rx, ry, seed); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r2(a)}"/><stop offset=".45" stop-color="${col}" stop-opacity="${r2(a * 0.52)}"/><stop offset=".8" stop-color="${col}" stop-opacity="${Math.round(a * 120) / 1000}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><path d="${d}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; }
// ================================================================= the ring
export function ring({ x = 540, y = 960, w = 200, ang = 0, tilt = 0.42, glint = 0 } = {}) {
  const Q = loc(x, y, ang), a = w / 2, b = a * tilt, h = w * 0.2 * Math.sqrt(1 - Math.min(0.94, tilt) ** 2), th = 0.12 + 0.06 * tilt, ai = a * (1 - th), bi = b * (1 - th * 1.25), N = 24, el = (rx, ry, cy, s, e) => Array.from({ length: N + 1 }, (_, i) => { const q = lerp(s, e, i / N) * D; return [Math.cos(q) * rx, cy + Math.sin(q) * ry]; });
  const poly = (p) => pathOf(p), out = poly([...el(a, b, -h / 2, 180, 360), ...el(a, b, h / 2, 0, 180)]);
  const c0 = Math.sqrt(Math.max(0, 1 - (h / 2 / Math.max(1, bi)) ** 2)), xs = Array.from({ length: N + 1 }, (_, i) => lerp(-ai * c0, ai * c0, i / N)), S = (u) => bi * Math.sqrt(Math.max(0, 1 - (u / ai) ** 2)), hole = bi > h / 2 + 1 ? poly([...xs.map((u) => [u, h / 2 - S(u)]), ...xs.slice().reverse().map((u) => [u, -h / 2 + S(u)])]) : "";
  const inner = poly(el(ai, bi, -h / 2, 0, 360)), iw = clamp(w * 0.034, 3, 8), id = SY.uid("r"), band = [...el(a, b, -h / 2, 180, 0), ...el(a, b, h / 2, 0, 180)];
  const front = poly(band), stripe = (s, e, p, q) => poly([...el(a, b, lerp(-h / 2, h / 2, p), s, e), ...el(a, b, lerp(-h / 2, h / 2, q), e, s)]);
  let s = `<clipPath id="${id}"><path clip-rule="evenodd" d="${out}${hole}"/></clipPath><g clip-path="url(#${id})">` + F(out, E.gold) + F(inner, mix(E.goldD, SY.INK, 0.25)) + F(poly([...el(ai, bi, -h / 2, 200, 300), ...el(ai, bi, h * 0.3, 300, 200)]), E.gold, 0.85) + F(poly([...el(ai, bi, -h / 2, 215, 262), ...el(ai, bi, h * 0.05, 262, 215)]), E.goldL, 0.8);
  if (h > 3) s += F(front, E.gold) + F(stripe(0, 62, 0, 1), E.goldD) + F(stripe(62, 84, 0.35, 1), E.goldD, 0.75) + F(stripe(108, 152, 0.14, 0.62), E.goldL) + F(stripe(158, 166, 0.1, 0.8), E.goldL, 0.8) + L(poly(el(a, b, h * 0.3, 20, 160)).replace("Z", ""), E.goldD, iw * 0.45, 0.8);
  else s += F(poly([...el(a, b, 0, 190, 290), ...el(ai, bi, 0, 290, 190)]), E.goldL) + F(poly([...el(a, b, 0, 10, 110), ...el(ai, bi, 0, 110, 10)]), E.goldD);
  s += "</g>" + I(out, iw, 3) + (hole ? L(hole, SY.INK, iw * 0.7) : "") + L(poly(el(ai, bi, -h / 2, 5, 175)).replace("Z", ""), SY.INK, iw * 0.5);
  const g = clamp(glint), gx = -a * 0.62, gy = -h * 0.1 + b * 0.72, ray = (l, q, rot) => { const c = Math.cos(rot), n = Math.sin(rot), p = (u, v) => [gx + u * c - v * n, gy + u * n + v * c]; return poly([p(-l, 0), p(-q, -q), p(0, -l), p(q, -q), p(l, 0), p(q, q), p(0, l), p(-q, q)]); };
  if (g > 0.02) s += F(ray(w * 0.3 * g, w * 0.028 * g, 0.12), E.white) + F(ray(w * 0.13 * g, w * 0.02 * g, 0.9), E.goldL, 0.9);
  return { svg: G(Q.tr, s), at: { top: Q.at(0, -b - h / 2), bottom: Q.at(0, b + h / 2), left: Q.at(-a, 0), right: Q.at(a, 0) } };
}
// ================================================================= the phone
export function phone({ x = 540, y = 960, w = 430, h, ang = 0, lit = 1, photo = "", call = 0, buzz = 0, t = 0 } = {}) {
  h ??= w * 2.05; const bz = clamp(buzz) * Math.sin(t * 6.283 * 13) * w * 0.009; x += bz; ang += bz * 0.12;
  const Q = loc(x, y, ang), iw = clamp(w * 0.02, 3, 8), sw = w * 0.88, sh = h * 0.93, box = (ww, hh, r, sd) => sp(rrPts(0, 0, ww, hh, r, { bulge: w * 0.004, seed: sd }), true), body = box(w, h, w * 0.13, 3), scr = box(sw, sh, w * 0.085, 9), l = clamp(lit);
  const off = mix(M.dashD, SY.INK, 0.55);
  let s = F(G("", "") || body, mix(M.card, SY.INK, 0.3)) + C(body, F(box(w * 0.97, h * 0.985, w * 0.12, 5), mix(SY.INK, M.chromeD, 0.35)) + L(`M${r1(-w * 0.47)},${r1(-h * 0.3)}V${r1(h * 0.36)}`, M.cardL, w * 0.02, 0.8)) + I(body, iw, 4) + F(scr, off);
  let img = "";
  if (l > 0) { img = photo || F(pathOf([[-sw, -sh], [sw, -sh], [sw, sh], [-sw, sh]]), mix(E.screen, M.night2, 0.45)) + F(sp([[-sw, -sh * 0.1], [-sw * 0.2, -sh * 0.2], [sw * 0.1, 0], [sw, -sh * 0.15], [sw, sh], [-sw, sh]], true), mix(E.screen, M.skyB, 0.5)) + F(oval(sw * 0.18, -sh * 0.22, sw * 0.13, sw * 0.13, 4), E.white, 0.8); }
  const by = sh * 0.36, br = w * 0.105, set = (cx, c, turn) => F(oval(cx, by, br, br, cx), c) + L(oval(cx, by, br, br, cx), mix(c, SY.INK, 0.5), iw * 0.6) + G(`translate(${r1(cx)} ${r1(by)}) rotate(${turn})`, L(`M${r1(-br * 0.42)},${r1(-br * 0.05)}Q0,${r1(-br * 0.42)} ${r1(br * 0.42)},${r1(-br * 0.05)}`, E.white, br * 0.2) + L(`M${r1(-br * 0.44)},${r1(-br * 0.02)}v${r1(br * 0.13)}M${r1(br * 0.44)},${r1(-br * 0.02)}v${r1(br * 0.13)}`, E.white, br * 0.27));
  s += C(scr, (l > 0 ? `<g opacity="${r2(l)}">${img}${call > 0 ? `<g opacity="${r2(clamp(call))}">${F(sp([[-sw, sh * 0.24], [0, sh * 0.21], [sw, sh * 0.24], [sw, sh], [-sw, sh]], true), SY.INK, 0.42)}${set(-sw * 0.24, M.leaf, -128)}${set(sw * 0.24, M.chili, 0)}</g>` : ""}</g>` : "") + F(pathOf([[sw * 0.1, -sh], [sw * 0.34, -sh], [-sw * 0.3, sh], [-sw * 0.54, sh]]), E.white, 0.05 + 0.03 * (1 - l))) + L(scr, SY.INK, iw * 0.7) + L(`M${r1(-w * 0.07)},${r1(-sh * 0.5 + w * 0.04)}h${r1(w * 0.14)}`, SY.INK, w * 0.035);
  return { svg: G(Q.tr, s), light: l > 0 ? soft(x, y, w * 1.7, w * 2.3, E.screen, 0.3 * l, 5) : "", at: { screen: { ...Q.at(0, 0), w: r1(sw), h: r1(sh) }, top: Q.at(0, -h / 2), bottom: Q.at(0, h / 2), left: Q.at(-w / 2, h * 0.12), right: Q.at(w / 2, h * 0.12), accept: Q.at(-sw * 0.24, by), refuse: Q.at(sw * 0.24, by) } };
}
// ================================================================= the radio with its five bars
export function barsLit(bars, t = 0) { return [0, 1, 2, 3, 4].map((i) => { const u = clamp(bars - i); return u <= 0 || u >= 1 ? u : u * (0.72 + 0.28 * Math.sin(t * 41 + i) * Math.sin(t * 23.7 + i * 2)) * (hash(Math.floor(t * 15) + i * 9) < 0.22 ? 0.45 : 1); }); }
export function dial({ x = 540, y = 960, w = 250, h, bars = 5, t = 0, unit = true, lines = true } = {}) {
  h ??= w * 0.25; const lit = barsLit(bars, t), sum = lit.reduce((a, b) => a + b, 0), on = sum / 5, pw = on ** 0.7, iw = clamp(w * 0.02, 3.5, 8), box = (cx, cy, ww, hh, r, sd = 1) => sp(rrPts(cx, cy, ww, hh, r, { bulge: 0.8, seed: sd }), true); let s = "";
  const warm = (c, a = 0.5) => mix(c, E.amber, a * on), W = w * 1.88, Hh = h * 2.9, cy = y + h * 0.5;
  if (unit) {
    const face = box(x, cy, W, Hh, h * 0.28, 7);
    s += F(face, warm(M.chrome, 0.25)) + I(face, iw, 5) + F(box(x, cy, W - h * 0.28, Hh - h * 0.28, h * 0.18, 9), mix(M.dashD, SY.INK, 0.5)) + L(`M${r1(x - W * 0.44)},${r1(cy - Hh * 0.47)}H${r1(x + W * 0.42)}`, warm(M.chromeL, 0.4), h * 0.06, 0.9);
    const kr = h * 0.52; for (const m of [-1, 1]) { const kx = x + m * w * 0.735, ky = y + h * 0.42; s += F(oval(kx, ky, kr * 1.2, kr * 1.2, 3 + m), SY.INK) + F(oval(kx, ky, kr, kr, 5 + m), M.chromeD) + F(oval(kx - kr * 0.05, ky - kr * 0.07, kr * 0.84, kr * 0.84, 8 + m), warm(M.chrome, 0.2)) + F(sp([[kx - kr * 0.66, ky + kr * 0.1], [kx - kr * 0.45, ky - kr * 0.5], [kx + kr * 0.1, ky - kr * 0.68], [kx - kr * 0.1, ky - kr * 0.4], [kx - kr * 0.36, ky - kr * 0.1]], true), M.chromeL) + L(oval(kx, ky, kr * 0.52, kr * 0.52, 2), M.chromeD, iw * 0.5) + L(`M${r1(kx + kr * 0.1)},${r1(ky - kr * 0.2)}L${r1(kx + kr * 0.3)},${r1(ky - kr * 0.62)}`, SY.INK, iw * 0.7); }
    for (let i = 0; i < 4; i++) { const bx = x + (i - 1.5) * w * 0.215, b2 = box(bx, y + h * 1.32, w * 0.18, h * 0.38, h * 0.08, i + 3); s += L(b2, SY.INK, iw * 1.1) + F(b2, mix(warm(M.piping, 0.3), M.dashD, 0.18)) + L(`M${r1(bx - w * 0.07)},${r1(y + h * 1.24)}h${r1(w * 0.12)}`, warm(E.white, 0.5), h * 0.07, 0.8); }
    s += L(`M${r1(x - w * 0.5)},${r1(y + h * 0.82)}H${r1(x + w * 0.5)}`, warm(M.chrome, 0.5), h * 0.09);
  }
  const fr = box(x, y, w * 1.07, h * 1.34, h * 0.14, 11); s += F(fr, warm(M.chromeD, 0.5)) + L(fr, SY.INK, iw * 0.8) + L(`M${r1(x - w * 0.51)},${r1(y - h * 0.6)}H${r1(x + w * 0.5)}`, warm(M.chromeL, 0.7), h * 0.06) + F(box(x, y, w * 1.02, h * 1.14, h * 0.08, 13), SY.INK);
  const at = { knobL: { x: r1(x - w * 0.735), y: r1(y + h * 0.42) }, knobR: { x: r1(x + w * 0.735), y: r1(y + h * 0.42) }, box: { x: r1(x), y: r1(unit ? cy : y), w: r1(unit ? W : w * 1.07), h: r1(unit ? Hh : h * 1.34) } };
  lit.forEach((u, i) => { const bw = w * 0.17, bx = x + (i - 2) * w * 0.198, b = box(bx, y, bw, h * 0.94, h * 0.12, 20 + i); at["bar" + i] = { x: r1(bx), y: r1(y), lit: r2(u) };
    s += F(b, mix(E.amberD, E.amber, u)) + C(b, F(sp([[bx - bw, y + h * 0.1], [bx, y + h * 0.18], [bx + bw, y + h * 0.06], [bx + bw, y + h], [bx - bw, y + h]], true), mix(mix(E.amberD, SY.INK, 0.35), mix(E.amber, E.goldD, 0.35), u)) + F(box(bx, y - h * 0.03, bw * 0.56, h * 0.6, h * 0.12, i + 2), mix(E.amberD, E.amberL, u), 0.2 + 0.7 * u) + L(`M${r1(bx - bw * 0.34)},${r1(y - h * 0.34)}h${r1(bw * 0.5)}`, mix(mix(E.amberD, M.piping, 0.35), E.white, u), h * 0.07, 0.85)); });
  const mid = sum > 0.01 ? x + lit.reduce((a, u, i) => a + u * (i - 2), 0) / sum * w * 0.198 : x;
  return { svg: s, at, on, glow: soft(mid, y + h * 0.3, w * 1.7, w * 1.1, mix(E.amber, M.dashL, 0.4), 0.85 * pw, 3), light: soft(mid, y, w * 0.85, w * 0.42, E.amber, 0.42 * pw, 9) + soft(mid, y - h, w * 2.4, w * 1.9, mix(E.amber, M.dashL, 0.35), 0.2 * pw, 14) };
}
// ================================================================= the maracas at the mirror
export function maracas({ x = 540, y = 560, len = 90, s: sc = 1, swing = 0, swing2 } = {}) {
  swing2 ??= swing * 0.72; const eh = 88 * sc, ew = 62 * sc, iw = clamp(6.4 * sc, 2.6, 8), at = {}; let str = "", eggs = "";
  const one = (a0, l, key, sd) => { const a = a0 * D, ex = x + Math.sin(a) * l, ey = y + Math.cos(a) * l, bx = x + Math.sin(a * 0.35) * l * 0.5, by = y + Math.cos(a * 0.5) * l * 0.52; str += `M${r1(x)},${r1(y)}Q${r1(bx)},${r1(by)} ${r1(ex)},${r1(ey)}`;
    const egg = "M0,-6C15,-7 31,16 31,42C31,66 17,82 0,82C-17,82 -31,66 -31,42C-31,16 -15,-7 0,-6Z", zig = (yy, h, c, w) => L("M-36," + yy + [0, 1, 2, 3, 4, 5].map((i) => `l6,${i % 2 ? h : -h}l6,${i % 2 ? -h : h}`).join(""), c, w);
    eggs += G(`translate(${r1(ex)} ${r1(ey)}) rotate(${r1(-a0 * 1.05)}) scale(${r2(sc)})`, F(egg, M.chili) + C(egg, F("M-40,16Q0,26 40,16V34Q0,44 -40,34Z", E.gold) + F("M-40,34Q0,44 40,34V52Q0,62 -40,52Z", M.shirt) + F("M-40,52Q0,62 40,52V60Q0,70 -40,60Z", E.gold) + zig(43, 5, M.piping, 3.6) + F("M8,-10C30,8 26,60 4,90L50,90V-10Z", SY.INK, 0.24) + L("M-15,10C-21,22 -23,34 -22,44", E.white, 4, 0.55)) + I(egg, iw / sc, sd) + F("M-7,-12H7L6,0H-6Z", E.gold) + L("M-7,-12H7L6,0H-6Z", SY.INK, 3)); at[key] = { x: r1(ex + Math.sin(a) * eh * 0.4), y: r1(ey + Math.cos(a) * eh * 0.4) }; };
  one(-13 + swing, len, "a", 2); one(13 + swing2, len * 1.06, "b", 5);
  return { svg: L(str, SY.INK, 10 * sc) + L(str, E.gold, 5 * sc) + L(str, E.goldD, 5 * sc, 0.8, ` stroke-dasharray="${r1(4 * sc)} ${r1(9 * sc)}"`) + eggs + F(oval(x, y, 7 * sc, 6 * sc, 3), E.gold) + L(oval(x, y, 7 * sc, 6 * sc, 3), SY.INK, 3 * sc), at, w: ew };
}
// ================================================================= moths, steam, light
export function moth({ x = 540, y = 960, k = 60, ang = 0, flap = 0, col, a = 1 } = {}) { const d = mothD(x, y, k, ang, flap, false), b = mothD(x, y, k * 0.98, ang, 1, true); return { svg: F(d, col ?? mix(E.white, M.moth, 0.12), a) + L(d, mix(M.moth, SY.INK, 0.35), Math.max(1.4, k * 0.035), 0.8 * a) + F(b.slice(b.lastIndexOf("M")), mix(M.moth, SY.INK, 0.2), a), at: { x, y } }; }
export function moths({ x = 540, y = 1500, w = 500, h = 1100, u = 0.5, t = 0, n: N = 6, k = 60, seed = 3 } = {}) {
  let s = ""; const at = {};
  for (let i = 0; i < N; i++) { const st = 0.42 * hash(seed + i * 3.1), v = (u - st) / 0.58; if (v <= 0 || v >= 1) continue; const q = v * v * (1.6 - 0.6 * v), px = x + (hash(seed + i * 5.3) - 0.5) * w + Math.sin(v * 9 + i * 2.1) * w * 0.12 + v * w * 0.25 * jj(seed + i), py = y - q * h * (0.85 + 0.4 * hash(seed + i * 7)), kk = k * (0.7 + 0.6 * hash(seed + i * 11)), flap = 0.36 + 0.36 * Math.sin(t * 6.283 * (6 + 2 * hash(i)) + i * 2), a = Math.min(1, v * 9, (1 - v) * 7);
    s += moth({ x: px, y: py, k: kk, ang: Math.sin(v * 9 + i * 2.1 + 1.5) * 24, flap, a }).svg; at["m" + i] = { x: r1(px), y: r1(py) }; }
  return { svg: s, at };
}
export function steam({ x = 540, y = 1600, w = 500, h = 700, t = 0, a = 1, n: N = 8, seed = 5 } = {}) {
  let s = "";
  for (let i = 0; i < N; i++) { const T = 3.4 + 1.6 * hash(seed + i), v = (t / T + hash(seed + i * 3)) % 1, turn = Math.floor(t / T + hash(seed + i * 3)), sd = seed + i * 13 + turn * 7, x0 = x + jj(sd, w / 2), top = y - h * v, ln = h * (0.16 + 0.3 * v), fade = Math.min(1, v * 5) * (1 - v) ** 1.1; let d = "", e = "";
    const RR = (22 + 40 * v) * (0.75 + 0.5 * hash(sd + 1)), ln2 = ln * 1.7, X = (g) => x0 + Math.sin(g * 6.4 + v * 3 + i) * (14 + 40 * v) * (0.35 + 0.65 * (1 - g)) + jj(sd + 2, 90) * v * (1 - g), rd = (str) => str.replace(/\d+\.\d+/g, (m) => r1(+m)), rib = (k, dx, a, b) => rd(SY.taper(Array.from({ length: 9 }, (_, q) => { const g = lerp(a, b, q / 8); return [X(g) + dx, top + ln2 * g]; }), 3, 2, RR * 2.1 * k, sd));
    d = rib(1, 0, 0, 1); e = rib(0.4, -RR * 0.3, 0.12, 0.62);
    s += F(d, mix(M.chromeL, M.night2, 0.2), 0.34 * fade * a) + F(e, M.chromeL, 0.26 * fade * a); }
  return { svg: s, at: {} };
}
export function mothSpots(t = 0, { a = 0.5, n: N = 9, seed = 4, col } = {}) {
  let d = "", e = "";
  for (let i = 0; i < N; i++) { const gx = ((i * 0.382 + hash(seed + i) * 0.2) % 1), gy = (i + 0.5) / N, k = 120 + 130 * hash(seed + i * 3), x = 60 + gx * 960 + Math.sin(t * 0.55 + i * 1.9) * 46, y = 110 + gy * 1700 + Math.cos(t * 0.42 + i * 1.3) * 34, an = jj(seed + i * 5, 40) + 7 * Math.sin(t * 0.7 + i); d += mothD(x, y, k, an, 0.12 + 0.1 * Math.sin(t * 0.9 + i)); e += mothD(x, y, k * 0.84, an, 0.12 + 0.1 * Math.sin(t * 0.9 + i), false); }
  const dots = Array.from({ length: 16 }, (_, i) => oval(40 + 1000 * hash(seed + i * 7) + Math.sin(t * 0.55 + i) * 40, 60 + 1800 * hash(seed + i * 9) + Math.cos(t * 0.4 + i) * 30, 7 + 9 * hash(i), 6 + 7 * hash(i + 3), i, 6)).join("");
  return `<g style="mix-blend-mode:screen">${F(d, col ?? E.moonRim, a * 0.5)}${F(e, col ?? E.moonRim, a * 0.45)}${F(dots, col ?? E.moonRim, a * 0.5)}</g>`;
}
export function dawnWash(u = 1) { if (u <= 0) return ""; const id = SY.uid("d"); return `<linearGradient id="${id}" x1="0" y1="0.1" x2="1" y2="0.8"><stop offset="0" stop-color="${M.skyC}" stop-opacity=".34"/><stop offset=".45" stop-color="${M.skyB}" stop-opacity=".16"/><stop offset="1" stop-color="${M.night}" stop-opacity=".05"/></linearGradient><g style="mix-blend-mode:screen"><rect x="-90" y="-90" width="1260" height="2100" fill="url(#${id})" opacity="${r2(clamp(u))}"/>${F("M-90,420L700,980L560,1180L-90,760Z", M.skyC, 0.12 * u)}${F("M-90,880L520,1300L420,1420L-90,1090Z", M.skyC, 0.1 * u)}</g>`; }
// ================================================================= what this family loves
export function cushion({ x = 540, y = 960, w = 260, ang = 0 } = {}) {
  const Q = loc(x, y, ang), k = w / 260, out = "M-128,-96C-60,-116 62,-114 126,-98C140,-40 138,46 128,98C60,112 -62,114 -128,100C-140,44 -140,-40 -128,-96Z", cols = [M.blanA, M.shirtL, M.paj, M.blanC, M.card, M.shirt, M.paj, M.blanA, M.blanC]; let g = "";
  for (let i = 0; i < 9; i++) { const cx = ((i % 3) - 1) * 84, cy = (Math.floor(i / 3) - 1) * 68, sq = (r) => sp(rrPts(cx, cy, 78 * r, 62 * r, 13 * r, { seed: i + 2 }), true); g += F(sq(1), cols[i]) + L(sq(0.78), M.blanB, 6, 1, ` stroke-dasharray="9 5"`) + F(sq(0.52), cols[(i + 4) % 9]) + F(oval(cx, cy, 9, 8, i, 6), M.blanB); }
  return { svg: G(`${Q.tr} scale(${r2(k)})`, F(out, M.blanB) + C(out, g + F("M150,-120C100,-20 110,60 -140,86V140H160Z", SY.INK, 0.24)) + L(out, M.blanB, 9, 1, ` stroke-dasharray="2 15"`) + I(out, 7 / Math.max(0.6, k), 3)), at: { top: Q.at(0, -100 * k) } };
}
export function drawing({ x = 200, y = 200, w = 150, ang = 0 } = {}) {   // origin = middle of the upper edge
  const Q = loc(x, y, ang), k = w / 150, p = "M-74,-6L74,-9L77,100L40,104L-72,101Z", st = (cx, h, c) => F(oval(cx, 84 - h, 6.5, 7, cx, 6), M.skin) + L(`M${cx},${91 - h}V82M${cx - 9},${98 - h}L${cx + 9},${96 - h}M${cx},82L${cx - 6},95M${cx},82L${cx + 6},95`, c, 3.8);
  return { svg: G(`${Q.tr} scale(${r2(k)})`, F(p, E.white) + C(p, F("M-80,88Q0,80 80,90V110H-80Z", M.leaf, 0.8) + F(oval(-50, 14, 13, 12, 3), M.paj) + L("M-50,-6V-2M-28,14H-33M-34,28L-38,24M-66,29L-62,25", M.paj, 4) + F("M26,54H62V92H26Z", M.card) + F("M20,56L44,32L68,55Z", M.chili) + F("M39,72H50V92H39Z", M.shirt) + st(-52, 40, M.shirt) + st(-22, 36, M.card) + st(3, 22, M.paj) + F("M40,-10L80,-10V110L62,110Z", SY.INK, 0.1)) + L(p, SY.INK, 5 / Math.max(0.7, k))), at: {} };
}
export function hairTie({ x = 540, y = 960, w = 60 } = {}) { const a = w / 2, b = w * 0.2, d = oval(x, y, a, b, 2, 14); return { svg: L(d, SY.INK, w * 0.34) + L(d, E.gold, w * 0.2) + L(d, E.goldD, w * 0.2, 0.8, ` stroke-dasharray="${r1(w * 0.03)} ${r1(w * 0.13)}"`) + L(`M${r1(x - a * 0.7)},${r1(y + b * 0.62)}Q${r1(x)},${r1(y + b * 1.3)} ${r1(x + a * 0.5)},${r1(y + b * 0.8)}`, E.goldL, w * 0.05, 0.9), at: {} }; }
export function flower({ x = 540, y = 960, w = 60, ang = 0 } = {}) { let p = ""; for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * D, c = Math.cos(a), n = Math.sin(a), g = (u, v) => [u * c - v * n, u * n + v * c]; p += sp([g(0.06, 0), g(0.26, -0.2), g(0.5, -0.17), g(0.46, 0.02), g(0.5, 0.18), g(0.24, 0.2)].map((q) => [q[0] * w, q[1] * w]), true); } return { svg: G(loc(x, y, ang).tr, L(p, SY.INK, w * 0.09) + F(p, E.gold) + L(p, E.goldD, w * 0.025, 0.8) + F(oval(w * 0.05, w * 0.08, w * 0.3, w * 0.26, 2), E.goldD, 0.35) + F(oval(0, 0, w * 0.1, w * 0.09, 3), M.card)), at: {} }; }
export function horse({ x = 540, y = 960, w = 150, flip = false } = {}) {
  const k = w / 150, d = "M-58,0L-60,-44C-66,-60 -60,-78 -40,-80C-14,-84 8,-76 26,-82C34,-98 40,-116 52,-124L56,-134L63,-123C76,-118 86,-106 92,-94C92,-86 84,-83 76,-86C70,-88 66,-90 62,-88C60,-74 60,-62 54,-52L56,0H38L36,-38C14,-32 -14,-32 -34,-38L-40,0Z";
  return { svg: G(`translate(${r1(x)} ${r1(y)}) scale(${r2(flip ? -k : k)} ${r2(k)})`, F(d, M.woodL) + C(d, F("M-70,-50C-20,-36 30,-40 60,-62L70,10H-70Z", M.wood) + F("M-16,-90L12,-84L16,-48Q0,-42 -14,-48Z", M.chili) + L("M-14,-54Q0,-48 15,-54", E.gold, 4)) + L("M-58,-72C-74,-66 -72,-40 -70,-26", M.hair, 11) + L("M52,-124C42,-112 36,-98 28,-84", M.hair, 11) + F(oval(66, -106, 3.4, 4, 2, 6), SY.INK) + I(d, 6 / Math.max(0.6, k), 3)), at: {} };
}
const ALL = { ring, phone, dial, maracas, moths, moth, steam, cushion, drawing, hairTie, flower, horse };
export const draw = (name, o = {}) => { if (!ALL[name]) throw new Error(`say props: no "${name}" (have ${Object.keys(ALL).join(", ")})`); return ALL[name](o); };

// What time is it?: THE THINGS of the kitchen and the hall, and the small paint kit both rooms use. Opus 5.6, 24 Dec 2026, brief K-home.md.
// ============================== USAGE ==============================
//   import * as T from "./legend-bv-home-things.mjs";   after BV.resetIds() + BV.mood(...). Everything returns an svg string, except tin() and frame().
//   tin({ x, y, w = 420, lid = 1, key = null, t = 0, scar = false }) -> { back, front, at }     the old biscuit tin (dented, flowers rubbed off, brass lock)
//       (x, y) = the middle of its MOUTH, w = width; the body goes 0.40 w further down. lid 0 shut .. 1 open (stands up behind). key null = no key | 0 in the lock .. 1 turned a quarter.
//       ORDER: back, [the watch, r about 0.17 w, at at.in], front. The lid changes from back to front by itself on its way down. at: { in: [x, y], key: [x, y], lid: [x, y] (middle of the lid's free edge), foot: y }
//   frame({ x = 215, w = 60, y0 = 0, y1 = 1920 }) -> { svg, at: { edge } }      dark door frame seen from the room; x = its middle. His fingers go ON TOP of it, coming from the left.
//   base point (x, y) = middle of the foot, s = size (1 = the KITCHEN view: a head is 200 px), lw = ink in screen px:
//   tea({ x, y, s, t, steam = true }) | bread({ x, y, s }) | soup({ x, y, s, t, steam }) | screwdriver({ x, y, s, rot }) | glassesCase({ x, y, s, rot }) | kettle({ x, y, s, t, steam 0..1 }) | jar({ x, y, s, kind 0..2 }) | salt({ x, y, s }) | radio({ x, y, s }) | pot({ x, y, s, big = false, t })
//   hanging, (x, y) = the nail:  calendar({ x, y, s }) | drawing({ x, y, s, rot }) | mushrooms({ x, y, w, s, sag, t }) | garlic({ x, y, s, t }) | photo({ x, y, w, h, kind 0..2, rot }) | coat({ x, y, s, kind: "lena"|"father"|"tomek"|"grandpa", sway px }) | sledge({ x, y, s, rot }) | lamp({ x, y, s, on 0..1, top }) (x, y = the bulb)
//   boots({ x, y, s, kind 0..1 }) | chair({ x, y, s, mended }) (x, y = middle of the foot, back of the chair to us)
//   KIT: P(pts, { r, amp, seed }) hand-cut polygon -> d | B(pts, closed, ten) soft form -> d | blob(cx, cy, rx, ry, seed, amp) -> d | cut(d, { f, in, lw }) painted form: fill, clipped tones, nib ink | tone(d, col, op) | line(d, w, col, op) | put(x, y, s, svg, rot)
// No lettering anywhere. Pure functions of numbers and t.
import * as BV from "./legend-bv-look.mjs";
import { smoke } from "./folklore/elements/fire.mjs";
const { mix, hash, clamp, lerp, INK, E, M } = BV;
export const r1 = (v) => Math.round(v * 10) / 10;
const j = (s) => hash(s) * 2 - 1;
// ---------------------------------------------------------------- the kit
export function P(pts, { r = 6, amp = 1.6, seed = 1, open = false } = {}) {
  const N = pts.length; let d = "";
  for (let i = 0; i < N; i++) {
    const a = pts[(i + N - 1) % N], b = pts[i], c = pts[(i + 1) % N], l1 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, q1 = Math.min(r, l1 * 0.4) / l1, q2 = Math.min(r, l2 * 0.4) / l2;
    const s = [lerp(b[0], a[0], q1), lerp(b[1], a[1], q1)], e = [lerp(b[0], c[0], q2), lerp(b[1], c[1], q2)];
    if (open && i === 0) d += `M${r1(b[0])},${r1(b[1])}`; else if (open && i === N - 1) { d += `L${r1(b[0])},${r1(b[1])}`; break; }
    else d += `${i ? "L" : "M"}${r1(s[0])},${r1(s[1])}Q${r1(b[0])},${r1(b[1])} ${r1(e[0])},${r1(e[1])}`;
    const k = j(seed * 13.7 + i * 3.1) * amp, mx = (b[0] + c[0]) / 2 - (c[1] - b[1]) / l2 * k, my = (b[1] + c[1]) / 2 + (c[0] - b[0]) / l2 * k;
    if (l2 > 24 && !(open && i === N - 1)) d += `Q${r1(lerp(b[0], mx, 0.9))},${r1(lerp(b[1], my, 0.9))} ${r1(mx)},${r1(my)}`;
  }
  return d + (open ? "" : "Z");
}
export const R = (x0, y0, x1, y1, o) => P([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], o);
export const B = (pts, closed = true, ten = 0.55) => BV.smoothPath(pts, closed, ten).replace(/-?\d+\.\d+/g, (v) => r1(+v));
export const blob = (cx, cy, rx, ry, seed = 1, amp = 0.06, N = 16) => B(Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, q = 1 + j(seed * 5.3 + i * 1.9) * amp; return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; }));
export function cut(d, { f = M.wood, in: inner = "", lw = 5, nib = true, ink = INK } = {}) {
  const id = BV.uid("h");
  if (!inner && !(nib && lw >= 3)) return `<path d="${d}" fill="${f}" stroke="${ink}" stroke-width="${r1(lw)}" stroke-linejoin="round"/>`;
  return `<g fill="${f}"><path id="${id}" d="${d}"/></g>${inner ? `<clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)">${inner}</g>` : ""}<g fill="none" stroke="${ink}" stroke-width="${r1(lw * (nib ? 0.8 : 1))}" stroke-linejoin="round" stroke-linecap="round"><use href="#${id}"/>${nib ? `<use href="#${id}" x="${r1(lw * 0.36)}" y="${r1(lw * 0.42)}"/>` : ""}</g>`;
}
export const tone = (d, col, op = 1) => `<path d="${d}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const line = (d, w, col = INK, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const put = (x, y, s, svg, rot = 0) => `<g transform="translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${r1(rot)})` : ""}${s !== 1 ? ` scale(${Math.round(s * 1000) / 1000})` : ""}">${svg}</g>`;
const steamAt = (t, x, y, h, a, seed) => a > 0.02 ? smoke(t, { x, y, h, a: 0.34 * a, col: E.breath, seed, w: 0.8 }) : "";
export const flower = (x, y, r, col, mid, a0 = 0) => `<g fill="${col}">${[0, 1, 2, 3, 4].map((i) => { const a = a0 + i * 1.257; return `<ellipse cx="${r1(x + Math.cos(a) * r * 0.62)}" cy="${r1(y + Math.sin(a) * r * 0.62)}" rx="${r1(r * 0.46)}" ry="${r1(r * 0.36)}" transform="rotate(${r1(a * 57.3)} ${r1(x + Math.cos(a) * r * 0.62)} ${r1(y + Math.sin(a) * r * 0.62)})"/>`; }).join("")}</g><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.27)}" fill="${mid}"/>`;
// ---------------------------------------------------------------- on the table
export function tea({ x, y, s = 1, t = 0, steam = true, lw = 4.5 } = {}) {
  const w = lw / s, g = mix(M.lampS, M.redD, 0.35);
  return (steam ? steamAt(t, x, y - 100 * s, 170 * s, 1, x) : "") + put(x, y, s,
    line("M31,-66C64,-70 66,-24 31,-22", w * 2.6) + line("M31,-66C60,-69 61,-25 31,-22", w * 1.1, M.brassL)
    + cut("M-33,-106C-31,-60 -30,-40 -28,-6C-10,2 12,2 28,-6C30,-40 31,-60 33,-106C12,-99 -12,-99 -33,-106Z", { f: mix(M.glassL, E.white, 0.35), lw: w, in: tone("M-34,-84C-10,-78 10,-78 34,-84L30,4L-30,4Z", g) + tone("M8,-82L34,-84L30,4L2,4C12,-30 12,-60 8,-82Z", M.redD, 0.55) + tone("M-25,-98L-17,-97L-15,-60L-22,-60Z", E.white, 0.85) })
    + cut("M-34,-56C-12,-48 12,-48 34,-56L31,-6C12,4 -12,4 -31,-6Z", { f: M.brass, lw: w, in: tone("M12,-60C16,-30 12,-10 4,4L40,4L40,-60Z", M.brassD) + tone("M-30,-52L-20,-49L-19,-8L-27,-10Z", M.brassL) + line("M-14,-44q8,14 0,30M2,-43q8,14 0,32", w * 0.55, M.brassD) })
    + line("M-6,-90L14,-132", w * 1.9) + line("M-6,-90L14,-132", w * 0.8, M.steelL));
}
export function soup({ x, y, s = 1, t = 0, steam = false, lw = 4.5 } = {}) {
  const w = lw / s;
  return (steam ? steamAt(t, x, y - 50 * s, 150 * s, 0.9, x + 3) : "") + put(x, y, s,
    cut("M-78,-46C-74,-8 -44,0 0,0C44,0 74,-8 78,-46C60,-64 -60,-64 -78,-46Z", { f: M.cup, lw: w, in: tone("M20,-60C40,-30 30,-8 6,4L90,6L90,-60Z", M.cupD) + line("M-70,-26C-40,-10 40,-10 70,-26", w * 1.5, M.jack, 0.8) })
    + cut("M-66,-46C-58,-60 58,-60 66,-46C56,-33 -56,-33 -66,-46Z", { f: mix(M.red, M.lampS, 0.45), lw: w * 0.7, in: tone("M-60,-44C-30,-54 0,-52 20,-46C0,-40 -40,-38 -60,-44Z", M.lampS) + tone("M-14,-50C-2,-56 16,-54 18,-48C8,-42 -10,-43 -14,-50Z", E.white) + line("M28,-44l6,-3M-34,-45l7,2M40,-49l6,2", w * 0.9, M.greenL) })
    + line("M30,-48C56,-66 84,-74 104,-80", w * 2.4) + line("M30,-48C56,-66 84,-74 104,-80", w * 1.1, M.steelL));
}
export function bread({ x, y, s = 1, lw = 4.5 } = {}) {
  const w = lw / s, c = mix(M.woodL, M.yelD, 0.3), crumb = mix(M.clothL, M.woodL, 0.18);
  return put(x, y, s, cut("M-150,-14L138,-16C150,-14 150,2 138,3L-148,4C-160,2 -160,-12 -150,-14Z", { f: M.wood, lw: w, in: tone("M-160,-4L160,-6L160,8L-160,8Z", M.woodD) })
    + cut("M-112,-16C-134,-46 -120,-92 -70,-96C-20,-104 50,-100 78,-88C108,-72 106,-30 92,-16Z", { f: c, lw: w, in: tone("M-130,-34C-60,-22 40,-24 110,-46L110,-6L-130,-6Z", M.woodD, 0.75) + tone("M-100,-78C-60,-96 0,-96 40,-90C10,-82 -60,-80 -96,-66Z", mix(c, M.clothL, 0.5), 0.8) + line("M-70,-92C-62,-78 -64,-62 -72,-52M-30,-96C-22,-80 -24,-62 -32,-52M10,-96C18,-80 16,-62 8,-52", w * 0.9, M.woodD, 0.8) })
    + cut("M66,-84C96,-94 118,-72 114,-44C112,-24 104,-16 92,-15C74,-14 62,-24 60,-44C58,-62 58,-78 66,-84Z", { f: M.woodD, lw: w * 0.9 }) + tone("M72,-76C94,-84 108,-66 105,-44C103,-28 98,-23 90,-22C78,-22 70,-30 68,-46C67,-60 66,-72 72,-76Z", crumb) + line("M82,-60l3,2M92,-48l2,3M80,-38l3,0M95,-62l2,2", w * 0.8, M.woodL)
    + cut("M108,-26C134,-34 170,-26 176,-14C170,-4 124,-4 108,-10Z", { f: crumb, lw: w * 0.8, in: tone("M100,-12L190,-16L190,2L100,2Z", c) }));
}
export function screwdriver({ x, y, s = 1, rot = 0, lw = 4 } = {}) {
  const w = lw / s; return put(x, y, s, cut("M0,-4L62,-3L70,-6L72,6L62,3L0,4Z", { f: M.steelL, lw: w * 0.8, in: tone("M-2,0L74,1L74,8L-2,8Z", M.steelD) }) + cut("M-72,-11C-58,-17 -12,-15 0,-9C5,-5 5,5 0,9C-12,15 -58,17 -72,11C-79,5 -79,-5 -72,-11Z", { f: M.yel, lw: w, in: tone("M-80,2L8,2L8,18L-80,18Z", M.yelD) + line("M-64,-6L-10,-6", w * 0.9, M.yelL) }), rot);
}
export function glassesCase({ x, y, s = 1, rot = 0, lw = 4.5 } = {}) {
  const w = lw / s, rim = (a) => blob(a, -19, 20, 17, 4, 0.02, 10); return put(x, y, s, cut("M-82,-30C-60,-42 50,-42 78,-30C88,-22 86,-6 74,-2C40,3 -40,3 -76,-2C-90,-6 -92,-22 -82,-30Z", { f: M.vest, lw: w, in: tone("M-100,-14C-20,-4 40,-6 110,-16V20H-100Z", M.vestD) + line("M-70,-27C-20,-35 30,-35 66,-27", w * 0.8, M.vestL) + line("M-90,-19C-20,-12 40,-12 90,-20", w * 0.6) })
    + tone(rim(-22), E.white, 0.3) + tone(rim(26), E.white, 0.3) + line("M-32,-20q4,-10 12,-11M16,-20q4,-10 12,-11", w * 0.8, E.white) + line(rim(-22) + rim(26) + "M-4,-24q6,-6 12,0M46,-24L66,-40L92,-36", w * 1.5) + line(rim(-22) + rim(26) + "M46,-24L66,-40L92,-36", w * 0.5, M.brassL), rot);
}
export function salt({ x, y, s = 1, lw = 4 } = {}) { const w = lw / s; return put(x, y, s, cut("M-17,-4L-13,-44L13,-44L17,-4C8,2 -8,2 -17,-4Z", { f: M.cup, lw: w, in: tone("M4,-50L20,-50L20,6L0,6Z", M.cupD) }) + cut("M-14,-44C-12,-58 12,-58 14,-44Z", { f: M.steel, lw: w }) + `<path d="M-5,-50h.1M3,-52h.1M7,-48h.1" stroke="${INK}" stroke-width="${r1(w)}" stroke-linecap="round"/>`); }
export function kettle({ x, y, s = 1, t = 0, steam = 1, lw = 5 } = {}) {
  const w = lw / s, c = M.jack, l = M.jackL, d = M.jackD;
  return (steam ? steamAt(t, x - 98 * s, y - 116 * s, 300 * s, steam, 7) : "") + put(x, y, s,
    line("M-52,-128C-56,-196 56,-198 54,-128", w * 3.4) + line("M-52,-128C-56,-192 56,-194 54,-128", w * 1.7, M.woodL)
    + cut("M-58,-78C-84,-84 -84,-112 -106,-122L-92,-134C-68,-124 -62,-104 -40,-104Z", { f: c, lw: w, in: tone("M-60,-74L-108,-120L-100,-114C-80,-96 -70,-88 -50,-88Z", d) })
    + cut("M-76,-20C-82,-78 -56,-122 0,-124C56,-122 82,-78 76,-20C68,4 -68,4 -76,-20Z", { f: c, lw: w, in: tone("M30,-130C54,-80 46,-20 10,6L100,6L100,-130Z", d) + tone("M-58,-40C-66,-80 -44,-106 -22,-110C-40,-90 -48,-66 -46,-38Z", l) + tone("M-80,-22C-30,-10 30,-10 80,-22L80,8L-80,8Z", INK, 0.4) + flower(6, -62, 25, M.cup, M.yel, 0.4) + line("M-12,-38c8,-8 26,-8 36,2", w * 0.9, M.greenL) + tone("M44,-92l12,4l2,12l-10,-2z", INK, 0.8) })
    + cut("M-36,-120C-34,-138 34,-138 36,-120C20,-114 -20,-114 -36,-120Z", { f: l, lw: w }) + cut(blob(0, -142, 9, 9, 4), { f: M.wood, lw: w }));
}
export function jar({ x, y, s = 1, kind = 0, lw = 4 } = {}) {
  const w = lw / s, c = [mix(M.greenL, M.yel, 0.35), M.red, mix(M.yel, M.lampS, 0.4)][kind % 3], d = [M.green, M.redD, M.yelD][kind % 3];
  return put(x, y, s, cut("M-34,-6C-38,-50 -36,-74 -24,-84L24,-84C36,-74 38,-50 34,-6C20,1 -20,1 -34,-6Z", { f: mix(M.glassL, E.white, 0.3), lw: w, in: tone("M-40,-68C-10,-62 10,-62 40,-68L40,4L-40,4Z", c) + (kind === 0 ? line("M-20,-14q-6,-22 2,-40M-2,-12q6,-24 0,-42M18,-16q4,-18 -2,-36", w * 2.4, d) : `<g fill="${d}">${[[-18, -20], [2, -14], [20, -24], [-10, -42], [12, -46], [-24, -56]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9"/>`).join("")}</g>`) + tone("M-29,-70l7,1l1,46l-7,-2z", E.white, 0.75) }) + cut("M-27,-80L-28,-100C-10,-105 12,-105 28,-100L27,-80C10,-76 -10,-76 -27,-80Z", { f: kind === 1 ? M.cloth : M.steel, lw: w, in: tone("M4,-106L32,-106L32,-74L0,-74Z", kind === 1 ? M.clothD : M.steelD) + (kind === 1 ? line("M-20,-104v30M-8,-104v30M8,-104v30M20,-104v30", w, M.balc) : "") }));
}
export function radio({ x, y, s = 1, lw = 5, on = 0.6 } = {}) {
  const w = lw / s; return put(x, y, s, line("M60,-108L96,-196", w * 1.4) + cut("M-104,-4L-106,-96C-100,-116 100,-118 106,-96L104,-4C40,3 -40,3 -104,-4Z", { f: M.wood, lw: w, in: tone("M60,-120L112,-120L112,6L50,6C70,-40 72,-80 60,-120Z", M.woodD) + tone("M-100,-104C-40,-112 40,-112 90,-106L88,-98C30,-104 -40,-104 -98,-94Z", M.woodL) })
    + cut("M-92,-86L18,-88L18,-16L-90,-14Z", { f: M.clothD, lw: w * 0.7, in: line("M-80,-90V-10M-64,-90V-10M-48,-90V-10M-32,-90V-10M-16,-90V-10M0,-90V-10", w * 0.8, M.vestD, 0.6) }) + cut("M30,-88L94,-86L93,-60L30,-60Z", { f: mix(M.woodD, M.lampSL, on), lw: w * 0.7, in: line("M38,-74H88M54,-82V-66", w * 0.6, M.redD) }) + cut(blob(46, -34, 13, 13, 5), { f: M.cup, lw: w * 0.8 }) + cut(blob(78, -34, 13, 13, 6), { f: M.cup, lw: w * 0.8 }) + line("M46,-34l6,-8M78,-34l-8,-6", w * 0.8));
}
const leafD = (l, w) => `M0,0C${r1(l * 0.25)},${r1(-w)} ${r1(l * 0.7)},${r1(-w * 0.9)} ${r1(l)},0C${r1(l * 0.7)},${r1(w * 0.75)} ${r1(l * 0.25)},${r1(w * 0.8)} 0,0Z`;
export function leaf(x, y, l, w, a, lw, k = 0) { const c = [M.greenL, M.tile, mix(M.greenL, M.tileL, 0.6)][k % 3]; return put(x, y, 1, `<path d="${leafD(l, w)}" fill="${c}" stroke="${INK}" stroke-width="${r1(lw)}"/><path d="M${r1(l * 0.06)},0C${r1(l * 0.3)},${r1(w * 0.7)} ${r1(l * 0.7)},${r1(w * 0.62)} ${r1(l * 0.95)},0Z" fill="${M.green}" opacity=".7"/><path d="M0,0L${r1(l * 0.86)},0" stroke="${INK}" stroke-width="${r1(lw * 0.45)}" opacity=".7"/>`, a); }
// a pot plant; big = it has grown for forty years: vines = [[x, y], ...] in local px that it climbs along
export function pot({ x, y, s = 1, big = false, t = 0, lw = 4.5, vines = [] } = {}) {
  const w = lw / s, sw = Math.sin(t * 0.9 + x) * 1.2; let v = "";
  vines.forEach((pts, i) => { const d = B(pts, false); v += line(d, w * 1.5 + 2, INK) + line(d, w * 0.9, M.greenL); let c = 0;
    for (let q = 0; q < pts.length - 1; q++) { const [a, b] = [pts[q], pts[q + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(len / 52)), an = Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3; for (let e = 0; e < k; e++) { const u = (e + 0.5) / k, sd = i * 31 + q * 7 + e, side = c++ % 2 ? 1 : -1; v += leaf(lerp(a[0], b[0], u), lerp(a[1], b[1], u), 54 + 26 * hash(sd), 24 + 9 * hash(sd + 1), an + side * (62 + 24 * j(sd + 2)) + sw * (1 + q * 0.4), w * 0.75, sd); } } });
  const L = big ? [[-150, 90], [-120, 110], [-60, 100], [-95, 130], [-30, 84], [-172, 66]] : [[-150, 56], [-112, 70], [-62, 66], [-88, 84], [-30, 52]];
  return put(x, y, s, v + L.map(([a, l], i) => leaf(j(i + 3) * 10, -58, l, l * 0.3, a + sw, w * 0.8, i)).join("") + cut("M-40,-60L40,-62L31,-3C12,2 -12,2 -30,-3Z", { f: M.balc, lw: w, in: tone("M10,-70C18,-40 12,-10 4,6L50,6L50,-70Z", M.balcD) + tone("M-34,-52l8,0l4,40l-7,0z", M.lampS, 0.6) }) + cut("M-45,-68C-20,-74 20,-74 45,-68L43,-52C16,-47 -16,-47 -43,-52Z", { f: M.balc, lw: w, in: tone("M8,-76L50,-76L50,-44L2,-44Z", M.balcD) }));
}
// ---------------------------------------------------------------- hanging
export function lamp({ x, y, s = 1, on = 1, top = 0, lw = 6 } = {}) {
  const w = lw / s, c = mix(M.balcD, M.lampS, 0.35 + 0.65 * on), sh = mix(M.woodD, M.balc, 0.3 + 0.5 * on), li = mix(M.lampS, M.lampSL, 0.65 * on), h = (y - top) / s - 122;
  return put(x, y, s, line(`M2,${r1(-122 - h)}C-3,${r1(-122 - h * 0.6)} 4,${r1(-122 - h * 0.3)} 0,-120`, w * 1.1) + cut("M-20,-96L-15,-126C-6,-132 6,-132 15,-126L20,-96Z", { f: M.brass, lw: w, in: tone("M2,-134L26,-134L26,-90L0,-90Z", M.brassD) })
    + tone("M-124,-6C-80,16 80,16 124,-6L112,12C60,30 -60,30 -112,12Z", mix(M.woodD, M.lampSL, on)) + cut(blob(0, 14, 24, 22, 3), { f: mix(M.cupD, M.lampSL, on), lw: w * 0.8 })
    + cut("M-134,-2C-128,-64 -72,-100 0,-102C72,-100 128,-64 134,-2C70,18 -70,18 -134,-2Z", { f: c, lw: w, in: tone("M40,-104C80,-70 88,-20 74,20L150,20L150,-104Z", sh) + tone("M-140,-20C-70,0 70,0 140,-20L140,20L-140,20Z", li, 0.9) + tone("M-104,-34C-94,-64 -62,-84 -30,-90C-60,-70 -78,-50 -84,-28Z", li, 0.85) + line("M-66,-94C-86,-60 -92,-20 -92,20M66,-94C86,-60 92,-20 92,20M0,-104V20", w * 0.5, INK, 0.5) })
    + line(Array.from({ length: 21 }, (_, i) => { const u = i / 20 * 2 - 1; return `M${r1(u * 132)},${r1(13 - 14 * u * u)}l${r1(j(i) * 3)},${r1(17 + 5 * hash(i))}`; }).join(""), w * 0.8, mix(M.balcD, M.brassL, on)));
}
export function calendar({ x, y, s = 1, lw = 4, rot = 1.5 } = {}) {
  const w = lw / s; let g = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) if (r * 7 + c > 1 && r * 7 + c < 26) g += `M${r1(-42 + c * 14 + j(r * 9 + c))},${r1(100 + r * 15)}h6`;
  return put(x, y, s, line("M-20,14L0,0L20,14", w * 0.7) + cut(R(-58, 12, 58, 164, { seed: 5, r: 3 }), { f: M.clothL, lw: w, in: tone("M-60,10H60V86H-60Z", M.jackL) + tone("M-60,64L-24,34L0,58L22,28L60,66V88H-60Z", E.white) + tone("M-24,34L0,58L22,28L34,42L18,60L4,72L-14,60Z", M.jack, 0.55) + tone("M-60,74C-20,66 20,72 60,78V88H-60Z", M.green) + tone("M34,10H60V170H46Z", INK, 0.13) }) + line("M-57,87H57", w * 0.6) + line(g, w * 1.1, M.trou) + cut("M-60,8L60,6L60,20L-60,22Z", { f: M.balc, lw: w * 0.8 }) + line("M-46,96l12,10M-34,96l-12,10M-32,96l12,10M-20,96l-12,10M-18,96l12,10M-6,96l-12,10", w * 0.8, M.balc), rot);
}
// Tomek's picture: a house, a sun, four people and a sledge; no letters
export function drawing({ x, y, s = 1, rot = -3, lw = 3.5, faded = 0 } = {}) {
  const w = lw / s, c = (a) => mix(a, M.clothD, faded * 0.5), man = (a, b, h, f) => line(`M${a},${b - h * 0.62}V${b - h * 0.24}M${a},${b - h * 0.24}l-6,${h * 0.24}M${a},${b - h * 0.24}l6,${h * 0.24}M${a - 11},${b - h * 0.42}L${a + 11},${b - h * 0.48}`, 3.4, c(f)) + `<circle cx="${a}" cy="${r1(b - h * 0.8)}" r="${r1(h * 0.18)}" fill="${c(M.skinL)}" stroke="${c(f)}" stroke-width="2.6"/>`;
  return put(x, y, s, cut(R(-78, 0, 78, 112, { seed: 8, r: 2, amp: 2.4 }), { f: mix(E.white, M.clothL, 0.4 + faded * 0.5), lw: w, in: `<circle cx="54" cy="24" r="12" fill="${c(M.yel)}"/>` + line("M54,5v-6M35,24h-6M41,11l-5,-5M41,37l-5,5M56,43v6", 3, c(M.yel)) + line("M-66,92V48L-42,26L-18,48V92M-52,92V70h14V92M-60,56h9v9h-9z", 3.6, c(M.balc)) + line("M-78,93C-30,88 30,96 78,90", 4, c(M.jackL)) + man(2, 92, 46, M.jack) + man(20, 92, 40, M.greenL) + man(37, 92, 30, M.stripeB) + man(56, 92, 43, M.vest) + line("M62,102h-34q-8,0 -6,-6", 3, c(M.woodD)) }) + tone("M-86,-6l26,-6l3,13l-26,6z", M.cloth, 0.85) + tone("M60,-10l26,6l-3,13l-26,-6z", M.cloth, 0.85), rot);
}
// a string of drying mushrooms from (x, y) to (x + w, y + drop)
export function mushrooms({ x, y, w = 260, s = 1, sag = 50, drop = 0, t = 0, lw = 4, seed = 2 } = {}) {
  const N = Math.max(3, Math.round(w / (38 * s))), at = (u) => [x + w * u, y + drop * u + 4 * sag * u * (1 - u)]; let o = line(`M${r1(x)},${r1(y)}Q${r1(x + w / 2)},${r1(y + drop / 2 + 2 * sag)} ${r1(x + w)},${r1(y + drop)}`, lw * 0.55, M.woodD);
  for (let i = 1; i < N; i++) { const [a, b] = at(i / N), h = hash(seed + i), c = mix(M.woodL, M.clothL, 0.25 + 0.45 * h); o += put(a, b, s * (0.8 + 0.4 * h), cut("M-6,2C-7,14 -5,22 -8,30C-2,34 6,34 9,30C6,20 7,10 7,2Z", { f: M.clothL, lw: lw / s, nib: false }) + cut("M-23,4C-24,-14 -10,-22 1,-22C14,-22 25,-12 23,4C12,9 -12,9 -23,4Z", { f: c, lw: lw / s, in: tone("M4,-24C14,-10 12,0 6,10L28,10L28,-24Z", M.wood, 0.8) }), j(seed + i * 3) * 24 + Math.sin(t * 1.1 + i) * 1.2); }
  return o;
}
export function garlic({ x, y, s = 1, t = 0, lw = 4 } = {}) {
  const w = lw / s; let o = line("M0,0C-4,30 4,60 0,170", w * 2.6) + line("M0,0C-4,30 4,60 0,170", w * 1.3, M.clothD);
  for (let i = 0; i < 6; i++) o += put((i % 2 ? 1 : -1) * 15, 44 + i * 23, 1, cut("M0,-24C4,-12 20,-6 18,8C16,20 -16,20 -18,8C-20,-6 -4,-12 0,-24Z", { f: M.clothL, lw: w, in: tone("M3,-24C10,0 8,10 2,20L24,20L24,-24Z", M.cupD) + line("M-7,-6C-11,4 -9,12 -6,16", w * 0.5, M.balcD, 0.7) }), i % 2 ? -28 : 28);
  return put(x, y, s, o + line("M-14,6Q0,-6 14,6", w * 1.2, M.balc), Math.sin(t * 0.8) * 0.8);
}
// a framed photograph; the faces are too small and faded to read
export function photo({ x, y, w = 120, h = 150, kind = 0, rot = 0, lw = 4.5 } = {}) {
  const f = mix(M.clothD, M.woodL, 0.3), d = mix(M.woodD, M.vestD, 0.5), l = mix(M.clothL, M.woodL, 0.15), fig = (a, b, k, c, hat) => tone(`M${r1(a - 17 * k)},${b + 60}C${r1(a - 19 * k)},${r1(b + 14 * k)} ${r1(a - 9 * k)},${r1(b + 10 * k)} ${a},${r1(b + 9 * k)}C${r1(a + 9 * k)},${r1(b + 10 * k)} ${r1(a + 19 * k)},${r1(b + 14 * k)} ${r1(a + 17 * k)},${b + 60}Z`, c) + tone(blob(a, b, 8 * k, 10 * k, a + 3, 0.03, 8), l) + tone(blob(a, b - 5 * k, 9 * k, 6 * k, a + 9, 0.05, 8), hat);
  const cy = h * 0.42, sc = Math.min(w, h) / 120;
  const inside = [() => fig(-w * 0.17, cy, 1.5 * sc, d, d) + fig(w * 0.17, cy + 4, 1.45 * sc, mix(f, l, 0.6), M.vestD), () => fig(0, cy, 1.9 * sc, mix(d, f, 0.3), M.hairGS), () => fig(-w * 0.26, cy, 1.1 * sc, d, d) + fig(0, cy - 5, 1.2 * sc, mix(d, f, 0.4), M.vestD) + fig(w * 0.26, cy, 1.1 * sc, mix(f, l, 0.4), d) + fig(w * 0.08, cy + 24 * sc, 0.8 * sc, l, d)][kind % 3]();
  return put(x, y, 1, line(`M${r1(-w * 0.2)},10L0,0L${r1(w * 0.2)},10`, lw * 0.6) + tone(R(-w / 2 + 9, 18, w / 2 + 12, h + 20, { seed: 2 }), M.paperD, 0.75) + cut(R(-w / 2, 8, w / 2, h + 8, { seed: x + kind, r: 4 }), { f: [M.wood, M.brass, M.woodD][kind % 3], lw }) + cut(R(-w / 2 + 12, 20, w / 2 - 12, h - 4, { seed: x + 4, r: 2 }), { f, lw: lw * 0.6, nib: false, in: inside + tone(`M${r1(w * 0.1)},0L${r1(w * 0.3)},0L${r1(-w * 0.1)},${h}L${r1(-w * 0.3)},${h}Z`, E.white, 0.2) }), rot);
}
// ---------------------------------------------------------------- the hall
export function coat({ x, y, s = 1, kind = "father", sway = 0, lw = 5 } = {}) {
  const w = lw / s, K = { lena: [M.green, M.greenD, M.greenL, 1], father: [M.vest, M.vestD, M.vestL, 1.12], tomek: [M.jack, M.jackD, M.jackL, 0.68], grandpa: [M.trou, M.trouD, mix(M.trou, M.jackL, 0.35), 1.08] }[kind], [c, d, l, z] = K, q = sway / 1;
  const o = line("M0,-4C-10,8 -8,20 0,26", w * 1.4) + cut(`M44,46C82,70 88,170 ${r1(92 + q * 0.6)},276C${r1(80 + q * 0.6)},290 ${r1(60 + q * 0.6)},288 ${r1(52 + q * 0.6)},276C54,190 40,120 30,80Z`, { f: d, lw: w })
    + cut(`M-26,26C-60,34 -78,60 -82,110C-88,220 ${r1(-94 + q)},330 ${r1(-98 + q)},440C${r1(-50 + q)},458 ${r1(50 + q)},456 ${r1(88 + q)},436C82,320 80,200 74,108C70,60 52,34 26,26C10,38 -10,38 -26,26Z`, { f: c, lw: w, in: tone(`M22,20C50,120 40,300 ${r1(30 + q)},470L120,470L120,20Z`, d) + tone(`M-70,90C-60,60 -48,50 -34,46C-48,120 -56,260 ${r1(-66 + q)},400L${r1(-84 + q)},400C-80,300 -78,180 -70,90Z`, l, 0.8) + line(`M6,60C10,180 8,320 ${r1(4 + q)},450`, w * 0.9) + line("M-44,150C-36,210 -40,260 -46,300M52,170C48,230 54,300 58,350", w * 0.55, INK, 0.55) + line("M34,300l32,-6l2,12l-32,6zM-62,304l34,2l0,12l-35,-2z", w * 0.8) })
    + cut(`M-46,48C-84,72 -92,170 ${r1(-98 + q * 0.6)},280C${r1(-88 + q * 0.6)},296 ${r1(-66 + q * 0.6)},296 ${r1(-56 + q * 0.6)},284C-52,200 -40,130 -30,84Z`, { f: c, lw: w, in: tone("M-60,90C-64,170 -70,230 -72,300L-30,300L-20,80Z", d, 0.75) }) + cut("M-34,22C-48,40 -40,66 -20,80C-6,66 0,52 4,38C10,54 18,68 30,78C46,62 48,38 34,22C14,34 -14,34 -34,22Z", { f: l, lw: w, in: tone("M4,20L60,20L50,90L6,60Z", d, 0.6) }) + `<g fill="${M.brassD}" stroke="${INK}" stroke-width="${r1(w * 0.6)}"><circle cx="-8" cy="128" r="7"/><circle cx="-8" cy="192" r="7"/><circle cx="-9" cy="256" r="7"/></g>`;
  const extra = kind === "lena" ? cut("M-46,34C-52,-10 -30,-40 2,-42C36,-40 54,-10 46,32C20,46 -20,46 -46,34Z", { f: M.red, lw: w, in: tone("M14,-46C34,-10 28,20 18,48L64,48L64,-46Z", M.redD) + tone("M-36,6C-36,-14 -22,-30 -8,-34C-20,-16 -24,-4 -24,8Z", M.redL) + line("M-22,-28C-26,-6 -26,8 -26,16M0,-38V14M22,-30C26,-8 26,4 26,14", w * 0.5, M.redD) }) + cut("M-50,14C-20,26 22,26 50,12L48,40C20,52 -20,52 -48,42Z", { f: M.red, lw: w, in: tone("M10,0L60,0L60,60L4,60Z", M.redD) + line("M-34,22v24M-20,25v24M-6,26v24M8,26v24M22,24v24M36,20v24", w * 0.6, M.redD) }) : kind === "tomek" ? cut("M-46,40C-20,54 20,54 46,40C54,56 50,68 40,72C44,120 40,150 44,186L14,188C16,150 10,110 12,82C-10,86 -34,78 -44,66Z", { f: M.stripeB, lw: w, in: line("M8,100l36,-2M8,124l36,-2M8,148l36,-2M8,172l36,-2M-26,46l-4,30M0,50l0,30M24,48l4,24", w * 1.4, M.stripeA) }) : "";
  return put(x, y, s * z, o + extra);
}
export function boots({ x, y, s = 1, kind = 0, lw = 4.5 } = {}) {
  const w = lw / s, b = (dx, f) => put(dx, 0, 1, cut("M-24,-96C-8,-90 12,-90 24,-96L26,-42C46,-34 64,-26 62,-4C30,3 -10,3 -26,-2C-30,-30 -26,-60 -24,-96Z", { f: kind ? M.jackD : M.boot, lw: w, in: tone("M10,-100L70,-100L70,8L-30,8L-30,-14C10,-14 14,-60 10,-100Z", kind ? M.trouD : M.bootD) + tone("M-20,-86l9,2l-2,48l-8,0z", kind ? M.jackL : M.vestL, 0.7) + tone("M-30,-8L70,-10L70,8L-30,8Z", INK, 0.7) }), f);
  return put(x, y, s, b(-34, -2) + b(22, 3) + tone("M-10,6C10,-2 50,0 60,6C40,12 10,12 -10,6Z", M.snow, 0.5));
}
export function sledge({ x, y, s = 1, rot = 4, lw = 5 } = {}) {
  const w = lw / s, run = (a) => cut(`M${a - 8},300C${a - 11},180 ${a - 10},90 ${a - 8},40C${a - 6},6 ${a + 6},-14 ${a + 22},-12C${a + 34},-10 ${a + 32},8 ${a + 20},8C${a + 10},10 ${a + 9},26 ${a + 9},44C${a + 10},120 ${a + 10},200 ${a + 8},300Z`, { f: M.steel, lw: w, in: tone(`M${a},-20H${a + 40}V310H${a}Z`, M.steelD) });
  let o = line("M-40,10C-50,-40 40,-40 48,6", w * 1.6, M.vestL) + run(-48) + run(40);
  [40, 92, 144, 196, 248].forEach((yy, i) => { o += cut(P([[-62, yy + j(i) * 3], [66, yy + j(i + 4) * 3], [66, yy + 36], [-62, yy + 36 + j(i + 7) * 2]], { seed: i + 3, r: 4 }), { f: i === 3 ? M.balc : M.wood, lw: w, in: tone(`M-70,${yy + 22}H80V${yy + 44}H-70Z`, i === 3 ? M.balcD : M.woodD) + line(`M-50,${yy + 10}q40,4 84,-1`, w * 0.5, M.woodL) }) + `<path d="M-46,${yy + 15}h.1M50,${yy + 15}h.1" stroke="${INK}" stroke-width="${r1(w * 1.3)}" stroke-linecap="round"/>`; });
  return put(x, y, s, o, rot);
}
// the back of a kitchen chair; mended = one slat is held with string
export function chair({ x, y, s = 1, mended = false, lw = 5, h = 420 } = {}) {
  const w = lw / s, H = -h, post = (a, b) => cut(P([[a, H + 14], [a + 20, H + 12], [b + 20, 0], [b, 0]], { seed: a, r: 7 }), { f: M.wood, lw: w, in: tone(`M${a + 11},${H}H${a + 40}V10H${b + 11}Z`, M.woodD) + tone(`M${a + 2},${H + 20}h5v160h-5z`, M.woodL) });
  const bar = (yy, hh, k) => cut(`M-78,${yy}C-40,${yy - 14} 40,${yy - 14} 80,${yy}L78,${yy + hh}C40,${yy + hh - 12} -40,${yy + hh - 12} -76,${yy + hh}Z`, { f: M.wood, lw: w, in: tone(`M-90,${yy + hh * 0.5}C-40,${yy + hh * 0.34} 40,${yy + hh * 0.34} 90,${yy + hh * 0.5}V${yy + hh + 9}H-90Z`, M.woodD, 0.9) + line(`M-60,${yy + 4}C-30,${yy - 6} 20,${yy - 7} 50,${yy}`, w * 0.8, M.woodL) });
  return put(x, y, s, bar(H + 28, 46) + bar(H + 116, 30) + (mended ? line(`M14,${H + 104}L22,${H + 142}M22,${H + 103}L13,${H + 142}M29,${H + 104}L21,${H + 143}M8,${H + 108}L32,${H + 138}`, w * 1.5) + line(`M14,${H + 104}L22,${H + 142}M22,${H + 103}L13,${H + 142}M29,${H + 104}L21,${H + 143}M8,${H + 108}L32,${H + 138}`, w * 0.7, M.clothL) : "") + bar(H + 200, 22) + post(-92, -88) + post(74, 70));
}
export function frame({ x = 215, w = 60, y0 = -20, y1 = 1940, lw = 7 } = {}) {
  const a = x - w / 2, b = x + w / 2, c = mix(M.door, M.doorD, 0.45);
  const svg = cut(P([[a, y0], [b, y0], [b + 2, y1], [a - 2, y1]], { seed: 6, r: 2, amp: 5 }), { f: c, lw, in: tone(`M${a - 9},${y0}H${r1(a + w * 0.36)}L${r1(a + w * 0.3)},${y1}H${a - 9}Z`, mix(M.doorD, INK, 0.45)) + tone(`M${r1(b - w * 0.24)},${y0}H${b + 9}V${y1}H${r1(b - w * 0.2)}Z`, M.doorL, 0.8) + line(`M${r1(a + w * 0.5)},${y0}C${r1(a + w * 0.54)},600 ${r1(a + w * 0.46)},1200 ${r1(a + w * 0.52)},${y1}`, lw * 0.45, INK, 0.7) + line(`M${r1(a + w * 0.66)},1120l${r1(w * 0.2)},3M${r1(a + w * 0.64)},1185l${r1(w * 0.22)},2M${r1(a + w * 0.67)},1262l${r1(w * 0.18)},3M${r1(a + w * 0.65)},1318l${r1(w * 0.2)},1`, lw * 0.6, M.vestD) + tone(`M${r1(a + w * 0.6)},640l12,18l-4,34l-10,-12z`, M.doorL) });
  return { svg, at: { edge: a, right: b } };
}
// ---------------------------------------------------------------- THE TIN
export function tin({ x = 520, y = 1330, w = 420, lid = 1, key = null, t = 0, lw = 6 } = {}) {
  const k = w / 420, d = 150, D = 246, bh = 168, hw = 210, yb = -d / 2, yf = d / 2, a = clamp(lid) * 1.86, fy = yb + d * Math.cos(a) - D * 0.86 * Math.sin(a), fw = hw * (1.02 + 0.05 * Math.cos(a)), lwk = lw / k;
  const c = M.jack, cd = M.jackD, cl = M.jackL, worn = M.steel, fl = [M.cup, M.yel, M.balc, M.greenL];
  const rose = (px, py, r, i) => flower(px, py, r, mix(fl[i % 3], c, 0.18), i % 3 === 1 ? M.balc : M.yel, i) + line(`M${px - r},${py + r * 0.8}q${r * 0.5},${r * 0.6} ${r * 1.3},${r * 0.5}`, 4, mix(M.greenL, c, 0.2));
  const mouth = (g) => P([[-hw + 6 + g, yb + g], [hw - 6 - g, yb + g], [hw - g, yf - g], [-hw + g, yf - g]], { r: 34, amp: 2, seed: 3 });
  // the lid: outside seen while it is nearly shut, inside once it stands up
  const shut = fy > yb, L4 = [[-hw + 2, yb], [hw - 2, yb], [fw, fy], [-fw, fy]], sk = 30 * Math.max(0, Math.cos(a)) + 7, ld = P(L4, { r: 26, amp: 3, seed: 4 }), sq = Math.abs(fy - yb) / d, my = (fy + yb) / 2;
  const lidOut = shut ? cut(`M${r1(-fw)},${r1(fy - 12 * sq)}C${r1(-fw)},${r1(fy + 6)} ${r1(-fw + 14)},${r1(fy + 8)} ${r1(-fw + 32)},${r1(fy + 6)}L${r1(fw - 32)},${r1(fy + 6)}C${r1(fw - 14)},${r1(fy + 8)} ${r1(fw)},${r1(fy + 6)} ${r1(fw)},${r1(fy - 12 * sq)}L${r1(fw + 1)},${r1(fy + sk)}C${r1(fw - 60)},${r1(fy + sk + 9)} ${r1(-fw + 60)},${r1(fy + sk + 9)} ${r1(-fw - 1)},${r1(fy + sk)}Z`, { f: cd, lw: lwk, in: line(`M${r1(-fw + 4)},${r1(fy + sk - 5)}C-60,${r1(fy + sk + 3)} 60,${r1(fy + sk + 3)} ${r1(fw - 4)},${r1(fy + sk - 5)}`, 4, M.brass) + tone(`M${r1(fw * 0.4)},${r1(fy - 20)}H${fw + 20}V${r1(fy + 60)}H${r1(fw * 0.34)}Z`, INK, 0.3) })
    + cut(ld, { f: c, lw: lwk, in: `<g transform="translate(0 ${r1(my)}) scale(1 ${r1(Math.max(0.1, sq))})">` + tone("M70,-90C110,-40 100,30 60,90L240,90L240,-90Z", cd, 0.8) + rose(-104, -14, 36, 0) + rose(-24, 14, 42, 1) + rose(66, -18, 34, 2) + rose(140, 18, 26, 3) + tone("M-10,-40C30,-52 70,-30 62,-6C40,14 0,6 -14,-12Z", worn, 0.75) + tone("M-196,-60L-60,-66L-120,-52L-186,-34Z", cl, 0.8) + line("M-178,-58C-60,-66 60,-66 178,-58M-184,54C-60,64 60,64 184,54", 4, M.brass) + "</g>" }) : "";
  const lidIn = !shut ? cut(ld, { f: M.steel, lw: lwk, in: tone(`M${r1(-fw - 9)},${r1(fy - 9)}H${r1(-fw * 0.3)}C${r1(-fw * 0.5)},${r1(my)} ${r1(-fw * 0.4)},${yb} ${r1(-fw * 0.2)},${yb + 9}H${r1(-fw - 9)}Z`, M.steelL, 0.8) + tone(`M${r1(fw * 0.35)},${r1(fy - 9)}H${r1(fw + 20)}V${yb + 9}H${r1(fw * 0.2)}C${r1(fw * 0.45)},${r1(my)} ${r1(fw * 0.4)},${r1(fy + 30)} ${r1(fw * 0.35)},${r1(fy - 9)}Z`, M.steelD) + tone(blob(-90, lerp(fy, yb, 0.62), 44, 20 * sq, 9, 0.2), M.brassD, 0.5) + tone(blob(120, lerp(fy, yb, 0.3), 26, 14 * sq, 5, 0.2), M.brassD, 0.5) }) + line(P([[-hw + 22, lerp(yb, fy, 0.12)], [hw - 22, lerp(yb, fy, 0.12)], [fw - 20, lerp(yb, fy, 0.88)], [-fw + 20, lerp(yb, fy, 0.88)]], { r: 18, seed: 8 }), lwk * 0.5, INK, 0.7) + line(P([[-fw + 26, fy + 6], [fw - 26, fy + 6]], { open: true, seed: 2 }), lwk * 0.8, M.brassL) : "";
  const inside = tone("M-240,14C-150,64 150,64 240,10V90H-240Z", M.jackD) + tone("M-150,-20C-90,-44 40,-46 110,-26C150,-6 120,40 60,54C-40,62 -140,46 -164,16Z", M.balc) + tone("M-120,-14C-60,-34 20,-34 60,-22C20,-10 -60,0 -110,8Z", mix(M.balc, M.lampS, 0.5), 0.8) + line("M-130,20C-60,0 30,8 96,-10M-60,50C-10,34 60,34 110,16", 4, M.balcD, 0.8);
  const body = `M${-hw},${yf - 34}C${-hw + 2},${yf - 6} ${-hw + 20},${yf + 2} ${-hw + 44},${yf + 2}L${hw - 44},${yf + 2}C${hw - 20},${yf + 2} ${hw - 2},${yf - 6} ${hw},${yf - 34}L${hw - 5},${yf + bh - 26}C${hw - 12},${yf + bh - 6} ${hw - 40},${yf + bh} ${hw - 60},${yf + bh}C60,${yf + bh + 6} 30,${yf + bh - 5} -20,${yf + bh + 1}L${-hw + 54},${yf + bh}C${-hw + 30},${yf + bh} ${-hw + 8},${yf + bh - 8} ${-hw + 5},${yf + bh - 28}Z`;
  const kx = 6, ky = yf + 66, back = put(x, y, k, lidIn + cut(mouth(0), { f: INK, lw: lwk, in: inside }) + line(mouth(5), 5, M.steelL, 0.8));
  const lock = cut("M-24,-30C-8,-35 14,-35 28,-29L26,16C16,32 -8,33 -22,18Z", { f: M.brass, lw: lwk * 0.8, in: tone("M6,-40H40V40H0Z", M.brassD) + line("M-14,-22l8,-3", 4, M.brassL) }) + tone("M-3,-12a7,7 0 1 1 8,0l3,20h-13z", INK);
  const kk = key == null ? "" : put(0, -10, 1, line("M4,4C14,30 -10,52 2,84C6,94 14,88 10,78", 6, INK) + line("M4,4C14,30 -10,52 2,84C6,94 14,88 10,78", 3, M.red) + put(0, 0, 1, cut("M-7,-10H7V26H-7Z", { f: M.brassD, lw: lwk * 0.6 }) + `<path d="M0,20C-26,16 -36,34 -28,50C-20,62 -6,60 0,50C6,60 20,62 28,50C36,34 26,16 0,20ZM-14,32C-6,30 -6,46 -13,46C-20,44 -20,34 -14,32ZM14,32C20,34 20,44 13,46C6,46 6,30 14,32Z" fill="${M.brassL}" fill-rule="evenodd" stroke="${INK}" stroke-width="${r1(lwk * 0.6)}"/>`, clamp(key) * 90));
  const front = put(x, y, k, tone(`M-216,${yf + bh - 12}C-100,${yf + bh + 26} 120,${yf + bh + 28} 262,${yf + bh - 4}C230,${yf + bh - 30} -200,${yf + bh - 30} -216,${yf + bh - 12}Z`, INK, 0.35) + cut(body, { f: c, lw: lwk, in: tone(`M96,${yf - 50}C130,${yf + 40} 120,${yf + 120} 70,${yf + 200}H260V${yf - 50}Z`, cd) + tone(`M-240,${yf + bh - 34}C-60,${yf + bh - 12} 80,${yf + bh - 14} 240,${yf + bh - 40}V${yf + bh + 20}H-240Z`, cd, 0.8) + tone(`M-198,${yf - 10}L-176,${yf + 4}L-172,${yf + bh - 40}L-194,${yf + bh - 50}Z`, cl) + rose(-140, yf + 70, 34, 1) + rose(-78, yf + 104, 28, 0) + rose(-64, yf + 46, 24, 2) + rose(104, yf + 62, 34, 2) + rose(160, yf + 108, 26, 0) + rose(74, yf + 118, 20, 1) + tone(blob(-104, yf + 88, 30, 18, 4, 0.25, 9), worn, 0.85) + tone(blob(142, yf + 74, 24, 28, 7, 0.25, 9), M.steelD, 0.85) + tone(`M30,${yf + bh + 8}C36,${yf + bh - 30} 66,${yf + bh - 34} 92,${yf + bh + 8}Z`, INK, 0.45) + line(`M34,${yf + bh - 8}C44,${yf + bh - 32} 66,${yf + bh - 32} 82,${yf + bh - 12}`, 4, cl) + tone(`M-120,${yf + bh - 24}l30,-8l22,10l-34,14z`, M.brassD, 0.7) }) + line(`M${-hw + 14},${yf + 14}C-90,${yf + 24} 90,${yf + 24} ${hw - 14},${yf + 14}`, 5, M.brass) + put(kx, ky, 1, lock) + lidOut + put(kx, ky, 1, (shut && sk > 24 ? cut("M-14,-46H17L14,-14C6,-8 -6,-8 -12,-14Z", { f: M.brass, lw: lwk * 0.7, in: tone("M4,-50H30V0H2Z", M.brassD) }) : "") + kk));
  return { back, front, at: { in: [x, y - 4 * k], key: [x + kx * k, y + (ky - 10) * k], lid: [x, y + fy * k], foot: y + (yf + bh) * k } };
}

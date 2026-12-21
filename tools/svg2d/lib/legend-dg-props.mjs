// The Doppelgaenger: THE HAND PROPS (S2, 21 Dec 2026): spoon, folk bowl, bread + knife, blue milk jug, basket of logs, match + matchbox, brass candle holder, a child's snow boot.
// ============================== USAGE ==============================
//   import * as DP from "./legend-dg-props.mjs";     LD.resetIds() + LD.mood(lit) first. Colours only from LD.M (the room ones follow the candles, so a prop at mood 1 is dim like its room).
//   Every prop:  DP.<name>({ x, y, k, ang = 0, flip = false, ...own keys }) -> { svg, at, size }   (also DP.draw(kind, o), DP.SIZE, DP.KINDS)
//   x, y = screen px of the prop's ORIGIN (= its hold point unless said); k = px per CM (a hand at k px per hh holds things at k = hh / 28.5 * 28.5/28.5: for Klara hh 28.5 cm so k = her k / 28.5; close-ups up to 1.3 x bigger);
//   ang = deg clockwise about the origin; flip mirrors left-right first.  at = named screen points { x, y } that follow x, y, k, ang, flip.  Rich folk pattern as the keys (hearts, fir sprigs, little flowers) when k >= 4.
//   spoon({})             wooden spoon 17 cm, carved handle with a heart, a hole at the end. ORIGIN = the grip (middle of the handle, 2 cm above the bowl).  Handle up (-y), bowl down. at: grip, bowl (centre of the scoop), tip, end, hand (= grip).
//   bowl({ fill 0..1, tilt .3 })   folk bowl 14 cm wide, 5.8 high: cream, a red zigzag band, hearts, a foot ring. ORIGIN = centre of the base. fill = how full of porridge (0..1; the spoon dips at at.inside). at: rim, rimF, rimB, inside, handL, handR (the two sides of the rim, 2 hands), base.
//   bread({ cut 0..1, knife true, board true })   round loaf 21 x 9 cm, three slashes, flour, on a trencher 30 cm. ORIGIN = the loaf's base centre (on the board top). cut = knife progress: 0 the blade rests on the crust at the right end, .78 it is through, .78..1 the slice
//                         (2.6 cm) falls away. knife false = the loaf alone, board false = no board. at: knifeGrip (WHERE THE HAND GOES at this u), blade, slice, top, base, loaf.
//   knife({})             a table knife 21 cm: horn handle, steel blade 12 cm, blade DOWN (+y). ORIGIN = the grip (middle of the handle). at: grip, tip, edge.
//   jug({ pour 0..1, to })  blue milk jug 22 cm tall, folk cream hearts and flowers. ORIGIN = the grip (middle of the handle, right side, at mid height); spout on the left. pour tips it about the grip up to 60 deg counter-clockwise (the
//                         spout leads; the extra tilt is added to ang) and from tilt 22 deg a milk stream falls SCREEN-straight down from the spout: pour 0..1 = tilt eased over the first .65, the stream over the rest; to = screen y where it hits (default 26 cm).
//                         at: grip, spout (the real lip after the tilt), mouth, top, base, belly, stream (its end).
//   basket({ snow 0..1, logs 5 })  wicker basket 27 cm wide, 29 high, with five split logs standing in it (round pale tops, bark), the whole 42 cm tall; snow = a cap on the logs and a lump on the rim. ORIGIN = base centre (on the ground).
//                         at: base, rim, top, handL, handR (the two side loops: carry grips), logTop.
//   matchbox({ open 0..1 })  box 5.4 x 3.6 cm, cream with a red band and a fir; the tray slides out 3 cm with six match heads. ORIGIN = its centre. at: centre, tray, strike (the striking strip), heads.
//   match({ lit 0..1, burn 0..1, t })  a wooden match 4.4 cm, red-brown head, upright. ORIGIN = the middle of the stick (the fingers). lit = flame size (0 = dark), burn = how far the char has crept down. at: head, tip, flame, grip.  DP.flame({ x, y, k, lit, t, lean }) = the bare flame.
//   candle({ lit 0..1, t, wind, burn 0..1 })  brass dish candlestick: ring handle, punched flowers, a red candle 12 cm that burns down (burn), flame that flickers. ORIGIN = the middle of the ring (thumb / finger hold). The dish is 6 cm to the right (flip: left).
//                         at: grip, flame (the tip of the flame), wick, dish, top, base.
//   shoe({ snow 0..1, hang 0..1 })  a child's leather ankle boot 18 cm long, 14 high, laces, a stitched toe cap, a pull loop. Toe points RIGHT (flip: left). ORIGIN = centre of the sole's underside. snow = a crust on the toe + welt, clods at the heel (0 = dry).
//                         hang 1 = the sole is a finger (0.10 hh) above where it should touch: only a flat lift of 2.9 cm, still drawn from the same origin (the double's boots; no shadow is drawn here either way). at: toe, heel, sole, collar, pull, laces.
// Deterministic: seeds only. Each prop is a few KB: bowl 2, jug 5, basket 7, bread 4, boot 4.
import * as LD from "./legend-dg-look.mjs";
const { M, E, INK, hash, mix, clamp, lerp } = LD;
const r1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, j = (s, a = 1) => (hash(s) * 2 - 1) * a;
// ---- local cm (x right, y DOWN) -> screen px. T("M0,0 C1,2 ...") maps every "x,y" pair (only M L C Q Z: no arcs, no H V).
export function loc({ x = 0, y = 0, k = 1, ang = 0, flip = false } = {}) {
  const c = Math.cos(ang * D2R) * k, s = Math.sin(ang * D2R) * k, m = flip ? -1 : 1, P = (u, v) => [x + u * m * c - v * s, y + u * m * s + v * c];
  const T = (d) => d.replace(/(-?[\d.]+)\s*,\s*(-?[\d.]+)/g, (_, a, b) => { const p = P(+a, +b); return `${r1(p[0])},${r1(p[1])}`; });
  const at = (u, v) => { const p = P(u, v); return { x: r1(p[0]), y: r1(p[1]) }; };
  const el = (cx, cy, rx, ry, a0 = 0) => { const q = 0.5523, C = Math.cos(a0), S = Math.sin(a0), g = (a, b) => `${r1((cx + a * C - b * S) * 100) / 100},${r1((cy + a * S + b * C) * 100) / 100}`;
    return T(`M${g(rx, 0)}C${g(rx, ry * q * 1.05)} ${g(rx * q, ry)} ${g(0, ry)}C${g(-rx * q * 1.04, ry)} ${g(-rx, ry * q)} ${g(-rx, 0)}C${g(-rx, -ry * q * 1.03)} ${g(-rx * q, -ry)} ${g(0, -ry)}C${g(rx * q * 1.03, -ry)} ${g(rx, -ry * q)} ${g(rx, 0)}Z`.replace(/e-\d+/g, "")); };
  return { P, T, at, el, k, ang, flip, w: (cm, lo = 1, hi = 99) => Math.min(hi, Math.max(lo, cm * k)) };
}
const shift = (d, dx, dy) => d.replace(/(-?[\d.]+)\s*,\s*(-?[\d.]+)/g, (_, a, b) => `${r1((+a + dx) * 100) / 100},${r1((+b + dy) * 100) / 100}`);
const fill = (d, f, a) => `<path d="${d}" fill="${f}"${a != null ? ` opacity="${a}"` : ""}/>`;
const line = (d, c, w, a) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a != null ? ` opacity="${a}"` : ""}/>`;
const clip = (d, inner) => { const id = LD.uid("p"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const inkW = (k, cm = 0.36) => Math.min(8, Math.max(2.4, cm * k));
const ink = (d, w, seed = 1) => { const da = Array.from({ length: 4 }, (_, i) => r1(w * (12 + 26 * hash(seed * 7 + i)))).join(" "), id = LD.uid("i"); return `<g fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><g stroke-width="${r1(w)}"><path id="${id}" d="${d}"/></g><use href="#${id}" stroke-width="${r1(w * 1.24)}" stroke-dasharray="${da}"/></g>`; };
// a painted solid: shade base, the lit colour shifted up-left inside it (2-tone hand-cut), swelling ink. d in LOCAL cm.
const solid = (L, d, c, o = {}) => { const sh = o.sh ?? mix(c, "#1a1040", 0.32), D = L.T(d); return fill(D, sh) + clip(D, fill(L.T(shift(d, o.dx ?? -0.45, o.dy ?? -0.4)), c) + (o.extra ?? "")) + (o.ink === false ? "" : ink(D, o.w ?? inkW(L.k), o.seed ?? 1)); };
const heart = (cx, cy, s) => `M${cx},${cy + 0.9 * s}C${cx - 0.2 * s},${cy + 0.7 * s} ${cx - s},${cy + 0.25 * s} ${cx - s},${cy - 0.25 * s}C${cx - s},${cy - 0.75 * s} ${cx - 0.3 * s},${cy - 0.9 * s} ${cx},${cy - 0.42 * s}C${cx + 0.3 * s},${cy - 0.9 * s} ${cx + s},${cy - 0.75 * s} ${cx + s},${cy - 0.25 * s}C${cx + s},${cy + 0.25 * s} ${cx + 0.2 * s},${cy + 0.7 * s} ${cx},${cy + 0.9 * s}Z`;
const tree = (cx, cy, s) => `M${cx},${cy - s}L${cx + 0.5 * s},${cy - 0.3 * s}L${cx + 0.25 * s},${cy - 0.3 * s}L${cx + 0.7 * s},${cy + 0.3 * s}L${cx + 0.3 * s},${cy + 0.3 * s}L${cx + 0.8 * s},${cy + 0.85 * s}L${cx + 0.1 * s},${cy + 0.85 * s}L${cx + 0.1 * s},${cy + s}L${cx - 0.1 * s},${cy + s}L${cx - 0.1 * s},${cy + 0.85 * s}L${cx - 0.8 * s},${cy + 0.85 * s}L${cx - 0.3 * s},${cy + 0.3 * s}L${cx - 0.7 * s},${cy + 0.3 * s}L${cx - 0.25 * s},${cy - 0.3 * s}L${cx - 0.5 * s},${cy - 0.3 * s}Z`;
const flowerD = (L, cx, cy, r) => { let d = ""; for (let i = 0; i < 5; i++) { const a = i * 72 * D2R - Math.PI / 2; d += L.el(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.42, r * 0.3, a); } return d; };
// ---------------------------------------------------------------- the flame (shared)
export function flame(o = {}) {
  const L = loc(o), t = o.t ?? 0, lit = clamp(o.lit ?? 1), lean = (o.lean ?? 0) + Math.sin(t * 9.3) * 0.12 + Math.sin(t * 5.1 + 1) * 0.1, h = (o.h ?? 1.15) * (0.6 + 0.4 * lit) * (1 + Math.sin(t * 12.2) * 0.05), w = (o.w ?? 0.55) * lit; if (lit < 0.03) return { svg: "", at: { tip: L.at(0, 0) } };
  const d = L.T(`M0,0C${-w},-0.1 ${-w * 1.05},${-h * 0.35} ${-w * 0.45 + lean * 0.3},${-h * 0.68}C${-w * 0.1 + lean * 0.7},${-h * 0.86} ${lean},${-h * 0.95} ${lean * 1.2},${-h}C${w * 0.35 + lean},${-h * 0.8} ${w * 1.1},${-h * 0.4} ${w},${-h * 0.18}C${w * 0.9},${-0.02} ${w * 0.3},0 0,0Z`), c = L.T(`M0,-0.02C${-w * 0.5},-0.05 ${-w * 0.55},${-h * 0.2} ${-w * 0.2 + lean * 0.2},${-h * 0.42}C${lean * 0.4},${-h * 0.55} ${w * 0.5},${-h * 0.2} ${w * 0.45},-0.05Z`);
  return { svg: `<g style="mix-blend-mode:screen">${fill(L.el(lean * 0.3, -h * 0.35, w * 2.1, h * 0.8), E.flame, 0.14 * lit)}${fill(L.el(lean * 0.3, -h * 0.35, w * 1.35, h * 0.55), E.flame, 0.2 * lit)}</g>${fill(d, E.flame)}${fill(c, E.flameCore)}`, at: { tip: L.at(lean * 1.2, -h), base: L.at(0, 0) } };
}
// ---------------------------------------------------------------- spoon
export function spoon(o = {}) {
  const L = loc(o), k = L.k, c = o.col ?? M.bench, d = "M-0.9,-8.2C-0.9,-8.9 0.9,-8.9 0.9,-8.2C1,-6 0.72,-3.5 0.62,-1.5C0.7,-0.6 1.1,0.4 1.7,1.2C2.3,2.3 2.4,3.9 2,5.3C1.5,7.2 0.7,8.5 0,8.5C-0.7,8.5 -1.5,7.2 -2,5.3C-2.4,3.9 -2.3,2.3 -1.7,1.2C-1.1,0.4 -0.7,-0.6 -0.62,-1.5C-0.7,-3.5 -0.9,-6 -0.9,-8.2Z";
  let ex = fill(L.el(0, 4.3, 1.45, 2.75), mix(c, M.benchS, 0.6)) + line(L.T("M-1.5,3.2C-1.4,5.8 -0.7,7.2 0,7.6"), mix(c, "#ffd49a", 0.35), 0.18 * k, 0.8);
  if (k >= 4) ex += line(L.T("M-0.4,-6.6L0.4,-6.4M-0.4,-5.1L0.4,-4.9M-0.35,-3.6L0.35,-3.4"), M.benchS, 0.12 * k, 0.9) + fill(L.T(heart(0, -7.5, 0.42)), M.benchS, 0.9) + line(L.T("M-0.42,-1.4L-0.1,1"), mix(c, "#ffd49a", 0.4), 0.14 * k, 0.8);
  ex += fill(L.el(0, -8.05, 0.22, 0.14), M.benchS);
  return { svg: solid(L, d, c, { sh: M.benchS, extra: ex, w: inkW(k, 0.3) }), at: { grip: L.at(0, 0), hand: L.at(0, 0), bowl: L.at(0, 4.3), tip: L.at(0, 8.5), end: L.at(0, -8.9) }, size: SIZE.spoon };
}
// ---------------------------------------------------------------- folk bowl
export function bowl(o = {}) {
  const L = loc(o), k = L.k, tl = clamp(o.tilt ?? 0.3, 0.08, 0.7), fl = clamp(o.fill ?? 0), R = 7, H = 5.8, e = R * tl, c = M.bowl, red = M.bowlP;
  const body = `M${-R},${-H}C${-R},-2.2 ${-5.6},-0.5 -3.7,0C-1.5,${e * 0.5 + 0.1} 1.5,${e * 0.5 + 0.1} 3.7,0C5.6,-0.5 ${R},-2.2 ${R},${-H}C${R},${-H + e * 0.8} ${R * 0.55},${-H + e} 0,${-H + e}C${-R * 0.55},${-H + e} ${-R},${-H + e * 0.8} ${-R},${-H}Z`;
  let ex = fill(L.T(`M${R * 0.34},${-H - 1}L${R + 1},${-H - 1}L${R + 1},2L${R * 0.3},2Z`), mix(c, M.bowlP, 0.16));
  let z = "M" + [-6.9, -6.9].map(() => "").join(""); z = ""; const zy = -2.1, N = 13; for (let i = 0; i < N; i++) { const x0 = -6.6 + i * (13.2 / N), x1 = x0 + 13.2 / N, w = Math.cos((x0 + x1) / 2 / R * 1.25); z += `${i ? "L" : "M"}${r1(x0 * 100) / 100},${zy + 0.45 * (i % 2 ? 1 : -1)}`; } z += "L6.6," + (zy + 0.45);
  ex += line(L.T(`M-6.4,-3.6C-3,-3.1 3,-3.1 6.4,-3.6`), red, 0.34 * k) + line(L.T(`M-5.6,-0.9C-3,-0.4 3,-0.4 5.6,-0.9`), red, 0.3 * k);
  if (k >= 4) { for (let i = -2; i <= 2; i++) { const x = i * 2.35, w = Math.cos(x / R * 1.2); ex += fill(L.T(heart(x, -4.9 + (1 - w) * 0.35, 0.78 * w)), red); }
    for (let i = 0; i < 7; i++) { const x = -5.7 + i * 1.9, w = Math.cos(x / R * 1.2); ex += fill(L.T(`M${x - 0.55 * w},-1.4L${x},-2.5L${x + 0.55 * w},-1.4Z`), red); } }
  const rim = L.el(0, -H, R, e), inner = L.el(0, -H + 0.12, R * 0.93, e * 0.88);
  let top = fill(rim, mix(c, "#fff4dc", 0.25)) + fill(inner, mix(c, M.bowlP, 0.3)); if (fl > 0.02) top += fill(L.el(0, -H + 0.5 * (1 - fl) * 0 + (1 - fl) * 0.6, R * 0.88, e * 0.8), mix(M.bread, M.bowl, 0.5)) + fill(L.el(-1.2, -H + 0.4, R * 0.4, e * 0.3), mix(M.bread, M.bowl, 0.75), 0.8);
  top += line(L.el(0, -H, R, e), red, 0.28 * k, 0.9);
  const foot = `M-3.8,0.1L-3.5,0.9C-1.5,1.6 1.5,1.6 3.5,0.9L3.8,0.1Z`;
  return { svg: fill(L.T(foot), mix(c, M.bowlP, 0.4)) + ink(L.T(foot), inkW(k, 0.26), 2) + solid(L, body, c, { extra: ex, w: inkW(k, 0.34), seed: 3 }) + top + ink(rim, inkW(k, 0.3), 4), at: { rim: L.at(0, -H), rimF: L.at(0, -H + e), rimB: L.at(0, -H - e), inside: L.at(0, -H + e * 0.2), handL: L.at(-R, -H + 0.3), handR: L.at(R, -H + 0.3), base: L.at(0, 0) }, size: SIZE.bowl };
}
// ---------------------------------------------------------------- knife + bread
export function knife(o = {}) {
  const L = loc(o), k = L.k, hd = "M-0.85,-4.6C-0.95,-4.9 0.95,-4.9 0.85,-4.6C1.1,-2 1,1 0.8,4.4C0.4,4.7 -0.4,4.7 -0.8,4.4C-1,1 -1.1,-2 -0.85,-4.6Z", bl = "M-0.75,4.4L0.75,4.4C0.95,8 0.9,12 0.5,15.6C0.3,16.4 -0.1,16.5 -0.25,16C-0.6,12.5 -0.8,8 -0.75,4.4Z";
  return { svg: solid(L, bl, M.plate, { sh: mix(M.plate, M.glass, 0.5), w: inkW(k, 0.24), dx: -0.2, extra: line(L.T("M-0.2,5.5L-0.1,15"), "#ffffff", 0.14 * k, 0.8) }) + solid(L, hd, M.shoe, { sh: M.shoeS, w: inkW(k, 0.28), extra: fill(L.el(0, 0.2, 0.28, 0.28), M.gold) + fill(L.el(0, 3.4, 0.26, 0.26), M.gold) + line(L.T("M-0.5,-3.8C-0.55,-2 -0.45,0 -0.5,1.5"), mix(M.shoe, "#ffd49a", 0.3), 0.14 * k, 0.8) }), at: { grip: L.at(0, 0), tip: L.at(0, 16.3), edge: L.at(-0.7, 10), end: L.at(0, -4.8) }, size: SIZE.knife };
}
export function bread(o = {}) {
  const L = loc(o), k = L.k, u = clamp(o.cut ?? 0), cu = ease(clamp(u / 0.78)), sl = ease(clamp((u - 0.78) / 0.22)), hasK = o.knife !== false, c = M.bread;
  const loaf = "M-10.5,0C-11.3,-4 -8,-9 0,-9.4C8,-9 11.3,-4 10.5,0C5,1.1 -5,1.1 -10.5,0Z", X0 = 7.6;                                  // the slice: x > X0
  const board = o.board === false ? "" : solid(L, "M-15.4,0.2L15.4,0.2C15.8,1.2 15.7,2.2 15.2,2.8L-15.2,2.8C-15.7,2.2 -15.8,1.2 -15.4,0.2Z", M.table, { sh: M.tableS, w: inkW(k, 0.3), extra: line(L.T("M-12,1.3C-4,1 6,1.6 13,1.2"), M.tableS, 0.12 * k, 0.6) + fill(L.el(12.6, 1.5, 0.7, 0.35), M.tableS) });
  let ex = fill(L.T("M-12,-0.2C-11,0.4 11,0.4 12,-0.2L12,2L-12,2Z"), M.breadS, 0.8);
  ex += line(L.T("M-5.5,-7.2C-3.6,-9 -1.7,-8.9 -0.6,-7.1M-1.8,-7.9C0,-9.2 2,-9 3.2,-7.4M2.6,-7.4C4.2,-8.3 5.6,-7.6 6.4,-6.2"), mix(c, M.runner, 0.55), 0.4 * k, 0.95);
  ex += line(L.T("M-6.6,-4.5C-6,-6.6 -4.4,-8 -2.4,-8.6M-1,-4C-0.2,-6.2 1.2,-7.8 3,-8.4M4.4,-3.4C5.2,-5.4 6.4,-6.6 7.8,-7"), M.breadS, 0.5 * k, 0.9);
  for (let i = 0; i < 16; i++) ex += fill(L.el(-9 + i * 1.15 + j(i, 0.3), -3 - 4 * Math.sin((i + 1) / 17 * Math.PI) - j(i + 9, 1.2), 0.28, 0.18), M.runner, 0.75);
  const whole = solid(L, loaf, c, { sh: M.breadS, extra: ex, w: inkW(k, 0.36) });
  let svg = board, at = {};
  if (u <= 0.78 || !hasK && u <= 0.78) {
    svg += whole;
    if (u > 0.02) { const ty = -9.4 + (1 - cu) * 0 + 0; svg += line(L.T(`M${X0},-8.2L${X0},${r1(-8.6 + 8.6 * cu)}`), M.breadS, 0.22 * k) + line(L.T(`M${X0 - 0.15},-8.2L${X0 - 0.15},${r1(-8.6 + 8.6 * cu)}`), mix(M.runner, c, 0.35), 0.12 * k); }
  } else {
    const a = sl * 15, rot = (d) => d;                                                                                                  // slice: tips away about its bottom right corner
    svg += solid(L, `M-10.5,0C-11.3,-4 -8,-9 0,-9.4C4,-9.3 6.6,-8.4 ${X0},-7.6L${X0},0.2C5,0.9 -5,1.1 -10.5,0Z`, c, { sh: M.breadS, extra: ex, w: inkW(k, 0.36) }) + fill(L.T(`M${X0},-7.6L${X0},0.2L${X0 - 0.35},0.2L${X0 - 0.4},-7.5Z`), mix(M.runner, c, 0.3));
    const S = loc({ x: o.x, y: o.y, k, ang: (o.ang ?? 0) + a, flip: o.flip }), pv = L.P(10.5, 0);
    const Ls = loc({ x: pv[0], y: pv[1], k, ang: (o.ang ?? 0) + a * 0.7, flip: o.flip });
    const sd = `M-2.9,-7.6C-1.6,-6.4 -0.4,-4 0,0L-2.9,0.1Z`, face = `M-2.9,-7.6L-2.9,0.1L-3.3,0.1L-3.3,-7.5Z`;
    svg += solid(Ls, `M-2.9,-7.6C-1.4,-7.2 0.2,-6 0.7,-3.2L0.8,0.1L-2.9,0.1Z`.replace(/.*/, `M-2.9,-7.6C-1.4,-7.2 0.2,-6 0.7,-3.2C0.9,-1.5 0.9,-0.5 0.4,0.2L-2.9,0.2Z`), c, { sh: M.breadS, w: inkW(k, 0.3), extra: line(Ls.T("M-0.8,-6.4C-0.2,-5.4 0.2,-4 0.3,-2.6"), mix(c, M.runner, 0.5), 0.3 * k, 0.9) }) + fill(Ls.T(face), mix(M.runner, c, 0.3));
  }
  const gx = X0 + 1.2 + 0.35 * Math.sin(u * 22) * (1 - sl) * (u > 0.05 ? 1 : 0), gy = u > 0.78 ? lerp(-16.2, -22, sl * 0.8) : lerp(-26, -16.2, cu), kr = 8 - 5 * cu, KN = hasK ? knife({ x: L.P(gx, gy)[0], y: L.P(gx, gy)[1], k, ang: (o.ang ?? 0) + (o.flip ? -kr : kr), flip: o.flip }) : null;
  if (hasK) svg += KN.svg;
  at = { knifeGrip: L.at(gx, gy), blade: L.at(gx, gy + 12), slice: L.at(X0 + 1.5, -3), top: L.at(0, -9.4), base: L.at(0, 0), loaf: L.at(0, -4.5) };
  return { svg, at, size: SIZE.bread };
}
// ---------------------------------------------------------------- blue milk jug
export function jug(o = {}) {
  const pour = clamp(o.pour ?? 0), tilt = ease(pour / 0.65) * 60, L = loc({ ...o, ang: (o.ang ?? 0) - tilt * (o.flip ? -1 : 1) }), k = L.k, c = M.jug, cream = M.jugP;
  const body = "M-12.4,11C-14.6,9 -15.3,5 -15.2,2C-15.1,-1.5 -13.8,-4.5 -11.6,-6.5C-11,-7.5 -11,-8.8 -11.4,-9.6C-12.2,-10 -13.2,-10.4 -14.2,-11.4C-13.2,-11.7 -11.8,-11.8 -10.6,-11.2L-7.6,-11C-6.4,-11 -5.6,-10.2 -5.7,-9.2C-6,-8.2 -6.1,-7.3 -5.6,-6.5C-3.2,-4.5 -1.9,-1.5 -1.8,2C-1.7,5 -2.4,9 -4.6,11Z";
  const handle = "M-5.6,-8.6C-1.5,-9.6 1.8,-6.5 2.1,-1.5C2.3,2.5 1.6,5.5 -1.8,6.6L-2.3,4.9C0.1,4.2 0.5,2 0.4,-1.4C0.2,-5.2 -2,-7.4 -5.3,-7L-5.6,-8.6Z";
  let ex = fill(L.T("M-5.2,-12L-1,-12L-1,12L-4,12Z"), mix(c, "#1a1040", 0.25), 0.7);
  ex += line(L.T("M-13.6,-3.2C-9,-2.2 -4,-2.2 -2.6,-3.2"), cream, 0.38 * k) + line(L.T("M-14.9,6.6C-10,7.6 -5,7.6 -2.1,6.6"), cream, 0.34 * k) + line(L.T("M-11.2,-8.1C-9,-7.6 -7.4,-7.6 -5.9,-8.1"), cream, 0.28 * k);
  if (k >= 4) { for (let i = 0; i < 3; i++) { const x = -12.3 + i * 3.8, w = 1 - Math.abs(i - 1) * 0.12; ex += fill(L.T(heart(x, 0.6 + Math.abs(i - 1) * 0.5, 1.15 * w)), cream); ex += fill(flowerD(L, x, 4.4 + Math.abs(i - 1) * 0.4, 1.0), cream) + fill(L.el(x, 4.4 + Math.abs(i - 1) * 0.4, 0.22, 0.22), c); }
    for (let i = 0; i < 6; i++) ex += fill(L.T(`M${-12.8 + i * 1.6},-4.9L${-12 + i * 1.6},-4.1L${-11.2 + i * 1.6},-4.9Z`), cream); ex += fill(L.T(tree(-8.5, 9, 0.9).replace(/.*/, tree(-8.5, 9.2, 0.75))), cream, 0.9); }
  ex += line(L.T("M-13.4,0C-13.5,-3 -12.5,-5.2 -11.2,-6.6"), mix(c, "#ffffff", 0.35), 0.4 * k, 0.8);
  const hd = solid(L, handle, c, { w: inkW(k, 0.3), extra: line(L.T("M-1,-7.2C0.6,-5.8 1,-3 0.9,1"), cream, 0.18 * k, 0.8), seed: 5 }), sp = L.at(-14.2, -11.4);
  let svg = hd + solid(L, body, c, { extra: ex, w: inkW(k, 0.36), seed: 6 });
  svg += fill(L.T("M-10.4,-11.1C-9,-11.5 -7.8,-11.4 -6,-10.9L-6.2,-10.3C-7.8,-10.8 -9,-10.9 -10.2,-10.5Z"), cream) + ink(L.T("M-14.2,-11.4C-13.2,-11.7 -11.8,-11.8 -10.6,-11.2"), inkW(k, 0.3), 7);
  let st = null;
  if (tilt > 20) { const su = ease(clamp((pour - 0.3) / 0.4)), len = (o.to != null ? Math.max(0, o.to - sp.y) : 26 * k) * su, w0 = 0.95 * k * Math.min(1, su * 1.4), x0 = sp.x, y0 = sp.y + 0.25 * k, xe = x0 - 2.8 * k * (o.flip ? -1 : 1) * 0.55;
    if (len > 3) { const d = `M${r1(x0 - w0 / 2)},${r1(y0)}C${r1(xe - w0 / 2)},${r1(y0 + len * 0.06)} ${r1(xe - w0 * 0.45)},${r1(y0 + len * 0.3)} ${r1(xe - w0 * 0.4)},${r1(y0 + len)}L${r1(xe + w0 * 0.4)},${r1(y0 + len)}C${r1(xe + w0 * 0.45)},${r1(y0 + len * 0.3)} ${r1(xe + w0 / 2)},${r1(y0 + len * 0.06)} ${r1(x0 + w0 / 2)},${r1(y0)}Z`;
      svg += fill(d, cream) + line(`M${r1(x0)},${r1(y0)}C${r1(xe)},${r1(y0 + len * 0.1)} ${r1(xe)},${r1(y0 + len * 0.4)} ${r1(xe)},${r1(y0 + len)}`, "#ffffff", Math.max(0.8, w0 * 0.22), 0.7);
      if (o.to != null) svg += fill(`M${r1(xe - w0 * 2.2)},${r1(y0 + len)}Q${r1(xe)},${r1(y0 + len - w0 * 1.2)} ${r1(xe + w0 * 2.2)},${r1(y0 + len)}Z`, cream, 0.9); st = { x: r1(xe), y: r1(y0 + len) }; } }
  return { svg, at: { grip: L.at(1.2, -0.5), spout: sp, mouth: L.at(-8.5, -11.2), top: L.at(-8.5, -11.6), base: L.at(-8.5, 11), belly: L.at(-8.5, 2), stream: st }, size: SIZE.jug };
}
// ---------------------------------------------------------------- basket of logs
export function basket(o = {}) {
  const L = loc(o), k = L.k, sn = clamp(o.snow ?? 0), c = M.basket, d = M.basketS, body = "M-9.8,0C-10.6,-1 -12.6,-14 -13.5,-27C-13.6,-28.4 -12.8,-29 -12,-29L12,-29C12.8,-29 13.6,-28.4 13.5,-27C12.6,-14 10.6,-1 9.8,0C5,0.8 -5,0.8 -9.8,0Z";
  const NL = Math.round(clamp(o.logs ?? 5, 1, 7)), LG = [[-8.5, -29, -41, -5, 3.1], [8.6, -29, -39.5, 7, 2.9], [-3.4, -29, -43.5, -2, 3.3], [3.8, -29, -42, 4, 3.2], [0.2, -29, -38, 0, 3.4], [-11.2, -29, -37, -10, 2.6], [11.4, -29, -36, 11, 2.5]].slice(0, NL).sort((a, b) => a[3] * 0 + (a[4] - b[4]));
  let logs = "";
  for (const [x, yb, yt, an, w] of LG) { const dx = Math.tan(an * D2R) * (yb - yt), x1 = x + dx, ld = `M${r1(x - w * 1.02)},${yb + 8}L${r1(x1 - w)},${yt}C${r1(x1 - w * 0.9)},${yt - w * 0.34} ${r1(x1 + w * 0.9)},${yt - w * 0.34} ${r1(x1 + w)},${yt}L${r1(x + w * 1.02)},${yb + 8}Z`;
    const bark = line(L.T(`M${r1(x1 - w * 0.35)},${yt + 1}L${r1(x - w * 0.4)},${yb - 2}M${r1(x1 + w * 0.45)},${yt + 1.5}L${r1(x + w * 0.5)},${yb - 4}`), M.logT, 0.2 * k, 0.8);
    if (k >= 6) { logs += solid(L, ld, M.log, { sh: M.basketS, w: inkW(k, 0.3), seed: x + 3, extra: bark }); logs += fill(L.el(x1, yt, w, w * 0.4), M.logEnd) + fill(L.el(x1, yt, w * 0.55, w * 0.2), mix(M.logEnd, M.logT, 0.4), 0.8) + line(L.el(x1, yt, w * 0.28, w * 0.1), M.logT, 0.1 * k, 0.8) + ink(L.el(x1, yt, w, w * 0.4), inkW(k, 0.24), x + 9); }
    else { logs += fill(L.T(ld), M.log) + bark + line(L.T(ld), INK, inkW(k, 0.3)) + fill(L.el(x1, yt, w, w * 0.4), M.logEnd) + line(L.el(x1, yt, w, w * 0.4), INK, inkW(k, 0.24)); } }
  let wv = ""; const rows = k >= 5 ? 11 : k >= 2.5 ? 6 : 3; for (let r = 0; r < rows; r++) { const y = -2.2 - r * (26.4 / rows), wdt = 9.9 + (13.5 - 9.9) * (-y / 29), seg = Math.round(wdt * 2 / (k >= 5 ? 2.2 : 4.4)); let p = `M${r1(-wdt)},${r1(y)}`; for (let i = 1; i <= seg; i++) p += `Q${r1(-wdt + (i - 0.5) * 2 * wdt / seg)},${r1(y + (r % 2 ? -0.55 : 0.55))} ${r1(-wdt + i * 2 * wdt / seg)},${r1(y)}`; wv += p; }
  let ex = fill(L.T("M5,-29L14,-29L14,1L8.5,1Z"), d, 0.55) + line(L.T(wv), d, 0.22 * k, 0.9);
  if (k >= 5) { for (let i = -4; i <= 4; i++) ex += line(L.T(`M${r1(i * 1.5)},0L${r1(i * 1.95)},-28.5`), mix(c, "#ffd49a", 0.3), 0.16 * k, 0.55); }
  ex += line(L.T("M-12.6,-27L-9.9,-3"), mix(c, "#ffd49a", 0.4), 0.3 * k, 0.7);
  const rim = "M-13.9,-28.8C-13.9,-29.9 -13,-30.4 -12,-30.4L12,-30.4C13,-30.4 13.9,-29.9 13.9,-28.8C13.9,-27.5 13,-27 12,-27L-12,-27C-13,-27 -13.9,-27.5 -13.9,-28.8Z";
  const hl = (s) => `M${13.3 * s},-24C${16.4 * s},-25 ${16.6 * s},-19 ${15.6 * s},-16C${15.2 * s},-14.6 ${14 * s},-14.2 ${12.2 * s},-14.8`;
  let svg = logs + solid(L, body, c, { sh: d, extra: ex, w: inkW(k, 0.4), seed: 8 }) + line(L.T(hl(1)), M.basketS, 0.8 * k) + line(L.T(hl(-1)), M.basketS, 0.8 * k) + line(L.T(hl(1)), c, 0.4 * k) + line(L.T(hl(-1)), c, 0.4 * k);
  svg += solid(L, rim, mix(c, "#ffd49a", 0.12), { sh: d, w: inkW(k, 0.34), seed: 9, extra: line(L.T("M-12,-28.8L-9,-28.2M-6,-28.8L-3,-28.2M0,-28.8L3,-28.2M6,-28.8L9,-28.2"), d, 0.18 * k, 0.8) });
  if (sn > 0.02) { const s = sn, cap = (x, y, w, h) => `M${r1(x - w)},${y}C${r1(x - w * 0.8)},${r1(y - h * 1.1)} ${r1(x - w * 0.2)},${r1(y - h * 1.5)} ${r1(x + w * 0.1)},${r1(y - h * 1.3)}C${r1(x + w * 0.7)},${r1(y - h * 1.5)} ${r1(x + w * 0.95)},${r1(y - h * 0.6)} ${r1(x + w)},${y}C${r1(x + w * 0.5)},${r1(y + h * 0.35)} ${r1(x - w * 0.4)},${r1(y + h * 0.3)} ${r1(x - w)},${y}Z`;
    for (const [x, yb, yt, an, w] of LG) { const x1 = x + Math.tan(an * D2R) * (yb - yt); svg += fill(L.T(cap(x1, yt + 0.3, w * 1.05, 1.9 * s)), M.snow) + (k < 4 ? "" : fill(L.T(cap(x1 + 0.4, yt + 0.8, w * 0.8, 0.8 * s)), M.snowS, 0.75)) + (k < 4 ? "" : line(L.T(`M${r1(x1 - w)},${yt + 0.3}C${r1(x1 - w * 0.5)},${yt + 0.9} ${r1(x1 + w * 0.5)},${yt + 0.9} ${r1(x1 + w)},${yt + 0.3}`), mix(M.snowD, INK, 0.4), 0.18 * k, 0.7)); }
    svg += fill(L.T(cap(10.4, -27.6, 3.6, 1.7 * s)), M.snow) + fill(L.T(cap(-11.5, -27.8, 2, 1 * s)), M.snow) + line(L.T("M7,-27.1C9,-26.6 12,-26.6 14,-27.2"), mix(M.snowD, INK, 0.4), 0.16 * k, 0.6); }
  return { svg, at: { base: L.at(0, 0), rim: L.at(0, -29), top: L.at(0, -43), handL: L.at(-15.9, -19.6), handR: L.at(15.9, -19.6), logTop: L.at(-3.4, -43.5) }, size: SIZE.basket };
}
// ---------------------------------------------------------------- matchbox + match
export function matchbox(o = {}) {
  const L = loc(o), k = L.k, op = ease(o.open ?? 0), W = 5.4, H = 3.6, tray = `M${-W / 2 + 0.2 + op * 3},-1.5L${W / 2 - 0.2 + op * 3},-1.5L${W / 2 - 0.2 + op * 3},1.5L${-W / 2 + 0.2 + op * 3},1.5Z`;
  let svg = ""; if (op > 0.02) { svg += solid(L, tray, mix(M.runner, M.tableS, 0.4), { w: inkW(k, 0.22), seed: 2 }); for (let i = 0; i < 6; i++) svg += fill(L.T(`M${r1(-W / 2 + 0.7 + op * 3 + i * 0.8)},-1.2L${r1(-W / 2 + 1.05 + op * 3 + i * 0.8)},-1.2L${r1(-W / 2 + 1.05 + op * 3 + i * 0.8)},-0.2L${r1(-W / 2 + 0.7 + op * 3 + i * 0.8)},-0.2Z`), M.red) + fill(L.el(-W / 2 + 0.88 + op * 3 + i * 0.8, -1.25, 0.28, 0.28), M.candleRed); }
  const sleeve = `M${-W / 2},${-H / 2}L${W / 2},${-H / 2}L${W / 2},${H / 2}L${-W / 2},${H / 2}Z`;
  svg += solid(L, sleeve, M.runner, { sh: mix(M.runner, M.tableS, 0.5), w: inkW(k, 0.24), seed: 3, extra: fill(L.T(`M${-W / 2},-0.5L${W / 2},-0.5L${W / 2},0.7L${-W / 2},0.7Z`), M.red) + fill(L.T(tree(-1.2, 0.1, 0.55)), M.runner) + fill(L.T(tree(0.6, 0.1, 0.55)), M.runner) + fill(L.T(`M${W / 2 - 0.9},${-H / 2}L${W / 2},${-H / 2}L${W / 2},${H / 2}L${W / 2 - 0.9},${H / 2}Z`), M.stoveIron) });
  if (k >= 6) for (let i = 0; i < 5; i++) svg += fill(L.el(W / 2 - 0.45 + j(i, 0.12), -1.3 + i * 0.65, 0.07, 0.07), M.tileL, 0.7);
  return { svg, at: { centre: L.at(0, 0), tray: L.at(op * 3, 0), strike: L.at(W / 2 - 0.45, 0), heads: L.at(-W / 2 + 1.2 + op * 3, -1.2) }, size: SIZE.matchbox };
}
export function match(o = {}) {
  const L = loc(o), k = L.k, lit = clamp(o.lit ?? 0), burn = clamp(o.burn ?? lit * 0.5), t = o.t ?? 0, ht = -2.2, ch = lerp(ht, 2.2, burn);
  const stick = "M-0.14,-2.05L0.14,-2.05L0.16,2.2L-0.16,2.2Z", head = L.el(0, ht, 0.34, 0.42);
  let svg = fill(L.T(stick), M.logEnd) + line(L.T(`M-0.05,${ht + 0.2}L-0.05,2`), mix(M.logEnd, "#ffffff", 0.4), 0.05 * k, 0.7) + (burn > 0.02 ? fill(L.T(`M-0.15,${ht + 0.1}L0.15,${ht + 0.1}L0.16,${r1(ch)}L-0.16,${r1(ch)}Z`), mix(INK, M.logT, 0.3)) : "") + ink(L.T(stick), inkW(k, 0.04) * 0.7, 4);
  svg += fill(head, lit > 0.02 ? mix(INK, M.candleRed, 0.35) : M.candleRed) + fill(L.el(-0.1, ht - 0.1, 0.14, 0.12), lit > 0.02 ? M.ember : mix(M.candleRed, "#ffffff", 0.35)) + ink(head, inkW(k, 0.05) * 0.8, 5);
  const fl = lit > 0.02 ? flame({ x: L.at(0, ht - 0.2).x, y: L.at(0, ht - 0.2).y, k, ang: L.ang, lit, t, h: 1.15, w: 0.4, lean: 0.05 }) : { svg: "", at: { tip: L.at(0, ht - 1.4) } };
  return { svg: svg + fl.svg, at: { head: L.at(0, ht), tip: L.at(0, 2.2), flame: fl.at.tip, grip: L.at(0, 0.5) }, size: SIZE.match };
}
// ---------------------------------------------------------------- brass candle holder
export function candle(o = {}) {
  const L = loc(o), k = L.k, t = o.t ?? 0, lit = clamp(o.lit ?? 1), burn = clamp(o.burn ?? 0), g = M.gold, gd = mix(g, "#4a2410", 0.45), ch = 12 - 6 * burn, top = -3.2 - ch, cx = 7;
  const ring = L.el(0, 0, 2.5, 3), hole = L.el(0, 0, 1.4, 1.9), thumb = "M2.2,0.8C3.4,1.8 3.9,2.4 4.5,2.4L5.4,3.4C4,3.6 2.6,3 1.8,2.2Z";
  const dish = `M${cx - 5.6},1.4C${cx - 5.8},2.6 ${cx - 3.6},3.4 ${cx},3.4C${cx + 3.6},3.4 ${cx + 5.8},2.6 ${cx + 5.6},1.4C${cx + 5.2},0.4 ${cx + 3},0.1 ${cx},0.1C${cx - 3},0.1 ${cx - 5.2},0.4 ${cx - 5.6},1.4Z`;
  let svg = fill(L.el(0, 0, 2.5, 3), g) + fill(hole, mix(gd, INK, 0.5), 0.0) + fill(L.T(thumb), g);
  svg += `<path fill-rule="evenodd" d="${L.el(0, 0, 2.5, 3)}${hole}" fill="${g}"/>` + ink(L.el(0, 0, 2.5, 3), inkW(k, 0.26), 1) + ink(hole, inkW(k, 0.2), 2) + fill(L.T(thumb), g) + ink(L.T(thumb), inkW(k, 0.2), 3);
  svg += solid(L, dish, g, { sh: gd, w: inkW(k, 0.3), seed: 4, extra: k >= 5 ? Array.from({ length: 6 }, (_, i) => fill(L.el(cx - 4.2 + i * 1.7, 1.9 + 0.35 * Math.cos(i * 1.2) * 0.3, 0.2, 0.15), E.flameCore, 0.8)).join("") : "" });
  const sock = `M${cx - 1.5},0.4L${cx - 1.5},-2.6C${cx - 1.5},-3.3 ${cx - 1.1},-3.5 ${cx - 1.1},-3.5L${cx + 1.1},-3.5C${cx + 1.1},-3.5 ${cx + 1.5},-3.3 ${cx + 1.5},-2.6L${cx + 1.5},0.4Z`;
  const can = `M${cx - 1},${r1(top)}C${cx - 1.05},${r1(top + 3)} ${cx - 1.1},${r1(top + ch * 0.7)} ${cx - 1.05},-3.2L${cx + 1.05},-3.2C${cx + 1.1},${r1(top + ch * 0.7)} ${cx + 1.05},${r1(top + 3)} ${cx + 1},${r1(top)}C${cx + 0.4},${r1(top - 0.25)} ${cx - 0.4},${r1(top - 0.25)} ${cx - 1},${r1(top)}Z`;
  svg += solid(L, can, M.candleRed, { sh: M.candleRedS, w: inkW(k, 0.24), seed: 5, extra: fill(L.T(`M${cx - 1},${r1(top)}C${cx - 0.9},${r1(top + 2)} ${cx - 0.2},${r1(top + 3.8)} ${cx - 0.55},${r1(top + 5.6)}L${cx - 1},${r1(top + 5.6)}Z`), mix(M.candleRed, E.wax, 0.5), lit > 0.05 ? 0.9 : 0) + line(L.T(`M${cx - 0.6},${r1(top + 0.8)}L${cx - 0.6},-3.4`), mix(M.candleRed, "#ffffff", 0.3), 0.14 * k, 0.6) });
  svg += solid(L, sock, g, { sh: gd, w: inkW(k, 0.24), seed: 6 });
  const wick = L.at(cx, top - 0.1), lean = (o.wind ?? 0) * 0.35, fl = flame({ x: wick.x, y: wick.y, k, ang: L.ang, lit, t, lean, h: 2.2, w: 0.7 }), wk = line(L.T(`M${cx},${r1(top + 0.1)}L${cx + lean * 0.3},${r1(top - 0.5)}`), INK, 0.14 * k);
  return { svg: svg + wk + fl.svg, at: { grip: L.at(0, 0), flame: fl.at.tip, wick, dish: L.at(cx, 2), top: L.at(cx, top), base: L.at(cx, 3.4) }, size: SIZE.candle };
}
// ---------------------------------------------------------------- a child's boot
export function shoe(o = {}) {
  const hang = clamp(o.hang ?? 0), L = loc({ ...o, y: (o.y ?? 0) - hang * 2.9 * (o.k ?? 1) }), k = L.k, sn = clamp(o.snow ?? 0), c = M.shoe, sh = M.shoeS;
  const upper = "M-7.7,-1.6C-8.3,-5 -8.1,-10 -7.7,-14L-1.7,-14.6C-1.3,-12.4 -0.2,-10.6 1.8,-9C4.5,-8.2 7.6,-7.6 8.9,-5.6C9.9,-4 9.6,-2.2 8.7,-1.6Z", sole = "M-8.6,-1.7L8.9,-1.7C9.8,-1.7 10,-0.6 9.4,0C8.4,0.2 6,0 4,0L-4,0C-6.2,0 -7.6,0.3 -8.7,0C-9,-0.5 -9,-1.2 -8.6,-1.7Z", heel = "M-8.5,-1.7L-3.6,-1.7L-3.7,0.9L-8.3,0.9Z";
  let ex = line(L.T("M-7.9,-9.6C-8.1,-8 -8,-6 -7.9,-4"), M.shoeS, 0.25 * k, 0.7) + line(L.T("M3,-8.6C5.4,-7.6 7.4,-7.2 9,-6"), mix(c, "#ffd49a", 0.35), 0.3 * k, 0.8) + line(L.T("M2.6,-8.9C3.6,-6.6 3.8,-3.8 3.4,-1.7"), M.shoeS, 0.2 * k, 0.9);
  if (k >= 4) { let st = ""; for (let i = 0; i < 6; i++) { const x = 3.2 + i * 0.5, y = -8.6 + i * 0.5; st += `M${x},${y}L${x + 0.3},${y + 0.28}`; } ex += line(L.T(st), mix(c, "#fff0c8", 0.5), 0.1 * k, 0.8); }
  let svg = solid(L, heel, M.shoeS, { sh: mix(M.shoeS, INK, 0.5), w: inkW(k, 0.26), seed: 2 }) + solid(L, upper, c, { sh, extra: ex, w: inkW(k, 0.34), seed: 3 }) + solid(L, sole, M.shoeS, { sh: mix(M.shoeS, INK, 0.5), w: inkW(k, 0.26), seed: 4, extra: line(L.T("M-8,-1L8.6,-1"), mix(M.shoeS, "#ffd49a", 0.25), 0.12 * k, 0.8) });
  svg += solid(L, "M-7.9,-14.4C-7.9,-15.3 -1.9,-15.4 -1.6,-14.5L-1.7,-13.4C-3.9,-12.9 -6.1,-13 -7.8,-13.4Z", mix(c, "#ffd49a", 0.18), { sh, w: inkW(k, 0.26), seed: 5 }) + solid(L, "M-7.8,-14.2C-9.1,-14.6 -9.6,-12.6 -9.3,-11.2C-9.1,-10.6 -8.4,-10.5 -7.8,-10.9L-7.9,-11.8C-8.4,-11.8 -8.6,-12.3 -8.5,-12.9Z", c, { sh, w: inkW(k, 0.2), seed: 6 });
  const eyes = [[-0.2, -12.4], [0.9, -11], [2.1, -9.8], [3.4, -8.8]]; let lc = ""; eyes.forEach(([x, y], i) => { lc += fill(L.el(x, y, 0.26, 0.26), M.gold) ; if (k >= 4 && i < 3) { const [x2, y2] = eyes[i + 1]; lc += line(L.T(`M${x - 0.9},${y - 0.5}L${x2 + 0.4},${y2 - 0.3}M${x + 0.5},${y - 0.5}L${x2 - 0.6},${y2 - 0.3}`), mix(M.runner, c, 0.25), 0.16 * k, 0.9); } }); svg += lc;
  if (sn > 0.02) { const s = sn; svg += fill(L.T(`M3.4,-8.6C4.8,${r1(-9.6 - 1.3 * s)} 7.4,${r1(-9 - 1.5 * s)} 9,-6.6C9.4,-5.4 8.2,${r1(-6 + 0.4 * s)} 6,${r1(-6.4 + 0.2 * s)}C4.6,-6.6 3.8,-7.4 3.4,-8.6Z`), M.snow) + fill(L.T(`M5,-7.4C6.4,-8 7.6,-7.4 8.2,-6.4C7.2,-6 6,-6.2 5,-7.4Z`), M.snowS, 0.8) + ink(L.T(`M3.4,-8.6C4.8,${r1(-9.6 - 1.3 * s)} 7.4,${r1(-9 - 1.5 * s)} 9,-6.6`), inkW(k, 0.18), 7);
    svg += fill(L.T(`M-8.9,-1.8C-8,${r1(-3.4 - 1.2 * s)} -5.6,${r1(-3 - 1 * s)} -4.4,-1.8Z`), M.snow) + fill(L.T(`M0,-1.8C2.5,${r1(-2.8 - 0.4 * s)} 5.5,${r1(-2.7)} 9.4,-1.8Z`), M.snow, 0.95) + fill(L.T(`M-0.4,-14.7C-1.6,${r1(-16 - 0.6 * s)} -5.6,${r1(-16 - 0.5 * s)} -7.4,-14.8Z`), M.snow, 0.9); }
  return { svg, at: { toe: L.at(9.4, -3), heel: L.at(-8.3, -2), sole: L.at(0, 0), collar: L.at(-4.6, -14.5), pull: L.at(-8.8, -12.6), laces: L.at(1.4, -10.4) }, size: SIZE.shoe };
}
export const SIZE = { spoon: { len: 17.4, w: 4.8 }, bowl: { len: 5.8, w: 14 }, knife: { len: 21, w: 2 }, bread: { len: 12, w: 30 }, jug: { len: 23, w: 19 }, basket: { len: 42, w: 28 }, matchbox: { len: 3.6, w: 5.4 }, match: { len: 4.4, w: 0.8 }, candle: { len: 18, w: 13 }, shoe: { len: 15, w: 19 } };
const DRAW = { spoon, bowl, knife, bread, jug, basket, matchbox, match, candle, shoe, flame };
export const KINDS = Object.keys(DRAW);
export const draw = (kind, o = {}) => { if (!DRAW[kind]) throw new Error(`dg props: no prop "${kind}" (have: ${KINDS.join(", ")})`); return DRAW[kind](o); };

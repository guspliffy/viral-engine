// Don't take the cross: THE HOUSE (kitchen + bedroom), a poor, loved farmhouse in Galicia about 1900. A4 (Opus 5.6), 23 Dec 2026. Geometry = legend-sc-plan.mjs, colours = legend-sc-look.mjs. The bedroom lives in legend-sc-house-bed.mjs and is handed on from here.
// ============================== USAGE ==============================
//   import * as SH from "./legend-sc-house.mjs";
//   per frame: SC.resetIds(); SC.mood(...SH.moodOf(view, o)) FIRST (or your own mood);  const R = SH.kitchen("TABLE", t, { lines: 11 });   // or SH.bedroom("BED", t, { earth: .4 })
//   LAYERS (svg strings in frame px at push 0; 80 px bleed on every side; "" when a view has none). One <g transform="${SP.cam(...)}"> round all of it, people and the dead too.
//     kitchen: R.back -> people behind the table -> R.table -> their hands, bowls and things (A5) -> R.front -> R.light
//     bedroom: R.back -> the lying one / the dead -> R.front (blanket over him, window over the dead) -> people before it -> R.fore (earth on the floor before everybody, flying glass) -> R.light
//   R.at(name) -> the anchor of SP.VIEWS[view] or one of the extra points below ([x, y] unless said otherwise). R.box = nothing: every view is a full picture.
//   ALL views: o.light = a kind of houseLight (default by view), o.drain 0..1 (the joy goes: sun, fire and dust fade; use the same u as mood("gold", "drained", u)), o.dust 0..1 (default 1).
//   KITCHEN
//     TABLE   morning | gold   layers back + table (top, bowls, bread; open below its apron: legs and feet show there, floor at at.feet = [x, y]).
//             lines 0..11 (post, default 10) drawing u 0..1 (the next line grows) | bowls true (his with the chip at at.bowl, hers with the fish at at.bowlHer; false = A5 draws them) soup [his, hers] 0..1 | tower n (eaten bowls at the left, at.tower = its top) | flour true (board with the ring instead of her bowl, at.flour) | cross true (leans in the corner by the door; default true in morning) | bread true
//             at: fire, window, post(i) as at("post3"), coats, bowlHer, tower, flour, feet, feetHer, edge (y of the front edge as [540, y])
//     CUFF    morning          back = table top close, soft room          POST  morning   back = the post; lines, drawing; at("line10") = [x0, y, x1] of a line, 0-based
//     SOUPB / SOUPI            back = dark soft room, table = the table top (the bowl is A5's soupBowl on at.bowl)
//     FEED    drained          back = the dark under the table and the table's edge ABOVE the hand; nothing in front
//     FLOUR   gold             back = the table from above, board, flour, the ring { ring 0..1 drawn, default 1 }; at.ring
//     UNDER   gold             sink 0..1 (0 = we look over the table top, 1 = the plan's picture: edge at y 480), mud 0..1 (trail from the door to HER feet and the puddle under them); at.his, at.hers and at.edge follow the sink; back = room + under the table, front = the table's edge and top (over the feet's legs)
//     ARM     gold             back = soft room + table top
//     DOOR    candle           back = room, open door, night, table; the chalk stump lies at at.chalk (A5's; chalk: true = my stand-in). He stands in at.door, feet at at.sill, drawn after R.back and before R.table (the table top is in front). fire 0..1 (embers, default .22)
//   BEDROOM
//     BED     candle           back = wall, window with doll and slingshot, laurel twig, bed, pillow, floor; front = the blanket over him up to his chin (breath 0..1 lifts it); fore = the earth { earth 0..1: trickle, heap, worm }; candle 0..1. at: earth, heap, hem, candle, seat (where she sits)
//     PULL    candle           back = the bed from above, sheet with earth { earth 0..1 }; front = the blanket { u 0..1: 0 lies up to his chin, 1 flown off to the right }
//     WINDOW  candle           at.panes = svg path "d" of the opening for A1's clip: draw the dead in it between R.back and R.front. front = glass, bars, frame, sill, stone. bend 0..1 (glass and bars bulge at us), cracks 0..1, tracks 0..1 (wet tracks), burst 0..1 (bars and 16 big pieces fly at us, in R.fore); at.hit = where the bulge sits
//     POUR    candle->night    back = the room, broken window { broken: true, false = whole }, his bed left, hers right, floor. at: beams (y as [540, y]), floor (foot of the back wall), panes (path d), circle. circle: 0..1 = stand-in for A3's chalkLine (default 0 = none)
//     GLASSAIR candle->night   back = soft room, dark doorway behind him at the left; window light from the left        EYES  candle->night   back = only soft dark, warm right, cold left
//     out 0..1: the candle is blown flat and dies (1 = out; default 0 in BED, PULL, WINDOW, 1 in POUR, GLASSAIR, EYES).
//   houseLight(kind, { view, t, drain, out, a }) -> svg of a light layer over people too (already in R.light): "morning" | "gold" | "drained" | "candle" | "night" | "ember".
//   bodyLight(view, o) -> { x, y, col, a } where the main light stands, for rims on people.
//   SIZE_MAX = 190 KB per view. Pure function of (view, t, o).
import * as SC from "./legend-sc-look.mjs";
import * as SP from "./legend-sc-plan.mjs";
import * as K from "./legend-sc-house-kit.mjs";
import { fire } from "./folklore/elements/fire.mjs";
import { motes } from "./folklore/finish.mjs";
import { bedroom as BR, bedLight, BED_VIEWS } from "./legend-sc-house-bed.mjs";
const { M, E, hash, mix, clamp, lerp } = SC;
const { f0, jt, ss, poly, sm, fill, line, inkd, clipTo, cel, quad, rc, ell, blob, glow, dusk, ramp } = K;
export const SIZE_MAX = 190;
export const bedroom = BR;
const DEF = { TABLE: "morning", CUFF: "morning", POST: "morning", SOUPB: "morning", SOUPI: "gold", FEED: "drained", FLOUR: "gold", UNDER: "gold", ARM: "gold", DOOR: "ember" };
export const VIEWS = [...Object.keys(DEF), ...BED_VIEWS];
export function moodOf(view, o = {}) {
  if (BED_VIEWS.includes(view)) return ["POUR", "GLASSAIR", "EYES"].includes(view) ? ["candle", "night", 0.6] : ["candle"];
  const l = o.light ?? DEF[view]; return l === "gold" ? ["gold", "drained", o.drain ?? 0] : l === "morning" ? ["morning"] : l === "drained" ? ["morning", "drained", 0.7] : ["candle"];
}
export const bodyLight = (view, o = {}) => (BED_VIEWS.includes(view) ? bedLight(view, o) : { TABLE: { x: 615, y: 590, col: M.skyLow, a: 0.5 }, DOOR: { x: 90, y: 1050, col: E.cHalo, a: 0.7 } }[view] ?? { x: 900, y: 300, col: M.skyLow, a: 0.5 });
const GOLD = () => E.cHalo, SUN = () => mix(E.cFlame, E.cFlameCore, 0.45), COOLD = () => mix("#ffffff", E.vig, 0.72);
const strength = (kind, o) => ({ sun: kind === "gold" ? 1 - (o.drain ?? 0) : 0, day: kind === "morning" ? 1 : kind === "drained" ? 0.6 : 0, fire: o.fire ?? (kind === "gold" ? 0.62 * (1 - 0.85 * (o.drain ?? 0)) : { morning: 0.3, drained: 0.1, ember: 0.22, candle: 0.2 }[kind] ?? 0.2), dust: (o.dust ?? 1) });

// ================================================================ parts of the kitchen
// outside through an opening: sky, hill, (night: the lane's wall and a chestnut)
function outside(x0, y0, x1, y1, t, o = {}) {
  const w = x1 - x0, h = y1 - y0, X = (u) => x0 + u * w, Y = (v) => y0 + v * h; let s = `<path d="${poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])}" fill="${M.skyLow}"/>`;
  if (o.night) {
    const blue = mix(M.sky, E.irisB, 0), hi = mix(M.skyLow, E.halo, 0.3), wl = mix(M.stone, hi, 0.45), wd = mix(E.vig, M.skyLow, 0.5);
    s = fill(poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), mix(blue, hi, 0.5)) + fill(blob(X(0.35), Y(0.42), w * 0.62, h * 0.2, 5), hi, 0.75) + fill(blob(X(0.3), Y(0.45), w * 0.38, h * 0.1, 8), mix(hi, E.rim, 0.25), 0.55);
    for (let i = 0; i < 9; i++) s += `<path d="M${f0(X(hash(i * 3.1)))},${f0(Y(0.34 * hash(i * 5.7)))}h.1" stroke="${E.rim}" stroke-width="${3 + (i % 3)}" stroke-linecap="round" opacity="${0.5 + 0.1 * Math.round(4 * hash(Math.floor(t * 2) + i))}"/>`;
    s += fill(sm([[X(-0.1), Y(0.62)], [X(0.2), Y(0.52)], [X(0.5), Y(0.58)], [X(0.8), Y(0.5)], [X(1.1), Y(0.56)], [X(1.1), Y(1)], [X(-0.1), Y(1)]], true, 0.4), wd);
    const lf = (cx, cy, r, sd) => { const sway = Math.sin(t * 0.9 + sd) * 4, L = blob(cx + sway, cy, r, r * 0.78, sd, 0.2, 15); let b = ""; for (let i = 0; i < 12; i++) { const a = hash(sd + i) * 6.3, q = r * (0.3 + 0.62 * hash(sd + i * 3)); b += `M${f0(cx + sway + Math.cos(a) * q)},${f0(cy + Math.sin(a) * q * 0.78)}l${f0(r * 0.16)},${f0(-r * 0.09)}l${f0(r * 0.02)},${f0(r * 0.17)}z`; } return fill(L, mix(E.vig, M.leafD, 0.4)) + fill(b, mix(M.leafD, hi, 0.45), 0.8) + inkd(L, 4, sd); };
    const tr = sm([[X(0.8), Y(0.78)], [X(0.84), Y(0.55)], [X(0.76), Y(0.36)], [X(0.7), Y(0.22)], [X(0.76), Y(0.2)], [X(0.84), Y(0.3)], [X(0.9), Y(0.16)], [X(0.96), Y(0.18)], [X(0.95), Y(0.4)], [X(0.98), Y(0.6)], [X(1.04), Y(0.8)]], true, 0.5);
    s += cel(tr, mix(E.vig, M.bark, 0.45), { lit: mix(M.bark, hi, 0.6), sh: E.vig, dx: 12, dy: 0, l: 5, w: 5 }) + lf(X(0.66), Y(0.12), w * 0.27, 3) + lf(X(0.98), Y(0.08), w * 0.3, 7) + lf(X(0.42), Y(0.02), w * 0.2, 11);
    s += K.granite([X(-0.1), Y(0.66), X(1.1), Y(0.83)], 23, { s: 0.42, k: 0.7 }) + fill(poly([[X(-0.1), Y(0.66)], [X(1.1), Y(0.66)], [X(1.1), Y(0.83)], [X(-0.1), Y(0.83)]]), mix(M.sky, hi, 0.35), 0.5) + line(sm([[X(-0.1), Y(0.655)], [X(0.25), Y(0.665)], [X(0.55), Y(0.65)], [X(1.1), Y(0.665)]], false), mix(M.moss, hi, 0.4), 13) + line(sm([[X(-0.1), Y(0.648)], [X(0.25), Y(0.658)], [X(0.55), Y(0.643)], [X(1.1), Y(0.658)]], false), mix(hi, E.rim, 0.4), 3.5);
    s += fill(poly([[X(-0.1), Y(0.83)], [X(1.1), Y(0.83)], [X(1.1), Y(1.02)], [X(-0.1), Y(1.02)]]), mix(M.mudD, hi, 0.28)) + fill(sm([[X(0.05), Y(0.9)], [X(0.4), Y(0.87)], [X(0.62), Y(0.9)], [X(0.35), Y(0.93)]]), mix(hi, E.rim, 0.25), 0.8) + line(`M${f0(X(0.1))},${f0(Y(0.96))}q${f0(w * 0.4)},-12 ${f0(w * 0.8)},4`, E.vig, 6, 0.6);
    return s;
  }
  s += fill(poly([[x0, y0], [x1, y0], [x1, Y(0.42)], [x0, Y(0.5)]]), M.sky) + fill(blob(X(0.7), Y(0.28), w * 0.4, h * 0.1, 4), M.cloud, 0.9) + fill(sm([[X(-0.1), Y(0.66)], [X(0.3), Y(0.54)], [X(0.7), Y(0.62)], [X(1.1), Y(0.52)], [X(1.1), Y(1.1)], [X(-0.1), Y(1.1)]], true, 0.4), M.hill) + fill(sm([[X(-0.1), Y(0.8)], [X(0.4), Y(0.74)], [X(1.1), Y(0.86)], [X(1.1), Y(1.1)], [X(-0.1), Y(1.1)]], true, 0.4), M.hillD);
  return s;
}
// the small window over the sink stone, deep in the wall
function smallWindow(x0, y0, x1, y1, t) {
  const g = 26, o = rc(x0 - g, y0 - g, x1 + g, y1 + g * 1.1, 4, 3, 80), cx = (x0 + x1) / 2, cy = lerp(y0, y1, 0.5), wd = (a, b, c, d, s) => cel(rc(a, b, c, d, s, 1.5, 60), M.wood, { sh: M.woodD, lit: M.woodLit, dx: 3, dy: 3, l: 3, w: 4, seed: s });
  return cel(o, M.graniteLit, { sh: M.graniteD, dx: 0, dy: 0, l: 0, w: 5.5 }) + fill(poly([[x0 - g, y0 - g], [x1 + g, y0 - g], [x1, y0], [x0, y0]]), M.graniteD) + fill(poly([[x1 + g, y0 - g], [x1 + g, y1 + g], [x1, y1], [x1, y0]]), mix(M.granite, M.graniteD, 0.4)) + line(`M${x0 - g},${y0 - g}L${x0},${y0}M${x1 + g},${y0 - g}L${x1},${y0}M${x0 - g},${y1 + g}L${x0},${y1}M${x1 + g},${y1 + g}L${x1},${y1}`, E.ink, 3)
    + clipTo(poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), outside(x0, y0, x1, y1, t) + fill(poly([[x0 + 10, y1], [x0 + 60, y0], [x0 + 88, y0], [x0 + 38, y1]]), M.glassLit, 0.4)) + wd(x0 - 4, y0 - 6, x1 + 4, y0 + 8, 1) + wd(x0 - 6, y0 - 2, x0 + 8, y1 + 2, 2) + wd(x1 - 8, y0 - 2, x1 + 6, y1 + 2, 3) + wd(cx - 6, y0, cx + 6, y1, 5) + wd(x0, cy - 6, x1, cy + 6, 6) + wd(x0 - 8, y1 - 8, x1 + 8, y1 + 9, 7);
}
// the open hearth: platform, black back, lintel, hood, chain, pot, fire. x0..x1 = the opening, y0 = under the lintel, y1 = the hearth stone
function hearth(x0, y0, x1, y1, t, p, o = {}) {
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, F = fire(t, { x: cx, y: y1 - 10, w: w * 0.62, h: h * (0.3 + 0.36 * p), power: p, halo: 0, seed: 3 }), k = F.light.k, top = o.top ?? y0 - 260, g = 28;
  const op = rc(x0, y0, x1, y1, 7, 4, 90), pr = w * 0.21, px = cx, py = y1 - h * 0.4, soot = mix(M.soot, E.ink, 0.35);
  let back = ""; for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) back += rc(x0 + w * (i / 4 - 0.12 * (r % 2)) + 5, y0 + h * r / 5 + 4, x0 + w * ((i + 1) / 4 - 0.12 * (r % 2)) - 4, y0 + h * (r + 1) / 5 - 3, r * 7 + i, 3, 60);
  let s = cel(sm([[x0 - g * 1.2, y0 - 40], [x0 - g + 4, y0 - 150], [x0 + w * 0.06, top], [x1 - w * 0.2, top], [x1 - w * 0.02, y0 - 150], [x1 + g * 0.9, y0 - 40]], true, 0.12), M.plaster, { sh: M.plasterD, dx: 22, dy: 0, l: 4, w: 6, seed: 5, inner: fill(blob(cx - 10, y0 - 60, w * 0.42, 70, 9), M.soot, 0.3) + fill(blob(cx - 30, y0 - 150, w * 0.2, 80, 12), M.soot, 0.2) + line(`M${f0(x0 + 40)},${f0(top + 30)}l12,40l-9,36l16,50M${f0(x1 - 60)},${f0(y0 - 150)}l-14,34l10,30`, mix(M.plasterD, E.ink, 0.3), 3) });
  s += fill(op, soot) + clipTo(op, fill(back, mix(M.hearth, M.soot, 0.72 - 0.25 * k)) + glow(cx, y1 - 20, w * 0.75, E.cFlameEdge, 0.75 * k, 1) + F.svg
    + line(`M${f0(px)},${f0(y0 - 10)}V${f0(py - pr * 1.05)}`, E.ink, 11) + line(`M${f0(px)},${f0(y0 - 10)}V${f0(py - pr * 1.05)}`, M.iron, 5, 1).replace("/>", ' stroke-dasharray="10 9"/>')
    + line(`M${f0(px - pr * 0.9)},${f0(py - pr * 0.42)}Q${f0(px)},${f0(py - pr * 1.75)} ${f0(px + pr * 0.9)},${f0(py - pr * 0.42)}`, E.ink, 8)
    + cel(sm([[px - pr * 0.92, py - pr * 0.5], [px + pr * 0.92, py - pr * 0.5], [px + pr * 0.86, py - pr * 0.3], [px + pr * 1.08, py + pr * 0.25], [px + pr * 0.7, py + pr * 0.86], [px, py + pr * 0.98], [px - pr * 0.7, py + pr * 0.86], [px - pr * 1.08, py + pr * 0.25], [px - pr * 0.86, py - pr * 0.3]], true, 0.5), mix(M.iron, M.soot, 0.35), { sh: mix(M.soot, E.cFlameEdge, 0.35 * k), lit: mix(M.iron, M.graniteLit, 0.35), dx: 0, dy: -12, l: 0, w: 5, inner: line(`M${f0(px - pr * 0.62)},${f0(py - pr * 0.1)}q${f0(-pr * 0.16)},${f0(pr * 0.3)} ${f0(pr * 0.02)},${f0(pr * 0.6)}`, mix(M.iron, M.graniteLit, 0.6), 6) }) + fill(ell(px, py - pr * 0.5, pr * 0.92, pr * 0.16), mix(M.soot, E.ink, 0.4)) + line(ell(px, py - pr * 0.5, pr * 0.92, pr * 0.16), M.iron, 5));
  s += K.steam(px, py - pr * 0.5, h * 0.36, t, 0.3 * ss(0, 0.3, p), 2) + inkd(op, 6.5, 8);
  const st = (a, b, c, d, sd) => cel(rc(a, b, c, d, sd, 5, 70), mix(M.granite, M.graniteLit, 0.3 * hash(sd)), { sh: M.graniteD, lit: M.graniteLit, dx: 10, dy: 10, l: 4, w: 5.5, seed: sd, inner: line(Array.from({ length: 6 }, (_, i) => `M${f0(lerp(a, c, hash(sd + i)))},${f0(lerp(b, d, hash(sd + i * 3)))}l4,1`).join(""), M.graniteD, 4) });
  s += st(x1 + 2, y0 + h * 0.03, x1 + g + 8, y0 + h * 0.36, 31) + st(x1 + 4, y0 + h * 0.37, x1 + g + 4, y0 + h * 0.7, 32) + st(x1 + 2, y0 + h * 0.71, x1 + g + 9, y1 - 2, 33);
  s += K.plank([[x0 - 40, y0 - 52], [x1 + g + 20, y0 - 50], [x1 + g + 20, y0 + 6], [x0 - 40, y0 + 4]], 12, { c: mix(M.wood, M.woodD, 0.35), dy: 12 }) + fill(ell(x1 - w * 0.12, y0 - 62, 15, 17, 3), M.clay) + inkd(ell(x1 - w * 0.12, y0 - 62, 15, 17, 3), 4) + line(`M${f0(x1 - w * 0.12)},${f0(y0 - 74)}v-14`, E.ink, 4) + line(`M${f0(x1 - w * 0.12 - 9)},${f0(y0 - 62)}h18`, M.plaster, 4);
  // the hearth stone
  s += st(x0 - 60, y1 - 4, x1 + g + 24, y1 + 46, 41) + (k > 0.05 ? ramp([[x0 - 60, y1 - 2], [x1 + g + 20, y1 - 2], [x1 + g + 20, y1 + 24], [x0 - 60, y1 + 24]], E.cHalo, 0.6 * k, 0.2 * k, [cx, y1], [cx + w, y1]) : "");
  return { svg: s, k, at: [cx, y1 - h * 0.25] };
}
// chalk lines on wood: broken grain, never a clean stroke
export function tally(x0, y, len, u, seed = 1, w = 14) { if (u <= 0.01) return ""; const N = 9, p = Array.from({ length: N }, (_, i) => [x0 + len * u * i / (N - 1), y + jt(seed + i, w * 0.22) - i * len * 0.004 + jt(seed, w * 0.35) * (i / N)]), d = poly(p, false); let g = ""; for (let i = 0; i < 7; i++) { const q = hash(seed + i * 3) * len * u; g += `M${f0(x0 + q)},${f0(y + jt(seed + i, w * 0.5))}l${f0(w * 0.9)},${f0(jt(i, 2))}`; } let c = ""; for (let i = 0; i < 5; i++) c += `M${f0(x0 + hash(seed + i * 7) * len * u)},${f0(y + w * (0.8 + hash(seed + i) * 1.6))}h.1`; return line(d, SC.M.chalkD, w * 1.15, 0.5) + line(d, SC.M.chalk, w * 0.82) + line(g, mix(SC.M.wood, SC.M.chalkD, 0.35), w * 0.16, 0.75) + line(c, SC.M.chalk, w * 0.26, 0.7); }
// a wooden table top seen from the front, its boards running left to right
function tableTop(o) {
  const { yb, yf, bl = 10, br = 1070, fl = -90, fr = 1170, rows = 4, edge = 52, seed = 1, k = 1, c = mix(M.wood, M.woodLit, 0.42), soft = false } = o, P = (u, v) => [lerp(lerp(bl, fl, v), lerp(br, fr, v), u), lerp(yb, yf, v)], V = (i) => Math.pow(i / rows, 1.35), top = poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)]); let F = ["", ""], ln = "", s = "", cut = "", nl = "";
  for (let i = 0; i < rows; i++) { const q = [P(0, V(i)), P(1, V(i)), P(1, V(i + 1)), P(0, V(i + 1))], d = quad(q, seed + i, 2.5 * k, 220, 0.1); F[i % 2] += d; ln += `M${f0(q[3][0])},${f0(q[3][1])}` + sm(SC.wob([q[3], q[2]], seed + i, 3 * k, 200).slice(0, 6).map((p) => [p.x, p.y]).concat([q[2]]), false, 0.2).replace(/^M/, "L"); }
  s += fill(top, c) + clipTo(top, fill(F[1], mix(c, M.wood, 0.28)) + fill(F[0], mix(c, M.woodLit, 0.14)));
  let g1 = "", g2 = ""; for (let i = 0; i < rows; i++) { const v0 = V(i), v1 = V(i + 1); for (let j = 0; j < 11; j++) { const u = hash(seed + i * 13 + j) * 0.85, v = lerp(v0, v1, 0.18 + 0.64 * hash(seed + i * 5 + j * 3)), a = P(u, v), L = (90 + 200 * hash(seed + j)) * k, h = `M${f0(a[0])},${f0(a[1])}q${f0(L / 2)},${f0(jt(seed + i + j, 7 * k))} ${f0(L)},${f0(jt(seed + j * 2, 3))}`; if (j < 7) g1 += h; else g2 += h; } const kn = P(0.12 + 0.76 * hash(seed + i * 17), (v0 + v1) / 2), r = (P(0, v1)[1] - P(0, v0)[1]) * 0.17; if (i % 2 === 0) { cut += ell(kn[0], kn[1], r * 2.4, r, i) + ell(kn[0], kn[1], r * 1.1, r * 0.5, i + 1); } for (const u of [0.05, 0.95]) { const a = P(u, (v0 + v1) / 2); nl += `M${f0(a[0])},${f0(a[1])}h.1`; } }
  for (let i = 0; i < 6; i++) { const a = P(0.25 + 0.5 * hash(seed + i * 2.7), 0.35 + 0.55 * hash(seed + i * 4.1)); cut += `M${f0(a[0])},${f0(a[1])}l${f0(jt(seed + i, 46 * k))},${f0(16 * k * hash(i + seed))}`; }
  if (!soft) s += clipTo(top, line(g1, mix(M.wood, M.woodD, 0.35), 3.4 * k, 0.62) + line(g2, M.woodLit, 3 * k, 0.7) + line(cut, mix(M.wood, M.woodD, 0.7), 3 * k, 0.7) + line(nl, E.ink, 8 * k, 0.7) + (o.rings ?? []).map(([x, y, r]) => line(ell(x, y, r, r * 0.3, x), M.woodD, 5 * k, 0.35)).join(""));
  s += line(ln, E.ink, 4 * k, soft ? 0.5 : 0.9);
  if (edge) { const a = P(0, 1), b = P(1, 1); s += K.plank([[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + edge], [a[0], a[1] + edge]], seed + 9, { c: mix(M.wood, M.woodD, 0.18), lit: M.woodLit, l: 7, dy: 12, w: 6 * Math.sqrt(k), n: 16 }); }
  return s + inkd(poly([P(0, 0), P(1, 0)], false), 6 * Math.sqrt(k), seed);
}
const crumbs = (x, y, w, n, seed, c = M.bread) => line(Array.from({ length: n }, (_, i) => `M${f0(x + jt(seed + i, w))},${f0(y + jt(seed + i * 3, w * 0.22))}l${f0(2 + 4 * hash(i))},1`).join(""), c, 6) + line(Array.from({ length: f0(n / 2) }, (_, i) => `M${f0(x + jt(seed + i * 5, w))},${f0(y + jt(seed + i * 7, w * 0.22))}h.1`).join(""), mix(c, M.flour, 0.5), 5);
function flourBoard(x, y, w, ring = 1) { const h = w * 0.3, d = quad([[x - w * 0.42, y - h / 2], [x + w * 0.42, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], 4, 2, 90); return cel(d, M.woodLit, { sh: M.wood, dx: 4, dy: 9, w: 5, l: 3, inner: fill(blob(x, y - 2, w * 0.4, h * 0.38, 6, 0.12, 17), M.flour) + fill(blob(x + 12, y + 8, w * 0.3, h * 0.2, 8, 0.12, 15), mix(M.flour, M.plasterD, 0.35), 0.45) + line(ell(x, y, w * 0.25, h * 0.24, 3, 0.03), mix(M.wood, M.flour, 0.25), 8, ring) + line(ell(x, y - 4, w * 0.265, h * 0.255, 4, 0.03), M.linenL, 3, 0.8 * ring) }) + line(Array.from({ length: 12 }, (_, i) => `M${f0(x + jt(i * 3, w * 0.6))},${f0(y + h * 0.62 + jt(i, 12))}h.1`).join(""), M.flour, 6, 0.9); }
// ceiling: dark boards, joists coming at us, one big chestnut beam across at y
function ceiling(y, seed = 1, o = {}) { const v = [540, y + 260], d = poly([[-90, -90], [1170, -90], [1170, y], [-90, y]]), P = (x) => { const u = (x - v[0]); return [v[0] + u * 2.6, -90]; }; let s = fill(d, mix(M.woodD, E.ink, 0.35)), l = ""; for (let i = -6; i <= 6; i++) { const x = 540 + i * 105, a = P(x); l += `M${f0(x)},${y}L${f0(a[0])},${a[1]}`; } s += line(l, E.ink, 5, 0.8) + line(l, M.woodD, 3, 0.7).replace("<path", '<path transform="translate(8 0)"');
  for (const x of o.joists ?? [150, 520, 890]) { const a = P(x - 34), b = P(x + 34); s += K.plank([[a[0], a[1]], [x - 34, y], [x + 34, y], [b[0], b[1]]], seed + x, { c: mix(M.wood, M.woodD, 0.5), dx: 14, dy: 0, w: 6, knot: false }); }
  return s + K.plank([[-95, y - 8], [1175, y - 14], [1175, y + 66], [-95, y + 72]], seed + 3, { c: mix(M.wood, M.woodD, 0.28), dy: 22, w: 7.5, n: 22 }); }
const wallShade = (k, o = {}) => dusk(o.x ?? 600, o.y ?? 860, o.r0 ?? 380, o.r1 ?? 1180, { morning: mix(M.graniteD, E.vig, 0.15), drained: mix(M.graniteD, E.vig, 0.1), gold: mix(M.woodD, M.wood, 0.35), ember: mix(E.vig, M.woodD, 0.12), candle: E.vig }[k] ?? E.vig, o.k ?? 0.85, 1.25);
// a soft, dark room behind a big face or hand: big quiet shapes, no ink
function softRoom(y, t, S, o = {}) { const w = mix(M.plaster, M.plasterD, 0.55), d = o.dark ?? 0.42, q = (c, u = d) => mix(c, E.vig, u); let s = fill(poly([[-90, -90], [1170, -90], [1170, y + 40], [-90, y + 40]]), q(w));
  s += fill(sm([[-90, 470], [120, 520], [230, 720], [180, 950], [260, y + 40], [-90, y + 40]], true, 0.4), q(M.granite, d + 0.16)) + fill(rc(-60, 760, 120, 860, 3) + rc(-90, 880, 190, 990, 4) + rc(-50, 1010, 170, 1110, 5), q(M.graniteLit, d + 0.12), 0.55) + fill(sm([[1170, 420], [1010, 520], [960, 800], [1020, 1020], [980, y + 40], [1170, y + 40]], true, 0.4), q(M.granite, d + 0.14)) + fill(rc(1000, 640, 1170, 750, 6) + rc(1030, 770, 1170, 880, 7) + rc(1000, 1030, 1170, 1140, 8), q(M.graniteLit, d + 0.12), 0.5);
  s += fill(poly([[-90, -90], [1170, -90], [1170, 300], [-90, 330]]), q(M.woodD, d + 0.15)) + fill(rc(-90, 300, 1170, 400, 9, 5, 200), q(M.wood, d + 0.1)) + fill(poly([[-90, 306], [1170, 300], [1170, 318], [-90, 326]]), q(M.woodLit, d + 0.1), 0.6);
  if (o.win) { const [a, b, c, e] = o.win; s += fill(rc(a - 24, b - 24, c + 24, e + 24, 2), q(M.graniteLit, d - 0.12)) + fill(rc(a, b, c, e, 3), mix(M.skyLow, E.vig, 0.1 + d * 0.3)) + fill(rc(a, (b + e) / 2 - 9, c, (b + e) / 2 + 9, 4) + rc((a + c) / 2 - 8, b, (a + c) / 2 + 8, e, 5), q(M.woodD)) + glow((a + c) / 2, (b + e) / 2, 420, mix(M.skyLow, SUN(), S.sun), 0.3 + 0.35 * S.sun); }
  if (o.fire !== false) s += glow(-20, 1010, 420, E.cHalo, 0.7 * S.fire + 0.05, 1.1);
  return s; }

// ================================================================ the views
const KV = {
  TABLE(t, o, S, V, at) {
    const lines = o.lines ?? 10, hp = hearth(-66, 720, 226, 1096, t, S.fire, { top: 440 }), cx = V.post.x, soup = o.soup ?? [0.85, 0.85], bowls = o.bowls ?? true, gold = S.sun; let b = "", T = "";
    b += K.granite([-90, 380, 1170, 1330], 11, { skip: (x, y, w, h) => (x > 330 && x + w < 880 && y > 780) || (x + w < 226 && y > 500) || x > 1060 });
    b += K.plaster([[262, 470], [420, 446], [520, 470], [530, 730], [720, 744], [728, 500], [850, 458], [948, 520], [950, 760], [918, 900], [950, 1080], [900, 1345], [290, 1345], [262, 1180], [286, 980], [256, 760]], 5, { cracks: 5 });
    b += ceiling(372, 2);
    b += smallWindow(544, 500, 694, 706, t);
    // sink stone, jug, cloth
    b += cel(rc(500, 752, 740, 800, 6, 4, 70), mix(M.granite, M.graniteLit, 0.4), { sh: M.graniteD, dx: 8, dy: 13, l: 5, w: 6 }) + K.jug(700, 756, 82) + cel(sm([[536, 750], [600, 748], [604, 800], [596, 856], [574, 846], [552, 860], [534, 850], [538, 800]], true, 0.3), M.linenC, { sh: M.plasterD, dx: 8, dy: 6, l: 0, w: 4.5, inner: line("M534,834h72M536,824h68", M.red, 4) });
    // two coats on pegs
    b += line("M296,520H486", E.ink, 24) + line("M296,518H486", M.wood, 15) + line("M298,513H484", M.woodLit, 4, 0.8) + K.coat(346, 530, 118, 235, mix(M.shawlD, M.wood, 0.3), { seed: 3, patch: true }) + K.coat(448, 530, 84, 158, mix(M.blanket, M.blanketD, 0.35), { seed: 5 });
    // shelf with the wooden horse he carved for her
    b += K.plank([[742, 566], [902, 566], [902, 588], [742, 588]], 8, { w: 5, dy: 7, knot: false }) + line("M764,590l0,34l26,-32M880,590l0,34l-26,-32", E.ink, 6) + K.horse(836, 562, 0.78) + cel(rc(758, 524, 786, 566, 4, 2, 40), M.clay, { sh: M.clayD, lit: M.clayL, dx: 6, dy: 3, l: 3, w: 4 }) + line("M764,520q8,-18 4,-30M774,520q4,-16 14,-26", M.leaf, 5);
    b += K.onions(262, 440, 7, 0.92, 2) + K.peppers(512, 440, 6, 0.8, 4) + K.corn(716, 474, 0.78, 3);
    // the door post and the bright strip of the doorway behind it
    b += clipTo(poly([[1040, 380], [1170, 380], [1170, 1345], [1040, 1345]]), outside(1040, 460, 1170, 1345, t)) + K.plank([[1046, 950], [1170, 940], [1170, 1345], [1046, 1345]], 14, { c: mix(M.wood, M.woodD, 0.2), n: 9 }) + inkd("M1046,1030H1170M1108,950V1345", 4);
    b += K.plank([[956, 392], [956, 1345], [1048, 1345], [1048, 392]], 21, { c: mix(M.wood, M.woodLit, 0.14), dx: 14, dy: 0, w: 7, n: 14, knot: false });
    at.post = (i) => [cx - 30, lerp(V.post.y0, V.post.y1, i / 10)]; for (let i = 0; i < Math.min(11, Math.ceil(lines + (o.drawing ?? 0))); i++) { const p = at.post(i); b += tally(p[0], p[1] + (i < 5 ? -5 : 5), 58, i < lines ? 1 : o.drawing, i * 5 + 2, 9); }
    if (o.cross ?? gold < 0.01) b += fill(ell(918, 1196, 60, 16), E.ink, 0.4) + K.crossLean(900, 1200, 600, 5);
    b += hp.svg;
    // under the table: floor, bench
    b += K.slabs(1330, 2010, 540, 4, { rows: 5 }) + ramp([[-90, 1330], [1170, 1330], [1170, 2010], [-90, 2010]], mix(E.ink, M.woodD, 0.3), 0.75, 0.25, [540, 1560], [540, 1960], "normal") + K.plank([[150, 1606], [930, 1606], [930, 1660], [150, 1660]], 31, { c: M.woodD, dy: 14 }) + [210, 850].map((x) => K.plank([[x - 26, 1655], [x - 34, 1850], [x + 24, 1850], [x + 26, 1655]], x, { c: M.woodD, dx: 14, dy: 0, n: 5, knot: false })).join("");
    // light on the walls
    if (S.fire > 0.04) b += glow(110, 1010, 480, E.cHalo, 0.5 * hp.k, 1);
    b += wallShade(o.light, { x: 620, y: 900, r0: 330, r1: 1150 });
    if (S.sun > 0.01) b += `<g opacity="${Math.round(S.sun * 100) / 100}">${ramp([[1170, 470], [1170, 1290], [270, 1345], [262, 900]], SUN(), 0.62, 0.05, [1100, 900], [300, 1150], "soft-light")}${glow(1080, 860, 520, E.cHalo, 0.5, 1.4)}${fill(poly([[296, 1010], [366, 1000], [366, 1130], [296, 1146]]) + poly([[380, 998], [452, 990], [452, 1112], [380, 1126]]) + poly([[296, 1162], [366, 1146], [366, 1274], [296, 1296]]) + poly([[380, 1142], [452, 1128], [452, 1254], [380, 1270]]), SUN(), 0.4).replace("/>", ' style="mix-blend-mode:soft-light"/>')}</g>`;
    if (S.day > 0.01) b += glow(618, 610, 430, M.skyLow, 0.42 * S.day, 1.05);
    // the table
    const legs = [[30, 74], [952, 1002]].map(([a, c]) => K.plank([[a, 1590], [a + 8, 2000], [c + 38, 2000], [c + 46, 1590]], a, { c: mix(M.wood, M.woodD, 0.3), dx: 18, dy: 0, w: 7 })).join("");
    T += legs + K.plank([[-40, 1546], [1120, 1546], [1100, 1612], [-20, 1612]], 17, { c: mix(M.wood, M.woodD, 0.55), dy: 16 }) + tableTop({ yb: 1292, yf: 1498, bl: 46, br: 1034, fl: -70, fr: 1150, rows: 4, edge: 56, seed: 6, rings: [[540, 1440, 60], [300, 1470, 56]] });
    if (S.sun > 0.01) T += `<g opacity="${Math.round(S.sun * 100) / 100}">${ramp([[1034, 1292], [1150, 1498], [250, 1498], [330, 1292]], SUN(), 0.7, 0, [1080, 1400], [260, 1400], "soft-light")}${glow(860, 1390, 380, SUN(), 0.3, 0.26)}</g>`;
    if (S.day > 0.01) T += glow(600, 1370, 420, M.skyLow, 0.26 * S.day, 0.22);
    const put = (x, y, w, s) => fill(ell(x + w * 0.12, y + w * 0.47, w * 0.52, w * 0.1), E.ink, 0.4) + s;
    if (o.bread ?? true) { T += put(600, 1330, 110, K.loaf(600, 1362, 142)) + crumbs(620, 1412, 60, 10, 4); }
    if (o.tower) { const n = o.tower, x = 176; let y = 1404 - 50; T += put(x, 1356, 130, ""); for (let i = 0; i < n; i++) { T += K.bowl(x + jt(i * 3 + 2, 7), y, 132, { who: i % 3 === 0 ? "boy" : i % 3 === 1 ? "girl" : "", soup: 0, seed: i }); y -= 40; } at.tower = [x, y + 20]; T += crumbs(300, 1440, 90, 12, 9); }
    if (bowls) { const [bx, by, bw] = V.bowl; T += put(bx, by, bw, K.bowl(bx, by, bw, { who: "boy", soup: soup[0] })) + K.steam(bx, by - 8, 150, t, 0.28 * soup[0], 1); if (!o.flour) T += put(764, 1386, 146, K.bowl(764, 1386, 146, { who: "girl", soup: soup[1], seed: 4 })) + K.steam(764, 1378, 150, t, 0.28 * soup[1], 5); }
    if (o.flour) T += flourBoard(790, 1416, 330, 1) + K.loaf(560, 1470, 0.1);
    Object.assign(at, { fire: hp.at, window: [619, 603], coats: [396, 620], bowlHer: [764, 1386, 146], flour: [790, 1416, 330], feet: [400, 1840], feetHer: [780, 1850], edge: [540, 1498], corner: [900, 1200, 600] });
    return { back: b, table: T };
  },
  CUFF(t, o, S, V, at) {
    at.edge = [540, 640];
    let b = softRoom(640, t, S, { win: [640, 420, 930, 620], dark: 0.36 }) + wallShade(o.light, { x: 700, y: 700, k: 0.5 }) + tableTop({ yb: 632, yf: 2010, bl: -260, br: 1340, fl: -900, fr: 1980, rows: 5, edge: 0, seed: 12, k: 2.1, rings: [[860, 1560, 170]] });
    b += fill(ell(210, 800, 210, 50), E.ink, 0.35) + K.bowl(180, 700, 330, { who: "girl", soup: 0.8, ln: 8 }) + K.steam(180, 690, 260, t, 0.25, 3) + crumbs(900, 860, 130, 12, 5) + ramp([[-90, 632], [1170, 632], [1170, 1500], [-90, 1500]], mix(M.skyLow, SUN(), S.sun), 0.4 * (S.day + S.sun), 0, [800, 640], [500, 1400], "soft-light") + dusk(540, 1080, 420, 1250, mix(M.woodD, E.vig, 0.3), 0.7, 1.2);
    return { back: b };
  },
  POST(t, o, S, V, at) {
    const L = V.lines, n = o.lines ?? 10, Y = (i) => L.y0 + i * L.dy + (i < 5 ? -12 : i < 10 ? 8 : 10); at.line = (i) => [L.x, Y(i), L.x + L.len];
    let b = K.granite([-90, -90, 340, 2010], 41, { s: 1.75, k: 1.6 }) + K.plaster([[-90, 380], [120, 410], [250, 520], [300, 760], [262, 1000], [296, 1250], [200, 1480], [40, 1530], [-90, 1500]], 7, { a: 20, per: 90 });
    b += K.coat(76, 640, 250, 620, mix(M.blanket, M.blanketD, 0.35), { seed: 5 }) + line("M-90,628H200", E.ink, 40) + line("M-90,626H200", M.wood, 27) + line("M-90,616H198", M.woodLit, 6, 0.7);
    b += clipTo(poly([[820, -90], [1170, -90], [1170, 2010], [820, 2010]]), outside(780, 120, 1170, 1700, t)) + K.plank([[846, 1180], [1170, 1160], [1170, 2010], [846, 2010]], 14, { c: mix(M.wood, M.woodD, 0.2), n: 12, w: 9, dx: 12, dy: 14 }) + inkd("M1010,1180V2010M846,1330H1170", 7) + line("M800,1430h230", E.ink, 44) + line("M800,1426h226", M.iron, 30) + line("M806,1417h210", M.graniteLit, 5, 0.5) + line("M880,1427h.1M960,1427h.1", E.ink, 15);
    b += K.plank([[322, -95], [330, 2015], [838, 2015], [830, -95]], 23, { c: mix(M.wood, M.woodLit, 0.16), dx: 44, dy: 0, l: 10, w: 11, n: 46, knot: false, inner: line(Array.from({ length: 9 }, (_, i) => `M${f0(360 + 440 * hash(i * 3))},${f0(120 + 1700 * hash(i * 7))}q${f0(jt(i, 14))},120 ${f0(jt(i + 4, 20))},${f0(180 + 240 * hash(i))}`).join(""), mix(M.wood, M.woodD, 0.6), 7, 0.5) + line(ell(420, 520, 40, 80, 3) + ell(420, 520, 18, 42, 5) + ell(740, 1640, 36, 66, 6), mix(M.woodD, E.ink, 0.2), 7, 0.75) + fill(poly([[330, 1500], [420, 1540], [384, 1900], [330, 1960]]), M.woodD, 0.35) });
    b += dusk(600, 1050, 460, 1250, mix(M.graniteD, E.vig, 0.2), 0.8, 1.3) + ramp([[1170, -90], [1170, 2010], [560, 2010], [560, -90]], M.skyLow, 0.34, 0, [1100, 900], [600, 900]);
    for (let i = 0; i < Math.min(11, Math.ceil(n + (o.drawing ?? 0))); i++) b += tally(L.x, Y(i), L.len, i < n ? 1 : o.drawing, i * 5 + 2, 19);
    return { back: b };
  },
  SOUPB: (t, o, S, V, at) => KV.soupView(t, o, S, V, at, 540, [650, 440, 900, 640]),
  SOUPI: (t, o, S, V, at) => KV.soupView(t, o, S, V, at, 520, [130, 440, 350, 630]),
  soupView(t, o, S, V, at, cx, win) {
    at.edge = [540, 1316];
    let b = softRoom(1316, t, S, { win, dark: 0.5 }) + dusk(cx, 830, 330, 1080, E.vig, 0.55, 1.2);
    let T = tableTop({ yb: 1316, yf: 2010, bl: -60, br: 1140, fl: -560, fr: 1640, rows: 4, edge: 0, seed: 22, k: 1.7 }) + fill(ell(cx + 40, 1660, 420, 92), E.ink, 0.42) + dusk(cx, 1480, 420, 1000, mix(M.woodD, E.vig, 0.4), 0.7, 0.9).replace(/y="-90"/, 'y="1316"').replace('height="2100"', 'height="700"') + crumbs(160, 1640, 110, 9, 3) + crumbs(930, 1560, 90, 7, 7);
    if (S.sun > 0.01) T += ramp([[60, 1316], [520, 1316], [360, 2010], [-300, 2010]], SUN(), 0.75 * S.sun, 0.2 * S.sun, [300, 1316], [100, 1900], "soft-light");
    return { back: b, table: T };
  },
  FEED(t, o, S, V, at) {
    const y = V.tableEdge, D = (c, u) => mix(c, E.vig, u); at.edge = [540, y];
    let b = softRoom(500, t, S, { win: [90, 210, 330, 420], dark: 0.4 }) + fill(poly([[-90, y - 60], [1170, y - 60], [1170, 2010], [-90, 2010]]), D(M.graniteD, 0.62));
    b += fill(poly([[-90, 1330], [1170, 1330], [1170, 2010], [-90, 2010]]), D(M.granite, 0.52)) + fill(poly([[-90, 1330], [470, 1330], [250, 1660], [-90, 1700]]), mix(M.graniteLit, M.skyLow, 0.3), 0.34) + line("M-90,1470H1170M-90,1660H1170M240,1330L160,1470M620,1330L640,1470M960,1330L1030,1470M420,1470L340,1660M820,1470L880,1660M150,1660L20,1920M640,1660L660,1920", D(M.graniteD, 0.75), 7, 0.8);
    b += fill(rc(-90, 1130, 1170, 1210, 5, 4, 200), D(M.woodD, 0.35)) + fill(rc(120, 1210, 200, 1520, 6), D(M.woodD, 0.45)) + line("M-90,1134H1170", D(M.woodLit, 0.45), 6, 0.7);
    b += K.plank([[908, y + 40], [926, 2010], [1064, 2010], [1056, y + 40]], 9, { c: D(M.wood, 0.3), sh: D(M.woodD, 0.5), lit: D(M.woodLit, 0.2), dx: 48, dy: 0, w: 9, n: 14 });
    b += fill(poly([[-90, y + 40], [1170, y + 40], [1170, y + 330], [-90, y + 330]]), E.ink, 0.42) + tableTop({ yb: 430, yf: y - 116, bl: -30, br: 1110, fl: -260, fr: 1340, rows: 2, edge: 0, seed: 31, k: 1.4 }) + K.bowl(420, 440, 230, { who: "boy", soup: 0.7, ln: 6.5 }) + crumbs(760, 510, 90, 8, 3) + K.plank([[-95, y - 118], [1175, y - 118], [1175, y], [-95, y]], 33, { c: mix(M.wood, M.woodD, 0.15), l: 11, dy: 30, w: 9, n: 24 });
    b += dusk(560, 1080, 400, 1200, E.vig, 0.6, 1.2) + glow(120, 1500, 520, M.skyLow, 0.16, 0.6);
    return { back: b };
  },
  FLOUR(t, o, S, V, at) {
    const R = V.ring, [cx, cy] = R.c, g = o.ring ?? 1, seams = [-90, 210, 545, 860, 1170]; let b = "";
    for (let i = 0; i < 4; i++) b += K.plank([[seams[i] + 2, -95], [seams[i] + 4, 2015], [seams[i + 1] - 2, 2015], [seams[i + 1] - 4, -95]], 50 + i, { c: mix(M.wood, M.woodLit, 0.3 + 0.12 * (i % 2)), dx: 10, dy: 0, w: 7, n: 20 });
    b += fill(rc(96, 676, 1006, 1552, 5, 6, 200), E.ink, 0.35) + cel(rc(76, 640, 1000, 1520, 3, 6, 160), mix(M.woodLit, M.linenC, 0.22), { sh: M.wood, dx: 16, dy: 20, l: 9, w: 10, inner: grainAlong9(76, 1000, 640, 1520) + line("M150,1452h.1M930,1452h.1M150,712h.1M930,712h.1", M.woodD, 20) });
    const fl = blob(cx, cy + 6, 408, 372, 6, 0.07, 24); b += fill(blob(cx + 4, cy + 18, 420, 380, 9, 0.09, 24), mix(M.woodLit, M.flour, 0.45), 0.8) + fill(fl, M.flour) + clipTo(fl, fill(blob(cx + 130, cy + 220, 260, 130, 3), mix(M.flour, M.plasterD, 0.4), 0.5) + fill(blob(cx - 200, cy - 200, 170, 90, 5), M.linenL, 0.9) + line(Array.from({ length: 16 }, (_, i) => { const a = hash(i) * 6.28, r = 0.35 + 0.6 * hash(i * 3); return `M${f0(cx + Math.cos(a) * 380 * r)},${f0(cy + Math.sin(a) * 340 * r)}q30,${f0(jt(i, 12))} ${f0(50 + 40 * hash(i))},${f0(jt(i + 2, 8))}`; }).join(""), mix(M.flour, M.plasterD, 0.5), 5, 0.6));
    if (g > 0.01) { const N = 40, p = []; for (let i = 0; i <= Math.ceil(N * g); i++) { const a = -Math.PI / 2 + Math.min(i / N, g) * TAU; p.push([cx + Math.cos(a) * R.rx * (1 + jt(i % N, 0.012)), cy + Math.sin(a) * R.ry * (1 + jt((i % N) * 3, 0.014))]); } const d = sm(p, g >= 1, 0.5); b += line(d, mix(M.flour, M.plasterD, 0.75), 46) + line(d, M.linenL, 6, 0.9).replace("<path", `<path transform="translate(0 25)"`) + line(d, mix(M.woodLit, M.flour, 0.35), 28) + line(d, mix(M.wood, M.flour, 0.25), 9, 0.7).replace("<path", '<path transform="translate(-2 -8)"'); }
    b += line(Array.from({ length: 34 }, (_, i) => { const a = hash(i * 1.7) * 6.28, r = 1.05 + 0.5 * hash(i * 2.9); return `M${f0(cx + Math.cos(a) * 420 * r)},${f0(cy + Math.sin(a) * 400 * r)}h.1`; }).join(""), M.flour, 9);
    // rolling pin, dough, an egg, the bowl with the fish
    b += fill(ell(215, 1725, 190, 60), E.ink, 0.3) + cel(ell(196, 1700, 176, 112, 5, 0.06), mix(M.flour, M.straw, 0.2), { sh: mix(M.flour, M.woodLit, 0.6), lit: M.linenL, dx: 22, dy: 26, l: 8, w: 9, inner: line("M100,1660q60,-46 150,-30M120,1740q60,36 150,14", mix(M.flour, M.woodLit, 0.5), 9) }) + `<g transform="translate(720 1730) rotate(-12)">${fill(rc(-270, 6, 290, 70, 3), E.ink, 0.3)}${cel(rc(-330, -20, -250, 20, 5), M.wood, { sh: M.woodD, dx: 4, dy: 12, w: 8 })}${cel(rc(250, -20, 330, 20, 6), M.wood, { sh: M.woodD, dx: 4, dy: 12, w: 8 })}${cel(rc(-260, -52, 260, 52, 7, 4), M.woodLit, { sh: M.wood, dx: 4, dy: 30, l: 9, w: 9, inner: grainAlong([-250, 0], [250, 0], 84, 14, 5, M.wood, 4, 0.7) + fill(blob(-40, -20, 120, 24, 3), M.flour, 0.8) })}</g>`;
    b += fill(ell(900, 520, 180, 150), E.ink, 0.3) + cel(ell(880, 494, 172, 164, 4, 0.02, 16), M.clay, { sh: M.clayD, lit: M.clayL, dx: 12, dy: 16, l: 9, w: 9 }) + cel(ell(880, 494, 140, 132, 5, 0.02, 16), M.clayD, { sh: M.clay, dx: 14, dy: 16, l: 0, w: 6 }) + K.fishPaint(880, 496, 170, M.plaster);
    b += dusk(cx, cy, 480, 1250, mix(M.wood, M.woodD, 0.4), 0.7, 1.3); if (S.sun > 0.01) b += ramp([[1170, -90], [1170, 900], [-90, 1700], [-90, 700]], SUN(), 0.75 * S.sun, 0.25 * S.sun, [1170, 300], [0, 1400], "soft-light");
    at.bowl = [880, 494, 172]; return { back: b };
  },
  UNDER(t, o, S, V, at) {
    const u = ss(0, 1, o.sink ?? 1), off = (1 - u) * 1010, e = V.edge + off, m = o.mud ?? 1, D = (c, k) => mix(c, E.vig, k), fy = 1180 + off * 0.86, F = (y) => y + off; at.edge = [540, e]; at.his = [V.his[0], V.his[1] + off, V.his[2]]; at.hers = [V.hers[0], V.hers[1] + off, V.hers[2]];
    // the room over the table (soft gold), then the dark under it with the bright doorway at the back right
    let b = `<g transform="translate(0 ${f0(off * 0.42 - 240)})">${softRoom(1500, t, S, { win: [560, 520, 760, 760], dark: 0.12 })}</g>`, y0 = e + 40;
    if (y0 < 2010) {
      let g = fill(poly([[-90, y0 - 40], [1170, y0 - 40], [1170, 2010], [-90, 2010]]), D(M.graniteD, 0.5)) + `<g transform="translate(0 ${f0(off * 0.86)})">` + K.granite([-90, 440, 780, 1200], 61, { s: 0.95, k: 0.8, skip: (x, y, w, h) => y + off * 0.86 > 2000 }) + clipTo(poly([[800, 380], [1170, 380], [1170, 1200], [800, 1200]]), outside(790, 380, 1170, 1200, t)) + K.plank([[770, 380], [770, 1200], [812, 1200], [812, 380]], 5, { c: M.wood, dx: 8, dy: 0, w: 6, knot: false, n: 6 }) + `</g>` + fill(poly([[-90, y0 - 40], [776, y0 - 40], [776, fy], [-90, fy]]), D(M.graniteD, 0.75), 0.6);
      g += K.slabs(fy, Math.max(fy + 700, 2010), 640, 14, { rows: 6 });
      g += `<g transform="translate(0 ${f0(off)})">` + K.plank([[150, 1010], [980, 1010], [980, 1062], [150, 1062]], 7, { c: D(M.wood, 0.45), sh: D(M.woodD, 0.5), lit: D(M.woodLit, 0.35), dy: 14 }) + [230, 540, 900].map((x) => K.plank([[x - 22, 1060], [x - 26, 1270], [x + 22, 1270], [x + 22, 1060]], x, { c: D(M.wood, 0.5), sh: D(M.woodD, 0.55), lit: D(M.woodLit, 0.4), dx: 12, dy: 0, n: 4, knot: false })).join("") + `</g>`;
      // sun from the door on the floor
      g += ramp([[800, fy], [1130, fy], [900, 2010], [120, 2010]], SUN(), 0.85 * S.sun, 0.1, [960, fy], [420, 2000], "soft-light") + ramp([[830, fy], [1100, fy], [930, F(1560)], [560, F(1560)]], E.cHalo, 0.42 * S.sun, 0, [960, fy], [740, F(1560)]);
      // THE MUD: big wet prints from the door to her feet, smears, the puddle she stands in
      if (m > 0.01) { const path = [[1010, 1205, 0.42], [900, 1236, 0.5], [1000, 1282, 0.62], [860, 1322, 0.74], [985, 1392, 0.92]], gm = mix(M.mudD, M.graniteD, 0.25), gl = mix(M.mud, M.graniteLit, 0.35); path.forEach(([x, y, k], i) => { const a = ss(i / 6, (i + 1) / 6, m); if (a < 0.02) return; const d = sm([[x - 62 * k, F(y)], [x - 34 * k, F(y - 17 * k)], [x + 18 * k, F(y - 13 * k)], [x + 58 * k, F(y - 18 * k)], [x + 76 * k, F(y + 2 * k)], [x + 42 * k, F(y + 18 * k)], [x - 10 * k, F(y + 12 * k)], [x - 44 * k, F(y + 17 * k)]]); g += `<g opacity="${a.toFixed(2)}">${fill(d, gm)}${line(`M${f0(x - 30 * k)},${f0(F(y - 6 * k))}q${f0(30 * k)},${f0(8 * k)} ${f0(66 * k)},${f0(-2 * k)}`, gl, 8 * k, 0.8)}${inkd(d, 5 * k + 1, i)}${line(`M${f0(x - 96 * k)},${f0(F(y + 6 * k))}l${f0(14 * k)},2M${f0(x + 100 * k)},${f0(F(y - 8 * k))}l${f0(9 * k)},1M${f0(x + 20 * k)},${f0(F(y + 34 * k))}h.1`, gm, 12 * k)}</g>`; });
        const p = ss(0.55, 1, m), [hx, hy] = V.hers; if (p > 0.02) { const X = hx, Y = F(hy + 128), d = blob(X, Y, 292 * p, 78 * p, 7, 0.17, 17); g += cel(d, gm, { sh: M.mudD, lit: gl, dx: 0, dy: 12, l: 6, w: 7, inner: fill(blob(X - 90 * p, Y - 22 * p, 92 * p, 13 * p, 4), gl, 0.8) + fill(blob(X + 120 * p, Y + 18 * p, 76 * p, 11 * p, 6), gl, 0.6) }) + line(`M${f0(X - 340 * p)},${f0(Y + 26)}l16,2M${f0(X - 316 * p)},${f0(Y - 40)}h.1M${f0(X + 330 * p)},${f0(Y + 44)}l14,-3`, gm, 17 * p); } }
      g += dusk(700, 1300 + off, 360, 1100, D(M.woodD, 0.35), 0.62, 0.9) + fill(poly([[-90, y0 - 40], [1170, y0 - 40], [1170, y0 + 200], [-90, y0 + 200]]), E.ink, 0.4);
      b += clipTo(poly([[-90, y0 - 30], [1170, y0 - 30], [1170, 2010], [-90, 2010]]), g);
    }
    // front: the legs of the table, its edge, its top with flour
    const yb = e - lerp(330, 74, u) - 86;
    let T = K.plank([[24, e - 8], [40, Math.max(e + 900, 2012)], [168, Math.max(e + 900, 2012)], [172, e - 8]], 3, { c: D(M.wood, 0.28), sh: D(M.woodD, 0.35), lit: M.woodLit, dx: 46, dy: 0, w: 8 }) + K.plank([[-60, e - 6], [1140, e - 6], [1120, e + 66], [-40, e + 66]], 19, { c: D(M.wood, 0.42), sh: D(M.woodD, 0.4), lit: D(M.woodLit, 0.3), dy: 20, w: 7 }) + tableTop({ yb, yf: e - 86, bl: -20, br: 1100, fl: -160, fr: 1240, rows: 3, edge: 86, seed: 6, k: 1.3 });
    const q = (y) => lerp(yb, e - 86, y); T += `<g transform="translate(0 ${f0(q(0.55))}) scale(1 ${lerp(1, 0.42, u).toFixed(2)})">${flourBoard(740, 0, 440)}</g>` + K.bowl(250, q(0.3) - 40, 210, { who: "boy", soup: 0, ln: 6 }) + crumbs(440, q(0.7), 90, 9, 3);
    if (S.sun > 0.01) T += ramp([[1100, yb], [1240, e - 86], [1170, e], [100, e], [300, yb]], SUN(), 0.75 * S.sun, 0.1, [1100, e], [200, e], "soft-light");
    return { back: b, front: T };
  },
  ARM(t, o, S, V, at) {
    at.edge = [540, 1330];
    let b = softRoom(1330, t, S, { win: [660, 430, 920, 640], dark: 0.26 }) + dusk(600, 900, 420, 1150, mix(M.woodD, E.vig, 0.45), 0.6, 1.2);
    const T = tableTop({ yb: 1330, yf: 2010, bl: -60, br: 1140, fl: -560, fr: 1640, rows: 4, edge: 0, seed: 24, k: 1.7 }) + fill(ell(430, 1790, 380, 84), E.ink, 0.36) + crumbs(860, 1600, 120, 12, 3) + (S.sun > 0.01 ? ramp([[620, 1330], [1140, 1330], [1700, 2010], [500, 2010]], SUN(), 0.8 * S.sun, 0.2 * S.sun, [800, 1330], [900, 1950], "soft-light") : "");
    return { back: b, table: T };
  },
  DOOR(t, o, S, V, at) {
    const D = V.door, { x0, x1, top, sill } = D, p = S.fire, hp = hearth(-60, 790, 250, 1190, t, p, { top: 470 }), fk = 0.88 + 0.12 * Math.sin(t * 7.3) * Math.sin(t * 2.9 + 1); let b = "";
    b += K.granite([-90, 380, 1170, 1250], 71, { skip: (x, y, w, h) => (x > x0 - 10 && x + w < x1 + 10 && y > top) || (x + w < 240 && y > 560) || (x > 960) });
    b += K.plaster([[300, 440], [470, 430], [506, 560], [512, 900], [500, 1140], [430, 1236], [330, 1240], [312, 1060], [326, 820], [292, 620]], 5, { cracks: 4 }) + ceiling(356, 2, { joists: [110, 480, 860] });
    // the night outside, the frame, the worn sill
    b += clipTo(poly([[x0 - 4, top - 4], [x1 + 4, top - 4], [x1 + 4, sill + 4], [x0 - 4, sill + 4]]), outside(x0, top, x1, sill, t, { night: true }));
    const fr = { c: mix(M.wood, M.woodD, 0.25), w: 6.5, knot: false, n: 8 };
    b += K.plank([[x0 - 44, top - 40], [x0 - 44, sill + 12], [x0, sill + 12], [x0, top - 40]], 3, { ...fr, dx: 10, dy: 0 }) + K.plank([[x1, top - 40], [x1, sill + 12], [x1 + 44, sill + 12], [x1 + 44, top - 40]], 5, { ...fr, dx: 10, dy: 0 }) + K.plank([[x0 - 56, top - 52], [x1 + 56, top - 52], [x1 + 56, top], [x0 - 56, top]], 7, { ...fr, dy: 14 });
    b += line(`M${x0 + 3},${top + 6}V${sill}M${x0 + 4},${top + 4}H${x1}`, E.rim, 4, 0.35);
    // two leaves, both open into the room at the right
    const leaf = (a, c, s) => K.plank([[x1 + 34, a], [1172, a - 46], [1172, c + 60], [x1 + 34, c]], s, { c: mix(M.wood, M.woodD, 0.1), dx: 8, dy: 12, w: 7, n: 12 }) + inkd(`M${x1 + 96},${f0(a - 12)}V${f0(c + 16)}`, 4, s) + line(`M${x1 + 36},${a + 44}L1172,${a + 14}M${x1 + 36},${c - 40}L1172,${c + 6}`, E.ink, 25) + line(`M${x1 + 38},${a + 43}L1172,${a + 13}M${x1 + 38},${c - 41}L1172,${c + 5}`, M.iron, 14); b += leaf(top + 6, 874, 61) + leaf(890, sill + 4, 62);
    // one peg is empty: his coat is gone with him; hers hangs there
    b += line("M322,636H494", E.ink, 24) + line("M322,634H494", M.wood, 15) + line("M356,640l0,16M448,640l0,16", E.ink, 11) + K.coat(446, 648, 98, 184, mix(M.blanket, M.blanketD, 0.3), { seed: 5 }) + K.onions(306, 424, 6, 0.95, 2) + K.peppers(494, 424, 5, 0.75, 4) + hp.svg;
    b += K.slabs(sill + 6, 2010, 660, 9, { rows: 6 }) + cel(rc(x0 - 56, sill, x1 + 56, sill + 26, 4, 3, 90), mix(M.granite, M.graniteLit, 0.4), { sh: M.graniteD, dx: 6, dy: 10, l: 5, w: 6 });
    b += dusk(180, 1140, 330, 1250, mix(E.vig, M.woodD, 0.25), 0.72, 1) + glow(110, 1130, 640, E.cHalo, (0.28 + 0.8 * p) * fk, 0.95) + ramp([[x0, sill + 20], [x1, sill + 20], [x1 + 120, 1420], [x0 - 60, 1420]], mix(E.halo, M.skyLow, 0.5), 0.5, 0.12, [740, sill], [760, 1420]) + glow((x0 + x1) / 2, 860, 430, mix(M.sky, E.halo, 0.5), 0.3, 1.15);
    // the table, big, in front, lit from the embers
    let T = tableTop({ yb: 1400, yf: 2010, bl: 60, br: 1140, fl: -420, fr: 1760, rows: 4, edge: 0, seed: 44, k: 1.55, rings: [[620, 1660, 110]] });
    T += fill(ell(890, 1640, 150, 34), E.ink, 0.4) + K.bowl(870, 1530, 250, { who: "boy", soup: 0, ln: 6.5 }) + K.bowl(874, 1490, 240, { who: "girl", soup: 0, ln: 6.5, seed: 3 }) + crumbs(640, 1560, 90, 8, 3);
    T += `<g>${dusk(330, 1500, 300, 950, mix(E.vig, M.woodD, 0.35), 0.78, 0.8).replace('y="-90"', 'y="1398"').replace('height="2100"', 'height="620"')}</g>` + glow(270, 1520, 560, E.cHalo, (0.34 + 0.6 * p) * fk, 0.5) + line("M84,1404H700", E.cFlame, 5, 0.6);
    const [cx, cy] = V.chalk; if (o.chalk) T += fill(ell(cx + 14, cy + 22, 74, 14), E.ink, 0.5) + `<g transform="translate(${cx} ${cy}) rotate(-12)">${cel(rc(-62, -20, 62, 22, 4, 4, 30), M.chalk, { sh: M.chalkD, lit: M.chalk, dx: 6, dy: 12, l: 0, w: 5.5 })}</g>`;
    Object.assign(at, { fire: hp.at, sill: [745, sill], coats: [402, 660], bowl: [870, 1490, 240] });
    return { back: b, table: T };
  },
};
const TAU = Math.PI * 2, grainAlong = K.grainAlong, grainAlong9 = (x0, x1, y0, y1) => grainAlong([x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2], y1 - y0, 34, 7, M.wood, 4, 0.5, 0.35) + grainAlong([x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2], y1 - y0, 20, 77, M.linenC, 4, 0.4, 0.3);

// ================================================================ light over everything
export function houseLight(kind, o = {}) {
  const { t = 0, view = "TABLE", dust = 1, a = 1 } = o, S = strength(kind, o); let s = "";
  if (kind === "gold" && S.sun > 0.01) {
    const B = { TABLE: [[[1170, 380], [1170, 640], [120, 1560], [-40, 1330]], [[1170, 760], [1170, 900], [420, 1660], [240, 1560]]], UNDER: [], FLOUR: [[[1170, 40], [1170, 420], [-90, 1420], [-90, 960]]], SOUPI: [[[240, 440], [340, 470], [260, 1700], [-60, 1700]]], ARM: [[[780, 430], [920, 460], [420, 1800], [60, 1800]]] }[view] ?? [[[1170, 300], [1170, 620], [-90, 1500], [-90, 1160]]];
    B.forEach((q, i) => { s += ramp(q, SUN(), (0.3 - i * 0.08) * S.sun * a, 0.02, [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], [(q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2]); });
    if (dust) s += motes(t, { box: view === "UNDER" ? [300, 1150, 1080, 1700] : [60, 420, 1080, 1480], n: 34, col: E.cFlameCore, a: 0.75 * S.sun * dust, k: 1.7 });
  }
  if (kind === "morning" || kind === "drained") { if (dust) s += motes(t, { box: [360, 480, 900, 1300], n: 12, col: M.skyLow, a: 0.3 * dust, k: 1.3 }); }
  if (kind === "ember") s += glow(120, 1300, 760, E.cHalo, 0.16 * a, 1) + (dust ? motes(t, { box: [60, 1250, 700, 1700], n: 14, col: E.cFlameCore, a: 0.5 * dust, k: 1.5 }) : "");
  return s;
}
export function kitchen(view, t, o = {}) {
  const V = SP.VIEWS[view]; if (!V || V.place !== "kitchen") throw new Error(`kitchen: no view "${view}" (have ${Object.keys(DEF).join(", ")})`);
  const kind = o.light ?? DEF[view], q = { ...o, light: kind }, S = strength(kind, q), X = {}, r = KV[view](t, q, S, V, X), pk = (s) => (s ? SC.compact(s, { id: SC.uid("c"), dec: 1 }) : "");
  const at = (n) => { const m = /^(post|line)(\d+)$/.exec(n); return m && typeof X[m[1]] === "function" ? X[m[1]](+m[2]) : X[n] ?? V[n]; };
  return { back: pk(r.back), table: pk(r.table), front: pk(r.front), light: houseLight(kind, { ...q, t, view }), at };
}

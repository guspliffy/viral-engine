// The Kuntilanak: THE PROPS: comb, tin, cloth with three loops, lamp + flame + smoke, and the things of this home. R1, 21 Dec 2026. Colours only from legend-kun-look.mjs (call KU.mood() first).
// ============================== USAGE ==============================
//   import * as KX from "./legend-kun-props.mjs";
//   Every prop: KX.<name>({ x, y, k, ang = 0, ...own keys }) -> { svg, at }.  x, y = screen px of its ORIGIN, k = px per CM (a hand at px-per-hh K holds things at k = K / 25.5; props may go 1.3x bigger in close-ups), ang = degrees clockwise.
//   at = named screen points { x, y } that follow x, y, k, ang.
//   comb({ flip })            dark wood, 14 teeth, a carved frangipani. ORIGIN = the grip (middle of the handle); it stands up from the grip (-y), teeth to the right (flip: left). 15.5 cm long. at: grip, top, teeth (middle of the tooth tips), toothA, toothB (first / last tip).
//                             Two layers for a hand: { svg } whole; { handle, blade } the same in two parts (hand over the handle, blade over the hair).
//   tin({ open 0..1, tilt })  round tin, 20 cm wide, 9 high, faded red, cream band with flowers. ORIGIN = centre of its base. tilt = how far we look down on it (0 = straight from the side, .35 = LAMP / LONG shelf, .72 = SHELF view). open flips the lid up and back; lidTo [x, y] cm from the base: she sets it down flat there instead (at.lid = its knob, for the fingers).
//                             at: rim (middle of the opening), lid, handL, handR.
//   cloth({ unfold 0..1, nail, nailU }) indigo, 34 x 15 cm, ORIGIN = its middle. unfold 0 = folded parcel, 1 = flat, the two side flaps open one after the other (left 0..0.55, right 0.45..1). Three stitched loops: big EMPTY (left), SMALL EMPTY (middle), big WITH THE NAIL (right).
//                             nail: (p) => svg   draws the film's nail in the right loop: p = { x, y, ang, len } (len = px of a 13 cm nail); default = K2's nail (cast/kun-nail.mjs). nail: null = the loop is empty (she took it). nailU 0..1 slides it out upward. edgeY = screen y of a board's edge it hangs over. at.flapL, flapR = the free corners her fingers pull.
//                             at.loops = [{ x, y }, ...] (big, small, big), at.nail, at.handL, at.handR.
//   lamp({ t, lit 0..1, dip 0..1, wind -1..1, seed })  oil lamp, 44 cm: brass foot with punched flowers, glass chimney. ORIGIN = foot on the table. lit = flame size (0 = out, no flame shape), dip = the flame ducks with each tik (0..1), wind leans it. at: flame, top (chimney mouth, for smoke), foot.
//   smoke({ t, u })           the thread of smoke after the lamp went out, ORIGIN = chimney mouth, u 0..1 = its life (rises, thins, gone at 1). 60 cm high.     curl({ t, u }) = a small one, 14 cm (Mama's fingertips on the nail, shot 5).
//   flame({ t, lit, dip, wind }) the bare flame (4.5 cm), ORIGIN = the wick.
//   cup({ n = 3 }) china cup with n frangipani, ORIGIN = base.   flower({ r, wilt }) one frangipani, ORIGIN = centre (4.4 cm across x r), wilt 0..1 brown edges.
//   hat() Papa's palm hat, ORIGIN = the peg.  kettle(), stove() (clay, 38 cm, ember), jar() (45 cm, with ladle), doll() (17 cm, thread hair), batik() (folded, 22 x 7 cm), basket() (22 cm): ORIGIN = base centre.
// Deterministic: seeds and t only.
import * as KU from "./legend-kun-look.mjs";
import { nail as ironNail } from "./folklore/cast/kun-nail.mjs";
const { M, E, hash, mix, clamp, lerp } = KU;
const r1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// ---- local cm -> screen px. T("M0,0 C1,2 ...") maps every "x,y" pair; w(cm) = px width
export function loc({ x = 0, y = 0, k = 1, ang = 0, flip = false, basis = null } = {}) {   // basis [ax, ay, bx, by]: px of 1 cm right / 1 cm down, for a flat thing on a wall seen at an angle
  const c = Math.cos(ang * D2R) * k, s = Math.sin(ang * D2R) * k, m = flip ? -1 : 1;
  const P = basis ? (u, v) => [x + u * basis[0] + v * basis[2], y + u * basis[1] + v * basis[3]] : (u, v) => [x + u * m * c - v * s, y + u * m * s + v * c];
  const T = (d) => d.replace(/(-?[\d.]+)\s*,\s*(-?[\d.]+)/g, (_, a, b) => { const p = P(+a, +b); return `${r1(p[0])},${r1(p[1])}`; });
  const at = (u, v) => { const p = P(u, v); return { x: r1(p[0]), y: r1(p[1]) }; };
  const el = (cx, cy, rx, ry, a0 = 0) => { const q = 0.5523, C = Math.cos(a0), S = Math.sin(a0), g = (a, b) => `${cx + a * C - b * S},${cy + a * S + b * C}`;   // a hand-cut oval: 4 slightly uneven arcs
    return T(`M${g(rx, 0)}C${g(rx, ry * q * 1.05)} ${g(rx * q, ry)} ${g(0, ry)}C${g(-rx * q * 1.04, ry)} ${g(-rx, ry * q)} ${g(-rx, 0)}C${g(-rx, -ry * q * 1.03)} ${g(-rx * q, -ry)} ${g(0, -ry)}C${g(rx * q * 1.03, -ry)} ${g(rx, -ry * q)} ${g(rx, 0)}Z`.replace(/e-\d+/g, "")); };
  return { P, T, at, el, k, w: (cm, lo = 1, hi = 99) => Math.min(hi, Math.max(lo, cm * k)) };
}
const fill = (d, f, a) => `<path d="${d}" fill="${f}"${a != null ? ` opacity="${a}"` : ""}/>`;
const line = (d, c, w, a) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a != null ? ` opacity="${a}"` : ""}/>`;
const clip = (d, inner) => { const id = KU.uid("p"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const inkW = (k, cm = 0.42) => Math.min(9, Math.max(2.6, cm * k));
// one dark line that swells: long soft dashes at 1.35 x over the plain line (KU.ink's 1.9 x beads on a prop's short curves)
const ink = (d, w, seed = 1) => { const da = Array.from({ length: 4 }, (_, i) => r1(w * (12 + 26 * hash(seed * 7 + i)))).join(" "), id = KU.uid("i"); return `<g fill="none" stroke="${KU.INK}" stroke-linejoin="round" stroke-linecap="round"><g stroke-width="${r1(w)}"><path id="${id}" d="${d}"/></g><use href="#${id}" stroke-width="${r1(w * 1.24)}" stroke-dasharray="${da}"/></g>`; };
const j = (s, a = 1) => (hash(s) * 2 - 1) * a;

// ---------------------------------------------------------------- comb
export function comb(o = {}) {
  const L = loc(o), { T, k } = L, W = inkW(k, 0.36), N = 14, y0 = -5.2, y1 = -12.6, c = o.col ?? E.comb, d = E.combD, lit = mix(c, "#ffb45a", 0.38);
  // handle: slim, waisted, a round butt; blade: back spine on the left, teeth to the right
  const hd = T("M-1.1,-5 C-1,-3 -0.85,-1.4 -1.05,0.2 C-1.2,1.6 -0.9,2.7 0.05,2.8 C1,2.7 1.25,1.5 1.05,0.1 C0.9,-1.4 1,-3 1.2,-5Z");
  const spine = T("M-1.5,-4.4 C-1.9,-7 -1.95,-10.6 -1.5,-13 C-1.2,-14 0.2,-14.1 0.9,-13.6 L3.7,-13.35 C4,-13 4,-12.8 3.8,-12.55 L1.35,-12.4 L1.35,-5.35 L3.75,-5.25 C4,-5 3.95,-4.7 3.7,-4.5 L1.2,-4.1 C0.4,-3.8 -0.9,-3.8 -1.5,-4.4Z");
  let teeth = "", tl = "";
  for (let i = 0; i < N; i++) { const y = lerp(y0 - 0.62, y1 + 0.52, i / (N - 1)), h = 0.17, len = 3.72 + j(i + 5, 0.08); teeth += T(`M1.2,${y - h} L${len - 0.25},${y - h * 0.72} C${len},${y - 0.05} ${len},${y + 0.05} ${len - 0.25},${y + h * 0.72} L1.2,${y + h}Z`); tl += T(`M1.5,${y - h * 0.5} L${len - 0.5},${y - h * 0.4}`); }
  const handle = fill(hd, d) + clip(hd, fill(T("M-0.5,-6 L-0.35,3 L2,3 L2,-6Z"), c) + line(T("M0.55,-4.6 C0.35,-2 0.45,0 0.55,1.8"), lit, 0.3 * k, 0.8) + line(T("M-0.2,-4.4 C-0.35,-2.6 -0.2,-1 -0.3,0.9M0.1,-2.2 L0.05,0.4"), d, 0.1 * k, 0.8)) + ink(hd, W, 3);
  let fl = ""; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; fl += L.el(-0.28 + Math.cos(a) * 0.62, -9 + Math.sin(a) * 0.62, 0.5, 0.27, a); }
  const leaves = T("M-0.35,-10.2 C-1.1,-10.7 -1,-11.7 -0.3,-12.3 C0.25,-11.6 0.2,-10.8 -0.35,-10.2ZM-0.35,-7.8 C-1.1,-7.3 -1,-6.3 -0.3,-5.7 C0.25,-6.4 0.2,-7.2 -0.35,-7.8Z");
  const blade = line(teeth, KU.INK, W * 1.05) + fill(teeth, mix(c, d, 0.25)) + line(tl, lit, 0.09 * k, 0.7) + fill(spine, d) + clip(spine, fill(T("M-1.05,-15 L-1.05,-3 L5,-3 L5,-15Z"), c) + line(T("M0.95,-13.2 L0.95,-5.2"), lit, 0.26 * k, 0.75) + line(T("M-0.9,-13.2 C-0.75,-12.6 -0.9,-11 -0.8,-10.4M-1.3,-9.6 C-1.2,-8 -1.35,-6.6 -1.1,-5M0.5,-12.9 L0.55,-11M0.5,-7.2 L0.55,-5"), d, 0.1 * k, 0.9)
    + fill(fl + leaves, d) + line(leaves, lit, 0.08 * k, 0.6) + fill(L.el(-0.28, -9, 0.2, 0.2), lit)) + ink(spine, W, 7);
  return { svg: handle + blade, handle, blade, at: { grip: L.at(0, -1), top: L.at(0, -14), teeth: L.at(3.7, -8.9), toothA: L.at(3.7, -5.9), toothB: L.at(3.7, -12.1) } };
}

// ---------------------------------------------------------------- frangipani
function petal(a, r) { const c = Math.cos(a), s = Math.sin(a), g = (u, v) => `${r1(100 * r * (u * c - v * s)) / 100},${r1(100 * r * (u * s + v * c)) / 100}`; return `M${g(0, 0)}C${g(0.3, -0.75)} ${g(1.1, -1.25)} ${g(1.8, -0.95)}C${g(2.35, -0.68)} ${g(2.35, 0.1)} ${g(1.8, 0.42)}C${g(1.2, 0.68)} ${g(0.5, 0.5)} ${g(0, 0)}Z`; }
export function flower(o = {}) {
  const L = loc(o), r = o.r ?? 1, wl = clamp(o.wilt ?? 0.25), W = inkW(L.k * r, 0.13); let s = "", first = "";
  if (L.k * r < 14) { let d = ""; for (let i = 0; i < 5; i++) d += L.T(petal(i * 72 * D2R + j(i + (o.seed ?? 1), 0.07) - 0.3, r)); return { svg: line(d, KU.INK, W * 2) + fill(d, M.flower) + line(d, mix(M.flower, M.flowerD, 0.45), Math.max(0.8, W * 0.4)) + fill(L.el(0, 0, 0.75 * r, 0.75 * r), M.flowerC), at: { c: L.at(0, 0) } }; }   // small on screen: five petals and the yolk
  for (let i = 0; i < 6; i++) { const q = i % 5, a = q * 72 * D2R + j(q + (o.seed ?? 1), 0.07) - 0.3, d = L.T(petal(a, r * (1 - wl * 0.14 * hash(q + 3)))), g = (u, v) => `${r * (u * Math.cos(a) - v * Math.sin(a))},${r * (u * Math.sin(a) + v * Math.cos(a))}`;
    // the sixth pass redraws the first petal's lower half so that every petal tucks under the next one
    const p = line(d, KU.INK, W * 2) + fill(d, M.flower) + clip(d, fill(L.T(`M${g(-0.2, -0.9)}C${g(0.8, -0.75)} ${g(1.1, -0.45)} ${g(1.35, -0.1)}C${g(1, 0.2)} ${g(0.5, 0.45)} ${g(-0.2, 0.7)}Z`), M.flowerC, 0.45) + fill(L.T(`M${g(-0.2, -0.6)}C${g(0.5, -0.5)} ${g(0.7, -0.3)} ${g(0.85, -0.05)}C${g(0.6, 0.15)} ${g(0.3, 0.3)} ${g(-0.2, 0.5)}Z`), M.flowerC, 0.9) + (wl > 0.05 ? line(d, M.flowerD, 0.5 * wl * r * L.k, 0.85) : "") + line(L.T(`M${g(1.05, -0.2)}L${g(1.8, -0.42)}`), M.flowerD, 0.06 * L.k * r, 0.55));
    if (i === 0) first = p; if (i < 5) s += p; else s += clip(L.T(`M${g(0, 0)}L${g(1.2, 0.1)}L${g(2.6, 0.2)}L${g(2, 1.4)}L${g(0.4, 1)}Z`), first); }
  return { svg: s, at: { c: L.at(0, 0) } };
}

// ---------------------------------------------------------------- the round tin
export function tin(o = {}) {
  const L = loc(o), { T, el, k } = L, tl = clamp(o.tilt ?? 0.35, 0.04, 0.95), R = 10, e = R * tl, H = 9 * Math.sqrt(1 - tl * tl * 0.9), u = ease(o.open ?? 0), W = inkW(k, 0.4), lh = 2.6 * Math.sqrt(1 - tl * tl * 0.9);
  const body = (y0, y1, r = R) => T(`M${-r},${y0}C${-r},${y0 + r * tl * 0.55} ${-r * 0.55},${y0 + r * tl} 0,${y0 + r * tl}C${r * 0.55},${y0 + r * tl} ${r},${y0 + r * tl * 0.55} ${r},${y0}L${r},${y1}C${r},${y1 + r * tl * 0.55} ${r * 0.55},${y1 + r * tl} 0,${y1 + r * tl}C${-r * 0.55},${y1 + r * tl} ${-r},${y1 + r * tl * 0.55} ${-r},${y1}Z`);
  const tone = (d) => clip(d, fill(T(`M${-R - 1},${-H - 30}L${-R * 0.62},${-H - 30}C${-R * 0.7},${-H} ${-R * 0.66},0 ${-R * 0.5},12L${-R - 1},12Z`), M.tinD, 0.8) + fill(T(`M${R * 0.5},${-H - 30}L${R * 0.72},${-H - 30}C${R * 0.68},${-H} ${R * 0.7},0 ${R * 0.62},12L${R * 0.42},12C${R * 0.5},0 ${R * 0.52},${-H} ${R * 0.5},${-H - 30}Z`), mix(M.tin, "#ffd08a", 0.35), 0.5));
  const sh = fill(el(0.6, e * 0.25, R * 1.1, e * 1.08 + 0.5), KU.INK, 0.45), B = body(-H, 0);
  // flowers on the band, wrapped round the front half
  const bt = -H * 0.66, bb = -H * 0.2, band = body(bt, bb); let deco = "";
  for (let i = -3; i <= 3; i++) { const a = i * 25 * D2R, x = Math.sin(a) * R, sq = Math.cos(a), y = (bt + bb) / 2 + Math.cos(a) * e; if (sq < 0.15) continue;
    if (k < 8) { deco += el(x, y, 1.35 * sq, 0.9 * H / 9); continue; }
    for (let p = 0; p < 5; p++) { const b = p * 72 * D2R - Math.PI / 2; deco += el(x + Math.cos(b) * 0.95 * sq, y + Math.sin(b) * 0.95 * H / 9, 0.62 * sq, 0.55 * H / 9); } }
  let dots = ""; if (k >= 8) for (let i = -3; i <= 2; i++) { const a = (i * 25 + 12.5) * D2R; dots += el(Math.sin(a) * R, (bt + bb) / 2 + Math.cos(a) * e, 0.3 * Math.cos(a), 0.3); }
  const wear = line(T(`M${-R * 0.55},${-H * 0.05 + e * 0.8}l0.01,0M${R * 0.3},${-H * 0.86 + e * 0.93}L${R * 0.42},${-H * 0.85 + e * 0.88}`), M.tinPat, 0.2 * k, 0.6);
  let s = (o.shadow === false ? "" : sh) + fill(B, M.tin) + tone(B) + clip(B, fill(band, M.tinPat) + fill(deco, M.tin) + fill(dots, M.tinD) + line(body(bt, bt) + body(bb, bb), M.tinD, 0.22 * k, 0.8) + clip(band, fill(T(`M${-R - 1},-30L${-R * 0.62},-30L${-R * 0.5},12L${-R - 1},12Z`), M.tinD, 0.45)) + wear) + ink(B, W, 11);
  // the open mouth: dark inside, the indigo cloth waiting
  const rim = el(0, -H, R, e), rin = el(0, -H, R * 0.93, e * 0.92);
  if (u > 0.01) s += fill(rim, mix(M.tin, "#ffd08a", 0.3)) + fill(rin, E.nailD) + clip(rin, fill(el(0, -H + e * 0.42, R * 0.86, e * 0.86), M.clothD) + (o.empty ? fill(el(0, -H + e * 0.5, R * 0.86, e * 0.8), M.tinD) : fill(T(`M${-R * 0.7},${-H + e * 0.1}C${-R * 0.3},${-H - e * 0.35} ${R * 0.35},${-H - e * 0.3} ${R * 0.72},${-H + e * 0.12}C${R * 0.5},${-H + e * 0.7} ${R * 0.1},${-H + e * 0.85} ${-R * 0.1},${-H + e * 0.86}C${-R * 0.4},${-H + e * 0.8} ${-R * 0.65},${-H + e * 0.5} ${-R * 0.7},${-H + e * 0.1}Z`), M.cloth) + line(T(`M${-R * 0.55},${-H + e * 0.15}C${-R * 0.2},${-H + e * 0.3} ${R * 0.2},${-H + e * 0.25} ${R * 0.6},${-H + e * 0.12}`), M.stitch, 0.16 * k, 0.7))) + ink(rim, W * 0.8, 12);
  // the lid: lifts, tips back round its far edge, ends standing behind the tin
  const LH = lh; let lid = "", la;
  if (o.lidTo) {   // she sets the lid down: up off the tin, over and flat on the board at lidTo (cm from the tin's base)
    const v = ease((u - 0.15) / 0.85), r = R * 1.05, dx = o.lidTo[0] * v, up = lerp(-H, o.lidTo[1], v) - 6.5 * Math.sin(Math.PI * clamp(u)), d = T(`M${-r + dx},${up - LH}L${r + dx},${up - LH}L${r + dx},${up}C${r * 0.98 + dx},${up + r * tl * 0.62} ${r * 0.55 + dx},${up + r * tl} ${dx},${up + r * tl}C${-r * 0.55 + dx},${up + r * tl} ${-r + dx},${up + r * tl * 0.6} ${-r + dx},${up}Z`), top = el(dx, up - LH, r, r * tl);
    s = (u > 0.05 ? fill(el(o.lidTo[0] * v + 0.7, lerp(0, o.lidTo[1], v) + 1, r * 1.05, r * tl * 1.06), KU.INK, 0.42 * clamp(u * 1.5 - 0.5)) : "") + s + fill(d, M.tin) + clip(d, fill(T(`M${dx - r - 1},${up - 20}L${dx - r * 0.62},${up - 20}L${dx - r * 0.5},${up + 12}L${dx - r - 1},${up + 12}Z`), M.tinD, 0.8)) + fill(top, mix(M.tin, "#ffd08a", 0.18)) + lidArt(L, dx, up - LH, r, r * tl) + ink(d.replace(/^M([^L]*)L([^L]*)L([^Z]*)Z$/, "M$2L$3L$1") + top, W, 13) + knob(L, dx, up - LH, tl, W); la = L.at(dx, up - LH - 1.6); }
  else if (u < 0.5) { const q = u / 0.5, up = -H - 5 * q, r = R * 1.05, dx = -3 * q, d = T(`M${-r + dx},${up - LH}L${r + dx},${up - LH - 2 * q}L${r + dx},${up - 2 * q}C${r * 0.98 + dx},${up + r * tl * 0.62} ${r * 0.55 + dx},${up + r * tl} ${dx},${up + r * tl}C${-r * 0.55 + dx},${up + r * tl} ${-r + dx},${up + r * tl * 0.6} ${-r + dx},${up}Z`);
    const top = el(dx, up - LH - q, r, r * tl * (1 - 0.15 * q), -0.08 * q); lid = fill(d, M.tin) + tone(d) + clip(d, line(body(up - 0.4, up - 0.4, r).replace(/^/, ""), M.tinD, 0.2 * k, 0)) + fill(top, mix(M.tin, "#ffd08a", 0.18)) + lidArt(L, dx, up - LH - q, r, r * tl * (1 - 0.15 * q)) + ink(d.replace(/^M([^L]*)L([^L]*)L([^Z]*)Z$/, "M$2L$3L$1") + top, W, 13) + knob(L, dx, up - LH - q, tl, W); la = L.at(dx, up - LH);
    s += lid; } else { const q = (u - 0.5) / 0.5, r = R * 1.05, cy = -H - e * 0.9 - lerp(6, r * 0.8, q), ry = lerp(r * tl * 0.5, r * Math.max(0.55, 1 - tl * 0.55), q), dx = lerp(-3, 3.2, q), d = el(dx, cy, r, ry, 0.08), inn = el(dx + 0.25, cy + 0.3, r * 0.9, ry * 0.88, 0.08);
    s = fill(d, M.tinD) + fill(inn, mix(M.tin, M.tinPat, 0.45)) + clip(inn, fill(el(dx + 3, cy + ry * 0.4, r * 0.9, ry * 0.9), mix(M.tin, M.tinPat, 0.65)) + line(el(dx, cy, r * 0.62, ry * 0.6), M.tinD, 0.16 * k, 0.5)) + ink(d, W, 14) + ink(inn, W * 0.45, 15) + s; la = L.at(dx, cy); }
  return { svg: s, at: { rim: L.at(0, -H), lid: la, handL: L.at(-R, -H * 0.45), handR: L.at(R, -H * 0.45), base: L.at(0, 0) } };
}
function knob(L, x, y, tl, W) { const d = L.T(`M${x - 1.3},${y - 0.1}C${x - 1.5},${y - 1.6} ${x - 0.9},${y - 2.2} ${x},${y - 2.2}C${x + 0.9},${y - 2.2} ${x + 1.5},${y - 1.6} ${x + 1.3},${y - 0.1}C${x + 0.6},${y + 0.3} ${x - 0.6},${y + 0.3} ${x - 1.3},${y - 0.1}Z`); return fill(d, M.tinPat) + ink(d, W * 0.8, 17); }
function lidArt(L, cx, cy, rx, ry) { let d = ""; for (let i = 0; i < 12; i++) { const a = i * 30 * D2R + 0.2; d += L.el(cx + Math.cos(a) * rx * 0.72, cy + Math.sin(a) * ry * 0.72, 0.62, 0.62 * Math.max(0.3, ry / rx)); } return line(L.el(cx, cy, rx * 0.88, ry * 0.88), M.tinPat, 0.24 * L.k, 0.8) + fill(d, M.tinPat, 0.9); }

// ---------------------------------------------------------------- the cloth with three loops
const plainNail = (p) => ironNail({ x: p.x, y: p.y, k: p.len / 0.7, ang: p.ang - 90, loose: true }).svg;
export function cloth(o = {}) {
  const L = loc(o), { T, k } = L, u = clamp(o.unfold ?? 1), W = inkW(k, 0.36), nail = o.nail === undefined ? plainNail : o.nail, uL = ease(u / 0.55), uR = ease((u - 0.45) / 0.55);
  const X = 17, x1 = 6.2, h = 7.6;
  const panel = (a, b, hs, sd) => { const m = (a + b) / 2; return `M${a},${-hs}C${m - 1},${-hs - 0.35 + j(sd, 0.2)} ${m + 1},${-hs + 0.3} ${b},${-hs}C${b + 0.25},${-hs / 3} ${b - 0.2},${hs / 3} ${b},${hs}C${m + 1},${hs + 0.35} ${m - 1},${hs - 0.3} ${a},${hs}C${a - 0.25},${hs / 3} ${a + 0.2},${-hs / 3} ${a},${-hs}Z`; };
  // a flap turns over its fold like a page: phi 180 (lies on the middle) -> 0 (flat outside); it stands up in between
  const flap = (side, f) => { const phi = (1 - f) * Math.PI, w = (X - x1) * Math.cos(phi), up = Math.sin(phi) * 4.2, a = side * x1, b = side * (x1 + w); return { d: `M${a},${-h}C${a + (b - a) * 0.4},${-h - up * 0.7} ${a + (b - a) * 0.7},${-h - up} ${b},${-h - up}C${b + side * 0.25},${-h / 3 - up} ${b - side * 0.2},${h / 3 - up} ${b},${h - up}C${a + (b - a) * 0.7},${h - up} ${a + (b - a) * 0.4},${h - up * 0.6} ${a},${h}Z`, w, up, back: f < 0.5 }; };
  const stitchLine = (d, a = 0.8) => `<path d="${T(d)}" fill="none" stroke="${M.stitch}" stroke-width="${r1(Math.max(1.4, 0.2 * k))}" stroke-dasharray="${r1(0.7 * k)} ${r1(0.5 * k)}" stroke-linecap="round" opacity="${a}"/>`;
  const pat = (xa, xb, sd) => { let d = ""; for (let yy = -5.6; yy < 6.2; yy += 2.9) for (let xx = xa + 1.4; xx < xb - 0.8; xx += 2.9) { const X0 = xx + (Math.round((yy + 5.6) / 2.9) % 2) * 1.4; if (X0 < xb - 0.8) d += L.el(X0, yy, 0.2, 0.2); } return fill(d, mix(M.cloth, M.stitch, 0.34), 0.9); };
  const loop = (cx, w2, h2, sd) => { // a sewn cord loop: two ends stitched down on a small patch, the bow lifts off the cloth (its shadow says so)
    const d = `M${cx - w2},${1.7}C${cx - w2 * 1.15},${-h2} ${cx + w2 * 1.12},${-h2 - 0.2} ${cx + w2},${1.7}`; const pt = (x) => T(`M${x - 0.7},1.2L${x + 0.7},1.1L${x + 0.65},2.7L${x - 0.68},2.75Z`);
    return line(T(d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${+a + 0.35},${+b + 0.45}`)), M.clothD, 0.95 * k) + line(T(d), KU.INK, 0.72 * k + W * 0.9) + line(T(d), M.stitch, 0.72 * k) + line(T(d), mix(M.stitch, M.clothD, 0.4), 0.16 * k, 0.8) + fill(pt(cx - w2) + pt(cx + w2), M.stitch) + ink(pt(cx - w2) + pt(cx + w2), W * 0.5, sd) + line(T(`M${cx - w2 - 0.4},1.5L${cx - w2 + 0.4},2.4M${cx - w2 + 0.4},1.5L${cx - w2 - 0.4},2.4M${cx + w2 - 0.4},1.5L${cx + w2 + 0.4},2.4M${cx + w2 + 0.4},1.5L${cx + w2 - 0.4},2.4`), M.tin, 0.2 * k); };
  const loops = [[-11.4, 2.4, 6.2], [0, 1.25, 3.2], [11.4, 2.4, 6.2]], nu = ease(o.nailU ?? 0);
  const drawPanel = (d, xa, xb, sd, back, inner) => { const D = T(d); return fill(D, back ? mix(M.cloth, M.clothD, 0.55) : M.cloth) + clip(D, inner) + ink(D, W, sd); };
  const crease = (x) => line(T(`M${x},${-h}C${x + 0.2},${-h / 3} ${x - 0.2},${h / 3} ${x},${h}`), M.clothD, 0.35 * k, 0.8);
  const fl = [flap(-1, uL), flap(1, uR)], ext = o.shadow === false ? "" : fill(T(panel(-x1 - Math.max(0, fl[0].w) + 0.6, x1 + Math.max(0, fl[1].w) + 0.9, h, 4).replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${a},${+b + 0.7}`)), KU.INK, 0.4);
  const mid = drawPanel(panel(-x1, x1, h, 1), -x1, x1, 21, false, fill(T(`M${-x1},2C-2,4 3,3.4 ${x1},1.6L${x1},9L${-x1},9Z`), M.clothD, 0.5) + pat(-x1, x1, 1) + stitchLine(`M${-x1},${-h + 0.9}L${x1},${-h + 0.9}M${-x1},${h - 0.9}L${x1},${h - 0.9}`));
  const side = (i) => { const f = fl[i], sg = i ? 1 : -1, open = Math.abs(f.w) / (X - x1), a = Math.min(sg * x1, sg * (x1 + f.w)), b = Math.max(sg * x1, sg * (x1 + f.w));
    const inn = f.back ? fill(T(`M-20,3C-4,5 4,4.4 20,2.6L20,9L-20,9Z`), M.clothD, 0.5) : fill(T(`M-20,2C-14,4 -8,3.6 -6,2.4L6,1.6C9,3 14,3.4 20,1.8L20,9L-20,9Z`), M.clothD, 0.5) + (open > 0.96 ? pat(a, b, i + 2) : "") + crease(sg * x1);
    return drawPanel(f.d, a, b, 22 + i, f.back, inn + (open > 0.9 && !f.back ? stitchLine(sg < 0 ? `M${-x1},${-h + 0.9}L${-X + 0.9},${-h + 0.9}L${-X + 0.9},${h - 0.9}L${-x1},${h - 0.9}` : `M${x1},${-h + 0.9}L${X - 0.9},${-h + 0.9}L${X - 0.9},${h - 0.9}L${x1},${h - 0.9}`) : "")); };
  const nx = loops[2][0], np = { ...L.at(nx, -0.6 - nu * 9), ang: (o.ang ?? 0) + 7, len: 13 * k };
  const nailIn = () => (nail ? nail(np) : "") + "";
  const edge = o.edgeY === undefined ? "" : (() => { const all = T(panel(-x1, x1, h, 1)) + T(fl[0].d) + T(fl[1].d), y = o.edgeY; return clip(all, `<rect x="-200" y="${r1(y)}" width="1480" height="900" fill="${M.clothD}" opacity=".34"/><rect x="-200" y="${r1(y - 0.5 * k)}" width="1480" height="${r1(0.55 * k)}" fill="${M.stitch}" opacity=".16"/>`); })();   // where it hangs over the edge of the board
  let s = ext + mid, midLoop = loop(...loops[1], 32);
  if (uL >= 0.5) midLoop && (s += side(0)); if (uR >= 0.5) s += side(1);
  if (uL > 0.55) s += midLoop;
  if (uL < 0.5) s += side(0); if (uR < 0.5) s += side(1);
  if (uL > 0.93) s += loop(...loops[0], 31); s += edge; if (uR > 0.93) { const lp = nail ? loop(nx, loops[2][1], loops[2][2] * 0.62, 33) : loop(...loops[2], 33); s += nu > 0.6 ? lp + nailIn() : nailIn() + lp; }
  const tipOf = (f, side) => L.at(side * (x1 + f.w) - side * 0.6 * Math.sign(f.w || 1), (side < 0 ? 0.35 * h : h - 1.2) - f.up);   // the free corner of a flap: her fingers hold it there
  return { svg: s, at: { flapL: tipOf(fl[0], -1), flapR: tipOf(fl[1], 1),  loops: loops.map((l) => L.at(l[0], -1.6)), nail: { x: np.x, y: np.y }, handL: L.at(-X, h * 0.7), handR: L.at(X, h * 0.7), c: L.at(0, 0) } };
}

// ---------------------------------------------------------------- flame, lamp, smoke
export const flicker = (t, seed = 0) => 0.55 * Math.sin(t * 7.3 + seed) + 0.3 * Math.sin(t * 12.7 + 1.3 + seed * 2) + 0.15 * Math.sin(t * 21.1 + 2.1);   // -1..1, smooth
export function flame(o = {}) {
  const L = loc(o), t = o.t ?? 0, lit = clamp(o.lit ?? 1), dip = clamp(o.dip ?? 0); if (lit < 0.02) return { svg: "", at: { c: L.at(0, 0) } };
  const fk = flicker(t), h = 6.4 * (0.25 + 0.75 * lit) * (1 - 0.55 * dip) * (1 + 0.05 * fk), w = 1.75 * (0.45 + 0.55 * lit) * (1 + 0.28 * dip), lx = (o.wind ?? 0) * 2.2 + 0.28 * Math.sin(t * 5.1) + 0.18 * fk;
  const sh = (q, yb) => { const H = h * q, Wd = w * q; return L.T(`M0,${yb}C${-Wd * 1.1},${yb - H * 0.05} ${-Wd * 1.15},${yb - H * 0.4} ${-Wd * 0.45 + lx * 0.4},${yb - H * 0.66}C${-Wd * 0.15 + lx * 0.7},${yb - H * 0.82} ${lx * 0.9 - 0.05},${yb - H * 0.92} ${lx},${yb - H}C${lx + 0.1},${yb - H * 0.84} ${Wd * 0.5 + lx * 0.6},${yb - H * 0.72} ${Wd * 0.72 + lx * 0.3},${yb - H * 0.5}C${Wd * 1.2},${yb - H * 0.28} ${Wd * 0.95},${yb - H * 0.02} 0,${yb}Z`); };
  return { svg: fill(sh(1.22, 0.5), E.halo, 0.75) + fill(sh(1, 0.3), E.flame) + fill(sh(0.74, 0.15), E.flameCore) + fill(sh(0.34, 0.3), E.halo, 0.7), at: { c: L.at(0, -h * 0.45), tip: L.at(lx, -h) } };
}
export function lamp(o = {}) {
  const L = loc(o), { T, k, el } = L, lit = clamp(o.lit ?? 1), W = inkW(k, 0.36), g = clamp(lit * 1.3), bz = mix(E.brass, E.brassD, 0.42), br = mix(mix(bz, M.tableD, 0.55), bz, g), brD = mix(mix(E.brassD, M.tableD, 0.6), mix(E.brassD, KU.INK, 0.18), g), hi = mix(mix(E.brass, M.moonDisc, 0.35), E.flame, g), gl = mix(M.night2, E.glass, g);
  const foot = T("M-6.6,0 C-6.9,-1 -6.2,-1.8 -4.4,-2.2 L4.4,-2.2 C6.2,-1.8 6.9,-1 6.6,0 C3,0.8 -3,0.8 -6.6,0Z"), bowl = T("M-4.4,-2.2 C-8.6,-4 -9.4,-7.6 -7.6,-10.2 C-6.4,-11.8 -5,-12.5 -4.6,-13.2 L4.6,-13.2 C5,-12.5 6.4,-11.8 7.6,-10.2 C9.4,-7.6 8.6,-4 4.4,-2.2 C2,-1.6 -2,-1.6 -4.4,-2.2Z"),
    col = T("M-4.4,-13 C-7,-14.2 -7.4,-15.2 -6.6,-15.7 L-3.6,-16.2 L-4.2,-19.2 L4.2,-19.2 L3.6,-16.2 L6.6,-15.7 C7.4,-15.2 7,-14.2 4.4,-13 C2,-12.6 -2,-12.6 -4.4,-13Z"), key = T("M5.6,-16.4 L8.2,-16.8 C8,-18.4 9.4,-19 10.4,-18.2 C11.4,-17 10.6,-15.4 9.4,-15.4 C8.6,-15.4 8.3,-15.8 8.2,-16 L5.6,-15.6Z"),
    glass = T("M-3.5,-19.4 C-4,-20.6 -6.3,-22.6 -6.5,-26 C-6.6,-29.6 -3.6,-31.4 -3.3,-34.6 C-3.15,-37.6 -3.2,-40.6 -3.3,-43.6 L3.3,-43.7 C3.2,-40.6 3.15,-37.6 3.3,-34.6 C3.6,-31.4 6.6,-29.6 6.5,-26 C6.3,-22.6 4,-20.6 3.5,-19.4Z"), mouth = el(0, -43.65, 3.3, 0.62);
  const warm = lit > 0.02 ? (() => { const id = KU.uid("g"), c = L.at(0, -25), R = r1(17 * k); return { d: `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${c.x}" cy="${c.y}" r="${R}"><stop offset="0" stop-color="${E.flameCore}" stop-opacity=".95"/><stop offset=".3" stop-color="${E.flame}" stop-opacity=".85"/><stop offset="1" stop-color="${E.halo}" stop-opacity=".45"/></radialGradient>`, id }; })() : null;
  const wick = T("M-1.1,-19.2 L-0.9,-21.6 L0.9,-21.6 L1.1,-19.2Z");
  let s = fill(L.el(1, 0.4, 9.6, 1.5), KU.INK, 0.4) + fill(glass, gl, lit > 0.02 ? 0.55 : 0.42) + (warm ? warm.d + `<path d="${glass}" fill="url(#${warm.id})" opacity="${r1(100 * (0.35 + 0.65 * lit)) / 100}"/>` : "") + fill(wick, brD) + ink(wick, W * 0.5, 41);
  const fl = flame({ ...o, x: L.at(0, -21.2).x, y: L.at(0, -21.2).y, k, lit: o.lit ?? 1 }); s += fl.svg;
  s += line(T("M-5,-27.6 C-4.8,-29.4 -3,-31.2 -2.4,-33.4 C-2.1,-35.4 -2.2,-38 -2.2,-40.4"), mix(gl, "#ffffff", 0.75), 0.62 * k, lit > 0.02 ? 0.8 : 0.55) + line(T("M5.2,-24.4 C4.9,-22.8 4.2,-21.8 3.4,-20.9"), mix(gl, "#ffffff", 0.6), 0.42 * k, 0.55) + ink(glass, W, 42) + ink(mouth, W * 0.6, 43);
  s += fill(key, br) + ink(key, W * 0.75, 44) + fill(foot, brD) + clip(foot, fill(T("M-5,-3 L3,-3 L5,1 L-3,1Z"), br)) + ink(foot, W, 45) + fill(bowl, brD);
  let fls = "", dots = ""; for (const [x, sq] of [[-5.9, 0.6], [0, 1], [5.9, 0.6]]) { for (let i = 0; i < 6; i++) { const a = i * 60 * D2R + 0.5; fls += el(x + Math.cos(a) * 1.35 * sq, -7.3 + Math.sin(a) * 1.35, 0.72 * (0.5 + 0.5 * sq), 0.5, a * (sq > 0.9 ? 1 : 0)); } dots += el(x, -7.3, 0.42 * sq, 0.42); }
  for (let i = -3; i <= 3; i++) dots += el(i * 1.9, -3.6 + Math.abs(i) * 0.26, 0.28, 0.28) + (Math.abs(i) < 3 ? el(i * 2, -11.4 + Math.abs(i) * 0.1, 0.28, 0.28) : "");
  s += clip(bowl, fill(T("M-7,-14 C-8,-9 -6.4,-4 -4,-1 L10,-1 L10,-14Z"), br) + fill(T("M5,-14 C7.2,-10 6.8,-5 4,-1 L10,-1 L10,-14Z"), brD, 0.7) + fill(fls + dots, hi) + line(T("M-8.8,-9.9 C-4,-10.8 4,-10.8 8.8,-9.9M-8.8,-4.7 C-4,-3.9 4,-3.9 8.8,-4.7"), brD, 0.25 * k) + line(T("M-4.4,-12.4 C-1,-12 1.4,-12 3.4,-12.3"), hi, 0.5 * k, 0.8)) + ink(bowl, W, 46);
  s += fill(col, brD) + clip(col, fill(T("M-4,-20 L-4.4,-12 L4,-12 L2.6,-20Z"), br) + line(T("M-3.6,-18.2 L3.6,-18.2M-3.6,-17.2 L3.4,-17.2"), brD, 0.28 * k) + line(T("M-6,-14.9 C-2,-14.3 2,-14.3 5,-14.8"), hi, 0.45 * k, 0.9)) + ink(col, W * 0.9, 47);
  return { svg: s, at: { flame: fl.at.c, top: L.at(0, -44), foot: L.at(0, 0) } };
}
function thread(o, H, w0, n = 9) {
  const u = clamp(o.u ?? 0.4), t = o.t ?? 0; if (u <= 0.001 || u >= 0.999) return "";
  const L = loc(o), top = H * Math.min(1, u * 2.6), bot = H * clamp((u - 0.55) / 0.45), pts = [], a = u < 0.7 ? 1 : (1 - u) / 0.3;
  for (let i = 0; i <= n; i++) { const h = lerp(bot, top, i / n), q = h / H; pts.push(L.P(Math.sin(q * 7.5 - t * 2.3) * H * 0.075 * q + Math.sin(q * 15 - t * 3.7 + 1) * H * 0.02 * q + H * 0.05 * q, -h)); }
  const seg = (wa, wb, sw, sd) => KU.taper(pts, wa * L.k, wb * L.k, sw * L.k, sd);
  return `<g opacity="${r1(a * 100) / 100}">` + fill(seg(w0, w0 * 2.6, w0 * 0.9, 3), E.smoke, 0.32) + fill(seg(w0 * 0.55, w0 * 0.9, w0 * 0.3, 5), E.smoke, 0.75) + `</g>`;
}
export const smoke = (o = {}) => ({ svg: thread(o, 60, 0.9, 11), at: {} });
export const curl = (o = {}) => ({ svg: thread(o, 14, 0.45, 8) + thread({ ...o, x: (o.x ?? 0) + 1.4 * (o.k ?? 1), t: (o.t ?? 0) + 1.7, u: clamp((o.u ?? 0.4) * 0.9) }, 9, 0.32, 7), at: {} });

// ---------------------------------------------------------------- the things of this home
export function cup(o = {}) {     // a low china bowl, three frangipani floating high in it
  const L = loc(o), W = inkW(L.k, 0.34), nF = o.n ?? 3, d = L.T("M-4.6,-5 C-4.4,-2.6 -3,-0.8 -1.9,-0.5 L-1.8,0 L1.8,0 L1.9,-0.5 C3,-0.8 4.4,-2.6 4.6,-5Z"), rim = L.el(0, -5, 4.6, 0.9), c = mix(M.gown, M.frame, 0.1), cs = mix(M.gownD, M.frameD, 0.3);
  let s = fill(L.el(0.5, 0.2, 3.6, 0.7), KU.INK, 0.4) + fill(d, cs) + clip(d, fill(L.T("M-3,-6 C-3,-3 -2,-1 -1,1 L6,1 L6,-6Z"), c) + line(L.T("M-4.6,-3.7 C-1.5,-3 1.5,-3 4.6,-3.7"), M.frame, 0.5 * L.k) + fill(L.el(-1.6, -1.7, 0.34, 0.34) + L.el(0.2, -1.6, 0.34, 0.34) + L.el(2, -1.8, 0.34, 0.34), M.frame)) + fill(rim, nF ? mix(M.leaf, M.gownD, 0.4) : M.gownD) + ink(d + rim, W, 51);
  const F = [[-2.3, -6.3, 1.05, -14], [2.4, -6.5, 1.05, 24], [0.1, -7.9, 1.15, 0]];
  for (let i = 0; i < Math.min(3, nF); i++) { const p = L.at(F[i][0], F[i][1]); s += flower({ x: p.x, y: p.y, k: L.k, ang: (o.ang ?? 0) + F[i][3], r: F[i][2], wilt: o.wilt ?? 0.15, seed: i * 4 + 1 }).svg; }
  return { svg: s, at: { top: L.at(0, -8) } };
}
export function hat(o = {}) {     // a round palm hat hung on a peg, seen from the front: brim oval, crown, plaited rings
  const L = loc(o), { T, el, k } = L, W = inkW(k, 0.5), brim = T("M-19,11 C-18.6,0 -10,-5 0.4,-4.8 C11,-5 19,0.6 19.2,11.4 C19,22.6 10.6,28 0,28 C-11,28 -19,22 -19,11Z"), crown = T("M-10.4,11 C-10.2,3.6 -5.4,-0.4 0.2,-0.4 C6,-0.4 10.4,4 10.5,11 C10.4,17.6 5.8,21 0,21 C-6,21 -10.3,17 -10.4,11Z");
  let rings = "", tick = ""; for (const [a, b] of [[17, 14.2], [14.6, 12.4], [12.4, 11.2]]) rings += el(0, 11.6, a, b); for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2, q = 0.1; tick += `M${Math.cos(a) * 12},${11.6 + Math.sin(a) * 11}L${Math.cos(a + q) * 18},${11.6 + Math.sin(a + q) * 15.4}`; }
  const s = fill(el(2.5, 14, 19, 16.4), KU.INK, 0.38) + fill(brim, M.hat) + clip(brim, fill(T("M-20,11 C-14,24 4,29 18,18 L20,34 L-20,34Z"), mix(M.hat, M.postD, 0.42)) + line(rings, mix(M.hat, M.postD, 0.5), 0.3 * k, 0.8) + line(T(tick), mix(M.hat, M.postD, 0.5), 0.24 * k, 0.7)) + ink(brim, W, 61) + fill(crown, mix(M.hat, "#fff0c0", 0.14)) + clip(crown, fill(T("M-11,12 C-6,20 5,21 11,12 L11,24 L-11,24Z"), mix(M.hat, M.postD, 0.38)) + line(el(0, 10, 7.4, 7) + el(0, 9.4, 4.6, 4.2) + el(0, 9, 1.9, 1.7), mix(M.hat, M.postD, 0.55), 0.3 * k, 0.8) + line(el(0, 11.4, 9.6, 9.2), M.tin, 1.5 * k, 0.9)) + ink(crown, W * 0.85, 62);
  return { svg: s, at: { peg: L.at(0, 0) } };
}
export function peg(o = {}) { const L = loc(o), d = L.T("M-1.3,-1.6 L1.3,-1.6 L1.5,1.4 L-1.4,1.5Z"); return { svg: fill(d, M.post) + ink(d, inkW(L.k, 0.4), 3) + line(L.T("M-0.6,-0.9L0.5,-0.9"), mix(M.post, "#ffd08a", 0.4), 0.3 * L.k), at: {} }; }
export function kettle(o = {}) {
  const L = loc(o), { T, el, k } = L, W = inkW(k, 0.42), sp = T("M8,-8 C11,-8.6 12.4,-11 13.6,-14.6 L15.6,-14 C15,-9.6 12.6,-5 8,-4Z"), b = T("M-9.6,-6 C-9.6,-11.4 -5.6,-14.6 0,-14.6 C5.6,-14.6 9.6,-11.4 9.6,-6 C9.6,-1.8 6,0 0,0 C-6,0 -9.6,-1.8 -9.6,-6Z"), hd = "M-6.6,-13 C-7.4,-22.6 7.4,-22.6 6.6,-13", lid = T("M-4.6,-14 C-4,-16.2 4,-16.2 4.6,-14 C3,-13.2 -3,-13.2 -4.6,-14Z"), c = mix(M.kettle, "#ffffff", 0.1);
  return { svg: line(T(hd), KU.INK, 1.3 * k + W) + line(T(hd), M.hat, 1.2 * k) + fill(sp, M.kettle) + ink(sp, W, 71) + fill(b, mix(M.kettle, KU.INK, 0.4)) + clip(b, fill(T("M-7,-16 C-8,-8 -6,-3 -2,1 L12,1 L12,-16Z"), c) + line(T("M4,-12.6 C6.6,-11 7.6,-8.4 7.4,-6"), mix(c, "#ffd9a0", 0.55), 0.7 * k, 0.8) + line(T("M-9.6,-4.6 C-4,-3 4,-3 9.6,-4.6"), mix(M.kettle, KU.INK, 0.4), 0.35 * k)) + ink(b, W, 72) + fill(lid, c) + ink(lid, W * 0.8, 73) + fill(el(0, -16.3, 1, 0.9), M.hat) + ink(el(0, -16.3, 1, 0.9), W * 0.6, 74), at: { spout: L.at(14.6, -14.4) } };
}
export function stove(o = {}) {    // clay anglo: a tapered bucket stove with an ember mouth, the kettle on top
  const L = loc(o), { T, k, el } = L, W = inkW(k, 0.45), t = o.t ?? 0, em = clamp(o.ember ?? 1), b = T("M-14.4,-21.4 C-12.6,-14 -11.4,-6 -11.6,0 C-6,1.6 6,1.6 11.6,0 C11.4,-6 12.6,-14 14.4,-21.4Z"), rim = T("M-15.6,-24.6 C-8,-26 8,-26 15.6,-24.6 L14.8,-20.8 C8,-19.6 -8,-19.6 -14.8,-20.8Z"), mouth = T("M-5.8,-3.4 C-6.4,-9.8 -3.6,-12.6 0.2,-12.6 C4,-12.6 6.4,-9.6 5.8,-3.2 C2,-2.4 -2,-2.4 -5.8,-3.4Z"), g = 0.75 + 0.25 * flicker(t * 0.4, 3);
  let s = fill(el(1.5, 0.4, 14.6, 2.2), KU.INK, 0.45) + fill(b, M.jarD) + clip(b, fill(T("M-10,-24 C-9.6,-14 -8.4,-6 -8,2 L9,2 C9,-6 10.4,-14 11,-24Z"), M.jar) + line(T("M-14,-17.4 C-6,-16 6,-16 14,-17.4"), M.jarD, 0.6 * k) + line(T("M-9,-13 L-9.6,-9M8.6,-12 L8,-7"), M.jarD, 0.3 * k, 0.8)) + ink(b, W, 81) + fill(mouth, M.gap) + clip(mouth, em > 0 ? fill(el(0, -3.2, 5, 2.6), "#e2552a", r1(em * g * 100) / 100) + fill(el(-1.4, -3.4, 1.4, 1) + el(2, -3.2, 1.2, 0.9), E.flame, r1(em * g * 90) / 100) : "") + ink(mouth, W * 0.8, 82) + fill(rim, mix(M.jar, "#ffd9a0", 0.15)) + ink(rim, W, 83);
  if (o.kettle !== false) { const p = L.at(0, -24.4); s += kettle({ x: p.x, y: p.y, k, ang: o.ang }).svg; }
  return { svg: s, at: { mouth: L.at(0, -6), kettle: L.at(0, -24.4) } };
}
export function jar(o = {}) {
  const L = loc(o), { T, k, el } = L, W = inkW(k, 0.45), b = T("M-9,-41 C-10,-38.6 -9.4,-37.4 -8.6,-36.6 C-17.6,-32 -20.6,-23 -18.6,-14 C-17,-6.4 -13,-1.4 -10,0 C-4,1.2 4,1.2 10,0 C13,-1.4 17,-6.4 18.6,-14 C20.6,-23 17.6,-32 8.6,-36.6 C9.4,-37.4 10,-38.6 9,-41Z"), rim = T("M-11,-43.6 C-5,-44.8 5,-44.8 11,-43.6 C11.4,-42 10.6,-40.8 9.4,-40.6 C4,-39.8 -4,-39.8 -9.4,-40.6 C-10.6,-40.8 -11.4,-42 -11,-43.6Z"), lid = T("M-10.6,-44 C-9,-47.4 9,-47.4 10.6,-44 C5,-43 -5,-43 -10.6,-44Z");
  let zig = "M-19.6,-24"; for (let i = 1; i <= 13; i++) zig += `L${-19.6 + i * 3},${-24 + (i % 2 ? -3.4 : 0) + 1.6 * Math.sin(i / 13 * Math.PI)}`;
  const s = fill(el(2, 0.4, 14, 2), KU.INK, 0.45) + fill(b, M.jarD) + clip(b, fill(T("M-9,-46 C-16,-30 -13,-10 -5,2 L22,2 L22,-46Z"), M.jar) + fill(T("M12,-40 C20,-30 17,-10 9,2 L24,2 L24,-40Z"), M.jarD, 0.5) + line(T("M6,-33.6 C11.6,-30 13.4,-24 12.6,-18"), mix(M.jar, "#ffd9a0", 0.5), 1.1 * k, 0.7) + line(T("M-22,-28.6 C-8,-26.4 8,-26.4 22,-28.6M-22,-19.4 C-8,-17 8,-17 22,-19.4"), M.jarD, 0.6 * k) + line(T(zig), M.matEdge, 0.7 * k, 0.75)) + ink(b, W, 91) + fill(rim, M.jar) + ink(rim, W * 0.85, 92) + fill(lid, M.shelf) + ink(lid, W * 0.8, 93) + fill(el(0, -47.2, 1.5, 1.1), M.shelf) + ink(el(0, -47.2, 1.5, 1.1), W * 0.6, 94);
  return { svg: s, at: { top: L.at(0, -44) } };
}
export function doll(o = {}) {     // the girl's wooden doll: peg body, painted wrap, two thread plaits, a stitched smile
  const L = loc(o), { T, k, el } = L, W = inkW(k, 0.3), body = T("M-2.9,0 C-3.3,-4 -2.6,-8 -1.7,-9.6 L1.7,-9.6 C2.6,-8 3.3,-4 2.9,0Z"), arm = "M-1.8,-8.6 C-3.4,-7.6 -4.2,-6 -4.2,-4.4M1.8,-8.6 C3.4,-7.8 4.4,-6.8 5,-5.4", head = T("M-2.9,-12.6 C-2.9,-15.2 -1.4,-16.2 0,-16.2 C1.6,-16.2 2.9,-15 2.9,-12.6 C2.9,-10.4 1.5,-9.2 0,-9.2 C-1.6,-9.2 -2.9,-10.4 -2.9,-12.6Z"), hair = T("M-3.2,-12.2 C-3.7,-16 -1.6,-17.2 0,-17.2 C1.8,-17.2 3.7,-16 3.2,-12.2 C2.4,-13.4 1.2,-14.6 -0.4,-14.8 C-1.6,-14.4 -2.6,-13.4 -3.2,-12.2Z"), pl = "M-3.2,-12.6 C-4.4,-11.4 -4.2,-9.6 -4.8,-7.8M3.2,-12.6 C4.4,-11.4 4,-9.6 4.6,-8";
  const s = line(T(arm), KU.INK, 1.1 * k + W) + line(T(arm), M.doll, 1.1 * k) + fill(body, M.gsar) + clip(body, fill(T("M-4,0 L-4,-10 L-1.4,-10 L-1.9,0Z"), M.gsarD) + fill(el(-0.6, -2, 0.42, 0.42) + el(1.4, -2.8, 0.42, 0.42) + el(0.6, -0.9, 0.36, 0.36) + el(-1.8, -3.3, 0.36, 0.36), M.gsarPat) + fill(T("M-4,-10 L4,-10 L4,-5.4 C1,-4.8 -1,-4.8 -4,-5.4Z"), M.blo) + line(T("M-4,-5.4 C-1,-4.8 1,-4.8 4,-5.4"), M.bloD, 0.4 * k)) + ink(body, W, 101) + line(T(pl), KU.INK, 1.3 * k) + line(T(pl), M.sheen, 0.35 * k, 0.9) + fill(head, M.doll) + clip(head, fill(T("M-4,-17 L-1.8,-17 C-2.2,-13 -1.6,-10 0,-9 L-4,-9Z"), mix(M.doll, M.postD, 0.4))) + ink(head, W, 102) + fill(hair, M.hair) + ink(hair, W * 0.8, 103) + fill(el(-1, -12.4, 0.34, 0.42) + el(1.3, -12.4, 0.34, 0.42), KU.INK) + line(T("M-0.7,-10.9 C-0.2,-10.4 0.7,-10.4 1.1,-10.9"), M.tinD, 0.26 * k);
  return { svg: s, at: {} };
}
export function batik(o = {}) {    // two folded lengths of cloth, rounded folds to the front
  const L = loc(o), { T, k, el } = L, W = inkW(k, 0.34); let s = fill(el(0.6, 0.2, 11.6, 1), KU.INK, 0.4);
  const fold = (y, h, w, c, cd, pt, sd) => { const d = T(`M${-w},${y}C${-w - 1.3},${y - h * 0.3} ${-w - 1.2},${y - h * 0.8} ${-w + 0.2},${y - h}L${w - 0.4},${y - h - 0.2}C${w + 1},${y - h * 0.8} ${w + 1},${y - h * 0.2} ${w},${y}Z`); let p = "", q = ""; for (let i = 0; i < 6; i++) { const x = -w + 1.8 + i * (2 * w - 3.2) / 5, yy = y - h * 0.52; p += `M${x - 1.1},${yy}L${x},${yy - h * 0.27}L${x + 1.1},${yy}L${x},${yy + h * 0.27}Z`; q += el(x + (w - 1.6) / 5, yy, 0.24, 0.24); }
    return fill(d, c) + clip(d, fill(T(`M${-w - 2},${y}L${w + 2},${y}L${w + 2},${y - h * 0.24}C2,${y - h * 0.34} -3,${y - h * 0.2} ${-w - 2},${y - h * 0.3}Z`), cd) + fill(T(p) + q, pt) + line(T(`M${-w - 1},${y - h * 0.86}L${w + 1},${y - h * 0.88}`), pt, 0.25 * k, 0.8)) + ink(d, W, sd); };
  s += fold(0, 3.8, 11, M.batik, mix(M.batik, KU.INK, 0.4), M.batikPat, 111) + fold(-3.8, 3.3, 10.2, M.sar, M.sarD, M.sarPat, 112);
  return { svg: s, at: {} };
}
export function basket(o = {}) {
  const L = loc(o), { T, k } = L, W = inkW(k, 0.36), b = T("M-10.4,-10 C-10,-5 -9.6,-2 -9,0 L9,0 C9.6,-2 10,-5 10.4,-10Z"), lid = T("M-11.2,-10 C-11,-13.4 -8,-14.4 0,-14.4 C8,-14.4 11,-13.4 11.2,-10 C4,-9.2 -4,-9.2 -11.2,-10Z"); let d = "";
  for (let i = -6; i <= 6; i++) d += `M${i * 2.4 - 3},0L${i * 2.4 + 3},-10M${i * 2.4 + 3},0L${i * 2.4 - 3},-10`;
  return { svg: fill(L.el(0.5, 0.2, 10, 1), KU.INK, 0.4) + fill(b, M.hat) + clip(b, line(T(d), mix(M.hat, M.postD, 0.55), 0.42 * k) + fill(T("M-12,-12 L-7,-12 L-6.4,1 L-12,1Z"), M.postD, 0.4)) + ink(b, W, 121) + fill(lid, mix(M.hat, M.postD, 0.25)) + clip(lid, line(T("M-11,-11.6 C-4,-10.8 4,-10.8 11,-11.6"), M.tin, 0.7 * k)) + ink(lid, W, 122), at: {} };
}

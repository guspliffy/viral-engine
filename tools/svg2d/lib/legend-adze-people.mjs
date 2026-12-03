// The Adze: the PEOPLE (T3, 3 Dec 2026), prefix AP. boy, sister, mother as code-drawn SVG rigs in the legend.mjs way (LK.paint shapes, almond eyes,
// simple hands from limbs.mjs attachedArm, heads on necks via attachedNeck). ALL colours come from LK.M (legend-adze-look.mjs) after LK.mood.
// USAGE   import * as AP from "./legend-adze-people.mjs";   AP.resetIds() once per frame;
//   AP.boy(c, st, t) | AP.sister(c, st, t) | AP.mother(c, st, t)  -> svg string. c is unused (kept for the boards' call shape: pass null).
//   Units: 1 u = 1 cm, origin = the ground under the figure, drawn at st.scale px per u (default 3.6: boy 486 px, mother 594 px).
//   After a call AP.J[who] holds the last joints in screen px { head, neck, shN, shF, wN, wF, aN, aF, pelvis } so a second figure can aim at them
//   (st.wristN / st.wristF = [px, py] overrides an arm's target with a screen point).
// st keys (default): x (540) y (1500) screen px of the origin · scale (3.6) · facing (1: looks right, -1 left) · pose ("stand") · view ("q": f front, q true 3/4,
//   s side, b back; the pose may set its own) · yaw (from view) head turn 0 front..1 profile · look (0) eye direction -1..1 · lookY (0) · mouth (0) open 0..1 ·
//   smile (0) -1..1 · brow (0) -1 sad/worry .. 1 up · open (1) eyelid 0..1 (0 = asleep) · blink (auto from t, 4.6 s; 0..1 closed; noBlink true = none) ·
//   breath (1) amount · sway (1) cloth sway · light ("NIGHT": LAMP GLOW FEED TRUE FIRE SMOKE TORCH DOOR DAWN YARD, sets LK.mood(LK.STATE[light]) and the rim colour;
//   threat overrides the mood) · rim (+1 light on screen-right, -1 left) · cool (0) 0..1 skin greys + lips lose warmth (sister pale) · mark (0) the one red mark on the neck ·
//   tilt (0) extra head tilt deg · hand (null) extra: wristN / wristF px · torch (mother) flame 0..1 · t is the clip time in seconds (breath, blinks, sway).
// Poses (AP.POSES[who] lists them): boy: stand asleep eyes jar_slam jar_up drag wrists brace throw_wind throw hold · sister: stand finger pale ankle limp reach ·
//   mother: stand burst wrap sweep_pull sweep_lift door freeze. Held props are PLACEHOLDER boxes (jar 13x20, lamp 18x6, broom 55, basket 30x14, torch 70) of DESIGN-SETS 2;
//   they hang from the hand with contacts.mjs heldProp / gripTarget (logged for contactcheck). Every arm calls logArm, every hand logHand (through attachedArm 'simple').
// Hands: attachedArm's min scale is 0.15 (a 42 px hand): below about 2.7 px per u the hands stay that size.
import * as LK from "./legend-adze-look.mjs";
import { INK, n, lerp, hash, mix, blinkAmt } from "./legend.mjs";
import { attachedArm, attachedNeck, neckPoints, logArm, logHand, handPoints } from "./limbs.mjs";
import { gripTarget, heldProp, logProp, logFoot, logSurface } from "./contacts.mjs";
const M = LK.M, rad = (d) => d * Math.PI / 180, f1 = (v) => Math.round(v * 10) / 10;
let ID = 0;
export const resetIds = () => { ID = 0; };
export const J = {};
const cid = (p) => `ap${p}${ID++}`;
const R = (p, a) => [p[0] * Math.cos(rad(a)) - p[1] * Math.sin(rad(a)), p[0] * Math.sin(rad(a)) + p[1] * Math.cos(rad(a))];   // rotate (a deg: (0,-1) -> top goes +x)
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k], len = (a) => Math.hypot(a[0], a[1]);
// two-bone IK: root, target, lengths, hint direction (the elbow / knee lies on that side) -> { j: joint, e: end (clamped to reach) }
function ik(r, t, a, b, hint) {
  let d = sub(t, r), L = Math.max(0.01, len(d)); const u = mul(d, 1 / L); L = Math.min(L, a + b - 0.05); L = Math.max(L, Math.abs(a - b) + 0.05);
  const x = (L * L + a * a - b * b) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)), p = [-u[1], u[0]], s = (p[0] * hint[0] + p[1] * hint[1]) >= 0 ? 1 : -1;
  return { j: add(r, add(mul(u, x), mul(p, h * s))), e: add(r, mul(u, L)) };
}
// ------------------------------------------------------------------ the people table (units)
const PPL = {
  boy: { H: 135, rx: 10.5, ry: 13.5, neck: 4.5, trunk: 42, hipY: 61, shW: 13.5, up: 26, fo: 25, hand: 14, th: 29.5, sh: 30.5, hip: 5.5, skin: "skinB", skinT: "skinBT", hair: "hairB", ear: 2.6, mark: 0 },
  sister: { H: 106, rx: 11, ry: 12, neck: 2.5, trunk: 35, hipY: 44.5, shW: 12, up: 24, fo: 23, hand: 10, th: 20, sh: 22.5, hip: 5, skin: "skinS", skinT: "skinST", hair: "puff", ear: 1.8 },
  mother: { H: 165, rx: 10, ry: 12.9, neck: 7, trunk: 50, hipY: 84, shW: 17, up: 30, fo: 28, hand: 15, th: 41, sh: 42, hip: 7, skin: "skinM", skinT: "skinMT", hair: "puff", ear: 1.4 },
};
const lipCol = (c) => mix(mix(c.fill, M.scarfT, 0.5 * (1 - c.cool)), c.shade, 0.25 + 0.4 * c.cool);
function colours(who, st) {
  const P = PPL[who], lit = ["LAMP", "TORCH", "FIRE"].includes(st.light), cool = st.cool ?? 0;
  let fill = M[P.skin], shade = M[P.skinT];
  if (lit) { fill = mix(fill, M.skinAmber, 0.55); shade = mix(shade, M.skinAmberS, 0.5); }
  if (cool) { fill = mix(fill, M.ashT, 0.5 * cool); shade = mix(shade, M.ashL, 0.35 * cool); }
  const rim = { LAMP: M.rimAmber, TORCH: M.rimAmber, FIRE: M.rimAmber, GLOW: M.lime, TRUE: M.lime, FEED: M.feed, DAWN: M.dawn, YARD: M.flyYard }[st.light] ?? M.backEdge;
  return { fill, shade, rim, cool, rimW: ["GLOW", "TRUE", "FEED", "LAMP", "TORCH", "FIRE"].includes(st.light) ? 1.1 : 0.7 };
}
// a painted shape from loose points (hand-cut edge wobble + tone patches + rim + swelling ink)
function shape(pts, o, seed = 1) {
  const w = LK.wob(pts, seed + 5, o.wob ?? 0.35, o.per ?? 7);
  return LK.paint(w, { id: cid("s"), fill: o.fill, shade: o.shade, rim: o.rim, rimW: o.rimW ?? 0, side: o.side, off: o.off ?? 1.6, cols: o.cols, np: o.np ?? 2, pa: o.pa ?? 0.22, seed, ink: o.ink ?? 0.9, kd: 0.12, ten: o.ten ?? 0.5, extra: o.extra });
}
const lim = (pts, w0, w1, swell = 0.6, seed = 1) => LK.taperPts(pts.length === 2 ? [pts[0], mul(add(pts[0], pts[1]), 0.5), pts[1]] : pts, w0, w1, swell, seed);
// ------------------------------------------------------------------ the face
function eyeSvg(x, y, hw, open, look, lookY, sd, c, narrow = 1) {
  const w = hw * narrow, h = hw * 0.62 * Math.max(0.05, open);
  if (open < 0.2) return `<path d="M${f1(x - w)},${f1(y)} Q${f1(x)},${f1(y + 0.7)} ${f1(x + w)},${f1(y - 0.2)}" stroke="${INK}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  const d = `M${f1(x - w)},${f1(y + h * 0.15)} Q${f1(x - w * 0.2)},${f1(y - h * 1.15)} ${f1(x + w)},${f1(y - h * 0.2)} Q${f1(x + w * 0.1)},${f1(y + h * 0.85)} ${f1(x - w)},${f1(y + h * 0.15)} Z`, id = cid("e"), ir = Math.min(w * 0.58, h * 0.95);
  const ix = x + look * w * 0.42, iy = y - h * 0.1 + lookY * h * 0.3;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${mix("#f3ede6", c.shade, 0.18 + 0.2 * c.cool)}"/><g clip-path="url(#${id})"><circle cx="${f1(ix)}" cy="${f1(iy)}" r="${f1(ir)}" fill="${M.hairB}"/><circle cx="${f1(ix)}" cy="${f1(iy)}" r="${f1(ir * 0.42)}" fill="${INK}"/><circle cx="${f1(ix + ir * 0.35)}" cy="${f1(iy - ir * 0.35)}" r="${f1(ir * 0.25)}" fill="#fff" opacity="0.9"/></g>` +
    `<path d="M${f1(x - w)},${f1(y + h * 0.15)} Q${f1(x - w * 0.2)},${f1(y - h * 1.15)} ${f1(x + w)},${f1(y - h * 0.2)} l${f1(0.9 * sd)},-0.5" stroke="${INK}" stroke-width="${hw > 2.4 ? 1.05 : 0.9}" fill="none" stroke-linecap="round"/>`;
}
const blinkOf = (t, st, per = 4.6) => { if (st.blink != null) return st.blink; if (st.noBlink) return 0; const k = Math.floor(t / per); return blinkAmt(t, [k - 1, k, k + 1].map((i) => i * per + 1.1 + hash(i + 3) * 1.2)); };
function headSvg(who, st, c, t, o) {
  const P = PPL[who], rx = P.rx, ry = P.ry, yaw = o.yaw, ph = yaw * Math.PI / 2, cx = rx * 0.7 * Math.sin(ph), cs = Math.cos(ph), side = o.side;
  const ow = (st.open ?? 1) * (1 - blinkOf(t, st) * 0.95), cheek = who === "sister" ? 0.1 : 0;
  const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * Math.PI, sx = Math.cos(a), sy = Math.sin(a), jaw = sy > 0 ? 1 - (who === "boy" ? 0.26 : who === "sister" ? 0.16 : 0.3) * Math.pow(sy, 2.2) : 1;
    pts.push([sx * rx * jaw * (sx > 0 ? 1 + 0.06 * Math.sin(ph) : 1), sy * ry * (sy > 0 && who !== "sister" ? 1.04 : 1) + (sy > 0.9 ? 0.4 : 0)]); }
  if (yaw > 0.5) pts.splice(1, 0, [rx * 1.0 + 1.3 * yaw, ry * 0.3]);
  let s = "";
  const earY = ry * 0.12, ear = (x) => `<ellipse cx="${f1(x)}" cy="${f1(earY)}" rx="${P.ear}" ry="${f1(P.ear * 1.45)}" fill="${c.fill}" stroke="${INK}" stroke-width="0.8"/>`;
  if (who !== "mother" || o.view !== "b") { s += ear(-rx * cs - 0.2); if (yaw < 0.55) s += ear(rx * cs + 0.2); }
  // hair / scarf behind the face
  if (who === "sister") for (const sg of [-1, 1]) { const px = (sg * 0.62) * rx * (sg < 0 ? 1 : cs) + (sg > 0 ? cx * 0.4 : -cx * 0.2), py = -ry * 1.05 - 3.5 * Math.sin(t * 1.3) * 0 + (o.breath ?? 0) * 0.3;
    if (sg > 0 && yaw > 0.8) continue; const pf = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283, r = 5.6 * (1 + (hash(i * 3 + sg * 7) - 0.5) * 0.28); return [px + Math.cos(a) * r, py + Math.sin(a) * r * 0.95]; });
    s += shape(pf, { fill: M.puff, shade: M.skinSL, rim: c.rim, rimW: c.rimW * 0.7, side, ink: 0.7, cols: [M.hairB], wob: 0.5 }, 31 + sg) + `<path d="M${f1(px - 4.2)},${f1(py + 4.4)} q4.2,1.8 8.4,0" stroke="${M.puffTie}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`; }
  s += shape(pts, { fill: c.fill, shade: c.shade, rim: c.rim, rimW: c.rimW, side, off: 2.2, cols: [mix(c.shade, c.fill, 0.5)], ink: 0.85, np: 2, pa: 0.2, wob: 0.15 }, who.length * 7);
  // cheek shade wedge (the cheekbone for the mother, round cheek for the sister)
  s += `<path d="M${f1(cx - rx * 0.1)},${f1(ry * 0.32)} q${f1(rx * 0.5 * side * -1)},${f1(-ry * 0.12)} ${f1(rx * 0.55 * side * -1)},${f1(-ry * (0.2 + cheek))} q${f1(rx * 0.3)},${f1(ry * 0.3)} ${f1(rx * 0.1)},${f1(ry * 0.5)} z" fill="${c.shade}" opacity="${who === "mother" ? 0.55 : 0.4}"/>`;
  if (o.view !== "b") {
    const ey = ry * 0.06, ex = rx * 0.42, hw = who === "sister" ? rx * 0.32 : rx * 0.29, look = st.look ?? 0, lk = st.lookY ?? 0;
    const xn = cx - ex * cs, xf = cx + ex * cs, nar = 0.5 + 0.5 * cs;
    s += eyeSvg(xn, ey, hw, ow, look, lk, -1, c, who === "mother" ? 1 : 1) + (yaw < 0.88 ? eyeSvg(xf, ey, hw * (0.55 + 0.45 * cs), ow, look, lk, 1, c, nar) : "");
    const br = st.brow ?? 0, by = ey - ry * (who === "sister" ? 0.3 : 0.27) - br * 0.7, bt = who === "boy" ? 1 : 0, bw = hw * 1.25;
    const brow = (x, k) => `<path d="M${f1(x - bw * k)},${f1(by + (br < 0 ? -br * 0.5 : 0) * 0 + (who === "boy" ? 0.5 : 0) + (br < 0 ? 0.6 * -br * (k > 0 ? -1 : 1) * -1 : 0))} Q${f1(x)},${f1(by - 1.1 - bt * 0.2)} ${f1(x + bw * k)},${f1(by + 0.2 + (br < 0 ? 1.1 * -br * (k > 0 ? 1 : -1) * -1 : 0))}" stroke="${who === "mother" ? M.hairB : INK}" stroke-width="${who === "boy" ? 1.15 : 0.95}" fill="none" stroke-linecap="round"/>`;
    s += brow(xn, 1) + (yaw < 0.88 ? brow(xf, 1) : "");
    // nose: one soft stroke + nostril dot
    const nx = cx + rx * 0.12 * Math.sin(ph) * 1.6, ny = ry * 0.46;
    s += `<path d="M${f1(cx + 0.3 * Math.sin(ph))},${f1(ey + 0.6)} q${f1(0.7 + 0.5 * yaw)},${f1(ry * 0.22)} ${f1(nx - cx + 0.2)},${f1(ny - ey - 0.6)} q-1.1,0.8 -2.2,0.1" stroke="${mix(c.shade, INK, 0.45)}" stroke-width="0.8" fill="none" stroke-linecap="round"/><circle cx="${f1(nx - 0.7)}" cy="${f1(ny + 0.35)}" r="0.4" fill="${INK}" opacity="0.7"/>`;
    // mouth: two-tone lips
    const my = ry * 0.66, mw = rx * (who === "sister" ? 0.19 : 0.25) * (0.55 + 0.45 * cs), mx = cx + rx * 0.1 * Math.sin(ph), sm = st.smile ?? 0, op = (st.mouth ?? 0), lc = lipCol(c), lc2 = mix(lc, c.fill, 0.3);
    if (op > 0.12) s += `<path d="M${f1(mx - mw)},${f1(my - 0.2)} Q${f1(mx)},${f1(my - 0.9)} ${f1(mx + mw)},${f1(my - 0.2)} Q${f1(mx)},${f1(my + 1 + op * 3.2)} ${f1(mx - mw)},${f1(my - 0.2)} Z" fill="${mix(INK, M.scarfT, 0.4)}" stroke="${lc}" stroke-width="0.7"/>`;
    else s += `<path d="M${f1(mx - mw)},${f1(my - 0.1 - sm * 0.4)} Q${f1(mx)},${f1(my - 0.6 + sm * 1.4)} ${f1(mx + mw)},${f1(my - 0.2 - sm * 0.4)}" stroke="${lc}" stroke-width="1.15" fill="none" stroke-linecap="round"/><path d="M${f1(mx - mw * 0.7)},${f1(my + 0.9)} Q${f1(mx)},${f1(my + 1.5 + sm * 0.5)} ${f1(mx + mw * 0.7)},${f1(my + 0.9)}" stroke="${lc2}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
    if (st.fear) s += `<path d="M${f1(mx - mw - 0.4)},${f1(my - 1.5)} q-0.7,1 -0.2,2.4 M${f1(mx + mw + 0.4)},${f1(my - 1.5)} q0.7,1 0.2,2.4" stroke="${c.shade}" stroke-width="0.6" fill="none"/>`;
  }
  // hair / headscarf over the top
  const topArc = (k, y0, y1) => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.03 - 1.06 * i / 8); return [Math.cos(a) * rx * k, -Math.sin(a) * ry * k * 1.0]; });
  if (who === "mother") {
    const night = st.scarf === "night", sc = [[-rx * 1.12, ry * (night ? 0.25 : -0.05)], ...topArc(1.14).map(([x, y]) => [x * (x < 0 ? 1.08 : 1), y * 1.18 - 0.5]), [rx * 1.05, -ry * 0.25], [cx + rx * 0.55, -ry * (night ? 0.72 : 0.5)], [cx, -ry * (night ? 0.66 : 0.58)], [cx - rx * 0.6, -ry * 0.5], [-rx * 0.95, ry * 0.2]];
    const kn = o.view === "b" ? 0 : 1;
    s += shape(sc, { fill: M.scarf, shade: M.scarfT, rim: c.rim, rimW: c.rimW, side, ink: 1, cols: [M.scarfT], np: 3, extra: Array.from({ length: 4 }, (_, j) => `<path d="M${f1(-rx + j * 4)},${f1(-ry * 1.1)} q${f1(rx * 0.9)},${f1(ry * 0.5)} ${f1(rx * 1.6 - j * 3)},${f1(ry * 0.35 + j)}" stroke="${M.scarfT}" stroke-width="0.9" fill="none"/>`).join("") + Array.from({ length: 36 }, (_, i) => `<circle cx="${f1(-rx * 1.1 + hash(i * 2.1) * rx * 2.3)}" cy="${f1(-ry * 1.15 + hash(i * 3.3 + 1) * ry * 0.95)}" r="0.55" fill="${M.ochre}"/>`).join("") }, 77);
    const kx = -rx * 1.05 * 0.9, ky = ry * 0.2, sw = Math.sin(t * 1.7) * 0.8 * (st.sway ?? 1);
    s += shape(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return [kx + Math.cos(a) * 4.6, ky + Math.sin(a) * 4]; }), { fill: M.scarf, shade: M.scarfT, rim: c.rim, rimW: 0.6, side, ink: 0.9 }, 78) + shape([[kx - 1, ky + 3], [kx - 5 + sw, ky + 11], [kx - 2.5 + sw, ky + 13], [kx + 1.5, ky + 5]], { fill: M.scarf, shade: M.scarfT, side, ink: 0.8 }, 79);
    if (night) s += `<path d="M${f1(cx + rx * 0.5)},${f1(-ry * 0.55)} q1.4,1.6 0.8,3.2 M${f1(cx + rx * 0.2)},${f1(-ry * 0.6)} q0.6,1.6 -0.2,2.6" stroke="${M.hairB}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="${f1(-rx * cs + 0.3)}" cy="${f1(earY + 2.6)}" r="0.8" fill="${M.ochre}" stroke="${INK}" stroke-width="0.3"/>`;
  } else {
    const hl = who === "boy" ? 0.74 : 0.8, xf = Math.min(0.98, cs + 0.9 * Math.sin(ph)) * rx, bk = o.view === "b";
    const hp = [...topArc(1.06), ...(bk ? [[rx * 0.98, ry * 0.2], [rx * 0.6, ry * 0.62], [0, ry * 0.72], [-rx * 0.6, ry * 0.62], [-rx * 0.98, ry * 0.2]] : [[xf, -ry * 0.2], [xf * 0.8, -ry * 0.55], [cx * 0.4 + rx * 0.1, -ry * hl], [-rx * 0.4, -ry * 0.62], [-rx * 0.97, ry * (yaw > 0.7 ? 0.1 : -0.2)]])];
    s += shape(hp, { fill: M[P.hair], shade: M.hairB, rim: c.rim, rimW: c.rimW * 0.8, side, ink: 0.7, ten: 0.45, cols: [M.skinBL] }, 91);
    if (who === "boy") s += Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.98 - 0.96 * i / 8); return `<path d="M${f1(Math.cos(a) * rx * 1.04)},${f1(-Math.sin(a) * ry * 1.04)} q${f1(Math.cos(a) * 1.3)},${f1(-Math.sin(a) * 1.3 - 0.8)} ${f1(Math.cos(a) * 1.8 + 1)},${f1(-Math.sin(a) * 1.3)}" stroke="${M.hairB}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`; }).join("");
    else s += Array.from({ length: 6 }, (_, i) => `<path d="M${f1(cx - rx * 0.5 + i * rx * 0.2)},${f1(-ry * (hl - 0.05))} l${f1((hash(i) - 0.5) * 1.6)},${f1(1.8 + hash(i + 4))}" stroke="${M.puff}" stroke-width="0.7" stroke-linecap="round"/>`).join("");
  }
  return s;
}
// ------------------------------------------------------------------ cloth patterns
const fan = (x, y, sz, col) => `<path d="M${f1(x)},${f1(y)} L${f1(x - sz * 0.62)},${f1(y - sz * 0.8)} Q${f1(x)},${f1(y - sz * 1.2)} ${f1(x + sz * 0.62)},${f1(y - sz * 0.8)} Z" fill="${col}"/><path d="M${f1(x)},${f1(y)} L${f1(x - sz * 0.25)},${f1(y - sz)} M${f1(x)},${f1(y)} L${f1(x + sz * 0.25)},${f1(y - sz)}" stroke="${M.wrapper}" stroke-width="0.4"/>`;
const wrapperPrint = (x0, x1, y0, y1, seed, sway = 0) => { let s = ""; const rows = Math.max(2, Math.round((y1 - y0) / 13));
  for (let r = 0; r < rows; r++) { const y = y0 + 7 + r * 13 + (y1 - y0 - rows * 13) / 2, wv = Math.sin(r * 1.7 + seed) * 1.4;
    if (r % 2 === 0) for (let i = 0; i < 5; i++) { const x = lerp(x0, x1, (i + 0.5 + (r % 4 === 0 ? 0 : 0.5) * 0) / 5) + wv; s += fan(x, y + Math.sin(x * 0.4 + seed) * 1.2, 6.2, M.ochre); }
    else for (let i = 0; i < 12; i++) { const x = lerp(x0, x1, (i + 0.5) / 12); s += `<circle cx="${f1(x + wv)}" cy="${f1(y + Math.sin(x * 0.4 + seed) * 1.2)}" r="0.7" fill="${M.meat}"/>`; } }
  return s; };
// ------------------------------------------------------------------ props (placeholder boxes of DESIGN-SETS 2, units; origin = the prop's grip point written per kind)
const PROPS = {
  jar: { w: 13, h: 20, grip: [0, -10], draw: () => `<path d="M-6.5,0 L-6.5,-17 Q-6.5,-19 -4,-19 L4,-19 Q6.5,-19 6.5,-17 L6.5,0 Z" fill="${M.jar}" stroke="${INK}" stroke-width="0.8"/><path d="M-7.5,-19 h15 v3 h-15 Z" fill="${M.ochre}" stroke="${INK}" stroke-width="0.7"/><ellipse cx="0" cy="-8" rx="4.5" ry="5.5" fill="${M.glowDisk}" opacity="0.55"/>` },
  lamp: { w: 18, h: 6, grip: [0, -3], draw: (o) => `<path d="M-9,-6 Q0,-1 9,-6 L7,0 L-7,0 Z" fill="${M.lampLit}" stroke="${INK}" stroke-width="0.8"/><path d="M0,-6 q-2.2,-3 0,-8 q2.2,5 0,8 Z" fill="${M.flame}" opacity="${o?.flame ?? 1}"/>` },
  broom: { w: 8, h: 55, grip: [0, -14], draw: () => `<path d="M-2,-55 L2,-55 L3,-8 L-3,-8 Z" fill="${M.frond}" stroke="${INK}" stroke-width="0.7"/><path d="M-3,-8 L3,-8 L6,0 L-6,0 Z" fill="${M.frondT}" stroke="${INK}" stroke-width="0.7"/><path d="M-3,-14 h6" stroke="${INK}" stroke-width="1"/>` },
  basket: { w: 30, h: 14, grip: [-14, -9], draw: () => `<path d="M-15,-14 L15,-14 L11,0 L-11,0 Z" fill="${M.frond}" stroke="${INK}" stroke-width="0.8"/><ellipse cx="0" cy="-14" rx="15" ry="3" fill="${M.ashT}" stroke="${INK}" stroke-width="0.7"/><path d="M-12,-7 h24" stroke="${M.frondT}" stroke-width="0.8"/>` },
  torch: { w: 8, h: 70, grip: [0, -22], draw: (o) => `<path d="M-1.6,-48 L1.6,-48 L2.4,0 L-2.4,0 Z" fill="${M.frond}" stroke="${INK}" stroke-width="0.7"/><path d="M-5,-46 Q-8,-62 0,-84 Q8,-62 5,-46 Z" fill="${M.fire}" opacity="${o?.flame ?? 1}"/><path d="M-2.6,-48 Q-3,-60 0,-70 Q3,-60 2.6,-48 Z" fill="${M.fireHot}" opacity="${o?.flame ?? 1}"/>` },
  box: { w: 24, h: 30, grip: [0, -15], draw: () => `<rect x="-12" y="-30" width="24" height="30" fill="${M.potS}" stroke="${INK}" stroke-width="0.8"/>` },
};
const propSvg = (kind, p, k, o) => `<g transform="translate(${f1(p.x)},${f1(p.y)}) rotate(${f1(p.rot)}) scale(${k})">${PROPS[kind].draw(o)}</g>`;
export { PROPS };
// ------------------------------------------------------------------ the rig
// pose: { view, yaw, pelvis [x,y], tor, head (extra tilt), sag (head forward u), n, f: { w: [x,y] | {grip:[x,y] (units), pose, ang}, pose, hint [dx,dy], hold {kind, grip, rot0, k, flame} }, ln, lf: { a: [x,y], hint, fa (foot deg) }, front: ["f"] (arm drawn in front of the torso), props: [{kind,x,y,rot}] }
function figure(who, st, t, pose) {
  const P = PPL[who], k = st.scale ?? 3.6, fc = st.facing ?? 1, ox = st.x ?? 540, oy = st.y ?? 1500, view = pose.view ?? st.view ?? "q";
  if (st.light) LK.mood(st.threat ?? LK.STATE[st.light] ?? 0);
  const c = colours(who, st), rimS = (st.rim ?? 1) * fc, side = rimS;
  const yaw = st.yaw ?? pose.yaw ?? { f: 0, q: 0.55, s: 1, b: 0 }[view], th = { f: 0, q: 40, s: 86, b: 0 }[view] * Math.PI / 180, lat = Math.cos(th) * P.shW, dep = Math.sin(th);
  const br = (st.breath ?? 1) * Math.sin(t * 2 * Math.PI / (who === "boy" ? 2.6 : who === "sister" ? 3.4 : 4)) * ({ boy: 0.5, sister: 0.6, mother: 0.4 }[who]), swy = Math.sin(t * 1.9 + hash(who.length) * 6) * (st.sway ?? 1);
  const pel = pose.pelvis ?? [0, -P.hipY], tor = pose.tor ?? 0, nb = add(pel, R([0, -(P.trunk + br * 0.3)], tor)), hAng = tor + (pose.head ?? 0) + (st.tilt ?? 0);
  const hc = add(nb, add(R([0, -(P.neck + P.ry)], hAng), [(pose.sag ?? 0) * Math.cos(rad(tor)), 0]));
  const hw = Math.sqrt(lat * lat + (P.shW * 0.5 * dep) ** 2) + (view === "s" ? 0 : 0), sgn = view === "b" ? -1 : 1;
  const shN = add(nb, R([-lat * sgn * (view === "s" ? 0.2 : 1), 2.5], tor)), shF = add(nb, R([lat * sgn * (view === "s" ? 0.2 : 1) * (view === "q" ? 0.8 : 1), 2.5], tor));
  const hipN = add(pel, R([-P.hip * Math.cos(th) * sgn, 0], tor)), hipF = add(pel, R([P.hip * Math.cos(th) * sgn * 0.9, 0], tor));
  const px = (p) => [ox + fc * k * p[0], oy + k * p[1]], U = (g) => `<g transform="translate(${f1(ox)},${f1(oy)}) scale(${f1(fc * k * 100) / 100},${k})">${g}</g>`;
  const col = { fill: c.fill, shade: c.shade, rim: c.rim, rimW: c.rimW * 0.7, side };
  // ---- limbs
  const arm = (key) => {
    const A = pose[key] ?? {}, S = key === "n" ? shN : shF, sd = key === "n" ? "N" : "F"; let target = A.w ?? [S[0] + (key === "n" ? 2 : -1), S[1] + (P.up + P.fo) * 0.97];
    const ovr = st["wrist" + sd]; if (ovr) target = [(ovr[0] - ox) / (fc * k), (ovr[1] - oy) / k];
    const hint = A.hint ?? [0, 1], hp = A.pose ?? "open", hk = P.hand * k / 280;
    let w = target, e, ang = 0;
    if (target.grip) {   // a hand to a grip point (units): the wrist from contacts.gripTarget, then IK to it
      for (let i = 0; i < 4; i++) { const el = ik(S, w.cur ?? target.grip, P.up, P.fo, hint).j; const gt = gripTarget({ grip: px(target.grip), pose: hp, scale: hk, root: { x: ox + fc * k * el[0], y: oy + k * el[1] }, W: 9e3, H: 9e3 }); w = Object.assign([(gt.x - ox) / (fc * k), (gt.y - oy) / k], { cur: [(gt.x - ox) / (fc * k), (gt.y - oy) / k] }); }
      w = w.cur;
    }
    const r = ik(S, w, P.up, P.fo, hint); e = r.j; w = r.e;
    const wp = px(w), ep = px(e), sp = px(S);
    return { S, e, w, wp, ep, sp, A, hp, hk, key };
  };
  const aN = arm("n"), aF = arm("f");
  // ---- cloth by person
  const cloth = who === "boy" ? { sleeve: M.shirt, sleeveT: M.shirtT, sl: 0.5, stripe: true } : who === "mother" ? { sleeve: M.blouse, sleeveT: M.blouseT, sl: 0.4 } : null;
  const armSvg = (a, front) => {
    const ps = [a.S, lerp2(a.S, a.e, 0.5), a.e, lerp2(a.e, a.w, 0.5), a.w], wd = who === "boy" ? [5, 4, 3.4] : who === "sister" ? [4.6, 4.1, 3.4] : [5.2, 4.4, 3.5];
    const pts = LK.taperPts(ps, wd[0], wd[2], 0.5, 5), skinSh = shape(pts, { ...col, ink: 0.9, wob: 0.15 }, 21);
    let s = skinSh;
    if (cloth) { const cut = [a.S, lerp2(a.S, a.e, 0.5), lerp2(a.S, a.e, cloth.sl + 0.5 * (who === "boy" ? 0.5 : 0))].filter(Boolean); s += shape(LK.taperPts(cut, wd[0] + 1.6, wd[1] + 2.2, 0.4, 7), { fill: cloth.sleeve, shade: cloth.sleeveT, rim: c.rim, rimW: c.rimW * 0.6, side, ink: 0.9 }, 23); if (cloth.stripe) { const q = lerp2(a.S, a.e, cloth.sl + 0.18), d = sub(a.e, a.S), nn = [-d[1] / len(d), d[0] / len(d)], hw2 = wd[1] + 1.8; s += `<path d="M${f1(q[0] - nn[0] * hw2)},${f1(q[1] - nn[1] * hw2)} L${f1(q[0] + nn[0] * hw2)},${f1(q[1] + nn[1] * hw2)}" stroke="${M.stripe}" stroke-width="1.5"/>`; } }
    return U(s);
  };
  const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const handSvg = (a, owner) => {
    const dx = a.wp[0] - a.ep[0], dy = a.wp[1] - a.ep[1], ang = Math.atan2(dx, -dy) * 180 / Math.PI;
    if (globalThis.__ARMLOG) logArm({ owner, shoulder: a.S, elbow: a.e, wrist: a.w, k, headH: 2 * P.ry, headW: 2 * P.rx, handLen: P.hand, sleeveW: 8, cuff: a.w, glove: a.w, midX: pel[0], holding: !!a.A.hold || !!a.A.touch, fore: 1 });
    // attachedArm draws the forearm cone too: keep only the hand (clip beyond the wrist), the sleeve is ours
    const id = cid("h"), arm = attachedArm({ root: { x: a.ep[0], y: a.ep[1] }, hand: { x: a.wp[0], y: a.wp[1] }, scale: Math.max(a.hk, 0.15), skin: c.fill, sleeve: c.fill, cuff: false, pose: a.hp, look: "simple", owner, headH: 2 * P.ry * k, touch: a.A.touch, holds: a.A.hold?.id, reach: a.A.reach });
    const h = 600, inv = `rotate(${f1(-ang)}) translate(${f1(-a.wp[0])},${f1(-a.wp[1])})`;
    return `<g transform="translate(${f1(a.wp[0])},${f1(a.wp[1])}) rotate(${f1(ang)})"><clipPath id="${id}"><rect x="-400" y="${-h}" width="800" height="${h + 20 * Math.max(a.hk, 0.15) * 3}"/></clipPath><g clip-path="url(#${id})"><g transform="${inv}">${arm}</g></g></g>`;
  };
  const leg = (key, hip) => {
    const A = pose["l" + key] ?? { a: [hip[0] + (key === "n" ? -2 : 2), -2] }, ik2 = ik(hip, A.a, P.th, P.sh, A.hint ?? [1, 0]), ank = ik2.e, kn = ik2.j;
    if (globalThis.__FOOTLOG && ank[1] > -4) logFoot({ owner: `${who}.${key}`, at: px(ank), planted: true, on: "floor" });
    return { hip, kn, ank, fa: A.fa ?? 0 };
  };
  const lN = leg("n", hipN), lF = leg("f", hipF);
  const legSvg = (l, far) => {
    const lw = who === "boy" ? [6.6, 4.6, 3.2] : who === "sister" ? [5.6, 4, 3.0] : [7.2, 5.2, 3.4];
    const ps = [l.hip, lerp2(l.hip, l.kn, 0.5), l.kn, lerp2(l.kn, l.ank, 0.5), l.ank];
    let s = shape(LK.taperPts(ps, lw[0], lw[2], 0.5, 9), { ...col, ink: 0.9, wob: 0.15 }, far ? 41 : 43);
    const fw = view === "f" || view === "b" ? 4 : 9, fd = view === "b" ? -1 : 1, ft = [[l.ank[0] - 3.2, l.ank[1] - 1.2], [l.ank[0] + 2, l.ank[1] - 2.2], [l.ank[0] + fw * 0.95, l.ank[1] + 0.2], [l.ank[0] + fw, l.ank[1] + 2.2], [l.ank[0] - 2.6, l.ank[1] + 2.4]].map((p) => R(sub(p, l.ank), l.fa).map((v, i) => v + l.ank[i]));
    s += shape(ft, { ...col, ink: 0.85, ten: 0.4 }, 45);
    if (who === "boy") s += shape(LK.taperPts([l.hip, lerp2(l.hip, l.kn, 0.5), lerp2(l.hip, l.kn, 1.02)], 8.4, 6.8, 0.5, 4), { fill: M.shorts, shade: M.shortsT, rim: c.rim, rimW: 0.7, side, ink: 0.9 }, 47);
    return U(s);
  };
  // ---- torso / garment by person
  const T2 = (pts) => pts.map((p) => add(pel, R(p, tor)));
  const wv = hw, sh0 = P.trunk + 1;
  let torso = "";
  if (who === "boy") {
    const w0 = wv * 1.0 + 0.5 + br * 0.15;
    torso = shape(T2([[-w0 - 0.5, -sh0 + 3 - br * 0.3], [-w0 * 0.55, -sh0 - 1.5], [0, -sh0 - 1.2], [w0 * 0.55, -sh0 - 1.5], [w0 + 0.5, -sh0 + 3 - br * 0.3], [w0 + 1.6 + br * 0.2, -sh0 * 0.55], [w0 + 2.4, 8 + swy * 0.4], [0, 9.6], [-w0 - 2.4, 8 - swy * 0.4], [-w0 - 1.6, -sh0 * 0.55]]), { fill: M.shirt, shade: M.shirtT, rim: c.rim, rimW: c.rimW, side, ink: 1, cols: [M.shirtT], np: 3, pa: 0.25, extra: "" }, 11);
    const pc = add(pel, R([-wv * 0.7, -sh0 + 6], tor)); torso += `<g transform="translate(${f1(pc[0])},${f1(pc[1])}) rotate(${f1(tor)})"><rect x="-2.6" y="-2.6" width="5.2" height="5.2" rx="0.6" fill="${M.wrapper}" stroke="${INK}" stroke-width="0.6"/><path d="M-2,-0.8 L2,-0.8 M-2,0.8 L2,0.8" stroke="${M.ochre}" stroke-width="0.5"/></g>`;
    if (view !== "s") torso += `<path d="M${f1(nb[0] - 4)},${f1(nb[1] + 0.5)} Q${f1(nb[0])},${f1(nb[1] + 3.5)} ${f1(nb[0] + 4)},${f1(nb[1] + 0.5)}" stroke="${M.stripe}" stroke-width="1.5" fill="none" transform="rotate(${f1(tor)} ${f1(nb[0])} ${f1(nb[1])})"/>`;
  } else if (who === "sister") {
    const w0 = wv * 0.95 + br * 0.2, hem = 22, hw2 = wv * 1.3 + 4;
    torso = shape(T2([[-w0, -sh0 + 3], [-w0 * 0.5, -sh0 - 0.6], [w0 * 0.5, -sh0 - 0.6], [w0, -sh0 + 3], [w0 * 0.7, -8], [hw2 + 1, hem + swy * 0.5], [0, hem + 2.6], [-hw2 - 1, hem - swy * 0.5], [-w0 * 0.7, -8]]), { fill: M.dress, shade: M.dressT, rim: c.rim, rimW: c.rimW, side, ink: 1, cols: [M.dressT], np: 3, pa: 0.22, extra: "" }, 12);
    const hb = T2([[-hw2 - 0.8, hem - 5.5], [hw2 + 0.8, hem - 5.5], [hw2 + 1.2, hem + 2.4], [-hw2 - 1.2, hem + 2.4]]);
    torso += `<g clip-path="none"><path d="M${hb.map((p) => `${f1(p[0])},${f1(p[1])}`).join(" L")} Z" fill="${M.wrapper}" opacity="0.92"/>` + Array.from({ length: 8 }, (_, i) => { const q = add(pel, R([lerp(-hw2, hw2, (i + 0.5) / 8), hem - 1.5], tor)); return `<path d="M${f1(q[0] - 1.5)},${f1(q[1] + 1.4)} q1.5,-3.4 3,0" stroke="${M.ochre}" stroke-width="0.8" fill="none"/>`; }).join("") + `</g>`;
    const pk = add(pel, R([wv * 0.2, 3], tor)); torso += `<rect x="${f1(pk[0] - 3)}" y="${f1(pk[1] - 2.5)}" width="6" height="6" rx="0.8" fill="${M.wrapper}" stroke="${INK}" stroke-width="0.6"/><path d="M${f1(pk[0] - 2)},${f1(pk[1] + 1.5)} q2,-2.6 4,0" stroke="${M.ochre}" stroke-width="0.7" fill="none"/>`;
  } else {
    const w0 = wv * 1.0 + br * 0.2, bl = 8;
    torso = shape(T2([[-w0 - 1, -sh0 + 3], [-w0 * 0.5, -sh0 - 0.8], [w0 * 0.5, -sh0 - 0.8], [w0 + 1, -sh0 + 3], [w0 * 0.85, -14], [w0 * 0.8, bl], [-w0 * 0.8, bl], [-w0 * 0.85, -14]]), { fill: M.blouse, shade: M.blouseT, rim: c.rim, rimW: c.rimW, side, ink: 1, cols: [M.blouseT], np: 2, pa: 0.2 }, 13);
    // wrapper: tied at the waist, falls to the ankle in two long folds, print rows, faded hem with one darn
    const wl = Math.min(lN.ank[1], lF.ank[1]), top = pel[1] + 2, bot = Math.max(lN.ank[1], lF.ank[1]) + 1, wd = 17 + (view === "s" ? -4 : 0), kneel = lN.ank[1] < pel[1] + 30;
    const kMax = Math.max(lN.kn[0], lF.kn[0]), kMin = Math.min(lN.kn[0], lF.kn[0]), ky = Math.max(lerp(top, bot, 0.5), Math.max(lN.kn[1], lF.kn[1])), aMax = Math.max(lN.ank[0], lF.ank[0]), aMin = Math.min(lN.ank[0], lF.ank[0]);
    const wp = [[-wd + swy * 0.3, top], [wd + swy * 0.3, top], [Math.max(wd * 1.05, kMax + wd * 0.6) + swy * 0.4, ky], [aMax + 9 + swy * 0.8, bot], [aMin - 9 - swy * 0.8, bot], [Math.min(-wd * 1.05, kMin - wd * 0.6) - swy * 0.4, ky]];
    const xs = wp.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), id = cid("w");
    torso += shape(wp, { fill: M.wrapper, shade: M.wrapperT, rim: c.rim, rimW: c.rimW * 0.8, side, ink: 1, cols: [M.wrapperT], np: 3, pa: 0.3, per: 9, extra: wrapperPrint(x0 + 2, x1 - 2, top + 6, bot - 9, 3 + (st.seed ?? 0)) + `<rect x="${f1(x0 - 2)}" y="${f1(bot - 7)}" width="${f1(x1 - x0 + 4)}" height="8" fill="${M.wrapperT}" opacity="0.55"/><path d="M${f1(x0 + 6)},${f1(bot - 3)} l1.2,-1.4 l1.2,1.4 l1.2,-1.4" stroke="${M.meat}" stroke-width="0.4" fill="none"/><path d="M${f1(lerp(top, bot, 0.2) * 0 + (x0 + x1) / 2 - 3)},${f1(lerp(top, bot, 0.35))} q3,10 1,24" stroke="${M.wrapperL}" stroke-width="0.8" fill="none" opacity="0.7"/>` }, 14);
    torso += `<path d="M${f1(-2)},${f1(top - 0.5)} l-3,6 l3.4,-1.4 l3.4,4 l-0.6,-7 z" fill="${M.wrapperT}" stroke="${INK}" stroke-width="0.5"/>`;
  }
  // neck, head, mark
  const nk = attachedNeck({ base: { x: nb[0], y: nb[1] + 1.5 }, head: { x: hc[0], y: hc[1] }, rot: hAng, scale: 1, jaw: P.ry * 0.92, wTop: P.rx * 0.34, wBot: P.rx * 0.42, skin: c.shade, skinS: mix(c.shade, INK, 0.3), lw: 0.9, owner: `${who}.head`, headH: 2 * P.ry, headW: 2 * P.rx, k, view: view === "b" ? "back" : view === "s" ? "side" : "front", hidden: false });
  let mk = "";
  if (st.mark) { const q = neckPoints({ base: { x: nb[0], y: nb[1] + 1.5 }, head: { x: hc[0], y: hc[1] }, rot: hAng, jaw: P.ry * 0.92 }), mp = [lerp(q.bx, q.tx, 0.55) + 0.6, lerp(q.by, q.ty, 0.55)]; mk = `<circle cx="${f1(mp[0])}" cy="${f1(mp[1])}" r="1.15" fill="${mix(M.feedT, "#ffffff", 0.18)}" opacity="0.6"/><circle cx="${f1(mp[0])}" cy="${f1(mp[1])}" r="0.75" fill="${M.feedT}"/><circle cx="${f1(mp[0])}" cy="${f1(mp[1])}" r="0.5" fill="#c92a2a"/>`; }
  const head = `<g transform="translate(${f1(hc[0])},${f1(hc[1])}) rotate(${f1(hAng)})">${headSvg(who, st, c, t, { yaw, side, view: pose.headView ?? view, breath: br })}</g>`;
  // ---- held props via contacts.mjs
  let props = "", propAbove = "";
  const holdOf = (a) => a.A.hold;
  for (const [a, owner] of [[aN, `${who}.N`], [aF, `${who}.F`]]) { const hd = holdOf(a); if (!hd) continue; const dx = a.wp[0] - a.ep[0], dy = a.wp[1] - a.ep[1], ang = Math.atan2(dx, -dy) * 180 / Math.PI;
    const hp = heldProp({ id: hd.id ?? `${who}.${hd.kind}`, hand: { wrist: { x: a.wp[0], y: a.wp[1] }, ang, scale: Math.max(a.hk, 0.15), pose: a.hp }, by: owner, grip: hd.grip ?? PROPS[hd.kind].grip, k, rot0: hd.rot0 ?? 0, turn: hd.turn, state: hd.state });
    (hd.over ? propAbove += propSvg(hd.kind, hp, k, hd) : props += propSvg(hd.kind, hp, k, hd)); }
  const extra = (pose.props ?? []).map((q) => { const pp = { x: ox + fc * k * q.x, y: oy + k * q.y, rot: q.rot ?? 0 }; logProp({ id: q.id ?? q.kind, at: [pp.x, pp.y], base: [pp.x, pp.y], on: "floor", free: "on the floor" }); return propSvg(q.kind, pp, k, q); }).join("");
  J[who] = { head: px(hc), neck: px(nb), shN: px(shN), shF: px(shF), wN: aN.wp, wF: aF.wp, aN: px(lN.ank), aF: px(lF.ank), pelvis: px(pel), kN: px(lN.kn), kF: px(lF.kn) };
  const frontArm = (pose.front ?? ["n"]), parts = { n: [armSvg(aN), handSvg(aN, `${who}.N`)], f: [armSvg(aF), handSvg(aF, `${who}.F`)] };
  const behind = ["n", "f"].filter((x) => !frontArm.includes(x)), ahead = ["n", "f"].filter((x) => frontArm.includes(x));
  const dir = fc;
  return extra + behind.map((x) => parts[x].join("")).join("") + legSvg(lF, true) + U(torso) + legSvg(lN, false) + U(nk + mk) + U(head) + (pose.propsFirst ? props : "") + ahead.map((x) => parts[x].join("")).join("") + (pose.propsFirst ? "" : props) + propAbove;
}
export { figure };
// ------------------------------------------------------------------ poses (units, the figure faces +x, origin = ground under the figure)
const A = (w, pose = "open", o = {}) => ({ w, pose, ...o });
const G = (grip, pose = "open", o = {}) => ({ w: { grip }, pose, ...o });
const FL = 0;
const POSE_TABLE = {
  boy: {
    stand: {},
    asleep: { view: "q", yaw: 0, tor: 88, pelvis: [-26, -11], head: 0, ln: { a: [-50, -14], hint: [0, -1] }, lf: { a: [-52, -8], hint: [0, -1] }, n: A([26, -11], "grip", { hint: [0, -1] }), f: A([2, -5], "grip"), front: ["n"] },
    jar_slam: { view: "q", pelvis: [-6, -30], tor: 38, head: -20, ln: { a: [-30, -3], hint: [1, 0] }, lf: { a: [-26, -3], hint: [1, 0] }, n: G([44, -5], "palm", { hint: [0, 1] }), f: G([43, -20], "open", { hint: [0, 1] }), props: [{ kind: "jar", x: 44, y: 0, id: "jar" }], front: ["n", "f"] },
    jar_up: { view: "q", tor: -6, head: -4, n: A([17, -108], "open", { hint: [0, 1], hold: { kind: "jar", turn: false } }), f: A([28, -108], "open", { hint: [0, 1] }), front: ["n", "f"] },
    drag: { view: "q", pelvis: [-10, -40], tor: 26, head: -12, ln: { a: [-30, -2], hint: [1, 0] }, lf: { a: [-14, -2], hint: [1, 0] }, n: A([20, -62], "open"), f: A([22, -54], "open"), front: ["n", "f"] },
    wrists: { view: "q", pelvis: [-16, -48], tor: -22, head: 12, ln: { a: [-34, -2], hint: [1, 0] }, lf: { a: [-10, -2], hint: [1, 0] }, n: A([32, -34], "grip"), f: A([34, -28], "grip"), front: ["n", "f"] },
    brace: { view: "q", pelvis: [-20, -48], tor: -30, head: 16, ln: { a: [-36, -2], hint: [1, 0] }, lf: { a: [18, -30], fa: -80, hint: [1, 0] }, n: A([26, -36], "grip"), f: A([28, -30], "grip"), front: ["n", "f"], props: [{ kind: "box", x: 30, y: 0 }] },
    throw_wind: { view: "q", pelvis: [0, -58], tor: -22, head: 16, ln: { a: [-20, -2], hint: [1, 0] }, lf: { a: [14, -2], hint: [1, 0] }, n: A([-30, -124], "grip", { hint: [0, -1], hold: { kind: "lamp", turn: false } }), f: A([14, -92], "open") },
    throw: { view: "q", pelvis: [6, -56], tor: 28, head: -14, ln: { a: [-22, -2], hint: [1, 0] }, lf: { a: [28, -3], hint: [1, 0] }, n: A([46, -104], "open", { hint: [0, 1] }), f: A([-6, -76], "open"), props: [{ kind: "lamp", x: 66, y: -92, rot: 24 }] },
    hold: { view: "q", pelvis: [-4, -13], tor: 8, head: 24, ln: { a: [-26, -3], hint: [1, 0] }, lf: { a: [-22, -3], hint: [1, 0] }, n: A([14, -40], "open"), f: A([30, -50], "open"), front: ["n", "f"] },
  },
  sister: {
    stand: {},
    finger: { view: "s", yaw: 1, tor: -90, pelvis: [30, -6], head: 0, ln: { a: [74, -4], hint: [0, -1] }, lf: { a: [74, -7], hint: [0, -1] }, n: A([-4, -60], "point", { hint: [1, 0] }), f: A([4, -3], "grip") },
    pale: { view: "q", yaw: 0.6, tor: -90, pelvis: [30, -8], head: -26, ln: { a: [74, -5], hint: [0, -1] }, lf: { a: [74, -9], hint: [0, -1] }, n: A([2, -3], "open"), f: A([8, -12], "open") },
    ankle: { view: "q", yaw: 0.6, tor: -90, pelvis: [30, -8], head: -16, ln: { a: [52, -40], hint: [0, -1] }, lf: { a: [74, -4], hint: [0, -1] }, n: A([-6, -4], "open"), f: A([6, -10], "open") },
    limp: { view: "q", pelvis: [30, -20], tor: -62, head: -38, ln: { a: [52, -5], hint: [0, -1] }, lf: { a: [56, -3], hint: [0, -1] } },
    reach: { view: "q", pelvis: [30, -20], tor: -52, head: -14, ln: { a: [52, -5], hint: [0, -1] }, lf: { a: [56, -3], hint: [0, -1] }, n: A([-14, -62], "palm", { touch: { id: "boy.head" } }) },
  },
  mother: {
    stand: {},
    burst: { view: "q", ln: { a: [-8, -2], hint: [1, 0] }, lf: { a: [18, -9], hint: [1, 0] }, tor: 4, n: A([24, -116], "palm", { hint: [0, 1] }), f: A([34, -158], "hold", { hint: [0, 1], hold: { kind: "torch", turn: false } }), front: ["n", "f"] },
    wrap: { view: "q", pelvis: [-4, -42], tor: 24, head: 32, ln: { a: [-32, -2], hint: [1, 0] }, lf: { a: [-28, -2], hint: [1, 0] }, n: A([40, -58], "open"), f: A([44, -46], "open"), front: ["n", "f"] },
    sweep_pull: { view: "q", pelvis: [-6, -80], tor: 52, head: -22, ln: { a: [-10, -2], hint: [1, 0] }, lf: { a: [10, -2], hint: [1, 0] }, n: A([44, -50], "grip", { hint: [0, 1], hold: { kind: "basket", rot0: 0, turn: false } }), f: A([52, -28], "grip", { hint: [0, 1], hold: { kind: "broom", turn: false } }), front: ["n", "f"] },
    sweep_lift: { view: "q", pelvis: [-6, -80], tor: 46, head: -16, ln: { a: [-10, -2], hint: [1, 0] }, lf: { a: [10, -2], hint: [1, 0] }, n: A([44, -50], "grip", { hint: [0, 1], hold: { kind: "basket", turn: false } }), f: A([40, -42], "grip", { hint: [0, 1], hold: { kind: "broom", turn: false, rot0: 20 } }), front: ["n", "f"] },
    door: { view: "b", headView: "q", yaw: 0.9, tor: 0, ln: { a: [-6, -2], hint: [1, 0] }, lf: { a: [8, -2], hint: [1, 0] }, n: A([-14, -84], "grip", { hint: [0, 1], hold: { kind: "basket", turn: false } }), f: A([22, -130], "palm", { hint: [0, 1] }), front: ["n"] },
    freeze: { view: "f", yaw: 0, ln: { a: [-7, -2], hint: [1, 0] }, lf: { a: [8, -2], hint: [1, 0] }, n: A([-12, -88], "grip", { hint: [0, 1], hold: { kind: "basket", turn: false, rot0: 5 } }), f: A([14, -70], "open") },
  },
};
export const POSES = {};
export const POSE_TABLE_ = POSE_TABLE;
export function boy(c, st = {}, t = 0) { return figure("boy", st, t, POSE_TABLE.boy[st.pose ?? "stand"] ?? POSE_TABLE.boy.stand); }
export function sister(c, st = {}, t = 0) { return figure("sister", st, t, POSE_TABLE.sister[st.pose ?? "stand"] ?? POSE_TABLE.sister.stand); }
export function mother(c, st = {}, t = 0) { return figure("mother", st, t, POSE_TABLE.mother[st.pose ?? "stand"] ?? POSE_TABLE.mother.stand); }
for (const w in POSE_TABLE) POSES[w] = Object.keys(POSE_TABLE[w]);

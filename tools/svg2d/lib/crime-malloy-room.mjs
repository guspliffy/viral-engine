// Iron Mike Malloy: the back stair (set B), Murphy's rented room (set E) and every hand prop (builder 3, 4 Dec 2026).
// Look: Hinterkaifeck hand-inked oldcel (lib/oldcel.mjs ink / shape / poly / tube, lib/oldcel3d.mjs pinhole + cards).
// Sources: storyboards/series/crime/malloy/DESIGN-SETS.md (B, E, PROPS), design/sol/BUILD-PROMPTS.md section 5 (hex, px pins).
// No lettering, digits or numerals anywhere: labels are blank or carry one pictogram.
//
// ---------------------------------------------------------------- HOW TO USE (what the bar and street builders import)
// PROPS (design px, 1 px = 1 mm of the DRAWN size; hand props are drawn 1.3x real, furniture and fixtures true size).
//   Draw one as a card:  card(K, worldPos, 0.001 * s, () => propTumbler({ level: 0.3 }), { ay: 0 })
//   (mpp 0.001 = the design px; s = a size trim, 1 = true to the table). All props: `propXxx(o = {}) -> svg string`.
//   Anchor (0,0) = base centre on its resting surface, y up = negative, unless PROP_INFO[name].anchor says "top"
//   (hung things) or "wall" (the plate centre of a wall fixture, use decal()). PROP_INFO[name] = { w, h (design px),
//   hero (px long side at its hero shot, 1080x1920), anchor, grip: [x, y] (design px, where a hand's grip lands; feed it to
//   contacts.mjs heldProp({ hand, grip: PROP_INFO.x.grip, k })), note }.
//   Signatures (every o key with its default):
//   propAntifreezeCan({})                       propTurpentine({})                 propLiniment({})
//   propRatTin({})                              propRat({ run: 0 })  run 0..1 = stretched bolting pose
//   propWhiskey({ level: 1 })                   propTumbler({ level: 0.3, glint: 1, rim: 1 })  same glass S01-S62
//   propCashBox({ coins: [[230,-8],[262,-6],[246,-30]] })   propCoin({})  one coin Ø39, rolls: caller rotates
//   propPolicy({})                              propTabSlate({})   propScoreBoard({})   propClock({ h: 10, m: 8 })
//   propCards({ n: 4, spread: 18 })  backs only  propApple({})
//   propOysterPlate({ n: 6, stack: 0 })  stack = empties heaped beside the plate    propWoodAlcohol({ pour: 0 })
//   propSardine({ flies: 3, t: 0 })             propDropper({ drops: 3 })          propTacks({})
//   propHandMirror({ fog: 0 })  0..1            propBriefcase({ open: 0, pen: 0 })  open 0 = shut (snaps)
//   propTapeMeasure({ lay: 1, curl: 0.35 })  cloth tape 400 x 80, lay < 1 = rolled shorter, curl lifts the right end
//   propBills({})                               propRearMirror({})                 propBowler({ crumple: 0 })
//   propPoliceLantern({})                       propHandLantern({ flame: 1, flick: 0 })
//   propBucket({ water: 0.7 })                  propIce({ spread: 1 })  spread 0.5 -> 1 grows the star
//   propCrutch({})  tip at the anchor           propKettle({ t: 0, steam: 1 })     propWedge({})
//   propTap({ lever: 0 })  lever 0..90 deg      propGasLamp({ lean: 11, lit: 1, flick: 1 })  lean = flame tip deg
//   propWashbasin({})  basin on a stool         propMopBucket({})                  hoseSvg(K, pts3, o)  hose along 3D points
//   Not built here: the cab (set C/D builder), the fire-brigade button (Fable, costume).
// SETS:  stair(K, t, o) -> svg, camera in STAIR-LOCAL metres (x across, y up, z up the flight, foot z 0 at the doorway).
//        o: { carry: 0..1 lamp flicker 100 -> 70 -> 100 % (S55), lamp: 1, rod: 1, bucket: 1 }.
//        mapCam(K): a camera of the BAR room (x, y, z) -> the stair frame, for A9 / A2 swung left (doorway in the bar's left
//        wall x -3.4 at z 3.0, width 0.9: stair z = -(bar x + 3.4), stair x = bar z - 3.0; ASSUMPTION, the spec gives no door z).
//        doorwayQuad(K) -> screen polygon of the doorway opening (clip the stair to it when it is seen from the bar).
//        room(K, t, o) -> svg, Murphy's room. o: { strip: 1 door light, mike: 1 sleeper + bed arm, hand: { thumb, glass: [dx, dy], tilt }
//        (S60-S61, px offsets as BUILD-PROMPTS 5), glass: world pos or null (loose glass, S62), men: [..] none here }.
//        resetIds() before every frame (clip / gradient ids). CAMS = { B0, A9, A2L, E0..E5 } as {C, T, f3}; cam(name).
//        handStrip(t) -> svg of the S60-S62 drop (E4 then E5); mitten(o) = plain mitten placeholder (Mike's real skin is another file).
import { PAL, n, lerp, clamp, mix, shade, rng, noise1, pp, ell, g, ink, shape, poly, tube, smooth, glint, ticks, dashRow, setInk } from "./oldcel.mjs";
import { mkCam, toCam, proj, P3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, line3, card, scrK, L3 } from "./oldcel3d.mjs";
import { decal, plaster3 } from "./crime-hk-rooms.mjs";
export { mkCam, card };

const INK = "#2d241f";
let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `${p}${UID++}`;
const pathOf = (d) => "M" + d.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z";
const sh = (pts, fill, o = {}) => shape(pts, fill, { w: 4, col: INK, ...o });
const pl = (pts, fill, o = {}) => poly(pts, fill, { w: 4, col: INK, over: 2, ...o });
const ln = (pts, o = {}) => ink(pts, { w: 4, col: INK, taper: 0.2, ...o });
// rounded rectangle outline points
const rr = (x0, y0, x1, y1, r = 10) => { const c = [[x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r], [x0 + r, y0]]; return c; };
// one hard cel shade: the outline filled lit, then filled dark inside x > xs (or y > ys), then inked once
function two(pts, lit, dark, xs, o = {}) {
  const d = smooth(pts, true), id = uid("tw"), cl = o.ys != null ? `<rect x="-9000" y="${o.ys}" width="18000" height="9000"/>` : `<rect x="${xs}" y="-9000" width="18000" height="18000"/>`;
  return `<path d="${pathOf(d)}" fill="${lit}"/><clipPath id="${id}">${cl}</clipPath><g clip-path="url(#${id})"><path d="${pathOf(d)}" fill="${dark}"/></g>` + (o.line === false ? "" : ink(d, { closed: true, raw: true, w: o.w ?? 4, col: INK, seed: o.seed ?? 1 }));
}
// tube with a lit side and one hard shade side. axis [[x,y]...], widths list spread along it. side +1 / -1 picks the shade edge.
export function tubeTwo(axis, widths, lit, dark, o = {}) {
  if (!axis || axis.length < 2) return "";
  const d = smooth(axis, false, 10), N = d.length, A = [], B = [], S = [], side = o.side ?? 1, f = o.sh ?? 0.2;
  for (let i = 0; i < N; i++) {
    const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    const x = (i / (N - 1)) * (widths.length - 1), k = Math.min(widths.length - 2, Math.floor(x)), hw = lerp(widths[k], widths[k + 1], x - k) / 2;
    A.push([d[i][0] - ty * hw, d[i][1] + tx * hw]); B.push([d[i][0] + ty * hw, d[i][1] - tx * hw]);
    S.push([d[i][0] + side * ty * hw * f, d[i][1] - side * tx * hw * f]);
  }
  const ringP = A.concat(B.slice().reverse()), shadeEdge = side > 0 ? B : A;
  const sp = shadeEdge.concat(S.slice().reverse());
  return `<path d="${pathOf(ringP)}" fill="${lit}"/>` + (dark ? `<path d="${pathOf(sp)}" fill="${dark}"/>` : "") + (o.line === false ? "" : ink(ringP, { closed: true, raw: true, w: o.w ?? 4, col: INK, seed: o.seed ?? 3 }));
}
const rot = (pts, a, cx = 0, cy = 0) => { const c = Math.cos(a), s = Math.sin(a); return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
const icon = (s) => s;   // pictograms are plain ink shapes, never letters

// ================================================================ PROPS (design px = mm, hand props x1.3)
export const PROP_INFO = {};
const reg = (name, w, h, hero, anchor, grip, note = "") => { PROP_INFO[name] = { w, h, hero, anchor, grip, mpp: 0.001, note }; };

reg("propAntifreezeCan", 208, 260, 147, "base", [0, -130], "snowflake icon, spout top right; green stream is the caller's (#8fe05a)");
export function propAntifreezeCan(o = {}) {
  let s = "";
  s += tubeTwo(pp(40, -250, 78, -296, 112, -292), [34, 30, 26], "#8a8f92", "#5d6266", { w: 4, seed: 5 });
  s += two(rr(-104, -262, 104, 0, 16), "#8a8f92", "#5d6266", 38, { seed: 1 });
  s += sh(rr(-84, -282, 84, -258, 8), "#76797c", { w: 4, seed: 2 }) + ln(pp(-92, -236, 0, -232, 92, -236), { w: 4, seed: 3 });
  s += sh(ell(-8, -128, 56, 56, 14), "#efe6d2", { w: 4, seed: 4 });
  for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, c = Math.cos(a) * 44, d = Math.sin(a) * 44; s += ln(pp(-8 - c, -128 - d, -8 + c, -128 + d), { w: 4, col: "#5d6266", seed: 10 + i }); for (const u of [-0.55, 0.55]) { const px = -8 + c * u, py = -128 + d * u, b = a + 1.0; s += ln(pp(px, py, px + Math.cos(b) * 12, py + Math.sin(b) * 12), { w: 4, col: "#5d6266", seed: 20 + i }) + ln(pp(px, py, px + Math.cos(a - 1.0) * 12, py + Math.sin(a - 1.0) * 12), { w: 4, col: "#5d6266", seed: 30 + i }); } }
  return s;
}
reg("propTurpentine", 104, 364, 260, "base", [0, -110], "pine-tree icon on a blank label");
export function propTurpentine(o = {}) {
  let s = two(pp(-52, 0, -52, -230, -26, -262, -20, -320, -22, -336, 22, -336, 20, -320, 26, -262, 52, -230, 52, 0), "#6b4a2a", "#3e2a18", 12, { seed: 1 });
  s += sh(rr(-24, -364, 24, -332, 6), "#a07848", { w: 4, seed: 2 });
  s += sh(rr(-44, -210, 44, -64, 4), "#e6d8b4", { w: 4, seed: 3 });
  for (let i = 0; i < 3; i++) s += pl([[0, -190 + i * 32], [-26 + i * 4, -150 + i * 32], [26 - i * 4, -150 + i * 32]], "#3d5a3a", { w: 4, seed: 6 + i });
  return s + pl(pp(-5, -118, 5, -118, 5, -100, -5, -100), "#3d5a3a", { w: 4, seed: 9 });
}
reg("propLiniment", 117, 286, 300, "base", [0, -100], "horse-head icon, square shoulders");
export function propLiniment(o = {}) {
  let s = two(pp(-58, 0, -58, -196, -50, -208, -40, -212, -40, -262, 40, -262, 40, -212, 50, -208, 58, -196, 58, 0), "#8a4a22", "#5a2e16", 16, { seed: 1 });
  s += sh(rr(-26, -286, 26, -258, 5), "#a07848", { w: 4, seed: 2 }) + sh(rr(-48, -190, 48, -50, 4), "#e6d8b4", { w: 4, seed: 3 });
  s += sh(pp(-24, -70, -22, -112, -10, -150, -6, -168, 8, -176, 18, -166, 14, -150, 24, -128, 22, -100, 28, -70, -2, -76), "#3a2a20", { w: 4, seed: 4, line: false }) + sh(ell(6, -158, 4, 4, 6), "#e6d8b4", { w: 4, line: false });
  return s;
}
reg("propRatTin", 156, 117, 240, "base", [0, -60], "rat icon on a cream disc");
export function propRatTin(o = {}) {
  let s = two(pp(-78, -30, -78, -92, 78, -92, 78, -30, 60, 4, -60, 4), "#b5452f", "#7a2c20", 20, { seed: 1 });
  s += sh(ell(0, -92, 78, 22, 16), "#c9553b", { w: 4, seed: 2 }) + sh(ell(0, -92, 56, 14, 14), "#9a3826", { w: 4, seed: 3, line: false });
  s += sh(ell(-6, -50, 38, 30, 14), "#e6d8b4", { w: 4, seed: 4 });
  s += sh(pp(-24, -46, -14, -62, 8, -64, 22, -52, 14, -40, -16, -38), "#4a4038", { w: 4, seed: 5, line: false }) + sh(ell(-6, -64, 6, 6, 6), "#4a4038", { w: 4, line: false }) + ln(pp(18, -44, 30, -36, 24, -28), { w: 4, seed: 6, col: "#4a4038" });
  return s;
}
reg("propRat", 234, 130, 200, "base", [0, -50], "body 0.18 m + tail 0.15 m; run 1 = stretched bolt");
export function propRat(o = {}) {
  const r = o.run ?? 0, L = 1 + 0.18 * r;
  let s = ln(pp(-90 * L, -34, -150 * L, -20, -200 * L, -50, -250 * L, -34), { w: 6, col: "#a08a84", seed: 1 });
  s += two(pp(-96 * L, -30, -90 * L, -62 + 6 * r, -40, -78 + 6 * r, 30, -76, 86, -56, 118, -40, 100, -26, 40, -18, -40, -16), "#6f6258", "#4a4038", 0, { ys: -42, seed: 2 });
  s += sh(pp(80, -58, 92, -76, 106, -62), "#8a6a6a", { w: 4, seed: 3 }) + sh(ell(94, -46, 5, 5, 6), "#2a2420", { w: 4, line: false });
  for (const x of [-56, 30]) s += ln(pp(x, -22, x + 10 * (1 + r), 0, x + 20 * (1 + r), 0), { w: 5, seed: 4 + x, col: "#4a4038" });
  return s;
}
reg("propWhiskey", 117, 390, 420, "base", [0, -110], "blank label + wheat icon");
export function propWhiskey(o = {}) {
  let s = two(pp(-58, 0, -58, -250, -46, -286, -22, -300, -20, -366, 20, -366, 22, -300, 46, -286, 58, -250, 58, 0), "#ba651f", "#7a3e14", 14, { seed: 1 });
  s += sh(rr(-24, -392, 24, -360, 6), "#3d2a1c", { w: 4, seed: 2 }) + sh(rr(-48, -230, 48, -90, 4), "#e6d8b4", { w: 4, seed: 3 });
  s += ln(pp(0, -208, 0, -112), { w: 4, col: "#7a3e14", seed: 4 });
  for (let i = 0; i < 4; i++) { const y = -190 + i * 22; s += sh(pp(0, y, -16, y - 10, -22, y - 2, -8, y + 6), "#ba651f", { w: 4, seed: 5 + i, line: false }) + sh(pp(0, y, 16, y - 10, 22, y - 2, 8, y + 6), "#ba651f", { w: 4, seed: 9 + i, line: false }); }
  return s + glint(-34, -270, 9);
}
reg("propTumbler", 143, 169, 156, "base", [0, -84], "Mike's glass, same S01-S62. rim #ffe0a6, whiskey #ba651f / #f4b053");
export function propTumbler(o = {}) {
  const lv = o.level ?? 0.3, top = -169, base = 0, wl = (y) => 72 - (12 * (y - top) / 169), y0 = base - 169 * lv;   // half width at y
  let s = `<path d="${pathOf(pp(-72, top, 72, top, 60, base, -60, base))}" fill="#e6cfa0" opacity="0.2"/>`;
  s += two(pp(-wl(y0) + 2, y0, wl(y0) - 2, y0, 57, -4, -57, -4), "#ba651f", "#8c4a14", 22, { line: false, seed: 1 });
  s += sh(ell(0, y0, wl(y0) - 2, 9, 14), "#f4b053", { w: 4, seed: 2, line: false });
  s += ink(pp(-72, top, -60, base, 60, base, 72, top), { w: 5, col: INK, seed: 3, taper: 0.1 });
  if (o.rim !== 0) s += sh(ell(0, top, 72, 13, 16), "none", { w: 5, col: "#ffe0a6", seed: 4 }) + ink(ell(0, top, 72, 13, 16), { w: 5, col: INK, closed: true, seed: 6, op: 0.55 });
  s += sh(pp(-52, base - 8, 52, base - 8, 54, base - 22, -54, base - 22), "#cdb98f", { w: 4, seed: 5, line: false }).replace("<path", "<path opacity='0.4'");
  if (o.glint !== 0) s += `<path d="M${n(36)},${n(top + 24)}L${n(26)},${n(base - 30)}" stroke="#fff3d0" stroke-width="7" stroke-linecap="round" opacity="0.9"/>`;
  return s;
}
reg("propCoin", 39, 39, 40, "base", [0, -20], "Ø0.03 coin #d4a45c");
export function propCoin(o = {}) { return sh(ell(0, -18, 20, 18, 12), "#d4a45c", { w: 4, seed: 1 }) + sh(ell(2, -18, 11, 9, 10), "#b8863c", { w: 4, seed: 2, line: false }) + glint(-8, -26, 6); }
reg("propCashBox", 390, 170, 380, "base", [0, -80], "3 coins beside it, one rolls off");
export function propCashBox(o = {}) {
  let s = two(pp(-195, 0, -195, -120, 195, -120, 195, 0), "#5f6b5a", "#3d4639", 90, { seed: 1 });
  s += pl(pp(-195, -120, 195, -120, 172, -164, -172, -164), "#76846f", { w: 4, seed: 2 }) + ln(pp(-195, -96, 195, -96), { w: 4, seed: 3 });
  s += sh(rr(-30, -112, 30, -60, 6), "#d4a45c", { w: 4, seed: 4 }) + sh(ell(0, -84, 6, 6, 6), "#3d4639", { w: 4, line: false });
  s += tubeTwo(pp(-56, -164, -30, -190, 30, -190, 56, -164), [10, 10, 10, 10], "#4a5444", null, { w: 4, seed: 5 });
  for (const [x, y] of (o.coins ?? [[230, -8], [262, -6], [246, -30]])) s += g(propCoin(), { x, y: y + 18 });
  return s;
}
reg("propPolicy", 286, 390, 520, "base", [0, -200], "squiggles + seal + ribbon, blank. 12 pages. seal 160 px at hero");
export function propPolicy(o = {}) {
  let s = pl(pp(143, -386, 164, -372, 164, 8, 143, 0), "#b8a88a", { w: 4, seed: 1 });
  for (let i = 1; i < 12; i++) s += ln(pp(143, -386 + i * 31, 163, -372 + i * 31), { w: 4, col: "#8a7a64", seed: 20 + i, taper: 0.1 });
  s += two(pp(-143, 0, -143, -390, 143, -390, 143, 0), "#e9dcc0", "#cbbb9a", 70, { seed: 2 });
  for (let i = 0; i < 7; i++) { const y = -350 + i * 24, pts = []; for (let k = 0; k <= 12; k++) pts.push([-100 + k * 16, y + 7 * Math.sin(k * 1.7 + i * 2.1)]); s += ln(pts, { w: 4, col: "#8a7a64", seed: 40 + i, taper: 0.1 }); }
  s += ln(pp(-90, -168, 0, -160, 90, -168), { w: 4, col: "#8a7a64", seed: 60 });
  s += pl(pp(-34, -96, -58, -30, -40, -40, -28, -22, -14, -92), "#a8382c", { w: 4, seed: 61 }) + pl(pp(14, -92, 24, -22, 40, -40, 58, -30, 36, -96), "#a8382c", { w: 4, seed: 62 });
  const seal = []; for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, r = k % 2 ? 54 : 62; seal.push([Math.cos(a) * r, -118 + Math.sin(a) * r]); }
  s += sh(seal, "#d4a45c", { w: 4, seed: 63 }) + sh(ell(0, -118, 36, 36, 14), "#b8863c", { w: 4, seed: 64 }) + sh(pp(0, -146, 10, -122, 34, -118, 14, -104, 20, -82, 0, -96, -20, -82, -14, -104, -34, -118, -10, -122), "#d4a45c", { w: 4, seed: 65, line: false });
  return s;
}
reg("propTabSlate", 550, 420, 230, "base", [0, -210], "9 groups of 5 chalk strokes, full. Anchor = bottom centre");
const tally = (x, y, col = "#e8e4da", sc = 1, seed = 1) => { let s = ""; for (let i = 0; i < 4; i++) s += ln(pp(x + i * 14 * sc, y, x + i * 14 * sc + 1, y - 44 * sc), { w: 4.5, col, seed: seed + i, taper: 0.15 }); return s + ln(pp(x - 8 * sc, y - 8 * sc, x + 52 * sc, y - 38 * sc), { w: 4.5, col, seed: seed + 5, taper: 0.15 }); };
export function propTabSlate(o = {}) {
  let s = sh(rr(-275, -420, 275, 0, 12), "#5a3420", { w: 5, seed: 1 }) + sh(rr(-248, -394, 248, -26, 6), "#2f3634", { w: 4, seed: 2 });
  s += pl(pp(-248, -394, 248, -394, 248, -330, -248, -330), "#363e3b", { w: 4, seed: 3, line: false });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s += tally(-205 + c * 150, -300 + r * 96, "#e8e4da", 1, 10 + r * 30 + c * 7);
  return s + sh(rr(-250, -26, 250, -12, 3), "#4a2a1a", { w: 4, seed: 4 });
}
reg("propScoreBoard", 800, 600, 190, "base", [0, -300], "3 groups of 5 (Sol). Anchor = bottom centre");
export function propScoreBoard(o = {}) {
  let s = sh(rr(-400, -600, 400, 0, 14), "#5a3420", { w: 6, seed: 1 }) + sh(rr(-366, -566, 366, -34, 8), "#2f3634", { w: 4, seed: 2 }) + ln(pp(0, -566, 0, -34), { w: 4, col: "#e8e4da", seed: 3 }) + ln(pp(-366, -470, 366, -470), { w: 4, col: "#e8e4da", seed: 4 });
  for (let c = 0; c < 3; c++) s += tally(-310 + c * 130, -330, "#e8e4da", 1.2, 20 + c * 9);
  return s;
}
reg("propClock", 620, 620, 180, "base", [0, -310], "12 ticks + 2 hands, no numerals. Anchor = bottom centre (face centre at y -310)");
export function propClock(o = {}) {
  const cy = -310, h = o.h ?? 10, m = o.m ?? 8; let s = sh(ell(0, cy, 310, 310, 28), "#5a3420", { w: 6, seed: 1 }) + sh(ell(0, cy, 262, 262, 26), "#e8d8b4", { w: 4, seed: 2 });
  s += `<path d="${pathOf(smooth(ell(0, cy, 292, 292, 24), true).slice(0, 12))}" fill="#3f2314" opacity="0.5"/>`.slice(0, 0);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r0 = i % 3 ? 218 : 196; s += ln(pp(Math.sin(a) * r0, cy - Math.cos(a) * r0, Math.sin(a) * 246, cy - Math.cos(a) * 246), { w: i % 3 ? 6 : 10, col: "#2a1b16", seed: 5 + i, taper: 0.1 }); }
  const ah = h / 12 * Math.PI * 2, am = m / 60 * Math.PI * 2;
  s += ln(pp(0, cy, Math.sin(ah) * 140, cy - Math.cos(ah) * 140), { w: 12, col: "#2a1b16", seed: 30, taper: 0.1 }) + ln(pp(0, cy, Math.sin(am) * 210, cy - Math.cos(am) * 210), { w: 8, col: "#2a1b16", seed: 31, taper: 0.1 });
  return s + sh(ell(0, cy, 16, 16, 8), "#2a1b16", { w: 4, seed: 32 });
}
reg("propCards", 160, 130, 160, "base", [0, -60], "backs only: #8a2f2a + cream lattice; n cards fanned from the base point");
export function propCards(o = {}) {
  const N = o.n ?? 4, sp = (o.spread ?? 18) * Math.PI / 180; let s = "";
  for (let i = 0; i < N; i++) {
    const a = (i - (N - 1) / 2) * sp, body = (rot(rr(-39, -117, 39, 0, 6), a, 0, 0)), L = (x0, y0, x1, y1) => rot([[x0, y0], [x1, y1]], a, 0, 0);
    s += sh(body, "#8a2f2a", { w: 4, seed: 1 + i }) + sh(rot(rr(-31, -109, 31, -8, 3), a), "none", { w: 4, col: "#e6d8b4", seed: 30 + i });
    for (let k = -3; k <= 3; k++) { s += ln(L(-30, -60 + k * 15 - 40, 30, -60 + k * 15 + 40), { w: 4, col: "#e6d8b4", seed: 40 + i * 9 + k, taper: 0.1 }) + ln(L(-30, -60 + k * 15 + 40, 30, -60 + k * 15 - 40), { w: 4, col: "#e6d8b4", seed: 80 + i * 9 + k, taper: 0.1 }); }
  }
  return s;
}
reg("propApple", 104, 108, 70, "base", [0, -50], "drops and rolls");
export function propApple(o = {}) {
  let s = two(pp(0, -96, 30, -104, 50, -80, 52, -40, 28, -4, 0, -10, -28, -4, -52, -40, -50, -80, -30, -104), "#ba4835", "#7e2c22", 14, { seed: 1 });
  s += ln(pp(0, -94, 4, -112, 12, -122), { w: 6, col: "#4a3020", seed: 2 }) + sh(pp(8, -112, 36, -128, 50, -112, 28, -100), "#5a7a3a", { w: 4, seed: 3 });
  return s + sh(ell(-26, -70, 6, 10, 6), "#e07a60", { line: false, w: 4 });
}
reg("propOysterPlate", 364, 170, 520, "base", [0, -40], "tin plate Ø0.28 + 6 oysters; stack = empties (S24)");
const oyster = (x, y, k, seed) => sh(pp(x - 56 * k, y, x - 40 * k, y - 28 * k, x + 8 * k, y - 36 * k, x + 50 * k, y - 18 * k, x + 58 * k, y + 2 * k, x + 20 * k, y + 14 * k, x - 30 * k, y + 12 * k), "#cfc6b4", { w: 4, seed }) + sh(pp(x - 40 * k, y, x - 20 * k, y - 18 * k, x + 20 * k, y - 20 * k, x + 40 * k, y - 4 * k, x + 10 * k, y + 6 * k, x - 24 * k, y + 4 * k), "#e6dcc4", { w: 4, line: false }) + ln(pp(x - 38 * k, y + 4 * k, x, y + 10 * k, x + 44 * k, y), { w: 4, col: "#8a8274", seed: seed + 1 });
export function propOysterPlate(o = {}) {
  let s = sh(ell(0, -34, 182, 44, 22), "#9a958a", { w: 4.5, seed: 1 }) + sh(ell(0, -38, 150, 30, 20), "#aaa59a", { w: 4, seed: 2, line: false }) + `<path d="${pathOf(smooth(ell(0, -34, 182, 44, 22), true)).replace(/M/, "M")}" fill="none"/>`;
  const N = o.n ?? 6;
  for (let i = 0; i < N; i++) { const a = (i / 6) * Math.PI * 2 + 0.4, x = Math.cos(a) * 100, y = -38 + Math.sin(a) * 18; s += oyster(x, y + 6, 1.0, 10 + i * 3) + sh(pp(x - 28, y - 2, x - 8, y - 14, x + 20, y - 12, x + 30, y - 2, x, y + 4), "#d9d2c2", { w: 4, line: false }) + glint(x + 8, y - 8, 7, "#fff8e2"); }
  for (let i = 0; i < (o.stack ?? 0); i++) s += g(oyster(0, 0, 0.9, 90 + i), { x: 250 + (i % 3) * 8, y: -20 - i * 16, r: (i * 17) % 30 - 12 });
  return s;
}
reg("propWoodAlcohol", 130, 208, 300, "base", [0, -100], "drop icon, clear pour #dfe8ee");
export function propWoodAlcohol(o = {}) {
  let s = two(pp(-65, 0, -65, -170, -40, -190, 40, -190, 65, -170, 65, 0), "#b8b8a8", "#7e7e70", 18, { seed: 1 });
  s += sh(rr(-14, -216, 14, -186, 4), "#7e7e70", { w: 4, seed: 2 }) + sh(rr(-46, -150, 46, -40, 4), "#d8d4c0", { w: 4, seed: 3 });
  s += sh(pp(0, -138, 22, -92, 20, -70, 0, -62, -20, -70, -22, -92), "#3a5a7a", { w: 4, seed: 4 });
  if (o.pour) s += pl(pp(-3, -214, 3, -214, 3 + 4, -214 + 200 * o.pour, -3 - 4, -214 + 200 * o.pour), "#dfe8ee", { w: 4, seed: 5 });
  return s;
}
reg("propSardine", 300, 150, 360, "base", [-80, -60], "sandwich + open tin, 3 flies circle");
export function propSardine(o = {}) {
  let s = sh(rr(-160, -28, -20, 0, 8), "#9a6a3a", { w: 4, seed: 1 }) + sh(rr(-156, -78, -24, -24, 8), "#d9b27a", { w: 4, seed: 2 });
  for (let i = 0; i < 3; i++) s += sh(pp(-150 + i * 40, -50, -126 + i * 40, -62, -100 + i * 40, -54, -122 + i * 40, -40), "#8a9096", { w: 4, seed: 4 + i });
  s += sh(rr(-156, -146, -24, -80, 8), "#d9b27a", { w: 4, seed: 7 }) + sh(rr(-146, -138, -34, -88, 4), "none", { w: 4, col: "#9a6a3a", seed: 8 });
  s += two(pp(30, 0, 30, -72, 150, -72, 150, 0), "#b8b8a8", "#7e7e70", 110, { seed: 9 }) + sh(ell(90, -72, 60, 10, 14), "#2a2a30", { w: 4, seed: 10 });
  for (let i = 0; i < 3; i++) s += sh(pp(52 + i * 28, -76, 70 + i * 28, -84, 84 + i * 28, -76, 66 + i * 28, -68), "#8a9096", { w: 4, seed: 12 + i });
  s += pl(pp(30, -72, 150, -72, 172, -112, 52, -112), "#c8c8b8", { w: 4, seed: 20 });
  const t = o.t ?? 0; for (let i = 0; i < (o.flies ?? 3); i++) { const a = t * 4 + i * 2.09; s += sh(ell(-90 + Math.cos(a) * 70, -190 + Math.sin(a) * 26, 7, 5, 6), "#2a2420", { w: 4, seed: 30 + i }); }
  return s;
}
reg("propDropper", 90, 156, 200, "base", [0, -60], "cobalt, drop icon; 3 drops fall");
export function propDropper(o = {}) {
  let s = two(pp(-33, 0, -33, -100, -20, -118, 20, -118, 33, -100, 33, 0), "#2f4c86", "#1d3058", 8, { seed: 1 });
  s += sh(rr(-16, -134, 16, -114, 4), "#2a2420", { w: 4, seed: 2 }) + tubeTwo(pp(0, -132, 16, -156, 46, -158), [20, 16, 14], "#3a3a40", null, { w: 4, seed: 3 });
  s += sh(pp(0, -86, 12, -58, 10, -42, 0, -36, -10, -42, -12, -58), "#e6d8b4", { w: 4, seed: 4 });
  for (let i = 0; i < (o.drops ?? 3); i++) s += sh(pp(50, -140 + i * 22 + 40, 56, -126 + i * 22 + 40, 50, -116 + i * 22 + 40, 44, -126 + i * 22 + 40), "#2f4c86", { w: 4, seed: 8 + i });
  return s;
}
reg("propTacks", 150, 60, 130, "base", [0, -20], "5 carpet tacks, glints, no blood");
export function propTacks(o = {}) {
  let s = ""; const P = [[-52, -10, -0.5], [-8, -22, 0.2], [40, -8, 0.9], [-24, 6, 2.0], [26, 8, -1.2]];
  for (const [x, y, a] of P) { const d = rot([[0, 0], [0, 28]], a); s += pl(pp(x - 2, y, x + 2, y, x + d[1][0] / 1.4, y + 14), "#8a8478", { w: 4, seed: 3 + x }) + sh(ell(x, y, 11, 6, 8), "#b0a89a", { w: 4, seed: 4 + x }) + glint(x - 3, y - 2, 5); }
  return s;
}
reg("propHandMirror", 156, 290, 220, "base", [0, -80], "fog = alive, 0..1 at 60 %");
export function propHandMirror(o = {}) {
  let s = tubeTwo(pp(0, 0, 0, -120, 0, -150), [26, 22, 22], "#8a6a3a", "#5e4626", { w: 4, seed: 1, side: 1 }) + sh(ell(0, -224, 82, 82, 18), "#8a6a3a", { w: 5, seed: 2 }) + sh(ell(0, -224, 66, 66, 18), "#b9c9db", { w: 4, seed: 3 });
  if (o.fog) s += sh(pp(-36, -246, -12, -266, 20, -262, 44, -240, 36, -206, 4, -196, -26, -206), "#e8eef2", { w: 4, line: false }).replace("<path", `<path opacity='${n(0.6 * o.fog)}'`).replace(/<path /, "<path ");
  return s + `<path d="M${n(30)},${n(-262)}L${n(-14)},${n(-186)}" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.7"/>`;
}
reg("propTapeMeasure", 420, 80, 400, "base", [-120, -20], "cloth tailor's tape, yellow-cream, tick marks, brass end tab at left (S22); lying on the bar, o.curl lifts the right end");
export function propTapeMeasure(o = {}) {
  const lay = o.lay ?? 1, curl = o.curl ?? 0.35, N = 16, top = [], bot = [], mid = [];
  for (let i = 0; i <= N; i++) { const u = i / N, x = -200 + 400 * u * lay, y = -18 - 8 * Math.sin(u * Math.PI * 1.3) - curl * 46 * Math.max(0, u - 0.7) ** 2 * 10, sl = (-8 * Math.cos(u * Math.PI * 1.3) * Math.PI * 1.3 / 400 * 400 / N) * 0; top.push([x, y - 15]); bot.push([x + 4, y + 15]); mid.push([x + 2, y]); }
  let s = pl(top.concat(bot.slice().reverse()), "#efdca0", { w: 5, seed: 1 });
  s += pl(mid.concat(bot.slice().reverse()), "#d4be7c", { w: 3, seed: 2, line: false });
  for (let i = 1; i < N * 2; i++) { const u = i / (N * 2), k = u * N, a = Math.floor(k), f = k - a, t0 = top[a], t1 = top[Math.min(N, a + 1)], b0 = bot[a], b1 = bot[Math.min(N, a + 1)], tp = [t0[0] + (t1[0] - t0[0]) * f, t0[1] + (t1[1] - t0[1]) * f], bt = [b0[0] + (b1[0] - b0[0]) * f, b0[1] + (b1[1] - b0[1]) * f], L = i % 5 === 0 ? 1 : i % 2 === 0 ? 0.6 : 0.35; s += `<path d="M${n(tp[0])},${n(tp[1] + 2)}L${n(tp[0] + (bt[0] - tp[0]) * L)},${n(tp[1] + (bt[1] - tp[1]) * L)}" stroke="#2d241f" stroke-width="${i % 5 === 0 ? 5 : 3.5}" stroke-linecap="round" fill="none"/>`; }
  s += ln(top, { w: 3.5, seed: 4, taper: 0 }) + ln(bot, { w: 3.5, seed: 5, taper: 0 });
  s += sh(rr(-214, -40, -190, -6, 5), "#b98a3a", { w: 5, seed: 6 }) + sh(ell(-202, -23, 4, 4, 6), "#6a4a1c", { w: 3, seed: 7 }) + glint(-205, -34, 4);
  return s;
}
reg("propBriefcase", 546, 460, 300, "base", [0, -200], "clasp #d4a45c, snaps shut; pen beside");
export function propBriefcase(o = {}) {
  const op = o.open ?? 0; let s = "";
  if (op > 0) s += two(pp(-273, -390, -273 - 10, -390 - 330 * op, 273 + 10, -390 - 330 * op, 273, -390), "#4a3a2e", "#2e241c", 60, { seed: 9 });
  s += two(rr(-273, -390, 273, 0, 22), "#4a3a2e", "#2e241c", 150, { seed: 1 });
  if (op > 0) s += pl(pp(-253, -390, 253, -390, 253, -360, -253, -360), "#1c1510", { w: 4, seed: 2 });
  s += ln(pp(-273, -250, 273, -250), { w: 4, col: "#2e241c", seed: 2 });
  s += tubeTwo(pp(-70, -392, -50, -430, 50, -430, 70, -392), [18, 18, 18, 18], "#3a2c22", null, { w: 4, seed: 3 });
  for (const x of [-120, 120]) s += sh(rr(x - 26, -268, x + 26, -216, 6), "#d4a45c", { w: 4, seed: 4 + x }) + sh(ell(x, -242, 7, 7, 6), "#a8803c", { w: 4, line: false });
  if (o.pen) s += tubeTwo(pp(140, -330, 230, -350), [16, 14], "#2a2420", null, { w: 4, seed: 8 }) + ln(pp(160, -340, 200, -348), { w: 4, col: "#d4a45c", seed: 9 });
  return s;
}
reg("propBills", 91, 195, 160, "base", [0, -90], "folded bundle, band, no numerals");
export function propBills(o = {}) {
  let s = pl(pp(-45, 0, -40, -170, 30, -190, 44, -16), "#5e6e50", { w: 4, seed: 1 });
  for (let i = 0; i < 3; i++) s += ln(pp(-44 + i * 2, -16 - i * 8, 42, -34 - i * 8), { w: 4, col: "#2d241f", seed: 5 + i });
  s += two(pp(-46, -4, -46, -176, 36, -194, 46, -20), "#8fa07a", "#5e6e50", 26, { seed: 2 });
  s += sh(ell(-4, -104, 17, 22, 10), "#a8b892", { w: 4, seed: 3 }) + ln(pp(-38, -170, 36, -184), { w: 4, col: "#5e6e50", seed: 4 });
  s += pl(pp(-46, -96, 46, -112, 46, -80, -46, -66), "#d8cdb0", { w: 4, seed: 6 });
  return s;
}
reg("propRearMirror", 240, 150, 340, "top", [0, 0], "chrome; Green's eyes are another builder's. Anchor = top centre of the stem");
export function propRearMirror(o = {}) {
  let s = tubeTwo(pp(0, 0, 0, 50), [16, 14], "#9aa3ad", "#5a626c", { w: 4, seed: 1 }) + two(rr(-120, 40, 120, 110, 24), "#9aa3ad", "#5a626c", 60, { seed: 2 }) + sh(rr(-104, 52, 104, 98, 16), "#b7c4cf", { w: 4, seed: 3 });
  return s + `<path d="M${n(-60)},${n(94)}L${n(-20)},${n(56)}" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.6"/>`;
}
reg("propBowler", 390, 195, 205, "base", [0, -60], "brim 205 px at S44 (Sol 4), crumple 0..1 for S45; glint #fff0b7");
export function propBowler(o = {}) {
  const c = o.crumple ?? 0; let s = two(ell(0, -30, 195, 36, 20), "#744a33", "#4e3124", 40, { seed: 1 });
  s += two(pp(-122, -34, -126, -100 + 40 * c, -86, -164 + 80 * c, -10, -190 + 100 * c, 70, -170 + 70 * c, 122, -104 + 40 * c, 124, -34), "#744a33", "#4e3124", 30, { seed: 2 });
  s += pl(pp(-124, -34, -124, -72, 124, -72, 124, -34), "#3d2821", { w: 4, seed: 3 }).replace(/<path d="/, `<path d="`);
  if (c > 0) s += ln(pp(-60, -170 + 100 * c, -20, -150 + 100 * c, 30, -164 + 100 * c), { w: 4, col: "#3a2418", seed: 4 }) + ln(pp(10, -140 + 70 * c, 30, -110, 20, -80), { w: 4, col: "#3a2418", seed: 5 });
  return s + `<path d="M${n(-70)},${n(-150 + 70 * c)}L${n(-24)},${n(-176 + 90 * c)}" stroke="#fff0b7" stroke-width="8" stroke-linecap="round" opacity="0.9"/>`;
}
reg("propPoliceLantern", 260, 455, 60, "base", [0, -300], "far shot, swings away");
export function propPoliceLantern(o = {}) {
  let s = ln(pp(-60, -430, -50, -470, 50, -470, 60, -430), { w: 6, col: "#3a3a3a", seed: 1 }) + sh(rr(-100, -60, 100, 0, 8), "#3a3a3a", { w: 5, seed: 2 });
  s += sh(pp(-80, -64, -80, -330, 80, -330, 80, -64), "#ffe7a0", { w: 5, seed: 3 }) + sh(ell(0, -200, 36, 60, 12), "#f2b45a", { w: 4, seed: 4, line: false });
  for (const x of [-80, -27, 27, 80]) s += ln(pp(x, -64, x, -330), { w: 5, col: "#3a3a3a", seed: 6 + x });
  s += pl(pp(-100, -330, 100, -330, 52, -400, -52, -400), "#3a3a3a", { w: 5, seed: 20 }) + sh(rr(-20, -420, 20, -398, 4), "#2a2a2a", { w: 4, seed: 21 });
  return s;
}
reg("propHandLantern", 234, 416, 150, "base", [0, -330], "table, late; flame #f2b45a; lifted: shadows climb");
export function propHandLantern(o = {}) {
  const f = o.flame ?? 1, fl = 1 + 0.12 * Math.sin((o.flick ?? 0) * 17); let s = ln(pp(-60, -380, -52, -420, 52, -420, 60, -380), { w: 6, col: "#5a4a3a", seed: 1 }) + sh(rr(-90, -50, 90, 0, 8), "#5a4a3a", { w: 5, seed: 2 });
  s += two(pp(-72, -52, -72, -300, 72, -300, 72, -52), "#6a5a46", "#473a2c", 20, { seed: 3 }) + sh(rr(-52, -276, 52, -76, 10), "#e8cf8c", { w: 4, seed: 4 });
  if (f) s += sh(pp(0, -200 - 70 * fl, -22, -150, -16, -112, 0, -100, 16, -112, 22, -150), "#f2b45a", { w: 4, seed: 5 }) + sh(ell(0, -126, 8, 14, 8), "#fff0b7", { w: 4, line: false });
  return s + pl(pp(-90, -300, 90, -300, 44, -356, -44, -356), "#5a4a3a", { w: 5, seed: 6 });
}
reg("propBucket", 390, 390, 360, "base", [-195, -380], "Ø0.30 top x 0.30; water #9fc4e0; tips, splash -> ice (caller)");
export function propBucket(o = {}) {
  const wl = o.water ?? 0.7; let s = ln(pp(-190, -380, -150, -520, 150, -520, 190, -380), { w: 5, col: "#565c74", seed: 9, taper: 0.1 });
  s += two(pp(-195, -390, 195, -390, 154, 0, -154, 0), "#827e8e", "#565c74", 40, { seed: 1 });
  s += ln(pp(-182, -270, 0, -262, 182, -270), { w: 4, col: "#565c74", seed: 2 }) + ln(pp(-166, -130, 0, -124, 166, -130), { w: 4, col: "#565c74", seed: 3 });
  s += sh(ell(0, -390, 195, 38, 22), "#6c6a78", { w: 5, seed: 4 });
  if (wl > 0) s += sh(ell(0, -380, 176, 28, 20), "#9fc4e0", { w: 4, seed: 5 }) + sh(ell(-40, -384, 60, 8, 10), "#c9e2f2", { w: 4, line: false });
  return s;
}
reg("propIce", 520, 364, 155, "base", [0, -20], "7 points, 0.4 x 0.28, spread 0.8 -> 1.6 s (S33)");
export function propIce(o = {}) {
  const sp = clamp(o.spread ?? 1, 0.05, 1.2), R = [250, 170, 220, 150, 240, 180, 200]; let s = "";
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i / 7) * Math.PI * 2 + 0.2, r = R[i] * sp, w = 34 * sp, cx = Math.cos(a), cy = Math.sin(a) * 0.62, px = -cy * 0.62, py = cx;
    s += two(pp(0, -20, cx * r * 0.5 + px * w * 0.0 - py * 0 + (-Math.sin(a) * 0.62) * w, -20 + cy * r * 0.5 + Math.cos(a) * w * 0.6, cx * r, -20 + cy * r, cx * r * 0.5 + Math.sin(a) * 0.62 * w, -20 + cy * r * 0.5 - Math.cos(a) * w * 0.6), "#bdddf3", "#7e9fca", 0, { ys: -20, seed: 1 + i, w: 4 });
  }
  return s + sh(ell(0, -20, 30 * sp, 20 * sp, 8), "#bdddf3", { w: 4, seed: 20 });
}
reg("propCrutch", 200, 1625, 600, "tip", [0, -760], "tip at the anchor, enters first; wood #a8794a / #6e4c30, pad #8a7060, tip #3a2e2a; hand peg at y -760");
export function propCrutch(o = {}) {
  let s = tubeTwo(pp(0, -10, 0, -840, 0, -1560), [46, 46, 50], "#a8794a", "#6e4c30", { w: 5, seed: 1, side: 1 });
  s += sh(pp(-26, 0, -22, -50, 22, -50, 26, 0), "#3a2e2a", { w: 4, seed: 2 }) + sh(rr(-100, -1625, 100, -1556, 30), "#8a7060", { w: 5, seed: 3 }) + sh(rr(-80, -1618, 80, -1594, 10), "#9c8470", { w: 4, line: false });
  s += tubeTwo(pp(-76, -760, 0, -760, 76, -760), [34, 34, 34], "#a8794a", "#6e4c30", { w: 4, seed: 4, side: 1 });
  return s;
}
reg("propKettle", 286, 300, 140, "base", [140, -150], "steam wisp (t)");
export function propKettle(o = {}) {
  let s = tubeTwo(pp(-110, -96, -170, -140, -176, -176), [40, 28, 24], "#6b6258", "#45403a", { w: 4, seed: 1 });
  s += two(pp(-120, -30, -130, -100, -90, -160, 0, -176, 90, -160, 130, -100, 120, -30, 90, 0, -90, 0), "#6b6258", "#45403a", 30, { seed: 2 });
  s += sh(ell(0, -178, 62, 12, 14), "#5a524a", { w: 4, seed: 3 }) + sh(ell(0, -198, 14, 14, 8), "#3a3430", { w: 4, seed: 4 });
  s += ln(pp(122, -130, 176, -150, 186, -86, 132, -50), { w: 14, col: "#3a3430", seed: 5, taper: 0.1 });
  const t = o.t ?? 0; if (o.steam !== 0) for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1, x0 = -176 + i * 10; s += ink(pp(x0, -190 - u * 40, x0 + 16 * Math.sin(u * 6 + i), -230 - u * 80, x0 - 8, -270 - u * 110, x0 + 10, -310 - u * 120), { w: 7, col: "#d8d4cc", op: 0.5 * (1 - u), seed: 7 + i, taper: 0.4 });
  }
  return s;
}
reg("propWedge", 78, 39, 30, "base", [0, -14], "paper wedge under the end stool leg (30 x 14 px at hero)");
export function propWedge(o = {}) { return two(pp(-39, 0, 39, 0, 36, -10, -39, -39), "#e6d8b4", "#b8a88a", -6, { seed: 1, w: 4 }); }
reg("propTap", 120, 120, 240, "wall", [0, 40], "gas tap + hose nozzle, true size. Anchor = wall plate centre; lever 0..90 deg (S58)");
export function propTap(o = {}) {
  const a = (o.lever ?? 0) * Math.PI / 180; let s = sh(ell(0, 0, 38, 38, 14), "#8d693a", { w: 4, seed: 1 }) + sh(ell(0, 0, 26, 26, 12), "#d9a94a", { w: 4, seed: 2, line: false });
  s += tubeTwo(pp(0, 0, -34, 0, -74, 0), [30, 30, 28], "#d9a94a", "#8d693a", { w: 4, seed: 3, side: 1 });
  s += tubeTwo(pp(-62, -2, -62, 40, -62, 66), [32, 24, 18], "#d9a94a", "#8d693a", { w: 4, seed: 4, side: 1 }) + sh(rr(-74, 62, -50, 74, 4), "#8d693a", { w: 4, seed: 5 });
  const lx = -62, ly = -14, d = rot([[0, 0], [0, -64]], a - Math.PI / 2 + Math.PI / 2, 0, 0);
  s += tubeTwo(pp(lx, ly, lx + Math.sin(-a) * 20, ly - Math.cos(a) * 20, lx + Math.sin(-a) * 74, ly - Math.cos(a) * 74), [12, 12, 12], "#d9a94a", "#8d693a", { w: 4, seed: 6 }) + sh(ell(lx + Math.sin(-a) * 78, ly - Math.cos(a) * 78, 12, 12, 8), "#d9a94a", { w: 4, seed: 7 });
  return s + sh(ell(lx, ly, 12, 12, 8), "#8d693a", { w: 4, seed: 8 });
}
reg("propGasLamp", 180, 210, 147, "wall", [0, 0], "brass sconce, glass chimney; lean = flame tip degrees. Anchor = wall plate centre; arm reaches to -x. flame 30 x 65 true size");
export function propGasLamp(o = {}) {
  const lean = o.lean ?? 11, lit = o.lit ?? 1, fl = o.flick ?? 1; let s = "";
  s += sh(ell(0, 0, 26, 40, 14), "#d9a94a", { w: 4, seed: 1 }) + sh(ell(4, 4, 14, 26, 10), "#8d693a", { w: 4, line: false }) + sh(ell(0, 0, 8, 8, 6), "#8d693a", { w: 4, seed: 2 });
  s += tubeTwo(pp(-4, -2, -50, 6, -86, 6), [16, 14, 14], "#d9a94a", "#8d693a", { w: 4, seed: 3, side: 1 });
  s += tubeTwo(pp(-86, 6, -86, -6, -86, -14), [30, 24, 18], "#d9a94a", "#8d693a", { w: 4, seed: 4, side: 1 });
  s += sh(pp(-120, -14, -52, -14, -60, -34, -112, -34), "#d9a94a", { w: 4, seed: 5 }) + sh(pp(-80, -14, -52, -14, -60, -34, -80, -34), "#8d693a", { w: 4, line: false });
  s += `<path d="${pathOf(smooth(pp(-112, -34, -120, -96, -108, -150, -86, -176, -64, -150, -52, -96, -60, -34), true))}" fill="#e6d8b8" opacity="0.18"/>`;
  s += ink(pp(-112, -34, -120, -96, -108, -150, -86, -176, -64, -150, -52, -96, -60, -34), { w: 4, col: INK, op: 0.75, seed: 6, taper: 0.1 });
  s += ln(pp(-112, -34, -60, -34), { w: 4, seed: 7 }) + ln(pp(-112, -150, -108, -150, -64, -150), { w: 4, seed: 8, col: "#8d693a" });
  if (lit) { const a = lean * Math.PI / 180, fh = 65 * (0.94 + 0.06 * fl), tipx = -86 + Math.sin(a) * fh, tipy = -40 - Math.cos(a) * fh; s += sh(pp(-86, -36, -98, -54, -92, -78, tipx, tipy, -80, -76, -74, -54), "#f2b45a", { w: 4, seed: 9, col: "#7a4a1a" }) + sh(pp(-86, -38, -92, -52, -86, -66, -80, -52), "#fff0b7", { w: 4, line: false }); }
  return s;
}
reg("propWashbasin", 400, 620, 300, "base", [0, -500], "chipped enamel basin on a stool, set E [1.2, 0, 3.3]");
export function propWashbasin(o = {}) {
  let s = ""; for (const [x, a] of [[-120, -0.06], [120, 0.06]]) s += tubeTwo(pp(x, 0, x * 0.9 + 6 * a, -300), [24, 22], "#5a3a28", "#3a261a", { w: 4, seed: 3 + x, side: 1 });
  s += sh(rr(-150, -332, 150, -300, 6), "#6a4630", { w: 4, seed: 1 }) + ln(pp(-110, -180, 110, -180), { w: 4, col: "#3a261a", seed: 9 });
  s += two(pp(-190, -420, -150, -340, 150, -340, 190, -420), "#c9c2b0", "#9a9484", 40, { seed: 4 }) + sh(ell(0, -422, 192, 28, 20), "#d8d2c0", { w: 4, seed: 5 }) + sh(ell(0, -420, 168, 20, 18), "#8a8474", { w: 4, seed: 6, line: false }) + ln(ell(0, -422, 192, 28, 20), { w: 4, col: "#2d241f", closed: true, seed: 7, taper: 0 });
  for (const [x, y, r] of [[-150, -420, 12], [120, -440, 10], [176, -410, 8]]) s += sh(pp(x - r, y, x, y - r, x + r, y + 2, x, y + r), "#3a3430", { w: 4, seed: 12 + x, line: false });
  return s;
}
reg("propMopBucket", 380, 800, 360, "base", [0, -300], "stair landing prop");
export function propMopBucket(o = {}) {
  let s = ln(pp(60, -270, 40, -520, 20, -790), { w: 12, col: "#7a5a3a", seed: 1, taper: 0.05 });
  for (let i = 0; i < 9; i++) s += ln(pp(10 + i * 3, -790, 4 + i * 4, -740 - i * 3, -14 + i * 5, -700), { w: 5, col: "#a89a82", seed: 5 + i, taper: 0.3 });
  s += two(pp(-130, -240, 130, -240, 100, 0, -100, 0), "#7a7684", "#565c74", 30, { seed: 2 }) + sh(ell(0, -240, 130, 24, 16), "#5a566a", { w: 4, seed: 3 }) + sh(ell(0, -236, 108, 15, 14), "#6a8294", { w: 4, seed: 4, line: false });
  return s + ln(pp(-120, -120, 0, -112, 120, -120), { w: 4, col: "#565c74", seed: 20 });
}

// ================================================================ 3D kit (flat two-tone faces lit by ONE lamp)
const cam = (C, T, f3, up) => mkCam(C, T, f3, up);
export const CAMS = {
  B0: { C: [0.15, 1.25, -1.1], T: [0.0, 2.6, 1.4], f3: 900 },
  A9: { C: [0.4, 1.5, 4.0], T: [-2.4, 1.75, 2.6], f3: 950, bar: 1 }, A2L: { C: [1.5, 1.3, 0.3], T: [-3.4, 1.9, 3.0], f3: 1500, bar: 1 },
  E0: { C: [0.6, 1.1, 1.6], T: [1.48, 0.95, 2.6], f3: 1300 }, E1: { C: [0.9, 0.4, 1.0], T: [-0.7, 0.55, 3.0], f3: 900 },
  E2: { C: [1.1, 1.05, 2.3], T: [1.48, 0.95, 2.6], f3: 1500 }, E3: { C: [-0.2, 0.25, 2.2], T: [1.4, 0.15, 0.6], f3: 900 },
  E4: { C: [-0.372, 1.122, 1.458], T: [-0.463, 0.658, 2.5], f3: 662 }, E5: { C: [0.3, 0.2, 1.3], T: [-0.2, 0.02, 2.2], f3: 1100 },
};
export const cam3 = (name, over = {}) => { const c = { ...CAMS[name], ...over }; return mkCam(c.C, c.T, c.f3); };
// a bar-room camera -> the stair frame (x_s = z_bar - 3.0, z_s = -(x_bar + 3.4)); see the header
const mp = (p) => [p[2] - 3.0, p[1], -(p[0] + 3.4)];
export const mapCam = (K) => { const v = (a) => [a[2], a[1], -a[0]]; return { C: mp(K.C), f: v(K.f), r: v(K.r), u: v(K.u), f3: K.f3 }; };
export const unproj = (K, sx, sy, depth) => { const x = (sx - 540) / K.f3 * depth, y = -(sy - 960) / K.f3 * depth; return vadd(vadd(vadd(K.C, K.f, depth), K.r, x), K.u, y); };
// a soft light pool on a world plane (4+ stops, screen blend): centre c, axes U V (unit), radii ru rv
function pool(K, c, U, V, ru, rv, col, op, nrm = null) {
  const pts = []; for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; pts.push(vadd(vadd(c, U, Math.cos(a) * ru), V, Math.sin(a) * rv)); }
  const q = P3(K, pts); if (!q || !onScr(q, 300) || op <= 0.01) return "";
  const id = uid("pg");
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${n(op)}"/><stop offset="0.3" stop-color="${col}" stop-opacity="${n(op * 0.62)}"/><stop offset="0.6" stop-color="${col}" stop-opacity="${n(op * 0.28)}"/><stop offset="0.85" stop-color="${col}" stop-opacity="${n(op * 0.08)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><path d="${pth(q)}Z" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
}
function F(K, P, nr, lit, dk, Lp, o = {}) {
  if (vdot(nr, vsub(K.C, cen(P))) <= 0) return "";
  const dir = vnorm(vsub(Lp, cen(P)));
  return face3(K, P, o.col ?? (vdot(nr, dir) > (o.thr ?? 0.12) ? lit : dk), { seed: o.seed ?? 1, w: o.w ?? 3, line: o.line ?? true });
}
const quad = (a, b, c, d) => [a, b, c, d];
const wpx = (K, p, dia) => { const c = toCam(K, p); return dia * K.f3 / Math.max(0.3, c[2]); };
// a straight or bent iron / pipe rod through 3D points, diameter dia metres
function rod(K, pts, dia, lit, dk, o = {}) {
  const c = pts.map((p) => toCam(K, p)); if (c.some((q) => q[2] < 0.3)) return "";
  const ax = pts.map((p) => proj(K, p)), w = pts.map((p) => wpx(K, p, dia));
  return tubeTwo(ax, w, lit, dk, { w: o.w ?? 4, seed: o.seed ?? 3, side: o.side ?? 1, sh: o.sh ?? 0.15 });
}
// ellipsoid silhouette: convex hull of the projected surface, one hard shade crescent away from the lamp
function blob(K, c, r, lit, dk, Lp, o = {}) {
  const pts = []; for (let i = 0; i <= 10; i++) for (let j = 0; j < 20; j++) { const a = i / 10 * Math.PI, b = j / 20 * Math.PI * 2; const p = proj(K, [c[0] + r[0] * Math.sin(a) * Math.cos(b), c[1] + r[1] * Math.cos(a), c[2] + r[2] * Math.sin(a) * Math.sin(b)]); if (p) pts.push(p); }
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o_, a, b) => (a[0] - o_[0]) * (b[1] - o_[1]) - (a[1] - o_[1]) * (b[0] - o_[0]), lo = [], up = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  if (pts.length < 40) return { c2: [0, 0], hull: [], svg: "" };
  const hull = lo.slice(0, -1).concat(up.slice(0, -1)), c2 = proj(K, c) || [hull.reduce((a, q) => a + q[0], 0) / hull.length, hull.reduce((a, q) => a + q[1], 0) / hull.length], l2 = proj(K, Lp) || [900, 200];
  let dx = l2[0] - c2[0], dy = l2[1] - c2[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m; const id = uid("bl"), B = 4000, off = o.off ?? 0.15 * Math.hypot(hull[0][0] - c2[0], hull[0][1] - c2[1]);
  const sx = c2[0] - dx * off, sy = c2[1] - dy * off, px = -dy, py = dx, shp = [[sx + px * B, sy + py * B], [sx - px * B, sy - py * B], [sx - px * B - dx * B, sy - py * B - dy * B], [sx + px * B - dx * B, sy + py * B - dy * B]];
  const d = smooth(hull.filter((_, i) => i % 2 === 0), true);
  return { c2, hull, svg: `<path d="${pathOf(d)}" fill="${lit}"/><clipPath id="${id}"><path d="${pathOf(d)}"/></clipPath><g clip-path="url(#${id})"><path d="${pathOf(shp)}" fill="${dk}"/></g>` + ink(d, { closed: true, raw: true, w: o.w ?? 5, col: INK, seed: o.seed ?? 4 }) };
}
const cr3 = (pts, per = 8) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let j = 0; j < per; j++) { const t = j / per, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (-a[q] + c[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (-a[q] + 3 * b[q] - 3 * c[q] + d[q]) * t3))); } } out.push(pts[pts.length - 1]); return out; };
// the gas hose along 3D control points (a catmull-rom through them), matte #713f34 / #4e302a, Ø 0.025
export function hoseSvg(K, pts3, o = {}) { return rod(K, cr3(pts3, o.per ?? 8), o.dia ?? 0.025, "#713f34", "#4e302a", { w: 3, seed: 7, side: 1, sh: 0.2 }); }
const flameLean = (fr) => { const k = [[0, 11], [13, 17], [25, 13], [37, 20], [48, 14]], f = fr % 48; for (let i = 0; i < k.length - 1; i++) if (f <= k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], (f - k[i][0]) / (k[i + 1][0] - k[i][0])); return 14; };

// ================================================================ E: Murphy's room
const LE = [0.9, 1.84, 3.43];                       // the flame (light source), plate at [0.9, 1.75, 3.6]
const HOSE = [[1.40, 0.77, 2.6], [1.41, 0.6, 2.61], [1.45, 0.4, 2.64], [1.47, 0.12, 2.7], [1.42, 0.0125, 2.95], [1.36, 0.0125, 3.3], [1.1, 0.0125, 3.52], [0.6, 0.0125, 3.42], [0.2, 0.0125, 3.05], [0.15, 0.0125, 2.7], [-0.15, 0.0125, 2.45], [-0.45, 0.0125, 2.42], [-0.7, 0.0125, 2.5]];
const HOSE_UNDER = [[-0.7, 0.0125, 2.5], [-0.9, 0.0125, 2.9], [-0.7, 0.0125, 3.38]], HOSE_RISE = [[-0.7, 0.0125, 3.38], [-0.52, 0.3, 3.41], [-0.52, 0.58, 3.38], [-0.7, 0.64, 3.22]];
function jacket() {
  let s = ln(pp(0, 0, 0, 14), { w: 6, col: "#3a3430", seed: 1 });
  s += two(pp(-70, 30, -150, 60, -170, 420, -120, 430, -100, 150, -90, 700, 100, 700, 100, 150, 120, 430, 170, 420, 150, 60, 70, 30, 0, 50), "#6a5a4a", "#4a3d34", 20, { seed: 2, w: 5 });
  return s + ln(pp(0, 50, 0, 690), { w: 3, seed: 3 }) + sh(rr(40, 330, 100, 372, 4), "#5a4c3e", { w: 3, seed: 4 });
}
function mitten(o = {}) {   // PLACEHOLDER mitten (Mike's real skin: crime-malloy-mike.mjs). Wrist at (0,0), hangs down +y, thumb lobe right. 205 x 220 px at E4.
  const th = o.thumb ?? 0;
  let s = two(pp(-62, 4, 62, 4, 86, 70, 92, 130 + th * 0.4, 128 + th * 0.8, 150 + th, 122 + th, 188 + th * 0.8, 84, 190 + th * 0.4, 58, 222, -10, 226, -62, 196, -80, 120, -66, 50), "#E78772", "#B66051", 0, { ys: 150, seed: 1, w: 7 });
  s += sh(pp(-72, -26, 72, -26, 70, 14, -66, 14), "#E2C6A7", { w: 4, seed: 2 });
  for (let i = 0; i < 4; i++) s += `<path d="${pathOf(pp(-60 + i * 36, 14, -52 + i * 36, 30, -44 + i * 36, 14))}" fill="#E2C6A7"/>` + ln(pp(-60 + i * 36, 14, -52 + i * 36, 30, -44 + i * 36, 14), { w: 2, seed: 10 + i });
  return s;
}
export { mitten };
const glassAt = (K, p, lvl, rotD = 0, mpp = 0.00125) => card(K, p, mpp, () => propTumbler({ level: lvl }), { ay: -84, r: rotD });
function mikeBed(K, o, Lp) {
  const hand = o.hand ?? {}, th = hand.thumb ?? 0; let s = { head: "", body: "", sleeve: "", hand: "", glass: "" };
  const Hd = [-1.0, 0.76, 3.0];
  const pillowTop = [-1.0, 0.64, 3.05];
  const body = blob(K, [-0.95, 0.78, 2.5], [0.34, 0.26, 0.62], "#754C31", "#503225", Lp, { w: 6, seed: 11 });
  const head = blob(K, Hd, [0.2, 0.17, 0.19], "#422C28", "#2e1f1c", Lp, { w: 6, seed: 12 });
  const crown = blob(K, [Hd[0] + 0.03, Hd[1] + 0.12, Hd[2] - 0.02], [0.17, 0.14, 0.16], "#744A33", "#4E3124", Lp, { w: 6, seed: 13 });
  const brimPts = []; for (let k = 0; k < 30; k++) { const a = k / 30 * Math.PI * 2; brimPts.push([Hd[0] + 0.03 + Math.cos(a) * 0.3, Hd[1] + 0.07 + Math.sin(a) * 0.06 + Math.cos(a) * 0.02, Hd[2] - 0.02 + Math.sin(a) * 0.3]); }
  const bq = P3(K, brimPts);
  s.head = head.svg + (bq ? sh(bq.filter((_, i) => i % 2 === 0), "#4E3124", { w: 5, seed: 14 }) : "") + crown.svg;
  s.body = body.svg;
  // sleeve: shoulder -> over the bed edge -> cuff, as a tube through projected 3D points
  const ax = [[-0.88, 0.80, 2.82], [-0.7, 0.72, 2.6], [-0.55, 0.6, 2.42], [-0.5, 0.5, 2.3]].map((p) => p), P2 = ax.map((p) => proj(K, p)), W2 = ax.map((p, i) => wpx(K, p, [0.34, 0.3, 0.26, 0.22][i]));
  if (P2.every((p) => p)) s.sleeve = tubeTwo(P2, W2, "#754C31", "#503225", { w: 7, seed: 15, side: 1, sh: 0.1 });
  const pm = P2[1], pw = wpx(K, ax[1], 0.075) * 0.5; if (pm) s.sleeve += sh(pp(pm[0] - pw, pm[1] - pw, pm[0] + pw, pm[1] - pw, pm[0] + pw, pm[1] + pw, pm[0] - pw, pm[1] + pw), "#90806C", { w: 3, seed: 16 });
  for (let i = 0; i < 5 && pm; i++) s.sleeve += ln(pp(pm[0] - pw * 0.8 + i * pw * 0.4, pm[1] - pw * 0.15, pm[0] - pw * 0.8 + i * pw * 0.4 + 6, pm[1] + pw * 0.2), { w: 3, seed: 17 + i });
  const hp = [-0.5, 0.5, 2.3], c = card(K, hp, 0.00137, () => mitten({ thumb: th }), { ay: 0 });
  s.hand = c ? c.svg : "";
  if (o.glass !== false) { const gp = [-0.3, 0.3, 2.12], gc = glassAt(K, gp, 0.3, -(hand.tilt ?? 12)), go = hand.glass ?? [0, 0]; s.glass = gc ? `<g transform="translate(${n(go[0])} ${n(go[1])})">${gc.svg}</g>` : ""; }
  return s;
}
// the tap and the sconce are built in 3D on the wall they belong to (right wall x 1.5, back wall z 3.6), never as a flat side-view decal
function tap3(K, lever) {
  const X = 1.5, Y = 0.95, Z = 2.6, B = ["#d9a94a", "#8d693a"], a = lever * Math.PI / 180, plate = []; let s = "";
  for (let k = 0; k < 14; k++) { const q = k / 14 * Math.PI * 2; plate.push([X - 0.002, Y + Math.sin(q) * 0.05, Z + Math.cos(q) * 0.05]); }
  s += F(K, plate, [-1, 0, 0], B[1], B[1], LE, { seed: 60, col: B[1], w: 4 });
  s += rod(K, [[X - 0.002, Y, Z], [1.4, Y, Z]], 0.045, B[0], B[1], { w: 4, seed: 61 }) + rod(K, [[1.4, Y + 0.01, Z], [1.4, 0.82, Z]], 0.03, B[0], B[1], { w: 4, seed: 62 }) + blob(K, [1.4, Y, Z], [0.04, 0.04, 0.04], B[0], B[1], LE, { w: 4, seed: 70 }).svg + rod(K, [[1.4, 0.82, Z], [1.4, 0.77, Z]], 0.05, B[1], B[1], { w: 4, seed: 63 });
  const e = [1.4, Y + 0.02 + 0.13 * Math.cos(a), Z - 0.13 * Math.sin(a)];
  return s + rod(K, [[1.4, Y + 0.02, Z], e], 0.014, B[0], B[1], { w: 4, seed: 64 }) + blob(K, [1.4, e[1] + 0.012 * Math.cos(a), e[2] - 0.012 * Math.sin(a)], [0.026, 0.026, 0.026], B[0], B[1], LE, { w: 4, seed: 65 }).svg;
}
function lamp3(K, lean) {
  const X = 0.9, Y = 1.75, B = ["#d9a94a", "#8d693a"], plate = []; let s = "";
  for (let k = 0; k < 14; k++) { const q = k / 14 * Math.PI * 2; plate.push([X + Math.cos(q) * 0.04, Y + Math.sin(q) * 0.06, 3.598]); }
  s += F(K, plate, [0, 0, -1], B[0], B[1], LE, { seed: 66, thr: -2, w: 4 });
  s += rod(K, [[X, Y, 3.598], [X, Y, 3.46], [X, Y + 0.02, 3.43]], 0.02, B[0], B[1], { w: 4, seed: 67 }) + rod(K, [[X, Y + 0.02, 3.43], [X, 1.8, 3.43]], 0.07, B[0], B[1], { w: 4, seed: 68 });
  const ch = rod(K, [[X, 1.8, 3.43], [X, 2.0, 3.43]], 0.075, "#e6d8b8", "#cfc09c", { w: 3, seed: 69 }); s += ch ? `<g opacity="0.3">${ch}</g>` : "";
  const a = lean * Math.PI / 180, fc = card(K, [X, 1.8, 3.43], 0.001, () => sh(pp(0, 0, -12, -16, -8, -34, Math.sin(a) * 62, -Math.cos(a) * 62, 9, -34, 12, -16), "#f2b45a", { w: 4, col: "#7a4a1a", seed: 9 }) + sh(pp(0, -2, -6, -14, 0, -28, 6, -14), "#fff0b7", { w: 1, line: false }), { ay: 0 });
  return s + (fc ? fc.svg : "");
}
export function room(K, t, o = {}) {
  const Lp = LE, X0 = -1.5, X1 = 1.5, Z1 = 3.6, H = 2.4, W = (a, b, c, d, nr, lit, dk, seed, ex = {}) => F(K, [a, b, c, d], nr, lit, dk, Lp, { seed, ...ex });
  let s = "";
  // floor planks (0.16 wide along z), seams, the 9 px gap, grain
  const base = ["#6F4A33", "#684630", "#5f402c", "#6a4632"];
  for (let i = 0; i < 19; i++) { const x0 = X0 + i * 0.16, x1 = Math.min(X1, x0 + 0.16), q = P3(K, [[x0, 0, 0], [x1, 0, 0], [x1, 0, Z1], [x0, 0, Z1]]); if (q) s += `<path d="${pth(q)}Z" fill="${mix(base[i % 4], "#4B352B", 0.25 + 0.25 * (i % 3) / 2)}"/>`; }
  for (let i = 1; i < 19; i++) s += line3(K, [X0 + i * 0.16, 0, 0.05], [X0 + i * 0.16, 0, Z1], { w: 3, seed: i, taper: 0.05 });
  s += fillQ(K, [[-0.385, 0, 1.0], [-0.373, 0, 1.0], [-0.373, 0, 3.4], [-0.385, 0, 3.4]], "#1c1410");
  const r = rng(77); for (let i = 0; i < 40; i++) { const x = X0 + 0.16 * Math.floor(r() * 19) + 0.03 + r() * 0.1, z = 0.2 + r() * 3.2; s += line3(K, [x, 0, z], [x, 0, z + 0.1 + r() * 0.1], { w: 2, col: PAL.red, seed: 100 + i, taper: 0.4 }); }
  // walls (back lit #4a3c34, sides #382f2b), skirting, plaster life, ceiling
  s += W([X0, 0, Z1], [X1, 0, Z1], [X1, H, Z1], [X0, H, Z1], [0, 0, -1], "#4a3c34", "#4a3c34", 20, { col: "#4a3c34" });
  s += W([X1, 0, 0], [X1, 0, Z1], [X1, H, Z1], [X1, H, 0], [-1, 0, 0], "#382f2b", "#382f2b", 21, { col: "#382f2b" });
  s += W([X0, 0, 0], [X0, 0, Z1], [X0, H, Z1], [X0, H, 0], [1, 0, 0], "#382f2b", "#382f2b", 22, { col: "#382f2b" });
  s += W([X0, 0, 0], [X1, 0, 0], [X1, H, 0], [X0, H, 0], [0, 0, 1], "#382f2b", "#382f2b", 23, { col: "#342b27" });
  s += W([X0, H, 0], [X1, H, 0], [X1, H, Z1], [X0, H, Z1], [0, -1, 0], "#2b2420", "#2b2420", 24, { col: "#2b2420" });
  const sk = "#2e2622";
  s += W([X0, 0, Z1], [X1, 0, Z1], [X1, 0.12, Z1], [X0, 0.12, Z1], [0, 0, -1], sk, sk, 25, { col: sk }) + W([X1, 0, 0], [X1, 0, Z1], [X1, 0.12, Z1], [X1, 0.12, 0], [-1, 0, 0], sk, sk, 26, { col: sk }) + W([X0, 0, 0], [X0, 0, Z1], [X0, 0.12, Z1], [X0, 0.12, 0], [1, 0, 0], sk, sk, 27, { col: sk });
  s += plaster3(K, [X0, 0.3, Z1 - 0.01], [1, 0, 0], [0, 1, 0], 3, 2, 31, { cracks: 1, stains: 1, specks: 40 }) + plaster3(K, [X1 - 0.01, 0.3, 0], [0, 0, 1], [0, 1, 0], 3.6, 2, 32, { cracks: 1, stains: 1, specks: 30 });
  // light: wall halo r 0.6, one soft floor ellipse r 0.7 at the hand / glass zone, the door strip
  const strip = o.strip ?? 1, lampV = 1 - 0.0 * 0;
  s += pool(K, [0.9, 1.75, Z1 - 0.01], [1, 0, 0], [0, 1, 0], 0.6, 0.6, "#bc873f", 0.9 * lampV);
  s += pool(K, [-0.3, 0.002, 2.3], [1, 0, 0], [0, 0, 1], 0.7, 0.7, "#bc873f", 0.55);
  // wall bounce of the one lamp (not a global lift): back wall, right wall, left wall, floor spill, ceiling kiss
  const LB = o.lift ?? 1;
  s += pool(K, [0, 1.2, Z1 - 0.012], [1, 0, 0], [0, 1, 0], 1.45, 1.15, "#bc873f", 0.5 * LB) + pool(K, [X1 - 0.012, 1.2, 2.8], [0, 0, 1], [0, 1, 0], 0.8, 1.15, "#bc873f", 0.6 * LB) + pool(K, [X0 + 0.012, 1.2, 2.8], [0, 0, 1], [0, 1, 0], 0.8, 1.15, "#bc873f", 0.4 * LB);
  s += pool(K, [0, 0.002, 2.0], [1, 0, 0], [0, 0, 1], 1.45, 1.5, "#bc873f", 0.5 * LB) + pool(K, [0, 0.002, 1.2], [1, 0, 0], [0, 0, 1], 1.45, 1.1, "#bc873f", 0.22 * LB);
  // door (right wall z 0.2..1.0) with the light strip under it
  s += W([1.499, 0, 0.2], [1.499, 0, 1.0], [1.499, 2.0, 1.0], [1.499, 2.0, 0.2], [-1, 0, 0], "#3a2a20", "#3a2a20", 28, { col: "#33251c" });
  for (const [a, b, c2, d2] of [[0.3, 0.9, 0.2, 0.85], [0.3, 0.9, 1.1, 1.8]]) s += W([1.497, c2, a], [1.497, c2, b], [1.497, d2, b], [1.497, d2, a], [-1, 0, 0], "#2b2019", "#2b2019", 29, { col: "#2b2019", w: 2 });
  s += W([1.496, 0.98, 0.88], [1.496, 0.98, 0.93], [1.496, 1.03, 0.93], [1.496, 1.03, 0.88], [-1, 0, 0], "#d9a94a", "#8d693a", 30, { col: "#8d693a", w: 2 });
  if (strip > 0) { s += fillQ(K, [[1.497, 0, 0.2], [1.497, 0, 1.0], [1.497, 0.03, 1.0], [1.497, 0.03, 0.2]], "#d9a94a") + pool(K, [1.4, 0.003, 0.6], [1, 0, 0], [0, 0, 1], 0.7, 0.55, "#d9a94a", 0.4 * strip); }
  // under-bed dark + hose (floor part), jacket, washbasin, lamp, tap
  s += `<path d="${pth(P3(K, [[-1.5, 0.004, 1.4], [-0.4, 0.004, 1.4], [-0.4, 0.004, 3.4], [-1.5, 0.004, 3.4]]) || [[0, 0], [1, 0], [1, 1]])}Z" fill="#150f0c" opacity="0.8"/>`;
  s += hoseSvg(K, HOSE) + hoseSvg(K, HOSE_UNDER);
  const jk = decal(K, [1.499, 1.75, 1.45], [0, 0, -1], [0, -1, 0], 0.00085, jacket, { nr: [-1, 0, 0] }); s += jk ? jk.svg : "";
  const wb = card(K, [1.2, 0, 3.3], 0.001, () => propWashbasin()); s += wb ? wb.svg : "";
  const fr = Math.round(t * 30), lean = o.lean ?? flameLean(fr);
  s += lamp3(K, lean);
  s += tap3(K, o.lever ?? 0);
  // bed: head rail, hose rise, pillow, blanket volume, side rail, Mike, sleeve, hand, glass, foot rail + near post
  const ir = ["#53443c", "#322923"], BX0 = -1.45, BX1 = -0.5;
  for (const x of [BX0, BX1]) s += rod(K, [[x, 0, 3.35], [x, 1.05, 3.35]], 0.05, ir[0], ir[1], { w: 3, seed: 40 });
  s += rod(K, [[BX0, 1.0, 3.35], [BX1, 1.0, 3.35]], 0.04, ir[0], ir[1], { w: 3, seed: 41 }) + rod(K, [[BX0, 0.6, 3.35], [BX1, 0.6, 3.35]], 0.03, ir[0], ir[1], { w: 2, seed: 42 });
  for (const x of [-1.2, -0.97, -0.74]) s += rod(K, [[x, 0.6, 3.35], [x, 1.0, 3.35]], 0.025, ir[0], ir[1], { w: 2, seed: 43 });
  s += hoseSvg(K, HOSE_RISE, { per: 6 });
  s += F(K, [[-1.35, 0.55, 2.85], [-0.65, 0.55, 2.85], [-0.65, 0.7, 2.9], [-1.35, 0.7, 2.9]], [0, 0, -1], "#9a8574", "#6e5f56", Lp, { seed: 50, thr: 2 }) + F(K, [[-1.35, 0.7, 2.9], [-0.65, 0.7, 2.9], [-0.65, 0.68, 3.3], [-1.35, 0.68, 3.3]], [0, 1, 0], "#9a8574", "#6e5f56", Lp, { seed: 51, thr: -2 }) + F(K, [[-0.65, 0.55, 2.85], [-0.65, 0.55, 3.3], [-0.65, 0.68, 3.3], [-0.65, 0.7, 2.9]], [1, 0, 0], "#9a8574", "#6e5f56", Lp, { seed: 52, thr: 2 });
  const prof = [[-0.52, 0.12], [-0.52, 0.46], [-0.55, 0.54], [-0.62, 0.58], [-1.3, 0.58], [-1.4, 0.52], [-1.4, 0.12]], bz0 = 1.45, bz1 = 3.3;
  s += F(K, prof.map(([x, y]) => [x, y, bz0]), [0, 0, -1], "#827673", "#645857", Lp, { seed: 60, thr: 2, w: 4 });
  for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], b = prof[i + 1], nx = b[1] - a[1], ny = -(b[0] - a[0]), m = Math.hypot(nx, ny); s += F(K, [[a[0], a[1], bz0], [b[0], b[1], bz0], [b[0], b[1], bz1], [a[0], a[1], bz1]], [nx / m, ny / m, 0], "#827673", "#645857", Lp, { seed: 61 + i, thr: -2, w: 4 }); }
  s += F(K, [[-0.95, 0.12, bz0 - 0.002], [-0.64, 0.5, bz0 - 0.002], [-0.78, 0.12, bz0 - 0.002]], [0, 0, -1], "#645857", "#645857", Lp, { seed: 70, col: "#645857", line: false });
  s += F(K, [[-0.505, 0.14, 1.4], [-0.505, 0.14, 3.35], [-0.505, 0.21, 3.35], [-0.505, 0.21, 1.4]], [1, 0, 0], ir[0], ir[1], Lp, { seed: 71, thr: -2, w: 4 });
  if (o.mike !== false) { const m = mikeBed(K, o, Lp); s += m.body + m.head + m.sleeve + m.hand + m.glass; }
  for (const x of [BX0, BX1]) s += rod(K, [[x, 0, 1.4], [x, 0.85, 1.4]], 0.06, ir[0], ir[1], { w: 5, seed: 80 });
  s += rod(K, [[BX0, 0.82, 1.4], [BX1, 0.82, 1.4]], 0.045, ir[0], ir[1], { w: 5, seed: 81 }) + rod(K, [[BX0, 0.42, 1.4], [BX1, 0.42, 1.4]], 0.04, ir[0], ir[1], { w: 5, seed: 82 });
  const pp3 = (z, y) => proj(K, [BX1, y, z]); let ch = "";
  for (const [y, k] of [[0.1, 0], [0.22, 1], [0.54, 2], [0.62, 3], [0.7, 4], [0.76, 5]]) { const p = pp3(1.4, y); if (p) { const w = wpx(K, [BX1, y, 1.4], 0.06); ch += sh(pp(p[0] + w * (k % 2 ? 0.32 : -0.38), p[1] - 7, p[0] + w * (k % 2 ? 0.5 : -0.1), p[1] - 2, p[0] + w * (k % 2 ? 0.3 : -0.3), p[1] + 7), "#b08a5a", { w: 1.4, seed: 90 + k, line: false }); } }
  s += ch;
  // dust motes in the lamp halo (8, slow), the loose glass (S62)
  for (let i = 0; i < 8; i++) { const a = h2(i, 1) * 6.28 + t * 0.25 * (0.5 + h2(i, 2)), rr_ = 0.12 + 0.4 * h2(i, 3), p = proj(K, [0.9 + Math.cos(a) * rr_, 1.75 + Math.sin(a * 1.3) * rr_ * 0.8, 3.5]); if (p) s += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(2 + 2 * h2(i, 4))}" fill="#fff3d6" opacity="${n(0.25 + 0.3 * h2(i, 5))}"/>`; }
  if (o.glassLoose) { s += o.glassLoose.shadow || ""; const gl = glassAt(K, o.glassLoose.pos, 0.2, o.glassLoose.rot ?? 90, 0.00125); if (gl) s += gl.svg; }
  return s;
}
// ================================================================ E4 as a FLAT screen-space composition (Sol 5, BUILD-PROMPTS 5; 1080x1920 px, traced from malloy-5-gas.png)
// Layers back to front (each its own <g id="e4-...">): wall, lamp (+ flame + haze), tap, bed far (headboard, pillow, Mike's head + bowler, blanket, coat + sleeve + patch),
// floor (planks, light ellipse), hose, hand (cuff + mitten), glass (+ contact shadow), near iron post + near side rail. Push-in = uniform scale about the hand.
// Sizes: Sol's own pixels at 1080x1920 (BUILD-PROMPTS 5 sizes are Sol 941-wide pixels: x 1.148). Ink #2D241F: 7 hand / sleeve, 5 glass + near rail + post, 3 inner, 2 far set.
export let MITTEN_HOOK = null;                          // hook for Mike's real mitten: (ctx { thumb, push }) -> svg in E4 screen px, or null = the built-in shape
export const setMittenHook = (f) => { MITTEN_HOOK = f; };
const E4_PIV = [655, 1320];
const rg = (cx, cy, rx, ry, col, st, blend = "screen") => { const id = uid("eg"); return `<radialGradient id="${id}">${st.map(([o, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${a}"/>`).join("")}</radialGradient><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>`; };
const lg = (x0, y0, x1, y1, col, st, w, h, x = -60, y = -60) => { const id = uid("eg"); return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}">${st.map(([o, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${a}"/>`).join("")}</linearGradient><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`; };
const clipG = (pts, inner) => { const id = uid("ec"); return `<clipPath id="${id}"><path d="${pathOf(smooth(pts, true))}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const tw = (axis, widths, lit, dk, w, seed, side = 1) => tubeTwo(axis, widths, lit, dk, { w, seed, side, sh: 0.2 });
const VP = [740, 1010];
const seamX = (i, y) => VP[0] + (330 + 120 * i - VP[0]) * (y - VP[1]) / (1960 - VP[1]);
function e4Wall() {
  let s = `<rect x="-80" y="-80" width="1600" height="2080" fill="#4A3C34"/>`;
  s += lg(0, 0, 0, 1000, "#1a1210", [[0, 0.5], [0.45, 0.14], [1, 0]], 1240, 1100);
  s += lg(0, 0, 420, 0, "#1a1210", [[0, 0.3], [1, 0]], 440, 1100);
  s += rg(880, 250, 820, 760, "#C07A3C", [[0, 0.26], [0.5, 0.14], [1, 0]]);                      // wall bounce of the lamp
  s += rg(880, 230, 200, 200, "#D9822E", [[0, 0.62], [0.3, 0.42], [0.62, 0.17], [0.85, 0.05], [1, 0]]);   // halo: soft round glow, nothing at r 200, no edge
  s += ln(pp(560, 660, 600, 770, 640, 800, 700, 905, 735, 1060), { w: 2, col: "#382F2B", seed: 5 });
  for (const [x, y, rx, ry, o] of [[820, 560, 110, 60, 0.12], [930, 880, 90, 70, 0.1], [610, 420, 120, 50, 0.1]]) s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#382F2B" opacity="${o}"/>`;
  s += pl([[735, 984], [1500, 990], [1500, 1070], [735, 1068]], "#3A3430", { w: 3, seed: 6 });  // skirting
  return s;
}
function e4Lamp(lean, fl) {
  let s = rg(875, 235, 110, 120, "#FFB060", [[0, 0.55], [0.5, 0.24], [1, 0]]);
  s += sh(ell(955, 315, 30, 50, 14), "#D9A94A", { w: 3, seed: 1 }) + sh(ell(962, 320, 17, 33, 12), "#8D693A", { w: 2, line: false, seed: 2 }) + sh(ell(955, 315, 9, 9, 8), "#8D693A", { w: 2, seed: 3 });
  s += tw(pp(952, 312, 915, 312, 880, 312), [17, 15, 15], "#D9A94A", "#8D693A", 3, 4) + tw(pp(881, 312, 868, 308, 866, 290), [14, 12, 12], "#D9A94A", "#8D693A", 3, 5);
  s += `<path d="${pathOf(smooth(pp(843, 246, 822, 205, 818, 160, 836, 118, 856, 98, 898, 98, 916, 125, 932, 175, 926, 215, 906, 246), true))}" fill="#E6D8B8" opacity="0.12"/>`;
  s += ink(pp(843, 246, 822, 205, 818, 160, 836, 118, 856, 98, 898, 98, 916, 125, 932, 175, 926, 215, 906, 246), { w: 3, col: INK, op: 0.75, seed: 6, taper: 0.1 }) + ln(pp(850, 130, 842, 175, 846, 210), { w: 3, col: "#FFF0B7", seed: 7 }).replace("<path", "<path opacity='0.5'");
  s += pl([[842, 246], [908, 246], [902, 268], [886, 283], [864, 283], [848, 268]], "#D9A94A", { w: 3, seed: 8 }) + pl([[880, 246], [908, 246], [902, 268], [886, 283], [880, 283]], "#8D693A", { w: 1, seed: 9, line: false }) + ln(pp(842, 246, 876, 250, 908, 246), { w: 3, seed: 10 });
  const a = lean * Math.PI / 180, fh = 48 * (0.94 + 0.06 * fl), tx = 875 + Math.sin(a) * fh, ty = 240 - Math.cos(a) * fh;
  s += sh(pp(875, 241, 861, 224, 865, 207, tx, ty, 885, 208, 889, 225), "#FFC86A", { w: 2, seed: 11, col: "#7A4A1A" }) + sh(pp(875, 239, 869, 227, 874, 214, 880, 227), "#FFF0B7", { w: 1, line: false });
  return s;
}
function e4Tap() {
  let s = sh(ell(1062, 768, 12, 30, 10), "#4E3A2A", { w: 3, seed: 1 });
  s += tw(pp(1062, 768, 1020, 768, 990, 768), [26, 26, 26], "#7A5C3A", "#4E3A2A", 3, 2) + tw(pp(992, 768, 972, 780, 964, 808), [26, 24, 18], "#7A5C3A", "#4E3A2A", 3, 3) + sh(rr(953, 804, 975, 818, 4), "#4E3A2A", { w: 3, seed: 4 });
  s += tw(pp(1004, 764, 1004, 745, 1004, 728), [14, 14, 14], "#7A5C3A", "#4E3A2A", 3, 5) + tw(pp(978, 722, 1004, 722, 1030, 722), [12, 12, 12], "#7A5C3A", "#4E3A2A", 3, 6);
  return s;
}
function e4Bed() {
  const ir = IRON, farW = 6.5; let s = "";
  // far headboard: top rail with the corner bend, corner post, three uprights
  s += tw(pp(712, 1090, 714, 800, 712, 560, 690, 490, 640, 440, 560, 424, 300, 424, -40, 424), [36, 36, 36, 44, 44, 44, 44, 44], ir[0], ir[1], farW, 20, -1);
  for (const [x, y0, y1, w] of [[72, 440, 700, 24], [385, 440, 560, 22], [545, 440, 700, 24]]) s += tw(pp(x, y0, x, (y0 + y1) / 2, x, y1), [w, w, w], ir[0], ir[1], farW, 21 + x);
  // pillow (one flat shade), tilted against the headboard
  const pil = pp(552, 742, 640, 704, 756, 714, 764, 745, 738, 880, 702, 928, 640, 890, 580, 800);
  s += shape(pil, "#9A8574", { w: 3, seed: 30 }) + clipG(pil, `<path d="${pathOf(pp(552, 742, 640, 704, 600, 800, 640, 890, 702, 928, 650, 930, 560, 800))}" fill="#6E5F56"/>`) + ink(smooth(pil, true), { closed: true, raw: true, w: 3, col: INK, seed: 31 });
  // Mike: head mass (back of head, no face), ear lobe, bowler (brim underside, crown, band)
  s += shape(pp(318, 652, 338, 592, 423, 566, 502, 592, 530, 662, 502, 726, 423, 742, 345, 722), "#422C28", { w: 5, seed: 32 });
  s += shape(ell(530, 738, 17, 27, 10), "#E78772", { w: 4, seed: 33 });
  s += shape(pp(224, 590, 290, 560, 420, 566, 520, 590, 584, 648, 596, 690, 546, 702, 500, 650, 380, 612, 282, 620), "#2E1F1C", { w: 5, seed: 34 }) + shape(pp(540, 610, 584, 648, 596, 690, 560, 694, 528, 650), "#744A33", { w: 3, line: false, seed: 35 });
  const crown = pp(284, 570, 296, 516, 340, 486, 406, 480, 466, 498, 496, 540, 506, 592, 430, 584, 330, 584);
  s += shape(crown, "#744A33", { w: 5, seed: 36 }) + clipG(crown, `<path d="${pathOf(pp(270, 480, 360, 480, 340, 600, 270, 600))}" fill="#4E3124"/><path d="${pathOf(pp(270, 556, 520, 556, 520, 596, 270, 596))}" fill="#3D2821"/>`) + ink(smooth(crown, true), { closed: true, raw: true, w: 5, col: INK, seed: 37 });
  // blanket (grey, drapes ~590 px over the near side) + ONE broad fold shade
  const bl = pp(-60, 676, 110, 690, 226, 730, 330, 800, 410, 900, 452, 1000, 472, 1100, 484, 1260, 506, 1326, 534, 1334, 232, 1478, -60, 1500);
  s += shape(bl, "#5E5258", { w: 3, seed: 38 }) + clipG(bl, `<path d="${pathOf(pp(300, 770, 420, 890, 462, 1020, 480, 1100, 492, 1290, 420, 1300, 392, 1100, 350, 960, 318, 860))}" fill="#4A4048"/>`) + ink(smooth(bl, true), { closed: true, raw: true, w: 3, col: INK, seed: 39 });
  // coat (Mike's back) + sleeve to the cuff, one hard shade, collar fold, the 71 x 67 patch with five stitches
  const coat = pp(226, 692, 305, 676, 420, 692, 520, 742, 600, 822, 655, 905, 695, 990, 716, 1075, 724, 1138, 600, 1215, 500, 1284, 488, 1180, 470, 1100, 440, 990, 400, 885, 330, 792);
  s += shape(coat, "#754C31", { w: 7, seed: 40 }) + clipG(coat, `<path d="${pathOf(pp(326, 790, 402, 884, 442, 990, 472, 1100, 490, 1184, 502, 1288, 546, 1262, 530, 1160, 498, 1040, 452, 930, 392, 836))}" fill="#503225"/><path d="${pathOf(pp(350, 782, 412, 776, 402, 832, 372, 806))}" fill="#503225"/>`) + ink(smooth(coat, true), { closed: true, raw: true, w: 7, col: INK, seed: 41 });
  s += lg(0, 0, 760, 0, "#150f0c", [[0, 0.38], [1, 0]], 800, 1500, -80, 400);
  s += ln(pp(300, 680, 380, 704, 470, 716), { w: 3, seed: 42 }) + ln(pp(344, 712, 420, 722), { w: 3, seed: 43, taper: 0.4 });
  const patch = pp(392, 889, 463, 882, 470, 930, 492, 962, 440, 972);
  s += poly(patch, "#90806C", { w: 3, seed: 44, over: 2 });
  for (const [a, b] of [[[412, 878], [414, 898]], [[438, 876], [440, 896]], [[458, 912], [478, 910]], [[464, 940], [484, 944]], [[432, 962], [436, 982]]]) s += ln([a, b], { w: 3, seed: 45 + a[0], taper: 0.1 });
  return s;
}
function e4Floor() {
  let s = ""; const Y0 = 1068, YB = 1960, base = ["#6F4A33", "#5c3d2b", "#68452f", "#553827", "#6f4a33", "#5e3f2c", "#684630", "#583b29"];
  const fl = pp(-80, Y0, 1500, Y0 - 6, 1500, 2300, -80, 2300); let pl_ = "";
  const xs = [-1, 0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i < 0 ? -240 : 330 + 120 * i - (i === 7 ? 0 : 0)));
  const X = (i, y) => (i < 0 ? VP[0] + (xs[0] + (i + 1) * 0 - VP[0]) * (y - VP[1]) / (YB - VP[1]) : seamX(i, y));
  const seams = [-1, 0, 1, 2, 3, 4, 5, 6, 7];
  for (let k = 0; k < seams.length - 1; k++) { const a = seams[k], b = seams[k + 1]; pl_ += `<path d="${pathOf([[X(a, Y0), Y0], [X(b, Y0), Y0], [X(b, YB), YB], [X(a, YB), YB]])}" fill="${base[k % 8]}"/>`; }
  const farR = `<path d="${pathOf([[X(7, Y0), Y0], [1500, Y0], [1500, YB], [X(7, YB), YB]])}" fill="${base[0]}"/>`;
  for (let i = 0; i <= 6; i++) { const gap = i === 0; pl_ += gap ? `<path d="${pathOf([[X(i, Y0) - 1, Y0], [X(i, Y0) + 3, Y0], [X(i, YB) + 4.5, YB], [X(i, YB) - 4.5, YB]])}" fill="#1c1410"/>` : ink([[X(i, Y0), Y0], [X(i, 1500), 1500], [X(i, YB), YB]], { w: 4, col: INK, seed: 60 + i, taper: 0.05 }); }
  pl_ += farR + `<rect x="-80" y="${YB - 1}" width="1600" height="400" fill="#4b352b"/>`;
  const r = rng(91); for (let k = 0; k < 14; k++) { const y = 1110 + k * 62 + r() * 20, p = Math.floor(r() * 7), x0 = (seamX(p, y) + seamX(p + 1, y)) / 2 + (r() - 0.5) * 30, ln_ = 26 + r() * 30, dx = (VP[0] - x0) / (y - VP[1]) * -1; pl_ += ink([[x0, y], [x0 + dx * ln_ * 0.4, y - ln_ * 0.4], [x0 + dx * ln_, y - ln_]], { w: 2.5, col: INK, seed: 120 + k, op: 0.7 }); }
  s += clipG(fl, pl_);
  s += rg(700, 1630, 580, 135, "#B8752E", [[0, 0.5], [0.4, 0.34], [0.75, 0.13], [1, 0]]);              // the lamp's floor ellipse
  s += rg(820, 1300, 560, 380, "#B8752E", [[0, 0.22], [1, 0]]);
  s += lg(0, 1068, 0, 1960, "#150f0c", [[0, 0.12], [1, 0.5]], 1240, 900, -80, 1068);
  return s;
}
const HOSE_E4 = [[960, 812], [958, 880], [960, 960], [972, 1030], [992, 1070], [1008, 1108], [990, 1160], [920, 1196], [830, 1212], [740, 1240], [650, 1280]];
function e4Hose() { return tw(smooth(HOSE_E4, false, 8), [16, 18, 18, 18, 18, 18, 18, 18, 18, 18], "#713F34", "#4E302A", 3, 7, 1).replace(/^/, ""); }
function e4Hand(th) {
  let s = ""; const A = [500, 1284], B = [724, 1138], m = [0.549, 0.835], d = [B[0] - A[0], B[1] - A[1]], Ld = Math.hypot(d[0], d[1]);
  if (MITTEN_HOOK) { const h = MITTEN_HOOK({ thumb: th }); if (h) return h; }
  const T = [[735 + th, 1318 + th * 0.35], [768 + th, 1312 + th * 0.35], [788 + th, 1282 + th * 0.35], [782 + th, 1240 + th * 0.35], [752 + th, 1208 + th * 0.35], [740 + th, 1178 + th * 0.35]];
  const body = [[522, 1312], [528, 1360], [550, 1405], [590, 1437], [640, 1447], [685, 1430], [703, 1390], [706, 1335], [710 + th * 0.3, 1306]].concat(T).concat([[690, 1200], [600, 1255]]);
  s += shape(body, "#E78772", { w: 7, seed: 70 }) + clipG(body, `<path d="${pathOf(pp(500, 1300, 530, 1380, 560, 1430, 640, 1470, 600, 1400, 575, 1340, 590, 1290))}" fill="#B66051"/>`) + ink(smooth(body, true), { closed: true, raw: true, w: 7, col: INK, seed: 71 });
  // cuff: 38 px band across the sleeve end, ragged edge toward the mitten
  const top = [], bot = []; const N = 14; for (let i = 0; i <= N; i++) { const u = i / N, p = [A[0] + d[0] * u, A[1] + d[1] * u]; top.push([p[0] - m[0] * 4, p[1] - m[1] * 4]); const tooth = (i % 2 ? 0 : 1) * 16 + 24 + 4 * Math.sin(i * 2.1); bot.push([p[0] + m[0] * tooth, p[1] + m[1] * tooth]); }
  s += poly(top.concat(bot.slice().reverse()), "#E2C6A7", { w: 5, seed: 72, over: 1 });
  s += ln(pp(A[0] + 20, A[1] - 8, A[0] + d[0] * 0.5, A[1] + d[1] * 0.5 + 6, B[0] - 14, B[1] + 6), { w: 3, col: "#B79A7C", seed: 73 });
  return s;
}
function e4Glass(C, tilt, lvl = 0.3) {
  const hh = 89, rt = 70, rb = 58, top = -hh, bot = hh, ry = 13, a = tilt * Math.PI / 180, ca = Math.cos(-a), sa = Math.sin(-a);
  const body = pp(-rt, top, rt, top, rb, bot, -rb, bot), yl = bot - 2 * hh * lvl;
  const lin = (px, py) => [ca * px - sa * py, sa * px + ca * py];    // local <- world (the group is rotated by tilt)
  const o0 = lin(0, 0), ux = lin(1, 0), dn = lin(0, 1), P0 = [o0[0], yl], hp = (k, dy) => [P0[0] + ux[0] * k + dn[0] * dy, P0[1] + ux[1] * k + dn[1] * dy];
  const liq = [hp(-400, 0), hp(400, 0), hp(400, 400), hp(-400, 400)], liqTop = [hp(-400, 0), hp(400, 0), hp(400, 7), hp(-400, 7)];
  const id = uid("gl");
  let s = `<g transform="translate(${n(C[0])} ${n(C[1])}) rotate(${n(tilt)})">`;
  s += `<path d="${pathOf(body)}" fill="#E6CFA0" opacity="0.2"/><clipPath id="${id}"><path d="${pathOf(body)}"/></clipPath><g clip-path="url(#${id})"><path d="${pathOf(liq)}" fill="#C96A1E"/><path d="${pathOf(liqTop)}" fill="#F0A24A"/></g>`;
  s += ink(pp(-rt, top, -rb, bot, rb, bot, rt, top), { w: 6, col: "#2A1B16", seed: 80, taper: 0.1 }) + ink(ell(0, bot - 2, rb, 10, 14), { w: 6, col: "#2A1B16", col: INK, closed: true, raw: true, seed: 81 });
  s += `<path d="${pathOf(smooth(ell(0, top, rt, ry, 16), true))}" fill="#FFE4A5" fill-opacity="0.22"/>` + ink(ell(0, top, rt, ry, 16), { w: 6, col: "#2A1B16", closed: true, raw: true, seed: 83 }) + ink(ell(0, top + 1, rt - 8, ry - 4, 16), { w: 5, col: "#FFD9A0", closed: true, raw: true, seed: 84, op: 0.9 });
  s += `<path d="M${-n(rt - 9)},${n(top + 14)}L${-n(rb - 9)},${n(bot - 8)}M${n(rt - 9)},${n(top + 14)}L${n(rb - 9)},${n(bot - 8)}" stroke="#FFD9A0" stroke-width="5" stroke-linecap="round" opacity="0.9" fill="none"/><path d="M${n(rt * 0.52)},${n(top + 30)}L${n(rb * 0.46)},${n(bot - 26)}" stroke="#FFE4A5" stroke-width="11" stroke-linecap="round" opacity="0.95"/>`;
  return s + `</g>`;
}
function e4Post() {
  let s = ""; const ir = IRON, xL = 165, w = 100;
  // near side rail (the bed's side rail running away to the right) + its dark floor shadow
  s += `<path d="${pathOf(pp(560, 1380, 604, 1428, 300, 1770, 244, 1850, -80, 1960, -80, 1700, 232, 1604))}" fill="#1d1512" opacity="0.92"/>`;
  const rail = pp(228, 1476, 532, 1330, 560, 1378, 228, 1606);
  s += poly(rail, "#53443C", { w: 5, seed: 90, over: 2 }) + clipG(rail, `<path d="${pathOf(pp(228, 1560, 560, 1372, 560, 1400, 228, 1620))}" fill="#322923"/>`) + ln(pp(228, 1476, 532, 1330), { w: 5, seed: 91 });
  for (const f of [0.34, 0.68]) { const x = lerp(228, 548, f), yt = lerp(1476, 1330, f), yb = lerp(1606, 1378, f); s += ln(pp(x, yt + 4, x - 3, yb - 4), { w: 4, seed: 92 + f * 10, taper: 0.1 }); }
  // arch + shaft + clamp + foot block
  s += tw(pp(xL, 1760, xL, 1100, xL, 420, xL - 12, 320, xL - 50, 230, xL - 130, 168, xL - 260, 140), [w, w, w, w, w, 96, 90], ir[0], ir[1], 6.5, 95, -1);
  s += pl([[xL - 52, 1738], [xL + 62, 1738], [xL + 74, 1846], [xL - 52, 1846]], "#53443C", { w: 5, seed: 96, over: 2 }) + pl([[xL + 20, 1738], [xL + 62, 1738], [xL + 74, 1846], [xL + 20, 1846]], "#322923", { w: 1, seed: 97, line: false });
  s += tw(pp(-60, 1150, 40, 1150, 118, 1150), [84, 84, 84], ir[0], ir[1], 6.5, 98) + shape(rr(100, 1086, 248, 1176, 22), "#53443C", { w: 5, seed: 99 }) + `<path d="${pathOf(rr(200, 1090, 244, 1172, 18))}" fill="#322923" opacity="0.7"/>` + ln(pp(104, 1100, 170, 1096, 236, 1100), { w: 3, col: "#6a584c", seed: 100 });
  // paint chips: 4 high on the arch + shaft, 2 low; 3 on the near rail
  const chips = [[xL - 112, 170, 12, 20, 40], [xL + 24, 232, 10, 22, 20], [xL + 46, 330, 9, 26, 5], [xL + 48, 420, 9, 22, 0], [xL + 44, 1310, 10, 24, 0], [xL + 46, 1600, 9, 28, 0]];
  const flake = (x, y, k, ang, sd) => { const r = rng(sd), pts = []; for (let q = 0; q < 6; q++) { const a = q / 6 * 6.283 + (r() - 0.5) * 0.5, rr = (0.55 + 0.7 * r()) * k; pts.push([Math.cos(a) * rr * (q % 2 ? 0.6 : 1.1), Math.sin(a) * rr]); } return `<g transform="translate(${n(x)} ${n(y)}) rotate(${ang})">${sh(pts, "#B8763A", { w: 1.5, seed: sd, col: INK })}</g>`; };
  for (const [x, y, rw, rh, ang] of chips) s += flake(x, y, rh * 0.4, ang, 200 + x);   // irregular flakes, 60 % smaller than the old pills
  for (const [x, y] of [[300, 1450], [346, 1500], [470, 1385]]) s += flake(x, y, 6, 30, 300 + x);
  return s;
}
const IRON = ["#53443C", "#322923"];
export function e4Flat(t, o = {}) {
  const hand = o.hand ?? {}, th = hand.thumb ?? 0, go = hand.glass ?? [0, 0], tilt = 14 + (hand.tilt ?? 12), push = o.push ?? 0, fr = Math.round(t * 30), lean = o.lean ?? flameLean(fr);
  const L = (id, b) => `<g id="e4-${id}">${b}</g>`;
  let s = L("wall", e4Wall()) + L("lamp", e4Lamp(lean, 1)) + L("tap", e4Tap()) + L("floor", e4Floor()) + L("hose", e4Hose()) + L("bed", e4Bed());
  for (let i = 0; i < 8; i++) { const a = h2(i, 1) * 6.28 + t * 0.25 * (0.5 + h2(i, 2)), r_ = 40 + 150 * h2(i, 3); s += `<circle cx="${n(880 + Math.cos(a) * r_)}" cy="${n(235 + Math.sin(a * 1.3) * r_ * 0.8)}" r="${n(2 + 2 * h2(i, 4))}" fill="#fff3d6" opacity="${n(0.25 + 0.3 * h2(i, 5))}"/>`; }
  s += L("hand", e4Hand(th));
  const drop = clamp(go[1] / 124), gC = [768 + go[0], 1470 + go[1]];
  if (o.e5) {   // S62 crop of the same layers: the glass has landed on the lit planks and rolls 0.3 m toward the hose
    const e = o.e5, k = e.k ?? 1;
    s += L("glass", `<ellipse cx="${n(e.x - 4)}" cy="${n(e.y + 44 * k)}" rx="${n(78 * k)}" ry="${n(15 * k)}" fill="#150f0c" opacity="0.55"/>` + `<g transform="translate(${n(e.x)} ${n(e.y)}) scale(${n(k)}) translate(${-n(e.x)} ${-n(e.y)})">` + e4Glass([e.x, e.y], e.rot, 0.2) + `</g>`);
  } else s += L("glass", `<ellipse cx="${n(740 + go[0] * 0.5)}" cy="1612" rx="${n(34 + 36 * drop)}" ry="${n(8 + 6 * drop)}" fill="#150f0c" opacity="${n(0.1 + 0.4 * drop)}"/>` + rg(gC[0], gC[1], 130, 150, "#FFB060", [[0, 0.7], [0.5, 0.42], [1, 0]]) + e4Glass(gC, tilt));
  s += L("post", e4Post());
  return `<g transform="${o.e5 ? "translate(540 1190) scale(1.35) translate(-800 -1520)" : `translate(${E4_PIV[0]} ${E4_PIV[1]}) scale(${n(1 / (1 - push))}) translate(${-E4_PIV[0]} ${-E4_PIV[1]})`}">${s}</g>`;
}

const fillQ = (K, P, col) => { const q = P3(K, P); return q ? `<path d="${pth(q)}Z" fill="${col}"/>` : ""; };

// ================================================================ B: the back stair
const RISE = 0.21, RUN = 0.24, NST = 13, SX = 0.45, TOPY = NST * RISE;
const bot = (z) => (z < 0 ? 0 : RISE / RUN * Math.min(z, NST * RUN));
const LS = [-0.38, 2.3, 1.6];                         // the gas flame (plate at [-0.43, 2.2, 1.6])
export const doorwayQuad = (K) => P3(K, [[-SX, 0, 0], [SX, 0, 0], [SX, 2.5, 0], [-SX, 2.5, 0]]);
export function stair(K, t, o = {}) {
  const Lp = LS, CZ = NST * RUN, ceil = (z) => (z < 0 ? 2.51 : RISE / RUN * Math.min(z, CZ) + 2.51), fl = Math.sin(Math.PI * clamp(o.carry ?? 0)), v = 1 - 0.3 * fl;
  const Wl = (a, b, c, d, nr, col, seed, ex = {}) => F(K, [a, b, c, d], nr, col, col, Lp, { seed, col, ...ex }), WZ = [[-1.6, 0], [0, 0], [CZ, bot(CZ)], [4.0, TOPY]];
  let s = "";
  // ceiling, walls (left #4a3c34, right #382f2b) with the dado, floor / landing
  s += F(K, [[-SX, ceil(-1.6), -1.6], [SX, ceil(-1.6), -1.6], [SX, ceil(0), 0], [-SX, ceil(0), 0]], [0, -1, 0], "#2b2420", "#2b2420", Lp, { seed: 1, col: "#2b2420" }) + F(K, [[-SX, 2.51, 0], [SX, 2.51, 0], [SX, ceil(CZ), CZ], [-SX, ceil(CZ), CZ]], [0, -0.66, -0.75], "#2b2420", "#2b2420", Lp, { seed: 2, col: "#2b2420" }) + F(K, [[-SX, ceil(CZ), CZ], [SX, ceil(CZ), CZ], [SX, ceil(CZ), 4.0], [-SX, ceil(CZ), 4.0]], [0, -1, 0], "#2b2420", "#2b2420", Lp, { seed: 3, col: "#2b2420" });
  for (const [x, nx, col, sd] of [[-SX, 1, "#4a3c34", 4], [SX, -1, "#382f2b", 5]]) {
    s += Wl([x, 0, -1.6], [x, 0, 0], [x, 2.51, 0], [x, 2.51, -1.6], [nx, 0, 0], col, sd) + Wl([x, bot(0), 0], [x, bot(CZ), CZ], [x, ceil(CZ), CZ], [x, ceil(0), 0], [nx, 0, 0], col, sd + 2) + Wl([x, TOPY, CZ], [x, TOPY, 4.0], [x, ceil(CZ), 4.0], [x, ceil(CZ), CZ], [nx, 0, 0], col, sd + 4);
    s += Wl([x, bot(0), 0], [x, bot(CZ), CZ], [x, bot(CZ) + 1.11, CZ], [x, bot(0) + 1.11, 0], [nx, 0, 0], "#2e1c14", sd + 6, { w: 3 }) + Wl([x, 0, -1.6], [x, 0, 0], [x, 1.11, 0], [x, 1.11, -1.6], [nx, 0, 0], "#2e1c14", sd + 7);
  }
  s += Wl([-SX, TOPY, 4.0], [SX, TOPY, 4.0], [SX, ceil(CZ), 4.0], [-SX, ceil(CZ), 4.0], [0, 0, -1], "#382f2b", 9) + F(K, [[-SX, 0, -1.6], [SX, 0, -1.6], [SX, 0, 0], [-SX, 0, 0]], [0, 1, 0], "#5a4030", "#5a4030", Lp, { seed: 10, col: "#4b352b" });
  // hand-worn dark patch (whole flight, shoulder height), soot fan, plaster life
  s += `<path d="${pth(P3(K, [[-SX + 0.002, bot(0) + 1.5, 0.1], [-SX + 0.002, bot(CZ) + 1.5, CZ], [-SX + 0.002, bot(CZ) + 1.75, CZ], [-SX + 0.002, bot(0) + 1.75, 0.1]]) || [[0, 0], [1, 0], [1, 1]])}Z" fill="#241a14" opacity="0.5"/>`;
  s += `<path d="${pth(P3(K, [[-SX + 0.01, ceil(1.6) - 0.002, 1.6], [-0.1, ceil(1.0) - 0.002, 0.9], [-0.1, ceil(2.2) - 0.002, 2.4]]) || [[0, 0], [1, 0], [1, 1]])}Z" fill="#14100d" opacity="0.5"/>`;
  s += plaster3(K, [SX - 0.01, 0.8, 0], [0, 0.66, 0.75], [0, 0.75, -0.66], 3.0, 1.5, 41, { cracks: 1, stains: 1, specks: 30 });
  // steps far -> near
  for (let i = NST - 1; i >= 0; i--) {
    const z0 = i * RUN, z1 = z0 + RUN, y0 = i * RISE, y1 = y0 + RISE;
    s += F(K, [[-SX, y0, z0], [SX, y0, z0], [SX, y1, z0], [-SX, y1, z0]], [0, 0, -1], "#3a281f", "#3a281f", Lp, { seed: 100 + i, col: "#3a281f", w: 2.6 });
    s += F(K, [[-SX, y1, z0], [SX, y1, z0], [SX, y1, z1], [-SX, y1, z1]], [0, 1, 0], "#5a4030", "#5a4030", Lp, { seed: 130 + i, col: "#5a4030", w: 2.6 });
    s += fillQ(K, [[-0.34, y0, z0], [0.34, y0, z0], [0.34, y1, z0], [-0.34, y1, z0]], "#5a2d26") + fillQ(K, [[-0.34, y1, z0], [0.34, y1, z0], [0.34, y1, z1 - 0.03], [-0.34, y1, z1 - 0.03]], "#6a3a2e");
    const wj = 0.03 * h2(i, 3); s += fillQ(K, [[-0.13 - wj, y0, z0], [0.12, y0, z0], [0.14 + wj, y1, z0], [-0.12, y1, z0]], "#4b352b") + fillQ(K, [[-0.12, y1, z0], [0.14 + wj, y1, z0], [0.1, y1, z1 - 0.03], [-0.14 - wj, y1, z1 - 0.03]], "#6a4a33");
    s += fillQ(K, [[-SX, y1 - 0.006, z0 - 0.002], [SX, y1 - 0.006, z0 - 0.002], [SX, y1 + 0.005, z0 + 0.04], [-SX, y1 + 0.005, z0 + 0.04]], "#8a6a4a") + line3(K, [-SX, y1, z0], [SX, y1, z0], { w: 3, seed: 160 + i });
    if (i === 2 && (o.rod ?? 1)) { s += rod(K, [[-0.30, y1 + 0.012, z0 + 0.2], [0.22, y1 + 0.016, z0 + 0.19]], 0.016, "#d9a94a", "#8d693a", { w: 2, seed: 170 }); const p = proj(K, [0.1, y1 + 0.02, z0 + 0.195]); if (p) s += glint(p[0], p[1], 14, "#fff0b7"); }
  }
  s += F(K, [[-SX, TOPY, CZ], [SX, TOPY, CZ], [SX, TOPY, 4.0], [-SX, TOPY, 4.0]], [0, 1, 0], "#5a4030", "#5a4030", Lp, { seed: 180, col: "#4b352b" });
  s += F(K, [[SX - 0.002, TOPY, 3.3], [SX - 0.002, TOPY, 3.9], [SX - 0.002, TOPY + 2.0, 3.9], [SX - 0.002, TOPY + 2.0, 3.3]], [-1, 0, 0], "#3a2a20", "#3a2a20", Lp, { seed: 181, col: "#33251c" });
  const mb = (o.bucket ?? 1) ? card(K, [0.12, TOPY, 3.55], 0.0009, () => propMopBucket()) : null; if (mb) s += mb.svg;
  // the gas lamp (same model as set E) + the pools it throws (r 1.0 on the left wall and the steps)
  if (o.lamp !== 0) {
    s += pool(K, [-SX + 0.004, 2.2, 1.6], [0, 0, 1], [0, 1, 0], 1.0, 1.0, "#d9a94a", 1.0 * v) + pool(K, [0, RISE / RUN * 1.6 + 0.25, 1.6], [1, 0, 0], vnorm([0, 0.66, 0.75]), 0.7, 1.6, "#d9a94a", 0.9 * v) + pool(K, [-SX + 0.004, 1.3, 2.4], [0, 0, 1], [0, 1, 0], 1.2, 1.2, "#bc873f", 0.5 * v) + pool(K, [0, 0.4, 0.2], [1, 0, 0], [0, 0, 1], 0.7, 1.2, "#bc873f", 0.4 * v) + pool(K, [SX - 0.004, 1.6, 0.8], [0, 0, 1], [0, 1, 0], 1.6, 1.4, "#bc873f", 0.4 * v);
    const lean = 11 + 6 * noise1(5, 6)(((t * 0.8) % 1)), lp = decal(K, [-SX + 0.003, 2.2, 1.6], [0, 0, 1], [0, -1, 0], 0.001, () => propGasLamp({ lean, flick: v }), { nr: [1, 0, 0] }); if (lp) s += lp.svg;
  }
  return s;
}
// ================================================================ the S60-S62 strip: E4 hand + glass (BUILD-PROMPTS 5 keys, 30 fps frames), then E5 the floor (glass lands, rolls 0.3 m, stops)
const KEY = (k, f) => { if (f <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (f <= k[i + 1][0]) { const u = (f - k[i][0]) / (k[i + 1][0] - k[i][0]); const a = k[i][1], b = k[i + 1][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return k[k.length - 1][1]; };
export const STRIP_DUR = 1.6 + 1.2;
// the glass after the cut: lands at u 0.18 s (tilt 38 -> 90), rolls ~0.3 m toward the hose over 0.85 s and stops (rocks out)
export function e5Pose(u) {
  const land = 0.18, ease = (x) => 1 - (1 - clamp(x)) ** 2, r = ease((u - land) / 0.85), f = clamp(u / land);
  const x = u < land ? lerp(781, 800, f) : lerp(800, 880, r), y = u < land ? lerp(1594, 1640, f * f) : lerp(1640, 1500, r), rot = u < land ? lerp(52, 90, f) : 90 + 5 * Math.sin(u * 6) * (1 - r);
  return { x, y, rot, k: u < land ? 1 : lerp(1, 0.85, r) };
}
export function handStrip(t) {
  if (t < 1.6) {
    const f = t * 30, push = KEY([[0, 0], [24, 0.009], [48, 0.022]], f);
    return e4Flat(t, { push, lean: KEY([[0, 11], [13, 17], [25, 13], [37, 20], [48, 14]], f), hand: { thumb: KEY([[0, 0], [18, 0], [28, 6], [34, 12], [48, 12]], f), glass: KEY([[0, [0, 0]], [25, [0, 0]], [30, [1, 3]], [35, [4, 18]], [42, [9, 66]], [48, [13, 124]]], f), tilt: KEY([[0, 12], [25, 12], [35, 24], [48, 38]], f) } });
  }
  return e4Flat(t, { hand: { thumb: 12, glass: [0, 0], tilt: 12 }, e5: e5Pose(t - 1.6) });
}

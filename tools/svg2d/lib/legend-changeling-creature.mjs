// The Changeling (Irish folklore): THE CREATURE (T4, 4 Dec 2026), prefix CC. Code-drawn SVG, no tracing, deterministic (hash seeds + t only).
// Target: Sol's sheet ref/changeling-1-sheet.jpg (key points measured on it at 1080x1920) + SOL-BUILD-PROMPTS.md 1-4; DESIGN-BRIEF.md A+B fills gaps.
// Every colour comes from LK.M (legend-changeling-look.mjs) after the board called LK.mood(threat); nothing here picks a hex except INK.
//
// USAGE   import * as CC from "./legend-changeling-creature.mjs";   CC.resetIds() once per svg (clip ids); LK.mood(...) FIRST.
// MODEL SPACE = Sol's sheet px at k 1, origin = the FACE CENTRE (sheet (537,195)). Head: eyes (+-57,-9), nose (0,22), mouth (0,67), chin (0,100),
//   ears (+-130,28), bonnet frill top (0,-183), bow knot (0,135). Body (seated): collar y105, sleeves (+-125,190), wrists (+-118,232), hand tips y~385,
//   gown widest +-245 at y495, hem y565-577. Standing: hips (+-48,470), legs 160 long (feet ~y630). Full body ~3.6 heads.
// CC.changeling(o) -> svg <g>. o (all optional):
//   x, y   screen px of the face centre (default 540,960) | k scale (1 = Sol's sheet seated figure; frame 0 = 1.82, the jig = 0.8)
//   pose   "sit_up" (default: Sol's sheet) | "lie" (cradle, hands resting) | "stand" (bowed legs; jig keys below) | "crawl" | "lunge_air" | "cower" | "limp"
//   face   "stare" (sheet big face: heavy lids, flat mouth) | "sleep" | "grin" | "cackle" | "jaw" | "cower" | "wide_eyes_flash"   jaw 0..1 (jaw face opening)
//   headTurn -1..1 (features slide, far ear shrinks) | headRot deg | eyeLook [dx,dy] -1..1 (pupils) | fingers "open"|"fist"|"fan" | fan 0..1 | porridge bool
//   pipes bool (tiny uilleann set: bag under the LEFT elbow = screen right, chanter 6 holes, 3 drones, 2 bone rings each) | bagScale (jig pump)
//   t seconds (idle life: breath, finger twitch; never blinks unless o.blink 0..1) | smoke 0..1 (colour drains hem-up to .5, then the body pulls into a grey
//   rope with the yellow eyes at its head toward o.smokeTo [x,y] model px (default [-420,260] = hearth left-down), bonnet drops last from .85)
//   light "fire" (lit from screen left, warm facet) | "moon" (lit from the right, rim) | "iron" (hard red patch on the cheek, o.ironSide -1|1)
//   jig keys (from CC.jig): liftL liftR toeL toeR hem (deg) | crawl/lunge keys: dx dy (model px) bodyRot | limp: armSwing deg | cackle: tip shake
//   flip -1 mirrors the figure | owner id for logArm/logHand (default "changeling")
// MOTIONS (local t seconds, 30 fps; return a partial o to spread into changeling(o)):
//   CC.jig(t) 12-frame heel-toe loop (Sol keys) | CC.crawl(t) 4-frame bursts then still | CC.lunge(t) jaw 0-5 f, arc 5-13 f | CC.limpBlink(t) snap 2 f,
//   hold 6 f, then limp in the cradle with a swinging arm | CC.cackle(t) head tips back, shoulders shake
// FAIRIES: CC.fairyFingers(o) {x (first = little finger root x), y (sill top), k, gap 41, lens [92,111,121,105], over [p0..p3] 0..1 (default 1), t, frost 1}
//   CC.fingersOver(t) -> over[] (little finger first at frames 0,4,8,12, 4-frame ease) | CC.fairyShadows(o) {x, y (base), h 620, bendY, t, n 3, gap 150}
//   CC.shadowHands(o) {x, y (bundle centre at u 1), k, u 0..1 lower (0 = lifted 420 px up), t, bundle true}
// CC.measure(o) -> key screen points { eyeL, eyeR, mouth, bow, tipL, tipR, bonnetTop, hem } for the compare overlay.
import * as LK from "./legend-changeling-look.mjs";
import { tr, ease } from "./legend.mjs";
import { logArm, logHand } from "./limbs.mjs";

const { M, hash, lerp, clamp, INK } = LK;
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const f1 = (v) => Math.round(v * 10) / 10;
const P2 = (p) => `${f1(p[0])},${f1(p[1])}`;
const sm = (pts, closed = true, ten = 0.5) => LK.smoothPath(pts, closed, ten);
const poly = (pts) => "M" + pts.map(P2).join("L") + "Z";
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, s) => [a[0] * s, a[1] * s];
const rot2 = (p, deg) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const sstep = (a, b, x) => ease(clamp((x - a) / (b - a || 1e-6), 0, 1));
let CID = 0;
export const resetIds = () => { CID = 0; };
const nid = () => "cc" + (CID++);
const ell = (c, rx, ry, N = 20, a0 = 0, a1 = 360) => Array.from({ length: N }, (_, i) => [c[0] + Math.cos((a0 + (a1 - a0) * i / N) * D2R) * rx, c[1] + Math.sin((a0 + (a1 - a0) * i / N) * D2R) * ry]);
const path = (d, fill, o = {}) => `<path d="${d}" fill="${fill}"${o.s ? ` stroke="${o.s}" stroke-width="${f1(o.w ?? 3)}" stroke-linejoin="round" stroke-linecap="round"` : ""}${o.op != null ? ` opacity="${f1(o.op * 100) / 100}"` : ""}/>`;
const line = (d, col, w, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op != null ? ` opacity="${op}"` : ""}/>`;
// one silhouette: the ink of every part first, then every fill (no inner seams: the simple-hand rule)
const sil = (ds, fill, iw) => ds.map((d) => line(d, INK, iw * 2)).join("") + ds.map((d) => path(d, fill)).join("");
const painted = (pts, fill, shade, side, off, iw, seed, extra = "", ten = 0.5) => LK.paint(pts, { id: nid(), fill, shade, side, off, ink: iw, seed, kd: 0.3, ten, cols: [shade], np: 2, pa: 0.18, extra });
const lightSide = (o) => (o.light === "moon" ? 1 : o.light === "iron" ? (o.ironSide ?? 1) : -1);

// ================================================================ HEAD (one skull, model px, origin = face centre)
const FRX = 112, FTOP = 100, FBOT = 100;
function faceOutline(jaw) { // round old face, jowls a touch wide, chin drops with the jaw
  return Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, s = Math.sin(a), c = Math.cos(a);
    return [c * FRX * (1 + 0.05 * Math.max(0, s) - 0.1 * jaw * Math.max(0, s) ** 3), s < 0 ? s * FTOP : s * FBOT * (1 + 0.62 * jaw)]; });
}
// bonnet frill: 11 scallops round the face from lower left (155 deg) over the top to lower right (25 deg), one eyelet each
const FR0 = 155, FR1 = 385, FC = [0, -5];
function frill(iw, op = {}) {
  const N = 11, base = [160, 163], peak = 21, inner = [139, 144], out = [], eyes = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < 8; j++) {
    const u = j / 8, a = (FR0 + (FR1 - FR0) * (i + u) / N) * D2R, r = peak * Math.sin(Math.PI * u) ** 0.7;
    out.push([FC[0] + Math.cos(a) * (base[0] + r), FC[1] + Math.sin(a) * (base[1] + r)]);
  }
  { const a = FR1 * D2R; out.push([FC[0] + Math.cos(a) * base[0], FC[1] + Math.sin(a) * base[1]]); }
  for (let i = 0; i <= 16; i++) { const a = (FR1 - (FR1 - FR0) * i / 16) * D2R; out.push([FC[0] + Math.cos(a) * inner[0], FC[1] + Math.sin(a) * inner[1]]); }
  for (let i = 0; i < N; i++) { const a = (FR0 + (FR1 - FR0) * (i + 0.5) / N) * D2R; eyes.push([FC[0] + Math.cos(a) * 168, FC[1] + Math.sin(a) * 172]); }
  let s = path(poly(out), M.lace, { s: INK, w: iw });
  s += `<path d="${poly(out)}" fill="${M.linenS}" opacity=".18" transform="translate(${f1(op.side * 6)} 3)" clip-path="url(#${op.clip})"/>`.replace(/ clip-path="url\(#undefined\)"/, "");
  eyes.forEach((p) => { s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.2" fill="${INK}"/>`; });
  return s;
}
function cap(iw, side) { // close linen cap: band with flower-and-dot lace between frill and face, a dotted stitch line
  const pts = ell(FC, 141, 146, 30);
  let ex = "";
  for (let i = 0; i <= 26; i++) { const a = (FR0 + 12 + (FR1 - FR0 - 24) * i / 26) * D2R; ex += `<circle cx="${f1(Math.cos(a) * 133)}" cy="${f1(-5 + Math.sin(a) * 138)}" r="1.9" fill="${INK}"/>`; }
  for (let i = 0; i < 7; i++) { const a = (205 + 130 * i / 6) * D2R, c = [Math.cos(a) * 120, -5 + Math.sin(a) * 124];
    if (i % 2 === 0) { for (let q = 0; q < 4; q++) { const b = q * 90 + 45; ex += `<circle cx="${f1(c[0] + Math.cos(b * D2R) * 6)}" cy="${f1(c[1] + Math.sin(b * D2R) * 6)}" r="4.4" fill="${INK}"/>`; } ex += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="1.6" fill="${M.lace}"/>`; }
    else ex += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="3" fill="${INK}"/>`; }
  return painted(pts, M.linen, M.linenS, side, 7, iw, 41, ex);
}
function ear(sx, iw, sc = 1) {
  const c = [sx * 130, 28], pts = ell(c, 22 * sc, 31, 14);
  return painted(pts, M.chSkin, M.chSkinS, -sx, 5, iw, 51 + sx) + line(`M${P2(add(c, [sx * 8 * sc, -16]))} Q${P2(add(c, [-sx * 10 * sc, -4]))} ${P2(add(c, [sx * 2 * sc, 16]))}`, M.chWrinkle, iw * 0.6, 0.8);
}
function bow(iw, dy = 0) {
  const k = [0, 135 + dy], L = (sx) => sm([k, add(k, [sx * 22, -16]), add(k, [sx * 46, -8]), add(k, [sx * 40, 10]), add(k, [sx * 14, 6])], true, 0.5);
  const T = (sx) => LK.taper([add(k, [sx * 2, 4]), add(k, [sx * 12, 40]), add(k, [sx * 20, 80])], 13, 10, 0, 3 + sx);
  return sil([T(-1), T(1), L(-1), L(1)], M.lace, iw * 0.7) + `<ellipse cx="0" cy="${f1(k[1])}" rx="9" ry="8" fill="${M.lace}" stroke="${INK}" stroke-width="${f1(iw * 0.7)}"/>`
    + line(`M${P2(add(k, [-12, 0]))} Q${P2(add(k, [-26, -6]))} ${P2(add(k, [-34, 2]))} M${P2(add(k, [12, 0]))} Q${P2(add(k, [26, -6]))} ${P2(add(k, [34, 2]))}`, M.linenS, iw * 0.45, 0.8);
}
function eye(c, st, o, iw, seed) {
  const { face } = o, look = o.eyeLook || [0, 0], id = nid(), W = st.w, Hh = st.h;
  if (st.closed) return line(`M${P2(add(c, [-W / 2, -2]))} Q${P2(add(c, [0, st.closed * 9]))} ${P2(add(c, [W / 2, -2]))}`, INK, iw * 0.8);
  if (st.slit) return line(`M${P2(add(c, [-W / 2, 3]))} Q${P2(add(c, [0, -9]))} ${P2(add(c, [W / 2, 3]))}`, INK, iw * 0.9) + line(`M${P2(add(c, [-W / 2 + 6, 1]))} Q${P2(add(c, [0, -5]))} ${P2(add(c, [W / 2 - 6, 1]))}`, M.chEye, iw * 0.5);
  const d = st.round ? `M${P2(add(c, [-W / 2, 0]))} A${f1(W / 2)},${f1(Hh / 2)} 0 1 1 ${P2(add(c, [W / 2, 0]))} A${f1(W / 2)},${f1(Hh / 2)} 0 1 1 ${P2(add(c, [-W / 2, 0]))}Z`
    : `M${P2(add(c, [-W / 2, 1]))} Q${P2(add(c, [-2, -Hh * 0.95]))} ${P2(add(c, [W / 2, -2]))} Q${P2(add(c, [2, Hh * 0.75]))} ${P2(add(c, [-W / 2, 1]))}Z`;
  const pc = add(c, [look[0] * W * 0.22, (st.round ? 0 : 1.5) + look[1] * Hh * 0.2]);
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + path(d, M.chEye) + `<g clip-path="url(#${id})">`;
  if (!st.round) s += path(`M${P2(add(c, [-W / 2 - 2, 2]))} Q${P2(add(c, [-2, -Hh * 1.05]))} ${P2(add(c, [W / 2 + 2, -1]))} L${P2(add(c, [W / 2 + 2, -Hh]))} L${P2(add(c, [-W / 2 - 2, -Hh]))}Z`, M.chLid, { op: 0.0 });
  s += `<ellipse cx="${f1(pc[0])}" cy="${f1(pc[1])}" rx="${f1(st.pr)}" ry="${f1(st.pr * (st.round ? 1 : 1.3))}" fill="${M.chPupil}"/>`;
  if (!st.round) s += line(`M${P2(add(c, [-W / 2, -Hh * 0.18]))} Q${P2(add(c, [0, -Hh * 0.6]))} ${P2(add(c, [W / 2, -Hh * 0.28]))}`, M.chLid, Hh * 0.55, 0.85);
  if (st.wet) s += `<circle cx="${f1(pc[0] - st.pr * 0.35)}" cy="${f1(pc[1] - st.pr * 0.4)}" r="${f1(st.pr * 0.3)}" fill="${M.lace}"/>`;
  s += `</g>` + line(d, INK, iw * 0.65);
  if (!st.round) s += line(`M${P2(add(c, [-W / 2 - 3, 1]))} Q${P2(add(c, [-2, -Hh * 0.95]))} ${P2(add(c, [W / 2 + 3, -2]))}`, INK, iw * 1.05);
  return s;
}
const EYES = { stare: { w: 62, h: 22, pr: 3.6 }, grin: { w: 62, h: 21, pr: 3.4 }, sleep: { w: 46, closed: 1 }, cackle: { w: 50, slit: 1 },
  jaw: { w: 34, h: 34, pr: 2.4, round: 1 }, cower: { w: 38, h: 38, pr: 9.5, round: 1, wet: 1 }, wide_eyes_flash: { w: 36, h: 36, pr: 2.4, round: 1 } };
function wrinkles(face, fx, iw) {
  const W = M.chWrinkle, w = iw * 0.55; let s = "";
  const nf = face === "sleep" ? 0 : face === "cower" ? 2 : 4;
  for (let i = 0; i < nf; i++) { const y = -84 + i * 11, hw = 46 - i * 4; s += line(`M${f1(fx - hw)},${f1(y + 2)} Q${f1(fx - hw / 2)},${f1(y - 4)} ${f1(fx)},${f1(y + 1)} T${f1(fx + hw)},${f1(y)}`, W, w, 0.85); }
  if (face === "sleep") return s + [-1, 1].map((sx) => line(`M${f1(fx + sx * 40)},${f1(5)} Q${f1(fx + sx * 57)},${f1(12)} ${f1(fx + sx * 74)},${f1(4)}`, W, w * 0.8, 0.5)).join("");
  for (const sx of [-1, 1]) {
    const ex = fx + sx * 57;
    if (face !== "cower") for (let j = 0; j < 3; j++) s += line(`M${f1(ex + sx * 34)},${f1(-14 + j * 8)} l${f1(sx * 13)},${f1(-5 + j * 5)}`, W, w, 0.85);       // crow's feet
    s += line(`M${f1(ex - sx * 20)},${f1(8)} Q${f1(ex)},${f1(17)} ${f1(ex + sx * 22)},${f1(7)}`, W, w, 0.8);                                                    // pouch
    s += line(`M${f1(ex - sx * 14)},${f1(16)} Q${f1(ex)},${f1(24)} ${f1(ex + sx * 16)},${f1(16)}`, W, w * 0.8, 0.55);
    if (face !== "jaw") s += line(`M${f1(fx + sx * 22)},${f1(30)} Q${f1(fx + sx * 38)},${f1(52)} ${f1(fx + sx * (face === "grin" ? 52 : 38))},${f1(face === "grin" ? 62 : 78)}`, W, w * 1.1, 0.9); // nose-to-mouth
    for (let j = 0; j < 4; j++) s += line(`M${f1(fx + sx * (62 + j * 7))},${f1(24 + j * 9)} q${f1(sx * 10)},${f1(8)} ${f1(sx * 6)},${f1(20)}`, W, w * 0.7, 0.55);   // cheek lines
  }
  if (face === "stare" || face === "cower") s += line(`M${f1(fx - 14)},${f1(88)} Q${f1(fx)},${f1(84)} ${f1(fx + 14)},${f1(88)}`, W, w * 0.8, 0.6);
  return s;
}
function nose(fx, iw) {
  return path(`M${f1(fx - 15)},${f1(29)} Q${f1(fx - 10)},${f1(10)} ${f1(fx)},${f1(9)} Q${f1(fx + 10)},${f1(10)} ${f1(fx + 15)},${f1(29)} Q${f1(fx)},${f1(36)} ${f1(fx - 15)},${f1(29)}Z`, M.chSkinS, { op: 0.45 })
    + line(`M${f1(fx - 15)},${f1(29)} Q${f1(fx)},${f1(36)} ${f1(fx + 15)},${f1(29)}`, M.chWrinkle, iw * 0.5, 0.8)
    + `<ellipse cx="${f1(fx - 6)}" cy="${f1(28)}" rx="2.6" ry="4" fill="${INK}"/><ellipse cx="${f1(fx + 6)}" cy="${f1(28)}" rx="2.6" ry="4" fill="${INK}"/>`;
}
function teethRow(x0, x1, y, n, w, h, dir, iw) { // blunt flat teeth, gaps between
  let s = ""; const pitch = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const cx = x0 + pitch * (i + 0.5); s += `<rect x="${f1(cx - w / 2)}" y="${f1(dir > 0 ? y : y - h)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(w * 0.3)}" fill="${M.chTeeth}" stroke="${INK}" stroke-width="${f1(iw * 0.3)}"/>`; }
  return s;
}
function mouth(face, fx, o, iw) {
  const jaw = o.jaw ?? (face === "jaw" ? 1 : 0), gr = o.grinUp ?? 0;
  if (face === "jaw" || jaw > 0.01) {
    const hw = lerp(18, 64, jaw), top = 44, h = lerp(8, 142, jaw), d = `M${f1(fx - hw)},${top} Q${f1(fx)},${top - 6} ${f1(fx + hw)},${top} Q${f1(fx + hw + 4)},${f1(top + h * 0.7)} ${f1(fx + hw * 0.7)},${f1(top + h)} Q${f1(fx)},${f1(top + h + 8)} ${f1(fx - hw * 0.7)},${f1(top + h)} Q${f1(fx - hw - 4)},${f1(top + h * 0.7)} ${f1(fx - hw)},${top}Z`;
    const id = nid();
    return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + path(d, M.chMouth) + `<g clip-path="url(#${id})">` + path(`M${f1(fx - hw)},${top} H${f1(fx + hw)} V${top + 6} H${f1(fx - hw)}Z`, M.chGum)
      + teethRow(fx - hw * 0.92, fx + hw * 0.92, top - 2, 9, hw * 0.15, lerp(4, 17, jaw), 1, iw) + teethRow(fx - hw * 0.66, fx + hw * 0.66, top + h + 3, 9, hw * 0.11, lerp(3, 14, jaw), -1, iw) + `</g>` + line(d, INK, iw);
  }
  if (face === "cackle") { const d = `M${f1(fx - 46)},50 Q${f1(fx)},44 ${f1(fx + 46)},50 Q${f1(fx + 40)},104 ${f1(fx)},106 Q${f1(fx - 40)},104 ${f1(fx - 46)},50Z`, id = nid();
    return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + path(d, M.chMouth) + `<g clip-path="url(#${id})">` + teethRow(fx - 40, fx + 40, 46, 6, 9, 12, 1, iw) + teethRow(fx - 30, fx + 30, 108, 5, 8, 10, -1, iw) + `</g>` + line(d, INK, iw); }
  if (face === "grin" || face === "wide_eyes_flash") return line(`M${f1(fx - 52)},${f1(54 - gr)} Q${f1(fx - 30)},${f1(76)} ${f1(fx)},${f1(77)} Q${f1(fx + 30)},${f1(76)} ${f1(fx + 52)},${f1(54 - gr)}`, INK, iw * 0.9)
    + line(`M${f1(fx - 30)},${f1(84)} Q${f1(fx)},${f1(90)} ${f1(fx + 30)},${f1(84)}`, M.chWrinkle, iw * 0.45, 0.6);
  if (face === "sleep") return line(`M${f1(fx - 18)},${f1(69)} Q${f1(fx)},${f1(66)} ${f1(fx + 18)},${f1(69)}`, INK, iw * 0.6);
  if (face === "cower") return line(`M${f1(fx - 16)},${f1(74)} Q${f1(fx)},${f1(62)} ${f1(fx + 16)},${f1(74)}`, INK, iw * 0.75);
  return line(`M${f1(fx - 27)},${f1(69)} Q${f1(fx)},${f1(62)} ${f1(fx + 27)},${f1(69)}`, INK, iw * 0.8) + line(`M${f1(fx - 17)},${f1(80)} Q${f1(fx)},${f1(77)} ${f1(fx + 17)},${f1(80)}`, M.chWrinkle, iw * 0.45, 0.6);
}
// the face only (skin, ears, features); bonnet + bow are separate so the smoke-out can drop them last
function face(o, iw) {
  const fc = o.face || "stare", turn = o.headTurn ?? 0, fx = turn * 14, side = lightSide(o), jaw = o.jaw ?? (fc === "jaw" ? 1 : 0), st = EYES[fc] || EYES.stare;
  let ex = "";
  if (o.light === "fire" || !o.light) ex += path(poly([[-130, -120], [-40, -120], [-62, 30], [-30, 140], [-130, 140]]), M.fireGlow, { op: 0.22 });
  if (o.light === "moon") ex += path(poly([[60, -120], [130, -120], [130, 140], [70, 140], [92, 20]]), M.moonRim, { op: 0.16 });
  if (o.light === "iron") { const sx = o.ironSide ?? 1; ex += path(poly([[sx * 60, -10], [sx * 105, -30], [sx * 112, 50], [sx * 70, 70]]), M.ironGlow, { op: 0.85 }); }
  if (fc === "cower") ex += path(poly([[78, 10], [104, -6], [110, 46], [86, 66], [70, 40]]), M.chCheek, { op: 0.9 });
  if (o.porridge) ex += path(sm(ell([fx - 18, 96 + jaw * 60], 16, 6, 8)), M.porridge, { op: 0.9 });
  let s = ear(-1, iw, turn > 0 ? 1 - turn * 0.4 : 1) + ear(1, iw, turn < 0 ? 1 + turn * 0.4 : 1);
  s += painted(faceOutline(jaw), M.chSkin, M.chSkinS, side, 24, iw, 61, ex);
  s += wrinkles(fc, fx, iw) + nose(fx, iw);
  const ey = -9 + (fc === "jaw" ? -10 * jaw : 0) + (fc === "cackle" ? -4 : 0), blink = o.blink ?? 0;
  for (const sx of [-1, 1]) s += eye([fx + sx * 57, ey], blink > 0.5 ? EYES.sleep : st, o, iw, sx);
  s += mouth(fc, fx, o, iw);
  return s;
}
function head(o, iw, parts = { back: 1, face: 1, front: 1 }) {
  const side = lightSide(o); let s = "";
  if (parts.back) s += frill(iw, { side }) + cap(iw, side);
  if (parts.face) s += face(o, iw);
  if (parts.front) s += bow(iw, (o.face === "jaw" ? 1 : 0) * 50 * (o.jaw ?? 1));
  return s;
}

// ================================================================ HANDS (thumb + 3 tapering lobes, one soft bend; one silhouette)
// wrist w (model px), ang deg (0 = fingers down, + = toward screen right... i.e. rotated clockwise), sx +-1 (thumb side), mode open|fist|fan, len wrist->tip
function hand(w, ang, sx, o, len = 152, iw = 5, lace = true, owner = "changeling", X = null) {
  const mode = o.fingers || "open", fan = o.fan ?? (mode === "fan" ? 1 : 0), curl = mode === "fist" ? 1 : (o.curl ?? 0), tw = o.t != null ? Math.sin(o.t * 2.1 + sx) * 2.5 : 0;
  const palmL = len * 0.37, fl = palmL * 1.7, R = (p) => add(w, rot2(p, ang)), parts = [];
  parts.push(sm([R([-21, 4]), R([-25, palmL * 0.6]), R([-22, palmL + 2]), R([22, palmL + 2]), R([25, palmL * 0.6]), R([21, 4])], true, 0.5));
  [-1, 0, 1].forEach((j, i) => {
    const a0 = -j * (8 + fan * 16) + (i === 1 ? tw : 0), base = [j * 16, palmL - 6], L = fl * (j === 0 ? 1 : 0.9), pts = [];
    for (let q = 0; q <= 4; q++) { const u = q / 4, prev = pts.length ? pts[pts.length - 1] : base;   // one soft bend from 30 % of the lobe (fist: rolls under)
      pts.push(q === 0 ? base : add(prev, rot2([0, L / 4], a0 + (curl * 150 + 12) * Math.max(0, u - 0.3) * (sx > 0 ? 1 : -1) * 0.9))); }
    parts.push(LK.taper(pts.map(R), 15, 10.5, 1.5, 70 + i));
  });
  { const tb = [sx * 22, palmL * 0.35], ta = sx * (40 + fan * 25) - curl * sx * 30, pts = [tb, add(tb, rot2([0, 22], -ta)), add(tb, rot2([0, 44], -ta * 0.8))];
    parts.push(LK.taper(pts.map(R), 16, 11, 1, 77)); }
  let s = sil(parts, M.chSkin, iw * 0.5);
  s += path(LK.taper([R([sx * -14, 10]), R([sx * -18, palmL]), R([sx * -10, palmL + fl * 0.6])], 9, 3, 2, 5), M.chSkinS, { op: 0.5 });
  if (lace) { const c = []; for (let i = 0; i <= 6; i++) c.push(R([-30 + i * 10, -4 + (i % 2) * -6])); s += path(sm([R([-30, -20]), R([30, -20]), R([31, -2]), ...c.reverse()], true, 0.3), M.lace, { s: INK, w: iw * 0.5 }); }
  const tip = R([0, palmL + fl * (1 - curl * 0.6)]);
  if (X) logHand({ owner: owner + (sx > 0 ? ".L" : ".R"), wrist: X(w), tip: X(tip), pose: mode === "fist" ? "grip" : "open", arm: true, big: true });
  return s;
}

// ================================================================ BODY
function gownPts(o, wide = 245, hemY = 566, top = 105) {
  const L = [[-42, top], [-96, top + 30], [-142, 250], [-196, 380], [-232, 480], [-wide, hemY - 20], [-wide + 4, hemY]];
  const pts = [...L]; const n = Math.round((2 * wide - 8) / 33), sw = o.hem ?? 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const u = j / 4, x = -wide + 4 + (2 * wide - 8) * (i + u) / n; pts.push([x + sw * (hemY - top) * 0.004 * 0, hemY + Math.sin(Math.PI * u) * 11]); }
  return pts.concat(L.slice().reverse().map(([x, y]) => [-x, y])).map(([x, y]) => (sw && y > 250 ? rot2([x, y - 105], sw * ((y - 250) / (hemY - 250))).map((v, i) => v + (i ? 105 : 0)) : [x, y]));
}
function gown(o, iw, side) {
  const pts = gownPts(o), hemY = 566; let ex = "";
  const lat = (y0, x0, x1, n) => { let s = ""; const pw = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * pw;
    s += line(`M${f1(a)},${y0} L${f1(a + pw)},${y0 + 44} M${f1(a + pw)},${y0} L${f1(a)},${y0 + 44} M${f1(a)},${y0 + 22} L${f1(a + pw / 2)},${y0} L${f1(a + pw)},${y0 + 22} L${f1(a + pw / 2)},${y0 + 44}Z`, M.chWrinkle, iw * 0.35, 0.75); }
    for (let i = 0; i <= n; i++) { const a = x0 + i * pw; s += `<circle cx="${f1(a)}" cy="${y0}" r="3.6" fill="${M.chWrinkle}"/><circle cx="${f1(a)}" cy="${y0 + 44}" r="3.6" fill="${M.chWrinkle}"/>`; }
    return s; };
  ex += lat(244, -96, 96, 6) + lat(336, -96, 96, 6) + lat(428, -165, 165, 10);
  for (let i = 0; i < 7; i++) { const x = -150 + i * 50 + hash(i) * 8; ex += line(`M${f1(x)},${f1(140 + hash(i + 3) * 40)} Q${f1(x * 1.05)},${f1(380)} ${f1(x * 1.22)},${f1(hemY - 30)}`, M.linenS, iw * 0.35, 0.5); }
  const n = 14; for (let i = 0; i < n; i++) ex += `<circle cx="${f1(-241 + 482 * (i + 0.5) / n)}" cy="${hemY - 6}" r="4.6" fill="${INK}"/>`;
  ex += line(`M-244,${hemY - 22} H244`, M.chWrinkle, iw * 0.3, 0.35);
  // the repair: red linen patch on the left side, eight dark stitch bars over its edges
  { const c = [-196, 410], pp = [[-34, -54], [30, -48], [34, 52], [-30, 56]].map((p) => add(c, rot2(p, -8)));
    ex += path(poly(pp), M.patchRed, { s: INK, w: iw * 0.4 });
    for (let i = 0; i < 8; i++) { const e = i < 4 ? [pp[1], pp[2]] : [pp[0], pp[1]], u = ((i % 4) + 0.5) / 4, p = add(e[0], mul(sub(e[1], e[0]), u)), nn = i < 4 ? [1, 0] : [0, 1];
      ex += line(`M${P2(add(p, mul(nn, -9)))} L${P2(add(p, mul(nn, 9)))}`, INK, iw * 0.45); } }
  if (o.porridge) ex += path(sm(ell([20, 205], 34, 13, 10)), M.porridge, { op: 0.92 }) + path(sm(ell([-40, 300], 18, 9, 8)), M.porridge, { op: 0.9 });
  // collar gathers + neckline frill
  ex += line(`M-40,108 Q0,124 40,108`, M.linenS, iw * 0.5, 0.7);
  for (let i = 0; i < 6; i++) ex += line(`M${-35 + i * 14},${115} l${(i - 2.5) * 3},${26}`, M.linenS, iw * 0.35, 0.6);
  return painted(pts, M.linen, M.linenS, side, 30, iw, 81, ex, 0.4);
}
function sleeve(c, sx, iw, side, rot = 0) {
  const pts = ell(c, 52, 48, 16).map((p) => add(c, rot2(sub(p, c), rot)));
  let ex = ""; for (let i = 0; i < 3; i++) ex += line(`M${P2(add(c, rot2([sx * (-20 + i * 16), -38], rot)))} Q${P2(add(c, rot2([sx * (-10 + i * 18), 0], rot)))} ${P2(add(c, rot2([sx * (-16 + i * 16), 36], rot)))}`, M.linenS, iw * 0.35, 0.6);
  return painted(pts, M.linen, M.linenS, side, 12, iw, 90 + sx, ex);
}
function forearm(a, b, iw) { return sil([LK.taper([a, b], 50, 38, 4, 9)], M.linen, iw * 0.5) + line(`M${P2(a)} L${P2(b)}`, M.linenS, iw * 0.3, 0.4); }
function leg(hip, lift, toe, sx, iw) { // short bowed leg, one head long, soft bootee
  const ft = [hip[0] + sx * 14, hip[1] + 160 - lift], knee = [hip[0] + sx * 30 + (lift ? sx * 26 : 0), hip[1] + 82 - lift * 0.6];
  const toeP = add(ft, rot2([sx * 40, 0], -sx * toe));
  return sil([LK.taper([hip, knee, ft], 50, 34, 6, 11 + sx)], M.chSkin, iw * 0.5) + sil([sm([add(ft, [-sx * 18, -14]), add(ft, [-sx * 20, 8]), add(toeP, [0, 8]), add(toeP, [sx * 6, -4]), add(ft, [sx * 10, -18])])], M.wicker, iw * 0.5)
    + [0, 1, 2].map((i) => `<circle cx="${f1(lerp(ft[0], toeP[0], 0.25 + i * 0.22))}" cy="${f1(lerp(ft[1], toeP[1], 0.25 + i * 0.22) - 3)}" r="2.2" fill="${M.wickerS}"/>`).join("");
}
// the tiny uilleann set: bag under the left elbow (screen right), 3 drones across the forearm, chanter 6 holes; pipe ~ Sol's jig figure
function pipes(iw, bagScale = 1) {
  const bc = [168, 236]; let s = "";
  const drones = [[[136, 196], [214, -104]], [[150, 214], [252, -26]], [[164, 232], [266, 54]]];
  drones.forEach(([a, b], i) => { s += sil([LK.taper([a, b], 15, 12, 0, 20 + i)], M.reed, iw * 0.5);
    for (const u of [0.55, 0.86]) { const p = add(a, mul(sub(b, a), u)); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="9.5" fill="${M.ring}" stroke="${INK}" stroke-width="${f1(iw * 0.4)}"/>`; }
    s += `<circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="11" fill="${M.ring}" stroke="${INK}" stroke-width="${f1(iw * 0.5)}"/>`; });
  s += `<g transform="translate(${bc[0]} ${bc[1]}) scale(${f1(bagScale * 100) / 100} 1) translate(${-bc[0]} ${-bc[1]})">` + painted(ell(bc, 82, 96, 18), M.bag, M.bag, 1, 0, iw * 0.9, 31,
    path(sm(ell([bc[0] + 30, bc[1] + 30], 60, 70, 12)), INK, { op: 0.18 })) + `</g>`;
  const ca = [12, 92], cb = [-80, 372]; s += sil([LK.taper([ca, cb], 20, 26, 0, 24)], M.reed, iw * 0.5) + sil([sm(ell(cb, 18, 12, 10))], M.ring, iw * 0.5);
  for (let i = 0; i < 6; i++) { const p = add(ca, mul(sub(cb, ca), 0.28 + i * 0.1)); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.6" fill="${INK}"/>`; }
  s += `<circle cx="${f1(ca[0])}" cy="${f1(ca[1])}" r="9" fill="${M.ring}" stroke="${INK}" stroke-width="${f1(iw * 0.4)}"/>`;
  return s;
}

// ================================================================ POSES -> arms, legs, transforms (model px)
function poseSpec(o) {
  const p = o.pose || "sit_up", br = (o.t ?? 0) * 0.55, breath = Math.sin(br * TAU) * 2;
  const S = { headAt: [0, 0], headRot: o.headRot ?? 0, bodyRot: 0, legs: false, breath, arms: [
    { sh: [-125, 190], wr: [-118, 232], ang: 6, sx: 1 }, { sh: [125, 190], wr: [118, 232], ang: -4, sx: -1 }] };
  if (p === "lie") { S.arms[0].wr = [-122, 236]; S.arms[0].ang = 12; S.arms[1].ang = -10; }
  if (p === "limp") { S.arms[1] = { sh: [125, 190], wr: [150, 238], ang: -18 + (o.armSwing ?? 0), sx: -1 }; S.arms[0].ang = 14; S.headRot = (o.headRot ?? 0) + 10; S.headAt = [8, 6]; }
  if (p === "cower") { S.arms = [{ sh: [-125, 190], fore: [-80, 200], wr: [-66, 178], ang: 170, sx: -1, front: 1 }, { sh: [125, 190], fore: [80, 200], wr: [66, 178], ang: -170, sx: 1, front: 1 }]; S.headAt = [0, 12]; }
  if (p === "stand") { S.legs = true; S.arms = o.pipes ? [{ sh: [-128, 196], fore: [-150, 280], wr: [-112, 300], ang: -95, sx: -1, fist: 1, front: 1 }, { sh: [128, 196], fore: [96, 214], wr: [44, 168], ang: 92, sx: 1, fist: 1, front: 1 }]
      : [{ sh: [-128, 196], wr: [-150, 250], ang: 20, sx: 1 }, { sh: [128, 196], wr: [150, 250], ang: -20, sx: -1 }]; }
  if (p === "crawl" || p === "lunge_air") { S.bodyRot = p === "crawl" ? 78 : 62; S.headAt = p === "crawl" ? [40, 120] : [30, 60];
    const reach = p === "crawl" ? [[60, 330], [190, 300]] : [[150, 180], [250, 150]], ph = o.armPhase ?? 0;
    S.arms = [{ sh: [-30, 200], wr: add(reach[0], [ph * 30, 0]), ang: p === "crawl" ? -70 : -95, sx: -1, front: 0, world: 1 }, { sh: [40, 200], wr: add(reach[1], [-ph * 30, 0]), ang: p === "crawl" ? -80 : -100, sx: 1, front: 1, world: 1 }]; }
  return S;
}

export function changeling(o = {}) {
  const k = o.k ?? 1, X0 = o.x ?? 540, Y0 = o.y ?? 960, fl = o.flip ?? 1, iw = o.iw ?? 5, side = lightSide(o), sp = poseSpec(o), sm1 = clamp(o.smoke ?? 0, 0, 1);
  const off = [o.dx ?? 0, o.dy ?? 0], tip = o.tip ?? 0, shake = o.shake ?? 0, owner = o.owner || "changeling";
  const X = (p) => [X0 + fl * (p[0] + off[0]) * k, Y0 + (p[1] + off[1]) * k];             // model -> screen (no body rotation)
  const NECK = [0, 105], bodyR = (p) => add(NECK, rot2(sub(p, NECK), sp.bodyRot));       // body-frame point after the body rotation
  const headC = add(sp.headAt, [0, -tip * 14 + sp.breath * 0.4]), hRot = sp.headRot - tip * 14 * fl;
  const hu = sm1 < 0.5 ? 0 : clamp((sm1 - 0.5) / 0.35, 0, 1);                              // body fade-out in phase B
  let body = "", front = "";
  // body group (rotated for crawl / lunge), breathing scale on the gown
  let g = "";
  if (sp.legs) { const hipY = 470; g += leg([-48, hipY], o.liftL ?? 0, o.toeL ?? 0, -1, iw) + leg([48, hipY], o.liftR ?? 0, o.toeR ?? 0, 1, iw); }
  g += `<g transform="translate(0 105) scale(${f1(1000 + sp.breath * 4) / 1000} ${f1(1000 + sp.breath * 5) / 1000}) translate(0 -105)">` + gown({ ...o, hem: o.hem ?? 0 }, iw, side) + `</g>`;
  // arms: sleeves in the body frame; forearms + hands in model space (hands are logged)
  const armSvg = sp.arms.map((a, i) => {
    const sh = a.world ? bodyR(a.sh) : a.sh, sx = fl * (i ? 1 : -1);
    let s = sleeve(sh, i ? 1 : -1, iw, side, a.world ? sp.bodyRot : 0);
    const elbow = a.fore ? a.fore : null;
    if (a.fore) s += forearm(add(sh, mul(sub(a.fore, sh), 0.55)), a.fore, iw) + forearm(a.fore, a.wr, iw);
    else if (a.world) s += forearm(add(sh, mul(sub(a.wr, sh), 0.3)), a.wr, iw);
    const fing = a.fist ? { ...o, fingers: "fist" } : o;
    s += hand(a.wr, a.ang, a.sx, fing, 152, iw, true, owner, X);
    logArm({ owner: owner + (i ? ".L" : ".R"), shoulder: X(sh), elbow: elbow ? X(elbow) : null, wrist: X(a.wr), k: 1, headH: 200 * k, headW: 230 * k, handLen: 152 * k, sleeveW: 100 * k, cuff: X(a.wr), glove: X(a.wr), midX: X(NECK)[0] });
    return { s, front: a.front };
  });
  const backArms = armSvg.filter((a) => !a.front).map((a) => a.s).join(""), frontArms = armSvg.filter((a) => a.front).map((a) => a.s).join("");
  body += `<g transform="rotate(${f1(sp.bodyRot)} ${NECK[0]} ${NECK[1]})">${g}</g>`;
  // shoulder shake (cackle) moves the arms and the gown together
  const shk = shake ? Math.sin((o.t ?? 0) * 40) * 3 * shake : 0;
  body = `<g transform="translate(0 ${f1(shk)})">${body}${backArms}${o.pipes && !(o.pose === "limp") ? pipes(iw, o.bagScale ?? 1) : ""}${frontArms}</g>`;
  // smoke phase A: the colour drains from the hem up (desaturate the body below a rising line)
  if (sm1 > 0) { const cut = lerp(600, -110, clamp(sm1 / 0.5, 0, 1)), id = nid();
    body += `<clipPath id="${id}"><rect x="-700" y="${f1(cut)}" width="1400" height="1400"/></clipPath><g clip-path="url(#${id})" style="mix-blend-mode:color"><g transform="rotate(${f1(sp.bodyRot)} 0 105)">${path(sm(gownPts(o), true, 0.4), M.chTeeth)}</g>${sp.arms.map((a) => path(sm(ell(a.world ? bodyR(a.sh) : a.sh, 60, 56, 12)), M.chTeeth) + path(sm(ell(a.wr, 50, 90, 12).map((p) => add(a.wr, rot2(sub(p, a.wr), a.ang)).map((v, j) => v + (j ? 70 : 0)))), M.chTeeth)).join("")}</g>`; }
  // head group
  const hg = (parts, extraY = 0) => `<g transform="translate(${f1(headC[0])} ${f1(headC[1] + extraY)}) rotate(${f1(hRot)})">${head(o, iw, parts)}</g>`;
  let fig = "";
  if (hu < 1) { fig += `<g opacity="${f1((1 - hu) * 100) / 100}">${body}${hg({ back: 1, face: 1, front: 0 })}${sm1 < 0.5 ? hg({ back: 0, face: 0, front: 1 }) : ""}</g>`;
    if (sm1 > 0.15) { const id = nid(), cut = lerp(600, -110, clamp(sm1 / 0.5, 0, 1)); fig += `<clipPath id="${id}"><rect x="-700" y="${f1(cut)}" width="1400" height="1400"/></clipPath>`; } }
  if (sm1 >= 0.5) { // phase B: the rope pulls out of the gown toward smokeTo, eyes at its head; bonnet + bow drop last
    const to = o.smokeTo || [-420, 260], u = clamp((sm1 - 0.5) / 0.5, 0, 1), headP = [lerp(headC[0], to[0], ease(u)), lerp(headC[1], to[1], ease(u)) - Math.sin(u * Math.PI) * 120];
    const pts = []; for (let i = 0; i <= 10; i++) { const v = i / 10; pts.push([lerp(headP[0], lerp(0, to[0], u), v) + Math.sin(v * 7 + (o.t ?? 0) * 3) * 22 * (1 - v), lerp(headP[1], lerp(380, to[1] + 80, u), v)]); }
    const drop = sm1 < 0.85 ? 0 : ease((sm1 - 0.85) / 0.15) * 330;
    fig += `<g transform="translate(${f1(headC[0])} ${f1(headC[1] + drop)}) rotate(${f1(hRot + drop * 0.04)})">${path(sm(ell([0, 0], 116, 104, 16)), M.linenS)}${head(o, iw, { back: 1, face: 0, front: 1 })}</g>`;
    fig += path(LK.taper(pts, 80 * (1 - u * 0.4), 150 * (1 - u), 20, 3), M.ironColdS, { op: 0.9 }) + path(LK.taper(pts, 46 * (1 - u * 0.4), 70 * (1 - u), 10, 4), M.chTeeth, { op: 0.9 })
      + path(LK.taper(pts.slice(0, 6), 18, 4, 0, 5), M.frostG, { op: 0.6 });
    for (const sx of [-1, 1]) fig += `<ellipse cx="${f1(headP[0] + sx * 22)}" cy="${f1(headP[1])}" rx="15" ry="6" fill="${M.chEye}"/><circle cx="${f1(headP[0] + sx * 22)}" cy="${f1(headP[1] + 1)}" r="2.6" fill="${M.chPupil}"/>`;
  } 
  // a front bow over the gown collar (phase A or no smoke)
  const tf = `translate(${f1(X0 + fl * off[0] * k)} ${f1(Y0 + off[1] * k)}) scale(${f1(fl * k * 1000) / 1000} ${f1(k * 1000) / 1000})`;
  return `<g transform="${tf}">${fig}</g>`;
}

// head study (Sol's face row): bonnet + face + bow, cower adds the two raised hands; o as changeling(o)
export function head1(o = {}) {
  const k = o.k ?? 1, iw = o.iw ?? 5, tip = o.tip ?? (o.face === "cackle" ? 1 : 0);
  let s = `<g transform="rotate(${f1(-tip * 12)} 0 60)">${head(o, iw)}</g>`;
  if (o.face === "cower") for (const sx of [-1, 1]) s += hand([sx * 70, 178], sx * 172, sx, { ...o, fingers: "open", curl: 0.25 }, 140, iw, true, o.owner || "changeling", null);
  return `<g transform="translate(${f1(o.x ?? 540)} ${f1(o.y ?? 960)}) scale(${f1(k * 1000) / 1000})">${s}</g>`;
}
// hand study: wrist at (x,y) screen, ang deg (0 = fingers down, 180 = up, 210 = up-right), fingers open|fist|fan, curl 0..1, k
export function handStudy(o = {}) {
  const k = o.k ?? 1;
  return `<g transform="translate(${f1(o.x ?? 540)} ${f1(o.y ?? 960)}) scale(${f1(k * 1000) / 1000})">${hand([0, 0], o.ang ?? 180, o.sx ?? 1, o, o.len ?? 152, o.iw ?? 5, true, o.owner || "study", null)}</g>`;
}

// ================================================================ MOTIONS (local t seconds, 30 fps)
const fr = (t) => t * 30;
export function jig(t) { // Sol: 12-frame heel-toe loop, hem swing, bag pump; head, bow and grin steady
  const f = fr(t) % 12, fT = (keys) => tr(keys, f);
  return { pose: "stand", face: "grin", pipes: true, liftL: fT([[0, 0], [3, 28], [6, 0], [9, 0], [12, 0]]), liftR: fT([[0, 0], [3, 0], [6, 0], [9, 32], [12, 0]]),
    toeL: fT([[0, -12], [3, 18], [6, -8], [9, 9], [12, -12]]), toeR: tr([[0, -12], [3, 18], [6, -8], [9, 9], [12, -12]], (f + 6) % 12),
    hem: fT([[0, 0], [2, -7], [5, 3], [8, 8], [11, -4], [12, 0]]), bagScale: fT([[0, 1], [3, 0.92], [6, 1], [9, 0.92], [12, 1]]) };
}
export function crawl(t) { // bursts of 4 frames, then dead still 4; Sol's iron keys for the first 12 frames, then continues; head level
  const f = fr(t), cyc = Math.floor(f / 8), ph = f % 8, step = 37;
  const dx = -71 + cyc * step + (ph < 4 ? ease(ph / 4) * step : step);
  return { pose: "crawl", face: "jaw", jaw: 1, fingers: "fan", fan: 1, dx, armPhase: ph < 4 ? Math.sin(ph / 4 * Math.PI) * (cyc % 2 ? 1 : -1) : 0 };
}
export function lunge(t) { // jaw drops first (0-5 f), no wind-up, then one arc hands first (5-13 f), fingers fan 5-8
  const f = fr(t), jaw = tr([[0, 0], [5, 1]], f);
  if (f < 5) return { pose: "sit_up", face: "jaw", jaw, fingers: "open" };
  const dx = tr([[5, 0], [9, 82], [13, 206]], f), dy = tr([[5, 0], [9, -86], [13, 72]], f);
  return { pose: "lunge_air", face: "jaw", jaw: 1, fingers: "fan", fan: tr([[5, 0], [8, 1]], f), dx, dy, hem: tr([[5, 0], [7, 0], [11, -10], [13, -6]], f) };
}
export function limpBlink(t) { // head snaps to the door in 2 frames, holds 6, then CUT: limp in the cradle, one arm hanging and still swinging, pipes gone
  const f = fr(t);
  if (f < 8) return { pose: "stand", face: "grin", pipes: true, headTurn: tr([[0, 0], [2, 1]], f), eyeLook: [tr([[0, 0], [2, 1]], f), 0] };
  const u = (f - 8) / 30;
  return { pose: "limp", face: "sleep", pipes: false, armSwing: 26 * Math.exp(-u * 1.6) * Math.cos(u * 7) };
}
export function cackle(t) { // head tips back, shoulders shake
  return { face: "cackle", tip: tr([[0, 0], [0.2, 1], [100, 1]], t), shake: 1 };
}

// ================================================================ FAIRIES
export function fingersOver(t) { const f = fr(t); return [0, 4, 8, 12].map((s) => sstep(s, s + 4, f)); }
export function fairyFingers(o = {}) {
  const k = o.k ?? 1, x = o.x ?? 773, y = o.y ?? 510, gap = o.gap ?? 41.3, lens = o.lens || [92, 111, 121, 105], over = o.over || [1, 1, 1, 1], t = o.t ?? 0;
  let s = "", frost = "";
  lens.forEach((L0, i) => {
    const p = clamp(over[i], 0, 1); if (p <= 0) return;
    const sway = Math.sin(t * 1.1 + i * 1.3) * 1.5, L = L0 * k, rx = x + i * gap * k, w0 = (15 + i % 2 * 2 + (i === 2 ? 2 : 0)) * k;
    const pts = []; // root behind the sill, rises 22 px, then 3 soft bends hanging down over the edge
    const P = [[0, 8], [3, -14], [12, -22], [20, -6], [19, 0.35 * L], [24, 0.62 * L + sway], [21, 0.9 * L + sway]];
    const n = Math.max(2, Math.round(P.length * p)); for (let j = 0; j < n; j++) pts.push([rx + P[j][0] * k * (j > 3 ? 1 : 1), y + (j > 3 ? P[j][1] * Math.min(1, p * 1.3) : P[j][1] * k)]);
    const d = LK.taper(pts, w0, w0 * 0.62, 1, 90 + i);
    s += line(d, INK, 3.4 * k) + path(d, M.chTeeth) + path(LK.taper(pts.map((q) => [q[0] + 3 * k, q[1]]), w0 * 0.45, w0 * 0.25, 0, 95 + i), M.ironColdS, { op: 0.55 })
      + path(LK.taper(pts.slice(0, 4).map((q) => [q[0] - w0 * 0.3, q[1] - 1]), w0 * 0.25, w0 * 0.2, 0, 99 + i), M.moonRim, { op: 0.85 });
    if (o.frost !== 0) frost += line(`M${f1(rx - 16 * k)},${f1(y - 1)} H${f1(rx - 6 * k)} M${f1(rx + 26 * k)},${f1(y - 1)} H${f1(rx + 36 * k)}`, M.frost, 2 * k, f1(p) );
  });
  return `<g>${frost}${s}</g>`;
}
function shadowFig(x, y, h, bendY, sway, seed) {
  const W = h * 0.075, pts = [[-W * 0.5, 0], [-W * 0.65, -h * 0.45], [-W * 1.05, -h * 0.47], [-W * 1.0, -h * 0.72], [-W * 0.55, -h * 0.76], [-W * 0.18, -h * 0.84],
    [-W * 0.42, -h * 0.9], [0, -h], [W * 0.42, -h * 0.9], [W * 0.18, -h * 0.84], [W * 0.55, -h * 0.76], [W * 1.0, -h * 0.72], [W * 1.05, -h * 0.47], [W * 0.65, -h * 0.45], [W * 0.5, 0]];
  return pts.map(([px, py]) => { let q = rot2([px, py], sway), Y = y + q[1], X2 = x + q[0];
    if (bendY != null && Y < bendY) { const over = bendY - Y; Y = bendY - over * 0.35; X2 += over * 0.9; } return [X2, Y]; });
}
export function fairyShadows(o = {}) {
  const n = o.n ?? 3, x = o.x ?? 300, y = o.y ?? 1300, h = o.h ?? 620, gap = o.gap ?? 150, t = o.t ?? 0; let s = "";
  for (let i = 0; i < n; i++) {
    const sway = Math.sin(t * 0.45 * TAU * 0.5 + hash(i * 7 + 3) * TAU) * 2.2, xi = x + i * gap, hi = h * (0.94 + 0.1 * hash(i * 5 + 1));
    const outer = shadowFig(xi, y, hi * 1.02, o.bendY, sway, i), inner = shadowFig(xi, y, hi, o.bendY, sway, i).map((p, j) => [p[0] + (p[0] - xi) * -0.18, p[1] + 4]);
    s += path(sm(outer, true, 0.35), M.wallS, { op: 0.9 }) + path(sm(inner, true, 0.35), M.vig, { op: 0.95 });
  }
  return `<g>${s}</g>`;
}
export function shadowHands(o = {}) {
  const k = o.k ?? 1, u = ease(clamp(o.u ?? 1, 0, 1)), x = o.x ?? 540, y = (o.y ?? 900) - (1 - u) * 420 * k, t = o.t ?? 0; let s = "";
  for (const sx of [-1, 1]) {
    const wr = [x + sx * 95 * k, y - 40 * k], sh = [x + sx * 170 * k, y - 900 * k];
    s += path(LK.taper([sh, [lerp(sh[0], wr[0], 0.5) + sx * 30 * k, lerp(sh[1], wr[1], 0.5)], wr], 46 * k, 30 * k, 0, 7 + sx), M.vig, { op: 0.95 });
    for (let j = 0; j < 4; j++) { const a = sx * (-20 + j * 16) + Math.sin(t * 0.8 + j) * 2, b = rot2([0, 120 * k], a), c = add(wr, b);
      s += path(LK.taper([wr, add(wr, mul(b, 0.5)), add(c, [-sx * 18 * k, 10 * k])], 14 * k, 8 * k, 0, 20 + j), M.vig, { op: 0.95 }); }
  }
  if (o.bundle !== false) s += path(sm(ell([x, y + 30 * k], 110 * k, 70 * k, 14)), M.wallS, { op: 0.95 }) + path(sm(ell([x - 40 * k, y + 12 * k], 34 * k, 32 * k, 10)), M.vig, { op: 0.6 });
  return `<g>${s}</g>`;
}

// ================================================================ MEASURE (key points, screen px) for the compare overlay
export function measure(o = {}) {
  const k = o.k ?? 1, X0 = o.x ?? 540, Y0 = o.y ?? 960, X = (p) => [f1(X0 + p[0] * k), f1(Y0 + p[1] * k)];
  return { eyeL: X([-57, -9]), eyeR: X([57, -9]), mouth: X([0, 67]), bow: X([0, 135]), bonnetTop: X([0, -188]), hem: X([0, 577]), tipL: X([-118 + 10, 232 + 150]), tipR: X([118 - 10, 232 + 150]) };
}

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
// 4 Dec Fable fix (13-16): ears +-118, eyes +-55 (heavy straight lid, round pupil), nose = two slits, grin = thin flat line; frill + cap band stop at the ears; seated gown 460 wide, sleeves = teardrop puffs,
//   hands 125 long (hand len scales every part); jig (pose stand): knee-length gown (hem y 420), legs + shoes, dancer's left leg = screen RIGHT (liftL), both fists on a cream chanter, bag in front;
//   crawl = SIDE view (ground y 452, head right at (40,110)); jaw face = arch mouth 7 + 7 teeth, chin drops x1.3. (Look-module colour stops for iron-light skin and cream teeth: see report.)
// MOTIONS (local t seconds, 30 fps; return a partial o to spread into changeling(o)):
//   CC.jig(t) 12-frame heel-toe loop (Sol keys) | CC.crawl(t) 4-frame bursts then still | CC.lunge(t) jaw 0-5 f, arc 5-13 f | CC.limpBlink(t) snap 2 f,
//   hold 6 f, then limp in the cradle with a swinging arm | CC.cackle(t) head tips back, shoulders shake
// FAIRIES: CC.fairyFingers(o) {x (first = little finger root x), y (sill top), k, gap 41, lens [92,111,121,105], over [p0..p3] 0..1 (default 1), t, frost 1}
//   CC.fingersOver(t) -> over[] (little finger first at frames 0,4,8,12, 4-frame ease) | CC.fairyShadows(o) {x, y (base), h 620, bendY, t, n 3, gap 150}
//   CC.shadowHands(o) {x, y (bundle centre at u 1), k, u 0..1 lower (0 = lifted 420 px up), t, bundle true}
// 4 Dec M-CC additions (SHOT-SPEC MISSING M1-M4, decision D1):
//   M1 face "scream" (shot 12): the cackle D mouth 100 wide x 68 high (0.35 head), NO teeth (gum + tongue only), eyes squeezed shut (two down-bowed creases), threat-0 grey skin.
//      o.flush 0..1 = M.chCheek on both cheeks at that opacity (any face; shot 12 passes 0.35) | o.fists "up" (sit_up/lie): both fists up at ear height outside the frill, beating DOWN 3x per
//      second from o.t (fast down stroke 46 model px, slower return), forearms follow; o.fistBeat 0..1 scales the stroke (default 1; 0 = fists held up still)
//   M2 o.talk 0..1 (faces "grin" + "cackle"): the mouth opens on a syllable: grin = thin line opens to 0.25 head (48 model px) at 1, cackle = D mouth from a slit (8) at 0 to its full 56 at 1; lips stay
//      grey (skin shade), small teeth, tongue. talk undefined = the old mouths unchanged. Feed it from the word times: talk = env(t - wordStart) (0 -> 1 -> 0).
//   M3 o.droneTip true (pose limp, pipes false; shot 19b): ONE drone tip, dark wood M.woodS + 2 bone rings, 27 model px long (40 px at k 1.5), poking up out of the blanket edge by the changeling's RIGHT
//      hand (screen left); the lower end is square: the blanket must be drawn over it. o.droneAt [x,y] model px of its base (default [-150,398]) | o.droneDeg lean from vertical (default -20 = up-left)
//   M4 CC.fairyReach({ from:[x,y], to:[x,y], k, ext 0..1, curl 0..1, t, curlSide 1|-1 }) -> svg <g>: ONE long grey forearm + hand (palm + 4 fingers 1.6x human length 135-166 px at k 1, no thumb, no nails,
//      flat, the fairy grey of fairyFingers). from = FINGERTIP position at ext 0 (put it OFF the frame edge), to = fingertip at ext 1 (open hand); ext slides along from->to; the forearm runs
//      back along the line 1400 px so it always leaves the frame; curl 0..1 snaps the 4 fingers shut toward curlSide (default +90 deg of the from->to direction, i.e. clockwise on screen); t = sway.
//   D1 CC.bonnetOnFloor(x, y, k, { rot deg, flip, shadow }) -> svg <g>: the bonnet lying flat on the hearth floor (shot 30), viewed from above-front: frill + cap squashed to 0.42, ties out, soft shadow.
//      (x,y) = the centre of the bonnet on the floor, k 1 = 330 px wide. Smoke (shot 29) already drops the bonnet last from smoke .85; o.bonnetDrop (model px, default 330) sets how far it falls
//      so the board can drop it to the floor and then cut to bonnetOnFloor at the same spot.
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
const unit2 = (a) => { const m = Math.hypot(a[0], a[1]) || 1; return [a[0] / m, a[1] / m]; };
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
const FRX = 104, FTOP = 97, FBOT = 97, JDROP = 0.65;   // frame-0 head 207 x 194 model px (310 x 290 at k 1.5): wider than tall, flat chin; the jaw face drops the chin (head 1.3x taller)
function faceOutline(jaw) { // round old face, flat chin (squarer lower half), jowls a touch wide, chin drops with the jaw
  return Array.from({ length: 32 }, (_, i) => { const a = i / 32 * TAU, s = Math.sin(a), c = Math.cos(a), n = s < 0 ? 2 : 2.5, sp = Math.abs(s) ** (2 / n) * Math.sign(s), cp = Math.abs(c) ** (2 / n) * Math.sign(c);
    return [cp * FRX * (1 + 0.04 * Math.max(0, s) - 0.1 * jaw * Math.max(0, s) ** 3), sp < 0 ? sp * FTOP : sp * FBOT * (1 + JDROP * jaw)]; });
}
// bonnet frill: 11 scallops (about 52 model px = 75 px at k 1.5) from the left ear (168 deg) over the top to the right ear (12 deg), one eyelet each
const FR0 = 168, FR1 = 372, FC = [0, -5];   // the frill and the cap band stop at the ears (ear level y 28): jaw and chin are free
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
function cap(iw, side) { // linen cap band from ear to ear over the top (NOT under the chin): 5 five-petal flowers, dots, a dotted stitch line
  const A = (a, rx, ry) => [FC[0] + Math.cos(a * D2R) * rx, FC[1] + Math.sin(a * D2R) * ry], pts = [];
  for (let i = 0; i <= 26; i++) pts.push(A(FR0 + (FR1 - FR0) * i / 26, 141, 146));
  for (let i = 0; i <= 12; i++) pts.push(A(FR1 - (FR1 - FR0) * i / 12, 100, 98));
  let ex = "";
  for (let i = 0; i <= 24; i++) { const c = A(FR0 + 8 + (FR1 - FR0 - 16) * i / 24, 133, 138); ex += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="1.9" fill="${INK}"/>`; }
  for (let i = 0; i < 5; i++) { const c = A(188 + 41 * i, 118, 122);
    for (let q = 0; q < 5; q++) { const b = (q * 72 - 90) * D2R; ex += `<circle cx="${f1(c[0] + Math.cos(b) * 6.2)}" cy="${f1(c[1] + Math.sin(b) * 6.2)}" r="4.1" fill="${INK}"/>`; }
    ex += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="1.8" fill="${M.lace}"/>`;
    if (i < 4) { const d = A(188 + 41 * i + 20.5, 118, 122); ex += `<circle cx="${f1(d[0])}" cy="${f1(d[1])}" r="2.6" fill="${INK}"/>`; } }
  return painted(pts, M.linen, M.linenS, side, 7, iw, 41, ex);
}
function ear(sx, iw, sc = 1) {
  const c = [sx * 118, 28], pts = ell(c, 18 * sc, 24, 14);   // 47 px tall at k 1.5, eye-to-mouth level, drawn over the frill
  return painted(pts, M.chSkin, M.chSkinS, -sx, 5, iw, 51 + sx) + line(`M${P2(add(c, [sx * 6 * sc, -13]))} Q${P2(add(c, [-sx * 9 * sc, -3]))} ${P2(add(c, [sx * 2 * sc, 13]))}`, M.chWrinkle, iw * 0.6, 0.8);
}
function bow(iw, dy = 0) {
  const k = [0, 135 + dy], L = (sx) => sm([k, add(k, [sx * 22, -16]), add(k, [sx * 46, -8]), add(k, [sx * 40, 10]), add(k, [sx * 14, 6])], true, 0.5);
  const T = (sx) => LK.taper([add(k, [sx * 2, 4]), add(k, [sx * 12, 40]), add(k, [sx * 20, 80])], 13, 10, 0, 3 + sx);
  return sil([T(-1), T(1), L(-1), L(1)], M.lace, iw * 0.7) + `<ellipse cx="0" cy="${f1(k[1])}" rx="9" ry="8" fill="${M.lace}" stroke="${INK}" stroke-width="${f1(iw * 0.7)}"/>`
    + line(`M${P2(add(k, [-12, 0]))} Q${P2(add(k, [-26, -6]))} ${P2(add(k, [-34, 2]))} M${P2(add(k, [12, 0]))} Q${P2(add(k, [26, -6]))} ${P2(add(k, [34, 2]))}`, M.linenS, iw * 0.45, 0.8);
}
function eye(c, st, o, iw, seed) {
  const look = o.eyeLook || [0, 0], id = nid(), W = st.w, Hh = st.h;
  if (st.squeeze) { // M1: eyes squeezed shut: a deep down-bowed crease, a second one above it, two short lines fanning to the temple
    const sx = seed;
    return line(`M${P2(add(c, [-W / 2, -5]))} Q${P2(add(c, [0, 15]))} ${P2(add(c, [W / 2, -5]))}`, INK, iw * 1.15) + line(`M${P2(add(c, [-W / 2 + 6, -15]))} Q${P2(add(c, [0, 1]))} ${P2(add(c, [W / 2 - 6, -15]))}`, M.chWrinkle, iw * 0.7, 0.9)
      + line(`M${P2(add(c, [sx * (W / 2 + 4), -6]))} l${f1(sx * 10)},-7 M${P2(add(c, [sx * (W / 2 + 3), 0]))} l${f1(sx * 11)},1`, M.chWrinkle, iw * 0.55, 0.85);
  }
  if (st.closed) return line(`M${P2(add(c, [-W / 2, -2]))} Q${P2(add(c, [0, st.closed * 9]))} ${P2(add(c, [W / 2, -2]))}`, INK, iw * 0.8);
  if (st.slit) return line(`M${P2(add(c, [-W / 2, 3]))} Q${P2(add(c, [0, -9]))} ${P2(add(c, [W / 2, 3]))}`, INK, iw * 0.9) + line(`M${P2(add(c, [-W / 2 + 6, 1]))} Q${P2(add(c, [0, -5]))} ${P2(add(c, [W / 2 - 6, 1]))}`, M.chEye, iw * 0.5);
  if (st.lid) { // Sol's heavy-lidded almond: straight upper lid (7 px at k 1.5) cutting the top third, ALL the visible eye yellow, ROUND pupil tucked under the lid toward the nose
    const O = add(c, [seed * W / 2, -3]), I = add(c, [-seed * W / 2, 2.5]), d = `M${P2(O)} L${P2(I)} Q${P2(add(c, [-seed * 2, Hh * 1.9]))} ${P2(O)}Z`;
    const pc = add(c, [-seed * W * 0.17 + look[0] * W * 0.1, 3.6 + look[1] * 3]);
    return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + path(d, M.chEye) + `<g clip-path="url(#${id})"><circle cx="${f1(pc[0])}" cy="${f1(pc[1])}" r="${st.pr}" fill="${M.chPupil}"/></g>`
      + line(d, INK, iw * 0.55) + line(`M${P2(add(O, [seed * 3, -0.6]))} L${P2(add(I, [-seed * 2, 0.4]))}`, INK, iw * 0.95);
  }
  const d = st.round ? `M${P2(add(c, [-W / 2, 0]))} A${f1(W / 2)},${f1(Hh / 2)} 0 1 1 ${P2(add(c, [W / 2, 0]))} A${f1(W / 2)},${f1(Hh / 2)} 0 1 1 ${P2(add(c, [-W / 2, 0]))}Z`
    : `M${P2(add(c, [-W / 2, 1]))} Q${P2(add(c, [-2, -Hh * 0.95]))} ${P2(add(c, [W / 2, -2]))} Q${P2(add(c, [2, Hh * 0.75]))} ${P2(add(c, [-W / 2, 1]))}Z`;
  const pc = add(c, [look[0] * W * 0.22, (st.round ? 0 : 1.5) + look[1] * Hh * 0.2]);
  let s = (st.socket ? path(sm(ell(c, W * 0.72, Hh * 0.7, 14)), M.chWrinkle, { op: 0.4 }) : "") + `<clipPath id="${id}"><path d="${d}"/></clipPath>` + path(d, M.chEye) + `<g clip-path="url(#${id})">`;
  s += `<ellipse cx="${f1(pc[0])}" cy="${f1(pc[1])}" rx="${f1(st.pr)}" ry="${f1(st.pr * (st.round ? 1 : 1.3))}" fill="${M.chPupil}"/>`;
  if (!st.round) s += line(`M${P2(add(c, [-W / 2, -Hh * 0.18]))} Q${P2(add(c, [0, -Hh * 0.6]))} ${P2(add(c, [W / 2, -Hh * 0.28]))}`, M.chLid, Hh * 0.55, 0.85);
  if (st.wet) s += `<circle cx="${f1(pc[0] - st.pr * 0.35)}" cy="${f1(pc[1] - st.pr * 0.4)}" r="${f1(st.pr * 0.3)}" fill="${M.lace}"/>`;
  s += `</g>` + line(d, INK, iw * (st.socket ? 1.0 : 0.65));
  if (!st.round) s += line(`M${P2(add(c, [-W / 2 - 3, 1]))} Q${P2(add(c, [-2, -Hh * 0.95]))} ${P2(add(c, [W / 2 + 3, -2]))}`, INK, iw * 1.05);
  return s;
}
const EYES = { scream: { w: 58, squeeze: 1 }, stare: { w: 63, h: 16, pr: 5.3, lid: 1 }, grin: { w: 63, h: 16, pr: 5.3, lid: 1 }, sleep: { w: 46, closed: 1 }, cackle: { w: 50, slit: 1 },
  jaw: { w: 36, h: 36, pr: 3.4, round: 1, socket: 1 }, cower: { w: 38, h: 38, pr: 9.5, round: 1, wet: 1 }, wide_eyes_flash: { w: 36, h: 36, pr: 2.4, round: 1 } };
const EYE_DX = 55;   // eye centres +-55: inner corners 47 model px = 70 px apart at k 1.5
function wrinkles(face, fx, iw, jaw = 0) {
  const W = M.chWrinkle, w = iw * 0.55; let s = "";
  if (face === "grin") { // Sol frame 0: 4 forehead lines (the lowest dips between the eyes), a pouch under each eye, 4 curved cheek lines from the nostril to the chin
    for (let i = 0; i < 4; i++) { const y = -80 + i * 11, hw = [38, 44, 46, 40][i];
      s += i === 3 ? line(`M${f1(fx - hw)},${f1(y - 2)} Q${f1(fx - hw / 2)},${f1(y - 6)} ${f1(fx)},${f1(y + 6)} Q${f1(fx + hw / 2)},${f1(y - 6)} ${f1(fx + hw)},${f1(y - 2)}`, W, w, 0.85)
        : line(`M${f1(fx - hw)},${f1(y + 2)} Q${f1(fx - hw / 2)},${f1(y - 4)} ${f1(fx)},${f1(y + 1)} T${f1(fx + hw)},${f1(y)}`, W, w, 0.85); }
    for (const sx of [-1, 1]) {
      s += line(`M${f1(fx + sx * (EYE_DX - 22))},${f1(8)} Q${f1(fx + sx * EYE_DX)},${f1(17)} ${f1(fx + sx * (EYE_DX + 22))},${f1(7)}`, W, w, 0.8);
      for (let j = 0; j < 4; j++) s += line(`M${f1(fx + sx * (13 + 4 * j))},${f1(34 + 3 * j)} Q${f1(fx + sx * (76 + 8 * j))},${f1(42 + 4 * j)} ${f1(fx + sx * (56 + 9 * j))},${f1(80 - 9 * j)}`, W, w * 0.75, 0.7);
    }
    return s;
  }
  const nf = face === "sleep" ? 0 : face === "cower" ? 2 : 4;
  for (let i = 0; i < nf; i++) { const y = -80 + i * 11, hw = 44 - i * 4; s += line(`M${f1(fx - hw)},${f1(y + 2)} Q${f1(fx - hw / 2)},${f1(y - 4)} ${f1(fx)},${f1(y + 1)} T${f1(fx + hw)},${f1(y)}`, W, w, 0.85); }
  if (face === "sleep") return s + [-1, 1].map((sx) => line(`M${f1(fx + sx * 36)},${f1(5)} Q${f1(fx + sx * 52)},${f1(12)} ${f1(fx + sx * 68)},${f1(4)}`, W, w * 0.8, 0.5)).join("");
  for (const sx of [-1, 1]) {
    const ex = fx + sx * EYE_DX;
    if (face !== "cower") for (let j = 0; j < 3; j++) s += line(`M${f1(ex + sx * 34)},${f1(-14 + j * 8)} l${f1(sx * 11)},${f1(-5 + j * 5)}`, W, w, 0.85);       // crow's feet
    s += line(`M${f1(ex - sx * 20)},${f1(8)} Q${f1(ex)},${f1(17)} ${f1(ex + sx * 22)},${f1(7)}`, W, w, 0.8);                                                    // pouch
    s += line(`M${f1(ex - sx * 14)},${f1(16)} Q${f1(ex)},${f1(24)} ${f1(ex + sx * 16)},${f1(16)}`, W, w * 0.8, 0.55);
    if (face === "jaw") { const hw = 57; for (let j = 0; j < 3; j++) s += line(`M${f1(fx + sx * (hw + 10 + j * 9))},${f1(8 + j * 6)} Q${f1(fx + sx * (hw + 17 + j * 9))},${f1(60)} ${f1(fx + sx * (hw + 6 + j * 8))},${f1(40 + 118 * (1 - j * 0.12))}`, W, w * 0.9, 0.8); }   // cheek lines follow the mouth edge
    else s += line(`M${f1(fx + sx * 22)},${f1(30)} Q${f1(fx + sx * 38)},${f1(52)} ${f1(fx + sx * 38)},${f1(78)}`, W, w * 1.1, 0.9);                             // nose-to-mouth
    if (face !== "jaw") for (let j = 0; j < 4; j++) s += line(`M${f1(fx + sx * (58 + j * 7))},${f1(24 + j * 9)} q${f1(sx * 10)},${f1(8)} ${f1(sx * 6)},${f1(20)}`, W, w * 0.7, 0.55);   // cheek lines
  }
  if (face === "stare" || face === "cower") s += line(`M${f1(fx - 14)},${f1(88)} Q${f1(fx)},${f1(84)} ${f1(fx + 14)},${f1(88)}`, W, w * 0.8, 0.6);
  return s;
}
function nose(fx, iw) { // two teardrop slits, 6.7 x 14.7 model px (10 x 22 px at k 1.5), 9 apart, no bump
  return [-1, 1].map((sx) => { const x = fx + sx * 8, y = 27;
    return `<path d="M${f1(x)},${f1(y - 7.4)} C${f1(x + 3.6)},${f1(y - 1)} ${f1(x + 3.4)},${f1(y + 7.2)} ${f1(x)},${f1(y + 7.4)} C${f1(x - 3.4)},${f1(y + 7.2)} ${f1(x - 3.6)},${f1(y - 1)} ${f1(x)},${f1(y - 7.4)}Z" fill="${INK}"/>`; }).join("");
}
function teethRow(x0, x1, y, n, w, h, dir, iw) { // blunt flat teeth, gaps between
  let s = ""; const pitch = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const cx = x0 + pitch * (i + 0.5); s += `<rect x="${f1(cx - w / 2)}" y="${f1(dir > 0 ? y : y - h)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(w * 0.3)}" fill="${M.chTeethC}" stroke="${INK}" stroke-width="${f1(iw * 0.3)}"/>`; }
  return s;
}
// M2: the speaking mouth. grin: the thin grin line opens downward (0.25 head = 48 model px at talk 1); cackle: the D mouth from a slit to its full 56. Grey lips, small teeth, tongue.
function talkMouth(face, fx, tk, gr, iw) {
  const id = nid(); let d, topY, hw, hh, n;
  if (face === "grin") { // top edge = the grin curve (corners (+-63, 59-gr), centre sag 75): the opening is a lens between 7 px in from the corners
    const c = 59 - gr, y = (u) => c * (1 - 2 * u * (1 - u)) + 150 * u * (1 - u), hhT = 48 * tk, top = [], bot = [];
    for (let i = 0; i <= 16; i++) { const u = 0.1 + 0.8 * i / 16, x = fx - 63 + 126 * u, dep = hhT * Math.sin(Math.PI * i / 16) ** 0.8; top.push([x, y(u)]); bot.push([x, y(u) + dep]); }
    d = poly(top.concat(bot.reverse())); topY = y(0.5); hw = 50; hh = hhT; n = 7;
    const corners = line(`M${f1(fx - 63)},${f1(c)} Q${f1(fx)},75 ${f1(fx + 63)},${f1(c)}`, INK, iw * 0.8)
      + [-1, 1].map((sx) => line(`M${f1(fx + sx * 63)},${f1(c)} q${f1(sx * 5)},-1 ${f1(sx * 7)},-8`, INK, iw * 0.55)).join("");
    return corners + line(d, M.chSkinS, iw * 1.6) + `<clipPath id="${id}"><path d="${d}"/></clipPath>` + path(d, M.chMouth) + `<g clip-path="url(#${id})">` + teethRow(fx - 36, fx + 36, topY - 4, 7, 7.5, Math.min(9, hh * 0.45 + 2), 1, iw)
      + path(sm(ell([fx, topY + hh + 2], 30, Math.max(1, hh * 0.55), 12)), M.chGum) + `</g>` + line(d, INK, iw * 0.75);
  }
  hh = lerp(8, 56, tk); hw = 46;   // cackle: the D mouth scaled by talk
  d = `M${f1(fx - hw)},50 Q${f1(fx)},44 ${f1(fx + hw)},50 Q${f1(fx + 40)},${f1(50 + hh * 0.964)} ${f1(fx)},${f1(50 + hh)} Q${f1(fx - 40)},${f1(50 + hh * 0.964)} ${f1(fx - hw)},50Z`;
  return line(d, M.chSkinS, iw * 1.6) + `<clipPath id="${id}"><path d="${d}"/></clipPath>` + path(d, M.chMouth) + `<g clip-path="url(#${id})">` + teethRow(fx - 36, fx + 36, 46, 6, 8, Math.min(10, hh * 0.35 + 1), 1, iw)
    + path(sm(ell([fx, 50 + hh], 28, hh * 0.38, 12)), M.chGum) + `</g>` + line(d, INK, iw * 0.9);
}
function mouth(face, fx, o, iw) {
  const jaw = o.jaw ?? (face === "jaw" ? 1 : 0), gr = o.grinUp ?? 0;
  if (face === "jaw" || jaw > 0.01) { // a tall rounded ARCH inside the stretched head: 0.6 head high, 0.55 head wide, 7 blunt teeth above and 7 below, lower lip chGum
    const hw = lerp(18, 57, jaw), top = lerp(44, 34, jaw), h = lerp(8, 116, jaw);
    const arch = sm([[fx, top - 1], [fx + hw * 0.62, top + 3], [fx + hw, top + h * 0.38], [fx + hw * 0.93, top + h * 0.78], [fx + hw * 0.5, top + h * 0.97], [fx, top + h], [fx - hw * 0.5, top + h * 0.97], [fx - hw * 0.93, top + h * 0.78], [fx - hw, top + h * 0.38], [fx - hw * 0.62, top + 3]], true, 0.5);
    const id = nid(), tw = hw * 2 / 8, th = lerp(4, 21, jaw);
    return `<clipPath id="${id}"><path d="${arch}"/></clipPath>` + path(arch, M.chMouth) + `<g clip-path="url(#${id})">` + path(`M${f1(fx - hw)},${f1(top - 4)} H${f1(fx + hw)} V${f1(top + 5)} H${f1(fx - hw)}Z`, M.chGum)
      + path(`M${f1(fx - hw)},${f1(top + h - 9 * jaw - 1)} H${f1(fx + hw)} V${f1(top + h + 4)} H${f1(fx - hw)}Z`, M.chGum, { op: jaw })
      + teethRow(fx - tw * 3.5 - 3, fx + tw * 3.5 + 3, top + 4, 7, tw * 0.88, th, 1, iw) + teethRow(fx - tw * 3.5 - 3, fx + tw * 3.5 + 3, top + h - 9 * jaw + 1, 7, tw * 0.88, lerp(3, 19, jaw), -1, iw) + `</g>` + line(arch, INK, iw);
  }
  if (face === "scream") { // M1: the cackle D, 100 wide x 68 high (0.35 head), flat top lip, NO teeth: dark mouth, gum along the top, a tongue in the bottom, grey lips. o.mouth 0.15..1 (Sol fix 21) = how far it is open
    const mo = clamp(o.mouth ?? 1, 0.15, 1), Y = (v) => 52 + (v - 52) * mo, d = `M${f1(fx - 50)},52 Q${f1(fx)},47 ${f1(fx + 50)},52 C${f1(fx + 54)},${f1(Y(92))} ${f1(fx + 30)},${f1(Y(120))} ${f1(fx)},${f1(Y(120))} C${f1(fx - 30)},${f1(Y(120))} ${f1(fx - 54)},${f1(Y(92))} ${f1(fx - 50)},52Z`, id = nid();
    return line(d, M.chSkinS, iw * 2.4) + `<clipPath id="${id}"><path d="${d}"/></clipPath>` + path(d, M.chMouth) + `<g clip-path="url(#${id})">` + path(`M${f1(fx - 50)},46 H${f1(fx + 50)} V57 Q${f1(fx)},62 ${f1(fx - 50)},57Z`, M.chGum)
      + path(sm(ell([fx, Y(118)], 34, 20 * mo + 2, 14)), M.chGum) + `</g>` + line(d, INK, iw); }
  if ((face === "grin" || face === "cackle") && o.talk != null && o.talk > 0.001 || (face === "cackle" && o.talk != null)) return talkMouth(face, fx, clamp(o.talk, 0, 1), gr, iw);
  if (face === "cackle") { const d = `M${f1(fx - 46)},50 Q${f1(fx)},44 ${f1(fx + 46)},50 Q${f1(fx + 40)},104 ${f1(fx)},106 Q${f1(fx - 40)},104 ${f1(fx - 46)},50Z`, id = nid();
    return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + path(d, M.chMouth) + `<g clip-path="url(#${id})">` + teethRow(fx - 40, fx + 40, 46, 6, 9, 12, 1, iw) + teethRow(fx - 30, fx + 30, 108, 5, 8, 10, -1, iw) + `</g>` + line(d, INK, iw); }
  if (face === "grin") { // Sol frame 0: a thin line 127 model px (190 px) wide, nearly flat, corners up 8 (12 px), each ending in a short crease
    let s = line(`M${f1(fx - 63)},${f1(59 - gr)} Q${f1(fx)},${f1(75)} ${f1(fx + 63)},${f1(59 - gr)}`, INK, iw * 0.8);
    for (const sx of [-1, 1]) s += line(`M${f1(fx + sx * 63)},${f1(59 - gr)} q${f1(sx * 5)},${f1(-1)} ${f1(sx * 7)},${f1(-8)}`, INK, iw * 0.55);
    return s; }
  if (face === "wide_eyes_flash") return line(`M${f1(fx - 52)},${f1(54 - gr)} Q${f1(fx - 30)},${f1(76)} ${f1(fx)},${f1(77)} Q${f1(fx + 30)},${f1(76)} ${f1(fx + 52)},${f1(54 - gr)}`, INK, iw * 0.9);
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
  if (o.light === "iron") { const sx = o.ironSide ?? 1; ex += path(sm([[sx * 74, -52], [sx * 98, -34], [sx * 106, 22], [sx * 92, 60], [sx * 80, 26]], true, 0.35), M.chCheek, { op: 1 }); }   // the iron-red cheek patch on the side toward the scissors
  if ((o.flush ?? 0) > 0) for (const sx of [-1, 1]) ex += path(sm(ell([fx + sx * 72, 44], 36, 27, 14)), M.chCheek, { op: clamp(o.flush, 0, 1) });   // M1: flush on both cheeks
  if (fc === "cower") ex += path(poly([[78, 10], [104, -6], [110, 46], [86, 66], [70, 40]]), M.chCheek, { op: 0.9 });
  if (o.porridge) ex += path(sm(ell([fx - 18, 96 + jaw * 60], 16, 6, 8)), M.porridge, { op: 0.9 });
  let s = ear(-1, iw, turn > 0 ? 1 - turn * 0.4 : 1) + ear(1, iw, turn < 0 ? 1 + turn * 0.4 : 1);
  s += painted(faceOutline(jaw), M.chSkin, M.chSkinS, side, 18, iw, 61, ex);
  if (fc === "stare" && o.grinMix != null && o.grinMix > 0) { const m = clamp(o.grinMix, 0, 1); s += `<g opacity="${f1((1 - m) * 100) / 100}">${wrinkles("stare", fx, iw, jaw)}</g><g opacity="${f1(m * 100) / 100}">${wrinkles("grin", fx, iw, jaw)}</g>`; }   // Sol fix 1: frown -> grin eased
  else if (fc === "sleep" && (o.wake ?? 0) > 0) { const m = clamp(o.wake, 0, 1); s += `<g opacity="${f1((1 - m) * 100) / 100}">${wrinkles("sleep", fx, iw, jaw)}</g><g opacity="${f1(m * 100) / 100}">${wrinkles("stare", fx, iw, jaw)}</g>`; }   // Sol P2 item 15 (opt-in): o.wake 0..1 = the sleeping face wakes into the glare
  else s += wrinkles(fc, fx, iw, jaw);
  s += `<g transform="translate(0 ${f1(-5 * jaw)})">${nose(fx, iw)}</g>`;
  const ey = -9 + (fc === "jaw" ? -14 * jaw : 0) + (fc === "cackle" ? -4 : 0), blink = o.blink ?? 0;
  const stE = o.eyes && EYES[o.eyes] ? EYES[o.eyes] : st;   // Sol fix 20: o.eyes = another face's eyes on this face (e.g. the sleeping face with the yellow flash eyes)
  const ew = fc === "sleep" && (o.wake ?? 0) > 0 ? clamp((o.wake - 0.15) / 0.7, 0, 1) : -1, wkE = ew > 0.04 ? { ...EYES.stare, h: 2 + 14 * ew, pr: 5.3 * (0.5 + 0.5 * ew) } : null;
  for (const sx of [-1, 1]) s += eye([fx + sx * EYE_DX, ey], blink > 0.5 ? EYES.sleep : wkE ?? stE, o, iw, sx);
  if (fc === "stare" && o.grinMix != null && o.grinMix > 0) { const m = clamp(o.grinMix, 0, 1), c = 59 - lerp(0, 0, m), x0 = lerp(27, 63, m), y0 = lerp(69, c, m), yc = lerp(62, 75, m);   // the stare mouth line widens + corners lift to the grin line
    s += `<g opacity="${f1((1 - m) * 100) / 100}">${mouth(fc, fx, { ...o, grinMix: 0 }, iw)}</g>` + line(`M${f1(fx - x0)},${f1(y0)} Q${f1(fx)},${f1(yc)} ${f1(fx + x0)},${f1(y0)}`, INK, iw * 0.8) + [-1, 1].map((sx) => line(`M${f1(fx + sx * x0)},${f1(y0)} q${f1(sx * 5)},-1 ${f1(sx * 7)},${f1(-8 * m)}`, INK, iw * 0.55, m)).join(""); }
  else if (fc === "sleep" && (o.wake ?? 0) > 0) { const m = clamp(o.wake, 0, 1); s += `<g opacity="${f1((1 - m) * 100) / 100}">${mouth("sleep", fx, o, iw)}</g><g opacity="${f1(m * 100) / 100}">${mouth("stare", fx, o, iw)}</g>`; }
  else s += mouth(fc, fx, o, iw);
  return s;
}
function head(o, iw, parts = { back: 1, face: 1, front: 1 }) {
  const side = lightSide(o); let s = "";
  if (parts.back) s += frill(iw, { side }) + cap(iw, side);
  if (parts.face) s += face(o, iw);
  if (parts.front) s += bow(iw, Math.max(0, FBOT * (1 + JDROP * (o.face === "jaw" ? (o.jaw ?? 1) : (o.jaw ?? 0))) + 26 - 135));
  if (parts.face && (o.frillFront ?? 0) > 0.5) s += `<g transform="translate(0 6)">${path(sm(ell([0, 0], 128, 128, 28)), M.lace, { s: INK, w: iw })}${frill(iw, { side: lightSide(o) })}${cap(iw, lightSide(o))}</g>`;   // Sol fix 17: the bonnet seen from the side it faces away: the frill + cap over the whole face
  return s;
}

// ================================================================ HANDS (thumb + 3 blunt lobes, one soft bend; one silhouette; every size scales with len)
// wrist w (model px), ang deg (0 = fingers down; positive swings the fingers toward screen left), sx +-1 (thumb side), mode open|fist|fan, len wrist->tip
// Sol: each lobe is 0.16 of the hand's length thick at the root, blunt, gaps narrower than a lobe (24 px lobes for a 150 px hand)
function hand(w, ang, sx, o, len = 152, iw = 5, lace = true, owner = "changeling", X = null) {
  const mode = o.fingers || "open", fan = o.fan ?? (mode === "fan" ? 1 : 0), curl = mode === "fist" ? 1 : (o.curl ?? 0), tw = o.t != null ? Math.sin(o.t * 2.1 + sx) * 2.5 : 0;
  const q = len / 152, palmL = len * 0.37, fl = palmL * 1.7, R = (p) => add(w, rot2(p, ang)), parts = [];
  parts.push(sm([R([-21 * q, 4]), R([-25 * q, palmL * 0.6]), R([-22 * q, palmL + 2]), R([22 * q, palmL + 2]), R([25 * q, palmL * 0.6]), R([21 * q, 4])], true, 0.5));
  [-1, 0, 1].forEach((j, i) => {
    const a0 = -j * (8 + fan * 16) + (i === 1 ? tw : 0), base = [j * 23 * q, palmL - 6], L = fl * (j === 0 ? 1 : 0.9), pts = [];
    for (let k = 0; k <= 4; k++) { const prev = pts.length ? pts[pts.length - 1] : base;   // one soft bend from 30 % of the lobe (fist: rolls under)
      pts.push(k === 0 ? base : add(prev, rot2([0, L / 4], a0 + (curl * 150 + 12) * Math.max(0, k / 4 - 0.3) * (sx > 0 ? 1 : -1) * 0.9))); }
    parts.push(LK.taper(pts.map(R), 24 * q, 14 * q, 1.5, 70 + i));
  });
  { const tb = [sx * 22 * q, palmL * 0.35], ta = sx * (40 + fan * 25) - curl * sx * 30, pts = [tb, add(tb, rot2([0, 22 * q], -ta)), add(tb, rot2([0, 44 * q], -ta * 0.8))];
    parts.push(LK.taper(pts.map(R), 22 * q, 14 * q, 1, 77)); }
  let s = sil(parts, M.chSkin, iw * 0.5);
  s += path(LK.taper([R([sx * -14 * q, 10]), R([sx * -18 * q, palmL]), R([sx * -10 * q, palmL + fl * 0.6])], 9 * q, 3 * q, 2, 5), M.chSkinS, { op: 0.5 });
  if (lace) { const c = []; for (let i = 0; i <= 6; i++) c.push(R([(-30 + i * 10) * q, -4 + (i % 2) * -6])); s += path(sm([R([-30 * q, -20]), R([30 * q, -20]), R([31 * q, -2]), ...c.reverse()], true, 0.3), M.lace, { s: INK, w: iw * 0.5 }); }
  const tip = R([0, palmL + fl * (1 - curl * 0.6)]);
  if (X) logHand({ owner: owner + (sx > 0 ? ".L" : ".R"), wrist: X(w), tip: X(tip), pose: mode === "fist" ? "grip" : "open", arm: true, big: true });
  return s;
}

// ================================================================ BODY
// gown size: seated bell 460 model px (690 px at k 1.5) wide at the hem; the jig gown ends at the KNEE (hem y 420, 266 model px = 245 px at k .92)
const gd = (o) => (o.pose === "stand" ? { stand: 1, wide: 133, hem: 420 } : { stand: 0, wide: 230, hem: 566 });
function gownPts(o, top = 105) {
  const { stand, wide, hem } = gd(o), hemY = hem;
  const L = stand ? [[-42, top], [-96, top + 30], [-118, 230], [-wide + 6, hemY - 74], [-wide, hemY - 20], [-wide + 4, hemY]]
    : [[-42, top], [-100, top + 24], [-146, 250], [-192, 380], [-220, 480], [-wide, hemY - 20], [-wide + 4, hemY]];
  const pts = [...L]; const n = Math.round((2 * wide - 8) / 33), sw = o.hem ?? 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const u = j / 4, x = -wide + 4 + (2 * wide - 8) * (i + u) / n; pts.push([x, hemY + Math.sin(Math.PI * u) * 11]); }
  return pts.concat(L.slice().reverse().map(([x, y]) => [-x, y])).map(([x, y]) => (sw && y > 250 ? rot2([x, y - 105], sw * ((y - 250) / (hemY - 250))).map((v, i) => v + (i ? 105 : 0)) : [x, y]));
}
function latRow(y0, x0, x1, n, iw) { let s = ""; const pw = (x1 - x0) / n;   // one smocking row: crossed diamonds with a dot at every node
  for (let i = 0; i < n; i++) { const a = x0 + i * pw;
    s += line(`M${f1(a)},${y0} L${f1(a + pw)},${y0 + 44} M${f1(a + pw)},${y0} L${f1(a)},${y0 + 44} M${f1(a)},${y0 + 22} L${f1(a + pw / 2)},${y0} L${f1(a + pw)},${y0 + 22} L${f1(a + pw / 2)},${y0 + 44}Z`, M.chWrinkle, iw * 0.35, 0.75); }
  for (let i = 0; i <= n; i++) { const a = x0 + i * pw; s += `<circle cx="${f1(a)}" cy="${y0}" r="3.6" fill="${M.chWrinkle}"/><circle cx="${f1(a)}" cy="${y0 + 44}" r="3.6" fill="${M.chWrinkle}"/>`; }
  return s; }
// the repair: red linen patch 53 x 61 model px (80 x 92 px), SIX stitch ticks (3 on the right edge, 3 on the top edge)
function patch(c, rotD, iw) {
  const pp = [[-26.5, -30.5], [26.5, -30.5], [26.5, 30.5], [-26.5, 30.5]].map((p) => add(c, rot2(p, rotD))); let ex = path(poly(pp), M.patchRed, { s: INK, w: iw * 0.4 });
  for (let i = 0; i < 6; i++) { const e = i < 3 ? [pp[1], pp[2]] : [pp[0], pp[1]], u = ((i % 3) + 0.5) / 3, p = add(e[0], mul(sub(e[1], e[0]), u)), a = rot2(i < 3 ? [1, 0] : [0, 1], rotD);
    ex += line(`M${P2(add(p, mul(a, -8)))} L${P2(add(p, mul(a, 8)))}`, INK, iw * 0.45); }
  return ex;
}
function gown(o, iw, side) {
  const { stand, wide, hem } = gd(o), pts = gownPts(o); let ex = "";
  if (stand) ex += latRow(236, -80, 80, 5, iw) + latRow(318, -80, 80, 5, iw);
  else ex += latRow(244, -96, 96, 6, iw) + latRow(336, -96, 96, 6, iw) + latRow(428, -165, 165, 10, iw);
  for (let i = 0; i < 7; i++) { const x = (-150 + i * 50 + hash(i) * 8) * wide / 245; ex += line(`M${f1(x)},${f1(140 + hash(i + 3) * 40)} Q${f1(x * 1.05)},${f1(hem * 0.68)} ${f1(x * 1.22)},${f1(hem - 30)}`, M.linenS, iw * 0.35, 0.5); }
  const n = Math.round((2 * wide - 8) / 33); for (let i = 0; i < n; i++) ex += `<circle cx="${f1(-wide + 4 + (2 * wide - 8) * (i + 0.5) / n)}" cy="${hem + 1}" r="4.6" fill="${INK}"/>`;   // one eyelet per scallop
  ex += line(`M${-wide + 2},${hem - 22} H${wide - 2}`, M.chWrinkle, iw * 0.3, 0.35);
  ex += stand ? patch([-88, 332], -8, iw) : patch([-176, 418], -8, iw);
  if (o.porridge) ex += path(sm(ell([20, 205], 34, 13, 10)), M.porridge, { op: 0.92 }) + path(sm(ell([-40, 300], 18, 9, 8)), M.porridge, { op: 0.9 });
  // collar gathers + neckline frill
  ex += line(`M-40,108 Q0,124 40,108`, M.linenS, iw * 0.5, 0.7);
  for (let i = 0; i < 6; i++) ex += line(`M${-35 + i * 14},${115} l${(i - 2.5) * 3},${26}`, M.linenS, iw * 0.35, 0.6);
  // shade: the jig gown is cream on the screen-right 60 %, a moon-blue shade patch on the left 40 %
  return painted(pts, M.linen, M.linenS, side, stand && side > 0 ? 100 : 30, iw, 81, ex, 0.4);
}
// sloped teardrop puff from the wide yoke (shoulders 383 model px = 574 px at k 1.5): c = the old shoulder centre, sx +-1 (screen side)
function sleeve(c, sx, iw, side, rot = 0) {
  const R = [[-68, -62], [-12, -50], [38, -30], [66, 2], [60, 36], [30, 56], [-8, 58], [-32, 46], [-29, 14], [-46, -20]];
  const pts = R.map(([x, y]) => add(c, rot2([x * sx, y], rot)));
  let ex = ""; for (let i = 0; i < 3; i++) ex += line(`M${P2(add(c, rot2([sx * (-22 + i * 22), -44 + i * 6], rot)))} Q${P2(add(c, rot2([sx * (-12 + i * 24), 0], rot)))} ${P2(add(c, rot2([sx * (-22 + i * 20), 50], rot)))}`, M.linenS, iw * 0.35, 0.6);
  return painted(pts, M.linen, M.linenS, side, 12, iw, 90 + sx, ex);
}
function forearm(a, b, iw, w0 = 50, w1 = 38) { return sil([LK.taper([a, b], w0, w1, 4, 9)], M.linen, iw * 0.5) + line(`M${P2(a)} L${P2(b)}`, M.linenS, iw * 0.3, 0.4); }
// the jig legs: white stockings (M.linen) from under the knee-length hem, mustard shoes; sx -1 = screen left. lift (px, Sol's key) kicks the foot out and up x3, the knee bends out
function leg(sx, lift, toe, iw) {
  const hip = [sx * 34, 396], ft = [sx * 40 + sx * lift * 1.4, 612 - lift * 3], knee = [(hip[0] + ft[0]) / 2 + sx * (9 + lift * 1.0), (hip[1] + ft[1]) / 2 + lift * 0.1];
  const toeP = add(ft, rot2([sx * 40, 0], -sx * toe));
  return sil([LK.taper([hip, knee, ft], 30, 23, 0, 11 + sx)], M.linen, iw * 0.5) + sil([sm([add(ft, [-sx * 18, -14]), add(ft, [-sx * 20, 8]), add(toeP, [0, 8]), add(toeP, [sx * 6, -4]), add(ft, [sx * 10, -18])])], M.shutterBand, iw * 0.5)
    + [0, 1, 2].map((i) => `<circle cx="${f1(lerp(ft[0], toeP[0], 0.25 + i * 0.22))}" cy="${f1(lerp(ft[1], toeP[1], 0.25 + i * 0.22) - 3)}" r="2.2" fill="${M.wickerS}"/>`).join("");
}
// the tiny uilleann set (jig): dark-green bag 217 x 185 under the screen-right elbow IN FRONT of the gown, cream chanter 235 long 20 deg off vertical with both fists on it,
// 3 dark-wood drones (283 / 239 / 196 long, 17 thick, 3 cream rings each) fanning up-right 25 / 32 / 40 deg past the bonnet
const CHA = [66, 246], CHB = [-14, 467];
function pipesBack(iw, bagScale = 1) {
  const bc = [135, 335]; let s = "";
  [[[105, 258], 25, 283], [[140, 252], 32, 239], [[172, 258], 40, 196]].forEach(([a, deg, L], i) => {
    const b = add(a, [Math.sin(deg * D2R) * L, -Math.cos(deg * D2R) * L]); s += sil([LK.taper([a, b], 17, 14, 0, 20 + i)], M.woodS, iw * 0.5);
    for (const u of [0.5, 0.72, 0.92]) { const p = add(a, mul(sub(b, a), u)); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="10" fill="${M.ring}" stroke="${INK}" stroke-width="${f1(iw * 0.4)}"/>`; } });
  s += `<g transform="translate(${bc[0]} ${bc[1]}) scale(${f1(bagScale * 100) / 100} 1) translate(${-bc[0]} ${-bc[1]})">` + painted(ell(bc, 108, 92, 20), M.bag, M.bag, 1, 0, iw * 0.9, 31,
    path(sm(ell([bc[0] + 36, bc[1] + 30], 70, 62, 12)), INK, { op: 0.18 })) + `</g>`;
  return s;
}
// M3: one drone tip poking up out of the blanket edge (dark wood, 2 bone rings, 27 model px = 40 px at k 1.5); the lower end is square, the blanket covers it
function droneTip(o, iw) {
  const b = o.droneAt || [-150, 398], deg = o.droneDeg ?? -20, T = (p) => add(b, rot2(p, deg)), a = T([0, 0]), z = T([0, -27]);
  let s = sil([LK.taper([a, T([0, -13]), z], 16, 14, 0, 29)], M.woodS, iw * 0.5);
  for (const u of [0.36, 0.74]) { const p = add(a, mul(sub(z, a), u)); s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="9.5" ry="4.6" transform="rotate(${f1(deg)} ${f1(p[0])} ${f1(p[1])})" fill="${M.ring}" stroke="${INK}" stroke-width="${f1(iw * 0.4)}"/>`; }
  return s;
}
function pipesChanter(iw) {
  let s = sil([LK.taper([CHA, CHB], 26, 32, 0, 24)], M.ring, iw * 0.5) + sil([sm(ell(CHB, 20, 12, 10))], M.ring, iw * 0.5);
  for (let i = 0; i < 6; i++) { const p = add(CHA, mul(sub(CHB, CHA), 0.12 + i * 0.07)); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.6" fill="${INK}"/>`; }
  return s;
}
const chP = (u) => add(CHA, mul(sub(CHB, CHA), u)), chD = (() => { const d = sub(CHB, CHA), l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; })(), chAng = Math.atan2(-chD[0], chD[1]) / D2R;

// ---- the crawl body, SIDE view (model px, ground y 452, head at the right): a bunched bell low and level, the back an arch, smocking in curved rows round the back,
// the patch on the flank, the scalloped hem at the left end with one eyelet per scallop
const CG = 452, hemX = (y) => -336 - 12 * Math.sin(Math.PI * clamp((y - 262) / 190, 0, 1)), backY = (x) => 186 + 0.00172 * (x + 130) ** 2;
function crawlBody(o, iw, side) {
  const pts = [[58, 236], [20, 214], [-40, 196], [-120, 186], [-210, 192], [-290, 214]], N = 6; let ex = "", eye = "";
  for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const u = j / 4, y = 262 + 190 * (i + u) / N; pts.push([hemX(y) - 9 * Math.sin(Math.PI * u), y]); }
  for (let i = 0; i < N; i++) eye += `<circle cx="${f1(hemX(262 + 190 * (i + 0.5) / N) + 8)}" cy="${f1(262 + 190 * (i + 0.5) / N)}" r="3.8" fill="${INK}"/>`;
  pts.push([-300, 456], [-200, 460], [-100, 462], [0, 460], [56, 444], [84, 396], [88, 320]);
  const rows = [20, 44, 68], xs = []; for (let x = -312; x <= -8; x += 27) xs.push(x);
  rows.forEach((d, r) => { ex += line("M" + xs.map((x) => `${f1(x)},${f1(backY(x) + d)}`).join("L"), M.chWrinkle, iw * 0.3, 0.45);
    xs.forEach((x, i) => { const x2 = xs[i + 1]; if (r < 2 && x2 != null) ex += line(`M${f1(x)},${f1(backY(x) + d)} L${f1((x + x2) / 2 + 0)},${f1(backY((x + x2) / 2) + rows[r + 1])} L${f1(x2)},${f1(backY(x2) + d)}`, M.chWrinkle, iw * 0.3, 0.7);
      ex += `<circle cx="${f1(x)}" cy="${f1(backY(x) + d)}" r="3.3" fill="${M.chWrinkle}"/>`; }); });
  for (let i = 0; i < 5; i++) { const x = -270 + i * 56; ex += line(`M${f1(x)},${f1(backY(x) + 96)} Q${f1(x + 14)},${f1(330)} ${f1(x - 6)},${f1(440)}`, M.linenS, iw * 0.35, 0.5); }
  ex += eye + line(`M-326,${CG - 24} Q-150,${CG - 12} 50,${CG - 20}`, M.chWrinkle, iw * 0.3, 0.35) + patch([-274, 386], -6, iw)
    + line(`M40,236 Q22,300 36,372`, M.linenS, iw * 0.4, 0.55) + line(`M-44,${f1(backY(-44) + 90)} Q-20,330 -34,${CG - 30}`, M.linenS, iw * 0.4, 0.5);
  return painted(pts, M.linen, M.linenS, side, 30, iw, 81, ex, 0.42);
}

// ================================================================ POSES -> arms, legs, transforms (model px)
function poseSpec(o) {
  const p = o.pose || "sit_up", br = (o.t ?? 0) * 0.55, breath = Math.sin(br * TAU) * 2;
  const S = { headAt: [0, 0], headRot: o.headRot ?? 0, bodyRot: 0, legs: false, crawl: false, breath, arms: [
    { sh: [-125, 190], wr: [-100, 236], ang: -8, sx: 1 }, { sh: [125, 190], wr: [100, 236], ang: 8, sx: -1 }] };
  if (p === "lie") { S.arms[0].wr = [-112, 240]; S.arms[0].ang = -12; S.arms[1].ang = 12; }
  if (p === "limp") { S.arms[1] = { sh: [125, 190], wr: [150, 238], ang: -18 + (o.armSwing ?? 0), sx: -1 }; S.arms[0].ang = -10; S.headRot = (o.headRot ?? 0) + 10; S.headAt = [8, 6]; }
  if (p === "cower") { S.arms = [{ sh: [-125, 190], fore: [-80, 200], wr: [-66, 178], ang: 170, sx: -1, front: 1, len: 140 }, { sh: [125, 190], fore: [80, 200], wr: [66, 178], ang: -170, sx: 1, front: 1, len: 140 }]; S.headAt = [0, 12]; }
  if (p === "stand") { S.legs = true; const w1 = add(chP(0.3), mul(chD, -38)), w2 = add(chP(0.68), mul(chD, -38));
    const pm = o.armPump ?? 0, eo = o.elbowOut ?? 0;   // opt-in (Sol P2 fix 6): the elbows pump up/down with the bag and stand further out (the hands stay on the chanter)
    S.arms = o.pipes ? [{ sh: [-128, 196], fore: [-96 - eo - 10 * pm, 322 - 30 * pm], wr: w2, ang: chAng, sx: 1, fist: 1, front: 1, len: 112 }, { sh: [128, 196], fore: [160 + eo + 10 * pm, 330 + 30 * pm], wr: w1, ang: chAng, sx: 1, fist: 1, front: 1, len: 112 }]
      : [{ sh: [-128, 196], wr: [-132, 250], ang: -14, sx: 1 }, { sh: [128, 196], wr: [132, 250], ang: 14, sx: -1 }]; }
  if (p === "crawl") { S.crawl = true; S.headAt = [40, 110]; S.headRot = o.headRot ?? -3; const ph = o.armPhase ?? 0;   // near arm screen left, far arm screen right: elbows out, hands flat on the floor ahead of the chest
    S.arms = [{ sh: [-12, 266], el: [-96, 350], wr: add([-78, 376], [ph * 30, 0]), ang: -48, sx: 1, front: 1, len: 110 }, { sh: [56, 262], el: [150, 346], wr: add([148, 382], [-ph * 30, 0]), ang: -66, sx: -1, front: 0, len: 110 }]; }
  if (p === "crawl" && o.shield) { const w = clamp(o.shield, 0, 1), L2 = (a, b) => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w];   // Sol P3 item 4: o.shield 0..1 = it sits back on its haunches, hands up at the face
    S.bodyRot = -26 * w; S.headAt = L2([40, 110], [20, 30]);
    S.arms[0] = { ...S.arms[0], el: L2(S.arms[0].el, [-60, 300]), wr: L2(S.arms[0].wr, [-10, 170]), ang: -48 + 78 * w, front: 1 }; S.arms[1] = { ...S.arms[1], el: L2(S.arms[1].el, [90, 300]), wr: L2(S.arms[1].wr, [40, 160]), ang: -66 + 100 * w, front: 1 }; }
  if (p === "lunge_air") { const lw = o.leap ?? 1, L = (a, b) => a + (b - a) * lw, L2 = (a, b) => [L(a[0], b[0]), L(a[1], b[1])];   // 4 Dec Sol P3 item 2: o.leap 0..1 (default 1 = the old pose) eases the crouch into the leap
    S.bodyRot = 62 * lw; S.headAt = L2([0, 30], [30, 60]); const reach = [[150, 180], [250, 150]], ph = o.armPhase ?? 0;
    S.arms = [{ sh: L2([-125, 190], [-30, 200]), wr: L2([-170, 300], add(reach[0], [ph * 30, 0])), ang: L(-48, -95), sx: -1, front: 0, world: 1, len: 152 }, { sh: L2([125, 190], [40, 200]), wr: L2([170, 300], add(reach[1], [-ph * 30, 0])), ang: L(48, -100), sx: 1, front: 1, world: 1, len: 152 }]; }
  if (o.crouch && (p === "sit_up" || p === "lie")) { const c = clamp(o.crouch, 0, 1); S.headAt = [0, 30 * c]; S.arms[0].wr = [-100 - 70 * c, 236 + 64 * c]; S.arms[1].wr = [100 + 70 * c, 236 + 64 * c]; S.arms[0].ang = -8 - 40 * c; S.arms[1].ang = 8 + 40 * c; }   // Sol P3 item 2: it sinks, hands out to the rim
  if (o.fists === "up" && (p === "sit_up" || p === "lie")) { // M1: both fists up at ear height outside the frill, beating down 3x per second (fast down stroke, slower return)
    // Sol fix 21: o.fistLag [sL, sR] seconds each fist lags the beat (default 0: lockstep), o.fistAmp [aL, aR] stroke scales, o.fistH [hL, hR] model px each fist sits lower
    const lag = o.fistLag ?? [0, 0], amp = o.fistAmp ?? [1, 1], hh = o.fistH ?? [0, 0];
    S.arms = [-1, 1].map((sx, i) => { const ph = ((((o.t ?? 0) - lag[i]) * 3) % 1 + 1) % 1, dn = (o.fistBeat ?? 1) * amp[i] * 46 * (ph < 0.3 ? ease(ph / 0.3) : ease(1 - (ph - 0.3) / 0.7)) + hh[i];
      return { sh: [sx * 125, 190], fore: [sx * 246, 200 + dn * 0.55], wr: [sx * 206, 62 + dn], ang: 180 - sx * 10, sx: i ? -1 : 1, fist: 1, front: 1, len: 125 }; });
  }
  if (o.shoulderDy || o.clutch) { const dy = o.shoulderDy ?? [0, 0], cl = clamp(o.clutch ?? 0, 0, 1);   // Sol P2 item 18 (opt-in): each shoulder bobs dy[i] model px (the sleeve + hand follow, hands bounce 1.5x), clutch 0..1 pulls the hands in and up
    S.arms = S.arms.map((a, i) => { const sx = i ? 1 : -1; return { ...a, sh: [a.sh[0], a.sh[1] + dy[i]], wr: [a.wr[0] - sx * 26 * cl, a.wr[1] + dy[i] * 1.5 - 18 * cl] }; }); }
  return S;
}

// Fable 15-16: under the hot iron (light "iron" or heat > 0) skin, shade, gown and lace take ref 4's khaki + cream (LK keys *IR), not the moon-blue stop. Colour only.
const IRK = [["chSkin", "chSkinIR"], ["chSkinS", "chSkinSIR"], ["linen", "linenIR"], ["linenS", "linenSIR"], ["lace", "laceIR"]];
export function changeling(o = {}) {
  if (!(o.light === "iron" || (o.heat ?? 0) > 0)) return changelingRaw(o);
  const sv = {}; for (const [a, b] of IRK) { sv[a] = M[a]; M[a] = M[b]; }
  try { return changelingRaw(o); } finally { for (const [a] of IRK) M[a] = sv[a]; }
}
function changelingRaw(o = {}) {
  const k = o.k ?? 1, X0 = o.x ?? 540, Y0 = o.y ?? 960, fl = o.flip ?? 1, iw = o.iw ?? 5, side = lightSide(o), sp = poseSpec(o), sm1 = clamp(o.smoke ?? 0, 0, 1);
  const off = [o.dx ?? 0, o.dy ?? 0], tip = o.tip ?? 0, shake = o.shake ?? 0, owner = o.owner || "changeling";
  const X = (p) => [X0 + fl * (p[0] + off[0]) * k, Y0 + (p[1] + off[1]) * k];             // model -> screen (no body rotation)
  const NECK = [0, 105], bodyR = (p) => add(NECK, rot2(sub(p, NECK), sp.bodyRot));       // body-frame point after the body rotation
  const headC = add(sp.headAt, [0, -tip * 14 + sp.breath * 0.4 + (o.neck ? 10 + tip * 14 : 0)]), hRot = sp.headRot - tip * 14 * fl;
  const hu = sm1 < 0.5 ? 0 : clamp((sm1 - 0.5) / 0.35, 0, 1);                              // body fade-out in phase B
  const oh = sp.crawl ? { ...o, headTurn: o.headTurn ?? 1 } : o;                           // the crawler's head is 3/4 toward its target
  let body = "";
  let g = "";
  const hx = o.hipDx ?? 0, hy = o.hipDy ?? 0; let legsOnly = "";   // hipDx / hipDy (Sol P2 fix 6, opt-in): the body (gown, arms, head) shifts over the standing foot and bobs down on a landing while the legs stay planted
  if (sp.legs) { const L2 = (o.shadow === false ? "" : path(sm(ell([14, 624], 150, 20, 18)), M.cradleSh, { op: 0.75 })) + leg(1, o.liftL ?? 0, o.toeL ?? 0, iw) + leg(-1, o.liftR ?? 0, o.toeR ?? 0, iw); if (hx || hy) legsOnly = `<g transform="rotate(${f1(sp.bodyRot)} ${NECK[0]} ${NECK[1]})">${L2}</g>`; else g += L2; }   // dancer's left leg = screen right
  if (o.neck && !sp.crawl) g += path(poly([[-40, 56], [40, 56], [50, 120], [-50, 120]]), M.chSkinS, { s: INK, w: iw });   // the neck behind the collar (opt-in)
  g += sp.crawl ? crawlBody(o, iw, side) : `<g transform="translate(0 105) scale(${f1(1000 + sp.breath * 4) / 1000} ${f1(1000 + sp.breath * 5) / 1000}) translate(0 -105)">` + gown({ ...o, hem: o.hem ?? 0 }, iw, side) + `</g>`;
  // arms: sleeves in the body frame; forearms + hands in model space (hands are logged)
  const armSvg = sp.arms.map((a, i) => {
    const sh = a.world ? bodyR(a.sh) : a.sh, sx = fl * (i ? 1 : -1);
    let s = "", elbow = null;
    if (a.el) { elbow = a.el; s += forearm(sh, a.el, iw, 54, 50) + painted(ell(a.el, 50, 44, 14), M.linen, M.linenS, side, 9, iw, 95 + i) + forearm(a.el, a.wr, iw, 44, 32); }
    else {
      s += sleeve(sh, i ? 1 : -1, iw, side, a.world ? sp.bodyRot : 0);
      if (a.fore) { elbow = a.fore; s += forearm(add(sh, mul(sub(a.fore, sh), 0.55)), a.fore, iw) + forearm(a.fore, a.wr, iw, 52, 42); }
      else if (a.world) s += forearm(add(sh, mul(sub(a.wr, sh), 0.3)), a.wr, iw);
    }
    const fing = a.fist ? { ...o, fingers: "fist" } : o;
    s += hand(a.wr, a.ang, a.sx, fing, a.len ?? 125, iw, true, owner, X);
    logArm({ owner: owner + (i ? ".L" : ".R"), shoulder: X(sh), elbow: elbow ? X(elbow) : null, wrist: X(a.wr), k: 1, headH: 200 * k, headW: 230 * k, handLen: (a.len ?? 125) * k, sleeveW: 100 * k, cuff: X(a.wr), glove: X(a.wr), midX: X(NECK)[0] });
    return { s, front: a.front };
  });
  const backArms = armSvg.filter((a) => !a.front).map((a) => a.s).join(""), frontArms = armSvg.filter((a) => a.front).map((a) => a.s).join("");
  body += `<g transform="rotate(${f1(sp.bodyRot)} ${NECK[0]} ${NECK[1]})">${g}</g>`;
  // shoulder shake (cackle) moves the arms and the gown together
  const shk = shake ? Math.sin((o.t ?? 0) * 40) * 3 * shake : 0, pp = o.pipes && o.pose !== "limp";
  body = `<g transform="translate(0 ${f1(shk)})">${body}${o.droneTip && !pp ? droneTip(o, iw) : ""}${backArms}${pp ? pipesBack(iw, o.bagScale ?? 1) + pipesChanter(iw) : ""}${frontArms}</g>`;
  // smoke phase A: the colour drains from the hem up (desaturate the body below a rising line)
  if (sm1 > 0) { const cut = lerp(600, -110, clamp(sm1 / 0.5, 0, 1)), id = nid();
    body += `<clipPath id="${id}"><rect x="-700" y="${f1(cut)}" width="1400" height="1400"/></clipPath><g clip-path="url(#${id})" style="mix-blend-mode:color"><g transform="rotate(${f1(sp.bodyRot)} 0 105)">${path(sm(gownPts(o), true, 0.4), M.chTeeth)}</g>${sp.arms.map((a) => path(sm(ell(a.world ? bodyR(a.sh) : a.sh, 60, 56, 12)), M.chTeeth) + path(sm(ell(a.wr, 50, 90, 12).map((p) => add(a.wr, rot2(sub(p, a.wr), a.ang)).map((v, j) => v + (j ? 70 : 0)))), M.chTeeth)).join("")}</g>`; }
  // head group
  const hg = (parts, extraY = 0) => `<g transform="translate(${f1(headC[0])} ${f1(headC[1] + extraY)}) rotate(${f1(hRot)})">${head(oh, iw, parts)}</g>`;
  const dsv = clamp(o.dissolve ?? 0, 0, 1);
  if (dsv > 0) {   // Sol P3 item 7: o.dissolve 0..1 = the whole body turns to smoke from the EDGES IN (a radial mask shrinks on the face centre); the face features stay until the mask reaches them
    // (jaw stays open), the smoke streams out of the body toward o.smokeTo in ONE piece (no separate strip), the bonnet stays solid and drops last (o.bonnetDrop, o.bonnetDropX model px, from dissolve .78)
    const id = nid(), mk = nid(), to = o.smokeTo || [-420, 260], Cc = [0, 60], R = lerp(640, 0, ease(clamp(dsv / 0.8, 0, 1))), dr = ease(clamp((dsv - 0.78) / 0.22, 0, 1));
    const tf2 = `translate(${f1(X0 + fl * off[0] * k)} ${f1(Y0 + off[1] * k)}) scale(${f1(fl * k * 1000) / 1000} ${f1(k * 1000) / 1000})`;
    const defs = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${Cc[0]}" cy="${Cc[1]}" r="${f1(Math.max(R, 1))}"><stop offset="0.55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="${mk}" maskUnits="userSpaceOnUse" x="-900" y="-500" width="1800" height="1500"><rect x="-900" y="-500" width="1800" height="1500" fill="url(#${id})"/></mask>`;
    const dir = unit2(sub(to, Cc)), nrm = [-dir[1], dir[0]], dist = Math.hypot(to[0] - Cc[0], to[1] - Cc[1]), t0 = o.t ?? 0, sp0 = ease(clamp(dsv * 1.1, 0, 1)), reach = (0.25 + 0.75 * sp0) * dist * 0.55;
    const strm = []; for (let i = 0; i <= 12; i++) { const v = i / 12, w = Math.sin(v * 6 + t0 * 3 + dsv * 4) * 26 * (0.3 + v); strm.push([Cc[0] + dir[0] * reach * v + nrm[0] * w, Cc[1] + dir[1] * reach * v + nrm[1] * w - Math.sin(v * Math.PI) * 40 * sp0]); }
    let smk = path(LK.taper(strm, 230 * Math.min(1, dsv * 2.2) + 20, 40, 20, 3), M.ironColdS, { op: 0.85 * Math.min(1, dsv * 3) }) + path(LK.taper(strm, 140 * Math.min(1, dsv * 2.2), 26, 14, 4), M.chTeeth, { op: 0.8 * Math.min(1, dsv * 3) });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.4, rr = R * (0.8 + 0.25 * Math.sin(i * 2.1)), v = 0.35 + 0.65 * ((i * 0.37 + dsv * 0.9) % 1), px = Cc[0] + Math.cos(a) * rr + dir[0] * reach * v * 0.5, py = Cc[1] + Math.sin(a) * rr * 0.9 + dir[1] * reach * v * 0.5 - 40 * dsv;
      smk += path(sm(ell([px, py], 34 + 22 * Math.sin(i * 1.7 + 1), 30, 10)), i % 2 ? M.chTeeth : M.ironColdS, { op: 0.55 * clamp(dsv * 4, 0, 1) * (1 - 0.5 * v) }); }
    const hd = (parts) => `<g transform="translate(${f1(headC[0])} ${f1(headC[1])}) rotate(${f1(hRot)})">${head(oh, iw, parts)}</g>`;
    const bon = (parts) => `<g transform="translate(${f1((o.bonnetDropX ?? 0) * dr)} ${f1(dr * (o.bonnetDrop ?? 330))}) rotate(${f1(dr * 18)} ${f1(headC[0])} ${f1(headC[1])})">${hd(parts)}</g>`;
    const hp = [lerp(headC[0], strm[Math.min(12, Math.round(12 * clamp((dsv - 0.7) / 0.3, 0, 1) * 0.5))][0], clamp((dsv - 0.7) / 0.3, 0, 1)), lerp(headC[1] - 9, strm[Math.min(12, Math.round(12 * clamp((dsv - 0.7) / 0.3, 0, 1) * 0.5))][1], clamp((dsv - 0.7) / 0.3, 0, 1))];
    let eyes = ""; if (dsv > 0.55) for (const sx of [-1, 1]) eyes += `<ellipse cx="${f1(hp[0] + sx * 55 * (1 - 0.6 * clamp((dsv - 0.7) / 0.3, 0, 1)))}" cy="${f1(hp[1])}" rx="${f1(lerp(30, 15, clamp((dsv - 0.7) / 0.3, 0, 1)))}" ry="${f1(lerp(14, 6, clamp((dsv - 0.7) / 0.3, 0, 1)))}" fill="${M.chEye}" opacity="${f1(clamp((dsv - 0.55) * 6, 0, 1) * 100) / 100}"/>`;
    const fig2 = `<defs>${defs}</defs><g mask="url(#${mk})">${body}</g>${bon({ back: 1, face: 0, front: 0 })}<g mask="url(#${mk})">${hd({ back: 0, face: 1, front: 0 })}</g>${bon({ back: 0, face: 0, front: 1 })}${smk}${dsv > 0.7 ? eyes : ""}`;
    return `<g transform="${tf2}">${fig2}</g>`;
  }
  let fig = "";
  if (hu < 1) { fig += `<g opacity="${f1((1 - hu) * 100) / 100}">${body}${hg({ back: 1, face: 1, front: 0 })}${sm1 < 0.5 ? hg({ back: 0, face: 0, front: 1 }) : ""}</g>`;
    if (sm1 > 0.15) { const id = nid(), cut = lerp(600, -110, clamp(sm1 / 0.5, 0, 1)); fig += `<clipPath id="${id}"><rect x="-700" y="${f1(cut)}" width="1400" height="1400"/></clipPath>`; } }
  if (sm1 >= 0.5) { // phase B: the rope pulls out of the gown toward smokeTo, eyes at its head; bonnet + bow drop last
    const to = o.smokeTo || [-420, 260], u = clamp((sm1 - 0.5) / 0.5, 0, 1), headP = [lerp(headC[0], to[0], ease(u)), lerp(headC[1], to[1], ease(u)) - Math.sin(u * Math.PI) * 120];
    const pts = []; for (let i = 0; i <= 10; i++) { const v = i / 10; pts.push([lerp(headP[0], lerp(0, to[0], u), v) + Math.sin(v * 7 + (o.t ?? 0) * 3) * 22 * (1 - v), lerp(headP[1], lerp(380, to[1] + 80, u), v)]); }
    const drop = sm1 < 0.85 ? 0 : ease((sm1 - 0.85) / 0.15) * (o.bonnetDrop ?? 330);
        if (!o.bonnetGone) fig += `<g transform="translate(${f1(headC[0])} ${f1(headC[1] + drop)}) rotate(${f1(hRot + drop * 0.04)})">${path(sm(ell([0, 0], 116, 104, 16)), M.linenS)}${head(o, iw, { back: 1, face: 0, front: 1 })}</g>`;
    fig += path(LK.taper(pts, 80 * (1 - u * 0.4), 150 * (1 - u), 20, 3), M.ironColdS, { op: 0.9 }) + path(LK.taper(pts, 46 * (1 - u * 0.4), 70 * (1 - u), 10, 4), M.chTeeth, { op: 0.9 })
      + path(LK.taper(pts.slice(0, 6), 18, 4, 0, 5), M.frostG, { op: 0.6 });
    for (const sx of [-1, 1]) fig += `<ellipse cx="${f1(headP[0] + sx * 22)}" cy="${f1(headP[1])}" rx="15" ry="6" fill="${M.chEye}"/><circle cx="${f1(headP[0] + sx * 22)}" cy="${f1(headP[1] + 1)}" r="2.6" fill="${M.chPupil}"/>`;
  } 
  // a front bow over the gown collar (phase A or no smoke)
  const tf = `translate(${f1(X0 + fl * off[0] * k)} ${f1(Y0 + off[1] * k)}) scale(${f1(fl * k * 1000) / 1000} ${f1(k * 1000) / 1000})`;
  return `<g transform="${tf}">${legsOnly}${hx || hy ? `<g transform="translate(${f1(hx)} ${f1(hy)})">${fig}</g>` : fig}</g>`;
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
// 4 Dec Sol P2 fix 6: the same 12-frame loop with EASED legs (no snap between raised-foot poses), the hips over the standing foot (9 model px), a bob down on each landing, the elbows pumping with the bag. Opt-in: shots call jigEased, jig stays as it was.
export function jigEased(t) {
  const f = fr(t) % 12, sq = (v) => Math.sin(Math.PI * Math.min(1, Math.max(0, v))) ** 2, lL = f < 6 ? sq(f / 6) : 0, lR = f >= 6 ? sq((f - 6) / 6) : 0;
  const K = [[0, -12], [3, 18], [6, -8], [9, 9], [12, -12]], toe = (ff) => { const q = ((ff % 12) + 12) % 12; for (let i = 0; i < 4; i++) if (q <= K[i + 1][0]) { const v = (q - K[i][0]) / 3, e = v * v * (3 - 2 * v); return K[i][1] + (K[i + 1][1] - K[i][1]) * e; } return K[4][1]; };
  const b = jig(t);
  return { ...b, liftL: 28 * lL, liftR: 32 * lR, toeL: toe(f), toeR: toe(f + 6), hipDx: 9 * (lR - lL), hipDy: 8 * (0.5 + 0.5 * Math.cos(2 * Math.PI * f / 6)), armPump: 0.5 + 0.5 * Math.cos(2 * Math.PI * f / 6 + 0.6), elbowOut: 26 };
}
export function crawl(t) { // bursts of 4 frames, then dead still 4; Sol's iron keys for the first 12 frames, then continues; head level
  const f = fr(t), cyc = Math.floor(f / 8), ph = f % 8, step = 37;
  const dx = -71 + cyc * step + (ph < 4 ? ease(ph / 4) * step : step);
  return { pose: "crawl", face: "jaw", jaw: 1, fingers: "open", fan: 0.3, dx, armPhase: ph < 4 ? Math.sin(ph / 4 * Math.PI) * (cyc % 2 ? 1 : -1) : 0 };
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
    const sway = Math.sin(t * 1.1 + i * 1.3) * 1.5, L = L0 * k, rx = x + i * gap * k, w0 = (15 + i % 2 * 2 + (i === 2 ? 2 : 0)) * k, sl = o.slide == null ? 1 : clamp(o.slide, 0, 1), cu = (o.curl ?? 0) * (0.55 + 0.45 * Math.sin(t * 1.7 + i * 1.9)) * 16 * k;
    const pts = []; // root behind the sill, rises 22 px, then 3 soft bends hanging down over the edge
    const P = [[0, 8], [3, -14], [12, -22], [20, -6], [19, 0.35 * L], [24, 0.62 * L + sway], [21, 0.9 * L + sway]];
    const n = Math.max(2, Math.round(P.length * p)), up = (1 - sl) * (0.9 * L + 44 * k); for (let j = 0; j < n; j++) pts.push([rx + P[j][0] * k * (j > 3 ? 1 : 1) + (j > 4 ? cu * (j - 4) / 2 : 0), y + (j > 3 ? P[j][1] * Math.min(1, p * 1.3) : P[j][1] * k) - up]);   // Sol fix 4: o.slide 0..1 lifts the whole finger up behind the sill (clipped there) and lets it down tips first; o.curl = the small creeping curl of the tips
    const d = LK.taper(pts, w0, w0 * 0.62, 1, 90 + i);
    s += line(d, INK, 3.4 * k) + path(d, M.chTeeth) + path(LK.taper(pts.map((q) => [q[0] + 3 * k, q[1]]), w0 * 0.45, w0 * 0.25, 0, 95 + i), M.ironColdS, { op: 0.55 })
      + path(LK.taper(pts.slice(0, 4).map((q) => [q[0] - w0 * 0.3, q[1] - 1]), w0 * 0.25, w0 * 0.2, 0, 99 + i), M.moonRim, { op: 0.85 });
    if (o.frost !== 0) frost += line(`M${f1(rx - 16 * k)},${f1(y - 1)} H${f1(rx - 6 * k)} M${f1(rx + 26 * k)},${f1(y - 1)} H${f1(rx + 36 * k)}`, M.frost, 2 * k, f1(p) );
  });
  if (o.slide != null && o.slide < 1) { const id = nid(), top = y - 26 * k * clamp(o.slide, 0, 1); return `<clipPath id="${id}"><rect x="${f1(x - 80 * k)}" y="${f1(top)}" width="${f1(300 * k)}" height="${f1(900 * k)}"/></clipPath><g clip-path="url(#${id})">${frost}${s}</g>`; }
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

// D1: the bonnet lying on the hearth floor (shot 30): seen from above-front (squashed 0.42), the frill ring + cap, the opening toward the camera, ties lying out; (x,y) = its centre, k 1 = 330 px wide
export function bonnetOnFloor(x = 540, y = 1700, k = 1, o = {}) {
  const iw = o.iw ?? 5, sq = 0.42, rot = o.rot ?? -6, fl = o.flip ?? 1;
  const tie = (sx, dy, bend) => LK.taper([[sx * 10, 56], [sx * 40, 64 + dy * 0.3 + bend * 0.4], [sx * 86, 70 + dy * 0.6], [sx * 130, 66 + dy]], 15, 11, 0, 5 + sx);   // ties lying on the floor in front of the ring (screen px, already squashed)
  let s = o.shadow === false ? "" : path(sm(ell([0, 22], 196, 64, 20)), INK, { op: 0.34 });
  s += `<g transform="skewX(-7) scale(1 ${sq})">`;
  s += frill(iw, { side: -1 }) + cap(iw, -1);
  s += path(sm(ell([0, 4], 100, 96, 22)), M.linenS) + path(sm(ell([4, 14], 92, 84, 22)), INK, { op: 0.38 }) + line(sm(ell([0, 4], 100, 96, 22)), INK, iw * 0.7);   // the dark inside of the bowl
  s += `</g>` + sil([tie(-1, 30, 8), tie(1, 14, -6)], M.lace, iw * 0.4) + `<ellipse cx="0" cy="58" rx="13" ry="8" fill="${M.lace}" stroke="${INK}" stroke-width="${f1(iw * 0.6)}"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${f1(k * fl * 1000) / 1000} ${f1(k * 1000) / 1000})">${s}</g>`;
}

// M4: the fairy reach (shot 2): ONE long grey forearm + hand sliding in along from -> to; from/to = the FINGERTIP position at ext 0 / 1; 4 fingers (no thumb) 1.6x human, flat grey, no nails
export function fairyReach(o = {}) {
  const k = o.k ?? 1, from = o.from || [1300, 260], to = o.to || [900, 480], ext = clamp(o.ext ?? 0, 0, 1), curl = clamp(o.curl ?? 0, 0, 1), t = o.t ?? 0, cs = o.curlSide ?? 1;
  const dl = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, dir = [(to[0] - from[0]) / dl, (to[1] - from[1]) / dl], nrm = [-dir[1], dir[0]];
  const PL = 105 * k, lens = [135, 158, 166, 142].map((v) => v * k), roots = [-27, -9, 9, 27].map((v) => v * k), spread = [-9, -3, 3, 9];
  const tip = [lerp(from[0], to[0], ext), lerp(from[1], to[1], ext)], reach = PL + lens[2];            // open length: the wrist stays put while the fingers curl
  const W = [tip[0] - dir[0] * reach, tip[1] - dir[1] * reach], P = (u, v) => [W[0] + dir[0] * u + nrm[0] * v, W[1] + dir[1] * u + nrm[1] * v];
  const ang0 = Math.atan2(dir[1], dir[0]) / D2R, parts = [], shade = [];
  parts.push(LK.taper([P(-1400 * k, 6 * k), P(-700 * k, 2 * k), P(-120 * k, 0), P(0, 0)], 62 * k, 40 * k, 0, 61));   // forearm, off the frame edge
  parts.push(LK.taper([P(-10 * k, 0), P(PL * 0.5, 0), P(PL + 6 * k, 0)], 66 * k, 84 * k, 0, 62));                        // palm
  shade.push(LK.taper([P(-1300 * k, 20 * k), P(-120 * k, 14 * k), P(PL * 0.7, 18 * k)], 20 * k, 12 * k, 0, 63));
  lens.forEach((L, i) => {
    const pts = [P(PL, roots[i])]; let a = ang0 + spread[i] * (1 - curl * 0.6);
    for (let j = 0; j < 4; j++) { a += cs * (j === 0 ? 0 : (4 + curl * 62) + Math.sin(t * 1.1 + i * 1.3) * 1.2); const q = pts[pts.length - 1]; pts.push([q[0] + Math.cos(a * D2R) * L / 4, q[1] + Math.sin(a * D2R) * L / 4]); }
    parts.push(LK.taper(pts, 25 * k, 14 * k, 0, 70 + i)); shade.push(LK.taper(pts.map((q) => [q[0] + nrm[0] * 5 * k, q[1] + nrm[1] * 5 * k]), 8 * k, 4 * k, 0, 80 + i));
  });
  return `<g>${sil(parts, M.chTeeth, 1.7 * k + 1)}${shade.map((d) => path(d, M.ironColdS, { op: 0.45 })).join("")}</g>`;
}

// ================================================================ MEASURE (key points, screen px) for the compare overlay
export function measure(o = {}) {
  const k = o.k ?? 1, X0 = o.x ?? 540, Y0 = o.y ?? 960, X = (p) => [f1(X0 + p[0] * k), f1(Y0 + p[1] * k)];
  return { eyeL: X([-57, -9]), eyeR: X([57, -9]), mouth: X([0, 67]), bow: X([0, 135]), bonnetTop: X([0, -188]), hem: X([0, 577]), tipL: X([-108 + 10, 238 + 125]), tipR: X([108 - 10, 238 + 125]) };
}

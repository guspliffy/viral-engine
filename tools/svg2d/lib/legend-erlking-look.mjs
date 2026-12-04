// Erlking legend: THE LOOK (director-owned, 3 Dec 2026). Colour by the beat + painterly marks, in the La Lechuza / Night Marchers style
// (docs/rules/design-guide.md "The folklore look"; refs: project files videos/folklore-legend/ep02/ep02-lechuza-final-sheet.jpg and
// videos/folklore-legend/night-marchers/final/night-marchers-final-sheet.jpg). Construction copied from legend-mexico.mjs (MOODS, mood, grade, lightBlobs, ink, dabs).
// Every lib of this film (sets ES, people EP, king EK, horse EH) takes ALL its colours from M after mood(threat); no hex colour outside this table
// except INK. Deterministic: hash() seeds only.
//
// USAGE  import * as LK from "./legend-erlking-look.mjs";
//   LK.mood(threat)            FIRST in every frame. threat -1 warm relief (farm window, mother's lamp) .. 0 calm night ride .. 0.5 the king near .. 1 cold death
//   LK.M.<key>                 the colour of this frame (keys below)
//   LK.defs()                  <defs> once per page (sky gradient + moon halo + vignette + glows from legend.mjs, in this frame's palette)
//   ... set, people, king ...  then  LK.grade() + LK.vignette()   (grade = the beat tint over the whole picture, cast included)
//   LK.STATE[lightKey]         the default threat of each light state of DESIGN-SETS (a shot may override it from the shot spec's tension curve)
// PAINTERLY HELPERS (screen px)
//   LK.lightBlobs(x, y, radii[], col, alphas[], seed, squash)   painted light: nested hand-cut flat shapes, screen blend (lamp pools, windows, moon halo, fist glow)
//   LK.ink(d, w, seed, k)       an ink line that swells and thins (two strokes, one dashed at 1.9x)
//   LK.patches(clipId, box, cols[], seed, count)   2-3 hand-cut tone patches clipped inside a shape (call inside <g clip-path>): colour varies inside every big shape
//   LK.dabs(box, count, seed, cols[], lenPx, wPx)  seeded brush dabs (bark, plaster, dirt, cloth weave)
//   LK.blades(x0, x1, yBase, hPx, count, seed, cols[], lean)  grass of single blades (Night Marchers grass): thin tapered triangles, 2-3 tones
//   LK.wob(pts, seed, ampPx, perPx)  wobble a polygon's edges (hand-cut edge), returns points
//   LK.grain(seed, alpha)        paper grain over the whole frame (seeded dots, under the grade)
import { W, H, INK, PAL, n, lerp, clamp, hash, mix, defs as baseDefs } from "./legend.mjs";

// [relief, calm, threat] or [relief, calm, halfway, threat] where a straight blend goes muddy.
// The film's colour story: the ride starts in a rich violet night with a hot rose-orange band low in the sky and a big cream moon (Lechuza / NM);
// the lantern and the red hood are the warm heart; as the king comes close the warm drains and a cold silver-teal creeps in (his colour);
// the farm window is the last warm relief; the end (dead boy, gift) is the coldest frame of the film, only the flower glows.
const MOODS = {
  // sky gradient top -> horizon (5 stops for legend.mjs defs) and the moon
  sky0: ["#1a0f4a", "#100c40", "#060e2c"], sky1: ["#36207e", "#241c7a", "#0e2a50"], sky2: ["#6a2c9e", "#4a2a9c", "#1a4a6c"],
  sky3: ["#d8487e", "#b23a8e", "#4a7a9a", "#2a7f86"], sky4: ["#ffa04a", "#ff6a4e", "#9adcd0", "#cfeee6"],
  moon: ["#fff0c8", "#fff3d6", "#eef8ff"], moonS: ["#efcc98", "#e6d2b0", "#b8d4e6"], halo: ["#ffd8a0", "#e8c8ff", "#bfe9ff"],
  cloud: ["#9a4aa0", "#5a3ab0", "#2a5a7a"],
  // forest: far band, mid trunks, near trunks (bark lit / shade / moon rim), twigs
  treeFar: ["#3a2272", "#2c2470", "#16304e"], treeMid: ["#4a2a7a", "#3a2c80", "#1c3a5a"], bark: ["#6a3a7a", "#4f3a8a", "#2a4a6a"],
  barkS: ["#3a1f52", "#2a1f5a", "#122a44"], barkL: ["#c86a9a", "#8a7ad8", "#a8e0e8"], twig: ["#2a1846", "#221a50", "#0e2238"],
  // fog: lit top, body, shade (fog is the king's body: it goes from lavender to silver-teal as threat rises)
  fogL: ["#ffb8a0", "#c8b8f4", "#d8fff4"], fog: ["#9a6ab0", "#7a6ad0", "#7fc8c4"], fogS: ["#5a3a88", "#4a3a98", "#2a6a7a"],
  // ground: road dirt, ruts, verge grass (single blades, NM), frost
  dirt: ["#8a4a6a", "#6a4a7e", "#2a4a62"], dirt2: ["#b0607a", "#8a5a9a", "#3a6a7a"], dirtS: ["#4a2a52", "#3a2a5e", "#142e44"],
  grass: ["#5a3aa0", "#4a3ab0", "#1f5a6a"], grass2: ["#7a4ab8", "#6a5ad0", "#2f7a84"], grassL: ["#ff9a6a", "#a89af0", "#a8f0e0"],
  frost: ["#e8d8ff", "#d8e8ff", "#f0ffff"],
  // water (ford, willows stream)
  water: ["#2a2a8a", "#1f2f8a", "#0e3a5a"], water2: ["#4a4ab0", "#3a4ab0", "#1f5a7a"], waterL: ["#ffc8a0", "#d8e0ff", "#e8fff8"],
  // farm: timber, plaster infill, thatch, window light (always warm: the relief)
  timber: ["#6a3a4a", "#4a2a52", "#1e2a40"], plaster: ["#f0c890", "#c8a0b8", "#6a8aa0"], thatch: ["#b07a4a", "#7a5a6a", "#2a4a5a"],
  // warm light: lantern flame, pool, window (stays warm at threat; it only shrinks)
  flame: ["#fff0c0", "#fff0c0", "#ffe8c0"], lamp: ["#ffb02a", "#ffa52a", "#ff9a3a"], lamp2: ["#ff6a1f", "#ff6f24", "#e05a3a"],
  // the cast: father's cloak (teal-green, ochre lining), hat, coat; Lukas's red hood; skin; the horse; saddle blanket
  cloak: ["#1f8a7a", "#1a7a7a", "#1a5a6a"], cloakS: ["#0f4a52", "#0c4456", "#0a3446"], lining: ["#f0a030", "#e0902f", "#a89a70"],
  coat: ["#8a5a3a", "#6a4a4a", "#2f3f4f"], hat: ["#4a2a2a", "#3a2436", "#1a2434"],
  hood: ["#f0283f", "#e0263f", "#c83a5a"], hoodS: ["#a01a3a", "#901a3f", "#6a2050"], skin: ["#f0c0a0", "#e8b8a8", "#c8d0d8"], skinS: ["#c07a7a", "#a87a8a", "#7a8aa0"],
  blush: ["#ff8a8a", "#f08aa0", "#b8a0c0"], hair: ["#3a2230", "#2e2236", "#1a2234"],
  horse: ["#2a2050", "#221c4a", "#121c34"], horseS: ["#140f2e", "#120e2c", "#08101e"], horseL: ["#8a6ad8", "#6a6ae0", "#7fd0d8"],
  blanket: ["#e0402f", "#d0363a", "#a03a4a"], leather: ["#8a4a2a", "#6a3a32", "#3a3036"], brass: ["#ffc04a", "#f0b04a", "#c8c08a"],
  // the king: moon-pale skin, silver-white hair, robe white-violet with gold trim, crown of alder twigs with gold catkins; his eyes the coldest colour
  kSkin: ["#e8e0ff", "#e0e4ff", "#e8fbff"], kSkinS: ["#a89ad8", "#9a9ae0", "#8ac0d8"], kHair: ["#f4f0ff", "#eef2ff", "#f4ffff"],
  kRobe: ["#d8d0f4", "#ccd0f4", "#d4f4f4"], kRobeS: ["#7a6ac0", "#6a6ac8", "#4a8aa8"], kGold: ["#ffc84a", "#f0b84a", "#d8d890"],
  kEye: ["#8ad0ff", "#8ae0ff", "#a8fff0"], kTwig: ["#4a3a5a", "#3a3460", "#2a3a50"],
  // the gift flower (pale, glowing; brightest at the end)
  flower: ["#f4f0ff", "#f0f4ff", "#ffffff"], flowerL: ["#bfe9ff", "#bfe9ff", "#d8fff8"],
};
export const M = {};
let TH = 0;
export function mood(threat = 0) {
  TH = Math.max(-1, Math.min(1, threat));
  for (const k in MOODS) {
    const m = MOODS[k];
    M[k] = TH < 0 ? mix(m[1], m[0], -TH) : m.length === 4 ? (TH < 0.5 ? mix(m[1], m[2], TH * 2) : mix(m[2], m[3], TH * 2 - 1)) : mix(m[1], m[2], TH);
  }
  PAL.erlking = { sky: [M.sky0, M.sky1, M.sky2, M.sky3, M.sky4], fog: M.fog, fogC: M.fogL, hills: [M.treeFar, M.treeMid], pag: [M.treeFar, M.treeMid], moon: true, stars: true };
  return M;
}
mood(0);
export const threat = () => TH;
// default threat per light state (DESIGN-SETS light table). The shot spec's tension curve may override per shot.
export const STATE = { LF: 0.1, MM: 0.3, WF: 0.55, FD: 0.6, DK: 0.85, FL: -0.6, FC: 0.95, UC6: 0.35, UC15: 0.9 };
export const defs = () => baseDefs("erlking");
// the beat tint over the whole picture (cast included), last layer before the vignette (legend-mexico.mjs grade)
export function grade() {
  if (TH > 0.02) return `<rect width="${W}" height="${H}" fill="${mix("#ffffff", "#b6d8f0", TH)}" style="mix-blend-mode:multiply"/>`;
  if (TH < -0.02) return `<rect width="${W}" height="${H}" fill="#ff7a1a" opacity="${n(-TH * 0.2)}" style="mix-blend-mode:screen"/>`;
  return "";
}
export const vignette = () => `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;

const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const pt = (p) => `${n(p.x ?? p[0])},${n(p.y ?? p[1])}`;
const blobD = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };

export function lightBlobs(x, y, radii, col, alphas, seed = 1, squash = 1) {
  let s = "";
  radii.forEach((r, j) => {
    const a = Array.from({ length: 18 }, (_, i) => { const an = i / 18 * Math.PI * 2, rr = r * (1 + jit(seed + j * 31 + i, 0.07)); return { x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr * squash }; });
    s += `<path d="${blobD(a)}" fill="${col}" opacity="${n(alphas[j])}" style="mix-blend-mode:screen"/>`;
  });
  return s;
}
export function ink(d, w, seed = 1, k = 1, col = INK) {
  const da = Array.from({ length: 6 }, (_, i) => n((7 + hash(seed * 7 + i) * 30) * k)).join(" ");
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w * 1.9)}" stroke-dasharray="${da}" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>`;
}
export function wob(pts, seed = 1, amp = 4, per = 60) {
  const out = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], ax = a.x ?? a[0], ay = a.y ?? a[1], bx = b.x ?? b[0], by = b.y ?? b[1];
    const len = Math.hypot(bx - ax, by - ay), k = Math.max(1, Math.round(len / per)), nx = -(by - ay) / (len || 1), ny = (bx - ax) / (len || 1);
    for (let j = 0; j < k; j++) { const u = j / k, d = j === 0 ? 0 : jit(seed * 131 + i * 17 + j, amp); out.push({ x: lerp(ax, bx, u) + nx * d, y: lerp(ay, by, u) + ny * d }); }
  });
  return out;
}
// 2-3 hand-cut tone patches inside a box (use inside a clip-path group of the shape): big soft-edged blobs of the given colours at low opacity
export function patches(box, cols, seed = 1, count = 3, a = 0.35) {
  const [x0, y0, x1, y1] = box; let s = "";
  for (let i = 0; i < count; i++) {
    const cx = lerp(x0, x1, hash(seed + i * 7)), cy = lerp(y0, y1, hash(seed + i * 7 + 1)), rx = (x1 - x0) * (0.25 + 0.3 * hash(seed + i * 7 + 2)), ry = (y1 - y0) * (0.2 + 0.3 * hash(seed + i * 7 + 3));
    const p = Array.from({ length: 12 }, (_, j) => { const an = j / 12 * Math.PI * 2, rr = 1 + jit(seed + i * 19 + j, 0.18); return { x: cx + Math.cos(an) * rx * rr, y: cy + Math.sin(an) * ry * rr }; });
    s += `<path d="${blobD(p)}" fill="${cols[i % cols.length]}" opacity="${n(a)}"/>`;
  }
  return s;
}
export function dabs(box, count, seed, cols, len = 30, w = 6, a = 0.5) {
  const [x0, y0, x1, y1] = box; let s = "";
  for (let i = 0; i < count; i++) {
    const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 3 + 1)), L = len * (0.4 + hash(seed + i * 3 + 2)), an = jit(seed + i * 5, 0.3), ww = w * (0.5 + hash(seed + i * 7));
    s += `<path d="M${n(x)},${n(y)} l${n(L * Math.cos(an))},${n(L * Math.sin(an))}" stroke="${cols[i % cols.length]}" stroke-width="${n(ww)}" stroke-linecap="round" opacity="${n(a * (0.6 + 0.6 * hash(seed + i * 11)))}"/>`;
  }
  return s;
}
export function blades(x0, x1, yb, h, count, seed, cols, lean = 0) {
  let s = "";
  for (let i = 0; i < count; i++) {
    const x = lerp(x0, x1, hash(seed + i * 1.7)), hh = h * (0.5 + 0.7 * hash(seed + i * 2.3)), w = 3 + 6 * hash(seed + i * 3.1), l = lean * hh + jit(seed + i * 4.3, hh * 0.25);
    s += `<path d="M${n(x - w)},${n(yb)} Q${n(x + l * 0.4)},${n(yb - hh * 0.6)} ${n(x + l)},${n(yb - hh)} Q${n(x + l * 0.3 + w * 0.3)},${n(yb - hh * 0.5)} ${n(x + w)},${n(yb)} Z" fill="${cols[i % cols.length]}"/>`;
  }
  return s;
}
export function grain(seed = 1, a = 0.06) {
  let s = "";
  for (let i = 0; i < 260; i++) s += `<rect x="${n(hash(seed + i * 3.7) * W)}" y="${n(hash(seed + i * 5.1 + 2) * H)}" width="${n(2 + hash(i) * 3)}" height="${n(2 + hash(i + 9) * 3)}" fill="${i % 2 ? "#ffffff" : INK}" opacity="${n(a)}"/>`;
  return s;
}
export { INK, W, H, n, lerp, clamp, hash, mix };

// ---- ADDED by the king builder (T-K1, 3 Dec 2026): painterly figure helpers, shared by the king and (later) the daughters. Nothing above changed.
//   LK.smoothPath(pts, closed, ten)   Catmull-Rom through [x,y] points -> path d (ten 0.5 = round, 0.3 = tighter)
//   LK.taper(pts, w0, w1, swell, seed)  a brush stroke along a centreline: filled path d whose width runs w0 -> w1 and SWELLS by `swell` mid-stroke
//                                       (seeded wobble of the width: never an even tube). Fill it with the stroke colour.
//   LK.paint(pts, o)                  a painted form from a closed outline: shade base, lit shape pushed toward the moon (one hard shade crescent on the
//                                       far side), 2-3 tone patches inside, an inner moon-rim crescent, swelling ink on top. o { id (unique clip id, required),
//                                       fill, shade, rim, side (+1 moon screen-right), off (shade width), rimW, cols (patch colours), np, pa, seed, ink (width;
//                                       0 = none), kd (ink dash scale), ten, extra (svg drawn inside the clip: folds, dabs) }
const f2 = (v) => Math.round(v * 100) / 100, pt2 = (p) => `${f2(p.x ?? p[0])},${f2(p.y ?? p[1])}`;
export function smoothPath(pts, closed = true, ten = 0.5) {
  const N = pts.length; if (N < 3) return "M" + pts.map(pt).join("L") + (closed ? "Z" : "");
  const P = (i) => closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))], X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1];
  let d = `M${pt2(pts[0])}`; const last = closed ? N : N - 1;
  for (let i = 0; i < last; i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += `C${f2(X(p1) + (X(p2) - X(p0)) * ten / 3)},${f2(Y(p1) + (Y(p2) - Y(p0)) * ten / 3)} ${f2(X(p2) - (X(p3) - X(p1)) * ten / 3)},${f2(Y(p2) - (Y(p3) - Y(p1)) * ten / 3)} ${pt2(p2)}`; }
  return d + (closed ? "Z" : "");
}
export function taperPts(pts, w0, w1, swell = 0, seed = 1) {
  const N = pts.length, L = [], R = [], X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1];
  for (let i = 0; i < N; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = X(b) - X(a), dy = Y(b) - Y(a), l = Math.hypot(dx, dy) || 1, s = i / Math.max(1, N - 1);
    const w = Math.max(0.05, (lerp(w0, w1, s) + swell * Math.sin(Math.PI * s) * (0.7 + 0.6 * hash(seed + i * 3.3))) / 2);
    L.push([X(pts[i]) - dy / l * w, Y(pts[i]) + dx / l * w]); R.push([X(pts[i]) + dy / l * w, Y(pts[i]) - dx / l * w]);
  }
  return L.concat(R.reverse());
}
export const taper = (pts, w0, w1, swell = 0, seed = 1) => smoothPath(taperPts(pts, w0, w1, swell, seed), true, 0.4);
export function paint(pts, o = {}) {
  const ten = o.ten ?? 0.5, d = smoothPath(pts, true, ten), side = o.side ?? 1, off = o.off ?? 2, rw = o.rimW ?? 0, X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1];
  const xs = pts.map(X), ys = pts.map(Y), bx = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], sh = (dx, dy) => smoothPath(pts.map((p) => [X(p) + dx, Y(p) + dy]), true, ten);
  let s = `<clipPath id="${o.id}"><path d="${d}"/></clipPath><path d="${d}" fill="${o.shade ?? o.fill}"/><g clip-path="url(#${o.id})">`;
  if (o.shade) s += `<path d="${sh(side * off, -off * 0.3)}" fill="${o.fill}"/>`;
  if (o.cols) s += patches(bx, o.cols, o.seed ?? 1, o.np ?? 3, o.pa ?? 0.3);
  if (o.extra) s += o.extra;
  if (rw > 0 && o.rim) s += `<path fill-rule="evenodd" d="M${f2(bx[0] - 99)},${f2(bx[1] - 99)}H${f2(bx[2] + 99)}V${f2(bx[3] + 99)}H${f2(bx[0] - 99)}Z ${sh(-side * rw, rw * 0.35)}" fill="${o.rim}"/>`;
  s += `</g>`;
  if (o.ink !== 0) s += ink(d, o.ink ?? 0.8, o.seed ?? 1, o.kd ?? 0.25);
  return s;
}

// ---- PEOPLE palette (EP builder T-P1, 3 Dec 2026): ADDED keys only, same [relief, calm, threat] scheme; no existing value changed.
// Clothes and faces of the father, Lukas and the mother (DESIGN-PEOPLE 3-5), so the people lib takes every colour from M.
Object.assign(MOODS, {
  shirt: ["#fbe8c4", "#eadcd0", "#b4c4d4"], shirtS: ["#c89a88", "#a890a8", "#6a7a98"],
  breech: ["#d8ac72", "#b8987e", "#5a6a7a"], breechS: ["#9a6a4a", "#7a6070", "#34405a"],
  boot: ["#3a2026", "#2b1d2c", "#141a28"], bootL: ["#7a4a3a", "#5a4054", "#2e3c50"], bootTop: ["#8a4a26", "#6a3a32", "#33384a"],
  coatS: ["#5a3428", "#43303e", "#1c2838"],
  hatL: ["#7a4a40", "#5a4060", "#34405a"], band: ["#e0902f", "#c9772e", "#8a8a80"],
  beard: ["#4a2a1a", "#3a2416", "#1e2030"], beardL: ["#8a5a36", "#6b4a3e", "#3a4658"], grey: ["#b0a0a0", "#8a7f86", "#8090a0"],
  straw: ["#f4c868", "#d9b25a", "#a8b4b0"], strawS: ["#b8803a", "#a8823a", "#5a6a78"],
  trous: ["#6a4a44", "#4e4050", "#232c40"], shoe: ["#3a2a2a", "#2e2432", "#141a26"],
  bodice: ["#d86048", "#c35846", "#7a4a6a"], bodiceS: ["#82304a", "#6a284c", "#3a2a4a"],
  skirt: ["#3c4c98", "#2e3a78", "#1a2a4a"], skirtS: ["#232a62", "#1c2256", "#0e1a30"],
  apron: ["#fff0d6", "#eadccc", "#b8c8d4"], apronS: ["#d8b898", "#b0a0b4", "#7a8aa0"], cap: ["#fff4d0", "#f5e5c0", "#c8d8e4"],
  mHair: ["#a8703a", "#8a5a2e", "#3a3a4a"], mHairS: ["#6a4020", "#5a3a2a", "#222838"],
  lip: ["#c05a50", "#a5463f", "#6a5a7a"], mouthIn: ["#5a1a26", "#4a1a2a", "#1e1428"], tooth: ["#fff4e8", "#f0eaf0", "#e6edf2"],
  irisF: ["#5a3418", "#3a2416", "#2a2a3a"], irisL: ["#5a88b8", "#4a6a9a", "#6a90b8"], irisM: ["#6a4a24", "#5a4020", "#3a3a48"],
  eyeW: ["#fff4e6", "#f3ede6", "#e6eef6"], flush: ["#ff6040", "#e0503a", "#9a6a8a"], clasp: ["#d8d0d0", "#a9a7b0", "#a8b8c8"],
  rimC: ["#ffd8b8", "#cfe6ff", "#bfe9ff"], warm: ["#ffb060", "#ffa040", "#ff9a3a"],
  mitten: ["#f0304a", "#d8402f", "#b03a5a"], wool: ["#f4e4c8", "#eadfc8", "#c4d0dc"],
});
mood(TH);

// ---- ADDED by the king builder (T-K2, 3 Dec 2026): file weight only, the picture is unchanged. Nothing above changed.
//   LK.compact(svg, { dec, id })   rounds every path d to `dec` decimals (1 is enough below k 5 px per u), turns each LK.ink pair (solid + dashed copy of the same
//                                   d) into one path + a <use> (the dashed copy inherits its width from the use), and lets every clipPath <use> the filled path
//                                   that has the same d (LK.paint and the libs' clipG pattern). id = a prefix unique in the page (e.g. the lib's next clip id).
export function compact(svg, o = {}) {
  const dec = o.dec ?? 1, p = 10 ** dec, pre = o.id ?? "lkc";
  const r = (v) => (Math.round(+v * p) / p).toString().replace(/^(-?)0\./, "$1.");
  let s = svg.replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/-?\d*\.\d+/g, r)}"`), i = 0;
  s = s.replace(/<path d="([^"]*)" fill="none" stroke="([^"]*)" stroke-width="([^"]*)" stroke-linejoin="round" stroke-linecap="round"\/><path d="\1" fill="none" stroke="\2" stroke-width="([^"]*)" stroke-dasharray="([^"]*)" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"\/>/g,
    (m, d, c, w, w2, da) => { const id = `${pre}i${i++}`; return `<g stroke-width="${w}"><path id="${id}" d="${d}" fill="none" stroke="${c}" stroke-linejoin="round" stroke-linecap="round"/></g><use href="#${id}" stroke-width="${w2}" stroke-dasharray="${da}" opacity="0.55"/>`; });
  s = s.replace(/<path d="([^"]*)" fill="([^"]*)"\/><clipPath id="([^"]*)"><path d="\1"\/><\/clipPath>/g, (m, d, f, id) => `<path id="${id}s" d="${d}" fill="${f}"/><clipPath id="${id}"><use href="#${id}s"/></clipPath>`);
  s = s.replace(/<clipPath id="([^"]*)"><path d="([^"]*)"\/><\/clipPath><path d="\2" fill="([^"]*)"\/>/g, (m, id, d, f) => `<clipPath id="${id}"><use href="#${id}s"/></clipPath><path id="${id}s" d="${d}" fill="${f}"/>`);
  return s;
}

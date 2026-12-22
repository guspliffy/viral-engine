// The Unquiet Grave: SET A, the churchyard (every view with set "yard" in legend-ug-plan.mjs). Brief S1, 22 Dec 2026. Typed from key-I1 / I2 / I3, backdrop always in the I1 order: yew left, church + stone right.
// ============================== USAGE ==============================
//   import { yard, turf } from "./legend-ug-yard.mjs";      per frame: UG.resetIds(); UG.mood("tender" | "cold") FIRST; then ONCE per frame
//   const Y = yard(view, t, st) -> { back, mid, front, over, at, sink }   svg strings, frame px at push 0, 80 px bleed on every side (CUT: down to y 2300, TOP with run: down to y 2900). t in seconds: grass, mist, clouds, twigs, window move by themselves.
//   DRAW ORDER: Y.back -> [people A] -> Y.mid -> [people B] -> Y.front -> Y.over -> UG.grade / vignette / grain. mid is "" where a view does not need it. ALWAYS draw back (it holds the ids the other layers use).
//   at = the plan's anchors of the view + the extras below. No set layer covers a face; front = near rim, near grass, near bars only.
//   st, all optional:
//     every view  night 1..5 (default from the view): clouds, mist and the height of the moon shift a little | wind 0..2 (default 1) | seed
//     SIDE, TWO   open 0..1 (default 1) the split turf. ALL people between back and front (mid = ""). front = near lip of earth (y >= 1400 in SIDE) + near grass: her neck, hair ends and the foot of her sleeve go behind it. at.rim = { x, y } where her sleeve comes out
//     TOP         run 0 | 1: 1 adds the 900 px of earth under the picture for 3A (move the camera with UP.push dy 0 -> -900). at.run = [[x, y] ...] = the way of the tear: cheek -> edge -> crack -> down. Her head + hair between back and front (front = blades + crumbs at the rim only)
//     HANDIN      dress 0 | 1 (default 1): a stretch of her white dress under the hand (0 = you draw it). run 0..1000: px the earth goes by (3A flows on into 3B)
//     CUT         closed 0 | 1 (1 = 15A: turf shut, hollow wholly below). at.hollow = { x, y, w, h }. Rose's body + head and Tom between back and front (front = one low row of grass on the turf line, under 34 px near the faces)
//     KISS        night 1 | 2 | 3: 1 turf and grass under her chin (shot 6), 2 grass low at the bottom (9A), 3 only sky, moon, twigs (9B)
//     SINK        sink 0..1: the grass closes over the face from chin to brow, a ring of bent blades runs outward. Rose's head: `<g clip-path="${Y.sink.clip}">head</g>` between back and mid (hair too); mid = the grass that grows shut; then the three lobes + his hand; front = the tuft before the fingers.  at.open = 0..1 what is still open
//     TOMFACE, ONIONEYES   nothing; person between back and front (front = "")
//     UNDER       jump 0..1 (crumbs jump off when the eyes snap open: 0 -> 1 in ~0.4 s). Head between back and front; front = pressed earth all round + two thin roots over brow and jaw (never over eyes or mouth)
//     COAT, NELL, SLEEVE, BEAMS   people between back and front. NELL + BEAMS + SLEEVE: lantern { x, y, level 0..1 } (default the plan's, level 1): warm pool on grass and stones; level follows your lantern
//     GATE        gate 0..1 (0 open toward us, 1 shut), lantern { x, y, level }. ORDER: back, NELL + her lantern, mid (the iron leaf), TOM, front (near grass), over (bar shadows that turn with the lantern). at.latch = { x, y } the free edge at hand height (his hands push there), at.bolt, at.bars = [x ...], at.lane = [[x, y, s] ...] her light going away (s = scale)
//     STONETOP    frost 0..1 (default .6, moonlight on the edge). back = sky + the whole stone; onion, knife, hand on it; front = moss + two blades at the near edge below y 1260. at.top = { y0, y1 } the lit top face
//     LOW         people between back and front (front = tall black grass in the two lower corners, x < 300 and x > 800, y > 1380)
//     CRAWL       foot 0..1 (0 the roots hold, .5 they tear, 1 foot out: clods fly), footAt { x, y } (default the plan's foot; the roots reach to it), push 0..1 (the drag marks of his heels grow). back = field, crushed grass, hole; front = near lip of the hole, roots over the ankle, low grass. at.hole = { x, y, w, h }
//   turf(view, { open, t }) -> { back, front } = the same split turf alone (SIDE, TWO).
//   PIECES for other pictures: sky(o) moon(o) church(x, y, s, t) yewTree(tf, t) twig(x, y, ang, len, t, seed) wall(o) stone({ x, y, w, h }) bush field frontGrass daisy mist clods roots pebble soil: args at each function.
import * as UG from "./legend-ug-look.mjs";
import * as UP from "./legend-ug-plan.mjs";
const { M, E, hash, lerp, clamp, mix, smoothPath, taper, uid } = UG;
const f1 = (v) => Math.round(v * 10) / 10, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const J = (s, a = 1) => (hash(s) * 2 - 1) * a, ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const F = (d, f, op = 1, x = "") => `<path d="${d}" fill="${f}"${op < 1 ? ` opacity="${f1(op * 100) / 100}"` : ""}${x}/>`;
const S = (d, w, c = E.ink, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;
const FS = (d, f, w, c = E.ink) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"/>`;   // outline under the fill, one path
const sm = (pts, closed = true, ten = 0.5) => smoothPath(pts, closed, ten);
const poly = (pts, z = "Z") => "M" + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + z;
const T = (x, y, s, inner, r = 0) => `<g transform="translate(${f1(x)} ${f1(y)})${r ? `rotate(${f1(r)})` : ""}${s === 1 ? "" : `scale(${f1(s * 1000) / 1000})`}">${inner}</g>`;
const blobPts = (cx, cy, rx, ry, seed, amp = 0.12, N = 10) => Array.from({ length: N }, (_, i) => { const a = i / N * PI * 2 + J(seed + 0.7, 0.4), r = 1 + J(seed + i * 13.7, amp); return [cx + cos(a) * rx * r, cy + sin(a) * ry * r]; });
const blob = (cx, cy, rx, ry, seed, amp, N) => sm(blobPts(cx, cy, rx, ry, seed, amp, N), true, 0.5);
const inkG = () => mix(E.ink, M.grassD, 0.35), navy = () => mix(M.needleD, E.ink, 0.3);   // the line round grass, the black of the tree
let WIND = 1;

// ---------- sky: flat bands of night, streaks of cloud, few stars
export function sky(o = {}) {
  const id = uid("sk"), y1 = o.y1 ?? 2000, t = o.t ?? 0, sd = o.seed ?? 1; let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.nightHi}"/><stop offset=".3" stop-color="${M.night}"/><stop offset="1" stop-color="${M.night2}"/></linearGradient><rect x="-80" y="-80" width="1240" height="${y1 + 80}" fill="url(#${id})"/>`;
  for (let i = 0; i < (o.stars ?? 16); i++) { const x = hash(sd + i * 3.1) * 1160 - 40, y = hash(sd + i * 5.3) * y1 * 0.62, r = 1.6 + 2.4 * hash(sd + i); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${M.star}" opacity="${f1((0.35 + 0.25 * sin(t * (1 + hash(i)) + i)) * 100) / 100}"/>`; }
  if (o.moon) s += moon(o.moon, t);
  for (const [x, y, w, h] of o.clouds ?? []) { const px = x + ((t * 5) % 400) - 6, d = `M${f1(px - w / 2)} ${f1(y)}Q${f1(px - w * 0.1)} ${f1(y - h)} ${f1(px + w * 0.2)} ${f1(y - h * 0.5)}Q${f1(px + w * 0.36)} ${f1(y - h * 0.55)} ${f1(px + w / 2)} ${f1(y)}Q${f1(px + w * 0.1)} ${f1(y + h * 0.9)} ${f1(px - w / 2)} ${f1(y)}Z`; s += F(d, mix(M.cloud, M.star, 0.12), 0.85); }
  return s;
}
const PITS = [[-0.52, -0.32, 0.19, 0.15], [0.33, -0.35, 0.24, 0.2], [-0.64, 0.31, 0.13, 0.19], [0.13, 0.41, 0.12, 0.06], [0.64, 0.24, 0.1, 0.13], [0.78, -0.06, 0.07, 0.08], [-0.15, 0.03, 0.06, 0.05], [-0.29, -0.73, 0.14, 0.1], [-0.84, -0.08, 0.05, 0.06], [-0.36, 0.5, 0.06, 0.06], [-0.05, 0.71, 0.05, 0.03], [0.1, -0.68, 0.05, 0.04], [0.34, 0.68, 0.08, 0.05]];
export function moon({ x, y, r, a = 1 }, t = 0) {   // two flat halo rings, disc, craters with a lit lower lip
  const b = 1 + 0.012 * sin(t * 0.9); let s = `<circle cx="${x}" cy="${y}" r="${f1(r * 1.48 * b)}" fill="${M.halo}" opacity="${0.24 * a}"/><circle cx="${x}" cy="${y}" r="${f1(r * 1.23 * b)}" fill="${M.halo}" opacity="${0.42 * a}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${M.moonDisc}"/>`;
  const cr = `M${f1(x - r * 0.7)} ${f1(y + r * 0.714)}A${r} ${r} 0 0 0 ${f1(x + r * 0.966)} ${f1(y - r * 0.259)}A${f1(r * 1.02)} ${f1(r * 1.02)} 0 0 1 ${f1(x - r * 0.7)} ${f1(y + r * 0.714)}Z`;
  s += F(cr, M.moonPit, 0.45);
  PITS.forEach(([px, py, a1, b1], i) => { const d = blob(x + px * r, y + py * r, a1 * r, b1 * r, i * 7 + 3, 0.12, 8); s += F(d, M.moonPit, 0.9); if (a1 > 0.09) s += F(blob(x + (px + a1 * 0.25) * r, y + (py + b1 * 0.3) * r, a1 * r * 0.55, b1 * r * 0.5, i * 5, 0.15, 7), M.moonDisc, 0.6); });
  return s;
}
// ---------- church: drawn in the px of key-I1 (origin = foot of the gable, 200 px wide, 210 px high), s = scale
export function church(x, y, s = 1, t = 0) {
  const lw = 2.7 / Math.max(0.7, s) ** 0.5, fl = 0.92 + 0.05 * sin(t * 7.1) * sin(t * 2.3) + 0.03 * sin(t * 13); let g = "";
  const A = (p, f) => F(poly(p), f) + S(poly(p), lw);
  g += A([[88, 0], [88, -190], [108, -184], [108, 0]], M.churchD) + A([[32, 0], [32, -178], [30, -190], [41, -190], [41, -182], [50, -182], [50, -190], [60, -190], [60, -182], [69, -182], [69, -190], [79, -190], [79, -182], [88, -182], [88, 0]], M.church);
  for (const [px, h] of [[36, 208], [86, 210], [104, 200]]) g += A([[px - 5, -186], [px - 4, -196], [px, -h], [px + 4, -196], [px + 5, -186]], M.churchD);
  g += F("M54 -122V-142Q60 -156 66 -142V-122Z", mix(M.churchD, E.ink, 0.6)) + S("M32 -166H88M88 -166L108 -162", lw * 0.7);
  g += A([[-110, 0], [-110, -58], [2, -53], [2, 0]], mix(M.church, M.churchD, 0.5));
  g += A([[-112, -56], [-78, -108], [36, -108], [0, -52]], mix(M.croof, M.needleD, 0.35));
  let tl = ""; for (let r = 1; r < 4; r++) { const u = r / 4, xl = lerp(-78, -112, u), xr = lerp(36, 0, u), yy = lerp(-108, -54, u); tl += `M${f1(xl)} ${f1(yy)}L${f1(xr)} ${f1(yy)}`; for (let i = 0; i < 6; i++) { const px = lerp(xl, xr, (i + (r % 2) * 0.5 + 0.2) / 6.2); tl += `M${f1(px)} ${f1(yy)}l-7 13`; } } g += S(tl, lw * 0.55, mix(M.churchD, E.ink, 0.35));
  g += A([[0, 0], [0, -52], [35, -110], [68, -52], [68, 0]], M.church) + S("M-4 -48L35 -112L72 -48", lw * 1.3) + F("M-78 -108l3 -14l5 14Z", M.churchD);
  let br = ""; for (let i = 0; i < 22; i++) { const px = i < 12 ? 36 + hash(i * 3) * 46 : -104 + hash(i * 3) * 160, py = i < 12 ? -20 - hash(i * 7) * 130 : -8 - hash(i * 7) * 36; br += `M${f1(px)} ${f1(py)}h${f1(5 + 5 * hash(i))}`; } g += S(br, lw * 0.6, M.churchL, 0.8) + S("M35 -178V-4M4 -48L34 -98", lw * 0.6, M.churchL, 0.7);
  g += F("M18 -18V-42Q21 -58 32 -64Q43 -58 46 -42V-18Z", E.ink) + `<path d="M22 -21V-42Q24 -53 32 -58Q40 -53 42 -42V-21Z" fill="${mix(M.churchWin, E.flameCore, 0.15 + 0.2 * fl)}"/>` + S("M32 -57V-21M22 -38H42", 1.8, mix(M.churchWin, E.ink, 0.65)) + `<path d="M12 -12V-42Q16 -64 32 -72Q48 -64 52 -42V-12Z" fill="${M.churchWin}" opacity="${f1(0.16 * fl * 100) / 100}"/>`;
  return T(x, y, s, g);
}
export function bush(x, y, w, h, seed, col, o = {}) {   // a round leafy silhouette: bumps along an arch
  const N = Math.max(7, Math.round((w + h) / (o.b ?? 26))); let d = `M${f1(x - w / 2)} ${f1(y)}`, px = x - w / 2, py = y;
  for (let i = 1; i <= N; i++) { const a = PI - i / N * PI, r = 1 + J(seed + i * 3.7, 0.13) + (i % 3 === 0 ? 0.08 : 0), nx = i === N ? x + w / 2 : x + cos(a) * w / 2 * r, ny = i === N ? y : y - Math.pow(sin(a), 0.7) * h * r, L = Math.hypot(nx - px, ny - py) * 0.56; d += `A${f1(L)} ${f1(L)} 0 0 1 ${f1(nx)} ${f1(ny)}`; px = nx; py = ny; }
  let s = F(d + "Z", col); const lt = o.light ?? mix(col, M.night2, 0.28); let q = ""; for (let i = 0; i < N * 0.8; i++) { const bx = x + J(seed + i * 5.1, w * 0.36), by = y - h * (0.2 + 0.6 * hash(seed + i * 7.3)) * (1 - Math.abs(bx - x) / w); q += `M${f1(bx)} ${f1(by)}q${f1(8)} -9 16 0`; }
  return s + S(q, o.lw ?? 3, lt, 0.7);
}
// ---------- the yew: one spray symbol (100 long along +x), used many times
let KIT = null;
function kit() {
  const a = uid("sp"), b = uid("dy"); let d = ""; const leaf = (x, y, an, L, w) => { const c = cos(an), s = sin(an), q = (u, v) => `${f1(x + c * u - s * v)} ${f1(y + s * u + c * v)}`; d += `M${q(0, 0)}Q${q(L * 0.55, -w)} ${q(L, 0)}Q${q(L * 0.55, w)} ${q(0, 0)}Z`; };
  for (let i = 0; i < 7; i++) { const u = i / 7, y = 9 * u * u; for (const k of [-1, 1]) leaf(100 * u, y, k * (1.0 - 0.36 * u) + 0.1, 33 * (1 - 0.38 * u) * (0.85 + 0.3 * hash(i * 3 + k)), 9.6); } leaf(92, 8, 0.2, 28, 8.5);
  let p = ""; for (let i = 0; i < 5; i++) { const an = i / 5 * PI * 2 - 1.5 + J(i + 4, 0.1), c = cos(an), s = sin(an), q = (u, v) => `${f1(c * u - s * v)} ${f1((s * u + c * v) * 0.88)}`; p += `M${q(2, 0)}C${q(4, -9)} ${q(16, -10)} ${q(18, -3)}C${q(20, 5)} ${q(8, 9)} ${q(2, 0)}Z`; }
  KIT = { spray: a, daisy: b }; return `<defs><path id="${a}" d="${d}M0 -2L100 6L100 10L0 3Z"/><g id="${b}">${S(p, 4.5, inkG())}${F(p, M.daisy)}<ellipse rx="6" ry="5" fill="${M.daisyC}"/></g></defs>`;
}
export const spray = (x, y, ang, len, col, t = 0, seed = 1) => `<use href="#${KIT.spray}" transform="translate(${f1(x)} ${f1(y)})rotate(${f1(ang + WIND * 1.6 * sin(t * 1.05 + seed * 1.7 + x * 0.004))})scale(${f1(len) / 100} ${f1(len * (seed % 2 ? 1 : -1)) / 100})" fill="${col}"/>`;
export function daisy(x, y, s = 1, t = 0, stem = 0, r = 0) { const w = WIND * 2.2 * sin(t * 1.2 + x * 0.01); return (stem ? S(`M${f1(x)} ${f1(y + stem)}Q${f1(x + 3)} ${f1(y + stem * 0.5)} ${f1(x + w)} ${f1(y)}`, 4 * s, mix(M.grassTip, M.grassD, 0.45)) : "") + `<use href="#${KIT.daisy}" transform="translate(${f1(x + w)} ${f1(y)})rotate(${f1(r + J(x, 40))})scale(${f1(s * 100) / 100})"/>`; }
const berries = (x, y, r, k = 3, sd = 1) => { let s = ""; for (let i = 0; i < k; i++) { const a = i * 2.2 + sd, bx = x + (k > 1 ? cos(a) * r * 1.1 : 0), by = y + (k > 1 ? sin(a) * r * 1.05 : 0); s += `<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(r)}" fill="${M.berry}" stroke="${navy()}" stroke-width="${f1(r * 0.3)}"/><circle cx="${f1(bx - r * 0.3)}" cy="${f1(by - r * 0.35)}" r="${f1(r * 0.24)}" fill="${mix(M.berry, M.daisy, 0.45)}"/>`; } return s; };
const SPR = [[285, 318, 28, 190, 1], [340, 330, 62, 130, 0], [262, 312, 78, 92, 0], [390, 350, 48, 120, 1], [420, 335, 14, 90, 0], [360, 220, 24, 175, 1], [420, 238, 48, 110, 0], [400, 228, 12, 130, 0], [500, 172, 18, 135, 1], [560, 190, 48, 80, 0], [500, 108, 16, 80, 0], [540, 0, 32, 140, 1], [580, 10, 8, 90, 1], [480, 60, 28, 90, 0], [205, 96, 74, 100, 0], [250, 80, 84, 100, 0], [172, 105, 62, 62, 1], [130, 140, 100, 82, 1],
  [20, -10, 100, 120, 1], [105, -20, 96, 110, 1], [190, -30, 88, 125, 1], [275, -20, 74, 110, 1], [355, -30, 98, 122, 1], [420, -30, 60, 110, 1], [-20, 40, 84, 90, 0], [320, 230, 100, 70, 0], [470, -30, 88, 90, 0], [630, -20, 40, 130, 1],
  [0, -130, 96, 130, 1], [90, -190, 80, 130, 1], [190, -140, 100, 120, 1], [290, -200, 84, 130, 1], [390, -140, 70, 130, 1], [480, -210, 60, 130, 1], [560, -130, 40, 130, 1], [590, -250, 30, 120, 1], [40, -290, 90, 130, 1], [220, -300, 80, 130, 1], [400, -310, 70, 130, 1]];
export function yewTree(t = 0, o = {}) {   // px of key-I1; place it with T() / o.x o.y o.s
  const nv = navy(), br = (p, a, b, sw = 0) => taper(p, a, b, sw, 3); let s = "";
  s += F("M-300 560L160 560C130 470 122 400 190 330C230 300 250 290 268 276L240 190C160 230 140 250 110 270C80 160 90 60 130 -90L-300 -90Z", nv);
  s += F([br([[70, 400], [150, 285], [250, 225], [335, 160], [430, 85], [580, 5], [680, -60]], 112, 16), br([[170, 330], [240, 304], [300, 316], [370, 335], [450, 392]], 34, 6), br([[340, 160], [420, 160], [500, 172], [600, 212]], 24, 5), br([[250, 235], [330, 212], [400, 224], [505, 285]], 20, 4), br([[430, 85], [500, 98], [570, 124]], 16, 4), br([[60, 140], [150, 50], [260, -20], [380, -90]], 60, 20), br([[210, 215], [225, 130], [270, 60], [360, -10]], 34, 14)].join(""), nv);
  s += F("M-300 -420L640 -420L560 -90C540 -30 470 10 380 14C340 60 250 40 215 90C170 70 120 130 80 90L-300 130Z", nv);
  const bk = (p, a, b, sw = 0) => { const d = taper(p, a, b, sw, 5); return F(d, M.yew) + S(sm(p.map((q, i) => [q[0] - a * 0.2 * (1 - i / p.length), q[1]]), false), Math.max(2, a * 0.09), mix(M.yew, M.yewL, 0.5), 0.8) + S(sm(p.map((q, i) => [q[0] + a * 0.16 * (1 - i / p.length), q[1] + 3]), false), Math.max(2, a * 0.07), M.yewD); };
  s += bk([[-28, 520], [-8, 330], [48, 190], [112, 108], [208, 66]], 46, 3, 8) + bk([[52, 520], [44, 390], [26, 270], [58, 118]], 38, 3, 6) + bk([[112, 520], [92, 410], [128, 305], [208, 248], [304, 201]], 50, 3, 8) + bk([[24, 190], [40, 80], [46, -80]], 26, 40, 4) + bk([[84, 420], [82, 300], [96, 212]], 20, 3, 4) + bk([[-70, 520], [-60, 300], [-20, 160], [0, 20]], 40, 20);
  s += F("M64 470Q58 430 66 400Q76 440 64 470ZM10 380Q18 340 38 316Q34 356 10 380ZM222 252Q246 232 268 226Q250 250 222 252ZM112 372Q118 336 134 322Q134 352 112 372Z", nv);
  const dk = mix(nv, M.needleD, 0.2); for (const [i, [x, y, a, l]] of SPR.entries()) s += spray(x, y, a, l * 1.16, dk, t, i);
  for (const [i, [x, y, a, l, k]] of SPR.entries()) if (k) s += spray(x + 6, y + 2, a + 2, l * 0.86, mix(M.needle, M.needleD, i % 3 ? 0.25 : 0), t, i);
  s += berries(240, 72, 10, 3) + berries(158, 178, 9, 1) + berries(182, 160, 9, 2, 3) + berries(548, 34, 9, 3, 2) + berries(502, 168, 8, 3, 4) + berries(288, 322, 8, 1) + berries(422, 326, 9, 1) + berries(414, 4, 8, 1) + berries(608, 44, 8, 1);
  return o.s ? T(o.x ?? 0, o.y ?? 0, o.s, s, o.r ?? 0) : s;
}
export function twig(x, y, ang, len, t = 0, seed = 1, o = {}) {   // one hanging branch with sprays and berries (close views)
  const a = ang * PI / 180, nv = navy(), pt = (u) => [x + cos(a) * len * u, y + sin(a) * len * u + len * 0.12 * u * u];
  let s = F(taper([pt(0), pt(0.35), pt(0.7), pt(1)], len * 0.06, 3, 2, seed), nv), q = ""; const N = o.n ?? 6;
  for (let i = 0; i < N; i++) { const u = 0.16 + 0.84 * i / (N - 1), k = i % 2 ? 1 : -1, [px, py] = pt(u), l = len * (0.42 - 0.12 * u), an = ang + (i === N - 1 ? 0 : k * (44 - 14 * u)); s += spray(px, py, an, l * 1.15, mix(nv, M.needleD, 0.4), t, seed + i); if (i % 3 !== 1) q += spray(px, py, an + 2, l * 0.85, i % 2 ? M.needle : mix(M.needle, M.grassL, 0.25), t, seed + i); if (hash(seed + i * 3) > 0.5) q += berries(px + 6, py + 12, len * 0.022, 1 + (i % 3), i); }
  return s + q;
}
// ---------- dry-stone wall: x0..x1, top yl -> yr, foot bl -> br (perspective), rows of rounded stones, lichen
export function wall({ x0 = -80, x1 = 1160, yl, yr = yl, bl, br = bl, rows = 4, seed = 1, lw = 3, lichen = 0.16, dark = 0 }) {
  const top = (x) => lerp(yl, yr, (x - x0) / (x1 - x0)), bot = (x) => lerp(bl, br, (x - x0) / (x1 - x0)), D = mix(M.wallD, E.ink, 0.12); let s = F(poly([[x0, top(x0) + 6], [x1, top(x1) + 6], [x1, bot(x1)], [x0, bot(x0)]]), D), hi = "", li = "", li2 = ""; const by = {};
  for (let r = 0; r < rows; r++) { let x = x0 - 40 * hash(seed + r); let i = 0; while (x < x1) { const h = (bot(x) - top(x)) / rows, w = h * (1.1 + 1.3 * hash(seed + r * 31 + i * 7)), y = top(x) + h * r + (r ? 0 : J(seed + i * 3, h * 0.16)), g = h * 0.05 + 1, c = i * 5 + r, x2 = x + w - g, y2 = top(x) + h * (r + 1) - g, k = h * 0.24, q = (n) => J(seed + r * 17 + i * 11 + n, h * 0.09);
      const d = `M${f1(x + k)} ${f1(y + q(1))}L${f1(x2 - k)} ${f1(y + q(2))}Q${f1(x2)} ${f1(y)} ${f1(x2 + q(3))} ${f1(y + k)}L${f1(x2 + q(4))} ${f1(y2 - k)}Q${f1(x2)} ${f1(y2)} ${f1(x2 - k)} ${f1(y2 + q(5) * 0.5)}L${f1(x + k)} ${f1(y2)}Q${f1(x)} ${f1(y2)} ${f1(x)} ${f1(y2 - k)}L${f1(x + q(6))} ${f1(y + k)}Q${f1(x)} ${f1(y)} ${f1(x + k)} ${f1(y + q(1))}Z`;
      const v = Math.floor(hash(seed + c * 3.3) * 4); by[v] = (by[v] ?? "") + d; if (hash(seed + c * 1.9) > 0.35) hi += `M${f1(x + k)} ${f1(y + h * 0.16)}h${f1(w * 0.4)}`;
      if (hash(seed + c * 7.7) < lichen * (r ? 0.6 : 1.5)) { li += blob(x + w * 0.45, y + h * 0.26, w * 0.34, h * 0.2, seed + c, 0.3, 9); li2 += blob(x + w * 0.4, y + h * 0.22, w * 0.12, h * 0.08, seed + c + 5, 0.2, 6); } x += w; i++; } }
  const cs = [mix(M.wall, M.wallD, 0.3), M.wall, mix(M.wall, M.wallL, 0.3), mix(M.wall, M.wallL, 0.55)]; for (const v in by) s += F(by[v], mix(cs[v], M.wallD, dark)); return s + S(hi, lw * 0.9, mix(M.wallL, M.star, 0.15), 0.55) + F(li, mix(M.lichen, M.wall, 0.25), 0.9) + F(li2, M.stoneL, 0.5);
}
// ---------- gravestone: x, y = centre, w, h = whole box; chamfered corners, flat top edge, side face right, NO lettering. o: sink (px of the foot in the grass), lw, seed, lichen, side
export function stone({ x, y, w, h, seed = 1, lw = 7, lichen = 1, lean = 0, light = 0 }) {
  const X = (u) => x - w / 2 + u * w, Y = (v) => y - h / 2 + v * h, p = (a) => a.map(([u, v]) => [X(u), Y(v)]), c = uid("st"), fd = poly(p([[0, 1.03], [0, 0.24], [0.02, 0.18], [0.125, 0.11], [0.155, 0.07], [0.73, 0.02], [0.79, 0.07], [0.855, 0.155], [0.845, 1.03]]));
  let s = F(poly(p([[0.855, 0.155], [1, 0.12], [0.98, 1.03], [0.845, 1.03]])), M.stoneD) + F(poly(p([[0.155, 0.07], [0.24, 0.045], [0.77, -0.01], [1, 0.12], [0.855, 0.155], [0.73, 0.02]])), mix(M.stoneL, M.star, 0.22)) + F(fd, M.stone) + `<clipPath id="${c}"><path d="${fd}"/></clipPath><g clip-path="url(#${c})">`;
  s += F(blob(X(0.12), Y(0.75), w * 0.3, h * 0.5, seed + 3, 0.16, 9), M.stoneD, 0.4) + F(blob(X(0.62), Y(0.3), w * 0.3, h * 0.2, seed + 8, 0.2, 9), M.stoneL, 0.22);
  let a = "", b = "", d = ""; const N = Math.round(20 + w * h / 6500); for (let i = 0; i < N; i++) { const px = X(hash(seed + i * 3.1) * 0.86), py = Y(0.08 + hash(seed + i * 5.3) * 0.94), r = Math.min(w, h) * (0.012 + 0.035 * hash(seed + i * 7) ** 2); if (i % 3 === 0) a += blob(px, py, r * 1.3, r * 1.7, seed + i, 0.25, 6); else if (i % 3 === 1) b += `M${f1(px)} ${f1(py)}h${f1(r * 1.4)}`; else d += `M${f1(px)} ${f1(py)}l${f1(J(i, r))} ${f1(r)}`; }
  s += F(a, mix(M.stoneD, E.ink, 0.12), 0.65) + S(b, lw * 0.4, M.stoneL, 0.75) + S(d, lw * 0.35, mix(M.stoneD, E.ink, 0.3), 0.7);
  if (light) s += F(poly(p([[0.66, 0], [0.9, 0], [0.9, 1.1], [0.72, 1.1]])), E.glowSpot, light * 0.3);
  s += "</g>";
  let l = "", l2 = ""; if (lichen) { for (const [u, v, r] of [[0.77, 0.12, 0.055], [0.81, 0.19, 0.05], [0.76, 0.58, 0.052], [0.67, 0.66, 0.038], [0.72, 0.74, 0.05], [0.77, 0.82, 0.045], [0.66, 0.84, 0.025], [0.58, 0.92, 0.035], [0.08, 0.2, 0.05], [0.04, 0.28, 0.035], [0.8, 0.68, 0.03]]) { l += blob(X(u), Y(v), r * w * 1.25, r * w * 1.3, seed + u * 50 + v * 9, 0.24, 9); if (r > 0.04) l2 += blob(X(u - 0.01), Y(v) - r * w * 0.3, r * w * 0.5, r * w * 0.4, seed + u * 9, 0.2, 6); } s += F(l, M.lichen) + F(l2, mix(M.lichen, M.daisy, 0.35), 0.8); }
  const out = poly(p([[0, 1.03], [0, 0.24], [0.02, 0.18], [0.125, 0.11], [0.155, 0.07], [0.24, 0.045], [0.77, -0.01], [1, 0.12], [0.98, 1.03]]), "");
  s += S(out, lw) + S(poly(p([[0.155, 0.07], [0.73, 0.02], [0.79, 0.07], [0.855, 0.155], [0.845, 1.03]]), ""), lw * 0.55) + S(poly(p([[0.855, 0.155], [1, 0.12]]), ""), lw * 0.55) + S(poly(p([[0.02, 0.26], [0.02, 0.9]]), ""), lw * 0.45, M.stoneL, 0.8);
  return lean ? `<g transform="rotate(${lean} ${f1(x)} ${f1(y + h / 2)})">${s}</g>` : s;
}
// ---------- grass
const sway = (t, x, h, sd) => WIND * h * (0.045 * sin(t * 1.15 - x * 0.006 + sd * 0.9) + 0.016 * sin(t * 2.7 + sd * 2.1));
const bladeD = (x, y, h, w, l) => `M${f1(x - w * 0.22)} ${f1(y)}q${f1(-w * 0.3 + l * 0.08)} ${f1(-h * 0.58)} ${f1(w * 0.22 + l)} ${f1(-h)}q${f1(-l * 0.5 + w * 0.36)} ${f1(h * 0.42)} ${f1(-l + w * 0.2)} ${f1(h)}z`;   // thin: narrow foot, belly, point
const sickle = (x, y, h, w, l) => { const s = l < 0 ? -1 : 1, L = Math.abs(l), q = (a, b) => `${f1(x + s * a)} ${f1(y - b)}`; return `M${q(-w * 0.13, 0)}C${q(-w * 0.7, h * 0.36)} ${q(L * 0.34 - w * 0.36, h * 0.84)} ${q(L, h)}C${q(L * 0.62, h * 0.74)} ${q(w * 0.66 + L * 0.12, h * 0.4)} ${q(w * 0.13, 0)}`; };   // near: the broad bent blade of key-I1
// one row of thin blades, merged per colour. o: lean, cap(x) = highest y the tips may reach, skip(x) -> true, w
export function row(x0, x1, y, h, N, seed, cols, t = 0, o = {}) {
  const ds = cols.map(() => ""); for (let i = 0; i < N; i++) { const x = lerp(x0, x1, (i + hash(seed + i * 1.7)) / N); if (o.skip?.(x)) continue; const yy = typeof y === "function" ? y(x) : y; let hh = h * (0.5 + 0.65 * hash(seed + i * 2.3)); if (o.cap) hh = Math.min(hh, yy - o.cap(x)); if (hh < 5) continue; const l = J(seed + i * 4.3, hh * 0.38) + (o.lean ?? 0) * hh + sway(t, x, hh, seed + (i % 5)); ds[Math.floor(hash(seed + i * 9.1) * cols.length)] += bladeD(x, yy + (o.jy ?? 0.3) * h * (hash(seed + i * 6.1) - 0.3), hh, (o.w ?? Math.max(4, h * 0.14)) * (0.7 + 0.6 * hash(seed + i * 3.9)), l); }
  return ds.map((d, i) => (d ? F(d, cols[i]) : "")).join("");
}
// a big near sickle blade: ink line, a darker inner side, a light fold
export function big(x, y, h, w, l, col, t = 0, sd = 1, lw = 4.5) {
  const L = l + sway(t, x, h, sd) * 0.8, d = sickle(x, y, h, w, L), s = L > 0 ? 1 : -1, two = hash(sd * 3.7 + x) > 0.45;
  return FS(d + "Z", col, lw * 1.7, inkG()) + (two ? F(sickle(x + s * w * 0.16, y, h * 0.84, w * 0.42, L * 0.8) + "Z", mix(col, M.grassD, 0.32)) : "");
}
export const nearCols = () => [mix(M.grass, M.grassD, 0.25), mix(M.grass, M.grassL, 0.2), mix(M.grass, M.wall, 0.5), mix(M.grass, M.grassD, 0.45), mix(M.grass, M.grassL, 0.42), mix(M.grass, M.grassD, 0.65), mix(M.grass, M.grassD, 0.05), mix(M.grass, M.wallD, 0.5)];
const leafG = () => mix(mix(M.grassTip, M.lichen, 0.35), M.grass, 0.45), deepG = () => mix(mix(M.grassD, M.nightHi, 0.3), M.grassFar, 0.22);
// near grass as key-I1: rows [[y, height, count]] back to front. o.cap(x), o.skip(x, row), o.x0, o.x1, o.solid(y) dark fill from that y down
export function frontGrass(rows, t, seed, o = {}) {
  const cs = nearCols(), x0 = o.x0 ?? -90, x1 = o.x1 ?? 1170; let s = "";
  rows.forEach(([y, h, N], r) => { if (r === 0 && o.solid) { const ed = []; for (let i = 0; i <= 14; i++) { const x = lerp(x0, x1, i / 14); ed.push([x, Math.max(o.solid + J(seed + i, 26), (o.cap?.(x) ?? -1e4) + 40)]); } s += F(poly([...ed, [x1, 2010], [x0, 2010]]), deepG()); }
    s += row(x0, x1, y + 30, h * 0.86, Math.round(N * 1.8), seed + r * 50, [mix(deepG(), M.grass, 0.25), mix(deepG(), M.grass, 0.45), mix(M.grassD, M.grassFar, 0.5)], t, { cap: o.cap, skip: o.skip && ((x) => o.skip(x, r)), w: h * 0.11 });
    for (let i = 0; i < N; i++) { const q = seed + r * 97 + i * 7.7, x = lerp(x0, x1, (i + hash(q)) / N); if (o.skip?.(x, r)) continue; let hh = h * (0.55 + 0.75 * hash(q + 1)); const yy = y + 60; if (o.cap) hh = Math.min(hh, yy - o.cap(x)); if (hh < 40) continue; const green = hash(q + 5) > 0.84, l = (hash(q + 2) > 0.36 ? 1 : -1) * hh * (0.1 + 0.5 * hash(q + 3)); s += big(x, yy, hh, h * (0.115 + 0.085 * hash(q + 4)) * (green ? 0.75 : 1), l, green ? leafG() : cs[Math.floor(hash(q + 6) * cs.length)], t, i, o.lw ?? 4.5); }
    for (const [x, yy, k] of o.daisies?.[r] ?? []) s += daisy(x, yy, k, t, 70 * k); });
  if (o.solid) { const id = uid("fg"); s += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${deepG()}" stop-opacity="0"/><stop offset="1" stop-color="${deepG()}" stop-opacity=".55"/></linearGradient><rect x="-80" y="${f1(o.solid - 20)}" width="1240" height="${f1(2020 - o.solid)}" fill="url(#${id})"/>`; }
  return s;
}
// the meadow from the horizon down: base tones + rows that grow toward us. o: rows, h0, h1, skip(x, y), y1
export function field(yH, yB, t, seed, o = {}) {
  const R_ = o.rows ?? 8, h0 = o.h0 ?? 26, h1 = o.h1 ?? 120, far = mix(M.grassFar, M.night, 0.2), near = mix(deepG(), M.grass, 0.32), id = uid("fd"); let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(M.grassFar, M.night2, 0.1)}"/><stop offset=".3" stop-color="${mix(deepG(), M.grassFar, 0.45)}"/><stop offset="1" stop-color="${deepG()}"/></linearGradient><rect x="-80" y="${f1(yH)}" width="1240" height="${f1((o.y1 ?? 2000) - yH)}" fill="url(#${id})"/>`;
  for (let r = 0; r < R_; r++) { const u = (r + 0.5) / R_, y = yH + (yB - yH) * Math.pow(u, 1.35) + h0 * 0.5, h = lerp(h0, h1, u) * 1.12, c = mix(far, near, u); s += row(-90, 1170, y, h, Math.round(lerp(o.n0 ?? 80, o.n1 ?? 44, u)), seed + r * 41, [mix(c, deepG(), 0.4), mix(c, M.grass, 0.4), mix(c, M.grass, 0.2), mix(c, mix(M.grass, M.grassL, 0.4), 0.2 + 0.4 * u)], t, { skip: o.skip && ((x) => o.skip(x, y)), w: h * 0.13, cap: o.cap }); }
  return s;
}
// ground mist: long flat bands with a lit upper line; they drift and breathe. list: [y, height, alpha, seed]
export function mist(list, t, o = {}) {
  let s = ""; for (const [y, h, a, sd] of list) { const up = [], lo = []; for (let i = 0; i <= 9; i++) { const x = -110 + i * 144; up.push([x, y + 11 * sin(i * 1.1 + sd + t * 0.35) + 6 * sin(i * 2.3 - t * 0.5 + sd)]); lo.push([x, y + h * (0.75 + 0.35 * sin(i * 0.9 + sd * 2 - t * 0.28))]); } const u = sm(up, false), b = sm(lo.reverse(), false).replace("M", "L"); s += F(u + b + "Z", M.haze, a) + S(u, 4, mix(M.haze, M.star, 0.3), a * 1.1); } return s;
}
// ---------- earth
export function pebble(x, y, r, seed = 1, o = {}) { const p = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * PI * 2 + J(seed, 0.5), q = 1 + J(seed + i * 5, 0.2); return [x + cos(a) * r * 1.25 * q, y + sin(a) * r * 0.8 * q]; }), d = poly(p), c = [x + r * 0.1, y - r * 0.12], col = o.col ?? mix(M.pebble, M.soil3, 0.28); return F(d, col) + F(poly([p[3], p[4], p[5], p[6], c]), mix(col, M.stoneL, 0.32)) + F(poly([p[1], p[2], p[3], c]), mix(col, M.pebbleD, 0.75)) + (r > 9 ? S(d, Math.max(2.4, r * 0.1), M.soilD) : ""); }
// lumps of earth along a line [[x, y, r] ...]: one outline round the whole heap, light on the upper left of each
export function clods(list, seed = 1, o = {}) {
  let out = "", lit = "", dk = ""; const col = o.col ?? mix(M.clod, M.soil2, 0.45); list.forEach(([x, y, r0], i) => { const r = Math.max(0.5, r0 * (0.72 + 0.62 * hash(seed + i * 3.9))), p = blobPts(x, y, r * 1.45, r * 0.86, seed + i * 5, 0.24, 9); out += sm(p, true, 0.16); lit += sm(blobPts(x - r * 0.2, y - r * 0.26, r * 0.95, r * 0.36, seed + i * 7, 0.3, 8), true, 0.16); if (r > 15) { dk += `M${f1(x - r * 0.5)} ${f1(y + r * 0.42)}l${f1(r * 0.4)} ${f1(r * 0.14)}l${f1(r * 0.6)} ${f1(-r * 0.12)}`; if (i % 2) dk += `M${f1(x + r * 0.5)} ${f1(y - r * 0.1)}l${f1(r * 0.2)} ${f1(r * 0.24)}`; } });
  return FS(out, col, (o.lw ?? 4) * 2, mix(E.ink, M.soilD, 0.4)) + F(lit, o.lit ?? mix(col, M.clodL, 0.42), 0.9) + S(dk, 3.2, mix(M.soil3, M.soilD, 0.4), 0.8);
}
// a torn edge: clusters of clods and bare stretches, never a wreath
export const torn = (pts, seed, r = 1) => { const L = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (44 * r))); for (let j = 0; j < k; j++) { const u = j / k, q = seed + i * 13 + j * 3, w = 0.5 + 0.5 * sin(i * 1.7 + j * 0.5 + seed); if (w < 0.34) { if (hash(q) > 0.7) L.push([lerp(a[0], b[0], u) + J(q, 30), lerp(a[1], b[1], u) + J(q + 1, 30), 9 * r]); continue; } L.push([lerp(a[0], b[0], u) + J(q, 16 * r), lerp(a[1], b[1], u) + J(q + 1, 16 * r), (12 + 34 * w * hash(q + 2)) * r]); if (w > 0.7 && j % 2) L.push([lerp(a[0], b[0], u) + J(q + 5, 46 * r), lerp(a[1], b[1], u) + J(q + 6, 46 * r), 13 * r]); } } return L; };
export const alongRim = (pts, step, r0, r1, seed) => { const L = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let j = 0; j < k; j++) { const u = j / k, q = seed + i * 13 + j * 3; L.push([lerp(a[0], b[0], u) + J(q, step * 0.2), lerp(a[1], b[1], u) + J(q + 1, step * 0.16), lerp(r0, r1, hash(q + 2))]); } } return L; };
// a root with side roots, growing from (x, y) toward ang (deg, 90 = down); pale line on a dark one
export function roots(x, y, len, ang, w, seed = 1, o = {}) {
  const lv = ["", "", ""]; const go = (x0, y0, L, a, k, q, home) => { const N = k ? 4 : 6, pts = [[x0, y0]], kids = []; let px = x0, py = y0; const f = hash(q) > 0.5 ? 1 : -1; for (let i = 0; i < N; i++) { const b = lerp(a, home, i / N * 0.18) + f * (i % 2 ? 0.34 : -0.3) * (0.6 + 0.7 * hash(q + i)), l = L / N * (0.8 + 0.4 * hash(q + i * 3)); px += cos(b) * l; py += sin(b) * l; pts.push([px, py]); if (k < 2 && i < N - 1 && hash(q + i * 5 + 9) > (k ? 0.62 : 0.24)) kids.push([px, py, L * (0.56 - i * 0.05) * (0.7 + 0.5 * hash(q + i)), b + ((i + (f > 0)) % 2 ? 1 : -1) * (0.8 + 0.35 * hash(q + i * 7)), k + 1, q * 1.31 + i * 17 + 5, lerp(a, home, 0.3)]); } lv[k] += sm(pts, false, 0.85); kids.forEach((c) => go(...c)); };
  go(x, y, len, ang * PI / 180, 0, seed * 7.13, ang * PI / 180); const ws = [w * 0.82, w * 0.6, Math.max(2, w * 0.4)], c = o.col ?? M.root; return (o.dark === 0 ? "" : lv.map((d, i) => (d ? S(d, ws[i] + (o.dark ?? 4), M.soilD, 0.7) : "")).join("")) + lv.map((d, i) => (d ? S(d, ws[i], i === 2 ? mix(c, M.rootD, 0.5) : c) : "")).join("");
}
// loose crumbs strewn over a box [x0, y0, x1, y1] where ok(x, y)
const crumbs = (N, sd, [x0, y0, x1, y1], col, ok = () => true) => { let d = "", l = ""; for (let i = 0; i < N * 3; i++) { const x = lerp(x0, x1, hash(sd + i * 3.7)), y = lerp(y0, y1, hash(sd + i * 5.9)); if (!ok(x, y)) continue; const r = 3 + 9 * hash(sd + i * 7.1) ** 2; d += poly(blobPts(x, y, r * 1.3, r * 0.85, sd + i, 0.25, 5)); if (r > 6) l += `M${f1(x - r * 0.6)} ${f1(y - r * 0.4)}l${f1(r * 0.8)} ${f1(-r * 0.15)}`; } return FS(d, col === M.clod ? mix(col, M.soil2, 0.4) : col, 2.4, M.soilD) + S(l, 2.4, col === M.clod ? M.clodL : mix(col, M.dress, 0.3), 0.6); };
// the cut earth, y0..y1: layers from key-I2, dots, pebbles, small stones. o.hole(x, y) -> true: keep big stones out of there. o.rich 0..1
export function soil(y0, y1, seed, o = {}) {
  const wave = (y, q, a) => { const p = []; for (let i = 0; i <= 8; i++) p.push([-90 + i * 158, y + a * sin(i * 0.95 + q) + a * 0.7 * sin(i * 1.7 + q * 2.3)]); return p; };
  const band = (y, h, q, col, a = 26) => F(sm(wave(y, q, a), false) + sm(wave(y + h, q * 1.7 + 0.9, a * 0.9).reverse(), false).replace("M", "L") + "Z", col), id = uid("so"), H = y1 - y0, Y = (v) => y0 + v;
  let s = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${Y(0)}" x2="0" y2="${Y(1240)}"><stop offset="0" stop-color="${mix(M.soil2, M.soilD, 0.42)}"/><stop offset=".45" stop-color="${mix(M.soil3, M.soilD, 0.32)}"/><stop offset="1" stop-color="${mix(M.soil4, M.soilD, 0.5)}"/></linearGradient><rect x="-80" y="${y0}" width="1240" height="${H}" fill="url(#${id})"/>`, dots = "", lt = "", peb = "", big_ = "";
  const B = [[92, 66, 0.4, mix(M.soil1, M.soil2, 0.55)], [300, 78, 2.2, mix(M.soil1, M.soil2, 0.6)], [462, 128, 3.6, mix(M.soil3, M.soil4, 0.1)], [700, 62, 5.1, mix(M.soil2, M.soil1, 0.25)], [880, 100, 1.4, mix(M.soil4, M.soil3, 0.35)], [1050, 48, 4.2, mix(M.soil2, M.soil3, 0.4)], [1220, 100, 2.8, mix(M.soil4, M.soil3, 0.25)], [1430, 60, 0.9, mix(M.soil3, M.soil2, 0.2)], [1640, 90, 3.3, mix(M.soil4, M.soil3, 0.3)], [1900, 60, 1.2, mix(M.soil3, M.soil2, 0.2)]];
  for (const [y, h, q, c] of B) { if (y > H) continue; s += band(Y(y - 7), h + 14, q, mix(c, M.soilD, 0.45)) + band(Y(y), h, q, c); }
  const N = Math.round(H * 0.36); for (let i = 0; i < N; i++) { const q = seed + i * 3.1, x = hash(q) * 1240 - 80, y = y0 + 30 + hash(q + 1) * (H - 30), r = 3 + 8 * hash(q + 2) ** 1.8; if (i % 4) dots += `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r * 0.8)} 0 1 0 ${f1(r * 2)} 0a${f1(r)} ${f1(r * 0.8)} 0 1 0 ${f1(-r * 2)} 0z`; else lt += `M${f1(x)} ${f1(y)}q${f1(r)} ${f1(-r)} ${f1(r * 2.4)} 0`; }
  s += F(dots, M.soilD, 0.6) + S(lt, 3, M.clodL, 0.42);
  const K = Math.round(H / 19); for (let i = 0; i < K; i++) { const q = seed + 500 + i * 7.3, y = y0 + 70 + (i + hash(q)) / K * (H - 90), x = hash(q + 1) * 1200 - 60, r = 7 + 34 * hash(q + 2) ** 2.1; if (o.hole?.(x, y, r)) continue; if (r > 16) big_ += pebble(x, y, r, q); else peb += pebble(x, y, r, q, { col: i % 2 ? mix(M.clod, M.soil3, 0.25) : mix(M.pebble, M.soil3, 0.4) }); }
  return s + peb + big_;
}
// the turf line seen from the side: ragged dark sod with short roots hanging out of it
export function sod(y, t, seed, o = {}) { let ed = `M-90 ${y - 14}`, h = ""; for (let i = 0; i <= 52; i++) { const x = -90 + i * 24; ed += `L${x} ${f1(y + (i % 2 ? 26 : 12) + J(seed + i, 9))}`; } ed += `L1170 ${y - 14}Z`; for (let i = 0; i < 26; i++) { const x = -70 + i * 48 + J(seed + i * 3, 18); if (o.skip?.(x)) continue; h += `M${f1(x)} ${y + 12}q${f1(J(i, 8))} ${f1(14 + 10 * hash(i))} ${f1(J(i + 5, 12))} ${f1(26 + 26 * hash(i * 3))}`; } return S(h, 5, M.soilD) + S(h, 3, mix(M.rootD, M.clodL, 0.4)) + F(ed, mix(M.soil2, M.soilD, 0.45)) + S(ed.slice(ed.indexOf("L")).replace("L", "M").replace(/L1170 [^L]*Z$/, ""), 3.5, M.soilD); }
// ============================== THE VIEWS ==============================
const VW = UP.VIEWS, NIGHT = { SIDE: 1, TOP: 1, HANDIN: 1, TWO: 1, CUT: 1, KISS: 1, SINK: 1, TOMFACE: 2, UNDER: 2, COAT: 4, NELL: 4, BEAMS: 4, SLEEVE: 4, GATE: 4, STONETOP: 5, ONIONEYES: 5, LOW: 5, CRAWL: 5 };
export const VIEW_ST = { SIDE: { open: 1 }, TWO: { open: 1 }, TOP: { run: 0 }, HANDIN: { dress: 1, run: 0 }, CUT: { closed: 0 }, KISS: {}, SINK: { sink: 0 }, UNDER: { jump: 0 }, GATE: { gate: 1 }, STONETOP: { frost: 0.6 }, CRAWL: { foot: 0, push: 0 } };
// clouds move with the night; the moon keeps the plan's place in nights 1-2 and climbs a little later
const skyFor = (o, C) => sky({ t: C.t, seed: C.sd, ...o, moon: o.moon && { ...o.moon, y: o.moon.y - (o.lock ? 0 : Math.max(0, C.night - 4) * 8) }, clouds: (o.clouds ?? []).map(([x, y, w, h], i) => [x + J(C.night * 3 + i, 60), y + J(C.night * 5 + i, 24), w, h]) });
const bushes = (list) => list.map(([x, y, w, h, sd, k]) => bush(x, y, w, h, sd, k === 1 ? mix(M.wallD, M.grassFar, 0.55) : k === 2 ? mix(M.wallD, M.night, 0.3) : mix(M.needleD, M.night, 0.35), { b: Math.max(16, w * 0.16) })).join("");
const pool = (x, y, r, lv, sq = 0.5) => { if (lv <= 0.01) return ""; const id = uid("pl"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${E.halo}" stop-opacity="${f1(lv * 50) / 100}"/><stop offset=".45" stop-color="${E.halo}" stop-opacity="${f1(lv * 21) / 100}"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * sq)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const lant = (v, st, C) => { const a = v.at.lantern, l = st.lantern ?? {}; return { x: l.x ?? a.x, y: l.y ?? a.y, level: (l.level ?? 1) * (0.95 + 0.05 * sin(C.t * 9.3) * sin(C.t * 3.1)) }; };

// ---- SIDE and TWO: the graveside of key-I1. TWO = the same place pushed 1.25
const RIM = [[325, 1462], [400, 1446], [470, 1452], [540, 1432], [620, 1418], [700, 1424], [770, 1416], [850, 1420], [930, 1446], [1010, 1470]];
const BRIM = [[150, 1300], [200, 1232], [262, 1200], [330, 1190], [400, 1196], [470, 1210], [540, 1240], [610, 1276]];
function turfSide(o, C) {
  const u = clamp(o.open ?? 1), t = C.t, sq = (p) => [600 + (p[0] - 600) * lerp(0.55, 1, u), 1428 + (p[1] - 1428) * lerp(0.02, 1, u)]; let back = "", front = "";
  if (u > 0.01) { const hole = [[128, 1470], [140, 1330], [196, 1240], [300, 1196], [430, 1202], [560, 1246], [720, 1262], [880, 1262], [1000, 1300], [1062, 1390], [1050, 1500], [600, 1560]].map(sq), id = uid("ho"), d = sm(hole, true, 0.4);
    back = F(d, mix(M.soil2, M.soilD, 0.55)) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + F(sm(hole.map(([x, y]) => [600 + (x - 600) * 0.88, 1440 + (y - 1440) * 0.74]), true, 0.4), M.soilD) + F(blob(260, 1330, 90, 60, 4, 0.2), mix(M.soil3, M.soil4, 0.4), 0.8) + roots(262, 1222, 130, 96, 5, 3) + roots(470, 1226, 150, 84, 5.5, 8) + roots(610, 1270, 110, 100, 4, 5) + "</g>";
    back += clods(alongRim(BRIM, 34, 16, 30, 11).concat(alongRim([[880, 1262], [980, 1290], [1050, 1350], [1070, 1430]], 40, 16, 28, 31)).map(([x, y, r]) => [...sq([x, y]), r * (0.4 + 0.6 * u)]), 5);
    back += row(120, 640, (x) => 1228 + Math.abs(x - 330) * 0.12, 62, 26, 71, nearCols().slice(0, 4), t, { w: 11 });
    // the near lip: a dark torn wedge of earth, the clods of the edge on it, loose lumps, two pale roots, single blades
    const L = [[250, 1500], [325, 1466], [400, 1450], [540, 1436], [700, 1428], [850, 1424], [950, 1448], [1040, 1490], [1010, 1580], [930, 1640], [820, 1672], [730, 1650], [668, 1742], [560, 1800], [500, 1730], [400, 1716], [330, 1630], [262, 1590]].map(([x, y]) => (y < 1500 ? sq([x, y]) : [600 + (x - 600) * lerp(0.6, 1, u), lerp(1500, y, u)]));
    front += F(poly(L), mix(M.soil2, M.soilD, 0.6)) + F(poly(L.map(([x, y]) => [620 + (x - 620) * 0.8, 1470 + (y - 1470) * 0.72 + 14])), mix(M.soil2, M.soilD, 0.8), 0.8);
    const cl = alongRim(RIM, 44, 13, 40, 3).concat(torn(RIM, 6, 0.6).filter((p) => p[1] > 1400 && p[0] > 300 && p[0] < 990)).map(([x, y, r]) => [...sq([x, y + 8]), r * (0.4 + 0.6 * u)]); front += clods(cl, 9) + roots(570, 1484, 190 * u, 122, 7, 12) + roots(690, 1476, 200 * u, 84, 7, 21) + roots(410, 1486, 90 * u, 100, 5, 31);
    front += clods([[356, 1528, 24], [476, 1590, 24], [404, 1556, 12], [560, 1562, 13], [812, 1512, 26], [768, 1540, 14], [884, 1560, 18], [640, 1610, 15], [300, 1520, 18]].map(([x, y, r]) => [x, lerp(1470, y, u), r * (0.3 + 0.7 * u)]), 13, { lw: 4 });
    const g = mix(M.grassTip, M.grass, 0.4), g2 = mix(M.grassTip, M.lichen, 0.35); for (const [x, y, h, w, l, c] of [[372, 1500, 84, 24, 22, g], [398, 1516, 76, 22, 34, g2], [560, 1520, 132, 28, 44, g2], [592, 1496, 74, 18, 20, g], [728, 1520, 122, 24, 36, g2], [340, 1470, 60, 16, -8, g], [842, 1500, 100, 24, -20, g], [906, 1520, 140, 32, 26, g2]]) front += big(x, y, h * (0.5 + 0.5 * u), w, l, c, t, x, 4.5); }
  if (u < 0.98) front += frontGrass([[1470, 120, 20]], t, 77, { cap: () => 1470 - 130 * (1 - u), x0: 120, x1: 1080 });
  return { back, front };
}
export function turf(view = "SIDE", o = {}) { const C = { t: o.t ?? 0 }, r = turfSide(o, C); return view === "TWO" ? { back: T(-98, -227, 1.25, r.back), front: T(-98, -227, 1.25, r.front) } : r; }
function graveside(view, C, st) {
  const v = VW[view].at, two = view === "TWO", t = C.t, g = (s) => (two ? T(-142, -162, 1.25, s) : s), q = (s) => (two ? T(-98, -227, 1.25, s) : s), tf = turfSide({ open: st.open ?? 1 }, C);
  let back = skyFor({ moon: v.moon, y1: 700, lock: 1, clouds: [[140, 396, 230, 9], [310, 422, 190, 8], [560, 356, 160, 8], [590, 408, 220, 8], [1060, 364, 170, 9]] }, C), far = "";
  far += mist([[500, 60, 0.18, 3]], t) + bushes([[196, 540, 170, 96, 3], [600, 540, 150, 74, 5], [706, 544, 130, 104, 7], [1070, 544, 190, 138, 9, 2]]) + church(860, 538, 1, t) + bushes([[812, 542, 96, 40, 11, 2], [1012, 546, 90, 34, 13, 1], [950, 546, 70, 26, 14, 2]]) + mist([[530, 44, 0.5, 1]], t);
  far += yewTree(t) + wall({ x0: -80, x1: 560, lichen: 0.24, yl: 484, yr: 556, bl: 668, br: 640, rows: 4, seed: 4 }) + wall({ x0: 540, x1: 1160, yl: 556, yr: 574, bl: 642, br: 642, rows: 3, seed: 9, lw: 2.4, dark: 0.15 });
  far += field(628, 1330, t, 12, { h0: 34, h1: 130, rows: 9, n0: 86, n1: 40 }) + mist([[668, 54, 0.34, 4]], t) + stone({ ...UP.STONE }) + row(780, 1060, 824, 104, 34, 5, nearCols().slice(0, 5), t, { w: 13 }) + big(836, 826, 118, 22, -16, M.grass, t, 3, 4) + big(1000, 828, 104, 20, 22, mix(M.grass, M.grassL, 0.5), t, 5, 4) + daisy(756, 745, 0.95, t, 60) + daisy(1053, 772, 0.75, t, 40) + daisy(996, 894, 0.98, t, 60) + daisy(1042, 948, 0.9, t, 60);
  far += mist([[828, 46, 0.36, 6]], t) + row(-90, 1170, 1130, 120, 40, 44, [M.grassD, mix(M.grassD, M.grass, 0.6), mix(M.grass, M.wall, 0.3)], t) + daisy(194, 1210, 0.8, t, 40) + daisy(232, 1184, 0.75, t, 40);
  back += g(far) + q(tf.back);
  const capS = (x) => (x < 170 ? 1370 : x < 330 ? 1470 : x < 640 ? 1540 + 150 * sin((x - 330) / 310 * PI) : x < 900 ? 1530 : 1290);
  let front = q(tf.front + mist([[1500, 60, 0.1, 9]], t) + frontGrass([[1550, 230, 19], [1690, 260, 18], [1830, 290, 17], [1970, 300, 15]], t, 21, { solid: 1700, cap: (x) => capS(x), skip: (x, r) => r === 0 && x > 300 && x < 830, daisies: [[[986, 1356, 1.15], [1034, 1396, 1.15], [98, 1508, 1.05]], [[946, 1558, 1.15], [982, 1618, 0.85], [404, 1668, 0.9]], [[130, 1672, 1.1], [190, 1706, 1.1], [746, 1680, 1.1], [700, 1750, 0.8]]] }));
  return { back, mid: "", front, over: "", at: { rim: two ? { x: -98 + 1.25 * 430, y: -227 + 1.25 * 1446 } : { x: 430, y: 1446 } } };
}
// ---- CUT: key-I2, the backdrop in the I1 order
const HOL = [[540, 742], [488, 820], [452, 960], [440, 1140], [424, 1380], [414, 1600], [436, 1740], [520, 1802], [640, 1812], [752, 1786], [806, 1700], [812, 1500], [800, 1250], [796, 1040], [772, 880], [716, 792], [680, 742]];
const HOL15 = [[600, 800], [500, 816], [440, 880], [428, 1080], [420, 1380], [414, 1600], [436, 1740], [520, 1802], [640, 1812], [752, 1786], [806, 1700], [812, 1500], [800, 1250], [798, 1040], [776, 880], [706, 816]];
const CSTONE = { x: 866, y: 664, w: 188, h: 214 };   // smaller than the plan's box (key-I2's size): the plan's 230 x 330 hid the church
function cut(C, st) {
  const v = VW.CUT.at, t = C.t, cl = st.closed ?? 0, gy = v.ground; let b = skyFor({ moon: v.moon, y1: 760, lock: 1, clouds: [[560, 300, 200, 9], [640, 352, 260, 9], [1010, 330, 190, 9]] }, C);
  b += bushes([[330, 690, 170, 92, 3], [520, 690, 130, 62, 5], [700, 692, 190, 104, 7], [1120, 694, 190, 130, 9, 2]]) + church(1010, 690, 0.86, t) + bushes([[884, 694, 90, 36, 11, 2], [1060, 696, 80, 30, 13, 1]]) + mist([[655, 44, 0.42, 1]], t) + yewTree(t, { x: -30, y: 150, s: 1 });
  b += wall({ yl: 668, yr: 676, bl: 752, br: 752, rows: 3, seed: 6, lw: 2.6 }) + `<rect x="-80" y="738" width="1240" height="60" fill="${M.grassD}"/>` + row(-90, 1170, 756, 56, 90, 5, [M.grassD, M.grassFar, mix(M.grass, M.grassD, 0.4)], t) + stone({ ...CSTONE, seed: 2 }) + mist([[722, 30, 0.3, 5]], t);
  b += row(-90, 1170, 776, 74, 120, 9, nearCols(), t, { w: 14, cap: (x) => (x > 330 && x < 740 ? 716 : 660) });
  const hole = (x, y, r) => x > 380 - r * 1.4 && x < 850 + r * 1.4 && y > 740; b += soil(gy + 18, 2310, 7, { hole });
  const R1 = [[40, 200, 100, 3], [150, 330, 74, 7], [300, 260, 100, 5], [880, 330, 96, 9], [1010, 420, 100, 15], [960, 190, 60, 17], [820, 170, 100, 19]]; for (const [x, l, a, sd] of R1) b += roots(x, gy + 40, l, a, l > 280 ? 7.5 : 5, sd, { dark: 3 });
  b += roots(1130, 1230, 330, 190, 7, 23, { dark: 3 }) + roots(-40, 1330, 260, 10, 6, 27, { dark: 3 }) + roots(1130, 1660, 280, 170, 5.5, 33, { dark: 3 }) + roots(-50, 1830, 300, -8, 5.5, 37, { dark: 3 }) + roots(300, 2040, 300, 30, 5, 41, { dark: 3 });
  const H = cl ? HOL15 : HOL, c = [610, 1280], ex = (k) => sm(H.map(([x, y]) => [c[0] + (x - c[0]) * k, y < 760 && !cl ? y : c[1] + (y - c[1]) * (1 + (k - 1) * 0.42)]), true, 0.5);
  b += F(ex(1.16), M.soilD, 0.35) + F(ex(1.07), M.soilD, 0.6) + F(ex(0.99), M.soilD);
  let rt = ""; for (const [x, y, l, a, sd] of [[446, 1010, 90, 30, 3], [800, 1120, 100, 150, 5], [428, 1480, 80, 10, 7], [806, 1560, 90, 170, 9], [790, 920, 70, 130, 11]]) rt += roots(x, y, l, a, 4, sd, { dark: 0, col: mix(M.rootD, M.soil3, 0.35) }); b += rt;
  b += sod(gy + 16, t, 3, { skip: (x) => !cl && x > 540 && x < 700 }); if (!cl) b += F("M536 742Q560 800 552 830L690 830Q680 790 694 742Z", M.soilD) + clods([[534, 790, 15], [522, 772, 18], [702, 788, 16], [716, 770, 19], [544, 812, 9]], 5, { lw: 4 });
  const lush = (x0, x1, n, q) => { let g = ""; for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + hash(q + i)) / n), h = 40 + 62 * hash(q + i * 3); g += big(x, gy + 26, h, 11 + 7 * hash(q + i * 5), J(q + i * 7, h * 0.75), hash(q + i * 9) > 0.86 ? leafG() : mix(nearCols()[i % 8], M.grassL, 0.3), t, i, 3); } return g; };
  const f = lush(-90, 330, 26, 3) + lush(770, 1170, 26, 9) + row(330, 780, gy + 24, 46, 46, 33, nearCols(), t, { w: 15, skip: (x) => !cl && x > 552 && x < 682, cap: (x) => (x > 330 && x < 760 ? gy - 10 : 660) }) + [[60, 700, 0.8], [36, 748, 0.7], [118, 742, 0.7], [1010, 742, 0.75], [1052, 714, 0.8], [770, 748, 0.6]].map(([x, y, k]) => daisy(x, y, k, t, 36)).join("");
  return { back: b, mid: "", front: f, over: "", at: { stone: CSTONE, hollow: { x: 610, y: 1290, w: 370, h: cl ? 980 : 1060 } } };
}
// ---- TOP: straight down; blades lie outward round the torn hole. run: the earth under it
const rot = (x, y, a, s) => `<g transform="translate(${f1(x)} ${f1(y)})rotate(${f1(a)})">${s}</g>`;
function topView(C, st) {
  const t = C.t, run = st.run ?? 0, cs = nearCols(), cx = 540, cy = 1020; let b = `<rect x="-80" y="-80" width="1240" height="2080" fill="${mix(M.grassD, M.grassFar, 0.3)}"/>`;
  const ring = (N, r0, r1, h, sd, lw, inner, yM = 2040) => { let s = ""; for (let i = 0; i < N; i++) { const a = (i + hash(sd + i)) / N * PI * 2, q = lerp(r0, r1, hash(sd + i * 3)), x = cx + cos(a) * q * 0.98, y = cy + sin(a) * q * 1.42; if (x < -110 || x > 1190 || y < -120 || y > yM) continue; const hh = h * (0.7 + 0.6 * hash(sd + i * 5)), g = hash(sd + i * 11); s += rot(x, y, a * 180 / PI + 90 + J(sd + i * 7, 34) + (inner ? 180 : 0), big(0, 0, hh, h * 0.2, J(sd + i * 9, hh * 0.5) , g > 0.84 ? leafG() : cs[i % cs.length], t + i * 0.3, i, lw)); } return s; };
  b += ring(40, 620, 900, 250, 3, 5, 0, run ? 1800 : 2040) + ring(46, 520, 690, 230, 47, 5, 0, run ? 1800 : 2040);
  const E1 = blobPts(cx, cy, 505, 750, 5, 0.1, 20), E2 = E1.map(([x, y]) => [cx + (x - cx) * 0.9, cy + (y - cy) * 0.92]); b += F(sm(E1), mix(M.soil2, M.soilD, 0.35)) + F(sm(E2), mix(M.soil2, M.soilD, 0.62)) + F(blob(cx, cy, 400, 600, 9, 0.1, 14), M.soilD) + crumbs(110, 11, [40, 280, 1040, 1780], M.clod, (x, y) => { const q = Math.hypot((x - cx) / 1, (y - cy) / 1.45); return q > 390 && q < 500; });
  b += clods(torn(E1, 13, 1.15), 3) + ring(34, 520, 545, 120, 71, 4.5, 1) + [[60, 700, 200, 20, 5], [1020, 640, 220, 160, 7], [110, 1420, 220, -20, 9], [990, 1500, 200, 200, 11], [420, 300, 160, 60, 13]].map(([x, y, l, a, q]) => roots(x, y, l, a, 7, q)).join("");
  b += F("M806 1250L842 1286L858 1330L890 1392L880 1452L916 1530L904 1610L930 1690L908 1800L896 1700L868 1630L874 1560L842 1490L850 1410L828 1352L832 1306Z", E.ink);
  if (run) { const y0 = 1800; b += `<g>${soil(y0, 2990, 31, { hole: (x, y, r) => Math.abs(x - 800 + (y - 1900) * 0.24) < 120 + r })}</g>` + F("M846 1560Q900 1700 880 1840Q850 1990 868 2120Q820 2290 770 2400Q740 2560 660 2680Q600 2800 470 2990L700 2990Q800 2800 830 2640Q900 2440 938 2240Q960 2060 940 1900Q960 1740 910 1560Z", M.soilD) + F("M884 1700Q930 1900 906 2090Q880 2290 800 2480Q740 2640 640 2820Q720 2560 800 2380Q872 2200 880 2040Q900 1880 868 1730Z", E.ink, 0.6);
    for (const [x, y, l, a, q] of [[60, 1890, 340, 70, 3], [280, 1900, 420, 90, 7], [560, 1880, 300, 100, 5], [1080, 1950, 330, 130, 9], [1120, 2420, 340, 170, 23], [-30, 2480, 320, 20, 27], [860, 2150, 150, 30, 13], [730, 2520, 170, 200, 17]]) b += roots(x, y, l, a, 7, q, { dark: 3 });
    b += sod(1812, t, 5, { skip: (x) => x > 830 && x < 960 }) + row(-90, 836, 1822, 90, 44, 13, cs, t, { w: 17 }) + row(956, 1170, 1822, 90, 14, 17, cs, t, { w: 17 }); }
  let f = "";
  const fr = [[-40, 1500, 60, 260], [30, 1720, 40, 280], [180, 1900, 22, 270], [330, 1960, 10, 230], [560, 1990, -4, 230], [760, 1970, -14, 240], [930, 1880, -30, 260], [1060, 1720, -48, 270], [1130, 1500, -60, 250], [-50, 420, 118, 230], [60, 200, 140, 240], [1120, 380, -116, 230], [1030, 170, -146, 230], [-60, 900, 88, 140], [1140, 960, -88, 130]]; fr.forEach(([x, y, a, h], i) => { if (run && y > 1840) return; f += rot(x, y, a, big(0, 0, h, 50, (i % 2 ? 1 : -1) * h * 0.4, cs[(i * 3) % cs.length], t, i, 5) + big(26, 10, h * 0.7, 36, (i % 2 ? -1 : 1) * h * 0.3, cs[(i * 5 + 1) % cs.length], t, i + 5, 5)); });
  f += clods([[150, 1500, 20], [110, 1440, 12], [930, 560, 14], [190, 1610, 26], [860, 1690, 24], [960, 1600, 16], [120, 560, 16]], 3, { lw: 4 }) + [[70, 330, 1.5], [1010, 250, 1.4], [40, 1650, 1.5], [1000, 1800, 1.5], [170, 120, 1.2]].filter((p) => !run || p[1] < 1780).map(([x, y, k]) => daisy(x, y, k, t)).join("");
  return { back: b, mid: "", front: f, over: "", at: { run: [[705, 1110], [760, 1190], [820, 1268], [858, 1340], [866, 1500], [892, 1680], [908, 1880], [900, 2080], [850, 2300], [770, 2500], [660, 2760]] } };
}
// ---- HANDIN: down in the dark
function handin(C, st) {
  const t = C.t, dy = -(st.run ?? 0); let b = `<g transform="translate(0 ${f1(dy)})">` + soil(-90, 2990, 47, { hole: (x, y, r) => x > 130 - r && x < 950 + r }) + "</g>", hx = [[190, -100], [120, 300], [150, 760], [96, 1200], [140, 1640], [90, 2010], [990, 2010], [950, 1600], [1000, 1180], [940, 700], [985, 260], [900, -100]];
  b += F(sm(hx.map(([x, y]) => [540 + (x - 540) * 1.1, y])), M.soilD, 0.5) + F(sm(hx), M.soilD);
  for (const [x, y, l, a, q] of [[110, 420, 260, 20, 3], [980, 300, 280, 150, 5], [90, 1500, 240, -14, 7], [1000, 1560, 270, 196, 9], [130, 1010, 130, 40, 13], [960, 960, 120, 160, 15]]) b += roots(x, y, l, a, 7, q);
  b += pebble(120, 700, 54, 3) + pebble(1000, 1280, 62, 8) + pebble(1010, 760, 30, 12) + clods([[60, 1240, 44], [140, 1300, 26], [1020, 560, 40], [40, 160, 50]], 7);
  if (st.dress ?? 1) { const D = [[330, -100], [296, 240], [262, 700], [236, 1180], [206, 1600], [176, 2010], [916, 2010], [880, 1560], [850, 1120], [812, 640], [770, 220], [744, -100]], id = uid("dr"), d = sm(D, true, 0.45); b += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + F(d, M.dress) + `<g clip-path="url(#${id})">` + F("M330 -100Q300 500 250 1100Q210 1600 160 2010L290 2010Q326 1500 352 1000Q372 400 366 -100Z", M.dressS, 0.8) + F("M716 -100Q738 460 752 960Q776 1600 830 2010L940 2010L870 900L770 -100Z", M.dressS, 0.6);
    const fold = (p, w, a) => F(taper(p, w * 0.2, w, w * 0.25, 3), M.dressS, a) + S(sm(p.map(([x, y]) => [x - w * 0.42, y]), false), 3.5, M.dressD, 0.6); b += fold([[470, 1290], [448, 1480], [420, 1720], [410, 2010]], 46, 0.75) + fold([[590, 1300], [612, 1500], [628, 1760], [660, 2010]], 56, 0.75) + fold([[700, 1240], [738, 1420], [760, 1680], [790, 2010]], 40, 0.6) + fold([[520, 1330], [520, 1560], [530, 2010]], 24, 0.6) + fold([[450, 860], [430, 600], [446, 300], [440, -100]], 34, 0.6) + fold([[610, 850], [640, 560], [626, 240], [640, -100]], 44, 0.6) + fold([[520, 800], [530, 560], [524, 380]], 20, 0.5) + S("M400 960Q360 1080 300 1160M690 1010Q740 1090 800 1130M396 1120Q350 1200 290 1250", 4, M.dressD, 0.55);
    for (const [x, y, rx, ry, q] of [[250, 1820, 90, 120, 4], [860, 1880, 100, 130, 6], [330, 1980, 160, 60, 8], [330, 180, 40, 70, 11]]) b += F(sm(blobPts(x, y, rx, ry, q, 0.3, 12), true, 0.3), mix(M.dirt, M.dressS, 0.55)) + F(sm(blobPts(x, y + ry * 0.3, rx * 0.62, ry * 0.5, q + 3, 0.3, 10), true, 0.3), mix(M.dirt, M.dressS, 0.2)); b += crumbs(40, 5, [200, 1500, 920, 2000], M.dirt) + crumbs(16, 9, [280, 60, 420, 700], M.dirt) ; b += "</g>" + S(d, 8); }
  return { back: b, mid: "", front: "", over: "", at: {} };
}
// ---- KISS: three nights, one framing
function kiss(C, st) {
  const v = VW.KISS.at, t = C.t, N = C.night >= 3 ? 3 : C.night; let b = skyFor({ moon: v.moon, y1: 2000, lock: 1, stars: 22, clouds: [[200, 520, 420, 16], [860, 700, 460, 18], [360, 830, 380, 13], [930, 420, 300, 12], [560, 980, 420, 14]] }, C);
  const yb = N === 1 ? 1300 : N === 2 ? 1560 : 1880; b += mist([[yb - 250, 120, 0.16, 2]], t) + bushes([[60, yb, 420, 200, 3], [420, yb, 300, 130, 5], [980, yb, 460, 230, 9, 2]]) + mist([[yb - 70, 90, 0.4, 4]], t);
  b += twig(-100, 60, 14, 620, t, 3, { n: 8 }) + twig(-60, 330, 24, 330, t, 8) + twig(260, -90, 34, 420, t, 14, { n: 7 }) + twig(1180, -60, 158, 330, t, 21) + twig(620, -100, 60, 230, t, 27, { n: 5 });
  let f = ""; if (N < 3) b += field(yb - 20, yb + 420, t, 5, { rows: 5, h0: 70, h1: 170, n0: 60, n1: 34 }) + (N === 1 ? daisy(520, 1420, 1.3, t, 80) + daisy(80, 1500, 1.4, t, 80) : "");
  if (N === 1) f = F(poly([[590, 1720], [700, 1650], [880, 1622], [1060, 1606], [1170, 1620], [1170, 2010], [600, 2010]]), mix(M.soil2, M.soilD, 0.6)) + crumbs(50, 3, [640, 1690, 1160, 1900], M.clod) + clods([...alongRim([[630, 1688], [720, 1650], [880, 1630], [1040, 1612], [1170, 1626]], 74, 20, 58, 7), [560, 1720, 24], [690, 1730, 30], [820, 1700, 20], [990, 1716, 34]], 7) + roots(840, 1660, 200, 100, 8, 5) + roots(1010, 1650, 170, 80, 7, 9) + frontGrass([[1760, 260, 13], [1920, 330, 11]], t, 31, { solid: 1740, cap: (x) => (x < 520 ? 1560 : 1610), daisies: [[[960, 1720, 1.6], [90, 1690, 1.6]], [[620, 1780, 1.5], [320, 1800, 1.4]]] });
  if (N === 2) f = frontGrass([[1920, 230, 14]], t, 37, { solid: 1880, cap: () => 1740, daisies: [[[880, 1800, 1.5], [140, 1790, 1.5]]] });
  return { back: b, mid: "", front: f, over: "", at: {} };
}
// ---- SINK: steep from above; the opening closes from her chin (bottom) to her brow (top)
function sinkView(C, st) {
  const v = VW.SINK.at, t = C.t, u = clamp(st.sink ?? 0), e = u * u * (3 - 2 * u), cs = nearCols(), hx = v.r.x + 10, yTop = lerp(610, 742, e), yBot = lerp(1290, 744, e), cy = (yTop + yBot) / 2, ry = Math.max(0.5, (yBot - yTop) / 2), rx = 345 * Math.pow(1 - e, 0.6) + 0.5, rr = 180 + 900 * u;
  const dist = (x, y) => Math.hypot((x - hx) / 1, (y - 960) / 1.12), wave = (x, y) => (u <= 0 || u >= 1 ? 0 : Math.exp(-Math.pow((dist(x, y) - rr) / 95, 2)) * Math.min(1, u * 6, (1 - u) * 5));
  const lawn = (y0, y1, stp, keep, sd) => { let s = ""; for (let y = y0, r = 0; y <= y1; y += stp, r++) for (let i = 0; i < 17; i++) { const q = sd + r * 53 + i * 7.1, x = -80 + (i + hash(q)) * 1250 / 17, k = keep(x, y); if (k <= 0.03) continue; const w = wave(x, y), dx = (x - hx) / (dist(x, y) || 1), h = (135 + 80 * hash(q + 1)) * k * (1 - 0.35 * w), l = J(q + 2, h * 0.45) + dx * w * 170, g = hash(q + 3); let col = g > 0.9 ? leafG() : cs[Math.floor(hash(q + 4) * cs.length)]; if (w > 0.02) col = mix(col, M.grassTip, 0.55 * w); s += big(x, y, h, (26 + 12 * hash(q + 5)) * (0.5 + 0.5 * k), l, col, t, i, 4); } return s; };
  const inHole = (x, y, m = 0) => ((x - hx) / (360 + m)) ** 2 + ((y - 950) / (385 + m)) ** 2 < 1;
  let b = `<rect x="-80" y="-80" width="1240" height="2080" fill="${mix(M.grassD, E.ink, 0.08)}"/>` + lawn(-20, 640, 82, () => 1, 3) + lawn(700, 1330, 82, (x, y) => (inHole(x, y, 30) ? 0 : 1), 19);
  const O = blobPts(hx, 950, 400, 420, 5, 0.05, 16), sh = (k) => O.map(([x, y]) => [hx + (x - hx) * k * lerp(1, 0.55, e), cy + (y - 950) * k * lerp(1, 0.02, e)]); if (e < 0.985) b += F(sm(sh(1)), mix(M.soil2, M.soilD, 0.4)) + F(sm(sh(0.93)), M.soilD) + clods(torn(sh(1), 9, 0.9).filter((p) => p[1] < cy + 60).map(([x, y, r]) => [x, y, r * (1 - e)]).filter((p) => p[2] > 3), 5);
  const id = uid("sk"), cd = sm(blobPts(hx, cy, rx * 1.12, ry * 1.06, 8, 0.03, 16));
  let m = `<clipPath id="${id}"><path d="${cd}"/></clipPath>`;   // the grass that grows shut: rows below the water line rise as it passes them
  m += clods(torn(sh(1), 23, 0.95).filter((p) => p[1] > cy + 30).map(([x, y, r]) => [x, y + 6, r * (1 - e)]).filter((p) => p[2] > 3), 15);
  m += lawn(690, 1330, 58, (x, y) => (inHole(x, y, 30) ? ss(-10, 130, y - yBot + 40 * J(x) - Math.max(0, 80 - Math.abs(x - hx) * 0.24) * (1 - e)) : 0), 61);
  const F1 = v.fingers; let f = lawn(1400, 1990, 84, (x, y) => (y < 1500 && Math.abs(x - F1.x) < 180 ? 0 : 1), 87) ; m += F(blob(F1.x, F1.y + 78, 178, 46, 5, 0.1), M.soilD) + clods([[F1.x - 160, F1.y + 70, 22], [F1.x + 150, F1.y + 66, 24]], 5);
  f = clods([[F1.x - 120, F1.y + 108, 26], [F1.x - 64, F1.y + 122, 22], [F1.x + 4, F1.y + 124, 28], [F1.x + 70, F1.y + 116, 22], [F1.x + 122, F1.y + 100, 26]], 11) + row(F1.x - 190, F1.x + 190, F1.y + 165, 74, 24, 5, cs, t, { w: 20 }) + f + daisy(180, 1560, 1.4, t) + daisy(860, 1480, 1.3, t) + daisy(930, 1700, 1.5, t) + daisy(420, 1780, 1.4, t);
  return { back: b + daisy(140, 420, 1.2, t) + daisy(930, 330, 1.2, t) + daisy(990, 900, 1.2, t) + daisy(110, 1010, 1.2, t), mid: m, front: f, over: "", at: { open: 1 - e, waterline: yBot }, sink: { clip: `url(#${id})`, id } };
}
// ---- faces alone
function tomface(C) {
  const v = VW.TOMFACE.at, t = C.t; let b = skyFor({ moon: v.moon, y1: 2000, clouds: [[180, 760, 420, 15], [860, 860, 420, 16], [960, 640, 260, 11], [300, 300, 300, 12]] }, C);
  b += bushes([[80, 1330, 460, 260, 3], [560, 1330, 420, 160, 5], [1040, 1330, 480, 300, 9, 2]]) + T(0, 0, 1, yewTree(t, { x: -170, y: 110, s: 1.7 })) + mist([[1230, 110, 0.4, 2]], t) + wall({ yl: 1290, yr: 1320, bl: 1560, br: 1560, rows: 4, seed: 14, lw: 4 }) + field(1530, 1960, t, 5, { rows: 5, h0: 80, h1: 200, n0: 54, n1: 30 }) + mist([[1540, 90, 0.3, 7]], t);
  return { back: b, mid: "", front: "", over: "", at: {} };
}
function onioneyes(C) {   // he bends over the stone: we look a little down behind him, so more grass, the wall high
  const t = C.t; let b = skyFor({ y1: 700, clouds: [[260, 210, 380, 13], [760, 330, 420, 14]] }, C) + bushes([[60, 470, 420, 210, 3], [560, 470, 380, 130, 5], [1020, 470, 420, 250, 9, 2]]) + church(860, 470, 0.9, t) + mist([[400, 90, 0.4, 2]], t) + twig(-100, 20, 20, 520, t, 5, { n: 8 }) + twig(-80, 330, 8, 280, t, 11);
  b += wall({ yl: 440, yr: 470, bl: 700, br: 690, rows: 4, seed: 24, lw: 4 }) + field(660, 1900, t, 9, { rows: 8, h0: 70, h1: 230, n0: 64, n1: 26 }) + mist([[760, 90, 0.34, 4], [1240, 100, 0.2, 7]], t) + daisy(70, 1130, 1.3, t, 80) + daisy(1010, 1010, 1.2, t, 80) + daisy(960, 1500, 1.6, t, 90) + daisy(120, 1620, 1.6, t, 90);
  return { back: b, mid: "", front: "", over: "", at: {} };
}
function under(C, st) {
  const t = C.t, j = clamp(st.jump ?? 0), cx = 540, cy = 1000, ear = mix(M.soil2, M.soilD, 0.45); let b = `<rect x="-80" y="-80" width="1240" height="2080" fill="${M.soilD}"/>`;
  const I = blobPts(cx, cy, 352, 462, 21, 0.035, 22), O = poly([[-80, -80], [1160, -80], [1160, 2000], [-80, 2000]]), id = uid("un"); let f = `<clipPath id="${id}"><path clip-rule="evenodd" d="${O}${sm(I)}"/></clipPath><g clip-path="url(#${id})"><rect x="-80" y="-80" width="1240" height="2080" fill="${ear}"/>`;
  { const pk = []; for (let i = 0; i < 62; i++) pk.push([hash(i * 7.7) * 1240 - 80, -60 + (i + hash(i)) / 62 * 2040, 26 + 40 * hash(i * 3.9)]); f += clods(pk, 41, { lw: 2.5, col: mix(M.soil2, M.soilD, 0.4), lit: mix(M.soil2, M.soilD, 0.22) }); } f += F(sm(blobPts(cx, cy, 440, 570, 9, 0.12, 15)), M.soilD, 0.55) + F(sm(blobPts(cx, cy, 395, 510, 15, 0.09, 15)), M.soilD, 0.7);
  let d = "", l = ""; for (let i = 0; i < 130; i++) { const x = hash(i * 3.1) * 1240 - 80, y = hash(i * 5.7) * 2080 - 80, r = 4 + 16 * hash(i * 7) ** 2; if (i % 2) d += blob(x, y, r * 1.4, r, i, 0.2, 6); else l += `M${f1(x)} ${f1(y)}q${f1(r)} ${f1(-r)} ${f1(r * 2.4)} 0`; } f += F(d, M.soil4, 0.6) + S(l, 4, M.clodL, 0.4);
  for (let i = 0; i < 15; i++) { const a = i / 15 * PI * 2 + 0.2, q = 1.35 + 0.5 * hash(i * 3), x = cx + cos(a) * 400 * q, y = cy + sin(a) * 530 * q; f += i % 3 === 0 ? pebble(x, y, 26 + 34 * hash(i), i) : clods([[x, y, 30 + 24 * hash(i * 5)], [x + 40, y + 20, 18]], i); } f += "</g>";
  const rim = torn(I, 5, 1.05); f += clods(rim.map(([x, y, r]) => [cx + (x - cx) * 1.05, cy + (y - cy) * 1.04, r]), 3) + S(sm(I), 5, E.ink, 0.6);
  for (const [x, y, l2, a, q, w] of [[-40, 420, 460, 24, 3, 9], [1130, 360, 440, 150, 7, 9], [-40, 1620, 440, -20, 9, 8], [1130, 1700, 460, 204, 11, 9], [540, -60, 420, 96, 13, 8], [420, 1990, 360, -86, 15, 8]]) f += roots(x, y, l2, a, w, q);
  const th = (p, w) => S(sm(p, false), w + 5, E.ink, 0.55) + S(sm(p, false), w, M.root); f += th([[150, 690], [300, 640], [450, 668], [610, 630], [790, 660], [950, 600]], 7) + th([[610, 632], [650, 590], [720, 570]], 4) + th([[170, 1330], [330, 1372], [470, 1360], [640, 1392], [800, 1346], [920, 1360]], 6.5) + th([[330, 1372], [380, 1410], [400, 1470]], 4);
  let cr = []; for (let i = 0; i < 26; i++) { const a = hash(i * 3.3) * PI * 2, r0 = 0.9 + 0.12 * hash(i), up = j * (0.5 + 0.8 * hash(i * 7)), k = 1 - 0.25 * up * 1.2, x = cx + cos(a) * 340 * r0 * (1 + up * 0.35), y = cy + sin(a) * 450 * r0 * (1 + up * 0.28) - 90 * sin(Math.min(1, up) * PI) + 260 * up * up; if (j > 0 || i < 10) cr.push([x, y, (7 + 13 * hash(i * 5)) * k * (j >= 1 && hash(i * 9) > 0.5 ? 1 : 1)]); } f += clods(cr, 7, { lw: 3 });
  return { back: b, mid: "", front: f, over: "", at: {} };
}
// ---- standing nights 4: COAT, NELL, BEAMS, SLEEVE share one ground: yew left, church right, wall, meadow
function ground4(C, o) {
  const t = C.t; let b = skyFor({ moon: o.moon, y1: o.wall[2] + 40, clouds: o.clouds }, C); const [yl, yr, bl, br] = o.wall, yb = bl - 6;
  b += mist([[yl - 110, 80, 0.22, 3]], t) + bushes(o.bush.map(([x, w, h, q, k]) => [x, yb, w, h, q, k])) + (o.church ? church(o.church[0], yl + 14, o.church[1], t) + bushes([[o.church[0] - 70 * o.church[1], yl + 20, 110, 44, 11, 2], [o.church[0] + 130 * o.church[1], yl + 20, 120, 40, 13, 1]]) : "") + mist([[yl - 40, 60, 0.45, 5]], t) + (o.yew ? yewTree(t, o.yew) : "") + (o.twigs ?? []).map((a) => twig(a[0], a[1], a[2], a[3], t, a[4])).join("");
  if (o.gateHole) { const [gx, gw] = o.gateHole; b += wall({ x0: -80, x1: gx - gw / 2, yl, yr, bl, br, rows: o.wr ?? 4, seed: 14, lw: 3.4 }) + wall({ x0: gx + gw / 2, x1: 1200, yl: yr, yr, bl: br, br, rows: o.wr ?? 4, seed: 19, lw: 3.4 }); } else b += wall({ yl, yr, bl, br, rows: o.wr ?? 4, seed: 14, lw: 3.4 });
  b += field(bl - 24, o.yB, t, 8, { rows: o.rows ?? 8, h0: o.h0 ?? 50, h1: o.h1 ?? 150, n0: 72, n1: 34 }) + mist([[bl + 60, 60, 0.32, 6]], t); return b;
}
function coat(C) {
  const v = VW.COAT.at, t = C.t; let b = ground4(C, { moon: v.moon, clouds: [[420, 420, 260, 12], [300, 520, 200, 9], [1040, 560, 240, 11]], bush: [[330, 230, 120, 3], [600, 220, 120, 5], [1090, 230, 190, 9, 2]], church: [830, 1.15], yew: { x: -120, y: 190, s: 1.12 }, wall: [820, 842, 1010, 1000], yB: 1900, h0: 60, h1: 210 });
  b += stone({ ...v.stone, seed: 6, lw: 8 }) + row(760, 1170, 1530, 190, 28, 5, nearCols(), t, { w: 24 }) + mist([[1430, 80, 0.26, 8]], t) + daisy(110, 1380, 1.2, t, 80) + daisy(560, 1500, 1.2, t, 80) + daisy(716, 1440, 1, t, 70);
  return { back: b, mid: "", front: frontGrass([[1960, 220, 14]], t, 41, { cap: () => 1740, daisies: [[[940, 1810, 1.4], [130, 1830, 1.3]]] }), over: "", at: {} };
}
const ironGate = (x, y, w, h, lw = 3) => { let s = ""; const N = 6; for (let i = 0; i <= N; i++) { const px = x - w / 2 + w * i / N, a = h * 0.08 * sin(i / N * PI); s += `M${f1(px)} ${f1(y)}V${f1(y - h * 0.86 - a)}`; } s += `M${f1(x - w / 2)} ${f1(y - h * 0.8)}Q${f1(x)} ${f1(y - h * 0.96)} ${f1(x + w / 2)} ${f1(y - h * 0.8)}M${f1(x - w / 2)} ${f1(y - h * 0.45)}H${f1(x + w / 2)}M${f1(x - w / 2)} ${f1(y - h * 0.1)}H${f1(x + w / 2)}`; return S(s, lw * 2.1) + S(s, lw * 0.8, M.ironL); };
function nellView(C, st) {
  const v = VW.NELL.at, t = C.t, L = lant(VW.NELL, st, C); let b = ground4(C, { moon: { x: 850, y: 300, r: 125 }, clouds: [[700, 470, 280, 11], [420, 520, 230, 10], [980, 420, 220, 10]], bush: [[420, 230, 120, 3], [660, 200, 90, 5], [1090, 200, 170, 9, 2]], church: [770, 0.95], yew: { x: -190, y: 130, s: 1.15 }, wall: [742, 760, 900, 890], gateHole: [960, 150], yB: 1900, h0: 50, h1: 190 });
  const post = (x) => F(poly([[x - 22, 890], [x - 20, 694], [x + 20, 694], [x + 22, 890]]), M.wall) + S(poly([[x - 22, 890], [x - 20, 694], [x + 20, 694], [x + 22, 890]]), 5) + F(poly([[x - 28, 698], [x - 20, 676], [x + 20, 676], [x + 28, 698]]), M.wallL) + S(poly([[x - 28, 698], [x - 20, 676], [x + 20, 676], [x + 28, 698]]), 5); b += ironGate(960, 890, 116, 200, 3.4) + post(882) + post(1038) + row(850, 1080, 910, 44, 22, 3, nearCols().slice(0, 4), t);
  b += stone({ x: 330, y: 1130, w: 130, h: 200, seed: 3, lw: 5, lean: -5 }) + row(240, 420, 1236, 70, 16, 5, nearCols().slice(0, 4), t);
  b += stone({ x: 490, y: 1400, w: 310, h: 470, seed: 5, lw: 7, lean: -3, light: L.level }) + stone({ x: 1040, y: 1420, w: 320, h: 500, seed: 9, lw: 7, lean: 3 }) + pool(L.x + 40, L.y + 60, 420, L.level, 0.9, 3) + pool(L.x + 60, 1700, 480, L.level, 0.3, 5) + mist([[1500, 90, 0.24, 8]], t);
  return { back: b, mid: "", front: frontGrass([[1800, 230, 14], [1950, 280, 11]], t, 43, { solid: 1860, cap: (x) => (x > 640 && x < 880 ? 1700 : 1560), skip: (x, r) => r === 0 && x > 640 && x < 860, daisies: [[[420, 1640, 1.3], [980, 1660, 1.3]], [[620, 1800, 1.4]]] }), over: "", at: {} };
}
function beams(C, st) {
  const v = VW.BEAMS.at, t = C.t, L = lant(VW.BEAMS, st, C); let b = ground4(C, { moon: v.moon, clouds: [[480, 200, 230, 11], [560, 290, 260, 10], [1010, 470, 200, 9]], bush: [[330, 200, 90, 3], [560, 200, 90, 5], [1110, 170, 130, 9, 2]], church: [950, 0.92], yew: { x: -60, y: 110, s: 1.05 }, wall: [640, 656, 790, 780], yB: 1880, h0: 44, h1: 180 });
  b += stone({ x: 790, y: 1570, w: 330, h: 640, seed: 4, lw: 7, light: L.level * 0.8 }) + row(620, 930, 1900, 170, 22, 7, nearCols(), t, { w: 24 }) + pool(L.x, L.y, 330, L.level, 0.95, 3) + pool(L.x - 40, 1760, 460, L.level, 0.3, 7) + daisy(70, 1240, 1.1, t, 70) + daisy(440, 1420, 1.1, t, 70) + daisy(500, 1130, 0.9, t, 60) + daisy(1010, 1500, 1.1, t, 60) + mist([[1190, 70, 0.24, 9], [1560, 80, 0.2, 2]], t);
  return { back: b, mid: "", front: frontGrass([[1950, 250, 15]], t, 47, { solid: 1930, cap: () => 1700, daisies: [[[420, 1790, 1.3], [60, 1800, 1.4], [980, 1770, 1.3]]] }), over: "", at: { ground: 1950 } };
}
function sleeve(C, st) {
  const v = VW.SLEEVE.at, t = C.t, L = lant(VW.SLEEVE, st, C); let b = ground4(C, { moon: { x: 900, y: 330, r: 135 }, clouds: [[330, 470, 260, 11], [900, 480, 300, 12], [820, 340, 180, 9]], bush: [[250, 260, 130, 3], [520, 220, 90, 5], [1090, 260, 120, 9, 2]], yew: { x: -190, y: 150, s: 1.2 }, wall: [900, 926, 1110, 1100], yB: 1900, h0: 60, h1: 210 });
  b += mist([[610, 260, 0.22, 3]], t) + stone({ x: 1010, y: 1370, w: 230, h: 420, seed: 7, lw: 7, lean: 3 }) + row(860, 1170, 1600, 150, 20, 5, nearCols(), t, { w: 22 }) + pool(L.x, L.y, 420, L.level, 0.8, 5) + daisy(900, 1700, 1.4, t, 80) + daisy(980, 1290, 1.1, t, 70) + mist([[1300, 80, 0.24, 9]], t);
  return { back: b, mid: "", front: "", over: "", at: {} };
}
// ---- GATE: the leaf hangs on the right post and swings shut to the left post
const GX = 984, GW = 466, GY = 1150, GBARS = 11;
function gateView(C, st) {
  const t = C.t, L = lant(VW.GATE, st, C), g = clamp(st.gate ?? 1), a = (1 - g) * 1.2, P = (p, y) => { const k = 1 + p * sin(a) * 0.34; return [GX - GW * p * cos(a), GY + (y - GY) * k, k]; }, lit = L.level;
  let b = ground4(C, { moon: { x: 850, y: 380, r: 125 }, clouds: [[820, 520, 280, 11], [470, 600, 240, 10], [960, 330, 200, 9]], bush: [[90, 300, 200, 3], [560, 200, 120, 5], [1090, 260, 210, 9, 2]], church: [800, 0.8], yew: { x: -200, y: 60, s: 1.15 }, wall: [780, 780, 960, 960], gateHole: [745, 480], wr: 5, yB: 1900, h0: 40, h1: 190 });
  b += F("M640 2010L700 1400Q742 1130 764 950L800 950Q812 1150 850 1400L960 2010Z", mix(M.soil3, M.stone, 0.35), 0.75) + S("M690 1900Q730 1500 760 1120M860 1900Q826 1500 794 1120", 6, mix(M.stoneL, M.soil3, 0.4), 0.45) + row(560, 720, (x) => 1300 + (720 - x) * 3.6, 120, 30, 3, nearCols(), t, { w: 18 }) + row(830, 990, (x) => 1300 + (x - 830) * 3.6, 120, 30, 9, nearCols(), t, { w: 18 }) + mist([[1000, 60, 0.35, 3], [1300, 80, 0.2, 7]], t) + pool(L.x, L.y, 360 * Math.max(0.3, lit), lit, 0.8, 3) + pool(L.x - 20, L.y + 330, 380 * Math.max(0.3, lit), lit, 0.28, 5);
  const pillar = (x, w, sd) => { let s = F(poly([[x, 690], [x + w, 690], [x + w, 2010], [x, 2010]]), M.wallD), id = uid("pi"); s += `<clipPath id="${id}"><path d="${poly([[x, 690], [x + w, 690], [x + w, 2010], [x, 2010]])}"/></clipPath><g clip-path="url(#${id})">` + wall({ x0: x - 20, x1: x + w + 20, yl: 690, bl: 2010, rows: 13, seed: sd, lw: 4, lichen: 0.12 }) + (sd === 3 ? F(poly([[x, 690], [x + 26, 690], [x + 26, 2010], [x, 2010]]), M.wallD, 0.5) : F(poly([[x + w - 30, 690], [x + w, 690], [x + w, 2010], [x + w - 30, 2010]]), M.wallD, 0.5)) + "</g>" + S(poly([[x, 690], [x + w, 690], [x + w, 2010], [x, 2010]]), 7); const cap = [[x - 16, 694], [x - 16, 656], [x + 18, 622], [x + w - 18, 622], [x + w + 16, 656], [x + w + 16, 694]]; return s + F(poly(cap), M.stone) + F(poly([cap[1], cap[2], cap[3], cap[4]]), M.stoneL) + F(blob(x + 40, 650, 26, 12, sd, 0.2), M.lichen) + S(poly(cap), 7) + S(`M${x - 16} 656H${x + w + 16}`, 4); };
  b += pillar(340, 150, 3) + pillar(1000, 170, 8);
  // the leaf
  const lnP = (p0, y0, p1, y1) => { const A = P(p0, y0), B = P(p1, y1); return `M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}`; }; let bars = "", rails = "", sp = "", hi = "", scr = ""; const top = (p) => 772 - 46 * sin(p * PI), wv = (p) => 12 * (1 + p * sin(a) * 0.5);
  for (let i = 0; i <= GBARS; i++) { const p = i / GBARS; bars += lnP(p, top(p) - 8, p, 1990); const [x, y, k] = P(p, top(p) - 14); sp += `M${f1(x - 11 * k)} ${f1(y)}Q${f1(x - 12 * k)} ${f1(y - 18 * k)} ${f1(x)} ${f1(y - 50 * k)}Q${f1(x + 12 * k)} ${f1(y - 18 * k)} ${f1(x + 11 * k)} ${f1(y)}Z`; const s0 = Math.sign(L.x - P(p, 0)[0]) || 1, A = P(p, top(p)), B = P(p, 1990); hi += `M${f1(A[0] + s0 * 4)} ${f1(A[1] + 10)}L${f1(B[0] + s0 * 4)} ${f1(B[1])}`; if (i < GBARS) { const [u, w, kk] = P(p + 0.5 / GBARS, 858), r = Math.max(2, GW / GBARS * cos(a) * 0.36); scr += `M${f1(u - r)} ${f1(w)}a${f1(r)} ${f1(17 * kk)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(17 * kk)} 0 1 0 ${f1(-2 * r)} 0`; } }
  for (const y of [812, 904, 1180, 1880]) rails += lnP(-0.01, y, 1.01, y); let arc = ""; for (let i = 0; i <= 12; i++) { const q = P(i / 12, top(i / 12) + 6); arc += `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`; } rails += arc;
  let m = S(bars, wv(1) + 8) + S(rails, 26) + S(scr, 12) + S(bars, wv(1), M.iron) + S(rails, 17, M.iron) + S(scr, 5, M.ironL) + F(sp, M.iron) + S(sp, 4) + S(hi, 3.4, mix(M.ironL, E.halo, 0.55 * lit), 0.8) + S(rails, 3, M.ironL, 0.5);
  const [lx, ly, lk] = P(1, 1180), bo = 46 * ss(0.92, 1, g); m += F(poly([[lx - 14, ly - 34 * lk], [lx + 62 * cos(a) + 8, ly - 32 * lk], [lx + 62 * cos(a) + 8, ly + 32 * lk], [lx - 14, ly + 34 * lk]]), M.iron) + S(poly([[lx - 14, ly - 34 * lk], [lx + 62 * cos(a) + 8, ly - 32 * lk], [lx + 62 * cos(a) + 8, ly + 32 * lk], [lx - 14, ly + 34 * lk]]), 6) + S(`M${f1(lx + 40 * cos(a) - bo)} ${f1(ly)}h${f1(-20)}M${f1(lx + 40 * cos(a) - bo)} ${f1(ly)}L${f1(lx + 40 * cos(a))} ${f1(ly)}`, 20) + S(`M${f1(lx + 40 * cos(a) - bo - 20)} ${f1(ly)}L${f1(lx + 40 * cos(a))} ${f1(ly)}`, 11, M.ironL) + S(`M${f1(lx + 34 * cos(a) - bo)} ${f1(ly)}v26`, 12) + S(`M${f1(lx + 34 * cos(a) - bo)} ${f1(ly)}v24`, 5, M.ironL);
  for (const y of [900, 1860]) m += S(`M${GX - 22} ${y}h44`, 24) + S(`M${GX - 20} ${y}h40`, 14, M.ironL);
  let ov = "", id = uid("gs"); if (lit > 0.02 && g > 0.05) { let d = ""; const m2 = 2.0, bx = []; for (let i = 0; i <= GBARS; i++) { const X = P(i / GBARS, 0)[0], X1 = L.x + (X - L.x) * m2, X2 = L.x + (X - L.x) * (m2 + 0.34), w = 15; if (X2 > 540 || X2 < -200) continue; bx.push(X1); d += poly([[X1 - w, 640], [X1 + w, 640], [X2 + w * 1.3, 2010], [X2 - w * 1.3, 2010]]); } ov = `<clipPath id="${id}"><rect x="-80" y="600" width="600" height="1420"/></clipPath><g clip-path="url(#${id})">` + F(d, mix(M.night, E.ink, 0.35), 0.34 * lit * g, ` style="mix-blend-mode:multiply"`) + "</g>"; }
  return { back: b, mid: m, front: frontGrass([[1990, 210, 13]], t, 53, { cap: () => 1800, x1: 560 }), over: ov, at: { latch: { x: lx, y: ly }, bars: Array.from({ length: GBARS + 1 }, (_, i) => f1(P(i / GBARS, 1180)[0])), lane: [[860, 1330, 1], [836, 1190, 0.68], [812, 1080, 0.42], [794, 1010, 0.26], [784, 975, 0.16]] } };
}
// ---- STONETOP
function stonetop(C, st) {
  const v = VW.STONETOP.at, t = C.t, fr = st.frost ?? 0.6; let b = skyFor({ moon: v.moon, y1: 1240, clouds: [[300, 620, 420, 15], [560, 760, 360, 13], [980, 800, 300, 12], [380, 330, 300, 11]] }, C) + mist([[860, 120, 0.2, 2]], t) + bushes([[60, 1150, 520, 270, 3], [540, 1150, 420, 170, 5], [1040, 1150, 480, 290, 9, 2]]) + church(610, 1090, 0.0001, t) + mist([[985, 100, 0.4, 5]], t) + twig(-100, 170, 12, 640, t, 5, { n: 8 }) + twig(-90, 460, 26, 300, t, 9) + twig(300, -100, 40, 340, t, 13) + row(-90, 1170, 1160, 120, 50, 7, [M.grassD, M.grassFar, mix(M.grass, M.grassD, 0.5)], t, { w: 18 });
  const y0 = 1112, y1 = 1232, top = [[-90, y0 + 12], [160, y0 + 4], [420, y0 + 8], [700, y0 - 2], [960, y0 + 2], [1170, y0 - 8], [1170, y1 - 12], [900, y1 - 2], [620, y1 + 4], [340, y1 - 2], [100, y1 + 8], [-90, y1 + 6]], face = poly([[-90, y1 + 6], [100, y1 + 8], [340, y1 - 2], [620, y1 + 4], [900, y1 - 2], [1170, y1 - 12], [1170, 2010], [-90, 2010]]), tc = mix(M.stoneL, M.star, 0.12 + 0.18 * fr), id = uid("sf"), id2 = uid("se");
  b += `<clipPath id="${id}"><path d="${face}"/></clipPath><clipPath id="${id2}"><path d="${poly(top)}"/></clipPath>` + F(face, M.stone) + `<g clip-path="url(#${id})">` + F(blob(220, 1720, 420, 330, 3, 0.16, 12), M.stoneD, 0.5) + F(blob(860, 1460, 330, 210, 7, 0.16, 12), M.stoneL, 0.2) + F(blob(960, 1880, 300, 170, 9, 0.16, 12), M.stoneD, 0.4) + F(poly([[-90, y1 + 6], [340, y1 - 2], [620, y1 + 4], [1170, y1 - 12], [1170, y1 + 34], [700, y1 + 52], [300, y1 + 38], [-90, y1 + 56]]), M.stoneD, 0.55);
  let p1 = "", p2 = "", p3 = ""; for (let i = 0; i < 150; i++) { const x = hash(i * 3.7) * 1240 - 80, y = y1 + 30 + hash(i * 5.9) * 760, r = 3 + 15 * hash(i * 7.3) ** 2.4; if (i % 3 === 0) p1 += blob(x, y, r * 1.2, r * 1.5, i, 0.25, 6); else if (i % 3 === 1) p2 += `M${f1(x)} ${f1(y)}h${f1(r * 1.2)}`; else p3 += `M${f1(x)} ${f1(y)}l${f1(J(i, r))} ${f1(r)}`; } b += F(p1, M.stoneD, 0.65) + S(p2, 4.5, M.stoneL, 0.65) + S(p3, 4, mix(M.stoneD, E.ink, 0.35), 0.7);
  const cr = "M720 1236L742 1330L718 1420L760 1520L748 1640M742 1330L790 1372M760 1520L716 1570"; b += S(cr, 8, mix(M.stoneD, E.ink, 0.6)) + S("M728 1244L750 1332L726 1420", 3, M.stoneL, 0.7);
  let li = "", l2 = ""; for (const [x, y, r0] of [[90, 1420, 74], [170, 1500, 46], [40, 1540, 40], [930, 1660, 82], [1030, 1580, 50], [850, 1750, 40], [480, 1850, 60], [560, 1800, 30], [1000, 1350, 34]]) { const r = r0 * 0.72; li += blob(x, y, r * 1.15, r * 0.95, x, 0.22, 12); l2 += blob(x - r * 0.15, y - r * 0.16, r * 0.5, r * 0.36, x + 3, 0.26, 8) + blob(x + r * 0.6, y + r * 0.5, r * 0.16, r * 0.14, x + 9, 0.2, 6); } b += F(li, M.lichen, 0.9) + S(li, 3, mix(M.lichen, M.stoneD, 0.6), 0.7) + F(l2, mix(M.lichen, M.daisy, 0.35), 0.75) + "</g>";
  b += F(poly(top), tc) + `<g clip-path="url(#${id2})">` + F(blob(180, 1200, 300, 40, 5, 0.12), M.stone, 0.5) + F(blob(820, 1140, 330, 26, 9, 0.12), mix(tc, M.moonDisc, 0.4), 0.35 + 0.4 * fr); let q = ""; for (let i = 0; i < 46; i++) { const x = hash(i * 9.1) * 1240 - 80, y = y0 + 8 + hash(i * 4.7) * 110; q += `M${f1(x)} ${f1(y)}h${f1(4 + 18 * hash(i))}`; } b += S(q, 4, M.stone, 0.7) + "</g>" + S(poly(top), 7) + S(`M-80 ${y1 - 4}L100 ${y1 - 2}L340 ${y1 - 12}L620 ${y1 - 6}L900 ${y1 - 12}L1160 ${y1 - 22}`, 5, mix(M.stoneL, M.moonDisc, 0.75), 0.5 + 0.5 * fr);
  const moss = (x, y, w, sd, dn) => { const N = Math.round(w / 22), li = []; for (let i = 0; i < N; i++) li.push([x + (i / N - 0.5) * w, y + J(sd + i, 7) + dn * hash(sd + i * 3) * sin(i / N * PI), 13 + 11 * hash(sd + i * 5)]); let s = clods(li, sd, { lw: 3.5, col: mix(M.grass, M.lichen, 0.28), lit: mix(M.grassL, M.lichen, 0.3) }); let d = ""; for (let i = 0; i < N * 2; i++) { const a = x + (hash(sd + i * 7) - 0.5) * w, c = y - 6 + J(sd + i * 9, 10); d += `M${f1(a)} ${f1(c)}l${f1(J(i, 5))} -10`; } return s + S(d, 3, M.grassTip, 0.7); };
  b += moss(60, y0 + 14, 200, 5, 0) + moss(1010, y0 + 6, 230, 9, 0) + moss(640, y0 + 8, 90, 13, 0);
  const f = moss(20, y1 + 24, 250, 21, 40) + moss(270, y1 + 28, 110, 25, 20) + moss(980, y1 + 16, 300, 31, 60) + big(1090, 2010, 380, 60, -90, nearCols()[0], t, 3, 6) + big(1010, 2010, 270, 52, 70, nearCols()[2], t, 5, 6) + big(30, 2010, 330, 58, 80, nearCols()[6], t, 7, 6) + big(-30, 2010, 420, 60, 60, nearCols()[1], t, 9, 6);
  return { back: b, mid: "", front: f, over: "", at: { top: { y0, y1 } } };
}
// ---- LOW: from his eyes up against the huge moon
function low(C) {
  const v = VW.LOW.at, t = C.t; let b = skyFor({ moon: v.moon, y1: 2000, lock: 1, stars: 26, clouds: [[180, 300, 460, 17], [940, 880, 420, 18], [140, 1020, 420, 15], [860, 1180, 460, 15]] }, C) + twig(-110, 60, 22, 470, t, 3, { n: 7 }) + twig(-100, 420, 4, 250, t, 9) + twig(1190, 40, 150, 330, t, 15) + mist([[1500, 200, 0.22, 2]], t) + bushes([[40, 1990, 520, 330, 3], [1080, 1990, 480, 380, 9, 2]]) + mist([[1660, 130, 0.34, 6]], t) + row(-90, 1170, 1990, 200, 40, 5, [M.grassD, mix(M.grassD, E.ink, 0.3), mix(M.grass, M.grassD, 0.5)], t, { w: 26 });
  const k = nearCols().map((c) => mix(c, E.ink, 0.34)); let f = ""; const B = [[-60, 560, 76, 60], [10, 480, 70, -40], [70, 590, 74, 60], [140, 420, 66, -60], [200, 470, 60, 40], [262, 330, 54, -50], [830, 340, 54, 50], [890, 480, 62, -40], [950, 420, 66, 50], [1010, 600, 74, -70], [1080, 500, 70, 30], [1150, 580, 76, -60]]; B.forEach(([x, h, w, l], i) => { f += big(x, 2010, h, w, l, k[(i * 3) % k.length], t, i, 6); }); f += daisy(118, 1640, 1.7, t) + daisy(1000, 1590, 1.6, t);
  return { back: b, mid: "", front: f, over: "", at: {} };
}
// ---- CRAWL: the side, whole figures, crushed grass, her foot in the ground
function crawl(C, st) {
  const v = VW.CRAWL.at, t = C.t, u = clamp(st.foot ?? 0), pu = clamp(st.push ?? 0), fa = st.footAt ?? v.foot, hx = v.foot.x, hy = v.ground + 26; let b = ground4(C, { moon: v.moon, clouds: [[420, 420, 280, 12], [560, 300, 200, 9], [1010, 560, 220, 10]], bush: [[330, 220, 110, 3], [560, 220, 100, 5], [1100, 200, 170, 9, 2]], church: [900, 0.95], yew: { x: -110, y: 210, s: 1.08 }, wall: [800, 814, 960, 950], yB: 1430, h0: 50, h1: 130, rows: 7 });
  b += stone({ ...v.stone, seed: 8, lw: 7 }) + row(890, 1170, 1512, 120, 24, 5, nearCols(), t, { w: 18 }) + mist([[1180, 70, 0.26, 8]], t);
  b += F(sm([[-90, 1530], [120, 1490], [300, 1474], [460, 1482], [620, 1470], [800, 1486], [980, 1478], [1170, 1500], [1170, 2010], [-90, 2010]], true, 0.3), mix(deepG(), M.grass, 0.28)) ; let fl = ""; const cs = nearCols(); for (let i = 0; i < 56; i++) { const x = -60 + hash(i * 3.3) * 1000, y = 1486 + hash(i * 5.1) * 170, L = 60 + 70 * hash(i * 7), dir = hash(i) > 0.35 ? -1 : 1; fl += rot(x, y, dir * (68 + 18 * hash(i * 9)), F(bladeD(0, 0, L, 15, J(i, 24)), cs[i % cs.length], 0.9)); } b += fl;   // crushed flat
  for (const [x0, y0, l] of [[430, 1512, 150], [500, 1556, 180]]) { const L = l * (0.3 + 0.7 * pu); b += F(blob(x0 - L * 0.3, y0, 40 + L * 0.6, 17, x0, 0.14, 12), M.soil3) + F(blob(x0 - L * 0.3, y0 + 3, 28 + L * 0.5, 9, x0 + 3, 0.14, 10), M.soilD) + clods([[x0 + 40 + L * 0.25, y0 + 2, 16], [x0 + 66 + L * 0.3, y0 + 12, 10], [x0 + 30, y0 + 20, 8]], x0, { lw: 4 }); }
  b += F(blob(hx, hy, 128, 44, 5, 0.08, 14), M.soil3) + F(blob(hx, hy + 6, 106, 32, 9, 0.08, 14), M.soilD) + clods(alongRim([[hx - 128, hy - 2], [hx - 70, hy - 36], [hx, hy - 44], [hx + 70, hy - 36], [hx + 126, hy]], 36, 14, 26, 3), 7);
  // front: roots over the ankle (they stretch to footAt, snap at .5, whip back), the near lip, flying clods, low grass
  const sn = ss(0.42, 0.58, u); let f = ""; [[-92, 6, -26], [-44, 24, -8], [30, 28, 10], [84, 12, 24], [104, -4, 34]].forEach(([dx, dy, tx], i) => { const ax = hx + dx, ay = hy + dy, lag = clamp(sn * 1.3 - i * 0.06), ex = lerp(fa.x + tx, ax + dx * 0.7 + J(i, 20), lag), ey = lerp(fa.y - 34 - 10 * (i % 3), ay - 22 + 30 * lag, lag), mx = (ax + ex) / 2 + tx * 0.4, my = (ay + ey) / 2 - 18 - 40 * sin(lag * PI), d = `M${f1(ax)} ${f1(ay)}Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}` + (lag < 0.02 ? `q${f1(-tx * 0.6)} -16 ${f1(-tx * 1.3)} -4` : `q${f1(dx * 0.1)} -10 ${f1(dx * 0.2)} 4`); f += S(d, 13, E.ink, 0.8) + S(d, 8 - i * 0.6, i % 2 ? M.rootD : M.root); });
  f += clods(alongRim([[hx - 134, hy + 14], [hx - 70, hy + 40], [hx + 10, hy + 48], [hx + 80, hy + 36], [hx + 140, hy + 10]], 34, 18, 32, 13), 5);
  if (sn > 0 && u <= 1) { const tt = clamp((u - 0.42) / 0.58), fly = []; for (let i = 0; i < 16; i++) { const vx = J(i * 3 + 1, 330), vy = -(260 + 420 * hash(i * 7)), x = hx + J(i, 60) + vx * tt, y = Math.min(hy + 60 + 60 * hash(i * 5), hy + vy * tt + 900 * tt * tt); fly.push([x, y, (8 + 16 * hash(i * 11)) * Math.min(1, tt * 8)]); } f += clods(fly, 21, { lw: 4 }); }
  f += frontGrass([[1720, 170, 17], [1860, 230, 15], [1960, 270, 12]], t, 59, { solid: 1770, cap: (x) => (x > 760 ? 1590 : 1610), daisies: [[[120, 1620, 1.1], [700, 1640, 1.1]], [[330, 1700, 1.3], [1010, 1680, 1.2]], [[560, 1780, 1.4], [190, 1800, 1.4]]] });
  return { back: b, mid: "", front: f, over: "", at: { hole: { x: hx, y: hy, w: 212, h: 70 } } };
}
const DRAW = { SIDE: (C, st) => graveside("SIDE", C, st), TWO: (C, st) => graveside("TWO", C, st), TOP: topView, HANDIN: handin, CUT: cut, KISS: kiss, SINK: sinkView, TOMFACE: tomface, ONIONEYES: onioneyes, UNDER: under, COAT: coat, NELL: nellView, BEAMS: beams, SLEEVE: sleeve, GATE: gateView, STONETOP: stonetop, LOW: low, CRAWL: crawl };
export const VIEW_NAMES = Object.keys(DRAW);
export function yard(view, t = 0, st = {}) {
  const f = DRAW[view]; if (!f) throw new Error(`unquiet grave yard: no view "${view}" (have ${VIEW_NAMES.join(", ")})`);
  WIND = st.wind ?? 1; const defs = kit(), C = { t, night: st.night ?? NIGHT[view], sd: st.seed ?? 1 }, Y = f(C, { ...(VIEW_ST[view] ?? {}), ...st });
  return { ...Y, back: defs + Y.back, at: { ...VW[view].at, ...Y.at } };
}

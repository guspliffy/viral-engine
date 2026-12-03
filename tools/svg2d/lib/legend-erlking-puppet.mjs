// Erlking legend: the CUT-OUT PUPPET king (Jonny 3 Dec 2026: "trace Sol's king" over code drawing). Flat SVG parts traced from Sol's part sheets
// (assets/svg2d/erlking/*.svg, see its README.md) joined at measured pivots. Target look: design/erlking-style-1-king.jpg + erlking-style-3-frame0.jpg.
//
// USAGE  import * as EKP from "./legend-erlking-puppet.mjs";   (EK.king({ look: "trace", ... }) in legend-erlking-king.mjs routes here too)
//   EKP.king(o) -> { svg: "<g>...</g>", m }       one whole king; o keys and defaults:
//     view "34" | "front" | "side"   ("34")      body-34 / body-front / body-side
//     head "head-lure" ("head-lure"; "head-front" for view front) any of head-lure, head-profile, head-whisper, head-crack, head-cold, head-turn,
//                                                head-end, head-front ("lure" without the prefix works too)
//     headRot 0 (deg about the neck point, + = clockwise = the face tips forward/down for a king facing right; default per view HEADROT below)
//     arm "reach" | "hang" | null ("reach")      the PRIMARY arm: view 34 = the near shoulder (drawn over the head), front = the viewer's right
//                                                shoulder, side = the one shoulder. armRot 0 (deg about the shoulder, + = clockwise)
//     hand <hand name> ("hand-offer")            hand-offer, hand-reach, hand-grip, hand-rest, hand-frost, hand-cover (or without "hand-"), null = none;
//                                                the cuff follows the forearm; handRot 0 (deg about the wrist, extra)
//     arm2 "hang" (34 + front; side: none), arm2Rot 0, hand2 "hand-rest", hand2Rot 0: the SECOND arm (34: the far shoulder, drawn under the head;
//                                                front: the viewer's left shoulder, mirrored)
//     ribbons true    9 fog ribbons hang from the hem in a fan and sway (4 deg, 2.6 s) + slow drift; fog true: ground fog at the ribbon tips (+-20 px, 6 s)
//     LIFE (always, from t): drift x +-6 / y +-4 px (5.3 / 4.1 s), head +-1.5 deg (4.3 s), arms +-2, hands +-3 deg, eye glow pulse 0.12-0.22 (3 s),
//                     a frost drop (M.flowerL, 4 x 6 px at k 1) from a hair tip every 1.2 s, falling 60 px
//     mood true, tint 0.25: the whole puppet pulled toward the night LK.M.sky1 (feColorMatrix, luminance kept so the face stays lightest); moon rim on the
//                     moon side (o.moon = [x, y] px of the moon, or moonDir [-0.5, -0.87]) in M.moon at 0.5; grain true: LK.grain(7, 0.045) inside his
//                     silhouette (the sets' grain); a fog band (lightBlobs M.fog / fogL) over the lowest 25 % of the ribbons
//     glow false      pale ice-blue LK.lightBlobs round the face (alpha 0.18 at the centre); head-turn always gets an underlight blob (under 0 = off)
//     t 0 (s)  x 540, y 1700 (px: the ORIGIN = the hem's centre on its lowest point; the ribbons hang below it)  k 1 (px per body-sheet px)
//   m (px): head (face centre), neck, shoulder (primary), wrist, tip (hand's far end), shoulder2, wrist2, hem, ground, k
//   EKP.frost(name, x, y, k, rot)  frost1-4, origin = the stem's foot (bottom centre).  EKP.ice(name, x, y, k, rot)  ice1-6, origin = the top centre.
//   EKP.arm(o) -> { svg, wrist, tip }  one arm + hand alone: o.arm, x, y (= the shoulder point), k, armRot, hand, handRot, mirror.
//   EKP.frame0(t) -> king opts for frame 0 (the hook behind the horse: lure head level, reach arm, hand-reach; placed like EK.frame0 v6).
//   EKP.part(name) -> { inner, w, h, paths }   EKP.resetIds()  once per page (mask / clip ids).
// SIZES (k 1): body-34 546 x 771, head ~ 340 x 365 incl. crown (face hairline->chin ~140), arm-reach 503 long at SHEET.arm 0.6, ribbons ~395 long.
// Whole king (34, reach + hang, hand, 9 ribbons, fog) is ~1.3 MB of SVG text. Deterministic: phases from a hash of the part name, no clock, no random.
// Light: none baked in; the scene's LK.grade()/vignette do the mood. Colours of the optional blobs come from LK.M (call LK.mood first).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as LK from "./legend-erlking-look.mjs";

const DIR = fileURLToPath(new URL("../../../assets/svg2d/erlking/", import.meta.url));
const D = Math.PI / 180, TAU = Math.PI * 2;
const F = (v) => Math.round(v * 100) / 100;
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
let UID = 0;
export function resetIds() { UID = 0; }
const nid = () => `ekp${UID++}`;

// ---- parts: read once, outer <svg> stripped; numbers above 1 decimal are rounded (the traced files are integer / 1 decimal already)
const CACHE = new Map();
const r1 = (s) => s.replace(/(\d+\.\d)\d+/g, "$1");
export function part(name) {
  if (CACHE.has(name)) return CACHE.get(name);
  const s = readFileSync(DIR + name + ".svg", "utf8"), tag = s.match(/<svg[^>]*>/)[0];
  const w = +tag.match(/\swidth="([\d.]+)"/)[1], h = +tag.match(/\sheight="([\d.]+)"/)[1], paths = (s.match(/<path[^>]*\/>/g) || []).map(r1);
  const p = { name, w, h, paths, inner: paths.join("") }; CACHE.set(name, p); return p;
}
// relative scale of each source sheet (body sheet = 1), fitted to erlking-style-1-king.jpg: robe 771 px ~ Sol's robe 760 -> body 1; Sol's face hairline->chin
// ~130 vs head-lure ~138 (0.94) and Sol's crown->chin / robe 0.27 vs ours 0.32 (0.83) -> head 0.88 (between); Sol's shoulder->wrist ~450 vs arm-reach 818 (tab->forearm end) and Sol's hand ~150 vs hand-offer ~260 -> arm 0.6
// (0.55 by length, 0.6 keeps the bell sleeve nearer Sol's); Sol's ribbons ~400 below the hem vs rib ~395 -> fog 1.
export const SHEET = { body: 1, head: 0.88, arm: 0.6, fog: 1 };
const sheetOf = (n) => n.startsWith("body") ? "body" : n.startsWith("head") ? "head" : (n.startsWith("arm") || n.startsWith("hand")) ? "arm" : "fog";

// ---- PIVOTS, in each part's own px (the SVG's width/height space). How each was found (scratch scripts, 3 Dec: every SVG rasterised with playwright at 1:1,
// numpy on the alpha / gold pixels, plus 3x zoom grids of each tab read by eye):
//   heads  ring = bbox of the gold pixels (R>200, G>140, B<110) in the bottom 20 % rows; neck = centre of the ring's BOTTOM edge. The pale stub under
//          the ring is cut by the head mask (neck column below the ring = 0).
//   bodies neck = centre of the gold ring's TOP edge (= where the neck tab meets the ring; 3x grid). Pivot rule of the brief was "tab top": moved to the ring
//          top so the head's ring sits ON the body's ring and the tab (clipped away by tabNeck, it sticks out beyond the robe) leaves no gap.
//          neckAxis = the ring's tilt (deg, the neck leans that much right of vertical). sh.c = shoulder tab centre (rect paths with area/bbox = 1:
//          body-34 #36, body-front #33/#35, body-side #22; the tilted body-34 far tab from the 3x grid); sh.top = tab top centre 4 px higher (arm-hang
//          hangs from there so its leaves overlap the tab top). sh.tab = the tab polygon (always clipped: it sticks out of the robe), sh.fill =
//          the tab's fill + outline path indices (near.mjs bbox scan; always dropped instead when the tab lies inside the robe: the robe colour under it shows). hem = lowest opaque y every 20 px (alpha scan), x0..x1 = the hem span.
//   arms   sh = centre of the pale shoulder tab (arm-reach: x 8-95 y 70-203; arm-hang: rect path #27 68-168 x 11-22); the tab paths are dropped (drop) and
//          the dark under-shape left of / above the leaves cut (cut); inside tabBox only the light (leaf) paths + a 5 px rim (their ink) are kept, so no tab block shows; wrist = centre of the bare forearm's cut end (alpha scan
//          of the last column / row); axis = the forearm's direction (centres 60 px apart: reach -5.7 deg, hang 90).
//   hands  open = centre of the cuff's open end (alpha scan 4 px in; tilted cuffs grip / cover from the 3x grid), axis = the cuff's axis (normal of the
//          open edge); wrist = open + 30 px along the axis (inside the cuff, so the forearm's cut end is covered: cuff 94-110 px tall vs forearm 50).
//   ribbons top = centre of the first opaque rows (alpha scan); they are tucked 95 px under the hem (the pale chevron band at the top stays under the robe).
export const PIVOTS = {
  "body-34": { neck: [458, 108], neckAxis: 25.7, tabNeck: [[414, 86.7], [511, 133], [532.7, 88], [435.7, 41.7]],
    sh: { near: { c: [259.5, 193.5], top: [259.5, 137], tab: [[241, 139], [278, 139], [278, 248], [241, 248]], fill: [36, 122, 202, 354, 597], inside: true },
          far: { c: [519, 233], top: [520, 183], tab: [[503, 184], [538, 184], [528, 285], [494, 285]] } },
    hem: { x0: 8, x1: 470, prof: [[8, 753], [28, 761], [48, 762], [68, 755], [88, 746], [108, 740], [128, 743], [148, 752], [168, 758], [188, 756], [208, 749], [228, 741], [248, 742], [268, 750], [288, 760], [308, 762], [328, 757], [348, 746], [368, 740], [388, 744], [408, 753], [428, 757], [448, 750], [468, 742]] } },
  "body-front": { neck: [192, 37.5], neckAxis: 0, tabNeck: [[148, 37], [236, 37], [236, -2], [148, -2]],
    sh: { R: { c: [319, 141.5], top: [319, 92], tab: [[303, 94], [335, 94], [335, 189], [303, 189]] }, L: { c: [57, 142], top: [57, 92], tab: [[40, 94], [74, 94], [74, 190], [40, 190]] } },
    hem: { x0: 8, x1: 348, prof: [[8, 660], [28, 666], [48, 665], [68, 660], [88, 660], [108, 667], [128, 674], [148, 673], [168, 666], [188, 660], [208, 662], [228, 670], [248, 674], [268, 671], [288, 663], [308, 661], [328, 665], [348, 666]] } },
  "body-side": { neck: [332.2, 54.3], neckAxis: 52, tabNeck: [[305, 19.6], [359.4, 89], [406.6, 52], [352.2, -17.4]],
    sh: { one: { c: [272.5, 143.5], top: [272.5, 91], tab: [[256, 93], [289, 93], [289, 194], [256, 194]], fill: [22, 102, 253], inside: true } },
    hem: { x0: 8, x1: 268, prof: [[8, 651], [28, 658], [48, 657], [68, 650], [88, 648], [108, 655], [128, 660], [148, 657], [168, 651], [188, 653], [208, 660], [228, 659], [248, 653], [268, 652]] } },
  "arm-reach": { sh: [51.5, 136.5], wrist: [830, 155], axis: -5.7, anchor: "c", drop: [14, 30, 61], cut: [[-1, -1], [20, -1], [20, 440], [-1, 440]], tabBox: [8, 68, 96, 205] },
  "arm-hang": { sh: [118, 16], wrist: [119, 575], axis: 90, anchor: "top", drop: [27, 70, 110], cut: [[-1, -1], [223, -1], [223, 22], [-1, 22]] },
  "hand-offer": { open: [7, 107], axis: 0 }, "hand-reach": { open: [8, 134], axis: 0 }, "hand-grip": { open: [18, 162], axis: 9 },
  "hand-rest": { open: [7, 55], axis: 0 }, "hand-frost": { open: [8, 125], axis: 0 }, "hand-cover": { open: [22, 85], axis: 11.8 },
  "head-lure": { ring: [142, 321, 179, 333] }, "head-profile": { ring: [150, 322, 182, 333] }, "head-whisper": { ring: [137, 318, 165, 331] },
  "head-crack": { ring: [150, 319, 189, 333] }, "head-cold": { ring: [146, 317, 186, 330] }, "head-turn": { ring: [157, 327, 190, 330] },
  "head-end": { ring: [153, 328, 187, 341] }, "head-front": { ring: [158, 325, 216, 340] },
  rib: { rib1: [62, 8], rib2: [57.5, 8], rib3: [54.5, 8], rib4: [59.5, 8], rib5: [55, 8], rib6: [57.5, 8], rib7: [60.5, 8], rib8: [56, 8], rib9: [54.5, 8] },
};
for (const [n, p] of Object.entries(PIVOTS)) if (n.startsWith("hand-")) { const a = p.axis * D; p.wrist = [p.open[0] + 30 * Math.cos(a), p.open[1] + 30 * Math.sin(a)]; }
for (const [n, p] of Object.entries(PIVOTS)) if (n.startsWith("head-")) p.neck = [(p.ring[0] + p.ring[2]) / 2, p.ring[3]];
// LIFE (Jonny 3 Dec 18:48 "not still frames"): eyes = the cyan eye pixels' centre (B>190, G>150, R<140, B-R>80, middle band; ice false hits removed by eye;
// head-cold has none: its eyes are dark); tips = local lowest points of the alpha in the bottom 20 % (hair / drip ends) where the frost drops leave.
export const LIFE = {
  "head-lure": { eyes: [[217, 170], [257, 188]], tips: [[62, 348], [201, 343], [235, 355]] }, "head-profile": { eyes: [[215, 162]], tips: [[56, 348], [67, 349], [201, 351], [218, 343]] },
  "head-whisper": { eyes: [[221, 199]], tips: [[51, 349], [189, 355], [225, 368], [250, 342]] }, "head-crack": { eyes: [[225, 178], [266, 194]], tips: [[63, 352], [217, 359], [249, 350]] },
  "head-cold": { eyes: [], tips: [[59, 348], [91, 349], [210, 352], [245, 345]] }, "head-turn": { eyes: [[213, 207], [267, 188]], tips: [[64, 346], [115, 348], [212, 355], [248, 352]] },
  "head-end": { eyes: [[235, 182]], tips: [[67, 358], [87, 359], [209, 365], [239, 357]] }, "head-front": { eyes: [[159, 164], [218, 163]], tips: [[114, 370], [146, 363], [258, 370]] },
};
const wav = (t, per, ph) => Math.sin(TAU * (t / per + ph));
const rgbOf = (c) => { c = String(c ?? "#888888"); if (c[0] === "#") { const v = parseInt(c.slice(1, 7), 16); return [v >> 16, (v >> 8) & 255, v & 255]; } const m = c.match(/[\d.]+/g) || [136, 136, 136]; return m.slice(0, 3).map(Number); };
export const HEADROT = { 34: 25.7, front: 0, side: 52 };   // default headRot per view = the body's neckAxis: the head's ring lies flush on the body's ring
const BODY = { 34: "body-34", front: "body-front", side: "body-side" };
const SLOTS = { 34: ["near", "far"], front: ["R", "L"], side: ["one", null] };
const GFOG = { 34: "gfog1", front: "gfog2", side: "gfog3" };
const nm = (pre, v) => v == null ? null : (String(v).startsWith(pre) ? String(v) : pre + v);

// ---- helpers: a placement maps part px -> page px: p = at + R(rot) * diag(sx, sy) * (q - pv)
const place = (at, rot, sx, sy, pv) => { const c = Math.cos(rot * D), s = Math.sin(rot * D);
  return { tf: `translate(${F(at[0])} ${F(at[1])}) rotate(${F(rot)}) scale(${F(sx)} ${F(sy)}) translate(${F(-pv[0])} ${F(-pv[1])})`,
    map: (q) => { const u = (q[0] - pv[0]) * sx, v = (q[1] - pv[1]) * sy; return [at[0] + u * c - v * s, at[1] + u * s + v * c]; } }; };
const polyD = (P) => "M" + P.map((p) => `${F(p[0])},${F(p[1])}`).join("L") + "Z";
const holes = (P) => { const id = nid(); return { id, def: `<clipPath id="${id}"><path clip-rule="evenodd" d="M-5000,-5000H6000V6000H-5000Z${P.map(polyD).join("")}"/></clipPath>` }; };
const lum = (pp) => { const m = pp.match(/fill="#([0-9A-Fa-f]{6})"/); if (!m) return 0; const v = parseInt(m[1], 16); return ((v >> 16) + ((v >> 8) & 255) + (v & 255)) / 3; };
const inner = (name, drop = []) => { const p = part(name); if (!drop.length) return p.inner; const S = new Set(drop); return p.paths.filter((_, i) => !S.has(i)).join(""); };

// one arm (+ hand) with its shoulder pivot at `at` (page px), arm scale ka (page px per arm-sheet px)
function armAt(armName, at, rot, mirror, ka, handName, handRot) {
  const A = PIVOTS[armName], mx = mirror ? -1 : 1, P = place(at, rot, mx * ka, ka, A.sh), cut = holes([A.cut]);
  let body = inner(armName, A.drop), defs = cut.def;
  if (A.tabBox) { const [x0, y0, x1, y1] = A.tabBox, ap = part(armName), id = nid(), S = new Set(A.drop);
    const leaf = ap.paths.filter((pp, i) => !S.has(i) && lum(pp) > 70).map((pp) => pp.replace(/fill="#[0-9A-Fa-f]{6}"/, 'fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"')).join("");
    defs += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${ap.w + 20}" height="${ap.h + 20}"><path fill-rule="evenodd" fill="#fff" d="M-10,-10H${ap.w + 10}V${ap.h + 10}H-10Z${polyD([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])}"/><g clip-path="url(#${id}c)">${leaf}</g><clipPath id="${id}c"><path d="${polyD([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])}"/></clipPath></mask>`;
    body = `<g mask="url(#${id})">${body}</g>`; }
  let svg = `<g transform="${P.tf}">${defs}<g clip-path="url(#${cut.id})">${body}</g></g>`;
  const wrist = P.map(A.wrist), th = rot + Math.atan2(Math.sin(A.axis * D), mx * Math.cos(A.axis * D)) / D;
  let tip = wrist;
  if (handName) { const Hp = PIVOTS[handName], hp = part(handName), phi = Math.atan2(Math.sin(Hp.axis * D), mx * Math.cos(Hp.axis * D)) / D, hr = th - phi + (handRot ?? 0);
    const Q = place(wrist, hr, mx * ka, ka, Hp.wrist); svg += `<g transform="${Q.tf}">${hp.inner}</g>`; tip = Q.map([hp.w - 10, Hp.wrist[1]]); }
  return { svg, wrist, tip, dir: th };
}
export function arm(o = {}) { const r = armAt(nm("arm-", o.arm ?? "reach"), [o.x ?? 0, o.y ?? 0], o.armRot ?? 0, !!o.mirror, (o.k ?? 1) * SHEET.arm, nm("hand-", o.hand === undefined ? "offer" : o.hand), o.handRot ?? 0);
  return { svg: `<g>${r.svg}</g>`, wrist: r.wrist.map(F), tip: r.tip.map(F) }; }

const hemY = (H, x) => { const P = H.prof; if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };

// ribbons: the top RIB.cut rib px (the pale chevron band) is clipped off; the cut line sits RIB.tuck body px above the hem (behind the robe); scaled
// sx 0.9 / sy 1.5 so the visible length (~380) matches Sol's ribbons (~400 under the robe) without fattening them.
export const RIB = { cut: 120, tuck: 20, sx: 0.9, sy: 1.5 };
// ribbons + ground fog, in body px through the body placement Bp (scale sB)
function ribbonsSvg(view, Bv, Bp, sB, t, fog) {
  const H = Bv.hem, names = Object.keys(PIVOTS.rib).slice().sort((a, b) => hash(a + view) - hash(b + view)), fk = SHEET.fog / SHEET.body;
  let s = "";
  names.forEach((rn, i) => { const u = i / 8, bx = lerp(H.x0 + 25, H.x1 - 25, u), top = [bx, hemY(H, bx) - RIB.tuck], ph = hash(rn), sc = 0.85 + 0.3 * hash(rn + "s"), fl = hash(rn + "f") < 0.5 ? -1 : 1;
    const rot = lerp(14, -14, u) + 4 * Math.sin(TAU * (t / 2.6 + ph)) + 1.5 * Math.sin(TAU * (t / 11 + hash(rn + "d")));
    const rp = part(rn), cid = nid(), P = place(Bp.map(top), rot, fl * sc * RIB.sx * fk * sB, sc * RIB.sy * fk * sB, [PIVOTS.rib[rn][0], RIB.cut]);
    s += `<g transform="${P.tf}"><clipPath id="${cid}"><rect x="-5" y="${RIB.cut}" width="${rp.w + 10}" height="${rp.h}"/></clipPath><g clip-path="url(#${cid})">${rp.inner}</g></g>`; });
  if (fog) { const g = GFOG[view], gp = part(g), cx = (H.x0 + H.x1) / 2 + 20 * Math.sin(TAU * (t / 6 + hash(g))), cy = Math.max(...H.prof.map((p) => p[1])) + 360;
    const P = place(Bp.map([cx, cy]), 0, fk * sB, fk * sB, [gp.w / 2, gp.h / 2]); s += `<g transform="${P.tf}" opacity="0.9">${gp.inner}</g>`; }
  return s;
}

// the head on the neck point `at`: bottom 18 % faded (linear alpha mask), the neck column stays solid down to the ring bottom, nothing under the ring
function headAt(headName, at, rot, kh) {
  const hp = part(headName), Hp = PIVOTS[headName], P = place(at, rot, kh, kh, Hp.neck), id = nid(), gid = nid(), y0 = hp.h * 0.82, [rx0, , rx1, rb] = Hp.ring;
  const mask = `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${F(y0)}" x2="0" y2="${hp.h}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`
    + `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${hp.w + 20}" height="${hp.h + 20}"><rect x="-10" y="-10" width="${hp.w + 20}" height="${F(y0 + 10)}" fill="#fff"/>`
    + `<rect x="-10" y="${F(y0)}" width="${hp.w + 20}" height="${F(hp.h - y0 + 10)}" fill="url(#${gid})"/><rect x="${rx0 - 3}" y="${F(y0)}" width="${rx1 - rx0 + 6}" height="${F(rb - y0)}" fill="#fff"/>`
    + `<rect x="${rx0 - 3}" y="${rb}" width="${rx1 - rx0 + 6}" height="${hp.h - rb + 10}" fill="#000"/></mask>`;
  return { svg: `<g transform="${P.tf}">${mask}<g mask="url(#${id})">${hp.inner}</g></g>`, map: P.map, face: P.map([hp.w * 0.55, hp.h * 0.55]), chin: P.map([hp.w * 0.62, hp.h * 0.74]), kh: kh * hp.h };
}

export function king(o = {}) {
  const view = String(o.view ?? "34"), bn = BODY[view], Bv = PIVOTS[bn], bp = part(bn), k = o.k ?? 1, t = o.t ?? 0, sB = k * SHEET.body, ka = k * SHEET.arm, kh = k * SHEET.head;
  const x = (o.x ?? 540) + 6 * wav(t, 5.3, 0.13) * Math.max(0.5, k), y = (o.y ?? 1700) + 4 * wav(t, 4.1, 0.71) * Math.max(0.5, k), org = [(Bv.hem.x0 + Bv.hem.x1) / 2, Math.max(...Bv.hem.prof.map((p) => p[1]))], Bp = place([x, y], 0, sB, sB, org);
  const [s1, s2] = SLOTS[view], a1 = nm("arm-", o.arm === undefined ? "reach" : o.arm), a2 = s2 ? nm("arm-", o.arm2 === undefined ? "hang" : o.arm2) : null;
  const h1 = nm("hand-", o.hand === undefined ? "offer" : o.hand), h2 = nm("hand-", o.hand2 === undefined ? "rest" : o.hand2);
  // body: neck tab always cut; every shoulder tab cut (sticks out) or its fill path dropped (inside the robe), covered by an arm or not
  const cuts = [Bv.tabNeck], drop = [];
  [s1, s2].forEach((sl) => { if (!sl) return; const S = Bv.sh[sl]; if (S.inside) drop.push(...S.fill); else cuts.push(S.tab); });
  const bc = holes(cuts);
  let back = o.ribbons === false ? "" : ribbonsSvg(view, Bv, Bp, sB, t, o.fog !== false);
  const body = `<g transform="${Bp.tf}">${bc.def}<g clip-path="url(#${bc.id})">${inner(bn, drop)}</g></g>`;
  const armIn = (sl, an, rot, hn, hr, mirror) => { const S = Bv.sh[sl], A = PIVOTS[an]; return armAt(an, Bp.map(S[A.anchor]), rot, mirror, ka, hn, hr); };
  const A2 = a2 ? armIn(s2, a2, (o.arm2Rot ?? 0) + 2 * wav(t, 3.9, 0.55), h2, (o.hand2Rot ?? 0) + 3 * wav(t, 3.1, 0.2), view === "front") : null;
  const A1 = a1 ? armIn(s1, a1, (o.armRot ?? 0) + 2 * wav(t, 3.7, 0.3), h1, (o.handRot ?? 0) + 3 * wav(t, 2.9, 0.6), false) : null;
  const hn = nm("head-", o.head ?? (view === "front" ? "front" : "lure")), neck = Bp.map(Bv.neck), Hd = headAt(hn, neck, (o.headRot ?? HEADROT[view]) + 1.5 * wav(t, 4.3, hash(hn)), kh);
  const M = LK.M; let glow = "", under = "";
  if (o.glow) glow = LK.lightBlobs(Hd.face[0], Hd.face[1], [0.42, 0.3, 0.2].map((r) => r * Hd.kh), M.frost, [0.06, 0.06, 0.06], 7, 1.1);
  if (hn === "head-turn" && o.under !== 0) under = LK.lightBlobs(Hd.chin[0], Hd.chin[1], [0.2, 0.12].map((r) => r * Hd.kh), M.moon ?? M.frost, [0.12, 0.12], 9, 0.8);
  // life: eye glow pulse (alpha 0.12-0.22, 3 s) + a frost drop every 1.2 s from a hair tip, falling 60 px (k 1) in 1 s, fading
  const L = LIFE[hn], ea = 0.17 + 0.05 * wav(t, 3, 0.25); let eyes = "", drops = "";
  L.eyes.forEach((e, i) => { const p = Hd.map(e); eyes += LK.lightBlobs(p[0], p[1], [14 * kh, 7 * kh], M.kEye ?? M.frost, [ea * 0.55, ea * 0.45], 21 + i, 0.8); });
  for (let j = Math.floor(t / 1.2) - 1; j <= Math.floor(t / 1.2); j++) { const u = (t - j * 1.2) / 1.0; if (u < 0 || u >= 1) continue;
    const tp = L.tips[Math.floor(hash(hn + "drop" + j) * L.tips.length)], p = Hd.map(tp);
    drops += `<ellipse cx="${F(p[0])}" cy="${F(p[1] + 60 * k * u * u)}" rx="${F(2 * k)}" ry="${F(3 * k)}" fill="${M.flowerL ?? M.frost}" opacity="${F(0.9 * (1 - u))}"/>`; }
  // fog band over the lowest 25 % of the ribbons (LK fog colours), drifting
  let band = "";
  if (o.ribbons !== false) { const Lr = (part("rib1").h - RIB.cut) * RIB.sy * SHEET.fog * sB, H = Bv.hem, yb = Bp.map([0, org[1] - RIB.tuck])[1] + 0.85 * Lr;
    for (let i = 0; i < 5; i++) { const bx = Bp.map([lerp(H.x0 - 40, H.x1 + 40, i / 4), 0])[0] + 12 * k * wav(t, 6.5, i * 0.21);
      band += LK.lightBlobs(bx, yb, [0.5 * Lr, 0.32 * Lr], i % 2 ? M.fogL ?? M.fog : M.fog, [0.32, 0.3], 31 + i, 0.32); } }
  const kid = nid(), fid = nid(), wid = nid(), gm = nid(), sN = o.tint ?? 0.25, N = rgbOf(M.night ?? M.sky1), nmx = Math.max(...N, 1), Nn = N.map((c) => c / nmx);
  const mrow = (i) => [0, 1, 2].map((j) => F((i === j ? 1 - sN : 0) + sN * Nn[i] * [0.3, 0.59, 0.11][j] * 1.15)).join(" ") + " 0 0";
  const md = o.moon && Hd.face ? (() => { const v = [o.moon[0] - Hd.face[0], o.moon[1] - Hd.face[1]], l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; })() : (o.moonDir ?? [-0.5, -0.87]);
  const rw = 3 * Math.min(2, Math.max(0.6, k)), useMood = o.mood !== false;
  const filt = `<filter id="${fid}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">`
    + (useMood ? `<feColorMatrix in="SourceGraphic" type="matrix" values="${mrow(0)} ${mrow(1)} ${mrow(2)} 0 0 0 1 0" result="tint"/>` : `<feOffset in="SourceGraphic" result="tint"/>`)
    + `<feOffset in="SourceAlpha" dx="${F(-md[0] * rw)}" dy="${F(-md[1] * rw)}" result="sh"/><feComposite in="SourceAlpha" in2="sh" operator="out" result="rim"/>`
    + `<feFlood flood-color="${M.moon ?? M.frost}" flood-opacity="0.5"/><feComposite in2="rim" operator="in" result="rimc"/><feMerge><feMergeNode in="tint"/><feMergeNode in="rimc"/></feMerge></filter>`
    + `<filter id="${wid}"><feFlood flood-color="#fff"/><feComposite in2="SourceAlpha" operator="in"/></filter>`
    + `<mask id="${gm}" maskUnits="userSpaceOnUse" x="-20000" y="-20000" width="40000" height="40000"><use href="#${kid}" filter="url(#${wid})"/></mask>`;
  const gs = Math.max(1, k), grain = o.grain === false ? "" : `<g mask="url(#${gm})"><g transform="translate(${F(x)} ${F(y)}) scale(${F(gs)}) translate(-540 -1300)">${LK.grain(7, 0.045)}</g></g>`;
  const svg = `<g>${filt}<g filter="url(#${fid})"><g id="${kid}">${back}${body}${band}${A2 ? A2.svg : ""}${glow}${Hd.svg}${under}${A1 ? A1.svg : ""}</g></g>${grain}${eyes}${drops}</g>`;
  const P2 = (p) => p ? p.map(F) : null;
  const m = { head: P2(Hd.face), neck: P2(neck), shoulder: A1 ? P2(Bp.map(Bv.sh[s1][PIVOTS[a1].anchor])) : null, wrist: A1 ? P2(A1.wrist) : null, tip: A1 ? P2(A1.tip) : null,
    shoulder2: A2 ? P2(Bp.map(Bv.sh[s2][PIVOTS[a2].anchor])) : null, wrist2: A2 ? P2(A2.wrist) : null, hem: [F(x), F(y)], ground: [F(x), F(y)], k };
  return { svg, m };
}

export function frost(name, x, y, k = 1, rot = 0) { const p = part(nm("frost", String(name).replace(/^frost/, ""))), s = k * SHEET.fog; return `<g transform="${place([x, y], rot, s, s, [p.w / 2, p.h - 8]).tf}">${p.inner}</g>`; }
export function ice(name, x, y, k = 1, rot = 0) { const p = part(nm("ice", String(name).replace(/^ice/, ""))), s = k * SHEET.fog; return `<g transform="${place([x, y], rot, s, s, [p.w / 2, 8]).tf}">${p.inner}</g>`; }

// frame 0 (the hook): v6 numbers of EK.frame0 (director's spec, legend-erlking-king.mjs): face centre at (259, 710) + 20 px gain by 1.8 s (body 0.2 s late),
// the reach fingertips aimed at the v6 tip track (from 40 u under the hood to 8 u short of it, 4.6 px/u, hood (508, 730)); k so the face ~7 % of the frame.
export function frame0(t = 0) {
  const k = 0.75, gain = (tt) => 20 * sm(tt / 1.8), u1 = sm((t - 0.5) / 1.3), lift = sm(t / 0.5), hood = [508, 730];
  const tip = [lerp(hood[0] - 25 * 4.6, hood[0] - 8 * 4.6, u1), lerp(hood[1] + 40 * 4.6, hood[1], lift)];
  const base = { view: "34", head: "head-lure", headRot: 0, arm: "reach", hand: "hand-reach", k, t, x: 0, y: 0 }, m0 = king(base).m;
  const x = 259 + gain(t - 0.2) - m0.head[0], y = 710 - m0.head[1], sh = [m0.shoulder[0] + x, m0.shoulder[1] + y], tp = [m0.tip[0] + x, m0.tip[1] + y];
  const armRot = (Math.atan2(tip[1] - sh[1], tip[0] - sh[0]) - Math.atan2(tp[1] - sh[1], tp[0] - sh[0])) / D;
  return { ...base, x, y, armRot: F(armRot), tipTarget: tip.map(F) };
}

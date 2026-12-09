// Acting layer of the Talker and Teller (traced actors): the sheet's own blink and speaking mouth, and the neck under-fill.
// Replaces folklore's faceFx (a thick lid bar + a red O: wrong for these two). The shared code (lib/folklore/cast/actor.mjs) is not touched:
// drawTalker / drawTeller are made with actingActor(), which strips pose.blink / pose.mouth before the shared draw and puts the finished
// shapes into an extra head part "fx" (drawn right after the face, bound to the head bone) of the trace, for the length of that one call.
//   pose.blink 0..1   >= 0.5 = lids closed: skin (sampled from the face) over each eye, white and iris fully, and ONE lid line in the sheet's
//                     line colour (#3a2c26), the width of the traced lines, at eye width, a slight downward arc. In every view that has eyes.
//   pose.mouth 0..1   the sheet's speaking mouth: a small rounded triangle (left tip, upper right, lower right), dark warm red-brown inside
//                     (sampled from the sheet's speaking close-up), a thin lip line of the mouth line's weight; 0.05 or less = the sheet's closed mouth;
//                     1 = the sheet's size, never bigger; width 0.6 + 0.4 mouth, height = mouth. Three quarters as wide in the profile-type views (profile,
//                     walk1-4, give, take, carry1-4, umbrella1-4). The shape data is heads.mjs' (built from the same sheet close-ups).
//                     review-2 note 66: the JAW and the lower lip drop with the mouth: the face's own paths below the mouth line are copied warped (everything under the
//                     mouth line moves down by up to 0.05 H x mouth, eased in over 0.12 H) over the face, so chin, lower lip and jaw line travel with the opening;
//                     the closed-mouth line is covered by a skin patch kept INSIDE the face outline (profile views: the patch used to poke out beyond the contour).
//   pose.lids 0..1    lowered lids (review-2 note 67, look down: the head turns 8 degrees at most, the eyes do the rest): skin over the upper `lids` of each eye and a lid
//                     line at its lower edge; 0.5 = half-lidded. Look down = { neck: -2, head: -6, lids: 0.5 }.
//   neck under-fill   part "fx" also holds a skin tube (neck width, from inside the collar up to under the chin) bound to the HEAD bone with its
//                     lower end at the head pivot, which sits inside the collar: whatever angle the head turns to, skin shows between jaw and collar,
//                     never paper. See HEAD_RANGE for the angles that stay clean.
// A head from another actor on this body (look.head = another of these actors) gets its own blink / mouth the same way.
import { makeActor } from "../../../folklore/cast/actor.mjs";
import { loadTraced } from "../../../folklore/cast/traced.mjs";

export const INK = "#3a2c26";                       // the sheet's line colour
const MOUTH = { talker: { w: 0.096, h: 0.071, fill: "#4a2619" }, teller: { w: 0.078, h: 0.07, fill: "#52302a" } };   // heads.mjs: the speaking close-up's opening
const EYE_WHITE = "#f8ecd8";   // sampled from the sheet's eyes
const TRI = [[0, 0.62], [0.97, 0.12], [0.78, 0.98]], ROUND = 0.34;
const PROFILE = /^(profile|walk\d?|give|take|carry\d|umbrella\d)$/;
const LINE_PX = 5.3;                                 // the x4 line width of the traces (bases-gen.py LINE SETTINGS: median 5.3 px), in the view's crop px
const ALIAS = { full: "tq", head: "p1" };
const lum = (c) => 0.299 * parseInt(c.slice(1, 3), 16) + 0.587 * parseInt(c.slice(3, 5), 16) + 0.114 * parseInt(c.slice(5, 7), 16);
const bb = (cmds) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of cmds) for (let i = 1; i < c.length; i += 2) { x0 = Math.min(x0, c[i]); x1 = Math.max(x1, c[i]); y0 = Math.min(y0, c[i + 1]); y1 = Math.max(y1, c[i + 1]); } return { x0, x1, y0, y1 }; };
const skinOf = (T) => { let best = 0, skin = "#e9b587"; for (const p of T.parts.face?.paths ?? []) { if (lum(p.fill) < 150 || p.d.length < 3) continue; const b = bb(p.d), a = (b.x1 - b.x0) * (b.y1 - b.y0); if (a > best) { best = a; skin = p.fill; } } return skin; };

// the face's skin region (every non-ink face fill, flattened): a patch is pulled inside it, so no skin shows beyond the face's edge
function flatten(cmds) {
  const polys = []; let cur = null, last = null;
  for (const c of cmds) {
    if (c[0] === "M") { cur = [[c[1], c[2]]]; polys.push(cur); last = [c[1], c[2]]; }
    else if (c[0] === "L") { cur.push([c[1], c[2]]); last = [c[1], c[2]]; }
    else if (c[0] === "Q") { for (let i = 1; i <= 6; i++) { const t = i / 6, u = 1 - t; cur.push([u * u * last[0] + 2 * u * t * c[1] + t * t * c[3], u * u * last[1] + 2 * u * t * c[2] + t * t * c[4]]); } last = [c[3], c[4]]; }
    else if (c[0] === "C") { for (let i = 1; i <= 6; i++) { const t = i / 6, u = 1 - t; cur.push([u ** 3 * last[0] + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t ** 3 * c[5], u ** 3 * last[1] + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t ** 3 * c[6]]); } last = [c[5], c[6]]; }
  }
  return polys;
}
function insideOf(T) {
  const Z = [...(T.eyes ?? []).map(([x, y, w, h]) => [x, y, w * 0.55, h * 0.8]), ...(T.mouth ? [[T.mouth[0], T.mouth[1], T.mouth[2] * 0.55, T.mouth[3] * 0.9 + 0.006]] : [])];   // the eyes' and the mouth's own marks are dark paths: they count as face
  const P = (T.parts.face?.paths ?? []).filter((p) => lum(p.fill) >= 75 && p.d.length > 3).map((p) => ({ polys: flatten(p.d), b: bb(p.d) }));
  return ([x, y]) => Z.some(([zx, zy, hw, hh]) => Math.abs(x - zx) <= hw && Math.abs(y - zy) <= hh) || P.some(({ polys, b }) => {
    if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) return false;
    let n = 0; for (const pl of polys) for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const a = pl[i], q = pl[j]; if ((a[1] > y) !== (q[1] > y) && x < ((q[0] - a[0]) * (y - a[1])) / (q[1] - a[1]) + a[0]) n++; }
    return n % 2 === 1;
  });
}
// pull each vertex of a patch toward its centre until it is inside the face
function clampIn(pts, c, inside) {
  return pts.map((p) => { if (inside(p)) return p; let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; inside([c[0] + (p[0] - c[0]) * m, c[1] + (p[1] - c[1]) * m]) ? (lo = m) : (hi = m); } return [c[0] + (p[0] - c[0]) * lo * 0.97, c[1] + (p[1] - c[1]) * lo * 0.97]; });
}

// outer outline test: inside ANY single polygon of the face's light paths (holes count as inside: the mouth line and the eyes are holes in the skin path)
function outerOf(T) {
  const P = (T.parts.face?.paths ?? []).filter((p) => lum(p.fill) >= 75 && p.d.length > 3).map((p) => ({ polys: flatten(p.d), b: bb(p.d) }));
  return ([x, y]) => P.some(({ polys, b }) => { if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) return false;
    return polys.some((pl) => { let n = 0; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const a = pl[i], q = pl[j]; if ((a[1] > y) !== (q[1] > y) && x < ((q[0] - a[0]) * (y - a[1])) / (q[1] - a[1]) + a[0]) n++; } return n % 2 === 1; }); });
}
// jaw drop (note 66): the face's paths with every vertex below the mouth line moved down by D x ramp (y up, H units); long edges are subdivided so the warp bends them
const JAW = { drop: 0.05, ramp: 0.12 };
function jawPaths(T, m) {
  const y0 = T.mouth[1] + T.mouth[3] * 0.5, D = JAW.drop * m, sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, out = [];
  const warp = ([x, y]) => [x, y - D * sm((y0 - y) / JAW.ramp)];
  for (const p of T.parts.face?.paths ?? []) {
    if (p.d.length < 3) continue;
    const polys = flatten(p.d).map((pl) => { const o = []; for (let i = 0; i < pl.length; i++) { const a = pl[i], b = pl[(i + 1) % pl.length], n = Math.min(40, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.012)); for (let k = 0; k < n; k++) o.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); } return o; });
    const d = polys.filter((pl) => pl.length > 2).flatMap((pl) => poly(pl.map(warp)));
    out.push({ d, fill: p.fill });
  }
  return out;
}

// ---- shapes: polygons in H units (y up) -> path command lists
const poly = (pts) => [["M", ...pts[0]], ...pts.slice(1).map((p) => ["L", ...p]), ["Z"]];
const ellipse = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((2 * Math.PI * i) / n), cy + ry * Math.sin((2 * Math.PI * i) / n)]);
// a stroke along a polyline as a filled ribbon (round ends), half width wh at the middle, tapering to 0.6 of it at the ends
function ribbon(line, wh) {
  const n = line.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const t = i / (n - 1), w = wh * (0.6 + 0.4 * Math.sin(Math.PI * t));
    L.push([line[i][0] + nx * w, line[i][1] + ny * w]); R.push([line[i][0] - nx * w, line[i][1] - ny * w]);
  }
  const cap = (c, dir, k) => Array.from({ length: 5 }, (_, i) => { const a = dir + Math.PI * (i + 1) / 6 * k; return [c[0] + wh * 0.6 * Math.cos(a), c[1] + wh * 0.6 * Math.sin(a)]; });
  const a0 = Math.atan2(line[1][1] - line[0][1], line[1][0] - line[0][0]), a1 = Math.atan2(line[n - 1][1] - line[n - 2][1], line[n - 1][0] - line[n - 2][0]);
  return poly([...L, ...cap(line[n - 1], a1 + Math.PI / 2, -1), ...R.reverse(), ...cap(line[0], a0 - Math.PI / 2, -1)]);
}
const quad = (a, c, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]]; });
// the speaking mouth's rounded triangle as a closed polyline (H units)
function mouthPoly(mo, who, m, profile) {
  const S = MOUTH[who], sx = (0.6 + 0.4 * m) * (profile ? 0.75 : 1), w = S.w * sx, h = S.h * m, top = mo[1] + 0.004;
  const V = TRI.map(([u, v]) => [mo[0] + (u - 0.5) * w, top - v * h]), n = 3, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], o = [];
  for (let i = 0; i < n; i++) { const prev = V[(i + n - 1) % n], cur = V[i], next = V[(i + 1) % n]; o.push(...quad(mix(cur, prev, ROUND), cur, mix(cur, next, ROUND), 6)); }
  return o;
}
const grow = (pts, d) => { const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); return pts.map((p) => { const dx = p[0] - c[0], dy = p[1] - c[1], r = Math.hypot(dx, dy) || 1; return [p[0] + dx / r * d, p[1] + dy / r * d]; }); };

// the head part "fx": blink and mouth paths for this call (H units of the trace, y up)
export function fxPaths(T, who, v, { blink = 0, mouth = 0, lids = 0 } = {}) {
  const out = [], skin = skinOf(T), lw = Math.max(0.011, LINE_PX / T.Hpx), jaw = mouth > 0.05 && T.mouth && MOUTH[who] && T.parts.face;
  const inside = jaw && PROFILE.test(v) ? outerOf(T) : insideOf(T);
  if (jaw) out.push(...jawPaths(T, Math.min(1, mouth)));
  if (blink < 0.5) for (const [x, y, w, h] of T.eyes ?? []) out.push({ d: poly(ellipse(x, y, w * 0.46, h * 0.5)), fill: EYE_WHITE, under: true });   // the sheet's eye white is paper-coloured (the tracer cut it as background): a hole, filled here under the face
  if (blink < 0.5 && lids > 0.02) for (const [x, y, w, h] of T.eyes ?? []) {   // lowered lids: skin over the upper part of the eye, the lid line along its lower edge
    const yl = y + h * 0.5 - h * Math.min(1, lids) * 0.95, sag = h * 0.18;
    out.push({ d: poly(clampIn(quad([x - w * 0.62, y + h * 0.9], [x, y + h * 1.25], [x + w * 0.62, y + h * 0.9]).concat(quad([x + w * 0.62, yl], [x, yl - sag], [x - w * 0.62, yl])), [x, y], inside)), fill: skin });
    out.push({ d: ribbon(quad([x - w * 0.5, yl], [x, yl - sag], [x + w * 0.5, yl]), lw / 2), fill: INK });
  }
  if (blink >= 0.5) for (const [x, y, w, h] of T.eyes ?? []) {
    out.push({ d: poly(clampIn(ellipse(x, y, w * 0.64, h * 0.8), [x, y], inside)), fill: skin });
    const y0 = y + h * 0.04, sag = h * 0.36;
    out.push({ d: ribbon(quad([x - w * 0.5, y0], [x, y0 - sag], [x + w * 0.5, y0]), lw / 2), fill: INK });
  }
  if (mouth > 0.05 && T.mouth && MOUTH[who]) {
    const [mx, my, mw, mh] = T.mouth, m = Math.min(1, mouth), profile = PROFILE.test(v);
    const ax = mw * 0.62 + 0.006, ay = mh * 0.8 + 0.012, box = [[-1, 1], [-0.3, 1], [0.3, 1], [1, 1], [1, 0], [1, -1], [0.3, -1], [-0.3, -1], [-1, -1], [-1, 0]].map(([u, v]) => [mx + u * ax, my + v * ay]);
    out.push({ d: poly(clampIn(box, [mx, my], inside)), fill: skin });
    const P = mouthPoly(T.mouth, who, m, profile), lipw = Math.max(0.006, lw * 0.55);
    out.push({ d: poly(grow(P, lipw / 2)), fill: INK }, { d: poly(grow(P, -lipw / 2)), fill: MOUTH[who].fill });
  }
  return out;
}

// ---- neck under-fill + the head pivot
// the head turns about the neck base (the rig's joint "neck", inside the collar), not under the chin: the chin then travels with the neck and the collar
const rot = (p, c, a) => { const s = Math.sin(a), k = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
// x extent of the neck's skin at height y (H units): union over the neck's light paths
function neckSpan(T, y) {
  let lo = 1e9, hi = -1e9;
  for (const p of T.parts.neck?.paths ?? []) {
    if (lum(p.fill) < 120) continue;
    for (const pl of flatten(p.d)) for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const a = pl[i], q = pl[j]; if ((a[1] > y) !== (q[1] > y)) { const x = a[0] + ((y - a[1]) * (q[0] - a[0])) / (q[1] - a[1]); lo = Math.min(lo, x); hi = Math.max(hi, x); } }
  }
  return hi > lo ? [lo, hi] : null;
}
const neckSkin = (T) => { let best = 0, skin = null; for (const p of T.parts.neck?.paths ?? []) { if (lum(p.fill) < 120) continue; const b = bb(p.d), a = (b.x1 - b.x0) * (b.y1 - b.y0); if (a > best) { best = a; skin = p.fill; } } return skin ?? skinOf(T); };
// the under-fill: a skin tube from the pivot (inside the collar) up to under the chin, rigid with the head (its top is turned by the pose's head angle about the pivot), in the neck bone's frame
function underFill(T, R, headDeg, donor, T2 = T) {
  const P = R.joints?.head; if (!P || !T.parts.neck) return [];
  const yc = T.chinH, a = (headDeg * Math.PI) / 180, lw = Math.max(0.011, LINE_PX / T.Hpx);
  const ny = Math.min(...(T.parts.neck.paths.filter((p) => lum(p.fill) >= 120).flatMap((p) => p.d.flatMap((c) => c.filter((_, i) => i > 0 && i % 2 === 0)))));   // the neck skin's lowest row
  const s0 = neckSpan(T, yc - 0.08), s1 = neckSpan(T, Math.max(P[1] + 0.04, yc - 0.2, ny + 0.03)); if (!s0 || !s1) return [];
  const yb = Math.max(P[1], yc - 0.3), cx = (s0[0] + s0[1]) / 2, c2 = T2 === T ? cx : ((q) => (q ? (q[0] + q[1]) / 2 : 0))(neckSpan(T2, T2.chinH - 0.08)), off = T2.mouth ? T2.mouth[0] - c2 : 0, side = Math.abs(off) < 0.08 ? 0 : Math.sign(off);   // side: +1 = the face looks to +x
  const k = donor ? 0.15 : Math.min(1, Math.abs(headDeg) / 12), fl0 = side === 0 ? [0.05, 0.05] : side > 0 ? [0.16, 0.03] : [0.03, 0.16], fl = fl0.map((v) => v * k);   // the flare grows with the angle: at rest the head covers the tube, no skin shows beside the jaw   // flare [left, right] above the chin: the nape behind is wider than the throat
  const sh = 0.012, m = (p) => rot(p, P, a);
  const BL = [s1[0] + sh, yb], BR = [s1[1] - sh, yb];
  const ML = m([s0[0] + sh, yc - 0.08]), MR = m([s0[1] - sh, yc - 0.08]), TL = m([s0[0] - fl[0], yc + 0.26]), TR = m([s0[1] + fl[1], yc + 0.26]);
  const body = poly([BL, ML, TL, TR, MR, BR]);
  return [{ d: ribbon([BL, ML, TL], lw / 2), fill: INK }, { d: ribbon([BR, MR, TR], lw / 2), fill: INK }, { d: body, fill: process.env.NF ?? neckSkin(T) }];
}

// ---- shoulder under-fill: a sleeve is cut from the body as its own region (no overlap), so an arm that swings away from the shoulder opens a paper notch
// where it was. Part "sfillN" / "sfillF": the sleeve's own colour over the upper half of its footprint (the points of the sleeve outline nearer the shoulder than
// 0.42 of the shoulder-elbow length, convex hull, pulled in a little), rigid with the torso, drawn under the sleeve.
const hull = (P) => { const p = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)]; };
function shoulderFill(T, R, s) {
  const src = R.alias?.["sleeve" + s] ?? "sleeve" + s, P = T.parts[src], J = R.joints, sh = J?.["shoulder" + s], el = J?.["elbow" + s];
  if (!P || !sh || !el || !R.bones["arm" + s]) return [];
  const reach = 0.42 * Math.hypot(el[0] - sh[0], el[1] - sh[1]), pts = [];
  for (const p of P.paths) for (const pl of flatten(p.d)) for (const q of pl) if (Math.hypot(q[0] - sh[0], q[1] - sh[1]) <= reach) pts.push(q);
  if (pts.length < 3) return [];
  const h = hull(pts), c = h.reduce((a, q) => [a[0] + q[0] / h.length, a[1] + q[1] / h.length], [0, 0]);
  let best = 0, fill = null; for (const p of P.paths) { if (lum(p.fill) < 75) continue; const a = flatten(p.d).reduce((t, pl) => t + Math.abs(pl.reduce((u, q, i) => u + (pl[(i + 1) % pl.length][0] - q[0]) * (pl[(i + 1) % pl.length][1] + q[1]), 0)) / 2, 0); if (a > best) { best = a; fill = p.fill; } }
  return fill ? [{ d: poly(h.map((q) => [c[0] + (q[0] - c[0]) * 0.9, c[1] + (q[1] - c[1]) * 0.9])), fill }] : [];
}

// ---- elbow under-fill (review-2: a white gap at the elbow when the near arm swings): the skinned sleeve opens a wedge on the inside of the bend. Part "efillN" / "efillF":
// a disc in the sleeve's own colour centred on the elbow joint, radius 0.9 x the sleeve's half width there, rigid with the upper arm, drawn under the sleeve.
function elbowFill(T, R, s) {
  const src = R.alias?.["sleeve" + s] ?? "sleeve" + s, P = T.parts[src], el = R.joints?.["elbow" + s];
  if (!P || !el || !R.bones["fore" + s]) return [];
  let best = 0, fill = null, dmin = 1e9;
  for (const p of P.paths) { if (lum(p.fill) < 75) continue; const b = bb(p.d), a = (b.x1 - b.x0) * (b.y1 - b.y0); if (a > best) { best = a; fill = p.fill; } }
  for (const p of P.paths) if (lum(p.fill) < 75) for (const pl of flatten(p.d)) for (const q of pl) dmin = Math.min(dmin, Math.hypot(q[0] - el[0], q[1] - el[1]));   // the outline's nearest point
  const inSleeve = P.paths.some((p) => lum(p.fill) >= 75 && flatten(p.d).some((pl) => { let n = 0; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const a = pl[i], q = pl[j]; if ((a[1] > el[1]) !== (q[1] > el[1]) && el[0] < ((q[0] - a[0]) * (el[1] - a[1])) / (q[1] - a[1]) + a[0]) n++; } return n % 2 === 1; }));
  if (!fill || dmin > 0.5 || !inSleeve) return [];   // the elbow joint must lie inside the sleeve's own drawing (where the arm is hidden behind the body it does not)
  return [{ d: poly(ellipse(el[0], el[1], dmin * 0.9, dmin * 0.9, 24)), fill }];
}

// ---- ground shadow under the sheet keys (walk, sit, gesture): the sheet's soft oval, 1.6 x the stance width (colours sampled from the sheet: edge #e1c9b6, core #d1b29e)
function groundShadow(T) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9;
  for (const n of ["bootN", "bootF", "boot"]) for (const p of T.parts[n]?.paths ?? []) { const b = bb(p.d); x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1); y0 = Math.min(y0, b.y0); }
  if (x1 < x0) return [];
  const cx = (x0 + x1) / 2, rx = 0.8 * (x1 - x0), ry = Math.max(0.035, rx * 0.09), cy = y0 + ry * 0.35;
  return [{ d: poly(ellipse(cx, cy, rx, ry, 36)), fill: "#e1c9b6" }, { d: poly(ellipse(cx, cy, rx * 0.66, ry * 0.7, 36)), fill: "#d1b29e" }];
}

const patched = new WeakSet();
function patchRig(R, T, v) {
  if (patched.has(R) || !R.order || !R.order.includes("face")) return;
  patched.add(R);
  if (R.jointsPx && !R.joints && T) R.joints = Object.fromEntries(Object.entries(R.jointsPx).map(([k, [X, Y]]) => [k, [(X - T.origin[0]) / T.Hpx, (T.origin[1] - Y) / T.Hpx]]));
  if (R.joints?.neck) R.joints.head = [...R.joints.neck];   // the pivot: the neck base, inside the collar
  R.order = R.order.flatMap((n) => (n === "face" ? ["eyew", "face", "fx"] : n === "neck" ? ["nfill", "neck"] : n === "sleeveN" || n === "sleeveF" ? ["efill" + n.slice(-1), "sfill" + n.slice(-1), n] : [n])); R.bind = { ...R.bind, fx: "head", eyew: "head", nfill: "neck", sfillN: "torso", sfillF: "torso", ...(R.bones.armN ? { efillN: "armN" } : {}), ...(R.bones.armF ? { efillF: "armF" } : {}) };
  if (T && /^(walk|sit|gesture)$/.test(v ?? "") && R.bind.bootN) { T.parts.gshadow = { paths: groundShadow(T) }; R.order = ["gshadow", ...R.order]; R.bind.gshadow = R.bones.pelvis ? "pelvis" : "torso"; }
  if (T) for (const s of ["N", "F"]) { T.parts["sfill" + s] = { paths: shoulderFill(T, R, s) }; T.parts["efill" + s] = { paths: elbowFill(T, R, s) }; }
}
const setFx = (dir, RIG, v, who, pose, jobs, fill = true, fx = true) => {
  const R = RIG[v], T = R && loadTraced(dir, v); if (!R) return;
  patchRig(R, T, v); if (fx) { const f = fxPaths(T, who, v, pose); T.parts.fx = { paths: f.filter((p) => !p.under) }; T.parts.eyew = { paths: f.filter((p) => p.under) }; } if (fill) T.parts.nfill = { paths: underFill(T, R, pose.head ?? 0, !!pose.donor, pose.donor ?? T) }; jobs.push(T);
};

const donorView = (opts, donor, v) => { const dv = opts.look.head.views?.[v] ?? v; return donor.RIG[dv] ? dv : Object.keys(donor.RIG).includes("tq") ? "tq" : Object.keys(donor.RIG)[0]; };   // as actor.mjs donorHead picks it
// makeActor + the acting layer. who: "talker" | "teller" (the mouth's sampled colour and size)
export function actingActor({ dir, RIG, EXPR = {}, name = "actor", who }) {
  const base = makeActor({ dir, RIG, EXPR, name });
  const fn = (opts = {}) => {
    const pose = opts.pose ?? {}, { blink, mouth, lids } = pose, jobs = [];
    const v0 = opts.view ?? "tq", v = pose.view && RIG[pose.view] ? pose.view : v0 === "close" ? EXPR[opts.expr ?? "smile"] ?? Object.values(EXPR)[0] : ALIAS[v0] ?? v0;
    const donor = opts.look?.head ? (opts.look.head.actor ?? opts.look.head) : null;
    const own = !donor || donor.fxWho;   // another actor's head keeps its own (shared) blink / talk
    let pose2 = pose;
    if (own) {
      pose2 = { ...pose }; delete pose2.blink; delete pose2.mouth; delete pose2.lids;
      setFx(dir, RIG, v, who, { blink, mouth, lids, head: pose.head, donor: donor && loadTraced(donor.dir, donorView(opts, donor, v)) }, jobs, true, !donor);
      if (donor) { const w = donorView(opts, donor, v); setFx(donor.dir, donor.RIG, w, donor.fxWho, { blink, mouth, lids, head: pose.head }, jobs, false, true); }
    }
    try { return base({ ...opts, pose: pose2 }); } finally { for (const T of jobs) { T.parts.fx = { paths: [] }; T.parts.eyew = { paths: [] }; T.parts.nfill = { paths: [] }; } }
  };
  for (const v of Object.keys(RIG)) { try { const T = loadTraced(dir, v); patchRig(RIG[v], T, v); T.parts.fx = { paths: [] }; T.parts.eyew = { paths: [] }; T.parts.nfill = { paths: [] }; } catch { /* a rig view without a trace file */ } }
  return Object.assign(fn, { dir, RIG, EXPR, fxWho: who });
}

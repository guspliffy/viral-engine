// Krampus legend: THE KRAMPUS (the real creature) v2, code-drawn SVG, prefix KB. Spec: storyboards/series/legend/krampus/DESIGN-PEOPLE.md
// section 6 + FABLE-CHECK.md items 1-9, 20, 10 (creature props), 17 (crouch facing camera), 26 (hoof in the gap). Target = Sol's sheets
// (krampus-sol-turnaround / -frame0 / -face-crouch). Producer rules kept: simple hands (palm + thumb + 3 lobes, one hooked claw each),
// pinpoint eyes, tongue and locks hang straight, never glitchy. Deterministic: hash seeds + t only. Local units = cm, up = -y on screen.
// Every arm goes through limbs.mjs logArm, every head through logHead (armcheck / headcheck see them). Own file: nothing else is edited.
//
// USAGE   import * as KB from "./legend-krampus-beast.mjs";  KB.resetIds();         (once per svg)
//   const r = KB.krampus({ x: 540, y: 1700, k: 4, pose: "stoop", view: "3q" }, t);  r.svg = the figure, r.m = measurements (cm), r.screen = px points
//   KB.measure(st, t) = the numbers without drawing.  KB.head(st, t) = the head alone (face sheets), same keys.  KB.POSES  KB.VIEWS  KB.COL
// PLACEMENT  x, y = floor point px (default 540, 1700) | k = px per cm (4) | view "front"(yaw 0) | "3q"(40, its RIGHT side near, faces screen-right)
//   | "side"(90) | "back"(180) | "3qL"(-40) | "sideL"(-90) | "3qB"(140) | "3qBL"(-140) | yaw = any degrees (overrides view)
//   light "hall" (amber rim from lower right, default) | "moon" (#6fc6ea from upper right) | "snow" (moon only: ONE rim colour per shot)
//   rimCol "#rrggbb" (none) overrides the rim colour of the chosen light, everywhere the rim is drawn (silhouette, horns, locks, basket, limbs); shots 27, 28, 30 pass K.mood(1).rim (ember #ff4a5a)
//   | "none" (#40265a) ; key = [kx, ky] screen vector toward the light (overrides the default direction)
//   detail 1|0 (auto: 0 under 500 px tall: silhouette, rim, eyes, tongue, ribs, chain, basket only)
// STANCE (one body; `rear` fits the height, never the body): pose = preset from POSES ("stalk" "run" "stoop" "lane" "tall" "climb" "crouch")
//   rear 0..1 | climb 0..1 | crouch 0..1 | stairs { rise, run, rail } cm for climb (origin = landing edge, faces +x: use view "sideL")
//   gait null | phase 0..1 (walk 0.7 s per 60 cm step; stalk/run: diagonal pairs) | stride cm | lift / slide { hl, hr, al, ar } cm
//   hl / hr = [x, y, z] wrist targets (cm, body space) | handL / handR / handPose "hang" | "plant" | "rail" | "lever" | "reach"
// HEAD   headYaw -180..180 (+ = its left; the neck swings the head out past the near shoulder, 22 at 110, then beside the basket)
//   headPitch deg added to 35 (70 when its face looks at us) | headTilt deg | headLift cm | headLevel 0..1 | look -1..1 | eyeGlow 0..2 | ear 0..1
//   MOUTH jaw 0..1 (gape 12 at the tip) | speak 0..1 + speakShape "open"|"o"|"wide"|"m" (front 6.5 only) | smile 0..1 (corners back 4, lips part 1.2)
//   | snarl 0..1 | tongue 0..1.2 (30 long, hangs plumb) + tongueSwing 0..1 (0.3) | drip null | s | nostril 0..1 | steam 0..1 (1) | puffAge s
//   (3 Dec fixes) tongue = flat, 9 wide at the root -> 3 at the tip, slight S, centre groove, one highlight, a drop at the tip (drip null hides it);
//   FRONT view (yaw under ~37): muzzle 22 wide at the eyes -> 11 at the nose, split lip line from under the pad to under the eyes, open states drop the jaw
//   (speak o 5 / open 6 / wide 5 / m 0, snarl 4, jaw keeps gape 12); sockets = dark wedges; stalk: hands 70 ahead, elbows back.
//   Basket: round body (bulge 6 %), rim drawn as an ellipse (minor >= 0.3 major), woven withies, two straps over the shoulders.
// PROPS  collar 1|0 | chain 1|0 | chainLen 320 | chainTo [x, z] cm (the chain runs from the throat ring across the floor to that point)
//   | chainVia (ringWorld) => [[x,y,z]...] (path after the throat ring, body cm) | chainPts | chainRing 0 hides the end ring | basket 1|0 | ice 1|0
// SIZES (spec 6 + Fable): head 40 nose to nape, 19 brow to jaw, 18 wide at the eye line; arm 136 (upper 54, fore 50, hand 32) one tapering outline
//   10.5 -> 7 -> elbow 8.5 (bony point 2.5 on the back) -> belly 9 -> wrist 5 (knob 6); leg shank 11 -> 5.5, hock point 4 back, cannon 5 -> 4.5,
//   fetlock 6.5, cuff 5 blades 8 high, hoof two toes 12 x 9, cleft 1.2. Mantle 3 tiers (mane to 0.75 hump height, mid 0.6, hem 0.5).
//   Basket 55 tall, rim 52 x 40, foot 38, foot at mid-back, axis 25 deg back (+ 0.35 of the trunk's lean). Chain links 11 x 7, iron 2, pitch 7.2, end ring 16.
// ORIGIN the floor point under the pelvis (climb: the landing edge). Hands never hold a prop in this lib.
//
// PROPS (this lib OWNS them, FABLE item 10: SETS and PEOPLE import these, nobody redraws them). All take px placement + k px/cm:
//   chainSvg(ptsPx, k, { endRing 1, ground 0..1 (flatten), detail 1, phase 0 })  links along a px polyline (11 x 7, iron 2, ring 16, #d47a2c)
//   collarSvg({ x, y, k, open 0|1, rot 0 })   worn = a closed band seen 3/4 from above; open = the C on the snow (ends 14 apart), clasp, ring,
//                                             T-bar on a 5-link keeper, frozen hairs, chain stub. Origin = the band's centre.
//   kraxeSvg({ x, y, k, yaw 0, ice 1, bells 1, mitten 1 })  the basket alone, 55 tall, origin = the foot centre
//   bellSvg({ x, y, k })  one round rusty bell 8 across, origin = its top (thong end) | bellsSvg({ x, y, k }) three on a row of thongs
//   mittenSvg({ x, y, k, rot 0 })  Resi's red mitten 16 x 11, cream fleece cuff, no snowflake; origin = the cuff top
//   hoofSvg({ x, y, k, view "front"|"3q"|"side", spread 0..1 })  hoof + fetlock cuff, origin = the floor point under the hoof centre
//   hoofprintSvg({ x, y, k, ang 0, moon [1,-1] })  one print as a hollow (two toe hollows, cleft), origin = its centre
//   hoofGapSvg({ x, y, k, spread })  shot 4: the hoof front-on in the light strip, cuff blades hanging into the light, origin = floor point
//   legShadowSvg({ x, y, k, len, ang })  shot 4-5: one leg shadow through the gap, 10-12 wide tapering stripe, origin = its root
import { hash, INK } from "./legend.mjs";
import { logArm, logHead } from "./limbs.mjs";

const D = Math.PI / 180, TAU = Math.PI * 2;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const F = (v) => Math.round(v * 100) / 100;
const pt = (p) => `${F(p[0])},${F(p[1])}`;
const dpoly = (pts, close = true) => "M" + pts.map(pt).join("L") + (close ? "Z" : "");
const hh = (i) => hash(i * 1.0);
const jit = (seed, a) => (hh(seed) * 2 - 1) * a;
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: (a) => Math.hypot(a[0], a[1], a[2]), cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
const nrm3 = (a) => { const l = v3.len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const n2 = (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const mixc = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * cl(u)).toString(16).padStart(2, "0")).join(""); };

export const COL = {
  fur: "#2b1838", furS: "#1f1029", lock: "#40265a", skin: "#9a8fc2", skinS: "#6f649c", crack: "#463a6c", ribGap: "#35204a", knob: "#b9b0da", earIn: "#a88cb8", nose: "#3a2a4a",
  gums: "#b0203a", mouth: "#5a0f22", teeth: "#f4e8c4", tongue: "#d6263a", tongueS: "#9c1630", stripe: "#f06a6a", eye: "#ffd83a", horn: "#4a3558", hornS: "#2a1a36", hornHi: "#6e5a86",
  hoof: "#1c1026", hoofHi: "#3a2a4a", collar: "#a85c38", collarS: "#7c4658", starL: "#7a3a1e", starS: "#e5822c", clasp: "#c06e30", chain: "#d47a2c", chainS: "#9a4c22", chainHi: "#f0a44e", rust: "#6e3018",
  basket: "#9a7486", basketS: "#6a4a60", gap: "#3a2440", strap: "#7a4634", ice: "#eef6ff", iceS: "#a8c8f0", bell: "#e0872c", bellS: "#a3541f", mitten: "#d8263c", mittenS: "#a01830",
  cuff: "#f7e9b6", cuffS: "#e0c98a", steam: "#a39cd8", moon: "#6fc6ea", lamp: "#f2a030", pit: "#0b0612",
};
const C = COL;
let UID = 0;
export function resetIds() { UID = 0; }

// ================================================================ 2D helpers (screen cm)
function hull2(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  if (p.length < 3) return p;
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const cen2 = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
// Catmull-Rom through points -> cubic path (smooth outline, no ruler edges)
function smoothD(pts, closed = true, ten = 0.5) {
  const n = pts.length; if (n < 3) return dpoly(pts, closed);
  const P = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${pt(pts[0])}`; const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), c1 = [p1[0] + (p2[0] - p0[0]) * ten / 3, p1[1] + (p2[1] - p0[1]) * ten / 3], c2 = [p2[0] - (p3[0] - p1[0]) * ten / 3, p2[1] - (p3[1] - p1[1]) * ten / 3]; d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`; }
  return d + (closed ? "Z" : "");
}
function resampleClosed(poly, step) {
  const out = []; const n = poly.length;
  for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(L / step)); for (let j = 0; j < m; j++) out.push([lerp(a[0], b[0], j / m), lerp(a[1], b[1], j / m)]); }
  return out;
}
function chaikin(poly, it = 2) { let p = poly; for (let k = 0; k < it; k++) { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); } p = q; } return p; }
// keep the part of a closed polygon with screen y <= yc (world-higher)
function clipAbove(poly, yc) {
  const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ia = a[1] <= yc, ib = b[1] <= yc; if (ia) out.push(a); if (ia !== ib) { const u = (yc - a[1]) / (b[1] - a[1]); out.push([lerp(a[0], b[0], u), yc]); } }
  return out;
}
// a polyline's cumulative lengths
const cumLen = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
function along(pts, cum, d) { let j = 1; while (j < pts.length - 1 && cum[j] < d) j++; const a = pts[j - 1], b = pts[j], u = cl((d - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1])); return { p: [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], d: n2([b[0] - a[0], b[1] - a[1]]) }; }
// a smooth centreline through joints, rounded at each inner joint over `rr` of the shorter segment
function bentSpine(J, N = 28, rr = 0.22) {
  const segs = []; for (let i = 0; i < J.length - 1; i++) segs.push(Math.hypot(J[i + 1][0] - J[i][0], J[i + 1][1] - J[i][1]));
  const ctrl = [J[0]];
  for (let i = 1; i < J.length - 1; i++) { const r = Math.min(segs[i - 1], segs[i]) * rr, a = n2([J[i][0] - J[i - 1][0], J[i][1] - J[i - 1][1]]), b = n2([J[i + 1][0] - J[i][0], J[i + 1][1] - J[i][1]]); ctrl.push([J[i][0] - a[0] * r, J[i][1] - a[1] * r, "q", J[i], [J[i][0] + b[0] * r, J[i][1] + b[1] * r]]); }
  ctrl.push(J[J.length - 1]);
  const dense = [];
  for (let i = 0; i < ctrl.length; i++) { const c = ctrl[i]; if (c[2] === "q") { const p0 = [c[0], c[1]], q = c[3], p2 = c[4]; for (let j = 0; j <= 6; j++) { const u = j / 6; dense.push([(1 - u) * (1 - u) * p0[0] + 2 * u * (1 - u) * q[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * q[1] + u * u * p2[1]]); } } else dense.push([c[0], c[1]]); }
  const cum = cumLen(dense), tot = cum[cum.length - 1] || 1, out = [];
  for (let i = 0; i <= N; i++) out.push(along(dense, cum, tot * i / N).p);
  // joint arc positions (s 0..1) on the dense path
  const js = [0]; let acc = 0; for (let i = 0; i < segs.length; i++) { acc += segs[i]; js.push(acc / segs.reduce((a, b) => a + b, 0)); }
  return { pts: out, js, tot };
}
// one closed outline around a spine: wL(s), wR(s) = half widths on the left / right of the travel direction
function ribbonPts(spine, wL, wR, capEnd = true, capStart = false) {
  const n = spine.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)], d = n2([b[0] - a[0], b[1] - a[1]]), nl = [d[1], -d[0]], s = i / (n - 1); L.push([spine[i][0] + nl[0] * wL(s), spine[i][1] + nl[1] * wL(s)]); R.push([spine[i][0] - nl[0] * wR(s), spine[i][1] - nl[1] * wR(s)]); }
  const e = spine[n - 1], dE = n2([e[0] - spine[n - 2][0], e[1] - spine[n - 2][1]]), endCap = capEnd ? [[e[0] + dE[0] * (wL(1) + wR(1)) * 0.45, e[1] + dE[1] * (wL(1) + wR(1)) * 0.45]] : [];
  const s0 = spine[0], d0 = n2([spine[1][0] - s0[0], spine[1][1] - s0[1]]), startCap = capStart ? [[s0[0] - d0[0] * (wL(0) + wR(0)) * 0.45, s0[1] - d0[1] * (wL(0) + wR(0)) * 0.45]] : [];
  return { poly: L.concat(endCap, R.slice().reverse(), startCap), L, R };
}
const pw = (knots) => (s) => { for (let i = 0; i < knots.length - 1; i++) if (s <= knots[i + 1][0]) { const u = (s - knots[i][0]) / Math.max(1e-6, knots[i + 1][0] - knots[i][0]); return lerp(knots[i][1], knots[i + 1][1], sm(u)); } return knots[knots.length - 1][1]; };
const bump = (s, c, wd) => Math.exp(-((s - c) / wd) * ((s - c) / wd));
// a curved tapering blade: root centre b, unit dir, length, root width, bend (signed, sideways at the tip). Outer edge convex, inner concave.
function blade(b, dir, len, w, bend) {
  const pr = [-dir[1], dir[0]], sg = bend >= 0 ? 1 : -1, r1 = [b[0] + pr[0] * w / 2, b[1] + pr[1] * w / 2], r2 = [b[0] - pr[0] * w / 2, b[1] - pr[1] * w / 2];
  const tip = [b[0] + dir[0] * len + pr[0] * bend, b[1] + dir[1] * len + pr[1] * bend];
  const cOut = [b[0] + dir[0] * len * 0.5 + pr[0] * (sg * w * 0.55 + bend * 0.5), b[1] + dir[1] * len * 0.5 + pr[1] * (sg * w * 0.55 + bend * 0.5)];
  const cIn = [b[0] + dir[0] * len * 0.55 + pr[0] * (-sg * w * 0.05 + bend * 0.62), b[1] + dir[1] * len * 0.55 + pr[1] * (-sg * w * 0.05 + bend * 0.62)];
  const [e1, e2] = sg > 0 ? [r1, r2] : [r2, r1];
  const d = `M${pt(e1)}Q${pt(cOut)} ${pt(tip)}Q${pt(cIn)} ${pt(e2)}Z`;
  const mid = (u, off) => [b[0] + dir[0] * len * u + pr[0] * (bend * u * u + off), b[1] + dir[1] * len * u + pr[1] * (bend * u * u + off)];
  return { d, tip, b, dir, len, w, bend, mid, pr };
}
// ink-outlined union of shapes (ink pass under, fill pass over: one silhouette, no inner lines)
const unionSvg = (ds, fill, lw, extraFill = "") => `<g stroke-linejoin="round">${ds.map((d) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${F(2 * lw)}"/>`).join("")}${ds.map((d) => `<path d="${d}" fill="${fill}"${extraFill}/>`).join("")}</g>`;

// ================================================================ chain (owned prop): links along a screen polyline (cm units)
function linksCm(pts, o = {}) {
  const lw = o.lw ?? 0.5, detail = o.detail ?? 1, ground = o.ground ?? 0, endRing = o.endRing ?? 1, pitch = 7.2;
  if (pts.length < 2) return "";
  const cum = cumLen(pts), tot = cum[cum.length - 1]; let s = "";
  const ph = ((o.phase ?? 0) % 2 + 2) % 2;
  for (let i = 0, d = 3.6; d <= tot - (endRing ? 9 : 0); i++, d += pitch) {
    const { p, d: dir } = along(pts, cum, d), a = Math.atan2(dir[1], dir[0]) / D, flat = (i + ph) % 2 < 1, sq = 1 - 0.55 * ground * (Math.abs(dir[0]) > 0.5 ? 1 : 0.4);
    s += `<g transform="translate(${F(p[0])},${F(p[1])}) rotate(${F(a)})">`;
    if (flat) {
      const ry = 3.5 * sq, iy = Math.max(0.35, ry - 2);
      s += `<path d="M-5.5,0A5.5,${F(ry)} 0 1 0 5.5,0A5.5,${F(ry)} 0 1 0 -5.5,0ZM-3.5,0A3.5,${F(iy)} 0 1 1 3.5,0A3.5,${F(iy)} 0 1 1 -3.5,0Z" fill="${C.chain}" fill-rule="evenodd"/>`;
      s += `<ellipse rx="5.5" ry="${F(ry)}" fill="none" stroke="${INK}" stroke-width="${F(lw)}"/>`;
      if (detail) s += `<path d="M-3.8,${F(-ry * 0.72)}Q0,${F(-ry * 1.05)} 3.8,${F(-ry * 0.72)}" fill="none" stroke="${C.chainHi}" stroke-width="0.7" stroke-linecap="round"/><path d="M-4,${F(ry * 0.7)}Q0,${F(ry * 1.02)} 4,${F(ry * 0.7)}" fill="none" stroke="${C.chainS}" stroke-width="0.8"/>`;
    } else {
      s += `<rect x="-5.5" y="-1" width="11" height="2" rx="1" fill="${C.chain}" stroke="${INK}" stroke-width="${F(lw)}"/>`;
      if (detail) s += `<path d="M-3.8,-0.35L3.8,-0.35" stroke="${C.chainHi}" stroke-width="0.5" stroke-linecap="round"/>`;
    }
    if (detail) for (let q = 0; q < 1 + (hh(i * 5 + 1) > 0.5 ? 1 : 0); q++) s += `<circle cx="${F(jit(i * 7 + q, 3.6))}" cy="${F(jit(i * 3 + q + 5, flat ? 2.2 : 0.4))}" r="0.5" fill="${C.rust}"/>`;
    s += `</g>`;
  }
  if (endRing) {
    const e = pts[pts.length - 1], sqr = ground ? 0.5 : 1;
    s += `<path d="M${F(e[0] - 8)},${F(e[1])}A8,${F(8 * sqr)} 0 1 0 ${F(e[0] + 8)},${F(e[1])}A8,${F(8 * sqr)} 0 1 0 ${F(e[0] - 8)},${F(e[1])}ZM${F(e[0] - 5.6)},${F(e[1])}A5.6,${F(Math.max(0.6, 5.6 * sqr - 0.6))} 0 1 1 ${F(e[0] + 5.6)},${F(e[1])}A5.6,${F(Math.max(0.6, 5.6 * sqr - 0.6))} 0 1 1 ${F(e[0] - 5.6)},${F(e[1])}Z" fill="${C.chain}" fill-rule="evenodd"/>`;
    s += `<ellipse cx="${F(e[0])}" cy="${F(e[1])}" rx="8" ry="${F(8 * sqr)}" fill="none" stroke="${INK}" stroke-width="${F(lw)}"/>`;
    if (detail) s += `<path d="M${F(e[0] - 6)},${F(e[1] - 5 * sqr)}A7,${F(7 * sqr)} 0 0 1 ${F(e[0] + 5)},${F(e[1] - 5.4 * sqr)}" fill="none" stroke="${C.chainHi}" stroke-width="0.8" stroke-linecap="round"/><circle cx="${F(e[0] + 6.2)}" cy="${F(e[1] + 3 * sqr)}" r="0.6" fill="${C.rust}"/>`;
  }
  return s;
}
export function chainSvg(ptsPx, k = 4, o = {}) { const p = ptsPx.map((q) => [q[0] / k, q[1] / k]); return `<g transform="scale(${F(k)})">${linksCm(p, { lw: Math.max(0.5, 1.2 / k), ...o })}</g>`; }

// ================================================================ the Kraxe body (director fix 3, 3 Dec): a ROUND body, the radii bulge 6 % at mid height;
// the rim reads as an ELLIPSE (minor axis at least 0.3 of the major, near half low); the weave = woven withies, staggered curved strokes over the dark stakes
const BULGE = (v) => 1 + 0.06 * Math.sin(Math.PI * v);
function rimEllipse(surf, prj, depF, A) {
  const N = 48, ring = Array.from({ length: N }, (_, i) => surf(i / N * TAU, 1));
  const c3 = ring.reduce((a, p) => v3.add(a, v3.mul(p, 1 / N)), [0, 0, 0]), c = prj(c3), up = prj(v3.add(c3, A)), ax = n2([up[0] - c[0], up[1] - c[1]]), pp = [-ax[1], ax[0]];
  let major = 0, minor = 0;
  for (const p3 of ring) { const p = prj(p3), d = [p[0] - c[0], p[1] - c[1]]; major = Math.max(major, Math.abs(d[0] * pp[0] + d[1] * pp[1])); minor = Math.max(minor, Math.abs(d[0] * ax[0] + d[1] * ax[1])); }
  minor = Math.max(minor, 0.3 * major);
  const at = (ph) => { const p3 = surf(ph, 1), p = prj(p3), d = [p[0] - c[0], p[1] - c[1]], x = d[0] * pp[0] + d[1] * pp[1], sg = depF(v3.sub(p3, c3)) >= 0 ? -1 : 1, yy = sg * minor * Math.sqrt(Math.max(0, 1 - (x / (major || 1)) ** 2)); return [c[0] + pp[0] * x + ax[0] * yy, c[1] + pp[1] * x + ax[1] * yy]; };
  return { at, pts: Array.from({ length: N }, (_, i) => at(i / N * TAU)), c, ax };
}
function withiesSvg(surf, prj, facing, det, lw) {
  const rows = 9, NS = 14, dph = TAU / NS, w = 55 / rows * 0.6; let s = "";
  for (let j = 0; j < rows; j++) {
    const v = 0.03 + (j + 0.5) / rows * 0.92, col = j < 3 ? C.basketS : C.basket, hi = mixc(col, "#ffffff", 0.2);
    for (let i = 0; i < NS; i++) {
      const ph0 = (i + 0.5 * (j % 2)) * dph; if (facing(ph0, v) < 0.02) continue;
      const pts = Array.from({ length: 7 }, (_, q) => { const u = q / 6; return prj(surf(ph0 + (u - 0.5) * dph * 1.05, v + 0.014 * Math.sin(Math.PI * u) + jit(i * 31 + j, 0.004))); });
      const d = `M${pts.map(pt).join("L")}`;
      s += `<path d="${d}" stroke="${INK}" stroke-width="${F(w + 2 * lw)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${F(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (det) s += `<path d="M${pts.slice(1, 5).map((p) => pt([p[0], p[1] - w * 0.22])).join("L")}" stroke="${hi}" stroke-width="${F(w * 0.16)}" fill="none" stroke-linecap="round"/>`;
    }
  }
  return s;
}
// the opening, the hoop, the loose withies arching over it and the ice lumps, all on the rim ellipse (shared by the body basket and kraxeSvg)
function rimSvg(E, lwB, o = {}) {
  let s = `<path d="${dpoly(E.pts)}" fill="${C.gap}"/>`;
  s += `<path d="${dpoly(E.pts)}" fill="none" stroke="${INK}" stroke-width="${F(3 + 2 * lwB)}" stroke-linejoin="round"/><path d="${dpoly(E.pts)}" fill="none" stroke="${C.basketS}" stroke-width="3" stroke-linejoin="round"/>`;
  if (o.withies !== 0) for (let i = 0; i < 5; i++) {
    const a0 = (0.08 + i * 0.17 + 0.03 * hh(i + 9)) * TAU, a1 = a0 + Math.PI * (0.75 + 0.3 * hh(i + 19)), P0 = E.at(a0), P2 = E.at(a1), hgt = 5 + 4 * hh(i + 2), Pm = [(P0[0] + P2[0]) / 2 + E.ax[0] * hgt * 2, (P0[1] + P2[1]) / 2 + E.ax[1] * hgt * 2];
    const pts = Array.from({ length: 10 }, (_, j) => { const u = j / 9; return [(1 - u) * (1 - u) * P0[0] + 2 * u * (1 - u) * Pm[0] + u * u * P2[0], (1 - u) * (1 - u) * P0[1] + 2 * u * (1 - u) * Pm[1] + u * u * P2[1]]; });
    const rb = ribbonPts(pts, (u) => 0.75 * (1 - u * 0.75), (u) => 0.75 * (1 - u * 0.75), true);
    s += `<path d="${dpoly(rb.poly)}" fill="${C.basket}" stroke="${INK}" stroke-width="${F(lwB * 0.7)}" stroke-linejoin="round"/>`;
  }
  if (o.ice ?? 1) {
    // ice: 10 lumps 4-5 across with flat bottoms ON the hoop, in 3 groups; underside #a8c8f0; 3 icicles 6-10
    const groups = [0.1, 0.42, 0.72], up = E.ax, sd = [-up[1], up[0]]; let n = 0;
    for (let gI = 0; gI < 3; gI++) for (let j = 0; j < (gI === 0 ? 4 : 3); j++, n++) {
      const ph = (groups[gI] + j * 0.035 + 0.01 * hh(n + 3)) * TAU, p = E.at(ph), r = 2 + 0.5 * hh(n + 31), base = [p[0] - up[0] * 0.6, p[1] - up[1] * 0.6];
      const lump = [[base[0] - sd[0] * r, base[1] - sd[1] * r], [base[0] - sd[0] * r * 0.9 + up[0] * r * 0.9, base[1] - sd[1] * r * 0.9 + up[1] * r * 0.9], [base[0] + up[0] * r * 1.5 + sd[0] * jit(n, 0.6), base[1] + up[1] * r * 1.5 + sd[1] * jit(n, 0.6)], [base[0] + sd[0] * r * 0.9 + up[0] * r * 0.8, base[1] + sd[1] * r * 0.9 + up[1] * r * 0.8], [base[0] + sd[0] * r, base[1] + sd[1] * r]];
      s += `<path d="${smoothD(lump, true, 0.5)}" fill="${C.ice}" stroke="${INK}" stroke-width="${F(lwB * 0.7)}" stroke-linejoin="round"/><path d="M${pt(lump[0])}L${pt(lump[4])}L${pt([lump[4][0] + up[0] * 1.1, lump[4][1] + up[1] * 1.1])}L${pt([lump[0][0] + up[0] * 1.1, lump[0][1] + up[1] * 1.1])}Z" fill="${C.iceS}"/>`;
    }
    [0.2, 0.47, 0.78].forEach((u, i) => { const p = E.at(u * TAU), L = 6 + 4 * hh(i + 3); if ((p[0] - E.c[0]) * up[0] + (p[1] - E.c[1]) * up[1] > 0) return; s += `<path d="M${F(p[0] - 1.1)},${F(p[1] + 0.6)}L${F(p[0] + 1.1)},${F(p[1] + 0.6)}L${F(p[0] + 0.2)},${F(p[1] + L)}Z" fill="${C.ice}" stroke="${INK}" stroke-width="${F(lwB * 0.6)}" stroke-linejoin="round"/>`; });
  }
  return s;
}

// ================================================================ the Kraxe weave: 6 bands 7 high over 14 stakes 4 wide (7 seen), offset rows of rounded "over" tiles;
// lower third darker; gaps #3a2440 1.5 wide (the dark silhouette shows through). surf(ph, v) -> body point, prj -> screen, facing(ph, v) > 0 = seen
function weaveSvg(surf, prj, facing, rz, det) {
  let s = ""; const NS = 14, NB = 6, gv = 0.75 / 55;
  for (let j = 0; j < NB; j++) {
    const v0 = j / NB + gv, v1 = (j + 1) / NB - gv, col = j < 2 ? C.basketS : C.basket, N = 64; let run = [];
    const flush = () => { if (run.length > 1) { const top = run.map((ph) => prj(surf(ph, v1))), bot = run.map((ph) => prj(surf(ph, v0))); s += `<path d="${dpoly(top.concat(bot.reverse()))}" fill="${col}" stroke="${col}" stroke-width="0.5" stroke-linejoin="round"/>`; if (det) { const mid = run.map((ph) => prj(surf(ph, (v0 + v1) / 2 + 0.02))); s += `<path d="M${mid.map(pt).join("L")}" stroke="${mixc(col, "#ffffff", 0.18)}" stroke-width="0.6" fill="none" opacity="0.7"/>`; } } run = []; };
    for (let i = 0; i <= N; i++) { const ph = i / N * TAU; if (facing(ph, 0.5) >= -0.01) run.push(ph); else flush(); } flush();
  }
  for (let i = 0; i < NS; i++) {
    const phc = (i + 0.5) / NS * TAU, fc = facing(phc, 0.5); if (fc < 0.03) continue;
    for (let j = 0; j < NB; j++) {
      if ((i + j) % 2 === 0) continue;   // the stake passes OVER this band: a rounded tile 4 wide
      const v0 = j / NB - 0.012, v1 = (j + 1) / NB + 0.012, hw = 2 / rz((v0 + v1) / 2), col = mixc(j < 2 ? C.basketS : C.basket, C.gap, 0.22 + 0.25 * (1 - cl(fc * 3)));
      const q = []; for (const [a, v] of [[phc - hw, v0], [phc + hw, v0], [phc + hw, (v0 + v1) / 2], [phc + hw, v1], [phc - hw, v1], [phc - hw, (v0 + v1) / 2]]) q.push(prj(surf(a, v)));
      s += `<path d="${smoothD(q, true, 0.25)}" fill="${col}" stroke="${C.gap}" stroke-width="0.7" stroke-linejoin="round"/>`;
    }
  }
  return s;
}

// ================================================================ bells, mitten (owned props), drawn in cm at an origin
function bellCm(x, y, lw, detail = 1) {
  // a 4 cm thong, then a ROUND bell 8 across with a cross slit (matt rust)
  let s = `<path d="M${F(x)},${F(y)}Q${F(x + 0.6)},${F(y + 2)} ${F(x)},${F(y + 4)}" stroke="${C.strap}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  const c = [x, y + 8];
  s += `<circle cx="${F(c[0])}" cy="${F(c[1])}" r="4" fill="${C.bell}" stroke="${INK}" stroke-width="${F(lw)}"/>`;
  s += `<path d="M${F(c[0] - 3.6)},${F(c[1] + 1)}A4,4 0 0 0 ${F(c[0] + 3.6)},${F(c[1] + 1)}Q${F(c[0])},${F(c[1] + 2.2)} ${F(c[0] - 3.6)},${F(c[1] + 1)}Z" fill="${C.bellS}"/>`;
  s += `<path d="M${F(c[0] - 2.6)},${F(c[1] + 0.6)}L${F(c[0] + 2.6)},${F(c[1] + 0.6)}M${F(c[0])},${F(c[1] + 0.6)}L${F(c[0])},${F(c[1] + 3.8)}" stroke="${INK}" stroke-width="0.7" stroke-linecap="round" fill="none"/>`;
  s += `<rect x="${F(c[0] - 1)}" y="${F(c[1] - 4.9)}" width="2" height="1.4" rx="0.5" fill="${C.bellS}" stroke="${INK}" stroke-width="${F(lw * 0.6)}"/>`;
  if (detail) s += `<path d="M${F(c[0] - 2.4)},${F(c[1] - 2.2)}Q${F(c[0] - 1)},${F(c[1] - 3.4)} ${F(c[0] + 0.6)},${F(c[1] - 3.2)}" stroke="${mixc(C.bell, "#ffffff", 0.3)}" stroke-width="0.6" fill="none" stroke-linecap="round"/><circle cx="${F(c[0] + 2)}" cy="${F(c[1] - 1)}" r="0.45" fill="${C.rust}"/>`;
  return s;
}
function mittenCm(x, y, lw, rot = 0) {
  // hooked by the cuff: 22 of cream cord above, cuff top at (x, y); 16 tall x 11 wide, scalloped fleece cuff 4 high, thumb to screen-right
  let s = `<g transform="translate(${F(x)},${F(y)}) rotate(${F(rot)})">`;
  s += `<path d="M0,0Q1.6,-3 0.4,-5.5" stroke="${C.cuff}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M-5,3.6 Q-6.2,9.5 -5,14.5 Q-1.5,17 3.2,15.2 Q5.8,13 5.2,8.4 Q7.8,8.8 8.2,6.4 Q8.2,3.6 5.4,4.2 L5,3.6 Z" fill="${C.mitten}" stroke="${INK}" stroke-width="${F(lw)}" stroke-linejoin="round"/>`;
  s += `<path d="M-4.6,10 Q-4.8,13.4 -2.6,15.3 Q1,16.3 3.2,15.2 Q-1,14.6 -4.6,10Z" fill="${C.mittenS}"/><path d="M5.3,8.4 Q4.4,7 5.4,5.4" stroke="${C.mittenS}" stroke-width="0.7" fill="none"/>`;
  s += `<path d="M-5.6,0.4 q0.9,-1.4 1.9,0 q0.9,-1.4 1.9,0 q0.9,-1.4 1.9,0 q0.9,-1.4 1.9,0 q0.9,-1.4 1.9,0 q0.9,-1.4 1.9,0 L5.8,3.8 q-0.9,1.2 -1.9,0 q-0.9,1.2 -1.9,0 q-0.9,1.2 -1.9,0 q-0.9,1.2 -1.9,0 q-0.9,1.2 -1.9,0 q-0.9,1.2 -1.9,0 Z" fill="${C.cuff}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" stroke-linejoin="round"/>`;
  s += `<path d="M-4.6,2.6h9.4" stroke="${C.cuffS}" stroke-width="0.7"/>`;
  return s + `</g>`;
}
export function bellSvg({ x = 0, y = 0, k = 4 } = {}) { return `<g transform="translate(${F(x)},${F(y)}) scale(${F(k)})">${bellCm(0, 0, Math.max(0.4, 1.4 / k))}</g>`; }
export function bellsSvg({ x = 0, y = 0, k = 4 } = {}) { const lw = Math.max(0.4, 1.4 / k); return `<g transform="translate(${F(x)},${F(y)}) scale(${F(k)})"><path d="M-12,0L12,0" stroke="${C.strap}" stroke-width="1.4" stroke-linecap="round"/>${[-8.6, 0, 8.6].map((dx, i) => bellCm(dx, 0.4 + (i === 1 ? 0.6 : 0), lw)).join("")}</g>`; }
export function mittenSvg({ x = 0, y = 0, k = 4, rot = 0 } = {}) { return `<g transform="translate(${F(x)},${F(y)}) scale(${F(k)})">${mittenCm(0, 0, Math.max(0.4, 1.4 / k), rot)}</g>`; }

// ================================================================ stances (spec 6 table + Fable item 3), sagittal numbers in cm
// hip = pelvis height, th = trunk angle (deg up, trunk 80 long), crown = skull top h, nd = nape ahead of the neck base, rim = basket rim over the hump,
// hock = hock height, hfx = hooves ahead of the hips, hz / fz = hip / hoof half spread, wx = wrist ahead of the shoulder joint, wy = wrist height,
// wz = wrist half spread, pole = elbow pole (x back-, y, out), kn = explicit knee [x ahead of hips, h, half spread] (crouch), pitch = head pitch added
function mk(o) {
  return { px: o.px ?? 0, hip: o.hip, th: o.th, crown: o.crown, nd: o.nd ?? 25, rim: o.rim ?? 10, hock: o.hock ?? 40, hfx: o.hfx ?? 0, hz: o.hz ?? 14, fz: o.fz ?? 21.5,
    wx: o.wx ?? 15, wy: o.wy ?? 50, wz: o.wz ?? 40, stag: o.stag ?? 8, pole: o.pole ?? [-0.6, 0, 0.8], kp: o.kp ?? [1, 0.15, 0.25], kn: o.kn ?? null, pitch: o.pitch ?? 0,
    fL: o.fL ?? null, fR: o.fR ?? null, hL: o.hL ?? null, hR: o.hR ?? null, sz: o.sz ?? 24 };
}
const POLE_BACK = [-1, 0.35, 0.45], POLE_HANG = [-0.7, 0.05, 0.85];
const ANCH = [
  [0, mk({ hip: 38, th: 7.2, crown: 42, nd: 22, rim: 18, hock: 30, hfx: -10, hz: 14, fz: 16, wx: 70, wy: 6, wz: 22, pole: [-1, 0.7, 0.1], pitch: -22, kp: [1, 0.2, 0.25] })],   // Fable 3 stalk: hands 70 ahead of the shoulders, elbows pointing BACK (not out: no crab)
  [0.2, mk({ hip: 70, th: 7.9, crown: 75, nd: 22, rim: 14, hock: 34, hfx: 4, hz: 14, fz: 16, wx: 56, wy: 22, wz: 24, pole: POLE_BACK, pitch: -15, kp: [1, 0.5, 0.25] })],
  [0.5, mk({ hip: 103, th: 52, crown: 158, nd: 24, rim: 9, hock: 38, hfx: 8, hz: 14, fz: 21.5, wx: 22, wy: 30, wz: 34, pole: POLE_HANG })],
  [0.8, mk({ hip: 128, th: 64, crown: 190, nd: 25, rim: 12, hock: 41, hfx: -4, hz: 14, fz: 21.5, wx: 16, wy: 52, wz: 40, pole: POLE_HANG })],
  [1, mk({ hip: 132, th: 70, crown: 198, nd: 25, rim: 12, hock: 41, hfx: -4, hz: 14, fz: 21.5, wx: 16, wy: 54, wz: 40, pole: POLE_HANG })],
];
function mixK(a, b, u) {
  if (a === null || b === null) return u < 0.5 ? a : b;
  if (typeof a === "number") return lerp(a, b, u);
  if (Array.isArray(a)) return a.map((v, i) => mixK(v, b[i], u));
  const o = {}; for (const k of Object.keys(a)) o[k] = mixK(a[k], b[k], u); return o;
}
function rearKey(r) {
  r = cl(r); for (let i = 0; i < ANCH.length - 1; i++) if (r <= ANCH[i + 1][0]) return mixK(ANCH[i][1], ANCH[i + 1][1], (r - ANCH[i][0]) / (ANCH[i + 1][0] - ANCH[i][0]));
  return ANCH[ANCH.length - 1][1];
}
// climb (frame 0, Fable 9): trunk 55 deg, hooves on treads 3 and 5 below the landing, hands over the rail 2 and 4 treads below the newel
function climbKey(s) {
  const { rise, run, rail } = s;
  return mk({ px: -70, hip: 0, th: 55, crown: 58, nd: 4, rim: 16, hock: 24, hz: 14, fz: 15, pole: [-0.2, 0.5, 0.9], pitch: -32,
    fL: [-2.5 * run, -3 * rise, 15], fR: [-4.5 * run, -5 * rise, -15], hL: [-2 * run, rail - 2 * rise + 4, 9], hR: [-4 * run, rail - 4 * rise + 4, 4], kp: [1, 0.4, 0.2] });
}
// crouch (33-37, Sol C bottom, Fable 3): hips 45 (30 apart), knees 80 high 140 apart, hooves 150 apart, hands planted 55 apart, head in front of the chest
const CROUCH = mk({ px: 0, hip: 45, th: 77, crown: 118, nd: 20, rim: 12, hock: 30, hz: 15, fz: 75, hfx: 4, kn: [12, 80, 70], wx: 16, wy: 6, wz: 27.5, pole: [-0.2, 0.2, 1], pitch: 0 });

export const POSES = { stalk: { rear: 0, stalk: 1 }, run: { rear: 0.2 }, stoop: { rear: 0.5 }, lane: { rear: 0.8 }, tall: { rear: 1 }, climb: { climb: 1 }, crouch: { crouch: 1 } };
export const VIEWS = { front: 0, "3q": 40, side: 90, back: 180, "3qL": -40, sideL: -90, "3qB": 140, "3qBL": -140 };

// two-bone IK in 3D: joint of A -> T with segment lengths a, b, bending toward `pole`; maxBend keeps the joint bent at least minBend deg
function ik2(A, T, a, b, pole, minBend = 0) {
  const d = v3.sub(T, A), L = v3.len(d) || 1e-6, Lmax = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(minBend * D)), Lc = cl(L, Math.abs(a - b) + 0.5, Math.min((a + b) * 0.998, Lmax)), dir = v3.mul(d, 1 / L);
  const x = (a * a - b * b + Lc * Lc) / (2 * Lc), h = Math.sqrt(Math.max(0, a * a - x * x));
  let p = v3.sub(pole, v3.mul(dir, v3.dot(pole, dir))); if (v3.len(p) < 1e-6) p = [0, 0, 1]; p = nrm3(p);
  return { E: v3.add(v3.add(A, v3.mul(dir, x)), v3.mul(p, h)), T: v3.add(A, v3.mul(dir, Lc)), reach: L > Lc + 0.01 };
}
const bendOf = (A, E, T) => { const u = nrm3(v3.sub(E, A)), w = nrm3(v3.sub(T, E)); return Math.acos(cl(v3.dot(u, w), -1, 1)) / D; };

// ================================================================ head model (head-local: x forward to the nose, y up, z its left; nape at the origin)
// rings [x, yTop, yBot, halfWidth]: skull skin (bone), cranium fur (stops 2 behind the eye, above the eye line), neck in body code
// director fix 2 (3 Dec): the muzzle TAPERS from 22 wide at the eye line to 11 at the nose (no more hourglass box from the front)
const SK = [[0, 7.5, -7.5, 7.5], [8, 9.5, -9, 8.6], [16, 10, -9, 10], [21.6, 8.6, -6.8, 11], [29, 6, -4.8, 8.2], [35, 4.4, -3.6, 6.5], [39, 3.4, -2.8, 5.5], [40.6, 2, -1.6, 3.6]];
const FR = [[-5, 8.5, -7.5, 8.8], [1, 11.6, -6.5, 10.8], [8, 12.8, -3.2, 11.4], [14, 12.6, 1.6, 11], [18.5, 11.2, 6.2, 10], [19.8, 10, 7.6, 8.6]];
const EYE = [21.6, 5.4, 4];
const ringPts = (r, n = 18) => { const cy = (r[1] + r[2]) / 2, ry = (r[1] - r[2]) / 2; return Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [r[0], cy + ry * Math.cos(a), r[3] * Math.sin(a)]; }); };
const lipY = (x) => -0.4 - (40 - x) * 0.115;
const skHW = (x, y) => { let a = SK[0], b = SK[1]; for (let i = 0; i < SK.length - 1; i++) if (x <= SK[i + 1][0]) { a = SK[i]; b = SK[i + 1]; break; } const u = cl((x - a[0]) / (b[0] - a[0] || 1)), yt = lerp(a[1], b[1], u), yb = lerp(a[2], b[2], u), hw = lerp(a[3], b[3], u), cy = (yt + yb) / 2, ry = (yt - yb) / 2, q = (y - cy) / ry; return hw * Math.sqrt(Math.max(0, 1 - q * q)); };
const skTop = (x) => { let a = SK[0], b = SK[1]; for (let i = 0; i < SK.length - 1; i++) if (x <= SK[i + 1][0]) { a = SK[i]; b = SK[i + 1]; break; } return lerp(a[1], b[1], cl((x - a[0]) / (b[0] - a[0] || 1))); };
const skBot = (x) => { let a = SK[0], b = SK[1]; for (let i = 0; i < SK.length - 1; i++) if (x <= SK[i + 1][0]) { a = SK[i]; b = SK[i + 1]; break; } return lerp(a[2], b[2], cl((x - a[0]) / (b[0] - a[0] || 1))); };
// ibex horn: up 45 and then back over the mane, 85 along the curve, roots 6 apart, tips 24 apart hooked outward
function hornPts(side, n = 22) {
  const L = 85, ds = L / n; let p = [11, 9, side * 3]; const o = [p];
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, th = (6 + 104 * Math.pow(u, 1.5)) * D, ph = (3 + 13 * Math.pow(u, 2.2)) * D; p = [p[0] - Math.sin(th) * Math.cos(ph) * ds, p[1] + Math.cos(th) * Math.cos(ph) * ds, p[2] + side * Math.sin(ph) * ds]; o.push(p); }
  return o;
}
const HORN = { 1: hornPts(1), "-1": hornPts(-1) };

// ================================================================ solve: every joint in body space (X forward, Y up, Z its left), floor y = 0 (climb: stairs)
function solve(st, t) {
  const stairs = { rise: 14.3, run: 7.7, rail: 34.9, ...(st.stairs || {}) };
  let K = rearKey(st.rear ?? 0.5);
  if (st.climb) K = mixK(K, climbKey(stairs), cl(st.climb));
  if (st.crouch) K = mixK(K, CROUCH, cl(st.crouch));
  if (st.stance) K = { ...K, ...st.stance };   // fit to a set's slots (frame 0): any mk() key
  const g = st.gait, walk = (st.rear ?? 0.5) >= 0.6 && !st.crouch && !st.climb, stride = st.stride ?? (walk ? 60 : 44), lift = st.lift || {}, slide = st.slide || {};
  const gaitFoot = (ph) => { const p = ((ph % 1) + 1) % 1, sw = 0.4; if (p < 1 - sw) return { dx: stride / 2 * (1 - 2 * p / (1 - sw)), up: 0 }; const s = (p - (1 - sw)) / sw; return { dx: -stride / 2 + stride * sm(s), up: (walk ? 11 : 9) * Math.sin(Math.PI * s) }; };
  const off = { hl: { dx: 0, up: 0 }, hr: { dx: 0, up: 0 }, al: { dx: 0, up: 0 }, ar: { dx: 0, up: 0 } };
  if (g != null) { off.hl = gaitFoot(g); off.hr = gaitFoot(g + 0.5); if (!walk) { off.ar = gaitFoot(g); off.al = gaitFoot(g + 0.5); } }
  for (const k of Object.keys(off)) { off[k].up += lift[k] || 0; off[k].dx += slide[k] || 0; }
  const bob = g != null ? 1.6 * Math.sin(g * TAU * 2) * (walk ? 1 : 1.4) : 0;
  const th = K.th * D, P = [K.px, K.hip + bob, 0], S = [K.px + 80 * Math.cos(th), K.hip + bob + 80 * Math.sin(th), 0], Nn = [-Math.sin(th), Math.cos(th), 0], Tv = [Math.cos(th), Math.sin(th), 0];
  const hump = S[1] + 14;
  // legs: hip -> knee -> hock -> fetlock (9 over the floor) -> hoof
  const mkLeg = (side, o) => {
    const fl = side > 0 ? (K.fL ?? [K.px + K.hfx, 0, K.fz]) : (K.fR ?? [K.px + K.hfx - 6, 0, -K.fz]);
    const hip = [K.px + 2, K.hip + bob - 4, side * K.hz], fx = fl[0] + o.dx, fy0 = fl[1], fet = [fx - 1, fy0 + 9 + o.up, fl[2]];
    let knee, hock;
    if (K.kn) { knee = [K.px + K.kn[0], K.kn[1], side * K.kn[2]]; const r = ik2(knee, fet, 48, 34, [-0.6, 0.2, side * 0.8], 20); hock = r.E; }
    else {
      const hy = fy0 + K.hock + 0.7 * o.up, dy = hy - fet[1], dx = Math.sqrt(Math.max(0, 34 * 34 - dy * dy)); hock = [fx - 1 - dx, Math.min(hy, fet[1] + 33.5), fl[2]];
      knee = ik2(hip, hock, 42, 48, [K.kp[0], K.kp[1], side * K.kp[2]], 12).E;
    }
    return { side, hip, knee, hock, fet, floor: [fx, fy0 + o.up, fl[2]], lift: o.up };
  };
  const legs = [mkLeg(1, off.hl), mkLeg(-1, off.hr)];
  // arms: the shoulder joint sits at 0.72 of the hump height on the trunk (the root hides under the mid fur tier), chest-front, 24 out
  const uSh = cl((0.72 * hump - 2 - P[1]) / Math.max(1, S[1] - P[1]), 0.3, 0.95);
  const shC = v3.add(v3.add(P, v3.mul(Tv, 80 * uSh)), v3.mul(Nn, -8));
  const mkArm = (side, o, minBend) => {
    const sh = [shC[0], shC[1], side * K.sz], h = side > 0 ? (st.hl ?? K.hL) : (st.hr ?? K.hR);
    const T0 = h ? h : [sh[0] + K.wx - (side > 0 ? 0 : K.stag), K.wy, side * K.wz], T = [T0[0] + o.dx, T0[1] + o.up, T0[2]];
    const r = ik2(sh, T, 54, 50, [K.pole[0], K.pole[1], side * K.pole[2]], minBend);
    return { side, sh, el: r.E, wr: r.T, reach: r.reach };
  };
  // elbows never under 15 deg of bend, the two arms differ by 8 deg or more
  const aL = mkArm(1, off.al, 15); let aR = mkArm(-1, off.ar, 15);
  const bL = bendOf(aL.sh, aL.el, aL.wr), bR = bendOf(aR.sh, aR.el, aR.wr);
  if (Math.abs(bL - bR) < 8) aR = mkArm(-1, off.ar, Math.max(15, bL + 8.5));
  const arms = [aL, aR];
  // head: the nape swings out past the near shoulder when it turns, then settles beside the basket; the collar stays
  const hy = st.headYaw ?? 0, ah = Math.abs(hy), sg = hy < 0 ? -1 : 1, NB = v3.add(S, [6, 2, 0]);
  const viewYaw = st.yawV ?? 90, hvy = viewYaw + hy;
  const pitchDeg = 35 + (st.headPitch ?? 0) + K.pitch + 35 * Math.pow(Math.max(0, Math.cos(hvy * D)), 2) * (st.autoPitch ?? 1), pitch = pitchDeg * D;
  const tilt = (st.headTilt ?? 0) * D;
  const rotH = (q, yawH = hy * D, pit = pitch) => { let [x, y, z] = q; const cr = Math.cos(tilt), sr = Math.sin(tilt); [y, z] = [y * cr - z * sr, y * sr + z * cr]; const cp = Math.cos(pit), sp = Math.sin(pit); [x, y] = [x * cp + y * sp, -x * sp + y * cp]; const cy = Math.cos(yawH), sy = Math.sin(yawH); [x, z] = [x * cy - z * sy, x * sy + z * cy]; return [x, y, z]; };
  let top = -1e9; for (const r of FR.slice(1, 5)) for (const q of ringPts(r, 16)) top = Math.max(top, rotH(q, 0)[1]);
  const napeY = K.crown - top - (st.headLevel ? bob * st.headLevel : 0) + (st.headLift ?? 0);
  const out = 50 * Math.sin(Math.min(1, ah / 110) * Math.PI / 2) - 14 * sm((ah - 110) / 70), back = sm(ah / 150);
  const nape = [NB[0] + (K.nd - 6) * (1 - back) - 4 * back, napeY + 4 * sm(ah / 90), sg * out];
  const nape0 = [NB[0] + K.nd - 6, napeY, 0];
  return { K, P, S, Nn, Tv, th, hump, legs, arms, NB, nape, nape0, rotH, pitchDeg, bob, stairs, hy, hvy };
}

// ================================================================ the hand (Fable 20): palm 14 x 13, thumb, 3 lobes 7 inside the palm line, each with ONE hooked
// claw 11 (3 at the base, hooked 40 deg, #1c1026); wrist 5; the whole hand 32. 3D frame: f = fingers, a = across (thumb side +), nm = back of the hand.
function handDraw(W, f, a, nm, pr, R, lw, o = {}) {
  const curl = o.curl ?? 0.25, X = (x, y, z) => pr(v3.add(v3.add(v3.add(W, v3.mul(f, x)), v3.mul(a, y)), v3.mul(nm, z)));
  const part = (pts2) => hull2(pts2.flatMap(([x, y]) => [X(x, y, 1.9), X(x, y, -1.9)]));
  const shapes = [];
  shapes.push(part([[-2, -2.5], [-2, 2.5], [3, -5.5], [3, 5.5], [9, -6.6], [9, 6.6], [13.5, -6.2], [13.5, 6.2]]));   // palm
  const thumbAng = 0.6, th0 = [4.5, 5.2], th1 = [th0[0] + 6.5 * Math.cos(thumbAng), th0[1] + 6.5 * Math.sin(thumbAng)];
  shapes.push(part([[th0[0] - 1.5, th0[1] - 2], [th0[0] + 1.5, th0[1] - 2], [th1[0] - 1, th1[1]], [th1[0] + 0.6, th1[1] - 1.4]]));
  // lobes: 7 long, bend down (-nm) by curl at the knuckle
  const lobes = [-4.3, 0, 4.3].map((yy, i) => {
    const c = curl * (0.9 + 0.1 * i), L = 7, k0 = [13, yy], dirx = Math.cos(c * 1.2), dirz = -Math.sin(c * 1.2);
    const tip = [k0[0] + L * dirx, yy, L * dirz];
    const hullP = []; for (const [x, y, z] of [[k0[0] - 1, yy - 2.1, 1.9], [k0[0] - 1, yy + 2.1, 1.9], [k0[0] - 1, yy - 2.1, -1.9], [k0[0] - 1, yy + 2.1, -1.9], [tip[0], yy - 1.8, tip[2] + 1.5], [tip[0], yy + 1.8, tip[2] + 1.5], [tip[0], yy - 1.8, tip[2] - 1.5], [tip[0], yy + 1.8, tip[2] - 1.5], [tip[0] + 1.2 * dirx, yy, tip[2] + 1.2 * dirz]]) hullP.push(X(x, y, z));
    return { poly: hull2(hullP), tip, dirx, dirz, yy };
  });
  for (const l of lobes) shapes.push(l.poly);
  let s = `<g stroke-linejoin="round">` + shapes.map((p) => `<path d="${smoothD(p, true, 0.35)}" fill="${INK}" stroke="${INK}" stroke-width="${F(2 * lw)}"/>`).join("") + shapes.map((p) => `<path d="${smoothD(p, true, 0.35)}" fill="${C.skin}"/>`).join("");
  // knuckle shade + lobe gaps (short lines, inside the outline)
  for (const yy of [-2.15, 2.15]) { const p1 = X(12.5, yy, 1.9), p2 = X(15.5, yy, 1.9); s += `<path d="M${pt(p1)}L${pt(p2)}" stroke="${C.skinS}" stroke-width="${F(lw * 0.9)}" stroke-linecap="round"/>`; }
  s += `</g>`;
  // claws: one per lobe + the thumb, 11 long, 3 at the base, hooked 40 deg toward the palm side (-nm), tapering to a point
  const claw = (base, dir0, len = 11) => {
    const N = 8, ptsC = []; let p = base, dx = dir0[0], dz = dir0[1];
    for (let j = 0; j <= N; j++) { ptsC.push(p); const ang = Math.atan2(dz, dx) - (40 * D / N) * (1 + 0.6 * j / N) * 0.85; dx = Math.cos(ang); dz = Math.sin(ang); p = [p[0] + dx * len / N, p[1], p[2] + dz * len / N]; }
    const sc = ptsC.map((q) => X(q[0], q[1], q[2]));
    return ribbonPts(sc, (u) => 1.5 * (1 - u) + 0.05, (u) => 1.5 * (1 - u) + 0.05, false).poly;
  };
  const cl3 = lobes.map((l) => claw([l.tip[0] - 0.2, l.yy, l.tip[2]], [l.dirx, l.dirz]));
  cl3.push(claw([th1[0], th1[1], 0], [Math.cos(0.3), -0.25], 9.5));
  s += cl3.map((p) => `<path d="${dpoly(p)}" fill="${C.hoof}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" stroke-linejoin="round"/>`).join("");
  if (R.rims.length) for (const p of cl3) { const m = p[Math.floor(p.length * 0.15)], tp = p[Math.floor(p.length * 0.45)], rc = R.rimN(tp[0] - m[0], tp[1] - m[1]) && R.rimN(-(tp[1] - m[1]), tp[0] - m[0]); if (rc) s += `<path d="M${pt(m)}L${pt(tp)}" stroke="${rc}" stroke-width="${F(R.rw * 0.7)}" fill="none" stroke-linecap="round"/>`; }
  return s;
}

// ================================================================ the creature
function build(st0, t, headOnly) {
  const pose = POSES[st0.pose] || {}, vw = st0.yaw ?? VIEWS[st0.view ?? "3q"] ?? 40;
  const st = { ...pose, ...st0, yawV: vw };
  const k = st.k ?? 4, X0 = st.x ?? 540, Y0 = st.y ?? 1700, Js = solve(st, t), { K, P, S, Nn, Tv, legs, arms, NB, nape, nape0, rotH, hump } = Js;
  const sy = Math.sin(vw * D), cy = Math.cos(vw * D);
  const pr = (p) => [p[0] * sy + p[2] * cy, -p[1], p[0] * cy - p[2] * sy];   // screen cm (+ depth: larger = nearer)
  const dep = (p) => p[0] * cy - p[2] * sy;
  const hpt = (q) => v3.add(nape, rotH(q));
  const hs = (q) => pr(hpt(q)), hd = (q) => dep(hpt(q));
  const lw = Math.max(0.3, 2.1 / k), detail = st.detail ?? (headOnly ? 1 : ((K.crown + 70) * k >= 500 ? 1 : 0));
  const T = t;
  // light: ONE rim colour per shot (Fable 2)
  const light = st.light ?? "hall"; let rimC, key;
  if (light === "moon" || light === "snow") { rimC = C.moon; key = st.key || [0.6, -0.8]; }
  else if (light === "none") { rimC = C.lock; key = st.key || [0.6, -0.8]; }
  else { rimC = C.lamp; key = st.key || [0.6, 0.8]; }
  if (st.rimCol) rimC = st.rimCol;   // MISSING API 6: one rim colour override for the whole figure (the attack shots: K.mood(1).rim ember #ff4a5a); the key direction stays the chosen light's
  key = n2(key);
  const R = { rims: [rimC], key, rw: cl(3.2 / k, 0.4, 1.3), fwd: Math.sign(sy) || 1, rimN: (nx, ny) => { const nn = n2([nx, ny]); return nn[0] * key[0] + nn[1] * key[1] > 0.45 ? rimC : null; } };
  R.rim = R.rimN;
  const headVis = Math.cos(Js.hvy * D);   // 1 = its face looks at us
  // the horn's screen spine (the horn keeps up to 30 deg less pitch than the skull: up 45, then back over the mane at every head pitch)
  const hornScreen = (sg) => { const hr = HORN[sg][0], hroot = hpt(hr), hpit = (Js.pitchDeg - 30 * cl(Js.pitchDeg / 35)) * D; return HORN[sg].map((q) => pr(v3.add(hroot, rotH(v3.sub(q, hr), Js.hy * D, hpit)))); };
  const hsd = Math.sin(Js.hvy * D);

  // ============================== HEAD (string), used alone or on the body
  const headSvg = () => {
    const jawA = cl(st.jaw ?? 0), spk = cl(st.speak ?? 0), smi = cl(st.smile ?? 0), snr = cl(st.snarl ?? 0), shape = st.speakShape ?? "open";
    // director fix 2 (3 Dec): seen from the FRONT every open state drops the jaw (speak o 5, open 6, wide 5, m 0; snarl 4 cm at the tip; jaw keeps its
    // gape 12); fw = weight of the front view (0 at the true 3/4), so profile and 3/4 keep their mouths
    const fw = cl((headVis - 0.8) / 0.15), Dm = fw * Math.max(jawA * 12, spk * ({ o: 5, open: 6, wide: 5, m: 0 }[shape] ?? 6), 4 * snr);
    const gapAt = (x) => { let g = Math.max(jawA * 12, Dm) * cl((x - 14) / 26); g = Math.max(g, smi * 1.2 * cl((x - 10) / 4)); const spW = shape === "m" ? 0.12 : shape === "o" ? 1.5 : shape === "wide" ? 1.1 : 1.7; g = Math.max(g, spk * spW * sm((x - 33.5) / 2.5)); return g; };
    const liftAt = (x) => snr * 1.8 * cl((x - 16) / 10);
    const xBack = 14 - 4 * smi;                                   // smile: the rear corners draw BACK 4 toward the ears (not up)
    const upY = (x) => lipY(x) + liftAt(x), loY = (x) => lipY(x) - gapAt(x);
    const faceN = (sgz) => { const n = rotH([0, 0, sgz]); return n[0] * cy - n[2] * sy; };   // a side of the muzzle facing us (> 0)
    const nearZ = faceN(1) >= faceN(-1) ? 1 : -1;
    const hsL = hs;
    // ---- muzzle as a union of segment hulls (concave outline: the hourglass from the front)
    const segHulls = (rings, clampFn, prj = hs) => { const out = []; for (let i = 0; i < rings.length - 1; i++) { const pts = []; for (const r of [rings[i], rings[i + 1]]) for (const q of ringPts(r, 20)) pts.push(prj(clampFn(q))); out.push(hull2(pts)); } return out; };
    const upperH = segHulls(SK, (q) => q[0] < 11.5 ? q : [q[0], Math.max(q[1], upY(q[0]) + 0.05), q[2]]);
    const lowerR = [[11.5, 9.8, -9, 8.8]].concat(SK.filter((r) => r[0] > 12)).map((r) => [r[0], Math.min(r[1], lipY(r[0])), r[2], r[3]]);
    const lowerH = segHulls(lowerR, (q) => { const yl = lipY(q[0]); return [q[0], Math.min(q[1], yl) - gapAt(q[0]) * cl((yl - q[1]) / 2 + 1, 0, 1), q[2]]; }, hsL);
    const furH = segHulls(FR, (q) => q);
    const hornSvg = (sg, far) => {
      const pts = hornScreen(sg), sp = bentSpine(pts, 40, 0.5).pts;
      const fw = hs([1, 0, 0]), f0 = hs([0, 0, 0]), fdir = [fw[0] - f0[0], fw[1] - f0[1]];
      const w = (s) => (9 - 7.5 * s) / 2, ridge = (s) => s > 0.05 && s < 0.95 ? 1.2 * Math.pow(Math.max(0, Math.sin(Math.PI * ((s - 0.05) / 0.9) * 15)), 2) : 0;
      const n0 = (() => { const a = sp[8], b = sp[10], d = n2([b[0] - a[0], b[1] - a[1]]); return [d[1], -d[0]]; })(), fl = cl(0.5 + 2 * (n0[0] * fdir[0] + n0[1] * fdir[1]));
      const rb = ribbonPts(sp, (s) => w(s) + ridge(s) * fl, (s) => w(s) + ridge(s) * (1 - fl), true);
      const col = far ? mixc(C.horn, "#000000", 0.15) : C.horn, colS = far ? mixc(C.hornS, "#000000", 0.15) : C.hornS;
      let g = `<path d="${smoothD(rb.poly, true, 0.3)}" fill="${col}" stroke="${INK}" stroke-width="${F(lw * 1.1)}" stroke-linejoin="round"/>`;
      // shade on the side away from the key: a crescent 40 % of the width
      const lit = (n0[0] * R.key[0] + n0[1] * R.key[1]) > 0 ? "L" : "R", E = lit === "L" ? rb.R : rb.L, M = sp.map((p, i) => { const e = E[i]; return [lerp(p[0], e[0], 0.25), lerp(p[1], e[1], 0.25)]; });
      g += `<path d="${smoothD(E.concat(M.slice().reverse()), true, 0.2)}" fill="${colS}" opacity="0.85"/>`;
      if (detail) for (let i = 0; i < 15; i++) { const s = 0.05 + 0.9 * (i + 0.5) / 15, j = Math.round(s * (sp.length - 1)), Lp = rb.L[j], Rp = rb.R[j]; g += `<path d="M${pt([lerp(Lp[0], Rp[0], 0.08), lerp(Lp[1], Rp[1], 0.08)])}L${pt([lerp(Lp[0], Rp[0], 0.7), lerp(Lp[1], Rp[1], 0.7)])}" stroke="${far ? C.hornS : C.hornHi}" stroke-width="${F(Math.max(0.4, 0.7 * (1 - s * 0.6)))}" stroke-linecap="round" fill="none"/>`; if ((st.ice ?? 1) && i % 4 === 2 && !far) g += `<circle cx="${F(lerp(Lp[0], Rp[0], 0.15))}" cy="${F(lerp(Lp[1], Rp[1], 0.15))}" r="0.75" fill="${C.ice}"/>`; }
      if (!far) { const ti = sp.length - 1; for (let i = 6; i < ti; i += 2) { const e = lit === "L" ? rb.L : rb.R, a = e[i], b = e[i + 1]; if (i % 4 < 2) g += `<path d="M${pt(a)}L${pt(b)}" stroke="${rimC}" stroke-width="${F(R.rw * 0.8)}" stroke-linecap="round" fill="none"/>`; } }
      return g;
    };
    const earSvg = (sg) => {
      const ef = cl(st.ear ?? 0), dlH = nrm3([lerp(-0.5, 0.55, ef), lerp(-0.17, 0.05, ef), sg * lerp(0.85, 0.8, ef)]), B = hpt([8.5, 6.2, sg * 7.8]);
      const dW = rotH(dlH), dl = nrm3([dW[0], Math.min(dW[1], -0.17), dW[2]]), up0 = [0, 1, 0], w = nrm3(v3.sub(up0, v3.mul(dl, v3.dot(up0, dl))));   // droops 10 deg in the world, leaf broad to the camera
      const q = (a, b) => pr(v3.add(v3.add(B, v3.mul(dl, a)), v3.mul(w, b)));
      const outer = [q(-1, 2.6), q(4, 3.8), q(8.8, 4), q(14, 3), q(19, 1.3), q(22, 0), q(19, -1.2), q(13, -2.6), q(8.8, -3.6), q(4, -3.4), q(-1, -2.4)];
      const inner = [q(1.5, 1.6), q(8.8, 2.6), q(15, 1.4), q(19, 0.2), q(15, -1.2), q(8.8, -2.2), q(1.5, -1.6)];
      return `<path d="${smoothD(outer, true, 0.4)}" fill="${C.skin}" stroke="${INK}" stroke-width="${F(lw)}" stroke-linejoin="round"/><path d="${smoothD(inner, true, 0.4)}" fill="${C.earIn}"/>`;
    };
    // ---- head parts
    let s = "";
    const away = hd([30, 0, 0]) < hd([8, 2, 0]) - 2;   // its muzzle points away from us
    // where the tongue is drawn: away = before the muzzle; front / 3-4 = under the upper muzzle (it hangs out below the nose pad), or in the
    // open mouth seen from the front; profile = last
    const tongueAt = away ? "away" : headVis > 0.3 ? (fw > 0 && Dm > 0.5 ? "cavity" : "under") : "late";
    const earOrder = [1, -1].sort((a, b) => hd([12, 6, a * 14]) - hd([12, 6, b * 14]));
    const hornOrder = [1, -1].sort((a, b) => hd([4, 30, a * 8]) - hd([4, 30, b * 8]));
    s += earSvg(earOrder[0]);
    // the muzzle away: muzzle + tongue first, then the cranium covers them
    const muzzleSvg = () => {
      let m = unionSvg(lowerH.map((p) => dpoly(p)), C.skin, lw);
      // jaw shade (under side) + mouth cavity per visible side + gum strip + needle teeth
      const maxGap = Math.max(...Array.from({ length: 14 }, (_, i) => gapAt(lerp(xBack, 40, i / 13)) + liftAt(lerp(xBack, 40, i / 13))));
      const lipXs = Array.from({ length: 16 }, (_, i) => lerp(xBack, 40, i / 15));
      for (const sgz of [-nearZ, nearZ]) {
        const fv = faceN(sgz); if (fv < -0.35) continue;
        if (maxGap > 0.1) {
          const U = lipXs.map((x) => hs([x, upY(x), sgz * skHW(x, upY(x))])), Lw = lipXs.map((x) => hs([x, loY(x), sgz * skHW(x, loY(x))]));
          m += `<path d="${dpoly(U.concat(Lw.slice().reverse()))}" fill="${C.mouth}" stroke="${C.mouth}" stroke-width="${F(lw * 0.5)}" stroke-linejoin="round"/>`;
          // gum strip 1.2 high under the upper lip
          const G = lipXs.map((x) => { const g = Math.min(1.2, (upY(x) - loY(x)) * 0.45); return hs([x, upY(x) - g, sgz * skHW(x, upY(x))]); });
          m += `<path d="${dpoly(U.concat(G.slice().reverse()))}" fill="${C.gums}"/>`;
          // needles: 1 wide, 2-3 long, gaps 0.5-1.5, uneven; 16 upper + 14 lower
          const tooth = (up, i, N) => { let x = lerp(xBack + 1.5, 39.4, (i + 0.5) / N) + jit(i * 13 + (up ? 3 : 9) + sgz, 0.35), gp = upY(x) - loY(x); if (gp < 0.35) return ""; const len = Math.min((2 + hh(i * 7 + (up ? 1 : 50) + sgz * 3)) * (up ? 1 : 0.85), gp * (up ? 0.62 : 0.45) + (snr > 0 && up ? 1.2 : 0)); const by = up ? upY(x) - Math.min(1.2, gp * 0.45) * 0.6 : loY(x), z = sgz * skHW(x, by); const a = hs([x - 0.5, by, z]), b = hs([x + 0.5, by, z]), c = hs([x + 0.15, up ? by - len : by + len, z]); return `<path d="${dpoly([a, c, b])}" fill="${C.teeth}"/>`; };
          for (let i = 0; i < 16; i++) m += tooth(true, i, 16); for (let i = 0; i < 14; i++) m += tooth(false, i, 14);
        }
      }
      if (tongueAt === "under") m += tongueSvg();
      m += unionSvg(upperH.map((p) => dpoly(p)), C.skin, lw);
      return m;
    };
    const faceDetailSvg = () => {
      let m = "";
      // the near cheek plane in shade in 3/4 (two planes meeting on the ridge), peaks at 45 deg
      const q34 = Math.abs(Math.sin(2 * Js.hvy * D)) * (headVis > -0.2 ? 1 : 0);
      if (q34 > 0.05) { const side = []; for (let x = 20; x <= 39; x += 1.5) side.push(hs([x, skTop(x) * 0.55 + upY(x) * 0.45, nearZ * skHW(x, skTop(x) * 0.55 + upY(x) * 0.45) * 0.98])); for (let x = 39; x >= 20; x -= 1.5) side.push(hs([x, upY(x) + 0.3, nearZ * skHW(x, upY(x) + 0.3)])); m += `<path d="${dpoly(side)}" fill="${C.skinS}" opacity="${F(0.75 * q34)}"/>`; }
      // nasal ridge shade plane (front / 3-4): the side away from the light
      if (headVis > 0.15) { const lz = (hs([30, 3, 1])[0] - hs([30, 3, -1])[0]) * R.key[0] > 0 ? -1 : 1, pl = []; for (let x = 21; x <= 38; x += 1.7) pl.push(hs([x, skTop(x) - 0.1, 0])); for (let x = 38; x >= 21; x -= 1.7) pl.push(hs([x, skTop(x) * 0.6, lz * skHW(x, skTop(x) * 0.6) * 0.85])); m += `<path d="${dpoly(pl)}" fill="${C.skinS}" opacity="${F(0.7 * cl(headVis * 1.5))}"/>`;
        // the cheekbone shade plane under each eye (director fix 2): from under the outer eye corner down the cheek to the lip line; stronger on the side away from the light
        for (const sgz of [1, -1]) { const on = (x, y, f) => hs([x, y, sgz * skHW(x, y) * f]), w0 = [on(21, 2.6, 1), on(26, 2.2, 0.97), on(31.5, 0.4, 0.95), on(31, upY(31) + 0.5, 0.98), on(23, upY(23) + 0.8, 1.0)], awayS = sgz === lz ? 1 : 0.5; m += `<path d="${smoothD(w0, true, 0.2)}" fill="${C.skinS}" opacity="${F(0.85 * awayS * cl(headVis * 1.5))}"/>`; } }
      // 5 crack lines
      if (detail) for (let i = 0; i < 5; i++) { const sgz = i % 2 ? nearZ : (headVis > 0.3 ? -nearZ : nearZ), x0 = 20.5 + i * 3.4; const pts = [0, 1, 2, 3].map((j) => { const x = x0 + j * 1.5, y = 3.4 - j * 1.1 + jit(i * 9 + j, 0.8); return hs([x, y, sgz * skHW(x, y) * 0.97]); }); if (faceN(sgz) > -0.1 || headVis > 0.3) m += `<path d="M${pts.map(pt).join("L")}" stroke="${C.crack}" stroke-width="${F(Math.max(0.35, 0.5))}" fill="none" stroke-linecap="round"/>`; }
      // the FRONT mouth (director fix 2): the split lip line runs from under the nose pad out and back to under the eyes; open states drop the
      // lower lip line by fDrop (cavity, gum strip, needles); closed = a dark slit under the ink line
      if (fw > 0.01) {
        const xs = Array.from({ length: 16 }, (_, i) => lerp(xBack, 40.2, i / 15)), zf = (x, y) => skHW(x, y) * 0.84;
        const U = [1, -1].map((sg) => xs.map((x) => hs([x, lipY(x), sg * zf(x, lipY(x))]))), Lo = [1, -1].map((sg) => xs.map((x) => hsL([x, loY(x), sg * zf(x, loY(x))])));
        const open = Math.max(...xs.map((x) => gapAt(x))) > 0.3;
        if (open) {
          const band = U[0].concat(U[1].slice().reverse(), Lo[1], Lo[0].slice().reverse());
          m += `<path d="${dpoly(band)}" fill="${C.mouth}" stroke="${C.mouth}" stroke-width="${F(lw * 0.5)}" stroke-linejoin="round"/>`;
          for (const j of [0, 1]) {
            const G = U[j].map((p, i) => { const q = Lo[j][i], d = Math.hypot(q[0] - p[0], q[1] - p[1]), g = Math.min(1.2 + 0.6 * liftAt(xs[i]), d * 0.45) / (d || 1); return [p[0] + (q[0] - p[0]) * g, p[1] + (q[1] - p[1]) * g]; });
            m += `<path d="${dpoly(U[j].concat(G.slice().reverse()))}" fill="${C.gums}"/>`;
            for (let i = 1; i < 15; i++) {
              const p = U[j][i], q = Lo[j][i], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < 0.6) continue;
              const u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], tg = n2([U[j][i + 1][0] - U[j][i - 1][0], U[j][i + 1][1] - U[j][i - 1][1]]), w = 0.5 + 0.15 * hh(i * 3 + j);
              const lu = Math.min(2.6, d * 0.55) * (0.8 + 0.4 * hh(i + 7 * j)), ll = Math.min(2.2, d * 0.4) * (0.8 + 0.4 * hh(i + 9 * j + 3));
              m += `<path d="${dpoly([[p[0] - tg[0] * w, p[1] - tg[1] * w], [p[0] + u[0] * lu, p[1] + u[1] * lu], [p[0] + tg[0] * w, p[1] + tg[1] * w]])}" fill="${C.teeth}"/>`;
              if (i % 2) m += `<path d="${dpoly([[q[0] - tg[0] * w, q[1] - tg[1] * w], [q[0] - u[0] * ll, q[1] - u[1] * ll], [q[0] + tg[0] * w, q[1] + tg[1] * w]])}" fill="${C.teeth}"/>`;
            }
            m += `<path d="M${Lo[j].map(pt).join("L")}" stroke="${INK}" stroke-width="${F(lw * 0.85)}" fill="none" stroke-linecap="round"/>`;
          }
          if (tongueAt === "cavity") m += tongueSvg();
        } else for (const j of [0, 1]) m += `<path d="M${U[j].map(pt).join("L")}" stroke="${C.mouth}" stroke-width="${F(Math.max(lw * 1.6, 0.9) * fw)}" fill="none" stroke-linecap="round"/>`;
      }
      // nose pad: a dark heart wrapping the tip, 7 x 4; 2 slit nostrils 3 x 1 at 30 deg
      const pad = []; for (const r of [[37.3, 3.9, -0.4, 5.2], [39.2, 3.3, -0.2, 4.8], [40.7, 2, -0.6, 3.3]]) for (const q of ringPts(r, 18)) if (q[1] >= lipY(q[0]) + liftAt(q[0]) + 0.1) pad.push(hs(q));
      const padH = hull2(pad); m += `<path d="${smoothD(padH, true, 0.3)}" fill="${C.nose}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" stroke-linejoin="round"/>`;
      if (headVis > 0.1) { const a = hs([39.6, 3.2, 0]), b = hs([40.6, 1.2, 0]); m += `<path d="M${pt(a)}L${pt(b)}" stroke="${INK}" stroke-width="${F(lw * 0.9)}" stroke-linecap="round" opacity="${F(cl(headVis * 2))}"/>`; }
      const nf = 1 + 0.8 * cl(st.nostril ?? (0.5 + 0.5 * Math.sin(TAU * T / 2.6)));
      for (const sgz of [1, -1]) { const c0 = [39.4, 1.6, sgz * 2.4], vis = faceN(sgz) * 0.6 + headVis * 0.6; if (vis < 0) continue; const fv = cl(headVis * 1.3), dA = v3.add(v3.mul([-1.3, 0.75, 0], 1 - fv), v3.mul([-0.35, 0.75, sgz * 1.3], fv)), a = hs(v3.add(c0, v3.mul(dA, nf))), b = hs(v3.sub(c0, v3.mul(dA, nf))); m += `<path d="M${pt(a)}Q${pt(hs(v3.add(c0, [0.3, 0, 0])))} ${pt(b)}" stroke="${C.pit}" stroke-width="${F(Math.max(0.4, 0.55 * lerp(1, nf, 0.5)))}" stroke-linecap="round" fill="none"/>`;   /* a slit 3 x 1 at 30 deg (director fix 2: slits, not bars) */ }
      // lip lines: both sides, drawn only where that side of the muzzle faces us (near side the full 26, far side its front)
      for (const sgz of [1, -1]) { let seg = []; const flush = () => { if (seg.length > 1) m += `<path d="M${seg.map(pt).join("L")}" stroke="${INK}" stroke-width="${F(lw * 0.85)}" fill="none" stroke-linecap="round"/>`; seg = []; };
        for (let i = 0; i <= 20; i++) { const x = lerp(xBack, 40.2, i / 20), y = upY(x), z = sgz * skHW(x, y) * lerp(1, 0.84, cl(headVis * 1.5)), nz = rotH([0.25 * (x / 40), 0, sgz]), vis = nz[0] * cy - nz[2] * sy + (x > 36 ? 0.5 : 0) + (headVis > 0.5 ? 1 : 0); if (vis > -0.05) seg.push(hs([x, y, z])); else flush(); } flush(); }
      return m;
    };
    const tongueSvg = () => {
      const tl = 30 * (st.tongue ?? 1); if (tl < 1) return "";
      const root = (tongueAt === "cavity" ? hsL : hs)([37, lipY(37) - gapAt(37) * 0.55 - 0.6, 0]), amp = (st.tongueSwing ?? 0.3) * 25 * D, ang = amp * Math.sin(TAU * T / 0.9), dir = [Math.sin(ang), Math.cos(ang)], pn = [-dir[1], dir[0]];
      const p = (u, w) => [root[0] + dir[0] * (tl * u - 2) + pn[0] * w, root[1] + dir[1] * (tl * u - 2) + pn[1] * w];
      // director fix 1 (3 Dec): a FLAT tapering wet tongue, 9 wide at the root -> 3 at the tip, a slight S hang (no curl), a darker centre groove,
      // ONE highlight streak, a drop at the tip. hw(u) = half width, sOff(u) = the S (1.2 each way, zero at root and tip)
      const hw = (u) => lerp(4.5, 1.5, Math.pow(u, 0.9)) + 0.35 * Math.sin(Math.PI * u), sOff = (u) => 1.2 * Math.sin(TAU * u) * (1 - 0.3 * u);
      const q = (u, w) => p(u, sOff(u) + w), N = 12, Lft = [], Rgt = [];
      for (let i = 0; i <= N; i++) { const u = i / N * 0.96; Lft.push(q(u, hw(u))); Rgt.push(q(u, -hw(u))); }
      const tip = q(1, 0), tipR = [q(0.99, 1.1), tip, q(0.99, -1.1)];
      const outline = Lft.concat([tipR[0], tip, tipR[2]], Rgt.slice().reverse());
      let g = `<path d="${smoothD(outline, true, 0.35)}" fill="${C.tongue}" stroke="${INK}" stroke-width="${F(lw)}" stroke-linejoin="round"/>`;
      // the centre groove (darker), ONE highlight streak on the lit half
      g += `<path d="M${Array.from({ length: 9 }, (_, i) => pt(q(0.04 + i / 8 * 0.74, 0))).join("L")}" stroke="${C.tongueS}" stroke-width="${F(Math.max(0.5, 0.7))}" fill="none" stroke-linecap="round"/>`;
      g += `<path d="M${Array.from({ length: 6 }, (_, i) => pt(q(0.1 + i / 5 * 0.42, hw(0.1 + i / 5 * 0.42) * 0.48))).join("L")}" stroke="${mixc(C.tongue, "#ffffff", 0.55)}" stroke-width="${F(0.8)}" fill="none" stroke-linecap="round"/>`;
      if (st.drip !== null) g += `<path d="M${F(tip[0] - 0.7)},${F(tip[1] - 0.2)}Q${F(tip[0] - 0.9)},${F(tip[1] + 1.2)} ${F(tip[0])},${F(tip[1] + 1.8)}Q${F(tip[0] + 0.9)},${F(tip[1] + 1.2)} ${F(tip[0] + 0.7)},${F(tip[1] - 0.2)}Z" fill="${mixc(C.tongue, "#ffffff", 0.2)}" stroke="${INK}" stroke-width="${F(lw * 0.6)}"/>`;
      const dripT = st.drip === undefined ? ((T + 0.9) % 2.6) : st.drip;
      if (dripT !== null && dripT >= 0) { const grow = cl(dripT / 1.6), r = 1.4 * Math.pow(grow, 0.6), fall = Math.max(0, dripT - 1.6), dy = 150 * fall * fall; if (r > 0.15) g += `<path d="M${F(tip[0])},${F(tip[1] - 0.4 + dy)}Q${F(tip[0] + r)},${F(tip[1] + r * 1.3 + dy)} ${F(tip[0])},${F(tip[1] + r * 2.3 + dy)}Q${F(tip[0] - r)},${F(tip[1] + r * 1.3 + dy)} ${F(tip[0])},${F(tip[1] - 0.4 + dy)}Z" fill="${C.tongue}" stroke="${INK}" stroke-width="${F(lw * 0.7)}"/>`; }
      return g;
    };
    // ---- cranium fur: one dark shape; locks hang world-down from its lower edge, lie back on top (no radiating spikes)
    const craniumSvg = () => {
      const pieces = furH.map((p) => dpoly(p)), all = hull2([].concat(...furH));
      const bl = [];
      // hanging locks along the lower / back edge of the cranium (world-down within 35 deg, or lying back)
      const back = n2([hs([-1, 0, 0])[0] - hs([0, 0, 0])[0], 0.0001]);
      for (let i = 0; i < 7; i++) { const x = lerp(-4, 12, i / 6), y = lerp(-1, 2.5, i / 6), z = jit(i + 33, 6); const r0 = hs([x, y, z]), len = 7 + 5 * hh(i + 40), a = (12 + 10 * hh(i + 41)) * D * back[0]; bl.push(blade(r0, [Math.sin(a), Math.cos(a)], len, 3.4, jit(i + 44, 1.4))); }
      // the top lies back along the neck: 4 flat locks off the back of the crown
      for (let i = 0; i < 4; i++) { const r0 = hs([2 - i * 2.2, 10.5 - i * 1.5, jit(i + 50, 4)]), dn = n2([back[0] * 0.9, 0.45]); bl.push(blade(r0, dn, 8 + 3 * hh(i + 51), 3.2, 1.2)); }
      let f = `<g stroke-linejoin="round">` + bl.map((b) => `<path d="${b.d}" fill="${INK}" stroke="${INK}" stroke-width="${F(2 * lw)}"/>`).join("") + pieces.map((d) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${F(2 * lw)}"/>`).join("") + bl.map((b, i) => `<path d="${b.d}" fill="${i % 3 ? C.fur : C.furS}"/>`).join("") + pieces.map((d) => `<path d="${d}" fill="${C.fur}"/>`).join("") + `</g>`;
      if (detail) bl.forEach((b, i) => { if (i % 2) return; f += `<path d="M${pt(b.mid(0.3, 0))}Q${pt(b.mid(0.6, 0))} ${pt(b.mid(0.85, 0))}" stroke="${C.lock}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`; });
      // rim: tip third of every 2nd lock on the lit side + 3 dashes on the lit crown
      bl.forEach((b, i) => { if (i % 2) return; if (R.rimN(b.pr[0] * (b.bend >= 0 ? 1 : -1), b.pr[1] * (b.bend >= 0 ? 1 : -1)) || R.rimN(b.dir[0], b.dir[1])) f += `<path d="M${pt(b.mid(0.66, 0))}L${pt(b.tip)}" stroke="${rimC}" stroke-width="${F(R.rw * 0.8)}" stroke-linecap="round" fill="none"/>`; });
      const cc = cen2(all); for (let i = 0; i < all.length; i += 3) { const a = all[i], b = all[(i + 1) % all.length]; let nx = b[1] - a[1], ny = -(b[0] - a[0]); if (nx * (a[0] - cc[0]) + ny * (a[1] - cc[1]) < 0) { nx = -nx; ny = -ny; } if (R.rimN(nx, ny) && Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.8) f += `<path d="M${pt(a)}L${pt(b)}" stroke="${rimC}" stroke-width="${F(R.rw * 0.8)}" stroke-linecap="round" fill="none"/>`; }
      return f;
    };
    // ---- forelock (crown to the eye line; front: the middle one 4 below it) + cheek blades (to 8 below at each side); profile: above the eye only
    const eyeS = hs([EYE[0], EYE[1], 0]), front = cl(headVis * 1.4), frontC = cl(headVis * 1.2 + 0.1);
    const forelockSvg = () => {
      const bl = [];
      for (let i = 0; i < 6; i++) { const z = (i - 2.5) * 2.2, r0 = hs([15 - Math.abs(z) * 0.35, 12.2, z]), mid = 1 - Math.abs(i - 2.5) / 3, tipY = eyeS[1] + lerp(-1.6 - 2.5 * (1 - mid) - 1.5 * hh(i + 61), lerp(-3.5, 5.5, mid * mid * mid) - 1.5 * hh(i + 61), front), len = Math.max(3, tipY - r0[1]); const back = R.fwd * -0.3 * (1 - front) + (i - 2.5) * 0.05 * front; bl.push(blade(r0, n2([back, 1]), len, 3.3 - 0.25 * Math.abs(i - 2.5), (i < 3 ? -1 : 1) * (0.8 + 1.2 * hh(i + 60)))); }
      // cheek blades: roots on the cranium sides behind the eye, hanging to 8 below the eye line from the front
      for (const sgz of [1, -1]) for (let i = 0; i < 3; i++) { const r0 = hs([9 + i * 2.4, 6 - i * 0.6, sgz * (10.6 - i * 0.5)]), tipY = eyeS[1] + lerp(2, 8 - i * 1.5, frontC), len = Math.max(4, tipY - r0[1]), sx = (hs([9, 6, sgz * 12])[0] - hs([9, 6, 0])[0]); bl.push(blade(r0, n2([Math.sign(sx) * 0.12, 1]), len, 3.4, Math.sign(sx) * (1 + hh(i + 70)))); }
      let f = unionSvg(bl.map((b) => b.d), C.fur, lw * 0.8);
      if (detail) bl.forEach((b, i) => { if (i % 2) return; f += `<path d="M${pt(b.mid(0.3, 0))}Q${pt(b.mid(0.6, 0))} ${pt(b.mid(0.85, 0))}" stroke="${C.lock}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`; });
      bl.forEach((b, i) => { if (i % 2 === 0 && R.rimN(b.pr[0] * Math.sign(b.bend || 1), b.pr[1] * Math.sign(b.bend || 1))) f += `<path d="M${pt(b.mid(0.66, 0))}L${pt(b.tip)}" stroke="${rimC}" stroke-width="${F(R.rw * 0.7)}" stroke-linecap="round" fill="none"/>`; });
      return f;
    };
    // ---- beard: 8-10 blades along 18 of jaw and throat, lengths 18, 27, 15, 30, 22, 16, 25, 19 (+21, 14), curved, pointed, in pairs
    const beardSvg = () => {
      const Ls = [18, 27, 15, 30, 22, 16, 25, 19, 21, 14], bl = [];
      for (let i = 0; i < 10; i++) { const x = lerp(20, 2, i / 9), y = skBot(x) + 0.8, z = (i % 2 ? 1 : -1) * (1.5 + hh(i + 90) * 2.5), r0 = hs([x, y, z]); const a = jit(i + 91, 14) * D + R.fwd * -10 * D * (1 - front); bl.push(blade(r0, [Math.sin(a), Math.cos(a)], Ls[i] * 0.72, 1.5 + hh(i + 92), (i % 2 ? 1 : -1) * (1 + hh(i + 93) * 1.5))); }
      let f = unionSvg(bl.map((b) => b.d), C.fur, lw * 0.75);
      bl.forEach((b, i) => { if (i % 2 === 0 && R.rimN(b.pr[0] * Math.sign(b.bend), b.pr[1] * Math.sign(b.bend))) f += `<path d="M${pt(b.mid(0.66, 0))}L${pt(b.tip)}" stroke="${rimC}" stroke-width="${F(R.rw * 0.6)}" stroke-linecap="round" fill="none"/>`; });
      return f;
    };
    // ---- eyes: a pit 6.5 x 3.5 slanted 20 deg (outer corner up), pointed inner corner, no upper outline; ONE dot 1.2 #ffd83a, halo r 2.5 at 0.25
    const eyesSvg = () => {
      let e = ""; const glow = st.eyeGlow ?? 1, look = st.look ?? 0, dots = [];
      for (const sgz of [1, -1]) {
        const E = [EYE[0], EYE[1], sgz * EYE[2]], nW = rotH(nrm3([0.55, 0.5, sgz * 0.67])), vis = nW[0] * cy - nW[2] * sy; if (vis < -0.2) continue;
        const sl = 20 * D, ax = nrm3([Math.cos(sl) * 0.25, Math.sin(sl), sgz * Math.cos(sl)]), ay = nrm3(v3.cross(nrm3([0.55, 0.5, sgz * 0.67]), ax));
        const P_ = (u, v) => hs(v3.add(E, v3.add(v3.mul(ax, u), v3.mul(ay, v))));
        const wsc = cl(0.6 + vis * 0.8, 0.6, 1);
        // director fix 2: a DEEP socket = a dark wedge (sharp inner corner, straight upper edge rising to the outer corner) inside a larger shade wedge
        const sock = [P_(-4.4 * wsc, -0.9), P_(4.6 * wsc, 2.3), P_(3.4 * wsc, -2.4), P_(-1.6 * wsc, -2.6)];
        const pit = [P_(-3.4 * wsc, -0.4), P_(3.4 * wsc, 1.5), P_(2.2 * wsc, -1.6), P_(-1.2 * wsc, -1.5)];
        e += `<path d="${dpoly(sock)}" fill="${mixc(C.skinS, C.pit, 0.5)}" opacity="${F(cl(0.4 + vis))}"/><path d="${dpoly(pit)}" fill="${C.pit}" stroke="${C.pit}" stroke-width="${F(lw * 0.6)}" stroke-linejoin="miter"/>`;
        const dc = P_(look * 1.1 * sgz, 0.1); dots.push({ dc, vis });
      }
      // far away: the two dots stay 24 px apart or more
      if (dots.length === 2) { const dx = dots[1].dc[0] - dots[0].dc[0], dy = dots[1].dc[1] - dots[0].dc[1], dd = Math.hypot(dx, dy) * k; if (dd < 24 && dd > 0.01) { const f = (24 - dd) / 2 / k, ux = dx / (dd / k), uy = dy / (dd / k); dots[0].dc = [dots[0].dc[0] - ux * f, dots[0].dc[1] - uy * f]; dots[1].dc = [dots[1].dc[0] + ux * f, dots[1].dc[1] + uy * f]; } }
      for (const { dc, vis } of dots) { const r = Math.max(0.6, 4 / k) * glow ** 0.3, hr = Math.max(2.5, 6 / k), gid = `kbh${UID++}`; e += `<radialGradient id="${gid}"><stop offset="0" stop-color="${C.eye}" stop-opacity="${F(cl(0.25 * glow * cl(vis * 3 + 0.6), 0, 0.6))}"/><stop offset="1" stop-color="${C.eye}" stop-opacity="0"/></radialGradient><circle cx="${F(dc[0])}" cy="${F(dc[1])}" r="${F(hr)}" fill="url(#${gid})"/><circle cx="${F(dc[0])}" cy="${F(dc[1])}" r="${F(r)}" fill="${C.eye}"/>`; }
      return e;
    };
    // steam: puffs of 3-5 round lobes from the nostril, gone in 1.4 s
    const steamSvg = () => {
      const steamK = st.steam ?? 1; if (steamK <= 0) return "";
      let g = ""; const nostr = hs([40.4, 1.4, 0]), fw = hs([42, 1.4, 0]), fwdS = n2([fw[0] - nostr[0], fw[1] - nostr[1]]);
      const ages = st.puffAge !== undefined ? [st.puffAge] : [((T + 0.4) % 2.6)];
      for (const age of ages) if (age >= 0 && age < 1.4) { const u = age / 1.4, nl = 3 + Math.floor(hh(3.3) * 3); for (let i = 0; i < nl; i++) { const c = [nostr[0] + fwdS[0] * (3 + 16 * u) * (0.6 + 0.2 * i) * 0.8 + jit(i + 40, 2) * (0.5 + u), nostr[1] + fwdS[1] * 2 * u - 12 * u * (0.5 + 0.15 * i) + jit(i + 50, 1.5)], r = (1.8 + 2.2 * u) * (0.8 + 0.2 * hh(i + 77)); g += `<circle cx="${F(c[0])}" cy="${F(c[1])}" r="${F(r)}" fill="${C.steam}" opacity="${F(0.6 * (1 - u * u) * steamK)}"/>`; } }
      return g;
    };
    // ---- assemble: far ear, (away: muzzle, tongue), beard, cranium, (toward: muzzle), horns far -> near, near ear, forelock, eyes, tongue, steam
    if (away) s += beardSvg() + tongueSvg() + muzzleSvg() + craniumSvg() + faceDetailSvg();
    else s += beardSvg() + muzzleSvg() + craniumSvg() + faceDetailSvg();
    s += hornSvg(hornOrder[0], true) + hornSvg(hornOrder[1], false);
    s += earSvg(earOrder[1]);
    s += forelockSvg();
    s += eyesSvg();
    if (tongueAt === "late") s += tongueSvg();
    s += steamSvg();
    return s;
  };

  if (headOnly) {
    const o = hs([20, 0, 0]);
    const svg = `<g transform="translate(${F(X0 - o[0] * k)},${F(Y0 - o[1] * k)}) scale(${F(k)})">${headSvg()}</g>`;
    if (Array.isArray(globalThis.__HEADLOG)) { const h0 = hs([0, 0, 0]); logHead({ owner: "krampus", head: h0, rot: 0, headH: 19, headW: 18, jaw: h0, neckTop: h0, neckBase: h0, k, view: Math.abs(sy) > 0.7 ? "side" : "front", hidden: true }); }
    return { svg, m: {} };
  }

  // ============================== BODY
  // fur volume (cm, along the trunk P -> S and past it): [u, rBack, rFront, halfWidth]; the hump is the big back radius at the shoulders
  const FURV = [[-0.16, 13, 13, 22], [0.08, 21, 19, 31], [0.38, 26, 21, 38], [0.66, 29, 19, 37], [0.92, 31, 15, 30], [1.08, 25, 10, 24], [1.2, 13, 6, 14]];
  const cc = (u) => v3.add(P, v3.mul(Tv, 80 * u));
  const flatK = lerp(0.62, 1, Math.sin(K.th * D));   // a low trunk carries a flatter mantle: the stalk hump stays at 62
  const furRing = (r, n = 22) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s2 = Math.sin(a), rr = (c >= 0 ? r[1] * flatK : r[2]), z = r[3] * s2; const p = v3.add(v3.add(cc(r[0]), v3.mul(Nn, rr * c)), [0, 0, z]); if (r[0] > 0.8) p[1] += 2 * (z / r[3]) * cl((r[0] - 0.8) / 0.3); return p; });
  const tierHull = (inf, u0, seed) => {
    const vol = [].concat(...FURV.filter((r) => r[0] >= u0 - 0.3).map((r) => furRing([Math.max(r[0], u0), r[1] * inf, r[2] * inf, r[3] * inf]))).map(pr);
    let H = chaikin(resampleClosed(hull2(vol), 4), 2); const c0 = cen2(H);
    return H.map((p, i) => { const d = n2([p[0] - c0[0], p[1] - c0[1]]), w = 1.8 * Math.sin(i * 0.33 + seed) + 1.1 * Math.sin(i * 0.87 + seed * 2); return [p[0] + d[0] * w, p[1] + d[1] * w]; });
  };
  const HULL = tierHull(1, -0.16, 1.3);
  const floorY = Math.min(...legs.map((l) => l.floor[1]));
  const hullC = cen2(HULL);
  // ---- the three tiers: each ONE filled shape; locks are blades in clumps of 3 (24 / 16 / 11), hanging world-down within 20 deg
  const tierDefs = [{ name: "hem", to: 0.5, f: 1.1, col: C.fur, seed: 300 }, { name: "mid", to: 0.6, f: 1.0, col: C.fur, seed: 200 }, { name: "mane", to: 0.75, f: 0.95, col: C.fur, seed: 100 }];
  const tiers = tierDefs.map((td, ti) => {
    const cut = ti === 0 ? 1e9 : -(td.to * hump + 16 * td.f);
    const poly = ti === 0 ? HULL : (() => { const q = clipAbove(tierHull(1 + 0.05 * ti, ti === 2 ? 0.45 : 0.1, 1.3 + ti * 2.1), cut); return q.length > 3 ? chaikin(resampleClosed(q, 3), 2) : q; })();
    if (poly.length < 3) return null;
    const c = cen2(poly), locks = [];
    let carry = 6 * hh(td.seed), clump = 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue;
      let nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; if (nx * ((a[0] + b[0]) / 2 - c[0]) + ny * ((a[1] + b[1]) / 2 - c[1]) < 0) { nx = -nx; ny = -ny; }
      let s = carry;
      while (s < L) {
        if (ny > -0.3) {
          const p = [a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L], cs = td.seed + clump * 7.3, lens = [24, 16, 11], order = [0, 1, 2].sort((q, r) => hh(cs + q) - hh(cs + r)), sideSplay = cl(nx * 0.75, -0.52, 0.52) * (ny < 0.5 ? 1 : 0.5), bendS = hh(cs + 5) > 0.5 ? 1 : -1;
          for (let j = 0; j < 3; j++) {
            const ln = lens[order[j]] * td.f * (0.88 + 0.24 * hh(cs + 11 + j)), along_ = (j - 1) * 3.4, rp = [p[0] + (b[0] - a[0]) / L * along_ - nx * 3.2, p[1] + (b[1] - a[1]) / L * along_ - ny * 3.2];
            const maxL = Math.max(6, (floorY + 3 + rp[1] * 1) * -1 > 0 ? 1e9 : 1e9), worldH = -rp[1], lenC = Math.min(ln, Math.max(6, worldH - floorY - 3));
            const ang = sideSplay * (0.7 + 0.3 * j / 2) + jit(cs + 17 + j, 0.08);
            locks.push({ ...blade(rp, [Math.sin(ang), Math.cos(ang)], lenC, 3.4 + 1.4 * hh(cs + 23 + j), bendS * lenC * (0.1 + 0.08 * hh(cs + 29 + j))), lit: R.rimN(nx, ny * 0.6) !== null && j !== 1 && (ti === 0 || Math.abs(nx) > 0.75), ord: locks.length });
            void maxL;
          }
          clump++;
        }
        s += 12 + 4 * hh(td.seed + clump * 3.1 + i);
      }
      carry = s - L;
    }
    return { td, poly, locks, ti, cut };
  }).filter(Boolean);
  const tierSvg = (tr) => {
    let s = "";
    // shade band #1f1029 4 high under this tier's hem (on the tier below)
    if (tr.ti > 0) s += `<g transform="translate(0,4)">${tr.locks.map((b) => `<path d="${b.d}" fill="${C.furS}"/>`).join("")}</g>`;
    s += unionSvg([dpoly(tr.poly)].concat(tr.locks.map((b) => b.d)), tr.td.col, lw);
    if (detail) tr.locks.forEach((b, i) => { if (i % 3 === 1) return; s += `<path d="M${pt(b.mid(0.3, 0))}Q${pt(b.mid(0.58, 0))} ${pt(b.mid(0.85, 0))}" stroke="${C.lock}" stroke-width="${F(Math.max(0.5, lw * 0.6))}" fill="none" stroke-linecap="round"/>`; });
    // rim: the tip third of every 2nd lock on the lit side
    let litN = 0; tr.locks.forEach((b) => { if (!b.lit || (litN++) % 2) return; const sg = b.bend >= 0 ? 1 : -1, e = (u) => b.mid(u, sg * b.w * 0.22 * (1 - u)); s += `<path d="M${pt(e(0.66))}Q${pt(e(0.85))} ${pt(b.tip)}" stroke="${rimC}" stroke-width="${F(R.rw)}" stroke-linecap="round" fill="none"/>`; });
    return s;
  };
  // rim dashes along the lit hump (8-14 long, gaps 6-10), never closed, never on the shadow side
  const humpDashes = () => {
    const top = tiers[tiers.length - 1]; if (!top) return ""; const poly = top.poly, c = cen2(poly); let s = "", acc = 0, on = true, seg = [], target = 10, i0 = 0;
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = (b[1] - a[1]) / (L || 1), ny = -(b[0] - a[0]) / (L || 1); if (nx * ((a[0] + b[0]) / 2 - c[0]) + ny * ((a[1] + b[1]) / 2 - c[1]) < 0) { nx = -nx; ny = -ny; }
      const lit = ny < -0.2 && (nx * R.key[0] + ny * R.key[1]) > 0.2;
      if (!lit) { if (seg.length > 1 && on) s += `<path d="M${seg.map(pt).join("L")}" stroke="${rimC}" stroke-width="${F(R.rw)}" stroke-linecap="round" fill="none"/>`; seg = []; acc = 0; on = true; target = 8 + 6 * hh(i + 3); continue; }
      if (on) { if (!seg.length) seg.push(a); seg.push(b); }
      acc += L; if (acc >= target) { if (on && seg.length > 1) s += `<path d="M${seg.map(pt).join("L")}" stroke="${rimC}" stroke-width="${F(R.rw)}" stroke-linecap="round" fill="none"/>`; seg = []; on = !on; acc = 0; target = on ? 8 + 6 * hh(i + 7) : 6 + 4 * hh(i + 9); i0 = i; }
    }
    void i0;
    if (seg.length > 1 && on) s += `<path d="M${seg.map(pt).join("L")}" stroke="${rimC}" stroke-width="${F(R.rw)}" stroke-linecap="round" fill="none"/>`;
    return s;
  };
  // ---- rib windows (flanks, 38 x 26, 7 rib bars) + chest ribs (front, 4 per side)
  const furR = (u) => { let a = FURV[0], b = FURV[1]; for (let i = 0; i < FURV.length - 1; i++) if (u <= FURV[i + 1][0]) { a = FURV[i]; b = FURV[i + 1]; break; } const q = cl((u - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], q), lerp(a[2], b[2], q), lerp(a[3], b[3], q)]; };
  const flank = (u, ph, sgz, sh = 0.97) => { const r = furR(u), a = ph * D, c = Math.cos(a), s2 = Math.sin(a); return v3.add(v3.add(cc(u), v3.mul(Nn, (c >= 0 ? r[0] * flatK : r[1]) * c * sh)), [0, 0, sgz * r[2] * Math.abs(s2) * sh]); };
  const ribsSvg = () => {
    let s = "";
    for (const sgz of [1, -1]) {
      const vis = -sgz * sy; if (vis < 0.2) continue;
      const u0 = 0.3, u1 = 0.78, ph0 = 70, ph1 = 118, N = 6, P_ = (u, ph) => pr(flank(u, ph, sgz));
      const win = []; for (let i = 0; i <= N; i++) win.push(P_(u0, lerp(ph0, ph1, i / N))); for (let i = 0; i <= N; i++) win.push(P_(lerp(u0, u1, i / N), ph1)); for (let i = N; i >= 0; i--) win.push(P_(u1, lerp(ph0, ph1, i / N))); for (let i = N; i >= 0; i--) win.push(P_(lerp(u0, u1, i / N), ph0));
      s += `<g opacity="${F(cl((vis - 0.15) / 0.3))}"><path d="${smoothD(win, true, 0.3)}" fill="${C.ribGap}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" stroke-linejoin="round"/>`;
      for (let b = 0; b < 7; b++) { const uc = lerp(u0 + 0.04, u1 - 0.04, b / 6), L1 = [], L2 = []; for (let i = 0; i <= 5; i++) { const ph = lerp(ph0 + 3, ph1 - 3, i / 5), uu = uc - 0.06 * (i / 5 - 0.5), w = lerp(1.6, 0.9, i / 5) / 80; L1.push(P_(uu - w, ph)); L2.push(P_(uu + w, ph)); } s += `<path d="${smoothD(L1.concat(L2.reverse()), true, 0.3)}" fill="${C.skin}" stroke="${INK}" stroke-width="${F(lw * 0.45)}" stroke-linejoin="round"/>`; }
      s += `</g>`;
    }
    const fr = cl((cy - 0.25) / 0.4) * (1 - Math.abs(sy) * 0.5);
    if (fr > 0.02) {
      const P_ = (u, z) => { const r = furR(u); return pr(v3.add(v3.add(cc(u), v3.mul(Nn, -r[1] * 0.96)), [0, 0, z])); };
      const win = [P_(0.42, -11), P_(0.62, -13), P_(0.84, -11), P_(0.9, 0), P_(0.84, 11), P_(0.62, 13), P_(0.42, 11), P_(0.36, 0)];
      s += `<g opacity="${F(fr)}"><path d="${smoothD(win, true, 0.4)}" fill="${C.ribGap}" stroke="${INK}" stroke-width="${F(lw * 0.8)}"/>`;
      for (const sgz of [1, -1]) for (let i = 0; i < 4; i++) { const u = 0.8 - i * 0.1, a = P_(u, sgz * 1.6), b = P_(u - 0.05, sgz * 11.5), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.2]; s += `<path d="M${pt(a)}Q${pt(m)} ${pt(b)}" stroke="${C.skin}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
      s += `</g>`;
    }
    return s;
  };
  const knobsSvg = () => { if (!detail || Math.abs(sy) < 0.35) return ""; let s = ""; for (let i = 0; i < 7; i++) { const u = lerp(1.1, 0.62, i / 6), p = pr(flank(u, 0, 1, 0.94)); s += `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="1.25" fill="${C.knob}" stroke="${INK}" stroke-width="${F(lw * 0.6)}"/>`; } return s; };

  // ---- basket (Kraxe): on the BACK, axis 25 deg back (+ half the trunk's lean), the hump hides its lower part from the front
  const basketGeo = () => {
    const tilt = (25 + 0.35 * (90 - K.th)) * D, A = [-Math.sin(tilt), Math.cos(tilt), 0], e1 = [Math.cos(tilt), Math.sin(tilt), 0];
    const Fp = flank(0.55, 0, 1, 0.78), Rc = v3.add(Fp, v3.mul(A, 55));
    return { A, e1, Fp, Rc, tilt };
  };
  const BG = basketGeo();
  const basketSvgFn = (geo, lwB, det, prj, depF, viewC) => {
    const { A, e1, Fp } = geo, rx = (v) => lerp(14, 20, v) * BULGE(v), rz = (v) => lerp(19, 26, v) * BULGE(v);
    const surf = (ph, v) => v3.add(v3.add(v3.add(Fp, v3.mul(A, 55 * v)), v3.mul(e1, rx(v) * Math.cos(ph))), [0, 0, rz(v) * Math.sin(ph)]);
    const facing = (ph, v = 0.5) => { const nn = v3.add(v3.mul(e1, Math.cos(ph) / rx(v)), [0, 0, Math.sin(ph) / rz(v)]); return depF(nn) - depF([0, 0, 0]); };
    const E = rimEllipse(surf, prj, depF, A);
    const silh = hull2([].concat(...[0, 0.25, 0.5, 0.75].map((v) => Array.from({ length: 32 }, (_, i) => prj(surf(i / 32 * TAU, v)))), E.pts));
    let s = `<path d="${smoothD(silh, true, 0.3)}" fill="${C.gap}" stroke="${INK}" stroke-width="${F(2 * lwB)}" stroke-linejoin="round"/>`;
    s += withiesSvg(surf, prj, facing, det, lwB * 0.6);
    s += rimSvg(E, lwB, { withies: st.withies, ice: st.ice });
    // rim light on the basket's lit outline, in dashes
    for (let i = 0; i < silh.length; i++) { const a = silh[i], b = silh[(i + 1) % silh.length], c2 = cen2(silh); let nx = b[1] - a[1], ny = -(b[0] - a[0]); if (nx * ((a[0] + b[0]) / 2 - c2[0]) + ny * ((a[1] + b[1]) / 2 - c2[1]) < 0) { nx = -nx; ny = -ny; } if (i % 2 === 0 && R.rimN(nx, ny)) s += `<path d="M${pt(a)}L${pt(b)}" stroke="${rimC}" stroke-width="${F(R.rw)}" stroke-linecap="round" fill="none"/>`; }
    // bells (3 round on 4 cm thongs at the rear lower corner) + the mitten beside them: back view = bells centre-left, mitten right; profile = near side
    const wS = Math.abs(viewC.sy), nearSg = viewC.sy !== 0 ? -Math.sign(viewC.sy) : 1, rear = v3.sub(Fp, v3.mul(e1, rx(0.2)));
    const bm = [];
    for (let i = 0; i < 3; i++) { const bk = v3.add(v3.add(Fp, v3.add(v3.mul(e1, -rx(0.55) - 1.5), v3.mul(A, 30))), [0, 0, [12, 3.4, -5.2][i]]), sd = v3.add(v3.add(Fp, v3.add(v3.mul(e1, -rx(0.55) + 3 + 8.6 * i), v3.mul(A, 30 - 2 * i))), [0, 0, nearSg * (rz(0.55) + 1)]); bm.push({ p: prj(v3.add(v3.mul(bk, 1 - wS), v3.mul(sd, wS))), kind: "bell" }); }
    { const bk = v3.add(v3.add(Fp, v3.add(v3.mul(e1, -rx(0.6) - 1.5), v3.mul(A, 36))), [0, 0, -15]), sd = v3.add(v3.add(Fp, v3.add(v3.mul(e1, -rx(0.6) + 13), v3.mul(A, 40))), [0, 0, nearSg * (rz(0.7) + 1.2)]); bm.push({ p: prj(v3.add(v3.mul(bk, 1 - wS), v3.mul(sd, wS))), kind: "mitten" }); }
    const backVis = depF(v3.mul(e1, -1)) - depF([0, 0, 0]) > -0.5 || wS > 0.3;
    let bells = "";
    if (backVis && st.bells !== 0) { bells += `<path d="M${pt(bm[0].p)}L${pt(bm[2].p)}" stroke="${C.strap}" stroke-width="1.3" stroke-linecap="round"/>`; for (const b of bm) bells += b.kind === "bell" ? bellCm(b.p[0], b.p[1], lwB, det) : (st.mitten !== 0 ? mittenCm(b.p[0], b.p[1] - 5.5, lwB, 0) : ""); }
    return { s: `<g stroke-linejoin="round">${s}</g>`, bells, surf, rx, rz, facing };
  };
  const BK = st.basket === 0 ? null : basketSvgFn(BG, lw, detail, pr, dep, { sy, cy });
  const strapsSvg = () => {
    // director fix 3 (3 Dec): TWO leather straps 4 wide, each from the basket's upper front edge over its shoulder and down the chest side to under
    // the arm; a strap is drawn only where the surface under it faces us (front and back views show both, a side view the near one)
    if (!BK) return ""; let s = "";
    const cr = (p0, p1, p2, p3, u) => [0, 1, 2].map((i) => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u * u * u));
    for (const sgz of [1, -1]) {
      const bph = sgz > 0 ? 0.9 : TAU - 0.9, P0 = BK.surf(bph, 0.8), bc = BK.surf(0, 0.8), n0 = v3.sub(P0, v3.add(bc, v3.mul(v3.sub(BK.surf(Math.PI, 0.8), bc), 0.5)));
      const ctl = [[P0, n0], ...[[0.99, 30, 1.08], [0.93, 100, 1.06], [0.8, 160, 1.04]].map(([u, ph, sh]) => { const p = flank(u, ph, sgz, sh); return [p, v3.sub(p, cc(u))]; })];
      const C4 = [ctl[0], ...ctl, ctl[3]]; const runs = []; let run = [];
      for (let g = 1; g < 4; g++) for (let q = 0; q <= 6; q++) {
        if (q === 0 && g > 1) continue; const u = q / 6, p = cr(C4[g - 1][0], C4[g][0], C4[g + 1][0], C4[g + 2][0], u), nn = v3.add(v3.mul(C4[g][1], 1 - u), v3.mul(C4[g + 1][1], u));
        if (dep(nrm3(nn)) > -0.12) run.push(pr(p)); else { if (run.length > 1) runs.push(run); run = []; }
      }
      if (run.length > 1) runs.push(run);
      for (const r of runs) { const d = `M${r.map(pt).join("L")}`; s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${F(4 + 2 * lw)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${C.strap}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`; if (detail) s += `<path d="${d}" fill="none" stroke="${mixc(C.strap, "#000000", 0.35)}" stroke-width="0.5" stroke-dasharray="1.5 2.5"/>`; }
    }
    return s;
  };

  // ---- collar (fixed at the neck base: it never turns) + clasp + throat ring 12 to one side + chain
  const collar = (() => {
    if (st.collar === 0) return { s: "", ringW: null, depth: 0 };
    const axis = nrm3(v3.sub(nape0, NB)), ctr = v3.add(NB, v3.mul(v3.sub(nape0, NB), 0.32)), Zh = [0, 0, 1], e3 = nrm3(v3.sub([1, 0, 0], v3.mul(axis, axis[0]))), e3b = nrm3(v3.cross(axis, Zh)).map((v) => v);
    void e3b;
    const RZ = 11.5, RX = 10;
    const rp = (ph, v) => v3.add(v3.add(v3.add(ctr, v3.mul(axis, (v - 0.5) * 8)), v3.mul(e3, Math.cos(ph) * RX)), v3.mul(Zh, Math.sin(ph) * RZ));
    const fac = (ph) => { const n_ = v3.add(v3.mul(e3, Math.cos(ph)), v3.mul(Zh, Math.sin(ph))); return n_[0] * cy - n_[2] * sy; };
    // clasp: front of the throat, turned 55 deg toward the near side (or screen-right from the front): in front views it sits 12 off the head's centre line
    const nearSide = Math.abs(sy) > 0.05 ? -Math.sign(sy) : 1, phC = nearSide * 58 * D;
    let s = ""; const nQ = 28, quads = [];
    for (let i = 0; i < nQ; i++) { const a0 = i / nQ * TAU, a1 = (i + 1) / nQ * TAU; quads.push({ i, a0, a1, f: fac((a0 + a1) / 2) }); }
    quads.sort((a, b) => a.f - b.f).forEach((q) => {
      const poly = [pr(rp(q.a0, 0)), pr(rp(q.a1, 0)), pr(rp(q.a1, 1)), pr(rp(q.a0, 1))];
      const col = q.f > 0 ? mixc(C.collar, C.collarS, 0.15 + 0.55 * (1 - q.f)) : mixc(C.collarS, "#1a1020", 0.35);
      s += `<path d="${dpoly(poly)}" fill="${col}" stroke="${col}" stroke-width="0.3" stroke-linejoin="round"/>`;
      if (q.f > 0.1 && detail && q.i % 3 === 1) { const p = pr(rp((q.a0 + q.a1) / 2, 0.5 + jit(q.i, 0.12))), r = (1.5 + hh(q.i * 5) * 1) * Math.min(1, 0.45 + q.f); s += `<path d="M${F(p[0] - r)},${F(p[1] - r * 0.8)}L${F(p[0] + r)},${F(p[1] + r * 0.8)}M${F(p[0] + r)},${F(p[1] - r * 0.8)}L${F(p[0] - r)},${F(p[1] + r * 0.8)}M${F(p[0])},${F(p[1] - r)}L${F(p[0])},${F(p[1] + r)}" stroke="${q.f > 0.55 ? C.starL : C.starS}" stroke-width="0.9" stroke-linecap="round"/>`; }
    });
    // outline of the band's visible faces: top and bottom edge lines
    for (const v of [0, 1]) { let seg = []; for (let i = 0; i <= nQ; i++) { const ph = i / nQ * TAU; if (fac(ph) > -0.05) seg.push(pr(rp(ph, v))); else { if (seg.length > 1) s += `<path d="M${seg.map(pt).join("L")}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" fill="none"/>`; seg = []; } } if (seg.length > 1) s += `<path d="M${seg.map(pt).join("L")}" stroke="${INK}" stroke-width="${F(lw * 0.8)}" fill="none"/>`; }
    const fcl = fac(phC), pc = pr(rp(phC, 0.5));
    let ringW = v3.add(rp(phC, 0.5), [0, -9.5, 0]); void ringW;
    if (fcl > -0.25) {
      const t1 = pr(rp(phC + 0.25, 0.5)), t0 = pr(rp(phC - 0.25, 0.5)), ang = Math.atan2(t1[1] - t0[1], t1[0] - t0[0]) / D, nW = Math.max(0.35, Math.sqrt(Math.abs(fcl)));
      s += `<g transform="translate(${F(pc[0])},${F(pc[1])}) rotate(${F(ang)})">`;
      for (const sg of [-1, 1]) s += `<g transform="translate(${F(sg * 3.4 * nW)},0)"><rect x="${F(-3 * nW)}" y="-3.5" width="${F(6 * nW)}" height="7" rx="0.8" fill="${C.clasp}" stroke="${INK}" stroke-width="${F(lw * 0.9)}"/>${detail ? `<circle cx="0" cy="-1.7" r="0.55" fill="${INK}"/><circle cx="0" cy="1.7" r="0.55" fill="${INK}"/>` : ""}</g>`;
      s += `<rect x="${F(-1.1 * nW)}" y="-4.2" width="${F(2.2 * nW)}" height="8.4" rx="1" fill="${C.collarS}" stroke="${INK}" stroke-width="${F(lw * 0.8)}"/>`;
      s += `</g>`;
    }
    const ringC = [pc[0], pc[1] + 9.6];
    const ringS = fcl > -0.25 ? `<path d="M${F(ringC[0] - 6.5)},${F(ringC[1])}A6.5,6.5 0 1 0 ${F(ringC[0] + 6.5)},${F(ringC[1])}A6.5,6.5 0 1 0 ${F(ringC[0] - 6.5)},${F(ringC[1])}ZM${F(ringC[0] - 4.5)},${F(ringC[1])}A4.5,4.5 0 1 1 ${F(ringC[0] + 4.5)},${F(ringC[1])}A4.5,4.5 0 1 1 ${F(ringC[0] - 4.5)},${F(ringC[1])}Z" fill="${C.chain}" fill-rule="evenodd"/><circle cx="${F(ringC[0])}" cy="${F(ringC[1])}" r="6.5" fill="none" stroke="${INK}" stroke-width="${F(Math.max(0.5, lw * 0.6))}"/>${detail ? `<path d="M${F(ringC[0] - 4.6)},${F(ringC[1] - 4)}A6,6 0 0 1 ${F(ringC[0] + 3.4)},${F(ringC[1] - 4.8)}" fill="none" stroke="${C.chainHi}" stroke-width="0.8" stroke-linecap="round"/>` : ""}` : "";
    const ringWorld = v3.add(rp(phC, 0.5), [0, -16.1, 0]);
    return { s, ringS, ringW: ringWorld, ringBot: [ringC[0], ringC[1] + 6.5], depth: dep(rp(phC, 0.5)), ctr };
  })();
  // chain path: from the throat ring 4-6 links plumb, then back under the body and on the floor in an S between the hooves (or across to chainTo)
  const chainParts = (() => {
    if (st.chain === 0 || !collar.ringW) return { plumb: "", back: "", front: "" };
    const ring = collar.ringW, len = st.chainLen ?? 320;
    let pts3;
    if (st.chainPts) pts3 = st.chainPts.map((p) => p.slice());
    else if (st.chainVia) pts3 = [ring, ...st.chainVia(ring)];
    else {
      pts3 = [ring];
      const drop = Math.min(ring[1] - floorY - 1, 5 * 7.2), mid = [ring[0], ring[1] - drop, ring[2]];
      pts3.push(mid);
      if (st.chainTo) {
        const to = st.chainTo, gy = floorY + 1.5, hang = ring[1] - gy;
        if (hang > drop + 2) pts3.push([ring[0] + 1, gy + 2, ring[2]]);
        const N = 14, s0 = pts3[pts3.length - 1]; for (let i = 1; i <= N; i++) { const u = i / N; pts3.push([lerp(s0[0], to[0], u) + 6 * Math.sin(u * Math.PI * 2) * (1 - u), gy, lerp(s0[2], to[1], u) + 7 * Math.sin(u * Math.PI * 1.6)]); }
      } else {
        // into the fur, then down the inner side of the near leg (hidden behind it from the front), then back on the floor
        const gy = floorY + 1.5, zs = (ring[2] >= 0 ? 1 : -1) * 15, legX = legs.reduce((a, l) => a + l.knee[0], 0) / 2 - 3;
        pts3.push([lerp(mid[0], legX, 0.5), Math.max(gy + 10, Math.min(mid[1] - 8, P[1] - 4)), zs * 0.8], [legX, Math.max(gy + 6, P[1] * 0.45), zs], [legX - 6, gy, zs]);
        let used = 0; for (let i = 1; i < pts3.length; i++) used += v3.len(v3.sub(pts3[i], pts3[i - 1]));
        const rem = Math.max(30, len - used), N = 18, s0 = pts3[pts3.length - 1];
        for (let i = 1; i <= N; i++) { const u = i / N; pts3.push([s0[0] - rem * 0.92 * u, gy, s0[2] + 11 * Math.sin(u * TAU * 0.9)]); }
      }
    }
    // screen, split: the plumb part (with the collar), the rest by depth against the hooves
    const ps = pts3.map(pr), dps = pts3.map(dep), hoofDep = Math.max(...legs.map((l) => dep(l.floor)));
    const nPl = st.chainVia || st.chainPts ? 2 : 2;
    const plumb = linksCm(ps.slice(0, nPl), { lw: Math.max(0.5, lw * 0.5), detail, endRing: 0 });
    // the rest as one polyline, split into runs behind / in front of the hooves
    const rest = ps.slice(nPl - 1), rd = dps.slice(nPl - 1), restY = pts3.slice(nPl - 1).map((p) => p[1]), ground = pts3.slice(nPl - 1).map((p) => (p[1] - floorY) < 3 ? 1 : 0);
    let back = "", frontS = "";
    // walk the links along the whole rest path, assigning each link by its depth
    const cum = cumLen(rest), tot = cum[cum.length - 1];
    const runs = []; let cur = null;
    for (let d = 0; d <= tot; d += 7.2) { let j = 1; while (j < rest.length - 1 && cum[j] < d) j++; const u = cl((d - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1])), dd = lerp(rd[j - 1], rd[j], u), gnd = lerp(restY[j - 1], restY[j], u) - floorY < 4, fr = (dd > hoofDep + 4 && (gnd || st.chainTo)) || st.chainFront === 1; if (!cur || cur.fr !== fr) { cur = { fr, d0: d }; runs.push(cur); } cur.d1 = d; }
    const sub = (d0, d1) => { const out = []; for (let d = d0; d <= d1 + 0.01; d += 1.8) out.push(along(rest, cum, Math.min(d, tot)).p); return out; };
    runs.forEach((r, i) => { const last = i === runs.length - 1, seg = sub(r.d0, last ? tot : r.d1 + 7.2); if (seg.length < 2) return; const g = linksCm(seg, { lw: Math.max(0.5, lw * 0.5), detail, endRing: last && st.chainRing !== 0 ? 1 : 0, ground: ground[ground.length - 1] ? 0.7 : 0, phase: Math.round(r.d0 / 7.2) }); if (r.fr) frontS += g; else back += g; });
    return { plumb, back, front: frontS };
  })();

  // ---- limbs: ONE closed curved outline per whole limb; one shade crescent (35 %) on the side away from the light; sinew + crease lines
  const shadeSide = (rb, spine, frac, sideL) => { const E = sideL ? rb.L : rb.R, M = spine.map((p, i) => { const e = E[i], s = i / (spine.length - 1), f = frac * Math.sin(Math.PI * cl(s * 1.15)); return [lerp(e[0], p[0], f * 2), lerp(e[1], p[1], f * 2)]; }); return smoothD(E.concat(M.slice().reverse()), true, 0.3); };
  const litLeft = (spine) => { const a = spine[0], b = spine[spine.length - 1], d = n2([b[0] - a[0], b[1] - a[1]]); return (d[1] * R.key[0] - d[0] * R.key[1]) > 0; };
  const rimEdge = (E, from, to) => { let s = ""; for (let i = Math.floor(from * (E.length - 1)); i < Math.floor(to * (E.length - 1)); i++) s += (i === Math.floor(from * (E.length - 1)) ? "M" : "L") + pt(E[i]); return s ? `<path d="${s}" stroke="${rimC}" stroke-width="${F(R.rw * 0.7)}" stroke-linecap="round" fill="none"/>` : ""; };
  const armSvgs = arms.map((A_) => {
    const sh = pr(A_.sh), el = pr(A_.el), wr = pr(A_.wr), sp = bentSpine([sh, el, wr], 30, 0.3), se = sp.js[1];
    const mid = [(sh[0] + wr[0]) / 2, (sh[1] + wr[1]) / 2], outV = [el[0] - mid[0], el[1] - mid[1]];
    const dA = n2([wr[0] - sh[0], wr[1] - sh[1]]), nl = [dA[1], -dA[0]];
    let outL = (outV[0] * nl[0] + outV[1] * nl[1]) >= 0;
    if (Math.hypot(outV[0], outV[1]) < 2) { const pe = pr(v3.add(A_.el, [-1, 0, 0])); outL = ((pe[0] - el[0]) * nl[0] + (pe[1] - el[1]) * nl[1]) >= 0; }
    const base = pw([[0, 10.5], [se * 0.82, 7], [se, 6], [se + (1 - se) * 0.25, 9], [0.94, 5], [1, 5]]);
    const elb = (s) => 2.5 * bump(s, se, 0.035), knob = (s) => 1 * bump(s, 0.965, 0.03);
    const wL = (s) => base(s) / 2 + (outL ? elb(s) : knob(s)), wR = (s) => base(s) / 2 + (outL ? knob(s) : elb(s));
    const rb = ribbonPts(sp.pts, wL, wR, false, false);
    const lL = litLeft(sp.pts);
    // hand frame
    const hp = (A_.side > 0 ? st.handL : st.handR) ?? st.handPose ?? (K.wy < 12 ? "plant" : (st.climb || 0) > 0.5 ? "rail" : "hang");
    const fore = nrm3(v3.sub(A_.wr, A_.el));
    let f, nm;
    if (hp === "plant") { f = nrm3([1, 0, A_.side * 0.25]); nm = [0, 1, 0]; }
    else if (hp === "rail" || hp === "lever") { f = nrm3([0.15, -0.35, 1]); nm = [0, 1, 0]; nm = nrm3(v3.sub(nm, v3.mul(f, v3.dot(nm, f)))); }
    else if (hp === "reach") { f = fore; nm = nrm3(v3.sub([0, 1, 0], v3.mul(fore, fore[1]))); }
    else { f = nrm3(v3.add(fore, [0.25, 0, 0])); const out = [0, 0, A_.side]; nm = nrm3(v3.sub(out, v3.mul(f, v3.dot(out, f)))); }
    const a = nrm3(v3.cross(nm, f)), aT = v3.mul(a, hp === "rail" || hp === "lever" ? -1 : (A_.side > 0 ? 1 : -1));
    const curl = { hang: 0.35, plant: 0.55, rail: 1.25, lever: 1.1, reach: 0.05 }[hp] ?? 0.3;
    const draw = () => {
      let s = "";
      if (hp === "plant") { const c = pr([A_.wr[0] + 12, Math.min(...legs.map((l) => l.floor[1])), A_.wr[2]]); s += `<ellipse cx="${F(c[0])}" cy="${F(c[1] + 0.5)}" rx="12" ry="3.6" fill="#000000" opacity="0.35"/>`; }
      s += `<path d="${smoothD(rb.poly, true, 0.35)}" fill="${C.skin}" stroke="${INK}" stroke-width="${F(lw * 1.1)}" stroke-linejoin="round"/>`;
      s += `<path d="${shadeSide(rb, sp.pts, 0.35 / 2, !lL)}" fill="${C.skinS}"/>`;
      if (detail) {
        // 2 sinew lines on the forearm, a crease on the inner elbow
        for (const [off, a0, a1] of [[-0.18, 0.2, 0.85], [0.14, 0.3, 0.75]]) { const P_ = (s) => { const i = Math.round(s * (sp.pts.length - 1)), q = sp.pts[i], e = (off < 0 ? rb.L : rb.R)[i]; return [lerp(q[0], e[0], Math.abs(off) * 2.4), lerp(q[1], e[1], Math.abs(off) * 2.4)]; }; const s0 = se + (1 - se) * a0, s1 = se + (1 - se) * a1; s += `<path d="M${pt(P_(s0))}Q${pt(P_((s0 + s1) / 2))} ${pt(P_(s1))}" stroke="${C.crack}" stroke-width="0.6" fill="none" stroke-linecap="round" opacity="0.8"/>`; }
        const i = Math.round(se * (sp.pts.length - 1)), q = sp.pts[i], e = (outL ? rb.R : rb.L)[i]; s += `<path d="M${pt([lerp(q[0], e[0], 0.2), lerp(q[1], e[1], 0.2)])}L${pt([lerp(q[0], e[0], 0.85), lerp(q[1], e[1], 0.85)])}" stroke="${C.crack}" stroke-width="0.7" stroke-linecap="round"/>`;
      }
      s += rimEdge(lL ? rb.L : rb.R, 0.6, 0.85);
      s += handDraw(A_.wr, f, aT, nm, pr, R, lw, { curl });
      return s;
    };
    const handOnly = () => handDraw(A_.wr, f, aT, nm, pr, R, lw, { curl });
    // the root hides under a clump of mid-tier locks
    const rootCover = () => { const bl = []; for (let i = 0; i < 4; i++) { const r0 = [sh[0] + (i - 1.5) * 3, sh[1] - 4 + Math.abs(i - 1.5)], ln = [20, 14, 18, 11][i]; bl.push(blade(r0, n2([jit(i + 880, 0.12), 1]), ln, 4.4, (i % 2 ? 1 : -1) * ln * 0.12)); } let s = unionSvg(bl.map((b) => b.d), C.fur, lw); bl.forEach((b, i) => { if (i % 2 === 0) s += `<path d="M${pt(b.mid(0.3, 0))}Q${pt(b.mid(0.6, 0))} ${pt(b.mid(0.85, 0))}" stroke="${C.lock}" stroke-width="0.6" fill="none"/>`; if (i % 2 === 0 && R.rimN(b.pr[0] * Math.sign(b.bend), b.pr[1] * Math.sign(b.bend))) s += `<path d="M${pt(b.mid(0.66, 0))}L${pt(b.tip)}" stroke="${rimC}" stroke-width="${F(R.rw * 0.8)}" fill="none" stroke-linecap="round"/>`; }); return s; };
    let entry = null;
    if (Array.isArray(globalThis.__ARMLOG)) entry = logArm({ owner: "krampus." + (A_.side > 0 ? "L" : "R"), shoulder: sh, elbow: el, wrist: wr, k, headH: 19, headW: 18, handLen: 32, sleeveW: 10.5, cuff: wr, glove: wr, midX: pr(S)[0], side: Math.abs(sy) > 0.7, holding: hp === "rail" || hp === "lever", fore: 1 });
    return { A_, draw, rootCover, handOnly, entry, depth: dep(A_.sh) };
  });
  const legSvgs = legs.map((L) => {
    const kn = pr(L.knee), hk = pr(L.hock), ft = pr(L.fet), hp_ = pr(L.hip);
    const sp = bentSpine([kn, hk, ft], 26, 0.22), sh_ = sp.js[1];
    const mid = [(kn[0] + ft[0]) / 2, (kn[1] + ft[1]) / 2], outV = [hk[0] - mid[0], hk[1] - mid[1]], dA = n2([ft[0] - kn[0], ft[1] - kn[1]]), nl = [dA[1], -dA[0]];
    let backL = (outV[0] * nl[0] + outV[1] * nl[1]) >= 0;
    if (Math.hypot(outV[0], outV[1]) < 1.5) backL = (-R.fwd * nl[0]) >= 0;
    const base = pw([[0, 11], [sh_ * 0.9, 5.5], [sh_, 5.2], [sh_ + 0.05, 5], [0.9, 4.5], [1, 5.6]]);
    const hockB = (s) => 4 * bump(s, sh_, 0.045), fetK = (s) => 1 * bump(s, 0.98, 0.04);
    const wL = (s) => base(s) / 2 + (backL ? hockB(s) : 0) + fetK(s), wR = (s) => base(s) / 2 + (backL ? 0 : hockB(s)) + fetK(s);
    const rb = ribbonPts(sp.pts, wL, wR, false, false), lL = litLeft(sp.pts);
    const thigh = () => {
      // haunch: a fur wedge from the hip to the knee (crouch: 24 thick, up and out) with skirt blades hanging under it
      const a = hp_, b = kn, wd = K.kn ? 24 : 18, dd = n2([b[0] - a[0], b[1] - a[1]]), nn = [dd[1], -dd[0]];
      const poly = [[a[0] + nn[0] * wd * 0.55, a[1] + nn[1] * wd * 0.55], [b[0] + nn[0] * wd * 0.4, b[1] + nn[1] * wd * 0.4], [b[0] + dd[0] * 4, b[1] + dd[1] * 4], [b[0] - nn[0] * wd * 0.4, b[1] - nn[1] * wd * 0.4], [a[0] - nn[0] * wd * 0.55, a[1] - nn[1] * wd * 0.55]];
      const bl = []; for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, rp = [lerp(a[0], b[0], u) + nn[0] * wd * 0.2 * (i % 2 ? 1 : -1), lerp(a[1], b[1], u) + nn[1] * wd * 0.2 * (i % 2 ? 1 : -1) + wd * 0.25], ln = (K.kn ? 16 : 25) + 10 * hh(i + 700 + L.side * 3); bl.push(blade(rp, n2([jit(i + 710, 0.15) - R.fwd * 0.1 * (K.kn ? 0 : 1), 1]), ln, 4.2, (i % 2 ? 1 : -1) * ln * 0.12)); }
      let s = unionSvg([smoothD(poly, true, 0.4)].concat(bl.map((q) => q.d)), C.fur, lw);
      if (detail) bl.forEach((q, i) => { if (i % 2 === 0) s += `<path d="M${pt(q.mid(0.3, 0))}Q${pt(q.mid(0.6, 0))} ${pt(q.mid(0.85, 0))}" stroke="${C.lock}" stroke-width="0.6" fill="none"/>`; });
      bl.forEach((q, i) => { if (i % 2 === 0 && R.rimN(q.pr[0] * Math.sign(q.bend), q.pr[1] * Math.sign(q.bend))) s += `<path d="M${pt(q.mid(0.66, 0))}L${pt(q.tip)}" stroke="${rimC}" stroke-width="${F(R.rw * 0.8)}" fill="none" stroke-linecap="round"/>`; });
      return s;
    };
    const draw = () => {
      let s = `<path d="${smoothD(rb.poly, true, 0.35)}" fill="${C.skin}" stroke="${INK}" stroke-width="${F(lw * 1.1)}" stroke-linejoin="round"/>`;
      s += `<path d="${shadeSide(rb, sp.pts, 0.35 / 2, !lL)}" fill="${C.skinS}"/>`;
      if (detail) { const i = Math.round(sh_ * (sp.pts.length - 1)), q = sp.pts[i], e = (backL ? rb.R : rb.L)[i]; s += `<path d="M${pt([lerp(q[0], e[0], 0.2), lerp(q[1], e[1], 0.2)])}L${pt([lerp(q[0], e[0], 0.85), lerp(q[1], e[1], 0.85)])}" stroke="${C.crack}" stroke-width="0.7" stroke-linecap="round"/>`; }
      s += rimEdge(lL ? rb.L : rb.R, 0.12, 0.42);
      // hock tuft: 3 blades 8-12 long off the hock point, toward the back
      const hi = Math.round(sh_ * (sp.pts.length - 1)), hpnt = (backL ? rb.L : rb.R)[hi], bdir = n2([hpnt[0] - sp.pts[hi][0], hpnt[1] - sp.pts[hi][1]]);
      const tb = []; for (let i = 0; i < 3; i++) { const d = n2([bdir[0] * 0.55 + jit(i + 800, 0.1), 0.85 + i * 0.12]); tb.push(blade([hpnt[0] - bdir[0] * 1.2, hpnt[1] - 2 + i * 1.8], d, 8 + 2 * i + hh(i + 810), 2.8, Math.sign(bdir[0] || 1) * 1.5)); }
      s += unionSvg(tb.map((b) => b.d), C.fur, lw * 0.9);
      // hoof (two toes, cleft 1.2 shows from the front and 3/4) + fetlock cuff of 5 blades 8 high over it
      s += hoofCm(L.floor, pr, dep, lw, L.spread ?? (st.toeSpread ?? 0), R);
      const f0 = ft, cuffDir = n2([ft[0] - hk[0], ft[1] - hk[1]]), cn = [cuffDir[1], -cuffDir[0]], cb = [];
      for (let i = 0; i < 5; i++) { const off = (i - 2) * 2.1, rp = [f0[0] + cn[0] * off - cuffDir[0] * 3.5, f0[1] + cn[1] * off - cuffDir[1] * 3.5]; cb.push(blade(rp, n2([jit(i + 830, 0.15) + cn[0] * off * 0.03, 1]), 7.5 + hh(i + 840) * 1.5, 3.2, (i - 2) * 0.5)); }
      s += unionSvg(cb.map((b) => b.d), C.fur, lw * 0.9);
      if (R.rims.length) cb.forEach((b, i) => { if (i % 2 === 0 && R.rimN(b.pr[0] * Math.sign(b.bend || 1), b.pr[1] * Math.sign(b.bend || 1))) s += `<path d="M${pt(b.mid(0.66, 0))}L${pt(b.tip)}" stroke="${rimC}" stroke-width="${F(R.rw * 0.7)}" fill="none" stroke-linecap="round"/>`; });
      return s;
    };
    return { L, draw, thigh, depth: dep(L.floor) };
  });

  // ---- neck (fur) + throat folds; head group
  const neckSvg = () => {
    const ctrl = [NB, v3.add(v3.mul(v3.add(NB, nape), 0.5), [2, 2, (nape[2] - NB[2]) * 0.1]), nape], pts = Array.from({ length: 8 }, (_, i) => { const u = i / 7; return v3.add(v3.add(v3.mul(ctrl[0], (1 - u) * (1 - u)), v3.mul(ctrl[1], 2 * u * (1 - u))), v3.mul(ctrl[2], u * u)); });
    const rings = pts.map((p, i) => { const r = lerp(12, 9, i / 7), dir = nrm3(v3.sub(pts[Math.min(7, i + 1)], pts[Math.max(0, i - 1)])), e1 = nrm3(v3.cross(dir, [0, 0, 1])), e2 = nrm3(v3.cross(dir, e1)); return Array.from({ length: 16 }, (_, j) => { const a = j / 16 * TAU; return pr(v3.add(p, v3.add(v3.mul(e1, Math.cos(a) * r), v3.mul(e2, Math.sin(a) * r)))); }); });
    const hulls = []; for (let i = 0; i < rings.length - 1; i++) hulls.push(hull2(rings[i].concat(rings[i + 1])));
    // throat locks hang from the neck underside
    const bl = []; for (let i = 0; i < 7; i++) { const p = pts[1 + Math.floor(i * 6 / 7)], r0 = pr(v3.add(p, [0, -7, jit(i + 960, 5)])), ln = 14 + 10 * hh(i + 961); bl.push(blade(r0, n2([jit(i + 962, 0.15), 1]), ln, 3.6, (i % 2 ? 1 : -1) * ln * 0.12)); }
    let s = unionSvg(hulls.map((h) => dpoly(h)).concat(bl.map((b) => b.d)), C.fur, lw);
    if (detail) bl.forEach((b, i) => { if (i % 2 === 0) s += `<path d="M${pt(b.mid(0.3, 0))}Q${pt(b.mid(0.6, 0))} ${pt(b.mid(0.85, 0))}" stroke="${C.lock}" stroke-width="0.6" fill="none"/>`; });
    // throat twist: 2 spiral fold lines at 90, 4 at 180 (each fades in, nothing pops)
    const ah = Math.abs(Js.hy), fc = 2 * sm((ah - 50) / 40) + 2 * sm((ah - 100) / 80);
    for (let f = 0; f < 4; f++) { const op = cl(fc - f); if (op <= 0.01) continue; const i = 2 + f, a = rings[i][2], b = rings[i + 1][9], m = pr(pts[i + 0.5 | 0]); s += `<path d="M${pt(a)}Q${pt([m[0] + (f % 2 ? 3 : -3), m[1] + 2])} ${pt(b)}" stroke="${C.lock}" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="${F(op)}"/>`; }
    bl.forEach((b, i) => { if (i % 2 === 0 && R.rimN(b.pr[0] * Math.sign(b.bend), b.pr[1] * Math.sign(b.bend))) s += `<path d="M${pt(b.mid(0.66, 0))}L${pt(b.tip)}" stroke="${rimC}" stroke-width="${F(R.rw * 0.8)}" fill="none" stroke-linecap="round"/>`; });
    return s;
  };

  // ============================== assemble back to front
  const bodyDep = dep(v3.add(S, [0, 0, 0])), headDep = dep(nape) + 2, headBehind = headDep < bodyDep - 6;
  const collarBehind = collar.depth < bodyDep - 4;
  const armsS = armSvgs.slice().sort((a, b) => a.depth - b.depth), legsS = legSvgs.slice().sort((a, b) => a.depth - b.depth);
  const sideView = Math.abs(sy) > 0.55;
  const farArmBehind = sideView;
  const basketPos = !BK ? "none" : cy > 0.25 ? "under" : "over";
  let svg = "";
  svg += chainParts.back;
  if (farArmBehind) { svg += armsS[0].draw(); if (armsS[0].entry) armsS[0].entry.under = true; }
  if (headBehind) svg += neckSvg() + headSvg();
  if (collarBehind) svg += collar.s + collar.ringS + chainParts.plumb;
  if (basketPos === "under") svg += BK.s;
  for (const L of legsS) svg += L.thigh() + L.draw();
  svg += tierSvg(tiers[0]);
  if (tiers[1]) svg += tierSvg(tiers[1]);
  svg += ribsSvg();
  if (basketPos === "mid") svg += BK.s;
  if (tiers[2]) svg += tierSvg(tiers[2]);
  svg += humpDashes() + knobsSvg();
  if (basketPos === "over") svg += BK.s;
  if (BK) svg += strapsSvg() + BK.bells;
  if (!collarBehind) svg += collar.s;
  if (!headBehind) svg += neckSvg();
  if (!collarBehind) svg += collar.ringS + chainParts.plumb;
  for (const A of armsS) { if (farArmBehind && A === armsS[0]) continue; svg += A.draw() + A.rootCover(); }
  if (!headBehind) svg += headSvg();
  svg += chainParts.front;
  // head log (the neck is inside the mane: hidden)
  if (Array.isArray(globalThis.__HEADLOG)) { const h0 = pr(nape), nb = pr(NB), up = pr(v3.add(nape, rotH([0, 1, 0]))), rotUp = Math.atan2(up[0] - h0[0], -(up[1] - h0[1])) / D; logHead({ owner: "krampus", head: h0, rot: rotUp, headH: 19, headW: 18, jaw: h0, neckTop: h0, neckBase: nb, k, view: Math.abs(sy) > 0.75 ? "side" : cy < -0.5 && Math.abs(Js.hy) < 90 ? "back" : "front", hidden: true }); }
  const m = measureFrom(Js, st);
  const toPx = (p) => [X0 + p[0] * k, Y0 + p[1] * k];
  return { svg: `<g transform="translate(${F(X0)},${F(Y0)}) scale(${F(k)})">${svg}</g>`, hands: `<g transform="translate(${F(X0)},${F(Y0)}) scale(${F(k)})">${armsS.map((A) => A.handOnly()).join("")}</g>`, m, screen: { nape: toPx(pr(nape)), eyeL: toPx(hs([EYE[0], EYE[1], EYE[2]])), eyeR: toPx(hs([EYE[0], EYE[1], -EYE[2]])), nose: toPx(hs([40, 0, 0])), hornTop: toPx([0, -m.hornTop]), ring: collar.ringBot ? toPx(collar.ringBot) : null, horns: [1, -1].map((sg) => hornScreen(sg).map(toPx)), basketRim: toPx(pr(BG.Rc)), hooves: legs.map((l) => toPx(pr(l.floor))), wrists: arms.map((a) => toPx(pr(a.wr))) } };
}

// hoof: two toes 12 long, 9 tall, cleft 1.2 (toes spread +1.5 on landing), seen from any yaw. floor point f (body cm).
function hoofCm(f, pr, dep, lw, spread = 0, R = null) {
  const toes = [1, -1].map((sg) => { const z0 = sg * (2.9 + 0.75 * spread), P_ = [[-4.5, 9], [-5.2, 3], [-3.6, 0], [6.6, 0], [7.2, 1.4], [3.4, 8.4]], pts3 = P_.flatMap(([x, y]) => [[f[0] + x, f[1] + y, f[2] + z0 - 2.3 + (x > 4 ? sg * 0.4 : 0)], [f[0] + x, f[1] + y, f[2] + z0 + 2.3 - (x > 4 ? -sg * 0.0 : 0)]]); return { poly: hull2(pts3.map(pr)), z: f[2] + z0 }; });
  toes.sort((a, b) => dep([0, 0, a.z]) - dep([0, 0, b.z]));
  let s = "";
  for (const q of toes) { s += `<path d="${smoothD(q.poly, true, 0.25)}" fill="${C.hoof}" stroke="${INK}" stroke-width="${F(lw * 0.9)}" stroke-linejoin="round"/>`; }
  // the cleft line + a toe-top highlight (reads from the front and in 3/4)
  const c0 = pr([f[0] + 6.8, f[1] + 0.4, f[2]]), c1 = pr([f[0] + 2.6, f[1] + 8, f[2]]);
  s += `<path d="M${pt(c0)}L${pt(c1)}" stroke="${C.hoofHi}" stroke-width="1.2" stroke-linecap="round"/>`;
  for (const sg of [1, -1]) { const a = pr([f[0] + 5.6, f[1] + 2.4, f[2] + sg * (3 + 0.75 * spread)]), b = pr([f[0] + 2.2, f[1] + 6.8, f[2] + sg * (3 + 0.75 * spread)]); s += `<path d="M${pt(a)}L${pt(b)}" stroke="${C.hoofHi}" stroke-width="0.7" stroke-linecap="round" opacity="0.8"/>`; }
  if (R) { const g = pr([f[0], f[1], f[2]]); s = `<ellipse cx="${F(g[0])}" cy="${F(g[1] + 0.4)}" rx="9" ry="2.2" fill="#000000" opacity="0.3"/>` + s; }
  return s;
}

function measureFrom(Js, st) {
  const { K, P, S, nape, rotH, legs, arms, hump } = Js, o = {};
  o.hump = hump; o.hip = P[1]; o.crown = K.crown;
  const nose = v3.add(nape, rotH([40, 0, 0])); o.nose = nose[1]; o.noseX = nose[0];
  const eye = v3.add(nape, rotH(EYE)); o.eye = eye[1];
  let hornTop = -1e9; for (const sg of [1, -1]) { const hr = HORN[sg][0], hroot = v3.add(nape, rotH(hr)); for (const p of HORN[sg]) hornTop = Math.max(hornTop, v3.add(hroot, rotH(v3.sub(p, hr), Js.hy * D, (Js.pitchDeg - 30 * cl(Js.pitchDeg / 35)) * D))[1]); } o.hornTop = hornTop;
  { const th = K.th * D, tilt = (25 + 0.35 * (90 - K.th)) * D, P = Js.P, u = 0.55, rb = 27.8 * lerp(0.62, 1, Math.sin(th)) * 0.78; o.basketRim = P[1] + 80 * u * Math.sin(th) + Math.cos(th) * rb + 55 * Math.cos(tilt); }
  o.knee = Math.max(...legs.map((l) => l.knee[1])); o.hock = Math.max(...legs.map((l) => l.hock[1] - l.floor[1]));
  o.hockAng = Math.min(...legs.map((l) => { const a = nrm3(v3.sub(l.knee, l.hock)), b = nrm3(v3.sub(l.fet, l.hock)); return Math.acos(cl(v3.dot(a, b), -1, 1)) / D; }));
  o.elbow = Math.min(...arms.map((a) => a.el[1]));
  o.elbowBend = arms.map((a) => Math.round(bendOf(a.sh, a.el, a.wr)));
  o.claw = Math.min(...arms.map((a) => { const d = nrm3(v3.sub(a.wr, a.el)); return a.wr[1] + d[1] * 30; }));
  o.reachClamped = arms.some((a) => a.reach);
  o.humpAheadHips = S[0] - P[0];
  o.noseAheadHooves = nose[0] - Math.max(...legs.map((l) => l.floor[0]));
  return Object.fromEntries(Object.entries(o).map(([k2, v]) => [k2, typeof v === "number" ? Math.round(v * 10) / 10 : v]));
}
export function krampus(st = {}, t = 0) { return build(st, t, false); }
export function head(st = {}, t = 0) { return build(st, t, true); }
export function measure(st = {}, t = 0) { const pose = POSES[st.pose] || {}, s = { ...pose, ...st, yawV: st.yaw ?? VIEWS[st.view ?? "side"] ?? 90 }; return measureFrom(solve(s, t), s); }

// ================================================================ owned props, px API (FABLE item 10)
// hoof alone (props sheet, SETS hoofprints, shot 4)
export function hoofSvg({ x = 0, y = 0, k = 4, view = "front", spread = 0 } = {}) {
  const yaw = { front: 0, "3q": 40, side: 90 }[view] ?? 0, sy = Math.sin(yaw * D), cy = Math.cos(yaw * D), pr = (p) => [p[0] * sy + p[2] * cy, -p[1], 0], dep = (p) => p[0] * cy - p[2] * sy, lw = Math.max(0.3, 1.6 / k);
  let s = hoofCm([0, 0, 0], pr, dep, lw, spread, null);
  // fetlock + cuff of 5 blades 8 high
  const top = pr([-1, 9, 0]); s = `<path d="M${F(top[0] - 3)},${F(top[1] - 14)}Q${F(top[0] - 3.4)},${F(top[1] - 5)} ${F(top[0] - 3.2)},${F(top[1])}L${F(top[0] + 3.2)},${F(top[1])}Q${F(top[0] + 3.4)},${F(top[1] - 5)} ${F(top[0] + 2.4)},${F(top[1] - 14)}Z" fill="${C.skin}" stroke="${INK}" stroke-width="${F(lw)}"/>` + s;
  const cb = []; for (let i = 0; i < 5; i++) cb.push(blade([top[0] + (i - 2) * 2.1, top[1] - 4.5], n2([(i - 2) * 0.06, 1]), 7.5 + hh(i + 840) * 1.5, 3.2, (i - 2) * 0.5));
  s += unionSvg(cb.map((b) => b.d), C.fur, lw);
  return `<g transform="translate(${F(x)},${F(y)}) scale(${F(k)})">${s}</g>`;
}
// one hoofprint in snow: two toe hollows with the cleft between; shade on the moon side, the far rim lit. stride 60 between prints.
export function hoofprintSvg({ x = 0, y = 0, k = 4, ang = 0, moon = [1, -1], squash = 0.45 } = {}) {
  const lw = Math.max(0.3, 1.2 / k), m = n2(moon);
  let s = `<g transform="translate(${F(x)},${F(y)}) scale(${F(k)}) scale(1,${F(squash)}) rotate(${F(ang)})">`;
  for (const sg of [1, -1]) {
    const toe = `M${F(-5.4)},${F(sg * 0.6)}Q${F(-6)},${F(sg * 5.4)} ${F(-1)},${F(sg * 5.6)}Q${F(6.2)},${F(sg * 4.4)} ${F(6.6)},${F(sg * 0.6)}Z`;
    s += `<path d="${toe}" fill="#9a86d0" stroke="#7a68b8" stroke-width="${F(lw)}"/>`;
    s += `<path d="M${F(-5)},${F(sg * 0.8)}Q${F(-5.4)},${F(sg * 4.6)} ${F(-1)},${F(sg * 4.8)}" stroke="#6a58a8" stroke-width="1.6" fill="none" opacity="${F(0.5 + 0.4 * cl(-m[0]))}"/>`;
    s += `<path d="M${F(0)},${F(sg * 5.5)}Q${F(5.6)},${F(sg * 4.4)} ${F(6.4)},${F(sg * 0.9)}" stroke="#eef0ff" stroke-width="1" fill="none" opacity="0.85"/>`;
  }
  s += `<path d="M-5.6,0L6.8,0" stroke="#c8b8f0" stroke-width="1.2"/>`;
  return s + `</g>`;
}
// shot 4: the hoof in the 5 cm light strip under the door (front-on), toes spread on landing, cuff blades hanging into the light
export function hoofGapSvg({ x = 540, y = 1000, k = 20.7, spread = 0, light = "#ffcf80" } = {}) {
  const lw = Math.max(0.25, 2.4 / k), pr = (p) => [p[2], -p[1], 0], dep = (p) => p[0];
  let s = hoofCm([0, 0, 0], pr, dep, lw, spread, null);
  for (const sg of [1, -1]) { const z = sg * (2.9 + 0.75 * spread); s += `<path d="M${F(z - sg * 1.6)},-0.6Q${F(z - sg * 0.4)},-4 ${F(z - sg * 0.9)},-8" stroke="${light}" stroke-width="0.5" fill="none" stroke-linecap="round" opacity="0.9"/>`; }
  const cb = []; for (let i = 0; i < 7; i++) cb.push(blade([(i - 3) * 1.6, -9.6], n2([(i - 3) * 0.05, 1]), 6 + hh(i + 850) * 3, 2.6, (i - 3) * 0.4));
  s += unionSvg(cb.map((b) => b.d), C.fur, lw);
  return `<g transform="translate(${F(x)},${F(y)}) scale(${F(k)})">${s}</g>`;
}
// shots 4-5: a leg shadow through the gap: a narrow tapering stripe 10-12 wide (cm), the hock kink, the hoof's two toes at its tip
export function legShadowSvg({ x = 540, y = 1000, k = 4, len = 120, ang = 0, op = 0.55, fill = "#2a1640" } = {}) {
  const sp = [[0, 0], [len * 0.45, -2.5], [len * 0.62, 1.5], [len, 0]], spl = bentSpine(sp, 24, 0.3).pts;
  const w = pw([[0, 12], [0.45, 7], [0.5, 9], [0.62, 5.5], [0.95, 5], [1, 7]]), rb = ribbonPts(spl, (s) => w(s) / 2, (s) => w(s) / 2, true, false);
  return `<g transform="translate(${F(x)},${F(y)}) rotate(${F(ang)}) scale(${F(k)})"><path d="${smoothD(rb.poly, true, 0.35)}" fill="${fill}" opacity="${F(op)}"/><path d="M${F(len - 1)},-3.4L${F(len + 6)},-1.5L${F(len + 6)},1.5L${F(len - 1)},3.4Z" fill="${fill}" opacity="${F(op)}"/></g>`;
}
// the collar: worn (closed band, 3/4 from above) or open (39): a C on the snow, cut ends 14 apart, clasp block + throat ring at the front,
// T-bar pin 6 long on a 5-link keeper from one plate, black hairs frozen inside, the chain still on (a 6-link stub to the end ring)
export function collarSvg({ x = 0, y = 0, k = 4, open = 0, rot = 0, chain = 1 } = {}) {
  const lw = Math.max(0.35, 1.6 / k), R0 = 12, Ry = 6.5, H = 8, gapC = 2.35, gapH = open ? Math.asin(7 / R0) : 0;
  const P_ = (a, h) => [R0 * Math.sin(a), Ry * Math.cos(a) - h];   // a = 0 front (nearest, lowest on screen)
  const inGap = (a) => { if (!open) return false; let d = Math.abs(((a - gapC) % TAU + TAU) % TAU); d = Math.min(d, TAU - d); return d < gapH; };
  const N = 72, quads = [];
  for (let i = 0; i < N; i++) { const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, am = (a0 + a1) / 2; if (inGap(am)) continue; quads.push({ a0, a1, am, near: Math.cos(am) }); }
  let s = "";
  // far half first (inner face, in shade), with the frozen black hairs inside when it lies open
  for (const q of quads.filter((q) => q.near < 0)) { const col = mixc(C.collarS, "#1a1020", 0.25); s += `<path d="${dpoly([P_(q.a0, 0), P_(q.a1, 0), P_(q.a1, H), P_(q.a0, H)])}" fill="${col}" stroke="${col}" stroke-width="0.3"/>`; }
  if (open) for (let i = 0; i < 9; i++) { const a = Math.PI * 0.62 + i * 0.13; if (inGap(a) || Math.cos(a) > 0) continue; const p = P_(a, H * (0.35 + 0.4 * hh(i + 5))); s += `<path d="M${pt(p)}q${F(jit(i, 1.5))},${F(2 + hh(i) * 2)} ${F(jit(i + 9, 2))},${F(4 + hh(i + 3) * 2)}" stroke="${INK}" stroke-width="0.7" fill="none" stroke-linecap="round"/><circle cx="${F(p[0])}" cy="${F(p[1])}" r="0.5" fill="${C.ice}"/>`; }
  for (const q of quads.filter((q) => q.near >= 0)) { const col = mixc(C.collar, C.collarS, 0.15 + 0.5 * Math.abs(Math.sin(q.am)) * 0.8); s += `<path d="${dpoly([P_(q.a0, 0), P_(q.a1, 0), P_(q.a1, H), P_(q.a0, H)])}" fill="${col}" stroke="${col}" stroke-width="0.3"/>`; }
  // outlines: the top rim all round, the bottom edge on the near half, the cut ends
  const edge = (h, test) => { let d = "", on = false; for (let i = 0; i <= N; i++) { const a = i / N * TAU; if (inGap(a) || !test(a)) { on = false; continue; } d += (on ? "L" : "M") + pt(P_(a, h)); on = true; } return d ? `<path d="${d}" stroke="${INK}" stroke-width="${F(lw)}" fill="none" stroke-linejoin="round"/>` : ""; };
  s += edge(H, () => true) + edge(0, (a) => Math.cos(a) >= -0.05);
  if (open) for (const sg of [-1, 1]) { const a = gapC + sg * gapH; s += `<path d="M${pt(P_(a, 0))}L${pt(P_(a, H))}" stroke="${INK}" stroke-width="${F(lw * 1.4)}"/><path d="M${pt(P_(a, H * 0.2))}L${pt(P_(a, H * 0.8))}" stroke="${C.collarS}" stroke-width="${F(lw * 0.6)}"/>`; }
  // star rust spots on the near outer face
  for (let i = 0; i < 7; i++) { const a = -1.3 + i * 0.42 + jit(i, 0.05); if (Math.abs(a + 0.35) < 0.35 || inGap(a) || Math.cos(a) < 0.1) continue; const p = P_(a, H * (0.35 + 0.3 * hh(i + 3))), r = 1.5 + hh(i + 7) * 0.9, sx = Math.cos(a); s += `<path d="M${F(p[0] - r * sx)},${F(p[1] - r * 0.8)}L${F(p[0] + r * sx)},${F(p[1] + r * 0.8)}M${F(p[0] + r * sx)},${F(p[1] - r * 0.8)}L${F(p[0] - r * sx)},${F(p[1] + r * 0.8)}M${F(p[0])},${F(p[1] - r)}L${F(p[0])},${F(p[1] + r)}" stroke="${i % 2 ? C.starL : C.starS}" stroke-width="0.9" stroke-linecap="round"/>`; }
  // clasp block (two plates 6 x 7, 2 rivets each, hinge barrel) at the front-left, the throat ring 13 hanging under it
  const ca = -0.35, cp = P_(ca, H / 2), sx = Math.cos(ca);
  for (const sg of [-1, 1]) s += `<rect x="${F(cp[0] + sg * 3.5 * sx - 3 * sx)}" y="${F(cp[1] - 3.5)}" width="${F(6 * sx)}" height="7" rx="0.8" fill="${C.clasp}" stroke="${INK}" stroke-width="${F(lw)}"/><circle cx="${F(cp[0] + sg * 3.5 * sx)}" cy="${F(cp[1] - 1.7)}" r="0.55" fill="${INK}"/><circle cx="${F(cp[0] + sg * 3.5 * sx)}" cy="${F(cp[1] + 1.7)}" r="0.55" fill="${INK}"/>`;
  s += `<rect x="${F(cp[0] - 1.1)}" y="${F(cp[1] - 4.2)}" width="2.2" height="8.4" rx="1" fill="${C.collarS}" stroke="${INK}" stroke-width="${F(lw)}"/>`;
  const rc = [cp[0], cp[1] + 9.8];
  s += `<path d="M${F(rc[0] - 6.5)},${F(rc[1])}A6.5,6.5 0 1 0 ${F(rc[0] + 6.5)},${F(rc[1])}A6.5,6.5 0 1 0 ${F(rc[0] - 6.5)},${F(rc[1])}ZM${F(rc[0] - 4.5)},${F(rc[1])}A4.5,4.5 0 1 1 ${F(rc[0] + 4.5)},${F(rc[1])}A4.5,4.5 0 1 1 ${F(rc[0] - 4.5)},${F(rc[1])}Z" fill="${C.chain}" fill-rule="evenodd"/><circle cx="${F(rc[0])}" cy="${F(rc[1])}" r="6.5" fill="none" stroke="${INK}" stroke-width="${F(lw * 0.6)}"/><path d="M${F(rc[0] - 4.6)},${F(rc[1] - 4)}A6,6 0 0 1 ${F(rc[0] + 3.4)},${F(rc[1] - 4.8)}" fill="none" stroke="${C.chainHi}" stroke-width="0.8" stroke-linecap="round"/>`;
  if (open) {
    // the T-bar pin (6 long) on a keeper of 5 small links (3 x 2) from the right plate
    let kp = [cp[0] + 6.6 * sx, cp[1] + 2.5];
    for (let i = 0; i < 5; i++) { const nx = [kp[0] + 1.4, kp[1] + 2.3]; s += `<ellipse cx="${F((kp[0] + nx[0]) / 2)}" cy="${F((kp[1] + nx[1]) / 2)}" rx="${i % 2 ? 0.6 : 1.5}" ry="${i % 2 ? 1.5 : 1}" transform="rotate(${F(-30)},${F((kp[0] + nx[0]) / 2)},${F((kp[1] + nx[1]) / 2)})" fill="none" stroke="${C.chainS}" stroke-width="0.7"/>`; kp = nx; }
    s += `<rect x="${F(kp[0] - 3)}" y="${F(kp[1])}" width="6" height="1.8" rx="0.9" fill="${C.clasp}" stroke="${INK}" stroke-width="${F(lw)}"/><rect x="${F(kp[0] - 0.6)}" y="${F(kp[1] - 1.6)}" width="1.2" height="1.8" fill="${C.clasp}" stroke="${INK}" stroke-width="${F(lw * 0.6)}"/>`;
  }
  if (chain) { const cpts = Array.from({ length: 9 }, (_, i) => [rc[0] - 3 - i * 6.6, rc[1] + 7.5 + Math.sin(i * 0.8) * 2]); s += linksCm(cpts, { lw: lw * 0.6, endRing: 1, ground: 0.6 }); }
  return `<g transform="translate(${F(x)},${F(y)}) rotate(${F(rot)}) scale(${F(k)})">${s}</g>`;
}
// the Kraxe alone (props sheet; a body-free projection of the same basket the creature carries)
export function kraxeSvg({ x = 0, y = 0, k = 4, yaw = 20, ice = 1, bells = 1, mitten = 1 } = {}) {
  const sy = Math.sin((180 + yaw) * D), cy = Math.cos((180 + yaw) * D), pr = (p) => [p[0] * sy + p[2] * cy, -p[1], 0], dep = (p) => p[0] * cy - p[2] * sy;
  const lwB = Math.max(0.35, 1.6 / k), tilt = 0, A = [-Math.sin(tilt), Math.cos(tilt), 0], e1 = [Math.cos(tilt), Math.sin(tilt), 0], Fp = [0, 0, 0];
  const rx = (v) => lerp(14, 20, v) * BULGE(v), rz = (v) => lerp(19, 26, v) * BULGE(v);
  const surf = (ph, v) => v3.add(v3.add(v3.add(Fp, v3.mul(A, 55 * v)), v3.mul(e1, rx(v) * Math.cos(ph))), [0, 0, rz(v) * Math.sin(ph)]);
  const facing = (ph, v = 0.5) => { const nn = v3.add(v3.mul(e1, Math.cos(ph) / rx(v)), [0, 0, Math.sin(ph) / rz(v)]); return dep(nn); };
  // the same round body, withies and rim ellipse as on the creature (director fix 3)
  const E = rimEllipse(surf, pr, dep, A);
  const silh = hull2([].concat(...[0, 0.25, 0.5, 0.75].map((v) => Array.from({ length: 32 }, (_, i) => pr(surf(i / 32 * TAU, v)))), E.pts));
  let s = `<path d="${smoothD(silh, true, 0.3)}" fill="${C.gap}" stroke="${INK}" stroke-width="${F(2 * lwB)}" stroke-linejoin="round"/>`;
  s += withiesSvg(surf, pr, facing, 1, lwB * 0.6);
  s += rimSvg(E, lwB, { ice });
  if (bells) { const b0 = pr(surf(Math.PI * 0.85, 0.25)), b2 = pr(surf(Math.PI * 1.15, 0.25)); s += `<path d="M${pt(b0)}L${pt(b2)}" stroke="${C.strap}" stroke-width="1.3"/>`; for (let i = 0; i < 3; i++) { const p = [lerp(b0[0], b2[0], i / 2), lerp(b0[1], b2[1], i / 2)]; s += bellCm(p[0], p[1], lwB); } }
  if (mitten) { const p = pr(surf(Math.PI * 1.38, 0.55)); s += mittenCm(p[0], p[1], lwB, 0); }
  void dep;
  return `<g transform="translate(${F(x)},${F(y)}) scale(${F(k)})"><g stroke-linejoin="round">${s}</g></g>`;
}

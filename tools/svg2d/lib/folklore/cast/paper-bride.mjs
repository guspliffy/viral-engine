// The Red Envelope: MEI, the paper bride. Bamboo, folded paper, painted smile. Design + code Opus, 22 Dec 2026, from design/ref/bride-sheet.jpg + keys I1b (lean), I4 (unfold), I6 (stand).
// ============================== USAGE ==============================
//   import * as MEI from "./folklore/cast/paper-bride.mjs";   RE.resetIds() + RE.mood(..) first in every frame. SCREEN PX, k = px per hh (crown without bun .. chin), t = seconds. Pure functions.
//   SHE NEVER MOVES LIKE A PERSON: change roll / tilt / arms in 4-8 f steps, hold dead still between, pass the times she stopped as `stops: [s, ...]` (3 f shiver of all paper edges). No blink, no talk, no breath.
//
//   bride(state, o) -> { svg (everything), back, front, hands: { under, over }, at: { head, chin, mouth, neck, chest, gloveL, gloveR, tipL, tipR, ringL, ringR, foot, top, hem } }     L / R = SCREEN left / right
//     Draw `svg`, or (somebody's hand is in her glove) back, front, hands.under, [his hand], hands.over.
//     common o: { x, y (HEAD CENTRE at the state's own resting tilt, as in RP.VIEWS), k, t, stops: [], look: [lx, ly] -1..1, yaw -35..35, pitch, roll (degrees ADDED to the state's own head tilt; she nods round the neck), tilt (the whole sheet round
//                 its feet, degrees), crumple, tear, headBurn, gapLit, left: arm, right: arm, burn: 0..1 (climbs from the hem; > .8 only the smile is left, then it curls; 1 = gone), seed }
//     arm = { pose: "hang" | "offer" | "reach" | "open" | "hold" | "lay" | "flat" | "none", to: [x, y] the wrist in screen px (default: the pose's own place), bend, ring: 0..1, cover: true (hold: her sleeve falls over both hands) }     "open" = both arms wide as in I4. ONE arm per side, always.
//     "lean"    waist up, bending over his shoulder (key-I1b; RP.VIEWS.STREET.mei). Left arm "lay" by default: glove flat on his hand, wrist at o.left.to (default the key's place); hands.under = the thumb that goes UNDER his hand. tilt = the flat sheet tips (0..6).
//     "stand"   key-I6 (RP TWO, EXIT). Feet 4.9 hh under the head centre as in the key; tall: 0..1 stretches the skirt to 5.9 hh (H 6.6). "side" = seen from the side, nearly flat (faces right; flip: true = left).
//     "sit"     on a chair (chair: false = without), right glove held out ("offer"). Feet 3.85 hh under the head centre.
//     "glide"   = stand; take the way from glide(): const g = MEI.glide(t, { t0, steps, every, dir }); bride("glide", { x: X + g.dx * k, tilt: g.tilt, stops: g.stops, ... })
//     "flat"    { s: 0..1, gap: [x, y] (the place under the door), to: [x, y] (where the sheet ends up, centre), k, squash (.36), line: [[x, y], [x, y]] the foot of the door: nothing of her is drawn behind it } a folded red sheet slides in, corner first, in 4 pushes
//     "unfold"  { u: 0..1 (60 f), zig: 1..0 (1 = the zigzag skirt of I4 stays, 0 = pulled straight like "stand"), foot: [x, y] (optional; else from x, y = head centre at the end, RP.VIEWS.HUG.mei) }
//               u .00-.22 shoes + lower skirt | .26-.46 zigzag + body | .50-.68 sleeves, gloves | .72-.88 face opens like a letter | .92-1 she looks down. Dead still between. MEI.unfoldStops(t0, dur) = the stop times.
//   brideHead(o) -> { back, front, at }   close-ups (MEICLOSE, BOWL). o { x, y, k, yaw -35..35 | 90 | -90 (flat from the side), pitch, roll, look, crumple 0..1, tear 0..1 (one painted tear), burn 0..1 (black edge + ember eats in from the jaw), gapLit 0..1, t, stops, veil: "long" | "none", neck: true }
//   brideArm({ from: [x, y] shoulder, to: [x, y] wrist, side: -1 | 1 (screen side of her body it hangs on), pose, bend, ring, burn (0..1, the cuff burns), k, t, seed }) -> { under, over, svg, at: { wrist, tip, palm, ringBase, ringTip } }
//        lay: over = the glove, under = thumb. hold: under = sleeve + palm, over = thumb (his hand between them; alone it looks unfinished). Others: all in over. cover: true = the sleeve lies over both hands (shot 29). burn: the cuff burns back, the forearm shows.
//   brideGlove(pose, { x, y, ang (degrees, the way the hand points), k, side, ring }) -> { under, over, at }   the glove alone with bangle.
//   THE GAP (one lock cut out, clean cut ends) sits in the SCREEN-LEFT hair wing: that is the wing the pictures show big (lean, stand); gapLit puts a light edge on it.   shiver, glide, unfoldStops: helpers.
import * as RE from "../../legend-re-look.mjs";
import { hash, mix, lerp, clamp, uid } from "../../legend-re-look.mjs";
import { sheet, pen, inkW, poly, bbox, burnAway, flame, shiver, facets } from "./re-paper.mjs";
import { logArm, logHand, logHead } from "../../limbs.mjs";
export { shiver };
const M = RE.M, E = RE.E, f1 = (v) => Math.round(v * 10) / 10, rad = Math.PI / 180, ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (u, a, b) => ez((u - a) / (b - a)), L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b, m = 1) => [a[0] + b[0] * m, a[1] + b[1] * m], len = (a) => Math.hypot(a[0], a[1]), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const rot = (p, c, d) => { const s = Math.sin(d * rad), q = Math.cos(d * rad), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * q - y * s, c[1] + x * s + y * q]; };
// a curve through points; [x, y, 1] = a hard corner
export function cur(pts, closed = true, ten = 1) {
  const N = pts.length, P = (i) => closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)], g = (i) => { if (P(i)[2]) return [0, 0]; const a = P(i - 1), b = P(i + 1); return [(b[0] - a[0]) * ten / 6, (b[1] - a[1]) * ten / 6]; };
  let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = P(i), b = P(i + 1), u = g(i), v = g(i + 1 === N && closed ? 0 : i + 1); d += a[2] && b[2] ? `L${f1(b[0])},${f1(b[1])}` : `C${f1(a[0] + u[0])},${f1(a[1] + u[1])} ${f1(b[0] - v[0])},${f1(b[1] - v[1])} ${f1(b[0])},${f1(b[1])}`; }
  return d + (closed ? "Z" : "");
}
const path = (d, fill, more = "") => `<path d="${d}" fill="${fill}"${more}/>`, line = (d, w, col, more = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const shape = (d, fill, w, seed, inner = "") => { const i = uid("m"); return inner ? `<path id="${i}p" d="${d}" fill="${fill}"/><clipPath id="${i}"><use href="#${i}p"/></clipPath><g clip-path="url(#${i})">${inner}</g>${pen(d, w, seed)}` : path(d, fill) + pen(d, w, seed); };
const turnG = (svg, c, a) => Math.abs(a) < 0.02 ? svg : `<g transform="rotate(${Math.round(a * 100) / 100} ${f1(c[0])} ${f1(c[1])})">${svg}</g>`;
const mat = (svg, m) => `<g transform="matrix(${m.map((v) => Math.round(v * 1e4) / 1e4).join(" ")})">${svg}</g>`;

// ---------------------------------------------------------------- the cut-gold motifs, defined once per figure, 1 unit = half their width
function motifs() {
  const id = uid("g"), G = M.gold, D = M.redD;
  const petal = (a, r0, r1, w, n = 3) => { const L = [], c = Math.cos(a), s = Math.sin(a), q = (x, y) => [x * c - y * s, x * s + y * c]; L.push([...q(r0, 0), 1]); L.push(q(lerp(r0, r1, 0.55), -w * 0.95)); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1; L.push(q(r1 * (1 - 0.1 * u * u), w * u * 0.86)); if (i < n - 1) L.push([...q(r1 * 0.94, w * ((i + 1) / n * 2 - 1)), 1]); } L.push(q(lerp(r0, r1, 0.55), w * 0.95)); return L; };
  const R = (pts) => cur(pts).replace(/-?\d+\.?\d*/g, (v) => v), S = 100, up = (pts) => R(pts.map((p) => [p[0] * S, p[1] * S, p[2]]));
  const leaf = (x, y, a, l) => { const c = Math.cos(a), s = Math.sin(a), q = (u, v, z) => [x + (u * c - v * s) * l, y + (u * s + v * c) * l, z]; return `<path d="${up([q(0, 0, 1), q(0.45, -0.3), q(1, 0, 1), q(0.45, 0.3)])}"/><path d="${up([q(0.1, 0), q(0.45, -0.03), q(0.8, 0)]).replace("Z", "")}" fill="none"/>`; };
  const pet = (...a) => `<path d="${up(petal(...a))}"/>`, rd = (d) => d * rad;
  const peony = `<g id="${id}p" transform="scale(.01)" fill="${G}" stroke="${D}" stroke-width="6.5" stroke-linejoin="round">${leaf(-0.55, 0.5, rd(152), 0.55)}${leaf(0.6, 0.5, rd(28), 0.6)}${leaf(0.05, 0.62, rd(82), 0.62)}`
    + [[-128, 0.86, 0.36], [-52, 0.86, 0.36], [-90, 0.9, 0.36], [-172, 0.99, 0.37], [-8, 0.99, 0.37], [140, 0.9, 0.38], [40, 0.9, 0.38], [90, 0.72, 0.42]].map(([a, r, w]) => pet(rd(a), 0.1, r, w)).join("")
    + [[-140, 0.6, 0.25], [-40, 0.6, 0.25], [-90, 0.62, 0.27]].map(([a, r, w]) => pet(rd(a), 0.05, r, w)).join("") + `${[[-0.13, -0.3, 0.13], [0.13, -0.3, 0.13], [0, -0.22, 0.14]].map(([x, y, r]) => `<circle cx="${x * 100}" cy="${y * 100}" r="${r * 100}"/>`).join("")}<path d="${up([[-0.56, -0.16, 1], [-0.36, -0.1], [-0.16, -0.17, 1], [-0.06, 0.1], [0, 0.5, 1], [-0.28, 0.44], [-0.5, 0.18]])}"/><path d="${up([[0.56, -0.16, 1], [0.36, -0.1], [0.16, -0.17, 1], [0.06, 0.1], [0, 0.5, 1], [0.28, 0.44], [0.5, 0.18]])}"/><path d="${up([[-0.21, -0.1], [0, -0.17], [0.21, -0.1], [0.25, 0.12], [0.14, 0.36], [0, 0.5, 1], [-0.14, 0.36], [-0.25, 0.12]])}"/></g>`;
  const cloud = `<g id="${id}c" transform="scale(.01)"><path d="M-95,28C-118,8 -98,-22 -68,-13C-74,-52 -20,-62 -5,-33C10,-60 60,-50 55,-13C86,-20 104,4 92,20C112,14 128,20 150,22C122,44 92,46 70,40C40,58 -8,54 -26,40C-52,58 -86,52 -95,28Z" fill="${G}"/><path d="M-78,24C-84,4 -62,-4 -46,8C-52,-30 -16,-38 -4,-10C12,-38 46,-26 36,6C56,-2 74,8 66,22M-30,30C-42,4 0,-8 8,12C10,28 -14,30 -12,15" fill="none" stroke="${D}" stroke-width="10" stroke-linecap="round"/></g>`;
  const wave = `<g id="${id}w" transform="scale(.01)"><circle r="100" fill="${D}"/><circle r="92" fill="none" stroke="${G}" stroke-width="15"/><circle r="64" fill="none" stroke="${G}" stroke-width="13"/><circle r="38" fill="none" stroke="${G}" stroke-width="12"/><circle r="13" fill="${G}"/></g>`;
  const waveF = `<g id="${id}v" transform="scale(.01)"><circle r="100" fill="${D}"/><circle r="92" fill="none" stroke="${G}" stroke-width="15"/><circle r="66" fill="none" stroke="${G}" stroke-width="11"/>${[0, -52, 52].map((a) => `<path d="M0,6C-15,-14 -13,-30 0,-48C13,-30 15,-14 0,6Z" fill="${G}" transform="rotate(${a})"/>`).join("")}</g>`;
  const drop = up([[0, 0, 1], [-0.15, -0.42], [0, -0.8, 1], [0.15, -0.42]]), fan = `<g id="${id}f" transform="scale(.01)" fill="${G}"><path d="${drop}"/><path d="${drop}" transform="rotate(-48) scale(.86)"/><path d="${drop}" transform="rotate(48) scale(.86)"/></g>`;
  const use = (m, a, b, c, d, x, y) => `<use href="#${id}${m}" transform="matrix(${[a, b, c, d].map((v) => Math.round(v * 100) / 100).join(" ")} ${f1(x)} ${f1(y)})"/>`;
  return { defs: `<defs>${[peony, cloud, wave, waveF, fan].map((g) => { const m = g.match(/^<g id="([^"]*)" transform="scale\(\.01\)"/); return g.replace(` transform="scale(.01)"`, "").replace(/^<g id="[^"]*"/, `<g id="${m[1]}i"`) + `<g id="${m[1]}"><use href="#${m[1]}i" transform="scale(.01)"/></g>`; }).join("")}</defs>`,
    put: (m, x, y, r, a = 0, fx = 1) => { const c = Math.cos(a * rad) * r, s = Math.sin(a * rad) * r; return use(m, c * fx, s * fx, -s, c, x, y); }, raw: use };
}
const flower = (x, y, r, seed, a0 = 0) => { let p = ""; const w = Math.max(2.5, r * 0.13); for (let i = 0; i < 5; i++) { const a = (i * 72 + a0) * rad, q = (u, v) => [x + Math.cos(a) * u * r - Math.sin(a) * v * r, y + Math.sin(a) * u * r + Math.cos(a) * v * r]; p += cur([q(0.12, 0), q(0.5, -0.33), q(0.88, -0.3), q(1.02, 0), q(0.88, 0.3), q(0.5, 0.33)]); }
  return path(p, M.ink, ` stroke="${M.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"`) + path(p, M.gold, ` stroke="${M.goldD}" stroke-width="${f1(w * 0.45)}"`) + [0, 1, 2, 3, 4].map((i) => { const a = (i * 72 + a0) * rad; return line(`M${f1(x + Math.cos(a) * r * 0.34)},${f1(y + Math.sin(a) * r * 0.34)}l${f1(Math.cos(a) * r * 0.26)},${f1(Math.sin(a) * r * 0.26)}`, w * 0.45, M.goldD); }).join("") + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.27)}" fill="${M.gold}" stroke="${M.redDD}" stroke-width="${f1(w * 0.8)}"/>` + line(`M${f1(x - r * 0.1)},${f1(y - r * 0.1)}l${f1(r * 0.1)},${f1(-r * 0.05)}`, w * 0.5, M.goldL); };

// ---------------------------------------------------------------- THE HEAD. Local units: hh, centre 0,0, chin 0,.5. The face is one sheet folded down the middle: yaw / pitch move its two flat halves.
const FACE = [[0, -0.42, 1], [0.045, -0.375], [0.13, -0.3], [0.25, -0.215], [0.325, -0.11], [0.35, 0.02], [0.335, 0.165], [0.265, 0.31], [0.14, 0.43], [0, 0.5, 1]];
const faceFull = [...FACE, ...FACE.slice(1, -1).reverse().map(([u, v]) => [-u, v])];
const crease = (u, v) => 0.2 - 0.5 * Math.abs(u) - 0.1 * Math.abs(v - 0.16);
// the crumple: a mesh of the face; every knot is pulled to the middle and out of plane, each at its own moment
const MESH = (() => { const P = [[0, 0.1]], T = [], r1 = 7, r2 = 11, n = 20; for (let i = 0; i < r1; i++) { const a = i / r1 * 6.283 + 0.3; P.push([Math.cos(a) * 0.13, 0.08 + Math.sin(a) * 0.17]); } for (let i = 0; i < r2; i++) { const a = i / r2 * 6.283 + 0.1 + 0.25 * hash(i * 3.3); P.push([Math.cos(a) * 0.245, 0.05 + Math.sin(a) * 0.3]); }
  const ring = []; for (let i = 0; i < n; i++) { const m = i / n * faceFull.length, j = Math.floor(m), a = faceFull[j], b = faceFull[(j + 1) % faceFull.length]; ring.push(L2(a, b, m - j)); } P.push(...ring);
  const join = (a0, na, b0, nb) => { const A = (i) => P[a0 + i % na], B = (j) => P[b0 + j % nb], an = (p) => Math.atan2(p[1] - 0.06, p[0]); let i = 0, best = 9, j = 0; for (let q = 0; q < nb; q++) { const d = Math.abs(Math.atan2(Math.sin(an(B(q)) - an(A(0))), Math.cos(an(B(q)) - an(A(0))))); if (d < best) { best = d; j = q; } } const j0 = j; let ci = 0, cj = 0; const dir = (() => { const d = an(B(j0 + 1)) - an(B(j0)); return Math.sin(d) > 0 ? 1 : -1; })(), Bq = (q) => (j0 + dir * q + nb * 4) % nb;
    while (ci < na || cj < nb) { const nA = P[a0 + (ci + 1) % na], nB = P[b0 + Bq(cj + 1)]; if (cj >= nb || (ci < na && len(sub(nA, P[b0 + Bq(cj)])) < len(sub(nB, P[a0 + ci % na])))) { T.push([a0 + ci % na, a0 + (ci + 1) % na, b0 + Bq(cj)]); ci++; } else { T.push([a0 + ci % na, b0 + Bq(cj), b0 + Bq(cj + 1)]); cj++; } } };
  for (let i = 0; i < r1; i++) T.push([0, 1 + i, 1 + (i + 1) % r1]); join(1, r1, 1 + r1, r2); join(1 + r1, r2, 1 + r1 + r2, n); return { P, T, rim: 1 + r1 + r2, n }; })();
const pull = (u, v, c, seed) => { if (c <= 0) return [u, v]; const q = hash(seed * 1.3 + 4), g = ez(clamp(c * 1.45 - 0.45 * q)), r = Math.hypot(u, v - 0.06), m = g * (0.04 + 0.2 * hash(seed * 2.1) * Math.min(1, r / 0.3)); return [u * (1 - m) + (hash(seed + 7) - 0.5) * 0.055 * g, 0.06 + (v - 0.06) * (1 - m) + (hash(seed + 9) - 0.5) * 0.055 * g]; };
const soft = (u, v, c) => { if (c <= 0) return [u, v]; const m = c * 0.15 * (1 + 0.4 * Math.sin(u * 9 + v * 6)); const inn = clamp(1 - Math.abs(u) / 0.36) * clamp(1 - Math.abs(v + 0.05) / 0.22); return [u * (1 - m) + 0.012 * c * Math.sin(v * 14 + u * 9), 0.06 + (v - 0.06) * (1 - m) + 0.012 * c * Math.sin(u * 15 + 1.3) + 0.085 * c * inn]; };

export function brideHead(o = {}) {
  const k = o.k ?? 300, yaw = o.yaw ?? 0; if (Math.abs(yaw) > 60) return sideHead(o);
  const t = o.t ?? 0, sh = shiver(t, o.stops ?? []), cth = Math.cos(yaw * rad), sth = Math.sin(yaw * rad), cp = Math.cos((o.pitch ?? 0) * rad), sp = Math.sin((o.pitch ?? 0) * rad), ro = (o.roll ?? 0) + sh.d(1) * 0.7, cr = Math.cos(ro * rad), sr = Math.sin(ro * rad), c = clamp(o.crumple ?? 0), w = inkW(k), X0 = o.x ?? 540, Y0 = o.y ?? 960;
  const Q = (u, v, z, f) => { const x = u * cth + z * sth, zz = z * cth - u * sth * 0.4, y = v * cp + zz * sp; const r = [X0 + (x * cr - y * sr) * k, Y0 + (x * sr + y * cr) * k]; if (f) r.push(1); return r; };
  const Fc = (u, v, f) => { const [a, b] = soft(u, v, c); return Q(a, b, crease(a, b), f); }, F0 = (u, v, f) => Q(u, v, crease(u, v), f), H = (pts, z) => pts.map(([u, v, f]) => Q(u, v, z, f));
  const wing = (L) => L.map(([u, v, f]) => [u < -0.2 ? -0.2 + (u + 0.2) * (1.12 + (o.wing ?? 0)) : u, v, f]);
  const spin = ro;   // what lies flat in the head turns with it
  // ---- back: veil, bun, hair with the gap
  let back = "", G = o.motifs; const own = !G; if (own) { G = motifs(); back += G.defs; }
  if ((o.veil ?? "long") !== "none") {
    const zV = -0.3, V = (pts, z = zV) => pts.map(([u, v, f]) => Q(u, v, z, f)), d1 = sh.d(4) * 1.2, piv = Q(0, -0.5, zV);
    back += shape(cur(V([[-0.3, -0.5], [-0.5, -0.2], [-0.62, 0.3], [-0.66, 1.15, 1], [0.6, 1.15, 1], [0.52, 0.3], [0.44, -0.2], [0.24, -0.52]])), M.redDD, w, 3, [-0.5, -0.36, -0.22, 0.2, 0.32, 0.43].map((u, i) => path(poly([Q(u * 0.8, -0.3, zV), Q(u, 1.2, zV), Q(u + 0.07, 1.2, zV)]), i % 2 ? M.redD : mix(M.redDD, M.redD, 0.5))).join(""));
    const flap = (pts, sd, cl, seed) => { const P = V(pts), b = bbox(P), a = P[1], e = P[2]; return turnG(sheet(cur(P), { tone: "red", k, seed, box: b, light: sd, creases: [[...add(a, [sd * 0.02 * k, 0]), ...L2(e, P[3], 0.55)], [...L2(a, e, 0.45), ...L2(P[3], P[4], 0.35)]], extra: cl.map(([m, u, v, r, an, fx]) => { const p = Q(u, v, zV); return G.put(m, p[0], p[1], r * k, an + spin, fx); }).join("") + hemBand(P[2], P[3], 0.045 * k, sd) }), piv, d1 * sd); };
    back += flap([[-0.2, -0.6, 1], [-0.5, -0.36], [-0.98, 0.75, 1], [-0.52, 0.98, 1], [-0.47, 0.2], [-0.4, -0.3]], -1, [["c", -0.68, 0.36, 0.2, -52, 1], ["c", -0.66, 0.74, 0.17, 20, 1]], 5) + flap([[0.16, -0.6, 1], [0.44, -0.36], [0.76, 0.72, 1], [0.44, 0.94, 1], [0.44, 0.2], [0.4, -0.3]], 1, [["c", 0.58, 0.5, 0.15, 58, -1], ["c", 0.56, 0.8, 0.12, -20, -1]], 8);
  }
  if (o.neck ?? true) back += neck(Q(0.0, 0.3, 0), Q(0, 0.78, -0.02), k, w);
  // bun
  const bun = H([[0, -0.86], [0.17, -0.81], [0.275, -0.66], [0.265, -0.48], [0.1, -0.38], [-0.1, -0.38], [-0.265, -0.48], [-0.275, -0.66], [-0.17, -0.81]], -0.16);
  back += shape(cur(bun), M.hair, w, 7, path(cur(H([[-0.24, -0.6], [-0.17, -0.76], [0, -0.825], [0.17, -0.76], [0.24, -0.6], [0.15, -0.71], [0, -0.765], [-0.15, -0.71]], -0.14)), M.sheen));
  // hair: two wings. The gap: one lock cut out of the screen-left wing, a slim lock left outside it, clean cut ends
  const HAIR = wing([[0, -0.525], [0.2, -0.485], [0.36, -0.37], [0.475, -0.2], [0.52, -0.01], [0.49, 0.18], [0.4, 0.33], [0.2, 0.42], [0, 0.4, 1], [-0.13, 0.42], [-0.23, 0.385], [-0.312, 0.29, 1], [-0.315, 0.2, 1], [-0.318, 0.045, 1], [-0.352, 0.012, 1], [-0.385, 0.028, 1], [-0.42, -0.004, 1], [-0.45, 0.015, 1], [-0.455, 0.17], [-0.43, 0.315, 1], [-0.52, 0.17], [-0.545, -0.01], [-0.5, -0.2], [-0.38, -0.37], [-0.2, -0.485]]), hz = -0.2, hd = cur(H(HAIR, hz));
  const streak = (a, b, m, wd) => path(cur([[...Q(...a, hz), 1], add(Q(...m, hz), [-wd * k * 0.5, 0]), [...Q(...b, hz), 1], add(Q(...m, hz), [wd * k * 0.5, 0.01 * k])]), M.sheen, ` opacity=".85"`);
  back += shape(hd, M.hair, w, 9, streak([-0.13, -0.45], [-0.42, -0.16], [-0.31, -0.35], 0.045) + streak([-0.2, -0.36], [-0.4, -0.05], [-0.34, -0.22], 0.03) + streak([-0.12, -0.36], [-0.31, -0.16], [-0.24, -0.28], 0.026) + streak([0.14, -0.45], [0.4, -0.16], [0.3, -0.34], 0.045) + streak([0.18, -0.36], [0.39, -0.06], [0.33, -0.22], 0.026) + streak([-0.52 - 0.3 * (o.wing ?? 0), -0.06], [-0.49 - 0.27 * (o.wing ?? 0), 0.2], [-0.53 - 0.3 * (o.wing ?? 0), 0.08], 0.022) + streak([0.485, -0.04], [0.42, 0.24], [0.48, 0.1], 0.02));
  const gE = H(wing([[-0.312, 0.28, 1], [-0.315, 0.2, 1], [-0.318, 0.045, 1], [-0.352, 0.012, 1], [-0.385, 0.028, 1], [-0.42, -0.004, 1], [-0.45, 0.015, 1], [-0.453, 0.17], [-0.432, 0.3, 1]]), hz);
  back += line(cur(gE.slice(2, 7), false), w * 0.55, M.sheen) + (o.gapLit ? line(cur(gE, false), w * 0.8, mix(M.sheen, M.paperL, clamp(o.gapLit)), ` opacity="${f1(clamp(o.gapLit * 1.5))}"`) + line(cur(gE.slice(2, 7), false), w * 1.1, M.paperL, ` opacity="${f1(clamp(o.gapLit))}"`) : "");
  // veil strips that run over the hair from the flowers down
  if ((o.veil ?? "long") !== "none") back += [-1, 1].map((s) => sheet(cur(H([[s * 0.17, -0.6, 1], [s * 0.36, -0.5], [s * (s < 0 ? 0.5 : 0.56), -0.2, 1], [s * 0.42, -0.31], [s * 0.2, -0.475, 1]], -0.12)), { tone: "red", k: k * 0.8, seed: 12 + s, creases: 0, light: -s, box: bbox(H([[-0.7, -0.7], [0.7, 0]], 0)) })).join("");
  // ---- front: the face sheet
  let front = "", d, dark; const rimPts = c > 0 ? MESH.P.slice(MESH.rim).map((p, i) => pull(p[0], p[1], c, 200 + i)) : null;
  if (c > 0) { const q = clamp(c * 5), A = []; rimPts.forEach((p, i) => { const r = rimPts[(i + 1) % rimPts.length], m = (i + 0.5) / rimPts.length * faceFull.length, j = Math.floor(m), sm = L2(faceFull[j], faceFull[(j + 1) % faceFull.length], m - j), bow = [sm[0] * 1.012, sm[1] * 1.008]; A.push(F0(...p), F0(...L2(bow, L2(p, r, 0.5), q))); }); d = poly(A); } else d = cur(faceFull.map(([u, v, f]) => F0(u, v, f)));
  const off = [(-0.018 + 0.03 * sth) * k, 0.03 * k];
  front += path(d, M.ink, ` stroke="${M.ink}" stroke-width="${f1(w * 1.3)}" stroke-linejoin="round" transform="translate(${f1(off[0])} ${f1(off[1])})"`);
  const id = uid("f"), half = (s) => [F0(0, -0.6), F0(s * 0.6, -0.6), F0(s * 0.6, 0.7), F0(0, 0.7)], lit = yaw >= 0 ? 1 : -1;
  front += `<path id="${id}p" d="${d}" fill="${M.paper}"/><clipPath id="${id}"><use href="#${id}p"/></clipPath><g clip-path="url(#${id})">` + path(poly(half(lit)), mix(M.paper, M.paperS, 0.16 + Math.abs(sth) * 0.5)) + path(poly([F0(0, 0.16), F0(-lit * 0.6, 0.16), F0(-lit * 0.6, 0.7), F0(0, 0.7)]), mix(M.paper, M.paperS, 0.14)) + path(poly([F0(0, 0.16), F0(lit * 0.6, 0.16), F0(lit * 0.6, 0.7), F0(0, 0.7)]), mix(M.paper, M.paperS, 0.36 + Math.abs(sth) * 0.5));
  // shadow of the hair along the hairline
  front += c > 0.2 ? "" : path(cur([...[[0, -0.44, 1], [-0.13, -0.33], [-0.25, -0.245], [-0.345, -0.12], [-0.38, 0.1, 1], [-0.345, 0.13, 1], [-0.318, 0.0], [-0.295, -0.095], [-0.225, -0.185], [-0.115, -0.27], [0, -0.385, 1], [0.115, -0.283], [0.232, -0.198], [0.305, -0.1], [0.33, 0, 1], [0.4, 0, 1], [0.33, -0.15], [0.25, -0.245], [0.13, -0.33]].map(([u, v, f]) => F0(u, v, f))]), mix(M.paperS, M.crease, 0.35), c > 0 ? ` opacity="${f1(10 - c * 50) / 10}"` : "");
  let facB = ""; if (c > 0) {                                                                                     // facets over the paint: she is still herself under them
    const P = MESH.P.map((p, i) => i >= MESH.rim ? rimPts[i - MESH.rim] : pull(p[0], p[1], c, 60 + i)), S = P.map(([u, v]) => F0(u, v)); let dk = ["", "", ""], lt = "", ln = "", ll = "";
    MESH.T.forEach(([a, b, e], i) => { const v = hash(i * 7.7 + 3) * 2 - 1, p = poly([S[a], S[b], S[e]]); if (v > 0.62) dk[2] += p; else if (v > 0.25) dk[1] += p; else if (v > -0.1) dk[0] += p; else if (v < -0.5) lt += p; if (hash(i * 3.9) > 0.35) { ln += poly([S[a], S[e]], false); ll += poly([S[a], S[e]], false); } });
    front += dk.map((q, i) => path(q, mix(M.crease, M.ink, i * 0.1), ` opacity="${f1(c * [0.22, 0.48, 0.8][i] * 100) / 100}"`)).join("") + path(lt, M.paperL, ` opacity="${f1(c * 80) / 100}"`); facB = path(dk[1] + dk[2], M.paperS, ` opacity="${f1(c * 70) / 100}" style="mix-blend-mode:multiply"`) + line(ln, Math.max(1.2, w * 0.3), mix(M.crease, M.ink, 0.35), ` opacity="${f1(c * 8) / 10}"`) + line(ll, Math.max(1, w * 0.22), M.paperL, ` opacity="${f1(c * 7) / 10}" transform="translate(${f1(w * 0.35)} ${f1(w * 0.25)})"`);
  }
  // paint: cheeks, brows, eyes, smile
  const cheek = (s) => cur(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return Fc(s * 0.222 + Math.cos(a) * 0.09, 0.195 + Math.sin(a) * 0.092); }));
  front += path(cheek(-1) + cheek(1), M.cheek, ` opacity=".9"`);
  const px = 2 / k, q2 = (v) => Math.round(v / px) * px, [lx, ly] = o.look ?? [0, 0], lk = [q2(lx * 0.045), q2(ly * 0.02)];
  for (const s of [-1, 1]) {
    const e = (pts) => cur(pts.map(([u, v, f]) => Fc(s * -u, v, f)));                                   // typed for the screen-left eye
    front += path(e([[-0.315, -0.075, 1], [-0.225, -0.136], [-0.13, -0.137], [-0.04, -0.098, 1], [-0.13, -0.119], [-0.222, -0.114]]), M.ink);
    const iw = uid("e"), wh = e([[-0.302, 0.002, 1], [-0.235, -0.03], [-0.165, -0.034], [-0.105, -0.004], [-0.07, 0.042, 1], [-0.135, 0.049], [-0.215, 0.044]]);
    front += path(e([[-0.362, -0.034, 1], [-0.275, -0.057], [-0.185, -0.07], [-0.102, -0.034], [-0.044, 0.056, 1], [-0.13, 0.07], [-0.215, 0.068], [-0.29, 0.034]]), M.ink) + `<clipPath id="${iw}"><path d="${wh}"/></clipPath>` + path(wh, M.paperL) + `<g clip-path="url(#${iw})">` + path(cur(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return Fc(s * 0.182 + lk[0] + Math.cos(a) * 0.066, 0.004 + lk[1] + Math.sin(a) * 0.082); })), E.iris) + `</g>`;
  }
  const lip = [[-0.135, 0.245, 1], [-0.07, 0.28], [0, 0.288], [0.07, 0.28], [0.135, 0.245, 1], [0.085, 0.318], [0, 0.342], [-0.085, 0.318]];
  front += path(cur(lip.map((p) => Fc(...p))), M.plip) + line(cur([[-0.128, 0.249], [-0.065, 0.293], [0, 0.306], [0.065, 0.293], [0.128, 0.249]].map((p) => Fc(...p)), false), w * 0.34, M.redDD);
  front += facB;
  // the two folds
  const foldL = (a, b, m) => cur([Fc(...a), Fc(...m), Fc(...b)], false), f1d = foldL([0, -0.43], [0, 0.51], [0, 0.04]), f2d = foldL([-0.36, 0.172], [0.36, 0.172], [0, 0.16]);
  front += line(f1d, w * 0.42, M.crease) + line(f1d, w * 0.24, M.paperL, ` transform="translate(${f1(w * 0.36)} 0)"`) + line(f2d, w * 0.3, M.crease, ` opacity=".6"`);
  if (o.tear > 0) {                                                                                // painted: flat, outlined, stuck to the paper; drawn on, then it runs
    const T = clamp(o.tear), way = [[-0.172, 0.075], [-0.196, 0.15], [-0.188, 0.22], [-0.206, 0.29], [-0.192, 0.335]], at = (u) => { const m = u * (way.length - 1), i = Math.min(way.length - 2, Math.floor(m)); return L2(way[i], way[i + 1], m - i); }, h = clamp(T / 0.22), run = ez((T - 0.18) / 0.82), p = at(run), r = 0.042 * (0.35 + 0.65 * h);
    if (run > 0.02) { const L = Array.from({ length: 8 }, (_, i) => at(run * i / 7)); front += line(cur(L.map((p) => Fc(...p)), false), w * 1.5, mix(M.paperS, "#5f86c4", 0.55)) + line(cur(L.map((p) => Fc(...p)), false), w * 0.6, E.tear); }
    const dr = cur([[0, -1.9, 1], [0.62, -0.5], [0.92, 0.3], [0.55, 0.95], [0, 1.12], [-0.55, 0.95], [-0.92, 0.3], [-0.62, -0.5]].map(([a, b, f]) => Fc(p[0] + a * r, p[1] + b * r, f))); front += path(dr, "#8fb4e4", ` stroke="${M.ink}" stroke-width="${f1(w * 0.6)}" stroke-linejoin="round"`) + path(cur([[-0.45, 0.1], [-0.2, -0.7], [-0.12, 0.2], [-0.25, 0.6]].map(([a, b]) => Fc(p[0] + a * r, p[1] + b * r))), E.tear);
  }
  // light edge of the sheet on the lit side, ink
  front += `<path d="${d}" fill="none" stroke="${M.paperL}" stroke-width="${f1(w * 1.5)}" transform="translate(${f1(lit * w * 0.8)} ${f1(-w * 0.5)})"/></g>` + pen(d, w * 0.95, 4);
  // flowers + leaves
  const fl = [[-0.27, -0.5, 0.122, -20], [0.21, -0.585, 0.122, 30], [-0.035, -0.555, 0.125, 4]];
  const lf = (u, v, a) => { const p = Q(u, v, 0.02), g = (x, y) => add(p, rot([x * k, y * k], [0, 0], a + spin)); return shape(cur([[...g(0, 0), 1], g(0.06, -0.045), [...g(0.14, 0), 1], g(0.06, 0.045)]), M.gold, w * 0.7, 2, line(cur([g(0.01, 0), g(0.06, 0.004), g(0.12, 0)], false), w * 0.3, M.goldD)); };
  front += lf(-0.3, -0.4, 105) + lf(0.13, -0.5, 60) + fl.map(([u, v, r, a], i) => { const p = Q(u, v, 0.02); return flower(p[0], p[1], r * k, i, a + spin + sh.d(20 + i) * 6); }).join("");
  const at = { crown: Q(0, -0.5, 0), chin: F0(0, 0.5), mouth: F0(0, 0.3), eyeL: F0(-0.18, 0.01), eyeR: F0(0.18, 0.01), ear: Q(-0.45, 0.1, hz), gap: Q(-0.38, 0.12, hz), cheekL: F0(-0.22, 0.2), neckTop: Q(0, 0.42, 0), center: [X0, Y0] };
  if (o.log !== false) logHead({ owner: "mei", head: [X0, Y0], rot: ro, headH: k, headW: 0.9 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: Q(0, 0.75, 0), view: "front", hidden: true });
  if (o.burn > 0) { const b = clamp(o.burn), c0 = lerp(0.62, -0.75, b), ln = [F0(-0.75, c0 + 0.5), F0(-0.3, c0 + 0.14), F0(0.1, c0 + 0.05), F0(0.4, c0 - 0.22), F0(0.75, c0 - 0.4)], z = { line: ln, side: Q(-0.1, -1.6, 0), t, k: k * 0.8, seed: 5 }; return { back: burnAway({ svg: back, ...z, sparks: 0 }), front: burnAway({ svg: front, ...z, sparks: 8, flames: 0.5 * clamp(b * 5) }), at }; }
  return { back, front, at };
}
const hemBand = (a, b, w, s) => line(poly([add(a, [0, -w * 1.1]), add(b, [0, -w * 1.1])], false), w, M.gold);
const neck = (a, b, k, w) => { const h = 0.105 * k, c = [[a[0] - h, a[1], 1], [a[0] + h, a[1], 1], [b[0] + h, b[1], 1], [b[0] - h, b[1], 1]], y = lerp(a[1], b[1], 0.62), x = lerp(a[0], b[0], 0.62); return shape(poly(c), M.bamboo, w, 3, path(poly([c[0], L2(c[0], c[1], 0.36), L2(c[3], c[2], 0.36), c[3]]), M.bambooD, ` opacity=".6"`) + path(poly([[a[0] - h, a[1]], [a[0] + h, a[1]], [a[0] + h, lerp(a[1], b[1], 0.42)], [a[0] - h, lerp(a[1], b[1], 0.52)]]), M.ink, ` opacity=".55"`)) + shape(poly([[x - h * 1.25, y - h * 0.28], [x + h * 1.25, y - h * 0.28], [x + h * 1.25, y + h * 0.28], [x - h * 1.25, y + h * 0.28]]), M.paperS, w * 0.7, 5, line(`M${f1(x - h * 1.3)},${f1(y)}h${f1(h * 2.6)}`, w * 0.35, M.crease)); };

// nearly flat from the side (bride-sheet, right figure): a thin bent sheet with a third of the painted face on it. Faces right; yaw -90 = left.
function sideHead(o) {
  const k = o.k ?? 300, w = inkW(k), fx = (o.yaw ?? 90) < 0 ? -1 : 1, t = o.t ?? 0, sh = shiver(t, o.stops ?? []), ro = (o.roll ?? 0) + sh.d(1) * 0.6, X0 = o.x ?? 540, Y0 = o.y ?? 960, C = [534, 92], P = (x, y, f) => { const r = rot([X0 + fx * (x - C[0]) / 113 * k, Y0 + (y - C[1]) / 113 * k], [X0, Y0], ro); if (f) r.push(1); return r; }, D = (pts, cl = true) => cur(pts.map((p) => P(...p)), cl);
  let back = "", front = "", G = o.motifs; if (!G) { G = motifs(); back += G.defs; }
  if ((o.veil ?? "long") !== "none") back += path(D([[500, 44, 1], [512, 60], [528, 130], [526, 262, 1], [500, 260], [494, 120]]), M.redDD) + sheet(D([[500, 44, 1], [507, 60], [507, 190, 1], [488, 174], [468, 170, 1], [474, 140], [492, 72]]), { tone: "red", k, seed: 3, box: bbox([P(460, 40), P(520, 270)]), creases: [[...P(500, 44), ...P(486, 176)]], extra: [[495, 112, 0.17, -62], [488, 158, 0.18, 25]].map(([x, y, r, a]) => { const p = P(x, y); return G.put("c", p[0], p[1], r * k, a * fx + ro, fx); }).join("") });
  back += shape(D([[521, 13], [538, 20], [544, 38], [536, 58], [516, 64], [502, 50], [500, 30], [508, 18]]), M.hair, w, 3, path(D([[503, 34], [509, 20], [521, 15.5], [534, 21], [521, 20], [511, 25]]), M.sheen));
  front += shape(D([[530, 42], [552, 48], [561, 60], [564, 72, 1], [553, 84], [549, 104], [545, 126], [540, 141, 1], [524, 122], [515, 96], [516, 70]]), M.hair, w, 5, path(D([[551, 54, 1], [541, 74], [538, 104, 1], [545, 80]]), M.sheen));
  const fd = D([[564, 66, 1], [567, 90], [565, 116], [557, 138], [548, 148, 1], [538, 138, 1], [545, 122], [549, 100], [553, 82]]);
  const id = uid("f"), lk = o.look ?? [0, 0];
  front += path(fd, M.ink, ` transform="translate(${f1(-fx * 0.02 * k)} ${f1(0.025 * k)})" stroke="${M.ink}" stroke-width="${f1(w)}"`) + `<clipPath id="${id}"><path d="${fd}"/></clipPath>` + path(fd, M.paper) + `<g clip-path="url(#${id})">` + path(D([[564, 60, 1], [553, 82], [549, 100], [545, 122], [536, 140, 1], [541, 142, 1], [549, 124], [553, 101], [557, 84]]), mix(M.paperS, M.crease, 0.3)) + path(D([[552, 108], [557, 107], [559, 115], [556, 123], [550, 124], [546, 119]]), M.cheek) + line(D([[551, 89], [557, 85.5], [563, 88]], false), w * 0.6, M.ink) + path(D([[549, 97, 1], [555, 92], [562, 93], [566, 97, 1], [563, 104], [557, 103]]), M.ink) + path(D([[553, 97.5, 1], [557, 95.5], [561.5, 97.5], [563, 101, 1], [558, 101]]), M.paperL) + path(D([[556.5 + lk[0], 96], [561 + lk[0], 95.5], [562 + lk[0], 99.5], [559 + lk[0], 102.5], [556.5 + lk[0], 100]]), E.iris) + path(D([[553, 121, 1], [557.5, 126], [564, 128, 1], [560, 134.5], [555.5, 130]]), M.plip) + `<path d="${fd}" fill="none" stroke="${M.paperL}" stroke-width="${f1(w * 1.4)}" transform="translate(${f1(-fx * w)} 0)"/></g>` + pen(fd, w * 0.95, 4);
  const f = (x, y, r, a) => { const p = P(x, y); return flower(p[0], p[1], r * k, a, a); }; front += shape(D([[524, 58, 1], [532, 62], [524, 71, 1], [519, 64]]), M.gold, w * 0.7, 2) + f(544, 36, 0.095, 40) + f(527, 46, 0.12, 10);
  const at = { crown: P(536, 36), chin: P(548, 148), mouth: P(560, 128), eyeL: P(558, 98), eyeR: P(558, 98), ear: P(530, 110), neckTop: P(534, 138), center: [X0, Y0] };
  if (o.log !== false) logHead({ owner: "mei", head: [X0, Y0], rot: ro, headH: k, headW: 0.6 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P(534, 160), view: "side", hidden: true });
  return { back, front, at };
}

// ---------------------------------------------------------------- GLOVES. Units hh, wrist 0,0, the hand points along +x, thumb side = -y (flipped by `side`). One mitten, a clear thumb, short round lobes.
const GL = {
  hang: { out: [[-0.03, -0.12, 1], [0.05, -0.15], [0.1, -0.165], [0.2, -0.2], [0.27, -0.2], [0.29, -0.15], [0.25, -0.115], [0.2, -0.095, 1], [0.3, -0.1], [0.42, -0.085], [0.5, -0.03], [0.51, 0.04], [0.44, 0.115], [0.3, 0.145], [0.12, 0.14], [-0.03, 0.115, 1]], notch: [], ringAt: [[0.36, -0.098], [0.37, 0.135]], tip: [0.51, 0] },
  offer: { out: [[-0.03, -0.1, 1], [0.06, -0.14], [0.17, -0.2], [0.28, -0.265], [0.365, -0.265], [0.37, -0.205], [0.3, -0.155], [0.235, -0.12, 1], [0.36, -0.13], [0.47, -0.11], [0.53, -0.07], [0.52, -0.035, 1], [0.57, -0.02], [0.59, 0.02], [0.555, 0.058, 1], [0.545, 0.1], [0.48, 0.135], [0.3, 0.15], [0.12, 0.145], [-0.03, 0.11, 1]], notch: [[[0.52, -0.035], [0.39, -0.03]], [[0.555, 0.058], [0.4, 0.056]]], ringAt: [[0.43, -0.032], [0.435, 0.057]], tip: [0.59, 0.02] },
  lay: { out: [[-0.03, -0.12, 1], [0.05, -0.18], [0.16, -0.215], [0.32, -0.2], [0.48, -0.165], [0.6, -0.1], [0.68, 0.0], [0.695, 0.09], [0.65, 0.115], [0.622, 0.085, 1], [0.63, 0.17], [0.575, 0.225], [0.49, 0.2, 1], [0.46, 0.235], [0.38, 0.235], [0.24, 0.185], [0.1, 0.135], [-0.03, 0.09, 1]], notch: [[[0.622, 0.085], [0.52, -0.01]], [[0.49, 0.2], [0.415, 0.095]]], ringAt: [[0.56, -0.02], [0.47, 0.1]], tip: [0.68, 0.08], thumb: [[0.06, 0.06], [0.16, 0.1], [0.25, 0.17], [0.31, 0.24], [0.28, 0.295], [0.2, 0.28], [0.11, 0.21], [0.05, 0.13]] },
  hold: { out: [[-0.03, -0.1, 1], [0.08, -0.15], [0.22, -0.17], [0.38, -0.15], [0.5, -0.1], [0.525, -0.04], [0.49, -0.015, 1], [0.54, 0.015], [0.535, 0.075], [0.48, 0.09, 1], [0.5, 0.13], [0.45, 0.17], [0.3, 0.17], [0.12, 0.145], [-0.03, 0.1, 1]], notch: [[[0.49, -0.015], [0.4, -0.02]], [[0.48, 0.09], [0.39, 0.075]]], ringAt: [[0.4, -0.02], [0.39, 0.075]], tip: [0.53, 0.03], thumb: [[0.03, -0.1], [0.12, -0.115], [0.22, -0.07], [0.32, -0.015], [0.35, 0.05], [0.29, 0.085], [0.2, 0.06], [0.1, 0.02], [0.03, -0.02]] },
  hangRing: { out: [[-0.03, -0.12, 1], [0.05, -0.15], [0.12, -0.18], [0.22, -0.205], [0.29, -0.19], [0.29, -0.14], [0.2, -0.105, 1], [0.32, -0.12], [0.42, -0.115], [0.47, -0.08], [0.455, -0.042, 1], [0.51, -0.03], [0.525, 0.005], [0.47, 0.045, 1], [0.48, 0.085], [0.42, 0.13], [0.28, 0.145], [0.12, 0.14], [-0.03, 0.115, 1]], notch: [[[0.455, -0.042], [0.36, -0.045]], [[0.47, 0.045], [0.36, 0.045]]], ringAt: [[0.345, 0.045], [0.33, 0.142]], tip: [0.525, 0] },
}; GL.flat = GL.lay; GL.reach = GL.offer; GL.open = GL.offer;
export function brideGlove(pose, o = {}) {
  const g = pose === "hang" && o.ring > 0 ? GL.hangRing : GL[pose] ?? GL.hang, k = o.k ?? 300, w = inkW(k), a = o.ang ?? 0, sd = o.side ?? 1, P = (u, v, f) => { const r = add([o.x, o.y], rot([u * k, v * sd * k], [0, 0], a)); if (f) r.push(1); return r; }, D = (p, c = true) => cur(p.map((q) => P(...q)), c), d = D(g.out);
  const down = rot([0, 1], [0, 0], -a), sx = down[0] * 0.05, sy = down[1] * 0.05 * sd;                        // the shadow lies on the lower side, whatever way the hand points
  const body = shape(d, M.gloveS, w, 6, path(D(g.out.map(([u, v, f]) => [u - sx, v - sy, f])), M.glove) + path(D([[-0.05, -0.2, 1], [0.03, -0.2, 1], [0.05, 0], [0.03, 0.2, 1], [-0.05, 0.2, 1]]), M.gloveS)) + g.notch.map(([p, q]) => line(D([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.012], q], false), w * 0.62, mix(M.gloveS, M.ink, 0.55))).join("");
  const bc = (x, e = 0) => D([[0.012, -0.158 + e], [-0.034, -0.125 + e], [-0.062, -0.065], [-0.07, 0], [-0.062, 0.065], [-0.034, 0.125 - e], [0.012, 0.158 - e]].map(([u, v]) => [u + x, v]), false), bangle = line(bc(0), 0.06 * k + w * 1.9, M.ink) + line(bc(0), 0.06 * k, M.gold) + line(bc(-0.018, 0.008), 0.018 * k, M.goldD) + line(bc(0.014, 0.03), 0.014 * k, M.goldL);
  const [r0, r1] = g.ringAt, tip = [lerp(r0[0], r1[0], 0.5) + 0.13, lerp(r0[1], r1[1], 0.5)], rg = clamp(o.ring ?? 0), sl = (1 - rg) * 0.12; let ring = "";
  if (rg > 0) { const A = [r0[0] + sl, r0[1] - 0.012], B = [r1[0] + sl, r1[1] + 0.012], nn = unit(sub(B, A)), mm = [nn[1], -nn[0]], q = (u, h) => [lerp(A[0], B[0], u) + mm[0] * h, lerp(A[1], B[1], u) + mm[1] * h], dd = D([q(-0.06, 0), q(0.25, 0.013), q(0.5, 0.017), q(0.75, 0.013), q(1.06, 0)], false); ring = line(dd, 0.046 * k + w * 1.25, M.ink) + line(dd, 0.046 * k, E.ring) + line(D([q(0.02, -0.01), q(0.5, 0.004), q(0.98, -0.01)], false), 0.012 * k, E.ringD) + line(D([q(0.2, 0.024), q(0.45, 0.03)], false), 0.014 * k, E.ringL); }
  const th = g.thumb ? shape(D(g.thumb), M.glove, w, 8) : "";
  const at = { wrist: [o.x, o.y], tip: P(...g.tip), palm: P(0.28, 0), grip: P(0.3, 0.05), ringBase: P(lerp(r0[0], r1[0], 0.5), lerp(r0[1], r1[1], 0.5)), ringTip: P(...tip), thumb: g.thumb ? P(...g.thumb[4]) : P(0.3, -0.22) };
  return pose === "lay" || pose === "flat" ? { under: pose === "lay" ? th : "", over: body + ring + bangle, at } : pose === "hold" ? { under: body + ring + bangle, over: th, at } : { under: "", over: body + ring + bangle, at };
}

// ---------------------------------------------------------------- THE ARM: a stiff wide paper sleeve (two folded panels) that hangs open at the cuff, bamboo + cream forearm, bangle, glove
const PANG = { hang: 0, offer: 0, reach: 0, open: 0, hold: 0, lay: 0, flat: 0 };
export function brideArm(o = {}) {
  const k = o.k ?? 300, w = inkW(k), S = o.from, W = o.to, sd = o.side ?? (W[0] >= S[0] ? 1 : -1), pose = o.pose ?? "hang", seed = o.seed ?? 3, a = unit(sub(W, S)), ph = sd > 0 ? [-a[1], a[0]] : [a[1], -a[0]], G = o.motifs ?? motifs(), sh = shiver(o.t ?? 0, o.stops ?? []);
  const v = clamp(Math.abs(a[1])) ** 1.4, op = unit(L2(L2(ph, [0, 1], 0.55 * (1 - v)), ph, v)), Wd = sh.d(seed) * 0.02 * k, C = add(W, a, -0.2 * k), up = lerp(0.2, 0.4, v) * k, dn = lerp(1.08, 0.46, v) * k + Wd, Ct = add(C, op, -up), Cb = add(C, op, dn), St = add(S, op, lerp(-0.06, -0.2, v) * k), Sb = add(add(S, op, 0.3 * k), a, 0.05 * k), bend = (o.bend ?? 0) * k, Et = add(L2(St, Ct, 0.5), op, -0.03 * k - bend), Eb = add(L2(Sb, Cb, 0.5), op, 0.03 * k - bend * 0.7);
  const front = [St, Et, Ct, Cb, Eb, Sb].map((p) => [...p, 1]), far = add(a, op, 0.12), back = [Ct, add(Ct, far, 0.1 * k), add(L2(Ct, Cb, 0.55), far, 0.2 * k), add(Cb, far, 0.11 * k), Cb].map((p, i) => [...p, i === 0 || i === 4 || i === 3 ? 1 : 0]);
  let s = o.motifs ? "" : G.defs; const angA = Math.atan2(a[1], a[0]) / rad;
  let lining = shape(cur(back), M.redDD, w, seed, path(poly([Ct, L2(Ct, Cb, 0.4), add(L2(Ct, Cb, 0.6), far, 0.3 * k), add(Ct, far, 0.2 * k)]), mix(M.redDD, M.ink, 0.4)));
  // forearm: from inside the opening to the wrist
  const fa = o.burn > 0 ? L2(S, W, 0.2) : add(C, a, -0.06 * k), gA = o.ang ?? (pose === "open" ? (sd > 0 ? angA * 0.35 : 180 + (((angA + 360) % 360) - 180) * 0.35) : angA), q = 0.108 * k, n0 = [-a[1], a[0]]; const fore = shape(poly([add(fa, n0, -q * 0.95), add(add(W, a, 0.02 * k), n0, -q), add(add(W, a, 0.02 * k), n0, q), add(fa, n0, q * 0.95)]), mix(M.glove, M.gloveS, 0.35), w, 4, path(poly([add(fa, n0, -q * 2), add(fa, n0, q * 2), add(add(fa, a, 0.1 * k), n0, q * 2), add(add(fa, a, 0.14 * k), n0, -q * 2)]), mix(M.gloveS, M.ink, 0.3)));
  const gl = brideGlove(pose, { x: W[0], y: W[1], ang: gA, k, side: pose === "hang" ? -sd : sd, ring: o.ring });
  // sleeve front
  const cx = lerp(0.5, 0.46, v), mid = L2(L2(St, Ct, lerp(0.7, 0.62, v)), L2(Sb, Cb, lerp(0.7, 0.62, v)), lerp(0.36, 0.52, v)), big = lerp(0.36, 0.34, v) * k, bd = unit(sub(Cb, Ct)), bl = len(sub(Cb, Ct)), on = (u, e) => add(add(Ct, bd, u * bl), a, -e * k), pAng = Math.atan2(bd[1], bd[0]) / rad + (sd > 0 ? -90 : 90), uA = v > 0.75 ? 0 : clamp((0.75 - v) / 0.4) * (sd > 0 ? 14 : -14);
  const deep = mix(M.redD, M.ink, 0.35); let g = path(poly([Et, Eb, Cb, Ct]), M.redL, ` opacity=".28"`) + path(poly([St, Et, Eb, Sb]), M.redD, ` opacity=".6"`) + path(poly([L2(Et, Eb, 0.62), Eb, Cb, L2(Ct, Cb, 0.8)]), M.redD, ` opacity=".55"`) + [0.22, 0.42].map((u) => line(poly([L2(St, Sb, u), L2(L2(St, Sb, u), L2(Ct, Cb, u * 1.2), 0.42)], false), w * 0.45, deep)).join("");
  g += line(poly([Et, Eb], false), w * 0.45, deep);
  g += G.put("p", ...mid, big, uA) ; const hangs = pose === "hang"; if (!hangs) g += G.put("c", ...on(0.72, 0.24), 0.19 * k, pAng * 0.5, sd);
  const nW = Math.max(3, Math.round(bl / (0.2 * k))); if (hangs) for (let i = 0; i < nW; i++) g += G.put("v", ...on((i + 0.5) / nW, 0.085), 0.125 * k, pAng);
  if (hangs) for (let i = 0; i < nW; i++) if (i % 2 === 0) g += G.put("f", ...on((i + 0.5) / nW, 0.23), 0.1 * k, pAng);
  g += line(poly([on(-0.2, 0.045), on(1.2, 0.045)], false), 0.09 * k + w * 0.9, deep) + line(poly([on(-0.2, 0.045), on(1.2, 0.045)], false), 0.09 * k, M.gold) + line(poly([on(-0.2, 0.066), on(1.2, 0.066)], false), 0.016 * k, M.goldL) + line(poly([add(St, op, 0.05 * k), add(Et, op, 0.05 * k), add(Ct, op, 0.05 * k)], false), w * 1.1, M.redL);
  const slv = shape(cur(front), M.red, w, seed + 1, g);
  let sleeve = slv; if (o.burn > 0) { const b = clamp(o.burn), z = { line: [on(-0.5, lerp(-0.05, 0.75, b)), on(0.5, lerp(-0.12, 0.9, b)), on(1.5, lerp(0.05, 0.7, b))], side: S, t: o.t ?? 0, k: k * 0.8, seed }; sleeve = burnAway({ svg: slv, ...z, flames: 0.5 }); lining = burnAway({ svg: lining, ...z, sparks: 0 }); }
  const base = s + lining + fore, hold = pose === "hold", under = hold ? base + gl.under + (o.cover ? "" : sleeve) : gl.under, over = hold ? gl.over + (o.cover ? sleeve : "") : base + gl.over + sleeve;
  const el = L2(S, W, 0.5), own = `mei.${sd < 0 ? "L" : "R"}`;
  if (o.log !== false) { logArm({ owner: own, shoulder: S, elbow: add(el, op, -bend), wrist: W, k: 1, headH: k, headW: 0.9 * k, handLen: 0.5 * k, sleeveW: 0.5 * k, cuff: C, glove: W, edge: !!o.edge, stiff: true }); logHand({ owner: own, wrist: W, tip: gl.at.tip, grip: gl.at.grip, pose, headH: k, big: true, touch: o.touch, holds: o.holds, reach: o.reach }); }
  return { under, over, svg: under + over, parts: { base, sleeve, glove: gl }, at: { ...gl.at, cuff: C, shoulder: S } };
}

// ---------------------------------------------------------------- white paper lace: one cape half between a neck edge and an outer edge, the holes are really cut out
const along = (L, u) => { const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + len(sub(L[i], L[i - 1]))); const T = clamp(u) * D[D.length - 1]; let i = 1; while (i < L.length - 1 && D[i] < T) i++; return L2(L[i - 1], L[i], (T - D[i - 1]) / (D[i] - D[i - 1] || 1)); };
function cape(inner, outer, { n = 5, k, seed = 1, bulge = [0, 0], puff = 0.09 }) {
  const w = inkW(k), P = (a, r) => { const p = L2(along(inner, a), along(outer, a), r), b = (1 - a) ** 2 * 4 * r * (1 - r); return [p[0] + bulge[0] * b, p[1] + bulge[1] * b]; };
  const E1 = [], out = []; for (let i = 0; i <= 6; i++) out.push([...P(0, i / 6), i === 0 || i === 6 ? 1 : 0]);
  for (let i = 0; i < n; i++) { const a = P(i / n, 1), b = P((i + 1) / n, 1), m = P((i + 0.5) / n, 0.85), d = unit(sub(P((i + 0.5) / n, 1), m)); for (const [u, h] of [[0.18, 0.75], [0.5, 1], [0.82, 0.75]]) E1.push(add(L2(a, b, u), d, h * puff * k)); E1.push([...b, 1]); }
  out.push(...E1); for (let i = 5; i >= 0; i--) out.push([...P(1, i / 6), i === 0 ? 1 : 0]); for (let i = 5; i > 0; i--) out.push(P(i / 6, 0));
  // holes (key-I1b): almonds in even rows that radiate from the collar, spaced by length along each row, small at the collar and growing; at the rim a half-moon of almonds in every scallop.
  // A hole is only cut when all of it lies clearly inside the cape.
  let holes = ""; const off = (p) => { let inn = false, m = 1e9; for (let i = 0, j = out.length - 1; i < out.length; j = i++) { const a = out[j], b = out[i], v = sub(b, a), l = v[0] ** 2 + v[1] ** 2 || 1, u = clamp(((p[0] - a[0]) * v[0] + (p[1] - a[1]) * v[1]) / l); m = Math.min(m, len(sub(p, add(a, v, u)))); if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) inn = !inn; } return inn ? m : -m; };
  const drop = (c, d, l, wd) => { const e = [-d[1], d[0]], g = (x, y, f) => { const z = add(add(c, d, x), e, y); if (f) z.push(1); return z; }; if (l < 0.036 * k || [g(0, 0), g(l, 0), g(l * 0.65, wd / 2), g(l * 0.65, -wd / 2)].some((p) => off(p) < 0.013 * k)) return; holes += cur([g(0, 0, 1), g(l * 0.62, -wd * 0.5), g(l, 0), g(l * 0.62, wd * 0.5)]); };
  for (let i = 0; i < n; i++) { const c = (i + 0.5) / n, a = P(i / n, 1), b = P((i + 1) / n, 1), S = Math.min(len(sub(b, a)), 0.34 * k), t0 = unit(sub(b, a)), g0 = sub(P(c, 1), P(c, 0.7)), sg = t0[1] * g0[0] - t0[0] * g0[1] > 0 ? 1 : -1, d = [t0[1] * sg, -t0[0] * sg], o0 = add(L2(a, b, 0.5), d, -0.42 * S), m = S > 0.17 * k ? 5 : 3; for (let q = 0; q < m; q++) { const e = rot(d, [0, 0], (q / (m - 1) - 0.5) * 156); drop(add(o0, e, 0.12 * S), e, 0.37 * S, 0.2 * S); } }
  [0.1, 0.225, 0.365, 0.515, 0.675].forEach((r, j) => { const L = Array.from({ length: 25 }, (_, i) => P(i / 24, r)), tot = L.slice(1).reduce((q, p, i) => q + len(sub(p, L[i])), 0), l = (0.052 + 0.0165 * j) * k, m = Math.max(4, Math.round(tot / ((0.052 + 0.0145 * j) * k))); for (let i = 0; i < m; i++) { const p = along(L, (i + 0.5) / m); let c = 0, best = 1e9; for (let q = 0; q <= 24; q++) { const h = len(sub(L[q], p)); if (h < best) { best = h; c = q / 24; } } const d = unit(sub(P(c, r + 0.1), P(c, r - 0.1))), z = Math.min(l, len(sub(P(c, 1), P(c, 0))) * 0.15); drop(add(p, d, -z / 2), d, z, z * 0.6); } });
  const d = cur(out), id = uid("k"), sha = `<path d="${d}" fill="${M.redDD}" transform="translate(${f1(0.03 * k)} ${f1(0.055 * k)})" opacity=".85"/><path d="${d}" fill="${M.redDD}"/>`, sc = [0.32, 0.68].map((a) => { const p = P(a, 0), q = P(a, 1.1); return [...p, ...q]; }), bx = bbox(out); let fc = "";
  for (const [p, v] of facets([bx[0] - 9, bx[1] - 9, bx[2] + 9, bx[3] + 9], sc, seed)) if (v > 0.1) fc += path(poly(p), M.laceD, ` opacity="${f1(clamp(v) * 5.5) / 10}"`);
  return `${sha}<clipPath id="${id}"><path d="${d}${holes}" clip-rule="evenodd"/></clipPath><path d="${d}${holes}" fill="${M.lace}" fill-rule="evenodd" stroke="${mix(M.laceD, M.redDD, 0.6)}" stroke-width="${f1(w * 0.18)}"/><g clip-path="url(#${id})">${fc}${line(sc.map((c) => poly([[c[0], c[1]], [c[2], c[3]]], false)).join(""), w * 0.35, mix(M.laceD, M.ink, 0.25))}</g>${pen(d, w * 0.95, seed)}`;
}

// ---------------------------------------------------------------- THE SKIRT: a pleated sheet in (u across, v down), folded along `levels` = [{ v, L: [x, y], R: [x, y], sag }], shade[i] = band i lies in shade 0..1
const COLS = [[0, 0.115, 0], [0.115, 0.24, 1], [0.24, 0.345, 0], [0.345, 0.4, 2], [0.4, 0.795, 3], [0.795, 0.85, 2], [0.85, 0.93, 0], [0.93, 1, 1]];
function skirt(lv, k, G, o = {}) {
  const zg = o.zig ?? 0, w = inkW(k) * (o.thin ?? 1), nb = lv.length - 1, H0 = o.H ?? 2.95 * k,  deep = mix(M.redD, M.ink, 0.42);
  const lvl = (i, u) => { const l = lv[i], p = L2(l.L, l.R, u); return [p[0], p[1] + (l.sag ?? 0) * (1 - (2 * u - 1) ** 2)]; }, band = (v) => { let i = 0; while (i < nb - 1 && v > lv[i + 1].v) i++; return i; }, at = (v, u, i = band(v)) => L2(lvl(i, u), lvl(i + 1, u), (v - lv[i].v) / (lv[i + 1].v - lv[i].v));
  const W0 = (v) => len(sub(at(v, 1), at(v, 0)));
  const edge = (i, a = 0, b = 1, m = 8) => Array.from({ length: m + 1 }, (_, j) => lvl(i, lerp(a, b, j / m))), row = (v, i, a, b, m = 6) => Array.from({ length: m + 1 }, (_, j) => at(v, lerp(a, b, j / m), i));
  const MO = [["c", 0.6, 0.17, 0.2, 1], ["c", 0.57, 0.325, 0.22, -1], ["c", 0.71, 0.42, 0.14, 1], ["p", 0.6, 0.6, 0.37, 1], ["c", 0.27, 0.62, 0.27, 1], ["c", 0.09, 0.7, 0.17, -1], ["c", 0.18, 0.77, 0.15, 1], ["c", 0.93, 0.68, 0.17, 1], ["c", 0.88, 0.42, 0.1, -1], ["c", 0.2, 0.33, 0.13, 1], ...(o.more ?? [])];
  if (zg > 0.5) { MO[3] = ["p", 0.6, 0.715, 0.32, 1]; MO.splice(4, 2, ["c", 0.24, 0.74, 0.22, 1]); }
  let svg = ""; const put = (m, u, v, r, fx, i) => { const p = at(v, u, i), e = sub(at(v, u + 0.02, i), at(v, u - 0.02, i)), h = sub(at(v + 0.01, u, i), at(v - 0.01, u, i)), a = r * k / (0.04 * W0(v)), b = r * k / (0.02 * H0); return G.raw(m, e[0] * a * fx, e[1] * a * fx, h[0] * b, h[1] * b, p[0], p[1]); };
  for (let i = nb - 1; i >= 0; i--) {
    const v0 = lv[i].v, v1 = lv[i + 1].v, sd = o.shade?.[i] ?? 0, last = i === nb - 1, zig = last ? 0.018 * k : 0, bot = edge(i + 1, 0, 1, last ? 32 : 8).map((p, j) => last && j % 2 ? [p[0], p[1] + zig] : p), d = poly([...edge(i), ...bot.reverse()]), Lr = (a, b, col, op) => path(poly([...row(v0, i, a, b, 2), ...row(v1, i, a, b, 2).reverse()]), col, op < 1 ? ` opacity="${op}"` : ""); let g = "";
    for (const [a, b, ty] of COLS) { if (ty === 1) g += Lr(a, b, M.redD, 0.4); if (ty === 2) g += Lr(a, b, M.redD, 1); if (ty === 3) g += Lr(a, b, M.redL, 0.22); }
    // waves at the foot, back rows first
    const wv = (a, b, rows, r) => { for (let q = 0; q < rows; q++) { const v = 0.915 - (rows - 1 - q) * r * k * 0.56 / H0; if (v + r * k / H0 < v0 || v - r * k / H0 > v1) continue; const m = Math.max(1, Math.round((b - a) * W0(0.88) / (r * k * 1.86))); for (let j = q % 2 ? 0 : -0.5; j < m + 0.5; j++) g += put(q === rows - 1 ? "v" : "w", a + (b - a) * (j + 0.5) / m, v, r, 1, i); } };
    if (v1 > 0.66) { const c = uid("v"), wave = (a, b, rows, r) => { const cc = uid("v"); const s0 = g; g = ""; wv(a, b, rows, r); const mine = g; g = s0; if (mine) g += `<clipPath id="${cc}"><path d="${poly([...row(v0, i, a, b), ...row(v1, i, a, b).reverse()])}"/></clipPath><g clip-path="url(#${cc})">${mine}</g>`; }; wave(0.41, 0.785, zg > 0.5 ? 3 : 5, 0.2); wave(0.0, 0.11, 3, 0.16); wave(0.12, 0.236, 3, 0.17); wave(0.245, 0.34, 3, 0.17); wave(0.855, 0.93, 3, 0.16); wave(0.932, 1, 3, 0.16); }
    const mid = zg > 0 && !last, dark = zg > 0.5 && sd > 0.2; let gm = ""; if (!(mid && zg > 0.98)) for (const [m, u, v, r, fx] of MO) if (v + r * k * 0.8 / H0 > v0 && v - r * k * 0.8 / H0 < v1) gm += put(m, u, v, r, fx, i);
    
    g += mid && gm ? `<g opacity="${f1((1 - zg) * 100) / 100}">${gm}</g>` : gm; if (mid && !dark) { const p = at(lerp(v0, v1, 0.55), i % 4 ? 0.36 : 0.6, i), e = sub(lvl(i + 1, 1), lvl(i + 1, 0)); const n1 = unit(e), hb = (at(v1, 0.5, i)[1] - at(v0, 0.5, i)[1]) / k, rx = 0.3 * k * (i % 4 ? 1 : -1), ry = Math.min(0.24, hb * 0.95) * k; g += `<g opacity="${f1(zg * 100) / 100}">${G.raw("c", n1[0] * rx, n1[1] * rx, -n1[1] * ry, n1[0] * ry, p[0], p[1] - 0.02 * k)}</g>`; }
    if (!dark) for (let q = 0; q < 10; q++) { const v = 0.06 + q * 0.092; if (v > v0 && v < v1) for (const u of [0.372, 0.823]) { const p = at(v, u, i), e = sub(at(v, u + 0.01, i), p), h = sub(at(Math.min(v1, v + 0.013), u, i), p), f = 0.7 + v * 0.5; e[0] *= f * 0.75; g += path(poly([add(p, h, -f), add(p, e, f), add(p, h, f), add(p, e, -f)]), M.gold); } }
    // gold borders
    const vL = (u, a, b, wd) => { if (b > v0 && a < v1) g += line(poly([at(Math.max(a, v0), u, i), at(Math.min(b, v1), u, i)], false), wd * k * lerp(0.7, 1.2, (v0 + v1) / 2), M.gold, ` style="stroke-linecap:butt"`); }, hL = (v, a, b, wd) => { if (v > v0 && v <= v1) g += line(poly(row(v, i, a, b), false), wd * k, M.gold, ` style="stroke-linecap:butt"`); };
    const pad = (a, b, v2) => { if (v1 > v2) g += path(poly([...row(Math.max(v0, v2), i, a, b), ...row(v1, i, a, b).reverse()]), a > 0.39 && a < 0.42 ? M.redD : M.red); };
    pad(0, 0.345, 0.93); pad(0.85, 1, 0.93); pad(0.4, 0.795, 0.94); vL(0.407, 0, 0.952, 0.062); vL(0.788, 0, 0.952, 0.062);
    hL(0.94, 0.4, 0.795, 0.078); hL(0.932, 0.0, 0.112, 0.06); hL(0.932, 0.118, 0.238, 0.06); hL(0.932, 0.243, 0.342, 0.06); hL(0.932, 0.853, 1, 0.06);
    // pleats: dark side of every fold + its line; more of them near the waist
    for (const [a, b, op] of [[0.095, 0.12, 0.42], [0.215, 0.242, 0.42], [0.31, 0.347, 0.4], [0.93, 0.955, 0.35], [0.47, 0.485, 0.12], [0.66, 0.68, 0.12]]) g += Lr(a, b, deep, op);
    for (const u of [0.06, 0.12, 0.18, 0.242, 0.295, 0.347, 0.398, 0.797, 0.852, 0.93]) g += line(poly([at(v0, u, i), at(v1, u, i)], false), w * 0.42, deep);
    if (v0 < 0.35) for (const u of [0.45, 0.53, 0.61, 0.69, 0.745]) g += line(poly([at(v0, u, i), at(Math.min(v1, 0.2 + 0.18 * hash(u * 99)), u, i)], false), w * 0.36, deep, ` opacity=".8"`);
    if (last) for (let j = 0; j < 14; j++) if (j % 3 === 1) g += path(poly([at(0.955, j / 14, i), at(0.955, (j + 0.8) / 14, i), at(1, (j + 0.8) / 14, i), at(1, j / 14, i)].map((p, q) => q > 1 ? [p[0], p[1] + 9] : p)), deep, ` opacity=".45"`);
    if (sd > 0) g += path(d, deep, ` opacity="${f1(sd * 100) / 100}"`); if (sd < 0) g += path(poly([lvl(i, 0), lvl(i, 0.42), lvl(i + 1, 0.05), lvl(i + 1, 0)]), M.redL, ` opacity="${-sd}"`);
    if (nb > 1) g += (sd > 0 || last ? "" : line(poly(edge(i + 1), false), w * 0.9, M.redL, ` transform="translate(0 ${f1(-w * 0.8)})"`));
    if (nb > 1) { const nt = add(lvl(i, 0), sub(lvl(i, 1), lvl(i, 0)), 0.3), mt = lvl(i + 1, 0.62); if (sd > 0) g += path(poly([lvl(i, 0), lvl(i + 1, 0), nt]), M.redL, ` opacity=".3"`); else if (!last) g += path(poly([lvl(i, 1), lvl(i + 1, 1), mt]), deep, ` opacity=".3"`); }
    if (nb === 1) svg += shape(d, M.red, w, 20 + i, g); else { const c = uid("m"); svg += `<path id="${c}p" d="${d}" fill="${M.red}" stroke="${M.red}" stroke-width="1"/><clipPath id="${c}"><use href="#${c}p"/></clipPath><g clip-path="url(#${c})">${g}</g>` + line(poly(edge(i + 1), false), last ? 0 : w * 0.55, M.ink); if (i === 0) { const hem = edge(nb, 0, 1, 32).map((p, j) => j % 2 ? [p[0], p[1] + 0.018 * k] : p); svg += pen(poly([...lv.slice(0, -1).map((l, j) => lvl(j, 0)), ...hem, ...lv.slice(1, -1).map((l, j) => lvl(j + 1, 1)).reverse(), lvl(0, 1), ...edge(0).reverse().slice(1)]), w, 20); } }
  }
  return { svg, at };
}
const rod = (at, k, sag = 1) => { const w = inkW(k), R = Array.from({ length: 9 }, (_, i) => add(at(1, lerp(0.05, 0.955, i / 8)), [0, 0.095 * k])), d = cur(R, false); let s = line(d, 0.075 * k + w * 1.9, M.ink) + line(d, 0.075 * k, M.bamboo) + line(cur(R.map((p) => add(p, [0, 0.018 * k])), false), 0.026 * k, M.bambooD) + line(cur(R.map((p) => add(p, [0, -0.02 * k])), false), 0.013 * k, M.goldL, ` opacity=".7"`);
  for (const u of [0.03, 0.2, 0.36, 0.52, 0.7, 0.9]) { const p = along(R, u), q = along(R, u + 0.01), e = unit(sub(q, along(R, u - 0.01))), n = [-e[1], e[0]], b = u === 0.52 ? 0.075 : 0.045, h = u === 0.52 ? 0.075 : 0.058, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => add(add(p, e, x * b * k), n, y * h * k)); s += shape(poly(c), M.paperS, w * 0.65, 3, line(poly([L2(c[0], c[1], 0.5), L2(c[3], c[2], 0.5)], false), w * 0.4, M.crease) + (u === 0.52 ? line(poly([c[0], c[2]], false), w * 0.4, M.crease) : "")); } return s; };
const shoe = (p, k, s, seed) => { const w = inkW(k), g = (x, y, f) => [p[0] + s * x * k, p[1] + y * k, f]; return shape(cur([g(-0.2, -0.22, 1), g(0.16, -0.22, 1), g(0.23, -0.07), g(0.24, 0.0, 1), g(-0.2, 0.0, 1)]), M.red, w, seed, path(poly([g(-0.3, -0.04), g(0.3, -0.04), g(0.3, 0.04), g(-0.3, 0.04)]), M.redL) + path(poly([g(-0.3, -0.3), g(0.3, -0.3), g(0.1, -0.13), g(-0.3, -0.12)]), M.redDD, ` opacity=".7"`)); };

// ---------------------------------------------------------------- THE UPPER BODY (sheet px: collar button 238,182, chin 240,157, 118 px = 1 hh): long veil behind, jacket, lace cape, collar
const SP = 118;
function torso(T, k, G, sh, o = {}) {
  const w = inkW(k), P = (x, y, f) => { const r = T(x, y); if (f) r.push(1); return r; }, D = (pts, c = true) => cur(pts.map((p) => P(...p)), c), box = bbox([P(80, 0), P(400, 340)]), deep = mix(M.redD, M.ink, 0.4);
  const g3 = (x, y, r, a, m, fx) => { const p = P(x, y); return G.put(m, p[0], p[1], r * k, a, fx); };
  let veil = "";
  if (o.veil !== false) {
    const hp = o.head ?? ((x, y) => P(x, y)), fl = (s, x) => x;                                          // the veil hangs from the head (hp) and falls straight
    const v0 = hp(-0.42, -0.42), v1 = hp(0.4, -0.42), d = sh.d(4) * 0.9;
    veil += shape(cur([[...v0, 1], P(150, 120), P(132, 240), P(136, 318, 1), P(330, 318, 1), P(332, 240), P(312, 120), [...v1, 1]]), M.redDD, w, 3, [150, 172, 196, 262, 284, 304].map((x, i) => path(poly([P(lerp(x, 238, 0.35), 90), P(x, 320), P(x + 13, 320)]), i % 2 ? M.redD : mix(M.redDD, M.redD, 0.5))).join(""));
    const low = (pts, seed, cr, cl, lt) => turnG(sheet(cur(pts), { tone: "red", col: mix(M.red, M.redD, 0.3), k, seed, box, light: lt, creases: cr, extra: cl }), v0, d);
    const lA = hp(-0.3, -0.56), lB = hp(-0.5, -0.33), rA = hp(0.24, -0.56), rB = hp(0.47, -0.33);
    veil += low([P(120, 238, 1), P(104, 300, 1), P(122, 326, 1), P(148, 306, 1), P(142, 226, 1)], 31, [[...P(136, 236), ...P(122, 326)]], g3(134, 288, 0.12, -30, "c", 1), -1) + low([P(112, 190, 1), P(90, 250, 1), P(126, 274, 1), P(150, 256, 1), P(140, 176, 1)], 33, [[...P(138, 186), ...P(108, 262)]], g3(124, 238, 0.15, 24, "c", 1), -1);
    veil += low([[...lA, 1], lB, P(100, 192, 1), P(112, 201), P(128, 214), P(146, 219, 1), P(150, 150), hp(-0.4, -0.12)], 35, [[...lB, ...P(128, 214)]], g3(134, 138, 0.25, -44, "c", 1) + g3(126, 186, 0.22, 26, "c", 1) + line(cur([P(98, 186), P(112, 195), P(128, 208), P(150, 213)], false), 0.045 * k, M.gold), -1);
    veil += turnG(sheet(cur([[...rA, 1], rB, P(332, 120), P(346, 208, 1), P(334, 220), P(316, 214, 1), P(306, 140), hp(0.42, -0.12)]), { tone: "red", k, seed: 37, box, light: 1, creases: [[...rB, ...P(330, 216)]], extra: g3(322, 148, 0.2, 62, "c", -1) + g3(328, 188, 0.17, -28, "c", -1) + line(cur([P(350, 201), P(334, 212), P(312, 207)], false), 0.045 * k, M.gold) }), v1, -d) ;
  }
  // jacket: body, sash, two open fronts with gold corners
  let jac = shape(D([[196, 176, 1], [190, 230, 1], [196, 268, 1], [286, 268, 1], [292, 230, 1], [280, 176, 1]]), M.redD, w, 11, path(D([[214, 170, 1], [217, 270, 1], [264, 270, 1], [266, 170, 1]]), M.red) + g3(240, 233, 0.13, 0, "c", 1) + g3(240, 216, 0.1, 180, "c", 1) + line(D([[221, 170], [223, 270]], false) + line("", 0, "").slice(0, 0), w * 0.45, deep) + line(D([[232, 180], [233, 250]], false) + D([[251, 180], [250, 250]], false), w * 0.35, deep) + path(D([[190, 249, 1], [292, 249, 1], [292, 270, 1], [190, 270, 1]]), M.redD) + line(D([[190, 252], [292, 252]], false) + D([[190, 264], [292, 264]], false), 0.052 * k, M.gold));
  const coat = (s) => { const x = (v) => 240 + s * v, pts = [[x(6), 180, 1], [x(17), 236, 1], [x(20), 287, 1], [x(50), 287, 1], [x(56), 240, 1], [x(44), 180, 1]]; return shape(D(pts), M.red, w, 13 + s, path(D([[x(34), 180, 1], [x(36), 290, 1], [x(60), 290, 1], [x(60), 180, 1]]), M.redD, ` opacity=".7"`) + line(D([[x(9), 180, 1], [x(20), 236, 1], [x(23.5), 282.5, 1], [x(60), 282.5, 1]], false), 0.07 * k, M.gold) + g3(x(36), 268, 0.07, 0, "f", 1)); };
  jac += turnG(coat(-1), P(222, 200), sh.d(6) * 0.8) + turnG(coat(1), P(262, 200), sh.d(7) * 0.8);
  // cape + collar
  const inn = (s) => [[34, 171], [22, 179], [6, 187]].map(([x, y]) => P(240 + s * x, y)), outr = (s) => [[111, 256], [82, 255], [50, 249], [22, 234], [9, 214], [4, 192]].map(([x, y]) => P(240 + s * x * (s > 0 ? 0.93 : 1), y)), bl = (s) => sub(P(240 + s * 9, 175), P(240, 183));
  const caps = turnG(cape(inn(-1), outr(-1), { n: 5, k, seed: 3, bulge: bl(-1) }), P(206, 180), sh.d(8) * 0.9) + turnG(cape(inn(1), outr(1), { n: 5, k, seed: 9, bulge: bl(1) }), P(270, 180), -sh.d(9) * 0.9);
  const col = shape(D([[211, 153, 1], [209, 172], [222, 181], [238, 190, 1], [240, 175, 1], [226, 165, 1]]), M.red, w, 5, line(D([[213, 155, 1], [228, 166, 1], [240, 178, 1]], false), 0.055 * k, M.gold)) + shape(D([[269, 153, 1], [271, 172], [258, 181], [242, 190, 1], [240, 175, 1], [254, 165, 1]]), M.red, w, 6, line(D([[267, 155, 1], [252, 166, 1], [240, 178, 1]], false), 0.055 * k, M.gold));
  const nk = shape(D([[222, 138, 1], [258, 138, 1], [257, 178, 1], [223, 178, 1]]), M.bamboo, w, 3, path(D([[210, 130, 1], [270, 130, 1], [270, 160, 1], [210, 166, 1]]), mix(M.bambooD, M.ink, 0.5)) + line(D([[240, 160], [240, 180]], false), w * 0.4, M.bambooD)), bt = P(240, 184), collarBack = shape(D([[213, 150, 1], [226, 147], [254, 147], [267, 150, 1], [262, 172, 1], [218, 172, 1]]), M.redDD, w, 2);
  return { veil, jacket: jac, cape: caps, collar: collarBack + nk + col + flower(bt[0], bt[1], 0.088 * k, 1, -90) };
}
const JOIN = (a) => a.join("");
const ARMDEF = { hang: [-0.72, 1.93], offer: [1.24, 0.56], reach: [1.24, 0.56], open: [1.12, -0.2], hold: [0.95, 1.05], flat: [1, 0.9], lay: [0.9, 1.2] };

// stand, glide, sit, unfold share this figure. All of it hangs from the neck point N; the skirt is `lv`.
function figure(state, o) {
  const k = o.k ?? 200, t = o.t ?? 0, G = motifs(), sh = shiver(t, o.stops ?? []), sit = state === "sit", unf = state === "unfold", u = unf ? clamp(o.u ?? 1) : 1, zig = unf ? (o.zig ?? 1) : 0, st0 = unf ? 11 : 8;
  const h1 = seg(u, 0.72, 0.8), h2 = seg(u, 0.8, 0.88), lookD = unf ? seg(u, 0.92, 1) : 1, roll = -st0 * 0 + st0 * (unf ? lerp(0.55, 1, lookD) : 1) + (o.roll ?? 0);
  const X = o.x ?? 540, Y = o.y ?? 800, N = sub([X, Y], rot([0, -0.47 * k], [0, 0], st0)), cx = X - Math.sin(st0 * rad) * 0.0;                       // chin / neck point; x,y is the head centre at rest
  const T = (x, y) => [N[0] + (x - 240) / SP * k, N[1] + (y - 157) / SP * k], V = 1.1 + 0.3 * (o.tall ?? 0), yS = (y) => 262 + (y - 262) * V;
  // ---- skirt levels
  const S = [N[0], N[1]], lerpLv = (A, B, q) => A.map((a, i) => ({ v: a.v, L: L2(a.L, B[i].L, q), R: L2(a.R, B[i].R, q), sag: lerp(a.sag ?? 0, B[i].sag ?? 0, q) })), Wt = T(197, 262), Wr = T(284, 262), hL = T(76 - 4, yS(585)), hR = T(396 - 4, yS(585)), str = (v) => ({ v, L: L2(Wt, hL, v), R: L2(Wr, hR, v), sag: 0.13 * k * v });
  let lv, shade, floorY = T(0, yS(585))[1] + 0.33 * k, feet = [0.36, 0.7], q = 1;
  if (sit) { const y = (d) => T(0, 262)[1] + d * k; lv = [{ v: 0, L: Wt, R: Wr }, { v: 0.3, L: [N[0] - 1.0 * k, y(0.52)], R: [N[0] + 1.0 * k, y(0.52)], sag: 0.16 * k }, { v: 1, L: [N[0] - 1.17 * k, y(1.82)], R: [N[0] + 1.17 * k, y(1.82)], sag: 0.1 * k }]; shade = [-0.3, 0.2]; floorY = y(1.82) + 0.31 * k; }
  else if (unf) {
    const K = (x, y) => [N[0] + (x - 428) / 170 * k, N[1] + (y - 238) / 170 * k], Z = [[0, [388, 340], [474, 345]], [0.13, [296, 432], [518, 376]], [0.2, [358, 462], [470, 430]], [0.33, [278, 510], [544, 456]], [0.41, [352, 541], [478, 516]], [0.53, [270, 606], [542, 552]], [0.585, [324, 624], [497, 598]], [1, [276, 846], [588, 832]]].map(([v, L, R]) => ({ v, L: K(...L), R: K(...R), sag: v === 1 ? 0.09 * k : 0 }));
    floorY = lerp(K(0, 890)[1], floorY, 1 - zig); lv = lerpLv(Z, Z.map((z) => str(z.v)), 1 - zig);
    const a = lerp(0.03, 1, seg(u, 0, 0.22) + 0.045 * Math.sin(Math.PI * seg(u, 0.14, 0.22))), b = lerp(0.13, 1, seg(u, 0.26, 0.4) + 0.05 * Math.sin(Math.PI * seg(u, 0.33, 0.42))), bY = lv[7].L[1], w7 = (lv[7].L[1] + lv[7].R[1]) / 2, pv = lv[6]; const mL = pv.L[1], mR = pv.R[1], nL = w7 - (w7 - mL) * a, nR = w7 - (w7 - mR) * a;
    lv = lv.map((l, i) => i === 7 ? l : i === 6 ? { ...l, L: [l.L[0], nL], R: [l.R[0], nR] } : { ...l, L: [l.L[0], nL - (mL - l.L[1]) * b], R: [l.R[0], nR - (mR - l.R[1]) * b] });
    shade = [-0.3, 0.4, -0.32, 0.4, -0.32, 0.45, 0].map((s) => s * zig); q = b;
  } else { lv = [str(0), str(1)]; shade = [0]; }
  const up = unf ? L2(lv[0].L, lv[0].R, 0.5)[1] - T(0, 262)[1] : 0, lift = (svg) => up ? `<g transform="translate(0 ${f1(up)})">${svg}</g>` : svg;                         // the waist carries everything above it
  const sk = skirt(lv, k, G, { shade, H: (sit ? 1.9 : 2.98) * k, zig, thin: unf ? lerp(0.45, 1, q) : 1 }), foot = [N[0] + 0.05 * k, floorY];
  const shoes = feet.map((f, i) => shoe([sk.at(1, f)[0], floorY], k, i ? 1 : -1, 40 + i)).join("");
  // ---- head
  const HC = rot([N[0], N[1] - 0.47 * k], N, roll), hd = brideHead({ x: HC[0], y: HC[1], k: k * 0.97, yaw: (o.yaw ?? 0) + (unf ? 6 : 12), pitch: (o.pitch ?? 0) + (unf ? 9 * lookD : 4), roll, look: o.look ?? (unf ? [-0.7 * lookD, 1 * lookD] : [-0.5, 0.5]), crumple: o.crumple, tear: o.tear, burn: o.headBurn, gapLit: o.gapLit, t, stops: o.stops, veil: "none", neck: false, motifs: G });
  const hp = (a, b) => rot([HC[0] + a * k, HC[1] + b * k], HC, roll), tor = torso(T, k, G, sh, { head: hp });
  // ---- arms
  const shL = T(172, 206), shR = T(300, 204), arm = (a, side) => { const A = { pose: "hang", ...(a ?? {}) }; if (A.pose === "none") return null; const D = ARMDEF[A.pose], S0 = side < 0 ? shL : shR, to = A.to ? sub(A.to, [0, up]) : A.pose === "hang" ? [N[0] + side * 0.86 * k, N[1] + 1.92 * k] : [N[0] + side * (D[0] + 0.12) * k, N[1] + D[1] * k + (side < 0 ? (A.pose === "open" ? 0.52 : 0.12) * k : 0)]; return { ...brideArm({ from: S0, to, side, k, t, stops: o.stops, motifs: G, seed: side < 0 ? 3 : 6, ...A, to, log: o.log }), cover: !!A.cover }; };
  const dl = o.left ?? (unf ? { pose: "open" } : {}), dr = o.right ?? (unf ? { pose: "open" } : sit ? { pose: "offer" } : {}), AL = arm(dl, -1), AR = arm(dr, 1);
  let back = "", front = "", hu = "", ho = "";
  if (!unf) {
    if (sit && o.chair !== false) back += chair(N, k, T(0, 262)[1], floorY); back += tor.veil + shoes;
    front = sk.svg + tor.jacket;
    // hanging arms lie on the skirt under the cape; an arm held out too
    front += JOIN([AL, AR].map((A) => !A ? "" : A.under ? A.parts.base + (A.cover ? "" : A.parts.sleeve) : A.over)) + tor.cape + tor.collar + hd.back + hd.front;
    [AL, AR].forEach((A) => { if (A && A.under) { hu += A.parts.glove.under; ho += A.parts.glove.over + (A.cover ? A.parts.sleeve : ""); } });
    front = rod(sk.at, k) + front;
  } else {
    // ---- the order of the letter: hem + skirt | body flap | sleeves | face
    const wy = T(0, 262)[1], flip = (svg, c, s, ax, bk) => s >= 0.999 ? svg : s < 0 ? (bk ? mat(bk, ax === "y" ? [1, 0, 0.12 * (1 + s), -s, -0.12 * (1 + s) * c[1], c[1] * (1 + s)] : [-s, 0.18 * (1 + s), 0, 1, c[0] * (1 + s), -0.18 * (1 + s) * c[0]]) : "") : mat(svg, ax === "y" ? [1, 0, 0.16 * (1 - s), s, -0.16 * (1 - s) * c[1], c[1] * (1 - s)] : [s, 0.22 * (1 - s), 0, 1, c[0] * (1 - s), -0.22 * (1 - s) * c[0]]);
    const sB = Math.sin(lerp(lerp(-5, -66, seg(u, 0.02, 0.22)), 90, seg(u, 0.3, 0.46)) * rad), sA = (d) => Math.sin(lerp(-80, 90, seg(u, 0.5 + d, 0.63 + d)) * rad), backBody = sheet([T(196, 262), T(284, 262), T(292, 340), T(262, 352), T(220, 352), T(188, 340)], { tone: "red", col: M.redD, colS: M.redDD, colL: M.red, k, creases: [[...T(200, 262), ...T(270, 352)], [...T(180, 306), ...T(300, 300)]], seed: 4 });
    const blankArm = (side) => { const S0 = side < 0 ? shL : shR, q2 = (x, y) => [S0[0] - side * x * k, S0[1] + y * k]; return sheet([q2(0, -0.12), q2(0.42, 0.0), q2(0.78, 0.12), q2(0.86, 0.78), q2(0.4, 0.62), q2(0.02, 0.34)], { tone: "red", k, creases: [[...q2(0, 0), ...q2(0.86, 0.7)]], seed: 7 + side, light: side }) + sheet([q2(0.78, 0.2), q2(1.04, 0.26), q2(1.06, 0.48), q2(0.82, 0.5)], { tone: "paper", k, creases: 1, seed: 3 }); };
    const sHd = Math.sin(lerp(0, 90, h1) * rad), veilG = h1 > 0.02 ? mat(tor.veil, [1, 0, 0, sHd, 0, N[1] * (1 - sHd)]) : "";
    if (sB >= 0) back += lift(veilG); back += shoes; front += rod(sk.at, k) + sk.svg; 
    let upper = "";
    if (sB < 0) upper += flip("", T(240, 262), sB, "y", backBody);
    else {
      // folded in: two blank flaps on her chest; they swing out sideways and show their front
      const S2 = [0, 1].map((i) => sA(i * 0.05)), armsS = [AL, AR].map((A, i) => !A ? "" : S2[i] < 0 ? flip("", i ? shR : shL, S2[i], "x", blankArm(i ? 1 : -1)) : flip(A.svg, i ? shR : shL, S2[i], "x")), pick = (neg) => armsS.filter((_, i) => (S2[i] < 0) === neg).join("");
      upper += flip(pick(false) + tor.jacket + tor.cape + tor.collar + pick(true), T(240, 262), sB, "y");
      if (sB > 0 && sB < 0.999) upper += flip(path(poly([T(190, 170), T(292, 170), T(292, 262), T(190, 262)]), M.ink, ` opacity="${f1((1 - sB) * 5) / 10}"`), T(240, 262), sB, "y");
    }
    if (h1 > 0.02) {                                                                                 // the face: a letter folded at its cross crease. First the lower half stands up with the blank back of the upper half on it, then the upper half opens
      const id = uid("h"), cY = 0.16, h = (a, b) => rot([HC[0] + a * k, HC[1] + b * k], HC, roll), sH = Math.sin(lerp(0, 90, h1) * rad), sF = Math.sin(lerp(-88, 90, h2) * rad), A = [h(-3, cY), h(3, cY), h(3, 3), h(-3, 3)], B = [h(-3, cY), h(3, cY), h(3, -3), h(-3, -3)];
      const base = `<clipPath id="${id}a"><path d="${poly(A)}"/></clipPath><clipPath id="${id}b"><path d="${poly(B)}"/></clipPath>`, headAll = `<g id="${id}">${hd.back}${hd.front}</g>`;
      const ax = `rotate(${f1(roll)} ${f1(HC[0])} ${f1(HC[1])})`, un = `rotate(${f1(-roll)} ${f1(HC[0])} ${f1(HC[1])})`, yy = HC[1] + cY * k;
      if (h2 >= 0.999) upper += hd.back + hd.front;
      else {
        const low = `<g clip-path="url(#${id}a)"><use href="#${id}"/></g>`, topF = sF > 0 ? `<g transform="${ax} matrix(1 0 0 ${Math.max(0.02, sF).toFixed(3)} 0 ${f1(yy * (1 - Math.max(0.02, sF)))}) ${un}"><g clip-path="url(#${id}b)"><use href="#${id}"/></g></g>` : "";
        const g = (a, b) => [HC[0] + a * k, yy + b * Math.max(0.03, -sF) * k], blank = sF <= 0 ? `<g transform="${ax}">${sheet([g(-0.5, 0), g(0.5, 0), g(0.53, 0.2), g(0.36, 0.52), g(0.16, 0.66), g(-0.16, 0.66), g(-0.36, 0.52), g(-0.53, 0.2)], { tone: "paper", k, seed: 6, creases: [[...g(0, 0), ...g(0, 0.7)], [...g(-0.5, 0.1), ...g(0.36, 0.52)]], gap: 0.6 })}${sheet([g(-0.56, -0.02), g(0.56, -0.02), g(0.5, 0.12), g(-0.5, 0.12)], { tone: "red", k, creases: 1, seed: 2 })}</g>` : "";
        upper += `<defs>${headAll}</defs>${base}` + mat(low + topF + blank, [1, 0, 0, sH, 0, N[1] * (1 - sH)]);
      }
    }
    front += lift(upper);
  }
  const tl = o.tilt ?? 0, W = (s) => tl ? turnG(s, foot, tl) : s, R = (p) => add(tl ? rot(p, foot, tl) : p, [0, up]), at = { head: R(HC), chin: R(hd.at.chin), mouth: R(hd.at.mouth), eyeL: R(hd.at.eyeL), eyeR: R(hd.at.eyeR), gap: R(hd.at.gap), neck: R(N), chest: R(T(240, 230)), gloveL: AL && R(AL.at.wrist), gloveR: AR && R(AR.at.wrist), tipL: AL && R(AL.at.tip), tipR: AR && R(AR.at.tip), palmL: AL && R(AL.at.palm), palmR: AR && R(AR.at.palm), ringL: AL && R(AL.at.ringBase), ringR: AR && R(AR.at.ringBase), foot, top: R([HC[0], HC[1] - 0.9 * k]), hem: sk.at(1, 0.5) };
  return { defs: G.defs, back: W(back), front: W(front), hu: W(hu), ho: W(ho), at, k, roll };
}
function chair(N, k, wy, fy) {
  const w = inkW(k), x = (v) => N[0] + v * k, b = (x0, y0, x1, y1, c, s) => shape(poly([[x(x0), y0], [x(x1), y0], [x(x1), y1], [x(x0), y1]]), c, w, s, path(poly([[x(lerp(x0, x1, 0.62)), y0], [x(x1), y0], [x(x1), y1], [x(lerp(x0, x1, 0.62)), y1]]), M.tableD, ` opacity=".7"`)), yb = wy - 1.15 * k, ys = wy + 0.36 * k;
  return b(-0.92, yb, -0.77, fy - 0.1 * k, M.table, 1) + b(0.77, yb, 0.92, fy - 0.1 * k, M.table, 2) + shape(cur([[x(-1.08), yb + 0.06 * k, 1], [x(-0.9), yb - 0.13 * k], [x(0), yb - 0.2 * k], [x(0.9), yb - 0.13 * k], [x(1.08), yb + 0.06 * k, 1], [x(0.9), yb + 0.05 * k], [x(0), yb + 0.0 * k], [x(-0.9), yb + 0.05 * k]]), M.table, w, 3, line(`M${f1(x(-1))},${f1(yb - 0.05 * k)}H${f1(x(1))}`, w * 0.5, M.tableLit)) + b(-1.2, ys, 1.2, ys + 0.15 * k, M.table, 4) + b(-1.15, ys + 0.1 * k, -0.99, fy, M.table, 5) + b(0.99, ys + 0.1 * k, 1.15, fy, M.table, 6) + b(-1.18, wy - 0.28 * k, -1.02, ys + 0.1 * k, M.table, 7) + b(1.02, wy - 0.28 * k, 1.18, ys + 0.1 * k, M.table, 8);
}

// ---------------------------------------------------------------- lean: key-I1b, waist up, typed in key px (300 = 1 hh, head centre 345,315)
function lean(o) {
  const k = o.k ?? 412, t = o.t ?? 0, w = inkW(k), G = motifs(), sh = shiver(t, o.stops ?? []), X = o.x ?? 540, Y = o.y ?? 700, tl = o.tilt ?? 0, pv = [X - 0.75 * k, Y + 2.9 * k], K0 = (x, y) => [X + (x - 345) / 300 * k, Y + (y - 315) / 300 * k], K = (x, y, f) => { const p = rot(K0(x, y), pv, tl); if (f) p.push(1); return p; }, D = (pts, c = true) => cur(pts.map((p) => K(...p)), c), deep = mix(M.redD, M.ink, 0.42);
  const g3 = (x, y, r, a, m, fx) => { const p = K(x, y); return G.put(m, p[0], p[1], r / 300 * k, a + tl, fx); }, bx = bbox([K0(-260, 0), K0(560, 1400)]);
  const ro = -10 + (o.roll ?? 0), N0 = [372, 446], nk = K(...N0), hc = rot(add(nk, sub(K0(345, 315), K0(...N0))), nk, tl + (o.roll ?? 0)), hd = brideHead({ x: hc[0], y: hc[1], k, yaw: 14 + (o.yaw ?? 0), pitch: 3 + (o.pitch ?? 0), roll: ro + tl, wing: 0.42, look: o.look ?? [0.25, 0.45], crumple: o.crumple, tear: o.tear, burn: o.headBurn, gapLit: o.gapLit, t, stops: o.stops, veil: "none", neck: false, motifs: G }), hr = tl + (o.roll ?? 0), hp = (x, y, f) => { const p = rot(add(nk, sub(K0(x, y), K0(...N0))), nk, hr); if (f) p.push(1); return p; };
  let back = "", vd = sh.d(4) * 0.8;
  // long veil, thrown back: dark inside, right edge, big left sheet with gold clouds
  back += shape(cur([hp(200, 130, 1), hp(120, 180), K(70, 420), K(-120, 700, 1), K(-160, 1330, 1), K(300, 1330, 1), K(470, 520, 1), hp(466, 380), hp(470, 250), hp(446, 172), hp(372, 116, 1)]), M.redDD, w, 3, [[150, 300, 40, 1300, 60], [190, 330, 130, 1300, 44], [100, 330, -90, 1200, 50]].map(([x, y, x1, y1, e]) => path(D([[x, y, 1], [x1, y1, 1], [x1 + e, y1, 1]]), mix(M.redDD, M.redD, 0.6))).join(""));
  back += sheet(cur([hp(366, 116, 1), hp(420, 138), hp(448, 176), hp(470, 232), hp(470, 330), K(462, 420, 1), K(448, 420, 1), hp(456, 300), hp(452, 214), hp(424, 178), hp(370, 150, 1)]), { tone: "red", k, seed: 14, creases: [[...hp(440, 160), ...hp(480, 240)]], light: 1, box: bx });
  back += turnG(sheet(cur([hp(206, 128, 1), hp(150, 158), hp(92, 220), K(22, 340), K(-60, 468), K(-150, 560, 1), K(-60, 600), K(20, 540, 1), K(90, 440), K(140, 370, 1), hp(150, 300), hp(166, 220), hp(200, 160, 1)]), { tone: "red", k, seed: 11, box: bx, light: -1, colL: mix(M.red, M.redL, 0.25), col: mix(M.red, M.redD, 0.42), creases: [[...hp(196, 140), ...K(-80, 570)], [...hp(120, 190), ...K(30, 560)]], extra: g3(92, 306, 74, -46, "c", 1) + g3(4, 452, 76, -42, "c", 1) + g3(-96, 520, 40, -20, "c", 1) + line(D([[-150, 548], [-58, 588], [14, 530], [84, 430], [142, 356]], false), 0.05 * k, M.gold) + line(cur([hp(196, 136), hp(148, 166), hp(98, 224), K(28, 346)], false), w * 1.6, mix(M.redL, M.sheen, 0.35)) }), hp(200, 130), vd);
  // dress mass under the cape and down the left
  let g = [[-60, 640, -150, 1330, 50], [10, 640, -30, 1330, 34], [70, 700, 60, 1330, 46], [130, 760, 150, 1330, 40]].map(([x, y, x1, y1, e]) => path(D([[x, y, 1], [x1, y1, 1], [x1 + e, y1, 1], [x + e * 0.4, y, 1]]), deep, ` opacity=".5"`)).join("") + g3(20, 890, 62, 80, "c", 1) + g3(-74, 1010, 60, 10, "c", 1) + g3(100, 1010, 52, -8, "c", -1);
  for (let r = 0; r < 8; r++) for (let j = 0; j < 7; j++) g += g3(-190 + j * 88 + (r % 2 ? 44 : 0), 1110 + r * 28, 48, 0, "w", 1);
  let front = shape(D([[-10, 560, 1], [-90, 760], [-170, 1000], [-200, 1330, 1], [330, 1330, 1], [310, 700, 1], [312, 500, 1], [150, 470, 1]]), M.redD, w, 21, path(D([[-10, 560, 1], [-90, 760], [-170, 1000], [-200, 1330, 1], [44, 1330, 1], [20, 900], [40, 600, 1]]), M.red) + g);
  // jacket between the cape halves
  front += shape(D([[206, 430, 1], [172, 640, 1], [226, 646, 1], [330, 646, 1], [336, 470, 1]]), M.redD, w, 22, path(D([[250, 470, 1], [228, 620, 1], [296, 650, 1], [312, 480, 1]]), M.red) + line(D([[232, 580], [330, 586]], false) + D([[230, 596], [330, 602]], false), 0.03 * k, M.gold) + line(D([[238, 560, 1], [212, 641, 1], [170, 640, 1]], false) + D([[300, 560, 1], [288, 646, 1]], false), 0.05 * k, M.gold) + line(D([[262, 490], [246, 580]], false) + D([[290, 490], [282, 580]], false), w * 0.45, deep));
  // ---- the sleeve that comes down over his arm: every point hangs partly on the shoulder, partly on the glove
  const la = o.left ?? { pose: "lay" }, W0 = K0(202, 862), Wn = la.to ?? W0, mv = sub(Wn, W0), Z = (x, y, q, f) => { const p = L2(K(x, y), add(K0(x, y), mv), q); if (f) p.push(1); return p; }; let hu = "", ho = "", A = null, dA = null;
  if (la.pose === "lay" || la.pose === "hold" || la.pose === "flat") {
    const ang = la.ang ?? 10, gl = brideGlove(la.pose, { x: Wn[0], y: Wn[1], ang, k, side: 1, ring: la.ring });
    let s = shape(cur([Z(72, 926, 1, 1), Z(86, 930, 1), Z(150, 900, 1), Z(206, 872, 1), Z(246, 836, 1), Z(262, 800, 1), Z(250, 776, 1, 1), Z(150, 800, 1)]), M.redDD, w, 31, path(cur([Z(96, 900, 1, 1), Z(210, 790, 1, 1), Z(230, 800, 1, 1), Z(150, 880, 1, 1)]), mix(M.redDD, M.ink, 0.35)));
    s += shape(cur([Z(134, 822, 1, 1), Z(170, 782, 1), Z(212, 766, 1, 1), Z(252, 800, 1, 1), Z(224, 890, 1, 1), Z(180, 866, 1), Z(136, 836, 1, 1)]), mix(M.glove, M.gloveS, 0.35), w, 32, path(cur([Z(130, 830, 1, 1), Z(210, 760, 1, 1), Z(226, 776, 1, 1), Z(180, 812, 1), Z(150, 850, 1, 1)]), mix(M.gloveS, M.ink, 0.28)));
    const mz = (x, y, r, a, m, fx, q) => { const p = Z(x, y, q); return G.put(m, p[0], p[1], r / 300 * k, a + tl * (1 - q), fx); }, cuff = [[252, 768], [200, 778], [150, 803], [110, 842], [84, 886], [70, 930]].map(([x, y]) => Z(x, y, 1)), inn = (d) => [[250, 768], [198, 778], [148, 803], [107, 842], [80, 886], [66, 930]].map(([x, y], i) => Z(x - d * [0.35, 0.5, 0.68, 0.8, 0.9, 0.95][i], y - d * [0.93, 0.86, 0.73, 0.6, 0.42, 0.3][i], 1));
    let e = path(cur([Z(62, 590, 0, 1), Z(30, 700, 0.4), Z(70, 930, 1, 1), Z(100, 850, 1), Z(76, 700, 0.5), Z(96, 590, 0, 1)]), M.redD, ` opacity=".75"`) + path(cur([Z(150, 580, 0, 1), Z(188, 700, 0.5), Z(240, 780, 1, 1), Z(262, 780, 1, 1), Z(200, 640, 0.3), Z(180, 580, 0, 1)]), M.redD, ` opacity=".6"`) + line(cur([Z(140, 590, 0), Z(128, 640, 0.2)], false) + cur([Z(80, 600, 0), Z(70, 660, 0.2)], false), w * 0.45, deep);
    e += mz(106, 668, 66, -6, "p", 1, 0.45); const row = inn(40), r2 = inn(74); for (let i = 0; i < 4; i++) { const p = along(r2, 0.2 + i * 0.22), a = [-22, -34, -50, -64][i]; if (i !== 0) e += G.put("w", p[0], p[1], 0.125 * k, a); } for (let i = 0; i < 6; i++) { const p = along(row, 0.04 + i * 0.185), a = [-14, -22, -34, -48, -60, -70][i]; e += G.put("w", p[0], p[1], 0.135 * k, a); }
    e += line(cur(inn(6), false), 0.085 * k + w * 0.9, deep) + line(cur(inn(6), false), 0.085 * k, M.gold) + line(cur(inn(12), false), 0.016 * k, M.goldL);
    s += gl.over + shape(cur([Z(60, 588, 0, 1), Z(34, 700, 0.4), Z(50, 830, 0.8), ...cuff.slice().reverse().map((p, i) => [...p, i === 0 || i === 5 ? 1 : 0]), Z(214, 700, 0.6), Z(178, 582, 0, 1)]), M.red, w, 33, e);
    hu = gl.under; ho = s; if (la.pose === "hold") { hu = s.replace(gl.over, "") + gl.under; ho = gl.over; } A = gl.at;
    if (o.log !== false) { const S0 = K(118, 560); logArm({ owner: "mei.L", shoulder: S0, elbow: L2(S0, Wn, 0.5), wrist: Wn, k: 1, headH: k, headW: 0.9 * k, handLen: 0.65 * k, sleeveW: 0.5 * k, cuff: Z(180, 830, 1), glove: Wn }); logHand({ owner: "mei.L", wrist: Wn, tip: gl.at.tip, grip: gl.at.grip, pose: la.pose, headH: k, big: true, holds: la.holds, touch: la.touch }); }
  } else if (la.pose !== "none") { const a = brideArm({ from: K(110, 560), side: -1, k, t, stops: o.stops, motifs: G, ...la, to: la.to ?? K(20, 960), log: o.log }); hu = a.under; ho = a.over; A = a.at; }
  if (o.right && o.right.pose !== "none") { const a = brideArm({ from: K(330, 560), side: 1, k, t, stops: o.stops, motifs: G, ...o.right, to: o.right.to ?? K(480, 760), log: o.log }); front += a.svg; dA = a.at; }
  // cape and collar over the sleeve top
  const ci = [[208, 402], [214, 440], [252, 478], [270, 492]].map((p) => K(...p)), co = [[-18, 560], [22, 598], [88, 590], [160, 592], [216, 566], [250, 528], [270, 500]].map((p) => K(...p));
  let top = turnG(cape(ci, co, { n: 6, k, seed: 4, bulge: sub(K(134, 366), K(150, 414)), puff: 0.085 }), K(200, 420), sh.d(8) * 0.9) + turnG(cape([[324, 452], [304, 476], [286, 494]].map((p) => K(...p)), [[352, 566], [330, 576], [312, 566], [294, 540], [286, 510]].map((p) => K(...p)), { n: 3, k, seed: 8, puff: 0.045, bulge: [0.03 * k, 0] }), K(310, 470), -sh.d(9) * 0.9);
  const colr = shape(D([[250, 380, 1], [340, 380, 1], [330, 450, 1], [282, 484, 1], [262, 460]]), mix(M.bambooD, M.ink, 0.5), w, 3, path(D([[284, 420, 1], [312, 430, 1], [302, 480, 1], [276, 480, 1]]), M.bamboo)) + shape(D([[214, 388, 1], [205, 420], [222, 456], [262, 482], [277, 492, 1], [272, 442, 1], [240, 398, 1]]), M.redD, w, 5, line(D([[216, 392, 1], [230, 424], [256, 452, 1], [270, 494, 1]], false), 0.05 * k, M.gold)) + shape(D([[330, 446, 1], [322, 470], [292, 492, 1], [282, 490, 1], [302, 448, 1]]), M.redD, w, 6, line(D([[330, 450, 1], [304, 452, 1], [286, 488, 1]], false), 0.045 * k, M.gold)), bt = K(279, 481);
  top += colr + flower(bt[0], bt[1], 0.1 * k, 1, -90 + tl);
  // the cape lies over the sleeve; the glove alone goes to the hands layer
  const at = { head: hc, chin: hd.at.chin, mouth: hd.at.mouth, eyeL: hd.at.eyeL, eyeR: hd.at.eyeR, gap: hd.at.gap, neck: nk, chest: K(270, 600), gloveL: A?.wrist, tipL: A?.tip, ringL: A?.ringBase, gloveR: dA?.wrist ?? null, foot: K0(60, 1300), top: rot([hc[0], hc[1] - 0.9 * k], hc, ro + tl), hem: K0(60, 1300) };
  return { defs: G.defs, back, front: front, hu, ho: ho + top + hd.back + hd.front, at, k, top: true };
}

// ---------------------------------------------------------------- side: a sheet on a bamboo pole (bride-sheet, right figure)
function side(o) {
  const k = o.k ?? 200, t = o.t ?? 0, w = inkW(k), G = motifs(), sh = shiver(t, o.stops ?? []), X = o.x ?? 540, Y = o.y ?? 800, fx = o.flip ? -1 : 1, V = 1.1 + 0.3 * (o.tall ?? 0), P = (x, y, f) => { const r = [X + fx * (x - 534) / 113 * k, Y + ((y > 262 ? 262 + (y - 262) * V : y) - 92) / 113 * k]; if (f) r.push(1); return r; }, D = (pts, c = true) => cur(pts.map((p) => P(...p)), c), g3 = (x, y, r, a, m) => { const p = P(x, y); return G.put(m, p[0], p[1], r * k, a * fx, fx); }, bx = bbox([P(460, 0), P(620, 630)]), deep = mix(M.redD, M.ink, 0.42), foot = P(545, 626);
  const hd = brideHead({ ...o, x: X, y: Y, k, yaw: 90 * fx, roll: o.roll ?? 0, neck: false, motifs: G, burn: 0 });
  let s = sheet(D([[482, 172, 1], [476, 238, 1], [490, 250], [506, 259, 1], [522, 250, 1], [522, 160, 1]]), { tone: "red", col: M.redD, colS: M.redDD, colL: M.red, k, seed: 3, box: bx, creases: [[...P(500, 170), ...P(494, 260)]], extra: g3(494, 214, 0.17, -40, "c") });
  s += shape(poly([P(526, 150), P(528, 602), P(583, 600), P(566, 262), P(560, 190), P(541, 150)].map((p) => p)), M.red, w, 5, path(D([[526, 150, 1], [528, 610, 1], [541, 610, 1], [536, 150, 1]]), M.redD) + g3(572, 500, 0.2, -90, "c") + g3(545, 515, 0.17, 0, "c") + g3(556, 420, 0.14, 0, "c") + [0, 1, 2].map((i) => g3(535 + i * 22, 566, 0.16, 0, "w")).join("") + line(D([[526, 584], [590, 584]], false), 0.07 * k, M.gold) + line(D([[551, 262], [556, 610]], false) + D([[566, 262], [574, 610]], false), w * 0.45, deep));
  s += shape(D([[530, 612, 1], [560, 610], [568, 622, 1], [568, 627, 1], [526, 627, 1]]), M.red, w, 7, line(D([[526, 625], [570, 625]], false), 0.03 * k, M.redL));
  // pole
  s += shape(poly([P(511, 62), P(521, 62), P(522, 627), P(511, 627)]), M.bamboo, w, 8, path(poly([P(517.5, 62), P(523, 62), P(523, 627), P(517.5, 627)]), M.bambooD)) + [116, 164, 226, 269, 345, 432, 516].map((y, i) => shape(poly([P(509, y - 3), P(524, y - 3), P(524, y + 3.2), P(509, y + 3.2)]), M.paperS, w * 0.6, i)).join("") + shape(D([[528, 140, 1], [541, 150, 1], [541, 166, 1], [528, 160, 1]]), M.red, w, 4, line(D([[526, 145], [543, 156]], false), 0.05 * k, M.gold));
  // hanging sleeve + glove, cape
  const to = P(546, 392), fo = brideGlove("hang", { x: to[0], y: to[1], ang: 90, k: k * 0.92, side: -fx }), slv = shape(D([[528, 232, 1], [526, 352], [527, 361, 1], [546, 368], [566, 361, 1], [562, 300], [556, 232, 1]]), M.red, w, 9, g3(546, 300, 0.2, 0, "p") + g3(536, 345, 0.1, 0, "w") + g3(556, 345, 0.1, 0, "w") + line(D([[524, 354], [546, 361], [568, 354]], false), 0.065 * k, M.gold) + line(D([[541, 236], [543, 290]], false), w * 0.4, deep));
  const cap = cape([[527, 162], [534, 160], [541, 164]].map((p) => P(...p)), [[522, 238], [532, 243], [546, 246], [556, 246], [566, 262]].map((p) => P(...p)), { n: 3, k, seed: 5, puff: 0.03, bulge: [0, 0] }), hN = P(534, 150), wr = turnG(slv, P(545, 235), sh.d(3) * 0.8), fr = shape(poly([P(539, 356), P(554, 356), P(555, 392), P(538, 392)]), mix(M.glove, M.gloveS, 0.5), w, 4);
  if (o.log !== false) { logArm({ owner: "mei.L", shoulder: P(541, 215), elbow: P(546, 300), wrist: to, k: 1, headH: k, headW: 0.6 * k, handLen: 0.5 * k, sleeveW: 0.4 * k, cuff: P(546, 360), glove: to, side: true }); logHand({ owner: "mei.L", wrist: to, tip: fo.at.tip, grip: fo.at.grip, pose: "hang", headH: k, big: true }); }
  const tl = o.tilt ?? 0, W = (q) => turnG(q, foot, tl), back = W(turnG(hd.back, hN, 0)), front = W(s + fr + fo.over + wr + cap + hd.front);
  return { defs: G.defs, back, front, hu: "", ho: "", at: { ...hd.at, head: [X, Y], neck: hN, gloveL: to, gloveR: null, tipL: fo.at.tip, foot, top: P(521, 5), hem: P(550, 600) }, k };
}

// ---------------------------------------------------------------- flat: the folded sheet that slides in under the door
export const pushes = (s, n = 4) => { const i = Math.min(n - 1, Math.floor(clamp(s) * n)), f = clamp(s) * n - i; return (i + seg(f, 0, 0.62)) / n; };
function flat(o) {
  const k = o.k ?? 260, w = inkW(k), G = motifs(), s = pushes(o.s ?? 1), g0 = o.gap ?? [540, 1300], g1 = o.to ?? [540, 1560], sq = o.squash ?? 0.36, sh = shiver(o.t ?? 0, o.stops ?? []), dir = unit(sub(g1, g0)), a = o.ang ?? 28;
  const LX = 1.55, LY = 1.05, start = add(g0, dir, -(1.62 * lerp(sq, 1, Math.abs(dir[0])) + 0.12) * k), C = L2(start, g1, s), rt = a + (1 - s) * 16 + sh.d(2) * 0.8, P = (x, y, h = 0, f) => { const q = rot([x, y], [0, 0], rt), z = 1 + q[1] * 0.13, r = [C[0] + q[0] * k * z, C[1] + q[1] * k * sq * z - h * k]; if (f) r.push(1); return r; };
  const lay = (h, dx, col, cS, seed, ins = 0) => sheet([P(-LX + ins, -LY + ins, h), P(LX - ins + dx, -LY + ins, h), P(LX - ins + dx, LY - ins + dx * 0.4, h), P(-LX + ins, LY - ins, h)], { tone: "red", col, colS: cS, k, seed, creases: 1 });
  let q = `<path d="${poly([P(-LX - 0.05, -LY, -0.05), P(LX + 0.12, -LY, -0.05), P(LX + 0.14, LY + 0.14, -0.05), P(-LX, LY + 0.12, -0.05)])}" fill="${M.ink}" opacity=".55"/>` + lay(0, 0, M.redD, M.redDD, 3) + sheet([P(LX - 0.9, LY - 0.1, 0.03), P(LX + 0.16, LY - 0.75, 0.03), P(LX + 0.22, LY + 0.1, 0.03), P(LX - 0.5, LY + 0.07, 0.03)], { tone: "paper", k, seed: 5, creases: [[...P(LX - 0.2, LY - 0.5, 0.03), ...P(LX + 0.2, LY + 0.1, 0.03)]] }) + lay(0.07, 0.02, M.redD, M.redDD, 7);
  const H = 0.13 + 0.05 * Math.abs(sh.a), lf = 0.07, T = [P(-LX, -LY, H), P(LX, -LY, H + lf), P(LX, LY, H + lf + 0.04), P(-LX, LY, H)], Tm = (m, x, y, r, an = 0, fx = 1) => { const e = sub(P(x + 0.02, y, H), P(x - 0.02, y, H)), v = sub(P(x, y + 0.02, H), P(x, y - 0.02, H)), c = Math.cos(an * rad), z = Math.sin(an * rad), R = r / 0.04, p = P(x, y, H + lf * 0.5); return G.raw(m, (e[0] * c + v[0] * z) * R * fx, (e[1] * c + v[1] * z) * R * fx, (-e[0] * z + v[0] * c) * R, (-e[1] * z + v[1] * c) * R, p[0], p[1]); }, fr = (d, wd, c) => line(poly([P(-LX + d, -LY + d, H), P(LX - d, -LY + d, H + lf), P(LX - d, LY - d, H + lf + 0.04), P(-LX + d, LY - d, H)]), wd * k, c);
  q += path(poly([T[3], T[2], P(LX, LY, 0.07), P(-LX, LY, 0.07)]), M.redDD, ` stroke="${M.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"`);
  q += sheet(T, { tone: "red", k, seed: 9, creases: [[...P(0, -LY, H), ...P(0, LY, H + 0.05)]], extra: fr(0.08, 0.05, M.gold) + fr(0.2, 0.018, M.gold) + [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y], i) => Tm("c", x * (LX - 0.42), y * (LY - 0.36), 0.24, x * y > 0 ? 30 : -30, x) + Tm("w", x * LX, y * LY, 0.26)).join("") + Tm("p", 0, 0, 0.62) });
  let svg = G.defs + q; if (o.line) { const [p, r] = o.line, n = unit(sub(r, p)), N = [-n[1], n[0]], S = (g1[0] - p[0]) * N[0] + (g1[1] - p[1]) * N[1] > 0 ? 3000 : -3000, i = uid("z"); svg = `${G.defs}<clipPath id="${i}"><path d="${poly([add(p, n, -3000), add(r, n, 3000), add(add(r, n, 3000), N, S), add(add(p, n, -3000), N, S)])}"/></clipPath><g clip-path="url(#${i})">${q}</g>`; }
  return { svg, back: "", front: svg, hands: { under: "", over: "" }, at: { center: C, corner: P(LX, LY, 0.1), foot: C } };
}

export function bride(state, o = {}) {
  if (state === "flat") return flat(o);
  const f = state === "lean" ? lean(o) : state === "side" ? side(o) : figure(state === "glide" ? "stand" : state, o), out = (b, fr, u, v) => ({ svg: f.defs + b + fr + u + v, back: f.defs + b, front: fr, hands: { under: u, over: v }, at: f.at });
  const b = clamp(o.burn ?? 0); if (b <= 0) return out(f.back, f.front, f.hu, f.ho); if (b >= 1) return { svg: "", back: "", front: "", hands: { under: "", over: "" }, at: f.at };
  // ---- she burns from the hem up, still smiling; the last thing left is the smile, then it curls
  const k = f.k, t = o.t ?? 0, y0 = f.at.foot[1] + 0.05 * k, y1 = f.at.mouth[1] + 0.32 * k, q = b / 0.8, x = f.at.neck[0], all = f.defs + f.back + f.front + f.hu + f.ho;
  if (b < 0.8) {
    const y = lerp(y0, y1, q), sl = 0.22 * k * Math.sin(t * 1.3 + 1), ln = [[x - 1.75 * k, y + 0.25 * k + sl], [x - 1.1 * k, y + 0.2 * k * Math.sin(t * 0.9) + sl * 0.5], [x - 0.3 * k, y - 0.16 * k], [x + 0.5 * k, y + 0.14 * k], [x + 1.2 * k, y - 0.1 * k - sl * 0.4], [x + 1.75 * k, y + 0.1 * k - sl]], z = { line: ln, side: [x, y - 900], t, k, seed: 6, wide: 0.95, span: [0.15, 0.85] };
    if (!f.hu && !f.ho || !o.split) { const s = burnAway({ svg: all, ...z, flames: 1.15, sparks: 12 }); return { svg: s, back: "", front: s, hands: { under: "", over: "" }, at: f.at }; }
    return { ...out(burnAway({ svg: f.back, ...z, sparks: 0 }), burnAway({ svg: f.front, ...z, flames: 1.15, sparks: 12 }), f.hu && burnAway({ svg: f.hu, ...z, sparks: 0 }), f.ho && burnAway({ svg: f.ho, ...z, sparks: 0 })) };
  }
  const s = smile(all, f, b, t); return { svg: s, back: "", front: s, hands: { under: "", over: "" }, at: f.at };
}
const alphaM = (id, all) => `<defs><g id="${id}g">${all}</g></defs><mask id="${id}m" maskUnits="userSpaceOnUse" x="-900" y="-600" width="3600" height="3600" style="mask-type:alpha"><use href="#${id}g"/></mask>`;
// what is left of her: a ragged scrap round the painted smile, closing in; then it curls over and is gone
function smile(all, f, b, t) {
  const k = f.k, q = (b - 0.8) / 0.12, cu = seg(b, 0.92, 1), c = f.at.mouth, R = (a) => { const e = lerp(1.0, 0.0, ez(clamp(q))); return [lerp(0.23, 1.9, e) * k * (1 + 0.12 * Math.sin(a * 5 + 1) + 0.07 * Math.sin(a * 9 + t * 5)), (Math.sin(a) < 0 ? lerp(0.13, 1.5, e) : lerp(0.14, 0.32, e)) * k * (1 + 0.12 * Math.cos(a * 4) + 0.06 * Math.sin(a * 11 + t * 6))]; }, N = 44, ring = (g) => Array.from({ length: N }, (_, i) => { const a = i / N * 6.283, [rx, ry] = R(a), j = 1 + (hash(i * 3.1) - 0.5) * lerp(0.22, 0.12, ez(clamp(q))); return rot([c[0] + Math.cos(a) * (rx * j + g * k), c[1] + Math.sin(a) * (ry * j + g * k)], c, f.roll ?? 0); });
  const id = uid("y"), rg = ring(0), d = poly(rg), ch = poly(ring(0.05)); let fl = ""; if (q < 1) for (let i = 0; i < N; i += 2) if (hash(i * 9.1) > 0.35) { const p = rg[i]; fl += flame(p[0], p[1] + 0.04 * k, k * (0.16 + 0.2 * hash(i * 2.7)) * clamp((1 - q) * 4, 0.35, 1), { t: t + i, seed: i }); }
  let s = `${alphaM(id, all)}<g mask="url(#${id}m)">${path(ch, E.char)}</g><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><use href="#${id}g"/></g><g mask="url(#${id}m)">${fl}${line(d, 0.1 * k, E.halo)}${line(d, 0.07 * k, E.ember)}${line(d, 0.03 * k, E.emberCore)}</g>`;
  if (cu > 0) { const sy = Math.cos(cu * 1.5), lift = -0.35 * k * cu; s = mat(s + path(ch, E.char, ` opacity="${f1(cu * 9) / 10}"`), [1 - 0.55 * cu, 0.35 * cu, -0.25 * cu, sy, c[0] * 0.55 * cu + c[1] * 0.25 * cu, c[1] * (1 - sy) - c[0] * 0.35 * cu + lift]); }
  let sp = ""; for (let i = 0; i < 9; i++) { const ph = (t * (0.8 + 0.4 * hash(i)) + hash(i * 5)) % 1, r = 0.026 * k * (1 - ph), x = c[0] + (hash(i * 7) - 0.5) * 0.8 * k, y = c[1] - ph * 1.1 * k; sp += poly([[x, y - r * 1.5], [x + r, y], [x, y + r * 1.5], [x - r, y]]); } return s + path(sp, E.ember);
}
// ---------------------------------------------------------------- how she moves
//   glide: every step she tips 3 deg forward (4 f), slides 0.25 hh (8 f), stands dead still. -> { dx (hh), tilt, stops (seconds) }
export function glide(t, { t0 = 0, steps = 3, every = 0.8, step = 0.25, dir = 1 } = {}) {
  let dx = 0, tilt = 0; const stops = []; for (let i = 0; i < steps; i++) { const a = t - t0 - i * every; if (a <= 0) break; dx += step * seg(a, 0.1, 0.38); tilt += 3 * (seg(a, 0, 0.13) - seg(a, 0.3, 0.42)); if (a > 0.42) stops.push(t0 + i * every + 0.42); }
  return { dx: dx * dir, tilt: tilt * dir, stops };
}
export const unfoldStops = (t0 = 0, dur = 2) => [0.22, 0.46, 0.68, 0.88].map((u) => t0 + u * dur);

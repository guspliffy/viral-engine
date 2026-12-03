// Lake Bodom true-crime short, Hinterkaifeck restyle: the PROPS of kit part B4 (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-SETS-HK.md section 5, items 2, 3, 5, 6).
// SOLID LIT props: every part is a polygon volume in metres, cel-toned in 5 flat bands by the state's lights (crime-bodom-sets3 `lights` + crime-hk-rooms `tone`), inked on its
// silhouettes, chrome with 2 hard highlight bands + a sky band. NO LETTERING. Deterministic: seeds + t only. Imports crime-bodom-sets3.mjs (read only).
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
// Every prop is  fn(K, name, ..., o) -> { svg, shadow, z, pts }   K = mkCam(...) (metres, y up; looking +z puts +x on screen RIGHT), name = the light state
// (LIGHT key: GOLD NIGHT DAWN MORNING HOSPITAL DUSK LAB STAIR COURT). Put `svg` into the set's bin at depth z (bin.put(z, svg)); put `shadow` on the GROUND before
// everything else (a hard flat cast shadow from the sun or the lamp; "" in NIGHT). `pts` = named world points for the people builders. o.lamp scales the lamps (0 = out).
//
// BIKES   bike(K, name, which "A"|"B", o)   o {x [A 2.4, B 3.3], z [0], yaw [0 deg about y], key ["empty" | "in" | "out"], dew [true at DAWN], t [0], lamp}
//         A = cherry red tank + gold pinstripe, B = teal tank; both cream knee panels, frame #1e1e24, chrome, tyre #26262a, saddle #5a3422. Nose to +z (the lake),
//         the bike stands on its centre stand with the origin at the ground under x, z = 0 .. the front wheel centre (0, 0.33, 0.15), the rear (0, 0.33, -1.2).
//         key "in": the key stands in the ignition, its leather tab on a split ring lying on the nacelle; "out" / "empty": the ignition ring with its black keyway slit (key "out"
//         is the same picture; the key itself is the separate prop below, pulled by a hand). Chrome: 2 hard highlight bands + the state's sky; dew dots at DAWN.
//         bikePoints(which, o) -> the CONTACT POINTS (world; the same o as bike(): x, z, yaw), nothing is drawn:
//           seat (rider's sit point on the saddle), pillion (pillion's sit point), pegL / pegR (rider footrests, outer end), pegPL / pegPR (pillion footrests),
//           barL / barR (grip centres on the bar ends, the hand's palm point), kneeL / kneeR (tank knee panels), ignition (centre of the ring, on the nacelle top),
//           keyBow (the key's bow when in), headlamp, frontAxle, rearAxle, standFoot, up (unit up), fwd (unit nose direction), right (unit bike right = +x at yaw 0).
//           seat/pillion/pegs/bars are in the same frame as bike(); the rider faces +fwd, his left is -right.
// KEY     bikeKey(K, name, p, o)  o {yaw [0], pitch [0], roll [0] deg, lace [true]}   the key (steel round bow #c8ccd4 / #7a808c, blade down), a split ring, the brown leather
//         tab #7a4a2a and a knotted loop of old bootlace with a blank brass tag. p = the bow centre. pts: bow, tip (the blade tip), tag, pinch (where fingers hold the bow).
//         keyPull(bikeOrPts, u) -> the bow centre while a hand pulls the key out of the ignition (u 0 = in, 1 = 0.10 m above).
// SHOES   shoe(K, name, state, p, o)  state PAIR | HIDDEN | EVIDENCE | COURT (MARKS has no shoe: see shoePair). p = the heel centre on the ground (toes +x). 0.28 m long.
//         o {side "L"|"R" [R], yaw [0 rad], tilt [0], adult [state COURT: black shoe, one sheen], knot [side L: the knotted lace], t}. LEFT shoelace is knotted mid-lace (lump +
//         2 thread ends); the same pair every time. pts: heel, toe, ankle, lace.
//         shoePair(K, name, state, o)  o {x [1.32], z [0.28], gap [0.16], yaw, t, lamp}  the pair as in the tent plan: facing +x, the LEFT shoe at z + gap/2 (toes +x: left = +z in this
//         left-handed frame), the RIGHT at z - gap/2 (= (1.32, 0, 0.36) left, (1.32, 0, 0.20) right at the default). For state MARKS it draws NOT shoes but the 2 flattened
//         sole-shaped patches #2e5a34 (no dew on them), dew all round (dark rim, glint on 1 in 12, <= 2 pulses/s) and one blade of grass springing back with o.t seconds
//         (0 -> 3 s). HIDDEN lies on its sides, stains #2a1a12 60 % with a tide line (never red); EVIDENCE: cracks, faded stains #3a2418, grey laces #b8ae98, a blank tag #e8d4a0
//         on a string. o.y = the surface height (a table / paper), default 0.
//         mossMat(K, name, o)  o {x [0.1], z [0], yaw, u [0..1 lift], hinge ["-z"|"+z"]}  the moss mat 0.6 x 0.4 (moss #6aa83a / #3e7a2e, torn edge, 2 cm brown underlayer #7a5636, white
//         root threads under it when lifted). u lifts the +z or -z long edge up to 70 deg (a hand moves it). pts: liftPt (the edge midpoint a hand pinches), centre.
// OPTICS  binoculars(K, name, p, o)  o {yaw, pitch, roll [deg], glint [0..1 rim glint], strap [true], knot [true: strap knotted shorter]}  7x50 porro: 2 objective barrels (rim
//         chrome #d8dee6), prism humps, hinge bar, eyecups, brown strap #6a4428. Nose = +z local. p = the middle of the body. pts: eyes (mid eyecups), objectives (mid), rimGlint, holdL, holdR.
//         binoMask(inner)  the mask (33): two circles r 520 at (360, 1040) / (720, 1040), 36 px eyecup ring, barrel inside #2c3e54 -> #3a5068, one reflection arc each.
// CUFFS   cuffs(K, name, p, o)  o {yaw, k [0 open .. 1 shut], since [s after shut, for the 2 px recoil], gap [0.09 chain length]}  two steel rings (3D tori, #c8ccd4 / #7a808c, highlight
//         #fff 3 px) + 3 links; the ratchet arm swings shut over 0.15 s (drive k yourself: k = clamp((t - t0) / 0.15)). pts: ringA, ringB, chain.
// GAVEL   gavel(K, name, p, o)  o {yaw, lift [deg 0..65: 0 = the head on the block], face}  the birch #d8a868 / #9a6a3a cylinder head with a dark band #4a2a1a, handle, and the round
//         block with its worn ring. p = the block's top centre. pts: grip (where a hand holds the handle end), head, block.
// SHUTTER shutter(K, name, p, o)  o {w [1.1], h [0.8], u [closing 0 (propped open 95 deg) .. 1 (shut)], yaw}   the kiosk shutter: falu red planks #9a3a2a / #6a2418, white trim, 2 hinges, a pull
//         knob, hinged at its TOP edge at p (the hatch top, centre). Propped on 2 sticks; the sticks fall when u > 0.1. angle = 95 deg * (1 - ease(u)) (0.4 s: u = clamp(dt / 0.4)).
//         pts: knob (where the arm pulls), hinge.
// propView(K, t, kind, o)  a prop alone under its shot's light on the state's own ground: kind "bike-A" | "bike-B" | "key" | "shoes-<PAIR|MARKS|HIDDEN|EVIDENCE|COURT>" | "moss" | "binoc" | "mask" |
//         "cuffs" | "gavel" | "shutter"; o.name = the light state, o.key, o.u ... passed to the prop. This is what the sheet scene draws.
import { n, mix, clamp, lerp, ink, glint } from "./oldcel.mjs";
import { toCam, P3, pth, vsub, vdot, vnorm, vadd, vcross, cen, h2 } from "./oldcel3d.mjs";
import { LIGHT, lights, tone, lum, band, TH, ink3, litPlane, castHull, proj, sky, grade, resetIds } from "./crime-bodom-sets3.mjs";
import { logProp } from "./contacts.mjs";
export { resetIds };
const PI = Math.PI, sin = Math.sin, cos = Math.cos, TAU = 2 * PI, INK = "#170b08";
const SC = { tankA: "#b8282a", tankB: "#2e7a72", knee: "#efe2c4", pin: "#d6a84a", frame: "#1e1e24", chrome: "#d8dee6", tyre: "#26262a", saddle: "#5a3422", slot: "#0e0e14", steel: "#c8ccd4", tab: "#7a4a2a", rubber: "#26262a",
  shoe: "#6a3a22", lace: "#e0d4b8", sole: "#2a201a", stain: "#2a1a12", bino: "#1e1e22", strap: "#6a4428", gavel: "#d8a868", band: "#4a2a1a", kiosk: "#9a3a2a", trim: "#f0ece0", moss: "#6aa83a", mossD: "#3e7a2e", under: "#7a5636",
  kraft: "#c49a68", tag: "#e8d4a0", brass: "#d6a84a", pine: "#d8b080" };

// ---------------------------------------------------------------- tiny helpers
const dep = (K, p) => toCam(K, p)[2], kpx = (K, p) => K.f3 / Math.max(0.3, dep(K, p));
const pxm = (K, p, m, lo, hi) => clamp(m * kpx(K, p), lo, hi), vm = (a, k) => [a[0] * k, a[1] * k, a[2] * k], vn = (a) => vm(a, -1);
const ringE = (c, ax, ay, ra, rb, k = 12, a0 = 0) => Array.from({ length: k }, (_, i) => { const a = a0 + i / k * TAU; return vadd(vadd(c, ax, cos(a) * ra), ay, sin(a) * rb); });
const outQ = (Q) => Q.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join("");
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// a local frame: yaw (about y), pitch (tilts +z up), roll (about z), degrees. T(x, y, z) -> world; axes X, Y, Z.
function frame(p, yaw = 0, pitch = 0, roll = 0) {
  const a = yaw * PI / 180, b = pitch * PI / 180, c = roll * PI / 180, rot = ([x, y, z]) => { let x1 = x * cos(c) - y * sin(c), y1 = x * sin(c) + y * cos(c), z1 = z; const y2 = y1 * cos(b) + z1 * sin(b), z2 = -y1 * sin(b) + z1 * cos(b); return [x1 * cos(a) + z2 * sin(a), y2, -x1 * sin(a) + z2 * cos(a)]; };
  const T = (x, y, z) => vadd(p, rot([x, y, z])); T.X = rot([1, 0, 0]); T.Y = rot([0, 1, 0]); T.Z = rot([0, 0, 1]); T.rot = rot; return T;
}
// paints: matte = the HK tone; chrome = tone + the state's sky on up faces, the dark ground on down faces, 2 hard highlight bands
const chromeP = (name) => { const sk = LIGHT[name].sky?.top || "#b8c8dc"; return (Ls, c, P, nr) => { const e = lum(Ls, cen(P), nr), up = nr ? nr[1] : 0; let col = c; if (up > 0.5) col = mix(c, sk, 0.4); else if (up < -0.25) col = mix(c, "#2a2c34", 0.45);
  if (e > TH[3]) return mix(col, "#ffffff", 0.7); if (e > TH[2]) return mix(col, "#ffffff", 0.3); return band(col, e, Ls); }; };
const faceQ = (K, Ls, Q, P, nr, col, o = {}) => { if (vdot(nr, vsub(K.C, cen(P))) <= 0) return false; const q = P3(K, P); if (!q) return false;
  const c = o.flat ? col : (o.paint || tone)(Ls, col, P, nr); Q.push([dep(K, cen(P)) + (o.bias || 0), `<path d="${pth(q)}Z" fill="${c}" stroke="${c}" stroke-width="1.3" stroke-linejoin="round"/>`]); return true; };
const inkQ = (K, Q, pts, d, w = 2.6, seed = 1) => { const s = ink3(K, pts, { w, seed }); if (s) Q.push([d, s]); };
// a loft: rings (3D point arrays, same count) -> toned quads between consecutive rings + inked silhouettes. o.wrap closes the ring list (a torus), o.caps fills the end rings,
// o.colAt(i, j, base) -> a base colour per quad, o.paint, o.w ink width, o.flip, o.dew {count, seed, t, col}
function loftQ(K, Ls, Q, rings, col, o = {}) {
  const NR = rings.length, R = o.wrap ? NR : NR - 1, m = rings[0].length, vis = [], w = o.w ?? 2.4, norms = [];
  for (let i = 0; i < R; i++) {
    const A = rings[i], B = rings[(i + 1) % NR], ctr = cen(A.concat(B)); vis[i] = []; norms[i] = [];
    for (let j = 0; j < m; j++) {
      const j1 = (j + 1) % m, P = [A[j], A[j1], B[j1], B[j]], c = cen(P); let nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0])));
      if (vdot(nr, vsub(c, ctr)) < 0) nr = vn(nr); if (o.flip) nr = vn(nr); norms[i][j] = nr;
      vis[i][j] = faceQ(K, Ls, Q, P, nr, o.colAt ? o.colAt(i, j, col) : col, { paint: o.paint, bias: o.bias });
    }
    for (let j = 0; j < m; j++) { const jp = (j + m - 1) % m; if (vis[i][jp] !== vis[i][j]) inkQ(K, Q, [A[j], B[j]], dep(K, cen([A[j], B[j]])) - 0.004, w, (o.seed || 1) + i * 7 + j); }
  }
  if (!o.wrap) for (const [ri, e] of [[0, 0], [NR - 1, 1]]) {
    const ring = rings[ri], other = cen(rings[e ? 0 : NR - 1]), c0 = cen(ring); let nr = vnorm(vsub(c0, other)), pol = ring;
    const show = vdot(nr, vsub(K.C, c0)) > 0;
    if (o.caps && show) { faceQ(K, Ls, Q, pol, nr, o.capCol || col, { paint: o.paint, bias: -0.002 }); inkQ(K, Q, ring.concat([ring[0]]), dep(K, c0) - 0.006, w, (o.seed || 1) + 90 + e); }
    else if (!o.caps) { const ri2 = e ? NR - 2 : 0; if (vis[ri2] && vis[ri2].some(Boolean) && o.endInk) inkQ(K, Q, ring.concat([ring[0]]), dep(K, c0) - 0.004, w, (o.seed || 1) + 95 + e); }
  }
  if (o.dew) dewOn(K, Q, rings, norms, o.dew);
  return rings;
}
// dew dots on the up-facing quads of a loft: 3-4 px with a dark rim, a glint on 1 in 12 (<= 2 pulses/s)
function dewOn(K, Q, rings, norms, d) {
  const NR = rings.length, m = rings[0].length; let s = "";
  for (let k = 0; k < d.count; k++) {
    const i = Math.floor(h2(k, 1, d.seed) * norms.length), j = Math.floor(h2(k, 2, d.seed) * m), nr = norms[i][j]; if (nr[1] < 0.25) continue;
    const A = rings[i], B = rings[(i + 1) % NR], j1 = (j + 1) % m, u = h2(k, 3, d.seed), v = h2(k, 4, d.seed), pa = vadd(A[j], vsub(A[j1], A[j]), u), pb = vadd(B[j], vsub(B[j1], B[j]), u), p = vadd(pa, vsub(pb, pa), v);
    if (vdot(nr, vsub(K.C, p)) <= 0) continue; const q = proj(K, p); if (!q) continue; const r = 3 + h2(k, 5, d.seed);
    s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="${d.col || "#e8f4ff"}" stroke="#2a3050" stroke-width="1.2"/>`;
    if (k % 12 === 0 && sin((d.t || 0) * 5 + k) > 0.2) s += glint(q[0] - 1, q[1] - 1, 6, "#ffffff");
  }
  if (s) Q.push([dep(K, cen(rings[0])) - 0.02, s]);
}
// a rod / tube through points, a screen stroke with an ink edge; o.chrome adds a highlight stripe
function rodQ(K, Ls, Q, pts, wM, col, o = {}) {
  const q = pts.map((p) => proj(K, p)).filter(Boolean); if (q.length < 2) return; const mid = pts[pts.length >> 1], w = o.px ?? pxm(K, mid, wM, 1.2, 60), c = o.flat ? col : (o.paint || tone)(Ls, col, mid, o.nr || null), d = pth(q), iw = o.ink === false ? 0 : 3;
  Q.push([dep(K, mid) + (o.bias || 0), (iw ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(w + iw)}" stroke-linecap="round" stroke-linejoin="round"${o.close ? "" : ""}/>` : "") + `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + (o.chrome ? `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="${n(Math.max(1, w * 0.22))}" opacity="0.75" stroke-linecap="round" transform="translate(${n(-w * 0.18)},${n(-w * 0.18)})"/>` : "")]);
}
// a box in a local frame T: a, b local corners
function boxQ(K, Ls, Q, T, a, b, col, o = {}) {
  const [x0, y0, z0] = a, [x1, y1, z1] = b, V = (x, y, z) => T(x, y, z), c = V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const F = [[V(x0, y0, z0), V(x0, y1, z0), V(x0, y1, z1), V(x0, y0, z1)], [V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), V(x1, y0, z1)], [V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1)],
    [V(x0, y1, z0), V(x1, y1, z0), V(x1, y1, z1), V(x0, y1, z1)], [V(x0, y0, z0), V(x1, y0, z0), V(x1, y1, z0), V(x0, y1, z0)], [V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1)]];
  F.forEach((P, i) => { let nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0]))); if (vdot(nr, vsub(cen(P), c)) < 0) nr = vn(nr); if (faceQ(K, Ls, Q, P, nr, (o.cols && o.cols[i]) || col, { paint: o.paint })) { const q = P.concat([P[0]]); if (o.ink !== false) inkQ(K, Q, q, dep(K, cen(P)) - 0.003, o.w ?? 2.2, (o.seed || 1) + i); } });
}
// a lathe about the local z axis: prof [[z, rx, ry], ...], k facets
function latheQ(K, Ls, Q, T, prof, col, o = {}) { const k = o.k ?? 14, rings = prof.map(([z, rx, ry]) => ringE(T(0, 0, z), T.X, T.Y, rx, ry ?? rx, k)); return loftQ(K, Ls, Q, rings, col, { caps: true, ...o }); }
// a torus: centre c, plane axes U, V, normal W, major radius R, minor rr (radial) x rw (lateral)
function torusRings(c, U, V, W, R, rr, rw, nu = 28, nv = 8, a0 = 0, a1 = TAU) { const full = a1 - a0 >= TAU - 1e-6, N = full ? nu : nu + 1; return Array.from({ length: N }, (_, i) => { const a = a0 + (a1 - a0) * i / nu, rad = vadd(vm(U, cos(a)), V, sin(a)); return Array.from({ length: nv }, (_, j) => { const b = j / nv * TAU; return vadd(vadd(c, rad, R + rr * cos(b)), W, rw * sin(b)); }); }); }
// hull shadow on the plane y: sun (or the lamp) ; verts = the volume's points
function shadowOf(K, name, verts, ground, y = 0, o = {}) {
  if (name === "NIGHT") return ""; const Ls = lights(name, { lamp: o.lamp }), sunny = LIGHT[name].sun && !LIGHT[name].sun.sky && LIGHT[name].sunFirst;
  return castHull(K, name, verts, { y, ground, ...(sunny ? {} : { from: Ls[0].pos }) });
}
const groundOf = (name) => LIGHT[name].mat ? LIGHT[name].mat.grass.lit : LIGHT[name].dark;

// ================================================================ BIKES
const BIKE_X = { A: 2.4, B: 3.3 };
function bikeGeo(which, o = {}) {
  const x = o.x ?? BIKE_X[which], bz = o.z ?? 0, yaw = (o.yaw ?? 0) * PI / 180, ca = cos(yaw), sa = sin(yaw), AX = [ca, 0, -sa], AZ = [sa, 0, ca], W = (dx, y, z) => [x + dx * ca + z * sa, y, bz - dx * sa + z * ca];
  const cy = 0.97, surf = (dx) => cy + 0.105 * Math.sqrt(Math.max(0, 1 - (dx / 0.12) ** 2)) + 0.003;
  return { x, bz, ca, sa, AX, AZ, W, cy, surf };
}
export function bikePoints(which, o = {}) {
  const g = bikeGeo(which, o), { W, AX, AZ, surf } = g, barY = (dx) => 1.06 + 0.012 * (Math.abs(dx) > 0.2 ? (Math.abs(dx) - 0.2) * 10 : 0), barZ = (dx) => -0.02 - 0.2 * Math.max(0, Math.abs(dx) - 0.12) * 0.9;
  return { seat: W(0, 0.915, -0.95), pillion: W(0, 0.89, -1.3), pegL: W(-0.3, 0.30, -0.60), pegR: W(0.3, 0.30, -0.60), pegPL: W(-0.3, 0.32, -1.0), pegPR: W(0.3, 0.32, -1.0),
    barL: W(-0.255, barY(0.255) + 0.004, barZ(0.255) - 0.005), barR: W(0.255, barY(0.255) + 0.004, barZ(0.255) - 0.005), kneeL: W(-0.14, 0.93, -0.3), kneeR: W(0.14, 0.93, -0.3),
    ignition: W(0.055, surf(0.055), 0.12), keyBow: W(0.055, surf(0.055) + 0.06, 0.12), headlamp: W(0, g.cy, 0.243), frontAxle: W(0, 0.33, 0.15), rearAxle: W(0, 0.33, -1.2), standFoot: W(0.09, 0.01, -0.74),
    up: [0, 1, 0], fwd: AZ, right: AX };
}
export const keyPull = (pts, u) => vadd(pts.keyBow, [0, 1, 0], 0.10 * ease(u));
export function bike(K, name, which, o = {}) {
  const Ls = lights(name, { lamp: o.lamp }), A = which === "A", key = o.key ?? "empty", g = bikeGeo(which, o), { W, AX, AZ, cy, surf } = g, Y = [0, 1, 0], Q = [], CH = chromeP(name);
  const tk = A ? SC.tankA : SC.tankB, dew = (o.dew ?? name === "DAWN") ? { count: 26, seed: 7 + (A ? 1 : 2), t: o.t || 0, col: LIGHT.DAWN.mat.dew } : null, pts = bikePoints(which, o), kk = (c) => kpx(K, c);
  const chrome = (rings, o2 = {}) => loftQ(K, Ls, Q, rings, SC.chrome, { paint: CH, w: 2, ...o2 });
  // wheels (tyre 3D torus ink 18 mm, rim ring, 24 spokes) + mudguards
  const wheel = (zc, seed) => {
    const c = W(0, 0.33, zc), U = AZ, V = Y, Wn = AX, tyre = torusRings(c, U, V, Wn, 0.275, 0.05, 0.043, 30, 8); loftQ(K, Ls, Q, tyre, SC.tyre, { wrap: true, w: pxm(K, c, 0.018, 2.2, 7), seed, colAt: (i, j, cc) => (i % 3 === 0 && j > 1 && j < 7 ? "#34343a" : cc) });
    loftQ(K, Ls, Q, torusRings(c, U, V, Wn, 0.236, 0.011, 0.016, 30, 6), SC.chrome, { wrap: true, paint: CH, w: 1.6, seed: seed + 3 });
    let sp = ""; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b = (i + 0.35) / 24 * TAU, s1 = i % 2 ? 1 : -1, h = proj(K, vadd(vadd(vadd(c, U, 0.045 * cos(a)), V, 0.045 * sin(a)), AX, 0.035 * s1)), e = proj(K, vadd(vadd(c, U, 0.236 * cos(b)), V, 0.236 * sin(b))); if (h && e) sp += `M${n(h[0])},${n(h[1])}L${n(e[0])},${n(e[1])}`; }
    const sw = pxm(K, c, 0.0035, 1, 3); Q.push([dep(K, c) + 0.012, `<path d="${sp}" stroke="${INK}" stroke-width="${n(sw + 1.4)}" fill="none"/><path d="${sp}" stroke="${tone(Ls, SC.chrome, c, null)}" stroke-width="${n(sw)}" fill="none"/>`]);
    loftQ(K, Ls, Q, [-0.05, 0.05].map((dx) => ringE(vadd(c, AX, dx), U, V, 0.045, 0.045, 12)), SC.chrome, { paint: CH, caps: true, w: 1.8, seed: seed + 5 });
  };
  const fender = (zc, a0, a1, r, seed) => { const prof = [[-0.07, -0.03], [-0.035, 0.012], [0.035, 0.012], [0.07, -0.03], [0.062, -0.045], [0.03, -0.012], [-0.03, -0.012], [-0.062, -0.045]], rings = [];
    for (let k = 0; k <= 12; k++) { const th = (a0 + (a1 - a0) * k / 12) * PI / 180; rings.push(prof.map(([dx, dr]) => W(dx, 0.33 + (r + dr) * cos(th), zc + (r + dr) * sin(th)))); } chrome(rings, { seed, dew: dew && { ...dew, seed: dew.seed + seed } }); };
  wheel(-1.2, 11); wheel(0.15, 21); fender(-1.2, -115, 28, 0.345, 31); fender(0.15, -28, 100, 0.345, 41);
  // fork (2 chrome legs, dark gaiters, yoke), frame, stand, centre stand
  const rod = (p, w, c, o2) => rodQ(K, Ls, Q, p, w, c, o2);
  for (const s of [-1, 1]) { rod([W(0.095 * s, 0.96, 0.04), W(0.095 * s, 0.62, 0.1), W(0.095 * s, 0.33, 0.15)], 0.034, SC.chrome, { chrome: true, paint: CH }); rod([W(0.095 * s, 0.94, 0.045), W(0.095 * s, 0.7, 0.085)], 0.046, "#2a2a30");
    rod([W(0.06 * s, 0.9, 0.0), W(0.06 * s, 0.55, -0.45), W(0.06 * s, 0.33, -1.2)], 0.03, SC.frame); rod([W(0.06 * s, 0.84, -0.95), W(0.06 * s, 0.6, -0.9), W(0.06 * s, 0.33, -1.2)], 0.026, SC.frame);
    rod([W(0.07 * s, 0.4, -0.7), W(0.09 * s, 0.01, -0.74)], 0.022, SC.frame); }
  rod([W(-0.095, 0.93, 0.04), W(0.095, 0.93, 0.04)], 0.03, SC.chrome, { chrome: true, paint: CH });
  // engine: crankcase, 5 fins, head, exhaust + silencer
  loftQ(K, Ls, Q, [-0.62, -0.38].map((z) => ringE(W(0, 0.42, z), AX, Y, 0.1, 0.12, 10)), mix("#8a929e", "#b8bcc8", 0.5), { caps: true, w: 2, seed: 51 });
  for (let k = 0; k < 5; k++) { const yy = 0.52 + 0.052 * k, zz = -0.5 + 0.013 * k, r = k % 2 ? 0.07 : 0.085; loftQ(K, Ls, Q, [yy, yy + 0.026].map((y) => ringE(W(0, y, zz), AX, AZ, r, r, 12)), "#b4bac6", { caps: true, w: 1.6, seed: 60 + k }); }
  loftQ(K, Ls, Q, [0.78, 0.82, 0.84].map((y, i) => ringE(W(0, y, -0.44), AX, AZ, [0.065, 0.055, 0.03][i], [0.065, 0.055, 0.03][i], 10)), "#9aa2b0", { caps: true, w: 1.6, seed: 66 });
  for (const s of [1]) { rod([W(0.05 * s, 0.7, -0.4), W(0.17 * s, 0.5, -0.3), W(0.17 * s, 0.32, -0.45), W(0.17 * s, 0.3, -0.7)], 0.034, SC.chrome, { chrome: true, paint: CH });
    chrome([-0.55, -0.8, -1.05, -1.3].map((z, i) => ringE(W(0.17 * s, 0.3, z), AX, Y, [0.05, 0.06, 0.06, 0.04][i], [0.05, 0.06, 0.06, 0.04][i], 10)), { caps: true, seed: 70 }); }
  // tank (teardrop, cream knee panels, filler cap, gold pinstripe on A), saddle + pillion pad on springs
  const zs = [-0.66, -0.52, -0.36, -0.2, -0.04, 0.03], hw = [0.04, 0.095, 0.135, 0.14, 0.11, 0.055], hh = [0.05, 0.09, 0.115, 0.115, 0.095, 0.05];
  const tank = zs.map((z, i) => ringE(W(0, 0.86 + hh[i] * 0.2, z), AX, Y, hw[i], hh[i], 10));
  loftQ(K, Ls, Q, tank, tk, { w: 2.6, seed: 81, caps: true, colAt: (i, j, c) => ((j === 9 || j === 0 || j === 4 || j === 5) && i >= 1 && i <= 3 ? SC.knee : c), dew: dew && { ...dew, count: 14, seed: dew.seed + 90 } });
  if (A) for (const j of [1, 4]) rod(tank.slice(1, 5).map((r) => r[j]), 0.004, SC.pin, { bias: -0.03 });
  { const top = 0.86 + 0.115 * 0.2 + 0.115, cp = ringE(W(0, top + 0.003, -0.27), AX, AZ, 0.036, 0.036, 12); faceQ(K, Ls, Q, cp, [0, 1, 0], SC.chrome, { paint: CH, bias: -0.04 }); inkQ(K, Q, cp.concat([cp[0]]), dep(K, cen(cp)) - 0.05, 1.8, 3); }
  loftQ(K, Ls, Q, [-1.1, -0.98, -0.85, -0.74, -0.64].map((z, i) => ringE(W(0, 0.875, z), AX, Y, [0.14, 0.16, 0.14, 0.09, 0.04][i], [0.04, 0.045, 0.04, 0.035, 0.03][i], 10)), SC.saddle, { caps: true, w: 2.4, seed: 91 });
  loftQ(K, Ls, Q, [-1.42, -1.3, -1.18].map((z, i) => ringE(W(0, 0.86, z), AX, Y, [0.1, 0.12, 0.12][i], 0.03, 8)), "#6a4430", { caps: true, w: 2.2, seed: 95 });
  for (const s of [-1, 1]) for (const z of [-0.78, -0.98]) rod([W(0.1 * s, 0.8, z), W(0.12 * s, 0.84, z - 0.01)], 0.012, SC.chrome, { chrome: true, paint: CH });
  // footrests: rider pegs + pillion pegs (chrome stub, rubber sleeve)
  for (const [zz, y] of [[-0.60, 0.30], [-1.0, 0.32]]) for (const s of [-1, 1]) { rod([W(0.07 * s, y, zz), W(0.19 * s, y, zz)], 0.016, SC.chrome, { chrome: true, paint: CH }); rod([W(0.19 * s, y, zz), W(0.3 * s, y, zz)], 0.024, SC.rubber); }
  // handlebar 0.62 m, grips, levers, cables
  const bar = [-0.31, -0.27, -0.2, -0.1, 0, 0.1, 0.2, 0.27, 0.31].map((dx) => W(dx, 1.06 + 0.012 * (Math.abs(dx) > 0.2 ? (Math.abs(dx) - 0.2) * 10 : 0), -0.02 - 0.2 * Math.max(0, Math.abs(dx) - 0.12) * 0.9));
  rod(bar, 0.022, SC.chrome, { chrome: true, paint: CH });
  [[0, -1], [8, 1]].forEach(([e, sg]) => { const g0 = bar[e], g1 = vadd(g0, AX, -0.11 * sg); rod([g0, g1], 0.036, "#1a1a20"); rod([vadd(g0, AX, -0.03 * sg), vadd(vadd(g0, AX, -0.02 * sg), AZ, 0.13)], 0.011, SC.chrome, { chrome: true, paint: CH }); });
  rod([bar[1], W(-0.1, 0.98, 0.0), W(-0.08, 0.9, -0.2)], 0.007, "#101014"); rod([bar[7], W(0.1, 0.98, 0.0), W(0.08, 0.9, -0.2)], 0.007, "#101014");
  // headlamp nacelle (loft, chrome rim, glass), dial, ignition ring + keyway slit
  const RA = [0.075, 0.11, 0.12, 0.12], RB = [0.07, 0.1, 0.105, 0.105], ZN = [0.0, 0.05, 0.14, 0.22];
  loftQ(K, Ls, Q, ZN.map((z, i) => ringE(W(0, cy, z), AX, Y, RA[i], RB[i], 16)), mix("#8a929e", "#d0d6de", 0.5), { paint: CH, w: 2.2, seed: 101, dew: dew && { ...dew, count: 12, seed: dew.seed + 70 } });
  loftQ(K, Ls, Q, [0.215, 0.24].map((z) => ringE(W(0, cy, z), AX, Y, 0.126, 0.111, 16)), SC.chrome, { paint: CH, caps: false, w: 2, seed: 111 });
  { const gl = ringE(W(0, cy, 0.243), AX, Y, 0.1, 0.087, 16); if (faceQ(K, Ls, Q, gl, AZ, "#f4efcf", { flat: true, bias: -0.01 })) { inkQ(K, Q, gl.concat([gl[0]]), dep(K, W(0, cy, 0.243)) - 0.02, 1.8, 5);
    const g0 = proj(K, W(-0.04, cy + 0.03, 0.245)); if (g0) Q.push([dep(K, W(0, cy, 0.243)) - 0.03, `<ellipse cx="${n(g0[0])}" cy="${n(g0[1])}" rx="${n(0.03 * kk(W(0, cy, 0.24)))}" ry="${n(0.016 * kk(W(0, cy, 0.24)))}" fill="#fff" opacity="0.8"/>`]); } }
  { const panel = [-0.105, -0.05, 0, 0.05, 0.105].map((dx) => W(dx, surf(dx), 0.035)).concat([0.105, 0.05, 0, -0.05, -0.105].map((dx) => W(dx, surf(dx), 0.205))), pb = -0.06;
    const q = P3(K, panel); if (q) Q.push([dep(K, W(0, cy + 0.1, 0.12)) + pb, `<path d="${pth(q)}Z" fill="${tone(Ls, "#2a2a32", W(0, cy + 0.1, 0.12), [0, 1, 0])}" stroke="${tone(Ls, SC.chrome, W(0, cy + 0.1, 0.12), [0, 1, 0])}" stroke-width="3.2"/>`]);
    const cS = (dx0, z0, r, kN = 16) => Array.from({ length: kN }, (_, i) => { const a = i / kN * TAU, dx = dx0 + r * cos(a); return W(dx, surf(dx) + 0.002, z0 + r * sin(a)); });
    const dial = cS(-0.052, 0.12, 0.04); faceQ(K, Ls, Q, dial, [0, 1, 0], "#efe6c8", { flat: true, bias: -0.07 }); inkQ(K, Q, dial.concat([dial[0]]), dep(K, W(-0.052, cy + 0.1, 0.12)) - 0.08, 1.6, 8);
    let tk2 = ""; const c0 = proj(K, W(-0.052, surf(-0.052) + 0.002, 0.12)), kd = kk(W(0, 1.06, 0.12)); if (c0) { for (let i = 0; i < 9; i++) { const a = (215 - i * 32.5) * PI / 180, r1 = 0.03 * kd, r2 = 0.036 * kd; tk2 += `M${n(c0[0] + r1 * cos(a))},${n(c0[1] - r1 * sin(a) * 0.62)}L${n(c0[0] + r2 * cos(a))},${n(c0[1] - r2 * sin(a) * 0.62)}`; }
      Q.push([dep(K, W(-0.052, cy + 0.1, 0.12)) - 0.09, `<path d="${tk2}" stroke="${INK}" stroke-width="1.6" fill="none"/><path d="M${n(c0[0])},${n(c0[1])}L${n(c0[0] + 0.022 * kd * cos(2.1))},${n(c0[1] - 0.022 * kd * sin(2.1) * 0.62)}" stroke="#b8282a" stroke-width="2"/>`]); }
    // ignition: bright ring dia 5 cm + black keyway slit 22 x 5 mm (spec), the key stands in it when key = "in"
    const ig = cS(0.055, 0.12, 0.025, 20); faceQ(K, Ls, Q, ig, [0, 1, 0], SC.chrome, { paint: CH, bias: -0.08 }); inkQ(K, Q, ig.concat([ig[0]]), dep(K, pts.ignition) - 0.09, 2, 9);
    const sl = [[-0.011, -0.0025], [0.011, -0.0025], [0.011, 0.0025], [-0.011, 0.0025]].map(([dx, z]) => W(0.055 + dx, surf(0.055 + dx) + 0.004, 0.12 + z)); faceQ(K, Ls, Q, sl, [0, 1, 0], SC.slot, { flat: true, bias: -0.1 });
    const sp = proj(K, pts.ignition); if (sp) logProp({ id: "bike" + which + ".ignition", at: [sp[0], sp[1]], base: [sp[0], sp[1]], on: "bike" + which, state: key === "in" ? "KEY_IN" : "EMPTY" });
    if (key === "in") { keyParts(K, Ls, Q, name, vadd(pts.ignition, [0, 1, 0], 0.062), { yaw: o.yaw ?? 0, lace: false, tabAt: pts.ignition, onNacelle: { T: W, surf } }); } }
  // shadow: wheels, the body, the fork
  const circ = (zc) => Array.from({ length: 12 }, (_, i) => [W(0.04, 0.33 + 0.32 * cos(i / 12 * TAU), zc + 0.32 * sin(i / 12 * TAU)), W(-0.04, 0.33 + 0.32 * cos(i / 12 * TAU), zc + 0.32 * sin(i / 12 * TAU))]).flat();
  const body = [W(-0.14, 0.2, -1.4), W(0.14, 0.2, -1.4), W(-0.14, 1.0, -1.45), W(0.14, 1.0, -1.45), W(-0.14, 0.2, 0), W(0.14, 0.2, 0), W(-0.31, 1.08, -0.05), W(0.31, 1.08, -0.05), W(-0.12, 1.07, 0.24), W(0.12, 1.07, 0.24)];
  const shadow = shadowOf(K, name, circ(-1.2), groundOf(name), 0, o) + shadowOf(K, name, circ(0.15), groundOf(name), 0, o) + shadowOf(K, name, body, groundOf(name), 0, o);
  return { svg: outQ(Q), shadow, z: dep(K, W(0, 0.6, -0.5)), pts };
}

// ================================================================ KEY (steel round bow, split ring, leather tab, knotted bootlace loop, blank brass tag)
function keyParts(K, Ls, Q, name, p, o = {}) {
  const T = frame(p, o.yaw ?? 0, o.pitch ?? 0, o.roll ?? 0), CH = chromeP(name), pts = {};
  // flat key in the local x-y plane: round bow (ring) at the top, blade down; thickness 3 mm
  const bow = ringE(T(0, 0, 0), T.X, T.Y, 0.0125, 0.0125, 14), hole = ringE(T(0, 0.003, 0), T.X, T.Y, 0.0055, 0.0055, 10);
  for (const dz of [0.0015]) { faceQ(K, Ls, Q, bow.map((v) => vadd(v, T.Z, dz)), T.Z, SC.steel, { paint: CH, bias: -0.02 }); faceQ(K, Ls, Q, bow.map((v) => vadd(v, T.Z, -dz)), vn(T.Z), SC.steel, { paint: CH, bias: -0.02 }); }
  loftQ(K, Ls, Q, [bow.map((v) => vadd(v, T.Z, -0.0015)), bow.map((v) => vadd(v, T.Z, 0.0015))], SC.steel, { paint: CH, w: 1.8, seed: 3 });
  const blade = [T(-0.004, -0.011, 0.0015), T(0.004, -0.011, 0.0015), T(0.004, -0.05, 0.0015), T(0.0, -0.054, 0.0015), T(-0.004, -0.05, 0.0015)];
  faceQ(K, Ls, Q, blade, T.Z, "#9aa2ae", { paint: CH, bias: -0.03 }); inkQ(K, Q, blade.concat([blade[0]]), dep(K, T(0, -0.03, 0)) - 0.03, 1.8, 4);
  const hq = P3(K, hole.map((v) => vadd(v, T.Z, 0.002))); if (hq) Q.push([dep(K, T(0, 0.003, 0)) - 0.04, `<path d="${pth(hq)}Z" fill="${tone(Ls, "#2a2a30", T(0, 0, 0), T.Z)}"/>`]);
  pts.bow = p; pts.tip = T(0, -0.054, 0); pts.pinch = T(0, 0.012, 0);
  // split ring through the hole + leather tab (on the nacelle when it stands in the ignition) + bootlace loop with a knot + blank brass tag
  if (o.onNacelle) {
    const { T: W, surf } = o.onNacelle;
    const tabC = (z) => W(0.055, surf(0.055) + 0.005, z), a = tabC(0.15), b = tabC(0.2), up = [0, 1, 0], AXr = vnorm(vsub(W(1, 0, 0), W(0, 0, 0)));
    const tab = [vadd(a, AXr, -0.016), vadd(a, AXr, 0.016), vadd(b, AXr, 0.016), vadd(b, AXr, -0.016)];
    faceQ(K, Ls, Q, tab, up, SC.tab, { bias: -0.05 }); inkQ(K, Q, tab.concat([tab[0]]), dep(K, tabC(0.175)) - 0.06, 1.8, 6);
    const rp = ringE(vadd(tabC(0.135), up, 0.003), AXr, vnorm(vsub(W(0, 0, 1), W(0, 0, 0))), 0.012, 0.012, 12); inkQ(K, Q, rp.concat([rp[0]]), dep(K, tabC(0.135)) - 0.06, 2, 7);
    rodQ(K, Ls, Q, [vadd(tabC(0.135), up, 0.003), vadd(T(0, 0.0125, 0), T.Z, 0)], 0.003, SC.steel, { chrome: true, paint: CH });
    pts.tab = tabC(0.175); return pts;
  }
  const rg = ringE(T(0, 0.0125 + 0.011, 0), T.X, T.Y, 0.0085, 0.0125, 12); inkQ(K, Q, rg.concat([rg[0]]), dep(K, T(0, 0.02, 0)) - 0.01, 2, 8);
  const tabP = [T(-0.014, 0.036, 0), T(0.014, 0.036, 0), T(0.014, 0.08, 0), T(-0.014, 0.08, 0)]; faceQ(K, Ls, Q, tabP, T.Z, SC.tab, { bias: -0.02 }); faceQ(K, Ls, Q, tabP, vn(T.Z), SC.tab, { bias: -0.02 }); inkQ(K, Q, tabP.concat([tabP[0]]), dep(K, T(0, 0.06, 0)) - 0.03, 1.8, 9);
  if (o.lace !== false) {
    const lp = [T(0.014, 0.075, 0), T(0.03, 0.06, 0), T(0.045, 0.03, 0.004), T(0.04, 0.0, 0.008), T(0.02, -0.02, 0.004), T(0.01, 0.0, 0)]; rodQ(K, Ls, Q, lp, 0.0035, "#b8a888", { bias: -0.01 });
    const kn = T(0.044, 0.034, 0.004); loftQ(K, Ls, Q, [-0.006, 0, 0.006].map((dy, i) => ringE(vadd(kn, T.Y, dy), T.X, T.Z, [0.004, 0.0065, 0.004][i], [0.004, 0.0065, 0.004][i], 8)), "#b8a888", { caps: true, w: 1.4, seed: 12 });
    const tg = T(0.0, -0.045, 0.004), tagP = ringE(tg, T.X, T.Y, 0.011, 0.014, 12); rodQ(K, Ls, Q, [T(0.01, 0, 0), T(0.006, -0.02, 0.003), T(0, -0.032, 0.004)], 0.002, "#b8a888");
    faceQ(K, Ls, Q, tagP, T.Z, SC.brass, { bias: -0.03 }); inkQ(K, Q, tagP.concat([tagP[0]]), dep(K, tg) - 0.04, 1.8, 13); pts.tag = tg;
  }
  return pts;
}
export function bikeKey(K, name, p, o = {}) {
  const Ls = lights(name, { lamp: o.lamp }), Q = []; const pts = keyParts(K, Ls, Q, name, p, o);
  return { svg: outQ(Q), shadow: "", z: dep(K, p), pts };
}

// ================================================================ SHOES (lofted 0.28 m: toe cap, vamp, heel, 12 mm sole, eyelets, laces; the LEFT lace is knotted)
const SEC = [[0, 0.037, 0.105], [0.12, 0.042, 0.11], [0.35, 0.046, 0.092], [0.6, 0.05, 0.064], [0.85, 0.047, 0.044], [0.97, 0.032, 0.028], [1, 0.012, 0.014]], LEN = 0.28;
const secH = (f) => { for (let k = 0; k < SEC.length - 1; k++) if (f <= SEC[k + 1][0]) { const u = (f - SEC[k][0]) / (SEC[k + 1][0] - SEC[k][0]); return [lerp(SEC[k][1], SEC[k + 1][1], u), lerp(SEC[k][2], SEC[k + 1][2], u)]; } return [0.012, 0.014]; };
const yb = (f) => 0.012 + 0.018 * clamp(1 - (f - 0.15) / 0.2), topY = (x) => yb(x / LEN) + secH(x / LEN)[1] + 0.001;
const SOLEP = [[0, 0], [0.012, -0.034], [0.04, -0.046], [0.075, -0.04], [0.11, -0.02], [0.15, -0.02], [0.19, -0.05], [0.25, -0.056], [0.292, -0.032], [0.3, 0], [0.292, 0.032], [0.25, 0.056], [0.19, 0.05], [0.15, 0.02], [0.11, 0.02], [0.075, 0.04], [0.04, 0.046], [0.012, 0.034]];
function shoeParts(K, Ls, Q, name, state, p, o = {}) {
  const adult = o.adult ?? state === "COURT", ev = state === "EVIDENCE", hid = state === "HIDDEN", left = (o.side ?? "R") === "L", knot = o.knot ?? left, yaw = o.yaw ?? 0, roll = hid ? (left ? -PI / 2 : PI / 2) * (o.roll ?? 1) : (o.tilt ?? 0), seed = (o.seed ?? 1) * 31 + (left ? 5 : 0);
  const col = adult ? "#1e1e24" : ev ? mix(SC.shoe, "#8a7a68", 0.3) : SC.shoe, lace = adult ? "#2e2e36" : ev ? "#b8ae98" : SC.lace, soleC = adult ? "#16141a" : SC.sole, stainC = ev ? "#3a2418" : SC.stain;
  const T0 = frame(p, -yaw * 180 / PI), rl = ([x, y, z]) => [x, y * cos(roll) - z * sin(roll), y * sin(roll) + z * cos(roll)], raw = (x, y, z) => T0(...rl([x, y, z]));
  let minY = 1e9; for (const [f, w, h] of SEC) for (const [y, z] of [[0, -w - 0.006], [0, w + 0.006], [yb(f) + h, w * 0.62], [yb(f) + h, -w * 0.62], [yb(f) + h * 0.55, w * 1.02], [yb(f) + h * 0.55, -w * 1.02]]) minY = Math.min(minY, raw(f * LEN, y, z)[1]);
  const dy = p[1] - minY, T = (x, y, z) => { const q = raw(x, y, z); return [q[0], q[1] + dy, q[2]]; }; T.X = T0.rot(rl([1, 0, 0])); T.Y = T0.rot(rl([0, 1, 0])); T.Z = T0.rot(rl([0, 0, 1]));
  const verts = [], V = (x, y, z) => { const q = T(x, y, z); verts.push(q); return q; };
  const rings = SEC.map(([f, w, h]) => [[f * LEN, yb(f), -w], [f * LEN, yb(f), w], [f * LEN, yb(f) + h * 0.55, w * 1.02], [f * LEN, yb(f) + h, w * 0.62], [f * LEN, yb(f) + h, -w * 0.62], [f * LEN, yb(f) + h * 0.55, -w * 1.02]].map(([x, y, z]) => V(x, y, z)));
  const blot = (i, j) => h2(i >> 1, j + (left ? 7 : 0), seed) < 0.42, tide = (i, j) => !blot(i, j) && (blot(i + 1, j) || blot(i - 1, j) || blot(i, (j + 1) % 6) || blot(i, (j + 5) % 6));
  loftQ(K, Ls, Q, SEC.map(([f, w]) => [[f * LEN, 0, -w - 0.006], [f * LEN, 0, w + 0.006], [f * LEN, 0.012, w + 0.006], [f * LEN, 0.012, -w - 0.006]].map(([x, y, z]) => V(x, y, z))), soleC, { caps: true, w: 1.8, seed });
  boxQ(K, Ls, Q, T, [0, 0.012, -0.04], [0.07, 0.03, 0.04], adult ? "#24202a" : "#3a2a20", { w: 1.8, seed: seed + 2 }); [[0, 0.012, -0.04], [0.07, 0.03, 0.04]].forEach((c) => V(...c));
  loftQ(K, Ls, Q, rings, col, { caps: true, w: 2.4, seed: seed + 4, colAt: (i, j, c) => { let cc = c; if (i >= 4 && !adult) cc = mix(cc, "#8a5a36", 0.25); if ((hid || ev) && !adult) { if (blot(i, j)) cc = mix(cc, stainC, hid ? 0.6 : 0.5); else if (tide(i, j)) cc = mix(cc, stainC, 0.3); } return cc; } });
  // dark opening, tongue, welt line + stitches, toe scuff
  const oc = ringE(T(0.075, topY(0.075) + 0.001, 0), T.X, T.Z, 0.058, 0.03, 12); faceQ(K, Ls, Q, oc, T.Y, "#2e211c", { bias: -0.01 }); inkQ(K, Q, oc.concat([oc[0]]), dep(K, T(0.075, 0.1, 0)) - 0.02, 1.8, seed + 8);
  const tg = [T(0.125, topY(0.125) + 0.002, -0.024), T(0.125, topY(0.125) + 0.002, 0.024), T(0.185, topY(0.185) + 0.012, 0.022), T(0.185, topY(0.185) + 0.012, -0.022)]; faceQ(K, Ls, Q, tg, T.Y, mix(col, "#c89a68", 0.35), { bias: -0.015 }); inkQ(K, Q, tg.concat([tg[0]]), dep(K, tg[0]) - 0.025, 1.6, seed + 9);
  let st = ""; for (const sg of [-1, 1]) for (let x = 0.02; x < 0.27; x += 0.014) { const [w] = secH(x / LEN), a = proj(K, T(x, yb(x / LEN) + 0.004, sg * (w + 0.003))), b = proj(K, T(x + 0.007, yb((x + 0.007) / LEN) + 0.004, sg * (w + 0.003))); if (a && b) st += `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`; }
  Q.push([dep(K, T(0.14, 0.02, 0)) - 0.03, `<path d="${st}" stroke="${ev ? "#a8967a" : adult ? "#5a5a64" : "#c9a67a"}" stroke-width="1.8" fill="none"/>`]);
  if (!adult && !ev) { const sc = [T(0.235, topY(0.235) - 0.014, 0.043), T(0.262, topY(0.262) - 0.016, 0.036), T(0.255, topY(0.255) - 0.02, 0.047)]; faceQ(K, Ls, Q, sc, T.Z, "#a8744a", { flat: true, bias: -0.01 }); }
  if (adult) { const sh = [T(0.1, topY(0.1) + 0.0015, -0.018), T(0.22, topY(0.22) + 0.0015, -0.02), T(0.23, topY(0.23) + 0.0015, -0.008), T(0.11, topY(0.11) + 0.0015, -0.006)], q = P3(K, sh); if (q) Q.push([dep(K, sh[0]) - 0.05, `<path d="${pth(q)}Z" fill="#ffffff" opacity="0.38"/>`]); }
  // eyelets + 4 lace crossings + bow; the LEFT lace has a knot lump mid-lace
  for (let k = 0; k < 4; k++) { const x = 0.135 + k * 0.026, y = topY(x) + 0.004; for (const sg of [-1, 1]) { const c = proj(K, T(x, y, sg * 0.032)); if (c) Q.push([dep(K, T(x, y, 0)) - 0.02, `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(pxm(K, T(x, y, 0), 0.0045, 1.4, 5))}" fill="#16100c"/>`]); }
    const y2 = topY(x) + 0.009; rodQ(K, Ls, Q, [T(x - 0.009, y2, -0.027), T(x + 0.009, y2, 0.027)], 0.0075, lace, { bias: -0.03, ink: true }); rodQ(K, Ls, Q, [T(x - 0.009, y2, 0.027), T(x + 0.009, y2, -0.027)], 0.0075, lace, { bias: -0.035, ink: true }); }
  { const y0 = topY(0.128) + 0.012; for (const s of [-1, 1]) rodQ(K, Ls, Q, [T(0.128, y0, 0), T(0.118, y0 + 0.010, s * 0.012), T(0.098, y0 + 0.012, s * 0.03), T(0.1, y0 + 0.006, s * 0.044), T(0.122, y0 + 0.002, s * 0.02)], 0.0065, lace, { bias: -0.04 });
    rodQ(K, Ls, Q, [T(0.128, y0, 0), T(0.112, y0 - 0.002, -0.045), T(0.1, y0, -0.07)], 0.005, lace, { bias: -0.04 }); }
  if (knot) { const x = 0.187, y = topY(x) + 0.014, kc = T(x, y, 0.001); loftQ(K, Ls, Q, [-0.008, 0, 0.008].map((dx, i) => ringE(T(x + dx, y, 0.001), T.Y, T.Z, [0.004, 0.0085, 0.004][i], [0.004, 0.0085, 0.004][i], 8)), lace, { caps: true, w: 1.8, seed: seed + 20, bias: -0.06 });
    rodQ(K, Ls, Q, [kc, T(x + 0.012, y + 0.004, -0.014), T(x + 0.02, y + 0.002, -0.02)], 0.004, lace, { bias: -0.07 }); rodQ(K, Ls, Q, [kc, T(x - 0.006, y + 0.006, 0.016), T(x - 0.016, y + 0.003, 0.02)], 0.004, lace, { bias: -0.07 }); }
  if (ev) { for (let i = 0; i < 7; i++) { const x0 = 0.03 + 0.03 * i, z0 = (h2(i, 1, seed) - 0.5) * 0.04, a = V(x0, topY(x0) + 0.0008, z0), b = V(x0 + 0.012 + 0.01 * h2(i, 2, seed), topY(x0 + 0.015) + 0.0008, z0 + 0.012 * (i % 2 ? 1 : -1)); rodQ(K, Ls, Q, [a, b], 0.0012, "#2a1a12", { px: 2, flat: true, ink: false, bias: -0.04 }); }
    const lp = T(0.2, topY(0.2) + 0.012, 0.027), tagC = T(0.17, 0.003, 0.1), tagP = [T(0.155, 0.003, 0.08), T(0.185, 0.003, 0.08), T(0.185, 0.003, 0.12), T(0.155, 0.003, 0.12)]; faceQ(K, Ls, Q, tagP, [0, 1, 0], SC.tag, { bias: -0.01 }); inkQ(K, Q, tagP.concat([tagP[0]]), dep(K, tagC) - 0.02, 1.8, seed + 30);
    rodQ(K, Ls, Q, [lp, T(0.19, 0.03, 0.05), T(0.17, 0.006, 0.082)], 0.0025, "#a89a78", { bias: -0.05 }); }
  return { T, verts, pts: { heel: T(0, 0.03, 0), toe: T(0.28, 0.03, 0), ankle: T(0.075, topY(0.075), 0), lace: T(0.187, topY(0.187) + 0.01, 0) } };
}
export function shoe(K, name, state, p, o = {}) {
  const Ls = lights(name, { lamp: o.lamp }), Q = [], r = shoeParts(K, Ls, Q, name, state, p, o);
  return { svg: outQ(Q), shadow: shadowOf(K, name, r.verts, groundOf(name), p[1], o), z: dep(K, p), pts: r.pts };
}
const inPoly = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > pt[1]) !== (poly[j][1] > pt[1]) && pt[0] < (poly[j][0] - poly[i][0]) * (pt[1] - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) c = !c; return c; };
export function shoePair(K, name, state, o = {}) {
  const x = o.x ?? 1.32, z = o.z ?? 0.28, gap = o.gap ?? 0.16, y = o.y ?? 0, yaw = o.yaw ?? 0, Ls = lights(name, { lamp: o.lamp }), t = o.t || 0;
  const sx = -sin(yaw), sz = cos(yaw), hid = state === "HIDDEN";
  const spots = [{ side: "L", p: [x + sx * gap / 2, y, z + sz * gap / 2], yaw: yaw + (hid ? 0.25 : 0.04) }, { side: "R", p: [x - sx * gap / 2 + (hid ? 0.07 * cos(yaw) : 0), y, z - sz * gap / 2 + (hid ? 0.07 * sin(yaw) : 0)], yaw: yaw + (hid ? -0.2 : -0.03) }];
  if (state === "MARKS") {
    const Q = [], g = LIGHT[name].mat?.grass || { lit: "#3e6058" }, pat = spots.map((s) => SOLEP.map(([u, v]) => [s.p[0] + (u * 0.28 / 0.3) * cos(s.yaw) - v * 0.9 * sin(s.yaw), s.p[2] + (u * 0.28 / 0.3) * sin(s.yaw) + v * 0.9 * cos(s.yaw)]));
    pat.forEach((pl, i) => { const P = pl.map(([px, pz]) => [px, y + 0.004, pz]); faceQ(K, Ls, Q, P, [0, 1, 0], "#2e5a34", { bias: 0.5 }); inkQ(K, Q, P.concat([P[0]]), dep(K, cen(P)) + 0.4, 1.6, 40 + i); });
    // the pressed grass: short dark flattened ticks across each patch
    pat.forEach((pl, i) => { for (let k = 0; k < 14; k++) { const c = [cen(pl.map(([a, b]) => [a, 0, b]))[0] + (h2(k, i, 3) - 0.5) * 0.22, cen(pl.map(([a, b]) => [a, 0, b]))[2] + (h2(k, i, 4) - 0.5) * 0.07]; if (!inPoly([c[0], c[2]], pl) && !inPoly(c.length === 3 ? [c[0], c[2]] : c, pl)) continue; rodQ(K, Ls, Q, [[c[0], y + 0.006, c[2]], [c[0] + 0.03 * cos(spots[i].yaw + 0.5), y + 0.006, c[2] + 0.03 * sin(spots[i].yaw + 0.5)]], 0.002, "#1c3a22", { px: 2, ink: false, bias: 0.4 }); } });
    let dw = "", gl = ""; for (let k = 0; k < 150; k++) { const px = x + (h2(k, 1, 77) - 0.35) * 1.0, pz = z + (h2(k, 2, 77) - 0.5) * 0.9; if (pat.some((pl) => inPoly([px, pz], pl))) continue; const q = proj(K, [px, y + 0.004, pz]); if (!q || dep(K, [px, y, pz]) > 6) continue;
      const rd = 3 + h2(k, 3, 77); dw += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(rd)}" fill="${LIGHT.DAWN.mat.dew}" stroke="#2a4048" stroke-width="1.3"/>`; if (k % 12 === 0 && sin(t * 9.4 + k * 2.3) > 0.6) gl += glint(q[0] - 1, q[1] - 1, 7, "#ffffff"); }
    Q.push([dep(K, [x, y, z]) + 0.3, dw + gl]);
    // one blade springs back (0 -> 3 s): a curved tapered blade from the left patch's edge
    { const u = ease(t / 3), a = lerp(0.22, 1.15, u), base = [x + 0.05, y, z + gap / 2 + 0.05], Ld = 0.16, cu = (s) => [base[0] + Ld * s * cos(a) * 0.35, y + Ld * s * sin(a) - 0.02 * s * s * (1 - u), base[2] + Ld * s * cos(a) * 0.93 * (1 - 0)], pts = [0, 0.25, 0.5, 0.75, 1].map(cu), q = pts.map((v) => proj(K, v));
      if (q.every(Boolean)) { const wd = 5 * kpx(K, base) / 1500 * 3, left = q.map((v, i) => [v[0] - wd * (1 - i / 4), v[1]]), right = q.map((v, i) => [v[0] + wd * (1 - i / 4), v[1]]).reverse(), gc = tone(Ls, g.lit, pts[2], [0, 1, 0]); Q.push([dep(K, base) - 0.3, `<path d="${pth(left.concat(right))}Z" fill="${gc}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`]); } }
    const vs = pat.flat().map(([a, b]) => [a, y, b]); return { svg: outQ(Q), shadow: "", z: dep(K, [x, y, z]), pts: { left: spots[0].p, right: spots[1].p, blade: [x + 0.05, y, z + gap / 2 + 0.05] } };
  }
  const Q = [], verts = [], pts = {};
  for (const s of spots) { const r = shoeParts(K, Ls, Q, name, state, s.p, { side: s.side, yaw: s.yaw, seed: s.side === "L" ? 2 : 1 }); verts.push(...r.verts); pts[s.side] = r.pts; }
  return { svg: outQ(Q), shadow: shadowOf(K, name, verts, groundOf(name), y, o), z: dep(K, [x, y, z]), pts };
}

// ================================================================ MOSS MAT (0.6 x 0.4, torn edge, 2 cm brown underlayer, white root threads, lifted by a hand)
export function mossMat(K, name, o = {}) {
  const Ls = lights(name, { lamp: o.lamp }), Q = [], x0 = o.x ?? 0.1, z0 = o.z ?? 0, y0 = o.y ?? 0, u = clamp(o.u ?? 0), th = u * 62 * PI / 180, hing = (o.hinge ?? "-z") === "-z" ? -1 : 1, T = frame([x0, y0, z0], o.yaw ?? 0), NU = 20, NV = 14;
  const loc = (i, j, top) => { let x = -0.3 + 0.6 * i / NU, z = -0.2 + 0.4 * j / NV; const edge = i === 0 || j === 0 || i === NU || j === NV; if (edge) { x += (h2(i, j, 5) - 0.5) * 0.04 * (i === 0 ? -1 : i === NU ? 1 : 0.3); z += (h2(i, j, 6) - 0.5) * 0.04 * (j === 0 ? -1 : j === NV ? 1 : 0.3); }
    let y = top ? 0.024 + 0.011 * h2(i, j, 7) - (edge ? 0.006 : 0) : 0.004; const zh = hing * -0.2, rz = (z - zh) * hing, ry = y; // rotate about the hinge edge
    const qd = clamp(rz / 0.4), thp = th * qd * qd * (3 - 2 * qd) ** 0.8, ny = ry * cos(thp) + rz * sin(thp), nz = zh + hing * (rz * cos(thp) - ry * sin(thp)); return T(x, ny, nz); };
  const Tp = (i, j) => loc(i, j, true), Bp = (i, j) => loc(i, j, false), ctr = T(0, 0.012, 0); let cnt = 0;
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const P = [Tp(i, j), Tp(i, j + 1), Tp(i + 1, j + 1), Tp(i + 1, j)]; let nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0]))); if (nr[1] < 0 && u === 0) nr = vn(nr);
    const up = vnorm(vsub(vadd(cen(P), [0, 0, 0]), cen([Bp(i, j), Bp(i + 1, j + 1)]))); if (vdot(nr, up) < 0) nr = vn(nr); const wv = 0.5 + 0.5 * sin(i * 0.9 + j * 0.5) * sin(j * 1.1 - i * 0.4 + 1), c = mix(mix(SC.moss, "#4e7a34", 0.3), SC.mossD, 0.38 * wv + (h2(i, j, 9) > 0.8 ? 0.15 : 0)); faceQ(K, Ls, Q, P, nr, c, {}); cnt++;
    const B = [Bp(i, j), Bp(i + 1, j), Bp(i + 1, j + 1), Bp(i, j + 1)]; let nb = vnorm(vcross(vsub(B[1], B[0]), vsub(B[3], B[0]))); if (vdot(nb, vnorm(vsub(cen(B), cen(P)))) < 0) nb = vn(nb); faceQ(K, Ls, Q, B, nb, SC.under, { bias: 0.002 }); }
  const sides = [], rim = []; for (let i = 0; i <= NU; i++) { rim.push([i, 0]); } for (let j = 1; j <= NV; j++) rim.push([NU, j]); for (let i = NU - 1; i >= 0; i--) rim.push([i, NV]); for (let j = NV - 1; j > 0; j--) rim.push([0, j]);
  for (let k = 0; k < rim.length; k++) { const [i, j] = rim[k], [i2, j2] = rim[(k + 1) % rim.length], P = [Bp(i, j), Bp(i2, j2), Tp(i2, j2), Tp(i, j)]; let nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0]))); if (vdot(nr, vsub(cen(P), ctr)) < 0) nr = vn(nr); if (faceQ(K, Ls, Q, P, nr, SC.under, {})) inkQ(K, Q, [Tp(i, j), Tp(i2, j2)], dep(K, cen(P)) - 0.01, 2, 60 + k); }
  // moss tufts (HK ink): small 3-stroke ink fans over the top, a lit fan beside every third; the close ones bigger
  let tf = "", tl = ""; for (let k = 0; k < 170; k++) { const i = Math.floor(h2(k, 1, 12) * NU), j = Math.floor(h2(k, 2, 12) * NV), P0 = Tp(i, j), a = proj(K, P0); if (!a) continue; if (u > 0.05 && vdot(vcross(vsub(Tp(i + 1, j), P0), vsub(Tp(i, j + 1), P0)), vsub(K.C, P0)) > 0) continue;   // top faces the lens only (the lifted underside carries no moss)
    const L = clamp(0.03 * K.f3 / dep(K, P0), 3, 13);
    for (let r = 0; r < 3; r++) { const an = -PI / 2 + (r - 1) * 0.75 + (h2(k, r, 13) - 0.5) * 0.3, d = `M${n(a[0])},${n(a[1])}l${n(cos(an) * L)},${n(sin(an) * L)}`; tf += d; if (k % 3 === 0) tl += `M${n(a[0] + 4)},${n(a[1] + 1)}l${n(cos(an) * L * 0.8)},${n(sin(an) * L * 0.8)}`; } }
  Q.push([dep(K, ctr) - 0.05, `<path d="${tf}" stroke="#1e3a1c" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="${tl}" stroke="#b4d878" stroke-width="2" fill="none" stroke-linecap="round"/>`]);
  // white root threads (5 px) hang from the underside when lifted
  if (u > 0.15) { let rt = ""; for (let k = 0; k < 16; k++) { const i = 1 + Math.floor(h2(k, 1, 14) * (NU - 1)), j = 1 + Math.floor(h2(k, 2, 14) * (NV - 1)), a = Bp(i, j), dn = vadd(vadd(a, [0, -1, 0], 0.05 + 0.04 * h2(k, 3, 14)), T.X, (h2(k, 4, 14) - 0.5) * 0.03), A = proj(K, a), B2 = proj(K, dn), M = proj(K, vadd(vadd(a, dn), [0, 0, 0], 0)); if (A && B2) rt += `M${n(A[0])},${n(A[1])}Q${n((A[0] + B2[0]) / 2 + 6 * (k % 3 - 1))},${n((A[1] + B2[1]) / 2)} ${n(B2[0])},${n(B2[1])}`; }
    Q.push([dep(K, ctr) - 0.04, `<path d="${rt}" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${rt}" stroke="#f2efe6" stroke-width="5" fill="none" stroke-linecap="round"/>`]); }
  const verts = []; for (let i = 0; i <= NU; i++) for (const j of [0, NV]) verts.push(Tp(i, j)); for (let j = 0; j <= NV; j++) for (const i of [0, NU]) verts.push(Tp(i, j));
  return { svg: outQ(Q), shadow: shadowOf(K, name, verts.concat(verts.map((v) => [v[0], y0 + 0.001, v[2]])), groundOf(name), y0, o), z: dep(K, ctr), pts: { liftPt: Tp(NU >> 1, hing > 0 ? NV : 0), centre: ctr, cornerL: Tp(0, hing > 0 ? NV : 0), cornerR: Tp(NU, hing > 0 ? NV : 0) } };
}

// ================================================================ BINOCULARS 7x50 porro + the mask
const sub = (T, dx, dy, dz) => { const f = (x, y, z) => T(x + dx, y + dy, z + dz); f.X = T.X; f.Y = T.Y; f.Z = T.Z; f.rot = T.rot; return f; };
export function binoculars(K, name, p, o = {}) {
  const Ls = lights(name, { lamp: o.lamp }), Q = [], T = frame(p, o.yaw ?? 0, o.pitch ?? 0, o.roll ?? 0), CH = chromeP(name), verts = [], sd = 17;
  for (const s of [-1, 1]) {
    const To = sub(T, 0.07 * s, 0, 0), Te = sub(T, 0.034 * s, 0.004, 0);
    latheQ(K, Ls, Q, To, [[-0.01, 0.026], [0.02, 0.028], [0.1, 0.029], [0.108, 0.029]], SC.bino, { k: 14, w: 2.4, seed: sd + s });
    latheQ(K, Ls, Q, To, [[0.104, 0.0335], [0.119, 0.0335]], SC.chrome, { k: 14, paint: CH, w: 2, seed: sd + 3 + s });
    const gl = ringE(To(0, 0, 0.1195), T.X, T.Y, 0.026, 0.026, 14); faceQ(K, Ls, Q, gl, T.Z, "#2c3e54", { flat: true, bias: -0.02 }); inkQ(K, Q, gl.concat([gl[0]]), dep(K, To(0, 0, 0.12)) - 0.03, 1.6, sd + 5);
    const ar = proj(K, To(-0.012 * s, 0.014, 0.1197)), ar2 = proj(K, To(0.004 * s, 0.02, 0.1197)); if (ar && ar2) Q.push([dep(K, To(0, 0, 0.12)) - 0.04, `<path d="M${n(ar[0])},${n(ar[1])}L${n(ar2[0])},${n(ar2[1])}" stroke="#fff" stroke-width="5" opacity="0.2" stroke-linecap="round"/>`]);
    latheQ(K, Ls, Q, Te, [[-0.14, 0.02], [-0.125, 0.02], [-0.118, 0.0145], [-0.05, 0.0135], [-0.02, 0.0135]], SC.bino, { k: 12, w: 2, seed: sd + 8 + s });
    latheQ(K, Ls, Q, Te, [[-0.1445, 0.0205], [-0.1385, 0.0205]], SC.chrome, { k: 12, paint: CH, w: 1.6, seed: sd + 11 + s });
    boxQ(K, Ls, Q, T, [s > 0 ? 0.03 : -0.1, -0.032, -0.07], [s > 0 ? 0.1 : -0.03, 0.03, 0.02], SC.bino, { w: 2.2, seed: sd + 14 + s }); boxQ(K, Ls, Q, T, [s > 0 ? 0.04 : -0.092, 0.03, -0.062], [s > 0 ? 0.092 : -0.04, 0.043, -0.0], SC.bino, { w: 2, seed: sd + 17 + s });
    verts.push(To(0, 0, 0.12), To(0, 0, -0.02), Te(0, 0, -0.14));
  }
  latheQ(K, Ls, Q, sub(T, 0, 0, 0), [[-0.09, 0.0125], [0.07, 0.0125]], "#2a2a30", { k: 10, w: 1.8, seed: sd + 20 }); // hinge bar
  latheQ(K, Ls, Q, sub(T, 0, 0.034, 0), [[-0.045, 0.014], [-0.01, 0.014]], SC.chrome, { k: 10, paint: CH, w: 1.8, seed: sd + 21 }); // focus wheel
  // strap: brown, from the two lugs, knotted shorter (a man's strap on a boy)
  if (o.strap !== false) { const kn = o.knot ?? true, drop = kn ? 0.13 : 0.24;
    for (const s of [-1, 1]) rodQ(K, Ls, Q, [T(0.103 * s, 0, -0.045), T(0.12 * s, -drop * 0.4, -0.06), T(0.06 * s, -drop * 0.95, -0.085), T(0, -drop, -0.09)], 0.011, SC.strap, { bias: 0.02 });
    if (kn) loftQ(K, Ls, Q, [-0.01, 0, 0.01].map((dx, i) => ringE(T(dx, -drop, -0.09), T.Y, T.Z, [0.006, 0.0105, 0.006][i], [0.006, 0.0105, 0.006][i], 8)), SC.strap, { caps: true, w: 1.8, seed: sd + 22 }); }
  const rim = T(-0.07, 0.034, 0.119), rp = proj(K, rim), g = o.glint ?? 0, ps = { eyes: T(0, 0.004, -0.145), objectives: T(0, 0, 0.12), rimGlint: rim, holdL: T(-0.1, -0.01, -0.02), holdR: T(0.1, -0.01, -0.02) };
  if (g > 0 && rp) Q.push([dep(K, rim) - 0.2, `<circle cx="${n(rp[0])}" cy="${n(rp[1])}" r="${n(7 + 14 * g)}" fill="#fff8e2" opacity="${n(0.5 * g)}"/>${glint(rp[0], rp[1], 38 * g, "#fffaf0")}`]);
  return { svg: outQ(Q), shadow: shadowOf(K, name, verts.concat([T(0, -0.02, 0)]), groundOf(name), 0, o), z: dep(K, p), pts: ps };
}
const _ids = { n: 0 }, uidm = (p) => `bp${p}${_ids.n++}`;
export function binoMask(inner) {
  const id = uidm("bm"), m1 = uidm("bk"), m2 = uidm("bk"), gr = uidm("bg"), C = [[360, 1040], [720, 1040]];
  return `<defs><clipPath id="${id}"><circle cx="360" cy="1040" r="520"/><circle cx="720" cy="1040" r="520"/></clipPath><linearGradient id="${gr}" x1="0" y1="1920" x2="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2c3e54"/><stop offset="1" stop-color="#3a5068"/></linearGradient>`
    + C.map((c, i) => `<mask id="${i ? m2 : m1}"><rect width="1080" height="1920" fill="#fff"/><circle cx="${C[1 - i][0]}" cy="${C[1 - i][1]}" r="520" fill="#000"/></mask>`).join("") + `</defs><rect width="1080" height="1920" fill="url(#${gr})"/><g clip-path="url(#${id})">${inner}</g>`
    + C.map((c, i) => `<g mask="url(#${i ? m2 : m1})"><circle cx="${c[0]}" cy="${c[1]}" r="520" fill="none" stroke="#1a2230" stroke-width="36"/></g>`).join("") + C.map((c) => `<path d="M${c[0] - 360},${c[1] - 250}A420,420 0 0 1 ${c[0] - 120},${c[1] - 400}" stroke="#fff" stroke-width="6" fill="none" opacity="0.1" stroke-linecap="round"/>`).join(""); }

// ================================================================ HANDCUFFS (30): two 3D rings, 3 links, a ratchet arm that swings shut in 0.15 s, 2 px recoil
export function cuffs(K, name, p, o = {}) {
  const Ls = lights(name, { lamp: o.lamp }), T = frame(p, o.yaw ?? 0), CH = chromeP(name), k = ease(o.k ?? 0), gap = o.gap ?? 0.09, since = o.since ?? -1, rec = since >= 0 && since < 0.15 ? 2 * (1 - since / 0.15) * cos(since * 40) : 0, Q = [], Qa = [], verts = [], pts = {};
  const R = 0.034, rr = 0.0065, rw = 0.0085, GAP = 70 * PI / 180, a0 = 125 * PI / 180, a1 = a0 + TAU - GAP;
  for (const s of [-1, 1]) {
    const c = T(s * (R + gap / 2 + 0.006), 0, 0);
    loftQ(K, Ls, Q, torusRings(c, T.X, T.Y, T.Z, R, rr, rw, 24, 8, a0, a1), SC.steel, { paint: CH, caps: true, w: 2, seed: 5 + s });
    const off = -(1 - k) * 0.95, arm = torusRings(c, T.X, T.Y, T.Z, R, rr, rw, 7, 8, a1 - TAU + off, a1 - TAU + GAP + off).map((r) => r.map((v) => vadd(v, T.Z, -(1 - k) * 0.012)));
    loftQ(K, Ls, Qa, arm, SC.steel, { paint: CH, caps: true, w: 2, seed: 9 + s });
    boxQ(K, Ls, Q, sub(T, s * (R + gap / 2 + 0.006), 0, 0), [-0.012, R - 0.004, -0.011], [0.012, R + 0.016, 0.011], "#7a808c", { w: 2, seed: 13 + s });
    const hl = Array.from({ length: 8 }, (_, i) => { const a = a0 + 0.3 + i * 0.12; return vadd(vadd(c, T.X, (R + 0.001) * cos(a)), T.Y, (R + 0.001) * sin(a)); }); rodQ(K, Ls, Q, hl.map((v) => vadd(v, T.Z, -rw)), 0.003, "#ffffff", { px: 3, flat: true, ink: false, bias: -0.05 });
    verts.push(c); pts[s < 0 ? "ringA" : "ringB"] = c;
  }
  // chain: 3 oval links, alternating flat / on edge, between the two housings
  const L0 = -gap / 2 + 0.002, LN = gap / 2 - 0.002, ll = (LN - L0) / 3;
  for (let i = 0; i < 3; i++) { const cx = L0 + ll * (i + 0.5), flat = i % 2 === 0, V = flat ? T.Z : T.Y, rings = Array.from({ length: 12 }, (_, q) => { const a = q / 12 * TAU, ctr = T(cx + 0.5 * ll * 0.78 * cos(a), 0, 0), cp = vadd(ctr, V, 0.0075 * sin(a)), N = vnorm(vadd(vm(T.X, 0.0075 * cos(a)), V, 0.5 * ll * 0.78 * sin(a))); return ringE(cp, N, vnorm(vcross(N, T.X)), 0.0028, 0.0028, 6); }); loftQ(K, Ls, Q, rings, SC.steel, { wrap: true, paint: CH, w: 1.6, seed: 20 + i }); }
  pts.chain = T(0, 0, 0);
  const recDx = n(rec * 0.5), recDy = n(rec);
  return { svg: outQ(Q) + `<g transform="translate(${recDx},${recDy})">${outQ(Qa)}</g>`, shadow: shadowOf(K, name, verts, groundOf(name), 0, o), z: dep(K, p), pts };
}

// ================================================================ GAVEL (birch head, dark band, round block with its worn ring)
export function gavel(K, name, p, o = {}) {
  const Ls = lights(name, { lamp: o.lamp }), Q = [], yaw = o.yaw ?? 0, a = (o.lift ?? 0) * PI / 180, CH = chromeP(name), Ty = frame(p, yaw), Zy = Ty.Z, Yv = [0, 1, 0], verts = [];
  const Tb = frame(vadd(p, Yv, -0.04), yaw, 90); latheQ(K, Ls, Q, Tb, [[0, 0.07], [0.038, 0.066], [0.04, 0.066]], SC.gavel, { k: 18, w: 2.4, seed: 3 });
  const ringW = ringE(vadd(p, Yv, 0.0015), Ty.X, Zy, 0.045, 0.045, 18); rodQ(K, Ls, Q, ringW.concat([ringW[0]]), 0.006, mix(SC.gavel, "#ffffff", 0.25), { px: 4, flat: true, ink: false, bias: -0.2 });
  const L = 0.22, hd0 = vadd(p, Yv, 0.034), G = vadd(hd0, Zy, -L), hc = vadd(vadd(G, Zy, L * cos(a)), Yv, L * sin(a)), Th = frame(G, yaw, (o.lift ?? 0)), Tw = frame(hc, yaw + 90, 0);
  latheQ(K, Ls, Q, Th, [[0, 0.015], [0.012, 0.0125], [0.1, 0.0105], [L - 0.02, 0.0095], [L, 0.0095]], SC.gavel, { k: 10, w: 2, seed: 5 });
  latheQ(K, Ls, Q, Tw, [[-0.055, 0.026], [-0.049, 0.032], [0.049, 0.032], [0.055, 0.026]], SC.gavel, { k: 16, w: 2.4, seed: 7 });
  latheQ(K, Ls, Q, Tw, [[-0.013, 0.0335], [0.013, 0.0335]], SC.band, { k: 16, w: 2, seed: 9, bias: -0.02 });
  verts.push(vadd(p, Ty.X, 0.07), vadd(p, Ty.X, -0.07), vadd(p, Zy, 0.07), vadd(p, Zy, -0.07), hc, G, vadd(hc, Tw.Z, 0.055), vadd(hc, Tw.Z, -0.055));
  return { svg: outQ(Q), shadow: shadowOf(K, name, verts.map((v) => [v[0], v[1], v[2]]), groundOf(name), p[1] - 0.04, o), z: dep(K, p), pts: { grip: vadd(vadd(G, Zy, 0.03 * cos(a)), Yv, 0.03 * sin(a)), head: hc, block: p } };
}

// ================================================================ KIOSK SHUTTER (27): top hinge, 0 -> 95 deg in 0.4 s, the sticks fall
export function shutter(K, name, p, o = {}) {
  const Ls = lights(name, { lamp: o.lamp }), Q = [], w = o.w ?? 1.1, h = o.h ?? 0.8, u = clamp(o.u ?? 0), th = 95 * (1 - ease(u)) * PI / 180, yaw = o.yaw ?? 0, gy = o.ground ?? 0;
  const T = frame(p, yaw, th * 180 / PI - 90), thk = 0.03, planks = 5, pw = w / planks;
  for (let i = 0; i < planks; i++) boxQ(K, Ls, Q, T, [-w / 2 + i * pw + 0.004, 0, 0], [-w / 2 + (i + 1) * pw - 0.004, thk, h], i % 2 ? SC.kiosk : mix(SC.kiosk, "#6a2418", 0.12), { w: 2, seed: 3 + i });
  for (const x of [-w / 2, w / 2 - 0.05]) boxQ(K, Ls, Q, T, [x, thk, 0], [x + 0.05, thk + 0.006, h], SC.trim, { w: 1.6, seed: 20 }); for (const z of [0, h - 0.05]) boxQ(K, Ls, Q, T, [-w / 2, thk, z], [w / 2, thk + 0.006, z + 0.05], SC.trim, { w: 1.6, seed: 24 });
  boxQ(K, Ls, Q, T, [-w / 2 + 0.05, thk, h * 0.46], [w / 2 - 0.05, thk + 0.012, h * 0.46 + 0.05], mix(SC.kiosk, "#6a2418", 0.3), { w: 1.6, seed: 28 });  // a batten
  for (const s of [-1, 1]) boxQ(K, Ls, Q, T, [s * (w / 2 - 0.1) - 0.04, thk, 0.01], [s * (w / 2 - 0.1) + 0.04, thk + 0.012, 0.05], "#2a2a30", { w: 1.6, seed: 30 + s });  // hinges
  const knob = T(0, thk + 0.035, h * 0.9), kt = frame(T(0, thk, h * 0.9), yaw, th * 180 / PI - 90 + 90); latheQ(K, Ls, Q, kt, [[0, 0.012], [0.03, 0.012], [0.04, 0.02], [0.05, 0.02]], "#c8a060", { k: 10, w: 1.8, seed: 36 });
  // 2 propping sticks: from the free edge to the ground; once the arm pulls (u > 0.1) they fall away over the road
  const edge = (x) => T(x, 0.0, h), u0 = 0.1, e0 = (x) => { const th0 = 95 * (1 - ease(u0)) * PI / 180, T0 = frame(p, yaw, th0 * 180 / PI - 90); return T0(x, 0, h); };
  for (const s of [-1, 1]) { const x = s * (w / 2 - 0.12), foot = (() => { const e = e0(x); return [e[0], gy, e[2]]; })(); let top;
    if (u <= u0) top = edge(x); else { const v = vsub(e0(x), foot), a = ease((u - u0) / 0.5) * PI / 2, f = Ty(yaw), Zv = f.Z, Lh = Math.hypot(v[1], vdot(v, Zv)), y1 = v[1] * cos(a) - vdot(v, Zv) * sin(a), z1 = v[1] * sin(a) + vdot(v, Zv) * cos(a); top = vadd(vadd(foot, [0, 1, 0], y1), Zv, z1); }
    rodQ(K, Ls, Q, [foot, top], 0.026, SC.pine, { bias: 0.03 }); }
  return { svg: outQ(Q), shadow: "", z: dep(K, p), pts: { knob, hinge: p, angle: th * 180 / PI } };
}
function Ty(yaw) { return frame([0, 0, 0], yaw); }

// ================================================================ a prop alone, under its shot's light (the props sheet)
const DEFAULT_STATE = { "bike-A": "MORNING", "bike-B": "GOLD", key: "DAWN", "shoes-PAIR": "NIGHT", "shoes-MARKS": "DAWN", "shoes-HIDDEN": "MORNING", "shoes-EVIDENCE": "LAB", "shoes-COURT": "COURT", moss: "MORNING", binoc: "DAWN", mask: "DAWN", cuffs: "STAIR", gavel: "COURT", shutter: "DUSK" };
const OUTDOOR = new Set(["GOLD", "NIGHT", "DAWN", "MORNING", "DUSK"]);
export function propView(K, t, kind, o = {}) {
  const name = o.name ?? DEFAULT_STATE[kind] ?? "MORNING", Ls = lights(name, { lamp: o.lamp }), L = LIGHT[name], out = OUTDOOR.has(name), gy = o.ground ?? 0; let s = "", sh = "", body = "", z = 0;
  s += out ? sky(K, name, t) : `<rect width="1080" height="1920" fill="${L.dark}"/>`;
  const gcol = out ? (L.mat ? L.mat.grass.lit : "#4a4a6a") : ({ HOSPITAL: "#b8b4ac", LAB: "#b8b4ac", STAIR: "#b8b4ac", COURT: "#d8b888" })[name];
  const [gx0, gx1, gz0, gz1] = o.gbox ?? (out ? [-300, 300, -12, 600] : [-12, 12, -12, 40]);
  if (!o.noGround) s += litPlane(K, Ls, [[gx0, gy, gz0], [gx1, gy, gz0], [gx1, gy, gz1], [gx0, gy, gz1]], [0, 1, 0], o.groundCol ?? gcol, 11);
  if (o.under) s += o.under(K, Ls, name);
  const put = (r) => { sh += r.shadow || ""; body += r.svg; };
  if (kind.startsWith("bike")) { const r = bike(K, name, kind.split("-")[1], { key: o.key ?? "in", dew: o.dew, t, ...o.p }); put(r); if (o.keyOut) put(bikeKey(K, name, o.keyOut, { yaw: 90, pitch: -20, ...o.keyOpt })); }
  else if (kind === "key") put(bikeKey(K, name, o.at ?? [0, 0.5, 0], o.p));
  else if (kind.startsWith("shoes")) { const st = kind.split("-")[1]; put(shoePair(K, name, st, { t, ...o.p })); }
  else if (kind === "moss") put(mossMat(K, name, { u: o.u ?? 0, ...o.p }));
  else if (kind === "binoc") put(binoculars(K, name, o.at ?? [0, 1.0, 0], { glint: 1, ...o.p }));
  else if (kind === "cuffs") put(cuffs(K, name, o.at ?? [0, 0.9, 0], { k: o.k ?? 0, ...o.p }));
  else if (kind === "gavel") put(gavel(K, name, o.at ?? [0.15, 1.15, 5.1], { lift: o.lift ?? 0, ...o.p }));
  else if (kind === "shutter") put(shutter(K, name, o.at ?? [0, 1.7, 0.9], { u: o.u ?? 0, ...o.p }));
  if (o.extra) body += o.extra(K, Ls, name);
  s += sh + body;
  if (kind === "mask") { const inn = out ? sky(K, name, t) + litPlane(K, Ls, [[-30, 0, 0], [30, 0, 0], [30, 0, 200], [-30, 0, 200]], [0, 1, 0], gcol, 11) : ""; s = binoMask(inn); }
  s += grade(K, name, { Ls });
  return s;
}

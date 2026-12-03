// Lake Bodom HK restyle, B3 TENT (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-SETS-HK.md sections 2, 4 (S1), 5 (props 1, 4, 6), 6, 8 B3).
// One module I own; it imports the B1 kit (crime-bodom-sets3.mjs, read only) and copies the old tent deformer ideas (crime-bodom-sets.mjs stays frozen). NO LETTERING.
// Deterministic: seeds (h2) + t only. Violence is never shown: shadows, shakes, dents, a blade tip only.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
// World = DESIGN-SETS-HK S1: origin = floor centre, +x along the ridge to the flap (east), +z to the lake, y up. Ridge x -1.1..1.1 at y 1.45, eaves z +-1.15 at y 0.35.
// Canvas = 6 `mesh3`-style grids deformed per vertex (slopes 12 x 6, walls 12 x 2, gables 6 x 6), cel-toned in 5 bands (the ladder LIGHT.<state>.mat.canvas) by the
// state's lights; hard rings where a lamp / the dawn spot reaches; seams (2.5 cm darker bands, double stitched), weave ticks < 1.5 m, sod cloth 0.15 m, darned L-patch.
//   tent(K, t, o) -> { svg, cut, D, G }   o (defaults in [])
//     light ["DAWN"|"NIGHT"|"GOLD"|"MORNING"; "NIGHT_BLUE" = NIGHT]   state ["STANDING"|"LAMPLIT"|"FLAT"]   inside [false] (camera stands in the tent: draw the inner faces)
//     LAMPLIT = NIGHT with the lantern on: 3 hard rings round (0,1.25,0) (#f8c470 centre -> #c88440 edge; unlit #4a5888) + the sitting outlines cast from the lamp onto the
//       canvas (o.sil [{at:[x,z], fig:(t)->[[u,v]] m}], default 4 placeholder outlines until the people lib supplies `sitOutline`).
//     amp [0] SHAKE 0..1.5 (8-12 cm ripples 4-5 Hz, ridge +-6 cm, ropes jerk, the lake-side middle peg lifts 3 cm)
//     bulge [null] {p 0..1, x [-0.4], z [0.55]} gaussian dent <= 15 cm pressed IN from outside on the lake slope (tone() shows it as 2-3 bands)
//     slit [null] seconds since the shot start (shot 1): cone dent 0.25-0.4 s, a 2 px dark slit from 0.4 s; o.slitAt [[-0.62, 0.78]] = (x, z) on the lake slope
//     u [null] COLLAPSE 0..1 = 0..1.5 s (vertex y = lerp(standing, rest) with t0 = 0.3 + 0.35 (1.1 - x)/2.2 + 0.1 s lag; front upright breaks at y 0.55 at 0.3 s, ridge
//       cracks at x 0.3, back upright ends on the bags top y 0.50, 1.1-1.5 s a puff lifts a corner 10 cm); o.tc = the same in seconds. state FLAT = the rest pose
//       (ropes slack, one peg out, the broken pole raw `#f0dcb0`, crease lines radiate from the pole ends).
//     pinned [true] the lake-side lower flap corner pinned back from shot 11 (triangle 0.45 h x 0.40 w, z 0.05..0.45); patch [true] the darned L-patch (forest slope)
//   tentInterior(K, t, o) -> SVG (the whole frame: canvas from inside + ground sheet + 4 bags + pillows + lantern + mugs / thermos / radio / bun bag + grade)
//     light ["DAWN"|"NIGHT"]  lantern [NIGHT: {on: true}; {on:false} = dark glass with one cold highlight, {swing deg, ember}]  bags [true]  stuff [true]  amp, bulge, slit, slitAt, pinned
//     shadow {pose, at:[x,z], fig (people outline fn), t0, edge, col}   blade [false] (shot 1: the tip at the slit, 0.4-0.9 s push, glint 0.9 s), bladeT0 [0]
//     figs [[{at:[x,y,z], svg}]] people cards in the bin   dew [DAWN true] beads under the ridge (one runs)   vig / glow ignored (the grade does it)
//     DAWN canvas: lake slope #d8dcea + 3 hard rings (r 0.25 / 0.45 / 0.65 at (-0.6, 0.95, 0.62), `#f6ecd8` `#ece6e0` `#dfe2ec`), forest slope #7a8cc0, gables #9aaad8, the
//       floor falls to #2a3050. NIGHT lamp on: #f0c27a r 0.5, #c89058 r 0.9, #7a5a58 beyond; lamp off: lake #3e4c88, forest #2c3870, north glow in the flap gap #6a80b8.
//   shadowOnCanvas(K, fig, pose, t, o) -> { svg, tip, pts }  fig fn(pose, t) -> [[u (across), v (up)]] m (default KILLER_OUT) projected along the sun onto the lake slope
//       (o.at [-0.75, 1.55] = (x, z) of the feet, o.cut = the slope outline clip, o.light ["DAWN"], o.col). Hard flat edge, darkest tone in the frame.
//   blade(K, tipW, t, o)  shot 1 sliver only (tip <= 0.18 m, steel `#e4ecf6` + spine, one 30 px glint at 0.9 s).   KILLER_OUT(pose, t)  the fallback outline.
//   lantern(K, p, o)  red tin storm lantern hung at p [(0,1.25,0) = the light]; o.on [true] o.swing [0] deg o.ember [false] o.st o.Ls o.light.
//   tentD(t, o) -> (standingPoint, kind) -> current point (for the board: where is the lake slope now);  SP(kind, u, v) the standing grid points;  KINDS.
//   resetTentIds() once per frame next to the sets lib's resetIds().
import { n, ns, lerp, clamp, mix, ink, glint, dashRow } from "./oldcel.mjs";
import { P3, proj, toCam, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross } from "./oldcel3d.mjs";
import { logProp } from "./contacts.mjs";
import * as S3 from "./crime-bodom-sets3.mjs";
const { LIGHT, lights, light, lum, TH, tone, litPlane, mesh3, ink3, boxL, cylinder, grade, gradeLights, bin, SUN } = S3;
const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos, INK = "#1c1a28";
const POLE = "#c89a5a", POLED = "#8a6232", RAW = "#f0dcb0", SODC = "#7a3a26", HEMP = "#d8c8a0", PATCH = "#d8c8a0";
const CANV = { rust: "#c4562a", olive: "#4e7a3a", mustard: "#d0a032", navy: "#2e4e8e" };
let TID = 0; const uid = (p) => `bt${p}${TID++}`; export const resetTentIds = () => { TID = 0; };
const ramp = (v, a, b) => clamp((v - a) / (b - a)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const fillQ = (q, col, w = 1.2) => (q && q.length > 2 ? `<path d="${pth(q)}Z" fill="${col}" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/>` : "");
const vsc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];

// ================================================================ geometry (the tent in metres)
const HX = 1.1, HZ = 1.15, RIDGE = 1.45, EAVE = 0.35, KS = (RIDGE - EAVE) / HZ;
export const KINDS = ["lakeS", "forestS", "lakeW", "forestW", "gE", "gW"];
const NOM = { lakeS: vnorm([0, HZ, RIDGE - EAVE]), forestS: vnorm([0, HZ, -(RIDGE - EAVE)]), lakeW: [0, 0, 1], forestW: [0, 0, -1], gE: [1, 0, 0], gW: [-1, 0, 0] };
const GRID = { lakeS: [12, 6], forestS: [12, 6], lakeW: [12, 2], forestW: [12, 2], gE: [6, 6], gW: [6, 6] };
const wallY = (v) => (v < 0.5 ? EAVE - 0.4 * v : 0.15 - 0.3 * (v - 0.5));   // row 1 = the 0.15 m sod cloth
export function SP(kind, u, v) {   // standing point of a grid vertex (u 0..1 along x or z, v 0..1 ridge -> ground / bottom -> top for gables)
  const sg = kind.startsWith("lake") ? 1 : -1;
  if (kind.endsWith("S")) return [-HX + 2 * HX * u, RIDGE - (RIDGE - EAVE) * v, sg * HZ * v];
  if (kind.endsWith("W")) return [-HX + 2 * HX * u, wallY(v), sg * HZ];
  const z = -HZ + 2 * HZ * u; return [kind === "gE" ? HX : -HX, v * (RIDGE - KS * Math.abs(z)), z];
}
const field = (p) => vnorm([Math.sign(p[0]) * Math.min(1, Math.abs(p[0]) / HX) ** 6, (p[1] - 0.55) * 0.8, p[2]]);   // one smooth push direction: panels never tear at ridge / eaves / gables
const HUMPS = [[-0.6, 0.3, 0.30, 0.3], [0.2, -0.4, 0.22, 0.3], [0.8, 0.5, 0.17, 0.3]];   // 3 rounded humps over the bag lanes (0.15-0.35 m)
const restH = (x, z, hp, low) => {
  const ef = Math.max(0, 1 - ((Math.abs(x) / 1.45) ** 4 + (Math.abs(z) / 1.45) ** 4)) ** 0.5; let h = 0.05;
  for (const [cx, cz, a, r2] of HUMPS) h += low * a * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / r2);
  h += hp * 0.5 * Math.exp(-((x - 0.1) ** 2 / 0.5 + z * z / 0.8)) + low * 0.25 * Math.exp(-((x + 0.9) ** 2 / 0.12 + z * z / 0.8));   // back upright on the bags (top 0.50) + the low west hump
  return h * ef + 0.02 + 0.03 * ef * (0.5 * sin(5.3 * x + 2.1 * z) + 0.5 * sin(3.7 * z - 4.1 * x + 1));
};
export function tentD(t, o = {}) {
  const amp = o.amp || 0, bl = o.bulge, sl = o.slit, flat = o.state === "FLAT", tc = o.u != null ? o.u * 1.5 : (o.tc ?? null), col = tc != null || flat, T = flat ? 99 : tc, br = 0.015 * sin(TAU * 0.2 * t);
  const sA = o.slitAt || [-0.62, 0.78];
  const D = (p, kind = "") => {
    let [x, y, z] = p; const f = field(p), w = Math.min(1, y / 0.6);
    let d = br * w;
    if (amp > 0) d += amp * 0.10 * (0.6 * sin(TAU * 4.2 * t + 5.1 * x + 3.3 * z) + 0.4 * sin(TAU * 4.9 * t - 4.2 * x + 6.1 * z + 1.7)) * w;
    x += f[0] * d; y += f[1] * d; z += f[2] * d + 0.06 * amp * sin(TAU * 2.2 * t) * (y / RIDGE) ** 2;
    if (kind === "lakeS") {
      const nr = NOM.lakeS;
      if (bl && bl.p > 0) { const e = 0.15 * bl.p * Math.exp(-(((x - (bl.x ?? -0.4)) ** 2) + ((z - (bl.z ?? 0.55)) ** 2)) / (2 * 0.28 ** 2)); x -= nr[0] * e; y -= nr[1] * e; z -= nr[2] * e; }
      if (sl != null && sl >= 0.25) { const r = Math.hypot(x - sA[0], z - sA[1]) / 0.13, e = 0.07 * Math.max(0, 1 - r) * (sl < 0.4 ? ramp(sl, 0.25, 0.4) : Math.max(0.15, 1 - ramp(sl, 0.4, 0.7))); x -= nr[0] * e; y -= nr[1] * e; z -= nr[2] * e; }
    }
    if (col) {
      const lag = 0.1 * Math.min(1, Math.hypot(Math.abs(x) - HX, z) / 1.2), t0 = 0.3 + 0.35 * (1.1 - x) / 2.2 + lag, s = flat ? 1 : ease((T - t0) / 0.45), hp = flat ? 1 : ease((T - 0.6) / 0.5), low = flat ? 1 : ease((T - 1.0) / 0.5);
      const fx = x * 1.1, fz = z * 1.25, fy = restH(x, z, hp, low);
      y += 0.12 * sin(PI * s) * Math.exp(-(((x - 0.3) / 0.35) ** 2)) * (y / RIDGE);   // the ridge cracks at x 0.3
      if (!flat && T > 1.1) y += 0.10 * Math.sin(PI * clamp((T - 1.1) / 0.4)) * Math.exp(-(((x - 1.1) ** 2) + ((z + 1.15) ** 2)) / 0.3);   // the puff: a corner lifts 10 cm
      x = lerp(x, fx, s); z = lerp(z, fz, s); y = lerp(y, fy, s);
    }
    return [x, y, z];
  };
  D.col = col; D.T = T; D.flat = flat; return D;
}

// ================================================================ canvas colour (ladder of the state; interior colours of section 2)
const LNAME = (s) => (s === "NIGHT_BLUE" || !s ? (s ? "NIGHT" : "DAWN") : s);
function ladder(name) { const M = LIGHT[name].mat?.canvas || { lit: "#ece8e0", shade: "#8e9ec0" }; return name === "NIGHT" ? { lit: mix("#4a5888", "#a8b8e8", 0.25), shade: "#4a5888" } : M; }
function outTone(Ls, name, P, nr, c0) {   // 5 bands: hot / lit / lit->shade 35 % / 70 % / shade
  const M = ladder(name), L = Ls[0], e = lum(Ls, cen(P), nr), lit = c0 || M.lit;
  return e > TH[3] ? mix(lit, L.hot, 0.7) : e > TH[2] ? lit : e > TH[1] ? mix(lit, M.shade, 0.5) : e > TH[0] ? mix(lit, M.shade, 0.88) : mix(M.shade, L.dark, 0.35);   // B5 fix b: hot / lit / 50 / 88 / dark (was 0.38 / 0.1 / 0.35 / 0.7): a 15 cm dent steps 2-3 visible bands
}
const IN = {
  DAWN: { lakeS: "#d8dcea", forestS: "#7a8cc0", gE: "#9aaad8", gW: "#9aaad8", lakeW: mix("#d8dcea", "#2a3050", 0.3), forestW: mix("#7a8cc0", "#2a3050", 0.3) },
  NIGHT_OFF: { lakeS: "#3e4c88", forestS: "#2c3870", gE: "#34408a", gW: "#34408a", lakeW: mix("#3e4c88", "#1c2240", 0.3), forestW: mix("#2c3870", "#1c2240", 0.3) },
  NIGHT_ON: { lakeS: "#7a5a58", forestS: "#7a5a58", gE: "#7a5a58", gW: "#7a5a58", lakeW: mix("#7a5a58", "#2a2438", 0.35), forestW: mix("#7a5a58", "#2a2438", 0.35) },
};
const HOT = [-0.6, 0.95, 0.62];

// ================================================================ drawing helpers
function bar(K, Ls, a, b, r, col, seed, o = {}) {   // a lit 8-sided round bar between two points
  const ax = vnorm(vsub(b, a)); let p = vcross(ax, [0, 1, 0]); if (Math.hypot(...p) < 0.05) p = vcross(ax, [1, 0, 0]); p = vnorm(p); const q = vcross(ax, p), N = 8;
  const ring = (c) => Array.from({ length: N }, (_, i) => vadd(vadd(c, p, cos(i / N * TAU) * r), q, sin(i / N * TAU) * r)), A = ring(a), B = ring(b), fac = [], vis = [];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, am = (i + 0.5) / N * TAU, nr = vadd(vsc(p, cos(am)), q, sin(am)), P = [A[i], A[j], B[j], B[i]], c = cen(P); vis[i] = vdot(nr, vsub(K.C, c)) > 0; if (!vis[i]) continue;
    fac.push([toCam(K, c)[2], fillQ(P3(K, P), tone(Ls, col, P, nr), 1.3)]);
  }
  let s = fac.sort((x, y) => y[0] - x[0]).map((x) => x[1]).join("");
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (vis[i] !== vis[j]) s += ink3(K, [A[j], B[j]], { w: 2.6, seed: seed + i }); }
  for (const [c, R, nr, cc] of [[b, B, ax, o.capB || col], [a, A, vsc(ax, -1), o.capA || col]]) if (vdot(nr, vsub(K.C, c)) > 0) s += fillQ(P3(K, R), tone(Ls, cc, R, nr), 1.2) + ink3(K, R.concat([R[0]]), { w: 2.2, seed: seed + 30 });
  return s;
}
function rope(K, Ls, pts, wM, col = HEMP) {
  const q = pts.map((p) => proj(K, p)); if (q.some((x) => !x)) return ""; const z = toCam(K, pts[pts.length >> 1])[2], w = clamp(wM * K.f3 / Math.max(0.3, z), 1.1, 9), c = tone(Ls, col, pts[1], [0, 1, 0]);
  return `<path d="${pth(q)}" fill="none" stroke="${INK}" stroke-width="${n(w + 2.2)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${pth(q)}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const sag = (a, b, s, k = 7) => Array.from({ length: k }, (_, i) => { const u = i / (k - 1); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - s * 4 * u * (1 - u), lerp(a[2], b[2], u)]; });
function planeBasis(kind) { const nr = NOM[kind], a = SP(kind, 0.5, 0.5); let U = vcross([0, 1, 0], nr); if (Math.hypot(...U) < 0.05) U = [1, 0, 0]; U = vnorm(U); return { a, nr, U, V: vcross(nr, U) }; }
function ringPoly(K, D, kind, centre, r, seed) {   // a hand-cut circle round `centre` (3D) on the panel plane, mapped through the deformer; null if the sphere of radius r misses the plane
  const B = planeBasis(kind), h = vdot(vsub(centre, B.a), B.nr), rr2 = r * r - h * h; if (rr2 <= 0.0004) return null; const rr = Math.sqrt(rr2), c0 = vadd(centre, B.nr, -h);
  return P3(K, Array.from({ length: 28 }, (_, k) => { const a = k / 28 * TAU, q = rr * (1 + 0.04 * (h2(seed, k, 5) - 0.5)); return D(vadd(vadd(c0, B.U, cos(a) * q), B.V, sin(a) * q), kind); }));
}
const grid = (D, kind, m = 1) => { const [nu, nv] = GRID[kind].map((v) => v * m), V = []; for (let j = 0; j <= nv; j++) { V[j] = []; for (let i = 0; i <= nu; i++) V[j][i] = D(SP(kind, i / nu, j / nv), kind); } return V; };
const loop = (V) => { const nv = V.length - 1, nu = V[0].length - 1, L = []; for (let i = 0; i <= nu; i++) L.push(V[0][i]); for (let j = 1; j <= nv; j++) L.push(V[j][nu]); for (let i = nu - 1; i >= 0; i--) L.push(V[nv][i]); for (let j = nv - 1; j > 0; j--) L.push(V[j][0]); return L; };

// ================================================================ the tent
export function tent(K, t, o = {}) {
  const name = LNAME(o.light), inside = !!o.inside, lampOn = name === "NIGHT" && (o.state === "LAMPLIT" || o.lamp), D = tentD(t, o), st = o.state;
  const LsO = lights(name, { lamp: 0 }), Ls = o.Ls || (inside ? o.LsIn : LsO) || LsO, tcn = D.T, collapsed = D.col, flat = D.flat, T = flat ? 99 : tcn;
  const sRef = collapsed ? clamp((T - 0.3) / 0.8) : 0, dk = LsO[0].dark;
  const inCol = IN[name === "DAWN" || name === "GOLD" || name === "MORNING" ? "DAWN" : (o.lamp ?? lampOn) ? "NIGHT_ON" : "NIGHT_OFF"];
  const panels = [], pool = [];   // pool: global cell list (collapse), panels: grouped
  const sunLs = LsO;
  for (const kind of KINDS) {
    const [nu, nv] = GRID[kind].map((v) => v * (collapsed ? 2 : 1)), V = grid(D, kind, collapsed ? 2 : 1), nomC = D(SP(kind, 0.5, 0.5), kind), ref = vnorm(vadd(vsc(NOM[kind], 1 - sRef), [0, 1, 0], sRef));
    if (!collapsed && vdot(NOM[kind], vsub(K.C, SP(kind, 0.5, 0.5))) * (inside ? -1 : 1) <= -0.35 && !(kind === "lakeS" && false)) { /* back side of the volume: skip entirely when well behind */ }
    const cells = [], sod = [];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const P = [V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]], c = cen(P); let nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0]))); if (vdot(nr, ref) < 0) nr = vsc(nr, -1);
      const face = inside ? vsc(nr, -1) : nr; if (vdot(face, vsub(K.C, c)) <= 0) continue; const q = P3(K, P); if (!q) continue;
      const isSod = kind.endsWith("W") && j === 1; let col;
      if (inside) {
        const base = isSod ? mix(SODC, "#2a2438", 0.55) : inCol[kind], e1 = lum(sunLs, c, nr), e0 = lum(sunLs, c, NOM[kind]), dd = collapsed ? 0 : e1 - e0, step = dd > 0.2 ? 2 : dd > 0.06 ? 1 : dd < -0.2 ? -2 : dd < -0.06 ? -1 : 0;   // B5 fix b: wider ladder (thresholds .2 / .06, steps .28 hot / .34 dark)
        col = step > 0 ? mix(base, sunLs[0].hot, 0.28 * step) : step < 0 ? mix(base, dk, 0.34 * -step) : base;
        if (kind === "lakeW" || kind === "forestW") col = mix(col, dk, 0.1 * j);
      } else col = isSod ? tone(sunLs, SODC, P, nr) : outTone(sunLs, name, P, collapsed ? nr : vnorm(vadd(NOM[kind], vsc(vsub(nr, NOM[kind]), 2.4))));   // B5 fix b: the dent / ripple tilt counts 2.4 x in the band choice
      const item = [toCam(K, c)[2], fillQ(q, col, 1.2)]; (isSod ? sod : cells).push(item); if (collapsed) pool.push(item);
    }
    panels.push({ kind, V, cells, sod, key: toCam(K, nomC)[2], nu, nv });
  }
  const sortj = (a) => a.sort((x, y) => y[0] - x[0]).map((x) => x[1]).join(""), parts = [];
  const lampP = [0, 1.25, 0];
  const extras = (pn) => {   // rings, patch, seams, stitches, weave of one panel
    const { kind, V, nu, nv } = pn; let s = "";
    const lp = loop(V), lq = P3(K, lp);
    const rl = []; let hot = null;   // [ [centre, [{r, col}]] ]
    if (inside && name === "DAWN" && kind === "lakeS") { const B = planeBasis(kind), h = vdot(vsub(HOT, B.a), B.nr); rl.push([vadd(HOT, B.nr, -h), [{ r: 0.65, col: "#dfe2ec" }, { r: 0.45, col: "#ece6e0" }, { r: 0.25, col: "#f6ecd8" }]]); }
    if (lampOn || (inside && name === "NIGHT" && (o.lamp ?? true))) { const rs = inside ? [{ r: 0.9, col: "#c89058" }, { r: 0.5, col: "#f0c27a" }] : [{ r: 1.55, col: "#c88440" }, { r: 1.0, col: mix("#f8c470", "#c88440", 0.5) }, { r: 0.6, col: "#f8c470" }]; rl.push([lampP, rs]); }
    if (lq && rl.length && !collapsed) {
      const id = uid("rc"); let g = "";
      for (const [c, rs] of rl) for (const { r, col } of rs) { const B = planeBasis(kind), q = ringPoly(K, D, kind, inside && name === "DAWN" ? vadd(c, B.nr, 0) : c, inside && name === "DAWN" ? r : r, 300 + r * 100); if (q) g += `<path d="${pth(q)}Z" fill="${col}"/>`; }
      if (g) s += `<clipPath id="${id}"><path d="${pth(lq)}Z"/></clipPath><g clip-path="url(#${id})">${g}</g>`;
    }
    if (!inside && kind === "forestS" && (o.patch ?? true) && !collapsed) {   // the darned L-patch
      const uv = [[0.2, 0.02], [0.4, 0.02], [0.4, 0.5], [0.6, 0.5], [0.6, 0.78], [0.2, 0.78]], e = []; for (let i = 0; i < uv.length; i++) { const a = uv[i], b = uv[(i + 1) % uv.length]; for (let k = 0; k < 4; k++) e.push(D(SP(kind, lerp(a[0], b[0], k / 4), lerp(a[1], b[1], k / 4)), kind)); }
      const pq = P3(K, e), c3 = D(SP(kind, 0.3, 0.4), kind); if (pq) { const pc = outTone(sunLs, name, e, vsc(NOM.forestS, 1), PATCH); s += fillQ(pq, pc, 1) + `<path d="${pth(pq)}Z" fill="none" stroke="${mix(pc, dk, 0.5)}" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.75"/>`; }
    }
    if (kind.endsWith("S") || kind.endsWith("W")) {   // seams: every 0.55 m, 2.5 cm wide, darker translucency (mix(panel, dark, 0.22)); double stitches near the lens
      let seam = "", stit = ""; const z0 = toCam(K, cen([V[0][0], V[nv][nu]]))[2], kpx = K.f3 / Math.max(0.5, z0);
      for (let c = 3; c < nu; c += 3) { const u = c / nu, du = 0.0125 / (2 * HX), A = [], B = [], mid = [];
        for (let j = 0; j <= nv; j++) { const v = j / nv; A.push(D(SP(kind, u - du, v), kind)); B.push(D(SP(kind, u + du, v), kind)); mid.push(D(SP(kind, u, v), kind)); }
        const sq = P3(K, A.concat(B.reverse())); if (sq) seam += `<path d="${pth(sq)}Z" fill="${dk}" opacity="0.22"/>`;
        if (z0 < 5) for (const sg of [-1, 1]) { const rowp = []; for (let j = 0; j <= nv; j++) { const q = proj(K, D(SP(kind, u + sg * du * 0.55, j / nv), kind)); if (q) rowp.push(q); } if (rowp.length > 2) stit += dashRow(rowp, { seed: c * 3 + sg, gap: clamp(0.025 * kpx, 5, 34), len: clamp(0.011 * kpx, 2.4, 11), col: inside ? "#e8eefc" : dk, tw: 1.6, op: inside ? 0.55 : 0.7, ang: PI / 2 }); }
      }
      s += seam + stit;
    }
    // weave: cross ticks 4 cm apart within 1.5 m of the lens, 1 px, 40 %
    { const [a, b, c2] = [SP(kind, 0, 0), SP(kind, 1, 0), SP(kind, 0, 1)]; const cc = D(SP(kind, 0.5, 0.5), kind); if (Math.hypot(...vsub(cc, K.C)) < 3.4) {
      const lenU = Math.hypot(...vsub(b, a)) || 0.01, lenV = Math.hypot(...vsub(c2, a)) || 0.01, NU = Math.ceil(lenU / 0.04), NV = Math.ceil(lenV / 0.04); let d = "";
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { if (((i * 7 + j * 13) & 3) !== 0 && kind !== "gE") { } const p = D(SP(kind, (i + 0.5) / NU, (j + 0.5) / NV), kind), tz = toCam(K, p); if (tz[2] < 0.3 || tz[2] > 1.5) continue; if (vdot(NOM[kind], vsub(K.C, p)) * (inside ? -1 : 1) <= 0) continue; const q = proj(K, p); if (!q || q[0] < -6 || q[0] > 1086 || q[1] < -6 || q[1] > 1926) continue; const l = clamp(0.012 * K.f3 / tz[2], 2, 9); d += `M${n(q[0])},${n(q[1] - l)}v${n(2 * l)}M${n(q[0] - l)},${n(q[1])}h${n(2 * l)}`; }
      if (d) s += `<path d="${d}" stroke="${inside ? "#f4f6ff" : dk}" stroke-width="1" opacity="${inside ? 0.28 : 0.4}" fill="none"/>`; } }
    return s;
  };
  // panels: grouped (convex volume) or one global cell sort (collapse folds overlap)
  if (collapsed) parts.push([1e9, sortj(pool)]);
  else for (const pn of panels) { const vis = pn.cells.length + pn.sod.length; if (!vis) continue; parts.push([pn.key, sortj(pn.cells) + extras(pn) + sortj(pn.sod)]); }
  parts.sort((a, b) => b[0] - a[0]);
  let body = parts.map((x) => x[1]).join("");
  // lamp shadows on the lit canvas (LAMPLIT outside): sitting outlines projected from the lamp
  if (lampOn && !inside && !collapsed && o.sil !== false) { const sil = o.sil || SIT_DEFAULT; for (const sf of sil) { const pts = projectFromLamp(sf, lampP, t); const q = pts && P3(K, pts.map((p) => D(p, "lakeS"))); if (q && pts.length > 3) body += `<path d="${pth(q)}Z" fill="#6a3c22" opacity="0.8"/>`; } }
  // flap: two triangular door panels, 5 ties, the pinned corner
  let flap = "";
  { const G = (z, y) => D([HX + (inside ? -0.006 : 0.006), y, z], "gE"), cE = G(0, 0.6), side = vdot(NOM.gE, vsub(K.C, cE)) * (inside ? -1 : 1) > 0;
    if (side && (!collapsed || T < 0.5)) {
      const tri = (pts) => P3(K, pts.map(([z, y]) => G(z, y))), dc = inside ? mix(inCol.gE, dk, 0.1) : mix(outTone(sunLs, name, [cE], NOM.gE), "#000000", 0.07);
      flap += fillQ(tri([[-0.45, 0], [0, 0], [0, 1.3]]), dc, 1.6) + fillQ(tri([[0, 0], [0.45, 0], [0, 1.3]]), dc, 1.6);
      for (let i = 0; i < 5; i++) { const yy = 0.15 + i * 0.22; flap += fillQ(tri([[-0.05, yy - 0.015], [0.05, yy - 0.015], [0.05, yy + 0.03], [-0.05, yy + 0.03]]), inside ? "#aab6d8" : "#6a5a48", 1.2); }
      flap += ink3(K, [G(0, 0), G(0, 1.3)], { w: 2.2, seed: 41, op: 0.7 });
      if (o.pinned ?? true) { const pt = tri([[0.05, 0], [0.45, 0], [0.05, 0.45]]); if (pt) flap += fillQ(pt, inside ? (name === "NIGHT" ? ((o.lamp ?? true) ? "#6a80b8" : "#6a80b8") : "#bfd8f4") : (lampOn ? "#f8c470" : "#1c2236"), 1.6) + ink3(K, [G(0.05, 0.45), G(0.45, 0)], { w: 2.4, seed: 42 }); }
    } }
  // outlines of the panels (hand-ruled ink): ridge, eaves, gable edges
  let edges = ""; if (!collapsed) for (const pn of panels) if (pn.cells.length) { const { V, nu, nv } = pn; edges += ink3(K, V[0], { w: 2.6, seed: 71 }) + ink3(K, V[nv], { w: 2.6, seed: 72 }) + ink3(K, V.map((r) => r[0]), { w: 2.6, seed: 73 }) + ink3(K, V.map((r) => r[nu]), { w: 2.6, seed: 74 }); }
  // slit (2 px dark) from 0.4 s
  let slit = ""; if (o.slit != null && o.slit >= 0.4) { const a = o.slitAt || [-0.62, 0.78], yy = (z) => RIDGE - KS * z, A = D([a[0] + 0.02, yy(a[1] - 0.06), a[1] - 0.06], "lakeS"), B = D([a[0] - 0.03, yy(a[1] + 0.07), a[1] + 0.07], "lakeS"), qa = proj(K, A), qb = proj(K, B); if (qa && qb) slit = `<path d="M${n(qa[0])},${n(qa[1])}L${n(qb[0])},${n(qb[1])}" stroke="#12162a" stroke-width="2.4" stroke-linecap="round"/>`; }
  // poles, ropes, pegs (outside only)
  let eP = "", wP = "", ropes = "", wBefore = false;
  if (!inside) {
    const rr = 0.0175, X = 1.118, brk = flat || T >= 0.3, ang = brk ? (flat ? 1 : ease((T - 0.3) / 0.6)) * 82 * PI / 180 : 0, drop = flat ? 1 : ease((T - 0.4) / 0.7), B0 = [X, 0.55, 0];
    eP += bar(K, LsO, [X, 0, 0], brk ? B0 : [X, 1.5, 0], rr, POLE, 80, { capB: RAW });
    if (brk) { const base = [X + 0.3 * drop, lerp(0.55, 0.03, drop), 0], top = vadd(base, [sin(ang), cos(ang), 0], 0.95); eP += bar(K, LsO, base, top, rr, POLE, 90, { capA: RAW });
      for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.55 + ang * 0.5, s0 = [X + (i - 1) * 0.008, 0.55, (i - 1) * 0.008], s1 = [s0[0] + sin(a) * 0.09, 0.55 + cos(a) * 0.09, s0[2]]; eP += bar(K, LsO, s0, s1, 0.004, RAW, 95 + i); } }
    else { eP += bar(K, LsO, [1.10, 1.425 + 0.0175, 0], [1.19, 1.425 + 0.0175, 0], 0.0175, POLED, 85); }
    const lean = flat ? 70.5 * PI / 180 : ease((T - 0.6) / 0.5) * 70.5 * PI / 180; wBefore = lean > 0.3;
    wP += bar(K, LsO, [-X, 0, 0], [-X + sin(lean) * 1.5, cos(lean) * 1.5, 0], rr, POLE, 100) + (lean < 0.05 ? bar(K, LsO, [-1.19, 1.4425, 0], [-1.10, 1.4425, 0], 0.0175, POLED, 105) : "");
    // ropes: 2 per gable (pole top -> pegs at x +-2.2, z +-0.7), 3 per side (eave -> pegs at z +-1.9). sag 3 cm standing, slack when down.
    const ss = collapsed ? 0.18 : 0.03; let pegs = "", i = 0;
    const peg = (p, tiltOut) => { const a = tiltOut ? [p[0] + 0.32, 0.012, p[2] + 0.12] : [p[0], 0, p[2]], b = tiltOut ? [a[0] + 0.15, 0.02, a[2] + 0.03] : [p[0], 0.14, p[2]]; return bar(K, LsO, a, b, 0.012, POLED, 120 + i, { capB: POLED }); };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const A = D([sx * HX, RIDGE, 0], sx > 0 ? "gE" : "gW"), Bp = [sx * 2.2, 0, sz * 0.7]; ropes += rope(K, LsO, sag(A, Bp, ss * (1 + (collapsed ? i % 2 : 0))), 0.008); pegs += peg(Bp, collapsed && i === 5); i++; }
    for (const sz of [-1, 1]) for (const px of [-0.8, 0, 0.8]) { const A = D([px, EAVE, sz * HZ], sz > 0 ? "lakeS" : "forestS"); const Bp = [px, 0, sz * 1.9]; if (o.amp && sz === 1 && px === 0) Bp[1] += 0.03 * o.amp * Math.abs(sin(TAU * 4 * t)); const pts = sag(A, Bp, ss).map((p, k, arr) => (o.amp ? [p[0], p[1] + 0.03 * o.amp * sin(TAU * 4.4 * t + k), p[2]] : p)); ropes += rope(K, LsO, pts, 0.008); if (!(sz === 1 && px === 0 && o.amp)) pegs += peg(Bp, false); else pegs += bar(K, LsO, [px, Bp[1], sz * 1.9], [px, Bp[1] + 0.14, sz * 1.9], 0.012, POLED, 140); i++;
      if (sz === 1 && px === 0.8) { const m = proj(K, sag(A, Bp, ss)[3]); if (m) ropes += `<path d="M${n(m[0] - 4)},${n(m[1] - 1)}l8,2" stroke="#4a4a52" stroke-width="3"/>`; } }   // the guy rope mended with wire
    ropes += pegs;
    if (flat) { /* crease lines radiate from the pole ends */ let cr = ""; for (const [px, pz] of [[1.1, 0], [-1.1, 0]]) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + (px > 0 ? 0.3 : 0.9), pts = [0.05, 0.25, 0.5].map((l) => { const x = px * 0.95 + cos(a) * l * 0.9, z = pz + sin(a) * l * 0.9; const p = D([clamp(x, -1.1, 1.1), 0.5, clamp(z, -1.15, 1.15)], "lakeS"); return [p[0], p[1] + 0.012, p[2]]; }); cr += ink3(K, pts, { w: 2, seed: 160 + k, op: 0.55, col: dk }); } body += cr; }
  }
  const eFront = K.C[0] > 1.2, wFront = K.C[0] < -1.2;
  const svg = ropes + (inside ? "" : (wBefore || !wFront ? wP : "")) + (eFront ? "" : eP) + body + edges + flap + slit + (eFront ? eP : "") + (inside || !(wFront && !wBefore) ? "" : wP);
  const cutP = [[-HX, RIDGE, 0], [HX, RIDGE, 0], [HX, EAVE, HZ], [HX, 0, HZ], [-HX, 0, HZ], [-HX, EAVE, HZ]].map((p) => D(p, "lakeS"));
  return { svg, cut: P3(K, cutP), D, G: (z, y) => D([HX, y, z], "gE"), inCol };
}

// ================================================================ lamp shadows of the sitting people on the canvas (placeholder outlines until the people lib supplies them)
// B5 fix c: the four sitting outlines from the HK people's own proportions (hkTeen / hkGirl: head 2.05-2.1 hh = 0.22 m, shoulders 0.40 m, sat on the ground sheet, knees up, back bent over): Nils (helmet-hair crown), Maila (ponytail), Anja (long braid), Seppo (wide, cap). The people lib has no sit-outline export yet: swap `o.sil` when it does.
const SIT_PRO = { nils: { sh: 0.2, hh: 0.115, hair: [[0.0, 0.07], [0.05, 0.05]], bk: 0.2 }, maila: { sh: 0.18, hh: 0.108, hair: [[-0.11, -0.02], [-0.16, -0.14], [-0.13, -0.3]], bk: 0.18 }, anja: { sh: 0.18, hh: 0.108, hair: [[-0.1, -0.06], [-0.14, -0.3], [-0.12, -0.52]], bk: 0.2 }, seppo: { sh: 0.25, hh: 0.125, hair: [[0.0, 0.085], [0.11, 0.075]], bk: 0.28 } };
const SIT_OUT = (ph, who = "nils") => (t) => { const P = SIT_PRO[who], b = 0.012 * sin(TAU * 0.3 * t + ph), hy = 0.84 + b, sh = P.sh, hh = P.hh;
  const head = Array.from({ length: 11 }, (_, i) => { const a = PI * (1 - i / 10); return [hh * 0.85 * cos(a) * -1, hy + 0.04 + hh * 1.15 * sin(a)]; }).reverse();
  return [[-0.34, 0], [-0.3, 0.3], [-0.2, 0.42], [-sh - 0.04, 0.56 + b], [-sh, 0.74], [-0.06, 0.78], [-0.05, hy - 0.02], ...head.map(([x, y]) => [x, y]), ...P.hair.map(([x, y]) => [x, hy + 0.1 + y]), [0.05, hy - 0.02], [0.06, 0.78], [sh, 0.74], [sh + 0.04, 0.56 - b], [0.2, 0.42], [0.3, 0.3], [0.34, 0]]; };
const SIT_DEFAULT = [["maila", [-0.45, 0.55]], ["nils", [-0.45, 0.2]], ["seppo", [-0.45, -0.2]], ["anja", [-0.45, -0.55]]].map(([w, at], i) => ({ at, fig: SIT_OUT(i * 1.3, w) }));
function hitTent(src, d) {
  let best = null;
  const pl = [[0, 1, KS, RIDGE, "s", 1], [0, 1, -KS, RIDGE, "s", -1]];   // y + KS z = RIDGE (lake slope), y - KS z = RIDGE (forest)
  for (const [, , k, c, , sg] of pl) { const den = d[1] + k * d[2], tt = (c - src[1] - k * src[2]) / den; if (den !== 0 && tt > 1e-4) { const p = vadd(src, d, tt); if (Math.abs(p[0]) <= HX && p[2] * sg >= 0 && Math.abs(p[2]) <= HZ && (!best || tt < best[0])) best = [tt, p]; } }
  for (const sg of [1, -1]) { const tt = (sg * HZ - src[2]) / d[2]; if (d[2] !== 0 && tt > 1e-4) { const p = vadd(src, d, tt); if (Math.abs(p[0]) <= HX && p[1] >= 0 && p[1] <= EAVE && (!best || tt < best[0])) best = [tt, p]; } }
  return best && best[1];
}
function projectFromLamp(sf, lamp, t) {
  const [fx, fz] = sf.at, dirH = vnorm([fx - lamp[0], 0, fz - lamp[2]]), side = [-dirH[2], 0, dirH[0]], out = [];
  for (const [u, v] of sf.fig(t)) { const p = vadd([fx, v, fz], side, u), h = hitTent(lamp, vnorm(vsub(p, lamp))); if (h) out.push(h); }
  return out;
}

// ================================================================ shadow of the killer on the lit canvas (shot 1, 4, 15, 16) + blade
export const KILLER_OUT = (pose = "bent", t = 0) => {
  const sw = 0.01 * sin(TAU * 0.5 * t), up = (x, y, a) => [x * cos(a) - (y - 0.95) * sin(a), 0.95 + x * sin(a) + (y - 0.95) * cos(a)];
  const lean = pose === "bent" ? 0.45 : pose === "walk" ? 0.08 : 0, A = (x, y) => { const q = up(x, y, -lean); return [q[0] + sw, q[1]]; };
  const body = [A(-0.2, 0.95), A(-0.32, 1.45), A(-0.2, 1.62), A(-0.1, 1.64), A(-0.11, 1.9), A(0.11, 1.9), A(0.1, 1.64), A(0.2, 1.62)];
  const arm = pose === "bent" ? [A(0.3, 1.5), A(0.55, 1.95), A(0.62, 2.45), A(0.68, 2.62), A(0.58, 2.62), A(0.5, 2.4), A(0.38, 1.95), A(0.24, 1.42)] : [A(0.3, 1.5), A(0.4, 1.1), A(0.36, 0.8), A(0.26, 0.82), A(0.27, 1.1), A(0.2, 1.4)];
  const st = pose === "walk" ? 0.25 : 0.0;
  return [[-0.22 - st, 0], [-0.2, 0.95], ...body, ...arm, [0.2, 0.95], [0.22 + st, 0], [0.06, 0], [0.0, 0.55], [-0.06, 0]];
};
export function shadowOnCanvas(K, fig, pose, t, o = {}) {
  const f = fig || KILLER_OUT, at = o.at || [-0.75, 1.55], d = o.dir || SUN[LNAME(o.light)] || SUN.dir, k = KS * 1.0, pts = f(pose, t).map(([u, v]) => {   // along the light onto the lake slope; what the slope does not catch (below the eave) lands on the lake wall z = 1.15
    const p = [at[0] + u, v, at[1]], s = (RIDGE - p[1] - k * p[2]) / (d[1] + k * d[2]);
    if (s > 0) { const h = vadd(p, d, s); if (h[2] <= HZ && h[1] >= EAVE - 0.001) return h; }
    const sw = (HZ - p[2]) / d[2]; if (sw < 0) return p; const h = vadd(p, d, sw); return [h[0], Math.max(0.01, h[1]), h[2]];
  }), q = P3(K, pts);
  if (!q) return { svg: "", tip: null };
  const id = uid("sh"), cut = o.cut, col = o.col || "#2c3466";
  const s = (cut ? `<clipPath id="${id}"><path d="${pth(cut)}Z"/></clipPath><g clip-path="url(#${id})">` : "<g>") + `<path d="${pth(q)}Z" fill="${col}" stroke="${col}" stroke-width="${o.edge ?? 2}" stroke-linejoin="round" opacity="0.93"/></g>`;
  let tip = q[0]; for (const p of q) if (p[1] < tip[1]) tip = p; return { svg: s, tip, pts };
}
// ---------------------------------------------------------------- frame-0 killer: ONE big man's shadow (B5 fix a; the old bodom-frame0.mjs remap)
// The read silhouette is laid out in SCREEN px of the frame-0 camera (hip 675,1005 / crown 330,580 / knife arm raised, fist at the blade entry 735,812),
// taken back to the lake slope's card by inv() (Newton on the real projection) and projected by shadowOnCanvas: it lands on the same px = one man, no shards.
//   frame0Fig(t) -> fig fn for shadowOnCanvas / o.shadow.fig (pose ignored);  F0_AT = o.shadow.at;  F0_ENTRY = the blade entry on screen at t 0.
const F0_K = S3.mkCam([0.75, 0.85, -0.70], [-0.70, 0.50, 0.70], 1500), F0_AT = [-0.88, 1.28], F0_ENTRY = [725, 820];
const f0fwd = (u, v) => { const r = shadowOnCanvas(F0_K, () => [[u, v], [u + 1e-4, v], [u, v + 1e-4]], null, 0, { at: F0_AT, light: "DAWN" }); return proj(F0_K, r.pts[0]); };
const f0inv = (S) => { let u = 0, v = 0.6; for (let i = 0; i < 30; i++) { const f = f0fwd(u, v), fu = f0fwd(u + 1e-4, v), fv = f0fwd(u, v + 1e-4), a = (fu[0] - f[0]) / 1e-4, b = (fv[0] - f[0]) / 1e-4, c = (fu[1] - f[1]) / 1e-4, d = (fv[1] - f[1]) / 1e-4, det = a * d - b * c, ex = S[0] - f[0], ey = S[1] - f[1]; u += (d * ex - b * ey) / det; v += (-c * ex + a * ey) / det; } return [u, v]; };
const f0sil = (grow, arm, t) => { const Hh = [675, 1005], C = [330, 580], A = [(C[0] - Hh[0]) / 547, (C[1] - Hh[1]) / 547], Sd = (() => { const pa = [-A[1], A[0]], c = Math.cos(15 * PI / 180), sn = Math.sin(15 * PI / 180); return [pa[0] * c - pa[1] * sn, pa[0] * sn + pa[1] * c]; })(), S = [Hh[0] + A[0] * 345, Hh[1] + A[1] * 345], br = 3 * sin(TAU * t / 4.2);
  const P = (p, x, y) => [p[0] + Sd[0] * x + A[0] * y, p[1] + Sd[1] * x + A[1] * y], head = [], nr = (v) => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; }, add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
  const hc = P(C, 0, -76); for (let i = 0; i <= 16; i++) { const th = PI + 0.15 + (i / 16) * (PI - 0.3); head.push(P(hc, 66 * Math.cos(th) * -1, 76 * Math.sin(th) * -1)); }
  const SH = [600, 760], el = [825 - 20 * arm, 660 + 57 * arm], fi = [735, 812], u = nr([el[0] - SH[0], el[1] - SH[1]]), nu = [u[1], -u[0]], w = nr([fi[0] - el[0], fi[1] - el[1]]), wo = [w[1], -w[0]];
  const arc = (c, r, a0, a1, m = 6) => { const q = []; for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; q.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); } return q; };
  let aN = Math.atan2(nu[1], nu[0]), aW = Math.atan2(wo[1], wo[0]); while (aW < aN) aW += TAU;
  let fA = Math.atan2(wo[1], wo[0]), fB = Math.atan2(-wo[1], -wo[0]); while (fB < fA) fB += TAU;
  const crease = add(el, nr([-wo[0] - nu[0], -wo[1] - nu[1]]), 44);
  const pts = [P(Hh, -125, 40), P(Hh, -124, -20), P(S, -128, -150), P(S, -146, -90), P(S, -150, -40 + br), P(S, -140, -8 + br), P(S, -118, 14 + br), P(S, -88, 26), P(S, -56, 30), P(S, -48, 50), P(S, -36, 38), ...head.reverse(), P(S, 36, 38), P(S, 48, 50), P(S, 58, 30), P(S, 100, 22 + br), P(S, 132, 8 + br),
    ...arc(el, 47.5, aN, aW, 7), ...arc(fi, 40, fA, fB, 7), crease, add(SH, nu, -47.5), [604, 806], P(Hh, 92, -60), P(Hh, 100, 40)];
  const g = 1 + 0.06 * grow; return pts.map((p) => [Hh[0] + (p[0] - Hh[0]) * g, Hh[1] + (p[1] - Hh[1]) * g]); };
export const F0_SHADOW_AT = F0_AT, F0_BLADE_ENTRY = F0_ENTRY;
export const F0_SLIT = (() => { let x = -0.6, z = 0.8; const f = (a, b) => proj(F0_K, [a, RIDGE - KS * b, b]); for (let i = 0; i < 30; i++) { const p = f(x, z), pu = f(x + 1e-4, z), pv = f(x, z + 1e-4), a = (pu[0] - p[0]) / 1e-4, b = (pv[0] - p[0]) / 1e-4, c = (pu[1] - p[1]) / 1e-4, d = (pv[1] - p[1]) / 1e-4, det = a * d - b * c, ex = F0_ENTRY[0] - p[0], ey = F0_ENTRY[1] - p[1]; x += (d * ex - b * ey) / det; z += (-c * ex + a * ey) / det; } return [x, z]; })();   // the lake-slope (x, z) under the fist
export const frame0Fig = (t) => { const lean = ease((t - 0.3) / 0.1), arm = ease((t - 0.4) / 2.2), card = f0sil(lean, arm, t).map(f0inv); return () => card; };

export function blade(K, tipW, t, o = {}) {   // shot 1: only the tip, never more than 0.18 m showing, 0.4-0.9 s push; steel sliver + spine + glint once at 0.9 s
  const u = ease(ramp(t, 0.4, 0.9)); if (u <= 0) return ""; const d = o.dir || vnorm([0.04, -0.09, -0.09]), q = proj(K, tipW), b = proj(K, vadd(tipW, d, 0.18 * u * 1.0 / Math.hypot(...d) * 0.18 / 0.18)); if (!q || !b) return "";
  const dx = b[0] - q[0], dy = b[1] - q[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m * 7, ny = dx / m * 7;
  let s = `<path d="M${n(q[0] + nx)},${n(q[1] + ny)}L${n(b[0] + dx * 0.1)},${n(b[1] + dy * 0.1)}L${n(q[0] - nx)},${n(q[1] - ny)}Z" fill="#e4ecf6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${n(q[0])},${n(q[1])}L${n(b[0])},${n(b[1])}" stroke="#5a6478" stroke-width="6" stroke-linecap="round"/>`;
  if (t > 0.88 && t < 1.18) s += glint(b[0], b[1], 30 * (1 - Math.abs(t - 1.0) * 3), "#ffffff"); return s;
}

// ================================================================ lantern (red tin storm lantern, a light)
export function lantern(K, p = [0, 1.25, 0], o = {}) {
  const name = LNAME(o.light), Ls = o.Ls || lights(name, { lamp: o.on === false ? 0 : 1 }), on = o.on !== false, sw = (o.swing || 0) * PI / 180, ox = sin(sw) * 0.25, c = [p[0] + ox, p[1], p[2]];
  let s = ink3(K, [[p[0], p[1] + 0.2, p[2]], [c[0], c[1] + 0.12, c[2]]], { w: 2.4, seed: 201 });
  s += cylinder(K, Ls, [c[0], c[1] - 0.12, c[2]], 0.052, 0.04, "#b8302a", 210) + cylinder(K, Ls, [c[0], c[1] - 0.08, c[2]], 0.04, 0.16, on ? "#ffe9a8" : "#3a4666", 220, { facets: 12 }) + cylinder(K, Ls, [c[0], c[1] + 0.08, c[2]], 0.05, 0.035, "#b8302a", 230);
  s += ink3(K, [[c[0] - 0.045, c[1] - 0.08, c[2]], [c[0] - 0.045, c[1] + 0.08, c[2]]], { w: 2, seed: 241 }) + ink3(K, [[c[0] + 0.045, c[1] - 0.08, c[2]], [c[0] + 0.045, c[1] + 0.08, c[2]]], { w: 2, seed: 242 });
  const q = proj(K, c); if (q) { const k = K.f3 / toCam(K, c)[2];
    if (on) s += `<path d="M${n(q[0])},${n(q[1] + 0.045 * k)}q${n(-0.02 * k)},${n(-0.04 * k)} 0,${n(-0.07 * k)}q${n(0.02 * k)},${n(0.025 * k)} 0,${n(0.07 * k)}Z" fill="#ffd27a"/>`;
    else s += `<path d="M${n(q[0] - 0.02 * k)},${n(q[1] - 0.05 * k)}q${n(-0.006 * k)},${n(0.04 * k)} ${n(0.006 * k)},${n(0.08 * k)}" stroke="#cfe0ff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (o.ember) s += `<circle cx="${n(q[0])}" cy="${n(q[1] + 0.03 * k)}" r="3" fill="#ff7a30"/>`;
    logProp({ id: "lantern", at: [q[0], q[1]], base: [q[0], q[1] - 0.2 * k], free: "hanging from the ridge hook", state: on ? "ON" : "OUT" }); }
  return s;
}

// ================================================================ the interior (sleeping bags, ground sheet, pillows, lantern, mugs, radio)
const pwl = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };
const BW = [[-0.95, 0.17], [-0.8, 0.22], [-0.55, 0.25], [-0.2, 0.24], [0.3, 0.22], [0.7, 0.18], [0.95, 0.11]], BH = [[-0.95, 0.10], [-0.8, 0.17], [-0.55, 0.22], [-0.2, 0.21], [0.2, 0.17], [0.7, 0.12], [0.95, 0.08]];
function sleepingBag(K, Ls, z, col, flan, seed) {
  const NV = 20, NU = 12, X = (j) => -0.95 + 1.9 * j / NV, pt = (s, x) => [x, 0.012 + pwl(BH, x) * (1 - Math.abs(s) ** 2.6) ** (1 / 2.6), z + pwl(BW, x) * s];
  const F = (i, j) => pt(-1 + 2 * i / NU, X(j)), fl2 = mix(flan, "#f0e6d0", 0.5), qs = mesh3(K, Ls, NU, NV, F, (i, j) => (X(j + 0.5) < -0.7 ? ((i + j) % 2 ? flan : fl2) : col), { edgeW: 3 });
  let s = qs.svg;
  for (let x = -0.45; x < 0.9; x += 0.25) s += ink3(K, Array.from({ length: 13 }, (_, i) => pt(-1 + i / 6, x)), { w: 1.7, seed: seed + Math.round(x * 40), col: mix(col, "#1c1a28", 0.45), op: 0.8 });
  const zp = Array.from({ length: 9 }, (_, i) => proj(K, pt(0.8, -0.65 + i * 0.19))).filter(Boolean); if (zp.length > 3) { const k = K.f3 / Math.max(0.4, toCam(K, pt(0.8, 0))[2]); s += dashRow(zp, { seed, gap: clamp(0.012 * k, 3, 14), len: clamp(0.01 * k, 2, 7), col: "#e8dcc0", tw: 1.8, op: 0.8, ang: PI / 2 }); }
  return s;
}
function pillow(K, Ls, z, col, seed) {
  const NU = 8, NV = 6, F = (i, j) => { const a = i / NU * PI, b = j / NV * PI; return [-0.93 - 0.14 * cos(b), 0.02 + 0.075 * sin(a) * sin(b) + 0.01, z - 0.23 * cos(a)]; };
  return mesh3(K, Ls, NU, NV, F, () => col, { edgeW: 2.6 }).svg;
}
export function tentInterior(K, t, o = {}) {
  const name = LNAME(o.light), night = name === "NIGHT", lampOn = night && (o.lantern ? o.lantern.on !== false : (o.lamp ?? true)), B = bin(K);
  let Ls;
  if (night) Ls = lights("NIGHT", { lamp: lampOn ? 1 : 0.0001 }); else Ls = [light([0, 1.25, 0.1], { R: 2.4, k: 0.55, amb: 0.05, hot: "#dfe2ec", dark: "#2a3050", glow: 0 }), light([HOT[0] + 0.02, HOT[1] - 0.12, HOT[2] - 0.08], { R: 1.6, k: 1.0, hot: "#f6ecd8", dark: "#2a3050", gr: 480 })];
  const T = tent(K, t, { ...o, light: name, inside: true, lamp: lampOn, LsIn: Ls, state: "STANDING" });
  let s = `<rect width="1080" height="1920" fill="${night ? "#1c2240" : "#6a84b8"}"/>` + T.svg;
  const floorC = night ? "#34443a" : "#4a5e4e";
  s += litPlane(K, Ls, [[-HX, 0.005, -HZ], [HX, 0.005, -HZ], [HX, 0.005, HZ], [-HX, 0.005, HZ]], [0, 1, 0], floorC, 301);
  for (const [a, b] of [[[-0.7, -0.9], [-0.1, -0.5]], [[0.2, 0.9], [0.8, 0.6]], [[0.5, -0.9], [0.3, -0.4]], [[-0.9, 0.2], [-0.5, 0.5]]]) s += ink3(K, [[a[0], 0.008, a[1]], [(a[0] + b[0]) / 2 + 0.03, 0.008, (a[1] + b[1]) / 2], [b[0], 0.008, b[1]]], { w: 1.8, seed: 310 + Math.round(a[0] * 10), col: "#26342c", op: 0.7 });
  // ridge pole under the ridge
  B.add([0, 1.42, 0], boxL(K, Ls, [-HX, 1.405, -0.0175], [HX, 1.445, 0.0175], "#c89a5a", 320, { w: 2 }), 0);
  const lanes = [["maila", 0.84, CANV.rust, "#a02a22", "#d8c8a8"], ["nils", 0.28, CANV.olive, "#4a6a8a", "#3b2a22"], ["seppo", -0.28, CANV.navy, "#a02a22", "#7a8a9a"], ["anja", -0.84, CANV.mustard, "#d8d0b0", "#9aa07a"]];
  if (o.bags ?? true) lanes.forEach(([nm, z, col, fl, pc], i) => { if (!(o.bagSkip || []).includes(nm)) B.add([0, 0.1, z], sleepingBag(K, Ls, z, col, fl, 330 + i * 40), 0.1); B.add([-0.93, 0.05, z], pillow(K, Ls, z, pc, 400 + i), 0.05); });
  if (o.stuff ?? true) {   // at Seppo's feet (0.85, 0, -0.3): thermos, 2 enamel mugs, radio, bun bag
    const z = -0.3;
    B.add([0.95, 0.1, z - 0.35], cylinder(K, Ls, [0.95, 0, z - 0.4], 0.055, 0.28, "#a83a30", 500) + cylinder(K, Ls, [0.95, 0.28, z - 0.4], 0.05, 0.04, "#d8dee6", 501), 0.1);
    for (const [mx, mz] of [[1.0, z + 0.33], [0.9, z + 0.42]]) B.add([mx, 0.05, mz], cylinder(K, Ls, [mx, 0, mz], 0.04, 0.09, "#f2f0ea", 510 + Math.round(mx * 10)) + cylinder(K, Ls, [mx, 0.085, mz], 0.0415, 0.012, "#2a4a9a", 520), 0.1);
    B.add([0.88, 0.07, z - 0.5], boxL(K, Ls, [0.78, 0, z - 0.62], [0.98, 0.14, z - 0.4], "#e8dcc0", 530, { w: 2.4 }) + ink3(K, [[0.8, 0.14, z - 0.58], [0.8, 0.14, z - 0.44]], { w: 2, seed: 531, col: "#7a2a30" }), 0.2);
    B.add([1.0, 0.04, z + 0.6], mesh3(K, Ls, 8, 6, (i, j) => { const a = i / 8 * PI, b = j / 6 * PI; return [1.0 - 0.11 * cos(b), 0.075 * sin(a) * sin(b) + 0.004, z + 0.6 - 0.07 * cos(a)]; }, () => "#c8a070", { edgeW: 2.2 }).svg, 0.1);
  }
  if (o.lantern !== false && (night || o.lantern)) { const lo = typeof o.lantern === "object" ? o.lantern : {}; B.add([0, 1.2, 0], lantern(K, [0, 1.25, 0], { ...lo, on: lampOn, light: name, Ls }), 0); }
  else B.add([0, 1.2, 0], lantern(K, [0, 1.25, 0], { on: false, light: name, Ls }), 0);   // the dark lantern glass (frame 0)
  for (const f of o.figs || []) B.add(f.at, typeof f.svg === "function" ? f.svg() : f.svg, f.bias ?? 0);
  s += B.out();
  // dew beads under the ridge (DAWN): one runs down
  if ((o.dew ?? !night)) { let d = ""; const kp = (p) => proj(K, p);
    for (let i = 0; i < 16; i++) { const sg = i % 2 ? 1 : -1, kind = sg > 0 ? "lakeS" : "forestS", u = 0.05 + 0.9 * h2(i, 1, 9), v = 0.04 + 0.2 * h2(i, 2, 9) + (i === 3 ? 0.09 * ease(t / 2.6) : 0), p = T.D(SP(kind, u, v), kind), q = kp(p); if (!q || q[0] < -10 || q[0] > 1090) continue; const z = toCam(K, p)[2], r = clamp(0.012 * K.f3 / z, 2, 4.2);
      if (i === 3) { const p0 = kp(T.D(SP(kind, u, 0.04 + 0.2 * h2(i, 2, 9)), kind)); if (p0) d += `<path d="M${n(p0[0])},${n(p0[1])}L${n(q[0])},${n(q[1])}" stroke="#aebde0" stroke-width="2" opacity="0.7"/>`; }
      d += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="#e8f4ff" stroke="#2a3050" stroke-width="1.3"/>`; if (i % 12 === 0) d += glint(q[0] - r * 0.3, q[1] - r * 0.3, r * 1.8, "#ffffff"); }
    s += d; }
  if (o.shadow) { const r = shadowOnCanvas(K, o.shadow.fig, o.shadow.pose || "bent", t, { at: o.shadow.at, cut: T.cut, edge: o.shadow.edge, col: o.shadow.col, light: name }); s += r.svg; }
  if (o.blade) { const a = o.slitAt || [-0.62, 0.78], P = T.D([a[0], RIDGE - KS * a[1], a[1]], "lakeS"); s += blade(K, P, t - (o.bladeT0 ?? 0), { dir: vnorm(vadd(vsc(NOM.lakeS, -1), [0.12, 0, 0], 1)) }); }
  const holes = night ? [] : [], g = grade(K, night ? "NIGHT" : "DAWN", { Ls, holes });
  return s + g;
}

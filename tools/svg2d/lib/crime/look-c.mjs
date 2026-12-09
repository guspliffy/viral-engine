// look-c: the shared set language of Jonny's crime pose sheets (ref-C-movement-grips.png, ref-C-interior-poses.png).
// Rooms and streets are clean warm illustrations: every object a thin line in its material's colour, two soft flat tones + a
// light streak where polished, soft glow halos, a feathered window wash, receding by AIR COLOUR (never by grey), wet ground
// that mirrors what stands on it, rain as thin slanted lines. No black, no grain, no text. Deterministic (t and hashes only).
// Rules: docs in tools/svg2d/lib/crime/design/DESIGN-SET-B.md part 1, CHECK-SETS.md (CHECK wins).
//
// USAGE   const L = kit(K, { d0, night, insert, flipY });    // K = mkCam object (lib/crime/cam.mjs), d0 = metres to the action plane
//   L.poly(pts3, fill, { mat, w, back, emit, op })   world polygon, filled, lined by material (fill may be L.grad(...))
//   L.box(min, max, { base, shade, light, mat, w, back })   box: the faces the camera sees, tone by face normal vs the key light
//   L.seg(a, b, mat, w) / L.tube(a, b, rad, fill, mat, streak)   a line / a round rail with a light streak (15 % of its width)
//   L.shape(m, pts2, fill, o)   a polygon on a plane: m(u, v) -> world point
//   L.halo(p, rM, col, op, mult)   screen-blended glow;  L.wash(pts3, col, op, feather)   feathered light patch (blurred)
//   L.shadow(p, rx, rz, op)   contact shadow ellipse on the floor;  L.rain(t, o)   L.ripples(t, pts)   wet-street helpers
//   L.ashlar(m, u0, u1, v0, v1, rowH, blockW, seed, mat, { back, op })   irregular stone block joints (hash-seeded, not a perfect grid)
//   L.c(col, depth, back, emit)   colour after air mix and night multiply;  L.depth(p)
// back: 0 action plane / foreground, "back" interior back layer (25 % toward AIR_IN), "out" outside a window (55 %),
//   "mid" street middle (35 % toward HAZE), "far" far buildings (65 %).  Insert cams (K.insert): the backdrop loses its lines
//   and 40 % of its contrast (CHECK G default: no blur).
import { toCam, proj, P3, L3, vsub, vdot, vnorm, vcross } from "../oldcel3d.mjs";
import { mix, clamp, n, uid, circ3 } from "./util.mjs";
export const h1 = (i, j = 0, k = 0) => { const x = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return x - Math.floor(x); };

// ---- PALETTE: every named colour SAMPLED from the sheet pixels (median of a 8x8 patch; sheet px coordinates) -------------
// ref-C-movement-grips.png (MG) and ref-C-interior-poses.png (IP). "derived" = a mix of sampled colours, no pixel of its own.
export const PAL = {
  stone: { base: "#c9a78c", light: "#d3aa86", shade: "#c49f83" },   // MG stair panel: wall left of the arch (150,230); lit by sconce (110,170); corner (30,320)
  plaster: { base: "#d4bba4", shade: "#c5a68d", light: "#d5b9a0" },  // IP carry panel wall beside the window (650,330); MG low-reach upper wall (720,130); IP handoff wall (1030,290)
  wainscot: { base: "#857d6a", shade: "#7b7464", light: "#8a816f" }, // IP desk panel wainscot panel (100,500); MG low-reach wainscot (790,420); IP desk wainscot (60,430)
  floor: { base: "#d9b8a1", shade: "#be987e", joint: "#af876d" },    // IP desk panel floor (80,610); MG low-reach floor in light (560,610); MG floor far (700,590)
  wood: { base: "#855639", shade: "#633f28", light: "#a56944", top: "#bf855b" },  // IP desk top/front (330,422)/(440,610); MG rail body (440,262); MG rail lit (450,243); IP desk top edge (300,415)
  step: { tread: "#bc9577", riser: "#aa8871", side: "#b79983" },   // MG stair: tread lit (460,448), riser (330,572), tread in shade (250,470)
  chair: "#8a593a",                                                  // IP desk panel chair back post (122,440)
  steel: { base: "#84745f", shade: "#675a49", light: "#a59680", bay: "#443b2f" },   // MG low-reach shelf front edge (900,342); bay behind the boxes (905,385); shade/light derived
  brass: { base: "#976c46", shade: "#7a5336", light: "#cfa56a" },   // MG baluster ball (401,350); baluster shaft (345,400); light derived (base + 45 % cream)
  box: { base: "#cfa27b", light: "#dcae84", shade: "#b17f55", lid: "#d8b088", label: "#e8c19d", hole: "#6b4f38" },  // IP carry-box front (750,390); MG low-reach box front (868,310); MG box side (870,283); IP carry label (770,380); lid derived
  folder: "#e9b57f",                                                 // MG low-reach folder stack (930,420)
  envelope: { base: "#f8d9b6", shade: "#e3c39f" },                  // IP handoff envelope (1245,345)
  glass: { core: "#fef4d7", rim: "#fcb681", ln: "#c9a661" },        // MG sconce glass (72,118); IP globe rim (1264,200); line from CHECK 6
  lampshade: { base: "#706b55", shade: "#58543f", light: "#928068" },// MG low-reach banker's lamp (565,236); IP handoff lamp (1020,325)
  map: "#d1ab8a",                                                    // IP desk panel map (45,240)
  skyIn: "#d6e1ec", skyInPale: "#eeedeb", facadeIn: "#fae1cc", facadeInShade: "#ccbbae", frameIn: "#aeb4c3",  // MG low-reach window (640,100); IP desk window (440,170); IP desk facade (330,260); MG stair facade (400,190); MG street window frame (1440,160)
  skyTop: "#b8bdc8", skyLow: "#9ea2ab", haze: "#9fa4b1",            // MG umbrella panel sky (1480,120), (1300,330), street air (1300,230)
  flagNear: "#8e8e98", flagFar: "#a2a0a6", flagMid: "#91939a",       // MG umbrella panel wet flags (1380,600), (1280,560), (1330,480)
  facade: { base: "#ac968a", lit: "#d2bcaf", foot: "#bfaa9d" },     // MG umbrella facade wall (1050,350); lit (1130,320); base (1060,440)
  amber: "#e2b17f", amberGlow: "#f8dc9e",                            // MG umbrella amber window (1080,290..320); glow top derived
  iron: { base: "#595856", shade: "#44433f" },                       // MG umbrella lamp post (1431,420)
  leaf: { base: "#7b7d71", shade: "#6a6d62", dark: "#544e34", olive: "#62593b" },   // MG umbrella trees (1475,270); foreground branch (1055,140),(1050,110)
  haveFar: "#8b8977",                                                // MG umbrella far building (1480,215)
  shadow: "#3a2c26",
};
// line colour per material = the material's shade mixed 45 % toward #3a2c26 (CHECK-SETS A1); light stuff keeps a pale joint
const ln45 = (c) => mix(c, "#3a2c26", 0.45);
export const LN = {
  wood: ln45(PAL.wood.shade), brass: ln45(PAL.brass.shade), green: ln45(PAL.wainscot.shade), steel: ln45(PAL.steel.shade), box: ln45(PAL.box.shade),
  stone: mix(PAL.stone.shade, "#3a2c26", 0.30), wall: mix(PAL.plaster.shade, PAL.plaster.base, 0.35), tile: mix(PAL.floor.joint, PAL.floor.base, 0.35),
  facade: mix(PAL.facadeIn, PAL.facadeInShade, 0.5), iron: ln45(PAL.iron.shade), glass: PAL.glass.ln, leaf: mix(PAL.leaf.shade, "#3a2c26", 0.3),
  paper: mix(PAL.box.label, "#3a2c26", 0.35), set: "#5a4436",
};
export const AIR_IN = "#f3e6d2", AIR_ST = "#aeb6bf", NIGHT_MUL = "#b3b9c6", DUSK_SKY = "#93a0b0", DUSK_FACADE = "#a7adb6";
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const tohex = (v) => "#" + v.map((x) => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mulc = (c, m, k = 1) => { const a = hx(c), b = hx(m); return tohex(a.map((v, i) => v * (1 - k + k * b[i] / 255))); };
const KEY = vnorm([-0.5, 0.75, -0.3]);   // toward the key light: from the camera's left and above (sconce / desk lamp side)

export function kit(K, o = {}) {
  const d0 = o.d0 ?? K.d0 ?? 4.5, night = o.night ?? 0, ins = o.insert ?? K.insert ?? false, flip = !!o.flipY, kA = K.f3 / d0;
  const PW = 0.112 * Math.sqrt(kA);                      // the people's contour at the action plane: 3.0 px full figure, 6.5 px hand insert
  const fm = flip ? (p) => [p[0], -p[1], p[2]] : (p) => p;
  const L = { K, d0, night, ins, PW, defs: "" };
  L.depth = (p) => toCam(K, p)[2];
  L.pj = (p) => proj(K, fm(p));
  L.k = (p) => K.f3 / Math.max(0.3, toCam(K, p)[2]);
  const airMix = { back: 0.25, out: 0.55, mid: 0.35, far: 0.65 }, airCol = { back: AIR_IN, out: AIR_IN, mid: o.haze ?? PAL.haze, far: o.haze ?? PAL.haze };
  // colour after the air mix (receding) and the night multiply (emissive things skip it)
  L.c = (col, d, back = 0, emit = false) => {
    let c = col;
    if (back) { const f = back === "back" ? clamp(0.35 + (d - d0) / 4, 0.35, 1) : 1; c = mix(c, airCol[back] ?? AIR_IN, (airMix[back] ?? 0.25) * f); }
    if (ins && d > d0 + 0.9 && back !== "fg") c = mix(c, o.haze ? mix(o.haze, "#c4c9d2", 0.3) : AIR_IN, o.haze ? 0.25 : 0.4);   // inserts: the backdrop loses contrast toward the air (blue-grey in the street)
    if (night && !emit) c = mulc(c, NIGHT_MUL, night);
    return c;
  };
  const wOf = (w, d, back) => {
    if (typeof w === "number") return w;
    let x = w === "floor" ? 1.2 : w === "prop" ? Math.min(5.5, 0.85 * PW) : Math.min(4.5, 0.7 * PW);
    if (!ins && d > d0 + 6) x = Math.min(x, 1.2);
    if (back === "out") x = Math.min(x, 1.0);
    return x;
  };
  const lineOf = (mat, fill, d, back, w, op = 1) => {
    if (!mat || w === 0 || (ins && d > d0 + 0.9)) return "";
    const far = !ins && d > d0 + 6, wd = wOf(w ?? "room", d, back);
    let col = LN[mat] ?? mat; col = L.c(col, d, back);
    if (far && fill) col = mix(col, fill, 0.4);
    if (back === "out") col = mix(col, fill ?? col, 0.4);
    const o2 = (far ? 0.6 : 1) * (back === "out" ? 0.45 : 1) * op;
    return `stroke="${col}" stroke-width="${n(wd)}" stroke-opacity="${n(o2)}" stroke-linecap="round" stroke-linejoin="round"`;
  };
  const d2 = (v) => Math.round(v * 100) / 100;
  const path = (q) => "M" + q.map((p) => `${d2(p[0])},${d2(p[1])}`).join("L") + "Z";
  const cdepth = (pts) => { let s = 0; for (const p of pts) s += toCam(K, p)[2]; return s / pts.length; };
  // gradient fill: L.grad(c0, c1, a3, b3) base at a, shade at b (world points); linear in screen space
  L.grad = (c0, c1, a, b) => ({ g: [c0, c1, a, b] });
  L.poly = (pts, fill, o2 = {}) => {
    const q = P3(K, pts.map(fm)); if (!q) return "";
    const d = cdepth(pts.map(fm)), back = o2.back ?? 0, emit = o2.emit;
    let fa = "";
    if (fill && fill.g) {
      const [c0, c1, a, b] = fill.g, pa = L.pj(a), pb = L.pj(b), id = uid("lg");
      if (!pa || !pb) fa = `fill="${L.c(c0, d, back, emit)}"`;
      else { L.defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${d2(pa[0])}" y1="${d2(pa[1])}" x2="${d2(pb[0])}" y2="${d2(pb[1])}"><stop offset="0" stop-color="${L.c(c0, d, back, emit)}"/><stop offset="1" stop-color="${L.c(c1, d, back, emit)}"/></linearGradient>`; fa = `fill="url(#${id})"`; }
    } else fa = fill ? `fill="${L.c(fill, d, back, emit)}"` : `fill="none"`;
    return `<path d="${path(q)}" ${fa}${o2.op !== undefined ? ` fill-opacity="${o2.op}"` : ""} ${lineOf(o2.mat, fill && !fill.g ? fill : null, d, back, o2.w, o2.lop)}${o2.blend ? ` style="mix-blend-mode:${o2.blend}"` : ""}/>`;
  };
  L.seg = (a, b, mat, w = "room", o2 = {}) => {
    const l = L3(K, fm(a), fm(b)); if (!l) return "";
    const d = (toCam(K, fm(a))[2] + toCam(K, fm(b))[2]) / 2, back = o2.back ?? 0;
    if (ins && d > d0 + 0.9 && !o2.keep) return "";
    const far = !ins && d > d0 + 6, wd = wOf(w, d, back), col = L.c(LN[mat] ?? mat, d, back);
    return `<path d="M${d2(l[0][0])},${d2(l[0][1])}L${d2(l[1][0])},${d2(l[1][1])}" fill="none" stroke="${far ? mix(col, o2.fill ?? col, 0.4) : col}" stroke-width="${n(wd * (o2.k ?? 1))}" stroke-opacity="${n((far ? 0.6 : 1) * (back === "out" ? 0.45 : 1) * (o2.op ?? 1))}" stroke-linecap="${o2.cap ?? "round"}"/>`;
  };
  // a polyline of world points, lined
  L.pl = (pts, mat, w = "room", o2 = {}) => { let s = ""; for (let i = 1; i < pts.length; i++) s += L.seg(pts[i - 1], pts[i], mat, w, o2); return s; };
  // a round tube between two world points: outline + fill + a light streak (15 % of its width)
  L.tube = (a, b, rad, fill, mat, o2 = {}) => {
    const l = L3(K, fm(a), fm(b)); if (!l) return "";
    const d = (toCam(K, fm(a))[2] + toCam(K, fm(b))[2]) / 2, k = K.f3 / d, wpx = Math.max(1.5, 2 * rad * k), lw = wOf(o2.w ?? "prop", d, o2.back ?? 0), back = o2.back ?? 0;
    const P = `M${d2(l[0][0])},${d2(l[0][1])}L${d2(l[1][0])},${d2(l[1][1])}`;
    let s = ins && d > d0 + 0.9 ? "" : `<path d="${P}" fill="none" stroke="${L.c(LN[mat] ?? mat, d, back)}" stroke-width="${n(wpx + 2 * lw)}" stroke-linecap="${o2.cap ?? "round"}"/>`;
    s += `<path d="${P}" fill="none" stroke="${L.c(fill, d, back)}" stroke-width="${n(wpx)}" stroke-linecap="${o2.cap ?? "round"}"/>`;
    if (o2.streak) { const dx = l[1][0] - l[0][0], dy = l[1][1] - l[0][1], m = Math.hypot(dx, dy) || 1, off = -wpx * 0.22; const nx = dy / m * off, ny = -dx / m * off;
      s += `<path d="M${d2(l[0][0] + nx)},${d2(l[0][1] + ny)}L${d2(l[1][0] + nx)},${d2(l[1][1] + ny)}" fill="none" stroke="${L.c(o2.streak, d, back)}" stroke-width="${n(Math.max(1, wpx * 0.15))}" stroke-linecap="round"/>`; }
    return s;
  };
  // a polygon on a plane: m(u, v) -> world point
  L.shape = (m, pts2, fill, o2 = {}) => L.poly(pts2.map(([u, v]) => m(u, v)), fill, o2);
  L.rect = (m, u0, v0, u1, v1, fill, o2 = {}) => L.shape(m, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], fill, o2);
  // a box; faces by normal vs the key light: top light, key side base, far side shade. o2: base shade light mat w back faces(only)
  L.box = (mn, mx, o2 = {}) => {
    const { base, shade = base, light = base, mat, w = "room", back = 0 } = o2;
    const X = [mn[0], mx[0]], Y = [mn[1], mx[1]], Z = [mn[2], mx[2]], F = [];
    const fc = (nm, pts) => { const cen = [0, 1, 2].map((i) => pts.reduce((q, r) => q + r[i], 0) / 4), nn = flip ? [nm[0], -nm[1], nm[2]] : nm; if (vdot(nn, vsub(K.C, fm(cen))) > 0) F.push([nm, pts]); };
    fc([-1, 0, 0], [[X[0], Y[0], Z[0]], [X[0], Y[1], Z[0]], [X[0], Y[1], Z[1]], [X[0], Y[0], Z[1]]]);
    fc([1, 0, 0], [[X[1], Y[0], Z[0]], [X[1], Y[1], Z[0]], [X[1], Y[1], Z[1]], [X[1], Y[0], Z[1]]]);
    fc([0, -1, 0], [[X[0], Y[0], Z[0]], [X[1], Y[0], Z[0]], [X[1], Y[0], Z[1]], [X[0], Y[0], Z[1]]]);
    fc([0, 1, 0], [[X[0], Y[1], Z[0]], [X[1], Y[1], Z[0]], [X[1], Y[1], Z[1]], [X[0], Y[1], Z[1]]]);
    fc([0, 0, -1], [[X[0], Y[0], Z[0]], [X[1], Y[0], Z[0]], [X[1], Y[1], Z[0]], [X[0], Y[1], Z[0]]]);
    fc([0, 0, 1], [[X[0], Y[0], Z[1]], [X[1], Y[0], Z[1]], [X[1], Y[1], Z[1]], [X[0], Y[1], Z[1]]]);
    let s = "";
    for (const [nm, pts] of F) { const dd = vdot(nm, KEY); s += L.poly(pts, o2.faces?.(nm) ?? (dd > 0.6 ? light : dd > 0 ? base : shade), { mat, w, back, emit: o2.emit }); }
    return s;
  };
  // ---- light ----
  L.halo = (p, rM, col = "#fff1cc", op = 0.5, mult = 1) => {
    const q = L.pj(p); if (!q) return ""; const r = rM * mult * K.f3 / toCam(K, fm(p))[2], id = uid("hl"), o3 = clamp(op, 0, 1);
    return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${n(o3)}"/><stop offset="0.35" stop-color="${col}" stop-opacity="${n(o3 * 0.5)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${d2(q[0])}" cy="${d2(q[1])}" r="${d2(r)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
  };
  // a feathered patch of light on any world polygon (blurred edge), screen blended
  L.wash = (pts, col = "#fff6e6", op = 0.2, feather = 0.3, blend = "screen") => {
    const q = P3(K, pts.map(fm)); if (!q) return ""; const d = cdepth(pts.map(fm)), id = uid("fw"), sd = Math.max(1, feather * K.f3 / d / 2);
    return `<defs><filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${d2(sd)}"/></filter></defs><path d="${path(q)}" fill="${col}" fill-opacity="${op}" filter="url(#${id})" style="mix-blend-mode:${blend}"/>`;
  };
  L.shadow = (p, rx, rz, op = 0.22, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot), pts = circ3([0, 0, 0], [1, 0, 0], [0, 0, 1], 1, 20).map((q) => { const x = q[0] * rx, z = q[2] * rz; return [p[0] + x * c - z * s, 0.004, p[2] + x * s + z * c]; });
    return L.poly(pts, PAL.shadow, { op, w: 0 });
  };
  // contact shadow for a box footprint (hard-edged soft rectangle ellipse)
  // ---- weather ----
  // rain: two depths of thin slanted lines, deterministic from t. near 0.40 / far 0.20, 10 deg off vertical (CHECK 12). screen space.
  L.rain = (t, o2 = {}) => {
    const { nNear = 90, nFar = 230, slant = -Math.tan(10 * Math.PI / 180), mask = null } = o2, H = 1920, W = 1080;
    let near = "", far = "";
    const drop = (i, len, sp, seed) => { const ph = h1(i, seed) * (H + len) + t * sp, y = ((ph % (H + len)) + (H + len)) % (H + len) - len, x = h1(i, seed, 3) * (W + 120) - 60; return `M${d2(x)},${d2(y)}l${d2(len * slant)},${d2(len)}`; };
    for (let i = 0; i < nNear; i++) near += drop(i, 120 + h1(i, 7) * 60, 2600 + h1(i, 9) * 600, 1);
    for (let i = 0; i < nFar; i++) far += drop(i, 45 + h1(i, 7) * 25, 1300 + h1(i, 9) * 300, 2);
    return `<g${mask ? ` clip-path="url(#${mask})"` : ""} fill="none" stroke-linecap="round"><path d="${far}" stroke="#dfe6ea" stroke-width="1" stroke-opacity="0.2"/><path d="${near}" stroke="#eef2f4" stroke-width="2" stroke-opacity="0.4"/></g>`;
  };
  // ripple rings on the wet ground: 8 rings, 0.4 s each, at ground points picked from hashes of the cycle number
  L.ripples = (t, o2 = {}) => {
    const { x0 = -3, x1 = 3, z0 = -2, z1 = 2, count = 8, maxR = 0.22 } = o2; let s = "";
    for (let i = 0; i < count; i++) {
      const per = 0.4, tt = t + h1(i, 5) * per * 3, cyc = Math.floor(tt / per), ph = (tt / per) - cyc, p = [x0 + h1(i, cyc, 1) * (x1 - x0), 0.004, z0 + h1(i, cyc, 2) * (z1 - z0)];
      const pts = circ3(p, [1, 0, 0], [0, 0, 1], maxR * (0.2 + ph), 18), q = P3(K, pts.map(fm)); if (!q) continue;
      s += `<path d="${path(q)}" fill="none" stroke="#dfe6ea" stroke-width="${n(1.4 * (1 - ph) + 0.4)}" stroke-opacity="${n(0.7 * (1 - ph))}"/>`;
    }
    return s;
  };
  // stone joints: rows of height rh, joints every bw (+-20 %, hash-seeded, staggered), thin lines in the material's joint colour; slightly varied
  // opacity and a hair of wobble so the wall is not a perfect grid (the sheets show irregular blocks). m(u, v) -> world point.
  L.ashlar = (m, u0, u1, v0, v1, rh, bw, seed, mat = "stone", o2 = {}) => {
    let s = ""; const rows = Math.ceil((v1 - v0) / rh - 1e-6), op = o2.op ?? 0.7;
    for (let r = 0; r < rows; r++) {
      const va = v0 + r * rh, vb = Math.min(v1, va + rh), wob = (h1(seed, r, 1) - 0.5) * 0.014;
      if (r > 0) s += L.seg(m(u0, va + wob), m(u1, va + wob), mat, "floor", { back: o2.back, op: op * (0.7 + 0.3 * h1(seed, r, 2)) });
      let u = u0 + bw * (0.15 + 0.85 * h1(seed, r, 3)), j = 0;
      while (u < u1) { s += L.seg(m(u, va + wob), m(u, vb + wob), mat, "floor", { back: o2.back, op: op * (0.6 + 0.4 * h1(seed, r, 10 + j)) }); u += bw * (0.8 + 0.4 * h1(seed, r, 40 + j)); j++; }
    }
    return s;
  };
  // a clip path from a world polygon; returns its id (the def is added to L.defs)
  L.clipOf = (pts) => { const q = P3(K, pts.map(fm)); if (!q) return null; const id = uid("cp"); L.defs += `<clipPath id="${id}"><path d="${path(q)}"/></clipPath>`; return id; };
  // a lit glass ball / bulb: radial core -> rim, thin line, at world point p, radius rM
  L.ball = (p, rM, core, rim, line, o2 = {}) => {
    const q = L.pj(p); if (!q) return ""; const d = toCam(K, fm(p))[2], r = rM * K.f3 / d, id = uid("bl"), wd = wOf(o2.w ?? "prop", d, 0);
    L.defs += `<radialGradient id="${id}" cx="0.42" cy="0.4" r="0.65"><stop offset="0" stop-color="${core}"/><stop offset="0.6" stop-color="${core}"/><stop offset="1" stop-color="${rim}"/></radialGradient>`;
    return `<circle cx="${d2(q[0])}" cy="${d2(q[1])}" r="${d2(r)}" fill="url(#${id})" stroke="${L.c(line, d, 0, o2.emit)}" stroke-width="${n(wd)}"/>`;
  };
  L.ell = (p, rx, ry, fill, mat, o2 = {}) => {   // an upright ellipse (rx, ry metres in screen) at world point p
    const q = L.pj(p); if (!q) return ""; const d = toCam(K, fm(p))[2], k = K.f3 / d;
    return `<ellipse cx="${d2(q[0])}" cy="${d2(q[1])}" rx="${d2(rx * k)}" ry="${d2(ry * k)}" fill="${L.c(fill, d, o2.back ?? 0, o2.emit)}"${o2.op ? ` fill-opacity="${o2.op}"` : ""} ${lineOf(mat, fill, d, o2.back ?? 0, o2.w ?? "prop")}/>`;
  };
  // the world point on the camera's view: lateral / up in metres at depth d (for a foreground branch etc.)
  L.view = (d, lat, up) => [0, 1, 2].map((i) => K.C[i] + K.f[i] * d + K.r[i] * lat + K.u[i] * up);
  return L;
}
export { toCam, proj };

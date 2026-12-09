// Resi, the folklore base child, in the cel look of her design sheet (spec: base-folklore/RESI-SPEC.md, 9 Dec 2026; v7 = the Sol review, SOL-RESI-REVIEW.md).
//   import { drawResi } from "./folklore/cast/resi.mjs";
//   drawResi({ view: "full", x: floorX, y: floorY, H: 174 })   -> SVG group string, 3/4 to screen-right, total height 4.72 H
//   drawResi({ view: "head", x: headLeft, y: headTop, H: 270 }) -> the SAME figure placed by her head box top-left (crop it yourself)
// v7 (9 Dec): stature 4.72 H, head box 1.10 H wide, eyes = dark oval hung from a high upper arch (no lower lid, no lash), overlapping lobed braids,
// straight sleeves with a 0.42 H palm hand, boots built in ankle-local coordinates, review palette, three tunic dots, double hem trim.
// H = head height in px (hair crown to chin). Line widths follow H (silhouettes 0.0165 H, details 0.0075 H). One id prefix per figure on a page: pass
// `id` if two Resi share a page. Deterministic. Flat fills only: palette PAL, one hard shadow tone per material, one outline colour.
// Figure coords [X,Y] are in H (X right, Y up from the floor); head-box coords (x,y) are in u = H/100 (y down). Landmarks: S (stature), BX (brooch x).
import { smoothPath } from "../look.mjs";

// ---- data -----------------------------------------------------------------------------------------------------------------------------
export const PAL = {
  skin: "#fcb27c", skinT: "#ea9460", blush: "#f07f55", freckle: "#be7045", eyeW: "#f8d9b8",
  hair: "#af5033", hairT: "#8a3d27", sheen: "#c2603a", tie: "#7a3023",
  cape: "#a04a35", capeT: "#7d3829", tunic: "#416165", tunicT: "#2d454a",
  legs: "#416165", legsT: "#2d454a", boot: "#ec9d47", bootT: "#ac622f",
  gold: "#eaa23a", ring: "#b9772a", line: "#402824", eye: "#311a1f", hi: "#fff3e0", floor: "#e3b896",
};

// landmarks (H). S = crown to sole, BX = brooch x, HX0 = head box left, brooch at 3.41
const S = 4.72, BX = 0.10, HX0 = -0.60, BY = 3.41;
const R = (pts) => pts.map(([x, y]) => [BX + x, y]);                 // brooch-relative -> figure

// head box (u, y down); vertex 2 = where the hairline meets the outline, vertex 10 = jaw under the ear
const HEAD = [[57, 0], [82, 4], [104, 19], [108, 38], [110, 58], [108, 76], [100, 92], [84, 101], [66, 99], [50, 93], [38, 86], [22, 80], [8, 66], [0, 48], [4, 28], [17, 12], [36, 3]];
const HAIRLINE = [[77, 8], [62, 20], [50, 36], [42, 52], [37, 64]], HAIRLINE2 = [[77, 8], [92, 10], [104, 19]];
const NECK = [[47, 90], [77, 100], [78, 128], [46, 128]];
const EAR = { c: [30, 72], rx: 10, ry: 11, rot: 12 };
const EYES = { near: { c: [62, 44], sx: 1, tilt: 0 }, far: { c: [99, 43], sx: 13 / 17, tilt: -3 } };
const BROW_N = [[52, 36], [61, 29.5], [72, 27]], BROW_F = [[91, 29.5], [98, 26.5], [105, 29]];
const NOSE = [[88, 51], [93.5, 54.5], [96, 58.5], [93, 63]], MOUTH = [[75, 73], [85, 79], [96, 74]];
const FRECKLES = [[77, 47], [82, 44], [80, 50], [85, 47], [50, 58], [56, 55], [61, 60], [66, 57], [72, 56], [98, 54], [103, 52], [101, 58]];
const FLOW = [[68, 12], [50, 26], [33, 46], [27, 62]], HAIRSHADE = [[2, 54], [6, 68], [16, 80]];

// figure (H); x brooch-relative where R() is used
const BRAID_N = { pts: [[-0.36, 3.92], [-0.33, 3.50], [-0.25, 3.15], [-0.16, 2.87]], w0: 0.23, w1: 0.15, n: 5 };
const BRAID_F = { pts: [[0.18, 3.74], [0.30, 3.45], [0.40, 3.15], [0.42, 2.90]], w0: 0.19, w1: 0.13, n: 4 };
const CAPE_OL = R([[-0.27, 3.60], [-0.52, 3.44], [-0.76, 3.18], [-0.88, 2.96], [-0.92, 2.76]]);
const CAPE_NEAR = R([[-0.92, 2.76], [-0.62, 2.79], [-0.38, 2.90], [-0.20, 3.06], [-0.07, 3.26], [0.0, BY]]);
const CAPE_FAR = R([[0.0, BY], [0.09, 3.22], [0.22, 3.04], [0.38, 2.90], [0.56, 2.81]]);
const CAPE_OR = R([[0.56, 2.81], [0.58, 3.05], [0.52, 3.30], [0.34, 3.50], [0.08, 3.61]]);
const CAPE_NECK = R([[0.08, 3.61], [-0.10, 3.55], [-0.27, 3.60]]);
const COLLAR = R([[-0.27, 3.62], [-0.17, 3.55], [-0.08, 3.47], [0.0, 3.54], [0.09, 3.62], [0.15, 3.56], [0.10, 3.42], [0.0, 3.34], [-0.14, 3.38], [-0.26, 3.50]]);
const TUNIC_R = R([[0.40, 3.40], [0.42, 2.70], [0.45, 2.15], [0.47, 1.67]]), TUNIC_HEM = R([[0.47, 1.67], [0.0, 1.63], [-0.55, 1.67]]);
const TUNIC_L = R([[-0.55, 1.67], [-0.53, 2.15], [-0.50, 2.70], [-0.48, 3.40]]);
const DOTS = R([[0.04, BY - 0.24], [0.04, BY - 0.39], [0.04, BY - 0.54]]);
// sleeves end at the wrist (2.17); hands hang from there, 0.42 H near / 0.37 H far
const ARM_N = { b: R([[-0.55, 3.30], [-0.60, 2.72], [-0.65, 2.17]]), w: [0.29, 0.27, 0.25], sc: 1 };
const ARM_F = { b: R([[0.40, 3.30], [0.44, 2.72], [0.47, 2.17]]), w: [0.29 * 0.93, 0.27 * 0.93, 0.25 * 0.93], sc: 0.37 / 0.42 };
// legs end at the ankle joint (y 0.30), each ankle 0.07 screen-left of its knee; the boot is built around that ankle
const LEG_N = { b: R([[-0.33, 1.72], [-0.31, 1.15], [-0.38, 0.30]]), w: [0.37, 0.34, 0.31], toe: 0.17 };
const LEG_F = { b: R([[0.07, 1.72], [0.09, 1.15], [0.02, 0.30]]), w: [0.37, 0.34, 0.31], toe: 0.29 };

// ---- small geometry -------------------------------------------------------------------------------------------------------------------
const f = (v) => Math.round(v * 10) / 10;
const mixHex = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const P2 = (p) => `${f(p[0])},${f(p[1])}`;
const poly = (pts, close = true) => "M" + pts.map(P2).join("L") + (close ? "Z" : "");
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (a) => Math.hypot(a[0], a[1]);
const nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const shift = (pts, dx, dy) => pts.map((p) => [p[0] + dx, p[1] + dy]);
const band = (c, dx, dy) => c.concat(shift(c, dx, dy).reverse());

// Catmull-Rom segments, the same maths as look.smoothPath (ten 0.5), so a sub-run of a closed outline matches the full outline exactly
function segs(pts, closed, ten = 0.5) {
  const N = pts.length, P = (i) => (closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]), out = [];
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    out.push([p1, [p1[0] + (p2[0] - p0[0]) * ten / 3, p1[1] + (p2[1] - p0[1]) * ten / 3], [p2[0] - (p3[0] - p1[0]) * ten / 3, p2[1] - (p3[1] - p1[1]) * ten / 3], p2]);
  }
  return out;
}
const cub = (s) => `C${P2(s[1])} ${P2(s[2])} ${P2(s[3])}`;
const openD = (pts, move = true) => (move ? "M" + P2(pts[0]) : "") + segs(pts, false).map(cub).join("");
function sample(pts, per = 14, closed = false) {
  const out = [];
  for (const s of segs(pts, closed)) for (let k = 0; k < per; k++) {
    const t = k / per, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3;
    out.push([a * s[0][0] + b * s[1][0] + c * s[2][0] + d * s[3][0], a * s[0][1] + b * s[1][1] + c * s[2][1] + d * s[3][1]]);
  }
  if (!closed) out.push(pts[pts.length - 1]);
  return out;
}
function roundPoly(pts, rs) {
  const N = pts.length; let d = "";
  for (let i = 0; i < N; i++) {
    const p = pts[i], a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], la = len(sub(a, p)), lb = len(sub(b, p));
    const r = Math.min(Array.isArray(rs) ? rs[i] : rs, la / 2, lb / 2), pa = add(p, sub(a, p), r / la), pb = add(p, sub(b, p), r / lb);
    d += (i ? "L" : "M") + P2(pa) + "Q" + P2(p) + " " + P2(pb);
  }
  return d + "Z";
}
// straight tapered limb through 3 joints: ONE polygon, miter at the middle joint. Works in any consistent coordinate space.
function limbPoly(b, w) {
  const d1 = nrm(sub(b[1], b[0])), d2 = nrm(sub(b[2], b[1])), r1 = [-d1[1], d1[0]], r2 = [-d2[1], d2[0]];
  const rm = nrm(add(r1, r2)), k = 1 / (rm[0] * r1[0] + rm[1] * r1[1]);
  const R = [add(b[0], r1, w[0] / 2), add(b[1], rm, w[1] / 2 * k), add(b[2], r2, w[2] / 2)];
  const L = [add(b[0], r1, -w[0] / 2), add(b[1], rm, -w[1] / 2 * k), add(b[2], r2, -w[2] / 2)];
  const inner = [lerp(L[0], R[0], 0.7), lerp(L[1], R[1], 0.7), lerp(L[2], R[2], 0.7)];
  return { L, R, inner, pts: L.concat(R.slice().reverse()), d1, d2 };
}

// tapered filled stroke: a point list for a path of sampled points, width wmax at the middle, 0 at both ends
function taper(pts, wmax, per = 10, pw = 0.8) {
  const s = sample(pts, per), n = s.length, up = [], dn = [];
  s.forEach((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], t = nrm(sub(b, a)), nv = [-t[1], t[0]], w = wmax / 2 * Math.sin(Math.PI * i / (n - 1)) ** pw; up.push(add(p, nv, w)); dn.push(add(p, nv, -w)); });
  return up.concat(dn.reverse());
}
// closed ellipse as 4 cubics (kappa), long axis along unit U, short along V; returns [start, ...[c1,c2,p]] as a path string via pt()
function ellCubics(c, a, b, U, V, pt) {
  const P = (th) => add(add(c, U, a * Math.cos(th)), V, b * Math.sin(th)), D = (th) => [-a * Math.sin(th) * U[0] + b * Math.cos(th) * V[0], -a * Math.sin(th) * U[1] + b * Math.cos(th) * V[1]], k = 0.5523;
  let d = "M" + P2(pt(P(0)));
  for (let q = 0; q < 4; q++) { const t0 = q * Math.PI / 2, t1 = t0 + Math.PI / 2; d += "C" + P2(pt(add(P(t0), D(t0), k))) + " " + P2(pt(add(P(t1), D(t1), -k))) + " " + P2(pt(P(t1))); }
  return d + "Z";
}

// ---- the figure ------------------------------------------------------------------------------------------------------------------------
export function drawResi({ view = "full", x = 0, y = 0, H = 222, id } = {}) {
  const full = view === "full";
  const ox = full ? x : x - HX0 * H, oy = full ? y : y + S * H;
  const uid = id ?? `rs${view[0]}${Math.round(x)}_${Math.round(y)}`;
  let cn = 0; const cid = () => `${uid}c${cn++}`;
  const u = H / 100;
  // soft line (Jonny 9 Dec: "lines look still very hard"): thinner, tinted toward the colour it bounds, and a soft falloff
  // (a wide faint pass under a narrow solid one), like the sheet's warm brushed contour
  const OW = Math.max(1.2, 0.011 * H), IW = Math.max(0.8, 0.0052 * H), FW = IW, C = PAL.line;
  const tint = (col) => (col && col[0] === "#" && col.length === 7 ? mixHex(col, C, 0.62) : C);
  const m = (p) => [ox + p[0] * H, oy - p[1] * H];
  const hb = (p) => m([HX0 + p[0] / 100, S - p[1] / 100]);
  const M = (pts) => pts.map(m), HB = (pts) => pts.map(hb);
  const stroke = (d, w, extra = "", col = C) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w * 1.7)}" stroke-opacity="0.35" stroke-linecap="round" stroke-linejoin="round"${extra}/>` +
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-opacity="0.92" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
  const fill = (d, col, extra = "") => `<path d="${d}" fill="${col}"${extra}/>`;
  // a part: fill, hard shadow shapes and "inside" marks clipped to its shape, then the outline; "over" marks after the outline
  const part = (d, col, { shades = [], tone, inside = "", over = "", w = OW } = {}) => {
    const k = cid();
    return `<clipPath id="${k}"><path d="${d}"/></clipPath>` + fill(d, col) +
      `<g clip-path="url(#${k})">${shades.map((s) => fill(s, tone)).join("")}${inside}</g>` + stroke(d, w, "", tint(tone ?? col)) + over;
  };
  // several pieces drawn as one silhouette (outline only round the union, none between the pieces)
  const union = (ds, col, w = OW) => ds.map((d) => `<path d="${d}" fill="${tint(col)}" stroke="${tint(col)}" stroke-width="${f(2 * w)}" stroke-opacity="0.9" stroke-linejoin="round"/>`).join("") + ds.map((d) => fill(d, col)).join("");
  const o = [];

  // ---- floor shadow
  { const c = m([BX - 0.15, 0]); o.push(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(0.80 * H)}" ry="${f(0.10 * H)}" fill="${PAL.floor}"/>`); }

  // ---- hem curve, shared by tunic trim and the shadows on the legs
  const hemC = sample(TUNIC_HEM, 20), hemExt = [[BX + 0.9, 1.67], ...hemC, [BX - 0.9, 1.67]];

  // ---- legs and boots. Boot = ankle-local drawing (origin at the ankle joint, x toward the toes, y up, rot in radians), so it follows a posed ankle.
  const bootAt = (A, toe, rot = 0) => {
    const co = Math.cos(rot), si = Math.sin(rot), pt = (p) => m([A[0] + p[0] * co - p[1] * si, A[1] + p[0] * si + p[1] * co]), T = toe, r = 0.035;
    const TL = [-0.185, 0.28], TR = [0.17, 0.28];
    const run = [[0.17, 0.245], [0.166, 0.10], [0.160, 0.03], [0.15 + 0.28 * T, -0.06], [0.15 + 0.72 * T, -0.17], [0.15 + 0.98 * T, -0.245], [0.15 + T - 0.03, -0.297]];
    const heel = [[-0.14, -0.30], [-0.20, -0.285], [-0.222, -0.18], [-0.196, -0.02], [-0.186, 0.20]];
    const d = "M" + P2(pt([TL[0] + r, TL[1]])) + "L" + P2(pt([TR[0] - r, TR[1]])) + "Q" + P2(pt(TR)) + " " + P2(pt(run[0])) +
      openD(run.map(pt), false) + "L" + P2(pt(heel[0])) + openD(heel.map(pt), false) + "Q" + P2(pt(TL)) + " " + P2(pt([TL[0] + r, TL[1]])) + "Z";
    const sole = poly([[-0.4, -0.255], [0.15 + T + 0.2, -0.255], [0.15 + T + 0.2, -0.4], [-0.4, -0.4]].map(pt));
    const heelSh = poly([[-0.25, -0.35], [-0.165, -0.35], [-0.172, 0.02], [-0.25, 0.02]].map(pt));
    const vamp = openD([[0.158, 0.045], [0.10, 0.065], [0.045, 0.035]].map(pt));
    return part(d, PAL.boot, { shades: [sole, heelSh], tone: PAL.bootT, inside: stroke(vamp, IW) });
  };
  const leg = (L) => {
    const pl = limbPoly(L.b, L.w), A = L.b[2];
    o.push(part(poly(M(pl.pts)), PAL.legs, { shades: [poly(M(pl.R.concat(pl.inner.slice().reverse()))), poly(M(band(hemExt, 0, -0.10)))], tone: PAL.legsT }));
    o.push(bootAt(A, L.toe));
  };
  leg(LEG_F); leg(LEG_N);

  // ---- tunic (under the cape): gold double hem trim, shadow under each cape hem run and down the screen-right side, three gold dots
  { const run = (pts) => sample(pts, 14);
    const dTun = "M" + P2(m(TUNIC_R[0])) + openD(M(TUNIC_R), false) + openD(M(TUNIC_HEM), false) + openD(M(TUNIC_L), false) + "Z";
    const thick = band(shift(hemExt, 0, 0.103), 0, -0.038), thin = band(shift(hemExt, 0, 0.153), 0, -0.018);
    const near = band(run(CAPE_NEAR), 0, -0.10), far = band(run(CAPE_FAR), 0, -0.10), side = band(sample(TUNIC_R, 14), -0.12, 0);
    const dots = DOTS.map((p) => { const c = m(p); return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(0.019 * H)}" fill="${PAL.gold}" stroke="${C}" stroke-width="${f(0.006 * H)}"/>`; }).join("");
    o.push(part(dTun, PAL.tunic, { shades: [poly(M(near)), poly(M(far)), poly(M(side))], tone: PAL.tunicT, inside: fill(poly(M(thick)), PAL.gold) + fill(poly(M(thin)), PAL.gold), over: dots }));
  }

  // ---- arms: sleeve = one straight tapered shape through the bend; hand = palm with flattened finger tips, tucked thumb (one crease), no finger lines.
  // The hand is built in wrist-local coordinates (d2 = along the forearm, r2 = across), so it turns with the sleeve.
  const arm = (A) => {
    const b = A.b, wr = b[2], d2 = nrm(sub(b[2], b[1])), r2 = [-d2[1], d2[0]], sc = A.sc, L = 0.42 * sc;
    const pl = limbPoly(b, A.w);
    const loc = (v, t) => add(add(add(wr, d2, t * L), r2, v * sc), r2, 0.022 * sc * t * t);
    const HP = [[-0.100, -0.14], [0.100, -0.14], [0.135, 0.38], [0.125, 0.80], [0.085, 1.0], [-0.085, 1.0], [-0.125, 0.80], [-0.135, 0.38]];
    const hd = roundPoly(M(HP.map(([v, t]) => loc(v, t))), [0.004 * H, 0.004 * H, ...Array(6).fill(0.07 * H * sc)]);
    const shade = poly(M([[0.088, -0.1], [0.22, -0.1], [0.22, 1.1], [0.088, 1.1]].map(([v, t]) => loc(v, t))));
    const crease = stroke(openD(M([[0.105, 0.14], [0.065, 0.26], [0.078, 0.44]].map(([v, t]) => loc(v, t)))), Math.max(0.8, 0.007 * H));
    o.push(part(hd, PAL.skin, { shades: [shade], tone: PAL.skinT, over: crease }));
    const cuffC = add(wr, d2, -0.08), hw = A.w[2] / 2 + 0.02;
    const cuff = poly(M([add(add(cuffC, d2, -0.01), r2, -hw), add(add(cuffC, d2, 0.01), r2, -hw), add(add(cuffC, d2, 0.01), r2, hw), add(add(cuffC, d2, -0.01), r2, hw)]));
    o.push(part(roundPoly(M(pl.pts), [0.13 * H, 0.001, 0.008 * H, 0.008 * H, 0.001, 0.13 * H]), PAL.tunic, { shades: [poly(M(pl.R.concat(pl.inner.slice().reverse())))], tone: PAL.tunicT, inside: fill(cuff, PAL.gold) }));
  };
  arm(ARM_F); arm(ARM_N);

  // ---- braids: overlapping cubic lobes along the arc-length spine, alternate diagonals, roots hidden behind ear / jaw (the head is drawn after)
  const braid = (B) => {
    const cs = sample(B.pts, 30), cum = [0]; for (let i = 1; i < cs.length; i++) cum.push(cum[i - 1] + len(sub(cs[i], cs[i - 1])));
    const Ltot = cum[cum.length - 1];
    const at = (s) => { const a = Math.max(0, Math.min(1, s)) * Ltot; let i = 1; while (i < cum.length - 1 && cum[i] < a) i++;
      const q = (a - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return { p: lerp(cs[i - 1], cs[i], q), t: nrm(sub(cs[i], cs[i - 1])) }; };
    const hw = (s) => (B.w0 + (B.w1 - B.w0) * Math.max(0, Math.min(1, s))) / 2, pitch = Ltot / B.n;
    const lobes = [];
    for (let k = 0; k < B.n; k++) {
      const s = (k + 0.45) / B.n, q = at(s), r = [-q.t[1], q.t[0]], sg = k % 2 ? -1 : 1, ang = sg * 58 * Math.PI / 180;
      const U = add([0, 0], add([0, 0], r, Math.cos(ang)), 1).map((v, i) => v + q.t[i] * Math.sin(ang)), V = [-U[1], U[0]];
      const c = add(q.p, r, sg * 0.05 * hw(s)), a = 1.40 * hw(s), bb = 0.38 * pitch;
      lobes.push({ d: ellCubics(c, a, bb, U, V, m), dS: ellCubics(add(c, [-0.018, 0.022]), a, bb, U, V, m) });
    }
    const end = at(1), t = end.t, r = [-t[1], t[0]], w1 = hw(1), tw = 0.025;
    const tieP = [add(add(end.p, t, -0.004), r, -(w1 + 0.012)), add(add(end.p, t, -0.004), r, w1 + 0.012), add(add(end.p, t, tw - 0.004), r, w1 + 0.012), add(add(end.p, t, tw - 0.004), r, -(w1 + 0.012))];
    const tl = (v, s) => add(add(end.p, t, tw - 0.006 + s), r, v);
    const tuft = smoothPath(M([[0, 0], [0.033, 0.0], [0.036, 0.02], [0.02, 0.062], [0.002, 0.096], [-0.02, 0.062], [-0.036, 0.02], [-0.033, 0.0]].map(([v, s]) => tl(v, s))), true, 0.5);
    const draw = () => {
      let g = union(lobes.map((l) => l.d), PAL.hairT, OW);
      for (let k = B.n - 1; k >= 0; k--) g += part(lobes[k].d, PAL.hairT, { inside: fill(lobes[k].dS, PAL.hair), w: IW });
      return part(tuft, PAL.hair, { w: IW }) + g + part(roundPoly(M(tieP), 0.008 * H), PAL.tie, { w: IW });
    };
    return { draw, ds: lobes.map((l) => l.d) };
  };
  const bN = braid(BRAID_N), bF = braid(BRAID_F);

  // ---- cape: one shape, hem runs an inverted V from the brooch; dashes 0.05 inside the hem, cel shadows (no fold lines)
  { const runs = [sample(CAPE_OL, 16), sample(CAPE_NEAR, 16), sample(CAPE_FAR, 16), sample(CAPE_OR, 16), sample(CAPE_NECK, 8)], J = new Set([1, 3]), rc = 0.035;
    let d = "";
    runs.forEach((r, i) => {
      let pts = r.slice(); const C0 = r[0], C1 = r[r.length - 1];
      if (J.has(i)) pts = pts.filter((p) => len(sub(p, C0)) >= rc);
      if (J.has(i + 1)) pts = pts.filter((p) => len(sub(p, C1)) >= rc);
      const mp = M(pts);
      if (i === 0) d += "M" + mp.map(P2).join("L"); else if (J.has(i)) d += "Q" + P2(m(C0)) + " " + P2(mp[0]) + (mp.length > 1 ? "L" + mp.slice(1).map(P2).join("L") : ""); else d += "L" + mp.map(P2).join("L");
    });
    d += "Z";
    const stitchRun = (pts) => { const s = sample(pts, 24); return s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dd = nrm(sub(b, a)); return add(p, [-dd[1], dd[0]], 0.05); }); };
    const dash = `stroke-dasharray="${f(0.07 * H)} ${f(0.05 * H)}"`;
    const stitch = [stitchRun(CAPE_NEAR), stitchRun(CAPE_FAR)].map((s) => `<path d="${poly(M(s), false)}" fill="none" stroke="${PAL.gold}" stroke-width="${f(0.02 * H)}" stroke-linecap="round" ${dash}/>`).join("");
    const strip = band(sample(CAPE_OR, 14), -0.10, 0), collarCres = band(sample(CAPE_NECK, 10), 0, -0.07);
    const bsh = `<g transform="translate(${f(0.04 * H)},${f(0.03 * H)})">${[...bN.ds, ...bF.ds].map((dd) => fill(dd, PAL.capeT)).join("")}</g>`;
    o.push(part(d, PAL.cape, { shades: [poly(M(strip)), poly(M(collarCres))], tone: PAL.capeT, inside: bsh + stitch }));
  }

  // ---- neck, collar (soft V; the brooch sits on its point)
  { const jaw = sample([[64, 98], [82, 101], [97, 93]], 14), nd = poly(HB(NECK));
    const jawS = sample(HEAD.slice(8, 11), 14).filter((p) => p[0] > 40 && p[0] < 78);
    o.push(part(nd, PAL.skin, { shades: [poly(HB(band(jawS.concat(jaw.filter((p) => p[0] < 78)), 0, 7)))], tone: PAL.skinT }));
    o.push(part(roundPoly(M(COLLAR), 0.012 * H), PAL.tunic, { w: IW }));
  }
  o.push(bF.draw(), bN.draw());

  // ---- hair, skin, face, ear (head box)
  { const dHead = smoothPath(HB(HEAD), true, 0.5), hs = segs(HEAD, true);
    const sgd = (a, b) => hs.slice(a, b).map((s) => cub(s.map(hb))).join("");
    const rev = HAIRLINE.slice().reverse();
    const dSkin = "M" + P2(hb(HEAD[2])) + sgd(2, 10) + "L" + P2(hb([30, 76])) + "L" + P2(hb(HAIRLINE[4])) + openD(HB(rev), false) + openD(HB(HAIRLINE2), false) + "Z";
    const cres = (pts, depth) => { const s = sample(pts, 12), n = s.length, ctr = [52, 50]; const out = s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], t = nrm(sub(b, a)); let nv = [-t[1], t[0]]; if (nv[0] * (ctr[0] - p[0]) + nv[1] * (ctr[1] - p[1]) < 0) nv = [-nv[0], -nv[1]]; return add(p, nv, depth * Math.sin(Math.PI * i / (n - 1))); }); return poly(HB(s.concat(out.reverse()))); };
    const kh = cid();
    o.push(`<clipPath id="${kh}"><path d="${dHead}"/></clipPath>` + fill(dHead, PAL.hair) +
      `<g clip-path="url(#${kh})">${fill(cres(HAIRSHADE, 7), PAL.hairT)}${stroke(openD(HB(FLOW)), IW)}</g>`);
    o.push(fill(dSkin, PAL.skin));
    const ks = cid(), hl = sample(rev.concat(HAIRLINE2.slice(1)), 10);
    const hairlineD = openD(HB(rev)) + openD(HB(HAIRLINE2), false);
    const foreStrip = poly(HB(band(hl, 2.2, 2.2)));
    o.push(`<clipPath id="${ks}"><path d="${dSkin}"/></clipPath><g clip-path="url(#${ks})">${fill(foreStrip, PAL.skinT)}` +
      `<g opacity="0.45">${[[52, 62, 9, 7], [103, 60, 4.5, 6]].map(([cx, cy, rx, ry]) => { const c = hb([cx, cy]); return `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx * u)}" ry="${f(ry * u)}" fill="${PAL.blush}"/>`; }).join("")}</g>` +
      FRECKLES.map((p) => { const c = hb(p); return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(Math.max(0.55 * u, 1.2))}" fill="${PAL.freckle}"/>`; }).join("") + `</g>`);
    o.push(stroke(dHead, OW), stroke(hairlineD, IW));
    const ell = (c, rx, ry, rot = 0, n = 28) => { const co = Math.cos(rot * Math.PI / 180), si = Math.sin(rot * Math.PI / 180); const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; out.push([c[0] + ex * co - ey * si, c[1] + ex * si + ey * co]); } return out; };
    // eyes (review): a dark 6 x 9 oval hangs from a high upper arch (thickest 1.8 u at the peak, tapering to both corners), warm crescent left and
    // below it, no lower lid, no lash. Local coords in u, x to screen-right; near eye 17 u wide, far 13 u.
    const eyeAt = (E) => {
      const tilt = E.tilt * Math.PI / 180, co = Math.cos(tilt), si = Math.sin(tilt);
      const T = ([px, py], scx = E.sx) => [E.c[0] + px * scx * co - py * si, E.c[1] + px * scx * si + py * co];
      const arch = [[-8.5, 4.5], [-5, -1.3], [0, -4.6], [5, -5.0], [8.5, -2.0]], bottom = [[8.5, -2.0], [6.5, 3.2], [3, 6.6], [-3, 6.6], [-8.5, 4.5]];
      const ap = sample(arch.map((p) => T(p)), 12).concat(sample(bottom.map((p) => T(p)), 12).slice(1)), apD = poly(HB(ap));
      const top = sample(arch.map((p) => T(p)), 12), n = top.length;
      const inner = top.map((p, i) => { const a = top[Math.max(0, i - 1)], b = top[Math.min(n - 1, i + 1)], t = nrm(sub(b, a)); return add(p, [-t[1], t[0]], 1.8 * Math.sin(Math.PI * i / (n - 1)) ** 0.8); });
      const lid = poly(HB(top.concat(inner.reverse())));
      const kc = cid(), oc = T([3.5 / E.sx, 0.1]);
      return `<clipPath id="${kc}"><path d="${apD}"/></clipPath>` + fill(apD, PAL.eyeW) +
        `<g clip-path="url(#${kc})">${fill(poly(HB(ell(oc, 3, 4.75, E.tilt))), PAL.eye)}</g>` + fill(lid, C);
    };
    for (const E of Object.values(EYES)) o.push(eyeAt(E));
    // brows: filled tapered arcs; nose one soft turn; smile with tapered ends
    o.push(fill(poly(HB(taper(BROW_N, 3.3, 12, 0.7))), PAL.hairT), fill(poly(HB(taper(BROW_F, 2.2, 12, 0.7))), PAL.hairT));
    o.push(stroke(openD(HB(NOSE)), FW * 1.2));
    o.push(fill(poly(HB(taper(MOUTH, 1.1, 12, 0.6))), C));
    // ear: forward-leaning lobe, open into the cheek (outline only round the back/top/bottom), one short inner curl
    const eo = ell(EAR.c, EAR.rx, EAR.ry, EAR.rot, 40);
    o.push(fill(poly(HB(eo)), PAL.skin));
    const arc = []; for (let a = -75; a >= -285; a -= 7) { const r2 = a * Math.PI / 180, ex = Math.cos(r2) * EAR.rx, ey = Math.sin(r2) * EAR.ry, co = Math.cos(EAR.rot * Math.PI / 180), si = Math.sin(EAR.rot * Math.PI / 180); arc.push([EAR.c[0] + ex * co - ey * si, EAR.c[1] + ex * si + ey * co]); }
    o.push(stroke(poly(HB(arc), false), OW * 0.85));
    const rotp = (p) => { const co = Math.cos(EAR.rot * Math.PI / 180), si = Math.sin(EAR.rot * Math.PI / 180); return [EAR.c[0] + p[0] * co - p[1] * si, EAR.c[1] + p[0] * si + p[1] * co]; };
    o.push(stroke(openD(HB([[1.5, -4.5], [-2.8, -2.2], [-3.4, 1.4]].map(rotp))), IW));
  }

  // ---- brooch
  { const c = m([BX, BY]);
    o.push(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(0.09 * H)}" fill="${PAL.gold}" stroke="${C}" stroke-width="${f(IW)}"/>` +
      `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(0.055 * H)}" fill="none" stroke="${PAL.ring}" stroke-width="${f(0.02 * H)}"/>`);
  }
  return `<g id="${uid}">${o.join("")}</g>`;
}

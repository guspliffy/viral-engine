// Resi, the folklore base child, in the cel look of her design sheet (spec: base-folklore/RESI-SPEC.md, 9 Dec 2026).
//   import { drawResi } from "./folklore/cast/resi.mjs";
//   drawResi({ view: "full", x: floorX, y: floorY, H: 222 })   -> SVG group string, 3/4 to screen-right, total height 5.4 H
//   drawResi({ view: "head", x: headLeft, y: headTop, H: 520 }) -> the SAME figure placed by her head box top-left (crop it yourself)
// v9 (9 Dec, producer's pick): body + hair + cape of v5, face of v7/v8 (eyes hung from a thick upper arch, brows, nose, smile, freckles, ear),
// the v7 palette and the soft line system on every part. v10: head/face shape from the sheet portrait (round, 110 u wide).
// H = head height in px (hair crown to chin). Line widths follow H (outline 0.011 H, inner 0.0052 H, tinted per colour). One id prefix per figure
// on a page: pass `id` if two Resi share a page. Deterministic. Flat fills only: palette PAL, one hard shadow tone per material.
// Figure coords [X,Y] are in H (X right, Y up from the floor); head-box coords (x,y) are in u = H/100 (y down).
import { smoothPath } from "../look.mjs";

// ---- data -----------------------------------------------------------------------------------------------------------------------------
export const PAL = {
  skin: "#fcb27c", skinT: "#ea9460", blush: "#f07f55", freckle: "#be7045", eyeW: "#f8d9b8",
  hair: "#af5033", hairT: "#8a3d27", sheen: "#c2603a", tie: "#7a3023",
  cape: "#a04a35", capeT: "#7d3829", tunic: "#416165", tunicT: "#2d454a",
  legs: "#416165", legsT: "#2d454a", boot: "#ec9d47", bootT: "#ac622f",
  gold: "#eaa23a", ring: "#b9772a", line: "#402824", eye: "#311a1f", hi: "#fff3e0", floor: "#e3b896",
};

// landmarks (H): S = crown to sole, HX0 = head box left
const S = 4.8, HX0 = -0.6;   // v13: 4.8 heads, measured on the sheet three-quarter view

// head box (u, y down)
// v10: round full child face (110 u wide, short round jaw, soft chin) from the sheet portrait; hair cap (top, left, crown) as v5. Skin = vertices 3..11.
const HEAD = [[52, 0], [80, 3], [98, 11], [107, 30], [110, 48], [110, 64], [106, 80], [98, 92], [84, 101], [66, 99], [48, 92], [33, 82], [14, 78], [2, 47], [16, 14]];
const HAIRLINE = [[37, 64], [40, 50], [48, 32], [58, 19], [68, 11]], HAIRLINE2 = [[68, 11], [90, 12.5], [97, 18], [107, 30]];
const NECK = [[47, 90], [77, 100], [78, 128], [46, 128]];
const EAR = { c: [30, 72], rx: 10, ry: 11, rot: 12 };
const EYES = { near: { c: [63, 45.5], sx: 1, tilt: 0 }, far: { c: [99, 44.5], sx: 13 / 17, tilt: -3 } };
const BROW_N = [[52, 36], [61, 29.5], [72, 27]], BROW_F = [[91, 29.5], [98, 26.5], [105, 29]];
const NOSE = [[88, 51], [93.5, 54.5], [96, 58.5], [93, 63]], MOUTH = [[75, 73], [85, 79], [96, 74]];
const FRECKLES = [[77, 47], [82, 44], [80, 50], [85, 47], [50, 58], [56, 55], [61, 60], [66, 57], [72, 56], [98, 54], [103, 52], [101, 58]];
const PART = [[68, 11], [60, 1]], FLOW = [[60, 15], [40, 30], [26, 54]];
const SHEEN = [[12, 34], [26, 12], [48, 6]], HAIRSHADE = [[4, 60], [8, 70], [14, 78]];

// figure (H)
const BRAID_N = { pts: [[-0.40, 4.02], [-0.36, 3.60], [-0.32, 3.20]], w0: 0.21, w1: 0.18, n: 6, pitch: 0.137 };
const BRAID_F = { pts: [[0.30, 3.82], [0.35, 3.50], [0.38, 3.20]], w0: 0.19, w1: 0.16, n: 5, pitch: 0.124 };
const CAPE_OL = [[-0.20, 3.67], [-0.54, 3.46], [-0.73, 3.16], [-0.85, 2.78]];
const CAPE_NEAR = [[-0.85, 2.78], [-0.45, 2.90], [-0.10, 3.10], [0.06, 3.40]];
const CAPE_FAR = [[0.06, 3.40], [0.22, 3.16], [0.45, 2.92], [0.67, 2.80]];
const CAPE_OR = [[0.67, 2.80], [0.64, 3.08], [0.52, 3.40], [0.22, 3.67]];
const CAPE_NECK = [[0.22, 3.675], [0.07, 3.555], [-0.20, 3.66]];
const COLLAR = [[-0.21, 3.725], [0.07, 3.585], [0.20, 3.685], [0.225, 3.66], [0.07, 3.53], [-0.21, 3.635]];
const TUNIC_R = [[0.46, 3.45], [0.47, 2.75], [0.52, 2.15], [0.59, 1.70]], TUNIC_HEM = [[0.59, 1.70], [0.07, 1.655], [-0.47, 1.70]];
const TUNIC_L = [[-0.47, 1.70], [-0.42, 2.15], [-0.38, 2.75], [-0.38, 3.45]];
const ARM_N = { b: [[-0.44, 3.40], [-0.52, 2.75], [-0.54, 2.13]], w: [0.34, 0.33, 0.31] };
const ARM_F = { b: [[0.46, 3.40], [0.54, 2.75], [0.57, 2.13]], w: [0.27, 0.26, 0.24] };
const LEG_N = { b: [[-0.22, 1.85], [-0.265, 1.10], [-0.29, 0.45]], w: [0.38, 0.36, 0.33] };
const LEG_F = { b: [[0.20, 1.85], [0.19, 1.10], [0.16, 0.45]], w: [0.37, 0.33, 0.29] };
const BOOT_N = [[-0.49, 0.56], [-0.11, 0.56], [-0.10, 0.30], [-0.02, 0.21], [0.03, 0.10], [0.03, 0.02], [-0.01, 0], [-0.47, 0], [-0.51, 0.04]];
const BOOT_F = [[-0.03, 0.57], [0.33, 0.57], [0.34, 0.30], [0.50, 0.21], [0.62, 0.13], [0.65, 0.04], [0.61, 0], [-0.01, 0], [-0.05, 0.04]];
const BOOT_R = [0.04, 0.04, 0.10, 0.10, 0.08, 0.04, 0.04, 0.04, 0.04];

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
// ---- the figure ------------------------------------------------------------------------------------------------------------------------
export function drawResi({ view = "full", x = 0, y = 0, H = 222, id } = {}) {
  const full = view === "full";
  const ox = full ? x : x - HX0 * H, oy = full ? y : y + S * H;
  const uid = id ?? `rs${view[0]}${Math.round(x)}_${Math.round(y)}`;
  let cn = 0; const cid = () => `${uid}c${cn++}`;
  const u = H / 100;
  // soft line (Jonny 9 Dec: "lines look still very hard"): thinner, tinted toward the colour it bounds, and a soft falloff
  // (a wide faint pass under a narrow solid one), like the sheet's warm brushed contour
  const OW = Math.max(1.6, 0.018 * H), IW = Math.max(0.8, 0.0052 * H), FW = IW, C = PAL.line;
  const tint = (col) => (col && col[0] === "#" && col.length === 7 ? mixHex(col, C, 0.9) : C);
  const ftint = (col) => mixHex(col, C, 0.45);                          // lighter line tint for the face (v10)
  const m = (p) => [ox + p[0] * H, oy - p[1] * H];
  const hb = (p) => m([HX0 + p[0] / 100, S - p[1] / 100]);
  const M = (pts) => pts.map(m), HB = (pts) => pts.map(hb);
  const stroke = (d, w, extra = "", col = C, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w * 1.35)}" stroke-opacity="${f(0.35 * op * 100) / 100}" stroke-linecap="round" stroke-linejoin="round"${extra}/>` +
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-opacity="${f(1 * op * 100) / 100}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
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
  { const c = m([0.10, 0]); o.push(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(0.85 * H)}" ry="${f(0.11 * H)}" fill="${PAL.floor}"/>`); }

  // ---- arms
  const arm = (A, drawn) => {
    const b = A.b, wr = b[2], d2 = nrm(sub(b[2], b[1])), r2 = [-d2[1], d2[0]];
    const tEnd = (len(sub(b[2], b[1])) - 0.04) / len(sub(b[2], b[1])), e = lerp(b[1], b[2], tEnd), we = A.w[1] + (A.w[2] - A.w[1]) * tEnd;
    const pl = limbPoly([b[0], b[1], e], [A.w[0], A.w[1], we]);
    // hand: wrist tube (starts under the sleeve), mitten egg, thumb lobe: one skin silhouette
    const loc = (v, t) => add(add(wr, d2, -t * 0.38), r2, v);   // d2 points down the arm (toward the wrist), so the hand is "t" further along
    const tube = poly(M([add(add(e, d2, -0.025), r2, -0.08), add(wr, r2, -0.08), add(wr, r2, 0.08), add(add(e, d2, -0.025), r2, 0.08)]));
    // v13: the sheet's relaxed hand: back of the hand toward camera, fingers curled under (two finger lines), thumb lying along the front
    const egg = smoothPath(M([[0.085, 0], [0.115, 0.18], [0.125, 0.45], [0.115, 0.72], [0.085, 0.92], [0.04, 1.0], [-0.02, 0.99], [-0.075, 0.93], [-0.115, 0.78], [-0.125, 0.5], [-0.115, 0.2], [-0.085, 0]].map(([v, t]) => loc(v, -t))), true, 0.5);
    const root = loc(0.10, -0.25), ang = 10 * Math.PI / 180, ax = nrm(add(d2, r2, Math.tan(ang)));
    const tc = add(root, ax, 0.065), tn = [-ax[1], ax[0]];
    const th = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; th.push(add(add(tc, ax, Math.cos(a) * 0.07), tn, Math.sin(a) * 0.038)); }
    drawn.push(union([tube, egg, poly(M(th))], PAL.skin, OW));
    const fl = (pts) => stroke(openD(M(pts.map(([v, t]) => loc(v, -t)))), IW, "", mixHex(PAL.skinT, C, 0.6), 0.9);
    drawn.push(fl([[-0.04, 0.70], [-0.045, 0.84], [-0.035, 0.96]]) + fl([[0.025, 0.70], [0.03, 0.84], [0.025, 0.97]]) + fl([[0.075, 0.28], [0.065, 0.45], [0.075, 0.58]]));
    // sleeve with the screen-right 30 % in shadow and a gold cuff line
    const cuffC = add(e, d2, -0.07);
    const cuff = poly(M([add(add(cuffC, d2, -0.015), r2, -0.4), add(add(cuffC, d2, 0.015), r2, -0.4), add(add(cuffC, d2, 0.015), r2, 0.4), add(add(cuffC, d2, -0.015), r2, 0.4)]));
    const sh = poly(M(pl.R.concat(pl.inner.slice().reverse())));
    drawn.push(part(roundPoly(M(pl.pts), [0.13 * H, 0.001, 0.012 * H, 0.012 * H, 0.001, 0.13 * H]), PAL.tunic, { shades: [sh], tone: PAL.tunicT, inside: fill(cuff, PAL.gold) }));
  };
  const farArm = [], nearArm = [];
  arm(ARM_F, farArm); arm(ARM_N, nearArm);
  o.push(...farArm);

  // ---- legs and boots
  const hem = sample(TUNIC_HEM, 20);
  const leg = (L, B, bootShade, cuffY) => {
    const pl = limbPoly(L.b, L.w), k = pl.R;
    const hemBand = poly(M(band([[0.9, 1.70], ...hem, [-0.9, 1.70]], 0, -0.10)));
    o.push(part(smoothPath(M(pl.pts), true, 0.35), PAL.legs, { shades: [hemBand], tone: PAL.legsT }));
    const bd = roundPoly(M(B), BOOT_R.map((r) => r * H));
    const topY = B[0][1], cuffL = [[B[0][0] - 0.06, B[0][1] - 0.09], [B[1][0] + 0.06, B[1][1] - 0.09]];
    const sole = poly(M([[-1, 0.045], [1, 0.045], [1, -0.1], [-1, -0.1]]));
    o.push(part(bd, PAL.boot, { shades: [sole, poly(M(bootShade))], tone: PAL.bootT, over: "" }).replace("</g>", `${stroke(poly(M(cuffL), false), IW, "", tint(PAL.bootT))}${stroke(openD(M([add(B[2], [-0.02, -0.02]), add(B[2], [-0.07, -0.08]), add(B[2], [-0.15, -0.10])])), IW, "", tint(PAL.bootT), 0.8)}</g>`));
  };
  leg(LEG_F, BOOT_F, [[0, 0], [0, 0], [0, 0]]);
  leg(LEG_N, BOOT_N, [[0, 0], [0, 0], [0, 0]]);

  // ---- tunic (under the cape): gold hem band, shadow under each cape hem run and down the screen-right side, placket and buttons
  { const run = (pts) => sample(pts, 14);
    const dTun = "M" + P2(m(TUNIC_R[0])) + openD(M(TUNIC_R), false) + openD(M(TUNIC_HEM), false) + openD(M(TUNIC_L), false) + "Z";
    const trimBand = band([[0.95, 1.82], ...shift(hem, 0, 0.12), [-0.95, 1.82]], 0, -0.05), trimBand2 = band([[0.95, 1.90], ...shift(hem, 0, 0.20), [-0.95, 1.90]], 0, -0.035);
    const near = band(run(CAPE_NEAR), 0, -0.10), far = band(run(CAPE_FAR), 0, -0.10);
    const side = band(sample(TUNIC_R, 14), -0.12, 0);
    const btns = [[0.13, 3.22], [0.14, 3.05], [0.15, 2.90]].map((p) => { const c = m(p); return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(0.03 * H)}" fill="${PAL.gold}" stroke="${tint(PAL.gold)}" stroke-width="${f(IW)}"/>`; }).join("");
    o.push(part(dTun, PAL.tunic, { shades: [poly(M(near)), poly(M(far)), poly(M(side))], tone: PAL.tunicT, inside: fill(poly(M(trimBand)), PAL.gold) + fill(poly(M(trimBand2)), PAL.gold),
      over: stroke(poly(M([[0.11, 3.36], [0.15, 2.82]]), false), IW, "", tint(PAL.tunicT)) + btns }));
  }
  o.push(...nearArm);

  // ---- neck, collar
  { const nd = poly(HB(NECK));
    const jaw = sample([[33, 82], [48, 92], [66, 99], [84, 101]], 14).filter((p) => p[0] > 40 && p[0] < 78);
    o.push(part(nd, PAL.skin, { shades: [poly(HB(band(jaw, 0, 6)))], tone: PAL.skinT }));
    const cd = roundPoly(M(COLLAR), 0.015 * H);
    o.push(part(cd, PAL.tunic, { over: stroke(poly(M([[0.07, 3.585], [0.07, 3.53]]), false), IW, "", tint(PAL.tunic)) }));
  }

  // ---- braids (geometry now, drawn after the cape)
  const braid = (B) => {
    const pts = B.pts, cs = sample(pts, 30), cum = [0]; for (let i = 1; i < cs.length; i++) cum.push(cum[i - 1] + len(sub(cs[i], cs[i - 1])));
    const L = cum[cum.length - 1];
    const at = (s) => { // centre point and downward tangent at arclength fraction s (s<0: straight extension above the top)
      if (s <= 0) { const t = nrm(sub(cs[1], cs[0])); return { p: add(cs[0], t, s * L), t }; }
      const a = s * L; let i = 1; while (i < cum.length - 1 && cum[i] < a) i++;
      const q = (a - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return { p: lerp(cs[i - 1], cs[i], q), t: nrm(sub(cs[i], cs[i - 1])) };
    };
    const hw = (s) => (B.w0 + (B.w1 - B.w0) * Math.max(0, Math.min(1, s))) / 2, scal = (ph) => Math.sqrt(Math.max(0, 1 - (2 * ph - 1) ** 2));
    const fr = (v) => v - Math.floor(v), nn = B.n, B0 = 0.025;
    const edge = (s, side) => { const { p, t } = at(s), r = [-t[1], t[0]]; // r = screen-right normal (figure coords, y up)
      const off = s < 0 ? hw(s) : hw(s) - B0 + B0 * scal(fr(side > 0 ? s * nn + 0.5 : s * nn));
      return add(p, r, side * off); };
    const left = [], right = [], steps = nn * 24;
    for (let i = -Math.round(steps * 0.12); i <= steps; i++) { const s = i / steps; left.push(edge(s, -1)); right.push(edge(s, 1)); }
    return { at, hw, left, right, nn };
  };
  const braidParts = (B, withTuft = true) => {
    const g = braid(B), nn = g.nn, ppt = B.pitch;
    const bot = g.at(1.0), rN = (t) => [-t[1], t[0]];
    // closed polygon: left edge down, flat bottom (slightly under the tie), right edge up
    const lb = add(add(bot.p, bot.t, 0.012), rN(bot.t), -g.hw(1)), rb = add(add(bot.p, bot.t, 0.012), rN(bot.t), g.hw(1));
    const pts = g.left.concat([lb, rb], g.right.slice().reverse());
    const d = poly(M(pts));
    const creases = [], shades = [];
    for (let k = 0; k < nn; k++) {
      const sA = k / nn, sB = (k + 0.5) / nn, sC = (k + 1) / nn;
      const a = g.at(sA), cB = g.at(sB), cC = g.at(sC);
      const lN = add(a.p, rN(a.t), -(g.hw(sA) - 0.025)), rN0 = add(cB.p, rN(cB.t), g.hw(sB) - 0.025);
      const q1 = add(lerp(lN, cB.p, 0.5), [0, -1], 0.012), q2 = add(lerp(rN0, cC.p, 0.5), [0, -1], 0.012);
      if (k > 0) creases.push(`M${P2(m(lN))}Q${P2(m(q1))} ${P2(m(cB.p))}`);
      creases.push(`M${P2(m(rN0))}Q${P2(m(q2))} ${P2(m(cC.p))}`);
      // lower-right half of the segment, under the crease
      const E = add(g.at(sC).p, rN(g.at(sC).t), g.hw(sC) + 0.03);
      shades.push(poly(M([cB.p, E, add(E, [0, -1], 0.07), add(cB.p, [0, -1], 0.07)])));
    }
    return { d, creases, shades, bot, hw1: g.hw(1) };
  };
  const braidDraw = (B, shadowOnly = false) => {
    const bp = braidParts(B), t = bp.bot, r = [-t.t[1], t.t[0]];
    // tuft: teardrop 0.17 long under the tie
    const tl = (v, s) => add(add(t.p, t.t, -0.012 + s), r, v);
    const tuftPts = [[0, -0.01], [0.05, 0.0], [0.065, 0.075], [0.045, 0.12], [0, 0.17], [-0.045, 0.12], [-0.065, 0.075], [-0.05, 0.0]].map(([v, s]) => tl(v, s * 1));
    const tuftD = smoothPath(M(tuftPts.map((p, i) => p)), true, 0.5);
    const tuftSh = poly(M([tl(0.012, 0.01), tl(0.07, 0.075), tl(0.05, 0.125), tl(0, 0.175), tl(0.015, 0.11)]));
    const tuft = part(tuftD, PAL.hair, { shades: [tuftSh], tone: PAL.hairT, over: stroke(openD(M([tl(0, 0.02), tl(0.004, 0.08), tl(0, 0.125)]), IW), IW, "", tint(PAL.hairT)) });
    const tieP = [add(add(t.p, t.t, 0.0), r, -(bp.hw1 + 0.006)), add(add(t.p, t.t, 0.0), r, bp.hw1 + 0.006), add(add(t.p, t.t, 0.05), r, bp.hw1 + 0.006), add(add(t.p, t.t, 0.05), r, -(bp.hw1 + 0.006))];
    const tie = part(roundPoly(M(tieP), 0.012 * H), PAL.tie, {});
    const body = part(bp.d, PAL.hair, { shades: bp.shades, tone: PAL.hairT, inside: bp.creases.map((c) => stroke(c, IW, "", tint(PAL.hairT))).join("") });
    return { tuft, body, tie, d: bp.d };
  };
  const bN = braidDraw(BRAID_N), bF = braidDraw(BRAID_F);

  // ---- cape: one shape, hem runs an inverted V from the brooch; stitch, folds, cel shadows
  { // dense outline; the two outer hem corners cut to a 0.04 H radius
    const ol = sample(CAPE_OL, 16), nr = sample(CAPE_NEAR, 16), fr = sample(CAPE_FAR, 16), orr = sample(CAPE_OR, 16), nk = sample(CAPE_NECK, 8);
    const pts = M(ol.concat(nr.slice(1), fr.slice(1), orr.slice(1), nk.slice(1))), corners = [ol.length - 1, ol.length + nr.length + fr.length - 3];
    const rc = 0.04 * H; let dCape = "M" + P2(pts[0]);
    for (let i = 1; i < pts.length; i++) {
      const c = corners.find((k) => k === i);
      if (c !== undefined) {
        let a = i - 1; while (a > 0 && len(sub(pts[a], pts[i])) < rc) a--;
        let b = i + 1; while (b < pts.length - 1 && len(sub(pts[b], pts[i])) < rc) b++;
        // path so far ends at pts[i-1]; rewind to a by re-emitting from scratch is avoided by cutting at emission time below
        corners.cut = corners.cut || []; corners.cut.push([a, i, b]);
      }
    }
    const cuts = corners.cut || []; let skip = 0;
    for (let i = 1; i < pts.length; i++) {
      const ct = cuts.find((q) => q[0] === i);
      if (ct) { dCape += "L" + P2(pts[i]) + "Q" + P2(pts[ct[1]]) + " " + P2(pts[ct[2]]); i = ct[2]; continue; }
      dCape += "L" + P2(pts[i]);
    }
    dCape += "Z";
    const stitchRun = (pts, rev) => { const s = sample(pts, 24), out = s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dd = nrm(sub(b, a)); return add(p, [-dd[1], dd[0]], 0.07); }); return rev ? out.reverse() : out; };
    const dash = `stroke-dasharray="${f(0.07 * H)} ${f(0.05 * H)}"`;
    const stitch = [stitchRun(CAPE_NEAR, false), stitchRun(CAPE_FAR, true)].map((s) => `<path d="${poly(M(s), false)}" fill="none" stroke="${PAL.gold}" stroke-width="${f(0.022 * H)}" stroke-linecap="round" ${dash}/>`).join("");
    const strip = band(sample(CAPE_OR, 14), -0.10, 0);
    const collarCres = band(sample([[0.22, 3.66], [0.07, 3.54], [-0.20, 3.65]], 10), 0, -0.06);
    const sh = [poly(M(strip)), poly(M(collarCres))];
    // braid silhouettes shifted [+0.04,-0.03] fall on the cape in shadow
    const fold = (a, b, out) => { const c = lerp(a, b, 0.5); return stroke(`M${P2(m(a))}Q${P2(m([c[0] + out, c[1]]))} ${P2(m(b))}`, IW, "", tint(PAL.capeT)); };
    o.push(part(dCape, PAL.cape, { shades: sh, tone: PAL.capeT, inside: `<g transform="translate(${f(0.04 * H)},${f(0.03 * H)})">${fill(braidPoly(BRAID_N), PAL.capeT)}${fill(braidPoly(BRAID_F), PAL.capeT)}</g>${stitch}`,
      over: fold([-0.42, 3.42], [-0.58, 2.98], -0.03) + fold([0.36, 3.42], [0.50, 3.02], 0.03) }));
  }
  function braidPoly(B) { return braidParts(B).d; }
  o.push(bF.tuft, bF.body, bF.tie, bN.tuft, bN.body, bN.tie);

  // ---- hair, skin, face, ear (head box)
  { const dHead = smoothPath(HB(HEAD), true, 0.5), hs = segs(HEAD, true);
    const sgd = (a, b) => hs.slice(a, b).map((s) => cub(s.map(hb))).join("");
    const dSkin = "M" + P2(hb(HEAD[3])) + sgd(3, 11) + "L" + P2(hb([29, 75])) + "L" + P2(hb(HAIRLINE[0])) + openD(HB(HAIRLINE), false) + openD(HB(HAIRLINE2), false) + "Z";
    const cres = (pts, depth, flip = 1) => { const s = sample(pts, 12), n = s.length, ctr = [52, 50]; const out = s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], t = nrm(sub(b, a)); let nv = [-t[1], t[0]]; if (nv[0] * (ctr[0] - p[0]) + nv[1] * (ctr[1] - p[1]) < 0) nv = [-nv[0], -nv[1]]; return add(p, nv, depth * Math.sin(Math.PI * i / (n - 1))); }); return poly(HB(s.concat(out.reverse()))); };
    const kh = cid();
    o.push(`<clipPath id="${kh}"><path d="${dHead}"/></clipPath>` + fill(dHead, PAL.hair) +
      `<g clip-path="url(#${kh})">${fill(cres(HAIRSHADE, 7), PAL.hairT)}${fill(cres(SHEEN, 5), PAL.sheen)}${stroke(openD(HB(FLOW)), IW, "", tint(PAL.hairT))}${stroke(poly(HB(PART), false), IW, "", tint(PAL.hairT))}</g>`);
    o.push(fill(dSkin, PAL.skin));
    const ks = cid();
    const hairlineD = openD(HB(HAIRLINE)) + openD(HB(HAIRLINE2), false);
    const foreStrip = poly(HB(band(sample(HAIRLINE.concat(HAIRLINE2.slice(1)), 10), 0, 2.5)));
    o.push(`<clipPath id="${ks}"><path d="${dSkin}"/></clipPath><g clip-path="url(#${ks})">${fill(foreStrip, PAL.skinT)}` +
      `<g opacity="0.45">${[[52, 62, 9, 7], [102, 61, 5, 6]].map(([cx, cy, rx, ry]) => { const c = hb([cx, cy]); return `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx * u)}" ry="${f(ry * u)}" fill="${PAL.blush}"/>`; }).join("")}</g>` +
      FRECKLES.map((p) => { const c = hb(p); return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(Math.max(0.55 * u, 1.2))}" fill="${PAL.freckle}"/>`; }).join("") + `</g>`);
    // outline: hair part in the hair tone, face part in the skin tone, so hair and face meet without a seam
    o.push(stroke("M" + P2(hb(HEAD[11])) + hs.slice(11).concat(hs.slice(0, 3)).map((q) => cub(q.map(hb))).join(""), OW, "", tint(PAL.hairT)));
    // face contour: 0.8 OW in a light skin tint, thinner and fainter where it leaves the hair (first piece) and where it meets the ear (last piece)
    hs.slice(3, 11).forEach((q, i) => { const k = i === 0 ? 0.55 : i === 7 ? 0.75 : 1;
      o.push(stroke("M" + P2(hb(q[0])) + cub(q.map(hb)), OW * 0.95 * k, "", mixHex(PAL.skinT, C, 0.85), i === 0 ? 0.55 : i === 7 ? 0.8 : 1)); });
    o.push(stroke(hairlineD, IW, "", tint(PAL.hairT)));
    const HF = HB;
    const ell = (c, rx, ry, rot = 0, n = 28) => { const co = Math.cos(rot * Math.PI / 180), si = Math.sin(rot * Math.PI / 180); const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; out.push([c[0] + ex * co - ey * si, c[1] + ex * si + ey * co]); } return out; };
    // eyes (review): a dark 6 x 9 oval hangs from a high upper arch (thickest 1.8 u at the peak, tapering to both corners), warm crescent left and
    // below it, no lower lid, no lash. Local coords in u, x to screen-right; near eye 17 u wide, far 13 u.
    const eyeAt = (E) => {
      const tilt = E.tilt * Math.PI / 180, co = Math.cos(tilt), si = Math.sin(tilt);
      const T = ([px, py], scx = E.sx) => [E.c[0] + px * scx * co - py * si, E.c[1] + px * scx * si + py * co];
      const arch = [[-8.5, 4.5], [-5, -1.3], [0, -4.6], [5, -5.0], [8.5, -2.0]], bottom = [[8.5, -2.0], [6.5, 3.2], [3, 6.6], [-3, 6.6], [-8.5, 4.5]];
      const ap = sample(arch.map((p) => T(p)), 12).concat(sample(bottom.map((p) => T(p)), 12).slice(1)), apD = poly(HF(ap));
      const top = sample(arch.map((p) => T(p)), 12), n = top.length;
      const inner = top.map((p, i) => { const a = top[Math.max(0, i - 1)], b = top[Math.min(n - 1, i + 1)], t = nrm(sub(b, a)); return add(p, [-t[1], t[0]], 1.8 * Math.sin(Math.PI * i / (n - 1)) ** 0.8); });
      const lid = poly(HF(top.concat(inner.reverse())));
      const kc = cid(), oc = T([3.5 / E.sx, 0.1]);
      return `<clipPath id="${kc}"><path d="${apD}"/></clipPath>` + fill(apD, PAL.eyeW) +
        `<g clip-path="url(#${kc})">${fill(poly(HF(ell(oc, 3, 4.75, E.tilt))), PAL.eye)}</g>` + fill(lid, C);
    };
    for (const E of Object.values(EYES)) o.push(eyeAt(E));
    // brows: filled tapered arcs; nose one soft turn; smile with tapered ends
    o.push(fill(poly(HF(taper(BROW_N, 3.3, 12, 0.7))), PAL.hairT, ' fill-opacity="0.9"'), fill(poly(HF(taper(BROW_F, 2.2, 12, 0.7))), PAL.hairT, ' fill-opacity="0.9"'));
    o.push(stroke(openD(HF(NOSE)), Math.max(FW * 2.1, 0.0105 * H), "", mixHex(PAL.skinT, C, 0.75), 1));
    o.push(fill(poly(HF(taper(MOUTH, 0.9, 12, 0.6))), C, ' fill-opacity="0.85"'));
    // ear: forward-leaning lobe, open into the cheek (outline only round the back/top/bottom), one short inner curl
    const eo = ell(EAR.c, EAR.rx, EAR.ry, EAR.rot, 40);
    o.push(fill(poly(HB(eo)), PAL.skin));
    const arc = []; for (let a = -75; a >= -285; a -= 7) { const r2 = a * Math.PI / 180, ex = Math.cos(r2) * EAR.rx, ey = Math.sin(r2) * EAR.ry, co = Math.cos(EAR.rot * Math.PI / 180), si = Math.sin(EAR.rot * Math.PI / 180); arc.push([EAR.c[0] + ex * co - ey * si, EAR.c[1] + ex * si + ey * co]); }
    o.push(stroke(poly(HB(arc), false), OW * 0.7, "", ftint(PAL.skinT), 0.9));
    const rotp = (p) => { const co = Math.cos(EAR.rot * Math.PI / 180), si = Math.sin(EAR.rot * Math.PI / 180); return [EAR.c[0] + p[0] * co - p[1] * si, EAR.c[1] + p[0] * si + p[1] * co]; };
    o.push(stroke(openD(HB([[1.5, -4.5], [-2.8, -2.2], [-3.4, 1.4]].map(rotp))), IW * 0.8, "", ftint(PAL.skinT), 0.9));
  }

  // ---- brooch
  { const c = m([0.07, 3.44]);
    o.push(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(0.09 * H)}" fill="${PAL.gold}" stroke="${tint(PAL.gold)}" stroke-width="${f(IW)}"/>` +
      `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(0.055 * H)}" fill="none" stroke="${PAL.ring}" stroke-width="${f(0.02 * H)}"/>`);
  }
  return `<g id="${uid}">${o.join("")}</g>`;
}

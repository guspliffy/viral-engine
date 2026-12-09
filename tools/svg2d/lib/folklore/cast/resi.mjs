// Resi, the folklore base child, in the cel look of her design sheet (spec: base-folklore/RESI-SPEC.md, 9 Dec 2026).
//   import { drawResi } from "./folklore/cast/resi.mjs";
//   drawResi({ view: "full", x: floorX, y: floorY, H: 222 })   -> SVG group string, 3/4 to screen-right, total height 5.4 H
//   drawResi({ view: "head", x: headLeft, y: headTop, H: 520 }) -> the SAME figure placed by her head box top-left (crop it yourself)
// v6 (9 Dec): small relaxed hands, soft boots, round-leaf braids, arms angled out, deep collar V, double hem line (producer's model sheet).
// H = head height in px (hair crown to chin). Line widths follow H (5 px at H 222, 10 px at H 520). One id prefix per figure on a page: pass
// `id` if two Resi share a page. Deterministic. Flat fills only: palette PAL, one hard shadow tone per material, one outline colour.
// Figure coords [X,Y] are in H (X right, Y up from the floor); head-box coords (x,y) are in u = H/100 (y down).
import { smoothPath } from "../look.mjs";

// ---- data -----------------------------------------------------------------------------------------------------------------------------
export const PAL = {
  skin: "#f9ae73", skinT: "#e88f58", blush: "#f07f55", freckle: "#c96a3a",
  hair: "#a7472e", hairT: "#7e3122", sheen: "#c2603a", tie: "#7a3023",
  cape: "#9b422c", capeT: "#7a3023", tunic: "#36575b", tunicT: "#27434a",
  legs: "#2e6660", legsT: "#224e4c", boot: "#ce7536", bootT: "#a8572a",
  gold: "#eaa23a", ring: "#b9772a", line: "#43231d", eye: "#311a1f", hi: "#fff3e0", floor: "#e3b896",
};

// head box (u, y down)
const HEAD = [[52, 0], [80, 7], [97, 26], [101, 45], [104, 62], [97, 84], [80, 100], [56, 96], [33, 82], [14, 78], [2, 47], [16, 14]];
const HAIRLINE = [[31, 57], [39, 44], [52, 26], [68, 11]], HAIRLINE2 = [[68, 11], [88, 17], [97, 26]];
const NECK = [[45, 90], [72, 98], [72, 134], [44, 134]];
const EAR = { c: [25, 69], rx: 7.5, ry: 11, rot: -10 };
const EYES = { near: { c: [58.5, 45.5] }, far: { c: [93, 41.5] } };
const BROW_N = [[48, 33], [58, 28], [69, 29]], BROW_F = [[85, 27], [91, 25], [98, 28]];
const MOUTH = [[74, 77], [85, 80], [93, 73]];
const FRECKLES = [[42, 57], [47, 54], [53, 57], [58, 54], [63, 57], [46, 61], [56, 61], [70, 53], [76, 51], [81, 54], [95, 54], [99, 57], [96, 52]];
const PART = [[68, 11], [60, 1]], FLOW = [[60, 15], [40, 30], [26, 54]];
const SHEEN = [[12, 34], [26, 12], [48, 6]], HAIRSHADE = [[4, 60], [8, 70], [14, 78]];

// figure (H)
const BRAID_N = { pts: [[-0.40, 4.62], [-0.37, 4.20], [-0.34, 3.80]], w0: 0.21, w1: 0.18, n: 6, pitch: 0.137 };
const BRAID_F = { pts: [[0.30, 4.42], [0.35, 4.10], [0.38, 3.80]], w0: 0.19, w1: 0.16, n: 5, pitch: 0.124, extDir: [0.45, -1] };
const CAPE_OL = [[-0.20, 4.27], [-0.64, 3.98], [-0.87, 3.50], [-0.92, 3.10]];
const CAPE_NEAR = [[-0.92, 3.10], [-0.45, 3.22], [-0.14, 3.58], [0.05, 3.97]];
const CAPE_FAR = [[0.05, 3.97], [0.20, 3.62], [0.44, 3.28], [0.76, 3.15]];
const CAPE_OR = [[0.76, 3.15], [0.74, 3.52], [0.62, 3.97], [0.22, 4.27]];
const CAPE_NECK = [[0.22, 4.265], [0.07, 4.05], [-0.20, 4.205]];
const COLLAR = [[-0.21, 4.325], [0.05, 4.125], [0.20, 4.285], [0.225, 4.25], [0.07, 4.035], [-0.21, 4.195]];
const TUNIC_R = [[0.48, 4.05], [0.50, 3.00], [0.58, 2.45], [0.70, 2.02]], TUNIC_HEM = [[0.70, 2.02], [0.05, 1.95], [-0.63, 2.02]];
const TUNIC_L = [[-0.63, 2.02], [-0.56, 2.45], [-0.52, 3.00], [-0.52, 4.05]];
const ARM_N = { b: [[-0.60, 3.88], [-0.705, 3.21], [-0.80, 2.58]], w: [0.28, 0.27, 0.25] };
const ARM_F = { b: [[0.54, 3.88], [0.655, 3.21], [0.76, 2.58]], w: [0.28 * 0.93, 0.27 * 0.93, 0.25 * 0.93] };
const LEG_N = { b: [[-0.22, 2.20], [-0.22, 1.30], [-0.22, 0.45]], w: [0.36, 0.33, 0.30] };
const LEG_F = { b: [[0.22, 2.20], [0.22, 1.30], [0.22, 0.45]], w: [0.36, 0.33, 0.30] };
const BOOT_N = { tl: [-0.45, 0.55], tr: [0.00, 0.57], run: [[0.00, 0.53], [-0.01, 0.38], [0.012, 0.27], [0.08, 0.19], [0.14, 0.12], [0.15, 0.045], [0.10, 0.004]], sole: [-0.40, 0], heel: [[-0.40, 0], [-0.455, 0.015], [-0.47, 0.12], [-0.455, 0.51]] };
const BOOT_F = { tl: [0.03, 0.57], tr: [0.45, 0.55], run: [[0.45, 0.51], [0.44, 0.38], [0.455, 0.29], [0.54, 0.21], [0.665, 0.145], [0.735, 0.075], [0.70, 0.004]], sole: [0.07, 0], heel: [[0.07, 0], [0.025, 0.02], [0.012, 0.14], [0.03, 0.53]] };

// ---- small geometry -------------------------------------------------------------------------------------------------------------------
const f = (v) => Math.round(v * 10) / 10;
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

// ---- the figure ------------------------------------------------------------------------------------------------------------------------
export function drawResi({ view = "full", x = 0, y = 0, H = 222, id } = {}) {
  const full = view === "full";
  const ox = full ? x : x + 0.6 * H, oy = full ? y : y + 5.4 * H;
  const uid = id ?? `rs${view[0]}${Math.round(x)}_${Math.round(y)}`;
  let cn = 0; const cid = () => `${uid}c${cn++}`;
  const u = H / 100;
  const OW = Math.max(2.5, 5 + (H - 222) * 5 / 298) * (full ? 1 : 0.8), IW = OW * 0.7, FW = OW * 0.6, C = PAL.line;
  const m = (p) => [ox + p[0] * H, oy - p[1] * H];
  const hb = (p) => m([-0.6 + p[0] / 100, 5.4 - p[1] / 100]);
  const M = (pts) => pts.map(m), HB = (pts) => pts.map(hb);
  const stroke = (d, w, extra = "") => `<path d="${d}" fill="none" stroke="${C}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
  const fill = (d, col, extra = "") => `<path d="${d}" fill="${col}"${extra}/>`;
  // a part: fill, hard shadow shapes and "inside" marks clipped to its shape, then the outline; "over" marks after the outline
  const part = (d, col, { shades = [], tone, inside = "", over = "", w = OW } = {}) => {
    const k = cid();
    return `<clipPath id="${k}"><path d="${d}"/></clipPath>` + fill(d, col) +
      `<g clip-path="url(#${k})">${shades.map((s) => fill(s, tone)).join("")}${inside}</g>` + stroke(d, w) + over;
  };
  // several pieces drawn as one silhouette (outline only round the union, none between the pieces)
  const union = (ds, col, w = OW) => ds.map((d) => `<path d="${d}" fill="${C}" stroke="${C}" stroke-width="${f(2 * w)}" stroke-linejoin="round"/>`).join("") + ds.map((d) => fill(d, col)).join("");
  const o = [];

  // ---- floor shadow
  { const c = m([0.10, 0]); o.push(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(0.85 * H)}" ry="${f(0.11 * H)}" fill="${PAL.floor}"/>`); }

  // ---- arms
  const arm = (A, drawn) => {
    const b = A.b, wr = b[2], d2 = nrm(sub(b[2], b[1])), r2 = [-d2[1], d2[0]];
    const tEnd = (len(sub(b[2], b[1])) - 0.012) / len(sub(b[2], b[1])), e = lerp(b[1], b[2], tEnd), we = A.w[1] + (A.w[2] - A.w[1]) * tEnd;
    const pl = limbPoly([b[0], b[1], e], [A.w[0], A.w[1], we]);
    // hand (0.30 H long, relaxed): short wrist, one finger mass curling a little forward, small thumb lobe on the front edge. One skin silhouette.
    const HL = 0.30, org = add(wr, d2, -0.025);                    // starts under the sleeve cuff
    const loc = (v, t) => add(add(org, d2, t * (HL + 0.025)), r2, v + 0.03 * t * t);   // t 0..1 down the hand, curl toward the front (screen-right)
    const tube = poly(M([add(add(e, d2, -0.03), r2, -0.065), add(org, r2, -0.065), add(org, r2, 0.065), add(add(e, d2, -0.03), r2, 0.065)]));
    const half = [[0.065, 0], [0.085, 0.18], [0.10, 0.42], [0.095, 0.68], [0.065, 0.9], [0, 1]];
    const egg = smoothPath(M(half.map(([v, t]) => loc(v, t)).concat(half.slice(1, -1).reverse().map(([v, t]) => loc(-v, t)), [loc(-0.065, 0)])), true, 0.5);
    // thumb: a small lobe 0.11 x 0.07 rooted 0.07 below the wrist on the screen-right (front) edge, 20 deg off the palm, tip down
    const root = loc(0.088, 0.07 / (HL + 0.025) + 0.08), ang = 20 * Math.PI / 180, ax = nrm(add(d2, r2, Math.tan(ang)));
    const tc = add(root, ax, 0.05), tn = [-ax[1], ax[0]];
    const th = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; th.push(add(add(tc, ax, Math.cos(a) * 0.055), tn, Math.sin(a) * 0.036)); }
    drawn.push(union([tube, egg, poly(M(th))], PAL.skin, OW));
    // sleeve with the screen-right 30 % in shadow and a gold cuff line
    const cuffC = add(e, d2, -0.06);
    const cuff = poly(M([add(add(cuffC, d2, -0.015), r2, -0.4), add(add(cuffC, d2, 0.015), r2, -0.4), add(add(cuffC, d2, 0.015), r2, 0.4), add(add(cuffC, d2, -0.015), r2, 0.4)]));
    const sh = poly(M(pl.R.concat(pl.inner.slice().reverse())));
    drawn.push(part(roundPoly(M(pl.pts), [0.13 * H, 0.001, 0.012 * H, 0.012 * H, 0.001, 0.13 * H]), PAL.tunic, { shades: [sh], tone: PAL.tunicT, inside: fill(cuff, PAL.gold) }));
  };
  const farArm = [], nearArm = [];
  arm(ARM_F, farArm); arm(ARM_N, nearArm);
  o.push(...farArm);

  // ---- legs and boots
  const hem = sample(TUNIC_HEM, 20);
  // soft boot: flat top with small corners, shaft down to an instep curve, rounded toe, flat sole, slight heel bulge, cuff line + fold shadow
  const bootD = (B) => { const r = 0.04, [TL, TR] = [B.tl, B.tr];
    return "M" + P2(m([TL[0] + r, TL[1]])) + "L" + P2(m([TR[0] - r, TR[1]])) + "Q" + P2(m(TR)) + " " + P2(m([TR[0], TR[1] - r])) +
      openD(M(B.run), false) + "L" + P2(m(B.sole)) + openD(M(B.heel), false) + "Q" + P2(m(TL)) + " " + P2(m([TL[0] + r, TL[1]])) + "Z"; };
  const leg = (L, B, bootShade) => {
    const pl = limbPoly(L.b, L.w);
    const hemBand = poly(M(band([[0.9, 2.02], ...hem, [-0.9, 2.02]], 0, -0.10)));
    o.push(part(poly(M(pl.pts)), PAL.legs, { shades: [poly(M(pl.R.concat(pl.inner.slice().reverse()))), hemBand], tone: PAL.legsT }));
    const x0 = B.tl[0] - 0.06, x1 = B.tr[0] + 0.06, y0 = B.tl[1] - 0.09, y1 = B.tr[1] - 0.09;
    const cuffC = [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 - 0.012], [x1, y1]];
    const fold = poly(M(band(sample(cuffC, 10), 0, -0.03)));
    o.push(part(bootD(B), PAL.boot, { shades: [poly(M(bootShade)), fold], tone: PAL.bootT, inside: stroke(openD(M(cuffC)), IW) }));
  };
  leg(LEG_F, BOOT_F, [[0.315, 0.62], [0.5, 0.62], [0.5, 0.3], [0.44, 0.27], [0.315, 0.27]]);
  leg(LEG_N, BOOT_N, [[-0.135, 0.62], [0.02, 0.62], [0.02, 0.32], [-0.02, 0.27], [-0.135, 0.27]]);

  // ---- tunic (under the cape): gold hem band, shadow under each cape hem run and down the screen-right side, placket and buttons
  { const run = (pts) => sample(pts, 14);
    const dTun = "M" + P2(m(TUNIC_R[0])) + openD(M(TUNIC_R), false) + openD(M(TUNIC_HEM), false) + openD(M(TUNIC_L), false) + "Z";
    const trimBand = band([[0.95, 2.135], ...shift(hem, 0, 0.12), [-0.95, 2.135]], 0, -0.045), trimThin = band([[0.95, 2.20], ...shift(hem, 0, 0.19), [-0.95, 2.20]], 0, -0.02);
    const near = band(run(CAPE_NEAR), 0, -0.10), far = band(run(CAPE_FAR), 0, -0.10);
    const side = band(sample(TUNIC_R, 14), -0.12, 0);
    const btns = [[0.13, 3.70], [0.14, 3.40], [0.15, 3.10]].map((p) => { const c = m(p); return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(0.03 * H)}" fill="${PAL.gold}" stroke="${C}" stroke-width="${f(IW)}"/>`; }).join("");
    o.push(part(dTun, PAL.tunic, { shades: [poly(M(near)), poly(M(far)), poly(M(side))], tone: PAL.tunicT, inside: fill(poly(M(trimBand)), PAL.gold) + fill(poly(M(trimThin)), PAL.gold),
      over: stroke(poly(M([[0.09, 3.95], [0.15, 3.05]]), false), IW) + btns }));
  }
  o.push(...nearArm);

  // ---- neck, collar
  { const nd = poly(HB(NECK));
    const jaw = sample([[33, 82], [56, 96], [80, 100]], 14).filter((p) => p[0] > 36 && p[0] < 76);
    o.push(part(nd, PAL.skin, { shades: [poly(HB(band(jaw, 0, 6)))], tone: PAL.skinT }));
    const cd = roundPoly(M(COLLAR), 0.015 * H);
    o.push(part(cd, PAL.tunic, { over: "" }));
  }

  // ---- braids (geometry now, drawn after the cape)
  const braid = (B) => {
    const pts = B.pts, cs = sample(pts, 30), cum = [0]; for (let i = 1; i < cs.length; i++) cum.push(cum[i - 1] + len(sub(cs[i], cs[i - 1])));
    const L = cum[cum.length - 1];
    const at = (s) => { // centre point and downward tangent at arclength fraction s (s<0: straight extension above the top)
      if (s <= 0) { const t = B.extDir ? nrm(B.extDir) : nrm(sub(cs[1], cs[0])); return { p: add(cs[0], t, s * L), t }; }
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
    // round leaf/heart segments: a soft U-shaped lower edge per segment, a soft shadow band above it on the screen-right side
    const creases = [], shades = [], hwS = g.hw;
    const pt = (v, s) => { const q = g.at(Math.min(1, s)); return add(q.p, rN(q.t), v * hwS(Math.min(1, s))); };
    for (let k = 0; k < nn; k++) {
      const s0 = k / nn, p = 1 / nn, wob = k % 2 ? 0.06 : -0.06;
      const U = [[-0.97, s0 + 0.45 * p], [-0.72 + wob, s0 + 0.98 * p], [wob, s0 + 1.3 * p], [0.72 + wob, s0 + 0.98 * p], [0.97, s0 + 0.45 * p]];
      creases.push(openD(M(U.map(([v, s]) => pt(v, s)))));
      const R = [[0.06, s0 + 1.3 * p], [0.72, s0 + 0.98 * p], [1.1, s0 + 0.45 * p]];
      shades.push(poly(M(R.map(([v, s]) => pt(v, s)).concat(R.slice().reverse().map(([v, s]) => pt(v * 0.9 - 0.05, s - 0.5 * p))))));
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
    const tuft = part(tuftD, PAL.hair, { shades: [tuftSh], tone: PAL.hairT, over: stroke(openD(M([tl(0, 0.02), tl(0.004, 0.08), tl(0, 0.125)]), IW * 0 + IW), IW) });
    const tieP = [add(add(t.p, t.t, 0.0), r, -(bp.hw1 + 0.006)), add(add(t.p, t.t, 0.0), r, bp.hw1 + 0.006), add(add(t.p, t.t, 0.05), r, bp.hw1 + 0.006), add(add(t.p, t.t, 0.05), r, -(bp.hw1 + 0.006))];
    const tie = part(roundPoly(M(tieP), 0.012 * H), PAL.tie, {});
    const body = part(bp.d, PAL.hair, { shades: bp.shades, tone: PAL.hairT, inside: bp.creases.map((c) => stroke(c, IW)).join("") });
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
    const collarCres = band(sample([[0.22, 4.26], [0.07, 4.14], [-0.20, 4.25]], 10), 0, -0.06);
    const sh = [poly(M(strip)), poly(M(collarCres))];
    // braid silhouettes shifted [+0.04,-0.03] fall on the cape in shadow
    const fold = (a, b, out) => { const c = lerp(a, b, 0.5); return stroke(`M${P2(m(a))}Q${P2(m([c[0] + out, c[1]]))} ${P2(m(b))}`, IW); };
    o.push(part(dCape, PAL.cape, { shades: sh, tone: PAL.capeT, inside: `<g transform="translate(${f(0.04 * H)},${f(0.03 * H)})">${fill(braidPoly(BRAID_N), PAL.capeT)}${fill(braidPoly(BRAID_F), PAL.capeT)}</g>${stitch}`,
      over: fold([-0.50, 3.95], [-0.64, 3.38], -0.03) + fold([0.42, 3.95], [0.56, 3.42], 0.03) }));
  }
  function braidPoly(B) { return braidParts(B).d; }
  o.push(bF.tuft, bF.body, bF.tie, bN.tuft, bN.body, bN.tie);

  // ---- hair, skin, face, ear (head box)
  { const dHead = smoothPath(HB(HEAD), true, 0.5), hs = segs(HEAD, true);
    const sgd = (a, b) => hs.slice(a, b).map((s) => cub(s.map(hb))).join("");
    const dSkin = "M" + P2(hb(HEAD[2])) + sgd(2, 8) + "L" + P2(hb(HAIRLINE[0])) + openD(HB(HAIRLINE), false) + openD(HB(HAIRLINE2), false) + "Z";
    const cres = (pts, depth, flip = 1) => { const s = sample(pts, 12), n = s.length, ctr = [52, 50]; const out = s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], t = nrm(sub(b, a)); let nv = [-t[1], t[0]]; if (nv[0] * (ctr[0] - p[0]) + nv[1] * (ctr[1] - p[1]) < 0) nv = [-nv[0], -nv[1]]; return add(p, nv, depth * Math.sin(Math.PI * i / (n - 1))); }); return poly(HB(s.concat(out.reverse()))); };
    const kh = cid();
    o.push(`<clipPath id="${kh}"><path d="${dHead}"/></clipPath>` + fill(dHead, PAL.hair) +
      `<g clip-path="url(#${kh})">${fill(cres(HAIRSHADE, 7), PAL.hairT)}${fill(cres(SHEEN, 5), PAL.sheen)}${stroke(openD(HB(FLOW)), IW)}${stroke(poly(HB(PART), false), IW)}</g>`);
    o.push(fill(dSkin, PAL.skin));
    const ks = cid();
    const hairlineD = openD(HB(HAIRLINE)) + openD(HB(HAIRLINE2), false);
    const foreStrip = poly(HB(band(sample(HAIRLINE.concat(HAIRLINE2.slice(1)), 10), 0, 2.5)));
    o.push(`<clipPath id="${ks}"><path d="${dSkin}"/></clipPath><g clip-path="url(#${ks})">${fill(foreStrip, PAL.skinT)}` +
      `<g opacity="0.45">${[[52, 63, 10, 7.5], [100, 60, 4, 6]].map(([cx, cy, rx, ry]) => { const c = hb([cx, cy]); return `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx * u)}" ry="${f(ry * u)}" fill="${PAL.blush}"/>`; }).join("")}</g>` +
      FRECKLES.map((p) => { const c = hb(p); return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(Math.max(0.6 * u, 1.5))}" fill="${PAL.freckle}"/>`; }).join("") + `</g>`);
    o.push(stroke(dHead, OW), stroke(hairlineD, IW));
    // eyes
    const ell = (c, rx, ry, rot = 0, n = 28) => { const co = Math.cos(rot * Math.PI / 180), si = Math.sin(rot * Math.PI / 180); const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; out.push([c[0] + ex * co - ey * si, c[1] + ex * si + ey * co]); } return out; };
    // eyes (sheet look): almond with a visible white, a large dark-brown iris (about 60-80 % of the eye height) with a darker pupil, looking up toward
    // screen-right, one small highlight upper-left in the iris, thick upper lid with a lash flick past the outer corner, thin lower lid hint.
    // Local eye coords are in u, x to screen-right; the whole eye is tilted so its right end is higher.
    const eyeAt = (k, E) => {
      const near = k === "near", G = 1.22, sx = (near ? 1 : 0.68) * G, tilt = (near ? -12 : -10) * Math.PI / 180, co = Math.cos(tilt), si = Math.sin(tilt);
      const T = ([px, py]) => { const a = px * sx, b = py * G; return hb([E.c[0] + a * co - b * si, E.c[1] + a * si + b * co]); };
      const upper = [[-8.5, 0.8], [-5, -3.4], [0, -5.4], [5, -4.5], [8.5, -1.2]], lower = [[8.5, -1.2], [6.5, 2.4], [1.5, 4.9], [-4, 4.4], [-8.5, 0.8]];
      const almond = smoothPath(upper.concat(lower.slice(1, -1)).map(T), true, 0.5);
      const kc = cid(), ir = near ? { c: [3.4, -0.3], rx: 3.7, ry: 4.9 } : { c: [3.6, -0.4], rx: 3.9, ry: 4.7 };
      const ellT = (c, rx, ry) => { const q = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; q.push(T([c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry])); } return poly(q); };
      const hl = T([ir.c[0] - 1.3, ir.c[1] - 2.3]);
      let o2 = `<clipPath id="${kc}"><path d="${almond}"/></clipPath>` + fill(almond, PAL.hi) +
        `<g clip-path="url(#${kc})">${fill(ellT(ir.c, ir.rx, ir.ry), "#4b2a27")}${fill(ellT([ir.c[0] + 0.5, ir.c[1] - 0.2], ir.rx * 0.58, ir.ry * 0.7), PAL.eye)}</g>` +
        `<circle cx="${f(hl[0])}" cy="${f(hl[1])}" r="${f(0.95 * u)}" fill="${PAL.hi}"/>`;
      // upper lid: starts with a thin ear-side tail on the near eye, thick over the top, flick past the outer corner
      const lid = upper.slice(); lid.push([10.6, -3.2]); if (near) lid.unshift([-10.2, 2.2]);
      o2 += stroke(openD(lid.map(T)), FW * 1.5) + stroke(openD([[-5.5, 3.6], [-1, 4.9], [4, 3.6], [7.5, 0.6]].map(T)), FW * 0.45);
      return o2;
    };
    for (const [k, E] of Object.entries(EYES)) o.push(eyeAt(k, E));
    // brows: filled tapered arcs
    const brow = (pts, t) => { const s = sample(pts, 12), n = s.length, up = [], dn = []; s.forEach((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], tt = nrm(sub(b, a)), nv = [-tt[1], tt[0]], w = t / 2 * Math.sin(Math.PI * i / (n - 1)); up.push(add(p, nv, w)); dn.push(add(p, nv, -w)); }); return poly(HB(up.concat(dn.reverse()))); };
    o.push(fill(brow(BROW_N, 3.4), PAL.hairT), fill(brow(BROW_F, 2.8), PAL.hairT));
    // nose, mouth
    o.push(stroke(`M${P2(hb([84.5, 56]))}Q${P2(hb([86.5, 59.5]))} ${P2(hb([90.5, 61.2]))}C${P2(hb([93.6, 62.6]))} ${P2(hb([92.6, 65.4]))} ${P2(hb([89.5, 64.4]))}Q${P2(hb([87.5, 63.8]))} ${P2(hb([86, 63.8]))}`, FW * 1.3));
    o.push(stroke(openD(HB(MOUTH)), FW), stroke(`M${P2(hb([74, 77]))}Q${P2(hb([72.5, 77]))} ${P2(hb([71.6, 74.6]))}`, FW));
    // ear
    const rotp = (p, a) => { const co = Math.cos(a * Math.PI / 180), si = Math.sin(a * Math.PI / 180); return [EAR.c[0] + p[0] * co - p[1] * si, EAR.c[1] + p[0] * si + p[1] * co]; };
    o.push(part(poly(HB(ell(EAR.c, EAR.rx, EAR.ry, EAR.rot))), PAL.skin, { w: OW }));
    o.push(stroke(`M${P2(hb(rotp([0.5, -4.2], EAR.rot)))}C${P2(hb(rotp([-3.8, -2.8], EAR.rot)))} ${P2(hb(rotp([-3.8, 2.8], EAR.rot)))} ${P2(hb(rotp([0.5, 4.2], EAR.rot)))}`, IW));
  }

  // ---- brooch
  { const c = m([0.07, 4.04]);
    o.push(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(0.09 * H)}" fill="${PAL.gold}" stroke="${C}" stroke-width="${f(IW)}"/>` +
      `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(0.055 * H)}" fill="none" stroke="${PAL.ring}" stroke-width="${f(0.02 * H)}"/>`);
  }
  return `<g id="${uid}">${o.join("")}</g>`;
}

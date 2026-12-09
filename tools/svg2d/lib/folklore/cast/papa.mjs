// Papa, the folklore broad adult, in the cel look of his model sheet (specs: base-folklore/PAPA-SPEC.md on BASES-SPEC.md broad preset, 9 Dec 2026).
//   import { drawPapa } from "./folklore/cast/papa.mjs";
//   drawPapa({ view: "full", x: floorX, y: floorY, H })      -> SVG group string, 3/4 to screen-right; x = X 0 (between the feet), y = the soles
//   drawPapa({ view: "head", x: boxLeft, y: boxTop, H })     -> the SAME figure placed by the 100 x 100 u head box (box top-left); his beard hangs
//                                                              to y = 126 u below the box and the hair cloud sits 8 u left of it; crop it yourself
//   Options: id (one prefix per figure on a page; pass it if two Papa share a page).
// H = height of the bald head box, crown to chin, in px (u = H/100). His stature follows HIS sheet, not the 5.0 of the bases sheet: crown to sole
// 6.1 H. Deterministic. Flat fills, PAL has one hard shadow tone per material. Producer calls: SKIN hands (no gloves), SOLID gold binding (narrow
// 0.07 H on the V, the front line and the hem), and the sheet's FOUR small buttons kept (his three-quarter view clearly shows them).
// Line: outline 0.018 H (Resi v11), face contour body-bold, nose wing / mouth / brows soft. Head rotated 5 degrees up about the neck top.
// Data below is in SHEET PIXELS of the three-quarter figure (crop of sheets/papa-sheet.png, 3x: X 0 = px 325, floor = py 1115, 1 H = 178 px) and is
// converted to figure coords [X right, Y up from the floor, in H] by SP(). Head-box coords (x,y) are in u (y down).

export const PAL = {
  skin: "#fcb27c", skinT: "#ea9460", blush: "#f07f55", eyeW: "#f8d9b8", eye: "#311a1f",
  hair: "#a24c2e", hairT: "#7a3522", beard: "#a8998b", beardT: "#86776b", root: "#8d573d", tip: "#c4b7a8",
  jacket: "#636a2f", jacketT: "#4a5024", cream: "#eed9b0", creamT: "#d3b88a", pants: "#6b4429", pantsT: "#51321e",
  boot: "#573323", bootT: "#402418", gold: "#eaa23a", line: "#402824", floor: "#e3b896",
};
const S = 6.1, HX0 = -0.5, TILT = -5;
const SP = (a) => a.map(([x, y]) => [(x - 325) / 178, (1115 - y) / 178]);

// head box (u, y down): bald dome, brow ridge (98,34) 2 u proud. The nose (a filled egg) breaks the contour at x = 102.
const HEAD = [[48, 0], [78, 5], [93, 20], [97, 34], [97.5, 50], [96, 66], [91, 84], [78, 97], [58, 98], [38, 88], [22, 82], [6, 64], [2, 42], [16, 14]];
const EYES = { near: { c: [68, 46], w: 11, tilt: 0, ox: 2.25, oy: 3.25, dx: 2 }, far: { c: [91, 44], w: 8, tilt: -3, ox: 2, oy: 3, dx: 1.6 } };
const BROW_N = [[55, 39], [66, 35.8], [78, 36.3]], BROW_F = [[86, 36.5], [91, 36], [97, 37.5]];
const CLOUD_OUT = [[38, 6], [22, 2], [4, 14], [-6, 38], [-4, 62], [8, 80], [24, 84]], CLOUD_IN = [[24, 84], [26, 64], [34, 44], [44, 38], [44, 22], [38, 6]];
const CURLS = [[[12, 28], [6, 31], [7, 37], [13, 38.5]], [[10, 54], [4, 57], [5, 63], [11, 64.5]]];
const EAR = { c: [30, 60], rx: 9.2, ry: 12.65, rot: 12 };
const BEARD = [[42, 42], [48, 60], [62, 69], [78, 72], [95, 68], [102, 78], [99, 100], [84, 122], [68, 126], [50, 118], [38, 100], [32, 78], [41, 72]];
const ROOT = [[40, 38], [48, 60], [44, 74], [36, 88], [34, 112], [20, 112], [20, 38]];
const MOUTH = [[82, 82], [87, 85], [93, 82]];


// body (sheet px)
const TORSO = [[262, 212], [405, 225], [430, 262], [470, 292], [486, 380], [488, 480], [484, 604], [240, 606], [246, 500], [255, 420], [250, 330], [235, 262]];
const SLEEVE_N = [[258, 214], [225, 234], [180, 270], [150, 305], [132, 370], [127, 470], [135, 540], [143, 580], [238, 580], [244, 520], [252, 430], [262, 340], [262, 260]];
const SLEEVE_F = [[440, 262], [490, 298], [514, 390], [526, 480], [524, 580], [486, 580], [484, 470], [480, 360]];
const CUFF_N = [[143, 579], [238, 579], [238, 618], [145, 618]], CUFF_F = [[486, 579], [524, 579], [525, 618], [487, 618]];
const HAND_N = { top: [207, 606], hl: 0.65, hw: 0.28 }, HAND_F = { top: [504, 606], hl: 0.64, hw: 0.15 };
const V_L = [[266, 208], [395, 363]], V_R = [[405, 226], [395, 363]], FRONT = [[395, 363], [397, 606]];
const FAR_EDGE = [[430, 262], [470, 292], [486, 380], [488, 480], [484, 604]];
const BTN = [[414, 388], [416, 443], [418, 498], [418, 553]];
const LEG_N = [[235, 603], [205, 740], [203, 992], [318, 993], [333, 920], [398, 610]];
const LEG_F = [[300, 603], [484, 603], [483, 660], [465, 800], [450, 921], [450, 993], [333, 993], [333, 900]];
const BOOT_N = [[205, 975], [312, 975], [314, 1060], [334, 1082], [338, 1100], [332, 1114], [214, 1114], [205, 1100]];
const BOOT_F = [[345, 975], [437, 975], [440, 1060], [498, 1080], [524, 1094], [523, 1111], [352, 1114], [345, 1100]];
const BOOT_R = [4, 4, 6, 12, 8, 4, 4, 4];

// ---- shared kit (the same block sits in mama.mjs and papa.mjs; a later step moves it into one module) --------------------------------------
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
// Catmull-Rom segments, the same maths as look.smoothPath (ten 0.5)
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
// tapered filled stroke: width wmax in the middle, 0 at both ends
function taper(pts, wmax, per = 10, pw = 0.8) {
  const s = sample(pts, per), n = s.length, up = [], dn = [];
  s.forEach((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], t = nrm(sub(b, a)), nv = [-t[1], t[0]], w = wmax / 2 * Math.sin(Math.PI * i / (n - 1)) ** pw; up.push(add(p, nv, w)); dn.push(add(p, nv, -w)); });
  return up.concat(dn.reverse());
}
// variable-width ribbon along a sampled polyline (px): wf(t) = full width at t in 0..1; returns a closed point list
function ribbon(s, wf) {
  const n = s.length, up = [], dn = [];
  s.forEach((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], t = nrm(sub(b, a)), nv = [-t[1], t[0]], w = wf(i / (n - 1)) / 2; up.push(add(p, nv, w)); dn.push(add(p, nv, -w)); });
  return up.concat(dn.reverse());
}
// straight tapered limb through 3 joints (one polygon, mitre at the middle joint)
function limbPoly(b, w) {
  const d1 = nrm(sub(b[1], b[0])), d2 = nrm(sub(b[2], b[1])), r1 = [-d1[1], d1[0]], r2 = [-d2[1], d2[0]];
  const rm = nrm(add(r1, r2)), k = 1 / (rm[0] * r1[0] + rm[1] * r1[1]);
  const R = [add(b[0], r1, w[0] / 2), add(b[1], rm, w[1] / 2 * k), add(b[2], r2, w[2] / 2)];
  const L = [add(b[0], r1, -w[0] / 2), add(b[1], rm, -w[1] / 2 * k), add(b[2], r2, -w[2] / 2)];
  return { L, R, pts: L.concat(R.slice().reverse()) };
}
// the line system (Resi v11): outline 0.018 H tinted 0.9 toward the line colour, inner 0.0052 H, a faint 1.35 w pass under a solid one.
// Face: the CONTOUR is body-bold (0.95 OW, skin tone mixed 0.85, a little thinner where it meets hair or beard); nose, mouth, brows and
// inner lines stay soft (tintF mixes 0.45, thinner, ~0.85 opacity).
function makeKit(H, PAL, uid) {
  let cn = 0; const cid = () => `${uid}c${cn++}`;
  const OW = Math.max(1.6, 0.018 * H), IW = Math.max(0.8, 0.0052 * H), C = PAL.line;
  const tint = (col) => (col && col[0] === "#" && col.length === 7 ? mixHex(col, C, 0.9) : C);
  const tintF = (col) => (col && col[0] === "#" && col.length === 7 ? mixHex(col, C, 0.45) : C);
  const stroke = (d, w, extra = "", col = C, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w * 1.35)}" stroke-opacity="${f(0.35 * op * 100) / 100}" stroke-linecap="round" stroke-linejoin="round"${extra}/>` +
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
  const fill = (d, col, extra = "") => `<path d="${d}" fill="${col}"${extra}/>`;
  // a soft variable-width contour: ribbon polygons, faint wide pass + solid pass (no double dark spots where it thins)
  const soft = (pts, wf, col, op = 1) => fill(poly(ribbon(pts, (t) => wf(t) * 1.35)), col, ` fill-opacity="${f(op * 35) / 100}"`) + fill(poly(ribbon(pts, wf)), col, ` fill-opacity="${op}"`);
  const part = (d, col, { shades = [], tone, inside = "", over = "", w = OW, tn = tint } = {}) => {
    const k = cid();
    return `<clipPath id="${k}"><path d="${d}"/></clipPath>` + fill(d, col) +
      `<g clip-path="url(#${k})">${shades.map((s) => fill(s, tone)).join("")}${inside}</g>` + stroke(d, w, "", tn(tone ?? col)) + over;
  };
  const clip = (d, inner) => { const k = cid(); return `<clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">${inner}</g>`; };
  const union = (ds, col, w = OW) => ds.map((d) => `<path d="${d}" fill="${tint(col)}" stroke="${tint(col)}" stroke-width="${f(2 * w)}" stroke-opacity="0.9" stroke-linejoin="round"/>`).join("") + ds.map((d) => fill(d, col)).join("");
  return { cid, OW, IW, C, tint, tintF, stroke, fill, soft, part, clip, union };
}
// eye (sheet look): a thick tapered upper-lid arch with a dark oval hanging from it, a warm crescent left and below, no lower lid.
// E = { c: [x,y] centre in u, w: lid width u, tilt: deg, ox, oy: oval half axes u, dx: oval offset right u }; hf maps head-box u to px.
function eyeSvg(K, PAL, hf, E) {
  const sx = E.w / 17, sy = Math.pow(sx, 0.6), tilt = (E.tilt || 0) * Math.PI / 180, co = Math.cos(tilt), si = Math.sin(tilt);
  const T = ([px, py]) => [E.c[0] + px * sx * co - py * sy * si, E.c[1] + px * sx * si + py * sy * co];
  const arch = [[-8.5, 4.5], [-5, -1.3], [0, -4.6], [5, -5.0], [8.5, -2.0]], bottom = [[8.5, -2.0], [6.5, 3.2], [3, 6.6], [-3, 6.6], [-8.5, 4.5]];
  const top = sample(arch.map(T), 12), ap = top.concat(sample(bottom.map(T), 12).slice(1)), n = top.length;
  const inner = top.map((p, i) => { const a = top[Math.max(0, i - 1)], b = top[Math.min(n - 1, i + 1)], t = nrm(sub(b, a)); return add(p, [-t[1], t[0]], 1.8 * sy * Math.sin(Math.PI * i / (n - 1)) ** 0.8); });
  const oc = T([(E.dx ?? 3) / sx, 0.2]), oval = []; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; oval.push([oc[0] + Math.cos(a) * E.ox, oc[1] + Math.sin(a) * E.oy]); }
  return K.clip(poly(ap.map(hf)), K.fill(poly(ap.map(hf)), PAL.eyeW) + K.fill(poly(oval.map(hf)), PAL.eye)) + K.fill(poly(top.concat(inner.reverse()).map(hf)), K.C);
}

// the sheet's relaxed hand: BACK of the hand toward the camera, fingers curled under (scalloped finger edge, two finger lines), thumb lobe on the
// screen-right side, wrist tube starting under the cuff. loc([v,s]): v across (-1..1 = half width, +X screen-right), s along (0 wrist .. 1 finger tips) -> px.
function handShape(loc) {
  const sil = [[-0.82, -0.12], [-0.95, 0.2], [-1, 0.5], [-0.95, 0.8], [-0.78, 0.95], [-0.58, 1.0], [-0.4, 0.94], [-0.2, 1.0], [0.0, 0.93], [0.2, 0.98], [0.42, 0.9], [0.62, 0.8], [0.9, 0.68], [1.15, 0.5], [1.22, 0.3], [1.1, 0.1], [0.88, -0.12]].map(loc);
  return { d: "M" + P2(sil[0]) + segs(sil, true).map(cub).join("") + "Z", lines: [[[-0.4, 0.93], [-0.32, 0.68]], [[0.02, 0.92], [0.08, 0.66]]].map((l) => openD(l.map(loc))) };
}

// ---- the figure ------------------------------------------------------------------------------------------------------------------------
export function drawPapa({ view = "full", x = 0, y = 0, H = 150, id } = {}) {
  const full = view === "full";
  const ox = full ? x : x - HX0 * H, oy = full ? y : y + S * H;
  const uid = id ?? `pa${view[0]}${Math.round(x)}_${Math.round(y)}`;
  const u = H / 100, K = makeKit(H, PAL, uid), { OW, IW, C, tint, tintF, stroke, fill, soft, part, clip } = K;
  const m = (p) => [ox + p[0] * H, oy - p[1] * H];
  const hb = (p) => m([HX0 + p[0] / 100, S - p[1] / 100]);
  const M = (pts) => pts.map(m), HB = (pts) => pts.map(hb), Mp = (a) => M(SP(a));
  const smoothD = (pts) => "M" + P2(pts[0]) + segs(pts, true).map(cub).join("") + "Z";
  const o = [];
  const [rcx, rcy] = hb([52, 95]);
  const rot = (s) => `<g transform="rotate(${TILT} ${f(rcx)} ${f(rcy)})">${s}</g>`;
  const shirtD = poly(Mp([V_L[0], V_R[0], V_L[1]]));
  const torsoD = smoothD(Mp(TORSO));

  { const c = m([0.1, 0]); o.push(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(1.0 * H)}" ry="${f(0.12 * H)}" fill="${PAL.floor}"/>`); }
  // skin hand: mitten from the wrist, one thumb crease on the screen-right side
  const hand = (Hd) => {
    const t = SP([Hd.top])[0], hs = handShape(([v, s]) => m([t[0] + v * Hd.hw, t[1] - s * Hd.hl]));
    return part(hs.d, PAL.skin, { tone: PAL.skinT, over: hs.lines.map((l) => stroke(l, IW, "", tintF(PAL.skinT))).join("") });
  };
  const cuff = (pts) => part(roundPoly(Mp(pts), 0.01 * H), PAL.cream, { tone: PAL.creamT, w: OW * 0.85 });

  // ---- far arm: hand, sleeve (all shadow tone), cream cuff
  o.push(hand(HAND_F));
  o.push(part(smoothD(Mp(SLEEVE_F)), PAL.jacketT, { tone: PAL.jacketT }));
  o.push(cuff(CUFF_F));

  // ---- boots, then trousers over them
  const bootD = (B) => roundPoly(Mp(B), BOOT_R.map((r) => r / 178 * H));
  const sole = (x0, x1) => poly(Mp([[x0, 1100], [x1, 1100], [x1, 1125], [x0, 1125]]));
  const ankle = (pts) => stroke(openD(Mp(pts)), IW, "", tint(PAL.bootT), 0.9);
  o.push(part(bootD(BOOT_F), PAL.boot, { shades: [sole(340, 530)], tone: PAL.bootT, inside: ankle([[350, 1050], [395, 1040], [437, 1052]]) }));
  o.push(part(bootD(BOOT_N), PAL.boot, { shades: [sole(200, 345)], tone: PAL.bootT, inside: ankle([[210, 1050], [255, 1040], [312, 1052]]) }));
  // trousers: flat colour, only the cardigan hem's shadow under it (0.10 H) and the near leg's inner line
  const hemShadow = poly(Mp([[200, 600], [500, 600], [500, 600 + 0.10 * 178 * 3 / 3], [200, 600 + 0.10 * 178 * 3 / 3]]).map((p) => p));
  o.push(part(roundPoly(Mp(LEG_F), 0.02 * H), PAL.pants, { shades: [hemShadow], tone: PAL.pantsT }));
  o.push(part(roundPoly(Mp(LEG_N), 0.02 * H), PAL.pants, { shades: [hemShadow], tone: PAL.pantsT }));

  // ---- cardigan: ONE far-side shade strip (0.22 H at the shoulder to 0.14 H at the hem), solid gold binding 0.07 H, cream V, four buttons
  { const far = SP(FAR_EDGE), sa = sample(far, 12), n = sa.length;
    const strip = poly(M(sa.map((p, i) => p).concat(sa.map((p, i) => [p[0] - (0.22 - 0.08 * i / (n - 1)), p[1]]).reverse())));
    const BW = 0.07, gl = (a, w = BW) => `<path d="${poly(Mp(a), false)}" fill="none" stroke="${PAL.gold}" stroke-width="${f(w * H)}" stroke-linecap="butt"/>`;
    const hemBand = poly(Mp([[236, 609 - 12.5], [492, 609 - 12.5], [492, 612], [236, 612]]));
    o.push(part(torsoD, PAL.jacket, { shades: [strip], tone: PAL.jacketT, inside: gl(V_L, 2 * BW) + gl(V_R, 2 * BW) + gl(FRONT) + fill(hemBand, PAL.gold) }));
    // shadow of the beard on the cardigan, then the cream shirt in the V with its two collar points, then the shirt's beard shadow
    const bd = "M" + P2(hb(BEARD[0])) + segs(HB(BEARD), true).map(cub).join("") + "Z";
    o.push(clip(torsoD, rot(`<g transform="translate(${f(0.04 * H)},${f(0.04 * H)})">${fill(bd, PAL.jacketT)}</g>`)));
    const flapL = poly(Mp([[268, 205], [304, 216], [326, 262], [292, 252]])), flapR = poly(Mp([[404, 226], [388, 232], [394, 276], [426, 262]]));
    o.push(part(shirtD, PAL.cream, { tone: PAL.creamT, w: IW, inside: `<g transform="translate(${f(0.04 * H)},${f(0.04 * H)})"></g>` }));
    o.push(clip(shirtD, rot(`<g transform="translate(${f(0.04 * H)},${f(0.04 * H)})">${fill(bd, PAL.creamT)}</g>`)));
    o.push(part(flapL, PAL.cream, { tone: PAL.creamT, w: OW * 0.7 }), part(flapR, PAL.cream, { tone: PAL.creamT, w: OW * 0.7 }));
    o.push(stroke(poly(Mp(FRONT), false), IW, "", tint(PAL.jacketT)));
    o.push(BTN.map((p) => { const c = m(SP([p])[0]); return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(0.05 * H)}" fill="${PAL.gold}" stroke="${tint(PAL.gold)}" stroke-width="${f(IW)}"/>`; }).join(""));
  }

  // ---- near arm: hand, sleeve, cuff
  o.push(hand(HAND_N));
  o.push(part(smoothD(Mp(SLEEVE_N)), PAL.jacket, { tone: PAL.jacketT }));
  o.push(cuff(CUFF_N));

  // ---- head: dome, hair cloud, ear, face, beard, moustache, nose
  { const hs = segs(HEAD, true), dHead = "M" + P2(hb(HEAD[0])) + hs.map((s) => cub(s.map(hb))).join("") + "Z";
    const h = [], ell = (c, rx, ry, rotd = 0, n = 40) => { const co = Math.cos(rotd * Math.PI / 180), si = Math.sin(rotd * Math.PI / 180), out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; out.push([c[0] + ex * co - ey * si, c[1] + ex * si + ey * co]); } return out; };
    // dome + face skin, blush at 35 %, contour (body-bold, thinner where it meets the hair and the beard)
    const bl = (cx, cy, rx, ry) => { const c = hb([cx, cy]); return `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx * u)}" ry="${f(ry * u)}" fill="${PAL.blush}"/>`; };
    h.push(clip(dHead, fill(dHead, PAL.skin) + `<g opacity="0.35">${bl(60, 60, 8.5, 5.5)}</g>`));
    { const per = 14, sc = sample(HEAD, per, true), run = sc.slice(13 * per + 8).concat(sc.slice(0, 5 * per + 1)).map(hb);
      h.push(soft(run, (t) => OW * 0.95 * (0.5 + 0.5 * Math.min(1, t / 0.12, (1 - t) / 0.12)), mixHex(PAL.skinT, C, 0.85))); }
    // hair cloud: four round lobes (notches 3 u deep), the receding hairline inside; no hair on top or in front of x = 44
    { const so = sample(CLOUD_OUT, 14), cum = [0]; for (let i = 1; i < so.length; i++) cum.push(cum[i - 1] + len(sub(so[i], so[i - 1])));
      const at = (q) => { const a = q * cum[cum.length - 1]; let i = 1; while (i < cum.length - 1 && cum[i] < a) i++; return lerp(so[i - 1], so[i], (a - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)); };
      const ctr = [50, 50], B = [0, 0.25, 0.5, 0.75, 1].map((q, i) => { const p = at(q); return i === 0 || i === 4 ? p : add(p, nrm(sub(ctr, p)), 3); });
      let d = "M" + P2(hb(B[0]));
      for (let i = 0; i < 4; i++) { const mid = lerp(B[i], B[i + 1], 0.5), c2 = add(mid, nrm(sub(mid, ctr)), 15); d += "Q" + P2(hb(c2)) + " " + P2(hb(B[i + 1])); }
      d += openD(HB(CLOUD_IN), false) + "Z";
      const low = sample([[-6, 52], [-4, 62], [8, 80], [24, 84]], 8), shade = poly(HB(band(low, 6, -3)));
      h.push(part(d, PAL.hair, { shades: [shade], tone: PAL.hairT, inside: CURLS.map((c) => stroke(openD(HB(c)), IW, "", tint(PAL.hairT))).join("") }));
    }
    // ear: the base lobe x 1.15, open into the cheek, one short inner curl
    { const eo = ell(EAR.c, EAR.rx, EAR.ry, EAR.rot, 40);
      h.push(fill(poly(HB(eo)), PAL.skin));
      const arc = [], co = Math.cos(EAR.rot * Math.PI / 180), si = Math.sin(EAR.rot * Math.PI / 180);
      for (let a = -75; a >= -285; a -= 7) { const r2 = a * Math.PI / 180, ex = Math.cos(r2) * EAR.rx, ey = Math.sin(r2) * EAR.ry; arc.push([EAR.c[0] + ex * co - ey * si, EAR.c[1] + ex * si + ey * co]); }
      h.push(stroke(poly(HB(arc), false), OW * 0.8, "", mixHex(PAL.skinT, C, 0.85)));
      const rp = (p) => [EAR.c[0] + p[0] * co - p[1] * si, EAR.c[1] + p[0] * si + p[1] * co];
      h.push(stroke(openD(HB([[2, -5.5], [-3.2, -2.6], [-4, 1.6]].map(rp))), IW, "", mixHex(PAL.skinT, C, 0.45), 0.9));
    }
    // eyes: small, nothing under them; brows: broad filled slabs with round ends
    for (const E of Object.values(EYES)) h.push(eyeSvg(K, PAL, hb, E));
    const slab = (pts, w0, w1) => { const s = sample(pts, 12), rb = ribbon(HB(s), (t) => (w0 + (w1 - w0) * t) * u), a = hb(s[0]), b = hb(s[s.length - 1]);
      return fill(poly(rb), PAL.hairT, '') + `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${f(w0 / 2 * u)}" fill="${PAL.hairT}"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(w1 / 2 * u)}" fill="${PAL.hairT}"/>`; };
    h.push(clip(dHead, slab(BROW_N, 5, 7) + slab(BROW_F, 6, 6)));
    // beard: ONE outlined silhouette; colour shapes (hard edges, no line): body, root, tip crescent, shade under the moustache
    { const bd = "M" + P2(hb(BEARD[0])) + segs(HB(BEARD), true).map(cub).join("") + "Z";
      const bot = sample([[50, 118], [68, 126], [84, 122], [99, 100]], 10), nb = bot.length;
      const crescent = poly(HB(bot.concat(bot.map((p, i) => [p[0], p[1] - (3 + 7 * Math.sin(Math.PI * i / (nb - 1)))]).reverse())));
      const rootD = poly(HB(ROOT)), under = poly(HB(band(sample([[62, 82], [72, 85], [82, 84], [90, 80]], 8), 0, 5)));
      h.push(part(bd, PAL.beard, { tone: PAL.beardT, inside: fill(rootD, PAL.root) + fill(crescent, PAL.tip) + fill(under, PAL.beardT), w: OW * 0.9 }));
    }
    h.push(fill(poly(HB(taper(MOUTH, 1.3, 12, 0.6))), C, ' fill-opacity="0.85"'));
    // moustache: the only separate piece, tip tone, outlined: near wing a leaf to a tip turned up, far wing short, past the beard
    { const q = (a0, c1, e1, c2) => "M" + P2(hb(a0)) + "Q" + P2(hb(c1)) + " " + P2(hb(e1)) + "Q" + P2(hb(c2)) + " " + P2(hb(a0)) + "Z";
      h.push(part(q([89, 69.5], [100, 62.5], [104, 77], [96, 81]), PAL.tip, { tone: PAL.beardT, w: OW * 0.8 }));
      h.push(part(q([89, 70], [71, 60], [58, 75.5], [70, 87]), PAL.tip, { tone: PAL.beardT, w: OW * 0.8, shades: [poly(HB(band(sample([[60, 78], [68, 82], [78, 82], [89, 76]], 8), 0, 4)))] })); }
    // nose: a filled skin egg 19 x 17 u at (92,59), tipped 15 degrees; silhouette line from the bridge round the tip, a soft near wing, none on its upper-left
    { const rr = 15 * Math.PI / 180, co = Math.cos(rr), si = Math.sin(rr), c = [92, 59];
      const eg = [[0, -1], [0.7, -0.72], [1, 0], [0.82, 0.72], [0, 1], [-0.78, 0.7], [-1, 0], [-0.7, -0.7]].map(([a, b]) => { const X = a * 9.5, Y = b * 8.5; return [c[0] + X * co - Y * si, c[1] + X * si + Y * co]; });
      const egD = smoothD(HB(eg));
      h.push(clip(egD, fill(egD, PAL.skin) + `<g opacity="0.35">${bl(97, 64, 7, 5)}</g>`));
      const sil = [[97, 49], [101, 54.5], [101.8, 61], [97.5, 66.5], [90, 67.5]];
      h.push(soft(sample(HB(sil), 12), (t) => OW * 0.8 * (0.55 + 0.45 * Math.min(1, t / 0.2, (1 - t) / 0.2)), mixHex(PAL.skinT, C, 0.85)));
      h.push(stroke(openD(HB([[84, 65], [82.6, 60.5], [83, 56]])), Math.max(IW * 1.6, 0.0085 * H), "", mixHex(PAL.skinT, C, 0.75), 1));
    }
    o.push(rot(h.join("")));
  }
  return `<g id="${uid}">${o.join("")}</g>`;
}

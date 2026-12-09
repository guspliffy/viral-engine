// Mama, the folklore slim adult, in the cel look of her model sheet (specs: base-folklore/MAMA-SPEC.md on BASES-SPEC.md slim preset, 9 Dec 2026).
//   import { drawMama } from "./folklore/cast/mama.mjs";
//   drawMama({ view: "full", x: floorX, y: floorY, H })      -> SVG group string, 3/4 to screen-right; x = X 0 (between the feet), y = the soles
//   drawMama({ view: "head", x: boxLeft, y: boxTop, H })     -> the SAME figure placed by the 100 x 100 u head box (box top-left); her braid
//                                                              rises 10 u above the box, so leave that margin; crop it yourself
//   Options: id (one prefix per figure on a page; pass it if two Mama share a page).
// H = height of the bald head box, crown to chin, in px (u = H/100). Her stature follows HER sheet, not the 5.1 of the bases sheet: crown to
// sole 5.95 H (braid top 6.05 H); Resi is 5.4 H of a SMALLER H, so Mama stands clearly taller. Deterministic. Flat fills, PAL has one hard shadow
// tone per material. Line: outline 0.018 H (Resi v11), face contour body-bold, nose/mouth/brows soft. Face = the round sheet face (full cheek,
// small firm chin), her small knowing smile with one raised corner. Head rotated 5 degrees up about the neck top (bases spec section 0).
// Data below is in SHEET PIXELS of the three-quarter figure (crop of sheets/mama-sheet.png, 3x: X 0 = px 330, floor = py 1232, 1 H = 197 px) and is
// converted to figure coords [X right, Y up from the floor, in H] by SP(). Head-box coords (x,y) are in u (y down).

export const PAL = {
  skin: "#fcb27c", skinT: "#ea9460", blush: "#f07f55", eyeW: "#f8d9b8", eye: "#311a1f", hi: "#fff3e0",
  hair: "#8f4226", hairT: "#6a2d1c", silver: "#d6cabb", silverT: "#b0a397",
  vest: "#2f3558", vestT: "#22273f", cream: "#eed9b0", creamT: "#d3b88a",
  sash: "#b4502c", sashT: "#8a3a20", skirt: "#6d4b8b", skirtT: "#533870", boot: "#70412b", bootT: "#532e1e",
  gold: "#eaa23a", line: "#402824", floor: "#e3b896",
};
const S = 5.95, HX0 = -0.5, TILT = -5;                                  // crown to sole; head box left; head tilt (deg, up)
const SP = (a) => a.map(([x, y]) => [(x - 330) / 197, (1232 - y) / 197]);

// head box (u, y down): bald skull, three-quarter, mature cheek (99,60), jaw (96,80), firm small chin. Skin = vertices 2..9.
const HEAD = [[48, 0], [76, 5], [93, 22], [97, 40], [99, 60], [96, 80], [86, 94], [72, 99], [58, 97], [40, 88], [18, 82], [2, 64], [-2, 42], [13, 14]];
const HAIRLINE = [[33, 55], [40, 39], [55, 26], [75, 20], [92, 18]];     // one curve bowing into the forehead (near end first)
const NECK = [[40, 86], [74, 98], [77, 128], [38, 128]];
const EYES = { near: { c: [65, 46], w: 12, tilt: 0, ox: 2.75, oy: 4, dx: 2.5 }, far: { c: [91, 44], w: 9, tilt: -3, ox: 2.25, oy: 3.5, dx: 2 } };
const BROW_N = [[55, 36], [64, 32.3], [75, 32.5]], BROW_F = [[85, 32.5], [91, 30.5], [98, 32]];
const NOSE = [[86, 51], [91, 56], [93.5, 61], [88, 66]], MOUTH = [[74, 78.5], [82, 81.5], [90, 78.8], [92.8, 76.6]];
const LOCK_UP = [[92, 14], [70, 6], [50, 8], [30, 17], [15, 38], [13, 60]], LOCK_END = [25, 66];
const FLOW = [[84, 17], [62, 17], [40, 28], [28, 48]];
const BRAID = { pts: [[86, 12], [68, 2], [46, -2], [20, 5], [1, 26], [-6, 50], [2, 72]], n: 8 };
const BUN = { c: [8, 90], rx: 17, ry: 15 }, LOBE = { c: [27, 66], rx: 6, ry: 11, rot: -15 };

// body (sheet px)
const SLEEVE_N = [[236, 316], [205, 345], [180, 420], [160, 520], [158, 590], [170, 632], [188, 640], [246, 640], [260, 604], [268, 520], [272, 420], [270, 350], [252, 322]];
const SLEEVE_F = [[418, 326], [445, 370], [478, 440], [500, 520], [506, 590], [497, 640], [468, 642], [458, 600], [448, 520], [436, 430], [425, 360]];
const CUFF_N = [[187, 632], [246, 632], [247, 668], [188, 668]], CUFF_F = [[468, 632], [498, 632], [499, 668], [470, 668]];
const HAND_N = { top: [226, 664], hl: 0.54, hw: 0.17 }, HAND_F = { top: [487, 664], hl: 0.5, hw: 0.1 };
const VEST = [[236, 325], [255, 312], [287, 283], [372, 283], [402, 300], [428, 330], [436, 420], [420, 540], [412, 618], [262, 618], [262, 520], [246, 420], [236, 350]];
const VEE = [[284, 284], [330, 299], [375, 284], [368, 372], [360, 386]];
const TRIM_A = [[275, 296], [352, 390]], TRIM_B = [[384, 306], [334, 468]], EDGE_A = [[285, 285], [362, 384]], EDGE_B = [[377, 288], [326, 472]];
const SASH = [[258, 478], [436, 482], [438, 526], [258, 527]], KNOT = { c: [408, 503], w: 50, h: 52 };
const TAIL_F = [[386, 520], [438, 520], [470, 810], [414, 822], [376, 750]], TAIL_B = [[428, 520], [470, 520], [482, 786], [450, 796]];
const SKIRT_L = [[262, 616], [236, 700], [200, 850], [166, 990], [152, 1060]], HEM = [[152, 1060], [240, 1080], [330, 1088], [430, 1082], [510, 1066]], SKIRT_R = [[510, 1066], [498, 950], [480, 780], [462, 620]];
const BOOT_N = [[243, 1085], [318, 1085], [320, 1170], [338, 1195], [352, 1210], [354, 1228], [346, 1232], [262, 1232], [246, 1224], [242, 1200]];
const BOOT_F = [[345, 1085], [416, 1085], [416, 1160], [438, 1185], [485, 1200], [498, 1214], [498, 1228], [490, 1232], [366, 1232], [350, 1226], [344, 1200]];
const BOOT_R = [3, 3, 8, 8, 6, 4, 4, 3, 5, 3];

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
export function drawMama({ view = "full", x = 0, y = 0, H = 150, id } = {}) {
  const full = view === "full";
  const ox = full ? x : x - HX0 * H, oy = full ? y : y + S * H;
  const uid = id ?? `ma${view[0]}${Math.round(x)}_${Math.round(y)}`;
  const u = H / 100, K = makeKit(H, PAL, uid), { OW, IW, C, tint, tintF, stroke, fill, soft, part, clip, cid } = K;
  const m = (p) => [ox + p[0] * H, oy - p[1] * H];
  const hb = (p) => m([HX0 + p[0] / 100, S - p[1] / 100]);
  const M = (pts) => pts.map(m), HB = (pts) => pts.map(hb), Mp = (a) => M(SP(a));
  const o = [];
  const [rcx, rcy] = hb([52, 92]);
  const rot = (s) => `<g transform="rotate(${TILT} ${f(rcx)} ${f(rcy)})">${s}</g>`;   // head 5 degrees up about the neck top

  // ---- floor shadow
  { const c = m([0.03, 0]); o.push(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(0.95 * H)}" ry="${f(0.12 * H)}" fill="${PAL.floor}"/>`); }

  // hand: skin mitten from a wrist point, one thumb crease on the screen-right side
  const hand = (Hd) => {
    const t = SP([Hd.top])[0], hs = handShape(([v, s]) => m([t[0] + v * Hd.hw, t[1] - s * Hd.hl]));
    return part(hs.d, PAL.skin, { tone: PAL.skinT, over: hs.lines.map((l) => stroke(l, IW, "", tintF(PAL.skinT))).join("") });
  };

  // ---- far arm: sleeve, cuff, hand
  const sleeve = (pts, shade, cuff) => {
    const d = "M" + P2(Mp(pts)[0]) + segs(Mp(pts), true).map(cub).join("") + "Z";
    return part(d, PAL.cream, { shades: shade ? [poly(Mp(shade))] : [], tone: PAL.creamT }) + part(roundPoly(Mp(cuff), 0.012 * H), PAL.creamT, { tone: PAL.creamT, w: OW * 0.8 });
  };
  o.push(hand(HAND_F));
  o.push(sleeve(SLEEVE_F, [[425, 360], [436, 430], [448, 520], [458, 600], [468, 642], [490, 642], [480, 560], [470, 470], [455, 400], [440, 345]], CUFF_F));

  // ---- boots, skirt
  const bootD = (B) => roundPoly(Mp(B), BOOT_R.map((r) => r / 197 * H));
  const sole = (x0, x1) => poly(Mp([[x0, 1221], [x1, 1221], [x1, 1240], [x0, 1240]]));
  const ankle = (pts) => stroke(openD(Mp(pts)), IW, "", tint(PAL.bootT), 0.9);
  o.push(part(bootD(BOOT_F), PAL.boot, { shades: [sole(340, 505)], tone: PAL.bootT, inside: ankle([[350, 1176], [385, 1168], [416, 1178]]) }));
  o.push(part(bootD(BOOT_N), PAL.boot, { shades: [sole(238, 360)], tone: PAL.bootT, inside: ankle([[247, 1176], [283, 1168], [318, 1180]]) }));
  { const sk = SP(SKIRT_L), hem = SP(HEM), sr = SP(SKIRT_R);
    const dSk = "M" + P2(m(sk[0])) + openD(sk.map(m), false) + openD(hem.map(m), false) + openD(sr.map(m), false) + "Z";
    const hemS = sample(hem, 20), hemY = (X) => { for (let i = 1; i < hemS.length; i++) if (hemS[i][0] >= X) { const a = hemS[i - 1], b = hemS[i], q = (X - a[0]) / ((b[0] - a[0]) || 1); return a[1] + (b[1] - a[1]) * q; } return hemS[hemS.length - 1][1]; };
    const topBand = poly(Mp([[240, 600], [480, 600], [480, 656], [240, 656]]));
    const side = poly(M(band(sample(sr, 14), -0.14, 0)));
    const tails = [TAIL_F, TAIL_B].map((t) => `<path d="${poly(M(shift(SP(t), 0.04, -0.03)))}" fill="${PAL.skirtT}"/>`).join("");
    // hem pattern, gold, no line: a line 0.10 H above the hem and a chain of 8 lozenges (0.24 H, the end ones 70 %) bending with the hem
    const gl = [], yb = (X) => hemY(X);
    gl.push(`<path d="${poly(sample(hem, 12).map(([X, Y]) => m([X, Y + 0.20])), false)}" fill="none" stroke="${PAL.gold}" stroke-width="${f(0.03 * H)}" stroke-linecap="round"/>`);
    for (let k = -1; k < 5; k++) {   // sheet: centres 0.415 H apart (X -0.66, -0.24, 0.18, 0.59 + clipped ends), 0.38 H wide, 0.27 H tall, 0.42 H above the hem
      const cx = -0.66 + 0.415 * k, w = 0.19, h = 0.135, cy = (X) => yb(X) + 0.42;
      const lz = (sx, sy) => [[cx - w * sx, cy(cx - w * sx)], [cx, cy(cx) + h * sy], [cx + w * sx, cy(cx + w * sx)], [cx, cy(cx) - h * sy]];
      gl.push(`<path d="${poly(M(lz(1, 1)))}" fill="none" stroke="${PAL.gold}" stroke-width="${f(0.022 * H)}" stroke-linejoin="miter"/>`, `<path d="${poly(M(lz(0.42, 0.42)))}" fill="none" stroke="${PAL.gold}" stroke-width="${f(0.016 * H)}" stroke-linejoin="miter"/>`);
    }
    o.push(part(dSk, PAL.skirt, { shades: [topBand, side], tone: PAL.skirtT, inside: tails + gl.join("") }));
  }

  // ---- bun (before the neck), neck
  { const c = BUN.c, ell = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; ell.push([c[0] + Math.cos(a) * BUN.rx, c[1] + Math.sin(a) * BUN.ry]); }
    const crease = (a0, a1) => { const p0 = [c[0] + Math.cos(a0) * BUN.rx, c[1] + Math.sin(a0) * BUN.ry], p2 = [9, 86], pm = lerp(p0, p2, 0.5), nv = nrm([-(p2[1] - p0[1]), p2[0] - p0[0]]); return stroke(`M${P2(hb(p0))}Q${P2(hb(add(pm, nv, 4)))} ${P2(hb(p2))}`, IW, "", tint(PAL.hairT)); };
    o.push(rot(part(poly(HB(ell)), PAL.hair, { shades: [poly(HB([[18, 80], [34, 76], [34, 106], [12, 104]]))], tone: PAL.hairT, inside: crease(4.2, 0) + crease(0.3, 0) + crease(2.2, 0) })));
  }
  { const nd = poly(HB(NECK)), jaw = sample([[40, 88], [58, 97], [72, 99]], 14).filter((p) => p[0] > 44);
    o.push(rot(part(nd, PAL.skin, { shades: [poly(HB(band(jaw, 0, 8)))], tone: PAL.skinT, tn: tintF })));
  }

  // ---- vest: wrap panels, cream V, gold trim lines, collar
  { const dv = "M" + P2(Mp(VEST)[0]) + segs(Mp(VEST), true).map(cub).join("") + "Z";
    const gold = (a, w = 0.025) => `<path d="${poly(Mp(a), false)}" fill="none" stroke="${PAL.gold}" stroke-width="${f(w * H)}" stroke-linecap="round"/>`;
    const side = poly(Mp([[420, 330], [436, 420], [420, 540], [412, 618], [388, 618], [396, 540], [412, 420], [405, 335]]));
    const hemBand = poly(Mp([[260, 590], [420, 590], [420, 618], [260, 618]]));
    const kBand = poly(Mp([[258, 526], [440, 526], [440, 560], [258, 560]]));
    o.push(part(dv, PAL.vest, { shades: [side, kBand], tone: PAL.vestT, inside: gold(TRIM_A) + gold(TRIM_B),
      over: part(roundPoly(Mp(VEE), 0.01 * H), PAL.cream, { tone: PAL.creamT, w: IW }) + stroke(poly(Mp(EDGE_A), false), IW, "", tint(PAL.vestT)) + stroke(poly(Mp(EDGE_B), false), IW, "", tint(PAL.vestT)) }));
    // collar: two cream bands, the screen-left one over the other
    const bandA = poly(Mp([[283, 283], [330, 298], [334, 312], [284, 296]])), bandB = poly(Mp([[375, 283], [330, 298], [334, 312], [378, 297]]));
    o.push(fill(bandB, PAL.creamT, ` fill-opacity="0.9"`), fill(bandA, PAL.cream));
    o.push(stroke(poly(Mp([[283, 283], [330, 298], [376, 283]]), false), IW, "", tint(PAL.creamT)));
    void hemBand;
  }

  // ---- sash: band, back tail (all shadow), front tail, knot
  { o.push(part(roundPoly(Mp(TAIL_B), 0.01 * H), PAL.sashT, { tone: PAL.sashT }));
    o.push(part(roundPoly(Mp(SASH), 0.02 * H), PAL.sash, { shades: [poly(Mp([[258, 508], [440, 508], [440, 530], [258, 530]]))].slice(0, 0), tone: PAL.sashT }));
    o.push(part(roundPoly(Mp(TAIL_F), 0.008 * H), PAL.sash, { shades: [poly(Mp([[440, 520], [470, 520], [472, 820], [440, 820]]))], tone: PAL.sashT }));
    const kc = SP([KNOT.c])[0], kw = KNOT.w / 197 / 2, kh = KNOT.h / 197 / 2;
    o.push(part(roundPoly(M([[kc[0] - kw, kc[1] + kh], [kc[0] + kw, kc[1] + kh], [kc[0] + kw, kc[1] - kh], [kc[0] - kw, kc[1] - kh]]), 0.045 * H), PAL.sash, { shades: [poly(M([[kc[0] - kw, kc[1] - kh + 0.05], [kc[0] + kw, kc[1] - kh + 0.05], [kc[0] + kw, kc[1] - kh], [kc[0] - kw, kc[1] - kh]]))], tone: PAL.sashT,
      over: stroke(openD(M([[kc[0] - 0.02, kc[1] + 0.08], [kc[0] + 0.03, kc[1]], [kc[0] - 0.01, kc[1] - 0.08]])), IW, "", tint(PAL.sashT)) }));
  }

  // ---- near arm
  o.push(sleeve(SLEEVE_N, [[270, 350], [272, 420], [268, 520], [260, 604], [246, 640], [228, 640], [244, 600], [250, 520], [252, 420], [248, 350]], CUFF_N));
  o.push(hand(HAND_N));
  // gathers where the full sleeve meets the cuff
  o.push(stroke(openD(Mp([[196, 618], [208, 634], [222, 630]])), IW, "", tint(PAL.creamT)));

  // ---- head
  { const hs = segs(HEAD, true), sgd = (a, b) => hs.slice(a, b).map((s) => cub(s.map(hb))).join("");
    const dHead = "M" + P2(hb(HEAD[0])) + hs.map((s) => cub(s.map(hb))).join("") + "Z";
    const dSkin = "M" + P2(hb(HEAD[2])) + sgd(2, 9) + "L" + P2(hb([27, 72])) + "L" + P2(hb(HAIRLINE[0])) + openD(HB(HAIRLINE), false) + "Z";
    const h = [];
    h.push(fill(dHead, PAL.hair));
    h.push(stroke("M" + P2(hb(HEAD[9])) + sgd(9, 14) + sgd(0, 2), OW, "", tint(PAL.hairT)));
    // skin: 2.5 u strip under the lock, blush at 30 %
    const foreStrip = poly(HB(band(sample(HAIRLINE, 10), 0, 2.5)));
    const blush = [[58, 64, 7.5, 5], [97, 62, 3, 4.5]].map(([cx, cy, rx, ry]) => { const c = hb([cx, cy]); return `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx * u)}" ry="${f(ry * u)}" fill="${PAL.blush}"/>`; }).join("");
    h.push(clip(dSkin, fill(dSkin, PAL.skin) + fill(foreStrip, PAL.skinT) + `<g opacity="0.3">${blush}</g>`));
    // face contour: body-bold, a little thinner where it leaves the hair (forehead) and where it runs under the jaw into the neck
    { const per = 14, sc = sample(HEAD, per, true), run = sc.slice(2 * per, 9 * per + 1).map(hb);
      h.push(soft(run, (t) => OW * 0.95 * (0.5 + 0.5 * Math.min(1, t / 0.14, (1 - t) / 0.1)), mixHex(PAL.skinT, C, 0.85))); }
    h.push(stroke(openD(HB(HAIRLINE)), IW, "", tint(PAL.hairT)));
    // eyes, brows, nose, smile
    for (const E of Object.values(EYES)) h.push(eyeSvg(K, PAL, hb, E));
    h.push(stroke(openD(HB(NOSE)), Math.max(IW * 2.1, 0.0105 * H), "", mixHex(PAL.skinT, C, 0.75), 1));
    h.push(fill(poly(HB(taper(MOUTH, 0.95, 12, 0.6))), C, ' fill-opacity="0.85"'));
    // silver lock: one band, lower edge = the hairline, upper edge under the braid; one flow line; a 3 u strip along its upper edge in shadow
    { const up = sample(LOCK_UP, 10), lo = sample(HAIRLINE, 10);
      const dL = poly(HB(up.concat([LOCK_END], lo)));
      const strip = poly(HB(band(up, 0, 3)));
      h.push(clip(dHead, part(dL, PAL.silver, { shades: [strip], tone: PAL.silverT, w: OW * 0.7, inside: stroke(openD(HB(FLOW)), IW, "", tint(PAL.silverT)) })));
    }
    h.push(fill(poly(HB(taper(BROW_N, 1.8, 12, 0.7))), PAL.hairT, ' fill-opacity="0.9"'), fill(poly(HB(taper(BROW_F, 1.6, 12, 0.7))), PAL.hairT, ' fill-opacity="0.9"'));
    // hair lobe over the ear and the lock's end
    { const co = Math.cos(LOBE.rot * Math.PI / 180), si = Math.sin(LOBE.rot * Math.PI / 180);
      const lp = [[0, -1], [0.62, -0.5], [1, 0.1], [0.72, 0.72], [0, 1], [-0.7, 0.7], [-1, 0.1], [-0.6, -0.5]].map(([a, b]) => { const X = a * LOBE.rx, Y = b * LOBE.ry; return [LOBE.c[0] + X * co - Y * si, LOBE.c[1] + X * si + Y * co]; });
      const sh = poly(HB([[LOBE.c[0] + 1, LOBE.c[1] - 2], [LOBE.c[0] + 9, LOBE.c[1] - 4], [LOBE.c[0] + 9, LOBE.c[1] + 16], [LOBE.c[0] - 2, LOBE.c[1] + 16]]));
      h.push(part("M" + P2(hb(lp[0])) + segs(HB(lp), true).map(cub).join("") + "Z", PAL.hair, { shades: [sh], tone: PAL.hairT, inside: stroke(openD(HB([[LOBE.c[0] - 3, LOBE.c[1] - 7], [LOBE.c[0] - 2, LOBE.c[1]], [LOBE.c[0] - 3, LOBE.c[1] + 7]])), IW, "", tint(PAL.hairT)) }));
    }
    // crown braid: ONE braid front to nape; 8 lobes interlocked diagonally, the lower half of each lobe in shadow; front end tapers under the lock
    { const cs = sample(BRAID.pts, 30), cum = [0]; for (let i = 1; i < cs.length; i++) cum.push(cum[i - 1] + len(sub(cs[i], cs[i - 1])));
      const L = cum[cum.length - 1];
      const at = (s) => { const a = Math.max(0, Math.min(1, s)) * L; let i = 1; while (i < cum.length - 1 && cum[i] < a) i++; const q = (a - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return { p: lerp(cs[i - 1], cs[i], q), t: nrm(sub(cs[i], cs[i - 1])) }; };
      const hw = (s) => { const w = s < 0.35 ? 12 + 8 * (s / 0.35) : s < 0.7 ? 20 + 5 * ((s - 0.35) / 0.35) : 25; return w / 2 * Math.min(1, 0.12 + s / 0.14) * Math.sqrt(Math.min(1, (1.0001 - s) / 0.07)); };
      const scal = (ph) => Math.sqrt(Math.max(0, 1 - (2 * ph - 1) ** 2)), fr = (v) => v - Math.floor(v), nn = BRAID.n, B0 = 1.7;
      const edge = (s, side) => { const { p, t } = at(s), r = [-t[1], t[0]]; return add(p, r, side * (hw(s) - B0 + B0 * scal(fr(side > 0 ? s * nn + 0.5 : s * nn)))); };
      const left = [], right = [], steps = nn * 24; for (let i = 0; i <= steps; i++) { const s = i / steps; left.push(edge(s, -1)); right.push(edge(s, 1)); }
      const rN = (t) => [-t[1], t[0]], dB = poly(HB(left.concat(right.reverse())));
      const creases = [], shades = [];
      for (let k = 0; k < nn; k++) {
        const sA = k / nn, sB = (k + 0.5) / nn, sC = (k + 1) / nn, a = at(sA), cB = at(sB), cC = at(sC);
        const lN = add(a.p, rN(a.t), -(hw(sA) - 1.7)), rN0 = add(cB.p, rN(cB.t), hw(sB) - 1.7);
        const q1 = add(lerp(lN, cB.p, 0.5), [0, 1.2]), q2 = add(lerp(rN0, cC.p, 0.5), [0, 1.2]);
        if (k > 0) creases.push(`M${P2(hb(lN))}Q${P2(hb(q1))} ${P2(hb(cB.p))}`);
        creases.push(`M${P2(hb(rN0))}Q${P2(hb(q2))} ${P2(hb(cC.p))}`);
        const E = add(cC.p, rN(cC.t), hw(sC) + 2), E2 = add(cC.p, rN(cC.t), -(hw(sC) + 2));
        shades.push(poly(HB([cB.p, E, add(E, [0, 6]), add(cB.p, [0, 6])])), poly(HB([a.p, cB.p, add(cB.p, [0, 5]), add(a.p, [0, 5])])));
        void E2;
      }
      h.push(part(dB, PAL.hair, { shades, tone: PAL.hairT, inside: creases.map((c) => stroke(c, IW, "", tint(PAL.hairT))).join("") }));
    }
    o.push(rot(h.join("")));
  }
  return `<g id="${uid}">${o.join("")}</g>`;
}

// Folklore stock cast: the CHILD (about 8), Fable DESIGN.md "Child" + shared rules, round-3 person file (9 Dec 2026).
// Default export = the PERSON FILE CONTRACT (BUILD-BRIEF Round 3); stock.mjs draws it (makeStock("child", { ...slots }), drawStock).
//   prop: H 5.0 hh, head 4.5, neck 3.92, shoulder 3.78, hip 2.35, knee 1.3, ankle 0.22, sw 0.46, hw 0.24, ua 1.0 / fa 0.92 (decision 1),
//   hand 0.56 (0.5 read 0.44 hh on screen, under the 0.45 handcheck floor), foot 0.68, armW 0.26, legW 0.32, neckW 0.24 (k x0.94 of the adults' k at the same depth: the video's choice).
//   heads: round (w 0.88, chin 1.06) | long (oval w 0.82, chin 1.12) | wide (jaw, w 0.88, chin 0.98, jaw 0.55)
//   hair: spiky (cap to 0.05 below the eye line at the sides, 5 fringe spikes, cowlick, sheen) | bowl | braids (two short braids, end
//         0.55 below the head centre = above the shoulders; drawn behind the head, in front only when the back of the head faces us)
//   face: freckles | toothgap | plaster;  garment: jacket (boxy quilted, collar 0.12, 4 quilt lines, zip) | tunic (+ sash) |
//         nightshirt (knee nightshirt on skirt rules, bare shins);  palette: red | mustard | teal (the garment colour "top")
// Colour keys: skin, hair, sheen, top, bot (trousers), shoe, sole, accent, mouth (+ "<key>S" shades). Fringe spike tips sit 0.12 above
// the visible eye top (-0.32 hh local, brows stay clear), so the brows (0.2 above the eye centre) stay visible: DESIGN "0.12 above the eyes" read so.
import { INK, n, D2R, clamp, lerp, lerp2, sgn, poly, line, ellipse, shape, smoothD, pathD, inkW, lineW, toScreen, capLocal, skirtPts, hull, uid, P2 } from "./draw.mjs";
import { tubeOutline } from "../../folklimbs.mjs";

const prop = { H: 5.0, head: 4.5, neck: 3.92, shoulder: 3.78, hip: 2.35, knee: 1.3, ankle: 0.22, sw: 0.46, hw: 0.24, ua: 1.0, fa: 0.92,
  hand: 0.56, foot: 0.68, armW: 0.26, legW: 0.32, neckW: 0.24, hunch: 0 };
const heads = { round: { w: 0.88, chin: 1.06, jaw: 0.45 }, long: { w: 0.82, chin: 1.12, jaw: 0.45 }, wide: { w: 0.88, chin: 0.98, jaw: 0.55 } };
const slots = { head: ["round", "long", "wide"], hair: ["spiky", "bowl", "braids", "plait"], face: ["freckles", "toothgap", "plaster"],
  garment: ["jacket", "tunic", "nightshirt", "nightshawl"], palette: ["red", "mustard", "teal", "cream"] };
const colours = { skin: "#f3cdb0", skinS: "#e2b89c", hair: "#1d1829", sheen: "#463e66", bot: "#ece0c4", botS: "#d9cba9", shoe: "#f2eff6",
  sole: "#bdb6cc", accent: "#c9a24a", mouth: "#6a2a38" };
// cream = the girl of Hand of Glory (DESIGN 3.1): cream nightshirt + knitted shawl, bare feet in skin, plait hair, hazel iris. The stock brow
// is switched off (brow: "none") and drawn by girlFace() from browC in every state, so her brow states never need a cover-up.
const palettes = { red: { top: "#e8476a", topS: "#bd2f50" }, mustard: { top: "#d9a441", topS: "#b5822e" }, teal: { top: "#2f8f8a", topS: "#216b6c" },
  cream: { top: "#efe6d2", topS: "#cfc3ad", shawl: "#b5532e", shawlS: "#8a3a20", hair: "#6a3a26", hairS: "#4a2618", sheen: "#a8683e", tie: "#f2a93b",
    shoe: "#f3cdb0", shoeS: "#e2b89c", sole: "#e2b89c", brow: "none", browC: "#4a2618", tear: "#dfeaf5" } };

const faceSpec = (id) => ({ eye: [0.24, 0.2], blush: true, calmLids: false, browW: 0.04, mouthW: 0.022, earFrom: Math.sin(20 * D2R), ...(id?.palette === "cream" ? { iris: "#6a4a2a" } : {}) });

// ---------------------------------------------------------------- hair
const TIP = -0.32, VALLEY = -0.44;
// the hairline rides with the face block (faceSvg nodY: nod + look up), so look up never puts the fringe on the eyes (round 4)
const nyOf = (F) => clamp(F.nod / 18, -1.4, 1.2) * 0.06 - (F.up ?? 0) * 0.06;
function spikes(F, tA, tF) {
  const ny = nyOf(F), out = [[lerp(tA[0], tF[0], 0.02), -0.24 + ny]];
  for (let i = 0; i < 5; i++) {
    const u = (i + 0.5) / 5, edge = Math.abs(u - 0.5) * 2;
    out.push([lerp(tA[0], tF[0], u) + 0.03 * F.f * F.cf, TIP + 0.05 * edge * edge + ny]);
    if (i < 4) out.push([lerp(tA[0], tF[0], (i + 1) / 5), VALLEY + 0.03 * edge + ny]);
  }
  out.push([lerp(tA[0], tF[0], 0.98), -0.24 + ny]);
  return out;
}
const straight = (F, tA, tF) => { const ny = nyOf(F); return [[lerp(tA[0], tF[0], 0.03), -0.27 + ny], [lerp(tA[0], tF[0], 0.5), -0.28 + ny], [lerp(tA[0], tF[0], 0.97), -0.27 + ny]]; };
// one short braid at head-local 3D (X lateral, Z forward): 3 lobes, a tie in the accent colour, a small tuft
function braid(F, c, X, Z) {
  const k = F.k, cy = Math.cos(F.yaw * D2R), sy = Math.sin(F.yaw * D2R), x = X * cy + Z * sy, w = 0.075;
  const L = [], Rr = [];
  for (let i = 0; i <= 6; i++) { const y = 0.02 + i * 0.075, b = i % 2 ? 1 : 0.82; L.push([x - w * b, y]); Rr.push([x + w * b, y]); }
  const pts = toScreen(F, [...L, [x, 0.5], ...Rr.reverse()]);
  let s = shape(smoothD(pts, true, 0.35), pts, c.hair, c.hairS, k, { band: 0.35 });
  for (const y of [0.13, 0.28]) s += line([F.p(x - w * 0.7, y - 0.02), F.p(x, y + 0.02), F.p(x + w * 0.7, y - 0.02)], c.sheen, lineW(k), { smooth: true });
  const tuft = toScreen(F, [[x - 0.05, 0.5], [x, 0.6], [x + 0.05, 0.5]]);
  s = shape(smoothD(tuft, true, 0.3), tuft, c.hair, null, k) + s;
  s += ellipse(F.p(x, 0.48), 0.06 * k, 0.03 * k, c.accent, { stroke: INK, sw: Math.max(1, 0.02 * k) });
  return { s, depth: Z * cy - X * sy };
}

// ---- plait (Hand of Glory girl, DESIGN 3.1): smooth centre-part cap, 2 loose fringe strands, ONE plait from the nape to 1.25 hh below the head
// centre, 0.16 -> 0.11 wide, 7 chevrons, amber tie (colour key tie), tuft. One rigid shape: BEHIND the torso (hair.back) from the front and the
// side, in front of it (hair.front) when the back of her head faces us. Swing: pose.plait (degrees, board-driven) or, when pose.cloth.run > 0, +-12
// from the stride (ankle spacing): stateless, so the DESIGN's 3 f lag is not drawn (OPEN in the report).
const PL = { X: -0.12, Z: -0.44, y0: 0.28, y1: 1.25 };
function plaitShape(F, c, ctx) {
  const k = F.k, cy = Math.cos(F.yaw * D2R), sy = Math.sin(F.yaw * D2R), x = PL.X * cy + PL.Z * sy, run = ctx.pose.cloth?.run ?? 0, Pp = ctx.R.P;
  const stride = Pp.ankleL && Pp.ankleR ? clamp((Pp.ankleL[0] - Pp.ankleR[0]) / (0.5 * k), -1, 1) : 0;
  const sw = (ctx.pose.plait ?? 12 * run * stride) * D2R, N = 7, len = (PL.y1 - PL.y0 - 0.1) * k / N;
  let pos = F.p(x, PL.y0), ang = 0; const ax = [], Lp = [], Rp = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, w = lerp(0.16, 0.11, t) / 2 * k * (i === 0 ? 0.9 : i % 2 ? 1 : 0.86);
    if (i > 0) { ang = sw * Math.pow(t, 1.3); pos = [pos[0] + Math.sin(ang) * len, pos[1] + Math.cos(ang) * len]; }
    const nx = Math.cos(ang), ny = -Math.sin(ang);
    ax.push({ p: pos, nx, ny, w }); Lp.push([pos[0] - nx * w, pos[1] - ny * w]); Rp.push([pos[0] + nx * w, pos[1] + ny * w]);
  }
  const end = ax[N], tipP = [end.p[0] + Math.sin(ang) * 0.07 * k, end.p[1] + Math.cos(ang) * 0.07 * k];
  const pts = [...Lp, [lerp(end.p[0], tipP[0], 0.5) - end.nx * end.w * 0.6, lerp(end.p[1], tipP[1], 0.5)], tipP, ...Rp.slice().reverse()];
  const tuft = [[end.p[0] - end.nx * end.w * 0.9, end.p[1]], [tipP[0] + Math.sin(ang) * 0.04 * k, tipP[1] + Math.cos(ang) * 0.05 * k], [end.p[0] + end.nx * end.w * 0.9, end.p[1]]];
  let s = shape(smoothD(tuft, true, 0.3), tuft, c.hair, c.hairS, k, {});
  s += shape(smoothD(pts, true, 0.3), pts, c.hair, c.hairS, k, { band: 0.35 });
  if (k >= 60) {
    for (let i = 1; i <= N; i++) { const a = ax[i - 1], b = ax[i], m = lerp2(a.p, b.p, 0.5); s += line([[m[0] - b.nx * b.w * 0.78, m[1] - b.ny * b.w * 0.78 - 0.015 * k], [b.p[0], b.p[1] + 0.02 * k * (i < N ? 1 : 0.4)], [m[0] + b.nx * b.w * 0.78, m[1] + b.ny * b.w * 0.78 - 0.015 * k]], c.hairS, lineW(k), { smooth: true }); }
    s += line([[ax[1].p[0] - ax[1].nx * ax[1].w * 0.55, ax[1].p[1]], [ax[4].p[0] - ax[4].nx * ax[4].w * 0.55, ax[4].p[1]]], c.sheen, lineW(k), { smooth: true });
  }
  const tp = lerp2(ax[N].p, tipP, 0.1);
  s += ellipse([tp[0], tp[1] - 0.025 * k], end.w * 1.1, 0.032 * k, c.tie ?? c.accent, { stroke: INK, sw: Math.max(1, 0.02 * k) });
  return { s, depth: PL.Z * cy - PL.X * sy };
}
// the two loose fringe strands: one on each visible temple, hanging along the cheek edge (head-local, ny = the face block nod)
function strands(F, c) {
  let s = ""; const ny = nyOf(F);
  for (const side of [-1, 1]) {
    if (side !== F.f && F.as > 0.6) continue;
    const xt = F.fcx + side * 0.34 * F.cf, w = 0.05 * (side === F.f ? 1 : 1 - 0.5 * F.as), sc = side === F.f ? 1 : 0.7;
    const pts = toScreen(F, [[xt - side * 0.01, -0.28 + ny], [xt + side * w, -0.12 + ny], [xt + side * w * 0.9, 0.04 * sc + ny], [xt + side * 0.015, 0.15 * sc + ny], [xt - side * 0.02, 0.0 + ny], [xt - side * 0.03, -0.14 + ny]]);
    s += shape(smoothD(pts, true, 0.3), pts, c.hair, c.hairS, F.k, { band: 0.3 });
  }
  return s;
}
function hair(F, c, ctx) {
  const k = F.k, v = ctx.id.hair, out = { fill: "hair", shade: "hairS", back: "", front: "" };
  F.napeShade = 0.15;   // back view: the nape in skin shade, read by earSvg (Fable #7)
  F.up = ctx.e.up ?? 0;   // read by nyOf (the fringe functions get F only)
  if (v === "spiky") {
    out.cap = capLocal(F, { vol: 1.1, side: -0.01, nape: 0.3, backY: 0.04, fringe: spikes });
    const sx = -0.1 * F.s, cw = [[0.0 + sx, -0.52], [0.1 + sx, -0.52], [0.0 + sx, -0.67], [-0.05 + sx, -0.62]];
    const cs = toScreen(F, cw);
    out.front += shape(smoothD(cs, true, 0.3), cs, c.hair, null, k);
    if (k >= 40) out.front += line(toScreen(F, [[-0.3 + sx, -0.33], [-0.2 + sx, -0.43], [-0.06 + sx, -0.48]]), c.sheen, Math.max(1.5, 0.03 * k), { smooth: true });
  } else if (v === "bowl") {
    out.cap = capLocal(F, { vol: 1.12, side: 0.05, awaySide: 0.05, nape: 0.24, backY: 0.04, fringe: straight });
    if (k >= 40) out.front += line(toScreen(F, [[-0.32, -0.3], [-0.22, -0.42], [-0.08, -0.47]]), c.sheen, Math.max(1.5, 0.03 * k), { smooth: true });
  } else if (v === "plait") {
    out.cap = capLocal(F, { vol: 1.07, side: 0.0, nape: 0.26, backY: 0.04, fringe: -0.3 + nyOf(F), part: true });
    const p = plaitShape(F, c, ctx); if (p.depth > 0.05) out.front += p.s; else out.back += p.s;
    if (!F.back) out.front += strands(F, c);
    if (k >= 40) out.front += line(toScreen(F, [[-0.32, -0.3], [-0.22, -0.42], [-0.08, -0.47]]), c.sheen, Math.max(1.5, 0.03 * k), { smooth: true });
  } else {
    out.cap = capLocal(F, { vol: 1.07, side: 0.0, nape: 0.26, backY: 0.04, fringe: -0.3 + nyOf(F), part: true });
    for (const X of [-0.47, 0.47]) { const b = braid(F, c, X, -0.2); if (b.depth > 0.05) out.front += b.s; else out.back += b.s; }
    if (k >= 40) out.front += line(toScreen(F, [[-0.32, -0.3], [-0.22, -0.42], [-0.08, -0.47]]), c.sheen, Math.max(1.5, 0.03 * k), { smooth: true });
  }
  return out;
}

// ---------------------------------------------------------------- face slots (drawn over the face block, under the hair cap)
function face(F, c, fb, ctx) {
  const k = F.k, v = ctx.id.face, f = F.f, ny = fb.nodY, e = ctx.e;
  let s = "";
  if (v === "freckles" && k >= 50) {
    for (const side of [-1, 1]) {
      if (side !== f && F.as > 0.6) continue;
      for (const [dx, dy] of [[0.2, 0.08], [0.26, 0.1], [0.23, 0.13]]) s += ellipse(F.p(fb.fx(side * dx), dy + ny), 0.014 * k, 0.012 * k, "#c48a74");
    }
  } else if (v === "toothgap") {
    const m = fb.mouth, tw = 0.032 * k * (1 - 0.3 * F.as), th = (e.scream || e.fear || e.talk > 0.05 ? 0.035 : 0.03) * k, g = 0.007 * k;
    const y0 = m[1] - (e.scream ? 0.11 * k : e.fear ? 0.03 * k : e.talk > 0.05 ? 0.0 : -0.008 * k);
    for (const sd of [-1, 1]) {
      const x0 = m[0] + sd * g, x1 = x0 + sd * tw;
      s += `<path d="M${n(x0)},${n(y0)} L${n(x1)},${n(y0)} L${n(x1)},${n(y0 + th)} Q${n((x0 + x1) / 2)},${n(y0 + th * 1.15)} ${n(x0)},${n(y0 + th)} Z" fill="#fbf7f0" stroke="#d9c6bd" stroke-width="${n(Math.max(0.8, 0.008 * k))}"/>`;
    }
  } else if (v === "plaster") {
    if (F.as > 0.97) return s;
    const cx = F.p(fb.fx(f * 0.25), 0.17 + ny), a = (-22 * f + F.tilt) * D2R, hw = 0.075 * k * (1 - 0.3 * F.as), hh = 0.028 * k;
    const R = (x, y) => [cx[0] + x * Math.cos(a) - y * Math.sin(a), cx[1] + x * Math.sin(a) + y * Math.cos(a)];
    const pts = [R(-hw, -hh), R(hw, -hh), R(hw, hh), R(-hw, hh)];
    s += poly(pts, "#f0c98a", null, k, { tension: 0.2, w: Math.max(1, 0.012 * k) }).replace(INK, "#c9965a");
    s += ellipse(R(-hw * 0.45, 0), 0.008 * k, 0.008 * k, "#c9965a") + ellipse(R(hw * 0.45, 0), 0.008 * k, 0.008 * k, "#c9965a");
  }
  return s;
}

// ---------------------------------------------------------------- garments
function outfit(ctx) {
  const { R, k, P, B, c, id } = ctx, g = id.garment, Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), L = B.L;
  const sleeve = { fill: "top", shade: "topS" }, iw = lineW(k);
  const W = (d, rows) => { for (let i = 1; i < rows.length; i++) if (d <= rows[i][0]) { const u = (d - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]); return B.wid(lerp(rows[i - 1][1], rows[i][1], u), lerp(rows[i - 1][2], rows[i][2], u)); } return B.wid(rows.at(-1)[1], rows.at(-1)[2]); };
  const front = (d, D) => B.at(d, sY * D * 0.95);   // the front-centre line at yaw (screen right = facing side at +yaw)
  let top = "", skirt = "", over = "";
  if (g === "jacket" || g === "tunic") {
    const rows = g === "jacket"
      ? [[-0.06, 0.17, 0.15], [0.06, 0.44, 0.28], [0.16, 0.54, 0.32], [0.45, 0.55, 0.33], [1.0, 0.5, 0.32], [L + 0.4, 0.55, 0.33]]
      : [[-0.06, 0.16, 0.14], [0.06, 0.38, 0.25], [0.16, 0.48, 0.29], [0.5, 0.47, 0.29], [1.0, 0.44, 0.29], [L + 0.45, 0.56, 0.33]];
    const body = B.rows(rows, 0.03);
    top += poly(body, c.top, c.topS, k, { tension: 0.22, band: 0.3 });
    if (g === "jacket") {
      if (k >= 50) for (const d of [0.5, 0.85, 1.2, 1.55]) { const w = W(d, rows) * 0.93; top += line([B.at(d, -w), B.at(d + 0.03, 0), B.at(d, w)], c.topS, iw, { smooth: true }); }
      if (cY > 0.25) {
        top += line([front(0.02, 0.27), front(0.6, 0.31), front(L + 0.42, 0.31)], c.topS, iw * 1.2, { smooth: true });
      }
      // collar 0.12 high round the neck (stand-up), then the zip pull in the accent colour
      const cw = B.wid(0.2, 0.17), cl = [B.at(-0.13, -cw * 0.95), B.at(-0.13, cw * 0.95), B.at(0.04, cw * 1.12), B.at(0.06, 0), B.at(0.04, -cw * 1.12)];
      top += poly(cl, c.top, c.topS, k, { tension: 0.25, band: 0.3 });
      if (cY > 0.25) { const zp = front(0.1, 0.25); top += poly([[zp[0] - 0.025 * k, zp[1] - 0.04 * k], [zp[0] + 0.025 * k, zp[1] - 0.04 * k], [zp[0] + 0.025 * k, zp[1] + 0.04 * k], [zp[0] - 0.025 * k, zp[1] + 0.04 * k]], c.accent, null, k, { smooth: false, w: Math.max(1, 0.015 * k) }); }
    } else {
      if (cY > 0.2 && k >= 50) top += line([B.at(-0.02, sY * 0.12 - 0.11 * cY), front(0.14, 0.2), B.at(-0.02, sY * 0.12 + 0.11 * cY)], c.topS, iw * 1.3, { smooth: true });
      const s0 = 0.98, s1 = 1.14, w0 = W(s0, rows) + 0.015, w1 = W(s1, rows) + 0.015;
      top += poly([B.at(s0, -w0), B.at(s0, w0), B.at(s1, w1), B.at(s1, -w1)], c.accent, null, k, { tension: 0.1, w: Math.max(1.5, 0.025 * k) });
      if (Math.abs(sY) < 0.95) { const tx = -0.6 * w0 * sgn(cY || 1), t0 = B.at(s1 - 0.02, tx); top += poly([t0, B.at(s1 - 0.02, tx + 0.09), B.at(s1 + 0.3, tx + 0.07), B.at(s1 + 0.27, tx - 0.02)], c.accent, null, k, { tension: 0.2, w: Math.max(1.5, 0.025 * k) }); }
    }
    return { legs: "trousers", boots: 0, ticks: true, sleeve, top, skirt, capsFar: "", capsMid: "", over };
  }
  // knee nightshirt: one piece on the skirt rules (shoulder to just below the knee), round neck trim, bare shins
  const pts = skirtPts(R, k, B, P, { from: 0.04, wTop: 0.42, wHip: 0.5, hemW: 0.52, hemU: 0.12, cloth: ctx.pose.cloth });
  skirt += poly(pts, c.top, c.topS, k, { tension: 0.25, band: 0.3 });
  if (k >= 70) for (const u of [0.35, 0.65]) { const a = lerp2(pts[1], pts[9], u), b = lerp2(pts[4], pts[6], u < 0.5 ? 0.1 : 0.9); skirt += line([a, lerp2(a, b, 0.85)], c.topS, iw); }
  // opt-in colour key hemBand (hex): a 0.08 hem band 0.02 above the hem (Kishi sister, FABLE-CHECK 14); absent = unchanged
  if (c.hemBand) {
    const row = (e) => [[lerp(pts[3][0], pts[2][0], Math.min(1, e * k / Math.max(1, pts[3][1] - pts[2][1]))), pts[3][1] - e * k], ...[4, 5, 6].map((i) => [pts[i][0], pts[i][1] - e * k]), [lerp(pts[7][0], pts[8][0], Math.min(1, e * k / Math.max(1, pts[7][1] - pts[8][1]))), pts[7][1] - e * k]];
    const a = row(0.01), b = row(0.09);
    skirt += `<path d="${smoothD([...a, ...b.slice().reverse()], true, 0.2)}" fill="${c.hemBand}"/>`;
  }
  const nw = B.wid(0.19, 0.16);
  top += line([B.at(-0.02, -nw), B.at(0.07, 0), B.at(-0.02, nw)], c.accent, Math.max(2, 0.04 * k), { smooth: true });
  return { legs: "skin", boots: 0, ticks: false, sleeve, top, skirt, capsFar: "", capsMid: "", over };
}

export default { prop, heads, slots, colours, palettes, faceSpec, hair, face, outfit };

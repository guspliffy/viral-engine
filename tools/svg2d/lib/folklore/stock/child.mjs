// Folklore stock cast: the CHILD (about 8), Fable DESIGN.md "Child" + shared rules, round-3 person file (9 Dec 2026).
// Default export = the PERSON FILE CONTRACT (BUILD-BRIEF Round 3); stock.mjs draws it (makeStock("child", { ...slots }), drawStock).
//   prop: H 5.0 hh, head 4.5, neck 3.92, shoulder 3.78, hip 2.35, knee 1.3, ankle 0.22, sw 0.46, hw 0.24, ua 1.0 / fa 0.92 (decision 1),
//   hand 0.56 (0.5 read 0.44 hh on screen, under the 0.45 handcheck floor), foot 0.68, armW 0.26, legW 0.32, neckW 0.24 (k x0.94 of the adults' k at the same depth: the video's choice).
//   heads: round (w 0.88, chin 1.06) | long (oval w 0.82, chin 1.12) | wide (jaw, w 0.88, chin 0.98, jaw 0.55)
//   hair: spiky (cap to 0.05 below the eye line at the sides, 5 fringe spikes, cowlick, sheen) | bowl | braids (two short braids, end
//         0.55 below the head centre = above the shoulders; drawn behind the head, in front only when the back of the head faces us)
//   face: freckles | toothgap | plaster | plain (K1 11 Dec: nothing added);  garment: jacket (boxy quilted, collar 0.12, 4 quilt lines, zip) | tunic (+ sash) |
//         nightshirt (knee nightshirt on skirt rules, bare shins) | school (navy A-line dress, appended 10 Dec 2026; hair slot bob = blunt fringe + jaw bob, appended);  palette: red | mustard | teal (the garment colour "top")
// Jersey Devil K2 (11 Dec 2026), opt-in colour keys, every older child draws as before: hemLong (number, hh above the floor; nightshirt hem 0.25 = ankle length, also in layer
//   nightshirtClosed), tearBrow (any value: expr tearful draws the inner brow end up 0.05 on a girlFace brow); pose.expr "smile" (draw.mjs) works on every child.
// Colour keys: skin, hair, sheen, top, bot (trousers), shoe, sole, accent, mouth (+ "<key>S" shades). Fringe spike tips sit 0.12 above
// the visible eye top (-0.32 hh local, brows stay clear), so the brows (0.2 above the eye centre) stay visible: DESIGN "0.12 above the eyes" read so.
import { INK, n, D2R, clamp, lerp, lerp2, sgn, poly, line, quad, ellipse, shape, smoothD, pathD, inkW, lineW, toScreen, capLocal, skirtPts, hull, uid, P2, headLocal, tubeShade } from "./draw.mjs";
import { tubeOutline } from "../../folklimbs.mjs";

const prop = { H: 5.0, head: 4.5, neck: 3.92, shoulder: 3.78, hip: 2.35, knee: 1.3, ankle: 0.22, sw: 0.46, hw: 0.24, ua: 1.0, fa: 0.92,
  hand: 0.56, foot: 0.68, armW: 0.26, legW: 0.32, neckW: 0.24, hunch: 0 };
const heads = { round: { w: 0.88, chin: 1.06, jaw: 0.45 }, long: { w: 0.82, chin: 1.12, jaw: 0.45 }, wide: { w: 0.88, chin: 0.98, jaw: 0.55 } };
const slots = { head: ["round", "long", "wide"], hair: ["spiky", "bowl", "braids", "bob", "plait", "bobFull", "curls"], face: ["freckles", "toothgap", "plaster", "plain"],
  garment: ["jacket", "tunic", "nightshirt", "school", "nightshawl", "blusa", "fisherboy"], palette: ["red", "mustard", "teal", "cream", "llano", "redskirt", "palenight", "fisherboy"] };
const colours = { skin: "#f3cdb0", skinS: "#e2b89c", hair: "#1d1829", sheen: "#463e66", bot: "#ece0c4", botS: "#d9cba9", shoe: "#f2eff6",
  sole: "#bdb6cc", accent: "#c9a24a", mouth: "#6a2a38" };
// cream = the girl of Hand of Glory (DESIGN 3.1): cream nightshirt + knitted shawl, bare feet in skin, plait hair, hazel iris. The stock brow
// is switched off (brow: "none") and drawn by girlFace() from browC in every state, so her brow states never need a cover-up.
const palettes = { red: { top: "#e8476a", topS: "#bd2f50" }, mustard: { top: "#d9a441", topS: "#b5822e" }, teal: { top: "#2f8f8a", topS: "#216b6c" },
  cream: { top: "#efe6d2", topS: "#cfc3ad", shawl: "#b5532e", shawlS: "#8a3a20", hair: "#6a3a26", hairS: "#4a2618", sheen: "#a8683e", tie: "#f2a93b",
    shoe: "#f3cdb0", shoeS: "#e2b89c", sole: "#e2b89c", brow: "none", browC: "#4a2618", tear: "#dfeaf5" },
  // llano = the girl of El Silbon (11 Dec 2026, DESIGN 2): garment blusa = white blouse (top) + faded teal skirt, 7 ochre neck dots; shoe keys = warm tan skin (bare feet)
  llano: { top: "#f1ebdc", topS: "#cfc6b0", skirt: "#6fa39b", skirtS: "#4f807a", dots: "#c98a2b", shoe: "#c98f62", shoeS: "#a9734c", sole: "#a9734c" },
  // Jorogumo girl (11 Dec 2026, K1, DESIGN 3): redskirt = blusa in white (top) + red skirt (hem band = skirtS), neck dots grey-white; palenight = the nightshirt in pale lilac (accent = the neck trim). Both barefoot: shoe = skin (#f2d6bf / #dcb49c). face value `plain` = no freckles, no teeth, no plaster.
  redskirt: { brow: "#3a2f33", top: "#f4efe6", topS: "#d9d2c8", skirt: "#d23a34", skirtS: "#a3262a", dots: "#d9d2c8", skin: "#f2d6bf", skinS: "#dcb49c", shoe: "#f2d6bf", shoeS: "#dcb49c", sole: "#dcb49c" },
  palenight: { brow: "#3a2f33", top: "#e6e2ee", topS: "#c4c0d6", accent: "#c4c0d6", skin: "#f2d6bf", skinS: "#dcb49c", shoe: "#f2d6bf", shoeS: "#dcb49c", sole: "#dcb49c" },
  // fisherboy = the boy of The Lusca (21 Dec 2026): loose cream shirt, rust shorts, own deep warm skin + black curls, bare feet (shoe = skin)
  fisherboy: { top: "#efe6cf", topS: "#cdbf9f", bot: "#b5432e", botS: "#8a3220", skin: "#9a6844", skinS: "#7c5134", nose: "#6e4630", shoe: "#9a6844", shoeS: "#7c5134", sole: "#7c5134",
    hair: "#1a1420", hairS: "#100c16", sheen: "#3d3350", mouth: "#5a2030", blush: "#c2553f", ankle: "#7c5134", toeLine: "#6e4630" } };

const faceSpec = (id) => ({ eye: [0.24, 0.2], blush: true, calmLids: false, browW: id?.palette === "redskirt" || id?.palette === "palenight" ? 0.02 : 0.04, mouthW: 0.022, earFrom: Math.sin(20 * D2R), ...(id?.palette === "cream" ? { iris: "#6a4a2a" } : {}) });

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
const PL = { X: -0.12, Z: -0.37, y0: 0.06, y1: 1.25, yBack: 0.30 };
function plaitShape(F, c, ctx) {
  const k = F.k, cy = Math.cos(F.yaw * D2R), sy = Math.sin(F.yaw * D2R), bk = clamp((Math.abs(F.yaw) - 100) / 40), xe = PL.X * clamp((150 - Math.abs(F.yaw)) / 30), y0 = lerp(PL.y0, PL.yBack, bk), x = xe * cy + PL.Z * sy, run = ctx.pose.cloth?.run ?? 0, Pp = ctx.R.P;
  const stride = Pp.ankleL && Pp.ankleR ? clamp((Pp.ankleL[0] - Pp.ankleR[0]) / (0.5 * k), -1, 1) : 0;
  const sw = (ctx.pose.plait ?? 12 * run * stride) * D2R, N = 7, len = (PL.y1 - y0 - 0.1) * k / N;
  let pos = F.p(x, y0), ang = 0; const ax = [], Lp = [], Rp = [];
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
  return { s, front: cy < -0.3 };
}
// the two loose fringe strands: one on each visible temple, hanging along the cheek edge (head-local, ny = the face block nod)
function strands(F, c) {
  let s = ""; const ny = nyOf(F);
  for (const side of [-1, 1]) {
    if (side !== F.f && F.as > 0.6) continue;
    const near = side === F.f, xt = F.fcx + side * 0.375 * F.cf, L = near ? 0.17 : 0.11;
    s += line(toScreen(F, [[xt, -0.2 + ny], [xt + side * 0.012, -0.06 + ny], [xt + side * 0.012, L * 0.5 + ny], [xt - side * 0.004, L + ny]]), c.hair, Math.max(1.5, 0.026 * F.k), { smooth: true });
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
  } else if (v === "bob" || v === "bobFull") {
    // straight blunt fringe 0.05 above the brows (brow line -0.29), bob to the jaw (0.40) on both sides and at the back: both ears covered (K2 fix, 10 Dec 2026)
    // bobFull (Jorogumo X5, 11 Dec 2026): the fringe lower edge 0.05 above the UPPER LID (eye centre -0.06, half height 0.1 + the lash line -> -0.235): full and straight between the side locks, the brows (at -0.29) are covered
    const fy = v === "bobFull" ? -0.235 : -0.34;
    const blunt = (F2, tA, tF) => { const y = fy + nyOf(F2); return [[tA[0], y], [tF[0], y]]; };
    out.cap = capLocal(F, { vol: 1.12, side: 0.4, awaySide: 0.4, nape: 0.42, backY: 0.42, fringe: blunt });
    if (k >= 40) out.front += line(toScreen(F, [[-0.3, -0.5], [-0.18, -0.55], [-0.05, -0.57]]), c.sheen, Math.max(1.5, 0.03 * k), { smooth: true });
  } else if (v === "plait") {   // hairline 0.14 higher than the other girls: forehead + brows show (the brows ride up to 0.39 above the eye line in fear)
    out.cap = capLocal(F, { vol: 1.07, side: 0.0, nape: 0.26, backY: 0.04, fringe: -0.44 + nyOf(F), temple: -0.2 + nyOf(F), part: true });
    if (F.back) {   // from behind (|yaw| > 120): hair down to the nape, the lower edge a U from (+-0.42, 0.05) to (0, 0.34); 4 comb lines to the plait root (0, 0.30)
      const vol = 1.07, arc = [];
      for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; arc.push([F.rx * vol * Math.cos(a), Math.min(1.05 * F.ry * vol * Math.sin(a), 0.05)]); }
      const u = [[0.42, 0.05], [0.37, 0.19], [0.22, 0.30], [0, 0.34], [-0.22, 0.30], [-0.37, 0.19], [-0.42, 0.05]];
      out.cap = [...arc, ...u.slice(0, 1), ...u.slice(1, -1), ...u.slice(-1)];
      if (k >= 40) for (const [x0, y0] of [[-0.3, -0.12], [-0.12, -0.38], [0.12, -0.38], [0.3, -0.12]]) out.front += line(toScreen(F, [[x0, y0], [x0 * 0.7, y0 + (0.3 - y0) * 0.5], [0, 0.3]]), c.hairS, lineW(k), { smooth: true });
    }
    const p = plaitShape(F, c, ctx); if (p.front) out.front += p.s; else out.back += p.s;
    if (!F.back) out.front += strands(F, c);
    if (k >= 40) out.front += line(toScreen(F, [[-0.32, -0.3], [-0.22, -0.42], [-0.08, -0.47]]), c.sheen, Math.max(1.5, 0.03 * k), { smooth: true });
  } else if (v === "curls") {   // The Lusca boy (21 Dec 2026): one scalloped cap (11 lobes), 6 inner curl arcs, both ears partly free, every yaw incl. back
    const wob = (F2, tA, tF) => { const ny = nyOf(F2), a = lerp(tA[0], tF[0], 0.5); return [[lerp(tA[0], tF[0], 0.08), -0.4 + ny], [lerp(tA[0], tF[0], 0.27), -0.45 + ny], [a, -0.41 + ny], [lerp(tA[0], tF[0], 0.73), -0.45 + ny], [lerp(tA[0], tF[0], 0.92), -0.4 + ny]]; };
    out.cap = scallopCap(F, capLocal(F, { vol: 1.08, side: -0.14, nape: 0.12, backY: 0.0, fringe: wob, temple: -0.3 + nyOf(F) }), { lobes: 11, amp: 0.07, seed: 3 });
    if (k >= 40) out.front += curlArcs(F, c, 1.08);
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
  if (c.browC && !F.back) s += girlFace(F, c, fb, ctx);
  if (v === "freckles" && k >= 50) {
    for (const side of [-1, 1]) {
      if (side !== f && F.as > 0.6) continue;
      for (const [dx, dy] of [[0.2, 0.08], [0.26, 0.1], [0.23, 0.13]]) s += ellipse(F.p(fb.fx(side * dx), dy + ny), 0.014 * k, 0.012 * k, "#c48a74");
    }
  } else if (v === "toothgap" && !e.fear && !e.up && (e.talk > 0.05 || e.scream)) {   // base v2: teeth only inside an open mouth (talk); they floated in lookUp/fear and hung below the closed lip as buck teeth (Jonny 11 Dec)
    const m = fb.mouth, fs = Math.min(1, 0.55 + e.talk), tw = 0.026 * k * (1 - 0.3 * F.as) * fs, th = 0.028 * k * fs, g = 0.006 * k;   // small, grow with the open mouth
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


// ---------------------------------------------------------------- the girl's 5 face states (Hand of Glory DESIGN 3.1)
// pose.expr = "fakeSleep" | "slit" | "tremble" | "wide" | "shout", or { state, ... } with: slit 0..1 (lid opening, default 1), flame 0..1 (the 4
// flame dots on the iris, default 1), tear (seconds since the tear began: bead grows 10 f, rolls 0.22 hh in 18 f, fades 6 f), t (seconds: the lid
// jitter and the shawl fringe jitter of `tremble`), wing +-1 (the settle side of the fakeSleep tilt). pose() below maps each to a stock state
// (fakeSleep / slit / tremble = closed eyes, wide = fear, shout = scream) and keeps the name in expr.gs; girlFace() draws the rest.
const NEW_GS = { held: { state: "fear" }, wonder: { state: "lookUp", talk: 0.16, up: 0.7 }, look: { state: "calm" } };
const GS = { fakeSleep: { state: "calm", blink: 1 }, slit: { state: "calm", blink: 1 }, tremble: { state: "calm", blink: 1 }, wide: { state: "fear" }, shout: { state: "scream" } };
function pose(p0) {
  const ex = p0.expr, st = typeof ex === "string" ? ex : ex?.state, m = GS[st];
  if (!m) {   // The Lusca (21 Dec 2026): held (wide eyes, closed small mouth), wonder (looks up, mouth a little open), look (calm eyes, e.look / e.up free)
    const nm = NEW_GS[st]; if (!nm) return p0;
    return { ...p0, expr: { ...nm, ...(typeof ex === "object" ? ex : {}), state: nm.state, gs: st } };
  }
  const o = typeof ex === "object" ? ex : {}, h = p0.head ?? {};
  const head = st === "fakeSleep" ? { ...h, nod: h.nod ?? 10, tilt: h.tilt ?? 8 * (o.wing ?? 1) } : h;   // fakeSleep: nod +10, tilt 8 to the settle wing
  return { ...p0, head, expr: { ...o, ...m, gs: st } };
}
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function girlFace(F, c, fb, ctx) {
  const k = F.k, ex = typeof ctx.pose.expr === "object" && ctx.pose.expr ? ctx.pose.expr : {}, gs = ex.gs ?? null, e = ctx.e, sp = ctx.sp, f = F.f, as = F.as, s = F.s, ny = fb.nodY, ey = fb.ey;
  const tl = F.tilt * D2R, rot = (dx, dy) => [dx * Math.cos(tl) - dy * Math.sin(tl), dx * Math.sin(tl) + dy * Math.cos(tl)], at = (p, dx, dy) => { const r = rot(dx, dy); return [p[0] + r[0], p[1] + r[1]]; };
  const fine = !!ctx.fineKind, rect = (x0, x1, y0, y1) => fine ? "" : `<path d="${pathD([F.p(x0, y0), F.p(x1, y0), F.p(x1, y1), F.p(x0, y1)])}" fill="${c.skin}"/>`;
  const frame = Math.floor((ex.t ?? 0) * 30 + 1e-6), burst = gs === "tremble" && frame % 16 < 8, jit = burst ? (hash(Math.floor(frame / 3)) < 0.5 ? -1 : 1) * 0.008 : 0;
  let out = "";
  const hd = smoothD(toScreen(F, headLocal(F)), true, 0.35), hid = uid("gh");   // masks and brows stay inside the head contour (profile: no square notch)
  let br = "";   // brows (the stock brow is off): drawn last, over the eye masks; x spans like the stock brow, y per state (hh, + = down; in = inner end, out = outer end, by = brow height)
  for (const side of [-1, 1]) {
    const near = side === f, B = clamp((0.90 - as) / 0.30), w = sp.eye[0] * (1 - 0.15 * as - 0.45 * as * (side === f ? B : 1 - B));   // F3 A1
    if (!near && Math.abs(F.yaw) > 65) continue;
    const base = ey - 0.23 + (e.blink > 0.5 ? 0.02 : 0);
    let by = base, inD = 0, outD = 0;
    if (e.fear && !e.scream) { by = ey - 0.23; inD = -0.05; }                      // wide / stock fear (F3 D1): lift 0, inner end up 0.05
    if (e.scream) { if (gs === "shout") { by = ey - 0.28; inD = 0.02; } else { by = ey - 0.23; inD = -0.05; } }   // shout: up 0.05, inner ends DOWN 0.02
    if (gs === "fakeSleep") inD = -0.015;
    if (gs === "tremble") inD = -0.04;
    if (e.tearful && c.tearBrow) inD = -0.05;   // opt-in colour key tearBrow (Jersey Devil K2): tearful brows, inner end up 0.05
    if (gs === "slit") { inD = -0.015; if (near) by -= 0.01; }
    const x0 = fb.fx(side * 0.18) - side * 0.1 * (w / sp.eye[0]), x1 = fb.fx(side * 0.18) + side * 0.1 * (w / sp.eye[0]), xm = fb.fx(side * 0.18);
    const b0 = F.p(x0, by + inD), b1 = F.p(x1, by + outD), bm = F.p(xm, by - 0.025 + (inD + outD) / 2);
    br += `<path d="M${n(b0[0])},${n(b0[1])} Q${n(bm[0])},${n(bm[1])} ${n(b1[0])},${n(b1[1])}" fill="none" stroke="${c.browC ?? c.hair}" stroke-width="${n(Math.max(1.5, (sp.browW ?? 0.04) * k))}" stroke-linecap="round"/>`;
  }
  const prof = Math.abs(F.yaw) >= 70, sx = prof ? -f * 0.03 : 0;   // profile: the eye white ends 0.03 inside the contour, the mouth centre sits 0.06 inboard (Fable check 2)
  let blushAgain = false;
  // open eyes (calm / talk / stern, and fear / scream / wide / shout): redrawn by us, not the stock almond. One round upper lid arc, ink 0.018 hh, no corner
  // flick; calm opening 0.12 hh with the stock iris, wide opening x1.3 (0.156) with the iris 1.3 x so the white above and below it is 0.012 hh, pupil 0.4 + glint.
  // F1 spec (11 Dec 2026): iris ellipse ry = (wide 0.275 | 0.21) x Wr, side look 0.30 a, lookUp = her own eye with the iris up 0.12 hh and the pupil a further 0.18 ry;
  // plain blink (no gs): open >= 0.6 open eye, 0.2..0.6 half eye (g = 0.68 hh, sclera #d8cbbf, no glint) or the peek line (g < 3 px), < 0.2 the stock closed arc.
  const Wr = sp.eye[0] * (1 - 0.15 * as) * k, upv = clamp(e.up ?? 0), opn = gs ? 1 : 1 - (e.blink ?? 0), halfE = opn < 0.6;
  if (opn >= 0.2 && (!gs || gs === "wide" || gs === "shout")) for (const q of fb.eyes) {
    const wide = !!e.fear, dir = q.side, xc = fb.fx(q.side * 0.18) + sx, wl = q.w, c0 = at(q.c, sx * k, 0), a = wl * k / 2;
    const xa = xc - dir * (wl / 2 + (wide ? 0.03 : 0.035)), xb = xc + dir * (wl / 2 + 0.05);
    out += rect(Math.min(xa, xb), Math.max(xa, xb), wide ? ey - 0.34 : ey - 0.27, wide ? ey + 0.12 : ey + 0.11);
    if (wide) blushAgain = true;
    const inner = [c0[0] - dir * a, c0[1]], outer = [c0[0] + dir * a, halfE ? c0[1] + 0.01 * k : c0[1] - 0.03 * k], ym = (inner[1] + outer[1]) / 2, hh = (wide ? 0.078 : 0.06) * k, ry = (wide ? 0.275 : 0.21) * Wr, rx = ry * wl * k / Wr, lwG = Math.max(1.2, 0.018 * k);
    const gG = 0.68 * hh, peek = halfE && gG < 3, up = wide ? 0 : upv;
    const topC = halfE ? 2 * (ym + 0.85 * hh - gG - 0.009 * k) - ym : ym - 2 * hh, botC = ym + 1.7 * hh, iy = ym + (wide ? 0 : 0.1 * hh - 0.12 * hh * up), py = iy - 0.18 * ry * up, ix = c0[0] + e.look * 0.30 * a, id = uid("ce");
    if (peek) { out += `<path d="M${n(inner[0])},${n(inner[1])} Q${n(c0[0])},${n(c0[1] + 0.25 * sp.eye[1] * k)} ${n(outer[0])},${n(outer[1])}" fill="none" stroke="${INK}" stroke-width="${n(lwG)}" stroke-linecap="round"/>` +
      `<ellipse cx="${n(ix)}" cy="${n(c0[1] + 0.125 * sp.eye[1] * k + lwG / 2)}" rx="${n(Math.max(1.5, 0.8 * rx))}" ry="${n(Math.max(1.5, 0.5 * lwG))}" fill="${INK}"/>`; continue; }
    const d = `M${n(inner[0])},${n(inner[1])} Q${n(c0[0])},${n(topC)} ${n(outer[0])},${n(outer[1])} Q${n(c0[0])},${n(botC)} ${n(inner[0])},${n(inner[1])} Z`;
    out += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${halfE ? "#d8cbbf" : "#f3ede6"}"/><g clip-path="url(#${id})"><ellipse cx="${n(ix)}" cy="${n(iy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${sp.iris ?? "#6a4a2a"}"/><ellipse cx="${n(ix)}" cy="${n(py)}" rx="${n(rx * 0.4)}" ry="${n(ry * 0.4)}" fill="#0b0710"/>${halfE ? "" : `<ellipse cx="${n(ix + rx * 0.38)}" cy="${n(iy - ry * 0.38)}" rx="${n(Math.max(1, ry * 0.22) * rx / ry)}" ry="${n(Math.max(1, ry * 0.22))}" fill="#fff"/>`}</g>` +
      `<path d="M${n(inner[0])},${n(inner[1])} Q${n(c0[0])},${n(topC)} ${n(outer[0])},${n(outer[1])}" fill="none" stroke="${INK}" stroke-width="${n(lwG)}" stroke-linecap="round"/>` +
      `<path d="M${n(inner[0])},${n(inner[1])} Q${n(c0[0])},${n(botC)} ${n(outer[0])},${n(outer[1])}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1, 0.008 * k))}" stroke-linecap="round" opacity="0.55"/>`;
  }
  if (gs === "tremble" || gs === "slit") for (const q of fb.eyes) {
    const a = q.w * k / 2, dir = q.side, H = sp.eye[1] * k, near = q.side === f;
    if (gs === "slit" && !near) continue;
    const slit = clamp(ex.slit ?? 1);
    if (gs === "slit" && slit < 0.03) continue;
    const xc = fb.fx(q.side * 0.18), wl = q.w;
    out += rect(Math.min(xc - q.side * (wl / 2 + 0.04), xc + q.side * (wl / 2 + 0.07)), Math.max(xc - q.side * (wl / 2 + 0.04), xc + q.side * (wl / 2 + 0.07)), ey - 0.1, ey + 0.12);
    const c0 = q.c, iP = at(c0, -dir * a, 0), oP = at(c0, dir * a, -0.03 * k + (gs === "tremble" ? jit * k : 0)), ctrlL = at(c0, 0, 0.25 * H);
    if (gs === "tremble") {
      out += `<path d="M${n(iP[0])},${n(iP[1] + jit * k)} Q${n(ctrlL[0])},${n(ctrlL[1] + jit * k)} ${n(oP[0])},${n(oP[1])} l${n(dir * 0.03 * k)},${n(-0.02 * k)}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.04 * k))}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const s0 = at(oP, dir * 0.05 * k, -0.012 * k);
      for (const [dx, dy] of [[0.028, -0.02], [0.03, 0.012]]) { const e0 = at(s0, dir * dx * k, dy * k); out += `<path d="M${n(s0[0])},${n(s0[1])} L${n(e0[0])},${n(e0[1])}" stroke="${INK}" stroke-width="${n(Math.max(1.2, 0.02 * k))}" stroke-linecap="round" fill="none"/>`; }
    } else {
      // the slit (Fable check 1): the closed lid line full width, a lens 0.17 wide x 0.035 high on it: eye white #f6ecc0 at both ends (0.04 each), a brown iris
      // band 0.09 wide, pupil 0.03, ONE reflection bar 0.05 x 0.012 with a 4-peak top edge (the flame row), lid ink 0.016
      const op = 0.035 * k * slit, wk = Math.min(1, slit * 2.5), hw = 0.085 * k * wk, t0 = (a - hw) / (2 * a), t1 = 1 - t0;
      const Q = (t) => [(1 - t) ** 2 * iP[0] + 2 * t * (1 - t) * ctrlL[0] + t * t * oP[0], (1 - t) ** 2 * iP[1] + 2 * t * (1 - t) * ctrlL[1] + t * t * oP[1]];
      const dQ = (t) => [2 * ((1 - t) * (ctrlL[0] - iP[0]) + t * (oP[0] - ctrlL[0])), 2 * ((1 - t) * (ctrlL[1] - iP[1]) + t * (oP[1] - ctrlL[1]))];
      const E0 = Q(t0), E1 = Q(t1), g0 = dQ(t0), Cs = [E0[0] + (t1 - t0) / 2 * g0[0], E0[1] + (t1 - t0) / 2 * g0[1]], Cu = [Cs[0], Cs[1] - 2 * op], id = uid("sl");
      const mid = Q(0.5), my0 = mid[1] - op / 2, cx0 = mid[0];
      out += `<path d="M${n(iP[0])},${n(iP[1])} Q${n(ctrlL[0])},${n(ctrlL[1])} ${n(oP[0])},${n(oP[1])}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.03 * k))}" stroke-linecap="round"/>`;
      const d = `M${n(E0[0])},${n(E0[1])} Q${n(Cu[0])},${n(Cu[1])} ${n(E1[0])},${n(E1[1])} Q${n(Cs[0])},${n(Cs[1])} ${n(E0[0])},${n(E0[1])} Z`;
      if (op < 3) { out += `<ellipse cx="${n(cx0)}" cy="${n(mid[1] + Math.max(1.5, 0.03 * k) / 2)}" rx="${n(Math.max(1.5, 0.8 * 0.045 * k * wk))}" ry="${n(Math.max(1.5, 0.5 * Math.max(1.5, 0.03 * k)))}" fill="${INK}"/>`; continue; }
      out += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#d8cbbf"/><g clip-path="url(#${id})"><ellipse cx="${n(cx0)}" cy="${n(my0)}" rx="${n(0.045 * k * wk)}" ry="${n(0.03 * k)}" fill="${sp.iris ?? "#6a4a2a"}"/><circle cx="${n(cx0)}" cy="${n(my0)}" r="${n(0.015 * k * wk)}" fill="#0b0710"/>`;
      const fl = clamp(ex.flame ?? 1);
      if (fl > 0.05) out += `<circle cx="${n(cx0)}" cy="${n(my0)}" r="${n(Math.max(1, 0.007 * k * fl))}" fill="#f8f0b0"/>`;   // one dot on the iris slice (F1)
      const lw = Math.max(1.2, 0.016 * k);
      out += `</g><path d="M${n(E0[0])},${n(E0[1])} Q${n(Cu[0])},${n(Cu[1])} ${n(E1[0])},${n(E1[1])}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round"/><path d="M${n(E0[0])},${n(E0[1])} Q${n(Cs[0])},${n(Cs[1])} ${n(E1[0])},${n(E1[1])}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
    }
  }
  if (blushAgain && !fine && sp.blush && k >= 70) for (const side of [-1, 1]) { if (side !== f && as > 0.6) continue; out += ellipse(F.p(F.fcx + side * 0.25 * F.cf, 0.14 + ny), 0.08 * k * (side === f ? 1 : 1 - 0.5 * as), 0.045 * k, "#f08a96", { op: 0.45 }); }
  // tear (tremble): a drop (pointed top, no ring) at the outer corner of the camera-side eye with a 0.006 wet trail from the lash line; grows, rolls, fades
  if (gs === "tremble" && ex.tear != null && ex.tear >= 0) {
    const q = fb.eyes.find((z) => z.side === (ex.tearSide ?? f)) ?? fb.eyes[0];
    if (q) {
      const tt = ex.tear * 30, grow = clamp(tt / 10), roll = clamp((tt - 10) / 18), fade = 1 - clamp((tt - 28) / 6), dir = q.side, a = q.w * k / 2, r = lerp(0.012, 0.02, grow) * k;
      const ez = roll * roll * (3 - 2 * roll), [px, py] = at(q.c, dir * (a - 0.012 * k), 0.025 * k + 0.22 * k * ez), [lx, ly] = at(q.c, dir * (a - 0.012 * k), -0.02 * k);
      const drop = `M${n(px)},${n(py - 1.7 * r)} C${n(px + 0.3 * r)},${n(py - 1.0 * r)} ${n(px + r)},${n(py - 0.5 * r)} ${n(px + r)},${n(py + 0.2 * r)} A${n(r)},${n(r)} 0 0 1 ${n(px - r)},${n(py + 0.2 * r)} C${n(px - r)},${n(py - 0.5 * r)} ${n(px - 0.3 * r)},${n(py - 1.0 * r)} ${n(px)},${n(py - 1.7 * r)} Z`;
      if (fade > 0) out += `<g opacity="${n(fade)}"><path d="M${n(lx + (px - lx) * clamp(1 - 0.09 * k / Math.max(1, py - ly)))},${n(ly + (py - ly) * clamp(1 - 0.09 * k / Math.max(1, py - ly)))} L${n(px)},${n(py - 1.7 * r)}" stroke="${c.tear ?? "#dfeaf5"}" stroke-width="${n(Math.max(1, 0.006 * k))}" stroke-linecap="round" opacity="0.55"/><path d="${drop}" fill="${c.tear ?? "#dfeaf5"}"/>` + ellipse([px - r * 0.3, py - r * 0.1], r * 0.26, r * 0.26, "#fff2b0") + "</g>";
    }
  }
  // mouth: stock mouth covered, ours drawn: fakeSleep / slit a straight line, tremble pressed with a chin tick, wide pressed 0.09 wide corners down 0.01 + chin tick
  // (breath held), shout the stock oval redrawn; profile (|yaw| >= 70): the mouth centre 0.06 inboard (clipped to the head path with everything else here)
  if (gs && !fine) {   // the fine finish draws its own mouth (fine.mjs)
    const mw = 0.08 * (1 - 0.35 * as), ox = fb.fx(0) + s * 0.03, mx = ox + (prof ? -f * 0.06 : 0), my = fb.my, hw = mw + 0.035;
    const col = c.mouth ?? "#6a2a38", W = Math.max(1.5, (sp.mouthW ?? 0.022) * k), mk = (x, dy) => F.p(mx + x * (1 - 0.35 * as), my + dy);
    const mx0 = Math.min(ox, mx) - hw, mx1 = Math.max(ox, mx) + hw;
    if (gs === "shout") {
      if (prof) {
        out += rect(mx0 - 0.03, mx1 + 0.03, my - 0.15, my + 0.2);
        out += ellipse(F.p(mx, my), 0.075 * k * (1 - 0.45 * as), 0.105 * k, "#5a1f30") + ellipse(F.p(mx, my + 0.055), 0.04 * k * (1 - 0.45 * as), 0.026 * k, "#b8505e");
      }
    } else {
      out += rect(mx0, mx1, my - 0.055, my + 0.14);
      const press = (hwid, drop) => { const a = mk(-hwid, drop), b = mk(hwid, drop), m = mk(0, -drop);
        out += `<path d="M${n(a[0])},${n(a[1])} Q${n(m[0])},${n(m[1])} ${n(b[0])},${n(b[1])}" fill="none" stroke="${col}" stroke-width="${n(W)}" stroke-linecap="round"/>`;
        const t0 = mk(-0.018, 0.12), t1 = mk(0.018, 0.12), tm = mk(0, 0.13);
        out += `<path d="M${n(t0[0])},${n(t0[1])} Q${n(tm[0])},${n(tm[1])} ${n(t1[0])},${n(t1[1])}" fill="none" stroke="${c.skinS}" stroke-width="${n(lineW(k))}" stroke-linecap="round"/>`; };
      if (gs === "wide") press(0.045, 0.005);
      else if (gs === "tremble") press(0.05, 0.011);
      else { const a = mk(-0.06, 0), b = mk(0.06, 0); out += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" fill="none" stroke="${col}" stroke-width="${n(W)}" stroke-linecap="round"/>`; }
    }
  }
  out += br;
  return `<clipPath id="${hid}"><path d="${hd}"/></clipPath><g clip-path="url(#${hid})">${out}</g>`;
}

// ---------------------------------------------------------------- garments

// ---- bare feet (DESIGN 3.1 + Fable check 4; foot >= 120 px): the foot is drawn in skin by the stock leg. Front: 5 rounded toe bumps ON the lower contour
// (big toe 0.10 hh wide on the inner side, then 0.06, 0.055, 0.05, 0.045; skin fill, ink only on their lower arc = no inner outline), 5 nail arcs at k >= 300.
// Side / 3/4: a big-toe lobe 0.04 hh past the tip with a notch behind it + 3 ticks. Ankle bump in skin shade #e2b89c. From behind none. Drawn before the
// nightshirt (the hem covers them); a far foot overlapped by the near one gets none (it would show through the near leg).
function feet(ctx, cY, sY) {
  const { R, k, c, P } = ctx, Pp = R.P; let s = "";
  if (P.foot * k < 120 || cY < -0.3) return s;
  const parts = ["L", "R"].map((S) => R.parts.find((p) => p.name === "foot" + S));
  const box = (p) => { const xs = p.outline.map((q) => q[0]), ys = p.outline.map((q) => q[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
  const cx = (Pp.ankleL[0] + Pp.ankleR[0]) / 2, col = c.toeLine ?? "#c28a70", w = Math.max(1.5, 0.014 * k), ln = (pts, o = {}) => line(pts, col, w, o), iw = Math.max(1.5, 0.02 * k);
  const arcPath = (pts) => `<path d="${smoothD(pts, false, 0.5)}" fill="none" stroke="${INK}" stroke-width="${n(iw)}" stroke-linecap="round"/>`;
  ["L", "R"].forEach((S, i) => {
    const part = parts[i], other = parts[1 - i]; if (!part) return;
    const bx = box(part);
    if (R.far(part) && other) { const b = box(other); if (bx[0] < b[1] && b[0] < bx[1] && bx[2] < b[3] && b[2] < bx[3]) return; }
    const he = P2(Pp["heel" + S]), to = P2(Pp["toe" + S]), an = P2(Pp["ankle" + S]), len = Math.hypot(to[0] - he[0], to[1] - he[1]);
    const front = len < 0.45 * P.foot * k;
    if (front) {
      const inner = sgn(cx - an[0]) || 1, xi = inner > 0 ? bx[1] : bx[0], yB = bx[3], ws = [0.10, 0.06, 0.055, 0.05, 0.045], hs = [0.07, 0.055, 0.052, 0.048, 0.044];
      let x = xi;   // from the inner edge outward; each bump overlaps the last by a quarter
      ws.forEach((wd, j) => {
        const W2 = wd * k, h = hs[j] * k, xcn = x - inner * W2 / 2, ycn = yB - h * 0.42 + j * 0.003 * k, N = 14, top = [], low = [];
        for (let t = 0; t <= N; t++) { const a = Math.PI * t / N; low.push([xcn + Math.cos(a) * W2 / 2, ycn + Math.sin(a) * h / 2 * 1.2]); top.push([xcn - Math.cos(a) * W2 / 2, ycn - Math.sin(a) * h / 2]); }
        s += `<path d="${smoothD([...low, ...top], true, 0.4)}" fill="${c.skin}"/>` + arcPath(low);
        if (k >= 300) s += line([[xcn - W2 * 0.22, ycn - h * 0.05], [xcn, ycn - h * 0.17], [xcn + W2 * 0.22, ycn - h * 0.05]], c.skinS, Math.max(1, 0.006 * k), { smooth: true });
        x -= inner * W2 * 0.78;
      });
    } else {
      const u = [(to[0] - he[0]) / len, (to[1] - he[1]) / len]; if (u[0] < 0) { u[0] = -u[0]; u[1] = -u[1]; }
      let T = null; for (const q of part.outline) if (!T || q[0] * u[0] + q[1] * u[1] > T[0] * u[0] + T[1] * u[1]) T = q;
      const at = (a, b) => [T[0] - u[0] * a * k - u[1] * b * k, T[1] - u[1] * a * k + u[0] * b * k];   // a back along the foot, b toward the sole (down)
      // big-toe lobe: centred 0.015 behind the tip, 0.04 past it; skin fill, ink on the front arc; a notch behind it on the top
      const rx = 0.055, ry = 0.034, lobe = [], front2 = [];
      for (let t = 0; t < 16; t++) { const a = (t / 16) * 2 * Math.PI; lobe.push(at(0.015 - rx * Math.cos(a), -0.01 + ry * Math.sin(a))); }
      for (let t = -5; t <= 5; t++) { const a = (t / 5) * Math.PI * 0.55; front2.push(at(0.015 - rx * Math.cos(a), -0.01 - ry * Math.sin(a))); }
      s += `<path d="${smoothD(lobe, true, 0.5)}" fill="${c.skin}"/>` + arcPath(front2);
      s += `<path d="M${n(at(0.065, -0.05)[0])},${n(at(0.065, -0.05)[1])} L${n(at(0.058, -0.025)[0])},${n(at(0.058, -0.025)[1])}" stroke="${c.skinS}" stroke-width="${n(Math.max(1.2, 0.012 * k))}" stroke-linecap="round"/>`;
      for (const a2 of [0.045, 0.075, 0.105]) s += ln([at(a2, 0.0), at(a2 - 0.006, 0.022)]);   // 3 toe splits: short ticks across the toe end, below the big-toe lobe
    }
    const ab = [an[0] + (front ? -(sgn(cx - an[0]) || 1) * 0.06 * k : -0.02 * k), an[1] - 0.025 * k]; s += `<ellipse cx="${n(ab[0])}" cy="${n(ab[1])}" rx="${n(0.026 * k)}" ry="${n(0.02 * k)}" fill="${c.ankle ?? "#e2b89c"}"/>`;
  });
  return s;
}

// ---- nightshawl (DESIGN 3.1): the elder's shoulder cape at child size (x0.85) as a knitted shawl: crossed and tucked 0.40 below the shoulder line
// (shoulder ring at d 0.13, front point at 0.53), 5 rows of small V stitches (k >= 90), 9 tassels per side (18 round the hem), cross flap in front.
const SHAWL = { W: 0.63, D: 0.37, W2: 0.68, D2: 0.43, bot: 0.47, front: 0.53, back: 0.47, capLen: 0.53 };
function shawlPts(ctx, g, cY, sY) {
  const { B } = ctx, X = (W, D, th) => W * Math.sin(th) * cY + D * Math.cos(th) * sY, ring = (th) => { const cc = Math.cos(th); return g.bot + (cc > 0 ? (g.front - g.bot) * clamp((cY + 0.5) / 0.5) : (g.back - g.bot) * clamp((0.5 - cY) / 0.5)) * cc * cc; };
  const pts = [];
  for (let i = 0; i < 24; i++) { const th = (i / 24) * 2 * Math.PI; pts.push(B.at(-0.05, X(0.19, 0.17, th)), B.at(0.13, X(g.W, g.D, th)), B.at(ring(th), X(g.W2, g.D2, th))); }
  return { pts: hull(pts), X, ring };
}
function shawlSvg(ctx, g, cY, sY) {
  const { k, c, B } = ctx, { pts, X, ring } = shawlPts(ctx, g, cY, sY), d = smoothD(pts, true, 0.3), ex = typeof ctx.pose.expr === "object" && ctx.pose.expr ? ctx.pose.expr : {};
  const fr = ex.gs === "tremble" ? (hash(Math.floor((ex.t ?? 0) * 30 / 3)) < 0.5 ? -1 : 1) * 0.005 * k : 0, tas = 0.06;
  let s = "";
  if (k >= 40) for (let i = 0; i < 18; i++) {   // 18 tassels round the hem: 9 on the near half
    const th = (i + 0.5) / 18 * 2 * Math.PI, dh = Math.PI / 70, a = [B.at(ring(th) - 0.02, X(g.W2, g.D2, th - dh)), B.at(ring(th) - 0.02, X(g.W2, g.D2, th + dh)), B.at(ring(th) + tas, X(g.W2, g.D2, th))];
    a[2] = [a[2][0] + fr, a[2][1]];
    s += poly(a, c.shawl, null, k, { smooth: false, w: Math.max(1, 0.012 * k) });
  }
  s += shape(d, pts, c.shawl, c.shawlS, k, { band: 0.3 });
  if (k >= 70 && cY > 0.15) {
    const [o, e] = (() => { const id = uid("c"); return [`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`, "</g>"]; })(), dF = g.front, sg = (x) => x * cY;
    let inner = "";
    // crossed and tucked: the right panel laps over the left one, its edge running from the right collar to the left hem point
    const flap = [B.at(-0.02, sg(0.1)), B.at(0.13, sg(g.W * 0.98)), B.at(dF - 0.18, sg(g.W2 * 0.8)), B.at(dF + 0.02, sg(-0.14)), B.at(dF - 0.12, sg(-0.3)), B.at(0.16, sg(-0.12))];
    inner += shape(smoothD(flap, true, 0.2), flap, c.shawl, c.shawlS, k, { band: 0.3 });
    if (k >= 90) for (let r = 0; r < 5; r++) {   // 5 rows of small V stitches
      const dd = 0.2 + r * 0.065, half = (0.52 - r * 0.07) * 0.9, nV = Math.max(2, Math.round(half / 0.065));
      for (let j = -nV; j <= nV; j++) { const x = sg(j * 0.065 * 0.95 + (r % 2 ? 0.03 : 0)); inner += line([B.at(dd - 0.022, x - 0.026 * cY), B.at(dd + 0.018, x), B.at(dd - 0.022, x + 0.026 * cY)], c.shawlS, lineW(k), { smooth: false }); }
    }
    s += o + inner + e;
  }
  return s;
}
// the shawl again over each NEAR arm's root (sleeves come out from under it), clipped to a capsule along the upper arm
function shawlCaps(ctx, g, cY, sY) {
  const { R, k, P, fold } = ctx, front = Math.abs(Math.sin((R.Y ?? 0) * D2R)) < 0.3;
  let s = "";
  for (const S of ["L", "R"]) {
    const arm = R.parts.find((p) => p.name === "arm" + S);
    if (fold[S] || (!front && arm && R.far(arm))) continue;
    const sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), m = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1, u = [(el[0] - sh[0]) / m, (el[1] - sh[1]) / m];
    const a = [sh[0] - u[0] * 0.2 * k, sh[1] - u[1] * 0.2 * k], b = [sh[0] + u[0] * g.capLen * k, sh[1] + u[1] * g.capLen * k], w = 2 * P.armW * k, id = uid("c");
    s += `<clipPath id="${id}"><path d="${smoothD(tubeOutline([a, b], [w, w]), true, 0.2)}"/></clipPath><g clip-path="url(#${id})">${shawlSvg(ctx, g, cY, sY)}</g>`;
  }
  return s;
}

// ---- fisherboy (The Lusca boy, 21 Dec 2026): loose cream shirt open at the neck (skin V, two collar flaps, no buttons), elbow sleeves (soft, ending at the elbow),
// hem 0.25 below the hip joints; rust shorts to the knee (pelvis block + two tubes, hem band 0.07 in botS); bare shins + bare feet (feet(): toes from k 176).
// Colour key wet (string 0..1, set by drawLayered when pose.wet > 0): the shorts hem and the shirt hem cling (narrower 8 %, a darker band 0.10), 2 cling folds.
function fisherboy(ctx) {
  const { R, k, P, B, c } = ctx, L = B.L, Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), iw = lineW(k), wet = clamp(Number(c.wet ?? 0)), lw = P.legW * k;
  const W = (d, rows) => { for (let i = 1; i < rows.length; i++) if (d <= rows[i][0]) { const u = (d - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]); return B.wid(lerp(rows[i - 1][1], rows[i][1], u), lerp(rows[i - 1][2], rows[i][2], u)); } return B.wid(rows.at(-1)[1], rows.at(-1)[2]); };
  let skirt = feet(ctx, cY, sY), top = "";
  // shorts: pelvis block under the shirt, then one tube per leg from the hip to 0.10 of the shin past the knee
  const hpL = P2(R.P.hipL), hpR = P2(R.P.hipR), x0 = Math.min(hpL[0], hpR[0]) - 0.66 * lw, x1 = Math.max(hpL[0], hpR[0]) + 0.66 * lw, y0 = Math.min(hpL[1], hpR[1]) - 0.12 * k, y1 = Math.max(hpL[1], hpR[1]) + 0.22 * k;
  const list = [{ axis: [[(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]], widths: [x1 - x0, (x1 - x0) * 0.98], fill: c.bot, shade: c.botS }];
  const legsOrder = R.parts.filter((q) => q.name.startsWith("leg")).map((q) => q.side);
  const hem = [];
  for (const S of legsOrder) {
    const hp = P2(R.P["hip" + S]), kn = P2(R.P["knee" + S]), an = P2(R.P["ankle" + S]), e = lerp2(kn, an, 0.1), m = lerp2(hp, kn, 0.55), cl = 1 - 0.08 * wet;
    list.push({ axis: [hp, m, e], widths: [lw * 1.5, lw * 1.36, lw * 1.28 * cl], fill: c.bot, shade: c.botS, to: e });
    const u = [e[0] - m[0], e[1] - m[1]], ul = Math.hypot(u[0], u[1]) || 1, bs = [e[0] - u[0] / ul * (0.07 + 0.03 * wet) * k, e[1] - u[1] / ul * (0.07 + 0.03 * wet) * k];
    hem.push({ axis: [bs, e], widths: [lw * 1.29 * cl, lw * 1.28 * cl], fill: c.botS, shade: null, from: bs, to: e });
  }
  skirt += clothTubes(list, k) + clothTubes(hem, k);
  // the shirt: loose, hem 0.25 below the hip joints, a little wider than the blusa
  const f0 = 1 - 0.04 * wet, rows = [[-0.06, 0.16, 0.14], [0.06, 0.42, 0.27], [0.16, 0.53, 0.31], [0.5, 0.54 * f0, 0.31], [1.0, 0.54 * f0, 0.32], [L + 0.25, 0.6 * (1 - 0.1 * wet), 0.35]];
  top += poly(B.rows(rows, 0.045), c.top, c.topS, k, { tension: 0.22, band: 0.3 });
  if (wet > 0.05) top += `<path d="${smoothD([B.at(L + 0.14, -W(L + 0.14, rows)), B.at(L + 0.14, W(L + 0.14, rows)), B.at(L + 0.25, W(L + 0.25, rows)), B.at(L + 0.25, -W(L + 0.25, rows))], true, 0.1)}" fill="${c.topS}" opacity="${n(0.7 * wet)}"/>`;
  const nw = B.wid(0.19, 0.16);
  if (cY > 0.2) {   // open neck: a skin V (0.34 deep), the shirt edges as lines, two collar flaps
    const a = B.at(-0.03, sY * 0.12 - nw * cY), b = B.at(-0.03, sY * 0.12 + nw * cY), m = B.at(0.38, sY * 0.28);
    top += `<path d="${smoothD([a, b, m], true, 0.12)}" fill="${c.skin}"/>` + line([a, m, b], INK, Math.max(1.5, 0.026 * k), { smooth: false }) + line([lerp2(a, m, 0.1), lerp2(a, m, 0.9)], c.topS, iw);
    if (k >= 50) for (const sd of [-1, 1]) { const q0 = sd < 0 ? a : b, q1 = B.at(0.06, sY * 0.2 + sd * nw * 1.2 * cY), q2 = lerp2(m, q0, 0.32); top += poly([q0, q1, q2], c.top, c.topS, k, { tension: 0.1, w: Math.max(1.2, 0.02 * k) }); }
    if (k >= 70) top += line([lerp2(m, B.at(L * 0.6, sY * 0.3), 0.15), B.at(L * 0.6, sY * 0.3)], c.topS, iw);
  } else top += line([B.at(-0.02, -nw), B.at(0.05, 0), B.at(-0.02, nw)], c.topS, iw * 1.3, { smooth: true });
  if (k >= 70) top += line([B.at(0.8, -W(0.8, rows) * 0.6), B.at(1.0, -W(0.8, rows) * 0.2), B.at(L + 0.05, -W(0.8, rows) * 0.3)], c.topS, iw, { smooth: true });
  return { legs: "skin", boots: 0, ticks: false, sleeve: { fill: "top", shade: "topS", to: 0.02, soft: true }, top, skirt, capsFar: "", capsMid: "", over: "" };
}
function outfit(ctx) {
  if (ctx.id.garment === "fisherboy") return fisherboy(ctx);
  const { R, k, P, B, c, id } = ctx, g = id.garment, Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), L = B.L;
  const joro = id.palette === "redskirt" || id.palette === "palenight", sleeve = { fill: "top", shade: "topS", ...(joro ? { soft: true } : {}) }, iw = lineW(k);   // joro: soft sleeve (the cap follows the shoulder slope, level with it)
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
  if (g === "blusa") {   // El Silbon girl (11 Dec 2026, DESIGN 2): loose blouse to the hip, round neck with 7 ochre dots, elbow sleeves; plain skirt to mid shin, hem band 0.08; bare feet
    const sp = skirtPts(R, k, B, P, { from: 0.9, wTop: 0.42, wHip: 0.52, hemW: 0.5, hemU: 0.5, cloth: ctx.pose.cloth, fill: [c.skirt, c.skirtS] });
    skirt += poly(sp, c.skirt, c.skirtS, k, { tension: 0.25, band: 0.3 });
    const row = (e) => [[lerp(sp[3][0], sp[2][0], Math.min(1, e * k / Math.max(1, sp[3][1] - sp[2][1]))), sp[3][1] - e * k], ...[4, 5, 6].map((i) => [sp[i][0], sp[i][1] - e * k]), [lerp(sp[7][0], sp[8][0], Math.min(1, e * k / Math.max(1, sp[7][1] - sp[8][1]))), sp[7][1] - e * k]];
    skirt += `<path d="${smoothD([...row(0.01), ...row(0.09).slice().reverse()], true, 0.2)}" fill="${c.skirtS}"/>`;
    const rows = [[-0.06, 0.16, 0.14], [0.06, 0.4, 0.26], [0.16, 0.5, 0.3], [0.5, 0.5, 0.3], [1.0, 0.5, 0.31], [L + 0.1, 0.54, 0.33]];
    top += poly(B.rows(rows, 0.03), c.top, c.topS, k, { tension: 0.22, band: 0.3 });
    if (cY > 0.2 && k >= 50) {   // neckline + 7 ochre dots on it (a quadratic through the neck sides and the front point, the dots 0.05 under the line)
      const a = B.at(-0.02, sY * 0.12 - 0.11 * cY), m = front(0.14, 0.2), b = B.at(-0.02, sY * 0.12 + 0.11 * cY), ct = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2];
      top += line([a, m, b], c.topS, iw * 1.3, { smooth: true });
      for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, q = [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * ct[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * ct[1] + u * u * b[1] + 0.05 * k]; top += ellipse(q, Math.max(1.2, 0.024 * k), Math.max(1.2, 0.024 * k), c.dots); }
    }
    return { legs: "skin", boots: 0, ticks: false, sleeve: { fill: "top", shade: "topS", to: 0.02, soft: true }, top, skirt, capsFar: "", capsMid: "", over };
  }
  if (g === "school") {   // navy school dress (K2 fix): the nightshirt rules above the hip, then an A-line skirt, hem 1.35 x hip width, 5 pleat lines, no neck trim
    const pts = skirtPts(R, k, B, P, { from: 0.04, wTop: 0.42, wHip: 0.5, hemW: 0.52, hemU: 0.12, fill: [c.top, c.topS], cloth: ctx.pose.cloth });
    const hipH = Math.abs(pts[9][0] - pts[1][0]) / 2, hemH = Math.abs(pts[7][0] - pts[3][0]) / 2 || 1, cx = (pts[3][0] + pts[7][0]) / 2, sc = clamp(1.35 * hipH / hemH, 1, 1.7);
    const hm = [3, 4, 5, 6, 7].map((i) => [cx + (pts[i][0] - cx) * sc, pts[i][1]]);
    const out2 = [pts[0], pts[1], lerp2(pts[1], hm[0], 0.5), ...hm, lerp2(pts[9], hm[4], 0.5), pts[9], pts[10]];
    skirt += poly(out2, c.top, c.topS, k, { tension: 0.25, band: 0.3 });
    if (k >= 50) for (const u of [0.1, 0.3, 0.5, 0.7, 0.9]) {
      const a = lerp2(pts[1], pts[9], u), fi = u * 4, i0 = Math.min(3, Math.floor(fi)), b = lerp2(hm[i0], hm[i0 + 1], fi - i0);
      skirt += line([lerp2(a, b, 0.06), lerp2(a, b, 0.9)], c.topS, iw);
    }
    return { legs: "skin", boots: 0, ticks: false, sleeve, top, skirt, capsFar: "", capsMid: "", over };
  }
  // knee nightshirt: one piece on the skirt rules (shoulder to just below the knee), round neck trim, bare shins
  // opt-in colour key hemLong (hh, number; Jersey Devil K2, 11 Dec 2026): the hem hangs that far above the floor (0.25 = ankle length); absent = unchanged
  const pts = skirtPts(R, k, B, P, { from: 0.04, wTop: 0.42, wHip: 0.5, hemW: 0.52, hemU: 0.12, fill: [c.top, c.topS], cloth: ctx.pose.cloth, ...(c.hemLong ? { floor: Number(c.hemLong) } : {}) });
  if (g === "nightshawl") skirt += feet(ctx, cY, sY);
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
  if (g === "nightshawl") { top += shawlSvg(ctx, SHAWL, cY, sY); over += shawlCaps(ctx, SHAWL, cY, sY); }
  return { legs: "skin", boots: 0, ticks: false, sleeve, top, skirt, capsFar: "", capsMid: "", over };
}


// ================================================================ The Lusca people (21 Dec 2026, B4): helpers shared with man.mjs
// scallopCap(F, cap, { lobes, amp, seed }): a capLocal() cap whose OUTER arc (front / 3/4 / profile: its first 15 points) or whole outline (back view)
// is rebuilt as `lobes` rounded scallops with cusps between, each lobe amp x (0.8..1.2 seeded) hh out along the radius from the head centre. The
// hairline (the rest of the points) is untouched. Deterministic (hash).
export function scallopCap(F, cap, o) {
  const lob = o.lobes, amp = o.amp, seed = o.seed ?? 0, per = o.per ?? 8, back = F.back, arcN = back ? cap.length : 15;
  const src = back ? [...cap, cap[0]] : cap.slice(0, arcN), tail = back ? [] : cap.slice(arcN), cum = [0];
  for (let i = 1; i < src.length; i++) cum.push(cum[i - 1] + Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]));
  const total = cum.at(-1) || 1, S = lob * per, out = [];
  for (let i = 0; i < (back ? S : S + 1); i++) {
    const u = i / S, d = u * total; let j = 1; while (j < src.length - 1 && cum[j] < d) j++;
    const t = (d - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1), p = [lerp(src[j - 1][0], src[j][0], t), lerp(src[j - 1][1], src[j][1], t)];
    const li = Math.min(lob - 1, Math.floor(u * lob)), ph = u * lob - li, off = amp * (0.8 + 0.4 * hash(li + seed)) * Math.pow(Math.max(0, Math.sin(Math.PI * ph)), 0.55), r = Math.hypot(p[0], p[1]) || 1;
    out.push([p[0] + (p[0] / r) * off, p[1] + (p[1] / r) * off]);
  }
  return back ? out : out.concat(tail);
}
// curlArcs(F, c, vol): 6 open C-shaped curl strokes on the hair dome, placed by (longitude, latitude) so they turn with the head; a stroke shows while
// its longitude faces the camera (cos > 0.2) and is foreshortened by that cos. Colour c.sheen.
const CURLS = [[-45, 64, 40], [20, 72, 200], [75, 56, 310], [135, 46, 120], [200, 58, 20], [-105, 44, 260]];
export function curlArcs(F, c, vol = 1.08) {
  let s = "";
  for (const [lon, lat, a0] of CURLS) {
    const L = (lon + F.yaw) * D2R, cz = Math.cos(L); if (cz < 0.2) continue;
    const la = lat * D2R, X = F.rx * vol * Math.cos(la) * Math.sin(L), Y = -1.05 * F.ry * vol * Math.sin(la) + 0.05, r = 0.062, pts = [];
    for (let i = 0; i <= 6; i++) { const a = (a0 + i * 42) * D2R; pts.push(F.p(X + r * Math.cos(a) * (0.35 + 0.65 * cz), Y + r * Math.sin(a))); }
    s += line(pts, c.sheen, Math.max(1.5, 0.026 * F.k), { smooth: true });
  }
  return s;
}
// brow fix for the stock face (a face slot draws it after faceSvg): the stock brows are painted out in skin (+2 px) and redrawn raised by `lift` hh, the
// inner end `inUp` more, the outer end `out` lower, same x span and x clamp as faceSvg. o = { lift, inUp, out }.
export function browFix(F, c, fb, ctx, o) {
  const k = F.k, sp = ctx.sp, e = ctx.e, f = F.f, as = F.as, fx = fb.fx, ey = fb.ey, w0 = sp.eye[0], bw = Math.max(1.5, (sp.browW ?? 0.04) * k);
  let s = "";
  for (const side of [-1, 1]) {
    const Bq = clamp((0.90 - as) / 0.30), w = w0 * (1 - 0.15 * as - 0.45 * as * (side === f ? Bq : 1 - Bq));
    if (side !== f && Math.abs(F.yaw) > 65) continue;
    const by = ey - 0.23 + (e.blink > 0.5 ? 0.02 : 0), in0 = e.fear ? 0.05 : e.tearful ? 0.05 : (sp.browIn ?? 0);
    const bx0 = fx(side * 0.18) - side * 0.1 * (w / w0); let bx1 = fx(side * 0.18) + side * 0.1 * (w / w0);
    if (side === f && as >= 0.02) { const xLim = F.rx * Math.sqrt(Math.max(0, 1 - (by / (1.05 * F.ry)) ** 2)) - 0.02; bx1 = f * Math.min(f * bx1, xLim); if (Math.abs(bx1 - bx0) < 0.04) continue; }
    const d = (lift, inUp, out) => { const b0 = F.p(bx0, by - inUp - lift), b1 = F.p(bx1, by - lift + out), bm = F.p((bx0 + bx1) / 2, by - 0.025 - inUp / 2 - lift + out / 2); return `M${n(b0[0])},${n(b0[1])} Q${n(bm[0])},${n(bm[1])} ${n(b1[0])},${n(b1[1])}`; };
    s += `<path d="${d(0, in0, 0)}" fill="none" stroke="${c.skin}" stroke-width="${n(bw + 2.5)}" stroke-linecap="round"/><path d="${d(o.lift ?? 0, o.inUp ?? 0, o.out ?? 0)}" fill="none" stroke="${c.brow ?? c.hair}" stroke-width="${n(bw)}" stroke-linecap="round"/>`;
  }
  return s;
}
// mouth fix: the stock mouth is painted out in skin, then `kind` is drawn: "held" = a short flat closed line (breath held), "tender" = a small closed smile
// with the corners up a little (Papa's tender look, a small sad smile). Skin cover = an ellipse 0.1 x 0.08 hh round the mouth centre.
export function mouthFix(F, c, fb, kind) {
  const k = F.k, as = F.as, mc = fb.mouth, w = (kind === "held" ? 0.05 : 0.058) * (1 - 0.35 * as) * k, lw = Math.max(1.5, 0.022 * k);
  let s = ellipse([mc[0], mc[1] + 0.005 * k], 0.1 * k * (1 - 0.3 * as), 0.085 * k, c.skin);
  s += kind === "held" ? quad([mc[0] - w, mc[1]], [mc[0], mc[1] + 0.006 * k], [mc[0] + w, mc[1]], c.mouth, lw)
    : quad([mc[0] - w, mc[1] - 0.014 * k], [mc[0], mc[1] + 0.036 * k], [mc[0] + w, mc[1] - 0.014 * k], c.mouth, lw);
  return s;
}
// the face slot of the Lusca people: the gs states held / wonder / tender (pose hook above and in man.mjs) add brows and mouth to the stock face
export function exprFix(F, c, fb, ctx) {
  const ex = ctx.pose.expr, gs = typeof ex === "object" && ex ? ex.gs : null;
  if (!gs || F.back) return "";
  if (gs === "held") return browFix(F, c, fb, ctx, { lift: 0.03, inUp: 0.02 }) + (ctx.id.face === "beard" ? "" : mouthFix(F, c, fb, "held"));   // a beard draws its own mouth (man.mjs mouthSvg)
  if (gs === "wonder") return browFix(F, c, fb, ctx, { lift: 0.05, inUp: 0.015 });
  if (gs === "tender") return browFix(F, c, fb, ctx, { lift: -0.005, inUp: 0.06, out: 0.02 });
  return "";
}
// shorts / trousers worn over bare legs (The Lusca): ink first, then fills with the stock tube shade. list = [{ axis, widths, fill, shade, from, to }] (screen px).
// from / to (points on the axis, optional): the tube is cut flat across its axis there (a hem, a cuff edge) instead of the round tube end; the cut gets an ink line.
export function clothTubes(list, k) {
  let s = "", ink = "", fill = "";
  const cut = (t) => {
    if (!t.from && !t.to) return [(x) => x, (x) => x, ""];
    const a = t.axis, u0 = a.at(-1)[0] - a[0][0], u1 = a.at(-1)[1] - a[0][1], ul = Math.hypot(u0, u1) || 1, u = [u0 / ul, u1 / ul], v = [-u[1], u[0]], B = 4 * Math.max(...t.widths) + 4 * k, id = uid("ct");
    const p0 = t.from ?? [a[0][0] - u[0] * 20 * k, a[0][1] - u[1] * 20 * k], p1 = t.to ?? [a.at(-1)[0] + u[0] * 20 * k, a.at(-1)[1] + u[1] * 20 * k];
    const q = [[p0[0] + v[0] * B, p0[1] + v[1] * B], [p1[0] + v[0] * B, p1[1] + v[1] * B], [p1[0] - v[0] * B, p1[1] - v[1] * B], [p0[0] - v[0] * B, p0[1] - v[1] * B]];
    const wE = t.widths.at(-1), edge = (p) => `<path d="M${n(p[0] + v[0] * wE * 0.5)},${n(p[1] + v[1] * wE * 0.5)} L${n(p[0] - v[0] * wE * 0.5)},${n(p[1] - v[1] * wE * 0.5)}" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linecap="butt"/>`;
    return [(x) => `<g clip-path="url(#${id})">${x}</g>`, (x) => x, `<clipPath id="${id}"><path d="${pathD(q)}"/></clipPath>`, (t.to ? edge(t.to) : "") + (t.from ? edge(t.from) : "")];
  };
  for (const t of list) {
    const [wrap, , defs, edges] = cut(t), od = smoothD(tubeOutline(t.axis, t.widths), true, 0.2);
    ink += defs + wrap(`<path d="${od}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>`) + (edges ?? "");
    fill += wrap(`<path d="${od}" fill="${t.fill}"/>` + (t.shade ? tubeShade(t.axis, t.widths, t.shade) : ""));
  }
  return ink + fill;
}

const face2 = (F, c, fb, ctx) => face(F, c, fb, ctx) + exprFix(F, c, fb, ctx);
export default { prop, heads, slots, colours, palettes, faceSpec, hair, face: face2, outfit, pose };

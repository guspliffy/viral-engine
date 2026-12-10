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
import { INK, n, D2R, clamp, lerp, lerp2, sgn, poly, line, ellipse, shape, smoothD, pathD, inkW, lineW, toScreen, capLocal, skirtPts, hull, uid, P2, headLocal } from "./draw.mjs";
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
const PL = { X: -0.12, Z: -0.37, y0: 0.06, y1: 1.25 };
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
  } else if (v === "plait") {   // hairline 0.14 higher than the other girls: forehead + brows show (the brows ride up to 0.39 above the eye line in fear)
    out.cap = capLocal(F, { vol: 1.07, side: 0.0, nape: 0.26, backY: 0.04, fringe: -0.44 + nyOf(F), temple: -0.2 + nyOf(F), part: true });
    const p = plaitShape(F, c, ctx); if (p.front) out.front += p.s; else out.back += p.s;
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
  if (c.browC && !F.back) s += girlFace(F, c, fb, ctx);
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


// ---------------------------------------------------------------- the girl's 5 face states (Hand of Glory DESIGN 3.1)
// pose.expr = "fakeSleep" | "slit" | "tremble" | "wide" | "shout", or { state, ... } with: slit 0..1 (lid opening, default 1), flame 0..1 (the 4
// flame dots on the iris, default 1), tear (seconds since the tear began: bead grows 10 f, rolls 0.22 hh in 18 f, fades 6 f), t (seconds: the lid
// jitter and the shawl fringe jitter of `tremble`), wing +-1 (the settle side of the fakeSleep tilt). pose() below maps each to a stock state
// (fakeSleep / slit / tremble = closed eyes, wide = fear, shout = scream) and keeps the name in expr.gs; girlFace() draws the rest.
const GS = { fakeSleep: { state: "calm", blink: 1 }, slit: { state: "calm", blink: 1 }, tremble: { state: "calm", blink: 1 }, wide: { state: "fear" }, shout: { state: "scream" } };
function pose(p0) {
  const ex = p0.expr, st = typeof ex === "string" ? ex : ex?.state, m = GS[st];
  if (!m) return p0;
  const o = typeof ex === "object" ? ex : {}, h = p0.head ?? {};
  const head = st === "fakeSleep" ? { ...h, nod: h.nod ?? 10, tilt: h.tilt ?? 8 * (o.wing ?? 1) } : h;   // fakeSleep: nod +10, tilt 8 to the settle wing
  return { ...p0, head, expr: { ...o, ...m, gs: st } };
}
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function girlFace(F, c, fb, ctx) {
  const k = F.k, ex = typeof ctx.pose.expr === "object" && ctx.pose.expr ? ctx.pose.expr : {}, gs = ex.gs ?? null, e = ctx.e, sp = ctx.sp, f = F.f, as = F.as, s = F.s, ny = fb.nodY, ey = fb.ey;
  const tl = F.tilt * D2R, rot = (dx, dy) => [dx * Math.cos(tl) - dy * Math.sin(tl), dx * Math.sin(tl) + dy * Math.cos(tl)], at = (p, dx, dy) => { const r = rot(dx, dy); return [p[0] + r[0], p[1] + r[1]]; };
  const rect = (x0, x1, y0, y1) => `<path d="${pathD([F.p(x0, y0), F.p(x1, y0), F.p(x1, y1), F.p(x0, y1)])}" fill="${c.skin}"/>`;
  const frame = Math.floor((ex.t ?? 0) * 30 + 1e-6), burst = gs === "tremble" && frame % 16 < 8, jit = burst ? (hash(Math.floor(frame / 3)) < 0.5 ? -1 : 1) * 0.008 : 0;
  let out = "";
  const hd = smoothD(toScreen(F, headLocal(F)), true, 0.35), hid = uid("gh");   // masks and brows stay inside the head contour (profile: no square notch)
  let br = "";   // brows (the stock brow is off): drawn last, over the eye masks; x spans like the stock brow, y per state (hh, + = down; in = inner end, out = outer end, by = brow height)
  for (const side of [-1, 1]) {
    const near = side === f, w = sp.eye[0] * (near || as < 0.02 ? 1 - 0.15 * as : 1 - 0.6 * as);
    if (!near && Math.abs(F.yaw) > 65) continue;
    const base = ey - 0.23 + (e.blink > 0.5 ? 0.02 : 0);
    let by = base, inD = 0, outD = 0;
    if (e.fear && !e.scream) { by = ey - 0.30; inD = -0.03; }                      // wide / stock fear: up 0.07 (+ inner 0.03)
    if (e.scream) { if (gs === "shout") { by = ey - 0.28; inD = 0.02; } else { by = ey - 0.30; inD = -0.03; } }   // shout: up 0.05, inner ends DOWN 0.02
    if (gs === "fakeSleep") inD = -0.015;
    if (gs === "tremble") inD = -0.04;
    if (gs === "slit") { inD = -0.015; if (near) by -= 0.01; }
    const x0 = fb.fx(side * 0.18) - side * 0.1 * (w / sp.eye[0]), x1 = fb.fx(side * 0.18) + side * 0.1 * (w / sp.eye[0]), xm = fb.fx(side * 0.18);
    const b0 = F.p(x0, by + inD), b1 = F.p(x1, by + outD), bm = F.p(xm, by - 0.025 + (inD + outD) / 2);
    br += `<path d="M${n(b0[0])},${n(b0[1])} Q${n(bm[0])},${n(bm[1])} ${n(b1[0])},${n(b1[1])}" fill="none" stroke="${c.browC ?? c.hair}" stroke-width="${n(Math.max(1.5, (sp.browW ?? 0.04) * k))}" stroke-linecap="round"/>`;
  }
  // calm / talk / stern open eyes: the stock iris sits at the lid (whites below, reads "looking up"); hers sits mid-eye. lookUp, fear, scream stay stock
  if (!gs && !e.fear && !e.up) for (const q of fb.eyes) {
    const dir = q.side, xc = fb.fx(q.side * 0.18), wl = q.w;
    out += rect(Math.min(xc - dir * (wl / 2 + 0.035), xc + dir * (wl / 2 + 0.05)), Math.max(xc - dir * (wl / 2 + 0.035), xc + dir * (wl / 2 + 0.05)), ey - 0.27, ey + 0.11);
    const a = q.w * k / 2, H = sp.eye[1] * k, c0 = q.c, inner = [c0[0] - dir * a, c0[1]], outer = [c0[0] + dir * a, c0[1] - 0.03 * k], top = c0[1] - 1.1 * H, bot = c0[1] + 0.9 * H, id = uid("ce");
    const d = `M${n(inner[0])},${n(inner[1])} Q${n(c0[0])},${n(top)} ${n(outer[0])},${n(outer[1])} Q${n(c0[0])},${n(bot)} ${n(inner[0])},${n(inner[1])} Z`;
    const r = 0.21 * q.w * k, lidY = (inner[1] + 2 * top + outer[1]) / 4, baseY = (inner[1] + 2 * bot + outer[1]) / 4, iy = (lidY + baseY) / 2 + 0.1 * r, ix = c0[0] + e.look * 0.45 * a;
    out += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#f3ede6"/><g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(r)}" fill="${sp.iris ?? "#6a4a2a"}"/><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(r * 0.45)}" fill="#0b0710"/><circle cx="${n(ix + r * 0.35)}" cy="${n(iy - r * 0.35)}" r="${n(Math.max(1, r * 0.25))}" fill="#fff"/></g>` +
      `<path d="M${n(inner[0])},${n(inner[1])} Q${n(c0[0])},${n(top)} ${n(outer[0])},${n(outer[1])} l${n(dir * 0.03 * k)},${n(-0.02 * k)}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.04 * k))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (gs === "tremble" || gs === "slit") for (const q of fb.eyes) {
    const a = q.w * k / 2, dir = q.side, H = sp.eye[1] * k, inner = [q.c[0], q.c[1]], near = q.side === f;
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
      const op = 0.035 * k * slit, up = [ctrlL[0], ctrlL[1] - 2 * op], id = uid("sl"), midY = c0[1] + 0.0175 * k - op / 2, r = 0.07 * k;
      const d = `M${n(iP[0])},${n(iP[1])} Q${n(up[0])},${n(up[1])} ${n(oP[0])},${n(oP[1])} Q${n(ctrlL[0])},${n(ctrlL[1])} ${n(iP[0])},${n(iP[1])} Z`;
      const cy0 = midY, cx0 = c0[0];
      out += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#f3ede6"/><g clip-path="url(#${id})"><circle cx="${n(cx0)}" cy="${n(cy0)}" r="${n(r)}" fill="${sp.iris ?? "#6a4a2a"}"/><circle cx="${n(cx0)}" cy="${n(cy0)}" r="${n(r * 0.45)}" fill="#0b0710"/>`;
      const fl = clamp(ex.flame ?? 1);
      if (fl > 0.05) for (let i = 0; i < 4; i++) { out += `<circle cx="${n(cx0 + (-0.06 + i * 0.03) * k * dir)}" cy="${n(cy0 - 0.004 * k)}" r="${n(0.011 * k * fl)}" fill="#f8f0b0"/>`; }
      out += `</g><path d="M${n(iP[0])},${n(iP[1])} Q${n(up[0])},${n(up[1])} ${n(oP[0])},${n(oP[1])}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.016 * k))}" stroke-linecap="round"/><path d="M${n(iP[0])},${n(iP[1])} Q${n(ctrlL[0])},${n(ctrlL[1])} ${n(oP[0])},${n(oP[1])}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.028 * k))}" stroke-linecap="round"/>`;
    }
  }
  // tear (tremble): a bead at the outer corner of the camera-side eye, grows, rolls down the cheek, fades
  if (gs === "tremble" && ex.tear != null && ex.tear >= 0) {
    const q = fb.eyes.find((z) => z.side === (ex.tearSide ?? f)) ?? fb.eyes[0];
    if (q) {
      const tt = ex.tear * 30, grow = clamp(tt / 10), roll = clamp((tt - 10) / 18), fade = 1 - clamp((tt - 28) / 6), dir = q.side, a = q.w * k / 2, r = lerp(0.012, 0.02, grow) * k;
      const ez = roll * roll * (3 - 2 * roll), [px, py] = at(q.c, dir * (a - 0.012 * k), 0.025 * k + 0.22 * k * ez);
      if (fade > 0) out += `<g opacity="${n(fade)}">` + ellipse([px, py], r * 0.85, r * (1 + 0.25 * roll), c.tear ?? "#dfeaf5", { stroke: "#9fb0c8", sw: Math.max(1, 0.006 * k) }) + ellipse([px - r * 0.25, py - r * 0.3], r * 0.28, r * 0.28, "#fff2b0") + "</g>";
    }
  }
  // mouth: stock mouth covered, ours drawn (wide / shout keep the stock fear / scream picture, except wide's closed oval)
  if (gs && gs !== "shout") {
    const mw = 0.08 * (1 - 0.35 * as), mx = fb.fx(0) + s * 0.03, my = fb.my, hw = mw + 0.035;
    out += rect(mx - hw, mx + hw, my - 0.055, my + 0.08);
    const mc = F.p(mx, my), col = c.mouth ?? "#6a2a38", W = Math.max(1.5, (sp.mouthW ?? 0.022) * k), mk = (x, dy) => F.p(mx + x * (1 - 0.35 * as), my + dy);
    if (gs === "wide") out += ellipse(F.p(mx, my + 0.005), 0.025 * k * (1 - 0.3 * as), 0.02 * k, col, { stroke: "#4a1a28", sw: Math.max(1, 0.01 * k) });
    else if (gs === "tremble") {
      const a = mk(-0.05, 0.011), b = mk(0.05, 0.011), m = mk(0, -0.011);
      out += `<path d="M${n(a[0])},${n(a[1])} Q${n(m[0])},${n(m[1])} ${n(b[0])},${n(b[1])}" fill="none" stroke="${col}" stroke-width="${n(W)}" stroke-linecap="round"/>`;
      const t0 = mk(-0.018, 0.12), t1 = mk(0.018, 0.12), tm = mk(0, 0.13);
      out += `<path d="M${n(t0[0])},${n(t0[1])} Q${n(tm[0])},${n(tm[1])} ${n(t1[0])},${n(t1[1])}" fill="none" stroke="${c.skinS}" stroke-width="${n(lineW(k))}" stroke-linecap="round"/>`;
    } else { const a = mk(-0.06, 0), b = mk(0.06, 0); out += `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" fill="none" stroke="${col}" stroke-width="${n(W)}" stroke-linecap="round"/>`; }
  }
  out += br;
  return `<clipPath id="${hid}"><path d="${hd}"/></clipPath><g clip-path="url(#${hid})">${out}</g>`;
}

// ---------------------------------------------------------------- garments

// ---- bare feet (DESIGN 3.1; foot >= 120 px): the foot is drawn in skin by the stock leg; here, as skin-tone lines inside its silhouette: a big-toe
// arch + one four-toe arch with 3 ticks, and an ankle bump. Front view: the arches sit on the lower edge, big toe on the inner side; side / 3/4:
// the big-toe split runs back from the tip, 3 ticks below it; from behind none. Drawn before the nightshirt (the hem covers them); a far foot
// overlapped by the near one gets none (it would show through the near leg).
function feet(ctx, cY, sY) {
  const { R, k, c, P } = ctx, Pp = R.P; let s = "";
  if (P.foot * k < 120 || cY < -0.3) return s;
  const parts = ["L", "R"].map((S) => R.parts.find((p) => p.name === "foot" + S));
  const box = (p) => { const xs = p.outline.map((q) => q[0]), ys = p.outline.map((q) => q[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
  const cx = (Pp.ankleL[0] + Pp.ankleR[0]) / 2, col = "#c28a70", w = Math.max(1.5, 0.014 * k), ln = (pts, o = {}) => line(pts, col, w, o);
  ["L", "R"].forEach((S, i) => {
    const part = parts[i], other = parts[1 - i]; if (!part) return;
    const bx = box(part);
    if (R.far(part) && other) { const b = box(other); if (bx[0] < b[1] && b[0] < bx[1] && bx[2] < b[3] && b[2] < bx[3]) return; }
    const he = P2(Pp["heel" + S]), to = P2(Pp["toe" + S]), an = P2(Pp["ankle" + S]), len = Math.hypot(to[0] - he[0], to[1] - he[1]);
    if (len < 0.45 * P.foot * k) {   // front view
      const inner = sgn(cx - an[0]) || 1, xi = inner > 0 ? bx[1] : bx[0], xo = inner > 0 ? bx[0] : bx[1], yB = bx[3], Wf = Math.abs(xi - xo), xb = xi - inner * 0.42 * Wf, pk = 0.075 * k;
      s += ln([[xi - inner * 0.03 * k, yB - 0.03 * k], [xi - inner * 0.1 * Wf, yB - pk], [xb, yB - pk * 0.8], [xb, yB - 0.01 * k]], { smooth: true });
      s += ln([[xb, yB - pk * 0.6], [lerp(xb, xo, 0.5), yB - pk * 0.55], [xo + inner * 0.04 * k, yB - 0.035 * k]], { smooth: true });
      for (const t of [0.28, 0.52, 0.76]) { const x = lerp(xb, xo, t); s += ln([[x, yB - pk * 0.5], [x, yB - 0.012 * k]]); }
    } else {
      const u = [(to[0] - he[0]) / len, (to[1] - he[1]) / len]; if (u[0] < 0) { u[0] = -u[0]; u[1] = -u[1]; }
      let T = null; for (const q of part.outline) if (!T || q[0] * u[0] + q[1] * u[1] > T[0] * u[0] + T[1] * u[1]) T = q;
      const at = (a, b) => [T[0] - u[0] * a * k - u[1] * b * k * -1, T[1] - u[1] * a * k + u[0] * b * k * -1];   // a back along the foot, b toward the sole (down)
      s += ln([at(0.012, 0.035), at(0.05, 0.036), at(0.095, 0.03)], { smooth: true });
      for (const [a, b] of [[0.02, 0.06], [0.026, 0.085], [0.04, 0.105]]) s += ln([at(a, b), at(a + 0.04, b - 0.002)]);
    }
    const ab = [an[0] + (len < 0.45 * P.foot * k ? -(sgn(cx - an[0]) || 1) * 0.06 * k : -0.02 * k), an[1] - 0.025 * k]; s += `<ellipse cx="${n(ab[0])}" cy="${n(ab[1])}" rx="${n(0.026 * k)}" ry="${n(0.02 * k)}" fill="${c.skinS}" opacity="0.7"/>`;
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

export default { prop, heads, slots, colours, palettes, faceSpec, hair, face, outfit, pose };

// Folklore stock cast: the WOMAN (35), Fable DESIGN.md 9 Dec 2026 section 2 "Woman"; person file for stock.mjs (round 3 contract).
// Use through stock.mjs only:  const ana = makeStock("woman", { owner: "ana", head, hair, face, garment, palette, colours });
// Size: H 6.4 hh (k = px per head height; at k 90 she stands 576 px). Origin = at.{x,y}, the floor point under the pelvis (stock.mjs).
// Slots (first = default):
//   head     oval (w 0.78, chin 1.05, jaw 0.42: pointed chin) | heart (w 0.82, chin 1.08, jaw 0.38) | square (w 0.80, chin 1.0, jaw 0.55)
//   hair     bun (centre-part cap + low nape bun r 0.2, seen from |yaw| 30) | scarf (head scarf over a low hairline, knot + 2 tails at
//            the nape, behind the head) | bob (jaw bob: cap + a back mass to 0.42 below the head centre, side part)
//   face     mark (beauty mark by the near mouth corner) | crowsfeet (2 ticks per eye) | lips (mouth #a8344c, line 0.032)
//   garment  blouse (blouse + skirt to 55 % down the shin, hem 1.5 wide, 3 folds, sash) | dress (long dress, hem 0.12 above the floor,
//            sash) | coat (knee coat over trousers, blouse V at the neck, sash belt)
//   palette  teal #2f8f8a | plum #6b2f5a | rust #b5532e  (key "main": skirt, dress, coat)
// Colour keys (identity.colours or o.map may override; a missing "<key>S" shade is made by stock.mjs): skin, skinS, hair, hairS, sheen,
//   blouse, blouseS, main, mainS, sash, scarf, bot (trousers under the coat), shoe, mouth.
// Hands: stock.mjs mittens (no prop held by default); a held prop hangs from the hand's grip (heldProp), never from its own origin.
import { INK, n, lerp, lerp2, sgn, clamp, smoothD, shape, poly, line, ellipse, lineW, capLocal, toScreen, skirtPts, D2R } from "./draw.mjs";

const prop = { H: 6.4, head: 5.9, neck: 5.3, shoulder: 5.14, hip: 3.2, knee: 1.75, ankle: 0.26, sw: 0.56, hw: 0.36, ua: 1.2, fa: 1.08, hand: 0.62,
  foot: 0.85, armW: 0.24, legW: 0.34, neckW: 0.22, hunch: 0 };
const heads = { oval: { w: 0.78, chin: 1.05, jaw: 0.42 }, heart: { w: 0.82, chin: 1.08, jaw: 0.38 }, square: { w: 0.80, chin: 1.0, jaw: 0.55 } };
const slots = { head: ["oval", "heart", "square"], hair: ["bun", "scarf", "bob"], face: ["mark", "crowsfeet", "lips"],
  garment: ["blouse", "dress", "coat"], palette: ["teal", "plum", "rust"] };
const colours = { skin: "#eac0a0", skinS: "#d7ab8a", hair: "#2b2030", hairS: "#1e1624", sheen: "#4a3a55", blouse: "#f4f2ec", blouseS: "#d6d0c4",
  sash: "#f2a93b", sashS: "#c98a2c", scarf: "#f2a93b", scarfS: "#c98a2c", bot: "#3a2f45", shoe: "#3a2a2a", mouth: "#6a2a38" };
const palettes = { teal: { main: "#2f8f8a", mainS: "#216b6c" }, plum: { main: "#6b2f5a", mainS: "#4d2044" }, rust: { main: "#b5532e", mainS: "#8a3a20" } };
const faceCol = { lips: { mouth: "#a8344c" } };

function faceSpec(id) {
  return { eye: [0.22, 0.13], blush: false, calmLids: false, browW: 0.04, mouthW: id.face === "lips" ? 0.032 : 0.022, earFrom: 0.3, iris: "#3a2418" };
}

// a hairline for capLocal (the function form of `fringe`: a side-parted line, the default arch has no part offset).
// top = hairline height at the centre, dip = extra height at the part, px = part offset toward the away side (hh)
const hairline = (top, dip = 0, px = 0) => (F, tA, tF) => {
  const cx = clamp(F.fcx - F.f * px, -F.rx * 0.9, F.rx * 0.9), side = top + 0.05;
  return [[lerp(tA[0], cx, 0.3), side], [lerp(tA[0], cx, 0.85), top + 0.02], [cx, top - dip], [lerp(tF[0], cx, 0.85), top + 0.02], [lerp(tF[0], cx, 0.3), side]];
};
const ring = (cx, cy, rx, ry, N = 18) => Array.from({ length: N }, (_, i) => { const a = (i / N) * 2 * Math.PI; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const fill = (F, pts, col, sh, k, band = 0.3) => { const sc = toScreen(F, pts); return shape(smoothD(sc, true, 0.3), sc, col, sh, k, { band }); };

function hair(F, c, ctx) {
  const k = F.k, s = F.s, kind = ctx.id.hair, out = { fill: "hair", shade: "hairS", back: "", front: "" };
  // the hairline rides up with the face block when she looks up (faceSvg nodY), so the raised eyes stay clear of the cap
  const up = Math.min(0, clamp(F.nod / 18, -1.4, 1.2) * 0.06 - (ctx.e?.up ?? 0) * 0.06), hl = (top, dip, px) => hairline(top + up, dip, px);
  // bun / scarf knot at the back of the head: x = -sin(yaw) * depth, drawn behind the head unless the back of the head faces us
  const nape = (r, y, d = 0.5) => [-s * d, y, r];
  const put = (svg) => { if (F.back) out.front += svg; else out.back += svg; };
  if (kind === "bun") {
    out.cap = capLocal(F, { vol: 1.07, side: -0.14 + up, awaySide: 0.06, nape: 0.3, backY: 0.3, fringe: hl(-0.38, 0.05) });
    const [bx, by, r] = nape(0.2, 0.2);
    let b = fill(F, ring(bx, by, r, r * 0.9), c.hair, c.hairS, k);
    if (k >= 50) b += line(toScreen(F, [[bx - 0.12, by - 0.08], [bx, by - 0.02], [bx + 0.12, by + 0.06]]), c.sheen, lineW(k), { smooth: true });
    put(b);
  } else if (kind === "scarf") {
    out.cap = capLocal(F, { vol: 1.05, side: -0.14 + up, awaySide: 0.06, nape: 0.3, backY: 0.28, fringe: hl(-0.3) });
    const sc = capLocal(F, { vol: 1.13, side: -0.1 + up, awaySide: 0.2, nape: 0.34, backY: 0.34, fringe: hl(-0.4, -0.02) });
    out.front += fill(F, sc, c.scarf, c.scarfS, k);
    if (!F.back && k >= 50) out.front += line(toScreen(F, [[F.fcx - 0.3 * F.cf, -0.36], [F.fcx - 0.05 * s, -0.47], [F.fcx + 0.3 * F.cf, -0.36]]), c.scarfS, lineW(k), { smooth: true });
    const [kx, ky] = nape(0.1, 0.3, 0.52), tails = [[kx - 0.04, ky], [kx - 0.16, ky + 0.3], [kx - 0.06, ky + 0.32], [kx + 0.02, ky + 0.08], [kx + 0.08, ky + 0.3], [kx + 0.16, ky + 0.26], [kx + 0.05, ky]];
    put(fill(F, tails, c.scarf, c.scarfS, k, 0.35) + fill(F, ring(kx, ky, 0.09, 0.07, 12), c.scarf, c.scarfS, k));
  } else {
    out.cap = capLocal(F, { vol: 1.1, side: -0.12 + up, awaySide: 0.3, nape: 0.42, backY: 0.42, fringe: hl(-0.34, 0.04, 0.12) });
    const W = F.rx * 1.2, sh = -0.12 * s - 0.08 * s * F.as;
    const mass = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; mass.push([sh + W * Math.cos(a), 1.05 * F.ry * 1.1 * Math.sin(a)]); }
    mass.push([sh + W * 1.02, 0.12], [sh + W * 0.96, 0.4], [sh + W * 0.45, 0.44], [sh - W * 0.45, 0.44], [sh - W * 0.96, 0.4], [sh - W * 1.02, 0.12]);
    out.back += fill(F, mass, c.hair, c.hairS, k);
  }
  // one sheen stroke on the lit (screen-left) crown
  if (!F.back && k >= 50 && kind !== "scarf") out.front += line(toScreen(F, [[-F.rx * 0.75 - 0.06 * s, -0.3], [-F.rx * 0.55 - 0.06 * s, -0.42], [-F.rx * 0.25 - 0.06 * s, -0.5]]), c.sheen, lineW(k) * 1.4, { smooth: true });
  return out;
}

function face(F, c, fb, ctx) {
  const k = F.k, slot = ctx.id.face;
  let s = "";
  if (slot === "mark") {
    if (F.as < 0.85) { const m = F.p(fb.fx(F.f * 0.15), 0.22 + fb.nodY); s += ellipse(m, Math.max(1, 0.014 * k), Math.max(1, 0.014 * k), "#3a1f2a"); }
  } else if (slot === "crowsfeet" && k >= 70) {
    for (const e of fb.eyes) {
      const o = [e.c[0] + e.side * (e.w * k) / 2, e.c[1] - 0.02 * k];
      for (const dy of [-0.025, 0.03]) s += line([[o[0] + e.side * 0.03 * k, o[1] + dy * 0.4 * k], [o[0] + e.side * 0.08 * k, o[1] + dy * k]], c.skinS, lineW(k));
    }
  }
  return s;
}


// ---- Kishi girl extras (FX-P 10 Dec, FABLE-CHECK 9). Opt-in by colour keys, so every other identity renders unchanged:
//   wrap: "on" | "lifted" | "torn"  the hip tail of the sash (teal strip main/mainS 0.34 x 1.7 hh from the left-hip knot, cream band 0.12 on the outer
//         edge and the end; lifted = lower end 20 deg out; torn = a 0.2 stub, 3 jagged points). pose.wrap overrides per frame (only when the key is set).
//   beads: "worn" | "none"  13 beads r 0.04 on one string at the base of the neck (7 red / 6 white), pose.beads overrides.
//   skirtBand: cream hex  skirt band 0.14 wide, lower edge 0.10 above the hem, with bandMark (hex) diamonds 0.08 + dots.  noTails: "1" = no sash tails.
const TAIL_LEN = 2.4;   // hh; FABLE says 1.7 "to mid-shin", but the hip knot is at 1.42 hh and the shin is at 4.3 hh on this body: 2.4 ends just above the hem
const CREAM = "#e8dcc0", BEAD_RED = "#e0502a", BEAD_WHITE = "#fff0d8", STRING = "#3a2a2a";
function beadString(ctx) {
  const { F, k, c, pose } = ctx; if ((pose.beads ?? c.beads) !== "worn" || F.back) return "";
  const cf = 0.2 + 0.8 * Math.abs(F.cy), N = 13, A = [-0.2 * cf, 0.6], Z = [0.2 * cf, 0.6], r = Math.max(1, 0.04 * k);
  const bz = (t) => { const u = 1 - t; return F.p(u * u * A[0] + t * t * Z[0], u * u * A[1] + 2 * u * t * 0.88 + t * t * Z[1]); };   // quadratic, mid point (0, 0.74)
  const pts = []; for (let i = 0; i < N; i++) pts.push(bz(i / (N - 1)));
  let s = line(pts, STRING, Math.max(0.8, 0.012 * k), { smooth: true });
  pts.forEach((p, i) => { s += ellipse(p, r, r, i % 2 === 0 ? BEAD_RED : BEAD_WHITE, { stroke: INK, sw: Math.max(0.5, r * 0.28) }); });
  return s;
}
function hipTail(ctx) {
  const { R, k, B, c, pose } = ctx, st = pose.wrap ?? c.wrap; if (!st || st === "gone") return "";
  const Y = (R.Y ?? 0) * D2R, side = sgn(Math.cos(Y) || 1), run = clamp(pose.cloth?.run ?? 0);
  const K = B.at(1.42, side * B.wid(0.36, 0.12)), a = ((st === "lifted" ? 20 : 0) + run * 25) * D2R;
  const u = [side * Math.sin(a), Math.cos(a)], w = [Math.cos(a), -side * Math.sin(a)], o = side;
  const len = (st === "torn" ? 0.2 : TAIL_LEN) * k, half = (t) => lerp(0.14, 0.17, t) * k * (st === "torn" ? 1.1 : 1);
  const at = (t, off) => [K[0] + u[0] * len * t + w[0] * off, K[1] + u[1] * len * t + w[1] * off];
  const edge = (e, from, to, m = 4) => Array.from({ length: m + 1 }, (_, i) => { const t = from + (to - from) * i / m; return at(t, e * half(t)); });
  const sway = (t) => 0.025 * k * Math.sin(t * 5);
  let top;
  if (st === "torn") top = [at(0, -half(0)), at(1, -half(1)), at(0.55, -0.45 * half(1)), at(1, 0.05 * half(1)), at(0.6, 0.5 * half(1)), at(1, half(1)), at(0, half(0))];
  else top = [...edge(-1, 0, 1).map((q, i) => [q[0] + sway(i / 4), q[1]]), at(1.03, 0), ...edge(1, 1, 0).map((q, i) => [q[0] + sway(1 - i / 4), q[1]])];
  let s = poly(top, c.main, c.mainS, k, { smooth: false, band: 0.3 });
  const bw = 0.12 * k, tt = st === "torn" ? 1 : 1 - 0.12 / TAIL_LEN;
  const out = (t, inset) => at(t, o * (half(t) - inset)), outer = Array.from({ length: 5 }, (_, i) => i / 4 * tt);
  s += shape(pathD2([...outer.map((t) => at(t, o * half(t))), ...outer.slice().reverse().map((t) => out(t, bw))]), null, c.cream ?? CREAM, null, k, { ink: false });
  if (st !== "torn") s += shape(pathD2([at(tt, -half(tt)), at(tt, half(tt)), at(1.03, half(1)), at(1.03, -half(1))]), null, c.cream ?? CREAM, null, k, { ink: false })
    + line([at(tt, -half(tt)), at(tt, half(tt))], c.mainS, lineW(k), {}) + line(outer.map((t) => out(t, bw)), c.mainS, lineW(k), {});
  return s;
}
const pathD2 = (pts) => "M" + pts.map((q) => `${n(q[0])},${n(q[1])}`).join("L") + "Z";
// a band along the hem of sp (skirtPts: hem points 3..7, knees 2 / 8): lower edge `lo` hh above the hem, `wid` wide; returns the cream polygon + centre line
function hemBand(sp, k, lo, wid) {
  const side = (i, e) => { const y = sp[i][1], kn = sp[i === 3 ? 2 : 8], f = clamp(e * k / Math.max(1, y - kn[1])); return [lerp(sp[i][0], kn[0], f) * 1 + (i === 3 ? 0.01 : -0.01) * k, y - e * k]; };
  const row = (e) => [side(3, e), ...[4, 5, 6].map((i) => [sp[i][0], sp[i][1] - e * k]), side(7, e)];
  const a = row(lo), b = row(lo + wid), m = row(lo + wid / 2);
  return { poly: [...a, ...b.slice().reverse()], a, b, m };
}
function skirtBandSvg(sp, k, c, shape0 = true) {
  if (!c.skirtBand) return "";
  const { poly: pg, m } = hemBand(sp, k, 0.1, 0.14);
  let s = `<path d="${smoothD(pg, true, 0.2)}" fill="${c.skirtBand}"/>`;
  const mk = c.bandMark ?? c.mainS, W = Math.hypot(m[4][0] - m[0][0], m[4][1] - m[0][1]), cnt = Math.max(1, Math.round(W / (0.22 * k)));
  const pt = (t) => { const f = t * 4, i = Math.min(3, Math.floor(f)), u = f - i; return lerp2(m[i], m[i + 1], u); };
  const dh = 0.04 * k;   // diamond half width 0.04 = 0.08 wide
  for (let i = 0; i < cnt; i++) {
    const p = pt((i + 0.5) / cnt); s += `<path d="M${n(p[0] - dh)},${n(p[1])}L${n(p[0])},${n(p[1] - 0.052 * k)}L${n(p[0] + dh)},${n(p[1])}L${n(p[0])},${n(p[1] + 0.052 * k)}Z" fill="${mk}"/>`;
    if (k >= 50 && cnt > 1 && i < cnt - 1) { const q = pt((i + 1) / cnt); s += ellipse(q, 0.012 * k, 0.012 * k, mk); }
  }
  return s;
}

// the torso rows (d below the neck along neck -> pelvis, front half width, half depth, forward shift in profile)
const ROWS = [[0, 0.12, 0.12], [0.07, 0.36, 0.2], [0.18, 0.6, 0.26], [0.5, 0.55, 0.3, 0.06], [0.9, 0.44, 0.26, 0.03], [1.25, 0.36, 0.22], [1.45, 0.37, 0.22]];

function outfit(ctx) {
  const { R, k, P, B, c, id } = ctx, g = id.garment, yaw = ((((R.Y ?? 0) % 360) + 540) % 360) - 180, back = Math.abs(yaw) > 110;
  const as = Math.abs(Math.sin(yaw * Math.PI / 180)), fw = B.fw;
  const topF = g === "blouse" ? "blouse" : "main", topS = topF + "S";
  const sk = g === "blouse" ? { from: 1.3, wTop: 0.37, wHip: 0.52, hemW: 0.75, hemU: 0.55 } : g === "dress" ? { from: 1.3, wTop: 0.37, wHip: 0.52, hemW: 0.8, floor: 0.12 }
    : { from: 1.3, wTop: 0.37, wHip: 0.5, hemW: 0.62, hemU: 0.05 };
  // skirt / dress / coat skirt (DESIGN 3.4: rebuilt every frame from the knees and shins) + 3 folds in the shade tone
  const sp = skirtPts(R, k, B, P, { ...sk, cloth: ctx.pose.cloth });
  let skirt = poly(sp, c.main, c.mainS, k);
  if (k >= 50) {
    const wl = sp[0], wr = sp[sp.length - 1];
    for (const [i, u] of [[4, 0.3], [5, 0.5], [6, 0.7]]) {
      if (g === "coat" && i === 5) continue;
      const h = sp[i], top = lerp2(h, lerp2(wl, wr, u), g === "dress" ? 0.55 : 0.5);
      skirt += line([[h[0], h[1] - 0.06 * k], top], c.mainS, lineW(k));
    }
  }
  skirt += skirtBandSvg(sp, k, c);
  // the top: blouse, bodice or coat, ends at the waist under the sash; the skirt covers the hip joints
  const tp = B.rows(ROWS, 0.02);
  let top = poly(tp, c[topF], c[topS], k);
  const ox = -0.14 * (1 - Math.abs(fw)) + 0.2 * fw;   // a front detail's offset: left of centre front-on, the front edge in profile
  if (!back && as < 0.85) {
    if (g === "coat") {
      const v = [B.at(0.01, -0.1 + fw * 0.08), B.at(0.42, fw * 0.12), B.at(0.01, 0.1 + fw * 0.08)];
      top += poly(v, c.blouse, null, k, { smooth: false, w: lineW(k) }) + line([B.at(0.42, fw * 0.12), B.at(1.27, fw * 0.2)], c.mainS, lineW(k));
      const hm = sp[5]; skirt += line([B.at(1.46, fw * 0.2), [hm[0], hm[1] - 0.05 * k]], c.mainS, lineW(k));
    } else top += line([B.at(0.01, -0.11 + fw * 0.08), B.at(0.12, fw * 0.08), B.at(0.01, 0.11 + fw * 0.08)], c[topS], lineW(k) * 1.3, { smooth: true });
  }
  // sash (blouse, dress) or belt (coat): a band over the waist seam, knot + 2 tails on the front
  top += hipTail(ctx);
  const sa = B.rows([[1.26, 0.37, 0.23], [1.45, 0.385, 0.235]], 0);
  top += poly(sa, c.sash, c.sashS, k, { smooth: false });
  if (!back && g !== "coat" && !c.noTails) {
    const kc = B.at(1.36, ox), t1 = [B.at(1.4, ox - 0.03), B.at(1.88, ox - 0.12), B.at(1.84, ox - 0.02), B.at(1.4, ox + 0.02)], t2 = [B.at(1.4, ox), B.at(1.8, ox + 0.04), B.at(1.76, ox + 0.13), B.at(1.4, ox + 0.05)];
    top += poly(t1, c.sash, c.sashS, k, { tension: 0.2 }) + poly(t2, c.sash, c.sashS, k, { tension: 0.2 }) + shape(`M${n(kc[0] - 0.07 * k)},${n(kc[1])} a${n(0.07 * k)},${n(0.06 * k)} 0 1 0 ${n(0.14 * k)},0 a${n(0.07 * k)},${n(0.06 * k)} 0 1 0 ${n(-0.14 * k)},0 Z`, null, c.sash, null, k);
  }
  top += beadString(ctx);
  return { legs: g === "coat" ? "trousers" : "skin", legFill: "bot", legShade: "botS", boots: 0, ticks: false, sleeve: { fill: topF, shade: topS }, skirt, top, capsFar: "", capsMid: "", over: "" };
}

export default { prop, heads, slots, colours, palettes, faceCol, faceSpec, hair, face, outfit };

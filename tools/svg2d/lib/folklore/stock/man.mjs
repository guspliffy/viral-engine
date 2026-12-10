// Folklore stock cast: the MAN, 40 (Fable DESIGN.md 9 Dec 2026, section 2 "Man"; round-3 builder). Person file for stock.mjs:
// default export = { prop, heads, slots, colours, palettes, faceSpec, hair, face, outfit } (BUILD-BRIEF Round 3 contract). Draw him with
//   const tom = makeStock("man", { owner: "tom", head: "long", hair: "receding", face: "moustache", garment: "coat", palette: "teal" });
//   svg += drawStock(tom, pose, { x, y, k, yaw, on });       // stock.mjs; at.x / at.y = floor point under the pelvis, k = px per head height
// Body (prop, hh): H 6.8, head 6.3, neck 5.7, shoulder 5.52, hip 3.45, knee 1.88, ankle 0.28; sw 0.66 / hw 0.36 (half widths); ua 1.3,
//   fa 1.16, hand 0.7, foot 0.95; armW 0.3, legW 0.4, neckW 0.3; hunch 0. Eyes 0.20 x 0.11, brows 0.05, no blush.
// Slots (first = default):
//   head    square (w 0.80, chin 1.0, jaw 0.55) | long (w 0.76, chin 1.08, jaw 0.55) | round (w 0.84, chin 1.0, jaw 0.45)
//   hair    crop (ends 0.1 above the ear) | receding (high M hairline) | cap (flat cap in `hat`, brim edge 0.37 above the head centre, never past the brow)
//   face    stubble (one band on the jaw) | moustache | beard (one shape on the jaw, talk = the mouth notch opens on it)
//   garment tunic (shirt to 0.4 below the hips, belt 0.08, 2 folds at the belt) | coat (knee coat, open front) | vest (vest over the tunic)
//   palette ochre (shirt #d9a441, trousers #3a3f5a) | teal | brick
// Kishi values (legend/kishi DESIGN.md 1, 10 Dec 2026; one more value per slot, the stock ones above unchanged):
//   head fine (w 0.78, chin 1.04, jaw 0.50) | hair locks (big cap, top -0.61, hairline -0.40, ear free + a plain fall to +0.62 behind the head;
//   legend-kishi-creature.mjs swaps that fall for the 10 locks and the back face) | face clean (no stubble; eye 0.22 x 0.12, brow 0.045, nose redrawn
//   in c.nose, sweet smile 0.18 + dimple, pose.expr "cold" = a straight 0.14 line) | garment pano (tunic + knee wrap in c.wrap, sash 0.14 in c.belt
//   with a knot + 2 tails on his left hip, trim at the neck, cuffs and 0.06 above the hem, low shoes) | palette wine (own skin / hair; keys nose,
//   wrap, trim, trimW, bead, sheen). trimBand(pts, w, col, k) = the shared diamond-and-dot band (DESIGN 2.9), exported for the villagers.
// Colour keys (hex, or names mapped by drawStock o.map): skin, hair, top (shirt), bot (trousers), belt, shoe, hat, coat, vest, mouth;
//   each X has XS = its shade (28 % toward #1a1040 when not given). Always: trousers, mid-shin boots, 1 fold tick per knee (k >= 70).
import { n, D2R, clamp, lerp, lerp2, P2, mix, uid, pathD, smoothD, shape, group, line, ellipse, quad, inkW, lineW, headLocal, toScreen, capLocal, skirtPts } from "./draw.mjs";

const prop = { H: 6.8, head: 6.3, neck: 5.7, shoulder: 5.52, hip: 3.45, knee: 1.88, ankle: 0.28, sw: 0.66, hw: 0.36,
  ua: 1.3, fa: 1.16, hand: 0.7, foot: 0.95, armW: 0.3, legW: 0.4, neckW: 0.3, hunch: 0 };
const heads = { square: { w: 0.8, chin: 1.0, jaw: 0.55 }, long: { w: 0.76, chin: 1.08, jaw: 0.55 }, round: { w: 0.84, chin: 1.0, jaw: 0.45 },
  fine: { w: 0.78, chin: 1.04, jaw: 0.5 } };
const slots = { head: ["square", "long", "round", "fine"], hair: ["crop", "receding", "cap", "locks"], face: ["stubble", "moustache", "beard", "clean"],
  garment: ["tunic", "coat", "vest", "pano"], palette: ["ochre", "teal", "brick", "wine"] };
const colours = { skin: "#dcae8a", skinS: "#c39674", hair: "#161220", belt: "#7d1d36", shoe: "#3a2a2a", hat: "#7d1d36", mouth: "#6a2a38",
  coat: "#5a4636", vest: "#4b3a5e" };
const palettes = {
  ochre: { top: "#d9a441", topS: "#b5822e", bot: "#3a3f5a", botS: "#2a2d45" },
  teal: { top: "#3f8f8a", topS: "#2d6b68", bot: "#4a3a2e", botS: "#352820", coat: "#6a7a9a" },
  brick: { top: "#c4473a", topS: "#93322b", bot: "#2f3550", botS: "#20243b", vest: "#3a2a2a", hat: "#3a3f5a" },
  // wine (Kishi DESIGN 1): the only red in the film; carries its own skin, hair and the new keys nose, wrap, trim, trimW (trim on the wrap), bead, sheen
  wine: { skin: "#94603e", skinS: "#764a30", nose: "#6a4029", mouth: "#4a1a26", hair: "#15111c", hairS: "#0d0a14", sheen: "#3a3152",
    top: "#8e2438", topS: "#6a1a2c", wrap: "#23264f", wrapS: "#181a3a", belt: "#d9a441", beltS: "#b5822e", trim: "#d9a441", trimW: "#e8c46a",
    bead: "#c9a24a", beadS: "#9a7a30", bot: "#2a2433", botS: "#1e1a27", shoe: "#3a2a2a" },
};

const faceSpec = (id) => (id?.face === "clean" ? { eye: [0.22, 0.12], blush: false, calmLids: false, browW: 0.045, mouthW: 0.022, earFrom: 0.4, iris: "#2a1810" }
  : { eye: [0.2, 0.11], blush: false, calmLids: false, browW: 0.05, mouthW: 0.022, earFrom: 0.4, iris: "#3a2418" });
const hashN = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
// the trim band (Kishi DESIGN 2.9): along the screen polyline `pts`, `w` hh wide: two edge lines, diamonds 0.05 alternating with dots r 0.01,
// 5 % seeded size wobble; under 5 px it is one solid line. o.seed keeps two bands on one figure different. o.dia = diamond width in hh (default 0.05;
// the Kishi's bands pass 0.08, FABLE-CHECK item 8: the pitch then grows to 1.7 x dia and the diamond height is capped at 1.1 x dia).
export function trimBand(pts, w, col, k, o = {}) {
  if (pts.length < 2) return "";
  if (w * k < 5) return line(pts, col, Math.max(1.2, w * k * 0.7), { smooth: pts.length > 2 });
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([L, d]); L += d; }
  const at = (u) => { let i = seg.findIndex(([a, d]) => u <= a + d); if (i < 0) i = seg.length - 1; const [a, d] = seg[i], f = d ? (u - a) / d : 0, p = pts[i], q = pts[i + 1], tx = d ? (q[0] - p[0]) / d : 1, ty = d ? (q[1] - p[1]) / d : 0;
    return { c: [lerp(p[0], q[0], f), lerp(p[1], q[1], f)], t: [tx, ty], nrm: [-ty, tx] }; };
  const N = Math.max(2, Math.round(L / (0.03 * k))), off = (sg) => Array.from({ length: N + 1 }, (_, i) => { const a = at((i / N) * L); return [a.c[0] + a.nrm[0] * sg * w * k * 0.5, a.c[1] + a.nrm[1] * sg * w * k * 0.5]; });
  let s = line(off(-1), col, Math.max(1, 0.012 * k)) + line(off(1), col, Math.max(1, 0.012 * k));
  const dia = o.dia ?? 0.05, step = Math.max(0.1, dia * 1.7) * k, cnt = Math.max(1, Math.floor(L / step)), pad = (L - cnt * step) / 2, dw = Math.min(dia, w * 0.8) * k * 0.5, dh = Math.min(w * 0.32, o.dia ? dia * 0.55 : 1) * k;
  for (let i = 0; i < cnt; i++) {
    const a = at(pad + (i + 0.5) * step), z = 1 + (hashN(i, o.seed ?? 0) - 0.5) * 0.1, P = (u, v) => [a.c[0] + a.t[0] * u * z + a.nrm[0] * v * z, a.c[1] + a.t[1] * u * z + a.nrm[1] * v * z];
    s += `<path d="${["M", "L", "L", "L"].map((c2, j) => { const q = P(...[[-dw, 0], [0, -dh], [dw, 0], [0, dh]][j]); return `${c2}${n(q[0])},${n(q[1])}`; }).join(" ")} Z" fill="${col}"/>`;
    if (i < cnt - 1) { const b = at(pad + (i + 1) * step); s += ellipse(b.c, 0.01 * k * z, 0.01 * k * z, col); }
  }
  return s;
}

// ---------------------------------------------------------------- hair (local hh round the head centre; eyes at -0.06, brows at -0.26)
// capLocal takes the hairline y as a number (crop, cap); the receding line is a function (temples dipped back by `dip`)
const line3 = (y, dip = 0) => (F, tA, tF) => [[lerp(tA[0], F.fcx, 0.55), lerp(tA[1], y, 0.85) - dip], [F.fcx, y], [lerp(tF[0], F.fcx, 0.55), lerp(tF[1], y, 0.85) - dip]];
// the hair slot plus, seen from behind (|yaw| > 120), the full beard as a back layer: drawn before the neck and the head, so only its
// edge past the jaw (grown 1.1, toward the face side in a back 3/4) and under the chin (+0.1) shows, the neck covering its middle (round 4: beard in back views)
function hair(F, c, ctx) {
  const out = hairOf(F, c, ctx);
  if (F.back && ctx.id.face === "beard") { const pts = toScreen(F, jaw(F, 0.05, 0.1, 1.1).map((q) => [q[0] + F.f * 0.15 * F.as, q[1]])); out.back = (out.back ?? "") + shape(smoothD(pts, true, 0.25), pts, c.hair, c.hairS, F.k, { band: 0.3 }); }
  return out;
}
function hairOf(F, c, ctx) {
  const h = ctx.id.hair, ny = clamp(F.nod / 18, -1.4, 1.2) * 0.06 - (ctx.e.up ?? 0) * 0.06;   // the hairline rides with the face block (faceSvg nodY)
  if (h !== "cap") F.napeShade = h === "crop" ? 0.25 : 0.2;   // back view: the nape (lowest skull part) in skin shade, read by earSvg (Fable #7)
  if (h === "cap") {
    const cap = capLocal(F, { vol: 1.1, side: -0.26 + ny, nape: 0.02, fringe: -0.4 + ny, temple: -0.36 + ny, backY: 0.02 });
    let front = "";
    if (!F.back) {   // the brim: a band along the hat's lower edge, a short visor toward the facing side past |yaw| 30
      const xa = F.fcx - 0.4 * F.cf, xb = F.fcx + 0.4 * F.cf, v = F.f * 0.13 * F.as;
      const pts = toScreen(F, [[xa, -0.39], [F.fcx, -0.42], [xb, -0.39], [xb + v, -0.36], [F.fcx + v * 0.6, -0.37], [xa, -0.36]].map((q) => [q[0], q[1] + ny]));
      front = shape(smoothD(pts, true, 0.3), pts, c.hatS, null, F.k);
    }
    return { cap, fill: "hat", shade: "hatS", front };
  }
  if (h === "locks") {
    // Kishi DESIGN 2.1: a big cap (top -0.61, hairline -0.40, temples -0.36, sides end -0.12 so the ear is free) + a plain fall behind the head to +0.62,
    // 0.52 half wide, pushed 0.18 to the away side in a turn; legend-kishi-creature.mjs replaces back / front with the 10 locks and the back face
    const cap = capLocal(F, { vol: 1.22, side: -0.12 + ny, nape: 0.34, fringe: -0.4 + ny, temple: -0.36 + ny, backY: 0.3 });
    const cx = -0.18 * F.s, wv = F.back ? 1 : 1 - 0.1 * F.as;
    const pts = toScreen(F, [[0, -0.6], [-0.36, -0.45], [-0.5, -0.2], [-0.52, 0.05], [-0.49, 0.4], [-0.4, 0.6], [-0.15, 0.62], [0.15, 0.62], [0.4, 0.6], [0.49, 0.4], [0.52, 0.05], [0.5, -0.2], [0.36, -0.45]].map((q) => [cx + q[0] * wv, q[1]]));
    const fall = shape(smoothD(pts, true, 0.3), pts, c.hair, c.hairS, F.k, { band: 0.3 });
    return { cap, fill: "hair", shade: "hairS", back: F.back ? "" : fall, front: F.back ? fall : "" };
  }
  if (h === "receding") {
    return { cap: capLocal(F, { vol: 1.04, side: -0.2 + ny, nape: 0.16, fringe: line3(-0.37 + ny, 0.1), temple: -0.36 + ny, backY: -0.12 }), fill: "hair", shade: "hairS" };
  }
  // crop: ends 0.1 above the ear (ear top at -0.07) -> side -0.17; temples -0.35 so the brows (0.23 above the eyes) stay clear on look up
  return { cap: capLocal(F, { vol: 1.05, side: -0.17 + ny, nape: 0.16, fringe: -0.38 + ny, temple: -0.35 + ny, backY: -0.17 }), fill: "hair", shade: "hairS" };
}

// ---------------------------------------------------------------- face slots (drawn after the face block, so the mouth is drawn again on top)
// faceSvg's mouth (draw.mjs), copied so it can sit on the stubble / beard; rim = a skin-shade edge so it reads on the dark beard
function mouthSvg(F, e, mc, col, rim) {
  const k = F.k, as = F.as, mw = 0.08 * (1 - 0.35 * as), st = rim ? { stroke: rim, sw: Math.max(1, 0.012 * k) } : {};
  if (e.scream) return ellipse(mc, 0.08 * k * (1 - 0.3 * as), 0.13 * k, "#5a1f30", st) + ellipse([mc[0], mc[1] + 0.07 * k], 0.045 * k, 0.03 * k, "#b8505e");
  if (e.fear) return ellipse(mc, 0.04 * k, 0.035 * k, "#5a1f30", st);
  if (e.talk > 0.05) {
    const op = (0.05 + 0.09 * clamp(e.talk)) * k, a = [mc[0] - mw * k, mc[1]], b = [mc[0] + mw * k, mc[1]];
    return `<path d="M${n(a[0])},${n(a[1])} Q${n(mc[0])},${n(mc[1] - 0.01 * k)} ${n(b[0])},${n(b[1])} Q${n(mc[0])},${n(mc[1] + 2 * op)} ${n(a[0])},${n(a[1])} Z" fill="#5a1f30"${rim ? ` stroke="${rim}" stroke-width="${n(st.sw)}"` : ""}/>`;
  }
  return quad([mc[0] - mw * k, mc[1] - 0.005 * k], [mc[0], mc[1] + 0.025 * k], [mc[0] + mw * k, mc[1] - 0.01 * k], rim ?? col, Math.max(1.5, 0.022 * k));
}
// the lower jaw (local): head contour points below y0 (higher on the away side in a turn), chin grown by `drop`, x by `grow`
function jaw(F, y0, drop, grow) {
  const yc = F.chin * F.ry;
  return headLocal(F).filter((q) => q[1] >= y0 + (q[0] * F.f < 0 ? 0.12 * F.as : 0) && q[1] > 0)
    .map((q) => [q[0] * grow, q[1] + drop * clamp((q[1] - y0) / (yc - y0)) ** 2]);
}
function face(F, c, fb, ctx) {
  const k = F.k, e = ctx.e, fx = fb.fx, y = fb.nodY, slot = ctx.id.face;
  if (slot === "moustache") {
    const mo = [[-0.18, 0.285], [-0.13, 0.215], [0, 0.2], [0.13, 0.215], [0.18, 0.285], [0.09, 0.255], [0, 0.265], [-0.09, 0.255]].map((q) => F.p(fx(q[0]), q[1] + y));
    return shape(smoothD(mo, true, 0.3), mo, c.hair, null, k, { ink: false });
  }
  if (slot === "clean") {   // Kishi DESIGN 1: no stubble; the stock nose and mouth are drawn over (they are lighter / redder than this skin)
    const as = F.as, f = F.f, s = F.s, cold = e.state === "cold";
    let out = "";
    if (k >= 70 && Math.abs(F.yaw) <= 60) {
      const nx = fx(0.02 * f) + s * 0.04, w = 0.035 * (1 + 0.8 * as), a = F.p(nx, 0.06 + y), b = F.p(nx + f * w, 0.15 + y), c2 = F.p(nx - f * 0.01, 0.17 + y);
      out += `<path d="M${n(a[0])},${n(a[1])} Q${n(b[0])},${n(b[1] - 0.03 * k)} ${n(b[0])},${n(b[1])} Q${n(b[0])},${n(c2[1])} ${n(c2[0])},${n(c2[1])}" fill="none" stroke="${c.nose ?? c.skinS}" stroke-width="${n(lineW(k) * 1.3 + 1)}" stroke-linecap="round"/>`;
    }
    if (e.scream || e.fear || e.talk > 0.05) return out;
    const mc = fb.mouth, mw0 = 0.08 * (1 - 0.35 * as), sw = Math.max(1.5, 0.022 * k);
    out += quad([mc[0] - mw0 * k, mc[1] - 0.005 * k], [mc[0], mc[1] + 0.025 * k], [mc[0] + mw0 * k, mc[1] - 0.01 * k], c.skin, sw + 2);   // cover the stock mouth
    const mw = (cold ? 0.07 : 0.09) * (1 - 0.35 * as);
    if (cold) return out + quad([mc[0] - mw * k, mc[1]], [mc[0], mc[1] + 0.002 * k], [mc[0] + mw * k, mc[1]], c.mouth, sw);
    out += quad([mc[0] - mw * k, mc[1] - 0.012 * k], [mc[0], mc[1] + 0.048 * k], [mc[0] + mw * k, mc[1] - 0.014 * k], c.mouth, sw);
    if (k >= 70) { const dx = mc[0] + (as < 0.02 ? 1 : f) * (mw + 0.035) * k; out += quad([dx, mc[1] - 0.03 * k], [dx + (as < 0.02 ? 1 : f) * 0.012 * k, mc[1] - 0.015 * k], [dx, mc[1]], c.skinS, Math.max(1, 0.014 * k)); }
    return out;
  }
  const beard = slot === "beard", up = beard ? [[0.25, 0.13], [0.13, 0.2], [0, 0.185], [-0.13, 0.2], [-0.25, 0.13]] : [[0.23, 0.27], [0.1, 0.33], [0, 0.34], [-0.1, 0.33], [-0.23, 0.27]];
  const lo = jaw(F, beard ? 0.1 : 0.14, beard ? 0.08 : 0, beard ? 1.04 : 1);
  // contour runs screen right -> left; close over the upper edge back from left to right
  const edge = up.slice().reverse().map((q) => [fx(q[0]), q[1] + y]);
  const pts = toScreen(F, lo.concat(edge)), d = smoothD(pts, true, 0.25);
  const body = beard ? shape(d, pts, c.hair, c.hairS, k, { band: 0.3 }) : shape(d, pts, mix(c.skin, c.hair, 0.07), null, k, { ink: false });
  return body + mouthSvg(F, e, fb.mouth, c.mouth, beard ? c.skinS : null);
}

// ---------------------------------------------------------------- outfit
// torso rows [d hh below the neck, front half width, half depth]; the tunic ends 0.4 below the hip joints (d = L + 0.4)
function outfit(ctx) {
  const { R, k, P, B, c, id } = ctx, L = B.L, g = id.garment, hwF = P.hw + 0.3;
  const front = Math.cos((R.Y ?? 0) * D2R) > 0.3, fwdF = Math.cos((R.Y ?? 0) * D2R);
  const tunicRows = [[0, 0.2, 0.18], [0.08, 0.48, 0.26], [0.22, 0.7, 0.3], [0.55, 0.66, 0.32], [1.2, 0.56, 0.31], [1.7, 0.52, 0.3], [L, hwF, 0.33], [L + 0.4, hwF + 0.04, 0.34]];
  const halfAt = (rows, d) => { for (let i = 1; i < rows.length; i++) if (d <= rows[i][0]) { const u = (d - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]); return B.wid(lerp(rows[i - 1][1], rows[i][1], u), lerp(rows[i - 1][2], rows[i][2], u)); } return B.wid(rows.at(-1)[1], rows.at(-1)[2]); };
  const band = (rows, d0, d1, col) => { const a = halfAt(rows, d0), b = halfAt(rows, d1); const pts = [B.at(d0, -a), B.at(d0, a), B.at(d1, b), B.at(d1, -b)]; return `<path d="M${pts.map((p) => `${n(p[0])},${n(p[1])}`).join(" L")} Z" fill="${col}"/>`; };
  const ln = (pts, col, w = 1) => line(pts.map(([d, o]) => B.at(d, o)), col, lineW(k) * w);
  const body = (rows, fill, shade, sag = 0.04) => { const pts = B.rows(rows, sag); return { d: smoothD(pts, true, 0.2), pts, fill, shade, band: 0.3 }; };
  let top = "";
  const sleeve = { fill: g === "coat" ? "coat" : "top", shade: g === "coat" ? "coatS" : "topS" };
  if (g === "coat") {
    const upper = tunicRows.slice(0, 6), sk = skirtPts(R, k, B, P, { from: 1.7, wTop: 0.52, wHip: hwF + 0.02, hemW: hwF + 0.1, hemU: 0.08, cloth: ctx.pose.cloth });
    top += group([body(upper, c.coat, c.coatS), { d: smoothD(sk, true, 0.2), pts: sk, fill: c.coat, shade: c.coatS, band: 0.3 }], k);
    if (front) {   // shirt V at the neck, lapels, the open front edge to the hem
      const v = [B.at(0, -0.17 * fwdF), B.at(0, 0.17 * fwdF), B.at(0.62, 0)];
      top += `<path d="M${v.map((p) => `${n(p[0])},${n(p[1])}`).join(" L")} Z" fill="${c.top}"/>`;
      top += ln([[0, -0.2 * fwdF], [0.62, 0], [0.32, -0.3 * fwdF]], c.coatS, 1.3) + ln([[0, 0.2 * fwdF], [0.62, 0], [0.32, 0.3 * fwdF]], c.coatS, 1.3);
      const hem = sk[5];
      top += line([B.at(0.62, 0), B.at(1.7, 0), [lerp(B.at(L, 0)[0], hem[0], 0.5), lerp(B.at(L, 0)[1], hem[1], 0.5)], hem], c.coatS, lineW(k) * 1.3, { smooth: true });
    }
    return { legs: "trousers", boots: 0.5, ticks: true, sleeve, top, skirt: "", capsFar: "", capsMid: "", over: "" };
  }
  if (g === "pano") {   // Kishi DESIGN 1: tunic top, a knee wrap (the coat's skirt, closed) from the sash down, sash 0.14, trim bands, low shoes
    const Y = (R.Y ?? 0) * D2R, upper = tunicRows.slice(0, 6).concat([[2.02, 0.53, 0.3]]), trim = c.trim ?? c.belt, trimW = c.trimW ?? trim, wrap = c.wrap ?? c.bot, wrapS = c.wrapS ?? c.botS;
    const sk = skirtPts(R, k, B, P, { from: 1.9, wTop: 0.53, wHip: hwF + 0.02, hemW: hwF + 0.1, hemU: 0.08, cloth: ctx.pose.cloth }), skD = smoothD(sk, true, 0.2);
    top += group([body(upper, c.top, c.topS, 0.02), { d: skD, pts: sk, fill: wrap, shade: wrapS, band: 0.3 }], k);
    const cid = uid("w"), up = (q, d) => [q[0], q[1] - d * k];
    let onWrap = trimBand([3, 4, 5, 6, 7].map((i) => up(sk[i], 0.14)), 0.16, trimW, k, { seed: 3, dia: 0.08 });   // FABLE-CHECK item 8: wrap band 0.16, neck and cuffs 0.10, diamonds 0.08
    if (front) {   // the band continues up the diagonal overlap edge (its lower edge on that line)
      const e = [B.at(2.0, 0.3 * fwdF), lerp2(B.at(L + 0.3, 0.1 * fwdF), sk[3], 0.5), up(sk[3], 0.14)], dx = e[2][0] - e[0][0], dy = e[2][1] - e[0][1], dl = Math.hypot(dx, dy) || 1, sg = -dx / dl > 0 ? -1 : 1;
      onWrap += trimBand(e.map((q) => [q[0] + sg * (dy / dl) * 0.08 * k, q[1] - sg * (dx / dl) * 0.08 * k]), 0.16, trimW, k, { seed: 4, dia: 0.08 });
    }
    if (front) onWrap += line([B.at(2.0, 0.3 * fwdF), lerp2(B.at(L + 0.3, 0.1 * fwdF), sk[3], 0.5), up(sk[3], 0.02)], wrapS, lineW(k) * 1.3, { smooth: true });   // the overlap edge: left hip to the far hem corner
    top += `<clipPath id="${cid}"><path d="${skD}"/></clipPath><g clip-path="url(#${cid})">${onWrap}</g>`;
    // neck trim: a shallow U that deepens toward the front
    const w0 = B.wid(0.2, 0.18) * 0.95, dip = 0.05 + 0.09 * Math.max(0, fwdF);
    top += trimBand([[-1, 0], [-0.6, 0.62], [0, 1], [0.6, 0.62], [1, 0]].map(([u, v]) => B.at(0.055 + dip * v, u * w0)), 0.1, trim, k, { seed: 1, dia: 0.08 });
    // sash + the knot and 2 tails on his left hip (screen right from the front; hidden from behind)
    top += band(upper.concat(tunicRows.slice(6)), 1.88, 2.02, c.belt) + ln([[1.88, -halfAt(tunicRows, 1.88)], [1.88, halfAt(tunicRows, 1.88)]], c.beltS, 1) + ln([[2.02, -halfAt(tunicRows, 2.02)], [2.02, halfAt(tunicRows, 2.02)]], c.beltS, 1);
    if (Math.cos(Y + 45 * D2R) > -0.15) {
      const hwS = halfAt(tunicRows, 1.95), ko = clamp(0.42 * Math.sin(Y + 45 * D2R), -hwS + 0.04, hwS - 0.04), kc = B.at(1.95, ko);
      const tail = (dx, len, w) => { const a = [kc[0] + dx * 0.2 * k, kc[1] + 0.03 * k], b = [kc[0] + dx * k, kc[1] + len * k]; const pts = [[a[0] - w * 0.3 * k, a[1]], [a[0] + w * 0.3 * k, a[1]], [b[0] + w * 0.5 * k, b[1]], [b[0] - w * 0.5 * k, b[1] + 0.02 * k]]; return shape(pathD(pts), pts, c.belt, c.beltS, k, { w: inkW(k) * 0.7, band: 0.35 }); };
      const kn = Array.from({ length: 10 }, (_, i) => [kc[0] + 0.065 * k * Math.cos(i * 0.628), kc[1] + 0.055 * k * Math.sin(i * 0.628)]);
      top += tail(-0.05, 0.27, 0.09) + tail(0.04, 0.25, 0.09) + shape(smoothD(kn, true, 0.35), kn, c.belt, c.beltS, k, { w: inkW(k) * 0.7, band: 0.35 });
    }
    // cuff trim: far arms under the torso (skirt layer), near arms on top (over)
    const sideView = Math.abs(Math.sin(Y)) >= 0.3, cuff = { far: "", near: "" };
    for (const S of ["L", "R"]) {
      const part = R.parts.find((p) => p.name === "arm" + S), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), m = lerp2(el, wr, 0.85 - 0.055 / P.fa);
      const d = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, nx = -(wr[1] - el[1]) / d, ny = (wr[0] - el[0]) / d, hw2 = 0.5 * P.armW * k * 1.1 - 0.02 * k;
      cuff[!ctx.fold[S] && sideView && part && R.far(part) ? "far" : "near"] += trimBand([[m[0] - nx * hw2, m[1] - ny * hw2], [m[0] + nx * hw2, m[1] + ny * hw2]], 0.1, trim, k, { seed: 5, dia: 0.08 });
    }
    return { legs: "trousers", boots: 0, ticks: true, sleeve, top, skirt: cuff.far, capsFar: "", capsMid: "", over: cuff.near };
  }
  // tunic (and the shirt under the vest)
  top += group([body(tunicRows, c.top, c.topS)], k);
  if (g === "vest") {
    const vr = tunicRows.slice(0, 6).map((r, i) => (i === 0 ? [r[0] + 0.04, r[1] + 0.06, r[2]] : [r[0], r[1] - (i === 2 ? 0.04 : 0.01), r[2] - 0.01])).concat([[1.98, 0.54, 0.31]]);
    top += group([body(vr, c.vest, c.vestS, 0.02)], k);
    if (front) {   // the open front: a shirt V from the collar to the belt
      const v = [B.at(0.04, -0.16 * fwdF), B.at(0.04, 0.16 * fwdF), B.at(1.95, 0.03 * fwdF), B.at(1.95, -0.03 * fwdF)];
      top += `<path d="${smoothD(v, true, 0.1)}" fill="${c.top}"/>` + ln([[0.04, 0.16 * fwdF], [1.95, 0.03 * fwdF]], c.vestS, 1.2);
    }
  } else if (front) top += ln([[0.02, -0.16 * fwdF], [0.14, 0], [0.02, 0.16 * fwdF]], c.topS, 1.3) + ln([[0.14, 0], [0.62, 0]], c.topS);   // neckline + placket
  // belt 0.08 at the waist (d 1.95-2.03), 2 folds under it
  top += band(tunicRows, 1.95, 2.03, c.belt);
  if (k >= 70) for (const s of [-1, 1]) top += ln([[2.07, s * 0.16], [2.3, s * 0.22]], c.topS, 1);
  return { legs: "trousers", boots: 0.5, ticks: true, sleeve, top, skirt: "", capsFar: "", capsMid: "", over: "" };
}

export default { prop, heads, slots, colours, palettes, faceSpec, hair, face, outfit };

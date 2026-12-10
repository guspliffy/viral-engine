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
// Colour keys (hex, or names mapped by drawStock o.map): skin, hair, top (shirt), bot (trousers), belt, shoe, hat, coat, vest, mouth;
//   each X has XS = its shade (28 % toward #1a1040 when not given). Always: trousers, mid-shin boots, 1 fold tick per knee (k >= 70).
import { n, D2R, clamp, lerp, mix, smoothD, shape, group, line, ellipse, quad, lineW, headLocal, toScreen, capLocal, skirtPts } from "./draw.mjs";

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

const faceSpec = () => ({ eye: [0.2, 0.11], blush: false, calmLids: false, browW: 0.05, mouthW: 0.022, earFrom: 0.4, iris: "#3a2418" });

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

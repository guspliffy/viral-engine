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
// Painted Skin girl (X2, FABLE-CHECK 15 item 3), all opt-in by colour key so every older woman draws byte for byte as before:
//   hair loops   two thin STANDING loops on the crown (ring 0.22 wide x 0.26 high, 0.05 thick, a real hole, centres +-0.13, base 0.04 into the crown, drawn behind the cap;
//                edge-on in profile) + the fall to the waist. The hairPin layer (layers.mjs) lies horizontal through both loop bases.
//   cuff (hex)   blouse: wide sleeves to the wrist (bell 0.45 wide, cream cuff band 0.12 with 3 cloud scallops, colour = this key, cuffS the line) and the skirt hem 0.30
//                above the floor, 0.78 half wide (1.5 x the hip); bandStyle "cloud": skirtBand 0.28 high, scalloped upper edge, 5 cloud scrolls in bandMark.
//   blush12 (hex) blush discs 0.12 across at 60 % under each visible eye.
// Jersey Devil K2 (11 Dec 2026, Mother Leeds), appended slot values: hair mobCap (linen cap: pouch 0.20 over the skull (0.30 read as a bullet), 1.2 x head wide, band 0.06, frill 0.10 with 9 scallops ear to ear, ears covered,
//   dark hair a 0.08 strip at the brow; back = pouch + nape gather; keys cap #f4efe2 / capS #d2cab6) | face worn (lids ~22 % down via faceSpec open 0.78, outer lid corner drooped 0.05 (sp.droop, draw.mjs eyeSvg o.droop, default 0) + inner brow ends up 0.05 (sp.browIn, draw.mjs), a shadow wedge under each eye (key under #d9a888),
//   no lip colour (mouth #b5806a), 2 fine lines nostril to mouth corner; not old; colour key noTear stops the tears of expr shut) | palette madder (shift #efe6d0 = blouse, shawl #7a4a3a / #5a3428,
//   skirt = main #3d3760 / #2b2647, sash in the skirt shade, no tails, hair #2a2230). The shawl is the layer shawlCross (layers.mjs). Any woman can wear any of them.
// Hands: stock.mjs mittens (no prop held by default); a held prop hangs from the hand's grip (heldProp), never from its own origin.
import { FINE, INK, n, lerp, lerp2, sgn, clamp, smoothD, shape, poly, line, ellipse, lineW, capLocal, toScreen, skirtPts, D2R, P2, pathD } from "./draw.mjs";

const prop = { H: 6.4, head: 5.9, neck: 5.3, shoulder: 5.14, hip: 3.2, knee: 1.75, ankle: 0.26, sw: 0.56, hw: 0.36, ua: 1.2, fa: 1.08, hand: 0.62,
  foot: 0.85, armW: 0.24, legW: 0.34, neckW: 0.22, hunch: 0 };
const heads = { oval: { w: 0.78, chin: 1.05, jaw: 0.42 }, heart: { w: 0.82, chin: 1.08, jaw: 0.38 }, square: { w: 0.80, chin: 1.0, jaw: 0.55 } };
const slots = { head: ["oval", "heart", "square"], hair: ["bun", "scarf", "bob", "loops", "mobCap"], face: ["mark", "crowsfeet", "lips", "worn"],
  garment: ["blouse", "dress", "coat"], palette: ["teal", "plum", "rust", "madder"] };
const colours = { skin: "#eac0a0", skinS: "#d7ab8a", hair: "#2b2030", hairS: "#1e1624", sheen: "#4a3a55", blouse: "#f4f2ec", blouseS: "#d6d0c4",
  sash: "#f2a93b", sashS: "#c98a2c", scarf: "#f2a93b", scarfS: "#c98a2c", bot: "#3a2f45", shoe: "#3a2a2a", mouth: "#6a2a38" };
const palettes = { teal: { main: "#2f8f8a", mainS: "#216b6c" }, plum: { main: "#6b2f5a", mainS: "#4d2044" }, rust: { main: "#b5532e", mainS: "#8a3a20" },
  // madder = Mother Leeds (Jersey Devil K2, 11 Dec 2026): cream shift (blouse), madder-brown shawl (layer shawlCross), dusk-violet skirt, cap linen, near-black hair; no sash tails
  madder: { main: "#3d3760", mainS: "#2b2647", blouse: "#efe6d0", blouseS: "#d3c7a8", shawl: "#7a4a3a", shawlS: "#5a3428", sash: "#2b2647", sashS: "#1e1a35", noTails: "1",
    cap: "#f4efe2", capS: "#d2cab6", hair: "#2a2230", hairS: "#1c1724", sheen: "#4a3f55", brow: "#4a3a44", noTear: "1" } };
const faceCol = { lips: { mouth: "#a8344c" }, worn: { mouth: "#b5806a", blush: "#e08a78" } };   // worn: no lip colour (a darker skin tone)

function faceSpec(id) {
  return { eye: [0.22, 0.13], blush: false, calmLids: false, browW: 0.04, mouthW: id.face === "lips" ? 0.032 : 0.022, earFrom: 0.3, iris: "#3a2418", ...(id.face === "worn" ? { open: 0.78, droop: 0.05, browIn: 0.05, blush: true, blushOp: 0.3 } : {}) };   // worn: lids ~20 % down, inner brow ends up (not in fear)
}

// a hairline for capLocal (the function form of `fringe`: a side-parted line, the default arch has no part offset).
// top = hairline height at the centre, dip = extra height at the part, px = part offset toward the away side (hh)
const hairline = (top, dip = 0, px = 0) => (F, tA, tF) => {
  const cx = clamp(F.fcx - F.f * px, -F.rx * 0.9, F.rx * 0.9), side = top + 0.05;
  return [[lerp(tA[0], cx, 0.3), side], [lerp(tA[0], cx, 0.85), top + 0.02], [cx, top - dip], [lerp(tF[0], cx, 0.85), top + 0.02], [lerp(tF[0], cx, 0.3), side]];
};
const ring = (cx, cy, rx, ry, N = 18) => Array.from({ length: N }, (_, i) => { const a = (i / N) * 2 * Math.PI; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const fill = (F, pts, col, sh, k, band = 0.3) => { const sc = toScreen(F, pts); return shape(smoothD(sc, true, 0.3), sc, col, sh, k, { band }); };

// ---- hair `mobCap` (Jersey Devil K2, 11 Dec 2026, Mother Leeds): a linen cap. Pouch 0.30 above the skull (the shell's crown lifted by a dome), 1.17 x head wide, a band 0.06
// along the front edge (the capS tie), a frill 0.10 deep with 9 scallops from ear to ear, both ears covered (sides to 0.28 / 0.34 below the head centre), the dark hair a 0.08 strip
// between the frill and the brows (out.cap, drawn under the cap). Back views: pouch + a nape gather (5 ticks on a seam 0.5 below the centre). Colour keys cap / capS (palette madder), hair.
const FRILL = { n: 9, deep: 0.10, band: 0.06, pouch: 0.22, edgeY: -0.42 };
function mobCap(F, c, k, up, out) {
  const cap = c.cap ?? "#f4efe2", capS = c.capS ?? "#d2cab6", vol = 1.14, f0 = FRILL.edgeY + up;
  const shell = (x) => -1.05 * F.ry * vol * Math.sqrt(Math.max(0, 1 - (x / (F.rx * vol)) ** 2)) + 0.04;
  // the hair strip: a normal hair cap whose hairline lies 0.08 under the frill's lower edge
  out.cap = capLocal(F, { vol: 1.08, side: 0.1, awaySide: 0.1, nape: 0.3, backY: 0.3, fringe: hairline(-0.34 + up, 0, 0) });
  let HL = null, TA = null, TF = null;
  const edge = (F2, tA, tF) => { TA = tA; TF = tF; HL = hairline(f0, 0, 0)(F2, tA, tF).map(([x, y]) => [x, Math.max(y, shell(x))]); return HL; };
  const pts = capLocal(F, { vol, side: 0.06 + up, awaySide: 0.08, nape: 0.34, backY: 0.34, fringe: edge });
  const first = F.back ? 1 : 0, last = F.back ? 17 : 14, xr = F.rx * vol;
  for (let i = first; i <= last; i++) if (pts[i][1] < 0) pts[i][1] -= FRILL.pouch * Math.sqrt(Math.max(0, 1 - ((pts[i][0] - (-0.06 * F.s)) / (xr * 1.05)) ** 2));   // the pouch
  let s = fill(F, pts, cap, capS, k);
  const ink = Math.max(1.2, 0.02 * k);
  if (!F.back && HL) {
    // the frill: 9 round scallops along the cap's whole face edge (from the ear on one side, across the brow, to the ear on the other), lying on the cap with their round ends on the face edge; the band 0.15 outside it
    const yE = 0.08 + up, P0 = [[TA[0], yE], TA, ...HL, TF, [TF[0], yE]], seg = [0];
    P0.forEach((q, i) => { if (i) seg.push(seg[i - 1] + Math.hypot(q[0] - P0[i - 1][0], q[1] - P0[i - 1][1])); });
    const tot = seg[P0.length - 1];
    const at = (u) => { const d = u * tot; let i = 1; while (i < P0.length - 1 && seg[i] < d) i++; const t = (d - seg[i - 1]) / Math.max(1e-6, seg[i] - seg[i - 1]), a = P0[i - 1], b = P0[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      let nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; const p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; if (nx * (F.fcx - p[0]) + ny * (0.1 - p[1]) < 0) { nx = -nx; ny = -ny; } return { p, n: [nx, ny] }; };
    // X2 (FABLE-CHECK 4): ONE frill path of 10 shallow arcs (0.10 wide x 0.045 deep, total depth 0.09), no per-scallop ink, edge capS 0.02, a band 0.06 behind it, a hair wisp to each ear; nothing below the ear
    const N = 10, M = 36, bandPts = [], fr = [], back = [];
    const pp = (u, off) => { const a = at(u); return F.p(a.p[0] + a.n[0] * off, a.p[1] + a.n[1] * off); };
    for (let i = 0; i < N; i++) for (let j = 0; j <= 6; j++) { const u = (i + j / 6) / N, b = 0.045 * Math.sin(Math.PI * j / 6); fr.push(pp(u, -0.045 + 0.09 * 0 + b + 0.0)); }
    for (let i = N; i >= 0; i--) back.push(pp(i / N, -0.09));
    const fd = "M" + fr.map((q) => `${n(q[0])},${n(q[1])}`).join(" L") + " L" + back.map((q) => `${n(q[0])},${n(q[1])}`).join(" L") + " Z";
    for (let i = 0; i <= M; i++) bandPts.push(pp(i / M, -0.14));
    s += line(bandPts, capS, Math.max(2, FRILL.band * 0.8 * k), { smooth: true });
    s += `<path d="${fd}" fill="${cap}" stroke="${capS}" stroke-width="${n(Math.max(1, 0.02 * k))}" stroke-linejoin="round"/>`;
    if (F.as < 0.4) for (const T of [TA, TF]) s += line(toScreen(F, [[T[0], 0.1 + up], [T[0] * 1.02, 0.2 + up], [T[0] * 1.0, 0.27 + up]]), c.hair ?? "#2a2230", Math.max(1.5, 0.03 * k), { smooth: true });
    if (k >= 50) for (const x of [-0.18, 0.1, 0.3]) s += line(toScreen(F, [[F.fcx + x * F.cf, f0 - 0.04], [F.fcx + x * F.cf * 1.5, f0 - 0.11]]), capS, lineW(k) * 0.8, { smooth: true });   // 3 gather folds up the pouch
  } else if (F.back && k >= 20) {
    const y = 0.24, g = [-0.25, 0, 0.25].map((x) => [x * F.rx * 2, y]);
    s += line(toScreen(F, [[-F.rx * 0.95, y - 0.02], [0, y + 0.03], [F.rx * 0.95, y - 0.02]]), "#a99d84", Math.max(2, 0.05 * k), { smooth: true });
    for (const [x] of g) s += line(toScreen(F, [[x, y - 0.14], [x * 0.9, y + 0.02]]), "#a99d84", lineW(k) * 0.8);
  }
  out.front += s;
}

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
  } else if (kind === "loops") {
    // Painted Skin (FABLE-CHECK 15 item 3, the girl): centre-part cap, TWO THIN STANDING LOOPS on top of the head (ring 0.22 wide x 0.26 high, 0.05 thick, a real
    // hole the background shows through, centres +-0.13 from the midline, the base sunk 0.04 into the crown) and a straight fall behind the head to the waist (+2.1).
    // The loops sit behind the cap (drawn into back), so only their upper part shows; they are flat in the picture plane: edge-on (a sliver) in profile.
    out.cap = capLocal(F, { vol: 1.07, side: -0.14 + up, awaySide: 0.06, nape: 0.3, backY: 0.3, fringe: hl(-0.38, 0.05) });
    const cx = -0.06 * s, wv0 = 0.55 + 0.45 * Math.abs(F.cy);
    const crownY = (x) => -1.05 * F.ry * 1.07 * Math.sqrt(Math.max(0, 1 - ((x - cx) / (F.rx * 1.07)) ** 2));
    const loop = (L) => {
      const x = cx + L * 0.13 * F.cy, yb = crownY(x) + 0.04, rx = 0.11 * wv0, ry = 0.13, y = yb - ry, th = 0.05, rxi = rx - th * wv0, ryi = ry - th;
      const outer = toScreen(F, ring(x, y, rx, ry, 20)), od = smoothD(outer, true, 0.3), ink = Math.max(1.2, 0.014 * k);
      const hole = rxi > 0.018 ? smoothD(toScreen(F, ring(x, y + 0.005, rxi, ryi, 16)), true, 0.3) : "";
      let g = `<path d="${od}${hole}" fill="none" stroke="${INK}" stroke-width="${n(2 * ink)}" stroke-linejoin="round"/><path d="${od}${hole}" fill="${c.hair}" fill-rule="evenodd"/>`;
      if (k >= 50 && wv0 > 0.5) g += line(toScreen(F, [[x - rx * 0.62, y - ry * 0.35], [x - rx * 0.3, y - ry * 0.72]]), c.sheen, lineW(k) * 1.2, { smooth: false });
      return g;
    };
    const fx = cx - 0.12 * s, wv = 1 - 0.25 * F.as;
    const fall = [[-0.3, 0.1], [-0.38, 0.7], [-0.36, 1.4], [-0.3, 2.0], [-0.12, 2.12], [0.12, 2.1], [0.3, 2.0], [0.36, 1.4], [0.38, 0.7], [0.3, 0.1]].map(([x, y2]) => [fx + x * wv, y2]);
    const fl = fill(F, fall, c.hair, c.hairS, k);
    const lps = F.as > 0.8 ? loop(0) : loop(-1) + loop(1);   // profile: one edge-on sliver
    if (F.back) out.front += fl;
    else out.back += fl;
    out.back += lps;
  } else if (kind === "mobCap") {
    mobCap(F, c, k, up, out);
  } else {
    out.cap = capLocal(F, { vol: 1.1, side: -0.12 + up, awaySide: 0.3, nape: 0.42, backY: 0.42, fringe: hl(-0.34, 0.04, 0.12) });
    const W = F.rx * 1.2, sh = -0.12 * s - 0.08 * s * F.as;
    const mass = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; mass.push([sh + W * Math.cos(a), 1.05 * F.ry * 1.1 * Math.sin(a)]); }
    mass.push([sh + W * 1.02, 0.12], [sh + W * 0.96, 0.4], [sh + W * 0.45, 0.44], [sh - W * 0.45, 0.44], [sh - W * 0.96, 0.4], [sh - W * 1.02, 0.12]);
    out.back += fill(F, mass, c.hair, c.hairS, k);
  }
  // one sheen stroke on the lit (screen-left) crown
  if (!F.back && k >= 50 && kind !== "scarf" && kind !== "mobCap") out.front += line(toScreen(F, [[-F.rx * 0.75 - 0.06 * s, -0.3], [-F.rx * 0.55 - 0.06 * s, -0.42], [-F.rx * 0.25 - 0.06 * s, -0.5]]), c.sheen, lineW(k) * 1.4, { smooth: true });
  return out;
}

// ---- expression `shut` (Painted Skin K1, the girl weeping): pose.expr = "shut" or { state: "shut", ... }. The pose hook turns it into a calm face with the
// eyes shut (stock blink 1: the closed arc, brows 0.02 lower); face() then paints the stock brows out in skin and draws them again with the inner end
// 0.07 up and the outer end 0.015 down, and two tears (one per visible eye): a light-blue trail from the lid down the cheek ending in a drop 0.045 x 0.065.
function poseHook(p0) {
  const ex = p0.expr, st = typeof ex === "string" ? ex : ex?.state;
  if (st !== "shut") return p0;
  return { ...p0, expr: { ...(typeof ex === "object" ? ex : {}), state: "calm", blink: 1, talk: 0, gs: "shut" } };
}
function shutFace(F, c, fb, ctx) {
  const k = F.k, sp = ctx.sp, by = fb.ey - 0.23 + 0.02 - 0.03;
  let s = "";
  for (const e of fb.eyes) {
    const sd = e.side, w = e.w, cx = fb.fx(sd * 0.18), r = 0.1 * (w / sp.eye[0]), p0 = F.p(cx - sd * r, by + 0.03), p1 = F.p(cx + sd * r, by + 0.03), pm = F.p(cx, by + 0.005);
    if (!ctx.fineKind) s += `<path d="M${n(p0[0])},${n(p0[1])} Q${n(pm[0])},${n(pm[1])} ${n(p1[0])},${n(p1[1])}" fill="none" stroke="${c.skin}" stroke-width="${n(Math.max(1.5, sp.browW * k) + 4)}" stroke-linecap="round"/>`;
    const a = F.p(cx - sd * r * 1.05, by - 0.1), b = F.p(cx + sd * r, by + 0.02), m = F.p(cx - sd * r * 0.1, by - 0.055);
    s += `<path d="M${n(a[0])},${n(a[1])} Q${n(m[0])},${n(m[1])} ${n(b[0])},${n(b[1])}" fill="none" stroke="${c.brow ?? c.hair}" stroke-width="${n(Math.max(1.5, sp.browW * k))}" stroke-linecap="round"/>`;
    // tear: from the lid centre down the cheek, on the cheek side of the eye
    const t0 = F.p(cx + sd * 0.01, fb.ey + 0.06), t1 = F.p(cx + sd * 0.02, fb.ey + 0.22), td = F.p(cx + sd * 0.02, fb.ey + 0.26);
    if (!c.noTear) s += line([t0, t1], "#bfe0ee", Math.max(1.2, 0.022 * k), { smooth: false })
      + `<path d="M${n(td[0])},${n(td[1] - 0.035 * k)} Q${n(td[0] + 0.045 * k)},${n(td[1] + 0.01 * k)} ${n(td[0])},${n(td[1] + 0.03 * k)} Q${n(td[0] - 0.045 * k)},${n(td[1] + 0.01 * k)} ${n(td[0])},${n(td[1] - 0.035 * k)} Z" fill="#cfeaf4" stroke="#7fb3c9" stroke-width="${n(Math.max(0.8, 0.01 * k))}"/>`;
  }
  return s;
}

function face(F, c, fb, ctx) {
  const k = F.k, slot = ctx.id.face;
  let s = "";
  if (ctx.pose.expr?.gs === "shut") s += shutFace(F, c, fb, ctx);
  if (c.blush12 && k >= 40) for (const e of fb.eyes) s += ellipse(F.p(fb.fx(e.side * 0.3), fb.ey + 0.17), 0.06 * k * (0.5 + 0.5 * F.cf), 0.06 * k, c.blush12, { op: 0.6 });   // Painted Skin: blush discs 0.12 at 60 %
  if (slot === "worn" && k >= 40) {   // Mother Leeds (K2): a shadow wedge under each eye (key under, default #d9a888) + 2 fine lines from the nostril wings to the mouth corners (not old)
    const sh = c.under ?? "#d9a888", ny = fb.nodY;
    for (const e of fb.eyes) {
      const W = e.w * k, H = 0.13 * k, d = e.side, a = [e.c[0] - d * W * 0.5, e.c[1] + 0.35 * H], b = [e.c[0] + d * W * 0.55, e.c[1] + 0.25 * H], m = [e.c[0], e.c[1] + 0.5 * H];
      s += `<path d="M${n(a[0])},${n(a[1])} Q${n(m[0])},${n(m[1] + 0.15 * k)} ${n(b[0])},${n(b[1])} Q${n(m[0])},${n(m[1] + 0.02 * k)} ${n(a[0])},${n(a[1])} Z" fill="${sh}" opacity="0.6"/>`;
    }
  }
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
  const len = Math.min((st === "torn" ? 0.2 : TAIL_LEN) * k, FINE.on && R.floorY != null ? Math.max(0.3 * k, R.floorY - K[1] - 0.12 * k) : Infinity), half = (t) => lerp(0.14, 0.17, t) * k * (st === "torn" ? 1.1 : 1);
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
// c.bandStyle "cloud" (Painted Skin girl): the band is 0.28 high, its upper edge scalloped (5 bumps of 0.05), 5 cloud scrolls (a curl + a tail, 0.14 wide) in c.bandMark
function cloudBandSvg(sp, k, c) {
  const { a, b, m } = hemBand(sp, k, 0.04, 0.28), N = 5, along = (row, t) => { const f = t * 4, i = Math.min(3, Math.floor(f)); return lerp2(row[i], row[i + 1], f - i); };
  const up = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) { const t = (i + j / 6) / N, p = along(b, t); up.push([p[0], p[1] - 0.05 * k * Math.sin(Math.PI * j / 6)]); }
  up.push(along(b, 1));
  const pg = [...a, ...up.slice().reverse()], mk = c.bandMark ?? c.mainS, W = Math.hypot(m[4][0] - m[0][0], m[4][1] - m[0][1]), sx = clamp(W / (N * 0.3 * k), 0.3, 1);
  let s = `<path d="${smoothD(pg, true, 0.15)}" fill="${c.skirtBand}"/>`;
  if (k < 40) return s;
  for (let i = 0; i < N; i++) {
    const p = along(m, (i + 0.5) / N), R = 0.062 * k, pts = [];
    for (let q = 0; q <= 14; q++) { const th = q / 14 * 1.75 * Math.PI, r = R * (1 - 0.72 * q / 14); pts.push([p[0] + 0.03 * k * sx + r * Math.cos(th + 3.4) * sx, p[1] - 0.01 * k + r * Math.sin(th + 3.4)]); }
    pts.push([p[0] - 0.12 * k * sx, p[1] + 0.045 * k]);
    s += line(pts.reverse(), mk, Math.max(1, 0.014 * k), { smooth: true });
  }
  return s + line(a, mk, Math.max(1, 0.012 * k), { smooth: true });
}
function skirtBandSvg(sp, k, c, shape0 = true) {
  if (!c.skirtBand) return "";
  if (c.bandStyle === "cloud") return cloudBandSvg(sp, k, c);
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
  const cloud = g === "blouse" && !!c.cuff;   // Painted Skin girl: hem 0.30 above the floor, 0.78 half wide (1.5 x the hip), wide sleeves to the wrist in a cream cloud cuff
  const sk = cloud ? { from: 1.3, wTop: 0.37, wHip: 0.52, hemW: 0.78, floor: 0.3 } : g === "blouse" ? { from: 1.3, wTop: 0.37, wHip: 0.52, hemW: 0.75, hemU: 0.55 } : g === "dress" ? { from: 1.3, wTop: 0.37, wHip: 0.52, hemW: 0.8, floor: 0.12 }
    : { from: 1.3, wTop: 0.37, wHip: 0.5, hemW: 0.62, hemU: 0.05 };
  // skirt / dress / coat skirt (DESIGN 3.4: rebuilt every frame from the knees and shins) + 3 folds in the shade tone
  const sp = skirtPts(R, k, B, P, { ...sk, cloth: ctx.pose.cloth, fill: [c.main, c.mainS] });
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
  if (!back && g !== "coat" && !c.noTails && !((ctx.pose.cloth?.tent ?? 0) > 0.4 || ctx.pose.noTails)) {
    const kc = B.at(1.36, ox), t1 = [B.at(1.4, ox - 0.03), B.at(1.88, ox - 0.12), B.at(1.84, ox - 0.02), B.at(1.4, ox + 0.02)], t2 = [B.at(1.4, ox), B.at(1.8, ox + 0.04), B.at(1.76, ox + 0.13), B.at(1.4, ox + 0.05)];
    top += poly(t1, c.sash, c.sashS, k, { tension: 0.2 }) + poly(t2, c.sash, c.sashS, k, { tension: 0.2 }) + shape(`M${n(kc[0] - 0.07 * k)},${n(kc[1])} a${n(0.07 * k)},${n(0.06 * k)} 0 1 0 ${n(0.14 * k)},0 a${n(0.07 * k)},${n(0.06 * k)} 0 1 0 ${n(-0.14 * k)},0 Z`, null, c.sash, null, k);
  }
  top += beadString(ctx);
  // c.cuff (hex, the cuff band): the sleeve is soft to 0.6 of the forearm, then a straight-sided bell 0.45 wide runs to the wrist and ends in a cream cuff band 0.12 with a
  // scalloped lower edge (3 cloud bumps). Far arms under the body (skirt layer), near arms on top (over); a folded arm (hands at the face) keeps the plain sleeve.
  const cuffs = { far: "", near: "" };
  if (cloud) {
    const Y = (R.Y ?? 0) * D2R, sideView = Math.abs(Math.sin(Y)) >= 0.3, aw = P.armW * k;
    for (const S of ["L", "R"]) {
      if (ctx.fold[S]) continue;
      const part = R.parts.find((p) => p.name === "arm" + S), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), d = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, u = [(wr[0] - el[0]) / d, (wr[1] - el[1]) / d], nv = [-u[1], u[0]];
      const W = 0.225 * k, at = (t, w) => [el[0] + (wr[0] - el[0]) * t + nv[0] * w, el[1] + (wr[1] - el[1]) * t + nv[1] * w], t0 = 1 - 0.12 / P.fa;
      const bell = [at(0.6, -0.55 * aw), at(0.78, -0.85 * W), at(0.96, -W), at(0.98, -W), at(0.98, W), at(0.96, W), at(0.78, 0.85 * W), at(0.6, 0.55 * aw)];
      let fl = shape(smoothD(bell, true, 0.1), bell, c[topF], c[topS], k, { band: 0.3 });
      const edge = []; for (let j = 0; j < 3; j++) for (let q = 0; q < 5; q++) edge.push(at(0.99 + 0.04 * Math.sin(Math.PI * q / 4), -W + (j + q / 4) * 2 * W / 3));
      const band = [at(t0, -W), ...edge, at(t0, W)];
      fl += `<path d="${smoothD(band, true, 0.12)}" fill="${c.cuff}" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.02 * k))}" stroke-linejoin="round"/>`
        + line([at(t0 + 0.06, -0.8 * W), at(t0 + 0.06, 0.8 * W)], c.cuffS ?? c.skirtBand ?? c.mainS, Math.max(1, 0.012 * k));
      if (ctx.deepArm?.[S] > 0) { ctx.cuffs[S] = fl; continue; }
      cuffs[sideView && part && R.far(part) ? "far" : "near"] += fl;
    }
  }
  return { legs: g === "coat" ? "trousers" : "skin", legFill: "bot", legShade: "botS", boots: 0, ticks: false, sleeve: cloud ? { fill: topF, shade: topS, soft: true, to: 0.6 } : { fill: topF, shade: topS }, skirt: skirt + cuffs.far, top, capsFar: "", capsMid: "", over: cuffs.near };
}

export default { prop, heads, slots, colours, palettes, faceCol, faceSpec, hair, face, outfit, pose: poseHook };

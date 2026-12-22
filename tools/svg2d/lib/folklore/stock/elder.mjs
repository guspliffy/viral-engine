// Folklore stock cast: the ELDER (grandmother, about 70). Fable DESIGN.md section 2 "Elder" + section 1 rules (9 Dec 2026, round 3).
// default export = { prop, heads, slots, colours, palettes, faceSpec, hair, face, outfit } (BUILD-BRIEF Round 3 contract). Draw her with
//   const gran = makeStock("elder", { owner: "gran", hair: "scarf", garment: "blanket", palette: "moss" });  svg += drawStock(gran, pose, at)
// Body (prop, hh): H 5.6, head 5.1, neck 4.5, shoulder 4.36, hip 2.7, knee 1.48, ankle 0.24, sw 0.54, hw 0.34, ua 1.04, fa 0.94,
//   hand 0.58, foot 0.78, armW 0.26, legW 0.34, neckW 0.24, hunch 12. Legs are NEVER drawn (outfit legs "none"): only the shoes,
//   whose tips show under the hem (hem 0.1 hh above the floor). Hands below the chin except in a face pose (DESIGN 3.8).
// Slots (first = default):
//   head    round (w 0.86, chin 0.98) | long (0.78, 1.1) | jowls (0.9, 0.96, square jaw + 2 jowl lines)
//   hair    bun (white cap, top bun r 0.26 at 0.3 over the crown, 0.15 to the away side, red ribbon) | scarf (head scarf in
//           the ribbon colour over a white hairline, knot at the nape) | plait (one rigid plait BEHIND the torso; on top in back view)
//   face    lines (2 forehead lines) | mole | glasses (ink rims). Always: calm eyes = lid arcs (open almonds only stern / afraid),
//           2 crow's-feet ticks per eye, 2 cheek lines, blush, brows #d9d2c4. Fine lines drop below k 70.
//   garment robe (floor bell robe 1.3 at the chest, 2.4 at the hem, lining band 0.15, 4 folds + shawl over both shoulders to
//           0.45 below the shoulder line, brooch at the chest) | dress (narrower bell 2.0 + cream apron + collar) |
//           blanket (robe + rust blanket cape to mid-thigh with a lining stripe)
//   palette indigo | brown (#3a2a2a) | moss (#55633a): robe, sleeves and shawl.
// X2 (FABLE-CHECK 15 item 11): face longbeard (Taoist) + new face crone (servant: lines + crow's feet) have OPEN eyes by default (0.19 x 0.09), the lid arcs only in pose.expr
//   "warm"; longbeard: brows 0.07 white, stern (inner ends 15 deg down; fear lifts them), both ears in a front view; hair topknot: 3 combed strands + short wrap ends;
//   new hair crownbun (bun r 0.26 seated 0.08 into the crown, no stalk). colour key trim (hex): trim band 0.10 on both cuffs + the robe hem band 0.10. pose.lag trails the beard tip.
// pose extras read here: pose.sway (hh, hem sway + trunk / head lean, + = screen right; DESIGN walk: +-0.06; see poseHook). Prop staff: not drawn here (a prop file).
import { INK, n, D2R, clamp, lerp, lerp2, P2, uid, smoothD, pathD, shape, line, quad, ellipse, lineW, inkW, capLocal, toScreen, hull, skirtPts, headLocal, lidArc, FINE } from "./draw.mjs";
import { robeFolds } from "./fine.mjs";
import { topKnot } from "./man.mjs";
import { tubeOutline } from "../../folklimbs.mjs";

const prop = { H: 5.6, head: 5.1, neck: 4.5, shoulder: 4.36, hip: 2.7, knee: 1.48, ankle: 0.24, sw: 0.54, hw: 0.34, ua: 1.04, fa: 0.94, hand: 0.58,
  foot: 0.78, armW: 0.26, legW: 0.34, neckW: 0.24, hunch: 12 };
const heads = { round: { w: 0.86, chin: 0.98, jaw: 0.45 }, long: { w: 0.78, chin: 1.1, jaw: 0.5 }, jowls: { w: 0.9, chin: 0.96, jaw: 0.6 } };
const slots = { head: ["round", "long", "jowls"], hair: ["bun", "scarf", "plait", "topknot", "crownbun"], face: ["lines", "mole", "glasses", "longbeard", "crone"], garment: ["robe", "dress", "blanket"],
  palette: ["indigo", "brown", "moss"] };
const colours = { skin: "#e6bf9e", skinS: "#d7ab8a", hair: "#efebe3", hairS: "#c9c1b3", brow: "#d9d2c4", mouth: "#6a2a38", lining: "#f2a93b", ribbon: "#d8443a",
  shoe: "#5a3d2e", shoeS: "#3f2a20", apron: "#ece0c4", apronS: "#d9cba9", blanket: "#b5532e", blanketS: "#8a3a20" };
const palettes = { indigo: { top: "#2b2f6b", topS: "#20234f", shawl: "#363a7d" }, brown: { top: "#3a2a2a", topS: "#2a1d1d", shawl: "#4b3836" },
  moss: { top: "#55633a", topS: "#3c4728", shawl: "#65744a" } };
// face longbeard (the Taoist) and crone (the servant) have OPEN eyes by default (FABLE-CHECK 15 item 11: the lid arcs read as a smile in every view); the arcs only in pose.expr "warm"
const faceSpec = (id) => (id?.face === "longbeard" || id?.face === "crone"
  ? { eye: [0.19, 0.09], blush: id.face !== "longbeard", calmLids: false, browW: 0.04, mouthW: 0.022, earFrom: 0.3, iris: id.face === "longbeard" ? "#3a2a20" : "#5a4636" }
  : { eye: [0.17, 0.08], blush: id?.face !== "longbeard", calmLids: true, browW: 0.04, mouthW: 0.022, earFrom: 0.3, iris: "#5a4636" });

const loc = (F, pts) => pts.map((q) => F.p(q[0], q[1]));
const circ = (cx, cy, rx, ry, N = 20) => Array.from({ length: N }, (_, i) => [cx + rx * Math.cos((i / N) * 2 * Math.PI), cy + ry * Math.sin((i / N) * 2 * Math.PI)]);
const bboxX = (pts) => [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
const clipOpen = (d) => { const id = uid("c"); return [`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`, "</g>"]; };
// the hard shade band (screen-right share of a bbox) clipped to a path
const shadeIn = (d, box, col, band = 0.3) => { const [x0, x1, y0, y1] = box, bx = x1 - (x1 - x0) * band, [a, b] = clipOpen(d);
  return `${a}<rect x="${n(bx)}" y="${n(y0 - 2)}" width="${n(x1 - bx + 2)}" height="${n(y1 - y0 + 4)}" fill="${col}"/>${b}`; };

// ---------------------------------------------------------------- hair (white cap + bun | scarf | plait)
function hair(F, c, ctx) {
  const k = F.k, h = ctx.id.hair, crown = -1.05 * F.ry, fine = k >= 70;
  const cap = capLocal(F, { vol: 1.05, side: -0.2, awaySide: -0.1, nape: 0.14, fringe: h === "scarf" ? -0.3 : -0.5 });   // pulled back: the whole face shows
  let back = "", front = "";
  if (h === "bun" || h === "crownbun") {   // crownbun (the servant): the bun r 0.26 sits ON the crown (overlap 0.08), the ribbon wraps its base, no gap / stalk
    const seat = h === "crownbun", bx = -0.15 * F.s, by = crown - (seat ? 0.18 : 0.3), bp = loc(F, circ(bx, by, 0.26, 0.26));
    back += shape(smoothD(bp, true, 0.35), bp, c.hair, c.hairS, k, { band: 0.3 });
    if (fine) back += line(loc(F, [[bx - 0.15, by + 0.06], [bx - 0.02, by - 0.17], [bx + 0.16, by - 0.04]]), c.hairS, lineW(k), { smooth: true })
      + line(loc(F, [[bx - 0.06, by + 0.13], [bx + 0.1, by + 0.07], [bx + 0.08, by - 0.08]]), c.hairS, lineW(k), { smooth: true });
    const rb = loc(F, seat ? [[bx - 0.2, by + 0.09], [bx + 0.2, by + 0.09], [bx + 0.21, by + 0.19], [bx - 0.21, by + 0.19]] : [[bx - 0.17, by + 0.18], [bx + 0.17, by + 0.18], [bx + 0.19, by + 0.3], [bx - 0.19, by + 0.3]]);
    front += shape(smoothD(rb, true, 0.2), rb, c.ribbon, c.ribbonS, k, { band: 0.3 });
    if (fine && !F.back) for (const j of [-1, 1]) {   // combed-back strands from the hairline to the bun
      const a = [clamp(F.fcx + j * 0.2 * F.cf, -F.rx * 0.9, F.rx * 0.9), -0.4], e = [bx + j * 0.1, crown + 0.02];
      front += line(loc(F, [a, [lerp(a[0], e[0], 0.5) + j * 0.04, lerp(a[1], e[1], 0.5)], e]), c.hairS, lineW(k), { smooth: true });
    }
    if (fine && F.back) for (const j of [-1, 1]) front += line(loc(F, [[j * 0.2, 0.22], [j * 0.17, -0.1], [bx + j * 0.08, crown + 0.02]]), c.hairS, lineW(k), { smooth: true });
  }
  if (h === "topknot") {   // Painted Skin K1: the man's knot on the crown, wrap in c.wrap (fallback c.ribbon); X2: shorter wrap ends (no bow) + 3 combed-back strands from the hairline
    if (fine && !F.back) for (const j of [-1, 0, 1]) { const a = [clamp(F.fcx + j * 0.24 * F.cf, -F.rx * 0.9, F.rx * 0.9), -0.5], e = [-0.1 * F.s + j * 0.07, crown - 0.1]; front += line(loc(F, [a, [lerp(a[0], e[0], 0.5) + j * 0.03, lerp(a[1], e[1], 0.5)], e]), c.hairS, lineW(k), { smooth: true }); }
    front += topKnot(F, c, { vol: 1.05, tail: 0.5 }).front;
  }
  if (h === "scarf") {
    const sc = capLocal(F, { vol: 1.13, side: 0.12, awaySide: 0.3, nape: 0.42, fringe: -0.36 }), sp = toScreen(F, sc);
    front += shape(smoothD(sp, true, 0.3), sp, c.ribbon, c.ribbonS, k, { band: 0.3 });
    if (fine && !F.back) front += line(loc(F, [[F.fcx - 0.3 * F.cf, -0.3], [F.fcx, -0.44], [F.fcx + 0.3 * F.cf, -0.3]]), c.ribbonS, lineW(k), { smooth: true });
    // knot + two tails at the nape: behind the head in side views, on top in the back view
    const kx = F.back ? 0 : -F.f * F.rx * 0.95 * F.as, ky = 0.36, knot = loc(F, circ(kx, ky, 0.07, 0.055, 12));
    const tails = [loc(F, [[kx - 0.05, ky], [kx - 0.12, ky + 0.3], [kx + 0.01, ky + 0.26]]), loc(F, [[kx + 0.02, ky], [kx + 0.1, ky + 0.27], [kx + 0.14, ky + 0.2]])];
    const ks = tails.map((t) => shape(pathD(t), t, c.ribbon, c.ribbonS, k, { band: 0.3 })).join("") + shape(smoothD(knot, true, 0.35), knot, c.ribbon, null, k);
    if (F.back) front += ks; else if (F.as > 0.3) back += ks;
  }
  if (h === "plait") {
    const px = F.back ? 0 : -F.f * F.rx * 0.6 * F.as, top = F.p(px, 0.28), dn = [0, 1], N = 4, L = 0.95 * k, list = [];
    for (let i = 0; i < N; i++) {
      const cy = top[1] + (i + 0.5) / N * L * dn[1], cx = top[0] + (i % 2 ? 0.03 : -0.03) * k, r = (0.11 - i * 0.012) * k;
      const pts = circ(cx, cy, r, 0.15 * k, 16); list.push(pts);
    }
    let s = "";
    for (const p of list) s += `<path d="${smoothD(p, true, 0.35)}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}"/>`;
    for (const p of list) s += shape(smoothD(p, true, 0.35), p, c.hair, c.hairS, k, { ink: false, band: 0.3 });
    if (fine) list.forEach((p, i) => { const cx = (p[0][0] + p[8][0]) / 2, cy = (p[4][1] + p[12][1]) / 2; s += quad([cx - 0.07 * k, cy - 0.06 * k], [cx, cy + 0.03 * k], [cx + 0.07 * k, cy - 0.06 * k], c.hairS, lineW(k)); });
    const ey = top[1] + L, tie = [[top[0] - 0.07 * k, ey - 0.02 * k], [top[0] + 0.07 * k, ey - 0.02 * k], [top[0] + 0.07 * k, ey + 0.05 * k], [top[0] - 0.07 * k, ey + 0.05 * k]];
    const tuft = [[top[0] - 0.05 * k, ey + 0.05 * k], [top[0] + 0.05 * k, ey + 0.05 * k], [top[0] + 0.02 * k, ey + 0.2 * k], [top[0] - 0.03 * k, ey + 0.18 * k]];
    s = shape(smoothD(tuft, true, 0.3), tuft, c.hair, c.hairS, k) + s + shape(pathD(tie), tie, c.ribbon, null, k);
    if (F.back) front += s; else back += s;
  }
  if (F.back && ctx.id.face === "longbeard") {   // seen from behind the beard shows only past the jaw: grown 1.1, toward the face side in a back 3/4
    const pts = toScreen(F, headLocal(F).filter((q) => q[1] > 0.05).map((q) => [q[0] * 1.1 + F.f * 0.15 * F.as, q[1] + 0.12 * clamp((q[1] - 0.05) / 0.45) ** 2]));
    back += shape(smoothD(pts, true, 0.25), pts, c.hair, c.hairS, k, { band: 0.3 });
  }
  return { back, cap, fill: "hair", shade: "hairS", front };
}


// ---- longbeard (Painted Skin K1, the Taoist): full white beard from the sideburn over the jaw, 1.05 hh below the chin (to the chest), a notched tip,
// short moustache joined to it (M under the nose), thick white brows with a hair-shade rim. Mouth redrawn on top (skin-shade line in the beard).
function longbeard(F, c, fb, ctx) {
  const k = F.k, e = ctx.e, as = F.as, f = F.f, y = fb.nodY, yc = F.chin * F.ry, fine = k >= 70;
  const bx = (x) => F.fcx + x * F.cf + (x * f > 0 ? f * 0.1 * as * Math.min(1, Math.abs(x) / 0.3) : 0);
  const right = [[0.37, 0.0], [0.41, 0.2], [0.42, yc * 0.95], [0.38, yc + 0.2], [0.29, yc + 0.48], [0.16, yc + 0.82], [0.07, yc + 0.95]];
  const lag = ctx.pose.lag ?? 0;   // pose.lag (hh, + = screen right; actions strike): the beard tip trails the trunk
  const lower = [...right, [0.0, yc + 1.05], ...right.slice().reverse().map(([x, yy]) => [-x, yy])].map(([x, yy]) => [bx(x) + lag * clamp((yy - yc) / 1.0) ** 1.5, yy + y * (yy < yc ? 1 : 0)]);
  const up = [[-0.37, 0.0], [-0.3, 0.12], [-0.2, 0.2], [-0.12, 0.245], [-0.05, 0.2], [0, 0.215], [0.05, 0.2], [0.12, 0.245], [0.2, 0.2], [0.3, 0.12], [0.37, 0.0]].map(([x, yy]) => [bx(x), yy + y]);
  const pts = toScreen(F, [...lower, ...up]), d = smoothD(pts, true, 0.18);
  // the outline runs: right side down the beard, round the tip, up the left side, then the upper edge from left to right
  let s = shape(d, pts, c.hair, c.hairS, k, { band: 0.3 });
  if (fine) for (const [x0, x1] of [[-0.2, -0.14], [0, 0], [0.2, 0.12]]) s += line(toScreen(F, [[bx(x0), yc * 0.7], [bx(x1 * 0.8), yc + 0.35], [bx(x1 * 0.5), yc + 0.8]]), c.hairS, lineW(k), { smooth: true });
  // mouth on the beard: a skin-shade rim so it reads on white
  const mc = fb.mouth, mw = 0.08 * (1 - 0.35 * as), rim = c.skinS, sw = Math.max(1.5, 0.022 * k);
  if (e.scream) s += ellipse(mc, 0.08 * k * (1 - 0.3 * as), 0.13 * k, "#5a1f30", { stroke: rim, sw: Math.max(1, 0.012 * k) });
  else if (e.fear) s += ellipse(mc, 0.04 * k, 0.035 * k, "#5a1f30", { stroke: rim, sw: Math.max(1, 0.012 * k) });
  else if (e.talk > 0.05) { const op = (0.05 + 0.09 * clamp(e.talk)) * k, a = [mc[0] - mw * k, mc[1]], b = [mc[0] + mw * k, mc[1]];
    s += `<path d="M${n(a[0])},${n(a[1])} Q${n(mc[0])},${n(mc[1] - 0.01 * k)} ${n(b[0])},${n(b[1])} Q${n(mc[0])},${n(mc[1] + 2 * op)} ${n(a[0])},${n(a[1])} Z" fill="#5a1f30" stroke="${rim}" stroke-width="${n(Math.max(1, 0.012 * k))}"/>`; }
  else s += quad([mc[0] - mw * k, mc[1] - 0.005 * k], [mc[0], mc[1] + 0.025 * k], [mc[0] + mw * k, mc[1] - 0.01 * k], rim, sw);
  // thick white brows (over the stock brow): 0.07 wide, a hair-shade rim 0.09; stern by default: the inner ends 15 deg down (fear lifts them 15 deg up)
  for (const eye of fb.eyes) {
    const w = eye.w, sd = eye.side, by = fb.ey - 0.25 + (e.blink > 0.5 ? 0.02 : 0) - (e.fear ? 0.07 : 0), cx = fb.fx(sd * 0.18), r = 0.12 * (w / 0.17), dy = Math.tan(15 * D2R) * r * 2 * (e.fear ? -1 : 1);
    const bp = [F.p(cx - sd * r, by + dy / 2), F.p(cx, by - 0.012), F.p(cx + sd * r * 1.1, by - dy / 2)];
    s += `<path d="M${n(bp[0][0])},${n(bp[0][1])} Q${n(bp[1][0])},${n(bp[1][1])} ${n(bp[2][0])},${n(bp[2][1])}" fill="none" stroke="${c.hairS}" stroke-width="${n(Math.max(2, 0.09 * k))}" stroke-linecap="round"/>`
      + `<path d="M${n(bp[0][0])},${n(bp[0][1])} Q${n(bp[1][0])},${n(bp[1][1])} ${n(bp[2][0])},${n(bp[2][1])}" fill="none" stroke="${c.brow}" stroke-width="${n(Math.max(1.5, 0.07 * k))}" stroke-linecap="round"/>`;
  }
  return s;
}

// ---------------------------------------------------------------- face extras (on top of draw.mjs faceSvg)
function face(F, c, fb, ctx) {
  const k = F.k, id = ctx.id, f = F.f, as = F.as, nod = fb.nodY, fine = k >= 70;
  const L = (pts, col = c.skinS, w = lineW(k)) => line(loc(F, pts), col, w, { smooth: pts.length > 2 });
  const shows = (side) => !(side !== f && as > 0.6);
  let s = "";
  if (id.face === "longbeard" && !F.back && as < 0.3) for (const sd of [-1, 1]) {   // front view: both ears (the stock draws only the away-side ear in a turn), half behind the contour
    const ex = sd * (F.rx + 0.015), ey2 = fb.ey - 0.02 + nod * 0.5, ep = loc(F, circ(ex, ey2, 0.065, 0.105, 14));
    s += shape(smoothD(ep, true, 0.35), ep, c.skin, null, k) + L([[ex - sd * 0.01, ey2 - 0.05], [ex + sd * 0.0, ey2], [ex - sd * 0.01, ey2 + 0.05]], c.skinS);
  }
  if (ctx.pose.expr?.warm) for (const e of fb.eyes) {   // expr "warm": the closed arcs (the eyes are blinked shut by the pose hook): the closed curve is painted out, the lid arc drawn
    const a = e.w * k / 2, o0 = [e.c[0] - e.side * a, e.c[1]], o1 = [e.c[0] + e.side * a, e.c[1] - 0.03 * k], lw = Math.max(1.5, 0.04 * k);
    s += (ctx.fineKind ? "" : `<path d="M${n(o0[0])},${n(o0[1])} Q${n(e.c[0])},${n(e.c[1] + 0.25 * e.w * 0.09 / 0.19 * k)} ${n(o1[0])},${n(o1[1])}" fill="none" stroke="${c.skin}" stroke-width="${n(lw + 4)}" stroke-linecap="round"/>`) + lidArc(e.c, e.w * k, k, e.side);
  }
  if (fine) {
    for (const e of fb.eyes) {   // crow's feet: 2 ticks past the outer corner (in profile on the back side of the eye)
      const out = as > 0.5 && e.side === f ? -e.side : e.side, cx = fb.fx(e.side * 0.18), ox = cx + out * (e.w / 2 + 0.03);
      s += L([[ox, fb.ey - 0.012], [ox + out * 0.055, fb.ey - 0.045]]) + L([[ox, fb.ey + 0.015], [ox + out * 0.055, fb.ey + 0.042]]);
    }
    for (const side of [-1, 1]) if (shows(side)) s += L([[fb.fx(side * 0.1), 0.09 + nod], [fb.fx(side * 0.165), 0.18 + nod], [fb.fx(side * 0.15), 0.27 + nod]]);
    if (id.head === "jowls") for (const side of [-1, 1]) if (shows(side)) s += L([[fb.fx(side * 0.26), 0.3 + nod], [fb.fx(side * 0.25), 0.37 + nod], [fb.fx(side * 0.2), 0.42 + nod]]);
    if (id.face === "lines" || id.face === "crone") for (const y of [-0.36, -0.43]) s += L([[fb.fx(-0.15), y + nod + 0.01], [fb.fx(0), y + nod - 0.012], [fb.fx(0.15), y + nod + 0.01]]);
  }
  if (id.face === "longbeard") s += longbeard(F, c, fb, ctx);
  if (id.face === "mole" && shows(-1)) s += ellipse(F.p(fb.fx(-0.23), 0.21 + nod), Math.max(1.5, 0.02 * k), Math.max(1.5, 0.02 * k), "#7a4a3a");
  if (id.face === "glasses") {
    const sw = Math.max(1.5, 0.022 * k), rims = [];
    for (const e of fb.eyes) { const sc = e.w / 0.17, cx = fb.fx(e.side * 0.18); rims.push({ e, cx, rx: 0.115 * sc });
      s += ellipse(F.p(cx, fb.ey), 0.115 * sc * k, 0.085 * k, "none", { stroke: INK, sw }); }
    if (rims.length === 2) { const [a, b] = rims[0].e.side < rims[1].e.side ? rims : [rims[1], rims[0]];
      s += quad(F.p(a.cx + a.rx, fb.ey - 0.01), F.p((a.cx + b.cx) / 2, fb.ey - 0.05), F.p(b.cx - b.rx, fb.ey - 0.01), INK, sw); }
    if (as > 0.3 && rims.length) { const r = rims.find((q) => q.e.side === f) ?? rims[0];
      s += line([F.p(r.cx - f * r.rx, fb.ey - 0.01), F.p(-f * F.rx * (1 - 0.72 * as), -0.02)], INK, sw); }
  }
  return s;
}

// ---------------------------------------------------------------- garments
const ROBE = { waist: 0.66, hip: 0.8, hemW: 1.2, hemD: 0.55, band: 0.15, folds: true };
const DRESS = { waist: 0.6, hip: 0.72, hemW: 1.0, hemD: 0.5, band: 0.07, folds: true };
const SHAWL = { col: "shawl", W: 0.74, D: 0.44, W2: 0.8, D2: 0.5, bot: 0.59, front: 0.8, back: 0.64, capLen: 0.62, brooch: true };
const BLANKET = { col: "blanket", W: 0.78, D: 0.48, W2: 0.92, D2: 0.58, bot: 1.0, front: 1.12, back: 1.06, capLen: 0.98, stripe: true };
const view = (ctx) => { const Y = (ctx.R.Y ?? 0) * D2R; return { cY: Math.cos(Y), sY: Math.sin(Y) }; };

// the floor bell (DESIGN 3.4 via skirtPts, hem 0.1 above the floor under the ankles) + the bodice rows up to the collar
function robePts(ctx, g) {
  const { R, k, P, B } = ctx, hemHalf = B.wid(g.hemW, g.hemD) / B.wid(1, 0.8);
  const sk = skirtPts(R, k, B, P, { from: 0.95, wTop: g.waist, wHip: g.hip, hemW: hemHalf, floor: 0.1, sway: ctx.pose.sway ?? 0, cloth: { ...(ctx.pose.cloth ?? {}), run: 0 }, fill: [ctx.c.top, ctx.c.topS] });   // elder hobbles: no run lift (legs never drawn)
  const row = (d, W, D, sh = 0) => { const w = B.wid(W, D), cx = sh * B.fw; return [B.at(d, cx - w), B.at(d, cx + w)]; };
  const ch = row(0.55, 0.65, 0.42), so = row(0.16, 0.5, 0.36, -0.04), co = row(0, 0.17, 0.15);
  return { sk, pts: [...sk, ch[1], so[1], co[1], co[0], so[0], ch[0]] };
}
function robeSvg(ctx, g) {
  const { k, c } = ctx, { sk, pts } = robePts(ctx, g), d = smoothD(pts, true, 0.3), box = bboxX(pts);
  let s = shape(d, pts, c.top, c.topS, k, { band: 0.3 }) + (FINE.on ? robeFolds(d, sk, c.top, c.topS, k) : "");
  const hem = sk.slice(3, 8), low = hem.map((p) => [p[0], p[1] + 0.2 * k]), up = hem.map((p) => [p[0], p[1] - g.band * k]).reverse(), bd = pathD(low.concat(up));
  const [a, b] = clipOpen(d), bandCol = g === ROBE ? [c.lining, c.liningS] : [c.topS, c.topS];
  s += `${a}<path d="${bd}" fill="${bandCol[0]}"/>${shadeIn(bd, box, bandCol[1])}${b}`;
  if (!FINE.on && g.folds && k >= 70) for (const u of [0.2, 0.4, 0.6, 0.8]) {
    const t = lerp2(sk[1], sk[9], u), h = lerp2(sk[3], sk[7], u), hb = [h[0], h[1] + 0.04 * k * Math.sin(Math.PI * u) - (g.band + 0.05) * k];
    const tt = [lerp(t[0], hb[0], 0.12), lerp(t[1], hb[1], 0.12)];
    s += line([tt, lerp2(tt, hb, 0.5), hb], c.topS, lineW(k), { smooth: true });
  }
  return { svg: s, sk };
}
// a cape (shawl / blanket) round the shoulders: hull of three projected rings (collar, shoulders, hem with the front V) in torso frame
function capePts(ctx, g) {
  const { B } = ctx, { cY, sY } = view(ctx), X = (W, D, th) => W * Math.sin(th) * cY + D * Math.cos(th) * sY;
  const dF = g.bot + (g.front - g.bot) * clamp((cY + 0.5) / 0.5), dB = g.bot + (g.back - g.bot) * clamp((0.5 - cY) / 0.5), pts = [];
  for (let i = 0; i < 24; i++) {
    const th = (i / 24) * 2 * Math.PI, cc = Math.cos(th), dd = g.bot + (cc > 0 ? dF - g.bot : dB - g.bot) * cc * cc;
    pts.push(B.at(-0.05, X(0.19, 0.17, th)), B.at(0.13, X(g.W, g.D, th)), B.at(dd, X(g.W2, g.D2, th)));
  }
  return { pts: hull(pts), dF, X };
}
function capeSvg(ctx, g) {
  const { k, c, B } = ctx, { cY, sY } = view(ctx), { pts, dF, X } = capePts(ctx, g), d = smoothD(pts, true, 0.3), box = bboxX(pts), col = c[g.col], colS = c[g.col + "S"];
  let s;
  if (g.stripe) {   // blanket: a lining stripe 0.06-0.12 above the bottom edge (shifted copies inside the cape clip), then the shade band
    const [a, b] = clipOpen(d);
    s = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>${a}<path d="${d}" fill="${col}"/>` +
      `<path d="${d}" transform="translate(0,${n(-0.06 * k)})" fill="${c.lining}"/><path d="${d}" transform="translate(0,${n(-0.12 * k)})" fill="${col}"/>` +
      `<rect x="${n(box[1] - (box[1] - box[0]) * 0.3)}" y="${n(box[2] - 2)}" width="${n((box[1] - box[0]) * 0.3 + 2)}" height="${n(box[3] - box[2] + 4)}" fill="#1a1040" opacity="0.28"/>${b}`;
  } else s = shape(d, pts, col, colS, k, { band: 0.3 });
  if (k >= 70) for (const j of [-1, 1]) {   // two drape lines from the shoulders toward the fastening, on the camera side only
    const th = j * 0.9, z = -g.W * Math.sin(th) * sY + g.D * Math.cos(th) * cY;
    if (z > 0.15) s += line([B.at(0.2, X(g.W * 0.75, g.D * 0.75, th)), B.at((0.2 + dF) / 2, X(g.W2 * 0.7, g.D2 * 0.8, j * 0.5)), B.at(dF - 0.12, X(g.W2, g.D2, j * 0.2))], colS, lineW(k), { smooth: true });
  }
  if (g.brooch && cY > 0.15) { const p = B.at(dF - 0.1, X(g.W2, g.D2, 0) * 0.92); s += ellipse(p, 0.055 * k, 0.055 * k, c.lining, { stroke: INK, sw: Math.max(1.5, 0.02 * k) }); }
  return s;
}
// the cape again over each NEAR arm's root (sleeves come out from under it), clipped to a capsule along the upper arm
function capeCaps(ctx, g) {
  const { R, k, P, fold } = ctx, front = Math.abs(Math.sin((R.Y ?? 0) * D2R)) < 0.3;
  let s = "";
  for (const S of ["L", "R"]) {
    const arm = R.parts.find((p) => p.name === "arm" + S);
    if (fold[S] || (!front && arm && R.far(arm))) continue;
    const sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), m = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1, u = [(el[0] - sh[0]) / m, (el[1] - sh[1]) / m];
    const a = [sh[0] - u[0] * 0.2 * k, sh[1] - u[1] * 0.2 * k], b = [sh[0] + u[0] * g.capLen * k, sh[1] + u[1] * g.capLen * k], w = 2 * P.armW * k;
    const [o, c2] = clipOpen(smoothD(tubeOutline([a, b], [w, w]), true, 0.2));
    s += o + capeSvg(ctx, g) + c2;
  }
  return s;
}
// dress: cream apron on the front of the bell (projected on its surface) + waist band + a small round collar
function apronSvg(ctx, sk) {
  const { k, c, B } = ctx, { cY, sY } = view(ctx);
  const span = (t0, t1) => { let lo = 1, hi = -1; for (let i = 0; i <= 12; i++) { const th = lerp(t0, t1, i / 12), u = (Math.sin(th) * cY + 0.8 * Math.cos(th) * sY) / Math.hypot(cY, 0.8 * sY); lo = Math.min(lo, u); hi = Math.max(hi, u); } return [(lo + 1) / 2, (hi + 1) / 2]; };
  const col = hull([B.at(-0.04, 0), ...Array.from({ length: 16 }, (_, i) => { const th = (i / 16) * 2 * Math.PI, X = (W, D) => W * Math.sin(th) * cY + D * Math.cos(th) * sY; return [B.at(-0.04, X(0.2, 0.18)), B.at(0.13, X(0.32, 0.27))]; }).flat()]);
  let s = shape(smoothD(col, true, 0.3), col, c.apron, c.apronS, k, { band: 0.3 });
  if (cY < -0.15) return s;
  const tL = sk[0], tR = sk[10], bL = lerp2(sk[0], sk[3], 0.8), bR = lerp2(sk[10], sk[7], 0.8), D = 50 * D2R, E = 58 * D2R;
  const [t0, t1] = span(-D, D), [b0, b1] = span(-E, E), [w0, w1] = span(-Math.PI / 2, Math.PI / 2);
  const mid = lerp2(lerp2(bL, bR, (b0 + b1) / 2), lerp2(bL, bR, (b0 + b1) / 2), 0);
  const ap = [lerp2(tL, tR, t0), lerp2(tL, tR, t1), lerp2(bL, bR, b1), [mid[0], mid[1] + 0.05 * k], lerp2(bL, bR, b0)];
  if (Math.abs(t1 - t0) > 0.08) s += shape(smoothD(ap, true, 0.2), ap, c.apron, c.apronS, k, { band: 0.3 });
  const up = (p, dy) => [p[0], p[1] + dy * k], wb = [up(lerp2(tL, tR, w0), -0.06), up(lerp2(tL, tR, w1), -0.06), up(lerp2(tL, tR, w1), 0.04), up(lerp2(tL, tR, w0), 0.04)];
  s += shape(pathD(wb), wb, c.apron, c.apronS, k, { band: 0.3 });
  return s;
}

// c.trim (hex; the Taoist, key I10): a trim band 0.10 on both cuffs (the hem band is 0.10 too, see outfit). Far arms under the body (skirt layer), near arms on top (over).
function cuffTrim(ctx) {
  const { R, k, P, c } = ctx, out = { far: "", near: "" }, Y = (R.Y ?? 0) * D2R, sideView = Math.abs(Math.sin(Y)) >= 0.3;
  for (const S of ["L", "R"]) {
    if (ctx.fold[S]) continue;
    const part = R.parts.find((p) => p.name === "arm" + S), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), d = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, u = [(wr[0] - el[0]) / d, (wr[1] - el[1]) / d], nx = [-u[1], u[0]];
    const hw = 0.5 * P.armW * k * 1.12, a = lerp2(el, wr, 0.85 - 0.1 / P.fa), b = lerp2(el, wr, 0.85), pts = [[a[0] - nx[0] * hw, a[1] - nx[1] * hw], [a[0] + nx[0] * hw, a[1] + nx[1] * hw], [b[0] + nx[0] * hw, b[1] + nx[1] * hw], [b[0] - nx[0] * hw, b[1] - nx[1] * hw]];
    if (ctx.deepArm?.[S] > 0) { ctx.cuffs[S] = shape(pathD(pts), pts, c.trim, null, k, { w: inkW(k) * 0.6 }); continue; }
    out[sideView && part && R.far(part) ? "far" : "near"] += shape(pathD(pts), pts, c.trim, null, k, { w: inkW(k) * 0.6 });
  }
  return out;
}
function outfit(ctx) {
  const g = ctx.id.garment, robe = robeSvg(ctx, g === "dress" ? DRESS : ctx.c.trim ? { ...ROBE, band: 0.1 } : ROBE);
  let top = "", over = "";
  if (g === "robe") { top = capeSvg(ctx, SHAWL); over = capeCaps(ctx, SHAWL); }
  if (g === "blanket") { top = capeSvg(ctx, BLANKET); over = capeCaps(ctx, BLANKET); }
  if (g === "dress") top = apronSvg(ctx, robe.sk);
  if (ctx.c.trim && g === "robe") { const t = cuffTrim(ctx); return { legs: "none", boots: 0, ticks: true, sleeve: { fill: "top", shade: "topS" }, skirt: robe.svg + t.far, top, capsFar: "", capsMid: "", over: over + t.near }; }
  return { legs: "none", boots: 0, ticks: true, sleeve: { fill: "top", shade: "topS" }, skirt: robe.svg, top, capsFar: "", capsMid: "", over };
}

// pose.sway (hh, + = screen right; hobble / walk +-0.06): the hem swings by it (robePts) and, per 0.06, the trunk leans 5 deg (pose.side,
// sign by the view so + stays screen right) and the head tilts 3 deg the same way. drawStock calls this before the solve (contract: pose?)
const SWAY = { trunk: 5, head: 3, per: 0.06 };
function poseHook(p0, at = {}) {
  const ex = p0.expr, st = typeof ex === "string" ? ex : ex?.state, p = st === "warm" ? { ...p0, expr: { ...(typeof ex === "object" ? ex : {}), state: "calm", blink: 1, talk: 0, warm: 1 } } : p0;   // "warm" = the smiling lid arcs (crone / Taoist)
  const sw = p.sway;
  if (!Number.isFinite(sw) || !sw) return p;
  const u = sw / SWAY.per, cs = Math.cos(((at.yaw ?? 0) + (p.yaw ?? 0)) * D2R), sd = Math.abs(cs) < 0.05 ? 0 : Math.sign(cs);
  return { ...p, side: (p.side ?? 0) + SWAY.trunk * u * sd, head: { ...(p.head ?? {}), tilt: (p.head?.tilt ?? 0) + SWAY.head * u } };
}

export default { prop, heads, slots, colours, palettes, faceSpec, hair, face, outfit, pose: poseHook };

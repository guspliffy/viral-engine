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
// Hand of Glory values (legend/hand-of-glory DESIGN.md 2 + 3.2, 10 Dec 2026; code at the end of this file, stock values unchanged):
//   THIEF  makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" })
//     hair bonnet (crown pouch + stiff horseshoe brim + white frill + chin bow; back view: caul + nape curtain, no hair, no skin)
//     face powder (powdered skin over stubble; own eyes / brows / mouth in two states) | garment gown (long dress, hem 0.34 above the floor, mud band,
//     crossed plaid shawl with a hip end, knit mitts, belt knife, muddy hobnail boots) | palette soot
//     pose.man   0 = granny (brim shadow over brows and eyes, lids low, smile), 1 = man (shadow lifted, stare, straight mouth, stubble 70 %, bonnet
//                slid back). Default follows the HEAD NOD: nod >= +4 granny, nod <= -4 man (stock rest stand nods +8 = granny; A.lookUp = man).
//     pose.knife 0..1 = the shawl's hip end lifted 0..0.18 off the belt knife (default pose.cloth.kneel; the board sets 0.6 at the end of reach)
//     pose.knifeSide -1 (default, his right hip: seen when he faces screen right) | +1;  pose.lag deg = swing of bow tails + nape curtain
//   FATHER makeStock("man", { owner: "father", head: "round", hair: "nightcap", face: "beard", garment: "nightshirt", palette: "linen" })
//     hair nightcap (cap volume, rolled cuff 0.07, cone tail 0.45 + tassel on the away side; pose.tail deg swings it, pose.tailSide +1 = forward)
//     garment nightshirt (knee coat closed, placket + 3 buttons, open V collar, bare shins and feet) | palette linen (cream; grey-brown beard)
// X2 (FABLE-CHECK 15 item 11, Wang): head scholar (w 0.84 = 8 % wider, jaw 0.58, brows 0.05 straight, NO lash flick, shoulders +10 % in the cloth rows; face "clean" stays) and
//   the robe sleeve is now straight: 0.50 wide, hanging 0.35 below the wrist, no flare. pose.lag (hh, + = screen right) trails the beard and the robe sleeve hem (actions strike).
// Colour keys (hex, or names mapped by drawStock o.map): skin, hair, top (shirt), bot (trousers), belt, shoe, hat, coat, vest, mouth;
//   each X has XS = its shade (28 % toward #1a1040 when not given). Always: trousers, mid-shin boots, 1 fold tick per knee (k >= 70).
import { FINE, INK, n, D2R, clamp, lerp, lerp2, P2, mix, uid, pathD, smoothD, shape, group, line, ellipse, poly, quad, inkW, lineW, headLocal, toScreen, capLocal, skirtPts, hull, mitten, sgn } from "./draw.mjs";
import { tubeOutline } from "../../folklimbs.mjs";
import { scallopCap, exprFix, clothTubes } from "./child.mjs";

const prop = { H: 6.8, head: 6.3, neck: 5.7, shoulder: 5.52, hip: 3.45, knee: 1.88, ankle: 0.28, sw: 0.66, hw: 0.36,
  ua: 1.3, fa: 1.16, hand: 0.7, foot: 0.95, armW: 0.3, legW: 0.4, neckW: 0.3, hunch: 0 };
const heads = { square: { w: 0.8, chin: 1.0, jaw: 0.55 }, long: { w: 0.76, chin: 1.08, jaw: 0.55 }, round: { w: 0.84, chin: 1.0, jaw: 0.45 },
  fine: { w: 0.78, chin: 1.04, jaw: 0.5 }, scholar: { w: 0.84, chin: 1.04, jaw: 0.58 } };   // scholar (FABLE-CHECK 15 item 11, Wang): 8 % wider, a squarer jaw
const slots = { head: ["square", "long", "round", "fine", "scholar"], hair: ["crop", "receding", "cap", "locks", "bonnet", "nightcap", "topknot", "wild", "short", "tightCrop"], face: ["stubble", "moustache", "beard", "clean", "powder"],
  garment: ["tunic", "coat", "vest", "pano", "gown", "nightshirt", "robe", "fisher"], palette: ["ochre", "teal", "brick", "wine", "soot", "linen", "woodcutter", "fisher"] };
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
  // soot (Hand of Glory DESIGN 2.4): the thief, the darkest tall shape of the film. dress = top; bonnet, lining, ribbon, frill, shawl, plaid, mitts, mud, knife keys
  soot: { top: "#2f2a4a", topS: "#211d38", dress: "#2f2a4a", dressS: "#211d38", bot: "#211d38", botS: "#1a1730", shawl: "#5a4a5e", shawlS: "#40344a", plaid: "#8a7a6a",
    bonnet: "#262238", bonnetS: "#1a1730", lining: "#6b5a78", liningS: "#4d4060", ribbon: "#7d1d36", ribbonS: "#5a1428", frill: "#d9d2c4", frillS: "#b3aabb",
    shoe: "#3a2a2a", shoeS: "#2a1d1d", sole: "#2a1d1d", mud: "#7a6a44", mudS: "#564a30", nail: "#9a94a6", mitts: "#3a3046", mittsS: "#2a2236", belt: "#4a2f22", beltS: "#2a1d1d",
    handle: "#5a3d2e", handleS: "#3e2a20", rivet: "#c9a24a", blade: "#cfd6e6", mouth: "#7a3a46" },
  // linen (Hand of Glory DESIGN 3.2): the father's cream nightshirt + nightcap, grey-brown beard and brows, bare feet (shoe = skin)
  linen: { top: "#e9e0cc", topS: "#c9bda6", hat: "#e9e0cc", hatS: "#c9bda6", hair: "#6a5a52", hairS: "#4a3e3a", shoe: "#dcae8a", shoeS: "#c39674", sole: "#c39674", bot: "#c9bda6", botS: "#b3a78e", button: "#a89c84" },
  // woodcutter (Jorogumo DESIGN 3, K1 11 Dec 2026): indigo work shirt (garment tunic), sash = belt, grey trousers, dark boots, own skin / hair. cuff is kept for a layer (the stock tunic cuff is the shade).
  woodcutter: { top: "#4a5f8c", topS: "#34466b", cuff: "#7f8fb5", belt: "#2a3350", beltS: "#1c2339", bot: "#7d7f86", botS: "#5c5e66", shoe: "#1f1d26", shoeS: "#14121a", sole: "#14121a",
    skin: "#f2d6bf", skinS: "#dcb49c", hair: "#15111c", hairS: "#0d0a14", sheen: "#3d3350" },
  // fisher (The Lusca Papa, 21 Dec 2026): teal shirt, sand trousers rolled at the shin (cuff = lighter sand), brown belt + buckle, own deep skin / black hair, bare feet; knife keys for layer beltKnife
  fisher: { top: "#3f8f8c", topS: "#2b6b6c", cuff: "#4c9c98", bot: "#c8ad7f", botS: "#a0865c", cuffT: "#d8c196", belt: "#5a3d2e", beltS: "#3a2619", buckle: "#cfc7b0", button: "#2b6b6c",
    skin: "#94603e", skinS: "#764a30", nose: "#6a4029", mouth: "#4a1a26", hair: "#15111c", hairS: "#0d0a14", sheen: "#3d3350", shoe: "#94603e", shoeS: "#764a30", sole: "#764a30",
    sheath: "#3b2a26", sheathS: "#241915", hilt: "#6a4a34", blade: "#cfd6e6", brass: "#d9a441" },
};
// colours a face slot brings with it whatever the palette (makeStock merges def.faceCol[id.face])
const faceCol = { powder: { powder: "#e6cdb8", powderS: "#c9ab98", stubble: "#6e6a7c", brimShade: "#92818a", nose: "#b8917e", smile: "#8a4a52", irisG: "#6a7280", irisM: "#8f9aa8", whiteG: "#b9b0c4", whiteM: "#ece6de" } };

const faceSpec = (id) => (id?.face === "powder" ? { eye: [0.2, 0.11], blush: false, calmLids: false, browW: 0.05, mouthW: 0.022, earFrom: 0.4, iris: "#8f9aa8" } : id?.face === "clean" ? { eye: [0.22, 0.12], blush: false, calmLids: false, browW: id.head === "scholar" ? 0.05 : 0.045, mouthW: 0.022, earFrom: 0.4, iris: "#2a1810" }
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
  if (ctx.id.palette === "fisher") { const ex = ctx.pose?.expr; F.pap = c.skin; F.gs = typeof ex === "object" && ex ? ex.gs : null; }   // Papa: lips + gs states in mouthSvg
  const out = hairOf(F, c, ctx);
  if (F.back && ctx.id.face === "beard") { const pts = toScreen(F, jaw(F, 0.05, 0.1, 1.1).map((q) => [q[0] + F.f * 0.15 * F.as, q[1]])); out.back = (out.back ?? "") + shape(smoothD(pts, true, 0.25), pts, c.hair, c.hairS, F.k, { band: 0.3 }); }
  return out;
}
function hairOf(F, c, ctx) {
  const h = ctx.id.hair, ny = clamp(F.nod / 18, -1.4, 1.2) * 0.06 - (ctx.e.up ?? 0) * 0.06;   // the hairline rides with the face block (faceSvg nodY)
  if (h === "bonnet") return bonnet(F, c, ctx);
  if (h === "nightcap") return nightcap(F, c, ctx, ny);
  if (h === "topknot") { F.napeShade = 0.2; return ctx.id.head === "scholar" && F.back ? scholarBackHair(F, c) : topknotHair(F, c, ny, ctx.id.head === "scholar" ? 0.22 * clamp((Math.abs(F.yaw) - 90) / 30) : 0); }
  if (h === "wild") { F.napeShade = 0.2; return wildHair(F, c, ny); }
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
  // tightCrop (The Lusca Papa, 21 Dec 2026): the crop with a high forehead (hairline -0.46, as key I8) and tight curls: the outer arc rebuilt as 15 small scallops (0.03 hh, seeded)
  if (h === "tightCrop") { F.napeShade = 0.25; return { cap: scallopCap(F, capLocal(F, { vol: 1.08, side: -0.17 + ny, nape: 0.16, fringe: -0.46 + ny, temple: -0.38 + ny, backY: -0.12 }), { lobes: 15, amp: 0.032, seed: 7, per: 6 }), fill: "hair", shade: "hairS" }; }
  // short (Jorogumo K1, 11 Dec 2026): the crop, but from behind the hair runs down to the nape (backY +0.14) instead of ending above the ear
  if (h === "short") return { cap: capLocal(F, { vol: 1.05, side: -0.17 + ny, nape: 0.16, fringe: -0.38 + ny, temple: -0.35 + ny, backY: 0.14 }), fill: "hair", shade: "hairS" };
  // crop: ends 0.1 above the ear (ear top at -0.07) -> side -0.17; temples -0.35 so the brows (0.23 above the eyes) stay clear on look up
  return { cap: capLocal(F, { vol: 1.05, side: -0.17 + ny, nape: 0.16, fringe: -0.38 + ny, temple: -0.35 + ny, backY: -0.17 }), fill: "hair", shade: "hairS" };
}


// ---------------------------------------------------------------- hair `topknot` and `wild` (Painted Skin K1, 11 Dec 2026), head-local hh
// topKnot(F, c, o) -> { back, front }: the knot (0.30 wide, 0.34 tall egg) on the crown, sunk 0.07 into the cap, a cloth wrap 0.075 high round its
// base in c.wrap (fallback c.ribbon, then c.belt) with two short ends hanging toward the back of the head. Also used by the elder (`import { topKnot }`).
export function topKnot(F, c, o = {}) {
  const k = F.k, s = F.s, as = F.as, crown = -1.05 * F.ry * (o.vol ?? 1.05), kx = o.x ?? -0.1 * s, ky = crown - 0.095, rx = 0.15, ry = 0.17, S = (pts) => toScreen(F, pts);
  const hairC = c.hair, hairS = c.hairS, wrapC = c.wrap ?? c.ribbon ?? c.belt ?? "#22304f", wrapS = c.wrapS ?? c.ribbonS ?? c.beltS ?? shadeOfHex(wrapC);
  const egg = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 2 * Math.PI, sn = Math.sin(a); return [kx + rx * Math.cos(a) * (sn < 0 ? 0.82 : 1), ky + ry * sn]; });
  let front = shape(smoothD(S(egg), true, 0.35), S(egg), hairC, hairS, k, { band: 0.3 });
  if (k >= 70) front += line(S([[kx - 0.07, ky - 0.1], [kx - 0.02, ky - 0.02], [kx - 0.06, ky + 0.07]]), hairS, lineW(k), { smooth: true });
  const by = ky + ry * 0.62, bw = rx * 1.18, bh = 0.08, band = S([[kx - bw, by - bh / 2], [kx + bw, by - bh / 2], [kx + bw * 1.04, by + bh / 2], [kx - bw * 1.04, by + bh / 2]]);
  front += shape(smoothD(band, true, 0.15), band, wrapC, wrapS, k, { band: 0.3 });
  // two cloth ends from the band, toward the back of the head (the away side of the face), short, one longer
  const tl = o.tail ?? 1, sd = -(F.back ? 1 : F.f), e1 = S([[kx + sd * bw * 0.8, by + 0.01], [kx + sd * (bw + 0.1), by + 0.1 * tl], [kx + sd * (bw + 0.06), by + 0.17 * tl], [kx + sd * (bw - 0.02), by + 0.05]]);
  const e2 = S([[kx + sd * bw * 0.6, by + 0.02], [kx + sd * (bw + 0.02), by + 0.2 * tl], [kx + sd * (bw - 0.04), by + 0.24 * tl], [kx + sd * (bw * 0.4), by + 0.05]]);
  front = shape(smoothD(e2, true, 0.2), e2, wrapC, wrapS, k, { band: 0.3 }) + shape(smoothD(e1, true, 0.2), e1, wrapC, wrapS, k, { band: 0.3 }) + front;
  return { back: "", front };
}
const shadeOfHex = (h) => mix(h, "#1a1040", 0.28);
// topknot: the cap pulled back (hairline -0.43, ears free) + the knot; hair c.hair, wrap c.wrap. deep (L2, head scholar only, Sol r1 item 4): the away-side
// hair reaches deeper down the back of the skull past yaw 90, nape 0.16 -> 0.38 at yaw 120 (where scholarBackHair takes over), so no pale skull shows
function topknotHair(F, c, ny, deep = 0) {
  const cap = capLocal(F, { vol: 1.05, side: -0.2 + ny, nape: 0.16 + deep, fringe: -0.43 + ny, temple: -0.38 + ny, backY: -0.12 });
  return { cap, fill: "hair", shade: "hairS", front: topKnot(F, c).front };
}
// head scholar + hair topknot seen from behind (|yaw| > 120, L1 lib-root 11 Dec 2026; Wang read as a bald oval with the stock back cap at -0.12):
// the hair mass follows the skull (head contour grown 1.04) down to the nape hairline (L2 Sol r1 item 4: 0.38 at the sides, 0.44 in the middle, was 0.20 / 0.27
// and left a pale lower-head oval that read as a blank face; the head bottom is 0.52, so only a thin nape strip in skin shade shows), tucked in 16 % behind the
// ears (a bell round y 0.06) so the ears (earSvg, centred on the side contours) show whole, no face; 3 comb lines in c.hairS (k >= 70) run from the nape up to the knot + wrap (topKnot).
function scholarBackHair(F, c) {
  const k = F.k, yb = 0.38, O = headLocal(F).map((q) => [q[0] * 1.04 * (1 - 0.16 * Math.exp(-(((q[1] - 0.06) / 0.09) ** 2))), q[1] * 1.04]), N = O.length, keep = (q) => q[1] <= yb;
  let i0 = 0; while (!(keep(O[i0]) && !keep(O[(i0 + N - 1) % N]))) i0 = (i0 + 1) % N;   // the first kept point after the cut on the screen-left side
  const run = []; for (let j = 0; j < N && keep(O[(i0 + j) % N]); j++) run.push(O[(i0 + j) % N]);
  const xl = run[0][0], xr = run[run.length - 1][0], mx = (xl + xr) / 2;
  const cap = [[xl, yb], ...run, [xr, yb], [lerp(mx, xr, 0.55), yb + 0.035], [mx, yb + 0.06], [lerp(mx, xl, 0.55), yb + 0.035]];
  const kn = topKnot(F, c);
  let comb = "";
  if (k >= 70) { const ky = -1.05 * F.ry * 1.05 - 0.095 + 0.17 * 0.62, kx = -0.1 * F.s; for (const u of [-0.55, 0, 0.55]) comb += line(toScreen(F, [[mx + u * (xr - xl) * 0.38, yb + 0.02 - Math.abs(u) * 0.03], [mx + u * (xr - xl) * 0.3, yb - 0.3], [kx + u * 0.12, ky + 0.06]]), c.hairS, lineW(k), { smooth: true }); }
  return { cap, fill: "hair", shade: "hairS", front: comb + kn.front };
}
// wild: a big cap (hairline -0.45, ears covered by the fall) + a ragged mass behind the head to the shoulder (+0.78) with 6 uneven tufts on the sides and
// bottom (3 per side), and 3 crown tufts above the skull (front): 9 tufts. Seen from behind the mass is in front of the nape.
function wildHair(F, c, ny) {
  const k = F.k, s = F.s, as = F.as, cap = capLocal(F, { vol: 1.17, side: -0.04 + ny, nape: 0.3, fringe: -0.45 + ny, temple: -0.38 + ny, backY: 0.3 });
  const wv = F.back ? 1 : 1 - 0.1 * as, cx = -0.12 * s, tuft = (i, a, b) => a + (b - a) * hashN(i, 7), S = (pts) => toScreen(F, pts);
  const L = [], R = [];   // right side top to bottom, mirrored for the left
  const side = [[0.5, -0.3], [0.62, tuft(0, -0.05, 0.05)], [0.55, 0.18], [tuft(1, 0.7, 0.8), 0.34], [0.5, 0.42], [tuft(2, 0.58, 0.7), 0.58], [0.4, 0.55], [tuft(3, 0.3, 0.4), tuft(3, 0.76, 0.86)], [0.2, 0.66]];
  for (const q of side) R.push([cx + q[0] * wv, q[1]]);
  for (const q of side) L.push([cx - (q[0] + (q[0] > 0.6 ? 0.04 : 0)) * wv, q[1]]);
  const outline = [[cx, -0.62], ...R, [cx + 0.06, 0.72], [cx - 0.1, tuft(4, 0.74, 0.84)], ...L.slice().reverse()];
  const fall = shape(smoothD(S(outline), true, 0.12), S(outline), c.hair, c.hairS, k, { band: 0.3 });
  const ct = [[-0.2, 0.26, -0.2, 0], [0.0, 0.36, 0.18, 1], [0.2, 0.24, 0.3, 2]].map(([x, h, lean, i]) => { const b = -1.05 * F.ry * 1.1 + 0.07, j = tuft(i + 5, 0.85, 1.15); return S([[cx + x - 0.16, b + 0.04], [cx + x - 0.1 + lean * 0.3, b - h * j * 0.6], [cx + x + lean * 0.8, b - h * j * 0.95], [cx + x + lean, b - h * j], [cx + x + 0.02 + lean * 0.7, b - h * j * 0.5], [cx + x + 0.16, b + 0.04]]); });
  let top = ""; for (const t of ct) top += shape(smoothD(t, true, 0.25), t, c.hair, c.hairS, k, { band: 0.3 });
  return { cap, fill: "hair", shade: "hairS", back: F.back ? top : top + fall, front: F.back ? fall : "" };
}

// ---------------------------------------------------------------- face slots (drawn after the face block, so the mouth is drawn again on top)
// faceSvg's mouth (draw.mjs), copied so it can sit on the stubble / beard; rim = a skin-shade edge so it reads on the dark beard
function mouthSvg(F, e, mc, col, rim) {
  const k = F.k, as = F.as, mw = 0.08 * (1 - 0.35 * as), st = rim ? { stroke: rim, sw: Math.max(1, 0.012 * k) } : {};
  if (F.pap && !e.scream && !e.fear && !(e.talk > 0.05) || (F.pap && F.gs === "held")) {   // Papa (palette fisher): a lip patch in skin round the mouth, then the line in c.mouth: calm / smile / tearful / held / tender
    const w = (F.gs === "held" ? 0.05 : F.gs === "tender" ? 0.058 : 0.075) * (1 - 0.35 * as) * k, lw = Math.max(1.5, 0.022 * k), gs = F.gs;
    let o = ellipse([mc[0], mc[1] + 0.012 * k], 0.095 * k * (1 - 0.3 * as), 0.042 * k, F.pap);
    if (gs === "held") return o + quad([mc[0] - w, mc[1]], [mc[0], mc[1] + 0.006 * k], [mc[0] + w, mc[1]], col, lw);
    if (gs === "tender") return o + quad([mc[0] - w, mc[1] - 0.012 * k], [mc[0], mc[1] + 0.034 * k], [mc[0] + w, mc[1] - 0.012 * k], col, lw);
    if (e.smile) return o + quad([mc[0] - w * 1.1, mc[1] - 0.022 * k], [mc[0], mc[1] + 0.06 * k], [mc[0] + w * 1.1, mc[1] - 0.022 * k], col, lw);
    if (e.tearful) return o + quad([mc[0] - w * 0.7, mc[1] + 0.012 * k], [mc[0], mc[1] - 0.03 * k], [mc[0] + w * 0.7, mc[1] + 0.012 * k], col, lw);
    return o + quad([mc[0] - w, mc[1] - 0.004 * k], [mc[0], mc[1] + 0.022 * k], [mc[0] + w, mc[1] - 0.008 * k], col, lw);
  }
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
// head `scholar` (Wang, FABLE-CHECK 15 item 11): no lash flick and straight brows 0.05 thick. faceSvg (draw.mjs) draws both, so they are painted out in skin and the brow redrawn.
function scholarFace(F, c, fb, ctx) {
  const k = F.k, e = ctx.e, sp = ctx.sp; let out = "";
  const lw = Math.max(1.5, 0.04 * k), nodY = fb.nodY, f = F.f, as = F.as;
  for (const ev of fb.eyes) {
    const sd = ev.side, a = ev.w * k / 2, o = [ev.c[0] + sd * a, ev.c[1] - 0.03 * k];
    if (1 - e.blink >= 0.6 && !ctx.fineKind) { const ux = sd * 0.03, uy = -0.02, ul = Math.hypot(ux, uy), q = [o[0] + (ux / ul) * lw * 0.55, o[1] + (uy / ul) * lw * 0.55], z = [o[0] + ux * k * 1.15, o[1] + uy * k * 1.15]; out += line([q, z], c.skin, lw + 2.5, {}); }
    const by = fb.ey - 0.23 + (e.blink > 0.5 ? 0.02 : 0), inUp = e.fear ? 0.05 : 0, B = clamp((0.90 - as) / 0.30), cfT = 1 - as * (0.55 - 0.20 * B), fxx = (x) => F.fcx + x * (x * f > 0 ? cfT : F.cf);
    let bx0 = fxx(sd * 0.18) - sd * 0.1 * (ev.w / sp.eye[0]), bx1 = fxx(sd * 0.18) + sd * 0.1 * (ev.w / sp.eye[0]);
    if (sd === f && as >= 0.02) { const xLim = F.rx * Math.sqrt(Math.max(0, 1 - (by / (1.05 * F.ry)) ** 2)) - 0.02; bx1 = f * Math.min(f * bx1, xLim); if (Math.abs(bx1 - bx0) < 0.04) continue; }
    const b0 = F.p(bx0, by - inUp), b1 = F.p(bx1, by), bm = F.p((bx0 + bx1) / 2, by - 0.025 - inUp / 2), bw = Math.max(1.5, sp.browW * k);
    out += (ctx.fineKind ? "" : `<path d="M${n(b0[0])},${n(b0[1])} Q${n(bm[0])},${n(bm[1])} ${n(b1[0])},${n(b1[1])}" fill="none" stroke="${c.skin}" stroke-width="${n(bw + 3)}" stroke-linecap="round"/>`)
      + line([b0, b1], c.brow ?? c.hair, bw, {});
  }
  return out;
}
function face(F, c, fb, ctx) { return (ctx.id.head === "scholar" ? scholarFace(F, c, fb, ctx) : "") + (face0(F, c, fb, ctx) ?? "") + exprFix(F, c, fb, ctx); }
function face0(F, c, fb, ctx) {
  const k = F.k, e = ctx.e, fx = fb.fx, y = fb.nodY, slot = ctx.id.face;
  if (slot === "powder") return powderFace(F, c, fb, ctx);
  if (slot === "moustache") {
    const mo = [[-0.18, 0.285], [-0.13, 0.215], [0, 0.2], [0.13, 0.215], [0.18, 0.285], [0.09, 0.255], [0, 0.265], [-0.09, 0.255]].map((q) => F.p(fx(q[0]), q[1] + y));
    return shape(smoothD(mo, true, 0.3), mo, c.hair, null, k, { ink: false });
  }
  if (slot === "clean" && ctx.fineKind) return "";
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
  // linen = the father of Hand of Glory (Fable check 5): the beard's top edge dips from the sideburn (y +0.02) to the mouth corner (y +0.24) with a
  // moustache M under the nose, a bare skin patch 0.10 x 0.03 under the lip, 6 hair ticks; his eyes are redrawn with the thin lid (plainEye).
  // Every other beard draws as before.
  const beard = slot === "beard", lin = beard && ctx.id.palette === "linen", fish = beard && ctx.id.palette === "fisher";   // fish (The Lusca Papa): the short beard: the linen edge (cheeks bare above it), a thin chin
  const up = fish ? [[0.37, 0.1], [0.28, 0.19], [0.19, 0.255], [0.105, 0.278], [0.05, 0.248], [0, 0.262], [-0.05, 0.248], [-0.105, 0.278], [-0.19, 0.255], [-0.28, 0.19], [-0.37, 0.1]]
    : lin ? [[0.37, 0.05], [0.28, 0.14], [0.19, 0.215], [0.105, 0.245], [0.05, 0.205], [0, 0.228], [-0.05, 0.205], [-0.105, 0.245], [-0.19, 0.215], [-0.28, 0.14], [-0.37, 0.05]]
    : beard ? [[0.25, 0.13], [0.13, 0.2], [0, 0.185], [-0.13, 0.2], [-0.25, 0.13]] : [[0.23, 0.27], [0.1, 0.33], [0, 0.34], [-0.1, 0.33], [-0.23, 0.27]];
  let lo = jaw(F, lin ? 0.02 : fish ? 0.05 : beard ? 0.1 : 0.14, fish ? 0.035 : beard ? 0.08 : 0, fish ? 1.02 : beard ? 1.04 : 1);
  if (beard && ctx.pose.lag) { const yc = F.chin * F.ry + 0.08; lo = lo.map((q) => [q[0] + ctx.pose.lag * clamp((q[1] - 0.15) / (yc - 0.15)) ** 2, q[1]]); }   // pose.lag (hh, + = screen right; actions strike): the beard trails the trunk
  // contour runs screen right -> left; close over the upper edge back from left to right
  const edge = up.slice().reverse().map((q) => [fx(q[0]), q[1] + y]);
  const pts = toScreen(F, lo.concat(edge)), d = smoothD(pts, true, 0.25);
  const body = beard ? shape(d, pts, c.hair, c.hairS, k, { band: 0.3 }) : shape(d, pts, mix(c.skin, c.hair, 0.07), null, k, { ink: false });
  if (fish) {   // the beard edge ticks (as the linen beard), then the mouth with its lip patch (mouthSvg, F.pap)
    let tk2 = "";
    if (k >= 70) for (const [tx, ty] of [[0.27, 0.2], [0.2, 0.36], [0.075, 0.455], [-0.075, 0.455], [-0.2, 0.36], [-0.27, 0.2]]) tk2 += line([F.p(fx(tx), ty + y), F.p(fx(tx * 0.9), ty + 0.055 + y)], c.sheen ?? c.hairS, lineW(k) * 1.1);
    return body + clipG(d, tk2, "bd") + mouthSvg(F, e, fb.mouth, c.mouth, c.skinS);
  }
  if (!lin) return body + mouthSvg(F, e, fb.mouth, c.mouth, beard ? c.skinS : null);
  let eyes = "", tk = "";
  for (const ey of fb.eyes) eyes += (ctx.fineKind ? "" : ellipse([ey.c[0], ey.c[1] - (e.fear ? 0.045 : 0.03) * k], (ey.w / 2 + 0.055) * k, (e.fear ? 0.175 : 0.15) * k, c.skin)) + plainEye(ey.c, ey.w * k, 0.11 * k, ey.side, { k, open: 1 - e.blink, look: e.look, up: e.up, fear: e.fear, iris: "#3a2418" });
  if (k >= 70) for (const [tx, ty] of [[0.27, 0.2], [0.2, 0.36], [0.075, 0.455], [-0.075, 0.455], [-0.2, 0.36], [-0.27, 0.2]]) tk += line([F.p(fx(tx), ty + y), F.p(fx(tx * 0.9), ty + 0.055 + y)], c.hairS, lineW(k) * 1.2);
  const mc = fb.mouth;
  return eyes + body + clipG(d, tk, "bd") + ellipse([mc[0], mc[1] + 0.05 * k], 0.05 * k * (1 - 0.35 * F.as), 0.015 * k, c.skin) + mouthSvg(F, e, mc, c.mouth, c.skinS);
}

// ---------------------------------------------------------------- outfit
// torso rows [d hh below the neck, front half width, half depth]; the tunic ends 0.4 below the hip joints (d = L + 0.4)
function outfit(ctx) {
  const { R, k, P, B, c, id } = ctx, L = B.L, g = id.garment, hwF = P.hw + 0.3;
  const front = Math.cos((R.Y ?? 0) * D2R) > 0.3, fwdF = Math.cos((R.Y ?? 0) * D2R), sw10 = id.head === "scholar" ? 1.1 : 1;   // head scholar: shoulders (cloth rows) +10 %
  const tunicRows = [[0, 0.2, 0.18], [0.08, 0.48 * sw10, 0.26], [0.22, 0.7 * sw10, 0.3], [0.55, 0.66 * sw10, 0.32], [1.2, 0.56 * sw10, 0.31], [1.7, 0.52 * sw10, 0.3], [L, hwF, 0.33], [L + 0.4, hwF + 0.04, 0.34]];
  const halfAt = (rows, d) => { for (let i = 1; i < rows.length; i++) if (d <= rows[i][0]) { const u = (d - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]); return B.wid(lerp(rows[i - 1][1], rows[i][1], u), lerp(rows[i - 1][2], rows[i][2], u)); } return B.wid(rows.at(-1)[1], rows.at(-1)[2]); };
  const band = (rows, d0, d1, col) => { const a = halfAt(rows, d0), b = halfAt(rows, d1); const pts = [B.at(d0, -a), B.at(d0, a), B.at(d1, b), B.at(d1, -b)]; return `<path d="M${pts.map((p) => `${n(p[0])},${n(p[1])}`).join(" L")} Z" fill="${col}"/>`; };
  const ln = (pts, col, w = 1) => line(pts.map(([d, o]) => B.at(d, o)), col, lineW(k) * w);
  const body = (rows, fill, shade, sag = 0.04) => { const pts = B.rows(rows, sag); return { d: smoothD(pts, true, 0.2), pts, fill, shade, band: 0.3 }; };
  let top = "";
  const sleeve = { fill: g === "coat" ? "coat" : "top", shade: g === "coat" ? "coatS" : "topS", ...(id.palette === "woodcutter" ? { soft: true } : {}) };   // woodcutter (Jorogumo X5): soft sleeve, the cap follows the shoulder slope
  if (g === "gown") return gown(ctx);
  if (g === "nightshirt") {   // Hand of Glory DESIGN 3.2: the knee coat closed in front, placket + 3 buttons, open V collar, bare shins and feet
    const upper = tunicRows.slice(0, 6), sk = skirtPts(R, k, B, P, { from: 1.7, wTop: 0.52, wHip: hwF + 0.02, hemW: hwF + 0.1, hemU: 0.08, cloth: ctx.pose.cloth, fill: [c.top, c.topS] });
    const wSit = clamp(ctx.pose.cloth?.sit ?? 0); if (wSit) for (let i = 3; i <= 7; i++) sk[i] = [sk[i][0], sk[i][1] + 0.13 * k * wSit];   // seated: the shirt hangs over the thighs (the stock sit hem left their under side bare)
    top += group([body(upper, c.top, c.topS), { d: smoothD(sk, true, 0.2), pts: sk, fill: c.top, shade: c.topS, band: 0.3 }], k);
    if (front) {
      const v = [B.at(-0.02, -0.12 * fwdF), B.at(-0.02, 0.12 * fwdF), B.at(0.3, 0)];
      top += `<path d="M${v.map((p) => `${n(p[0])},${n(p[1])}`).join(" L")} Z" fill="${c.skin}"/>` + ln([[-0.02, -0.13 * fwdF], [0.3, 0], [-0.02, 0.13 * fwdF]], c.topS, 1.6);
      top += line([B.at(0.3, 0), B.at(1.0, 0), B.at(1.7, 0), lerp2(B.at(L, 0), sk[5], 0.45)], c.topS, lineW(k) * 1.3, { smooth: true });
      for (const d of [0.55, 0.9, 1.25]) top += ellipse(B.at(d, 0.045 * fwdF), Math.max(1.2, 0.024 * k), Math.max(1.2, 0.024 * k), c.button ?? c.topS);
    }
    if (k >= 70 && !(ctx.pose.cloth?.sit > 0.2)) top += clipG(smoothD(sk, true, 0.2), [-1, 1].map((sd) => line([lerp2(sk[1], sk[9], 0.5 + sd * 0.28), lerp2(sk[3], sk[7], 0.5 + sd * 0.3)].map((p, i) => [p[0], p[1] + (i ? -0.12 : 0.25) * k]), c.topS, lineW(k))).join(""), "ns");
    return { legs: "skin", boots: 0, ticks: false, sleeve, top, skirt: "", capsFar: "", capsMid: "", over: "" };
  }
  if (g === "robe") {   // Painted Skin K1: ankle robe (hem 0.14 above the floor, the shoe tips show), wide soft sleeve ending in a flared cuff, sash + hip knot
    const Y = (R.Y ?? 0) * D2R, upper = tunicRows.slice(0, 6).concat([[2.02, 0.53, 0.3]]), sash = c.sash ?? c.belt, sashS = c.sashS ?? c.beltS ?? mix(sash, "#1a1040", 0.28);
    const sk = skirtPts(R, k, B, P, { from: 1.9, wTop: 0.53, wHip: hwF + 0.06, hemW: hwF + 0.34, floor: 0.14, sway: ctx.pose.sway ?? 0, cloth: ctx.pose.cloth, fill: [c.top, c.topS] }), skD = smoothD(sk, true, 0.2);
    top += group([body(upper, c.top, c.topS, 0.02), { d: skD, pts: sk, fill: c.top, shade: c.topS, band: 0.3 }], k);
    if (front) {   // the closed front: neck opening (cross collar is a layer), the right-over-left overlap edge to the hem, 2 fold lines
      top += ln([[0.02, -0.17 * fwdF], [0.2, 0], [0.02, 0.17 * fwdF]], c.topS, 1.3);
      top += line([B.at(0.2, 0), B.at(1.0, 0.1 * fwdF), B.at(1.88, 0.2 * fwdF), lerp2(B.at(2.0, 0.3 * fwdF), sk[5], 0.5), sk[4]], c.topS, lineW(k) * 1.2, { smooth: true });
    }
    if (k >= 70) top += clipG(skD, [-1, 1].map((sd) => line([lerp2(sk[1], sk[9], 0.5 + sd * 0.3), lerp2(sk[3], sk[7], 0.5 + sd * 0.34)].map((p, i) => [p[0], p[1] + (i ? -0.05 : 0.5) * k]), c.topS, lineW(k))).join(""), "rb");
    top += line([sk[3], sk[4], sk[5], sk[6], sk[7]].map((p) => [p[0], p[1] - 0.1 * k]), c.topS, lineW(k) * 1.1, { smooth: true });   // the hem facing
    top += band(upper.concat(tunicRows.slice(6)), 1.86, 2.02, sash) + ln([[1.86, -halfAt(tunicRows, 1.86)], [1.86, halfAt(tunicRows, 1.86)]], sashS, 1) + ln([[2.02, -halfAt(tunicRows, 2.02)], [2.02, halfAt(tunicRows, 2.02)]], sashS, 1);
    if (Math.cos(Y + 45 * D2R) > -0.15) {   // knot + 2 tails on his left hip (as the pano); hidden from behind
      const hwS = halfAt(tunicRows, 1.94), ko = clamp(0.42 * Math.sin(Y + 45 * D2R), -hwS + 0.04, hwS - 0.04), kc = B.at(1.94, ko);
      const tail = (dx, len, w) => { const a = [kc[0] + dx * 0.2 * k, kc[1] + 0.03 * k], b = [kc[0] + dx * k, kc[1] + len * k]; const pts = [[a[0] - w * 0.3 * k, a[1]], [a[0] + w * 0.3 * k, a[1]], [b[0] + w * 0.5 * k, b[1]], [b[0] - w * 0.5 * k, b[1] + 0.02 * k]]; return shape(pathD(pts), pts, sash, sashS, k, { w: inkW(k) * 0.7, band: 0.35 }); };
      const kn = Array.from({ length: 10 }, (_, i) => [kc[0] + 0.065 * k * Math.cos(i * 0.628), kc[1] + 0.055 * k * Math.sin(i * 0.628)]);
      top += tail(-0.05, 0.5, 0.1) + tail(0.05, 0.44, 0.1) + shape(smoothD(kn, true, 0.35), kn, sash, sashS, k, { w: inkW(k) * 0.7, band: 0.35 });
    }
    // the wide sleeve (FABLE-CHECK 15 item 11: straight, no flare): the soft sleeve ends at 0.6 of the forearm in its cuff band; from there a straight-sided sleeve
    // 0.50 wide hangs to 0.35 below the wrist, hem edge square with a facing line 0.03 above it. Far arms under the body (skirt layer), near arms on top (over).
    // A folded arm (hands at the face) keeps the plain sleeve.
    const sideView = Math.abs(Math.sin(Y)) >= 0.3, flare = { far: "", near: "" };
    for (const S of ["L", "R"]) {
      if (ctx.fold[S]) continue;
      const part = R.parts.find((p) => p.name === "arm" + S), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), d = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, u = [(wr[0] - el[0]) / d, (wr[1] - el[1]) / d], nv = [-u[1], u[0]];
      const at = (t, w) => [el[0] + (wr[0] - el[0]) * t + nv[0] * w * 0.5 * P.armW * k, el[1] + (wr[1] - el[1]) * t + nv[1] * w * 0.5 * P.armW * k];
      const W = 0.5 / P.armW, dp = ctx.deepArm?.[S] ?? 0, tE = 1 + (0.35 - 0.33 * dp) / P.fa;
      const lg = (ctx.pose.lag ?? 0) * k, pts = [at(0.6, -1.1), at(0.72, -W), at(tE - 0.08, -W), at(tE, -W), at(tE, W), at(tE - 0.08, W), at(0.72, W), at(0.6, 1.1)].map((q, i) => (i >= 2 && i <= 5 ? [q[0] + lg, q[1]] : q)), fl = shape(smoothD(pts, true, 0.08), pts, c.top, c.topS, k, { band: 0.3 }) + line([[at(tE - 0.1, -W)[0] + lg * 0.8, at(tE - 0.1, -W)[1]], [at(tE - 0.1, W)[0] + lg * 0.8, at(tE - 0.1, W)[1]]], c.topS, lineW(k) * 1.2);
      if (dp > 0) { ctx.cuffs[S] = fl; continue; }
      flare[!ctx.fold[S] && sideView && part && R.far(part) ? "far" : "near"] += fl;
    }
    return { legs: FINE.on && !R.tent ? "trousers" : "none", boots: 0, ticks: false, sleeve: { fill: "top", shade: "topS", soft: true, to: 0.6 }, top, skirt: flare.far, capsFar: "", capsMid: "", over: flare.near };
  }
  if (g === "coat") {
    const upper = tunicRows.slice(0, 6), sk = skirtPts(R, k, B, P, { from: 1.7, wTop: 0.52, wHip: hwF + 0.02, hemW: hwF + 0.1, hemU: 0.08, cloth: ctx.pose.cloth, fill: [c.coat, c.coatS] });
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
    const sk = skirtPts(R, k, B, P, { from: 1.9, wTop: 0.53, wHip: hwF + 0.02, hemW: hwF + 0.1, hemU: 0.08, cloth: ctx.pose.cloth, fill: [wrap, wrapS] }), skD = smoothD(sk, true, 0.2);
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
      if (ctx.deepArm?.[S] > 0) { ctx.cuffs[S] = trimBand([[m[0] - nx * hw2, m[1] - ny * hw2], [m[0] + nx * hw2, m[1] + ny * hw2]], 0.1, trim, k, { seed: 5, dia: 0.08 }); continue; }
      cuff[!ctx.fold[S] && sideView && part && R.far(part) ? "far" : "near"] += trimBand([[m[0] - nx * hw2, m[1] - ny * hw2], [m[0] + nx * hw2, m[1] + ny * hw2]], 0.1, trim, k, { seed: 5, dia: 0.08 });
    }
    return { legs: "trousers", boots: 0, ticks: true, sleeve, top, skirt: cuff.far, capsFar: "", capsMid: "", over: cuff.near };
  }
  if (g === "fisher") {   // The Lusca Papa (21 Dec 2026): teal shirt tucked at a brown belt + buckle, open collar, sleeves rolled to a thick cuff at the elbow, sand trousers rolled at mid shin, bare shins + feet
    const wet = clamp(Number(c.wet ?? 0)), lw = P.legW * k, f0 = 1 - 0.035 * wet, cl = 1 - 0.07 * wet, aw = P.armW * k, sY = Math.sin((R.Y ?? 0) * D2R);
    const rows = tunicRows.slice(0, 6).map((r, i) => (i > 2 ? [r[0], r[1] * f0, r[2]] : r)).concat([[2.05, 0.55 * f0, 0.31]]), iw = lineW(k);
    let skirt = poly(B.rows([[1.9, hwF, 0.32], [L + 0.12, hwF + 0.02, 0.33]], 0.02), c.bot, c.botS, k, { tension: 0.2, band: 0.3 });
    const legs = [], cuffs = [];
    for (const S of R.parts.filter((q) => q.name.startsWith("leg")).map((q) => q.side)) {
      const hp = P2(R.P["hip" + S]), kn = P2(R.P["knee" + S]), an = P2(R.P["ankle" + S]), e = lerp2(kn, an, 0.46), c0 = lerp2(kn, an, 0.3);
      legs.push({ axis: [hp, kn, e], widths: [lw * 1.38, lw * 1.0, lw * 0.9 * cl], fill: c.bot, shade: c.botS, to: c0 });
      cuffs.push({ axis: [c0, e], widths: [lw * 1.1 * cl, lw * 1.1 * cl], fill: c.cuffT, shade: c.botS, from: c0, to: e });
    }
    skirt += clothTubes(legs, k) + clothTubes(cuffs, k);
    if (k >= 70) for (const t of cuffs) skirt += line([[t.axis[1][0] - lw * 0.45, t.axis[1][1] - 0.025 * k], [t.axis[1][0] + lw * 0.45, t.axis[1][1] - 0.025 * k]], c.botS, iw);
    top += group([body(rows, c.top, c.topS, 0.02)], k);
    top += band(rows, 1.95, 2.05, c.belt) + ln([[1.95, -halfAt(rows, 1.95)], [1.95, halfAt(rows, 1.95)]], c.beltS, 1) + ln([[2.05, -halfAt(rows, 2.05)], [2.05, halfAt(rows, 2.05)]], c.beltS, 1);
    if (fwdF > 0.3) {
      const bx = 0.12 * sY, bk = [B.at(1.94, bx - 0.07), B.at(1.94, bx + 0.07), B.at(2.06, bx + 0.07), B.at(2.06, bx - 0.07)];
      top += shape(pathD(bk), bk, c.buckle, null, k, { w: Math.max(1.2, 0.018 * k) });
      const nw = B.wid(0.2, 0.18), a = B.at(0.0, sY * 0.1 - nw * fwdF), b2 = B.at(0.0, sY * 0.1 + nw * fwdF), m = B.at(0.42, sY * 0.3);
      top += `<path d="${smoothD([a, b2, m], true, 0.12)}" fill="${c.skin}"/>` + line([a, m, b2], INK, Math.max(1.5, 0.026 * k)) + line([lerp2(a, m, 0.1), lerp2(a, m, 0.9)], c.topS, iw);
      if (k >= 50) for (const sd of [-1, 1]) { const q0 = sd < 0 ? a : b2, q1 = B.at(0.1, sY * 0.2 + sd * nw * 1.25 * fwdF), q2 = lerp2(m, q0, 0.3); top += poly([q0, q1, q2], c.top, c.topS, k, { tension: 0.1, w: Math.max(1.2, 0.02 * k) }); }
      top += ln([[0.42, 0], [1.9, 0]], c.topS, 1.2);
      for (const d of [0.75, 1.15, 1.55]) top += ellipse(B.at(d, 0.045 * fwdF), Math.max(1.2, 0.022 * k), Math.max(1.2, 0.022 * k), c.button);
      if (wet > 0.05 && k >= 70) top += ln([[0.9, -0.4], [1.3, -0.15]], c.topS, 1.2) + ln([[1.1, 0.4], [1.5, 0.2]], c.topS, 1.2);
    } else top += ln([[0.02, -0.18], [0.12, 0], [0.02, 0.18]], c.topS, 1.3);
    // rolled sleeves: a thick cuff 0.17 hh long, 1.28 x the arm, from the elbow up the upper arm; far arms under the torso (skirt), near arms on top (over)
    const sideView = Math.abs(sY) >= 0.3, cuff = { far: "", near: "" };
    for (const S of ["L", "R"]) {
      if (ctx.fold[S]) continue;
      const part = R.parts.find((q) => q.name === "arm" + S), sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), d = Math.hypot(sh[0] - el[0], sh[1] - el[1]) || 1, u = [(sh[0] - el[0]) / d, (sh[1] - el[1]) / d];
      const t = { axis: [[el[0] + u[0] * 0.15 * k, el[1] + u[1] * 0.15 * k], [el[0] - u[0] * 0.015 * k, el[1] - u[1] * 0.015 * k]], widths: [aw * 1.18, aw * 1.2], fill: c.cuff, shade: c.topS, from: [el[0] + u[0] * 0.15 * k, el[1] + u[1] * 0.15 * k], to: [el[0] - u[0] * 0.015 * k, el[1] - u[1] * 0.015 * k] };
      cuff[sideView && part && R.far(part) ? "far" : "near"] += clothTubes([t], k) + (k >= 70 ? line([[el[0] + u[0] * 0.085 * k - u[1] * aw * 0.55, el[1] + u[1] * 0.085 * k + u[0] * aw * 0.55], [el[0] + u[0] * 0.085 * k + u[1] * aw * 0.55, el[1] + u[1] * 0.085 * k - u[0] * aw * 0.55]], c.topS, iw) : "");
    }
    return { legs: "skin", boots: 0, ticks: false, sleeve: { fill: "top", shade: "topS", to: 0.02, soft: true }, top, skirt: skirt + cuff.far, capsFar: "", capsMid: "", over: cuff.near };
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

// ================================================================ Hand of Glory: the thief (DESIGN 2) and the father (DESIGN 3.2)
// 0 = granny (watched), 1 = man: pose.man, else from the head nod (nod >= +4 granny, <= -4 man: lifting the head IS the change, DESIGN 2.2)
const manOf = (F, pose) => clamp(pose?.man ?? (4 - F.nod) / 8);
const mirrorH = (half) => half.slice(1).reverse().map((q) => [-q[0], q[1]]).concat(half);   // right half (top first) -> left end .. top .. right end
const circD = (c, r) => `M${n(c[0] - r)},${n(c[1])} a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0 a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0 Z`;
const clipG = (d, inner, p = "c") => { const id = uid(p); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };

// ---- bonnet (DESIGN 2.1), head-local hh: crown pouch (0, -0.44) 0.44 x 0.30; brim = a stiff horseshoe, outer rim top -0.66, half width 0.58 at -0.10, ends at
// +0.34 (0.46); face opening half width 0.37, top -0.33. In a turn the rim rides `dep` in front of the face (0.34 brow / 0.20 jaw granny, 0.12 / 0.08 man):
// the camera-side wing then shows its OUTSIDE over the near cheek (0.10 in at yaw 35) and hides the face in profile. Back view: caul + nape curtain 0.16.
function bonnet(F, c, ctx) {
  const k = F.k, s = F.s, as = F.as, f = F.f, mn = manOf(F, ctx.pose), lag = Math.sin((ctx.pose.lag ?? 0) * D2R), S = (pts) => toScreen(F, pts), sl = 0.08 * mn;
  const col = { b: c.bonnet ?? c.hat, bS: c.bonnetS ?? c.hatS, l: c.lining ?? c.hat, lS: c.liningS ?? c.hatS, r: c.ribbon ?? c.belt, rS: c.ribbonS ?? c.beltS, fr: c.frill ?? "#d9d2c4", frS: c.frillS ?? "#b3aabb" };
  const thin = inkW(k) * 0.6, cx = -s * (0.26 + sl), cyy = -0.44 - 0.03 * mn, crx = 0.44 * (1 - 0.1 * as), cry = 0.3;
  const crownP = S(Array.from({ length: 16 }, (_, i) => [cx + crx * Math.cos((i * Math.PI) / 8), cyy + cry * Math.sin((i * Math.PI) / 8)]));
  let crown = shape(smoothD(crownP, true, 0.35), crownP, col.b, col.bS, k, { band: 0.3 });
  if (k >= 70) for (let i = 0; i < 5; i++) { const a = (-150 + i * 30) * D2R; crown += line(S([[cx + crx * 0.45 * Math.cos(a), cyy + cry * 0.45 * Math.sin(a)], [cx + crx * 0.9 * Math.cos(a), cyy + cry * 0.9 * Math.sin(a)]]), col.bS, lineW(k) * 1.2); }
  const dep = (y) => lerp(lerp(0.34, 0.12, mn), lerp(0.2, 0.08, mn), clamp((y + 0.3) / 0.64)), cr = 1 - 0.8 * as;
  const RM0 = mirrorH([[0, -0.66], [0.3, -0.61], [0.5, -0.4], [0.58, -0.1], [0.55, 0.15], [0.46, 0.34]]);
  const rimT = RM0.map(([x, y]) => [s * (0.24 + 0.85 * dep(y)) + x * cr, y - mn * lerp(0.06, 0.08, clamp((y + 0.66) / 1))]);
  if (F.back) {   // from behind he is a perfect old woman: brim (behind the head), caul, nape curtain with 6 folds, crown pouch + band; no hair, no skin
    const rp = S(hull(rimT)), hwc = F.rx * 1.1, c0 = 0.27, c1 = 0.45, sw = lag * 0.16;
    const caul = S(headLocal(F, { grow: 1.1 }).filter((q) => q[1] <= c0 + 0.02)), cur = S([[-hwc, c0 - 0.03], [hwc, c0 - 0.03], [hwc * 1.14 + sw, c1], [hwc * 0.5 + sw, c1 + 0.025], [sw, c1 + 0.035], [-hwc * 0.5 + sw, c1 + 0.025], [-hwc * 1.14 + sw, c1]]);
    let front = shape(smoothD(cur, true, 0.2), cur, col.b, col.bS, k, { band: 0.3 });
    if (k >= 70) for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6 * 2 - 1; front += line(S([[u * hwc * 0.95, c0 + 0.02], [u * hwc * 1.08 + sw * 0.8, c1 - 0.02]]), col.bS, lineW(k) * 1.2); }
    front += shape(smoothD(caul, true, 0.3), caul, col.b, col.bS, k, { band: 0.3 });
    const band = S(Array.from({ length: 9 }, (_, i) => { const a = (15 + i * 18.75) * D2R; return [cx + crx * 0.97 * Math.cos(a), cyy + cry * 0.9 * Math.sin(a) - 0.035]; }));
    front += crown + clipG(smoothD(crownP, true, 0.35), line(band, col.r, 0.07 * k, { smooth: true }) + line(band.map((p) => [p[0], p[1] - 0.035 * k]), col.rS, lineW(k), { smooth: true }), "bn");
    return { cap: null, back: shape(smoothD(rp, true, 0.3), rp, col.b, col.bS, k, { band: 0.3 }), front };
  }
  const nose = clamp((Math.abs(F.yaw) - 55) / 15);
  const IN0 = mirrorH([[0, -0.33], [0.2, -0.3], [0.32, -0.2], [0.37, -0.04], [0.36, 0.15], [0.31, 0.34]]);
  const IN = IN0.map(([x, y]) => [F.fcx + x * F.cf + (x * f > 0 ? f * 0.08 * nose * Math.exp(-(((y - 0.1) / 0.2) ** 2)) : 0), y - sl * (1 - clamp((y + 0.33) / 0.67))]);
  const rimC = rimT.map((q, i) => (RM0[i][0] * f < 0 ? [f > 0 ? Math.min(q[0], IN[i][0]) : Math.max(q[0], IN[i][0]), q[1]] : q));   // away side: never inside the opening (the wing shows there)
  let front = "";
  // ties: a ribbon from each brim end to the bow under the chin (0, +0.60); the far one hides past |yaw| 50
  const bc = [F.fcx * 0.8, 0.6 - 0.02 * mn], bw = 1 - 0.35 * as;
  for (const i of [0, IN.length - 1]) { if (as > 0.75 && IN0[i][0] * f > 0) continue; const e = IN[i], d0 = IN0[i][0] > 0 ? 1 : -1, r = S([[e[0] - 0.035 * d0, e[1] - 0.06], [e[0] + 0.03 * d0, e[1] - 0.04], [bc[0] + 0.03 * d0, bc[1]], [bc[0] - 0.02 * d0, bc[1] - 0.02]]); front += shape(pathD(r), r, col.r, col.rS, k, { w: thin, band: 0.3 }); }
  const bandP = S(rimC.concat(IN.slice().reverse()));
  front += shape(smoothD(bandP, true, 0.25), bandP, col.l, col.lS, k, { band: 0.3 });
  // inner frill: 9 scallops r 0.035 of the white under-cap along the opening
  { const M = 72, fo = [], fi = [];
    for (let i = 0; i <= M; i++) { const q = (i / M) * (IN.length - 1), j = Math.min(IN.length - 2, Math.floor(q)), p = lerp2(IN[j], IN[j + 1], q - j), dx = F.fcx - p[0], dy = 0.05 - p[1], dl = Math.hypot(dx, dy) || 1;
      const fac = (p[0] - F.fcx) * f > 0.05 ? 1 - 0.75 * as : 1, lobe = Math.abs(Math.sin((i / M) * 9 * Math.PI)), w = (0.006 + 0.036 * lobe) * fac;
      fo.push([p[0] - (dx / dl) * 0.03, p[1] - (dy / dl) * 0.03]); fi.push([p[0] + (dx / dl) * w, p[1] + (dy / dl) * w]); }
    const fp = S(fo.concat(fi.reverse())); front += shape(pathD(fp), fp, col.fr, col.frS, k, { w: thin, band: 0.3 }); }
  // the camera-side wing: the brim's outside from its rim edge back over ear and skull to the crown (+ a short curtain at the nape), wine band 0.07 at the crown seam
  const BK = [[-f * 0.2, -0.6], [-f * 0.42, -0.42], [-f * 0.5, -0.15], [-f * 0.5, 0.1], [-f * 0.45, 0.34]].map((q) => [q[0] - s * sl, q[1] - 0.03 * mn]);
  const aw = (f > 0 ? rimT.slice(0, 6).reverse() : rimT.slice(5)), wr = aw.map((q, i) => { const b = i === 0 ? BK[0] : BK[Math.min(4, i - 1)]; return [f > 0 ? Math.max(q[0], b[0]) : Math.min(q[0], b[0]), q[1]]; });
  const wide = Math.max(...wr.slice(2).map((q, i) => (q[0] - BK[Math.min(4, i + 1)][0]) * f));
  if (wide > 0.03) {
    if (as > 0.5) { const cu = S([[-f * 0.44, 0.2], [-f * 0.12, 0.26], [-f * 0.14 - lag * 0.1, 0.44], [-f * 0.3 - lag * 0.1, 0.46], [-f * 0.47 - lag * 0.1, 0.42]]); front += shape(smoothD(cu, true, 0.2), cu, col.b, col.bS, k, { band: 0.3 }); }
    const wp = S(wr.concat(BK.slice().reverse())), wd = smoothD(wp, true, 0.25), seam = S(BK.map((q) => [q[0] + f * 0.035, q[1]]));
    front += shape(wd, wp, col.b, col.bS, k, { band: 0.3 }) + clipG(wd, line(seam, col.r, 0.07 * k, { smooth: true }) + line(S(BK.map((q) => [q[0] + f * 0.075, q[1]])), col.rS, lineW(k), { smooth: true }), "bn");
  }
  // bow 0.26 x 0.12 + 2 tails 0.18 (they swing with pose.lag)
  if (as < 0.93) {
    const B2 = (pts) => S(pts.map((q) => [bc[0] + q[0] * bw, bc[1] + q[1]])), tx = lag * 0.18;
    for (const d0 of [-1, 1]) { const t = B2([[d0 * 0.015, 0.02], [d0 * 0.085 + tx, 0.19], [d0 * 0.02 + tx, 0.2], [d0 * 0.0, 0.05]]); front += shape(pathD(t), t, col.r, col.rS, k, { w: thin, band: 0.3 }); }
    for (const d0 of [-1, 1]) { const lp = B2([[0, 0], [d0 * 0.1, -0.065], [d0 * 0.135, 0], [d0 * 0.1, 0.06]]); front += shape(smoothD(lp, true, 0.3), lp, col.r, d0 > 0 ? col.rS : null, k, { w: thin, band: 1 }); }
    const kn = B2([[-0.03, -0.035], [0.03, -0.035], [0.03, 0.035], [-0.03, 0.035]]); front += shape(smoothD(kn, true, 0.35), kn, col.r, null, k, { w: thin });
  }
  return { cap: null, back: crown, front };
}

// ---- face powder (DESIGN 2.2): the whole face redrawn on a powder skin over the stock one: stubble band (25 % granny, 70 % man + 14 jaw dots), the brim's
// hard shadow band (granny: down to +0.02 over brows and eyes; man: lifted clear of the brows), own eyes (pale iris, pupil 0.35, no white dot; granny lid over
// 40 % of the iris), heavy brows (granny in the shadow tone), stock nose hook, mouth (granny closed smile 0.14; man straight 0.12, whisper 0.03-0.06)
// Fable check 5: the lid is ONE arc 0.012 hh that ends at the outer corner (no flick, no wedge). o.kneel (0..1, pose.cloth.kneel): he looks down at
// his work: the iris sits in the lower 30 % of the eye, a lid covers the top 30 %.
function maskEye(c0, W, H, dir, k, o) {
  const a = W / 2, inner = [c0[0] - dir * a, c0[1]], outer = [c0[0] + dir * a, c0[1] - 0.03 * k], bot = c0[1] + lerp(0.9, 0.6, o.mn) * H, lw = Math.max(1.5, 0.012 * k), wk = o.kneel ?? 0;
  if (o.open < 0.2) return `<path d="M${n(inner[0])},${n(inner[1])} Q${n(c0[0])},${n(c0[1] + 0.25 * H)} ${n(outer[0])},${n(outer[1])}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.04 * k))}" stroke-linecap="round"/>`;
  const tq = lerp(bot - 0.2 * H, c0[1] - 1.1 * H * lerp(0.95, 1.15, o.mn), o.open), d = `M${n(inner[0])},${n(inner[1])} Q${n(c0[0])},${n(tq)} ${n(outer[0])},${n(outer[1])} Q${n(c0[0])},${n(bot)} ${n(inner[0])},${n(inner[1])} Z`;
  const r = 0.21 * W, lidMid = (inner[1] + 2 * tq + outer[1]) / 4, hE = (inner[1] + 2 * bot + outer[1]) / 4 - lidMid, ix = c0[0] + (o.look ?? 0) * 0.45 * a, cover = lerp(0.4, 0, o.mn);
  const iy = lerp(lerp(c0[1] + 0.04 * H, lidMid + 0.012 * k + r, o.mn), lidMid + 0.8 * hE, wk), ly = Math.max(cover > 0.03 ? iy - r + 2 * r * cover : -1e9, wk > 0.03 ? lidMid + 0.3 * hE * wk : -1e9);
  let g = `<circle cx="${n(ix)}" cy="${n(iy)}" r="${n(r)}" fill="${o.iris}"/><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(r * 0.35)}" fill="#0b0710"/>`;
  if (ly > -1e8) g += `<rect x="${n(c0[0] - a - 2)}" y="${n(c0[1] - 3 * H)}" width="${n(W + 4)}" height="${n(ly - c0[1] + 3 * H)}" fill="${o.lid}"/><path d="M${n(c0[0] - a)},${n(ly)} L${n(c0[0] + a)},${n(ly - 0.01 * k)}" stroke="${INK}" stroke-width="${n(lw)}" fill="none"/>`;
  return `<path d="${d}" fill="${o.white}"/>` + clipG(d, g, "e") + `<path d="M${n(inner[0])},${n(inner[1])} Q${n(c0[0])},${n(tq)} ${n(outer[0])},${n(outer[1])}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
}
// the stock eye (draw.mjs eyeSvg: white, iris under the lid, pupil 0.45, white dot) with that same thin lid (the father)
function plainEye(c, W, H, dir, o) {
  const k = o.k, open = clamp(o.open ?? 1), a = W / 2, fear = !!o.fear; if (fear) H *= 1.35;
  const inner = [c[0] - dir * a, c[1]], outer = [c[0] + dir * a, c[1] - 0.03 * k], top = c[1] - 1.1 * H * (o.up ? 1.1 : 1), bot = c[1] + 0.9 * H, lw = Math.max(1.5, 0.012 * k);
  if (open < 0.2) return `<path d="M${n(inner[0])},${n(inner[1])} Q${n(c[0])},${n(c[1] + 0.25 * H)} ${n(outer[0])},${n(outer[1])}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.04 * k))}" stroke-linecap="round"/>`;
  const tq = lerp(bot - 0.2 * H, top, open), d = `M${n(inner[0])},${n(inner[1])} Q${n(c[0])},${n(tq)} ${n(outer[0])},${n(outer[1])} Q${n(c[0])},${n(bot)} ${n(inner[0])},${n(inner[1])} Z`;
  const r = 0.21 * W * (fear ? 0.8 : 1), lidY = (inner[1] + 2 * tq + outer[1]) / 4, ix = c[0] + (o.look ?? 0) * 0.45 * a, iy = fear ? c[1] - 0.05 * H : Math.max(lidY + 0.4 * r, lidY + 0.7 * r - 0.15 * H * clamp(o.up ?? 0));
  const g = `<circle cx="${n(ix)}" cy="${n(iy)}" r="${n(r)}" fill="${o.iris}"/><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(r * 0.45)}" fill="#0b0710"/><circle cx="${n(ix + r * 0.35)}" cy="${n(iy - r * 0.35)}" r="${n(Math.max(1, r * 0.25))}" fill="#fff"/>`;
  return `<path d="${d}" fill="#f3ede6"/>` + clipG(d, g, "e") + `<path d="M${n(inner[0])},${n(inner[1])} Q${n(c[0])},${n(tq)} ${n(outer[0])},${n(outer[1])}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
}
function powderFace(F, c, fb, ctx) {
  const k = F.k, e = ctx.e, mn = manOf(F, ctx.pose), fx = fb.fx, y = fb.nodY, as = F.as, f = F.f, s = F.s, ay = Math.abs(F.yaw), near = as < 0.02 ? -1 : -f;
  const wk = clamp(ctx.pose.cloth?.kneel ?? 0);
  const hs = toScreen(F, headLocal(F)), hd = smoothD(hs, true, 0.35), shadeT = mix(c.brimShade, INK, 0.5);
  // stubble band on the jaw (the stock band shape), then the brim shadow; both clipped to the head
  const up = [[0.23, 0.27], [0.1, 0.33], [0, 0.34], [-0.1, 0.33], [-0.23, 0.27]], jp = toScreen(F, jaw(F, 0.14, 0, 1).concat(up.slice().reverse().map((q) => [fx(q[0]), q[1] + y])));
  let inH = `<path d="${smoothD(jp, true, 0.25)}" fill="${mix(c.powder, c.stubble, lerp(0.25, 0.7, mn))}"/>`;
  // the man (Fable check 5): the stubble band at 70 % from y +0.10 to the chin, on a square jaw with its corners at (+-0.33, +0.34). The jaw is an
  // inked polygon under the powder head (so only what stands outside the stock contour shows); it fades into the stock contour past 40 deg of turn.
  if (mn > 0.01) { const sb2 = toScreen(F, [[-0.7, 0.1 + y], [F.fcx - 0.2, 0.112 + y], [F.fcx, 0.118 + y], [F.fcx + 0.2, 0.112 + y], [0.7, 0.1 + y], [0.7, 0.9], [-0.7, 0.9]]); inH += `<path d="${smoothD(sb2, true, 0.2)}" fill="${mix(c.powder, c.stubble, 0.7)}" opacity="${n(mn)}"/>`; }
  const jw = mn * (1 - clamp((ay - 40) / 30)), yc = F.chin * F.ry, je = Math.max(0.45, 1 - (F.jaw - 0.45) * 3);
  const jawP = [[-0.392, 0.1], [-0.378, 0.22], [-0.33, 0.34], [-0.2, 0.47], [-0.07, 0.505], [0.07, 0.505], [0.2, 0.47], [0.33, 0.34], [0.378, 0.22], [0.392, 0.1]].map(([jx, jy]) => { const u = clamp(jy / yc), st = F.rx * Math.pow(Math.sqrt(1 - u * u), je) * (1 - 0.18 * u * u); return [sgn(jx) * lerp(st, Math.abs(jx) * F.rx / 0.4, jw) + 0.19 * F.s * F.rx * u * u, lerp(Math.min(jy, yc), jy * yc / 0.5, jw)]; });
  const jd = pathD(toScreen(F, jawP));
  if (k >= 300 && ay < 100) { const sm = F.p(fx(near * 0.24), 0.17 + y); inH += ellipse(sm, 0.04 * k * (1 - 0.3 * as), 0.025 * k, c.skin); for (const [dx, dy] of [[-0.015, -0.006], [0.012, 0.004], [-0.002, 0.01]]) inH += ellipse([sm[0] + dx * k, sm[1] + dy * k], 0.005 * k, 0.005 * k, c.stubble); }
  if (k >= 300 && mn > 0.5) for (let i = 0; i < 14; i++) { const r = i % 2, q = F.p(fx((Math.floor(i / 2) - 3 + r * 0.5) * 0.058), 0.385 + r * 0.045 + y); inH += ellipse(q, 0.007 * k, 0.007 * k, c.stubble, { op: n((mn - 0.5) * 2) }); }
  const ys = lerp(0.03 + y, -0.37 + y, mn), sb = toScreen(F, [[-0.7, -0.8], [0.7, -0.8], [0.7, ys], [F.fcx + 0.22, ys + 0.022], [F.fcx, ys + 0.03], [F.fcx - 0.22, ys + 0.022], [-0.7, ys]]);
  inH += `<path d="${smoothD(sb, true, 0.2)}" fill="${c.brimShade}"/>`;
  let out = (jw > 0.02 ? `<path d="${jd}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/><path d="${jd}" fill="${c.powder}"/>` : "") + `<path d="${hd}" fill="${c.powder}"/>` + clipG(hd, inH, "pw") + (jw > 0.02 ? clipG(jd, inH, "pj") : "");
  if (k >= 70 && ay <= 60) {   // the stock nose hook
    const nx = fx(0.02 * f) + s * 0.04, w = 0.035 * (1 + 0.8 * as), a = F.p(nx, 0.06 + y), b = F.p(nx + f * w, 0.15 + y), c2 = F.p(nx - f * 0.01, 0.17 + y);
    out += `<path d="M${n(a[0])},${n(a[1])} Q${n(b[0])},${n(b[1] - 0.03 * k)} ${n(b[0])},${n(b[1])} Q${n(b[0])},${n(c2[1])} ${n(c2[0])},${n(c2[1])}" fill="none" stroke="${c.nose}" stroke-width="${n(lineW(k) * 1.3)}" stroke-linecap="round"/>`;
  }
  const gone = mn < 0.5 ? [50, 75] : [65, 200];   // granny: far eye gone from |yaw| 50, no eye at all from 75; man: the stock head-turn rule
  for (const ey of fb.eyes) {
    const nearE = ey.side === f || as < 0.02; if ((!nearE && ay > gone[0]) || ay > gone[1]) continue;
    const xc = fx(ey.side * 0.18), wq = ey.w / 0.2, by = fb.ey - lerp(0.23, 0.132, mn) + (e.blink > 0.5 ? 0.02 : 0), b0 = F.p(xc - ey.side * 0.1 * wq, by), b1 = F.p(xc + ey.side * 0.1 * wq, by), bm = F.p(xc, by - lerp(0.025, 0, mn));
    out += maskEye(ey.c, ey.w * k, 0.11 * k, ey.side, k, { kneel: wk, open: lerp(1 - e.blink, 1, wk), look: e.look, mn, iris: mix(c.irisG, c.irisM, mn), white: mix(c.whiteG, c.whiteM, mn), lid: mix(c.brimShade, INK, 0.12) });
    out += `<path d="M${n(b0[0])},${n(b0[1])} Q${n(bm[0])},${n(bm[1])} ${n(b1[0])},${n(b1[1])}" fill="none" stroke="${mix(shadeT, c.brow ?? c.hair, mn)}" stroke-width="${n(Math.max(1.5, 0.05 * k))}" stroke-linecap="${mn > 0.5 ? "butt" : "round"}"/>`;
  }
  const mc = fb.mouth, sw = Math.max(1.5, 0.022 * k), mcol = mix(c.smile, c.mouth, mn);
  if ((e.scream || e.fear) && wk < 0.02)   // kneeling (the kneel action plays expr fear): mouth closed straight
    return out + mouthSvg(F, e, mc, c.mouth, null);
  const hw = lerp(0.07, 0.06, mn) * (1 - 0.35 * as) * k, lift = lerp(0.02, 0, mn) * k;
  if (e.talk > 0.05) {   // whisper: opening 0.03-0.06 only, the camera-side corner 0.015 lower, no teeth
    const op = (0.03 + 0.03 * clamp(e.talk)) * k, a = [mc[0] - hw, mc[1] - lift + (near < 0 ? 0.015 * k * mn : 0)], b = [mc[0] + hw, mc[1] - lift + (near > 0 ? 0.015 * k * mn : 0)];
    return out + `<path d="M${n(a[0])},${n(a[1])} Q${n(mc[0])},${n(mc[1] - 0.008 * k)} ${n(b[0])},${n(b[1])} Q${n(mc[0])},${n(mc[1] + 2 * op)} ${n(a[0])},${n(a[1])} Z" fill="#5a1f30"/>`;
  }
  return out + quad([mc[0] - hw, mc[1] - lift], [mc[0], mc[1] + lerp(0.022, 0.002, mn) * k], [mc[0] + hw, mc[1] - lift], mcol, sw);
}

// ---- nightcap (DESIGN 3.2): the cap volume, a rolled cuff 0.07 instead of the brim, a floppy cone tail 0.45 to the away side with a tassel r 0.06
function nightcap(F, c, ctx, ny) {
  const k = F.k, f = F.f, as = F.as, cap = capLocal(F, { vol: 1.1, side: -0.26 + ny, nape: 0.02, fringe: -0.4 + ny, temple: -0.36 + ny, backY: 0.02 });
  const sd = (ctx.pose.tailSide ?? -1) * f, sw = (ctx.pose.tail ?? 0) * D2R, pv = [sd * 0.4, -0.5], rot = (q) => { const dx = q[0] - pv[0], dy = q[1] - pv[1]; return [pv[0] + dx * Math.cos(sw) - dy * Math.sin(sw), pv[1] + dx * Math.sin(sw) + dy * Math.cos(sw)]; };
  const tip = rot([sd * 0.6, -0.1]), cone = toScreen(F, [[sd * 0.0, -0.55], [sd * 0.26, -0.63], [sd * 0.5, -0.5], rot([sd * 0.62, -0.3]), tip, rot([sd * 0.5, -0.27]), [sd * 0.4, -0.36], [sd * 0.3, -0.38]]), tc = F.p(tip[0], tip[1] + 0.05);
  let cuff;
  if (F.back) { const w = F.rx * 1.12; cuff = toScreen(F, [[-w, -0.06], [0, -0.07], [w, -0.06], [w, 0.02], [0, 0.05], [-w, 0.02]]); }
  else { const xa = F.fcx - 0.4 * F.cf, xb = F.fcx + 0.4 * F.cf, xf = lerp(xa, -f * F.rx * 1.1, as); cuff = toScreen(F, [[xf, -0.3], [xa, -0.43], [F.fcx, -0.46], [xb, -0.43], [xb + 0.01 * f, -0.36], [F.fcx, -0.385], [xa, -0.36], [xf, -0.22]].map((q) => [q[0], q[1] + ny])); }
  const front = shape(smoothD(cone, true, 0.3), cone, c.hat, c.hatS, k, { band: 0.3 }) + ellipse(tc, 0.06 * k, 0.06 * k, c.hat, { stroke: INK, sw: inkW(k) * 0.8 }) + line([[tc[0] - 0.02 * k, tc[1] + 0.01 * k], [tc[0] - 0.015 * k, tc[1] + 0.04 * k]], c.hatS, lineW(k)) + line([[tc[0] + 0.02 * k, tc[1] + 0.01 * k], [tc[0] + 0.02 * k, tc[1] + 0.04 * k]], c.hatS, lineW(k))
    + shape(smoothD(cuff, true, 0.25), cuff, c.hat, c.hatS, k, { band: 0.3 });
  return { cap, fill: "hat", shade: "hatS", front };
}

// ---- gown (DESIGN 2.3): long dress on the man's waist (no nip), hem 0.34 above the floor (boot feet + 0.06 of shaft always show), 4 folds, mud band of 7
// scallops; plaid shawl over the shoulders (front 0.45 below the shoulder line, a point 0.9 below it at the back, 11 fringe points seen), crossed and knotted,
// its long end hanging to the knife hip; knit mitts over the nearer 55 % of each mitten; belt 0.07 + knife; mud, splashes and hobnails on the boots
const SHW = { W: 0.86, D: 0.48, W2: 0.93, D2: 0.56, bot: 0.55, front: 0.63, back: 1.08, capLen: 0.5 };
function mitt(ctx, S) {
  const { R, k, P, c, pose } = ctx; if (ctx.fold[S]) return "";
  const el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), hp = pose.hands?.[S]?.pose ?? "open", ts = (S === "L" ? 1 : -1) * (Math.cos(R.Y * D2R) >= 0 ? 1 : -1);
  const m = mitten(el, wr, P.hand * k, hp === "hold" || hp === "pinch" ? "grip" : hp, ts), a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]];
  const pr = m.pts.map((p) => (p[0] - wr[0]) * u[0] + (p[1] - wr[1]) * u[1]), lo = Math.min(...pr), cut = lo + (Math.max(...pr) - lo) * 0.55, Wd = 0.2 * P.hand * k, at = (a2, b) => [wr[0] + u[0] * a2 + v[0] * b, wr[1] + u[1] * a2 + v[1] * b];
  let s = `<path d="${pathD([at(lo - Wd, -Wd), at(cut, -Wd), at(cut, Wd), at(lo - Wd, Wd)])}" fill="${c.mitts}"/>` + line([at(cut, -Wd), at(cut, Wd)], c.mittsS, lineW(k) * 1.4);
  for (let i = 0; i < 4; i++) { const b = (i - 1.5) * 0.4 * Wd; s += line([at(cut - 0.75 * Wd, b), at(cut - 0.15 * Wd, b)], c.mittsS, lineW(k)); }
  return clipG(smoothD(m.pts, true, 0.35), s, "mt");
}
function gown(ctx) {
  const { R, k, P, B, c, pose, fold } = ctx, L = B.L, Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), lw = lineW(k), thin = inkW(k) * 0.7;
  const wKn = clamp(pose.cloth?.kneel ?? 0), kn = clamp(pose.knife ?? wKn), sd = pose.knifeSide ?? -1;
  const X = (W, D, th) => W * Math.sin(th) * cY + D * Math.cos(th) * sY, vis = (th) => Math.cos(th) * cY - Math.sin(th) * sY;
  // ---- dress: the tunic torso with a straight waist + the skirt (skirtPts, hem 0.34 above the floor under each ankle: a stepping leg lifts its side)
  const rows = [[0, 0.2, 0.18], [0.08, 0.48, 0.26], [0.22, 0.7, 0.3], [0.55, 0.66, 0.32], [1.2, 0.64, 0.32], [1.78, 0.63, 0.32]], bp = B.rows(rows, 0.02);
  const sk = skirtPts(R, k, B, P, { from: 1.7, wTop: 0.63, wHip: 0.72, hemW: 0.85, floor: 0.34, sway: pose.sway ?? 0, cloth: { ...(pose.cloth ?? {}), kneel: 0 }, fill: [c.top, c.topS] });
  // the outline as 21 points (the 11 skirtPts + the midpoints). One knee down (Fable check 7) they blend, by the kneel weight, to ONE closed curve:
  // rear waist, seat, down over the rear calf and heel into a round lobe 0.15 past the rear foot, along the floor to 0.55 behind the front ankle, up
  // behind the raised shin to the hem at 50 % of it (the whole front boot and its shaft show), the tent's front edge up to the peak at the raised
  // knee, the thigh top, the lap, front waist. The rear boot is under the cloth. No shade band (on this wide shape it stood as a block).
  let sk21 = Array.from({ length: 21 }, (_, j) => (j % 2 ? lerp2(sk[(j - 1) / 2], sk[(j + 1) / 2], 0.5) : sk[j / 2])), tent = "";
  if (wKn > 0.01) {
    const Pp = R.P, lh = 0.5 * P.legW * k, lg = ["L", "R"].map((S) => ({ hip: P2(Pp["hip" + S]), kn: P2(Pp["knee" + S]), an: P2(Pp["ankle" + S]), toe: P2(Pp["toe" + S] ?? Pp["ankle" + S]), heel: P2(Pp["heel" + S] ?? Pp["ankle" + S]) }));
    const fr = lg[0].kn[1] <= lg[1].kn[1] ? lg[0] : lg[1], re = fr === lg[0] ? lg[1] : lg[0], dr = sgn(re.an[0] - fr.an[0]) || -1, fy = ctx.at.y ?? Math.max(re.kn[1] + lh, re.toe[1]);
    const Xr = dr > 0 ? Math.max(re.toe[0], re.heel[0], re.an[0]) : Math.min(re.toe[0], re.heel[0], re.an[0]), yTop = Math.min(re.heel[1], re.an[1] - lh * 0.6) - 0.06 * k;
    const wRe = dr > 0 ? sk[10] : sk[0], wFr = dr > 0 ? sk[0] : sk[10], seat = [re.hip[0] + dr * (lh + 0.14 * k), re.hip[1] + 0.02 * k], fh = lerp2(fr.kn, fr.an, 0.5), Xh = fr.an[0] + dr * 0.55 * k, x6 = Xr + dr * 0.04 * k;
    const peak = [fr.kn[0] - dr * (lh * 0.9 + 0.07 * k), fr.kn[1] - lh * 0.6 - 0.03 * k], hemF = [fh[0] - dr * (lh + 0.07 * k), fh[1]], hemB = [fh[0] + dr * (lh + 0.06 * k), fh[1] + 0.08 * k];
    const th = [lerp(fr.kn[0], fr.hip[0], 0.45), lerp(fr.kn[1], fr.hip[1], 0.45) - lh - 0.05 * k];
    const T = [wRe, [lerp(wRe[0], seat[0], 0.6) + dr * 0.02 * k, lerp(wRe[1], seat[1], 0.5)], seat, [lerp(seat[0], Xr, 0.55), lerp(seat[1], yTop, 0.5)], [Xr + dr * 0.02 * k, yTop], [Xr + dr * 0.15 * k, lerp(yTop, fy, 0.55)], [x6, fy],
      ...[1, 2, 3, 4, 5, 6].map((i) => [lerp(x6, Xh, i / 7), fy - (i % 2 ? 0.012 : 0) * k]), [Xh, fy], hemB, hemF, [lerp(hemF[0], peak[0], 0.5) + dr * 0.02 * k, lerp(hemF[1], peak[1], 0.5)], peak, th, lerp2(th, wFr, 0.55), wFr];
    const ord = dr > 0 ? T.slice().reverse() : T; sk21 = sk21.map((p, j) => lerp2(p, ord[j], wKn));
    const us = [hemF, hemB, [Xh, fy], [fr.hip[0] + dr * 0.1 * k, fr.hip[1] + lh * 1.1], [fr.kn[0] - dr * lh * 0.5, fr.kn[1] + lh]];   // the tent's under side, in shade
    tent = `<path d="${smoothD(us, true, 0.2)}" fill="${c.dressS}" opacity="${n(wKn)}"/>`;
  }
  const skD = smoothD(sk21, true, 0.2), hemAt = (u) => { const q = clamp(u) * 8, i = Math.min(7, Math.floor(q)); return lerp2(sk21[6 + i], sk21[7 + i], q - i); };
  let top = group([{ d: smoothD(bp, true, 0.2), pts: bp, fill: c.dress, shade: c.dressS, band: 0.3 }, { d: skD, pts: sk21, fill: c.dress, shade: wKn > 0.95 ? null : c.dressS, band: 0.3 * (1 - wKn) }], k), inSk = tent;
  if (k >= 40) for (const u of [0.2, 0.4, 0.6, 0.8]) { const a = lerp2(sk21[2], sk21[18], lerp(0.5, u, 0.8)), b = hemAt(u); inSk += line([[a[0], a[1] + 0.25 * k], [lerp(a[0], b[0], 0.6), lerp(a[1], b[1], 0.6)], [b[0], b[1] - 0.14 * k]], c.dressS, lw * 1.3, { smooth: true }); }
  const mudTop = Array.from({ length: 15 }, (_, i) => { const p = hemAt(i / 14); return [p[0], p[1] - (i % 2 ? 0.09 : 0.03) * k]; }), mudLow = Array.from({ length: 15 }, (_, i) => { const p = hemAt(1 - i / 14); return [p[0], p[1] + 0.3 * k]; });
  inSk += `<path d="${smoothD(mudTop, false, 0.5)} L${mudLow.map((p) => `${n(p[0])},${n(p[1])}`).join(" L")} Z" fill="${c.mud}"/>`;
  if (k >= 150) for (let i = 0; i < 6; i++) { const p = hemAt((i + 0.5) / 6); inSk += ellipse([p[0] + (hashN(i, 21) - 0.5) * 0.1 * k, p[1] - (0.12 + 0.06 * hashN(i, 22)) * k], 0.014 * k, 0.012 * k, c.mud); }
  top += clipG(skD, inSk, "gw");
  // ---- belt 0.07 at the waist + the knife on one hip: handle 0.22 with 3 brass rivets, 0.10 of blade, then the sheath (never in his hand)
  const bw = B.wid(0.63, 0.32), thK = sd * 28 * D2R, Xk = X(0.6, 0.32, thK), kVis = vis(thK) > -0.15, lean = Math.abs(sY) > 0.2 ? 0.05 * sgn(sY) : 0;
  top += `<path d="${pathD([B.at(1.69, -bw), B.at(1.69, bw), B.at(1.76, bw), B.at(1.76, -bw)])}" fill="${c.belt}"/>` + line([B.at(1.76, -bw), B.at(1.76, bw)], c.beltS, lw);
  if (kVis) {
    const kp = (d, off) => B.at(d, Xk + off + (lean * (1.76 - d)) / 0.3), q4 = (d0, d1, w0, w1) => [kp(d0, -w0), kp(d0, w0), kp(d1, w1), kp(d1, -w1)];
    const sheath = [kp(1.77, -0.05), kp(1.77, 0.05), kp(2.04, 0.036), kp(2.14, 0), kp(2.04, -0.036)], blade = q4(1.66, 1.78, 0.028, 0.034), handle = q4(1.44, 1.66, 0.038, 0.044);
    top += shape(pathD(sheath), sheath, c.belt, c.beltS, k, { w: thin, band: 0.35 }) + shape(pathD(blade), blade, c.blade, null, k, { w: thin }) + shape(smoothD(handle, true, 0.15), handle, c.handle, c.handleS, k, { w: thin, band: 0.35 });
    for (const d of [1.49, 1.55, 1.61]) top += ellipse(kp(d, 0), Math.max(1, 0.014 * k), Math.max(1, 0.014 * k), c.rivet);
  }
  // ---- shawl: hull of three rings (collar, shoulders, hem with the front edge and the back point), fringe, plaid 4 + 3, crossed + knotted, the hip end
  const g = SHW, ring = (th) => { const cc = Math.cos(th); return g.bot + (cc > 0 ? (g.front - g.bot) * clamp((cY + 0.5) / 0.5) * cc * cc : (g.back - g.bot) * clamp((0.5 - cY) / 0.5) * (1 - Math.abs(Math.sin(th)))); };
  const hp = []; for (let i = 0; i < 28; i++) { const th = (i / 28) * 2 * Math.PI; hp.push(B.at(-0.05, X(0.2, 0.18, th)), B.at(0.14, X(g.W, g.D, th)), B.at(ring(th), X(g.W2, g.D2, th))); }
  const sp = hull(hp), sD = smoothD(sp, true, 0.3), lagX = Math.sin((pose.lag ?? 0) * D2R) * 0.05;
  const core = () => {   // body + plaid (also drawn again over each near arm's root)
    let s = shape(sD, sp, c.shawl, c.shawlS, k, { band: 0.3 }), pl = "";
    if (k >= 150) {
      for (let j = 0; j < 8; j++) { const th = (j + 0.5) * (Math.PI / 4); if (vis(th) > 0.05) pl += line([B.at(-0.02, X(0.2, 0.18, th)), B.at(0.14, X(g.W, g.D, th)), B.at(ring(th), X(g.W2, g.D2, th))], c.plaid, lw * 1.1, { smooth: true }); }
      for (const v of [0.3, 0.55, 0.8]) pl += line(Array.from({ length: 13 }, (_, i) => { const th = -Y + (-84 + i * 14) * D2R; return B.at(lerp(0.14, ring(th), v), X(lerp(g.W, g.W2, v), lerp(g.D, g.D2, v), th)); }), c.plaid, lw * 1.1, { smooth: true });
    }
    return s + clipG(sD, pl, "sh");
  };
  if (k >= 40) for (let i = 0; i < 22; i++) { const th = ((i + 0.5) / 22) * 2 * Math.PI, dh = Math.PI / 58, a = [B.at(ring(th) - 0.03, X(g.W2, g.D2, th - dh)), B.at(ring(th) - 0.03, X(g.W2, g.D2, th + dh)), B.at(ring(th) + 0.115, X(g.W2, g.D2, th) + lagX)]; top += shape(pathD(a), a, c.shawl, null, k, { w: Math.max(1, 0.012 * k) }); }
  top += core();
  const sg = (x) => x * cY + 0.85 * g.D2 * sY, kc = B.at(0.47, sg(0));
  if (kVis && (cY > 0.15 || vis(thK) > 0.3)) {   // the long end: from the knot to the knife hip, over the handle; pose.knife lifts it 0..0.18, a kneel swings it 0.1 forward
    const de = 1.8 - 0.18 * kn, xe = Xk + 0.1 * wKn * (Math.abs(sY) > 0.2 ? sgn(sY) : 0) + lagX, e = [[0.15, -0.05], [0.1, 0.045], [0.05, -0.02], [0, 0.055], [-0.05, -0.02], [-0.1, 0.045], [-0.15, -0.05]].map(([dx, dd]) => B.at(de + dd, xe + dx));
    const end = [B.at(0.46, sg(0) + 0.1), ...e, B.at(0.46, sg(0) - 0.1)], ed = pathD(end);
    top += shape(ed, end, c.shawl, c.shawlS, k, { band: 0.3 }) + (k >= 150 ? clipG(ed, line([B.at(0.5, sg(0)), B.at(de, xe)], c.plaid, lw * 1.1) + line([B.at(lerp(0.5, de, 0.72), xe - 0.3), B.at(lerp(0.5, de, 0.72), xe + 0.3)], c.plaid, lw * 1.1), "sh") : "");
  }
  if (cY > 0.15 && k >= 40) {   // crossed: the right panel laps over the left; knotted on the chest (no brooch) with one short tail
    const dF = g.front, flap = [B.at(-0.02, sg(0.12)), B.at(0.14, sg(g.W * 0.98)), B.at(dF - 0.2, sg(g.W2 * 0.8)), B.at(dF + 0.02, sg(-0.16)), B.at(dF - 0.14, sg(-0.34)), B.at(0.18, sg(-0.14))];
    top += clipG(sD, shape(smoothD(flap, true, 0.2), flap, c.shawl, c.shawlS, k, { band: 0.3 }), "sh");
    const tl = [B.at(0.5, sg(0.02)), B.at(0.52, sg(0.11)), B.at(0.74, sg(0.17) + lagX), B.at(0.7, sg(0.12) + lagX), B.at(0.76, sg(0.08) + lagX)], kt = [[-0.075, -0.04], [0, -0.065], [0.075, -0.04], [0.08, 0.04], [0, 0.065], [-0.08, 0.04]].map(([dx, dd]) => [kc[0] + dx * k, kc[1] + dd * k]);
    top += shape(pathD(tl), tl, c.shawl, c.shawlS, k, { w: thin, band: 0.3 }) + shape(smoothD(kt, true, 0.35), kt, c.shawl, c.shawlS, k, { w: thin, band: 0.35 });
  }
  // ---- over each near arm: the shawl cap (sleeves come out from under it), then the knit mitts; far mitts + the boots' mud go under the dress
  const front = Math.abs(sY) < 0.3, far = (S) => !fold[S] && !front && R.far(R.parts.find((p) => p.name === "arm" + S));
  let over = "", low = "";
  for (const S of ["L", "R"]) {
    if (far(S)) { low += mitt(ctx, S); continue; }
    if (!fold[S]) { const sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), m = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1, u = [(el[0] - sh[0]) / m, (el[1] - sh[1]) / m], w = 2 * P.armW * k;
      over += clipG(smoothD(tubeOutline([[sh[0] - u[0] * 0.2 * k, sh[1] - u[1] * 0.2 * k], [sh[0] + u[0] * g.capLen * k, sh[1] + u[1] * g.capLen * k]], [w, w]), true, 0.2), core(), "sc"); }
    over += mitt(ctx, S);
  }
  // boots (Fable check 6): the rig's foot outline is replaced in place by the boot (the rig draws it in the leather, inked): 0.98 hh long, a blunt toe
  // cap 0.16 high, a heel block 0.07 x 0.14 with the arch notch in front of it. On it: sole 0.05 + heel block in #2a1d1d, mud ONLY the 0.06 above
  // the sole, 5 hobnails (k >= 300); 5 mud splash dots on the shaft (the shaft = the rig's boot tube, fit.boots).
  for (const S of ["L", "R"]) {
    const ft = R.parts.find((p) => p.name === "foot" + S); if (!ft?.outline || !R.P["heel" + S] || !R.P["ball" + S] || !R.P["toe" + S]) continue;
    const bm = bootMap(R.P, S, k), nf = clamp((bm.flat - 0.4) / 0.3), raw = BOOT.map(([s, h], i) => bm.at(s, i === 2 || i === 3 ? h * nf : h));
    ft.outline = raw.filter((p, i) => { const q = raw[(i + raw.length - 1) % raw.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.004 * k; });
    const pd = (list) => pathD(list.map(([s, h]) => bm.at(s, h))), an = P2(R.P["ankle" + S]), kne = P2(R.P["knee" + S]), sl = Math.hypot(kne[0] - an[0], kne[1] - an[1]) || 1;
    let inB = `<path d="${pd([[-0.12, -0.06], [0.69, -0.06], [1.05, -0.06], [1.05, 0.05], [0.69, 0.05], [-0.12, 0.05]])}" fill="${c.shoeS}"/>`;
    const mudT = Array.from({ length: 9 }, (_, i) => bm.at(-0.08 + (1.12 * i) / 8, 0.11 - (i % 2) * 0.03)), mudB = [[1.04, 0.05], [0.69, 0.05], [-0.08, 0.05]].map(([s, h]) => bm.at(s, h));
    inB += `<path d="${smoothD(mudT, false, 0.5)} L${mudB.map((p) => `${n(p[0])},${n(p[1])}`).join(" L")} Z" fill="${c.mud}"/>` + `<path d="${pd([[-0.12, -0.06], [0.11, -0.06], [0.11, 0.07], [-0.12, 0.07]])}" fill="${c.shoeS}"/>`;
    if (k >= 300) for (const s of [0.04, 0.45, 0.6, 0.75, 0.88]) inB += ellipse(bm.at(s, 0.024), 0.009 * k, 0.009 * k, c.nail ?? "#9a94a6");
    low += clipG(smoothD(ft.outline, true, 0.3), inB, "mu");
    const si = S === "L" ? 0 : 7;
    if (k >= 70) for (let i = 0; i < 5; i++) { const t = (0.02 + 0.14 * hashN(i, 31 + si)) * k / sl, o = (hashN(i, 33 + si) - 0.5) * 0.16 * k, q = lerp2(an, kne, t), r = (0.012 + 0.012 * hashN(i, 35 + si)) * k; low += ellipse([q[0] + o * (kne[1] - an[1]) / -sl, q[1] + o * (kne[0] - an[0]) / sl], r, r * 0.8, c.mud); }
  }
  return { legs: "trousers", legFill: "dress", legShade: "dressS", boots: 0.5, ticks: false, sleeve: { fill: "dress", shade: "dressS" }, top, skirt: low, capsFar: "", capsMid: "", over };
}
// the boot profile: [s along heel -> ball -> toe (hh; the foot is 0.95), h above the sole]; points 2 and 3 are the arch notch
const BOOT = [[-0.03, 0], [0.11, 0], [0.125, 0.035], [0.3, 0.035], [0.37, 0], [0.9, 0], [0.95, 0.03], [0.95, 0.09], [0.925, 0.14], [0.87, 0.16], [0.78, 0.16], [0.6, 0.2], [0.42, 0.3], [0.06, 0.3], [-0.01, 0.2], [-0.03, 0.08]];
// bootMap(R.P, "L", k) -> { at(s, h) px, flat 0..1 (1 = seen from the side) }. The frame bends at the ball; a foot turned to the camera is smeared
// sideways by its hidden width (front view: a block 0.4 wide)
function bootMap(Pp, S, k) {
  const he = P2(Pp["heel" + S]), ba = P2(Pp["ball" + S]), to = P2(Pp["toe" + S]), an = P2(Pp["ankle" + S]), l1 = Math.hypot(ba[0] - he[0], ba[1] - he[1]), l2 = Math.hypot(to[0] - ba[0], to[1] - ba[1]), sb = 0.69;
  const flat = clamp((l1 + l2) / (0.95 * k)), hw = 0.2 * k * Math.sqrt(1 - flat * flat);
  const fr = (a, b, l) => { const A = l > 0.02 * k ? [(b[0] - a[0]) / l, (b[1] - a[1]) / l] : [1, 0]; let N = [A[1], -A[0]]; if ((an[0] - a[0]) * N[0] + (an[1] - a[1]) * N[1] < 0) N = [-N[0], -N[1]]; return { A, N }; }, f1 = fr(he, ba, l1), f2 = l2 > 0.02 * k ? fr(ba, to, l2) : f1;
  const at = (s, h) => { const o = clamp((s - 0.24) / 0.12, -1, 1), fm = s <= sb ? f1 : f2, u = s <= sb ? (s / sb) * l1 : ((s - sb) / (0.95 - sb)) * l2, b = s <= sb ? he : ba; return [b[0] + fm.A[0] * (u + o * hw) + fm.N[0] * h * k, b[1] + fm.A[1] * (u + o * hw) + fm.N[1] * h * k]; };
  return { at, flat };
}
// The Lusca (21 Dec 2026): pose.expr "held" (wide eyes, closed small mouth), "tender" (soft brow, small sad smile), "look" (calm eyes, e.look / e.up free) map to stock states + gs (read by exprFix / mouthSvg)
const NEW_GS = { held: { state: "fear" }, tender: { state: "calm" }, look: { state: "calm" } };
function pose(p0) {
  const ex = p0.expr, st = typeof ex === "string" ? ex : ex?.state, nm = NEW_GS[st];
  return nm ? { ...p0, expr: { ...nm, ...(typeof ex === "object" ? ex : {}), state: nm.state, gs: st } } : p0;
}
export default { prop, heads, slots, colours, palettes, faceCol, faceSpec, hair, face, outfit, pose };

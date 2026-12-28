// Proof sheets & automated gate harness for Nell (Task 1 & Fix 1: Nell alone + grey stand-ins where required).
// USAGE (run from repo root):
//   node tools/svg2d/lib/legend-gr-nell-proof.mjs [target sheet face beside swing] [outDir = out/legend-gr/nell]
// Generates:
//   out/legend-gr/nell/target.jpg  (target-nell-shot1 & target-nell-face beside our matching cuts at exact same size)
//   out/legend-gr/nell/sheet.jpg   (14 required views including lunge & kneelLean)
//   out/legend-gr/nell/face.jpg    (8 whole-head large face views >= 700 px skull height: tender, still, fear, dead x upright & sideways)
//   out/legend-gr/nell/beside.jpg  (3 views beside s1-nell.jpg crops + 1 beside izanami-mouth.jpg)
//   out/legend-gr/nell/swing.jpg   (12 pictures, 1.0 s: body stops and head swings out)
import { readFileSync } from "node:fs";
import * as GR from "./legend-gr-look.mjs";
import { nell, nellHead, nellRibbon, swing } from "./legend-gr-nell.mjs";
import { snap } from "../../../storyboards/series/legend/green-ribbon/tools/snap.mjs";

const REF_DIR = "storyboards/series/legend/green-ribbon/design/ref/";
const BAR_DIR = "storyboards/series/legend/green-ribbon/design/bar/";

// Atmospheric dark living-room backdrop with flickering blue-white TV glow (all colours strictly from GR.M / GR.E)
function darkTvRoom({ floorY = 1660, postX = null, tvRight = false } = {}) {
  const { M, E, uid, r1 } = GR;
  const gx = tvRight ? 1020 : 60;
  const g1 = uid("tvg"), g2 = uid("flr");
  let s = `<defs>`
    + `<radialGradient id="${g1}" gradientUnits="userSpaceOnUse" cx="${gx}" cy="${r1(floorY + 80)}" r="1180">`
    + `<stop offset="0" stop-color="${E.tv}" stop-opacity=".34"/><stop offset=".45" stop-color="${E.tvBlue}" stop-opacity=".14"/><stop offset="1" stop-color="${E.black}" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${g2}" gradientUnits="userSpaceOnUse" cx="${tvRight ? 960 : 90}" cy="${r1(floorY + 110)}" r="860">`
    + `<stop offset="0" stop-color="${E.tvL}" stop-opacity=".38"/><stop offset=".5" stop-color="${E.tv}" stop-opacity=".14"/><stop offset="1" stop-color="${E.black}" stop-opacity="0"/></radialGradient>`
    + `</defs>`;
  s += `<rect width="1080" height="1920" fill="${E.black}"/>`;
  s += `<rect width="1080" height="${r1(floorY)}" fill="${M.oxbloodD}" opacity=".78"/>`;
  let dia = "";
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 7; col++) {
      const cx = 70 + col * 155 + (row % 2) * 77, cy = 180 + row * 185;
      if (cy > floorY - 70) continue;
      dia += `M${cx} ${cy - 16}L${cx + 12} ${cy}L${cx} ${cy + 16}L${cx - 12} ${cy}Z`;
    }
  }
  s += `<path d="${dia}" fill="${M.oxPat}" opacity=".22"/>`;
  if (postX != null) {
    s += `<rect x="${r1(postX - 18)}" y="0" width="36" height="${r1(floorY)}" fill="${M.walnutD}" stroke="${E.ink}" stroke-width="3"/>`;
    s += `<line x1="${r1(postX - 14)}" y1="0" x2="${r1(postX - 14)}" y2="${r1(floorY)}" stroke="${E.rimTv}" stroke-width="2" opacity=".32"/>`;
  }
  s += `<rect x="0" y="${r1(floorY - 42)}" width="1080" height="42" fill="${M.walnutD}" stroke="${E.ink}" stroke-width="3"/>`;
  s += `<rect x="0" y="${r1(floorY)}" width="1080" height="${r1(1920 - floorY)}" fill="${M.carpetD}"/>`;
  s += `<rect width="1080" height="1920" fill="url(#${g1})" style="mix-blend-mode:screen"/>`;
  s += `<ellipse cx="${tvRight ? 890 : 180}" cy="${r1(floorY + 120)}" rx="760" ry="210" fill="url(#${g2})" style="mix-blend-mode:screen"/>`;
  return s;
}

// Moonlit kitchen backdrop with paned window directly behind Nell & ONE faint crying reflection in the dark pane (Shot 12, k3-kitchen-v2!)
function moonlitKitchenWindowBg({ floorY = 1690, reflSvg = "" } = {}) {
  const { M, E, uid, r1, poly, clip } = GR;
  const gMoon = uid("mn");
  let s = `<defs><radialGradient id="${gMoon}" gradientUnits="userSpaceOnUse" cx="620" cy="430" r="680">`
    + `<stop offset="0" stop-color="${E.rimMoon}" stop-opacity=".38"/><stop offset=".55" stop-color="${M.nightCloud}" stop-opacity=".22"/><stop offset="1" stop-color="${E.black}" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="1080" height="1920" fill="${E.black}"/>`;
  s += `<rect width="1080" height="${r1(floorY)}" fill="${M.kitchenCabD}" opacity=".92"/>`;

  // Window frame & cold silver-blue moonlit glass panes (x: 270..830, y: 210..990) right behind Nell's lifted head & open neck gap!
  s += `<rect x="252" y="192" width="596" height="816" fill="${M.walnutD}" stroke="${E.ink}" stroke-width="5"/>`;
  const paneD = poly([[276, 216], [824, 216], [824, 982], [276, 982]]);
  let paneIn = `<rect x="276" y="216" width="548" height="766" fill="${M.nightSky}"/>`
    + `<rect x="276" y="216" width="548" height="766" fill="url(#${gMoon})"/>`
    + `<circle cx="715" cy="315" r="46" fill="${E.rimMoon}" opacity=".22"/>`
    // Bare winter branches outside window (ZERO green!)
    + `<path d="M280 510Q420 430 560 320M455 405Q540 395 650 355M595 790Q700 680 820 620" fill="none" stroke="${E.black}" stroke-width="8" opacity=".55" stroke-linecap="round"/>`;
  // ONE faint crying reflection in the dark glass pane (DESIGN.md: "ONE faint reflection, right behind the window glass in front of her head, not two faces")
  if (reflSvg) paneIn += `<g opacity=".22">${reflSvg}</g>`;
  s += clip(paneD, paneIn) + `<path d="${paneD}" fill="none" stroke="${E.ink}" stroke-width="4"/>`;

  // Dark wooden window mullions (horizontal bar crosses at y = 595, visible right through the empty air gap between her lifted head & neck stump!)
  s += `<rect x="542" y="216" width="16" height="766" fill="${M.walnutD}" stroke="${E.ink}" stroke-width="3"/>`;
  s += `<rect x="276" y="468" width="548" height="15" fill="${M.walnutD}" stroke="${E.ink}" stroke-width="3"/>`;
  s += `<rect x="276" y="724" width="548" height="15" fill="${M.walnutD}" stroke="${E.ink}" stroke-width="3"/>`;
  s += `<line x1="276" y1="468" x2="824" y2="468" stroke="${E.rimMoon}" stroke-width="1.8" opacity=".38"/>`;
  s += `<line x1="276" y1="724" x2="824" y2="724" stroke="${E.rimMoon}" stroke-width="1.8" opacity=".38"/>`;
  s += `<rect x="236" y="982" width="628" height="32" fill="${M.walnut}" stroke="${E.ink}" stroke-width="4"/>`;

  // Lower kitchen counter & cabinets + dark door-crack edges left & right
  s += `<rect x="130" y="1065" width="820" height="${r1(floorY - 1065)}" fill="${M.kitchenCab}" stroke="${E.ink}" stroke-width="4"/>`;
  s += `<rect x="120" y="1045" width="840" height="26" fill="${M.linenS}" stroke="${E.ink}" stroke-width="3.5"/>`;
  s += `<rect x="0" y="${r1(floorY)}" width="1080" height="${r1(1920 - floorY)}" fill="${M.asphaltD}"/>`;
  s += `<path d="M260 ${r1(floorY)}L140 1920L760 1920L820 ${r1(floorY)}Z" fill="${E.rimMoon}" opacity=".10"/>`;
  s += `<rect x="0" y="0" width="96" height="1920" fill="${E.black}" opacity=".88"/>`;
  s += `<rect x="984" y="0" width="96" height="1920" fill="${E.black}" opacity=".88"/>`;
  return s;
}

// Woven rust-red, walnut, ochre & cream Persian rug mat in perspective (ZERO green anywhere!)
function wovenCarpetMat(x0, y0, w, h) {
  const { M, E, r1, poly, curve, hash } = GR;
  const sk = 58;
  const quad = (inset) => [
    [x0 + sk + inset, y0 + inset * 0.55],
    [x0 + w - sk - inset, y0 + inset * 0.55],
    [x0 + w - inset * 0.7, y0 + h - inset * 0.65],
    [x0 + inset * 0.7, y0 + h - inset * 0.65],
  ];
  let s = `<path d="${poly(quad(0))}" fill="${M.carpet}" stroke="${E.ink}" stroke-width="4"/>`;
  s += `<path d="${poly(quad(16))}" fill="none" stroke="${M.chairL}" stroke-width="8" opacity=".82"/>`;
  s += `<path d="${poly(quad(30))}" fill="${M.carpetD}" stroke="${M.linenS}" stroke-width="3" opacity=".85"/>`;
  s += `<path d="${poly(quad(46))}" fill="${M.carpet}" stroke="${M.chairL}" stroke-width="3" opacity=".88"/>`;

  let motifs = "", scrolls = "";
  const cols = 5, rows = 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u = (c + 0.5) / cols, v = (r + 0.5) / rows;
      const topX = GR.lerp(x0 + sk + 75, x0 + w - sk - 75, u);
      const botX = GR.lerp(x0 + 65, x0 + w - 65, u);
      const cx = GR.lerp(topX, botX, v), cy = GR.lerp(y0 + 55, y0 + h - 55, v);
      const rad = 22 + 5 * v;
      for (let p = 0; p < 6; p++) {
        const an = (p / 6) * Math.PI * 2;
        motifs += `<ellipse cx="${r1(cx + Math.cos(an) * rad * 0.72)}" cy="${r1(cy + Math.sin(an) * rad * 0.42)}" rx="${r1(rad * 0.45)}" ry="${r1(rad * 0.25)}" fill="${(c + r) % 2 ? M.linen : M.foodOrange}" opacity=".72"/>`;
      }
      motifs += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rad * 0.35)}" ry="${r1(rad * 0.20)}" fill="${M.chairL}" opacity=".85"/>`;
      if (c < cols - 1) {
        scrolls += curve([[cx + rad, cy], [cx + rad * 2.1, cy - 12 * (c % 2 ? 1 : -1)], [cx + rad * 3.2, cy]], false);
      }
    }
  }
  s += motifs + `<path d="${scrolls}" fill="none" stroke="${M.chairL}" stroke-width="3.2" opacity=".62" stroke-linecap="round"/>`;

  let fringe = "";
  const frontA = quad(0)[3], frontB = quad(0)[2];
  for (let i = 0; i <= 42; i++) {
    const u = i / 42, fx = GR.lerp(frontA[0], frontB[0], u), fy = frontA[1];
    const fl = 18 + 7 * hash(i * 3);
    fringe += `M${r1(fx)} ${r1(fy)}l${r1((u - 0.5) * 8 + (hash(i) - 0.5) * 4)} ${r1(fl)}`;
  }
  s += `<path d="${fringe}" stroke="${M.linen}" stroke-width="3.6" stroke-linecap="round" opacity=".82"/>`;
  return s;
}

function rainyRoadBg(floorY = 1660) {
  const { M, E, uid, r1, hash } = GR;
  const g = uid("hl");
  let s = `<defs><radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="220" cy="420" r="1360">`
    + `<stop offset="0" stop-color="${E.headlight}" stop-opacity=".44"/><stop offset=".45" stop-color="${M.asphaltL}" stop-opacity=".18"/><stop offset="1" stop-color="${E.black}" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="1080" height="1920" fill="${M.nightSky}"/>`;
  s += `<rect x="0" y="${r1(floorY - 240)}" width="1080" height="${r1(2160 - floorY)}" fill="${M.asphaltD}"/>`;
  // Two stark white headlight cones from the ditch behind upper-left (DESIGN.md: "the car has two headlights")
  s += `<path d="M180 390L310 1920L640 1920Z" fill="url(#${g})" style="mix-blend-mode:screen"/>`;
  s += `<path d="M275 375L520 1920L980 1920Z" fill="url(#${g})" style="mix-blend-mode:screen"/>`;
  let rip = "";
  for (let i = 0; i < 20; i++) {
    const rx = 110 + 840 * hash(i * 3), ry = floorY - 90 + 300 * hash(i * 5 + 1), w = 40 + 95 * hash(i * 7);
    rip += `M${r1(rx - w)} ${r1(ry)}h${r1(w * 2)}`;
  }
  s += `<path d="${rip}" stroke="${E.rimRoad}" stroke-width="2.2" opacity=".28" stroke-linecap="round"/>`;
  return s;
}

function rainOverlay(t = 1.0) {
  const { E, r1, hash } = GR;
  let d = "";
  for (let i = 0; i < 82; i++) {
    const x = ((hash(i * 3.7) * 1240 - (t * 140) % 200) + 1240) % 1240 - 80;
    const y = ((hash(i * 5.3) * 1980 + t * 900) % 1980) - 40;
    const len = 40 + 54 * hash(i * 7.1);
    d += `M${r1(x)} ${r1(y)}l${r1(-len * 0.14)} ${r1(len)}`;
  }
  return `<path d="${d}" stroke="${E.rain}" stroke-width="2.1" opacity=".38" stroke-linecap="round"/>`;
}

// ---- Simple neutral grey stand-in figures for Jack (strictly GR.M / GR.E palette mixes; emerald green ONLY on his tie!)
function greyPalette() {
  const { M, mix } = GR;
  return {
    base: mix(M.shirtS, M.asphaltL, 0.35),
    lit:  mix(M.shirt, M.linenL, 0.25),
    sh:   mix(M.suitL, M.asphaltL, 0.45),
    dark: M.suit,
    cloth: mix(M.shirt, M.shirtS, 0.32),
  };
}

function drawEmeraldTie(knotPt, tailPt, w = 22) {
  const { E, M, poly, blob, line, fill, lerp } = GR;
  const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const [kx, ky] = knotPt, [tx, ty] = tailPt;
  const dx = tx - kx, dy = ty - ky, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const blade = poly([
    [kx - nx * w * 0.38, ky - ny * w * 0.38],
    [kx + nx * w * 0.38, ky + ny * w * 0.38],
    [tx + nx * w * 0.68, ty + ny * w * 0.68],
    [tx + (dx / L) * w * 0.85, ty + (dy / L) * w * 0.85],
    [tx - nx * w * 0.68, ty - ny * w * 0.68],
  ]);
  const knot = poly([
    [kx - nx * w * 0.66 - (dx / L) * w * 0.35, ky - ny * w * 0.66 - (dy / L) * w * 0.35],
    [kx + nx * w * 0.66 - (dx / L) * w * 0.35, ky + ny * w * 0.66 - (dy / L) * w * 0.35],
    [kx + nx * w * 0.46 + (dx / L) * w * 0.50, ky + ny * w * 0.46 + (dy / L) * w * 0.50],
    [kx - nx * w * 0.46 + (dx / L) * w * 0.50, ky - ny * w * 0.46 + (dy / L) * w * 0.50],
  ]);
  return blob(blade, M.green, Math.max(2.2, w * 0.14))
    + fill(poly([knotPt, tailPt, [tx - nx * w * 0.68, ty - ny * w * 0.68]]), M.greenS, 0.72)
    + line(poly([l2(knotPt, [kx + nx * w * 0.34, ky + ny * w * 0.34], 0.8), [tx + nx * w * 0.52, ty + ny * w * 0.52]], false), M.greenL, Math.max(1.5, w * 0.14), 0.8)
    + blob(knot, M.green, Math.max(2.2, w * 0.14))
    + line(poly([[kx - nx * w * 0.44, ky - ny * w * 0.44], [kx + nx * w * 0.44, ky + ny * w * 0.44]], false), M.greenL, Math.max(1.4, w * 0.12), 0.75);
}

// 1) Grey Jack stand-in for target.jpg top tile (exact cut of target-nell-shot1.jpg inside [0, 0, 940, 1132])
function greyJackTargetCropStandIn(knotAt = [275, 1068]) {
  const { E, M, curve, poly, fill, blob } = GR;
  const G = greyPalette();
  let s = `<rect x="0" y="0" width="145" height="520" fill="${M.oxbloodD}" opacity=".75"/>`
    + `<rect x="118" y="0" width="26" height="520" fill="${M.walnutD}" stroke="${E.ink}" stroke-width="3"/>`
    + `<path d="M55 80L67 96L55 112L43 96ZM55 210L67 226L55 242L43 226Z" fill="${M.oxPat}" opacity=".32"/>`;
  const chairBack = curve([[-60, 320], [85, 330], [218, 395], [282, 510], [720, 980], [760, 1220], [-60, 1220]]);
  s += blob(chairBack, M.chairS, 5) + fill(chairBack, M.chair, 0.34);

  const neckD = poly([[-40, 965], [168, 915], [255, 1110], [-40, 1150]]);
  s += blob(neckD, G.sh, 4.5) + fill(poly([[120, 930], [172, 915], [248, 1095], [185, 1095]]), E.rimTv, 0.38);

  const headD = curve([[-80, 580], [25, 575], [115, 665], [170, 815], [216, 932], [138, 990], [-10, 1035], [-80, 1015]]);
  s += blob(headD, G.base, 5)
    + fill(curve([[85, 650], [170, 815], [216, 932], [180, 948], [135, 825], [75, 670]]), G.lit, 0.52)
    + fill(curve([[-80, 955], [138, 990], [216, 932], [155, 1020], [-80, 1055]]), G.dark, 0.62);
  s += blob(curve([[-80, 530], [12, 535], [70, 585], [22, 608], [-80, 608]]), G.dark, 4.5);
  s += `<path d="M-10 668Q42 658 92 676" fill="none" stroke="${E.ink}" stroke-width="10" stroke-linecap="round"/>`
    + `<path d="M78 676L142 776L112 792" fill="none" stroke="${E.ink}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M12 726Q52 720 88 712" fill="none" stroke="${E.ink}" stroke-width="4.5" stroke-linecap="round"/>`
    + `<path d="M35 864Q88 836 146 822" fill="none" stroke="${E.ink}" stroke-width="4.8" stroke-linecap="round"/>`;
  // Shirt shoulders & collar around knotAt
  s += blob(poly([[-80, 1095], [135, 1035], [knotAt[0], knotAt[1] - 10], [435, 1075], [510, 1185], [-80, 1185]]), G.cloth, 4.5);
  s += blob(poly([[128, 1028], [215, 995], [knotAt[0] - 8, knotAt[1] + 4], [175, 1085]]), G.lit, 3.8);
  return s;
}

// 2) Full-room grey Jack stand-in asleep in the armchair for sheet View 4 (Shot 1, k1-first-v2)
function greyJackArmchairFull(knotAt = [375, 1105]) {
  const { E, M, curve, poly, blob, fill } = GR;
  const G = greyPalette();
  let s = "";
  // Mustard-brown high-backed wing armchair at left facing right/TV
  const chairBack = curve([[65, 650], [185, 625], [305, 690], [345, 910], [555, 1185], [565, 1650], [85, 1650], [55, 1120]]);
  s += blob(chairBack, M.chairS, 5) + fill(curve([[85, 675], [195, 655], [285, 720], [315, 920], [140, 1140]]), M.chair, 0.55);
  // Grey stand-in legs & torso in chair
  s += blob(poly([[245, 1340], [515, 1325], [605, 1655], [475, 1660], [405, 1450], [225, 1455]]), G.dark, 4.5);
  s += blob(curve([[185, 1065], [320, 1035], [455, 1110], [485, 1355], [220, 1365]]), G.cloth, 4.5);
  // Sleeping head tilted back against chair wing
  s += blob(poly([[240, 965], [322, 950], [358, 1068], [262, 1078]]), G.sh, 4);
  s += blob(curve([[148, 820], [218, 795], [292, 838], [332, 925], [305, 985], [215, 995], [152, 932]]), G.base, 4.5);
  s += blob(curve([[140, 815], [198, 775], [262, 798], [222, 838], [162, 882]]), G.dark, 4);
  s += `<path d="M235 858Q264 852 286 862M248 916Q278 906 305 904" fill="none" stroke="${E.ink}" stroke-width="3.8" stroke-linecap="round"/>`;
  // Armchair near armrest
  s += blob(curve([[125, 1215], [455, 1195], [505, 1265], [485, 1655], [115, 1655]]), M.chair, 5)
    + fill(poly([[125, 1265], [490, 1265], [485, 1655], [115, 1655]]), M.chairS, 0.55);
  // Emerald tie from knotAt
  s += drawEmeraldTie(knotAt, [knotAt[0] + 68, knotAt[1] + 155], 22);
  return s;
}

// 3) Front-view grey Jack stand-in sitting in armchair for sheet View 7 (Shot 16 ear, k5-ear-v2 + DESIGN.md correction)
function greyJackFrontChairStandIn(knotAt = [465, 1285]) {
  const { E, M, curve, poly, blob, fill } = GR;
  const G = greyPalette();
  // Armchair wings behind Jack's shoulders
  let s = blob(curve([[115, 975], [245, 935], [785, 945], [905, 1005], [885, 1720], [135, 1720]]), M.chairS, 5)
    + fill(curve([[140, 1005], [260, 965], [765, 975], [875, 1030], [855, 1690], [160, 1690]]), M.chair, 0.36);
  // Grey stand-in white-grey shirt shoulders & chest
  s += blob(curve([[155, 1320], [295, 1240], [635, 1245], [785, 1335], [825, 1760], [125, 1760]]), G.cloth, 5)
    + fill(poly([[465, 1255], [790, 1335], [825, 1760], [465, 1760]]), G.sh, 0.28);
  // Neck & open collar flaps
  s += blob(poly([[385, 1095], [535, 1095], [548, 1270], [372, 1270]]), G.base, 4.5)
    + fill(poly([[455, 1095], [535, 1095], [548, 1270], [465, 1270]]), G.sh, 0.42);
  s += blob(poly([[352, 1215], [392, 1185], [452, 1275], [375, 1315]]), G.lit, 4)
    + blob(poly([[572, 1215], [532, 1185], [478, 1275], [552, 1315]]), G.lit, 4);
  // Jack's head tilted slightly back, eyes shut tight (left ear on screen RIGHT at [572, 995] right next to Nell's upside-down lips!)
  s += blob(curve([[318, 960], [296, 975], [298, 1035], [326, 1045]]), G.base, 3.8); // his right ear
  s += blob(curve([[556, 965], [582, 980], [580, 1040], [550, 1048]]), G.base, 3.8); // his left ear (where Nell's upside-down lips speak!)
  s += blob(curve([[322, 815], [442, 785], [554, 825], [564, 985], [525, 1098], [442, 1118], [356, 1092], [316, 980]]), G.base, 5)
    + fill(curve([[455, 805], [554, 825], [564, 985], [525, 1098], [465, 1112], [478, 965]]), G.sh, 0.36);
  // Dark grey hair wave & shut eyes
  s += blob(curve([[304, 885], [316, 775], [435, 738], [558, 780], [576, 895], [542, 845], [440, 815], [338, 848]]), G.dark, 4.5);
  s += `<path d="M352 912Q388 896 422 908M464 908Q498 896 534 912" fill="none" stroke="${E.ink}" stroke-width="6" stroke-linecap="round"/>`
    + `<path d="M358 938Q390 948 418 936M468 936Q498 948 528 938" fill="none" stroke="${E.ink}" stroke-width="3.8" stroke-linecap="round"/>`
    + `<path d="M442 915L436 992L456 998" fill="none" stroke="${E.ink}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M405 1046Q442 1034 482 1046" fill="none" stroke="${E.ink}" stroke-width="4.2" stroke-linecap="round"/>`;
  // Emerald tie down his chest
  s += drawEmeraldTie(knotAt, [knotAt[0] + 8, knotAt[1] + 345], 30);
  return s;
}

// 4) Kneeling grey Jack stand-in in front of headless Nell for sheet View 10 (Shot 21 hugFromBehind, k7-body!)
function greyJackKneelingHugStandIn() {
  const { E, curve, poly, blob, fill } = GR;
  const G = greyPalette();
  let s = "";
  // Kneeling trousers
  s += blob(curve([[265, 1365], [555, 1375], [595, 1735], [435, 1755], [385, 1565], [295, 1745], [175, 1725]]), G.dark, 4.8);
  // White-grey shirt torso & raised forearms on chest
  s += blob(curve([[265, 1025], [395, 985], [555, 1015], [615, 1175], [555, 1385], [275, 1375], [215, 1195]]), G.cloth, 4.8)
    + fill(poly([[445, 1005], [605, 1165], [555, 1385], [435, 1380]]), G.sh, 0.32);
  // Emerald tie down his chest
  s += drawEmeraldTie([442, 1048], [412, 1345], 24);
  // Jack's two raised forearms & fists near his chest (which Nell's arms wrap over his shoulders to press down!)
  s += blob(curve([[225, 1215], [285, 1125], [392, 1115], [405, 1175], [295, 1285]]), G.lit, 4.2)
    + blob(curve([[605, 1245], [555, 1155], [472, 1135], [458, 1195], [548, 1310]]), G.lit, 4.2);
  // Neck & tilted-back startled grey head
  s += blob(poly([[398, 925], [488, 935], [482, 1035], [392, 1025]]), G.base, 4.2);
  s += blob(curve([[358, 745], [448, 725], [528, 765], [534, 895], [492, 958], [412, 952], [356, 878]]), G.base, 4.8);
  s += blob(curve([[342, 825], [352, 720], [446, 692], [532, 738], [512, 782], [438, 758], [374, 795]]), G.dark, 4.5);
  s += `<path d="M388 798Q415 785 438 796M464 798Q490 788 512 802" fill="none" stroke="${E.ink}" stroke-width="4.5" stroke-linecap="round"/>`
    + `<ellipse cx="448" cy="888" rx="26" ry="22" fill="${G.dark}" stroke="${E.ink}" stroke-width="3.8"/>`;
  return s;
}

// 5) Grey Jack stand-in in dark wedding suit resting against Nell's knee in the rain for sheet View 12 (Shot 25, k8-road-v2!)
function greyJackRoadWeddingStandIn(collarKnot = [355, 1155]) {
  const { E, curve, poly, blob, fill } = GR;
  const G = greyPalette();
  let s = "";
  // Soaked dark wedding suit shoulders & torso lying back at lower-left
  s += blob(curve([[45, 1215], [195, 1135], [395, 1155], [465, 1345], [435, 1655], [35, 1655]]), G.dark, 5)
    + fill(poly([[195, 1145], [385, 1165], [345, 1465], [225, 1465]]), G.lit, 0.82); // white dress shirt front
  // Neck & closed-eye head resting back
  s += blob(poly([[215, 1045], [312, 1045], [348, 1162], [238, 1168]]), G.base, 4.2);
  s += blob(curve([[125, 895], [208, 855], [302, 882], [346, 975], [322, 1055], [222, 1068], [142, 998]]), G.base, 4.8);
  s += blob(curve([[108, 975], [118, 862], [212, 825], [292, 858], [248, 895], [176, 908], [145, 985]]), G.dark, 4.5);
  s += `<path d="M215 918Q245 910 272 922M248 918L292 965L272 976M245 1005Q276 996 304 998" fill="none" stroke="${E.ink}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Long torn piece of emerald bouquet ribbon being tied like a tie around his collar!
  s += drawEmeraldTie(collarKnot, [collarKnot[0] + 24, collarKnot[1] + 245], 24);
  return s;
}

const TV_LIGHT = { from: [60, 1740], col: GR.E.rimTv, a: 0.92 };

function floorShadow(x, y, rx = 175, ry = 38) {
  return `<ellipse cx="${GR.r1(x + 36)}" cy="${GR.r1(y + 6)}" rx="${GR.r1(rx)}" ry="${GR.r1(ry)}" fill="${GR.E.black}" opacity=".62"/>`;
}

// Single view builder (14 views: 0..13, so purecheck / armcheck / handcheck / headcheck / legcheck evaluate ONE view per second!)
export function sheetView(idx) {
  switch (idx) {
    case 0: { // 1. head on, front, tender
      GR.resetIds(); GR.mood("tv");
      const n = nell({ x: 540, y: 1690, k: 234, yaw: 0, pose: "stand", head: { mode: "on", face: "tender", look: [480, 760] }, light: TV_LIGHT, t: 0.4 });
      return { label: "1. on · front · tender", svg: GR.defs() + darkTvRoom({ floorY: 1690 }) + floorShadow(540, 1690) + n.svg + GR.vignette() };
    }
    case 1: { // 2. side
      GR.resetIds(); GR.mood("tv");
      const n = nell({ x: 540, y: 1690, k: 234, yaw: -78, pose: "stand", head: { mode: "on", face: "tender", look: [160, 760] }, light: TV_LIGHT, t: 0.4 });
      return { label: "2. on · side", svg: GR.defs() + darkTvRoom({ floorY: 1690 }) + floorShadow(540, 1690) + n.svg + GR.vignette() };
    }
    case 2: { // 3. back (continuous combed S-waves from crown to curling tips, zero cap!)
      GR.resetIds(); GR.mood("tv");
      const n = nell({ x: 540, y: 1690, k: 234, yaw: 180, pose: "stand", head: { mode: "on", face: "still" }, light: TV_LIGHT, t: 0.4 });
      return { label: "3. on · back", svg: GR.defs() + darkTvRoom({ floorY: 1690 }) + floorShadow(540, 1690) + n.svg + GR.vignette() };
    }
    case 3: { // 4. Shot 1 pose (FIX-1-NELL #5: exact k1-first-v2 leaning from right over grey Jack stand-in, wide collar, bow + long flat band behind hair, big -35 deg head left of chest, soft bent elbows reaching UNDER her face to his knot!)
      GR.resetIds(); GR.mood("tv");
      const shot1Light = { from: [990, 1720], col: GR.E.rimTv, a: 0.92 };
      const tieKnot = [355, 1245];
      const n = nell({
        x: 755, y: 1660, k: 252, yaw: -24, pose: "kneelPull", bend: 34, lean: -14,
        handR: { at: [318, 1235], pose: "pull", layer: "back" },
        handL: { at: [405, 1252], pose: "pull", layer: "hands" },
        head: {
          mode: "side", side: -1, out: 0.88, drop: 0.68,
          roll: -35, yaw: -4, face: "tender", look: [460, 990], partSide: -1,
        },
        ribbon: { fray: 0.12 }, light: shot1Light, t: 0.6,
      });
      const jackSvg = greyJackArmchairFull(tieKnot);
      return {
        label: "4. side · kneelPull (shot 1, k1-v2)",
        svg: GR.defs() + darkTvRoom({ floorY: 1660, tvRight: true }) + floorShadow(740, 1660, 235, 44) + jackSvg + n.back + n.front + n.head + n.hands + GR.vignette(),
      };
    }
    case 4: { // 5. head in front of the chest (upside-down combed mass, zero center hole!)
      GR.resetIds(); GR.mood("tv");
      const n = nell({
        x: 540, y: 1690, k: 232, yaw: 4, pose: "walk", step: 0.12,
        handL: { at: [735, 1175], pose: "open" },
        handR: { at: [345, 1175], pose: "open" },
        head: { mode: "chest", drop: 1.70, face: "still", look: [520, 880] },
        ribbon: { fray: 0.25 }, light: TV_LIGHT, t: 0.8,
      });
      return { label: "5. chest · upside down", svg: GR.defs() + darkTvRoom({ floorY: 1690 }) + floorShadow(540, 1690) + n.svg + GR.vignette() };
    }
    case 5: { // 6. head down her back, walking, from behind and from the front
      GR.resetIds(); GR.mood("tv");
      const bg = darkTvRoom({ floorY: 1670 });
      const nBack = nell({
        owner: "nellBack", x: 290, y: 1670, k: 186, yaw: 180, pose: "walk", step: 0.18,
        handL: { at: [145, 1250], pose: "open" },
        handR: { at: [435, 1250], pose: "open" },
        head: { mode: "backDown", side: 1, drop: 1.72, face: "still", look: [290, 920] },
        ribbon: { fray: 0.35 }, light: TV_LIGHT, t: 1.0,
      });
      const nFront = nell({
        owner: "nellFront", x: 785, y: 1670, k: 186, yaw: 4, pose: "walk", step: 0.68,
        handL: { at: [930, 1250], pose: "open" },
        handR: { at: [640, 1250], pose: "open" },
        head: { mode: "backDown", side: 1, drop: 1.74, face: "tender", look: [720, 920] },
        ribbon: { fray: 0.35 }, light: TV_LIGHT, t: 1.0,
      });
      return {
        label: "6. backDown · walk (behind & front)",
        svg: GR.defs() + bg + floorShadow(290, 1670, 130, 30) + floorShadow(785, 1670, 130, 30) + nBack.svg + nFront.svg + GR.vignette(),
      };
    }
    case 6: { // 7. EAR (FIX-1-NELL #9 + DESIGN.md correction: seen from front over grey Jack, wide collar from above, waist & skirt continue behind chair, thin dark cut edge at chin end, lips AT his ear, BOTH long arms curving outside both heads to his knot with BOTH hands visible!)
      GR.resetIds(); GR.mood("tv");
      const earLight = { from: [920, 1740], col: GR.E.rimTv, a: 0.92 };
      const knotAt = [465, 1285];
      const n = nell({
        x: 545, y: 1735, k: 345, yaw: 0, pose: "bend", bend: 84,
        collarAt: [555, 555],
        handR: { at: [388, 1272], pose: "pull", dir: 32, layer: "hands" },
        handL: { at: [542, 1278], pose: "pull", dir: 152, layer: "hands" },
        head: {
          mode: "ear", x: 668, y: 955,
          roll: 154, yaw: -8, face: "tender", talk: 0.14, look: [445, 965],
        },
        ribbon: { fray: 0.42 }, light: earLight, t: 1.2,
      });
      const jackFront = greyJackFrontChairStandIn(knotAt);
      return {
        label: "7. ear · front over Jack (shot 16)",
        svg: GR.defs() + darkTvRoom({ floorY: 1735, tvRight: true }) + n.back + jackFront + n.front + n.head + n.hands + GR.vignette(),
      };
    }
    case 7: { // 8. HELD (FIX-1-NELL #8: hair ends at jaw, 1 full hand's width of empty air showing the moonlit window & mullions, then neck stump with black opening + ONE faint reflection!)
      GR.resetIds(); GR.mood("kitchen");
      const moonLight = { from: [740, 360], col: GR.E.rimMoon, a: 0.92 };
      const refl = nellHead({
        x: 685, y: 585, k: 185, yaw: -8, roll: 2,
        face: "cry", look: [540, 610], halfShadow: 0.55,
        light: moonLight, t: 1.4,
      });
      const n = nell({
        x: 540, y: 1690, k: 228, yaw: 180, pose: "stand",
        head: { mode: "held", face: "cry" },
        ribbon: { fray: 0.28 }, light: moonLight, t: 1.4,
      });
      return {
        label: "8. held above neck · window gap (shot 12)",
        svg: GR.defs() + moonlitKitchenWindowBg({ floorY: 1690, reflSvg: refl.svg }) + floorShadow(540, 1690) + n.svg + GR.vignette(),
      };
    }
    case 8: { // 9. headless, standing
      GR.resetIds(); GR.mood("tv");
      const n = nell({
        x: 540, y: 1690, k: 234, yaw: 8, pose: "stand",
        head: { mode: "off" }, ribbon: false, light: TV_LIGHT, t: 1.6,
      });
      return { label: "9. off · headless standing", svg: GR.defs() + darkTvRoom({ floorY: 1690 }) + floorShadow(540, 1690) + n.svg + GR.vignette() };
    }
    case 9: { // 10. HUG FROM BEHIND (FIX-1-NELL #10: arms close snugly round grey kneeling Jack stand-in in front of her as in k7-body!)
      GR.resetIds(); GR.mood("tv");
      const hugLight = { from: [960, 1680], col: GR.E.rimTv, a: 0.92 };
      const n = nell({
        x: 585, y: 1705, k: 244, yaw: -16, pose: "hugFromBehind", bend: 20, lean: -8,
        handR: { at: [368, 1125], pose: "grip", dir: 58, layer: "hands" },
        handL: { at: [492, 1168], pose: "grip", dir: 132, layer: "hands" },
        head: { mode: "off" }, ribbon: false, light: hugLight, t: 1.8,
      });
      return {
        label: "10. off · hugFromBehind (shot 21)",
        svg: GR.defs() + darkTvRoom({ floorY: 1705, tvRight: true }) + floorShadow(520, 1715, 250, 48) + n.back + n.front + greyJackKneelingHugStandIn() + n.hands + GR.vignette(),
      };
    }
    case 10: { // 11. head on the carpet with hair over it, and with the hair moved aside
      GR.resetIds(); GR.mood("tv");
      const bg = darkTvRoom({ floorY: 880 });
      const rugTop = wovenCarpetMat(55, 575, 970, 295);
      const rugBot = wovenCarpetMat(55, 1485, 970, 295);
      const topShroud = nell({
        owner: "nellFloorA", x: 445, y: 555, k: 345, floorY: 705,
        head: { mode: "floor", hairOver: 0.96, face: "still", look: [320, 180] },
        ribbon: { fray: 0.55 }, light: { from: [60, 820], col: GR.E.rimTv, a: 0.92 }, t: 2.0,
      });
      const botOpen = nell({
        owner: "nellFloorB", x: 445, y: 1465, k: 345, floorY: 1615,
        head: { mode: "floor", hairOver: 0.18, face: "fear", talk: 0.10, look: [320, 980] },
        ribbon: { fray: 0.55 }, light: { from: [60, 1730], col: GR.E.rimTv, a: 0.95 }, t: 2.2,
      });
      const divider = `<rect x="0" y="960" width="1080" height="960" fill="${GR.E.black}"/><rect x="0" y="960" width="1080" height="620" fill="${GR.M.oxbloodD}" opacity=".75"/><line x1="40" y1="960" x2="1040" y2="960" stroke="${GR.M.walnut}" stroke-width="4" opacity=".6"/>`;
      return {
        label: "11. floor · hair over & moved aside",
        svg: GR.defs() + bg + rugTop + topShroud.svg + divider + `<rect x="0" y="1580" width="1080" height="340" fill="${GR.M.carpetD}"/>` + rugBot + botOpen.svg + GR.vignette(),
      };
    }
    case 11: { // 12. WEDDING (FIX-1-NELL #12 & k8-road-v2: warm white satin vs cold pale-rose skin, long tight sleeves to wrist, real tulle veil with torn wet edge, wet clinging folds!)
      GR.resetIds(); GR.mood("road");
      const roadLight = { from: [210, 420], col: GR.E.rimRoad, a: 0.95 };
      const collarKnot = [355, 1155];
      const n = nell({
        x: 685, y: 1655, k: 242, yaw: -28, pose: "kneelPull", wear: "wedding", bend: 26, lean: -10,
        handR: { at: [345, 1125], pose: "pull", layer: "back" },
        handL: { at: [392, 1172], pose: "pull", layer: "hands" },
        head: { mode: "side", side: -1, out: 0.36, drop: 0.16, roll: -32, yaw: -10, face: "cry", look: [270, 960] },
        ribbon: false, light: roadLight, t: 2.5,
      });
      // Torn short emerald scrap resting on her soaked warm-white satin lap (k8-road-v2!)
      const lapScrap = nellRibbon({ from: [555, 1345], to: [655, 1315], k: 210, fray: 0.72, slack: 0.16 });
      const jackRoad = greyJackRoadWeddingStandIn(collarKnot);
      return {
        label: "12. wedding · kneel in rain (shot 25)",
        svg: GR.defs() + rainyRoadBg(1655) + floorShadow(645, 1655, 310, 52) + jackRoad + n.back + n.front + lapScrap + n.head + n.hands + rainOverlay(2.5) + GR.vignette(),
      };
    }
    case 12: { // 13. LUNGE (Shot 8A: lunging straight over the tipped dinner table at us, hands first, foreshortened body & pleated skirt behind, upside-down head swinging between her arms!)
      GR.resetIds(); GR.mood("dinner", "tv", 0.35);
      const lungeLight = { from: [460, 220], col: GR.E.rimWarm, a: 0.90 };
      const roomTip = 10;
      const n = nell({
        x: 525, y: 820, k: 278, yaw: -6, pose: "lunge",
        handR: { at: [325, 1265], pose: "pull", layer: "hands" },
        handL: { at: [715, 1285], pose: "pull", layer: "hands" },
        head: { mode: "chest", drop: 0.98, roll: 174, face: "fear", talk: 0.18, look: [520, 1340] },
        ribbon: { fray: 0.32 }, roomTip, light: lungeLight, t: 2.8,
      });
      // Tipped dinner table edge & white linen tablecloth + sliding brown/orange untouched plate (ZERO green food!)
      const tableSvg = `<g transform="rotate(${roomTip} 540 1350)">`
        + `<polygon points="-140,1180 1220,1180 1280,1980 -200,1980" fill="${GR.M.walnutD}" stroke="${GR.E.ink}" stroke-width="4"/>`
        + `<polygon points="-110,1150 1190,1150 1260,1520 -180,1560" fill="${GR.M.linen}" stroke="${GR.E.ink}" stroke-width="4.5"/>`
        + `<polygon points="-110,1265 1190,1255 1260,1520 -180,1560" fill="${GR.M.linenS}" opacity=".45"/>`
        + `<ellipse cx="235" cy="1345" rx="115" ry="44" fill="${GR.M.plate}" stroke="${GR.E.ink}" stroke-width="4"/>`
        + `<ellipse cx="242" cy="1342" rx="46" ry="20" fill="${GR.M.foodBrown}"/>`
        + `<ellipse cx="196" cy="1352" rx="28" ry="14" fill="${GR.M.foodOrange}"/>`
        + `</g>`;
      return {
        label: "13. lunge · over table (shot 8)",
        svg: GR.defs() + darkTvRoom({ floorY: 1620 }) + tableSvg + n.back + n.front + n.head + n.hands + GR.vignette(),
      };
    }
    default: { // 14. KNEELLEAN (Shot 28C & FIX-1-NELL #13: headless body leans toward cut ribbon out of reach; constant arm length NEVER stretches, reports n.miss!)
      GR.resetIds(); GR.mood("tv");
      const rug = wovenCarpetMat(45, 1525, 990, 315);
      const chairCorner = GR.blob(GR.curve([[-40, 880], [215, 895], [255, 1630], [-40, 1630]]), GR.M.chairS, 5);
      const ribbonTarget = [945, 1655]; // deliberately ~115 px out of reach even after full upper-body lean!
      const n = nell({
        x: 335, y: 1645, k: 232, yaw: 44, pose: "kneelLean", lean: 20,
        handR: { at: [255, 1565], pose: "limp", layer: "back" },
        handL: { at: ribbonTarget, pose: "open", layer: "hands" },
        head: { mode: "off" }, ribbon: false,
        light: { from: [980, 1720], col: GR.E.rimTv, a: 0.92 }, t: 3.1,
      });
      const cutRibbonOnCarpet = nellRibbon({ from: [915, 1658], to: [1035, 1682], k: 232, fray: 0.65, slack: 0.22 });
      const missPx = Math.round(n.miss?.px ?? 0);
      return {
        label: `14. kneelLean · constant arm (miss ${missPx}px)`,
        svg: GR.defs() + darkTvRoom({ floorY: 1580, tvRight: true }) + rug + chairCorner + floorShadow(355, 1648, 220, 42) + cutRibbonOnCarpet + n.svg + GR.vignette(),
      };
    }
  }
}

export function sheetViews() {
  return Array.from({ length: 14 }, (_, i) => sheetView(i));
}

// ---- face.jpg: WHOLE heads in every face picture (100% of crown, side waves & curling tips inside every frame, skull >= 700 px high in output JPG!)
export function faceViews() {
  const faces = ["tender", "still", "fear", "dead"];
  const list = [];

  for (const f of faces) {
    GR.resetIds(); GR.mood("tv");
    const n = nell({
      x: 540, y: 3860, k: 595, yaw: 3, pose: "stand",
      collarAt: [540, 910],
      head: {
        mode: "on",
        roll: f === "tender" ? -4 : 0,
        face: f,
        talk: f === "fear" ? 0.16 : 0,
        look: [440, 520],
        halfShadow: 0.50,
      },
      ribbon: { fray: 0.22, bowSide: 0.08 },
      light: { from: [40, 1180], col: GR.E.rimTv, a: 0.92 }, t: 0.5,
    });
    list.push({
      label: `upright · ${f}`,
      svg: GR.defs() + `<rect width="1080" height="1920" fill="${GR.E.black}"/><rect width="1080" height="1420" fill="${GR.M.oxbloodD}" opacity=".62"/>` + n.svg,
    });
  }

  for (const f of faces) {
    GR.resetIds(); GR.mood("tv");
    const hd = nellHead({
      x: 530, y: 495, k: 595, yaw: -5, roll: 74,
      face: f, talk: f === "fear" ? 0.16 : 0, look: [260, 560],
      halfShadow: 0.50, showCutUnder: true,
      light: { from: [40, 1180], col: GR.E.rimTv, a: 0.92 }, t: 0.5,
    });
    const jb = hd.at.jawBase;
    const rib = nellRibbon({ from: [1010, 45], to: jb, k: 595, fray: 0.24, turnSide: 1 });
    list.push({
      label: `hanging sideways · ${f}`,
      svg: GR.defs() + `<rect width="1080" height="1920" fill="${GR.E.black}"/><rect width="1080" height="1420" fill="${GR.M.oxbloodD}" opacity=".62"/>` + rib + hd.svg,
    });
  }
  return list;
}

// ---- target.jpg: top = target-nell-shot1.jpg beside our kneelPull (with grey Jack stand-in) in same cut & size;
//                  bottom = target-nell-face.jpg beside our upright tender face at exact same size.
function refTile(fullPath, imgW, imgH, cropBox, label) {
  const b64 = readFileSync(fullPath).toString("base64");
  const [cx, cy, cw, ch] = cropBox;
  const cid = GR.uid("rc");
  return {
    label,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="${GR.E.black}"/>`
      + `<svg x="0" y="0" width="1080" height="1350" viewBox="${cx} ${cy} ${cw} ${ch}" preserveAspectRatio="xMidYMid meet">`
      + `<defs><clipPath id="${cid}"><rect x="${cx}" y="${cy}" width="${cw}" height="${ch}"/></clipPath></defs>`
      + `<image clip-path="url(#${cid})" href="data:image/jpeg;base64,${b64}" width="${imgW}" height="${imgH}"/></svg></svg>`,
  };
}

function ourCropTile(svgInner, cropBox, label) {
  const [cx, cy, cw, ch] = cropBox;
  return {
    label,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="${GR.E.black}"/>`
      + `<svg x="0" y="0" width="1080" height="1350" viewBox="${cx} ${cy} ${cw} ${ch}" preserveAspectRatio="xMidYMid meet">${svgInner}</svg></svg>`,
  };
}

export function targetViews() {
  const tShot1 = REF_DIR + "target-nell-shot1.jpg"; // 583 x 702
  const tFace  = REF_DIR + "target-nell-face.jpg";  // 384 x 481

  // 1. Shot 1 crop (exact cut & scale of target-nell-shot1.jpg: 583:702 -> 940 x 1132 box!)
  // In target-nell-shot1.jpg: her torso leans ~24 deg left from upper-right, wide scooped collar & V-loop bow below clean black neck opening,
  // right arm drops smoothly behind her hair, left arm puffed sleeve + rolled elbow cuff at right edge with bare pale-rose forearm sweeping down-left!
  GR.resetIds(); GR.mood("tv");
  const shot1Light = { from: [980, 1360], col: GR.E.rimTv, a: 0.92 };
  const knotAt = [275, 1325];
  const n1 = nell({
    owner: "nellTarget1",
    x: 785, y: 2020, k: 520, yaw: -8, pose: "kneelPull", bend: 16, lean: -10,
    collarAt: [625, 115],
    handR: { at: [135, 1315], pose: "pull", layer: "back" },
    handL: { at: [375, 1345], pose: "pull", layer: "hands" },
    head: {
      mode: "side",
      x: 348, y: 694,
      roll: -35, yaw: -3,
      face: "tender",
      look: [375, 675],
      halfShadow: 0.50,
      partSide: -1,
    },
    ribbon: { fray: 0.10 },
    light: shot1Light,
    t: 0.2,
  });
  const shot1Tie = drawEmeraldTie(knotAt, [405, 1315], 34);
  const shot1Svg = GR.defs() + `<rect x="-200" y="-200" width="1600" height="2200" fill="${GR.E.black}"/>`
    + greyJackTargetCropStandIn(knotAt) + n1.back + n1.front + shot1Tie + n1.head + n1.hands;

  // 2. Portrait face crop (exact cut & head scale of target-nell-face.jpg: 384:481 -> [55, 125, 940, 1177])
  GR.resetIds(); GR.mood("tv");
  const n2 = nell({
    owner: "nellTargetFace",
    x: 525, y: 3980, k: 615, yaw: 4, pose: "stand",
    collarAt: [525, 930],
    head: {
      mode: "on",
      roll: -7, yaw: 3,
      face: "tender",
      look: [565, 515],
      halfShadow: 0.46,
      partSide: 1,
    },
    ribbon: { fray: 0.06, bowSide: 0.06 },
    light: { from: [820, 480], col: GR.E.rimTv, a: 0.45 },
    t: 0.2,
  });
  const faceSvg = GR.defs() + `<rect x="-200" y="-200" width="1600" height="2400" fill="${GR.E.black}"/>` + n2.svg;

  return [
    refTile(tShot1, 583, 702, [0, 0, 583, 702], "target: target-nell-shot1.jpg"),
    ourCropTile(shot1Svg, [0, 0, 940, 1132], "ours: kneelPull (shot 1 cut)"),
    refTile(tFace, 384, 481, [0, 0, 384, 481], "target: target-nell-face.jpg"),
    ourCropTile(faceSvg, [55, 125, 940, 1177], "ours: tender face (same size)"),
  ];
}

// ---- beside.jpg: best 3 views beside matching cuts from design/ref/s1-nell.jpg (1536x1024), + design/bar/izanami-mouth.jpg (1080x1920)
export function besideViews() {
  const s1 = REF_DIR + "s1-nell.jpg";       // 1536 x 1024
  const iz = BAR_DIR + "izanami-mouth.jpg"; // 1080 x 1920

  GR.resetIds(); GR.mood("tv");
  const bustOurs = nell({
    x: 540, y: 3740, k: 560, yaw: 6, pose: "stand",
    head: { mode: "on", roll: -5, face: "tender", look: [480, 620], halfShadow: 0.50 },
    ribbon: { fray: 0.18, bowSide: 0.08 },
    light: { from: [80, 1100], col: GR.E.rimTv, a: 0.92 }, t: 0.4,
  });

  GR.resetIds(); GR.mood("tv");
  const upHead = nellHead({
    x: 540, y: 455, k: 455, yaw: 0, roll: 180,
    face: "still", talk: 0.12, look: [540, 680], halfShadow: 0.50, showCutUnder: true,
    light: { from: [120, 1100], col: GR.E.rimTv, a: 0.92 }, t: 0.6,
  });
  const topStrip = nellRibbon({ from: [540, 0], to: upHead.at.jawBase, k: 455, fray: 0.24, bow: true, bowRot: 180 });

  GR.resetIds(); GR.mood("tv");
  const rug = wovenCarpetMat(30, 740, 1020, 390);
  const floorOurs = nell({
    x: 430, y: 695, k: 420, floorY: 875,
    head: { mode: "floor", hairOver: 0.22, face: "still", look: [300, 320], halfShadow: 0.50 },
    ribbon: { fray: 0.35 },
    light: { from: [60, 980], col: GR.E.rimTv, a: 0.92 }, t: 0.8,
  });

  GR.resetIds(); GR.mood("tv");
  const barMatchOurs = nell({
    x: 540, y: 4740, k: 760, yaw: -3, pose: "stand",
    head: { mode: "on", face: "fear", talk: 0.18, look: [460, 740], halfShadow: 0.60 },
    ribbon: { fray: 0.45 },
    light: { from: [60, 1300], col: GR.E.rimTv, a: 0.96 }, t: 1.0,
  });

  const bg = `<rect width="1080" height="1920" fill="${GR.E.black}"/>`;
  return [
    refTile(s1, 1536, 1024, [0, 0, 430, 520], "ref: s1-nell (bust)"),
    ourCropTile(GR.defs() + bg + bustOurs.svg, [0, 120, 1080, 1305], "ours: bust (head on, tender)"),

    refTile(s1, 1536, 1024, [870, 0, 365, 575], "ref: s1-nell (upside down)"),
    ourCropTile(GR.defs() + bg + topStrip + upHead.svg, [20, 0, 1040, 1440], "ours: upside down on ribbon"),

    refTile(s1, 1536, 1024, [775, 598, 755, 420], "ref: s1-nell (carpet)"),
    ourCropTile(GR.defs() + bg + rug + floorOurs.svg, [0, 310, 1080, 920], "ours: head on carpet"),

    refTile(iz, 1080, 1920, [40, 220, 1000, 1250], "bar: izanami-mouth"),
    ourCropTile(GR.defs() + darkTvRoom({ floorY: 1750 }) + barMatchOurs.svg, [40, 60, 1000, 1250], "ours: Nell at izanami size"),
  ];
}

// ---- swing.jpg: 12 pictures, 1.0 second, the body stops and the head swings out
export function swingFrame(t) {
  const stopT = 0.16, speed = 485;
  const track = (tau) => {
    if (tau >= stopT) return { x: 520, y: 1680, yaw: 64 };
    const dt = stopT - tau;
    const d = dt < 0.14 ? 0.5 * (speed / 0.14) * dt * dt : speed * (dt - 0.07);
    return { x: 520 - d, y: 1680, yaw: 64 };
  };

  GR.resetIds(); GR.mood("tv");
  const now = track(t);
  const sw = swing(track, t, { k: 228, cord: 1.48, hz: 1.52, damp: 0.17 });
  const walking = t < stopT;
  const n = nell({
    x: now.x, y: now.y, k: 228, yaw: now.yaw,
    pose: walking ? "walk" : "stand",
    ...(walking ? { step: 0.35 + t * 1.4 } : {}),
    head: {
      mode: "chest",
      drop: 1.48,
      face: "still",
      look: [880, 820],
      swing: sw,
    },
    ribbon: { fray: 0.3 },
    light: TV_LIGHT,
    t,
  });

  return {
    label: `t=${t.toFixed(2)}s ${walking ? "walk" : "STOP"} swing=${sw.dx >= 0 ? "+" : ""}${Math.round(sw.dx)}px`,
    svg: GR.defs() + darkTvRoom({ floorY: 1680, postX: 520 }) + floorShadow(now.x, 1680) + n.svg + GR.vignette(),
  };
}

export function swingViews() {
  return Array.from({ length: 12 }, (_, i) => swingFrame(i / 11));
}

// ---- Board-compatible exports for purecheck / armcheck / handcheck / headcheck / legcheck (14 views + 1 s swing = 15 s)
export const W = 1080, H = 1920, FPS = 30, DUR = 15;
export const TIMELINE = [
  ...Array.from({ length: 14 }, (_, i) => ({ id: `V${i + 1}`, at: i, end: i + 1 })),
  { id: "SWING", at: 14, end: 15 },
];
export const CUTS = TIMELINE.map((s) => s.at);
export function draw(t) {
  if (t >= 14) return swingFrame(GR.clamp(t - 14, 0, 1)).svg;
  const idx = Math.min(13, Math.max(0, Math.floor(t)));
  return sheetView(idx).svg;
}

const JOBS = {
  target: async (d) => snap(targetViews(), d + "target.jpg", { w: 620, cols: 2, crop: [0, 0, 1080, 1350] }),
  sheet:  async (d) => snap(sheetViews(), d + "sheet.jpg", { w: 360, cols: 4 }),
  face:   async (d) => snap(faceViews(), d + "face.jpg", { w: 1280, cols: 4, crop: [0, 0, 1080, 1420] }),
  beside: async (d) => snap(besideViews(), d + "beside.jpg", { w: 460, cols: 4, crop: [0, 0, 1080, 1350] }),
  swing:  async (d) => snap(swingViews(), d + "swing.jpg", { w: 280, cols: 6, crop: [80, 260, 920, 1520] }),
};

if (process.argv[1]?.replace(/\\/g, "/").endsWith("legend-gr-nell-proof.mjs")) {
  const args = process.argv.slice(2);
  const outDir = (args.find((q) => q.includes("/") || q.includes("\\")) ?? "out/legend-gr/nell/").replace(/[\\/]?$/, "/");
  const jobs = args.filter((q) => !q.includes("/") && !q.includes("\\"));
  for (const j of jobs.length ? jobs : Object.keys(JOBS)) {
    if (!JOBS[j]) throw new Error(`unknown proof job "${j}" (have ${Object.keys(JOBS).join(", ")})`);
    await JOBS[j](outDir);
    console.log(`rendered ${outDir}${j}.jpg`);
  }
}

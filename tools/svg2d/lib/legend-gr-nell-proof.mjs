// Proof sheets & automated gate harness for Nell (Task 1: Nell alone).
// USAGE (run from repo root):
//   node tools/svg2d/lib/legend-gr-nell-proof.mjs [sheet face beside swing] [outDir = out/legend-gr/nell]
// Generates:
//   out/legend-gr/nell/sheet.jpg   (12 required views in dark TV-lit room + rainy road wedding view)
//   out/legend-gr/nell/face.jpg    (head >= 700 px high in tender, still, fear, dead, upright & hanging sideways)
//   out/legend-gr/nell/beside.jpg  (best 3 views beside matching cuts of s1-nell.jpg + izanami-mouth.jpg at same size)
//   out/legend-gr/nell/swing.jpg   (12 pictures, 1.0 s: body stops and head swings out)
import { readFileSync } from "node:fs";
import * as GR from "./legend-gr-look.mjs";
import { nell, nellHead, swing } from "./legend-gr-nell.mjs";
import { snap } from "../../../storyboards/series/legend/green-ribbon/tools/snap.mjs";

const REF_DIR = "storyboards/series/legend/green-ribbon/design/ref/";
const BAR_DIR = "storyboards/series/legend/green-ribbon/design/bar/";

// Atmospheric dark living-room backdrop with flickering blue-white TV glow from lower-left (colours strictly from GR.M / GR.E)
function darkTvRoom({ floorY = 1660, postX = null } = {}) {
  const { M, E, uid, r1 } = GR;
  const g1 = uid("tvg"), g2 = uid("flr");
  let s = `<defs>`
    + `<radialGradient id="${g1}" gradientUnits="userSpaceOnUse" cx="60" cy="${r1(floorY + 80)}" r="1180">`
    + `<stop offset="0" stop-color="${E.tv}" stop-opacity=".34"/><stop offset=".45" stop-color="${E.tvBlue}" stop-opacity=".14"/><stop offset="1" stop-color="${E.black}" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${g2}" gradientUnits="userSpaceOnUse" cx="90" cy="${r1(floorY + 110)}" r="860">`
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
  s += `<ellipse cx="180" cy="${r1(floorY + 120)}" rx="760" ry="210" fill="url(#${g2})" style="mix-blend-mode:screen"/>`;
  return s;
}

// Woven rust-red, walnut, ochre & cream Persian rug mat in perspective (ZERO green anywhere!)
function wovenCarpetMat(x0, y0, w, h) {
  const { M, E, r1, poly, curve, hash } = GR;
  const sk = 58; // perspective trapezoid flare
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

  // Cream, ochre & rust-rose floral medallions and scrolling vines inside the rug (ZERO green!)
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

  // Cream woven fringe tassels along front and side edges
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
  let s = `<defs><radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="920" cy="420" r="1320">`
    + `<stop offset="0" stop-color="${E.headlight}" stop-opacity=".42"/><stop offset=".45" stop-color="${M.asphaltL}" stop-opacity=".18"/><stop offset="1" stop-color="${E.black}" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="1080" height="1920" fill="${M.nightSky}"/>`;
  s += `<rect x="0" y="${r1(floorY - 220)}" width="1080" height="${r1(2140 - floorY)}" fill="${M.asphaltD}"/>`;
  s += `<path d="M960 360L60 ${r1(floorY + 260)}L780 ${r1(floorY + 260)}Z" fill="url(#${g})" style="mix-blend-mode:screen"/>`;
  let rip = "";
  for (let i = 0; i < 18; i++) {
    const rx = 140 + 780 * hash(i * 3), ry = floorY - 80 + 280 * hash(i * 5 + 1), w = 40 + 90 * hash(i * 7);
    rip += `M${r1(rx - w)} ${r1(ry)}h${r1(w * 2)}`;
  }
  s += `<path d="${rip}" stroke="${E.rimRoad}" stroke-width="2.2" opacity=".24" stroke-linecap="round"/>`;
  return s;
}

function rainOverlay(t = 1.0) {
  const { E, r1, hash } = GR;
  let d = "";
  for (let i = 0; i < 75; i++) {
    const x = ((hash(i * 3.7) * 1240 - (t * 140) % 200) + 1240) % 1240 - 80;
    const y = ((hash(i * 5.3) * 1980 + t * 900) % 1980) - 40;
    const len = 38 + 52 * hash(i * 7.1);
    d += `M${r1(x)} ${r1(y)}l${r1(-len * 0.16)} ${r1(len)}`;
  }
  return `<path d="${d}" stroke="${E.rain}" stroke-width="2.0" opacity=".36" stroke-linecap="round"/>`;
}

const TV_LIGHT = { from: [60, 1740], col: GR.E.rimTv, a: 0.92 };

function floorShadow(x, y, rx = 175, ry = 38) {
  return `<ellipse cx="${GR.r1(x + 36)}" cy="${GR.r1(y + 6)}" rx="${GR.r1(rx)}" ry="${GR.r1(ry)}" fill="${GR.E.black}" opacity=".62"/>`;
}

// Single view builder (so purecheck / handcheck / headcheck evaluate ONE view per second cleanly!)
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
    case 2: { // 3. back
      GR.resetIds(); GR.mood("tv");
      const n = nell({ x: 540, y: 1690, k: 234, yaw: 180, pose: "stand", head: { mode: "on", face: "still" }, light: TV_LIGHT, t: 0.4 });
      return { label: "3. on · back", svg: GR.defs() + darkTvRoom({ floorY: 1690 }) + floorShadow(540, 1690) + n.svg + GR.vignette() };
    }
    case 3: { // 4. hanging sideways, kneeling, both hands pulling (as in shot 1)
      GR.resetIds(); GR.mood("tv");
      const tieKnot = [310, 995], tieTail = [395, 1125];
      const n = nell({
        x: 725, y: 1660, k: 236, yaw: -58, pose: "kneelPull",
        handR: { at: tieKnot, pose: "pull" },
        handL: { at: tieTail, pose: "pull" },
        head: { mode: "side", side: -1, out: 0.32, drop: 0.92, roll: -82, yaw: -12, face: "tender", look: [250, 990] },
        ribbon: { fray: 0.14 }, light: TV_LIGHT, t: 0.6,
      });
      const tieSvg = `<path d="M295 980L${tieKnot[0]} ${tieKnot[1]}L${tieTail[0]} ${tieTail[1]}L450 1245" fill="none" stroke="${GR.E.ink}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<path d="M295 980L${tieKnot[0]} ${tieKnot[1]}L${tieTail[0]} ${tieTail[1]}L450 1245" fill="none" stroke="${GR.M.green}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<path d="M297 978L${tieKnot[0]} ${tieKnot[1] - 3}L${tieTail[0]} ${tieTail[1] - 3}" fill="none" stroke="${GR.M.greenL}" stroke-width="5" stroke-linecap="round"/>`;
      return { label: "4. side · kneelPull (shot 1)", svg: GR.defs() + darkTvRoom({ floorY: 1660 }) + floorShadow(725, 1660, 220, 44) + n.back + n.front + tieSvg + n.hands + n.head + GR.vignette() };
    }
    case 4: { // 5. head in front of the chest
      GR.resetIds(); GR.mood("tv");
      const n = nell({
        x: 540, y: 1690, k: 232, yaw: 4, pose: "walk", step: 0.12,
        handL: { at: [735, 1175], pose: "open" },
        handR: { at: [345, 1175], pose: "open" },
        head: { mode: "chest", drop: 1.72, face: "still", look: [520, 880] },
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
    case 6: { // 7. upside down at an ear
      GR.resetIds(); GR.mood("tv");
      const n = nell({
        x: 705, y: 1710, k: 236, yaw: -46, pose: "bend", bend: 38,
        handR: { at: [340, 1140], pose: "pull" },
        handL: { at: [425, 1170], pose: "pull" },
        head: { mode: "ear", side: -1, drop: 0.92, roll: 164, yaw: -16, face: "tender", talk: 0.22, look: [240, 920] },
        ribbon: { fray: 0.45 }, light: TV_LIGHT, t: 1.2,
      });
      return { label: "7. ear · bend upside down (shot 16)", svg: GR.defs() + darkTvRoom({ floorY: 1710 }) + floorShadow(705, 1710) + n.svg + GR.vignette() };
    }
    case 7: { // 8. held above the neck, from behind
      GR.resetIds(); GR.mood("kitchen");
      const moonLight = { from: [760, 420], col: GR.E.rimMoon, a: 0.9 };
      const n = nell({
        x: 540, y: 1690, k: 228, yaw: 180, pose: "stand",
        head: { mode: "held", face: "cry" },
        ribbon: { fray: 0.30 }, light: moonLight, t: 1.4,
      });
      return { label: "8. held above neck · behind (shot 12)", svg: GR.defs() + darkTvRoom({ floorY: 1690 }) + floorShadow(540, 1690) + n.svg + GR.vignette() };
    }
    case 8: { // 9. headless, standing
      GR.resetIds(); GR.mood("tv");
      const n = nell({
        x: 540, y: 1690, k: 234, yaw: 8, pose: "stand",
        head: { mode: "off" }, ribbon: false, light: TV_LIGHT, t: 1.6,
      });
      return { label: "9. off · headless standing", svg: GR.defs() + darkTvRoom({ floorY: 1690 }) + floorShadow(540, 1690) + n.svg + GR.vignette() };
    }
    case 9: { // 10. headless, arms closing round somebody (from in front)
      GR.resetIds(); GR.mood("tv");
      const n = nell({
        x: 545, y: 1705, k: 242, yaw: -4, pose: "hugFromBehind",
        handR: { at: [415, 965], pose: "open", dir: 28, layer: "hands" },
        handL: { at: [645, 975], pose: "open", dir: 152, layer: "hands" },
        head: { mode: "off" }, ribbon: false, light: TV_LIGHT, t: 1.8,
      });
      return { label: "10. off · hugFromBehind", svg: GR.defs() + darkTvRoom({ floorY: 1705 }) + floorShadow(545, 1705) + n.svg + GR.vignette() };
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
    default: { // 12. wedding dress, kneeling in rain light
      GR.resetIds(); GR.mood("road");
      const roadLight = { from: [920, 420], col: GR.E.rimRoad, a: 0.95 };
      const tieA = [645, 1085], tieB = [735, 1065];
      const n = nell({
        x: 395, y: 1650, k: 238, yaw: 34, pose: "kneelPull", wear: "wedding",
        handL: { at: tieA, pose: "pull" },
        handR: { at: tieB, pose: "pull" },
        head: { mode: "side", side: -1, out: 0.52, drop: 0.14, roll: -46, yaw: 16, face: "cry", look: [740, 1180] },
        ribbon: { fray: 0.65 }, light: roadLight, t: 2.5,
      });
      const bouquetRibbon = `<path d="M605 1235Q635 1135 ${tieA[0]} ${tieA[1]}L${tieB[0]} ${tieB[1]}Q775 1140 760 1280" fill="none" stroke="${GR.E.ink}" stroke-width="24" stroke-linecap="round"/>`
        + `<path d="M605 1235Q635 1135 ${tieA[0]} ${tieA[1]}L${tieB[0]} ${tieB[1]}Q775 1140 760 1280" fill="none" stroke="${GR.M.green}" stroke-width="16" stroke-linecap="round"/>`;
      return {
        label: "12. wedding · kneel in rain (shot 25)",
        svg: GR.defs() + rainyRoadBg(1650) + floorShadow(395, 1650, 260, 50) + n.back + n.front + bouquetRibbon + n.hands + n.head + rainOverlay(2.5) + GR.vignette(),
      };
    }
  }
}

export function sheetViews() {
  return Array.from({ length: 12 }, (_, i) => sheetView(i));
}

// ---- face.jpg: head large (at least 700 px high in BOTH SVG units AND output JPG pixels!) in tender, still, fear, dead, upright & hanging sideways
export function faceViews() {
  const faces = ["tender", "still", "fear", "dead"];
  const list = [];

  for (const f of faces) {
    GR.resetIds(); GR.mood("tv");
    const n = nell({
      x: 540, y: 5540, k: 940, yaw: 4, pose: "stand",
      head: {
        mode: "on",
        roll: f === "tender" ? -3 : 0,
        face: f,
        talk: f === "fear" ? 0.16 : 0,
        look: [440, 720],
        halfShadow: 0.68,
      },
      ribbon: { fray: 0.25 },
      light: { from: [40, 1300], col: GR.E.rimTv, a: 0.94 }, t: 0.5,
    });
    list.push({
      label: `upright · ${f}`,
      svg: GR.defs() + `<rect width="1080" height="1920" fill="${GR.E.black}"/><rect width="1080" height="1500" fill="${GR.M.oxbloodD}" opacity=".65"/>` + n.svg,
    });
  }

  for (const f of faces) {
    GR.resetIds(); GR.mood("tv");
    const hd = nellHead({
      x: 560, y: 660, k: 940, yaw: -6, roll: 84,
      face: f, talk: f === "fear" ? 0.16 : 0, look: [260, 760],
      halfShadow: 0.72, showCutUnder: true,
      light: { from: [40, 1320], col: GR.E.rimTv, a: 0.94 }, t: 0.5,
    });
    const jb = hd.at.jawBase;
    const rib = `<path d="M1070 40L${GR.r1(jb[0])} ${GR.r1(jb[1])}" stroke="${GR.E.ink}" stroke-width="72" stroke-linecap="round"/>`
      + `<path d="M1070 40L${GR.r1(jb[0])} ${GR.r1(jb[1])}" stroke="${GR.M.green}" stroke-width="56" stroke-linecap="round"/>`
      + `<path d="M1070 28L${GR.r1(jb[0])} ${GR.r1(jb[1] - 11)}" stroke="${GR.M.greenL}" stroke-width="15" stroke-linecap="round"/>`;
    list.push({
      label: `hanging sideways · ${f}`,
      svg: GR.defs() + `<rect width="1080" height="1920" fill="${GR.E.black}"/><rect width="1080" height="1500" fill="${GR.M.oxbloodD}" opacity=".65"/>` + rib + hd.svg,
    });
  }
  return list;
}

// ---- beside.jpg: best 3 views beside matching cuts from design/ref/s1-nell.jpg (1536x1024), + design/bar/izanami-mouth.jpg (1080x1920) at same size
function refTile(fullPath, imgW, imgH, cropBox, label) {
  const b64 = readFileSync(fullPath).toString("base64");
  const [cx, cy, cw, ch] = cropBox;
  const cid = GR.uid("rc");
  return {
    label,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="#0b0c18"/>`
      + `<svg x="0" y="0" width="1080" height="1350" viewBox="${cx} ${cy} ${cw} ${ch}" preserveAspectRatio="xMidYMid meet">`
      + `<defs><clipPath id="${cid}"><rect x="${cx}" y="${cy}" width="${cw}" height="${ch}"/></clipPath></defs>`
      + `<image clip-path="url(#${cid})" href="data:image/jpeg;base64,${b64}" width="${imgW}" height="${imgH}"/></svg></svg>`,
  };
}

function ourCropTile(svgInner, cropBox, label) {
  const [cx, cy, cw, ch] = cropBox;
  return {
    label,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="#0b0c18"/>`
      + `<svg x="0" y="0" width="1080" height="1350" viewBox="${cx} ${cy} ${cw} ${ch}" preserveAspectRatio="xMidYMid meet">${svgInner}</svg></svg>`,
  };
}

export function besideViews() {
  const s1 = REF_DIR + "s1-nell.jpg";       // 1536 x 1024
  const iz = BAR_DIR + "izanami-mouth.jpg"; // 1080 x 1920

  // Pair 1: Portrait bust (head on, front, tender, green bow, wide collar — exact framing match to s1-nell top-left)
  GR.resetIds(); GR.mood("tv");
  const bustOurs = nell({
    x: 540, y: 3740, k: 560, yaw: 6, pose: "stand",
    head: { mode: "on", roll: -5, face: "tender", look: [480, 620], halfShadow: 0.56 },
    ribbon: { fray: 0.18, bowSide: 0.08 },
    light: { from: [80, 1100], col: GR.E.rimTv, a: 0.92 }, t: 0.4,
  });

  // Pair 2: Upside-down hanging head on green ribbon (exact framing match to s1-nell top-middle-right)
  GR.resetIds(); GR.mood("tv");
  const upOurs = nell({
    x: 540, y: 3100, k: 540, yaw: 0, pose: "stand",
    head: { mode: "chest", x: 540, y: 470, roll: 180, yaw: 0, face: "still", talk: 0.12, look: [540, 680], halfShadow: 0.56 },
    ribbon: { fray: 0.28 },
    light: { from: [120, 1100], col: GR.E.rimTv, a: 0.92 }, t: 0.6,
  });

  // Pair 3: Head lying on its cheek on the ornate Persian carpet with copper waves & curled green ribbon (s1-nell bottom-right)
  GR.resetIds(); GR.mood("tv");
  const rug = wovenCarpetMat(30, 740, 1020, 390);
  const floorOurs = nell({
    x: 430, y: 695, k: 420, floorY: 875,
    head: { mode: "floor", hairOver: 0.22, face: "still", look: [300, 320], halfShadow: 0.58 },
    ribbon: { fray: 0.35 },
    light: { from: [60, 980], col: GR.E.rimTv, a: 0.92 }, t: 0.8,
  });

  // Pair 4: Nell close face at the exact same head scale as design/bar/izanami-mouth.jpg
  GR.resetIds(); GR.mood("tv");
  const barMatchOurs = nell({
    x: 540, y: 4740, k: 760, yaw: -3, pose: "stand",
    head: { mode: "on", face: "fear", talk: 0.18, look: [460, 740], halfShadow: 0.76 },
    ribbon: { fray: 0.45 },
    light: { from: [60, 1300], col: GR.E.rimTv, a: 0.96 }, t: 1.0,
  });

  const bg = `<rect width="1080" height="1920" fill="#0b0c18"/>`;
  return [
    refTile(s1, 1536, 1024, [0, 0, 430, 520], "ref: s1-nell (bust)"),
    ourCropTile(GR.defs() + bg + bustOurs.svg, [0, 120, 1080, 1305], "ours: bust (head on, tender)"),

    refTile(s1, 1536, 1024, [870, 0, 365, 575], "ref: s1-nell (upside down)"),
    ourCropTile(GR.defs() + bg + `<path d="M540 0L540 230" stroke="${GR.E.ink}" stroke-width="58"/><path d="M540 0L540 230" stroke="${GR.M.green}" stroke-width="44"/><path d="M532 0L532 230" stroke="${GR.M.greenL}" stroke-width="11"/>` + upOurs.head, [20, 0, 1040, 1440], "ours: upside down on ribbon"),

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

// ---- Board-compatible exports for purecheck / armcheck / handcheck / headcheck / legcheck
export const W = 1080, H = 1920, FPS = 30, DUR = 13;
export const TIMELINE = [
  ...Array.from({ length: 12 }, (_, i) => ({ id: `V${i + 1}`, at: i, end: i + 1 })),
  { id: "SWING", at: 12, end: 13 },
];
export const CUTS = TIMELINE.map((s) => s.at);
export function draw(t) {
  if (t >= 12) return swingFrame(GR.clamp(t - 12, 0, 1)).svg;
  const idx = Math.min(11, Math.max(0, Math.floor(t)));
  return sheetView(idx).svg;
}

const JOBS = {
  sheet:  async (d) => snap(sheetViews(), d + "sheet.jpg", { w: 360, cols: 4 }),
  face:   async (d) => snap(faceViews(), d + "face.jpg", { w: 820, cols: 4, crop: [0, 60, 1080, 1420] }),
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

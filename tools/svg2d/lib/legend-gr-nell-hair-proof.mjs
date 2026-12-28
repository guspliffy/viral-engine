// Hair proof & board harness for Nell (Job H: legend-gr-nell-hair.mjs).
// USAGE (run from repo root):
//   node tools/svg2d/lib/legend-gr-nell-hair-proof.mjs [cuts sheet] [outDir = out/legend-gr/nell-hair]
import { readFileSync } from "node:fs";
import * as GR from "./legend-gr-look.mjs";
import { nell, nellHead, nellRibbon } from "./legend-gr-nell.mjs";
import { snap } from "../../../storyboards/series/legend/green-ribbon/tools/snap.mjs";

const REF_DIR = "storyboards/series/legend/green-ribbon/design/ref/";
const TV_LIGHT = { from: [60, 1740], col: GR.E.rimTv, a: 0.92 };

function rugMat(x0, y0, w, h) {
  const { M, E, r1, poly, curve, hash } = GR;
  const sk = 56;
  const quad = (ins) => [
    [x0 + sk + ins, y0 + ins * 0.52],
    [x0 + w - sk - ins, y0 + ins * 0.52],
    [x0 + w - ins * 0.65, y0 + h - ins * 0.62],
    [x0 + ins * 0.65, y0 + h - ins * 0.62],
  ];
  let s = `<path d="${poly(quad(0))}" fill="${M.carpet}" stroke="${E.ink}" stroke-width="4"/>`
    + `<path d="${poly(quad(14))}" fill="${M.linenS}" stroke="${E.ink}" stroke-width="2.5" opacity=".76"/>`
    + `<path d="${poly(quad(28))}" fill="${M.carpetD}" stroke="${M.chairL}" stroke-width="3.5" opacity=".92"/>`
    + `<path d="${poly(quad(44))}" fill="${M.carpet}" stroke="${M.linen}" stroke-width="2.6" opacity=".88"/>`;
  let motifs = "", scrolls = "";
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      const u = (c + 0.5) / 6, v = (r + 0.5) / 3;
      const cx = GR.lerp(GR.lerp(x0 + sk + 64, x0 + w - sk - 64, u), GR.lerp(x0 + 52, x0 + w - 52, u), v);
      const cy = GR.lerp(y0 + 52, y0 + h - 52, v), rad = 18 + 6 * v;
      for (let p = 0; p < 6; p++) {
        const an = (p / 6) * Math.PI * 2;
        motifs += `<ellipse cx="${r1(cx + Math.cos(an) * rad * 0.72)}" cy="${r1(cy + Math.sin(an) * rad * 0.40)}" rx="${r1(rad * 0.44)}" ry="${r1(rad * 0.24)}" fill="${(c + r) % 2 ? M.linen : M.chairL}" stroke="${E.ink}" stroke-width="1.2" opacity=".78"/>`;
      }
      motifs += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rad * 0.34)}" ry="${r1(rad * 0.19)}" fill="${M.foodOrange}" opacity=".85"/>`;
      if (c < 5) scrolls += curve([[cx + rad, cy], [cx + rad * 1.9, cy - 11 * (c % 2 ? 1 : -1)], [cx + rad * 2.8, cy]], false);
    }
  }
  const fA = quad(0)[3], fB = quad(0)[2];
  let fringe = "";
  for (let i = 0; i <= 56; i++) {
    const u = i / 56, fx = GR.lerp(fA[0], fB[0], u), fl = 18 + 8 * hash(i * 3);
    fringe += `M${r1(fx)} ${r1(fA[1])}l${r1((u - 0.5) * 8)} ${r1(fl)}`;
  }
  return s + motifs + `<path d="${scrolls}" fill="none" stroke="${M.linen}" stroke-width="2.6" opacity=".68" stroke-linecap="round"/>`
    + `<path d="${fringe}" stroke="${M.linen}" stroke-width="3.4" stroke-linecap="round" opacity=".88"/>`;
}

function shot1StandIn() {
  const { E, M, curve, poly, fill, blob, mix } = GR;
  const gBase = mix(M.shirtS, M.asphaltL, 0.35), gLit = mix(M.shirt, M.linenL, 0.25), gDark = M.suit;
  let s = `<rect x="0" y="0" width="155" height="520" fill="${M.oxbloodD}" opacity=".72"/>`
    + `<rect x="128" y="0" width="26" height="520" fill="${M.walnutD}" stroke="${E.ink}" stroke-width="3"/>`;
  const chair = curve([[-40, 325], [85, 345], [218, 418], [285, 535], [705, 995], [735, 1240], [-40, 1240]]);
  s += blob(chair, M.chairS, 5) + fill(chair, M.chair, 0.34);
  const head = curve([[-80, 610], [20, 615], [115, 705], [170, 845], [212, 955], [135, 1015], [-10, 1055], [-80, 1035]]);
  s += blob(head, gBase, 5)
    + fill(curve([[85, 685], [170, 845], [212, 955], [175, 972], [132, 855], [75, 705]]), gLit, 0.50)
    + blob(curve([[-80, 565], [12, 570], [68, 620], [20, 642], [-80, 642]]), gDark, 4.5);
  return s;
}

// ---- The 4 exact target cuts (head at the exact place and size of each painting) ----
export function cutFace() {
  // target-nell-face.jpg: 384 x 481 -> viewBox 0 0 768 962
  // Painting head center ~(392, 290), k ~ 468, roll ~ -11 deg, partSide = 1
  GR.resetIds(); GR.mood("tv");
  const n = nell({
    owner: "hairCutFace",
    x: 406, y: 2780, k: 468, yaw: 4, pose: "stand",
    collarAt: [410, 622],
    head: {
      mode: "on", x: 392, y: 290,
      roll: -11, yaw: 3, face: "tender", look: [435, 260],
      halfShadow: 0.36, partSide: 1,
    },
    ribbon: { fray: 0.05, bowSide: 0.06 },
    light: { from: [650, 320], col: GR.E.rimTv, a: 0.36 },
    t: 0.2,
  });
  return {
    w: 768, h: 962, label: "ours: FACE",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 768 962">`
      + GR.defs() + `<rect width="768" height="962" fill="${GR.E.black}"/>` + n.svg + `</svg>`,
  };
}

export function cutShot1() {
  // target-nell-shot1.jpg: 583 x 702 -> viewBox 0 0 940 1132
  // Painting head center ~(326, 652), k ~ 452, roll ~ -33 deg, partSide = -1
  GR.resetIds(); GR.mood("tv");
  const shot1Light = { from: [1040, 1240], col: GR.E.rimTv, a: 0.92 };
  const n = nell({
    owner: "hairCutShot1",
    x: 878, y: 2150, k: 575, yaw: -10, pose: "kneelPull", bend: 16, lean: -10,
    collarAt: [715, 132],
    handR: { at: [140, 1340], pose: "pull", layer: "back" },
    handL: { at: [385, 1365], pose: "pull", layer: "hands" },
    head: {
      mode: "side", x: 326, y: 652,
      roll: -33, yaw: -4, face: "tender", look: [360, 630],
      halfShadow: 0.46, partSide: -1,
    },
    ribbon: { fray: 0.08 },
    light: shot1Light, t: 0.2,
  });
  return {
    w: 940, h: 1132, label: "ours: SHOT1",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 1132">`
      + GR.defs() + `<rect width="940" height="1132" fill="${GR.E.black}"/>`
      + shot1StandIn() + n.back + n.front + n.head + n.hands + `</svg>`,
  };
}

export function cutDown() {
  // s1-nell.jpg 870,0,365,575 -> viewBox 0 0 730 1150
  // Painting upside-down head center ~(374, 412), k ~ 420, roll = 176
  GR.resetIds(); GR.mood("tv");
  const hd = nellHead({
    x: 374, y: 412, k: 420, yaw: 0, roll: 176,
    face: "still", talk: 0.14, look: [374, 620],
    halfShadow: 0.40, showCutUnder: true, partSide: 1,
    light: { from: [80, 920], col: GR.E.rimTv, a: 0.36 }, t: 0.2,
  });
  const rib = nellRibbon({ from: [378, -20], to: hd.at.jawBase, k: 420, fray: 0.14, bow: true, bowRot: 180 });
  return {
    w: 730, h: 1150, label: "ours: DOWN",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 730 1150">`
      + GR.defs() + `<rect width="730" height="1150" fill="${GR.E.black}"/>`
      + rib + hd.svg + `</svg>`,
  };
}

export function cutCarpet() {
  // s1-nell.jpg 775,598,755,420 -> viewBox 0 0 1132 630
  // Painting head center ~(356, 214), k ~ 348, roll ~ -58, floorY ~ 342
  GR.resetIds(); GR.mood("tv");
  const rug = rugMat(22, 215, 1084, 310);
  const n = nell({
    owner: "hairCutCarpet",
    x: 356, y: 214, k: 348, floorY: 342,
    head: { mode: "floor", roll: -58, yaw: -8, hairOver: 0.24, face: "still", look: [280, 90], halfShadow: 0.42, partSide: 1 },
    ribbon: { fray: 0.18 },
    light: { from: [60, 560], col: GR.E.rimTv, a: 0.38 }, t: 0.2,
  });
  return {
    w: 1132, h: 630, label: "ours: CARPET",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1132 630">`
      + GR.defs() + `<rect width="1132" height="630" fill="${GR.E.black}"/>`
      + rug + n.svg + `</svg>`,
  };
}

// ---- Board views (1080x1920) for purecheck & headcheck + proof sheet ----
function refTile(fullPath, imgW, imgH, cropBox, label) {
  const b64 = readFileSync(fullPath).toString("base64");
  const [cx, cy, cw, ch] = cropBox;
  const cid = GR.uid("hc");
  return {
    label,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="${GR.E.black}"/>`
      + `<svg x="0" y="0" width="1080" height="1350" viewBox="${cx} ${cy} ${cw} ${ch}" preserveAspectRatio="xMidYMid meet">`
      + `<defs><clipPath id="${cid}"><rect x="${cx}" y="${cy}" width="${cw}" height="${ch}"/></clipPath></defs>`
      + `<image clip-path="url(#${cid})" href="data:image/jpeg;base64,${b64}" width="${imgW}" height="${imgH}"/></svg></svg>`,
  };
}

function wrapTile(cutObj) {
  return {
    label: cutObj.label,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="${GR.E.black}"/>`
      + `<svg x="0" y="0" width="1080" height="1350" viewBox="0 0 ${cutObj.w} ${cutObj.h}" preserveAspectRatio="xMidYMid meet">`
      + cutObj.svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + `</svg></svg>`,
  };
}

export function extraViews() {
  const bg = `<rect width="1080" height="1920" fill="${GR.E.black}"/><rect width="1080" height="1690" fill="${GR.M.oxbloodD}" opacity=".62"/>`;
  GR.resetIds(); GR.mood("tv");
  const vBack = nell({ x: 540, y: 1690, k: 234, yaw: 180, pose: "stand", head: { mode: "on", face: "still" }, light: TV_LIGHT, t: 0.4 });
  GR.resetIds(); GR.mood("tv");
  const vSide = nell({ x: 540, y: 1690, k: 234, yaw: -78, pose: "stand", head: { mode: "on", face: "tender", look: [160, 760] }, light: TV_LIGHT, t: 0.4 });
  GR.resetIds(); GR.mood("tv");
  const vHeld = nell({ x: 540, y: 1690, k: 228, yaw: 180, pose: "stand", head: { mode: "held", face: "cry" }, light: TV_LIGHT, t: 0.6 });
  GR.resetIds(); GR.mood("tv");
  const vShroud = nell({ x: 460, y: 760, k: 345, floorY: 910, head: { mode: "floor", hairOver: 0.94, face: "still" }, light: TV_LIGHT, t: 0.6 });
  return [
    { label: "extra: back (yaw 180)", svg: GR.defs() + bg + vBack.svg },
    { label: "extra: side (yaw -78)", svg: GR.defs() + bg + vSide.svg },
    { label: "extra: held (gathered)", svg: GR.defs() + bg + vHeld.svg },
    { label: "extra: carpet hairOver=0.94", svg: GR.defs() + bg + rugMat(50, 780, 980, 290) + vShroud.svg },
  ];
}

export function compareViews() {
  const s1 = REF_DIR + "s1-nell.jpg";
  return [
    refTile(REF_DIR + "target-nell-face.jpg", 384, 481, [0, 0, 384, 481], "ref: FACE"),
    wrapTile(cutFace()),
    refTile(REF_DIR + "target-nell-shot1.jpg", 583, 702, [0, 0, 583, 702], "ref: SHOT1"),
    wrapTile(cutShot1()),
    refTile(s1, 1536, 1024, [870, 0, 365, 575], "ref: DOWN"),
    wrapTile(cutDown()),
    refTile(s1, 1536, 1024, [775, 598, 755, 420], "ref: CARPET"),
    wrapTile(cutCarpet()),
  ];
}

// ---- Board exports (no side effects on import) ----
export const W = 1080, H = 1920, FPS = 30, DUR = 6;
export const TIMELINE = [
  { id: "FRONT", at: 0, end: 1 },
  { id: "SIDE", at: 1, end: 2 },
  { id: "BACK", at: 2, end: 3 },
  { id: "SHOT1", at: 3, end: 4 },
  { id: "DOWN", at: 4, end: 5 },
  { id: "CARPET", at: 5, end: 6 },
];
export const CUTS = TIMELINE.map((s) => s.at);

export function draw(t) {
  const idx = Math.min(5, Math.max(0, Math.floor(t)));
  const bg = `<rect width="1080" height="1920" fill="${GR.E.black}"/><rect width="1080" height="1690" fill="${GR.M.oxbloodD}" opacity=".62"/>`;
  GR.resetIds(); GR.mood("tv");
  if (idx === 0) return GR.defs() + bg + nell({ x: 540, y: 1690, k: 234, yaw: 0, pose: "stand", head: { mode: "on", face: "tender", look: [480, 760] }, light: TV_LIGHT, t }).svg;
  if (idx === 1) return GR.defs() + bg + nell({ x: 540, y: 1690, k: 234, yaw: -78, pose: "stand", head: { mode: "on", face: "tender", look: [160, 760] }, light: TV_LIGHT, t }).svg;
  if (idx === 2) return GR.defs() + bg + nell({ x: 540, y: 1690, k: 234, yaw: 180, pose: "stand", head: { mode: "on", face: "still" }, light: TV_LIGHT, t }).svg;
  if (idx === 3) {
    const c = cutShot1();
    return `<svg x="0" y="294" width="1080" height="1300" viewBox="0 0 ${c.w} ${c.h}">${c.svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg>`;
  }
  if (idx === 4) return GR.defs() + bg + nell({ x: 540, y: 1690, k: 232, yaw: 4, pose: "walk", step: 0.12, head: { mode: "chest", drop: 1.70, face: "still", look: [520, 880] }, light: TV_LIGHT, t }).svg;
  return GR.defs() + bg + rugMat(55, 1180, 970, 295) + nell({ x: 445, y: 1160, k: 345, floorY: 1310, head: { mode: "floor", hairOver: 0.24, face: "still" }, light: TV_LIGHT, t }).svg;
}

async function runCuts(outDir) {
  const list = [
    ["face", cutFace()],
    ["shot1", cutShot1()],
    ["down", cutDown()],
    ["carpet", cutCarpet()],
  ];
  for (const [name, c] of list) {
    await snap([{ label: "", svg: c.svg }], outDir + `${name}.jpg`, { w: c.w, cols: 1, crop: [0, 0, c.w, c.h], label: false });
    console.log(`rendered ${outDir}${name}.jpg`);
  }
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("legend-gr-nell-hair-proof.mjs")) {
  const args = process.argv.slice(2);
  const outDir = (args.find((q) => q.includes("/") || q.includes("\\")) ?? "out/legend-gr/nell-hair/").replace(/[\\/]?$/, "/");
  const jobs = args.filter((q) => !q.includes("/") && !q.includes("\\"));
  const run = jobs.length ? jobs : ["cuts", "compare"];
  for (const j of run) {
    if (j === "cuts") await runCuts(outDir);
    else if (j === "compare") {
      await snap(compareViews(), outDir + "compare.jpg", { w: 480, cols: 4, crop: [0, 0, 1080, 1350] });
      console.log(`rendered ${outDir}compare.jpg`);
    } else if (j === "extra") {
      await snap(extraViews(), outDir + "extra.jpg", { w: 420, cols: 4 });
      console.log(`rendered ${outDir}extra.jpg`);
    } else throw new Error(`unknown job "${j}"`);
  }
}

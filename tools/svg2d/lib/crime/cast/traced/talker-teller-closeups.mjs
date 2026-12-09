// Close-up proof for the Talker and Teller (review-1 section 4): what the keys page is too small to show.
//   node tools/svg2d/lib/crime/cast/traced/talker-teller-closeups.mjs [out.png]
//   -> /mnt/project-files/videos/old-cartoon/crime-base/talker-teller-closeups.png + .jpg (1600 px wide)
// 1. Head tiles 600 px tall: blink, talk, look down (tq view), tilt (front view): the sheet's own x4 crop above, the coded head below, same scale.
// 2. Necks, wrists, hands and hems at x4 scale (window 360 px, sheet crop above, coded below) on the walk1 key and the tq view.
// 3. A 12 fps walk strip per actor and cycle (walk, box carry / umbrella): 12 frames = 2 steps (walkPose + armSwing, `at` kept; the scene's x travel is left out so a pop in torso width or arms shows).
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { drawTalker, walkPose as T4, armSwing as swT, carryWalkPose, keyAnchors as kaT } from "./talker.mjs";
import { drawTeller, walkPose as L4, armSwing as swL, umbrellaWalkPose, keyAnchors as kaL } from "./teller.mjs";
import { loadTraced } from "../../../folklore/cast/traced.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const OUT = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-base/talker-teller-closeups.png";
const TR = new URL("../trace/", import.meta.url), SHEETS = "/mnt/project-files/base-folklore/sheets", PAPER = "#fdf0e2", INK = "#4a2c20";
const A = {
  talker: { name: "Talker", draw: drawTalker, dir: new URL("talker-body/", TR), sheet: `${SHEETS}/crime-talker-sheet-x4.png`, walk: T4, sw: swT, ka: kaT, cyc: ["box carry", carryWalkPose, "carry1"] },
  teller: { name: "Teller", draw: drawTeller, dir: new URL("teller-body/", TR), sheet: `${SHEETS}/crime-teller-sheet-x4.png`, walk: L4, sw: swL, ka: kaL, cyc: ["umbrella walk", umbrellaWalkPose, "umbrella1"] },
};
const W = 2400; let G = "", Y = 0, clipN = 0;
const lab = (t, x, y, sz = 24) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const cfgOf = (who) => JSON.parse(readFileSync(new URL(`${who}-body-seeds.json`, TR)));
const CFG = { talker: cfgOf("talker"), teller: cfgOf("teller") };
// source image of a view (x4 px) + where its crop box sits in it
const DIM = {};
const dims = (href) => (DIM[href] ??= JSON.parse(execFileSync("python3", ["-I", "-c", "import cv2,sys,json; h,w=cv2.imread(sys.argv[1]).shape[:2]; print(json.dumps([w,h]))", href.replace("file://", "")]).toString()));
function srcOf(who, v) { const c = CFG[who], V = c.views[v]; return { href: "file://" + (V.src ?? c.src), ox: V.src ? 0 : V.box[0] * 4, oy: V.src ? 0 : V.box[1] * 4 }; }
// a window of w x h px centred on the figure's point (px, py) in the view's crop px, drawn at scale s: sheet above (at x, y), coded below (at x, y + h + 10)
function tile(who, v, px, py, w, h, s, x, y, pose, id, view, opts = {}) {
  const F = A[who], T = loadTraced(F.dir, v), S = srcOf(who, v), id1 = "t" + clipN++;
  const wx = (px - w / 2 / s) , wy = (py - h / 2 / s);   // window origin in crop px
  G += `<clipPath id="${id1}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id1})"><image href="${S.href}" x="${x - (wx + S.ox) * s}" y="${y - (wy + S.oy) * s}" width="${dims(S.href)[0] * s}" height="${dims(S.href)[1] * s}"/></g>`;
  const id2 = "t" + clipN++, ty = y + h + 10;
  G += `<rect x="${x}" y="${ty}" width="${w}" height="${h}" fill="${PAPER}" stroke="#e6cdb4"/><clipPath id="${id2}"><rect x="${x}" y="${ty}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id2})">`
    + F.draw({ view: view ?? v, x: x + (T.origin[0] - wx) * s, y: ty + (T.origin[1] - wy) * s, H: T.Hpx * s, pose, id, ...opts }) + `</g>`;
}
// ---- 1. head tiles (600 px tall = 2 H) ----
const HEADS = [["blink", "tq", { blink: 1 }], ["talk 0.35", "tq", { mouth: 0.35 }], ["talk 0.7", "tq", { mouth: 0.7 }], ["talk 1", "tq", { mouth: 1 }],
  ["look down (head -6, neck -2, lids 0.5: 8 degrees at most)", "tq", { neck: -2, head: -6, lids: 0.5 }], ["tilt (front, head 7)", "front", { head: 7 }], ["turn: head from the front view on the 3/4 body", "tq", {}, (F) => ({ look: { head: { actor: F.draw, views: { tq: "front" } } } })],
  ["blink + talk (front)", "front", { blink: 1, mouth: 0.6 }]];
for (const who of ["talker", "teller"]) {
  const F = A[who]; G += lab(`${F.name}: head tiles, 600 px tall. The sheet's own drawing above (not acted), the coded head below with the acting pose. Supported head angles: tq / profile / walk-type views head -16..+14 deg, front tilt +-10 deg (see face-fx.mjs)`, 30, Y + 30); Y += 50;
  HEADS.forEach(([nm, v, pose, opt], i) => {
    const T = loadTraced(F.dir, v), s = 300 / T.Hpx, chinY = T.origin[1] - T.chinH * T.Hpx, col = i % 4, row = Math.floor(i / 4);
    tile(who, v, T.origin[0], chinY - 0.2 * T.Hpx, 560, 600, s, 30 + col * 590, Y + row * 1240, { ground: false, ...pose }, `h${who}${i}`, undefined, opt ? opt(F) : {});
    G += lab(nm, 30 + col * 590 + 8, Y + row * 1240 + 24, 22);
  });
  Y += 2480;
}
// ---- 2. necks, wrists, hands, hems ----
for (const who of ["talker", "teller"]) {
  const F = A[who]; G += lab(`${F.name}: neck, wrists, hands and hem at x4 scale (360 px windows): sheet / panel above, coded below. Walk1 key, then the tq view`, 30, Y + 30); Y += 50;
  const spots = [["walk1", "neck", "neck"], ["walk1", "wristN", "wrist N"], ["walk1", "wristF", "wrist F"], ["walk1", "hipF", "hem / waist"], ["tq", "neck", "neck"], ["tq", "wristN", "wrist N"]];
  spots.forEach(([v, j, nm], i) => {
    const T = loadTraced(F.dir, v), J = F.ka(v).joints[j], px = T.origin[0] + J[0] * T.Hpx, py = T.origin[1] - J[1] * T.Hpx;
    tile(who, v, px, py, 360, 360, 1, 30 + i * 390, Y, { ground: false }, `n${who}${i}`);
    G += lab(`${v} ${nm}`, 30 + i * 390 + 6, Y + 22, 20);
  });
  Y += 780;
}
// ---- 3. 12 fps strips: 12 frames = 2 steps ----
for (const who of ["talker", "teller"]) {
  const F = A[who];
  for (const [nm, walk, v1, sw] of [["walk", F.walk, "walk1", F.sw], [F.cyc[0], F.cyc[1], F.cyc[2], () => ({})]]) {
    G += lab(`${F.name} ${nm}, 12 fps strip: 12 frames = 2 steps, each cell the drawing + its planted-foot shift (the scene's x travel left out); look for pops in torso width and arms`, 30, Y + 30); Y += 50;
    const H = nm === "umbrella walk" ? 52 : 64, fy = Y + H * 7.6, cw = 198;
    for (let i = 0; i < 12; i++) {
      const t = i / 6, w = walk(t), pose = { ground: true, view: w.view, at: w.at, ...sw(t) }, x = 30 + i * cw + cw / 2 - 20;
      G += F.draw({ view: v1, x, y: fy, H, pose, id: `s${who}${nm.slice(0, 2)}${i}` }) + lab(`f${i + 1} ${w.view}`, x - 50, fy + 30, 16);
    }
    G += `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`; Y = fy + 60;
  }
}
const Ht = Math.ceil(Y + 20);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${G}</svg>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/tt-close-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.waitForTimeout(500); await pg.screenshot({ path: OUT }); await b.close();
execFileSync("python3", ["-I", "-c", "import cv2,sys; i=cv2.imread(sys.argv[1]); h=int(i.shape[0]*1600/i.shape[1]); cv2.imwrite(sys.argv[2], cv2.resize(i,(1600,h),interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])", OUT, OUT.replace(/\.png$/, ".jpg")]);
console.log("wrote", OUT, W + "x" + Ht);

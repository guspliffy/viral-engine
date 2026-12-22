// P2 proof sheets: node sk-parents-proof.mjs <mom-heads | mom-bodies | dad | parents-motion | all> [--big]     -> /mnt/project-files/videos/folklore-legend/selkie/sheets/*.jpg
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import * as SK from "../../legend-sk-look.mjs";
import * as MO from "./sk-mom.mjs";
const { momHead } = MO;
const REF = "/home/user/viral-engine/storyboards/series/legend/selkie/design/ref/", OUT = "/mnt/project-files/videos/folklore-legend/selkie/sheets/";
const key = (n) => "data:image/jpeg;base64," + readFileSync(`${REF}${n}.jpg`).toString("base64"), txt = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="Georgia" font-size="${z}" fill="#fff">${s}</text>`;
const BG = { lamp: "#4a3f63", hearth: "#4a3355", moon: "#2b3568", blue: "#2e3c72", bay: "#25275c", under: "#125068", water: "#1c5a6c" };
const sheet = (cols, w, h, L) => { let x = 0, y = 0, rowH = 0, s = ""; for (const [lab, f, bg = "lamp", cw = 1, ch = 1] of L) { if (x + cw > cols) { x = 0; y += rowH; rowH = 0; } SK.mood(bg === "water" ? "hearth" : bg); s += `<svg x="${x * w}" y="${y * h}" width="${cw * w - 4}" height="${ch * h - 4}" viewBox="0 0 ${cw * w - 4} ${ch * h - 4}"><rect width="100%" height="100%" fill="${BG[bg]}"/>${f(cw * w - 4, ch * h - 4)}${txt(lab, 6, 18, 15)}</svg>`; x += cw; rowH = Math.max(rowH, ch); } return [cols * w, (y + rowH) * h, s]; };
const mh = (o, bg) => (w, h) => { const H = momHead({ x: w / 2, y: h * .44, k: h * .52, t: 1.3, seed: 2, ...o }); return H.back + H.front; }, img = (n) => (w, h) => `<image href="${key(n)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
const SHEETS = {
  "mom-heads"() {
    return sheet(8, 200, 230, [
      ["key I4", img("crop-I4-mom"), "lamp", 2, 2], ["under, float, dry .7", mh({ expr: "under", hair: "float", dry: .7, k: 215, y: 175 }), "water", 2, 2], ["key hood", img("crop-sheet-hood"), "lamp", 2, 2], ["radiant, hood, wet 1", mh({ expr: "radiant", hair: "hood", wet: 1, k: 290, y: 205 }), "blue", 2, 2],
      ["loving 0", mh({ yaw: 0 })], ["18", mh({ yaw: 18 })], ["35", mh({ yaw: 35 })], ["60", mh({ yaw: 60 })], ["-82", mh({ yaw: -82 })], ["-110", mh({ yaw: -110 })], ["150", mh({ yaw: 150 })], ["180", mh({ yaw: 180 })],
      ...["asking", "stroking", "taste", "searching", "smile", "kiss", "hum", "listen", "puzzled", "dying", "tender", "radiant"].map((e, i) => [e, mh({ expr: e, yaw: [-10, -18, -40, -30, 10, -60, 18, -45, -32, 0, -30, -20][i], dry: e === "dying" ? 1 : 0, talk: 0 })]),
      ["talk .4", mh({ expr: "asking", talk: .4, yaw: -10 })], ["talk 1", mh({ expr: "asking", talk: 1, yaw: -10 })], ["gape .5 -80", mh({ expr: "cry", gape: .5, yaw: -80, dry: .55, wet: 1, y: 85, k: 105 })], ["gape 1 -80", mh({ expr: "cry", gape: 1, yaw: -80, dry: .55, wet: 1, y: 85, k: 105 })],
      ...[0, .1, .45, .55, 1].map((d) => ["dry " + d, mh({ expr: "under", dry: d, yaw: -14, k: 190, y: 120 }), "hearth"]), ["dying, smileU 1", mh({ expr: "dying", smileU: 1, dry: 1, hair: "float", k: 170, y: 120 }), "water"], ["gape 1 front", mh({ expr: "cry", gape: 1, yaw: 20, y: 85, k: 105 })], ["pillow hum", mh({ expr: "hum", hair: "pillow", yaw: 18, roll: 8, k: 100, y: 120 })]]);
  },
};
export { SHEETS };
if (process.argv[1]?.endsWith("sk-parents-proof.mjs")) {
  const { chromium } = createRequire("/home/user/viral-engine/package.json")("playwright"), want = process.argv[2] === "all" ? Object.keys(SHEETS) : [process.argv[2]]; mkdirSync(OUT, { recursive: true }); const b = await chromium.launch();
  for (const n of want) { SK.resetIds(); const [w, h, s] = SHEETS[n](), z = Math.min(1, 1200 / Math.max(w, h)) * (process.argv.includes("--big") ? 1.6 : 1), p = await b.newPage({ viewport: { width: Math.round(w * z), height: Math.round(h * z) } }); await p.setContent(`<body style="margin:0;background:#222"><svg xmlns="http://www.w3.org/2000/svg" width="${w * z}" height="${h * z}" viewBox="0 0 ${w} ${h}">${SK.defs()}${s}</svg>`); const f = `${process.env.TMPOUT ?? OUT}${n}.jpg`; await p.screenshot({ path: f, type: "jpeg", quality: 88 }); console.log(f, Math.round(s.length / 1024), "KB svg", w, h); await p.close(); }
  await b.close();
}

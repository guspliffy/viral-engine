// Talker + Teller proof sheet: each model sheet next to the traced + rigged figure at the same scale.
//   node tools/svg2d/lib/crime/cast/traced/talker-teller-proof.mjs [out.png]
//   -> /mnt/project-files/videos/old-cartoon/crime-base/talker-teller-traced.png (+ a 1600-px-wide jpg next to it)
// Per figure: turnaround (sheet above, coded below) | action keys | the four expression heads | walk phases + acting on the rig (blink, talk, look down, head tilt).
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { drawTalker, walkPose as talkerWalk } from "./talker.mjs";
const tel = await import("./teller.mjs").catch(() => null);
const drawTeller = tel?.drawTeller, tellerWalk = tel?.walkPose;
import { loadTraced } from "../../../folklore/cast/traced.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const OUT = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-base/talker-teller-traced.png";
const TR = new URL("../trace/", import.meta.url), SHEETS = "/mnt/project-files/base-folklore/sheets";
const PAPER = "#fdf0e2", INK = "#4a2c20";
const W = 2400; let g = "", Y = 0;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const FIG = {
  talker: { name: "Talker", draw: drawTalker, walk: talkerWalk, sheet: `file://${SHEETS}/crime-talker-sheet-x4.png`, body: "talker-body", heads: "talker-seeds.json", turn: ["front", "tq", "profile", "back"], keys: ["walk", "sit", "gesture"], close: ["neutral", "amused", "concerned", "speaking"] },
  teller: { name: "Teller", draw: drawTeller, walk: tellerWalk, sheet: `file://${SHEETS}/crime-teller-sheet-x4.png`, body: "teller-body", heads: "teller-seeds.json", turn: ["front", "tq", "profile", "back"], keys: ["walk", "sit", "gesture"], close: ["neutral", "amused", "concerned", "speaking"] },
};
if (!tel) delete FIG.teller;
for (const k of Object.keys(FIG)) {
  const F = FIG[k]; F.cfg = JSON.parse(readFileSync(new URL(`${F.body}-seeds.json`, TR))); F.hcfg = JSON.parse(readFileSync(new URL(F.heads, TR)));
  F.dir = new URL(`${F.body}/`, TR);
}
const boxOf = (F, v) => (F.cfg.views[v] ?? F.hcfg.views[v]).box;
const crop = (F, v, x, y, s, id) => { const [bx, by, bx1, by1] = boxOf(F, v), w = (bx1 - bx) * s, h = (by1 - by) * s;
  return { w, h, svg: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><image href="${F.sheet}" x="${x - bx * s}" y="${y - by * s}" width="${1536 * s}" height="${1024 * s}"/></g>` }; };
const coded = (F, v, x, y, s, id) => { const T = loadTraced(F.dir, v), isClose = F.close.includes(v);
  return F.draw({ view: isClose ? "close" : v, expr: isClose ? v : undefined, x: x + (T.origin[0] / 4) * s, y: y + (T.origin[1] / 4) * s, H: (T.Hpx / 4) * s, pose: {}, id }); };
function pairRow(F, title, views, s, gap) {
  g += label(title, 30, Y + 40); Y += 60;
  let X = 30, hMax = 0; const top = Y;
  for (const v of views) { const c = crop(F, v, X, top, s, "c" + F.name + v); g += c.svg; hMax = Math.max(hMax, c.h); X += c.w + gap; }
  g += label("sheet", W - 130, top + 30, 20) + label("coded", W - 130, top + hMax + 40, 20);
  X = 30;
  for (const v of views) { const c = crop(F, v, X, top, s, "d" + F.name + v), T = loadTraced(F.dir, v);
    if (!F.close.includes(v)) g += `<line x1="${X}" x2="${X + c.w}" y1="${top + hMax + 10 + (T.origin[1] / 4) * s}" y2="${top + hMax + 10 + (T.origin[1] / 4) * s}" stroke="#b99779" stroke-width="2.5"/>`;
    g += coded(F, v, X, top + hMax + 10, s, "k" + F.name + v); X += c.w + gap; }
  Y = top + 2 * hMax + 30;
  g += `<line x1="20" x2="${W - 20}" y1="${Y}" y2="${Y}" stroke="#d8b894" stroke-width="2"/>`;
}
for (const k of Object.keys(FIG)) {
  const F = FIG[k];
  pairRow(F, `${F.name} turnaround: the sheet (top) and the coded ${F.name} (bottom), same scale`, F.turn, 1.6, 200);
  pairRow(F, `${F.name} action keys from the sheet (walk, sit, gesture)`, F.keys, 2.0, 160);
  pairRow(F, `${F.name} expressions: the sheet's four heads`, F.close, 2.1, 120);
  g += label(`${F.name} walk key held (the 4-key walk comes from the Codex panel) and acting on the rig: blink, talk, look down, head tilt`, 30, Y + 40); Y += 60;
  { const H = 62, fy = Y + H * 7.0;
    for (let i = 0; i < 4; i++) g += F.draw({ view: "walk", x: 140 + i * 230, y: fy, H, pose: F.walk(i / 4), id: F.name + "w" + i }) + label("walk " + i / 4, 90 + i * 230, fy + 30, 18);
    const acts = [["tq", { ground: true, blink: 1 }, "blink"], ["tq", { ground: true, mouth: 0.8, head: 3 }, "talk"], ["tq", { ground: true, neck: -8, head: -12, torso: -3 }, "look down"], ["front", { ground: true, head: 7, neck: 3 }, "tilt"]];
    acts.forEach(([v, p, t], i) => { const x = 1180 + i * 290; g += F.draw({ view: v, x, y: fy, H, pose: p, id: F.name + "a" + i }) + label(t, x - 50, fy + 30, 18); });
    g += `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`; Y = fy + 50; }
  g += `<line x1="10" x2="${W - 10}" y1="${Y}" y2="${Y}" stroke="#a07050" stroke-width="4"/>`; Y += 10;
}
const Ht = Math.ceil(Y + 10);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/tt-proof-`) + "/p.html";
writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" });
await pg.screenshot({ path: OUT });
await b.close();
execFileSync("python3", ["-I", "-c", "import cv2,sys; i=cv2.imread(sys.argv[1]); h=int(i.shape[0]*1600/i.shape[1]); cv2.imwrite(sys.argv[2], cv2.resize(i,(1600,h),interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])", OUT, OUT.replace(/\.png$/, ".jpg")]);
console.log("wrote", OUT, W + "x" + Ht);

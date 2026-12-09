// Crime bases proof sheet: the lean + compact base bodies, traced from the bases sheet and rigged (lean.mjs, compact.mjs).
//   node tools/svg2d/lib/crime/cast/traced/bases-proof.mjs [out.png]   -> /mnt/project-files/videos/old-cartoon/crime-base/bases-traced.png (+ a 1600 px jpg)
// Rows: 1 turnaround (the sheet above, the coded body below, same scale, lean left / compact right) | 2 rig poses (lean, compact) | 3 look demo
// (look.body w 0.85 / 1.15 and h 0.9 / 1.1, recolour via look.colors, head swap: lean + the Talker's traced head, compact + the Teller's).
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { drawLean, talkerHead, tellerHead } from "./lean.mjs";
import { drawCompact } from "./compact.mjs";
import { loadTraced } from "../../../folklore/cast/traced.mjs";
import { headSkin } from "../heads.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");

const OUT = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-base/bases-traced.png";
const SHEET = "file:///mnt/project-files/base-crime/sheets/ref-C-bases-x4.png";   // linked, not inlined (the x4 sheet is large)
const BASES = {
  lean: { draw: drawLean, dir: new URL("../trace/lean/", import.meta.url), cfg: JSON.parse(readFileSync(new URL("../trace/lean-seeds.json", import.meta.url))) },
  compact: { draw: drawCompact, dir: new URL("../trace/compact/", import.meta.url), cfg: JSON.parse(readFileSync(new URL("../trace/compact-seeds.json", import.meta.url))) },
};
const PAPER = "#fdf1e3", INK = "#4a3228", W = 2400;
let g = "", Y = 0;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const rule = (y) => `<line x1="20" x2="${W - 20}" y1="${y}" y2="${y}" stroke="#d8b894" stroke-width="2"/>`;

// 1. turnaround: crop = the sheet's view box (x4 px) at s screen px per x4 px; the coded body stands where the sheet drew it
const S = 0.5, VIEWS = ["front", "tq", "profile", "back"];
g += label("Turnaround: the bases sheet (top) and the coded bodies (bottom), same scale. Lean left, compact right.", 30, Y + 36); Y += 56;
let hMax = 0;
for (const [bi, [name, B]] of Object.entries(BASES).entries()) hMax = Math.max(hMax, ...VIEWS.map((v) => (B.cfg.views[v].box[3] - B.cfg.views[v].box[1]) * 4 * S));
for (const [bi, [name, B]] of Object.entries(BASES).entries()) {
  let X = 30 + bi * 1200;
  g += label(name, X, Y + 6, 22);
  for (const v of VIEWS) {
    const [bx, by, bx1, by1] = B.cfg.views[v].box, w = (bx1 - bx) * 4 * S, h = (by1 - by) * 4 * S, T = loadTraced(B.dir, v);
    const id = `${name}${v}`;
    g += `<clipPath id="c${id}"><rect x="${X}" y="${Y + 14}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#c${id})"><image href="${SHEET}" x="${X - bx * 4 * S}" y="${Y + 14 - by * 4 * S}" width="${1536 * 4 * S}" height="${1024 * 4 * S}"/></g>`;
    const top = Y + 14 + hMax + 10, fy = top + T.origin[1] * S;
    g += `<line x1="${X}" x2="${X + w}" y1="${fy}" y2="${fy}" stroke="#d8b894" stroke-width="1.5"/>`;
    g += B.draw({ view: v, x: X + T.origin[0] * S, y: fy, H: T.Hpx * S, id: "k" + id });
    X += w + 24;
  }
}
Y += 14 + 2 * hMax + 40; g += rule(Y);

// 2. rig poses: the sheet's drawing moved by joint angles (angles in degrees, y up, + = counter-clockwise)
const H = 58, CELL = 290, FLOOR = (y) => y + H * 7.8;
const POSES = {
  lean: [
    ["tq", { ground: true }, "rest"],
    ["tq", { ground: true, armN: -80, foreN: -10 }, "arm raised"],
    ["tq", { ground: true, head: 18, neck: 6 }, "head turn"],
    ["tq", { ground: true, thighN: 14, shinN: -4, footN: -10, thighF: -12, shinF: -6, footF: 10, armN: 20, armF: -22 }, "step"],
    ["front", { ground: true, armN: 10, foreN: 70, head: -9, neck: -3 }, "hand to chest"],
    ["profile", { ground: true, armN: 38, foreN: 42, torso: 3 }, "reach"],
    ["front", { ground: true, torso: 7, head: -10, armF: 40, foreF: -20 }, "lean + arm out"],
    ["back", { ground: true, armF: 120, foreF: 15, head: 14 }, "from behind"],
  ],
  compact: [
    ["tq", { ground: true }, "rest"],
    ["tq", { ground: true, armN: -80, foreN: -10 }, "arm raised"],
    ["tq", { ground: true, head: 18, neck: 6 }, "head turn"],
    ["tq", { ground: true, thighN: 14, shinN: -4, footN: -10, thighF: -12, shinF: -6, footF: 10, armN: 20, armF: -22 }, "step"],
    ["front", { ground: true, armN: 10, foreN: 70, head: -9, neck: -3 }, "hand to chest"],
    ["tq", { ground: true, armN: 42, foreN: 38, torso: 3 }, "reach (tq)"],
    ["front", { ground: true, torso: 7, head: -10, armF: 40, foreF: -20 }, "lean + arm out"],
    ["back", { ground: true, armF: 120, foreF: 15, head: 14 }, "from behind"],
  ],
};
g += label("Rig poses on the sheet's drawings (arm raised, head turn, step, hand to chest, reach, lean, from behind)", 30, Y + 40); Y += 56;
for (const [name, B] of Object.entries(BASES)) {
  const fy = FLOOR(Y);
  g += label(name, 20, Y + 18, 20) + `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#d8b894" stroke-width="1.5"/>`;
  POSES[name].forEach(([v, p, t], i) => { g += B.draw({ view: v, x: 150 + i * CELL, y: fy, H, pose: p, id: `${name}p${i}` }) + label(t, 80 + i * CELL, fy + 26, 17); });
  Y = fy + 40;
}
g += rule(Y);

// 3. look demo: body size, recolour, head swap
const LOOKS = {
  lean: [["tq", {}, "sheet look"], ["tq", { body: { w: 0.85 } }, "w 0.85"], ["tq", { body: { w: 1.15 } }, "w 1.15"], ["tq", { body: { h: 0.9 } }, "h 0.9"], ["tq", { body: { h: 1.1 } }, "h 1.1"],
    ["tq", { colors: { jacket: "#3b4f6b", collar: "#e9e4d6", boot: "#2c2420" } }, "recolour"],
    ["tq", { head: talkerHead, colors: { skin: headSkin("talker") } }, "+ Talker head (tq)"], ["front", { head: talkerHead, colors: { skin: headSkin("talker") } }, "front"]],
  compact: [["tq", {}, "sheet look"], ["tq", { body: { w: 0.85 } }, "w 0.85"], ["tq", { body: { w: 1.15 } }, "w 1.15"], ["tq", { body: { h: 0.9 } }, "h 0.9"], ["tq", { body: { h: 1.1 } }, "h 1.1"],
    ["tq", { colors: { vest: "#5f7a58", leg: "#4b4a55", sleeve: "#f0dcc0", boot: "#2c2420" } }, "recolour"],
    ["tq", { head: tellerHead, colors: { skin: headSkin("teller") } }, "+ Teller head (tq)"], ["profile", { head: tellerHead, colors: { skin: headSkin("teller") } }, "profile"]],
};
g += label("Look layer: look.body w 0.85 / 1.15, h 0.9 / 1.1 (the head keeps its size), look.colors recolour, look.head swap (Talker on lean, Teller on compact)", 30, Y + 40); Y += 56;
for (const [name, B] of Object.entries(BASES)) {
  const fy = FLOOR(Y);
  g += label(name, 20, Y + 18, 20) + `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#d8b894" stroke-width="1.5"/>`;
  LOOKS[name].forEach(([v, look, t], i) => { g += B.draw({ view: v, x: 150 + i * CELL, y: fy, H, look, id: `${name}l${i}` }) + label(t, 60 + i * CELL, fy + 26, 17); });
  Y = fy + 40;
}

const Ht = Math.ceil(Y + 10);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/bases-proof-`) + "/p.html";
writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" });
await pg.waitForTimeout(800);
mkdirSync(new URL(".", `file://${OUT}`).pathname, { recursive: true });
await pg.screenshot({ path: OUT });
await b.close();
execFileSync("python3", ["-I", "-c", "import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGB'); w,h=im.size; im.resize((1600,round(h*1600/w)),Image.LANCZOS).save(sys.argv[2],quality=90)", OUT, OUT.replace(/\.png$/, "-1600.jpg")]);
console.log("wrote", OUT, W + "x" + Ht);

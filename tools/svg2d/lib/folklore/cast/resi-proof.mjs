// Resi proof sheet: her model sheet next to the traced + rigged Resi at the same scale, then her moving.
//   node tools/svg2d/lib/folklore/cast/resi-proof.mjs [tag]   -> /mnt/project-files/base-folklore/resi-proof-<tag>.png
// Rows: 1 turnaround (sheet above, coded below) | 2 action keys (sheet above, coded below) | 3 the four heads (sheet above,
// coded below) | 4 walk cycle (8 phases) | 5 acting on the rig: blink, talk, hands together, look down, tilt, profile arm, from behind (poses the sheet does not draw need new sheet panels)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawResi, walkPose } from "./resi.mjs";
import { loadTraced } from "./traced.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");

const tag = process.argv[2] || "traced-v1", DIR = "/mnt/project-files/base-folklore", OUT = process.argv[3] || `${DIR}/resi-proof-${tag}.png`;
const cfg = JSON.parse(readFileSync(new URL("./trace/resi-seeds.json", import.meta.url)));
const TR = new URL("./trace/resi/", import.meta.url);
const sheet = `file://${DIR}/sheets/resi-sheet-x4.png`;   // linked, not inlined (the x4 sheet is large); page loads from a file
const PAPER = "#faede0", INK = "#6a3b2a";
const W = 2400; let g = "", Y = 0;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
// one sheet crop (box in sheet px) at scale s, placed at (x, y)
const crop = (v, x, y, s, id) => { const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * s, h = (by1 - by) * s;
  return { w, h, svg: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><image href="${sheet}" x="${x - bx * s}" y="${y - by * s}" width="${1536 * s}" height="${1024 * s}"/></g>` }; };
// the coded figure drawn where the sheet drew it: origin (x4 crop px) -> screen
const coded = (v, x, y, s, pose = {}, id) => { const T = loadTraced(TR, v), view = /^p\d$/.test(v) ? "close" : v;
  const expr = { p1: "smile", p2: "soft", p3: "worried", p4: "surprised" }[v];
  return drawResi({ view, expr, x: x + (T.origin[0] / 4) * s, y: y + (T.origin[1] / 4) * s, H: (T.Hpx / 4) * s, pose, id }); };

function pairRow(title, views, s, gap) {
  g += label(title, 30, Y + 40); Y += 60;
  let X = 30, hMax = 0; const top = Y;
  for (const v of views) { const c = crop(v, X, top, s, "c" + v); g += c.svg; hMax = Math.max(hMax, c.h); X += c.w + gap; }
  g += label("sheet", W - 130, top + 30, 20) + label("coded", W - 130, top + hMax + 40, 20);
  X = 30;
  for (const v of views) { const c = crop(v, X, top, s, "d" + v), T = loadTraced(TR, v);
    if (!/^p\d$/.test(v)) g += `<line x1="${X}" x2="${X + c.w}" y1="${top + hMax + 10 + (T.origin[1] / 4) * s}" y2="${top + hMax + 10 + (T.origin[1] / 4) * s}" stroke="#a5806a" stroke-width="3"/>`;
    g += coded(v, X, top + hMax + 10, s, {}, "k" + v); X += c.w + gap; }
  Y = top + 2 * hMax + 30;
  g += `<line x1="20" x2="${W - 20}" y1="${Y}" y2="${Y}" stroke="#d8b894" stroke-width="2"/>`;
}
pairRow("Turnaround: the sheet (top) and the coded Resi (bottom), same scale", ["front", "tq", "profile", "back"], 2.6, 160);
pairRow("Action keys from the sheet", ["walk", "sit", "rope"], 2.2, 120);
pairRow("Expressions: the sheet's four heads", ["p1", "p2", "p3", "p4"], 2.0, 120);

// walk cycle
g += label("Walk cycle on the walk key (8 phases, feet held on the floor)", 30, Y + 40); Y += 60;
{ const H = 100, fy = Y + H * 4.5;
  g += `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#a5806a" stroke-width="3"/>`;
  for (let i = 0; i < 8; i++) g += drawResi({ view: "walk", x: 170 + i * 290, y: fy, H, pose: walkPose(i / 8), id: "w" + i });
  Y = fy + 30; }
g += `<line x1="20" x2="${W - 20}" y1="${Y}" y2="${Y}" stroke="#d8b894" stroke-width="2"/>`;

// acting on the rig
g += label("Acting on the rig: blink, talk, hands together, look down, tilt, profile arm, from behind (poses the sheet does not draw need new sheet panels)", 30, Y + 40); Y += 60;
{ const H = 100, fy = Y + H * 4.9;
  g += `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#a5806a" stroke-width="3"/>`;
  const acts = [["tq", { ground: true, blink: 1 }, "blink"], ["tq", { ground: true, mouth: 0.8 }, "talk"],
    ["front", { ground: true, armN: 12, foreN: 8, armF: -12, foreF: -8, head: -4 }, "hands together"],
    ["tq", { ground: true, neck: -8, head: -10, torso: -3 }, "look down"],
    ["front", { ground: true, head: 7, neck: 3, mouth: 0.4 }, "tilt + talk"],
    ["profile", { ground: true, head: -6, armN: 10, foreN: 8 }, "profile, arm"],
    ["back", { ground: true, head: -6, braidN: 5, braidF: 5 }, "from behind"]];
  acts.forEach(([v, p, t], i) => { g += drawResi({ view: v, x: 170 + i * 320, y: fy, H, pose: p, id: "a" + i }) + label(t, 110 + i * 320, fy + 34, 20); });
  Y = fy + 50; }

const Ht = Math.ceil(Y + 10);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/resi-proof-`) + "/p.html";
writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" });
await pg.screenshot({ path: OUT });
await b.close();
console.log("wrote", OUT, W + "x" + Ht);

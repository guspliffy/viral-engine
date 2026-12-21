// Kelpie close-up heads proof: each head beside its sheet crop. Columns: the sheet (K2 / K2-b) | coded, sheet colours, t = 0 | coded, film colours, t = 1.5 (mane drift).
//   node tools/svg2d/lib/folklore/cast/kelpie-heads-proof.mjs [tag]   -> /mnt/project-files/base-folklore/kelpie-cast/kelpie-heads-proof-<tag>.png (+ .small.jpg, <= 1200 px)
// Macros: column 3 is drawn at H x ZOOM, the scale a shot uses (columns 1-2 are 1:1 with the sheet).
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { drawKelpieHead, NAMES, ZOOM } from "./kelpie-heads.mjs";
import { loadTraced } from "./traced.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const tag = process.argv[2] || "v1", DIR = "/mnt/project-files/base-folklore/kelpie-cast", OUT = `${process.env.PROOF_DIR || DIR}/kelpie-heads-proof-${tag}.png`;
const cfg = JSON.parse(readFileSync(new URL("./trace/kelpie-heads-seeds.json", import.meta.url)));
const TR = new URL("./trace/kelpie-heads/", import.meta.url), sheet = `file://${DIR}/K2-heads-x4-prep.png`;
const PAPER = "#faede0", INK = "#6a3b2a", W = 1800, CW = 590, LAB = { soft: "K2 1 soft", flat: "K2 2 flat, ears pinned", low: "K2 3 lowered 3/4", front: "K2-b 4 front, flat", eye: "K2 5 eye macro", muzzle: "K2 6 muzzle macro" };
let g = "", Y = 0;
const label = (t, x, y, sz = 22) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
for (const v of NAMES) {
  const [bx, by, bx1, by1] = cfg.views[v].box.map((n) => n * 4), s = CW / Math.max(bx1 - bx, 1), w = (bx1 - bx) * s, h = (by1 - by) * s, T = loadTraced(TR, v), top = Y + 34;
  g += label(LAB[v], 10, Y + 26);
  const cell = (i, svgFn) => { const X = 10 + i * (CW + 10); return `<clipPath id="c${v}${i}"><rect x="${X}" y="${top}" width="${w}" height="${h}"/></clipPath><rect x="${X}" y="${top}" width="${w}" height="${h}" fill="${PAPER}"/><g clip-path="url(#c${v}${i})">${svgFn(X)}</g>`; };
  const at = (X) => [X + (T.origin[0] - bx) * s, top + (T.origin[1] - by) * s];
  g += cell(0, (X) => `<image href="${sheet}" x="${X - bx * s}" y="${top - by * s}" width="${6144 * s}" height="${4096 * s}"/>`);
  g += cell(1, (X) => { const [ox, oy] = at(X); return drawKelpieHead(v, ox, oy, T.Hpx * s, { palette: "sheet", zoom: false, id: v + "a", t: 0 }); });
  g += cell(2, (X) => { const [ox, oy] = at(X); const Z = ZOOM[v] ?? 1; return drawKelpieHead(v, ox, oy, (T.Hpx * s) / Z, { t: 1.5, id: v + "b" }); });
  Y = top + h + 12;
}
const Ht = Math.ceil(Y + 6);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/kh-proof-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
console.log("wrote", OUT, W + "x" + Ht);
execFileSync("python3", ["-c", `import cv2;im=cv2.imread('${OUT}');s=1200/max(im.shape[:2]);cv2.imwrite('${OUT.replace(".png", ".small.jpg")}',cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA))`]);

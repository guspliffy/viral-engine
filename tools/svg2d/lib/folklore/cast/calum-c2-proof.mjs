// Calum C2 proof: each drawing (sheet crop left, coded right) + head-nod pose row. node tools/svg2d/lib/folklore/cast/calum-c2-proof.mjs [out.png]
// -> /mnt/project-files/base-folklore/kelpie-cast/calum-c2-proof-v3.png (<=1800 px) + .small.jpg (1200 px). Static keys: no limbs logged; the gate runs anyway.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawCalumC2, VIEWS } from "./calum-c2.mjs";
import { loadTraced } from "./traced.mjs";
import { judge as armJudge } from "../../../armcheck.mjs";
import { judge as legJudge } from "../../../legcheck.mjs";
const DIR = "/mnt/project-files/base-folklore", TR = new URL("./trace/calum-c2/", import.meta.url);
const cfg = JSON.parse(readFileSync(new URL("./trace/calum-c2-seeds.json", import.meta.url)));
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const OUT = process.argv[2] || `${DIR}/kelpie-cast/calum-c2-proof-v3.png`; mkdirSync(`${DIR}/kelpie-cast`, { recursive: true });
const sheet = `file://${DIR}/sheets/kelpie/C2-x4.png`, W = 1200, INK = "#6a3b2a";
let g = "", Y = 0, X = 0; const log = [];
const label = (t, x, y, sz = 18) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const gate = (v, pose) => { globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; drawCalumC2({ view: v, x: 0, y: 0, H: 90, pose: { ground: true, ...pose }, id: "g" });
  const A = globalThis.__ARMLOG, L = globalThis.__LEGLOG; globalThis.__ARMLOG = globalThis.__LEGLOG = null; const F = [];
  for (const a of A) F.push(...armJudge(a)); for (const l of L) F.push(...legJudge(l)); log.push(`${F.length ? "FAIL" : "ok  "} ${v} ${JSON.stringify(pose)} arms ${A.length} legs ${L.length}`); return !F.length; };
// one row per drawing, three cells of CW px: sheet crop | coded drawing | coded with a head nod. Scale per drawing so the sheet crop fills a cell.
const CW = 400; let rowsInfo = [];
for (const v of VIEWS) {
  const [bx, by, bx1, by1] = cfg.views[v].box, T = loadTraced(TR, v), S = Math.min(CW / (bx1 - bx), 1.9), w = (bx1 - bx) * S, h = (by1 - by) * S, k = (T.Hpx / 4) * S;
  const ox = (CW - w) / 2; X = 0;
  g += `<rect x="0" y="${Y}" width="${W}" height="${h + 24}" fill="${rowsInfo.length % 2 ? "#fcdfc0" : "#fde3c6"}"/>`;
  const y0 = Y + 24;
  g += `<clipPath id="c${v}"><rect x="${ox}" y="${y0}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#c${v})"><image href="${sheet}" x="${ox - bx * S}" y="${y0 - by * S}" width="${1536 * S}" height="${1024 * S}"/></g>`;
  g += drawCalumC2({ view: v, x: CW + ox + (T.origin[0] / 4) * S, y: y0 + (T.origin[1] / 4) * S, H: k, id: "k" + v });
  const hp = { head: 8, neck: 3 }; gate(v, {}); if (gate(v, hp)) g += drawCalumC2({ view: v, x: 2 * CW + ox + (T.origin[0] / 4) * S, y: y0 + (T.origin[1] / 4) * S, H: k, pose: hp, id: "n" + v });
  g += label(`${v}  (sheet | coded | head nod 8 / neck 3)  x${S.toFixed(2)}`, 6, Y + 17, 15);
  rowsInfo.push([Y, h + 24]); Y += h + 24 + 6;
}
let rowH = -6;
const Ht = Math.ceil(Y);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="#fcdfc0"/>${g}</svg>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/calum-c2-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
const { spawnSync } = await import("node:child_process");
{ spawnSync("python3", ["-c", `import cv2;i=cv2.imread("${OUT}");s=1200/max(i.shape[:2]) if max(i.shape[:2])>1200 else 1;cv2.imwrite("${OUT.replace(/\.png$/, ".small.jpg")}",cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,88])`]); }
writeFileSync(OUT.replace(/\.png$/, ".rows.json"), JSON.stringify(rowsInfo));
spawnSync("python3", [new URL("./trace/calum-c2/parts.py", import.meta.url).pathname, OUT]);
console.log(log.join("\n")); console.log("wrote", OUT, W + "x" + Ht);

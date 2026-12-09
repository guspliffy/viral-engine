// Calum C2 proof: each drawing (sheet crop left, coded right) + head-nod pose row. node tools/svg2d/lib/folklore/cast/calum-c2-proof.mjs [out.png]
// -> /mnt/project-files/base-folklore/kelpie-cast/calum-c2-proof-v1.png (<=1800 px) + .small.jpg (1200 px). Static keys: no limbs logged; the gate runs anyway.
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
const OUT = process.argv[2] || `${DIR}/kelpie-cast/calum-c2-proof-v1.png`; mkdirSync(`${DIR}/kelpie-cast`, { recursive: true });
const sheet = `file://${DIR}/sheets/kelpie/C2-x4.png`, W = 1800, S = 0.62, INK = "#6a3b2a";
let g = "", Y = 10; const log = [];
const label = (t, x, y, sz = 18) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const gate = (v, pose) => { globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; drawCalumC2({ view: v, x: 0, y: 0, H: 90, pose: { ground: true, ...pose }, id: "g" });
  const A = globalThis.__ARMLOG, L = globalThis.__LEGLOG; globalThis.__ARMLOG = globalThis.__LEGLOG = null; const F = [];
  for (const a of A) F.push(...armJudge(a)); for (const l of L) F.push(...legJudge(l)); log.push(`${F.length ? "FAIL" : "ok  "} ${v} ${JSON.stringify(pose)} arms ${A.length} legs ${L.length}`); return !F.length; };
// two rows of three: sheet crop, coded drawing, and a head-nod pose beside it
let X = 10, rowH = 0, n = 0;
for (const v of VIEWS) {
  const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * S, h = (by1 - by) * S, T = loadTraced(TR, v), k = (T.Hpx / 4) * S;
  if (X + 3 * w > W) { X = 10; Y += rowH + 30; rowH = 0; }
  g += `<clipPath id="c${v}"><rect x="${X}" y="${Y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#c${v})"><image href="${sheet}" x="${X - bx * S}" y="${Y - by * S}" width="${1536 * S}" height="${1024 * S}"/></g>`;
  g += drawCalumC2({ view: v, x: X + w + (T.origin[0] / 4) * S, y: Y + (T.origin[1] / 4) * S, H: k, id: "k" + v });
  const hp = { head: 8, neck: 3 }; gate(v, {}); if (gate(v, hp)) g += drawCalumC2({ view: v, x: X + 2 * w + (T.origin[0] / 4) * S, y: Y + (T.origin[1] / 4) * S, H: k, pose: hp, id: "n" + v });
  g += label(v, X + 4, Y + 18); rowH = Math.max(rowH, h); X += 3 * w + 20; n++;
}
const Ht = Math.ceil(Y + rowH + 20);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="#faede0"/>${g}</svg>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/calum-c2-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
{ const { spawnSync } = await import("node:child_process"); spawnSync("python3", ["-c", `import cv2;i=cv2.imread("${OUT}");s=1200/max(i.shape[:2]) if max(i.shape[:2])>1200 else 1;cv2.imwrite("${OUT.replace(/\.png$/, ".small.jpg")}",cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,88])`]); }
console.log(log.join("\n")); console.log("wrote", OUT, W + "x" + Ht);

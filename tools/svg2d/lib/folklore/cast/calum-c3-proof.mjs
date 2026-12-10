// Calum C3-b proof: run 1-4 + crawl, each coded drawing under its sheet crop, then the cycle strip, head nods / blink, and a line-up against the standing C1 Calum.
//   node tools/svg2d/lib/folklore/cast/calum-c3-proof.mjs [out.png]  -> /mnt/project-files/base-folklore/kelpie-cast/calum-c3-proof-v1.png (1800 px wide) + .partN.jpg (1200 px wide, <= 1500 tall)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { drawCalumC3, drawCalumAny, C3_VIEWS } from "./calum-c3.mjs";
import { loadTraced } from "./traced.mjs";

const DIR = "/mnt/project-files/base-folklore", TR = new URL("./trace/calum-c3/", import.meta.url);
const cfg = JSON.parse(readFileSync(new URL("./trace/calum-c3-seeds.json", import.meta.url)));
export const POSES = [   // what the shots need (POSES.md C3: shots 7, 9, 10, 36): the run cycle by holds, head nods, blink, the fall
  ["run1", { head: 0 }, "run 1 (contact)"], ["run2", {}, "run 2 (pass)"], ["run3", {}, "run 3 (contact)"], ["run4", {}, "run 4 (pass)"],
  ["run1", { head: 8, neck: 3 }, "run 1, head up"], ["run3", { head: -8, neck: -3 }, "run 3, head down"], ["run2", { blink: 1 }, "run 2, blink"],
  ["crawl", {}, "crawl"], ["crawl", { head: 8, neck: 4 }, "crawl, looks up"], ["crawl", { blink: 1 }, "crawl, blink"], ["crawl", { head: -10, neck: -4 }, "crawl, head down"],
];
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const OUT = process.argv[2] || `${DIR}/kelpie-cast/calum-c3-proof-v1.png`;
  mkdirSync(`${DIR}/kelpie-cast`, { recursive: true });
  const sheet = `file://${DIR}/sheets/kelpie/C3-b-x4.png`;   // 6684 x 3764 = 1671 x 941 sheet px
  const PAPER = "#faede0", INK = "#6a3b2a", W = 1800;
  let g = "", Y = 0;
  const label = (t, x, y, sz = 22) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
  const crop = (v, x, y, s, id) => { const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * s, h = (by1 - by) * s;
    return { w, h, svg: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><image href="${sheet}" x="${x - bx * s}" y="${y - by * s}" width="${1671 * s}" height="${941 * s}"/></g>` }; };
  const coded = (v, x, y, s, id) => { const T = loadTraced(TR, v);
    return drawCalumC3({ view: v, x: x + (T.origin[0] / 4) * s, y: y + (T.origin[1] / 4) * s, H: (T.Hpx / 4) * s, id }); };
  { const views = C3_VIEWS, s = 0.82, gap = 24; g += label("C3-b: the sheet (top) and the coded drawing (bottom), same scale", 20, 28); Y = 44;
    let X = 20, hMax = 0; const top = Y; for (const v of views) { const c = crop(v, X, top, s, "c" + v); g += c.svg; hMax = Math.max(hMax, c.h); X += c.w + gap; }
    X = 20; for (const v of views) { const c = crop(v, X, top, s, "d" + v), T = loadTraced(TR, v), fy = top + hMax + 10 + (T.origin[1] / 4) * s;
      g += `<line x1="${X}" x2="${X + c.w}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>` + coded(v, X, top + hMax + 10, s, "k" + v) + label(v, X + 4, top + hMax + 34, 16); X += c.w + gap; }
    Y = top + 2 * hMax + 24; g += `<line x1="20" x2="${W - 20}" y1="${Y}" y2="${Y}" stroke="#d8b894" stroke-width="2"/>`; }
  const log = [];
  function poseRow(title, list, H, cell, draw) {
    g += label(title, 20, Y + 28); Y += 40; const fy = Y + H * 3.5; let X = cell / 2 + 10;
    for (const [v, p, t] of list) {
      globalThis.__ARMLOG = []; globalThis.__LEGLOG = [];
      g += draw({ view: v, x: X, y: fy, H, pose: { ground: true, ...p }, id: "a" + log.length }) + label(t, X - cell / 2 + 4, fy + 24, 13);
      log.push(`${v} ${JSON.stringify(p)} arms ${globalThis.__ARMLOG.length} legs ${globalThis.__LEGLOG.length}`); globalThis.__ARMLOG = globalThis.__LEGLOG = null; X += cell;
    }
    g += `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`; Y = fy + 40;
  }
  poseRow("Run cycle by holds (swap the drawing on the beat) and head nods / blink", POSES.slice(0, 7), 70, 255, drawCalumAny);
  poseRow("Fall on hands and knees: head nods and blink", POSES.slice(7), 70, 255, drawCalumAny);
  { const row = [["tq", {}, "Calum stands (C1)"], ["run1", {}, "run 1"], ["run4", {}, "run 4"], ["crawl", {}, "crawl"], ["profile", {}, "stands, profile (C1)"]];
    poseRow("Line-up at one H (Calum 3.76 H standing, crown to sole; run = leaning)", row, 70, 330, drawCalumAny); }
  // the cuffs, boots, face and legs at 2x: the crops of the coded drawings the director checks
  function details(title, WIN, S) {
    g += label(title, 20, Y + 28); Y += 40;
    const hh = Math.max(...WIN.map((w) => w[4])) * S; let X = 20;
    for (const [v, cx, cy, w, h] of WIN) { const T = loadTraced(TR, v), [bx, by] = cfg.views[v].box, id = "w" + Math.round(X) + "_" + Math.round(Y), H = (T.Hpx / 4) * S;
      const win = (yy, inner) => `<clipPath id="${id}${yy}"><rect x="${X}" y="${yy}" width="${w * S}" height="${h * S}"/></clipPath><g clip-path="url(#${id}${yy})"><rect x="${X}" y="${yy}" width="${w * S}" height="${h * S}" fill="${PAPER}"/>${inner}</g>`;
      g += win(Y, `<image href="${sheet}" x="${X - cx * S}" y="${Y - cy * S}" width="${1671 * S}" height="${941 * S}"/>`);
      g += win(Y + hh + 10, drawCalumC3({ view: v, x: X + (bx + T.origin[0] / 4 - cx) * S, y: Y + hh + 10 + (by + T.origin[1] / 4 - cy) * S, H, id: "z" + id })); X += w * S + 16; }
    Y += 2 * hh + 30;
  }
  details("Legs at 1.3x (breeches in C1's brown, far leg 25 % darker, grey socks, boots): sheet row above, coded row below",
    [["run1", 62, 305, 350, 215], ["run2", 520, 290, 290, 235], ["run3", 850, 300, 350, 220], ["run4", 1295, 270, 320, 250]], 1.3);
  details("Cuffs, boot, face, crawl cuffs at 2.2x (closed rib cuffs; crawl: no hands)",
    [["run2", 480, 225, 100, 70], ["run2", 680, 335, 100, 85], ["run4", 1427, 104, 115, 100], ["run4", 1540, 170, 70, 70], ["run4", 1355, 400, 100, 85], ["crawl", 820, 805, 190, 80]], 2.2);
  const Ht = Math.ceil(Y + 10);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
  const tmp = mkdtempSync(`${tmpdir()}/calum-c3-proof-`) + "/p.html";
  writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
  await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
  { const { spawnSync } = await import("node:child_process"); spawnSync("python3", ["-c", `import cv2,math;i=cv2.imread("${OUT}");j=cv2.resize(i,None,fx=1200/i.shape[1],fy=1200/i.shape[1],interpolation=cv2.INTER_AREA);n=math.ceil(j.shape[0]/1500);h=math.ceil(j.shape[0]/n)\nfor k in range(n): cv2.imwrite("${OUT.replace(/\.png$/, "")}.part"+str(k+1)+".jpg",j[k*h:(k+1)*h],[cv2.IMWRITE_JPEG_QUALITY,90])`]); }
  console.log(log.join("\n")); console.log("wrote", OUT, W + "x" + Ht);
}

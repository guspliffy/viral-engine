// Proof sheets of the driver.  node bd-driver-proof.mjs <sheet,...>  -> out/bd-2/<sheet>.svg + .jpg
import fs from "node:fs"; import { createRequire } from "node:module";
import * as BD from "../../legend-bd-look.mjs"; import * as DR from "./bd-driver.mjs"; import * as DH from "./bd-driver-head.mjs";
const OUT = "/home/user/viral-engine/out/bd-2/", REF = "/home/user/viral-engine/storyboards/series/legend/balete-drive/design/ref/";
const jobs = [], all = (d) => d.back + d.body + d.front + d.hands, txt = (x, y, s, z = 18) => `<text x="${x}" y="${y}" font-size="${z}" fill="#fff" font-family="sans-serif">${s}</text>`;
const save = (name, W, H, body, sc = 1) => jobs.push({ name, W, H, sc, svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#24403f"/>${BD.defs()}${body}</svg>` });
const S = {
  quick: () => { const P = ["wheel", "bust", "rear", "profile", "stand", "behind", "handsPast"]; save("quick", 1890, 480, P.map((p, i) => `<svg x="${i * 270}" y="0" width="268" height="480" viewBox="0 0 1080 1920">${all(DR.driver(p, {}))}</svg>` + txt(i * 270 + 8, 20, p)).join("")); },
};
const which = (process.argv[2] ?? "quick").split(","); for (const n of which) { BD.resetIds(); DR.resetIds(); BD.mood("night"); S[n](); }
const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), tag = process.argv[3] ?? "";
for (const j of jobs) { fs.writeFileSync(OUT + j.name + ".svg", j.svg); const p = await b.newPage({ viewport: { width: Math.round(j.W * j.sc), height: Math.round(j.H * j.sc) } }); await p.goto("about:blank"); await p.setContent(`<body style="margin:0"><img src="data:image/svg+xml;base64,${Buffer.from(j.svg).toString("base64")}" style="width:${Math.round(j.W * j.sc)}px;display:block"></body>`); await p.waitForTimeout(150); await p.screenshot({ path: OUT + j.name + tag + ".jpg", type: "jpeg", quality: 86 }); await p.close(); console.log(j.name, j.W, j.H, (j.svg.length / 1024).toFixed(0) + " KB"); }
await b.close();

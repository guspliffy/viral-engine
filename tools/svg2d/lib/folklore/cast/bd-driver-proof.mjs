// Proof sheets of the driver.  node bd-driver-proof.mjs <sheet,...>  -> out/bd-2/<sheet>.svg + .jpg
import fs from "node:fs"; import { createRequire } from "node:module";
import * as BD from "../../legend-bd-look.mjs"; import * as DR from "./bd-driver.mjs"; import * as DH from "./bd-driver-head.mjs";
const OUT = "/home/user/viral-engine/out/bd-2/", REF = "/home/user/viral-engine/storyboards/series/legend/balete-drive/design/ref/";
const jobs = [], all = (d) => d.back + d.body + d.front + d.hands, txt = (x, y, s, z = 18) => `<text x="${x}" y="${y}" font-size="${z}" fill="#fff" font-family="sans-serif">${s}</text>`;
const save = (name, W, H, body, sc = 1) => jobs.push({ name, W, H, sc, svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#24403f"/>${BD.defs()}${body}</svg>` });
const neck = (h, k) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .2 * k},${y - .1 * k}L${x - .21 * k},${y + .4 * k}L${x + .21 * k},${y + .4 * k}L${x + .2 * k},${y - .1 * k}Z" fill="${BD.M.skinS}" stroke="${BD.E.ink}" stroke-width="${.02 * k}"/>`; };
const one = (o) => { const h = DH.driverHead(o); return h.back + neck(h, o.k) + h.front; };
const png = (f) => `data:image/jpeg;base64,${fs.readFileSync(REF + f).toString("base64")}`;
const crop = (f, X, Y, W, H, x0, y0, z) => { const id = BD.uid("c"); return `<clipPath id="${id}"><rect x="${X}" y="${Y}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id})"><image href="${png(f)}" x="${X - x0 * z}" y="${Y - y0 * z}" width="${1080 * z}" height="${1920 * z}"/></g>`; };
const S = {
  face: () => save("face", 1200, 660, crop("key-I1-v2.jpg", 0, 0, 600, 660, 480, 780, 1.1) + one({ x: 900, y: 1.1 * (1064 - 780), k: 451, yaw: 0, pitch: -6, expr: "eyesUp", sweat: .9, t: 1 })),
  views: () => { const Y = [-55, -35, -15, 0, 15, 35, 55, 75, 90, 110, 135, 180]; save("views", 1200, 620, Y.map((y, i) => one({ x: 100 + (i % 6) * 200, y: 145 + Math.floor(i / 6) * 310, k: 215, yaw: y, sweat: .5, t: 1 }) + txt(10 + (i % 6) * 200, 22 + Math.floor(i / 6) * 310, y)).join("")); },
  quick: () => { const P = ["wheel", "bust", "rear", "profile", "stand", "behind", "handsPast"]; save("quick", 1890, 480, P.map((p, i) => `<svg x="${i * 270}" y="0" width="268" height="480" viewBox="0 0 1080 1920">${all(DR.driver(p, {}))}</svg>` + txt(i * 270 + 8, 20, p)).join("")); },
};
const which = (process.argv[2] ?? "quick").split(","); for (const n of which) { BD.resetIds(); DR.resetIds(); BD.mood("night"); S[n](); }
const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), tag = process.argv[3] ?? "";
for (const j of jobs) { fs.writeFileSync(OUT + j.name + ".svg", j.svg); const p = await b.newPage({ viewport: { width: Math.round(j.W * j.sc), height: Math.round(j.H * j.sc) } }); await p.goto("about:blank"); await p.setContent(`<body style="margin:0"><img src="data:image/svg+xml;base64,${Buffer.from(j.svg).toString("base64")}" style="width:${Math.round(j.W * j.sc)}px;display:block"></body>`); await p.waitForTimeout(150); await p.screenshot({ path: OUT + j.name + tag + ".jpg", type: "jpeg", quality: 86 }); await p.close(); console.log(j.name, j.W, j.H, (j.svg.length / 1024).toFixed(0) + " KB"); }
await b.close();

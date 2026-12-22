// D2 proof sheets: node dr-gudrun-proof.mjs <sheet ...> [--out dir]   sheets: hands
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as DR from "../../legend-dr-look.mjs";
import * as DP from "../../legend-dr-plan.mjs";
import * as DH from "./dr-hands.mjs";
const { M } = DR;
const REF = new URL("../../../../../storyboards/series/legend/dark-river/design/ref/", import.meta.url).pathname;
export const key = (n) => "data:image/jpeg;base64," + readFileSync(`${REF}key-${n}.jpg`).toString("base64");
const txt = (s, x, y, z = 18, c = "#fff") => `<text x="${x}" y="${y}" font-family="Georgia" font-size="${z}" fill="${c}">${s}</text>`;
const cell = (x, y, w, h, inner, lab, bg, vb = `0 0 ${w - 4} ${h - 4}`) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb}"><rect x="-4000" y="-4000" width="9000" height="9000" fill="${bg ?? M.skyLow}"/>${inner}</svg>` + txt(lab, x + 6, y + 18, 15);
const grid = (L, cols, w, h, vb) => [cols * w, Math.ceil(L.length / cols) * h, L.map(([lab, inner, bg, v], i) => cell((i % cols) * w, Math.floor(i / cols) * h, w, h, inner, lab, bg, v ?? vb)).join("")];
export const SHEETS = {
  hands() {
    DR.mood("tender"); const L = [], w = 200, h = 190;
    for (const skin of ["g", "d"]) for (const p of DH.POSES) { const S = [-60, 190], q = p === "curl" ? { svg: `<ellipse cx="60" cy="105" rx="34" ry="62" fill="${M.blackD}"/>` + DH.hand(p, { x: 90, y: 105, ang: 0, k: 200, skin, u: 0.7 }).svg } : DH.limb(S, [70, 120], { k: 200, l: [0.5, 0.5], bend: 1, pose: p, ang: -10, skin, sleeve: skin === "d" ? "black" : "wool" }); L.push([p + " " + skin, q.svg]); }
    for (const [a, b] of [["rest", "reach"], ["open", "fist"], ["flat", "grip"]]) for (const u of [0.25, 0.5, 0.75]) L.push([`${a} > ${b} ${u}`, DH.limb([-60, 190], [70, 120], { k: 200, l: [0.5, 0.5], pose: a, to: b, u, ang: -10, skin: a === "flat" ? "d" : "g", sleeve: a === "flat" ? "black" : "coat" }).svg]);
    for (const u of [0.15, 0.3, 0.45, 0.6, 0.8, 1]) L.push([`curl ${u}`, `<ellipse cx="60" cy="105" rx="34" ry="62" fill="${M.blackD}"/>` + DH.hand("curl", { x: 90, y: 105, k: 200, skin: "d", u }).svg]);
    ["wool", "coat", "torn", "black", "bare"].forEach((sl, i) => [[[60, 40], [150, 130], -1], [[40, 60], [60, 150], -1], [[40, 60], [160, 60], 1]].forEach(([S, W, b], j) => L.push([`arm ${sl}`, DH.limb(S, W, { k: 85, sleeve: sl, bend: b, pose: ["rest", "fist", "reach"][j], skin: sl === "black" ? "d" : "g" }).svg])));
    return grid(L, 7, w, h);
  },
};
export const page = ([w, h, body], bg = "#20285f") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
if (process.argv[1]?.endsWith("dr-gudrun-proof.mjs")) {
  const { chromium } = createRequire("/opt/node-tools/node_modules/playwright/")("/opt/node-tools/node_modules/playwright"), av = process.argv.slice(2), oi = av.indexOf("--out"), out = oi >= 0 ? av.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/dark-river/sheets"; mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (const n of av) { DR.resetIds(); const S = SHEETS[n](), p = await b.newPage({ viewport: { width: Math.ceil(S[0]), height: Math.ceil(S[1]) } }), svg = page(S); await p.setContent(`<body style="margin:0">${svg}`); await p.screenshot({ path: `${out}/${n}.jpg`, type: "jpeg", quality: 86 }); await p.close(); console.log(n, S[0], S[1], Math.round(svg.length / 1024) + " KB"); }
  await b.close();
}

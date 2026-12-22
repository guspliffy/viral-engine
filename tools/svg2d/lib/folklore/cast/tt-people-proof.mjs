// Proof sheets of A2's files (tt-hands, tt-girls, tt-scarf, tt-gran).  node tt-people-proof.mjs <sheet[,sheet]> [mood]  -> out/tt-A2/<sheet>.svg + .jpg
import fs from "node:fs"; import { createRequire } from "node:module";
import * as TT from "../../legend-tt-look.mjs";
import * as HN from "./tt-hands.mjs";
const require = createRequire(import.meta.url), OUT = "/home/user/viral-engine/out/tt-A2/"; fs.mkdirSync(OUT, { recursive: true });
const pw = () => { for (const p of ["playwright", "/opt/node-tools/node_modules/playwright"]) try { return require(p); } catch {} throw new Error("no playwright"); };
let BR = null; const jobs = [];
export async function shoot(svg, file, W, H, s = 1) { BR ??= await pw().chromium.launch(); const pg = await BR.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: s }); await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`); await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await pg.close(); }
export const txt = (x, y, s, c = "#fff") => `<text x="${x}" y="${y}" font-size="17" fill="${c}" font-family="sans-serif">${s}</text>`;
export function save(name, W, H, body, bg) { const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg ?? "#5a5f9c"}"/>${TT.defs()}${body}</svg>`; fs.writeFileSync(OUT + name + ".svg", svg); jobs.push([svg, OUT + name + ".jpg", W, H]); console.log(name, W, H, (body.length / 1024).toFixed(0) + " KB"); }
const S = {
  hands: () => { let b = ""; const N = Object.keys(HN.HANDS); N.forEach((p, i) => { const x = 40 + (i % 7) * 165, y = 80 + Math.floor(i / 7) * 150; b += HN.hand(p, { x, y, k: 200, who: "mika", ang: 0 }).svg + HN.hand(p, { x, y: y + 330, k: 200, who: "mika", glove: true }).svg + txt(x - 20, y - 60, p); });
    [1, 1.5, 2, 3].forEach((st, i) => { b += HN.hand("open", { x: 50 + i * 150, y: 770, k: 200, who: "hana", stage: st }).svg; }); b += HN.hand("palmUp", { x: 660, y: 770, k: 200, who: "gran" }).svg;
    const A = [["coat", "mika", [120, 900], [140, 1200], "rest"], ["coat", "mika", [330, 920], [470, 1010], "point"], ["knit", "mika", [560, 900], [700, 1080], "holdEdge"], ["jacket", "gran", [820, 900], [900, 1120], "palmUp"], ["coat", "hana", [1010, 900], [1080, 1040], "flat"]];
    for (const [sl, who, f, t, p] of A) { const L = HN.limb({ from: f, wrist: t, pose: p, k: 200, who, sleeve: sl, bend: who === "gran" ? 1 : p === "rest" ? 1 : -1 }); b += L.under + L.arm + L.over; }
    save("hands", 1200, 1330, b); },
};
export { S };
if (process.argv[1]?.endsWith("tt-people-proof.mjs")) { const [, , which = "hands", md = "room"] = process.argv; for (const n of which === "all" ? Object.keys(S) : which.split(",")) { TT.resetIds(); TT.mood(md); S[n](); } for (const j of jobs) await shoot(...j); await BR?.close(); }

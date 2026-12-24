// What time is it?: PROOF of bv-heads.mjs, base/people/black-volga.mjs, bv-people.mjs.   node tools/svg2d/lib/folklore/cast/bv-people-proof.mjs [heads | look | lineup | poses | close | motion | ...] [--out dir]
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import * as BV from "../../legend-bv-look.mjs";
import * as BP from "../../legend-bv-plan.mjs";
import * as HD from "./bv-heads.mjs";
const args = process.argv.slice(2), OUT = args.includes("--out") ? args[args.indexOf("--out") + 1] : "/tmp/bvp/out"; mkdirSync(OUT, { recursive: true });
const HEAD = { lena: HD.lenaHead, old: HD.oldHead, tomek: HD.tomekHead, father: HD.fatherHead, grandpa: HD.grandpaHead, boy: HD.boyHead }, WHO = Object.keys(HEAD);
const lab = (x, y, s, z = 13) => `<text x="${x}" y="${y}" font-size="${z}" fill="#fff" stroke="#000" stroke-width="2.4" paint-order="stroke" font-family="sans-serif">${s}</text>`;
const wrap = (W, H, s, bg = "#5a6078") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${BV.defs()}<rect width="${W}" height="${H}" fill="${bg}"/>${s}</svg>`;
const head = (w, o) => { const h = HEAD[w]({ t: 0.7, seed: 3, ...o }); return h.back + h.front; };
const refUri = () => `data:image/jpeg;base64,${readFileSync(new URL("../../../../../storyboards/series/legend/black-volga/design/ref/key-i1-v2-clocks.jpg", import.meta.url)).toString("base64")}`;
const refCrop = (x, y, w, h, X, Y, H) => `<svg x="${X}" y="${Y}" width="${w * H / h}" height="${H}" viewBox="${x} ${y} ${w} ${h}"><image href="${refUri()}" width="675" height="1200"/></svg>`;
const SHEET = {
  look: () => { let s = refCrop(395, 430, 210, 260, 0, 0, 400); s += head("lena", { x: 500, y: 220, k: 280, yaw: -42, pitch: 8, expr: "helpful", snow: 0.5 }) + head("lena", { x: 830, y: 220, k: 280, yaw: -14, expr: "stopped", cap: false }); s += head("old", { x: 1080, y: 210, k: 230, yaw: 12, pitch: 6, expr: "tears", tears: 0.7 });
    WHO.forEach((w, i) => [16, 38, 85, 180].forEach((y, j) => { s += head(w, { x: 52 + ((i % 3) * 4 + j) * 100, y: 480 + Math.floor(i / 3) * 135, k: 88, yaw: y }); })); s += head("tomek", { x: 130, y: 860, k: 210, yaw: 30, expr: "puzzled" }) + head("father", { x: 390, y: 860, k: 210, yaw: 25, expr: "calm" }) + head("grandpa", { x: 650, y: 860, k: 210, yaw: 22, expr: "know" }) + head("boy", { x: 910, y: 870, k: 200, yaw: 12, expr: "beam" }) + head("boy", { x: 1110, y: 870, k: 150, yaw: -30, expr: "polite", hat: false }); return wrap(1200, 1000, s); },
  heads: () => { const c = 108; let s = "", y = 0; for (const w of WHO) { let i = 0; const put = (o, l) => { const x = (i % 11) * c + c / 2 + 4, yy = y + Math.floor(i / 11) * 116 + 64; s += head(w, { x, y: yy, k: 74, ...o }) + lab(x - c / 2 + 4, yy + 50, l, 11); i++; }; for (const v of [0, 35, 85, 135, 180, -85, -35]) put({ yaw: v, ...(w === "lena" ? { cap: v !== 35 && v !== 180 } : {}) }, `${w} ${v}`); for (const e of Object.keys(HD.EXPR[w])) put({ yaw: 16, expr: e, cap: false, tears: w === "old" && e === "tears" ? 0.8 : 0, hat: !["beam", "wonder"].includes(e) }, e); y += Math.ceil(i / 11) * 116; } return wrap(1200, y + 4, s); },
};
export async function shoot(list) {
  const { chromium } = createRequire("/home/user/viral-engine/")("playwright"), b = await chromium.launch(), p = await b.newPage();
  for (const [name, svg] of list) { const m = svg.match(/width="(\d+)" height="(\d+)"/), w = +m[1], h = +m[2], z = Math.min(1, 1200 / Math.max(w, h)); await p.setViewportSize({ width: Math.round(w * z), height: Math.round(h * z) }); await p.setContent(`<body style="margin:0">${svg.replace(/width="\d+" height="\d+"/, `width="${Math.round(w * z)}" height="${Math.round(h * z)}"`)}</body>`); await p.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 88 }); console.log(`${OUT}/${name}.jpg`, Math.round(svg.length / 1024), "KB svg"); }
  await b.close();
}
void BP;
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const w = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--out"), L = [];
  for (const q of w) { BV.resetIds(); BV.mood("eve"); const [n, a, b] = q.split(":"); L.push([`people-${q.replaceAll(":", "_")}`, SHEET[n](a && +a, b && +b)]); }
  await shoot(L);
}

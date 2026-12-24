// Proof sheets of designer P (Nami, Grandpa: heads, bodies, moves). node fy-people-proof.mjs <turnN|turnG|facesN|facesG|people|moves|motion|kb> <out name> [option ...]      writes out/fy-P/<name>.svg + .jpg
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
const R = "/home/user/viral-engine/", OUT = R + "out/fy-P/", REF = R + "storyboards/series/legend/ladle/design/ref/", { M } = FY;
const label = (x, y, s, z = 20) => `<text x="${x}" y="${y}" font-family="Arial" font-size="${z}" fill="#dfe8ee">${s}</text>`, img = (f, x, y, w, h) => `<image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
export async function shot(name, W, H, body, scale = 1) {
  mkdirSync(OUT, { recursive: true }); const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${body}</svg>`; writeFileSync(OUT + name + ".svg", svg);
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } });
  await p.setContent(`<body style="margin:0">${svg.replace(/^<svg /, `<svg style="width:${Math.round(W * scale)}px;height:${Math.round(H * scale)}px;display:block" `)}</body>`); await p.screenshot({ path: OUT + name + ".jpg", type: "jpeg", quality: 88 }); await b.close(); console.log(name, W, H, (svg.length / 1024).toFixed(0) + " KB");
}
const bg = (W, H, c = "#53616a") => `<rect width="${W}" height="${H}" fill="${c}"/>`;
const load = async (n) => (await import(n));
const turn = async (who, name) => { const H = who === "nami" ? (await load("./fy-nami.mjs")).namiHead : (await load("./fy-gran.mjs")).granHead; FY.resetIds(); FY.mood("lamp"); let s = bg(1500, 1240), mx = 0; const L = [0, 25, 40, 65, 85, 110, 130, 155, 180, -40, -85, -130, -160].map((y) => [y, 0]).concat([[0, -30], [0, 30], [40, 25], [40, -25], [85, 25], [180, 25], [0, 0, 20]]);
  L.forEach(([yaw, pitch, roll], i) => { const h = H({ x: 150 + (i % 5) * 300, y: 170 + Math.floor(i / 5) * 305, k: 220, yaw, pitch, roll, t: 0.3, blink: 0, log: false }), v = h.back + h.front; mx = Math.max(mx, v.length); s += v + label(20 + (i % 5) * 300, 30 + Math.floor(i / 5) * 305, `${yaw} / ${pitch}`); }); console.log("head", (mx / 1024).toFixed(1), "KB"); await shot(name, 1500, 1240, s, 0.8); };
const faces = async (who, name) => { const m = who === "nami" ? await load("./fy-nami.mjs") : await load("./fy-gran.mjs"), H = m.namiHead ?? m.granHead, X = m.GRAN_EXPR ?? m.NAMI_EXPR; FY.resetIds(); FY.mood("lamp"); const N = Object.keys(X), cols = 6, rows = Math.ceil(N.length / cols); let s = bg(1680, rows * 320); N.forEach((n, i) => { const h = H({ x: 140 + (i % cols) * 280, y: 170 + Math.floor(i / cols) * 320, k: 240, yaw: [-14, 18, 0, 30][i % 4], expr: n, t: 0.3 + i, blink: 0, wet: /drench|strain|shout|urgent/.test(n) ? 1 : 0, log: false }); s += h.back + h.front + label(10 + (i % cols) * 280, 24 + Math.floor(i / cols) * 320, n); }); await shot(name, 1680, rows * 320, s, 0.7); };
const T = { turnN: (n) => turn("nami", n), turnG: (n) => turn("gran", n), facesN: (n) => faces("nami", n), facesG: (n) => faces("gran", n) };
export { label, img, bg, FP, existsSync };
async function main() { const [, , what, name = what, ...rest] = process.argv; const X = existsSync(new URL("./fy-people-sheets.mjs", import.meta.url)) ? (await import("./fy-people-sheets.mjs")).SHEETS : {}; await (T[what] ?? X[what])(name, ...rest); }
if (process.argv[1]?.endsWith("fy-people-proof.mjs")) main().catch((e) => { console.error(e); process.exit(1); });

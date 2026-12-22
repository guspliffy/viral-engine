// proof sheets for dr-heads.mjs + dr-sister.mjs: node dr-heads-proof.mjs <sheet|all> [outdir]      sheets: gudrun, sister, poses, motion
import { createRequire } from "node:module"; import { readFileSync, writeFileSync, existsSync } from "node:fs"; import { fileURLToPath } from "node:url";
import * as DR from "../../legend-dr-look.mjs"; import * as H from "./dr-heads.mjs";
const { chromium } = createRequire(import.meta.url)("/opt/node-tools/node_modules/playwright"), REF = fileURLToPath(new URL("../../../../../storyboards/series/legend/dark-river/design/ref/", import.meta.url));
const [, , what = "all", OUT = "/tmp"] = process.argv, img = (i, x, y, k) => `<image href="data:image/jpeg;base64,${readFileSync(REF + `key-I${i}.jpg`).toString("base64")}" x="${x}" y="${y}" width="${1080 * k}" height="${1920 * k}"/>`;
async function sheet(name, W, HH, s, long = 1200) { const f = Math.min(1, long / Math.max(W, HH)), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * f), height: Math.round(HH * f) } }); await p.setContent(`<body style="margin:0;background:#1c1f4a"><svg xmlns="http://www.w3.org/2000/svg" width="${W * f}" height="${HH * f}" viewBox="0 0 ${W} ${HH}">${DR.defs()}${s}</svg>`); await p.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 90 }); await b.close(); console.log(name, W, HH, Math.round(s.length / 1024) + " KB"); }
const lab = (t, x = 8, y = 22) => `<text x="${x}" y="${y}" font-size="18" font-family="sans-serif" fill="#fff">${t}</text>`, cell = (x, y, w, h, s, t = "", bg = DR.M.sky2) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="0 0 ${w - 4} ${h - 4}"><rect width="${w}" height="${h}" fill="${bg}"/>${s}${lab(t)}</svg>`;
// a stand-in neck + shoulders so the head never floats on the sheet
const bust = (h, k, x, y, col, yaw) => { const [nx, ny] = h.at.neckTop, w = .125 * k, cx = nx - Math.sin(yaw * Math.PI / 180) * .05 * k, P = [[nx - w, ny - .1 * k], [nx + w, ny - .1 * k], [cx + w * 1.15, ny + .34 * k], [cx - w * 1.15, ny + .34 * k]]; return `<path d="${H.curve(P, [0, 1, 2, 3])}" fill="${DR.M.skinS}" stroke="${DR.INK}" stroke-width="${.026 * k}"/><path d="M${cx - .75 * k},${ny + 1.3 * k} Q${cx - .75 * k},${ny + .42 * k} ${cx - .2 * k},${ny + .2 * k} Q${cx},${ny + .3 * k} ${cx + .2 * k},${ny + .2 * k} Q${cx + .75 * k},${ny + .42 * k} ${cx + .75 * k},${ny + 1.3 * k}Z" fill="${col}" stroke="${DR.INK}" stroke-width="${.026 * k}"/>`; };
export const person = (f, o, col) => { const h = f(o); return h.back + bust(h, o.k, o.x, o.y, col, o.yaw ?? 30) + h.front; };
const G = (o) => person(H.gudrunHead, { t: .4, seed: 3, ...o }, DR.M.dress), S = (o) => person(H.sisterHead, { t: .4, seed: 5, ...o }, DR.M.shawl);
const sheets = {
  async gudrun() { let s = ""; const w = 300, h = 380; DR.mood("tender");
    [0, 26, 45, 78, 90, 140, 180].forEach((y, i) => s += cell(i * w, 0, w, h, G({ x: 150, y: 150, k: 200, yaw: y }), `yaw ${y}`));
    Object.keys(H.GUDRUN_EXPR).forEach((e, i) => { DR.resetIds; s += cell((i % 7) * w, 380 + Math.floor(i / 7) * 340, w, 340, G({ x: 150, y: 145, k: 200, yaw: e === "tearProfile" ? 88 : 26, expr: e }), e); });
    s += cell(4 * w, 380 + 680, 3 * w, 340, G({ x: 150, y: 145, k: 200, yaw: 26, expr: "smile", talk: 1 }) + G({ x: 450, y: 145, k: 200, yaw: -30, expr: "lie", talk: .6 }) + G({ x: 750, y: 145, k: 200, yaw: 0, expr: "fear", blink: 0 }), "talk 1 | lie, yaw -30, talk .6 | front");
    const Y = 1400, z = 1.5, cw = 525; s += cell(0, Y, cw, 560, img(1, -110 * z, -330 * z, z), "key I1"); s += cell(cw, Y, cw, 560, G({ x: (424 - 110) * z, y: (469 - 330) * z, k: 182 * z, yaw: 78, roll: -17, expr: "blissful", wind: 1, t: .5 }), "ours: yaw 78, blissful, wind 1");
    s += cell(2 * cw, Y, cw, 560, img(8, -400 * z, -270 * z, z), "key I8"); DR.mood("cold", "tender", .7); s += cell(3 * cw, Y, cw, 560, G({ x: (552 - 400) * z, y: (438 - 270) * z, k: 228 * z, yaw: 88, pitch: -8, expr: "cry", wind: -1, look: [.6, 0] }), "ours: yaw 88, cry, wind -1");
    await sheet("heads-gudrun", 2100, 1960, s, 1500); },
  async sister() { let s = ""; const w = 300, h = 360; DR.mood("tender");
    [0, 26, 45, 78, 90, 140, 180].forEach((y, i) => s += cell(i * w, 0, w, h, S({ x: 150, y: 150, k: 200, yaw: y }), `yaw ${y}`)); DR.mood("lamp");
    Object.keys(H.SISTER_EXPR).forEach((e, i) => s += cell((i % 7) * w, 360 + Math.floor(i / 7) * 340, w, 340, S({ x: 150, y: 150, k: 200, yaw: 26, expr: e }), e, DR.M.wall)); s += cell(900, 700, 300, 340, S({ x: 150, y: 150, k: 200, yaw: 88, expr: "call" }), "call 88", DR.M.wall);
    const z = 1.25; s += cell(1200, 700, 450, 560, img(6, -10 * z, -830 * z, z), "key I6"); s += cell(1650, 700, 450, 560, S({ x: 173 * z, y: 122 * z, k: 186 * z, yaw: 40, roll: -20, expr: "scared", look: [.6, -.9] }), "ours", DR.M.wall);
    await sheet("heads-sister", 2100, 1270, s, 1500); },
};
if (existsSync(fileURLToPath(new URL("./dr-sister.mjs", import.meta.url)))) Object.assign(sheets, (await import("./dr-sister-sheets.mjs").catch(() => ({ default: {} }))).default);
for (const n of what === "all" ? Object.keys(sheets) : what.split(",")) { DR.resetIds(); await sheets[n](); }

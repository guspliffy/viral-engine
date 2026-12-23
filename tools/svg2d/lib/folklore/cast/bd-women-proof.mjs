// Proof sheets of A3 (girl, young woman, phone).  node bd-women-proof.mjs <sheet> [version]  -> out/bd-c/<sheet><version>.svg + .jpg (sheets: girl woman yaw stand phone motion size)
// As a board: export { TIMELINE, draw } for limbgate + headcheck.
import fs from "node:fs"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import * as BD from "../../legend-bd-look.mjs";
import * as BP from "../../legend-bd-plan.mjs";
import * as H from "./bd-women-heads.mjs";
import { resetIds } from "../base/figure.mjs";
import { girlBody, womanBody } from "./bd-women.mjs";
import * as PH from "../../legend-bd-phone.mjs";
import * as DR from "./bd-driver.mjs";
const drv = (o) => (p) => { const d = DR.driver("bust", { ...p, towel: "none", ...o }); return d.back + d.body + d.front + d.hands; };
const dash = () => `<rect width="1080" height="1920" fill="#12242a"/><path d="M0 1010Q540 960 1080 1010V1920H0Z" fill="${BD.M.dash}" stroke="#0d1216" stroke-width="7"/>`;
const cell = (x, y, z, s) => { const id = BD.uid("z"); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${1080 * z}" height="${1920 * z}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${x} ${y}) scale(${z})">${s}</g></g>`; };
const ph = (t, o) => { const p = PH.phone(t, o); return dash() + p.back + p.front + p.spill; };
const ROOT = "/home/user/viral-engine/", OUT = ROOT + "out/bd-c/", REF = ROOT + "storyboards/series/legend/balete-drive/design/ref/";
const img = (f) => `data:image/jpeg;base64,${fs.readFileSync(f).toString("base64")}`;
const crop = (f, [x0, y0, x1, y1], x, y, z) => { const id = BD.uid("k"); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${(x1 - x0) * z}" height="${(y1 - y0) * z}"/></clipPath><g clip-path="url(#${id})"><image href="${img(REF + f)}" x="${x - x0 * z}" y="${y - y0 * z}" width="${756 * z}" height="${1344 * z}"/></g>`; };
const txt = (x, y, s) => `<text x="${x}" y="${y}" font-size="17" fill="#fff" font-family="sans-serif">${s}</text>`;
const start = (m) => { BD.resetIds(); resetIds(); BD.mood(m); };
const nk = (h, k, f, fs_) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .13 * k},${y - .1 * k}L${x - .15 * k},${y + .36 * k}L${x + .15 * k},${y + .36 * k}L${x + .13 * k},${y - .1 * k}Z" fill="${f}" stroke="${BD.E.ink}" stroke-width="${.02 * k}"/><path d="M${x - .13 * k},${y}L${x + .13 * k},${y}L${x},${y + .18 * k}Z" fill="${fs_}"/>`; };
export async function save(name, w, h, body, bg = BD.M.wall, scale = 1) {
  const f = OUT + name, svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">${BD.defs()}<rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`; fs.writeFileSync(f + ".svg", svg);
  const { chromium } = createRequire(import.meta.url)(fs.existsSync("/opt/node-tools/node_modules/playwright") ? "/opt/node-tools/node_modules/playwright" : "playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(w * scale), height: Math.round(h * scale) } });
  await p.setContent(`<body style="margin:0">${svg}</body>`); await p.screenshot({ path: f + ".jpg", type: "jpeg", quality: 88 }); await b.close(); console.log(name, w, h, Math.round(body.length / 1024) + " KB");
}
const gh = (o) => { const h = H.girlHead(o); return h.back + nk(h, o.k, BD.M.gskin, BD.M.gskinS) + h.front; }, wh = (o) => { const h = H.womanHead(o); return h.back + nk(h, o.k, BD.M.yskin, BD.M.yskinS) + h.front; };
export const S = {
  girlhead: async (v) => { start("hope"); let b = crop("key-I5-v1.jpg", [280, 490, 470, 690], 10, 10, 1.9) + gh({ x: 600, y: 225, k: 330, yaw: 0, expr: "happy", t: 1, crown: 0 }) + gh({ x: 970, y: 225, k: 330, yaw: 30, expr: "calls", t: 1 }); Object.keys(H.GIRL_EXPR).forEach((e, i) => { b += gh({ x: 95 + i * 168, y: 560, k: 145, yaw: [-12, 10, -20, 0, 14, 18, 0][i], expr: e, t: 1 + i, near: e === "puzzled" ? .8 : 0, talk: 0 }) + txt(30 + i * 168, 455, e); }); await save("girlhead" + v, 1200, 700, b); },
  womanhead: async (v) => { start("soft"); let b = crop("key-I10-v1.jpg", [425, 355, 630, 670], 10, 10, 1.85) + wh({ x: 620, y: 220, k: 330, yaw: 0, expr: "sad", t: 1 }) + wh({ x: 980, y: 220, k: 330, yaw: 26, expr: "crying", t: 1 }); Object.keys(H.WOMAN_EXPR).forEach((e, i) => { b += wh({ x: 120 + i * 236, y: 760, k: 185, yaw: [8, 8, -10, -8, -8][i], expr: e, t: 1 + i }) + txt(60 + i * 236, 640, e); }); await save("womanhead" + v, 1200, 1000, b, "#1d3a46"); },
  gbody: async (v) => { start("hope"); let b = ""; [["bed", 0, "happy"], ["wave", 1, "delighted"], ["drop", 1, "sad"], ["lean", 1, "puzzled"]].forEach(([p, u, e], i) => { b += girlBody(p, { x: 150 + i * 300, y: 170, k: 170, t: 1.1, u, expr: e, near: p === "lean" ? .8 : 0 }).svg + txt(20 + i * 300, 25, p); }); await save("gbody" + v, 1200, 620, b); },
  wbody: async (v) => { start("soft"); let b = crop("key-I10-v1.jpg", [380, 350, 680, 1210], 10, 10, 1.09) + womanBody("stand", { x: 500, y: 110, k: 158, t: 1.1, u: 1, yaw: -8, expr: "pleads" }).svg; BD.mood("night"); b += womanBody("behindHim", { x: 800, y: 140, k: 200, t: 1.1, u: 1, yaw: 8, expr: "waveKind" }).svg + `<rect x="680" y="500" width="520" height="460" fill="#4a6a70"/>`; BD.mood("past"); b += womanBody("road", { x: 760, y: 690, k: 90, t: 1.1, u: 1, expr: "sad" }).svg + womanBody("blink", { x: 1100, y: 580, k: 68, t: 1.1 }).svg; await save("wbody" + v, 1200, 960, b, "#4a6a70"); },
  phone: async (v) => { start("wrong"); const z = .37; let b = crop("key-I5-v1.jpg", [0, 0, 756, 1344], 0, 0, z * 1080 / 756) + cell(400, 0, z, ph(2.1, { girl: { pose: "bed", expr: "happy" }, small: { driver: drv({ expr: "afraid", t: 2.1 }) } })) + cell(800, 0, z, ph(2.6, { girl: { pose: "wave", u: 1, expr: "delighted" }, small: { driver: drv({ t: 2.6 }), womanOpts: { u: 1, expr: "waveKind" } } })); await save("phone" + v, 1200, 711, b, "#12242a"); },
  phone2: async (v) => { start("wrong"); const z = .278; let b = cell(0, 0, z, ph(.3, { state: "ring", ring: 1 })) + cell(300, 0, z, ph(3, { state: "frozen", frozenAt: 2.6, girl: { pose: "wave", u: 1, expr: "sad" }, small: { driver: drv({ t: 2.6 }), womanOpts: { u: 1, expr: "crying" } } })) + cell(600, 0, z, ph(2.6, { state: "awake", girl: { pose: "lean", u: 1, expr: "puzzled", near: .8 } })) + cell(900, 0, z, PH.smallPicture(2, { frame: "full", driver: drv({ t: 2, expr: "afraid" }), womanOpts: { expr: "crying" } }).svg); await save("phone2" + v, 1200, 534, b, "#12242a"); },
  phoneI5: async (v) => { start("wrong"); const z = .62; let b = crop("key-I5-v1.jpg", [150, 370, 606, 1250], 0, 0, z * 1080 / 756) + cell(410, -345, z, ph(2.6, { girl: { pose: "wave", u: 1, expr: "happy" }, small: { driver: drv({ t: 2.6, expr: "afraid" }), womanOpts: { u: 1, expr: "sad" } } })); await save("phoneI5" + v, 1080, 780, b, "#12242a"); },
  yaw: async (v) => { start("hope"); let b = ""; [-45, -30, -15, 0, 15, 30, 45].forEach((y, i) => { b += gh({ x: 90 + i * 170, y: 110, k: 140, yaw: y, expr: "happy", t: 1, crown: i % 2 }) + wh({ x: 90 + i * 170, y: 330, k: 140, yaw: y, expr: "sad", t: 1, pitch: (i - 3) * 6, roll: (i - 3) * 4 }); }); await save("yaw" + v, 1200, 560, b, "#7c8a80"); },
};
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const n of process.argv[2].split(",")) await S[n](process.argv[3] ?? "");

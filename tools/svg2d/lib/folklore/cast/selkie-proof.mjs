// Proof sheets of the Selkie's skin (W1).   node tools/svg2d/lib/folklore/cast/selkie-proof.mjs <sheet> [outdir]     sheets: faces | bodies | keys | motion | try "<js expression giving svg>" w h | checks
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as SK from "../../legend-sk-look.mjs";
import { VIEWS } from "../../legend-sk-plan.mjs";
const KIT = await import("./selkie-face.mjs"), ALL = existsSync(new URL("./selkie-skin.mjs", import.meta.url)) ? await import("./selkie-skin.mjs") : KIT, { skinFace } = KIT, { skinHide, selkieBody, bigHand } = ALL;
const { chromium } = createRequire("/opt/node-tools/")("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/selkie/design/ref/", which = process.argv[2] ?? "faces", TMP = "/tmp/sk-W1", OUT = process.argv[3] && which !== "try" ? process.argv[3] : TMP;
const lab = (s, x, y, z = 17) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const BG = { lamp: "#4a3a4c", moon: "#1d2557", blue: "#27346c", bay: "#1b1f55" };
export const cell = (x, y, w, h, inner, n = "", bg = BG.lamp, vb = null) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ?? `0 0 ${w - 4} ${h - 4}`}"><rect x="-3000" y="-3000" width="9000" height="9000" fill="${bg}"/>${inner}</svg>${n ? lab(n, x + 6, y + 20) : ""}`;
const img = (f, x, y, w, h, extra = "") => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"${extra}/>`;
// Mom's head stand-in: a pale oval with a face, until sk-mom.mjs is there
let MOM = null; try { MOM = (await import("./sk-mom.mjs")).momHead ?? null; } catch { /* P2 is still at it */ }
export const mom = (h) => { if (MOM && !process.env.GREY) { try { const q = MOM({ x: h.x, y: h.y, k: h.k, yaw: h.yaw, roll: h.roll, expr: "radiant", hair: "hood", t: 1, wet: 1 }); return q.back + q.front; } catch (e) { console.log("momHead:", e.message); } } const s = Math.sin(h.yaw * Math.PI / 180), c = Math.cos(h.yaw * Math.PI / 180), k = h.k, e = (x, y, a, b, f) => `<ellipse cx="${x * k}" cy="${y * k}" rx="${Math.abs(a) * k}" ry="${b * k}" fill="${f}"/>`; return `<g transform="translate(${h.x} ${h.y}) rotate(${h.roll})">${e(0, 0, .42, .56, "#231a36")}${e(.08 * s, .06, .34, .44, "#d9cfd6")}${e(.08 * s - .13 * c + .16 * s, .02, .05, .06, "#2a1712")}${e(.08 * s + .13 * c + .16 * s, .02, .05 * c + .01, .06, "#2a1712")}<path d="M${(.18 * s - .1 * c) * k},${.27 * k} Q${.2 * s * k},${.35 * k} ${(.18 * s + .1 * c) * k},${.27 * k}" fill="none" stroke="#a5414c" stroke-width="${.03 * k}"/></g>`; };
export const face = (o, m = mom) => { const f = skinFace({ t: 1.2, ...o }), h = f.at.hood, id = SK.uid("pc"); return f.back + f.inner + (h && m && o.state === "worn" && o.jaw > .4 ? `<clipPath id="${id}"><path d="${h.clip}"/></clipPath><g clip-path="url(#${id})">${m(h)}</g>` : "") + f.front; };
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SK.defs()}<rect width="${W}" height="${H}" fill="#120f22"/>${body}</svg>`; mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });
  writeFileSync(`${TMP}/p-${name}.html`, `<body style="margin:0">${svg}</body>`); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto(`file://${TMP}/p-${name}.html`); await p.screenshot({ path: `${TMP}/p-${name}.png` }); await b.close();
  execFileSync("convert", [`${TMP}/p-${name}.png`, "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/skin-${name}.jpg`]); console.log(`${OUT}/skin-${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB", /NaN|undefined/.test(svg) ? "NaN!" : "");
}
SK.resetIds(); SK.mood("lamp");
const S = {
  async faces() {
    let s = ""; const w = 300, h = 330, f = (i, r, o, n, bg) => { s += cell(i * w, r * h, w, h, face({ x: 148, y: 158, k: 205, ...o }), n, bg); };
    SK.mood("lamp"); s += img("crop-sheet-skin.jpg", 0, 0, 296, 326); [0, 38, 80].forEach((y, i) => f(i + 1, 0, { yaw: y, y: 140 }, `empty ${y}`));
    SK.mood("blue"); [0, 38, 80].forEach((y, i) => f(i + 4, 0, { state: "worn", yaw: y }, `worn ${y}`, BG.blue));
    SK.mood("moon"); [0, .5, 1].forEach((e, i) => f(i, 1, { state: e > .9 ? "worn" : "empty", eyes: e, sag: 1 - e, jaw: .3 * (1 - e), yaw: 0 }, `eyes ${e}`, BG.moon));
    SK.mood("blue"); [0, .3, .6, 1].forEach((j, i) => f(i + 3, 1, { state: "worn", jaw: j, yaw: -32, k: 190 }, `jaw ${j}`, BG.blue));
    s += img("crop-sheet-hood.jpg", 0, 2 * h, 296, 326); [0, .3, .6, 1].forEach((j, i) => f(i + 1, 2, { state: "worn", jaw: j, yaw: 0, k: 190 }, `jaw ${j}`, BG.blue)); [.6, 1].forEach((j, i) => f(i + 5, 2, { state: "worn", jaw: j, yaw: -80, k: 190 }, `jaw ${j}`, BG.blue));
    SK.mood("lamp"); s += cell(0, 3 * h, 700, 900, face({ x: 540, y: 880, k: 1180, yaw: 0 }), "shot 2, k 1180", BG.lamp, "0 200 1080 1389"); SK.mood("moon"); s += cell(700, 3 * h, 700, 900, face({ x: 540, y: 960, k: 1000, yaw: 0, state: "worn", eyes: 1 }), "shot 19, k 1000", BG.moon, "0 270 1080 1389");
    await sheet("faces", w * 7, 3 * h + 900, `<g>${s}</g>`, 1200); },
  async try() { const [, , , js, W = 900, H = 900] = process.argv; await sheet("try", +W, +H, eval(js), 1100); },
};
await S[which]();

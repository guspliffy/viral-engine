// Proof sheets of the new home's people (Pesta, P2).   node tools/svg2d/lib/folklore/cast/pe-home-proof.mjs <heads | poses | motion | some> [--out dir]
//   some: env L='[["mum","combBehind",{"t":1}], ..]' MOOD=eve W=420 COLS=4 NAME=tmp MAX=1200
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as PE from "../../legend-pe-look.mjs";
import * as H from "./pe-home-heads.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/pesta/design/ref/cast-sheet-v1.jpg", arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/pesta/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = PE.M.pineD) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, Hh, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">${PE.defs()}<rect width="${W}" height="${Hh}" fill="#1c1524"/>${body}</svg>`; mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/pe-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: Hh } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close(); execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, Hh, Math.round(svg.length / 1024) + " KB svg");
}
// a crop of the sheet: head centre x, y and head height k in its own px
const key = (x, y, k, K, cx, cy) => `<g transform="translate(${cx},${cy}) scale(${K / k}) translate(${-x},${-y})"><image href="file://${REF}" x="0" y="0"/></g>`;
const neck = (h, k, c) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .15 * k},${y - .1 * k}L${x - .17 * k},${y + .5 * k}H${x + .17 * k}L${x + .15 * k},${y - .1 * k}Z" fill="${c}" stroke="${PE.INK}" stroke-width="${.02 * k}"/>`; };
const bust = (who, o) => { const h = H[who + "Head"]({ t: 1, light: 1, rim: { side: 1, col: PE.M.rimW, a: .5 }, ...o }); return h.back + neck(h, o.k, who === "mum" ? PE.M.mskinS : PE.M.fskinS) + h.front; };
const ALLH = ["mum", "dad", "gramps", "boy", "tot"];
const SHEETS = {
  async heads() {
    PE.mood("home"); const w = 216, hh = 250, n = 9, K = 172; let s = "", i = 0; const put = (inner, name) => { s += cell((i % n) * w, Math.floor(i / n) * hh, w, hh, inner, name); i++; }, at = { x: 106, y: 124, k: K };
    put(key(143, 690, 84, K, 106, 124), "sheet"); put(bust("mum", { ...at, yaw: -24, roll: 6, expr: "laugh" }), "mum laugh"); put(key(353, 672, 88, K, 106, 124), "sheet"); put(bust("dad", { ...at, yaw: -14, expr: "calm", look: [.6, 0] }), "dad"); put(bust("dad", { ...at, yaw: 20, hat: false, expr: "kind" }), "hat: false"); for (const q of ["gramps", "boy", "tot"]) put(bust(q, { ...at, yaw: 24, expr: "laugh" }), q); put(bust("mum", { ...at, yaw: 20, expr: "askName", talk: .5 }), "mum talk");
    for (const q of ALLH) for (const y of [0, 20, 45, 70, 90, 115, 145, 180, -30]) put(bust(q, { ...at, yaw: y }), q + " " + y);
    for (const q of ALLH) for (const e of Object.keys(H.HOME_EXPR[q])) put(bust(q, { ...at, yaw: q === "dad" ? -14 : 14, expr: e, hat: q !== "dad" || e !== "eat" }), q + " " + e);
    await sheet(process.env.NAME ?? "home-heads", n * w, Math.ceil(i / n) * hh, s, +(process.env.MAX ?? 1900)); },
  async some_heads() { PE.mood(process.env.MOOD ?? "home"); const L = JSON.parse(process.env.L), w = +(process.env.W ?? 300), n = +(process.env.COLS ?? 4); let s = ""; L.forEach(([q, o, kk], i) => { const inner = q === "ref" ? key(...o, w * .7, w / 2, w * .52) : bust(q, { x: w / 2, y: w * .52, k: w * .7, ...o }); s += cell((i % n) * w, Math.floor(i / n) * w * 1.1, w, w * 1.1, inner, q === "ref" ? "" : q + " " + JSON.stringify(o).slice(0, 40)); }); await sheet(process.env.NAME ?? "tmp-heads", n * w, Math.round(Math.ceil(L.length / n) * w * 1.1), s, +(process.env.MAX ?? 1200)); },
};
Object.assign(SHEETS, { async bodies() { const { MOVES } = await import("../base/moves.mjs"), PB = await import("../base/people/pesta-home.mjs"), { scene, camera } = await import("../base/figure.mjs"); PE.mood(process.env.MOOD ?? "home"); let s = ""; const w = 200, hh = 430, L = [["Mum", 0], ["Mum", 28], ["Mum", 90], ["Mum", 180], ["Dad", -14], ["Dad", 60], ["Dad", 180], ["Gramps", 20], ["Boy", 0], ["Boy", 40], ["Tot", 0], ["Tot", 150]]; L.forEach(([n, y], i) => { const a = PB["makePe" + n](); a.id += i; const f = MOVES.stand({ a }).at(1); s += cell((i % 6) * w, Math.floor(i / 6) * hh, w, hh, scene(f.people, f.solids, camera({ x: 98, y: 405, k: n === "Boy" || n === "Tot" ? 72 : 57, yaw: y })).svg.replace(/(id="|#)mb/g, `$1b${i}_`), n + " " + y); }); await sheet(process.env.NAME ?? "tmp-bodies", 6 * w, 2 * hh, s, 1200); } });
export { SHEETS, cell, sheet, lab, bust };
if (process.argv[1]?.endsWith("pe-home-proof.mjs")) for (const n of arg[0] === "all" ? ["heads", "poses", "motion"] : arg) await SHEETS[n]();

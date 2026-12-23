// Proof sheets of the props of One drop, one coin (D).   node tools/svg2d/lib/legend-toy-props-proof.mjs <props | blankets | jetty | motion | all> [--out dir]   (MAX = long edge, ONLY = "x y w h" crop of the sheet)
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TY from "./legend-toy-look.mjs";
import * as TP from "./legend-toy-plan.mjs";
import * as PR from "./legend-toy-props.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = new URL("../../../storyboards/series/legend/toyol/design/ref/", import.meta.url).pathname;
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/toyol/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const SIZES = [];
const cell = (x, y, w, h, inner, name = "", vb = null, bg = TY.M.floor) => { const k = Math.round(inner.length / 1024); SIZES.push(`${name} ${k}`); return `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(`${name} (${k} KB)`, x + 7, y + 20) : ""); };
async function sheet(name, W, H, body, max = +(process.env.MAX ?? 1200)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${process.env.ONLY ?? `0 0 ${W} ${H}`}">${TY.defs()}<rect width="${W}" height="${H}" fill="#14131a"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/toy-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "86", `${OUT}/${name}.jpg`]); rmSync(dir, { recursive: true }); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg"); console.log(SIZES.splice(0).join(" | "));
}
const SHEETS = {
  async props() {
    const W = 1600, c = 400; let s = "", i = 0; const put = (svg, name, vb, bg) => { s += cell((i % 4) * c, Math.floor(i / 4) * c, c, c, svg, name, vb, bg); i++; };
    TY.mood("lamp"); const rl = { side: -1, col: TY.E.rim, a: 0.9 };
    let b = PR.bowl("mom", 260, 400, 400, { coins: 5, shine: 0.6 }); put(b.svg, "hers, 5 coins", [0, 60, 520, 520]);
    b = PR.bowl("adi", 260, 430, 400, { inside: "rice", t: 1.2 }); put(b.svg, "his (chip), rice", [0, 0, 520, 520]);
    b = PR.bowl("mom", 260, 400, 400, { inside: "little" }); put(b.svg, "little", [0, 60, 520, 520]);
    b = PR.bowl("mom", 260, 400, 400, { cloth: 0 }); put(b.svg, "cloth 0", [0, 60, 520, 520]);
    b = PR.bowl("mom", 260, 400, 400, { cloth: { u: 0.5, corner: 1, to: [420, 180] }, coins: 1 }); put(b.svg, "cloth .5, one corner", [0, 60, 520, 520]);
    b = PR.bowl("adi", 260, 260, 420, { view: "above", coins: 1 }); put(b.svg, "above", [0, 0, 520, 520]);
    let cs = ""; [0.15, 0.35, 0.55, 0.75, 0.9, 1].forEach((u, q) => { cs += PR.bowl("adi", 90 + (q % 3) * 170, 230 + (q > 2 ? 250 : 0), 140, { cloth: { u, to: [150 + (q % 3) * 170, 80 + (q > 2 ? 250 : 0)] }, coins: 1 }).svg; }); put(cs, "cloth comes off", [0, 0, 520, 520]);
    put(PR.marble(130, 200, 95, {}) + PR.marble(380, 200, 95, { roll: 1, wet: 1, weed: 1 }) + ["blue", "green", "gold", "plum"].map((k, j) => PR.marble(70 + j * 125, 420, 45, { col: k, roll: j })).join(""), "marbles", [0, 0, 520, 520]);
    put([1, 0.7, 0.4, 0.15].map((q, j) => PR.disk(130 + (j % 2) * 250, 140 + (j >> 1) * 240, 95, { sq: q, rot: j * 12, shine: j ? 0 : 0.7 })).join(""), "coin", [0, 0, 520, 520]);
    let j = PR.jar(260, 300, 330, { lid: 1, string: 1, stone: 1 }); put(j.svg, "jar: lid, string, stone", [0, 0, 520, 520]);
    j = PR.jar(260, 300, 330, {}); put(j.svg, "jar open", [0, 0, 520, 520]);
    j = PR.jar(260, 300, 330, { lid: 1, string: 1 }); put(j.svg, "jar lid + string", [0, 0, 520, 520]);
    j = PR.jar(260, 300, 330, { lid: 0.5, string: 0.5, mode: "whip", pull: [40, 140] }); put(j.svg, "string whips, lid slides", [0, 0, 520, 520]);
    put(PR.stone(260, 330, 330) + PR.stringTorn(260, 440, 300), "stone, torn string", [0, 0, 520, 520]);
    const l = PR.lamp(260, 480, 440, {}); put(l.svg, "lamp", [0, 0, 520, 520], TY.M.wallD);
    const sv = PR.stove(260, 480, 330, { ember: 0.6 }), pt = PR.pot(sv.at.top[0], sv.at.top[1] + 14, 260); put(sv.svg + pt.back + pt.front, "stove, pot", [0, 0, 520, 520]);
    TY.mood("morning"); if (0) put(PR.pillow(260, 260, 440, { dent: [0.1, 0.7] }), "pillow", [0, 0, 520, 520]);
    const tb = PR.table({}); s += cell(0, 1600, 800, 400, tb.back + tb.front + PR.bowl("adi", 330, 1330, 230, { inside: "rice" }).svg + PR.bowl("mom", 750, 1330, 230, { cloth: 0 }).svg, "table", [0, 1100, 1080, 540]);
    TY.mood("soft"); s += cell(800, 1600, 800, 400, PR.table({ view: "above", x0: 0, x1: 1080 }).back + PR.bowl("adi", 300, 1010, 420, { view: "above", cloth: 0 }).svg + PR.bowl("mom", 780, 1010, 420, { view: "above", cloth: { u: 0.6, corner: 1, to: [1000, 760] }, coins: 1 }).svg, "BOWLS", [0, 740, 1080, 540]);
    await sheet("props", W, 2000, s);
  },
};
if (process.argv[1]?.endsWith("props-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();

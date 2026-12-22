// Proof sheets of mnn-wings / mnn-tala-head / mnn-tala.  node mnn-tala-proof.mjs <sheet> [mood]   -> out/mnn-d1/<sheet>.svg + .png
import fs from "node:fs"; import { createRequire } from "node:module";
import * as MN from "../../legend-mnn-look.mjs";
import * as WG from "./mnn-wings.mjs";
const OUT = "/home/user/viral-engine/out/mnn-d1/", { M, E } = MN; fs.mkdirSync(OUT, { recursive: true });
const chromium = createRequire("/home/user/viral-engine/package.json")("playwright").chromium;
const txt = (x, y, s, z = 20) => `<text x="${x}" y="${y}" font-size="${z}" fill="#fff" font-family="sans-serif">${s}</text>`;
const cell = (x, y, w, h, body, bg = M.skyB, vb = `0 0 1080 1920`) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}"><rect x="-4000" y="-4000" width="9999" height="9999" fill="${bg}"/>${body}</svg>`;
const kb = (s) => (s.length / 1024).toFixed(0) + " KB";
async function save(name, w, h, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#20204a"/>${MN.defs()}${body}</svg>`; fs.writeFileSync(OUT + name + ".svg", svg);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(`<body style="margin:0">${svg}</body>`); await p.screenshot({ path: OUT + name + ".png" }); await b.close(); console.log(name, w, h, kb(svg));
}
const S = {
  async wings() {
    let b = "", i = 0; const c = (f, lab) => { const x = (i % 5) * 240, y = Math.floor(i / 5) * 427; i++; b += cell(x, y, 238, 424, f) + txt(x + 6, y + 20, lab, 15); };
    const pair = (o, y = 900, k = 300) => [-1, 1].map((s) => WG.wing({ root: [540 + s * 90, y], k, side: s, t: .4, ...o }).svg).join("");
    c(pair({ state: "spread", len: 1.1 }), "spread"); c(pair({ state: "hang" }, 1000, 330), "hang"); c(pair({ state: "fold" }, 800, 330), "fold");
    c(WG.wing({ root: [560, 900], k: 280, side: -1, view: "side", far: true, wrist: [500, 460] }).svg + WG.wing({ root: [640, 900], k: 280, side: -1, view: "side", t: .2 }).svg, "side + far"); c(pair({ state: "spread", burn: .3, t: 1 }), "burn .3");
    [0, 7, 14, 18].forEach((f) => c(pair({ state: "beat", t: f / 30 }, 1000, 250), "beat f" + f)); c(pair({ state: "spread", burn: .75, t: 1 }), "burn .75");
    [.25, .5, .75, 1].forEach((u) => { const q = WG.blanket(u, { t: u }); c(q.back + `<circle cx="540" cy="800" r="180" fill="#a87"/><rect x="380" y="980" width="320" height="800" fill="#ba9"/>` + q.front, "blanket " + u); });
    c([.15, .4, .62, 1].map((u, j) => WG.fallingWing(u, { x: 250 + j * 190, y0: 100, y1: 1700, k: 150, t: u * 2 }).svg).join(""), "falling");
    console.log("one wing", kb(WG.wing({ root: [540, 900], k: 400, side: 1 }).svg), "blanket", kb(WG.blanket(1).back + WG.blanket(1).front)); await save("wings", 1200, 1280, b);
  },
};
const [, , which = "all", md = "lamp"] = process.argv; for (const n of which === "all" ? Object.keys(S) : which.split(",")) { MN.resetIds(); MN.mood(md); await S[n](); }

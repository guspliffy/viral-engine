// Proof sheets of her wings (A2).   node tools/svg2d/lib/folklore/cast/owl2-wings-proof.mjs <sheet> [outdir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as LZ from "../../legend-lz-look.mjs";
import * as LP from "../../legend-lz-plan.mjs";
import * as W from "./owl2-wings.mjs";
import * as F from "./owl2-flight.mjs";
const { M, E } = LZ, require = createRequire("/home/user/viral-engine/x.js"), V = LP.VIEWS;
const REF = "/home/user/viral-engine/storyboards/series/legend/lechuza-redo/design/ref/";
const which = process.argv[2] ?? "coat", OUT = process.argv[3] || "/mnt/project-files/videos/folklore-legend/lechuza-redo/sheets";
const lab = (s, x, y, z = 40) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const cell = (i, cols, n, inner, vb = "0 0 1080 1920", o = {}) => { const [, , vw, vh] = vb.split(" ").map(Number), w = o.w ?? 360, h = w * vh / vw; return `<svg x="${(i % cols) * w}" y="${Math.floor(i / cols) * h}" width="${w - 4}" height="${h - 4}" viewBox="${vb}"><rect x="-500" y="-500" width="3000" height="3500" fill="${o.bg ?? M.night2}"/>${inner}${lab(n, +vb.split(" ")[0] + 14, +vb.split(" ")[1] + 14 + vw * .035, vw * .038)}</svg>`; };
const img = (f, w = 1080) => `<image href="file://${REF}${f}" x="0" y="0" width="${w}"/>`;
async function sheet(name, w, h, body, max = 1200) {
  const { chromium } = require("playwright"), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${LZ.defs()}<rect width="${w}" height="${h}" fill="#2a2233"/>${body}</svg>`;
  if (/NaN|undefined/.test(svg)) console.log("!! NaN / undefined", svg.match(/.{60}(NaN|undefined).{30}/)?.[0]);
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/ow-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, w, h, Math.round(svg.length / 1024) + " KB svg");
}
const kb = (n, s) => (console.log(n, Math.round((typeof s === "string" ? s : s.back + s.front).length / 1024) + " KB"), typeof s === "string" ? s : s.back + s.front);
LZ.mood("threat");
const SHEETS = {
  async try3() { const c = "80 100 960 1640", o = { w: 500 }; await sheet("wings-try", 1500, 1710, cell(0, 3, "I4", img("key-I4.jpg"), "120 100 960 1640", o) + cell(1, 3, "coat", kb("coat", W.coat({ t: 0 })), c, o) + cell(2, 3, "openR", kb("open", W.coat({ openR: 1 })), c, o) + cell(3, 3, "openL + stir", kb("coat", W.coat({ openL: 1, bumpL: { size: 0 }, bumpR: { stir: .5 } })), c, o) + cell(4, 3, "wrapped", `<circle cx="600" cy="640" r="430" fill="${M.moonDisc}"/>` + kb("wr", W.wrapped({ t: 0 })), c, o) + cell(5, 3, "breath + openR .5", kb("coat", W.coat({ openR: .5, bumpL: { breath: 1 } })), c, o)); },
  async try2() { await sheet("wings-try", 1400, 1200, cell(0, 2, "I4", img("key-I4.jpg"), "120 100 960 1640", { w: 700 }) + cell(1, 2, "coat", kb("coat", W.coat({ t: 0 })), "80 100 960 1640", { w: 700 })); },
  async try1() {
    let s = "", i = 0; const add = (n, x) => { s += cell(i++, 5, n, kb(n, x), undefined, { w: 300 }); };
    s += cell(i++, 5, "I4", img("key-I4.jpg"), undefined, { w: 300 }); add("coat", W.coat({ t: 0 })); add("openR", W.coat({ openR: 1 })); add("gate .5", W.gate(.5)); add("gate 1", W.gate(1));
    for (const v of ["LEFTW", "RIGHTW", "FEATH"]) add(v, W.featherWall(v)); add("FLY1", F.flight("FLY1")); add("stray", F.strayFeathers(1));
    await sheet("wings-try", 1500, 1066, s);
  },
};
if (process.argv[1]?.endsWith("owl2-wings-proof.mjs")) await SHEETS[which]();

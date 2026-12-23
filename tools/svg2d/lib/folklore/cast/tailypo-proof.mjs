// Proof sheets of the Tailypo's head, hands and busts (A1).   node tools/svg2d/lib/folklore/cast/tailypo-proof.mjs <kit | heads | busts | frame0 | under | motion | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TP from "../../legend-tp-look.mjs";
import * as PL from "../../legend-tp-plan.mjs";
import * as F from "./tailypo-fur.mjs";
import * as IT from "./tailypo.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/tailypo/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/tailypo/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const NIGHT = "#262a4e";
const cell = (x, y, w, h, inner, name = "", vb = null, bg = NIGHT) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TP.defs()}<rect width="${W}" height="${H}" fill="#14121e"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/tp-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const SHEETS = {
  async kit() {
    TP.mood("fire"); let s = ""; const names = Object.keys(F.HANDS);
    names.forEach((p, i) => { const bar = p === "grip" ? 1 : 0, L = F.limb([20, 40], [[150, 60]], [.09, .075], { k: 330, rimW: 1 }), h = F.hand({ x: 150, y: 60, ang: 38, k: 330, pose: p, rimW: 1 }); s += cell((i % 4) * 400, Math.floor(i / 4) * 360, 400, 360, h.under + (bar ? `<path d="M${h.at.grip[0] + 140} ${h.at.grip[1] - 170}L${h.at.grip[0] - 140} ${h.at.grip[1] + 170}" stroke="#a8743e" stroke-width="42"/>` : "") + L.svg + h.over, p); });
    const L2 = F.limb([330, 190], [[60, 60], [150, 480]], [.13, .1, .075], { k: 330, rimW: 1 }), H2 = F.hand({ x: 150, y: 480, ang: 80, k: 330, pose: "hook", side: -1, rimW: 1 }); s += cell(0, 720, 500, 780, L2.svg + H2.svg, "limb, hook, side -1");
    const L3 = F.limb([20, 560], [[150, 90], [260, 520], [380, 130], [470, 600]], [.12, .1, .09, .08, .07], { k: 300, rimW: 1 }), H3 = F.hand({ x: 470, y: 600, ang: 90, k: 300, pose: "walk", rimW: 1 }); s += cell(500, 720, 600, 780, L3.svg + H3.svg, "4 elbows");
    const P = [[60, 330, .1], [140, 200, .12], [300, 130, .12], [430, 210, .1], [460, 380, .06, 0, -1], [330, 520, .07, 0, -1], [150, 540, .08, 0, -1], [70, 450, .06, 0, -1]], e = F.furEdge(P, { k: 330, n: 3 });
    s += cell(1100, 720, 500, 390, F.spine([[60, 330], [140, 200], [300, 130], [430, 210], [460, 380]], { k: 330, n: 8, side: -1 }) + F.form(e, { k: 330, rimW: 1, inner: F.ribs({ top: [[120, 260], [260, 170], [420, 260]], bot: [[130, 480], [280, 500], [430, 440]], n: 7, k: 330 }) }), "ribs, spine", [0, 0, 500, 600]);
    s += cell(1100, 1110, 500, 390, F.hand({ x: 100, y: 180, ang: 0, k: 460, pose: "flat", view: "palm", rimW: 1 }).svg, "palm");
    await sheet("it-kit", 1600, 1500, s, 1400);
  },
  async heads() {
    TP.mood("fire"); let s = ""; const W = 1800, r = (o) => IT.itHead({ x: 150, y: 185, k: 200, ...o }).svg;
    s += cell(0, 0, 560, 620, img("creature-ref.jpg", 0, 0, 728), "ref", [280, 590, 450, 500]) + cell(560, 0, 560, 620, IT.itHead({ x: 476, y: 973, k: 324, yaw: 16, pitch: 4, roll: 7 }).svg, "ours", [280, 590, 450, 500]) + cell(1120, 0, 330, 400, img("key-I1.jpg", 0, 0, 756), "I1", [300, 210, 252, 306]) + cell(1450, 0, 330, 400, IT.itHead({ x: 426, y: 440, k: 245 }).svg, "ours", [300, 210, 252, 306]);
    [[1120, { gape: 1, y: 130, k: 120, x: 105 }, "gape"], [1340, { talk: 1, x: 105, y: 130, k: 130 }, "talk 1"], [1560, { smile: 1, x: 105, y: 130, k: 130 }, "smile"]].forEach(([x, o, n]) => { s += cell(x, 400, 220, 220, r(o), n); });
    const L = [-80, -60, -40, -20, 20, 40, 60, 80, 100, 120, 150, 180].map((y) => [{ yaw: y }, "yaw " + y]).concat([[{ pitch: -20 }, "pitch -20"], [{ pitch: 30 }, "pitch 30"], [{ yaw: -62, pitch: 10, talk: 0.6 }, "-62 p10 talk"], [{ yaw: -30, roll: 78, sniff: 1 }, "-30 roll 78 sniff"], [{ yaw: -70, gape: 1, k: 160, y: 150 }, "-70 gape"], [{ yaw: 30, gape: 0.5, k: 170, y: 165 }, "30 gape .5"], [{ yaw: 0, smile: 0.5, look: [0.9, 0.5] }, "smile .5 look"], [{ ears: -1, tongue: 0.8, talk: 1, yaw: 12, pitch: 20 }, "ears -1, tongue"], [{ ears: 1, look: [-1, 0] }, "ears 1"], [{ roll: 90 }, "roll 90"], [{ yaw: -110, pitch: 10 }, "-110"], [{ yaw: 8, dark: 1 }, "dark"]]);
    L.forEach(([o, n], i) => { s += cell((i % 6) * 300, 625 + Math.floor(i / 6) * 330, 300, 330, r(o), n); });
    await sheet("it-heads", W, 625 + 4 * 330, s, 1500);
  },
};
export { SHEETS, cell, img, sheet, lab };
if (process.argv[1]?.endsWith("tailypo-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();

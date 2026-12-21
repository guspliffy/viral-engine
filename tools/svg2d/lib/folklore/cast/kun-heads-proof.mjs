// Proof sheets of the Kuntilanak film's heads, hair and shadow (K1).   node tools/svg2d/lib/folklore/cast/kun-heads-proof.mjs <sheet> [outdir]
//   sheets: girl | mama | hair | motion | views (a quick yaw row of both)   -> <outdir>/heads-girl.jpg ... (default: the clip's sheets folder)
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as KU from "../../legend-kun-look.mjs";
import { girlHead, kunHead, blinkAt, GIRL_EXPR, MAMA_EXPR } from "./kun-heads.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/kuntilanak/design/ref/";
const which = process.argv[2] ?? "views", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/kuntilanak/sheets";
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const wall = (x, y, w, h, c = KU.M.wallLit) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const neck = (h, k, col = KU.M.skin) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .12 * k},${y - .05 * k} L${x - .13 * k},${y + .34 * k} H${x + .15 * k} L${x + .12 * k},${y - .05 * k}Z" fill="${col}" stroke="${KU.E.ink}" stroke-width="${.026 * k}"/>`; };
const person = (h, k, col) => h.back + neck(h, k, col) + h.front;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${KU.defs()}<rect width="${W}" height="${H}" fill="#2a2233"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/kh-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const SHEETS = {
  async views() {
    let s = ""; const ys = [0, 12, 35, 60, 85, 110, 130, 180], k = 230;
    ys.forEach((y, i) => { const x = 20 + (i % 4) * 300, r = Math.floor(i / 4); for (const [j, f] of [girlHead, kunHead].entries()) { const Y = (r * 2 + j) * 330 + 10; KU.mood("calm"); s += wall(x, Y, 290, 320) + person(f({ x: x + 145, y: Y + 145, k: j ? k : k * .95, yaw: y, t: 1, look: [0, 0] }), k) + lab(y, x + 5, Y + 22); } });
    await sheet("views", 1240, 1340, s, 1240);
  },
  async hairq() {
    let s = ""; const k = 170; KU.mood("calm");
    const T = [["girl plaits 0", girlHead, { yaw: 0 }], ["girl plaits 35", girlHead, { yaw: 35 }], ["plaits 85", girlHead, { yaw: 85 }], ["plaits 180", girlHead, { yaw: 180 }], ["loose 35", girlHead, { yaw: 35, hair: { mode: "loose" } }],
      ["side 14", kunHead, { yaw: 14, roll: -11 }], ["side 35", kunHead, { yaw: 35 }], ["back 0", kunHead, { yaw: 0, hair: { mode: "back" } }], ["back 35", kunHead, { yaw: 35, hair: { mode: "back" } }], ["back 180", kunHead, { yaw: 180, hair: { mode: "back" } }],
      ["forward .5", kunHead, { yaw: 0, turn: 1, hair: { mode: "forward", u: .5, grow: .2 } }], ["forward 1", kunHead, { yaw: 0, turn: 1, hair: { mode: "forward", u: 1, grow: .2 } }], ["upside", kunHead, { yaw: 0, roll: 180, turn: 1, hair: { mode: "back", grow: .2, flowers: 3 } }], ["fall 1", kunHead, { yaw: 0, turn: 1, hair: { mode: "fall", u: 1 } }], ["split 180", kunHead, { yaw: 180, hair: { mode: "back", split: 1 } }]];
    T.forEach(([n, f, o], i) => { const x = (i % 5) * 330, y = Math.floor(i / 5) * 640, up = o.roll === 180; s += `<svg x="${x}" y="${y}" width="325" height="635" viewBox="0 0 325 635">` + wall(0, 0, 325, 635) + person(f({ x: 160, y: n.startsWith("fall") ? 460 : up ? 200 : 110, k, t: 1.3, ...o }), up ? 0.001 : k) + lab(n, 6, 22) + `</svg>`; });
    await sheet("hairq", 1650, 1920, s, 1500);
  },
};
export { sheet, SHEETS, lab, wall, neck, person, img };
await (SHEETS[which] ?? SHEETS.views)();

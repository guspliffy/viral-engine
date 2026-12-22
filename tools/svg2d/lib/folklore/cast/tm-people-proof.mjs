// Proof sheets of the husband and the old neighbour: node tm-people-proof.mjs <faces | poses | granny | key | motion | gate> [outdir]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import * as TM from "../../legend-tm-look.mjs";
import * as MAN from "./tm-man.mjs";
const OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/two-mouths/sheets/", KEY = "/home/user/viral-engine/storyboards/series/legend/two-mouths/design/ref/";
const { M } = TM;
const cell = (x, y, w, h, inner, lab, bg) => `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}"><rect width="${w}" height="${h}" fill="${bg ?? M.wall}"/>${inner}<text x="8" y="22" font-family="Georgia" font-size="18" fill="#fff">${lab}</text></svg>`;
const key = (n, x, y, w, h, s) => `<image href="data:image/jpeg;base64,${readFileSync(KEY + n + ".jpg").toString("base64")}" x="${-x * s}" y="${-y * s}" width="${941 * s}" height="${1672 * s}"/>`;
export const put = (b) => b.back + b.front + b.hands;
const hd = (o) => { const h = MAN.manHead(o); return h.back + h.front; };
async function save(name, w, h, body, max = 1200) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${TM.defs()}<rect width="${w}" height="${h}" fill="#241428"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const z = Math.min(1, max / Math.max(w, h)), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(w * z), height: Math.round(h * z) } });
  await p.setContent(`<body style="margin:0;background:#241428">${svg.replace(`width="${w}" height="${h}">`, `width="${Math.round(w * z)}" height="${Math.round(h * z)}">`)}</body>`); await p.screenshot({ path: OUT + "/" + name + ".jpg", type: "jpeg", quality: 88 }); await b.close(); console.log(name, w, h, "svg", Math.round(svg.length / 1024), "KB");
}
const SHEETS = {
  async faces() {
    const N = Object.keys(MAN.MAN_EXPR).filter((e) => e !== "neutral"), w = 290, h = 330; let s = "";
    N.forEach((e, i) => { s += cell((i % 6) * w, Math.floor(i / 6) * h, w, h, hd({ x: 135, y: 180, k: 225, yaw: 38, expr: e, t: 1, sweat: e === "crampSmile" ? 3 : 0, noseDrop: e === "dread" ? .8 : 0, blink: 0, look: e === "greedy" ? [.2, .7] : [.3, 0] }), e); });
    s += cell(0, 660, 600, 680, hd({ x: 290, y: 340, k: 560, yaw: 0, pitch: 25, expr: "crossEyed", t: 1, blink: 0, noseDrop: 1, sweat: 2 }), "front k 560, pitch 25");
    s += cell(600, 660, 330, 340, key("key-I1", 395, 170, 0, 0, 1.16), "key-I1") + cell(600, 1000, 330, 340, key("key-I2", 100, 660, 0, 0, 1.35), "key-I2") + cell(930, 660, 330, 340, key("key-I6", 190, 860, 0, 0, 1.2), "key-I6");
    s += cell(930, 1000, 330, 340, hd({ x: 170, y: 180, k: 235, yaw: 40, roll: -30, expr: "dread", look: [.1, -.9], t: 1, blink: 0 }), "up (roll -30)");
    [[0, "front"], [18, "18"], [60, "60"], [88, "profile"], [140, "140"], [180, "back"], [-38, "-38"], [-140, "-140"]].forEach(([y, l], i) => { s += cell(1260 + (i % 2) * 240, 660 + Math.floor(i / 2) * 170, 240, 170, hd({ x: 118, y: 92, k: 125, yaw: y, t: 1, blink: 0 }), l); });
    await save("h1-man-faces", 1740, 1340, s);
  },
  async poses() {
    const L = [["beamLie", { x: 330, y: 170, k: 150 }], ["beamLie", { x: 330, y: 170, k: 150, sink: .75 }, "sink .75"], ["beamLie", { x: 250, y: 200, k: 150, handR: [400, 130], head: { yaw: 0, expr: "held", look: [.8, 0] } }, "pushFish"], ["wriggle", { x: 230, y: 190, k: 130 }], ["wriggle", { x: 230, y: 190, k: 130, handL: [90, 270] }, "to box"], ["foot", { x: 130, y: 330, k: 100 }],
      ["hearth", { x: 160, y: 345, k: 125 }], ["coin", { x: 180, y: 345, k: 130 }], ["kneelUp", { x: 180, y: 345, k: 130 }], ["kneelBeam", { x: 180, y: 345, k: 130 }], ["hugBox", { x: 180, y: 345, k: 130 }], ["armClose", { x: 160, y: 190, k: 150 }],
      ["stand", { x: 180, y: 352, k: 52 }], ["rescue", { x: 170, y: 640, k: 110 }], ["rescue", { x: 170, y: 640, k: 110, sprig: true }, "sprig"], ["leaf", { x: 170, y: 640, k: 105 }], ["overShoulder", { x: 180, y: 190, k: 150 }], ["tub", { x: 200, y: 320, k: 125, flip: true }, "tub flip"],
      ["bowBack", { x: 210, y: 352, k: 55, phase: .1 }], ["run", { x: 200, y: 345, k: 52, phase: .0 }], ["run", { x: 200, y: 345, k: 52, phase: .3, view: "q" }, "run q"], ["tiptoe", { x: 190, y: 350, k: 54, phase: .1 }], ["sell", { x: 190, y: 350, k: 52, phase: .05 }], ["land", { x: 190, y: 350, k: 54, u: .32 }],
      ["hang", { x: 190, y: 40, k: 55 }], ["stretch", { x: 190, y: 190, k: 105 }], ["fall", { x: 190, y: 150, k: 100 }], ["lieFlat", { x: 190, y: 290, k: 165 }], ["stand", { x: 180, y: 352, k: 52, flip: true }, "stand flip"], ["land", { x: 190, y: 350, k: 54, u: .72 }, "dust"]], w = 380, h = 370; let s = "";
    L.forEach(([p, st, l], i) => { s += cell((i % 6) * w, Math.floor(i / 6) * h, w, h, `<rect y="${p === "beamLie" ? st.y : 345}" width="400" height="${p === "beamLie" ? 110 : 60}" fill="${M.beam}"/>` + put(MAN.man(p, { t: 1.2, ...st })), l ?? p); });
    await save("h1-man-poses", 6 * w, 5 * h, s, 1560);
  },
};
const which = process.argv[2]; TM.resetIds(); TM.mood("cosy");
if (SHEETS[which]) await SHEETS[which]();

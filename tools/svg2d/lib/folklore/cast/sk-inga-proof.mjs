// Inga's proof sheets (P1): node sk-inga-proof.mjs <heads | bodies | keys | motion | face> <out dir>  -> <name>.svg (+ .jpg through playwright)
import fs from "node:fs";
import { createRequire } from "node:module";
import * as SK from "../../legend-sk-look.mjs";
import * as I from "./sk-inga.mjs";
const [, , what = "heads", dir = "."] = process.argv, REF = new URL("../../../../../storyboards/series/legend/selkie/design/ref/", import.meta.url).pathname;
const img = (f, x, y, w, h, vb) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><image href="data:image/jpeg;base64,${fs.readFileSync(REF + f).toString("base64")}" width="${vb.split(" ")[4] ?? 562}" /></svg>`;
const label = (x, y, s) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="15" fill="#fff" opacity=".8">${s}</text>`;
async function put(name, W, H, body, bg = "#3f4a6a") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${SK.defs()}${body}</svg>`; fs.writeFileSync(`${dir}/${name}.svg`, svg);
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.setContent(`<body style="margin:0">${svg}</body>`); await p.screenshot({ path: `${dir}/${name}.jpg`, type: "jpeg", quality: 87 }); await b.close(); console.log(name, svg.length);
}
const hd = (o) => { const h = I.ingaHead(o); return h.back + h.front; };
if (what === "heads") {
  SK.resetIds(); SK.mood("lamp"); let s = "";
  [0, 16, 32, 55, 85, 130, 160, 180, -14, -50].forEach((yaw, i) => { s += hd({ x: 62 + i * 119, y: 90, k: 112 * 1, yaw, t: 1, seed: 3 }) + label(40 + i * 119, 22, yaw); });
  Object.keys(I.INGA_EXPR).forEach((e, i) => { const x = 85 + (i % 9) * 128, y = 330 + Math.floor(i / 9) * 215; s += `<g transform="translate(${x} ${y}) scale(.55)">${hd({ x: 0, y: 0, k: 240, yaw: [32, 20, 40][i % 3], expr: e, t: 1.2, seed: 3 })}</g>` + label(x - 40, y - 85, e); });
  await put("inga-heads", 1200, 860, s);
}
if (what === "face") {
  SK.resetIds(); SK.mood("lamp"); const k = 330; let s = img("crop-I7-heads.jpg", 0, 0, 400, 560, "0 320 250 320 560");
  s += hd({ x: 590, y: 210, k: 340, yaw: 85, roll: -38, lie: true, expr: "scared", look: [.6, -.7], t: 1 }) + hd({ x: 990, y: 210, k: 340, yaw: 24, expr: "awake", t: 1 }) + hd({ x: 200, y: 770, k: 330, yaw: 85, roll: -38, lie: true, expr: "pretend", t: 1 }) + hd({ x: 600, y: 770, k: 330, yaw: 32, cheeks: 1, wet: 1, float: 1, expr: "brave", t: 1, rim: { side: 1, col: SK.E.moonRim, a: .9 } }) + hd({ x: 990, y: 770, k: 330, yaw: 0, expr: "gasp", wet: 1, t: 1 });
  await put("face", 1200, 1160, s);
}
const fig = (pose, st, h = {}) => { const b = I.ingaBody(pose, st), q = I.ingaHead({ ...b.at.headAt, t: st.t ?? 1, seed: 3, rim: st.rim, ...h }); return q.back + b.back + (b.handsBack ?? "") + b.front + q.front + b.hands; };
const BOD = [
  ["bed", { x: 90, y: 150, k: 130, arms: "onQuilt" }, { expr: "scared", look: [.6, -.7] }], ["bed", { x: 90, y: 150, k: 130, arms: "up", handL: [265, 60], handR: [290, 110] }, { expr: "joy", look: [1, -.3] }], ["pillow", { x: 150, y: 110, k: 150, arms: "onQuilt" }, { expr: "peek" }], ["pillow", { x: 150, y: 110, k: 150, arms: "hem", hem: 262, yaw: -14, roll: -6 }, { expr: "watch", look: [0, -1] }],
  ["rimTop", { x: 120, y: 80, k: 118 }, { expr: "count" }], ["rimTop", { x: 120, y: 80, k: 118, lay: 1 }, { expr: "sad" }], ["under", { x: 150, y: 90, k: 125, wet: 1 }, { expr: "brave", cheeks: 1 }], ["rim", { x: 145, y: 100, k: 130, rimY: 278, wet: 1 }, { expr: "gasp", talk: .6 }],
  ["bust", { x: 150, y: 125, k: 170 }, { expr: "stare" }], ["stand", { x: 150, y: 98, k: 58 }, { expr: "scared" }], ["pull", { x: 150, y: 145, k: 92 }, { expr: "tearful" }], ["pull", { x: 150, y: 145, k: 92, pull: 1 }, { expr: "decide", yaw: 60 }],
  ["drag", { x: 110, y: 90, k: 120, pull: .8 }, { expr: "decide" }], ["nose", { x: 110, y: 100, k: 140, rimY: 250 }, { expr: "crushed" }], ["behind", { x: 150, y: 110, k: 145 }, {}], ["carried", { x: 90, y: 80, k: 100, lips: 1 }, { expr: "secret" }],
  ["sea", { x: 120, y: 100, k: 140, waterY: 270, wet: 1 }, { expr: "small" }], ["stand", { x: 150, y: 80, k: 58, up: 0 }, { expr: "stare" }], ["carried", { x: 90, y: 80, k: 100, lips: 0 }, { expr: "wonder" }],
];
if (what === "bodies") {
  SK.resetIds(); SK.mood("lamp"); let s = ""; BOD.forEach(([p, st, h], i) => { const x = (i % 5) * 240, y = Math.floor(i / 5) * 300; s += `<clipPath id="c${i}"><rect x="${x}" y="${y}" width="238" height="298"/></clipPath><g clip-path="url(#c${i})"><g transform="translate(${x} ${y}) scale(.8 1) scale(1 .8)"><rect width="300" height="375" fill="#33405f"/>${fig(p, { t: 1, ...st }, h)}</g></g>` + label(x + 8, y + 290, p); });
  const w = I.ingaWrist({ x: 1090, y: 1050, k: 230, ang: -62 }); s += `<g>${w.svg}</g>` + label(970, 1190, "wrist");
  await put("inga-bodies", 1200, 1200, s);
}

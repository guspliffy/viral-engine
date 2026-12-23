// Proof sheets of designer D (the drowned). node fy-dead-proof.mjs <heads|busts|ring|crowd|motion> <out name without ext> [scale]
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
import * as FD from "./fy-dead.mjs";
const OUT = "/home/user/viral-engine/out/fy-D/", REF = "/home/user/viral-engine/storyboards/series/legend/ladle/design/ref/";
const { M, E } = FY;
export const kb = (s) => (s.length / 1024).toFixed(1) + " KB";
const label = (x, y, s, c = "#dfe8ee", z = 22) => `<text x="${x}" y="${y}" font-family="Arial" font-size="${z}" fill="${c}">${s}</text>`;
const img = (f) => `data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}`;
async function shot(name, W, H, body, scale = 0.5) {
  mkdirSync(OUT, { recursive: true }); const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${body}</svg>`; writeFileSync(OUT + name + ".svg", svg);
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } });
  await p.setContent(`<body style="margin:0">${svg.replace(/^<svg /, `<svg style="width:${Math.round(W * scale)}px;height:${Math.round(H * scale)}px;display:block" `)}</body>`);
  await p.screenshot({ path: OUT + name + ".jpg", type: "jpeg", quality: 88 }); await b.close(); console.log(name, W, H, kb(svg));
}
const T = {
  async heads(name) { FY.resetIds(); FY.mood("lamp"); const W = 1800, H = 1900; let s = `<rect width="${W}" height="${H}" fill="#101c26"/><image href="${img("crop-face.jpg")}" x="0" y="0" width="630" height="770"/>`;
    const put = (o) => { const h = FD.deadHead(o); s += h.back + h.front; return h; };
    const a = put({ x: 950, y: 330, k: 555, v: 0, jaw: 1, t: 1 }); console.log("close head", kb(a.back + a.front)); put({ x: 1480, y: 330, k: 500, v: 4, jaw: 0.8, yaw: -18, t: 1, rim: { side: -1, col: E.rimLamp, a: 0.9 } });
    let mx = 0; for (let i = 0; i < 6; i++) { const h = put({ x: 150 + i * 300, y: 910, k: 235, v: i, jaw: 0.75, yaw: [0, 25, -20, 30, -28, 12][i], t: 1 }); mx = Math.max(mx, (h.back + h.front).length); } console.log("ring head", (mx / 1024).toFixed(1));
    [[-60, 0], [-35, 0], [35, 0], [60, 0], [80, 0], [92, -10]].forEach(([yaw, pitch], i) => put({ x: 150 + i * 300, y: 1210, k: 235, v: i % 4, jaw: 0.75, yaw, pitch, t: 1 }));
    [[0, -60], [30, -45], [0, -30], [0, 20], [-20, -20, 180], [40, -25, 135]].forEach(([yaw, pitch, roll = 0], i) => put({ x: 150 + i * 300, y: 1510, k: 235, v: (i + 2) % 6, jaw: 0.75, yaw, pitch, roll, t: 1 }));
    [0, 0.25, 0.5, 1].forEach((jaw, i) => put({ x: 130 + i * 230, y: 1770, k: 200, v: i, jaw, t: 1 })); [1, 1, 1, 2, 2, 2].forEach((far, i) => put({ x: 1050 + i * 130, y: 1770, k: 140, v: i, jaw: 0.7, far, yaw: (i % 3 - 1) * 30, t: 1 }));
    await shot(name, W, H, s, 0.66); },
  async busts(name) { FY.resetIds(); FY.mood("lamp"); const W = 1800, H = 1700; let s = `<rect width="${W}" height="${H}" fill="#101c26"/>`;
    const put = (o) => { const h = FD.deadBust({ t: 1, ...o }); s += h.back + h.front; return h; };
    const z = put({ x: 330, y: 260, k: 400, v: 0, jaw: 0.9, arms: [{ side: -1, to: [80, 1130], pose: "ask", ang: 110 }, { side: 1, to: [760, 760], pose: "ask" }], net: -1 }); console.log("close bust", kb(z.back + z.front));
    const y = put({ x: 1000, y: 160, k: 210, v: 1, yaw: 25, pitch: -15, jaw: 0.8, arms: [{ side: -1, to: [1250, 520], pose: "askTop" }], neckBend: -0.05 }); console.log("ring bust", kb(y.back + y.front));
    put({ x: 1530, y: 160, k: 210, v: 2, yaw: -25, pitch: -15, jaw: 0.8, arms: [{ side: -1, to: [1330, 640], pose: "askTop" }, { side: 1, to: [1700, 640], pose: "hang", ang: 90 }] });
    put({ x: 1000, y: 820, k: 200, v: 3, yaw: 80, pitch: -30, jaw: 0.8, view: "back", net: -1, turn: 40, arms: [{ side: 1, to: [1290, 780], pose: "askTop" }] });
    put({ x: 1530, y: 1000, k: 220, v: 4, roll: 165, pitch: -20, view: "back", tilt: 0, neck: 0.2, net: 1, arms: [{ side: 1, to: [1740, 760], pose: "askTop", ang: -90 }, { side: -1, to: [1300, 760], pose: "askTop", ang: -90 }] });
    [1, 1, 2, 2].forEach((far, i) => put({ x: 100 + i * 190, y: 1330, k: 120, v: i, far, yaw: 10 - i * 8 })); put({ x: 1000, y: 1330, k: 180, v: 5, yaw: -10, rim: { side: 1, col: E.rimLamp }, arms: [{ side: -1, to: [840, 1210], pose: "open", ang: -90 }, { side: 1, to: [1190, 1210], pose: "open", ang: -90, thumb: -1 }] });
    await shot(name, W, H, s, 0.66); },
};
export { shot, label, img, T };
if (process.argv[1]?.endsWith("fy-dead-proof.mjs")) { const [, , what, name = what, sc] = process.argv; await T[what](name, sc ? +sc : undefined); }

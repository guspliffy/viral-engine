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
const oval = () => { const B = FP.BOAT; return `<path d="M538 480C700 640 800 800 800 1000C800 1240 700 1440 538 1540C376 1440 288 1240 288 1000C288 800 376 640 538 480Z" fill="${M.woodD}" stroke="${E.ink}" stroke-width="8"/><path d="M538 540C670 680 762 820 762 1000C762 1220 670 1390 538 1480C406 1390 326 1220 326 1000C326 820 406 680 538 540Z" fill="${M.board}"/><circle cx="700" cy="607" r="60" fill="${E.lamp}"/><ellipse cx="536" cy="1000" rx="110" ry="170" fill="${M.jacket}"/><circle cx="536" cy="806" r="86" fill="${M.hair}"/><circle cx="534" cy="826" r="60" fill="${M.skin}"/>`; };
const fr = (i, body, z = 1, hy = 1920) => `<svg x="${i[0]}" y="${i[1]}" width="${1080 * z}" height="${hy * z}" viewBox="0 0 1080 ${hy}"><rect width="1080" height="1920" fill="${M.sea}"/>${body}</svg>`;
const T = {
  async close(name) { FY.resetIds(); FY.mood("lamp"); const b = FD.deadBust({ x: 540, y: 540, k: 790, v: 0, jaw: 1, t: 1, neck: 0.4, wl: 1.0, net: -1, float: false, belt: false }); console.log(kb(b.back)); await shot(name, 1900, 1100, `<rect width="1900" height="1100" fill="${M.sea}"/>` + b.back + `<image href="${img("crop-face.jpg")}" x="1000" width="900" height="1100"/>`, 0.62); },
  async crowd(name) { FY.resetIds(); FY.mood("sea"); let s = ""; const put = (i, f) => { const b = f(); console.log(i, kb(b)); s += fr([(i % 3) * 1100, Math.floor(i / 3) * 1440], b, 1, 1920); }, rail = (y) => `<rect x="-20" y="${y}" width="1120" height="70" fill="${M.woodD}" stroke="${E.ink}" stroke-width="8"/>`;
    put(0, () => { const c = FD.crowd(1, { y: 1180, rows: 3, k: 190, turn: 0 }); return c.back + rail(1180); }); put(1, () => { const c = FD.crowd(1, { y: 1180, rows: 3, k: 190, turn: 1, at: [470, 860], palms: 1 }); return c.back + rail(1180); }); put(2, () => { const c = FD.crowd(1, { y: 1300, rows: 2, k: 240, turn: 1, at: [540, 900], fists: 1, both: true, seed: 3 }); return c.back + rail(1300); });
    await shot(name, 3280, 1420, s, 0.42); },
  async crowd2(name) { FY.resetIds(); FY.mood("sea"); let s = ""; const put = (i, f) => { const b = f(); console.log(i, kb(b)); s += fr([(i % 3) * 1100, 0], b); }, rail = (y) => `<rect x="-20" y="${y}" width="1120" height="70" fill="${M.woodD}" stroke="${E.ink}" stroke-width="8"/>`;
    put(0, () => FD.wall(1, { pass: 0.75 }).back); put(1, () => { const c = FD.scoopers(0.95); return c.back + rail(1400) + c.hands; }); put(2, () => { FY.mood("lamp"); const c = FD.faceUp(2.9); return c.back + rail(1470) + c.front; }); await shot(name, 3280, 1920, s, 0.42); },
  async frame(name) { FY.resetIds(); FY.mood("lamp"); const r = FD.ring(0.4, { reach: 0.4 }); await shot(name, 1080, 1920, `<rect width="1080" height="1920" fill="${M.sea}"/>` + r.behind + oval() + r.front, 1); },
  async ring(name, sc = "0.6") { FY.resetIds(); FY.mood("lamp"); const st = { reach: 0.4 }, r = FD.ring(0.4, st); console.log("ring", kb(r.behind + r.front)); let s = `<rect width="1080" height="1920" fill="${M.sea}"/>` + r.behind + oval() + r.front;
    await shot(name, 2200, 1920, `<svg width="1080" height="1920" viewBox="0 0 1080 1920">${s}</svg>` + `<image href="${img("key-I1.jpg")}" x="1120" width="1080" height="1920"/>`, 0.62); },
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
    const z = put({ x: 330, y: 260, k: 400, v: 0, jaw: 0.9, arms: [{ side: -1, to: [70, 1230], pose: "hang", ang: 100 }, { side: 1, to: [830, 300], pose: "ask" }], net: -1 }); console.log("close bust", kb(z.back + z.front));
    const y = put({ x: 1000, y: 160, k: 210, v: 1, yaw: 25, pitch: -15, jaw: 0.8, arms: [{ side: -1, to: [1330, 520], pose: "askTop" }], neckBend: -0.05 }); console.log("ring bust", kb(y.back + y.front));
    put({ x: 1530, y: 160, k: 210, v: 2, yaw: -25, pitch: -15, jaw: 0.8, arms: [{ side: -1, to: [1230, 620], pose: "askTop" }, { side: 1, to: [1700, 640], pose: "hang", ang: 90 }] });
    put({ x: 1000, y: 820, k: 200, v: 3, yaw: 80, pitch: -30, jaw: 0.8, view: "back", net: -1, turn: 40, arms: [{ side: 1, to: [1290, 780], pose: "askTop" }] });
    put({ x: 1530, y: 1000, k: 220, v: 4, roll: 165, pitch: -20, view: "back", tilt: 0, neck: 0.2, net: 1, arms: [{ side: 1, to: [1780, 560], pose: "askTop", ang: -90 }, { side: -1, to: [1330, 560], pose: "askTop", ang: -90 }] });
    [1, 1, 2, 2].forEach((far, i) => put({ x: 100 + i * 190, y: 1330, k: 120, v: i, far, yaw: 10 - i * 8 })); put({ x: 1000, y: 1330, k: 180, v: 5, yaw: -10, rim: { side: 1, col: E.rimLamp }, arms: [{ side: -1, to: [800, 900], pose: "open", ang: -90 }, { side: 1, to: [1220, 900], pose: "open", ang: -90, thumb: -1 }] });
    await shot(name, W, H, s, 0.66); },
};
export { shot, label, img, T };
if (process.argv[1]?.endsWith("fy-dead-proof.mjs")) { const [, , what, name = what, sc] = process.argv; await T[what](name, sc ? +sc : undefined); }

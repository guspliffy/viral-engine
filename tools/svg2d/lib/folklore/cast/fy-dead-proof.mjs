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
const strip = (rows, z, h) => { let s = "", y = 0; for (const r of rows) { r.f.forEach((body, i) => { s += `<svg x="${i * (1080 * z + 6)}" y="${y}" width="${1080 * z}" height="${(r.h ?? h) * z}" viewBox="0 ${r.y ?? 0} 1080 ${r.h ?? h}"><rect y="-10" width="1080" height="1940" fill="${r.bg}"/>${body}</svg>`; }); y += (r.h ?? h) * z + 6; } return [s, y]; };
const seq = (n, t0, dt, f) => Array.from({ length: n }, (_, i) => f(t0 + i * dt)), railAt = (y) => `<rect x="-20" y="${y}" width="1120" height="70" fill="${M.woodD}" stroke="${E.ink}" stroke-width="8"/>`;
async function real(t, st, o = {}) { // frame of the ring with the real sea, boat, girl
  const BO = await import("../../legend-fy-boat.mjs"), SEA = await import("../../legend-fy-sea.mjs"), { FM, aimCam } = await import("./fy-moves.mjs"), { makeNami } = await import("../base/people/fy-nami.mjs"), { scene, resetIds } = await import("../base/figure.mjs");
  const nami = makeNami(), mv = FM.kneelLadle({ a: nami }), cam = aimCam(mv, 0, FP.VIEWS.ABOVE.heads.nami); FY.resetIds(); resetIds(); FY.mood("lamp");
  const s = SEA.sea("ABOVE", t, { lanterns: 0 }), b = BO.boat("ABOVE", t, { oar: "in", ...o.boat }), r = FD.ring(t, st), f = mv.at(t); console.log("sea", kb(s.back + s.mid + s.front), "boat", kb(b.back + b.mid + b.front), "ring", kb(r.behind + r.front));
  return s.back + r.behind + s.mid + `<g transform="${b.bob}">${b.back}${b.mid}${scene(f.people, f.solids, cam).svg}${b.front}</g>` + r.front + s.front + `<g style="mix-blend-mode:screen">${s.light}${b.light}</g>` + FY.vignette(); }
const T = {
  async views(name) { FY.resetIds(); FY.mood("lamp"); let s = ""; const put = (i, b) => { s += fr([i * 1100, 0], b); };
    put(0, FD.faceUp(1.0).back + railAt(1470)); put(1, FD.faceUp(3).back + railAt(1470)); { const c = FD.scoopers(1.02); put(2, c.back + c.hands + railAt(1400)); } FY.mood("sea"); { const c = FD.crowd(1, { y: 1500, rows: 3, k: 250, turn: 1, palms: 1, both: true, at: [420, 1130], seed: 2, rim: { side: 1, col: E.rimIce, a: 0.6 } }); console.log("crowd k250", kb(c.back)); put(3, c.back + railAt(1500)); }
    await shot(name, 4400, 1920, s, 0.4); },
  async full(name) { const a = await real(0.9, { reach: 0.4 }); await shot(name, 2700, 1920, `${FY.defs()}<svg width="1080" height="1920" viewBox="0 0 1080 1920">${a}</svg><image href="${img("key-I1.jpg")}" x="1100" width="1080" height="1920"/><svg x="2200" y="0" width="360" height="640" viewBox="0 0 1080 1920">${a}</svg><image href="${img("key-I1.jpg")}" x="2200" y="660" width="360" height="640"/>`, 0.625); },
  async motion(name) { FY.resetIds(); FY.mood("lamp"); const rg = (st) => { const r = FD.ring(st.t, st); return r.behind + oval() + r.front; }, bg = M.sea;
    const rows = [
      { bg, y: 420, h: 1000, f: seq(8, 0.33, 1 / 12, (t) => rg({ t, reach: 0.4 * FD.turn10((t - 0.4) / 0.4) })) }, { bg, y: 420, h: 1000, f: seq(8, 0, 2.4 / 8, (t) => rg({ t, cord: "none", turnUp: (t - 0.2) / 0.7, near: (t - 0.9) / 1.2 })) },
      { bg, y: 780, h: 520, f: seq(8, 1.5, 1 / 14, (t) => FD.crowd(t, { y: 1180, rows: 3, k: 190, turn: (t - 1.55) / 0.34, at: [470, 860] }).back + railAt(1180)) },
      { bg, y: 480, h: 1080, f: [0.15, 0.4, 0.7, 1.1, 1.6, 1.9, 2.3, 3].map((t) => FD.faceUp(t).back + railAt(1470)) },
      { bg, y: 620, h: 880, f: seq(8, 0.35, 1.2 / 8, (t) => { const c = FD.scoopers(t); return c.back + c.hands + railAt(1400); }) },
      { bg, y: 420, h: 1000, f: seq(8, 0.5, 0.1, (t) => rg({ t, cord: "none", grab: (t - 0.55) / 0.5 })) } ];
    const [s, h] = strip(rows, 0.2, 1920); await shot(name, 8 * 222, Math.round(h), s, 0.675); },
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

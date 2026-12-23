// Hoichi proof sheets (A2): node tools/svg2d/lib/folklore/cast/ho-hoichi-proof.mjs <sheet> [out.jpg]      sheets: heads glass poses lute motion      (HO_OUT = folder, default /tmp/ho-A2)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync, copyFileSync } from "node:fs";
import * as HO from "../../legend-ho-look.mjs";
import { resetIds } from "../base/figure.mjs";
import { hoichiHead, EXPR_NAMES } from "./ho-hoichi-head.mjs";
import { hoichi } from "./ho-hoichi.mjs";
import { lute } from "./ho-lute.mjs";
const OUT = process.env.HO_OUT ?? "/tmp/ho-A2"; mkdirSync(OUT, { recursive: true });
const REF = new URL("../../../../../storyboards/series/legend/hoichi/design/ref/", import.meta.url).pathname, img = (f, x, y, w, h, crop = "") => `<svg x="${x}" y="${y}" width="${w}" height="${h}" ${crop ? `viewBox="${crop}"` : ""} preserveAspectRatio="xMidYMid slice"><image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}" ${crop ? "" : `width="${w}" height="${h}"`}/></svg>`;
export async function shoot(svg, W, H, file, scale = 1) { const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } }); writeFileSync(`${OUT}/${file}.html`, `<body style="margin:0;background:#888"><svg xmlns="http://www.w3.org/2000/svg" width="${W * scale}" height="${H * scale}" viewBox="0 0 ${W} ${H}">${svg}</svg>`); await p.goto(`file://${OUT}/${file}.html`); await p.screenshot({ path: `${OUT}/${file}.jpg`, type: "jpeg", quality: 88 }); await b.close(); console.log(`${OUT}/${file}.jpg`, (svg.length / 1024).toFixed(0) + " KB"); }
const label = (x, y, s, c = "#222") => `<text x="${x}" y="${y}" font-size="20" font-family="sans-serif" fill="${c}">${s}</text>`, start = (m) => { HO.resetIds(); resetIds(); HO.mood(m); };
const KB = (s) => (s.length / 1024).toFixed(0);
export const SHEETS = {
  async heads() {
    start("eve"); let s = `<rect width="2000" height="2400" fill="#d8c8a4"/>`; const H = (o, lab) => { const h = hoichiHead({ t: 1.2, neck: true, blink: 0, ...o }); s += h.back + h.front + label(o.x - 90, o.y + o.k * 0.8, lab ?? ""); return h; };
    [[-90, "-90"], [-40, "-40"], [0, "0"], [35, "35"], [62, "62"], [90, "90"], [150, "150"], [180, "180"]].forEach(([y, l], i) => H({ x: 130 + i * 248, y: 170, k: 240, yaw: y }, l));
    [[30, 22, 0], [30, -20, 0], [0, 15, -14], [-60, 10, 10]].forEach(([y, p, r], i) => H({ x: 130 + i * 248, y: 480, k: 240, yaw: y, pitch: p, roll: r, expr: "smile" }, `yaw ${y} pitch ${p} roll ${r}`));
    [[0], [-38], [60], [170]].forEach(([y], i) => H({ x: 1122 + i * 248, y: 480, k: 240, yaw: y, bandage: 1, expr: "wait" }, "bandage"));
    const L = EXPR_NAMES.filter((e) => !["fade", "wrong", "smile", "closed"].includes(e)); const X = [...L.map((e) => [e, { expr: e, tear: { touched: 0.8, shutTight: 0.7, joy: 0 }[e] ?? 0, oneTear: e === "shutTight", sweat: e === "held" ? 0.6 : 0, talk: e === "proud" ? 0 : 0 }]), ...[0, 0.3, 0.62, 1].map((u) => ["fade " + u, { expr: "fade", eu: u }]), ...[0, 0.5, 1].map((u) => ["wrong " + u, { expr: "wrong", eu: u, bandage: 1 }]), ["calm + talk", { talk: 0.8 }], ["wet run", { wet: 1, expr: "proud", talk: 0.4 }]];
    X.forEach(([l, o], i) => H({ x: 130 + (i % 8) * 248, y: 800 + Math.floor(i / 8) * 310, k: 240, yaw: [0, 18, -18, 30][i % 4], ...o }, l));
    s += img("crop-cast-faces.jpg", 0, 1640, 1180, 388); for (const [i, e] of [["laugh", 0], ["shutTight", 1], ["wait", 2]].map((v, i) => [i, v[0]])) H({ x: 1310 + i * 250, y: 1810, k: 215, yaw: [-22, 0, -30][i], expr: e, bandage: i === 2 ? 1 : 0 }, e);
    await shoot(s, 2000, 2060, "heads", 0.6);
  },
  async glass() {
    start("night"); let s = img("key-I1-google-v4.jpg", 0, 0, 756, 1344), gb = (x, id) => `<g transform="translate(${x} 0)"><svg width="756" height="1344" viewBox="0 0 1080 1920">` ; const garden = `<rect width="1080" height="1920" fill="${HO.M.sky}"/><rect y="900" width="1080" height="260" fill="${HO.M.skyLow}"/><circle cx="771" cy="886" r="64" fill="${HO.M.moon}"/><path d="M0 1180Q200 960 420 1100T800 1080T1080 960V1560H0Z" fill="${HO.M.tree}"/><path d="M0 1300Q300 1180 620 1290T1080 1240V1560H0Z" fill="${HO.M.grass}"/><rect x="820" y="1120" width="80" height="260" fill="${HO.M.stone}"/><rect x="100" y="1400" width="380" height="60" rx="30" fill="${HO.M.seaLit}"/><rect y="1521" width="1080" height="400" fill="${HO.M.floor}"/>${[0, 180, 400, 640, 860].map((x) => `<path d="M${x + 60} 1521L${x - 60} 1920" stroke="${HO.M.floorD}" stroke-width="5"/>`).join("")}`;
    const h = hoichi("kneel", { x: 540, y: 985, k: 253, wear: "loin", write: 1, t: 1.2, tilt: 0.2, head: { expr: "held" } }), lu = lute({ x: 786, y: 1700, len: 470, ang: -42, squash: 0.8 }); console.log("glass figure", KB(h.svg), "KB, lute", KB(lu.svg)); s += gb(756) + garden + h.svg + lu.svg + "</svg></g>";
    const c = hoichi("kneel", { x: 540, y: 960, k: 640, wear: "loin", write: 1, t: 2.2, head: { expr: "shutTight", tear: 0.7, oneTear: true } }); console.log("glass k640", KB(c.svg)); s += gb(1512) + garden + c.svg + "</svg></g>"; await shoot(s, 2268, 1344, "glass", 0.529);
    s = ""; [0.15, 0.4, 0.62, 0.8, 0.9].forEach((w, i) => { const q = hoichi("kneel", { x: 540, y: 985, k: 253, wear: "loin", write: w, t: 1.2 }); console.log("write", w, KB(q.svg)); s += `<g transform="translate(${i * 450} 0)"><svg width="440" height="782" viewBox="0 0 1080 1920">${garden}${q.svg}</svg></g>`; }); const p = hoichi("kneel", { x: 540, y: 985, k: 253, wear: "loin", write: 1, t: 1.2 }); s += `<g transform="translate(2250 0)"><svg width="270" height="480" viewBox="0 0 1080 1920">${garden}${p.svg}</svg><g transform="translate(0 490)"><svg width="270" height="290" viewBox="0 0 1080 1160">${garden}${hoichi("kneel", { x: 300, y: 560, k: 520, yaw: 18, wear: "loin", write: 1, t: 1 }).svg}</svg></g></g>`; await shoot(s, 2520, 782, "growth", 0.476);
  },
  async lute() {
    start("night"); let s = `<rect width="2400" height="1500" fill="${HO.M.floor}"/>${[200, 640, 1080, 1520, 1960].map((x) => `<path d="M${x} 0V1500" stroke="${HO.M.floorD}" stroke-width="6"/>`).join("")}`; const L = (o) => { const l = lute(o); s += l.svg; return l; };
    console.log("lute 1350", KB(L({ x: 560, y: 700, len: 1150, ang: -28 }).svg)); [[0.02, 1], [0.12, 0], [0.25, 0], [0.45, 0], [1, 0]].forEach(([u, tr], i) => L({ x: 1330 + (i % 3) * 400, y: 330 + Math.floor(i / 3) * 420, len: 480, ang: -60, strings: { snap: u, tremble: tr }, t: 0.3 + u }));
    L({ x: 2130, y: 760, len: 480, ang: -60, print: 1, strings: { broken: 1 } }); L({ x: 1400, y: 1240, len: 440, ang: -42, squash: 0.8 }); s += img("key-I1-google-v4.jpg", 1700, 1000, 560, 480, "420 1060 336 288"); await shoot(s, 2400, 1500, "lute", 0.5);
  },
  async motion() {
    start("night"); let s = `<rect width="2640" height="2400" fill="${HO.M.wall}"/>`; const row = (r, n, f, lab) => { for (let i = 0; i < n; i++) { const x = i * 220, id = `cl${r}_${i}`; s += `<svg x="${x + 3}" y="${r * 400 + 3}" width="214" height="394" viewBox="0 0 214 394"><rect width="214" height="394" fill="${HO.M.paperD}"/>${f(i)}</svg>`; void id; } s += label(8, r * 400 + 390, lab, "#fff"); }, g = { wear: "loin", write: 1 };
    row(0, 12, (i) => hoichi("play", { x: 100, y: 95, k: 90, yaw: 14, t: i / 12, strength: 0.9 }).svg, "play, 12 fps");
    row(1, 12, (i) => lute({ x: 107, y: 200, len: 330, ang: -62, strings: { snap: Math.max(0, (i - 2) / 9), tremble: i < 3 ? 1 : 0 }, t: i / 12 }).svg, "snap");
    row(2, 12, (i) => { const u = i / 11, j = Math.sin(Math.PI * Math.min(1, u * 2.2)) * (u < 0.46 ? 1 : 0.0); return hoichi("kneel", { x: 107, y: 180, k: 150, yaw: 16, t: i / 12, wear: "loin", write: 0.9, jump: Math.max(j, 0.35 + 0.15 * Math.sin(i * 2)), ears: { twitch: j }, head: { roll: -10 * u + 3 * Math.sin(i * 2), pitch: -6 * u, expr: { from: "calm", to: "laugh", u: Math.min(1, u * 3) } } }).svg; }, "tickled, laughs");
    row(3, 12, (i) => hoichi("handsUp", { x: 107, y: 150, k: 120, t: i / 12, ...g, u: i / 11 }).svg, "hands start up");
    row(4, 12, (i) => hoichi("kneel", { x: 107, y: 190, k: 260, t: i / 12, ...g, ears: { L: 1, R: i < 8 ? 1 : 0 }, swallow: i / 11, head: { expr: { from: "held", to: "shutTight", u: i / 6 }, tear: i / 11, oneTear: true } }).svg, "tear, swallow, one ear gone");
    row(5, 12, (i) => hoichi({ from: "play", to: "hush", u: i / 11 }, { x: 100, y: 110, k: 110, yaw: 14, t: i / 12, wet: 1 }).svg, "play to hush"); await shoot(s, 2640, 2400, "motion", 0.4545);
  },
  async poses() {
    start("eve"); let s = `<rect width="2400" height="2700" fill="#c8b48c"/>`; const N = [];
    const P = (i, pose, o, lab) => { const x = 170 + (i % 7) * 345, y = 190 + Math.floor(i / 7) * 660, h = hoichi(pose, { x, y, k: 120, t: 1.3, tilt: 0.16, ...o }); s += h.svg + label(x - 130, y + 440, `${lab ?? pose} ${KB(h.svg)}K ${h.notes.length ? "!" + h.notes.length : ""}`); if (h.notes.length) N.push([lab ?? pose, [...new Set(h.notes.map((q) => q.kind + " " + q.who + " " + q.text))].slice(0, 5)]); };
    [["kneel", { wear: "loin" }, "loin front"], ["kneel", { wear: "loin", yaw: 35 }, "loin 35"], ["kneel", { wear: "loin", yaw: 180 }, "loin back"], ["handsUp", { wear: "loin", u: 0.65 }, "handsUp .65"], ["kneel", { yaw: 0 }, "robe front"], ["kneel", { yaw: 150 }, "robe 150"], ["sit", { yaw: -25 }, "sit"],
      ["play", { yaw: 14, strength: 0.7 }], ["play", { yaw: 14, strength: 1, t: 1.95 }, "play 2"], ["play", { yaw: -30, bandage: 1, sleeve: "up", lute: { broken: 1 } }, "play broken"], ["tune", { yaw: 14 }], ["press", { yaw: 12 }], ["collar", { yaw: 24 }], ["bow", { yaw: 24 }],
      ["stand", { yaw: 34, bandage: 1, washOff: 0.3, lute: { broken: 1 } }], ["stroke", { yaw: 40, bandage: 1 }], ["takeOff", { yaw: 40, bandage: 1, rest: 0.6 }], ["give", { yaw: 42, bandage: 1 }], ["walk", { yaw: 62, phase: 0.1 }], ["run", { yaw: -80, phase: 0.35, wet: 1 }], ["hush", { yaw: 14, wet: 1 }],
      ["play", { yaw: 178 }, "play back"], ["walk", { yaw: 180, phase: 0.6 }, "walk back"], ["cheek", { yaw: 40, bandage: 1, lute: { broken: 1, print: 1 } }], ["lie", { wear: "under", bandage: 1, cover: true, lieRoll: -14, tilt: 0 }], ["stand", { yaw: 0, lute: false }, "stand front"], ["stand", { yaw: 90, lute: false }, "stand 90"], ["play", { yaw: 62 }, "play 62"]].forEach(([p, o, l], i) => P(i, p, o, l));
    N.forEach((q) => console.log(q[0], q[1])); await shoot(s, 2400, 2700, "poses", 0.5);
  },
};
const [, , which, dest] = process.argv; if (which && process.argv[1].endsWith("ho-hoichi-proof.mjs")) { await SHEETS[which](); if (dest) copyFileSync(`${OUT}/${which}.jpg`, dest); }
void KB; void hoichiHead;

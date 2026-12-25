// Proof sheets + gate board of Bruno and Mama in Lock it twice (designer P).   node .../l2-adults-proof.mjs <sheet ...> [--out dir]     sheets: adults-shots-1 adults-shots-2 | z:<ID,ID:u,...> (big cells) | strip:<ID>:<u0>:<u1>:<n>
//   gates: node tools/svg2d/limbgate.mjs <this file>   node tools/svg2d/headcheck.mjs <this file>
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as LB from "../../legend-lb-look.mjs";
import * as L2 from "../../legend-l2-plan.mjs";
import * as MA from "./lb-mama.mjs";
import * as P from "./l2-adults.mjs";
const CLI = process.argv[1]?.endsWith("l2-adults-proof.mjs"), args = process.argv.slice(2), oi = args.indexOf("--out"), OUT = oi >= 0 ? args.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/lobizon-redo/sheets";
const V = L2.VIEWS, { M, E, clamp, lerp } = LB, box = (x0, y0, x1, y1, f = "#5d5a70") => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${f}" stroke="#14101f" stroke-width="5"/>`, oval = (h, f = "#8d889c") => `<ellipse cx="${h.x}" cy="${h.y}" rx="${h.k * 0.4}" ry="${h.k * 0.5}" fill="${f}" stroke="#14101f" stroke-width="5"/>`, body = (h) => `<rect x="${h.x - 0.55 * h.k}" y="${h.y + 0.55 * h.k}" width="${1.1 * h.k}" height="${2 * h.k}" rx="${0.4 * h.k}" fill="#8d889c" stroke="#14101f" stroke-width="5"/>`, boy = (h) => body(h) + oval(h);
const D = "#4a3040", G = "#7a3f3c", ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, bg = (v, c = D) => { const w = V[v], d = w.door; return box(-5, -5, 1085, 1925, c) + (w.ground && w.ground < 1900 ? box(-5, w.ground, 1085, 1925, G) : "") + (d?.y0 !== undefined ? box(d.x0, d.y0, d.x1, d.y1, "#5b3d44") : "") + (w.lock ? box(w.lock.x - (w.lock.w ?? 0) / 2, w.lock.y - w.lock.h / 2, w.lock.x + w.lock.w / 2, w.lock.y + w.lock.h / 2, "#6b6880") : ""); };
const mo = { side: 1, col: E.moonRim, a: 0.7 }, ml = { ...mo, side: -1 }, lr = { side: 1, col: E.rim, a: 0.7 }, ll = { ...lr, side: -1 };
// every picture: id -> [mood, (t, u 0..1 over the whole range) => svg, sheet 1 | 2, the states shown]
export const PIC = {
  MAMAKEY: ["night", (t, u) => bg("MAMAKEY") + P.pair("MAMAKEY", t, { cord: u, rim: ml }).svg, 1, [0, 0.36, 0.72, 1]],
  MAMAC: ["night", (t, u) => bg("MAMAC") + P.who("mama", null, t, "MAMAC", { touch: ss(0, 0.5, u), startle: ss(0.6, 0.9, u), rim: ml }).svg, 1, [0, 0.55, 1]],
  BRUNOC: ["night", (t, u) => bg("BRUNOC") + P.pair("BRUNOC", t, { cheek: ss(0, 0.6, u), nod: ss(0.6, 0.9, u), fist: ss(0.7, 1, u), rim: ml }).svg, 1, [0, 0.45, 1]],
  VIGIL: ["night", (t, u) => bg("VIGIL") + P.who("bruno", null, t, "VIGIL", { peek: ss(0.5, 0.8, u), rim: lr }).svg, 1, [0, 1]],
  GAPB: ["night", (t, u) => bg("GAPB") + box(-5, 1330, 1085, 1470, "#07060f") + P.who("bruno", null, t, "GAPB", { wide: ss(0.3, 0.8, u), rim: lr }).svg, 1, [0, 1]],
  BEND: ["night", (t, u) => bg("BEND") + box(-5, 1330, 1085, 1470, "#07060f") + P.who("bruno", null, t, "BEND", { down: ss(0, 0.3, u), expr: u < 0.6 ? { from: "listen", to: "hope", u: ss(0.35, 0.5, u) } : { from: "hope", to: "hard", u: ss(0.6, 0.75, u) }, talk: u > 0.8 ? 0.6 * Math.abs(Math.sin(t * 9)) : 0, rim: lr }).svg, 1, [0.32, 0.52, 0.98]],
  ARM: ["night", (t, u) => { const h = P.backHand({ u, t }); return bg("ARM", G) + box(-5, -5, 1085, 560, D) + box(-5, 560, 1085, 740, "#07060f") + h.shadow + box(400, 700, 560, 1350, "#8d889c") + h.svg; }, 1, [0, 0.35, 0.8]],
  KEYCH: ["night", (t, u) => bg("KEYCH", "#2f2466") + box(710, 900, 1010, 1100, "#a8a0c0") + P.who("bruno", null, t, "KEYCH", { press: ss(0, 0.25, u), back: ss(0.3, 0.6, u), turn: ss(0.65, 1, u), rim: mo }).svg, 1, [0.28, 0.62, 1]],
  DOGS: ["night", (t) => bg("DOGS", "#2f2466") + P.who("bruno", null, t, "DOGS", { rim: mo }).svg, 1, [0]],
  TWINH: ["room", (t, u) => { const y = P.who("mama", null, t, "TWINH", { pull: ss(0, 0.5, u), kiss: ss(0.45, 1, u), rim: lr }), h = V.TWINH.heads.twin; return box(-5, -5, 1085, 1925, "#cbb794") + boy(h) + box(-5, y.at.blanket, 1085, 1925, M.b6) + y.back + y.hands; }, 1, [0, 0.5, 1]],
  FORE: ["room", (t) => { const h = V.FORE.heads.twin, r = P.who("mama", null, t, "FORE", { rim: lr }); return bg("FORE", "#7a5a4a") + r.back + box(60, 1330, 1020, 1800, M.b6) + oval(h) + box(400, 1235, 640, 1290, "#8d889c") + r.front; }, 1, [0]],
  LOOKS: ["room", (t) => bg("LOOKS", "#7a5a4a") + P.who("mama", null, t, "LOOKS", { rim: lr }).svg, 1, [0]],
  RUN: ["night", (t, u) => bg("RUN", "#a8a0c0") + box(400, 470, 830, 1330, "#c8803c") + P.pair("RUN", t, { bruno: { run: ss(0, 0.5, u), rim: ll }, grab: ss(0.5, 0.8, u), mama: { rim: ll } }).svg, 2, [0, 0.3, 0.6, 1]],
  OVER: ["night", (t, u) => bg("OVER", "#c8803c") + oval({ ...V.OVER.heads.wolf, k: 480 }, "#6e697e") + P.who("mama", null, t, "OVER", { eyes: ss(0, 0.4, u), talk: u > 0.5 ? 0.5 * Math.abs(Math.sin(t * 8)) : 0, rim: ll }).svg, 2, [0, 1]],
  GRIP: ["night", (t, u) => box(-5, -5, 1085, 1925, "#6a4638") + P.sleeveArm({ pull: ss(0, 0.3, u), tear: clamp((u - 0.35) / 0.65), t, rim: ll }).svg, 2, [0, 0.33, 0.5, 0.62, 0.75, 1]],
  YARD: ["night", (t, u) => bg("YARD", "#2f2466") + box(300, 560, 1080, 1040, "#a8a0c0") + P.pair("YARD", t, { u, stumble: Math.sin(Math.PI * ss(0.3, 0.75, u)), back: Math.sin(Math.PI * ss(0.6, 1, u)), rim: mo }).svg, 2, [0, 0.13, 0.5, 0.8, 1]],
  KEYMISS: ["night", (t, u) => bg("KEYMISS", "#2f2466") + box(0, -5, 400, 1925, D) + box(175, 1030, 425, 1390, "#6b6880") + P.pair("KEYMISS", t, { miss: clamp(u / 0.4), fear: ss(0.2, 0.45, u), in: ss(0.5, 0.65, u), turnKey: 2 * clamp((u - 0.7) / 0.3), rim: mo }).svg, 2, [0, 0.2, 0.66, 0.8]],
  FALLIN: ["night", (t, u) => { const m = P.who("mama", null, t, "FALLIN", { rim: ml }); return bg("FALLIN", D) + P.who("bruno", null, t, "FALLIN", { pull: u, rim: ml }).svg + m.back + boy(V.FALLIN.heads.twin) + m.front; }, 2, [0, 1]],
  LOCKB: ["night", (t, u) => bg("LOCKB") + P.keyHand({ who: "bruno", turn: 2 * u, t }).svg, 2, [0, 0.33]],
  LOCKIN: ["night", (t, u) => bg("LOCKIN") + P.keyHand({ who: "mama", turn: u, x: 470, y: 835, k: 360, t }).svg, 2, [0, 0.7]],
  LASTK: ["night", (t, u) => bg("LASTK") + P.keyHand({ who: "mama", turn: 1, x: 430, y: 905, k: 430, t, stir: u }).svg + oval(V.LASTK.heads.twin), 2, [0]],
  HUDDLE: ["lamp", (t, u) => { const r = P.pair("HUDDLE", t, { hush: ss(0, 0.12, u) * (1 - ss(0.3, 0.4, u)), sink: ss(0.32, 0.5, u), joy: ss(0.55, 0.7, u), rise: ss(0.75, 1, u), rim: ll }); return bg("HUDDLE", D) + box(-5, 1660, 1085, 1925, "#94642c") + r.back + boy(V.HUDDLE.heads.twin) + r.front; }, 2, [0, 0.2, 0.52, 0.72, 0.86]],
};
void MA; void lerp;
const wrap = (id, t, u, s = "") => `<rect x="-999" y="-999" width="4000" height="4000" fill="#6a5a6c"/>${s || PIC[id][1](t, u)}`, lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
let BR = null;
async function sheet(name, cells, cols, w, vb = [0, 240, 1080, 1680], max = 1200) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"); BR ??= await chromium.launch(); const h = Math.round(w * vb[3] / vb[2]), W = cols * w, H = Math.ceil(cells.length / cols) * h; let s = "";
  LB.resetIds(); cells.forEach(([id, t, u], i) => { LB.mood(PIC[id][0]); const q = wrap(id, t, u); if (/NaN|undefined/.test(q)) console.log("  !! NaN", id, u); s += `<svg x="${(i % cols) * w}" y="${Math.floor(i / cols) * h}" width="${w - 4}" height="${h - 4}" viewBox="${vb.join(" ")}">${q}</svg>` + lab(`${id} ${Math.round(u * 100) / 100} ${Math.round(q.length / 1024)}K`, (i % cols) * w + 6, Math.floor(i / cols) * h + 18, 15); });
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/l2a-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${LB.defs()}${s}</svg></body>`);
  const p = await BR.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await p.close(); execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(name, W, H);
}
// ---------- the gate board: every picture over its whole range
const IDS = Object.keys(PIC), LEN = 2.4;
export const TIMELINE = IDS.map((id, i) => ({ id, at: i * LEN, end: (i + 1) * LEN })), DUR = IDS.length * LEN;
export function draw(t) { const i = clamp(Math.floor(t / LEN), 0, IDS.length - 1), u = Math.min(1, (t - i * LEN) / (LEN - 0.1)); LB.resetIds(); LB.mood(PIC[IDS[i]][0]); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${PIC[IDS[i]][1](t, u)}</svg>`; }
if (CLI) {
  for (const a of args.length ? args : ["adults-shots-1", "adults-shots-2"]) {
    if (a.startsWith("adults-shots-")) { const n = +a.slice(-1), c = IDS.filter((id) => PIC[id][2] === n).flatMap((id) => PIC[id][3].map((u) => [id, 1 + u * LEN, u])); await sheet(a, c, n === 1 ? 8 : 9, 150 * (n === 1 ? 1.6 : 1.5)); }
    else if (a.startsWith("z:")) { const c = a.slice(2).split(",").map((q) => { const [id, u = 0] = q.split("="); return [id, 1 + u * LEN, +u]; }); await sheet("z", c, Math.min(4, c.length), 480, undefined, 1900); }
    else { const [, id, a0 = 0, a1 = 1, n = 12, sec = LEN] = a.split(":"); const c = Array.from({ length: +n }, (_, i) => { const u = +a0 + (a1 - a0) * i / (n - 1); return [id, 1 + u * sec, u]; }); await sheet("strip-" + id, c, 6, 300, undefined, 1800); }
  }
  await BR?.close();
}

// Proof sheets of mnn-wings / mnn-tala-head / mnn-tala.  node mnn-tala-proof.mjs <sheet> [mood]   -> out/mnn-d1/<sheet>.svg + .png
import fs from "node:fs"; import { createRequire } from "node:module";
import * as MN from "../../legend-mnn-look.mjs";
import * as WG from "./mnn-wings.mjs";
import * as TH from "./mnn-tala-head.mjs";
import * as TA from "./mnn-tala.mjs";
const OUT = "/home/user/viral-engine/out/mnn-d1/", { M, E } = MN; fs.mkdirSync(OUT, { recursive: true });
const chromium = createRequire("/home/user/viral-engine/package.json")("playwright").chromium;
const txt = (x, y, s, z = 20) => `<text x="${x}" y="${y}" font-size="${z}" fill="#fff" font-family="sans-serif">${s}</text>`;
const cell = (x, y, w, h, body, bg = M.skyB, vb = `0 0 1080 1920`) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}"><rect x="-4000" y="-4000" width="9999" height="9999" fill="${bg}"/>${body}</svg>`;
const kb = (s) => (s.length / 1024).toFixed(0) + " KB";
async function save(name, w, h, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#20204a"/>${MN.defs()}${body}</svg>`; fs.writeFileSync(OUT + name + ".svg", svg);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(`<body style="margin:0">${svg}</body>`); await p.screenshot({ path: OUT + name + ".png" }); await b.close(); console.log(name, w, h, kb(svg));
}
const S = {
  async wings() {
    let b = "", i = 0; const c = (f, lab) => { const x = (i % 5) * 240, y = Math.floor(i / 5) * 427; i++; b += cell(x, y, 238, 424, f) + txt(x + 6, y + 20, lab, 15); };
    const pair = (o, y = 900, k = 300) => [-1, 1].map((s) => WG.wing({ root: [540 + s * 90, y], k, side: s, t: .4, ...o }).svg).join("");
    c(pair({ state: "spread", len: 1.1 }), "spread"); c(pair({ state: "hang" }, 1000, 330), "hang"); c(pair({ state: "fold" }, 800, 330), "fold");
    c(WG.wing({ root: [560, 900], k: 280, side: -1, view: "side", far: true, wrist: [500, 460] }).svg + WG.wing({ root: [640, 900], k: 280, side: -1, view: "side", t: .2 }).svg, "side + far"); c(pair({ state: "spread", burn: .3, t: 1 }), "burn .3");
    [0, 7, 14, 18].forEach((f) => c(pair({ state: "beat", t: f / 30 }, 1000, 250), "beat f" + f)); c(pair({ state: "spread", burn: .75, t: 1 }), "burn .75");
    [.25, .5, .75, 1].forEach((u) => { const q = WG.blanket(u, { t: u }); c(q.back + `<circle cx="540" cy="800" r="180" fill="#a87"/><rect x="380" y="980" width="320" height="800" fill="#ba9"/>` + q.front, "blanket " + u); });
    c([.15, .4, .62, 1].map((u, j) => WG.fallingWing(u, { x: 250 + j * 190, y0: 100, y1: 1700, k: 150, t: u * 2 }).svg).join(""), "falling");
    console.log("one wing", kb(WG.wing({ root: [540, 900], k: 400, side: 1 }).svg), "blanket", kb(WG.blanket(1).back + WG.blanket(1).front)); await save("wings", 1200, 1280, b);
  },
};
S.one = async () => { let b = ""; const g = (o) => [-1, 1].map((s) => WG.wing({ root: [470 + s * 110 + 0, 560], wrist: [470 + s * 460, 130], k: 440, side: s, t: .4, len: .8, ...o }).svg).join("");
  b += cell(0, 0, 450, 800, g({})) + cell(455, 0, 450, 800, WG.wing({ root: [560, 900], wrist: [700, 330], k: 420, side: -1, state: "hang", t: .4 }).svg) + cell(910, 0, 290, 800, WG.wing({ root: [900, 800], wrist: [820, 200], k: 420, side: -1, t: .5, burn: .35 }).svg, M.skyB, "200 100 680 1880"); await save("one", 1200, 800, b); };
const head = (o) => { const h = TH.talaHead({ t: .3, ...o }), k = o.k, n = h.at.neckTop; return h.back + `<path d="M${n[0] - .15 * k} ${n[1] - .1 * k}l-.02 ${.7 * k}h${.32 * k}l-.02 ${-.7 * k}Z" fill="${M.tskinS}" stroke="${E.ink}" stroke-width="4"/>` + h.front; };
S.faces = async () => { let b = ""; [[30, 0, "calm", 0], [28, .5, "hungry", 0], [0, 1, "hungry", 1]].forEach(([yaw, hunger, expr, throat], i) => { b += cell(i * 400, 0, 398, 640, head({ x: 200, y: 215, k: 330, yaw, hunger, expr, throat, light: 1, hair: { len: .8 } }), M.skyA, "0 0 398 640"); }); await save("faces", 1200, 640, b); };
S.hunger = async () => { let b = ""; for (let i = 0; i < 8; i++) b += cell((i % 4) * 300, Math.floor(i / 4) * 460, 298, 458, head({ x: 150, y: 165, k: 230, yaw: 14, pitch: 6, hunger: i / 7, expr: { from: "tender", to: "hungry", u: i / 7 }, drool: .5, hair: { len: .7 } }), M.skyA, "0 0 298 458") + txt((i % 4) * 300 + 6, Math.floor(i / 4) * 460 + 20, "hunger " + (i / 7).toFixed(2), 15); await save("hunger", 1200, 920, b); };
S.yaw = async () => { let b = ""; [-90, -60, -30, 0, 30, 60, 90].forEach((y, i) => [0, .6].forEach((hu, j) => { b += cell(i * 171, j * 300, 170, 298, head({ x: 95, y: 95, k: 130, yaw: y, hunger: hu, expr: "calm", hair: { len: .6 } }), M.skyA, "0 0 190 333") + txt(i * 171 + 4, j * 300 + 16, y, 13); })); [[90, 0, "love", 0], [90, .3, "hungry", 0], [90, 1, "hungry", 0], [0, 0, "tender", -25], [0, 0, "tender", 30], [30, .7, "hungry", 28], [-50, 1, "scream", -10]].forEach(([yaw, hunger, expr, pitch], i) => { b += cell(i * 171, 600, 170, 298, head({ x: 95, y: 95, k: 130, yaw, pitch, hunger, expr, hair: { len: .6 } }), M.skyA, "0 0 190 333"); }); await save("yaw", 1200, 900, b); };
S.expr = async () => { let b = ""; Object.keys(TH.TALA_EXPR).forEach((e, i) => { const x = (i % 5) * 240, y = Math.floor(i / 5) * 330; b += cell(x, y, 238, 328, head({ x: 119, y: 130, k: 185, yaw: i % 2 ? 24 : -20, expr: e, tears: ["happy", "hurt", "tears"].includes(e) ? .6 : 0, hair: { len: .6 } }), M.skyA, "0 0 238 328") + txt(x + 5, y + 18, e, 15); }); await save("expr", 1200, 660, b); };
// each pose as its shot uses it, 1080 x 1920
export const SHOTS = {
  loom: (t = .3, x = {}) => TA.tala({ pose: "loom", x: 510, y: 640, k: 440, t, head: { yaw: 14, pitch: 16, roll: 4, expr: "hungry", hunger: .72, drool: .6, look: [-.1, .5] }, wings: { state: "spread", len: .85, L: { wrist: [150, 80] }, R: { wrist: [930, 80] } }, ...x }),
  fold: (t = .3, x = {}) => TA.tala({ pose: "fold", x: 560, y: 760, k: 390, t, lump: 1, lumpAt: .5, head: { yaw: -10, pitch: 20, expr: "hungry", hunger: .5, look: [0, .6] }, wings: { L: { wrist: [230, 130] }, R: { wrist: [890, 130] } }, ...x }),
  side: (t = .3, x = {}) => TA.tala({ pose: "side", x: 720, y: 760, k: 420, t, head: { yaw: -72, expr: "tender" }, ...x }),
  hug: (t = .3, x = {}) => TA.tala({ pose: "hug", x: 645, y: 750, k: 410, t, head: { yaw: -60, roll: -14, pitch: 10, expr: "closed" }, ...x }),
  float: (t = .3, x = {}) => TA.tala({ pose: "float", x: 560, y: 620, k: 300, t, head: { yaw: -8, expr: "tender" }, ...x }),
  stand: (t = .3, x = {}) => TA.tala({ pose: "stand", x: 540, y: 620, k: 330, t, petalsTorn: 1, head: { yaw: 0, pitch: -12, expr: "scream" }, ...x }),
  low: (t = .3, x = {}) => TA.tala({ pose: "low", x: 540, y: 830, k: 300, t, head: { yaw: 0, pitch: -5, expr: "calm" }, ...x }),
  pair: (t = .3, x = {}) => TA.tala({ pose: "pair", x: 400, y: 400, k: 270, t, head: { yaw: 52, roll: 8, pitch: 6, expr: "love" }, ...x }),
};
S.bodies = async () => { let b = "", i = 0; for (const [n, f] of Object.entries(SHOTS)) { const r = f(), x = (i % 4) * 300, y = Math.floor(i / 4) * 533; b += cell(x, y, 298, 530, r.svg, M.skyB) + txt(x + 6, y + 20, n + " " + kb(r.svg) + " miss " + Object.values(r.at.miss), 14); i++; } await save("bodies", 1200, 1066, b); };
S.hands = async () => { let b = ""; TA.HANDS.forEach((n, i) => { b += cell((i % 4) * 300, Math.floor(i / 4) * 300, 298, 298, TA.talaHand(n, { x: 60, y: 190, k: 260, ang: -10, t: .3 }).svg, M.skyB, "0 0 300 300") + txt((i % 4) * 300 + 6, Math.floor(i / 4) * 300 + 18, n, 15); }); b += cell(900, 300, 298, 298, TA.talaHand("palmUp", { x: 100, y: 560, k: 800, ang: -8, t: .3 }).svg, M.skyB, "0 0 900 900"); await save("hands", 1200, 600, b); };
for (const n of Object.keys(SHOTS)) S["shot-" + n] = async () => save("shot-" + n, 1080, 1920, `<rect width="1080" height="1920" fill="${M.skyB}"/>` + SHOTS[n]().svg);
S.motion = async () => { let b = ""; const row = (j, h, n, f, lab, vb) => { for (let i = 0; i < n; i++) b += cell(i * 1200 / n, j, 1200 / n - 2, h, f(i, i / 12), M.skyB, vb); b += txt(6, j + 16, lab, 14); }, ez = MN.clamp, e2 = (u) => { u = ez(u); return u * u * (3 - 2 * u); };
  row(0, 250, 10, (i, t) => TA.tala({ pose: "loom", x: 400, y: 380, k: 440, t, head: { yaw: 12, pitch: 14 + 6 * Math.sin(t * 5), expr: { from: "tender", to: "hungry", u: e2((i - 2) / 6) }, hunger: .75 * Math.max(.2 * e2((i - 1) / 2), e2((i - 3.5) / 5)), look: [0, .5] }, wings: false }).svg, "2: the seam opens while she smells his neck", "0 0 800 1660");
  const fo = (t) => { const u = e2(t / .7); return { x: 560, y: -500 + 1240 * u + 40 * Math.sin(u * Math.PI) }; }; row(252, 260, 10, (i, t) => { const p = fo(t); return TA.tala({ pose: "fold", ...p, k: 390, t, past: fo, lump: e2((i - 5) / 3), lumpAt: .2 + .06 * i, head: { yaw: -10, pitch: 25 - 8 * e2(t / .7), expr: "hungry", hunger: .5 * e2((i - 4) / 5) }, wings: { L: { wrist: [230, 110] }, R: { wrist: [890, 110] } } }).svg; }, "6: folds in out of the leaves, hair trails");
  row(514, 210, 10, (i, t) => { const u = e2(i / 9), B = WG.blanket(u, { t }), T = TA.tala({ pose: "side", x: 760, y: 760, k: 380, t, head: { yaw: -72, expr: "tender" }, wings: false }); return B.back + T.svg + B.front; }, "17: the blanket closes");
  row(726, 230, 10, (i, t) => { const T = TA.talaHead({ x: 540, y: 620, k: 700, yaw: 0, t, expr: "tears", tears: .7, hunger: e2(i / 3.5), throat: ez((i - 2) / 7), throatLook: [0, .2] }); return T.back + T.front; }, "26: the throat", "0 0 1080 2000");
  row(958, 240, 10, (i, t) => { const L = (v) => e2((v - .25) / .4), pa = (v) => ({ x: 540, y: 800 - 330 * .55 * L(v) }); return TA.tala({ pose: "stand", x: 540, y: 800, k: 330, t, loose: L(t), past: pa, petalsTorn: 1, head: { yaw: 0, pitch: -14 * L(t), expr: "scream", hunger: .5 + .5 * L(t) }, wings: { state: "spread", flap: .8 } }).svg; }, "20: tears loose"); await save("motion", 1200, 1200, b); };
S.low1 = async () => { const a = SHOTS.low(), c = SHOTS.pair(), d = SHOTS.fold(); await save("low1", 1200, 900, cell(0, 0, 398, 700, a.svg, M.skyB, "140 500 800 1400") + cell(400, 0, 398, 700, c.svg, M.skyB, "0 120 700 1230") + cell(800, 0, 398, 700, d.svg, M.skyB)); };
S.dbg = async () => { const o = { pose: "pair", x: 400, y: 400, k: 270, t: .3, head: { yaw: 52, roll: 8, pitch: 6, expr: "love" } }, vb = "0 60 860 956"; await save("dbg", 1200, 670, cell(0, 0, 598, 665, SHOTS.pair().svg, M.skyB, vb) + cell(600, 0, 598, 665, TA.tala({ ...o, wings: false }).svg, M.skyB, vb)); };
S.moods = async () => { let b = "", i = 0; for (const m of ["deep", "grey", "pale", "sun"]) { MN.mood(m); b += cell(i * 300, 0, 298, 440, SHOTS.loom().svg, M.skyC, "0 0 1080 1590") + cell(i++ * 300, 442, 298, 260, SHOTS.pair().svg, M.skyC, "0 60 1000 870"); } await save("moods", 1200, 702, b); };
// ---------- the director's sheets
const REF = "/home/user/viral-engine/storyboards/series/legend/manananggal/design/ref/", jpg = (f) => "data:image/jpeg;base64," + fs.readFileSync(REF + f).toString("base64");
const ref = (f, x, y, w, h, vb, iw, ih) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><image href="${jpg(f)}" width="${iw}" height="${ih}"/></svg>`;
S["tala-wings"] = async () => { await S.wings(); fs.copyFileSync(OUT + "wings.png", OUT + "tala-wings.png"); };
S["tala-heads"] = async () => {
  let b = ""; const es = Object.keys(TH.TALA_EXPR), W0 = 1200 / es.length; es.forEach((e, i) => [0, 35, 84].forEach((yw, j) => { b += cell(i * W0, j * 160, W0 - 2, 158, head({ x: 95, y: 92, k: 140, yaw: i % 2 && j ? -yw : yw, expr: e, tears: ["happy", "hurt", "tears"].includes(e) ? .6 : 0, hair: { len: .5 } }), M.skyA, "0 0 190 250") + (j ? "" : txt(i * W0 + 4, 14, e, 13)); }));
  for (let i = 0; i < 8; i++) b += cell(i * 150, 482, 148, 230, head({ x: 150, y: 165, k: 230, yaw: 14, pitch: 6, hunger: i / 7, expr: { from: "tender", to: "hungry", u: i / 7 }, drool: .6, hair: { len: .7 } }), M.skyA, "0 0 298 463") + txt(i * 150 + 5, 498, "hunger " + (i / 7).toFixed(2), 13);
  [[30, 0, "calm", 0, 10], [28, .55, "hungry", 0, 250], [0, 1, "hungry", 1, 486]].forEach(([yaw, hunger, expr, throat, rx], i) => { b += ref("manananggal-sheet.jpg", i * 400, 714, 198, 300, `${rx} 1236 230 385`, 941, 1672) + cell(i * 400 + 200, 714, 198, 300, head({ x: 115, y: 122, k: 232, yaw, hunger, expr, throat, hair: { len: .8 } }), M.skyA, "0 0 230 385"); });
  await save("tala-heads", 1200, 1014, b); };
S["tala-bodies"] = async () => { let b = "", i = 0; for (const [n, f] of Object.entries(SHOTS)) { const r = f(), x = (i % 4) * 160, y = Math.floor(i / 4) * 290; b += cell(x, y, 158, 288, r.svg, M.skyB, n === "side" || n === "hug" ? "120 0 1080 1920" : undefined) + txt(x + 4, y + 14, n + " " + kb(r.svg), 12); i++; }
  b += ref("key-I1.jpg", 642, 0, 278, 340, "0 0 941 1150", 941, 1672) + cell(922, 0, 278, 340, SHOTS.loom().svg, M.skyB, "0 0 1080 1320") + ref("key-I7.jpg", 642, 342, 278, 238, "0 60 780 668", 941, 1672) + cell(922, 342, 278, 238, SHOTS.pair().svg, M.skyB, "0 60 1000 856"); TA.HANDS.forEach((n, j) => { b += cell(j * 171, 582, 169, 169, TA.talaHand(n, { x: 50, y: 175, k: 260, ang: -8, t: .3 }).svg, M.skyB, "0 0 320 320") + txt(j * 171 + 4, 597, n, 12); }); await save("tala-bodies", 1200, 752, b); };
S["tala-motion"] = async () => { await S.motion(); fs.copyFileSync(OUT + "motion.png", OUT + "tala-motion.png"); };
// ---------- the proof board for limbgate / headcheck: every pose in motion, 2 s each
export const TIMELINE = Object.keys(SHOTS).map((n, i) => ({ id: "S0" + (i + 1), at: i * 2, end: i * 2 + 2, name: n }));
export const DURATION = TIMELINE.length * 2;
export function draw(t) { MN.resetIds(); MN.mood("lamp"); const i = Math.max(0, Math.min(TIMELINE.length - 1, Math.floor(t / 2 + 1e-6))), n = TIMELINE[i].name, u = t - i * 2, e = Math.min(1, u / 1.2), z = e * e * (3 - 2 * e); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">` + SHOTS[n](u, n === "stand" ? { loose: z } : { lean: 4 * z - 2, petals: { open: .3 * z } }).svg + "</svg>"; }
if (process.argv[1]?.endsWith("mnn-tala-proof.mjs")) {
const [, , which = "all", md = "lamp"] = process.argv; for (const n of which === "all" ? ["tala-wings", "tala-heads", "tala-bodies", "tala-motion"] : which.split(",")) { MN.resetIds(); MN.mood(md); await S[n](); }
}

// K2 proof sheets: node dul-bodies-proof.mjs <sheet ...> [--out dir] [--scale s]
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as DU from "../../legend-dul-look.mjs";
import * as H from "./dul-hands.mjs";
import * as B from "./dul-bodies.mjs";
const { M } = DU;
const cell = (x, y, w, h, inner, lab, bg) => `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}"><rect width="${w}" height="${h}" fill="${bg ?? M.wall}"/>${inner}<text x="8" y="22" font-family="Georgia" font-size="19" fill="#fff">${lab}</text></svg>`;
const grid = (L, cols, w, h, bg) => { let s = ""; L.forEach(([lab, inner], i) => { s += cell((i % cols) * w, Math.floor(i / cols) * h, w, h, inner, lab, bg); }); return [cols * w, Math.ceil(L.length / cols) * h, s]; };
export const page = (w, h, body, bg = "#2a2036") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
const REF = "/home/user/viral-engine/storyboards/series/legend/dullahan/design/ref/";
const key = (n) => "data:image/jpeg;base64," + readFileSync(REF + n + ".jpg").toString("base64");
export const SHEETS = {
  hands() {
    DU.mood("room"); const L = [], ty = { child: ["dress", H.cloth.dress()], small: ["shirt", H.cloth.shirt()], old: ["coat", H.cloth.coat()] };
    for (const z of ["child", "small", "old"]) for (const nm of Object.keys(H.HANDS)) { const k = { child: 300, small: 330, old: 270 }[z], a = H.natural(nm) * Math.PI / 180, W = [120, 130 - 40 * Math.sin(a) + (nm === "chin" || nm === "palm" ? 20 : 0)], l = 1.2 * k, A = H.arm({ from: [W[0] - Math.cos(a) * l, W[1] - Math.sin(a) * l], to: W, k, size: z, cloth: ty[z][1], kind: ty[z][0], l: [0.7, 0.6] }), g = H.wristFor(nm, { k, size: z, grip: [0, 0] }), pt = [A.wrist[0] - g[0], A.wrist[1] - g[1]], held = nm === "hold" ? (z === "old" ? H.cup(pt[0] + 20, pt[1] + 20, k, {}) : H.candle(pt[0] - 6, pt[1], k * 0.8, {})) : "", h = H.hand(nm, { x: A.wrist[0], y: A.wrist[1], k, size: z, fdir: A.dir, held }); L.push([nm, h.svg + A.svg]); }
    for (let i = 0; i < 11; i++) { const u = i / 10, k = 190, c = i < 6 ? H.cloth.dress() : H.cloth.coat(), A = H.arm({ from: [70, 60], to: [70 + 150 * Math.sin(u * 3), 90 + 140 * Math.cos(u * 2.2)], k, size: i < 6 ? "child" : "old", cloth: c, kind: i < 6 ? "dress" : "coat", bend: 1, patch: i === 3 }), h = H.hand("relax", { to: "fist", u, x: A.wrist[0], y: A.wrist[1], ang: A.dir, k, size: i < 6 ? "child" : "old", fdir: A.dir }); L.push(["blend " + u, h.svg + A.svg]); }
    return grid(L, 11, 260, 280);
  },
};
const flr = (y, c) => `<rect y="${y}" width="2400" height="1200" fill="${c ?? M.floor}"/>`;
Object.assign(SHEETS, {
  "bodies-key"() {
    DU.mood("cold"); const cw = 560, kI = (n, X, vb, w = cw, h = 960) => `<svg x="${X}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><image href="${key(n)}" width="1080" height="1920"/></svg>`, one = (X, vb, inner, bg) => `<svg x="${X}" width="${cw}" height="960" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><rect x="-2000" y="-2000" width="6000" height="6000" fill="${bg ?? M.wall}"/>${inner}</svg>`; let s = "";
    const v1 = "0 720 660 1131"; s += kI("key-I1", 0, v1) + one(cw, v1, B.person("kate", "door", { x: 225, y: 1830, k: 222, t: 0.4, lean: -3 }, { expr: "shock" }).svg);
    DU.mood("room"); const v7 = "180 420 720 1234"; s += kI("key-I7", cw * 4, v7) + one(cw * 5, v7, B.person("gran", "stand", { x: 540, y: 1890, k: 250, t: 0.4 }, { expr: "warm" }).svg);
    DU.mood("cold"); const im = `<image href="${key("crop-I4-kids")}" width="838" height="977"/>`, v4 = "-20 110 560 960"; s += one(cw * 2, v4, im) + one(cw * 3, v4, B.underPair({ x: 200, y: 940, k: 275.5, t: 0.4, kh: { expr: "shock" }, th: { expr: "scared" }, light: { from: 1, col: DU.E.coldRim, a: 1, cold: 1 } }).svg, M.night);
    return [cw * 6, 960, s];
  },
  "bodies-pairs"() {
    DU.mood("room"); const w = 720, h = 900, L = [], add = (lab, f, o, kk) => { const m = f({ t: 0.6, ...o }); console.log(lab, "miss", m.miss.toFixed(2), Math.round(m.svg.length / 1024) + " KB"); L.push([lab, flr(780) + m.svg]); };
    add("ear", B.earPair, { x: 440, y: 460, k: 250, th: { expr: "urgent" }, kh: { expr: "listening" } }); add("ear, hush", B.earPair, { x: 440, y: 460, k: 250, hush: 1, th: { expr: "scared" } }); add("push: run .7", B.pushPair, { x: 200, y: 850, k: 150, run: 0.7, push: 0 }); add("push contact .3", B.pushPair, { x: 220, y: 850, k: 150, push: 0.3 }); add("push landed", B.pushPair, { x: 220, y: 850, k: 150, kh: { expr: "stubborn" } });
    add("under", B.underPair, { x: 160, y: 820, k: 250, kh: { expr: "shock" }, th: { expr: "scared" }, light: { from: 1, col: DU.E.coldRim, a: 0.8, cold: 1 } }); add("cling", B.clingPair, { x: 200, y: 860, k: 150, bend: 0.6, chin: 0 }); add("cling, chin lifted", B.clingPair, { x: 200, y: 860, k: 150, kh: { expr: "pleading" }, gh: { expr: "tender" } }); add("hug .3", B.hugPair, { x: 180, y: 820, k: 190, u: 0.3 }); add("hug .6", B.hugPair, { x: 180, y: 820, k: 190, u: 0.6 }); add("hug 1", B.hugPair, { x: 220, y: 820, k: 230, kh: { expr: "relief" }, th: { expr: "relief" } }); add("lookUp", B.hugPair, { x: 220, y: 820, k: 230, lookUp: 1, kh: { expr: "smileFades" }, th: { expr: "realises" } });
    return grid(L, 6, w, h);
  },
  "bodies-kate"() {
    DU.mood("room"); const w = 400, h = 640, k = 108, L = [], add = (lab, pose, st = {}, hd = {}) => L.push([lab, flr(560) + B.person("kate", pose, { x: 190, y: 600, k, t: 0.6, ...st }, hd).svg]);
    add("door", "door", { lean: -4 }, { expr: "shock" }); add("bust", "bust", { k: 220, y: 400 }); add("front", "front", { k: 220, y: 400 }, { expr: "dread" }); add("backBust", "backBust", { k: 220, y: 400 }); add("run .5", "run", { phase: 0.5, x: 150 }); add("run 1", "run", { phase: 1, x: 90 }); add("run 1.6", "run", { phase: 1.6, x: 40 });
    add("push", "push", { phase: 1, x: 60 }); add("slam 0", "slam", { u: 0 }); add("slam 1", "slam", { u: 1 }); add("slam bolt", "slam", { u: 1, bolt: 1 }); add("under", "under", { x: 110, k: 150 }); add("crawl", "crawl", { k: 150, phase: 0.4 }, { expr: "fear" }); add("cling", "cling", {}, { expr: "pleading" }); add("wall", "wall", {}, { expr: "terror" }); add("kneelHug", "kneelHug", { k: 140 });
    return grid(L, 8, w, h);
  },
  "bodies-tom"() {
    DU.mood("room"); const w = 400, h = 560, k = 112, L = [], add = (lab, pose, st = {}, hd = {}) => L.push([lab, flr(480) + B.person("tom", pose, { x: 190, y: 520, k, t: 0.6, ...st }, hd).svg]);
    add("bed quilt .3", "bed", { quilt: 0.3, k: 170, y: 420 }, { expr: "sleepy" }); add("bed quilt 1", "bed", { quilt: 1, k: 170, y: 420 }, { expr: "scared" }); add("ear", "ear", {}, { expr: "urgent" }); add("bust", "bust", { k: 220, y: 340 }); add("under", "under", { k: 150, x: 130 }, { expr: "scared" }); add("under foot 1", "under", { k: 150, x: 130, foot: 1, curl: 1 }); add("crawl", "crawl", { k: 150, phase: 0.4 }); add("run .5", "run", { phase: 0.5, x: 130 }); add("run 1.6 reach", "run", { phase: 1.6, x: 60, reach: 1 });
    add("hug", "hug", { k: 150 }); add("hug lookUp", "hug", { k: 150, lookUp: 1 }); add("runBack .5", "runBack", { phase: 0.5 }); add("runBack 1.5", "runBack", { phase: 1.5 }); add("stand", "stand");
    return grid(L, 7, w, h);
  },
  "bodies-gran"() {
    DU.mood("room"); const w = 420, h = 680, k = 98, L = [], add = (lab, pose, st = {}, hd = {}) => L.push([lab, flr(600) + B.person("gran", pose, { x: 190, y: 640, k, t: 0.6, ...st }, hd).svg]);
    add("chair", "chair", { k: 125, x: 170 }); add("chair rise", "chair", { k: 125, x: 170, rise: 1, cupDown: 1 }); add("chair pushed", "chair", { k: 125, x: 190, rock: -8, back: 1 }); add("button 0 (hands up)", "button", { buttoned: 0, up: 1 }); add("button 3.4", "button", { buttoned: 3.4 }); add("button 5.2", "button", { buttoned: 5.2 }); add("button smooth", "button", { buttoned: 6, smooth: 1 });
    add("bend", "bend", { x: 130 }, { expr: "tender" }); add("stand coat", "stand", {}, { expr: "resolve" }); add("stand dress", "stand", { coat: 0 }); add("gripWrist", "gripWrist", { x: 160, at: [330, 250] }, { expr: "order" }); add("sill", "sill", {}); add("sill step, looks back", "sill", { step: 0.5 }, { expr: "farewell", yaw: 110 }); add("ride", "ride", { k: 125, y: 420, blow: 0.6 }, { expr: "proud" });
    return grid(L, 7, w, h);
  },
});
export async function shoot(jobs) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  for (const [svg, w, h, file, sc = 1] of jobs) { const p = await b.newPage({ viewport: { width: Math.ceil(w * sc), height: Math.ceil(h * sc) } }); await p.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w * sc}px;height:${h * sc}px}</style>${svg}</body>`); await p.screenshot({ path: file, type: "jpeg", quality: 88 }); await p.close(); }
  await b.close();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), out = oi >= 0 ? a.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/dullahan/sheets", si = a.indexOf("--scale"), sc = si >= 0 ? +a.splice(si, 2)[1] : 0; mkdirSync(out, { recursive: true });
  const jobs = []; for (const n of a.length ? a : Object.keys(SHEETS)) { DU.resetIds(); const [w, h, s, bg] = SHEETS[n](); const svg = page(w, h, s, bg); jobs.push([svg, w, h, `${out}/${n}.jpg`, sc || Math.min(1, 1200 / Math.max(w, h))]); console.log(n, w, h, Math.round(svg.length / 1024) + " KB"); }
  await shoot(jobs);
}

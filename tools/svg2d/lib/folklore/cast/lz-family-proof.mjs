// Proof sheets + gate board of Nico, Grandma and the props (task C).   node .../lz-family-proof.mjs <sheet> [outdir]     sheets: nicoheads nico gmaheads gma props motion
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as LZ from "../../legend-lz-look.mjs";
import * as N from "./lz-nico.mjs";
import * as GM from "./lz-gma.mjs";
import * as PR from "../../legend-lz-props.mjs";
const REF = "/home/user/viral-engine/storyboards/series/legend/lechuza-redo/design/ref/";
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
export async function sheet(name, W, Hh, body, o = {}) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/lechuza-redo/sheets";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">${LZ.defs()}<rect width="${W}" height="${Hh}" fill="${o.bg ?? "#7a4a5e"}"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/sh-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: Hh } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${o.max ?? 1200}x${o.max ?? 1200}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(name, W, Hh, Math.round(svg.length / 1024) + " KB");
}
const img = (f, x, y, w, h) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
// ---------- every pose over its whole range: the gate board (limbgate / headcheck: node tools/svg2d/limbgate.mjs <this file>)
const S = []; const add = (id, dur, f) => { const at = S.length ? S[S.length - 1].end : 0; S.push({ id, at, end: at + dur, f }); };
const NC = (p, st, h) => (t, u) => N.nico(p, { x: 540, y: 760, k: 260, t, ...(typeof st === "function" ? st(u, t) : st) }, typeof h === "function" ? h(u, t) : h).svg, GC = (p, st, h) => (t, u) => GM.gma(p, { x: 540, y: 560, k: 280, t, ...(typeof st === "function" ? st(u, t) : st) }, typeof h === "function" ? h(u, t) : h).svg;
export const SCENES = {
  crawlFront: (t, k, x, y) => N.nico("crawlFront", { x, y, k, t, phase: t * 1.5 }, { blink: N.blinkAt(t, 3) }).svg,
  crawlSide: (t, k, x, y) => N.nico("crawlSide", { x: x + .9 * k, y, k, t, phase: t * 1.5 }).svg,
  pullUp: (t, k, x, y) => { const u = t / 2.4, n = N.nico("pullUp", { x, y, k, t, u, phase: u < .2 || u > .86 ? t * 1.5 : 0 }); return PR.basket({ x: x - .95 * k, y: y + 1.05 * k, w: 1.35 * k, tip: n.at.tip }).svg + n.svg; },
  clap: (t, k, x, y) => { const c = Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - .1) / .75)) * Math.PI)) ** .7; return N.nico("sitLaugh", { x, y, k, t, clap: c }, { roll: 4 * c, expr: { from: "happy", to: "laugh", u: Math.min(1, t * 3) } }).svg; },
  pull: (t, k, x, y) => GM.gma("pull", { x, y, k, t, u: t / .6, legs: false }).svg,
  tie: (t, k, x, y) => GM.gma("tie", { x, y, k, t, u: t / 1.2, legs: false }, { expr: { from: "grim", to: "strain", u: Math.min(1, Math.max(0, t - .7) * 4) } }).svg,
  unravel: (t, k, x, y) => GM.gma("unravel", { x, y, k, t, u: t / .7, legs: false }).svg,
};
for (const p of ["reach", "lookDown", "sitLaugh", "held", "arm", "hairBig"]) add("n-" + p, 1.5, NC(p, {}, (u, t) => ({ blink: N.blinkAt(t, 2) }))); add("n-sock", 1, NC("held", (u) => ({ sockOn: u }))); for (const q of ["crawlFront", "crawlSide"]) add("n-" + q, 1.5, (t) => SCENES[q](t, 260, 540, 760)); add("n-pullUp", 2.4, (t) => SCENES.pullUp(t, 200, 640, 800)); add("n-clap", 1, (t) => SCENES.clap(t, 260, 540, 760));
for (const p of ["door", "clamp", "ear", "backPair", "carry"]) add("g-" + p, 1.5, GC(p, {}, (u, t) => ({ talk: Math.abs(Math.sin(t * 9)) }))); add("g-throw", .5, GC("throw", (u) => ({ u }))); add("g-pull", .6, (t) => SCENES.pull(t, 280, 540, 560)); add("g-tie", 1.2, (t) => SCENES.tie(t, 280, 540, 560)); add("g-unravel", 1, (t) => SCENES.unravel(t, 280, 540, 560)); add("g-ropeS", 1.5, GC("rope", (u) => ({ pull: u }))); add("g-ropeF", 1.5, GC("rope", { view: "front" })); for (const v of ["back", "away", "front"]) add("g-tiny-" + v, 1, GC("tiny", { view: v })); add("g-handIn", 1, (t, u) => GM.handIn({ to: [540, 960], k: 480, u, t }).svg);
export const TIMELINE = S.map(({ id, at, end }) => ({ id, at, end })), DUR = S[S.length - 1].end;
export function draw(t) { LZ.resetIds(); LZ.mood("threat"); const s = S.find((q) => t >= q.at && t < q.end) ?? S[S.length - 1]; return `<svg viewBox="0 0 1080 1920">${s.f(t - s.at, Math.min(1, Math.max(0, (t - s.at) / (s.end - s.at))))}</svg>`; }
const kb = (s) => Math.round(s.length / 1024) + "KB";
const SH = {
  async nicoheads() {
    LZ.resetIds(); LZ.mood("candle"); let s = ""; [-40, -15, 0, 20, 40, 62, 85, 110, 135, 160, 180].forEach((yaw, i) => { s += N.nicoHead({ x: 140 + (i % 6) * 235, y: 160 + Math.floor(i / 6) * 260, k: 180, yaw, expr: "happy" }).front + lab("yaw " + yaw, 60 + (i % 6) * 235, 285 + Math.floor(i / 6) * 260); });
    Object.keys(N.NICO_EXPR).forEach((e, i) => { s += N.nicoHead({ x: 140 + (i % 6) * 235, y: 690 + Math.floor(i / 6) * 260, k: 180, yaw: i % 2 ? 25 : 0, expr: e, pitch: i === 0 ? -26 : 0 }).front + lab(e, 60 + (i % 6) * 235, 815 + Math.floor(i / 6) * 260); });
    await sheet("nicoheads", 1420, 1080, s);
  },
  async nico() {
    LZ.resetIds(); LZ.mood("candle"); const C = [["reach", {}, {}], ["lookDown", {}, {}], ["crawlFront", { phase: .1 }, {}], ["crawlSide", { phase: .2 }, {}], ["sitLaugh", {}, {}], ["sitLaugh", { clap: 1 }, {}], ["held", { sockOn: 0 }, {}], ["held", { sockOn: .45 }, { expr: "cry" }], ["arm", {}, {}], ["hairBig", {}, {}], ["pullUp", { u: 0 }, {}], ["pullUp", { u: .5 }, {}]];
    let s = img("crop-I1-people.jpg", 0, 0, 480, 400) + img("crop-I3-nico.jpg", 480, 0, 480, 400) + img("crop-I6-people.jpg", 960, 0, 300, 400);
    C.forEach(([p, st, h], i) => { const x = 160 + (i % 5) * 310, y = 540 + Math.floor(i / 5) * 420, k = p === "hairBig" ? 220 : p === "pullUp" ? 95 : p === "crawlSide" ? 105 : 130, r = N.nico(p, { x: x + (p === "crawlSide" ? 100 : 0), y: y + (p === "pullUp" ? 110 : 0), k, t: .4, ...st }, h); s += r.svg + lab(`${p} ${kb(r.svg)}`, x - 130, y + 310); });
    s += N.foot({ x: 160 + 2 * 310, y: 540 + 2 * 420 + 60, h: 280, toes: 1 }).svg + N.foot({ x: 160 + 3 * 310, y: 540 + 2 * 420 + 60, h: 280, toes: 0 }).svg;
    await sheet("nico", 1560, 1700, s);
  },
  async gmaheads() {
    LZ.resetIds(); LZ.mood("candle"); let s = ""; [0, 15, 30, 45, 62, 80, 110, 135, 160, 180].forEach((yaw, i) => { const h = GM.gmaHead({ x: 170 + (i % 6) * 235, y: 170 + Math.floor(i / 6) * 300, k: 240, yaw }); s += h.back + h.front + lab("yaw " + yaw, 60 + (i % 6) * 235, 315 + Math.floor(i / 6) * 300); });
    Object.keys(GM.GMA_EXPR).forEach((e, i) => { const j = i + 10, h = GM.gmaHead({ x: 170 + (j % 6) * 235, y: 170 + Math.floor(j / 6) * 300, k: 240, yaw: i % 2 ? 28 : -10, expr: e, talk: e === "command" ? .9 : 0, t: .3 }); s += h.back + h.front + lab(e, 60 + (j % 6) * 235, 315 + Math.floor(j / 6) * 300); });
    await sheet("gmaheads", 1420, 1210, s);
  },
  async gma() {
    LZ.resetIds(); LZ.mood("threat"); const C = [["door", {}, { under: 1 }], ["throw", {}, {}], ["clamp", {}, { talk: .8 }], ["ear", {}, {}], ["backPair", {}, {}], ["pull", { u: .05 }, {}], ["pull", { u: 1 }, {}], ["tie", { u: .4 }, {}], ["tie", { u: 1 }, {}], ["rope", { view: "front" }, {}], ["unravel", { u: 0 }, {}], ["carry", {}, {}]];
    let s = img("crop-I4-people.jpg", 0, 0, 420, 560) + GM.gma("rope", { x: 640, y: 130, k: 76, t: .3 }).svg + GM.gma("tiny", { x: 930, y: 130, k: 76, view: "front" }).svg + GM.gma("tiny", { x: 1130, y: 130, k: 76, view: "away" }).svg + GM.gma("tiny", { x: 1330, y: 130, k: 76, view: "back" }).svg;
    C.forEach(([p, st, h], i) => { const x = 190 + (i % 4) * 380, y = 720 + Math.floor(i / 4) * 440, k = 130, r = GM.gma(p, { x, y, k, t: .4, legs: false, ...st }, h); s += r.svg + lab(`${p} ${kb(r.svg)}`, x - 170, y + 330); });
    await sheet("gma", 1520, 2000, s, { bg: "#4a3c80" });
  },
  async zoom() {
    LZ.resetIds(); LZ.mood("candle"); const at = (x, y, z, g) => `<g transform="translate(${x} ${y}) scale(${z})">${g}</g>`;
    const g1 = GM.gma("door", { x: 540, y: 900, k: 640, t: .4, rim: { side: 1, col: LZ.E.rim, a: .8 } }, { under: 1 }), g2 = GM.gma("clamp", { x: 700, y: 760, k: 370, t: .4 }, { talk: .8 }), g3 = N.nico("sitLaugh", { x: 510, y: 1395 - 700, k: 250, t: .4 }), g4 = GM.gma("ear", { x: 745, y: 800, k: 560, t: .3 }), g5 = N.nico("crawlFront", { x: 520, y: 700, k: 400, phase: .15 }); let s = at(0, 0, .62, g1.back + g1.front + PR.candle({ x: g1.at.handR[0], y: g1.at.handR[1], h: 330 }).svg + g1.hands) + at(680, 0, .62, g2.svg) + at(1250, -100, .75, g3.svg) + at(620, 1000 - 200, .5, g4.svg) + at(1180, 700, .75, g5.svg);
    console.log(kb(g1.svg), kb(g2.svg), kb(g3.svg), kb(g4.svg), kb(g5.svg)); await sheet("zoom", 2000, 1500, s, { max: +(process.argv[4] ?? 1500) });
  },
  async motion() {
    LZ.resetIds(); LZ.mood("candle"); let s = ""; const R = [["crawlFront", 10, 42, 50, 0], ["crawlSide", 10, 34, 50, 0], ["pullUp", 20, 34, 70, 1.44 / 12], ["clap", 10, 44, 50, 0], ["pull", 10, 40, 40, 0], ["tie", 20, 40, 40, 0], ["unravel", 10, 40, 40, 0]]; let y = 0;
    for (const [n, cnt, k, dy, st] of R) for (let r = 0; r < cnt / 10; r++) { s += lab(n + (n === "pullUp" ? " (every 0.12 s)" : ""), 8, y + 16, 14); for (let i = 0; i < 10; i++) s += `<g transform="translate(${70 + i * 140 + (n === "pullUp" ? 24 : 0)} ${y + dy + 14 + (n === "pullUp" ? 14 : 0)}) scale(.25)">${SCENES[n]((r * 10 + i) * (st || (n === "pull" ? .6 / 9 : n === "tie" ? 1.2 / 19 : 1 / 12)), k * 4, 0, 0)}</g>`; y += n === "crawlSide" || n === "crawlFront" ? 110 : n === "clap" ? 140 : 165; }
    await sheet("family-motion", 1400, y + 10, s, { max: +(process.argv[4] ?? 1200) });
  },
  async combo() {
    LZ.resetIds(); LZ.mood("home"); const at = (x, y, z, g) => `<g transform="translate(${x} ${y}) scale(${z})">${g}</g>`; let s = "";
    const g = GM.gma("carry", { x: 760, y: 780, k: 370, t: .4 }), n = N.nico("arm", { x: 610, y: 1090, k: 250, t: .4, armR: [735, 1010] }); s += at(-130, -230, .6, g.back + g.front + n.svg + g.hands) + lab("20 HOME", 20, 30);
    LZ.mood("threat"); s += at(560, 60, 1, GM.gma("rope", { x: 210, y: 130, k: 150, t: .3 }).svg) + img("crop-I4-people.jpg", 1100, 0, 480, 660); LZ.mood("home");
    s += at(-20, 520, .5, N.nico("hairBig", { x: 330, y: 1000, k: 480 }).svg) + at(300, 690, .75, (() => { const c = PR.cradle({ x: 765, y: 620, w: 560, edge: true }); return c.back + N.nico("reach", { x: 800, y: 270, k: 185, t: .3 }).svg + c.front; })()) + at(950, 700, .5, PR.cradle({ x: 640, y: 420, w: 980, rock: 7, blanket: "back" }).svg);
    await sheet("combo", 1600, 1300, s, { bg: "#6a4460" });
  },
  async props() {
    LZ.resetIds(); LZ.mood("candle"); let s = img("crop-I1-people.jpg", 0, 0, 560, 480);
    const c = PR.cradle({ x: 860, y: 270, w: 480, edge: true }), n = N.nico("reach", { x: 890, y: -30 + 0, k: 159 }); s += c.back + N.nico("reach", { x: 890, y: 270 - 300, k: 159 }).svg.replace(/^/, "") ; s = img("crop-I1-people.jpg", 0, 0, 560, 480);
    const c2 = PR.cradle({ x: 860, y: 330, w: 480, edge: true }); s += c2.back + N.nico("reach", { x: 890, y: 30, k: 159 }).svg + c2.front; const c3 = PR.cradle({ x: 1330, y: 330, w: 400, rock: 9, blanket: "back" }); s += c3.svg + lab("cradle 4a rock 9 " + kb(c3.svg), 1200, 560);
    s += PR.candle({ x: 120, y: 760, h: 170, t: .2 }).svg + PR.candle({ x: 260, y: 760, h: 170, t: .5, lean: 1 }).svg; [0, .5, 1].forEach((u, i) => { s += PR.basket({ x: 480 + i * 330, y: 760, w: 200, tip: u }).svg; });
    s += PR.goldFeather({ x: 300, y: 920, w: 520, rot: -8, shadow: true }).svg + PR.goldFeather({ x: 640, y: 900, w: 90, rot: 40 }).svg + [[0, 0], [30, 1], [-50, -1]].map(([r2, f], i) => PR.sock({ x: 760 + i * 160, y: 920, h: 150, rot: r2, flop: f }).svg).join("");
    [["bundle", 0], ["open", .3], ["open", .6], ["open", 1], ["back", 0]].forEach(([m, u], i) => { s += PR.blanket({ mode: m, u, x: 150 + i * 300, y: 1190, w: 210 }).svg + lab(m + " " + u, 60 + i * 300, 1340); }); s += PR.blanket({ mode: "trail", x: 1290, y: 860, w: 160, dir: .4 }).svg + PR.blanket({ mode: "ground", x: 1420, y: 1330, w: 200 }).svg;
    [0, .3, .6, 1].forEach((l, i) => { s += PR.cord({ from: [40 + i * 380, 1420], to: [360 + i * 380, 1420], sag: .12, k: 180, knots: 12, r: 15, loose: l }).svg + lab("loose " + l, 60 + i * 380, 1540); }); s += PR.cord({ from: [60, 1620], to: [700, 1600], sag: .1, k: 330, knots: 4 }).svg;
    s += `<rect x="900" y="1560" width="300" height="340" fill="${LZ.M.lit}"/>` + PR.neighbourShadow({ x0: 900, x1: 1200, y0: 1560, y1: 1900, u: 0 }).svg + `<rect x="1230" y="1560" width="300" height="340" fill="${LZ.M.lit}"/>` + PR.neighbourShadow({ x0: 1230, x1: 1530, y0: 1560, y1: 1900, u: 1 }).svg;
    await sheet("lz-props", 1560, 1940, s);
  },
};
export { SH, lab, img, kb };
if (process.argv[1]?.endsWith("lz-family-proof.mjs")) { if (!SH[process.argv[2]]) throw new Error("sheets: " + Object.keys(SH)); await SH[process.argv[2]](); }

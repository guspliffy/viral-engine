// Proof sheets of La Sayona (A1).   node tools/svg2d/lib/folklore/cast/sayona-proof.mjs <sheet> [outdir]     sheets: see SHEETS below
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as SY from "../../legend-say-look.mjs";
import * as SP from "../../legend-say-plan.mjs";
import * as S from "./sayona.mjs";
import { sayGlass, roundRect } from "./sayona-glass.mjs";
const { M, E } = SY, { sayHead } = S;
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/sayona/design/ref/";
const which = process.argv[2] ?? "heads", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/sayona/sheets";
const lab = (s, x, y, z = 16) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const bg = (w, h, c) => `<rect width="${w}" height="${h}" fill="${c ?? M.night}"/>`;
const cell = (x, y, w, h, n, inner, c) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="0 0 ${w - 4} ${h - 4}">${bg(w, h, c)}${inner}${n === "" ? "" : lab(n, 6, 18)}</svg>`;
const neck = (h, k, bone) => { const [x, y] = h.at.neckTop, c = bone ? M.bone : M.sskin; return `<path d="M${x - .12 * k},${y - .1 * k} L${x - .13 * k},${y + .2 * k} H${x + .13 * k} L${x + .12 * k},${y - .1 * k}Z" fill="${c}" stroke="${E.ink}" stroke-width="${.02 * k}"/><path d="M${x - .13 * k},${y + .16 * k} H${x + .13 * k} V${y + .4 * k} Q${x + .5 * k},${y + .5 * k} ${x + .55 * k},${y + 1.4 * k} H${x - .6 * k} Q${x - .5 * k},${y + .5 * k} ${x - .13 * k},${y + .4 * k}Z" fill="${M.dress}" stroke="${E.ink}" stroke-width="${.02 * k}"/>`; };
const one = (o) => { const h = sayHead({ t: 1.2, ...o }); return h.back + neck(h, o.k, (o.true ?? 0) > .6) + h.front; };
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SY.defs()}<rect width="${W}" height="${H}" fill="#2a2233"/>${body}</svg>`;
  if (/NaN|undefined/.test(svg)) console.log("!! NaN / undefined in the svg:", svg.match(/.{60}(NaN|undefined).{30}/)?.[0]);
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/sy-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
export { sheet, cell, lab, bg, one, img, neck };
const SHEETS = {
  async try1() {
    SY.mood("amber"); let s = ""; const w = 300, h = 400, k = 190, o = { x: 150, y: 140, k };
    [[{ yaw: 0 }, "0"], [{ yaw: 32, expr: "amused" }, "32"], [{ yaw: 58 }, "58"], [{ yaw: 85, expr: "charmed" }, "85"], [{ yaw: 32, teeth: 3 }, "t3"], [{ yaw: 0, true: 1 }, "bone"], [{ yaw: 32, true: 1, teeth: 5 }, "bone 5"], [{ yaw: 0, true: 1, teeth: 5, jaw: .5 }, "jaw .5"], [{ yaw: 140 }, "140"], [{ yaw: 85, true: 1, teeth: 2 }, "85 bone"], [{ yaw: -40, true: 1, teeth: 5, jaw: .7, k: 120 }, "jaw -40"], [{ yaw: 0, true: .5 }, "true .5"]].forEach(([q, n], i) => { s += cell((i % 4) * w, Math.floor(i / 4) * h, w, h, n, one({ ...o, ...q })); });
    await sheet("try1", 1200, 1200, s);
  },
  // every body beside its key, same size (views of SP)
  async bodies() {
    let s = ""; const W = 470, H = 620, box = (i, vb, inner, n = "") => `<svg x="${(i % 4) * W}" y="${Math.floor(i / 4) * H}" width="${W - 4}" height="${H - 4}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${inner}</svg>` + lab(n, (i % 4) * W + 8, Math.floor(i / 4) * H + 22);
    const key = (f, z = 1.745) => img(f, 0, 0, 619 * z), night = (c) => `<rect width="1080" height="1920" fill="${c ?? M.night}"/>`, V = SP.VIEWS;
    const P = (pose, v, st, hd, mid = "", after = false) => { const b = S.sayBody(pose, { x: v.x, y: v.y, k: v.k, t: 1, ...st }), q = sayHead({ t: 1, ...b.at.headAt, yaw: v.yaw, ...hd, hair: { ...b.at.headAt.hair, ...hd.hair }, veil: { ...b.at.headAt.veil, ...hd.veil } }); return q.back + b.back + b.front + (after ? mid + b.hands + q.front : q.front + mid + b.hands); };
    const vin = (d) => `<path d="${d}" fill="${M.vinyl}" stroke="${E.ink}" stroke-width="8"/>`;
    SY.mood("amber"); box; const her = V.BACK.heads.her;
    s += box(0, "480 520 600 790", key("key-I1.jpg"), "I1") + box(1, "480 520 600 790", night() + P("sideL", her, { flip: true }, { expr: "charmed", look: [-1, .1] }, vin("M700,1300 Q860,1230 1090,1250 V1500 H700Z")), "sideL");
    SY.mood("threat"); const hf = V.FRONT.heads.her; s += box(2, "20 560 640 860", key("key-I4.jpg"), "I4") + box(3, "20 560 760 1000", night() + P("front", hf, {}, { expr: "amused", look: [.9, .1] }), "front, rest");
    s += box(4, "0 180 1080 1420", key("key-I5.jpg"), "I5") + box(5, "0 180 1080 1420", night() + P("over", V.OVER.heads.her, { benchY: 1610 }, { teeth: 4, roll: -6, look: [-.5, .5], hair: { side: -1 } }, vin("M-10,1600 Q540,1560 1090,1600 V1920 H-10Z"), true), "over");
    SY.mood("black"); s += box(6, "350 400 730 960", key("key-I7.jpg"), "I7") + box(7, "0 130 1080 1420", night() + P("jaw", V.JAW.heads.her, { flip: true, benchY: 1370 }, { teeth: 5, true: 1, jaw: .75, look: [-.5, .5] }, vin("M-10,1370 Q540,1340 1090,1370 V1920 H-10Z"), true), "jaw .75");
    SY.mood("kitchen"); s += box(8, "160 230 860 1130", key("key-I9.jpg"), "I9") + box(9, "160 230 860 1130", night(M.wall) + P("table", V.KITCHEN.heads.her, { tableY: 1000 }, { expr: "kitchen", hair: { side: -1 }, look: [-.2, .2] }, `<rect y="990" width="1080" height="930" fill="${M.check}"/>`, true), "table");
    SY.mood("relief"); s += box(10, "20 560 860 1130", night() + P("front", hf, { armR: { pose: "point", grip: [690, 1170], aim: -28 }, lean: .3 }, { expr: "sweet", look: [.9, .1] }), "point") + box(11, "-20 560 860 1130", night() + P("front", hf, { flip: true, armL: { pose: "touch", grip: [70, 1010], aim: -130 } }, { yaw: -34, expr: "sad", teeth: 2, look: [-.8, 0] }), "tap (flip)");
    SY.mood("black"); s += box(12, "0 700 1080 800", night() + S.sayBody("train", { x: 700, y: 1100, k: 110, t: 1 }).front, "train") + box(13, "20 560 860 1130", night() + P("front", hf, { armR: { pose: "touch", grip: [765, 1060], aim: -58 }, lean: .6 }, { expr: "hungry", teeth: 4, look: [1, .1] }), "chin lift");
    await sheet("sayona-bodies", W * 4, H * 4, s, +(process.argv[4] ?? 1500));
  },
  async big() {
    const V = SP.VIEWS, W = 1080, H = 1500; SY.mood("black"); const h = V.JAW.heads.her, b = S.sayBody("jaw", { ...h, flip: true, benchY: 1370, t: 2 }), q = sayHead({ t: 2, ...b.at.headAt, yaw: -36, roll: 4, teeth: 5, true: 1, jaw: +(process.argv[5] ?? .8), look: [-.5, .5] });
    let s = `<svg width="1080" height="1500">${bg(1080, 1500)}${q.back + b.back + b.front}<path d="M-10,1370 Q540,1340 1090,1370 V1920 H-10Z" fill="${M.vinyl}" stroke="${E.ink}" stroke-width="8"/>${b.hands + q.front}</svg>`;
    SY.mood("threat"); const f = V.FRONT.heads.her, b2 = S.sayBody("front", { ...f, t: 1, k: 520, x: 440, y: 520 }), q2 = sayHead({ t: 1, ...b2.at.headAt, yaw: 30, expr: "sweet", teeth: 0, look: [.6, 0] });
    s += `<svg x="1080" width="1080" height="1500">${bg(1080, 1500)}${q2.back + b2.back + b2.front + q2.front + b2.hands}</svg>`; await sheet("big", 2160, 1500, s, 1500); console.log("jaw", ((q.back + b.front + q.front + b.hands).length / 1024) | 0, "KB  front", ((q2.back + b2.front + q2.front + b2.hands).length / 1024) | 0, "KB");
  },
  // the keys beside ours, same size and pose
  async keys() {
    SY.mood("amber"); let s = ""; const box = (X, Y, W, H, vb, inner) => `<svg x="${X}" y="${Y}" width="${W - 4}" height="${H - 4}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
    const P = (o) => one({ t: 1.2, ...o });
    s += box(0, 0, 420, 560, "600 0 341 455", img("crop-I1-heads.jpg", 0, 0, 941)) + box(420, 0, 420, 560, "600 0 341 455", `<rect x="600" width="400" height="600" fill="${M.night}"/>` + P({ x: 791, y: 269, k: 366, yaw: -82, expr: "charmed", look: [-1, .1] }));
    s += box(840, 0, 360, 560, "0 0 190 296", img("crop-sheet-count.jpg", 0, 0, 941)) + box(1200, 0, 360, 560, "0 0 190 296", bg(300, 300) + P({ x: 118, y: 104, k: 158, yaw: 32, expr: "amused" }));
    s += box(0, 560, 420, 560, "150 90 270 360", img("key-I5.jpg", 0, 0, 619)) + box(420, 560, 420, 560, "150 90 270 360", bg(700, 700) + P({ x: 290, y: 372, k: 290, yaw: 8, roll: -9, teeth: 4, look: [-.1, .1], hair: { side: -1 } }));
    s += box(840, 560, 360, 560, "240 150 200 311", img("key-I9.jpg", 0, 0, 619)) + box(1200, 560, 360, 560, "240 150 200 311", bg(700, 700, "#c98544") + P({ x: 338, y: 262, k: 142, yaw: 5, roll: -9, expr: "kitchen", look: [-.2, .2] }));
    s += box(0, 1120, 420, 400, "270 60 420 400", img("crop-I1-mirror.jpg", 0, 0, 941)) + box(420, 1120, 420, 400, "270 60 420 400", bg(941, 470) + P({ x: 472, y: 235, k: 330, yaw: 0, true: 1 }));
    s += box(840, 1120, 360, 400, "185 10 200 222", img("crop-sheet-bone.jpg", 0, 0, 941)) + box(1200, 1120, 360, 400, "185 10 200 222", bg(500, 500) + P({ x: 295, y: 133, k: 168, yaw: 4, true: 1, teeth: 5 }));
    s += box(0, 1520, 780, 640, "430 20 511 420", img("crop-I7.jpg", 0, 0, 941)) + box(780, 1520, 780, 640, "430 20 511 420", bg(941, 760) + P({ x: 620, y: 270, k: 360, yaw: -36, roll: 5, true: 1, teeth: 5, jaw: .45, look: [-.4, .3] }));
    await sheet("sayona-keys", 1560, 2160, s, +(process.argv[4] ?? 1500));
  },
  async try2() {
    SY.mood("amber"); let s = ""; const w = 300, h = 500, k = 130, P = (pose, st, hd) => { const b = S.sayBody(pose, { x: 150, y: 110, k, t: 1, ...st }), q = sayHead({ t: 1, ...b.at.headAt, ...hd }); return q.back + b.back + b.front + q.front + b.hands; };
    const L = [["front", P("front", {}, { yaw: 30, expr: "amused" })], ["front chin", P("front", { armR: { pose: "touch", grip: [250, 190], aim: -30 } }, { yaw: 30 })], ["table", P("table", { tableY: 330 }, { yaw: -8, expr: "kitchen" })], ["over", P("over", { benchY: 330 }, { yaw: -22, teeth: 4 })], ["jaw", P("jaw", { flip: true, x: 130, benchY: 330 }, { yaw: -50, true: 1, teeth: 5, jaw: .6 })], ["sideL", P("sideL", { flip: true }, { yaw: -82, expr: "charmed" })],
      ["train", S.sayBody("train", { x: 280, y: 200, k: 50, t: 1 }).front], ["mirror", sayGlass("mirror", { rect: { x0: 10, y0: 100, x1: 286, y1: 210 }, head: { k: 110, y: 160 } }).svg], ["side", sayGlass("sideWindow", { rect: { x0: 10, y0: 30, x1: 286, y1: 480 }, head: { x: 140, y: 200, k: 170 }, teeth: 2, shh: 1 }).svg], ["fog", sayGlass("fog", { rect: { x0: 5, y0: 30, x1: 290, y1: 480 }, head: { x: 170, y: 200, k: 170 }, teeth: 3, jaw: .1, wiped: { path: [[20, 400], [120, 250], [280, 200]], w: 80, u: .7 } }).svg], ["pot", sayGlass("pot", { outline: Array.from({ length: 12 }, (_, i) => [146 + 135 * Math.cos(i * Math.PI / 6), 240 + 135 * Math.sin(i * Math.PI / 6)]), head: { x: 146, y: 210, k: 150 } }).svg], ["tooth", S.sayTooth({ x: 150, y: 250, k: 420, u: 1 }).svg]];
    L.forEach(([n, q], i) => { s += cell((i % 6) * w, Math.floor(i / 6) * h, w, h, n, q, "#3a3a66"); }); await sheet("try2", 1800, 1000, s, 1500);
  },
};
if (process.argv[1]?.endsWith("sayona-proof.mjs")) await (SHEETS[which] ?? (() => { console.log("sheets:", Object.keys(SHEETS).join(" ")); }))();

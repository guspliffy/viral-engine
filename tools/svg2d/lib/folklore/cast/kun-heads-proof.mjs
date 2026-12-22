// Proof sheets of the Kuntilanak film's heads, hair and shadow (K1).   node tools/svg2d/lib/folklore/cast/kun-heads-proof.mjs <sheet> [outdir]
//   sheets: girl | mama | hair | motion | body (on K2's bodies beside key-I1) | keys | cross (yaw through the front, 30 .. 160, the over-turn) | big | side | hairq | shadow | views; checks = numbers only   -> <outdir>/heads-girl.jpg ... (default: the clip's sheets folder)
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as KU from "../../legend-kun-look.mjs";
import { kunHair } from "./kun-hair.mjs";
import { kunShadow, kidShadow } from "./kun-shadow.mjs";
import { girlHead, kunHead, blinkAt, GIRL_EXPR, MAMA_EXPR } from "./kun-heads.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/kuntilanak/design/ref/";
const which = process.argv[2] ?? "views", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/kuntilanak/sheets";
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const wall = (x, y, w, h, c = KU.M.wallLit) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const neck = (h, k, col = KU.M.skin) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .12 * k},${y - .05 * k} L${x - .13 * k},${y + .34 * k} H${x + .15 * k} L${x + .12 * k},${y - .05 * k}Z" fill="${col}" stroke="${KU.E.ink}" stroke-width="${.026 * k}"/>`; };
const person = (h, k, col) => h.back + neck(h, k, col) + h.front;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${KU.defs()}<rect width="${W}" height="${H}" fill="#2a2233"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/kh-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const SHEETS = {
  async views() {
    let s = ""; const ys = [0, 12, 35, 60, 85, 110, 130, 180], k = 230;
    ys.forEach((y, i) => { const x = 20 + (i % 4) * 300, r = Math.floor(i / 4); for (const [j, f] of [girlHead, kunHead].entries()) { const Y = (r * 2 + j) * 330 + 10; KU.mood("calm"); s += wall(x, Y, 290, 320) + person(f({ x: x + 145, y: Y + 145, k: j ? k : k * .95, yaw: y, t: 1, look: [0, 0] }), k) + lab(y, x + 5, Y + 22); } });
    await sheet("views", 1240, 1340, s, 1240);
  },
  async girl() {
    KU.mood("calm"); let s = ""; const C = (x, y, w, h, n2, k, o, hx = .5, hy = .46) => { s += `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}">${wall(0, 0, w, h, KU.M.wall)}${person(girlHead({ x: w * hx, y: h * hy, k, t: 1.2, ...o }), k)}${lab(n2, 8, 24)}</svg>`; };
    [[-35], [-12], [0], [12], [20], [35], [50], [62], [75], [90], [150], [180]].forEach(([y], i) => C((i % 6) * 280, Math.floor(i / 6) * 270, 280, 270, `yaw ${y}`, 190, { yaw: y }));
    [["pitch -15", { pitch: -15 }], ["pitch 25", { pitch: 25 }], ["roll 15, talk 1", { roll: 15, talk: 1 }], ["blink .5", { blink: .5 }], ["blink 1", { blink: 1 }], ["yaw 0 blink 1", { blink: 1, yaw: 0 }]].forEach(([n2, o], i) => C(i * 280, 540, 280, 270, n2, 190, { yaw: 35, ...o }));
    Object.keys(GIRL_EXPR).forEach((e, i) => C((i % 6) * 280, 810 + Math.floor(i / 6) * 310, 280, 310, e, 220, { yaw: 35, expr: e }));
    ["sweetSmile", "calm", "sweetSmile"].forEach((e, i) => C(i * 560, 1430, 560, 560, "loose, " + e, 290, { yaw: [35, 0, 20][i], roll: [0, 0, 14][i], expr: e, hair: { mode: "loose" }, look: [[0, 0], [0, 0], [-.7, -.1]][i] }, .42, .33));
    await sheet("heads-girl", 1680, 1990, s);
  },
  async mama() {
    let s = ""; const C = (x, y, w, h, n2, k, o, nk = 1, hy = .46) => { KU.mood(o.mood ?? "calm"); const g = (o.turn ?? 0) >= .6; s += `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}">${wall(0, 0, w, h, o.mood ? KU.M.wall : g ? "#4a3a78" : KU.M.wall)}${person(kunHead({ x: w * .47, y: h * hy, k, t: 1.2, ...o }), nk * k || .01, g ? KU.M.ghost : KU.M.skin)}${lab(n2, 8, 24)}</svg>`; };
    s += `<svg x="0" y="0" width="420" height="300" viewBox="530 20 520 520" preserveAspectRatio="xMidYMid slice">${img("crop-I1-heads.jpg", 0, 0, 1200)}</svg>` + img("crop-sheet-heads.jpg", 430, 20, 1250);
    [0, .15, .25, .4, .6, 1].forEach((t, i) => { C(i * 280, 300, 280, 300, `turn ${t}`, 220, { turn: t, yaw: 0, expr: t > .5 ? "pity" : "warm", hair: { mode: "back" } }); C(i * 280, 600, 280, 300, `turn ${t}`, 220, { turn: t, yaw: 35, expr: t > .5 ? "pity" : "warm" }); });
    Object.keys(MAMA_EXPR).forEach((e, i) => C((i % 6) * 280, 900 + Math.floor(i / 6) * 300, 280, 300, e, 220, { yaw: 35, expr: e, turn: e === "frightened" ? .6 : e === "cry" ? .25 : 0 }));
    C(1400, 1200, 280, 300, "talk 1", 220, { yaw: 14, talk: 1 });
    C(0, 1500, 560, 560, "upside down, moon", 300, { yaw: 0, roll: 180, turn: 1, expr: "pity", mood: "moon", hair: { mode: "back" } }, 0, .32);
    [120, 60, 20].forEach((y, i) => C(560 + i * 374, 1500, 374, 560, `over-turned: body 180, head ${y}`, 230, { yaw: y, bodyYaw: 180, turn: .4, expr: "knowing", look: [0, 0] }, 0, .42));
    await sheet("heads-mama", 1680, 2060, s);
  },
  async shadow() {
    KU.mood("dread"); let s = ""; const W = KU.M.wallLit, C = (i, r, n2, f, w = 400, h = 600) => { s += `<svg x="${i * w}" y="${r * h}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}">${wall(0, 0, w, h, W)}${f}${lab(n2, 8, 24)}</svg>`; };
    s += `<svg x="0" y="0" width="394" height="594" viewBox="190 80 400 600">${img("key-I1.jpg", 0, 0, 676)}</svg>`;
    s += `<svg x="400" y="0" width="394" height="594" viewBox="190 80 400 600">${wall(190, 80, 400, 600, W)}${kunShadow("stand", { x: 262, y: 870, h: 780, reach: [551, 446], t: .5 })}</svg>`;
    C(2, 0, "fingers u 0", kunShadow("fingers", { x: 120, y: 580, h: 540, u: 0, reach: [330, 330], t: .3 })); C(3, 0, "fingers u 1", kunShadow("fingers", { x: 120, y: 580, h: 540, u: 1, reach: [330, 330], t: .9 }));
    C(0, 1, "close u .2 round her shadow", kunShadow("close", { x: 95, y: 580, h: 560, u: .2, reach: [330, 330], t: .3, kid: { x: 290, y: 480, k: 150 } })); C(1, 1, "close u 1", kunShadow("close", { x: 95, y: 580, h: 560, u: 1, reach: [340, 420], t: 1, kid: { x: 290, y: 480, k: 150 } }));
    C(2, 1, "slide", kunShadow("slide", { x: 400, y: 200, h: 800, dir: -1, reach: [90, 320], t: .6 })); C(3, 1, "walk", kunShadow("walk", { x: 130, y: 580, h: 540, phase: .3, reach: [350, 300], t: .4 }));
    [.3, .65, 1].forEach((u, i) => C(i, 2, `sit u ${u}`, kunShadow("sit", { x: 160, y: 560, h: 620, u, reach: [350, 300], t: u }))); C(3, 2, "small", kunShadow("small", { x: 190, y: 580, h: 420, t: .8 }));
    await sheet("shadow", 1600, 1800, s, 1400);
  },
  async motion() {   // 12 fps strips
    let s = ""; const n = 12, w = 150, h = 190, row = (r, lb, f, H = h) => { for (let i = 0; i < n; i++) s += `<svg x="${i * w}" y="${r}" width="${w - 3}" height="${H - 3}" viewBox="0 0 ${w - 3} ${H - 3}">${wall(0, 0, w, H, KU.M.wall)}${f(i / 12, i)}${i ? "" : lab(lb, 6, 16, 14)}</svg>`; }, eio = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }; let y = 0;
    KU.mood("calm");
    row(y, "girl: 60 deg turn in 8 f, eyes first, plaits last", (t) => { const Y = (q) => 35 - 60 * eio((q - .25) / .267); return person(girlHead({ x: 73, y: 80, k: 120, yaw: Y(t), bodyYaw: 30, look: [-eio((t - .15) / .1) * (1 - eio((t - .35) / .2)), 0], t, past: (q) => ({ x: 73 + Y(q) * .5, y: 80, roll: 0 }) }), 120); }); y += h;
    row(y, "blink, 7 f", (t, i) => person(kunHead({ x: 73, y: 80, k: 120, yaw: 14, expr: "warm", blink: [0, 0, .7, 1, .8, .2, 0, 0, 0, 0, 0, 0][i], t }), 120)); y += h;
    row(y, "her eye goes black in 4 f (30 fps frames)", (t, i) => person(kunHead({ x: 73, y: 80, k: 120, yaw: 0, eyeBlack: { L: Math.max(0, i - 2) / 4, R: 0 }, hair: { mode: "back" }, t }), 120)); y += h;
    row(y, "talk", (t, i) => person(girlHead({ x: 73, y: 80, k: 120, yaw: 35, talk: [0, .5, .9, .4, .1, .7, 1, .3, 0, .6, .2, 0][i], t }), 120)); y += h;
    row(y, "over-turned head, body still", (t, i) => kunHead({ x: 73, y: 80, k: 105, yaw: 180 - 170 * eio(i / 11), bodyYaw: 180, turn: .4, t }).back + kunHead({ x: 73, y: 80, k: 105, yaw: 180 - 170 * eio(i / 11), bodyYaw: 180, turn: .4, t }).front); y += h;
    KU.mood("dread"); row(y, "hair forward", (t, i) => person(kunHead({ x: 73, y: 70, k: 95, yaw: 0, turn: 1, hair: { mode: "forward", u: i / 11, grow: 0 }, t }), 95, KU.M.ghost), 290); y += 290;
    row(y, "shadow fingers spread", (t, i) => kunShadow("fingers", { x: 20, y: 300, h: 290, u: eio(i / 11), reach: [135, 150], t }), 250); y += 250;
    row(y, "head shifts and stops: the hair follows", (t) => { const Xp = (q) => 45 + 45 * eio((q - .1) / .3); return person(kunHead({ x: Xp(t), y: 60, k: 80, yaw: 35, hair: { mode: "back" }, t, past: (q) => ({ x: Xp(q), y: 60, roll: 0 }) }), 80); }, 270); y += 270;
    await sheet("motion", 1800, y, s);
  },
  async hair() {   // every hair mode, then the shadow poses
    let s = ""; const cell = (x, y, w, h, n2, f, m = "calm", c) => { KU.mood(m); s += `<svg x="${x}" y="${y}" width="${w - 5}" height="${h - 5}" viewBox="0 0 ${w - 5} ${h - 5}">${wall(0, 0, w, h, c?.() ?? KU.M.wall)}${f()}${lab(n2, 8, 22, 18)}</svg>`; };
    const H = (o, y = 95, nk = 150) => () => person(kunHead({ x: 135, y, k: 150, t: 1.3, ...o }), nk || .01, (o.turn ?? 0) >= 1 ? KU.M.ghost : KU.M.skin);
    [["side", { yaw: 14, roll: -11 }], ["back", { yaw: 35, hair: { mode: "back" } }], ["back, from behind", { yaw: 180, hair: { mode: "back", flowers: 2 } }], ["back, split 1", { yaw: 180, hair: { mode: "back", split: 1 } }], ["forward .45", { yaw: 0, turn: 1, hair: { mode: "forward", u: .45, grow: 0, flowers: 5 } }], ["forward 1", { yaw: 0, turn: 1, hair: { mode: "forward", u: 1, grow: 0 } }]].forEach(([n2, o], i) => cell(i * 280, 0, 280, 480, n2, H(o), i > 3 ? "moon" : "calm"));
    cell(0, 480, 560, 700, "trail, grow 1 (body cut away)", () => { const h = kunHead({ x: 330, y: 80, k: 100, yaw: 35, turn: 1, t: 1, hair: { mode: "back", grow: .35, flowers: 2 } }); return kunHair("trail", { x: 310, y: 330, floorY: 640, dir: -1, k: 100, grow: .75, t: 1 }).front + person(h, 100, KU.M.ghost); }, "moon");
    cell(560, 480, 560, 700, "curtain u 1 + upside-down head", () => { const h = kunHead({ x: 280, y: 190, k: 170, yaw: 0, roll: 180, turn: 1, expr: "pity", t: 1, hair: { mode: "back", len: .7 } }); return kunHair("curtain", { x0: 170, x1: 390, y0: -40, y1: 680, k: 150, u: 1, t: 1 }).front + h.back + h.front + person(girlHead({ x: 280, y: 440, k: 150, yaw: 0, expr: "held", look: [0, -.5], t: 1 }), 150); }, "moon");
    cell(1120, 480, 280, 700, "curtain u .45", () => kunHair("curtain", { x0: 90, x1: 190, y0: -40, y1: 680, k: 90, u: .45, t: 1 }).front, "moon");
    cell(1400, 480, 280, 350, "sweep u .25", () => kunHair("sweep", { x: 60, y: 40, to: [240, 260], u: .25, k: 80, len: 3.2, t: 1 }).front + `<circle cx="240" cy="260" r="6" fill="#fff"/>`, "dread"); cell(1400, 830, 280, 350, "sweep u .5 (dot = lamp)", () => kunHair("sweep", { x: 60, y: 40, to: [240, 260], u: .5, k: 80, len: 3.2, t: 1 }).front + `<circle cx="240" cy="260" r="6" fill="#fff"/>`, "dread");
    const W = () => KU.M.wallLit, y1 = 1180, S = (i, r, n2, f) => cell(i * 280, y1 + r * 420, 280, 420, n2, f, "dread", W);
    s += `<svg x="0" y="${y1}" width="555" height="835" viewBox="190 80 400 600" preserveAspectRatio="xMidYMid slice">${img("key-I1.jpg", 0, 0, 676)}</svg>`; KU.mood("dread");
    s += `<svg x="560" y="${y1}" width="555" height="835" viewBox="190 80 400 600" preserveAspectRatio="xMidYMid slice">${wall(150, 50, 500, 700, KU.M.wallLit)}${kunShadow("stand", { x: 262, y: 870, h: 780, reach: [551, 446], t: .5 })}</svg>`;
    S(4, 0, "fingers u 1", () => kunShadow("fingers", { x: 90, y: 410, h: 370, u: 1, reach: [235, 235], t: .9 })); S(5, 0, "close u 1, her shadow", () => kunShadow("close", { x: 65, y: 410, h: 390, u: 1, reach: [232, 285], t: 1, kid: { x: 200, y: 345, k: 95 } }));
    S(4, 1, "slide", () => kunShadow("slide", { x: 285, y: 120, h: 560, dir: -1, reach: [55, 230], t: .6 })); S(5, 1, "walk", () => kunShadow("walk", { x: 95, y: 410, h: 370, phase: .3, reach: [245, 215], t: .4 }));
    [0, .35, .7, 1].forEach((u, i) => S(i, 2, `sit u ${u}`, () => kunShadow("sit", { x: 105, y: 400, h: 370, u, reach: [240, 220], t: u }))); S(4, 2, "small", () => kunShadow("small", { x: 130, y: 410, h: 300, t: .8 })); S(5, 2, "small + reach", () => kunShadow("small", { x: 100, y: 410, h: 300, t: 1.6, reach: [235, 260] }));
    await sheet("hair-shadow", 1680, y1 + 1260, s);
  },
  async big() { KU.mood("calm"); let s = ""; [[girlHead, { yaw: 88, expr: "calm" }], [kunHead, { yaw: 88, expr: "warm" }], [girlHead, { yaw: 62, expr: "uneasy" }], [kunHead, { yaw: 35, expr: "warm", look: [-.4, 0] }], [kunHead, { yaw: 0, turn: .6, expr: "frightened", hair: { mode: "back" } }], [kunHead, { yaw: 35, turn: 1, expr: "pity" }]].forEach(([f, o], i) => { s += `<svg x="${i % 3 * 500}" y="${Math.floor(i / 3) * 520}" width="495" height="515" viewBox="0 0 495 515">${wall(0, 0, 500, 520, KU.M.wall)}${person(f({ x: 230, y: 235, k: 360, t: 1, ...o }), 360)}</svg>`; }); await sheet("big", 1500, 1040, s, 1500); },
  async cross() {   // nothing may jump where the face crosses the front, where hair changes layer, where parts come and go
    let s = "", y = 0; const w = 150, h = 210, row = (f, L) => { L.forEach((v, i) => { s += `<svg x="${i * w}" y="${y}" width="${w - 3}" height="${h - 3}" viewBox="0 0 ${w - 3} ${h - 3}">${wall(0, 0, w, h, KU.M.wall)}${f(v)}${lab(v, 6, 16, 14)}</svg>`; }); y += h; }; KU.mood("calm"); const o = { x: 73, y: 85, k: 125, t: 1 }, Z = [-24, -16, -10, -5, -1, 1, 5, 10, 16, 24, 30, 36];
    row((v) => person(girlHead({ ...o, yaw: v, bodyYaw: 30 }), 125), Z); row((v) => person(kunHead({ ...o, yaw: v, bodyYaw: 30 }), 125), Z); row((v) => person(kunHead({ ...o, yaw: v, bodyYaw: 30, turn: .6, expr: "frightened" }), 125), Z); row((v) => person(kunHead({ ...o, yaw: v, hair: { mode: "back" } }), 125), Z);
    row((v) => person(girlHead({ ...o, yaw: v, bodyYaw: 30 }), 125), [40, 46, 50, 54, 58, 62, 66, 72, 78, 84, 90, 96]); row((v) => person(girlHead({ ...o, yaw: v, bodyYaw: 90 }), 125), [100, 106, 112, 118, 124, 130, 136, 140, 143, 146, 150, 160]);
    row((v) => { const q = kunHead({ ...o, k: 110, yaw: v, bodyYaw: 180, turn: .4, hair: { mode: "back" } }); return q.back + q.front; }, [180, 165, 150, 135, 120, 112, 104, 96, 88, 82, 50, 10]); row((v) => { const q = kunHead({ ...o, k: 110, yaw: v, bodyYaw: 180, turn: .4 }); return q.back + q.front; }, [180, 165, 150, 135, 120, 112, 104, 96, 88, 82, 50, 10]);
    await sheet("cross", 1800, y, s, 1800);
  },
  async body() {   // our heads on K2's bodies, frame 0's pose
    const B = await import("./kun-bodies.mjs"), H = await import("./kun-hands.mjs"); KU.mood("dread"); let s = H.motifDefs?.() ?? "";
    const one = (who, pose, st, hd) => { const b = B[who + "Body"](pose, st), h = (who === "girl" ? girlHead : kunHead)({ t: 1, ...b.at.headAt, ...hd }); return h.back + b.back + b.front + h.front + b.hands; };
    s += `<svg x="0" y="0" width="560" height="1000" viewBox="100 420 560 740" preserveAspectRatio="xMidYMid slice">${img("key-I1.jpg", 0, 0, 676)}</svg>`;
    s += `<svg x="565" y="0" width="560" height="1000" viewBox="0 0 560 1000">${wall(0, 0, 560, 1000, KU.M.wallLit)}${kunShadow("fingers", { x: 130, y: 1000, h: 1000, u: .7, reach: [330, 300], t: 1 })}${one("girl", "kneel", { x: 130, y: 960, k: 215, t: 1 }, { expr: "wonder", look: [.7, .3] })}${one("mama", "sit", { x: 330, y: 990, k: 245, t: 1 }, { yaw: 12, roll: -11, expr: "warm", look: [-.85, .1] })}</svg>`;
    s += `<svg x="1130" y="0" width="560" height="1000" viewBox="0 0 560 1000">${wall(0, 0, 560, 1000)}${one("mama", "bust", { x: 230, y: 640, k: 400, t: 1 }, { yaw: 12, roll: -11, look: [-.85, .1] })}</svg>`;
    await sheet("body", 1690, 1000, s, 1500);
  },
  // numbers: weight at k 300, head log gate, pops over the whole turn / every blend, same input = same svg
  async checks() {
    const { judge } = await import("../../../headcheck.mjs"); KU.mood("dread"); const kb = (f) => { const h = f(), q = h.front !== undefined ? (h.back + (h.under ?? "") + h.front) : h; return (q.length / 1024).toFixed(1) + " KB"; }, o = { x: 500, y: 700, k: 300, t: 1.2 };
    for (const [n2, f] of [["girl 35 plaits", () => girlHead({ ...o, yaw: 35 })], ["girl loose", () => girlHead({ ...o, yaw: 35, hair: { mode: "loose" } })], ["mama side", () => kunHead({ ...o, yaw: 14 })], ["mama bald (face + cap)", () => kunHead({ ...o, yaw: 14, hair: { mode: "none" } })], ["ghost back, floor", () => kunHead({ ...o, yaw: 0, turn: 1, hair: { mode: "back", grow: 1, flowers: 5 } })], ["ghost forward 1", () => kunHead({ ...o, yaw: 0, turn: 1, hair: { mode: "forward", u: 1, grow: 1 } })], ["ghost far k 120", () => kunHead({ ...o, k: 120, turn: 1, hair: { mode: "back", grow: 1, far: true } })], ["curtain", () => kunHair("curtain", { k: 300 })], ["trail", () => kunHair("trail", { x: 500, y: 900, floorY: 1500, k: 300 })], ["shadow", () => kunShadow("fingers", { x: 500, y: 1500, h: 1300, reach: [900, 700] })]]) console.log(n2.padEnd(26), kb(f));
    const nums = (d) => (d.match(/-?\d+\.?\d*/g) ?? []).map(Number), paths = (g) => [...g.matchAll(/ d="([^"]*)"/g)].map((m) => nums(m[1]));
    const jump = (A, B) => { const a = paths(A), b = paths(B); if (a.length !== b.length) return [-1, a.length + "->" + b.length]; let m = 0, at = ""; a.forEach((p, i) => { if (p.length !== b[i].length) { return; } p.forEach((v, j) => { const d = Math.abs(v - b[i][j]); if (d > m) { m = d; at = "path " + i; } }); }); return [m, at]; };
    for (const [n2, f, a, b, st] of [["girl yaw", (v) => girlHead({ ...o, yaw: v, bodyYaw: 30, seed: 1 }).front, -100, 180, 2], ["mama yaw", (v) => kunHead({ ...o, yaw: v, hair: { mode: "none" } }).front, -100, 180, 2], ["turn", (v) => kunHead({ ...o, yaw: 20, turn: v, hair: { mode: "none" } }).front, 0, 1, .02], ["blink", (v) => girlHead({ ...o, blink: v }).front, 0, 1, .1], ["talk", (v) => girlHead({ ...o, talk: v }).front, 0, 1, .1], ["mix", (v) => girlHead({ ...o, expr: { from: "calm", to: "fear", u: v } }).front, 0, 1, .05], ["forward", (v) => kunHead({ ...o, yaw: 0, turn: 1, hair: { mode: "forward", u: v } }).front, 0, 1, .02], ["time", (v) => kunHead({ ...o, t: v, hair: { mode: "back" } }).back, 0, 8, 1 / 30]]) {
      let worst = [0, ""], topo = []; for (let v = a; v + st <= b + 1e-6; v += st) { KU.resetIds(); const A = f(v); KU.resetIds(); const r = jump(A, f(v + st)); if (r[0] < 0) topo.push(`${v.toFixed(2)} ${r[1]}`); else if (r[0] > worst[0]) worst = [r[0], `at ${v.toFixed(2)} ${r[1]}`]; }
      console.log(n2.padEnd(10), `step ${st.toFixed(2)}: worst move ${worst[0].toFixed(1)} px ${worst[1]}; parts come / go at: ${topo.join(", ") || "-"}`);
    }
    globalThis.__HEADLOG = []; for (const r of [-15, 0, 15, 180]) for (const y of [0, 35, 85, 180, -35]) { girlHead({ ...o, yaw: y, roll: r }); kunHead({ ...o, yaw: y, roll: r, turn: .6 }); } const F = globalThis.__HEADLOG.flatMap(judge); console.log("logHead:", globalThis.__HEADLOG.length, "heads,", F.length, "findings", [...new Set(F.map((q) => q.kind + " " + q.text))].slice(0, 5)); globalThis.__HEADLOG = undefined;
    KU.resetIds(); const A = kunHead(o).front; KU.resetIds(); console.log("same input = same svg:", A === kunHead(o).front, "| NaN:", /NaN|undefined/.test(A + kunHair("curtain", {}).front + kunShadow("sit", { x: 0, y: 0, u: .5 }))); const t0 = performance.now(); for (let i = 0; i < 20; i++) kunHead({ ...o, t: i / 30, past: (q) => ({ x: 500 + q * 9, y: 700, roll: 0 }), hair: { mode: "back", grow: 1 } }); console.log("ms a head with hair:", ((performance.now() - t0) / 20).toFixed(1));
  },
  async side() { KU.mood("calm"); const box = (X, inner) => `<svg x="${X}" y="0" width="600" height="1000" viewBox="330 430 330 550">${inner}</svg>`; await sheet("side", 1200, 1000, box(0, img("key-I1.jpg", 0, 0, 676)) + box(600, wall(0, 0, 676, 1200, KU.M.wall) + person(kunHead({ x: 459, y: 548, k: 199, yaw: 12, roll: -11, look: [-.8, .1], t: 1 }), 199)), 1200); },
  // the painted keys beside ours at the same size and pose
  async keys() {
    KU.mood("calm"); let s = ""; const box = (f, w, h, x, y, X, Y, inner, W = 600, H = 560) => `<svg x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="${x} ${y} ${W} ${H}">${f ? img(f, 0, 0, w) : wall(x, y, W, H, KU.M.wall)}${inner}</svg>`;
    s += box("crop-I1-heads.jpg", 1200, 1028, 0, 0, 0, 0, "", 1200, 600);
    s += box(null, 0, 0, 0, 0, 0, 600, person(girlHead({ x: 265, y: 330, k: 400, yaw: 38, roll: -13, pitch: 2, expr: "wonder", look: [.75, .35], t: 1 }), 400) + person(kunHead({ x: 845, y: 270, k: 478, yaw: 10, roll: -11, expr: "warm", look: [-.85, .1], t: 1 }), 478), 1200, 600);
    s += box("crop-I9-heads.jpg", 1200, 960, 250, 20, 0, 1200, "", 850, 600);
    s += box(null, 0, 0, 250, 20, 0, 1800, person(kunHead({ x: 500, y: 222, k: 372, yaw: 38, roll: 14, expr: "shocked", look: [.1, .3], t: 1, hair: { mode: "back" } }), 372) + person(girlHead({ x: 910, y: 420, k: 372, yaw: 20, roll: 18, expr: "sweetSmile", look: [-.8, -.2], t: 1, hair: { mode: "loose" } }), 372), 850, 600);
    s += `<svg x="850" y="1200" width="350" height="600" viewBox="850 0 350 600">` + `<svg x="850" y="0" width="350" height="300" viewBox="210 500 250 214">${img("key-I8.try1.jpg", 0, 0, 676)}</svg><svg x="850" y="300" width="350" height="300" viewBox="210 220 250 214">${img("key-I8.try1.jpg", 0, 0, 676)}</svg></svg>`;
    KU.mood("moon"); s += `<svg x="850" y="1800" width="350" height="300" viewBox="210 500 250 214">${wall(0, 0, 700, 1300, KU.M.wall)}${person(girlHead({ x: 338, y: 605, k: 190, yaw: 0, expr: "wonder", look: [0, -.15], t: 1 }), 190)}</svg><svg x="850" y="2100" width="350" height="300" viewBox="210 220 250 214">${wall(0, 0, 700, 1300, KU.M.wall)}${person(kunHead({ x: 338, y: 370, k: 245, yaw: 0, roll: 180, turn: 1, t: 1, hair: { mode: "back" } }), .01)}</svg>`;
    await sheet("keys", 1200, 2400, s, 2000);
  },
  async hairq() {
    let s = ""; const k = 170; KU.mood("calm");
    const T = [["girl plaits 0", girlHead, { yaw: 0 }], ["girl plaits 35", girlHead, { yaw: 35 }], ["plaits 85", girlHead, { yaw: 85 }], ["plaits 180", girlHead, { yaw: 180 }], ["loose 35", girlHead, { yaw: 35, hair: { mode: "loose" } }],
      ["side 14", kunHead, { yaw: 14, roll: -11 }], ["side 35", kunHead, { yaw: 35 }], ["back 0", kunHead, { yaw: 0, hair: { mode: "back" } }], ["back 35", kunHead, { yaw: 35, hair: { mode: "back" } }], ["back 180", kunHead, { yaw: 180, hair: { mode: "back" } }],
      ["forward .5", kunHead, { yaw: 0, turn: 1, hair: { mode: "forward", u: .5, grow: .2 } }], ["forward 1", kunHead, { yaw: 0, turn: 1, hair: { mode: "forward", u: 1, grow: .2 } }], ["upside", kunHead, { yaw: 0, roll: 180, turn: 1, hair: { mode: "back", grow: .2, flowers: 3 } }], ["fall 1", kunHead, { yaw: 0, turn: 1, hair: { mode: "fall", u: 1 } }], ["split 180", kunHead, { yaw: 180, hair: { mode: "back", split: 1 } }]];
    T.forEach(([n, f, o], i) => { const x = (i % 5) * 330, y = Math.floor(i / 5) * 640, up = o.roll === 180; s += `<svg x="${x}" y="${y}" width="325" height="635" viewBox="0 0 325 635">` + wall(0, 0, 325, 635) + person(f({ x: 160, y: n.startsWith("fall") ? 460 : up ? 200 : 110, k, t: 1.3, ...o }), up ? 0.001 : k) + lab(n, 6, 22) + `</svg>`; });
    await sheet("hairq", 1650, 1920, s, 1500);
  },
};
export { sheet, SHEETS, lab, wall, neck, person, img };
await (SHEETS[which] ?? SHEETS.views)();

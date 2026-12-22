// Proof sheets of the girl, her blanket and her doll (A3).   node tools/svg2d/lib/folklore/cast/say-girl-proof.mjs <sheet ...> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as SY from "../../legend-say-look.mjs";
import * as G from "./say-girl.mjs";
import { doll, dollFace } from "./say-doll.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/sayona/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/sayona/sheets";
export const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
export const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
export const cell = (x, y, w, h, inner, name = "", vb = null, bg = "#3a1a2c") => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
export async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SY.defs()}<rect width="${W}" height="${H}" fill="#1c1524"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/sg-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const neck = (h, k) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .13 * k},${y - .05 * k}L${x - .14 * k},${y + .4 * k}H${x + .14 * k}L${x + .13 * k},${y - .05 * k}Z" fill="${SY.M.skin}" stroke="${SY.E.ink}" stroke-width="${.022 * k}"/>`; };
export const bust = (o) => { const h = G.girlHead({ t: 1, ...o }); return h.back + neck(h, o.k) + h.front; };
const SHEETS = {
  async heads() {
    SY.mood("amber"); let s = ""; const w = 300, hh = 330;
    s += cell(0, 0, 600, 480, img("crop-I4-heads.jpg", 0, 0, 941), "I4", [370, 165, 300, 240]) + cell(600, 0, 600, 480, bust({ x: 520, y: 280, k: 190, yaw: 26, roll: -14, expr: "uneasy", look: [.85, -.15] }), "ours", [370, 165, 300, 240]);
    s += cell(1200, 0, 600, 480, img("crop-I7.jpg", 0, 0, 941), "I7", [80, 440, 380, 304]) + cell(1800, 0, 600, 480, bust({ x: 300, y: 612, k: 245, yaw: 62, roll: -17, expr: "brave", look: [.6, -.35] }), "ours", [80, 440, 380, 304]);
    s += cell(2400, 0, 300, 480, img("key-I9.jpg", 0, 0, 619), "I9", [180, 760, 290, 280 * 1.6]) + cell(2700, 0, 300, 480, bust({ x: 290, y: 868, k: 185, yaw: -122, roll: 14, pitch: -8, expr: "ask", look: [-.3, -.6] }), "ours", [180, 760, 290, 448]);
    const s0 = s; s = "";
    [0, 12, 25, 40, 55, 70, 85, 95, 125, 145, 160, 180].forEach((y, i) => { s += cell((i % 5) * w,  Math.floor(i / 5) * hh, w, hh, bust({ x: 150, y: 140, k: 230, yaw: y }), "yaw " + y); });
    [["pitch -18", { pitch: -18 }], ["pitch 20", { pitch: 20 }], ["yaw -40", { yaw: -40 }], ["blink .5", { blink: .5 }], ["blink 1", { blink: 1 }], ["talk .4", { talk: .4 }], ["talk .9", { talk: .9 }], ["rim", { rim: { side: 1, col: SY.E.rim, a: 1 } }]].forEach(([n, o], i) => { s += cell(((i + 2) % 5) * w, 2 * hh + Math.floor((i + 2) / 5) * hh, w, hh, bust({ x: 150, y: 140, k: 230, yaw: 25, ...o }), n); });
    await sheet("say-girl-heads-views", 1500, 4 * hh, s); s = s0;
    const Ex = Object.keys(G.GIRL_EXPR); Ex.forEach((e, i) => { s += cell((i % 7) * 428, 490 + Math.floor(i / 7) * 330, 428, 330, bust({ x: 205, y: 145, k: 240, yaw: [18, 12, -20][i % 3], expr: e, tear: e === "tearful" ? .6 : 0, look: e === "wide" ? [.2, -.5] : [0, 0] }), e); });
    await sheet("say-girl-heads", 3000, 1150, s, 1200);
  },
  async doll() {
    SY.mood("amber"); let s = ""; const T5 = (x, y, w, f = 0) => [0, 1, 2, 3, 4].map((i) => [x + (i - 2) * w, y + [-20, 4, 12, 0, -24][i] + f]);
    const tooth = (p, w) => `<path d="M${p[0] - w},${p[1] - 150}L${p[0] + w},${p[1] - 150}L${p[0]},${p[1]}Z" fill="${SY.E.tooth}" stroke="${SY.E.ink}" stroke-width="4"/>`;
    s += cell(0, 0, 330, 440, img("key-I9.jpg", 0, 0, 619), "I9", [128, 545, 200, 250]) + cell(330, 0, 330, 440, doll({ x: 238, y: 605, k: 197, pose: "sit", holes: true, t: 1 }).svg, "sit, holes", [128, 545, 200, 250], SY.M.cloth);
    s += cell(660, 0, 330, 440, img("crop-I4-heads.jpg", 0, 0, 941), "I4", [490, 335, 165, 210]) + cell(990, 0, 330, 440, doll({ x: 583, y: 405, k: 197, rot: 14, t: 1 }).svg, "held", [490, 335, 165, 210]);
    s += cell(1320, 0, 250, 440, doll({ x: 80, y: 60, k: 240, pose: "hang", rot: 8, bend: 10, t: 1 }).svg, "hang (by its hand)"); s += cell(1570, 0, 130, 440, doll({ x: 65, y: 40, k: 316 * .5, t: 1 }).svg + doll({ x: 60, y: 250, k: 120, t: 1 }).svg, "k 158, k 120");
    s += cell(1700, 0, 500, 440, dollFace({ x: 250, y: 215, k: 330, rot: -6, t: 1 }).svg, "dollFace (10)");
    s += cell(0, 450, 560, 400, img("crop-I7.jpg", 0, 0, 941), "I7", [350, 360, 400, 285]);
    [0, .35, .7, 1].forEach((u, i) => { const d = doll({ pose: "jaw", k: 255, neck: [195, 175], hem: [365, 180], teeth: T5(290, 200, 34), jaw: u, t: u }); s += cell(560 + i * 410, 450, 410, 400, d.svg + T5(290, 200, 34).map((p) => tooth(p, 12)).join("") + d.over + [d.at.handL, d.at.handR].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#0ff"/>`).join(""), "jaw " + u); });
    await sheet("say-doll", 2200, 850, s, 1200);
  },
  async bodies() {
    SY.mood("amber"); let s = ""; const g = (p, st, hd) => G.girl(p, { t: 1, ...st }, hd).svg;
    s += cell(0, 0, 440, 560, img("crop-I4-heads.jpg", 0, 0, 941), "I4", [350, 170, 300, 382]) + cell(440, 0, 440, 560, g("between", { x: 520, y: 280, k: 190 }, { expr: "uneasy", look: [.85, -.15], yaw: 24 }), "between", [350, 170, 300, 382]);
    s += cell(880, 0, 540, 560, img("crop-I7.jpg", 0, 0, 941), "I7", [80, 390, 580, 370]) + cell(1420, 0, 540, 560, (() => { const d = doll({ pose: "jaw", k: 245, neck: [505, 440], hem: [665, 452], teeth: [[555, 470], [586, 475], [622, 478], [650, 462], [672, 440]], jaw: .5, t: 1 }), a = G.girl("push", { x: 300, y: 612, k: 245, t: 1, armL: d.at.handL, armR: d.at.handR }, { expr: "brave", look: [.6, -.35] }); return a.back + a.front + d.svg + d.over + a.hands; })(), "push", [80, 390, 580, 370]);
    s += cell(1960, 0, 440, 560, img("key-I9.jpg", 0, 0, 619), "I9", [70, 760, 400, 340 * 1.5]) + cell(2400, 0, 440, 560, g("stand9", { x: 290, y: 868, k: 185 }, { expr: "ask", look: [-.4, -.7] }), "stand9 back", [70, 760, 400, 510]);
    const row = [["lie, peek 0", "lie", { peek: 0 }, { expr: "hush", look: [-.3, -.4] }], ["lie, peek 1", "lie", { peek: 1 }, { expr: "wide", look: [-.3, -.5] }], ["sit hug", "sit", {}, { expr: "knows" }], ["sit mouth", "sit", { arms: "mouth" }, { expr: "hush" }], ["sit reach", "sit", { arms: "reach" }, { expr: "hope", look: [-.6, .3] }], ["sit off .4", "sit", { off: .4 }, { expr: "shout" }], ["sit off 1", "sit", { off: 1 }, { expr: "shout" }], ["sit shout", "sit", { off: 1, arms: "shout" }, { expr: "shout" }]];
    row.forEach(([n, p, st, hd], i) => { s += cell(i * 354, 570, 354, 500, g(p, { x: 540, y: 960, k: 470, ...st }, hd), n, [0, 400, 1080, 1520]); });
    const r2 = [["climb back u .3", "climb", { u: .3 }, {}], ["climb back u 1", "climb", { u: 1 }, {}], ["climb front u 1", "climb", { u: 1, view: "front" }, { expr: "brave" }], ["count", "count", {}, { expr: "shout" }], ["held", "held", {}, { expr: "relief" }], ["ash", "ash", {}, { expr: "ask", look: [.4, .6] }], ["run", "run", { phase: .4 }, { expr: "hope" }], ["run u 1", "run", { u: 1 }, { expr: "relief" }], ["stand9 front", "stand9", { turn: "front" }, { expr: "no" }]];
    r2.forEach(([n, p, st, hd], i) => { const run = p === "run"; s += cell(i * 315, 1080, 315, 560, g(p, { x: 150, y: run ? 80 : p === "climb" ? 230 : 130, k: run ? 105 : 130, ...st }, hd), n); });
    await sheet("say-girl-bodies", 2840, 1645, s, 1200);
  },
  async zoom() {
    SY.mood("amber"); let s = ""; const g = (p, st, hd) => G.girl(p, { t: 1, ...st }, hd).svg, k = 245;
    const push = () => { const d = doll({ pose: "jaw", k, neck: [520, 440], hem: [690, 446], teeth: [[555, 470], [586, 475], [622, 478], [650, 462], [672, 440]], jaw: .5, t: 1 }), a = G.girl("push", { x: 300, y: 612, k, t: 1, armL: d.at.handL, armR: d.at.handR }, { expr: "brave", look: [.6, -.35], yaw: 62 }); return a.back + a.front + d.svg + d.over + a.hands; };
    s += cell(0, 0, 700, 700, push(), "push", [60, 330, 760, 760]) + cell(700, 0, 700, 700, g("lie", { x: 540, y: 960, k: 470 }, { expr: "wide", look: [-.4, -.4] }), "lie", [0, 440, 1080, 1080]);
    s += cell(0, 700, 700, 700, g("sit", { x: 540, y: 960, k: 470 }, { expr: "knows" }), "hug", [0, 640, 1080, 1080]) + cell(700, 700, 700, 700, g("between", { x: 520, y: 280, k: 190 }, { expr: "tearful", tear: .5, look: [.85, -.15], yaw: 24 }), "between", [320, 160, 420, 420]);
    s += cell(0, 1400, 700, 700, g("held", { x: 540, y: 960, k: 470 }, { expr: "love" }), "held", [-100, 760, 1280, 1280]) + cell(1400, 0, 700, 700, g("sit", { x: 540, y: 960, k: 470, arms: "mouth" }, { expr: "hush" }), "mouth", [0, 640, 1080, 1080]) + cell(1400, 700, 700, 700, g("sit", { x: 540, y: 960, k: 470, arms: "reach" }, { expr: "hope", look: [-.5, .3] }), "reach", [-60, 640, 1080, 1080]) + cell(1400, 1400, 700, 700, g("sit", { x: 540, y: 960, k: 470, arms: "shout", off: 1 }, { expr: "shout" }), "shout", [-160, 540, 1400, 1400]) + cell(700, 1400, 700, 700, g("stand9", { x: 290, y: 868, k: 185 }, { expr: "ask", look: [-.4, -.7] }), "stand9", [60, 750, 400, 400]) + cell(2100, 0, 700, 700, g("climb", { x: 540, y: 1150, k: 330, u: 1, armR: [640, 560], armL: [330, 1400] }) + `<path d="M-50 1410h400q30 0 30 40v600h-430zM1130 1410h-400q-30 0-30 40v600h430z" fill="${SY.M.vinyl}" stroke="${SY.E.ink}" stroke-width="8"/>`, "climb", [40, 480, 1000, 1000]) + cell(2100, 700, 700, 700, g("count", { x: 300, y: 1330, k: 300 }, { expr: "shout" }), "count", [-100, 1080, 800, 800]) + cell(2100, 1400, 700, 700, g("sit", { x: 540, y: 960, k: 470, off: .45, t: 1 }, { expr: "shout" }), "off .45", [-300, 480, 1680, 1680]);
    await sheet("zoom", 2800, 2100, s, 1580);
  },
  async motion() {   // 12 fps strips
    SY.mood("amber"); let s = "", y = 0; const n = 12, eio = G.ease, row = (lb, f, vb, h = 200) => { for (let i = 0; i < n; i++) s += cell(i * 150, y, 150, h, f(i / 12, i), i ? "" : lb, vb); y += h; };
    const kf = (t, a, b, l) => eio((t - a) / l) * b, by = (t) => 40 - kf(t, .2, 60, .267), yf = (t) => by(t);
    row("60 deg in 8 f, eyes first", (t) => { const Y = yf(t - .1), g = G.girl("sit", { x: 540, y: 960, k: 470, t }, { yaw: Y, look: [-kf(t, .08, 1, .1) + kf(t, .42, .9, .15), 0], past: (q) => ({ x: 540, y: 960, roll: 0, yaw: yf(q - .1) }) }); return g.svg; }, [0, 420, 1080, 1440]);
    row("peek 0 .. 1", (t, i) => G.girl("lie", { x: 540, y: 960, k: 470, t, peek: i / 9 }, { expr: { from: "hush", to: "wide", u: i / 9 }, look: [-.4, -.4] }).svg, [0, 420, 1080, 1440]);
    row("blanket off 0 .. 1 (1 s)", (t, i) => G.girl("sit", { x: 540, y: 960 - 30 * Math.sin(Math.PI * Math.min(1, i / 8)), k: 470, t, off: i / 11 }, { expr: { from: "uneasy", to: "shout", u: i / 6 } }).svg, [-160, 380, 1400, 1866]);
    row("hug -> mouth", (t, i) => G.girl("sit", { x: 540, y: 960, k: 470, t, arms: { from: "hug", to: "mouth", u: i / 8 } }, { expr: { from: "hope", to: "hush", u: i / 8 } }).svg, [0, 420, 1080, 1440]);
    row("climb back", (t, i) => G.girl("climb", { x: 540, y: 1150, k: 330, t, u: i / 11, armR: [640, 560] }).svg + `<path d="M-50 1500h420v500h-420zM700 1500h420v500h-420z" fill="${SY.M.vinyl}"/>`, [0, 520, 1080, 1440]);
    row("push, jaw 0 .. 1", (t, i) => { const w = 6 * Math.sin(t * 20), T = [[640, 905], [682, 925], [724, 930], [766, 918], [806, 890]].map(([a, b]) => [a, b + w]), d = doll({ pose: "jaw", k: 350, neck: [600, 890 + w * .6], hem: [835, 895 + w * .5], teeth: T, jaw: i / 10, t }), a = G.girl("push", { x: 330, y: 1060, k: 350, t, armL: d.at.handL, armR: d.at.handR }, { expr: "brave", look: [.6, -.4], talk: Math.abs(Math.sin(t * 9)) }); return a.back + a.front + d.svg + T.map((p) => `<path d="M${p[0] - 16} ${p[1] - 260}h32l-16 260z" fill="${SY.E.tooth}" stroke="${SY.E.ink}" stroke-width="6"/>`).join("") + d.over + a.hands; }, [20, 560, 1080, 1440]);
    row("tear 0 .. 1", (t, i) => G.girl("between", { x: 540, y: 960, k: 470, t }, { expr: { from: "uneasy", to: "tearful", u: i / 4 }, tear: i / 11, look: [.6, -.2] }).svg, [60, 560, 960, 1280]);
    row("run", (t, i) => G.girl("run", { x: 540, y: 500, k: 262, t, phase: i / 4, u: (i - 7) / 4 }, { expr: "hope", past: (q) => ({ x: 540 + q * 500, y: 500, roll: 0 }) }).svg, [60, 280, 960, 1280]);
    await sheet("say-girl-motion", 1800, y, s, 1200);
  },
};
export { SHEETS };
if (process.argv[1]?.endsWith("say-girl-proof.mjs")) for (const n of arg.length ? arg : ["heads"]) await SHEETS[n]();

// Proof sheets of Dad's face (agent A).   node tools/svg2d/lib/folklore/cast/wen-dad-head-proof.mjs <sheet> [outdir]     sheets: 1 | 2 | motion | quick | close | checks (numbers only)
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as WL from "../../legend-wen-look.mjs";
import { dadHead, windowEye, eyesInDark, blinkAt, DAD_EXPR } from "./wen-dad-head.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/wendigo/design/ref/";
const which = process.argv[2] ?? "quick", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/wendigo/sheets", { M, E } = WL;
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const neck = (h, k, g, roll = 0) => { const [x, y] = h.at.neckTop, [b, s] = M.dskin(g); return `<g transform="translate(${x} ${y}) rotate(${roll * .6})"><path d="M${-.15 * k},${-.08 * k} L${-.17 * k},${.5 * k} H${.17 * k} L${.15 * k},${-.08 * k}Z" fill="${s}" stroke="${E.ink}" stroke-width="${.025 * k}"/></g>`; };
const cell = (x, y, w, h, n, o, { hx = .5, hy = .47, mood = "candle", bg, nk = true } = {}) => { WL.mood(mood); const H = dadHead({ x: w * hx, y: h * hy, t: 1.2, ...o }); return `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}"><rect width="${w}" height="${h}" fill="${bg ?? M.log}"/>${H.back}${nk ? neck(H, o.k, o.g ?? 0, o.roll ?? 0) : ""}${H.front}${n ? lab(n, 8, 24) : ""}</svg>`; };
const ref = (f, x, y, w, h, vb) => `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><image href="file://${REF}${f}" width="619" height="1100"/></svg>`;
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${WL.defs()}<rect width="${W}" height="${H}" fill="#15123a"/>${body}</svg>`;
  const { chromium } = require("playwright"); mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/wd-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const S = {
  async quick() { let s = ref("dad-sheet.jpg", 0, 0, 1200, 560, "0 815 619 285"); const night = "#15164c", k = 415;
    [[262, 290, 0, "smile"], [588, 295, 2, "smile"], [985, 285, 3, "grief"]].forEach(([x, y, g, e]) => { WL.mood(g ? "moon" : "candle"); const h = dadHead({ x, y: y + 560, k: g === 3 ? 445 : k, g, yaw: 0, expr: e, look: g === 3 ? [-.05, .2] : [0, 0], t: 0, detail: .5 }); s += h.front; });
    await sheet(process.argv[4] ?? "q1", 1200, 1120, s); },
  async 1() {
    const k0 = 300; let s = ref("dad-sheet.jpg", 0, 0, 1200, 420, "95 822 430 0".replace("95", "0").replace("430 0", "619 217"));
    s = `<svg x="0" y="0" width="600" height="282" viewBox="0 812 619 290"><image href="file://${REF}dad-sheet.jpg" width="619" height="1100"/></svg><rect x="600" y="0" width="600" height="282" fill="#15164c"/>`;
    [[98, 145, 0, 208, "smile"], [294, 148, 2, 208, "smile"], [494, 143, 3, 224, "grief"]].forEach(([x, y, g, k, e]) => { WL.mood(g ? "morning" : "candle"); s += dadHead({ x: x + 600, y, k, g, yaw: 0, expr: e, t: 0, detail: .3 }).front; });
    [0, 1, 2, 3].forEach((g, i) => { s += cell(i * 300, 288, 300, 330, `g ${g}, yaw ${i % 2 ? -35 : 35}`, { k: 225, g, yaw: i % 2 ? -35 : 35, light: i % 2 ? -1 : 1, rim: .6 }, { mood: g === 3 ? "moon" : g ? "candle" : "morning" }); s += cell(i * 300, 620, 300, 320, `g ${g + .5 * (i < 3)}, front`, { k: 220, g: g + .5 * (i < 3), yaw: 0 }, { mood: g === 3 ? "moon" : "candle" }); });
    [["yaw 50", { yaw: 50, g: 1 }], ["yaw 65", { yaw: 65, g: 1 }], ["yaw 85", { yaw: 85, g: 2 }], ["yaw -95", { yaw: -95, g: 0 }], ["yaw 130", { yaw: 130, g: 2 }], ["180", { yaw: 180, g: 1 }]].forEach(([n, o], i) => { s += cell(i * 200, 945, 200, 235, n, { k: 150, ...o }); });
    [["pitch -20, g 3", { yaw: -30, pitch: -20, g: 3 }], ["pitch 30, g 1", { yaw: 30, pitch: 30, g: 1 }], ["roll 70, g 2", { yaw: 25, roll: 70, g: 2 }], ["key-I3", { yaw: -16, roll: -27, g: 2, look: [-.3, .4] }]].forEach(([n, o], i) => { s += cell(i * 300, 1185, 300, 320, n, { k: 215, ...o }, { mood: i ? "candle" : "moon" }); });
    await sheet("dad-heads-1", 1200, 1505, s);
  },
  async 2() {
    let s = ""; const use = [["smile", 1], ["humming", 1], ["waiting", 2], ["pleased", 1], ["tooThin", 1], ["mouthOpen", 3, { open: .5 }], ["turnAway", 3], ["human", 3, { warm: 1 }], ["childOpen", 3], ["dazed", 0], ["loving", 0], ["understands", 0], ["forcedSmile", 2], ["controlledFear", 0], ["grief", 0], ["smile", 1, { talk: 1 }], ["smile", 3, { blink: 1 }], ["smile", 1, { blink: .5, look: [0, 1] }]], w = 200;
    use.forEach(([e, g, o], i) => { s += cell((i % 6) * w, Math.floor(i / 6) * 215, w, 215, `${e} g${g}${o ? " " + Object.keys(o).join() : ""}`, { k: 152, g, yaw: i % 2 ? -28 : 28, light: i % 2 ? -1 : 1, expr: e, ...o }, { mood: g === 3 ? "moon" : g ? "candle" : "morning", hy: .53 }); });
    for (let i = 0; i < 6; i++) s += cell(i * w, 645, w, 215, `smileDies ${(i * .2).toFixed(1)}`, { k: 152, g: 0, yaw: 20, expr: { name: "smileDies", u: i * .2 }, look: [.3, .2], mark: [.35, .9] }, { mood: "morning", hy: .53 });
    [[0], [.25], [.6], [1], [1, 1]].forEach(([l, sm], i) => { WL.mood("stove"); s += windowEye({ x: i * 240 + 117, y: 985, w: 232, h: 240, lid: l, smile: sm ?? 0, look: [i === 4 ? -.4 : 0, .2], t: 0 }) + lab(`lid ${l}${sm ? " smile" : ""}`, i * 240 + 8, 890, 15); });
    s += ref("key-I6.jpg", 0, 1110, 400, 480, "185 0 230 276") + cell(400, 1110, 400, 480, "g 3, open .9, glow", { k: 320, g: 3, yaw: -33, roll: -17, pitch: 6, expr: "mouthOpen", open: .9, look: [-.5, .8], glow: .9, light: -1 }, { mood: "moon", bg: "#15164c" });
    WL.mood("stove"); s += `<rect x="800" y="1110" width="400" height="160" fill="#0c0818"/>` + eyesInDark({ x: 1000, y: 1190, w: 330, look: [.1, .2] }) + cell(800, 1275, 400, 315, "", { k: 760, g: 1, yaw: 24, expr: "loving", look: [.2, .3], detail: 1, y: 160 }, { hx: .45, nk: false });
    await sheet("dad-heads-2", 1200, 1590, s);
  },
  async motion() {
    let s = ""; const w = 150, rows = [["blink (g 1)", (u, t) => ({ g: 1, yaw: 25, blink: u < .4 ? u / .4 : u < .5 ? 1 : (1 - u) / .5 }), "candle"], ["talk (g 0)", (u) => ({ g: 0, yaw: 22, talk: [0, .7, .3, 1, .5, .15, .8, 0][Math.round(u * 7)] }), "morning"], ["turnAway (g 3)", (u) => { const e = u * u * (3 - 2 * u); return { g: 3, yaw: -20 + 75 * e, roll: 10 * e, pitch: 8 * e, expr: { from: "mouthOpen", to: "turnAway", u: Math.min(1, u * 1.5) }, look: [-.6 + 1.2 * Math.min(1, u * 2), .4] }; }, "moon"], ["smileDies (g 0)", (u) => ({ g: 0, yaw: 18, expr: { name: "smileDies", u }, look: [.4, 0], mark: [.4, .9] }), "morning"], ["yaw -16..16 (g 2)", (u) => ({ g: 2, yaw: -16 + 32 * u }), "candle"]];
    rows.forEach(([n, f, m], j) => { for (let i = 0; i < 8; i++) s += cell(i * w, j * 175, w, 175, i ? "" : n, { k: 118, t: i / 12, ...f(i / 7, i / 12) }, { mood: m, hy: .56 }); });
    await sheet("dad-heads-motion", 1200, 875, s);
  },
  async close() {
    const s = cell(0, 0, 900, 1100, "shot 2: k 700, g 1", { k: 700, g: 1, yaw: -24, roll: -10, look: [-.3, .4], rim: .8, light: -1 }, { hy: .5 }) + cell(900, 0, 900, 1100, "shot 25: k 1500, g 3, glow", { k: 1500, g: 3, yaw: -26, roll: -8, pitch: 6, look: [-.5, .7], glow: .7, open: .12, light: -1 }, { mood: "moon", hx: .62, hy: .4, nk: false });
    await sheet("dad-heads-close", 1800, 1100, s);
  },
  async checks() {   // numbers: the size of one head, no NaN, the head log, and the largest step of the marks between neighbours over yaw / g
    globalThis.__HEADLOG = []; let max = 0, bad = 0, jump = 0, where = ""; const K = 620;
    for (const g of [0, 1, 2, 3]) for (const e of [...Object.keys(DAD_EXPR), "smileDies"]) { WL.mood("candle"); const h = dadHead({ x: 540, y: 900, k: K, g, yaw: 30, expr: e, rim: 1, t: 1, glow: 1 }), z = h.front.length; if (/NaN|undefined|Infinity/.test(h.front)) bad++; if (z > max) max = z; }
    for (const g of [0, 3]) { let p = null; for (let y = -180; y <= 180; y += 2) for (const pt of [0]) { const h = dadHead({ x: 0, y: 0, k: 100, g, yaw: y, t: 1 }); if (/NaN|undefined/.test(h.front)) bad++; if (p && y > -176) for (const n of ["mouth", "chin", "crown", "neckTop"]) { const d = Math.hypot(h.at[n][0] - p[n][0], h.at[n][1] - p[n][1]); if (d > jump) { jump = d; where = `${n} yaw ${y}`; } } p = h.at; } }
    WL.mood("stove"); const we = windowEye({ x: 540, y: 900, w: 560, h: 620, lid: 1, t: 1 }), ed = eyesInDark({ x: 540, y: 500, w: 400 });
    console.log(`max head ${Math.round(max / 1024)} KB | bad ${bad} | largest step per 2 deg ${jump.toFixed(1)} % hh (${where}) | windowEye ${Math.round(we.length / 1024)} KB, eyesInDark ${Math.round(ed.length / 1024)} KB | logged ${globalThis.__HEADLOG.length}, last ${JSON.stringify(globalThis.__HEADLOG.at(-1)).slice(0, 160)}`);
  },
};
await S[which]();

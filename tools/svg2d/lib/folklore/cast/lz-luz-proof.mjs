// Proof sheets of Luz (B).   node tools/svg2d/lib/folklore/cast/lz-luz-proof.mjs <heads | bodies | motion | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as LZ from "../../legend-lz-look.mjs";
import * as LP from "../../legend-lz-plan.mjs";
import * as G from "./lz-luz.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/lechuza-redo/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/lechuza-redo/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = LZ.M.wall) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LZ.defs()}<rect width="${W}" height="${H}" fill="#1c1524"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/lz-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const neck = (h, k) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .12 * k},${y - .05 * k}L${x - .13 * k},${y + .5 * k}H${x + .13 * k}L${x + .12 * k},${y - .05 * k}Z" fill="${LZ.M.skin}" stroke="${LZ.E.ink}" stroke-width="${.02 * k}"/>`; };
const bust = (o) => { const h = G.luzHead({ t: 1, ...o }); return h.back + neck(h, o.k) + h.front; };
const SHEETS = {
  async heads() {
    LZ.mood("candle"); let s = "";
    s += cell(0, 0, 450, 500, img("crop-I1-people.jpg", 0, 0, 1000), "I1", [0, 30, 330, 367]) + cell(450, 0, 450, 500, bust({ x: 160, y: 187, k: 265, yaw: 150, plait: { mode: "down" }, rim: { side: 1, col: LZ.E.rim, a: .8 } }), "ours, yaw 150", [0, 30, 330, 367]);
    LZ.mood("cold"); LZ.mood("moon"); s += cell(900, 0, 450, 500, img("crop-I6-people.jpg", 0, 0, 697), "I6", [370, 50, 327, 363]) + cell(1350, 0, 450, 500, bust({ x: 542, y: 208, k: 296, yaw: -24, roll: 17, expr: "blessed", plait: { over: [622, 440] } }), "ours, blessed", [370, 50, 327, 363], LZ.M.owall);
    LZ.mood("candle"); const w = 257, hh = 330;
    [0, 15, 32, 45, 58, 72, 85, 100, 125, 150, 165, 180, -25, 25].forEach((y, i) => { s += cell((i % 7) * w, 510 + Math.floor(i / 7) * hh, w, hh, bust({ x: 125, y: 125, k: 190, yaw: y, plait: { over: y < 100 ? [125 + 66, 282] : undefined }, ...(i === 12 ? { pitch: 16, blink: 1 } : i === 13 ? { pitch: -18, talk: .5 } : {}) }), ["", "", "", "", "", "", "", "", "", "", "", "", "-25 p16 blink ", "25 p-18 talk "][i] + "yaw " + y); });
    const Ex = Object.keys(G.LUZ_EXPR), w2 = 300; Ex.forEach((e, i) => { s += cell((i % 6) * w2, 1180 + Math.floor(i / 6) * 330, w2, 330, bust({ x: 145, y: 140, k: 240, yaw: [16, -14, 24][i % 3], expr: e, tear: e === "blessed" ? .75 : e === "empty" ? .4 : 0, plait: { over: [145 + 84, 335] } }), e); });
    await sheet("luz-heads", 1800, 1180 + 330 * Math.ceil(Ex.length / 6), s, 1200);
  },
  async bodies() {
    // each pose in its own view (LP), beside its key where one exists
    LZ.mood("candle"); let s = "", n = 0; const W = 300, H = 533, V = LP.VIEWS, sc = 1080, put = (name, inner, vb = [0, 0, 1080, 1920], bg = LZ.M.wallD) => { s += cell((n % 7) * W, Math.floor(n / 7) * H, W, H, inner, name, vb, bg); n++; }, g = (p, view, st = {}, hd = {}) => { const h = LP.VIEWS[view].heads.luz; return G.luz(p, { x: h.x, y: h.y, k: h.k, t: 1, ...st }, hd).svg; };
    put("I1", img("key-I1.jpg", 0, 0, 1080)); put("candle (1)", g("candle", "WIN", { candle: [400, 1290], rim: { side: 1, col: LZ.E.rim, a: .8 } }, { expr: "curious" })); put("duck (3a) u 1", g("duck", "WIN", {}, { expr: "wary" })); put("turn (4a) u .3", g("turn", "CRADLE", { u: .3 }, { expr: "relief" })); put("turn u 1", g("turn", "CRADLE", {}, { expr: "relief", look: [0, .6] })); put("bust (4b)", g("bust", "LFACE", {}, { expr: "panic", look: [-.8, 0] })); put("bolt (5a)", g("bolt", "BOLT", {}, { expr: "wary" }));
    put("ear (5b)", g("ear", "EAR", {}, { expr: "listen", look: [-.8, 0] })); put("backPair (5c)", g("backPair", "DEEP")); LZ.mood("threat"); const bg = LZ.M.owallD; put("leap (7a)", g("leap", "JUMP", {}, { expr: "shout" }), undefined, bg); put("stand (7a)", g("stand", "JUMP", { y: 500 }, { expr: "wide" }), undefined, bg); put("bust arms open (7b)", g("bust", "SOCK", { arms: "open" }, { expr: "wide", look: [0, .8], pitch: 8 }), undefined, bg); put("backUp (8)", g("backUp", "ROOF", {}, { expr: "shout" }), undefined, bg); put("runCatch (10c) u .0", g("runCatch", "FLY3", { y: 1200, phase: .4 }), undefined, bg);
    put("runCatch u 1", g("runCatch", "FLY3", { u: 1 }), undefined, bg); put("kneel (10d)", g("kneel", "CATCH", {}, { expr: "empty" }), undefined, bg); put("I4", img("crop-I4-people.jpg", 0, 0, 1000), [600, 260, 400, 711]); put("backSmall (11, 12)", g("backSmall", "FRONT", { arms: "both", x: 800, y: 385 }), [600, 260, 400, 711], bg); put("lean (13)", g("lean", "LEFTW", {}, { expr: "listen", look: [.8, 0] }), undefined, bg); put("lean flip (14a)", g("lean", "RIGHTW", { flip: true }, { expr: "dread", look: [-.6, -.1] }), undefined, bg); put("armsIn (15a)", g("armsIn", "RIGHTW", {}, { expr: "brave" }), undefined, bg);
    LZ.mood("warm"); const wg = LZ.M.owall; put("out (15c) u .4", g("out", "WALL", { u: .4 }, { expr: "brave" }), undefined, wg); put("I6", img("key-I6.jpg", 0, 0, 1080)); put("sit hug (18b)", g("sit", "WALL", {}, { expr: "blessed" }), undefined, wg); put("sit sock (16)", g("sit", "WALL", { arms: "sock" }, { expr: "tender" }), undefined, wg); put("cheek (17)", g("cheek", "LCLOSE", {}, { expr: "blessed", tear: .7 }), undefined, wg); LZ.mood("home"); put("door (20)", g("door", "HOME", { laugh: 1 }, { expr: "laugh" }), undefined, LZ.M.wall); put("slit (21a)", g("slit", "SLIT", {}, { expr: "listen", look: [-.8, 0] }));
    LZ.mood("lane"); put("shoutOut (22a)", g("shoutOut", "OURS", {}, { expr: "scream" }), undefined, bg); LZ.mood("candle"); put("tiny (3c)", g("tiny", "TILES"), [200, 480, 400, 711]);
    await sheet("luz-bodies", 7 * W, Math.ceil(n / 7) * H, s, +(process.env.MAX ?? 1200));
  },
};
export { SHEETS, cell, img, sheet, lab, bust };
if (process.argv[1]?.endsWith("lz-luz-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();

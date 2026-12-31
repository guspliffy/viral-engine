// Proof sheets of the Tailypo's head, hands and busts (A1).   node tools/svg2d/lib/folklore/cast/tailypo-proof.mjs <kit | heads | busts | frame0 | under | motion | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TP from "../../legend-tp-look.mjs";
import * as PL from "../../legend-tp-plan.mjs";
import * as F from "./tailypo-fur.mjs";
import * as IT from "./tailypo.mjs";
import { tail } from "./tailypo-tail.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/tailypo/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/tailypo/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const NIGHT = "#262a4e";
const cell = (x, y, w, h, inner, name = "", vb = null, bg = NIGHT) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TP.defs()}<rect width="${W}" height="${H}" fill="#14121e"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/tp-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const SHEETS = {
  async kit() {
    TP.mood("fire"); let s = ""; const names = Object.keys(F.HANDS);
    names.forEach((p, i) => { const bar = p === "grip" ? 1 : 0, L = F.limb([20, 40], [[150, 60]], [.09, .075], { k: 330, rimW: 1 }), h = F.hand({ x: 150, y: 60, ang: 38, k: 330, pose: p, rimW: 1 }); s += cell((i % 4) * 400, Math.floor(i / 4) * 360, 400, 360, h.under + (bar ? `<path d="M${h.at.grip[0] + 140} ${h.at.grip[1] - 170}L${h.at.grip[0] - 140} ${h.at.grip[1] + 170}" stroke="#a8743e" stroke-width="42"/>` : "") + L.svg + h.over, p); });
    const L2 = F.limb([330, 190], [[60, 60], [150, 480]], [.13, .1, .075], { k: 330, rimW: 1 }), H2 = F.hand({ x: 150, y: 480, ang: 80, k: 330, pose: "hook", side: -1, rimW: 1 }); s += cell(0, 720, 500, 780, L2.svg + H2.svg, "limb, hook, side -1");
    const L3 = F.limb([20, 560], [[150, 90], [260, 520], [380, 130], [470, 600]], [.12, .1, .09, .08, .07], { k: 300, rimW: 1 }), H3 = F.hand({ x: 470, y: 600, ang: 90, k: 300, pose: "walk", rimW: 1 }); s += cell(500, 720, 600, 780, L3.svg + H3.svg, "4 elbows");
    const P = [[60, 330, .1], [140, 200, .12], [300, 130, .12], [430, 210, .1], [460, 380, .06, 0, -1], [330, 520, .07, 0, -1], [150, 540, .08, 0, -1], [70, 450, .06, 0, -1]], e = F.furEdge(P, { k: 330, n: 3 });
    s += cell(1100, 720, 500, 390, F.spine([[60, 330], [140, 200], [300, 130], [430, 210], [460, 380]], { k: 330, n: 8, side: -1 }) + F.form(e, { k: 330, rimW: 1, inner: F.ribs({ top: [[120, 260], [260, 170], [420, 260]], bot: [[130, 480], [280, 500], [430, 440]], n: 7, k: 330 }) }), "ribs, spine", [0, 0, 500, 600]);
    s += cell(1100, 1110, 500, 390, F.hand({ x: 100, y: 180, ang: 0, k: 460, pose: "flat", view: "palm", rimW: 1 }).svg, "palm");
    await sheet("it-kit", 1600, 1500, s, 1400);
  },
  async big() {   // the head's hard cases, large
    TP.mood("fire"); let s = ""; const L = [[{ yaw: 15, pitch: -3, roll: 7 }, "sheet"], [{ gape: 1, k: 250, y: 220 }, "gape 1"], [{ gape: 0.5, k: 290, yaw: 4, y: 250 }, "gape .5"], [{ smile: 1 }, "smile"], [{ talk: 0.8, yaw: -6, pitch: 14 }, "talk"], [{ yaw: -70 }, "-70"], [{ yaw: 180 }, "180"], [{ yaw: -62, pitch: 10, talk: 1 }, "-62"]];
    L.forEach(([o, n], i) => { s += cell((i % 4) * 450, Math.floor(i / 4) * 600, 450, 600, IT.itHead({ x: 225, y: 340, k: 330, ...o }).svg, n); }); await sheet("it-big", 1800, 1200, s, 1200);
  },
  async busts() {   // every pose in its view's own numbers, on the bare frame
    const Q = [["behind", {}, {}], ["arm", { view: "ADA" }], ["arm", { view: "ARM" }], ["two", {}, { look: [-0.3, 0.9], talk: 0.6 }], ["face", {}, { gape: 0.5 }], ["face", { view: "RIM" }, { look: [-1, 0] }], ["face", { view: "SMILE" }, { smile: 1 }], ["caught", {}, {}, "haft"], ["hangOver", {}, { sniff: 1 }], ["bend", {}, { talk: 0.6 }], ["bend", { view: "TAKE" }, {}], ["bend", { view: "SMELL" }, { sniff: 1 }], ["behindPa", {}], ["flank", {}], ["pointClaw", {}], ["fingers", {}], ["walkHand", {}], ["elbows", {}], ["lick", { u: 0.3 }, {}, "bowl"], ["crack", { u: 0 }], ["headTurn", { u: 1 }], ["under", {}, {}, "tail"]];
    const W = 270, H = 480; let s = "", big = [0, ""];
    for (const [i, [p, st, hd, prop]] of Q.entries()) { TP.mood(["arm", "two", "caught", "behind", "face"].includes(p) ? "fire" : "last"); const z = IT.it(p, st, hd), v = st.view ? PL.VIEWS[st.view] : null, kb = z.svg.length / 1024; if (kb > big[0]) big = [kb, p]; void v;
      const pr = prop === "haft" ? `<path d="M430 1010L800 720" stroke="#a8743e" stroke-width="44"/>` : prop === "tail" ? `<path d="M0 0H1080V1250L0 1040Z" fill="${TP.M.bed}"/>` + tail({ pts: PL.VIEWS.UNDER.tail, w: PL.VIEWS.UNDER.tailW }).svg : prop === "bowl" ? `<ellipse cx="540" cy="1130" rx="280" ry="90" fill="#693e2e"/>` : "";
      s += cell((i % 8) * W, Math.floor(i / 8) * H, W, H, z.back + pr + z.front + z.hands, `${p} ${st.view ?? ""} ${Math.round(kb)}K`, [0, 0, 1080, 1920], p === "under" ? TP.M.gap : p === "behind" || p === "caught" ? "#6a4030" : "#3a3048"); }
    console.log("largest", big[1], Math.round(big[0]) + " KB"); await sheet("it-busts", 8 * W, 3 * H, s, 1800);
  },
  async big2() {
    const Q = [["pointClaw", {}], ["fingers", {}], ["walkHand", {}], ["caught", {}, {}, 1], ["bend", { view: "TAKE" }, {}, 2], ["hangOver", {}, { sniff: 1 }], ["behindPa", {}], ["two", {}, { talk: 0.7, look: [-0.2, 0.9] }]]; let s = "";
    for (const [i, [p, st, hd, pr]] of Q.entries()) { TP.mood("fire"); const z = IT.it(p, st, hd); s += cell((i % 4) * 450, Math.floor(i / 4) * 800, 450, 800, (p === "walkHand" ? `<rect y="1160" width="1080" height="800" fill="${TP.M.table}"/>` : "") + z.back + (pr === 1 ? `<path d="M430 1010L800 720" stroke="#a8743e" stroke-width="44"/>` : pr === 2 ? `<path d="M200 1100L900 1300" stroke="#a8743e" stroke-width="40"/>` : "") + z.front + z.hands, p, [0, 0, 1080, 1920], "#54404a"); }
    await sheet("it-big2", 1800, 1600, s, 1300);
  },
  async motion() {   // 12 fps strips: the changes that must run clean
    const S = [["behind", 12, (i) => [{}, { look: [0, 0.9 * (1 - Math.min(1, Math.max(0, (i - 3) / 4)))] }], [330, 380, 560, 500]], ["headTurn", 12, (i) => [{ u: i / 11 }, {}], [80, 180, 920, 900]], ["elbows", 12, (i) => [{ u: (i + 1) / 12 }, {}], [80, 330, 960, 960]], ["fingers", 12, (i) => [{ u: Math.min(1, i / 7), lift: i > 7 ? 1 : 0, away: Math.max(0, (i - 9) / 2) }, {}], [80, 700, 960, 1000]], ["under", 12, (i) => [{ u: i / 11, open: Math.min(1, i / 2) }, {}], [150, 830, 880, 1000]], ["face", 12, (i) => [{ view: "SMILE" }, { smile: i / 11 }], [140, 460, 800, 900]], ["walkHand", 12, (i) => [{ phase: i / 6, x: 900 - i * 34, grab: i > 9 ? (i - 9) / 2 : 0 }, {}], [280, 480, 800, 760]], ["crack", 12, (i) => [{ u: i / 11, knock: i % 4 === 1 ? 1 : 0 }, {}], [260, 680, 600, 800]]];
    TP.mood("fire"); let s = ""; const w = 200, h = 210; S.forEach(([p, n, f, vb], r) => { for (let i = 0; i < n; i++) { const [st, hd] = f(i), z = IT.it(p, { t: i / 12, ...st }, hd); s += cell(i * w, r * h, w, h, z.back + z.front + z.hands, i ? "" : p, vb, p === "under" ? TP.M.gap : "#4a3a44"); } });
    await sheet("it-motion", 12 * w, S.length * h, s, 1800);
  },
  async frame0() {
    TP.mood("fire"); const z = IT.it("behind", {}, {}), b = PL.VIEWS.BED.headboard;
    const set = `<rect x="${PL.VIEWS.BED.door.x0}" y="264" width="286" height="548" fill="${TP.M.night2}"/>`, board = `<path d="M${b.x0} 1257V${b.yTop + 40}Q543 ${b.yTop - 30} ${b.x1} ${b.yTop + 40}V1257Z" fill="${TP.M.bed}" stroke="${TP.E.ink}" stroke-width="7"/><rect x="250" y="1005" width="590" height="310" rx="60" fill="${TP.M.pillow}"/><path d="M0 1330H1080V1920H0Z" fill="${TP.M.q4}"/><ellipse cx="550" cy="1086" rx="120" ry="140" fill="${TP.M.skin}"/>`;
    await sheet("it-frame0", 1440, 1280, cell(0, 0, 720, 1280, img("key-I1.jpg", 0, 0, 1080), "key I1", [0, 0, 1080, 1920]) + cell(720, 0, 720, 1280, set + z.back + board + z.front + z.hands, "ours", [0, 0, 1080, 1920], TP.M.wall), 1300);
  },
  async under() {
    TP.mood("gold"); const n = [0.2, 0.55, 1]; let s = cell(0, 0, 540, 960, img("key-I8.jpg", 0, 0, 1080), "key I8", [0, 0, 1080, 1920]);
    n.forEach((u, i) => { const z = IT.it("under", { u }); s += cell(540 * ((i + 1) % 2), 960 * Math.floor((i + 1) / 2), 540, 960, `<path d="M0 0H1080V${PL.VIEWS.UNDER.bedEdge.yR}L0 ${PL.VIEWS.UNDER.bedEdge.yL}Z" fill="${TP.M.bed}"/><path d="M0 500L1080 640V1130L0 920Z" fill="${TP.M.q2}"/>` + z.back + tail({ pts: PL.VIEWS.UNDER.tail, w: PL.VIEWS.UNDER.tailW }).svg + z.hands, "u " + u, [0, 0, 1080, 1920], TP.M.gap); });
    await sheet("it-under", 1080, 1920, s, 1500);
  },
  async heads() {
    TP.mood("fire"); let s = ""; const W = 1800, r = (o) => IT.itHead({ x: 150, y: 185, k: 200, ...o }).svg;
    s += cell(0, 0, 560, 620, img("creature-ref.jpg", 0, 0, 728), "ref", [270, 600, 480, 530]) + cell(560, 0, 560, 620, IT.itHead({ x: 480, y: 965, k: 320, yaw: 15, pitch: -3, roll: 7 }).svg, "ours", [270, 600, 480, 530]) + cell(1120, 0, 330, 400, img("key-I1.jpg", 0, 0, 756), "I1", [300, 215, 285, 346]) + cell(1450, 0, 330, 400, IT.itHead({ x: 426, y: 440, k: 238 }).svg, "ours", [300, 215, 285, 346]);
    [[1120, { gape: 1, y: 130, k: 120, x: 105 }, "gape"], [1340, { talk: 1, x: 105, y: 130, k: 130 }, "talk 1"], [1560, { smile: 1, x: 105, y: 130, k: 130 }, "smile"]].forEach(([x, o, n]) => { s += cell(x, 400, 220, 220, r(o), n); });
    const L = [-80, -60, -40, -20, 20, 40, 60, 80, 100, 120, 150, 180].map((y) => [{ yaw: y }, "yaw " + y]).concat([[{ pitch: -20 }, "pitch -20"], [{ pitch: 30 }, "pitch 30"], [{ yaw: -62, pitch: 10, talk: 0.6 }, "-62 p10 talk"], [{ yaw: -30, roll: 78, sniff: 1 }, "-30 roll 78 sniff"], [{ yaw: -70, gape: 1, k: 160, y: 150 }, "-70 gape"], [{ yaw: 30, gape: 0.5, k: 170, y: 165 }, "30 gape .5"], [{ yaw: 0, smile: 0.5, look: [0.9, 0.5] }, "smile .5 look"], [{ ears: -1, tongue: 0.8, talk: 1, yaw: 12, pitch: 20 }, "ears -1, tongue"], [{ ears: 1, look: [-1, 0] }, "ears 1"], [{ roll: 90 }, "roll 90"], [{ yaw: -110, pitch: 10 }, "-110"], [{ yaw: 8, dark: 1 }, "dark"]]);
    L.forEach(([o, n], i) => { s += cell((i % 6) * 300, 625 + Math.floor(i / 6) * 330, 300, 330, r(o), n); });
    await sheet("it-heads", W, 625 + 4 * 330, s, 1500);
  },
};
export { SHEETS, cell, img, sheet, lab };
if (process.argv[1]?.endsWith("tailypo-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();

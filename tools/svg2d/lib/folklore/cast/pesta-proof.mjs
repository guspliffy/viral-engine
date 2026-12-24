// Proof sheets of Pesta's head, hands, busts (A1).   node tools/svg2d/lib/folklore/cast/pesta-proof.mjs <heads | busts | motion | vs | hands | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as PE from "../../legend-pe-look.mjs";
import * as PL from "../../legend-pe-plan.mjs";
import * as H from "./pesta.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/pesta/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/pesta/sheets", V = PL.VIEWS, clamp01 = (v) => Math.min(1, Math.max(0, v));
const lab = (s, x, y, z = 17) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`, KB = {};
const cell = (x, y, w, h, inner, name = "", vb = null, bg = "#2b2430") => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 19) : "");
async function sheet(name, W, Hh, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">${PE.defs()}<rect width="${W}" height="${Hh}" fill="#15111c"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/pe-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: Hh } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, Hh, Math.round(svg.length / 1024) + " KB svg");
}
const head = (o) => { const h = H.herHead({ t: 1, hair: 0.75, ...o }); return h.svg + h.dust + h.pour; };
// a stand-in table and broom, only for the proof
const table = (y0, y1) => `<rect x="-20" y="${y0}" width="1120" height="${y1 - y0}" fill="${PE.M.table}"/><rect x="-20" y="${y0}" width="1120" height="14" fill="${PE.M.tableL}"/>`;
const broom = (a, b) => `<path d="M${a}L${b}" stroke="${PE.E.ink}" stroke-width="58"/><path d="M${a}L${b}" stroke="${PE.M.bark}" stroke-width="44"/>`;
const SHOW = {   // pose -> [view, state, head, under, over]
  faceIn: ["FACE_IN", { u: 1 }, {}, "", () => `<rect x="-20" y="-20" width="1120" height="350" fill="${PE.M.beamD}"/><rect x="-20" y="-20" width="150" height="1960" fill="${PE.M.wallD}"/><rect x="950" y="-20" width="150" height="1960" fill="${PE.M.wallD}"/>`],
  read: ["BOOK", {}, {}, "", () => table(850, 930)], finger: ["PAGE", { u: 0.5 }, {}, () => H.book({ ...V.PAGE.book }).svg], eyeRoll: ["EYE_ROLL", { away: 1 }, {}, "", () => table(1640, 1940)], air: ["AIR", {}, {}, () => table(1130, 1260)], bag: ["BAG", { open: 1 }, {}, "", ""], eye: ["EYE", {}, {}] };
const bust = (pose, st = {}, hd = {}, dusty = true) => { const [, s0, h0, u, ov] = SHOW[pose], r = H.her(pose, { t: 1, ...s0, ...st }, { ...h0, ...hd }), f = (q) => typeof q === "function" ? q() : q ?? ""; KB[pose] = Math.round((r.back.length + r.front.length + r.hands.length) / 1024) + (r.dust ? `+${Math.round(r.dust.length / 1024)}` : ""); if (pose === "read") return r.back + r.front + f(ov) + r.at.holdBook + r.at.fist.back + broom(...(st.b ?? [[590, 1660], [880, 330]])) + r.at.fist.front; return f(u) + r.back + r.front + r.hands + (dusty ? r.dust : "") + f(ov); };
const SHEETS = {
  async heads() {
    PE.resetIds(); PE.mood("hearth"); let s = "", w = 240, h = 300;
    [0, -14, -35, -60, -80, -120, 180, 14, 35, 60, 80, 120].forEach((y, i) => { s += cell((i % 6) * w, Math.floor(i / 6) * h, w, h, head({ x: 118, y: 130, k: 178, yaw: y }), "yaw " + y); });
    [["pitch -20", { pitch: -20 }], ["pitch 30", { pitch: 30 }], ["yaw -30 p 18 r 8", { yaw: -30, pitch: 18, roll: 8 }], ["roll -25", { roll: -25 }], ["light right", { light: { side: 1 } }], ["spots 1", { spots: 1 }]].forEach(([n, o], i) => { s += cell(i * w, 600, w, h, head({ x: 118, y: 130, k: 178, ...o }), n); });
    [["suck 0", { suck: 0 }], ["suck 1", { suck: 1 }], ["talk .5", { talk: 0.5 }], ["talk 1", { talk: 1, t: 1.1 }], ["lick .6", { lick: 0.6 }], ["lick 1", { lick: 1 }]].forEach(([n, o], i) => { s += cell(i * w, 900, w, h, head({ x: 118, y: 130, k: 200, ...o }), n); });
    [0, 0.25, 0.5, 0.75, 1].forEach((o, i) => { s += cell(i * 288, 1200, 288, 320, head({ x: 142, y: 140, k: 240, open: o, pourAmt: 0 }), "open " + o); });
    PE.mood("hearth"); await sheet("her-heads", 1440, 1520, s);
    s = head({ x: 540, y: 600, k: 860, eyeL: [-0.4, 0.3], eyeR: [0.6, -0.4] }); await sheet("her-head-large", 1080, 1250, s, 1000);
  },
  async busts() { PE.resetIds(); PE.mood("hearth"); let s = ""; Object.keys(SHOW).forEach((p, i) => { s += cell((i % 4) * 400, Math.floor(i / 4) * 711, 400, 711, bust(p), p, [0, 0, 1080, 1920]); }); s += cell(1200, 711, 400, 711, bust("bag", { open: 0.35 }), "bag .35", [0, 0, 1080, 1920]); await sheet("her-busts", 1600, 1422, s); console.log(JSON.stringify(KB)); },
  async hands() { PE.resetIds(); PE.mood("hearth"); let s = ""; ["open", "flat", "point", "pinch", "feel", "hook", "hold", "fist"].forEach((p, i) => { s += cell(i % 4 * 300, Math.floor(i / 4) * 330, 300, 330, H.herHand({ x: 150, y: 40, k: 340, pose: p, ang: 90 }).svg, p); }); [[90, 90], [128, 112], [180, 90], [40, 100]].forEach(([a, p], i) => { const g = H.herHand({ at: [150, 150], k: 340, pose: "grip", ang: a, pole: p }), c = Math.cos(p * Math.PI / 180) * 300, q = Math.sin(p * Math.PI / 180) * 300; s += cell(i * 300, 660, 300, 330, g.back + `<path d="M${150 - c} ${150 - q}L${150 + c} ${150 + q}" stroke="#17131d" stroke-width="40"/><path d="M${150 - c} ${150 - q}L${150 + c} ${150 + q}" stroke="#ece6d8" stroke-width="30"/>` + g.front, `grip ang ${a} pole ${p}`); }); [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((c, i) => { s += cell(i * 200, 990, 200, 260, H.herHand({ x: 100, y: 30, k: 270, pose: "open", close: c, ang: 90 }).svg, "close " + c); }); const bk = [{}, { turn: 0.35 }, { turn: 0.7 }, { shut: 0.4 }, { shut: 1 }]; bk.forEach((o, i) => { s += cell(i * 240, 1250, 240, 200, H.book({ x: 118, y: 120, w: 200, tilt: 0.5, ...o }).svg); }); s += cell(0, 1450, 240, 220, H.bookShut({ x: 110, y: 120, w: 110, ang: 8, belt: true }).svg) + cell(240, 1450, 960, 220, H.armHand([30, 60], [560, 130], { k: 300, pose: "feel" }).svg); await sheet("her-hands", 1200, 1670, s); },
  async motion() {   // 12 fps strips
    PE.resetIds(); PE.mood("hearth"); let s = ""; const N = 12, w = 150, rows = [
      ["the eyes roll apart, suck", 170, [90, 560, 900, 1020], (i) => bust("faceIn", { t: i / 12 * 2, u: 1 })], ["faceIn: under the beam and up", 240, [0, 200, 1080, 1720], (i) => bust("faceIn", { t: i / 12, u: i / 11 })], ["open 0 -> 1 in 0.75 s, pour", 200, [0, 200, 1080, 1440], (i) => bust("bag", { t: i / 12, open: clamp01((i - 1) / 9) })], ["close on air, open, close", 170, [0, 560, 1080, 1220], (i) => { const c = [0, 0, 0.4, 0.8, 1, 1, 0.7, 0.3, 0, 0.4, 0.85, 1][i]; return bust("air", { t: i / 12, close: c }); }], ["a page turns", 150, [-20, 900, 1120, 1120], (i) => H.book({ ...V.PAGE.book, turn: i / 11 }).svg], ["one eye leaves", 200, [40, 300, 1000, 1330], (i) => bust("eyeRoll", { t: i / 12, away: clamp01((i - 1) / 8) }, {}, false)], ["the book shuts", 150, [-20, 700, 1120, 1120], (i) => H.book({ ...V.PAGE.book, shut: i / 11 }).svg], ["eye comes down, rolls away", 240, [0, 0, 1080, 1700], (i) => bust("eye", { t: i / 12, down: clamp01(i / 6), roll: clamp01((i - 8) / 3) })]]; let y = 0;
    rows.forEach(([n, h, vb, f]) => { for (let i = 0; i < N; i++) s += cell(i * w, y, w, h, f(i), i ? "" : n, vb); y += h; }); await sheet("her-motion", N * w, y, s, 1300); },
  async vs() { PE.resetIds(); PE.mood("hearth"); const im = (y) => `<image href="file://${REF}pesta-face-v2.jpg" x="0" y="${-y}" width="756" height="1344"/>`, o = { x: 378, k: 580, t: 1, light: { dark: 0.35 }, hair: 0.6 }; await sheet("her-vs-sheet", 1512, 1320, cell(0, 0, 756, 662, im(0)) + cell(756, 0, 756, 662, head({ ...o, y: 312, eyeL: [-0.25, 0.05], eyeR: [0.2, 0], suck: 0.8 })) + cell(0, 660, 756, 662, im(681)) + cell(756, 660, 756, 662, head({ ...o, y: 312, open: 1, pourAmt: 0, eyeL: [-0.25, 0], eyeR: [-0.05, 0.1] })), 1200); },
};
export { SHEETS, cell, sheet, bust };
if (process.argv[1]?.endsWith("pesta-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();

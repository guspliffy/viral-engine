// Proof sheets of Adi (B2).   node tools/svg2d/lib/folklore/cast/ty-adi-proof.mjs <heads | bodies | pair | motion | zoom> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TY from "../../legend-toy-look.mjs";
import * as TP from "../../legend-toy-plan.mjs";
import { adiHead, ADI_EXPR } from "./ty-adi-head.mjs";
import { adi, adiAt } from "./ty-adi.mjs";
import { makeAdi, makeMama } from "../base/people/toyol.mjs";
import { MOVES } from "../base/moves.mjs";
import { camera, scene } from "../base/figure.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/toyol/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/toyol/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = "#3f6b6e") => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
export async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TY.defs()}<rect width="${W}" height="${H}" fill="#1c1a24"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/ty-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const neck = (h, k) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .11 * k},${y - .05 * k}L${x - .11 * k},${y + .5 * k}H${x + .11 * k}L${x + .11 * k},${y - .05 * k}Z" fill="${TY.M.skin}" stroke="${TY.E.ink}" stroke-width="${.02 * k}"/>`; };
const bust = (o) => { const h = adiHead({ t: 1, ...o }); return h.back + neck(h, o.k) + h.front; };
// 31 with stand-ins: bowl, cloth with a lifting corner, coin
const slipSet = (u) => { const a = adi("slip", { u }), [cx, cy] = a.at.corner, M = TY.M, k = `stroke="#0f0e14" stroke-width="7" stroke-linejoin="round"`, c = a.at.coin; return `<rect x="-99" y="400" width="1400" height="1700" fill="${M.wood}"/><ellipse cx="560" cy="1200" rx="310" ry="190" fill="${M.bowlW}" ${k}/><ellipse cx="560" cy="1170" rx="262" ry="140" fill="${M.bowlWD}" ${k}/>` + a.back + (c[2] ? `<ellipse cx="${c[0] - 6}" cy="${c[1] - 6}" rx="36" ry="34" fill="${M.silver}" ${k}/>` : "") + a.front + `<path d="M300 1060Q560 960 830 1060Q900 1200 830 1350Q640 1400 470 1370Q${(cx + 470) / 2 + 20} ${(cy + 1370) / 2} ${cx} ${cy}Q${cx - 30} ${(cy + 1060) / 2 + 30} 300 1060Z" fill="${M.cloth}" ${k}/>` + a.hands; };
const SHEETS = {
  async heads() {
    TY.mood("morning"); let s = ""; const N = { side: 1, col: TY.E.moonRim, a: .9 };
    s += cell(0, 0, 450, 500, img("crop-adi.jpg", 0, 0, 1260), "key", [0, 0, 320, 356]) + cell(450, 0, 450, 500, bust({ x: 158, y: 183, k: 290, yaw: 0, expr: "laugh" }), "ours, laugh", [0, 0, 320, 356]);
    s += cell(900, 0, 450, 500, img("crop-adi.jpg", 0, 0, 1260), "key", [930, 5, 316, 351]) + cell(1350, 0, 450, 500, bust({ x: 1088, y: 195, k: 290, yaw: 0, expr: "frightened" }), "ours, frightened", [930, 5, 316, 351]);
    const w = 257, hh = 330; TY.mood("lamp");
    [0, 15, 32, 45, 58, 72, 85, 100, 118, 135, 150, 180, -35, 25].forEach((y, i) => { s += cell((i % 7) * w, 510 + Math.floor(i / 7) * hh, w, hh, bust({ x: 125, y: 155, k: 205, yaw: y, ...(i === 12 ? { pitch: 18, blink: 1 } : i === 13 ? { pitch: -18, talk: .5 } : {}) }), ["", "", "", "", "", "", "", "", "", "", "", "", "p18 blink ", "p-18 talk "][i] + "yaw " + y, null, "#4a3b36"); });
    TY.mood("moon"); const Ex = Object.keys(ADI_EXPR), w2 = 300; Ex.forEach((e, i) => { s += cell((i % 6) * w2, 1180 + Math.floor(i / 6) * 330, w2, 330, bust({ x: 145, y: 165, k: 245, yaw: [14, -20, 28][i % 3], expr: e, rim: N, look: e === "lookAway" ? [-.9, .3] : e === "hiddenEyes" ? [.6, 0] : undefined }), e, null, "#2c4260"); });
    s += [["yaw 0 roll 82", { roll: 82, yaw: 20, expr: "asleep" }], ["roll -70", { roll: -70, yaw: -30, expr: "shutTight" }]].map(([n, o], i) => cell((4 + i) * w2, 1180 + 660, w2, 330, adiHead({ x: 148, y: 175, k: 215, lying: true, t: 1, ...o }).front, "lying " + n, null, "#a4bcdc")).join("");
    await sheet("adi-heads", 1800, 1180 + 330 * 3, s, +(process.env.MAX ?? 1200));
  },
  async bodies() {
    // each pose in its own view (TP numbers), a grey stand-in for what lies between
    const V = TP.VIEWS, W2 = 360, H2 = 520, N = { side: 1, col: TY.E.moonRim, a: .9 }, he = (v) => V[v].heads.adi; let s = "";
    const cover = (e) => `<path d="M${e.map((p) => p.slice(0, 2).map((q) => Math.round(q)).join(" ")).join("L")}L${e[e.length - 1][0] + 60} 2300L${e[0][0] - 60} 2300Z" fill="#6a5a72" stroke="#0f0e14" stroke-width="6"/>`;
    const jar = (j) => `<path d="M${j.x - j.w * .42} ${j.y + 10}H${j.x + j.w * .42}L${j.x + j.w * .5} ${j.y + j.h * .5}L${j.x + j.w * .3} ${j.y + j.h}H${j.x - j.w * .3}L${j.x - j.w * .5} ${j.y + j.h * .5}Z" fill="${TY.M.jar}" stroke="#0f0e14" stroke-width="6"/>`;
    const put = (i, name, box, mood, fn) => { TY.mood(mood); const r = fn(); s += cell((i % 5) * W2, Math.floor(i / 5) * H2, W2, H2, r, name, box, TY.M.wall); };
    const bx = (cx, cy, w) => [cx - w / 2, cy - w * .725, w, w * 1.45], J = { x: 540, y: 1318, w: 250, h: 298 };
    put(0, "inBed (BED)", bx(170, 1280, 520), "lamp", () => { const a = adi("inBed", { ...he("BED"), t: 1, rim: N }, { look: [.6, -.1] }); return a.back + a.front + cover(a.at.edge) + a.hands; });
    put(1, "turned (BED 34)", bx(190, 1280, 520), "lamp", () => { const a = adi("turned", { ...he("BED"), t: 1, rim: N }); return a.back + a.front + cover(a.at.edge) + a.hands; });
    put(2, "sideSleep (WALL)", bx(330, 1480, 520), "cold", () => { const a = adi("sideSleep", { ...he("WALL"), t: 1 }), e = a.at.edge; return a.back + a.front + `<path d="M${e.map((p) => p.map(Math.round).join(" ")).join("L")}L900 1560L900 1420Z" fill="#6a5a72" stroke="#0f0e14" stroke-width="5"/>` + a.hands; });
    put(3, "face (EYES)", bx(540, 1060, 1080), "moon", () => { const a = adi("face", { ...he("EYES"), t: 1, rim: N }); return a.back + a.front + cover(a.at.edge); });
    put(4, "reach (SIDE 20)", bx(260, 1420, 900), "moon", () => adi("reach", { k: 300, from: [-120, 1900], to: [250, 1420], aim: -50, t: 1 }).svg);
    put(5, "chest", bx(540, 850, 1000), "moon", () => adi("chest", { ...he("NECK"), t: 1, u: 0 }).svg);
    put(6, "chest tear 1", bx(540, 850, 1000), "moon", () => adi("chest", { ...he("NECK"), t: 1, u: 1, tear: 1 }).svg);
    put(7, "kneelPlay", bx(270, 1230, 760), "moon", () => adi("kneelPlay", { ...he("FLICK"), floor: 1500, t: 1, flick: .2, rim: N }).svg);
    put(8, "kneelPlay back 1", bx(270, 1230, 760), "sun", () => adi("kneelPlay", { ...he("FLICK"), floor: 1500, t: 1, back: 1, bag: .3 }).svg);
    put(9, "slip .4", bx(560, 1400, 1080), "moon", () => adi("slip", { u: .4 }).svg);
    [0, .5, 1].forEach((u, i) => put(10 + i, "jarThrow " + u, bx(420, 1290, 900), "sun", () => { const a = adi("jarThrow", { ...he("JARW"), t: 1, u, jar: J }); return a.back + jar(J) + a.front + a.hands; }));
    put(13, "crackEye", bx(400, 960, 1080), "rain", () => { const a = adi("crackEye", { ...he("CRACK"), t: 1 }); return a.back + a.front + `<path d="M330 0H420V2300H330Z" fill="#292c34"/>` + a.hands; });
    put(14, "slip .8", bx(560, 1400, 1080), "moon", () => adi("slip", { u: .8 }).svg);
    await sheet("adi-bodies", 1800, 1560, s, +(process.env.MAX ?? 1200));
  },
  async zoom() {
    let s = ""; const N = { side: 1, col: TY.E.moonRim, a: .9 };
    TY.mood("moon"); s += cell(0, 0, 640, 760, adi("face", { x: 540, y: 960, k: 620, t: 1, rim: N }, { expr: "calm" }).svg, "", [130, 560, 820, 980], "#a4bcdc"); TY.mood("rain"); s += cell(640, 0, 520, 760, adi("crackEye", { x: 130, y: 900, k: 560, t: 1 }).svg, "", [0, 480, 700, 1023], "#33373f"); TY.mood("lamp"); s += cell(1160, 0, 640, 760, adi("inBed", { x: 160, y: 1190, k: 185, t: 1, rim: N }, { look: [.6, -.1] }).svg, "", [20, 1040, 290, 344]);
    [32, 58, 72, 100, 135, 180].forEach((y, i) => { s += cell(i * 300, 760, 300, 340, bust({ x: 145, y: 165, k: 240, yaw: y }), "yaw " + y); });
    await sheet("adi-zoom", 1800, 1100, s);
  },
  async zoom2() {
    let s = ""; const N = { side: 1, col: TY.E.moonRim, a: .9 }, J = { x: 540, y: 1318, w: 250, h: 298 }, he = (v) => TP.VIEWS[v].heads.adi, C = (i, b, m, f) => { TY.mood(m); const v = f(); s += cell((i % 4) * 450, Math.floor(i / 4) * 560, 450, 560, v, "", b, TY.M.wall); };
    C(0, [240, 640, 600, 750], "moon", () => adi("chest", { ...he("NECK"), t: 1, u: .55, rim: N }).svg); C(1, [240, 640, 600, 750], "moon", () => adi("chest", { ...he("NECK"), t: 1, u: 1, tear: .1, rim: N }).svg); C(2, [240, 640, 600, 750], "moon", () => adi("chest", { ...he("NECK"), t: 1, u: 1, tear: .9, rim: N }).svg);
    C(3, [60, 880, 540, 675], "moon", () => adi("kneelPlay", { ...he("FLICK"), floor: 1500, t: 1, flick: .1, rim: N }).svg); C(4, [-40, 880, 540, 675], "sun", () => adi("kneelPlay", { ...he("FLICK"), floor: 1500, t: 1, back: 1, bag: .2 }).svg);
    C(5, [40, 1000, 640, 800], "sun", () => adi("jarThrow", { ...he("JARW"), t: 1, u: 1, jar: J }).svg); C(6, [130, 860, 860, 1070], "moon", () => slipSet(.34)); C(7, [130, 860, 860, 1070], "moon", () => slipSet(.82));
    await sheet("adi-zoom2", 1800, 1120, s);
  },
  async base() {
    TY.mood("soft"); const kid = makeAdi(), mom = makeMama(), w = 225, h = 400; let s = "", i = 0;
    const put = (name, mv, t, yaw, k = 66, y = 380, x = 0) => { const f = mv.at(t); s += cell((i % 8) * w, Math.floor(i / 8) * h, w, h, scene(f.people, f.solids, camera({ x: w / 2 + x, y, k, yaw, tilt: .08 })).svg, name, null, "#6a7a72"); i++; };
    const st = MOVES.stand({ a: kid }); for (const y of [0, 30, -45, 85, -120, 150, 180]) put("stand " + y, st, 1, y);
    put("eat (10)", MOVES.eat({ a: kid }), 2, 25, 84, 400); put("table (32)", MOVES.table({ a: kid }), 3, 25, 84, 400); const kn = MOVES.kneel({ a: kid }); put("kneel 30", kn, 2.5, 30); put("kneel 85", kn, 2.5, 85); put("pick up (16)", MOVES.pickUp({ a: kid }), 1.6, 40); put("sit floor", MOVES.sitFloor({ a: kid }), 2.5, 35);
    put("both hands (12)", MOVES.bothHands({ a: mom, b: kid }), 3.4, 80, 56); put("bench (12)", MOVES.bench({ a: mom, b: kid }), 3, 10, 56); put("carry (7)", MOVES.carry({ a: mom, b: kid }), 2.5, 20, 56); const hk = MOVES.hugKneel({ a: mom, b: kid }); for (const y of [90, 40, -60]) put("hugKneel " + y, hk, 3, y, 66);
    await sheet("adi-base", 8 * w, Math.ceil(i / 8) * h, s, +(process.env.MAX ?? 1200));
  },
};
export { SHEETS, cell, img, lab, bust };
if (process.argv[1]?.endsWith("ty-adi-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();

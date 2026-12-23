// Proof sheets of Ada and Pa (P).   node tools/svg2d/lib/folklore/cast/tp-people-proof.mjs <heads | poses | motion | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TP from "../../legend-tp-look.mjs";
import * as H from "./tp-heads.mjs";
import * as PP from "./tp-people.mjs";
import * as PL from "../../legend-tp-plan.mjs";
import * as PR from "../../legend-tp-props.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/tailypo/design/ref/", arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/tailypo/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = TP.M.wall) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, Hh, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">${TP.defs()}<rect width="${W}" height="${Hh}" fill="#1c1524"/>${body}</svg>`; mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/tp-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: Hh } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close(); execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, Hh, Math.round(svg.length / 1024) + " KB svg");
}
const img = (f, vb) => `<image href="file://${REF}${f}" x="0" y="0" width="756" height="1344"/>`, neck = (h, k, c) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .13 * k},${y - .1 * k}L${x - .15 * k},${y + .5 * k}H${x + .15 * k}L${x + .13 * k},${y - .1 * k}Z" fill="${c}" stroke="${TP.INK}" stroke-width="${.02 * k}"/>`; };
const bust = (who, o) => { const h = H[who + "Head"]({ t: 1, ...o }); return neck(h, o.k, who === "ada" ? TP.M.skinS : TP.M.pskinS) + h.back + h.front; };
// stand-ins for what other files draw: ITS arm, a quilt, a dog, a table
const line = (P, w, c, i = 9) => { const d = "M" + P.map((p) => p.map(Math.round).join(" ")).join("L"); return `<path d="${d}" stroke="${TP.INK}" stroke-width="${w + 2 * i}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; };
const quilt = (Q) => { const n = Q.length - 1, d = `M${Q.map((p) => p.join(" ")).join("L")}`; return `<path d="${d}L${Q[n][0] + 400} 2000L${Q[0][0] - 400} 2000Z" fill="${TP.M.q3}" stroke="${TP.INK}" stroke-width="8"/><path d="${d}" stroke="${TP.INK}" stroke-width="66" fill="none"/><path d="${d}" stroke="${TP.M.sheet}" stroke-width="50" fill="none"/>`; };
const box = (x0, y0, x1, y1, c) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${c}" stroke="${TP.INK}" stroke-width="8"/>`, dog = (x, y, r) => `<path d="M${x - r} ${y - r * 0.4}Q${x} ${y - r * 1.5} ${x + r} ${y - r * 0.4}L${x + r * 1.5} 2000H${x - r * 1.5}Z" fill="${TP.M.dogR}" stroke="${TP.INK}" stroke-width="8"/>`, fur = (P, w) => line(P, w, TP.M.furL);
const bowlIn = (r, b, mid = "", o = {}) => { const B = PR.bowl({ tilt: 0.3, ...b, ...o }); return r.back + B.back + mid + B.front + r.front + r.hands; };
const V = PL.VIEWS, WITH = {
  hugArm: (r) => r.back + quilt(r.at.quilt) + fur([[857, 686], [979, 986], [643, 1457]], 92) + r.hands, stroke: (r) => r.back + quilt(r.at.quilt) + fur([V.ADA.arm.from, [860, 1130], V.ADA.arm.to], 210) + r.hands,
  handAlone: (r) => fur([V.ARM.arm.from, V.ARM.arm.elbow, V.ARM.arm.to], 330) + r.hands, frozen: (r) => r.back + quilt(r.at.quilt) + r.hands, pinned: (r) => r.back + quilt(r.at.quilt) + r.hands, ow: (r) => r.back + quilt(r.at.quilt) + r.hands,
  quiltUp: (r) => r.back + quilt([[60, 1000], [240, 760], r.at.quilt[0], [500, 660], r.at.quilt[1], [760, 680], [1000, 700]]) + r.hands, behindPa: (r, st) => PP.pa("guard", { t: st.t }).all + r.all,
  tableSit: (r) => { const B = PR.bowl({ ...r.at.bowl, tilt: 0.3 }); return r.back + box(0, 1330, 1080, 2000, TP.M.table) + B.svg + r.hands; }, eat: (r) => { const s = r.at.spoon, B = PR.bowl({ ...r.at.bowl, tilt: 0.3, fill: 0.9, t: 1 }), S = PR.spoon({ x: s.grip[0], y: s.grip[1], l: s.l, rot: s.rot, by: "grip", fill: s.u > 0.1 ? 1 : 0 }); return r.back + box(0, 1560, 1080, 2000, TP.M.table) + B.back + S.svg + B.front + r.front + r.hands; },
  bowlUp: (r) => bowlIn(r, r.at.bowl), lapBowl: (r) => bowlIn({ ...r, back: PR.stool({ x: r.at.seat[0], y: r.at.seat[1], w: 330, h: 380 }).svg + r.back }, r.at.bowl), stoolSmall: (r) => bowlIn({ ...r, back: PR.stool({ x: r.at.seat[0], y: r.at.seat[1], w: 300, h: 330 }).svg + r.back }, r.at.bowl),
  wool: (r) => box(0, 1560, 1080, 2000, TP.M.q1) + r.all, teeth: (r) => r.back + line(r.at.hair, 5, TP.M.furD, 2) + r.hands, hugDog: (r) => r.back + dog(r.at.neck.x, r.at.neck.y, r.at.neck.r) + r.hands, slideOff: (r) => r.back + dog(660, 1400, 190) + r.hands,
  swing: (r) => r.back + PR.axe({ x: r.at.haft.mid[0], y: r.at.haft.mid[1], l: 620, rot: r.at.haft.rot, by: "gripB" }).svg + r.hands, armsOut: (r) => (r.at.haft ? r.back + PR.axe({ x: r.at.haft.mid[0], y: r.at.haft.mid[1], l: 660, rot: r.at.haft.rot, by: "gripB" }).svg + r.hands : r.all),
  sack: (r) => r.back + PR.sack({ x: r.at.sack.x, y: r.at.sack.y, w: 230, h: 300, t: 1, u: 1 }).svg + box(0, 1480, 1080, 2000, TP.M.table) + r.hands, shove: (r) => PR.trunk({ x: 330, y: 1300, w: 620, h: 380 }).svg + r.all, bedsideSmile: (r, st) => r.back + PP.ada("wool", st).all + r.hands, away: (r, st) => r.all + PP.ada("teeth", st).all,
  handCollar: (r) => dog(560, 1250, 170) + r.hands, pullDog: (r) => r.back + dog(560, 1480, 200) + r.hands, kneelDogs: (r) => r.back + dog(250, 1330, 130) + dog(840, 1330, 130) + r.hands, doorway: (r) => r.back + dog(r.at.hand[0] - 20, r.at.hand[1] + 150, 120) + r.hands, hangOn: (r) => r.back + fur([[180, 1130], [700, 700]], 300) + r.hands,
  pinch: (r) => fur(V.PINCH.path, 90) + r.hands, standWatch: (r, st) => r.all + WITH.eat(PP.ada("eat", { ...st, spoon: 0.9 }), st),
};
const EX = (who) => Object.keys(who === "ada" ? H.ADA_EXPR : H.PA_EXPR);
const SHEETS = {
  async heads() {   // the keys beside the heads at the same size, every view, every feeling at k 240
    TP.mood("gold"); const w = 264, hh = 300, n = 8; let s = "", i = 0; const put = (inner, name, vb) => { s += cell((i % n) * w, Math.floor(i / n) * hh, w, hh, inner, name, vb); i++; }, f = 1080 / 756;
    const key = (file, x, y, k) => `<g transform="translate(130,150) scale(${240 / k}) translate(${-x},${-y})"><g transform="scale(${f})">${img(file)}</g></g>`;
    put(key("key-I8.jpg", 430, 335, 270), "key I8"); put(bust("ada", { x: 130, y: 150, k: 240, yaw: 30, expr: "puzzled", look: [.3, .5], light: 1 }), "puzzled 30"); put(key("key-I1.jpg", 578, 1090, 279), "key I1"); put(bust("ada", { x: 130, y: 150, k: 240, yaw: 22, roll: 10, expr: "sleepSmile" }), "sleepSmile 22"); put(key("key-I9.jpg", 215, 1215, 215), "key I9"); put(bust("pa", { x: 130, y: 150, k: 240, yaw: 132 }), "pa 132"); put(bust("pa", { x: 130, y: 150, k: 240, yaw: 150 }), "pa 150"); put(bust("pa", { x: 130, y: 150, k: 240, yaw: -45 }), "pa -45");
    for (const q of ["ada", "pa"]) for (const y of [0, 30, 60, 85, 105, 130, 155, 180]) put(bust(q, { x: 130, y: 150, k: 240, yaw: y }), "yaw " + y);
    for (const q of ["ada", "pa"]) for (const e of EX(q)) put(bust(q, { x: 130, y: 150, k: 240, yaw: q === "ada" ? 12 : -12, expr: e, talk: e === "shout" ? .8 : 0 }), e);
    await sheet(process.env.NAME ?? "people-heads", n * w, Math.ceil(i / n) * hh, s, +(process.env.MAX ?? 1900)); },
  async views() { TP.mood("gold"); let s = ""; const Y = [0, 15, 30, 45, 60, 75, 85, 105, 130, 155, 180, -30], w = 300, hh = 330; ["ada", "pa"].forEach((q, r) => Y.forEach((y, i) => { s += cell((i % 6) * w, (r * 2 + Math.floor(i / 6)) * hh, w, hh, bust(q, { x: 148, y: 150, k: 235, yaw: y }), "yaw " + y); })); await sheet("tmp-views", 6 * w, 4 * hh, s, +(process.env.MAX ?? 1800)); },
  async quick() { const L = [...PP.ADA_POSES.map((p) => ["ada", p]), ...PP.PA_POSES.map((p) => ["pa", p]), ...PP.PAIR_POSES.map((p) => ["pair", p])], only = process.env.ONLY?.split(","), Q = only ? L.filter(([, p]) => only.includes(p)) : L, n = +(process.env.COLS ?? 9), w = +(process.env.W ?? 216), hh = Math.round(w * 16 / 9); let s = ""; TP.mood(process.env.MOOD ?? "fire"); Q.forEach(([who, p], i) => { const st = { t: 1.2, ...JSON.parse(process.env.ST ?? "{}") }, r = PP[who](p, st), pan = p === "stoolSmall" ? 2000 : 0; s += cell((i % n) * w, Math.floor(i / n) * hh, w, hh, `<g transform="translate(${-pan},0)">${process.env.BARE || !WITH[p] ? r.all : WITH[p](r, st)}</g>`, p + " " + Math.round(r.all.length / 1024), [0, 0, 1080, 1920], TP.M.wallD); }); await sheet(process.env.NAME ?? "tmp-quick", Math.min(n, Q.length) * w, Math.ceil(Q.length / n) * hh, s, +(process.env.MAX ?? 1944)); },
};
export { SHEETS, cell, sheet, lab, bust, img, neck };
if (process.argv[1]?.endsWith("tp-people-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();

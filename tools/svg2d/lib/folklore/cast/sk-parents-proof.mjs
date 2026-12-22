// P2 proof sheets: node sk-parents-proof.mjs <mom-heads | mom-bodies | dad | parents-motion | all> [--big]     -> /mnt/project-files/videos/folklore-legend/selkie/sheets/*.jpg
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import * as SK from "../../legend-sk-look.mjs";
import * as SP from "../../legend-sk-plan.mjs";
import * as MO from "./sk-mom.mjs";
const { momHead } = MO;
const REF = "/home/user/viral-engine/storyboards/series/legend/selkie/design/ref/", OUT = "/mnt/project-files/videos/folklore-legend/selkie/sheets/";
const key = (n) => "data:image/jpeg;base64," + readFileSync(`${REF}${n}.jpg`).toString("base64"), txt = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="Georgia" font-size="${z}" fill="#fff">${s}</text>`;
const BG = { lamp: "#4a3f63", hearth: "#4a3355", moon: "#2b3568", blue: "#2e3c72", bay: "#25275c", under: "#125068", water: "#1c5a6c" };
const sheet = (cols, w, h, L) => { let x = 0, y = 0, rowH = 0, s = ""; for (const [lab, f, bg = "lamp", cw = 1, ch = 1] of L) { if (x + cw > cols) { x = 0; y += rowH; rowH = 0; } SK.mood(bg === "water" ? "hearth" : bg); s += `<svg x="${x * w}" y="${y * h}" width="${cw * w - 4}" height="${ch * h - 4}" viewBox="0 0 ${cw * w - 4} ${ch * h - 4}"><rect width="100%" height="100%" fill="${BG[bg]}"/>${f(cw * w - 4, ch * h - 4)}${txt(lab, 6, 18, 15)}</svg>`; x += cw; rowH = Math.max(rowH, ch); } return [cols * w, (y + rowH) * h, s]; };
const mh = (o, bg) => (w, h) => { const H = momHead({ x: w / 2, y: h * .44, k: h * .52, t: 1.3, seed: 2, ...o }); return H.back + H.front; }, img = (n) => (w, h) => `<image href="${key(n)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
// one whole person: head, body, hands in the contract's order
export const mom = (pose, st, h = {}) => { const b = MO.momBody(pose, st), q = { t: st.t ?? 1.3, seed: 2, dry: st.dry, wet: st.wet, lt: st.lt, ...b.at.headAt, neckBase: b.at.neck, ...h }; if (pose === "shadow") return b.front; const HD = momHead(q); return HD.back + b.back + b.front + HD.front + b.hands; };
const view = (f, crop = [0, 0, 1080, 1920]) => (w, h) => `<svg width="${w}" height="${h}" viewBox="${crop.join(" ")}" preserveAspectRatio="xMidYMid slice">${f()}</svg>`, dot = (p, c = "#7fd") => `<circle cx="${p[0]}" cy="${p[1]}" r="26" fill="none" stroke="${c}" stroke-width="5"/>`, box = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, kid = (x, y, k) => `<ellipse cx="${x}" cy="${y}" rx="${k * .44}" ry="${k * .5}" fill="#c08a5c"/>`;
const V = (n) => { const m = SP.VIEWS[n].heads.mom; return { x: m.x, y: m.y, k: m.k, t: 1.3 }; };
const SHEETS = {
  "mom-bodies"() {
    const q = () => box(0, 1400, 1080, 520, "#7a3444"), Bed = SP.VIEWS.BED.heads;
    return sheet(5, 240, 427, [
      ["key I4", img("key-I4")], ["tubTop dry .35", view(() => mom("tubTop", { ...V("TUB"), dry: .35 }, { expr: "under", hair: "float" })), "water"], ["tubTop dry 1, rise 1", view(() => mom("tubTop", { ...V("TUB"), dry: 1, rise: 1, handR: [770, 730] }, { expr: "dying", smileU: 1, hair: "float" })), "water"],
      ["kneelBed", view(() => mom("kneelBed", V("MOM"), { expr: "asking" }))], ["behindBed", view(() => (() => { const b = MO.momBody("behindBed", V("BED")), hh = momHead({ ...b.at.headAt, t: 1.3, expr: "loving" }); return hh.back + b.back + b.front + hh.front + q() + kid(317, 1225, 300) + b.hands; })())],
      ["lift 1", view(() => { const b = MO.momBody("behindBed", { ...V("BED"), lift: 1 }), hh = momHead({ ...b.at.headAt, t: 1.3, expr: "taste" }); return hh.back + b.back + b.front + hh.front + q() + b.hands; })], ["bend 1", view(() => { const b = MO.momBody("behindBed", { ...V("BED"), bend: 1 }), hh = momHead({ ...b.at.headAt, t: 1.3, expr: "kiss" }); return hh.back + b.back + kid(317, 1225, 300) + b.front + hh.front + q() + b.hands; })], ["lie", view(() => { const b = MO.momBody("lie", V("LULL")), hh = momHead({ ...b.at.headAt, t: 1.3, expr: "hum", hair: "pillow" }); return hh.back + b.back + b.front + hh.front + box(0, 1470, 1080, 450, "#7a3444") + kid(775, 1270, 330) + b.hands; })],
      ["door", view(() => box(90, 520, 410, 1170, "#6a3e2c") + mom("door", V("DOORWIN"), { expr: "listen" }))], ["shadow", view(() => box(0, 0, 1080, 1920, "#7a3444") + mom("shadow", { x: 640, y: 760, k: 300, phase: .2, t: 1 }))],
      ["lean dry .45", view(() => { const b = MO.momBody("lean", { ...V("CHEEK"), dry: .45 }); const hh = momHead({ ...b.at.headAt, t: 1.3, expr: "loving", dry: .45 }); return hh.back + b.back + b.front + hh.front + kid(385, 1120, 470) + b.hands + dot(b.at.salt); }), "hearth"], ["under", view(() => kid(350, 1040, 370) + mom("under", V("UNDER"), { expr: "under", hair: "float" })), "water"], ["rim, stroke", view(() => kid(345, 930, 380) + mom("rim", { ...V("RIM"), handL: [360, 760] }, { expr: "puzzled", wet: 1 }) + box(0, 1270, 1080, 700, "#1c5a6c")), "hearth"], ["side, gape 1", view(() => mom("side", { ...V("ANSWER"), dry: .55 }, { expr: "cry", gape: 1, wet: 1 })), "hearth"], ["side, listen", view(() => mom("side", { ...V("ANSWER"), dry: .55 }, { expr: "listen", wet: .6 })), "hearth"]]);
  },
  "mom-heads"() {
    return sheet(8, 200, 230, [
      ["key I4", img("crop-I4-mom"), "lamp", 2, 2], ["under, float, dry .7", mh({ expr: "under", hair: "float", dry: .7, k: 215, y: 175 }), "water", 2, 2], ["key hood", img("crop-sheet-hood"), "lamp", 2, 2], ["radiant, hood, wet 1", mh({ expr: "radiant", hair: "hood", wet: 1, k: 290, y: 205 }), "blue", 2, 2],
      ["loving 0", mh({ yaw: 0 })], ["18", mh({ yaw: 18 })], ["35", mh({ yaw: 35 })], ["60", mh({ yaw: 60 })], ["-82", mh({ yaw: -82 })], ["-110", mh({ yaw: -110 })], ["150", mh({ yaw: 150 })], ["180", mh({ yaw: 180 })],
      ...["asking", "stroking", "taste", "searching", "smile", "kiss", "hum", "listen", "puzzled", "dying", "tender", "radiant"].map((e, i) => [e, mh({ expr: e, yaw: [-10, -18, -40, -30, 10, -60, 18, -45, -32, 0, -30, -20][i], dry: e === "dying" ? 1 : 0, talk: 0 })]),
      ["talk .4", mh({ expr: "asking", talk: .4, yaw: -10 })], ["talk 1", mh({ expr: "asking", talk: 1, yaw: -10 })], ["gape .5 -80", mh({ expr: "cry", gape: .5, yaw: -80, dry: .55, wet: 1, y: 85, k: 105 })], ["gape 1 -80", mh({ expr: "cry", gape: 1, yaw: -80, dry: .55, wet: 1, y: 85, k: 105 })],
      ...[0, .1, .45, .55, 1].map((d) => ["dry " + d, mh({ expr: "under", dry: d, yaw: -14, k: 190, y: 120 }), "hearth"]), ["dying, smileU 1", mh({ expr: "dying", smileU: 1, dry: 1, hair: "float", k: 170, y: 120 }), "water"], ["gape 1 front", mh({ expr: "cry", gape: 1, yaw: 20, y: 85, k: 105 })], ["pillow hum", mh({ expr: "hum", hair: "pillow", yaw: 18, roll: 8, k: 100, y: 120 })]]);
  },
};
export { SHEETS };
if (process.argv[1]?.endsWith("sk-parents-proof.mjs")) {
  const { chromium } = createRequire("/home/user/viral-engine/package.json")("playwright"), want = process.argv[2] === "all" ? Object.keys(SHEETS) : [process.argv[2]]; mkdirSync(OUT, { recursive: true }); const b = await chromium.launch();
  for (const n of want) { SK.resetIds(); const [w, h, s] = SHEETS[n](), z = Math.min(1, 1200 / Math.max(w, h)) * (process.argv.includes("--big") ? 1.6 : 1), p = await b.newPage({ viewport: { width: Math.round(w * z), height: Math.round(h * z) } }); await p.setContent(`<body style="margin:0;background:#222"><svg xmlns="http://www.w3.org/2000/svg" width="${w * z}" height="${h * z}" viewBox="0 0 ${w} ${h}">${SK.defs()}${s}</svg>`); const f = `${process.env.TMPOUT ?? OUT}${n}.jpg`; await p.screenshot({ path: f, type: "jpeg", quality: 88 }); console.log(f, Math.round(s.length / 1024), "KB svg", w, h); await p.close(); }
  await b.close();
}

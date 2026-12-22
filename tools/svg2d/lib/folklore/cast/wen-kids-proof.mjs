// C's proof sheets: node wen-kids-proof.mjs <sheet ...> [--out dir] [--tag n]   (heads | kids-1 | kids-2 | kids-3 | kids-motion | weight)
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as WL from "../../legend-wen-look.mjs";
import { josieHead, broHead, blinkAt, KID_EXPR } from "./wen-kids-heads.mjs";
import * as WX from "../../legend-wen-props.mjs";
import { kid, kidHand, josieBody, broBody, bedBlanket, HAND_POSES } from "./wen-kids.mjs";
const { M } = WL, REF = "/home/user/viral-engine/storyboards/series/legend/wendigo/design/ref/";
const key = (n) => "data:image/jpeg;base64," + readFileSync(`${REF}${n}.jpg`).toString("base64");
const cell = (x, y, w, h, inner, lab, bg) => `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}<text x="8" y="24" font-family="Georgia" font-size="21" fill="#fff">${lab}</text></svg>`;
const grid = (L, cols, w, h, bg = "#5a2f40", y0 = 0) => { let s = ""; L.forEach(([lab, inner], i) => { s += cell((i % cols) * w, y0 + Math.floor(i / cols) * h, w, h, inner, lab, bg); }); return [cols * w, y0 + Math.ceil(L.length / cols) * h, s]; };
const crop = (n, [x, y, w, h], X, Y, W, H) => `<svg x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice"><image href="${key(n)}" width="619" height="1100"/></svg>`;
const spoon = (b) => WX.spoon({ ...b.at.spoon }).svg, pot = (o = {}) => (b) => WX.pot({ ...b.at.pot, ...o }).svg;
const bg = (m) => ({ candle: "#5a2f40", dying: "#40263c", moon: "#2a2560", morning: "#8c5a58", stove: "#3a2030" })[m];
const clamp01 = (u) => Math.min(1, Math.max(0, u));
// ---- the limb gate's board: every pose with its whole move, 1.6 s each (node tools/svg2d/limbgate.mjs <this file> --lib wen-kids.mjs)
const G = [["josie", "sitTable"], ["josie", "bustFront", "u"], ["josie", "standPost"], ["josie", "armOut"], ["josie", "windowBust"], ["josie", "blanket"], ["josie", "stoveBust", "u"], ["josie", "stoveBust", "u", { act: "press" }], ["josie", "stoveBust", null, { act: "hugPot" }], ["josie", "backSmall"], ["josie", "held", "lid"], ["josie", "held", "pour", { lid: 1 }], ["josie", "hugged"], ["josie", "snowSit"],
  ["brother", "windowKneel"], ["brother", "windowBust"], ["brother", "tableBust", "u"], ["brother", "armOut"], ["brother", "blanket"], ["brother", "stove", "u"], ["brother", "onArm"], ["brother", "backSmall"], ["brother", "chestHeld"], ["brother", "doorTiny"], ["brother", "laughPot", "u"]];
export const TIMELINE = G.map((g, i) => ({ id: `S${String(i + 1).padStart(2, "0")}`, at: i * 1.6, end: (i + 1) * 1.6, name: g.slice(0, 2).join(" ") }));
export function draw(t) { const i = Math.min(G.length - 1, Math.floor(t / 1.6)), [who, pose, key, ex] = G[i], q = t - i * 1.6, k = pose === "doorTiny" ? 24 : 190; WL.resetIds(); WL.mood("candle"); return `<svg viewBox="0 0 1080 1920">${kid(who, pose, { x: 500, y: 1300, k, t: q, ...(ex ?? {}), ...(key ? { [key]: clamp01(q / 1.3) } : {}) }).svg}</svg>`; }
export const SHEETS = {
  "kids-1"() {   // 1080-wide key sizes, x .5: ours | key
    const s = 1080 / 619, W = 760, H = 1060; let o = ""; WL.mood("candle");
    const P = (x, y, w, h, vb, inner, c) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice"><rect x="-4000" y="-4000" width="9000" height="9000" fill="${c}"/>${inner}</svg>`;
    const k1 = 130 * s, a = kid("josie", "sitTable", { x: 123 * s, y: 665 * s, k: k1, t: .5 }, { expr: "uneasy", look: [.7, -.8], pitch: -18, droll: -9, t: .5 }, spoon), ty = a.b.at.table;
    const b1 = [0, 500, 240, 610].map((v) => v * s); o += P(0, 0, 420, 1060, b1, a.b.parts.under + `<rect x="0" y="${ty}" width="600" height="${125 * s / 1}" fill="${M.table}" opacity=".0"/>` + a.svg.replace(/$/, `<rect x="0" y="${ty}" width="600" height="${120 * s}" fill="${M.table}"/>`), "#6b3440") + crop("key-I1", [0, 500, 240, 610], 424, 0, 420, 1060);
    const k3 = 180 * s, j = kid("josie", "bustFront", { x: 408 * s, y: 698 * s, k: k3, t: .5, u: 1 }, { expr: { from: "hungry", to: "asleep", u: 1 }, droll: 6, yaw: -6, tear: .6, tearSide: "far" }, spoon), q = kid("brother", "tableBust", { x: 125 * s, y: 702 * s, k: 142 * s, t: .5, u: .2, near: {}, far: { grip: [232 * s, 740 * s] } }, { expr: "afraid", look: [.9, -.5], pitch: -6 });
    o += P(850, 0, 700, 525, [0, 475, 560, 420].map((v) => v * s), j.back + j.b.front + j.h.front + spoon(j.b) + q.back + q.b.front + q.h.front + j.b.hands + q.b.hands + `<rect x="0" y="${870 * s}" width="1080" height="400" fill="${M.table}"/>`, "#4a2838") + crop("key-I3", [0, 475, 560, 420], 850, 529, 700, 525);
    WL.mood("morning"); const k7 = 118 * s, sp = kid("josie", "standPost", { x: 473 * s, y: 898 * s, k: 118 * s, t: .5, tall: 1, sleeve: 1 }, { expr: "smallSmile" }), lp = kid("brother", "laughPot", { x: 88 * s, y: 798 * s, k: 107 * s, t: .5 }, { expr: "laughing" }, pot());
    o += P(1554, 0, 300, 1050, [370, 210, 200, 700].map((v) => v * s), sp.svg, "#8c5a58") + crop("key-I7", [370, 210, 200, 700], 1858, 0, 300, 1050) + P(2162, 0, 350, 1050, [0, 220, 200, 600].map((v) => v * s), lp.svg, "#8c5a58") + crop("key-I7", [0, 220, 200, 600], 2516, 0, 350, 1050);
    WL.mood("candle"); [0, 35, 85, 130, 180, -35].forEach((y, i) => { const hd = (F, x, k) => { const q = F({ x, y: 230, k, yaw: y, t: .4 }); return q.back + q.front; }; o += `<svg x="${i * 478}" y="1064" width="474" height="440"><rect width="474" height="440" fill="#5a2f40"/>${hd(josieHead, 120, 215)}${hd(broHead, 355, 205)}</svg>`; });
    return [2866, 1504, o];
  },
  "kids-2"() {
    WL.mood("candle"); const L = [], w = 330, h = 350, N = Object.keys(KID_EXPR), LK = { uneasy: [.6, -.7], idea: [.2, -.7], hungry: [0, .4], puzzled: [-.5, .1], listening: [-.7, 0], tearful: [.2, .4] };
    for (const [F, y] of [[josieHead, 30], [broHead, -28]]) for (const e of N) { const q = F({ x: 165, y: 175, k: 240, yaw: y, expr: e, look: LK[e] ?? [0, 0], talk: e === "brave" ? .5 : 0, tear: e === "brave" ? .7 : undefined, tearSide: "both", t: .4 }); L.push([e, q.back + q.front]); }
    let [W, H, s] = grid(L, 9, w, h); WL.mood("morning"); [0, .4, .8, 1].forEach((v, i) => { s += cell(i * 742, H, 742, 560, kid("josie", "standPost", { x: 370, y: 1260, k: 230, sleeve: v, t: .5, tall: v === 1 ? 1 : 0 }, { expr: "smallSmile" }).svg, `sleeve ${v}`, "#8c5a58"); }); return [W, H + 560, s];
  },
  "kids-motion"() {
    const N = 10, w = 300, h = 400; let s = ""; const row = (j, m, vb, f) => { WL.mood(m); for (let i = 0; i < N; i++) s += `<svg x="${i * w}" y="${j * h}" width="${w - 4}" height="${h - 4}" viewBox="${vb}"><rect x="-999" y="-999" width="4000" height="4000" fill="${bg(m)}"/>${f(i / (N - 1), i / 12)}</svg>`; };
    row(0, "candle", "0 0 600 800", (u, t) => kid("josie", "bustFront", { x: 310, y: 400, k: 260, u: clamp01(u * 1.15), t }, { expr: { from: "hungry", to: "asleep", u: Math.max(0, u * 3 - 2) }, look: [0, .5 - u * .5], pitch: 8 - 6 * u }, spoon).svg);
    row(1, "candle", "0 0 600 800", (u, t) => { const e = u * u * (3 - 2 * u); return kid("brother", "stove", { x: 300, y: 1350, k: 250, u: Math.max(0, u * 1.4 - .4), t }, { expr: "serious", yaw: -40 + 80 * e, look: [clamp01(u * 3) * .8 * (1 - u), 0], past: (q) => ({ x: 300, y: 0, roll: (q - .4) * -60 }) }).svg; });
    row(2, "moon", "0 0 600 800", (u, t) => { const st = { lid: clamp01(u * 2.4), pour: clamp01(u * 2 - 1), sway: Math.sin(t * 4) }; return kid("josie", "held", { x: 210, y: 470, k: 190, sleeve: .8, t, ...st }, { expr: "brave", look: [.5, 0] }, (b) => WX.pot({ ...b.at.pot, in: "fat", blanket: true }).svg + (b.at.lid ? WX.potLid({ ...b.at.lid }).svg : "")).svg; });
    row(3, "stove", "0 0 600 800", (u, t) => kid("josie", "stoveBust", { act: "drop", x: 230, y: 380, k: 240, sleeve: .4, u, t }, { expr: "serious", look: [.4, .6], pitch: 10 }, (b) => { const q = b.at.candle, g = b.at.letGo; return WX.candle({ ...q, y: q.y + g * g * 200, len: "stump", saucer: false }).svg; }).svg);
    return [N * w, 4 * h, s];
  },
  "kids-3"() {
    const L = [], w = 480, h = 640, add = (m, lab, f) => { WL.mood(m); L.push([lab, `<rect width="${w}" height="${h}" fill="${bg(m)}"/>` + f()]); }, J = (p, st, ho, pr) => () => kid("josie", p, { t: .5, ...st }, ho, pr).svg, B = (p, st, ho, pr) => () => kid("brother", p, { t: .5, ...st }, ho, pr).svg;
    add("candle", "armOut", J("armOut", { x: 190, y: 290, k: 200 }, { expr: "smallSmile", look: [.6, -.5] }));
    add("candle", "bro armOut", B("armOut", { x: 190, y: 290, k: 200, sleeve: 0 }, { expr: "uneasy", look: [.6, -.5] }));
    add("candle", "windowBust x2", () => J("windowBust", { x: 150, y: 330, k: 165 }, { expr: "afraid", dyaw: 14 })() + B("windowBust", { x: 345, y: 360, k: 155 }, { expr: "puzzled", dyaw: -12 })());
    add("moon", "blanket x2", () => { const a = kid("josie", "blanket", { x: 105, y: 360, k: 190, t: .5 }, { expr: "tender" }), c = kid("brother", "blanket", { x: 385, y: 375, k: 180, t: .5 }, { expr: "uneasy" }); return a.back + c.back + a.b.front + a.h.front + c.b.front + c.h.front + bedBlanket({ x0: -40, x1: 520, y: 440, bottom: 700, k: 190, t: .5 }) ; });
    add("dying", "stoveBust drop .5", J("stoveBust", { x: 190, y: 290, k: 200, sleeve: .4, u: .5 }, { expr: "serious", look: [.4, .6], pitch: 8 }, (b) => WX.candle({ ...b.at.candle, len: "stump", saucer: false }).svg));
    add("stove", "stoveBust hugPot + onArm", () => { const a = kid("josie", "stoveBust", { act: "hugPot", x: 170, y: 290, k: 180, sleeve: .4, t: .5 }, { expr: "listening", look: [-.6, 0] }, pot({ blanket: true, lid: 1 })), c = kid("brother", "onArm", { x: 400, y: 330, k: 170, t: .5, flip: true, near: { grip: [285, 440] }, far: { grip: [290, 390] } }, { expr: "afraid" }); return a.svg + c.svg; });
    add("stove", "press", J("stoveBust", { act: "press", x: 190, y: 290, k: 200, sleeve: .4, u: 1 }, { expr: "stubborn" }, (b) => WX.pot({ ...b.at.pot ?? {}, x: b.at.lid.x, y: b.at.lid.y + 17 * 200 / 24, k: 200 / 24, lid: 1 }).svg));
    add("stove", "backSmall", () => { const a = kid("josie", "backSmall", { x: 185, y: 610, k: 105, t: .5, sleeve: .4 }), c = kid("brother", "backSmall", { x: 295, y: 610, k: 100, t: .5 }); return a.back + c.back + a.b.front + c.b.front + a.h.front + c.h.front + a.b.hands + c.b.hands; });
    for (const [n, st] of [["held", {}], ["held lid 1", { lid: 1 }], ["held pour 1", { lid: 1, pour: 1 }]]) add("moon", n, J("held", { x: 190, y: 330, k: 125, sleeve: .8, ...st }, { expr: st.pour ? "brave" : "afraid", look: [.6, -.4], pitch: -8 }, (b) => WX.pot({ ...b.at.pot, lid: st.lid ? 0 : 1, in: "fat", blanket: true }).svg + (st.lid && b.at.lid ? WX.potLid({ ...b.at.lid }).svg : "")));
    add("morning", "hugged", J("hugged", { x: 190, y: 620, k: 110, sleeve: 1 }, { expr: "tearful" }));
    add("moon", "snowSit", J("snowSit", { x: 170, y: 560, k: 170, sleeve: .8 }, { expr: "shock", look: [.6, -.5] }, pot({ blanket: true })));
    add("candle", "windowKneel", B("windowKneel", { x: 210, y: 590, k: 150 }, { expr: "puzzled" }));
    add("stove", "stove fist", B("stove", { x: 240, y: 620, k: 118, u: 0 }, { expr: "serious" })); add("stove", "stove open", B("stove", { x: 240, y: 620, k: 118, u: 1 }, { expr: "serious" }));
    add("stove", "chestHeld", B("chestHeld", { x: 240, y: 620, k: 118 }, { expr: "afraid" })); add("moon", "doorTiny x1", B("doorTiny", { x: 240, y: 400, k: 24 }, { expr: "afraid" })); add("morning", "laughPot 1", B("laughPot", { x: 220, y: 620, k: 105, u: 1 }, { expr: "laughing" }, pot()));
    add("candle", "hands", () => HAND_POSES.map((p, i) => kidHand(p, { x: 40 + (i % 3) * 155, y: 110 + Math.floor(i / 3) * 145, k: 260, ang: 0 }).svg).join(""));
    return grid(L, 7, w, h);
  },
  weight() { for (const [i, g] of G.entries()) { const [who, pose, , ex] = g; WL.resetIds(); const q = kid(who, pose, { x: 500, y: 1300, k: 240, t: .5, ...(ex ?? {}) }), n = (v) => (v.length / 1024).toFixed(1); console.log(i + 1, who, pose, "all", n(q.svg), "KB, head", n(q.h.back + q.h.front), "miss", q.b.at.miss.near.toFixed(0), q.b.at.miss.far.toFixed(0), /NaN|undefined/.test(q.svg) ? "BAD" : ""); } },
  heads() {
    WL.mood("candle"); const L = [], w = 340, h = 400;
    for (const [n, F] of [["josie", josieHead], ["bro", broHead]]) for (const y of [0, 18, 35, 60, 85, 130, 180, -35]) { const q = F({ x: 170, y: 195, k: 240, yaw: y, t: .4 }); L.push([`${n} ${y}`, q.back + q.front]); }
    for (const [F, e, y, p, r, lk] of [[josieHead, "uneasy", 35, -18, -8, [.6, -.8]], [josieHead, "hungry", 0, 6, 8, [0, 0]], [josieHead, "smallSmile", 0, 0, 0, [0, 0]], [josieHead, "tearful", 35, 20, 0, [0, .5]], [broHead, "afraid", 35, -8, -8, [.9, -.4]], [broHead, "laughing", 20, -10, -8, [0, 0]], [broHead, "serious", 0, 0, 0, [0, 0]], [broHead, "shock", -35, 0, 0, [0, 0]]]) { const q = F({ x: 170, y: 195, k: 240, yaw: y, pitch: p, roll: r, look: lk, expr: e, t: .4 }); L.push([e, q.back + q.front]); }
    return grid(L, 8, w, h);
  },
};
export const page = (w, h, body, bg = "#2a1c38") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
export async function shoot(jobs) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  for (const [svg, w, h, file, sc = 1] of jobs) { const p = await b.newPage({ viewport: { width: Math.ceil(w * sc), height: Math.ceil(h * sc) } }); await p.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w * sc}px;height:${h * sc}px}</style>${svg}</body>`); await p.screenshot({ path: file, type: "jpeg", quality: 88 }); await p.close(); }
  await b.close();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), take = (f, d) => { const i = a.indexOf(f); return i >= 0 ? a.splice(i, 2)[1] : d; }, out = take("--out", "/mnt/project-files/videos/folklore-legend/wendigo/sheets"), tag = take("--tag", ""); mkdirSync(out, { recursive: true });
  const jobs = []; for (const n of a) { WL.resetIds(); const r = SHEETS[n](); if (!r) continue; const [w, h, s, bg] = r, svg = page(w, h, s, bg); jobs.push([svg, w, h, `${out}/${n}${tag}.jpg`, Math.min(1, 1200 / Math.max(w, h))]); console.log(n, w, h, Math.round(svg.length / 1024) + " KB"); }
  await shoot(jobs);
}

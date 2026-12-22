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
const bg = (m) => ({ candle: "#5a2f40", moon: "#2a2560", morning: "#8c5a58", stove: "#3a2030" })[m];
export const SHEETS = {
  "kids-1"() {   // 1080-wide key sizes, x .5: ours | key
    const s = 1080 / 619, W = 760, H = 1060; let o = ""; WL.mood("candle");
    const P = (x, y, w, h, vb, inner, c) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice"><rect x="-4000" y="-4000" width="9000" height="9000" fill="${c}"/>${inner}</svg>`;
    const k1 = 130 * s, a = kid("josie", "sitTable", { x: 123 * s, y: 665 * s, k: k1, t: .5 }, { expr: "uneasy", look: [.7, -.8], pitch: -18, droll: -9, t: .5 }, spoon), ty = a.b.at.table;
    const b1 = [0, 500, 240, 610].map((v) => v * s); o += P(0, 0, 420, 1060, b1, a.b.parts.under + `<rect x="0" y="${ty}" width="600" height="${125 * s / 1}" fill="${M.table}" opacity=".0"/>` + a.svg.replace(/$/, `<rect x="0" y="${ty}" width="600" height="${120 * s}" fill="${M.table}"/>`), "#6b3440") + crop("key-I1", [0, 500, 240, 610], 424, 0, 420, 1060);
    const k3 = 180 * s, j = kid("josie", "bustFront", { x: 408 * s, y: 698 * s, k: k3, t: .5, u: 1 }, { expr: { from: "hungry", to: "asleep", u: 1 }, droll: 6, yaw: -6, tear: .6, tearSide: "far" }, spoon), q = kid("brother", "tableBust", { x: 125 * s, y: 702 * s, k: 142 * s, t: .5, u: .2, near: {}, far: { grip: [232 * s, 740 * s] } }, { expr: "afraid", look: [.9, -.5], pitch: -6 });
    o += P(850, 0, 700, 1060, [0, 520 - 45, 560, 420].map((v) => v * s), j.back + j.b.front + j.h.front + spoon(j.b) + q.back + q.b.front + q.h.front + j.b.hands + q.b.hands, "#4a2838") + crop("key-I3", [0, 475, 560, 420], 1554, 0, 700, 1060);
    WL.mood("morning"); const k7 = 118 * s, sp = kid("josie", "standPost", { x: 473 * s, y: 898 * s, k: 118 * s, t: .5, tall: 1, sleeve: 1 }, { expr: "smallSmile" }), lp = kid("brother", "laughPot", { x: 88 * s, y: 798 * s, k: 107 * s, t: .5 }, { expr: "laughing" }, pot());
    o += P(0, 1064, 560, 1060, [365, 210, 200, 700].map((v) => v * s), sp.svg, "#8c5a58") + crop("key-I7", [365, 210, 200, 700], 564, 1064, 560, 1060) + P(1130, 1064, 560, 1060, [0, 220, 200, 600].map((v) => v * s), lp.svg, "#8c5a58") + crop("key-I7", [0, 220, 200, 600], 1694, 1064, 560, 1060);
    return [2254, 2124, o];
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
    for (const [n, st] of [["held", {}], ["held lid 1", { lid: 1 }], ["held pour 1", { lid: 1, pour: 1 }]]) add("moon", n, J("held", { x: 190, y: 330, k: 125, sleeve: .8, ...st }, { expr: st.pour ? "brave" : "afraid", look: [.6, -.4], pitch: -8 }, (b) => WX.pot({ ...b.at.pot, lid: st.lid ? 0 : 1, in: "fat", blanket: true }).svg + (st.lid ? WX.potLid({ ...b.at.lid }).svg : "")));
    add("morning", "hugged", J("hugged", { x: 190, y: 620, k: 110, sleeve: 1 }, { expr: "tearful" }));
    add("moon", "snowSit", J("snowSit", { x: 170, y: 560, k: 170, sleeve: .8 }, { expr: "shock", look: [.6, -.5] }, pot({ blanket: true })));
    add("candle", "windowKneel", B("windowKneel", { x: 210, y: 590, k: 150 }, { expr: "puzzled" }));
    add("stove", "stove fist", B("stove", { x: 240, y: 620, k: 118, u: 0 }, { expr: "serious" })); add("stove", "stove open", B("stove", { x: 240, y: 620, k: 118, u: 1 }, { expr: "serious" }));
    add("stove", "chestHeld", B("chestHeld", { x: 240, y: 620, k: 118 }, { expr: "afraid" })); add("moon", "doorTiny x1", B("doorTiny", { x: 240, y: 400, k: 24 }, { expr: "afraid" })); add("morning", "laughPot 1", B("laughPot", { x: 220, y: 620, k: 105, u: 1 }, { expr: "laughing" }, pot()));
    add("candle", "hands", () => HAND_POSES.map((p, i) => kidHand(p, { x: 40 + (i % 3) * 155, y: 110 + Math.floor(i / 3) * 145, k: 260, ang: 0 }).svg).join(""));
    return grid(L, 7, w, h);
  },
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

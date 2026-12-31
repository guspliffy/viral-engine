// K3 proof sheets: node dg-parents-proof.mjs <mama-poses | papa-poses | hands-letgo | hug | papa-mirror | parents-motion | all> [--out dir] [--only pose,pose] [--big]     (needs MOVES: the limb board dg-parents-board.mjs reads them)
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import * as LD from "../../legend-dg-look.mjs";
import * as B from "./dg-parents.mjs";
import { mamaHead, papaHead, girlHead } from "./dg-heads.mjs";
import { girlBody } from "./dg-girl.mjs";
const REF = "/home/user/viral-engine/storyboards/series/legend/doppelganger/design/ref/";
const box = (Q, f = "#4a3024", g = "#5a6ea8") => { const c = Q.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]), d = (z) => "M" + Q.map((p) => p.map((v, i) => (c[i] + (v - c[i]) * z).toFixed(1)).join(",")).join("L") + "Z"; return `<path d="${d(1)}" fill="${f}" stroke="#1c1424" stroke-width="6" stroke-linejoin="round"/><path d="${d(0.78)}" fill="${g}" stroke="#1c1424" stroke-width="4"/>`; };
export function person(who, pose, st, h = {}) {
  const b = (who === "mama" ? B.mamaBody : B.papaBody)(pose, st), H = (who === "mama" ? mamaHead : papaHead)({ expr: who === "mama" ? "loving" : "calm", t: st.t ?? 0, seed: 3, ...b.at.headAt, bodyYaw: b.at.headAt.yaw, ...h }), m = b.at.mirror && st.box !== 0 ? box(b.at.mirror.corners) : "";
  const beh = b.at.mirrorLayer === "behind"; return { b, svg: (beh ? m : "") + H.back + b.back + b.front + H.front + (beh ? "" : m) + b.handsUnder + b.hands };
}
const txt = (s, x, y, z = 20, c = "#fff") => `<text x="${x}" y="${y}" font-family="Georgia" font-size="${z}" fill="${c}">${s}</text>`;
const cell = (x, y, w, h, inner, lab, bg = "#a85c30", fl = 0.9) => `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}"><rect width="${w}" height="${h}" fill="${bg}"/><rect y="${h * fl}" width="${w}" height="${h}" fill="#4a3a70"/>${inner}${txt(lab, 8, 22, 18)}</svg>`;
const grid = (L, cols, w, h) => [cols * w, Math.ceil(L.length / cols) * h, L.map(([lab, s, bg], i) => cell((i % cols) * w, Math.floor(i / cols) * h, w, h, s, lab, bg)).join("")];
const key = (n) => "data:image/jpeg;base64," + readFileSync(`${REF}${n}.jpg`).toString("base64");
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
const ex = (from, to, u) => ({ from, to, u: Math.min(1, Math.max(0, u)) });
const SHEETS = {
  "mama-poses"() {
    const w = 300, h = 470, k = 68, L = [], a = (lab, pose, st = {}, hd = {}) => { if (!only || only.includes(pose)) L.push([lab, person("mama", pose, { x: 145, y: 440, k, t: 0.7, ...st }, hd).svg]); };
    a("stand", "stand"); a("no shawl", "stand", { shawl: "none" }); a("tableSmall", "tableSmall", { k: 95, y: 560, u: 0.1 }, { expr: "loving" }); a("pour", "pour", { k: 95, y: 560, u: 0.8 }); a("strokePast", "strokePast", { phase: 0.4, x: 120 }); a("tugged 0", "tugged", { u: 0 }); a("tugged 1", "tugged", { u: 1, x: 170 }, { expr: "peer" });
    a("glassFront 0", "glassFront", { k: 95, y: 590, u: 0 }, { expr: "peer" }); a("glassFront 1", "glassFront", { k: 95, y: 590, u: 1 }, { expr: "dread" }); a("guard", "guard", { step: 1, x: 170 }, { expr: "guard" }); a("leanIn 0.5", "leanIn", { u: 0.5 }, { expr: "testing" }); a("leanIn 1", "leanIn", { u: 1 }, { expr: "testing" }); a("skirt", "skirt", {}, { expr: "guard" });
    a("back", "back", { x: 170 }); a("frontHand", "frontHand", { x: 170 }, { expr: "guard" }); a("standBack no shawl", "standBack", { shawl: "none" }); a("letGo 0", "letGo", { pull: 0 }, { expr: "guard" }); a("letGo pull .4", "letGo", { pull: 0.4, open: 0.4 }, { expr: "torn" }); a("letGo pull 1", "letGo", { pull: 1, open: 1 }, { expr: "torn" }); a("offer", "offer", { u: 1 }); a("kneelHug", "kneelHug", { k: 90 }); a("kneelEmpty", "kneelEmpty", { k: 90 }, { expr: "relief" });
    return grid(L, only ? Math.min(4, L.length) : 8, w, h);
  },
  "papa-poses"() {
    const w = 330, h = 470, k = 68, L = [], a = (lab, pose, st = {}, hd = {}) => { if (!only || only.includes(pose)) L.push([lab, person("papa", pose, { x: 160, y: 440, k, t: 0.7, ...st }, hd).svg]); };
    a("stand", "stand"); a("tableSmall", "tableSmall", { k: 95, y: 580 }); a("cutBread", "cutBread", { k: 95, y: 580, u: 0.2 }); a("between 0", "between", { u: 0 }, { expr: "doubt" }); a("between 1", "between", { u: 1 }, { expr: "doubt" });
    for (const u of [0.28, 0.4, 0.6, 0.72, 0.82, 1]) a("tear " + u, "tear", { u }, { expr: "urgent" }); a("holdMirror", "holdMirror", {}, { expr: "stern" }); a("shout", "shout", {}, { expr: "shout" }); a("light match", "light", { u: 0 }); a("light candle", "light", { u: 1 }); a("lookIn", "lookIn", { laugh: 0.6 }, { expr: "reliefCry" }); a("hang", "hang", { u: 1 });
    return grid(L, only ? Math.min(4, L.length) : 6, w, h);
  },
  "hands-letgo"() {
    const V = [["hold", { squeeze: 0 }], ["squeeze", { squeeze: 1 }], ["6 f", { open: 0.23 }], ["12 f", { open: 0.46 }], ["18 f", { open: 0.7 }], ["26 f", { open: 1 }], ["gone", { open: 1, away: 0.75 }]], L = V.map(([l, o]) => [l, B.holdHands({ p: [250, 285], k: 360, t: 0.4, ...o }).svg, "#6c3a34"]);
    return grid(L, 4, 540, 540);
  },
  contacts() {   // Mama with K2's girl: which hand holds what
    const w = 500, h = 900, k = 150, L = [], girl = (pose, x, o = {}, hd = {}) => { const kg = k * 28.5 / 27.5, b = girlBody(pose, { x, y: 1010, k: kg, t: 0.6, ...o }), H = girlHead({ expr: "fear", t: 0.6, ...b.at.headAt, ...hd }); return { pre: H.back + b.back + b.front + H.front + (b.handsUnder ?? ""), hands: b.hands, all: H.back + b.back + b.front + H.front + (b.handsUnder ?? "") + b.hands, b }; };
    const M = (pose, st, hd) => { const b = B.mamaBody(pose, { x: 330, y: 1010, k, t: 0.6, ...st }), H = mamaHead({ expr: "guard", t: 0.6, seed: 3, ...b.at.headAt, ...hd }); return { b, pre: H.back + b.back + b.front + H.front, hands: b.handsUnder + b.hands }; };
    { const g = girl("stand", 195), m = M("frontHand", { point: [195 - 0.5 * k, 1010 - 3.5 * k] }); L.push(["frontHand", m.pre + g.all + m.hands]); } { const g = girl("back", 195), m = M("back", { point: [195 - 0.5 * k, 1010 - 3.5 * k] }); L.push(["back", g.all + m.pre + m.hands]); }
    { const g = girl("stand", 215), m = M("guard", { step: 1 }); L.push(["guard", g.all + m.pre + m.hands]); } { const m = M("letGo", { pull: 0.4 }), g = girl("handUp", 130, { u: 0 }); L.push(["letGo .4", m.pre + g.all + m.hands]); }
    return grid(L, 4, w, h);
  },
  hug() {
    const s = B.hug28({ x: 398, y: 1622, k: 192, t: 0.4 }), W = 700, H = 1000; console.log("hug28 KB", Math.round(s.svg.length / 1024));
    const e = person("mama", "kneelEmpty", { x: 350, y: 860, k: 190, t: 0.4 }, { expr: "relief" });
    return [W * 3, H, `<svg width="${W - 6}" height="${H}" viewBox="0 820 700 1000"><rect y="800" width="941" height="1100" fill="#a85c30"/><rect y="1470" width="941" height="400" fill="#4a3a70"/>${s.svg}</svg><svg x="${W}" width="${W - 6}" height="${H}" viewBox="40 850 600 857" preserveAspectRatio="none"><image href="${key("key-I7b.full")}" width="941" height="1672"/></svg><svg x="${2 * W}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#7c4430"/>${e.svg}</svg>`];
  },
  "papa-mirror"() {
    const Q = [[170, 480], [728, 480], [728, 1240], [170, 1240]], k = 212, p = person("papa", "holdMirror", { x: 450, y: 1330, k, t: 0.5, corners: Q, hands: 0.26 }, { expr: "urgent", yaw: 30 });
    return [1882, 1240, `<svg width="936" height="1240" viewBox="0 60 941 1240"><rect width="941" height="1672" fill="#a85c30"/>${p.svg}</svg><svg x="941" width="941" height="1240" viewBox="0 60 941 1240"><image href="${key("key-I4.full")}" width="941" height="1672"/></svg>`];
  },
  "parents-motion"() {
    const N = 10, cw = 190, ch = 270, rows = [], row = (lab, f) => rows.push(Array.from({ length: N }, (_, i) => [i ? "" : lab, f(i, i * 2.5 / 30, i / (N - 1))]));
    row("step back + guard", (i, t, u) => person("mama", "guard", { x: 110 - 0, y: 250, k: 38, t, step: u * 1.1, sway: 0.4 * Math.sin(u * 5) }, { expr: "guard" }).svg);
    row("lean in", (i, t, u) => person("mama", "leanIn", { x: 92, y: 250, k: 38, t, u: u * 1.1 }, { expr: "testing" }).svg); row("pull the shawl", (i, t, u) => person("mama", "letGo", { x: 80, y: 300, k: 50, t, pull: u, open: (u - 0.3) * 1.6, sway: Math.sin(u * 9) * 0.6 }, { expr: "torn" }).svg);
    row("fingers open", (i, t, u) => B.holdHands({ p: [95, 145], k: 170, t, open: u * 1.15, squeeze: u < 0.1 ? 1 : 0 }).svg); row("tear + swing", (i, t, u) => person("papa", "tear", { x: 95, y: 262, k: 38, t, u }, { expr: "urgent" }).svg); row("hug rock + turn", (i, t, u) => B.hug28({ x: 85, y: 255, k: 62, t: t * 3, turn: (u - 0.5) * 2, rise: u }).svg);
    return grid(rows.flat(), N, cw, ch);
  },
};
export const MOVES = [
  ["guard", 1.6, (t) => person("mama", "guard", { x: 560, y: 1700, k: 200, t, step: t / 0.5 }, { expr: "guard" }).svg], ["leanIn", 1.4, (t) => person("mama", "leanIn", { x: 540, y: 1700, k: 200, t, u: t / 0.9 }, { expr: "testing" }).svg], ["letGo", 2.4, (t) => person("mama", "letGo", { x: 540, y: 1700, k: 230, t, pull: t / 1.6, open: (t - 0.8) / 0.87 }, { expr: "torn" }).svg],
  ["tugged", 1.4, (t) => person("mama", "tugged", { x: 600, y: 1700, k: 200, t, u: t / 0.9 }).svg], ["glass", 1.6, (t) => person("mama", "glassFront", { x: 540, y: 1700, k: 230, t, u: (t - 0.4) / 0.8 }, { expr: ex("peer", "dread", t) }).svg], ["stroke", 1.6, (t) => person("mama", "strokePast", { x: 440 + t * 60, y: 1700, k: 200, t, phase: t / 0.7 }).svg],
  ["offer", 1.6, (t) => person("mama", "offer", { x: 540, y: 1700, k: 200, t, u: t / 0.7, step: t / 1.4 }).svg], ["skirt", 1, (t) => person("mama", "skirt", { x: 540, y: 1700, k: 200, t }).svg], ["back", 1, (t) => person("mama", "back", { x: 600, y: 1700, k: 200, t }).svg], ["frontHand", 1, (t) => person("mama", "frontHand", { x: 600, y: 1700, k: 200, t }).svg], ["table", 1.6, (t) => person("mama", "tableSmall", { x: 540, y: 1700, k: 200, t, u: 0.5 - 0.5 * Math.cos(t * 4) }).svg], ["pour", 1.4, (t) => person("mama", "pour", { x: 540, y: 1700, k: 200, t, u: t / 1.2 }).svg],
  ["hug", 2, (t) => B.hug28({ x: 460, y: 1600, k: 270, t, turn: (t - 1) / 0.8 }).svg], ["empty", 1.4, (t) => person("mama", "kneelEmpty", { x: 540, y: 1600, k: 250, t, sink: t / 1.4 }).svg], ["hands", 1.6, (t) => B.holdHands({ p: [540, 900], k: 700, t, open: (t - 0.3) / 0.87, away: (t - 1.2) / 0.4 }).svg],
  ["pTear", 1.4, (t) => person("papa", "tear", { x: 560, y: 1700, k: 180, t, u: t / 1.3 }, { expr: "urgent" }).svg], ["pHold", 1.2, (t) => person("papa", "holdMirror", { x: 540, y: 1700, k: 200, t, step: t / 0.6 }, { expr: "stern" }).svg], ["pBetween", 1.6, (t) => person("papa", "between", { x: 540, y: 1700, k: 200, t, u: 0.5 + 0.5 * Math.sin(t * 3) }, { expr: "doubt" }).svg], ["pShout", 1, (t) => person("papa", "shout", { x: 580, y: 1700, k: 200, t, u: t / 0.3 }, { expr: "shout" }).svg],
  ["pLight", 1.4, (t) => person("papa", "light", { x: 540, y: 1700, k: 200, t, u: t < 0.7 ? 0 : 1 }).svg], ["pLook", 1.4, (t) => person("papa", "lookIn", { x: 520, y: 1700, k: 200, t, laugh: 0.8 }, { expr: "reliefCry" }).svg], ["pTable", 1.4, (t) => person("papa", "tableSmall", { x: 540, y: 1700, k: 200, t, u: 0.5 - 0.5 * Math.cos(t * 4) }).svg], ["pBread", 1.4, (t) => person("papa", "cutBread", { x: 540, y: 1700, k: 200, t, u: t * 1.4 }).svg], ["pHang", 1, (t) => person("papa", "hang", { x: 540, y: 1700, k: 180, t, u: t }).svg],
];
const OUT = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : "/tmp/dg-k3";
if (process.argv[1]?.endsWith("dg-parents-proof.mjs")) {
  mkdirSync(OUT, { recursive: true }); const { chromium } = createRequire("/opt/node-tools/")("playwright"), list = process.argv[2] === "all" ? Object.keys(SHEETS) : process.argv.slice(2).filter((a) => SHEETS[a]), b = await chromium.launch(), max = process.argv.includes("--big") ? 1600 : 1200;
  for (const n of list) { LD.resetIds(); LD.mood(4); const [w, h, s] = SHEETS[n](), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>`, sc = Math.min(1.6, max / Math.max(w, h)), W = Math.round(w * sc), Hh = Math.round(h * sc), p = await b.newPage({ viewport: { width: W, height: Hh } });
    if (/NaN|undefined/.test(svg.replace(/data:[^"]*/g, ""))) console.log(n, "BAD NUMBERS", svg.match(/.{60}(NaN|undefined).{20}/)?.[0]);
    writeFileSync(`${OUT}/${n}.svg`, svg); await p.setContent(`<body style="margin:0;background:#333"><style>body>svg{width:${W}px;height:auto;display:block}</style>${svg}</body>`); await p.screenshot({ path: `${OUT}/${n}.jpg`, type: "jpeg", quality: 90 }); await p.close(); console.log(n, W, Hh, Math.round(svg.length / 1024) + " KB"); }
  await b.close();
}

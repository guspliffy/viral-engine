// Proof sheets of La Sayona (A1).   node tools/svg2d/lib/folklore/cast/sayona-proof.mjs <sheet> [outdir]     sheets: heads bodies glass motion keys extras big try1 try2; checks = numbers only
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as SY from "../../legend-say-look.mjs";
import * as SP from "../../legend-say-plan.mjs";
import * as S from "./sayona.mjs";
import { sayGlass, roundRect } from "./sayona-glass.mjs";
const { M, E } = SY, { sayHead } = S;
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/sayona/design/ref/";
const which = process.argv[2] ?? "heads", OUT = process.argv[3] || "/mnt/project-files/videos/folklore-legend/sayona/sheets";
const lab = (s, x, y, z = 16) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const bg = (w, h, c) => `<rect width="${w}" height="${h}" fill="${c ?? M.night}"/>`;
const cell = (x, y, w, h, n, inner, c) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="0 0 ${w - 4} ${h - 4}">${bg(w, h, c)}${inner}${n === "" ? "" : lab(n, 6, 18)}</svg>`;
const neck = (h, k, bone) => { const [x, y] = h.at.neckTop, c = bone ? M.bone : M.sskin; return `<path d="M${x - .12 * k},${y - .1 * k} L${x - .13 * k},${y + .2 * k} H${x + .13 * k} L${x + .12 * k},${y - .1 * k}Z" fill="${c}" stroke="${E.ink}" stroke-width="${.02 * k}"/><path d="M${x - .13 * k},${y + .16 * k} H${x + .13 * k} V${y + .4 * k} Q${x + .5 * k},${y + .5 * k} ${x + .55 * k},${y + 1.4 * k} H${x - .6 * k} Q${x - .5 * k},${y + .5 * k} ${x - .13 * k},${y + .4 * k}Z" fill="${M.dress}" stroke="${E.ink}" stroke-width="${.02 * k}"/>`; };
const one = (o) => { const h = sayHead({ t: 1.2, ...o }); return h.back + neck(h, o.k, (o.true ?? 0) > .6) + h.front; };
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SY.defs()}<rect width="${W}" height="${H}" fill="#2a2233"/>${body}</svg>`;
  if (/NaN|undefined/.test(svg)) console.log("!! NaN / undefined in the svg:", svg.match(/.{60}(NaN|undefined).{30}/)?.[0]);
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/sy-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
export { sheet, cell, lab, bg, one, img, neck };
// ---------- the gate board: every pose in motion.   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/sayona-proof.mjs   (headcheck.mjs the same)
const V = SP.VIEWS, PP = (pose, v, st, hd) => { const b = S.sayBody(pose, { x: v.x, y: v.y, k: v.k, ...st }), q = sayHead({ ...b.at.headAt, yaw: v.yaw, ...hd, t: st.t, hair: { ...b.at.headAt.hair, ...hd.hair }, veil: { ...b.at.headAt.veil, ...hd.veil } }); return q.back + b.back + b.front + q.front + b.hands; };
const HF = V.FRONT.heads.her;
const SHOTS = [
  ["S01", (t) => PP("sideL", V.BACK.heads.her, { flip: true, t }, { expr: "charmed" })],
  ["S05", (t) => PP("front", HF, { t, lean: .3 * t }, { expr: "sweet", talk: t % 1 })],
  ["S08", (t) => sayGlass("sideWindow", { rect: V.SIDE.glass, r: 90, teeth: 2, t, head: { x: 470, y: 850, k: 480, yaw: -60 + 30 * Math.min(2, t * 2) }, shh: Math.min(1, t * .7) }).svg],
  ["S18", (t) => PP("over", V.OVER.heads.her, { benchY: 1610, t }, { teeth: 4, hair: { side: -1 } })],
  ["S20", (t) => PP("front", HF, { t, armR: { pose: "touch", grip: [765, 1060], aim: -58, u: t * .9 }, lean: .6 }, { teeth: 4 })],
  ["S23", (t) => PP("front", HF, { flip: true, t, armL: { pose: "touch", grip: [70, 1010], aim: -130, u: t } }, { yaw: -34, expr: "sad", teeth: 2 })],
  ["S24", (t) => PP("front", HF, { t, armR: { pose: "point", grip: [625, 1190], aim: -58, u: t * .9 } }, { expr: "sweet" })],
  ["S26", (t) => PP("jaw", V.JAW.heads.her, { flip: true, benchY: 1370, t }, { teeth: 5, true: 1, jaw: Math.min(1, t), yaw: -36 })],
  ["S31", (t) => PP("table", V.KITCHEN.heads.her, { tableY: 1000, t }, { expr: "kitchen", shake: 0 })],
];
export const TIMELINE = SHOTS.map(([id], i) => ({ id, at: i * 2, end: i * 2 + 2, from: i * 2, to: i * 2 + 2 }));
export const DURATION = SHOTS.length * 2;
export function draw(t) { SY.resetIds(); SY.mood("amber"); const i = Math.min(SHOTS.length - 1, Math.floor(t / 2)); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${SHOTS[i][1](t - i * 2)}</svg>`; }
const SHEETS = {
  async try1() {
    SY.mood("amber"); let s = ""; const w = 300, h = 400, k = 190, o = { x: 150, y: 140, k };
    [[{ yaw: 0 }, "0"], [{ yaw: 32, expr: "amused" }, "32"], [{ yaw: 58 }, "58"], [{ yaw: 85, expr: "charmed" }, "85"], [{ yaw: 32, teeth: 3 }, "t3"], [{ yaw: 0, true: 1 }, "bone"], [{ yaw: 32, true: 1, teeth: 5 }, "bone 5"], [{ yaw: 0, true: 1, teeth: 5, jaw: .5 }, "jaw .5"], [{ yaw: 140 }, "140"], [{ yaw: 85, true: 1, teeth: 2 }, "85 bone"], [{ yaw: -40, true: 1, teeth: 5, jaw: .7, k: 120 }, "jaw -40"], [{ yaw: 0, true: .5 }, "true .5"]].forEach(([q, n], i) => { s += cell((i % 4) * w, Math.floor(i / 4) * h, w, h, n, one({ ...o, ...q })); });
    await sheet("try1", 1200, 1200, s);
  },
  // every body beside its key, same size (views of SP)
  async bodies() {
    let s = ""; const W = 470, H = 620, box = (i, vb, inner, n = "") => `<svg x="${(i % 4) * W}" y="${Math.floor(i / 4) * H}" width="${W - 4}" height="${H - 4}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${inner}</svg>` + lab(n, (i % 4) * W + 8, Math.floor(i / 4) * H + 22);
    const key = (f, z = 1.745) => img(f, 0, 0, 619 * z), night = (c) => `<rect width="1080" height="1920" fill="${c ?? M.night}"/>`, V = SP.VIEWS;
    const P = (pose, v, st, hd, mid = "", after = false) => { const b = S.sayBody(pose, { x: v.x, y: v.y, k: v.k, t: 1, ...st }), q = sayHead({ t: 1, ...b.at.headAt, yaw: v.yaw, ...hd, hair: { ...b.at.headAt.hair, ...hd.hair }, veil: { ...b.at.headAt.veil, ...hd.veil } }); return q.back + b.back + b.front + (after ? mid + b.hands + q.front : q.front + mid + b.hands); };
    const vin = (d) => `<path d="${d}" fill="${M.vinyl}" stroke="${E.ink}" stroke-width="8"/>`;
    SY.mood("amber"); box; const her = V.BACK.heads.her;
    s += box(0, "480 520 600 790", key("key-I1.jpg"), "I1") + box(1, "480 520 600 790", night() + P("sideL", her, { flip: true }, { expr: "charmed", look: [-1, .1] }, vin("M700,1300 Q860,1230 1090,1250 V1500 H700Z")), "sideL");
    SY.mood("threat"); const hf = V.FRONT.heads.her; s += box(2, "20 560 640 860", key("key-I4.jpg"), "I4") + box(3, "20 560 760 1000", night() + P("front", hf, {}, { expr: "amused", look: [.9, .1] }), "front, rest");
    s += box(4, "0 180 1080 1420", key("key-I5.jpg"), "I5") + box(5, "0 180 1080 1420", night() + P("over", V.OVER.heads.her, { benchY: 1610 }, { teeth: 4, roll: -6, look: [-.5, .5], hair: { side: -1 } }, vin("M-10,1600 Q540,1560 1090,1600 V1920 H-10Z"), true), "over");
    SY.mood("black"); s += box(6, "350 400 730 960", key("key-I7.jpg"), "I7") + box(7, "0 130 1080 1420", night() + P("jaw", V.JAW.heads.her, { flip: true, benchY: 1370 }, { teeth: 5, true: 1, jaw: .75, look: [-.5, .5] }, vin("M-10,1370 Q540,1340 1090,1370 V1920 H-10Z"), true), "jaw .75");
    SY.mood("kitchen"); s += box(8, "160 230 860 1130", key("key-I9.jpg"), "I9") + box(9, "160 230 860 1130", night(M.wall) + P("table", V.KITCHEN.heads.her, { tableY: 1000 }, { expr: "kitchen", hair: { side: -1 }, look: [-.2, .2] }, `<rect y="990" width="1080" height="930" fill="${M.check}"/>`, true), "table");
    SY.mood("relief"); s += box(10, "20 560 860 1130", night() + P("front", hf, { armR: { pose: "point", grip: [625, 1190], aim: -58 }, lean: .3 }, { expr: "sweet", look: [.9, .1] }), "point") + box(11, "-20 560 860 1130", night() + P("front", hf, { flip: true, armL: { pose: "touch", grip: [70, 1010], aim: -130 } }, { yaw: -34, expr: "sad", teeth: 2, look: [-.8, 0] }), "tap (flip)");
    SY.mood("black"); s += box(12, "0 700 1080 800", night() + S.sayBody("train", { x: 700, y: 1100, k: 110, t: 1 }).front, "train") + box(13, "20 560 860 1130", night() + P("front", hf, { armR: { pose: "touch", grip: [765, 1060], aim: -58 }, lean: .6 }, { expr: "hungry", teeth: 4, look: [1, .1] }), "chin lift");
    await sheet("sayona-bodies", W * 4, H * 4, s, +(process.argv[4] ?? 1500));
  },
  async big() {
    const V = SP.VIEWS, W = 1080, H = 1500; SY.mood("black"); const h = V.JAW.heads.her, b = S.sayBody("jaw", { ...h, flip: true, benchY: 1370, t: 2 }), q = sayHead({ t: 2, ...b.at.headAt, yaw: -36, roll: 4, teeth: 5, true: 1, jaw: +(process.argv[5] ?? .8), look: [-.5, .5] });
    let s = `<svg width="1080" height="1500">${bg(1080, 1500)}${q.back + b.back + b.front}<path d="M-10,1370 Q540,1340 1090,1370 V1920 H-10Z" fill="${M.vinyl}" stroke="${E.ink}" stroke-width="8"/>${b.hands + q.front}</svg>`;
    SY.mood("threat"); const f = V.FRONT.heads.her, b2 = S.sayBody("front", { ...f, t: 1, k: 520, x: 440, y: 520 }), q2 = sayHead({ t: 1, ...b2.at.headAt, yaw: 30, expr: "sweet", teeth: 0, look: [.6, 0] });
    s += `<svg x="1080" width="1080" height="1500">${bg(1080, 1500)}${q2.back + b2.back + b2.front + q2.front + b2.hands}</svg>`; await sheet("big", 2160, 1500, s, 1500); console.log("jaw", ((q.back + b.front + q.front + b.hands).length / 1024) | 0, "KB  front", ((q2.back + b2.front + q2.front + b2.hands).length / 1024) | 0, "KB");
  },
  async heads() {
    let s = "", y = 0; const w = 200, h = 270, W = 2000, row = (hh, L, k = 128, col) => { const ww = W / L.length; L.forEach(([n, o], i) => { s += cell(i * ww, y, ww, hh, n, one({ x: ww / 2 - 5, y: 105 * k / 128, k, t: 1 + i * .3, ...o }), col); }); y += hh; };
    SY.mood("amber"); row(h, [-85, -60, -32, -12, 0, 12, 32, 60, 85, 140].map((v) => [`yaw ${v}`, { yaw: v }]));
    row(h, [-85, -60, -32, -12, 0, 12, 32, 60, 85, 140].map((v) => [`bone ${v}`, { yaw: v, true: 1, teeth: 2 }]));
    row(330, Object.keys(S.SAY_EXPR).map((e) => [e, { yaw: e === "charmed" ? 85 : e === "kitchen" ? -8 : 30, expr: e }]), 165);
    s += `<svg x="0" y="${y}" width="${W}" height="400" viewBox="0 0 941 330">${img("crop-sheet-count.jpg", 0, 0, 941)}</svg>`; y += 400;
    row(390, [0, 1, 2, 3, 4, 5].map((v) => [`teeth ${v}`, { yaw: 32, teeth: v, expr: "calm" }]), 205);
    row(390, [0, 1, 2, 3, 4, 5].map((v) => [`teeth ${v}`, { yaw: 0, true: 1, teeth: v }]), 205);
    row(330, [["profile 5", { yaw: 85, true: 1, teeth: 5 }], ["profile 3", { yaw: 85, teeth: 3 }], ["60: 5", { yaw: 60, teeth: 5 }], ["32: 5 bone", { yaw: 32, true: 1, teeth: 5 }], ["2.4", { yaw: 0, true: 1, teeth: 2.4 }], ["talk .4", { yaw: 0, talk: .4 }], ["talk 1", { yaw: 30, talk: 1 }], ["talk .6, 4 teeth", { yaw: 0, talk: .6, teeth: 4 }]], 165);
    s += `<svg x="0" y="${y}" width="${W}" height="380" viewBox="0 0 1000 190"><image href="file://${REF}crop-sheet-bone.jpg" x="0" y="0" width="460"/></svg>`;
    [0, .3, .6, 1].forEach((v, i) => { s += cell(920 + i * 270, y, 270, 380, `true ${v}`, one({ x: 135, y: 140, k: 180, t: 1, yaw: 10, true: v })); }); y += 380;
    await sheet("sayona-heads", W, y, s, +(process.argv[4] ?? 1500));
  },
  async glass() {
    let s = ""; SY.mood("amber"); const mir = [[92, 250], [300, 226], [540, 218], [780, 226], [988, 250], [1016, 300], [1016, 460], [988, 520], [780, 544], [540, 552], [300, 544], [92, 520], [64, 460], [64, 300]], mirror = (o) => { const g = sayGlass("mirror", { outline: mir, t: 1, ...o }); return `<rect width="1080" height="700" fill="${M.roofD}"/><path d="${g.d}" fill="none" stroke="${E.ink}" stroke-width="62"/><path d="${g.d}" fill="none" stroke="${M.chrome}" stroke-width="44"/>` + g.svg + `<path d="${g.d}" fill="none" stroke="${E.ink}" stroke-width="8"/>`; };
    s += `<svg x="0" y="0" width="800" height="400" viewBox="0 0 941 470">${img("crop-I1-mirror.jpg", 0, 0, 941)}</svg><svg x="804" y="0" width="800" height="400" viewBox="0 120 1080 540">${mirror({ teeth: 0, expr: "charmed", look: [0, .1] })}</svg>`;
    [["1", { teeth: 1 }], ["3", { teeth: 3, look: [.8, .3] }], ["4", { teeth: 4 }]].forEach(([n, o], i) => { s += `<svg x="${i * 535}" y="404" width="531" height="266" viewBox="0 120 1080 540">${mirror(o)}</svg>` + lab("mirror, teeth " + n, i * 535 + 8, 424); });
    const G2 = SP.VIEWS.SIDE, w = 396, h = 640, cellG = (i, n, inner, vb = "0 100 940 1520") => { s += `<svg x="${(i % 4) * 402}" y="${674 + Math.floor(i / 4) * (h + 4)}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><rect width="1080" height="1920" fill="${M.dashD}"/>${inner}</svg>` + lab(n, (i % 4) * 402 + 8, 694 + Math.floor(i / 4) * (h + 4)); };
    const side = (o) => sayGlass("sideWindow", { rect: G2.glass, r: 90, teeth: 2, t: 2, head: { x: G2.skull.x, y: G2.skull.y, k: 480 }, ...o }).svg;
    cellG(0, "side window: turning", side({ head: { x: 470, y: 850, k: 480, yaw: 50 }, look: [.4, 0] })); cellG(1, "side window: shh", side({ shh: 1, head: { x: 470, y: 850, k: 480 } }));
    const her = SP.VIEWS.SIDE.heads.her; cellG(2, "SIDE view with her own head", side({ shh: .5, head: { x: 420, y: 850, k: 480, yaw: 15 } }) + (() => { const q = sayHead({ ...her, t: 1 }); return q.back + q.front; })(), "0 100 1080 1746");
    cellG(3, "rear window", (() => { const r = { x0: 215, x1: 865, y0: 700, y1: 1000 }; return `<rect width="1080" height="1920" fill="${M.vinylDD}"/>` + sayGlass("rearWindow", { rect: r, r: 70, teeth: 2, t: 1, head: { x: 640, y: 850, k: 190, yaw: 12 } }).svg; })(), "140 500 800 1290");
    SY.mood("threat"); const F = { x: 690, y: 820, k: 560 }, R = { x0: 0, y0: 0, x1: 1080, y1: 1400 }, night = () => `<rect width="1080" height="1920" fill="${M.night}"/><circle cx="800" cy="300" r="60" fill="${M.moonDisc}"/><path d="M0,1100 H1080 V1500 H0Z" fill="${M.grass}"/>`, fog = (o) => night() + sayGlass("fog", { rect: R, r: 20, head: { ...F, k: 480 }, t: 1, teeth: 3, ...o }).svg, wp = [[250, 1250], [420, 900], [700, 760], [1000, 780], [1120, 860]];
    cellG(4, "fog", fog({ jaw: .1 }), "0 0 1080 1500"); cellG(5, "fog, wiped .6", fog({ jaw: .16, wiped: { path: wp, w: 420, u: .6 } }), "0 0 1080 1500"); cellG(6, "fog, wiped 1", fog({ jaw: .16, wiped: { path: wp, w: 420, u: 1 }, after: 1 }), "0 0 1080 1500");
    SY.mood("kitchen"); const pot = Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7; return [540 + 470 * Math.cos(a), 960 + 455 * Math.sin(a)]; }); cellG(7, "pot", `<rect width="1080" height="1920" fill="${M.wall}"/>` + sayGlass("pot", { outline: pot, head: { x: 540, y: 900, k: 560 }, expr: "kitchen", t: 1 }).svg + `<path d="${sayGlass("pot", { outline: pot }).d}" fill="none" stroke="${E.ink}" stroke-width="10"/>`, "0 260 1080 1400");
    await sheet("sayona-glass", 1604, 674 + 2 * (h + 4), s, +(process.argv[4] ?? 1500));
    SY.mood("amber"); for (const [n, f] of [["mirror", () => sayGlass("mirror", { outline: mir, teeth: 5 })], ["side shh", () => ({ svg: side({ shh: 1 }) })], ["rear", () => sayGlass("rearWindow", { rect: { x0: 0, y0: 0, x1: 600, y1: 300 }, head: { k: 190 } })], ["fog", () => sayGlass("fog", { rect: R, teeth: 3, wiped: { path: wp, w: 400 } })], ["pot", () => sayGlass("pot", { outline: pot })]]) console.log(n, Math.round(f().svg.length / 1024), "KB");
  },
  async motion() {   // 12 fps strips
    let s = "", y = 0; const n = 14, w = 190, row = (lb, h, f, c) => { for (let i = 0; i < n; i++) s += cell(i * w, y, w, h, i ? "" : lb, f(i / 12, i), c); y += h; }, eio = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
    SY.mood("amber"); const Y = (t) => -82 + 112 * eio((t - .12) / .55), pst = (t) => ({ x: 95 + 14 * eio((t - .12) / .55), y: 90, roll: -5 * Math.sin(Math.PI * eio((t - .12) / .55)) });
    row("turn -82 to 30, eyes first, veil last (hair.side fixed)", 270, (t) => one({ ...pst(t), k: 118, yaw: Y(t), t: t + 2, past: (q) => pst(q - 2), hair: { side: 1 }, veil: {}, look: [Math.min(1, -1 + 2.2 * eio(t / .2)) * (1 - .7 * eio((t - .5) / .3)), 0], expr: { from: "charmed", to: "sweet", u: t * 1.4 } }));
    row("lie: teeth 1 to 2, 7 f trembling + 9 f", 200, (t, i) => S.sayTooth({ x: 95, y: 90, k: 230, from: 1, to: 2, u: i / 8, t }).svg);
    row("truth: 4 to 3, sticks half way", 200, (t, i) => S.sayTooth({ x: 95, y: 90, k: 230, from: 4, to: 3, u: i / 9, t }).svg);
    SY.mood("black"); row("jaw 0 to 1", 330, (t, i) => { const j = eio(i / 9), b = S.sayBody("jaw", { flip: true, x: 80, y: 80, k: 105, t, benchY: 290 }), q = sayHead({ ...b.at.headAt, yaw: -36, teeth: 5, true: 1, jaw: j, t, look: [-.4, .5] }); return q.back + b.back + b.front + b.hands + q.front; });
    SY.mood("threat"); const g = { x0: 6, y0: 6, x1: 180, y1: 290 }; row("side window: she turns by herself, shh", 300, (t, i) => sayGlass("sideWindow", { rect: g, r: 20, t, teeth: 2, head: { x: 92, y: 105, k: 105, yaw: -75 * (1 - eio(i / 5)) }, look: [0, 0], shh: Math.max(0, (i - 5) / 7) }).svg);
    row("fog: the sleeve takes her away", 260, (t, i) => bg(200, 300) + sayGlass("fog", { rect: { x0: 0, y0: 0, x1: 190, y1: 260 }, r: 4, t, teeth: 3, jaw: .12, head: { x: 110, y: 110, k: 120 }, wiped: { path: [[10, 240], [50, 150], [110, 105], [200, 110]], w: 95, u: (i - 2) / 9 }, after: Math.max(0, (i - 10) / 4) }).svg);
    SY.mood("amber"); row("true 0 to 1", 240, (t, i) => one({ x: 95, y: 90, k: 120, yaw: 20, t, true: i / 13, teeth: 0 }));
    row("talk, blink, breath", 240, (t, i) => one({ x: 95, y: 90, k: 120, yaw: 28, t, expr: "sweet", talk: [0, .5, .9, .4, .1, .7, 1, .3, 0, .6, .2, 0, 0, 0][i], blink: [0, 0, 0, 0, 0, 0, 0, 0, .5, 1, .8, .2, 0, 0][i] }));
    SY.mood("black"); row("shot 9: the dress in the wind", 150, (t) => S.sayBody("train", { x: 175, y: 45, k: 32, t }).front);
    await sheet("sayona-motion", n * w, y, s, +(process.argv[4] ?? 1700));
  },
  // numbers only: weights, what jumps between two small steps, same input = same svg
  async checks() {
    SY.mood("amber"); const o = { x: 500, y: 700, k: 300, t: 1.2, shake: 0 }, kb = (s) => (s.length / 1024).toFixed(0) + " KB";
    for (const [n, q] of [["lovely 30", { yaw: 30 }], ["lovely 0", { yaw: 0 }], ["bone 0, 5 teeth", { yaw: 0, true: 1, teeth: 5 }], ["jaw 1", { yaw: -36, true: 1, teeth: 5, jaw: 1 }], ["true .5", { yaw: 20, true: .5 }], ["back 140", { yaw: 140 }]]) { const h = sayHead({ ...o, ...q }), b = S.sayBody(q.jaw ? "jaw" : "front", { ...o }); console.log(n.padEnd(18), "head", kb(h.back + h.front), " with body", kb(h.back + h.front + b.front + b.hands)); }
    const paths = (g) => [...g.matchAll(/ d="([^"]*)"/g)].map((m) => { const d = m[1]; let x = 0, y = 0; const pts = []; for (const c of d.matchAll(/([MCcLlaHhVvZz])([^MCcLlaHhVvZz]*)/g)) { const v = (c[2].match(/-?\d*\.?\d+/g) ?? []).map(Number); if (c[1] === "M") { [x, y] = v; pts.push([x, y]); } else if (c[1] === "c") for (let i = 0; i + 5 < v.length; i += 6) { x += v[i + 4]; y += v[i + 5]; pts.push([x, y]); } } return pts; });
    const jump = (A, B) => { const a = paths(A), b = paths(B); if (a.length !== b.length) return [-1, `${a.length}->${b.length}`]; let m = 0, at = ""; a.forEach((p, i) => { if (p.length === b[i].length) p.forEach((v, j) => { const d = Math.hypot(v[0] - b[i][j][0], v[1] - b[i][j][1]); if (d > m) { m = d; at = `path ${i} pt ${j} (${v.map(Math.round)})`; } }); }); return [m, at]; };
    for (const [n, f, a, b, st] of [["yaw", (v) => ({ yaw: v, hair: { side: 1 } }), -98, 98, 2], ["yaw bone", (v) => ({ yaw: v, true: 1, teeth: 2, hair: { side: 1 } }), -98, 98, 2], ["teeth bone", (v) => ({ true: 1, teeth: v }), 0, 5, .1], ["teeth lovely", (v) => ({ yaw: 30, teeth: v }), 0, 5, .1], ["jaw", (v) => ({ yaw: -36, true: 1, teeth: 5, jaw: v }), 0, 1, .04], ["true", (v) => ({ yaw: 20, true: v }), 0, 1, .05], ["talk", (v) => ({ yaw: 30, talk: v }), 0, 1, .1], ["blink", (v) => ({ yaw: 30, blink: v }), 0, 1, .15], ["time", (v) => ({ yaw: 30, t: v, shake: 1 }), 0, 6, .0333]]) {
      let w = [0, ""], topo = []; for (let v = a; v + st <= b + 1e-6; v += st) { const g = (q) => { SY.resetIds(); const h = sayHead({ ...o, ...f(q) }); return h.back + h.front; }, r = jump(g(v), g(v + st)); if (r[0] < 0) topo.push(`${v.toFixed(2)} ${r[1]}`); else if (r[0] > w[0]) w = [r[0], `at ${v.toFixed(2)} ${r[1]}`]; } console.log(n.padEnd(12), `step ${st}: worst ${w[0].toFixed(1)} px ${w[1]}; parts come / go: ${topo.join(", ") || "-"}`); }
    SY.resetIds(); const A = sayHead(o).front; SY.resetIds(); console.log("same input = same svg:", A === sayHead(o).front); const t0 = performance.now(); for (let i = 0; i < 20; i++) sayHead(o); console.log("ms per head", ((performance.now() - t0) / 20).toFixed(1));
  },
  async extras() {   // wind, rim, moods, the yaw 0 crossing
    let s = ""; const w = 330, h = 560, c = (i, n, o, m = "amber", col) => { SY.mood(m); const b = S.sayBody("front", { x: 165, y: 130, k: 165, t: 1.4, ...o.st }); const q = sayHead({ t: 1.4, ...b.at.headAt, yaw: 30, ...o }); s += cell((i % 6) * w, Math.floor(i / 6) * h, w, h, n, q.back + b.back + b.front + q.front + b.hands, col); };
    c(0, "wind .5", { wind: .5 }); c(1, "wind 1, right", { wind: 1, windDir: 1 }); c(2, "rim both kinds", { rim: { side: 1, col: E.rim } }, "threat"); c(3, "rim bone, moon", { rim: { side: -1, col: E.moonRim }, true: 1, teeth: 5 }, "black"); c(4, "relief, sad", { expr: "sad", teeth: 2 }, "relief"); c(5, "kitchen", { yaw: -10, expr: "kitchen", hair: { side: -1 } }, "kitchen", "#e9a34c");
    c(6, "yaw -1", { yaw: -1, shake: 0 }); c(7, "yaw 1", { yaw: 1, shake: 0 }); c(8, "bone -1", { yaw: -1, true: 1, shake: 0 }); c(9, "bone 1", { yaw: 1, true: 1, shake: 0 }); c(10, "lean 1, pitch 15", { st: { lean: 1 }, pitch: 15 }); c(11, "pitch -12, roll 12", { pitch: -12, roll: 12 });
    await sheet("sayona-extras", 6 * w, 2 * h, s, +(process.argv[4] ?? 1500));
  },
  // the keys beside ours, same size and pose
  async keys() {
    SY.mood("amber"); let s = ""; const box = (X, Y, W, H, vb, inner) => `<svg x="${X}" y="${Y}" width="${W - 4}" height="${H - 4}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
    const P = (o) => one({ t: 1.2, ...o });
    s += box(0, 0, 420, 560, "600 0 341 455", img("crop-I1-heads.jpg", 0, 0, 941)) + box(420, 0, 420, 560, "600 0 341 455", `<rect x="600" width="400" height="600" fill="${M.night}"/>` + P({ x: 791, y: 269, k: 366, yaw: -82, expr: "charmed", look: [-1, .1] }));
    s += box(840, 0, 360, 560, "0 0 190 296", img("crop-sheet-count.jpg", 0, 0, 941)) + box(1200, 0, 360, 560, "0 0 190 296", bg(300, 300) + P({ x: 118, y: 104, k: 158, yaw: 32, expr: "amused" }));
    s += box(0, 560, 420, 560, "150 90 270 360", img("key-I5.jpg", 0, 0, 619)) + box(420, 560, 420, 560, "150 90 270 360", bg(700, 700) + P({ x: 290, y: 372, k: 290, yaw: 8, roll: -9, teeth: 4, look: [-.1, .1], hair: { side: -1 } }));
    s += box(840, 560, 360, 560, "240 150 200 311", img("key-I9.jpg", 0, 0, 619)) + box(1200, 560, 360, 560, "240 150 200 311", bg(700, 700, "#c98544") + P({ x: 338, y: 262, k: 142, yaw: 5, roll: -9, expr: "kitchen", look: [-.2, .2] }));
    s += box(0, 1120, 420, 400, "270 60 420 400", img("crop-I1-mirror.jpg", 0, 0, 941)) + box(420, 1120, 420, 400, "270 60 420 400", bg(941, 470) + P({ x: 472, y: 235, k: 330, yaw: 0, true: 1 }));
    s += box(840, 1120, 360, 400, "185 10 200 222", img("crop-sheet-bone.jpg", 0, 0, 941)) + box(1200, 1120, 360, 400, "185 10 200 222", bg(500, 500) + P({ x: 295, y: 133, k: 168, yaw: 4, true: 1, teeth: 5 }));
    s += box(0, 1520, 780, 640, "430 20 511 420", img("crop-I7.jpg", 0, 0, 941)) + box(780, 1520, 780, 640, "430 20 511 420", bg(941, 760) + P({ x: 620, y: 270, k: 360, yaw: -36, roll: 5, true: 1, teeth: 5, jaw: .45, look: [-.4, .3] }));
    await sheet("sayona-keys", 1560, 2160, s, +(process.argv[4] ?? 1500));
  },
  async try2() {
    SY.mood("amber"); let s = ""; const w = 300, h = 500, k = 130, P = (pose, st, hd) => { const b = S.sayBody(pose, { x: 150, y: 110, k, t: 1, ...st }), q = sayHead({ t: 1, ...b.at.headAt, ...hd }); return q.back + b.back + b.front + q.front + b.hands; };
    const L = [["front", P("front", {}, { yaw: 30, expr: "amused" })], ["front chin", P("front", { armR: { pose: "touch", grip: [250, 190], aim: -30 } }, { yaw: 30 })], ["table", P("table", { tableY: 330 }, { yaw: -8, expr: "kitchen" })], ["over", P("over", { benchY: 330 }, { yaw: -22, teeth: 4 })], ["jaw", P("jaw", { flip: true, x: 130, benchY: 330 }, { yaw: -50, true: 1, teeth: 5, jaw: .6 })], ["sideL", P("sideL", { flip: true }, { yaw: -82, expr: "charmed" })],
      ["train", S.sayBody("train", { x: 280, y: 200, k: 50, t: 1 }).front], ["mirror", sayGlass("mirror", { rect: { x0: 10, y0: 100, x1: 286, y1: 210 }, head: { k: 110, y: 160 } }).svg], ["side", sayGlass("sideWindow", { rect: { x0: 10, y0: 30, x1: 286, y1: 480 }, head: { x: 140, y: 200, k: 170 }, teeth: 2, shh: 1 }).svg], ["fog", sayGlass("fog", { rect: { x0: 5, y0: 30, x1: 290, y1: 480 }, head: { x: 170, y: 200, k: 170 }, teeth: 3, jaw: .1, wiped: { path: [[20, 400], [120, 250], [280, 200]], w: 80, u: .7 } }).svg], ["pot", sayGlass("pot", { outline: Array.from({ length: 12 }, (_, i) => [146 + 135 * Math.cos(i * Math.PI / 6), 240 + 135 * Math.sin(i * Math.PI / 6)]), head: { x: 146, y: 210, k: 150 } }).svg], ["tooth", S.sayTooth({ x: 150, y: 250, k: 420, u: 1 }).svg]];
    L.forEach(([n, q], i) => { s += cell((i % 6) * w, Math.floor(i / 6) * h, w, h, n, q, "#3a3a66"); }); await sheet("try2", 1800, 1000, s, 1500);
  },
};
if (process.argv[1]?.endsWith("sayona-proof.mjs")) await (SHEETS[which] ?? (() => { console.log("sheets:", Object.keys(SHEETS).join(" ")); }))();

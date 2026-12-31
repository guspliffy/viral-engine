// Hoichi A4: proof sheets of the dead, the battle, the gold lines, the ears.  node ho-dead-proof.mjs heads|court|hands|battle|imagined|ears|motion|checks [out dir]
// As a board for the gates:  node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/ho-dead-proof.mjs   (exports TIMELINE + draw)
import { createRequire } from "node:module"; import { readFileSync, writeFileSync, mkdirSync } from "node:fs"; import { dirname, join } from "node:path"; import { fileURLToPath } from "node:url";
import * as HO from "../../legend-ho-look.mjs"; import * as HP from "../../legend-ho-plan.mjs"; import * as D from "./ho-dead.mjs"; import { battle, sink } from "./ho-battle.mjs"; import { imagined } from "./ho-imagined.mjs"; import { ear, earsOnSilk, glowInHands } from "./ho-ears.mjs";
const here = dirname(fileURLToPath(import.meta.url)), REF = join(here, "../../../../../storyboards/series/legend/hoichi/design/ref"), [, , what, OUT = "/tmp/ho-A4"] = process.argv, V = HP.VIEWS;
const img = (f, x, y, w, h, box) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${box ?? "0 0 768 1376"}" preserveAspectRatio="xMidYMid slice"><image width="768" height="1376" preserveAspectRatio="none" href="data:image/jpeg;base64,${readFileSync(join(REF, f)).toString("base64")}"/></svg>`;
const lab = (s) => `<text x="8" y="22" font-family="sans-serif" font-size="17" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const bg = () => HO.mix(HO.M.sky, HO.M.grassD, .45);
const cell = (x, y, w, h, name, fn, vb, col) => { HO.mood("grave"); return `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ?? `0 0 ${w - 4} ${h - 4}`}"><rect x="-99" y="-99" width="3000" height="3000" fill="${col ?? bg()}"/>${fn()}</svg><g transform="translate(${x} ${y})">${lab(name)}</g>`; };
const all = (f) => (f.back ?? "") + (f.front ?? "") + (f.hands ?? "") + (f.under ?? "") + (f.over ?? "") + (f.svg ?? ""), kb = (s) => Math.round(s.length / 1024) + " KB";
async function sheet(name, w, h, s, long = 1200) { mkdirSync(OUT, { recursive: true }); const { chromium } = createRequire(import.meta.url)("playwright"), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${HO.defs()}${s}</svg>`, z = Math.min(1, long / Math.max(w, h)), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(w * z), height: Math.round(h * z) } }); await p.setContent(`<body style="margin:0;background:#000"><div style="zoom:${z}">${svg}</div></body>`); const f = join(OUT, name + (process.argv[4] ?? "") + ".jpg"); await p.screenshot({ path: f, type: "jpeg", quality: 87 }); await b.close(); console.log(f, w + "x" + h, kb(svg)); }
const ground = (y = 600) => { const M = HO.M; return `<rect x="-60" y="-60" width="1200" height="2040" fill="${M.sky}"/><rect x="-60" y="${y - 40}" width="1200" height="200" fill="${M.sea}"/><path d="M-60 ${y + 60}Q300 ${y + 20} 540 ${y + 50}T1140 ${y + 40}V1980H-60Z" fill="${M.grassD}"/>`; };
const stone = (x, y, w, h, col) => D.both(`M${x - w / 2} ${y + h}V${y + 30}Q${x - w / 2} ${y} ${x - w / 2 + 30} ${y}H${x + w / 2 - 30}Q${x + w / 2} ${y} ${x + w / 2} ${y + 30}V${y + h}Z`, 6, col ?? HO.M.stoneD);
const dummy = (x, y, k) => D.both(D.oval([x, y], .36 * k, .5 * k), 5, HO.M.stone) + D.both(`M${x - 1.2 * k} ${y + 2.9 * k}Q${x - .9 * k} ${y + .7 * k} ${x} ${y + .6 * k}Q${x + .9 * k} ${y + .7 * k} ${x + 1.2 * k} ${y + 2.9 * k}Z`, 5, HO.M.stoneD);
const J = {
  async heads() {
    let s = `<svg x="0" y="0" width="396" height="416" viewBox="455 430 300 316"><image width="756" height="1344" href="data:image/jpeg;base64,${readFileSync(join(REF, "key-I7-google-v4.jpg")).toString("base64")}"/></svg>` + cell(400, 0, 400, 420, "lady k 190, cry .6", () => all(D.deadHead("lady", { x: 200, y: 215, k: 190, yaw: 14, t: 1.2, cry: .6, seed: 3 }))) + cell(800, 0, 400, 420, "warrior k 170 (shot 14)", () => all(D.deadHead("warrior", { x: 200, y: 215, k: 170, yaw: -8, t: 2, open: .5, wide: 1.2, seed: 4 })));
    D.KINDS.forEach((k, i) => { [[0], [35], [-35], [80], [180]].forEach(([v], j) => { s += cell(j * 240, 420 + i * 290, 240, 290, k + " " + v, () => all(D.deadHead(k, { x: 120, y: 160, k: 130, yaw: v, t: 1 + i + j * .7, seed: 2 + i, blink: 0 }))); }); });
    await sheet("dead-heads", 1200, 420 + 290 * 6, s, 1700);
  },
  async bodies() {
    let s = ""; D.KINDS.forEach((k, i) => { [["sit", 0], ["sit", 35], ["lean", -20, { closer: 1 }], ["bow", 10, { u: .5 }], ["bow", 10, { u: 1 }], ["sit", 150]].forEach(([p, y, o = {}], j) => { s += cell(j * 300, i * 370, 300, 370, `${k} ${p} ${y}`, () => all(D.dead(k, p, { x: 150, y: 95, k: 78, lod: 2, yaw: y, t: 1 + j, seed: 3 + i, ...o }))); }); }); s += cell(0, 2220, 1800, 480, "stand, sitDown .25 .5 .75, tilt", () => ["stand", .25, .5, .75, "tilt"].map((p, i) => typeof p === "string" ? all(D.dead(D.KINDS[i], p, { x: 180 + i * 360, y: p === "stand" ? 90 : 230, k: 64, lod: 2, t: 1, tilt: 18, lookAt: [900, 500], seed: i })) : all(D.dead(D.KINDS[i], "sitDown", { x: 180 + i * 360, y: 252, k: 64, lod: 2, u: p, t: 1, seed: i }))).join(""));
    await sheet("dead-bodies", 1800, 2700, s, 1800);
  },
  async court() {
    let s = ""; [["rows", { u: .62 }, () => dummy(540, 1230, 120)], ["ring", { turn: 0, closer: .7 }, () => dummy(540, 960, 230), () => stone(540, 400, 240, 400)], ["bow", { u: .55 }, () => dummy(500, 900, 400)], ["hush", { t: 1.4 }, () => dummy(470, 1080, 330)], ["stone", {}, () => stone(545, 1130, 1010, 800, HO.M.stone)], ["ear", {}, () => dummy(420, 760, 540) + stone(760, 1360, 600, 600, HO.M.stone)]].forEach(([n, o, mid, bgd], i) => { s += cell(i % 3 * 600, Math.floor(i / 3) * 1067, 600, 1067, n, () => { const c = D.court(n, { t: 1.1, ...o }); console.log(n, kb(c.back + c.front), c.at.length); return ground() + (bgd?.() ?? "") + c.back + mid() + c.front; }, "0 0 1080 1920"); });
    await sheet("dead-court", 1800, 2134, s, 1800);
  },
  async hands() {
    let s = "", i = 0; for (const [p, c] of [["lie", 0], ["lie", 1], ["reach", 0], ["reach", 1], ["grab", 0], ["grab", 1], ["rest", .5]]) { s += cell(i % 4 * 300, Math.floor(i / 4) * 300, 300, 300, `${p} close ${c}`, () => (p === "lie" ? `<rect x="110" y="120" width="190" height="180" fill="${HO.M.ochre}"/>` : p === "grab" ? `<rect x="185" y="0" width="60" height="300" fill="${HO.M.ochre}"/>` : "") + all(D.deadHand(p, { x: 110, y: 150, k: 170, close: c, t: 1, ang: p === "lie" ? 12 : -6, from: [-40, 60], seed: 3 }))); i++; }
    s += cell(0, 600, 800, 600, "lie, k 400 on his sleeve (12)", () => `<path d="M250 200Q500 130 800 220V600H200Z" fill="${HO.M.ochre}" stroke="${HO.E.ink}" stroke-width="7"/>` + all(D.deadHand("lie", { x: 300, y: 270, k: 300, close: .3, t: 1, ang: 16, from: [-100, 80], seed: 5 }))) + cell(800, 600, 400, 711, "grasp (16)", () => { const g = D.grasp({ t: 1.3, hem: [760, 1330] }); return ground(500) + g.back + dummy(660, 900, 185) + g.front; }, "0 0 1080 1920");
    await sheet("dead-hands", 1200, 1311, s, 1200);
  },
  async battle() {
    let s = ""; const full = (i, n, fn) => { s += cell(i % 4 * 400, Math.floor(i / 4) * 711, 400, 711, n, fn, "0 0 1080 1920"); };
    [[.25, .3], [.5, .6], [.75, .9], [1, 2.2]].forEach(([r, t], i) => full(i, `song rise ${r}`, () => { const b = battle(t, { rise: r }); console.log("song", r, kb(b.behind + b.over)); return ground() + b.behind + dummy(540, 1240, 170) + b.over; }));
    [.05, .4, .68, 1].forEach((u, i) => full(4 + i, `drown sink ${u}`, () => { const t = .3 + u * 1.7, b = battle(t, { view: "drown" }), k = sink({ u, t }); return ground() + b.behind + k.back + k.front + dummy(800, 860, 420) + b.over; }));
    await sheet("battle", 1600, 1422, s, 1600);
  },
  async imagined() {
    let s = ""; const full = (i, n, fn) => { s += cell(i % 4 * 400, Math.floor(i / 4) * 711, 400, 711, n, fn, "0 0 1080 1920"); }, he = () => dummy(540, 1230, 120), c = () => { const q = D.court("rows", { t: 1, u: .5 }); return q.back + q.front; };
    full(0, "draw .35", () => imagined(.5, { draw: .35 }).svg + he()); full(1, "draw 1", () => { const m = imagined(1.5, { draw: 1 }).svg; console.log("hall", kb(m)); return m + he(); }); full(2, "pass (A2)", () => imagined(1, { scene: "pass", pass: .5 }).svg + dummy(430, 980, 400));
    [.12, .35, .6, .85].forEach((u, i) => full(3 + i, "tear " + u, () => { const m = imagined(2 + u, { tear: u }).svg; if (i === 2) console.log("tear", kb(m)); return ground() + c() + m + he(); }));
    await sheet("imagined", 1600, 1422, s, 1600);
  },
  async ears() {
    let s = `<svg x="0" y="0" width="560" height="560" viewBox="370 640 330 330"><image width="756" height="1344" href="data:image/jpeg;base64,${readFileSync(join(REF, "key-I7-google-v4.jpg")).toString("base64")}"/></svg>`;
    const V1 = V.EAR, V2 = V.STONE; s += cell(560, 0, 340, 560, "L 460", () => { const e = ear("L", { x: 168, y: 278, size: 460, t: 1 }); console.log("ear", kb(e.over)); return e.under + e.over; }) + cell(900, 0, 340, 560, "R 460", () => { const e = ear("R", { x: 168, y: 278, size: 460, t: 1, glow: .4 }); return e.under + e.over; }) + cell(1240, 0, 360, 560, "in his hands (29)", () => { const g = glowInHands({ x: 178, y: 280, r: 90, t: 1 }); return g.under + D.both("M40 330q60-90 130-60q20 60-20 110zM320 320q-60-80-120-50q-20 60 10 120z", 5, HO.M.rust) + g.over; });
    s += cell(0, 560, 800, 800, "35", () => { const e = earsOnSilk({ ears: [V1.ear, V1.ear2], stoneTop: V1.stoneTop, t: 1 }); console.log("silk", kb(e.under + e.over)); return ground() + stone(820, V1.stoneTop - 30, 800, 700, HO.M.stone) + e.under + e.over; }, "400 860 680 680") + cell(800, 560, 800, 800, "34", () => { const e = earsOnSilk({ ears: V2.ears, stoneTop: V2.stoneTop, t: 1 }), c = D.court("stone", { t: 1 }); return ground() + c.back + stone(545, 1100, 900, 800, HO.M.stone) + e.under + e.over; }, "165 640 760 760");
    await sheet("ears", 1600, 1360, s, 1600);
  },
  async motion() {
    let s = ""; const w = 150, row = (r, n, h, vb, fn) => { for (let i = 0; i < 12; i++) s += cell(i * w, r * 270, w, 270, i ? "" : n, () => fn(i / 12), vb); };
    row(0, "8 sit", 270, "300 380 480 860", (t) => ground() + (({ back, front }) => back + front)(D.court("rows", { t: t * 1.6, start: 0 }))); row(1, "15 heads", 270, "560 480 480 860", (t) => ground() + (({ back }) => back)(D.court("hush", { t: t * 2.2, start: .1, every: .05 }))); row(2, "12 bow", 270, "-20 500 480 860", (t) => ground() + (({ back }) => back)(D.court("bow", { t: t * 2, start: .1 })));
    row(3, "10 battle", 270, "0 0 1080 1920", (t) => { const b = battle(t * 2.4, { rise: D.sm(0, 1.1, t * 2.4) }); return ground() + b.behind + dummy(540, 1240, 170) + b.over; }); row(4, "11 sink", 270, "60 360 700 1250", (t) => { const b = battle(t * 2, { view: "drown" }), k = sink({ u: t * 1.1, t: t * 2 }); return ground() + b.behind + k.back + k.front + b.over; });
    await sheet("dead-motion", 1800, 1350, s, 1800);
  },
};
export const TIMELINE = [["S08", 0, 2.4], ["S09", 2.4, 5], ["S12", 5, 7.6], ["S15", 7.6, 10], ["S16", 10, 12], ["S34", 12, 14], ["S35", 14, 16], ["S11", 16, 18]].map(([id, t0, t1]) => ({ id, at: t0, end: t1 })); export const DUR = 18, FPS = 30;
export function draw(t) { HO.resetIds(); HO.mood("grave"); const s = TIMELINE.find((v) => t < v.end) ?? TIMELINE[7], u = t - s.at; const c = s.id === "S08" ? D.court("rows", { t: u, start: .4 }) : s.id === "S09" ? D.court("ring", { t: u, turn: D.sm(1.4, 2.2, u) }) : s.id === "S12" ? D.court("bow", { t: u, start: .3 }) : s.id === "S15" ? D.court("hush", { t: u, start: .2, every: .05 }) : s.id === "S16" ? D.grasp({ t: u, hem: [760, 1330], getsAt: .6 }) : s.id === "S34" ? D.court("stone", { t: u }) : s.id === "S35" ? D.court("ear", { t: u }) : sink({ u: u / 1.8, t: u }); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${HO.defs()}${c.back}${c.front}</svg>`; }
export const proofJobs = J, tools = { cell, all, kb, sheet, ground, stone, dummy, img, REF };
if (process.argv[1] === fileURLToPath(import.meta.url)) await J[what]();

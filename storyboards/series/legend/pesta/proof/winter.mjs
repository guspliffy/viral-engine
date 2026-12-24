// Proof sheets of the winter sets.   node storyboards/series/legend/pesta/proof/winter.mjs <views | valleys | fall | sweep | one VIEW> [...]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as PE from "../../../../../tools/svg2d/lib/legend-pe-look.mjs";
import * as PL from "../../../../../tools/svg2d/lib/legend-pe-plan.mjs";
import * as WI from "../../../../../tools/svg2d/lib/legend-pe-winter.mjs";
import { grouse, still } from "../../../../../tools/svg2d/lib/folklore/cast/pe-grouse.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), OUT = process.env.OUT ?? "/mnt/project-files/videos/folklore-legend/pesta/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
export async function sheet(name, w, h, cells, max = 1200) {   // cells = [{ x, y, w, h, svg, label, vb }]
  const body = cells.map((c) => `<svg x="${c.x}" y="${c.y}" width="${c.w - 4}" height="${c.h - 4}" viewBox="${(c.vb ?? [0, 0, 1080, 1920]).join(" ")}" preserveAspectRatio="xMidYMid slice">${c.svg}</svg>` + (c.label ? lab(c.label, c.x + 7, c.y + 21) : "")).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${PE.defs()}<rect width="${w}" height="${h}" fill="#1c1524"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/pe-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, w, h, Math.round(svg.length / 1024) + " KB");
}
// a whole frame of one view with stand-ins for the figures
const fig = (h, c = "#c8a040") => h ? `<g opacity=".75"><ellipse cx="${h.x}" cy="${h.y}" rx="${h.k * 0.4}" ry="${h.k * 0.5}" fill="${c}"/><path d="M${h.x - h.k * 0.4},${h.y + h.k * 0.55}h${h.k * 0.8}l${h.k * 0.2},${h.k * 2}h${-h.k * 1.2}z" fill="${c}"/></g>` : "";
const birdsAt = (V, t, act = "sit", q = {}) => (V.birds ?? []).map(([x, y, k], i) => q.still ? still({ x, y, k, flip: i % 2 ? -1 : 1, pose: ["side", "breast", "side", "breast", "wing", "side", "breast"][i], t, seed: i + 1, roll: [3, -2, 0, 4, 0, -3, 2][i] }).svg : grouse({ x, y, k, yaw: [30, -40, 60, -20, 45, -65, 10][i % 7], act, t, seed: i + 1, ...q }).svg).join("");
export const STATES = {
  VALLEY: ["valley", { variant: "dead", ash: 1 }], FALL: ["valley", { u: 0.25 }], AWAY: ["valley", { ash: 0.8 }], BIRCH: ["day", { path: 1 }], BURY: ["day", { dug: 0.7, chips: 0.15 }], GIVE: ["day", { lantern: 1 }], ROCK: ["day", { fire: 0.3 }], MOON: ["night", {}], SWEEP: ["day", { wall: 1 }], STILL: ["day", { settle: 0.6 }], TWIGS: ["night", {}] };
export function frame(view, st = {}, o = {}) {
  const [mood, s0] = STATES[view]; PE.mood(...[].concat(o.mood ?? (view === "BURY" || view === "GIVE" ? ["day", "night", 0.3] : mood))); const V = PL.VIEWS[view], s = WI.place(view, { t: 1.3, ...s0, ...st }), t = st.t ?? 1.3; const size = ["back", "mid", "front", "glow", "light"].reduce((m, k) => m + s[k].length, 0) / 1024;
  if (!o.quiet) console.log(view, Math.round(size) + " KB set"); const girl = o.figs === false ? "" : fig(view === "BIRCH" ? { x: s.at.girl(0.6).x, y: s.at.girl(0.6).y - 5 * s.at.girl(0.6).k, k: s.at.girl(0.6).k } : V.heads?.girl), birds = o.birds === false ? "" : birdsAt(V, t, "sit", o.bird ?? { still: view === "STILL" });
  const extra = view === "MOON" ? grouse({ ...V.bird, yaw: -60, act: "cluck", at: t - 0.1, t, perch: true, seed: 4 }).svg : ""; return s.back + girl + (view === "ROCK" ? birds + s.mid : s.mid + birds) + extra + s.front + s.glow + s.light + PE.grade() + PE.vignette() + PE.grain(3);
}
const fakeRoom = () => `<rect width="1080" height="1920" fill="${PE.M.earth}"/><circle cx="330" cy="760" r="120" fill="${PE.E.flame}"/><rect x="330" y="1010" width="650" height="320" fill="${PE.M.table}"/><circle cx="800" cy="700" r="300" fill="${PE.M.skirt}"/><ellipse cx="480" cy="1390" rx="40" ry="70" fill="${PE.M.skin}"/><ellipse cx="570" cy="1390" rx="40" ry="70" fill="${PE.M.skin}"/>`;
const HO = await import("../../../../../tools/svg2d/lib/legend-pe-house.mjs").catch(() => null);
const roomNow = () => { PE.mood("hearth"); let r; try { r = HO.roomAbove({ t: 1, fire: 0.45, table: 1 }); r = r.svg + `<circle cx="800" cy="700" r="290" fill="${PE.M.skirt}" stroke="${PE.M.ink}" stroke-width="8"/>` + (r.at?.tableTop ?? "") + (r.light ?? ""); } catch { r = fakeRoom(); } PE.mood("valley"); return r; };
const JOBS = {
  async last() { const w = 300, h = 533; await sheet("tmp-end", w * 5, h, [["ROCK", { heaps: [1, 0.7, 0.35, 0.9, 0, 0, 0] }], ["MOON", {}], ["GIVE", {}], ["SWEEP", { fan: 0.5, wall: 0.1 }], ["STILL", { settle: 0.8 }]].map(([v, st], i) => ({ x: i * w, y: 0, w, h, svg: frame(v, st), label: v }))); await sheet("tmp-last", w * 4, h, [["ash .35", { ash: 0.35 }], ["last .3", { last: 0.3 }], ["last .75", { last: 0.75 }], ["BIRCH", null]].map(([label, st], i) => ({ x: i * w, y: 0, w, h, svg: st ? frame("VALLEY", st) : frame("BIRCH", {}), label }))); },
  async views() { const L = Object.keys(STATES), w = 270, h = 480; await sheet("winter-views", w * 4, h * 3, L.map((v, i) => ({ x: (i % 4) * w, y: Math.floor(i / 4) * h, w, h, svg: frame(v, v === "FALL" ? { room: roomNow() } : {}), label: v })), 1440); },
  async valleys() { await sheet("winter-VALLEYS", 1380, 1220, [["dead: shot 4", {}], ["alive: shot 27", { variant: "alive" }]].map(([label, st], i) => ({ x: i * 690, y: 0, w: 690, h: 1220, svg: frame("VALLEY", st), label })), 1380); },
  async fall() { const w = 300, h = 533; await sheet("winter-fall", w * 4, h * 2, Array.from({ length: 8 }, (_, i) => { const u = [0, 0.2, 0.36, 0.48, 0.55, 0.64, 0.8, 1][i]; return { x: (i % 4) * w, y: Math.floor(i / 4) * h, w, h, svg: frame("FALL", { u, room: roomNow(), t: 1 + u * 2 }), label: "u " + u }; }), 1200); },
  async sweep() { const w = 300, h = 533, L = [[null, 1], [0.12, 0.8], [0.3, 0.4], [0.5, 0.1], [0.75, 0], [1, 0]]; await sheet("winter-sweep", w * 3, h * 2, L.map(([f, wall], i) => ({ x: (i % 3) * w, y: Math.floor(i / 3) * h, w, h, svg: frame("SWEEP", { fan: f, wall, t: 1 + i * 0.1 }, { bird: { act: "liftHead", at: 0 } }), label: "fan " + (f ?? "none") })), 1200); },
};
if (process.argv[1].endsWith("proof/winter.mjs")) for (const a of process.argv.slice(2)) { PE.resetIds(); if (JOBS[a]) await JOBS[a](); else { const [v, js] = a.split("~"); await sheet("tmp-" + v, 620, 1102, [{ x: 0, y: 0, w: 624, h: 1106, svg: frame(v, js ? eval(`(${js})`) : {}, { figs: process.env.FIGS !== "0" }) }], 1102); } }

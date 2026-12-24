// Proof stills / sheets of legend-lb-house.mjs + legend-lb-room.mjs: node tools/svg2d/lib/legend-lb-house-proof.mjs run | house | room | motion [outDir]
import { createRequire } from "node:module"; import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs"; import { fileURLToPath } from "node:url"; import { dirname } from "node:path";
import * as LB from "./legend-lb-look.mjs"; import * as BP from "./legend-lb-plan.mjs"; import { house } from "./legend-lb-house.mjs"; import * as PR from "./legend-lb-props.mjs";
const require = createRequire(import.meta.url), { chromium } = require("playwright"), here = dirname(fileURLToPath(import.meta.url)), REF = here + "/../../../storyboards/series/legend/lobizon/design/ref/";
const room = existsSync(here + "/legend-lb-room.mjs") ? (await import("./legend-lb-room.mjs")).room : null;
const what = process.argv[2] ?? "house", out = process.argv[3] ?? "/tmp/lb-house"; mkdirSync(out, { recursive: true });
const col = { nico: "#c2bcb4", bruno: "#e2d8c4", mama: "#c0822c", mateo: "#e6dfd0", wolf: "#1c1a24" };
const ov = (v, names) => Object.entries(BP.VIEWS[v].heads).filter(([k]) => !names || names.includes(k)).map(([k, h]) => `<ellipse cx="${h.x}" cy="${h.y}" rx="${h.k * 0.38}" ry="${h.k / 2}" fill="${col[k] ?? "#999"}" stroke="#14101f" stroke-width="5"/>`).join("");
const wolfish = (h, y) => `<path d="M${h.x - 40},${h.y} C${h.x - 60},${y + 60} ${h.x + 60},${y} ${h.x + 160},${y + 4} C${h.x + 290},${y + 20} ${h.x + 280},${h.y + 200} ${h.x + 220},${h.y + 420} L${h.x + 160},${h.y + 200} Z" fill="#1c1a24"/>`;
function still(view, t, mood, o = {}, own = {}) {
  LB.resetIds(); LB.mood(...[].concat(mood)); const set = BP.VIEWS[view].set === "room" ? room : house, h = BP.VIEWS[view].heads;
  const names = own.names ?? [], ins = names.includes("wolf") ? wolfish(h.wolf, view === "RUN" ? 545 : 380) + ov(view, ["wolf"]) : "";
  const S = set(view, t, ins ? { ...o, inside: ins } : o), body = S.back + (own.under ? ov(view, own.under) : "") + S.mid + (view === "TABLE" && PR.bowls ? ((b) => b.far + b.near)(PR.bowls({ view: "TABLE", spoons: false })) : "") + ov(view, names.filter((n) => n !== "wolf")) + S.front + S.light;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="100%" height="100%">${LB.defs()}${body}${LB.grade()}${LB.vignette()}${LB.grain(3)}</svg>`;
  console.log(view, Math.round((S.back + S.mid + S.front + S.light).length / 1024) + " KB"); if (/NaN|undefined/.test(svg)) console.log("  !! NaN / undefined in", view); return svg;
}
async function sheet(name, cells, cols, w) {
  const h = Math.round(w * 16 / 9), html = `<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:6px">${cells.map((c) => c.img ? `<img src="data:image/jpeg;base64,${readFileSync(REF + c.img).toString("base64")}" style="width:${w}px;height:${h}px">` : `<div style="width:${w}px;height:${h}px">${c.svg.replace(/\blb([a-z]*\d)/g, `s${c.i}lb$1`)}</div>`).join("")}</body>`;
  const b = await chromium.launch(), rows = Math.ceil(cells.length / cols), p = await b.newPage({ viewport: { width: cols * (w + 6) - 6, height: rows * (h + 6) - 6 } }); await p.setContent(html); await p.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: 88 }); await b.close(); console.log("->", `${out}/${name}.jpg`);
}
const C = (...a) => ({ svg: still(...a), i: ++C.i }); C.i = 0;
const W = 1200;
if (what === "run") await sheet("house-run", [C("RUN", 1, "night", {}, { names: ["wolf", "mama", "nico", "bruno"] }), { img: "key-door.jpg" }, C("OVER", 1, "night", {}, { names: ["wolf", "mama"] })], 3, 396);
if (what === "house") await sheet("house-views", [C("BOLTS", 1, "night", { slide: [0.5, 0] }), C("SHUT", 1, "cold", { feet: [[480, 1], [610, 1]] }), C("EAR", 1, "cold", {}, { names: ["nico"] }), C("SIT", 1, "morn", { sun: 0.6 }, { names: ["nico", "bruno"] }), C("UNDER", 1, "morn"), C("WAIT", 1, "morn", {}, { names: ["nico"] }), C("BARS", 1, "dusk", {}, { under: ["mama"] }), C("RUN", 1, "night")], 4, 296);
if (what === "one") await sheet("one-" + process.argv[4], [C(process.argv[4], 1, process.argv[5] ?? "night", JSON.parse(process.argv[6] ?? "{}"), { names: (process.argv[7] ?? "").split(",").filter(Boolean) })], 1, 620);
if (what === "motion") {
  const e = (u) => u * u * (3 - 2 * u), a = [0, 1, 2, 3, 4, 5].map((i) => C("SHUT", i / 12, ["night", "cold", e(i / 5)], { shut: Math.pow(i / 5, 1.6), dust: i === 5 ? 0.25 : 0 })), b = [1, 0.7, 0.4, 0.15, 0].map((l, i) => C("SHUT", 2 + i / 12, "cold", { line: l })), g = room ? [0, 1, 2, 3, 4, 5].map((i) => C("GLIDE", i / 12, "moon", { x: BP.glide(0.4 + i * 0.03).x })) : [];
  await sheet("house-motion", [...a, ...b, C("SHUT", 3, "cold", { jolt: 1 }), ...g], 6, 196);
}
if (what === "room") {
  const head = (b) => `<ellipse cx="${b.x}" cy="${b.y}" rx="${b.k * 0.4}" ry="${b.k / 2}" fill="#dcb294" stroke="#14101f" stroke-width="5"/>`, sleep = Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [n, { under: head }]));
  const views = [["EMPTY", "moon", {}], ["FORE", "day", {}, { names: ["mateo"], under: ["mama", "mateo"] }], ["FOOT", "day", {}], ["HOLD", "room", {}], ["LOOKS", "room", {}, { names: ["mama"] }], ["TABLE", "day", {}, { under: ["nico"] }]].map(([v, m, o, w]) => C(v, 1, m, o, { ...w, names: v === "FORE" ? [] : w?.names }));
  const strip = [1, 2, 3, 4, 5, 6, 7].map((n) => C("GLIDE", 1, "moon", { x: BP.bedPan(n), sleep, lit: { [n]: n > 4 ? 1 : 0 } })), dark = C("GLIDE", 1, "moon", { x: -560, sleep }), one = C("GLIDE", 1, "moon", { x: BP.bedPan(6) - 60, sleep });
  if (!process.argv[4] || process.argv[4] === "views") await sheet("room-views", [...views, dark, one], 4, 296);
  if (!process.argv[4] || process.argv[4] === "strip") await sheet("room-strip", strip, 7, 166);
}

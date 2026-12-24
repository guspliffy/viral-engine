// proof sheets of legend-bv-home.mjs: node tools/svg2d/lib/legend-bv-home-proof.mjs grey|views|motion [out dir]
import { createRequire } from "node:module"; import { mkdirSync } from "node:fs";
import * as BV from "./legend-bv-look.mjs"; import * as BP from "./legend-bv-plan.mjs"; import * as H from "./legend-bv-home.mjs"; import * as T from "./legend-bv-home-things.mjs";
const { chromium } = createRequire("/home/user/viral-engine/")("playwright");
const mode = process.argv[2] || "views", out = process.argv[3] || "/mnt/project-files/videos/folklore-legend/black-volga/sheets"; mkdirSync(out, { recursive: true });
const set = (v, t, o) => (BP.VIEWS[v].set === "kitchen" ? H.kitchen : H.hall)(v, t, o);
const heads = (v, grey) => Object.values(BP.VIEWS[v].heads).sort((a, b) => a.y - b.y).map((h) => { const c = grey ? "#8a8f98" : BV.M.hairB, k = h.k; return `<g fill="${c}" stroke="#111" stroke-width="5" opacity="${grey ? 0.8 : 0.92}"><path d="M${h.x - k * 0.95},${h.y + k * 2.8}C${h.x - k * 0.95},${h.y + k * 0.9} ${h.x - k * 0.4},${h.y + k * 0.62} ${h.x},${h.y + k * 0.6}C${h.x + k * 0.4},${h.y + k * 0.62} ${h.x + k * 0.95},${h.y + k * 0.9} ${h.x + k * 0.95},${h.y + k * 2.8}Z"/><ellipse cx="${h.x}" cy="${h.y}" rx="${k * 0.4}" ry="${k * 0.5}"/></g>`; }).join("");
let id = 0;
function frame(v, mood, o = {}, t = 0.5, ppl = 1, grey = false) {
  BV.mood(...[].concat(mood)); const r = set(v, t, o), q = JSON.stringify(r).length; id++;
  const car = v === "TIN" ? `<path d="M396,930q10,-44 60,-46q50,-26 90,2q50,4 58,44z" fill="${BV.M.car}"/>` : "", ord = v === "KITCHEN" ? [r.back, r.mid, "P3", r.front, "P1"] : v === "FIXED" ? [r.back, r.mid, "P", r.front] : [r.back, car, r.mid, r.front, "P"];
  const ph = ppl ? heads(v, grey) : "", all = ph.split("</g>").filter(Boolean).map((s) => s + "</g>"), lena = all.shift();
  let s = ord.map((x) => x === "P" ? ph : x === "P3" ? (ppl ? all.join("") : "") : x === "P1" ? (ppl ? lena : "") : x).join("") + r.light + BV.grade() + BV.vignette();
  if (grey) s += `<rect x="60" y="${BP.VIEWS[v].capY - 100}" width="960" height="200" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="18 14"/>`;
  s = `<defs>${BV.defs().replace(/<\/?defs>/g, "")}</defs>` + s; s = s.replace(/(id="|url\(#|href="#)/g, `$1c${id}_`);
  return { svg: `<svg viewBox="0 0 1080 1920" overflow="hidden">${s}</svg>`, kb: Math.round(q / 1024), v };
}
BV.resetIds();
const ALL = [["KITCHEN", "warm", { beam: 1 }], ["TELL", "warm", { beam: 1 }], ["HALL", "warm", { shine: 1, slide: 0.55 }], ["SHOES", "stair", { shadow: 0.8 }], ["CLOCKHUG", "warm"], ["SLOW", "warm"], ["TWO", "cold"], ["HALL", "cold", { slide: 1, door: 0.75 }], ["THROAT", "cold"], ["TIN", "day", { lid: 1 }], ["FIXED", "old"], ["OLD", "old", { dim: 0 }], ["OLD", ["old", "cold", 0.7], { dim: 1 }]];
let cells = [], cols = 7, w = 170;
if (mode === "grey") { cells = ALL.map(([v, m, o]) => frame(v, m, o || {}, 0.5, 1, true)); }
if (mode === "views" || mode.startsWith("v:")) { const pick = mode.startsWith("v:") ? mode.slice(2).split(",").map(Number) : null; cells = ALL.filter((_, i) => !pick || pick.includes(i)).map(([v, m, o]) => frame(v, m, o || {}, 0.5, 0)); cols = pick ? pick.length : 5; w = pick ? Math.floor(1190 / pick.length) : 238; }
if (mode === "motion") { cols = 12; w = 99; const st = (f) => Array.from({ length: 12 }, (_, i) => f(i / 11, i / 12)); cells = [...st((u, t) => frame("KITCHEN", "warm", { beam: u < 0.6 ? Math.min(1, u * 2.4) : Math.max(0, 1 - (u - 0.75) * 6) }, t, 0)), ...st((u, t) => frame("HALL", "cold", { slide: Math.min(1, u * 1.8), door: Math.max(0, (u - 0.5) * 2) }, t, 0)), ...st((u, t) => frame("SHOES", "stair", { shadow: u, gapLight: 0.5 + 0.5 * u }, t, 0)), ...st((u, t) => frame("TIN", "day", { lid: 1 - Math.min(1, u * 1.6), key: u > 0.64 ? Math.min(1, (u - 0.7) * 4) : null }, t, 0)), ...st((u, t) => frame("OLD", ["old", "cold", u * 0.7], { dim: u }, t, 0))]; }
const b = await chromium.launch({ args: ["--no-sandbox"] }), h = Math.round(w * 16 / 9), rows = Math.ceil(cells.length / cols), pg = await b.newPage({ viewport: { width: cols * (w + 2), height: rows * (h + 2) } });
pg.on("pageerror", (e) => console.log("ERR", e.message));
await pg.setContent(`<style>body{margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:2px}svg{width:${w}px;height:${h}px;display:block}</style>${cells.map((c) => c.svg).join("")}`);
const name = { grey: "home-grey", views: "home-views", motion: "home-motion" }[mode] || "home-pick", buf = await pg.screenshot({ type: "png" }), file = name === "home-pick" ? "/tmp/home-pick.jpg" : `${out}/${name}.jpg`;
await pg.screenshot({ path: file, type: "jpeg", quality: 88 });
const lum = await pg.evaluate(async ([src, n, cols, w, h]) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0); return Array.from({ length: n }, (_, i) => { const d = g.getImageData((i % cols) * (w + 2), Math.floor(i / cols) * (h + 2), w, h).data; let s = 0; for (let k = 0; k < d.length; k += 4) s += 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]; return Math.round(s / (d.length / 4) / 2.55); }); }, ["data:image/png;base64," + buf.toString("base64"), cells.length, cols, w, h]);
console.log(cells.map((c, i) => `${i} ${c.v} ${c.kb}KB lum ${lum[i]}%`).join("\n")); await b.close();

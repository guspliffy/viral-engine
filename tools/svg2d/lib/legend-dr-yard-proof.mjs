// Proof of set B (legend-dr-yard.mjs + legend-dr-grave.mjs). Director's brief S2.
//   node tools/svg2d/lib/legend-dr-yard-proof.mjs grave   out.jpg            the grave states (open, closing 0/.5/1, closed, lifting 0/.5/1 + hand, openAgain, edge 0/.5/1)
//   node tools/svg2d/lib/legend-dr-yard-proof.mjs sheet   out.jpg            every view, 4 across, grey ovals at the people's anchors
//   node tools/svg2d/lib/legend-dr-yard-proof.mjs key     out.jpg            PORCH beside key-I4 (moved 140 px down) and LAST beside key-I8, same size
//   node tools/svg2d/lib/legend-dr-yard-proof.mjs strip   out.jpg [view]     6 cells at 6 fps of the view that moves most (default BELL)
//   node tools/svg2d/lib/legend-dr-yard-proof.mjs view    out.jpg VIEW [t]   one view, full size (scaled to 1/2)
//   node tools/svg2d/lib/legend-dr-yard-proof.mjs multi   out.jpg V1 V2 [V3 V4]   up to 4 views at 296 px (a view may be NAME:{json st})
//   node tools/svg2d/lib/legend-dr-yard-proof.mjs size                       svg bytes per view
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import * as DR from "./legend-dr-look.mjs";
import * as DP from "./legend-dr-plan.mjs";
import { yard, VIEW_ST } from "./legend-dr-yard.mjs";
import { grave } from "./legend-dr-grave.mjs";
const { chromium } = createRequire(import.meta.url)(process.env.PW || "/opt/node-tools/node_modules/playwright");
const ovals = (v) => { const a = DP.VIEWS[v].at; let g = ""; for (const p of ["d", "s", "g"]) { const b = a[p]; if (!b || !b.k) continue; const col = { g: "#c9773a", d: "#a9bdbf", s: "#2e2742" }[p];
  g += `<g opacity=".55"><path d="M${b.x - b.k * 0.75},${b.y + b.k * 1.9} Q${b.x - b.k * 0.7},${b.y + b.k * 0.7} ${b.x},${b.y + b.k * 0.6} Q${b.x + b.k * 0.7},${b.y + b.k * 0.7} ${b.x + b.k * 0.75},${b.y + b.k * 1.9}Z" fill="#888" stroke="#fff" stroke-width="3"/><ellipse cx="${b.x}" cy="${b.y}" rx="${b.k * 0.4}" ry="${b.k * 0.5}" fill="${col}" stroke="#fff" stroke-width="3"/></g>`; } return g; };
let CELL = 0;
export function frame(view, t = 0, st = {}, withOvals = true) {
  DR.resetIds(); for (let i = 0, k = CELL++ * 4000; i < k; i++) DR.uid();   // ids unique across the cells of one sheet (a real frame is alone in its svg) const v = DP.VIEWS[view]; DR.mood(v.mood === "lamp" ? "lamp" : v.mood);
  const Y = yard(view, t, { ...(VIEW_ST[view] ?? {}), ...st });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><defs></defs>${DR.defs()}<g>${Y.back}${Y.mid ?? ""}${withOvals ? ovals(view) : ""}${Y.front}${Y.over ?? ""}</g>${DR.grade()}${DR.vignette()}${DR.grain(7)}</svg>`;
}
async function shot(svgs, cols, cw, ch, out) {
  const rows = Math.ceil(svgs.length / cols), Wd = cols * (cw + 2), Hd = rows * (ch + 2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Wd, height: Hd } });
  const body = svgs.map((s, i) => `<div style="position:absolute;left:${(i % cols) * (cw + 2)}px;top:${Math.floor(i / cols) * (ch + 2)}px;width:${cw}px;height:${ch}px;overflow:hidden">${s.replace(/width="1080" height="1920"/, `width="${cw}" height="${ch}"`)}</div>`).join("");
  await p.setContent(`<body style="margin:0;background:#000">${body}</body>`); await p.screenshot({ path: out, type: "jpeg", quality: 88 }); await b.close(); console.log(out, Wd, "x", Hd);
}
const [, , mode, out, arg, arg2] = process.argv;
if (mode === "grave") {
  const cells = [["open", {}], ["closing", { u: 0.3 }], ["closing", { u: 0.6 }], ["closing", { u: 1 }], ["closed", {}], ["lifting", { u: 0.2 }], ["lifting", { u: 0.7, hand: 0.4 }], ["lifting", { u: 1, hand: 1 }], ["openAgain", {}]].map(([s, st]) => { DR.resetIds(); for (let i = 0, k = CELL++ * 4000; i < k; i++) DR.uid(); DR.mood("cold"); const g = grave(s, { ...st, t: 0.4 });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 1380 1080 640" width="1080" height="1920">${DR.defs()}<rect x="-60" y="1300" width="1200" height="800" fill="${DR.M.snow}"/>${g.back}${g.front}<text x="40" y="1440" font-size="60" fill="#fff">${s} ${JSON.stringify(st)}</text></svg>`; });
  await shot(cells, 3, 396, 235, out);
} else if (mode === "edge") {
  const cells = [0, 0.5, 1].map((u) => { DR.resetIds(); for (let i = 0, k = CELL++ * 4000; i < k; i++) DR.uid(); DR.mood("cold"); const g = grave("edge", { u, t: 0.5 }); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${DR.defs()}<rect x="-60" y="-60" width="1200" height="2040" fill="${DR.M.snow}"/>${g.back}${g.cloth}${g.front}<text x="40" y="200" font-size="70" fill="#fff">edge u=${u}</text></svg>`; });
  await shot(cells, 3, 396, 704, out);
} else if (mode === "sheet") {
  await shot(Object.keys(DP.VIEWS).filter((k) => DP.VIEWS[k].set === "yard").map((k) => frame(k, 1.3)), 5, 224, 398, out);
} else if (mode === "multi") {
  await shot([arg, arg2, ...process.argv.slice(6)].filter(Boolean).slice(0, 4).map((k) => frame(k.split(":")[0], 1.3, JSON.parse(k.includes(":") ? k.slice(k.indexOf(":") + 1) : "{}"), true)), 4, 296, 527, out);
} else if (mode === "view") {
  await shot([frame(arg, Number(arg2 ?? 1.3))], 1, 810, 1440, out);
} else if (mode === "key") {
  const k4 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><rect width="1080" height="1920" fill="#121955"/><image href="data:image/jpeg;base64,${readFileSync("storyboards/series/legend/dark-river/design/ref/key-I4.jpg").toString("base64")}" y="140" width="1080" height="1920"/></svg>`;
  const k8 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><image href="data:image/jpeg;base64,${readFileSync("storyboards/series/legend/dark-river/design/ref/key-I8.jpg").toString("base64")}" width="1080" height="1920"/></svg>`;
  await shot([frame("PORCH", 1.3, {}, false), k4, frame("LAST", 1.3, {}, false), k8], 4, 296, 527, out);
} else if (mode === "strip") {
  const v = arg ?? "BELL"; await shot(Array.from({ length: 6 }, (_, i) => frame(v, 0.2 + i / 6, {}, false)), 6, 196, 348, out);
} else if (mode === "size") {
  for (const k of Object.keys(DP.VIEWS).filter((k) => DP.VIEWS[k].set === "yard")) { DR.resetIds(); DR.mood("cold"); const Y = yard(k, 1.3, VIEW_ST[k] ?? {}), raw = (Y.back + (Y.mid ?? "") + Y.front + (Y.over ?? "")), cp = DR.compact(raw); console.log(k.padEnd(7), Math.round(raw.length / 1024), "KB raw", Math.round(cp.length / 1024), "KB compact"); }
}

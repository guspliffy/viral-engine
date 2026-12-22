// Proof of set A (legend-ug-yard.mjs), brief S1. USAGE (from the repo root):
//   node tools/svg2d/lib/legend-ug-yard-proof.mjs view  out.jpg VIEW[:{json st}] [t] [w]    one view, w px wide (default 540), ovals at the anchors
//   node tools/svg2d/lib/legend-ug-yard-proof.mjs multi out.jpg w cols V1 V2:{json} ...      several cells (a cell may carry "t": seconds)
//   node tools/svg2d/lib/legend-ug-yard-proof.mjs views out.jpg                              every view, 6 across
//   node tools/svg2d/lib/legend-ug-yard-proof.mjs key   out.jpg SIDE key-I1.jpg              the view beside its key, same size (noovals)
//   node tools/svg2d/lib/legend-ug-yard-proof.mjs moves out.jpg                              sink, gate, 3A run, 6 cells each
//   node tools/svg2d/lib/legend-ug-yard-proof.mjs size                                       KB per view + mean light + share of near-black
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import * as UG from "./legend-ug-look.mjs";
import * as UP from "./legend-ug-plan.mjs";
import { yard, VIEW_NAMES } from "./legend-ug-yard.mjs";
const { chromium } = createRequire(import.meta.url)(process.env.PW || "/opt/node-tools/node_modules/playwright");
const REF = "storyboards/series/legend/unquiet-grave/design/ref/", COL = { t: "#d9a06a", r: "#c4c0c0", n: "#e8d6a8" };
const oval = (b, p) => `<g opacity=".8" transform="rotate(${b.roll ?? 0} ${b.x} ${b.y})"><ellipse cx="${b.x}" cy="${b.y}" rx="${b.k * 0.39}" ry="${b.k * 0.5}" fill="${COL[p]}" stroke="#222" stroke-width="4"/></g>`;
let CELL = 0;
export function frame(view, st = {}, ov = true) {
  UG.resetIds(); for (let i = 0, k = CELL++ * 3000; i < k; i++) UG.uid(); const t = st.t ?? 1.3; UG.mood(st.mood ?? (UP.VIEWS[view].mood.startsWith("tender") ? "tender" : "cold"));
  const Y = yard(view, t, st), a = Y.at, P = (k, p = k[0]) => (ov && st.ov !== 0 && a[k]?.k ? oval(a[k], p) : ""); let who = P("t") + P("n"), r = view === "CUT" && st.closed ? "" : P("r"); if (view === "CUT" && st.closed) who = P("t15", "t") + P("r15", "r"); if (view === "LOW") r = P("r0", "r");
  if (Y.sink) r = `<g clip-path="${Y.sink.clip}">${r}</g>`; const body = view === "GATE" ? Y.back + P("n") + Y.mid + P("t") + Y.front + Y.over : Y.back + r + (Y.mid ?? "") + who + Y.front + (Y.over ?? "");
  const tr = st.camY ? ` transform="translate(0 ${st.camY})"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${UG.defs()}<g${tr}>${body}</g>${UG.grade()}${UG.vignette()}${UG.grain(7)}</svg>`;
}
const imgCell = (f) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}" width="1080" height="1920"/></svg>`;
async function shot(svgs, cols, cw, out) {
  const ch = Math.round(cw * 16 / 9), rows = Math.ceil(svgs.length / cols), Wd = cols * (cw + 2), Hd = rows * (ch + 2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Wd, height: Hd } });
  await p.setContent(`<body style="margin:0;background:#000">${svgs.map((s, i) => `<div style="position:absolute;left:${(i % cols) * (cw + 2)}px;top:${Math.floor(i / cols) * (ch + 2)}px;width:${cw}px;height:${ch}px;overflow:hidden">${s.replace(/width="1080" height="1920"/, `width="${cw}" height="${ch}"`)}</div>`).join("")}</body>`); await p.screenshot({ path: out, type: "jpeg", quality: 88 }); await b.close(); console.log(out, Wd, "x", Hd);
}
const cell = (s, ov = true) => { const i = s.indexOf(":"); return i < 0 ? frame(s, {}, ov) : frame(s.slice(0, i), JSON.parse(s.slice(i + 1)), ov); };
const [, , mode, out, ...A] = process.argv;
if (mode === "view") { const s = A[0], t = A[1]; await shot([cell(t && !s.includes(":") ? `${s}:{"t":${t}}` : s)], 1, Number(A[2] ?? 540), out); }
else if (mode === "multi") await shot(A.slice(2).map((s) => cell(s)), Number(A[1]), Number(A[0]), out);
else if (mode === "views") await shot(["SIDE", "TOP", "HANDIN", "TWO", "CUT", 'CUT:{"closed":1,"mood":"cold"}', "KISS", 'KISS:{"night":2,"mood":"cold"}', 'KISS:{"night":3,"mood":"cold"}', "SINK", "TOMFACE", "UNDER", "COAT", "NELL", "BEAMS", "SLEEVE", "GATE", 'GATE:{"gate":0}', "STONETOP", "ONIONEYES", "LOW", "CRAWL", 'CRAWL:{"foot":0.7,"push":1}', 'TOP:{"mood":"cold"}'].map((s) => cell(s)), 8, 148, out);
else if (mode === "key") await shot([cell(A[0], false), imgCell(A[1])], 2, 598, out);
else if (mode === "moves") await shot([0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => frame("SINK", { sink: u, t: 1 + u })).concat([0, 0.25, 0.5, 0.75, 0.95, 1].map((u) => frame("GATE", { gate: u, t: 1 + u * 0.5, lantern: { x: 860 - 40 * u, y: 1330 } }))).concat([0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => frame("TOP", { run: 1, camY: -900 * u, t: 1 + u }))), 6, 196, out);
else if (mode === "size") for (const k of VIEW_NAMES) { UG.resetIds(); UG.mood("cold"); const Y = yard(k, 1.3, k === "TOP" ? { run: 1 } : {}); console.log(k.padEnd(10), Math.round((Y.back + Y.mid + Y.front + Y.over).length / 1024), "KB"); }

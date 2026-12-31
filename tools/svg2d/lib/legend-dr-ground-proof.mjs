// Proof for the ground of Dark River (legend-dr-ground.mjs in the sets ride + yard). L1, 22 Dec 2026.
//   node tools/svg2d/lib/legend-dr-ground-proof.mjs shot <dir> VIEW[:{json st}[@t]] ...    one 540x960 png per view (mood from the plan), prints KB
//   node tools/svg2d/lib/legend-dr-ground-proof.mjs strip <out.jpg> VIEW[:{json}] t0 fps   6 cells
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)(process.env.PW || "/opt/node-tools/node_modules/playwright");
import * as DR from "./legend-dr-look.mjs"; import * as DP from "./legend-dr-plan.mjs"; import { ride } from "./legend-dr-ride.mjs"; import { yard } from "./legend-dr-yard.mjs";
let CELL = 0;
export function frame(view, t = 1.2, st = {}) {
  DR.resetIds(); for (let i = 0, k = CELL++ * 3000; i < k; i++) DR.uid(); const V = DP.VIEWS[view]; DR.mood(V.mood); const S = (V.set === "ride" ? ride : yard)(view, t, st);
  const parts = S.back + (S.mid ?? "") + S.front + (S.over ?? ""); return { kb: Math.round(DR.compact(parts).length / 1024), svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${DR.defs()}<g>${parts}</g>${DR.grade()}${DR.vignette()}${DR.grain(7)}</svg>` };
}
const parse = (a) => { const m = a.match(/^(\w+)(?::(\{.*\}))?(?:@([\d.]+))?$/); return { v: m[1], st: m[2] ? JSON.parse(m[2]) : {}, t: Number(m[3] ?? 1.2) }; };
const [, , mode, out, ...rest] = process.argv;
if (mode) {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 540, height: 960 } });
  if (mode === "shot") { fs.mkdirSync(out, { recursive: true }); for (const a of rest) { const q = parse(a), f = frame(q.v, q.t, q.st); await p.setContent(`<body style="margin:0;background:#000">${f.svg.replace('width="1080" height="1920"', 'width="540" height="960"')}</body>`); const nm = a.replace(/[^\w]+/g, "_"); await p.screenshot({ path: `${out}/${nm}.png` }); console.log(nm, f.kb, "KB"); } }
  else { const q = parse(rest[0]), t0 = Number(rest[1] ?? 1), fps = Number(rest[2] ?? 6); await p.setViewportSize({ width: 6 * 196, height: 348 }); await p.setContent(`<body style="margin:0;display:flex;gap:2px;background:#000">${Array.from({ length: 6 }, (_, i) => { const st = { ...q.st }; for (const k in st) if (Array.isArray(st[k])) st[k] = st[k][0] + (st[k][1] - st[k][0]) * i / 5; return frame(q.v, t0 + i / fps, st).svg.replace('width="1080" height="1920"', 'width="194" height="345"'); }).join("")}</body>`); await p.screenshot({ path: out, type: "jpeg", quality: 88 }); }
  await b.close();
}

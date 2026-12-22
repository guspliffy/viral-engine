// Proof of the churchyard scenes (composer SB). From the repo root:
//   node storyboards/series/legend/dark-river/proof/scene-yard.mjs sheet | sheet2 | key | strip13 | strip24 [--out dir]     at t1,t2,.. [cols] [cell w]     size
// The file is also a small board (TIMELINE, draw(T)) for limbgate / headcheck: only the yard shots, one after the other.
import { createRequire } from "node:module"; import { readFileSync } from "node:fs"; import { execFileSync } from "node:child_process";
import * as DR from "../../../../../tools/svg2d/lib/legend-dr-look.mjs"; import { draw as scene } from "../../../../../tools/svg2d/lib/legend-dr-scene-yard.mjs";
const DIR = new URL("..", import.meta.url).pathname, TIM = JSON.parse(readFileSync(DIR + "timing.json")), clamp = (v) => Math.max(0, Math.min(1, v));
const PARTS = []; for (const [n, fr] of [[11], [12], [13, "A"], [13, "B"], [13, "C"], [14], [15, "A"], [15, "B"], [16, "B"], [18, "B"], [21, "A"], [21, "B"], [21, "C"], [22], [24]]) { const s = TIM.shots.find((q) => q.shot === n), f = fr && s.framings.find((q) => q[0] === fr); PARTS.push({ n, fr: fr ?? null, a: f ? f[1] : s.t0, b: f ? f[2] : s.t1, s0: s.t0, s1: s.t1 }); }
function talk(id, t) { const w = TIM.lines[id].words.find((q) => t >= q[1] - 0.02 && t <= q[2] + 0.02); if (!w || t > TIM.lines[id].voEnd) return 0; const p = (t - w[1]) / Math.max(0.05, w[2] - w[1]); return 0.55 + 0.45 * (0.5 + 0.5 * Math.cos(p * TauN(w))); }
const TauN = (w) => 2 * Math.PI * Math.max(1, Math.round((w[2] - w[1]) / 0.25 * 3));
let CELL = 0;
export function frame(t, cell = false) { const p = PARTS.find((q) => t >= q.a - 1e-9 && t < q.b - 1e-9) ?? PARTS[PARTS.length - 1]; DR.resetIds(); if (cell) for (let i = 0, k = CELL++ * 3000; i < k; i++) DR.uid(); DR.mood("cold");
  const x = { shot: p.n, t0: p.s0, t1: p.s1, u: clamp((t - p.s0) / (p.s1 - p.s0)), framing: p.fr, f0: p.a, f1: p.b, cues: TIM.cues, talk, mood: "cold" };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${DR.defs()}${scene(p.n, t, x)}${DR.grade()}${DR.vignette()}${DR.grain(p.n)}</svg>`; }
export const TIMELINE = []; { let a = 0; for (const p of PARTS) { TIMELINE.push({ id: `S${p.n}${p.fr ?? ""}`, at: a, end: a + p.b - p.a, p }); a += p.b - p.a; } }
export const draw = (T) => { const s = TIMELINE[Math.max(0, TIMELINE.findLastIndex((q) => T >= q.at - 1e-9))]; return frame(Math.min(s.p.b - 1e-4, s.p.a + T - s.at)); };
if (process.argv[1]?.endsWith("scene-yard.mjs")) {
  const av = process.argv.slice(2), oi = av.indexOf("--out"), out = oi >= 0 ? av.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/dark-river/sheets", mode = av[0];
  if (mode === "size") { let mx = 0; for (const p of PARTS) { const L = [0.05, 0.5, 0.95].map((u) => Math.round(frame(p.a + (p.b - p.a) * u).length / 1024)); mx = Math.max(mx, ...L); console.log(p.n + (p.fr ?? ""), L.join(" "), "KB"); } console.log("max", mx); process.exit(0); }
  const { chromium } = createRequire(import.meta.url)(process.env.PW || "/opt/node-tools/node_modules/playwright"), b = await chromium.launch();
  const sheet = async (cells, cols, cw, name) => { const ch = Math.round(cw * 16 / 9), W = cols * (cw + 3), H = Math.ceil(cells.length / cols) * (ch + 3), pg = await b.newPage({ viewport: { width: W, height: H } });
    await pg.setContent(`<body style="margin:0;background:#000">` + cells.map((c, i) => `<div style="position:absolute;left:${i % cols * (cw + 3)}px;top:${Math.floor(i / cols) * (ch + 3)}px;width:${cw}px;height:${ch}px;overflow:hidden">${typeof c === "number" ? frame(c, true).replace('width="1080" height="1920"', `width="${cw}" height="${ch}"`) : `<img src="${c}" style="width:${cw}px">`}<b style="position:absolute;left:4px;top:2px;color:#fff;font:12px Arial">${typeof c === "number" ? c.toFixed(2) : "key"}</b></div>`).join("")); await pg.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: 86 }); await pg.close(); console.log(`${out}/${name}.jpg`, W, H); };
  const TT = [30.55, 31.4, 32.6, 33.05, 33.6, 35.0, 35.45, 36.05, 36.6, 37.2, 37.95, 38.4, 39.0, 39.45, 40.1, 41.5, 41.75, 42.8, 43.8, 44.5, 45.4, 47.4, 49.45, 55.15, 56.45, 69.66, 70.8, 71.85, 72.3, 73.2, 73.6, 74.1, 74.8, 75.1, 76.3, 77.4, 78.8, 83.7, 84.4, 85.9];
  const strip = (a, m = 10) => Array.from({ length: m }, (_, i) => a + i / 12);
  if (mode === "sheet") { await sheet(TT.slice(0, 21), 7, 168, "scene-yard"); await sheet(TT.slice(21), 7, 168, "scene-yard-2"); }
  else if (mode === "key") await sheet([32.4, "data:image/jpeg;base64," + readFileSync(DIR + "design/ref/key-I4.jpg").toString("base64")], 2, 590, "scene-yard-key");
  else if (mode === "strip") { await sheet(strip(36.42), 5, 236, "scene-yard-strip-13B"); await sheet(strip(38.7), 5, 236, "scene-yard-strip-13C"); await sheet(strip(84.7), 5, 236, "scene-yard-strip-24"); }
  else if (mode === "at") await sheet(av[1].split(",").map(Number), +(av[2] ?? 4), +(av[3] ?? 290), av[4] ?? "at");
  await b.close();
}

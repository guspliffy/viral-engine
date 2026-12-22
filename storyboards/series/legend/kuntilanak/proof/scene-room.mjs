// SB proof board: shots 8-11, 11b, 16, 17, 19-28 back to back on their real board times, without captions.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/kuntilanak/proof/scene-room.mjs --every 0.1        node storyboards/series/legend/kuntilanak/proof/scene-room.mjs [sheets | keys | strips | kb] [--out dir]
import { createRequire } from "node:module";
import { readFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as KU from "../../../../../tools/svg2d/lib/legend-kun-look.mjs";
import * as SR from "../../../../../tools/svg2d/lib/legend-kun-scene-room.mjs";
import * as Bd from "../board.mjs";
export const W = 1080, H = 1920, FPS = 30, HEAD = "", SUBS = [];
const REAL = SR.SHOTS.map((n) => { const s = Bd.TIMELINE.find((q) => q.id === "S" + String(n).padStart(2, "0")); return { n, a: s.at, b: s.end }; });
let t0 = 0; export const TIMELINE = REAL.map((r) => { const d = r.b - r.a, s = { id: "S" + String(r.n).padStart(2, "0"), at: t0, start: t0, end: t0 + d, t0, t1: t0 + d, dur: d, off: r.a - t0 }; t0 += d; return s; }); export const DUR = t0;
// one frame at REAL board time
export const frameAt = (T) => { const x = Bd.kitAt(T); KU.resetIds(); KU.mood(x.mood, x.moodB, x.moodU); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${KU.defs()}${SR.shot(x.shot, T, x)}${KU.grade()}${KU.vignette()}${KU.grain(typeof x.shot === "number" ? x.shot : 11.5)}</svg>`; };
export const draw = (t) => { const s = TIMELINE.find((q) => t < q.t1 - 1e-6) ?? TIMELINE[TIMELINE.length - 1]; return frameAt(Math.min(Math.max(t + s.off, s.at + s.off + 1e-4), s.end + s.off - 2e-3)); };
export async function sheet(cells, file, { cols = 6, cw = 196, vb = [0, 0, 1080, 1920] } = {}) {   // cells: board times or key names
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), ch = Math.round(cw * vb[3] / vb[2]), p = await b.newPage({ viewport: { width: cw, height: ch } }), out = [];
  for (const c of cells) { if (typeof c === "string") { out.push(["data:image/jpeg;base64," + readFileSync(`/home/user/viral-engine/storyboards/series/legend/kuntilanak/design/ref/${c}.jpg`).toString("base64"), c]); continue; }
    await p.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${cw}px;height:${ch}px}</style>${frameAt(c).replace('viewBox="0 0 1080 1920"', `viewBox="${vb.join(" ")}"`)}</body>`); out.push(["data:image/png;base64," + (await p.screenshot()).toString("base64"), `${Bd.kitAt(c).shot} · ${c.toFixed(2)}`]); }
  await p.setViewportSize({ width: cols * (cw + 4), height: Math.ceil(out.length / cols) * (ch + 4) });
  await p.setContent(`<body style="margin:0;background:#1c1424;font:12px sans-serif;color:#fff;display:flex;flex-wrap:wrap">${out.map(([u, l]) => `<div style="position:relative;margin:2px;width:${cw}px;height:${ch}px"><img src="${u}" style="width:100%;height:100%;object-fit:cover"><b style="position:absolute;left:4px;top:3px">${l}</b></div>`).join("")}</body>`); await p.screenshot({ path: file, type: "jpeg", quality: 86 }); await b.close();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), out = oi >= 0 ? a.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/kuntilanak/sheets", all = !a.length; mkdirSync(out, { recursive: true });
  if (all || a.includes("sheets")) { await sheet([18.2, 18.6, 19.6, 20.7, 22.0, 23.5, 25.55, 26.35, 27.6, 28.9, 29.9, 30.12, 30.7, 31.4, 32.5, 33.8, 45.7, 46.8], `${out}/scene-room-1.jpg`); await sheet([48.4, 49.2, 49.9, 51.0, 53.95, 54.6, 55.7, 56.1, 57.4, 59.4, 60.6, 61.2, 63.3, 65.9, 69.2, 71.9, 73.0, 76.5], `${out}/scene-room-2.jpg`); }
  if (all || a.includes("keys")) { await sheet([46.55, "key-I5"], `${out}/scene-key-I5.jpg`, { cols: 2, cw: 590 }); await sheet([73.0, "key-I8", "key-I8.try1"], `${out}/scene-key-I8.jpg`, { cols: 3, cw: 390 }); }
  if (all || a.includes("strips")) { const v = [0, 560, 1080, 1300], F = (s, n, f = 2.5) => Array.from({ length: n }, (_, i) => s + i * f / 30); await sheet([...F(45.7, 9), ...F(46.6, 9), ...F(47.5, 9)], `${out}/scene-strip-16.jpg`, { cols: 9, cw: 129, vb: v }); await sheet(F(74.5, 20), `${out}/scene-strip-28.jpg`, { cols: 10, cw: 116, vb: [0, 300, 1080, 1560] }); }
  if (all || a.includes("kb")) for (const s of TIMELINE) { let m = 0, at = 0; for (let t = s.t0; t < s.t1; t += 0.2) { const l = draw(t).length; if (l > m) { m = l; at = t + s.off; } } console.log(s.id, Math.round(m / 1024) + " KB at", at.toFixed(1)); }
}

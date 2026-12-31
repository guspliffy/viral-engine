// SA proof board: shots 1-7, 12-15, 18, 29-33 as they stand in the film (real times).   Sheets: node .../proof/scene-mat.mjs [1 | 2 | keys | motion | at <shot:t ...>] [--out dir]
// Gates: node tools/svg2d/limbgate.mjs storyboards/series/legend/kuntilanak/proof/scene-mat.mjs ; node tools/svg2d/headcheck.mjs (same)
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as KU from "../../../../../tools/svg2d/lib/legend-kun-look.mjs";
import * as SM from "../../../../../tools/svg2d/lib/legend-kun-scene-mat.mjs";
const DIR = "/home/user/viral-engine/storyboards/series/legend/kuntilanak", TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8"));
export const W = 1080, H = 1920, FPS = 30, HEAD = "", SUBS = [];
const SH = TIM.shots.filter((s) => SM.SHOTS.includes(s.shot)), CUTS = { 7: [16.4], 15: [43.9] };
export const T = Object.fromEntries(SH.map((s) => [s.shot, s.t0]));
const parts = SH.flatMap((s) => { const c = [s.t0, ...(CUTS[s.shot] ?? []), s.t1]; return c.slice(1).map((b, i) => ({ n: s.shot, id: `S${String(s.shot).padStart(2, "0")}${c.length > 2 ? "AB"[i] : ""}`, a: c[i], b })); });
let q0 = 0; export const TIMELINE = parts.map((p) => { const d = p.b - p.a, o = { ...p, at: q0, start: q0, end: q0 + d, t0: q0, t1: q0 + d, dur: d }; q0 += d; return o; }); export const DUR = q0;
const talk = (id, t) => { const l = TIM.lines[id]; if (!l || t > l.voEnd) return 0; for (const [, a, b] of l.words) if (t >= a && t <= b) return 0.55 + 0.45 * (0.5 + 0.5 * Math.cos((t - a) / Math.max(0.05, b - a) * 6.283 * Math.max(1, Math.round((b - a) / 0.09)))); return 0; };
export const X = { talk, cues: TIM.cues };
export function shotFrame(n, t, root = 'width="1080" height="1920"') { if (!globalThis.KEEPIDS) KU.resetIds(); KU.mood(...SM.moodOf(n, t)); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" ${root}>${KU.defs()}${SM.draw(n, t, X)}${KU.grade()}${KU.vignette()}${KU.grain(n)}</svg>`; }
export const draw = (t) => { const s = TIMELINE.find((q) => t < q.t1 - 1e-9) ?? TIMELINE[TIMELINE.length - 1]; return shotFrame(s.n, Math.min(s.a + (t - s.t0), s.b - 1e-6)); };
const key = (n) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(`${DIR}/design/ref/${n}.jpg`).toString("base64")}" width="1080" height="1920"/></svg>`;
// each cell is its own page picture (ids stay apart); then one contact sheet
export async function sheet(cells, cols, cw, file) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch(), ch = Math.round(cw * 16 / 9), pics = [];
  const pg = await b.newPage({ viewport: { width: cw, height: ch } });
  for (const [lab, svg] of cells) { await pg.setContent(`<body style="margin:0;background:#000"><style>body>svg{display:block;width:${cw}px;height:${ch}px}</style>${svg}</body>`); pics.push([lab, (await pg.screenshot({ type: "jpeg", quality: 92 })).toString("base64"), Math.round(svg.length / 1024)]); }
  const rows = Math.ceil(pics.length / cols), w = cols * (cw + 4), h = rows * (ch + 22), p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0;background:#1c1424;font:13px sans-serif;color:#eee">` + pics.map(([l, d, kb], i) => `<div style="position:absolute;left:${(i % cols) * (cw + 4)}px;top:${Math.floor(i / cols) * (ch + 22)}px"><div style="height:18px;padding-left:4px">${l}${cw > 150 && kb > 20 ? ` ${kb} KB` : ""}</div><img src="data:image/jpeg;base64,${d}" width="${cw}" height="${ch}"/></div>`).join("") + `</body>`);
  await p.screenshot({ path: file, type: "jpeg", quality: 88 }); await b.close(); console.log(file, w, h, "KB", pics.map((v) => v[2]).join(" "));
}
const KT = { 1: [0, 1.2, 2.3], 2: [2.75, 3.3, 4.4], 3: [4.7, 5.6, 6.7], 4: [7.2, 7.8, 9.2], 5: [10.1, 10.65, 11.6], 6: [12.3, 13.2, 14.4], 7: [14.9, 16.1, 17.2], 12: [34.9, 35.6, 36.3], 13: [36.75, 38.1, 38.9, 39.6], 14: [39.9, 40.85, 41.7], 15: [42.3, 43.4, 44.5, 45.2], 18: [52.2, 52.6, 53.4], 29: [77.6, 78.15, 78.7], 30: [79.5, 80.4, 81.3], 31: [81.8, 82.3, 83.0], 32: [83.35, 84.4, 85.5, 86.1], 33: [86.2, 87.6, 88.7] };
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), out = oi >= 0 ? a.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/kuntilanak/sheets"; mkdirSync(out, { recursive: true });
  const cells = (L) => L.flatMap((n) => KT[n].map((t) => [`S${n} ${t}`, shotFrame(n, t)])), strip = (n, t0, N) => Array.from({ length: N }, (_, i) => [`S${n} ${(t0 + i / 12).toFixed(2)}`, shotFrame(n, t0 + i / 12)]);
  for (const c of a.length && a[0] !== "at" ? a : a[0] === "at" ? [] : ["1", "2", "keys", "motion"]) {
    if (c === "1") await sheet(cells([1, 2, 3, 4, 5, 6, 7, 12]), 6, 156, `${out}/scene-mat-1.jpg`);
    if (c === "2") { await sheet(cells([13, 14, 15, 18]), 6, 196, `${out}/scene-mat-2.jpg`); await sheet(cells([29, 30, 31, 32, 33]), 6, 196, `${out}/scene-mat-3.jpg`); }
    if (c === "keys") { await sheet([["shot 1, t 0", shotFrame(1, 0)], ["key-I1", key("key-I1")]], 2, 590, `${out}/scene-key-I1.jpg`); await sheet([["shot 33, 87.9", shotFrame(33, 87.9)], ["key-I9", key("key-I9")]], 2, 590, `${out}/scene-key-I9.jpg`); }
    if (c === "motion") await sheet([...strip(2, 2.95, 10), ...strip(2, 3.79, 8), ...strip(12, 35.35, 10)], 10, 116, `${out}/scene-mat-motion.jpg`);
  }
  if (a[0] === "at") await sheet(a.slice(1).map((v) => { const [n, t] = v.split(":").map(Number); return [`S${n} ${t}`, shotFrame(n, t)]; }), Math.min(4, a.length - 1), Math.floor(1500 / Math.min(4, a.length - 1)), `${out}/at.jpg`);
}

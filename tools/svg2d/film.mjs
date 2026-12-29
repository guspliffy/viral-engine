// The whole film as contact sheets straight from the board's code, before any render (21 Dec 2026, Kuntilanak: 267 frames in 15 s).
//   node tools/svg2d/film.mjs <board.mjs> <out prefix> [--fps 3] [--from 0] [--to DUR] [--w 147] [--cols 8] [--rows 4] [--part 0/1] [--at 0.02,23B:.5] [--crop x,y,w,h]
// Writes <prefix>-00.jpg, -01.jpg ... with the board time on every cell (default sheet 1192 x 1052 px). Whole film: run parts 0/4 .. 3/4
// at the same time. A move: --fps 12 --from a --to b. strips.mjs does the same from a finished video.
// --at: only these board times, on one sheet (22 Dec 2026, Jiangshi: both composers and the director each wrote their own script for single
// frames and crops). A moment can also be named by its shot, so it stays right when the timing moves: --at 21:.5 = the middle of shot 21,
// 23B:.9 = near the end of its second picture (pictures inside a shot = the board's CUTS; 29 Dec 2026, La Planchada). --crop: a part of the 1080x1920 picture, blown up to --w (a face: --at 0.02 --w 700 --crop 100,800,500,500).
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve, dirname } from "node:path";
import { mkdirSync } from "node:fs";

// cell times: the middle of every 1/fps step, so a cell never lands on a cut. Pure, for the selftest.
export function times(from, to, fps) { const T = []; for (let i = 0; ; i++) { const t = from + (i + 0.5) / fps; if (t >= to) return T; T.push(+t.toFixed(4)); } }
// "0.02,36.6" -> [0.02, 36.6]; anything that is not a list of numbers >= 0 -> null
export function list(v, n = 0) { const L = String(v).split(",").map((q) => (q.trim() === "" ? NaN : +q)); return L.every((q) => Number.isFinite(q) && q >= 0) && (!n || L.length === n) ? L : null; }
// "0.02,21:.5,23B:.9" -> board times; a wrong name -> an Error that says which one. shots = TIMELINE [{ id: "S23", at, end }], cuts = CUTS [seconds]
export function moments(v, shots = [], cuts = []) {
  return String(v).split(",").map((q) => {
    q = q.trim(); if (q !== "" && Number.isFinite(+q) && +q >= 0) return +q;
    const m = /^(?:[Ss]0*)?(\d+)([A-Z]?):(0?\.\d+|0|1)$/.exec(q); if (!m) throw new Error(`"${q}" is no time and no shot name like 23B:.5`);
    const s = shots.find((x) => +/(\d+)/.exec(String(x.id))?.[1] === +m[1]); if (!s) throw new Error(`"${q}": the board has no shot ${m[1]}`);
    const e = [s.at, ...cuts.filter((c) => c > s.at + 1e-6 && c < s.end - 1e-6).sort((a, b) => a - b), s.end], i = m[2] ? m[2].charCodeAt(0) - 65 : 0;
    if (i > e.length - 2) throw new Error(`"${q}": shot ${m[1]} has only ${e.length - 1} picture(s)`);
    const a = e[i], b = m[2] ? e[i + 1] : s.end; return +Math.min(a + (b - a) * +m[3], b - 1e-3).toFixed(4);
  });
}
// sheets of n cells; part p of q takes every q-th sheet
export function sheets(T, n, p = 0, q = 1) { const S = []; for (let s = 0; s * n < T.length; s++) if (s % q === p) S.push({ s, T: T.slice(s * n, s * n + n) }); return S; }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), pos = [], o = { fps: 3, from: 0, to: null, w: 147, cols: 8, rows: 4, part: "0/1", at: null, crop: null };
  for (let i = 0; i < a.length; i++) if (a[i].startsWith("--")) { const k = a[i].slice(2), v = a[++i]; if (!(k in o) || v === undefined) { console.error(`film: unknown or empty flag --${k}`); process.exit(2); } o[k] = k === "part" ? v : k === "at" ? v : k === "crop" ? list(v, 4) ?? NaN : +v; } else pos.push(a[i]);
  const [p, q] = o.part.split("/").map(Number), nums = [o.fps, o.w, o.cols, o.rows];
  if (pos.length !== 2 || nums.some((v) => !(v > 0)) || !(q > 0) || !(p >= 0 && p < q) || Number.isNaN(o.crop) || (o.crop && !(o.crop[2] > 0 && o.crop[3] > 0))) { console.error("usage: film.mjs <board.mjs> <out prefix> [--fps 3] [--from s] [--to s] [--w 147] [--cols 8] [--rows 4] [--part 0/1] [--at 0.02,23B:.5] [--crop x,y,w,h]"); process.exit(2); }
  const B = await import(pathToFileURL(resolve(pos[0])).href), W = B.W ?? 1080, H = B.H ?? 1920, [cx, cy, cw, ch] = o.crop ?? [0, 0, W, H], w = o.w, k = w / cw, h = Math.round(ch * k);
  if (o.at !== null) try { o.at = moments(o.at, B.TIMELINE, B.CUTS); } catch (e) { console.error(`film: --at ${e.message}`); process.exit(2); }
  if (o.at) { o.cols = Math.min(o.cols, o.at.length); o.rows = Math.ceil(o.at.length / o.cols); }   // one sheet, no empty cells
  mkdirSync(dirname(resolve(pos[1])), { recursive: true });
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: w, height: h } }), sh = await b.newPage({ viewport: { width: o.cols * (w + 2), height: o.rows * (h + 2) } });
  const S = sheets(o.at ?? times(o.from, o.to ?? B.DUR, o.fps), o.cols * o.rows, p, q);
  for (const { s, T } of S) {
    const c = [];
    for (const t of T) { await pg.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${W * k}px;height:${H * k}px;margin:${-cy * k}px 0 0 ${-cx * k}px}body{overflow:hidden}</style>${B.HEAD ?? ""}${B.draw(t)}</body>`); c.push([(await pg.screenshot({ type: "jpeg", quality: 88 })).toString("base64"), t]); }
    await sh.setContent(`<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;align-content:flex-start;font:11px sans-serif;color:#fff">${c.map(([u, t]) => `<div style="position:relative;margin:1px;width:${w}px;height:${h}px"><img src="data:image/jpeg;base64,${u}" width=${w} height=${h}><b style="position:absolute;left:2px;top:1px;background:#000a">${t.toFixed(2)}</b></div>`).join("")}</body>`);
    await sh.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    await sh.screenshot({ path: `${pos[1]}-${String(s).padStart(2, "0")}.jpg`, type: "jpeg", quality: 80 });
  }
  await b.close(); console.log(`film: ${S.length} sheet(s) -> ${pos[1]}-NN.jpg`);
}

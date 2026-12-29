// Does the drawing cover the whole picture? A set that ends too early leaves a white strip or a hole nobody drew (29 Dec 2026, The Yellow
// Weasel: a white strip under the door in three close-ups, found by eye only; purecheck, framecheck and limbgate all passed).
//   node tools/svg2d/gapcheck.mjs <board.mjs> [--fps 3] [--min 0.05] [--part 0/1]
// Whole film: run parts 0/4 .. 3/4 at the same time (~25 s for a 100 s board on 4 cores). Draws the board small (108x192) on a page that is pure magenta and counts the pixels where the magenta still shows.
// GAP  t  how much of the picture is bare, and where (x and y in % of the picture). Under --min % is ignored. Exit 1 when there is a gap.
// A board that paints its own full background colour first can't be judged this way: its holes show that colour.
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

export const SW = 108, SH = 192;
// raw RGBA bytes -> { share (% of the picture), box [x0, y0, x1, y1] in % } or null. Pure, for the selftest.
export function bare(px, w, h, min = 0.05) {
  let n = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let i = 0; i < w * h; i++) if (px[i * 4] > 235 && px[i * 4 + 1] < 20 && px[i * 4 + 2] > 235) { n++; const x = i % w, y = (i - x) / w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const share = n / (w * h) * 100, pc = (v, m) => Math.round(v / m * 100);
  return share >= min && n > 0 ? { share, box: [pc(x0, w), pc(y0, h), pc(x1 + 1, w), pc(y1 + 1, h)] } : null;
}
// [[t, gap], ...] -> one line per run of neighbouring samples, with its worst sample
export function runs(L, step) {
  const out = [];
  for (const [t, g] of L) { const r = out.at(-1); if (r && t - r.b <= step * 1.5) { r.b = t; if (g.share > r.g.share) { r.g = g; r.at = t; } } else out.push({ a: t, b: t, at: t, g }); }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const a = process.argv.slice(2), o = { fps: 3, pages: 2, min: 0.05, part: "0/1" }; let board = null;
  for (let i = 0; i < a.length; i++) { const k = a[i].slice(2); if (a[i].startsWith("--")) { if (k in o && k === "part" && /^\d+\/[1-9]\d*$/.test(a[i + 1] ?? "")) { o.part = a[++i]; continue; } if (!(k in o) || !(+a[i + 1] > 0)) { console.error(`gapcheck: unknown or empty flag ${a[i]}`); process.exit(2); } o[k] = +a[++i]; } else board = a[i]; }
  if (!board) { console.error("usage: gapcheck.mjs <board.mjs> [--fps 3] [--min 0.05] [--part 0/1]"); process.exit(2); }
  const B = await import(pathToFileURL(resolve(board)).href), W = B.W ?? 1080, H = B.H ?? 1920, T = [], found = [];
  const [p0, q0] = o.part.split("/").map(Number); for (let i = 0; i / o.fps < B.DUR; i++) if (i % q0 === p0) T.push(+(i / o.fps + 0.02).toFixed(3));
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(); let next = 0;
  await Promise.all(Array.from({ length: o.pages }, async () => {
    const pg = await b.newPage({ viewport: { width: SW, height: SH } }), rd = await b.newPage();
    while (next < T.length) {
      const t = T[next++]; if (t >= B.DUR) continue;
      await pg.setContent(`<body style="margin:0;background:#ff00ff;overflow:hidden"><style>svg{display:block}body>svg{width:${SW}px;height:${H * SW / W}px}</style>${B.HEAD ?? ""}${B.draw(t)}</body>`);
      const u = (await pg.screenshot({ type: "png" })).toString("base64");
      const g = await rd.evaluate(async ([u, w, h, min, fn]) => { const i = new Image(); i.src = "data:image/png;base64," + u; await i.decode(); const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return (0, eval)(`(${fn})`)(x.getImageData(0, 0, w, h).data, w, h, min); }, [u, SW, SH, o.min, bare.toString()]);
      if (g) found.push([t, g]);
    }
  }));
  await b.close(); found.sort((p, q) => p[0] - q[0]);
  const shot = (t) => { const s = (B.SHOTS ?? B.shots ?? []).find?.((v) => t >= v.t0 && t < v.t1); return s ? ` shot ${s.n ?? s.shot ?? s.id}` : ""; };
  for (const r of runs(found, q0 / o.fps)) console.log(`GAP  ${r.a.toFixed(2)}-${r.b.toFixed(2)} s${shot(r.a)}  ${r.g.share.toFixed(1)} % bare at ${r.at.toFixed(2)} s, x ${r.g.box[0]}-${r.g.box[2]} %, y ${r.g.box[1]}-${r.g.box[3]} %`);
  console.log(`gapcheck ${board}: ${T.length} pictures, ${found.length ? `FAIL, ${found.length} with a bare place` : "PASS"}`); process.exit(found.length ? 1 : 0);
}

// quickdraft (22 Dec 2026, The Manananggal): the whole film as a small silent video straight from the board's code, so the
// motion check runs BEFORE the farm render instead of after it.
//   node tools/svg2d/quickdraft.mjs <board.mjs> <out.mp4> [--w 270] [--parts 4] [--from 0] [--to DUR] [--check on|off]
// Why: motioncheck.mjs needs a finished video, so jumps and frozen pictures were only measured after a full farm render, and a
// find meant a second render. The Manananggal (103 s, 3,086 small frames) took 158 s with 4 parts on 4 cores, then motioncheck ran
// on it: 58 lines, 0 frozen pictures, every jump a cut or a meant fast move, so the first full render was the last.
// Captions stay on (motioncheck skips the top third). For looking use film.mjs; this file is for the numbers.
import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname, join } from "node:path";
import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawn, spawnSync } from "node:child_process";

// frame numbers of part p of q: whole runs, no gap, no overlap. Pure, for the selftest.
export function range(from, to, fps, p, q) { const a = Math.round(from * fps), n = Math.round(to * fps) - a; return [a + Math.floor(n * p / q), a + Math.floor(n * (p + 1) / q)]; }

const me = fileURLToPath(import.meta.url), die = (m) => { console.error(`quickdraft: ${m}`); process.exit(2); };
if (process.argv[1] && resolve(process.argv[1]) === me) {
  const a = process.argv.slice(2), pos = [], o = { w: 270, parts: 4, from: 0, to: null, check: "on", part: null, dir: null };
  for (let i = 0; i < a.length; i++) if (a[i].startsWith("--")) { const k = a[i].slice(2), v = a[++i]; if (!(k in o) || v === undefined) die(`unknown or empty flag --${k}`); o[k] = k === "check" || k === "dir" ? v : +v; } else pos.push(a[i]);
  if (pos.length !== 2 || !(o.w >= 90) || !(o.parts >= 1)) die("usage: quickdraft.mjs <board.mjs> <out.mp4> [--w 270] [--parts 4] [--from s] [--to s] [--check on|off]");
  const B = await import(pathToFileURL(resolve(pos[0])).href), fps = B.FPS ?? 30, w = 2 * Math.round(o.w / 2), h = 2 * Math.round(w * (B.H ?? 1920) / (B.W ?? 1080) / 2), to = o.to ?? B.DUR;
  if (!(to > o.from)) die(`nothing between ${o.from} and ${to}`);
  if (o.part !== null) {   // one part: draw its frames
    const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: w, height: h } }), [i0, i1] = range(o.from, to, fps, o.part, o.parts);
    for (let i = i0; i < i1; i++) { await pg.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${B.HEAD ?? ""}${B.draw(i / fps)}</body>`); await pg.screenshot({ path: join(o.dir, `${String(i - Math.round(o.from * fps)).padStart(6, "0")}.jpg`), type: "jpeg", quality: 92 }); }
    await b.close(); process.exit(0);
  }
  const dir = mkdtempSync(join(tmpdir(), "quickdraft-")), t0 = performance.now(), base = [me, pos[0], pos[1], "--w", w, "--parts", o.parts, "--from", o.from, "--to", to, "--dir", dir];
  const codes = await Promise.all(Array.from({ length: o.parts }, (_, p) => new Promise((ok) => spawn(process.execPath, [...base, "--part", p].map(String), { stdio: "inherit" }).on("close", ok))));
  if (codes.some((c) => c !== 0)) die(`a part failed (${codes.join(", ")}), frames are in ${dir}`);
  mkdirSync(dirname(resolve(pos[1])), { recursive: true });
  const f = spawnSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(fps), "-i", join(dir, "%06d.jpg"), "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", pos[1]], { stdio: "inherit" });
  if (f.status !== 0) die("ffmpeg failed"); rmSync(dir, { recursive: true });
  console.log(`quickdraft: ${w}x${h}, ${Math.round((to - o.from) * fps)} frames in ${Math.round((performance.now() - t0) / 1000)} s -> ${pos[1]}`);
  if (o.check !== "off" && o.from === 0) spawnSync(process.execPath, [join(dirname(me), "motioncheck.mjs"), pos[1], "--board", pos[0], "--speed", "1", "--fps", String(fps)], { stdio: "inherit" });
}

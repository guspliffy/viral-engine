// Is every frame of the finished film really drawn? Compares the video with small fresh drawings of the board (23 Dec 2026, Godfather Death).
// Why: on 22 Dec the farm painted 53 frames of La Lechuza only half (too many drawing steps for the browser at full size). No check of the
// board can see that, because the board is right; only the finished frame against a new small drawing shows it.
//   node tools/svg2d/framematch.mjs <board.mjs> <video.mp4> [--every 3] [--speed 1] [--w 90] [--part 0/1] [--limit 26]
// --speed: the speed of the video file (1 for the farm's board.mp4, 1.08 for the posted file). --every 3 = every third frame; a fault of one
// or two frames can hide between them, --every 1 looks at all. Whole film: parts 0/2 and 1/2 at the same time.
// Score of a frame = the worst of 6 x 10 fields: mean difference 0-255. Exit 1 and a list when a frame is over --limit.
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

export const NX = 6, NY = 10;
// a, b: rgb24 buffers of w x h -> the worst field's mean absolute difference
export function worst(a, b, w, h) {
  const s = new Float64Array(NX * NY), n = new Float64Array(NX * NY);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const f = Math.floor((y * NY) / h) * NX + Math.floor((x * NX) / w), i = (y * w + x) * 3;
    s[f] += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); n[f] += 3;
  }
  let m = 0, at = 0; for (let f = 0; f < s.length; f++) { const v = s[f] / n[f]; if (v > m) { m = v; at = f; } }
  return { score: m, field: [at % NX, Math.floor(at / NX)] };
}
// frame numbers that belong together -> [[from, to], ...]
export function runs(F, gap) { const R = []; for (const f of F) { const r = R[R.length - 1]; if (r && f - r[1] <= gap) r[1] = f; else R.push([f, f]); } return R; }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), pos = [], o = { every: 3, speed: 1, w: 90, part: "0/1", limit: 26 };
  for (let i = 0; i < a.length; i++) if (a[i].startsWith("--")) { const k = a[i].slice(2), v = a[++i]; if (!(k in o) || v === undefined) { console.error(`framematch: unknown or empty flag --${k}`); process.exit(2); } o[k] = k === "part" ? v : +v; } else pos.push(a[i]);
  const [p, q] = o.part.split("/").map(Number);
  if (pos.length !== 2 || !(o.every >= 1) || !(o.speed > 0) || !(o.w > 0) || !(o.limit > 0) || !(q > 0) || !(p >= 0 && p < q)) { console.error("usage: framematch.mjs <board.mjs> <video.mp4> [--every 3] [--speed 1] [--w 90] [--part 0/1] [--limit 26]"); process.exit(2); }
  const B = await import(pathToFileURL(resolve(pos[0])).href), W = B.W ?? 1080, H = B.H ?? 1920, FPS = B.FPS ?? 30, w = o.w, h = Math.round((w * H) / W / 2) * 2, size = w * h * 3;
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", pos[1], "-vf", `fps=${FPS},scale=${w}:${h}:flags=area`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 2 ** 31 - 1 });
  if (r.status) { console.error(String(r.stderr)); process.exit(2); }
  const V = r.stdout, N = Math.floor(V.length / size), want = Math.round((B.DUR * FPS) / o.speed), F = [];
  for (let f = 0, k = 0; f < N; f += o.every, k++) if (k % q === p && (f / FPS) * o.speed < B.DUR) F.push(f);
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: w, height: h } });
  const bad = [], all = [];
  for (const f of F) {
    await pg.setContent(`<body style="margin:0;background:#000;overflow:hidden"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${B.HEAD ?? ""}${B.draw((f / FPS) * o.speed)}</body>`);
    const d = spawnSync("ffmpeg", ["-v", "error", "-i", "-", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { input: await pg.screenshot({ type: "png" }), maxBuffer: 2 ** 26 }).stdout;
    const s = worst(V.subarray(f * size, (f + 1) * size), d, w, h); all.push(s.score); if (s.score > o.limit) bad.push({ f, ...s });
  }
  await b.close(); all.sort((x, y) => x - y);
  for (const [x, y] of runs(bad.map((v) => v.f), o.every * q)) { const m = bad.filter((v) => v.f >= x && v.f <= y).reduce((c, v) => (v.score > c.score ? v : c)); console.log(`BAD  frames ${x}-${y}  board ${((x / FPS) * o.speed).toFixed(2)}-${((y / FPS) * o.speed).toFixed(2)} s  worst field ${m.field} differs by ${m.score.toFixed(0)}`); }
  console.log(`framematch: ${bad.length ? "FAIL" : "PASS"}  ${F.length} frames looked at, ${bad.length} over ${o.limit} (middle ${(all[all.length >> 1] ?? 0).toFixed(1)}, highest ${(all[all.length - 1] ?? 0).toFixed(1)}); the video has ${N} frames, the board ${want}`);
  process.exit(bad.length ? 1 : 0);
}

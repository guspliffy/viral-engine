// Render an svg2d board to silent mp4 (+ optional no-subtitles twin), re-rendering only the shots whose frames changed.
//   node tools/svg2d/board-render.mjs <board.mjs> <out-subs.mp4> [<out-nosubs.mp4>] [--from s --to s] [--cache <dir>] [--no-cache] [--snap <id> | --live]
// Why (cost thread, 2 Dec 2026): every Sol fix round re-rendered the whole 90-110 s video (20-60 min) although 3 shots had
// changed, and a render taken while code was being edited cost a second full render. This replaces the per-board *-render.mjs copies.
// Picture is the same as the per-board renderers: same page setup, fonts wait, PNG screenshot per frame, ffmpeg image2pipe
// -> libx264 -preset medium -crf 17 -pix_fmt yuv420p. Subs frame = pic + cap + "</svg>" where a caption shows, else the nosubs frame.
// A board without parts() uses draw(t) and writes one output only.
// Board contract (what the module exports): W, H, FPS, DUR, HEAD, TIMELINE [{id, at, end}], parts(t) -> { pic, cap }, draw(t).
// Shot cache (default on, dir out/.shotcache/<board file basename>/): each TIMELINE shot, clipped to [from, to), owns frames
// f0..f1-1 (f = round(t*FPS); shots partition the frame range exactly). Key = sha256(W, H, FPS, sha(HEAD), f0, f1, and for every
// frame its pic and cap strings). The key is the frames' own SVG, so a change to a shared lib, a caption or one shot's code
// re-renders exactly the shots whose SVG it touches, and nothing else. Hit: <key>.subs.mp4 (+ .nosubs.mp4) exist -> reused.
// Miss: segment rendered to .tmp, renamed. Segments are joined with the ffmpeg concat demuxer, -c copy. Each output's frame
// count is then checked with ffprobe -count_packets; a mismatch prints FAIL and exits 1.
// Snapshot (default): the board's module graph (the board file + every .mjs/.js it imports with a relative path, recursively; static
// parse of `import .. from "x"`, `export .. from "x"`, `import("x")` with literal strings) is copied to out/.snap/<sha of the files'
// contents, 12 chars>/ mirroring repo-relative paths, and the board is imported from that copy, so editing the working tree during
// or after a render (or between chunked runs) cannot change the picture. cwd stays the repo root: data files the board reads by
// repo-relative path (lines.json, vo words, fonts) still resolve to the LIVE tree, only code is frozen. (import.meta.url paths
// point into the snapshot.) Writes <out-subs>.snap.json { snap, files: [{ path, sha }], gitHead, dirty }.
//   --snap <id>  reuse an existing snapshot (chunked renders of one version);  --live  render from the working tree.
// At the end lengthcheck.mjs runs on each output (FAIL = exit 1).
// Before any frame is drawn, framecheck.mjs runs on the board when it exports probe(t) (seconds, no browser): a FAIL stops the
// render (exit 1) unless --force "<reason>" is given (the reason is printed and kept in <out-subs>.snap.json). Why (heist-rio,
// 3 Dec 2026): 11 CAPTION_EARLY fails (a caption one frame before the cut) were only found by precheck on the 40-min draft 1,
// and fixing them cost a second render of the 11 shots after Jonny had already approved the draft.
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { resolve, basename, dirname, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, existsSync, renameSync, writeFileSync, readFileSync, rmSync, mkdtempSync } from "node:fs";
import { lengthcheck } from "./lengthcheck.mjs";
import { tmpdir } from "node:os";

const argv = process.argv.slice(2), pos = [];
let from = 0, to = 1e9, cacheDir = null, useCache = true, snapId = null, live = false, force = null, scale = 1, preview = false;
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--from") from = +argv[++i]; else if (argv[i] === "--to") to = +argv[++i];
  else if (argv[i] === "--cache") cacheDir = argv[++i]; else if (argv[i] === "--no-cache") useCache = false; else if (argv[i] === "--snap") snapId = argv[++i]; else if (argv[i] === "--live") live = true; else if (argv[i] === "--force") force = argv[++i] || "?";
  else if (argv[i] === "--scale") scale = +argv[++i]; else if (argv[i] === "--preview") { preview = true; if (scale === 1) scale = 1 / 3; }
  else pos.push(argv[i]);
}
if (!Number.isFinite(scale) || scale <= 0 || scale > 2) { console.error(`FAIL invalid --scale ${scale}`); process.exit(2); }
const [boardArg, outSubs, outNo] = pos;
if (!boardArg || !outSubs) { console.error("usage: board-render.mjs <board.mjs> <out-subs.mp4> [<out-nosubs.mp4>] [--from s --to s] [--cache <dir>] [--no-cache]"); process.exit(2); }
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
// ---- snapshot of the board's module graph
const IMP = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["'](\.{1,2}\/[^"']+)["']/g;
const PART = /["'`]((?:\.{1,2}\/)?[\w.-]+(?:\/[\w.-]+)*\.m?js)["'`]/g;
const graph = (entry) => {
  const seen = new Map(), todo = [resolve(entry)];
  while (todo.length) {
    const f = todo.pop(); if (seen.has(f)) continue;
    const src = readFileSync(f); seen.set(f, src);
    if (!/\.(mjs|js)$/.test(f)) continue;
    // + quoted sibling modules ("tk-p1.mjs"): boards that load part files by a variable import (Tokoloshe tk.mjs ->
    // partShots("tk-p1.mjs")) were missed, so every snapshot render drew the PLACEHOLDER (4 Dec 2026 improvement loop)
    for (const m of [...src.toString().matchAll(IMP), ...src.toString().matchAll(PART)]) {
      const base = resolve(dirname(f), m[1]);
      const hit = [base, base + ".mjs", base + ".js"].find((c) => existsSync(c) && !existsSync(c + "/"));
      if (hit) todo.push(hit);
    }
  }
  return seen;
};
let snapInfo = null, boardPath = resolve(boardArg);
if (!live) {
  const rel = (f) => relative(process.cwd(), f);
  let root, files;
  if (snapId) {
    root = resolve("out/.snap", snapId);
    if (!existsSync(root)) { console.error(`FAIL no snapshot ${root}`); process.exit(1); }
    files = JSON.parse(readFileSync(resolve(root, ".manifest.json"), "utf8"));
  } else {
    const g = graph(boardArg);
    files = [...g].map(([f, b]) => ({ path: rel(f), sha: createHash("sha256").update(b).digest("hex").slice(0, 16) })).sort((a, b) => (a.path < b.path ? -1 : 1));
    snapId = createHash("sha256").update(files.map((x) => x.path + ":" + x.sha).join("\n")).digest("hex").slice(0, 12);
    root = resolve("out/.snap", snapId);
    if (!existsSync(resolve(root, ".manifest.json"))) {
      for (const [f, b] of g) { const d = resolve(root, rel(f)); mkdirSync(dirname(d), { recursive: true }); writeFileSync(d, b); }
      writeFileSync(resolve(root, ".manifest.json"), JSON.stringify(files));
    }
  }
  boardPath = resolve(root, rel(resolve(boardArg)));
  let gitHead = null, dirty = null;
  try { gitHead = execFileSync("git", ["rev-parse", "HEAD"]).toString().trim(); dirty = !!execFileSync("git", ["status", "--porcelain", "--", ...files.map((x) => x.path)]).toString().trim(); } catch {}
  snapInfo = { snap: snapId, files, gitHead, dirty };
  console.log(`snapshot ${snapId} (${files.length} files)`);
}
const S = await import(pathToFileURL(boardPath).href);
// ---- framecheck gate (the frozen board, so the check sees exactly what will be rendered)
if (typeof S.probe === "function") {
  let out = "", code = 0;
  try { out = execFileSync("node", [resolve("tools/svg2d/framecheck.mjs"), boardPath], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
  catch (e) { out = (e.stdout || "") + (e.stderr || ""); code = e.status ?? 1; }
  const fails = out.split("\n").filter((l) => /\bFAIL\b/.test(l));
  if (code !== 0) {
    console.log(fails.slice(0, 20).join("\n") || out.trim().split("\n").slice(-5).join("\n"));
    if (!force) { console.error(`FAIL framecheck before render (${fails.length} lines above); fix the board, or add --force "<reason>"`); process.exit(1); }
    console.log(`framecheck FAIL forced: ${force}`); if (snapInfo) snapInfo.forced = force;
  } else console.log("framecheck ok");
}
const hasParts = typeof S.parts === "function", twoOut = hasParts && !!outNo;
if (outNo && !hasParts) console.log("board has no parts(): single output, ignoring", outNo);
const sha = (...x) => { const h = createHash("sha256"); for (const s of x) h.update(String(s)).update("\0"); return h.digest("hex"); };
const FPS = S.FPS, step = preview ? Math.max(1, Math.round(FPS / 10)) : 1, outFps = FPS / step;
const outW = Math.max(2, Math.round((S.W * scale) / 2) * 2), outH = Math.max(2, Math.round((S.H * scale) / 2) * 2);
const F0 = Math.round(from * FPS), F1 = Math.min(Math.round(S.DUR * FPS), Math.round(to * FPS));
const frameAt = (f) => { if (hasParts) { const p = S.parts(f / FPS); return { pic: p.pic + "</svg>", cap: p.cap ? p.pic + p.cap + "</svg>" : "" }; } return { pic: S.draw(f / FPS), cap: "" }; };

// shots: partition of [F0, F1)
const shotsAll = (S.TIMELINE && S.TIMELINE.length ? S.TIMELINE : [{ id: "all", at: 0, end: S.DUR }])
  .map((s) => ({ id: s.id, f0: Math.max(F0, Math.round(s.at * FPS)), f1: Math.min(F1, Math.round(s.end * FPS)) })).filter((s) => s.f1 > s.f0);
const totalFull = shotsAll.reduce((a, s) => a + s.f1 - s.f0, 0);
if (totalFull !== F1 - F0) { console.error(`FAIL timeline does not partition frames ${F0}..${F1} (covers ${totalFull} of ${F1 - F0})`); process.exit(1); }
const shots = shotsAll.map((s) => {
  const g0 = Math.ceil(s.f0 / step) * step;
  const count = g0 < s.f1 ? Math.floor((s.f1 - 1 - g0) / step) + 1 : 0;
  return { ...s, g0, count };
}).filter((s) => s.count > 0);
const total = shots.reduce((a, s) => a + s.count, 0);

const dir = resolve(cacheDir || `out/.shotcache/${basename(boardArg)}`);
mkdirSync(dir, { recursive: true });
const tmpDir = mkdtempSync(resolve(tmpdir(), "board-render-"));
// a board without its own HEAD gets the caption font (captions.mjs asks for Inter 900; the farm's machines don't have it and set the captions in a serif face: Jorogumo, Jersey Devil)
const HEAD = S.HEAD ?? `<style>@font-face{font-family:Inter;font-weight:900;src:url(data:font/otf;base64,${readFileSync(new URL("../../assets/fonts/Inter-Black.otf", import.meta.url)).toString("base64")}) format("opentype")}</style>`;
const headSha = sha(HEAD);
let browser = null, page = null;
const scaleCss = (outW !== S.W || outH !== S.H) ? `<style>#r>svg{width:${outW}px;height:${outH}px;display:block;}</style>` : "";
const startBrowser = async () => {
  browser = await chromium.launch(); page = await browser.newPage({ viewport: { width: outW, height: outH } });
  await page.setContent(`<html><head>${HEAD}${scaleCss}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
};
// the picture must start at the page's top left corner: a board without HEAD once put the word "undefined" above it (a black 18 px line on top of every frame, 22 Dec 2026)
let placed = false; const assertPlaced = async () => { const b = await page.evaluate(() => { const r = document.querySelector("#r > svg")?.getBoundingClientRect(); return r ? [r.left, r.top] : null; }); if (!b || Math.abs(b[0]) > 0.01 || Math.abs(b[1]) > 0.01) throw new Error(`the frame's svg sits at ${b ? b.join(", ") : "nowhere"} instead of 0, 0: something stands above it in the page (HEAD?)`); placed = true; };
const shot = async (svg) => { await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, svg); if (!placed) await assertPlaced(); return page.screenshot({ type: preview ? "jpeg" : "png", ...(preview ? { quality: 82 } : {}), clip: { x: 0, y: 0, width: outW, height: outH } }); };
const enc = (o) => spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", ...(preview ? ["-vcodec", "mjpeg"] : []), "-framerate", String(outFps), "-i", "-", "-c:v", "libx264", "-preset", preview ? "veryfast" : "medium", "-crf", preview ? "24" : "17", "-pix_fmt", "yuv420p", "-f", "mp4", o], { stdio: ["pipe", "inherit", "inherit"] });
const put = async (p, b) => { if (!p.stdin.write(b)) await new Promise((r) => p.stdin.once("drain", r)); };
const done = (p) => new Promise((r, j) => p.on("close", (c) => (c ? j(new Error("ffmpeg exit " + c)) : r())));

const t00 = Date.now(); let hashMs = 0, nRendered = 0, renderedFrames = 0, renderMs = 0;
const segs = [];
for (const s of shots) {
  const th = Date.now(), h = createHash("sha256"); h.update([outW, outH, FPS, step, preview ? 1 : 0, headSha, s.g0, s.f1].join(",") + "\0");
  const frames = [];
  for (let f = s.g0; f < s.f1; f += step) {
    // hash the board's own pic and cap strings (not the joined svg), frames kept for rendering on a miss
    const p = hasParts ? S.parts(f / FPS) : { pic: S.draw(f / FPS), cap: "" };
    h.update(p.pic).update("\0").update(p.cap || "").update("\0"); frames.push(p);
  }
  const key = h.digest("hex").slice(0, 32); hashMs += Date.now() - th;
  const base = resolve(useCache ? dir : tmpDir, key);
  s.A = base + ".subs.mp4"; s.B = base + ".nosubs.mp4";
  if (useCache && existsSync(s.A) && (!twoOut || existsSync(s.B))) { console.log(`shot ${s.id}`.padEnd(9) + " cached"); segs.push(s); continue; }
  if (!page) await startBrowser();
  const tr = Date.now(), tA = s.A + ".tmp", tB = s.B + ".tmp";
  const pa = enc(tA), pb = twoOut ? enc(tB) : null, da = done(pa), db = pb ? done(pb) : null;
  for (const p of frames) {
    if (hasParts) {
      const nb = await shot(p.pic + "</svg>"); if (pb) await put(pb, nb);
      await put(pa, p.cap ? await shot(p.pic + p.cap + "</svg>") : nb);
    } else await put(pa, await shot(p.pic));
  }
  pa.stdin.end(); pb?.stdin.end(); await da; if (db) await db;
  renameSync(tA, s.A); if (pb) renameSync(tB, s.B);
  const dt = Date.now() - tr; nRendered++; renderedFrames += frames.length; renderMs += dt;
  console.log(`shot ${s.id}`.padEnd(9) + ` rendered ${frames.length} frames ${(dt / 1000).toFixed(0)} s`);
  segs.push(s);
}
if (browser) await browser.close();

const concat = (key, out) => {
  const list = resolve(tmpDir, "list-" + key + ".txt");
  writeFileSync(list, segs.map((s) => `file '${s[key].replace(/'/g, "'\\''")}'`).join("\n") + "\n");
  mkdirSync(resolve(out, ".."), { recursive: true });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", out], { stdio: "inherit" });
};
concat("A", outSubs); if (twoOut) concat("B", outNo);
const count = (f) => parseInt(execFileSync("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f]).toString().trim(), 10);
let bad = false;
for (const o of twoOut ? [outSubs, outNo] : [outSubs]) { const n = count(o); if (n !== total) { console.log(`FAIL ${o}: ${n} frames, requested ${total}`); bad = true; } }
if (snapInfo) writeFileSync(outSubs + ".snap.json", JSON.stringify(snapInfo, null, 1));
if (!preview) {
  for (const o of twoOut ? [outSubs, outNo] : [outSubs]) {
    const r = lengthcheck(S, o, { from, to });
    for (const w of r.warns) console.log("WARN " + w);
    for (const f of r.fails) { console.log("FAIL " + f); bad = true; }
  }
}
const m = (ms) => ms >= 60000 ? `${Math.floor(ms / 60000)} min ${Math.round(ms % 60000 / 1000)} s` : `${(ms / 1000).toFixed(0)} s`;
console.log(`rendered ${nRendered} of ${segs.length} shots, ${m(renderMs)}; hashing ${m(hashMs)} (${(hashMs / total).toFixed(1)} ms/frame)` + (renderedFrames ? `; ${(renderMs / renderedFrames).toFixed(0)} ms/frame rendered` : "") + `; total ${m(Date.now() - t00)}`);
rmSync(tmpDir, { recursive: true, force: true });
if (bad) process.exit(1);

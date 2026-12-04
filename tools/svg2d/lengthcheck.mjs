// Length check for a rendered svg2d board video: did the file come out as long as it should (a crash once cut 26 s from a video).
//   node tools/svg2d/lengthcheck.mjs <board.mjs> <video.mp4> [--from s --to s] [--speed 1]
// board-render.mjs runs it on each of its outputs. No browser, no rendering: imports the board for FPS, DUR, TIMELINE, LINES/LINE.
// FAIL: video frame count (ffprobe -count_packets) != round((to-from)*FPS / speed); an audio stream exists and its duration differs
//   from the video's by more than 0.1 s; a full-length file (from 0, to >= DUR) shorter than DUR/speed - 1/FPS.
// WARN: TIMELINE has gaps or overlaps, the last shot's end != DUR, or a line ends later than DUR - 0.3 (LINES t1, or LINE[...].end).
// Exit 1 on FAIL.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const probe = (f, args) => execFileSync("ffprobe", ["-v", "error", ...args, "-of", "csv=p=0", f]).toString().trim();

// returns { fails: [], warns: [] }; S is the imported board module
export function lengthcheck(S, video, { from = 0, to = 1e9, speed = 1 } = {}) {
  const fails = [], warns = [], FPS = S.FPS, DUR = S.DUR;
  // speed 1: the same frame math as board-render.mjs (F1 - F0), so a last chunk ending on a half frame (DUR 120.85 at 30 fps) is not off by one
  const t1 = Math.min(to, DUR), want = speed === 1 ? Math.min(Math.round(DUR * FPS), Math.round(to * FPS)) - Math.round(from * FPS) : Math.round((t1 - from) * FPS / speed);
  const n = +probe(video, ["-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets"]);
  if (n !== want) fails.push(`${video}: ${n} frames, expected ${want} (round((${t1} - ${from}) * ${FPS} / ${speed}))`);
  const vd = +probe(video, ["-select_streams", "v:0", "-show_entries", "stream=duration"]);
  if (probe(video, ["-select_streams", "a", "-show_entries", "stream=index"])) {
    const ad = +probe(video, ["-select_streams", "a:0", "-show_entries", "stream=duration"]);
    if (Math.abs(ad - vd) > 0.1) fails.push(`${video}: audio ${ad.toFixed(2)} s vs video ${vd.toFixed(2)} s (differ by more than 0.1 s)`);
  }
  if (from <= 0 && to >= DUR && vd < DUR / speed - 1 / FPS) fails.push(`${video}: full-length file is ${vd.toFixed(2)} s, shorter than DUR/speed = ${(DUR / speed).toFixed(2)} s`);
  const TL = S.TIMELINE || [], eps = 1e-6;
  for (let i = 1; i < TL.length; i++) {
    const d = TL[i].at - TL[i - 1].end;
    if (d > eps) warns.push(`TIMELINE gap ${d.toFixed(3)} s between shot ${TL[i - 1].id} and ${TL[i].id}`);
    else if (d < -eps) warns.push(`TIMELINE overlap ${(-d).toFixed(3)} s between shot ${TL[i - 1].id} and ${TL[i].id}`);
  }
  if (TL.length && Math.abs(TL[TL.length - 1].end - DUR) > eps) warns.push(`last shot ${TL[TL.length - 1].id} ends at ${TL[TL.length - 1].end}, DUR is ${DUR}`);
  const lines = S.LINES || Object.entries(S.LINE || {}).map(([id, l]) => ({ id, t1: l.end }));
  for (const l of lines) if (l.t1 > DUR - 0.3) warns.push(`line ${l.id} ends at ${(+l.t1).toFixed(2)} s, later than DUR - 0.3 = ${(DUR - 0.3).toFixed(2)} s`);
  return { fails, warns };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const a = process.argv.slice(2), pos = [], o = { from: 0, to: 1e9, speed: 1 };
  for (let i = 0; i < a.length; i++) { if (a[i] === "--from") o.from = +a[++i]; else if (a[i] === "--to") o.to = +a[++i]; else if (a[i] === "--speed") o.speed = +a[++i]; else pos.push(a[i]); }
  if (pos.length < 2) { console.error("usage: lengthcheck.mjs <board.mjs> <video.mp4> [--from s --to s] [--speed 1]"); process.exit(2); }
  const r = lengthcheck(await import(pathToFileURL(resolve(pos[0])).href), pos[1], o);
  for (const w of r.warns) console.log("WARN " + w);
  for (const f of r.fails) console.log("FAIL " + f);
  if (!r.fails.length) console.log("length ok " + pos[1]);
  process.exit(r.fails.length ? 1 : 0);
}

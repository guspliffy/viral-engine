// svg2d contact sheet + per-shot strips from a finished render (replaces qa/contact.mjs, which needs three.js).
// node tools/svg2d/strips.mjs <board.mjs> <video.mp4> <outdir> [--fps 12] [--cols 8] [--w 180] [--shots 2,13a]
// Board exports TIMELINE = [{id, at, end, line?}] (seconds, normal-speed render). Writes shot-<id>.jpg (frames at --fps, time label)
// + sheet.jpg + beats.txt (the Sol package's third file: time range, spoken line, and the shot's own comment in the board as
// "picture"; lines from TL_LINES = [{id, who, text}] when the board exports it). Ghost Month 29 Nov: a hand-made beats.txt
// was left out of the round-2 package and the check on Jonny's PC stalled until it was pushed.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
const a = process.argv.slice(2), pos = [], o = { fps: 12, cols: 8, w: 180, shots: "", t0: 0 };
for (let i = 0; i < a.length; i++) a[i].startsWith("--") ? (o[a[i].slice(2)] = a[++i]) : pos.push(a[i]);
const [board, video, out] = pos;
if (!out) { console.error("usage: strips.mjs <board.mjs> <video.mp4> <outdir> [--fps 12] [--cols 8] [--w 180] [--shots 2,13a] [--t0 s]"); process.exit(2); }
const { TIMELINE, TL_LINES, LINE } = await import(pathToFileURL(resolve(board)).href);
if (!Array.isArray(TIMELINE)) throw new Error("board exports no TIMELINE");
const fps = +o.fps, cols = +o.cols, w = +o.w, T0 = +o.t0, want = o.shots ? String(o.shots).split(",") : null;
for (const id of want || []) if (!TIMELINE.some((s) => String(s.id) === id)) throw new Error("no shot " + id);
const ff = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args]);
const lab = (text) => `drawtext=text='${text}':fontcolor=white:fontsize=${Math.max(10, w / 11 | 0)}:box=1:boxcolor=black@0.6:boxborderw=2:x=3:y=3`;
mkdirSync(out, { recursive: true });
// --t0: the video is a window render that starts at timeline second T0 (sd-render --from T0): seek at t - T0, label with the
// timeline time, and keep only shots that overlap the window (Sodder 1 Dec: fix windows could not be stripped, motion went unchecked).
const vdur = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video]).toString();
const tmp = mkdtempSync(resolve(out, ".tmp-")), picked = TIMELINE.filter((s) => (!want || want.includes(String(s.id))) && s.end > T0 && s.at < T0 + vdur).map((s) => ({ ...s, at: Math.max(s.at, T0), end: Math.min(s.end, T0 + vdur) })), made = [];
// per-shot strip: frames over [at,end) at fps, each labelled with its time in the render
for (const s of picked) {
  const f = `${out}/shot-${s.id}.jpg`;
  ff("-ss", s.at - T0, "-to", s.end - T0, "-i", video, "-vf", `fps=${fps},scale=${w}:-2,${lab(`%{pts\\:flt\\:${s.at}}`)},tile=${cols}x${Math.max(1, Math.ceil(Math.round((s.end - s.at) * fps) / cols))}`, "-frames:v", 1, "-q:v", 3, f);
  console.log(f, `${s.at.toFixed(2)}-${s.end.toFixed(2)}s`); made.push(f);
}
// sheet: one still per shot (middle), labelled with the shot id
picked.forEach((s, i) => ff("-ss", (s.at + s.end) / 2 - T0, "-i", video, "-frames:v", 1, "-vf", `scale=${w}:-2,${lab("shot " + s.id)}`, `${tmp}/${String(i).padStart(3, "0")}.png`));
ff("-framerate", 1, "-i", `${tmp}/%03d.png`, "-vf", `tile=${cols}x${Math.ceil(picked.length / cols)}`, "-frames:v", 1, "-q:v", 3, `${out}/sheet.jpg`);
rmSync(tmp, { recursive: true, force: true });
console.log(`${out}/sheet.jpg`, picked.length, "shots");
// beats.txt: "// <id> text" comments above the shots in the board (continued by "//   text" lines), a leading line id dropped
const notes = {}; let cur = null;
for (const l of readFileSync(resolve(board), "utf8").split("\n")) {
  let q = l.match(/^\/\/ (\d+[a-z]?) (.*)/); if (q) { cur = q[1]; notes[cur] = q[2].replace(/^L\d+ /, ""); continue; }
  q = l.match(/^\/\/ {3}(.*)/); if (q && cur) { notes[cur] += " " + q[1]; continue; }
  if (!l.startsWith("//")) cur = null;
}
// Fallbacks (boy in the walls, 30 Nov: beats.txt was hand-written twice for Sol): a board without shot comments takes the
// picture from the SHOTS.md table next to it (row "| 12 | lines | set | camera | action |" -> shots 12, 12a, 12b), and a
// board without TL_LINES but with LINE ({id: {who, text, at, end}}) gets every line spoken during the shot.
const table = {}, shotsMd = resolve(board, "..", "SHOTS.md");
// Sodder children, 1 Dec: rows named by shot id ("| S01a |", "| S08a/b/c |", "| S14a |") were skipped (only "| 12 |" matched), so
// beats.txt went to Sol with 37 empty pictures and was filled by a scratch script. Now a row key is a number or an S-id with an
// optional letter and "/b/c" siblings; lookup: exact id, then the id without a ".2" piece suffix, then the number alone.
if (existsSync(shotsMd)) for (const r of readFileSync(shotsMd, "utf8").split("\n")) {
  const c = r.split("|").map((x) => x.trim()), m = (c[1] || "").match(/^S?(\d+)([a-z]?)((?:\/[a-z])*)$/i); if (!m || c.length <= 6) continue;
  const pre = /^S/i.test(c[1]) ? "S" + m[1] : m[1], txt = c[c.length - 2];
  for (const l of [m[2], ...m[3].split("/").filter(Boolean)]) table[pre + l] ??= txt;
  table[+m[1]] ??= txt;
}
const pic = (id) => { const base = String(id).replace(/\.\d+$/, "");
  return notes[id] || notes[String(id).replace(/^S0?/, "")] || table[id] || table[base] || table[parseInt(String(id).replace(/^S/, ""), 10)] || "-"; };
const LN = Object.fromEntries((TL_LINES || []).map((l) => [l.id, l]));
const said = (s) => { const ln = LN[s.line]; if (ln) return `${ln.who}: "${ln.text}"`; if (!LINE) return "-";
  const xs = Object.values(LINE).filter((l) => l.at < s.end && l.end > s.at); return xs.length ? xs.map((l) => `${l.who}: "${l.text}"`).join(" / ") : "-"; };
writeFileSync(`${out}/beats.txt`, picked.map((s) => `${s.at.toFixed(2)}-${s.end.toFixed(2)} | shot ${s.id} | ${said(s)} | picture: ${pic(s.id)}`).join("\n") + "\n");
console.log(`${out}/beats.txt`, picked.filter((s) => pic(s.id) === "-").length, "shots without a picture note");
console.log(`done: ${made.length} strips + sheet.jpg + beats.txt in ${out}`);

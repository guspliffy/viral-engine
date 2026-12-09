// Pre-Sol check (1 Dec 2026, Jonny's "catch glitches before Sol"): every automatic check on a code-drawn draft in ONE
// command, so Sol's round 1 starts on the faults only eyes can see. Goal: Sol round 1 under 15 items (was 39 on average
// over 17 videos, 28 Nov - 1 Dec: hands 36 %, prop contacts 33 %, pops at cuts 25 %, light/colour jumps 22 %, small or
// cropped figures 18 %, feet sliding 13 %; one item can be in two kinds).
//   node tools/svg2d/precheck.mjs --scene <scene.mjs> --video <draft.mp4> [--speed 1] [--lib <clip lib.mjs> ...] [--out <dir>]
// --speed is the speed of the video file (a 1x draft: 1; a posted 1.08x file: 1.08); the opening check always judges
// the opening at POSTED_SPEED (posted-speed.mjs). Runs: scalecheck (the scene + --lib files), framecheck (the scene's probe), motioncheck
// (SNAP, DEAD_HOLD, CUT_POP, with the scene's TIMELINE), armcheck (ARM_RATIO, ARM_LONG / SHORT, ELBOW_UP, CROSS, CUFF_GAP, ARM_POP
// from the arms the board draws, no render), headcheck (NECK_GAP, NECK_LONG / SHORT, HEAD_TILT, HEAD_POP, NECK_POP from the heads the board draws, no render; a pose jump gets " + HEAD <kind>" in LOOK FIRST when headcheck sees a head or neck jump in the same shot and time), handcheck (HAND_ALONE, HAND_EDGE, HAND_SIZE, WRIST_BEND, HAND_IN_FACE,
// HAND_POP, HAND_SNAP from the hands the board draws, no render), contactcheck (GRIP_GAP, REACH_SHORT, PROP_FLOAT / SINK /
// SLIDE / POP, NO_SUPPORT, FOOT_FLOAT / SINK / SLIDE / GLIDE from lib/contacts.mjs logs, no render), cutcheck (CUT_HOLDER, CUT_STATE,
// CUT_GONE / NEW, CUT_POSE, CUT_REACH, CUT_TILT: both sides of every cut from the same logs, no render), openingcheck. Writes <out>/PRECHECK.md (default: next to the
// video) with every finding; each is fixed before the Sol pack, or the line gets "intended: <why>" and goes into the Sol
// prompt as known, so Sol does not spend items on it. Exit 1 when any check FAILs.
// LOOK FIRST (2 Dec 2026, from Frau Perchta): the 10 biggest pose jumps INSIDE shots (motioncheck SNAP, diff 3-35: a
// bigger diff is a planned hard cut to a new picture) are listed at the top of PRECHECK.md, each with a burst sheet
// (solcheck.mjs, frames before / at / after) in <out>/look-first/. On Perchta draft 4 they sat among 51 SNAP warns and
// went to Sol unseen; 7 of the top 10 were in Sol's round-1 list (incl. the blocking jump to the window, FIX 1).
// SOUND (2 Dec 2026, from the Tiktik): the board renders silent pictures and the mix is joined by hand, so two drafts
// (1c and 2) went out with no sound track and the final nearly did. FAIL NO_AUDIO when the draft has no audio stream,
// FAIL SILENT when its loudest second is below -50 dBFS: what Jonny, Sol's story and the final judge must be heard.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { POSTED_SPEED } from "./posted-speed.mjs";

const here = dirname(fileURLToPath(import.meta.url)), a = process.argv.slice(2), o = { lib: [] };
for (let i = 0; i < a.length; i++) { const k = a[i].replace(/^--/, ""); k === "lib" ? o.lib.push(a[++i]) : (o[k] = a[++i]); }
if (!o.scene || !o.video) { console.log("usage: precheck.mjs --scene <scene.mjs> --video <draft.mp4> [--speed 1] [--lib <lib.mjs> ...] [--out <dir>]"); process.exit(2); }
const speed = +(o.speed || 1), POSTED = POSTED_SPEED;
const run = (name, cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 << 20 });
  const text = ((r.stdout || "") + (r.stderr || "")).trim();
  return { name, code: r.status, text, n: text.split("\n").filter((l) => /\b(WARN|FAIL|HOLD|SAME)\b/.test(l) && !/^(framecheck|motioncheck|openingcheck|scalecheck|armcheck|legcheck|headcheck|handcheck|contactcheck|cutcheck|soundcheck)\b/.test(l)).length };
};
// sound: an audio stream that is not silent (ffprobe + ffmpeg volumedetect; no audio = FAIL)
function soundcheck(video) {
  const p = spawnSync("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_type", "-of", "csv=p=0", video], { encoding: "utf8" });
  if (!(p.stdout || "").includes("audio")) return { name: "soundcheck", code: 1, text: "FAIL NO_AUDIO  the draft has no sound track (join the mix: ffmpeg -i pic.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac)", n: 1 };
  const v = spawnSync("ffmpeg", ["-v", "info", "-i", video, "-map", "0:a", "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" });
  const max = +(((v.stderr || "").match(/max_volume:\s*(-?[\d.]+) dB/) || [])[1] ?? -99);
  return max < -50 ? { name: "soundcheck", code: 1, text: `FAIL SILENT  the sound track peaks at ${max} dBFS`, n: 1 } : { name: "soundcheck", code: 0, text: `sound ok, peak ${max} dBFS`, n: 0 };
}
// the board's cut times in the file's own seconds, so openingcheck also sees cuts between shots of one palette
const { TIMELINE = [] } = await import(pathToFileURL(resolve(o.scene)).href);
const cuts = TIMELINE.map((s) => +(s.at / speed).toFixed(3)).filter((t) => t > 0).join(",");
const steps = [
  run("scalecheck", "node", [join(here, "scalecheck.mjs"), o.scene, ...o.lib]),
  run("framecheck", "node", [join(here, "framecheck.mjs"), o.scene]),
  // arms and body joins (2 Dec 2026, from Setagaya): ratio, length, elbow over the shoulder, sleeve across the chest, glove off the cuff, arm pops
  run("armcheck", "node", [join(here, "armcheck.mjs"), o.scene, ...o.lib.flatMap((l) => ["--lib", l])]),
  // heads and necks (2 Dec 2026, from Perchta / Strigoi / Villisca): neck gap, length, head tilt, head or neck pops
  run("headcheck", "node", [join(here, "headcheck.mjs"), o.scene, ...o.lib.flatMap((l) => ["--lib", l])]),
  // hands (3 Dec 2026, Sol's most common kind, 36 %): a hand with no arm, fingers at the frame edge, size, wrist bend, hand in a face, pops
  run("handcheck", "node", [join(here, "handcheck.mjs"), o.scene, ...o.lib.flatMap((l) => ["--lib", l])]),
  // legs and feet (4 Dec 2026, Tokoloshe): knee bent backwards, toes up, foot backwards, body not over its feet, leg ratio / length, pops
  run("legcheck", "node", [join(here, "legcheck.mjs"), o.scene, ...o.lib.flatMap((l) => ["--lib", l])]),
  // contacts (3 Dec 2026, 33 % of Sol items + sliding feet 13 %): grip gaps, floating / sinking / sliding props, planted feet that float or slide
  run("contactcheck", "node", [join(here, "contactcheck.mjs"), o.scene, ...o.lib.flatMap((l) => ["--lib", l])]),
  // continuity across cuts (3 Dec 2026, pops at cuts 25 %: CUT_POP only sees one-frame spikes): holder, state, gone / new props, hand pose and reach, head tilt
  run("cutcheck", "node", [join(here, "cutcheck.mjs"), o.scene]),
  run("motioncheck", "node", [join(here, "motioncheck.mjs"), o.video, "--board", o.scene, "--speed", String(speed)]),
  // sound (3 Dec 2026, Tiktik drafts 1c + 2 were silent): an audio stream that is not silent
  soundcheck(o.video),
  // openingcheck reads a 1x file and the posted speed; a file already at the posted speed is read at 1x
  run("openingcheck", "python3", [join(here, "openingcheck.py"), o.video, "--speed", String(+(POSTED / speed).toFixed(4)), ...(cuts ? ["--cuts", cuts] : [])]),
];
// exit 1 = findings that block (motioncheck's exit 1 only warns); any other non-zero exit (2 = usage / no probe, null = spawn failed or killed)
// is a TOOL ERROR: the check did not run, so nothing it covers is verified (audit 6 Dec: framecheck exit 2 used to pass here)
const errored = steps.filter((s) => s.code !== 0 && s.code !== 1);
const fail = errored.length > 0 || steps.some((s) => s.code === 1 && s.name !== "motioncheck"), total = steps.reduce((t, s) => t + s.n, 0);
const md = [`# Pre-Sol check: ${o.video}`, "", `${total} findings (${steps.map((s) => `${s.name} ${s.n}`).join(", ")}). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.`, ""];
if (errored.length) md.splice(2, 0, `TOOL ERROR: ${errored.map((s) => `${s.name} (exit ${s.code})`).join(", ")} did not run; what they cover is unverified.`, "");
for (const s of steps) md.push(`## ${s.name} (exit ${s.code})`, "", "```", s.text || "(no output)", "```", "");
const out = resolve(o.out || dirname(resolve(o.video)), "PRECHECK.md");
mkdirSync(dirname(out), { recursive: true });   // a new --out dir (Axeman 1 Dec: ENOENT after every check had run)
const snaps = [...(steps.find((s) => s.name === "motioncheck").text.matchAll(/^\s*([\d.]+)-([\d.]+) s\s+WARN SNAP\s+shot (\S+)\s+diff ([\d.]+)/gm))]
  .map((m) => ({ a: +m[1], b: +m[2], shot: m[3], d: +m[4] })).filter((x) => x.d >= 3 && x.d <= 35).sort((p, q) => q.d - p.d).slice(0, 10);
const heads = [...(steps.find((s) => s.name === "headcheck").text.matchAll(/^([\d.]+)-([\d.]+) s\s+WARN (HEAD_POP|NECK_GAP|NECK_POP)\s+shot (\S+)/gm))].map((m) => ({ a: +m[1], b: +m[2], kind: m[3], shot: m[4] }));
const headNote = (x) => [...new Set(heads.filter((h) => h.shot === x.shot && h.a <= x.b * speed + 1e-6 && h.b >= x.a * speed - 1e-6).map((h) => h.kind))].map((k) => ` + HEAD ${k}`).join("");
if (snaps.length) {
  const dir = join(dirname(out), "look-first"), list = join(dir, "snaps.md");
  mkdirSync(dir, { recursive: true });
  writeFileSync(list, snaps.map((x, i) => `FIX ${i + 1} shot ${x.shot} ${(x.a * speed).toFixed(2)}-${(x.b * speed).toFixed(2)} s pose jump, diff ${x.d}`).join("\n") + "\n");
  const r = spawnSync("node", [join(here, "solcheck.mjs"), list, o.video, dir], { encoding: "utf8" });
  md.splice(4, 0, "## LOOK FIRST: the 10 biggest pose jumps inside shots", "", `Burst sheets: ${dir}/item-FIX<n>.jpg${r.status ? " (solcheck failed: " + (r.stderr || "").trim().split("\n").pop() + ")" : ""}. Each is a real in-between to add, a planned cut (mark the motioncheck line "intended"), or fine.`, "", ...snaps.map((x, i) => `${i + 1}. ${x.a.toFixed(2)}-${x.b.toFixed(2)} s  shot ${x.shot}  diff ${x.d}${headNote(x)}`), "");
}
writeFileSync(out, md.join("\n"));
for (const s of steps) console.log(`${s.name.padEnd(12)} exit ${s.code}  ${s.code !== 0 && s.code !== 1 ? "TOOL ERROR: did not run, nothing verified" : `${s.n} findings`}`);
console.log(`precheck: ${total} findings -> ${out}${errored.length ? `  (ERROR: ${errored.map((s) => s.name).join(", ")} did not run)` : fail ? "  (FAIL: fix before the Sol pack)" : ""}`);
process.exit(errored.length ? 2 : fail ? 1 : 0);

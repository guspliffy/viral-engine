// Bloody Mary: read every line of lines.json with VoxCPM2 (engine/voice/vox.py), then tempo x1.15 (story.md "voices
// 15% faster") with the words re-timed. Out: out/legend-mary/vo/<id>.wav + <id>.words.json. Only missing lines are read
// (delete a wav to re-read it). Seeds fixed per line -> deterministic.
//   node storyboards/series/legend/bloody-mary/bm-voices.mjs [L05 L07 ...]
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
const SPEC = JSON.parse(readFileSync("storyboards/series/legend/bloody-mary/lines.json", "utf8"));
const VO = "out/legend-mary/vo", RAW = VO + "/raw", TEMPO = 1.15;
mkdirSync(RAW, { recursive: true });
const only = process.argv.slice(2);
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 100000;
const jobs = SPEC.lines.filter(([id]) => (only.length ? only.includes(id) : !existsSync(`${VO}/${id}.wav`))).map(([id, who, text, dir]) => {
  const v = SPEC.voices[who];
  return { id, af: v.af, df: v.df, out: resolve(`${RAW}/${id}.wav`), text, style: [v.style, dir].filter(Boolean).join(", "), ref: resolve(v.ref), seed: hash(id + text + (process.env.SEEDX ?? SPEC.seedx?.[id] ?? "")), ...(v.steps ? { steps: v.steps } : {}), ...(v.cfg ? { cfg: v.cfg } : {}) };
});
if (!jobs.length) { console.log("all voices read"); process.exit(0); }
const r = spawnSync("engine/voice/.venv-vox/bin/python", ["engine/voice/vox.py"], { input: JSON.stringify({ jobs }), stdio: ["pipe", "inherit", "inherit"] });
if (r.status !== 0) process.exit(r.status);
for (const j of jobs) {
  const af = [`atempo=${TEMPO}`, j.af].filter(Boolean).join(",");
  let src = j.out;   // voices with "df": <dB> go through DeepFilterNet3 (engine/voice/df-enhance.py) before the tempo and the af chain
  if (j.df) { src = j.out.replace(/\.wav$/, ".df.wav"); const d = spawnSync("engine/voice/.venv-vox/bin/python", ["engine/voice/df-enhance.py", j.out, src, String(j.df)], { stdio: "inherit" }); if (d.status !== 0) process.exit(d.status); }
  const f = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", src, "-af", af, "-ar", "48000", "-c:a", "pcm_s16le", `${VO}/${j.id}.wav`], { stdio: "inherit" });
  if (f.status !== 0) process.exit(1);
  const w = existsSync(j.out + ".words.json") ? JSON.parse(readFileSync(j.out + ".words.json", "utf8")) : [];
  writeFileSync(`${VO}/${j.id}.words.json`, JSON.stringify(w.map(([t, a, b]) => [t, +(a / TEMPO).toFixed(3), +(b / TEMPO).toFixed(3)])));
  const heard = w.map((x) => x[0]).join(" ");
  console.log(`${j.id} ${(w.at(-1)?.[2] / TEMPO || 0).toFixed(2)} s | ${heard}`);
}

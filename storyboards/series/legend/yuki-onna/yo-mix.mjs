// The sound mix for yo-draft1: voices (times from yo.mjs) + yo-* beds + sfx.
//   node storyboards/series/legend/yuki-onna/yo-mix.mjs out/legend-yuki/mix.wav
// music: assets/music/ai (yo-*), sfx: assets/sfx/ai (yo-frost, yo-breath, yo-ice-creak + library sounds).
// HARD DROPOUT: all sound out from the end of L14 ("...in the snow") until L15 "It was me" (shot 17, the needle).
// The score turns at L15 (yo-turn). Cut to silence at DUR (last shot).
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE, WDt as w, WEt as we } from "./yo.mjs";
const OUT = "out/legend-yuki", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => JSON.parse(readFileSync(`assets/${d}/ai/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("music"), SFX = man("sfx"), missing = [];
const find = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (!m || !m.files.length) { if (!missing.includes(id)) missing.push(id); return null; } return `assets/${dir}/ai/${m.files[k % m.files.length]}`; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25, extra = "") => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},${extra}`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end;
const S = (id) => TIMELINE.find((s) => s.id === id);
for (const ln of Object.values(LINE)) {
  const g = ln.who === "Y" ? (ln.id === "L04" || ln.id === "L05" ? 2.5 : 1.15) : ln.who === "M" ? 1.1 : 1.0, fl = `${OUT}/vo/${ln.id}.wav`;
  if (!ln.cuts.length) { add(fl, ln.at, g); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
const G = 0.45;
const M = (id, a, b, g, fi, fo, extra) => loop(find(MUS, "music", id), a, b, g, fi, fo, extra);
const DROP0 = we("L14", "snow") + 0.12, DROP1 = at("L15");
M("yo-open", 0, at("L06") - 0.15, G, 0.02, 0.6);                                    // the storm score, from 0.0
M("yo-morning", at("L06") - 0.1, at("L07") + 0.4, G, 0.3, 0.5);                      // grey dawn
M("yo-calm", at("L07") + 0.3, at("L11") - 0.1, G * 0.9, 0.5, 0.4);                   // the calm years
M("yo-uneasy", at("L11") - 0.05, S("14").at + 0.3, G, 0.2, 0.5);                      // neighbours age
M("yo-lamp", S("14").at, DROP0, G * 0.9, 0.5, 0.3);                                  // the lamp room; out by "snow"
M("yo-turn", DROP1, at("L18") - 0.05, G * 1.05, 0.02, 0.3);                           // the turn: hit on "It was me"
M("yo-turn", at("L18") - 0.05, we("L19", "them") + 0.4, G * 0.5, 0.3, 0.5, "lowpass=f=1400,");  // drops to strings under his plea
M("yo-end", at("L20") - 0.15, DUR - 0.05, G, 0.4, 0.03);                             // morning after; cut to silence with the picture
// ---- sfx
const one = (id, t, g = 0.8, len = 3, k = 0) => add(find(SFX, "sfx", id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,`);
const lp = (id, a, b, g, fi = 0.4, fo = 0.4) => loop(find(SFX, "sfx", id, 0), a, b, g, fi, fo);
lp("storm-wind", 0, at("L06") - 0.1, 0.4, 0.05, 0.6);
one("yo-breath", 0.2, 0.7, 3.2); one("yo-frost", S("2").at, 0.6, 3);
lp("heartbeat", S("3b").at, S("4").at + 0.6, 0.5, 0.3, 0.3);
one("yo-ice-creak", S("4").at + 0.1, 0.7, 1.6); one("yo-ice-creak", S("4b").at, 0.6, 1.6, 1);
one("yo-frost", S("6").at, 0.7, 3);
lp("storm-wind", S("7").at - 0.2, S("7").end - 0.3, 0.8, 0.2, 0.15);
one("wood-door-creak", S("7").at + 0.1, 0.6, 1.6); one("door-slam", S("7").end - 0.28, 0.9, 1.2);
lp("winter-wind", at("L06") + 0.2, at("L07") - 0.1, 0.18, 0.4, 0.5);
// chops (every impact of the swing cycle) and the snow on his neck
{ const s9 = S("9"), td = Math.max(1.6, w("L07", "told") - s9.at - 0.4); for (let u = Math.PI / 2 / 2.2; u < td + 0.3; u += Math.PI / 2.2) one("mortar-thud", s9.at + u, 0.5, 0.6); one("cushion-poof", s9.at + td + 0.75, 0.6, 0.8); }
lp("winter-wind", S("14").at, DROP0 - 0.3, 0.12, 0.8, 0.5);
one("yo-breath", DROP1, 0.9, 3); one("yo-frost", DROP1 + 0.9, 0.7, 3, 1);
one("yo-frost", at("L16"), 0.8, 4, 2);
one("yo-ice-creak", at("L17") + 0.3, 0.6, 1.6, 2);
one("yo-breath", S("23").at, 0.8, 3, 1); lp("winter-wind", S("23").at, at("L20") + 0.3, 0.3, 0.3, 0.6);
one("yo-frost", at("L21") + 1.6, 0.6, 3, 3); lp("winter-wind", at("L21") - 0.1, DUR - 0.05, 0.2, 0.5, 0.03);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");

#!/usr/bin/env node
// The horror shelf: every sound and cue for folklore, sorted by mood and event, measured (Jonny, 22 Dec 2026: "sort the
// horror effects and instruments we already used by mood", "add more sounds and effects then").
//
//   node tools/sound/shelf.mjs closer door            what fits: any mood and event, any word of the description
//   node tools/sound/shelf.mjs shock body --real      only real recordings (--music, --sfx, --all)
//   node tools/sound/shelf.mjs                        the moods and events, with counts
//   node tools/sound/shelf.mjs --build                measures everything again -> assets/sfx/horror-shelf.json + docs/HORROR-SOUNDS.md
//
// In a mix script:
//   import { shelf } from "../../../../tools/sound/shelf.mjs";
//   const s = shelf("bs-latch", 2);      // { file, skip, hit, gain(level) }: file from the repo root
//   atrim=start=${s.skip}                // cuts the quiet lead-in many files begin with
//   start it at t - (s.hit - s.skip)     // so the loudest moment falls on the picture
//   volume=${s.gain(-20)}                // every sound comes out equally loud: -20 LUFS (its loudest 400 ms); beds about -38
// Refuses the old PotatoBrawl sounds that Jonny doesn't want in folklore.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..", ".."), OUT = "assets/sfx/horror-shelf.json", DOC = "docs/HORROR-SOUNDS.md";
export const MOODS = { uneasy: "something is wrong", closer: "it comes", shock: "now", chase: "run", body: "disgust", grief: "sad", warm: "before and after", place: "background" };
const json = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8").replace(/\bNaN\b/g, "null"));
let SH = null;
const load = () => (SH ??= json(OUT));

export function shelf(id, take = 0) {
  const d = load(), s = d.sounds.find((x) => x.id === id);
  if (d.banned.includes(id)) throw new Error(`shelf: "${id}" is an old PotatoBrawl sound, not for folklore`);
  if (!s) throw new Error(`shelf: no "${id}"; search with node tools/sound/shelf.mjs <mood> <event>`);
  const t = s.takes[take % s.takes.length];
  return { ...t, id, kind: s.kind, gain: (level = -20) => +(10 ** ((level - t.lufs) / 20)).toFixed(3) };
}

// one take: K-weighted level per 10 ms -> lead-in, hit, loudness
const measure = (file, place) => new Promise((ok, no) => {
  const p = spawn("ffmpeg", ["-v", "error", "-i", join(ROOT, file), "-af", "highshelf=f=1682:g=4:t=q:w=0.7,highpass=f=38", "-ac", "1", "-ar", "24000", "-f", "f32le", "-"]), b = [];
  p.stdout.on("data", (x) => b.push(x)); p.on("close", (c) => {
    if (c) return no(new Error(`can't read ${file}`));
    const buf = Buffer.concat(b), x = new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + (buf.length & ~3))), e = [];
    for (let i = 0; i < x.length; i += 240) { let s = 0; const n = Math.min(240, x.length - i); for (let k = i; k < i + n; k++) s += x[k] * x[k]; e.push(s / 240); }
    const m = Math.max(...e); let run = 0, top = 0;
    e.forEach((v, i) => { run += v - (i >= 40 ? e[i - 40] : 0); top = Math.max(top, run / 40); });
    let hit = e.findIndex((v) => v >= m / 2); while (hit + 1 < e.length && e[hit + 1] >= e[hit]) hit++;
    const on = place ? 0 : Math.max(0, e.findIndex((v) => v >= m / 100) - 1);     // first moment within 20 dB of the loudest
    ok({ file, sec: +(x.length / 24000).toFixed(2), skip: on < 3 ? 0 : on / 100, hit: hit / 100, lufs: +(-0.691 + 10 * Math.log10(top + 1e-12)).toFixed(1) });
  });
});

function used(ids) {   // which folklore videos name each id
  const u = {}, L = join(ROOT, "storyboards/series/legend"), walk = (d, v) => readdirSync(d).forEach((f) => {
    const p = join(d, f), st = statSync(p);
    if (st.isDirectory()) return f === "node_modules" || f === "out" ? 0 : walk(p, v ?? f);
    if (v && /(mix|cues|score|sound).*\.(mjs|py|json)$/.test(f) && st.size < 1e6) for (const m of readFileSync(p, "utf8").matchAll(/["'`](?:ai\/)?([a-z0-9][a-z0-9/-]*[a-z0-9])["'`]/g)) if (ids.has(m[1])) (u[m[1]] ??= new Set()).add(v);
  });
  walk(L, null); return u;
}

async function build() {
  const lib = new Map(), banned = [], put = (id, o) => lib.has(id) || lib.set(id, o);
  for (const [dir, kind] of [["assets/sfx/real", "sfx"], ["assets/music/cues", "music"], ["assets/sfx/ai", "sfx"], ["assets/music/ai", "music"]])
    for (const s of json(`${dir}/manifest.json`).sounds) if ((s.files ??= s.takes?.map((t) => t.file))?.length) put(s.id, { id: s.id, kind, event: s.event || "music", moods: s.moods, says: s.says && s.moods ? s.says : String([s.prompt].flat()[0] || "").replace(/,? (no|without) [^,.]*/g, "").slice(0, 110),
      from: dir.split("/").pop(), marks: s.takes?.length && s.hit === undefined ? null : s.hit, files: s.files.map((f) => `${dir}/${f}`) });
  const cat = json("assets/sfx/catalog.json").sounds;
  for (const [id, c] of Object.entries(cat)) if (!lib.has(id) && c.files?.some((f) => f.startsWith("kenney/"))) banned.push(id);
  for (const [i, l] of readFileSync(join(ROOT, "assets/sfx/horror-moods.txt"), "utf8").split("\n").entries()) {
    if (!l.trim() || l[0] === "#") continue;
    const [event, moods, ids] = l.split("|").map((x) => x.trim());
    for (const id of ids.split(/\s+/)) {
      if (event === "BANNED") { if (!banned.includes(id)) banned.push(id); continue; }
      if (banned.includes(id)) throw new Error(`horror-moods.txt line ${i + 1}: "${id}" is banned and sorted`);
      if (!lib.has(id) && cat[id]?.files) put(id, { id, kind: "sfx", says: cat[id].says || id, from: "catalog", files: cat[id].files.map((f) => `assets/sfx/${f}`) });
      const s = lib.get(id); if (!s) throw new Error(`horror-moods.txt line ${i + 1}: no sound "${id}"`);
      if (s.moods) throw new Error(`horror-moods.txt line ${i + 1}: "${id}" is sorted twice`);
      Object.assign(s, { event, moods: moods.split(" ") });
    }
  }
  const u = used(new Set(lib.keys())), open = [...lib.values()].filter((s) => !s.moods && u[s.id] && !banned.includes(s.id)).map((s) => s.id);
  const S = [...lib.values()].filter((s) => s.moods), jobs = S.flatMap((s) => s.files.map((f, k) => [s, k, f]));
  const old = new Map(existsSync(join(ROOT, OUT)) ? load().sounds.flatMap((s) => s.takes.map((t) => [t.file, t])) : []);   // a file of the same size keeps its measurement
  for (const s of S) { const bad = s.moods.filter((m) => !MOODS[m]); if (bad.length) throw new Error(`${s.id}: unknown mood ${bad}`); s.takes = []; }
  let j = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (j < jobs.length) { const [s, k, f] = jobs[j++], bytes = statSync(join(ROOT, f)).size; s.takes[k] = old.get(f)?.bytes === bytes ? old.get(f) : { ...await measure(f, s.kind === "music" || s.moods.includes("place")), bytes }; if (typeof s.marks === "number") s.takes[k].hit = s.marks; } }));
  const sounds = S.map(({ id, kind, event, moods, says, from, takes }) => ({ id, kind, event, moods, says, from, used: u[id]?.size || 0, takes }));
  writeFileSync(join(ROOT, OUT), `{"about":"Generated by tools/sound/shelf.mjs --build; edit horror-moods.txt or real/picks.txt, not this.","banned":${JSON.stringify(banned)},"sounds":[\n${sounds.map((s) => JSON.stringify(s)).join(",\n")}\n]}\n`);
  const ev = [...new Set(sounds.map((s) => s.event))].filter((e) => e !== "music"), row = (l) => l.sort((a, b) => (b.from === "real") - (a.from === "real") || b.used - a.used).map((s) => (s.from === "real" || s.from === "cues" ? `**${s.id}**` : s.id)).join(", ");
  writeFileSync(join(ROOT, DOC), `# The horror sounds, by mood\n\nGenerated by \`node tools/sound/shelf.mjs --build\`. Search: \`node tools/sound/shelf.mjs closer door\`. How to use one in a mix: the header of \`tools/sound/shelf.mjs\`.\n**Bold** = real recording or a cue on recorded instruments. Each sound stands under its first mood; the search knows all of them.\nNever in folklore: everything in kenney/ and ${banned.filter((b) => !cat[b]?.files?.some((f) => f.startsWith("kenney/"))).join(", ")}.\n` +
    Object.entries(MOODS).map(([m, t]) => { const l = sounds.filter((s) => s.moods[0] === m); return `\n## ${m}: ${t}\n\n${[...ev, "music"].map((e) => [e, l.filter((s) => s.event === e)]).filter(([, x]) => x.length).map(([e, x]) => `- ${e}: ${row(x)}`).join("\n")}\n`; }).join(""));
  const T = sounds.flatMap((s) => s.takes);
  console.log(`${sounds.length} sounds (${sounds.filter((s) => s.from === "real").length} real, ${sounds.filter((s) => s.kind === "music").length} music), ${T.length} takes, ${T.filter((t) => t.skip >= 0.05).length} begin with a quiet lead-in`);
  if (open.length) console.log(`used in a folklore video but not sorted yet (add to horror-moods.txt): ${open.join(" ")}`);
}

function search(a) {
  const d = load(), fl = a.filter((x) => x.startsWith("--")), w = a.filter((x) => !x.startsWith("--")).map((x) => x.toLowerCase()), has = (f) => fl.includes(f);
  let l = d.sounds.filter((s) => (!has("--real") || ["real", "cues"].includes(s.from)) && (!has("--music") || s.kind === "music") && (!has("--sfx") || s.kind === "sfx"));
  if (!w.length && !has("--all")) {
    const n = (f) => Object.entries(l.flatMap(f).reduce((o, k) => ({ ...o, [k]: (o[k] || 0) + 1 }), {})).map(([k, v]) => `${k} ${v}`).join(", ");
    return console.log(`moods: ${n((s) => s.moods)}\nevents: ${n((s) => [s.event])}\nsearch: node tools/sound/shelf.mjs <mood> <event or word>`);
  }
  const fit = (s) => w.reduce((n, x) => n + (s.event === x ? 4 : s.moods[0] === x ? 4 : s.moods.includes(x) ? 3 : s.id.includes(x) ? 3 : s.says.toLowerCase().includes(x) ? 2 : -9), 0);
  l = l.map((s) => [fit(s), s]).filter(([n]) => n > 0 || !w.length).sort(([a, x], [b, y]) => b - a || (y.from === "real") - (x.from === "real") || y.used - x.used).map(([, s]) => s);
  for (const s of has("--all") ? l : l.slice(0, 15)) {
    const t = s.takes, r = (k) => [...new Set(t.map((x) => x[k]))], span = (v) => (v.length > 1 ? `${Math.min(...v)}-${Math.max(...v)}` : `${v[0]}`);
    const hit = t.some((x) => x.hit - x.skip >= 0.15) ? `, loudest at ${t.map((x) => x.hit).join("/")}` : "";
    console.log(`${s.id.padEnd(18)} ${s.event.padEnd(8)} ${s.moods.join(",").padEnd(20)} ${t.length} take${t.length > 1 ? "s" : " "} ${span(r("sec"))} s${Math.max(...r("skip")) ? `, skip ${t.map((x) => x.skip).join("/")}` : ""}${hit}  ${["real", "cues"].includes(s.from) ? "REAL " : ""}${s.used ? `used in ${s.used} ` : ""}"${s.says.slice(0, 80)}"`);
  }
  console.log(`${Math.min(l.length, has("--all") ? 1e9 : 15)} of ${l.length} (${d.sounds.length} on the shelf)`);
}
if (process.argv[1] && basename(process.argv[1]) === "shelf.mjs") { const a = process.argv.slice(2); a.includes("--build") ? await build() : existsSync(join(ROOT, OUT)) ? search(a) : console.log("run --build first"); }

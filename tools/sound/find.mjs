#!/usr/bin/env node
// Sound library search (Jonny, 3 Dec 2026: "we should start reusing sounds for different videos if they fit the
// scene"). The library holds ~430 effects and ~180 music beds from past videos, but most ids carry the video's prefix
// (`vl-m-morning`, `hs-crickets`), so nobody found them and ten night-cricket beds were generated for ten videos.
// This searches ids, tags, mood, the catalog's "says" line and the generation prompt (its "no ..." parts left out),
// and names the videos that already used each sound (a sound in a merged video passed Jonny's ear).
//
//   node tools/sound/find.mjs crickets night               best 12 matches, effects and music
//   node tools/sound/find.mjs --music --mood horror cello  music beds only, mood filter
//   node tools/sound/find.mjs --sfx --used knock           only sounds a merged video already used
//   node tools/sound/find.mjs --all --music --mood myth    every match, not just 12
// One line each: kind, id (svg2d mix scripts take it as is; 3D storyboards write generated ones as `ai/<id>`),
// seconds, loop, tags/mood, the folders that used it, what it is.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const mood = opt("--mood");
const words = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--mood").map((w) => w.toLowerCase());
const json = (p) => (existsSync(join(ROOT, p)) ? JSON.parse(readFileSync(join(ROOT, p), "utf8")) : null);
// the prompt without what it asks to leave out ("no wind, no voices")
const positive = (p) => String(p || "").toLowerCase().replace(/\b(no|without|not)\s+[a-z ]+?(?=[,.;]|$)/g, "");

function library() {
  const out = new Map();
  const add = (s) => { const k = `${s.kind}:${s.id}`; out.set(k, { ...(out.get(k) || {}), ...s }); };
  for (const [id, v] of Object.entries(json("assets/sfx/catalog.json")?.sounds || {}))
    add({ kind: "sfx", id: id.replace(/^ai(-package)?\//, ""), says: v.says || "",
      tags: [v.family].filter((f) => f && f !== "unsorted"), source: v.source });
  for (const dir of ["ai", "ai-package"]) {
    for (const s of json(`assets/sfx/${dir}/manifest.json`)?.sounds || [])
      add({ kind: "sfx", id: s.id, tags: s.tags || [], dur: s.durationSec, prompt: positive((s.prompt || [])[0]) });
    for (const s of json(`assets/music/${dir}/manifest.json`)?.sounds || [])
      add({ kind: "music", id: s.id, tags: s.tags || [], mood: s.mood, dur: s.durationSec, loop: s.loopable,
        bpm: s.bpm, prompt: positive((s.prompt || [])[0]) });
  }
  return [...out.values()];
}

// which storyboard folders name each id (generators, mix scripts, small storyboard JSON)
function usedIn(ids) {
  const used = new Map(ids.map((id) => [id, new Set()]));
  const walk = (d) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f), st = statSync(p);
      if (st.isDirectory()) { if (f !== "node_modules" && f !== "out") walk(p); continue; }
      if (!/\.(mjs|json)$/.test(f) || st.size > 1.5e6) continue;
      const text = readFileSync(p, "utf8");
      for (const m of text.matchAll(/["'`](?:ai\/)?([a-z0-9][a-z0-9-]*[a-z0-9])["'`]/g)) {
        const u = used.get(m[1]);
        if (u) u.add(relative(join(ROOT, "storyboards"), p).split("/").slice(0, -1).slice(-2).join("/") || "storyboards");
      }
    }
  };
  walk(join(ROOT, "storyboards"));
  return used;
}

const lib = library().filter((s) => (flag("--music") ? s.kind === "music" : flag("--sfx") ? s.kind === "sfx" : true))
  .filter((s) => !mood || (s.mood || "").toLowerCase() === mood.toLowerCase() || (s.tags || []).includes(mood));
const score = (s) => {
  if (!words.length) return 1;
  const strong = `${s.id} ${(s.tags || []).join(" ")} ${s.mood || ""} ${s.says || ""}`.toLowerCase();
  const weak = s.prompt || "";
  let n = 0;
  for (const w of words) n += strong.includes(w) ? 3 : weak.includes(w) ? 1 : -2;
  return n;
};
const used = usedIn(lib.map((s) => s.id));
let hits = lib.map((s) => ({ ...s, score: score(s), used: [...used.get(s.id)] })).filter((s) => s.score > 0);
if (flag("--used")) hits = hits.filter((s) => s.used.length);
hits.sort((a, b) => b.score - a.score || b.used.length - a.used.length || a.id.localeCompare(b.id));
const shown = flag("--all") ? hits : hits.slice(0, 12);
for (const s of shown) {
  const what = (s.says && !/not yet measured/.test(s.says) ? s.says : s.prompt || s.says || "").replace(/\s+/g, " ").trim().slice(0, 90);
  const tag = [...new Set([s.mood, ...(s.tags || [])].filter(Boolean))].slice(0, 4).join(",");
  const used = s.used.length ? `used: ${s.used.slice(0, 3).join(" ")}${s.used.length > 3 ? ` +${s.used.length - 3}` : ""}` : "unused";
  console.log(`${s.kind.padEnd(5)} ${s.id.padEnd(22)} ${s.dur ? `${s.dur.toFixed(1)}s` : "  -  "}${s.loop ? " loop" : ""}  [${tag}]  ${used}  "${what}"`);
}
console.log(`${shown.length} of ${hits.length} matches (${lib.length} sounds searched)${hits.length > shown.length ? "; --all for every match" : ""}`);

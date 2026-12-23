// First-10-seconds check at the SCRIPT stage (Jonny, 1 Dec 2026: "thats sounds good"; ON TRIAL), before anything is built.
//   node tools/svg2d/hookcheck.mjs <lines.json> [--shots SHOTS.md] [--wps 3.0] [--until 10] [--strict]
// Also: the read-through of the first line, the names and the narrator (readThrough, 22 Dec 2026).
// Why: the 1 Dec read (project files analytics/2026-12-01-first-10s-hooks/README.md): 15 of 16 folklore/crime openings
// leave the hook scene between 3 and 7 s for a new place or time with a name, country, date or backstory line ("In
// Taiwan, the seventh month...", "In 1902, the English writer...", "Kasuya, Japan. 2008.", "Kenta's first day..."), and
// that is where viewers leave (folklore keeps 21 % at 10 s, PotatoBrawl 48 %). The Instagram hits (Lechuza, Sandman,
// Night Marchers) stay with the threat to 10 s. What costs is a cut AWAY from the threat; a name said over the threat in
// the same place is fine.
// How: no voices yet, so each line's posted start is estimated from words (--wps words per posted second, default 3.0,
// fitted on 8 posted resets: 2.7-4.0; the lower end flags a little early, on purpose). Every line that starts before
// --until posted seconds is scanned for reset markers:
//   PLACE      "In <Place>," / "In old <Place>" / "<Town>, <Country>. <year>."  (a new place)
//   TIME       a year, "days later", "that afternoon", "last Christmas", "at nine", "o'clock", "long ago" (a new time)
//   BACKSTORY  "<Name>'s first day / grandma / stepmother ...", "the English writer", "wrote the story" (new people)
//   NAME       "(In <Place>,) they call her/him ...": a note, not a reset: fine when said over the threat in the hook's
//              place (Lechuza, Night Marchers: Instagram hits); a reset when the picture cuts away for it (Drude, Ghost Month)
// With --shots, shot-table rows whose line starts before --until are scanned for an AWAY picture (dawn, morning,
// daytime, sunny, village, street, exterior, establishing, empty, alley, flashback, years later).
// Proof on 28 made legend + crime scripts: 20 get a reset finding at the script stage; 6 more only a NAME note, which
// is right for the Instagram hits Lechuza and Night Marchers; Drude, El Coco, Strigoi and Am I pretty reset in the
// picture, so their SHOTS.md decides. Missed: Pandora (backstory as dialogue, "He had just stolen fire").
// Every finding is a WARN (exit 0; --strict exits 1): move the line or the picture after 10 s, or keep it over the
// threat in the same place and write that next to the shot.
import { readFileSync, existsSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { POSTED_SPEED } from "./posted-speed.mjs";

// Voice refs (Jonny, 2 Dec 2026: legend-kid-ref came back in Bloody Mary after he had rejected it twice): every "ref" a
// lines.json names (any depth: "voices": {"K": {"ref": "engine/voice/targets/x.wav"}}, "targets/x.wav", absolute paths)
// is looked up by file name in engine/voice/refs.json. "cast": "<name>" = a voice of engine/voice/cast.json. rejected = FAIL VOICE (exit 1), trial or not listed = NOTE VOICE.
export function voiceRefs(d, out = new Set()) {
  if (Array.isArray(d)) for (const x of d) voiceRefs(x, out);
  else if (d && typeof d === "object") for (const [k, v] of Object.entries(d)) { if (k === "ref" && typeof v === "string" && /\.wav$/i.test(v)) out.add(basename(v)); else voiceRefs(v, out); }
  return out;
}
export function checkVoices(d, refsPath = join(dirname(fileURLToPath(import.meta.url)), "../../engine/voice/refs.json")) {
  const reg = existsSync(refsPath) ? JSON.parse(readFileSync(refsPath, "utf8")) : {}, out = [];
  const castPath = join(dirname(refsPath), "cast.json"), cast = existsSync(castPath) ? JSON.parse(readFileSync(castPath, "utf8")) : {}, refs = voiceRefs(d);
  for (const v of Object.values(d?.voices ?? {})) if (v?.cast) { if (cast[v.cast]?.ref) refs.add(basename(cast[v.cast].ref)); else out.push({ fail: true, msg: `FAIL VOICE no voice "${v.cast}" in engine/voice/cast.json` }); }
  for (const f of [...refs].sort()) {
    const e = reg[f];
    if (!e || f === "_about") out.push({ fail: false, msg: `NOTE VOICE ${f} not in engine/voice/refs.json: add it with Jonny's verdict` });
    else if (e.status === "rejected") out.push({ fail: true, msg: `FAIL VOICE ${f}: ${e.note}` });
    else if (e.status === "trial") out.push({ fail: false, msg: `NOTE VOICE ${f} is on trial: ${e.note}` });
  }
  return out;
}

// Story read-through before any voice is recorded (Jonny, 22 Dec 2026: "gof ro it"). Folklore only for the narrator: Jiangshi
// and the Selkie were made without him ("so far the narrator worked quite well"). First line and names for every script:
// "That's Mom's voice. That's not Mom's leg." ("the 2x thats in a row like this seems poor produced") and "Windigo" in the
// lines of The Wendigo were heard only in the finished films.
//   NARRATOR  no line of role N, or N is not the usual voice                    = FAIL
//   REPEAT    two sentences in a row of the first two lines open the same way   = WARN (he, she, the ... are fine)
//   SPELLING  two spellings of one name, one letter apart, in lines and _about  = WARN
//   NAMES     every name with its spoken spelling from the "say" map            = the list to read aloud
const NARRATOR_REF = "reaper-ref.wav";
const castRef = (name) => { try { return JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../../engine/voice/cast.json"), "utf8"))[name]?.ref; } catch { return ""; } };
const PLAIN = new Set("a an the i you he she it we they his her my your their and but so then".split(" "));
const wordsOf = (s) => s.match(/[\p{L}][\p{L}'’-]*/gu) || [];
const bare = (w) => w.replace(/['’]s?$/u, "");
const sentences = (s) => s.split(/(?<=[.!?…])\s+/u).filter((x) => wordsOf(x).length);
function oneLetterApart(a, b) { // one letter changed, added or missing; an ending does not count (Kate / Kates, German / Germany)
  if (a.startsWith(b) || b.startsWith(a) || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0; while (i < a.length && a[i] === b[i]) i++;
  while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
}
// capitalised words; one that opens a sentence counts only when `known` has it (the names in _about)
function namesIn(text, known = new Set()) {
  const out = new Set();
  for (const s of sentences(text)) wordsOf(s).forEach((w, i) => { if (/^\p{Lu}\p{Ll}{2}/u.test(w) && (i || known.has(bare(w)))) out.add(bare(w)); });
  return out;
}
export function readThrough(d, { folklore = false } = {}) {
  const lines = (Array.isArray(d) ? d : d.lines).filter(Array.isArray), say = d.say || {}, out = [];
  if (folklore) {
    const n = lines.filter((l) => l[1] === "N").length, v = d.voices?.N, ref = basename(v?.ref || castRef(v?.cast) || "");
    if (!n) out.push({ fail: true, msg: `FAIL NARRATOR no line of role N: the usual narrator (${NARRATOR_REF}) tells every folklore story, also from a character's side` });
    else if (ref !== NARRATOR_REF) out.push({ fail: true, msg: `FAIL NARRATOR role N reads with ${ref || "no ref"}, not the usual ${NARRATOR_REF}` });
    else out.push({ fail: false, msg: `narrator: ${n} of ${lines.length} lines` });
  }
  const open = lines.slice(0, 2).flatMap((l) => sentences(l[2])).map((s) => wordsOf(s)[0].toLowerCase());
  open.forEach((w, i) => { if (i && w === open[i - 1] && !PLAIN.has(w)) out.push({ fail: false, msg: `WARN REPEAT    two sentences in a row open with "${w}": read them aloud, keep it only if it is meant` }); });
  const about = namesIn(d._about || ""), names = new Map();
  for (const l of lines) for (const n of namesIn(l[2], about)) names.set(n, []);
  for (const l of lines) for (const w of new Set(wordsOf(l[2]).map(bare))) names.get(w)?.push(l[0]);
  const known = [...new Set([...names.keys(), ...about])];
  for (const n of names.keys()) for (const k of known) if (n.length > 4 && oneLetterApart(n.toLowerCase(), k.toLowerCase()) && (!names.has(k) || n < k)) out.push({ fail: false, msg: `WARN SPELLING  "${n}" (${names.get(n).join(" ")}) and "${k}" (${names.has(k) ? names.get(k).join(" ") : "_about"}): one spelling per name` });
  if (names.size) out.push({ fail: false, msg: `names to read aloud: ${[...names].map(([n, ids]) => `${n} (${ids.map((id) => id + (say[id] ? " say" : "")).join(" ")})`).join(", ")}` });
  return out;
}

const MARKS = [
  ["PLACE", /\bIn (old |ancient )?[A-Z][a-zA-ZÀ-ſ]+(?:,? [A-Z][a-zA-Z]+)?[,.]/],
  ["PLACE", /^[A-Z][a-zA-Z]+(?:, [A-Z][a-zA-Z ]+)?\. (1[0-9]{3}|20[0-9]{2})\./],
  ["TIME", /\b(1[5-9][0-9]{2}|20[0-2][0-9])\b/],
  ["TIME", /\b(days|weeks|months|years|hours|centuries) (later|earlier|before|ago)\b/i],
  ["TIME", /\b(last|that|next|one) (christmas|summer|winter|fall|autumn|spring|week|month|year|morning|afternoon|evening|day)\b/i],
  ["TIME", /\b(o'clock|long ago|once upon a time)\b/i],
  ["BACKSTORY", /\b[A-Z][a-z]+'s (first|grandma|grandpa|grandmother|grandfather|mother|father|mom|dad|stepmother|family|farm|house)\b/],
  ["BACKSTORY", /\b(the (English|German|French|American|Japanese) writer|wrote the story|this isn't an old legend)\b/i],
  ["NAME", /\bthey call (her|him|it|them)\b|\bthey're called\b/i],
];
// The country as the first words of the rule sentence (folklore paper v5, Jonny 11 Dec 2026 "add them"): "In Scotland, if
// you see...", "In Austria, when you hear bells, never ...". Allowed only, never a template; the place still has to open
// the line and the same sentence must carry the rule (if/when you, don't, never). "In Taiwan, the seventh month is ..." stays a PLACE reset.
const RULE_PLACE = /^In (old |ancient )?[A-Z][a-zA-ZÀ-ſ]+(?:,? [A-Z][a-zA-Z]+)?, (?:(?:if|when) (?:you|someone|a|an)\b|(?:never|don't|do not)\b)/i;
const AWAY = /\b(dawn|morning|daytime|day ?light|sunny|village|town square|exterior|establishing|empty|alley|flashback|years later|days later|portrait)\b/i;

export function scan(lines, { wps = 3.0, until = 10 } = {}) {
  const out = []; let words = 0;
  for (const [id, who, text] of lines) {
    const t = words / wps;
    if (t >= until) break;
    const named = MARKS.at(-1)[1].test(text); // "In Mexico, they call her ..." = a name line: fine over the threat (Lechuza, Night Marchers)
    const ruled = RULE_PLACE.test(text); // "In Austria, if you hear bells, don't ..." = the place is part of the rule: allowed (paper v5)
    for (const [kind, rx] of MARKS) { const m = text.match(rx); if (m && !((named || ruled) && kind === "PLACE")) out.push({ t, id, kind, hit: m[0], text }); }
    words += text.split(/\s+/).filter(Boolean).length;
  }
  return out;
}
// Story length from the script (Jonny, 1 Dec 2026, the Hidebehind at 40.5 s: "really good. but sad that its so short"):
// spoken words at 2.6 per second at normal speed (VoxCPM x1.15 reads incl. pauses: Hidebehind 94 words -> 40.5 s,
// Yuki-onna 191 -> 73.9 s) plus 0.3 s between lines. Silent beats and songs come on top (El Coco 101 words -> 69.4 s),
// so this is a floor. A NOTE, never a fail. TARGET (Jonny, 1 Dec 2026 16:52 Berlin, Bloody Mary outline): "generally we
// still should aim for 90-120sec for the video but we would still need them to be interesting so the story needs to be
// told well" = 90-120 s at the posted speed (POSTED_SPEED, posted-speed.mjs), reached with real scenes, never padding.
export function estLength(lines) { const w = lines.reduce((a, l) => a + l[2].split(/\s+/).filter(Boolean).length, 0); return { words: w, s: w / 2.6 + 0.3 * Math.max(0, lines.length - 1) }; }
export const POSTED = POSTED_SPEED, SHORT_S = 90, LONG_S = 120; // posted seconds
// shot table rows: | # | <line ref> | <shot text> | ...  -> rows whose line starts before `until`
export function scanShots(md, early) {
  const out = [];
  for (const row of md.split("\n").filter((l) => /^\|\s*\d+[a-z]?\s*\|/.test(l))) {
    const c = row.split("|").map((s) => s.trim()), ref = (c[2] || "").match(/\bL\d+\b/), shot = c[3] || "";
    if (!ref || !early.has(ref[0])) continue;
    const m = shot.match(AWAY);
    if (m) out.push({ id: ref[0], shot: c[1], hit: m[0], text: shot });
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2), opt = { wps: 3.0, until: 10 }, file = a.find((x, i) => !x.startsWith("--") && !/^--/.test(a[i - 1] || ""));
  for (let i = 0; i < a.length; i++) if (/^--(wps|until|shots)$/.test(a[i])) opt[a[i].slice(2)] = a[++i];
  if (!file) { console.log("usage: node tools/svg2d/hookcheck.mjs <lines.json> [--shots SHOTS.md] [--wps 3.0] [--until 10] [--strict]"); process.exit(2); }
  const d = JSON.parse(readFileSync(file, "utf8")), lines = Array.isArray(d) ? d : d.lines, wps = +opt.wps, until = +opt.until;
  const found = scan(lines, { wps, until });
  for (const f of found) console.log(`~${f.t.toFixed(1).padStart(4)} s  WARN ${f.kind.padEnd(9)} ${f.id} "${f.hit}"  ${f.text.slice(0, 90)}`);
  const early = new Set(); { let w = 0; for (const [id, , text] of lines) { if (w / wps >= until) break; early.add(id); w += text.split(/\s+/).length; } }
  const sh = opt.shots ? scanShots(readFileSync(opt.shots, "utf8"), early) : [];
  for (const s of sh) console.log(`  shot ${s.shot.padEnd(3)} WARN AWAY      ${s.id} "${s.hit}"  ${s.text.slice(0, 90)}`);
  const n = found.filter((f) => f.kind !== "NAME").length + sh.length;
  console.log(`hookcheck: ${n} reset finding(s) + ${found.length - found.filter((f) => f.kind !== "NAME").length} NAME note(s) before ${until} s posted (${lines.length} lines, ~${wps} words/s)${n ? " -> stay with the threat to 10 s" : " -> PASS"}`);
  const len = estLength(lines);
  const posted = len.s / POSTED;
  console.log(`length: ~${len.s.toFixed(0)} s at normal speed (~${posted.toFixed(0)} s posted at ${POSTED}x) from ${len.words} words + 0.3 s between lines${posted < SHORT_S ? ` -> NOTE SHORT: words alone reach under the ${SHORT_S}-${LONG_S} s aim; add the planned silent and action beats from the shot table, and if it still falls short add a real scene (a rehook, another scare, a rule tested), never padding` : posted > LONG_S ? ` -> NOTE LONG: over ${LONG_S} s posted from words alone; cut a line that repeats a beat` : ""}`);
  const vc = checkVoices(d); for (const v of vc) console.log(v.msg);
  const folklore = /folklore/i.test(d._about || "") || /folklore|series\/legend/.test(file);
  const rt = readThrough(d, { folklore }); for (const r of rt) console.log(r.msg);
  process.exit((n && a.includes("--strict")) || [...vc, ...rt].some((v) => v.fail) ? 1 : 0);
}

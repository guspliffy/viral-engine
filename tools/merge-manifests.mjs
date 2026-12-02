// Resolve a conflicted `git merge` in the manifest.json files that parallel clip branches both append to.
//   node tools/merge-manifests.mjs            run after a conflicted `git merge origin/main`, from anywhere in the repo
//   node tools/merge-manifests.mjs --check    in-memory self-check of the merge rule (no git), exit 1 on a failure
// Why: Villisca (2 Dec) merged main and got 20 + 6 conflict markers in assets/music/ai/manifest.json and
// assets/sfx/ai/manifest.json: two video branches each appended soundgen entries to the end of the same "sounds" array.
// It was resolved by hand with a script; several video threads run in parallel, so this repeats on every clip PR that adds sounds.
// What it does, for each conflicted file named manifest.json whose JSON has a top-level key holding a list of objects with "id":
//   keeps theirs (the branch being merged in, :3) as the base, in its order; appends every entry of ours (:2) whose id theirs
//   does not have; for an id in both with different content keeps ours and prints a WARN line; other top-level keys come
//   from theirs (WARN when ours differs). Writes JSON with indent 1 and a trailing newline (the repo's format, as Python's
//   json.dumps(indent=1) wrote it), runs `git add`, prints one line per file: "added N, total M". Any other conflicted file
//   (or a manifest it can't read that way) is left alone and listed. No dependencies. Exit 0 when every conflicted file was a
//   manifest it resolved, 1 when something is left.
// Numbers and strings are kept as the literal text of the file (-16.0 stays -16.0, escapes stay escapes): JSON.parse + stringify
// would turn -16.0 into -16 and make every manifest line differ from main's.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";

// ---- a JSON reader that keeps literals: object = Map(rawKey -> value), array = Array, string/number = Lit(raw), true/false/null = themselves
class Lit { constructor(raw) { this.raw = raw; } }
export function parse(text) {
  let i = 0;
  const ws = () => { while (i < text.length && " \t\r\n".includes(text[i])) i++; };
  const bad = (m) => { throw new Error(`${m} at char ${i}`); };
  const str = () => { const a = i++; while (i < text.length && text[i] !== '"') i += text[i] === "\\" ? 2 : 1; if (i >= text.length) bad("unterminated string"); return text.slice(a, ++i); };
  const val = () => {
    ws(); const c = text[i];
    if (c === "{") {
      const m = new Map(); i++; ws();
      if (text[i] === "}") { i++; return m; }
      for (;;) { ws(); if (text[i] !== '"') bad("key expected"); const k = str(); ws(); if (text[i++] !== ":") bad("':' expected"); m.set(k, val()); ws(); if (text[i] === ",") { i++; continue; } if (text[i++] === "}") return m; bad("',' or '}' expected"); }
    }
    if (c === "[") {
      const a = []; i++; ws();
      if (text[i] === "]") { i++; return a; }
      for (;;) { a.push(val()); ws(); if (text[i] === ",") { i++; continue; } if (text[i++] === "]") return a; bad("',' or ']' expected"); }
    }
    if (c === '"') return new Lit(str());
    for (const w of ["true", "false", "null"]) if (text.startsWith(w, i)) { i += w.length; return w === "null" ? null : w === "true"; }
    const m = /^-?\d+(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i, i + 64)); if (!m) bad("value expected");
    i += m[0].length; return new Lit(m[0]);
  };
  const v = val(); ws(); if (i < text.length) bad("trailing text"); return v;
}
// indent 1, "key": value, "[]" / "{}" for empty ones; indent = null gives the compact form used to compare entries
export function ser(v, indent = 1, lvl = 0) {
  if (v instanceof Lit) return v.raw;
  if (v === null || typeof v === "boolean") return String(v);
  const nl = indent == null ? "" : "\n" + " ".repeat(indent * (lvl + 1)), end = indent == null ? "" : "\n" + " ".repeat(indent * lvl);
  if (Array.isArray(v)) return v.length ? "[" + nl + v.map((x) => ser(x, indent, lvl + 1)).join("," + nl) + end + "]" : "[]";
  return v.size ? "{" + nl + [...v].map(([k, x]) => k + ": " + ser(x, indent, lvl + 1)).join("," + nl) + end + "}" : "{}";
}
export const toText = (v) => ser(v) + "\n";
// semantic form for comparing: escapes decoded ("dö" = "dö"), -16.0 = -16, key order ignored
const canon = (v) => v instanceof Lit ? (v.raw[0] === '"' ? JSON.stringify(JSON.parse(v.raw)) : String(Number(v.raw)))
  : v instanceof Map ? "{" + [...v].map(([k, x]) => JSON.parse(k) + ":" + canon(x)).sort().join(",") + "}"
  : Array.isArray(v) ? "[" + v.map(canon).join(",") + "]" : String(v);
const ID = '"id"';
const isEntry = (e) => e instanceof Map && e.has(ID);

// the top-level key whose value is a non-empty list of objects that all have an "id" (null when there is none)
export function listKey(o) {
  if (!(o instanceof Map)) return null;
  return [...o.keys()].find((k) => Array.isArray(o.get(k)) && o.get(k).length && o.get(k).every(isEntry)) ?? null;
}
// ours/theirs = parse() results. Returns { out, key, added, total, warns } or null when the shape is not an id list.
export function mergeJson(ours, theirs, name = "manifest") {
  const key = listKey(theirs) ?? listKey(ours);
  if (!key || !Array.isArray(ours.get(key)) || !Array.isArray(theirs.get(key))) return null;
  const idOf = (e) => canon(e.get(ID)), warns = [], list = theirs.get(key).slice(), at = new Map(list.map((e, i) => [idOf(e), i]));
  let added = 0;
  for (const e of ours.get(key)) {
    if (!isEntry(e)) return null;
    const id = idOf(e);
    if (!at.has(id)) { at.set(id, list.push(e) - 1); added++; }
    else if (canon(list[at.get(id)]) !== canon(e)) { list[at.get(id)] = e; warns.push(`WARN ${name}: id ${id} is in both with different content, kept ours`); }
  }
  for (const k of new Set([...ours.keys(), ...theirs.keys()])) if (k !== key && canon(ours.get(k) ?? null) !== canon(theirs.get(k) ?? null)) warns.push(`WARN ${name}: top-level ${k} differs, kept theirs`);
  return { out: new Map([...theirs, [key, list]]), key, added, total: list.length, warns };
}

function check() {
  const A = (id, g = 1) => ({ id, kind: "sfx", gain: g }), bad = [];
  const P = (ids, extra = "") => parse(`{"source": {"name": "x"${extra}}, "sounds": [${ids.map(([id, g]) => JSON.stringify(A(id, g)).replace(/"gain":(\d+)/, '"gain":$1.0')).join(",")}]}`);
  const r = mergeJson(P([["a"], ["b"], ["o1"], ["o2"], ["c", 2]]), P([["a"], ["b"], ["t1"], ["c", 3]]));
  const ids = r.out.get('"sounds"').map((e) => ser(e.get(ID), null)).join(",");
  if (ids !== '"a","b","t1","c","o1","o2"') bad.push(`order: got ${ids}`);
  if (r.added !== 2 || r.total !== 6) bad.push(`counts: added ${r.added}, total ${r.total}`);
  if (r.warns.length !== 1 || !/"c"/.test(r.warns[0])) bad.push(`warns: ${r.warns.join(" | ")}`);
  if (ser(r.out.get('"sounds"')[3].get('"gain"'), null) !== "2.0") bad.push("a differing id must keep ours");
  if (mergeJson(P([["a"]]), P([["a"]])).added !== 0) bad.push("same in, same out");
  if (mergeJson(parse('{"n": [1, 2]}'), parse('{"n": [1]}')) !== null) bad.push("a list without ids must be left alone");
  if (mergeJson(P([["a"]], ', "x": 1'), P([["a"]])).warns.length !== 1) bad.push("a differing top-level key must WARN");
  const esc = mergeJson(parse('{"s": [{"id": "x", "n": "d\\u00f6", "g": 1.0}]}'), parse('{"s": [{"g": 1, "id": "x", "n": "dö"}]}'));
  if (esc.warns.length || esc.added || ser(esc.out.get('"s"')[0].get('"n"')) !== '"dö"') bad.push("the same entry written differently (escape, 1.0 vs 1, key order) must not WARN and must keep theirs' text");
  const src = '{\n "n": -16.0,\n "e": [],\n "o": {},\n "s": "a\\"b\\u00e9",\n "l": [\n  1e3,\n  true,\n  null\n ]\n}\n';
  if (toText(parse(src)) !== src) bad.push("format: literals, empty containers, indent 1 and the trailing newline must round-trip");
  if (bad.length) { console.error("merge-manifests check FAIL:\n  " + bad.join("\n  ")); process.exit(1); }
  console.log("merge-manifests check ok");
}

const git = (args, cwd) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 28 });

function main() {
  const top = git(["rev-parse", "--show-toplevel"], process.cwd()).trim();
  const conflicted = git(["diff", "--name-only", "--diff-filter=U"], top).split("\n").filter(Boolean);
  if (!conflicted.length) { console.log("merge-manifests: no conflicted files (run it after a conflicted `git merge`)"); return 0; }
  let left = 0;
  for (const f of conflicted) {
    if (basename(f) !== "manifest.json") { console.log(`left alone: ${f} (not a manifest.json, resolve by hand)`); left++; continue; }
    let r;
    try { r = mergeJson(parse(git(["show", `:2:${f}`], top)), parse(git(["show", `:3:${f}`], top)), f); }
    catch (e) { console.log(`left alone: ${f} (cannot read both sides as JSON: ${String(e.message).split("\n")[0]})`); left++; continue; }
    if (!r) { console.log(`left alone: ${f} (no top-level list of objects with "id")`); left++; continue; }
    writeFileSync(join(top, f), toText(r.out));
    git(["add", "--", f], top);
    for (const w of r.warns) console.log(w);
    console.log(`${f}: added ${r.added}, total ${r.total} (list ${r.key})`);
  }
  return left ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes("--check")) check();
  else process.exit(main());
}

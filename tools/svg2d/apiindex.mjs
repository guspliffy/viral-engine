// API index for the svg2d libs and boards (cost thread, 2 Dec 2026: video builders read whole boards and clip libs, 100-480 KB each,
// and grew to 200-370k tokens). Builders read tools/svg2d/API.md (the shared libs in full, one line per tool and per clip lib) and
// this index of any other file, NOT the libs themselves; then read only the line ranges they need. Static parse only: the files are
// never imported. Lists every top-level declaration: name, line, kind, signature, first line of the comment above (or a trailing //).
//   node tools/svg2d/apiindex.mjs --write                 regenerate tools/svg2d/API.md (commit it; --check fails when it is stale)
//   node tools/svg2d/apiindex.mjs <file.mjs> [...]        index of the given files (a clip lib, a board)
//   node tools/svg2d/apiindex.mjs --find <name> [file ...]   file:line, signature, comment of <name> in lib/*.mjs + the given files
//   node tools/svg2d/apiindex.mjs --check                 exit 1 when API.md differs from what --write would produce
// Kinds: fn = function, afn = const arrow function, const / let / class, re = re-export (export { a, b as c }), local = non-exported function.
// To read one shot of a board instead of the board: node tools/svg2d/shot.mjs <board.mjs> <shotId> --calls --print
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, "../.."), LIB = join(HERE, "lib"), API = join(HERE, "API.md");
const SHARED = ["captions", "contacts", "limbs", "legend", "oldcel", "oldcel3d", "kit"].map((n) => `${n}.mjs`);
const KW = new Set(["return", "typeof", "case", "in", "of", "delete", "void", "throw", "new", "else", "do", "instanceof", "yield", "await"]);

// Scanner: returns the source with strings, comments, regex literals and template text blanked (same length, newlines kept),
// the comment ranges, and per-line { start, end, depth } (depth = open ( [ { at the line start, on the blanked text).
export function scan(src) {
  const n = src.length, m = src.split(""), comments = [], stack = [];
  const blank = (a, b) => { for (let k = a; k < b; k++) if (m[k] !== "\n") m[k] = " "; };
  let i = 0, mode = "code", prev = "", word = "";
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (mode === "tpl") {
      if (c === "\\") { blank(i, i + 2); i += 2; } else if (c === "`") { mode = "code"; prev = "`"; i++; }
      else if (c === "$" && d === "{") { blank(i, i + 2); stack.push(0); mode = "code"; prev = "{"; i += 2; } else { blank(i, i + 1); i++; }
      continue;
    }
    if (c === "/" && d === "/") { let j = src.indexOf("\n", i); if (j < 0) j = n; comments.push([i, j]); blank(i, j); i = j; continue; }
    if (c === "/" && d === "*") { let j = src.indexOf("*/", i + 2); j = j < 0 ? n : j + 2; comments.push([i, j]); blank(i, j); i = j; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < n && src[j] !== c && src[j] !== "\n") { if (src[j] === "\\") j++; j++; } blank(i + 1, Math.min(j, n)); i = j + 1; prev = "a"; word = ""; continue; }
    if (c === "`") { mode = "tpl"; i++; continue; }
    if (c === "/" && (prev === "" || "(,=:[!&|?{};+-*%<>~^".includes(prev) || (prev === "a" && KW.has(word)))) {
      let j = i + 1, cls = false;
      while (j < n && src[j] !== "\n" && (cls || src[j] !== "/")) { if (src[j] === "\\") j++; else if (src[j] === "[") cls = true; else if (src[j] === "]") cls = false; j++; }
      if (src[j] === "/") { blank(i + 1, j); j++; while (/[a-z]/i.test(src[j] || "")) j++; i = j; prev = "a"; word = ""; continue; }
    }
    if (c === "{" && stack.length) stack[stack.length - 1]++;
    if (c === "}" && stack.length) { if (stack[stack.length - 1] === 0) { stack.pop(); blank(i, i + 1); mode = "tpl"; i++; continue; } stack[stack.length - 1]--; }
    if (/[\w$]/.test(c)) { let j = i; while (j < n && /[\w$]/.test(src[j])) j++; word = src.slice(i, j); prev = "a"; i = j; continue; }
    if (!/\s/.test(c)) prev = c;
    i++;
  }
  const masked = m.join(""), lines = [];
  let start = 0, depth = 0;
  for (let k = 0; k <= n; k++) {
    if (k === n || masked[k] === "\n") {
      let dd = depth;
      for (let q = start; q < k; q++) { const ch = masked[q]; if ("([{".includes(ch)) dd++; else if (")]}".includes(ch)) dd--; }
      lines.push({ start, end: k, depth });
      depth = dd; start = k + 1;
    }
  }
  return { src, masked, comments, lines };
}

// matching close bracket of the opener at index a in masked text; returns index of the closer or -1
export function matchClose(masked, a) {
  let dd = 0;
  for (let k = a; k < masked.length; k++) { const ch = masked[k]; if ("([{".includes(ch)) dd++; else if (")]}".includes(ch)) { dd--; if (dd === 0) return k; } }
  return -1;
}
export const squash = (s, max) => { s = s.replace(/\s+/g, " ").trim(); return s.length > max ? s.slice(0, max - 1) + "…" : s; };
const strip = (t) => t.replace(/^\s*(\/\/+|\/\*+|\*+\/?|\*)\s?/, "").replace(/\*\/\s*$/, "").trim();

// comment text for the line li: comment block directly above (first nonempty line of it), else a trailing // comment on the line
export function commentFor(sc, li) {
  const { src, masked, lines, comments } = sc, isC = (k) => { const L = lines[k]; return L && masked.slice(L.start, L.end).trim() === "" && src.slice(L.start, L.end).trim() !== ""; };
  let k = li - 1; while (k >= 0 && isC(k)) k--;
  if (k < li - 1) for (let q = k + 1; q < li; q++) { const t = strip(src.slice(lines[q].start, lines[q].end)); if (t && !/^[-=*_\s]*$/.test(t)) return squash(t, 140); }
  const L = lines[li], c = comments.find(([a]) => a > L.start && a < L.end && src.slice(a, a + 2) === "//" && masked.slice(L.start, a).trim() !== "");
  return c ? squash(strip(src.slice(c[0], c[1])), 140) : "";
}

// all top-level declarations of a .mjs source: { name, line, kind, sig, comment, exported }
export function index(src, { locals = false } = {}) {
  const sc = scan(src), { masked, lines } = sc, out = [];
  for (let li = 0; li < lines.length; li++) {
    const L = lines[li]; if (L.depth !== 0) continue;
    const t = masked.slice(L.start, L.end); let mt;
    const add = (name, kind, sig, exported, fn = false) => (exported || locals || kind === "local") && out.push({ name, line: li + 1, kind, sig: sig || "", comment: commentFor(sc, li), exported, fn });
    if ((mt = /^(export\s+)?(?:default\s+)?(async\s+)?function\s*\*?\s*([\w$]+)\s*\(/.exec(t))) {
      const a = L.start + mt[0].length - 1, b = matchClose(masked, a);
      add(mt[3], mt[1] ? "fn" : "local", squash(src.slice(a + 1, b < 0 ? a + 100 : b), 90), !!mt[1], true);
    } else if ((mt = /^export\s+class\s+([\w$]+)/.exec(t))) add(mt[1], "class", "", true);
    else if ((mt = /^(export\s+)?(const|let|var)\s+([\w$]+)\s*=\s*/.exec(t)) && (mt[1] || locals)) {
      const ex = !!mt[1];
      const vs = L.start + mt[0].length, rest = masked.slice(vs, Math.min(vs + 600, masked.length)); let am;
      if ((am = /^(?:async\s*)?(?:\(([^()]*(?:\([^()]*\)[^()]*)*)\)|([\w$]+))\s*=>/.exec(rest))) {
        const p = am[1] !== undefined ? src.slice(vs + rest.indexOf("(") + 1, vs + rest.indexOf("(") + 1 + am[1].length) : am[2];
        add(mt[3], ex ? "afn" : "local", squash(p, 90), ex, true);
      } else add(mt[3], !ex ? "local" : mt[2] === "let" ? "let" : "const", squash(src.slice(vs, L.end), 80), ex);
      // extra names: export const A = 1, B = 2 (same line, depth 0 inside the statement)
      let dd = 0;
      for (let q = vs; q < L.end; q++) {
        const ch = masked[q];
        if ("([{".includes(ch)) dd++; else if (")]}".includes(ch)) dd--;
        else if (ch === "," && dd === 0) { const em = /^\s*([\w$]+)\s*=(?!=|>)\s*/.exec(masked.slice(q + 1, L.end)); if (em) add(em[1], ex ? "const" : "local", squash(src.slice(q + 1 + em[0].length, L.end), 80), ex); }
      }
    } else if ((mt = /^export\s*\{/.exec(t))) {
      const a = L.start + mt[0].length - 1, b = matchClose(masked, a);
      for (const part of src.slice(a + 1, b < 0 ? L.end : b).split(",")) {
        const p = part.replace(/\/\/.*$/gm, "").trim(); if (!p) continue;
        const nm = /^([\w$]+)(?:\s+as\s+([\w$]+))?$/.exec(p); if (nm) add(nm[2] || nm[1], "re", nm[2] ? `${nm[1]} as ${nm[2]}` : "", true);
      }
    }
  }
  return out;
}

const fmt = (e) => `${e.line} ${e.kind} ${e.name}${["fn", "afn"].includes(e.kind) || (e.kind === "local" && e.fn) ? `(${e.sig})` : e.sig ? (e.kind === "re" ? ` <- ${e.sig}` : ` = ${e.sig}`) : ""}${e.comment ? ` // ${e.comment}` : ""}`;
export const fmtEntry = fmt;
export const render = (src) => index(src).map(fmt).join("\n");
export const rel = (f) => relative(ROOT, resolve(f));
const kb = (f) => (statSync(f).size / 1024).toFixed(0);

function headerLines(src) { const o = []; for (const l of src.split("\n")) { if (/^\s*\/\//.test(l)) o.push(strip(l)); else if (/^#!/.test(l) || (!o.length && !l.trim())) continue; else break; } return o; }

export function build() {
  const o = [];
  o.push("# svg2d API index", "",
    "Generated by `tools/svg2d/apiindex.mjs` (cost thread, 2 Dec 2026). Builders read THIS instead of the libs: whole boards and clip libs are 100-480 KB each.",
    "Do not edit by hand: `node tools/svg2d/apiindex.mjs --write` regenerates it (`--check` exits 1 when it is stale; commit the result).", "",
    "- Index of any other file (a clip lib, a board): `node tools/svg2d/apiindex.mjs <file.mjs> [...]` (line, kind, name(params), first comment line).",
    "- Where is a name defined: `node tools/svg2d/apiindex.mjs --find <name> [board.mjs ...]` (searches lib/*.mjs + the given files).",
    "- One shot of a board instead of the board: `node tools/svg2d/shot.mjs <board.mjs> <shotId> [--calls] [--print]` (the slice, the helpers it calls with file:line + signature).",
    "- Then Read only the line ranges you need (`Read` with offset/limit). Kinds: fn function, afn const arrow function, const/let, class, re re-export, local non-exported function.", "",
    "## Shared libs (full index)", "");
  for (const f of SHARED) { const p = join(LIB, f); o.push(`### lib/${f} (${kb(p)} KB)`, "```", render(readFileSync(p, "utf8")), "```", ""); }
  o.push("## Tools (tools/svg2d/*.mjs)", "");
  for (const f of readdirSync(HERE).filter((x) => x.endsWith(".mjs") && !x.endsWith("-selftest.mjs")).sort()) {
    const h = headerLines(readFileSync(join(HERE, f), "utf8")), u = h.find((l) => /\bnode\s+tools\//.test(l)) || h.find((l) => /usage/i.test(l)) || h[0] || "";
    o.push(`- ${f}: ${squash(u.replace(/^.*?(?=node\s+tools\/)/, ""), 150)}`);
  }
  o.push("", "## Clip libs (one line each; index one with the command above before reading it)", "");
  for (const f of readdirSync(LIB).filter((x) => x.endsWith(".mjs") && !SHARED.includes(x)).sort()) {
    const p = join(LIB, f), s = readFileSync(p, "utf8");
    o.push(`- lib/${f}: ${kb(p)} KB, ${index(s).filter((e) => e.exported).length} exports. ${squash(headerLines(s)[0] || "", 120)}`);
  }
  return o.join("\n") + "\n";
}

function main(args) {
  if (args[0] === "--write") { const t = build(); writeFileSync(API, t); console.log(`wrote ${rel(API)} (${(t.length / 1024).toFixed(1)} KB)`); return 0; }
  if (args[0] === "--check") { let cur = ""; try { cur = readFileSync(API, "utf8"); } catch {} if (cur !== build()) { console.error("API.md is stale: run node tools/svg2d/apiindex.mjs --write"); return 1; } console.log("API.md up to date"); return 0; }
  if (args[0] === "--find") {
    const name = args[1]; if (!name) { console.error("usage: apiindex.mjs --find <name> [file ...]"); return 2; }
    const files = [...readdirSync(LIB).filter((x) => x.endsWith(".mjs")).map((x) => join(LIB, x)), ...args.slice(2)]; let hit = 0;
    for (const f of files) for (const e of index(readFileSync(f, "utf8"))) if (e.name === name) { hit++; console.log(`${rel(f)}:${e.line}  ${fmt(e).replace(/^\d+ /, "")}`); }
    if (!hit) console.log(`${name}: not found`);
    return hit ? 0 : 1;
  }
  if (!args.length || args[0].startsWith("--")) { console.error("usage: apiindex.mjs --write | --check | --find <name> [file ...] | <file.mjs> [...]"); return 2; }
  for (const f of args) { console.log(`## ${rel(f)} (${kb(f)} KB)`); console.log(render(readFileSync(f, "utf8"))); }
  return 0;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));

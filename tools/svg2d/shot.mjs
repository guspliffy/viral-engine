// One shot of a svg2d board instead of the whole board (cost thread, 2 Dec 2026: builders read 100-480 KB boards and clip libs to fix one shot).
// Finds the code of one shot by static scan (nothing is imported or run), in the board file and the files it imports with relative paths:
//   Perchta style: export const TIMELINE = [ T("13", 47.26, 51.46, C.shot13), ... ] -> the function it names (C.shot13 via `import * as C`, or a bare shot13)
//   Tiktik style:  shot("23", "L14", () => ..., (u, x) => { ... }, cap(250));  in the board itself, with the // comment above it
//   node tools/svg2d/shot.mjs <board.mjs> <shotId> [--calls] [--print]
// Default: one line  <file>:<start>-<end>  shot <id>  <at>-<end s>  (<n> lines, <KB> KB of a <file KB> KB file).
// --calls: every function the slice calls (name( and NS.name( ), with file:line + signature from apiindex.mjs (board, its imports, lib/*.mjs).
// --print: the slice with line numbers (cat -n style), so a builder can Edit it after a partial Read (Read offset/limit = the range above).
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { scan, matchClose, index, fmtEntry, squash, rel } from "./apiindex.mjs";

const LIB = join(dirname(fileURLToPath(import.meta.url)), "lib");
const SKIP = new Set(("if for while switch catch function return typeof new await async super import require Math Object Array Number String Boolean JSON Date Map Set Promise Symbol Error RegExp Float32Array Float64Array Uint8Array " +
  "parseInt parseFloat isNaN isFinite console setTimeout structuredClone encodeURIComponent decodeURIComponent BigInt Infinity NaN Intl").split(" "));

const fileCache = new Map();
function load(f) {
  if (!fileCache.has(f)) { const src = readFileSync(f, "utf8"), sc = scan(src); fileCache.set(f, { f, src, sc, idx: null }); }
  const o = fileCache.get(f); if (!o.idx) o.idx = index(o.src, { locals: true }); return o;
}
// relative imports of a file: { ns: Map name -> file, named: Map name -> file, files: [file] }
export function imports(f) {
  const { src } = load(f), ns = new Map(), named = new Map(), files = [];
  for (const m of src.matchAll(/^import\s+([\s\S]*?)\s+from\s+["'](\.[^"']+)["']/gm)) {
    const p = resolve(dirname(f), m[2]); if (!existsSync(p)) continue; if (!files.includes(p)) files.push(p);
    let mm; if ((mm = /^\*\s+as\s+([\w$]+)$/.exec(m[1].trim()))) ns.set(mm[1], p);
    else if ((mm = /\{([\s\S]*)\}/.exec(m[1]))) for (const part of mm[1].split(",")) { const q = /^\s*([\w$]+)(?:\s+as\s+([\w$]+))?\s*$/.exec(part); if (q) named.set(q[2] || q[1], p); }
  }
  return { ns, named, files };
}
const lineOfOff = (sc, off) => { let lo = 0, hi = sc.lines.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (sc.lines[mid].start <= off) lo = mid; else hi = mid - 1; } return lo; };

// start line index (0-based) extended up over the comment lines directly above
function withComments(sc, li) {
  const isC = (k) => { const L = sc.lines[k]; return L && sc.masked.slice(L.start, L.end).trim() === "" && sc.src.slice(L.start, L.end).trim() !== ""; };
  while (li > 0 && isC(li - 1)) li--;
  return li;
}
function findDef(file, name) {
  const { sc } = load(file);
  for (let li = 0; li < sc.lines.length; li++) {
    const L = sc.lines[li]; if (L.depth !== 0) continue;
    const t = sc.masked.slice(L.start, L.end); let m;
    if ((m = new RegExp(`^(?:export\\s+)?(?:async\\s+)?function\\s*\\*?\\s*${name.replace(/\$/g, "\\$")}\\s*\\(`).exec(t))) {
      const a = L.start + m[0].length - 1, b = matchClose(sc.masked, a); let c = sc.masked.indexOf("{", b); if (b < 0 || c < 0) continue;
      return { file, li, end: matchClose(sc.masked, c) };
    }
    if ((m = new RegExp(`^(?:export\\s+)?(?:const|let|var)\\s+${name.replace(/\$/g, "\\$")}\\s*=`).exec(t))) {
      // statement end: first depth-0 ; or the close of the first top-level bracket group followed by a line end
      const off = L.start + m[0].length; let k = off, dd = 0, end = -1;
      for (; k < sc.masked.length; k++) {
        const ch = sc.masked[k];
        if ("([{".includes(ch)) dd++; else if (")]}".includes(ch)) { dd--; if (dd < 0) break; }
        else if (dd === 0 && ch === ";") { end = k; break; }
        else if (dd === 0 && ch === "\n" && !/(=>|[=(,+\-*/?:&|])\s*$/.test(sc.masked.slice(off, k))) { end = k - 1; break; }
      }
      return { file, li, end: end < 0 ? sc.masked.length - 1 : end };
    }
  }
  return null;
}
function findShotCall(file, id) {
  const { sc } = load(file), re = new RegExp(`^shot\\(\\s*["']${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']\\s*,`);
  for (let li = 0; li < sc.lines.length; li++) {
    const L = sc.lines[li]; if (L.depth !== 0) continue;
    if (re.test(sc.src.slice(L.start, L.end))) { const a = L.start + sc.src.slice(L.start, L.end).indexOf("("), b = matchClose(sc.masked, a); if (b < 0) continue; return { file, li, end: b, call: sc.src.slice(a + 1, b) }; }
  }
  return null;
}

export function locate(board, id) {
  const b = load(board), im = imports(board), files = [board, ...im.files];
  // Perchta: TIMELINE entry
  const tl = /TIMELINE\s*=\s*\[/.exec(b.src);
  if (tl) {
    const re = new RegExp(`\\(\\s*["']${id}["']\\s*,\\s*([\\d.]+)\\s*,\\s*([\\w$.]+)\\s*,\\s*([\\w$.]+)\\s*\\)`);
    const m = re.exec(b.src.slice(tl.index));
    if (m) {
      const ref = m[3], [ns, nm] = ref.includes(".") ? ref.split(".") : [null, ref];
      const cand = ns ? (im.ns.get(ns) ? [im.ns.get(ns)] : []) : [board, ...(im.named.has(nm) ? [im.named.get(nm)] : []), ...im.files];
      for (const f of cand) { const d = findDef(f, nm); if (d) return { ...d, id, at: m[1], endS: /^[\d.]+$/.test(m[2]) ? m[2] : null, endExpr: m[2] }; }
      return { error: `TIMELINE names ${ref} but no definition found in ${board} or its imports` };
    }
  }
  for (const f of files) { const d = findShotCall(f, id); if (d) { const parts = d.call; return { ...d, id, at: squash(parts.replace(/^\s*["'][^"']*["']\s*,\s*["']?[^"',]*["']?\s*,\s*/, ""), 28), lineId: (/^\s*["'][^"']*["']\s*,\s*["']([^"']*)["']/.exec(parts) || [])[1] }; } }
  return { error: `shot ${id} not found (no TIMELINE entry, no shot("${id}", call) in ${rel(board)} and its relative imports)` };
}

export function slice(d) {
  const { sc, src } = load(d.file), s = withComments(sc, d.li), e = lineOfOff(sc, d.end);
  const text = src.slice(sc.lines[s].start, sc.lines[e].end);
  return { start: s + 1, end: e + 1, text, lines: text.split("\n"), bytes: Buffer.byteLength(text), fileBytes: Buffer.byteLength(src) };
}

export function calls(d, sl) {
  const sc = scan(sl.text), m = sc.masked, found = new Set(), declared = new Set();
  for (const x of m.matchAll(/\b(?:const|let|var|function)\s+([\w$]+)/g)) declared.add(x[1]);
  for (const x of m.matchAll(/[(,]\s*([\w$]+)\s*(?=[,)]\s*=>|=>)/g)) declared.add(x[1]);
  for (const x of m.matchAll(/\(([^()]*)\)\s*=>/g)) for (const p of x[1].split(",")) declared.add(p.replace(/=.*/, "").replace(/[{}[\]\s.]/g, ""));
  for (const x of m.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)?)\s*\(/g)) {
    const q = x[1]; if (q.includes(".") ? false : (SKIP.has(q) || declared.has(q))) continue; if (q.includes(".") && SKIP.has(q.split(".")[0])) continue;
    found.add(q);
  }
  const im = imports(d.file), bim = imports(resolve(d.board)), ns = new Map([...bim.ns, ...im.ns]), named = new Map([...bim.named, ...im.named]);
  const all = [d.file, resolve(d.board), ...im.files, ...bim.files, ...readdirSync(LIB).filter((f) => f.endsWith(".mjs")).map((f) => join(LIB, f))].filter((f, i, a) => a.indexOf(f) === i);
  const resolved = [], unresolved = [];
  for (const q of [...found].sort()) {
    let hit = null;
    if (q.includes(".")) { const [n, nm] = q.split("."); if (!ns.has(n)) continue; const e = load(ns.get(n)).idx.find((x) => x.name === nm); if (e) hit = { f: ns.get(n), e }; }
    else {
      const order = [...(named.has(q) ? [named.get(q)] : []), ...all];
      for (const f of order) { const e = load(f).idx.find((x) => x.name === q); if (e) { hit = { f, e }; break; } }
    }
    if (hit) resolved.push({ q, ...hit }); else unresolved.push(q);
  }
  return { resolved, unresolved };
}

function main(args) {
  const flags = args.filter((a) => a.startsWith("--")), pos = args.filter((a) => !a.startsWith("--"));
  if (pos.length < 2) { console.error("usage: node tools/svg2d/shot.mjs <board.mjs> <shotId> [--calls] [--print]"); return 2; }
  const board = resolve(pos[0]), d = locate(board, pos[1]);
  if (d.error) { console.error(d.error); return 1; }
  d.board = board;
  const sl = slice(d), at = d.lineId ? `${d.lineId} ${d.at}` : `${d.at}${d.endS ? "-" + d.endS : d.endExpr ? "-" + d.endExpr : ""}`;
  console.log(`${rel(d.file)}:${sl.start}-${sl.end}  shot ${d.id}  ${at}  (${sl.lines.length} lines, ${(sl.bytes / 1024).toFixed(1)} KB of a ${(sl.fileBytes / 1024).toFixed(0)} KB file)`);
  if (flags.includes("--calls")) {
    const { resolved, unresolved } = calls(d, sl);
    console.log(`calls (${resolved.length} resolved):`);
    for (const r of resolved) console.log(`  ${rel(r.f)}:${r.e.line}  ${fmtEntry(r.e).replace(/^\d+ /, "")}`);
    if (unresolved.length) console.log(`unresolved: ${unresolved.join(" ")}`);
  }
  if (flags.includes("--print")) sl.lines.forEach((l, i) => console.log(`${String(sl.start + i).padStart(6)}\t${l}`));
  return 0;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));

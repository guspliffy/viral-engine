// slicecheck (11 Dec 2026, cost analysis of the last four videos: builders re-read their whole context on every step, and
// one fixer made 102 steps for 3 shots). ONE command a builder runs after each item: every computed gate (limbgate's arm,
// hand, leg and foot checks + headcheck), only for its own shots, only what is still to fix.
//   node tools/svg2d/slicecheck.mjs <board.mjs> --shots 3,4,5 [--lib <lib.mjs> ...] [--fps 12]
//   node tools/svg2d/slicecheck.mjs <board.mjs> --slice <slice.mjs>      (the shots are read from the slice's `shot: n`)
// A finding an `intended` line of the board's .limb-warns.txt covers is left out (the director decided it). Exit 1 while a
// limb finding is untriaged or matches a `real` line (that blocks the render); head findings print but exit 0, as headcheck.
// Only those shots are drawn (24 Dec 2026, Wake the dead: a finished 103 s board took limbgate 6 min, so five composers who asked it
// for their own 20 s each waited for the whole film): the checkers get a small board next to the real one, with a shorter TIMELINE.
// The director's ONE check pass still runs the full gates over the whole board.
import { readFileSync, existsSync, writeFileSync, rmSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
// --slice p1a.mjs works from the repo root too: a name that is not a path is looked up next to the board (Jersey Devil fixers
// passed the bare name, got ENOENT and skipped the check)
const slicePath = (f, board) => existsSync(f) || !board ? f : join(dirname(board), f);
import { pathToFileURL } from "node:url";
import { gate, parseWarns, triage, warnsPath } from "./limbgate.mjs";
import { headcheck } from "./headcheck.mjs";

export const shotNum = (id) => { const m = String(id).match(/(\d+)/); return m ? +m[1] : NaN; };
export const shotsOfSlice = (src) => [...new Set([...src.matchAll(/\bshot:\s*(\d+)/g)].map((m) => +m[1]))];

// runs fn(path of a board that has only these shots); the file lives next to the board while fn runs
export async function withShots(board, shots, fn) {
  const { TIMELINE } = await import(pathToFileURL(resolve(board)).href), ids = TIMELINE.filter((s) => shots.includes(shotNum(s.id))).map((s) => s.id);
  if (!ids.length) throw new Error(`slicecheck: no shot ${shots.join(",")} in ${board}`);
  const src = `./${basename(board)}`, f = join(dirname(resolve(board)), `.slicecheck-${process.pid}.mjs`);
  writeFileSync(f, `export * from ${JSON.stringify(src)};\nimport { TIMELINE as ALL } from ${JSON.stringify(src)};\nconst IDS = new Set(${JSON.stringify(ids)});\nexport const TIMELINE = ALL.filter((s) => IDS.has(s.id));\n`);
  try { return await fn(f); } finally { rmSync(f, { force: true }); }
}

// limb: the gate's result; head: headcheck rows; rules: parseWarns rules; shots: numbers. Pure, for the selftest.
export function pick(limb, head, rules, shots) {
  const mine = (r) => shots.includes(shotNum(r.id));
  const H = triage(head.filter(mine), rules);
  return {
    real: limb.real.filter(mine), untriaged: limb.untriaged.filter(mine), head: [...H.real, ...H.untriaged],
    intended: limb.intended.filter(mine).length + H.intended.length,
  };
}

export function text(P, shots) {
  const line = (tag, r) => `${tag} ${r.t0.toFixed(2)}-${r.t1.toFixed(2)} s  ${r.kind}  shot ${r.id}  ${r.owner}  ${r.text}`;
  const n = P.real.length + P.untriaged.length + P.head.length;
  return [
    `slicecheck shots ${shots.join(",")}: ${n ? `${n} to fix` : "clean"} (limb ${P.real.length + P.untriaged.length}, head ${P.head.length}); ${P.intended} intended left out`,
    ...P.real.map((r) => line("REAL ", r)), ...P.untriaged.map((r) => line("LIMB ", r)), ...P.head.map((r) => line("HEAD ", r)),
  ].join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), o = { lib: [], fps: 12, shots: null }, pos = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] === "--lib") o.lib.push(a[++i]); else if (a[i] === "--fps") o.fps = +a[++i];
    else if (a[i] === "--shots") o.shots = a[++i].split(",").map(shotNum);
    else if (a[i] === "--slice") o.shots = shotsOfSlice(readFileSync(slicePath(a[++i], pos[0] ?? a.find((x) => x.endsWith("board.mjs"))), "utf8")); else pos.push(a[i]);
  }
  if (!pos[0] || !o.shots?.length) { console.log("usage: slicecheck.mjs <board.mjs> --shots 3,4 | --slice <slice.mjs> [--lib <lib.mjs> ...] [--fps 12]"); process.exit(2); }
  const file = warnsPath(pos[0]);
  const [limb, head] = await withShots(pos[0], o.shots, async (b) => [await gate(b, { libs: o.lib, warns: file }), await headcheck(b, { fps: o.fps, libs: o.lib })]);
  const { rules } = parseWarns(existsSync(file) ? readFileSync(file, "utf8") : "");
  const P = pick(limb, head.rows, rules, o.shots);
  console.log(text(P, o.shots));
  process.exit(P.real.length || P.untriaged.length ? 1 : 0);
}

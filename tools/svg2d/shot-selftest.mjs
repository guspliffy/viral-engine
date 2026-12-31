// Self-test for tools/svg2d/shot.mjs: two tiny fixture boards (a Perchta-style TIMELINE + shots file, a Tiktik-style shot() call file)
// written to a temp dir; checks the start/end lines, the comment lines above, and --calls resolution.
//   node tools/svg2d/shot-selftest.mjs        -> prints "shot selftest ok", exit 1 on failure
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { locate, slice, calls } from "./shot.mjs";

const dir = mkdtempSync(join(tmpdir(), "shot-st-"));
const fail = (m) => { console.error("shot selftest FAIL: " + m); rmSync(dir, { recursive: true, force: true }); process.exit(1); };
const eq = (a, b, what) => { if (a !== b) fail(`${what}: got ${a}, want ${b}`); };

// Perchta style
writeFileSync(join(dir, "pe.mjs"), [
  'import * as C from "./shots-c.mjs";',                                  // 1
  "const T = (id, at, end, fn) => ({ id, at, end, fn });",                 // 2
  "export const TIMELINE = [",                                             // 3
  '  T("12", 1.0, 2.5, C.shot12), T("13", 2.5, 4.0, C.shot13),',          // 4
  "];",                                                                    // 5
].join("\n") + "\n");
writeFileSync(join(dir, "shots-c.mjs"), [
  "export const ease = (u) => u * u;",                                     // 1
  "// 12: wide",                                                           // 2
  "export function shot12(x) {",                                           // 3
  "  return `a${'}'}`;",                                                   // 4
  "}",                                                                     // 5
  "// 13: close, a string with a } and a template ${ {} } inside",         // 6
  "// second comment line",                                                // 7
  "export function shot13(x) {",                                           // 8
  '  const s = "}" + `${ { a: 1 }.a } }` + /[}]/.source;',                 // 9
  "  if (x) { return ease(x.t) + s; }",                                    // 10
  "  return 0;",                                                           // 11
  "}",                                                                     // 12
  "export function shot14(x) { return 1; }",                               // 13
].join("\n") + "\n");
let d = locate(join(dir, "pe.mjs"), "13"); if (d.error) fail(d.error);
let s = slice(d);
eq(s.start, 6, "perchta start (comment above included)"); eq(s.end, 12, "perchta end"); eq(d.at, "2.5", "perchta at"); eq(d.endS, "4.0", "perchta end s");
d.board = join(dir, "pe.mjs");
const c = calls(d, s); if (!c.resolved.some((r) => r.q === "ease" && r.e.line === 1)) fail("calls: ease not resolved");
d = locate(join(dir, "pe.mjs"), "12"); s = slice(d); eq(s.start, 2, "shot12 start"); eq(s.end, 5, "shot12 end");
if (!locate(join(dir, "pe.mjs"), "99").error) fail("missing shot 99 should error");

// Tiktik style
writeFileSync(join(dir, "tk.mjs"), [
  "const shot = (...a) => a;",                                             // 1
  "// ---- 22 before",                                                     // 2
  'shot("22", "L13", () => 0, (u, x) => { return 1; });',                  // 3
  "",                                                                      // 4
  "// ---- 23 the door",                                                   // 5
  'shot("23", "L14", () => WD("L14", "a") - 0.1, (u, x) => {',             // 6
  '  const t = `x${ "(" }`; // a ( in a comment',                          // 7
  "  return fin(t, (1));",                                                 // 8
  "}, cap(250));",                                                         // 9
  'shot("24", "L15", () => 0, (u, x) => 2);',                              // 10
].join("\n") + "\n");
d = locate(join(dir, "tk.mjs"), "23"); if (d.error) fail(d.error);
s = slice(d); eq(s.start, 5, "tiktik start"); eq(s.end, 9, "tiktik end"); eq(d.lineId, "L14", "tiktik line id");
d = locate(join(dir, "tk.mjs"), "22"); s = slice(d); eq(s.start, 2, "shot22 start"); eq(s.end, 3, "shot22 end");

rmSync(dir, { recursive: true, force: true });
console.log("shot selftest ok");

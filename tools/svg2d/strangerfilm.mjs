// What a viewer sees and hears of the BUILT film, before the render (docs/templates/STRANGER-CHECK.md "Second time"; 25 Dec 2026, Lock it twice).
//   node tools/svg2d/strangerfilm.mjs <board.mjs> <out dir> [--timing <timing.json>]
// Writes <out dir>/film-00.jpg ... (two pictures a second, the board time on every cell) and spoken.txt (who says what at which second).
// No shot names, plans or notes, so the agent that plays the viewer can't read the answer. timing.json: next to the board unless --timing.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// timing.json -> "12.3 s  Narrator: ..." lines in spoken order. Voices other than the narrator get a letter: the role name would give it away.
export function spoken(timing) {
  const L = Object.values(timing.lines ?? {}).filter((l) => l && typeof l.text === "string" && Number.isFinite(l.at)).sort((a, b) => a.at - b.at), who = new Map();
  return L.map((l) => {
    if (l.who !== "N" && !who.has(l.who)) who.set(l.who, `Voice ${String.fromCharCode(65 + who.size)}`);
    return `${l.at.toFixed(1)} s  ${l.who === "N" ? "Narrator" : who.get(l.who)}: ${l.text}`;
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), i = a.indexOf("--timing"), given = i >= 0 ? a.splice(i, 2)[1] : null, [board, out] = a;
  if (a.length !== 2 || (i >= 0 && !given)) { console.error("usage: node tools/svg2d/strangerfilm.mjs <board.mjs> <out dir> [--timing <timing.json>]"); process.exit(2); }
  const words = spoken(JSON.parse(readFileSync(given ?? join(dirname(board), "timing.json"), "utf8")));
  if (!words.length) { console.error("FAIL: timing.json has no lines with text and time"); process.exit(1); }
  mkdirSync(out, { recursive: true });
  for (const f of readdirSync(out)) if (/^film-\d\d\.jpg$/.test(f)) rmSync(join(out, f));   // a longer older film would leave its last sheet behind
  writeFileSync(join(out, "spoken.txt"), words.join("\n") + "\n");
  const film = join(dirname(fileURLToPath(import.meta.url)), "film.mjs"), Q = 3;
  const codes = await Promise.all(Array.from({ length: Q }, (_, p) => new Promise((ok) => spawn(process.execPath, [film, board, join(out, "film"), "--fps", "2", "--cols", "10", "--rows", "6", "--part", `${p}/${Q}`], { stdio: ["ignore", "ignore", "inherit"] }).on("close", ok))));
  if (codes.some((c) => c)) { console.error("FAIL: a part of the sheets did not draw"); process.exit(1); }
  console.log(`strangerfilm: ${readdirSync(out).filter((f) => /^film-\d\d\.jpg$/.test(f)).length} sheet(s), ${words.length} lines -> ${out}`);
}

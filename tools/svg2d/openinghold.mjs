// Shots in the first 10 s of the posted film that stand longer than 2.5 s, from the board's cut times alone, so farm.mjs can
// say it BEFORE the render. Same limits as openingcheck.py, which still reads the finished film (it also sees cuts inside a shot).
//   node tools/svg2d/openinghold.mjs <board.mjs>      by hand, seconds after a new timing.json: prints every such shot, exit 1 if there is one
import { POSTED_SPEED } from "./posted-speed.mjs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
export function longHolds(starts, dur, { speed = POSTED_SPEED, window = 10, max = 2.5 } = {}) {
  const S = [...new Set(starts)].sort((a, b) => a - b);
  return S.map((at, i) => ({ at: at / speed, s: ((S[i + 1] ?? dur) - at) / speed })).filter((h) => h.at < window && h.s > max + 1e-6);
}
// The lines of the by-hand check; a cut the board names in CUTS counts. Pure, for the selftest.
export function report(S, opt) {
  const at = S.TIMELINE.map((s) => s.at), H = longHolds([...at, ...(S.CUTS ?? [])], S.DUR, opt), speed = opt?.speed ?? POSTED_SPEED;
  const name = (t) => S.TIMELINE.filter((s) => s.at <= t * speed + 1e-6).at(-1)?.id ?? "?";
  return H.length ? H.map((h) => `openinghold: shot ${name(h.at)} stands ${h.s.toFixed(2)} s from ${h.at.toFixed(2)} s (posted speed, limit 2.5 s)`) : ["openinghold: PASS, no picture in the first 10 s stands over 2.5 s (posted speed)"];
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv.length !== 3) { console.error("usage: openinghold.mjs <board.mjs>"); process.exit(2); }
  const L = report(await import(pathToFileURL(resolve(process.argv[2])).href)); console.log(L.join("\n")); process.exit(L[0].includes("PASS") ? 0 : 1);
}

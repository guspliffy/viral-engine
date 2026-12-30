// Pictures in the first 10 s of the posted film in which NOBODY can be seen: no person, no monster, only a door, a floor, a thing.
// Why (30 Dec 2026, Frau Trude): the voice said "There was a man on your stairs. Covered in soot." over a closed door for 2.2 s; a fresh viewer
// would have swiped right there. Every other check passed: the picture moved and stood under 2.5 s. The man in the opening door was the repair.
//   node tools/svg2d/emptycheck.mjs <board.mjs>      a few seconds; prints one line per such stretch of 1 s and more (posted speed); never blocks
// It reads what the drawing logs (heads, whole arms, whole legs: limbs.mjs): none of them = nobody there. A single hand in front of an empty room
// counts as nobody. Whether a head stands inside the picture is not judged. No head in the whole opening: NOT JUDGED.
// A creature that logs nothing is named wrongly (a monster's paw on the floor, Rozafa 6.6 s): look at the picture, then decide.
import { POSTED_SPEED } from "./posted-speed.mjs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

// samples [{ t, seen }] (board seconds, evenly spaced) -> [{ at, s }] in posted seconds
export function stretches(rows, { speed = POSTED_SPEED, min = 1 } = {}) {
  const out = [], dt = rows.length > 1 ? rows[1].t - rows[0].t : 0; let a = null;
  const end = (t) => { if (a !== null && (t - a) / speed >= min - 1e-6) out.push({ at: a / speed, s: (t - a) / speed }); a = null; };
  for (const r of rows) if (!r.seen) a ??= r.t; else end(r.t);
  if (rows.length) end(rows.at(-1).t + dt);
  return out;
}
export function sample(S, { speed = POSTED_SPEED, window = 10, fps = 6 } = {}) {
  const T1 = Math.min(S.DUR, window * speed), rows = []; let n = 0; const K = ["__HEADLOG", "__ARMLOG", "__LEGLOG"], old = K.map((k) => globalThis[k]);
  for (let i = 0; i / fps < T1 - 1e-6; i++) { const t = i / fps; for (const k of K) globalThis[k] = []; S.draw(Math.min(S.DUR - 0.01, t + 0.01)); n += globalThis.__HEADLOG.length; rows.push({ t, seen: K.some((k) => globalThis[k].length > 0) }); }
  K.forEach((k, i) => { globalThis[k] = old[i]; }); return { rows, n };
}
export function report(S, o = {}) {
  const { rows, n } = sample(S, o), sp = o.speed ?? POSTED_SPEED;
  if (!n) return ["emptycheck: NOT JUDGED, this board logs no heads in its first 10 s"];
  const id = (t) => S.TIMELINE.filter((s) => s.at <= t * sp + 1e-6).at(-1)?.id ?? "?", H = stretches(rows, o);
  return H.length ? H.map((h) => `emptycheck: WARN shot ${id(h.at)}: nobody in the picture for ${h.s.toFixed(1)} s from ${h.at.toFixed(1)} s (posted speed). Look: show who the voice talks about, or cut it under 1 s (a creature that logs nothing is named by mistake)`) : ["emptycheck: PASS, somebody can be seen all through the first 10 s (no gap of 1 s)"];
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv.length !== 3) { console.error("usage: emptycheck.mjs <board.mjs>"); process.exit(2); }
  console.log(report(await import(pathToFileURL(resolve(process.argv[2])).href)).join("\n")); process.exit(0);
}

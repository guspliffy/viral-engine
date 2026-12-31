// node storyboards/series/legend/painted-skin/proof/board-smoke.mjs : B0 DONE-WHEN checks + caption spans
import * as B from "../board.mjs";
import { readFileSync } from "node:fs";
const TIM = JSON.parse(readFileSync("storyboards/series/legend/painted-skin/timing.json", "utf8"));
console.log("shots", B.TIMELINE.length, "of", TIM.shots.length, "END", B.DUR, "FPS", B.FPS);
const bad = TIM.shots.filter((s, i) => B.TIMELINE[i].at !== s.t0 || B.TIMELINE[i].end !== s.t1); console.log("timeline mismatches", bad.length);
console.log("lines", Object.keys(B.LINE).length, "no words:", Object.values(B.LINE).filter((l) => !l.words.length).map((l) => l.id));
const L7 = B.LINE.L07; console.log("L07 at", L7.at, "end", L7.end.toFixed(2));
for (const t of [93.5, 102.5]) { const p = B.probe(t); console.log("probe", t, p.shot, "caption", p.caption, B.draw(t).includes("<text") ? "HAS TEXT" : "no text"); }
for (const id of Object.keys(B.LINE)) { const l = B.LINE[id]; let a = null, b = null; for (let t = l.at - 0.2; t < l.end + 1; t += 1 / 30) { const q = B.probe(t); if (q.captionLine === id) { a ??= t; b = t; } }
  const hit = B.BLACK.filter(([x, y]) => b >= x - 1 / 30 && l.at < y && l.end + 0.3 > x); console.log(id, l.who, "at", l.at.toFixed(2), "caption", a?.toFixed(2), "..", b?.toFixed(2), "end", l.end.toFixed(2), hit.length ? "NEAR BLACK " + JSON.stringify(hit) : ""); }

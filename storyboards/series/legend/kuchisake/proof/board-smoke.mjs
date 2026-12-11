// node storyboards/series/legend/kuchisake/proof/board-smoke.mjs : board core checks (B0)
import { readFileSync } from "node:fs";
import * as B from "../board.mjs";
const tim = JSON.parse(readFileSync("storyboards/series/legend/kuchisake/timing.json", "utf8"));
let bad = 0; const chk = (ok, m) => { if (!ok) { bad++; console.log("FAIL", m); } };
chk(B.TIMELINE.length === 34 && tim.shots.every((s, i) => B.TIMELINE[i].at === s.t0 && B.TIMELINE[i].end === s.t1), "TIMELINE vs timing.json");
for (const [id, l] of Object.entries(B.LINE)) chk(l.words.length > 0 && l.env.length > 0, id + " words/env");
chk(Object.keys(B.LINE).length === 24, "24 lines");
const x = { talk: (id, t) => B.LINE[id] ? (B.LINE[id].env[Math.floor((t - B.LINE[id].at) * B.FPS)] ?? 0) : 0 };
chk(x.talk("L07", 21.2) > 0, "talk L07 21.2");
chk(!B.probe(87.6).caption && B.draw(87.6).includes('fill="#000"'), "black end");
console.log(bad ? "FAIL" : "OK", "timeline", B.TIMELINE.length, "lines", Object.keys(B.LINE).length, "talk L07@21.2", x.talk("L07", 21.2).toFixed(2));

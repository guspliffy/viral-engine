// node storyboards/series/legend/kuntilanak/proof/board-smoke.mjs -> checks + stills (svg) in out dir
import { writeFileSync, mkdirSync } from "node:fs";
const B = await import("../board.mjs");
console.log("shots", B.TIMELINE.length, "dur", B.DUR);
if (B.TIMELINE.length !== 34) throw new Error("timeline");
let bad = 0;
for (const id of B.ORDER) { const l = B.LINE[id]; for (let t = l.at + 0.05; t < l.voEnd; t += 0.05) if (B.probe(t).talks[id] > 0) { bad -= 1e6; break; } if (B.probe(l.voEnd + 0.1).talks[id] !== 0) bad++; }
console.log("talk: lines with mouth open", -Math.round(bad / 1e6) , "of", B.ORDER.length, "after-voEnd failures", ((bad % 1e6) + 1e6) % 1e6);
const out = process.argv[2] ?? "/tmp/claude-0/kun-board"; mkdirSync(out, { recursive: true });
for (const t of [1, 13, 40, 65, 88.9]) writeFileSync(`${out}/b${t}.svg`, B.draw(t));
console.log("kit@40", JSON.stringify({ ...B.kitAt(40), KU: 0, LINE: 0, T: 0, cues: 0 }));

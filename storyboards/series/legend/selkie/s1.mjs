// The Selkie's skin, slice 1: shots 1-16 (CA). Everything lives in tools/svg2d/lib/legend-sk-scene-a.mjs.
import { readFileSync } from "node:fs";
import * as A from "../../../../tools/svg2d/lib/legend-sk-scene-a.mjs";
// 4: an inner cut closer on the two faces, one above the other (no picture stands over 2.5 s in the first 10 s; Jonny, 30 Nov)
const S4 = JSON.parse(readFileSync("storyboards/series/legend/selkie/timing.json", "utf8")).shots.find((s) => s.shot === 4).t0;
export const INNER = { 4: Math.round((S4 + 2.3) * 30) / 30 };
const closer = (svg) => `<g transform="translate(540 830) scale(1.3) translate(-540 -830)">${svg}</g>`;
export const shots = [1, 2, 3, 4, "5a", "5b", 6, 7, 8, "9a", "9b", 10, 11, "12a", "12b", "13a", "13b", "14a", "14b", 15, 16].map((shot) => ({ shot, draw: (t, x) => (t >= (INNER[shot] ?? 1e9) - 1e-6 ? closer(A.draw(shot, t, x)) : A.draw(shot, t, x)) }));

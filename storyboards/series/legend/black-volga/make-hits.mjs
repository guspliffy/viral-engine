// What time is it?: writes hits.json = the real board times of everything that sounds in the picture, from the scene files' own hits(x). score.py and black-volga-mix.py read it (a hit wins over their guess).
// node storyboards/series/legend/black-volga/make-hits.mjs      run it after every change of a move, then black-volga-mix.py
import { writeFileSync } from "node:fs";
import { kitAt } from "./board.mjs";
const DIR = new URL(".", import.meta.url).pathname, x = kitAt(0), h = {};
for (const s of ["s1", "s2"]) Object.assign(h, (await import(`./${s}.mjs`)).hits(x));
const T23 = [h.herTick50, h.herTick55, h.herTick58, h.herTick59].filter((v) => v != null);
if (T23.length && !h.ticks23) h.ticks23 = T23;
const r = (v) => Array.isArray(v) ? v.map(r) : Math.round(v * 1000) / 1000;
writeFileSync(DIR + "hits.json", JSON.stringify(Object.fromEntries(Object.entries(h).filter(([, v]) => v != null).map(([k, v]) => [k, r(v)])), null, 1));
console.log(Object.keys(h).length, "hits ->", DIR + "hits.json");

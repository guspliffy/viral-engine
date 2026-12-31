// The rake or the broom: writes hits.json = the real board times of everything that sounds in the picture, from the scene files' own hits(x). pesta-mix.py and score.py read it (a hit wins over their guess).
// node storyboards/series/legend/pesta/make-hits.mjs      run it after every change of a move, then pesta-mix.py
import { writeFileSync } from "node:fs";
import { kitAt } from "./board.mjs";
const DIR = new URL(".", import.meta.url).pathname, x = kitAt(0), h = {};
for (const s of ["s1", "s2", "s3"]) Object.assign(h, (await import(`./${s}.mjs`)).hits(x));
// names of the scene file -> names of the mix
const NAME = { tock2: "tock", knock6: "lean", snap9: "snap", page8: "page", still8: "hold", string11: "string", hook12: "hook", roof5: "hole5" };
for (const [a, b] of Object.entries(NAME)) if (h[a] != null) h[b] = h[a];
[h.air1, h.air2] = h.air10; [h.name1, h.name2, h.name3] = h.finger7;
const r = (v) => Array.isArray(v) ? v.map(r) : Math.round(v * 1000) / 1000;
writeFileSync(DIR + "hits.json", JSON.stringify(Object.fromEntries(Object.entries(h).map(([k, v]) => [k, r(v)])), null, 1));
console.log(Object.keys(h).length, "hits ->", DIR + "hits.json");

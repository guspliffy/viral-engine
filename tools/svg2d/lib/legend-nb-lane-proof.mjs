// Come tomorrow: proof frames of the outside set (O1).
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-nb-lane-proof.mjs <VIEW> [mood] ['{"rain":1}'] [ovals 0|1] [name]   -> out/o1/<name|VIEW-mood>.svg + bytes; then node out/shot.cjs in.svg out.png 1080 1920 [scale]
//   node tools/svg2d/lib/legend-nb-lane-proof.mjs all | words | door     -> the svg files of lane-views, words.jpg, door.jpg
import { writeFileSync, mkdirSync } from "node:fs";
import * as NB from "./legend-nb-look.mjs";
import * as NP from "./legend-nb-plan.mjs";
import * as LN from "./legend-nb-lane.mjs";
const OUT = "out/o1"; mkdirSync(OUT, { recursive: true });
const oval = ([x, y, k], c) => `<ellipse cx="${x}" cy="${y}" rx="${k * 0.37}" ry="${k * 0.5}" fill="${c}" fill-opacity=".45" stroke="#fff" stroke-width="4"/>`;
const COL = { witch: "#d8a03c", witch26: "#d8a03c", asha: "#4c9c64", ravi: "#f4eee0", mom: "#fccc60" };
export function frame(view, mood, o = {}, ov = false, t = 0.7) {
  NB.resetIds(); NB.mood(...[].concat(mood)); const S = LN.lane(view, t, o), P = ov ? Object.entries(NP.VIEWS[view].people).filter(([w]) => !(view === "LANE" && mood === "gold" && w === "witch") && !(view === "LANE" && mood !== "gold" && w === "mom")).map(([w, p]) => oval(p, COL[w])).join("") : "";
  const b = S.back + S.mid + S.front + S.light; return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${NB.defs()}${S.back}${P}${S.mid}${S.front}${S.light}${NB.grade()}${NB.vignette()}${NB.grain(3)}</svg>`, kb: Math.round(b.length / 1024), S };
}
export const ALL = [["CUT", "night", {}], ["WORDS", "night", {}], ["EAR", "night", {}], ["FRONT", "night", { marks: 1 }], ["DRAG", "night", { marks: 2 }], ["LANE", "night", {}], ["LANE", "gold", {}], ["SPLIT", "night", {}], ["EVE", "gold", { marks: 2 }], ["MARKS", "moon", { marks: 15 }], ["DUSK", "dusk", {}], ["WORDS", "rain", { rain: 0.9, run: 0.13 }], ["WORDS", "cold", { rain: 0.7, run: 1, open: 0.55 }]];
const [, , a, mood, o, ov, name] = process.argv;
const put = (f, r) => { writeFileSync(`${OUT}/${f}.svg`, r.svg); console.log(f, r.kb, "KB"); };
if (process.argv[1]?.endsWith("legend-nb-lane-proof.mjs")) {
  if (a === "all") ALL.forEach(([v, m, q], i) => put(`all-${String(i).padStart(2, "0")}-${v}-${m}`, frame(v, m, q, true)));
  else if (a === "words") for (const v of ["CUT", "WORDS", "FRONT", "EVE"]) for (const r of [0, 0.08, 0.15, 0.5, 1]) put(`words-${v}-${r}`, frame(v, v === "EVE" ? "gold" : r ? "rain" : "night", { run: r }));
  else if (a === "door") [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((u, i) => put(`door-${i}`, frame("FRONT", "night", { open: u })));
  else if (a) { const v = frame(a, mood ?? "night", JSON.parse(o ?? "{}"), ov === "1"); put(name ?? `${a}-${mood ?? "night"}`, v); }
}

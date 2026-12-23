// Come tomorrow, I1: proof sheets of the room and the props. USAGE: node tools/svg2d/lib/legend-nb-room-proof.mjs <sheet> [outdir]   sheets: grey views keys props light | one:<VIEW>[:json]
//   writes out/i1/<sheet>.svg + .png/.jpg; prints svg KB and mean luminance per cell.
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as NB from "./legend-nb-look.mjs"; import * as NP from "./legend-nb-plan.mjs"; import * as NR from "./legend-nb-room.mjs";
const OUT = process.argv[3] ?? "out/i1", what = process.argv[2] ?? "views"; mkdirSync(OUT, { recursive: true });
const REF = "storyboards/series/legend/nale-ba/design/ref/";
export const JOBS = [["KIDS", "night", {}, ["asha", "ravi"]], ["ROOM", "night", {}, ["asha", "ravi"]], ["BED", "gold", { window: "black" }, ["mom", "asha", "ravi", "witch"]], ["TIE", "night", { lamp: 0.8 }, ["asha", "ravi"]], ["TIE", "night", { lamp: 0.55, low: 1 }, ["raviDoor"]], ["BAR", "night", { bar: 0.5 }, []], ["ROOM", "rain", { lamp: 0.8, hits: [0.93] }, ["asha", "ravi"]], ["BRACE", "rain", { lamp: 0.65 }, ["asha"]], ["FLOOR", "rain", { lamp: 0.6, water: 0.7 }, []], ["EYES", "rain", { lamp: 0.55 }, ["asha"]], ["BAR", "rain", { lamp: 0.5, bar: 1, water: 0.6 }, []], ["HUG", "warm", { open: 1 }, ["witch", "asha", "ravi"]]];
const ov = (P, who) => (who ?? []).map((w) => { const [x, y, k] = P[w]; return `<ellipse cx="${x}" cy="${y}" rx="${k * 0.4}" ry="${k * 0.5}" fill="#40e0ff" fill-opacity=".16" stroke="#40e0ff" stroke-width="5"/>`; }).join("");
export function frame(view, mood, o = {}, who = [], t = 1) { NB.mood(mood); const R = NR.room(view, t, o), s = R.back + R.mid + R.front + R.light; const kb = Math.round(s.length / 1024); return { svg: `<g>${s}${ov(NP.VIEWS[view].people, who)}${NB.grade()}${NB.vignette()}${NB.grain(3)}</g>`, kb, R }; }
const wrap = (w, h, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${b}</svg>`;
const shot = (name, svg, w, h, sc = 1) => { const f = `${OUT}/${name}`; writeFileSync(f + ".svg", svg); execFileSync("node", ["out/shot.cjs", f + ".svg", f + ".jpg", String(w), String(h), String(sc)]); console.log(f + ".jpg"); };
const cell = (i, cols, w, h, inner, lab = "") => { const x = (i % cols) * (w + 8), y = Math.floor(i / cols) * (h + 8); return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 1080 1920">${inner}${lab ? `<text x="30" y="80" font-size="52" font-family="sans-serif" fill="#fff" stroke="#000" stroke-width="8" paint-order="stroke">${lab}</text>` : ""}</svg>`; };
const keyImg = (f) => `<image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}" width="1080" height="1920"/>`;
const grid = (name, cells, cols, w = 292) => { const h = Math.round(w * 16 / 9), rows = Math.ceil(cells.length / cols), W = cols * (w + 8), Hh = rows * (h + 8); shot(name, wrap(W, Hh, NB.defs() + cells.map(([inner, lab], i) => cell(i, cols, w, h, inner, lab)).join("")), W, Hh); };
if (process.argv[1]?.endsWith("legend-nb-room-proof.mjs")) {
  NB.resetIds();
  if (what.startsWith("one:")) { const [, v, js, sc] = what.split("|")[0].split(":").length > 3 ? what.match(/^one:(\w+):(.*):([\d.]+)$/) ? [null, ...what.match(/^one:(\w+):(.*):([\d.]+)$/).slice(1)] : [null, "ROOM"] : what.split(":").concat([]).slice(0); void sc; const J = JOBS.find((q) => q[0] === v), o = js ? JSON.parse(what.slice(5 + v.length)) : {}, f = frame(v, o.mood ?? J[1], { ...J[2], ...o }, o.ov ? J[3] : [], o.t ?? 1); console.log(v, f.kb, "KB"); shot("one", wrap(1080, 1920, NB.defs() + f.svg), 1080, 1920, o.sc ?? 0.5); }
  if (what === "views" || what === "grey") grid(what === "grey" ? "room-grey" : "room-views", JOBS.map(([v, m, o, w]) => { const f = frame(v, m, o, w); console.log(v, m, f.kb, "KB"); if (process.argv[4]) f.svg = frame(v, m, o, []).svg; return [f.svg, `${v} ${m}`]; }), 4);
  if (what === "keys") { const f = frame("HUG", "warm", { open: 1 }, ["witch", "asha", "ravi"]); grid("room-keys", [[f.svg, "HUG"], [keyImg("key-i7-v2.jpg"), ""]], 2, 590); }
}

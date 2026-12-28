// Proof sheets of R2 (yard, neighbour's house, our window, bed). USAGE: node legend-pc-out-proof.mjs one <VIEW> [0 = no pills] | two <VIEW> <ref> | out | bed | lights | final   -> out/legend-pc/R2/*.jpg; "final" writes the five sheets for the director.
import { readFileSync, mkdirSync } from "node:fs";
import * as PC from "./legend-pc-look.mjs";
import * as PP from "./legend-pc-plan.mjs";
import * as OU from "./legend-pc-out.mjs";
import { snap } from "../../../storyboards/series/legend/plague-child/tools/snap.mjs";
let BD = null; try { BD = await import("./legend-pc-bed.mjs"); } catch (e) { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; }
const root = new URL("../../../", import.meta.url).pathname, OUT = `${root}out/legend-pc/R2/`, FIN = "/mnt/project-files/videos/folklore-legend/pesta/new-story-2026-12-27/sheets/", REF = `${root}storyboards/series/legend/plague-child/design/ref/`; mkdirSync(OUT, { recursive: true });
const frame = (b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"><defs>${PC.defs()}</defs>${b}${PC.vignette()}</svg>`;
const ref = (n) => ({ svg: `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(`${REF}${n}.jpg`).toString("base64")}" width="1080" height="1920"/></svg>`, label: n });
const pill = (q, f = "#9a9aa8", long = 1.6) => { const k = q.k; return `<g transform="rotate(${q.roll} ${q.x} ${q.y})" fill="${f}" stroke="#17101c" stroke-width="5" opacity=".9"><path d="M${q.x - k * 0.6} ${q.y + k * long}Q${q.x - k * 0.55} ${q.y + k * 0.62} ${q.x} ${q.y + k * 0.55}Q${q.x + k * 0.55} ${q.y + k * 0.62} ${q.x + k * 0.6} ${q.y + k * long}Z"/><ellipse cx="${q.x}" cy="${q.y}" rx="${k * 0.38}" ry="${k * 0.5}"/></g>`; };
const claw = `<g fill="#3a2028">${[0, 1, 2, 3, 4].map((i) => `<path d="M700 800Q${560 + i * 70} ${600 - i * 10} ${480 + i * 110} ${470 + Math.abs(i - 2) * 34}L${500 + i * 104} ${560 + Math.abs(i - 2) * 26}Q${600 + i * 60} 650 730 820Z"/>`).join("")}</g>`;
export function shot(v, o = {}, pills = true) {
  const w = PP.VIEWS[v], who = w.who; PC.resetIds(); PC.mood(w.mood);
  if (w.set === "bed") { const R = BD.bed(v, o), p = pills ? Object.values(who).map((q) => pill(q, "#b8b0a8", 1.2)).join("") : ""; return frame(R.back + R.mid + p + R.quilt + R.front + R.light); }
  const R = OU.out(v, { shadows: v === "NEIGH" ? [claw] : [], t: 3, ...o }), P = (n, l) => (pills && who[n] ? pill(who[n], n === "girl" ? "#9a9ab4" : "#b8a898", l) : "");
  if (v === "NEIGH") return frame(R.back + P("neighbour", 3) + R.mid + P("girl") + R.front + R.light);
  if (v === "WINDOW") return frame(R.back + P("elsa") + R.glass({ body: pills ? pill(who.girlGlass, "#c8c8dc", 2.2) : "" }) + R.front + R.light);
  if (v === "LINE") return frame(R.back + `<path d="M${R.at.linePts.map((p) => p.join(" ")).join("L")}" fill="none" stroke="#1c1c58" stroke-opacity=".35" stroke-width="70"/>` + R.mid + R.front + R.light);
  return frame(R.back + P("girl", v === "HOUSE" ? 4.1 : 2.4) + R.mid + R.front + R.light);
}
const L = (door, winL, winR, smoke = 1) => ({ lights: { door, winL, winR }, smoke });
const S = {
  out: (p, w = 290) => snap(["FACE0", "NEIGH", "SMILE", "SWEEP", "HOUSE", "WINDOW", "LINE"].map((v) => ({ svg: shot(v), label: v })), p, { w, cols: 4 }),
  lights: (p) => snap([["SWEEP", L(1, 1, 1)], ["SWEEP", L(1, 1, 0.6)], ["SWEEP", L(1, 1, 0.25)], ["SWEEP", L(0.6, 1, 0)], ["SWEEP", L(0.25, 0.5, 0)], ["SWEEP", L(0, 0, 0)], ["HOUSE", L(1, 1, 1)], ["HOUSE", L(1, 1, 0)], ["HOUSE", L(0.6, 1, 0, 0.8)], ["HOUSE", L(0.25, 0.6, 0, 0.5)], ["HOUSE", L(0, 0.3, 0, 0.2)], ["HOUSE", L(0, 0, 0, 0)]].map(([v, o]) => ({ svg: shot(v, o), label: `${v} door ${o.lights.door} L ${o.lights.winL} R ${o.lights.winR}` })), p, { w: 194, cols: 6 }),
  bed: (p) => snap([["BEDTOP", {}], ["BEDTOP", {}, false], ["PILLOW", {}], ["WAKE", {}], ["MOM35", {}], ["MOM35", { dim: 1 }]].map(([v, o, q]) => ({ svg: shot(v, { t: 3, ...o }, q ?? true), label: v })), p, { w: 390, cols: 3 }),
};
const two = (v, r, p, o) => snap([ref(r), { svg: shot(v, o), label: v }], p, { w: 590, cols: 2 });
const [cmd, a, b] = process.argv.slice(2);
if (cmd === "one") await snap([{ svg: shot(a, {}, b !== "0"), label: a }], `${OUT}one-${a}.jpg`, { w: 560 });
else if (cmd === "two") await two(a, b, `${OUT}two-${a}.jpg`);
else if (cmd === "final") { mkdirSync(FIN, { recursive: true }); await two("FACE0", "k1-door", FIN + "out-vs-k1.jpg"); await two("SWEEP", "k2-sweep", FIN + "out-vs-k2.jpg"); await S.out(FIN + "out-views.jpg"); await S.lights(FIN + "lights-strip.jpg"); if (BD) await S.bed(FIN + "bed-views.jpg"); }
else if (cmd) await S[cmd](`${OUT}${cmd}.jpg`);

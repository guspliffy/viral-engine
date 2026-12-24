// Proof of the rooms (hall, farm, scythes).  node tools/svg2d/lib/legend-eg-rooms-proof.mjs <scythe | view:VIEW[,VIEW] | hall | farm | motion>   -> out/eg-R/*.jpg
import * as EG from "./legend-eg-look.mjs";
import * as EP from "./legend-eg-plan.mjs";
import * as SC from "./folklore/cast/eg-scythe.mjs";
import { sheet, tile, label } from "../../../storyboards/series/legend/egle/proof/shot.mjs";
import { execFileSync } from "node:child_process";
import * as FA from "./legend-eg-farm.mjs";
const [what = "scythe", ver = "1"] = process.argv.slice(2), OUT = "out/eg-R/";
export const oval = (h, col = "#e8b88c", a = 0.82) => { const { x, y, k, yaw = 0 } = h, d = Math.max(-1, Math.min(1, Math.sin((yaw * Math.PI) / 180))), bk = Math.abs(yaw) > 100; return `<g opacity="${a}"><path d="M${x - k * 0.95} ${y + k * 2.4}C${x - k} ${y + k * 0.9} ${x - k * 0.5} ${y + k * 0.62} ${x} ${y + k * 0.6}C${x + k * 0.5} ${y + k * 0.62} ${x + k} ${y + k * 0.9} ${x + k * 0.95} ${y + k * 2.4}Z" fill="#8c8a80" stroke="#10161c" stroke-width="4"/><ellipse cx="${x}" cy="${y}" rx="${k * 0.38}" ry="${k * 0.5}" fill="${bk ? "#a98a52" : col}" stroke="#10161c" stroke-width="5"/>${bk ? "" : `<path d="M${x + d * k * 0.3} ${y - k * 0.12}l${d * k * 0.16} ${k * 0.2}" stroke="#10161c" stroke-width="5"/>`}</g>`; };
export const finish = (mood, body) => `<g>${body}</g>` + EG.grade() + EG.vignette();
const frame = (mood, f) => { EG.resetIds(); EG.mood(mood); const b = f(); return EG.defs() + b + EG.grade() + EG.vignette(); };
if (what === "scythe") {
  let b = ""; const W = 1200, H = 900;
  EG.mood("sun"); b += `<rect width="${W}" height="${H}" fill="#b98f62"/>`;
  b += SC.scythe({ x: 330, y: 440, k: 110, t: 1, i: 4, wet: 1 }).svg; const h = SC.hang({ hook: [700, 90], k: 70, t: 0.4, i: 2, wet: 1 }); b += h.svg + `<circle cx="700" cy="90" r="5" fill="#0f0"/>`;
  for (let i = 0; i < 6; i++) b += SC.hang({ hook: [790 + i * 40, 120], k: 40, t: 1, i, far: true }).svg;
  EG.mood("mist"); b += `<g transform="translate(930 760)"><rect x="-260" y="-290" width="520" height="420" fill="#4b6072"/>${SC.bladesUp(1, 1)}<ellipse rx="38" ry="50" fill="#a08882" stroke="#10161c" stroke-width="3"/></g>`;
  await sheet(OUT + "scythe-" + ver, W, H, b, 0.8);
}

// views with ovals: view:NAME~mood~{json},...
const people = { TABLE: (R, o) => (o.stand ? R.at.stand : R.at.seats).map(([x, y, k, yaw]) => ({ x, y, k, yaw })), };
export const shot = (spec) => { const [v, mood, js = "{}"] = spec.split("~"), { t = 1.3, who = true, ...o } = JSON.parse(js.replaceAll("'", '"')); return frame(mood, () => { const R = (HA && HA.VIEWS.includes(v) ? HA.hall : FA.farm)(v, t, o), vv = EP.VIEWS[v] ?? {}, hs = !who ? [] : people[v] ? people[v](R, o) : Object.values(R.at.heads ?? vv.heads ?? {}); if (v === "THRESHOLD" && who) hs.push(); const kb = Object.values(R).filter((q) => typeof q === "string").reduce((a, q) => a + q.length, 0) / 1024; console.log(v, mood, js, kb.toFixed(0) + " KB");
  const ov = hs.map((h) => oval(h)).join(""), ks = who && v === "TABLE" && (mood === "night" || o.stand) ? (o.stand ? Object.values(R.at.guests) : [R.at.boy]).map((h) => oval(h)).join("") : ""; if (v === "THRESHOLD" && who) return R.back + ov + R.table + R.top + oval(R.at.girl) + R.door + R.front + R.light; if (HA && HA.VIEWS.includes(v)) { let K = null; if (o.keel != null) K = HA.keel(t, { x: o.keel }); const L = v === "LONGING"; return R.back + (K ? K.svg + K.shadow + K.harpoon : "") + (L ? oval(hs[1]) + R.mid + oval(hs[0]) : ov) + (K ? K.veil : "") + R.front + R.light; } return R.back + R.benchBack + (v === "HUG" ? "" : R.mid) + ov + R.table + R.top + ks + R.door + R.front + R.light; }); };
let HA = null; try { HA = await import("./legend-eg-hall.mjs"); } catch (e) { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; }
if (what.startsWith("view:")) { const L = what.slice(5).split(";"), w = L.length > 4 ? 300 : L.length > 2 ? 360 : 540, cols = L.length > 4 ? 4 : L.length, rows = Math.ceil(L.length / cols), h = Math.round(w * 16 / 9); let b = ""; L.forEach((s, i) => { b += tile(shot(s), (i % cols) * (w + 6), Math.floor(i / cols) * (h + 6), w); }); await sheet(OUT + "v-" + ver, cols * (w + 6), rows * (h + 6), b); }

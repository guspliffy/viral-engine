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

// the director's sheets
const D = "/mnt/project-files/videos/folklore-legend/egle/sheets/";
const grid = async (name, list, cols, w, sc = 1) => { const h = Math.round((w * 16) / 9), g = 6; let b = ""; list.forEach(([s, l], i) => { const x = (i % cols) * (w + g), y = Math.floor(i / cols) * (h + g); b += tile(shot(s), x, y, w) + label(x + 8, y + h - 12, l, 17); }); const W = cols * (w + g) - g, Hh = Math.ceil(list.length / cols) * (h + g) - g; await sheet(OUT + name, W, Hh, b, sc); execFileSync("cp", [OUT + name + ".jpg", D + name + ".jpg"]); };
const N0 = "'who':false";
if (what === "hall") await grid("eg-hall", [["NEST~hall~{" + N0 + "}", "NEST 1"], ["NEST~hall", "NEST + ovals"], ["HUG~hall", "HUG 2"], ["ORDERS~hall~{'shiver':1}", "ORDERS 5, shiver"], ["ROOF~hall~{'keel':700}", "ROOF 4 + keel"], ["ROOF~hall~{" + N0 + ",'keel':420,'t':3}", "ROOF, keel later"], ["LONGING~hall", "LONGING 6"], ["EYE~hall~{" + N0 + "}", "EYE 3 (mirror)"]], 4, 296);
if (what === "farm") { await grid("eg-farm", [["TABLE~warm~{" + N0 + "}", "TABLE 13"], ["TABLE~warm~{'stand':1}", "TABLE 13, they stand"], ["TABLE~night", "TABLE 17"], ["TABLE~night~{'lamp':{'low':1},'door':0.35}", "TABLE 18, lamp low"], ["EMBRACE~warm", "EMBRACE 14"], ["PASSAGE~night~{'open':0.3}", "PASSAGE 16"], ["THRESHOLD~night", "THRESHOLD 19"], ["BED~moon", "BED 20"]], 4, 296);
  await grid("eg-farm-2", [["HOOKS~night~{'travel':0}", "HOOKS 21"], ["HOOKS~night~{'travel':4100}", "HOOKS 21, end"], ["HOOKS~sun~{'state':'wet','travel':2700}", "HOOKS 28a"], ["HOOKS~sun~{'state':'wet','travel':3500,'end':false}", "28a, the empty hook"], ["BREAKFAST~sun", "BREAKFAST 27"], ["BREAKFAST~sun~{" + N0 + ",'drop':1.05,'bread':1}", "28b, the drop"], ["BED~moon~{" + N0 + ",'part':'insert'}", "BED insert"], ["EMBRACE~warm~{'cool':1," + N0 + "}", "EMBRACE 15, cool 1"]], 4, 296); }
if (what === "motion") { const L = []; const T = [0, 0.7, 1.4, 2.1, 2.8, 3.5]; for (const t of T) L.push([`ROOF~hall~{'t':${t},'keel':${1240 - t * 380}}`, `keel ${t}s`]); T.forEach((t, i) => L.push([`TABLE~night~{'t':${t * 0.31},'lamp':{'low':${[0, 0, 0.25, 0.6, 1, 1][i]}},'door':${[0, 0, 0, 0, 0, 0.6][i]}}`, `lamp low ${[0, 0, 0.25, 0.6, 1, 1][i]}`])); [0, 0.25, 0.5, 0.7, 0.85, 1].forEach((d, i) => L.push([`THRESHOLD~night~{'t':${i * 0.12},'door':${d}}`, `door ${d}`])); [0, 0.15, 0.3, 0.45, 0.6, 0.75].forEach((t) => L.push([`HOOKS~sun~{'state':'wet','t':${t},'travel':${2900 + t * 500}}`, `wet ${t}s`])); await grid("eg-rooms-motion", L, 6, 194, 0.85); }

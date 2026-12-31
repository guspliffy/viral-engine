// Proof of the house (legend-sc-house.mjs + legend-sc-house-bed.mjs), brief A4. USAGE (from the repo root):
//   node tools/svg2d/lib/legend-sc-house-proof.mjs one   out.jpg CELL [w]          one view
//   node tools/svg2d/lib/legend-sc-house-proof.mjs multi out.jpg w cols CELL ...   CELL = VIEW[:{json}] or a picture of design/ref; json = the options of the view + { t, ov: 0 (no stand-ins), grey: 1, mood: [a, b, u] }
//   node tools/svg2d/lib/legend-sc-house-proof.mjs sheets <dir> [name]             the sheets of the brief
//   node tools/svg2d/lib/legend-sc-house-proof.mjs size                            KB per view, mean light, same picture twice?
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import * as SC from "./legend-sc-look.mjs";
import * as SP from "./legend-sc-plan.mjs";
import * as SH from "./legend-sc-house.mjs";
let chalkLine = null; try { ({ chalkLine } = await import("./legend-sc-lane.mjs")); } catch { /* A3 is mid-edit: the stand-in ring of POUR is used */ }
const { M, E } = SC, INK = "#10131c", REF = "storyboards/series/legend/santa-compana/design/ref/", GET = () => createRequire(import.meta.url)(process.env.PW || "/opt/node-tools/node_modules/playwright").chromium;
const head = ([x, y, k], c, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${k * 0.38}" ry="${k * 0.5}" fill="${c}" stroke="${INK}" stroke-width="6" transform="rotate(${r} ${x} ${y})"/>`;
const body = ([x, y, k], c, yb) => `<path d="M${x - k * 0.2} ${y + k * 0.4}Q${x - k * 0.75} ${y + k * 0.7} ${x - k * 0.8} ${yb}H${x + k * 0.8}Q${x + k * 0.75} ${y + k * 0.7} ${x + k * 0.2} ${y + k * 0.4}Z" fill="${c}" stroke="${INK}" stroke-width="6"/>`;
const dead = (x, y, k, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k / 100})"><ellipse rx="42" ry="54" fill="${M.shroud}" stroke="${INK}" stroke-width="3"/><path d="M-26-12q9-12 20-2q-8 9-20 2zM26-12q-9-12-20-2q8 9 20 2z" fill="${M.shroudD}"/><path d="M-3-6L-6 9L5 10L3-6z" fill="${M.shroudL}"/><ellipse cy="28" rx="13" ry="17" fill="${M.pit}"/><path d="M-30-30q30-22 60 0" fill="none" stroke="${M.shroudL}" stroke-width="5"/></g>`;
const cloth = (V) => `<rect x="60" y="60" width="980" height="1600" fill="${M.shroudD}"/>` + [[210, 270, 230, -14], [430, 210, 170, 20], [700, 250, 240, 170], [880, 290, 230, 24], [230, 560, 230, 6], [820, 590, 240, -8], [210, 960, 230, 12], [840, 1110, 270, 16], [400, 1290, 220, -6], [650, 1380, 250, 10], [230, 1470, 240, 4], [870, 1470, 250, -16]].map((q) => dead(...q)).join("") + dead(V.hero[0], V.hero[1], V.hero[2], -8);
// stand-ins on the plan's numbers: { mid: behind the table / behind the blanket / behind the panes, top: before it }
function stand(view, q, R) {
  const V = SP.VIEWS[view], skin = M.skin, pale = M.askin, mt = (p, k = 300, c = skin) => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${k * 0.3}" ry="${k * 0.24}" fill="${c}" stroke="${INK}" stroke-width="7"/>`; let mid = "", top = "";
  switch (view) {
    case "TABLE": mid = body(V.boy, M.vest, 1700) + head(V.boy, q.light === "gold" ? skin : pale) + body(V.girl, M.shawl, 1700) + head(V.girl, skin); break;
    case "CUFF": top = `<path d="M-60 1500L380 1330L700 1240L640 880L330 860L-60 960Z" fill="${M.linen}" stroke="${INK}" stroke-width="9"/>` + `<ellipse cx="560" cy="1040" rx="55" ry="70" fill="${M.wax}" stroke="${INK}" stroke-width="6"/>`; break;
    case "POST": top = mt(V.hand, 480); break;
    case "SOUPB": case "SOUPI": { mid = body(V.face, view === "SOUPB" ? M.vest : M.shawl, 1500) + head([V.face[0], V.face[1] + (q.s ?? 0) * V.sink, V.face[2]], pale) + (V.boy ? head(V.boy, skin) : ""); top = `<ellipse cx="${V.bowl[0]}" cy="${V.bowl[1]}" rx="${V.bowl[2]}" ry="86" fill="${M.soup}" stroke="${M.clayD}" stroke-width="30"/><path d="M${V.bowl[0] - V.bowl[2]} ${V.bowl[1]}q40 240 330 250q290-10 330-250q-330 170-660 0z" fill="${M.clay}" stroke="${INK}" stroke-width="8"/>`; break; }
    case "FEED": top = mt(V.hand, 700); break;
    case "FLOUR": top = `<path d="M520 700L500 1040M610 700L640 1060" stroke="${skin}" stroke-width="80" stroke-linecap="round"/>` + mt([V.hand[0], 660], 620); break;
    case "UNDER": for (const [p, c] of [[R.at("his"), skin], [R.at("hers"), M.dfootD]]) mid += `<path d="M${p[0] - 50} ${p[1] - 900}V${p[1]}q-60 120 60 128h130q60-60-40-120l-20-908z" fill="${c}" stroke="${INK}" stroke-width="8"/>`; break;
    case "ARM": top = `<path d="M420 1640L470 860L690 860L700 1240L560 1660Z" fill="${M.linen}" stroke="${INK}" stroke-width="9"/><ellipse cx="600" cy="960" rx="60" ry="76" fill="${M.wax}" stroke="${INK}" stroke-width="6"/>` + mt(V.hisHand, 520); break;
    case "DOOR": mid = body(V.boy, M.vest, 1232) + head(V.boy, skin); break;
    case "BED": mid = head(V.boy, pale, -62); top = body(V.girl, M.shawl, 1210) + `<path d="M620 1200H900L930 1640H660Z" fill="${M.red}" stroke="${INK}" stroke-width="6"/>` + head(V.girl, skin); break;
    case "PULL": mid = head([V.chin[0], V.chin[1] - 170, 380], pale) + `<g transform="rotate(${V.cross.lean} ${V.cross.at})" fill="${M.cross}" stroke="${INK}" stroke-width="8"><rect x="490" y="670" width="100" height="900"/><rect x="290" y="860" width="500" height="96"/></g>` + mt(V.hands[0], 330, pale) + mt(V.hands[1], 330, pale); break;
    case "WINDOW": mid = `<clipPath id="pn"><path d="${R.at("panes")}"/></clipPath><g clip-path="url(#pn)">${cloth(V)}</g>`; top = body(V.girl, M.linen, 2000) + head(V.girl, M.hairI); break;
    case "POUR": top = (chalkLine ? chalkLine({ ...V.circle, u: 0.86, a0: 70, wet: false }) : "") + body(V.boy, M.vest, 1500) + head(V.boy, pale) + body(V.girl, M.shawl, 1600) + head(V.girl, M.hairI); break;
    case "GLASSAIR": top = body(V.boy, M.vest, 1395) + head(V.boy, pale) + body(V.girl, M.shawl, 2000) + head(V.girl, skin) + V.faces.map(([x, y, k]) => dead(x, y, k * 0.8)).join(""); break;
    case "EYES": top = body(V.girl, M.shawl, 2010) + head(V.girl, skin); break;
  }
  return { mid, top };
}
export function frame(cell, n = 0) {
  const i = cell.indexOf(":"), view = i < 0 ? cell : cell.slice(0, i), q = i < 0 ? {} : JSON.parse(cell.slice(i + 1)), t = q.t ?? 1.3; SC.resetIds(); for (let k = 0; k < n * 500; k++) SC.uid();
  SC.mood(...(q.mood ?? SH.moodOf(view, q))); const bed = SH.VIEWS.indexOf(view) >= 10, R = bed ? SH.bedroom(view, t, q) : SH.kitchen(view, t, q), S = q.ov === 0 ? { mid: "", top: "" } : stand(view, q, R);
  const s = R.back + (view === "TABLE" && S.mid ? S.mid : "") + (view !== "TABLE" ? S.mid : "") + (R.table ?? "") + (bed ? R.front + S.top + (R.fore ?? "") : S.top + R.front) + R.light, V = SP.VIEWS[view];
  const cap = q.cap ? `<rect x="90" y="${V.capY - 110}" width="900" height="220" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 12"/>` : "";
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"${q.grey ? ' style="filter:grayscale(1)"' : ""}>${SC.defs()}${s}${SC.grade()}${SC.vignette()}${q.nograin ? "" : SC.grain(3)}${cap}</svg>`, kb: (R.back.length + (R.table ?? "").length + R.front.length + (R.fore ?? "").length + R.light.length) / 1024 };
}
const htmlOf = (cells, w, cols) => { const h = Math.round((w * 16) / 9); return `<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:4px;font:14px sans-serif;color:#fff">${cells.map((c, i) => `<div style="position:relative;width:${w}px;height:${h}px;overflow:hidden">${/\.jpg$/.test(c) ? `<img width="${w}" height="${h}" style="object-fit:cover" src="data:image/jpeg;base64,${readFileSync(REF + c).toString("base64")}">` : frame(c, i).svg.replace("<svg ", `<svg width="${w}" height="${h}" `)}<b style="position:absolute;left:4px;top:2px;text-shadow:0 0 3px #000">${c.slice(0, 44).replace(/[{}"]/g, "")}</b></div>`).join("")}</body>`; };
async function shoot(jobs) { const b = await GET().launch(); for (const [out, cells, w, cols] of jobs) { const p = await b.newPage({ viewport: { width: cols * (w + 4) - 4, height: Math.ceil(cells.length / cols) * (Math.round((w * 16) / 9) + 4) - 4 } }); await p.setContent(htmlOf(cells, w, cols)); await p.screenshot({ path: out, type: "jpeg", quality: 88 }); await p.close(); } await b.close(); }
const J = (v, o) => `${v}:${JSON.stringify(o)}`;
const SHEETS = {
  "house-grey": [[J("TABLE", { grey: 1, cap: 1 }), J("DOOR", { grey: 1, cap: 1 }), J("WINDOW", { grey: 1, cap: 1 }), "key-I2-v2.jpg", J("POUR", { grey: 1, cap: 1 })], 236, 5],
  "kitchen-views": [["TABLE", "CUFF", J("POST", { drawing: 0.6 }), "SOUPB", "SOUPI", J("SOUPI", { s: 1 }), "FEED", "FLOUR", J("UNDER", { sink: 0.35 }), "UNDER", "ARM", J("DOOR", { chalk: true })], 196, 6],
  "kitchen-light": [[J("TABLE", {}), J("TABLE", { light: "drained" }), J("TABLE", { light: "gold", tower: 6, flour: true }), J("TABLE", { light: "gold", drain: 0.5, tower: 6, flour: true }), J("TABLE", { light: "gold", drain: 1, tower: 6, flour: true })], 236, 5],
  "bedroom-views": [["BED", J("PULL", { u: 0.45 }), J("PULL", { u: 1 }), J("WINDOW", { bend: 0.8, cracks: 0.7, tracks: 1 }), "key-I2-v2.jpg", "POUR", "GLASSAIR", "EYES"], 294, 4],
  "bedroom-window": [[J("WINDOW", { bend: 0, tracks: 0.5 }), J("WINDOW", { bend: 0.6, tracks: 1, cracks: 0.3 }), J("WINDOW", { bend: 1, tracks: 1, cracks: 1 }), J("WINDOW", { burst: 0.12 }), J("WINDOW", { burst: 0.4 }), J("WINDOW", { burst: 0.8 })], 196, 6],
  earth: [[0.12, 0.35, 0.65, 1].map((e) => J("BED", { earth: e, t: 1 + e })), 296, 4],
};
if (process.argv[1]?.endsWith("legend-sc-house-proof.mjs")) {
  const [, , cmd, out, ...r] = process.argv;
  if (cmd === "one") await shoot([[out, [r[0]], +(r[1] ?? 540), 1]]); else if (cmd === "multi") await shoot([[out, r.slice(2), +r[0], +r[1]]]);
  else if (cmd === "sheets") await shoot(Object.entries(SHEETS).filter(([k]) => !r[0] || r[0] === k).map(([k, v]) => [`${out}/${k}.jpg`, ...v]));
  else if (cmd === "size") { let bad = 0; for (const c of [...SH.VIEWS, 'TABLE:{"light":"gold","tower":6,"flour":true}', 'BED:{"earth":1}', 'PULL:{"u":0.4}', 'WINDOW:{"bend":1,"cracks":1,"tracks":1}', 'WINDOW:{"burst":0.4}']) { const a = frame(c + (c.includes(":") ? "" : ':{"ov":0}')), b = frame(c + (c.includes(":") ? "" : ':{"ov":0}')), nan = /NaN|undefined|Infinity/.test(a.svg), ok = a.kb <= SH.SIZE_MAX && a.svg === b.svg && !nan; if (!ok) bad++; console.log(ok ? "ok  " : "FAIL", c.padEnd(52), a.kb.toFixed(0).padStart(4), "KB", a.svg === b.svg ? "" : "NOT the same twice", nan ? "NaN / undefined inside" : ""); } console.log(bad ? `${bad} FAIL` : "all ok"); process.exit(bad ? 1 : 0); }
}

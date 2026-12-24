// Count the brothers (Lobizón): PROOF of the farm and the barn (D). No people: ovals at BP's head numbers.
//   node tools/svg2d/lib/legend-lb-farm-proof.mjs key | farm | barn | motion | one VIEW:mood:'{"shut":0.5}':t ...  [--out dir] [--w tile px] [--full]
//   sheets: key -> farm-barn.jpg, farm -> farm-views.jpg, barn -> barn-views.jpg, motion -> farm-motion.jpg. Prints KB and mean luminance (%) of every tile.
import { createRequire } from "node:module";
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import * as LB from "./legend-lb-look.mjs";
import * as BP from "./legend-lb-plan.mjs";
import { farm } from "./legend-lb-farm.mjs";
const BN = await import("./legend-lb-barn.mjs").catch((e) => { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; return null; });
const REF = new URL("../../../storyboards/series/legend/lobizon/design/ref/", import.meta.url).pathname, SHEETS = "/mnt/project-files/videos/folklore-legend/lobizon/sheets";
const MOOD = { DOGS: "night", BARN: "night", KEYF: "night", GAP: "night", HILL: "night", CROSSN: "night", PEEK: "night", LOCK: "morn", DEAD: "morn", DOORN: "morn", PATHIN: "morn", CROSS: "day", PATHOUT: "dusk" };
const LEN = { nico: 4.1, bruno: 5.6, mama: 5.6, papa: 6.4, br2: 6.4, br3: 6.4, br4: 6.4, br5: 6.4, wolf: 3 }, COL = { nico: "poncho", bruno: "linen", mama: "dress", papa: "pBrown", br2: "pBlue", br3: "pOchre", br4: "pBrown", br5: "pRed", wolf: "hideDD" };
export const svgRoot = (b, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${b}</svg>`;
export function ovals(view) { const H = BP.VIEWS[view].heads; return Object.entries(H).sort((a, b) => a[1].k - b[1].k).map(([n, h]) => `<g opacity=".88"><path d="M${h.x - h.k * 0.5},${h.y + h.k * 0.45}h${h.k}l${h.k * 0.35},${h.k * (LEN[n] - 1) * 0.6}l${-h.k * 0.2},${h.k * (LEN[n] - 1) * 0.4}h${-h.k * 1.3}l${-h.k * 0.2},${-h.k * (LEN[n] - 1) * 0.4}z" fill="${LB.M[COL[n]]}" stroke="${LB.M.ink}" stroke-width="5"/><ellipse cx="${h.x}" cy="${h.y}" rx="${h.k * 0.41}" ry="${h.k * 0.5}" fill="${n === "wolf" ? LB.M.hide : LB.M.skin}" stroke="${LB.M.ink}" stroke-width="5"/></g>`).join(""); }
export function frame(view, mood, t = 1, o = {}) {
  LB.resetIds(); LB.mood(...[].concat(mood ?? MOOD[view] ?? "lamp")); const set = BP.VIEWS[view].set, S = (set === "barn" ? BN.barn : farm)(view, t, o), ov = o.ovals === false ? "" : ovals(view);
  return { svg: svgRoot(LB.defs() + S.back + (view === "GAP" ? S.mid + ov : ov + S.mid) + S.front + S.light + LB.grade() + LB.vignette() + LB.grain(3)), kb: Buffer.byteLength(S.back + S.mid + S.front + S.light) / 1024 };
}
const VF = ["BARN", "KEYF", "GAP", "DOGS", "LOCK", "DOORN", "CROSS", "CROSSN", "PATHOUT", "PATHIN", "HILL", "DEAD"], VB = ["INSHUT", "NECK", "STRAW", "PALMS", "LAMPL", "MOONF", "SLIT", "PEEK"];
const T = (v, m, o = {}, t = 1) => ({ v, m, o, t, name: `${v} ${m ?? ""} ${JSON.stringify(o)}` });
const JOBS = {
  key: ["farm-barn.jpg", 2, [{ img: "key-barn-v2.jpg" }, T("BARN")]],
  farm: ["farm-views.jpg", 6, VF.map((v) => T(v, null, { ovals: false }))],
  barn: ["barn-views.jpg", 4, VB.map((v) => T(v, null, v === "MOONF" ? { moon: 1 } : {}))],
  motion: ["farm-motion.jpg", 6, [0, 0.3, 0.6, 0.85, 1].map((shut, i) => T("GAP", null, { shut, lit: 1, ovals: false }, i * 0.1)).concat([T("GAP", null, { shut: 1, dust: 0.3, lit: 1, ovals: false })], [1, 0.6, 0.25, 0].map((gap) => T("INSHUT", null, { gap })), [0, 0.5, 1].map((moon) => T("MOONF", null, { moon })), [T("PEEK", null, { behindBars: null, ovals: false }), T("CROSSN", null, { breath: 0 }), T("CROSSN", "cold", { breath: 1 }), T("SLIT")]).slice(0, 18)],
};
const run = process.argv[1]?.endsWith("legend-lb-farm-proof.mjs");
if (run) {
  const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(k); return i < 0 ? d : A.splice(i, 2)[1]; }, out = opt("--out", SHEETS), W0 = +opt("--w", 0), cmd = A[0];
  const [file, cols, tiles] = cmd === "one" ? [`${A[A.length - 1].startsWith("=") ? A.pop().slice(1) : "one"}.jpg`, Math.min(4, A.length - 1), A.slice(1).map((s) => { const m = s.match(/^([A-Z]+)(?::([a-z]*))?(?::(\{.*\}|))?(?::([\d.]+))?$/); return T(m[1], m[2] || null, m[3] ? JSON.parse(m[3]) : {}, m[4] ? +m[4] : 1); })] : JOBS[cmd];
  mkdirSync(out, { recursive: true }); const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), w = W0 || Math.floor(1200 / cols), h = Math.round(w * 16 / 9), pg = await br.newPage({ viewport: { width: w * cols, height: h * Math.ceil(tiles.length / cols) } }); let html = "";
  for (const q of tiles) { if (q.img) { html += `<img src="data:image/jpeg;base64,${readFileSync(REF + q.img).toString("base64")}" width="${w}" height="${h}">`; continue; } const f = frame(q.v, q.m, q.t, q.o); q.kb = f.kb; html += `<img class="t" src="data:image/svg+xml;base64,${Buffer.from(f.svg).toString("base64")}" width="${w}" height="${h}">`; }
  await pg.setContent(`<style>body{margin:0;font-size:0;background:#000}img{vertical-align:top}</style>${html}`); await pg.waitForFunction(() => [...document.images].every((i) => i.complete));
  const lum = await pg.evaluate(() => [...document.querySelectorAll("img.t")].map((i) => { const c = document.createElement("canvas"); c.width = 54; c.height = 96; const x = c.getContext("2d"); x.drawImage(i, 0, 0, 54, 96); const d = x.getImageData(0, 0, 54, 96).data; let s = 0; for (let k = 0; k < d.length; k += 4) s += 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]; return s / (d.length / 4) / 2.55; }));
  await pg.screenshot({ path: `${out}/${file}`, type: "jpeg", quality: 86 }); await br.close(); let i = 0; for (const q of tiles) if (!q.img) console.log(q.name.padEnd(44), q.kb.toFixed(0).padStart(4) + " KB", lum[i++].toFixed(1) + " %"); console.log(`${out}/${file}`, existsSync(`${out}/${file}`));
}

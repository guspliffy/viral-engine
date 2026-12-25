// Lock it twice (Lobizón redo): PROOF of the outside of the barn, the box lock and the dogs (O). No people: grey ovals at L2's head numbers.
//   node tools/svg2d/lib/legend-l2-out-proof.mjs lock | out1 | out2 | dogs | swing (12 states) | run (12 fps) | "one" VIEW:'{"a":90}':t ...   [--out dir] [--w tile px] [--name file]
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import * as LB from "./legend-lb-look.mjs";
import * as L2 from "./legend-l2-plan.mjs";
import * as K from "./legend-lb-farm2.mjs";
import * as PR from "./legend-lb-props.mjs";
import { boxLock } from "./legend-l2-lock.mjs";
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf(k); return i < 0 ? d : A.splice(i, 2)[1]; }, OUT = opt("--out", "/mnt/project-files/videos/folklore-legend/lobizon-redo/sheets"), W0 = +opt("--w", 0), NAME = opt("--name", ""), cmd = A[0];
const OV = await import("./legend-l2-out.mjs").catch((e) => { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; return null; }), DG = await import("./legend-l2-dogs.mjs").catch((e) => { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; return null; });
const svg = (b, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${LB.defs()}${b}</svg>`;
export function ovals(view) { return Object.entries(L2.VIEWS[view].heads).filter(([n]) => !n.startsWith("wolf")).sort((a, b) => a[1].k - b[1].k).map(([, h]) => `<g opacity=".8" fill="#8a8894" stroke="${LB.E.ink}" stroke-width="5"><path d="M${h.x - h.k * 0.5},${h.y + h.k * 0.45}h${h.k}l${h.k * 0.3},${h.k * 2}h${-h.k * 1.6}z"/><ellipse cx="${h.x}" cy="${h.y}" rx="${h.k * 0.41}" ry="${h.k * 0.5}"/></g>`).join(""); }
let tiles = [], cols = 4, file = `${NAME || cmd}.jpg`, tw = 270, th = 480;
if (cmd === "lock") {
  LB.resetIds(); LB.mood("night"); const st = [[[0, 0], null, "open"], [[1, 0], 1, "one"], [[1, 1], 2, "two"], [[0.45, 1], 1.3, "sliding"]];
  const one = (x, y, w, side, [bolts, key]) => { const h = w * 1.3, post = x + side * 0.72 * w, e = x + side * 0.53 * w; return K.fill(K.poly([[Math.min(e, post), y - h * 0.75], [Math.max(e, post), y - h * 0.75], [Math.max(e, post), y + h * 0.75], [Math.min(e, post), y + h * 0.75]]), LB.M.gap) + ((q) => q.back + q.front)(boxLock({ x, y, w, h, side, bolts, post, key, jolt: 0, lamp: side < 0 ? 0.9 : 0 })); };
  let s = K.planks((x, v) => [x, v * 1500], [0, 150, 310, 470, 640, 800, 960, 1130, 1300, 1450, 1600, 1760, 1920, 2080, 2240, 2400], { seed: 3, w: 6 });
  st.forEach((q, i) => { s += one(270 + i * 600, 370, 400, i % 2 ? -1 : 1, q) + one(150 + i * 600, 930, 180, 1, q) + one(440 + i * 600, 930, 130, -1, q); });
  st.forEach((q, i) => { LB.resetIds; s += one(260 + i * 600, 1300, 230, i % 2 ? 1 : -1, q); });
  tiles = [{ s: svg(s, 2400, 1600), kb: 0 }]; cols = 1; tw = 1200; th = 800;
}
const T = (v, o = {}, t = 1, ov = true) => { LB.resetIds(); LB.mood("night"); const S = OV.out(v, t, o), kb = Buffer.byteLength(S.back + S.mid + S.front + S.light) / 1024, people = ov === true ? ovals(v) : ""; let dg = ""; if (DG && ov) { if (v === "VIGIL") dg = DG.dogs2(t, { mode: "sit", at: L2.VIEWS.VIGIL.dogs }).svg; if (v === "DOGS") dg = DG.dogs2(t, { mode: o.u != null ? "run" : "stare", u: o.u ?? 0 }).svg; if (v === "KEYCH") dg = DG.dogsFar(t, S.at("dogs")).svg; }
  const L = L2.VIEWS[v].lantern, la = L && ov ? PR.lantern({ ...L, burn: 1, pool: 0 }) : null, mid = ["GAPB", "BEND", "ARM"].includes(v) ? S.mid + people : people + S.mid;
  return { name: `${v} ${JSON.stringify(o)} t${t}`, kb, lum: true, s: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${LB.defs()}${S.back}${dg}${la ? la.back : ""}${mid}${la ? la.front : ""}${S.front}${S.light}${LB.grade()}${LB.vignette()}${LB.grain(3)}</svg>` }; };
if (cmd === "out1") tiles = [T("BARN"), T("KEYF"), T("SWING"), T("LOCKB", { bolts: [1, 0], key: 1 }), T("MAMAKEY", { lamp: 1 }), T("MAMAC", { bump: 1, dust: 0.3 }), T("BRUNOC"), T("VIGIL")];
if (cmd === "out2") tiles = [T("GAPB"), T("BEND"), T("ARM"), T("KEYCH"), T("DOGS", { pass: 0.5 }), T("YARD", { split: 0.62 }), T("KEYMISS", { key: 0 }), T("LANT")];
if (cmd === "swing") { tiles = [160, 150, 138, 124, 108, 100, 96, 92, 84, 68, 44, 0].map((a, i) => T("SWING", { a, dust: a ? 0 : 0.2 }, i / 12)); cols = 6; tw = 200; th = 355; }
if (cmd === "one") { tiles = A.slice(1).map((q) => { const m = q.match(/^([A-Z]+)(?::(\{.*\}|))?(?::([\d.]+))?$/); return T(m[1], m[2] ? JSON.parse(m[2]) : {}, m[3] ? +m[3] : 1, !process.env.BARE); }); cols = Math.min(4, tiles.length); }
if (cmd === "dogs") tw = 300, th = 533, tiles = [T("VIGIL", {}, 1, "dogs"), T("DOGS", {}, 1, "dogs"), T("DOGS", { u: 0.42 }, 1, "dogs"), T("KEYCH", {}, 1, "dogs")];
if (cmd === "run") { tiles = Array.from({ length: 12 }, (_, i) => T("DOGS", { u: i / 11 }, i / 12)); cols = 6; tw = 200; th = 355; }
const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch();
if (W0) { th = Math.round(th * W0 / tw); tw = W0; }
const pg = await br.newPage({ viewport: { width: tw * Math.min(cols, tiles.length), height: th * Math.ceil(tiles.length / cols) } });
for (const q of tiles) if (/NaN|undefined/.test(q.s)) console.log("!! NaN / undefined in", q.name ?? cmd);
await pg.setContent(`<style>body{margin:0;font-size:0;background:#222}</style>` + tiles.map((q) => `<img src="data:image/svg+xml;base64,${Buffer.from(q.s).toString("base64")}" width="${tw}" height="${th}">`).join("")); await pg.waitForFunction(() => [...document.images].every((i) => i.complete)); await pg.waitForTimeout(200);
const lum = await pg.evaluate(() => [...document.images].map((i) => { const c = document.createElement("canvas"); c.width = 54; c.height = 96; const x = c.getContext("2d"); x.drawImage(i, 0, 0, 54, 96); const d = x.getImageData(0, 0, 54, 96).data; let s = 0; for (let k = 0; k < d.length; k += 4) s += 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]; return s / (d.length / 4) / 2.55; }));
tiles.forEach((q, i) => q.lum && console.log(q.name.padEnd(50), q.kb.toFixed(0).padStart(4) + " KB", lum[i].toFixed(1) + " %"));
mkdirSync(OUT, { recursive: true }); await pg.screenshot({ path: `${OUT}/${file}`, type: "jpeg", quality: 88 }); await br.close(); console.log(`${OUT}/${file}`);

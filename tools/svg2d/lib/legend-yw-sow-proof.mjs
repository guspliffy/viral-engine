// Proof sheets of the ghost sow (The empty seat, D1).
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-yw-sow-proof.mjs [key | states | all] [out dir = out/yw-sow]     -> sow-beside-key.jpg, sow-states.jpg
//   The wood and the girl here are stand-ins for size only (plain firs, one painted egg for her head at YP's place).
// ===================================================================
import { readFileSync } from "node:fs";
import * as YW from "./legend-yw-look.mjs";
import * as YP from "./legend-yw-plan.mjs";
import { gloson, sawFin, snowBurst, wave } from "./folklore/cast/gloson.mjs";
const ROOT = new URL("../../../", import.meta.url).pathname, CLIP = ROOT + "storyboards/series/legend/year-walk/", { snap } = await import(CLIP + "tools/snap.mjs"), [what = "all", out = ROOT + "out/yw-sow"] = process.argv.slice(2), { hash, n, mix } = YW;
const wood = (hz) => { const M = YW.M; let s = `<rect x="-120" y="-120" width="1320" height="2160" fill="${mix(M.sky, YW.INK, .35)}"/>`; for (let i = 0; i < 13; i++) { const x = -40 + i * 95 + 50 * hash(i), h = 620 + 620 * hash(i + 20), w = 90 + h * .13, b = hz + 40; let d = ""; for (let j = 0; j < 7; j++) { const y = b - h + j * h * .13, q = w * (.18 + j * .13); d += `M${n(x)} ${n(y - 60)}L${n(x + q)} ${n(y + h * .13)}L${n(x + q * .3)} ${n(y + h * .1)}L${n(x - q * .4)} ${n(y + h * .11)}L${n(x - q)} ${n(y + h * .14)}Z`; } s += `<path d="${d}M${n(x - 12)} ${n(b - 200)}h24v210h-24z" fill="${mix(M.firD, YW.INK, .55 + .25 * hash(i + 3))}"/>`; } return s + `<path d="M-120 ${hz}Q300 ${hz - 40} 620 ${hz + 10}T1200 ${hz - 10}V2040H-120Z" fill="${mix(M.snow, M.snowD, .35)}"/><path d="M-120 ${hz + 230}Q200 ${hz + 170} 560 ${hz + 240}T1200 ${hz + 220}V2040H-120Z" fill="${M.snow}"/><path d="M-120 ${hz + 420}Q300 ${hz + 380} 700 ${hz + 450}T1200 ${hz + 420}V2040H-120Z" fill="${mix(M.snow, M.snowL, .4)}"/>`; };
const girl = (v) => { const e = YP.VIEWS[v].people.elin, [x, y, k] = e, M = YW.M; return `<g stroke="${YW.INK}" stroke-width="5"><path d="M${x - k * .55} ${y + k * 3}V${y + k * .9}Q${x - k * .4} ${y + k * .5} ${x} ${y + k * .45}Q${x + k * .4} ${y + k * .5} ${x + k * .55} ${y + k * .9}V${y + k * 3}Z" fill="${M.coat}"/><ellipse cx="${x}" cy="${y}" rx="${k * .42}" ry="${k * .52}" fill="${M.scarf}"/></g>`; };
const frame = (v, st = {}, o = {}) => { YW.resetIds(); YW.mood("sow"); const [x, y, k] = o.at ?? YP.VIEWS[v].sow, G = gloson(v, { x, y, k, t: 1.2, ...st }), b = o.burst ? snowBurst({ x: 700, y: 1370, u: o.burst }) : { back: "", front: "" }, svg = G.light + b.back + G.back + (o.girl === false ? "" : girl(v)) + G.front + b.front; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${YW.defs()}${wood(o.hz ?? (v === "BURST" ? 1230 : v === "SNOUT" ? 1080 : 1250))}${svg}${YW.grade()}${YW.vignette()}${YW.grain(3)}</svg>`; };
const fin = (list) => { YW.resetIds(); YW.mood("sow"); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${wood(list.hz)}${list.map((o) => { const s = sawFin({ t: 1, ...o }); return s.svg + s.front; }).join("")}${YW.vignette()}${YW.grain(3)}</svg>`; };
const ref = (f) => `<image href="data:image/jpeg;base64,${readFileSync(CLIP + "design/ref/" + f).toString("base64")}" width="1080" height="1920"/>`;
if (what !== "states") await snap([{ svg: ref("gloson-v1.jpg"), label: "painted" }, { svg: frame("BURST", { open: .7 }), label: "BURST" }, { svg: ref("key-I2-v2.jpg"), label: "painted" }, { svg: frame("SNOUT", { open: .8, ear: 1 }), label: "SNOUT" }], out + "/sow-beside-key.jpg", { w: +(process.env.W ?? 330), cols: 2 });
if (what !== "key") {
  const L = [], add = (label, svg) => L.push({ label, svg });
  for (const [r, u] of [[0, 0], [.3, .28], [.6, .5], [1, 0]]) add("rise " + r, frame("BURST", { rise: r, open: .3 + .4 * r }, { burst: u }));
  add("open 0 rest", frame("SNOUT", { open: 0 })); add("listen: ear 1 tilt -9", frame("SNOUT", { open: 0, ear: 1, tilt: -9, steam: 0 })); add("open .5", frame("SNOUT", { open: .5, ear: .5 })); add("open 1 roar", frame("SNOUT", { open: 1, ear: .2, shake: .6 }));
  for (const u of [.2, .45, .7, .91]) add("embers out " + u, frame("BURST", { open: .1, embers: wave(u, -1) }));
  const path = [{ x: 262, y: 1240, trail: .2, k: 170, dir: 97 }], c = [{ x: 935, y: 1080, k: 75, dir: 90, tip: 1 }, { x: 560, y: 1345, k: 75, dir: 180, tip: 1 }]; path.hz = 640; c.hz = 100; const p0 = [{ x: 262, y: 1240, trail: .2, k: 170, dir: 97, up: .35 }, { x: 800, y: 1500, k: 150, dir: 180, up: 0 }]; p0.hz = 640;
  add("saw PATH up .35 / 0", fin(p0)); add("saw PATH", fin(path)); add("saw CIRCLE", fin(c)); add("SIDE", frame("SIDE", { open: .05 }, { at: [110, 1060, 330], girl: false }));
  await snap(L, out + "/sow-states.jpg", { w: 290, cols: 8 });
}

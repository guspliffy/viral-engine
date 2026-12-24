// Proofs of the wood, the church outside and the kitchen: node legend-yw-wood-proof.mjs [quick <VIEW> [json] | sheets | check]
import { readFileSync } from "node:fs";
import * as YW from "./legend-yw-look.mjs";
import * as YP from "./legend-yw-plan.mjs";
import * as WO from "./legend-yw-wood.mjs";
const ROOT = new URL("../../../", import.meta.url).pathname, CLIP = `${ROOT}storyboards/series/legend/year-walk/`, SHEETS = "/mnt/project-files/videos/folklore-legend/year-walk/sheets/", OUT = `${ROOT}out/R2/`;
const { snap } = await import(`${CLIP}tools/snap.mjs`);
const HO = await import("./legend-yw-home.mjs").catch((e) => { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; return null; });
// grey stand-ins at the plan's places, so that size and light can be judged without the people
const doll = (v, who, legs = 4.6) => { const p = YP.VIEWS[v].people[who]; if (!p) return ""; const [x, y, k] = p; return `<g fill="${YW.mix(YW.M.coat, YW.M.scarf, who === "elin" ? 0.15 : 0.4)}" stroke="${YW.INK}" stroke-width="${Math.max(3.5, k * 0.022)}"><path d="M${x - k * 0.7} ${y + k * legs * 0.62}L${x - k * 0.42} ${y + k * 0.6}H${x + k * 0.42}L${x + k * 0.7} ${y + k * legs * 0.62}L${x + k * 0.3} ${y + k * legs}H${x - k * 0.3}Z"/><ellipse cx="${x}" cy="${y}" rx="${k * 0.42}" ry="${k * 0.5}"/></g>`; };
export function shot(set, view, o = {}, mood = set === "home" ? (o.day ? "morning" : "home") : "night", who = []) { YW.resetIds(); YW.mood(mood); const R = (set === "home" ? HO.home : WO.wood)(view, { t: 1, ...o }), pp = who.map((w) => doll(view, w)).join(""); return `<svg viewBox="0 0 1080 1920">${YW.defs()}${R.back}${pp}${R.mid ?? ""}${R.front}${R.light}${YW.grade()}${YW.vignette()}${YW.grain(3)}</svg>`; }
const key = (n) => `<image href="data:image/jpeg;base64,${readFileSync(`${CLIP}design/ref/${n}.jpg`).toString("base64")}" width="1080" height="1920"/>`;
const [cmd = "sheets", ...a] = process.argv.slice(2);
if (cmd === "quick") { const list = a[0].split(",").map((q) => { const [v, js] = q.split(":"), o = js ? Object.fromEntries(js.split("&").map((z) => { const [k, w] = z.split("="); return [k, isNaN(+w) ? w : +w]; })) : {}; if (v.startsWith("key")) return { svg: key(v), label: v }; const set = YP.VIEWS[v].set, { mood, who, ...r } = o; return { svg: shot(set, v, r, mood, who === "all" ? Object.keys(YP.VIEWS[v].people) : who ? [who] : []), label: q }; }); await snap(list, `${OUT}quick.jpg`, { w: +(a[1] ?? 360), cols: +(a[2] ?? 3) }); }

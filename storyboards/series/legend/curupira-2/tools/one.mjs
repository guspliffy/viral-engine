// node .../tools/one.mjs proof.mjs out.jpg w cols [name filter]     proof exports LIST -> [[label, () => svg, mood], ..]
import { snap } from "./snap.mjs"; import * as CU from "../../../../../tools/svg2d/lib/legend-cu-look.mjs"; import * as PP from "../../../../../tools/svg2d/lib/legend-cu-people.mjs"; import { resolve } from "node:path";
const [f, out, w, cols, only] = process.argv.slice(2), m = await import(resolve(f)), L = [];
for (const [label, fn, mood] of m.LIST) { if (only && !label.startsWith(only)) continue; CU.resetIds(); PP.resetIds(); CU.mood(mood ?? "room"); try { const s = fn(); L.push({ label, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${CU.defs()}<rect width="1080" height="1920" fill="${CU.M.wall}"/>${s}</svg>` }); } catch (e) { console.log(label, e.stack.split("\n").slice(0, 4).join(" | ")); } }
await snap(L, out, { w: +(w ?? 270), cols: +(cols ?? 4) });

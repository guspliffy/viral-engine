// node .../tools/one.mjs proof.mjs out.jpg w     proof exports draw() -> list of { label, svg } (1080 x 1920 each, or its own VB) ; cols = 4th argument
import { snap } from "./snap.mjs"; import * as I from "../../../../../tools/svg2d/lib/legend-eq-ink.mjs"; import { resolve } from "node:path";
const [f, out, w, cols] = process.argv.slice(2), m = await import(resolve(f)), L = [];
for (const [label, fn, mood] of m.LIST(I)) { I.resetIds(); I.mood(mood ?? "dawn"); const s = fn(); L.push({ label, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${I.defs()}<rect width="1080" height="1920" fill="${I.T("#7d94a4", 2)}"/>${s}</svg>` }); }
await snap(L, out, { w: +w, cols: +(cols ?? 4) });

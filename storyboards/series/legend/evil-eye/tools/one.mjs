// Proof of single people, big: node one.mjs out '[{"who":"elena","yaw":-20}]' mood
import * as EL from "../../../../../tools/svg2d/lib/legend-ee-look.mjs"; import { person, holds } from "../../../../../tools/svg2d/lib/legend-ee-people.mjs"; import { snap } from "./snap.mjs";
const [out, js, mood = "gold"] = process.argv.slice(2); await snap(JSON.parse(js).map((q) => { EL.resetIds(); EL.mood(mood); return { svg: `<rect width="1080" height="1920" fill="${EL.R.wO}"/>` + (q.baby ? holds : person)({ x: 540, y: 700, k: 420, t: 1, ...q }).svg + EL.defs() }; }), out, { w: 480, cols: 4 });

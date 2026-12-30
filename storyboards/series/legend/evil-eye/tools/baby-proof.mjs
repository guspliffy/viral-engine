import * as EL from "../../../../../tools/svg2d/lib/legend-ee-look.mjs"; import { baby } from "../../../../../tools/svg2d/lib/legend-ee-baby.mjs"; import { person, holds } from "../../../../../tools/svg2d/lib/legend-ee-people.mjs"; import { snap } from "./snap.mjs";
EL.resetIds(); EL.mood("gold"); let s = "";
const p = (q, x, y, f) => { s += `<g transform="translate(${x} ${y})">${f(q)}</g>`; }, E3 = { open: .9, veins: 1, lid: .9, look: [.4, .2] };
p({}, 0, 0, () => baby({ x: 300, y: 260, k: 220, t: 1, expr: "coo" }).svg); p({}, 0, 0, () => baby({ x: 950, y: 260, k: 220, t: 1, expr: "sick", lids: .6, eye3: E3, wrap: 1, yaw: 15 }).svg); p({}, 0, 0, () => baby({ x: 1300, y: 300, k: 200, t: 1, expr: "wail", roll: -70, ang: 10, yaw: 20 }).svg);
s += holds({ x: 400, y: 1050, k: 150, yaw: 18, headYaw: 20, pitch: 16, t: 1, expr: "warm", baby: { roll: 14, yaw: -16, expr: "sick", lids: .5, eye3: { ...E3, open: .6 } } }).svg;
s += holds({ x: 1150, y: 1050, k: 150, pose: "sit", side: -1, yaw: -16, headYaw: -18, pitch: 16, undone: .6, t: 1, expr: "weary", baby: { roll: -10, yaw: 12, expr: "coo" } }).svg;
await snap([{ svg: `<rect width="1700" height="2100" fill="${EL.R.wO}"/>` + s + EL.defs() }], process.argv[2], { w: 1200, crop: [0, 0, 1700, 2100] });

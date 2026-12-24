// Nobody touches her neck: contact sheets of props, rooms, outside.   node legend-gb-sets-proof.mjs sheets | check | props | <VIEW:mood:open=.5> | key-i2-v2.jpg ...  [--w 270] [--cols 4] [--out file.jpg] [--edge (magenta = a hole at the border)]
import * as GB from "./legend-gb-look.mjs";
import * as GR from "./legend-gb-props.mjs";
import * as RO from "./legend-gb-rooms.mjs";
import { snap } from "../../../storyboards/series/legend/greenbrier/tools/snap.mjs";
import { readFileSync, existsSync } from "node:fs";
const root = new URL("../../../", import.meta.url).pathname, SH = "/mnt/project-files/videos/folklore-legend/greenbrier/sheets/", OUT = root + "out/gb-sets/";
const OU = existsSync(new URL("./legend-gb-outside.mjs", import.meta.url)) ? await import("./legend-gb-outside.mjs") : { VIEW_NAMES: () => [], outside: null };
const get = (v, o) => (OU.VIEW_NAMES().includes(v) || v === "GRAVE" ? OU.outside(v, o) : RO.room(v, o)), join = (R) => R.back + R.mid + R.front + R.light;
let EDGE = false; const frame = (mood, fn) => { GB.resetIds(); GB.mood(...[mood].flat()); const s = fn(); return `<svg viewBox="0 0 1080 1920">${GB.defs()}${EDGE ? `<rect x="-200" y="-200" width="1500" height="2400" fill="#ff00ff"/>${s}` : s + GB.grade() + GB.vignette() + GB.grain(1)}</svg>`; };
const key = (n) => `<svg viewBox="0 0 1080 1920"><image href="data:image/jpeg;base64,${readFileSync(root + "storyboards/series/legend/greenbrier/design/ref/" + n).toString("base64")}" width="1080" height="1920" preserveAspectRatio="none"/></svg>`;
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf(n); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return v; };
EDGE = a.includes("--edge") && !!a.splice(a.indexOf("--edge"), 1); const w = +opt("--w", 270), cols = +opt("--cols", 4), out = opt("--out", OUT + "look.jpg"), crop = opt("--crop", null), list = [];
for (const q of a) { if (q.startsWith("key")) { list.push({ svg: key(q), label: q }); continue; } const [v, m = "night", ...r] = q.split(":"), o = Object.fromEntries(r.map((z) => { const [k, x] = z.split("="); return [k, isNaN(+x) ? x : +x]; })); let kb = 0; const svg = frame(m, () => { const z = join(get(v, { t: 1.3, ...o })); kb = Math.round(z.length / 1024); return z; }); list.push({ svg, label: `${q} set ${kb}` }); }
await snap(list, out, { w, cols, ...(crop ? { crop: crop.split(",").map(Number) } : {}) }); console.log(out, list.map((l) => l.label).join(" | "));

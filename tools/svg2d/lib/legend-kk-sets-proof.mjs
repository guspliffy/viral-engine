// Proof sheets of the sets of "Say black". node tools/svg2d/lib/legend-kk-sets-proof.mjs room|lane|storm-home|check [VIEW,VIEW] [out.jpg] [w]
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as KK from "./legend-kk-look.mjs";
const HERE = dirname(fileURLToPath(import.meta.url)), CLIP = resolve(HERE, "../../../storyboards/series/legend/karakoncolos"), OUT = "/mnt/project-files/videos/folklore-legend/karakoncolos/sheets/", { snap } = await import(resolve(CLIP, "tools/snap.mjs"));
const key = (f) => ({ label: f, svg: `<image href="data:image/jpeg;base64,${readFileSync(resolve(CLIP, "design/ref", f)).toString("base64")}" width="1080" height="1920"/>` });
export const frame = (mood, f, seed = 3) => { KK.resetIds(); KK.mood(...[].concat(mood)); const R = f(); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${KK.defs()}${R.back}${R.mid ?? ""}${R.front ?? ""}${R.light ?? ""}${KK.grade()}${KK.vignette()}${KK.grain(seed)}</svg>`; };
const JOBS = {
  async lane(v) { const { lane } = await import("./legend-kk-lane.mjs"), L = [["FRONT", { t: 1 }], ["FACES", { t: 1 }], ["EYES", { t: 1 }], ["POINT", { t: 1 }], ["LANE6", { t: 1 }], ["LANE6", { t: 1.4, dark: 0.55 }], ["LANE6", { t: 2, dark: 1 }], ["RUN", { t: 1, snowfall: 0.6, wind: 0.4 }], ["CORNER", { t: 1, snowfall: 0.6, wind: 0.3 }]]; return [key("key-i1-v2.jpg"), ...L.filter((q) => !v || v.includes(q[0])).map(([n, o]) => ({ label: n + (o.dark ? " dark " + o.dark : ""), svg: frame("snow", () => lane(n, o)) }))]; },
  async room(v) { const { room } = await import("./legend-kk-room.mjs"), L = [["FIRE", { t: 1 }], ["DAY", { t: 1, dayIn: 1, chestOpen: 1 }, "day"], ["GAP", { t: 1 }], ["FIRESIDE", { t: 1 }], ["WALL", { t: 1 }], ["NEAR", { t: 1 }], ["RISE", { t: 1 }], ["WINDOW", { t: 1, swing: 10 }]]; return [key("key-i6-v2.jpg"), ...L.filter((q) => !v || v.includes(q[0])).map(([n, o, m]) => ({ label: n, svg: frame(m ?? "fire", () => room(n, o)) }))]; },
};
if (process.argv[1] === fileURLToPath(import.meta.url)) { const [job, v, out, w] = process.argv.slice(2), L = await JOBS[job](v && v !== "all" ? v.split(",") : null); await snap(L, out ?? OUT + job + ".jpg", { w: +(w ?? 270), cols: Math.min(L.length, 5) }); console.log(L.map((q) => q.label + " " + Math.round(q.svg.length / 1024)).join(" | ")); }

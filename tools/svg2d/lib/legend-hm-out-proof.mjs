// Hide your teeth: proof sheets of everything outside (R2). node tools/svg2d/lib/legend-hm-out-proof.mjs [road-1 road-2 day-1 day-2] -> /mnt/project-files/videos/folklore-legend/headless-mule/sheets/
// Black box = the place where she stands (8.5 k high, 5 k wide), outline = the head of whoever is in the shot.
import * as HM from "./legend-hm-look.mjs";
import * as HP from "./legend-hm-plan.mjs";
import * as RD from "./legend-hm-road.mjs";
import * as DY from "./legend-hm-day.mjs";
import { snap } from "../../../storyboards/series/legend/headless-mule/tools/snap.mjs";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url)), REF = resolve(HERE, "../../../storyboards/series/legend/headless-mule/design/ref"), OUT = process.env.OUT ?? "/mnt/project-files/videos/folklore-legend/headless-mule/sheets";
const key = (f) => ({ svg: `<image width="1080" height="1920" href="data:image/jpeg;base64,${readFileSync(`${REF}/${f}`).toString("base64")}"/>`, label: `KEY ${f.replace(".jpg", "")}` });
const her = (m) => (m ? `<rect x="${m[0] - 2.5 * m[2]}" y="${m[1] - 8.5 * m[2]}" width="${5 * m[2]}" height="${8.5 * m[2]}" fill="#07060c"/>` : ""), heads = (v) => Object.values(HP.VIEWS[v].people).map(([x, y, k]) => `<ellipse cx="${x}" cy="${y}" rx="${k * 0.38}" ry="${k * 0.5}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="18 16" opacity=".55"/>`).join("");
const one = (mod, v, m, o = {}, x = {}) => { HM.resetIds(); HM.mood(...[m].flat()); const r = mod(v, { t: 1, ...o }), s = r.back + r.ground + her(x.mule) + (x.heads === false ? "" : heads(v)) + r.front + r.light; if (/NaN|undefined|Infinity/.test(s)) throw new Error(`${v}: bad number`); return { svg: HM.defs() + s + HM.grade() + HM.vignette(), label: `${v} ${x.l ?? ""}` }; };
const R = (...a) => one(RD.road, ...a), D = (...a) => one(DY.day, ...a), F = (x, y, a = 1, r) => ({ at: [x, y], a, ...(r ? { r } : {}) }), V = HP.VIEWS;
const SHEETS = {
  "road-1": [234, 5, () => [key("key-i2-v1.jpg"), R("LOW", "fire", { fire: F(520, 1440), bars: 1 }, { heads: false }), key("mule-big-v3.jpg"), key("key-i9-v1.jpg"), R("KNEEL", "night", { fire: F(500, 830) }, { heads: false })]],
  "road-2": [194, 6, () => [R("COIN", "fire", { fire: F(540, 1200), bars: 0.8 }), R("EYES", "fire", { fire: F(620, 1520) }), R("FIST", "fire", { fire: F(700, 900) }), R("LIPS", "fire", { fire: F(560, 1420) }), R("CHEEK", "fire", { fire: F(620, 1500), window: 1 }), R("LONG", "night", { fire: F(620, 775) }, { mule: V.LONG.mule }),
    R("FRONT", "night", {}, { l: "A" }), R("FRONT", "night", { b: 1, fire: F(560, 745) }, { l: "B", heads: false, mule: [560, 745, 16] }), R("PASS", ["night", "fire", 0.5], { fire: F(700, 1000), gust: [480, 1], dust: 0.8 }, { mule: [430, 1700, 120] }), R("SMILE", "night", { fire: F(700, 790) }, { mule: [735, 790, 30] }), R("SHOULDER", "night", { fire: F(690, 800) }, { mule: V.SHOULDER.muleFar }), R("GRIPA", "fire", { fire: F(820, 1100) }),
    R("GRIPB", "fire", { fire: F(560, 1590), bars: 0.5 }, { mule: V.GRIPB.mule }), R("GRIPC", "fire", { fire: F(620, 1000) }), R("DAWN", "dawn"), R("OPENA", "night", { fire: F(610, 850, 0.6) }), R("OPENB", "night", { fire: F(820, 240, 0.5) }), R("LOW", "night", { fire: F(520, 1440, 0.25) }, { l: "breath in", heads: false, mule: V.LOW.mule })]],
  "day-1": [234, 5, () => [key("key-i4-v2.jpg"), D("WALL", "sunset", { melt: 0, sun: 1 }, { l: "melt 0", heads: false }), D("WALL", "sunset", { melt: 1, sun: 0.85 }, { l: "melt 1", heads: false }), key("key-i5-v1.jpg"), D("VILLAGE", "night", { lamps: 0, foot: 0, dog: 1 })]],
  "day-2": [194, 6, () => [D("WELL", "morning"), D("WELLNEAR", "morning"), D("WELLNEAR", "morning", { slip: 0.6 }, { l: "slip .6" }), D("FACE10", "morning"), D("WALL", "sunset", { melt: 0.5, sun: 0.8 }, { l: "melt .5", heads: false }), D("NEAR", "sunset"), D("HUSH", "sunset"), D("CANE", "sunset", { sun: 1, part: [640, 0.4] }, { l: "part .4" }), D("CANE", ["sunset", "night", 0.6], { sun: 0, burst: 1 }, { l: "burst", heads: false }), D("CANE", ["sunset", "night", 0.8], { sun: 0, burst: 1, fall: 0.35 }, { l: "fall .35", heads: false }), D("VILLAGE", "night", { lamps: 1, foot: 1, dog: 0 }, { l: "last lamp" }), D("FENCE", "gold")]],
};
for (const n of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SHEETS)) { const [w, cols, f] = SHEETS[n]; await snap(f(), `${OUT}/${n}.jpg`, { w, cols }); console.log(`${OUT}/${n}.jpg`); }

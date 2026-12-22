// Proof sheets of the lantern lane (R2, 22 Dec 2026).
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-re-lane-proof.mjs grey|views|I1|doors|one <VIEW> [json o] [t]      -> out/re-lane/*.svg|png + sheets/lane-*.jpg (network folder)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import * as RE from "./legend-re-look.mjs";
import * as RP from "./legend-re-plan.mjs";
import * as RL from "./legend-re-lane.mjs";
const ROOT = new URL("../../../", import.meta.url).pathname, OUT = ROOT + "out/re-lane/", SHEETS = "/mnt/project-files/videos/folklore-legend/red-envelope/sheets/";
const SHOT = "/tmp/claude-0/-home-user/41bd9d87-e648-50ff-a801-6b5724eeebc1/scratchpad/shot.cjs", KEY = ROOT + "storyboards/series/legend/red-envelope/design/ref/key-I1b.jpg";
fs.mkdirSync(OUT, { recursive: true });
const ovals = (view, fillA = 0) => Object.entries(RP.VIEWS[view].people).map(([w, [x, y, k]]) => `<ellipse cx="${x}" cy="${y}" rx="${k * 0.4}" ry="${k * 0.5}" fill="#fff" fill-opacity="${fillA}" stroke="#ffffff" stroke-width="6" stroke-dasharray="18 12"/><text x="${x}" y="${y + 12}" font-size="40" text-anchor="middle" fill="#fff">${w} ${k}</text>`).join("");
const svg = (body, w = 1080, h = 1920, vb = "0 0 1080 1920", x = 0, y = 0) => `<svg xmlns="http://www.w3.org/2000/svg" x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}">${body}</svg>`;
const grey = (view) => `<rect width="1080" height="1920" fill="#3a3f55"/>` + RL.boxes(view).map(([, t, q]) => { const v = Math.round(t * 235); return `<path d="M${q.map((p) => p.map((a) => a.toFixed(1)).join(",")).join("L")}Z" fill="rgb(${v},${v},${v})" stroke="#111" stroke-width="3"/>`; }).join("");
const MOOD = { STREET: "lane", CRACK: "lane", DOORS: "door", SHRINE: "door", BOWL: "door", LANETWO: "door", WALKOFF: "lane" };
export function full(view, t = 1, o = {}, over = "") {
  RE.resetIds(); RE.mood(o.mood ?? MOOD[view]); const L = RL.lane(view, t, o);
  return { L, body: RE.defs() + L.back + over + L.front + L.light + RE.grade() + RE.vignette() + RE.grain(7) };
}
const shoot = (name, s, w, h) => { fs.writeFileSync(OUT + name + ".svg", s); execFileSync("node", [SHOT, OUT + name + ".svg", OUT + name + ".png", String(w), String(h)], { env: { ...process.env, NODE_PATH: process.env.NODE_PATH || execFileSync("npm", ["root", "-g"]).toString().trim() } }); return OUT + name + ".png"; };
const jpg = (png, name) => { execFileSync("convert", [png, "-resize", "1200x1200>", "-quality", "88", OUT + name + ".jpg"]); fs.copyFileSync(OUT + name + ".jpg", SHEETS + name + ".jpg"); };
const keyImg = (w, h, x, y) => `<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/jpeg;base64,${fs.readFileSync(KEY).toString("base64")}"/>`;
const label = (x, y, s) => `<text x="${x}" y="${y}" font-size="17" fill="#fff" font-family="sans-serif">${s}</text>`;
// cells = [label, body (1080 x 1920)], one page with separate svgs would share ids: every cell is shot alone, then tiled
function tile(name, cells, cols, cw) {
  const ch = Math.round(cw * 16 / 9), pngs = cells.map(([lb, b, raw], i) => raw ? shoot(`${name}-${i}`, raw, cw, ch) : shoot(`${name}-${i}`, svg(b, cw, ch), cw, ch));
  execFileSync("montage", [...cells.flatMap(([lb], i) => ["-label", lb, pngs[i]]), "-tile", `${cols}x`, "-geometry", "+4+4", "-background", "#222", "-fill", "#fff", OUT + name + ".png"]); jpg(OUT + name + ".png", name);
}
const keyCell = (w) => ["key-I1b", "", svg(`<rect width="1080" height="1920" fill="#222"/>` + keyImg(676 * RP.KS, 1200 * RP.KS, 75.6, 268.8), w, Math.round(w * 16 / 9))];
const mode = process.argv[2];
if (mode === "grey") tile("lane-grey", [keyCell(290), ...RL.VIEW_NAMES.map((v) => [v, grey(v) + ovals(v)])], 4, 290);
if (mode === "one") { const v = process.argv[3], F = full(v, +(process.argv[5] ?? 1), JSON.parse(process.argv[4] ?? "{}")); const s = svg(F.body + (process.argv[6] ? ovals(v) : ""), 675, 1200); console.log(v, "back", (F.L.back.length / 1024).toFixed(0), "front", (F.L.front.length / 1024).toFixed(0), "light", (F.L.light.length / 1024).toFixed(0), "KB"); shoot("one-" + v, s, 675, 1200); }
const FIG = [[0, 490], [15, 385], [130, 165], [190, 130], [195, 80], [230, 48], [290, 40], [345, 55], [372, 110], [450, 160], [472, 240], [462, 375], [520, 378], [580, 405], [625, 450], [645, 530], [640, 600], [615, 655], [605, 700], [620, 720], [640, 900], [660, 960], [650, 1060], [625, 1130], [580, 1150], [590, 1200], [-2, 1200]];
const pasted = () => `<clipPath id="figk"><path d="M${FIG.map(([x, y]) => RP.key(x, y).join(",")).join("L")}Z"/></clipPath><g clip-path="url(#figk)">${keyImg(676 * RP.KS, 1200 * RP.KS, 75.6, 268.8)}</g>`;      // the key's own people, only to judge the set behind them
const cell = (lb, v, t, o, ov = "") => { const F = full(v, t, o, ov); const kb = ((F.L.back.length + F.L.front.length + F.L.light.length) / 1024).toFixed(0); console.log(lb, kb, "KB"); return [`${lb}`, F.body]; };
const lum = (png, crop) => +execFileSync("convert", [png, ...(crop ? ["-crop", crop, "+repage"] : []), "-colorspace", "Gray", "-format", "%[fx:mean*100]", "info:"]).toString();
if (mode === "views") { tile("lane-views", [...RL.VIEW_NAMES.map((v) => cell(v, v, 1.9, {}, ovals(v))), cell("BOWL, mood fire, fire 1", "BOWL", 2.6, { fire: 1, mood: "fire" }, ovals("BOWL"))], 4, 290); RL.VIEW_NAMES.forEach((v, i) => console.log(v, "luminance", lum(`${OUT}lane-views-${i}.png`).toFixed(1))); }
if (mode === "I1") { tile("lane-I1", [keyCell(380), cell("STREET", "STREET", 1, {}, ovals("STREET")), cell("STREET + the key's people (check only)", "STREET", 1, {}, pasted())], 3, 380); for (const i of [1, 2]) console.log(i, "luminance", lum(`${OUT}lane-I1-${i}.png`).toFixed(1)); console.log("key", lum(KEY).toFixed(1)); }
if (mode === "doors") tile("lane-doors", [...[0, .3, .7, 1].map((d) => cell(`DOORS doors ${d}`, "DOORS", 1 + d, { doors: d })), ...[0, 1.15, 2.3, 3.45].map((t) => cell(`CRACK t ${t}`, "CRACK", t, {})), cell("SHRINE fire 0", "SHRINE", 2, { fire: 0 }), cell("SHRINE fire 1", "SHRINE", 2, { fire: 1 }), cell("BOWL fire 1, mood fire", "BOWL", 2, { fire: 1, mood: "fire" }), cell("CRACK crack .35", "CRACK", 2, { crack: .35 })], 4, 290);

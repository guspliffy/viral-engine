// Malloy room / stair / props: design sheets (builder 3, 4 Dec 2026). The page draws ONE still (1080 x 1920):
//   t = index * 100 + local seconds   (tools/svg2d/render.mjs names the PNG <out>-<t>.png)
//   node tools/svg2d/scenes/malloy-room-sheet.mjs --build   -> <OUT>/malloy-room-sheet.png (stair + room cameras), malloy-props-p1..p5.png,
//        malloy-E4-compare.jpg (E4 beside Sol 5), malloy-hand-strip.jpg (S60-S62 at 12 fps), measures.json; all with the oldcel finish.
import * as R from "../lib/crime-malloy-room.mjs";
import { DEPTH_DEFS, setInk } from "../lib/oldcel.mjs";
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
export const FPS = 30, DUR = 3, W = 1080, H = 1920;
const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs><rect width="${W}" height="${H}" fill="#120d0b"/>${b}</svg>`;
const THROUGH = (name) => (t) => { const c = R.CAMS[name], K = R.mapCam(R.mkCam(c.C, c.T, c.f3)), q = R.doorwayQuad(K); const id = "dw"; return (q ? `<clipPath id="${id}"><path d="M${q.map((p) => p.join(",")).join("L")}Z"/></clipPath><g clip-path="url(#${id})">` : "<g>") + R.stair(K, t) + "</g>"; };
export const SHOTS = [
  { id: "B0", name: "B0 up the flight (S55)", night: 1, ts: [0.5], f: (t) => R.stair(R.cam3("B0"), t) },
  { id: "B0f", name: "B0 flicker 70 % (S55)", night: 1, ts: [0.5], f: (t) => R.stair(R.cam3("B0"), t, { carry: 0.5 }) },
  { id: "A9", name: "A9 through the doorway (S16)", night: 1, ts: [0.5], f: THROUGH("A9") },
  { id: "A2L", name: "A2 swung left (S51)", night: 1, ts: [0.5], f: THROUGH("A2L") },
  ...["E0", "E1", "E2", "E3", "E4", "E5"].map((c) => ({ id: c, name: c + " Murphy's room", night: 1, ts: [0.5], f: (t) => c === "E4" ? R.e4Flat(t, { hand: { thumb: 0, glass: [0, 0], tilt: 12 } }) : c === "E5" ? R.e4Flat(t, { hand: { thumb: 12 }, e5: R.e5Pose(1.2) }) : R.room(R.cam3(c), t, { strip: c === "E3" ? 0.6 : 1, lever: c === "E2" ? 45 : 0, hand: { thumb: 0, glass: [0, 0], tilt: 25 } }) })),
  ...[0, 1, 2, 3, 4].map((p) => ({ id: "props" + (p + 1), name: "props page " + (p + 1), ts: [0.5], f: (t) => propsPage(p, t), props: 1 })),
];
const NAMES = Object.keys(R.PROP_INFO);
const CELL = { w: 540, h: 480 };
export const propsPage = (pg, t) => {
  R.resetIds(); let s = "";
  NAMES.slice(pg * 8, pg * 8 + 8).forEach((nm, i) => {
    const inf = R.PROP_INFO[nm], cx = (i % 2) * CELL.w + CELL.w / 2, cy = Math.floor(i / 2) * CELL.h, k = Math.min(inf.hero / Math.max(inf.w, inf.h), 0.92 * CELL.w / inf.w, 0.8 * CELL.h / inf.h), by = inf.anchor === "top" ? cy + 70 : inf.anchor === "wall" ? cy + CELL.h / 2 : cy + CELL.h - 70;
    s += `<rect x="${(i % 2) * CELL.w}" y="${cy}" width="${CELL.w}" height="${CELL.h}" fill="${(i + Math.floor(i / 2)) % 2 ? "#3a2f29" : "#443730"}"/>`;
    if (inf.anchor === "base") s += `<ellipse cx="${cx}" cy="${by + 4}" rx="${inf.w * k * 0.5}" ry="${Math.max(6, inf.w * k * 0.08)}" fill="#150f0c" opacity="0.6"/>`;
    setInk(1 / k); s += `<g transform="translate(${cx} ${by}) scale(${k})">${R[nm]({ t })}</g>`; setInk(1);   // ink 4 px ON SCREEN at the hero size
  });
  return s;
};
export const draw = (t) => { R.resetIds(); const i = Math.floor(t / 100 + 1e-6), lt = t - i * 100; if (i >= 100) return wrap(R.handStrip(t - 10000)); const sh = SHOTS[Math.min(i, SHOTS.length - 1)]; return wrap(sh.f(lt)); };
export const probe = () => ({});
// ================================================================ driver
const HERE = fileURLToPath(import.meta.url), REPO = resolve(dirname(HERE), "../../.."), WORK = process.env.MALLOY_WORK || "/tmp/malloy-room-work", OUT = process.env.MALLOY_OUT || resolve(REPO, "out/malloy/design");
const FIN = /export const FINISH = (\[[\s\S]*?\]\.join\(";"\));/.exec(readFileSync(resolve(dirname(HERE), "../oldcel-finish.mjs"), "utf8"))[1], FINISH = new Function("return " + FIN)();
const run = (c, a) => { const r = spawnSync(c, a, { stdio: ["ignore", "ignore", "inherit"], cwd: REPO }); if (r.status) { console.log("FAILED", c, a.slice(0, 4).join(" ")); process.exit(1); } };
const raw = (t) => `${WORK}/raw/s-${t.toFixed(2)}.png`, fin = (t) => `${WORK}/fin/f-${t.toFixed(2)}.png`;
function renderTs(ts) {
  mkdirSync(`${WORK}/raw`, { recursive: true }); mkdirSync(`${WORK}/fin`, { recursive: true });
  const need = ts.filter((t) => !existsSync(fin(t)) || process.env.FORCE);
  for (let k = 0; k < need.length; k += 12) run("node", ["tools/svg2d/render.mjs", HERE, `${WORK}/raw/s.mp4`, "--stills", need.slice(k, k + 12).map((t) => t.toFixed(2)).join(","), "--dir", `${WORK}/raw`]);
  for (const t of need) run("ffmpeg", ["-v", "error", "-y", "-i", raw(t), "-filter_complex", FINISH, "-map", "[v]", "-frames:v", "1", fin(t)]);
}
const PY = String.raw`
import sys, json
from PIL import Image, ImageDraw, ImageFont
import numpy as np
cfg = json.load(open(sys.argv[1])); F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s)
def meas(p):
    a = np.asarray(Image.open(p).convert("RGB")).astype(np.float32) / 255; y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    return round(float(y.mean() * 100), 1), round(float((y < 0.08).mean() * 100), 1)
M = {}
for k, p in cfg["meas"].items(): M[k] = meas(p)
json.dump(M, open(cfg["out"] + "/measures.json", "w"), indent=1)
def sheet(items, cols, tw, th, path, title):
    rows = (len(items) + cols - 1) // cols; im = Image.new("RGB", (cols * (tw + 12) + 12, rows * (th + 40) + 12 + 30), (236, 232, 224)); d = ImageDraw.Draw(im); d.text((12, 6), title, fill=(30, 30, 40), font=F(18))
    for i, (p, nm, key) in enumerate(items):
        x = 12 + (i % cols) * (tw + 12); y = 36 + (i // cols) * (th + 40); im.paste(Image.open(p).convert("RGB").resize((tw, th), Image.LANCZOS), (x, y))
        d.text((x, y + th + 3), nm[:60], fill=(20, 20, 30), font=F(14))
        if key in M: d.text((x, y + th + 20), "mean %.1f%%  near-black %.1f%%" % M[key], fill=(150, 30, 30) if (M[key][0] < 22 or M[key][0] > 40 or M[key][1] > 30) else (60, 60, 70), font=F(14))
    im.save(path)
sheet([tuple(i) for i in cfg["sets"]], 5, 288, 512, cfg["out"] + "/malloy-room-sheet.png", "Malloy stair B + room E at each camera (oldcel finish). Red = night rule missed (22-40 %, near-black <= 30 %)")
for pg, items in enumerate(cfg["props"]):
    sheet([tuple(i) for i in items], 1, 540, 960, cfg["out"] + "/malloy-props-p%d.png" % (pg + 1), "Malloy props, page %d: hero size (px long side at the hero shot), shrunk when larger than a cell. Labels: " % (pg + 1) + ", ".join(n for _, n, _ in items))
a = Image.open(cfg["e4"]).convert("RGB"); b = Image.open(cfg["sol"]).convert("RGB"); b = b.resize((int(b.width * 1920 / b.height), 1920), Image.LANCZOS)
c = Image.new("RGB", (a.width + b.width + 30, 1920 + 60), (236, 232, 224)); c.paste(a, (10, 50)); c.paste(b, (a.width + 20, 50)); d = ImageDraw.Draw(c); d.text((10, 14), "LEFT: my E4 (finished, frame 20)   RIGHT: malloy-5-gas.png (Sol)   mean mine %.1f%% / Sol %.1f%%" % (M["E4"][0], meas(cfg["sol"])[0]), fill=(30, 30, 40), font=F(22)); c = c.resize((c.width // 2, c.height // 2), Image.LANCZOS); c.save(cfg["out"] + "/malloy-E4-compare.jpg", quality=88)
fr = cfg["strip"]; tw, th = 180, 320; cols = 12; rows = (len(fr) + cols - 1) // cols; im = Image.new("RGB", (cols * (tw + 4) + 4, rows * (th + 18) + 4), (20, 18, 16)); d = ImageDraw.Draw(im)
for i, (p, lab) in enumerate(fr):
    x = 4 + (i % cols) * (tw + 4); y = 4 + (i // cols) * (th + 18); im.paste(Image.open(p).convert("RGB").resize((tw, th), Image.LANCZOS), (x, y)); d.text((x + 2, y + th + 1), lab, fill=(230, 230, 230), font=F(12))
im.save(cfg["out"] + "/malloy-hand-strip.jpg", quality=85)
`;
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url && process.argv.includes("--build")) {
  mkdirSync(OUT, { recursive: true });
  const stripT = []; for (let f = 0; f < Math.round(R.STRIP_DUR * 12); f++) stripT.push(10000 + +(f / 12).toFixed(3));
  const shotT = SHOTS.map((s, i) => i * 100 + 0.5).concat([4 * 100 + 6 * 0 + 0.5].slice(0, 0)), e4 = 8 * 100 + 0.65;
  renderTs(shotT); renderTs([e4]); renderTs(stripT);
  const meas = {}; SHOTS.forEach((s, i) => { if (!s.props) meas[s.id] = fin(i * 100 + 0.5); }); meas.E4 = fin(e4); stripT.forEach((t) => (meas["s" + t] = fin(t)));
  const sets = SHOTS.filter((s) => !s.props).map((s) => [fin(SHOTS.indexOf(s) * 100 + 0.5), s.name, s.id]);
  const props = [0, 1, 2, 3, 4].map((p) => [[fin((SHOTS.findIndex((s) => s.id === "props" + (p + 1))) * 100 + 0.5), "props p" + (p + 1) + ": " + NAMES.slice(p * 8, p * 8 + 8).map((q) => q.slice(4)).join(", "), "-"]]);
  const cfg = { meas, out: OUT, sets, props, e4: fin(e4), sol: resolve(REPO, "storyboards/series/crime/malloy/design/sol/malloy-5-gas.png"), strip: stripT.map((t) => [fin(t), "t=" + (t - 10000).toFixed(2)]) };
  writeFileSync(`${WORK}/cfg.json`, JSON.stringify(cfg)); run("python3", ["-I", "-c", PY, `${WORK}/cfg.json`]);
  const M = JSON.parse(readFileSync(`${OUT}/measures.json`, "utf8")); console.log(Object.entries(M).filter(([k]) => !k.startsWith("s1")).map(([k, v]) => `${k} ${v[0]}% nb ${v[1]}%`).join(" | "));
}

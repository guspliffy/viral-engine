// Malloy bar cameras part 2: one still per new / moved camera of lib/crime-malloy-barcams.mjs, light N (S22 cameras: also D is not needed),
// grey 1.7 m pole + 0.3 m disc head at the spec's person marks so framing can be judged. id + shot numbers under each thumbnail.
//   node tools/svg2d/scenes/malloy-barcams-sheet.mjs --build   -> $MALLOY_OUT/barcams-sheet-r1.png (default /mnt/project-files/videos/old-cartoon/crime-malloy/design)
//   also prints the eye-vs-geometry table (eyeHits). Pole marks are the DESIGN-SETS people marks; the standing gang is a guess (S46 x -0.2..1.75 z 2.8 by the bar; S36-S39 x 0.2..2.0 z 5.4 between camera and door; the door figure at [2.65, 7.0]).
import { barSet } from "../lib/crime-malloy-bar.mjs";
import { CAM_INFO, camFor, eyeHits } from "../lib/crime-malloy-barcams.mjs";
import { DEPTH_DEFS } from "../lib/oldcel.mjs";
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
export const FPS = 30, DUR = 3, W = 1080, H = 1920;
const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${b}</svg>`;
const MK = { mike: [2.2, 0, 2.15, 1], mike4: [1.35, 0, 2.15, 1], tony: [0.9, 0, 0.8, 0], tonyS: [1.3, 0, 0.5, 0], red: [-0.85, 0, 5.0, 1], und: [-0.3, 0, 5.2, 1], fruit: [0.25, 0, 5.0, 1], tonyC: [-0.3, 0, 3.8, 1],
  mur: [-1.4, 0, 4.6, 0], murS: [-1.6, 0, 2.6, 0], agent: [-0.8, 0, 3.1, 0], mikeSt: [-1.9, 0, 5.2, 0], doorA: [2.65, 0, 7.0, 0],
  h1: [0.2, 0, 5.4, 0], h2: [0.8, 0, 5.4, 0], h3: [1.4, 0, 5.6, 0], h4: [2.0, 0, 5.4, 0], g1: [-0.2, 0, 2.8, 0], g2: [0.45, 0, 2.8, 0], g3: [1.1, 0, 2.8, 0], g4: [1.75, 0, 2.8, 0] };
const GANG2 = ["h1", "h2", "h3", "h4"];
const WATCH = ["red", "und", "fruit"], GANG = ["g1", "g2", "g3", "g4"];
const POLES = { A0: ["mike4", ...WATCH], A1D: ["tony", "mike"], A1E: ["tony", "mike"], A1m: ["mike", "tony"], A1n: ["mike", "tony"], A1s49: ["mike", "tony"], A2c: ["mike", "tonyC", ...WATCH], A2p: ["mike", "tonyC", ...WATCH],
  A3: ["tonyS"], A4L: ["mike", "tonyC", ...WATCH], A5: ["mike", "tonyC", ...WATCH], A6: ["mike", "tonyC", ...WATCH], A7c: ["mike", ...WATCH], A7m: ["mike", "tonyC", ...WATCH], A7box: ["mike", "tonyC", ...WATCH],
  A8: ["tony", "mike"], A9: ["murS", "agent"], A9b: ["mur"], A10: ["mikeSt", "tonyS"], A11: ["mike"], A11s20: ["mike"], A11low: ["mike"], A11h: ["mike"], A13: ["mike", "tony"], A13s23: ["mike", "tony"], A13s25: ["mike"],
  A12b: [...GANG2, "doorA"], A12b46: [...GANG, "mike", "doorA"], A12c: [...GANG2, "doorA"], A12d: [...GANG2, "doorA"], A12e: [...GANG2, "doorA"], A14: ["mike", "tony"], A2L: ["murS", "agent"] };
const pole = ([x, y, z, seated]) => ({ at: [x, y, z], draw: ({ S, k }) => { const hh = seated ? 1.2 : 1.7, r = 0.15 * k; return `<rect x="${(S[0] - 0.04 * k).toFixed(1)}" y="${(S[1] - hh * k).toFixed(1)}" width="${(0.08 * k).toFixed(1)}" height="${(hh * k).toFixed(1)}" fill="#8a8a8a" stroke="#222" stroke-width="2"/><circle cx="${S[0].toFixed(1)}" cy="${(S[1] - hh * k - r * 0.8).toFixed(1)}" r="${r.toFixed(1)}" fill="#b4b4b4" stroke="#222" stroke-width="2"/>`; } });
export const SHOTS = Object.keys(CAM_INFO).map((id) => ({ id, shots: CAM_INFO[id].shots }));
export const draw = (t) => { const i = Math.min(SHOTS.length - 1, Math.floor(t / 100 + 1e-6)), s = SHOTS[i]; return wrap(barSet(camFor(s.id), t - i * 100, { light: "N", actors: (POLES[s.id] || []).map((k) => pole(MK[k])) })); };
export const probe = () => ({});
const HERE = fileURLToPath(import.meta.url), REPO = resolve(dirname(HERE), "../../.."), WORK = process.env.MALLOY_WORK || "/tmp/malloy-barcams2-work", OUT = process.env.MALLOY_OUT || "/mnt/project-files/videos/old-cartoon/crime-malloy/design";
const FIN = /export const FINISH = (\[[\s\S]*?\]\.join\(";"\));/.exec(readFileSync(resolve(dirname(HERE), "../oldcel-finish.mjs"), "utf8"))[1], FINISH = new Function("return " + FIN)();
const run = (c, a) => { const r = spawnSync(c, a, { stdio: ["ignore", "ignore", "inherit"], cwd: REPO }); if (r.status) { console.log("FAILED", c, a.slice(0, 4).join(" ")); process.exit(1); } };
const PY = String.raw`
import sys, json
from PIL import Image, ImageDraw, ImageFont
cfg = json.load(open(sys.argv[1])); F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s)
items = cfg["items"]; C = 8; w, h = 270, 480; R = (len(items) + C - 1) // C
im = Image.new("RGB", (C * (w + 10) + 10, R * (h + 50) + 10), (236, 232, 224)); d = ImageDraw.Draw(im)
for i, (p, a, b) in enumerate(items):
    x, y = 10 + (i % C) * (w + 10), 10 + (i // C) * (h + 50); im.paste(Image.open(p).convert("RGB").resize((w, h), Image.LANCZOS), (x, y)); d.text((x, y + h + 3), a, fill=(20, 20, 30), font=F(17)); d.text((x, y + h + 25), b, fill=(60, 60, 70), font=F(13))
im.save(cfg["out"] + "/barcams-sheet-r1.png")
`;
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url && process.argv.includes("--build")) {
  mkdirSync(OUT, { recursive: true }); mkdirSync(`${WORK}/raw`, { recursive: true }); mkdirSync(`${WORK}/fin`, { recursive: true });
  const ts = SHOTS.map((s, i) => i * 100), raw = (t) => `${WORK}/raw/s-${t.toFixed(2)}.png`, fin = (t) => `${WORK}/fin/f-${t.toFixed(2)}.png`;
  run("node", ["tools/svg2d/render.mjs", HERE, `${WORK}/raw/s.mp4`, "--stills", ts.map((t) => t.toFixed(2)).join(","), "--dir", `${WORK}/raw`]);
  for (const t of ts) run("ffmpeg", ["-v", "error", "-y", "-i", raw(t), "-filter_complex", FINISH, "-map", "[v]", "-frames:v", "1", fin(t)]);
  writeFileSync(`${WORK}/cfg.json`, JSON.stringify({ items: SHOTS.map((s, i) => [fin(ts[i]), s.id, s.shots]), out: OUT })); writeFileSync(`${WORK}/m.py`, PY); run("python3", [`${WORK}/m.py`, `${WORK}/cfg.json`]);
}

if (process.argv.includes("--eyes")) for (const [id, c] of Object.entries(CAM_INFO)) console.log(id.padEnd(8), "eye", c.C.join(",").padEnd(16), eyeHits(c.C).join("; ") || "clear");

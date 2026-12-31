// stills: render board stills and tile them into ONE image <= 1200 px (for a slice builder's single look).
//   node storyboards/series/legend/rawhead/stills.mjs <id> <t1,t2,...>   -> out/rawhead/slices/<id>-stills.jpg
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
const [id, ts] = process.argv.slice(2);
if (!id || !ts) { console.log("usage: stills.mjs <id> <t1,t2,...>"); process.exit(2); }
const dir = `out/rawhead/slices/${id}-png`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
execFileSync("node", ["tools/svg2d/render.mjs", "storyboards/series/legend/rawhead/board.mjs", `${id}.mp4`, "--stills", ts, "--dir", dir], { stdio: "inherit" });
const files = readdirSync(dir).filter((f) => f.endsWith(".png")).sort().map((f) => `${dir}/${f}`);
const n = files.length, cols = Math.min(n, 4), rows = Math.ceil(n / cols), w = Math.floor(1200 / cols), h = Math.round(w * 16 / 9);
const scale = Math.min(1, 1200 / (rows * h)), cw = Math.floor(w * scale), ch = Math.floor(h * scale);
const py = `from PIL import Image, ImageDraw\nfs=${JSON.stringify(files)}\nim=Image.new('RGB',(${cols}*${cw},${rows}*${ch}),'black')\nfor i,f in enumerate(fs):\n  a=Image.open(f).convert('RGB').resize((${cw},${ch}))\n  ImageDraw.Draw(a).text((6,6),f.split('-')[-1][:-4],fill='white')\n  im.paste(a,((i%${cols})*${cw},(i//${cols})*${ch}))\nim.save('out/rawhead/slices/${id}-stills.jpg',quality=85)\nprint(im.size)`;
execFileSync("python3", ["-c", py], { stdio: "inherit" });
console.log(`wrote out/rawhead/slices/${id}-stills.jpg`);

// Iron Mike Malloy: OUTDOOR set sheets (builder, 4 Dec 2026). The page draws ONE shot still (1080 x 1920):
//   t = index * 100 + local seconds   (tools/svg2d/render.mjs names the PNG <out>-<t>.png)
// Driver (renders the stills, runs the oldcel finish, measures luminance, builds sheets / strips / compare jpgs):
//   node tools/svg2d/scenes/malloy-out-sheet.mjs --build [--out <dir>]     -> <dir>/{street-sheet,park-sheet,hat-strip,snow-strip}.png, compare-S34.jpg, compare-S44.jpg, measures.json
// Cameras are DESIGN-SETS C and D; C4 and D3 are solved to the Sol pins (lib CAMNOTE). Mike and the bowler are flat placeholders (hooks drawMikeAt / drawBowler).
import * as M from "../lib/crime-malloy-out.mjs";
import { mikeLyingSol } from "../lib/crime-malloy-mike.mjs";
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, copyFileSync, readdirSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
export const FPS = 30, DUR = 60, W = 1080, H = 1920;
const { CAM, parkSol, PARKLIPS, streetSol, street, cabInside, snowPark, snowFall, snowAll, breath, headBeams, drawHat, hatPath, dolly, keyed, travelStreaks, CABS44, PM } = M;
const f30 = (t) => Math.round(t * 30);
const C4 = (t, dxs) => {
  const f = f30(t), dx = dxs ?? keyed([[0, 0], [7, 49], [14, 145]], f), bm = headBeams(f);
  return streetSol(f, { dx, push: keyed([[0, 0], [27, 0.012], [54, 0.028]], f) }) + snowFall(t, "far", { drift: [-45, 165], period: 1.8 }) + snowFall(t, "mid", { drift: [-45, 165], period: 1.8, lit: bm.polys }) + bm.svg + drawHat(f) + travelStreaks(f) + snowFall(t, "near", { drift: [-45, 165], period: 1.8, lit: bm.polys });
};
const vadd = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const MIKE = { at: [0.4, 0, 38], pose: "walk", sway: 0.1 };
const park = (K, t, extra = "", o = {}) => snowPark(K, t, o) + snowAll(t) + extra;
const lipsD3 = (K) => { const p = M.proj(K, [-1.1, 0.35, 2.6]); const r = K.f3 * 0.25 / M.toCam(K, [-1.1, 0.35, 2.6])[2]; return [p[0] + r * 0.9, p[1] + r * 0.55]; };
export const SHOTS = [
  { id: "C0", name: "C0 step (S21)", ts: [0.05, 0.3, 0.6], f: (t) => street(CAM.C0, t, { door: keyed([[0, 1], [0.6, 0]], t), slab: keyed([[0, 0.9], [0.6, 0]], t), cab: null, mike: null }) },
  { id: "C1", name: "C1 cab window (S41)", ts: [0.5], f: (t) => street(CAM.C1, t, { mike: { at: [0.2 + 0.1 * t, 0, 30], pose: "walk", sway: 0.15 * Math.sin(t * 2) }, cab: { at: [-2.2, 0, 11], lamps: 0.2, exhaust: 1 } }) + snowAll(t, { drift: [-45, 165], period: 1.8 }) },
  { id: "C2", name: "C2 mirror (S42)", ts: [0.2, 1.2], f: (t) => cabInside(CAM.C2, t, { beam: keyed([[0, 0], [1, 1]], t) }) + snowFall(t, "mid", { drift: [-24, 90], period: 1.8 }) },
  { id: "C3", name: "C3 ahead of Mike (S43)", ts: [0.5, 1.5], f: (t) => street(CAM.C3, t, { mike: { at: [0.4, 0, 38], pose: "walk", sway: 0.15 * Math.sin(t * 2.4) }, cab: { at: [-2.2, 0, 11], lamps: 1, shafts: 1 } }) + snowAll(t, { drift: [-45, 165], period: 1.8 }) },
  { id: "C4", name: "C4 hat (S44)", ts: [0, 0.23, 0.7, 1.13, 1.8], f: C4 },
  { id: "C4S", name: "C4S Sol key pose (S44 reference: hat key frame 21, tail unshifted)", ts: [0.7], f: (t) => C4(t, 0) },
  { id: "C5", name: "C5 hat down (S45)", ts: [0.5], f: (t) => street(CAM.C5, t, { cab: null, extra: [{ at: [1.2, 0, 42.6], svg: "" }] }) + snowAll(t, { drift: [-45, 165], period: 1.8 }) },
  { id: "D0", name: "D0 drop (S31)", ts: [0.5], f: (t) => park(CAM.D0, t, breath(t, lipsD3(CAM.D0))) },
  { id: "D1", name: "D1 chest (S32)", ts: [0.5], f: (t) => park(CAM.D1, t) },
  { id: "D2", name: "D2 low bucket (S33)", ts: [0.3, 1.6], f: (t) => park(CAM.D2, t, "", { bucket: { tip: keyed([[0, 0.2], [0.8, 1]], t), ice: keyed([[0.8, 0.05], [1.6, 1]], t) } }) },
  { id: "D3", name: "D3 Sol 3 (S34, flat Sol composition)", ts: [0, 0.6, 1.2, 1.9], f: (t) => parkSol(t, { push: keyed([[0, 0], [45, 0.012], [90, 0.026]], f30(t)), mike: mikeLyingSol, drawBowlerGround: () => "" }) + snowAll(t) + breath(t, PARKLIPS, { k: 0.7 }) },
  { id: "D4", name: "D4 lashes (S35)", ts: [0.5], f: (t) => park(CAM.D4, t, breath(t, lipsD3(CAM.D4), { k: 0.45 })) },
];
export const draw = (t) => { const i = Math.floor(t / 100 + 1e-6), sh = SHOTS[i]; return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#25304f"/>${sh.f(t - i * 100)}</svg>`; };
export const probe = () => [];

// ================================================================ driver
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.argv.includes("--build")) {
  const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, "../../.."), oi = process.argv.indexOf("--out"), OUT = resolve(oi > 0 ? process.argv[oi + 1] : `${root}/out/malloy-out`);
  const sh = (cmd, args, o = {}) => { const r = spawnSync(cmd, args, { stdio: "inherit", cwd: root, ...o }); if (r.status) throw new Error(`${cmd} failed`); };
  const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
  mkdirSync(`${OUT}/raw`, { recursive: true }); mkdirSync(`${OUT}/fin`, { recursive: true });
  // 1. the list of frames: [name, t]
  const jobs = []; SHOTS.forEach((s, i) => { if (only && !only.includes(s.id)) return; s.ts.forEach((t, k) => jobs.push([`${s.id}-${k}`, i * 100 + t])); });
  const noStrip = process.argv.includes("--nostrip"), strips = noStrip ? [] : [["hat", 4, 1.8, 12], ["snow", 10, 2.0, 12]]; for (const [nm, idx, dur, fps] of strips) if (!only || only.includes(SHOTS[idx].id)) for (let k = 0; k <= Math.floor(dur * fps); k++) jobs.push([`strip-${nm}-${String(k).padStart(2, "0")}`, idx * 100 + k / fps]);
  const finish = (names, tag) => {   // names: array of raw png paths -> finished pngs (oldcel-finish over a frame sequence)
    const seq = `${OUT}/seq-${tag}`; mkdirSync(seq, { recursive: true }); names.forEach((p, i) => copyFileSync(p, `${seq}/s${String(i).padStart(3, "0")}.png`));
    sh("ffmpeg", ["-v", "error", "-y", "-framerate", "12", "-i", `${seq}/s%03d.png`, "-c:v", "libx264", "-crf", "10", "-pix_fmt", "yuv420p", `${OUT}/raw-${tag}.mp4`]);
    sh("node", ["tools/svg2d/oldcel-finish.mjs", `${OUT}/raw-${tag}.mp4`, `${OUT}/fin-${tag}.mp4`]);
    sh("ffmpeg", ["-v", "error", "-y", "-i", `${OUT}/fin-${tag}.mp4`, `${seq}/f%03d.png`]); return names.map((_, i) => `${seq}/f${String(i + 1).padStart(3, "0")}.png`);
  };
  // 2. render (raw stills)
  const ts = jobs.map((j) => j[1]); const r = spawnSync("node", ["tools/svg2d/render.mjs", fileURLToPath(import.meta.url), `${OUT}/raw/s.mp4`, "--stills", ts.join(","), "--dir", `${OUT}/raw`], { cwd: root, stdio: "inherit" }); if (r.status) process.exit(r.status);
  const rawPaths = jobs.map(([, t]) => `${OUT}/raw/s-${t.toFixed(2)}.png`);
  const hero = jobs.map((j, i) => i).filter((i) => !jobs[i][0].startsWith("strip")), stripI = (nm) => jobs.map((j, i) => i).filter((i) => jobs[i][0].startsWith(`strip-${nm}`));
  const fin = {}; const fh = finish(hero.map((i) => rawPaths[i]), "hero"); hero.forEach((i, k) => { fin[jobs[i][0]] = fh[k]; });
  for (const [nm] of strips) { const ix = stripI(nm); if (!ix.length) continue; const fs = finish(ix.map((i) => rawPaths[i]), nm); ix.forEach((i, k) => { fin[jobs[i][0]] = fs[k]; }); }
  const py = (code, ...a) => spawnSync("python3", ["-I", "-c", code, ...a], { encoding: "utf8" }).stdout;
  const meas = {}; for (const [k, p] of Object.entries(fin)) { if (k.startsWith("strip")) continue; const o = py("import sys;from PIL import Image as I;g=I.open(sys.argv[1]).convert('L');h=g.histogram();n=sum(h);print('%.1f %.1f'%(sum(i*c for i,c in enumerate(h))/n/2.55,sum(h[:40])/n*100))", p).trim().split(" ").map(Number); meas[k] = { mean: o[0], nearBlack: o[1] }; }
  writeFileSync(`${OUT}/measures.json`, JSON.stringify(meas, null, 1));
  const sheet = (keys, out, cols, label) => py("import sys;from PIL import Image as I,ImageDraw as D;o=sys.argv[1];c=int(sys.argv[2]);ks=sys.argv[3:];w,h=270,480;rows=(len(ks)+c-1)//c;S=I.new('RGB',(c*w,rows*h),'#101420')\nfor i,k in enumerate(ks):\n p,l=k.split('|');im=I.open(p).convert('RGB').resize((w,h));d=D.Draw(im);d.rectangle((0,0,w,14),fill='#101420');d.text((3,1),l,fill='#e4ecf5');S.paste(im,((i%c)*w,(i//c)*h))\nS.save(o)", out, String(cols), ...keys.map((k) => `${fin[k]}|${k} ${meas[k] ? meas[k].mean + "%" : ""}`));
  const sheetKeys = (pre) => Object.keys(fin).filter((k) => pre.some((p) => k.startsWith(p)) && !k.startsWith("strip"));
  sheet(sheetKeys(["C"]), `${OUT}/street-sheet.png`, 6, ""); sheet(sheetKeys(["D"]), `${OUT}/park-sheet.png`, 6, "");
  for (const [nm] of strips) { const ks = Object.keys(fin).filter((k) => k.startsWith(`strip-${nm}`)); if (ks.length) py("import sys;from PIL import Image as I;o=sys.argv[1];ks=sys.argv[2:];w,h=180,320;c=9;rows=(len(ks)+c-1)//c;S=I.new('RGB',(c*w,rows*h))\nfor i,k in enumerate(ks):\n S.paste(I.open(k).convert('RGB').resize((w,h)),((i%c)*w,(i//c)*h))\nS.save(o)", `${OUT}/${nm}-strip.png`, ...ks.map((k) => fin[k])); }
  const sol = `${root}/storyboards/series/crime/malloy/design/sol`, cmp = (mine, theirs, out) => py("import sys;from PIL import Image as I;a=I.open(sys.argv[1]).convert('RGB');b=I.open(sys.argv[2]).convert('RGB');H=1100;a=a.resize((round(a.width*H/a.height),H));b=b.resize((round(b.width*H/b.height),H));S=I.new('RGB',(a.width+b.width+20,H),'#101420');S.paste(a,(0,0));S.paste(b,(a.width+20,0));S.save(sys.argv[3],quality=88)", mine, theirs, out);
  const ov = (mine, theirs, out) => py("import sys;from PIL import Image as I;a=I.open(sys.argv[1]).convert('RGB').resize((1080,1920));b=I.open(sys.argv[2]).convert('RGB').resize((1080,1920));I.blend(a,b,0.5).resize((540,960)).save(sys.argv[3],quality=88)", mine, theirs, out);
  if (fin["D3-0"]) ov(fin["D3-0"], `${sol}/malloy-3-snow.png`, `${OUT}/overlay-S34.jpg`); if (fin["C4S-0"]) ov(fin["C4S-0"], `${sol}/malloy-4-hat.png`, `${OUT}/overlay-S44.jpg`);
  if (fin["D3-0"]) cmp(fin["D3-0"], `${sol}/malloy-3-snow.png`, `${OUT}/compare-S34.jpg`); if (fin["C4S-0"]) cmp(fin["C4S-0"], `${sol}/malloy-4-hat.png`, `${OUT}/compare-S44.jpg`);
  console.log(JSON.stringify(meas)); console.log("wrote", OUT);
}

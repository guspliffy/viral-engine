// proof of the scene layer: every shot's view with people on their spots in plain poses. node tools/svg2d/lib/legend-dg-scene-proof.mjs [shots,] [outdir]
import * as DW from "./legend-dg-world.mjs"; import * as LD from "./legend-dg-look.mjs"; import * as SC from "./legend-dg-scene.mjs"; import * as MI from "./legend-dg-mirror.mjs"; import { resetIds as stockIds } from "./folklore/stock/draw.mjs";
import { writeFileSync } from "node:fs"; import { createRequire } from "node:module"; import { execSync } from "node:child_process";
const { chromium } = createRequire(import.meta.url)("playwright");
const G = (spot, pose, o = {}) => ({ spot, draw: (p) => SC.girl(p, pose, { double: spot.startsWith("dg") ? 1 : 0, ...o }) }), Ma = (spot, pose, o) => ({ spot, draw: (p) => SC.mama(p, pose, o) }), Pa = (spot, pose, o) => ({ spot, draw: (p) => SC.papa(p, pose, o) });
const I = Infinity, d = (k) => [0, 1, 2, 3].map((i) => (i < 4 - k ? -9 : I)), tab = (a) => ({ ...a, layer: "table" });
const S = {
  1: { cast: [G("dg1", "paneStand"), G("klara1", "paneSit", { head: { expr: "wonder" } }), tab(Ma("mama1", "tableSmall")), tab(Pa("papa1", "tableSmall"))], pane: { clear: [[560, 1240]] } },
  5: { cast: [G("dg5", "back"), tab(Ma("mama1", "tableSmall")), tab(Pa("papa1", "tableSmall")), G("klara1", "paneSit")], shutter: 0.3 },
  6: { cast: [G("dg6", "stand"), G("klara6", "back"), Ma("mama6", "back")] },
  2: { cast: [G("dg1", "paneStand"), G("klara1", "paneSit", { head: { expr: "wonder" } }), tab(Ma("mama1", "tableSmall")), tab(Pa("papa1", "tableSmall"))] },
  13: { lit: 2, door: 80, cast: [Ma("mama15", "back"), G("klara15", "back"), Pa("papa15", "standBack")] },
  14: { lit: 2, door: 98, cast: [G("dg16", "stand", { head: { expr: "hope" } })] },
  27: { lit: "match", wreath: false, cast: [] },
  7: { cast: [Ma("mama7", "glassFront")] },
  8: { cast: [G("dg8", "run")], door: 0 },
  9: { lit: 2, door: 98, cast: [Ma("mama9", "stand"), G("klara9", "peek"), G("dg9", "back")] },
  11: { lit: 2, door: 80, cast: [G("klara12", "back"), Ma("mama12", "back"), G("dg12", "stand"), Pa("papa11", "standBack")] },
  15: { lit: 2, door: 80, mirror: { m: DW.MIRROR_AT[15], ...MI.GLASS15 }, cast: [Ma("mama15", "back"), G("klara15", "back"), G("dg15", "back"), Pa("papa15", "holdMirror", { st: {} })] },
  17: { lit: 1, door: 80, cast: [G("dg17", "turnBack")] },
  20: { lit: 1, door: 98, cast: [G("dg22", "back"), Ma("mama22", "stand"), G("klara22", "handUp")] },
  23: { lit: 0, door: 80, cast: [G("dg23", "palmProfile"), G("klara23", "palmProfile")] },
  26: { lit: "match", mirror: { m: DW.MIRROR_AT[26] }, wreath: false, cast: [G("dg26", "stand"), Pa("papa26", "lookIn")] },
};
const want = process.argv[2] && process.argv[2] !== "all" ? process.argv[2].split(",").map(Number) : Object.keys(S).map(Number), dir = process.argv[3] ?? "/tmp/claude-0/sc";
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 0.5 }), files = [];
for (const s of want) {
  const { lit = s < 4 ? 4 : 3, ...o } = S[s]; stockIds(); LD.resetIds(); LD.mood(lit); const t0 = Date.now();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LD.defs()}${SC.scene(DW.SHOT_VIEW[s], 1.3, { die: d(lit === "match" ? 0 : lit), ...o })}${LD.grade()}${LD.vignette()}${LD.grain(s)}</svg>`;
  const t1 = Date.now(); await pg.setContent(`<body style="margin:0">${svg}`); const f = `${dir}/s${String(s).padStart(2, "0")}.jpg`; await pg.screenshot({ path: f, type: "jpeg", quality: 88 }); files.push(f); console.log(s, DW.SHOT_VIEW[s], Math.round(svg.length / 1024) + " KB", t1 - t0 + " ms", Date.now() - t1 + " ms", /NaN|undefined/.test(svg) ? "NaN!" : "");
}
await b.close(); writeFileSync(`${dir}/list.txt`, files.map((f) => `file '${f}'`).join("\n"));
execSync(`montage ${files.join(" ")} -tile ${Math.min(6, files.length)}x -geometry 300x533+3+3 ${dir}/sheet.jpg 2>/dev/null || ffmpeg -v error -y -f concat -safe 0 -i ${dir}/list.txt -vf "scale=300:-1,tile=6x2" -frames:v 1 ${dir}/sheet.jpg`);

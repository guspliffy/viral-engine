// Proof sheets of gd-death-head.mjs.  node tools/svg2d/lib/folklore/cast/gd-death-head-proof.mjs <sheet,sheet|all> [--ship]  -> out/gd/d1/<sheet>.svg + .jpg (+ SHEETS)
import fs from "node:fs"; import { execFileSync } from "node:child_process";
import * as GD from "../../legend-gd-look.mjs"; import * as GP from "../../legend-gd-plan.mjs"; import * as DH from "./gd-death-head.mjs";
const ROOT = new URL("../../../../../", import.meta.url).pathname, OUT = ROOT + "out/gd/d1/", REF = ROOT + "storyboards/series/legend/godfather-death/design/ref/", SHIP = "/mnt/project-files/videos/folklore-legend/godfather-death/sheets/", ship = process.argv.includes("--ship"), { M, E } = GD;
fs.mkdirSync(OUT, { recursive: true });
const txt = (x, y, s, z = 17) => `<text x="${x}" y="${y}" font-size="${z}" fill="#fff" font-family="sans-serif">${s}</text>`;
const all = (h) => h.smoke + h.back + h.front + h.light;
const refImg = (f, cx, cy, cw, ch, x, y, w) => { const z = w / cw, id = GD.uid("r"); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${ch * z}"/></clipPath><g clip-path="url(#${id})"><image href="data:image/jpeg;base64,${fs.readFileSync(REF + f).toString("base64")}" x="${x - cx * z}" y="${y - cy * z}" width="${756 * z}" height="${1344 * z}"/></g>`; };
function save(name, w, h, body, bg = M.night, vb = [w, h]) { const f = OUT + name; fs.writeFileSync(f + ".svg", `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${vb[0]} ${vb[1]}"><rect width="${vb[0]}" height="${vb[1]}" fill="${bg}"/>${GD.defs()}${body}</svg>`); execFileSync("node", [ROOT + "out/tools/shot.cjs", f + ".svg", f + ".jpg", w, h], { cwd: ROOT }); if (ship) { fs.mkdirSync(SHIP, { recursive: true }); fs.copyFileSync(f + ".jpg", SHIP + name + ".jpg"); } console.log(name, (body.length / 1024).toFixed(0) + " KB"); }
const FR = { frame: [1300, 1300] };
const SH = {
  "death-head-ref": () => { GD.mood("lamp"); const t0 = Date.now(), a = DH.deathHead({ x: 880, y: 330, k: 520, yaw: 12, pitch: 14, roll: -15, shade: 1, t: 1, ...FR }), t1 = Date.now(), b = DH.deathHead({ x: 890, y: 900, k: 440, yaw: -72, pitch: 2, roll: 0, shade: 1, rim: "cold", t: 1, ...FR }); console.log("k520", t1 - t0, "ms", (a.front.length / 1024).toFixed(0), "KB | k440", Date.now() - t1, "ms", (b.front.length / 1024).toFixed(0), "KB");
    save("death-head-ref", 1200, 1200, refImg("death-sheet-v3b.jpg", 130, 100, 240, 240 * 1.1, 0, 0, 600) + refImg("death-sheet-v3b.jpg", 20, 925, 230, 207, 0, 660, 600) + all(a) + all(b)); },
};
const which = process.argv[2] ?? "all"; for (const n of which === "all" ? Object.keys(SH) : which.split(",")) { GD.resetIds(); SH[n](); }

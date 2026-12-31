// Jorogumo H2 proof board: the home views x 3 light states with grey ghosts. Thin wrapper: all the drawing lives in tools/svg2d/lib/legend-joro-home-proof.mjs.
//   node storyboards/series/legend/jorogumo/proof/home-views.mjs [--out sheet.jpg] [--big dir]    prints the view table, then draws the sheet (default out: sheets/home-views.jpg on the project mount)
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../..");
const r = spawnSync("node", [`${root}/tools/svg2d/lib/legend-joro-home-proof.mjs`, "--table", ...process.argv.slice(2)], { encoding: "utf8" });
process.stdout.write(r.stdout); process.stderr.write(r.stderr); process.exit(r.status ?? 1);

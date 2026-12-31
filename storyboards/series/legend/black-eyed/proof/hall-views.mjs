// Black-Eyed S1 proof board: the hall in every BW view (stock ghosts at the spots) + LONG-W with the lamps going out. Thin wrapper: all the drawing lives in tools/svg2d/lib/legend-bek-hall-proof.mjs.
//   node storyboards/series/legend/black-eyed/proof/hall-views.mjs [--out sheet.jpg] [--big dir] [--only VIEW] [--max 1]    prints view -> KB, mean luminance, then draws the sheet (default out: sheets/hall-views.jpg on the project mount)
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../..");
const r = spawnSync("node", [`${root}/tools/svg2d/lib/legend-bek-hall-proof.mjs`, ...process.argv.slice(2)], { encoding: "utf8" });
process.stdout.write(r.stdout); process.stderr.write(r.stderr); process.exit(r.status ?? 1);

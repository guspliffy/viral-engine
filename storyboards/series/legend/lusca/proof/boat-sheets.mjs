// B3 proof: node storyboards/series/legend/lusca/proof/boat-sheets.mjs [--only A|B|C] [--out <dir>]  -> boatA.jpg (every view, sitters), boatB.jpg (props, oars, rope), boatC.jpg (in-hand)
import { execFileSync } from "node:child_process";
execFileSync("node", ["tools/svg2d/lib/legend-lusca-boat-proof.mjs", ...process.argv.slice(2)], { stdio: "inherit", cwd: new URL("../../../../../", import.meta.url).pathname });

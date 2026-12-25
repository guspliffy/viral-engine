// Writes hits.json: the board time of every sound moment (HITS in the scene files). node storyboards/series/legend/greenbrier/tools/hits.mjs
import { writeFileSync } from "node:fs";
import { hits } from "../board.mjs";
const h = hits(); writeFileSync("storyboards/series/legend/greenbrier/hits.json", JSON.stringify(h, null, 1)); console.log(Object.keys(h).length + " shots with hits");

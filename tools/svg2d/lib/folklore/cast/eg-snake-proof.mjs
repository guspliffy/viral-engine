// The snake king: proof sheets. node eg-snake-proof.mjs head|poses|motion [version]   -> out/eg-K/*.jpg
import * as EG from "../../legend-eg-look.mjs";
import { sheet, tile, label } from "../../../../../storyboards/series/legend/egle/proof/shot.mjs";
import { head } from "./eg-snake-head.mjs";
const [, , what = "head", v = "v1"] = process.argv, OUT = new URL("../../../../../out/eg-K/", import.meta.url).pathname;
const bg = (c) => `<rect width="1080" height="1920" fill="${c}"/>`;
if (what === "head") {
  EG.resetIds(); EG.mood("hall"); let s = `<rect width="1600" height="1500" fill="#17453d"/>`, t0 = Date.now();
  [-180, -135, -90, -45, 0, 45, 90, 135].forEach((yaw, i) => [0, 34].forEach((pitch, j) => { s += head({ x: 130 + i * 195, y: 170 + j * 260, k: 48 * 1.0, yaw, pitch, close: false }).svg + label(60 + i * 195, 30 + j * 260, `${yaw}/${pitch}`, 16); }));
  const a = head({ x: 420, y: 900, k: 190, yaw: -10, pitch: 12, close: true }), b = head({ x: 1010, y: 980, k: 175, yaw: -90, pitch: 0, close: true, shade: 1 });
  s += a.svg + b.svg; console.log("big front KB", (a.svg.length / 1024).toFixed(0), "profile", (b.svg.length / 1024).toFixed(0), "ms", Date.now() - t0);
  await sheet(OUT + "head-" + v, 1600, 1500, s, 0.75);
}

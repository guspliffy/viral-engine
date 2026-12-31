// Proof of legend-bek-door.mjs (S2): a stand-in hall (floor, walls with the door and window holes, NOT S1's hall) + the real outside / door / window.
//   node tools/svg2d/lib/legend-bek-door-proof.mjs [out.jpg]     the sheet door-views.jpg (refs I1 I4 I5 first, then every state)
//   import { frame } from "./legend-bek-door-proof.mjs"; frame(viewName, t, { mood, out: {...}, door: {...}, win: {...} }) -> a whole <svg> string (resetIds once per call)
import * as BW from "./legend-bek-world.mjs";
import * as LB from "./legend-bek-look.mjs";
import * as BD from "./legend-bek-door.mjs";
import { pathToFileURL } from "node:url";
import { dressSet } from "./folklore/finish.mjs";
export const DRESS = { door: "wood", doorPanel: "wood", post: "wood", porch: "wood", trim: "wood", fence: "wood", wall: null, wallLeaf: null, wallStripe: null, dado: null, floor: null, ceil: null };

const { M, E } = LB, P = BW.PLAN;
function standIn(view) {
  const c = BW.camera(view), cut = view.cut ?? [], out = [], q = (pts, fill) => { const a = c.poly(pts, 6); if (a.length > 2) out.push(`<path d="M${a.map((p) => p.map((z) => z.toFixed(1)).join(",")).join("L")}Z" fill="${fill}"/>`); };
  q([[0, 0, 0], [700, 0, 0], [700, 240, 0], [0, 240, 0]], M.floor); q([[0, 0, 255], [700, 0, 255], [700, 240, 255], [0, 240, 255]], M.ceil);
  if (!cut.includes("north")) q([[0, 0, 0], [700, 0, 0], [700, 0, 255], [0, 0, 255]], M.wall);
  q([[0, 240, 0], [700, 240, 0], [700, 240, 255], [0, 240, 255]], M.wall); q([[700, 0, 0], [700, 240, 0], [700, 240, 255], [700, 0, 255]], M.wall);
  if (!cut.includes("front")) { const fw = (a) => q(a, M.wall); fw([[0, 0, 0], [0, 24, 0], [0, 24, 255], [0, 0, 255]]); fw([[0, 24, 0], [0, 78, 0], [0, 78, 85], [0, 24, 85]]); fw([[0, 24, 185], [0, 78, 185], [0, 78, 255], [0, 24, 255]]); fw([[0, 78, 0], [0, 104, 0], [0, 104, 255], [0, 78, 255]]); fw([[0, 104, 205], [0, 196, 205], [0, 196, 255], [0, 104, 255]]); }
  q([[0, 196, 0], [0, 240, 0], [0, 240, 255], [0, 196, 255]], M.wall);
  const dado = (pts) => q(pts, M.dado); dado([[0, 240, 0], [700, 240, 0], [700, 240, 80], [0, 240, 80]]);
  for (let h = 0; h < 255; h += 28) q([[0, 240, h], [700, 240, h], [700, 240, h + 4], [0, 240, h + 4]], M.wallStripe);
  return out.join("");
}
const body = (out, dr, wn, v, o) => { const raw = out.far + out.porch + out.near + standIn(v) + out.heap + dr.behind + wn.glass + wn.frame + dr.leaf + dr.front; return o.dress === false || process.env.BEK_NODRESS ? raw : dressSet(raw, M, { map: DRESS, k: 120, still: true, max: 60 }); };
export function frame(viewName, t = 0, o = {}) {
  LB.resetIds(); LB.mood(o.mood ?? "lamp"); const v = typeof viewName === "string" ? BW.view(viewName, o.view ?? {}) : viewName;
  const out = BD.outside(v, t, o.out ?? {}), dr = BD.door(v, t, o.door ?? {}), wn = BD.win(v, t, o.win ?? {});
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LB.defs()}${o.dress === false ? "" : ""}${body(out, dr, wn, v, o)}${LB.grade()}${LB.vignette()}${LB.grain(3)}</svg>`;
}
export const CELLS = [
  ["DOOR-SIDE", { door: { open: 8.8, chain: "on" }, out: { prints: 0 } }], ["DOOR-SIDE", { door: { open: 4 } }], ["DOOR-SIDE", { door: { open: 0, bolt: 1 } }],
  ["DOOR-FACES", { door: { open: 8.8 }, out: { wind: 0.6 } }], ["SIDE-WIDE", { door: { open: 8.8, jam: 1 } }],
  ["WINDOW", { win: { prints: { grow: 0 } } }], ["WINDOW", { win: { prints: { grow: 0.5 } } }], ["WINDOW", { win: { prints: { grow: 1 } } }, 1],
  ["WINDOW-OUT", { out: { prints: "one" }, win: {} }],
  ["STEP", { door: { open: 100, chain: "off" }, out: { moon: { az: 183, el: 16 }, heap: 0.7 } }], ["STEP-LOW", { door: { open: 100, chain: "off" }, mood: "snow", out: { heap: 1 } }], ["CLOSET-SLIT", { door: { open: 100, chain: "off" }, mood: "dark", out: { prints: "two", printEnd: -200 } }],
  ...[0, 0.08, 0.16, 0.3, 0.5, 0.9].map((u) => ["DOOR-SIDE", { door: { open: 8.8, chain: u }, out: {} }, 0.1 + u * 1.2]),
];
async function sheet(outPath) {
  const { createRequire } = await import("node:module"), { chromium } = createRequire("/opt/node-tools/")("playwright"), { execFileSync } = await import("node:child_process"), fs = await import("node:fs");
  const refs = ["I1", "I4", "I5"].map((k) => `<img width=270 height=480 src="data:image/jpeg;base64,${fs.readFileSync(new URL(`../../../storyboards/series/legend/black-eyed/design/ref/key-${k}.small.jpg`, import.meta.url)).toString("base64")}">`);
  let big = 0; const sizes = [];
  const imgs = CELLS.map(([view, o, t = 0.4]) => { const s = frame(view, t, o); sizes.push(Math.round(s.length / 1024)); return `<img width=270 height=480 src="data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}">`; });
  console.log("frame KB:", sizes.join(" "));
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 7 * 270, height: 480 * 3 } });
  await pg.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;width:${7 * 270}px;background:#222">${refs.join("")}${imgs.join("")}</body>`); await pg.waitForTimeout(500);
  const png = outPath.replace(/jpg$/, "png"); await pg.screenshot({ path: png, fullPage: true }); await br.close(); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-vf", "scale=1200:-1", outPath]); fs.unlinkSync(png);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await sheet(process.argv[2] ?? "/tmp/bek-door/door-views.jpg");

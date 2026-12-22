// La Tunda: the eight proof frames of the common stage.   node legend-tunda-scene-proof.mjs [out name = scene-1] [frames: 1,2,5,13,20,23,28,34] [scale .5]   -> /tmp/lt-scene/f<shot>.jpg;  "sheets" as 4th word writes the two sheets
import { writeFileSync, mkdirSync, readFileSync } from "node:fs"; import { createRequire } from "node:module"; import { execFileSync } from "node:child_process";
import * as TL from "./legend-tunda-look.mjs"; import * as SC from "./legend-tunda-scene.mjs"; import { shrimp } from "./folklore/cast/tunda-hands.mjs";
const OUT = "/tmp/lt-scene/", SHEETS = "/mnt/project-files/videos/folklore-legend/la-tunda/sheets/", REF = "/home/user/viral-engine/storyboards/series/legend/la-tunda/design/ref/";
export const FRAMES = {
  1: (t = 0) => { const cam = SC.cam("DOWN"); return SC.stage("DOWN", t, { cam, people: [SC.leg(cam, { t })] }); },
  2: (t = 1.9) => { const cam = SC.cam("CLOSE"); return SC.stage("CLOSE", t, { cam, people: [SC.feedGroup(cam, { t })] }); },
  5: (t = 1) => { const cam = SC.cam("FACE", { push: 1.03 }); return SC.stage("FACE", t, { cam, people: [SC.put("tunda", "FACE", cam, { t, st: { arms: [] }, lookAt: [260, 640], head: { expr: "wonder" } })] }); },
  13: (t = 1) => SC.stage("SANDALS", t, { cam: SC.cam("SANDALS", { push: 1.3, at: [560, 560] }) }),
  20: (t = 2) => { const cam = SC.cam("LETGO"), kids = SC.pair("holdHands", "LETGO", cam, { t, open: 1, away: 160, luz: { head: { expr: "pleading" }, lookAt: [360, 1090] }, nilo: { head: { expr: "closeToTears" }, lookAt: [200, 900] } }), sh = kids.nilo.at.shoulderR, her = SC.put("tunda", "LETGO", cam, { t, lookAt: [520, 860], st: { arm: { 0: { grip: [sh[0] + 18, sh[1] + 2], elbow: [598, 838], hand: { pose: "onShoulder", side: -1 } } } } });
    return SC.stage("LETGO", t, { cam, people: [{ ...her, svg: her.under }, kids, her.hands], over: (S) => S.set.spots.shrimp.map((p) => shrimp({ x: p.x, y: p.y, k: p.k, side: -1 }).svg).join("") }); },
  23: (t = 1.2) => { const cam = SC.cam("WREATH"); return SC.stage("WREATH", t, { cam, set: { shade: 0.6 }, people: [SC.put("tunda", "WREATH", cam, { t, st: { n: 9 }, lookAt: [620, 900], head: { expr: "counting" } }), SC.pair("backPair", "WREATH", cam, { t, pull: 0.6 })] }); },
  28: (t = 1.5) => { const cam = SC.cam("ROOTS"); return SC.stage("ROOTS", t, { cam, set: { shade: 0.6, hide: ["thicket"] }, people: [SC.thing(cam, { t, st: { rise: 1, gait: 0.2 }, lookAt: [500, 1300] }), SC.pair("runPair", "ROOTS", cam, { t, phase: 0.2, luz: { head: { expr: "fear" }, lookAt: [500, 200] }, nilo: { head: { expr: "fear" }, lookAt: [600, 200] } })] }); },
  34: (t = 1) => { const cam = SC.cam("TABLE"), set = SC.setOf("TABLE", t, { cam }), cup = [set.at.cups[set.at.nilo].x - 104, set.at.cups[set.at.nilo].y + 4]; return SC.stage("TABLE", t, { cam, built: set, people: [SC.put("abuela", "TABLE", cam, { t, head: { expr: "laugh" }, st: { laugh: 1 } }), SC.put("nilo", "TABLE", cam, { t, st: { up: 1 }, head: { expr: "laugh" }, lookAt: cup }), SC.put("luz", "TABLE", cam, { t, head: { expr: "suspicion" }, lookAt: [530, 540] }), SC.put("tunda", "TABLE", cam, { t, lookAt: [300, 1100], st: { lay: 1, arm: { 2: { grip: cup } } } })] }); },
};
const MOOD = (s) => TL.SHOT_MOOD[s];
export function svgOf(s, t) { TL.resetIds(); TL.mood(MOOD(s)); const b = FRAMES[s](t) + TL.grade() + TL.vignette() + TL.grain(s); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${TL.defs()}${b}</svg>`; }
if (process.argv[1]?.endsWith("legend-tunda-scene-proof.mjs")) {
  mkdirSync(OUT, { recursive: true }); const name = process.argv[2] ?? "scene-1", list = (process.argv[3] ?? "1,2,5,13,20,23,28,34").split(",").map(Number), sc = +(process.argv[4] ?? 0.5), { chromium } = createRequire("/opt/node-tools/")("playwright"), br = await chromium.launch();
  await Promise.all(list.map(async (s) => { const svg = svgOf(s), p = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: sc }); await p.setContent(`<body style="margin:0">${svg}</body>`); await p.screenshot({ path: `${OUT}f${s}.jpg`, type: "jpeg", quality: 90 }); writeFileSync(`${OUT}f${s}.svg`, svg); console.log("shot", s, Math.round(Buffer.byteLength(svg) / 1024) + " KB", Math.round(Buffer.byteLength(TL.compact(svg)) / 1024) + " KB compact", /NaN|undefined/.test(svg) ? "BAD NUMBERS" : ""); await p.close(); })); await br.close();
  if (process.argv[5] === "sheets") {
    const m = (files, cols, w, out) => execFileSync("montage", [...files, "-tile", `${cols}x`, "-geometry", `${w}x+4+4`, "-background", "#222", "-quality", "88", out]);
    m([1, 2, 5, 13, 20, 23, 28, 34].map((s) => `${OUT}f${s}.jpg`), 4, 292, `${SHEETS}${name}.jpg`); m([[2, 1], [20, 4], [23, 5], [28, 7], [34, 8]].flatMap(([s, i]) => [`${OUT}f${s}.jpg`, `${REF}key-I${i}.small.jpg`]), 4, 292, `${SHEETS}${name.replace("scene", "scene-keys")}.jpg`);
  }
}

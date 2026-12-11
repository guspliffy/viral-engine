// PROOF BOARD (K4, 11 Dec 2026): the 11 new rawhead-room views of the Jersey Devil, each at 3 times of the light timeline (DESIGN-SETS.md section 1).
// Board contract: W, H, FPS, DUR, draw(t) -> svg body (no <svg> root). t = 3 s per view: view = floor(t / 3), state = floor(t % 3).
//   state 0 "fire low"        film 3.0 s    fire .45, rain, shutter open
//   state 1 "storm flash"     film 26.5 s   embers .3, lightning frame 2 (flash 1), shutter open
//   state 2 "shutter shut"    film 40.0 s   embers .2, shutter shut, slat bands .35
// JD_LIGHT(T) = the design's light timeline as bank draw options for any film second T: { fire, storm 1, flash (3-frame flash at 0.0 / 2.4 / 26.4 / 27.6 / 51.6 / 54.6 s: .5 / 1 / .5),
//   shutter 0 | 1 (shut from 30.4), slat (.35 from 30.4, .4 from 46), threat }. The hearth states after 46 s (wet, steam) are K5's: fire 0 here.
// CLI: node storyboards/series/legend/jersey-devil/proof/room-views.mjs [--out <dir>]  -> <dir>/set-room-views.jpg (11 x 3, long edge <= 1200), set-room-views-1.jpg / -2.jpg
//   (views 1-6 / 7-11 at 200 x 356 per tile), set-room-keys.jpg (JD-BED and JD-WINDOW beside key-I1 / key-I5), and the mean-luminance table on stdout. Default dir
//   /mnt/project-files/videos/folklore-legend/jersey-devil/sheets (a network mount: write, re-read ~10 s later).
import { SETS } from "../../../../../tools/svg2d/lib/folklore/sets/bank/rawhead.mjs";
export const W = 1080, H = 1920, FPS = 30;
export const VIEWS = ["JD-BED", "JD-MOTHER", "JD-BUNDLE", "JD-HEARTH", "JD-FLOOR", "JD-DOOR", "JD-DOOR-REV", "JD-GAP", "JD-WINDOW", "JD-ROOM", "JD-LAP"];
export const FILM_T = [3.0, 26.5, 40.0], STATE = ["fire low", "storm flash", "shutter shut"];
export const DUR = VIEWS.length * 3;
const room = SETS.find((e) => e.id === "rawhead-room");
const pw = (k, T) => { for (let i = 1; i < k.length; i++) if (T <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * (T - k[i - 1][0]) / (k[i][0] - k[i - 1][0] || 1); return k[k.length - 1][1]; };
const FIRE = [[0, 0.45], [7.4, 0.45], [7.5, 0.25], [16.4, 0.25], [16.5, 0.85], [24.2, 0.85], [24.3, 0.3], [30.4, 0.3], [46, 0.2], [46.1, 0], [200, 0]];
const THREAT = [[0, 0.6], [7.4, 0.6], [7.5, 0.8], [9.2, 0.8], [9.3, 0.5], [16.4, 0.6], [16.5, 0.4], [24.2, 0.7], [24.3, 0.8], [26.4, 0.9], [30.4, 0.9], [30.5, 0.5], [46, 1], [62.6, 1], [62.7, 0.85], [200, 0.85]];
const FLASH_AT = [0.0, 2.4, 26.4, 27.6, 51.6, 54.6];
export function JD_LIGHT(T) {
  let flash = 0; for (const e of FLASH_AT) if (T >= e && T < e + 0.1) flash = [0.5, 1, 0.5][Math.floor((T - e) * 30 + 1e-6)] ?? 0;
  const shut = T >= 30.4 ? 1 : 0;
  return { fire: pw(FIRE, T), storm: 1, flash, shutter: shut, slat: shut ? (T >= 46 ? 0.4 : 0.35) : 0, threat: pw(THREAT, T) };
}
export function opts(state) { const T = FILM_T[state]; return { T, ...JD_LIGHT(T) }; }   // state 1 is drawn at 26.5 = flash frame 2 (26.4 + 3 frames: .5 / 1 / .5)
export function draw(t) {
  const i = Math.min(VIEWS.length - 1, Math.floor(t / 3)), st = Math.min(2, Math.floor(t % 3)), o = opts(st);
  if (st === 1) o.flash = 1;
  return room.draw(VIEWS[i], 0, o);
}

// ------------------------------------------------------------------ the sheets (only when run as a script)
if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const { createRequire } = await import("node:module"), { mkdirSync, readFileSync } = await import("node:fs");
  const ai = process.argv.indexOf("--out"), OUT = ai > 0 ? process.argv[ai + 1] : "/mnt/project-files/videos/folklore-legend/jersey-devil/sheets";
  const REF = new URL("../design/ref/", import.meta.url).pathname;
  mkdirSync(OUT, { recursive: true });
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), br = await chromium.launch();
  const TW = 270, TH = 480, pg = await br.newPage({ viewport: { width: TW, height: TH } }), tiles = {}, lum = {};
  for (let i = 0; i < VIEWS.length; i++) for (let s = 0; s < 3; s++) {
    await pg.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="0 0 1080 1920">${draw(i * 3 + s)}</svg></body>`);
    const png = (await pg.screenshot()).toString("base64");
    lum[`${VIEWS[i]}/${s}`] = await pg.evaluate(async (b64) => { const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let a = 0, nb = 0; for (let k = 0; k < d.length; k += 4) { const y = 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]; a += y; if (y < 20) nb++; } return [+(a / (d.length / 4) / 2.55).toFixed(1), +(nb / (d.length / 4) * 100).toFixed(1)]; }, png);
    tiles[`${i}/${s}`] = png;
  }
  console.log("view".padEnd(12), STATE.map((x) => x.padEnd(14)).join(""), "(mean luminance % / near-black %)");
  VIEWS.forEach((v) => console.log(v.padEnd(12), [0, 1, 2].map((s) => `${lum[`${v}/${s}`][0]} / ${lum[`${v}/${s}`][1]}`.padEnd(14)).join("")));
  console.log("min mean", Math.min(...Object.values(lum).map((l) => l[0])));
  const grid = async (list, cols, tw, file, extra = "") => {   // list = [{b64, label}]
    const th = Math.round(tw * 16 / 9), lab = 14, rows = Math.ceil(list.length / cols), Wd = cols * (tw + 4) + 4, Ht = rows * (th + lab + 4) + 4;
    const p = await br.newPage({ viewport: { width: Wd, height: Ht } });
    const cells = list.map((e, k) => { const x = 4 + (k % cols) * (tw + 4), y = 4 + Math.floor(k / cols) * (th + lab + 4); return `<img src="data:image/png;base64,${e.b64}" style="position:absolute;left:${x}px;top:${y}px;width:${tw}px;height:${th}px"><div style="position:absolute;left:${x}px;top:${y + th}px;width:${tw}px;height:${lab}px;font:9px/${lab}px sans-serif;color:#ddd;overflow:hidden;white-space:nowrap">${e.label}</div>`; }).join("");
    await p.setContent(`<body style="margin:0;background:#222"><div style="position:relative;width:${Wd}px;height:${Ht}px">${cells}</div></body>`);
    await p.screenshot({ path: file, type: "jpeg", quality: 86 }); await p.close(); console.log(file, Wd, "x", Ht);
  };
  const ent = (i, s) => ({ b64: tiles[`${i}/${s}`], label: `${VIEWS[i].replace("JD-", "")} ${["low", "flash", "shut"][s]} ${lum[`${VIEWS[i]}/${s}`][0]}%` });
  // 11 columns (views) x 3 rows (states): 107 px tiles -> 1200 wide
  await grid(VIEWS.flatMap((_, i) => [0, 1, 2].map((s) => ({ i, s }))).sort((a, b) => a.s - b.s || a.i - b.i).map(({ i, s }) => ent(i, s)), 11, 104, `${OUT}/set-room-views.jpg`);
  await grid([0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1, 2].map((s) => ({ i, s }))).sort((a, b) => a.s - b.s || a.i - b.i).map(({ i, s }) => ent(i, s)), 6, 195, `${OUT}/set-room-views-1.jpg`);
  await grid([6, 7, 8, 9, 10].flatMap((i) => [0, 1, 2].map((s) => ({ i, s }))).sort((a, b) => a.s - b.s || a.i - b.i).map(({ i, s }) => ent(i, s)), 5, 210, `${OUT}/set-room-views-2.jpg`);
  // keys beside our frames
  const key = (f) => ({ b64: readFileSync(REF + f).toString("base64"), label: f });
  await grid([key("key-I1.small.jpg"), ent(0, 0), ent(0, 1), key("key-I5.small.jpg"), ent(8, 0), ent(8, 1)].map((e) => e.label.endsWith(".jpg") ? { ...e, b64: e.b64, jpg: 1 } : e), 6, 195, `${OUT}/set-room-keys.jpg`);
  await br.close();
}

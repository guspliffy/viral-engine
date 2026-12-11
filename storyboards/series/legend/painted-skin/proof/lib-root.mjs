// Painted Skin L1 lib-root proof (11 Dec 2026): the three stock fixes on one sheet, each cell a 1080 x 1920 frame at 1/3.
//   node storyboards/series/legend/painted-skin/proof/lib-root.mjs [out.jpg]   -> /mnt/project-files/videos/folklore-legend/painted-skin/sheets/lib-root.jpg
//   Row 1: girl-loops head close k 900 front / 3/4 (35) + k 300 back (180) + k 120 3/4 (layers.mjs hairPin = hairPinUnder, the pin through the loops).
//   Row 2: scholar-blue (Wang) at k 300, yaw 0 / 90 / 120 / 135 / 150 / 180 (man.mjs head scholar + hair topknot from behind).
//   Row 3: headInBed st.body (the sleeper) at the shot 15 / 21 / 41 cameras (s3-bed-two F 1500, s3-door-out F 940, s3-bed-dawn cx 690 F 1500),
//          the feet end = the bed point [-318, 40, 52] projected; + 41 eyes closed, quiltUp 1 (to the nose).
// Board shape for facecheck / armcheck: draw(t) = the whole sheet, DUR 0.1, one TIMELINE entry. Deterministic: no random, no clock.
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import * as PK from "../../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PB from "../../../../../tools/svg2d/lib/legend-pskin-bedroom.mjs";
import { preset } from "../../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered, headInBed } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

export const FPS = 30, DUR = 0.1, TIMELINE = [{ id: "sheet", at: 0, end: 0.1 }];
const CW = 360, CH = 640, COLS = 6, ROWS = 3, W = CW * COLS, H = CH * ROWS, BG = "#7a5a48";
const girl = preset("girl-loops", { owner: "girl" }), wang = preset("scholar-blue", { owner: "wang" });
const label = (t, x, y) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="20" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${t}</text>`;
const cell = (c, r, inner, txt) => `<svg x="${c * CW}" y="${r * CH}" width="${CW}" height="${CH}" viewBox="0 0 1080 1920">${inner}</svg>` + label(txt, c * CW + 8, r * CH + 26);

// a standing person placed so the head centre lands on [hx, hy]: one probe draw for the head log, then the shift
function standAt(p, yaw, k, hx, hy) {
  const pose = actor(p).rest(0).pose, at0 = { x: 0, y: 0, k, yaw, on: "floor" };
  const keep = globalThis.__HEADLOG; globalThis.__HEADLOG = []; drawLayered(p, pose, at0);
  const h = globalThis.__HEADLOG.at(-1); globalThis.__HEADLOG = keep;
  return drawLayered(p, pose, { ...at0, x: hx - h.head[0], y: hy - h.head[1] });
}
// Wang in bed at a shot camera: the set (quilt in front) + the sleeper, feet at the bed's foot end
function bedCell(shot, view, vo, hk, st) {
  PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[shot], PK.shotDawn(shot));
  const v = PW.view(view, vo), cam = PW.camera(v), hq = cam.project(PW.ANCHORS.s3WangFace), fq = cam.project([-318, 40, 52]);
  const lamp = st.lamp ?? 0.35, quilt = { a: PK.mix(PK.M.quilt, PB.WARM.quilt, lamp * (1 - 0.7 * PK.dawnAmt())) };   // the set quilt's colour after the lamp (bedroom palette())
  const S = PB.bedroom(v, 0, { lamp, door: 0, quiltFront: true });
  const w = headInBed(0, { person: wang, x: hq.x, y: hq.y, k: hk, turn: 0, rise: 99, cover: true, quilt, body: { to: [fq.x, fq.y], kTo: hk * fq.s / hq.s }, ...st.o });
  return st.late ? S.back + S.mid + S.front + w + S.light : S.back + S.mid + w + S.front + S.light;   // shot 21 (p2b) draws Wang after S.front
}

export function draw() {
  let g = `<rect width="${W}" height="${H}" fill="${BG}"/>`;
  resetIds();
  [[0, 900, 0, 1000], [35, 900, 1, 1000], [180, 300, 2, 900], [35, 120, 3, 900]].forEach(([yaw, k, c, hy]) => {
    g += cell(c, 0, `<rect width="1080" height="1920" fill="#5a3e34"/>` + standAt(girl, yaw, k, 540, hy), `girl k ${k} yaw ${yaw}`);
  });
  [0, 90, 120, 135, 150, 180].forEach((yaw, c) => { g += cell(c, 1, `<rect width="1080" height="1920" fill="#3a3a5a"/>` + standAt(wang, yaw, 300, 540, 700), `Wang k 300 yaw ${yaw}`); });
  const B = [
    [15, "s3-bed-two", { F: 1500 }, 194, { o: { expr: { state: "calm", look: 0.3, blink: 0 } } }, "15 bed-two"],
    [21, "s3-door-out", { F: 940 }, 209, { lamp: 1, late: true, o: { eyes: "open", expr: { state: "calm", blink: 0 } } }, "21 door-out"],
    [41, "s3-bed-dawn", { cx: 690, F: 1500 }, 186, { lamp: 0.5, o: { expr: { state: "calm", blink: 0, look: -1 } } }, "41 bed-dawn"],
    [41, "s3-bed-dawn", { cx: 690, F: 1500 }, 186, { lamp: 0.5, o: { eyes: "closed" } }, "41 eyes closed"],
    [41, "s3-bed-dawn", { cx: 690, F: 1500 }, 186, { lamp: 0.5, o: { quiltUp: 1, eyes: "open" } }, "41 quiltUp 1"],
  ];
  B.forEach(([shot, view, vo, hk, st, txt], c) => { g += cell(c, 2, bedCell(shot, view, vo, hk, st), txt); });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/painted-skin/sheets/lib-root.jpg";
  const require = createRequire(import.meta.url);
  let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
  const svg = draw(), dir = mkdtempSync(`${tmpdir()}/libroot-`), html = `${dir}/p.html`, png = `${dir}/p.png`;
  writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.goto("file://" + html, { waitUntil: "load" }); await pg.screenshot({ path: png }); await b.close();
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", png, "-q:v", "3", out]);
  console.log(out);
}
